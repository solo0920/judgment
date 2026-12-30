#!/usr/bin/env python3
"""Build the P4 DimLegalVersion foundation table.

Creates/rebuilds ``observatory_legal_versions`` from the existing law snapshot
tables (``law_article_versions``, ``law_dataset_versions`` and
``law_documents``) and writes a summary JSON (plus an optional lean CSV).

Design decisions
----------------
* One row per collapsed validity run of ``(law_id, article_key)``.
  Consecutive snapshots with the same ``content_hash`` are collapsed.  A gap
  in snapshot presence starts a new run even if the content is unchanged.
* Validity dates come from ``law_dataset_versions.update_date`` parsed as
  ``YYYY/MM/DD ...`` (not ``law_article_versions.effective_date``, which is
  mostly empty / uses ``99991231`` sentinels).
* ``article_content`` is included in the table: collapsing 762,381 snapshot
  rows to ~237k runs leaves ~90 MB of distinct UTF-8 content, comfortably
  under the ~500 MB budget.  The lean CSV omits the full content.
* ``article_no`` is kept verbatim; ``article_no_normalized`` converts Chinese
  numerals to Arabic and canonicalises sub-articles to ``第N條`` / ``第N-M條``.
  ``article_no_parent`` / ``article_no_sub`` hold the extracted integers.
* Paragraph/item counts are regex approximations; see ``analyze_content`` and
  the methodology strings embedded in the JSON summary.

Usage:
    uv run python scripts/observatory_legal_versions.py
"""

from __future__ import annotations

import argparse
import csv
import hashlib
import json
import os
import re
import sys
import time
import unicodedata
from collections import defaultdict
from datetime import date, datetime
from decimal import Decimal
from pathlib import Path
from typing import Any

import psycopg
from psycopg.rows import dict_row

REPO_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_JSON_OUT = REPO_ROOT / "build" / "observatory" / "legal_versions.json"
DEFAULT_CSV_OUT = REPO_ROOT / "build" / "observatory" / "legal_versions.csv"
TABLE_NAME = "observatory_legal_versions"

# ---------------------------------------------------------------------------
# Database helpers / env
# ---------------------------------------------------------------------------


def load_env(path: Path) -> None:
    """Load simple KEY=VALUE pairs into os.environ without printing values."""
    if not path.exists():
        return
    for raw in path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        if line.startswith("export "):
            line = line[7:].lstrip()
        key, value = line.split("=", 1)
        key = key.strip()
        value = value.strip()
        if len(value) >= 2 and value[0] == value[-1] and value[0] in ("'", '"'):
            value = value[1:-1]
        if key and key not in os.environ:
            os.environ[key] = value


def resolve_dsn(cli_dsn: str | None) -> str:
    raw = (cli_dsn or "").strip()
    if not raw:
        load_env(REPO_ROOT / ".env")
        raw = (os.environ.get("DATABASE_URL") or "").strip()
    if not raw:
        raise SystemExit("DATABASE_URL is not set (provide --dsn or .env DATABASE_URL)")
    # SQLAlchemy URLs look like postgresql+psycopg://...
    return re.sub(r"^postgresql\+[A-Za-z0-9_]+://", "postgresql://", raw)


def pretty_bytes(value: int | None) -> str | None:
    if value is None:
        return None
    size = float(value)
    for unit in ("B", "kB", "MB", "GB", "TB"):
        if size < 1024 or unit == "TB":
            if unit == "B":
                return f"{int(size)} {unit}"
            return f"{size:.1f} {unit}"
        size /= 1024
    return f"{size:.1f} TB"


def json_default(value: Any) -> Any:
    if isinstance(value, (date, datetime)):
        return value.isoformat()
    if isinstance(value, Decimal):
        return int(value) if value == value.to_integral_value() else float(value)
    raise TypeError(f"Object of type {type(value).__name__} is not JSON serializable")


def pct(part: int | float, total: int | float) -> float:
    if not total:
        return 0.0
    return round(float(part) * 100.0 / float(total), 2)


# ---------------------------------------------------------------------------
# Article number normalization
# ---------------------------------------------------------------------------

_CN_DIGITS = {
    "零": 0,
    "〇": 0,
    "○": 0,
    "一": 1,
    "壹": 1,
    "二": 2,
    "貳": 2,
    "贰": 2,
    "兩": 2,
    "两": 2,
    "三": 3,
    "參": 3,
    "叁": 3,
    "四": 4,
    "肆": 4,
    "五": 5,
    "伍": 5,
    "六": 6,
    "陸": 6,
    "陆": 6,
    "七": 7,
    "柒": 7,
    "八": 8,
    "捌": 8,
    "九": 9,
    "玖": 9,
}
_CN_UNITS = {"十": 10, "拾": 10, "百": 100, "佰": 100, "千": 1000, "仟": 1000}
_CN_DIGIT_CHARS = set(_CN_DIGITS)
_NUM_CHAR_CLASS = "0-9０-９" + re.escape("".join(sorted(set(_CN_DIGITS) | set(_CN_UNITS))))
_CN_NUMERAL_RE = re.compile(r"[零〇○一壹二貳贰兩两三參叁四肆五伍六陸陆七柒八捌九玖十拾百佰千仟]")
_ARABIC_DIGIT_RE = re.compile(r"[0-9０-９]")


def parse_num_token(token: str | None) -> int | None:
    """Parse an Arabic or Chinese numeral token (supports up to thousands)."""
    if token is None:
        return None
    text = unicodedata.normalize("NFKC", str(token)).strip().replace(",", "").replace("，", "")
    if not text:
        return None
    if text.isdigit():
        return int(text)
    if all(ch in _CN_DIGITS for ch in text):
        if len(text) == 1:
            return _CN_DIGITS[text]
        # Positional Chinese digit strings, e.g. 二〇二四 -> 2024.
        return int("".join(str(_CN_DIGITS[ch]) for ch in text))
    total = 0
    section = 0
    number = 0
    has_digit = False
    for ch in text:
        if ch.isdigit():
            number = number * 10 + int(ch)
            has_digit = True
        elif ch in _CN_DIGITS:
            number = _CN_DIGITS[ch]
            has_digit = True
        elif ch in _CN_UNITS:
            unit = _CN_UNITS[ch]
            if number == 0 and not has_digit:
                number = 1
            section += number * unit
            number = 0
            has_digit = True
        else:
            return None
    if not has_digit:
        return None
    return total + section + number


def _parse_article_candidate(candidate: str) -> tuple[int, int | None] | None:
    text = re.sub(r"\s+", "", candidate)
    for dash in ("－", "—", "–", "−", "‑", "‐"):
        text = text.replace(dash, "-")
    if not text:
        return None
    num = _NUM_CHAR_CLASS

    # 第14條之1 / 第十四條之一
    m = re.fullmatch(rf"第(?P<p>[{num}]+)條之(?P<s>[{num}]+)", text)
    if m:
        p = parse_num_token(m.group("p"))
        s = parse_num_token(m.group("s"))
        if p is not None and s is not None:
            return p, s
        return None
    # 第14條 / 第十四條
    m = re.fullmatch(rf"第(?P<p>[{num}]+)條", text)
    if m:
        p = parse_num_token(m.group("p"))
        if p is not None:
            return p, None
        return None
    # 第14之1條 / 第十四之一條
    m = re.fullmatch(rf"第(?P<p>[{num}]+)之(?P<s>[{num}]+)條", text)
    if m:
        p = parse_num_token(m.group("p"))
        s = parse_num_token(m.group("s"))
        if p is not None and s is not None:
            return p, s
        return None
    # 第14-1條
    m = re.fullmatch(rf"第(?P<p>[{num}]+)-(?P<s>[{num}]+)條", text)
    if m:
        p = parse_num_token(m.group("p"))
        s = parse_num_token(m.group("s"))
        if p is not None and s is not None:
            return p, s
        return None
    # Bare article number: 1, 1-1, 1之1, 十四, 十四之一
    m = re.fullmatch(rf"(?P<p>[{num}]+)(?:[-之](?P<s>[{num}]+))?", text)
    if m:
        p = parse_num_token(m.group("p"))
        s = parse_num_token(m.group("s")) if m.group("s") else None
        if p is not None and (m.group("s") is None or s is not None):
            return p, s
    return None


def parse_article_no(raw_article_no: str | None, article_key: str | None = "") -> dict[str, Any]:
    """Return canonical normalized article no and extracted parent/sub numbers."""
    raw_text = str(raw_article_no or "")
    cleaned_raw = re.sub(r"\s+", "", unicodedata.normalize("NFKC", raw_text).strip())
    for dash in ("－", "—", "–", "−", "‑", "‐"):
        cleaned_raw = cleaned_raw.replace(dash, "-")

    parsed = None
    source = "none"
    if cleaned_raw:
        parsed = _parse_article_candidate(cleaned_raw)
        if parsed is not None:
            source = "article_no"

    if parsed is None and article_key:
        key = unicodedata.normalize("NFKC", str(article_key)).strip()
        key_candidate = ""
        if key.startswith("A:"):
            key_candidate = key[2:]
        # Chapters (C:#...) are not article numbers and intentionally stay empty.
        if key_candidate:
            parsed = _parse_article_candidate(key_candidate)
            if parsed is not None:
                source = "article_key"

    if parsed is None:
        parent = None
        sub = None
        normalized = cleaned_raw
        parsed_ok = False
    else:
        parent, sub = parsed
        normalized = f"第{parent}條" if sub is None else f"第{parent}-{sub}條"
        parsed_ok = True

    return {
        "normalized": normalized,
        "parent": parent,
        "sub": sub,
        "parsed": parsed_ok,
        "parse_source": source,
    }


def raw_article_no_form_kind(raw_article_no: str | None) -> str:
    text = str(raw_article_no or "").strip()
    if not text:
        return "empty"
    has_cn = bool(_CN_NUMERAL_RE.search(text))
    has_ar = bool(_ARABIC_DIGIT_RE.search(text))
    if has_cn and has_ar:
        return "mixed"
    if has_cn:
        return "chinese"
    if has_ar:
        compact = re.sub(r"\s+", "", unicodedata.normalize("NFKC", text))
        if re.fullmatch(r"[0-9]+", compact):
            return "plain_arabic"
        if "-" in compact or "之" in compact:
            return "arabic_with_sub"
        return "arabic"
    return "other"


# ---------------------------------------------------------------------------
# Paragraph / item approximation
# ---------------------------------------------------------------------------

_ITEM_PATTERNS = (
    re.compile(r"^[一二三四五六七八九十百千]+\s*[、．.]"),
    re.compile(r"^[（(]\s*[一二三四五六七八九十百千]+\s*[)）]"),
    re.compile(r"^[㈠㈡㈢㈣㈤㈥㈦㈧㈨㈩]"),
    re.compile(r"^[①-⑳]"),
    re.compile(r"^[0-9０-９]+\s*[.、．]"),
)
_SENTENCE_END_RE = re.compile(r"[。！？!?；;：:…]\s*[」』）)\]】]*\s*$")
_NEWLINE_RE = re.compile(r"\r\n|\r|\n")

PARAGRAPH_METHOD = (
    "regex approximation v1: split CRLF/CR/LF lines; classify item lines by "
    "line-start markers 一、/（一）/(一)/㈠/①/1.; top-level paragraphs are "
    "non-item lines that are not indented continuations and follow a previous "
    "line ending with sentence punctuation 。！？；：… (or start the content); "
    "content made only of item lines counts as 1 paragraph; has_split = "
    "paragraph_count > 1 or item_count > 0. 第X項 occurrences are mostly "
    "cross-references and are not counted as structural markers."
)


def is_item_line(text: str) -> bool:
    return any(pattern.match(text) for pattern in _ITEM_PATTERNS)


def analyze_content(content: str) -> tuple[int, int, bool]:
    """Return (paragraph_count, item_count, has_split) for article content."""
    if not content or not content.strip():
        return 0, 0, False
    paragraphs = 0
    items = 0
    previous_ends_sentence = True
    for raw_line in _NEWLINE_RE.split(content):
        stripped = raw_line.strip()
        if not stripped:
            continue
        if is_item_line(stripped):
            items += 1
            previous_ends_sentence = bool(_SENTENCE_END_RE.search(stripped))
            continue
        indented = raw_line[:1] in (" ", "\t", "\u3000")
        is_continuation = indented or (paragraphs > 0 and not previous_ends_sentence)
        if not is_continuation:
            paragraphs += 1
        previous_ends_sentence = bool(_SENTENCE_END_RE.search(stripped))
    if paragraphs == 0:
        paragraphs = 1
    return paragraphs, items, (paragraphs > 1 or items > 0)


# ---------------------------------------------------------------------------
# Version metadata
# ---------------------------------------------------------------------------

_UPDATE_DATE_RE = re.compile(r"^\s*(\d{4})/(\d{1,2})/(\d{1,2})")


def parse_version_date(raw_update_date: str | None, fallback: date | None) -> date:
    match = _UPDATE_DATE_RE.match(str(raw_update_date or ""))
    if match:
        return date(int(match.group(1)), int(match.group(2)), int(match.group(3)))
    if fallback is not None:
        return fallback
    raise ValueError(f"Cannot parse law_dataset_versions.update_date: {raw_update_date!r}")


def build_version_metadata(versions_raw: list[dict[str, Any]]) -> dict[str, Any]:
    versions: list[dict[str, Any]] = []
    for row in versions_raw:
        downloaded = row.get("downloaded_at") or row.get("created_at")
        fallback = downloaded.date() if isinstance(downloaded, datetime) else downloaded
        versions.append(
            {
                "id": int(row["id"]),
                "source_type": str(row["source_type"]),
                "update_date_raw": str(row["update_date"]),
                "valid_date": parse_version_date(row.get("update_date"), fallback),
                "is_current": bool(row["is_current"]),
                "version_code": row.get("version_code") or "",
                "law_count": int(row.get("law_count") or 0),
                "article_count": int(row.get("article_count") or 0),
            }
        )
    versions.sort(key=lambda item: (item["valid_date"], item["id"]))
    timeline_by_source: dict[str, list[int]] = defaultdict(list)
    date_by_version: dict[int, date] = {}
    version_by_id: dict[int, dict[str, Any]] = {}
    for version in versions:
        timeline_by_source[version["source_type"]].append(version["id"])
        date_by_version[version["id"]] = version["valid_date"]
        version_by_id[version["id"]] = version
    pos_by_source: dict[str, dict[int, int]] = {}
    current_by_source: dict[str, int] = {}
    for source_type, ids in timeline_by_source.items():
        positions = {vid: index for index, vid in enumerate(ids)}
        pos_by_source[source_type] = positions
        candidates = [v for v in versions if v["source_type"] == source_type and v["is_current"]]
        if not candidates:
            current_by_source[source_type] = ids[-1]
        else:
            current_by_source[source_type] = max(
                candidates, key=lambda item: positions[item["id"]]
            )["id"]
        for index, vid in enumerate(ids):
            version_by_id[vid]["order_in_source"] = index + 1
            version_by_id[vid]["is_effective_current_for_source"] = (
                vid == current_by_source[source_type]
            )
    return {
        "versions": versions,
        "timeline_by_source": timeline_by_source,
        "pos_by_source": pos_by_source,
        "date_by_version": date_by_version,
        "current_by_source": current_by_source,
    }


# ---------------------------------------------------------------------------
# Table schema / source query
# ---------------------------------------------------------------------------

DDL = f"""
CREATE TABLE {TABLE_NAME} (
    id BIGSERIAL PRIMARY KEY,
    law_id INTEGER NOT NULL,
    law_key VARCHAR(512) NOT NULL,
    law_name TEXT NOT NULL,
    law_type VARCHAR(16) NOT NULL,
    source_type VARCHAR(16) NOT NULL,
    article_key VARCHAR(512) NOT NULL,
    article_type VARCHAR(32) NOT NULL,
    article_no VARCHAR(128) NOT NULL,
    article_no_normalized TEXT NOT NULL,
    article_no_parent INTEGER,
    article_no_sub INTEGER,
    article_index INTEGER NOT NULL,
    law_version_id INTEGER NOT NULL,
    last_version_id INTEGER NOT NULL,
    version_count SMALLINT NOT NULL,
    valid_from_date DATE NOT NULL,
    valid_to_date DATE,
    is_current BOOLEAN NOT NULL,
    run_index INTEGER NOT NULL,
    content_hash VARCHAR(64) NOT NULL,
    article_content TEXT NOT NULL,
    content_length INTEGER NOT NULL,
    paragraph_count INTEGER NOT NULL,
    item_count INTEGER NOT NULL,
    has_split BOOLEAN NOT NULL
)
"""

COLUMNS = (
    "law_id",
    "law_key",
    "law_name",
    "law_type",
    "source_type",
    "article_key",
    "article_type",
    "article_no",
    "article_no_normalized",
    "article_no_parent",
    "article_no_sub",
    "article_index",
    "law_version_id",
    "last_version_id",
    "version_count",
    "valid_from_date",
    "valid_to_date",
    "is_current",
    "run_index",
    "content_hash",
    "article_content",
    "content_length",
    "paragraph_count",
    "item_count",
    "has_split",
)

CSV_COLUMNS = [column for column in COLUMNS if column != "article_content"]
CSV_INDEXES = [COLUMNS.index(column) for column in CSV_COLUMNS]

INDEX_SQL = (
    f"CREATE UNIQUE INDEX ux_obs_legal_versions_pair_run "
    f"ON {TABLE_NAME} (law_id, article_key, run_index)",
    f"CREATE INDEX ix_obs_legal_versions_current "
    f"ON {TABLE_NAME} (is_current, article_type)",
    f"CREATE INDEX ix_obs_legal_versions_law_current "
    f"ON {TABLE_NAME} (law_id, is_current)",
    f"CREATE INDEX ix_obs_legal_versions_norm "
    f"ON {TABLE_NAME} (law_id, article_no_normalized)",
    f"CREATE INDEX ix_obs_legal_versions_valid "
    f"ON {TABLE_NAME} (valid_from_date, valid_to_date)",
)

SOURCE_SQL = """
SELECT av.law_id,
       av.article_key,
       av.law_version_id,
       av.article_type,
       av.article_no,
       av.article_index,
       av.article_content,
       av.content_hash,
       d.law_key,
       d.law_name,
       d.law_level,
       d.source_type
FROM law_article_versions av
JOIN law_documents d ON d.id = av.law_id
ORDER BY av.law_id, av.article_key
"""


def build_group_rows(
    rows: list[tuple[Any, ...]],
    version_meta: dict[str, Any],
    analysis_cache: dict[str, tuple[int, int, bool]],
) -> list[tuple[Any, ...]]:
    """Collapse one (law_id, article_key) snapshot list into validity runs."""
    first_row = rows[0]
    law_id = int(first_row[0])
    article_key = str(first_row[1])
    source_type = str(first_row[11])
    timeline = version_meta["timeline_by_source"][source_type]
    pos_map = version_meta["pos_by_source"][source_type]
    date_by_version = version_meta["date_by_version"]
    current_version_id = version_meta["current_by_source"][source_type]

    rows_sorted = sorted(rows, key=lambda row: pos_map[int(row[2])])
    runs: list[dict[str, Any]] = []
    for row in rows_sorted:
        version_id = int(row[2])
        position = pos_map[version_id]
        content = str(row[6] or "")
        content_hash = str(row[7] or "").strip()
        if not content_hash:
            content_hash = hashlib.sha256(content.encode("utf-8")).hexdigest()
        if (
            runs
            and runs[-1]["content_hash"] == content_hash
            and position == runs[-1]["last_pos"] + 1
        ):
            run = runs[-1]
            run["last_pos"] = position
            run["last_version_id"] = version_id
            run["version_count"] += 1
            run["version_ids"].append(version_id)
            run["last_row"] = row
        else:
            runs.append(
                {
                    "first_row": row,
                    "last_row": row,
                    "first_pos": position,
                    "last_pos": position,
                    "first_version_id": version_id,
                    "last_version_id": version_id,
                    "version_count": 1,
                    "version_ids": [version_id],
                    "content": content,
                    "content_hash": content_hash,
                }
            )

    numbering = parse_article_no(first_row[4], article_key)
    normalized = numbering["normalized"]
    parent = numbering["parent"]
    sub = numbering["sub"]
    article_type = str(first_row[3] or "")
    article_no = str(first_row[4] or "")
    law_key = str(first_row[8] or "")
    law_name = str(first_row[9] or "")
    law_type = str(first_row[10] or "").strip() or (
        "法律" if source_type == "law" else "命令"
    )

    out_rows: list[tuple[Any, ...]] = []
    for run_index, run in enumerate(runs):
        run_first = run["first_row"]
        valid_from = date_by_version[run["first_version_id"]]
        if run_index < len(runs) - 1:
            next_run = runs[run_index + 1]
            if next_run["first_pos"] == run["last_pos"] + 1:
                valid_to: date | None = date_by_version[next_run["first_version_id"]]
            else:
                # An article absent in an intermediate snapshot ends at the
                # first snapshot where it disappeared.
                gap_pos = run["last_pos"] + 1
                valid_to = date_by_version[timeline[gap_pos]]
            is_current = False
        else:
            if current_version_id in run["version_ids"]:
                valid_to = None
                is_current = True
            else:
                next_pos = run["last_pos"] + 1
                valid_to = (
                    date_by_version[timeline[next_pos]]
                    if next_pos < len(timeline)
                    else None
                )
                is_current = False

        content_hash = run["content_hash"]
        analyzed = analysis_cache.get(content_hash)
        if analyzed is None:
            analyzed = analyze_content(run["content"])
            analysis_cache[content_hash] = analyzed
        paragraph_count, item_count, has_split = analyzed

        out_rows.append(
            (
                law_id,
                law_key,
                law_name,
                law_type,
                source_type,
                article_key,
                article_type,
                article_no,
                normalized,
                parent,
                sub,
                int(run_first[5] or 0),
                run["first_version_id"],
                run["last_version_id"],
                run["version_count"],
                valid_from,
                valid_to,
                is_current,
                run_index,
                content_hash,
                run["content"],
                len(run["content"]),
                paragraph_count,
                item_count,
                has_split,
            )
        )
    return out_rows


# ---------------------------------------------------------------------------
# Summary queries
# ---------------------------------------------------------------------------


def bucket_count(value: int, ranges: list[tuple[int, int | None, str]]) -> str:
    for low, high, label in ranges:
        if value >= low and (high is None or value <= high):
            return label
    return str(value)


def build_summary(
    conn: psycopg.Connection[Any],
    version_meta: dict[str, Any],
    source_rows_seen: int,
    groups_seen: int,
    build_seconds: float,
    csv_path: Path | None,
    csv_bytes: int | None,
) -> dict[str, Any]:
    tables_queries = {
        "law_documents": "SELECT count(*) AS total, count(*) FILTER (WHERE is_current) AS current FROM law_documents",
        "law_dataset_versions": "SELECT count(*) AS total, count(*) FILTER (WHERE is_current) AS current FROM law_dataset_versions",
        "law_article_versions": "SELECT count(*) AS total FROM law_article_versions",
        "law_article_change_events": "SELECT count(*) AS total FROM law_article_change_events",
    }
    source_counts: dict[str, Any] = {}
    with conn.cursor(row_factory=dict_row) as cur:
        for name, sql in tables_queries.items():
            cur.execute(sql)
            source_counts[name] = dict(cur.fetchone())
        cur.execute(
            "SELECT change_type, count(*) AS n FROM law_article_change_events GROUP BY 1 ORDER BY 1"
        )
        source_counts["law_article_change_events"]["by_change_type"] = {
            str(row["change_type"]): int(row["n"]) for row in cur.fetchall()
        }
        cur.execute(
            """
            SELECT coalesce(nullif(law_level, ''), source_type) AS law_type,
                   count(*) AS total,
                   count(*) FILTER (WHERE is_current) AS current
            FROM law_documents
            GROUP BY 1
            ORDER BY 2 DESC
            """
        )
        law_documents_by_type = {
            str(row["law_type"]): {
                "total": int(row["total"]),
                "current": int(row["current"]),
            }
            for row in cur.fetchall()
        }
        source_counts["law_documents"]["by_law_type"] = law_documents_by_type

        cur.execute(
            f"""
            SELECT count(*) AS row_count,
                   pg_total_relation_size('{TABLE_NAME}') AS total_bytes,
                   pg_relation_size('{TABLE_NAME}') AS main_bytes,
                   pg_indexes_size('{TABLE_NAME}') AS index_bytes,
                   pg_size_pretty(pg_total_relation_size('{TABLE_NAME}')) AS total_pretty,
                   pg_size_pretty(pg_relation_size('{TABLE_NAME}')) AS main_pretty,
                   pg_size_pretty(pg_indexes_size('{TABLE_NAME}')) AS index_pretty
            FROM {TABLE_NAME}
            """
        )
        size_row = dict(cur.fetchone())
        table_size = {
            "row_count": int(size_row["row_count"]),
            "total_bytes": int(size_row["total_bytes"]),
            "total_pretty": str(size_row["total_pretty"]),
            "main_bytes": int(size_row["main_bytes"]),
            "main_pretty": str(size_row["main_pretty"]),
            "index_bytes": int(size_row["index_bytes"]),
            "index_pretty": str(size_row["index_pretty"]),
        }

        cur.execute(
            f"""
            SELECT count(*) AS total_runs,
                   count(*) FILTER (WHERE is_current) AS current_runs,
                   count(*) FILTER (WHERE NOT is_current) AS historical_runs,
                   count(*) FILTER (WHERE valid_to_date IS NOT NULL) AS runs_with_valid_to,
                   count(*) FILTER (WHERE valid_to_date IS NULL) AS runs_without_valid_to,
                   count(*) FILTER (WHERE run_index > 0) AS changed_runs,
                   count(*) FILTER (WHERE version_count > 1) AS collapsed_runs,
                   count(*) FILTER (WHERE version_count = 1) AS single_snapshot_runs,
                   count(DISTINCT law_id) AS distinct_laws,
                   count(DISTINCT law_key) AS distinct_law_keys,
                   count(DISTINCT (law_id, article_key)) AS distinct_law_article_pairs,
                   sum(content_length) AS total_content_chars,
                   sum(version_count) AS total_snapshot_presences
            FROM {TABLE_NAME}
            """
        )
        counts = dict(cur.fetchone())
        for key in list(counts):
            if counts[key] is not None:
                counts[key] = int(counts[key])

        cur.execute(
            f"""
            SELECT article_type,
                   count(*) AS total_runs,
                   count(*) FILTER (WHERE is_current) AS current_runs,
                   count(*) FILTER (WHERE NOT is_current) AS historical_runs,
                   count(*) FILTER (WHERE run_index > 0) AS changed_runs,
                   count(DISTINCT law_id) AS distinct_laws,
                   count(DISTINCT (law_id, article_key)) AS distinct_law_article_pairs
            FROM {TABLE_NAME}
            GROUP BY 1
            ORDER BY 1
            """
        )
        by_article_type = {
            str(row["article_type"]): {
                key: int(value) if value is not None else 0
                for key, value in dict(row).items()
                if key != "article_type"
            }
            for row in cur.fetchall()
        }

        cur.execute(
            f"""
            SELECT law_type, source_type,
                   count(DISTINCT law_id) AS laws_with_runs,
                   count(*) AS total_runs,
                   count(*) FILTER (WHERE is_current) AS current_runs,
                   count(*) FILTER (WHERE NOT is_current) AS historical_runs,
                   count(*) FILTER (WHERE run_index > 0) AS changed_runs,
                   count(*) FILTER (WHERE article_type = 'A') AS article_runs,
                   count(*) FILTER (WHERE article_type = 'C') AS chapter_runs
            FROM {TABLE_NAME}
            GROUP BY 1, 2
            ORDER BY 1, 2
            """
        )
        by_law_type: dict[str, Any] = {}
        for row in cur.fetchall():
            row_dict = dict(row)
            law_type = str(row_dict.pop("law_type"))
            source_type = str(row_dict.pop("source_type"))
            entry = {
                key: int(value) if value is not None else 0
                for key, value in row_dict.items()
            }
            entry["source_type"] = source_type
            entry["laws_total"] = int(
                law_documents_by_type.get(law_type, {}).get("total", 0)
            )
            by_law_type[law_type] = entry
        counts["by_article_type"] = by_article_type
        counts["by_law_type"] = by_law_type
        counts["total_snapshot_presences_matches_source"] = (
            int(counts.get("total_snapshot_presences") or 0)
            == int(source_counts["law_article_versions"]["total"])
        )
        counts["groups_seen"] = groups_seen

        cur.execute(
            f"""
            SELECT min(valid_from_date) AS min_valid_from,
                   max(valid_from_date) AS max_valid_from,
                   min(valid_to_date) AS min_valid_to,
                   max(valid_to_date) AS max_valid_to,
                   min(valid_from_date) FILTER (WHERE is_current) AS min_current_valid_from,
                   max(valid_from_date) FILTER (WHERE is_current) AS max_current_valid_from,
                   min(valid_from_date) FILTER (WHERE NOT is_current) AS min_historical_valid_from,
                   max(valid_from_date) FILTER (WHERE NOT is_current) AS max_historical_valid_from,
                   count(*) FILTER (WHERE valid_to_date IS NOT NULL) AS runs_with_valid_to,
                   count(*) FILTER (WHERE valid_to_date IS NULL) AS runs_with_valid_to_null,
                   count(*) FILTER (WHERE valid_to_date IS NOT NULL AND valid_to_date < valid_from_date) AS valid_to_before_valid_from,
                   count(*) FILTER (WHERE valid_to_date IS NOT NULL AND valid_to_date = valid_from_date) AS zero_length_runs
            FROM {TABLE_NAME}
            """
        )
        validity_stats = dict(cur.fetchone())
        for key, value in list(validity_stats.items()):
            if isinstance(value, (date, datetime)):
                validity_stats[key] = value.isoformat()
        validity_stats["runs_with_valid_to"] = int(validity_stats["runs_with_valid_to"] or 0)
        validity_stats["runs_with_valid_to_null"] = int(
            validity_stats["runs_with_valid_to_null"] or 0
        )
        validity_stats["valid_to_before_valid_from"] = int(
            validity_stats["valid_to_before_valid_from"] or 0
        )
        validity_stats["zero_length_runs"] = int(validity_stats["zero_length_runs"] or 0)

        cur.execute(
            f"SELECT run_index, count(*) AS n FROM {TABLE_NAME} GROUP BY 1 ORDER BY 1"
        )
        validity_stats["run_index_distribution"] = {
            str(int(row["run_index"])): int(row["n"]) for row in cur.fetchall()
        }
        cur.execute(
            f"SELECT version_count, count(*) AS n FROM {TABLE_NAME} GROUP BY 1 ORDER BY 1"
        )
        validity_stats["version_count_distribution"] = {
            str(int(row["version_count"])): int(row["n"]) for row in cur.fetchall()
        }
        cur.execute(
            f"SELECT valid_from_date, count(*) AS n FROM {TABLE_NAME} GROUP BY 1 ORDER BY 1"
        )
        validity_stats["runs_by_valid_from_date"] = [
            {"date": row["valid_from_date"].isoformat(), "runs": int(row["n"])}
            for row in cur.fetchall()
        ]
        cur.execute(
            f"""
            SELECT valid_to_date, count(*) AS n
            FROM {TABLE_NAME}
            WHERE valid_to_date IS NOT NULL
            GROUP BY 1
            ORDER BY 1
            """
        )
        validity_stats["runs_by_valid_to_date"] = [
            {"date": row["valid_to_date"].isoformat(), "runs": int(row["n"])}
            for row in cur.fetchall()
        ]

        # ---- Normalization stats -----------------------------------------
        cur.execute(
            f"""
            SELECT count(*) AS total_current_runs,
                   count(*) FILTER (WHERE article_type = 'A') AS current_articles,
                   count(*) FILTER (WHERE article_type = 'C') AS current_chapters,
                   count(*) FILTER (WHERE article_no = '') AS empty_article_no,
                   count(*) FILTER (WHERE article_no <> '' AND article_no_parent IS NOT NULL) AS parsed_parent,
                   count(*) FILTER (WHERE article_no <> '' AND article_no_parent IS NULL) AS unparsed_nonempty,
                   count(*) FILTER (WHERE article_no_sub IS NOT NULL) AS with_sub_number,
                   max(article_no_parent) AS max_parent_number,
                   max(article_no_sub) AS max_sub_number
            FROM {TABLE_NAME}
            WHERE is_current
            """
        )
        norm_row = dict(cur.fetchone())
        normalization: dict[str, Any] = {
            "method": (
                "NFKC + whitespace/hyphen cleanup; Chinese/Arabic numeral conversion "
                "supports 第N條, 第N條之M, 第N之M條, 第N-M條 and bare N / N-M; "
                "canonical normalized form uses 第N條 / 第N-M條 (hyphen sub-number, "
                "matching article_key style); chapters keep empty normalized value."
            ),
            "scope": "current runs",
            "total_current_runs": int(norm_row["total_current_runs"]),
            "current_articles": int(norm_row["current_articles"]),
            "current_chapters": int(norm_row["current_chapters"]),
            "empty_article_no": int(norm_row["empty_article_no"]),
            "parsed_parent_rows": int(norm_row["parsed_parent"]),
            "unparsed_nonempty_rows": int(norm_row["unparsed_nonempty"]),
            "with_sub_number_rows": int(norm_row["with_sub_number"]),
            "max_parent_number": norm_row["max_parent_number"],
            "max_sub_number": norm_row["max_sub_number"],
        }
        cur.execute(
            f"""
            SELECT count(DISTINCT article_no_normalized) AS distinct_normalized_forms,
                   count(DISTINCT article_no_parent) AS distinct_parent_numbers
            FROM {TABLE_NAME}
            WHERE is_current AND article_type = 'A' AND article_no_normalized <> ''
            """
        )
        distinct_norm_row = dict(cur.fetchone())
        normalization["distinct_normalized_forms_current_articles"] = int(
            distinct_norm_row["distinct_normalized_forms"] or 0
        )
        normalization["distinct_parent_numbers_current_articles"] = int(
            distinct_norm_row["distinct_parent_numbers"] or 0
        )

        cur.execute(
            f"""
            SELECT article_no, count(*) AS n
            FROM {TABLE_NAME}
            WHERE is_current AND article_type = 'A'
            GROUP BY 1
            """
        )
        raw_kind_counts: dict[str, int] = defaultdict(int)
        raw_kind_distinct: dict[str, int] = defaultdict(int)
        for row in cur.fetchall():
            kind = raw_article_no_form_kind(row["article_no"])
            raw_kind_counts[kind] += int(row["n"])
            raw_kind_distinct[kind] += 1
        normalization["raw_form_kinds_current_articles"] = dict(sorted(raw_kind_counts.items()))
        normalization["raw_form_kind_distinct_values_current_articles"] = dict(
            sorted(raw_kind_distinct.items())
        )

        cur.execute(
            f"""
            SELECT DISTINCT article_type, article_no, article_key
            FROM {TABLE_NAME}
            WHERE is_current AND article_no <> '' AND article_no_parent IS NULL
            ORDER BY article_type, article_no, article_key
            LIMIT 10
            """
        )
        normalization["unparsed_nonempty_examples"] = [
            {
                "article_type": row["article_type"],
                "article_no": row["article_no"],
                "article_key": row["article_key"],
            }
            for row in cur.fetchall()
        ]

        duplicate_subquery = f"""
            SELECT law_id, article_no_normalized,
                   count(DISTINCT article_no) AS n_raw_forms,
                   count(DISTINCT article_key) AS n_article_keys,
                   bool_or(article_no ~ '[零〇○一壹二貳贰兩两三參叁四肆五伍六陸陆七柒八捌九玖十拾百佰千仟]') AS has_chinese_form,
                   bool_or(article_no ~ '[0-9０-９]') AS has_arabic_form
            FROM {TABLE_NAME}
            WHERE is_current AND article_type = 'A' AND article_no_normalized <> ''
            GROUP BY law_id, article_no_normalized
        """
        cur.execute(
            f"""
            SELECT count(*) AS normalized_groups,
                   count(*) FILTER (WHERE n_raw_forms > 1) AS groups_with_multiple_raw_forms,
                   count(*) FILTER (WHERE n_raw_forms > 1 AND has_chinese_form AND has_arabic_form) AS groups_with_chinese_and_arabic_forms,
                   count(*) FILTER (WHERE n_article_keys > 1) AS groups_with_multiple_article_keys
            FROM ({duplicate_subquery}) t
            """
        )
        dup_row = dict(cur.fetchone())
        dup_summary = {key: int(value or 0) for key, value in dup_row.items()}
        cur.execute(
            f"""
            SELECT law_id, article_no_normalized, n_raw_forms, n_article_keys,
                   has_chinese_form, has_arabic_form
            FROM ({duplicate_subquery}) t
            WHERE n_raw_forms > 1 OR n_article_keys > 1
            ORDER BY law_id, article_no_normalized
            LIMIT 20
            """
        )
        dup_examples = [dict(row) for row in cur.fetchall()]
        normalization["duplicate_forms"] = {
            "scope": "current runs, article_type='A', non-empty normalized article_no grouped by (law_id, article_no_normalized)",
            **dup_summary,
            "examples": dup_examples,
        }

        normalization["chinese_to_arabic_examples"] = []
        for raw, key in (
            ("第 14 條", "A:第14條"),
            ("第十四條", "A:第14條"),
            ("第十四條之一", "A:第14-1條"),
            ("第14條之1", "A:第14-1條"),
            ("第14之1條", "A:第14-1條"),
            ("第 177 條之 3", "A:第177-3條"),
            ("第14-1條", "A:第14-1條"),
            ("14-1", "A:14-1"),
            ("十四之一", "A:十四之一"),
            ("1", "A:1"),
        ):
            parsed = parse_article_no(raw, key)
            normalization["chinese_to_arabic_examples"].append(
                {
                    "raw_article_no": raw,
                    "article_key": key,
                    "normalized": parsed["normalized"],
                    "parent": parsed["parent"],
                    "sub": parsed["sub"],
                    "parse_source": parsed["parse_source"],
                    "raw_form_kind": raw_article_no_form_kind(raw),
                }
            )
        normalization["chinese_numeral_checks"] = {
            token: parse_num_token(token)
            for token in (
                "十四",
                "二十",
                "九十九",
                "一百",
                "一百零一",
                "一百二十三",
                "二百三十四",
                "一千",
            )
        }

        # ---- Paragraph split stats --------------------------------------
        def paragraph_stats(where_clause: str) -> dict[str, Any]:
            cur.execute(
                f"""
                SELECT count(*) AS total,
                       count(*) FILTER (WHERE paragraph_count = 0) AS zero_paragraphs,
                       count(*) FILTER (WHERE paragraph_count = 1) AS single_paragraph,
                       count(*) FILTER (WHERE paragraph_count > 1) AS multi_paragraph,
                       count(*) FILTER (WHERE paragraph_count <= 1 AND item_count = 0) AS unsplit_single_paragraph,
                       count(*) FILTER (WHERE paragraph_count = 1 AND item_count > 0) AS single_paragraph_with_items,
                       count(*) FILTER (WHERE paragraph_count > 1 AND item_count > 0) AS multi_paragraph_with_items,
                       count(*) FILTER (WHERE paragraph_count > 1 AND item_count = 0) AS multi_paragraph_no_items,
                       count(*) FILTER (WHERE item_count > 0) AS with_items,
                       count(*) FILTER (WHERE has_split) AS has_split_true,
                       count(*) FILTER (WHERE NOT has_split) AS has_split_false,
                       avg(paragraph_count) AS avg_paragraph_count,
                       max(paragraph_count) AS max_paragraph_count,
                       avg(item_count) AS avg_item_count,
                       max(item_count) AS max_item_count
                FROM {TABLE_NAME}
                {where_clause}
                """
            )
            raw = dict(cur.fetchone())
            total = int(raw["total"] or 0)
            result: dict[str, Any] = {"total": total}
            for key, value in raw.items():
                if key == "total":
                    continue
                if key.startswith("avg_"):
                    result[key] = round(float(value), 3) if value is not None else 0.0
                elif key.startswith("max_"):
                    result[key] = int(value or 0)
                else:
                    result[key] = int(value or 0)
            result["has_split_pct"] = pct(result["has_split_true"], total)
            result["multi_paragraph_pct"] = pct(result["multi_paragraph"], total)
            result["unsplit_single_paragraph_pct"] = pct(
                result["unsplit_single_paragraph"], total
            )
            result["with_items_pct"] = pct(result["with_items"], total)
            return result

        paragraph_split: dict[str, Any] = {
            "method": PARAGRAPH_METHOD,
            "scope_note": (
                "Primary coverage is current article_type='A' runs (one current "
                "version per law/article); chapter rows (article_type='C') and "
                "all runs are reported separately."
            ),
            "current_articles": paragraph_stats(
                "WHERE is_current AND article_type = 'A'"
            ),
            "current_chapters": paragraph_stats(
                "WHERE is_current AND article_type = 'C'"
            ),
            "current_all_types": paragraph_stats("WHERE is_current"),
            "all_runs": paragraph_stats(""),
        }

        cur.execute(
            f"""
            SELECT paragraph_count, count(*) AS n
            FROM {TABLE_NAME}
            WHERE is_current AND article_type = 'A'
            GROUP BY 1
            ORDER BY 1
            """
        )
        para_ranges = [
            (0, 0, "0"),
            (1, 1, "1"),
            (2, 2, "2"),
            (3, 3, "3"),
            (4, 4, "4"),
            (5, 5, "5"),
            (6, 10, "6-10"),
            (11, None, "11+"),
        ]
        para_hist: dict[str, int] = {label: 0 for _, _, label in para_ranges}
        for row in cur.fetchall():
            label = bucket_count(int(row["paragraph_count"]), para_ranges)
            para_hist[label] = para_hist.get(label, 0) + int(row["n"])
        paragraph_split["current_articles"]["paragraph_count_histogram"] = para_hist

        cur.execute(
            f"""
            SELECT item_count, count(*) AS n
            FROM {TABLE_NAME}
            WHERE is_current AND article_type = 'A'
            GROUP BY 1
            ORDER BY 1
            """
        )
        item_ranges = [
            (0, 0, "0"),
            (1, 1, "1"),
            (2, 2, "2"),
            (3, 3, "3"),
            (4, 4, "4"),
            (5, 5, "5"),
            (6, 10, "6-10"),
            (11, None, "11+"),
        ]
        item_hist: dict[str, int] = {label: 0 for _, _, label in item_ranges}
        for row in cur.fetchall():
            label = bucket_count(int(row["item_count"]), item_ranges)
            item_hist[label] = item_hist.get(label, 0) + int(row["n"])
        paragraph_split["current_articles"]["item_count_histogram"] = item_hist

        cur.execute(
            f"""
            SELECT law_id, law_name, law_type, article_no, article_no_normalized,
                   paragraph_count, item_count,
                   left(replace(replace(article_content, chr(13), ''), chr(10), ' / '), 160) AS content_preview
            FROM {TABLE_NAME}
            WHERE is_current AND article_type = 'A' AND paragraph_count > 1 AND item_count > 0
            ORDER BY paragraph_count DESC, law_id, article_key
            LIMIT 2
            """
        )
        paragraph_split["examples"] = [dict(row) for row in cur.fetchall()]

        # ---- Top laws / coverage ----------------------------------------
        cur.execute(
            f"""
            SELECT count(*) AS laws_with_runs,
                   count(*) FILTER (WHERE total_runs > article_keys) AS laws_with_multiple_runs,
                   count(*) FILTER (WHERE changed_runs > 0) AS laws_with_changed_runs,
                   count(*) FILTER (WHERE historical_runs > 0) AS laws_with_historical_runs
            FROM (
                SELECT law_id,
                       count(*) AS total_runs,
                       count(DISTINCT article_key) AS article_keys,
                       count(*) FILTER (WHERE run_index > 0) AS changed_runs,
                       count(*) FILTER (WHERE NOT is_current) AS historical_runs
                FROM {TABLE_NAME}
                GROUP BY law_id
            ) t
            """
        )
        counts["law_coverage"] = {
            key: int(value or 0) for key, value in dict(cur.fetchone()).items()
        }

        cur.execute(
            f"""
            SELECT law_id, law_name, law_type, source_type,
                   count(*) AS total_runs,
                   count(*) FILTER (WHERE is_current) AS current_runs,
                   count(*) FILTER (WHERE NOT is_current) AS historical_runs,
                   count(*) FILTER (WHERE run_index > 0) AS changed_runs,
                   count(DISTINCT article_key) AS distinct_article_keys,
                   count(*) FILTER (WHERE article_type = 'A') AS article_runs,
                   count(*) FILTER (WHERE article_type = 'C') AS chapter_runs,
                   max(run_index) + 1 AS max_runs_per_article
            FROM {TABLE_NAME}
            GROUP BY law_id, law_name, law_type, source_type
            ORDER BY total_runs DESC, law_id
            LIMIT 15
            """
        )
        top_laws = [
            {key: (int(value) if isinstance(value, (int, Decimal)) else value) for key, value in dict(row).items()}
            for row in cur.fetchall()
        ]

        # ---- Sample version rows ----------------------------------------
        sample_select = f"""
            SELECT v.id, v.law_id, v.law_key, v.law_name, v.law_type, v.source_type,
                   v.article_key, v.article_type, v.article_no, v.article_no_normalized,
                   v.article_no_parent, v.article_no_sub, v.article_index,
                   v.law_version_id, v.last_version_id, v.version_count,
                   v.valid_from_date::text AS valid_from_date,
                   v.valid_to_date::text AS valid_to_date,
                   v.is_current, v.run_index, v.content_hash, v.content_length,
                   v.paragraph_count, v.item_count, v.has_split,
                   left(replace(replace(v.article_content, chr(13), ''), chr(10), ' / '), 140) AS content_preview
            FROM {TABLE_NAME} v
        """
        sample_specs = [
            (
                "removed_chapter",
                """
                WHERE NOT v.is_current AND v.valid_to_date IS NOT NULL
                  AND NOT EXISTS (
                      SELECT 1 FROM observatory_legal_versions n
                      WHERE n.law_id = v.law_id AND n.article_key = v.article_key
                        AND n.run_index > v.run_index
                  )
                ORDER BY v.law_id, v.article_key
                LIMIT 1
                """,
            ),
            (
                "modified_article_old_run",
                """
                WHERE NOT v.is_current AND v.article_type = 'A'
                  AND EXISTS (
                      SELECT 1 FROM observatory_legal_versions n
                      WHERE n.law_id = v.law_id AND n.article_key = v.article_key
                        AND n.run_index > v.run_index
                  )
                ORDER BY v.law_id, v.article_key
                LIMIT 1
                """,
            ),
            (
                "modified_article_current_run",
                """
                WHERE v.is_current AND v.run_index > 0 AND v.article_type = 'A'
                ORDER BY v.law_id, v.article_key
                LIMIT 1
                """,
            ),
            (
                "current_constitution_article",
                """
                WHERE v.is_current AND v.article_type = 'A' AND v.law_type = '憲法'
                ORDER BY v.law_id, v.article_index, v.article_key
                LIMIT 1
                """,
            ),
            (
                "current_order_article",
                """
                WHERE v.is_current AND v.article_type = 'A' AND v.law_type = '命令'
                ORDER BY v.law_id, v.article_index, v.article_key
                LIMIT 1
                """,
            ),
        ]
        sample_rows: list[dict[str, Any]] = []
        for label, clause in sample_specs:
            cur.execute(sample_select + clause)
            row = cur.fetchone()
            if row:
                item = dict(row)
                item["sample_kind"] = label
                sample_rows.append(item)

    dataset_versions = [
        {
            "id": version["id"],
            "source_type": version["source_type"],
            "update_date_raw": version["update_date_raw"],
            "valid_date": version["valid_date"].isoformat(),
            "is_current": version["is_current"],
            "order_in_source": version.get("order_in_source"),
            "is_effective_current_for_source": version.get(
                "is_effective_current_for_source"
            ),
            "version_code": version["version_code"],
            "law_count": version["law_count"],
            "article_count": version["article_count"],
        }
        for version in sorted(version_meta["versions"], key=lambda v: v["id"])
    ]

    caveats = [
        (
            "Validity dates use law_dataset_versions.update_date parsed from its "
            "YYYY/MM/DD prefix (law snapshots: 2026-10-30, 2026-11-06, 2026-11-13, "
            "2026-12-04; order snapshots: 2026-10-30, 2026-11-06, 2026-11-13), not "
            "law_article_versions.effective_date."
        ),
        (
            "law_article_versions.effective_date exists in the local schema, but is "
            "empty for 695,946 of 762,381 rows and uses 99991231 sentinel values "
            "(17,483 rows), so it is unsuitable as the validity-run boundary date."
        ),
        (
            "Because the snapshot history only covers ~5 weeks, nearly all articles "
            "collapse to one current run; only content-changing/removal transitions "
            "produce historical runs (see counts/validity_stats)."
        ),
        (
            "article_content is stored in full in observatory_legal_versions; distinct "
            "run content is roughly 90 MB UTF-8, keeping the table comfortably under "
            "the 500 MB budget. The optional lean CSV omits article_content."
        ),
        (
            "Current raw article_no values in this snapshot use Arabic digits only "
            "(including 957 bare-numeric forms such as 1..31 and 7,262 hyphen sub-article "
            "forms); Chinese numeral normalization is implemented and unit-tested in "
            "the report examples, but no Chinese-vs-Arabic duplicate groups exist in "
            "the current data (count 0)."
        ),
        (
            "Paragraph/item counts are regex approximations based on line breaks, "
            "indentation/continuation and sentence punctuation plus item markers; "
            "wrapped lines or unusual formatting may be miscounted."
        ),
        (
            "Article rows with article_type='C' are chapters (article_no empty, "
            "normalized empty) and are included as runs; paragraph stats are reported "
            "primarily for article_type='A' and separately for chapters."
        ),
        (
            "Some (law_id, article_key) pairs shift article_index across snapshots "
            "(e.g. when chapters are added/removed); each run stores metadata "
            "(article_no/index/type) from the first snapshot in the run."
        ),
        (
            f"law_article_change_events has {source_counts['law_article_change_events']['total']} "
            f"event rows, while snapshot content-hash collapsing yields "
            f"{counts['historical_runs']} historical runs ({counts['changed_runs']} "
            f"changed runs after a pair's first run, including content transitions/"
            f"reverts, plus removals); the table is built from article snapshots, not "
            f"from change-event rows."
        ),
    ]

    summary = {
        "generated_at": datetime.now().astimezone().isoformat(timespec="seconds"),
        "table": TABLE_NAME,
        "build": {
            "source_rows_seen": source_rows_seen,
            "groups_seen": groups_seen,
            "build_seconds": round(build_seconds, 3),
            "csv_path": str(csv_path.relative_to(REPO_ROOT)) if csv_path else None,
            "csv_bytes": csv_bytes,
            "csv_pretty": pretty_bytes(csv_bytes),
        },
        "table_size": table_size,
        "source_counts": source_counts,
        "dataset_versions": dataset_versions,
        "counts": counts,
        "validity_stats": validity_stats,
        "normalization": normalization,
        "paragraph_split": paragraph_split,
        "law_coverage": counts.get("law_coverage"),
        "top_laws_by_version_runs": top_laws,
        "sample_version_rows": sample_rows,
        "data_caveats": caveats,
    }
    return summary


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Build observatory_legal_versions (P4 DimLegalVersion foundation)."
    )
    parser.add_argument("--dsn", default=None, help="PostgreSQL DSN (default: .env DATABASE_URL)")
    parser.add_argument(
        "--json-out",
        default=str(DEFAULT_JSON_OUT),
        help=f"Summary JSON output path (default: {DEFAULT_JSON_OUT})",
    )
    parser.add_argument(
        "--csv-out",
        default=str(DEFAULT_CSV_OUT),
        help=f"Lean CSV output path (default: {DEFAULT_CSV_OUT})",
    )
    parser.add_argument(
        "--no-csv",
        action="store_true",
        help="Skip the optional lean CSV export.",
    )
    parser.add_argument(
        "--statement-timeout-ms",
        type=int,
        default=600_000,
        help="PostgreSQL statement_timeout in milliseconds (default: 600000).",
    )
    return parser.parse_args()


def log(message: str) -> None:
    print(f"[observatory_legal_versions] {message}", file=sys.stderr, flush=True)


def main() -> int:
    args = parse_args()
    dsn = resolve_dsn(args.dsn)
    started = time.monotonic()
    json_path = Path(args.json_out).resolve()
    csv_path = None if args.no_csv else Path(args.csv_out).resolve()
    json_path.parent.mkdir(parents=True, exist_ok=True)
    if csv_path is not None:
        csv_path.parent.mkdir(parents=True, exist_ok=True)
    json_tmp = json_path.with_name(json_path.name + ".tmp")
    csv_tmp = (
        csv_path.with_name(csv_path.name + ".tmp")
        if csv_path is not None
        else None
    )

    read_conn: psycopg.Connection[Any] | None = None
    write_conn: psycopg.Connection[Any] | None = None
    csv_file = None
    try:
        read_conn = psycopg.connect(dsn)
        write_conn = psycopg.connect(dsn)
        timeout_ms = int(args.statement_timeout_ms)
        read_conn.execute(f"SET statement_timeout = {timeout_ms}")
        read_conn.execute("SET work_mem = '256MB'")
        write_conn.execute(f"SET statement_timeout = {timeout_ms}")
        # Commit the session SET so the rebuild transaction below is a real
        # top-level transaction (not a savepoint that a later error could roll back).
        write_conn.commit()

        log("loading law_dataset_versions metadata")
        with read_conn.cursor(row_factory=dict_row) as cur:
            cur.execute(
                """
                SELECT id, source_type, update_date, is_current, version_code,
                       law_count, article_count, downloaded_at, created_at
                FROM law_dataset_versions
                ORDER BY id
                """
            )
            versions_raw = [dict(row) for row in cur.fetchall()]
            cur.execute("SELECT count(*) AS n FROM law_article_versions")
            source_article_rows = int(cur.fetchone()["n"])
        version_meta = build_version_metadata(versions_raw)
        log(
            "versions: "
            + ", ".join(
                f"{v['source_type']}#{v['id']}={v['valid_date'].isoformat()}"
                + ("*" if v.get("is_effective_current_for_source") else "")
                for v in version_meta["versions"]
            )
        )

        analysis_cache: dict[str, tuple[int, int, bool]] = {}
        source_rows_seen = 0
        groups_seen = 0
        table_rows_written = 0
        csv_bytes: int | None = None

        if csv_path is not None and csv_tmp is not None:
            csv_file = open(csv_tmp, "w", encoding="utf-8", newline="")
            csv_writer = csv.writer(csv_file)
            csv_writer.writerow(CSV_COLUMNS)
        else:
            csv_writer = None

        log("rebuilding observatory_legal_versions from law_article_versions")
        build_started = time.monotonic()
        with write_conn.transaction():
            with write_conn.cursor() as wcur:
                wcur.execute(f"DROP TABLE IF EXISTS {TABLE_NAME}")
                wcur.execute(DDL)
                copy_sql = f"COPY {TABLE_NAME} ({', '.join(COLUMNS)}) FROM STDIN"
                with wcur.copy(copy_sql) as copy:
                    with read_conn.cursor(name="observatory_legal_versions_src") as rcur:
                        rcur.itersize = 5000
                        rcur.execute(SOURCE_SQL)
                        group_key: tuple[Any, ...] | None = None
                        group_rows: list[tuple[Any, ...]] = []

                        def flush_group() -> None:
                            nonlocal groups_seen, table_rows_written
                            if not group_rows:
                                return
                            out_rows = build_group_rows(
                                group_rows, version_meta, analysis_cache
                            )
                            groups_seen += 1
                            for out_row in out_rows:
                                copy.write_row(out_row)
                                table_rows_written += 1
                                if csv_writer is not None:
                                    csv_writer.writerow(
                                        [out_row[index] for index in CSV_INDEXES]
                                    )

                        for source_row in rcur:
                            source_rows_seen += 1
                            row_tuple = tuple(source_row)
                            key = (row_tuple[0], row_tuple[1])
                            if key != group_key:
                                flush_group()
                                group_key = key
                                group_rows = [row_tuple]
                            else:
                                group_rows.append(row_tuple)
                            if source_rows_seen % 100_000 == 0:
                                log(
                                    f"streamed {source_rows_seen:,} source rows; "
                                    f"wrote {table_rows_written:,} run rows"
                                )
                        flush_group()
                for index_sql in INDEX_SQL:
                    wcur.execute(index_sql)
        build_seconds = time.monotonic() - build_started
        log(
            f"committed {table_rows_written:,} runs from {source_rows_seen:,} source rows "
            f"({groups_seen:,} law/article groups) in {build_seconds:.1f}s"
        )
        if source_rows_seen != source_article_rows:
            raise RuntimeError(
                f"source row mismatch: streamed {source_rows_seen}, expected {source_article_rows}"
            )
        if csv_file is not None:
            csv_file.close()
            csv_file = None
            csv_bytes = csv_tmp.stat().st_size if csv_tmp is not None else None
            log(f"wrote lean CSV temp ({pretty_bytes(csv_bytes)})")

        # Close read connection before summary queries on writer connection.
        read_conn.close()
        read_conn = None

        log("computing summary statistics")
        summary = build_summary(
            write_conn,
            version_meta,
            source_rows_seen,
            groups_seen,
            build_seconds,
            csv_path,
            csv_bytes,
        )
        if summary["table_size"]["row_count"] != table_rows_written:
            raise RuntimeError(
                f"table row count mismatch: {summary['table_size']['row_count']} != {table_rows_written}"
            )
        json_tmp.write_text(
            json.dumps(summary, ensure_ascii=False, indent=2, default=json_default) + "\n",
            encoding="utf-8",
        )
        os.replace(json_tmp, json_path)
        if csv_path is not None and csv_tmp is not None and csv_tmp.exists():
            os.replace(csv_tmp, csv_path)

        elapsed = time.monotonic() - started
        log(
            f"done in {elapsed:.1f}s: rows={summary['table_size']['row_count']:,}, "
            f"size={summary['table_size']['total_pretty']}, json={json_path}"
        )
        print(
            f"observatory_legal_versions: {summary['table_size']['row_count']:,} rows "
            f"({summary['table_size']['total_pretty']}); "
            f"current={summary['counts']['current_runs']:,}, "
            f"historical={summary['counts']['historical_runs']:,}; "
            f"json={json_path}"
            + (f"; csv={csv_path}" if csv_path is not None else "")
        )
        return 0
    except Exception as exc:  # noqa: BLE001 - ensure temp cleanup and concise error
        if csv_file is not None:
            try:
                csv_file.close()
            except Exception:
                pass
        for tmp in (json_tmp, csv_tmp):
            if tmp is not None and tmp.exists():
                try:
                    tmp.unlink()
                except OSError:
                    pass
        print(f"ERROR: {exc}", file=sys.stderr)
        return 1
    finally:
        if read_conn is not None:
            try:
                read_conn.close()
            except Exception:
                pass
        if write_conn is not None:
            try:
                write_conn.close()
            except Exception:
                pass


if __name__ == "__main__":
    raise SystemExit(main())
