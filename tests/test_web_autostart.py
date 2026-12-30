from __future__ import annotations

import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def test_service_runner_waits_for_docker_and_execs_web() -> None:
    wrapper = (ROOT / "scripts/mbp_web_autostart.sh").read_text(
        encoding="utf-8"
    )
    assert "open -a OrbStack" not in wrapper
    assert "open -gja OrbStack" in wrapper
    assert "orbstack_process_running" in wrapper
    assert "OrbStack is running but Docker is not ready" in wrapper
    assert "if ! docker info" in wrapper
    assert "JUDGMENT_DEPS_ONLY=1" in wrapper
    assert "exec uv run judgment-web" in wrapper
    # KeepAlive means launchd, not a polling loop, owns the process.
    assert "StartInterval" not in wrapper
    assert "STARTUP_GRACE_SECONDS" not in wrapper
    subprocess.run(
        ["bash", "-n", str(ROOT / "scripts/mbp_web_autostart.sh")],
        check=True,
        cwd=ROOT,
    )


def test_launch_agent_template_is_a_keepalive_service() -> None:
    deploy = (ROOT / "scripts/deploy_web_macos.sh").read_text(
        encoding="utf-8"
    )
    assert "<key>KeepAlive</key>\n  <true/>" in deploy
    assert "<key>StartInterval</key>" not in deploy
    assert "<key>ThrottleInterval</key>" in deploy
    assert "<integer>10</integer>" in deploy
    assert '${REPO_DIR}/scripts/mbp_web_autostart.sh' in deploy


def test_down_stops_service_and_up_restores_it() -> None:
    down = (ROOT / "down.sh").read_text(encoding="utf-8")
    up = (ROOT / "up.sh").read_text(encoding="utf-8")
    deploy = (ROOT / "scripts/deploy_web_macos.sh").read_text(
        encoding="utf-8"
    )
    assert "stop_web_service" in down
    assert "stop_web_service\nstop_backend" in down
    assert 'launchctl bootout "gui/$(id -u)/${agent_label}"' in down
    assert "web_service_installed" in up
    assert "ensure_web_service" in up
    assert 'launchctl kickstart -k "gui/$(id -u)/${SERVICE_LABEL}"' in up
    assert 'launchctl bootstrap "gui/$(id -u)" "${SERVICE_PLIST}"' in up
    # --restart must stop the KeepAlive job before stopping the backend.
    assert 'launchctl bootout "${DOMAIN}/${LABEL}"' in deploy
    assert 'launchctl bootstrap "${DOMAIN}" "${PLIST}"' in deploy


def test_web_shutdown_is_bounded_for_keepalive() -> None:
    app = (ROOT / "src" / "judgment" / "web" / "app.py").read_text(
        encoding="utf-8"
    )
    assert app.count("timeout_graceful_shutdown=5") == 2
    deploy = (ROOT / "scripts" / "deploy_web_macos.sh").read_text(
        encoding="utf-8"
    )
    assert "<key>ExitTimeOut</key>\n  <integer>10</integer>" in deploy


def test_up_supports_dependency_only_service_startup() -> None:
    up = (ROOT / "up.sh").read_text(encoding="utf-8")
    assert 'DEPS_ONLY="${JUDGMENT_DEPS_ONLY:-0}"' in up
    assert 'if [[ "${DEPS_ONLY}" == "1" ]]; then' in up
    assert "依賴服務已就緒（JUDGMENT_DEPS_ONLY=1）" in up
    # Dependencies must be ready before the web process is started, but the
    # deps-only path must exit before touching port 9200.
    deps_exit = up.index("依賴服務已就緒（JUDGMENT_DEPS_ONLY=1）")
    health_check = up.index('health="$(curl -fsS --max-time 2')
    assert deps_exit < health_check


def test_restart_script_is_a_judgmentctl_alias() -> None:
    restart = (ROOT / "restart.sh").read_text(encoding="utf-8")
    assert "docker compose stop" not in restart
    assert "stop_reranker" not in restart
    assert "exec ./judgmentctl restart web" in restart
    deploy = (ROOT / "scripts" / "deploy_web_macos.sh").read_text(
        encoding="utf-8"
    )
    assert 'exec "${REPO_DIR}/judgmentctl" restart web' in deploy
    subprocess.run(
        ["bash", "-n", str(ROOT / "restart.sh")],
        check=True,
        cwd=ROOT,
    )


def test_up_keeps_configured_mbp_fallback_when_temporarily_offline() -> None:
    up = (ROOT / "up.sh").read_text(encoding="utf-8")
    assert "fallback：MBP llama-server（${MBP_LLM_URL}，目前離線）" in up
    assert (
        "fallback：MBP llama-server（${MBP_EMBEDDING_URL}，目前離線）"
        in up
    )
    assert 'export LLM_FALLBACK_URL="${MBP_LLM_URL}"' in up
    assert 'export EMBEDDING_FALLBACK_URL="${MBP_EMBEDDING_URL}"' in up


def test_docker_services_restart_after_reboot() -> None:
    compose = (ROOT / "docker-compose.yml").read_text(encoding="utf-8")
    # postgres, qdrant, neo4j-quality, neo4j-demo; neo4j-test uses restart: "no"
    assert compose.count("restart: unless-stopped") == 4
    up = (ROOT / "up.sh").read_text(encoding="utf-8")
    assert "timeout 60 docker compose up -d" in up
    assert 'docker start "judgment-${service}"' in up


def test_up_pins_x570_primary_and_mbp_fallback() -> None:
    up = (ROOT / "up.sh").read_text(encoding="utf-8")
    assert 'export LLM_URL="${X570_LLM_URL}"' in up
    assert 'export EMBEDDING_URL="${X570_EMBEDDING_URL}"' in up
    assert 'export LLM_FALLBACK_URL="${MBP_LLM_URL}"' in up
    assert 'export LLM_FALLBACK_MODEL="${LLM_MODEL}"' in up
    assert 'export EMBEDDING_FALLBACK_URL="${MBP_EMBEDDING_URL}"' in up
    assert "LLM 改用 MBP llama-server" not in up
    assert "Embedding 改用 MBP" not in up
    subprocess.run(
        ["bash", "-n", str(ROOT / "up.sh")],
        check=True,
        cwd=ROOT,
    )
