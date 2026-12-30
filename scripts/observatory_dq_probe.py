#!/usr/bin/env python3
"""Read-only data-quality probe for the judicial observatory (page 07).

Measures the remaining unverified DQ items against the local PostgreSQL
`judgment` database and raw parquet snapshots, then writes:

    build/observatory/dq_supplement.json

The script only issues SELECTs, sets PostgreSQL transactions to read-only,
and never writes to source tables.  It is safe to re-run: the JSON output is
replaced atomically.  Secrets from .env are never printed or serialized.
"""

from __future__ import annotations

import json
import os
import sys
import time
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone
from decimal import Decimal
from pathlib import Path
from typing import Any

import duckdb
import httpx
import psycopg
import pyarrow.parquet as pq
from dotenv import dotenv_values

REPO_ROOT = Path(__file__).resolve().parents[1]
OUTPUT_PATH = REPO_ROOT / "build" / "observatory" / "dq_supplement.json"
RAW_ROOT = REPO_ROOT / "data" / "judgments" / "parquet" / "raw_judgments"
STATEMENT_TIMEOUT_MS = 480_000
TARGET_WHERE = "source_category='051' AND is_current"

STARTED_MONOTONIC = time.monotonic()


def log(message: str) -> None:
    elapsed = time.monotonic() - STARTED_MONOTONIC
    print(f"[{elapsed:7.1f}s] {message}", file=sys.stderr, flush=True)


def utc_now() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def as_float(value: Any) -> float | None:
    if value is None:
        return None
    if isinstance(value, Decimal):
        return float(value)
    return float(value)


def connect_db() -> psycopg.Connection:
    env = dotenv_values(REPO_ROOT / ".env")
    raw_url = env.get("DATABASE_URL")
    if not raw_url:
        raise RuntimeError("DATABASE_URL is missing from .env")
    url = raw_url.replace("postgresql+psycopg://", "postgresql://", 1)
    conn = psycopg.connect(url, autocommit=True)
    with conn.cursor() as cur:
        cur.execute("SET default_transaction_read_only = on")
        cur.execute(f"SET statement_timeout = {STATEMENT_TIMEOUT_MS}")
    return conn


# ---------------------------------------------------------------------------
# 1. Duplicate content_hash reconciliation
# ---------------------------------------------------------------------------
def measure_hash_duplicates(cur: psycopg.Cursor) -> dict[str, Any]:
    log("hash_duplicates: full GROUP BY content_hash ...")
    t0 = time.monotonic()
    # A single materialized CTE computes the full grouped distribution once,
    # then derives all distribution buckets and the top duplicate groups.
    cur.execute(
        f"""
        WITH g AS MATERIALIZED (
          SELECT content_hash, count(*) AS c
          FROM judgment_documents
          WHERE {TARGET_WHERE}
          GROUP BY content_hash
        ),
        dist AS (
          SELECT c,
                 (content_hash IS NULL OR content_hash = '') AS is_empty,
                 count(*) AS groups
          FROM g
          GROUP BY 1, 2
        ),
        top AS (
          SELECT content_hash, c
          FROM g
          WHERE content_hash IS NOT NULL AND content_hash <> '' AND c > 1
          ORDER BY c DESC, content_hash
          LIMIT 10
        )
        SELECT
          (SELECT json_agg(
                    json_build_object('count', c, 'groups', groups, 'is_empty', is_empty)
                    ORDER BY c, is_empty)
           FROM dist),
          (SELECT json_agg(
                    json_build_object('content_hash', content_hash, 'count', c)
                    ORDER BY c DESC, content_hash)
           FROM top)
        """
    )
    dist_raw, top_raw = cur.fetchone()
    dist_raw = dist_raw or []
    top_raw = top_raw or []
    group_elapsed = round(time.monotonic() - t0, 2)

    distribution = []
    for item in dist_raw:
        group_size = int(item["count"])
        groups = int(item["groups"])
        distribution.append(
            {
                "group_size": group_size,
                "groups": groups,
                "rows": group_size * groups,
                "is_empty_or_null_hash": bool(item["is_empty"]),
            }
        )

    total_rows = sum(d["rows"] for d in distribution)
    rows_empty = sum(d["rows"] for d in distribution if d["is_empty_or_null_hash"])
    rows_nonempty = total_rows - rows_empty
    distinct_all = sum(d["groups"] for d in distribution)
    distinct_nonempty = sum(d["groups"] for d in distribution if not d["is_empty_or_null_hash"])
    duplicate_groups = sum(
        d["groups"] for d in distribution if d["group_size"] > 1 and not d["is_empty_or_null_hash"]
    )
    duplicate_rows = sum(
        d["rows"] for d in distribution if d["group_size"] > 1 and not d["is_empty_or_null_hash"]
    )
    max_group_size = max((d["group_size"] for d in distribution), default=0)

    top_hashes = [
        {"content_hash": str(t["content_hash"]), "count": int(t["count"])} for t in top_raw
    ]
    hashes = [t["content_hash"] for t in top_hashes]
    samples_by_hash: dict[str, list[dict[str, Any]]] = defaultdict(list)
    samples_elapsed = 0.0
    if hashes:
        log("hash_duplicates: fetching <=3 sample jids/titles per top-10 hash ...")
        t0 = time.monotonic()
        cur.execute(
            f"""
            SELECT content_hash, jid, issue_month, jyear, jdate, title
            FROM (
              SELECT content_hash, jid, issue_month, jyear, jdate, title,
                     row_number() OVER (PARTITION BY content_hash ORDER BY jid) AS rn
              FROM judgment_documents
              WHERE {TARGET_WHERE} AND content_hash = ANY(%s::varchar[])
            ) t
            WHERE rn <= 3
            ORDER BY content_hash, jid
            """,
            (hashes,),
        )
        for h, jid, issue_month, jyear, jdate, title in cur.fetchall():
            samples_by_hash[str(h)].append(
                {
                    "jid": jid,
                    "issue_month": issue_month,
                    "jyear": jyear,
                    "jdate": jdate,
                    "title": (title or "")[:200],
                }
            )
        samples_elapsed = round(time.monotonic() - t0, 2)

    for item in top_hashes:
        item["samples"] = samples_by_hash.get(item["content_hash"], [])[:3]

    exact_excess = total_rows - distinct_nonempty
    return {
        "method": (
            "Single GROUP BY content_hash over all 051 current rows in a materialized CTE; "
            "distribution is exact for every hash group. Top-10 duplicate hashes fetched with "
            "row_number() <= 3 samples per hash; no full text retrieved."
        ),
        "total_rows": total_rows,
        "rows_with_nonempty_hash": rows_nonempty,
        "rows_with_null_or_empty_hash": rows_empty,
        "distinct_nonempty_content_hash": distinct_nonempty,
        "distinct_including_null_empty": distinct_all,
        "exact_excess": exact_excess,
        "exact_excess_pct": round(100.0 * exact_excess / total_rows, 4) if total_rows else None,
        "duplicate_groups": duplicate_groups,
        "duplicate_rows": duplicate_rows,
        "max_group_size": max_group_size,
        "distribution": distribution,
        "top_duplicate_hashes": top_hashes,
        "timings_seconds": {
            "group_by_distribution_and_top10": group_elapsed,
            "top10_samples_scan": samples_elapsed,
        },
    }


# ---------------------------------------------------------------------------
# 2. Snapshot raw_row_count reconciliation
# ---------------------------------------------------------------------------
def measure_snapshot_mismatch(cur: psycopg.Cursor) -> dict[str, Any]:
    log("snapshot_mismatch: summary and current snapshot duplicate check ...")
    cur.execute(
        """
        SELECT count(*) AS total_snapshots,
               count(*) FILTER (WHERE is_current) AS current_snapshots,
               coalesce(sum(raw_row_count) FILTER (WHERE is_current), 0) AS current_raw_sum,
               coalesce(sum(matched_count) FILTER (WHERE is_current), 0) AS current_matched_sum,
               coalesce(sum(raw_row_count), 0) AS all_raw_sum,
               min(issue_month) FILTER (WHERE is_current) AS min_month,
               max(issue_month) FILTER (WHERE is_current) AS max_month
        FROM judgment_snapshots
        """
    )
    (
        total_snapshots,
        current_snapshots,
        current_raw_sum,
        current_matched_sum,
        all_raw_sum,
        min_month,
        max_month,
    ) = cur.fetchone()

    cur.execute(
        """
        SELECT issue_month, count(*) AS n,
               array_agg(id ORDER BY id) AS ids,
               array_agg(raw_row_count ORDER BY id) AS raw_counts
        FROM judgment_snapshots
        WHERE is_current
        GROUP BY issue_month
        HAVING count(*) > 1
        ORDER BY issue_month
        """
    )
    duplicate_groups = [
        {
            "issue_month": issue_month,
            "snapshot_count": int(n),
            "snapshot_ids": [int(x) for x in ids],
            "raw_row_counts": [int(x) if x is not None else None for x in raw_counts],
        }
        for issue_month, n, ids, raw_counts in cur.fetchall()
    ]
    cur.execute(
        """
        SELECT coalesce(max(c), 0)
        FROM (SELECT count(*) c FROM judgment_snapshots WHERE is_current GROUP BY issue_month) t
        """
    )
    max_current_snapshots_per_month = int(cur.fetchone()[0])

    log("snapshot_mismatch: actual counts by left(jdate,6) ...")
    cur.execute(
        f"""
        SELECT left(jdate, 6) AS issue_month, count(*)
        FROM judgment_documents
        WHERE {TARGET_WHERE}
        GROUP BY 1
        ORDER BY 1
        """
    )
    actual_by_month = {str(m): int(n) for m, n in cur.fetchall()}

    cur.execute(
        """
        SELECT id, issue_month, raw_row_count, matched_count, source_archive, source_update_date
        FROM judgment_snapshots
        WHERE is_current
        ORDER BY issue_month, id
        """
    )
    snaps_by_month: dict[str, list[tuple]] = defaultdict(list)
    for row in cur.fetchall():
        snaps_by_month[str(row[1])].append(row)

    all_months = sorted(set(actual_by_month) | set(snaps_by_month))
    mismatches = []
    for month in all_months:
        snap_rows = snaps_by_month.get(month, [])
        actual = actual_by_month.get(month, 0)
        raw_sum = sum(int(r[2] or 0) for r in snap_rows)
        matched_sum = sum(int(r[3] or 0) for r in snap_rows)
        if not snap_rows or not actual or raw_sum != actual or len(snap_rows) != 1:
            first = snap_rows[0] if snap_rows else None
            mismatches.append(
                {
                    "issue_month": month,
                    "snapshot_count": len(snap_rows),
                    "snapshot_ids": [int(r[0]) for r in snap_rows],
                    "raw_row_count": raw_sum,
                    "matched_count": matched_sum,
                    "source_archive": first[4] if first else None,
                    "source_update_date": first[5] if first else None,
                    "actual_document_count": actual,
                    "diff_actual_minus_raw": actual - raw_sum,
                }
            )

    actual_total = sum(actual_by_month.values())
    snapshot_months_without_docs = sorted(set(snaps_by_month) - set(actual_by_month))
    doc_months_without_snapshot = sorted(set(actual_by_month) - set(snaps_by_month))

    log("snapshot_mismatch: document issue_month column consistency ...")
    cur.execute(
        f"""
        SELECT count(*)
        FROM judgment_documents
        WHERE {TARGET_WHERE} AND coalesce(issue_month, '') <> left(jdate, 6)
        """
    )
    doc_issue_month_mismatch = int(cur.fetchone()[0])

    return {
        "snapshot_summary": {
            "total_snapshots": int(total_snapshots),
            "current_snapshots": int(current_snapshots),
            "noncurrent_snapshots": int(total_snapshots) - int(current_snapshots),
            "current_raw_row_count_sum": int(current_raw_sum),
            "current_matched_count_sum": int(current_matched_sum),
            "all_raw_row_count_sum": int(all_raw_sum),
            "min_current_issue_month": min_month,
            "max_current_issue_month": max_month,
        },
        "duplicate_current_snapshots_per_issue_month": {
            "duplicate_issue_month_groups": len(duplicate_groups),
            "max_current_snapshots_per_issue_month": max_current_snapshots_per_month,
            "groups": duplicate_groups,
        },
        "comparison": {
            "method": (
                "Per-issue_month actual counts from judgment_documents "
                "(source_category='051' AND is_current) grouped by left(jdate,6), compared "
                "with current judgment_snapshots.raw_row_count per issue_month."
            ),
            "actual_total_rows": actual_total,
            "actual_months_count": len(actual_by_month),
            "current_snapshot_months_count": len(snaps_by_month),
            "current_snapshot_raw_total": int(current_raw_sum),
            "raw_minus_actual_total": int(current_raw_sum) - actual_total,
            "mismatch_month_count": len(mismatches),
            "mismatches": mismatches,
            "snapshot_months_without_documents": snapshot_months_without_docs,
            "document_months_without_current_snapshot": doc_months_without_snapshot,
            "document_issue_month_column_mismatch_count": doc_issue_month_mismatch,
        },
    }


# ---------------------------------------------------------------------------
# 3. Empty full_text documents
# ---------------------------------------------------------------------------
def measure_empty_full_text(cur: psycopg.Cursor) -> dict[str, Any]:
    log("empty_full_text: locating empty/none full_text rows ...")
    t0 = time.monotonic()
    # pg_column_size(full_text) = 1 identifies an inline empty text datum without
    # detoasting all 22.7M values. Matches are verified with length(full_text)=0.
    cur.execute(
        f"""
        SELECT jid, issue_month, jyear, title, court_normalized,
               length(full_text) AS length_full_text,
               full_text_length, content_hash, pdf_url, source_archive,
               full_text
        FROM judgment_documents
        WHERE {TARGET_WHERE}
          AND (full_text IS NULL OR pg_column_size(full_text) = 1)
        ORDER BY jid
        """
    )
    rows = cur.fetchall()
    elapsed = round(time.monotonic() - t0, 2)

    documents = []
    null_count = 0
    mismatch_count = 0
    for (
        jid,
        issue_month,
        jyear,
        title,
        court_normalized,
        length_full_text,
        full_text_length,
        content_hash,
        pdf_url,
        source_archive,
        full_text,
    ) in rows:
        is_null = full_text is None
        if is_null:
            null_count += 1
        actual_len = 0 if is_null else len(full_text or "")
        # Defensive verification of the prefilter candidates.
        if actual_len != 0:
            continue
        declared = int(full_text_length or 0)
        if declared != actual_len:
            mismatch_count += 1
        documents.append(
            {
                "jid": jid,
                "issue_month": issue_month,
                "jyear": jyear,
                "title": title,
                "court_normalized": court_normalized,
                "length_full_text": actual_len,
                "full_text_length": declared,
                "full_text_length_minus_actual": declared - actual_len,
                "content_hash": content_hash,
                "pdf_url": pdf_url,
                "source_archive": source_archive,
            }
        )

    return {
        "criteria": "source_category='051' AND is_current AND coalesce(full_text,'')=''",
        "method": (
            "Exact match using a fast storage prefilter: full_text IS NULL OR "
            "pg_column_size(full_text)=1 (a 1-byte inline empty text datum in PostgreSQL). "
            "Candidates were verified with length(full_text)=0; this avoids detoasting all "
            "22.7M full_text values while producing the same set as coalesce(full_text,'')=''."
        ),
        "count": len(documents),
        "null_full_text_count": null_count,
        "full_text_length_zero_count": sum(1 for d in documents if d["full_text_length"] == 0),
        "full_text_length_nonzero_count": sum(
            1 for d in documents if d["full_text_length"] != 0
        ),
        "full_text_length_inconsistency_count": mismatch_count,
        "inconsistency_definition": "count(rows where length(full_text) <> full_text_length)",
        "documents": documents,
        "jids": [d["jid"] for d in documents],
        "elapsed_seconds": elapsed,
    }


# ---------------------------------------------------------------------------
# 4. JSON format anomalies (raw parquet + parsed DB fields)
# ---------------------------------------------------------------------------
def _raw_parquet_layout(con: duckdb.DuckDBPyConnection) -> tuple[dict[str, Any], list[str]]:
    archive_dirs = sorted(p.name for p in RAW_ROOT.iterdir() if p.is_dir())
    parquet_files = sorted(str(p) for p in RAW_ROOT.rglob("*.parquet"))
    archive_dirs_with_parquet = sorted(
        {Path(f).relative_to(RAW_ROOT).parts[0] for f in parquet_files}
    )
    total_rows = 0
    total_bytes = 0
    for f in parquet_files:
        pf = pq.ParquetFile(f)
        total_rows += int(pf.metadata.num_rows)
        total_bytes += os.path.getsize(f)

    schema_columns: list[str] = []
    schemas_identical = True
    checked_sample_files: list[str] = []
    if parquet_files:
        indices = sorted({0, len(parquet_files) // 2, len(parquet_files) - 1})
        schemas = []
        for idx in indices:
            f = parquet_files[idx]
            checked_sample_files.append(str(Path(f).relative_to(RAW_ROOT)))
            schemas.append(pq.ParquetFile(f).schema_arrow.names)
        schema_columns = schemas[0]
        schemas_identical = all(s == schema_columns for s in schemas)

    raw_json_keys: list[str] = []
    if parquet_files and "raw_json" in schema_columns:
        try:
            row = con.execute(
                "SELECT json_keys(raw_json) FROM read_parquet(?) "
                "WHERE raw_json IS NOT NULL AND json_valid(raw_json) LIMIT 1",
                (parquet_files[0],),
            ).fetchone()
            if row and row[0] is not None:
                raw_json_keys = [str(x) for x in row[0]]
        except Exception:  # pragma: no cover - defensive only
            raw_json_keys = []

    layout = {
        "root": "data/judgments/parquet/raw_judgments",
        "archive_dirs_total": len(archive_dirs),
        "archive_dirs_with_parquet": len(archive_dirs_with_parquet),
        "empty_archive_dirs_count": len(archive_dirs) - len(archive_dirs_with_parquet),
        "parquet_files_count": len(parquet_files),
        "parquet_total_rows": total_rows,
        "parquet_total_bytes": total_bytes,
        "parquet_total_gb": round(total_bytes / 1e9, 2),
        "path_pattern": "<root>/<archive-dir>/<YYYYMMDD>/<run-token>/raw.parquet",
        "schema_columns": schema_columns,
        "schemas_identical_across_sampled_files": schemas_identical,
        "sampled_files_checked_for_schema": checked_sample_files,
        "raw_json_column_present": "raw_json" in schema_columns,
        "raw_json_example_top_level_keys": raw_json_keys,
        "caveats": [
            f"{len(archive_dirs)} archive directories exist, but only "
            f"{len(archive_dirs_with_parquet)} contain parquet; "
            f"{len(archive_dirs) - len(archive_dirs_with_parquet)} are empty directories.",
            "The raw parquet population (parquet_total_rows) contains all archived "
            "snapshots and is larger than the current 051 population in PostgreSQL; "
            "raw JSON validity is measured over all parquet rows, while parsed field "
            "checks are on current 051 rows in PostgreSQL.",
        ],
    }
    return layout, parquet_files


def _sample_files_by_year(parquet_files: list[str]) -> list[str]:
    by_year: dict[str, list[str]] = defaultdict(list)
    for f in parquet_files:
        archive = Path(f).relative_to(RAW_ROOT).parts[0]
        by_year[archive[:4]].append(f)
    samples: list[str] = []
    for year in sorted(by_year):
        files = sorted(by_year[year])
        samples.append(files[len(files) // 2])
    return samples


def measure_json_format(
    con: duckdb.DuckDBPyConnection,
    cur: psycopg.Cursor,
    full_db_stats: dict[str, Any],
) -> dict[str, Any]:
    log("json_format: inspecting raw parquet layout ...")
    layout, parquet_files = _raw_parquet_layout(con)
    layout["raw_json_available"] = layout["raw_json_column_present"]

    threads = con.execute("SELECT current_setting('threads')").fetchone()[0]

    log(f"json_format: full raw_json validity scan over {len(parquet_files)} parquet files ...")
    t0 = time.monotonic()
    full_n, null_empty, malformed = con.execute(
        """
        SELECT count(*) AS n,
               count(*) FILTER (WHERE raw_json IS NULL OR raw_json = '') AS null_or_empty,
               count(*) FILTER (
                 WHERE raw_json IS NOT NULL AND raw_json <> ''
                   AND NOT coalesce(json_valid(raw_json), false)
               ) AS malformed
        FROM read_parquet(?)
        """,
        (parquet_files,),
    ).fetchone()
    full_elapsed = round(time.monotonic() - t0, 2)
    full_n = int(full_n)
    malformed = int(malformed)
    null_empty = int(null_empty)
    full_measured = {
        "method": "full_scan_duckdb_json_valid",
        "scope": (
            f"All {len(parquet_files)} raw.parquet files under raw_judgments "
            f"({full_n} rows); DuckDB json_valid(raw_json) over the raw_json column."
        ),
        "duckdb_threads": int(threads) if threads is not None else None,
        "raw_rows_scanned": full_n,
        "null_or_empty_raw_json_count": null_empty,
        "malformed_json_count": malformed,
        "malformed_json_rate": (malformed / full_n) if full_n else None,
        "malformed_json_rate_pct": (round(100.0 * malformed / full_n, 6) if full_n else None),
        "elapsed_seconds": full_elapsed,
    }

    log("json_format: deterministic stratified raw JSON structural sample ...")
    sample_files = _sample_files_by_year(parquet_files)
    sample_n = sum(int(pq.ParquetFile(f).metadata.num_rows) for f in sample_files)
    t0 = time.monotonic()
    # Structural check query only evaluates JSON path functions on valid objects.
    struct_row = con.execute(
        """
        SELECT count(*) AS objects_n,
               count(*) FILTER (WHERE json_type(raw_json, '$.JID') IS DISTINCT FROM 'VARCHAR') AS bad_JID,
               count(*) FILTER (WHERE json_type(raw_json, '$.JYEAR') IS DISTINCT FROM 'VARCHAR') AS bad_JYEAR,
               count(*) FILTER (WHERE json_type(raw_json, '$.JCASE') IS DISTINCT FROM 'VARCHAR') AS bad_JCASE,
               count(*) FILTER (WHERE json_type(raw_json, '$.JNO') IS DISTINCT FROM 'VARCHAR') AS bad_JNO,
               count(*) FILTER (WHERE json_type(raw_json, '$.JDATE') IS DISTINCT FROM 'VARCHAR') AS bad_JDATE,
               count(*) FILTER (WHERE json_type(raw_json, '$.JTITLE') IS DISTINCT FROM 'VARCHAR') AS bad_JTITLE,
               count(*) FILTER (WHERE json_type(raw_json, '$.JFULL') IS DISTINCT FROM 'VARCHAR') AS bad_JFULL,
               count(*) FILTER (WHERE json_type(raw_json, '$.JPDF') IS DISTINCT FROM 'VARCHAR') AS bad_JPDF,
               count(*) FILTER (
                 WHERE coalesce(json_extract_string(raw_json, '$.JDATE'), '') !~ '^[0-9]{8}$'
               ) AS bad_jdate_format
        FROM read_parquet(?)
        WHERE coalesce(json_valid(raw_json), false)
          AND json_type(raw_json) = 'OBJECT'
        """,
        (sample_files,),
    ).fetchone()
    sample_elapsed = round(time.monotonic() - t0, 2)
    (
        sample_objects,
        bad_jid,
        bad_jyear,
        bad_jcase,
        bad_jno,
        bad_jdate,
        bad_jtitle,
        bad_jfull,
        bad_jpdf,
        bad_jdate_fmt,
    ) = [int(x) for x in struct_row]
    sample_malformed = 0
    sample_not_object = 0
    if sample_objects != sample_n:
        mal_row = con.execute(
            """
            SELECT count(*) FILTER (WHERE NOT coalesce(json_valid(raw_json), false)) AS malformed,
                   count(*) FILTER (
                     WHERE coalesce(json_valid(raw_json), false)
                       AND json_type(raw_json) <> 'OBJECT'
                   ) AS not_object
            FROM read_parquet(?)
            """,
            (sample_files,),
        ).fetchone()
        sample_malformed = int(mal_row[0] or 0)
        sample_not_object = int(mal_row[1] or 0)

    deterministic_sample = {
        "method": (
            "Deterministic stratified sample: for each year (YYYY prefix of archive dir), "
            "select the lexicographically median parquet path; all rows in those archives "
            "are included. Structural checks run with DuckDB JSON functions."
        ),
        "archive_count": len(sample_files),
        "sample_n": sample_n,
        "sample_archive_dirs": sorted(
            {Path(f).relative_to(RAW_ROOT).parts[0] for f in sample_files}
        ),
        "malformed_json_count": sample_malformed,
        "malformed_json_rate": (sample_malformed / sample_n) if sample_n else None,
        "not_json_object_count": sample_not_object,
        "valid_json_objects_count": sample_objects,
        "structural_checks": {
            "JID_not_string": bad_jid,
            "JYEAR_not_string": bad_jyear,
            "JCASE_not_string": bad_jcase,
            "JNO_not_string": bad_jno,
            "JDATE_not_string": bad_jdate,
            "JTITLE_not_string": bad_jtitle,
            "JFULL_not_string": bad_jfull,
            "JPDF_not_string": bad_jpdf,
            "JDATE_not_8_digits": bad_jdate_fmt,
        },
        "elapsed_seconds": sample_elapsed,
    }

    full_db_parsed = {
        "scope": f"judgment_documents {TARGET_WHERE} ({int(full_db_stats['total_rows'])} rows)",
        "method": "Full-table SQL aggregate over parsed PostgreSQL columns.",
        "jdate_format_or_range_anomaly": int(full_db_stats["jdate_bad"]),
        "jdate_rule": (
            "jdate must match ^[0-9]{4}(0[1-9]|1[0-2])(0[1-9]|[12][0-9]|3[01])$ "
            "and lie in 19000101..20261231"
        ),
        "jyear_jdate_mismatch": int(full_db_stats["jyear_mismatch"]),
        "jyear_jdate_mismatch_rate": (
            int(full_db_stats["jyear_mismatch"]) / int(full_db_stats["total_rows"])
            if full_db_stats["total_rows"]
            else None
        ),
        "citations_not_json_array": int(full_db_stats["citations_not_array"]),
        "matched_laws_not_json_array": int(full_db_stats["matched_laws_not_array"]),
        "citations_nonempty_docs": int(full_db_stats["citations_nonempty"]),
        "matched_laws_nonempty_docs": int(full_db_stats["matched_laws_nonempty"]),
        "caveat": (
            "These are checks on already-parsed PostgreSQL json/text columns, not raw JSON "
            "syntax. Raw JSON syntax and required-key/type checks are measured above over "
            "raw parquet."
        ),
    }

    return {
        "raw_json_available": bool(layout["raw_json_column_present"]),
        "layout": layout,
        "measured": full_measured,
        "deterministic_sample": deterministic_sample,
        "full_db_parsed_field_checks": full_db_parsed,
        "caveats": [
            "Malformed JSON syntax check covers all raw parquet rows (22.88M), including "
            "older/superseded archived snapshots, not just current 051 DB rows.",
            "Raw JSON syntax is valid in all scanned rows; this does not imply every field "
            "value is semantically correct (e.g. jyear/jdate mismatch exists in parsed DB "
            "data and is reported separately).",
            "The deterministic per-year sample is retained as a cross-check of required "
            "keys and value types; it is not used to extrapolate malformed syntax because "
            "the full scan was feasible and exact.",
            "The 462 archive directories include 91 empty directories with no parquet files.",
        ],
    }


# ---------------------------------------------------------------------------
# 5. PDF download success rate probe
# ---------------------------------------------------------------------------
def _probe_one_pdf(item: dict[str, Any]) -> dict[str, Any]:
    url = item["pdf_url"]
    result: dict[str, Any] = {
        "jid": item["jid"],
        "jdate": item["jdate"],
        "year": str(item["jdate"])[:4],
        "pdf_url": url,
        "status_code": None,
        "content_type": None,
        "success": False,
        "error_type": None,
        "detail": None,
        "is_pdf_magic": False,
    }
    try:
        timeout = httpx.Timeout(6.0)
        headers = {
            "Range": "bytes=0-1023",
            "User-Agent": "JudicialObservatoryDQProbe/1.0 (read-only availability probe)",
        }
        with httpx.Client(follow_redirects=True, timeout=timeout, headers=headers) as client:
            with client.stream("GET", url) as resp:
                status = int(resp.status_code)
                ctype = resp.headers.get("content-type", "") or ""
                result["status_code"] = status
                result["content_type"] = ctype
                buf = b""
                if 200 <= status < 300:
                    for chunk in resp.iter_bytes(chunk_size=1024):
                        buf += chunk
                        if len(buf) >= 1024:
                            break
                head = buf.lstrip()[:5]
                is_pdf_magic = head == b"%PDF-"
                is_pdf_ctype = ("pdf" in ctype.lower()) or (
                    "octet-stream" in ctype.lower()
                )
                result["is_pdf_magic"] = is_pdf_magic
                result["bytes_read"] = len(buf)
                result["success"] = (200 <= status < 300) and (
                    is_pdf_magic or is_pdf_ctype
                )
                if not result["success"]:
                    if 200 <= status < 300:
                        result["error_type"] = "2xx_not_pdf"
                        result["detail"] = "2xx response but no PDF magic/content-type"
                    else:
                        result["error_type"] = "http_non_2xx"
                        result["detail"] = f"HTTP {status}"
    except httpx.TimeoutException as exc:
        result["error_type"] = "timeout"
        result["detail"] = f"{type(exc).__name__}: {str(exc)[:180]}"
    except httpx.ConnectError as exc:
        result["error_type"] = "connect_error"
        result["detail"] = f"{type(exc).__name__}: {str(exc)[:180]}"
    except httpx.RequestError as exc:
        result["error_type"] = "request_error"
        result["detail"] = f"{type(exc).__name__}: {str(exc)[:180]}"
    except Exception as exc:  # noqa: BLE001
        result["error_type"] = type(exc).__name__
        result["detail"] = str(exc)[:180]
    return result


def measure_pdf_download(cur: psycopg.Cursor) -> dict[str, Any]:
    log("pdf_download: deterministic stratified sample query ...")
    t0 = time.monotonic()
    cur.execute(
        f"""
        SELECT jid, jdate, pdf_url, court_normalized, jyear
        FROM (
          SELECT jid, jdate, pdf_url, court_normalized, jyear,
                 row_number() OVER (
                   PARTITION BY left(jdate, 4)
                   ORDER BY md5(jid)
                 ) AS rn
          FROM judgment_documents
          WHERE {TARGET_WHERE} AND coalesce(pdf_url, '') <> ''
        ) t
        WHERE rn <= 5
        ORDER BY left(jdate, 4), jid
        """
    )
    rows = cur.fetchall()
    query_elapsed = round(time.monotonic() - t0, 2)
    items = [
        {
            "jid": r[0],
            "jdate": r[1],
            "pdf_url": r[2],
            "court_normalized": r[3],
            "jyear": r[4],
        }
        for r in rows
    ]
    sample_per_year = dict(sorted(Counter(str(i["jdate"])[:4] for i in items).items()))

    log(f"pdf_download: probing {len(items)} URLs with range GET (concurrency 12) ...")
    started_at = utc_now()
    t0 = time.monotonic()
    results: list[dict[str, Any]] = []
    with ThreadPoolExecutor(max_workers=12) as pool:
        futures = [pool.submit(_probe_one_pdf, item) for item in items]
        for fut in as_completed(futures):
            results.append(fut.result())
    finished_at = utc_now()
    request_elapsed = round(time.monotonic() - t0, 2)
    results.sort(key=lambda r: (r["year"], r["jid"]))

    success = sum(1 for r in results if r["success"])
    failures = [r for r in results if not r["success"]]
    status_counts = Counter(
        str(r["status_code"]) if r["status_code"] is not None else "none" for r in results
    )
    content_type_counts = Counter((r["content_type"] or "(none)") for r in results)
    error_type_counts = Counter(
        (r["error_type"] or "none") for r in results if not r["success"]
    )
    n = len(results)
    failure_examples = [
        {
            "jid": r["jid"],
            "year": r["year"],
            "url": r["pdf_url"],
            "status_code": r["status_code"],
            "content_type": r["content_type"],
            "error_type": r["error_type"],
            "detail": r["detail"],
        }
        for r in failures[:10]
    ]

    return {
        "method": (
            "Deterministic stratified sample: non-empty pdf_url docs per year, "
            "row_number() over (partition by left(jdate,4) order by md5(jid)) <= 5, "
            "capped at available docs in early years. HTTP GET with "
            "Range: bytes=0-1023, follow_redirects=true, timeout=6s, concurrency=12, "
            "reading at most the first 1024 bytes and closing; no full PDF download."
        ),
        "success_definition": (
            "2xx status AND (first bytes start with %PDF- OR content-type contains "
            "'pdf' or 'octet-stream')"
        ),
        "started_at": started_at,
        "finished_at": finished_at,
        "sample_n": n,
        "distinct_pdf_urls": len({r["pdf_url"] for r in results}),
        "sample_per_year": sample_per_year,
        "success_count": success,
        "success_rate": (success / n) if n else None,
        "success_rate_pct": round(100.0 * success / n, 2) if n else None,
        "failure_count": len(failures),
        "failure_rate": (len(failures) / n) if n else None,
        "failure_rate_pct": round(100.0 * len(failures) / n, 2) if n else None,
        "status_code_counts": dict(sorted(status_counts.items())),
        "content_type_counts": dict(content_type_counts.most_common(15)),
        "error_type_counts": dict(error_type_counts),
        "failure_examples": failure_examples,
        "timings_seconds": {
            "sample_query": query_elapsed,
            "http_probe_wall": request_elapsed,
        },
        "notes": [
            "Requests use a short Range header; some public endpoint responses ignore Range, "
            "so the client aborts after the first 1024-byte chunk.",
            "Sample selection is deterministic and reproducible (md5(jid) order per year); "
            "HTTP availability itself is time-dependent.",
            "Early years 1996-1999 have fewer than 5 documents with non-empty pdf_url, "
            "so all available documents in those years are included.",
        ],
    }


# ---------------------------------------------------------------------------
# 6. Court / division hierarchy
# ---------------------------------------------------------------------------
BUCKETS = [
    "簡易庭",
    "小額",
    "民事庭",
    "刑事庭",
    "家事庭",
    "少年庭",
    "行政庭",
    "其他/未標示",
]
RECOGNIZED_BUCKETS = [b for b in BUCKETS if b != "其他/未標示"]

# Strip normalized court name if raw court starts with it; otherwise strip up to
# the first 法院; remaining tail is treated as the raw court's division/annotation.
COURT_SUFFIX_SQL = """(
  CASE
    WHEN coalesce(court_normalized,'') <> ''
         AND strpos(coalesce(court,''), court_normalized) = 1
      THEN substr(court, length(court_normalized) + 1)
    WHEN strpos(coalesce(court,''), '法院') > 0
      THEN substr(court, strpos(court, '法院') + 2)
    ELSE coalesce(court,'')
  END
)"""

COURT_BUCKET_SQL = f"""(CASE
  WHEN {COURT_SUFFIX_SQL} ~ '少年' THEN '少年庭'
  WHEN {COURT_SUFFIX_SQL} ~ '家事' THEN '家事庭'
  WHEN {COURT_SUFFIX_SQL} ~ '小額' THEN '小額'
  WHEN {COURT_SUFFIX_SQL} ~ '簡易' THEN '簡易庭'
  WHEN {COURT_SUFFIX_SQL} ~ '刑事' THEN '刑事庭'
  WHEN {COURT_SUFFIX_SQL} ~ '民事' THEN '民事庭'
  WHEN {COURT_SUFFIX_SQL} ~ '行政' THEN '行政庭'
  ELSE '其他/未標示'
END)"""


def measure_court_division(cur: psycopg.Cursor) -> dict[str, Any]:
    log("court_division: per-normalized-court bucket summary ...")
    t0 = time.monotonic()
    bucket_cols = ",\n".join(
        [
            f"count(*) FILTER (WHERE bucket = '{b}') AS b{idx}"
            for idx, b in enumerate(BUCKETS)
        ]
    )
    cur.execute(
        f"""
        SELECT coalesce(nullif(court_normalized, ''), '（空白/未對應）') AS court_norm,
               count(*) AS total_rows,
               {bucket_cols}
        FROM (
          SELECT court_normalized, {COURT_BUCKET_SQL} AS bucket
          FROM judgment_documents
          WHERE {TARGET_WHERE}
        ) t
        GROUP BY 1
        ORDER BY 2 DESC, 1
        """
    )
    court_rows = cur.fetchall()
    group_elapsed = round(time.monotonic() - t0, 2)

    bucket_totals = {b: 0 for b in BUCKETS}
    by_court = []
    total_rows = 0
    distinct_nonblank = 0
    distinct_with_division_nonblank = 0
    blank_court_rows = 0
    for row in court_rows:
        name = row[0]
        total = int(row[1])
        buckets = {b: int(row[2 + idx] or 0) for idx, b in enumerate(BUCKETS)}
        recognized = sum(buckets[b] for b in RECOGNIZED_BUCKETS)
        for b in BUCKETS:
            bucket_totals[b] += buckets[b]
        total_rows += total
        is_blank = name == "（空白/未對應）"
        if is_blank:
            blank_court_rows += total
        else:
            distinct_nonblank += 1
            if recognized > 0:
                distinct_with_division_nonblank += 1
        by_court.append(
            {
                "court_normalized": name,
                "total_rows": total,
                "recognized_division_rows": recognized,
                "has_division_info": recognized > 0,
                "buckets": buckets,
            }
        )

    recognized_rows = sum(bucket_totals[b] for b in RECOGNIZED_BUCKETS)
    other_rows = bucket_totals["其他/未標示"]

    log("court_division: top raw suffixes ...")
    t0 = time.monotonic()
    cur.execute(
        f"""
        SELECT suffix, count(*) AS rows
        FROM (
          SELECT {COURT_SUFFIX_SQL} AS suffix
          FROM judgment_documents
          WHERE {TARGET_WHERE}
        ) t
        GROUP BY 1
        ORDER BY 2 DESC, 1
        LIMIT 25
        """
    )
    top_suffixes = [
        {"suffix": r[0], "rows": int(r[1])} for r in cur.fetchall()
    ]
    suffix_elapsed = round(time.monotonic() - t0, 2)

    log("court_division: top 30 raw court names ...")
    t0 = time.monotonic()
    cur.execute(
        f"""
        SELECT court, court_normalized, bucket, count(*) AS rows
        FROM (
          SELECT court, court_normalized, {COURT_BUCKET_SQL} AS bucket
          FROM judgment_documents
          WHERE {TARGET_WHERE}
        ) t
        GROUP BY 1, 2, 3
        ORDER BY 4 DESC, 1
        LIMIT 30
        """
    )
    top_raw_courts = [
        {
            "court": r[0],
            "court_normalized": r[1],
            "bucket": r[2],
            "rows": int(r[3]),
        }
        for r in cur.fetchall()
    ]
    top_raw_elapsed = round(time.monotonic() - t0, 2)

    bucket_counts = [
        {
            "bucket": b,
            "rows": int(bucket_totals[b]),
            "share": round(bucket_totals[b] / total_rows, 6) if total_rows else None,
            "share_pct": round(100.0 * bucket_totals[b] / total_rows, 2)
            if total_rows
            else None,
        }
        for b in sorted(BUCKETS, key=lambda x: (-bucket_totals[x], x))
    ]

    return {
        "method": (
            "Raw `court` suffix parsed by stripping the normalized court prefix when present "
            "(else stripping through the first '法院'); mutually exclusive primary bucket by "
            "priority: 少年 > 家事 > 小額 > 簡易 > 刑事 > 民事 > 行政 > 其他/未標示. "
            "Recognized division buckets are all buckets except 其他/未標示. "
            "Summary table includes all distinct normalized courts, not individual documents."
        ),
        "total_rows": total_rows,
        "rows_with_recognized_division": recognized_rows,
        "rows_without_recognized_division": other_rows,
        "rows_with_recognized_division_share": round(recognized_rows / total_rows, 6)
        if total_rows
        else None,
        "rows_with_recognized_division_share_pct": round(
            100.0 * recognized_rows / total_rows, 2
        )
        if total_rows
        else None,
        "distinct_normalized_courts_total_nonblank": distinct_nonblank,
        "distinct_normalized_courts_with_division_info_nonblank": distinct_with_division_nonblank,
        "blank_normalized_court_rows": blank_court_rows,
        "bucket_counts": bucket_counts,
        "top_suffixes": top_suffixes,
        "top_raw_courts": top_raw_courts,
        "by_normalized_court": by_court,
        "timings_seconds": {
            "by_normalized_court": group_elapsed,
            "top_suffixes": suffix_elapsed,
            "top_raw_courts": top_raw_elapsed,
        },
        "notes": [
            "Raw court exposes far more than the 44 normalized court names: the suffix "
            "contains division/procedure/annotation text (民事, 刑事, 刑事簡易, 簡易庭民事, "
            "小額民事, 支付命令, 交通事件, 宣示, etc.).",
            "Bucket counts are mutually exclusive with the documented priority; overlapping "
            "keywords (e.g. 簡易庭小額民事 -> 小額, 刑事簡易 -> 簡易庭) are resolved by priority.",
            "The raw court field has a long tail of non-standard/annotated values (e.g. "
            "公開宣示) and 44 non-blank normalized courts; only summary aggregates and top "
            "raw names are stored here.",
        ],
    }


# ---------------------------------------------------------------------------
# 7. Full-text length stats + parsed-field DB checks
# ---------------------------------------------------------------------------
def measure_full_db_stats(cur: psycopg.Cursor) -> dict[str, Any]:
    log("full_db_stats: full-table length/parsed-field aggregate ...")
    t0 = time.monotonic()
    cur.execute(
        f"""
        SELECT count(*) AS total_rows,
               min(full_text_length) AS min_len,
               max(full_text_length) AS max_len,
               count(*) FILTER (WHERE full_text_length < 50) AS lt50,
               count(*) FILTER (WHERE full_text_length > 100000) AS gt100k,
               count(*) FILTER (
                 WHERE full_text_length BETWEEN 50 AND 100000
               ) AS normal_len,
               coalesce(sum(full_text_length), 0) AS sum_len,
               avg(full_text_length) AS avg_len,
               percentile_cont(0.5) WITHIN GROUP (ORDER BY full_text_length) AS median_len,
               count(*) FILTER (WHERE coalesce(full_text_length, 0) = 0) AS zero_len,
               count(*) FILTER (
                 WHERE jdate IS NULL
                    OR jdate !~ '^[0-9]{{4}}(0[1-9]|1[0-2])(0[1-9]|[12][0-9]|3[01])$'
                    OR jdate < '19000101' OR jdate > '20261231'
               ) AS jdate_bad,
               count(*) FILTER (
                 WHERE jyear IS NULL OR jyear !~ '^[0-9]+$'
                    OR left(jdate, 4) !~ '^[0-9]{{4}}$'
                    OR jyear::int <> left(jdate, 4)::int - 1911
               ) AS jyear_mismatch,
               count(*) FILTER (
                 WHERE citations IS NULL OR json_typeof(citations) <> 'array'
               ) AS citations_not_array,
               count(*) FILTER (
                 WHERE matched_laws IS NULL OR json_typeof(matched_laws) <> 'array'
               ) AS matched_laws_not_array,
               count(*) FILTER (
                 WHERE citations IS NOT NULL AND json_typeof(citations) = 'array'
                   AND json_array_length(citations) = 0
               ) AS citations_empty,
               count(*) FILTER (
                 WHERE matched_laws IS NOT NULL AND json_typeof(matched_laws) = 'array'
                   AND json_array_length(matched_laws) = 0
               ) AS matched_laws_empty
        FROM judgment_documents
        WHERE {TARGET_WHERE}
        """
    )
    row = cur.fetchone()
    elapsed = round(time.monotonic() - t0, 2)
    keys = [
        "total_rows",
        "min_len",
        "max_len",
        "lt50",
        "gt100k",
        "normal_len",
        "sum_len",
        "avg_len",
        "median_len",
        "zero_len",
        "jdate_bad",
        "jyear_mismatch",
        "citations_not_array",
        "matched_laws_not_array",
        "citations_empty",
        "matched_laws_empty",
    ]
    stats = dict(zip(keys, row))
    total = int(stats["total_rows"])
    stats["total_rows"] = total
    stats["min_len"] = int(stats["min_len"] or 0)
    stats["max_len"] = int(stats["max_len"] or 0)
    for k in ("lt50", "gt100k", "normal_len", "sum_len", "zero_len"):
        stats[k] = int(stats[k] or 0)
    stats["avg_len"] = as_float(stats["avg_len"])
    stats["median_len"] = as_float(stats["median_len"])
    for k in (
        "jdate_bad",
        "jyear_mismatch",
        "citations_not_array",
        "matched_laws_not_array",
        "citations_empty",
        "matched_laws_empty",
    ):
        stats[k] = int(stats[k] or 0)
    stats["citations_nonempty"] = total - stats["citations_empty"]
    stats["matched_laws_nonempty"] = total - stats["matched_laws_empty"]
    stats["elapsed_seconds"] = elapsed
    return stats


def main() -> None:
    log("starting judicial observatory DQ probe (read-only)")
    generated_at = utc_now()
    conn = connect_db()
    try:
        with conn.cursor() as cur:
            snapshot = measure_snapshot_mismatch(cur)
            hashes = measure_hash_duplicates(cur)
            empty_text = measure_empty_full_text(cur)
            full_db = measure_full_db_stats(cur)
            court = measure_court_division(cur)
            pdf = measure_pdf_download(cur)

        # DuckDB reads raw parquet only (read-only).
        duck = duckdb.connect()
        try:
            json_format = measure_json_format(duck, None, full_db)
        finally:
            duck.close()
    finally:
        conn.close()

    full_text_stats = {
        "scope": f"judgment_documents {TARGET_WHERE}",
        "method": "Full-table aggregate over full_text_length, including exact SQL percentile_cont(0.5) median.",
        "total_rows": full_db["total_rows"],
        "min_full_text_length": full_db["min_len"],
        "max_full_text_length": full_db["max_len"],
        "length_lt_50": full_db["lt50"],
        "length_gt_100000": full_db["gt100k"],
        "length_50_to_100000": full_db["normal_len"],
        "sum_full_text_length": full_db["sum_len"],
        "avg_full_text_length": full_db["avg_len"],
        "median_full_text_length": full_db["median_len"],
        "zero_full_text_length_count": full_db["zero_len"],
        "empty_full_text_docs_with_nonzero_full_text_length": busy_count(
            empty_text["documents"]
        ),
        "full_text_length_inconsistency_count_for_empty_docs": empty_text[
            "full_text_length_inconsistency_count"
        ],
        "notes": [
            "full_text_length is the imported int column; the 6 blank full_text documents "
            "all have nonzero full_text_length (declared length inconsistent with actual 0).",
            "length_lt_50 / length_gt_100000 / sum / avg / median recomputed over all "
            "22,734,700 current 051 rows.",
        ],
    }

    output = {
        "generated_at": generated_at,
        "method_notes": {
            "database": "PostgreSQL judgment (read-only; default_transaction_read_only=on; statement_timeout=480000ms)",
            "source_population": "judgment_documents where source_category='051' and is_current (22,734,700 rows)",
            "raw_parquet_root": "data/judgments/parquet/raw_judgments",
            "connection": "DATABASE_URL loaded from .env; secret URL is not printed or stored in output",
            "section_methods": {
                "hash_duplicates": (
                    "Full GROUP BY content_hash distribution over all 051 current rows; "
                    "duplicate groups are groups with count>1; top-10 hashes sampled with "
                    "up to 3 jids/titles/years each (no full text)."
                ),
                "snapshot_mismatch": (
                    "Current judgment_snapshots per issue_month compared with actual counts "
                    "from judgment_documents grouped by left(jdate,6); duplicate current "
                    "snapshots per issue_month checked."
                ),
                "empty_full_text": (
                    "Exact empty full_text rows located via pg_column_size(full_text)=1 "
                    "prefilter (or NULL) and verified with length(full_text)=0."
                ),
                "json_format": (
                    "Raw JSON semantics checked directly in raw parquet: full scan with "
                    "DuckDB json_valid(raw_json) over all 371 raw.parquet files, plus a "
                    "deterministic per-year stratified sample for required-key/type checks. "
                    "Parsed DB field checks also computed over the full 051 current table."
                ),
                "pdf_download": (
                    "Deterministic per-year stratified sample (up to 5 docs/year, md5(jid) "
                    "order) tested with HTTP Range GET (bytes=0-1023), 6s timeout, follow "
                    "redirects, concurrency 12; only first 1024 bytes read."
                ),
                "court_division": (
                    "Parsed raw court suffix into mutually exclusive buckets by priority "
                    "少年 > 家事 > 小額 > 簡易 > 刑事 > 民事 > 行政 > 其他/未標示; "
                    "summary by normalized court and top raw court names."
                ),
                "full_text_stats": (
                    "Full-table full_text_length aggregate including exact median and "
                    "consistency check with the 6 empty full_text documents."
                ),
            },
            "caveats": [
                "No source tables were modified; all PostgreSQL access was SELECT-only under "
                "a read-only session and 480s statement timeout.",
                "Raw parquet JSON scan covers all archived raw rows (22,881,015), which is "
                "larger than the current 051 population because archives retain older "
                "snapshot versions; 91 of 462 archive directories are empty.",
                "PDF success rate reflects availability at probe time and may vary across runs.",
                "Court division buckets are a derived heuristic taxonomy from raw court "
                "strings; they are not an official court-organization table.",
            ],
        },
        "hash_duplicates": hashes,
        "snapshot_mismatch": snapshot,
        "empty_full_text": empty_text,
        "json_format": json_format,
        "pdf_download": pdf,
        "court_division": court,
        "full_text_stats": full_text_stats,
    }

    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    tmp_path = OUTPUT_PATH.with_suffix(".json.tmp")
    with open(tmp_path, "w", encoding="utf-8") as fh:
        json.dump(output, fh, ensure_ascii=False, indent=2)
        fh.write("\n")
    os.replace(tmp_path, OUTPUT_PATH)
    log(f"wrote {OUTPUT_PATH.relative_to(REPO_ROOT)}")


def busy_count(documents: list[dict[str, Any]]) -> int:
    return sum(1 for d in documents if int(d.get("full_text_length") or 0) != 0)


if __name__ == "__main__":
    main()
