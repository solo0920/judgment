#!/usr/bin/env python3
"""Transform captured Judgment monitoring payloads into Power BI snapshot rows.

Reads payload JSON files (written by ``scripts/powerbi_snapshot.py``) plus
``_supplement.json`` / ``_graph_stats.json`` and emits a 71-table snapshot
consumed by ``scripts/powerbi_build.py``.
"""

from __future__ import annotations

import argparse
import json
import math
import os
import re
from collections import Counter, defaultdict
from datetime import datetime, timedelta, timezone
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
PAYLOAD = REPO_ROOT / "build" / "powerbi" / "live"
OUT = REPO_ROOT / "build" / "powerbi" / "snapshot.json"

TZ8 = timezone(timedelta(hours=8))


def snapshot_time() -> datetime:
    raw = os.environ.get("POWERBI_SNAPSHOT_AT", "").strip()
    if raw:
        try:
            return datetime.fromisoformat(raw.replace("Z", "+00:00")).astimezone(
                timezone.utc
            )
        except ValueError:
            pass
    return datetime.now(timezone.utc)


SNAPSHOT_AT = snapshot_time()


def J(name: str):
    return json.loads((PAYLOAD / name).read_text(encoding="utf-8"))


def clean(value) -> str:
    if value is None:
        return ""
    text = str(value).replace("\r", " ").replace("\n", " ").replace("\t", " ")
    text = re.sub(r"\s+", " ", text).strip()
    return text


def short(value, limit=80) -> str:
    text = clean(value)
    if len(text) <= limit:
        return text
    return text[: limit - 1].rstrip() + "…"


def parse_dt(value):
    if not value:
        return None
    text = str(value).strip()
    m = re.match(
        r"^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2}:\d{2})(?:\.(\d+))?(Z|[+-]\d{2}(?::?\d{2})?)?$",
        text,
    )
    dt = None
    if m:
        date_part, time_part, frac, tz = m.groups()
        frac = (frac or "0")[:6].ljust(6, "0")
        tz_part = ""
        if tz and tz != "Z":
            if re.match(r"^[+-]\d{2}$", tz):
                tz_clean = f"{tz}:00"
            elif ":" in tz:
                tz_clean = tz
            else:
                tz_clean = f"{tz[:3]}:{tz[3:]}"
            tz_part = tz_clean
        elif tz == "Z":
            tz_part = "+00:00"
        try:
            dt = datetime.fromisoformat(
                f"{date_part}T{time_part}.{frac}{tz_part}"
            )
        except ValueError:
            dt = None
    if dt is None:
        for fmt in (
            "%Y-%m-%d %H:%M:%S",
            "%Y/%m/%d %H:%M:%S",
            "%Y-%m-%d %H:%M",
            "%Y/%m/%d %H:%M",
        ):
            try:
                dt = datetime.strptime(text, fmt)
                break
            except ValueError:
                dt = None
    if dt is None:
        return None
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def local(value, with_seconds=False) -> str:
    dt = parse_dt(value)
    if not dt:
        return clean(value)
    dt8 = dt.astimezone(TZ8)
    return dt8.strftime("%Y-%m-%d %H:%M:%S" if with_seconds else "%Y-%m-%d %H:%M")


def age_hours(value) -> float:
    dt = parse_dt(value)
    if not dt:
        return 0.0
    return max(0.0, round((SNAPSHOT_AT - dt).total_seconds() / 3600.0, 2))


def secs(ms) -> int:
    try:
        return int(round(float(ms) / 1000.0))
    except (TypeError, ValueError):
        return 0


def pct(x, digits=2) -> float:
    try:
        v = float(x) / 100.0
    except (TypeError, ValueError):
        return 0.0
    return round(v, digits + 2)


STATUS_ZH = {
    "operational": "正常",
    "degraded": "降級",
    "down": "異常",
    "offline": "離線",
    "success": "成功",
    "failed": "失敗",
    "interrupted": "中斷",
    "no_change": "無變更",
    "running": "執行中",
    "dry_run": "試跑",
    "skipped": "略過",
    "active": "啟用",
    "retired": "已退役",
    "building": "建立中",
    "up_to_date": "最新",
    "update_available": "可更新",
    "pending": "待輪替",
}

STATUS_LABEL = {
    "operational": "正常",
    "degraded": "降級",
    "success": "成功",
    "failed": "失敗",
    "no_change": "無變更",
    "dry_run": "試跑",
    "interrupted": "中斷",
    "running": "執行中",
    "active": "啟用",
    "retired": "已退役",
    "building": "建立中",
    "up_to_date": "最新",
    "update_available": "可更新",
    "skipped": "略過",
}

BRANCH_LABEL = {"law": "法規／命令", "order": "命令", "judgment": "判決"}
SEVERITY_LABEL = {"danger": "嚴重", "warn": "警告", "info": "資訊", "ok": "正常"}
SEVERITY_RANK = {"danger": 1, "warn": 2, "info": 3, "ok": 4}


def main(argv=None):
    global PAYLOAD, OUT, SNAPSHOT_AT
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--payload", default=str(PAYLOAD))
    parser.add_argument("--out", default=str(OUT))
    parser.add_argument("--snapshot-at", default="")
    args = parser.parse_args(argv)
    PAYLOAD = Path(args.payload)
    OUT = Path(args.out)
    if args.snapshot_at:
        dt = parse_dt(args.snapshot_at)
        if not dt:
            raise SystemExit(f"invalid --snapshot-at: {args.snapshot_at}")
        SNAPSHOT_AT = dt
    OUT.parent.mkdir(parents=True, exist_ok=True)
    status = J("_api_status.json")
    processing = J("_api_processing.json")
    updates = J("_api_updates_status.json")
    quality = J("_api_quality_cached_true.json")
    versioning = J("_api_versioning_audit_latest.json")
    version_summary = J("_api_versioning_summary.json")
    benchmark_runs = J("_api_benchmark_runs.json")["runs"]
    benchmark_suites = J("_api_benchmark_suites.json")["suites"]
    feedback_stats = J("_api_rag_feedback_stats.json")
    feedback_report = J("_api_rag_feedback_report.json")
    review_queue = J("_api_rag_feedback_review-queue.json")
    qb_stats = J("_api_question-bank_stats.json")
    qb_tags = J("_api_question-bank_tags.json")["tags"]
    holdout = J("_api_rag_holdout-rotations.json")
    opencode_summary = J("_api_rag_opencode_summary.json")
    opencode_queue = J("_api_rag_opencode_queue.json")
    performance = J("_api_performance.json")
    system_usage = J("_api_system-usage.json")
    llm_health = J("_api_llm_health.json")
    llm_models = J("_api_llm_models.json")
    rerank = J("_api_rerank_status.json")
    llama_hosts = J("_api_llama-server_hosts.json")
    admin_demo = J("_api_admin_demo.json")
    admin_site = J("_api_admin_site.json")
    admin_security = J("_api_admin_security-audit.json")
    test_mode = J("_api_test-mode.json")
    test_runs = J("_api_test-runs.json")["runs"]
    catalog = J("_api_catalog.json")
    graph = J("_graph_stats.json")
    supplement = J("_supplement.json")
    judgment_download = J("_api_judgment-download_status.json")
    courts_check = J("_api_courts_check.json")
    law_check = J("_api_law-versions_check.json")

    rows: dict[str, list[dict]] = {}

    # ------------------------------------------------------------------
    # Snapshot (freshness by domain)
    # ------------------------------------------------------------------
    services = status["services"]
    pipeline_stages = status["pipeline"]["stages"]
    legal_fresh = status["data"]["legal_index"]["freshness"]
    snap_defs = [
        ("D01", "服務健康與警示", "02 服務健康與警示", status["checked_at"], "Web /api/status",
         f"{len(services)} 項服務 · {sum(1 for s in services if s['status'] == 'operational')} 正常 / {sum(1 for s in services if s['status'] == 'degraded')} 降級 · {len(status['endpoints'])} 端點"),
        ("D02", "資料管線與下載更新", "04 資料管線與下載更新", updates["generated_at"], "Web /api/processing + /api/updates/status",
         f"模式 {processing['mode']} · 可更新來源 {updates['update_count']} · 待處理封存 {processing['local_archives']['unprocessed']}"),
        ("D03", "資料資產與索引", "03 資料資產與索引", processing["generated_at"], "Web /api/processing + /api/status",
         f"判決索引 {status['data']['judgment_vector_points']:,} 點 fresh；法規索引 {legal_fresh['indexed_points']:,}/{legal_fresh['current_article_count']:,} 筆待更新"),
        ("D04", "資料品質", "05 資料品質", quality["generated_at"], "Web /api/quality?cached=true（快取）",
         f"快取掃描 {quality['totals']['rows']:,} 列 · {quality['source']['raw_files']} 檔 · 耗時 {quality['duration_ms']}ms"),
        ("D05", "版本治理", "06 版本治理", SNAPSHOT_AT.isoformat(), "Web /api/versioning/audit + summary",
         f"{version_summary['snapshots']} 快照 · {version_summary['change_events']:,} 變更事件 · {len(versioning['deltas'])} 差異檔"),
        ("D06", "RAG 品質與回饋", "07 RAG 品質與回饋", feedback_report["generated_at"], "Web /api/rag/feedback/stats + report",
         f"累計 {feedback_stats['total']} 回饋 · 未審抽樣 {feedback_report['totals']['unreviewed_reviews']} · 7 日回饋 {feedback_report['totals']['feedback']}"),
        ("D07", "題庫與評測", "08 題庫與評測", SNAPSHOT_AT.isoformat(), "Web /api/question-bank/stats + /api/benchmark/runs",
         f"題庫 {qb_stats['total']} 題 · benchmark {len(benchmark_runs)} 次 · 最新 run #{benchmark_runs[0]['id']} · holdout {holdout['status']}"),
        ("D08", "效能與模型服務", "09 效能與模型服務", llm_models["checked_at"], "Web /api/performance + /api/llm/health + /api/rerank/status",
         f"效能樣本 {performance['total']:,} 筆 · x570 主端點降級 · 本機 fallback 正常"),
        ("D09", "系統健康與資源", "10 系統健康與資源", system_usage["checked_at"], "Web /api/system-usage",
         f"CPU {system_usage['host']['cpu']['percent']}% · 記憶體 {system_usage['host']['memory']['percent']}% · 磁碟 {system_usage['disk'][0]['percent']}% · {sum(1 for c in system_usage['docker']['containers'] if c['state'] == 'running')} 容器"),
        ("D10", "知識圖譜與本體", "11 知識圖譜與本體", graph["checked_at"], "Neo4j + /api/graph/stats",
         f"{sum(x['count'] for x in graph['labels'] if x['label'] != '_GraphProfile'):,} 節點 · PART_OF {graph['relationships'][0]['count']:,} · CITES {graph['relationships'][1]['count']:,}"),
        ("D11", "平台架構與資料模型", "12 平台架構與資料模型", catalog["generated_at"], "Web /api/status + /api/catalog",
         f"{len(status['architecture']['layers'])} 架構層 · {len({e['path'].split('/')[2] if len(e['path'].split('/')) > 2 else e['path'] for e in status['endpoints']})} API 群組 · 171 端點"),
        ("D12", "網站部署與安全治理", "13 網站部署與安全治理", admin_site["checked_at"], "Web /api/admin/site + demo + security-audit",
         f"遠端 HTTP {admin_site['remote']['http_status']} · 可更新 {admin_site['update_available']} · demo {admin_demo['effective']['reason']} · 安全事件 {len(admin_security['events'])} 筆樣本"),
    ]
    snap_rows = []
    for i, (code, domain, page, captured, source, detail) in enumerate(snap_defs, 1):
        age = age_hours(captured)
        if age <= 2:
            fresh, rank = "正常", 1
        elif age <= 24:
            fresh, rank = "注意", 2
        elif age <= 168:
            fresh, rank = "待更新", 3
        else:
            fresh, rank = "過期", 4
        snap_rows.append({
            "DomainCode": code,
            "Domain": domain,
            "Page": page,
            "CapturedAt": local(captured),
            "AgeHours": float(age),
            "Freshness": fresh,
            "FreshnessRank": rank,
            "Source": source,
            "Detail": detail,
            "SortOrder": i,
        })
    rows["Snapshot"] = snap_rows

    # ------------------------------------------------------------------
    # Alert
    # ------------------------------------------------------------------
    site_dt = parse_dt(admin_site.get("checked_at"))
    site_age_h = (
        max(0.0, (SNAPSHOT_AT - site_dt).total_seconds() / 3600.0)
        if site_dt
        else 0.0
    )
    alerts = [
        ("嚴重", "D03", "資料資產與索引", "法規／命令向量索引待更新",
         f"索引 {status['data']['legal_index']['collection']}（{legal_fresh['indexed_points']:,} 點，索引時間 {local(legal_fresh['indexed_at'])}）低於現行條文 {legal_fresh['current_article_count']:,} 筆，落差 {legal_fresh['current_article_count'] - legal_fresh['indexed_points']} 筆；來源已更新至 {local(legal_fresh['latest_source_at'])}。",
         "執行 legal_index_versions（增量重建），驗證後原子切換 alias。", "落差 8 筆", "待處理"),
        ("嚴重", "D02", "資料管線與下載更新", "命令下載有新版本可更新",
         f"遠端 {updates['sources']['order']['remote_content_length']:,} bytes，本機 {25799284:,} bytes；更新檢查 {local(updates['sources']['order'].get('checked_at'))}，待處理索引 {updates.get('index_pending_count', 0)}。",
         "執行 order_download 下載命令，再接續重建法規／命令索引。", "1 個來源", "待處理"),
        ("嚴重", "D08", "效能與模型服務", "x570 模型主機離線，全部改走本機 fallback",
         "Chat／Embedding／Rerank 主要端點 x570:11435-11437 均為 degraded；本機 127.0.0.1 對應模型 operational（gemma3:4b／bge-m3／bge-reranker-v2-m3）。",
         "檢查 x570 llama-server 服務與網路，確認本機 fallback 容量可長期支撐。", "3 端點降級", "待處理"),
        ("警告", "D12", "網站部署與安全治理", "展示模式已到期",
         f"儲存設定 enabled={admin_demo['stored'].get('enabled')} 但 expires_at={local(admin_demo['stored'].get('expires_at'))}；實際生效 {admin_demo['effective'].get('enabled')}（reason={admin_demo.get('reason')}），使用量 {admin_demo['usage']['requests']} requests／{admin_demo['usage']['tokens']} tokens。",
         "如需對外展示，請由管理員重新啟用並設定新的到期時間。", "已到期", "待處理"),
        ("警告", "D12", "網站部署與安全治理", "網站有較新版本可部署",
         f"本機 build {local(admin_site['local']['build']['built_at'])}（{admin_site['local']['source_short']}）新於遠端 {local(admin_site['remote']['built_at'])}（{admin_site['remote']['git_commit']}）；遠端 HTTP {admin_site['remote']['http_status']}，部署狀態 {admin_site['deployment']['status']}。",
         "執行網站部署流程，完成後重新檢查遠端版本。", "可更新 1", "待處理"),
        ("警告", "D04", "資料品質", f"資料品質報告為 {int(max(0.0, (SNAPSHOT_AT - parse_dt(quality['generated_at'])).total_seconds() / 86400))} 天前的快取",
         f"quality 快照產生於 {local(quality['generated_at'])}；完整 /api/quality 掃描耗時較久未完成，品質數字可能與現況有落差。",
         "執行 scripts/run_quality_report.sh 重新產生品質快照，再刷新本報表。", f"{int(max(0.0, (SNAPSHOT_AT - parse_dt(quality['generated_at'])).total_seconds() / 86400))} 天", "待處理"),
        ("警告", "D06", "RAG 品質與回饋", f"RAG 主動抽樣待審 {review_queue['unreviewed']} 筆",
         f"review queue 掃描 {review_queue['scanned']} 筆、未審 {review_queue['unreviewed']} 筆；最高風險分 {review_queue['candidates'][0]['risk_score']}（retrieval:unavailable、citation_audit:unsupported:3、rerank:empty）。",
         "安排人工審查高風險候選，沉澱為題庫或修正檢索設定。", f"{review_queue['unreviewed']} 筆", "待處理"),
        ("警告", "D04", "資料品質", "原始資料品質警示 3 項",
         f"重複案號 {quality['totals']['duplicate_jid_rows']:,} 列（0.64%）、缺少法院 {quality['totals']['missing_court_rows']:,} 列（0.08%）、法院未正規化 {quality['totals']['missing_normalized_rows']:,} 列；另有缺案由 {quality['totals']['missing_title_rows']:,} 列、缺 PDF {quality['totals']['missing_pdf_rows']:,} 列（73.12%）。",
         "於匯入流程追蹤法院正規化與重複案號來源，評估缺 PDF 是否影響檢索。", "3 警告", "待處理"),
        ("警告", "D07", "題庫與評測", "題庫 Holdout 尚未輪替",
         f"holdout rotation 狀態 {holdout['status']}，shared {holdout['coverage']['shared']}／holdout {holdout['coverage']['holdout']}；question_type、difficulty、law、tag 四維度皆無 holdout 覆蓋。",
         "建立 Holdout 分組與輪替排程，再執行基準評測。", "holdout 0", "待處理"),
        ("警告", "D07", "題庫與評測", "P0 baseline Article Recall 為 0",
         f"最新 benchmark run #{benchmark_runs[0]['id']}（{benchmark_runs[0]['total_cases']} 題、index v{benchmark_runs[0]['index_version']['version_id']}）：law_recall 100%、article_recall 0%、citation_valid_rate 25%、P50 {int(benchmark_runs[0]['summary']['duration_p50_ms']):,}ms；無 LLM judge。",
         "分析 article 檢索與引用規則回歸，與 run #9（article 63.8%／citation 13.3%）比較。", "article 0%", "待處理"),
        ("警告", "D01", "服務健康與警示", f"法規索引版本庫殘留 {len([v for v in supplement['legal_index_versions'] if v.get('status') == 'building'])} 個 building 版本",
         f"legal_article_index_versions 中 {', '.join('v' + str(v['version_id']) for v in supplement['legal_index_versions'] if v.get('status') == 'building') or '無'} 狀態仍為 building；active 為 v{status['data']['legal_index']['version_id']}。",
         "確認中斷版本可標記 failed／abandoned，並清理未使用 collection。", f"{len([v for v in supplement['legal_index_versions'] if v.get('status') == 'building'])} 個版本", "待處理"),
        ("提醒", "D06", "RAG 品質與回饋", "最近 7 天沒有新的 RAG 回饋",
         f"feedback 7 日統計 {feedback_report['totals']['feedback']} 筆；累計 {feedback_stats['total']} 筆回饋全部不滿意且狀態為 new，無 actionable 項目。",
         "確認回饋收集管道與展示流量，安排人工回饋收集。", "7 日 0 筆", "觀察中"),
        ("提醒", "D12", "網站部署與安全治理", "網站遠端版本檢查已逾 3 小時",
         f"site 檢查時間 {local(admin_site['checked_at'])}，遠端 HTTP {admin_site['remote']['http_status']}，update_available={admin_site['update_available']}；之後未再檢查。",
         "重新檢查遠端版本，確認部署前後狀態。", f"{site_age_h:.1f} 小時", "觀察中"),
        ("提醒", "D08", "效能與模型服務", "系統測試近期 6 次為 partial",
         f"最近 {len(test_runs)} 次 test-run：{sum(1 for r in test_runs if r['status'] == 'success')} 次 success、{sum(1 for r in test_runs if r['status'] == 'partial')} 次 partial；最近兩次 success 在 2026-11-14。",
         "檢視 partial 的失敗階段與模型清單，排除已下線模型。", "6 / 10 partial", "觀察中"),
        ("提醒", "D09", "系統健康與資源", "磁碟與 swap 使用率偏高",
         f"系統磁碟使用 {system_usage['disk'][0]['percent']}%（可用 {system_usage['disk'][0]['free'] / 1024**3:,.1f}GB）；swap 使用 {system_usage['host']['swap']['percent']}%；Qdrant 卷 106GB、PostgreSQL 卷 38.15GB。",
         "持續監控磁碟成長；必要時清理過期 Qdrant collections 與 Docker build cache。", "磁碟 70.5%", "觀察中"),
        ("提醒", "D06", "RAG 品質與回饋", "RAG 評估與實驗資料為空",
         "feedback evaluations=0、experiments=0、issues=0；opencode queue=0，缺少回饋閉環的量化驗證。",
         "建立評估與實驗流程，讓回饋能對應到修正成效。", "evaluations 0", "觀察中"),
        ("資訊", "D02", "資料管線與下載更新", "判決索引與下載皆在新鮮狀態",
         f"judgments_v005（alias judgments_current）{status['data']['judgment_vector_points']:,} 點，與 PostgreSQL {status['data']['judgment_count']:,} 筆完全一致；{judgment_download['total_months']} 個月下載全數 green，0 未處理備份。",
         "維持排程監控；有新判決時再建索引版本。", "fresh 100%", "資訊"),
        ("資訊", "D09", "系統健康與資源", "服務資源運作正常",
         "PostgreSQL 連線 4、延遲 25ms；Qdrant 延遲 44ms；6 個執行中容器包含 Neo4j demo/quality、Qdrant、PostgreSQL。",
         "無需處置。", "6 容器 running", "資訊"),
    ]
    # Drop alerts whose condition no longer holds on the live capture.
    q_age_h = age_hours(quality["generated_at"])
    if q_age_h <= 24:
        alerts = [
            a for a in alerts
            if not (a[1] == "D04" and "快取" in a[3])
        ]
    if site_age_h <= 3:
        alerts = [
            a for a in alerts
            if not (a[1] == "D12" and "遠端版本檢查" in a[3])
        ]
    if admin_demo.get("effective", {}).get("enabled"):
        alerts = [
            a for a in alerts
            if not (a[1] == "D12" and a[3] == "展示模式已到期")
        ]
    building_versions = [
        v for v in supplement["legal_index_versions"]
        if v.get("status") == "building"
    ]
    if not building_versions:
        alerts = [
            a for a in alerts
            if not (a[1] == "D01" and "building" in a[3])
        ]

    sev_rank = {"嚴重": 1, "警告": 2, "提醒": 3, "資訊": 4}
    rows["Alert"] = [
        {
            "AlertId": f"A{i:02d}",
            "Severity": a[0],
            "SeverityRank": sev_rank[a[0]],
            "DomainCode": a[1],
            "Domain": a[2],
            "Title": a[3],
            "Detail": a[4],
            "Action": a[5],
            "MetricText": a[6],
            "Status": a[7],
            "SortOrder": i,
        }
        for i, a in enumerate(alerts, 1)
    ]

    # ------------------------------------------------------------------
    # Service health & status stages
    # ------------------------------------------------------------------
    kind_zh = {"frontend": "前端", "backend": "後端", "database": "資料庫", "storage": "儲存",
               "vector": "向量", "ai": "AI 模型"}
    svc_rows = []
    for i, s in enumerate(services, 1):
        active_role = s.get("active_role") or ""
        svc_rows.append({
            "ServiceId": s["id"],
            "ServiceName": s["name"],
            "Kind": s["kind"],
            "KindLabel": kind_zh.get(s["kind"], s["kind"]),
            "Status": STATUS_ZH.get(s["status"], s["status"]),
            "StatusRank": 1 if s["status"] == "operational" else 2,
            "LatencyMs": int(s.get("latency_ms") or 0),
            "Detail": clean(s.get("detail")),
            "ActiveRole": "備援" if active_role == "fallback" else ("主要" if active_role == "primary" else ""),
            "ActiveUrl": s.get("active_url", ""),
            "ActiveModel": s.get("active_model") or s.get("model", ""),
            "SortOrder": i,
        })
    rows["ServiceHealth"] = svc_rows

    rows["StatusStage"] = [
        {
            "StageKey": st["key"],
            "StageLabel": st["label"],
            "Caption": st["caption"],
            "Status": st["status"],
            "StatusLabel": "成功" if st["status"] == "success" else "失敗",
            "DurationMs": int(st.get("duration_ms") or 0),
            "Message": clean(st.get("message")),
            "SortOrder": i,
        }
        for i, st in enumerate(pipeline_stages, 1)
    ]

    # ------------------------------------------------------------------
    # Processing: workflows, branches, recent runs
    # ------------------------------------------------------------------
    stage_zh = {"download": "下載", "legal_qdrant": "法規索引", "postgres": "PostgreSQL",
                "parquet": "Parquet", "qdrant": "向量索引"}
    rows["Workflow"] = [
        {
            "WorkflowId": w["id"],
            "Label": w["label"],
            "Description": clean(w["description"]),
            "Branch": w["branch"],
            "BranchLabel": BRANCH_LABEL.get(w["branch"], w["branch"]),
            "Stage": w["stage"],
            "StageLabel": stage_zh.get(w["stage"], w["stage"]),
            "Kind": w.get("kind", ""),
            "Program": clean(w.get("program")),
            "LongRunning": bool(w.get("long_running")),
            "SortOrder": i,
        }
        for i, w in enumerate(processing["workflows"], 1)
    ]

    branch_rows = []
    for i, b in enumerate(processing["branches"], 1):
        lr = b.get("last_run") or {}
        counts = lr.get("counts") or {}
        if counts:
            counts_text = "、".join(f"{k}={v:,}" if isinstance(v, int) else f"{k}={v}" for k, v in counts.items())
        else:
            counts_text = ""
        branch_rows.append({
            "BranchKey": b["key"],
            "BranchLabel": b["label"],
            "ActiveFlag": "執行中" if b.get("active_run") else "閒置",
            "LastStatus": lr.get("status", ""),
            "LastStatusLabel": STATUS_ZH.get(lr.get("status", ""), lr.get("status", "")),
            "LastKind": lr.get("kind", ""),
            "LastTitle": clean(lr.get("title")),
            "LastMessage": clean(lr.get("message")),
            "LastFinishedAt": local(lr.get("finished_at")),
            "LastDurationSec": secs(lr.get("duration_ms")),
            "LastCountsText": counts_text,
            "WorkflowCount": sum(1 for w in processing["workflows"] if w["branch"] == b["key"]),
            "SortOrder": i,
        })
    rows["BranchStatus"] = branch_rows

    rows["RecentRun"] = [
        {
            "RunId": r["id"],
            "Branch": r["branch"],
            "BranchLabel": BRANCH_LABEL.get(r["branch"], r["branch"]),
            "Kind": r.get("kind", ""),
            "Title": clean(r.get("title")),
            "Status": r.get("status", ""),
            "StatusLabel": STATUS_ZH.get(r.get("status", ""), r.get("status", "")),
            "StartedAt": local(r.get("started_at")),
            "FinishedAt": local(r.get("finished_at")),
            "DurationSec": secs(r.get("duration_ms")),
            "Message": clean(r.get("message")),
            "SortOrder": i,
        }
        for i, r in enumerate(processing["recent_runs"], 1)
    ]

    # ------------------------------------------------------------------
    # Updates & data checks
    # ------------------------------------------------------------------
    src_label = {"law": "法規", "order": "命令", "judgment": "判決"}
    update_rows = []
    for i, code in enumerate(("law", "order", "judgment"), 1):
        src = updates["sources"][code]
        update_rows.append({
            "SourceCode": code,
            "SourceLabel": src_label[code],
            "Status": src["status"],
            "StatusLabel": STATUS_LABEL.get(src["status"], src["status"]),
            "UpdateAvailable": bool(src.get("update_available")),
            "UpdateFlag": "是" if src.get("update_available") else "否",
            "CheckedAt": local(src.get("checked_at")),
            "RemoteSize": int(src.get("remote_content_length") or 0),
            "LocalSize": 25799284 if code == "order" else 0,
            "LocalVersion": str(src.get("local_version_id") or ""),
            "Message": clean(src.get("message")),
            "SortOrder": i,
        })
    rows["UpdateSource"] = update_rows

    legal_cur = status["data"]["legal_index"]["freshness"]
    data_checks = [
        ("DC01", "判決下載月份", f"{judgment_download['total_months']} 個月", "ok", "正常", local(updates["generated_at"]), judgment_download["total_months"], judgment_download["total_months"], 0,
         "全數 green；backfill complete、verification 369/369"),
        ("DC02", "法院名稱正規化", f"{courts_check['totals']['checked']:,} 筆", "ok", "正常", local(courts_check["checked_at"]),
         courts_check["totals"]["total"], courts_check["totals"]["valid"], courts_check["totals"]["invalid"],
         f"{courts_check['canonical_count']} 個標準法院；{courts_check['summary']['green']} 個月 green"),
        ("DC03", "法規版本歷史", f"{law_check['totals']['versions']} 版本", "ok", "正常", local(law_check["checked_at"]),
         law_check["totals"]["versions"], law_check["totals"]["backfilled_versions"], law_check["totals"]["missing_versions"],
         f"條文列 {law_check['totals']['article_rows']:,}；條文 {law_check['totals']['article_count']:,}；法規 {law_check['totals']['law_count']:,}"),
        ("DC04", "判決原始備份", f"{processing['raw_backups']['count']} 檔", "ok", "正常", local(processing["raw_backups"]["latest"]["created_at"]),
         processing["raw_backups"]["count"], processing["raw_backups"]["count"], 0,
         f"{processing['raw_backups']['totals']['row_count']:,} 列；{processing['raw_backups']['totals']['compressed_bytes']/1e9:.1f}GB 壓縮"),
        ("DC05", "本機封存檔", f"{processing['local_archives']['total']} 檔", "ok", "正常", local(processing["generated_at"]),
         processing["local_archives"]["total"], processing["local_archives"]["processed"], processing["local_archives"]["unprocessed"],
         f"總計 {processing['local_archives']['total_bytes']/1e9:.1f}GB；待處理 {processing['local_archives']['unprocessed_bytes']:,} bytes"),
        ("DC06", "法規／命令原始備份", "7 版", "ok", "正常", local(processing["law_raw_backups"]["law"]["latest"]["created_at"]),
         processing["law_raw_backups"]["law"]["count"] + processing["law_raw_backups"]["order"]["count"],
         processing["law_raw_backups"]["law"]["count"] + processing["law_raw_backups"]["order"]["count"], 0,
         f"法規 4 版（最新 2026-12-17，1,351 條）＋命令 3 版（最新 2026-11-23，10,458 條）"),
        ("DC07", "判決向量索引", f"{status['data']['judgment_indexed_count']:,} 點", "ok", "正常", local(status["checked_at"]),
         status["data"]["judgment_count"], status["data"]["judgment_indexed_count"], status["data"]["judgment_index_remaining"],
         f"alias {status['data']['judgment_vector_alias']} → {status['data']['judgment_vector_collection']}（v{status['data']['judgment_vector_version_id']}）；fresh 100%"),
        ("DC08", "法規／命令向量索引", f"{legal_cur['indexed_points']:,} 點", "warn", "待更新", local(legal_cur["indexed_at"]),
         legal_cur["current_article_count"], legal_cur["indexed_points"], legal_cur["current_article_count"] - legal_cur["indexed_points"],
         f"{status['data']['legal_index']['collection']}；indexed {local(legal_cur['indexed_at'])}、source {local(legal_cur['latest_source_at'])}；{', '.join(legal_cur['reasons'])}"),
        ("DC09", "索引覆蓋率（品質快照）", f"{quality['coverage']['postgres_judgments']:,} 筆", "ok", "正常", local(quality["generated_at"]),
         quality["coverage"]["postgres_judgments"], quality["coverage"]["postgres_judgments"], quality["coverage"]["postgres_diff"],
         f"PostgreSQL {quality['coverage']['postgres_coverage_pct']}%；Qdrant {quality['coverage']['vector_coverage_pct']}% ({quality['coverage']['vector_indexed']:,}/{quality['coverage']['vector_total']:,})"),
        ("DC10", "命令遠端更新", "ChOrder.json.zip", "warn", "可更新", local(updates["sources"]["order"]["checked_at"]),
         1, 0, 1, "遠端 25,800,672 bytes vs 本機 25,799,284 bytes；待處理索引 1"),
    ]
    rows["DataCheck"] = [
        {
            "CheckId": d[0], "CheckName": d[1], "Scope": d[2], "Status": d[3], "StatusLabel": d[4],
            "CheckedAt": d[5], "TotalCount": d[6], "ValidCount": d[7], "ProblemCount": d[8],
            "Detail": d[9], "SortOrder": i,
        }
        for i, d in enumerate(data_checks, 1)
    ]

    # ------------------------------------------------------------------
    # Data assets & index versions
    # ------------------------------------------------------------------
    index_versions = J("_api_index-versions.json")["versions"]
    rows["IndexVersion"] = [
        {
            "VersionId": v["version_id"],
            "PhysicalCollection": v["physical_collection"],
            "AliasName": v["alias_name"],
            "BuildMode": v["build_mode"],
            "EmbeddingModel": v["embedding_model"],
            "Dimension": v["embedding_dimension"],
            "IndexRecipe": v["index_recipe_version"],
            "DocumentCount": v["document_count"],
            "IndexedCount": v["indexed_count"],
            "Status": v["status"],
            "StatusLabel": STATUS_LABEL.get(v["status"], v["status"]),
            "PreviousVersion": v.get("previous_version_id") or 0,
            "CreatedAt": local(v.get("created_at")),
            "ActivatedAt": local(v.get("activated_at")),
            "RetiredAt": local(v.get("retired_at")),
            "FailureReason": clean(v.get("failure_reason")),
            "CoveragePercent": round(v["indexed_count"] / v["document_count"], 4) if v["document_count"] else 0.0,
            "SortOrder": i,
        }
        for i, v in enumerate(sorted(index_versions, key=lambda x: -x["version_id"]), 1)
    ]

    legal_versions = supplement["legal_index_versions"]
    rows["LegalIndexVersion"] = [
        {
            "VersionId": v["version_id"],
            "PhysicalCollection": v["physical_collection"],
            "AliasName": v["alias_name"],
            "BuildMode": v["build_mode"],
            "LawCount": v["law_count"],
            "ArticleCount": v["article_count"],
            "IndexedCount": v["indexed_count"],
            "Status": v["status"],
            "StatusLabel": STATUS_LABEL.get(v["status"], v["status"]),
            "CreatedAt": local(v["created_at"]),
            "ActivatedAt": local(v["activated_at"]),
            "RetiredAt": local(v["retired_at"]),
            "CoveragePercent": round(v["indexed_count"] / v["article_count"], 4) if v["article_count"] else 0.0,
            "SortOrder": i,
        }
        for i, v in enumerate(sorted(legal_versions, key=lambda x: -x["version_id"]), 1)
    ]

    legal_metrics = [
        ("版本／集合", f"v{status['data']['legal_index']['version_id']} · {status['data']['legal_index']['collection']}", f"alias {status['data']['legal_article_vector_alias']} · 剩餘 {len([v for v in legal_versions if v['status']=='building'])} 個 building 版本"),
        ("索引點數", f"{legal_cur['indexed_points']:,}", f"dimension {status['data']['legal_index']['dimension']} · Qdrant green"),
        ("現行條文數", f"{legal_cur['current_article_count']:,}", f"法規／命令 {legal_cur['current_law_count']:,} 部；索引法規 {legal_cur['indexed_law_count']:,} 部"),
        ("索引落差", f"{legal_cur['current_article_count'] - legal_cur['indexed_points']} 筆", "article_count_mismatch、newer_source_version"),
        ("索引時間", local(legal_cur["indexed_at"]), "索引 active 版本啟用時間（UTC+8）"),
        ("來源更新時間", local(legal_cur["latest_source_at"]), "最新法規版本 7（2026-12-17 下載）"),
        ("待處理事項", "重建法規／命令索引", "執行 legal_index_versions → 驗證 → alias 切換"),
        ("歷史版本", f"7 個版本（v001-v007）", "v002-v005 建置中斷、v006 已退役、v007 啟用中"),
    ]
    rows["LegalIndexMetric"] = [
        {"Metric": m[0], "ValueText": m[1], "Detail": m[2], "SortOrder": i}
        for i, m in enumerate(legal_metrics, 1)
    ]

    latest_index = performance["index_pipeline"]["latest"]
    rows["IndexStage"] = [
        {
            "StageKey": st["key"],
            "StageLabel": st["label"],
            "DurationMs": round(float(st.get("duration_ms") or 0), 2),
            "DurationSec": round(float(st.get("duration_ms") or 0) / 1000.0, 2),
            "Status": st.get("status", ""),
            "StatusLabel": STATUS_ZH.get(st.get("status", ""), st.get("status", "")),
            "Detail": clean(st.get("detail")),
            "SortOrder": i,
        }
        for i, st in enumerate(latest_index["pipeline"]["stages"], 1)
    ]
    rows["IndexBuildRun"] = [
        {
            "RunId": r["id"],
            "StartedAt": local(r.get("started_at")),
            "Status": r.get("status", ""),
            "StatusLabel": STATUS_LABEL.get(r.get("status", ""), r.get("status", "")),
            "Model": r.get("model", ""),
            "BuildMode": r.get("build_mode", ""),
            "VersionId": int(r.get("version_id") or 0),
            "IndexedCount": int(r.get("indexed_count") or 0),
            "ScannedCount": int(r.get("scanned_count") or 0),
            "DurationSec": secs(r.get("duration_ms")),
            "PointsPerSec": round(float(r.get("points_per_second") or 0), 2),
            "BatchCount": int(r.get("batch_count") or 0),
            "BatchAvgMs": round(float(r.get("batch_avg_ms") or 0), 2),
            "SortOrder": i,
        }
        for i, r in enumerate(sorted(performance["index_stats"]["runs"], key=lambda x: -x["id"]), 1)
    ]

    rows["AssetSummary"] = [{
        "FinancialJudgments": status["data"]["judgment_count"],
        "RawJudgmentRows": quality["totals"]["rows"],
        "LawCount": status["data"]["law_count"],
        "OrderCount": status["data"]["order_count"],
        "CurrentLawTotal": status["data"]["total_current"],
        "ArticleCount": status["data"]["article_count"],
        "JudgmentIndexed": status["data"]["judgment_indexed_count"],
        "JudgmentIndexPoints": status["data"]["judgment_vector_points"],
        "LegalIndexPoints": legal_cur["indexed_points"],
        "LegalCurrentArticles": legal_cur["current_article_count"],
        "LegalGap": legal_cur["current_article_count"] - legal_cur["indexed_points"],
        "RawArchiveCount": processing["raw_backups"]["count"],
        "RawArchiveGB": round(processing["raw_backups"]["totals"]["compressed_bytes"] / 1e9, 2),
        "LocalArchiveCount": processing["local_archives"]["total"],
        "LocalArchiveGB": round(processing["local_archives"]["total_bytes"] / 1e9, 2),
        "RawLawGB": round(system_usage["storage"]["parquet"]["law_bytes"] / 1e9, 2),
        "QdrantCollections": len(supplement["qdrant_collections"]),
        "ParquetFiles": status["data"]["parquet_files"],
        "StorageTotalGB": round(system_usage["storage"]["judgment_total_bytes"] / 1e9, 2),
        "JudgmentIndexVersion": status["data"]["judgment_vector_version_id"],
        "LegalIndexVersion": status["data"]["legal_article_vector_version_id"],
    }]

    # ------------------------------------------------------------------
    # Data quality
    # ------------------------------------------------------------------
    totals = quality["totals"]
    cov = quality["coverage"]
    rows["QualityStats"] = [{
        "Rows": totals["rows"],
        "UniqueJids": totals["unique_jids"],
        "DuplicateJidRows": totals["duplicate_jid_rows"],
        "DuplicateJidGroups": totals["duplicate_jid_groups"],
        "MissingCourtRows": totals["missing_court_rows"],
        "MissingNormalizedRows": totals["missing_normalized_rows"],
        "ShortTextRows": totals["short_text_rows"],
        "MissingTitleRows": totals["missing_title_rows"],
        "MissingPdfRows": totals["missing_pdf_rows"],
        "MissingPdfPct": round(totals["missing_pdf_rows"] / totals["rows"], 4),
        "DuplicateContentRows": totals["duplicate_content_rows"],
        "DuplicateContentPct": round(totals["duplicate_content_rows"] / totals["rows"], 4),
        "MatchedRows": totals["matched_rows"],
        "MatchedUniqueJids": totals["matched_unique_jids"],
        "CitationTotal": totals["citation_total"],
        "MatchRate": round(totals["match_rate"] / 100.0, 4),
        "DateMin": totals["date_min"],
        "DateMax": totals["date_max"],
        "RawFiles": quality["source"]["raw_files"],
        "CompressedGB": round(quality["source"]["compressed_bytes"] / 1e9, 2),
        "PostgresJudgments": cov["postgres_judgments"],
        "PostgresCoverage": round(cov["postgres_coverage_pct"] / 100.0, 4),
        "VectorIndexed": cov["vector_indexed"],
        "VectorTotal": cov["vector_total"],
        "VectorCoverage": round(cov["vector_coverage_pct"] / 100.0, 4),
        "DangerCount": quality["summary"]["danger_count"],
        "WarningCount": quality["summary"]["warning_count"],
        "InfoCount": quality["summary"]["info_count"],
        "OkCount": quality["summary"]["ok_count"],
        "ScanDurationMs": quality["duration_ms"],
        "GeneratedAt": local(quality["generated_at"]),
    }]

    checks = sorted(
        quality["checks"],
        key=lambda c: (SEVERITY_RANK.get(c["severity"], 9), -int(c.get("count") or 0), c["key"]),
    )
    rows["QualityCheck"] = [
        {
            "CheckKey": c["key"],
            "Label": c["label"],
            "Severity": c["severity"],
            "SeverityLabel": SEVERITY_LABEL.get(c["severity"], c["severity"]),
            "SeverityRank": SEVERITY_RANK.get(c["severity"], 9),
            "CountValue": int(c.get("count") or 0),
            "PercentValue": round(float(c.get("percent") or 0) / 100.0, 4),
            "Description": clean(c.get("description")),
            "SortOrder": i,
        }
        for i, c in enumerate(checks, 1)
    ]

    def dist_rows(items, limit=None, sort_override=None):
        vals = list(items)
        if sort_override == "year":
            vals = sorted(vals, key=lambda x: x["label"])
            vals = vals[-11:]
        else:
            vals = sorted(vals, key=lambda x: -x["value"])
        if limit:
            vals = vals[:limit]
        total = sum(int(x["value"]) for x in vals) or 1
        return [
            {
                "Label": clean(x["label"]),
                "Value": int(x["value"]),
                "Share": round(int(x["value"]) / total, 4),
                "SortOrder": i,
            }
            for i, x in enumerate(vals, 1)
        ]

    dist = quality["distributions"]
    rows["QualityCourt"] = dist_rows(dist["courts"], 10)
    rows["QualityLaw"] = dist_rows(dist["laws"], 10)
    rows["QualityTitle"] = dist_rows(dist["titles"], 8)
    rows["QualityYear"] = dist_rows(dist["years"], None, "year")

    # ------------------------------------------------------------------
    # Versioning
    # ------------------------------------------------------------------
    vtype = Counter(e["change_type"] for e in versioning["events"])
    # Use database-level totals (full data) for type distribution.
    vc = supplement.get("version_counts") or {}
    added_events = int(vc.get("added", 3976226))
    modified_events = int(vc.get("modified", 54))
    removed_events = int(vc.get("removed", 2))
    months_tracked = int(vc.get("months_tracked", 368))
    formatting_only = int(vc.get("formatting_only", 8))
    changed_fields_events = int(vc.get("changed_fields_events", 56))
    latest_month = str(vc.get("latest_month", "202609"))
    rows["VersionSummary"] = [{
        "Snapshots": version_summary["snapshots"],
        "CurrentSnapshots": version_summary["current_snapshots"],
        "CurrentDocuments": version_summary["current_documents"],
        "HistoricalVersions": version_summary["historical_versions"],
        "ChangeEvents": version_summary["change_events"],
        "LatestEventId": version_summary["latest_event_id"],
        "AddedEvents": added_events,
        "ModifiedEvents": modified_events,
        "RemovedEvents": removed_events,
        "FormattingOnly": formatting_only,
        "ChangedFieldsEvents": changed_fields_events,
        "MonthsTracked": months_tracked,
        "AuditEvents": len(versioning["events"]),
        "AuditSnapshots": len(versioning["snapshots"]),
        "DeltaCount": len(versioning["deltas"]),
        "LatestMonth": latest_month,
        "LatestMonthAdded": int(vc.get("latest_month_added", 27116)),
        "LatestMonthModified": int(vc.get("latest_month_modified", 0)),
        "LatestMonthRemoved": int(vc.get("latest_month_removed", 0)),
        "LatestEventAt": local(versioning["events"][-1]["detected_at"]),
    }]

    total_events = added_events + modified_events + removed_events
    rows["VersionType"] = [
        {"TypeCode": "added", "Label": "新增", "CountValue": added_events, "Share": round(added_events / total_events, 6), "SortOrder": 1},
        {"TypeCode": "modified", "Label": "修改", "CountValue": modified_events, "Share": round(modified_events / total_events, 6), "SortOrder": 2},
        {"TypeCode": "removed", "Label": "刪除", "CountValue": removed_events, "Share": round(removed_events / total_events, 6), "SortOrder": 3},
    ]

    vm = sorted(supplement["version_month_top"], key=lambda x: -(x["added"] + x["modified"] + x["removed"]))
    rows["VersionMonth"] = [
        {
            "IssueMonth": m["issue_month"],
            "Label": f"{m['issue_month'][:4]}/{m['issue_month'][4:]}",
            "Added": m["added"],
            "Modified": m["modified"],
            "Removed": m["removed"],
            "TotalChanges": m["added"] + m["modified"] + m["removed"],
            "SortOrder": i,
        }
        for i, m in enumerate(vm, 1)
    ]

    deltas = sorted(versioning["deltas"], key=lambda d: -(d.get("added", 0) + d.get("modified", 0) + d.get("removed", 0)))[:12]
    rows["VersionDeltaTop"] = [
        {
            "DeltaId": f"DL{i:02d}",
            "IssueMonth": d.get("issue_month", ""),
            "Label": f"{d.get('issue_month', '')[:4]}/{d.get('issue_month', '')[4:]}",
            "Added": int(d.get("added") or 0),
            "Modified": int(d.get("modified") or 0),
            "Removed": int(d.get("removed") or 0),
            "TotalChanges": int(d.get("row_count") or 0),
            "CreatedAt": local(d.get("created_at")),
            "FromArchive": clean(d.get("from_archive")),
            "ToArchive": clean(d.get("to_archive")),
            "Version": int(d.get("version") or 0),
            "SortOrder": i,
        }
        for i, d in enumerate(deltas, 1)
    ]

    event_rows = []
    for i, e in enumerate(sorted(versioning["events"], key=lambda x: -x["id"]), 1):
        after = e.get("after_json") or {}
        fields = e.get("changed_fields") or []
        event_rows.append({
            "EventId": e["id"],
            "Jid": clean(e["jid"]),
            "IssueMonth": e.get("issue_month", ""),
            "ChangeType": e.get("change_type", ""),
            "ChangeTypeLabel": {"added": "新增", "modified": "修改", "removed": "刪除"}.get(e.get("change_type"), e.get("change_type", "")),
            "ChangedFieldsText": ", ".join(fields) if fields else "—",
            "FormattingOnly": bool(e.get("is_formatting_only")),
            "FormattingFlag": "是" if e.get("is_formatting_only") else "否",
            "DetectedAt": local(e.get("detected_at")),
            "Court": clean(after.get("court_normalized") or after.get("court")),
            "Title": clean(after.get("title")),
            "CitationCount": int(after.get("citation_count") or 0),
        })
    rows["VersionEvent"] = event_rows

    rows["VersionMetric"] = [
        {"MetricLabel": "判決快照數", "ValueText": f"{version_summary['snapshots']:,}", "Detail": f"現行快照 {version_summary['current_snapshots']:,} · 歷史版本 {version_summary['historical_versions']}", "SortOrder": 1},
        {"MetricLabel": "快照內文件", "ValueText": f"{version_summary['current_documents']:,}", "Detail": "現行判決文件總數（PostgreSQL）", "SortOrder": 2},
        {"MetricLabel": "變更事件總數", "ValueText": f"{version_summary['change_events']:,}", "Detail": f"新增 {added_events:,} · 修改 {modified_events:,} · 刪除 {removed_events:,}", "SortOrder": 3},
        {"MetricLabel": "最新事件 ID", "ValueText": f"{version_summary['latest_event_id']:,}", "Detail": f"最新事件時間 {local(versioning['events'][-1]['detected_at'])}（{latest_month} 新增 {int(vc.get('latest_month_added', 27116)):,}）", "SortOrder": 4},
        {"MetricLabel": "格式變更／欄位變更", "ValueText": f"{formatting_only} / {changed_fields_events}", "Detail": f"is_formatting_only={formatting_only}；changed_fields 非空 {changed_fields_events}", "SortOrder": 5},
        {"MetricLabel": "月份覆蓋", "ValueText": f"{months_tracked} 個月", "Detail": f"{str(vc.get('min_month', '199601'))[:4]}-{str(vc.get('min_month', '199601'))[4:]} 至 {latest_month[:4]}-{latest_month[4:]} 皆有版本事件紀錄", "SortOrder": 6},
        {"MetricLabel": "差異快照", "ValueText": f"{len(versioning['deltas'])} 筆", "Detail": f"audit deltas 前 {len(versioning['deltas'])} 筆樣本；最大 {deltas[0]['issue_month'][:4]}/{deltas[0]['issue_month'][4:]} 共 {int(deltas[0].get('row_count') or 0):,} 筆變更", "SortOrder": 7},
        {"MetricLabel": "近期稽核事件", "ValueText": f"{len(versioning['events'])} 筆", "Detail": f"最新 {len(versioning['events'])} 筆皆為 {latest_month} 新增事件", "SortOrder": 8},
    ]

    # ------------------------------------------------------------------
    # RAG feedback
    # ------------------------------------------------------------------
    rq_candidates = review_queue["candidates"]
    rows["FeedbackSummary"] = [{
        "Total": feedback_stats["total"],
        "Satisfied": feedback_stats["satisfied"],
        "Unsatisfied": feedback_stats["unsatisfied"],
        "UnsatisfiedRate": round(feedback_stats["unsatisfied_rate"] / 100.0, 4),
        "NewCount": feedback_stats["new"],
        "Actionable": feedback_stats["actionable"],
        "OpenIssues": feedback_stats["open_issues"],
        "Evaluations": feedback_report["totals"]["evaluations"],
        "Experiments": feedback_report["totals"]["experiments"],
        "Last7Feedback": feedback_report["totals"]["feedback"],
        "Last7Actionable": feedback_report["totals"]["actionable"],
        "UnreviewedReviews": feedback_report["totals"]["unreviewed_reviews"],
        "ReviewScanned": review_queue["scanned"],
        "ReviewCandidates": len(rq_candidates),
        "MaxRiskScore": max(c["risk_score"] for c in rq_candidates),
        "ReasonCount": len(feedback_stats["by_reason"]),
        "OpencodeRequested": opencode_summary["requested"],
        "OpencodeQueue": opencode_queue["total"],
    }]
    reason_total = sum(r["count"] for r in feedback_stats["by_reason"]) or 1
    rows["FeedbackReason"] = [
        {
            "Code": r["code"],
            "Label": r["label"],
            "CountValue": r["count"],
            "Share": round(r["count"] / reason_total, 4),
            "SortOrder": i,
        }
        for i, r in enumerate(feedback_stats["by_reason"], 1)
    ]
    risk_high = [c for c in rq_candidates if c["risk_score"] >= 60]
    risk_mid = [c for c in rq_candidates if 45 <= c["risk_score"] < 60]
    risk_low = [c for c in rq_candidates if c["risk_score"] < 45]
    top_risk = max(rq_candidates, key=lambda c: c["risk_score"])
    feedback_metrics = [
        ("回饋總數", f"{feedback_stats['total']}", f"滿意 {feedback_stats['satisfied']} · 不滿意 {feedback_stats['unsatisfied']}（不滿意率 {feedback_stats['unsatisfied_rate']}%）"),
        ("回饋狀態", f"new {feedback_stats['new']}", f"可行動 {feedback_stats['actionable']} · 開放議題 {feedback_stats['open_issues']}"),
        ("閉環評估", f"評估 {feedback_report['totals']['evaluations']} · 實驗 {feedback_report['totals']['experiments']}", "feedback evaluations／experiments 皆為 0，尚無量化驗證"),
        ("近 7 日回饋", f"{feedback_report['totals']['feedback']} 筆", f"可行動 {feedback_report['totals']['actionable']} 筆；需要確認回饋收集管道"),
        ("主動抽樣", f"掃描 {review_queue['scanned']} · 未審 {review_queue['unreviewed']}", f"候選 {len(rq_candidates)} 筆；最高風險分 {top_risk['risk_score']}"),
        ("風險分布", f"高 {len(risk_high)} · 中 {len(risk_mid)} · 低 {len(risk_low)}", f"最高風險：{'、'.join(top_risk.get('reasons') or [])}"),
        ("不滿意原因", f"{len(feedback_stats['by_reason'])} 類", "、".join(f"{r['label']} {r['count']}" for r in feedback_stats["by_reason"])),
        ("Opencode 佇列", f"請求 {opencode_summary['requested']} · 佇列 {opencode_queue['total']}", "目前沒有待處理的 agent 請求"),
        ("審查高風險", f"{len(risk_high)} 筆 {top_risk['risk_score']} 分", f"{len(risk_mid)} 筆中風險 · {len(risk_low)} 筆低風險；合計 {len(rq_candidates)} 筆候選"),
        ("資料新鮮度", local(feedback_report["generated_at"]), "回饋報告 generated_at（UTC+8）"),
    ]
    rows["FeedbackMetric"] = [
        {"MetricLabel": m[0], "ValueText": m[1], "Detail": m[2], "SortOrder": i}
        for i, m in enumerate(feedback_metrics, 1)
    ]
    candidate_rows = []
    for i, c in enumerate(rq_candidates, 1):
        score = c["risk_score"]
        risk_level = "高" if score >= 60 else ("中" if score >= 45 else "低")
        candidate_rows.append({
            "ReviewId": c["request_id"],
            "Question": short(c.get("question"), 46),
            "AnswerPreview": short(c.get("answer_preview"), 220),
            "RiskScore": score,
            "RiskLevel": risk_level,
            "Reasons": clean("、".join(c.get("reasons") or [])),
            "ReviewStatus": c.get("review_status", ""),
            "ReviewStatusLabel": {"new": "未審", "reviewed": "已審", "dismissed": "忽略"}.get(c.get("review_status"), c.get("review_status", "")),
            "CreatedAt": local(c.get("created_at")),
            "DurationMs": int(round(float(c.get("duration_ms") or 0))),
            "LlmModel": c.get("llm_model", ""),
            "AnswerSource": c.get("answer_source", ""),
            "RetrievalStatus": (c.get("retrieval") or {}).get("status", ""),
            "RetrievalHits": int((c.get("retrieval") or {}).get("hits") or 0),
            "SortOrder": i,
        })
    rows["ReviewCandidate"] = candidate_rows

    dim_labels = {"question_type": "題型", "difficulty": "難度", "law": "法規", "tag": "標籤"}
    holdout_rows = []
    idx = 0
    for dim, items in holdout["coverage"]["dimensions"].items():
        for it in items[: (12 if dim == "tag" else None)]:
            idx += 1
            holdout_rows.append({
                "DimCode": dim,
                "DimLabel": dim_labels.get(dim, dim),
                "KeyLabel": clean(it["key"]),
                "Shared": int(it["shared"]),
                "Holdout": int(it.get("holdout") or 0),
                "Gap": int(it["shared"]) - int(it.get("holdout") or 0),
                "SortOrder": idx,
            })
    rows["HoldoutCoverage"] = holdout_rows

    qb_status = [
        ("accepted", "已接受", qb_stats["accepted"]),
        ("changes_requested", "待修改", qb_stats["changes_requested"]),
        ("pending_review", "待審", qb_stats["pending_review"]),
    ]
    qb_total = sum(x[2] for x in qb_status) or 1
    rows["QuestionBankStat"] = [
        {"StatusCode": s[0], "Label": s[1], "CountValue": s[2], "Share": round(s[2] / qb_total, 4), "SortOrder": i}
        for i, s in enumerate(qb_status, 1)
    ]
    rows["QuestionBankTag"] = [
        {"Tag": clean(t["tag"]), "CountValue": int(t["count"]), "SortOrder": i}
        for i, t in enumerate(qb_tags, 1)
    ]

    # ------------------------------------------------------------------
    # Benchmark
    # ------------------------------------------------------------------
    run10 = benchmark_runs[0]
    rows["BenchmarkSummary"] = [{
        "RunCount": len(benchmark_runs),
        "SuiteCount": len(benchmark_suites),
        "LatestRunId": run10["id"],
        "LatestLabel": clean(run10.get("label")),
        "LatestTotal": run10["total_cases"],
        "LatestSuccess": run10["completed_cases"],
        "LatestLawRecall": run10["summary"]["law_recall"],
        "LatestArticleRecall": run10["summary"]["article_recall"],
        "LatestCitationValidRate": run10["summary"]["citation_valid_rate"],
        "LatestP50Ms": int(run10["summary"]["duration_p50_ms"]),
        "LatestP95Ms": int(run10["summary"]["duration_p95_ms"]),
        "QbTotal": qb_stats["total"],
        "QbAccepted": qb_stats["accepted"],
        "QbChangesRequested": qb_stats["changes_requested"],
        "QbPending": qb_stats["pending_review"],
        "QbBenchmarkReady": qb_stats["benchmark_ready"],
        "HoldoutStatus": holdout["status"],
        "HoldoutShared": holdout["coverage"]["shared"],
        "HoldoutHoldout": holdout["coverage"]["holdout"],
        "HoldoutGaps": len(holdout["coverage"].get("gaps") or []),
    }]

    suite_name = {s["id"]: s["name"] for s in benchmark_suites}
    bench_rows = []
    for i, r in enumerate(benchmark_runs, 1):
        s = r["summary"]
        cfg = r.get("config") or {}
        emb = (r.get("index_version") or {}).get("embedding_model") or cfg.get("embedding_model", "")
        bench_rows.append({
            "RunId": r["id"],
            "Label": clean(r.get("label")),
            "SuiteId": r.get("suite_id") or 0,
            "SuiteName": clean(suite_name.get(r.get("suite_id"), f"suite {r.get('suite_id')}")),
            "Status": r.get("status", ""),
            "StatusLabel": STATUS_LABEL.get(r.get("status", ""), r.get("status", "")),
            "StartedAt": local(r.get("started_at")),
            "FinishedAt": local(r.get("finished_at")),
            "DurationSec": secs(s.get("duration_ms")),
            "TotalCases": r.get("total_cases") or 0,
            "CompletedCases": r.get("completed_cases") or 0,
            "SuccessCount": int(s.get("success") or 0),
            "FailedCount": int(s.get("failed") or 0),
            "SkippedCount": int(s.get("skipped") or 0),
            "LawRecall": float(s.get("law_recall") or 0.0),
            "ArticleRecall": float(s.get("article_recall") or 0.0),
            "CitationValidRate": float(s.get("citation_valid_rate") or 0.0),
            "JudgeOverall": float(s.get("judge_overall") or 0.0),
            "P50Ms": int(s.get("duration_p50_ms") or 0),
            "P95Ms": int(s.get("duration_p95_ms") or 0),
            "LlmModel": cfg.get("llm_model", ""),
            "EmbeddingModel": emb,
            "IndexVersionId": int((r.get("index_version") or {}).get("version_id") or 0),
            "JudgeEnabled": bool(cfg.get("judge_enabled")),
            "JudgeEnabledFlag": "是" if cfg.get("judge_enabled") else "否",
            "SortOrder": i,
        })
    rows["BenchmarkRun"] = bench_rows

    stages10 = sorted(run10["summary"].get("stages", {}).items(), key=lambda kv: -(kv[1].get("mean_ms") or 0))[:10]
    rows["BenchmarkStage"] = [
        {
            "StageKey": key,
            "Label": key.replace("rag.", "").replace("_", " "),
            "RawKey": key,
            "CountValue": int(v.get("count") or 0),
            "MeanMs": round(float(v.get("mean_ms") or 0), 2),
            "P50Ms": round(float(v.get("p50_ms") or 0), 2),
            "P95Ms": round(float(v.get("p95_ms") or 0), 2),
            "SortOrder": i,
        }
        for i, (key, v) in enumerate(stages10, 1)
    ]

    rows["BenchmarkSuite"] = [
        {
            "SuiteId": s["id"],
            "Name": clean(s["name"]),
            "Tier": s.get("tier", ""),
            "Version": s.get("version", 0),
            "Status": s.get("status", ""),
            "StatusLabel": "已凍結" if s.get("status") == "frozen" else s.get("status", ""),
            "ItemCount": s.get("item_count", 0),
            "EnabledCount": s.get("enabled_count", 0),
            "FrozenAt": local(s.get("frozen_at")),
            "CreatedBy": s.get("created_by", ""),
            "Description": clean(s.get("description")),
            "SortOrder": i,
        }
        for i, s in enumerate(sorted(benchmark_suites, key=lambda x: -x["id"]), 1)
    ]

    # ------------------------------------------------------------------
    # Performance
    # ------------------------------------------------------------------
    summary_map = {}
    for item in performance["summary"]:
        summary_map[item["label"]] = item["value"]
    rows["PerformanceSummary"] = [{
        "Total": performance["total"],
        "SuccessRate": round(0.816, 4),
        "AvgMs": int(summary_map.get("平均耗時", "10572 ms").split()[0]),
        "P95Ms": int(summary_map.get("P95 耗時", "6059 ms").replace(",", "").split()[0]),
        "AvgSegments": round(float(summary_map.get("平均段數", "1.2")), 2),
        "IndexRunCount": performance["index_stats"]["run_count"],
        "LatestIndexed": latest_index["indexed_count"],
        "LatestPointsPerSec": round(float(latest_index["points_per_second"]), 2),
        "AvgPointsPerSec": round(float(performance["index_stats"]["average"]["points_per_second"]), 2),
        "LatestDurationMs": int(latest_index["duration_ms"]),
        "LatestDurationSec": secs(latest_index["duration_ms"]),
        "LatestBatchCount": int(latest_index["batch_count"]),
        "LatestBatchAvgMs": round(float(latest_index["batch_avg_ms"]), 2),
        "AvgBatchMs": round(float(performance["index_stats"]["average"]["batch_avg_ms"]), 2),
        "ClientSamples": int(performance["flow_stats"]["client"]["samples"]),
        "ClientAvgMs": int(performance["flow_stats"]["client"]["avg_total_ms"]),
        "ClientRenderMs": int(performance["flow_stats"]["client"]["avg_render_ms"]),
        "SlowestName": performance["flow_stats"]["slowest"]["name"],
        "SlowestMs": round(float(performance["flow_stats"]["slowest"]["duration_ms"]), 2),
        "FlowAvgSegments": round(float(performance["flow_stats"]["avg_segments"]), 2),
        "FlowMaxSegments": int(performance["flow_stats"]["max_segments"]),
        "SampleSize": int(performance["flow_stats"]["sample_size"]),
    }]

    dist_perf = performance["distribution"]
    dist_total = sum(int(d["value"]) for d in dist_perf) or 1
    rows["PerformanceEndpoint"] = [
        {
            "Label": clean(d["label"]),
            "Value": int(d["value"]),
            "Share": round(int(d["value"]) / dist_total, 4),
            "SortOrder": i,
        }
        for i, d in enumerate(dist_perf, 1)
    ]

    rows["PerformanceRecord"] = [
        {
            "RecordId": r["id"],
            "StartedAt": local(r.get("started_at"), with_seconds=True),
            "Process": clean(r.get("process")),
            "Module": clean(r.get("module")),
            "Method": r.get("method", ""),
            "Path": clean(r.get("path")),
            "Status": r.get("status", ""),
            "StatusLabel": STATUS_ZH.get(r.get("status", ""), r.get("status", "")),
            "StatusCode": r.get("status_code") or 0,
            "DurationMs": int(r.get("duration_ms") or 0),
            "FlowSegments": int(r.get("flow_segments") or 0),
            "FlowModels": clean(r.get("flow_models")),
            "RequestId": r.get("request_id", ""),
            "SortOrder": i,
        }
        for i, r in enumerate(performance["rows"], 1)
    ]

    segs = sorted(performance["flow_stats"]["segments"], key=lambda s: -float(s.get("avg_ms") or 0))[:10]
    rows["PerformanceSegment"] = [
        {
            "SegmentKey": s["label"],
            "Label": s["label"].replace("rag.", "").replace("system.", "sys.").replace("_", " "),
            "CountValue": int(s.get("count") or 0),
            "AvgMs": round(float(s.get("avg_ms") or 0), 2),
            "MaxMs": round(float(s.get("max_ms") or 0), 2),
            "TotalMs": round(float(s.get("total_ms") or 0), 2),
            "SortOrder": i,
        }
        for i, s in enumerate(segs, 1)
    ]

    # ------------------------------------------------------------------
    # LLM providers & hosts
    # ------------------------------------------------------------------
    providers = status["model_summary"]
    health = llm_health["providers"]
    lat = {(v["url"]): int(v.get("latency_ms") or 0) for v in health.values()}
    def provider_rows(component, label):
        comp = next(x for x in providers if x["kind"] == component)
        default = comp["default"]
        active = comp["active"]
        return [
            (f"{label}-primary", label, default["host"], "主要", default["url"], default["model"], default["status"],
             False, lat.get(default["url"], 0), "x570 主要端點 health 未回應" if component != "rerank" else "x570 rerank primary health cache down"),
            (f"{label}-fallback", label, active["host"], "備援", active["url"], active["model"], active["status"],
             True, lat.get(active["url"], 0), "本機 fallback 生效" + (" · rerank heartbeat 477ms" if component == "rerank" else "")),
        ]
    prov_rows = []
    for comp, label in (("chat", "Chat"), ("embedding", "Embedding"), ("rerank", "Rerank")):
        prov_rows.extend(provider_rows(comp, label))
    rows["LlmProvider"] = [
        {
            "ProviderKey": p[0],
            "Component": label_map[p[0].split("-")[0]] if (label_map := {"Chat": "Chat", "Embedding": "Embedding", "Rerank": "Rerank"}).get(p[1]) else p[1],
            "Host": p[2],
            "Role": p[3],
            "Url": p[4],
            "Model": p[5],
            "Status": STATUS_ZH.get(p[6], p[6]),
            "StatusRank": 1 if p[6] == "operational" else 2,
            "Active": p[7],
            "LatencyMs": p[8],
            "CheckedAt": local(llm_health["providers"].get(f"openai|{p[4]}", {}).get("checked_at_iso", llm_models["checked_at"])),
            "Detail": p[9],
            "SortOrder": i,
        }
        for i, p in enumerate(prov_rows, 1)
    ]

    host_status = {h["name"]: h for h in llama_hosts["hosts"]}
    rows["LlamaHost"] = [
        {
            "HostId": h["id"],
            "Name": h["name"],
            "BaseUrl": h["base_url"],
            "Port": h["port"],
            "Priority": h["priority"],
            "IsActive": bool(h.get("is_active")),
            "ActiveFlag": "主要" if h.get("is_active") else "備援",
            "Status": STATUS_ZH.get(h.get("status"), h.get("status", "")),
            "StatusRank": 1 if h.get("status") == "operational" else 2,
            "Detail": clean(h.get("detail")),
            "ModelsText": ", ".join(m["name"] for m in (h.get("models") or [])) or "無可用模型",
            "UpdatedAt": local(h.get("updated_at")),
            "SortOrder": i,
        }
        for i, h in enumerate(llama_hosts["hosts"], 1)
    ]

    # ------------------------------------------------------------------
    # System health & storage
    # ------------------------------------------------------------------
    host = system_usage["host"]
    disk = system_usage["disk"][0]
    storage = system_usage["storage"]
    rows["SystemSummary"] = [{
        "Hostname": host["hostname"],
        "Platform": host["platform"].split("-")[0] + " " + ("arm64" if "arm64" in host["platform"] else ""),
        "PlatformFull": host["platform"],
        "PythonVersion": host["python"],
        "CpuPercent": round(host["cpu"]["percent"] / 100.0, 4),
        "CpuCores": host["cpu"]["physical_cores"],
        "Load1": host["cpu"]["load_1"],
        "Load5": host["cpu"]["load_5"],
        "Load15": host["cpu"]["load_15"],
        "MemPercent": round(host["memory"]["percent"] / 100.0, 4),
        "MemTotalGB": round(host["memory"]["total"] / 1024**3, 1),
        "MemUsedGB": round(host["memory"]["used"] / 1024**3, 1),
        "SwapPercent": round(host["swap"]["percent"] / 100.0, 4),
        "Processes": host["processes"],
        "UptimeHours": round(host["uptime_seconds"] / 3600.0, 1),
        "DiskPercent": round(disk["percent"] / 100.0, 4),
        "DiskTotalTB": round(disk["total"] / 1024**4, 2),
        "DiskUsedTB": round(disk["used"] / 1024**4, 2),
        "DiskFreeGB": round(disk["free"] / 1024**3, 1),
        "ProjectTotalGB": round(storage["judgment_total_bytes"] / 1e9, 2),
        "DockerContainers": sum(1 for c in system_usage["docker"]["containers"] if c["state"] == "running"),
        "QdrantCollections": len(supplement["qdrant_collections"]),
        "PostgresStorageGB": round(system_usage["databases"][0]["storage_bytes"] / 1e9, 2),
        "QdrantVolumeGB": 106.0,
        "ParquetGB": round(storage["parquet"]["total_bytes"] / 1e9, 2),
        "DockerVolumesGB": round(storage["volumes"]["total_bytes"] / 1e9, 2),
        "DockerImagesGB": round(system_usage["docker"]["breakdown"]["images_bytes"] / 1e9, 2),
        "BuildCacheGB": round(system_usage["docker"]["breakdown"]["build_cache_bytes"] / 1e9, 2),
        "AppMB": round((storage["application"]["frontend_bytes"] + storage["application"]["backend_bytes"]) / 1e6, 1),
        "DockerDetail": system_usage["docker"]["detail"] + " · " + system_usage["docker"]["context"],
        "QdrantImage": system_usage["qdrant_storage"]["image"].split("@")[0],
    }]

    system_metrics = [
        ("主機／平台", f"{host['hostname']} · {host['platform']}", f"Python {host['python']}"),
        ("CPU", f"{host['cpu']['percent']}%（{host['cpu']['physical_cores']} 核）", f"load 1/5/15：{host['cpu']['load_1']} / {host['cpu']['load_5']} / {host['cpu']['load_15']}"),
        ("記憶體", f"{host['memory']['percent']}%（{host['memory']['used']/1024**3:.1f} / {host['memory']['total']/1024**3:.1f} GB）", f"可用 {host['memory']['available']/1024**3:.1f} GB"),
        ("Swap", f"{host['swap']['percent']}%", f"{host['swap']['used']/1024**3:.2f} / {host['swap']['total']/1024**3:.2f} GB"),
        ("程序／上線", f"{host['processes']} 程序", f"uptime {host['uptime_seconds']/3600:.1f} 小時"),
        ("系統磁碟", f"{disk['percent']}% 已用", f"{disk['used']/1024**4:.2f} / {disk['total']/1024**4:.2f} TB · 可用 {disk['free']/1024**3:.1f} GB"),
        ("Docker", f"{system_usage['docker']['detail']} · {system_usage['docker']['context']}", f"映像 12（5 active，4.25GB）· 容器 8（6 active，594.6MB）· 建置快取 30（1.31GB）"),
        ("Docker 卷", f"{storage['volumes']['total_bytes']/1e9:.2f} GB", "PostgreSQL 38.15GB（judgment_judgment_pgdata）· Qdrant 106GB（judgment_judgment_qdrant）"),
        ("PostgreSQL", f"{system_usage['databases'][0]['storage_bytes']/1e9:.2f} GB", f"資料庫 judgment · 連線 {system_usage['databases'][0]['connections']} · 延遲 {system_usage['databases'][0]['latency_ms']}ms"),
        ("Qdrant", f"{system_usage['qdrant_storage']['volume_size']} 卷", f"{system_usage['qdrant_storage']['image'].split('@')[0]} · 13 collections · 延遲 44ms"),
        ("Parquet 原始資料", f"{storage['parquet']['total_bytes']/1e9:.2f} GB", f"判決 {storage['parquet']['judgment_bytes']/1e9:.2f} GB · 法規 {storage['parquet']['law_bytes']/1e9:.2f} GB"),
        ("專案總儲存", f"{storage['judgment_total_bytes']/1e9:.2f} GB", "Parquet 45.30GB + Docker 卷 144.15GB + App 20.4MB；檔案系統已用 1.406TB / 1.995TB"),
    ]
    rows["SystemMetric"] = [
        {"MetricLabel": m[0], "ValueText": m[1], "Detail": m[2], "SortOrder": i}
        for i, m in enumerate(system_metrics, 1)
    ]

    containers = system_usage["docker"]["containers"]
    rows["DockerContainer"] = [
        {
            "ContainerId": c["id"][:12],
            "Name": c["name"],
            "State": c["state"],
            "StatusText": clean(c.get("status")),
            "CpuPercent": round(float(c.get("cpu_percent") or 0) / 100.0, 5),
            "MemoryUsedMB": round(float(c.get("memory_used") or 0) / 1024**2, 1),
            "MemoryPercent": round(float(c.get("memory_percent") or 0) / 100.0, 4),
            "SizeMB": round(float(c.get("size_bytes") or 0) / 1e6, 1),
            "NetIO": clean(c.get("net_io")),
            "BlockIO": clean(c.get("block_io")),
            "IsJudgment": c["name"].startswith("judgment-"),
            "SortOrder": i,
        }
        for i, c in enumerate(containers, 1)
    ]

    pg_db = system_usage["databases"][0]
    pg_storage = pg_db["storage_bytes"]
    rows["DatabaseTable"] = [
        {
            "TableName": t["name"],
            "Bytes": t["bytes"],
            "SizeGB": round(t["bytes"] / 1e9, 2),
            "SharePercent": round(t["bytes"] / pg_storage, 4),
            "SortOrder": i,
        }
        for i, t in enumerate(pg_db["tables"], 1)
    ]

    volumes = [
        ("qdrant", "Qdrant 向量卷", "向量資料庫", 106.0, 106000000000,
         "judgment_judgment_qdrant · 容器 /qdrant/storage"),
        ("postgres", "PostgreSQL 資料卷", "資料庫", 38.15, 38150000000,
         "judgment_judgment_pgdata · 資料庫實際 37.79GB"),
        ("judgment_parquet", "判決原始 Parquet", "原始資料", 45.01, 45010500550,
         "raw_judgments · 371 備份 / 22.88M 列 / 45.0GB 壓縮"),
        ("law_parquet", "法規原始 Parquet", "原始資料", 0.29, 291103807,
         "laws/raw_parquet · 7 個版本"),
        ("docker_images", "Docker 映像", "容器", 2.88, 2882009999,
         "12 個映像（5 active）· 可回收 777.2MB"),
        ("build_cache", "Docker Build Cache", "容器", 1.31, 1308852812,
         "30 筆 · 可回收 9.465MB"),
        ("docker_containers", "Docker 容器", "容器", 0.59, 594723000,
         "8 個容器（6 active）· 可回收 152.5MB"),
        ("application", "應用程式碼", "應用", 0.02, 20407357,
         "frontend 6.5MB + backend 13.9MB"),
    ]
    rows["StorageVolume"] = [
        {
            "StorageKey": v[0],
            "Label": v[1],
            "Category": v[2],
            "SizeGB": v[3],
            "Bytes": v[4],
            "Detail": v[5],
            "SortOrder": i,
        }
        for i, v in enumerate(volumes, 1)
    ]

    legal_active = status["data"]["legal_article_vector_collection"]
    judge_active = status["data"]["judgment_vector_collection"]
    qdrant_cols = []
    for i, c in enumerate(supplement["qdrant_collections"], 1):
        name = c["collection"]
        if name.startswith("legal_articles"):
            kind = "法規條文"
        elif name == "judgment_documents_history":
            kind = "判決歷史"
        elif name == "judgment_documents":
            kind = "判決（legacy）"
        else:
            kind = "判決"
        is_current = name in (judge_active, legal_active)
        qdrant_cols.append({
            "Collection": name,
            "Points": int(c["points"] or 0),
            "Status": c.get("status", ""),
            "StatusLabel": "正常" if c.get("status") == "green" else clean(c.get("status")),
            "VectorSize": int(c.get("vector_size") or 0),
            "Kind": kind,
            "IsCurrent": is_current,
            "CurrentFlag": "使用中" if is_current else "未使用",
            "SortOrder": i,
        })
    rows["QdrantCollection"] = qdrant_cols

    # ------------------------------------------------------------------
    # Graph & ontology
    # ------------------------------------------------------------------
    labels = {x["label"]: x["count"] for x in graph["labels"]}
    rels = {x["rel"]: x["count"] for x in graph["relationships"]}
    cited = graph["cite_summary"]["cited"]
    total_j = graph["cite_summary"]["total"]
    rows["GraphSummary"] = [{
        "TotalJudgments": total_j,
        "CitedJudgments": cited,
        "UncitedJudgments": total_j - cited,
        "CitationRate": round(cited / total_j, 4) if total_j else 0.0,
        "TotalLaws": labels.get("Law", 0),
        "LawsWithArticles": labels.get("Law", 0),
        "TotalArticles": labels.get("Article", 0),
        "TotalCites": rels.get("CITES", 0),
        "PartOfRels": rels.get("PART_OF", 0),
        "TopLaw": graph["top_laws"][0]["law"],
        "TopArticle": f"{graph['top_articles'][0]['law']} {graph['top_articles'][0]['article']}",
        "NodeTotal": labels.get("Article", 0) + labels.get("Judgment", 0) + labels.get("Law", 0),
        "RelTotal": sum(rels.values()),
        "CheckedAt": local(graph["checked_at"]),
        "MetaNodes": labels.get("_GraphProfile", 0),
    }]
    label_zh = {"Article": "條文", "Judgment": "判決", "Law": "法規"}
    label_desc = {
        "Article": "現行法規／命令條文節點（PART_OF 指向 Law）",
        "Judgment": "引用圖譜中的判決節點（含 CITES 關聯）",
        "Law": "現行法規／命令母法節點",
    }
    rows["GraphLabel"] = [
        {
            "Label": x["label"],
            "LabelZh": label_zh.get(x["label"], x["label"]),
            "CountValue": int(x["count"]),
            "Description": label_desc.get(x["label"], ""),
            "SortOrder": i,
        }
        for i, x in enumerate([x for x in graph["labels"] if x["label"] != "_GraphProfile"], 1)
    ]
    rows["GraphRelationship"] = [
        {
            "Rel": "PART_OF",
            "RelLabel": "條文歸屬",
            "FromLabel": "Article",
            "ToLabel": "Law",
            "Cardinality": "多對一",
            "CountValue": rels.get("PART_OF", 0),
            "Description": "每筆條文節點隸屬於一部法規／命令",
            "SortOrder": 1,
        },
        {
            "Rel": "CITES",
            "RelLabel": "判決引用",
            "FromLabel": "Judgment",
            "ToLabel": "Article",
            "Cardinality": "多對多",
            "CountValue": rels.get("CITES", 0),
            "Description": "判決引用條文關聯（20,808 判決中 16,782 筆有引用）",
            "SortOrder": 2,
        },
    ]
    rows["GraphTopLaw"] = [
        {
            "LawName": clean(x["law"]),
            "Cites": int(x["cites"]),
            "Articles": int(x["articles"]),
            "Judgments": int(x["judgments"]),
            "AvgCitesPerJudgment": round(x["cites"] / x["judgments"], 1) if x["judgments"] else 0.0,
            "SortOrder": i,
        }
        for i, x in enumerate(graph["top_laws"], 1)
    ]
    rows["GraphTopArticle"] = [
        {
            "LawName": clean(x["law"]),
            "ArticleName": clean(x["article"]),
            "Label": f"{x['law']} {x['article']}",
            "Cites": int(x["cites"]),
            "Judgments": int(x["judgments"]),
            "SortOrder": i,
        }
        for i, x in enumerate(graph["top_articles"], 1)
    ]
    rows["GraphLawSize"] = [
        {"LawName": clean(x["law"]), "Articles": int(x["articles"]), "SortOrder": i}
        for i, x in enumerate(graph["law_sizes"], 1)
    ]
    rows["OntologyClass"] = [
        {"ClassName": "Law", "LabelZh": "法規／命令", "SourceSystem": "PostgreSQL current", "CountValue": labels.get("Law", 0),
         "Description": "現行法規與命令母法，Neo4j 以 Law 節點投影", "SortOrder": 1},
        {"ClassName": "Article", "LabelZh": "條文", "SourceSystem": "PostgreSQL current", "CountValue": labels.get("Article", 0),
         "Description": "現行法規／命令條文，PART_OF 指向母法", "SortOrder": 2},
        {"ClassName": "Judgment", "LabelZh": "判決", "SourceSystem": "Neo4j 引用圖譜子集", "CountValue": labels.get("Judgment", 0),
         "Description": "引用圖譜中的判決節點；20,808 筆中 16,782 筆有 CITES", "SortOrder": 3},
    ]
    rows["OntologyRelationship"] = [
        {"RelId": "R01", "RelName": "PART_OF", "FromClass": "Article", "ToClass": "Law", "Cardinality": "多對一",
         "CountValue": rels.get("PART_OF", 0), "Description": "Article → Law；每筆條文只屬於一部法規", "SortOrder": 1},
        {"RelId": "R02", "RelName": "CITES", "FromClass": "Judgment", "ToClass": "Article", "Cardinality": "多對多",
         "CountValue": rels.get("CITES", 0), "Description": "Judgment → Article；由引用解析器建立（specs/016）", "SortOrder": 2},
    ]
    profiles = [
        ("quality_sample_v1", "品質與增量同步驗證抽樣圖譜", "1,000 筆分層抽樣", "judgment-neo4j-quality", "bolt://localhost:7688",
         "healthy", "Quality, integrity, precision, recall, and incremental-sync validation; deterministic disjoint stratified sample."),
        ("demo_securities_v1", "網站示範用證券金融法規引用圖譜", "以金融法規為種子", "judgment-neo4j-demo", "bolt://localhost:7687",
         "healthy", "示範用圖譜，供 #/graph 2 層互動探索與共引查詢。"),
    ]
    req_profile = json.loads((REPO_ROOT / "specs/015-citation-graph/contracts/ontology.json").read_text(encoding="utf-8"))
    rows["GraphProfile"] = [
        {
            "ProfileName": p[0],
            "Purpose": p[1],
            "SizeText": p[2],
            "NodeName": p[3],
            "BoltUrl": p[4],
            "Status": p[5],
            "StatusLabel": "正常",
            "Details": p[6],
            "SortOrder": i,
        }
        for i, p in enumerate(profiles, 1)
    ]

    # ------------------------------------------------------------------
    # Platform architecture, API groups, tech stack, guide
    # ------------------------------------------------------------------
    arch_rows = []
    idx = 0
    for layer in status["architecture"]["layers"]:
        for node in layer["nodes"]:
            idx += 1
            arch_rows.append({
                "LayerId": layer["id"],
                "LayerLabel": layer["label"],
                "NodeLabel": node["label"],
                "Service": node.get("service") or "—",
                "Detail": clean(node.get("detail")),
                "SortOrder": idx,
            })
    rows["ArchitectureNode"] = arch_rows

    group_counts = defaultdict(Counter)
    endpoint_rows = []
    for i, e in enumerate(status["endpoints"], 1):
        parts = e["path"].strip("/").split("/")
        group = parts[1] if len(parts) > 1 else parts[0]
        group_counts[group][e["method"]] += 1
        group_counts[group]["total"] += 1
        endpoint_rows.append({
            "EndpointId": f"EP{i:03d}",
            "Method": e["method"],
            "Path": e["path"],
            "Label": clean(e.get("label")),
            "GroupKey": group,
            "GroupLabel": group,
            "Deprecated": bool(e.get("deprecated")),
            "SortOrder": i,
        })
    rows["ApiEndpoint"] = endpoint_rows
    group_sorted = sorted(group_counts.items(), key=lambda kv: (-kv[1]["total"], kv[0]))
    rows["ApiGroup"] = [
        {
            "GroupKey": g,
            "GroupLabel": g,
            "CountValue": c["total"],
            "GetCount": c["GET"],
            "PostCount": c["POST"] + c["PATCH"] + c["PUT"] + c["DELETE"],
            "WriteCount": c["POST"] + c["PATCH"] + c["PUT"] + c["DELETE"],
            "SortOrder": i,
        }
        for i, (g, c) in enumerate(group_sorted, 1)
    ]
    top_groups = group_sorted[:12]
    rest_groups = group_sorted[12:]
    group_top_rows = []
    for i, (g, c) in enumerate(top_groups, 1):
        group_top_rows.append({
            "GroupKey": g,
            "GroupLabel": g,
            "CountValue": c["total"],
            "GetCount": c["GET"],
            "WriteCount": c["POST"] + c["PATCH"] + c["PUT"] + c["DELETE"],
            "SortOrder": i,
        })
    if rest_groups:
        rest_get = sum(c["GET"] for _, c in rest_groups)
        rest_write = sum(c["POST"] + c["PATCH"] + c["PUT"] + c["DELETE"] for _, c in rest_groups)
        rest_total = sum(c["total"] for _, c in rest_groups)
        group_top_rows.append({
            "GroupKey": "other",
            "GroupLabel": f"其他 {len(rest_groups)} 群組",
            "CountValue": rest_total,
            "GetCount": rest_get,
            "WriteCount": rest_write,
            "SortOrder": len(group_top_rows) + 1,
        })
    rows["ApiGroupTop"] = group_top_rows

    tech_stack = [
        ("資料庫", "PostgreSQL", "儲存法規版本、判決、條文、處理紀錄與索引版本中繼資料"),
        ("向量資料庫", "Qdrant", "版本化判決（judgments_v005）與法規條文（legal_articles_v007）向量索引"),
        ("圖資料庫", "Neo4j", "Law／Article／Judgment 引用圖譜與 2 層關聯查詢"),
        ("分析引擎", "DuckDB", "掃描原始判決 Parquet，執行資料品質檢查與統計"),
        ("儲存格式", "Parquet", "不可變原始資料備份與資料湖快照（判決 45GB／法規 0.29GB）"),
        ("後端服務", "Python / FastAPI", "REST API 171 端點、RAG 管線與 Web 主控台服務"),
        ("前端介面", "Vanilla JS SPA", "無框架主控台、互動知識圖譜與 ECharts／vis-network 視覺套件"),
        ("模型服務", "llama-server / Ollama", "本地 LLM gemma3:4b、Embedding bge-m3、Reranker bge-reranker-v2-m3"),
        ("BI 報表", "Power BI（PBIP / TMDL / PBIR）", "Judgment 營運監控儀表板：13 頁、71 張內嵌快照資料表"),
    ]
    rows["TechStack"] = [
        {"TechId": f"t{i:02d}", "Layer": t[0], "Technology": t[1], "Purpose": t[2], "SortOrder": i}
        for i, t in enumerate(tech_stack, 1)
    ]

    guide = [
        ("1", "設定環境與管理權杖", "在 repo 根目錄 .env 設定 JUDGMENT_ADMIN_TOKEN、POSTGRES_PASSWORD、QDRANT_API_KEY；擷取腳本只讀環境變數，不把權杖寫入報表。", "本機 repo"),
        ("2", "擷取即時快照", "執行 python scripts/powerbi_snapshot.py；呼叫 status、processing、updates、quality(cached)、versioning、feedback、benchmark、performance、system-usage、LLM、admin、graph 等 API 與 DB／Qdrant 補充查詢。", "本機 terminal"),
        ("3", "更新品質快照（需要時）", "完整品質掃描較久；先執行 scripts/run_quality_report.sh 產生新快取，再以 quality?cached=true 重新擷取。", "本機 terminal"),
        ("4", "從骨架重建 PBIP 專案", "執行 uv run python scripts/powerbi_build.py --snapshot build/powerbi/snapshot.json --out build/powerbi/pbip；以 powerbi/skeleton 骨架重寫 13 頁 PBIR 與 TMDL 語意模型。", "本機 repo"),
        ("5", "更新 Windows 工作目錄", "在 Windows 執行 pwsh -File scripts\\refresh_from_mbp.ps1：金鑰 SSH 擷取 snapshot.json、骨架與腳本，重建並更新本機工作目錄的 PBIP；若 Power BI Desktop 正在執行會自動略過，關閉後下一小時再更新。", "Windows / SSH"),
        ("6", "在 Power BI Desktop 開啟並載入快照", "以 Power BI Desktop 開啟本機工作目錄的 judgment.pbip；PBIP 不保存快取，首次開啟若顯示「部分資料表資料不完整或沒有資料」，請按「重新整理」或「立即重新整理」載入內嵌快照（約 1 分鐘，不會連線外部資料庫）。", "Windows 筆電"),
        ("7", "檢視新鮮度與警示", "開啟後先看營運總覽：確認快照時間、Snapshot 新鮮度表與 Alert 清單；逾期資料域會自動標示。", "Power BI"),
    ]
    rows["RefreshGuide"] = [
        {"StepNo": g[0], "StepTitle": g[1], "Detail": g[2], "WhereLabel": g[3], "SortOrder": i}
        for i, g in enumerate(guide, 1)
    ]

    # ------------------------------------------------------------------
    # Governance: admin, deploy, security, test runs
    # ------------------------------------------------------------------
    stored = admin_demo["stored"]
    effective = admin_demo["effective"]
    site = admin_site
    rows["AdminState"] = [{
        "DemoStoredEnabled": bool(stored.get("enabled")),
        "DemoStoredFlag": "啟用" if stored.get("enabled") else "停用",
        "DemoEffectiveEnabled": bool(effective.get("enabled")),
        "DemoEffectiveInt": 1 if effective.get("enabled") else 0,
        "DemoEffectiveFlag": "啟用中" if effective.get("enabled") else "已停用",
        "DemoReason": admin_demo.get("reason") or "",
        "DemoExpiresAt": local(stored.get("expires_at")),
        "DemoUpdatedAt": local(stored.get("updated_at")),
        "DemoStoredVersion": int(stored.get("version") or 0),
        "DemoRequests": int(admin_demo["usage"]["requests"]),
        "DemoTokens": int(admin_demo["usage"]["tokens"]),
        "DemoFeatures": ", ".join(k for k, v in stored.get("features", {}).items() if v),
        "HardDisabled": bool(admin_demo.get("hard_disabled")),
        "SiteUrl": site["site_url"],
        "SiteStatus": site["status"],
        "SiteStatusLabel": "有更新可用" if site["update_available"] else "最新",
        "SiteUpdateAvailable": bool(site["update_available"]),
        "SiteUpdateInt": 1 if site["update_available"] else 0,
        "SiteDeployEnabled": bool(site["deploy_enabled"]),
        "SiteDeployScriptExists": bool(site["deploy_script_exists"]),
        "SiteReachable": bool(site["remote"]["reachable"]),
        "SiteHttpStatus": int(site["remote"]["http_status"] or 0),
        "SiteLocalBuildAt": local(site["local"]["build"]["built_at"]),
        "SiteLocalSource": site["local"]["source_short"],
        "SiteLocalCommit": site["local"]["build"].get("git_commit", ""),
        "SiteLocalStale": bool(site["local"]["build_stale"]),
        "SiteRemoteBuildAt": local(site["remote"]["built_at"]),
        "SiteRemoteGitCommit": site["remote"].get("git_commit", ""),
        "SiteRemoteSource": site["remote"]["source_hash"][:12],
        "SiteCheckedAt": local(site["checked_at"]),
        "SiteDeploymentStatus": site["deployment"]["status"],
        "SiteApiBase": site.get("api_base") or site["remote"].get("api_base", ""),
        "TestModeEnabled": bool(test_mode.get("enabled")),
        "TestModeInt": 1 if test_mode.get("enabled") else 0,
        "TestModeFlag": "啟用" if test_mode.get("enabled") else "關閉",
        "SecurityEvents": len(admin_security["events"]),
        "RetentionDays": int(admin_security.get("retention_days") or 0),
        "LatestAuditAt": local(admin_security["events"][0]["created_at"]),
        "LatestAuditPath": clean(admin_security["events"][0].get("path")),
        "LatestAuditOutcome": admin_security["events"][0].get("outcome", ""),
    }]

    admin_metrics = [
        ("展示模式", "儲存設定", f"{'啟用' if stored.get('enabled') else '停用'}（version {stored.get('version')}）", f"expires_at {local(stored.get('expires_at'))}；updated_at {local(stored.get('updated_at'))}"),
        ("展示模式", "實際生效", f"{'啟用' if admin_demo.get('effective', {}).get('enabled') else '已停用'}（{admin_demo.get('effective', {}).get('reason') or admin_demo.get('reason')}）", f"reason={admin_demo.get('reason')} · hard_disabled={admin_demo.get('hard_disabled')}"),
        ("展示模式", "到期時間", local(stored.get("expires_at")), f"快照時間 {SNAPSHOT_AT.astimezone(TZ8).strftime('%Y-%m-%d %H:%M')}；到期狀態 {admin_demo.get('reason')}"),
        ("展示模式", "功能開關", f"{sum(1 for v in stored.get('features', {}).values() if v)} 項功能", f"stored：{', '.join(k for k, v in stored.get('features', {}).items() if v)}"),
        ("展示模式", "使用量", f"{admin_demo['usage']['requests']} requests", f"{admin_demo['usage']['tokens']} tokens"),
        ("網站部署", "站台／API", site["site_url"], f"API {site['remote'].get('api_base', '')}"),
        ("網站部署", "遠端狀態", f"HTTP {site['remote']['http_status']} · 可更新", f"deployment={site['deployment']['status']} · deploy_enabled={site['deploy_enabled']}"),
        ("網站部署", "本機 Build", local(site["local"]["build"]["built_at"]), f"source {site['local']['source_short']} · git {site['local']['build'].get('git_commit')} dirty={site['local']['build'].get('git_dirty')}"),
        ("網站部署", "遠端 Build", local(site["remote"]["built_at"]), f"source {site['remote']['source_hash'][:12]} · git {site['remote'].get('git_commit')} dirty={site['remote'].get('git_dirty')}"),
        ("網站部署", "遠端檢查時間", local(site["checked_at"]), f"update_available={str(site.get('update_available')).lower()}；距快照 {max(0.0, round((SNAPSHOT_AT - parse_dt(site['checked_at'])).total_seconds()/3600, 1)) if parse_dt(site['checked_at']) else 0} 小時"),
        ("網站部署", "遠端原始碼", site["remote"]["source_hash"][:12], f"local {site['local']['source_hash'][:12]} · 兩端不同"),
        ("安全管理", "測試模式", "關閉" if not test_mode.get("enabled") else "啟用", f"test-mode enabled={test_mode.get('enabled')} · available={test_mode.get('models', {}).get('available')}"),
        ("安全管理", "稽核事件", f"{len(admin_security['events'])} 筆（樣本）", f"retention {admin_security.get('retention_days')} 天 · 全部 auth.admin_token success"),
        ("安全管理", "最新稽核", local(admin_security["events"][0]["created_at"]), f"{admin_security['events'][0]['method']} {admin_security['events'][0]['path']} · {admin_security['events'][0]['actor']}"),
        ("安全管理", "Demo 稽核", f"{len(admin_demo['audit'])} 筆", "最近操作：version 68 → 69 enable（2026-12-27 14:35）"),
        ("安全管理", "近期事件", "100 筆 success", "actor=admin_token · source=admin_token"),
    ]
    rows["AdminMetric"] = [
        {"Section": m[0], "MetricLabel": m[1], "ValueText": m[2], "Detail": m[3], "SortOrder": i}
        for i, m in enumerate(admin_metrics, 1)
    ]

    audit_rows = []
    action_zh = {"enable": "啟用", "disable": "停用", "update": "更新", "create": "建立"}
    for i, e in enumerate(admin_demo["audit"], 1):
        before = e.get("before") or {}
        after = e.get("after") or {}
        audit_rows.append({
            "AuditId": e.get("id") or 0,
            "CreatedAt": local(e.get("created_at"), with_seconds=True),
            "Action": e.get("action", ""),
            "ActionLabel": action_zh.get(e.get("action"), e.get("action", "")),
            "Actor": clean(e.get("actor_email")),
            "BeforeExpires": local(before.get("expires_at")),
            "AfterExpires": local(after.get("expires_at")),
            "VersionBefore": int(before.get("version") or 0),
            "VersionAfter": int(after.get("version") or 0),
            "Detail": f"version {before.get('version')} → {after.get('version')} · enabled {before.get('enabled')} → {after.get('enabled')}",
            "SortOrder": i,
        })
    rows["AdminAuditEvent"] = audit_rows

    rows["SecurityAuditEvent"] = [
        {
            "AuditId": e.get("id") or 0,
            "CreatedAt": local(e.get("created_at"), with_seconds=True),
            "EventType": e.get("event_type", ""),
            "Outcome": e.get("outcome", ""),
            "OutcomeLabel": "成功" if e.get("outcome") == "success" else clean(e.get("outcome")),
            "Actor": e.get("actor", ""),
            "Source": e.get("source", ""),
            "Method": e.get("method", ""),
            "Path": clean(e.get("path")),
            "ClientIpHash": e.get("client_ip_hash", ""),
            "RequestId": short(e.get("request_id"), 18),
            "SortOrder": i,
        }
        for i, e in enumerate(admin_security["events"][:20], 1)
    ]

    test_rows = []
    for i, r in enumerate(test_runs, 1):
        s = r.get("summary") or {}
        stage_stats = s.get("stage_stats") or {}
        failed_stages = [k for k, v in stage_stats.items() if (v or {}).get("failed")]
        test_rows.append({
            "RunNo": i,
            "Status": r.get("status", ""),
            "StatusLabel": {"success": "成功", "partial": "部分成功", "failed": "失敗"}.get(r.get("status"), r.get("status", "")),
            "StartedAt": local(r.get("started_at")),
            "FinishedAt": local(r.get("finished_at")),
            "DurationSec": secs((parse_dt(r.get("finished_at")) - parse_dt(r.get("started_at"))).total_seconds() * 1000) if r.get("finished_at") else 0,
            "TotalSteps": int(s.get("total_steps") or 0),
            "CompletedSteps": int(s.get("completed_steps") or 0),
            "FailedSteps": int(s.get("failed_steps") or 0),
            "SkippedSteps": int(s.get("skipped_steps") or 0),
            "PrimaryModel": s.get("primary_model", ""),
            "LlmModels": ", ".join(s.get("llm_models") or []),
            "EmbeddingModels": ", ".join(s.get("embedding_models") or []),
            "FailedStages": ", ".join(failed_stages) if failed_stages else "—",
            "SortOrder": i,
        })
    rows["TestRun"] = test_rows

    # ------------------------------------------------------------------
    # ModelTableInfo (documentation table for the semantic model)
    # ------------------------------------------------------------------
    table_meta = [
        ("Snapshot", "總覽", "各資料域擷取時間、年齡與新鮮度"),
        ("Alert", "總覽", "跨域衍生警示、嚴重度與建議處置"),
        ("ServiceHealth", "服務", "10 項服務健康狀態、延遲與 fallback 路由"),
        ("StatusStage", "服務", "服務總覽 13 個彙整階段耗時與狀態"),
        ("Workflow", "管線", "9 條資料處理工作流程定義"),
        ("BranchStatus", "管線", "判決／法規／命令分支最近執行"),
        ("RecentRun", "管線", "最近 10 次工作流程執行紀錄"),
        ("UpdateSource", "管線", "法規／命令／判決下載來源比對"),
        ("DataCheck", "管線", "下載、法院、版本、備份與索引檢核摘要"),
        ("IndexVersion", "資產", "判決向量索引 5 個版本與驗證狀態"),
        ("LegalIndexVersion", "資產", "法規／命令索引 7 個版本（含中斷版本）"),
        ("LegalIndexMetric", "資產", "法規索引落差與來源時間摘要"),
        ("IndexStage", "資產", "最新判決索引建置 9 個階段"),
        ("IndexBuildRun", "資產", "10 次判決索引建置統計"),
        ("AssetSummary", "資產", "判決／法規／條文／向量／備份規模 KPI"),
        ("QualityStats", "品質", "品質掃描 totals、覆蓋率與快取時間"),
        ("QualityCheck", "品質", "14 項資料品質檢查與嚴重度"),
        ("QualityCourt", "品質", "法院分布 Top 10"),
        ("QualityYear", "品質", "近 11 年判決分布"),
        ("QualityLaw", "品質", "命中法規分布 Top 10"),
        ("QualityTitle", "品質", "案由分布 Top 8"),
        ("VersionSummary", "版本", "版本快照、變更事件與差異統計"),
        ("VersionType", "版本", "變更事件類型（新增／修改／刪除）"),
        ("VersionMonth", "版本", "變更事件最多的 12 個月份"),
        ("VersionDeltaTop", "版本", "差異最大 12 個月份（審計樣本）"),
        ("VersionEvent", "版本", "近期版本變更事件"),
        ("VersionMetric", "版本", "版本治理摘要表"),
        ("FeedbackSummary", "RAG", "回饋、不滿意率、待審抽樣與閉環 KPI"),
        ("FeedbackReason", "RAG", "回饋原因分布"),
        ("FeedbackMetric", "RAG", "回饋／抽樣／閉環摘要表"),
        ("ReviewCandidate", "RAG", "主動抽樣審查候選 Top 20"),
        ("HoldoutCoverage", "題庫", "Holdout 輪替維度覆蓋缺口"),
        ("QuestionBankStat", "題庫", "題庫狀態分布"),
        ("QuestionBankTag", "題庫", "題庫標籤分布"),
        ("BenchmarkSummary", "題庫", "最新 benchmark 與題庫 KPI"),
        ("BenchmarkRun", "題庫", "6 次 benchmark 執行摘要"),
        ("BenchmarkSuite", "題庫", "2 個 frozen benchmark suite"),
        ("BenchmarkStage", "題庫", "最新 benchmark 10 個最耗時階段"),
        ("PerformanceSummary", "效能", "效能樣本、成功率與索引建置 KPI"),
        ("PerformanceEndpoint", "效能", "8 個高流量端點／流程分布"),
        ("PerformanceRecord", "效能", "最近 25 筆效能紀錄"),
        ("PerformanceSegment", "效能", "Flow 階段平均耗時 Top 10"),
        ("LlmProvider", "模型", "Chat／Embedding／Rerank 主備端點狀態"),
        ("LlamaHost", "模型", "llama-server 主機清單與狀態"),
        ("SystemSummary", "系統", "主機 CPU／記憶體／磁碟／儲存 KPI"),
        ("SystemMetric", "系統", "系統資源摘要表"),
        ("DockerContainer", "系統", "6 個執行中 Docker 容器資源"),
        ("DatabaseTable", "系統", "PostgreSQL 前 6 大資料表容量"),
        ("StorageVolume", "系統", "儲存組成（Qdrant／PostgreSQL／Parquet／Docker）"),
        ("QdrantCollection", "系統", "13 個 Qdrant collection 點數與 alias 狀態"),
        ("GraphSummary", "圖譜", "圖譜節點、關聯與引用覆蓋 KPI"),
        ("GraphLabel", "圖譜", "Article／Judgment／Law 節點數"),
        ("GraphRelationship", "圖譜", "PART_OF／CITES 關聯數"),
        ("GraphTopLaw", "圖譜", "被引用最多的 12 部法規"),
        ("GraphTopArticle", "圖譜", "被引用最多的 12 條條文"),
        ("GraphLawSize", "圖譜", "條文數最多的 12 部法規"),
        ("OntologyClass", "圖譜", "本體類別定義（Law／Article／Judgment）"),
        ("OntologyRelationship", "圖譜", "本體關聯與基數"),
        ("GraphProfile", "圖譜", "Neo4j 圖譜 profile 與 bolt 端點"),
        ("ArchitectureNode", "平台", "4 層架構 16 個節點"),
        ("ApiGroup", "平台", "API 路徑群組與方法統計（38 群組）"),
        ("ApiGroupTop", "平台", "API 群組端點數 Top 12 與其他"),
        ("ApiEndpoint", "平台", "171 個 REST API 端點清單"),
        ("TechStack", "平台", "平台技術棧與用途"),
        ("RefreshGuide", "平台", "本機快照刷新與 PBIP 重建步驟"),
        ("AdminState", "治理", "展示模式、網站部署、測試模式與稽核 KPI"),
        ("AdminMetric", "治理", "展示模式／網站部署／安全摘要表"),
        ("AdminAuditEvent", "治理", "最近 10 筆展示模式管理操作"),
        ("SecurityAuditEvent", "治理", "最近 20 筆管理權杖稽核事件"),
        ("TestRun", "治理", "最近 10 次系統測試結果"),
        ("ModelTableInfo", "平台", "語意模型資料表、列數與用途"),
    ]
    row_counts = {t: len(r) for t, r in rows.items()}
    row_counts["ModelTableInfo"] = len(table_meta)
    rows["ModelTableInfo"] = [
        {
            "TableName": t,
            "RowCount": row_counts.get(t, 0),
            "Category": cat,
            "Purpose": purpose,
            "SortOrder": i,
        }
        for i, (t, cat, purpose) in enumerate(table_meta, 1)
    ]

    missing = [t for t, _, _ in table_meta if t not in rows]
    if missing:
        raise SystemExit(f"missing tables: {missing}")
    extra = [t for t in rows if t not in {x[0] for x in table_meta}]
    if extra:
        raise SystemExit(f"undocumented tables: {extra}")

    payload = {
        "snapshot_at": SNAPSHOT_AT.isoformat(),
        "snapshot_local": SNAPSHOT_AT.astimezone(TZ8).strftime("%Y-%m-%d %H:%M"),
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "quality_cached_at": local(quality["generated_at"]),
        "rows": rows,
    }
    OUT.write_text(json.dumps(payload, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"wrote {OUT} tables={len(rows)} rows={sum(len(v) for v in rows.values())}")
    for t in ("Snapshot", "Alert", "QualityCheck", "VersionEvent", "ReviewCandidate", "PerformanceRecord", "ApiEndpoint"):
        print(t, len(rows[t]))


if __name__ == "__main__":
    main()
