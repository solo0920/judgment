"""Generate Phase 0 pilot candidates from the official law/order database.

This script does not generate questions or answers.  It samples current
official articles so Phase 1 can turn them into question-bank drafts with the
existing LLM + human-review flow.

It also writes a reconciliation CSV for the 99-entry financial-law whitelist,
because the whitelist contains names that no longer match the current law
database exactly (renamed, repealed, or suffixed with an amendment date).

Usage:
    uv run python scripts/phase0_sample_pilot_candidates.py \
        --output data/benchmarks/phase0_pilot_candidates.json \
        --whitelist-output data/benchmarks/phase0_financial_whitelist_reconciliation.csv
"""

from __future__ import annotations

import argparse
import csv
import hashlib
import json
import random
import re
from collections import defaultdict
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, Iterable, List, Sequence, Tuple

from sqlalchemy import select

from judgment.config import Settings
from judgment.db import build_engine, build_session_factory
from judgment.law_rag import (
    load_financial_law_entries,
    load_financial_law_names,
)
from judgment.models import (
    LawArticleVersion,
    LawDatasetVersion,
    LawDocument,
)

def _category_key(law: LawDocument) -> str:
    parts = [
        part.strip()
        for part in str(law.law_category or "").split("＞")
        if part.strip()
    ]
    return "＞".join(parts[:2]) or "未分類"


def _select_non_financial_law_pool(
    laws: Sequence[LawDocument],
    *,
    financial_ids: set[int],
    financial_names: frozenset[str],
    limit: int,
    rng: random.Random,
) -> List[LawDocument]:
    """Pick a category-stratified pool from all active non-whitelist laws."""

    candidates = [
        law
        for law in laws
        if int(law.id) not in financial_ids
        and _normalize_name(law.law_name) not in financial_names
        and law.law_name not in financial_names
        and not str(law.law_category or "").startswith("廢止法規")
        and int(law.article_count or 0) > 0
    ]
    grouped: Dict[Tuple[str, str], List[LawDocument]] = defaultdict(list)
    for law in candidates:
        grouped[(str(law.source_type), _category_key(law))].append(law)
    for rows in grouped.values():
        rng.shuffle(rows)

    selected: List[LawDocument] = []
    seen: set[int] = set()
    # One law per source/category first, so the pool spans the whole corpus.
    for key in sorted(grouped):
        law = grouped[key][0]
        selected.append(law)
        seen.add(int(law.id))
        if len(selected) >= limit:
            return selected

    remaining = [
        law
        for rows in grouped.values()
        for law in rows
        if int(law.id) not in seen
    ]
    rng.shuffle(remaining)
    selected.extend(remaining[: max(0, limit - len(selected))])
    return selected[:limit]


def _normalize_name(value: str) -> str:
    return re.sub(r"\s+", "", str(value or "")).strip()


def _base_entry(value: str) -> str:
    return re.split(r"[（(]", str(value or ""), 1)[0].strip()


def _excerpt(value: str, limit: int = 240) -> str:
    text = re.sub(r"\s+", " ", str(value or "")).strip()
    return text[:limit]


def _quality_flags(value: str) -> tuple[int, List[str]]:
    text = re.sub(r"\s+", "", str(value or ""))
    flags: List[str] = []
    if len(text) < 80:
        flags.append("short_lt_80")
    if "施行日期" in text:
        flags.append("commencement")
    if "特制定本法" in text:
        flags.append("purpose")
    if "本法所稱" in text or "所稱主管機關" in text:
        flags.append("definition")
    if "準用" in text:
        flags.append("cross_reference")
    return len(text), flags


def _prefers_long(article: LawArticleVersion) -> bool:
    return len(re.sub(r"\s+", "", article.article_content or "")) >= 80


def _candidate_id(scope: str, law_key: str, article_no: str) -> str:
    digest = hashlib.sha1(
        f"{law_key}|{article_no}".encode("utf-8")
    ).hexdigest()[:10]
    return f"phase0-{scope[:3]}-{digest}"


def _current_version_ids(
    session,
) -> Dict[str, int]:
    rows = session.scalars(
        select(LawDatasetVersion).where(LawDatasetVersion.is_current.is_(True))
    ).all()
    return {str(row.source_type): int(row.id) for row in rows}


def _current_articles(
    session,
    *,
    laws: Sequence[LawDocument],
    current_versions: Dict[str, int],
) -> List[LawArticleVersion]:
    if not laws:
        return []
    law_ids = [int(law.id) for law in laws]
    rows = session.scalars(
        select(LawArticleVersion).where(
            LawArticleVersion.law_id.in_(law_ids),
            LawArticleVersion.article_type == "A",
        )
    ).all()
    versions = {int(law.id): current_versions.get(str(law.source_type)) for law in laws}
    return [
        row
        for row in rows
        if versions.get(int(row.law_id)) == int(row.law_version_id)
    ]


def _group_by_law(
    articles: Iterable[LawArticleVersion],
) -> Dict[int, List[LawArticleVersion]]:
    grouped: Dict[int, List[LawArticleVersion]] = defaultdict(list)
    for article in articles:
        grouped[int(article.law_id)].append(article)
    for rows in grouped.values():
        rows.sort(key=lambda row: (int(row.article_index or 0), str(row.article_no or "")))
    return dict(grouped)


def _sample_financial(
    articles: Sequence[LawArticleVersion],
    *,
    limit: int,
    rng: random.Random,
) -> List[LawArticleVersion]:
    grouped = _group_by_law(articles)
    selected: List[LawArticleVersion] = []
    selected_ids: set[int] = set()

    # Two per matched financial law first, so the sample is not dominated by a
    # single large statute.  Long articles are preferred, but short articles
    # remain eligible for law coverage.
    for law_id in sorted(grouped):
        rows = sorted(grouped[law_id], key=lambda row: not _prefers_long(row))
        for article in rng.sample(rows, min(2, len(rows))):
            if int(article.id) not in selected_ids:
                selected.append(article)
                selected_ids.add(int(article.id))

    if len(selected) < limit:
        remaining_long = [
            article
            for article in articles
            if int(article.id) not in selected_ids and _prefers_long(article)
        ]
        rng.shuffle(remaining_long)
        for article in remaining_long:
            if len(selected) >= limit:
                break
            selected.append(article)
            selected_ids.add(int(article.id))

    if len(selected) < limit:
        remaining = [
            article
            for article in articles
            if int(article.id) not in selected_ids
        ]
        rng.shuffle(remaining)
        selected.extend(remaining[: max(0, limit - len(selected))])
    return selected[:limit]


def _sample_non_financial(
    articles: Sequence[LawArticleVersion],
    *,
    limit: int,
    rng: random.Random,
) -> List[LawArticleVersion]:
    grouped = _group_by_law(articles)
    if not grouped:
        return []
    for law_id in grouped:
        grouped[law_id] = sorted(
            grouped[law_id], key=lambda row: not _prefers_long(row)
        )
    selected: List[LawArticleVersion] = []
    selected_ids: set[int] = set()
    # Round-robin across the representative laws, long articles first.
    indexes = {law_id: 0 for law_id in grouped}
    order = sorted(grouped)
    while len(selected) < limit:
        progressed = False
        for law_id in order:
            rows = grouped[law_id]
            index = indexes[law_id]
            if index >= len(rows):
                continue
            article = rows[index]
            indexes[law_id] = index + 1
            if int(article.id) in selected_ids:
                continue
            selected.append(article)
            selected_ids.add(int(article.id))
            progressed = True
            if len(selected) >= limit:
                break
        if not progressed:
            break
    return selected[:limit]


def _serialize_candidate(
    article: LawArticleVersion,
    law: LawDocument,
    *,
    scope: str,
    selection_reason: str,
) -> Dict[str, Any]:
    char_count, quality_flags = _quality_flags(article.article_content or "")
    return {
        "candidate_id": _candidate_id(scope, str(law.law_key), str(article.article_no)),
        "scope_hint": scope,
        "selection_reason": selection_reason,
        "law_name": law.law_name,
        "source_type": law.source_type,
        "law_key": law.law_key,
        "law_url": law.law_url,
        "law_category": law.law_category,
        "law_level": law.law_level,
        "article_no": article.article_no,
        "article_type": article.article_type,
        "article_index": int(article.article_index or 0),
        "content_hash": article.content_hash,
        "law_version_id": int(article.law_version_id),
        "char_count": char_count,
        "quality_flags": quality_flags,
        "article_excerpt": _excerpt(article.article_content),
        "review_status": "pending",
    }


def _reconcile_whitelist(
    entries: Sequence[str],
    laws: Sequence[LawDocument],
) -> Tuple[List[Dict[str, Any]], List[LawDocument]]:
    by_name = {str(law.law_name): law for law in laws}
    normalized = {_normalize_name(law.law_name): law for law in laws}
    rows: List[Dict[str, Any]] = []
    matched_laws: List[LawDocument] = []
    seen_law_ids: set[int] = set()

    for entry in entries:
        base = _base_entry(entry)
        law = by_name.get(base) or normalized.get(_normalize_name(base))
        status = "exact" if law is not None else "needs_review"
        suggestions: List[str] = []
        if law is None:
            key = re.sub(
                r"(管理規則|管理辦法|處理法|注意事項|收費標準|實施辦法|作業辦法|推動辦法)$",
                "",
                base,
            )
            key = key[:8]
            suggestions = [
                candidate.law_name
                for candidate in laws
                if key and key in candidate.law_name
            ][:5]
        if law is not None and int(law.id) not in seen_law_ids:
            seen_law_ids.add(int(law.id))
            matched_laws.append(law)
        rows.append(
            {
                "entry": entry,
                "base_name": base,
                "status": status,
                "matched_law_name": law.law_name if law is not None else "",
                "matched_source_type": law.source_type if law is not None else "",
                "matched_law_key": law.law_key if law is not None else "",
                "matched_article_count": int(law.article_count or 0)
                if law is not None
                else 0,
                "suggested_matches": " | ".join(suggestions),
            }
        )
    return rows, matched_laws


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--output",
        type=Path,
        default=Path("data/benchmarks/phase0_pilot_candidates.json"),
    )
    parser.add_argument(
        "--whitelist-output",
        type=Path,
        default=Path("data/benchmarks/phase0_financial_whitelist_reconciliation.csv"),
    )
    parser.add_argument("--financial-count", type=int, default=200)
    parser.add_argument("--non-financial-count", type=int, default=100)
    parser.add_argument("--seed", type=int, default=20261207)
    args = parser.parse_args()

    settings = Settings.from_env()
    engine = build_engine(settings.database_url)
    session_factory = build_session_factory(engine)
    rng = random.Random(args.seed)

    try:
        with session_factory() as session:
            current_versions = _current_version_ids(session)
            laws = list(
                session.scalars(
                    select(LawDocument).where(LawDocument.is_current.is_(True))
                ).all()
            )
            entries = load_financial_law_entries(str(settings.judgment_law_list))
            financial_names = load_financial_law_names(
                str(settings.judgment_law_list)
            )
            whitelist_rows, financial_laws = _reconcile_whitelist(entries, laws)
            active_financial_laws = [
                law
                for law in financial_laws
                if not str(law.law_category or "").startswith("廢止法規")
            ]
            financial_ids = {int(law.id) for law in active_financial_laws}

            financial_articles = _current_articles(
                session,
                laws=active_financial_laws,
                current_versions=current_versions,
            )
            non_financial_law_pool = _select_non_financial_law_pool(
                laws,
                financial_ids=financial_ids,
                financial_names=financial_names,
                limit=max(300, args.non_financial_count * 3),
                rng=rng,
            )
            overlap = [
                law.law_name
                for law in non_financial_law_pool
                if _normalize_name(law.law_name) in financial_names
                or law.law_name in financial_names
            ]
            if overlap:
                raise SystemExit(
                    "Non-financial pool contains financial-whitelist laws: "
                    + ", ".join(overlap)
                )
            non_financial_articles = _current_articles(
                session,
                laws=non_financial_law_pool,
                current_versions=current_versions,
            )
    finally:
        engine.dispose()

    financial_selected = _sample_financial(
        financial_articles, limit=max(0, args.financial_count), rng=rng
    )
    non_financial_selected = _sample_non_financial(
        non_financial_articles, limit=max(0, args.non_financial_count), rng=rng
    )

    law_by_id = {
        int(law.id): law
        for law in [*active_financial_laws, *non_financial_law_pool]
    }
    financial_candidates = [
        _serialize_candidate(
            article,
            law_by_id[int(article.law_id)],
            scope="financial",
            selection_reason="financial_whitelist_exact_match",
        )
        for article in financial_selected
    ]
    non_financial_candidates = [
        _serialize_candidate(
            article,
            law_by_id[int(article.law_id)],
            scope="non_financial",
            selection_reason="full_corpus_non_whitelist_law",
        )
        for article in non_financial_selected
    ]
    non_financial_selected_laws = sorted(
        {row["law_name"] for row in non_financial_candidates}
    )
    candidates = sorted(
        [*financial_candidates, *non_financial_candidates],
        key=lambda row: (
            row["scope_hint"],
            row["law_name"],
            row["article_index"],
            row["article_no"],
        ),
    )

    exact = sum(1 for row in whitelist_rows if row["status"] == "exact")
    needs_review = len(whitelist_rows) - exact
    payload = {
        "version": 1,
        "name": "Phase 0 Pilot Candidates",
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "seed": args.seed,
        "source": {
            "law_api_url": settings.law_api_url,
            "order_api_url": settings.order_api_url,
            "law_version_id": current_versions.get("law"),
            "order_version_id": current_versions.get("order"),
            "whitelist_path": str(settings.judgment_law_list),
            "whitelist_entries": len(entries),
            "whitelist_exact_matches": exact,
            "whitelist_needs_review": needs_review,
            "whitelist_active_matches": len(active_financial_laws),
            "repealed_whitelist_excluded": len(financial_laws)
            - len(active_financial_laws),
            "non_financial_law_pool": len(non_financial_law_pool),
            "non_financial_selected_laws": non_financial_selected_laws,
            "non_financial_selected_law_count": len(non_financial_selected_laws),
            "license": "OGDL-Taiwan-1.0（全國法規資料庫網站資料開放宣告；使用時請註明出處）",
        },
        "counts": {
            "financial_candidates": len(financial_candidates),
            "non_financial_candidates": len(non_financial_candidates),
            "total": len(candidates),
        },
        "notes": [
            "本檔只抽樣現行條文，尚未生成題目或答案。",
            "金融候選僅使用 99 項白名單中可精確對應現行法規的名稱；其餘條目列於 reconciliation CSV 待人工確認。",
            "非金融候選從全法規（排除 99 白名單與廢止法規）分層抽樣，每部法規最多 1 條，只用於 out-of-scope／reference-law 查驗測試，不列入服務範圍。",
            "Phase 1 仍需以條文原文生成題目、驗證條號與版本，並經人工覆核。",
        ],
        "candidates": candidates,
    }

    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(
        json.dumps(payload, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    args.whitelist_output.parent.mkdir(parents=True, exist_ok=True)
    with args.whitelist_output.open("w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(
            handle,
            fieldnames=[
                "entry",
                "base_name",
                "status",
                "matched_law_name",
                "matched_source_type",
                "matched_law_key",
                "matched_article_count",
                "suggested_matches",
            ],
        )
        writer.writeheader()
        writer.writerows(whitelist_rows)

    print(
        json.dumps(
            {
                "output": str(args.output),
                "whitelist_output": str(args.whitelist_output),
                "financial_candidates": len(financial_candidates),
                "non_financial_candidates": len(non_financial_candidates),
                "whitelist_exact_matches": exact,
                "whitelist_needs_review": needs_review,
            },
            ensure_ascii=False,
            indent=2,
        )
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
