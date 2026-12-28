"""Spec Kit document browsing and manual acceptance tracking.

The workspace reads the repository's ``specs/`` and ``.specify/`` markdown
files (read-only) and stores acceptance decisions and history under
``.run/speckit/acceptance.json`` (gitignored local runtime state).
"""

from __future__ import annotations

import hashlib
import json
import logging
import os
import re
import tempfile
import threading
import uuid
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path, PurePosixPath
from typing import Any, Dict, Iterable, List, Optional, Tuple

logger = logging.getLogger(__name__)

PROJECT_ROOT = Path(__file__).resolve().parents[3]
SPECKIT_ROOTS = ("specs", ".specify")
ACCEPTANCE_ROOTS = ("specs",)
DOCUMENT_SUFFIX = ".md"
MAX_DOCUMENT_BYTES = 2 * 1024 * 1024
MAX_NOTE_LENGTH = 4000
MAX_HISTORY = 5000
VALID_STATUSES = ("pending", "pass", "fail")

_STATE_DIRNAME = "speckit"
_STATE_FILENAME = "acceptance.json"
_LOCK = threading.Lock()

_HEADING_RE = re.compile(r"^(#{1,6})\s+(.+?)\s*#*\s*$")
_ACCEPTANCE_LINE_RE = re.compile(r"^\s*\*\*Acceptance Scenarios\*\*\s*[:：]?\s*$")
_SCENARIO_ITEM_RE = re.compile(r"^\s{0,3}(\d+)\.\s+(.*)$")
_BULLET_RE = re.compile(r"^\s*[-*+]\s+(?:\[([ xX])\]\s+)?(.*)$")
_CODE_RE = re.compile(r"^\*\*([A-Z][A-Z0-9]{0,15}(?:-[A-Z0-9]+)+)\*\*")
_FENCE_RE = re.compile(r"^\s*(```+|~~~+)")
_TASK_LINE_RE = re.compile(
    r"^\s*[-*+]\s+\[([ xX])\]\s+(T\d+[A-Za-z]?)(?:\s+(.*))?$"
)
_TASK_FLAG_RE = re.compile(r"^\[([A-Z][A-Z0-9]*)\]\s*")
_HUMAN_ACCEPTANCE_MARKER = "<!-- speckit:human-acceptance-visible -->"


class SpeckitError(ValueError):
    """Domain error mapped to an HTTP response by the web layer."""

    def __init__(self, message: str, *, status_code: int = 400) -> None:
        super().__init__(message)
        self.status_code = int(status_code)


def project_root(root: Optional[Path] = None) -> Path:
    if root is not None:
        return Path(root).expanduser().resolve()
    override = str(os.environ.get("JUDGMENT_SPECKIT_ROOT") or "").strip()
    if override:
        return Path(override).expanduser().resolve()
    return PROJECT_ROOT


def _state_path(root: Path) -> Path:
    return root / ".run" / _STATE_DIRNAME / _STATE_FILENAME


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def _read_text(path: Path) -> str:
    return path.read_text(encoding="utf-8", errors="replace")


def _plain_text(value: str) -> str:
    text = str(value or "")
    text = re.sub(r"!?\[([^\]]*)\]\([^)]*\)", r"\1", text)
    text = text.replace("**", "").replace("__", "").replace("`", "")
    return re.sub(r"\s+", " ", text).strip()


def _document_title(text: str, fallback: str) -> str:
    for line in text.splitlines()[:80]:
        match = _HEADING_RE.match(line)
        if match and len(match.group(1)) == 1:
            return _plain_text(match.group(2)) or fallback
    return fallback


def _document_status(text: str) -> str:
    for line in text.splitlines()[:40]:
        match = re.match(r"^\s*\*?\*?Status\*?\*?\s*[:：]\s*(.+)$", line)
        if match:
            return _plain_text(match.group(1))
    return ""


def _is_implemented_status(status: str) -> bool:
    normalized = _plain_text(status).lower()
    if not normalized:
        return False
    if "partially implemented" in normalized:
        return False
    if re.search(r"\bimplemented\b", normalized):
        return True
    if "已完成" in normalized:
        return True
    return bool(re.search(r"\b(?:completed|complete|deployed)\b", normalized))


def _clean_item_text(parts: Iterable[str]) -> str:
    joined = " ".join(part.strip() for part in parts if part and part.strip())
    return re.sub(r"\s+", " ", joined).strip()


def _iter_markdown_paths(root: Path, roots: Iterable[str]) -> List[Tuple[str, Path]]:
    found: Dict[str, Path] = {}
    resolved_root = root.resolve()
    for base_name in roots:
        base = root / base_name
        if not base.is_dir():
            continue
        try:
            resolved_base = base.resolve()
            resolved_base.relative_to(resolved_root)
        except (OSError, ValueError):
            continue
        for path in base.rglob(f"*{DOCUMENT_SUFFIX}"):
            if not path.is_file():
                continue
            try:
                resolved = path.resolve()
                resolved.relative_to(resolved_base)
                rel = resolved.relative_to(resolved_root).as_posix()
            except (OSError, ValueError):
                continue
            found[rel] = resolved
    return sorted(found.items(), key=lambda pair: pair[0])


def _document_group(rel_path: str) -> str:
    parts = rel_path.split("/")
    if parts[0] in SPECKIT_ROOTS and len(parts) > 2:
        return f"{parts[0]}/{parts[1]}"
    return parts[0]


def _document_kind(name: str) -> str:
    stem = Path(name).stem.lower()
    if stem == "spec":
        return "spec"
    if stem in {"plan", "tasks", "research", "data-model", "quickstart"}:
        return stem
    if stem == "requirements" or "checklist" in stem:
        return "checklist"
    if "acceptance" in stem or "evaluation" in stem or "report" in stem:
        return "report"
    return "document"


def _document_meta(rel_path: str, path: Path) -> Dict[str, Any]:
    stat = path.stat()
    meta: Dict[str, Any] = {
        "path": rel_path,
        "name": path.name,
        "group": _document_group(rel_path),
        "root": rel_path.split("/", 1)[0],
        "kind": _document_kind(path.name),
        "size": int(stat.st_size),
        "modified_at": datetime.fromtimestamp(
            stat.st_mtime, tz=timezone.utc
        ).isoformat(),
        "content_available": stat.st_size <= MAX_DOCUMENT_BYTES,
        "title": Path(path.name).stem,
    }
    if stat.st_size <= MAX_DOCUMENT_BYTES:
        try:
            meta["title"] = _document_title(_read_text(path), Path(path.name).stem)
        except OSError:
            meta["content_available"] = False
    return meta


def list_documents(root: Optional[Path] = None) -> Dict[str, Any]:
    """List markdown documents under ``specs/`` and ``.specify/``."""

    base = project_root(root)
    documents: List[Dict[str, Any]] = []
    for rel_path, path in _iter_markdown_paths(base, SPECKIT_ROOTS):
        try:
            documents.append(_document_meta(rel_path, path))
        except OSError:
            continue
    groups: List[Dict[str, Any]] = []
    group_index: Dict[str, Dict[str, Any]] = {}
    for doc in documents:
        name = doc["group"]
        group = group_index.get(name)
        if group is None:
            group = {
                "name": name,
                "root": doc["root"],
                "count": 0,
                "documents": [],
            }
            group_index[name] = group
            groups.append(group)
        group["count"] += 1
        group["documents"].append(doc)
    return {
        "documents": documents,
        "groups": groups,
        "total": len(documents),
        "roots": list(SPECKIT_ROOTS),
    }


def read_document(path: str, root: Optional[Path] = None) -> Dict[str, Any]:
    """Read a single markdown document with root/path/extension checks."""

    raw = str(path or "")
    if not raw.strip() or "\\" in raw or "\x00" in raw:
        raise SpeckitError("無效的文件路徑。", status_code=400)
    pure = PurePosixPath(raw.strip())
    if pure.is_absolute() or any(part in {"", ".", ".."} for part in pure.parts):
        raise SpeckitError("無效的文件路徑。", status_code=400)
    if not pure.parts or pure.parts[0] not in SPECKIT_ROOTS:
        raise SpeckitError(
            "只允許讀取 specs/ 與 .specify/ 內的 Markdown 文件。",
            status_code=403,
        )
    if pure.suffix.lower() != DOCUMENT_SUFFIX:
        raise SpeckitError("只允許讀取 Markdown 文件。", status_code=400)

    base = project_root(root).resolve()
    candidate = (base / Path(*pure.parts)).resolve()
    try:
        candidate.relative_to(base)
    except ValueError as exc:
        raise SpeckitError("無效的文件路徑。", status_code=400) from exc
    root_dir = (base / pure.parts[0]).resolve()
    if root_dir not in candidate.parents:
        raise SpeckitError("無效的文件路徑。", status_code=400)
    if not candidate.is_file():
        raise SpeckitError("找不到指定的文件。", status_code=404)
    stat = candidate.stat()
    if stat.st_size > MAX_DOCUMENT_BYTES:
        raise SpeckitError("文件超過可讀取的大小上限。", status_code=413)
    try:
        content = candidate.read_text(encoding="utf-8")
    except UnicodeDecodeError:
        content = candidate.read_text(encoding="utf-8", errors="replace")
    except OSError as exc:
        raise SpeckitError("無法讀取文件。", status_code=500) from exc
    rel_path = candidate.relative_to(base).as_posix()
    return {
        "path": rel_path,
        "name": candidate.name,
        "group": _document_group(rel_path),
        "root": rel_path.split("/", 1)[0],
        "kind": _document_kind(candidate.name),
        "title": _document_title(content, candidate.stem),
        "size": int(stat.st_size),
        "line_count": len(content.splitlines()),
        "modified_at": datetime.fromtimestamp(
            stat.st_mtime, tz=timezone.utc
        ).isoformat(),
        "content": content,
    }


def _acceptance_section_label(context: Dict[str, Any]) -> str:
    root_title = str(context.get("root_title") or "").strip()
    sub_title = str(context.get("sub_title") or "").strip()
    if root_title and sub_title and sub_title != root_title:
        return f"{root_title} / {sub_title}"
    return root_title or sub_title


def _made_item(
    *,
    kind: str,
    section: str,
    text: str,
    source_checked: bool = False,
    number: Optional[int] = None,
) -> Optional[Dict[str, Any]]:
    cleaned = _clean_item_text([text])
    if not cleaned:
        return None
    code_match = _CODE_RE.match(cleaned)
    return {
        "kind": kind,
        "section": section.strip(),
        "text": cleaned,
        "code": code_match.group(1) if code_match else "",
        "source_checked": bool(source_checked),
        "number": number,
    }


def _extract_acceptance_from_text(
    text: str,
) -> List[Dict[str, Any]]:
    lines = text.splitlines()
    raw_items: List[Dict[str, Any]] = []

    current_heading = ""
    scenario_mode = False
    scenario_section = ""
    scenario_current: Optional[Dict[str, Any]] = None
    acceptance_ctx: Optional[Dict[str, Any]] = None
    checklist_current: Optional[Dict[str, Any]] = None

    def flush_scenario() -> None:
        nonlocal scenario_current
        if scenario_current is not None:
            item = _made_item(
                kind="scenario",
                section=scenario_section or current_heading,
                text=_clean_item_text(scenario_current["parts"]),
                number=scenario_current["number"],
            )
            if item is not None:
                raw_items.append(item)
            scenario_current = None

    def flush_checklist() -> None:
        nonlocal checklist_current
        if checklist_current is not None:
            item = _made_item(
                kind="checklist",
                section=checklist_current["section"],
                text=_clean_item_text(checklist_current["parts"]),
                source_checked=checklist_current["checked"],
            )
            if item is not None:
                raw_items.append(item)
            checklist_current = None

    def close_acceptance() -> None:
        nonlocal acceptance_ctx
        flush_checklist()
        acceptance_ctx = None

    fence_marker = ""
    for line in lines:
        stripped = line.strip()
        fence_match = _FENCE_RE.match(line)
        if fence_match:
            marker = fence_match.group(1)[0]
            if not fence_marker:
                fence_marker = marker
                continue
            if marker == fence_marker:
                fence_marker = ""
                continue
        if fence_marker:
            continue

        heading_match = _HEADING_RE.match(line)
        if heading_match:
            flush_scenario()
            scenario_mode = False
            level = len(heading_match.group(1))
            heading = _plain_text(heading_match.group(2))
            current_heading = heading
            if acceptance_ctx is not None and level <= acceptance_ctx["root_level"]:
                close_acceptance()
            if acceptance_ctx is None:
                if level >= 2 and "驗收" in heading:
                    acceptance_ctx = {
                        "root_level": level,
                        "root_title": heading,
                        "sub_title": "",
                    }
            elif level > acceptance_ctx["root_level"]:
                acceptance_ctx["sub_title"] = heading
            continue

        if _ACCEPTANCE_LINE_RE.match(line):
            flush_scenario()
            flush_checklist()
            scenario_mode = True
            scenario_section = current_heading
            scenario_current = None
            continue

        if scenario_mode:
            item_match = _SCENARIO_ITEM_RE.match(line)
            if item_match:
                flush_scenario()
                scenario_current = {
                    "number": int(item_match.group(1)),
                    "parts": [item_match.group(2)],
                }
                continue
            if scenario_current is not None:
                if not stripped:
                    continue
                if line[:1].isspace():
                    scenario_current["parts"].append(stripped)
                    continue
                if stripped.startswith(("**", "---", "___")):
                    flush_scenario()
                    scenario_mode = False
                    continue
                flush_scenario()
                scenario_mode = False
                if stripped.startswith(("- ", "* ")):
                    close_acceptance()
                continue
            if not stripped:
                continue
            scenario_mode = False

        if acceptance_ctx is not None:
            bullet_match = _BULLET_RE.match(line)
            if bullet_match:
                flush_checklist()
                checklist_current = {
                    "checked": (bullet_match.group(1) or "").lower() == "x",
                    "parts": [bullet_match.group(2)],
                    "section": _acceptance_section_label(acceptance_ctx),
                }
                continue
            if checklist_current is not None:
                if not stripped:
                    flush_checklist()
                    continue
                if line[:1].isspace():
                    checklist_current["parts"].append(stripped)
                    continue
                flush_checklist()
            continue

        if checklist_current is not None and (not stripped or not line[:1].isspace()):
            flush_checklist()

    flush_scenario()
    close_acceptance()
    return raw_items


def _parse_tasks_from_text(text: str) -> List[Dict[str, Any]]:
    """Extract ``T###`` implementation tasks from a tasks.md document.

    ``G###`` follow-up gates are intentionally ignored: they are cross-feature
    work and must not block a feature from moving to manual acceptance.
    """

    tasks: List[Dict[str, Any]] = []
    current_section = ""
    fence_marker = ""
    for line in text.splitlines():
        fence_match = _FENCE_RE.match(line)
        if fence_match:
            marker = fence_match.group(1)[0]
            if not fence_marker:
                fence_marker = marker
                continue
            if marker == fence_marker:
                fence_marker = ""
                continue
        if fence_marker:
            continue
        heading_match = _HEADING_RE.match(line)
        if heading_match:
            current_section = _plain_text(heading_match.group(2))
            continue
        match = _TASK_LINE_RE.match(line)
        if not match:
            continue
        task_id = match.group(2)
        raw_body = str(match.group(3) or "").strip()
        flags: List[str] = []
        body = raw_body
        while True:
            flag_match = _TASK_FLAG_RE.match(body)
            if not flag_match:
                break
            flags.append(flag_match.group(1))
            body = body[flag_match.end() :]
        upper_flags = {flag.upper() for flag in flags}
        story = next(
            (flag for flag in flags if flag.upper().startswith("US")), ""
        )
        tasks.append(
            {
                "task_id": task_id,
                "text": body.strip() or raw_body,
                "completed": match.group(1).lower() == "x",
                "section": current_section,
                "human": "HUMAN" in upper_flags,
                "parallel": "P" in upper_flags,
                "story": story,
            }
        )
    return tasks


def _task_progress_from_tasks(
    tasks: List[Dict[str, Any]],
) -> Optional[Dict[str, Any]]:
    total = len(tasks)
    if total == 0:
        return None
    completed = sum(1 for task in tasks if task.get("completed"))
    return {
        "tasks_total": total,
        "tasks_completed": completed,
        "tasks_pending": total - completed,
        "implementation_ready": completed == total,
    }


def _task_progress_for_document(
    root: Path, rel_path: str
) -> Optional[Dict[str, Any]]:
    """Read same-feature tasks.md and return agent self-acceptance progress."""

    parts = PurePosixPath(rel_path).parts
    if len(parts) < 2 or parts[0] not in ACCEPTANCE_ROOTS:
        return None
    tasks_path = root / parts[0] / parts[1] / "tasks.md"
    if not tasks_path.is_file():
        return None
    try:
        text = _read_text(tasks_path)
    except OSError:
        return None
    return _task_progress_from_tasks(_parse_tasks_from_text(text))


def list_implementation(root: Optional[Path] = None) -> Dict[str, Any]:
    """List pending ``T###`` tasks across ``tasks.md`` files.

    Only tasks.md documents with unfinished implementation tasks are returned.
    Completed tasks stay in tasks.md as history; pending tasks are listed as
    actionable items for the agent implementation workflow.
    """

    base = project_root(root)
    documents: List[Dict[str, Any]] = []
    items: List[Dict[str, Any]] = []
    seen_ids: set[str] = set()
    summary = {
        "documents": 0,
        "tasks_total": 0,
        "tasks_completed": 0,
        "tasks_pending": 0,
    }
    for rel_path, path in _iter_markdown_paths(base, ACCEPTANCE_ROOTS):
        if path.name != "tasks.md":
            continue
        try:
            stat = path.stat()
            if stat.st_size > MAX_DOCUMENT_BYTES:
                continue
            text = _read_text(path)
        except OSError:
            continue
        tasks = _parse_tasks_from_text(text)
        progress = _task_progress_from_tasks(tasks)
        if progress is None or progress["implementation_ready"]:
            continue
        document_title = _document_title(text, Path(path.name).stem)
        document_modified_at = datetime.fromtimestamp(
            stat.st_mtime, tz=timezone.utc
        ).isoformat()
        doc_key = rel_path
        documents.append(
            {
                "document": doc_key,
                "group": _document_group(rel_path),
                "title": document_title,
                "status": _document_status(text),
                "modified_at": document_modified_at,
                "tasks_total": progress["tasks_total"],
                "tasks_completed": progress["tasks_completed"],
                "tasks_pending": progress["tasks_pending"],
                "implementation_ready": False,
            }
        )
        summary["documents"] += 1
        summary["tasks_total"] += progress["tasks_total"]
        summary["tasks_completed"] += progress["tasks_completed"]
        summary["tasks_pending"] += progress["tasks_pending"]
        ordinal = 0
        for task in tasks:
            ordinal += 1
            if task["completed"]:
                continue
            digest = hashlib.sha1(
                f"{rel_path}\0{task['task_id']}\0{ordinal}".encode("utf-8")
            ).hexdigest()[:16]
            item_id = f"sk-task-{digest}"
            if item_id in seen_ids:
                item_id = f"sk-task-{digest}{ordinal:02d}"
            seen_ids.add(item_id)
            items.append(
                {
                    "id": item_id,
                    "task_id": task["task_id"],
                    "document": doc_key,
                    "group": _document_group(rel_path),
                    "document_title": document_title,
                    "document_modified_at": document_modified_at,
                    "section": task["section"],
                    "label": task["task_id"],
                    "ordinal": ordinal,
                    "text": task["text"],
                    "completed": False,
                    "human": bool(task["human"]),
                    "parallel": bool(task["parallel"]),
                    "story": task["story"],
                }
            )
    return {"items": items, "documents": documents, "summary": summary}


def _ready_acceptance_items(
    items: List[Dict[str, Any]],
) -> List[Dict[str, Any]]:
    return [item for item in items if item.get("implementation_ready", True)]


def _extract_all_acceptance(root: Path) -> List[Dict[str, Any]]:
    items: List[Dict[str, Any]] = []
    seen_ids: set[str] = set()
    progress_cache: Dict[Path, Optional[Dict[str, Any]]] = {}
    for rel_path, path in _iter_markdown_paths(root, ACCEPTANCE_ROOTS):
        try:
            stat = path.stat()
            if stat.st_size > MAX_DOCUMENT_BYTES:
                continue
            text = _read_text(path)
        except OSError:
            continue
        document_status = _document_status(text)
        if _is_implemented_status(document_status):
            continue
        document_title = _document_title(text, Path(path.name).stem)
        document_modified_at = datetime.fromtimestamp(
            stat.st_mtime, tz=timezone.utc
        ).isoformat()
        feature_path = (root / PurePosixPath(rel_path).parent).resolve()
        if feature_path not in progress_cache:
            progress_cache[feature_path] = _task_progress_for_document(
                root, rel_path
            )
        task_progress = progress_cache[feature_path]
        implementation_ready = (
            bool(task_progress["implementation_ready"])
            if task_progress is not None
            else True
        )
        tasks_total = (
            int(task_progress["tasks_total"])
            if task_progress is not None
            else 0
        )
        tasks_completed = (
            int(task_progress["tasks_completed"])
            if task_progress is not None
            else 0
        )
        if _HUMAN_ACCEPTANCE_MARKER in text:
            # Explicit human-gate checklists are allowed to surface in
            # 人工驗收 while implementation tasks remain in 尚未實作.
            implementation_ready = True
            tasks_total = 0
            tasks_completed = 0
        extracted = _extract_acceptance_from_text(text)
        doc_ordinal = 0
        for raw in extracted:
            doc_ordinal += 1
            code = raw.get("code") or ""
            kind = raw["kind"]
            if code:
                label = code
            elif kind == "scenario":
                label = f"情境 {raw.get('number') or doc_ordinal}"
            else:
                label = f"項目 {doc_ordinal}"
            section = raw.get("section") or document_title
            digest = hashlib.sha1(
                f"{rel_path}\0{kind}\0{section}\0{doc_ordinal}\0{raw['text']}".encode(
                    "utf-8"
                )
            ).hexdigest()[:16]
            item_id = f"sk-{digest}"
            if item_id in seen_ids:
                item_id = f"sk-{digest}{doc_ordinal:02d}"
            seen_ids.add(item_id)
            items.append(
                {
                    "id": item_id,
                    "kind": kind,
                    "document": rel_path,
                    "group": _document_group(rel_path),
                    "document_title": document_title,
                    "document_status": document_status,
                    "document_modified_at": document_modified_at,
                    "implementation_ready": implementation_ready,
                    "tasks_total": tasks_total,
                    "tasks_completed": tasks_completed,
                    "section": section,
                    "label": label,
                    "ordinal": doc_ordinal,
                    "text": raw["text"],
                    "source_checked": bool(raw.get("source_checked")),
                }
            )
    return items


def _empty_state() -> Dict[str, Any]:
    return {"version": 1, "items": {}, "history": []}


def _load_state(path: Path) -> Dict[str, Any]:
    try:
        raw = json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        return _empty_state()
    except (OSError, json.JSONDecodeError):
        logger.warning("failed to read speckit acceptance state: %s", path)
        return _empty_state()
    if not isinstance(raw, dict):
        return _empty_state()
    items = raw.get("items")
    history = raw.get("history")
    return {
        "version": 1,
        "items": items if isinstance(items, dict) else {},
        "history": history if isinstance(history, list) else [],
    }


def _save_state(path: Path, state: Dict[str, Any]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp_name = tempfile.mkstemp(
        prefix=".acceptance-", suffix=".json", dir=str(path.parent)
    )
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as handle:
            json.dump(state, handle, ensure_ascii=False, indent=2)
            handle.write("\n")
        try:
            os.chmod(tmp_name, 0o600)
        except OSError:
            pass
        os.replace(tmp_name, path)
    except Exception:
        try:
            os.unlink(tmp_name)
        except OSError:
            pass
        raise


def _build_acceptance_payload(
    derived: List[Dict[str, Any]],
    state: Dict[str, Any],
) -> Dict[str, Any]:
    stored_items = state.get("items") if isinstance(state.get("items"), dict) else {}
    history = state.get("history") if isinstance(state.get("history"), list) else []
    history_counts = Counter(
        str(entry.get("item_id") or "")
        for entry in history
        if isinstance(entry, dict)
    )
    items: List[Dict[str, Any]] = []
    document_stats: Dict[str, Dict[str, Any]] = {}
    summary = {
        "total": 0,
        "pending": 0,
        "pass": 0,
        "fail": 0,
        "documents": 0,
    }
    for derived_item in derived:
        stored = stored_items.get(derived_item["id"])
        if not isinstance(stored, dict):
            stored = {}
        status = str(stored.get("status") or "pending")
        if status not in VALID_STATUSES:
            status = "pending"
        item = {
            **derived_item,
            "status": status,
            "note": str(stored.get("note") or ""),
            "updated_at": stored.get("updated_at"),
            "updated_by": str(stored.get("updated_by") or ""),
            "history_count": int(history_counts.get(derived_item["id"], 0)),
        }
        items.append(item)
        summary["total"] += 1
        summary[status] += 1
        doc_key = item["document"]
        doc_stat = document_stats.get(doc_key)
        if doc_stat is None:
            doc_stat = {
                "document": doc_key,
                "group": item["group"],
                "title": item["document_title"],
                "status": str(item.get("document_status") or ""),
                "modified_at": str(item.get("document_modified_at") or ""),
                "implementation_ready": bool(
                    item.get("implementation_ready", True)
                ),
                "tasks_total": int(item.get("tasks_total") or 0),
                "tasks_completed": int(item.get("tasks_completed") or 0),
                "total": 0,
                "pending": 0,
                "pass": 0,
                "fail": 0,
            }
            document_stats[doc_key] = doc_stat
        doc_stat["total"] += 1
        doc_stat[status] += 1
    documents = sorted(
        document_stats.values(), key=lambda entry: entry["document"].lower()
    )
    summary["documents"] = len(documents)
    return {"items": items, "summary": summary, "documents": documents}


def list_acceptance(root: Optional[Path] = None) -> Dict[str, Any]:
    base = project_root(root)
    derived = _ready_acceptance_items(_extract_all_acceptance(base))
    with _LOCK:
        state = _load_state(_state_path(base))
    return _build_acceptance_payload(derived, state)


def _ensure_implementation_ready(item: Dict[str, Any]) -> None:
    if item.get("implementation_ready", True):
        return
    completed = int(item.get("tasks_completed") or 0)
    total = int(item.get("tasks_total") or 0)
    raise SpeckitError(
        f"此文件尚未完成 tasks.md 實作任務（{completed}/{total}），"
        "完成後才能進行人工驗收。",
        status_code=409,
    )


def _item_snapshot(item: Dict[str, Any]) -> Dict[str, Any]:
    return {
        "id": item["id"],
        "kind": item["kind"],
        "document": item["document"],
        "group": item["group"],
        "document_title": item["document_title"],
        "document_status": item.get("document_status", ""),
        "section": item["section"],
        "label": item["label"],
        "text": item["text"],
    }


def update_acceptance_item(
    item_id: str,
    *,
    status: str,
    note: str = "",
    actor: str = "",
    root: Optional[Path] = None,
) -> Dict[str, Any]:
    if status not in VALID_STATUSES:
        raise SpeckitError("無效的驗收狀態。", status_code=422)
    cleaned_note = str(note or "").strip()
    if len(cleaned_note) > MAX_NOTE_LENGTH:
        raise SpeckitError("備註內容過長。", status_code=422)
    base = project_root(root)
    derived = _extract_all_acceptance(base)
    target = next((item for item in derived if item["id"] == item_id), None)
    if target is None:
        raise SpeckitError("找不到指定的驗收項目。", status_code=404)
    _ensure_implementation_ready(target)
    actor_label = str(actor or "").strip() or "admin"
    state_path = _state_path(base)
    with _LOCK:
        state = _load_state(state_path)
        stored = state["items"].get(item_id)
        if not isinstance(stored, dict):
            stored = {}
        previous_status = str(stored.get("status") or "pending")
        if previous_status not in VALID_STATUSES:
            previous_status = "pending"
        previous_note = str(stored.get("note") or "")
        changed = previous_status != status or previous_note != cleaned_note
        now = _now_iso()
        record: Optional[Dict[str, Any]] = None
        if changed:
            state["items"][item_id] = {
                "status": status,
                "note": cleaned_note,
                "updated_at": now,
                "updated_by": actor_label,
            }
            record = {
                "id": uuid.uuid4().hex,
                "item_id": item_id,
                "status": status,
                "previous_status": previous_status,
                "note": cleaned_note,
                "actor": actor_label,
                "created_at": now,
                "item": _item_snapshot(target),
            }
            history = list(state.get("history") or [])
            history.append(record)
            if len(history) > MAX_HISTORY:
                history = history[-MAX_HISTORY:]
            state["history"] = history
            _save_state(state_path, state)
        stored_after = state["items"].get(item_id)
        if not isinstance(stored_after, dict):
            stored_after = {}
        item_after = {
            **target,
            "status": str(stored_after.get("status") or "pending"),
            "note": str(stored_after.get("note") or ""),
            "updated_at": stored_after.get("updated_at"),
            "updated_by": str(stored_after.get("updated_by") or ""),
        }
        history_count = sum(
            1
            for entry in state.get("history", [])
            if isinstance(entry, dict) and entry.get("item_id") == item_id
        )
        item_after["history_count"] = history_count
    payload = _build_acceptance_payload(
        _ready_acceptance_items(derived), state
    )
    return {
        "item": item_after,
        "record": record,
        "changed": changed,
        "summary": payload["summary"],
        "documents": payload["documents"],
    }


def update_acceptance_document(
    document: str,
    *,
    status: str = "pass",
    actor: str = "",
    root: Optional[Path] = None,
) -> Dict[str, Any]:
    """Set every acceptance item belonging to one document to ``status``."""

    if status not in VALID_STATUSES:
        raise SpeckitError("無效的驗收狀態。", status_code=422)
    raw_path = str(document or "").strip()
    if not raw_path or "\\" in raw_path or "\x00" in raw_path:
        raise SpeckitError("無效的文件路徑。", status_code=400)
    pure = PurePosixPath(raw_path)
    if (
        pure.is_absolute()
        or any(part in {"", ".", ".."} for part in pure.parts)
        or not pure.parts
        or pure.parts[0] not in ACCEPTANCE_ROOTS
        or pure.suffix.lower() != DOCUMENT_SUFFIX
    ):
        raise SpeckitError("無效的文件路徑。", status_code=400)
    document_path = pure.as_posix()
    base = project_root(root)
    derived = _extract_all_acceptance(base)
    targets = [item for item in derived if item["document"] == document_path]
    if not targets:
        raise SpeckitError("找不到指定文件的驗收項目。", status_code=404)
    _ensure_implementation_ready(targets[0])
    actor_label = str(actor or "").strip() or "admin"
    state_path = _state_path(base)
    now = _now_iso()
    with _LOCK:
        state = _load_state(state_path)
        changed_records: List[Dict[str, Any]] = []
        for target in targets:
            item_id = target["id"]
            stored = state["items"].get(item_id)
            if not isinstance(stored, dict):
                stored = {}
            previous_status = str(stored.get("status") or "pending")
            if previous_status not in VALID_STATUSES:
                previous_status = "pending"
            if previous_status == status:
                continue
            note = str(stored.get("note") or "")
            state["items"][item_id] = {
                "status": status,
                "note": note,
                "updated_at": now,
                "updated_by": actor_label,
            }
            changed_records.append(
                {
                    "id": uuid.uuid4().hex,
                    "item_id": item_id,
                    "status": status,
                    "previous_status": previous_status,
                    "note": note,
                    "actor": actor_label,
                    "created_at": now,
                    "item": _item_snapshot(target),
                }
            )
        if changed_records:
            history = list(state.get("history") or [])
            history.extend(changed_records)
            if len(history) > MAX_HISTORY:
                history = history[-MAX_HISTORY:]
            state["history"] = history
            _save_state(state_path, state)
    payload = _build_acceptance_payload(
        _ready_acceptance_items(derived), state
    )
    target_ids = {item["id"] for item in targets}
    updated_items = [
        item for item in payload["items"] if item["id"] in target_ids
    ]
    return {
        "document": document_path,
        "status": status,
        "items": updated_items,
        "changed_count": len(changed_records),
        "changed": bool(changed_records),
        "summary": payload["summary"],
        "documents": payload["documents"],
    }


def list_records(
    *,
    status: str = "",
    query: str = "",
    limit: int = 100,
    offset: int = 0,
    root: Optional[Path] = None,
) -> Dict[str, Any]:
    normalized_status = str(status or "").strip()
    if normalized_status and normalized_status not in VALID_STATUSES:
        raise SpeckitError("無效的驗收狀態篩選。", status_code=422)
    normalized_query = str(query or "").strip()
    if len(normalized_query) > 200:
        raise SpeckitError("查詢字串過長。", status_code=422)
    bounded_limit = max(1, min(int(limit), 200))
    bounded_offset = max(0, int(offset))
    base = project_root(root)
    with _LOCK:
        state = _load_state(_state_path(base))
    raw_history = [
        entry for entry in reversed(state.get("history", [])) if isinstance(entry, dict)
    ]
    counts = Counter(str(entry.get("status") or "pending") for entry in raw_history)
    needle = normalized_query.casefold()
    filtered: List[Dict[str, Any]] = []
    for entry in raw_history:
        if normalized_status and str(entry.get("status") or "") != normalized_status:
            continue
        if needle:
            snapshot = entry.get("item") if isinstance(entry.get("item"), dict) else {}
            haystack = " ".join(
                [
                    str(entry.get("note") or ""),
                    str(entry.get("actor") or ""),
                    str(entry.get("status") or ""),
                    str(entry.get("previous_status") or ""),
                    str(snapshot.get("label") or ""),
                    str(snapshot.get("document") or ""),
                    str(snapshot.get("section") or ""),
                    str(snapshot.get("text") or ""),
                ]
            ).casefold()
            if needle not in haystack:
                continue
        filtered.append(entry)
    total = len(filtered)
    return {
        "records": filtered[bounded_offset : bounded_offset + bounded_limit],
        "total": total,
        "limit": bounded_limit,
        "offset": bounded_offset,
        "status": normalized_status,
        "q": normalized_query,
        "counts": {
            "total": len(raw_history),
            "pending": int(counts.get("pending", 0)),
            "pass": int(counts.get("pass", 0)),
            "fail": int(counts.get("fail", 0)),
        },
    }
