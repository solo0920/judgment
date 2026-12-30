#!/usr/bin/env python3
"""Audit citation graph projection completeness against PostgreSQL."""

from __future__ import annotations

import argparse
import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, Optional, Sequence

from sqlalchemy import create_engine, func, select

from judgment.config import Settings
from judgment.graph.importer import (
    PARSER_VERSION,
    build_projection,
    graph_counts,
    load_graph_source,
)
from judgment.graph.queries import neo4j_connection_config
from judgment.models import JudgmentDocument, LawArticleVersion, LawDatasetVersion, LawDocument

EXPECTED_PORTS = {"quality_sample_v1": 7688, "demo_securities_v1": 7687}


def _validate_profile_uri(profile: str, uri: str) -> None:
    from urllib.parse import urlparse

    parsed = urlparse(uri)
    try:
        port = parsed.port
    except ValueError:
        port = None
    if port != EXPECTED_PORTS.get(profile):
        raise SystemExit(f"profile {profile} 必須使用 port {EXPECTED_PORTS.get(profile)}，實際 {uri}")


def audit_graph(
    *,
    profile: str,
    manifest_path: Path,
    output_dir: Path,
    dry_run: bool = False,
) -> Dict[str, Any]:
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    settings = Settings.from_env()
    engine = create_engine(settings.database_url, future=True)
    report: Dict[str, Any] = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "profile": profile,
        "manifest": str(manifest_path),
        "manifest_hash": manifest.get("manifest_hash", ""),
        "parser_version": PARSER_VERSION,
        "dry_run": bool(dry_run),
    }
    try:
        with engine.connect() as connection:
            report["postgres_counts"] = {
                "Law": int(
                    connection.execute(
                        select(func.count()).select_from(LawDocument).where(LawDocument.is_current.is_(True))
                    ).scalar_one()
                ),
                "Article": int(
                    connection.execute(
                        select(func.count())
                        .select_from(LawArticleVersion)
                        .join(LawDocument, LawDocument.id == LawArticleVersion.law_id)
                        .join(
                            LawDatasetVersion,
                            LawDatasetVersion.id == LawArticleVersion.law_version_id,
                        )
                        .where(
                            LawDocument.is_current.is_(True),
                            LawDatasetVersion.is_current.is_(True),
                            LawArticleVersion.article_type == "A",
                            func.trim(func.coalesce(LawArticleVersion.article_no, "")) != "",
                        )
                    ).scalar_one()
                ),
                "current_judgments": int(
                    connection.execute(
                        select(func.count())
                        .select_from(JudgmentDocument)
                        .where(JudgmentDocument.is_current.is_(True))
                    ).scalar_one()
                ),
            }
        source = load_graph_source(
            engine,
            [
                str(entry.get("jid") if isinstance(entry, dict) else entry)
                for entry in manifest.get("judgments") or []
            ],
        )
        projection = build_projection(
            source,
            profile=profile,
            run_id="audit-projection",
        )
        report["expected_projection"] = {
            **projection["summary"],
            "unresolved_by_reason": {
                reason: sum(
                    1 for item in projection["unresolved"] if item["reason"] == reason
                )
                for reason in sorted(
                    {item["reason"] for item in projection["unresolved"]}
                )
            },
            "unresolved_ratio": (
                len(projection["unresolved"])
                / (
                    int(projection["summary"]["cites"])
                    + len(projection["unresolved"])
                )
                if (int(projection["summary"]["cites"]) + len(projection["unresolved"]))
                else 0.0
            ),
        }
        report["neo4j_counts"] = None
        report["warnings"] = []
        if not dry_run:
            config = neo4j_connection_config(profile)
            _validate_profile_uri(profile, config.uri)
            from neo4j import GraphDatabase

            driver = GraphDatabase.driver(
                config.uri, auth=(config.user, config.password)
            )
            try:
                with driver.session() as session:
                    marker = list(
                        session.run(
                            "MATCH (m:_GraphProfile) RETURN m.profile AS profile"
                        )
                    )
                    profiles = {
                        str(row.get("profile"))
                        for row in marker
                        if row.get("profile")
                    }
                    if profiles != {profile}:
                        raise SystemExit(
                            f"profile marker 不符：target={profile}, found={sorted(profiles)}"
                        )
                    report["neo4j_counts"] = graph_counts(session)
            finally:
                driver.close()
        else:
            report["warnings"].append("dry-run: Neo4j was not queried or modified")
    finally:
        engine.dispose()
    output_dir.mkdir(parents=True, exist_ok=True)
    json_path = output_dir / "audit-report.json"
    json_path.write_text(
        json.dumps(report, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    lines = [
        "# Citation Graph Audit",
        "",
        f"- Profile: `{profile}`",
        f"- Manifest: `{manifest_path}`",
        f"- Dry-run: {dry_run}",
        f"- PostgreSQL Law / Article: {report['postgres_counts']['Law']} / {report['postgres_counts']['Article']}",
        f"- Expected projection: {json.dumps(report['expected_projection'], ensure_ascii=False)}",
    ]
    if report.get("neo4j_counts"):
        lines.append(f"- Neo4j counts: {json.dumps(report['neo4j_counts'], ensure_ascii=False)}")
    (output_dir / "audit-report.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    return report


def main(argv: Optional[Sequence[str]] = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--profile", choices=["quality_sample_v1", "demo_securities_v1"], required=True)
    parser.add_argument("--manifest", type=Path, required=True)
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--output-dir", type=Path, required=True)
    args = parser.parse_args(argv)
    report = audit_graph(
        profile=args.profile,
        manifest_path=args.manifest,
        output_dir=args.output_dir,
        dry_run=args.dry_run,
    )
    print(
        json.dumps(
            {
                "profile": report["profile"],
                "expected_projection": report["expected_projection"],
                "neo4j_counts": report.get("neo4j_counts"),
                "output": str(args.output_dir / "audit-report.json"),
            },
            ensure_ascii=False,
            indent=2,
        )
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
