from __future__ import annotations

import plistlib
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def test_menu_bar_uses_the_website_favicon() -> None:
    source = (ROOT / "menubar" / "JudgmentMenuBar.swift").read_text(
        encoding="utf-8"
    )
    assert "static let appIcon" in source
    assert "Image(nsImage: icon)" in source
    assert 'forResource: "menubar"' in source
    assert "favicon" in source
    site_icon = (ROOT / "src" / "judgment" / "web" / "static" / "favicon.svg")
    bundled_icon = ROOT / "menubar" / "Resources" / "favicon.svg"
    assert bundled_icon.read_bytes() == site_icon.read_bytes()
    assert (ROOT / "menubar" / "Resources" / "menubar.svg").exists()
    build = (ROOT / "scripts" / "build_menubar_app.sh").read_text(
        encoding="utf-8"
    )
    assert "menubar/Resources/favicon.svg" in build
    assert "Contents/Resources/favicon.svg" in build
    assert "menubar/Resources/menubar.svg" in build
    assert "Contents/Resources/menubar.svg" in build


def test_menu_bar_app_uses_fixed_judgmentctl_commands() -> None:
    source = (ROOT / "menubar" / "JudgmentMenuBar.swift").read_text(
        encoding="utf-8"
    )
    assert "MenuBarExtra" in source
    assert "process.executableURL" in source
    assert '["status", "--json"]' in source
    assert '["restart", "web", "--json", "--wait"]' in source
    assert '["logs", "--service", "web", "--tail", "200"]' in source
    assert '["diagnostics", "--json"]' in source
    assert "port: status.web.port" in source
    assert "port: status.postgres.port" in source
    assert "port: status.qdrant.port" in source
    assert "port: status.reranker.port" in source
    assert "port: status.powerAgent.port" in source
    assert "Launch at login" in source
    assert "Start Web at login" in source
    assert "print-disabled" in source
    assert "setLaunchAtLogin" in source
    assert "setWebLoginAtLogin" in source
    assert "/bin/sh" not in source
    assert "shell" not in source.lower()
    # No fixed 15-second background poll; refresh on launch/menu open/actions.
    assert "15_000_000_000" not in source
    assert ".onAppear" in source


def test_menu_bar_info_plist_is_ui_element() -> None:
    with (ROOT / "menubar" / "Info.plist").open("rb") as handle:
        plist = plistlib.load(handle)
    assert plist["CFBundleIdentifier"] == "com.judgment.menubar"
    assert plist["CFBundleExecutable"] == "JudgmentMenuBar"
    assert plist["CFBundleIconFile"] == "AppIcon"
    assert (
        plist["LSApplicationCategoryType"]
        == "public.app-category.developer-tools"
    )
    assert plist["LSUIElement"] is True
    assert plist["LSMinimumSystemVersion"] == "13.0"


def test_app_bundle_icon_is_generated_from_the_website_favicon() -> None:
    build = (ROOT / "scripts" / "build_menubar_app.sh").read_text(
        encoding="utf-8"
    )
    assert "scripts/make_app_icon.swift" in build
    assert "menubar/Resources/favicon.svg" in build
    assert "iconutil -c icns" in build
    assert "Contents/Resources/AppIcon.icns" in build
    assert (ROOT / "scripts" / "make_app_icon.swift").exists()


def test_menu_bar_launch_agent_is_independent_and_crash_restartable() -> None:
    deploy = (ROOT / "scripts" / "deploy_menubar_macos.sh").read_text(
        encoding="utf-8"
    )
    assert "<key>RunAtLoad</key>" in deploy
    assert "<key>KeepAlive</key>" in deploy
    assert "<key>SuccessfulExit</key>" in deploy
    assert "<false/>" in deploy
    assert "JUDGMENT_REPO_DIR" in deploy
    assert 'JUDGMENT_MENUBAR_APP_DIR:-/Applications' in deploy
    assert 'launchctl enable "${DOMAIN}/${LABEL}"' in deploy
    assert "docker compose stop" not in deploy
    subprocess.run(
        ["bash", "-n", str(ROOT / "scripts" / "deploy_menubar_macos.sh")],
        check=True,
        cwd=ROOT,
    )
    subprocess.run(
        ["bash", "-n", str(ROOT / "scripts" / "build_menubar_app.sh")],
        check=True,
        cwd=ROOT,
    )


def test_power_agent_does_not_spawn_web_directly() -> None:
    source = (
        ROOT / "src" / "judgment" / "web" / "power_agent.py"
    ).read_text(encoding="utf-8")
    assert "judgmentctl.py" in source
    assert "def _start_command" not in source
    assert '"start", "web", "--json", "--wait"' in source
    assert '"stop", "web", "--json", "--no-wait", "--delay", "1.0"' in source
