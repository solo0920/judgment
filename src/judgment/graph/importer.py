from __future__ import annotations

import csv
import hashlib
import json
from dataclasses import dataclass, field
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional, Sequence, Set, Tuple

from sqlalchemy import select
from sqlalchemy.engine import Engine

from ..judgment_citations import article_match_key
from ..models import (
    JudgmentDocument,
    LawArticleVersion,
    LawDatasetVersion,
    LawDocument,
)
from .ontology import (
    PROFILE_ISOLATION,
    article_uid,
    law_uid,
    profile_isolation,
)
from .resolver import CitationResolver

PARSER_VERSION = "016-citation-parser-v1"
PROFILE_MARKER_LABEL = "_GraphProfile"


class GraphImportError(RuntimeError):
    """Domain error raised by citation graph import/projection."""


class ProfileMismatchError(GraphImportError):
    """Raised when a Neo4j target belongs to another profile."""


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def citations_hash(citations: Sequence[Dict[str, Any]]) -> str:
    canonical = sorted(
        (
            str(item.get("law_name") or ""),
            str(item.get("article_no") or ""),
            str(item.get("text") or ""),
        )
        for item in citations
        if isinstance(item, dict)
    )
    payload = json.dumps(
        canonical,
        ensure_ascii=False,
        separators=(",", ":"),
    )
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()


def _citations(value: Any) -> List[Dict[str, Any]]:
    if isinstance(value, list):
        return [dict(item) for item in value if isinstance(item, dict)]
    if isinstance(value, str) and value.strip():
        try:
            parsed = json.loads(value)
        except ValueError:
            return []
        if isinstance(parsed, list):
            return [dict(item) for item in parsed if isinstance(item, dict)]
    return []


@dataclass
class GraphSource:
    laws: List[Dict[str, Any]]
    articles: List[Dict[str, Any]]
    judgments: List[Dict[str, Any]]
    excluded_chapter_rows: int = 0
    duplicate_article_keys: List[Tuple[str, str, str]] = field(default_factory=list)
    missing_manifest_jids: List[str] = field(default_factory=list)
    not_current_manifest_jids: List[str] = field(default_factory=list)
    total_manifest_jids: int = 0


def load_graph_source(engine: Engine, manifest_jids: Sequence[str]) -> GraphSource:
    jids = []
    seen: Set[str] = set()
    for jid in manifest_jids:
        value = str(jid)
        if value and value not in seen:
            seen.add(value)
            jids.append(value)

    with engine.connect() as connection:
        law_rows = connection.execute(
            select(
                LawDocument.id,
                LawDocument.source_type,
                LawDocument.law_key,
                LawDocument.law_name,
                LawDocument.law_level,
                LawDocument.law_category,
                LawDocument.content_hash,
            ).where(LawDocument.is_current.is_(True))
        ).mappings().all()
        article_rows = connection.execute(
            select(
                LawArticleVersion.law_id,
                LawArticleVersion.law_key.label("article_law_key"),
                LawArticleVersion.law_version_id,
                LawArticleVersion.article_key,
                LawArticleVersion.article_type,
                LawArticleVersion.article_no,
                LawArticleVersion.article_index,
                LawArticleVersion.content_hash,
                LawArticleVersion.effective_date,
                LawDocument.source_type,
                LawDocument.law_key,
                LawDocument.law_name,
            )
            .select_from(LawArticleVersion)
            .join(LawDocument, LawDocument.id == LawArticleVersion.law_id)
            .join(
                LawDatasetVersion,
                LawDatasetVersion.id == LawArticleVersion.law_version_id,
            )
            .where(
                LawDocument.is_current.is_(True),
                LawDatasetVersion.is_current.is_(True),
            )
        ).mappings().all()

    laws: List[Dict[str, Any]] = []
    for row in law_rows:
        source_type = str(row["source_type"] or "")
        law_key = str(row["law_key"] or "")
        laws.append(
            {
                "law_uid": law_uid(source_type, law_key),
                "source_type": source_type,
                "law_key": law_key,
                "law_name": str(row["law_name"] or ""),
                "law_level": str(row["law_level"] or ""),
                "law_category": str(row["law_category"] or ""),
                "content_hash": str(row["content_hash"] or ""),
            }
        )

    articles: List[Dict[str, Any]] = []
    excluded_chapter_rows = 0
    key_counts: Dict[Tuple[str, str, str], int] = {}
    for row in article_rows:
        article_type = str(row["article_type"] or "")
        article_no = str(row["article_no"] or "").strip()
        if article_type != "A" or not article_no:
            excluded_chapter_rows += 1
            continue
        normalized = article_match_key(article_no)
        source_type = str(row["source_type"] or "")
        law_key = str(row["law_key"] or "")
        uid = article_uid(source_type, law_key, normalized)
        key = (source_type, law_key, normalized)
        key_counts[key] = key_counts.get(key, 0) + 1
        articles.append(
            {
                "article_uid": uid,
                "law_uid": law_uid(source_type, law_key),
                "source_type": source_type,
                "law_key": law_key,
                "article_match_key": normalized,
                "article_key": str(row["article_key"] or ""),
                "article_no": article_no,
                "article_type": "A",
                "article_index": int(row["article_index"] or 0),
                "content_hash": str(row["content_hash"] or ""),
                "law_version_id": int(row["law_version_id"] or 0),
                "effective_date": str(row["effective_date"] or ""),
            }
        )
    duplicate_article_keys = sorted(key for key, count in key_counts.items() if count > 1)

    judgments: List[Dict[str, Any]] = []
    missing: List[str] = []
    not_current: List[str] = []
    if jids:
        connection = engine.connect()
        try:
            for offset in range(0, len(jids), 1000):
                chunk = jids[offset : offset + 1000]
                rows = connection.execute(
                    select(
                        JudgmentDocument.jid,
                        JudgmentDocument.issue_month,
                        JudgmentDocument.jdate,
                        JudgmentDocument.court_normalized,
                        JudgmentDocument.content_hash,
                        JudgmentDocument.citations,
                        JudgmentDocument.is_current,
                    ).where(JudgmentDocument.jid.in_(chunk))
                ).mappings().all()
                found = {str(row["jid"]): row for row in rows}
                for jid in chunk:
                    row = found.get(jid)
                    if row is None:
                        missing.append(jid)
                    elif not bool(row["is_current"]):
                        not_current.append(jid)
                    else:
                        citations = _citations(row["citations"])
                        judgments.append(
                            {
                                "jid": str(row["jid"]),
                                "issue_month": str(row["issue_month"] or ""),
                                "jdate": str(row["jdate"] or ""),
                                "court_normalized": str(row["court_normalized"] or ""),
                                "content_hash": str(row["content_hash"] or ""),
                                "citations": citations,
                                "citations_hash": citations_hash(citations),
                                "parser_version": PARSER_VERSION,
                            }
                        )
        finally:
            connection.close()
    return GraphSource(
        laws=laws,
        articles=articles,
        judgments=judgments,
        excluded_chapter_rows=excluded_chapter_rows,
        duplicate_article_keys=duplicate_article_keys,
        missing_manifest_jids=missing,
        not_current_manifest_jids=not_current,
        total_manifest_jids=len(jids),
    )


def _clean_props(props: Dict[str, Any]) -> Dict[str, Any]:
    return {key: value for key, value in props.items() if value is not None}


def build_projection(
    source: GraphSource,
    *,
    profile: str,
    run_id: str,
    imported_at: Optional[str] = None,
) -> Dict[str, Any]:
    if source.duplicate_article_keys:
        raise GraphImportError(
            "Article 正規化鍵重複，拒絕匯入："
            + ", ".join(":".join(item) for item in source.duplicate_article_keys[:5])
        )
    profile_isolation(profile)
    imported = imported_at or utc_now_iso()
    resolver = CitationResolver(source.laws, source.articles)

    law_nodes: List[Dict[str, Any]] = []
    for law in source.laws:
        props = dict(law)
        props.update({"import_run_id": run_id, "imported_at": imported})
        law_nodes.append(_clean_props(props))

    article_rows: List[Dict[str, Any]] = []
    for article in source.articles:
        props = {k: v for k, v in article.items() if k != "law_uid"}
        props.update({"import_run_id": run_id, "imported_at": imported})
        article_rows.append(
            {
                "article_uid": article["article_uid"],
                "law_uid": article["law_uid"],
                "properties": _clean_props(props),
                "import_run_id": run_id,
                "imported_at": imported,
            }
        )

    judgment_nodes: List[Dict[str, Any]] = []
    unresolved: List[Dict[str, Any]] = []
    edge_map: Dict[Tuple[str, str], Dict[str, Any]] = {}
    for judgment in source.judgments:
        jid = str(judgment["jid"])
        c_hash = citations_hash(judgment["citations"])
        judgment_nodes.append(
            _clean_props(
                {
                    "jid": jid,
                    "issue_month": judgment.get("issue_month", ""),
                    "jdate": judgment.get("jdate", ""),
                    "court_normalized": judgment.get("court_normalized", ""),
                    "content_hash": judgment.get("content_hash", ""),
                    "citations_hash": c_hash,
                    "parser_version": judgment.get("parser_version") or PARSER_VERSION,
                    "import_run_id": run_id,
                    "imported_at": imported,
                }
            )
        )
        for citation in judgment["citations"]:
            resolved = resolver.resolve(citation)
            if not resolved.resolved or resolved.law is None or resolved.article is None:
                unresolved.append(
                    {
                        "run_id": run_id,
                        "profile": profile,
                        "jid": jid,
                        "raw_law_name": resolved.raw_law_name,
                        "raw_article_no": resolved.raw_article_no,
                        "reason": resolved.reason,
                        "candidate_law_keys": list(resolved.candidate_law_keys),
                        "source_content_hash": str(judgment.get("content_hash") or ""),
                    }
                )
                continue
            article = resolved.article
            law = resolved.law
            article_uid_value = str(article.get("article_uid") or "")
            if not article_uid_value:
                article_uid_value = article_uid(
                    str(law.get("source_type") or ""),
                    str(law.get("law_key") or ""),
                    str(article.get("article_match_key") or ""),
                )
            key = (jid, article_uid_value)
            edge = edge_map.setdefault(
                key,
                {
                    "jid": jid,
                    "article_uid": article_uid_value,
                    "law_name": str(law.get("law_name") or ""),
                    "article_no": str(article.get("article_no") or ""),
                    "citation_texts": set(),
                },
            )
            text = (
                resolved.citation_text
                or str(citation.get("text") or "")
                or f"{resolved.raw_law_name}{resolved.raw_article_no}"
            )
            if text:
                edge["citation_texts"].add(text)

    citation_edges = []
    for key in sorted(edge_map):
        edge = edge_map[key]
        citation_edges.append(
            {
                "jid": edge["jid"],
                "article_uid": edge["article_uid"],
                "law_name": edge["law_name"],
                "article_no": edge["article_no"],
                "citation_texts": sorted(edge["citation_texts"]),
                "import_run_id": run_id,
                "imported_at": imported,
            }
        )
    return {
        "profile": profile,
        "run_id": run_id,
        "parser_version": PARSER_VERSION,
        "imported_at": imported,
        "laws": law_nodes,
        "articles": article_rows,
        "judgments": judgment_nodes,
        "cites": citation_edges,
        "unresolved": unresolved,
        "summary": {
            "laws": len(law_nodes),
            "articles": len(article_rows),
            "judgments": len(judgment_nodes),
            "part_of": len(article_rows),
            "cites": len(citation_edges),
            "unresolved": len(unresolved),
            "manifest_judgments": source.total_manifest_jids,
            "missing_manifest_jids": len(source.missing_manifest_jids),
            "not_current_manifest_jids": len(source.not_current_manifest_jids),
            "excluded_chapter_rows": source.excluded_chapter_rows,
        },
        "missing_manifest_jids": list(source.missing_manifest_jids),
        "not_current_manifest_jids": list(source.not_current_manifest_jids),
        "excluded_chapter_rows": source.excluded_chapter_rows,
    }


def _ensure_profile_marker(session: Any, profile: str, run_id: str, imported_at: str) -> None:
    result = session.run(
        "MATCH (m:_GraphProfile) RETURN m.profile AS profile"
    )
    existing = {str(row.get("profile") or "") for row in result if row.get("profile")}
    if existing:
        if existing != {profile}:
            raise ProfileMismatchError(
                f"Neo4j profile marker 不符：target={profile}, found={sorted(existing)}"
            )
    else:
        count_row = session.run(
            "MATCH (n) WHERE NOT n:_GraphProfile RETURN count(n) AS count"
        ).single()
        count = int(count_row["count"] if count_row else 0)
        if count:
            raise ProfileMismatchError(
                f"Neo4j 容器非空但缺少 profile marker，拒絕寫入（noi={count} nodes）"
            )
        session.run(
            "MERGE (m:_GraphProfile {profile: $profile}) "
            "SET m.import_run_id = $run_id, m.imported_at = $imported_at",
            profile=profile,
            run_id=run_id,
            imported_at=imported_at,
        )


def _ensure_schema(session: Any) -> None:
    statements = [
        "CREATE CONSTRAINT judgment_law_uid IF NOT EXISTS FOR (n:Law) REQUIRE n.law_uid IS UNIQUE",
        "CREATE CONSTRAINT judgment_article_uid IF NOT EXISTS FOR (n:Article) REQUIRE n.article_uid IS UNIQUE",
        "CREATE CONSTRAINT judgment_judgment_jid IF NOT EXISTS FOR (n:Judgment) REQUIRE n.jid IS UNIQUE",
        "CREATE INDEX judgment_article_lookup IF NOT EXISTS FOR (n:Article) ON (n.source_type, n.law_key, n.article_match_key)",
    ]
    for statement in statements:
        session.run(statement)


def _run_write(session: Any, query: str, **params: Any) -> None:
    session.execute_write(lambda tx: tx.run(query, **params))


def _run_batch(session: Any, query: str, rows: List[Dict[str, Any]]) -> None:
    if not rows:
        return
    session.execute_write(lambda tx: tx.run(query, rows=rows))


def write_projection_to_neo4j(
    driver: Any,
    projection: Dict[str, Any],
    *,
    profile: str,
    batch_size: int = 500,
) -> Dict[str, int]:
    if driver is None:
        raise GraphImportError("缺少 Neo4j driver")
    run_id = projection["run_id"]
    imported_at = projection["imported_at"]
    size = max(1, int(batch_size))
    with driver.session() as session:
        _ensure_profile_marker(session, profile, run_id, imported_at)
        _ensure_schema(session)

        laws = projection["laws"]
        for index in range(0, len(laws), size):
            _run_batch(
                session,
                "UNWIND $rows AS row MERGE (l:Law {law_uid: row.law_uid}) SET l += row",
                laws[index : index + size],
            )
        articles = projection["articles"]
        for index in range(0, len(articles), size):
            batch = articles[index : index + size]
            _run_batch(
                session,
                """
                UNWIND $rows AS row
                MATCH (l:Law {law_uid: row.law_uid})
                MERGE (a:Article {article_uid: row.article_uid})
                SET a += row.properties
                MERGE (a)-[r:PART_OF {article_uid: row.article_uid, law_uid: row.law_uid}]->(l)
                SET r.import_run_id = row.import_run_id, r.imported_at = row.imported_at
                """,
                batch,
            )
        judgments = projection["judgments"]
        for index in range(0, len(judgments), size):
            batch = judgments[index : index + size]
            _run_batch(
                session,
                "UNWIND $rows AS row MERGE (j:Judgment {jid: row.jid}) SET j += row",
                batch,
            )
            jids = [item["jid"] for item in batch]
            _run_write(
                session,
                "UNWIND $jids AS jid MATCH (j:Judgment {jid: jid})-[r:CITES]->() DELETE r",
                jids=jids,
            )

        cites = projection["cites"]
        for index in range(0, len(cites), size):
            batch = cites[index : index + size]
            _run_batch(
                session,
                """
                UNWIND $rows AS row
                MATCH (j:Judgment {jid: row.jid})
                MATCH (a:Article {article_uid: row.article_uid})
                MERGE (j)-[r:CITES {jid: row.jid, article_uid: row.article_uid}]->(a)
                SET r.citation_texts = row.citation_texts,
                    r.import_run_id = row.import_run_id,
                    r.imported_at = row.imported_at
                """,
                batch,
            )

        # Remove nodes that were not refreshed by this run (stale removals/updates).
        _run_write(
            session,
            "MATCH (j:Judgment) WHERE j.import_run_id <> $run_id DETACH DELETE j",
            run_id=run_id,
        )
        _run_write(
            session,
            "MATCH (a:Article) WHERE a.import_run_id <> $run_id DETACH DELETE a",
            run_id=run_id,
        )
        _run_write(
            session,
            "MATCH (l:Law) WHERE l.import_run_id <> $run_id DETACH DELETE l",
            run_id=run_id,
        )
        _run_write(
            session,
            "MATCH (a:Article) WHERE NOT (a)-[:PART_OF]->(:Law) DETACH DELETE a",
        )
        counts = graph_counts(session)
    return counts


def graph_counts(session: Any) -> Dict[str, int]:
    counts: Dict[str, int] = {}
    for label in ("Law", "Article", "Judgment"):
        row = session.run(f"MATCH (n:{label}) RETURN count(n) AS count").single()
        counts[label] = int(row["count"] if row else 0)
    for rel in ("PART_OF", "CITES"):
        row = session.run(f"MATCH ()-[r:{rel}]->() RETURN count(r) AS count").single()
        counts[rel] = int(row["count"] if row else 0)
    duplicate_cites = session.run(
        "MATCH (j:Judgment)-[r:CITES]->(a:Article) "
        "WITH j.jid AS jid, a.article_uid AS article_uid, count(r) AS c "
        "WHERE c > 1 RETURN count(*) AS count"
    ).single()
    counts["duplicate_cites"] = int(duplicate_cites["count"] if duplicate_cites else 0)
    orphan_articles = session.run(
        "MATCH (a:Article) WHERE NOT (a)-[:PART_OF]->(:Law) RETURN count(a) AS count"
    ).single()
    counts["orphan_articles"] = int(orphan_articles["count"] if orphan_articles else 0)
    return counts


def _write_unresolved_reports(report_dir: Path, projection: Dict[str, Any]) -> None:
    report_dir.mkdir(parents=True, exist_ok=True)
    unresolved = projection["unresolved"]
    jsonl_path = report_dir / "unresolved.jsonl"
    with jsonl_path.open("w", encoding="utf-8") as handle:
        for item in unresolved:
            handle.write(json.dumps(item, ensure_ascii=False, sort_keys=True) + "\n")
    csv_path = report_dir / "unresolved.csv"
    fields = [
        "run_id",
        "profile",
        "jid",
        "raw_law_name",
        "raw_article_no",
        "reason",
        "candidate_law_keys",
        "source_content_hash",
    ]
    with csv_path.open("w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=fields)
        writer.writeheader()
        for item in unresolved:
            writer.writerow(
                {
                    **{key: item.get(key, "") for key in fields if key != "candidate_law_keys"},
                    "candidate_law_keys": ";".join(item.get("candidate_law_keys") or []),
                }
            )
    by_reason: Dict[str, int] = {}
    for item in unresolved:
        reason = str(item.get("reason") or "")
        by_reason[reason] = by_reason.get(reason, 0) + 1
    resolved_edges = int(projection["summary"].get("cites", 0))
    total_citations = resolved_edges + len(unresolved)
    ratio = (len(unresolved) / total_citations) if total_citations else 0.0
    lines = [
        "# Citation Graph Unresolved Summary",
        "",
        f"- run_id: `{projection['run_id']}`",
        f"- profile: `{projection['profile']}`",
        f"- parser_version: `{projection['parser_version']}`",
        f"- resolved CITES edges: {resolved_edges}",
        f"- unresolved citation items: {len(unresolved)}",
        f"- unresolved ratio: {ratio:.4%} ({len(unresolved)}/{total_citations})",
        "- Note: unresolved only covers parser-produced citation items that failed mapping; it does not measure parser recall/miss rate.",
        "",
        "| Reason | Count |",
        "|---|---:|",
    ]
    for reason, count in sorted(by_reason.items()):
        lines.append(f"| {reason} | {count} |")
    (report_dir / "summary.md").write_text("\n".join(lines) + "\n", encoding="utf-8")


def import_citation_graph(
    *,
    engine: Engine,
    manifest: Dict[str, Any],
    profile: str,
    driver: Any = None,
    run_id: Optional[str] = None,
    dry_run: bool = False,
    output_dir: Optional[Path] = None,
    batch_size: int = 500,
) -> Dict[str, Any]:
    if profile not in PROFILE_ISOLATION:
        raise GraphImportError(f"不支援的 profile：{profile}")
    manifest_profile = str(manifest.get("profile") or profile)
    if manifest_profile and manifest_profile != profile:
        raise ProfileMismatchError(
            f"manifest profile 不符：argument={profile}, manifest={manifest_profile}"
        )
    entries = manifest.get("judgments") or []
    jids = [
        str(entry.get("jid") if isinstance(entry, dict) else entry)
        for entry in entries
    ]
    run_id = run_id or datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    source = load_graph_source(engine, jids)
    projection = build_projection(source, profile=profile, run_id=run_id)
    report_dir = Path(output_dir) if output_dir else Path(".run/citation-graph") / run_id
    _write_unresolved_reports(report_dir, projection)
    result: Dict[str, Any] = {
        "profile": profile,
        "run_id": run_id,
        "mode": "dry-run" if dry_run else "import",
        "parser_version": PARSER_VERSION,
        "manifest_hash": manifest.get("manifest_hash", ""),
        "summary": projection["summary"],
        "missing_manifest_jids": projection["missing_manifest_jids"],
        "not_current_manifest_jids": projection["not_current_manifest_jids"],
        "outputs": {
            "detail_dir": str(report_dir),
            "unresolved_jsonl": str(report_dir / "unresolved.jsonl"),
            "unresolved_csv": str(report_dir / "unresolved.csv"),
            "unresolved_summary": str(report_dir / "summary.md"),
        },
    }
    if not dry_run:
        counts = write_projection_to_neo4j(
            driver,
            projection,
            profile=profile,
            batch_size=batch_size,
        )
        result["neo4j_counts"] = counts
    result_path = report_dir / ("import-result.json" if not dry_run else "dry-run-result.json")
    result["outputs"]["result_json"] = str(result_path)
    report_dir.mkdir(parents=True, exist_ok=True)
    result_path.write_text(
        json.dumps(result, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    return result


__all__ = [
    "GraphImportError",
    "GraphSource",
    "PARSER_VERSION",
    "ProfileMismatchError",
    "build_projection",
    "citations_hash",
    "graph_counts",
    "import_citation_graph",
    "load_graph_source",
    "write_projection_to_neo4j",
]
