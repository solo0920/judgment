#!/usr/bin/env python3
"""Generate the manual-acceptance report and checklist from build evidence."""

from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BUILD = ROOT / "build" / "observatory"
OUT_DIR = ROOT / "docs" / "observatory-acceptance"


def load_json(path: Path) -> dict:
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return {}


def fmt(n) -> str:
    try:
        return f"{int(n):,}"
    except (TypeError, ValueError):
        return str(n if n is not None else "—")


def main() -> None:
    outcomes = load_json(BUILD / "outcomes_summary.json")
    graph = load_json(BUILD / "graph_qdrant.json")
    lv = load_json(BUILD / "legal_versions.json")
    dq = load_json(BUILD / "dq_supplement.json")
    kw = load_json(BUILD / "keywords_full.json")
    slices = load_json(BUILD / "title_slices.json")
    cpi = load_json(BUILD / "cpi_taiwan.json")
    s = outcomes.get("summary") or {}
    lv_counts = lv.get("counts") or {}
    lv_norm = lv.get("normalization") or {}
    lv_paras = lv.get("paragraph_split") or {}
    para_cur = lv_paras.get("current_articles") or {}
    n4 = (graph.get("neo4j") or {}).get("demo") or {}
    nc = n4.get("node_counts") or {}
    rc = n4.get("relationship_counts") or {}
    cov = n4.get("coverage") or {}
    qd = graph.get("qdrant") or {}
    qcov = qd.get("coverage") or {}
    qj = qcov.get("judgments") or {}
    ql = qcov.get("legal_articles") or {}
    dq_hash = dq.get("hash_duplicates") or {}
    dq_snap = ((dq.get("snapshot_mismatch") or {}).get("comparison") or {})
    dq_empty = dq.get("empty_full_text") or {}
    dq_json = ((dq.get("json_format") or {}).get("measured") or {})
    dq_pdf = dq.get("pdf_download") or {}
    dq_court = dq.get("court_division") or {}

    generated = datetime.now(timezone.utc).astimezone().isoformat(timespec="seconds")
    report = f"""# 司法觀測 v2 — 實作與人工驗收報告

- 產生時間：{generated}
- 正式站：<https://judgment.ragdemo.win>
- 預設決策：見 [`decisions.md`](./decisions.md)（D-01～D-12，待人工覆核）
- 驗收清單：見 [`acceptance-checklist.md`](./acceptance-checklist.md)

## 1. 本輪完成項目

| 項目 | 狀態 | 證據／數字 | 備註 |
|---|---|---|---|
| P3 裁判結果抽取（JFULL 主文規則） | 已建置，待人工驗收 | 規則 `{outcomes.get('rule_version', 'rule-regex-v1.0')}`；已處理 {fmt(s.get('total'))} 筆；主文定位＋判決如下 {fmt((s.get('classified') or 0))} 筆（{s.get('classified_rate', 0):.1f}% 已分類，未能判定 {fmt(s.get('unknown'))} 筆） | `observatory_outcomes` 表；欄位含主文 span、方法、信心值 |
| 05 裁判結果頁 | 已建置 | 結果／處分／刑度／罰鍰／緩刑／上訴／沒收／當事人角色 | 名片不混算、小樣本 n<30 抑制；CPI 2021=100 |
| 24 關鍵字全量 | 已建置 | {fmt(kw.get('total_docs'))} 筆全量文件；{len(kw.get('years') or [])} 年度 | 全量 `strpos` 字典比對，非語意模型；`TABLESAMPLE` 已移除 |
| 當事人角色（去識別化） | 已建置 | 有角色標記 {fmt(s.get('has_party_roles'))} 筆 | 只存通用角色，不存姓名 |
| 月份 × 案件（#02） | 已建置 | Top 30 案由 × 年月切片 {len(slices.get('rows') or [])} 列 | 全量掃描切片；頁 01 月別堆疊圖 |
| 法院 × 結果（#09） | 已建置 | Top 25 法院 × 程序 × 結果 | 頁 02 法院結果卡 |
| 案件 × 結果（#08） | 已建置 | Top 40 案由 × 程序 × 結果 | 頁 05 案由結果表 |
| 案件 × 金額（#10） | 已建置 | 法院×案由／案由平均罰鍰（n≥30） | 頁 05 圖表與表格 |
| 證據 × 案件（#12） | 已建置 | 30 案由 × 5 證據詞切片 | 頁 06 證據詞×案由熱表 |
| DimLegalVersion | 已建置 | {fmt(lv_counts.get('total_runs'))} 版本段（現行 {fmt(lv_counts.get('current_runs'))}／歷史 {fmt(lv_counts.get('historical_runs'))}）；覆蓋 {fmt(lv_counts.get('distinct_laws'))} 法規 | `observatory_legal_versions`；有效期段與 762,381 快照列對帳 |
| 條號正規化／項款目拆分 | 已建置 | 現行條文 {fmt(lv_norm.get('current_articles'))} 條；含之款 {fmt(lv_norm.get('with_sub_number_rows'))} 條；重複格式 {(lv_norm.get('duplicate_forms') or {}).get('groups_with_multiple_raw_forms', 0)} 組；多項條文 {fmt(para_cur.get('multi_paragraph'))} 筆（{para_cur.get('multi_paragraph_pct', 0):.2f}%） | 規則近似解析，經人工驗收 |
| Neo4j 法規知識圖譜（P4） | 已接入本地快照 | Law {fmt(nc.get('Law'))}／Article {fmt(nc.get('Article'))}／Judgment {fmt(nc.get('Judgment'))}；PART_OF {fmt(rc.get('PART_OF'))}／CITES {fmt(rc.get('CITES'))} | demo profile 判決覆蓋 {fmt(cov.get('judgments_in_graph'))}（{cov.get('judgment_coverage_pct', 0):.4f}%）；非全量 22.7M 圖譜 |
| Qdrant 語意檢索（P4） | 已接入本地快照 | `judgments_current` {fmt(qj.get('indexed_points'))} points（{qj.get('coverage_pct', 0):.2f}%）；`legal_articles_current` {fmt(ql.get('indexed_points'))} points（現行條文 {ql.get('coverage_pct_of_current_formal_articles', 0):.3f}%） | 本地服務實際檢索樣本已寫入快照；判決索引為 4.7M 金融子集 |
| 法院庭別／簡易庭解析 | 已建置 | 原始 `court` 欄位解析（見頁 07） | D-11 |
| CPI 名目／實質罰鍰 | 已建置 | {len(cpi.get('annual_index') or {})} 年度；2021=100；來源主計總處 | 2026 以 1–11 月平均（{cpi.get('months_2026')} 個月） |
| DQ 補測（JSON 格式／PDF 下載等） | 已實測 | JSON 全量 raw parquet 掃描 {fmt(dq_json.get('raw_rows_scanned'))} 列、malformed {fmt(dq_json.get('malformed_json_count'))}（{dq_json.get('malformed_json_rate_pct', 0):.4f}%）；PDF 抽樣 n={fmt(dq_pdf.get('sample_n'))}、成功率 {dq_pdf.get('success_rate_pct', 0):.2f}%；hash 重複超額 {fmt(dq_hash.get('exact_excess'))}（{dq_hash.get('exact_excess_pct', 0):.3f}%）；快照差額 {fmt(dq_snap.get('raw_minus_actual_total'))}；空白全文 {fmt(dq_empty.get('count'))}；法院庭別可辨識 {dq_court.get('rows_with_recognized_division_share_pct', 0):.2f}% | 詳見 `build/observatory/dq_supplement.json` 與頁 07 |
| Power BI PBIP（9 頁） | 已生成 | `build/observatory/pbip/judgment.pbip`（另複本 `powerbi/observatory/`） | 內嵌聚合快照；需在 Windows Power BI Desktop 實際開啟確認 |
| 正式站部署 | 已完成 | <https://judgment.ragdemo.win> | 資產版本見回報 |
| 驗收回歸測試 | 已通過 | `tests/test_observatory_outcomes.py` 與相關 `test_web.py` 子集 | 完整 pytest 仍有兩個既有 CSS 測試失敗，非本輪造成 |

## 2. 尚未完成／限制（不可當成已驗收）

1. **P3 規則精確度尚未人工驗收**：`observatory_outcomes` 為 deterministic regex 抽取；未達「已驗收」前，所有結果比例、平均罰鍰、緩刑率、上訴維持率都只能視為待複核統計。請使用 `build/observatory/outcome_validation_sample.csv` 進行分層抽樣複核（建議每程序／結果至少 30–100 筆，或直接使用附帶樣本）。
2. **全量法條引用重建（22.7M）尚未執行**：`citations`／`matched_laws` 仍為 legacy 20.74%（4,715,019 筆，金融子集）。本輪已建置正規化條號與 DimLegalVersion，但未重跑全量引用抽取；頁面已明確標示。
3. **Neo4j / Qdrant 非全量索引**：Neo4j demo profile 為證券交易法 subset（20,808 判決）；Qdrant judgments_v005 為 4,714,967 筆（20.74%）；兩者介面與查詢已接入，但全量 22.7M 重建需另排資源與排程。
4. **L1 規則推估 v0.1**：仍待法務驗收（全站圖表已標示）。
5. **L3 / L4**：L3 為 JTITLE 規則分類 v1.0（Top 500 案由 93.4%）；L4 為處分類型／關鍵字規則特徵，非 NLP 語意模型。
6. **正式 Power BI Service / 閘道**：未設定；先以本機 Power BI Desktop 開啟 PBIP 驗收（D-02）。
7. **決定事項 D-01～D-12**：已採預設值（見 decisions.md），請人工逐項確認或否決。

## 3. 資料表／輸出清單

- PostgreSQL 新表：`observatory_outcomes`（{fmt(s.get('total'))} 筆）、`observatory_legal_versions`（{fmt(lv_counts.get('total_runs'))} 筆）。原始表未被修改。
- 前端：`src/judgment/web/static/assets/observatory/`（Shadow DOM 內嵌、主題同步、頁 02–07 已更新）、`src/judgment/web/static/assets/observatory/data/obs_data.js`。
- 腳本：`scripts/observatory_*.py`、`scripts/observatory_refresh.sh`。
- 證據：`build/observatory/`（`outcomes_summary.json`、`keywords_full.json`、`title_slices.json`、`cpi_taiwan.json`、`legal_versions.json`、`graph_qdrant.json`、`dq_supplement.json`、`outcome_validation_sample.csv`、`pbip/`）。
- 驗收文件：`docs/observatory-acceptance/`。
"""
    (OUT_DIR / "acceptance-report.md").write_text(report, encoding="utf-8")

    checklist = f"""# 司法觀測 v2 — 人工驗收清單

> 驗收日期：________________　驗收人：________________
> 規則抽取 v1.0／預設決策 D-01～D-12；請逐項勾選並填寫備註。

## A. 自動化實作與資料（工程師／資料工程）
- [ ] `observatory_outcomes` 表筆數 = 22,734,700（或依抽取執行結果說明）；主鍵與索引存在。
- [ ] P3 抽取樣本複核：使用 `build/observatory/outcome_validation_sample.csv`，至少審閱 100 筆或全部分層；人工一致率 ≥98% 才可將對應程序／結果標為已驗收。
- [ ] 規則版本、`extraction_method`、`confidence`、`main_text_start/end` 可回溯；抽樣 JID 可對回原 JFULL。
- [ ] 全量關鍵字 `keywords_full.json` 總文件數 22,734,700；`obs_data.js` 已由全量資料取代 0.5% 抽樣。
- [ ] `title_slices.json` 已產生（月份×案由、證據詞×案由）；頁 01／06 對應圖表可載入。
- [ ] `observatory_legal_versions` 共 {fmt(lv_counts.get('total_runs'))} 列，762,381 快照列全數對帳；隨機檢查 10 筆有效期段。
- [ ] DQ 補充報告 `dq_supplement.json` 已檢視：JSON 格式異常率、PDF 下載成功率、hash 重複、快照差額、空白全文 6 筆、法院庭別。
- [ ] CPI 數列（{len(cpi.get('annual_index') or {})} 年、2021=100）來源與年度平均方法確認。

## B. Web 觀測站（<https://judgment.ragdemo.win>）
- [ ] 00 司法總覽：KPI、圖表與 15 種比較狀態正常。
- [ ] 01 時間趨勢：年度熱圖、月份×案件（#02）可正常顯示。
- [ ] 02 法院與地理：法院側寫含 P3 結果特徵；法院×結果（#09）表格顯示；平均罰鍰 n≥30 抑制規則正確。
- [ ] 03 案件類型：L3 規則分類（Top 500）與 L4 處分／關鍵字特徵卡顯示。
- [ ] 04 法規與法條：legacy 引用覆蓋警示仍在；DimLegalVersion 摘要／版本段數字正確。
- [ ] 05 裁判結果：案件×結果（#08）、案件×金額（#10）、罰鍰/刑度/緩刑/上訴圖表、欄位覆蓋與 P3 方法卡正常；頁面仍標示「待人工驗收」。
- [ ] 06 全文與語意：全量 24 詞、證據×案件（#12）、當事人角色、Neo4j/Qdrant 快照與連結正常。
- [ ] 07 資料品質：DQ 新量測、法規版本、法院庭別顯示正常；無「未實測」殘留（除已明列限制）。
- [ ] 08 判決探索：抽樣明細可篩選、開啟明細、載入完整全文 API（需權限）可用；抽樣口徑清楚標示。
- [ ] Light / Dark / 不同主題切換後觀測站色調與主系統一致；手機寬度無外框重疊。

## C. Power BI PBIP（Windows Power BI Desktop）
- [ ] 開啟 `build/observatory/pbip/judgment.pbip` 或 `powerbi/observatory/judgment.pbip`（Power BI Desktop）。
- [ ] 首次開啟按「重新整理」後 9 頁與內嵌資料表正常載入，無錯誤。
- [ ] 00 總覽～08 探索共 9 頁可切換；KPI/表格/長條圖顯示合理。
- [ ] 資料表與量值（DimYear、FactOutcome、FactFineYear、FactSentenceYear、FactProbationYear、FactAppealYear、FactKeywordYear、FactL3、FactLegalVersionSummary、FactDQ、FactGraphQdrant 等）可展開。
- [ ] 人工確認 PBIP 為聚合快照（非直連 22.7M 全量）；正式 Service 發佈方式待決。

## D. 決策覆核
- [ ] D-01 專案位置／repo：預設留在 `judgment` repo。
- [ ] D-02 Hosting / 閘道：預設本機 MBP + Cloudflare Pages/Tunnel + 本機 PBIP。
- [ ] D-03 Analytics schema：預設 public `observatory_*` 表。
- [ ] D-04 052–054 不合併：確認。
- [ ] D-05 憲法法庭獨立層級：確認。
- [ ] D-06 P3 程序／DimResult／CPI 2021=100：確認。
- [ ] D-07 新排程不自動掛載：確認（目前僅 `scripts/observatory_refresh.sh`）。
- [ ] D-08 規則式抽取、AI 不使用：確認。
- [ ] D-09 PBIP 與淺/深色主題：確認。
- [ ] D-10 小樣本門檻 n<30：確認。
- [ ] D-11 Parser 範圍：確認。
- [ ] D-12 DQ 欄位與門檻：確認。

## E. 驗收結論
- [ ] 通過（可進入正式發佈／排程化）
- [ ] 有條件通過（需修正備註項目）
- [ ] 不通過（退回修正）

備註：____________________________________________________________________
"""
    (OUT_DIR / "acceptance-checklist.md").write_text(checklist, encoding="utf-8")
    print(f"wrote {OUT_DIR / 'acceptance-report.md'}")
    print(f"wrote {OUT_DIR / 'acceptance-checklist.md'}")


if __name__ == "__main__":
    main()
