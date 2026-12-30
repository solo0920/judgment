"""Read-only source file access for the requirements feature file list.

Only a conservative set of repository roots and text extensions is exposed so
the public requirements page can preview the files it references without
turning the web app into a general-purpose filesystem browser.
"""

from __future__ import annotations

import os
from pathlib import Path, PurePosixPath
from typing import Any, Dict, Optional

PROJECT_ROOT = Path(__file__).resolve().parents[3]
ALLOWED_ROOTS = (
    "src",
    "scripts",
    "powerbi",
    "specs",
    "documents",
    "frontend",
    "tests",
)
ALLOWED_ROOT_FILES = frozenset(
    {
        "docker-compose.yml",
        "pyproject.toml",
        "up.sh",
        "down.sh",
        "restart.sh",
    }
)
ALLOWED_SUFFIXES = frozenset(
    {
        ".py",
        ".js",
        ".mjs",
        ".json",
        ".jsonl",
        ".md",
        ".yml",
        ".yaml",
        ".toml",
        ".sh",
        ".html",
        ".css",
        ".pbip",
        ".tmdl",
        ".txt",
    }
)
LANGUAGE_BY_SUFFIX = {
    ".py": "python",
    ".js": "javascript",
    ".mjs": "javascript",
    ".json": "json",
    ".jsonl": "json",
    ".md": "markdown",
    ".yml": "yaml",
    ".yaml": "yaml",
    ".toml": "toml",
    ".sh": "bash",
    ".html": "html",
    ".css": "css",
    ".pbip": "json",
    ".tmdl": "tmdl",
    ".txt": "text",
}
MAX_SOURCE_BYTES = 2 * 1024 * 1024
MAX_CONTENT_CHARS = 300_000


class RequirementFileError(ValueError):
    """Domain error mapped to an HTTP response by the web layer."""

    def __init__(self, message: str, *, status_code: int = 400) -> None:
        super().__init__(message)
        self.status_code = int(status_code)


def project_root(root: Optional[Path] = None) -> Path:
    if root is not None:
        return Path(root).expanduser().resolve()
    override = str(os.environ.get("JUDGMENT_REQUIREMENTS_ROOT") or "").strip()
    if override:
        return Path(override).expanduser().resolve()
    return PROJECT_ROOT


def _parse_relative_path(raw: str) -> PurePosixPath:
    value = str(raw or "").strip()
    if not value or "\\" in value or "\x00" in value:
        raise RequirementFileError("無效的檔案路徑。", status_code=400)
    raw_parts = value.split("/")
    if any(part in {"", ".", ".."} for part in raw_parts):
        raise RequirementFileError("無效的檔案路徑。", status_code=400)
    pure = PurePosixPath(value)
    if pure.is_absolute():
        raise RequirementFileError("無效的檔案路徑。", status_code=400)
    if any(part.startswith(".") for part in pure.parts):
        raise RequirementFileError("不允許讀取隱藏檔案。", status_code=403)
    if len(pure.parts) == 1:
        if pure.name not in ALLOWED_ROOT_FILES:
            raise RequirementFileError(
                "只允許讀取需求清單所列的專案檔案。",
                status_code=403,
            )
    elif pure.parts[0] not in ALLOWED_ROOTS:
        raise RequirementFileError(
            "只允許讀取需求清單所列的專案檔案。",
            status_code=403,
        )
    if pure.suffix.lower() not in ALLOWED_SUFFIXES:
        raise RequirementFileError(
            "只允許讀取文字類型的程式碼與文件檔案。",
            status_code=400,
        )
    return pure


def read_requirement_file(
    path: str,
    root: Optional[Path] = None,
) -> Dict[str, Any]:
    """Return a bounded, syntax-highlightable preview of an allowed file."""

    pure = _parse_relative_path(path)
    base = project_root(root).resolve()
    candidate = (base / Path(*pure.parts)).resolve()
    try:
        candidate.relative_to(base)
    except ValueError as exc:
        raise RequirementFileError("無效的檔案路徑。", status_code=400) from exc
    if len(pure.parts) > 1:
        allowed_root = (base / pure.parts[0]).resolve()
        try:
            allowed_root.relative_to(base)
            candidate.relative_to(allowed_root)
        except ValueError as exc:
            raise RequirementFileError("無效的檔案路徑。", status_code=400) from exc
    if not candidate.exists():
        raise RequirementFileError("找不到指定的檔案。", status_code=404)
    if candidate.is_dir():
        raise RequirementFileError("只允許讀取檔案，不能讀取目錄。", status_code=400)
    if not candidate.is_file():
        raise RequirementFileError("找不到指定的檔案。", status_code=404)
    stat = candidate.stat()
    if stat.st_size > MAX_SOURCE_BYTES:
        raise RequirementFileError("檔案超過可檢視的大小上限。", status_code=413)
    try:
        raw = candidate.read_bytes()
    except OSError as exc:
        raise RequirementFileError("無法讀取檔案。", status_code=500) from exc
    if b"\x00" in raw[:8192]:
        raise RequirementFileError(
            "不支援二進位檔案的程式碼檢視。",
            status_code=415,
        )
    full_text = raw.decode("utf-8", errors="replace")
    total_lines = len(full_text.splitlines())
    truncated = len(full_text) > MAX_CONTENT_CHARS
    if truncated:
        cut = full_text.rfind("\n", 0, MAX_CONTENT_CHARS)
        content = full_text[: cut if cut > 0 else MAX_CONTENT_CHARS]
    else:
        content = full_text
    rel_path = candidate.relative_to(base).as_posix()
    suffix = pure.suffix.lower()
    return {
        "path": rel_path,
        "name": candidate.name,
        "language": LANGUAGE_BY_SUFFIX.get(suffix, "text"),
        "size": int(stat.st_size),
        "line_count": len(content.splitlines()),
        "total_lines": total_lines,
        "truncated": truncated,
        "content": content,
    }
