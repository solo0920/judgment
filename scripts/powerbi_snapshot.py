#!/usr/bin/env python3
"""Capture live Judgment monitoring data for the Power BI monitoring report.

Workflow:
  1. Read API/admin/DB/Qdrant/Neo4j settings from the repo ``.env`` (never
     writing secrets into any output file).
  2. Fetch the monitoring API payloads into ``build/powerbi/live/``.
  3. Supplement with PostgreSQL aggregates, Qdrant collection stats and Neo4j
     citation-graph counts.
  4. Run ``powerbi_transform`` to produce ``build/powerbi/snapshot.json``.

The snapshot is embedded into the PBIP semantic model by
``scripts/powerbi_build.py``; the report itself never connects to live systems.
"""

from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_LIVE = REPO_ROOT / "build" / "powerbi" / "live"
DEFAULT_OUT = REPO_ROOT / "build" / "powerbi" / "snapshot.json"
DEFAULT_API = "http://127.0.0.1:9200"

ENDPOINTS = {
    "_api_status.json": "/api/status",
    "_api_processing.json": "/api/processing",
    "_api_updates_status.json": "/api/updates/status",
    "_api_quality_cached_true.json": "/api/quality?cached=true",
    "_api_versioning_summary.json": "/api/versioning/summary",
    "_api_benchmark_runs.json": "/api/benchmark/runs",
    "_api_benchmark_suites.json": "/api/benchmark/suites",
    "_api_rag_feedback_stats.json": "/api/rag/feedback/stats",
    "_api_rag_feedback_report.json": "/api/rag/feedback/report",
    "_api_rag_feedback_review-queue.json": "/api/rag/feedback/review-queue",
    "_api_rag_feedback_evaluations.json": "/api/rag/feedback/evaluations",
    "_api_rag_feedback_experiments.json": "/api/rag/feedback/experiments",
    "_api_rag_feedback-issues.json": "/api/rag/feedback-issues",
    "_api_question-bank_stats.json": "/api/question-bank/stats",
    "_api_question-bank_tags.json": "/api/question-bank/tags",
    "_api_rag_holdout-rotations.json": "/api/rag/holdout-rotations",
    "_api_rag_opencode_summary.json": "/api/rag/opencode/summary",
    "_api_rag_opencode_queue.json": "/api/rag/opencode/queue",
    "_api_performance.json": "/api/performance?page=1&page_size=25",
    "_api_system-usage.json": "/api/system-usage",
    "_api_llm_health.json": "/api/llm/health",
    "_api_llm_models.json": "/api/llm/models",
    "_api_rerank_status.json": "/api/rerank/status",
    "_api_llama-server_hosts.json": "/api/llama-server/hosts",
    "_api_admin_demo.json": "/api/admin/demo",
    "_api_admin_site.json": "/api/admin/site",
    "_api_admin_security-audit.json": "/api/admin/security-audit",
    "_api_test-mode.json": "/api/test-mode",
    "_api_test-runs.json": "/api/test-runs",
    "_api_catalog.json": "/api/catalog",
    "_api_index-versions.json": "/api/index-versions",
    "_api_judgment-download_status.json": "/api/judgment-download/status",
    "_api_courts_check.json": "/api/courts/check",
    "_api_law-versions_check.json": "/api/law-versions/check",
}


def load_env(path: Path = REPO_ROOT / ".env") -> dict[str, str]:
    values: dict[str, str] = {}
    if path.exists():
        for raw in path.read_text(encoding="utf-8").splitlines():
            line = raw.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            if line.startswith("export "):
                line = line[7:].lstrip()
            key, value = line.split("=", 1)
            value = value.strip()
            if len(value) >= 2 and value[0] == value[-1] and value[0] in "\"'":
                value = value[1:-1]
            values[key.strip()] = value
    for key, value in values.items():
        os.environ.setdefault(key, value)
    return values


def api_get(base: str, token: str, path: str, timeout: float = 120.0) -> dict:
    req = urllib.request.Request(
        base.rstrip("/") + path,
        headers={
            "Accept": "application/json",
            "X-Judgment-Admin-Token": token,
        },
    )
    last_error: Exception | None = None
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                body = resp.read()
            return json.loads(body)
        except (urllib.error.URLError, TimeoutError, json.JSONDecodeError) as exc:
            last_error = exc
            if attempt < 2:
                time.sleep(1.5 * (attempt + 1))
    raise SystemExit(f"failed to fetch {path}: {last_error}")


def fetch_live(env: dict[str, str], live_dir: Path, base: str) -> None:
    token = env.get("JUDGMENT_ADMIN_TOKEN", "").strip()
    if not token:
        raise SystemExit(
            "JUDGMENT_ADMIN_TOKEN is missing; set it in repo .env before capturing"
        )
    live_dir.mkdir(parents=True, exist_ok=True)
    for name, path in ENDPOINTS.items():
        payload = api_get(base, token, path)
        (live_dir / name).write_text(
            json.dumps(payload, ensure_ascii=False, indent=1), encoding="utf-8"
        )
        print(f"[snapshot] fetched {path} -> {name}")

    # Version audit: fetch the most recent window using the latest event id.
    summary = json.loads(
        (live_dir / "_api_versioning_summary.json").read_text(encoding="utf-8")
    )
    latest = int(summary.get("latest_event_id") or 0)
    since = max(0, latest - 100)
    audit = api_get(
        base, token, f"/api/versioning/audit?since_id={since}&limit=100"
    )
    (live_dir / "_api_versioning_audit_latest.json").write_text(
        json.dumps(audit, ensure_ascii=False, indent=1), encoding="utf-8"
    )
    print(
        f"[snapshot] fetched /api/versioning/audit?since_id={since} -> "
        f"{len(audit.get('events', []))} events"
    )


def collect_supplement(env: dict[str, str], live_dir: Path) -> None:
    supplement: dict = {}

    # --- PostgreSQL: version month top 12, legal index versions, aggregates ---
    dsn = env.get("DATABASE_URL", "").strip()
    if not dsn:
        raise SystemExit("DATABASE_URL is missing in .env")
    try:
        import psycopg
    except ImportError as exc:  # pragma: no cover - depends on local venv
        raise SystemExit(
            "psycopg is required for snapshot supplements; run with `uv run python`"
        ) from exc

    with psycopg.connect(dsn.replace("postgresql+psycopg://", "postgresql://")) as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                select issue_month,
                       count(*) filter (where change_type = 'added') as added,
                       count(*) filter (where change_type = 'modified') as modified,
                       count(*) filter (where change_type = 'removed') as removed
                from judgment_change_events
                group by issue_month
                order by (count(*)) desc, issue_month
                limit 12
                """
            )
            supplement["version_month_top"] = [
                {
                    "issue_month": r[0],
                    "added": int(r[1]),
                    "modified": int(r[2]),
                    "removed": int(r[3]),
                }
                for r in cur.fetchall()
            ]

            cur.execute(
                """
                select version_id, physical_collection, alias_name, build_mode,
                       embedding_model, law_count, article_count, indexed_count,
                       status, created_at, activated_at, retired_at
                from legal_article_index_versions
                order by version_id
                """
            )
            supplement["legal_index_versions"] = [
                {
                    "version_id": int(r[0]),
                    "physical_collection": r[1],
                    "alias_name": r[2],
                    "build_mode": r[3],
                    "embedding_model": r[4],
                    "law_count": int(r[5]),
                    "article_count": int(r[6]),
                    "indexed_count": int(r[7]),
                    "status": r[8],
                    "created_at": r[9].isoformat() if r[9] else "",
                    "activated_at": r[10].isoformat() if r[10] else "",
                    "retired_at": r[11].isoformat() if r[11] else "",
                }
                for r in cur.fetchall()
            ]

            cur.execute(
                """
                select count(*),
                       count(*) filter (where change_type = 'added'),
                       count(*) filter (where change_type = 'modified'),
                       count(*) filter (where change_type = 'removed'),
                       count(distinct issue_month),
                       min(issue_month),
                       max(issue_month),
                       count(*) filter (where is_formatting_only),
                       count(*) filter (
                           where changed_fields is not null
                             and changed_fields::text not in ('[]', 'null')
                       )
                from judgment_change_events
                """
            )
            row = cur.fetchone()
            counts = {
                "total": int(row[0]),
                "added": int(row[1]),
                "modified": int(row[2]),
                "removed": int(row[3]),
                "months_tracked": int(row[4]),
                "min_month": row[5] or "",
                "latest_month": row[6] or "",
                "formatting_only": int(row[7]),
                "changed_fields_events": int(row[8]),
            }
            if counts["latest_month"]:
                cur.execute(
                    """
                    select count(*) filter (where change_type = 'added'),
                           count(*) filter (where change_type = 'modified'),
                           count(*) filter (where change_type = 'removed')
                    from judgment_change_events
                    where issue_month = %s
                    """,
                    (counts["latest_month"],),
                )
                latest_row = cur.fetchone()
                counts["latest_month_added"] = int(latest_row[0])
                counts["latest_month_modified"] = int(latest_row[1])
                counts["latest_month_removed"] = int(latest_row[2])
            supplement["version_counts"] = counts
    print(
        "[snapshot] postgres supplement:",
        len(supplement["version_month_top"]),
        "months,",
        len(supplement["legal_index_versions"]),
        "legal versions",
    )

    # --- Qdrant collection stats ---
    qdrant_url = env.get("QDRANT_URL", "http://127.0.0.1:6333").rstrip("/")
    qdrant_key = env.get("QDRANT_API_KEY", "")
    qdrant_headers = {"api-key": qdrant_key} if qdrant_key else {}
    import httpx

    with httpx.Client(headers=qdrant_headers, timeout=20.0) as client:
        cols_resp = client.get(f"{qdrant_url}/collections")
        cols_resp.raise_for_status()
        names = [
            c["name"]
            for c in cols_resp.json()["result"]["collections"]
        ]
        collections = []
        for name in names:
            info = client.get(f"{qdrant_url}/collections/{name}")
            info.raise_for_status()
            result = info.json()["result"]
            vectors = (
                result.get("config", {})
                .get("params", {})
                .get("vectors", {})
            )
            if isinstance(vectors, dict) and "size" not in vectors:
                first = next(iter(vectors.values()), {}) if vectors else {}
                vector_size = int(first.get("size") or 0)
            else:
                vector_size = int(vectors.get("size") or 0) if isinstance(vectors, dict) else 0
            collections.append(
                {
                    "collection": name,
                    "points": int(result.get("points_count") or 0),
                    "status": result.get("status", ""),
                    "vector_size": vector_size,
                }
            )
    supplement["qdrant_collections"] = collections
    print("[snapshot] qdrant supplement:", len(collections), "collections")

    (live_dir / "_supplement.json").write_text(
        json.dumps(supplement, ensure_ascii=False, indent=1), encoding="utf-8"
    )

    # --- Neo4j citation graph stats (demo profile) ---
    try:
        from neo4j import GraphDatabase
    except ImportError as exc:  # pragma: no cover
        raise SystemExit(
            "neo4j driver is required for snapshot supplements; run with `uv run python`"
        ) from exc

    uri = env.get("NEO4J_URI", "bolt://127.0.0.1:7687")
    user = env.get("NEO4J_USER", "neo4j")
    password = env.get("NEO4J_PASSWORD", "")
    driver = GraphDatabase.driver(uri, auth=(user, password))
    with driver.session(database="neo4j") as session:
        labels = [
            {"label": r["label"], "count": int(r["count"])}
            for r in session.run(
                "MATCH (n) UNWIND labels(n) AS l "
                "RETURN l AS label, count(*) AS count ORDER BY count DESC"
            )
        ]
        relationships = [
            {"rel": r["rel"], "count": int(r["count"])}
            for r in session.run(
                "MATCH ()-[r]->() RETURN type(r) AS rel, count(*) AS count "
                "ORDER BY count DESC"
            )
        ]
        top_laws = [
            {
                "law": r["law"],
                "cites": int(r["cites"]),
                "articles": int(r["articles"]),
                "judgments": int(r["judgments"]),
            }
            for r in session.run(
                "MATCH (j:Judgment)-[:CITES]->(a:Article)-[:PART_OF]->(l:Law) "
                "WITH l, count(*) AS cites, count(DISTINCT a) AS articles, "
                "count(DISTINCT j) AS judgments "
                "RETURN l.law_name AS law, cites, articles, judgments "
                "ORDER BY cites DESC LIMIT 12"
            )
        ]
        top_articles = [
            {
                "law": r["law"],
                "article": r["article"],
                "cites": int(r["cites"]),
                "judgments": int(r["judgments"]),
            }
            for r in session.run(
                "MATCH (j:Judgment)-[:CITES]->(a:Article)-[:PART_OF]->(l:Law) "
                "RETURN l.law_name AS law, a.article_no AS article, "
                "count(*) AS cites, count(DISTINCT j) AS judgments "
                "ORDER BY cites DESC LIMIT 12"
            )
        ]
        law_sizes = [
            {"law": r["law"], "articles": int(r["articles"])}
            for r in session.run(
                "MATCH (l:Law)<-[:PART_OF]-(a:Article) "
                "RETURN l.law_name AS law, count(a) AS articles "
                "ORDER BY articles DESC LIMIT 12"
            )
        ]
        cite_row = session.run(
            "MATCH (j:Judgment) RETURN count(j) AS total, "
            "sum(CASE WHEN EXISTS { (j)-[:CITES]->() } THEN 1 ELSE 0 END) AS cited"
        ).single()
        cite_summary = {
            "total": int(cite_row["total"] or 0),
            "cited": int(cite_row["cited"] or 0),
        }
    driver.close()
    graph = {
        "checked_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "labels": labels,
        "relationships": relationships,
        "top_laws": top_laws,
        "top_articles": top_articles,
        "law_sizes": law_sizes,
        "cite_summary": cite_summary,
    }
    (live_dir / "_graph_stats.json").write_text(
        json.dumps(graph, ensure_ascii=False, indent=1), encoding="utf-8"
    )
    print(
        "[snapshot] neo4j supplement:",
        len(labels),
        "labels,",
        len(relationships),
        "relationships",
    )


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--api", default=os.environ.get("POWERBI_API_BASE", DEFAULT_API))
    parser.add_argument("--live-dir", default=str(DEFAULT_LIVE))
    parser.add_argument("--out", default=str(DEFAULT_OUT))
    parser.add_argument("--snapshot-at", default="")
    parser.add_argument("--skip-fetch", action="store_true")
    args = parser.parse_args()

    env = load_env()
    live_dir = Path(args.live_dir)
    if not args.skip_fetch:
        fetch_live(env, live_dir, args.api)
    collect_supplement(env, live_dir)

    transform = REPO_ROOT / "scripts" / "powerbi_transform.py"
    cmd = [
        sys.executable,
        str(transform),
        "--payload",
        str(live_dir),
        "--out",
        args.out,
    ]
    if args.snapshot_at:
        cmd += ["--snapshot-at", args.snapshot_at]
    subprocess.run(cmd, check=True)


if __name__ == "__main__":
    main()
