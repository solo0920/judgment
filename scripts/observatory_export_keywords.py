#!/usr/bin/env python3
"""Export full-corpus keyword presence counts (24 dictionary terms).

Replaces the 0.5% TABLESAMPLE estimates with a full scan of the 051/current
corpus.  This is dictionary ``strpos`` matching (not a semantic model).
Each year is cached as JSON so an interrupted run can resume safely.

Output: build/observatory/keywords_full.json
"""

from __future__ import annotations

import argparse
import json
import multiprocessing as mp
import os
import sys
import time
from datetime import datetime, timezone
from pathlib import Path

import psycopg
from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT / "src") not in sys.path:
    sys.path.insert(0, str(ROOT / "src"))

from judgment.observatory_rules import KEYWORDS  # noqa: E402

BUILD = ROOT / "build" / "observatory"
CACHE = BUILD / "keywords_cache"


def db_url() -> str:
    load_dotenv(ROOT / ".env")
    value = os.environ.get("DATABASE_URL", "")
    if not value:
        raise SystemExit("DATABASE_URL 未設定")
    return value.replace("postgresql+psycopg://", "postgresql://")


def _year_worker(task: tuple[str, str, str]) -> dict:
    url, year, cache_dir = task
    cache_path = Path(cache_dir) / f"{year}.json"
    started = time.time()
    with psycopg.connect(url) as conn:
        with conn.cursor(name=f"kw_{year}") as cur:
            cur.itersize = 2000
            cur.execute(
                """
                SELECT full_text
                FROM judgment_documents
                WHERE source_category = '051'
                  AND is_current
                  AND jdate >= %s AND jdate < %s
                """,
                (f"{year}0101", f"{int(year) + 1}0101"),
            )
            n = 0
            counts = [0] * len(KEYWORDS)
            terms = [term for term, _group in KEYWORDS]
            while True:
                rows = cur.fetchmany(2000)
                if not rows:
                    break
                for (text,) in rows:
                    s = text or ""
                    n += 1
                    for i, term in enumerate(terms):
                        if term in s:
                            counts[i] += 1
        result = {"y": year, "n": n, "counts": counts, "elapsed": round(time.time() - started, 1)}
        cache_path.write_text(json.dumps(result, ensure_ascii=False), encoding="utf-8")
        print(f"year {year} rows={n:,} elapsed={result['elapsed']}s", flush=True)
        return result


def _year_list(raw: str) -> list[str]:
    if raw:
        return sorted(set(x.strip() for x in raw.split(",") if x.strip()))
    return [str(y) for y in range(1996, 2027)]


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--workers", type=int, default=6)
    parser.add_argument("--years", default="")
    parser.add_argument(
        "--output",
        default=str(BUILD / "keywords_full.json"),
    )
    parser.add_argument("--no-cache", action="store_true")
    args = parser.parse_args()

    CACHE.mkdir(parents=True, exist_ok=True)
    if args.no_cache:
        for path in CACHE.glob("*.json"):
            path.unlink()

    url = db_url()
    years = _year_list(args.years)
    tasks = []
    for year in years:
        cache_path = CACHE / f"{year}.json"
        if cache_path.is_file():
            continue
        tasks.append((url, year, str(CACHE)))
    if tasks:
        print(f"running keyword scan for {len(tasks)} years with {args.workers} workers…", flush=True)
        with mp.get_context("spawn").Pool(args.workers) as pool:
            for _ in pool.imap_unordered(_year_worker, tasks):
                pass

    year_rows = []
    totals = [0] * len(KEYWORDS)
    total_docs = 0
    for year in [str(y) for y in range(1996, 2027)]:
        cache_path = CACHE / f"{year}.json"
        if not cache_path.is_file():
            continue
        row = json.loads(cache_path.read_text(encoding="utf-8"))
        year_rows.append({"y": year, "n": int(row["n"]), "counts": row["counts"]})
        total_docs += int(row["n"])
        for i, value in enumerate(row["counts"]):
            totals[i] += int(value)
    payload = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "method": "full-corpus strpos/contains scan; dictionary matching (Python streaming by year)",
        "corpus": "judgment_documents source_category='051' AND is_current",
        "is_sampling": False,
        "total_docs": total_docs,
        "years_completed": len(year_rows),
        "terms": [
            {"term": term, "group": group, "total": totals[i]}
            for i, (term, group) in enumerate(KEYWORDS)
        ],
        "years": year_rows,
    }
    out_path = Path(args.output)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(
        f"wrote {out_path} docs={total_docs:,} years={len(year_rows)} elapsed_total={payload.get('elapsed_seconds')}"
    )


if __name__ == "__main__":
    main()
