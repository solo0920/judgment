from __future__ import annotations

import importlib.util
import json
import sys
from pathlib import Path
from types import ModuleType

import pytest

ROOT = Path(__file__).resolve().parents[1]


def load_judgmentctl() -> ModuleType:
    path = ROOT / "scripts" / "judgmentctl.py"
    spec = importlib.util.spec_from_file_location("judgmentctl_for_tests", path)
    assert spec and spec.loader
    module = importlib.util.module_from_spec(spec)
    sys.modules[spec.name] = module
    spec.loader.exec_module(module)
    return module


@pytest.fixture()
def control(monkeypatch, tmp_path) -> ModuleType:
    module = load_judgmentctl()
    plist = tmp_path / "com.judgment.web.plist"
    plist.write_text("test", encoding="utf-8")
    monkeypatch.setattr(module, "PLIST", plist)
    monkeypatch.setattr(
        module,
        "_launchctl_status",
        lambda: {
            "state": "running",
            "pid": 1234,
            "last_exit_code": None,
            "runs": 1,
        },
    )
    monkeypatch.setattr(
        module,
        "_http_json",
        lambda url, timeout=2: (200, {"status": "ok", "readiness": {"detail": "ready"}}),
    )
    monkeypatch.setattr(
        module,
        "_container_status",
        lambda name: {"status": "healthy", "healthy": True},
    )
    monkeypatch.setattr(module, "_docker_daemon_ok", lambda: True)
    monkeypatch.setattr(
        module,
        "_reranker_status",
        lambda: {"status": "ok", "healthy": True, "detail": "primary"},
    )
    monkeypatch.setattr(
        module,
        "_power_agent_status",
        lambda: {
            "running": True,
            "healthy": True,
            "pid": 5678,
            "port": 9201,
            "state": "running",
        },
    )
    monkeypatch.setattr(module, "_last_error", lambda: None)
    monkeypatch.setattr(module, "_port_from_url", lambda key, default: default)
    return module


def test_status_schema_and_overall_ok(control: ModuleType) -> None:
    status = control.collect_status()
    assert status["schema_version"] == "1.0"
    assert status["overall"] == "ok"
    assert status["web"]["mode"] == "launchd"
    assert status["web"]["pid"] == 1234
    assert status["web"]["port"] == 9200
    assert status["postgres"]["port"] == 5432
    assert status["qdrant"]["port"] == 6333
    assert status["reranker"].get("port") in {None, 11435}
    assert status["power_agent"]["healthy"] is True
    assert status["power_agent"]["port"] == 9201
    assert "checked_at" in status
    assert {"web", "postgres", "qdrant", "reranker", "power_agent"} <= set(status)


def test_status_is_degraded_when_power_agent_is_down(control: ModuleType, monkeypatch) -> None:
    monkeypatch.setattr(
        control,
        "_power_agent_status",
        lambda: {
            "status": "stopped",
            "running": False,
            "healthy": False,
            "pid": None,
            "port": 9201,
            "state": "stopped",
        },
    )
    assert control.collect_status()["overall"] == "degraded"


def test_disabled_power_agent_does_not_degrade_status(
    control: ModuleType, monkeypatch
) -> None:
    monkeypatch.setattr(
        control,
        "_power_agent_status",
        lambda: {
            "status": "disabled",
            "running": False,
            "healthy": None,
            "pid": None,
            "port": 9201,
            "state": "disabled",
        },
    )
    assert control.collect_status()["overall"] == "ok"


def test_status_is_starting_when_web_is_recently_up(
    control: ModuleType, monkeypatch
) -> None:
    monkeypatch.setattr(
        control,
        "_http_json",
        lambda url, timeout=2: (503, {"status": "degraded"}),
    )
    monkeypatch.setattr(control, "_process_uptime", lambda pid: "00:30")
    status = control.collect_status()
    assert status["overall"] == "starting"
    assert status["web"]["phase"] == "starting"


def test_status_is_down_when_web_is_unhealthy(
    control: ModuleType, monkeypatch
) -> None:
    monkeypatch.setattr(
        control,
        "_http_json",
        lambda url, timeout=2: (503, {"status": "degraded"}),
    )
    monkeypatch.setattr(control, "_process_uptime", lambda pid: "10:00")
    status = control.collect_status()
    assert status["overall"] == "down"
    assert status["web"]["phase"] == "unhealthy"


def test_redaction_removes_tokens_and_database_urls(control: ModuleType) -> None:
    text = control._redact(
        "password=hunter2 token=abc "
        "postgresql+psycopg://user:secret@localhost:5432/judgment "
        "X-Judgment-Admin-Token: deadbeef"
    )
    assert "hunter2" not in text
    assert "abc" not in text
    assert "secret" not in text
    assert "deadbeef" not in text
    assert "<redacted>" in text
    assert "<redacted-database-url>" in text


def test_status_redacts_last_error(control: ModuleType, monkeypatch) -> None:
    monkeypatch.setattr(
        control, "_last_error", lambda: "password=hunter2 token=leaked"
    )
    status = control.collect_status()
    assert "hunter2" not in json.dumps(status)
    assert "leaked" not in json.dumps(status)


def test_diagnostics_does_not_include_environment_secrets(
    control: ModuleType, monkeypatch
) -> None:
    monkeypatch.setenv("JUDGMENT_ADMIN_TOKEN", "super-secret-token")
    monkeypatch.setenv("POSTGRES_PASSWORD", "super-secret-password")
    diagnostics = control.collect_diagnostics()
    text = json.dumps(diagnostics)
    assert diagnostics["schema_version"] == "1.0"
    assert "JUDGMENT_ADMIN_TOKEN" not in text
    assert "POSTGRES_PASSWORD" not in text
    assert "QDRANT_API_KEY" not in text
    assert "super-secret-token" not in text
    assert "super-secret-password" not in text
    assert "last_error" in diagnostics["status"]


def test_cli_accepts_required_commands(control: ModuleType) -> None:
    parser = control.build_parser()
    assert parser.parse_args(["status", "--json"]).json is True
    assert parser.parse_args(["start"]).target == "web"
    assert parser.parse_args(["start", "stack"]).target == "stack"
    assert parser.parse_args(["stop"]).target == "web"
    assert parser.parse_args(["restart", "web"]).target == "web"
    logs = parser.parse_args(["logs", "--service", "web", "--tail", "100"])
    assert logs.service == "web"
    assert logs.tail == 100
    assert parser.parse_args(["diagnostics", "--json"]).json is True
    login = parser.parse_args(["login", "web", "on"])
    assert login.target == "web"
    assert login.state == "on"


def test_uptime_seconds_parses_ps_formats(control: ModuleType) -> None:
    assert control._uptime_seconds("01:40") == 100
    assert control._uptime_seconds("01:02:03") == 3723
    assert control._uptime_seconds("2-01:02:03") == 176523
    assert control._uptime_seconds(None) is None


def test_logs_redact_secrets(
    control: ModuleType, monkeypatch, capsys
) -> None:
    monkeypatch.setattr(
        control,
        "_tail_lines",
        lambda path, max_bytes=96 * 1024: ["token=leaked", "normal line"],
    )
    args = control.build_parser().parse_args(["logs", "--tail", "2"])
    assert control.command_logs(args) == 0
    output = capsys.readouterr().out
    assert "leaked" not in output
    assert "normal line" in output


def test_cli_accepts_delayed_stop_for_power_agent(control: ModuleType) -> None:
    args = control.build_parser().parse_args(
        ["stop", "web", "--json", "--no-wait", "--delay", "1.0"]
    )
    assert args.delay == 1.0
    assert args.no_wait is True
