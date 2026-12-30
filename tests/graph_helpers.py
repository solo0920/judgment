from __future__ import annotations

import os
from pathlib import Path
from typing import Any, Optional
from urllib.parse import urlparse

from sqlalchemy import create_engine
from sqlalchemy.engine import Engine

from judgment.config import Settings


class UnsafeGraphTestEnvironment(RuntimeError):
    """Raised when a destructive graph test targets a non-test resource."""


def assert_safe_test_database_url(url: str) -> None:
    value = str(url or "").strip()
    if not value:
        raise UnsafeGraphTestEnvironment("測試 DB URL 不可為空")
    configured = str(Settings.from_env().database_url or "").strip()
    if configured and value == configured:
        raise UnsafeGraphTestEnvironment(
            "拒絕對正式 DATABASE_URL 執行測試資料庫操作"
        )
    lower = value.lower()
    if lower.startswith("sqlite"):
        return
    test_url = os.getenv("TEST_DATABASE_URL", "").strip()
    if test_url and value == test_url:
        return
    db_name = urlparse(value).path.lstrip("/")
    if "test" not in db_name.lower():
        raise UnsafeGraphTestEnvironment(
            f"拒絕非測試資料庫：{db_name or value}"
        )


def assert_safe_test_neo4j_uri(uri: str) -> None:
    value = str(uri or "").strip()
    if not value:
        raise UnsafeGraphTestEnvironment("測試 Neo4j URI 不可為空")
    for env_name in ("NEO4J_URI", "NEO4J_QUALITY_URI"):
        if value == os.getenv(env_name, "").strip():
            raise UnsafeGraphTestEnvironment(
                f"拒絕連線到 profile/正式容器（{env_name}）"
            )
    test_uri = os.getenv("NEO4J_TEST_URI", "").strip()
    parsed = urlparse(value)
    port = parsed.port
    if test_uri and value == test_uri:
        return
    if port == 7689 or "test" in parsed.hostname.lower() if parsed.hostname else False:
        return
    raise UnsafeGraphTestEnvironment(
        f"拒絕非測試 Neo4j URI（只允許第三測試 fixture）：{value}"
    )


def make_sqlite_engine(tmp_path: Path, name: str = "graph-test.db") -> Engine:
    url = f"sqlite+pysqlite:///{tmp_path / name}"
    assert_safe_test_database_url(url)
    return create_engine(url, future=True)


def neo4j_test_driver() -> Optional[Any]:
    uri = os.getenv("NEO4J_TEST_URI", "").strip()
    password = os.getenv("NEO4J_TEST_PASSWORD", "").strip()
    if not uri or not password:
        return None
    assert_safe_test_neo4j_uri(uri)
    from neo4j import GraphDatabase

    user = os.getenv("NEO4J_TEST_USER", "neo4j").strip() or "neo4j"
    driver = GraphDatabase.driver(uri, auth=(user, password))
    try:
        driver.verify_connectivity()
    except Exception:
        driver.close()
        return None
    return driver
