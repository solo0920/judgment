from __future__ import annotations

from pathlib import Path

import pytest

from judgment.web.requirements_files import (
    RequirementFileError,
    read_requirement_file,
)


def _make_repo(tmp_path: Path) -> Path:
    root = tmp_path / "repo"
    (root / "src" / "pkg").mkdir(parents=True)
    (root / "specs" / "demo").mkdir(parents=True)
    (root / "src" / "pkg" / "demo.py").write_text(
        "def answer():\n    return 42\n", encoding="utf-8"
    )
    (root / "specs" / "demo" / "decision.md").write_text(
        "# Decision\n\nRationale.\n", encoding="utf-8"
    )
    (root / "docker-compose.yml").write_text(
        "services:\n  app:\n    image: demo\n", encoding="utf-8"
    )
    (root / ".env").write_text("SECRET=1\n", encoding="utf-8")
    (root / "src" / ".hidden.py").write_text("X = 1\n", encoding="utf-8")
    (root / "outside.txt").write_text("outside\n", encoding="utf-8")
    (root / "src" / "pkg" / "binary.py").write_bytes(b"\x00\x01\x02")
    return root


def test_read_requirement_file_returns_language_and_content(tmp_path: Path) -> None:
    root = _make_repo(tmp_path)
    payload = read_requirement_file("src/pkg/demo.py", root)
    assert payload["path"] == "src/pkg/demo.py"
    assert payload["name"] == "demo.py"
    assert payload["language"] == "python"
    assert payload["content"] == "def answer():\n    return 42\n"
    assert payload["line_count"] == 2
    assert payload["truncated"] is False

    markdown = read_requirement_file("specs/demo/decision.md", root)
    assert markdown["language"] == "markdown"
    root_file = read_requirement_file("docker-compose.yml", root)
    assert root_file["language"] == "yaml"


def test_read_requirement_file_rejects_unsafe_paths(tmp_path: Path) -> None:
    root = _make_repo(tmp_path)
    cases = {
        "": 400,
        "/etc/passwd": 400,
        "../outside.txt": 400,
        "src/../outside.txt": 400,
        "src/pkg/../../outside.txt": 400,
        "src\\pkg\\demo.py": 400,
        "src/.hidden.py": 403,
        ".env": 403,
        ".git/config": 403,
        "outside.txt": 403,
        "data/secret.json": 403,
        "src/pkg": 400,
        "src/pkg/missing.py": 404,
        "src/pkg/binary.py": 415,
        "README.rst": 403,
    }
    for path, expected in cases.items():
        with pytest.raises(RequirementFileError) as exc_info:
            read_requirement_file(path, root)
        assert exc_info.value.status_code == expected, path


def test_read_requirement_file_truncates_large_previews(
    tmp_path: Path, monkeypatch: pytest.MonkeyPatch
) -> None:
    root = _make_repo(tmp_path)
    lines = "\n".join(f"value_{index} = {index}" for index in range(50)) + "\n"
    (root / "src" / "pkg" / "large.py").write_text(lines, encoding="utf-8")
    monkeypatch.setattr(
        "judgment.web.requirements_files.MAX_CONTENT_CHARS", 80
    )
    payload = read_requirement_file("src/pkg/large.py", root)
    assert payload["truncated"] is True
    assert payload["total_lines"] == 50
    assert payload["line_count"] < payload["total_lines"]
    assert payload["content"].endswith("value_5 = 5")
