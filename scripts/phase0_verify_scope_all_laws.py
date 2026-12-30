"""Verify the strict 99-law service scope against every active law/order.

The service scope is the 99-entry financial whitelist.  Every other active
law/order is only used for out-of-scope verification tests.  This script
checks that an explicitly named non-whitelist law is not accepted as
in-scope, and that an explicitly named whitelist law is accepted.

Usage:
    uv run python scripts/phase0_verify_scope_all_laws.py
"""

from __future__ import annotations

import json
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List

from sqlalchemy import create_engine, select
from sqlalchemy.orm import sessionmaker

from judgment.config import Settings
from judgment.law_rag import (
    _normalize,
    is_financial_query,
    load_financial_law_names,
)
from judgment.models import LawDocument

OUTPUT = Path("data/benchmarks/phase0_scope_verification_all_laws.json")


def _question(law_name: str) -> str:
    return f"請說明《{law_name}》的規定。"


def main() -> int:
    settings = Settings.from_env()
    engine = create_engine(settings.database_url)
    session_factory = sessionmaker(bind=engine)
    try:
        with session_factory() as session:
            laws = list(
                session.scalars(
                    select(LawDocument).where(LawDocument.is_current.is_(True))
                ).all()
            )
    finally:
        engine.dispose()

    names = load_financial_law_names(str(settings.judgment_law_list))
    active = [
        law
        for law in laws
        if not str(law.law_category or "").startswith("廢止法規")
    ]
    repealed = [
        law
        for law in laws
        if str(law.law_category or "").startswith("廢止法規")
    ]
    whitelist = [
        law
        for law in active
        if _normalize(law.law_name) in names or law.law_name in names
    ]
    whitelist_ids = {int(law.id) for law in whitelist}
    non_whitelist = [
        law for law in active if int(law.id) not in whitelist_ids
    ]

    false_positives: List[Dict[str, Any]] = []
    false_negatives: List[Dict[str, Any]] = []
    for law in non_whitelist:
        result = is_financial_query(
            _question(law.law_name),
            [{"law_name": law.law_name}],
            settings.judgment_law_list,
        )
        if result:
            false_positives.append(
                {
                    "law_name": law.law_name,
                    "source_type": law.source_type,
                    "law_category": law.law_category,
                    "law_key": law.law_key,
                }
            )
    for law in whitelist:
        result = is_financial_query(
            _question(law.law_name),
            [{"law_name": law.law_name}],
            settings.judgment_law_list,
        )
        if not result:
            false_negatives.append(
                {
                    "law_name": law.law_name,
                    "source_type": law.source_type,
                    "law_category": law.law_category,
                    "law_key": law.law_key,
                }
            )

    generic_cases = [
        {
            "question": "詐騙集團車手的刑責是什麼？",
            "expected": True,
            "actual": is_financial_query(
                "詐騙集團車手的刑責是什麼？",
                [],
                settings.judgment_law_list,
            ),
        },
        {
            "question": "離婚後的扶養費怎麼算？",
            "expected": False,
            "actual": is_financial_query(
                "離婚後的扶養費怎麼算？",
                [],
                settings.judgment_law_list,
            ),
        },
    ]

    payload = {
        "version": 1,
        "verified_at": datetime.now(timezone.utc).isoformat(),
        "policy": "只有 99 項金融白名單內的現行法規屬於服務範圍；其他法規只用於 out-of-scope 查驗測試。",
        "source": {
            "law_api_url": settings.law_api_url,
            "order_api_url": settings.order_api_url,
            "whitelist_path": str(settings.judgment_law_list),
        },
        "counts": {
            "all_current_rows": len(laws),
            "repealed_excluded": len(repealed),
            "active": len(active),
            "whitelist": len(whitelist),
            "non_whitelist": len(non_whitelist),
            "false_positives": len(false_positives),
            "false_negatives": len(false_negatives),
            "by_source_type": dict(Counter(law.source_type for law in active)),
        },
        "generic_cases": generic_cases,
        "false_positives": false_positives,
        "false_negatives": false_negatives,
    }
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(
        json.dumps(payload, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(
        json.dumps(
            {
                "output": str(OUTPUT),
                "active": len(active),
                "whitelist": len(whitelist),
                "non_whitelist": len(non_whitelist),
                "false_positives": len(false_positives),
                "false_negatives": len(false_negatives),
                "generic_cases": generic_cases,
            },
            ensure_ascii=False,
            indent=2,
        )
    )
    return 1 if false_positives or false_negatives else 0


if __name__ == "__main__":
    raise SystemExit(main())
