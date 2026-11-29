from __future__ import annotations

import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def test_autostart_opens_orbstack_without_stealing_focus() -> None:
    wrapper = (ROOT / "scripts/mbp_web_autostart.sh").read_text(
        encoding="utf-8"
    )
    assert "open -a OrbStack" not in wrapper
    assert "open -gja OrbStack" in wrapper
    assert "if ! docker info" in wrapper
    subprocess.run(
        ["bash", "-n", str(ROOT / "scripts/mbp_web_autostart.sh")],
        check=True,
        cwd=ROOT,
    )


def test_launch_agent_template_has_periodic_watchdog() -> None:
    deploy = (ROOT / "scripts/deploy_web_macos.sh").read_text(
        encoding="utf-8"
    )
    assert "<key>StartInterval</key>" in deploy
    assert "<integer>300</integer>" in deploy


def test_up_keeps_configured_mbp_fallback_when_temporarily_offline() -> None:
    up = (ROOT / "up.sh").read_text(encoding="utf-8")
    assert "fallback：MBP llama-server（${MBP_LLM_URL}，目前離線）" in up
    assert (
        "fallback：MBP llama-server（${MBP_EMBEDDING_URL}，目前離線）"
        in up
    )
    assert 'export LLM_FALLBACK_URL="${MBP_LLM_URL}"' in up
    assert 'export EMBEDDING_FALLBACK_URL="${MBP_EMBEDDING_URL}"' in up
