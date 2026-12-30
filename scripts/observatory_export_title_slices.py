#!/usr/bin/env python3
"""Full-corpus month x top-title counts and evidence keyword x title counts.

Provides the missing comparison inputs for:
  #02 月份 × 案件  (top JTITLE x month counts)
  #12 證據 × 案件  (證據關鍵字 presence x top JTITLE)

Split into two cached stages:
  - month: grouped from ``observatory_outcomes`` (no full text needed)
  - evidence: grouped from ``judgment_documents`` filtered by indexed title
    (uses ``ix_judgment_documents_title`` when present)
Output: build/observatory/title_slices.json
"""

from __future__ import annotations

import argparse
import json
import os
import time
from datetime import datetime, timezone
from pathlib import Path

import psycopg
from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parents[1]
BUILD = ROOT / "build" / "observatory"
PARTS = BUILD / "title_slices_parts"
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
EVIDENCE_TERMS = ["證人", "監視器", "鑑定", "搜索", "扣押"]
TITLE_LIMIT = 30


def db_url() -> str:
    load_dotenv(ROOT / ".env")
    value = os.environ.get("DATABASE_URL", "")
    if not value:
        raise SystemExit("DATABASE_URL 未設定")
    return value.replace("postgresql+psycopg://", "postgresql://")


def load_titles(limit: int = TITLE_LIMIT) -> list[str]:
    text = DATA_FILE.read_text(encoding="utf-8")
    data = json.loads(text[text.find("{") :].rstrip().rstrip(";"))
    titles = [item["t"] for item in data.get("title_list", []) if item.get("t")]
    return titles[:limit]


def run_month(url: str, titles: list[str]) -> list[dict]:
    started = time.time()
    print("month_title: scanning observatory_outcomes…", flush=True)
    with psycopg.connect(url, autocommit=True) as conn:
        with conn.cursor() as cur:
            cur.execute("SET statement_timeout = '1500000'")
            cur.execute("SET work_mem = '256MB'")
            cur.execute(
                """
                SELECT title, left(jdate, 6) AS ym, count(*) AS n
                FROM observatory_outcomes
                WHERE title = ANY(%s)
                GROUP BY 1, 2
                ORDER BY 1, 2
                """,
                (titles,),
            )
            rows = cur.fetchall()
    result = [
        {"title": title, "ym": ym, "n": int(n), "evidence": [0] * len(EVIDENCE_TERMS)}
        for title, ym, n in rows
    ]
    print(
        f"month_title: rows={len(result)} elapsed={round(time.time() - started, 1)}s",
        flush=True,
    )
    return result


def run_evidence(url: str, titles: list[str]) -> dict:
    started = time.time()
    filters = ", ".join(
        "count(*) FILTER (WHERE strpos(full_text, %s) > 0)" for _ in EVIDENCE_TERMS
    )
    params = EVIDENCE_TERMS + [titles]
    sql = f"""
        SELECT title, {filters}
        FROM judgment_documents
        WHERE source_category = '051'
          AND is_current
          AND title = ANY(%s)
        GROUP BY 1
        ORDER BY 1
    """
    print("evidence_title: scanning judgment_documents (indexed title filter)…", flush=True)
    with psycopg.connect(url, autocommit=True) as conn:
        with conn.cursor() as cur:
            cur.execute("SET statement_timeout = '1500000'")
            cur.execute("SET max_parallel_workers_per_gather = 4")
            cur.execute(sql, params)
            rows = cur.fetchall()
    out = {
        "elapsed_seconds": round(time.time() - started, 1),
        "rows": [
            {"title": title, "evidence": [int(c or 0) for c in counts]}
            for title, *counts in rows
        ],
    }
    print(
        f"evidence_title: titles={len(out['rows'])} elapsed={out['elapsed_seconds']}s",
        flush=True,
    )
    return out


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--mode", choices=["all", "month", "evidence"], default="all")
    parser.add_argument("--force", action="store_true")
    args = parser.parse_args()
    PARTS.mkdir(parents=True, exist_ok=True)
    titles = load_titles()
    if not titles:
        raise SystemExit("no titles found in obs_data.js")
    url = db_url()
    month_path = PARTS / "month.json"
    evidence_path = PARTS / "evidence.json"

    if args.mode in ("all", "month"):
        if args.force or not month_path.is_file():
            month_rows = run_month(url, titles)
            month_path.write_text(
                json.dumps({"rows": month_rows}, ensure_ascii=False), encoding="utf-8"
            )
    if args.mode in ("all", "evidence"):
        if args.force or not evidence_path.is_file():
            evidence = run_evidence(url, titles)
            evidence_path.write_text(
                json.dumps(evidence, ensure_ascii=False), encoding="utf-8"
            )

    if not (month_path.is_file() and evidence_path.is_file()):
        print("partial mode complete; run remaining mode before final combine")
        return
    month_rows = json.loads(month_path.read_text(encoding="utf-8"))["rows"]
    evidence = json.loads(evidence_path.read_text(encoding="utf-8"))
    # Month rows carry no evidence flags; evidence is aggregated per title once
    # from ``evidence_by_title`` to avoid multiplying counts by the month count.
    out_rows = month_rows
    out = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "source": "full 051/current scan (month from observatory_outcomes; evidence from judgment_documents)",
        "titles": titles,
        "evidence_terms": EVIDENCE_TERMS,
        "evidence_by_title": [
            {"title": row["title"], "evidence": row["evidence"]}
            for row in evidence.get("rows", [])
        ],
        "rows": out_rows,
        "elapsed_seconds": evidence.get("elapsed_seconds"),
    }
    out_path = BUILD / "title_slices.json"
    out_path.write_text(
        json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8"
    )
    print(f"wrote {out_path} rows={len(out_rows)}", flush=True)


if __name__ == "__main__":
    main()
