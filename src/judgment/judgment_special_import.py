from __future__ import annotations

import argparse
import hashlib
import json
import logging
import re
import sys
import time
import zipfile
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Optional, Sequence, Tuple

from sqlalchemy import select

from .config import Settings
from .db import build_engine, build_session_factory, init_db
from .judgment_import import (
    build_citation_pattern,
    extract_citations,
    load_law_list,
)
from .models import JudgmentDocument, JudgmentImportRun
from .observability import record_performance

logger = logging.getLogger(__name__)

SPECIAL_DIR_NAME = "raw_special"
SPECIAL_CATEGORIES = ("052", "053", "054")
SPECIAL_CATEGORY_LABELS = {
    "052": "大法官解釋",
    "053": "憲法法庭判決",
    "054": "憲法法庭實體裁定",
}
ARCHIVE_EXTENSIONS = {".zip", ".rar", ".7z"}

_DATE_PATTERN = re.compile(r"(\d{4})[/-](\d{1,2})[/-](\d{1,2})")


def special_root(data_dir: Path) -> Path:
    return (
        Path(data_dir).expanduser().resolve()
        / SPECIAL_DIR_NAME
    )


def _clean_text(value: Any) -> str:
    text = str(value or "").replace("\x00", "").strip()
    if text.startswith("[]"):
        text = text[2:].lstrip()
    return text


def parse_roc_date(value: Any) -> Tuple[str, str]:
    """Return ``YYYYMMDD`` and ROC year strings from a Judicial Yuan date."""

    match = _DATE_PATTERN.search(str(value or ""))
    if not match:
        return "", ""
    year, month, day = (int(part) for part in match.groups())
    if not (1 <= month <= 12 and 1 <= day <= 31):
        return "", ""
    roc_year = year - 1911 if year > 1911 else year
    return f"{year:04d}{month:02d}{day:02d}", str(roc_year)


def _section(label: str, value: Any) -> str:
    text = _clean_text(value)
    if not text:
        return ""
    return f"{label}：\n{text}"


def _iter_archive_json(archive: Path) -> List[Tuple[str, Dict[str, Any]]]:
    """Read JSON objects from a special-category archive (ZIP)."""

    documents: List[Tuple[str, Dict[str, Any]]] = []
    suffix = archive.suffix.lower()
    if suffix == ".zip":
        with zipfile.ZipFile(archive) as bundle:
            for name in bundle.namelist():
                if not name.lower().endswith(".json"):
                    continue
                try:
                    payload = json.loads(
                        bundle.read(name).decode("utf-8-sig")
                    )
                except (UnicodeDecodeError, ValueError) as exc:
                    logger.warning(
                        "ignore invalid JSON %s in %s: %s",
                        name,
                        archive.name,
                        exc,
                    )
                    continue
                if isinstance(payload, dict):
                    documents.append((name, payload))
        return documents
    raise RuntimeError(
        f"不支援的特別資料格式：{archive.name}（僅支援 ZIP）"
    )


def parse_special_document(
    payload: Dict[str, Any],
    *,
    source_category: str,
    archive_name: str,
) -> Optional[Dict[str, Any]]:
    """Normalize a 052/053/054 JSON payload into a judgment document row."""

    data = payload.get("data") if isinstance(payload, dict) else None
    if not isinstance(data, dict):
        data = payload if isinstance(payload, dict) else {}
    if not data:
        return None

    category = str(source_category or "051")
    is_interpretation = category == "052" or (
        "inte_no" in data and "ruling_no" not in data
    )
    if is_interpretation:
        inte_no = str(data.get("inte_no") or "").strip()
        if not inte_no:
            return None
        jid = f"INTE,{inte_no}"
        jdate, jyear = parse_roc_date(
            data.get("inte_date") or data.get("inte_order") or ""
        )
        official = f"釋字第{inte_no}號"
        extra_title = _clean_text(data.get("inte_no_title") or "")
        title = f"{official} {extra_title}".strip()
        parts = [
            official,
            _section("解釋爭點", data.get("inte_issue")),
            _section("解釋文", data.get("inte_desc")),
            _section("理由書", data.get("inte_reason")),
            _section("事實", data.get("inte_fact")),
            _section("相關文件", data.get("other_doc")),
            _section("不同意見書", data.get("other_opinion")),
        ]
        full_text = "\n\n".join(part for part in parts if part)
        return {
            "jid": jid,
            "jyear": jyear[:16],
            "jcase": "釋字",
            "jno": inte_no[:32],
            "jdate": jdate[:16],
            "court": "司法院",
            "court_normalized": "司法院",
            "title": title,
            "full_text": full_text,
            "pdf_url": str(data.get("data_url") or ""),
            "source_category": category,
            "source_archive": f"{category}/{archive_name}",
        }

    ruling_year = str(data.get("ruling_year") or "").strip()
    ruling_word = str(data.get("ruling_word") or "憲判").strip()
    ruling_no = str(data.get("ruling_no") or "").strip()
    if not ruling_no:
        ruling_no = str(data.get("case_no") or "").strip()
    if not ruling_no:
        return None
    jid = f"CONST,{ruling_year},{ruling_word},{ruling_no}"[:255]
    jdate, computed_year = parse_roc_date(
        data.get("ruling_date") or data.get("pub_date") or ""
    )
    jyear = ruling_year or computed_year
    official = (
        f"{ruling_year}年{ruling_word}字第{ruling_no}號"
        if ruling_year
        else f"{ruling_word}字第{ruling_no}號"
    )
    ruling_name = _clean_text(data.get("ruling_name") or "")
    title = f"{official} {ruling_name}".strip()
    parts = [
        official,
        _section("案名", ruling_name),
        _section("聲請人", data.get("claimant")),
        _section("爭點", data.get("inte_issue")),
        _section("主文", data.get("ruling_content") or data.get("ruling_statement")),
        _section("理由", data.get("ruling_reason")),
        _section("主筆大法官", data.get("main_judge")),
    ]
    full_text = "\n\n".join(part for part in parts if part)
    return {
        "jid": jid,
        "jyear": str(jyear)[:16],
        "jcase": ruling_word[:64],
        "jno": ruling_no[:32],
        "jdate": jdate[:16],
        "court": "憲法法庭",
        "court_normalized": "憲法法庭",
        "title": title,
        "full_text": full_text,
        "pdf_url": str(data.get("data_url") or ""),
        "source_category": category,
        "source_archive": f"{category}/{archive_name}",
    }


def _document_row(
    document: Dict[str, Any],
    *,
    citation_pattern,
    run_id: Optional[int],
) -> Dict[str, Any]:
    full_text = str(document.get("full_text") or "")
    result = extract_citations(full_text, citation_pattern)
    citations = [dict(item) for item in result.citations]
    matched_laws = list(result.matched_laws)
    row = dict(document)
    row.update(
        {
            "issue_month": "",
            "matched_laws": matched_laws,
            "matched_laws_text": "\n" + "\n".join(matched_laws) + "\n",
            "citations": citations,
            "citation_count": len(citations),
            "is_financial": bool(citations),
            "content_hash": hashlib.sha256(full_text.encode("utf-8")).hexdigest(),
            "full_text_length": len(full_text),
            "import_run_id": run_id,
        }
    )
    return row


def _apply_special_row(
    session,
    row: Dict[str, Any],
    existing: Optional[JudgmentDocument],
) -> str:
    values = {
        "source_category": str(row.get("source_category") or "051"),
        "is_financial": bool(row.get("is_financial")),
        "jyear": str(row.get("jyear") or ""),
        "jcase": str(row.get("jcase") or ""),
        "jno": str(row.get("jno") or ""),
        "jdate": str(row.get("jdate") or ""),
        "court": str(row.get("court") or ""),
        "court_normalized": str(row.get("court_normalized") or ""),
        "title": str(row.get("title") or ""),
        "full_text": str(row.get("full_text") or ""),
        "pdf_url": str(row.get("pdf_url") or ""),
        "source_archive": str(row.get("source_archive") or ""),
        "content_hash": str(row.get("content_hash") or ""),
        "matched_laws": list(row.get("matched_laws") or []),
        "matched_laws_text": str(row.get("matched_laws_text") or ""),
        "citations": list(row.get("citations") or []),
        "citation_count": int(row.get("citation_count") or 0),
        "full_text_length": int(row.get("full_text_length") or 0),
        "import_run_id": row.get("import_run_id"),
        "issue_month": "",
        "is_current": True,
    }
    if existing is None:
        document = JudgmentDocument(
            jid=str(row["jid"])[:255],
            **values,
        )
        session.add(document)
        return "added"
    if (
        existing.is_current
        and existing.content_hash == values["content_hash"]
        and existing.source_category == values["source_category"]
    ):
        existing.import_run_id = values["import_run_id"]
        return "unchanged"
    for key, value in values.items():
        setattr(existing, key, value)
    existing.removed_snapshot_id = None
    return "modified"


def import_special_documents(
    *,
    settings: Settings,
    data_dir: Optional[Path] = None,
    law_list_path: Optional[Path] = None,
    categories: Optional[Sequence[str]] = None,
    dry_run: bool = False,
    session_factory=None,
) -> Dict[str, Any]:
    """Import downloaded 052/053/054 documents into PostgreSQL.

    These documents share ``judgment_documents`` with 051 裁判書 but carry
    ``source_category`` and an empty ``issue_month`` so monthly snapshot
    removal logic never touches them.
    """

    started_perf = time.perf_counter()
    started_at = datetime.now(timezone.utc)
    root = special_root(data_dir or settings.judgment_data_dir)
    source_list = Path(
        law_list_path or settings.judgment_law_list
    ).expanduser().resolve()
    summary: Dict[str, Any] = {
        "status": "skipped",
        "mode": "special",
        "data_dir": str(root),
        "archive_count": 0,
        "scanned_count": 0,
        "matched_count": 0,
        "stored_count": 0,
        "added": 0,
        "modified": 0,
        "unchanged": 0,
        "failed_count": 0,
        "citation_count": 0,
        "categories": {},
        "duration_ms": 0,
    }
    if not root.is_dir():
        return summary
    law_list = load_law_list(source_list)
    citation_pattern = build_citation_pattern(law_list)
    selected = [
        str(item).strip()
        for item in (categories or SPECIAL_CATEGORIES)
        if str(item).strip()
    ]
    archive_groups: Dict[str, List[Path]] = {}
    for category in selected:
        folder = root / category
        if not folder.is_dir():
            continue
        paths = sorted(
            path
            for path in folder.iterdir()
            if path.is_file() and path.suffix.lower() in ARCHIVE_EXTENSIONS
        )
        if paths:
            archive_groups[category] = paths
    archive_paths = [
        path for paths in archive_groups.values() for path in paths
    ]
    if not archive_paths:
        return summary

    run_id: Optional[int] = None
    if not dry_run:
        if session_factory is None:
            engine = build_engine(settings.database_url)
            if settings.auto_create_schema:
                init_db(engine)
            session_factory = build_session_factory(engine)
        else:
            engine = None
    else:
        engine = None

    try:
        if not dry_run and session_factory is not None:
            with session_factory() as session:
                run = JudgmentImportRun(
                    status="running",
                    import_mode="special",
                    data_dir=str(root),
                    law_list_path=str(law_list.path),
                    law_list_sha256=law_list.sha256,
                    law_list_count=len(law_list.names),
                    archive_count=len(archive_paths),
                    started_at=started_at,
                )
                session.add(run)
                session.commit()
                run_id = int(run.id)
        summary["archive_count"] = len(archive_paths)
        for category, paths in archive_groups.items():
            cat_summary = {
                "archive_count": len(paths),
                "scanned_count": 0,
                "matched_count": 0,
                "added": 0,
                "modified": 0,
                "unchanged": 0,
                "failed_count": 0,
            }
            for archive in paths:
                logger.info("匯入特別資料 %s/%s", category, archive.name)
                try:
                    payloads = _iter_archive_json(archive)
                except Exception as exc:  # noqa: BLE001 - isolate one file
                    summary["failed_count"] += 1
                    cat_summary["failed_count"] += 1
                    logger.warning(
                        "無法讀取 %s/%s：%s", category, archive.name, exc
                    )
                    continue
                rows: List[Dict[str, Any]] = []
                for _name, payload in payloads:
                    document = parse_special_document(
                        payload,
                        source_category=category,
                        archive_name=archive.name,
                    )
                    if document is None:
                        summary["failed_count"] += 1
                        cat_summary["failed_count"] += 1
                        continue
                    rows.append(
                        _document_row(
                            document,
                            citation_pattern=citation_pattern,
                            run_id=run_id,
                        )
                    )
                cat_summary["scanned_count"] += len(rows)
                summary["scanned_count"] += len(rows)
                financial_rows = sum(
                    1 for row in rows if row.get("is_financial")
                )
                cat_summary["matched_count"] += financial_rows
                summary["matched_count"] += financial_rows
                summary["citation_count"] += sum(
                    int(row.get("citation_count") or 0) for row in rows
                )
                if dry_run or not rows:
                    continue
                with session_factory() as session:
                    jids = [str(row["jid"]) for row in rows]
                    existing_rows = session.scalars(
                        select(JudgmentDocument).where(
                            JudgmentDocument.jid.in_(jids)
                        )
                    ).all()
                    existing = {
                        str(item.jid): item for item in existing_rows
                    }
                    for row in rows:
                        outcome = _apply_special_row(
                            session, row, existing.get(str(row["jid"]))
                        )
                        if outcome == "added":
                            summary["added"] += 1
                            cat_summary["added"] += 1
                        elif outcome == "modified":
                            summary["modified"] += 1
                            cat_summary["modified"] += 1
                        else:
                            summary["unchanged"] += 1
                            cat_summary["unchanged"] += 1
                    session.commit()
                summary["stored_count"] += len(rows)
            summary["categories"][category] = cat_summary
        summary["status"] = "dry_run" if dry_run else "success"
        if not dry_run and run_id is not None:
            with session_factory() as session:
                run = session.get(JudgmentImportRun, run_id)
                if run is not None:
                    duration_ms = int(
                        (time.perf_counter() - started_perf) * 1000
                    )
                    finished_at = datetime.now(timezone.utc)
                    run.status = "success"
                    run.scanned_count = int(summary["scanned_count"])
                    run.matched_count = int(summary["matched_count"])
                    run.stored_count = int(summary["stored_count"])
                    run.failed_count = int(summary["failed_count"])
                    run.citation_count = int(summary["citation_count"])
                    run.duration_ms = duration_ms
                    run.finished_at = finished_at
                    session.commit()
                    record_performance(
                        session_factory,
                        process="特別資料匯入",
                        module="judgment.judgment_special_import.import_special_documents",
                        status="success",
                        started_at=started_at,
                        finished_at=finished_at,
                        duration_ms=duration_ms,
                        params={
                            "data_dir": str(root),
                            "categories": selected,
                            "archives": len(archive_paths),
                        },
                        details={
                            "run_id": run_id,
                            "scanned_count": summary["scanned_count"],
                            "stored_count": summary["stored_count"],
                            "failed_count": summary["failed_count"],
                        },
                    )
    finally:
        if engine is not None:
            engine.dispose()
    summary["duration_ms"] = int(
        (time.perf_counter() - started_perf) * 1000
    )
    return summary


def configure_logging(level: str) -> None:
    logging.basicConfig(
        level=getattr(logging, str(level).upper(), logging.INFO),
        format="%(asctime)s %(levelname)s %(name)s: %(message)s",
        stream=sys.stderr,
    )


def parse_args(argv: Optional[Sequence[str]] = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="將大法官解釋與憲法法庭裁判（052/053/054）匯入 PostgreSQL。"
    )
    parser.add_argument("--data-dir", type=Path, default=None)
    parser.add_argument("--law-list", type=Path, default=None)
    parser.add_argument(
        "--categories",
        default=",".join(SPECIAL_CATEGORIES),
        help="要匯入的分類代碼，逗號分隔（預設 052,053,054）。",
    )
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--database-url", default=None)
    parser.add_argument("--log-level", default=None)
    parser.add_argument("--skip-init-db", action="store_true")
    return parser.parse_args(argv)


def main(argv: Optional[Sequence[str]] = None) -> int:
    args = parse_args(argv)
    settings = Settings.from_env().with_overrides(
        database_url=args.database_url,
        judgment_data_dir=args.data_dir,
        judgment_law_list=args.law_list,
        log_level=args.log_level,
    )
    configure_logging(settings.log_level)
    engine = None
    session_factory = None
    if not args.dry_run:
        engine = build_engine(settings.database_url)
        if settings.auto_create_schema and not args.skip_init_db:
            init_db(engine)
        session_factory = build_session_factory(engine)
    try:
        summary = import_special_documents(
            settings=settings,
            data_dir=settings.judgment_data_dir,
            law_list_path=settings.judgment_law_list,
            categories=[
                item.strip()
                for item in str(args.categories or "").split(",")
                if item.strip()
            ],
            dry_run=args.dry_run,
            session_factory=session_factory,
        )
    finally:
        if engine is not None:
            engine.dispose()
    print(json.dumps(summary, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
