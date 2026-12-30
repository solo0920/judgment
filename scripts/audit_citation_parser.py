#!/usr/bin/env python3
"""Read-only citation parser development audit utilities.

Subcommands:
    build-dev-sample: build the deterministic 200-judgment dev manifest
    audit:            run before/after targeted pattern audit on a manifest

This script never writes to PostgreSQL.  The 200-judgment sample is for
development/regression only; final precision/recall must use a fresh unseen
acceptance sample.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import unicodedata
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Sequence, Set, Tuple

from sqlalchemy import create_engine, text

from judgment.config import Settings
from judgment.judgment_citations import article_match_key
from judgment.judgment_import import (
    build_citation_pattern,
    extract_citations,
    load_law_list,
)

NUM = r"[0-9〇零一二三四五六七八九十百千萬億]+"
HYPHEN = r"[-－–—‑‒−]"
ART = (
    rf"第{NUM}(?:條(?:之{NUM})?|之{NUM}條|{HYPHEN}{NUM}條)"
)
ART_RE = re.compile(ART)
MODIFIER = rf"第{NUM}(?:項|款|目|點)"
MODIFIER_RE = re.compile(MODIFIER)
SEPARATOR = r"(?:以及|[、,，及或與])"


def _normalize(value: str) -> str:
    return re.sub(r"\s+", "", unicodedata.normalize("NFKC", value or ""))


def _canonical_key(law_name: str, article: str) -> Tuple[str, str]:
    return (law_name, article_match_key(article))


def _stable_sort(rows: Sequence[Any], seed: int, tag: str) -> List[Any]:
    return sorted(
        rows,
        key=lambda row: hashlib.sha256(
            f"{seed}:{tag}:{row['jid']}".encode("utf-8")
        ).hexdigest(),
    )


def _connect_readonly():
    engine = create_engine(Settings.from_env().database_url, future=True)
    connection = engine.connect()
    connection.execute(text("SET TRANSACTION READ ONLY"))
    connection.execute(text("SET LOCAL statement_timeout = '60000ms'"))
    return engine, connection


def build_dev_sample(
    *,
    output: Path,
    seed: int = 20261227,
    per_stratum: int = 50,
) -> Dict[str, Any]:
    engine, connection = _connect_readonly()
    try:
        rows = connection.execute(
            text(
                "SELECT id, jid, citation_count, matched_laws, matched_laws_text "
                "FROM judgment_documents TABLESAMPLE SYSTEM (1) "
                f"REPEATABLE ({int(seed)}) WHERE is_current = true"
            )
        ).mappings().all()
        strata_pools = [
            (
                "securities_law",
                [
                    row
                    for row in rows
                    if "證券交易法" in (row["matched_laws_text"] or "")
                ],
            ),
            (
                "multi_law",
                [
                    row
                    for row in rows
                    if isinstance(row["matched_laws"], list)
                    and len(row["matched_laws"]) >= 2
                ],
            ),
            (
                "high_citation",
                [
                    row
                    for row in rows
                    if int(row["citation_count"] or 0) >= 3
                ],
            ),
        ]
        selected: List[Dict[str, Any]] = []
        selected_ids: Set[int] = set()

        def take(tag: str, pool: Sequence[Any]) -> None:
            taken = 0
            for row in _stable_sort(pool, seed, tag):
                row_id = int(row["id"])
                if row_id in selected_ids:
                    continue
                selected_ids.add(row_id)
                selected.append(
                    {
                        "id": row_id,
                        "jid": str(row["jid"]),
                        "stratum": tag,
                        "citation_count": int(row["citation_count"] or 0),
                    }
                )
                taken += 1
                if taken >= per_stratum:
                    break

        for tag, pool in strata_pools:
            take(tag, pool)
        take(
            "general_random",
            [row for row in rows if int(row["id"]) not in selected_ids],
        )
    finally:
        connection.close()
        engine.dispose()

    manifest = {
        "manifest_version": 1,
        "kind": "parser_development_sample",
        "created_at": datetime.now(timezone.utc).isoformat(),
        "seed": seed,
        "per_stratum": per_stratum,
        "tablesample": "SYSTEM (1) REPEATABLE (%d)" % seed,
        "strata": dict(Counter(item["stratum"] for item in selected)),
        "judgments": selected,
    }
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    return manifest


def _legacy_keys(legacy_pattern: re.Pattern[str], normalized: str) -> Set[Tuple[str, str]]:
    keys: Set[Tuple[str, str]] = set()
    for match in legacy_pattern.finditer(normalized):
        keys.add(_canonical_key(match.group(1), match.group(0)[len(match.group(1)) :]))
    return keys


def _parse_targets(
    normalized: str,
    law_names: Sequence[str],
) -> Dict[str, List[Dict[str, Any]]]:
    """Detect candidate citations by targeted pattern classes.

    This is an audit detector (not the production parser); it deliberately
    catches candidate keys that the legacy parser misses so before/after
    counts can be compared.
    """

    law_alt = "|".join(re.escape(name) for name in sorted(law_names, key=len, reverse=True))
    law_re = re.compile(law_alt)
    targets: Dict[str, List[Dict[str, Any]]] = {
        "X之N條": [],
        "X-N條": [],
        "相鄰並列": [],
        "跨項款並列": [],
        "篇內簡稱": [],
        "同法": [],
    }

    for match in re.finditer(rf"(?P<law>{law_alt})(?P<article>第{NUM}之{NUM}條)", normalized):
        targets["X之N條"].append(
            {"key": _canonical_key(match.group("law"), match.group("article")), "raw": match.group(0)}
        )
    for match in re.finditer(
        rf"(?P<law>{law_alt})(?P<article>第{NUM}{HYPHEN}{NUM}條)",
        normalized,
    ):
        targets["X-N條"].append(
            {"key": _canonical_key(match.group("law"), match.group("article")), "raw": match.group(0)}
        )

    adjacent_re = re.compile(
        rf"(?P<law>{law_alt})(?P<first>{ART})(?P<rest>(?:{SEPARATOR}{ART})+)"
    )
    for match in adjacent_re.finditer(normalized):
        law = match.group("law")
        for article_match in ART_RE.finditer(match.group("rest")):
            targets["相鄰並列"].append(
                {
                    "key": _canonical_key(law, article_match.group(0)),
                    "raw": law + article_match.group(0),
                }
            )

    cross_re = re.compile(
        rf"(?P<law>{law_alt})(?P<first>{ART}(?:{MODIFIER}){{1,4}})"
        rf"(?P<rest>(?:{SEPARATOR}{ART}(?:{MODIFIER}){{0,4}})+)"
    )
    for match in cross_re.finditer(normalized):
        law = match.group("law")
        for article_match in ART_RE.finditer(match.group("rest")):
            targets["跨項款並列"].append(
                {
                    "key": _canonical_key(law, article_match.group(0)),
                    "raw": law + article_match.group(0),
                }
            )

    alias_def_re = re.compile(
        rf"(?P<law>{law_alt})(?:\(|（)?(?:以下)?(?:簡稱|下稱)"
        rf"(?P<alias>[^()（）,，。；;、\s]{{1,20}})(?:\)|）)?"
    )
    aliases: Dict[str, Set[str]] = {}
    for match in alias_def_re.finditer(normalized):
        law = match.group("law")
        alias = match.group("alias").strip("「」『』\"'“”()（）")
        if len(alias) < 2 or alias in law_names or any(alias in name or name in alias for name in law_names):
            continue
        if not re.search(r"(?:法|條例|規則|辦法|準則|通則|細則)$", alias):
            continue
        aliases.setdefault(alias, set()).add(law)
        tail = normalized[match.end() : match.end() + 80]
        article_match = ART_RE.match(tail)
        if article_match:
            targets["篇內簡稱"].append(
                {
                    "key": _canonical_key(law, article_match.group(0)),
                    "raw": law + "(" + alias + ")" + article_match.group(0),
                }
            )
    for alias, laws in aliases.items():
        if len(laws) != 1:
            continue
        law = next(iter(laws))
        for match in re.finditer(rf"{re.escape(alias)}(?P<article>{ART})", normalized):
            targets["篇內簡稱"].append(
                {
                    "key": _canonical_key(law, match.group("article")),
                    "raw": match.group(0),
                }
            )

    # Conservative 同法 detector: nearest preceding whitelist law mention within
    # 500 chars, with no intervening generic other-law citation.
    generic_law_cite = re.compile(
        rf"(?P<law>[\u4e00-\u9fff]{{1,24}}?(?:法|條例|規則|辦法|準則|通則|細則)){ART}"
    )
    whitelist = list(law_names)
    for match in re.finditer(r"(?<![合相不])同法(?P<article>" + ART + r")", normalized):
        position = match.start()
        before = normalized[max(0, position - 500) : position]
        law_matches = list(law_re.finditer(before))
        if not law_matches:
            continue
        last = law_matches[-1]
        law = last.group(0)
        between = before[last.end() :]
        if any(
            not law_value.endswith(tuple(whitelist))
            for law_value in (item.group("law") for item in generic_law_cite.finditer(between))
        ):
            continue
        targets["同法"].append(
            {
                "key": _canonical_key(law, match.group("article")),
                "raw": match.group(0),
            }
        )
    return targets


def build_acceptance_sample(
    *,
    output: Path,
    raw_root: Path,
    seed: int = 20261228,
    dev_manifest: Path | None = None,
    recall_count: int = 30,
    precision_source_count: int = 100,
) -> Dict[str, Any]:
    """Create a sealed, metadata-only acceptance manifest from raw Parquet.

    Only jids and source metadata are written; judgment full_text is not
    extracted or inspected by this command.  The raw filter intentionally uses
    a whitelist law full name so judgments omitted by the legacy parser remain
    candidates for recall review.
    """

    import duckdb

    raw_files = sorted(str(path) for path in raw_root.rglob("raw.parquet"))
    if not raw_files:
        raise SystemExit(f"找不到 raw.parquet：{raw_root}")
    excluded: Set[str] = set()
    if dev_manifest and dev_manifest.is_file():
        dev_data = json.loads(dev_manifest.read_text(encoding="utf-8"))
        excluded = {
            str(item.get("jid"))
            for item in dev_data.get("judgments") or []
            if item.get("jid")
        }
    connection = duckdb.connect()
    try:
        rows = connection.execute(
            "SELECT DISTINCT jid FROM read_parquet(?) "
            "WHERE raw_json LIKE '%證券交易法%'",
            [raw_files],
        ).fetchall()
    finally:
        connection.close()
    candidates = sorted(
        {
            str(row[0])
            for row in rows
            if row and row[0] and str(row[0]) not in excluded
        }
    )
    ranked = sorted(
        candidates,
        key=lambda jid: hashlib.sha256(f"{seed}:acceptance:{jid}".encode("utf-8")).hexdigest(),
    )
    recall_jids = ranked[:recall_count]
    precision_jids = ranked[recall_count : recall_count + precision_source_count]
    if len(recall_jids) < recall_count or len(precision_jids) < precision_source_count:
        raise SystemExit(
            f"raw candidate 不足：total={len(candidates)} recall={len(recall_jids)} "
            f"precision_sources={len(precision_jids)}"
        )
    manifest = {
        "manifest_version": 1,
        "kind": "parser_acceptance_sample_sealed",
        "created_at": datetime.now(timezone.utc).isoformat(),
        "seed": seed,
        "raw_root": str(raw_root),
        "raw_file_count": len(raw_files),
        "raw_filter": "raw_json LIKE '%證券交易法%' (whitelist law full name)",
        "candidate_count_after_dev_exclusion": len(candidates),
        "excluded_dev_manifest": str(dev_manifest) if dev_manifest else "",
        "recall_judgment_count": recall_count,
        "precision_citation_target": 50,
        "precision_source_judgment_count": precision_source_count,
        "status": "sealed_unread_until_parser_candidate_frozen",
        "recall_jids": recall_jids,
        "precision_source_jids": precision_jids,
    }
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    return manifest


def audit_manifest(
    *,
    manifest_path: Path,
    output_dir: Path,
    law_list_path: Path | None = None,
) -> Dict[str, Any]:
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    entries = manifest.get("judgments") or []
    jids = [str(item["jid"]) for item in entries if item.get("jid")]
    if not jids:
        raise SystemExit("manifest 沒有 judgments/jids")
    settings = Settings.from_env()
    law_list = load_law_list(law_list_path or settings.judgment_law_list)
    pattern = build_citation_pattern(law_list)
    law_names = tuple(law_list.names)
    law_alt = "|".join(re.escape(name) for name in sorted(law_names, key=len, reverse=True))
    legacy_pattern = re.compile(rf"({law_alt})第{NUM}條(?:之{NUM})?")

    engine, connection = _connect_readonly()
    try:
        rows = connection.execute(
            text("SELECT jid, full_text FROM judgment_documents WHERE jid = ANY(:jids)"),
            {"jids": jids},
        ).mappings().all()
    finally:
        connection.close()
        engine.dispose()
    full_by_jid = {str(row["jid"]): str(row["full_text"] or "") for row in rows}

    categories = [
        "X之N條",
        "X-N條",
        "相鄰並列",
        "跨項款並列",
        "篇內簡稱",
        "同法",
    ]
    stats = {
        category: {
            "occurrences": 0,
            "before_missing_occurrences": 0,
            "before_missing_keys": set(),
            "before_missing_jids": set(),
            "after_missing_occurrences": 0,
            "after_missing_keys": set(),
            "after_missing_jids": set(),
            "before_examples": [],
            "after_examples": [],
        }
        for category in categories
    }
    before_total_keys: Set[Tuple[str, str]] = set()
    after_total_keys: Set[Tuple[str, str]] = set()
    added_examples: List[Dict[str, Any]] = []
    removed_examples: List[Dict[str, Any]] = []
    before_by_jid: Dict[str, Set[Tuple[str, str]]] = {}
    after_by_jid: Dict[str, Set[Tuple[str, str]]] = {}
    manifest_order = {str(item["jid"]): item.get("stratum", "") for item in entries}
    for jid in jids:
        full_text = full_by_jid.get(jid)
        if full_text is None:
            continue
        stratum = manifest_order.get(jid, "")
        normalized = _normalize(full_text)
        before_keys = _legacy_keys(legacy_pattern, normalized)
        after_result = extract_citations(full_text, pattern, law_names=law_names)
        after_keys = {(item["law_name"], item["article_no"]) for item in after_result.citations}
        before_by_jid[jid] = before_keys
        after_by_jid[jid] = after_keys
        before_total_keys |= before_keys
        after_total_keys |= after_keys
        added = after_keys - before_keys
        removed = before_keys - after_keys
        for key in sorted(added):
            if len(added_examples) < 20:
                citation = next(
                    item
                    for item in after_result.citations
                    if (item["law_name"], item["article_no"]) == key
                )
                added_examples.append(
                    {
                        "jid": jid,
                        "stratum": stratum,
                        "key": list(key),
                        "source_text": citation.get("source_text", ""),
                    }
                )
        for key in sorted(removed):
            if len(removed_examples) < 20:
                removed_examples.append(
                    {"jid": jid, "stratum": stratum, "key": list(key)}
                )
        targets = _parse_targets(normalized, law_names)
        for category in categories:
            for target in targets[category]:
                key = target["key"]
                stat = stats[category]
                stat["occurrences"] += 1
                if key not in before_keys:
                    stat["before_missing_occurrences"] += 1
                    stat["before_missing_keys"].add(key)
                    stat["before_missing_jids"].add(jid)
                    if len(stat["before_examples"]) < 5:
                        stat["before_examples"].append(
                            {"jid": jid, "key": list(key), "raw": target["raw"]}
                        )
                if key not in after_keys:
                    stat["after_missing_occurrences"] += 1
                    stat["after_missing_keys"].add(key)
                    stat["after_missing_jids"].add(jid)
                    if len(stat["after_examples"]) < 5:
                        stat["after_examples"].append(
                            {"jid": jid, "key": list(key), "raw": target["raw"]}
                        )

    summary_stats: Dict[str, Any] = {}
    for category in categories:
        stat = stats[category]
        summary_stats[category] = {
            "occurrences": stat["occurrences"],
            "before_missing_occurrences": stat["before_missing_occurrences"],
            "before_missing_unique_keys": len(stat["before_missing_keys"]),
            "before_missing_judgments": len(stat["before_missing_jids"]),
            "after_missing_occurrences": stat["after_missing_occurrences"],
            "after_missing_unique_keys": len(stat["after_missing_keys"]),
            "after_missing_judgments": len(stat["after_missing_jids"]),
            "before_examples": stat["before_examples"],
            "after_examples": stat["after_examples"],
        }
    report = {
        "created_at": datetime.now(timezone.utc).isoformat(),
        "manifest": str(manifest_path),
        "sample_size": len(before_by_jid),
        "sample_note": "200-judgment dev/regression sample; targeted detectors, not full-corpus miss rate",
        "before_unique_keys": len(before_total_keys),
        "after_unique_keys": len(after_total_keys),
        "judgments_with_added_citations": sum(
            1 for jid in after_by_jid if after_by_jid[jid] - before_by_jid[jid]
        ),
        "judgments_with_removed_citations": sum(
            1 for jid in after_by_jid if before_by_jid[jid] - after_by_jid[jid]
        ),
        "categories": summary_stats,
        "added_examples": added_examples,
        "removed_examples": removed_examples,
    }
    output_dir.mkdir(parents=True, exist_ok=True)
    (output_dir / "audit.json").write_text(
        json.dumps(report, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    lines = [
        "# Citation Parser Dev Audit",
        "",
        f"- Manifest: `{manifest_path}`",
        f"- Sample: {report['sample_size']} judgments (dev/regression only)",
        f"- Unique keys before: {report['before_unique_keys']}",
        f"- Unique keys after: {report['after_unique_keys']}",
        f"- Judgments with added citations: {report['judgments_with_added_citations']}",
        f"- Judgments with removed citations: {report['judgments_with_removed_citations']}",
        "",
        "| Pattern | Occurrences | Before missing occurrences | Before missing keys | Before missing judgments | After missing occurrences | After missing keys | After missing judgments |",
        "|---|---:|---:|---:|---:|---:|---:|---:|",
    ]
    for category in categories:
        stat = summary_stats[category]
        lines.append(
            f"| {category} | {stat['occurrences']} | {stat['before_missing_occurrences']} | "
            f"{stat['before_missing_unique_keys']} | {stat['before_missing_judgments']} | "
            f"{stat['after_missing_occurrences']} | {stat['after_missing_unique_keys']} | "
            f"{stat['after_missing_judgments']} |"
        )
    (output_dir / "audit.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    return report


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--law-list", type=Path, default=None)
    subparsers = parser.add_subparsers(dest="command", required=True)
    build = subparsers.add_parser("build-dev-sample")
    build.add_argument("--output", type=Path, required=True)
    build.add_argument("--seed", type=int, default=20261227)
    build.add_argument("--per-stratum", type=int, default=50)
    acceptance = subparsers.add_parser("build-acceptance-sample")
    acceptance.add_argument("--output", type=Path, required=True)
    acceptance.add_argument("--seed", type=int, default=20261228)
    acceptance.add_argument(
        "--raw-root",
        type=Path,
        default=Path("data/judgments/parquet/raw_judgments"),
    )
    acceptance.add_argument("--dev-manifest", type=Path, default=None)
    acceptance.add_argument("--recall-count", type=int, default=30)
    acceptance.add_argument("--precision-source-count", type=int, default=100)
    audit = subparsers.add_parser("audit")
    audit.add_argument("--manifest", type=Path, required=True)
    audit.add_argument("--output-dir", type=Path, required=True)
    args = parser.parse_args()
    if args.command == "build-dev-sample":
        manifest = build_dev_sample(
            output=args.output,
            seed=args.seed,
            per_stratum=args.per_stratum,
        )
        print(json.dumps({"output": str(args.output), "strata": manifest["strata"]}, ensure_ascii=False))
        return 0
    if args.command == "build-acceptance-sample":
        manifest = build_acceptance_sample(
            output=args.output,
            raw_root=args.raw_root,
            seed=args.seed,
            dev_manifest=args.dev_manifest,
            recall_count=args.recall_count,
            precision_source_count=args.precision_source_count,
        )
        print(
            json.dumps(
                {
                    "output": str(args.output),
                    "raw_file_count": manifest["raw_file_count"],
                    "candidate_count_after_dev_exclusion": manifest[
                        "candidate_count_after_dev_exclusion"
                    ],
                    "recall_judgment_count": manifest["recall_judgment_count"],
                    "precision_source_judgment_count": manifest[
                        "precision_source_judgment_count"
                    ],
                },
                ensure_ascii=False,
            )
        )
        return 0
    report = audit_manifest(
        manifest_path=args.manifest,
        output_dir=args.output_dir,
        law_list_path=args.law_list,
    )
    print(json.dumps({k: v for k, v in report.items() if k not in {"added_examples", "removed_examples"}}, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
