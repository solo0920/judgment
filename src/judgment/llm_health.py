"""Short-lived LLM provider health cache.

The RAG request path must not wait for a dead primary host.  A background task
probes the primary/fallback /health endpoints and stores the result here.  The
request path only reads this cache: a fresh ``False`` skips the provider, while
``None`` (not checked yet) keeps the historical behavior and lets the request
try it.

This module deliberately does not probe from the request path.  A synchronous
probe would move the latency into every request and make tests depend on real
network endpoints.
"""

from __future__ import annotations

import threading
import time
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, Tuple

from .embeddings import provider_health_ok
from .llm_backends import normalize_api

_LOCK = threading.Lock()
_CACHE: Dict[str, Dict[str, Any]] = {}
DEFAULT_TTL_SECONDS = 15.0


def _key(url: str, api: str | None) -> str:
    return f"{normalize_api(api)}|{str(url or '').rstrip('/')}"


def _record(
    *,
    url: str,
    api: str | None,
    alive: bool,
    latency_ms: Optional[int],
    source: str,
) -> None:
    _CACHE[_key(url, api)] = {
        "url": str(url or "").rstrip("/"),
        "api": normalize_api(api),
        "alive": bool(alive),
        "checked_at": time.monotonic(),
        "checked_at_iso": datetime.now(timezone.utc).isoformat(),
        "latency_ms": latency_ms,
        "source": source,
    }


def mark_llm_provider(
    url: str,
    api: str | None,
    *,
    alive: bool,
    latency_ms: Optional[int] = None,
    source: str = "request",
) -> None:
    if not str(url or "").strip():
        return
    with _LOCK:
        _record(
            url=url,
            api=api,
            alive=alive,
            latency_ms=latency_ms,
            source=source,
        )


def mark_host_alive(
    url: str,
    api: str | None = "openai",
    *,
    alive: bool,
    latency_ms: Optional[int] = None,
    source: str = "request",
) -> None:
    mark_llm_provider(
        url,
        api,
        alive=alive,
        latency_ms=latency_ms,
        source=source,
    )


def cached_host_alive(
    url: str,
    api: str | None = "openai",
    *,
    ttl_seconds: float = DEFAULT_TTL_SECONDS,
) -> Optional[bool]:
    return cached_llm_provider_alive(
        url, api, ttl_seconds=ttl_seconds
    )


def cached_llm_provider_alive(
    url: str,
    api: str | None,
    *,
    ttl_seconds: float = DEFAULT_TTL_SECONDS,
) -> Optional[bool]:
    """Return a fresh cached result, or None when no fresh result exists."""

    if not str(url or "").strip():
        return False
    key = _key(url, api)
    now = time.monotonic()
    with _LOCK:
        entry = _CACHE.get(key)
        if entry is None:
            return None
        if now - float(entry.get("checked_at") or 0.0) > max(
            0.0, float(ttl_seconds)
        ):
            return None
        return bool(entry.get("alive"))


def probe_llm_provider(
    url: str,
    api: str | None,
    *,
    timeout: float = 1.0,
) -> bool:
    url = str(url or "").strip().rstrip("/")
    if not url:
        return False
    started = time.perf_counter()
    alive = False
    try:
        alive = provider_health_ok(url, api, timeout=timeout)
    except Exception:
        alive = False
    latency_ms = int((time.perf_counter() - started) * 1000)
    mark_llm_provider(
        url,
        api,
        alive=alive,
        latency_ms=latency_ms,
        source="background_probe",
    )
    return alive


def probe_configured_llm_providers(
    settings,
    *,
    timeout: float = 1.0,
) -> Dict[str, Dict[str, Any]]:
    urls: List[Tuple[str, str | None]] = [
        (str(getattr(settings, "llm_url", "") or ""), getattr(settings, "llm_api", None)),
        (
            str(getattr(settings, "llm_fallback_url", "") or ""),
            getattr(settings, "llm_fallback_api", None),
        ),
    ]
    seen: set[str] = set()
    for url, api in urls:
        text = str(url or "").strip().rstrip("/")
        if not text or text in seen:
            continue
        seen.add(text)
        probe_llm_provider(text, api, timeout=timeout)
    return snapshot()


def probe_configured_model_hosts(
    settings,
    *,
    timeout: float = 1.0,
) -> Dict[str, Dict[str, Any]]:
    """Probe every configured model endpoint concurrently."""

    candidates: List[Tuple[str, str | None]] = [
        (str(getattr(settings, "llm_url", "") or ""), getattr(settings, "llm_api", None)),
        (
            str(getattr(settings, "llm_fallback_url", "") or ""),
            getattr(settings, "llm_fallback_api", None),
        ),
        (
            str(getattr(settings, "embedding_url", "") or ""),
            getattr(settings, "embedding_api", None),
        ),
        (
            str(getattr(settings, "embedding_fallback_url", "") or ""),
            getattr(settings, "embedding_fallback_api", None),
        ),
    ]
    if bool(getattr(settings, "rag_rerank_enabled", False)):
        candidates.extend(
            [
                (
                    str(getattr(settings, "rerank_url", "") or ""),
                    "openai",
                ),
                (
                    str(getattr(settings, "rerank_fallback_url", "") or ""),
                    "openai",
                ),
            ]
        )

    unique: List[Tuple[str, str | None]] = []
    seen: set[str] = set()
    for url, api in candidates:
        text = str(url or "").strip().rstrip("/")
        if not text:
            continue
        key = _key(text, api)
        if key in seen:
            continue
        seen.add(key)
        unique.append((text, api))
    if not unique:
        return snapshot()

    def run(item: Tuple[str, str | None]) -> None:
        url, api = item
        probe_llm_provider(url, api, timeout=timeout)

    with ThreadPoolExecutor(max_workers=min(6, len(unique))) as executor:
        list(executor.map(run, unique))
    return snapshot()


def snapshot() -> Dict[str, Dict[str, Any]]:
    now = time.monotonic()
    with _LOCK:
        return {
            key: {
                **value,
                "age_seconds": round(
                    max(0.0, now - float(value.get("checked_at") or 0.0)),
                    1,
                ),
            }
            for key, value in _CACHE.items()
        }


def reset_llm_health() -> None:
    with _LOCK:
        _CACHE.clear()
