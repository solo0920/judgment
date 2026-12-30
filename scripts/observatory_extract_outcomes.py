#!/usr/bin/env python3
"""Extract P3 judgment outcome fields from JFULL into PostgreSQL.

This builds ``observatory_outcomes`` from the 051/current judgment corpus.
It is read-only with respect to existing tables; the only write is the new
``observatory_outcomes`` table.  Extraction uses deterministic rules only
(no AI), records char spans into the original ``full_text`` and can be rerun.

Usage:
    uv run python scripts/observatory_extract_outcomes.py --workers 8
    uv run python scripts/observatory_extract_outcomes.py --years 2025 --max-rows 20000
"""

from __future__ import annotations

import argparse
import json
import logging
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

from judgment.observatory_outcomes import RULE_VERSION, extract_outcome_fields  # noqa: E402

LOG = logging.getLogger("observatory-outcomes")

COLUMNS = (
    "jid",
    "jdate",
    "y",
    "court",
    "title",
    "l1",
    "procedure",
    "outcome",
    "disposition_types",
    "sentence_months",
    "detention_days",
    "fine_amount",
    "fine_kind",
    "probation_years",
    "appeal_result",
    "confiscation",
    "confiscation_amount",
    "party_roles",
    "main_text_start",
    "main_text_end",
    "extraction_method",
    "confidence",
    "rule_version",
)

DDL = """
CREATE TABLE observatory_outcomes (
    jid text NOT NULL,
    jdate varchar(8) NOT NULL DEFAULT '',
    y varchar(4) NOT NULL DEFAULT '',
    court text NOT NULL DEFAULT '',
    title text NOT NULL DEFAULT '',
    l1 varchar(8) NOT NULL DEFAULT '',
    procedure varchar(8) NOT NULL DEFAULT '',
    outcome varchar(32) NOT NULL DEFAULT '',
    disposition_types jsonb NOT NULL DEFAULT '[]'::jsonb,
    sentence_months integer,
    detention_days integer,
    fine_amount bigint,
    fine_kind varchar(8) NOT NULL DEFAULT '',
    probation_years numeric(5, 1),
    appeal_result varchar(16) NOT NULL DEFAULT '',
    confiscation boolean NOT NULL DEFAULT false,
    confiscation_amount bigint,
    party_roles jsonb NOT NULL DEFAULT '[]'::jsonb,
    main_text_start integer NOT NULL DEFAULT 0,
    main_text_end integer NOT NULL DEFAULT 0,
    extraction_method varchar(24) NOT NULL DEFAULT '',
    confidence numeric(3, 2) NOT NULL DEFAULT 0,
    rule_version varchar(24) NOT NULL DEFAULT ''
)
"""

INDEXES = [
    "CREATE UNIQUE INDEX observatory_outcomes_jid_uq ON observatory_outcomes (jid)",
    "CREATE INDEX observatory_outcomes_proc_outcome_ix ON observatory_outcomes (procedure, outcome)",
    "CREATE INDEX observatory_outcomes_l1_outcome_ix ON observatory_outcomes (l1, outcome)",
    "CREATE INDEX observatory_outcomes_jdate_ix ON observatory_outcomes (jdate)",
    "CREATE INDEX observatory_outcomes_y_ix ON observatory_outcomes (y)",
    "CREATE INDEX observatory_outcomes_court_ix ON observatory_outcomes (court)",
    "CREATE INDEX observatory_outcomes_fine_ix ON observatory_outcomes (fine_amount) WHERE fine_amount IS NOT NULL",
]


def db_url() -> str:
    load_dotenv(ROOT / ".env")
    value = os.environ.get("DATABASE_URL", "")
    if not value:
        raise SystemExit("DATABASE_URL 未設定")
    return value.replace("postgresql+psycopg://", "postgresql://")


def row_values(result: dict) -> tuple:
    return (
        result["jid"],
        result["jdate"],
        result["y"],
        result["court"],
        result["title"],
        result["l1"],
        result["procedure"],
        result["outcome"],
        json.dumps(result["disposition_types"], ensure_ascii=False),
        result["sentence_months"],
        result["detention_days"],
        result["fine_amount"],
        result["fine_kind"],
        result["probation_years"],
        result["appeal_result"],
        result["confiscation"],
        result["confiscation_amount"],
        json.dumps(result["party_roles"], ensure_ascii=False),
        result["main_text_start"],
        result["main_text_end"],
        result["extraction_method"],
        result["confidence"],
        result["rule_version"],
    )


def _worker(task: tuple[str, str, str, int | None]) -> dict:
    """Process one year slice with a read cursor and a COPY writer."""
    url, year, log_path, max_rows = task
    year_start = f"{year}0101"
    year_end = f"{int(year) + 1}0101"
    read_conn = psycopg.connect(url)
    write_conn = psycopg.connect(url)
    processed = 0
    started = time.time()
    try:
        with read_conn.cursor(name=f"obs_read_{year}") as read_cur:
            read_cur.itersize = 2000
            read_cur.execute(
                """
                SELECT id, jid, jdate, court, court_normalized, title, full_text
                FROM judgment_documents
                WHERE source_category = '051'
                  AND is_current
                  AND jdate >= %s AND jdate < %s
                ORDER BY id
                """,
                (year_start, year_end),
            )
            with write_conn.cursor() as copy_cur:
                copy_sql = (
                    f"COPY observatory_outcomes ({', '.join(COLUMNS)}) FROM STDIN"
                )
                with copy_cur.copy(copy_sql) as copy:
                    while True:
                        rows = read_cur.fetchmany(2000)
                        if not rows:
                            break
                        for row in rows:
                            (
                                _id,
                                jid,
                                jdate,
                                court,
                                court_normalized,
                                title,
                                full_text,
                            ) = row
                            result = extract_outcome_fields(
                                {
                                    "jid": jid,
                                    "jdate": jdate or "",
                                    "court": court or "",
                                    "court_normalized": court_normalized or "",
                                    "title": title or "",
                                    "full_text": full_text or "",
                                }
                            )
                            copy.write_row(row_values(result))
                            processed += 1
                            if max_rows and processed >= max_rows:
                                break
                        if processed % 50000 == 0:
                            LOG.info(
                                "year=%s processed=%s elapsed=%.0fs",
                                year,
                                processed,
                                time.time() - started,
                            )
                        if max_rows and processed >= max_rows:
                            break
        write_conn.commit()
        elapsed = time.time() - started
        message = f"year={year} processed={processed} elapsed={elapsed:.1f}s"
        LOG.info(message)
        return {"year": year, "processed": processed, "elapsed": elapsed}
    except Exception as exc:  # pragma: no cover - operational path
        write_conn.rollback()
        LOG.exception("year=%s failed: %s", year, exc)
        return {"year": year, "processed": processed, "error": str(exc)}
    finally:
        read_conn.close()
        write_conn.close()


def _year_list(raw: str | None) -> list[str]:
    if raw:
        years = [item.strip() for item in raw.split(",") if item.strip()]
        return sorted(set(years))
    return [str(year) for year in range(1996, 2027)]


def setup_logging(log_path: Path) -> None:
    log_path.parent.mkdir(parents=True, exist_ok=True)
    handlers: list[logging.Handler] = [
        logging.StreamHandler(sys.stdout),
        logging.FileHandler(log_path, encoding="utf-8"),
    ]
    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s %(levelname)s %(message)s",
        handlers=handlers,
        force=True,
    )


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--workers", type=int, default=8)
    parser.add_argument("--years", default="", help="comma-separated years, default all")
    parser.add_argument("--max-rows", type=int, default=None)
    parser.add_argument("--rebuild", action="store_true", default=True)
    parser.add_argument(
        "--keep-table", action="store_true", help="do not drop existing table"
    )
    parser.add_argument(
        "--resume",
        action="store_true",
        help="keep existing table and only process years whose row count differs from source",
    )
    parser.add_argument(
        "--log-file",
        default=str(ROOT / "build" / "observatory" / "extract_outcomes.log"),
    )
    args = parser.parse_args()

    log_path = Path(args.log_file)
    setup_logging(log_path)
    url = db_url()
    started = time.time()
    years = _year_list(args.years)
    LOG.info(
        "start rule=%s years=%s workers=%s max_rows=%s",
        RULE_VERSION,
        ",".join(years),
        args.workers,
        args.max_rows,
    )

    keep_table = args.keep_table or args.resume
    with psycopg.connect(url, autocommit=True) as conn:
        with conn.cursor() as cur:
            if not keep_table:
                cur.execute("DROP TABLE IF EXISTS observatory_outcomes")
            cur.execute(
                """
                SELECT to_regclass('public.observatory_outcomes')
                """
            )
            if cur.fetchone()[0] is None:
                cur.execute(DDL)

    tasks = [(url, year, str(log_path), args.max_rows) for year in years]
    if args.resume and args.max_rows is None:
        with psycopg.connect(url, autocommit=True) as conn:
            with conn.cursor() as cur:
                remaining: list[str] = []
                for year in years:
                    year_start = f"{year}0101"
                    year_end = f"{int(year) + 1}0101"
                    cur.execute(
                        """
                        SELECT count(*) FROM judgment_documents
                        WHERE source_category='051' AND is_current
                          AND jdate >= %s AND jdate < %s
                        """,
                        (year_start, year_end),
                    )
                    expected = int(cur.fetchone()[0] or 0)
                    cur.execute(
                        "SELECT count(*) FROM observatory_outcomes WHERE y = %s",
                        (year,),
                    )
                    have = int(cur.fetchone()[0] or 0)
                    if have == expected and expected > 0:
                        LOG.info("resume: skip year=%s already complete rows=%s", year, have)
                        continue
                    if have:
                        LOG.info(
                            "resume: redo year=%s have=%s expected=%s",
                            year,
                            have,
                            expected,
                        )
                        cur.execute("DELETE FROM observatory_outcomes WHERE y = %s", (year,))
                    remaining.append(year)
                years = remaining
                tasks = [(url, year, str(log_path), None) for year in years]
                LOG.info("resume: remaining years=%s", ",".join(years))
                if not tasks:
                    args.max_rows = -1  # sentinel: skip index creation below? handled below
    results: list[dict] = []
    if args.workers <= 1 or len(tasks) == 1:
        for task in tasks:
            results.append(_worker(task))
    else:
        with mp.get_context("spawn").Pool(args.workers) as pool:
            for result in pool.imap_unordered(_worker, tasks):
                results.append(result)
                if "error" in result:
                    LOG.error("worker error: %s", result)

    failures = [r for r in results if r.get("error")]
    total = sum(int(r.get("processed", 0)) for r in results)
    LOG.info(
        "extraction done rows=%s failures=%s elapsed=%.1fs",
        total,
        len(failures),
        time.time() - started,
    )

    if not failures and args.max_rows is None:
        with psycopg.connect(url, autocommit=True) as conn:
            with conn.cursor() as cur:
                LOG.info("creating indexes if missing…")
                for statement in INDEXES:
                    # PostgreSQL syntax: CREATE [UNIQUE] INDEX [IF NOT EXISTS] name ON ...
                    statement = statement.replace("CREATE UNIQUE INDEX ", "CREATE UNIQUE INDEX IF NOT EXISTS ")
                    statement = statement.replace("CREATE INDEX ", "CREATE INDEX IF NOT EXISTS ")
                    cur.execute(statement)
                cur.execute("ANALYZE observatory_outcomes")
                cur.execute("SELECT count(*) FROM observatory_outcomes")
                count = cur.fetchone()[0]
                cur.execute(
                    """
                    SELECT procedure, outcome, count(*)
                    FROM observatory_outcomes
                    GROUP BY 1, 2
                    ORDER BY 1, 3 DESC
                    """
                )
                summary = cur.fetchall()
        payload = {
            "generated_at": datetime.now(timezone.utc).isoformat(),
            "rule_version": RULE_VERSION,
            "rows": count,
            "workers": args.workers,
            "elapsed_seconds": round(time.time() - started, 1),
            "summary": [
                {"procedure": p, "outcome": o, "n": n} for p, o, n in summary
            ],
        }
        out_path = ROOT / "build" / "observatory" / "outcomes_extract_summary.json"
        out_path.write_text(
            json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8"
        )
        LOG.info("summary written: %s", out_path)
    if failures:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
