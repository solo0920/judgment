from __future__ import annotations

import subprocess
import time
from pathlib import Path
from types import SimpleNamespace

from judgment.web.site_version import (
    SiteVersionService,
    parse_frontend_config,
    source_fingerprint,
    update_available,
)


def _settings(tmp_path: Path, **overrides):
    payload = {
        "site_url": "https://site.test",
        "site_deploy_enabled": True,
        "site_check_timeout_seconds": 1.0,
        "site_deploy_timeout_seconds": 30.0,
        "site_deploy_script": "",
    }
    payload.update(overrides)
    return SimpleNamespace(**payload)


def _write_source(root: Path, text: str = "body {}") -> Path:
    static = root / "src" / "judgment" / "web" / "static" / "assets"
    static.mkdir(parents=True)
    (static / "styles.css").write_text(text, encoding="utf-8")
    return static.parent


def _write_build(root: Path, source_hash: str, asset: str = "20261212000000") -> None:
    frontend = root / "frontend"
    frontend.mkdir(parents=True)
    (frontend / "config.js").write_text(
        "window.JUDGMENT_CONFIG = Object.freeze({\n"
        '  apiBase: "https://api.example.test",\n'
        '  builtAt: "2026-12-12T00:00:00+00:00",\n'
        f'  assetVersion: "{asset}",\n'
        '  projectVersion: "0.1.0",\n'
        '  gitCommit: "abc1234",\n'
        "  gitDirty: true,\n"
        f'  sourceHash: "{source_hash}",\n'
        "});\n",
        encoding="utf-8",
    )


def test_parse_frontend_config_reads_release_metadata() -> None:
    parsed = parse_frontend_config(
        'window.JUDGMENT_CONFIG = Object.freeze({\n'
        '  apiBase: "https://api.example.test",\n'
        '  builtAt: "2026-12-12T00:00:00+00:00",\n'
        '  assetVersion: "20261212000000",\n'
        '  projectVersion: "0.1.0",\n'
        '  gitCommit: "abc1234",\n'
        "  gitDirty: false,\n"
        '  sourceHash: "deadbeef",\n'
        "});\n"
    )
    assert parsed["api_base"] == "https://api.example.test"
    assert parsed["asset_version"] == "20261212000000"
    assert parsed["project_version"] == "0.1.0"
    assert parsed["git_commit"] == "abc1234"
    assert parsed["git_dirty"] is False
    assert parsed["source_hash"] == "deadbeef"


def test_source_fingerprint_changes_with_source(tmp_path: Path) -> None:
    static_dir = _write_source(tmp_path)
    first = source_fingerprint(static_dir)
    (static_dir / "assets" / "styles.css").write_text(
        "body { color: red; }", encoding="utf-8"
    )
    second = source_fingerprint(static_dir)
    assert first
    assert first != second


def test_update_available_prefers_source_hash_then_timestamp() -> None:
    local = {
        "source_hash": "new",
        "build": {
            "asset_version": "20261212010000",
            "built_at": "2026-12-12T01:00:00+00:00",
        },
    }
    assert update_available(
        local,
        {
            "reachable": True,
            "source_hash": "new",
            "asset_version": "20261212000000",
        },
    ) is False
    assert update_available(
        local,
        {
            "reachable": True,
            "source_hash": "old",
            "asset_version": "20261212000000",
        },
    ) is True
    assert update_available(
        local,
        {
            "reachable": True,
            "source_hash": "",
            "asset_version": "20261212000000",
        },
    ) is True
    assert update_available(
        local,
        {
            "reachable": True,
            "source_hash": "",
            "asset_version": "",
            "built_at": "2026-12-12T00:00:00+00:00",
        },
    ) is True
    assert update_available(
        {"source_hash": "new", "build": {}},
        {"reachable": False, "source_hash": "old"},
    ) is False


def test_site_service_checks_remote_and_reports_update(tmp_path: Path) -> None:
    static_dir = _write_source(tmp_path)
    source_hash = source_fingerprint(static_dir)
    _write_build(tmp_path, "older-hash")
    fetched: list[tuple[str, float]] = []

    def fetcher(site_url: str, timeout: float):
        fetched.append((site_url, timeout))
        return {
            "reachable": True,
            "checked_at": "2026-12-12T00:00:00+00:00",
            "asset_version": "20261212000000",
            "source_hash": "older-hash",
            "error": "",
        }

    service = SiteVersionService(
        _settings(tmp_path),
        repo_root=tmp_path,
        fetcher=fetcher,
    )
    initial = service.snapshot()
    assert initial["local"]["source_hash"] == source_hash
    deadline = time.monotonic() + 3
    while service.snapshot(trigger_check=False)["remote"]["checking"]:
        assert time.monotonic() < deadline
        time.sleep(0.01)
    snapshot = service.snapshot(trigger_check=False)
    assert fetched
    assert snapshot["update_available"] is True
    assert snapshot["status"] == "update_available"
    assert snapshot["project"]["started_at"]


def test_site_service_deploy_uses_script_and_reports_success(
    tmp_path: Path,
) -> None:
    _write_source(tmp_path)
    _write_build(tmp_path, "current-hash")
    script = tmp_path / "scripts" / "deploy_frontend_pages.sh"
    script.parent.mkdir(parents=True)
    script.write_text("#!/usr/bin/env bash\n", encoding="utf-8")
    calls: list[list[str]] = []

    def runner(command, **kwargs):
        calls.append(command)
        return subprocess.CompletedProcess(
            command,
            0,
            stdout="Deployment complete!\nhttps://abc.judgment.pages.dev\n",
            stderr="",
        )

    service = SiteVersionService(
        _settings(tmp_path, site_deploy_script=str(script)),
        repo_root=tmp_path,
        fetcher=lambda *_args: {
            "reachable": True,
            "checked_at": "2026-12-12T00:00:00+00:00",
            "source_hash": "current-hash",
            "error": "",
        },
        runner=runner,
    )
    started = service.start_deploy()
    assert started["deployment"]["status"] in {"running", "success"}
    deadline = time.monotonic() + 3
    while service.snapshot(trigger_check=False)["deployment"]["status"] == "running":
        assert time.monotonic() < deadline
        time.sleep(0.01)
    snapshot = service.snapshot(trigger_check=False)
    assert calls and calls[0][0] == "/bin/bash"
    assert snapshot["deployment"]["status"] == "success"
    assert snapshot["deployment"]["deploy_url"] == "https://abc.judgment.pages.dev"
    assert "Deployment complete" in snapshot["deployment"]["output"]
