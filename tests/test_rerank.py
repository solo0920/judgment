from __future__ import annotations

import time
from dataclasses import replace
from pathlib import Path
from types import SimpleNamespace

import httpx

from judgment.config import Settings
from judgment.rag import _rerank_law_sources
from judgment.rerank import (
    RerankOutcome,
    RerankResult,
    RerankerClient,
    rerank_heartbeat,
    rerank_service_test,
)
from judgment.web.status import _rerank_metrics


class FakeResponse:
    def __init__(self, payload, status_code: int = 200) -> None:
        self._payload = payload
        self.status_code = status_code

    def raise_for_status(self) -> None:
        if self.status_code >= 400:
            raise httpx.HTTPStatusError(
                "request failed",
                request=httpx.Request("POST", "http://test"),
                response=httpx.Response(self.status_code),
            )

    def json(self):
        return self._payload


def test_reranker_sorts_scores_and_uses_primary(monkeypatch) -> None:
    calls = []

    def fake_post(url, *, json, timeout):
        calls.append((url, json, timeout))
        return FakeResponse(
            {
                "model": "bge-reranker-v2-m3",
                "results": [
                    {"index": 1, "relevance_score": -1.2},
                    {"index": 0, "relevance_score": 4.5},
                ],
                "usage": {"prompt_tokens": 20},
            }
        )

    monkeypatch.setattr("judgment.rerank.httpx.post", fake_post)
    client = RerankerClient(
        ["http://x570:11435"],
        model="bge-reranker-v2-m3",
    )
    outcome = client.rerank(
        "金融消費爭議",
        ["文件 A", "文件 B"],
        top_n=1,
    )

    assert outcome.status == "ok"
    assert outcome.fallback_used is False
    assert outcome.provider == "x570"
    assert outcome.url == "http://x570:11435/v1/rerank"
    assert outcome.selected_count == 1
    assert outcome.results[0].index == 0
    assert outcome.results[0].score == 4.5
    assert outcome.usage == {"prompt_tokens": 20}
    assert calls[0][0] == "http://x570:11435/v1/rerank"
    assert calls[0][1]["top_n"] == 1
    assert calls[0][1]["model"] == "bge-reranker-v2-m3"


def test_reranker_falls_back_to_second_endpoint(monkeypatch) -> None:
    calls = []

    def fake_post(url, *, json, timeout):
        calls.append(url)
        if len(calls) == 1:
            raise httpx.ConnectError("x570 unavailable")
        return FakeResponse(
            {
                "results": [
                    {"index": 2, "relevance_score": 0.8},
                    {"index": 0, "relevance_score": 0.2},
                ]
            }
        )

    monkeypatch.setattr("judgment.rerank.httpx.post", fake_post)
    client = RerankerClient(
        ["http://x570:11435", "http://127.0.0.1:11435"],
        model="bge-reranker-v2-m3",
    )
    outcome = client.rerank("問題", ["A", "B", "C"], top_n=2)

    assert calls == [
        "http://x570:11435/v1/rerank",
        "http://127.0.0.1:11435/v1/rerank",
    ]
    assert outcome.status == "ok"
    assert outcome.fallback_used is True
    assert outcome.provider == "127.0.0.1"
    assert [result.index for result in outcome.results] == [2, 0]
    assert outcome.errors


def test_reranker_degrades_when_all_endpoints_fail(monkeypatch) -> None:
    def fake_post(url, *, json, timeout):
        raise httpx.ConnectError("offline")

    monkeypatch.setattr("judgment.rerank.httpx.post", fake_post)
    client = RerankerClient(
        ["http://x570:11435", "http://127.0.0.1:11435"],
        model="bge-reranker-v2-m3",
    )
    outcome = client.rerank("問題", ["A", "B"], top_n=2)

    assert outcome.status == "degraded"
    assert outcome.results == []
    assert len(outcome.errors) == 2
    assert outcome.candidate_count == 2


def test_reranker_accepts_full_rerank_endpoint(monkeypatch) -> None:
    calls = []

    def fake_post(url, *, json, timeout):
        calls.append(url)
        return FakeResponse([{"index": 0, "score": 1.0}])

    monkeypatch.setattr("judgment.rerank.httpx.post", fake_post)
    client = RerankerClient(
        ["http://reranker.test:8080/rerank"],
        model="bge-reranker-v2-m3",
    )
    outcome = client.rerank("問題", ["A"], top_n=1)

    assert calls == ["http://reranker.test:8080/rerank"]
    assert outcome.status == "ok"
    assert outcome.results[0].score == 1.0


def test_reranker_disabled_and_empty() -> None:
    disabled = RerankerClient([], model="bge-reranker-v2-m3").rerank(
        "問題", ["A"], top_n=1
    )
    assert disabled.status == "disabled"

    client = RerankerClient(
        ["http://x570:11435"], model="bge-reranker-v2-m3"
    )
    empty = client.rerank("問題", [], top_n=1)
    assert empty.status == "empty"


def test_reranker_rejects_malformed_results(monkeypatch) -> None:
    monkeypatch.setattr(
        "judgment.rerank.httpx.post",
        lambda *args, **kwargs: FakeResponse({"results": []}),
    )
    client = RerankerClient(
        ["http://x570:11435"], model="bge-reranker-v2-m3"
    )
    outcome = client.rerank("問題", ["A"], top_n=1)
    assert outcome.status == "degraded"
    assert "no usable scores" in outcome.errors[0]


def test_reranker_timeout_is_bounded() -> None:
    client = RerankerClient(
        ["http://x570:11435"],
        model="bge-reranker-v2-m3",
        timeout=3.0,
        connect_timeout=0.75,
    )
    assert client.timeout == 3.0
    assert client.connect_timeout == 0.75
    clamped = RerankerClient(
        ["http://x570:11435"],
        model="bge-reranker-v2-m3",
        timeout=-1,
    )
    assert clamped.timeout == 0.1
    assert clamped.connect_timeout == 0.1


def test_reranker_total_timeout_caps_primary_plus_fallback(monkeypatch) -> None:
    calls = []

    def slow_failure(url, *, json, timeout):
        calls.append(url)
        time.sleep(0.06)
        raise httpx.ConnectError("offline")

    monkeypatch.setattr("judgment.rerank.httpx.post", slow_failure)
    client = RerankerClient(
        ["http://x570:11435", "http://127.0.0.1:11435"],
        model="bge-reranker-v2-m3",
        timeout=3.0,
        total_timeout=0.08,
    )
    started = time.perf_counter()
    outcome = client.rerank("問題", ["A", "B"], top_n=1)
    elapsed = time.perf_counter() - started

    assert calls == ["http://x570:11435/v1/rerank"]
    assert outcome.status == "degraded"
    assert elapsed < 0.5
    assert any("deadline" in error for error in outcome.errors)


def test_reranker_respects_external_request_deadline(monkeypatch) -> None:
    calls = []

    def fake_post(url, *, json, timeout):
        calls.append(url)
        return FakeResponse({"results": [{"index": 0, "score": 1.0}]})

    monkeypatch.setattr("judgment.rerank.httpx.post", fake_post)
    client = RerankerClient(
        ["http://x570:11435", "http://127.0.0.1:11435"],
        model="bge-reranker-v2-m3",
        timeout=3.0,
        total_timeout=4.0,
    )
    outcome = client.rerank(
        "問題",
        ["A"],
        top_n=1,
        deadline=time.perf_counter() - 1.0,
    )

    assert calls == []
    assert outcome.status == "degraded"
    assert "deadline" in outcome.errors[0]


def test_rerank_heartbeat_sends_one_small_request(monkeypatch) -> None:
    calls = []

    def fake_post(url, *, json, timeout):
        calls.append((url, json))
        return FakeResponse(
            {"results": [{"index": 0, "relevance_score": 1.0}]}
        )

    monkeypatch.setattr("judgment.rerank.httpx.post", fake_post)
    settings = SimpleNamespace(
        rag_rerank_enabled=True,
        rerank_url="http://x570:11435",
        rerank_fallback_url="http://127.0.0.1:11435",
        rerank_model="bge-reranker-v2-m3",
        rerank_timeout_seconds=3.0,
        rerank_connect_timeout_seconds=2.0,
        rerank_total_timeout_seconds=4.0,
    )

    result = rerank_heartbeat(settings)

    assert result["status"] == "ok"
    assert result["provider"] == "x570"
    assert calls[0][0] == "http://x570:11435/v1/rerank"
    assert calls[0][1]["top_n"] == 1
    assert len(calls[0][1]["documents"]) == 1
    assert len(calls) == 1

    disabled = rerank_heartbeat(
        SimpleNamespace(rag_rerank_enabled=False)
    )
    assert disabled["status"] == "disabled"


def test_reranker_status_checks_primary_and_fallback(monkeypatch) -> None:
    calls = []
    timeouts = []
    codes = {"http://x570:11435/health": 503, "http://127.0.0.1:11435/health": 200}

    class Response:
        def __init__(self, status_code: int) -> None:
            self.status_code = status_code

    def fake_get(url, timeout):
        calls.append(url)
        timeouts.append(timeout)
        return Response(codes.get(url, 500))

    monkeypatch.setattr("judgment.web.status.httpx.get", fake_get)
    settings = SimpleNamespace(
        rag_rerank_enabled=True,
        rerank_url="http://x570:11435",
        rerank_fallback_url="http://127.0.0.1:11435",
        rerank_model="bge-reranker-v2-m3",
    )
    metrics = _rerank_metrics(settings)

    assert calls == [
        "http://x570:11435/health",
        "http://127.0.0.1:11435/health",
    ]
    assert timeouts == [2.5, 2.5]
    assert metrics["status"] == "operational"
    assert metrics["detail"].startswith("fallback ")
    assert metrics["model"] == "bge-reranker-v2-m3"
    assert [provider["name"] for provider in metrics["providers"]] == [
        "x570",
        "local",
    ]
    assert metrics["providers"][0]["status"] == "degraded"
    assert metrics["providers"][0]["active"] is False
    assert metrics["providers"][1]["status"] == "operational"
    assert metrics["providers"][1]["active"] is True
    assert metrics["active"]["name"] == "local"


def test_rerank_service_test_runs_actual_scoring(monkeypatch) -> None:
    calls = []

    def fake_post(url, *, json, timeout):
        calls.append((url, json))
        return FakeResponse(
            {
                "model": "bge-reranker-v2-m3",
                "results": [
                    {"index": 0, "relevance_score": 0.98},
                    {"index": 1, "relevance_score": 0.12},
                ],
            }
        )

    monkeypatch.setattr("judgment.rerank.httpx.post", fake_post)
    settings = SimpleNamespace(
        rag_rerank_enabled=True,
        rerank_url="http://x570:11435",
        rerank_fallback_url="http://127.0.0.1:11435",
        rerank_model="bge-reranker-v2-m3",
        rerank_timeout_seconds=3.0,
        rerank_connect_timeout_seconds=2.0,
    )

    result = rerank_service_test(settings)

    assert result["status"] == "operational"
    assert result["enabled"] is True
    provider = result["providers"][0]
    assert provider["status"] == "operational"
    assert provider["selected_count"] == 2
    assert provider["top_score"] == 0.98
    assert provider["results"][0]["document"].startswith("銀行法第29條")
    assert calls[0][0] == "http://x570:11435/v1/rerank"
    assert calls[0][1]["top_n"] == 3


def test_rerank_service_test_reports_disabled() -> None:
    settings = SimpleNamespace(
        rag_rerank_enabled=False,
        rerank_url="http://x570:11435",
        rerank_fallback_url="",
        rerank_model="bge-reranker-v2-m3",
        rerank_timeout_seconds=3.0,
        rerank_connect_timeout_seconds=2.0,
    )

    result = rerank_service_test(settings)

    assert result["status"] == "not_configured"
    assert result["providers"][0]["status"] == "disabled"


def _law_settings() -> Settings:
    return Settings(
        database_url="sqlite+pysqlite:///:memory:",
        law_data_dir=Path("data/laws"),
        law_api_url="https://example.test/law",
        order_api_url="https://example.test/order",
        rerank_url="http://reranker.test",
        rag_rerank_enabled=True,
    )


def test_law_rerank_orders_articles_per_source(monkeypatch) -> None:
    class FakeReranker:
        configured = True

        def __init__(self, *args, **kwargs) -> None:
            pass

        def rerank(self, query, documents, *, top_n, deadline=None):
            return RerankOutcome(
                status="ok",
                results=[
                    RerankResult(index=1, score=9.0),
                    RerankResult(index=0, score=1.0),
                    RerankResult(index=2, score=0.5),
                ],
                model="bge-reranker-v2-m3",
                candidate_count=len(documents),
                selected_count=len(documents),
            )

    monkeypatch.setattr("judgment.rag.RerankerClient", FakeReranker)
    sources = [
        {
            "law_name": "銀行法",
            "source_label": "法規",
            "articles": [
                {"article_no": "第 35 條", "article_content": "佣金"},
                {"article_no": "第 125-2 條", "article_content": "刑責"},
                {"article_no": "第 35-1 條", "article_content": "兼職"},
            ],
        }
    ]

    reranked, outcome = _rerank_law_sources(
        settings=_law_settings(),
        question="銀行法對從業人員有那些規定？",
        law_sources=sources,
        article_limit=2,
    )

    assert outcome.status == "ok"
    # Rank fusion keeps the strongest BM25/hybrid article while promoting the
    # cross-encoder's preferred article into the remaining slot.
    assert [
        article["article_no"] for article in reranked[0]["articles"]
    ] == ["第 35 條", "第 125-2 條"]


def test_law_rerank_separates_law_and_order_groups(monkeypatch) -> None:
    calls = []

    class FakeReranker:
        configured = True

        def __init__(self, *args, **kwargs) -> None:
            pass

        def rerank(self, query, documents, *, top_n, deadline=None):
            calls.append(list(documents))
            return RerankOutcome(
                status="ok",
                results=[
                    RerankResult(index=1, score=9.0),
                    RerankResult(index=0, score=1.0),
                ],
                model="bge-reranker-v2-m3",
                candidate_count=len(documents),
                selected_count=len(documents),
            )

    monkeypatch.setattr("judgment.rag.RerankerClient", FakeReranker)
    sources = [
        {
            "law_name": "銀行法",
            "source_type": "law",
            "source_label": "法規",
            "articles": [
                {"article_no": "第 35 條", "article_content": "法規條文一"},
                {"article_no": "第 125-2 條", "article_content": "法規條文二"},
            ],
        },
        {
            "law_name": "銀行法施行細則",
            "source_type": "order",
            "source_label": "命令",
            "articles": [
                {"article_no": "第 1 條", "article_content": "命令條文一"},
                {"article_no": "第 2 條", "article_content": "命令條文二"},
            ],
        },
    ]

    reranked, outcome = _rerank_law_sources(
        settings=replace(_law_settings(), rag_law_rerank_weight=0.9),
        question="銀行法對從業人員有那些規定？",
        law_sources=sources,
        article_limit=1,
    )

    assert calls == [
        ["法規條文一", "法規條文二"],
        ["命令條文一", "命令條文二"],
    ]
    assert [
        source["articles"][0]["article_no"] for source in reranked
    ] == ["第 125-2 條", "第 2 條"]
    assert outcome.status == "ok"
    assert [group["source_type"] for group in outcome.groups] == [
        "law",
        "order",
    ]
    assert all(group["status"] == "ok" for group in outcome.groups)


def test_law_rerank_keeps_order_group_when_law_group_degrades(
    monkeypatch,
) -> None:
    class FakeReranker:
        configured = True

        def __init__(self, *args, **kwargs) -> None:
            pass

        def rerank(self, query, documents, *, top_n, deadline=None):
            if "命令" in documents[0]:
                return RerankOutcome(
                    status="degraded",
                    model="bge-reranker-v2-m3",
                    candidate_count=len(documents),
                    errors=["order reranker unavailable"],
                )
            return RerankOutcome(
                status="ok",
                results=[
                    RerankResult(index=1, score=9.0),
                    RerankResult(index=0, score=1.0),
                ],
                model="bge-reranker-v2-m3",
                candidate_count=len(documents),
                selected_count=len(documents),
            )

    monkeypatch.setattr("judgment.rag.RerankerClient", FakeReranker)
    sources = [
        {
            "law_name": "銀行法",
            "source_type": "law",
            "source_label": "法規",
            "articles": [
                {"article_no": "第 35 條", "article_content": "法規條文一"},
                {"article_no": "第 125-2 條", "article_content": "法規條文二"},
            ],
        },
        {
            "law_name": "銀行法施行細則",
            "source_type": "order",
            "source_label": "命令",
            "articles": [
                {"article_no": "第 1 條", "article_content": "命令條文一"},
                {"article_no": "第 2 條", "article_content": "命令條文二"},
            ],
        },
    ]

    reranked, outcome = _rerank_law_sources(
        settings=replace(_law_settings(), rag_law_rerank_weight=0.9),
        question="銀行法對從業人員有那些規定？",
        law_sources=sources,
        article_limit=1,
    )

    assert reranked[0]["articles"][0]["article_no"] == "第 125-2 條"
    # The failed group keeps its pre-rerank order instead of losing articles.
    assert reranked[1]["articles"][0]["article_no"] == "第 1 條"
    assert outcome.status == "degraded"
    assert outcome.groups[1]["status"] == "degraded"
    assert outcome.groups[1]["errors"] == ["order reranker unavailable"]


def test_law_rerank_keeps_explicit_article_reference(monkeypatch) -> None:
    class FakeReranker:
        configured = True

        def __init__(self, *args, **kwargs) -> None:
            pass

        def rerank(self, query, documents, *, top_n, deadline=None):
            return RerankOutcome(
                status="ok",
                results=[
                    RerankResult(index=0, score=9.0),
                    RerankResult(index=1, score=8.0),
                ],
                model="bge-reranker-v2-m3",
                candidate_count=len(documents),
                selected_count=len(documents),
            )

    monkeypatch.setattr("judgment.rag.RerankerClient", FakeReranker)
    sources = [
        {
            "law_name": "銀行法",
            "source_label": "法規",
            "articles": [
                {"article_no": "第 35 條", "article_content": "佣金"},
                {"article_no": "第 125-2 條", "article_content": "刑責"},
            ],
        }
    ]

    reranked, _ = _rerank_law_sources(
        settings=_law_settings(),
        question="銀行法第 125-2 條的刑責是什麼？",
        law_sources=sources,
        article_limit=1,
    )

    assert reranked[0]["articles"][0]["article_no"] == "第 125-2 條"
