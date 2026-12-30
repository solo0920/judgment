from __future__ import annotations

import hashlib
import os
import re
import subprocess
import threading
import time
import urllib.error
import urllib.request
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Callable, Dict, Optional

from .. import __version__

REPO_ROOT = Path(__file__).resolve().parents[3]
STATIC_DIR = REPO_ROOT / "src" / "judgment" / "web" / "static"
FRONTEND_DIR = REPO_ROOT / "frontend"
DEFAULT_DEPLOY_SCRIPT = REPO_ROOT / "scripts" / "deploy_frontend_pages.sh"
SITE_CHECK_TTL_SECONDS = 60.0
_MAX_CONFIG_BYTES = 256 * 1024
_MAX_DEPLOY_OUTPUT = 6000
_TOKEN_REDACTION = re.compile(
    r"(?i)\b(token|password|passwd|secret|api[_-]?key)\s*[=:]\s*\S+"
)


class SiteVersionError(RuntimeError):
    """A site version check or deployment cannot be started."""


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


_PROCESS_STARTED_AT = _now_iso()


def _redact(text: str) -> str:
    return _TOKEN_REDACTION.sub(r"\1=<redacted>", str(text or ""))


def _config_value(text: str, key: str) -> str:
    match = re.search(
        rf"\b{re.escape(key)}\s*:\s*(\"(?:[^\"\\\\]|\\\\.)*\"|'[^']*')",
        text,
    )
    if not match:
        return ""
    raw = match.group(1)
    if raw[:1] in {'"', "'"}:
        return raw[1:-1]
    return raw


def _config_bool(text: str, key: str) -> Optional[bool]:
    match = re.search(rf"\b{re.escape(key)}\s*:\s*(true|false)\b", text, re.I)
    if not match:
        return None
    return match.group(1).lower() == "true"


def parse_frontend_config(text: str) -> Dict[str, Any]:
    """Parse the small JS object emitted by ``scripts/build_frontend.py``."""

    return {
        "api_base": _config_value(text, "apiBase"),
        "built_at": _config_value(text, "builtAt"),
        "asset_version": _config_value(text, "assetVersion"),
        "project_version": _config_value(text, "projectVersion"),
        "git_commit": _config_value(text, "gitCommit"),
        "git_dirty": _config_bool(text, "gitDirty"),
        "source_hash": _config_value(text, "sourceHash"),
    }


def source_fingerprint(static_dir: Path = STATIC_DIR) -> str:
    """Hash the UI source tree so a deployed build can be compared exactly."""

    digest = hashlib.sha256()
    if not static_dir.is_dir():
        return ""
    for path in sorted(static_dir.rglob("*")):
        if not path.is_file():
            continue
        if path.name in {".DS_Store"} or "__pycache__" in path.parts:
            continue
        if path.suffix in {".pyc", ".pyo"}:
            continue
        relative = path.relative_to(static_dir).as_posix()
        digest.update(relative.encode("utf-8"))
        digest.update(b"\0")
        try:
            digest.update(path.read_bytes())
        except OSError:
            continue
        digest.update(b"\0")
    return digest.hexdigest()


def read_frontend_build(frontend_dir: Path = FRONTEND_DIR) -> Dict[str, Any]:
    config_path = frontend_dir / "config.js"
    index_path = frontend_dir / "index.html"
    payload: Dict[str, Any] = {
        "present": False,
        "api_base": "",
        "built_at": "",
        "asset_version": "",
        "project_version": "",
        "git_commit": "",
        "git_dirty": None,
        "source_hash": "",
    }
    if not config_path.is_file():
        return payload
    try:
        text = config_path.read_text(encoding="utf-8")
    except OSError:
        return payload
    payload.update(parse_frontend_config(text))
    payload["present"] = True
    if not payload["asset_version"] and index_path.is_file():
        try:
            index_text = index_path.read_text(encoding="utf-8")
        except OSError:
            index_text = ""
        match = re.search(r"assets/js/app\.js\?v=(\d+)", index_text)
        if match:
            payload["asset_version"] = match.group(1)
    return payload


def fetch_site_build(
    site_url: str,
    timeout: float = 6.0,
) -> Dict[str, Any]:
    """Read the public build metadata from the deployed site."""

    base = str(site_url or "").strip().rstrip("/")
    result: Dict[str, Any] = {
        "reachable": False,
        "checked_at": _now_iso(),
        "http_status": 0,
        "api_base": "",
        "built_at": "",
        "asset_version": "",
        "project_version": "",
        "git_commit": "",
        "git_dirty": None,
        "source_hash": "",
        "error": "",
    }
    if not base:
        result["error"] = "尚未設定網站網址。"
        return result

    config_error = ""
    tried_config = False
    try:
        tried_config = True
        request = urllib.request.Request(
            f"{base}/config.js?_site_check={int(time.time() * 1000)}",
            headers={
                "Accept": "application/javascript",
                "Cache-Control": "no-cache",
                "User-Agent": "judgment-site-version-check/1.0",
            },
        )
        with urllib.request.urlopen(request, timeout=max(1.0, timeout)) as response:
            body = response.read(_MAX_CONFIG_BYTES)
            result["http_status"] = int(getattr(response, "status", 200) or 200)
        result.update(
            parse_frontend_config(body.decode("utf-8", "replace"))
        )
        result["reachable"] = True
        if result["built_at"] or result["asset_version"]:
            return result
    except (urllib.error.URLError, urllib.error.HTTPError, OSError, ValueError) as exc:
        config_error = _redact(f"{exc.__class__.__name__}: {exc}")

    # Older Pages deployments may not expose config.js; the asset version in
    # index.html is still enough to detect a stale build.
    try:
        request = urllib.request.Request(
            f"{base}/?_site_check={int(time.time() * 1000)}",
            headers={
                "Accept": "text/html",
                "Cache-Control": "no-cache",
                "User-Agent": "judgment-site-version-check/1.0",
            },
        )
        with urllib.request.urlopen(request, timeout=max(1.0, timeout)) as response:
            body = response.read(_MAX_CONFIG_BYTES)
            result["http_status"] = int(getattr(response, "status", 200) or 200)
        index_text = body.decode("utf-8", "replace")
        match = re.search(r"assets/js/app\.js\?v=(\d+)", index_text)
        if match:
            result["asset_version"] = match.group(1)
        result["reachable"] = True
        return result
    except (urllib.error.URLError, urllib.error.HTTPError, OSError, ValueError) as exc:
        index_error = _redact(f"{exc.__class__.__name__}: {exc}")
    result["error"] = index_error or config_error or "無法讀取網站版本。"
    if tried_config and not index_error:
        result["error"] = config_error or result["error"]
    return result


def _parse_timestamp(value: str) -> Optional[datetime]:
    text = str(value or "").strip()
    if not text:
        return None
    try:
        parsed = datetime.fromisoformat(text.replace("Z", "+00:00"))
    except ValueError:
        return None
    if parsed.tzinfo is None:
        parsed = parsed.replace(tzinfo=timezone.utc)
    return parsed


def update_available(local: Dict[str, Any], remote: Dict[str, Any]) -> bool:
    if not remote.get("reachable"):
        return False
    local_hash = str(local.get("source_hash") or "")
    remote_hash = str(remote.get("source_hash") or "")
    if local_hash and remote_hash:
        return local_hash != remote_hash

    local_build = local.get("build") or {}
    local_asset = str(local_build.get("asset_version") or "")
    remote_asset = str(remote.get("asset_version") or "")
    if local_asset and remote_asset:
        return local_asset != remote_asset

    local_built = _parse_timestamp(str(local_build.get("built_at") or ""))
    remote_built = _parse_timestamp(str(remote.get("built_at") or ""))
    if local_built and remote_built:
        return remote_built < local_built
    return False


@dataclass
class _DeploymentState:
    status: str = "idle"
    started_at: str = ""
    finished_at: str = ""
    message: str = ""
    deploy_url: str = ""
    output: str = ""

    def as_dict(self) -> Dict[str, Any]:
        return {
            "status": self.status,
            "started_at": self.started_at,
            "finished_at": self.finished_at,
            "message": self.message,
            "deploy_url": self.deploy_url,
            "output": self.output,
        }


class SiteVersionService:
    """Compare the local UI source with the deployed Pages build."""

    def __init__(
        self,
        settings: Any,
        *,
        repo_root: Path = REPO_ROOT,
        fetcher: Callable[[str, float], Dict[str, Any]] = fetch_site_build,
        runner: Optional[Callable[..., subprocess.CompletedProcess[str]]] = None,
    ) -> None:
        self.settings = settings
        self.repo_root = Path(repo_root)
        self.site_url = str(getattr(settings, "site_url", "") or "").strip().rstrip("/")
        self.deploy_enabled = bool(
            getattr(settings, "site_deploy_enabled", False)
        )
        self.check_timeout = float(
            getattr(settings, "site_check_timeout_seconds", 6.0) or 6.0
        )
        self.deploy_timeout = float(
            getattr(settings, "site_deploy_timeout_seconds", 600.0) or 600.0
        )
        configured_script = str(
            getattr(settings, "site_deploy_script", "") or ""
        ).strip()
        self.deploy_script = (
            Path(configured_script).expanduser()
            if configured_script
            else self.repo_root / "scripts" / "deploy_frontend_pages.sh"
        )
        self._fetcher = fetcher
        self._runner = runner or subprocess.run
        self._state_lock = threading.RLock()
        self._check_lock = threading.Lock()
        self._remote: Dict[str, Any] = {
            "reachable": False,
            "checked_at": "",
            "http_status": 0,
            "api_base": "",
            "built_at": "",
            "asset_version": "",
            "project_version": "",
            "git_commit": "",
            "git_dirty": None,
            "source_hash": "",
            "error": "",
        }
        self._remote_checked_monotonic = 0.0
        self._checking = False
        self._deployment = _DeploymentState()

    def _local(self) -> Dict[str, Any]:
        static_dir = self.repo_root / "src" / "judgment" / "web" / "static"
        frontend_dir = self.repo_root / "frontend"
        source_hash = source_fingerprint(static_dir)
        build = read_frontend_build(frontend_dir)
        build_stale = bool(
            build.get("present")
            and source_hash
            and str(build.get("source_hash") or "") != source_hash
        )
        return {
            "source_hash": source_hash,
            "source_short": source_hash[:12],
            "build": build,
            "build_stale": build_stale,
            "needs_build": (not build.get("present")) or build_stale,
        }

    def _should_check(self) -> bool:
        if not self.site_url:
            return False
        if self._checking:
            return False
        return (
            self._remote_checked_monotonic <= 0
            or (time.monotonic() - self._remote_checked_monotonic)
            > SITE_CHECK_TTL_SECONDS
        )

    def snapshot(self, *, trigger_check: bool = True) -> Dict[str, Any]:
        if trigger_check and self._should_check():
            self.check(force=False)
        with self._state_lock:
            remote = dict(self._remote)
            checking = self._checking
            deployment = self._deployment.as_dict()
        local = self._local()
        has_update = update_available(local, remote)
        if not self.site_url:
            status = "unconfigured"
        elif not remote.get("reachable"):
            status = "checking" if checking else "unreachable"
        elif has_update:
            status = "update_available"
        else:
            status = "current"
        remote["checking"] = checking
        project = {
            "version": __version__,
            "git_commit": str(
                (local.get("build") or {}).get("git_commit")
                or os.getenv("JUDGMENT_GIT_COMMIT", "").strip()
            ),
            "git_dirty": (local.get("build") or {}).get("git_dirty"),
            "started_at": _PROCESS_STARTED_AT,
        }
        if not project["git_commit"]:
            project["git_commit"] = ""
        return {
            "site_url": self.site_url,
            "deploy_enabled": bool(
                self.deploy_enabled and self.deploy_script.is_file()
            ),
            "deploy_script_exists": self.deploy_script.is_file(),
            "project": project,
            "local": local,
            "remote": remote,
            "update_available": has_update,
            "status": status,
            "deployment": deployment,
            "checked_at": remote.get("checked_at") or "",
        }

    def check(self, *, force: bool = True) -> Dict[str, Any]:
        if not self.site_url:
            return self.snapshot(trigger_check=False)
        if not self._check_lock.acquire(blocking=False):
            return self.snapshot(trigger_check=False)
        with self._state_lock:
            if not force and not self._should_check():
                self._check_lock.release()
                return self.snapshot(trigger_check=False)
            self._checking = True

        def run() -> None:
            remote = {
                "reachable": False,
                "checked_at": _now_iso(),
                "http_status": 0,
                "error": "無法取得網站版本。",
            }
            try:
                remote = dict(
                    self._fetcher(self.site_url, self.check_timeout) or {}
                )
                remote.setdefault("checked_at", _now_iso())
            except Exception as exc:  # pragma: no cover - defensive boundary
                remote["error"] = _redact(
                    f"{exc.__class__.__name__}: {exc}"
                )
            finally:
                with self._state_lock:
                    self._remote = remote
                    self._remote_checked_monotonic = time.monotonic()
                    self._checking = False
                self._check_lock.release()

        threading.Thread(
            target=run,
            name="site-version-check",
            daemon=True,
        ).start()
        return self.snapshot(trigger_check=False)

    def start_deploy(self) -> Dict[str, Any]:
        if not self.site_url:
            raise SiteVersionError("尚未設定 JUDGMENT_SITE_URL。")
        if not self.deploy_enabled:
            raise SiteVersionError(
                "網站部署尚未啟用；請設定 JUDGMENT_SITE_DEPLOY_ENABLED=1。"
            )
        script = self.deploy_script
        if not script.is_file():
            raise SiteVersionError(
                f"找不到部署腳本：{script.name}"
            )
        with self._state_lock:
            if self._deployment.status == "running":
                return self.snapshot(trigger_check=False)
            self._deployment = _DeploymentState(
                status="running",
                started_at=_now_iso(),
                message="正在重建前端並發布到展示站…",
            )
        threading.Thread(
            target=self._run_deploy,
            args=(script,),
            name="site-version-deploy",
            daemon=True,
        ).start()
        return self.snapshot(trigger_check=False)

    def _run_deploy(self, script: Path) -> None:
        output = ""
        deploy_url = ""
        try:
            completed = self._runner(
                ["/bin/bash", str(script)],
                cwd=str(self.repo_root),
                capture_output=True,
                text=True,
                timeout=self.deploy_timeout,
                env=os.environ.copy(),
            )
            output = _redact(
                f"{completed.stdout or ''}\n{completed.stderr or ''}".strip()
            )
            if completed.returncode != 0:
                raise SiteVersionError(
                    f"部署失敗（exit {completed.returncode}）"
                )
            match = re.search(
                r"https://[a-z0-9.-]+\.pages\.dev",
                output,
                re.IGNORECASE,
            )
            if match:
                deploy_url = match.group(0)
            with self._state_lock:
                self._deployment = _DeploymentState(
                    status="success",
                    started_at=self._deployment.started_at,
                    finished_at=_now_iso(),
                    message="網站已更新。",
                    deploy_url=deploy_url,
                    output=output[-_MAX_DEPLOY_OUTPUT:],
                )
            self.check(force=True)
        except subprocess.TimeoutExpired:
            with self._state_lock:
                self._deployment = _DeploymentState(
                    status="error",
                    started_at=self._deployment.started_at,
                    finished_at=_now_iso(),
                    message="部署逾時，請稍後再試。",
                    deploy_url=deploy_url,
                    output=output[-_MAX_DEPLOY_OUTPUT:],
                )
        except Exception as exc:
            with self._state_lock:
                self._deployment = _DeploymentState(
                    status="error",
                    started_at=self._deployment.started_at,
                    finished_at=_now_iso(),
                    message=_redact(
                        str(exc) or exc.__class__.__name__
                    ),
                    deploy_url=deploy_url,
                    output=output[-_MAX_DEPLOY_OUTPUT:],
                )
