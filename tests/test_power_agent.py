from __future__ import annotations

import subprocess
import threading
from http.server import ThreadingHTTPServer

import httpx
import pytest

from judgment.web import power_agent
from judgment.web.power_agent import (
    BackendController,
    ensure_power_agent,
    make_handler,
)


class StubController:
    def status(self):
        return {
            "status": "operational",
            "backend": {"running": True, "host": "127.0.0.1", "port": 9200},
        }

    def start(self):
        return {"status": "started", "running": True}

    def stop(self):
        return {"status": "stopped", "running": False}


@pytest.fixture()
def power_agent_url():
    server = ThreadingHTTPServer(("127.0.0.1", 0), make_handler(StubController()))
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    try:
        yield f"http://127.0.0.1:{server.server_address[1]}"
    finally:
        server.shutdown()
        server.server_close()
        thread.join(timeout=2)


def test_power_status_rejects_file_and_foreign_origins(power_agent_url) -> None:
    with httpx.Client() as client:
        null_origin = client.get(
            f"{power_agent_url}/api/power/status",
            headers={"Origin": "null"},
        )
        foreign_origin = client.get(
            f"{power_agent_url}/api/power/status",
            headers={"Origin": "https://evil.example"},
        )
        wrong_port = client.get(
            f"{power_agent_url}/api/power/status",
            headers={"Origin": "http://127.0.0.1:9999"},
        )
    assert null_origin.status_code == 403
    assert foreign_origin.status_code == 403
    assert wrong_port.status_code == 403

    with httpx.Client() as client:
        response = client.get(
            f"{power_agent_url}/api/power/status",
            headers={"Origin": "http://127.0.0.1:9200"},
        )
    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == "http://127.0.0.1:9200"


def test_power_start_and_stop_require_header(power_agent_url) -> None:
    origin = "http://127.0.0.1:9200"
    with httpx.Client() as client:
        denied = client.post(
            f"{power_agent_url}/api/power/start",
            headers={"Origin": origin},
        )
        started = client.post(
            f"{power_agent_url}/api/power/start",
            headers={"Origin": origin, "X-Judgment-Power": "1"},
        )
        stopped = client.post(
            f"{power_agent_url}/api/power/stop",
            headers={"Origin": origin, "X-Judgment-Power": "1"},
        )
        cross_site = client.post(
            f"{power_agent_url}/api/power/start",
            headers={
                "Origin": origin,
                "Sec-Fetch-Site": "cross-site",
                "X-Judgment-Power": "1",
            },
        )
    assert denied.status_code == 403
    assert started.status_code == 200
    assert started.json()["running"] is True
    assert stopped.status_code == 200
    assert stopped.json()["running"] is False
    assert cross_site.status_code == 403


def test_power_preflight_is_limited_to_local_origins(power_agent_url) -> None:
    with httpx.Client() as client:
        allowed = client.options(
            f"{power_agent_url}/api/power/start",
            headers={
                "Origin": "http://localhost:9200",
                "Access-Control-Request-Method": "POST",
                "Access-Control-Request-Headers": "x-judgment-power",
            },
        )
        denied = client.options(
            f"{power_agent_url}/api/power/start",
            headers={
                "Origin": "https://evil.example",
                "Access-Control-Request-Method": "POST",
            },
        )
        null_origin = client.options(
            f"{power_agent_url}/api/power/start",
            headers={
                "Origin": "null",
                "Access-Control-Request-Method": "POST",
            },
        )
    assert allowed.status_code == 204
    assert allowed.headers["access-control-allow-origin"] == "http://localhost:9200"
    assert "x-judgment-power" in allowed.headers["access-control-allow-headers"].lower()
    assert denied.status_code == 403
    assert "access-control-allow-origin" not in denied.headers
    assert null_origin.status_code == 403
    assert "access-control-allow-origin" not in null_origin.headers


def test_power_unknown_route_returns_404(power_agent_url) -> None:
    with httpx.Client() as client:
        response = client.get(f"{power_agent_url}/api/power/unknown")
    assert response.status_code == 404


def test_power_agent_can_be_disabled(monkeypatch) -> None:
    monkeypatch.setenv("JUDGMENT_POWER_AGENT", "0")
    assert ensure_power_agent(agent_port=1) is False


def test_backend_controller_start_delegates_to_judgmentctl(monkeypatch) -> None:
    controller = BackendController(
        backend_host="127.0.0.1", backend_port=9200
    )
    monkeypatch.setattr(controller, "is_running", lambda: False)
    monkeypatch.setattr(controller, "_pids", lambda: [])
    calls = {}

    def fake_run(command, **kwargs):
        calls["command"] = command
        return subprocess.CompletedProcess(
            command, 0, '{"status":"started","healthy":true}', ""
        )

    monkeypatch.setattr(power_agent.subprocess, "run", fake_run)
    result = controller.start()

    assert calls["command"][1].endswith("scripts/judgmentctl.py")
    assert calls["command"][2:] == ["start", "web", "--json", "--wait"]
    assert result["status"] == "started"
    assert result["running"] is True


def test_backend_controller_stop_delegates_detached(monkeypatch) -> None:
    controller = BackendController(
        backend_host="127.0.0.1", backend_port=9200
    )
    monkeypatch.setattr(controller, "_pids", lambda: [123])
    calls = {}

    def fake_popen(command, **kwargs):
        calls["command"] = command
        calls["kwargs"] = kwargs
        return object()

    def forbidden_kill(*args, **kwargs):
        raise AssertionError("power_agent must not kill the web process directly")

    monkeypatch.setattr(power_agent.subprocess, "Popen", fake_popen)
    monkeypatch.setattr(power_agent.os, "kill", forbidden_kill)
    result = controller.stop()

    assert calls["command"][1].endswith("scripts/judgmentctl.py")
    assert calls["command"][2:] == [
        "stop",
        "web",
        "--json",
        "--no-wait",
        "--delay",
        "1.0",
    ]
    assert calls["kwargs"]["start_new_session"] is True
    assert result["status"] == "stopping"
