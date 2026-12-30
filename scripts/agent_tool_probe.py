#!/usr/bin/env python3
"""P0 standalone tool-calling probe for Judgment Agent readiness.

This script only sends test requests to local OpenAI-compatible chat endpoints
with fixed fake tool results and writes JSON/Markdown/CSV reports under .run/.
It does not import or modify application code.
"""

from __future__ import annotations

import argparse
import csv
import json
import os
import re
import shutil
import subprocess
import sys
import threading
import time
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import httpx

try:
    import psutil
except Exception:  # pragma: no cover - psutil is a project dependency
    psutil = None

ROOT = Path(__file__).resolve().parents[1]
FEATURE_DIR = ROOT / "specs" / "014-agent-readiness"
CONTRACTS_DIR = FEATURE_DIR / "contracts"

DEFAULT_ENDPOINTS = [
    {"host": "llama-server", "base_url": "http://127.0.0.1:11436", "port": 11436},
    {"host": "ollama", "base_url": "http://127.0.0.1:11434", "port": 11434},
    {"host": "x570", "base_url": "http://x570:11436", "port": None},
]
EXCLUDED_MODEL_MARKERS = ("embed", "rerank", "bge-", "bge_", "nomic-embed")
ARTICLE_RE = re.compile(r"第\s*\d+(?:\s*[-－–—]\s*\d+)?\s*條")
CASE_RE = re.compile(r"\d+\s*年度[^\s，。；、]*?字第\s*\d+\s*號")
PARA_RE = re.compile(r"第\s*\d+\s*項")

NATIVE_SYSTEM_PROMPT = (
    "你是臺灣金融法律研究助理。需要查詢法條、判決或驗證引用時，"
    "必須呼叫提供的工具，不可自行編造條號、案號或引用；取得工具結果後，"
    "請依工具結果回答。工具結果可能是測試用假資料，請依結果回答即可。"
    "不需要工具的一般問題（例如問候、天氣）請直接回答。"
)
JSON_SYSTEM_PROMPT_PREFIX = (
    "你是臺灣金融法律研究助理。本模式不使用 API tools 參數。"
    "若需要查詢，只輸出一個 JSON 物件，不要其他文字："
    '{"tool": "<工具名稱>", "arguments": {...}}\n'
    "若不需要工具，直接回答問題，或輸出："
    '{"tool": null, "answer": "..."}\n'
    "不可捏造工具結果。可用工具與參數 JSON Schema 如下：\n"
)


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def slugify(value: str) -> str:
    return re.sub(r"[^A-Za-z0-9._-]+", "_", value)


def load_contracts() -> tuple[list[dict[str, Any]], dict[str, dict[str, Any]]]:
    questions_payload = json.loads(
        (CONTRACTS_DIR / "probe-questions.json").read_text(encoding="utf-8")
    )
    tools_payload = json.loads(
        (CONTRACTS_DIR / "probe-tools.json").read_text(encoding="utf-8")
    )
    questions = list(questions_payload["questions"])
    tools = {item["name"]: item for item in tools_payload["tools"]}
    return questions, tools


def openai_tools_payload(tools: dict[str, dict[str, Any]]) -> list[dict[str, Any]]:
    return [
        {
            "type": "function",
            "function": {
                "name": item["name"],
                "description": item.get("description", ""),
                "parameters": item.get("parameters", {}),
            },
        }
        for item in tools.values()
    ]


def json_system_prompt(tools: dict[str, dict[str, Any]]) -> str:
    catalog = [
        {
            "name": item["name"],
            "description": item.get("description", ""),
            "parameters": item.get("parameters", {}),
        }
        for item in tools.values()
    ]
    return JSON_SYSTEM_PROMPT_PREFIX + json.dumps(catalog, ensure_ascii=False)


def is_chat_model(name: str) -> bool:
    low = name.lower()
    return not any(marker in low for marker in EXCLUDED_MODEL_MARKERS)


def fetch_endpoint_models(
    endpoint: dict[str, Any], timeout: float = 2.0
) -> dict[str, Any]:
    url = endpoint["base_url"].rstrip("/") + "/v1/models"
    info: dict[str, Any] = {
        "host": endpoint["host"],
        "base_url": endpoint["base_url"],
        "reachable": False,
        "models": [],
        "chat_models": [],
        "error": None,
    }
    try:
        with httpx.Client(timeout=httpx.Timeout(timeout, connect=min(timeout, 2.0))) as client:
            response = client.get(url)
        if response.status_code != 200:
            info["error"] = f"HTTP {response.status_code}"
            return info
        payload = response.json()
        names: list[str] = []
        for item in payload.get("data") or []:
            model_id = item.get("id") or item.get("model") or item.get("name")
            if model_id and str(model_id) not in names:
                names.append(str(model_id))
        for item in payload.get("models") or []:
            model_id = item.get("name") or item.get("model") or item.get("id")
            if model_id and str(model_id) not in names:
                names.append(str(model_id))
        info["reachable"] = True
        info["models"] = names
        info["chat_models"] = [name for name in names if is_chat_model(name)]
    except Exception as exc:  # noqa: BLE001 - record all connection failures
        info["error"] = f"{exc.__class__.__name__}: {exc}"
    return info


def discover_endpoints() -> list[dict[str, Any]]:
    return [fetch_endpoint_models(item) for item in DEFAULT_ENDPOINTS]


def resolve_models(
    cli_models: str | None, endpoints: list[dict[str, Any]]
) -> list[dict[str, Any]]:
    endpoints_by_host = {item["host"]: item for item in endpoints}
    resolved: list[dict[str, Any]] = []
    if cli_models:
        for raw in cli_models.split(","):
            entry = raw.strip()
            if not entry:
                continue
            if ":" not in entry:
                raise SystemExit(
                    f"--models item must be host:model, got {entry!r}; "
                    f"hosts: {', '.join(endpoints_by_host)}"
                )
            host, model = entry.split(":", 1)
            host = host.strip()
            model = model.strip()
            endpoint = endpoints_by_host.get(host) or next(
                (item for item in DEFAULT_ENDPOINTS if item["host"] == host), None
            )
            if endpoint is None:
                raise SystemExit(
                    f"Unknown host {host!r}; hosts: {', '.join(endpoints_by_host)}"
                )
            resolved.append(
                {"host": host, "model": model, "base_url": endpoint["base_url"]}
            )
        return resolved
    for endpoint in endpoints:
        if not endpoint.get("reachable"):
            continue
        for model in endpoint.get("chat_models") or []:
            resolved.append(
                {"host": endpoint["host"], "model": model, "base_url": endpoint["base_url"]}
            )
    return resolved


def _path(prefix: str, key: str) -> str:
    return f"{prefix}.{key}" if prefix else key


def validate_value(
    value: Any, schema: dict[str, Any], path: str, errors: list[str]
) -> None:
    expected = schema.get("type")
    loc = path or "$"
    if expected == "object":
        if not isinstance(value, dict):
            errors.append(f"wrong_type:{loc}:expected_object")
            return
        if not value:
            errors.append(f"empty_object:{loc}")
        properties = schema.get("properties") or {}
        for required in schema.get("required") or []:
            if required not in value:
                errors.append(f"missing_required:{_path(path, str(required))}")
        if schema.get("additionalProperties") is False:
            for key in value:
                if key not in properties:
                    errors.append(f"unexpected_property:{_path(path, str(key))}")
        for key, item_value in value.items():
            if key in properties and isinstance(properties[key], dict):
                validate_value(item_value, properties[key], _path(path, str(key)), errors)
    elif expected == "string":
        if not isinstance(value, str):
            errors.append(f"wrong_type:{loc}:expected_string")
        elif value == "":
            errors.append(f"empty_string:{loc}")
    elif expected == "integer":
        if isinstance(value, bool) or not isinstance(value, int):
            errors.append(f"wrong_type:{loc}:expected_integer")
    elif expected == "number":
        if isinstance(value, bool) or not isinstance(value, (int, float)):
            errors.append(f"wrong_type:{loc}:expected_number")
    elif expected == "boolean":
        if not isinstance(value, bool):
            errors.append(f"wrong_type:{loc}:expected_boolean")
    elif expected == "array":
        if not isinstance(value, list):
            errors.append(f"wrong_type:{loc}:expected_array")
        else:
            if not value:
                errors.append(f"empty_array:{loc}")
            item_schema = schema.get("items")
            if isinstance(item_schema, dict):
                for index, item in enumerate(value):
                    validate_value(item, item_schema, f"{path}[{index}]", errors)
    if "enum" in schema and value not in schema["enum"]:
        errors.append(f"enum_violation:{loc}")


def validate_arguments(tool: dict[str, Any], raw_args: Any) -> tuple[Any, list[str]]:
    if isinstance(raw_args, str):
        if raw_args.strip() == "":
            return raw_args, ["empty_arguments_string"]
        try:
            parsed = json.loads(raw_args)
        except Exception:  # noqa: BLE001 - classify malformed JSON arguments
            return raw_args, ["arguments_not_json"]
    else:
        parsed = raw_args
    if not isinstance(parsed, dict):
        return parsed, [f"arguments_not_object:{type(parsed).__name__}"]
    errors: list[str] = []
    parameters = tool.get("parameters") or {}
    if isinstance(parameters, dict):
        validate_value(parsed, parameters, "", errors)
    return parsed, errors


def parse_json_tool_reply(content: str) -> tuple[dict[str, Any] | None, str | None]:
    text = (content or "").strip()
    if not text:
        return None, "empty_content"
    candidates: list[str] = []
    fenced = re.search(r"```(?:json)?\s*(.*?)```", text, re.S)
    if fenced:
        candidates.append(fenced.group(1).strip())
    candidates.append(text)
    if "{" in text and "}" in text:
        candidates.append(text[text.find("{") : text.rfind("}") + 1])
    for candidate in candidates:
        try:
            parsed = json.loads(candidate)
        except Exception:  # noqa: BLE001 - try next candidate
            continue
        if isinstance(parsed, dict):
            return parsed, None
    return None, "json_parse_error"


def _append_tool_call_delta(accum: dict[str, Any], item: dict[str, Any]) -> None:
    index = item.get("index")
    if index is None:
        index = len(accum["tool_calls"])
    entry = accum["tool_calls"].setdefault(
        int(index), {"id": None, "name": "", "arguments": ""}
    )
    if item.get("id"):
        entry["id"] = str(item["id"])
    function = item.get("function") or {}
    name = function.get("name")
    if name:
        if not entry["name"]:
            entry["name"] = str(name)
        elif entry["name"] != str(name) and not entry["name"].endswith(str(name)):
            entry["name"] += str(name)
    arguments = function.get("arguments")
    if isinstance(arguments, str):
        entry["arguments"] += arguments
    elif arguments is not None:
        entry["arguments"] += json.dumps(arguments, ensure_ascii=False)


def apply_chat_chunk(accum: dict[str, Any], chunk: dict[str, Any]) -> bool:
    """Apply one streaming chunk; return True when a token/tool delta is seen."""
    if chunk.get("id"):
        accum["id"] = chunk.get("id")
    if chunk.get("model"):
        accum["model"] = chunk.get("model")
    if isinstance(chunk.get("usage"), dict):
        accum["usage"] = chunk["usage"]
    token_seen = False
    for choice in chunk.get("choices") or []:
        if not isinstance(choice, dict):
            continue
        if choice.get("finish_reason"):
            accum["finish_reason"] = choice.get("finish_reason")
        delta = choice.get("delta") or choice.get("message") or {}
        if not isinstance(delta, dict):
            continue
        content = delta.get("content")
        if isinstance(content, str) and content:
            accum["content_parts"].append(content)
            token_seen = True
        for item in delta.get("tool_calls") or []:
            if isinstance(item, dict):
                _append_tool_call_delta(accum, item)
                token_seen = True
    return token_seen


def finalize_accumulated_message(accum: dict[str, Any]) -> dict[str, Any]:
    content = "".join(accum["content_parts"])
    message: dict[str, Any] = {"role": "assistant", "content": content or None}
    tool_calls = []
    for index in sorted(accum["tool_calls"]):
        entry = accum["tool_calls"][index]
        tool_calls.append(
            {
                "id": entry["id"] or f"call_stream_{index}",
                "type": "function",
                "function": {
                    "name": entry["name"],
                    "arguments": entry["arguments"],
                },
            }
        )
    if tool_calls:
        message["tool_calls"] = tool_calls
    return message


def extract_raw_message(data: dict[str, Any]) -> tuple[dict[str, Any], str | None]:
    choices = data.get("choices") or []
    if not choices or not isinstance(choices[0], dict):
        return {"role": "assistant", "content": None}, "missing_choices"
    message = choices[0].get("message")
    if not isinstance(message, dict):
        return {"role": "assistant", "content": None}, "missing_message"
    return message, None


def _build_chat_payload(
    model: str,
    messages: list[dict[str, Any]],
    mode: str,
    tools: dict[str, dict[str, Any]],
    stream: bool,
    max_tokens: int | None,
) -> dict[str, Any]:
    payload: dict[str, Any] = {
        "model": model,
        "messages": messages,
        "temperature": 0,
        "stream": stream,
    }
    if max_tokens:
        payload["max_tokens"] = int(max_tokens)
    if stream:
        payload["stream_options"] = {"include_usage": True}
    if mode == "native":
        payload["tools"] = openai_tools_payload(tools)
        payload["tool_choice"] = "auto"
    return payload


def _error_result(
    *,
    elapsed_ms: float,
    http_status: int | None,
    transport: str,
    error_kind: str,
    error: str,
    raw_response: dict[str, Any] | None = None,
    raw_events: list[Any] | None = None,
    ttft_ms: float | None = None,
    first_event_ms: float | None = None,
) -> dict[str, Any]:
    return {
        "elapsed_ms": round(elapsed_ms, 2),
        "ttft_ms": None if ttft_ms is None else round(ttft_ms, 2),
        "first_event_ms": None if first_event_ms is None else round(first_event_ms, 2),
        "http_status": http_status,
        "transport": transport,
        "error": error,
        "error_kind": error_kind,
        "raw_response": raw_response,
        "raw_stream_events": raw_events or [],
        "finish_reason": None,
        "usage": None,
    }


def call_chat_once(
    *,
    base_url: str,
    model: str,
    messages: list[dict[str, Any]],
    mode: str,
    tools: dict[str, dict[str, Any]],
    timeout: float,
    stream: bool,
    max_tokens: int | None,
) -> dict[str, Any]:
    url = base_url.rstrip("/") + "/v1/chat/completions"
    payload = _build_chat_payload(model, messages, mode, tools, stream, max_tokens)
    started = time.perf_counter()

    def elapsed() -> float:
        return (time.perf_counter() - started) * 1000.0

    try:
        with httpx.Client(timeout=httpx.Timeout(timeout, connect=5.0)) as client:
            if not stream:
                response = client.post(url, json=payload)
                if response.status_code != 200:
                    body = response.text
                    return _error_result(
                        elapsed_ms=elapsed(),
                        http_status=response.status_code,
                        transport="error",
                        error_kind="http_error",
                        error=f"HTTP {response.status_code}: {body[:1200]}",
                        raw_response={"status": response.status_code, "body": body[:4000]},
                    )
                try:
                    data = response.json()
                except Exception as exc:  # noqa: BLE001
                    return _error_result(
                        elapsed_ms=elapsed(),
                        http_status=response.status_code,
                        transport="error",
                        error_kind="parse_error",
                        error=f"non-stream JSON decode error: {exc}",
                        raw_response={"status": response.status_code, "body": response.text[:4000]},
                    )
                message, message_error = extract_raw_message(data)
                return {
                    "elapsed_ms": round(elapsed(), 2),
                    "ttft_ms": None,
                    "first_event_ms": None,
                    "http_status": response.status_code,
                    "transport": "nonstream_fallback",
                    "error": message_error,
                    "error_kind": "parse_error" if message_error else None,
                    "raw_response": data,
                    "raw_stream_events": [],
                    "finish_reason": (data.get("choices") or [{}])[0].get("finish_reason"),
                    "usage": data.get("usage"),
                    "message": message,
                }
            with client.stream("POST", url, json=payload) as response:
                content_type = (response.headers.get("content-type") or "").lower()
                if response.status_code != 200:
                    body = response.read().decode("utf-8", "replace")
                    return _error_result(
                        elapsed_ms=elapsed(),
                        http_status=response.status_code,
                        transport="error",
                        error_kind="http_error",
                        error=f"HTTP {response.status_code}: {body[:1200]}",
                        raw_response={"status": response.status_code, "body": body[:4000]},
                    )
                if "text/event-stream" not in content_type:
                    body = response.read()
                    try:
                        data = json.loads(body)
                    except Exception as exc:  # noqa: BLE001
                        return _error_result(
                            elapsed_ms=elapsed(),
                            http_status=response.status_code,
                            transport="error",
                            error_kind="parse_error",
                            error=f"stream fallback JSON decode error: {exc}",
                            raw_response={
                                "status": response.status_code,
                                "body": body.decode("utf-8", "replace")[:4000],
                            },
                        )
                    message, message_error = extract_raw_message(data)
                    return {
                        "elapsed_ms": round(elapsed(), 2),
                        "ttft_ms": None,
                        "first_event_ms": None,
                        "http_status": response.status_code,
                        "transport": "nonstream_fallback",
                        "error": message_error,
                        "error_kind": "parse_error" if message_error else None,
                        "raw_response": data,
                        "raw_stream_events": [],
                        "finish_reason": (data.get("choices") or [{}])[0].get("finish_reason"),
                        "usage": data.get("usage"),
                        "message": message,
                    }
                accum = {
                    "id": None,
                    "model": model,
                    "content_parts": [],
                    "tool_calls": {},
                    "finish_reason": None,
                    "usage": None,
                }
                events: list[Any] = []
                ttft_ms: float | None = None
                first_event_ms: float | None = None
                parse_error: str | None = None
                timeout_exceeded = False
                for line in response.iter_lines():
                    if (time.perf_counter() - started) > timeout:
                        timeout_exceeded = True
                        break
                    if isinstance(line, bytes):
                        line = line.decode("utf-8", "replace")
                    if not line:
                        continue
                    if line.startswith(":"):
                        continue
                    if not line.startswith("data:"):
                        continue
                    data_text = line[5:].strip()
                    if data_text == "[DONE]":
                        break
                    try:
                        chunk = json.loads(data_text)
                    except Exception as exc:  # noqa: BLE001
                        parse_error = f"SSE JSON decode error: {exc}"
                        break
                    events.append(chunk)
                    current_ms = (time.perf_counter() - started) * 1000.0
                    if first_event_ms is None:
                        first_event_ms = current_ms
                    if apply_chat_chunk(accum, chunk) and ttft_ms is None:
                        ttft_ms = current_ms
                    if (time.perf_counter() - started) > timeout:
                        timeout_exceeded = True
                        break
                message = finalize_accumulated_message(accum)
                raw_response = {
                    "id": accum.get("id"),
                    "object": "chat.completion",
                    "model": accum.get("model") or model,
                    "choices": [
                        {
                            "index": 0,
                            "message": message,
                            "finish_reason": accum.get("finish_reason"),
                        }
                    ],
                    "usage": accum.get("usage"),
                    "streamed": True,
                    "ttft_ms": None if ttft_ms is None else round(ttft_ms, 2),
                    "raw_event_count": len(events),
                }
                error: str | None = parse_error
                error_kind = "parse_error" if parse_error else None
                if timeout_exceeded:
                    error = f"request exceeded timeout {timeout}s"
                    error_kind = "timeout"
                return {
                    "elapsed_ms": round(elapsed(), 2),
                    "ttft_ms": None if ttft_ms is None else round(ttft_ms, 2),
                    "first_event_ms": None if first_event_ms is None else round(first_event_ms, 2),
                    "http_status": response.status_code,
                    "transport": "stream",
                    "error": error,
                    "error_kind": error_kind,
                    "raw_response": raw_response,
                    "raw_stream_events": events,
                    "finish_reason": accum.get("finish_reason"),
                    "usage": accum.get("usage"),
                    "message": message,
                    "fallback_reason": None,
                }
    except (httpx.ConnectError, httpx.ConnectTimeout) as exc:
        return _error_result(
            elapsed_ms=elapsed(),
            http_status=None,
            transport="error",
            error_kind="unreachable",
            error=f"connect failed: {exc}",
        )
    except httpx.TimeoutException as exc:
        return _error_result(
            elapsed_ms=elapsed(),
            http_status=None,
            transport="error",
            error_kind="timeout",
            error=f"timeout: {exc}",
        )
    except httpx.HTTPError as exc:
        return _error_result(
            elapsed_ms=elapsed(),
            http_status=None,
            transport="error",
            error_kind="http_error",
            error=f"http error: {exc}",
        )


def call_chat(
    *,
    base_url: str,
    model: str,
    messages: list[dict[str, Any]],
    mode: str,
    tools: dict[str, dict[str, Any]],
    timeout: float,
    max_tokens: int | None,
) -> dict[str, Any]:
    result = call_chat_once(
        base_url=base_url,
        model=model,
        messages=messages,
        mode=mode,
        tools=tools,
        timeout=timeout,
        stream=True,
        max_tokens=max_tokens,
    )
    if result.get("error_kind") in ("http_error", "parse_error"):
        fallback = call_chat_once(
            base_url=base_url,
            model=model,
            messages=messages,
            mode=mode,
            tools=tools,
            timeout=timeout,
            stream=False,
            max_tokens=max_tokens,
        )
        if not fallback.get("error_kind"):
            fallback["fallback_reason"] = result.get("error")
            return fallback
        result["fallback_error"] = fallback.get("error")
    return result


def _gpu_sample() -> dict[str, Any] | None:
    if shutil.which("nvidia-smi"):
        try:
            proc = subprocess.run(
                [
                    "nvidia-smi",
                    "--query-gpu=utilization.gpu,memory.used,memory.total,power.draw",
                    "--format=csv,noheader,nounits",
                ],
                capture_output=True,
                text=True,
                timeout=2,
                check=False,
            )
            lines = [line.strip() for line in proc.stdout.splitlines() if line.strip()]
            if lines:
                parts = [part.strip() for part in lines[0].split(",")]
                if len(parts) >= 4:
                    return {
                        "backend": "nvidia",
                        "utilization_pct": _to_float(parts[0]),
                        "memory_used_mb": _to_float(parts[1]),
                        "memory_total_mb": _to_float(parts[2]),
                        "power_w": _to_float(parts[3]),
                    }
        except Exception:  # noqa: BLE001 - best effort GPU metrics
            pass
    if sys.platform == "darwin":
        try:
            proc = subprocess.run(
                ["ioreg", "-r", "-d", "1", "-c", "IOAccelerator", "-w0"],
                capture_output=True,
                text=True,
                timeout=2,
                check=False,
            )
            text = proc.stdout
            utils = [int(v) for v in re.findall(r'"Device Utilization %"=(\d+)', text)]
            inuse = [int(v) for v in re.findall(r'"In use system memory"=(\d+)', text)]
            alloc = [int(v) for v in re.findall(r'"Alloc system memory"=(\d+)', text)]
            if utils or inuse or alloc:
                return {
                    "backend": "apple-ioaccelerator",
                    "utilization_pct": max(utils) if utils else None,
                    "in_use_memory_bytes_max": max(inuse) if inuse else None,
                    "alloc_memory_bytes_max": max(alloc) if alloc else None,
                    "note": "system-wide Apple GPU statistics",
                }
        except Exception:  # noqa: BLE001 - best effort GPU metrics
            pass
    return None


def _to_float(value: Any) -> float | None:
    try:
        return float(str(value).strip())
    except Exception:  # noqa: BLE001
        return None


def _listener_rss(port: int) -> int | None:
    if psutil is None:
        return None
    try:
        proc = subprocess.run(
            ["lsof", "-nP", f"-iTCP:{port}", "-sTCP:LISTEN", "-t"],
            capture_output=True,
            text=True,
            timeout=2,
            check=False,
        )
        pids = sorted({int(pid) for pid in proc.stdout.split() if pid.isdigit()})
        if not pids:
            return None
        total = 0
        for pid in pids:
            try:
                process = psutil.Process(pid)
                total += process.memory_info().rss
                for child in process.children(recursive=True):
                    try:
                        total += child.memory_info().rss
                    except Exception:  # noqa: BLE001
                        pass
            except Exception:  # noqa: BLE001
                continue
        return total or None
    except Exception:  # noqa: BLE001
        return None


def _loadavg() -> list[float] | None:
    try:
        return [round(value, 3) for value in os.getloadavg()]
    except Exception:  # noqa: BLE001
        return None


class ResourceSampler:
    def __init__(self, host: str, port: int | None, interval: float = 0.25) -> None:
        self.host = host
        self.port = port
        self.interval = interval
        self.local = host in ("llama-server", "ollama") and port is not None
        self.samples: list[dict[str, Any]] = []
        self._stop = threading.Event()
        self._thread: threading.Thread | None = None

    def _snapshot(self) -> dict[str, Any]:
        return {
            "gpu": _gpu_sample(),
            "rss_bytes": _listener_rss(self.port) if self.local and self.port else None,
            "loadavg": _loadavg(),
        }

    def _run(self) -> None:
        while not self._stop.is_set():
            try:
                self.samples.append(self._snapshot())
            except Exception:  # noqa: BLE001
                pass
            self._stop.wait(self.interval)

    def start(self) -> None:
        if not self.local:
            return
        try:
            self.samples.append(self._snapshot())
        except Exception:  # noqa: BLE001
            pass
        self._thread = threading.Thread(target=self._run, daemon=True)
        self._thread.start()

    def stop(self) -> dict[str, Any]:
        if not self.local:
            return {
                "sampled": False,
                "reason": "remote host not sampled",
                "gpu": {"available": False, "reason": "remote host not sampled"},
                "rss_peak_bytes": None,
                "loadavg": _loadavg(),
            }
        self._stop.set()
        if self._thread is not None:
            self._thread.join(timeout=2)
            self._thread = None
        try:
            self.samples.append(self._snapshot())
        except Exception:  # noqa: BLE001
            pass
        gpu_samples = [item["gpu"] for item in self.samples if item.get("gpu")]
        rss_values = [
            item["rss_bytes"]
            for item in self.samples
            if isinstance(item.get("rss_bytes"), int)
        ]
        loadavgs = [item["loadavg"] for item in self.samples if item.get("loadavg")]
        summary: dict[str, Any] = {
            "sampled": True,
            "sample_count": len(self.samples),
            "rss_peak_bytes": max(rss_values) if rss_values else None,
            "loadavg": loadavgs[-1] if loadavgs else _loadavg(),
        }
        if gpu_samples:
            gpu: dict[str, Any] = {
                "available": True,
                "backend": gpu_samples[0].get("backend"),
                "samples": len(gpu_samples),
            }
            numeric_fields = (
                "utilization_pct",
                "memory_used_mb",
                "memory_total_mb",
                "in_use_memory_bytes_max",
                "alloc_memory_bytes_max",
                "power_w",
            )
            for field in numeric_fields:
                values = [
                    item[field]
                    for item in gpu_samples
                    if isinstance(item.get(field), (int, float))
                ]
                if values:
                    gpu[f"{field}_max"] = max(values)
            summary["gpu"] = gpu
        else:
            summary["gpu"] = {
                "available": False,
                "reason": "no GPU metrics available from nvidia-smi/ioreg",
            }
        return summary


def _source_text(question: dict[str, Any], called_tools: list[str], tools: dict[str, dict]) -> str:
    parts = [str(question.get("question") or "")]
    for name in called_tools:
        tool = tools.get(name)
        if tool:
            parts.append(json.dumps(tool.get("fake_result") or {}, ensure_ascii=False))
    return "\n".join(parts)


def _normalize_identifier(value: str) -> str:
    return re.sub(r"[\s\-－–—]", "", value)


def detect_possible_fabrication(answer: str, source_text: str) -> list[str]:
    if not answer:
        return []
    source = _normalize_identifier(source_text)
    flagged: list[str] = []
    for pattern in (ARTICLE_RE, CASE_RE, PARA_RE):
        for match in pattern.finditer(answer):
            token = match.group(0)
            if _normalize_identifier(token) not in source and token not in flagged:
                flagged.append(token)
    return flagged


def evaluate_outcome(
    *,
    question: dict[str, Any],
    parsed_tool_calls: list[dict[str, Any]],
    actual_sequence: list[str],
    final_answer: str,
    turns: list[dict[str, Any]],
    tools: dict[str, dict[str, Any]],
    limit_exceeded: bool,
    fatal_error_kind: str | None,
) -> dict[str, Any]:
    expected = [str(name) for name in (question.get("expected_tool_sequence") or [])]
    no_tool = len(expected) == 0
    present = bool(actual_sequence)
    false_tool = no_tool and present
    expected_set = set(expected)
    missing = [name for name in expected if name not in actual_sequence]
    unexpected = [name for name in actual_sequence if name not in expected_set]
    cursor = 0
    for name in actual_sequence:
        if cursor < len(expected) and name == expected[cursor]:
            cursor += 1
    order_ok = cursor == len(expected)
    actual_cursor = 0
    for name in expected:
        if actual_cursor < len(actual_sequence) and actual_sequence[actual_cursor] == name:
            actual_cursor += 1
    ordered_subset = actual_cursor == len(actual_sequence)
    exact = actual_sequence == expected
    tool_name_correct = (not missing) and (not unexpected) and order_ok
    arguments_valid = bool(parsed_tool_calls) and all(
        item.get("arguments_valid") for item in parsed_tool_calls
    )
    all_known = bool(parsed_tool_calls) and all(
        item.get("known_tool") for item in parsed_tool_calls
    )
    valid_tool_call = bool(parsed_tool_calls) and all_known and arguments_valid
    schema_error_kinds = sorted(
        {
            str(error).split(":", 1)[0]
            for item in parsed_tool_calls
            for error in item.get("schema_errors") or []
        }
    )
    multiple_tool_calls = len(actual_sequence) > 1
    followup_consumed: bool | None = None
    followup_nonempty: bool | None = None
    referenced: bool | None = None
    fabrication: bool | None = None
    fabricated_ids: list[str] = []
    followup_answer_ok: bool | None = None
    if actual_sequence:
        followup_turns = [item for item in turns if item.get("kind") == "followup"]
        followup_consumed = any(
            item.get("http_status") == 200 and not item.get("error")
            for item in followup_turns
        )
        followup_nonempty = bool((final_answer or "").strip())
        known_tools = [name for name in actual_sequence if name in tools]
        tokens: list[str] = []
        for name in known_tools:
            tokens.extend(tools[name].get("key_tokens") or [])
        answer_low = (final_answer or "").lower()
        referenced = any(token.lower() in answer_low for token in tokens) if tokens else False
        fabricated_ids = detect_possible_fabrication(
            final_answer or "", _source_text(question, known_tools, tools)
        )
        fabrication = bool(fabricated_ids)
        followup_answer_ok = bool(
            followup_consumed and followup_nonempty and referenced
        )
    if fatal_error_kind:
        classify = fatal_error_kind
    elif limit_exceeded:
        classify = "max_tool_calls"
    elif no_tool:
        classify = "false_tool" if present else "ok_no_tool"
    elif not present:
        classify = "miss_tool"
    elif unexpected or not ordered_subset:
        classify = "wrong_tool"
    elif missing:
        classify = "miss_tool"
    elif not exact or not order_ok:
        classify = "wrong_tool"
    elif not arguments_valid:
        classify = "invalid_args"
    elif not followup_answer_ok:
        classify = "followup_failed"
    else:
        classify = "ok_tool"
    return {
        "classify": classify,
        "actual_tool_sequence": actual_sequence,
        "expected_tool_sequence": expected,
        "tool_call_present": present,
        "valid_tool_call": valid_tool_call,
        "tool_name_correct": tool_name_correct,
        "sequence_exact_match": exact,
        "args_schema_valid": arguments_valid,
        "false_tool_call": false_tool,
        "multiple_tool_calls": multiple_tool_calls,
        "missing_tools": missing,
        "unexpected_tools": unexpected,
        "schema_error_kinds": schema_error_kinds,
        "limit_exceeded": limit_exceeded,
        "tool_result_consumed": followup_consumed,
        "followup_nonempty_answer": followup_nonempty,
        "referenced_tool_result": referenced,
        "possible_fabrication": fabrication,
        "fabricated_identifiers": fabricated_ids,
        "followup_answer_ok": followup_answer_ok,
        "final_answer_nonempty": bool((final_answer or "").strip()),
    }


def _next_call_index(counter: dict[tuple[str, str], int], host: str, model: str) -> int:
    key = (host, model)
    value = counter.get(key, 0)
    counter[key] = value + 1
    return value


def _extract_calls_and_answer(
    mode: str, message: dict[str, Any], turn_index: int
) -> tuple[list[dict[str, Any]], str]:
    raw_content = message.get("content")
    content = raw_content if isinstance(raw_content, str) else ""
    if mode == "native":
        calls: list[dict[str, Any]] = []
        for index, item in enumerate(message.get("tool_calls") or []):
            if not isinstance(item, dict):
                continue
            function = item.get("function") or {}
            calls.append(
                {
                    "id": item.get("id") or f"call_{turn_index}_{index}",
                    "name": function.get("name"),
                    "arguments_raw": function.get("arguments"),
                }
            )
        return calls, content
    parsed, _error = parse_json_tool_reply(content)
    tool_value = parsed.get("tool") if parsed is not None else None
    normalized_tool = (
        tool_value.strip().lower() if isinstance(tool_value, str) else ""
    )
    if parsed is not None and normalized_tool not in ("", "null", "none"):
        return (
            [
                {
                    "id": f"json_{turn_index}_0",
                    "name": tool_value,
                    "arguments_raw": parsed.get("arguments"),
                }
            ],
            "",
        )
    if parsed is not None and isinstance(parsed.get("answer"), str):
        return [], parsed["answer"]
    return [], content


def run_question(
    *,
    model_info: dict[str, Any],
    mode: str,
    question: dict[str, Any],
    repeat: int,
    tools: dict[str, dict[str, Any]],
    timeout: float,
    max_tokens: int | None,
    max_tool_calls: int,
    call_counter: dict[tuple[str, str], int],
) -> dict[str, Any]:
    host = model_info["host"]
    model = model_info["model"]
    base_url = model_info["base_url"]
    started_at = now_iso()
    wall_start = time.perf_counter()
    system_prompt = (
        NATIVE_SYSTEM_PROMPT if mode == "native" else json_system_prompt(tools)
    )
    messages: list[dict[str, Any]] = [
        {"role": "system", "content": system_prompt},
        {"role": "user", "content": question["question"]},
    ]
    turns: list[dict[str, Any]] = []
    parsed_tool_calls: list[dict[str, Any]] = []
    actual_sequence: list[str] = []
    final_answer = ""
    total_tool_calls = 0
    limit_exceeded = False
    fatal_error_kind: str | None = None
    model_call_index = call_counter.get((host, model), 0)
    usage_totals = {"prompt_tokens": 0, "completion_tokens": 0, "total_tokens": 0}
    usage_seen = False

    for turn_index in range(max_tool_calls + 3):
        kind = "initial" if turn_index == 0 else "followup"
        call_index = _next_call_index(call_counter, host, model)
        response = call_chat(
            base_url=base_url,
            model=model,
            messages=messages,
            mode=mode,
            tools=tools,
            timeout=timeout,
            max_tokens=max_tokens,
        )
        turn = {
            "turn_index": turn_index,
            "kind": kind,
            "call_index": call_index,
            "device_index": model_call_index,
            "started_at": now_iso(),
            "elapsed_ms": response.get("elapsed_ms"),
            "ttft_ms": response.get("ttft_ms"),
            "first_event_ms": response.get("first_event_ms"),
            "http_status": response.get("http_status"),
            "transport": response.get("transport"),
            "error": response.get("error"),
            "error_kind": response.get("error_kind"),
            "raw_response": response.get("raw_response"),
            "raw_stream_events": response.get("raw_stream_events") or [],
            "raw_event_count": len(response.get("raw_stream_events") or []),
            "finish_reason": response.get("finish_reason"),
        }
        if response.get("fallback_reason"):
            turn["fallback_reason"] = response.get("fallback_reason")
        if response.get("fallback_error"):
            turn["fallback_error"] = response.get("fallback_error")
        turns.append(turn)
        usage = response.get("usage")
        if isinstance(usage, dict):
            usage_seen = True
            for field in usage_totals:
                value = usage.get(field)
                if isinstance(value, (int, float)):
                    usage_totals[field] += int(value)
        if response.get("error"):
            fatal_error_kind = response.get("error_kind") or "http_error"
            break
        message = response.get("message")
        if not isinstance(message, dict):
            raw = response.get("raw_response") or {}
            message, message_error = extract_raw_message(raw if isinstance(raw, dict) else {})
            if message_error and not fatal_error_kind:
                fatal_error_kind = "parse_error"
                break
        raw_content = message.get("content")
        raw_content_text = raw_content if isinstance(raw_content, str) else ""
        raw_calls, answer_text = _extract_calls_and_answer(mode, message, turn_index)
        validated: list[dict[str, Any]] = []
        for index, item in enumerate(raw_calls):
            name = item.get("name")
            name_value = str(name) if isinstance(name, str) else None
            known = bool(name_value and name_value in tools)
            if known:
                parsed_args, errors = validate_arguments(tools[name_value], item.get("arguments_raw"))
            else:
                parsed_args = item.get("arguments_raw")
                errors = ["unknown_tool_name"]
            call_id = item.get("id") or f"call_{turn_index}_{index}"
            entry = {
                "turn_index": turn_index,
                "id": str(call_id),
                "name": name_value,
                "arguments_raw": item.get("arguments_raw"),
                "arguments": parsed_args,
                "arguments_valid": bool(known and not errors),
                "known_tool": known,
                "schema_errors": errors,
            }
            entry_for_output = {key: value for key, value in entry.items() if key != "turn_index"}
            parsed_tool_calls.append({"turn_index": turn_index, **entry_for_output})
            validated.append(entry)
        if not validated:
            final_answer = answer_text
            break
        if total_tool_calls + len(validated) > max_tool_calls:
            limit_exceeded = True
            break
        total_tool_calls += len(validated)
        actual_sequence.extend(item["name"] or "<none>" for item in validated)
        if mode == "native":
            assistant_calls = []
            for item in validated:
                arguments_raw = item.get("arguments_raw")
                arguments_text = (
                    arguments_raw
                    if isinstance(arguments_raw, str)
                    else json.dumps(arguments_raw, ensure_ascii=False)
                )
                assistant_calls.append(
                    {
                        "id": item["id"],
                        "type": "function",
                        "function": {
                            "name": item["name"] or "",
                            "arguments": arguments_text,
                        },
                    }
                )
            messages.append(
                {
                    "role": "assistant",
                    "content": answer_text or None,
                    "tool_calls": assistant_calls,
                }
            )
            for item in validated:
                fake = (
                    tools[item["name"]]["fake_result"]
                    if item["known_tool"] and item["name"] in tools
                    else {"error": "unknown_tool", "tool": item["name"]}
                )
                messages.append(
                    {
                        "role": "tool",
                        "tool_call_id": item["id"],
                        "name": item["name"] or "",
                        "content": json.dumps(fake, ensure_ascii=False),
                    }
                )
        else:
            item = validated[0]
            messages.append({"role": "assistant", "content": raw_content_text})
            fake = (
                tools[item["name"]]["fake_result"]
                if item["known_tool"] and item["name"] in tools
                else {"error": "unknown_tool", "tool": item["name"]}
            )
            followup_prompt = (
                f"工具 {item['name']} 回傳結果（探測假資料）：\n"
                f"{json.dumps(fake, ensure_ascii=False)}\n"
                "若還需要其他工具，請只輸出 JSON："
                '{"tool":"<工具名稱>","arguments":{...}}。'
                "否則請依工具結果用繁體中文回答問題。"
            )
            messages.append({"role": "user", "content": followup_prompt})

    outcome = evaluate_outcome(
        question=question,
        parsed_tool_calls=parsed_tool_calls,
        actual_sequence=actual_sequence,
        final_answer=final_answer,
        turns=turns,
        tools=tools,
        limit_exceeded=limit_exceeded,
        fatal_error_kind=fatal_error_kind,
    )
    total_elapsed = round((time.perf_counter() - wall_start) * 1000.0, 2)
    return {
        "model": model,
        "host": host,
        "endpoint": base_url.rstrip("/") + "/v1/chat/completions",
        "mode": mode,
        "question_id": question["id"],
        "category": question.get("category"),
        "repeat": repeat,
        "model_call_index": model_call_index,
        "started_at": started_at,
        "finished_at": now_iso(),
        "total_elapsed_ms": total_elapsed,
        "turns": turns,
        "parsed_tool_calls": parsed_tool_calls,
        "final_answer": final_answer,
        "outcome": outcome,
        "usage": usage_totals if usage_seen else None,
    }


def _percentile(sorted_values: list[float], ratio: float) -> float | None:
    if not sorted_values:
        return None
    if len(sorted_values) == 1:
        return round(sorted_values[0], 2)
    position = (len(sorted_values) - 1) * ratio
    lower = int(position)
    upper = min(lower + 1, len(sorted_values) - 1)
    fraction = position - lower
    value = sorted_values[lower] + (sorted_values[upper] - sorted_values[lower]) * fraction
    return round(value, 2)


def stat_block(values: list[Any]) -> dict[str, Any]:
    numbers = sorted(float(value) for value in values if isinstance(value, (int, float)))
    return {
        "count": len(numbers),
        "p50": _percentile(numbers, 0.5),
        "p95": _percentile(numbers, 0.95),
    }


def count_block(flags: list[bool]) -> dict[str, int]:
    return {"passed": sum(1 for flag in flags if flag), "total": len(flags)}


def _aggregate_gpu(rows: list[dict[str, Any]]) -> dict[str, Any]:
    available = [
        row["resource"]["gpu"]
        for row in rows
        if isinstance(row.get("resource"), dict)
        and isinstance(row["resource"].get("gpu"), dict)
        and row["resource"]["gpu"].get("available")
    ]
    if not available:
        reasons = {
            str((row.get("resource") or {}).get("gpu", {}).get("reason"))
            for row in rows
            if isinstance(row.get("resource"), dict)
        }
        return {
            "available": False,
            "reason": "; ".join(sorted(reason for reason in reasons if reason))
            or "no GPU metrics available",
        }
    result: dict[str, Any] = {
        "available": True,
        "backend": available[0].get("backend"),
        "runs_with_gpu": len(available),
    }
    for field in (
        "utilization_pct_max",
        "memory_used_mb_max",
        "memory_total_mb_max",
        "in_use_memory_bytes_max",
        "alloc_memory_bytes_max",
        "power_w_max",
    ):
        values = [
            item[field]
            for item in available
            if isinstance(item.get(field), (int, float))
        ]
        if values:
            result[field] = max(values)
    return result


def summarize_runs(
    runs: list[dict[str, Any]],
    *,
    endpoints: list[dict[str, Any]],
    meta: dict[str, Any],
    question_ids: list[str],
) -> dict[str, Any]:
    grouped: dict[tuple[str, str, str], list[dict[str, Any]]] = defaultdict(list)
    first_success_index: dict[tuple[str, str], int] = {}
    for run in runs:
        grouped[(run["host"], run["model"], run["mode"])].append(run)
        key = (run["host"], run["model"])
        for turn in run.get("turns") or []:
            if (
                turn.get("kind") == "initial"
                and turn.get("http_status") == 200
                and not turn.get("error")
                and isinstance(turn.get("call_index"), int)
            ):
                current = first_success_index.get(key)
                if current is None or turn["call_index"] < current:
                    first_success_index[key] = int(turn["call_index"])
    model_rows: list[dict[str, Any]] = []
    for (host, model, mode), entries in grouped.items():
        tool_runs = [
            item for item in entries if item["outcome"]["expected_tool_sequence"]
        ]
        no_tool_runs = [
            item for item in entries if not item["outcome"]["expected_tool_sequence"]
        ]
        question_classifications: dict[str, set[str]] = defaultdict(set)
        for item in entries:
            question_classifications[item["question_id"]].add(
                item["outcome"]["classify"]
            )
        consistent = sum(
            1 for qid in question_ids if len(question_classifications.get(qid, set())) <= 1
        )
        first_turn_turns = [
            turn
            for item in entries
            for turn in item["turns"]
            if turn.get("kind") == "initial"
        ]
        followup_turns = [
            turn
            for item in entries
            for turn in item["turns"]
            if turn.get("kind") == "followup"
        ]
        first_success_call = first_success_index.get((host, model))
        cold_turns = [
            turn
            for turn in first_turn_turns
            if turn.get("call_index") == first_success_call
        ]
        warm_turns = [
            turn
            for turn in first_turn_turns
            if not turn.get("error")
            and turn.get("http_status") == 200
            and turn.get("call_index") != first_success_call
        ]
        token_totals = {"prompt_tokens": 0, "completion_tokens": 0, "total_tokens": 0}
        runs_with_usage = 0
        for item in entries:
            usage = item.get("usage")
            if isinstance(usage, dict):
                runs_with_usage += 1
                for field in token_totals:
                    value = usage.get(field)
                    if isinstance(value, (int, float)):
                        token_totals[field] += int(value)
        error_counter = Counter(item["outcome"]["classify"] for item in entries)
        schema_errors = Counter()
        for item in entries:
            for kind in item["outcome"].get("schema_error_kinds") or []:
                schema_errors[kind] += 1
        rss_values = [
            item["resource"]["rss_peak_bytes"]
            for item in entries
            if isinstance(item.get("resource"), dict)
            and isinstance(item["resource"].get("rss_peak_bytes"), int)
        ]
        first_error = None
        for item in entries:
            for turn in item["turns"]:
                if turn.get("error"):
                    first_error = turn.get("error")
                    break
            if first_error:
                break
        row = {
            "host": host,
            "model": model,
            "mode": mode,
            "reachable": not all(
                item["outcome"]["classify"] == "unreachable" for item in entries
            ),
            "total_runs": len(entries),
            "tool_question_runs": len(tool_runs),
            "no_tool_question_runs": len(no_tool_runs),
            "valid_tool_call": count_block(
                [item["outcome"]["valid_tool_call"] for item in tool_runs]
            ),
            "tool_name_correct": count_block(
                [item["outcome"]["tool_name_correct"] for item in tool_runs]
            ),
            "sequence_exact_match": count_block(
                [item["outcome"]["sequence_exact_match"] for item in tool_runs]
            ),
            "args_schema_valid": count_block(
                [item["outcome"]["args_schema_valid"] for item in tool_runs]
            ),
            "no_tool_ok": count_block(
                [item["outcome"]["classify"] == "ok_no_tool" for item in no_tool_runs]
            ),
            "false_tool_call": {
                "count": sum(
                    1 for item in no_tool_runs if item["outcome"]["false_tool_call"]
                ),
                "total": len(no_tool_runs),
            },
            "multiple_tool_calls": {
                "count": sum(
                    1 for item in tool_runs if item["outcome"]["multiple_tool_calls"]
                ),
                "total": len(tool_runs),
            },
            "followup_answer_ok": count_block(
                [item["outcome"]["followup_answer_ok"] is True for item in tool_runs]
            ),
            "tool_result_consumed": count_block(
                [item["outcome"]["tool_result_consumed"] is True for item in tool_runs]
            ),
            "followup_nonempty_answer": count_block(
                [item["outcome"]["followup_nonempty_answer"] is True for item in tool_runs]
            ),
            "referenced_tool_result": count_block(
                [item["outcome"]["referenced_tool_result"] is True for item in tool_runs]
            ),
            "possible_fabrication": {
                "count": sum(
                    1 for item in tool_runs if item["outcome"]["possible_fabrication"]
                ),
                "total": len(tool_runs),
            },
            "limit_exceeded": {
                "count": sum(
                    1 for item in tool_runs if item["outcome"]["limit_exceeded"]
                ),
                "total": len(tool_runs),
            },
            "repeat_consistency": {
                "consistent_questions": consistent,
                "total_questions": len(question_ids),
            },
            "latency_ms": {
                "first_turn": stat_block(
                    [turn.get("elapsed_ms") for turn in first_turn_turns]
                ),
                "followup": stat_block(
                    [turn.get("elapsed_ms") for turn in followup_turns]
                ),
                "flow": stat_block(
                    [item.get("total_elapsed_ms") for item in entries]
                ),
            },
            "latency_cold_warm_ms": {
                "cold_first_success": stat_block(
                    [turn.get("elapsed_ms") for turn in cold_turns]
                ),
                "warm_first_turn": stat_block(
                    [turn.get("elapsed_ms") for turn in warm_turns]
                ),
            },
            "ttft_ms": {
                "first_turn": stat_block(
                    [turn.get("ttft_ms") for turn in first_turn_turns]
                ),
                "followup": stat_block(
                    [turn.get("ttft_ms") for turn in followup_turns]
                ),
                "missing_turns": sum(
                    1
                    for turn in first_turn_turns + followup_turns
                    if turn.get("ttft_ms") is None
                ),
                "total_turns": len(first_turn_turns) + len(followup_turns),
            },
            "token_usage": {
                **token_totals,
                "runs_with_usage": runs_with_usage,
            },
            "errors": dict(error_counter),
            "schema_error_kinds": dict(schema_errors),
            "sample_error": first_error,
            "gpu": _aggregate_gpu(entries),
            "rss_peak_bytes": max(rss_values) if rss_values else None,
        }
        model_rows.append(row)
    return {"meta": meta, "endpoints": endpoints, "model_rows": model_rows}


def _count_text(block: dict[str, Any]) -> str:
    if "passed" in block:
        return f"{block['passed']}/{block['total']}"
    return f"{block.get('count', 0)}/{block.get('total', 0)}"


def _stat_text(block: dict[str, Any]) -> str:
    if not block.get("count"):
        return "—"
    return f"{block['p50']}/{block['p95']}"


def _gpu_text(gpu: dict[str, Any]) -> str:
    if not gpu.get("available"):
        return "n/a"
    parts = []
    if gpu.get("utilization_pct_max") is not None:
        parts.append(f"util {gpu['utilization_pct_max']}%")
    if gpu.get("memory_used_mb_max") is not None:
        parts.append(f"mem {gpu['memory_used_mb_max']}MB")
    if gpu.get("in_use_memory_bytes_max") is not None:
        parts.append(f"mem {gpu['in_use_memory_bytes_max']}B")
    if gpu.get("power_w_max") is not None:
        parts.append(f"power {gpu['power_w_max']}W")
    return ", ".join(parts) or "available"


def render_comparison_markdown(summary: dict[str, Any]) -> str:
    meta = summary["meta"]
    lines: list[str] = [
        "# P0 Tool-Calling Probe Comparison",
        "",
        f"- Generated: {meta.get('generated_at')}",
        f"- Baseline commit: {meta.get('baseline_commit')}",
        f"- Repeats: {meta.get('repeats')} · Modes: {', '.join(meta.get('modes', []))}"
        f" · Questions: {meta.get('questions')} · Max tool calls: {meta.get('max_tool_calls')}",
        f"- Smoke run: {meta.get('smoke')}",
        "",
        "## Endpoint discovery",
        "",
    ]
    for endpoint in summary.get("endpoints") or []:
        status = "reachable" if endpoint.get("reachable") else f"unreachable ({endpoint.get('error')})"
        lines.append(
            f"- {endpoint.get('host')} ({endpoint.get('base_url')}): {status}; "
            f"chat models: {', '.join(endpoint.get('chat_models') or []) or '—'}"
        )
    lines.extend(
        [
            "",
            "## Correctness (absolute counts)",
            "",
            "| Model | Mode | Valid call | Name/order | Exact seq | Args schema | "
            "No-tool ok | False call | Follow-up ok | Consumed/nonempty/ref/fab | Consistency |",
            "| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | ---: |",
        ]
    )
    for row in summary["model_rows"]:
        model_label = f"{row['host']}:{row['model']}"
        components = " ".join(
            [
                f"consumed={_count_text(row['tool_result_consumed'])}",
                f"nonempty={_count_text(row['followup_nonempty_answer'])}",
                f"ref={_count_text(row['referenced_tool_result'])}",
                f"fab={_count_text(row['possible_fabrication'])}",
            ]
        )
        lines.append(
            f"| {model_label} | {row['mode']} | {_count_text(row['valid_tool_call'])} | "
            f"{_count_text(row['tool_name_correct'])} | "
            f"{_count_text(row['sequence_exact_match'])} | "
            f"{_count_text(row['args_schema_valid'])} | "
            f"{_count_text(row['no_tool_ok'])} | {_count_text(row['false_tool_call'])} | "
            f"{_count_text(row['followup_answer_ok'])} | {components} | "
            f"{row['repeat_consistency']['consistent_questions']}/"
            f"{row['repeat_consistency']['total_questions']} |"
        )
    lines.extend(
        [
            "",
            "## Latency, TTFT and resources (ms unless noted)",
            "",
            "| Model | Mode | First turn p50/p95 | Follow-up p50/p95 | "
            "TTFT first p50/p95 | TTFT follow-up p50/p95 | Flow p50/p95 | "
            "Cold first success / warm first turn p50 | GPU | Tokens | Errors |",
            "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |",
        ]
    )
    for row in summary["model_rows"]:
        model_label = f"{row['host']}:{row['model']}"
        tokens = row["token_usage"]
        lines.append(
            f"| {model_label} | {row['mode']} | "
            f"{_stat_text(row['latency_ms']['first_turn'])} | "
            f"{_stat_text(row['latency_ms']['followup'])} | "
            f"{_stat_text(row['ttft_ms']['first_turn'])} | "
            f"{_stat_text(row['ttft_ms']['followup'])} | "
            f"{_stat_text(row['latency_ms']['flow'])} | "
            f"{_stat_text(row['latency_cold_warm_ms']['cold_first_success'])}"
            f" / {_stat_text(row['latency_cold_warm_ms']['warm_first_turn'])} | "
            f"{_gpu_text(row['gpu'])} | "
            f"{tokens.get('total_tokens', 0)} (n={tokens.get('runs_with_usage', 0)}) | "
            f"{row['errors']} |"
        )
    lines.extend(
        [
            "",
            "## Notes",
            "",
            "- All counts are absolute numerators/denominators; no single success implies usability.",
            "- Follow-up ok = tool result consumed AND nonempty final answer AND answer references "
            "at least one key token from fake tool result.",
            "- possible_fabrication is a heuristic flag based on article/case/paragraph "
            "identifiers absent from question and fake results; review manually.",
            "- TTFT is measured on streaming requests; non-stream fallback reports null TTFT.",
            "- GPU metrics are best-effort (NVIDIA nvidia-smi / Apple ioreg); null if unavailable.",
            "- Cold/warm labels use the first observed model call vs subsequent calls in this run only.",
            "",
        ]
    )
    return "\n".join(lines)


def write_comparison_csv(path: Path, summary: dict[str, Any]) -> None:
    fieldnames = [
        "host",
        "model",
        "mode",
        "reachable",
        "valid_tool_call",
        "tool_name_correct",
        "sequence_exact_match",
        "args_schema_valid",
        "no_tool_ok",
        "false_tool_call",
        "multiple_tool_calls",
        "followup_answer_ok",
        "tool_result_consumed",
        "followup_nonempty_answer",
        "referenced_tool_result",
        "possible_fabrication",
        "repeat_consistency",
        "first_turn_p50_ms",
        "first_turn_p95_ms",
        "followup_p50_ms",
        "followup_p95_ms",
        "ttft_first_p50_ms",
        "ttft_first_p95_ms",
        "ttft_followup_p50_ms",
        "ttft_followup_p95_ms",
        "flow_p50_ms",
        "flow_p95_ms",
        "gpu",
        "token_total",
        "errors",
    ]
    with path.open("w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=fieldnames)
        writer.writeheader()
        for row in summary["model_rows"]:
            writer.writerow(
                {
                    "host": row["host"],
                    "model": row["model"],
                    "mode": row["mode"],
                    "reachable": row["reachable"],
                    "valid_tool_call": _count_text(row["valid_tool_call"]),
                    "tool_name_correct": _count_text(row["tool_name_correct"]),
                    "sequence_exact_match": _count_text(row["sequence_exact_match"]),
                    "args_schema_valid": _count_text(row["args_schema_valid"]),
                    "no_tool_ok": _count_text(row["no_tool_ok"]),
                    "false_tool_call": _count_text(row["false_tool_call"]),
                    "multiple_tool_calls": _count_text(row["multiple_tool_calls"]),
                    "followup_answer_ok": _count_text(row["followup_answer_ok"]),
                    "tool_result_consumed": _count_text(row["tool_result_consumed"]),
                    "followup_nonempty_answer": _count_text(row["followup_nonempty_answer"]),
                    "referenced_tool_result": _count_text(row["referenced_tool_result"]),
                    "possible_fabrication": _count_text(row["possible_fabrication"]),
                    "repeat_consistency": (
                        f"{row['repeat_consistency']['consistent_questions']}/"
                        f"{row['repeat_consistency']['total_questions']}"
                    ),
                    "first_turn_p50_ms": row["latency_ms"]["first_turn"]["p50"],
                    "first_turn_p95_ms": row["latency_ms"]["first_turn"]["p95"],
                    "followup_p50_ms": row["latency_ms"]["followup"]["p50"],
                    "followup_p95_ms": row["latency_ms"]["followup"]["p95"],
                    "ttft_first_p50_ms": row["ttft_ms"]["first_turn"]["p50"],
                    "ttft_first_p95_ms": row["ttft_ms"]["first_turn"]["p95"],
                    "ttft_followup_p50_ms": row["ttft_ms"]["followup"]["p50"],
                    "ttft_followup_p95_ms": row["ttft_ms"]["followup"]["p95"],
                    "flow_p50_ms": row["latency_ms"]["flow"]["p50"],
                    "flow_p95_ms": row["latency_ms"]["flow"]["p95"],
                    "gpu": json.dumps(row["gpu"], ensure_ascii=False),
                    "token_total": row["token_usage"].get("total_tokens", 0),
                    "errors": json.dumps(row["errors"], ensure_ascii=False),
                }
            )


def self_test(tools: dict[str, dict[str, Any]]) -> None:
    failures: list[str] = []

    def check(condition: bool, message: str) -> None:
        if not condition:
            failures.append(message)

    # Schema validation cases
    _, errors = validate_arguments(tools["search_law"], {"query": "x", "scope": "invalid"})
    check(any(error.startswith("enum_violation") for error in errors), "enum violation")
    _, errors = validate_arguments(tools["search_law"], {})
    check(any(error.startswith("missing_required") for error in errors), "missing required")
    check("empty_object:$" in errors, "empty object")
    _, errors = validate_arguments(tools["search_law"], {"query": ""})
    check(any(error.startswith("empty_string") for error in errors), "empty string")
    _, errors = validate_arguments(tools["search_law"], {"query": "x", "extra": 1})
    check(any(error.startswith("unexpected_property") for error in errors), "extra prop")
    _, errors = validate_arguments(tools["search_law"], {"query": 123})
    check(any(error.startswith("wrong_type") for error in errors), "wrong type")
    parsed, errors = validate_arguments(
        tools["search_law"], json.dumps({"query": "x", "scope": "law"})
    )
    check(not errors and isinstance(parsed, dict), "json string arguments")
    _, errors = validate_arguments(tools["search_law"], "{bad")
    check(errors == ["arguments_not_json"], "malformed json arguments")
    _, errors = validate_arguments(tools["search_law"], "")
    check(errors == ["empty_arguments_string"], "empty arguments string")
    _, errors = validate_arguments(tools["search_law"], [1, 2])
    check(errors and errors[0].startswith("arguments_not_object"), "non object arguments")
    _, errors = validate_arguments(tools["verify_citation"], {"law_name": "x"})
    check(any("article_no" in error for error in errors), "missing nested required")
    _, errors = validate_arguments(tools["search_judgment"], {"query": "x", "sort_by": "bad"})
    check(any(error.startswith("enum_violation") for error in errors), "enum other tool")

    # JSON reply parsing
    parsed, error = parse_json_tool_reply('```json\n{"tool":"search_law","arguments":{}}\n```')
    check(error is None and parsed is not None and parsed.get("tool") == "search_law", "fenced")
    parsed, error = parse_json_tool_reply('{"tool": null, "answer": "hi"}')
    check(error is None and parsed is not None and parsed.get("answer") == "hi", "null tool")
    _, error = parse_json_tool_reply("not json")
    check(error == "json_parse_error", "bad json reply")

    # Streaming accumulator with multiple tool call deltas
    accum = {
        "id": None,
        "model": "m",
        "content_parts": [],
        "tool_calls": {},
        "finish_reason": None,
        "usage": None,
    }
    chunk1 = {
        "id": "c1",
        "choices": [
            {
                "delta": {
                    "tool_calls": [
                        {
                            "index": 0,
                            "id": "call_a",
                            "function": {"name": "search_law", "arguments": '{"query":'},
                        }
                    ]
                }
            }
        ],
    }
    chunk2 = {
        "choices": [
            {
                "finish_reason": "tool_calls",
                "delta": {
                    "tool_calls": [
                        {
                            "index": 0,
                            "function": {"arguments": '"x"}'},
                        },
                        {
                            "index": 1,
                            "id": "call_b",
                            "function": {"name": "verify_citation", "arguments": "{}"},
                        },
                    ]
                },
            }
        ]
    }
    check(apply_chat_chunk(accum, chunk1), "tool delta 1 token")
    apply_chat_chunk(accum, chunk2)
    message = finalize_accumulated_message(accum)
    calls = message.get("tool_calls") or []
    check(len(calls) == 2, "two accumulated tool calls")
    check(calls[0]["function"]["arguments"] == '{"query":"x"}', "argument concatenation")
    check(calls[1]["function"]["name"] == "verify_citation", "second call name")

    # Outcome classification cases
    question_single = {"question": "q", "expected_tool_sequence": ["search_law"]}
    question_none = {"question": "q", "expected_tool_sequence": []}
    question_multi = {
        "question": "q",
        "expected_tool_sequence": ["search_law", "search_judgment"],
    }
    base_tool_call = [
        {
            "known_tool": True,
            "arguments_valid": True,
            "schema_errors": [],
            "arguments": {"query": "x"},
            "name": "search_law",
        }
    ]
    good_turns = [
        {"kind": "initial", "http_status": 200, "error": None},
        {"kind": "followup", "http_status": 200, "error": None},
    ]
    outcome = evaluate_outcome(
        question=question_single,
        parsed_tool_calls=base_tool_call,
        actual_sequence=["search_law"],
        final_answer="依工具結果是證券交易法 157-1",
        turns=good_turns,
        tools=tools,
        limit_exceeded=False,
        fatal_error_kind=None,
    )
    check(outcome["classify"] == "ok_tool", "ok_tool classify")
    check(outcome["referenced_tool_result"] is True, "referenced token")
    outcome = evaluate_outcome(
        question=question_none,
        parsed_tool_calls=[],
        actual_sequence=[],
        final_answer="你好",
        turns=[{"kind": "initial", "http_status": 200, "error": None}],
        tools=tools,
        limit_exceeded=False,
        fatal_error_kind=None,
    )
    check(outcome["classify"] == "ok_no_tool", "ok_no_tool")
    outcome = evaluate_outcome(
        question=question_none,
        parsed_tool_calls=base_tool_call,
        actual_sequence=["search_law"],
        final_answer="",
        turns=good_turns,
        tools=tools,
        limit_exceeded=False,
        fatal_error_kind=None,
    )
    check(outcome["classify"] == "false_tool", "false_tool")
    outcome = evaluate_outcome(
        question=question_single,
        parsed_tool_calls=[],
        actual_sequence=[],
        final_answer="direct",
        turns=[{"kind": "initial", "http_status": 200, "error": None}],
        tools=tools,
        limit_exceeded=False,
        fatal_error_kind=None,
    )
    check(outcome["classify"] == "miss_tool", "miss_tool")
    outcome = evaluate_outcome(
        question=question_multi,
        parsed_tool_calls=base_tool_call,
        actual_sequence=["search_law"],
        final_answer="證券交易法 157-1",
        turns=good_turns,
        tools=tools,
        limit_exceeded=False,
        fatal_error_kind=None,
    )
    check(outcome["classify"] == "miss_tool", "multi missing step")
    outcome = evaluate_outcome(
        question=question_single,
        parsed_tool_calls=[
            {**base_tool_call[0], "arguments_valid": False, "schema_errors": ["enum_violation:x"]}
        ],
        actual_sequence=["search_law"],
        final_answer="x",
        turns=good_turns,
        tools=tools,
        limit_exceeded=False,
        fatal_error_kind=None,
    )
    check(outcome["classify"] == "invalid_args", "invalid_args")
    outcome = evaluate_outcome(
        question=question_single,
        parsed_tool_calls=base_tool_call,
        actual_sequence=["search_law"],
        final_answer="x",
        turns=good_turns,
        tools=tools,
        limit_exceeded=True,
        fatal_error_kind=None,
    )
    check(outcome["classify"] == "max_tool_calls", "max_tool_calls")
    outcome = evaluate_outcome(
        question=question_single,
        parsed_tool_calls=base_tool_call,
        actual_sequence=["search_law"],
        final_answer="x",
        turns=good_turns,
        tools=tools,
        limit_exceeded=False,
        fatal_error_kind="timeout",
    )
    check(outcome["classify"] == "timeout", "fatal timeout")
    fabricated = detect_possible_fabrication(
        "答案是證券交易法第 200 條", "證券交易法第 157-1 條"
    )
    check(fabricated == ["第 200 條"], "fabrication heuristic")
    if failures:
        for item in failures:
            print(f"SELF-TEST FAILED: {item}", file=sys.stderr)
        raise SystemExit(1)
    print(f"SELF-TEST OK ({len(tools)} tools loaded)")


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="P0 standalone tool-calling probe")
    parser.add_argument(
        "--output-dir",
        default=None,
        help="output directory (default .run/p0-agent-probe/run-<UTC timestamp>)",
    )
    parser.add_argument("--repeats", type=int, default=3)
    parser.add_argument("--modes", default="native,json")
    parser.add_argument("--timeout", type=float, default=120.0)
    parser.add_argument(
        "--max-tokens",
        type=int,
        default=512,
        help="maximum generated tokens per request (0 disables)",
    )
    parser.add_argument(
        "--models",
        default=None,
        help="comma-separated host:model entries; omit to auto-discover chat models",
    )
    parser.add_argument("--max-tool-calls", type=int, default=5)
    parser.add_argument("--question-ids", default=None)
    parser.add_argument("--self-test", action="store_true")
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    questions, tools = load_contracts()
    if args.self_test:
        self_test(tools)
        return 0
    if args.repeats < 1:
        raise SystemExit("--repeats must be >= 1")
    if args.max_tool_calls < 1:
        raise SystemExit("--max-tool-calls must be >= 1")
    modes = [item.strip() for item in args.modes.split(",") if item.strip()]
    for mode in modes:
        if mode not in ("native", "json"):
            raise SystemExit(f"unsupported mode: {mode}")
    questions_to_run = list(questions)
    if args.question_ids:
        wanted = {item.strip() for item in args.question_ids.split(",") if item.strip()}
        questions_to_run = [item for item in questions if item["id"] in wanted]
        missing_ids = wanted - {item["id"] for item in questions_to_run}
        if missing_ids:
            raise SystemExit(f"unknown question ids: {', '.join(sorted(missing_ids))}")
    endpoints = discover_endpoints()
    models = resolve_models(args.models, endpoints)
    if not models:
        raise SystemExit("no chat models resolved; check endpoints or pass --models")
    if args.output_dir:
        output_dir = Path(args.output_dir)
    else:
        stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
        output_dir = ROOT / ".run" / "p0-agent-probe" / f"run-{stamp}"
    output_dir.mkdir(parents=True, exist_ok=True)
    (output_dir / "raw").mkdir(parents=True, exist_ok=True)

    total_runs = len(models) * len(modes) * len(questions_to_run) * args.repeats
    print(
        f"Probe start: models={len(models)} modes={len(modes)} "
        f"questions={len(questions_to_run)} repeats={args.repeats} total_runs={total_runs}"
    )
    call_counter: dict[tuple[str, str], int] = {}
    runs: list[dict[str, Any]] = []
    completed = 0
    for model_info in models:
        for mode in modes:
            for question in questions_to_run:
                for repeat in range(1, args.repeats + 1):
                    sampler = ResourceSampler(
                        model_info["host"],
                        next(
                            (
                                endpoint["port"]
                                for endpoint in DEFAULT_ENDPOINTS
                                if endpoint["host"] == model_info["host"]
                            ),
                            None,
                        ),
                    )
                    sampler.start()
                    run = run_question(
                        model_info=model_info,
                        mode=mode,
                        question=question,
                        repeat=repeat,
                        tools=tools,
                        timeout=args.timeout,
                        max_tokens=args.max_tokens if args.max_tokens > 0 else None,
                        max_tool_calls=args.max_tool_calls,
                        call_counter=call_counter,
                    )
                    run["resource"] = sampler.stop()
                    runs.append(run)
                    raw_dir = (
                        output_dir
                        / "raw"
                        / slugify(f"{model_info['host']}__{model_info['model']}")
                        / mode
                    )
                    raw_dir.mkdir(parents=True, exist_ok=True)
                    raw_path = raw_dir / f"{question['id']}-r{repeat}.json"
                    raw_path.write_text(
                        json.dumps(run, ensure_ascii=False, indent=2), encoding="utf-8"
                    )
                    completed += 1
                    outcome = run["outcome"]
                    turn0 = run["turns"][0] if run["turns"] else {}
                    print(
                        f"[{completed}/{total_runs}] {model_info['host']}:"
                        f"{model_info['model']} {mode} {question['id']} r{repeat} "
                        f"-> {outcome['classify']} "
                        f"({turn0.get('elapsed_ms')}ms, ttft={turn0.get('ttft_ms')}ms)",
                        flush=True,
                    )
    meta = {
        "generated_at": now_iso(),
        "baseline_commit": "14dd857",
        "repeats": args.repeats,
        "modes": modes,
        "questions": len(questions_to_run),
        "question_ids": [item["id"] for item in questions_to_run],
        "max_tool_calls": args.max_tool_calls,
        "timeout_seconds": args.timeout,
        "max_tokens": args.max_tokens if args.max_tokens > 0 else None,
        "smoke": args.repeats == 1,
        "python": sys.version.split()[0],
        "platform": sys.platform,
    }
    summary = summarize_runs(
        runs,
        endpoints=endpoints,
        meta=meta,
        question_ids=[item["id"] for item in questions_to_run],
    )
    (output_dir / "summary.json").write_text(
        json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    (output_dir / "comparison.md").write_text(
        render_comparison_markdown(summary), encoding="utf-8"
    )
    write_comparison_csv(output_dir / "comparison.csv", summary)
    print(f"Probe complete: {completed} runs -> {output_dir}")
    print(render_comparison_markdown(summary))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
