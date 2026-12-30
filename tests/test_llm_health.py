from __future__ import annotations

import time
from types import SimpleNamespace

from judgment import llm_health


def setup_function() -> None:
    llm_health.reset_llm_health()


def test_cached_health_result_and_staleness() -> None:
    url = "http://health.test:11436"
    assert llm_health.cached_llm_provider_alive(url, "openai") is None

    llm_health.mark_llm_provider(url, "openai", alive=False, source="test")
    assert llm_health.cached_llm_provider_alive(url, "openai") is False
    time.sleep(0.01)
    assert (
        llm_health.cached_llm_provider_alive(
            url, "openai", ttl_seconds=0
        )
        is None
    )

    llm_health.mark_llm_provider(url, "openai", alive=True, source="test")
    assert llm_health.cached_llm_provider_alive(url, "openai") is True


def test_primary_health_gate_skips_cached_down() -> None:
    from judgment.rag import _llm_primary_health_down

    url = "http://x570:11436"
    provider = SimpleNamespace(
        role="primary", base_url=url, api="openai"
    )
    settings = SimpleNamespace(llm_health_ttl_seconds=15.0)

    llm_health.mark_llm_provider(url, "openai", alive=False, source="test")
    assert _llm_primary_health_down(settings, provider) is True

    llm_health.mark_llm_provider(url, "openai", alive=True, source="test")
    assert _llm_primary_health_down(settings, provider) is False

    fallback = SimpleNamespace(
        role="fallback", base_url=url, api="openai"
    )
    llm_health.mark_llm_provider(url, "openai", alive=False, source="test")
    assert _llm_primary_health_down(settings, fallback) is False


def test_probe_configured_providers_updates_primary_and_fallback(monkeypatch) -> None:
    calls = []

    def fake_health(url, api, timeout=1.0):
        calls.append((url, api, timeout))
        return url == "http://127.0.0.1:11436"

    monkeypatch.setattr(
        "judgment.llm_health.provider_health_ok", fake_health
    )
    settings = SimpleNamespace(
        llm_url="http://x570:11436",
        llm_api="openai",
        llm_fallback_url="http://127.0.0.1:11436",
        llm_fallback_api="openai",
    )

    snapshot = llm_health.probe_configured_llm_providers(
        settings, timeout=0.5
    )

    assert calls == [
        ("http://x570:11436", "openai", 0.5),
        ("http://127.0.0.1:11436", "openai", 0.5),
    ]
    assert snapshot["openai|http://x570:11436"]["alive"] is False
    assert snapshot["openai|http://127.0.0.1:11436"]["alive"] is True
