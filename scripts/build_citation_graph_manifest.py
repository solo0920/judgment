#!/usr/bin/env python3
"""Validate sealed 016 samples and build 015 graph import manifests.

The 016 feature seals the sampling manifests; 015 must not re-sample the
quality cohort.  This script verifies those sealed manifests against a
read-only PostgreSQL snapshot and writes graph-import manifests that stay
strictly within current PostgreSQL rows (raw-only 016 candidates are listed
separately and excluded from the PostgreSQL-backed graph scope).
"""

from __future__ import annotations

import argparse
import hashlib
import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional, Sequence

from sqlalchemy import create_engine, select, text

from judgment.config import Settings
from judgment.models import JudgmentDocument

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_SEALED_DIR = ROOT / ".run" / "citation-graph" / "manifests"
DEFAULT_OUTPUT_DIR = ROOT / ".run" / "citation-graph" / "graph-manifests"
QUALITY_LAYERS = {
    "securities_law_crosscheck": 150,
    "multi_law_or_multi_citation": 250,
    "high_frequency_article_citation": 200,
    "single_law_single_citation": 100,
    "remaining_general": 300,
}


def _sha256_file(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def _manifest_jids(manifest: Dict[str, Any]) -> List[str]:
    result: List[str] = []
    seen = set()
    for entry in manifest.get("judgments") or []:
        jid = str(entry.get("jid") if isinstance(entry, dict) else entry).strip()
        if not jid or jid in seen:
            continue
        seen.add(jid)
        result.append(jid)
    return result


def _current_jids(engine, jids: Sequence[str]) -> set[str]:
    existing: set[str] = set()
    with engine.connect() as connection:
        for offset in range(0, len(jids), 5000):
            chunk = list(jids[offset : offset + 5000])
            if not chunk:
                continue
            rows = connection.execute(
                select(JudgmentDocument.jid).where(
                    JudgmentDocument.is_current.is_(True),
                    JudgmentDocument.jid.in_(chunk),
                )
            )
            existing.update(str(row[0]) for row in rows)
    return existing


def verify_quality_manifest(
    sealed_manifest: Path,
    *,
    engine,
    output_path: Path,
) -> Dict[str, Any]:
    manifest = json.loads(sealed_manifest.read_text(encoding="utf-8"))
    jids = _manifest_jids(manifest)
    if len(jids) != 1000:
        raise SystemExit(f"quality manifest 必須 1,000 筆，實際 {len(jids)}")
    layer_counts = manifest.get("layer_counts") or {}
    if layer_counts != QUALITY_LAYERS:
        raise SystemExit(f"quality manifest layer_counts 不符：{layer_counts}")
    existing = _current_jids(engine, jids)
    if len(existing) != len(jids):
        missing = len(jids) - len(existing)
        raise SystemExit(f"quality manifest 有 {missing} 筆不在現行 PostgreSQL")
    with engine.connect() as connection:
        connection.execute(text("SET TRANSACTION READ ONLY"))
        total_current = int(
            connection.execute(
                text("SELECT count(*) FROM judgment_documents WHERE is_current=true")
            ).scalar_one()
        )
    graph_manifest = {
        "manifest_version": 1,
        "kind": "citation_graph_import_manifest",
        "profile": "quality_sample_v1",
        "created_at": datetime.now(timezone.utc).isoformat(),
        "source_manifest": str(sealed_manifest),
        "source_manifest_sha256": _sha256_file(sealed_manifest),
        "manifest_hash": manifest.get("manifest_hash", ""),
        "seed": manifest.get("seed"),
        "total": len(jids),
        "layer_counts": layer_counts,
        "priority": manifest.get("priority") or [],
        "sql_checked_counts": {
            "current_judgments": total_current,
            "manifest_rows_current": len(existing),
        },
        "backfill_rule": "sealed 016 quality manifest used as-is; no re-sampling",
        "zero_citation_stratum_present": False,
        "status": "sealed_for_015",
        "judgments": [{"jid": jid} for jid in jids],
    }
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(
        json.dumps(graph_manifest, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    return graph_manifest


def build_demo_graph_manifest(
    sealed_manifest: Path,
    *,
    engine,
    output_path: Path,
) -> Dict[str, Any]:
    manifest = json.loads(sealed_manifest.read_text(encoding="utf-8"))
    entries = manifest.get("judgments") or []
    all_jids = _manifest_jids(manifest)
    existing = _current_jids(engine, all_jids)
    current_entries = [
        {
            "jid": str(entry.get("jid") if isinstance(entry, dict) else entry),
            "in_postgres_current": True,
        }
        for entry in entries
        if str(entry.get("jid") if isinstance(entry, dict) else entry) in existing
    ]
    raw_only = [jid for jid in all_jids if jid not in existing]
    if not current_entries:
        raise SystemExit("demo_securities_v1 在現行 PostgreSQL 找不到任何候選判決")
    graph_manifest = {
        "manifest_version": 1,
        "kind": "citation_graph_import_manifest",
        "profile": "demo_securities_v1",
        "created_at": datetime.now(timezone.utc).isoformat(),
        "source_manifest": str(sealed_manifest),
        "source_manifest_sha256": _sha256_file(sealed_manifest),
        "manifest_hash": manifest.get("manifest_hash", ""),
        "seed": manifest.get("seed"),
        "scope_note": (
            "Securities-law raw full-text candidates that exist as current "
            "PostgreSQL rows; raw-only 016 candidates are listed separately "
            "and are not imported into PostgreSQL by 015."
        ),
        "total": len(current_entries),
        "raw_only_candidate_count": len(raw_only),
        "raw_only_jids": raw_only,
        "sql_checked_counts": {
            "source_manifest_total": len(all_jids),
            "graph_manifest_current_rows": len(current_entries),
            "raw_only_excluded": len(raw_only),
        },
        "status": "sealed_for_015",
        "judgments": current_entries,
    }
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(
        json.dumps(graph_manifest, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    raw_only_path = output_path.with_suffix(".raw-only.jsonl")
    raw_only_path.write_text(
        "".join(json.dumps({"jid": jid}, ensure_ascii=False) + "\n" for jid in raw_only),
        encoding="utf-8",
    )
    return graph_manifest


def main(argv: Optional[Sequence[str]] = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--sealed-dir", type=Path, default=DEFAULT_SEALED_DIR)
    parser.add_argument("--output-dir", type=Path, default=DEFAULT_OUTPUT_DIR)
    args = parser.parse_args(argv)
    settings = Settings.from_env()
    engine = create_engine(settings.database_url, future=True)
    try:
        quality_path = args.output_dir / "quality_sample_v1.json"
        demo_path = args.output_dir / "demo_securities_v1.json"
        quality = verify_quality_manifest(
            args.sealed_dir / "quality_sample_v1.json",
            engine=engine,
            output_path=quality_path,
        )
        demo = build_demo_graph_manifest(
            args.sealed_dir / "demo_securities_v1.json",
            engine=engine,
            output_path=demo_path,
        )
    finally:
        engine.dispose()
    print(
        json.dumps(
            {
                "quality_sample_v1": {
                    "path": str(quality_path),
                    "total": quality["total"],
                    "layer_counts": quality["layer_counts"],
                },
                "demo_securities_v1": {
                    "path": str(demo_path),
                    "total": demo["total"],
                    "raw_only_excluded": demo["raw_only_candidate_count"],
                },
            },
            ensure_ascii=False,
            indent=2,
        )
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
