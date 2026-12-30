from __future__ import annotations

from pathlib import Path

import pytest

from judgment.graph.ontology import article_uid, law_uid
from judgment.graph.resolver import CitationResolver, normalize_law_name

from tests.graph_helpers import (
    UnsafeGraphTestEnvironment,
    assert_safe_test_database_url,
    assert_safe_test_neo4j_uri,
)


def _snapshot():
    laws = [
        {
            "law_uid": law_uid("law", "證券交易法"),
            "source_type": "law",
            "law_key": "證券交易法",
            "law_name": "證券交易法",
        },
        {
            "law_uid": law_uid("law", "銀行法"),
            "source_type": "law",
            "law_key": "銀行法",
            "law_name": "銀行法",
        },
        {
            "law_uid": law_uid("order", "重名辦法"),
            "source_type": "order",
            "law_key": "重名辦法",
            "law_name": "重名辦法",
        },
        {
            "law_uid": law_uid("law", "重名辦法"),
            "source_type": "law",
            "law_key": "重名辦法",
            "law_name": "重名辦法",
        },
    ]
    articles = [
        {
            "article_uid": article_uid("law", "證券交易法", "第157-1條"),
            "law_uid": law_uid("law", "證券交易法"),
            "source_type": "law",
            "law_key": "證券交易法",
            "article_match_key": "第157-1條",
            "article_key": "第157-1條",
            "article_no": "第157-1條",
            "article_type": "A",
        },
        {
            "article_uid": article_uid("law", "證券交易法", "第171條"),
            "law_uid": law_uid("law", "證券交易法"),
            "source_type": "law",
            "law_key": "證券交易法",
            "article_match_key": "第171條",
            "article_key": "第171條",
            "article_no": "第171條",
            "article_type": "A",
        },
        {
            "article_uid": article_uid("law", "銀行法", "第125條"),
            "law_uid": law_uid("law", "銀行法"),
            "source_type": "law",
            "law_key": "銀行法",
            "article_match_key": "第125條",
            "article_key": "第125條",
            "article_no": "第125條",
            "article_type": "A",
        },
    ]
    return CitationResolver(laws, articles)


def test_resolver_normalizes_law_name_and_subarticle_forms() -> None:
    resolver = _snapshot()
    assert normalize_law_name("  證 券 交 易 法 ") == "證券交易法"
    for raw in ("第157條之1", "第157之1條", "第157-1條", "第１５７－１條"):
        result = resolver.resolve(
            {"law_name": "證 券 交 易 法", "article_no": raw, "text": raw}
        )
        assert result.resolved is True
        assert result.article["article_uid"] == article_uid(
            "law", "證券交易法", "第157-1條"
        )
        assert result.article["article_match_key"] == "第157-1條"


def test_resolver_reports_malformed_heading_and_not_found_reasons() -> None:
    resolver = _snapshot()
    assert resolver.resolve("not a dict").reason == "malformed_citation"
    assert (
        resolver.resolve({"law_name": "", "article_no": "第1條"}).reason
        == "malformed_citation"
    )
    assert (
        resolver.resolve(
            {"law_name": "證券交易法", "article_no": "  "}
        ).reason
        == "non_article_heading"
    )
    not_found_law = resolver.resolve(
        {"law_name": "不存在的法", "article_no": "第1條"}
    )
    assert not_found_law.reason == "law_not_found"
    missing_article = resolver.resolve(
        {"law_name": "證券交易法", "article_no": "第999條"}
    )
    assert missing_article.reason == "article_not_found"


def test_resolver_reports_ambiguous_law_with_candidate_keys() -> None:
    resolver = _snapshot()
    result = resolver.resolve(
        {"law_name": "重名辦法", "article_no": "第1條"}
    )
    assert result.resolved is False
    assert result.reason == "law_ambiguous"
    assert set(result.candidate_law_keys) == {
        "law:重名辦法",
        "order:重名辦法",
    }


def test_resolver_excludes_chapter_rows_by_source_snapshot() -> None:
    resolver = CitationResolver(
        [
            {
                "law_uid": law_uid("law", "銀行法"),
                "source_type": "law",
                "law_key": "銀行法",
                "law_name": "銀行法",
            }
        ],
        [],
    )
    result = resolver.resolve(
        {"law_name": "銀行法", "article_no": "第1條"}
    )
    assert result.reason == "article_not_found"


def test_graph_test_environment_guards(monkeypatch, tmp_path: Path) -> None:
    assert_safe_test_database_url(f"sqlite+pysqlite:///{tmp_path / 'x.db'}")
    assert_safe_test_database_url("postgresql+psycopg://u:p@localhost/judgment_test")
    with pytest.raises(UnsafeGraphTestEnvironment):
        assert_safe_test_database_url("postgresql+psycopg://u:p@localhost/judgment")
    assert_safe_test_neo4j_uri("bolt://127.0.0.1:7689")
    with pytest.raises(UnsafeGraphTestEnvironment):
        assert_safe_test_neo4j_uri("bolt://127.0.0.1:7687")
    with pytest.raises(UnsafeGraphTestEnvironment):
        assert_safe_test_neo4j_uri("bolt://127.0.0.1:7688")
    monkeypatch.setenv("NEO4J_TEST_URI", "bolt://test-host:9999")
    assert_safe_test_neo4j_uri("bolt://test-host:9999")
