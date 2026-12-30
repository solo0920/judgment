#!/usr/bin/env python3
"""Import a sealed citation graph manifest into its isolated Neo4j profile."""

from __future__ import annotations

import argparse
import json
from pathlib import Path
from typing import Optional, Sequence
from urllib.parse import urlparse

from sqlalchemy import create_engine

from judgment.config import Settings
from judgment.graph.importer import import_citation_graph
from judgment.graph.queries import neo4j_connection_config

EXPECTED_PORTS = {
    "quality_sample_v1": 7688,
    "demo_securities_v1": 7687,
}


def _validate_target(profile: str, uri: str) -> None:
    expected_port = EXPECTED_PORTS.get(profile)
    if expected_port is None:
        raise SystemExit(f"不支援的 profile：{profile}")
    parsed = urlparse(uri)
    try:
        port = parsed.port
    except ValueError:
        port = None
    if port != expected_port:
        raise SystemExit(
            f"profile {profile} 必須連到 port {expected_port}，實際 {uri}"
        )
    for other, other_port in EXPECTED_PORTS.items():
        if other != profile and port == other_port:
            raise SystemExit(
                f"拒絕跨 profile 匯入：{profile} 不可使用 {other} 的 port {port}"
            )


def _build_driver(profile: str):
    config = neo4j_connection_config(profile)
    _validate_target(profile, config.uri)
    from neo4j import GraphDatabase

    return GraphDatabase.driver(config.uri, auth=(config.user, config.password))


def main(argv: Optional[Sequence[str]] = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--profile", choices=["quality_sample_v1", "demo_securities_v1"], required=True)
    parser.add_argument("--manifest", type=Path, required=True)
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--batch-size", type=int, default=500)
    parser.add_argument("--output-dir", type=Path, default=None)
    parser.add_argument("--run-id", default=None)
    args = parser.parse_args(argv)
    manifest = json.loads(args.manifest.read_text(encoding="utf-8"))
    manifest_profile = str(manifest.get("profile") or "")
    if manifest_profile and manifest_profile != args.profile:
        raise SystemExit(
            f"manifest profile 不符：argument={args.profile}, manifest={manifest_profile}"
        )
    settings = Settings.from_env()
    engine = create_engine(settings.database_url, future=True)
    driver = None
    try:
        if not args.dry_run:
            driver = _build_driver(args.profile)
        result = import_citation_graph(
            engine=engine,
            manifest=manifest,
            profile=args.profile,
            driver=driver,
            run_id=args.run_id,
            dry_run=args.dry_run,
            output_dir=args.output_dir,
            batch_size=args.batch_size,
        )
    finally:
        if driver is not None:
            driver.close()
        engine.dispose()
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
