"""Fast initial backfill of all 051 judgments using DuckDB -> PostgreSQL.

The normal importer now supports ``include_all`` with per-row Python
processing.  For a one-time backfill of millions of rows this helper uses
DuckDB's PostgreSQL extension to stage each archive's missing rows directly in
PostgreSQL and insert them with one set-based ``INSERT .. ON CONFLICT DO
NOTHING`` per archive.  Existing rows (including the historical financial
subset) are left untouched.
"""

from __future__ import annotations

import argparse
import json
import os
import sys
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import List, Optional, Tuple
from urllib.parse import unquote, urlparse

import duckdb
from sqlalchemy import create_engine, text

from judgment.config import Settings
from judgment.judgment_import import load_law_list
from judgment.judgment_raw_parquet import find_reusable_raw_parquets


def _pg_connection_string(database_url: str) -> Tuple[str, str]:
    parsed = urlparse(str(database_url).replace("postgresql+psycopg://", "postgresql://"))
    database = parsed.path.lstrip("/")
    user = unquote(parsed.username or "")
    password = unquote(parsed.password or "")
    host = parsed.hostname or "localhost"
    port = parsed.port or 5432

    def quote(value: str) -> str:
        return "'" + value.replace("'", "''") + "'"

    conninfo = (
        f"dbname={quote(database)} user={quote(user)} password={quote(password)} "
        f"host={quote(host)} port={int(port)}"
    )
    return conninfo, database


def main(argv: Optional[List[str]] = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--data-dir", type=Path, default=None)
    parser.add_argument("--database-url", default=None)
    parser.add_argument(
        "--only-archive",
        action="append",
        default=None,
        help="只處理指定 archive 檔名，可重複指定（測試用）。",
    )
    parser.add_argument("--shard-index", type=int, default=0)
    parser.add_argument("--shard-count", type=int, default=1)
    args = parser.parse_args(argv)
    settings = Settings.from_env().with_overrides(
        database_url=args.database_url,
        judgment_data_dir=args.data_dir,
    )
    data_dir = Path(settings.judgment_data_dir).expanduser().resolve()
    engine = create_engine(settings.database_url, future=True)
    conninfo, database = _pg_connection_string(settings.database_url)

    archives = sorted((data_dir / "raw_rar").glob("*.rar"))
    reusable = find_reusable_raw_parquets(data_dir, archives)
    raw_by_name = {
        archive.name: Path(info["path"])
        for archive, info in reusable.items()
    }
    if not raw_by_name:
        print("找不到可用的原始 Parquet 備份", file=sys.stderr)
        return 1

    with engine.connect() as connection:
        snapshots = connection.execute(
            text(
                "SELECT source_archive, id, issue_month, raw_row_count "
                "FROM judgment_snapshots WHERE is_current = TRUE"
            )
        ).all()
    snapshot_by_archive = {
        str(row[0]): (int(row[1]), str(row[2]), int(row[3] or 0))
        for row in snapshots
    }
    missing_snapshots = sorted(set(raw_by_name) - set(snapshot_by_archive))
    if missing_snapshots:
        print(
            f"{len(missing_snapshots)} 個 archive 沒有 current snapshot："
            f"{missing_snapshots[:5]}",
            file=sys.stderr,
        )
        return 1

    if args.only_archive:
        selected = set(args.only_archive)
        archive_names = sorted(name for name in raw_by_name if name in selected)
    else:
        archive_names = sorted(raw_by_name)
    shard_count = max(1, int(args.shard_count))
    shard_index = int(args.shard_index) % shard_count
    if shard_count > 1:
        archive_names = archive_names[shard_index::shard_count]
    law_list = load_law_list(Path(settings.judgment_law_list).expanduser().resolve())
    started_at = datetime.now(timezone.utc)
    started = time.perf_counter()
    with engine.begin() as connection:
        if shard_count == 1:
            connection.execute(
                text(
                    "UPDATE judgment_import_runs SET status = 'failed', "
                    "error_message = 'superseded by bulk backfill' "
                    "WHERE status = 'running'"
                )
            )
        run_id = int(
            connection.execute(
                text(
                    "INSERT INTO judgment_import_runs "
                    "(status, import_mode, data_dir, law_list_path, "
                    "law_list_sha256, law_list_count, archive_count, "
                    "scanned_count, matched_count, stored_count, "
                    "failed_count, citation_count, started_at) "
                    "VALUES ('running', 'all', :data_dir, :law_path, "
                    ":law_sha, :law_count, :archives, 0, 0, 0, 0, 0, "
                    ":started) RETURNING id"
                ),
                {
                    "data_dir": str(data_dir),
                    "law_path": str(law_list.path),
                    "law_sha": law_list.sha256,
                    "law_count": len(law_list.names),
                    "archives": len(archive_names),
                    "started": started_at,
                },
            ).scalar_one()
        )

    duck = duckdb.connect()
    attach_conninfo = conninfo.replace("'", "''")
    duck.execute(
        f"ATTACH '{attach_conninfo}' AS pg (TYPE POSTGRES, SCHEMA 'public')"
    )
    stage_table = f"judgment_bulk_stage_{os.getpid()}"
    inserted_total = 0
    scanned_total = 0
    failed = 0
    archive_count = 0
    try:
        for index, name in enumerate(archive_names, 1):
            raw_path = raw_by_name[name]
            snapshot_id, issue_month, raw_row_count = snapshot_by_archive[name]
            path_sql = str(raw_path).replace("'", "''")
            stage_started = time.perf_counter()
            try:
                duck.execute(f"DROP TABLE IF EXISTS pg.{stage_table}")
                duck.execute(
                    f"""
                    CREATE TABLE pg.{stage_table} AS
                    SELECT
                        CAST(r.jid AS VARCHAR) AS jid,
                        CAST('{issue_month}' AS VARCHAR) AS issue_month,
                        CAST('051' AS VARCHAR) AS source_category,
                        CAST(r.citation_count > 0 AS BOOLEAN) AS is_financial,
                        CAST(replace(coalesce(r.jyear, ''), chr(0), '') AS VARCHAR) AS jyear,
                        CAST(replace(coalesce(r.jcase, ''), chr(0), '') AS VARCHAR) AS jcase,
                        CAST(replace(coalesce(r.jno, ''), chr(0), '') AS VARCHAR) AS jno,
                        CAST(replace(coalesce(r.jdate, ''), chr(0), '') AS VARCHAR) AS jdate,
                        CAST(replace(coalesce(r.court, ''), chr(0), '') AS VARCHAR) AS court,
                        CAST(replace(coalesce(r.court_normalized, ''), chr(0), '') AS VARCHAR) AS court_normalized,
                        CAST(replace(coalesce(r.title, ''), chr(0), '') AS VARCHAR) AS title,
                        CAST(replace(coalesce(json_extract_string(r.raw_json, '$.JFULL'), ''), chr(0), '') AS VARCHAR) AS full_text,
                        CAST(replace(coalesce(r.pdf_url, ''), chr(0), '') AS VARCHAR) AS pdf_url,
                        CAST(replace(coalesce(r.source_archive, ''), chr(0), '') AS VARCHAR) AS source_archive,
                        CAST(coalesce(r.content_hash, '') AS VARCHAR) AS content_hash,
                        CAST(CAST(to_json(r.matched_laws) AS VARCHAR) AS VARCHAR) AS matched_laws,
                        CAST(coalesce(r.matched_laws_text, '') AS VARCHAR) AS matched_laws_text,
                        CAST(coalesce(r.citations, '[]') AS VARCHAR) AS citations,
                        CAST(coalesce(r.citation_count, 0) AS INTEGER) AS citation_count,
                        CAST(coalesce(r.full_text_length, 0) AS INTEGER) AS full_text_length,
                        CAST({int(snapshot_id)} AS BIGINT) AS first_seen_snapshot_id,
                        CAST({int(snapshot_id)} AS BIGINT) AS content_first_seen_snapshot_id,
                        CAST({int(snapshot_id)} AS BIGINT) AS last_seen_snapshot_id,
                        CAST(NULL AS BIGINT) AS removed_snapshot_id,
                        CAST(r.jid <> '' AS BOOLEAN) AS is_current,
                        CAST(CURRENT_TIMESTAMP AS TIMESTAMPTZ) AS created_at,
                        CAST(CURRENT_TIMESTAMP AS TIMESTAMPTZ) AS updated_at
                    FROM read_parquet('{path_sql}') r
                    WHERE r.jid <> ''
                      AND r.citation_count = 0
                    """
                )
            except Exception as exc:  # noqa: BLE001
                failed += 1
                print(
                    f"[{index}/{len(archive_names)}] {name} staging failed: {exc}",
                    flush=True,
                )
                continue
            stage_elapsed = time.perf_counter() - stage_started
            insert_started = time.perf_counter()
            try:
                with engine.begin() as connection:
                    inserted = int(
                        connection.execute(
                            text(
                                f"""
                                WITH inserted AS (
                                    INSERT INTO judgment_documents (
                                        jid, issue_month, source_category,
                                        is_financial, jyear, jcase, jno, jdate,
                                        court, court_normalized, title, full_text,
                                        pdf_url, source_archive, content_hash,
                                        matched_laws, matched_laws_text, citations,
                                        citation_count, full_text_length,
                                        import_run_id, first_seen_snapshot_id,
                                        content_first_seen_snapshot_id,
                                        last_seen_snapshot_id, removed_snapshot_id,
                                        is_current, created_at, updated_at
                                    )
                                    SELECT
                                        jid, issue_month, '051', is_financial,
                                        jyear, jcase, jno, jdate, court,
                                        court_normalized, title, full_text,
                                        pdf_url, source_archive, content_hash,
                                        matched_laws::json, matched_laws_text,
                                        citations::json, citation_count,
                                        full_text_length, :run_id,
                                        first_seen_snapshot_id,
                                        content_first_seen_snapshot_id,
                                        last_seen_snapshot_id, removed_snapshot_id,
                                        is_current, created_at, updated_at
                                    FROM {stage_table}
                                    ON CONFLICT (jid) DO NOTHING
                                    RETURNING 1
                                )
                                SELECT count(*) FROM inserted
                                """
                            ),
                            {"run_id": run_id},
                        ).scalar_one()
                    )
            except Exception as exc:  # noqa: BLE001
                failed += 1
                print(
                    f"[{index}/{len(archive_names)}] {name} insert failed: {exc}",
                    flush=True,
                )
                continue
            insert_elapsed = time.perf_counter() - insert_started
            sync_started = time.perf_counter()
            duck.execute(f"DROP TABLE IF EXISTS pg.{stage_table}")
            sync_elapsed = time.perf_counter() - sync_started
            inserted_total += inserted
            scanned_total += raw_row_count
            archive_count += 1
            if inserted or index % 10 == 0:
                elapsed = max(0.001, time.perf_counter() - started)
                print(
                    f"[{index}/{len(archive_names)}] {name}: "
                    f"raw={raw_row_count:,} inserted={inserted:,} "
                    f"total_inserted={inserted_total:,} "
                    f"stage={stage_elapsed:.1f}s insert={insert_elapsed:.1f}s "
                    f"sync={sync_elapsed:.1f}s "
                    f"rate={inserted_total / elapsed:,.0f}/s",
                    flush=True,
                )
        with engine.begin() as connection:
            connection.execute(
                text(
                    "UPDATE judgment_snapshots SET matched_count = raw_row_count "
                    "WHERE is_current = TRUE"
                )
            )
            if not args.only_archive:
                connection.execute(
                    text(
                        "UPDATE judgment_import_runs SET status = 'success', "
                        "scanned_count = :scanned, matched_count = :matched, "
                        "stored_count = :stored, failed_count = :failed, "
                        "duration_ms = :duration, finished_at = :finished "
                        "WHERE id = :run_id"
                    ),
                    {
                        "scanned": scanned_total,
                        "matched": int(
                            connection.execute(
                                text(
                                    "SELECT count(*) FROM judgment_documents "
                                    "WHERE is_current AND source_category = '051' "
                                    "AND is_financial"
                                )
                            ).scalar_one()
                        ),
                        "stored": int(
                            connection.execute(
                                text(
                                    "SELECT count(*) FROM judgment_documents "
                                    "WHERE is_current AND source_category = '051'"
                                )
                            ).scalar_one()
                        ),
                        "failed": failed,
                        "duration": int((time.perf_counter() - started) * 1000),
                        "finished": datetime.now(timezone.utc),
                        "run_id": run_id,
                    },
                )
            else:
                connection.execute(
                    text(
                        "UPDATE judgment_import_runs SET status = 'success', "
                        "scanned_count = :scanned, stored_count = :stored, "
                        "failed_count = :failed WHERE id = :run_id"
                    ),
                    {
                        "scanned": scanned_total,
                        "stored": inserted_total,
                        "failed": failed,
                        "run_id": run_id,
                    },
                )
    finally:
        try:
            duck.execute(f"DROP TABLE IF EXISTS pg.{stage_table}")
        except Exception:
            pass
        duck.close()
        engine.dispose()
    print(
        json.dumps(
            {
                "run_id": run_id,
                "archives": archive_count,
                "inserted": inserted_total,
                "failed": failed,
                "duration_s": round(time.perf_counter() - started, 1),
            },
            ensure_ascii=False,
        ),
        flush=True,
    )
    return 0 if failed == 0 else 1


if __name__ == "__main__":
    raise SystemExit(main())
