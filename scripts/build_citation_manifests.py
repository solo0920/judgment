#!/usr/bin/env python3
"""Build sealed manifests for 016 citation re-extraction.

Produces two independent manifests under ``.run/citation-graph/manifests/`` by
default:

* ``quality_sample_v1`` — 1,000 current judgments sampled from PostgreSQL using
  the approved 015 priority strata (150/250/200/100/300), deterministic hash
  ranking, and a sealed manifest hash.
* ``demo_securities_v1`` — full-text candidate search over raw judgment Parquet
  files for 證券交易法, including judgments not imported into PostgreSQL; the
  new-import list is written alongside the manifest.

Both builders are read-only with respect to PostgreSQL. Raw candidate rows are
cached in a derived Parquet file so ``reextract_citations.py`` can parse new
raw-only candidates without modifying the source data.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import time
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional, Sequence, Tuple

import duckdb
from sqlalchemy import create_engine, select, text
from sqlalchemy.engine import Engine

from judgment.config import Settings
from judgment.judgment_citations import article_match_key
from judgment.judgment_raw_parquet import raw_judgment_files
from judgment.models import JudgmentDocument

QUALITY_PROFILE = "quality_sample_v1"
DEMO_PROFILE = "demo_securities_v1"
QUALITY_SEED = 20261229
DEMO_SEED = 20261230
QUALITY_TARGETS = [
    ("securities_law_crosscheck", 150),
    ("multi_law_or_multi_citation", 250),
    ("high_frequency_article_citation", 200),
    ("single_law_single_citation", 100),
    ("remaining_general", 300),
]
RAW_FILTER_LAW = "證券交易法"
RAW_LIKE_PATTERN = "%證券交易法%"
HIGH_FREQUENCY_TOP_N = 20


def _utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def _canonical_json(value: Any) -> str:
    return json.dumps(
        value,
        ensure_ascii=False,
        sort_keys=True,
        separators=(",", ":"),
    )


def _manifest_hash(payload: Dict[str, Any]) -> str:
    return hashlib.sha256(_canonical_json(payload).encode("utf-8")).hexdigest()


def _rank_key(seed: int, namespace: str, jid: str) -> str:
    return hashlib.sha256(f"{seed}:{namespace}:{jid}".encode("utf-8")).hexdigest()


def _decode_citations(value: Any) -> List[Dict[str, Any]]:
    if isinstance(value, list):
        return [item for item in value if isinstance(item, dict)]
    if isinstance(value, str) and value.strip():
        try:
            parsed = json.loads(value)
        except ValueError:
            return []
        if isinstance(parsed, list):
            return [item for item in parsed if isinstance(item, dict)]
    return []


def _decode_laws(value: Any) -> List[str]:
    if isinstance(value, list):
        return [str(item) for item in value if str(item)]
    if isinstance(value, str) and value.strip():
        try:
            parsed = json.loads(value)
        except ValueError:
            return []
        if isinstance(parsed, list):
            return [str(item) for item in parsed if str(item)]
    return []


def _article_key(citation: Dict[str, Any]) -> Tuple[str, str]:
    law = str(citation.get("law_name") or "")
    article = str(citation.get("article_no") or "")
    return (law, article_match_key(article) if article else "")


def select_quality_sample(
    pool_rows: Sequence[Dict[str, Any]],
    *,
    seed: int = QUALITY_SEED,
) -> Dict[str, Any]:
    """Select deterministic mutually exclusive priority strata from a pool."""

    normalized: List[Dict[str, Any]] = []
    for row in pool_rows:
        jid = str(row.get("jid") or "")
        if not jid:
            continue
        laws = _decode_laws(row.get("matched_laws"))
        citations = _decode_citations(row.get("citations"))
        try:
            citation_count = int(row.get("citation_count") or 0)
        except (TypeError, ValueError):
            citation_count = 0
        normalized.append(
            {
                "jid": jid,
                "id": row.get("id"),
                "matched_laws": laws,
                "matched_laws_text": str(row.get("matched_laws_text") or ""),
                "citations": citations,
                "citation_count": citation_count,
            }
        )
    if len(normalized) < sum(target for _, target in QUALITY_TARGETS):
        raise ValueError(
            f"quality sample pool 不足：{len(normalized)} < "
            f"{sum(target for _, target in QUALITY_TARGETS)}"
        )

    article_counts: Counter[Tuple[str, str]] = Counter()
    for row in normalized:
        for citation in row["citations"]:
            key = _article_key(citation)
            if key[0] and key[1]:
                article_counts[key] += 1
    top_articles = [
        {"law_name": key[0], "article_no": key[1], "count": count}
        for key, count in sorted(
            article_counts.items(),
            key=lambda item: (-item[1], item[0][0], item[0][1]),
        )[:HIGH_FREQUENCY_TOP_N]
    ]
    top_article_keys = {(item["law_name"], item["article_no"]) for item in top_articles}

    def has_top_article(row: Dict[str, Any]) -> bool:
        return any(_article_key(cit) in top_article_keys for cit in row["citations"])

    predicates = {
        "securities_law_crosscheck": lambda row: (
            RAW_FILTER_LAW in row["matched_laws"]
            or RAW_FILTER_LAW in row["matched_laws_text"]
        ),
        "multi_law_or_multi_citation": lambda row: (
            len(row["matched_laws"]) >= 2 or row["citation_count"] >= 3
        ),
        "high_frequency_article_citation": has_top_article,
        "single_law_single_citation": lambda row: (
            len(row["matched_laws"]) == 1 and row["citation_count"] == 1
        ),
        "remaining_general": lambda row: True,
    }

    definitions = {
        "securities_law_crosscheck": "current judgment matched_laws/matched_laws_text contains 證券交易法",
        "multi_law_or_multi_citation": "matched_laws count >= 2 OR citation_count (dedup pair count) >= 3",
        "high_frequency_article_citation": (
            f"citations include one of the top {HIGH_FREQUENCY_TOP_N} (law_name, article_match_key) "
            "frequencies computed from the deterministic sample pool"
        ),
        "single_law_single_citation": "matched_laws count == 1 AND citation_count == 1",
        "remaining_general": "any remaining current judgment from the deterministic sample pool",
    }

    selected: List[Dict[str, Any]] = []
    used: set[str] = set()
    layer_summaries: List[Dict[str, Any]] = []
    layer_counts: Dict[str, int] = {}
    for priority, (name, target) in enumerate(QUALITY_TARGETS, start=1):
        predicate = predicates[name]
        available = [
            row
            for row in normalized
            if row["jid"] not in used and predicate(row)
        ]
        available_count = len(available)
        ranked = sorted(
            available,
            key=lambda row: _rank_key(seed, name, row["jid"]),
        )
        chosen = ranked[:target]
        fallback_count = 0
        if len(chosen) < target:
            remaining = [
                row
                for row in normalized
                if row["jid"] not in used
                and row["jid"] not in {entry["jid"] for entry in chosen}
            ]
            remaining.sort(
                key=lambda row: _rank_key(seed, f"{name}:fallback", row["jid"])
            )
            fill = remaining[: target - len(chosen)]
            chosen.extend(fill)
            fallback_count = len(fill)
        for row in chosen:
            used.add(row["jid"])
            selected.append(
                {
                    "jid": row["jid"],
                    "id": row["id"],
                    "layer": name,
                    "citation_count": row["citation_count"],
                    "matched_laws": row["matched_laws"],
                }
            )
        layer_counts[name] = len(chosen)
        layer_summaries.append(
            {
                "priority": priority,
                "name": name,
                "target": target,
                "selected": len(chosen),
                "available_before_selection": available_count,
                "fallback_filled": fallback_count,
                "definition": definitions[name],
            }
        )

    total_target = sum(target for _, target in QUALITY_TARGETS)
    if len(selected) != total_target:
        raise ValueError(f"quality sample 數量錯誤：{len(selected)} != {total_target}")
    if len({item["jid"] for item in selected}) != len(selected):
        raise ValueError("quality sample 出現重複 jid")
    return {
        "judgments": selected,
        "layers": layer_summaries,
        "layer_counts": layer_counts,
        "top_articles": top_articles,
        "seed": seed,
    }


def _read_quality_pool(engine: Engine, *, seed: int) -> Tuple[List[Dict[str, Any]], str, str]:
    sql = (
        "SELECT id, jid, matched_laws, matched_laws_text, citation_count, citations "
        "FROM judgment_documents TABLESAMPLE SYSTEM (1) "
        f"REPEATABLE ({int(seed)}) WHERE is_current = true"
    )
    started_at = _utc_now_iso()
    started = time.perf_counter()
    connection = engine.connect()
    try:
        try:
            connection.execute(text("SET TRANSACTION READ ONLY"))
        except Exception:
            # Non-PostgreSQL test engines do not implement this session setting.
            pass
        rows = [dict(row) for row in connection.execute(text(sql)).mappings().all()]
    finally:
        connection.close()
    elapsed = time.perf_counter() - started
    return rows, sql, f"{started_at}|{elapsed:.6f}|{len(rows)}"


def build_quality_manifest(
    output_path: Path,
    *,
    engine: Engine,
    seed: int = QUALITY_SEED,
) -> Dict[str, Any]:
    created_at = _utc_now_iso()
    pool_rows, sql, _pool_meta = _read_quality_pool(engine, seed=seed)
    started = time.perf_counter()
    selection = select_quality_sample(pool_rows, seed=seed)
    elapsed = time.perf_counter() - started
    manifest: Dict[str, Any] = {
        "manifest_version": 1,
        "kind": "citation_graph_quality_sample_sealed",
        "profile": QUALITY_PROFILE,
        "created_at": created_at,
        "snapshot_at": created_at,
        "source": "PostgreSQL judgment_documents (is_current=true, read-only)",
        "seed": seed,
        "sampling_fraction_percent": 1,
        "sampling_sql": sql,
        "pool_count": len(pool_rows),
        "selection_elapsed_seconds": round(elapsed, 3),
        "selection_method": (
            "TABLESAMPLE SYSTEM (1) REPEATABLE(seed); deterministic SHA-256 ranking "
            "within mutually exclusive priority strata; fallback from remaining pool if a stratum is short"
        ),
        "sql_rules": [
            sql,
            "layer 1: matched_laws/matched_laws_text contains 證券交易法",
            "layer 2: matched_laws array length >= 2 OR citation_count >= 3",
            "layer 3: citations include one of the top-20 (law_name, article_match_key) frequencies in the sample pool",
            "layer 4: matched_laws array length == 1 AND citation_count == 1",
            "layer 5: remaining eligible current judgments",
        ],
        "priority": [name for name, _ in QUALITY_TARGETS],
        "layers": selection["layers"],
        "layer_counts": selection["layer_counts"],
        "high_frequency_articles": selection["top_articles"],
        "total": len(selection["judgments"]),
        "judgments": selection["judgments"],
        "status": "sealed_for_015",
    }
    hash_payload = {
        "profile": QUALITY_PROFILE,
        "seed": seed,
        "layer_counts": manifest["layer_counts"],
        "layers": [
            {
                "name": item["name"],
                "target": item["target"],
                "selected": item["selected"],
            }
            for item in manifest["layers"]
        ],
        "high_frequency_articles": manifest["high_frequency_articles"],
        "judgments": [
            {
                "jid": item["jid"],
                "layer": item["layer"],
            }
            for item in manifest["judgments"]
        ],
    }
    manifest["manifest_hash"] = _manifest_hash(hash_payload)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    return manifest


def _existing_current_jids(engine: Engine, jids: Sequence[str]) -> set[str]:
    existing: set[str] = set()
    connection = engine.connect()
    try:
        for offset in range(0, len(jids), 5000):
            chunk = list(jids[offset : offset + 5000])
            if not chunk:
                continue
            statement = select(JudgmentDocument.jid).where(
                JudgmentDocument.is_current.is_(True),
                JudgmentDocument.jid.in_(chunk),
            )
            existing.update(str(row[0]) for row in connection.execute(statement))
    finally:
        connection.close()
    return existing


def build_demo_manifest(
    output_path: Path,
    *,
    raw_root: Path,
    engine: Engine,
    data_dir: Optional[Path] = None,
    seed: int = DEMO_SEED,
    cache_path: Optional[Path] = None,
) -> Dict[str, Any]:
    """Search raw Parquet full text for 證券交易法 candidates (read-only)."""

    raw_root = Path(raw_root).expanduser().resolve()
    if data_dir is not None:
        raw_files = sorted(
            str(path.resolve())
            for path in raw_judgment_files(Path(data_dir).expanduser().resolve())
        )
    else:
        raw_files = sorted(str(path.resolve()) for path in raw_root.rglob("raw.parquet"))
    if not raw_files:
        raise ValueError(f"找不到 raw.parquet：{raw_root}")
    cache = cache_path or output_path.with_suffix(".candidates.parquet")
    cache.parent.mkdir(parents=True, exist_ok=True)
    temporary_cache = cache.with_name(f".{cache.name}.tmp")
    if temporary_cache.exists():
        temporary_cache.unlink()
    scan_started = time.perf_counter()
    connection = duckdb.connect()
    try:
        connection.execute("PRAGMA threads=4")
        connection.execute("PRAGMA preserve_insertion_order=false")
        query = f"""
            COPY (
                SELECT * EXCLUDE (rn)
                FROM (
                    SELECT
                        filename AS raw_file,
                        entry_index,
                        jid,
                        source_archive,
                        coalesce(
                            json_extract_string(raw_json, '$.JFULL'), ''
                        ) AS full_text,
                        sha256(
                            coalesce(
                                json_extract_string(raw_json, '$.JFULL'), ''
                            )
                        ) AS content_hash,
                        row_number() OVER (
                            PARTITION BY jid
                            ORDER BY filename DESC, entry_index DESC
                        ) AS rn
                    FROM read_parquet(?, union_by_name=true, filename=true)
                    WHERE raw_json LIKE ? AND jid IS NOT NULL AND jid <> ''
                )
                WHERE rn = 1
            ) TO '{str(temporary_cache).replace("'", "''")}'
            (FORMAT PARQUET, COMPRESSION ZSTD)
        """
        connection.execute(query, [raw_files, RAW_LIKE_PATTERN])
        rows = connection.execute(
            """
            SELECT jid, raw_file, entry_index, source_archive, content_hash,
                   full_text, length(full_text) AS full_text_length
            FROM read_parquet(?)
            ORDER BY jid
            """,
            [str(temporary_cache)],
        ).fetchall()
    finally:
        connection.close()
    temporary_cache.replace(cache)
    elapsed = time.perf_counter() - scan_started

    candidates: List[Dict[str, Any]] = []
    for row in rows:
        jid, raw_file, entry_index, source_archive, content_hash, full_text, length = row
        raw_rel = ""
        try:
            raw_rel = str(Path(str(raw_file)).resolve().relative_to(raw_root))
        except (OSError, ValueError):
            raw_rel = str(raw_file)
        candidates.append(
            {
                "jid": str(jid),
                "raw_file": raw_rel,
                "entry_index": int(entry_index or 0),
                "source_archive": str(source_archive or ""),
                "content_hash": str(content_hash or hashlib.sha256(str(full_text or "").encode("utf-8")).hexdigest()),
                "full_text_length": int(length or 0),
                "_full_text": str(full_text or ""),
            }
        )
    if not candidates:
        raise ValueError("raw 候選搜尋沒有結果")

    existing = _existing_current_jids(engine, [item["jid"] for item in candidates])
    new_jids = sorted(item["jid"] for item in candidates if item["jid"] not in existing)
    judgments: List[Dict[str, Any]] = []
    for item in candidates:
        record = {key: value for key, value in item.items() if key != "_full_text"}
        record["in_postgres_current"] = item["jid"] in existing
        judgments.append(record)
    judgments.sort(
        key=lambda item: _rank_key(seed, "demo", item["jid"])
    )

    new_import_path = output_path.with_suffix(".new-import.jsonl")
    new_records = sorted(
        (item for item in judgments if not item["in_postgres_current"]),
        key=lambda item: item["jid"],
    )
    new_import_path.write_text(
        "".join(json.dumps(item, ensure_ascii=False, sort_keys=True) + "\n" for item in new_records),
        encoding="utf-8",
    )

    created_at = _utc_now_iso()
    manifest: Dict[str, Any] = {
        "manifest_version": 1,
        "kind": "citation_graph_demo_securities_sealed",
        "profile": DEMO_PROFILE,
        "created_at": created_at,
        "snapshot_at": created_at,
        "source": "raw judgment Parquet full-text search (read-only)",
        "raw_root": str(raw_root),
        "raw_file_count": len(raw_files),
        "seed": seed,
        "query": {
            "engine": f"duckdb {duckdb.__version__}",
            "sql": (
                "SELECT filename, entry_index, jid, source_archive, "
                "json_extract_string(raw_json, '$.JFULL') AS full_text, "
                "sha256(full_text) AS content_hash "
                "FROM read_parquet(raw_files, union_by_name=true, filename=true) "
                f"WHERE raw_json LIKE '{RAW_LIKE_PATTERN}' AND jid IS NOT NULL AND jid <> '' "
                "QUALIFY row_number() OVER (PARTITION BY jid ORDER BY filename DESC, entry_index DESC) = 1"
            ),
            "filter": f"raw_json LIKE '{RAW_LIKE_PATTERN}' (full-text candidate match for {RAW_FILTER_LAW})",
            "dedupe": "one row per jid: ORDER BY filename DESC, entry_index DESC",
            "elapsed_seconds": round(elapsed, 3),
            "raw_file_count": len(raw_files),
        },
        "candidate_count": len(judgments),
        "existing_in_postgres_current_count": len(judgments) - len(new_jids),
        "new_not_in_postgres_count": len(new_jids),
        "new_import_jids": new_jids,
        "new_import_list_path": str(new_import_path),
        "candidate_cache_path": str(cache),
        "priority": ["raw fully searched", "candidate jids include all raw matches (no PostgreSQL-only prefilter)"],
        "total": len(judgments),
        "judgments": judgments,
        "status": "sealed_for_015",
    }
    manifest["manifest_hash"] = _manifest_hash(
        {
            "profile": DEMO_PROFILE,
            "seed": seed,
            "raw_file_count": len(raw_files),
            "filter": manifest["query"]["filter"],
            "judgments": [
                {
                    "jid": item["jid"],
                    "content_hash": item["content_hash"],
                    "raw_file": item["raw_file"],
                    "entry_index": item["entry_index"],
                }
                for item in judgments
            ],
        }
    )
    output_path.write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    return manifest


def main(argv: Optional[Sequence[str]] = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--output-dir",
        type=Path,
        default=Path(".run/citation-graph/manifests"),
    )
    parser.add_argument(
        "--data-dir",
        type=Path,
        default=None,
        help="JUDGMENT_DATA_DIR root (defaults to Settings.judgment_data_dir)",
    )
    parser.add_argument(
        "--raw-root",
        type=Path,
        default=Path("data/judgments/parquet/raw_judgments"),
    )
    parser.add_argument("--quality-seed", type=int, default=QUALITY_SEED)
    parser.add_argument("--demo-seed", type=int, default=DEMO_SEED)
    parser.add_argument(
        "--only",
        choices=["quality", "demo", "both"],
        default="both",
    )
    args = parser.parse_args(argv)
    settings = Settings.from_env()
    output_dir = args.output_dir.expanduser()
    output_dir.mkdir(parents=True, exist_ok=True)
    engine = create_engine(settings.database_url, future=True)
    result: Dict[str, Any] = {}
    try:
        if args.only in {"quality", "both"}:
            quality_path = output_dir / f"{QUALITY_PROFILE}.json"
            quality = build_quality_manifest(
                quality_path,
                engine=engine,
                seed=args.quality_seed,
            )
            result["quality_sample_v1"] = {
                "path": str(quality_path),
                "total": quality["total"],
                "layer_counts": quality["layer_counts"],
                "manifest_hash": quality["manifest_hash"],
            }
        if args.only in {"demo", "both"}:
            demo_path = output_dir / f"{DEMO_PROFILE}.json"
            demo = build_demo_manifest(
                demo_path,
                raw_root=args.raw_root,
                data_dir=args.data_dir or settings.judgment_data_dir,
                engine=engine,
                seed=args.demo_seed,
            )
            result["demo_securities_v1"] = {
                "path": str(demo_path),
                "total": demo["total"],
                "existing_in_postgres_current_count": demo[
                    "existing_in_postgres_current_count"
                ],
                "new_not_in_postgres_count": demo["new_not_in_postgres_count"],
                "elapsed_seconds": demo["query"]["elapsed_seconds"],
                "manifest_hash": demo["manifest_hash"],
            }
    finally:
        engine.dispose()
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
