#!/usr/bin/env python3
"""Re-extract judgment citations by sealed manifest (dry-run/apply/rollback).

The default mode is read-only dry-run.  ``--apply`` updates only the four
citation-derived columns (``citations``, ``matched_laws``,
``matched_laws_text``, ``citation_count``) for manifest jids that are current
in PostgreSQL.  It never modifies ``full_text``, ``content_hash``, history
tables, or rows outside the manifest.  Production apply is additionally gated
behind an explicit ``--allow-production`` flag (T016b).
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
import time
import unicodedata
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, Iterator, List, Optional, Sequence, Set, Tuple

import duckdb
from sqlalchemy import create_engine, select, update
from sqlalchemy.engine import Engine

_SCRIPT_DIR = Path(__file__).resolve().parent
if str(_SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(_SCRIPT_DIR))

from audit_citation_parser import _parse_targets  # noqa: E402

from judgment.config import Settings  # noqa: E402
from judgment.judgment_import import (  # noqa: E402
    build_citation_pattern,
    extract_citations,
    load_law_list,
)
from judgment.judgment_index import build_index_text  # noqa: E402
from judgment.models import JudgmentDocument  # noqa: E402

SCOPES = ("quality_sample_v1", "demo_securities_v1")
CITATION_PARSER_VERSION = "016-citation-parser-v1"
PROFILE_SCOPE = {
    "quality_sample_v1": "quality_sample_v1",
    "demo_securities_v1": "demo_securities_v1",
}
BATCH_SIZE = 500
PATTERN_CATEGORIES = (
    "X之N條",
    "X-N條",
    "相鄰並列",
    "跨項款並列",
    "篇內簡稱",
    "同法",
    "其他/標準",
)


def _utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def _canonical_json(value: Any) -> str:
    return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":"))


def _json_load(value: Any, default: Any) -> Any:
    if value is None:
        return default
    if isinstance(value, (list, dict)):
        return value
    if isinstance(value, str) and value.strip():
        try:
            return json.loads(value)
        except ValueError:
            return default
    return default


def _citations_list(value: Any) -> List[Dict[str, Any]]:
    parsed = _json_load(value, [])
    if not isinstance(parsed, list):
        return []
    return [dict(item) for item in parsed if isinstance(item, dict)]


def _matched_laws_list(value: Any) -> List[str]:
    parsed = _json_load(value, [])
    if not isinstance(parsed, list):
        return []
    return [str(item) for item in parsed if str(item)]


def citations_hash(citations: Sequence[Dict[str, Any]]) -> str:
    """SHA-256 over canonical sorted (law_name, article_no, text) citations."""

    canonical = sorted(
        (
            str(item.get("law_name") or ""),
            str(item.get("article_no") or ""),
            str(item.get("text") or ""),
        )
        for item in citations
        if isinstance(item, dict)
    )
    return hashlib.sha256(_canonical_json(canonical).encode("utf-8")).hexdigest()


def parser_version() -> str:
    return CITATION_PARSER_VERSION


def _normalize_for_audit(value: str) -> str:
    return re.sub(r"\s+", "", unicodedata.normalize("NFKC", value or ""))


def _match_fields(
    full_text: str,
    pattern: re.Pattern[str],
    law_names: Sequence[str],
) -> Dict[str, Any]:
    result = extract_citations(full_text, pattern, law_names=law_names)
    citations = [dict(item) for item in result.citations]
    matched_laws = list(result.matched_laws)
    return {
        "citations": citations,
        "matched_laws": matched_laws,
        "matched_laws_text": "\n" + "\n".join(matched_laws) + "\n",
        "citation_count": len(citations),
    }


def _load_manifest(manifest_path: Path, scope: str) -> Dict[str, Any]:
    if not manifest_path.is_file():
        raise FileNotFoundError(f"找不到 manifest：{manifest_path}")
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    profile = str(manifest.get("profile") or "")
    expected = PROFILE_SCOPE.get(scope, scope)
    if profile and profile != expected:
        raise ValueError(
            f"manifest profile 不符：scope={scope}, manifest={profile}"
        )
    if not isinstance(manifest.get("judgments"), list):
        raise ValueError("manifest 缺少 judgments")
    return manifest


def _manifest_jids(manifest: Dict[str, Any]) -> List[str]:
    result: List[str] = []
    seen: Set[str] = set()
    for entry in manifest.get("judgments") or []:
        if isinstance(entry, str):
            jid = entry
        elif isinstance(entry, dict):
            jid = str(entry.get("jid") or "")
        else:
            jid = ""
        if not jid or jid in seen:
            continue
        seen.add(jid)
        result.append(jid)
    return result


def _chunks(values: Sequence[str], size: int = BATCH_SIZE) -> Iterator[List[str]]:
    for index in range(0, len(values), size):
        yield list(values[index : index + size])


def _db_row_fields(row: Dict[str, Any]) -> Dict[str, Any]:
    return {
        "jid": str(row.get("jid") or ""),
        "full_text": str(row.get("full_text") or ""),
        "citations": _citations_list(row.get("citations")),
        "matched_laws": _matched_laws_list(row.get("matched_laws")),
        "matched_laws_text": str(row.get("matched_laws_text") or ""),
        "citation_count": int(row.get("citation_count") or 0),
        "is_current": bool(row.get("is_current")),
        "court": str(row.get("court") or ""),
        "court_normalized": str(row.get("court_normalized") or ""),
        "title": str(row.get("title") or ""),
        "jdate": str(row.get("jdate") or ""),
        "content_hash": str(row.get("content_hash") or ""),
        "source_archive": str(row.get("source_archive") or ""),
        "pdf_url": str(row.get("pdf_url") or ""),
        "full_text_length": int(row.get("full_text_length") or 0),
    }


def _fetch_db_rows(engine: Engine, jids: Sequence[str]) -> Dict[str, Dict[str, Any]]:
    result: Dict[str, Dict[str, Any]] = {}
    if not jids:
        return result
    columns = [
        JudgmentDocument.jid,
        JudgmentDocument.full_text,
        JudgmentDocument.citations,
        JudgmentDocument.matched_laws,
        JudgmentDocument.matched_laws_text,
        JudgmentDocument.citation_count,
        JudgmentDocument.is_current,
        JudgmentDocument.court,
        JudgmentDocument.court_normalized,
        JudgmentDocument.title,
        JudgmentDocument.jdate,
        JudgmentDocument.content_hash,
        JudgmentDocument.source_archive,
        JudgmentDocument.pdf_url,
        JudgmentDocument.full_text_length,
    ]
    connection = engine.connect()
    try:
        for chunk in _chunks(list(jids)):
            rows = connection.execute(
                select(*columns).where(JudgmentDocument.jid.in_(chunk))
            ).mappings().all()
            for row in rows:
                fields = _db_row_fields(dict(row))
                result[fields["jid"]] = fields
    finally:
        connection.close()
    return result


def _load_raw_cache_rows(
    cache_path: Optional[Path],
    jids: Sequence[str],
) -> Dict[str, Dict[str, Any]]:
    if not cache_path or not Path(cache_path).is_file() or not jids:
        return {}
    cache = Path(cache_path)
    connection = duckdb.connect()
    try:
        connection.execute("CREATE TEMP TABLE needed(jid VARCHAR)")
        connection.executemany(
            "INSERT INTO needed VALUES (?)",
            [(jid,) for jid in jids],
        )
        rows = connection.execute(
            """
            SELECT p.jid, p.full_text, p.raw_file, p.entry_index,
                   p.source_archive, p.content_hash, length(p.full_text)
            FROM read_parquet(?) p
            JOIN needed n USING (jid)
            """,
            [str(cache)],
        ).fetchall()
    finally:
        connection.close()
    result: Dict[str, Dict[str, Any]] = {}
    for row in rows:
        jid, full_text, raw_file, entry_index, source_archive, content_hash, length = row
        text_value = str(full_text or "")
        result[str(jid)] = {
            "jid": str(jid),
            "full_text": text_value,
            "raw_file": str(raw_file or ""),
            "entry_index": int(entry_index or 0),
            "source_archive": str(source_archive or ""),
            "content_hash": str(
                content_hash
                or hashlib.sha256(text_value.encode("utf-8")).hexdigest()
            ),
            "full_text_length": int(length or len(text_value)),
        }
    return result


def _pattern_for_full_text(
    normalized: str,
    added_keys: Sequence[Tuple[str, str]],
    law_names: Sequence[str],
) -> Dict[Tuple[str, str], Set[str]]:
    if not added_keys:
        return {}
    targets = _parse_targets(normalized, law_names)
    key_categories: Dict[Tuple[str, str], Set[str]] = defaultdict(set)
    for category, items in targets.items():
        for item in items:
            key = item.get("key")
            if isinstance(key, tuple) and len(key) == 2:
                key_categories[(str(key[0]), str(key[1]))].add(category)
    return {
        key: key_categories.get(key, {"其他/標準"})
        for key in added_keys
    }


def _index_impact(
    *,
    row: Dict[str, Any],
    before: Dict[str, Any],
    after: Dict[str, Any],
) -> Optional[Dict[str, Any]]:
    full_text = row["full_text"]
    court = row.get("court_normalized") or row.get("court") or ""
    before_text = build_index_text(
        court=court,
        title=row.get("title", ""),
        jdate=row.get("jdate", ""),
        matched_laws=before["matched_laws"],
        full_text=full_text,
    )
    after_text = build_index_text(
        court=court,
        title=row.get("title", ""),
        jdate=row.get("jdate", ""),
        matched_laws=after["matched_laws"],
        full_text=full_text,
    )
    matched_laws_changed = before["matched_laws"] != after["matched_laws"]
    citation_count_changed = before["citation_count"] != after["citation_count"]
    embedding_text_changed = before_text != after_text
    payload_changed = matched_laws_changed or citation_count_changed
    if not (
        matched_laws_changed
        or citation_count_changed
        or embedding_text_changed
        or payload_changed
    ):
        return None
    return {
        "jid": row["jid"],
        "matched_laws_changed": matched_laws_changed,
        "citation_count_changed": citation_count_changed,
        "embedding_text_changed": embedding_text_changed,
        "payload_changed": payload_changed,
        "before_matched_laws": before["matched_laws"],
        "after_matched_laws": after["matched_laws"],
        "before_citation_count": before["citation_count"],
        "after_citation_count": after["citation_count"],
    }


def _changed_fields(before: Dict[str, Any], after: Dict[str, Any]) -> List[str]:
    changed: List[str] = []
    for key in ("citations", "matched_laws", "matched_laws_text", "citation_count"):
        if before.get(key) != after.get(key):
            changed.append(key)
    return changed


def _assert_safe_apply_url(database_url: str, *, allow_production: bool) -> bool:
    """Reject production apply unless explicitly approved with a flag.

    Returns True when the URL matches the configured production DATABASE_URL.
    """

    configured = Settings.from_env().database_url
    if database_url == configured:
        if not allow_production:
            raise PermissionError(
                "拒絕直接對正式 PostgreSQL 執行 apply；T016b 需人工核准後傳入 --allow-production。"
            )
        return True
    return False


def _default_report_dir(scope: str, mode: str) -> Path:
    stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    return Path(".run/citation-graph/reextract") / f"{scope}-{mode}-{stamp}"


def _write_json(path: Path, payload: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(
        json.dumps(payload, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )


def _write_report_markdown(path: Path, report: Dict[str, Any]) -> None:
    summary = report["summary"]
    lines = [
        f"# Citation Re-extraction Report ({report['mode']})",
        "",
        f"- Scope: `{report['scope']}`",
        f"- Manifest: `{report['manifest']}`",
        f"- Parser version: `{report['parser_version']}`",
        f"- Generated at: {report['generated_at']}",
        f"- Manifest judgments: {summary['manifest_count']}",
        f"- Existing current rows processed: {summary['existing_processed']}",
        f"- New raw-only candidates: {summary['new_import_count']}",
        f"- Missing rows: {summary['missing_count']}",
        f"- Skipped non-current rows: {summary['not_current_count']}",
        f"- Parse errors: {summary['parse_error_count']}",
        f"- Changed judgments: {summary['changed_count']}",
        f"- Updated rows: {summary['updated_count']}",
        f"- Unchanged rows: {summary['unchanged_count']}",
        "",
        "## Citation changes",
        "",
        f"- Citation pairs before: {summary['citation_pairs_before']}",
        f"- Citation pairs after: {summary['citation_pairs_after']}",
        f"- Added pairs: {summary['added_pairs']}",
        f"- Removed pairs: {summary['removed_pairs']}",
        f"- matched_laws changed judgments: {summary['matched_laws_changed_count']}",
        f"- citation_count changed judgments: {summary['citation_count_changed_count']}",
        f"- Qdrant index-impact judgments: {summary['index_impact_count']}",
        "",
        "## Pattern increments (added citation keys)",
        "",
        "| Pattern | Added keys |",
        "|---|---:|",
    ]
    for category in PATTERN_CATEGORIES:
        lines.append(
            f"| {category} | {int(report['pattern_increments'].get(category, 0))} |"
        )
    lines.extend(
        [
            "",
            "## Outputs",
            "",
            f"- Changes JSONL: `{report['outputs'].get('changes_jsonl', '')}`",
            f"- Handoff JSONL: `{report['outputs'].get('handoff_jsonl', '')}`",
            f"- Index impact: `{report['outputs'].get('index_impact_json', '')}`",
            f"- Backup: `{report['outputs'].get('backup_jsonl', '') or '（dry-run 無備份）'}`",
        ]
    )
    if report.get("approval_notes"):
        lines.extend(["", "## Approval notes", "", report["approval_notes"]])
    path.write_text("\n".join(lines) + "\n", encoding="utf-8")


def reextract_citations(
    *,
    scope: str,
    manifest_path: Path,
    mode: str = "dry-run",
    report_dir: Optional[Path] = None,
    backup_dir: Optional[Path] = None,
    engine: Optional[Engine] = None,
    database_url: Optional[str] = None,
    law_list_path: Optional[Path] = None,
    allow_production: bool = False,
    raw_cache_path: Optional[Path] = None,
) -> Dict[str, Any]:
    if scope not in SCOPES:
        raise ValueError(f"不支援 scope：{scope}")
    if mode not in {"dry-run", "apply"}:
        raise ValueError(f"不支援 mode：{mode}")
    manifest_path = Path(manifest_path)
    manifest = _load_manifest(manifest_path, scope)
    jids = _manifest_jids(manifest)
    settings = Settings.from_env()
    url = database_url or (engine.url.render_as_string(hide_password=False) if engine is not None else settings.database_url)
    is_production = False
    if mode == "apply":
        is_production = _assert_safe_apply_url(url, allow_production=allow_production)
    owns_engine = engine is None
    active_engine = engine or create_engine(url, future=True)
    report_dir = Path(report_dir) if report_dir else _default_report_dir(scope, mode)
    report_dir.mkdir(parents=True, exist_ok=True)
    changes_path = report_dir / "changes.jsonl"
    handoff_path = report_dir / "handoff.jsonl"
    index_impact_path = report_dir / "index-impact.json"
    index_impact_jsonl_path = report_dir / "index-impact.jsonl"
    new_preview_path = report_dir / "new-import-preview.jsonl"
    backup_path: Optional[Path] = None
    backup_handle = None
    if mode == "apply":
        backup_root = Path(backup_dir) if backup_dir else report_dir
        backup_root.mkdir(parents=True, exist_ok=True)
        backup_path = backup_root / "backup.jsonl"
        backup_handle = backup_path.open("w", encoding="utf-8")

    law_list = load_law_list(law_list_path or settings.judgment_law_list)
    pattern = build_citation_pattern(law_list)
    law_names = tuple(law_list.names)
    manifest_new = {
        str(item) for item in (manifest.get("new_import_jids") or []) if str(item)
    }
    raw_cache = raw_cache_path or (
        Path(manifest["candidate_cache_path"])
        if manifest.get("candidate_cache_path")
        else None
    )
    preload_new_jids = sorted(
        {
            jid
            for jid in jids
            if jid in manifest_new
        }
    )
    if scope == "demo_securities_v1" and not preload_new_jids:
        preload_new_jids = [
            str(entry.get("jid"))
            for entry in manifest.get("judgments") or []
            if isinstance(entry, dict)
            and str(entry.get("jid") or "")
            and entry.get("in_postgres_current") is False
        ]
    raw_records = _load_raw_cache_rows(raw_cache, preload_new_jids) if preload_new_jids else {}

    summary: Dict[str, Any] = {
        "manifest_count": len(jids),
        "existing_processed": 0,
        "new_import_count": 0,
        "missing_count": 0,
        "not_current_count": 0,
        "parse_error_count": 0,
        "changed_count": 0,
        "updated_count": 0,
        "unchanged_count": 0,
        "citation_pairs_before": 0,
        "citation_pairs_after": 0,
        "added_pairs": 0,
        "removed_pairs": 0,
        "matched_laws_changed_count": 0,
        "citation_count_changed_count": 0,
        "index_impact_count": 0,
        "new_import_jids": sorted(manifest_new),
        "missing_jids": [],
        "not_current_jids": [],
        "parse_error_jids": [],
        "changed_jids": [],
        "index_impact_jids": [],
    }
    pattern_increments: Counter[str] = Counter()
    pattern_examples: Dict[str, List[Dict[str, Any]]] = defaultdict(list)
    index_impact_items: List[Dict[str, Any]] = []
    started = time.perf_counter()

    changes_handle = changes_path.open("w", encoding="utf-8")
    handoff_handle = handoff_path.open("w", encoding="utf-8")
    index_handle = index_impact_jsonl_path.open("w", encoding="utf-8")
    new_preview_handle = new_preview_path.open("w", encoding="utf-8")
    try:
        for chunk_jids in _chunks(jids):
            db_rows = _fetch_db_rows(active_engine, chunk_jids)
            updates_for_batch: List[Dict[str, Any]] = []
            backup_for_batch: List[Dict[str, Any]] = []
            for jid in chunk_jids:
                row = db_rows.get(jid)
                if row is None:
                    if jid in raw_records:
                        raw = raw_records[jid]
                        summary["new_import_count"] += 1
                        if mode == "dry-run":
                            try:
                                after = _match_fields(
                                    raw["full_text"], pattern, law_names
                                )
                                preview = {
                                    "jid": jid,
                                    "source_file": raw.get("raw_file", ""),
                                    "entry_index": raw.get("entry_index", 0),
                                    "content_hash": raw.get("content_hash", ""),
                                    "parser_version": parser_version(),
                                    "citations_hash": citations_hash(
                                        after["citations"]
                                    ),
                                    "citation_count": after["citation_count"],
                                    "matched_laws": after["matched_laws"],
                                }
                                new_preview_handle.write(
                                    json.dumps(preview, ensure_ascii=False, sort_keys=True)
                                    + "\n"
                                )
                            except Exception as exc:  # pragma: no cover - defensive
                                summary["parse_error_count"] += 1
                                summary["parse_error_jids"].append(jid)
                                errors_path = report_dir / "errors.jsonl"
                                with errors_path.open("a", encoding="utf-8") as handle:
                                    handle.write(
                                        json.dumps(
                                            {
                                                "jid": jid,
                                                "error": str(exc),
                                            },
                                            ensure_ascii=False,
                                        )
                                        + "\n"
                                    )
                    else:
                        summary["missing_count"] += 1
                        summary["missing_jids"].append(jid)
                    continue
                if not row["is_current"]:
                    summary["not_current_count"] += 1
                    summary["not_current_jids"].append(jid)
                    continue
                summary["existing_processed"] += 1
                before = {
                    key: row[key]
                    for key in (
                        "citations",
                        "matched_laws",
                        "matched_laws_text",
                        "citation_count",
                    )
                }
                summary["citation_pairs_before"] += int(before["citation_count"] or 0)
                try:
                    after = _match_fields(row["full_text"], pattern, law_names)
                except Exception as exc:
                    summary["parse_error_count"] += 1
                    summary["parse_error_jids"].append(jid)
                    errors_path = report_dir / "errors.jsonl"
                    with errors_path.open("a", encoding="utf-8") as handle:
                        handle.write(
                            json.dumps(
                                {"jid": jid, "error": str(exc)},
                                ensure_ascii=False,
                            )
                            + "\n"
                        )
                    continue
                summary["citation_pairs_after"] += int(after["citation_count"] or 0)
                before_keys = {
                    (str(item.get("law_name") or ""), str(item.get("article_no") or ""))
                    for item in before["citations"]
                }
                after_keys = {
                    (str(item.get("law_name") or ""), str(item.get("article_no") or ""))
                    for item in after["citations"]
                }
                added_keys = sorted(after_keys - before_keys)
                removed_keys = sorted(before_keys - after_keys)
                summary["added_pairs"] += len(added_keys)
                summary["removed_pairs"] += len(removed_keys)
                changed_fields = _changed_fields(before, after)
                changed = bool(changed_fields)
                before_hash = citations_hash(before["citations"])
                after_hash = citations_hash(after["citations"])
                if changed:
                    summary["changed_count"] += 1
                    summary["changed_jids"].append(jid)
                else:
                    summary["unchanged_count"] += 1
                if before["matched_laws"] != after["matched_laws"]:
                    summary["matched_laws_changed_count"] += 1
                if before["citation_count"] != after["citation_count"]:
                    summary["citation_count_changed_count"] += 1
                if added_keys:
                    target_map = _pattern_for_full_text(
                        _normalize_for_audit(row["full_text"]),
                        added_keys,
                        law_names,
                    )
                    for key in added_keys:
                        categories = target_map.get(key, {"其他/標準"})
                        for category in categories:
                            pattern_increments[category] += 1
                            bucket = pattern_examples[category]
                            if len(bucket) < 5:
                                item = next(
                                    (
                                        cit
                                        for cit in after["citations"]
                                        if (
                                            str(cit.get("law_name") or ""),
                                            str(cit.get("article_no") or ""),
                                        )
                                        == key
                                    ),
                                    None,
                                )
                                bucket.append(
                                    {
                                        "jid": jid,
                                        "key": list(key),
                                        "source_text": (item or {}).get("source_text", ""),
                                    }
                                )
                impact = _index_impact(row=row, before=before, after=after)
                if impact is not None:
                    summary["index_impact_count"] += 1
                    summary["index_impact_jids"].append(jid)
                    index_impact_items.append(impact)
                    index_handle.write(
                        json.dumps(impact, ensure_ascii=False, sort_keys=True) + "\n"
                    )
                handoff_record = {
                    "jid": jid,
                    "parser_version": parser_version(),
                    "citations_hash": after_hash,
                    "before_citations_hash": before_hash,
                    "citation_count": after["citation_count"],
                    "matched_laws": after["matched_laws"],
                    "changed": changed,
                }
                handoff_handle.write(
                    json.dumps(handoff_record, ensure_ascii=False, sort_keys=True) + "\n"
                )
                if changed:
                    changes_handle.write(
                        json.dumps(
                            {
                                "jid": jid,
                                "changed_fields": changed_fields,
                                "before": before,
                                "after": after,
                                "added_keys": [list(key) for key in added_keys],
                                "removed_keys": [list(key) for key in removed_keys],
                                "before_citations_hash": before_hash,
                                "after_citations_hash": after_hash,
                                "parser_version": parser_version(),
                            },
                            ensure_ascii=False,
                        )
                        + "\n"
                    )
                backup_for_batch.append(
                    {
                        "jid": jid,
                        "citations": before["citations"],
                        "matched_laws": before["matched_laws"],
                        "matched_laws_text": before["matched_laws_text"],
                        "citation_count": before["citation_count"],
                    }
                )
                if changed:
                    updates_for_batch.append(
                        {
                            "jid": jid,
                            "citations": after["citations"],
                            "matched_laws": after["matched_laws"],
                            "matched_laws_text": after["matched_laws_text"],
                            "citation_count": after["citation_count"],
                        }
                    )

            if mode == "apply":
                for record in backup_for_batch:
                    if backup_handle is not None:
                        backup_handle.write(
                            json.dumps(record, ensure_ascii=False, sort_keys=True) + "\n"
                        )
                if backup_handle is not None:
                    backup_handle.flush()
                if updates_for_batch:
                    with active_engine.begin() as connection:
                        for update_item in updates_for_batch:
                            result = connection.execute(
                                update(JudgmentDocument)
                                .where(
                                    JudgmentDocument.jid == update_item["jid"],
                                    JudgmentDocument.is_current.is_(True),
                                )
                                .values(
                                    citations=update_item["citations"],
                                    matched_laws=update_item["matched_laws"],
                                    matched_laws_text=update_item["matched_laws_text"],
                                    citation_count=update_item["citation_count"],
                                    updated_at=JudgmentDocument.updated_at,
                                )
                            )
                            if result.rowcount != 1:
                                raise RuntimeError(
                                    f"apply row 數量異常：{update_item['jid']} rowcount={result.rowcount}"
                                )
                    summary["updated_count"] += len(updates_for_batch)
    finally:
        changes_handle.close()
        handoff_handle.close()
        index_handle.close()
        new_preview_handle.close()
        if backup_handle is not None:
            backup_handle.close()
        if owns_engine:
            active_engine.dispose()

    elapsed = time.perf_counter() - started
    report: Dict[str, Any] = {
        "report_version": 1,
        "mode": mode,
        "scope": scope,
        "manifest": str(manifest_path),
        "manifest_hash": manifest.get("manifest_hash", ""),
        "profile": manifest.get("profile", scope),
        "parser_version": parser_version(),
        "generated_at": _utc_now_iso(),
        "elapsed_seconds": round(elapsed, 3),
        "database_target": "production" if is_production else "non-production",
        "pattern_increments": {
            category: int(pattern_increments.get(category, 0))
            for category in PATTERN_CATEGORIES
        },
        "pattern_examples": dict(pattern_examples),
        "summary": summary,
        "outputs": {
            "report_json": str(report_dir / "reextract-report.json"),
            "report_md": str(report_dir / "reextract-report.md"),
            "changes_jsonl": str(changes_path),
            "handoff_jsonl": str(handoff_path),
            "index_impact_json": str(index_impact_path),
            "index_impact_jsonl": str(index_impact_jsonl_path),
            "new_import_preview_jsonl": str(new_preview_path),
            "backup_jsonl": str(backup_path) if backup_path else "",
        },
        "approval_notes": (
            "T016a 測試 DB 驗證；正式 PostgreSQL apply 需待 T018/T020 人工驗收通過、"
            "T015 dry-run 報告核准後，才可以 --allow-production 執行 T016b。"
            if mode == "apply"
            else "T015 dry-run；T018/T020 人工驗收與本報告核准前不得對正式 DB apply。"
        ),
    }
    _write_json(index_impact_path, {
        "count": len(index_impact_items),
        "jids": [item["jid"] for item in index_impact_items],
        "by_reason": {
            "matched_laws_changed": sum(1 for item in index_impact_items if item["matched_laws_changed"]),
            "citation_count_changed": sum(1 for item in index_impact_items if item["citation_count_changed"]),
            "embedding_text_changed": sum(1 for item in index_impact_items if item["embedding_text_changed"]),
            "payload_changed": sum(1 for item in index_impact_items if item["payload_changed"]),
        },
    })
    _write_json(report_dir / "reextract-report.json", report)
    _write_report_markdown(report_dir / "reextract-report.md", report)
    if mode == "dry-run" and new_preview_path.stat().st_size == 0:
        new_preview_path.unlink()
        report["outputs"].pop("new_import_preview_jsonl", None)
        _write_json(report_dir / "reextract-report.json", report)
        _write_report_markdown(report_dir / "reextract-report.md", report)
    return report


def rollback_reextract(
    *,
    backup_path: Path,
    report_dir: Optional[Path] = None,
    engine: Optional[Engine] = None,
    database_url: Optional[str] = None,
    allow_production: bool = False,
) -> Dict[str, Any]:
    backup_path = Path(backup_path)
    settings = Settings.from_env()
    url = database_url or (
        engine.url.render_as_string(hide_password=False)
        if engine is not None
        else settings.database_url
    )
    is_production = _assert_safe_apply_url(url, allow_production=allow_production)
    if not backup_path.is_file():
        raise FileNotFoundError(f"找不到備份檔：{backup_path}")
    owns_engine = engine is None
    active_engine = engine or create_engine(url, future=True)
    records: List[Dict[str, Any]] = []
    for line in backup_path.read_text(encoding="utf-8").splitlines():
        if line.strip():
            records.append(json.loads(line))
    restored = 0
    missing: List[str] = []
    report_dir = Path(report_dir) if report_dir else backup_path.parent
    report_dir.mkdir(parents=True, exist_ok=True)
    started = time.perf_counter()
    try:
        for chunk in _chunks([str(item["jid"]) for item in records]):
            chunk_set = set(chunk)
            subset = [item for item in records if str(item["jid"]) in chunk_set]
            with active_engine.begin() as connection:
                for item in subset:
                    jid = str(item["jid"])
                    result = connection.execute(
                        update(JudgmentDocument)
                        .where(JudgmentDocument.jid == jid)
                        .values(
                            citations=_citations_list(item.get("citations")),
                            matched_laws=_matched_laws_list(item.get("matched_laws")),
                            matched_laws_text=str(item.get("matched_laws_text") or ""),
                            citation_count=int(item.get("citation_count") or 0),
                            updated_at=JudgmentDocument.updated_at,
                        )
                    )
                    if result.rowcount == 1:
                        restored += 1
                    else:
                        missing.append(jid)
    finally:
        if owns_engine:
            active_engine.dispose()
    report = {
        "mode": "rollback",
        "backup": str(backup_path),
        "database_target": "production" if is_production else "non-production",
        "backup_records": len(records),
        "restored_count": restored,
        "missing_count": len(missing),
        "missing_jids": missing,
        "generated_at": _utc_now_iso(),
        "elapsed_seconds": round(time.perf_counter() - started, 3),
    }
    _write_json(report_dir / "rollback-report.json", report)
    return report


def _build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--scope", choices=SCOPES)
    parser.add_argument("--manifest", type=Path)
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--apply", action="store_true")
    parser.add_argument("--rollback", action="store_true")
    parser.add_argument("--backup-file", type=Path)
    parser.add_argument("--backup-dir", type=Path)
    parser.add_argument("--report-dir", type=Path)
    parser.add_argument("--law-list", type=Path, default=None)
    parser.add_argument("--raw-cache", type=Path, default=None)
    parser.add_argument("--database-url", default=None)
    parser.add_argument("--allow-production", action="store_true")
    return parser


def main(argv: Optional[Sequence[str]] = None) -> int:
    parser = _build_parser()
    args = parser.parse_args(argv)
    modes = [bool(args.dry_run), bool(args.apply), bool(args.rollback)]
    if sum(modes) > 1:
        parser.error("--dry-run / --apply / --rollback 只能擇一")
    if args.rollback:
        backup_file = args.backup_file
        if backup_file is None and args.backup_dir:
            backup_file = Path(args.backup_dir) / "backup.jsonl"
        if backup_file is None:
            parser.error("--rollback 需要 --backup-file 或 --backup-dir")
        report = rollback_reextract(
            backup_path=backup_file,
            report_dir=args.report_dir,
            database_url=args.database_url,
            allow_production=args.allow_production,
        )
        print(json.dumps(report, ensure_ascii=False, indent=2))
        return 0
    if not args.scope or not args.manifest:
        parser.error("--scope 與 --manifest 為必要參數（rollback 除外）")
    mode = "apply" if args.apply else "dry-run"
    report = reextract_citations(
        scope=args.scope,
        manifest_path=args.manifest,
        mode=mode,
        report_dir=args.report_dir,
        backup_dir=args.backup_dir,
        database_url=args.database_url,
        law_list_path=args.law_list,
        allow_production=args.allow_production,
        raw_cache_path=args.raw_cache,
    )
    print(json.dumps(
        {
            "mode": report["mode"],
            "scope": report["scope"],
            "summary": report["summary"],
            "outputs": report["outputs"],
        },
        ensure_ascii=False,
        indent=2,
    ))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
