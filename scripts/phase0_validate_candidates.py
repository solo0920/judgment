"""Validate the Phase 0 pilot candidates against the current law database.

Outputs:
- data/benchmarks/phase0_pilot_candidates_validation.json
- data/benchmarks/phase0_pilot_spotcheck_30.csv

The spot-check CSV contains 30 candidates (15 financial, 15 non-financial),
one per law, with the full current article text so a human reviewer can check
the law/article mapping before Phase 1 generates questions.

Usage:
    uv run python scripts/phase0_validate_candidates.py
"""

from __future__ import annotations

import csv
import json
import random
import re
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List, Sequence

from sqlalchemy import create_engine, select
from sqlalchemy.orm import sessionmaker

from judgment.config import Settings
from judgment.models import LawArticleVersion, LawDocument

INPUT = Path("data/benchmarks/phase0_pilot_candidates.json")
VALIDATION_OUTPUT = Path("data/benchmarks/phase0_pilot_candidates_validation.json")
SPOTCHECK_OUTPUT = Path("data/benchmarks/phase0_pilot_spotcheck_30.csv")


def _normalize_text(value: str) -> str:
    return re.sub(r"\s+", "", str(value or ""))


def _quality_flags(value: str) -> tuple[int, List[str]]:
    text = _normalize_text(value)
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


def _pick_spotcheck(
    candidates: Sequence[Dict[str, Any]],
    *,
    scope: str,
    count: int,
    rng: random.Random,
) -> List[Dict[str, Any]]:
    grouped: Dict[str, List[Dict[str, Any]]] = defaultdict(list)
    for row in candidates:
        if row.get("scope_hint") == scope:
            grouped[str(row.get("law_name") or "")].append(row)
    if len(grouped) < count:
        raise SystemExit(f"Not enough {scope} laws for spot-check: {len(grouped)}")
    selected: List[Dict[str, Any]] = []
    for law_name in rng.sample(sorted(grouped), count):
        selected.append(rng.choice(grouped[law_name]))
    return selected


def main() -> int:
    payload = json.loads(INPUT.read_text(encoding="utf-8"))
    candidates = list(payload.get("candidates") or [])
    if not candidates:
        raise SystemExit("No candidates found")

    settings = Settings.from_env()
    engine = create_engine(settings.database_url)
    session_factory = sessionmaker(bind=engine)
    errors: List[Dict[str, Any]] = []
    checked: Dict[str, Dict[str, Any]] = {}
    try:
        with session_factory() as session:
            laws = {
                str(law.law_key): law
                for law in session.scalars(
                    select(LawDocument).where(LawDocument.is_current.is_(True))
                ).all()
            }
            for candidate in candidates:
                candidate_id = str(candidate.get("candidate_id") or "")
                law = laws.get(str(candidate.get("law_key") or ""))
                if law is None:
                    errors.append(
                        {
                            "candidate_id": candidate_id,
                            "errors": ["law_not_current_or_missing"],
                        }
                    )
                    continue
                article = session.scalars(
                    select(LawArticleVersion).where(
                        LawArticleVersion.law_id == int(law.id),
                        LawArticleVersion.law_version_id
                        == int(candidate["law_version_id"]),
                        LawArticleVersion.article_type == "A",
                        LawArticleVersion.article_no == str(candidate["article_no"]),
                    )
                ).first()
                if article is None:
                    errors.append(
                        {
                            "candidate_id": candidate_id,
                            "errors": ["article_not_found"],
                            "law_name": law.law_name,
                            "article_no": candidate["article_no"],
                        }
                    )
                    continue
                excerpt = _normalize_text(candidate.get("article_excerpt") or "")
                content = _normalize_text(article.article_content or "")
                char_count, quality_flags = _quality_flags(content)
                checks = {
                    "law_current": bool(law.is_current),
                    "source_type_match": law.source_type
                    == str(candidate.get("source_type") or ""),
                    "version_match": int(article.law_version_id)
                    == int(candidate["law_version_id"]),
                    "hash_match": str(article.content_hash or "")
                    == str(candidate.get("content_hash") or ""),
                    "excerpt_match": bool(excerpt and excerpt in content),
                }
                checked[candidate_id] = {
                    "law_name": law.law_name,
                    "article_no": article.article_no,
                    "law_url": law.law_url,
                    "content_hash": article.content_hash,
                    "char_count": char_count,
                    "quality_flags": quality_flags,
                    "checks": checks,
                }
                failed = [name for name, ok in checks.items() if not ok]
                if failed:
                    errors.append(
                        {
                            "candidate_id": candidate_id,
                            "errors": failed,
                            "law_name": law.law_name,
                            "article_no": article.article_no,
                        }
                    )
    finally:
        engine.dispose()

    quality_counts: Counter[str] = Counter()
    for item in checked.values():
        quality_counts.update(item.get("quality_flags") or [])

    validation = {
        "version": 1,
        "validated_at": datetime.now(timezone.utc).isoformat(),
        "source": {
            "law_api_url": settings.law_api_url,
            "order_api_url": settings.order_api_url,
        },
        "counts": {
            "total": len(candidates),
            "checked": len(checked),
            "errors": len(errors),
            "by_scope": dict(Counter(c.get("scope_hint") for c in candidates)),
            "quality_flags": dict(quality_counts),
        },
        "errors": errors,
    }
    VALIDATION_OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    VALIDATION_OUTPUT.write_text(
        json.dumps(validation, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    rng = random.Random(20261207)
    spotcheck = [
        *_pick_spotcheck(candidates, scope="financial", count=15, rng=rng),
        *_pick_spotcheck(candidates, scope="non_financial", count=15, rng=rng),
    ]

    engine = create_engine(settings.database_url)
    session_factory = sessionmaker(bind=engine)
    rows: List[Dict[str, Any]] = []
    try:
        with session_factory() as session:
            for candidate in spotcheck:
                law = session.scalars(
                    select(LawDocument).where(
                        LawDocument.law_key == str(candidate["law_key"]),
                        LawDocument.is_current.is_(True),
                    )
                ).first()
                article = None
                if law is not None:
                    article = session.scalars(
                        select(LawArticleVersion).where(
                            LawArticleVersion.law_id == int(law.id),
                            LawArticleVersion.law_version_id
                            == int(candidate["law_version_id"]),
                            LawArticleVersion.article_no
                            == str(candidate["article_no"]),
                        )
                    ).first()
                content = article.article_content if article is not None else ""
                char_count, quality_flags = _quality_flags(content)
                rows.append(
                    {
                        "candidate_id": candidate["candidate_id"],
                        "scope_hint": candidate["scope_hint"],
                        "law_name": candidate["law_name"],
                        "source_type": candidate["source_type"],
                        "article_no": candidate["article_no"],
                        "law_url": candidate["law_url"],
                        "content_hash": candidate["content_hash"],
                        "char_count": char_count,
                        "quality_flags": ",".join(quality_flags),
                        "article_content": content,
                        "validation": "ok"
                        if candidate["candidate_id"] in checked
                        and not any(
                            item.get("candidate_id") == candidate["candidate_id"]
                            for item in errors
                        )
                        else "needs_review",
                        "reviewer_notes": "",
                        "reviewer_decision": "",
                    }
                )
    finally:
        engine.dispose()

    with SPOTCHECK_OUTPUT.open("w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(
            handle,
            fieldnames=[
                "candidate_id",
                "scope_hint",
                "law_name",
                "source_type",
                "article_no",
                "law_url",
                "content_hash",
                "char_count",
                "quality_flags",
                "article_content",
                "validation",
                "reviewer_notes",
                "reviewer_decision",
            ],
        )
        writer.writeheader()
        writer.writerows(rows)

    print(
        json.dumps(
            {
                "validation_output": str(VALIDATION_OUTPUT),
                "spotcheck_output": str(SPOTCHECK_OUTPUT),
                "checked": len(checked),
                "errors": len(errors),
                "spotcheck_rows": len(rows),
            },
            ensure_ascii=False,
            indent=2,
        )
    )
    return 1 if errors else 0


if __name__ == "__main__":
    raise SystemExit(main())
