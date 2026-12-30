#!/usr/bin/env python3
"""Build the observatory v2 data bundle from local PostgreSQL + probe outputs.

Reads:
  - existing obs_data.js (base prototype aggregates)
  - observatory_outcomes table (P3 rule-based extraction)
  - build/observatory/keywords_full.json
  - build/observatory/cpi_taiwan.json
  - build/observatory/dq_supplement.json
  - build/observatory/legal_versions.json
  - build/observatory/graph_qdrant.json

Writes updated obs_data.js with outcome aggregates, full keyword counts,
DQ supplement, legal versions and graph/Qdrant snapshots.
"""

from __future__ import annotations

import argparse
import json
import os
import sys
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import psycopg
from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT / "src") not in sys.path:
    sys.path.insert(0, str(ROOT / "src"))

from judgment.observatory_outcomes import RULE_VERSION  # noqa: E402

BUILD = ROOT / "build" / "observatory"
DATA_FILE = (
    ROOT
    / "src"
    / "judgment"
    / "web"
    / "static"
    / "assets"
    / "observatory"
    / "data"
    / "obs_data.js"
)


def db_url() -> str:
    load_dotenv(ROOT / ".env")
    value = os.environ.get("DATABASE_URL", "")
    if not value:
        raise SystemExit("DATABASE_URL 未設定")
    return value.replace("postgresql+psycopg://", "postgresql://")


def load_obs_data(path: Path) -> dict[str, Any]:
    text = path.read_text(encoding="utf-8")
    start = text.find("{")
    if start < 0:
        raise SystemExit(f"cannot find JSON object in {path}")
    return json.loads(text[start:].rstrip().rstrip(";"))


def write_obs_data(path: Path, data: dict[str, Any]) -> None:
    payload = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    text = (
        "/* Generated from read-only MBP exports; prototype dataset, not for production. */\n"
        f"window.OBS_DATA = {payload};\n"
    )
    path.write_text(text, encoding="utf-8")


def classify_l3(title: str) -> tuple[str, str]:
    """Rule-based L3 subtype (v1.0) from JTITLE; returns (l1, l3)."""
    t = (title or "").strip()
    # Use shared L1 rule first.
    from judgment.observatory_rules import classify_title

    l1 = classify_title(t)
    if l1 == "刑事":
        rules = [
            ("公共危險", ("公共危險",)),
            ("毒品", ("毒品", "施用", "持有", "販賣", "運輸", "轉讓")),
            ("竊盜", ("竊盜", "竊佔")),
            ("詐欺", ("詐欺", "背信", "重利")),
            ("傷害", ("傷害", "過失傷害", "業務過失")),
            ("偽造", ("偽造", "偽證", "誣告", "贓物")),
            ("洗錢與金融犯罪", ("洗錢", "銀行法", "證券交易法", "期貨交易法", "多層次傳銷", "商業會計法")),
            ("槍砲彈藥", ("槍砲", "彈藥", "刀械")),
            ("性侵與兒少", ("性侵", "妨害性自主", "兒少", "性剝削", "跟蹤騷擾")),
            ("毒品與保安處分", ("觀察勒戒", "強制戒治", "保護管束", "保安處分")),
        ]
    elif l1 == "民事":
        rules = [
            ("清償借款/票款", ("清償借款", "清償債務", "給付票款", "給付貨款", "返還借款")),
            ("損害賠償", ("損害賠償", "侵權", "國家賠償")),
            ("買賣與工程", ("買賣", "給付價金", "工程", "承攬", "給付工程款")),
            ("租賃與不動產", ("租賃", "遷讓", "返還房屋", "拆屋還地", "分割共有", "塗銷", "所有權")),
            ("繼承與家事", ("繼承", "遺產", "離婚", "監護", "扶養", "剩餘財產", "保護令")),
            ("票據與擔保", ("本票", "票據", "抵押", "保證", "連帶")),
            ("勞動與保險", ("勞動", "勞保", "僱傭", "保險", "給付退休")),
        ]
    elif l1 == "行政":
        rules = [
            ("交通裁決", ("交通裁決", "道路交通管理處罰條例", "交管條例")),
            ("稅務", ("稅", "關稅", "貨物稅", "土地增值", "地價稅", "房屋稅")),
            ("收容與移民", ("收容", "入出國", "移民", "就業服務法")),
            ("勞工與社福", ("勞工", "勞基", "全民健康保險", "就業", "身心障礙", "老人", "社會救助")),
            ("環保與國土", ("污染", "廢棄物", "水利", "河川", "區域計畫", "都市計畫", "海岸", "濕地", "建築")),
            ("公務與政府採購", ("政府採購", "公務人員", "教師", "原住民")),
        ]
    elif l1 == "非訟":
        rules = [
            ("支付命令", ("支付命令",)),
            ("本票裁定", ("本票裁定", "本票裁定強制執行")),
            ("公示催告", ("公示催告",)),
            ("拍賣抵押物", ("拍賣抵押物", "拍賣質物")),
            ("消費者債務清理", ("消債", "更生", "清算")),
            ("監護輔助/繼承", ("監護", "輔助", "拋棄繼承", "陳報遺產", "限定繼承")),
            ("選任解任/其他", ("選任", "解任", "簿冊", "保管人")),
        ]
    else:
        rules = [
            ("憲法法庭", ("憲法",)),
            ("懲戒", ("懲戒", "公務員懲戒")),
            ("社會秩序維護法", ("社會秩序維護法",)),
            ("冤獄賠償", ("冤獄賠償", "刑事補償")),
        ]
    for label, keys in rules:
        if any(key in t for key in keys):
            return l1, label
    return l1, f"其他{l1}" if l1 != "其他" else "其他"


def build_case_l3(data: dict[str, Any]) -> list[dict[str, Any]]:
    agg: dict[tuple[str, str], dict[str, Any]] = {}
    for item in data.get("title_list", []):
        title = item["t"]
        count = int(item.get("n") or 0)
        l1, l3 = classify_l3(title)
        bucket = agg.setdefault(
            (l1, l3), {"l1": l1, "l3": l3, "n": 0, "titles": []}
        )
        bucket["n"] += count
        bucket["titles"].append((title, count))
    rows = []
    for bucket in agg.values():
        bucket["titles"].sort(key=lambda x: -x[1])
        rows.append(
            {
                "l1": bucket["l1"],
                "l3": bucket["l3"],
                "n": bucket["n"],
                "top_titles": [
                    {"t": t, "n": n} for t, n in bucket["titles"][:5]
                ],
            }
        )
    rows.sort(key=lambda item: -item["n"])
    return rows


def query_outcomes(url: str) -> dict[str, Any]:
    started = time.time()
    result: dict[str, Any] = {"rule_version": RULE_VERSION}
    with psycopg.connect(url) as conn:
        with conn.cursor() as cur:
            cur.execute("SET statement_timeout = '900000'")
            print("outcomes: summary", flush=True)
            cur.execute(
                """
                SELECT
                  count(*) AS total,
                  count(*) FILTER (WHERE outcome <> '未能判定') AS classified,
                  count(*) FILTER (WHERE outcome = '未能判定') AS unknown,
                  count(*) FILTER (WHERE outcome = '其他') AS other,
                  count(*) FILTER (WHERE disposition_types <> '[]'::jsonb) AS has_disposition,
                  count(*) FILTER (WHERE sentence_months IS NOT NULL) AS has_sentence,
                  count(*) FILTER (WHERE fine_amount IS NOT NULL AND fine_amount > 0) AS has_fine,
                  count(*) FILTER (WHERE probation_years IS NOT NULL) AS has_probation,
                  count(*) FILTER (WHERE appeal_result <> '') AS has_appeal,
                  count(*) FILTER (WHERE confiscation) AS has_confiscation,
                  count(*) FILTER (WHERE party_roles <> '[]'::jsonb) AS has_party_roles
                FROM observatory_outcomes
                """
            )
            cols = [desc.name for desc in cur.description]
            summary = dict(zip(cols, [int(v or 0) for v in cur.fetchone()]))
            summary["classified_rate"] = (
                summary["classified"] / summary["total"] * 100
                if summary["total"]
                else 0
            )
            result["summary"] = summary

            print("outcomes: methods", flush=True)
            cur.execute(
                "SELECT extraction_method, count(*) FROM observatory_outcomes GROUP BY 1 ORDER BY 2 DESC"
            )
            result["methods"] = [
                {"method": method, "n": int(n)} for method, n in cur.fetchall()
            ]
            cur.execute(
                "SELECT confidence, count(*) FROM observatory_outcomes GROUP BY 1 ORDER BY 1"
            )
            result["confidence"] = [
                {"confidence": float(conf), "n": int(n)}
                for conf, n in cur.fetchall()
            ]

            print("outcomes: by procedure/outcome", flush=True)
            cur.execute(
                """
                SELECT procedure, outcome, count(*)
                FROM observatory_outcomes
                GROUP BY 1, 2
                ORDER BY 1, 3 DESC
                """
            )
            proc_out: dict[str, dict[str, int]] = {}
            for procedure, outcome, n in cur.fetchall():
                proc_out.setdefault(procedure, {})[outcome] = int(n)
            result["by_procedure"] = proc_out

            print("outcomes: by year/procedure/outcome", flush=True)
            cur.execute(
                """
                SELECT y, procedure, outcome, count(*)
                FROM observatory_outcomes
                GROUP BY 1, 2, 3
                ORDER BY 1, 2, 4 DESC
                """
            )
            result["by_year"] = [
                {"y": y, "procedure": p, "outcome": o, "n": int(n)}
                for y, p, o, n in cur.fetchall()
            ]

            print("outcomes: fine distributions", flush=True)
            cur.execute(
                """
                SELECT y, procedure,
                       count(*) AS n,
                       avg(fine_amount)::double precision AS mean,
                       percentile_cont(0.5) WITHIN GROUP (ORDER BY fine_amount) AS median,
                       percentile_cont(0.25) WITHIN GROUP (ORDER BY fine_amount) AS p25,
                       percentile_cont(0.75) WITHIN GROUP (ORDER BY fine_amount) AS p75,
                       min(fine_amount), max(fine_amount)
                FROM observatory_outcomes
                WHERE fine_amount IS NOT NULL AND fine_amount > 0
                GROUP BY 1, 2
                ORDER BY 1, 2
                """
            )
            result["fine_years"] = [
                {
                    "y": y,
                    "procedure": p,
                    "n": int(n),
                    "mean": float(mean) if mean is not None else None,
                    "median": float(median) if median is not None else None,
                    "p25": float(p25) if p25 is not None else None,
                    "p75": float(p75) if p75 is not None else None,
                    "min": int(mn) if mn is not None else None,
                    "max": int(mx) if mx is not None else None,
                }
                for y, p, n, mean, median, p25, p75, mn, mx in cur.fetchall()
            ]

            print("outcomes: fine by procedure", flush=True)
            cur.execute(
                """
                SELECT procedure, count(*),
                       avg(fine_amount)::double precision,
                       percentile_cont(0.5) WITHIN GROUP (ORDER BY fine_amount),
                       percentile_cont(0.25) WITHIN GROUP (ORDER BY fine_amount),
                       percentile_cont(0.75) WITHIN GROUP (ORDER BY fine_amount)
                FROM observatory_outcomes
                WHERE fine_amount IS NOT NULL AND fine_amount > 0
                GROUP BY 1
                ORDER BY 2 DESC
                """
            )
            result["fine_by_procedure"] = [
                {
                    "procedure": p,
                    "n": int(n),
                    "mean": float(mean),
                    "median": float(median),
                    "p25": float(p25),
                    "p75": float(p75),
                }
                for p, n, mean, median, p25, p75 in cur.fetchall()
            ]

            print("outcomes: sentence distributions", flush=True)
            cur.execute(
                """
                SELECT y, count(*) AS n,
                       avg(sentence_months)::double precision AS mean,
                       percentile_cont(0.5) WITHIN GROUP (ORDER BY sentence_months) AS median,
                       percentile_cont(0.25) WITHIN GROUP (ORDER BY sentence_months) AS p25,
                       percentile_cont(0.75) WITHIN GROUP (ORDER BY sentence_months) AS p75
                FROM observatory_outcomes
                WHERE procedure = '刑事' AND sentence_months IS NOT NULL
                GROUP BY 1
                ORDER BY 1
                """
            )
            result["sentence_years"] = [
                {
                    "y": y,
                    "n": int(n),
                    "mean": float(mean),
                    "median": float(median),
                    "p25": float(p25),
                    "p75": float(p75),
                }
                for y, n, mean, median, p25, p75 in cur.fetchall()
            ]

            print("outcomes: probation", flush=True)
            cur.execute(
                """
                SELECT y,
                       count(*) FILTER (WHERE procedure = '刑事' AND outcome = '有罪') AS guilty_n,
                       count(*) FILTER (WHERE procedure = '刑事' AND outcome = '有罪' AND probation_years IS NOT NULL) AS probation_n
                FROM observatory_outcomes
                GROUP BY 1
                ORDER BY 1
                """
            )
            result["probation_years"] = [
                {"y": y, "guilty_n": int(gn), "probation_n": int(pn)}
                for y, gn, pn in cur.fetchall()
            ]

            print("outcomes: appeal", flush=True)
            cur.execute(
                """
                SELECT y, appeal_result, count(*)
                FROM observatory_outcomes
                WHERE appeal_result <> ''
                GROUP BY 1, 2
                ORDER BY 1, 2
                """
            )
            result["appeal_years"] = [
                {"y": y, "result": r, "n": int(n)}
                for y, r, n in cur.fetchall()
            ]

            print("outcomes: title outcomes", flush=True)
            cur.execute(
                """
                WITH top_titles AS (
                  SELECT title, count(*) AS total
                  FROM observatory_outcomes
                  GROUP BY 1 ORDER BY 2 DESC LIMIT 40
                )
                SELECT o.title, o.procedure, o.outcome, count(*)
                FROM observatory_outcomes o
                JOIN top_titles t ON t.title = o.title
                GROUP BY 1, 2, 3
                ORDER BY 1, 2, 4 DESC
                """
            )
            result["title_outcomes"] = [
                {"title": title, "procedure": p, "outcome": o, "n": int(n)}
                for title, p, o, n in cur.fetchall()
            ]

            print("outcomes: title fine summary", flush=True)
            cur.execute(
                """
                SELECT title, procedure, count(*) AS n,
                       avg(fine_amount)::double precision AS mean,
                       percentile_cont(0.5) WITHIN GROUP (ORDER BY fine_amount) AS median
                FROM observatory_outcomes
                WHERE fine_amount IS NOT NULL AND fine_amount > 0
                GROUP BY 1, 2
                HAVING count(*) >= 30
                ORDER BY 3 DESC
                LIMIT 100
                """
            )
            result["title_fines"] = [
                {
                    "title": title,
                    "procedure": p,
                    "n": int(n),
                    "mean": float(mean),
                    "median": float(median),
                }
                for title, p, n, mean, median in cur.fetchall()
            ]

            print("outcomes: court summary", flush=True)
            cur.execute(
                """
                SELECT court, count(*) AS total,
                       count(*) FILTER (WHERE fine_amount IS NOT NULL AND fine_amount > 0) AS fine_n,
                       avg(fine_amount) FILTER (WHERE fine_amount IS NOT NULL AND fine_amount > 0)::double precision AS fine_mean,
                       percentile_cont(0.5) WITHIN GROUP (ORDER BY fine_amount)
                         FILTER (WHERE fine_amount IS NOT NULL AND fine_amount > 0) AS fine_median,
                       count(*) FILTER (WHERE procedure = '刑事' AND sentence_months IS NOT NULL) AS sentence_n,
                       avg(sentence_months) FILTER (WHERE procedure = '刑事' AND sentence_months IS NOT NULL)::double precision AS sentence_mean
                FROM observatory_outcomes
                GROUP BY 1
                ORDER BY 2 DESC
                LIMIT 60
                """
            )
            result["court_summary"] = [
                {
                    "court": court,
                    "total": int(total),
                    "fine_n": int(fine_n),
                    "fine_mean": float(fine_mean) if fine_mean is not None else None,
                    "fine_median": float(fine_median) if fine_median is not None else None,
                    "sentence_n": int(sentence_n),
                    "sentence_mean": float(sentence_mean) if sentence_mean is not None else None,
                }
                for court, total, fine_n, fine_mean, fine_median, sentence_n, sentence_mean in cur.fetchall()
            ]

            print("outcomes: court x outcome", flush=True)
            cur.execute(
                """
                WITH top_courts AS (
                  SELECT court FROM observatory_outcomes
                  GROUP BY 1 ORDER BY count(*) DESC LIMIT 25
                )
                SELECT o.court, o.procedure, o.outcome, count(*)
                FROM observatory_outcomes o
                JOIN top_courts t ON t.court = o.court
                GROUP BY 1, 2, 3
                ORDER BY 1, 2, 4 DESC
                """
            )
            result["court_outcomes"] = [
                {"court": c, "procedure": p, "outcome": o, "n": int(n)}
                for c, p, o, n in cur.fetchall()
            ]

            print("outcomes: court x title fine summary", flush=True)
            cur.execute(
                """
                SELECT court, title, procedure, count(*) AS n,
                       avg(fine_amount)::double precision AS mean,
                       percentile_cont(0.5) WITHIN GROUP (ORDER BY fine_amount) AS median
                FROM observatory_outcomes
                WHERE fine_amount IS NOT NULL AND fine_amount > 0
                GROUP BY 1, 2, 3
                HAVING count(*) >= 30
                ORDER BY 4 DESC
                LIMIT 160
                """
            )
            result["court_title_fines"] = [
                {
                    "court": c,
                    "title": t,
                    "procedure": p,
                    "n": int(n),
                    "mean": float(mean),
                    "median": float(median),
                }
                for c, t, p, n, mean, median in cur.fetchall()
            ]

            print("outcomes: party roles", flush=True)
            cur.execute(
                """
                SELECT r.role, count(*)
                FROM observatory_outcomes,
                     LATERAL jsonb_array_elements_text(party_roles) AS r(role)
                GROUP BY 1
                ORDER BY 2 DESC
                """
            )
            result["roles"] = [
                {"role": role, "n": int(n)} for role, n in cur.fetchall()
            ]

            print("outcomes: disposition types", flush=True)
            cur.execute(
                """
                SELECT d.dispo, count(*)
                FROM observatory_outcomes,
                     LATERAL jsonb_array_elements_text(disposition_types) AS d(dispo)
                GROUP BY 1
                ORDER BY 2 DESC
                """
            )
            result["disposition_types"] = [
                {"type": dispo, "n": int(n)} for dispo, n in cur.fetchall()
            ]

    result["elapsed_seconds"] = round(time.time() - started, 1)
    return result


def add_cpi_to_fines(outcomes: dict[str, Any], cpi: dict[str, Any] | None) -> None:
    if not cpi:
        return
    annual = cpi.get("annual_index", {})
    base = float(annual.get("2021") or 100.0)
    for row in outcomes.get("fine_years", []):
        index = annual.get(str(row["y"]))
        if not index:
            continue
        factor = base / float(index)
        for key in ("mean", "median", "p25", "p75"):
            value = row.get(key)
            row[f"{key}_real"] = round(value * factor, 1) if value is not None else None
    outcomes["cpi"] = cpi


def merge_optional(data: dict[str, Any], key: str, filename: str) -> None:
    path = BUILD / filename
    if path.is_file():
        data[key] = json.loads(path.read_text(encoding="utf-8"))
        print(f"merged {filename} -> {key}", flush=True)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--data-file", default=str(DATA_FILE))
    parser.add_argument(
        "--outcomes-json",
        default=str(BUILD / "outcomes_summary.json"),
        help="cache outcome summary to avoid re-querying",
    )
    parser.add_argument("--refresh-outcomes", action="store_true")
    args = parser.parse_args()

    data_path = Path(args.data_file)
    data = load_obs_data(data_path)
    print(f"loaded {data_path} keys={len(data)}", flush=True)

    # Keywords full-corpus replacement.
    kw_path = BUILD / "keywords_full.json"
    if kw_path.is_file():
        kw = json.loads(kw_path.read_text(encoding="utf-8"))
        data["keyword_year"] = kw.get("years", [])
        data["keyword_sample_total"] = int(kw.get("total_docs") or data.get("keyword_sample_total") or 0)
        data["keyword_full"] = {
            "generated_at": kw.get("generated_at"),
            "method": kw.get("method"),
            "is_sampling": False,
            "total_docs": kw.get("total_docs"),
            "terms": kw.get("terms", []),
        }
        data.setdefault("meta", {})["keyword_mode"] = "full-corpus"
        print("merged full keywords", flush=True)

    # Outcomes summary (with cache for repeated bundle builds).
    outcomes_path = Path(args.outcomes_json)
    if outcomes_path.is_file() and not args.refresh_outcomes:
        outcomes = json.loads(outcomes_path.read_text(encoding="utf-8"))
        print(f"loaded cached outcomes summary {outcomes_path}", flush=True)
    else:
        outcomes = query_outcomes(db_url())
        outcomes_path.parent.mkdir(parents=True, exist_ok=True)
        outcomes_path.write_text(
            json.dumps(outcomes, ensure_ascii=False, indent=2), encoding="utf-8"
        )
        print(f"wrote {outcomes_path}", flush=True)

    if outcomes.get("court_summary") and len(outcomes["court_summary"]) > 60:
        outcomes["court_summary"] = outcomes["court_summary"][:60]
    cpi_path = BUILD / "cpi_taiwan.json"
    cpi = json.loads(cpi_path.read_text(encoding="utf-8")) if cpi_path.is_file() else None
    add_cpi_to_fines(outcomes, cpi)
    data["outcomes"] = outcomes

    data["case_l3"] = build_case_l3(data)
    data["case_l3_method"] = {
        "version": "title-rules-v1.0",
        "coverage": "Top 500 案由（占全部 93.4%）",
        "notes": "L3 由 JTITLE 規則分類；L4 特徵請見 outcomes disposition_types 與全量關鍵字。",
    }

    merge_optional(data, "dq_supplement", "dq_supplement.json")
    merge_optional(data, "legal_versions", "legal_versions.json")
    merge_optional(data, "graph_qdrant", "graph_qdrant.json")
    title_slices = BUILD / "title_slices.json"
    if title_slices.is_file():
        slices = json.loads(title_slices.read_text(encoding="utf-8"))
        data["title_slices"] = {
            "generated_at": slices.get("generated_at"),
            "source": slices.get("source"),
            "titles": slices.get("titles", []),
            "evidence_terms": slices.get("evidence_terms", []),
            "evidence_by_title": slices.get("evidence_by_title", []),
            "rows": slices.get("rows", []),
        }
        print("merged title_slices.json", flush=True)

    meta = data.setdefault("meta", {})
    meta["data_version"] = "v2-acceptance"
    meta["bundle_generated_at"] = datetime.now(timezone.utc).isoformat()
    meta["outcome_rule_version"] = RULE_VERSION
    meta["known_limitations_note"] = (
        "P3 outcome values are rule-based extraction from main disposition text; "
        "manual acceptance required before treating as final statistics. "
        "Neo4j/Qdrant snapshots reflect local service coverage on generation date."
    )

    write_obs_data(data_path, data)
    size = data_path.stat().st_size
    print(f"wrote {data_path} ({size:,} bytes)", flush=True)


if __name__ == "__main__":
    main()
