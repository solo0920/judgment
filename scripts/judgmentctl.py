#!/usr/bin/env python3
"""Small local control/status CLI for the Judgment web console.

Only the Python standard library is used so the menu bar app can call this
script with /usr/bin/python3 even when the project virtualenv is unavailable.
"""

from __future__ import annotations

import argparse
import json
import os
import platform
import re
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlparse
from typing import Any, Dict, List, Optional

SCHEMA_VERSION = "1.0"
ROOT = Path(__file__).resolve().parents[1]
PORT = int(os.environ.get("JUDGMENT_PORT", "9200"))
AGENT_PORT = int(os.environ.get("JUDGMENT_POWER_PORT", "9201"))
LABEL = os.environ.get("JUDGMENT_WEB_AGENT_LABEL", "com.judgment.web")
DOMAIN = f"gui/{os.getuid()}"
PLIST = Path.home() / "Library/LaunchAgents" / f"{LABEL}.plist"
RUN_DIR = ROOT / ".run"
WEB_LOG = RUN_DIR / "web.log"
POWER_AGENT_LOG = Path(tempfile.gettempdir()) / "judgment-power-agent.log"
MENUBAR_LOG = Path.home() / "Library" / "Logs" / "judgment-menubar.log"
LSOF = shutil.which("lsof") or "/usr/sbin/lsof"


def _run(
    command: List[str],
    *,
    timeout: float = 3.0,
    env: Optional[Dict[str, str]] = None,
) -> subprocess.CompletedProcess[str]:
    try:
        return subprocess.run(
            command,
            capture_output=True,
            text=True,
            timeout=timeout,
            env=env,
            check=False,
        )
    except (FileNotFoundError, OSError, subprocess.TimeoutExpired) as exc:
        return subprocess.CompletedProcess(command, 127, "", str(exc))


def _http_json(url: str, timeout: float = 2.0) -> tuple[int, Any]:
    try:
        with urllib.request.urlopen(url, timeout=timeout) as response:
            body = response.read().decode("utf-8", "replace")
            try:
                return int(response.status), json.loads(body)
            except json.JSONDecodeError:
                return int(response.status), None
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8", "replace")
        try:
            return int(exc.code), json.loads(body)
        except json.JSONDecodeError:
            return int(exc.code), None
    except (urllib.error.URLError, OSError, ValueError):
        return 0, None


_REDACTIONS = (
    (
        re.compile(r"(?i)\b(token|password|passwd|secret|api[_-]?key)\s*[=:]\s*\S+"),
        r"\1=<redacted>",
    ),
    (
        re.compile(r"postgresql(?:\+\w+)?://[^\s\"']+"),
        "<redacted-database-url>",
    ),
    (
        re.compile(r"(?i)(x-judgment-admin-token|authorization)\s*:\s*\S+"),
        r"\1: <redacted>",
    ),
)


def _redact(text: Optional[str]) -> Optional[str]:
    if not text:
        return text
    value = str(text)
    for pattern, replacement in _REDACTIONS:
        value = pattern.sub(replacement, value)
    return value


def _launchctl_status() -> Optional[Dict[str, Any]]:
    result = _run(["/bin/launchctl", "print", f"{DOMAIN}/{LABEL}"], timeout=2)
    if result.returncode != 0:
        return None
    text = result.stdout or ""

    def field(pattern: str) -> Optional[str]:
        match = re.search(pattern, text, re.MULTILINE)
        return match.group(1).strip() if match else None

    state = field(r"^\s*state = (.+)$")
    pid_text = field(r"^\s*pid = (\d+)$")
    exit_text = field(r"^\s*last exit code = (.+)$")
    runs_text = field(r"^\s*runs = (\d+)$")
    return {
        "state": state or "unknown",
        "pid": int(pid_text) if pid_text else None,
        "last_exit_code": int(exit_text) if exit_text and re.fullmatch(r"-?\d+", exit_text) else None,
        "runs": int(runs_text) if runs_text else None,
    }


def _listener_pid(port: int) -> Optional[int]:
    result = _run([LSOF, "-nP", f"-tiTCP:{port}", "-sTCP:LISTEN"], timeout=2)
    if result.returncode != 0:
        return None
    for line in (result.stdout or "").splitlines():
        line = line.strip()
        if line.isdigit():
            return int(line)
    return None


def _process_uptime(pid: Optional[int]) -> Optional[str]:
    if pid is None:
        return None
    result = _run(["/bin/ps", "-o", "etime=", "-p", str(pid)], timeout=2)
    text = (result.stdout or "").strip()
    return text or None


def _uptime_seconds(value: Optional[str]) -> Optional[int]:
    if not value:
        return None
    text = str(value).strip()
    days = 0
    if "-" in text:
        day_text, _, text = text.partition("-")
        try:
            days = int(day_text)
        except ValueError:
            return None
    parts = text.split(":")
    try:
        numbers = [int(part) for part in parts]
    except ValueError:
        return None
    if len(numbers) == 2:
        hours, minutes, seconds = 0, numbers[0], numbers[1]
    elif len(numbers) == 3:
        hours, minutes, seconds = numbers
    else:
        return None
    return days * 86400 + hours * 3600 + minutes * 60 + seconds


def _launchctl_disabled(label: str) -> bool:
    result = _run(["/bin/launchctl", "print-disabled", DOMAIN], timeout=2)
    if result.returncode != 0:
        return False
    return (
        re.search(
            rf'"{re.escape(label)}"\s*=>\s*disabled',
            result.stdout or "",
        )
        is not None
    )


def _read_env(key: str) -> str:
    path = ROOT / ".env"
    if not path.exists():
        return ""
    try:
        for line in path.read_text(encoding="utf-8", errors="replace").splitlines():
            if line.startswith(f"{key}="):
                return line.split("=", 1)[1].strip().strip('"').strip("'")
    except OSError:
        pass
    return ""


def _port_from_url(key: str, default: int) -> int:
    raw = os.environ.get(key) or _read_env(key)
    if raw:
        try:
            parsed = urlparse(raw)
            if parsed.port:
                return int(parsed.port)
        except ValueError:
            pass
    return default


def _web_status() -> Dict[str, Any]:
    service = _launchctl_status()
    code, payload = _http_json(f"http://127.0.0.1:{PORT}/api/health", timeout=2)
    healthy = bool(
        code == 200 and isinstance(payload, dict) and payload.get("status") == "ok"
    )
    detail = None
    if isinstance(payload, dict):
        readiness = payload.get("readiness")
        if isinstance(readiness, dict):
            detail = readiness.get("detail")
        detail = detail or payload.get("status")
    pid = service.get("pid") if service else None
    if pid is None:
        pid = _listener_pid(PORT)
    if service:
        state = str(service.get("state") or "unknown")
        loaded = True
    else:
        loaded = False
        state = "running" if (healthy or pid is not None) else "stopped"
    uptime = _process_uptime(pid)
    uptime_seconds = _uptime_seconds(uptime)
    if healthy:
        phase = "healthy"
    elif loaded and state == "running" and (
        uptime_seconds is None or uptime_seconds < 300
    ):
        phase = "starting"
    elif loaded and state == "running":
        phase = "unhealthy"
    elif loaded:
        phase = state
    else:
        phase = "stopped"
    return {
        "installed": PLIST.exists(),
        "loaded": loaded,
        "state": state,
        "phase": phase,
        "port": PORT,
        "pid": pid,
        "uptime": uptime,
        "uptime_seconds": uptime_seconds,
        "healthy": healthy,
        "health_detail": detail,
        "login_enabled": not _launchctl_disabled(LABEL),
        "last_exit_code": service.get("last_exit_code") if service else None,
        "runs": service.get("runs") if service else None,
    }


def _power_agent_status() -> Dict[str, Any]:
    disabled = _read_env("JUDGMENT_POWER_AGENT").strip().lower() in {
        "0",
        "false",
        "no",
        "off",
    }
    if disabled:
        return {
            "status": "disabled",
            "running": False,
            "healthy": None,
            "pid": None,
            "port": AGENT_PORT,
            "state": "disabled",
        }
    code, payload = _http_json(
        f"http://127.0.0.1:{AGENT_PORT}/api/power/status", timeout=1.5
    )
    healthy = bool(
        code == 200
        and isinstance(payload, dict)
        and payload.get("status") == "operational"
    )
    pid = _listener_pid(AGENT_PORT)
    state = "running" if (pid is not None or healthy) else "stopped"
    return {
        "status": state,
        "running": pid is not None or healthy,
        "healthy": healthy,
        "pid": pid,
        "port": AGENT_PORT,
        "state": state,
    }


def _docker_daemon_ok() -> bool:
    result = _run(["docker", "info", "--format", "{{.ServerVersion}}"], timeout=3)
    return result.returncode == 0


def _container_status(name: str) -> Dict[str, Any]:
    result = _run(
        [
            "docker",
            "inspect",
            "--format",
            "{{.State.Status}}|{{if .State.Health}}{{.State.Health.Status}}{{else}}{{end}}",
            name,
        ],
        timeout=3,
    )
    if result.returncode != 0:
        return {"status": "unknown", "healthy": None}
    raw = (result.stdout or "").strip()
    status_text, _, health_text = raw.partition("|")
    status_text = status_text or "unknown"
    health_text = health_text.strip()
    status = health_text if health_text else status_text
    return {
        "status": status,
        "healthy": status in {"running", "healthy"},
    }


def _reranker_status() -> Dict[str, Any]:
    enabled = _read_env("RAG_RERANK_ENABLED").strip().lower() in {
        "1",
        "true",
        "yes",
        "on",
    }
    if not enabled:
        return {
            "status": "disabled",
            "healthy": None,
            "detail": None,
            "port": None,
        }

    primary = _read_env("RERANK_URL")
    fallback = _read_env("RERANK_FALLBACK_URL")
    primary_port = _port_from_url("RERANK_URL", 11435)
    fallback_port = _port_from_url("RERANK_FALLBACK_URL", 11435)
    for label, base, port in (
        ("primary", primary, primary_port),
        ("fallback", fallback, fallback_port),
    ):
        if not base:
            continue
        code, _ = _http_json(f"{base.rstrip('/')}/health", timeout=1.5)
        if code == 200:
            return {
                "status": "ok",
                "healthy": True,
                "detail": label,
                "port": port,
            }
    return {
        "status": "down",
        "healthy": False,
        "detail": None,
        "port": primary_port,
    }


def _tail_lines(path: Path, max_bytes: int = 96 * 1024) -> List[str]:
    try:
        with path.open("rb") as handle:
            handle.seek(0, os.SEEK_END)
            size = handle.tell()
            handle.seek(max(0, size - max_bytes))
            data = handle.read()
        return data.decode("utf-8", "replace").splitlines()
    except OSError:
        return []


def _last_error() -> Optional[str]:
    lines = _tail_lines(WEB_LOG)
    start_index = 0
    for index, line in enumerate(lines):
        if (
            "service starting" in line
            or "starting judgment-web" in line
            or "Uvicorn running" in line
        ):
            start_index = index
    noise = (
        "timeout graceful shutdown exceeded",
        "Cancel ",
        "Shutting down",
        "Waiting for connections to close",
        "Application shutdown complete",
        "Finished server process",
        "Traceback (most recent call last)",
    )
    for line in reversed(lines[start_index:]):
        if any(marker in line for marker in noise):
            continue
        if re.search(r"\b(ERROR|CRITICAL|FATAL|Exception|Error:)\b", line):
            return line.strip()[:300]
    return None


def collect_status() -> Dict[str, Any]:
    web = _web_status()
    web["mode"] = "launchd" if PLIST.exists() else "tmux"
    docker_ok = _docker_daemon_ok()
    postgres = _container_status("judgment-postgres")
    postgres["port"] = _port_from_url("DATABASE_URL", 5432)
    qdrant = _container_status("judgment-qdrant")
    qdrant["port"] = _port_from_url("QDRANT_URL", 6333)
    reranker = _reranker_status()
    power_agent = _power_agent_status()

    power_ok = (
        power_agent["healthy"] is True
        or power_agent["status"] == "disabled"
    )
    if web["phase"] == "starting":
        overall = "starting"
    elif not web["healthy"]:
        overall = "down"
    elif (
        postgres["healthy"] is True
        and qdrant["healthy"] is True
        and reranker["status"] != "down"
        and power_ok
    ):
        overall = "ok"
    else:
        overall = "degraded"

    return {
        "schema_version": SCHEMA_VERSION,
        "overall": overall,
        "checked_at": datetime.now(timezone.utc).isoformat(),
        "web": web,
        "docker": {
            "status": "running" if docker_ok else "stopped",
            "healthy": docker_ok,
        },
        "postgres": postgres,
        "qdrant": qdrant,
        "reranker": reranker,
        "power_agent": power_agent,
        "log_file": str(WEB_LOG),
        "last_error": _redact(_last_error()),
    }


def _human_status(status: Dict[str, Any]) -> str:
    web = status["web"]
    web_bits = [web.get("phase") or web["state"]]
    if web.get("pid"):
        web_bits.append(f"pid {web['pid']}")
    if web.get("uptime"):
        web_bits.append(f"up {web['uptime']}")
    lines = [
        f"Judgment: {status['overall']}",
        f"Web: {' · '.join(web_bits)}",
        f"PostgreSQL: {status['postgres']['status']}",
        f"Qdrant: {status['qdrant']['status']}",
        f"Reranker: {status['reranker']['status']}",
        f"Power API: {status['power_agent']['state']}",
        f"Docker: {status['docker']['status']}",
        (
            "Ports: "
            f"web {status['web']['port']} · "
            f"postgres {status['postgres']['port']} · "
            f"qdrant {status['qdrant']['port']} · "
            f"reranker {status['reranker'].get('port') or '—'} · "
            f"power {status['power_agent']['port']}"
        ),
        f"Log: {status['log_file']}",
    ]
    if status.get("last_error"):
        lines.append(f"Last error: {status['last_error']}")
    return "\n".join(lines)


def _print_json(payload: Dict[str, Any]) -> None:
    print(json.dumps(payload, ensure_ascii=False, indent=2))


def _command_version(command: List[str]) -> Optional[str]:
    result = _run(command, timeout=3)
    if result.returncode != 0:
        return None
    text = (result.stdout or "").strip().splitlines()
    return text[0][:200] if text else None


def collect_diagnostics() -> Dict[str, Any]:
    status = collect_status()
    return {
        "schema_version": SCHEMA_VERSION,
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "status": status,
        "system": {
            "macos": platform.mac_ver()[0] or None,
            "arch": platform.machine() or None,
            "python": platform.python_version(),
        },
        "paths": {
            "repo": str(ROOT),
            "web_log": str(WEB_LOG),
            "power_log": str(POWER_AGENT_LOG),
            "menubar_log": str(MENUBAR_LOG),
            "web_plist": str(PLIST),
            "menubar_plist": str(
                Path.home() / "Library/LaunchAgents/com.judgment.menubar.plist"
            ),
        },
        "environment": {
            "web_service_installed": PLIST.exists(),
            "judgment_port": PORT,
            "power_port": AGENT_PORT,
        },
        "launchd": _launchctl_status() or {"loaded": False},
        "versions": {
            "uv": _command_version(["uv", "--version"]),
            "docker": _command_version(["docker", "--version"]),
            "swiftc": _command_version(["swiftc", "--version"]),
        },
    }


def _human_diagnostics(diagnostics: Dict[str, Any]) -> str:
    status = diagnostics["status"]
    lines = [
        f"Schema: {diagnostics['schema_version']}",
        f"Generated: {diagnostics['generated_at']}",
        f"Judgment: {status['overall']}",
        f"Web: {status['web']['state']} · healthy={status['web']['healthy']}",
        f"PostgreSQL: {status['postgres']['status']}",
        f"Qdrant: {status['qdrant']['status']}",
        f"Reranker: {status['reranker']['status']}",
        f"Power API: {status['power_agent']['state']}",
        f"Repo: {diagnostics['paths']['repo']}",
        f"Web log: {diagnostics['paths']['web_log']}",
        f"Web plist: {diagnostics['paths']['web_plist']}",
    ]
    if status.get("last_error"):
        lines.append(f"Last error: {status['last_error']}")
    return "\n".join(lines)


def _wait_healthy(timeout: float = 180.0) -> bool:
    deadline = time.monotonic() + timeout
    while time.monotonic() < deadline:
        if _web_status()["healthy"]:
            return True
        time.sleep(1)
    return False


def _wait_unloaded(timeout: float = 30.0) -> bool:
    deadline = time.monotonic() + timeout
    while time.monotonic() < deadline:
        if _launchctl_status() is None:
            return True
        time.sleep(0.5)
    return _launchctl_status() is None


def _set_login_enabled(enabled: bool) -> Dict[str, Any]:
    if not PLIST.exists():
        return {
            "status": "failed",
            "detail": "web service is not installed",
        }
    action = "enable" if enabled else "disable"
    result = _run(
        ["/bin/launchctl", action, f"{DOMAIN}/{LABEL}"],
        timeout=5,
    )
    if result.returncode != 0:
        return {
            "status": "failed",
            "detail": (result.stderr or result.stdout or "").strip(),
        }
    if enabled and _launchctl_status() is None:
        result = _run(
            ["/bin/launchctl", "bootstrap", DOMAIN, str(PLIST)],
            timeout=20,
        )
        if result.returncode != 0:
            return {
                "status": "failed",
                "detail": (result.stderr or result.stdout or "").strip(),
            }
    return {"status": "enabled" if enabled else "disabled", "login_enabled": enabled}


def _service_action(
    action: str, *, wait: bool, delay: float = 0.0
) -> Dict[str, Any]:
    loaded = _launchctl_status() is not None
    if action in {"restart", "start"}:
        if not loaded:
            command = ["/bin/launchctl", "bootstrap", DOMAIN, str(PLIST)]
        elif action == "restart" or not _web_status()["healthy"]:
            command = [
                "/bin/launchctl",
                "kickstart",
                "-k",
                f"{DOMAIN}/{LABEL}",
            ]
        else:
            return {"status": "already_running", "healthy": True}
        result = _run(command, timeout=20)
        if result.returncode != 0:
            return {
                "status": "failed",
                "detail": (result.stderr or result.stdout or "").strip(),
            }
        if not wait:
            return {
                "status": "starting" if action == "start" else "restarting",
                "healthy": None,
            }
        healthy = _wait_healthy()
        if healthy:
            return {
                "status": "started" if action == "start" else "restarted",
                "healthy": True,
            }
        return {"status": "timeout", "healthy": False}

    if action == "stop":
        if not loaded:
            return {"status": "already_stopped", "healthy": False}
        if delay > 0:
            time.sleep(delay)
        result = _run(
            ["/bin/launchctl", "bootout", f"{DOMAIN}/{LABEL}"], timeout=20
        )
        if not wait:
            return {"status": "stopping", "healthy": False}
        unloaded = _wait_unloaded()
        return {
            "status": "stopped" if unloaded else "timeout",
            "healthy": False,
            "detail": (result.stderr or result.stdout or "").strip() or None,
        }

    return {"status": "failed", "detail": f"unsupported action: {action}"}


def _stack_action(action: str) -> Dict[str, Any]:
    if action == "start":
        script = ROOT / "up.sh"
    elif action == "stop":
        script = ROOT / "down.sh"
    else:
        return {
            "status": "failed",
            "detail": "restart stack is not supported; use stop stack then start stack",
        }
    result = _run([str(script)], timeout=300)
    if result.returncode != 0:
        return {
            "status": "failed",
            "detail": (result.stderr or result.stdout or "").strip(),
        }
    return {"status": "started" if action == "start" else "stopped"}


def _fallback_web_action(
    action: str, *, wait: bool, delay: float = 0.0
) -> Dict[str, Any]:
    if action == "start":
        script = ROOT / "up.sh"
        result = _run([str(script)], timeout=300)
        if result.returncode != 0:
            return {
                "status": "failed",
                "detail": (result.stderr or result.stdout or "").strip(),
            }
        healthy = _wait_healthy(180) if wait else None
        return {
            "status": "started" if healthy is not False else "timeout",
            "healthy": healthy,
        }
    if action == "restart":
        # Legacy tmux mode: recycle the session, then let up.sh start it.
        session = os.environ.get("JUDGMENT_WEB_TMUX_SESSION", "judgment-web")
        _run(["tmux", "kill-session", "-t", session], timeout=10)
        deadline = time.monotonic() + 30
        while time.monotonic() < deadline:
            if _listener_pid(PORT) is None:
                break
            time.sleep(0.5)
        result = _run([str(ROOT / "up.sh")], timeout=300)
        if result.returncode != 0:
            return {
                "status": "failed",
                "detail": (result.stderr or result.stdout or "").strip(),
            }
        healthy = _wait_healthy(180) if wait else None
        return {
            "status": "restarted" if healthy is not False else "timeout",
            "healthy": healthy,
        }
    if action == "stop":
        if delay > 0:
            time.sleep(delay)
        session = os.environ.get("JUDGMENT_WEB_TMUX_SESSION", "judgment-web")
        _run(["tmux", "kill-session", "-t", session], timeout=10)
        deadline = time.monotonic() + 30
        while time.monotonic() < deadline:
            if _listener_pid(PORT) is None:
                return {"status": "stopped", "healthy": False}
            time.sleep(0.5)
        return {"status": "timeout", "healthy": False}

    return {"status": "failed", "detail": f"unsupported action: {action}"}


def command_status(args: argparse.Namespace) -> int:
    status = collect_status()
    if args.json:
        _print_json(status)
    else:
        print(_human_status(status))
    return 0


def command_diagnostics(args: argparse.Namespace) -> int:
    diagnostics = collect_diagnostics()
    if args.json:
        _print_json(diagnostics)
    else:
        print(_human_diagnostics(diagnostics))
    return 0


def command_login(args: argparse.Namespace) -> int:
    result = _set_login_enabled(args.state == "on")
    if args.json:
        _print_json(result)
    else:
        print(result.get("status", "unknown"))
        if result.get("detail"):
            print(result["detail"], file=sys.stderr)
    return 0 if result.get("status") != "failed" else 1


def command_action(action: str, args: argparse.Namespace) -> int:
    target = getattr(args, "target", "web")
    if target == "stack":
        result = _stack_action(action)
    elif PLIST.exists():
        result = _service_action(
            action,
            wait=not args.no_wait,
            delay=getattr(args, "delay", 0.0),
        )
    else:
        result = _fallback_web_action(
            action,
            wait=not args.no_wait,
            delay=getattr(args, "delay", 0.0),
        )
    if args.json:
        _print_json(result)
    else:
        print(result.get("status", "unknown"))
        detail = result.get("detail")
        if detail:
            print(detail, file=sys.stderr)
    return 0 if result.get("status") not in {"failed", "timeout"} else 1


def command_logs(args: argparse.Namespace) -> int:
    service = args.service
    if service == "web":
        path = WEB_LOG
    elif service == "power":
        path = POWER_AGENT_LOG
    elif service == "menubar":
        path = MENUBAR_LOG
    else:
        print(f"unknown service: {service}", file=sys.stderr)
        return 2
    lines = _tail_lines(path)
    for line in lines[-max(1, int(args.tail)) :]:
        print(_redact(line))
    return 0


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="judgmentctl",
        description="Judgment web console status and lifecycle control.",
    )
    subparsers = parser.add_subparsers(dest="command", required=True)

    status_parser = subparsers.add_parser("status", help="show system status")
    status_parser.add_argument("--json", action="store_true", help="JSON output")
    status_parser.set_defaults(handler=command_status)

    for action in ("start", "stop", "restart"):
        action_parser = subparsers.add_parser(
            action, help=f"{action} the web service or the full stack"
        )
        if action == "restart":
            action_parser.add_argument(
                "target",
                nargs="?",
                default="web",
                choices=["web"],
                help="restart target (web)",
            )
        else:
            action_parser.add_argument(
                "target",
                nargs="?",
                default="web",
                choices=["web", "stack"],
                help="target: web (default) or stack",
            )
        action_parser.add_argument(
            "--json", action="store_true", help="JSON output"
        )
        action_parser.add_argument(
            "--wait",
            action="store_true",
            help="wait for health (default)",
        )
        action_parser.add_argument(
            "--no-wait",
            action="store_true",
            help="return immediately instead of waiting for health",
        )
        if action == "stop":
            action_parser.add_argument(
                "--delay",
                type=float,
                default=0.0,
                help=argparse.SUPPRESS,
            )
        action_parser.set_defaults(
            handler=lambda args, action=action: command_action(action, args)
        )

    logs_parser = subparsers.add_parser("logs", help="print a service log")
    logs_parser.add_argument(
        "--service",
        choices=["web", "power", "menubar"],
        default="web",
        help="service log to read",
    )
    logs_parser.add_argument("--tail", type=int, default=80, help="number of lines")
    logs_parser.set_defaults(handler=command_logs)

    login_parser = subparsers.add_parser(
        "login", help="enable/disable the web service at login"
    )
    login_parser.add_argument("target", choices=["web"])
    login_parser.add_argument("state", choices=["on", "off"])
    login_parser.add_argument("--json", action="store_true", help="JSON output")
    login_parser.set_defaults(handler=command_login)

    diagnostics_parser = subparsers.add_parser(
        "diagnostics", help="print sanitized diagnostics"
    )
    diagnostics_parser.add_argument(
        "--json", action="store_true", help="JSON output"
    )
    diagnostics_parser.set_defaults(handler=command_diagnostics)

    return parser


def main(argv: Optional[List[str]] = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    try:
        return int(args.handler(args))
    except KeyboardInterrupt:
        return 130
    except Exception as exc:  # pragma: no cover - defensive CLI boundary
        print(f"judgmentctl: {exc.__class__.__name__}: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
