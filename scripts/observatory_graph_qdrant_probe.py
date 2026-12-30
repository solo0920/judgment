#!/usr/bin/env python3
"""Read-only integration probe for the Observatory P4 Neo4j + Qdrant evidence.

Collects:
- Neo4j demo (demo_securities_v1) and quality (quality_sample_v1) profile counts,
  profile markers, coverage, and demo graph top nodes / 2-hop example paths.
- Qdrant version, aliases, collection metadata, small sample payload schema for
  active alias targets, and deterministic semantic search samples.
- Coverage percentages against the documented source corpora.

This script is READ-ONLY: Neo4j queries run in READ_ACCESS transactions using
only MATCH/RETURN, and Qdrant calls only use metadata/scroll/retrieve/search
endpoints. It never prints or writes QDRANT_API_KEY or Neo4j passwords.

Run:
    uv run python scripts/observatory_graph_qdrant_probe.py
Output:
    build/observatory/graph_qdrant.json
"""

from __future__ import annotations

import json
import os
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, Iterable, List, Optional

import httpx
from dotenv import load_dotenv
from neo4j import READ_ACCESS, GraphDatabase

ROOT = Path(__file__).resolve().parents[1]
ENV_PATH = ROOT / ".env"
OUTPUT_PATH = ROOT / "build" / "observatory" / "graph_qdrant.json"

# Documented source corpus totals (data/observatory_v1/README.md, data cutoff
# 2026-09-30; ontology contract 2026-12-27).
TOTAL_051_CURRENT_DOCS = 22_734_700
CURRENT_LAW_DOCUMENTS = 11_809
CURRENT_FORMAL_ARTICLES = 222_152
LAW_ARTICLE_VERSIONS_TOTAL = 762_381

NEO4J_PROFILES = {
    "demo": {"profile": "demo_securities_v1", "env_prefix": "NEO4J_"},
    "quality": {"profile": "quality_sample_v1", "env_prefix": "NEO4J_QUALITY_"},
}

# Deterministic baseline seeds (first IDs from an id-sorted scroll of the active
# aliases). If any ID is absent, the script falls back to sorted scroll IDs.
JUDGMENT_SEED_IDS = [
    "00000428-4729-59a9-8254-0baaaff2b61e",  # TPHV,108,上,1042,20200624,1
    "00000be2-33ad-5f55-8cb9-4799995d2b0d",  # TPDV,109,司票,4687,20200310,1
]
LEGAL_ARTICLE_SEED_IDS = [
    "00c0cf08-b565-55a4-ab22-c7e7ee6536ab",  # 證券交易法 第 50 條
]

MAX_SNIPPET = 200


def _utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def _pct(numerator: Optional[int], denominator: Optional[int]) -> Optional[float]:
    if numerator is None or not denominator:
        return None
    return round(float(numerator) / float(denominator) * 100.0, 4)


def _safe_uri(uri: str) -> str:
    """Redact any userinfo from a URI before recording it."""
    text = str(uri or "").strip()
    if "://" not in text:
        return text
    scheme, rest = text.split("://", 1)
    if "@" in rest:
        rest = rest.rsplit("@", 1)[1]
    return f"{scheme}://{rest}"


def _sanitize(message: Any, secrets: Iterable[str]) -> str:
    text = str(message)
    for secret in secrets:
        if secret and len(secret) >= 4:
            text = text.replace(secret, "***")
    return text[:400]


def _snippet(value: Any, limit: int = MAX_SNIPPET) -> str:
    text = " ".join(str(value or "").split())
    if len(text) <= limit:
        return text
    return text[: limit - 1].rstrip() + "…"


def _json_type(value: Any) -> str:
    if value is None:
        return "null"
    if isinstance(value, bool):
        return "boolean"
    if isinstance(value, (int, float)):
        return "number"
    if isinstance(value, str):
        return "string"
    if isinstance(value, list):
        return "array"
    if isinstance(value, dict):
        return "object"
    return type(value).__name__


# ---------------------------------------------------------------------------
# Neo4j (read-only)
# ---------------------------------------------------------------------------


def _neo4j_rows(session: Any, query: str, **params: Any) -> List[Dict[str, Any]]:
    def work(tx: Any) -> List[Dict[str, Any]]:
        return [dict(record) for record in tx.run(query, **params)]

    return session.execute_read(work)


def _neo4j_single(session: Any, query: str, **params: Any) -> Optional[Dict[str, Any]]:
    rows = _neo4j_rows(session, query, **params)
    return rows[0] if rows else None


def _int_row(row: Optional[Dict[str, Any]], key: str) -> int:
    if not row:
        return 0
    return int(row.get(key) or 0)


def _judgment_path_node(jid: str, jdate: Optional[str], court: Optional[str]) -> Dict[str, Any]:
    jyear = str(jdate or "")[:4] or None
    return {"label": "Judgment", "id": jid, "jyear": jyear, "court": court}


def _law_path_node(law_uid: str, law_name: str) -> Dict[str, Any]:
    return {"label": "Law", "id": law_uid, "name": law_name}


def _article_path_node(article_uid: str, article_no: str, law_name: Optional[str]) -> Dict[str, Any]:
    node: Dict[str, Any] = {
        "label": "Article",
        "id": article_uid,
        "article_no": article_no,
    }
    if law_name:
        node["law_name"] = law_name
    return node


def _edge(edge_type: str, from_label: str, from_id: str, to_label: str, to_id: str) -> Dict[str, Any]:
    return {
        "type": edge_type,
        "from": {"label": from_label, "id": from_id},
        "to": {"label": to_label, "id": to_id},
    }


def _collect_demo_paths(
    session: Any,
    top_laws: List[Dict[str, Any]],
    top_articles: List[Dict[str, Any]],
    top_judgments: List[Dict[str, Any]],
) -> List[Dict[str, Any]]:
    paths: List[Dict[str, Any]] = []

    # 1) Law-centered 2-hop: Law <-PART_OF- Article <-CITES- Judgment
    if top_laws:
        law = _neo4j_single(
            session,
            """
            MATCH (l:Law)
            OPTIONAL MATCH (a:Article)-[:PART_OF]->(l)
            OPTIONAL MATCH (j:Judgment)-[c:CITES]->(a)
            WITH l, count(DISTINCT a) AS article_count,
                 count(DISTINCT j) AS citing_judgment_count,
                 count(c) AS cites_edge_count
            RETURN l.law_uid AS law_uid, l.law_name AS law_name
            ORDER BY citing_judgment_count DESC, cites_edge_count DESC,
                     article_count DESC, l.law_name ASC, l.law_uid ASC
            LIMIT 1
            """,
        )
        if law:
            article = _neo4j_single(
                session,
                """
                MATCH (a:Article)-[:PART_OF]->(l:Law {law_uid: $law_uid})
                OPTIONAL MATCH (j:Judgment)-[c:CITES]->(a)
                WITH a, count(c) AS cited_by_judgments
                ORDER BY cited_by_judgments DESC, a.article_uid ASC
                LIMIT 1
                RETURN a.article_uid AS article_uid, a.article_no AS article_no,
                       cited_by_judgments
                """,
                law_uid=law["law_uid"],
            )
            if article:
                judgment = _neo4j_single(
                    session,
                    """
                    MATCH (j:Judgment)-[:CITES]->(a:Article {article_uid: $article_uid})
                    WITH DISTINCT j
                    MATCH (j)-[c:CITES]->()
                    WITH j, count(c) AS degree
                    ORDER BY degree DESC, j.jid ASC
                    LIMIT 1
                    RETURN j.jid AS jid, j.jdate AS jdate,
                           j.court_normalized AS court, degree
                    """,
                    article_uid=article["article_uid"],
                )
                if judgment:
                    law_id = str(law["law_uid"])
                    art_id = str(article["article_uid"])
                    jid = str(judgment["jid"])
                    paths.append(
                        {
                            "center": {
                                "label": "Law",
                                "id": law_id,
                                "name": law["law_name"],
                            },
                            "description": (
                                "Law-centered 2-hop: Law <-PART_OF- Article <-CITES- Judgment "
                                "(top law by citing judgments, its most-cited article, highest-degree citing judgment)"
                            ),
                            "nodes": [
                                _law_path_node(law_id, str(law["law_name"] or "")),
                                _article_path_node(
                                    art_id,
                                    str(article["article_no"] or ""),
                                    str(law["law_name"] or ""),
                                ),
                                _judgment_path_node(
                                    jid,
                                    judgment.get("jdate"),
                                    judgment.get("court"),
                                ),
                            ],
                            "edges": [
                                _edge("PART_OF", "Article", art_id, "Law", law_id),
                                _edge("CITES", "Judgment", jid, "Article", art_id),
                            ],
                        }
                    )

    # 2) Article-centered 2-hop: Judgment1 -CITES-> Article <-CITES- Judgment2
    if top_articles:
        top_article = top_articles[0]
        co_citers = _neo4j_rows(
            session,
            """
            MATCH (j:Judgment)-[:CITES]->(a:Article {article_uid: $article_uid})
            WITH DISTINCT j
            MATCH (j)-[c:CITES]->()
            WITH j, count(c) AS degree
            ORDER BY degree DESC, j.jid ASC
            LIMIT 2
            RETURN j.jid AS jid, j.jdate AS jdate,
                   j.court_normalized AS court, degree
            """,
            article_uid=top_article["article_uid"],
        )
        if len(co_citers) == 2:
            art_id = str(top_article["article_uid"])
            j1, j2 = co_citers
            j1_id, j2_id = str(j1["jid"]), str(j2["jid"])
            paths.append(
                {
                    "center": {
                        "label": "Article",
                        "id": art_id,
                        "article_no": top_article["article_no"],
                        "law_name": top_article.get("law_name"),
                    },
                    "description": (
                        "Article-centered 2-hop co-citation: "
                        "Judgment -CITES-> Article <-CITES- Judgment "
                        "(most-cited article, two highest-degree judgments citing it)"
                    ),
                    "nodes": [
                        _judgment_path_node(j1_id, j1.get("jdate"), j1.get("court")),
                        _article_path_node(
                            art_id,
                            str(top_article["article_no"] or ""),
                            str(top_article.get("law_name") or "") or None,
                        ),
                        _judgment_path_node(j2_id, j2.get("jdate"), j2.get("court")),
                    ],
                    "edges": [
                        _edge("CITES", "Judgment", j1_id, "Article", art_id),
                        _edge("CITES", "Judgment", j2_id, "Article", art_id),
                    ],
                }
            )

    # 3) Judgment-centered 2-hop: Article1 <-CITES- Judgment -CITES-> Article2
    if top_judgments:
        top_judgment = top_judgments[0]
        cited_articles = _neo4j_rows(
            session,
            """
            MATCH (j:Judgment {jid: $jid})-[c:CITES]->(a:Article)-[:PART_OF]->(l:Law)
            OPTIONAL MATCH (j2:Judgment)-[c2:CITES]->(a)
            WITH a, l, count(c2) AS cited_by_judgments
            ORDER BY cited_by_judgments DESC, a.article_uid ASC
            LIMIT 2
            RETURN a.article_uid AS article_uid, a.article_no AS article_no,
                   l.law_name AS law_name, cited_by_judgments
            """,
            jid=top_judgment["jid"],
        )
        if len(cited_articles) == 2:
            a1, a2 = cited_articles
            jid = str(top_judgment["jid"])
            a1_id, a2_id = str(a1["article_uid"]), str(a2["article_uid"])
            judge_node = _judgment_path_node(
                jid, top_judgment.get("jdate"), top_judgment.get("court")
            )
            paths.append(
                {
                    "center": {
                        "label": "Judgment",
                        "id": jid,
                        "jyear": judge_node.get("jyear"),
                        "court": judge_node.get("court"),
                    },
                    "description": (
                        "Judgment-centered 2-hop: Article <-CITES- Judgment -CITES-> Article "
                        "(highest-degree judgment and two of its most-cited articles)"
                    ),
                    "nodes": [
                        _article_path_node(
                            a1_id, str(a1["article_no"] or ""), str(a1.get("law_name") or "") or None
                        ),
                        judge_node,
                        _article_path_node(
                            a2_id, str(a2["article_no"] or ""), str(a2.get("law_name") or "") or None
                        ),
                    ],
                    "edges": [
                        _edge("CITES", "Judgment", jid, "Article", a1_id),
                        _edge("CITES", "Judgment", jid, "Article", a2_id),
                    ],
                }
            )

    return paths


def collect_neo4j_profile(label: str, spec: Dict[str, str], include_demo_details: bool) -> Dict[str, Any]:
    prefix = spec["env_prefix"]
    uri = os.getenv(prefix + "URI", "").strip()
    user = os.getenv(prefix + "USER", "neo4j").strip() or "neo4j"
    password = os.getenv(prefix + "PASSWORD", "").strip()
    result: Dict[str, Any] = {
        "profile": spec["profile"],
        "connected": False,
        "uri": _safe_uri(uri),
    }
    if not uri or not password:
        result["error"] = "not configured"
        return result

    driver = None
    try:
        driver = GraphDatabase.driver(
            uri,
            auth=(user, password),
            connection_timeout=5.0,
            max_transaction_retry_time=5.0,
        )
        with driver.session(default_access_mode=READ_ACCESS) as session:
            session.run("RETURN 1 AS ok").consume()

            node_rows = _neo4j_rows(
                session,
                """
                MATCH (n)
                UNWIND labels(n) AS label
                RETURN label, count(*) AS count
                ORDER BY count DESC, label ASC
                """,
            )
            node_counts: Dict[str, int] = {
                str(row["label"]): int(row["count"]) for row in node_rows
            }
            for expected in ("Law", "Article", "Judgment", "_GraphProfile"):
                node_counts.setdefault(expected, 0)

            rel_rows = _neo4j_rows(
                session,
                """
                MATCH ()-[r]->()
                RETURN type(r) AS type, count(*) AS count
                ORDER BY count DESC, type ASC
                """,
            )
            relationship_counts: Dict[str, int] = {
                str(row["type"]): int(row["count"]) for row in rel_rows
            }
            for expected in ("PART_OF", "CITES"):
                relationship_counts.setdefault(expected, 0)

            marker_rows = _neo4j_rows(
                session,
                "MATCH (m:_GraphProfile) RETURN properties(m) AS props ORDER BY m.profile ASC",
            )
            markers = [row["props"] for row in marker_rows if row.get("props")]
            profile_marker = markers[0] if markers else None

            judgment_total = node_counts["Judgment"]
            law_total = node_counts["Law"]
            article_total = node_counts["Article"]

            cited_row = _neo4j_single(
                session,
                """
                MATCH (j:Judgment)-[:CITES]->(a:Article)
                RETURN count(DISTINCT j) AS judgments_with_cites,
                       count(DISTINCT a) AS cited_articles
                """,
            )
            judgments_with_cites = _int_row(cited_row, "judgments_with_cites")
            cited_articles = _int_row(cited_row, "cited_articles")
            cited_laws = _int_row(
                _neo4j_single(
                    session,
                    """
                    MATCH (:Judgment)-[:CITES]->(:Article)-[:PART_OF]->(l:Law)
                    RETURN count(DISTINCT l) AS cited_laws
                    """,
                ),
                "cited_laws",
            )

            dup_cites = _int_row(
                _neo4j_single(
                    session,
                    """
                    MATCH (j:Judgment)-[r:CITES]->(a:Article)
                    WITH j.jid AS jid, a.article_uid AS article_uid, count(r) AS c
                    WHERE c > 1
                    RETURN count(*) AS count
                    """,
                ),
                "count",
            )
            orphan_articles = _int_row(
                _neo4j_single(
                    session,
                    """
                    MATCH (a:Article)
                    WHERE NOT (a)-[:PART_OF]->(:Law)
                    RETURN count(a) AS count
                    """,
                ),
                "count",
            )

            def property_coverage(label_name: str, fields: List[str]) -> Dict[str, int]:
                expressions = ", ".join(
                    f"count(CASE WHEN n.{field} IS NOT NULL AND n.{field} <> '' "
                    f"THEN 1 END) AS `{field}`"
                    for field in fields
                )
                row = _neo4j_single(
                    session,
                    f"MATCH (n:{label_name}) RETURN count(n) AS total, {expressions}",
                )
                data: Dict[str, int] = {"total": _int_row(row, "total")}
                for field in fields:
                    data[field] = _int_row(row, field)
                return data

            prop_cov = {
                "Judgment": property_coverage(
                    "Judgment",
                    ["jid", "jdate", "court_normalized", "issue_month", "citations_hash", "parser_version"],
                ),
                "Law": property_coverage(
                    "Law", ["law_uid", "law_name", "law_key", "source_type", "content_hash"]
                ),
                "Article": property_coverage(
                    "Article",
                    [
                        "article_uid",
                        "article_no",
                        "article_match_key",
                        "law_key",
                        "content_hash",
                    ],
                ),
            }

            result["connected"] = True
            result["profile_marker"] = profile_marker
            result["profile_markers"] = markers
            result["node_counts"] = node_counts
            result["relationship_counts"] = relationship_counts
            result["coverage"] = {
                "judgment_source_corpus_051_current_total": TOTAL_051_CURRENT_DOCS,
                "judgments_in_graph": judgment_total,
                "judgment_coverage_pct": _pct(judgment_total, TOTAL_051_CURRENT_DOCS),
                "judgments_with_cites": judgments_with_cites,
                "judgments_without_cites": max(0, judgment_total - judgments_with_cites),
                "judgments_with_cites_pct": _pct(judgments_with_cites, judgment_total),
                "cited_articles": cited_articles,
                "cited_laws": cited_laws,
                "law_documents_current_total": CURRENT_LAW_DOCUMENTS,
                "laws_in_graph": law_total,
                "law_coverage_pct": _pct(law_total, CURRENT_LAW_DOCUMENTS),
                "formal_articles_current_total": CURRENT_FORMAL_ARTICLES,
                "articles_in_graph": article_total,
                "article_coverage_pct": _pct(article_total, CURRENT_FORMAL_ARTICLES),
                "property_coverage": prop_cov,
                "integrity": {
                    "duplicate_cites": dup_cites,
                    "orphan_articles": orphan_articles,
                },
            }

            if include_demo_details:
                top_laws = _neo4j_rows(
                    session,
                    """
                    MATCH (l:Law)
                    OPTIONAL MATCH (a:Article)-[:PART_OF]->(l)
                    OPTIONAL MATCH (j:Judgment)-[c:CITES]->(a)
                    WITH l, count(DISTINCT a) AS article_count,
                         count(DISTINCT j) AS citing_judgment_count,
                         count(c) AS cites_edge_count
                    RETURN l.law_uid AS law_uid, l.law_name AS law_name,
                           l.source_type AS source_type,
                           article_count, citing_judgment_count, cites_edge_count
                    ORDER BY citing_judgment_count DESC, cites_edge_count DESC,
                             article_count DESC, law_name ASC, law_uid ASC
                    LIMIT 20
                    """,
                )
                top_laws = [
                    {
                        "law_uid": str(row["law_uid"]),
                        "law_name": row["law_name"],
                        "source_type": row.get("source_type"),
                        "article_count": int(row["article_count"]),
                        "citing_judgment_count": int(row["citing_judgment_count"]),
                        "cites_edge_count": int(row["cites_edge_count"]),
                    }
                    for row in top_laws
                ]

                top_articles_raw = _neo4j_rows(
                    session,
                    """
                    MATCH (j:Judgment)-[c:CITES]->(a:Article)
                    WITH a, count(c) AS cited_by_judgments
                    MATCH (a)-[:PART_OF]->(l:Law)
                    RETURN a.article_uid AS article_uid, a.article_no AS article_no,
                           l.law_name AS law_name, a.source_type AS source_type,
                           cited_by_judgments
                    ORDER BY cited_by_judgments DESC, law_name ASC,
                             article_no ASC, article_uid ASC
                    LIMIT 10
                    """,
                )
                top_articles = [
                    {
                        "article_uid": str(row["article_uid"]),
                        "article_no": row["article_no"],
                        "law_name": row["law_name"],
                        "source_type": row.get("source_type"),
                        "cited_by_judgments": int(row["cited_by_judgments"]),
                    }
                    for row in top_articles_raw
                ]

                top_judgments_raw = _neo4j_rows(
                    session,
                    """
                    MATCH (j:Judgment)
                    OPTIONAL MATCH (j)-[c:CITES]->(a:Article)
                    WITH j, count(DISTINCT a) AS degree,
                         count(DISTINCT c) AS cites_edges
                    RETURN j.jid AS jid, j.jdate AS jdate,
                           j.court_normalized AS court,
                           j.issue_month AS issue_month,
                           degree, cites_edges
                    ORDER BY degree DESC, cites_edges DESC, jid ASC
                    LIMIT 10
                    """,
                )
                top_judgments = [
                    {
                        "jid": str(row["jid"]),
                        "jyear": str(row.get("jdate") or "")[:4] or None,
                        "jdate": row.get("jdate"),
                        "court": row.get("court"),
                        "issue_month": row.get("issue_month"),
                        "degree": int(row["degree"]),
                    }
                    for row in top_judgments_raw
                ]

                result["top_laws_by_connections"] = top_laws
                result["top_cited_articles"] = top_articles
                result["top_judgments_by_degree"] = top_judgments
                result["example_2hop_paths"] = _collect_demo_paths(
                    session, top_laws, top_articles, top_judgments
                )

        driver.close()
    except Exception as exc:  # pragma: no cover - depends on live services
        if driver is not None:
            try:
                driver.close()
            except Exception:
                pass
        result["connected"] = False
        result["error"] = _sanitize(
            f"{type(exc).__name__}: {exc}", [password]
        )
    return result


# ---------------------------------------------------------------------------
# Qdrant (read-only)
# ---------------------------------------------------------------------------


class QdrantProbe:
    def __init__(self, base_url: str, api_key: str, timeout: float = 30.0) -> None:
        self.base_url = str(base_url or "").rstrip("/")
        self.api_key = str(api_key or "")
        self.timeout = float(timeout)
        self._secrets = [self.api_key]

    def request(
        self,
        method: str,
        path: str,
        *,
        json_body: Optional[Dict[str, Any]] = None,
        params: Optional[Dict[str, Any]] = None,
        timeout: Optional[float] = None,
    ) -> Dict[str, Any]:
        headers = {"api-key": self.api_key} if self.api_key else {}
        try:
            response = httpx.request(
                method,
                f"{self.base_url}{path}",
                headers=headers,
                json=json_body,
                params=params,
                timeout=timeout or self.timeout,
            )
            response.raise_for_status()
            return response.json()
        except httpx.HTTPStatusError as exc:
            detail = _sanitize(exc.response.text, self._secrets)
            raise RuntimeError(
                f"Qdrant HTTP {exc.response.status_code} on {path}: {detail}"
            ) from exc
        except Exception as exc:
            raise RuntimeError(
                _sanitize(f"Qdrant request failed on {path}: {type(exc).__name__}: {exc}", self._secrets)
            ) from exc


def _vector_config_summary(vectors_cfg: Any) -> Dict[str, Any]:
    if isinstance(vectors_cfg, dict) and "size" in vectors_cfg:
        summary = {
            "size": vectors_cfg.get("size"),
            "distance": vectors_cfg.get("distance"),
        }
        if "on_disk" in vectors_cfg:
            summary["on_disk"] = vectors_cfg.get("on_disk")
        return summary
    if isinstance(vectors_cfg, dict):
        result: Dict[str, Any] = {}
        for name in sorted(vectors_cfg):
            value = vectors_cfg[name]
            if isinstance(value, dict):
                item = {
                    "size": value.get("size"),
                    "distance": value.get("distance"),
                }
                if "on_disk" in value:
                    item["on_disk"] = value.get("on_disk")
                result[str(name)] = item
        return result
    return {}


def _payload_schema_from_points(points: List[Dict[str, Any]]) -> Dict[str, Any]:
    counts: Dict[str, int] = {}
    types: Dict[str, set[str]] = {}
    for point in points:
        payload = point.get("payload")
        if not isinstance(payload, dict):
            continue
        for key, value in payload.items():
            counts[key] = counts.get(key, 0) + 1
            types.setdefault(key, set()).add(_json_type(value))
    return {
        "sampled_points": len(points),
        "keys": {
            key: {
                "present": counts[key],
                "types": sorted(types[key]),
            }
            for key in sorted(counts)
        },
    }


def _format_judgment_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    jdate = payload.get("jdate")
    jyear = payload.get("source_year") or (str(jdate)[:4] if jdate else None)
    return {
        "jid": payload.get("jid"),
        "title": payload.get("title"),
        "court": payload.get("court"),
        "jyear": jyear,
        "jdate": jdate,
        "snippet": _snippet(payload.get("snippet")),
    }


def _format_legal_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    return {
        "law_name": payload.get("law_name"),
        "article_no": payload.get("article_no"),
        "source_type": payload.get("source_type"),
        "law_level": payload.get("law_level"),
        "law_category": payload.get("law_category"),
        "snippet": _snippet(payload.get("article_content")),
    }


def _fetch_point(probe: QdrantProbe, alias: str, point_id: str) -> Optional[Dict[str, Any]]:
    try:
        payload = probe.request(
            "GET",
            f"/collections/{alias}/points/{point_id}",
            params={"with_vector": "true", "with_payload": "true"},
            timeout=30.0,
        )
        result = payload.get("result")
        return result if isinstance(result, dict) else None
    except Exception:
        return None


def _scroll_point_ids(
    probe: QdrantProbe,
    alias: str,
    *,
    limit: int = 32,
    query_filter: Optional[Dict[str, Any]] = None,
) -> List[str]:
    body: Dict[str, Any] = {
        "limit": max(1, int(limit)),
        "with_payload": False,
        "with_vector": False,
    }
    if query_filter:
        body["filter"] = query_filter
    payload = probe.request(
        "POST",
        f"/collections/{alias}/points/scroll",
        json_body=body,
        timeout=30.0,
    )
    points = (payload.get("result") or {}).get("points") or []
    return sorted(str(point.get("id")) for point in points if point.get("id") is not None)


def _collect_semantic_sample(
    probe: QdrantProbe,
    *,
    alias: str,
    target_collection: str,
    kind: str,
    preferred_ids: List[str],
    desired_count: int,
    fallback_filter: Optional[Dict[str, Any]] = None,
) -> List[Dict[str, Any]]:
    formatter = _format_judgment_payload if kind == "judgment" else _format_legal_payload
    selected: List[Dict[str, Any]] = []
    used_ids: set[str] = set()

    for seed_id in preferred_ids:
        if len(selected) >= desired_count:
            break
        point = _fetch_point(probe, alias, seed_id)
        if point and point.get("vector") is not None:
            selected.append(point)
            used_ids.add(seed_id)

    if len(selected) < desired_count:
        try:
            fallback_ids = _scroll_point_ids(
                probe,
                alias,
                limit=max(32, desired_count * 8),
                query_filter=fallback_filter,
            )
        except Exception:
            fallback_ids = []
        for seed_id in fallback_ids:
            if len(selected) >= desired_count:
                break
            if seed_id in used_ids:
                continue
            point = _fetch_point(probe, alias, seed_id)
            if point and point.get("vector") is not None:
                selected.append(point)
                used_ids.add(seed_id)

    samples: List[Dict[str, Any]] = []
    for point in selected:
        seed_id = str(point.get("id"))
        raw_vector = point.get("vector")
        if isinstance(raw_vector, dict):
            first_key = sorted(raw_vector)[0]
            vector = raw_vector[first_key]
            vector_name: Optional[str] = str(first_key)
        elif isinstance(raw_vector, list):
            vector = raw_vector
            vector_name = None
        else:
            vector = None
            vector_name = None
        if not isinstance(vector, list) or not vector:
            continue
        vector_dim = len(vector)

        search_payload = probe.request(
            "POST",
            f"/collections/{alias}/points/search",
            json_body={
                "vector": vector,
                "limit": 6,
                "with_payload": True,
                "with_vector": False,
            },
            timeout=60.0,
        )
        hits = (search_payload.get("result") or [])
        neighbors: List[Dict[str, Any]] = []
        for hit in hits:
            if str(hit.get("id")) == seed_id:
                continue
            neighbors.append(
                {
                    "rank": len(neighbors) + 1,
                    "id": str(hit.get("id")),
                    "score": round(float(hit.get("score") or 0.0), 6),
                    "payload": formatter(hit.get("payload") or {}),
                }
            )
            if len(neighbors) >= 5:
                break

        seed_payload = point.get("payload") or {}
        sample: Dict[str, Any] = {
            "sample_type": (
                "judgment_semantic_retrieval"
                if kind == "judgment"
                else "legal_article_semantic_retrieval"
            ),
            "alias": alias,
            "collection": target_collection,
            "query_endpoint": f"POST /collections/{alias}/points/search",
            "seed": {
                "id": seed_id,
                "vector_name": vector_name,
                "vector_dim": vector_dim,
                "payload": formatter(seed_payload),
            },
            "top_k": len(neighbors),
            "neighbors": neighbors,
        }
        samples.append(sample)
    return samples


def collect_qdrant(api_key: str) -> Dict[str, Any]:
    base_url = os.getenv("QDRANT_URL", "").strip().rstrip("/")
    result: Dict[str, Any] = {
        "url": base_url,
        "connected": False,
        "aliases": {},
        "collections": {},
        "samples": [],
        "coverage": {},
    }
    if not base_url:
        result["error"] = "QDRANT_URL not configured"
        return result

    probe = QdrantProbe(base_url, api_key)
    try:
        version_payload = probe.request("GET", "/", timeout=8.0)
        result["version"] = version_payload.get("version")

        aliases_payload = probe.request("GET", "/aliases", timeout=8.0)
        alias_items = [
            {
                "alias_name": str(item.get("alias_name") or ""),
                "collection_name": str(item.get("collection_name") or ""),
            }
            for item in (aliases_payload.get("result") or {}).get("aliases") or []
            if isinstance(item, dict)
        ]
        alias_map = {
            item["alias_name"]: item["collection_name"]
            for item in alias_items
            if item["alias_name"] and item["collection_name"]
        }
        result["aliases"] = alias_map
        result["aliases_detail"] = alias_items

        collections_payload = probe.request("GET", "/collections", timeout=10.0)
        collection_names = [
            str(item.get("name"))
            for item in (collections_payload.get("result") or {}).get("collections") or []
            if isinstance(item, dict) and item.get("name")
        ]
        for target in alias_map.values():
            if target not in collection_names:
                collection_names.append(target)
        collection_names = sorted(dict.fromkeys(collection_names))

        aliases_by_collection: Dict[str, List[str]] = {}
        for alias_name, collection_name in alias_map.items():
            aliases_by_collection.setdefault(collection_name, []).append(alias_name)

        # Collect aliases that are the active targets for judgment/article indexes.
        active_alias_for_collection: Dict[str, str] = {}
        for alias_name, collection_name in alias_map.items():
            active_alias_for_collection.setdefault(collection_name, alias_name)

        collections: Dict[str, Dict[str, Any]] = {}
        for name in collection_names:
            info_payload = probe.request("GET", f"/collections/{name}", timeout=15.0)
            info = info_payload.get("result") or {}
            config = info.get("config") or {}
            params = config.get("params") or {}
            vectors_cfg = params.get("vectors") or {}
            vectors_summary = _vector_config_summary(vectors_cfg)
            vector_size: Optional[int] = None
            distance: Optional[str] = None
            if "size" in vectors_summary:
                vector_size = vectors_summary.get("size")
                distance = vectors_summary.get("distance")
            elif isinstance(vectors_summary, dict) and vectors_summary:
                first_name = sorted(vectors_summary)[0]
                vector_size = vectors_summary[first_name].get("size")
                distance = vectors_summary[first_name].get("distance")

            payload_schema = info.get("payload_schema") or {}
            entry: Dict[str, Any] = {
                "status": info.get("status"),
                "points_count": info.get("points_count"),
                "vectors_count": info.get("vectors_count"),
                "indexed_vectors_count": info.get("indexed_vectors_count"),
                "segments_count": info.get("segments_count"),
                "vector_size": vector_size,
                "distance": distance,
                "vectors": vectors_summary,
                "aliases": sorted(aliases_by_collection.get(name, [])),
                "is_active_alias_target": bool(aliases_by_collection.get(name)),
                "indexed_payload_schema_keys": sorted(str(key) for key in payload_schema),
            }
            collections[name] = entry

        # Small sample scroll for active target collections only.
        for target_collection in sorted(set(alias_map.values())):
            alias_name = active_alias_for_collection.get(target_collection)
            if not alias_name or target_collection not in collections:
                continue
            try:
                scroll_payload = probe.request(
                    "POST",
                    f"/collections/{alias_name}/points/scroll",
                    json_body={
                        "limit": 20,
                        "with_payload": True,
                        "with_vector": False,
                    },
                    timeout=30.0,
                )
                points = (scroll_payload.get("result") or {}).get("points") or []
                sample_schema = _payload_schema_from_points(points)
                sample_schema["alias"] = alias_name
                collections[target_collection]["payload_schema_from_sample"] = sample_schema
            except Exception as exc:
                collections[target_collection]["payload_schema_from_sample_error"] = _sanitize(
                    f"{type(exc).__name__}: {exc}", probe._secrets
                )

        result["collections"] = collections
        result["connected"] = True

        samples: List[Dict[str, Any]] = []
        judgments_alias = "judgments_current"
        legal_alias = "legal_articles_current"
        if judgments_alias in alias_map:
            samples.extend(
                _collect_semantic_sample(
                    probe,
                    alias=judgments_alias,
                    target_collection=alias_map[judgments_alias],
                    kind="judgment",
                    preferred_ids=JUDGMENT_SEED_IDS,
                    desired_count=2,
                )
            )
        if legal_alias in alias_map:
            samples.extend(
                _collect_semantic_sample(
                    probe,
                    alias=legal_alias,
                    target_collection=alias_map[legal_alias],
                    kind="legal_article",
                    preferred_ids=LEGAL_ARTICLE_SEED_IDS,
                    desired_count=1,
                    fallback_filter={
                        "must": [
                            {"key": "law_name", "match": {"value": "證券交易法"}}
                        ]
                    },
                )
            )
        result["samples"] = samples

        judgments_target = alias_map.get(judgments_alias)
        legal_target = alias_map.get(legal_alias)
        judgment_points = (
            collections.get(judgments_target, {}).get("points_count")
            if judgments_target
            else None
        )
        legal_points = (
            collections.get(legal_target, {}).get("points_count")
            if legal_target
            else None
        )
        result["coverage"] = {
            "judgments": {
                "alias": judgments_alias,
                "collection": judgments_target,
                "indexed_points": judgment_points,
                "source_051_current_total": TOTAL_051_CURRENT_DOCS,
                "coverage_pct": _pct(
                    int(judgment_points) if judgment_points is not None else None,
                    TOTAL_051_CURRENT_DOCS,
                ),
                "source_note": (
                    "Qdrant judgments index covers the 4.7M financial/citation-matched "
                    "current judgments (citation/matched_laws subset), not all "
                    "22,734,700 051 current docs; documents outside that subset are not "
                    "vector-indexed."
                ),
            },
            "legal_articles": {
                "alias": legal_alias,
                "collection": legal_target,
                "indexed_points": legal_points,
                "source_law_article_versions_total": LAW_ARTICLE_VERSIONS_TOTAL,
                "coverage_pct_of_law_article_versions": _pct(
                    int(legal_points) if legal_points is not None else None,
                    LAW_ARTICLE_VERSIONS_TOTAL,
                ),
                "current_formal_articles_total": CURRENT_FORMAL_ARTICLES,
                "coverage_pct_of_current_formal_articles": _pct(
                    int(legal_points) if legal_points is not None else None,
                    CURRENT_FORMAL_ARTICLES,
                ),
                "current_law_documents_total": CURRENT_LAW_DOCUMENTS,
                "source_note": (
                    "law_article_versions total 762,381 counts rows across versions "
                    "(including historical and chapter rows); Qdrant indexes current "
                    "formal articles only (ontology snapshot 222,152 formal articles; "
                    "11,809 current law_documents)."
                ),
            },
        }
    except Exception as exc:
        result["connected"] = False
        result["error"] = _sanitize(
            f"{type(exc).__name__}: {exc}", [api_key]
        )
    return result


def main() -> int:
    load_dotenv(ENV_PATH)

    neo4j_result: Dict[str, Any] = {}
    for label, spec in NEO4J_PROFILES.items():
        neo4j_result[label] = collect_neo4j_profile(
            label, spec, include_demo_details=(label == "demo")
        )

    qdrant_result = collect_qdrant(os.getenv("QDRANT_API_KEY", "").strip())

    notes = [
        "Read-only probe: Neo4j queries run in READ_ACCESS transactions using only MATCH/RETURN; Qdrant calls use metadata, scroll, retrieve, and search endpoints only. No writes were made.",
        "Neo4j schema follows src/judgment/graph/ontology.py and importer.py: labels Law, Article, Judgment plus _GraphProfile marker; relationships PART_OF (Article->Law) and CITES (Judgment->Article). No full text is stored in Neo4j; Judgment has jid/jdate/court_normalized/issue_month metadata.",
        "Neo4j demo_securities_v1 is the 證券交易法 demonstration projection (20,808 judgments) while quality_sample_v1 is a 1,000-judgment stratified sample. Both profiles include the full current Law/Article reference snapshot (11,809 Laws, 222,152 Articles). Neither covers the full 22,734,700 051 current judgment corpus or the 4,714,967 financial/citation-matched pool; percentages measure graph projection coverage, not model accuracy.",
        "Judgment coverage denominators: 22,734,700 = 051 current judgment docs from data/observatory_v1/README.md and obs_data.js (data cutoff 2026-09-30; export 2026-12-29).",
        "Neo4j 2-hop path nodes are restricted to id/name/law_name/article_no/jyear/court metadata; Article law_name is display metadata resolved through PART_OF because Article nodes do not store law_name.",
        "Qdrant aliases map judgments_current -> judgments_v005 and legal_articles_current -> legal_articles_v007 (Qdrant 1.19.1). Old/other collections are listed for inventory only and were not used for semantic samples.",
        "Qdrant semantic samples use deterministic baseline point IDs (first IDs from an id-sorted scroll, with sorted-scroll fallback) fetched with with_vector=true and with_payload=true, then POST /collections/{alias}/points/search with the seed vector; the seed is excluded and top 5 neighbors are recorded with scores and payload snippets capped at 200 characters.",
        "Qdrant legal_articles_v007 has 222,144 points: 29.13% of all 762,381 law_article_versions rows and 99.9964% of the 222,152 current formal articles. Judgments_v005 has 4,714,967 points: 20.74% of 22,734,700 051 current docs (the queued source is the 4.7M financial/citation-matched subset).",
        "All Qdrant collection counts are points_count from GET /collections/{name}; vectors_count is recorded if the server returns it (Qdrant 1.19.1 returns points_count/indexed_vectors_count).",
    ]

    output = {
        "generated_at": _utc_now_iso(),
        "neo4j": neo4j_result,
        "qdrant": qdrant_result,
        "notes": notes,
    }
    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT_PATH.write_text(
        json.dumps(output, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    demo = neo4j_result.get("demo", {})
    quality = neo4j_result.get("quality", {})
    print(f"wrote {OUTPUT_PATH}")
    print(
        "neo4j demo:",
        "connected=" + str(demo.get("connected")),
        "nodes=" + str(demo.get("node_counts")),
        "rels=" + str(demo.get("relationship_counts")),
    )
    print(
        "neo4j quality:",
        "connected=" + str(quality.get("connected")),
        "nodes=" + str(quality.get("node_counts")),
        "rels=" + str(quality.get("relationship_counts")),
    )
    print(
        "qdrant:",
        "connected=" + str(qdrant_result.get("connected")),
        "version=" + str(qdrant_result.get("version")),
        "aliases=" + str(qdrant_result.get("aliases")),
        "collections=" + str(len(qdrant_result.get("collections", {}))),
        "samples=" + str(len(qdrant_result.get("samples", []))),
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
