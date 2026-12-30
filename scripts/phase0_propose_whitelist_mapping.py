"""Add proposed current-law mappings to the Phase 0 whitelist reconciliation.

The 99-entry financial-law whitelist is a policy list, not a current-law
snapshot.  This script keeps exact matches and records human-review proposals
for entries whose names changed, were repealed, or now map to multiple current
regulations.

It does not change the whitelist or the question bank.  It writes a review CSV
for legal/domain sign-off.

Usage:
    uv run python scripts/phase0_propose_whitelist_mapping.py
"""

from __future__ import annotations

import csv
import json
from pathlib import Path
from typing import Any, Dict, List

from sqlalchemy import create_engine, select
from sqlalchemy.orm import sessionmaker

from judgment.config import Settings
from judgment.models import LawDocument

INPUT = Path("data/benchmarks/phase0_financial_whitelist_reconciliation.csv")
OUTPUT = Path("data/benchmarks/phase0_financial_whitelist_proposed_mapping.csv")

# Manual proposals for the 25 entries that are not exact current-law matches.
# Confidence is deliberately conservative: "high" still needs legal sign-off
# before the whitelist is used for scope classification.
PROPOSALS: Dict[str, Dict[str, str]] = {
    "信用合作社內部控制及稽核制度實施辦法": {
        "action": "exclude_candidate",
        "confidence": "high",
        "proposed_law_name": "",
        "notes": "現行 snapshot 的 law_category 為「廢止法規」，不納入服務範圍；若需要，應另找現行替代規範。",
    },
    "票券商內部控制及稽核制度實施辦法": {
        "action": "exclude_candidate",
        "confidence": "high",
        "proposed_law_name": "",
        "notes": "現行 snapshot 的 law_category 為「廢止法規」，不納入服務範圍；若需要，應另找現行替代規範。",
    },
    "金融機構不良資產處理法": {
        "action": "needs_legal_review",
        "confidence": "none",
        "proposed_law_name": "",
        "notes": "現行法規 DB 無對應名稱；需確認是否曾為現行法、已廢止，或白名單名稱有誤。",
    },
    "質押業管理規則": {
        "action": "exclude_candidate",
        "confidence": "none",
        "proposed_law_name": "",
        "notes": "名稱疑似為「質當業／當舖業」而非金融法規；現行 DB 無對應，建議從金融白名單排除或另案確認。",
    },
    "國家融資保證機制推動辦法": {
        "action": "needs_legal_review",
        "confidence": "none",
        "proposed_law_name": "",
        "notes": "現行法規 DB 無對應名稱；可能是政策方案或已停止適用，需確認是否仍為法規命令。",
    },
    "金融機構辦理動產抵押及附條件買賣登記收費標準": {
        "action": "exclude_candidate",
        "confidence": "none",
        "proposed_law_name": "",
        "notes": "現行 DB 無對應；可能已廢止。若是收費標準而非金融實質規範，建議不納入題庫主體。",
    },
    "銀行辦理衍生性金融商品業務應注意事項": {
        "action": "propose_alias",
        "confidence": "medium",
        "proposed_law_name": "銀行辦理衍生性金融商品業務內部作業制度及程序管理辦法",
        "notes": "名稱由「應注意事項」改為「內部作業制度及程序管理辦法」；需確認是否為同一規範之現行版本。",
    },
    "證券商辦理期貨交易輔助業務管理規則": {
        "action": "propose_alias",
        "confidence": "high",
        "proposed_law_name": "證券商經營期貨交易輔助業務管理規則",
        "notes": "「辦理」改為「經營」，其餘名稱相同；現行 DB 有對應。",
    },
    "證券投資信託事業管理規則": {
        "action": "propose_alias",
        "confidence": "high",
        "proposed_law_name": "證券投資信託事業管理規則（93.10.30 訂定）",
        "notes": "現行 DB 以訂定日期區分版本；72.05.26 版本屬廢止法規，93.10.30 版本為現行。",
    },
    "證券投資顧問事業管理規則": {
        "action": "propose_alias",
        "confidence": "high",
        "proposed_law_name": "證券投資顧問事業管理規則（93.10.30 訂定）",
        "notes": "現行 DB 以訂定日期區分版本；72.10.06 版本屬廢止法規，93.10.30 版本為現行。",
    },
    "票券商管理規則": {
        "action": "needs_legal_review",
        "confidence": "low",
        "proposed_law_name": "",
        "notes": "現行 DB 的「票券商管理辦法」屬廢止法規；另有現行「票券商負責人及業務人員管理規則」，但範圍不同。需確認白名單所指規範。",
    },
    "金融消費者評議業務承辦機構通報及處理作業辦法": {
        "action": "exclude_candidate",
        "confidence": "none",
        "proposed_law_name": "",
        "notes": "現行 DB 無直接對應；名稱可能為舊版作業辦法。建議先從白名單排除，除非能找到明確現行版本。",
    },
    "金融消費爭議處理機構評議委員資格與指派辦法": {
        "action": "propose_alias",
        "confidence": "high",
        "proposed_law_name": "金融消費爭議處理機構評議委員資格條件聘任解任及評議程序辦法",
        "notes": "現行名稱擴充為「資格條件聘任解任及評議程序辦法」；語意與原條目相符。",
    },
    "銀行辦理財富管理業務應注意事項": {
        "action": "exclude_candidate",
        "confidence": "none",
        "proposed_law_name": "",
        "notes": "現行法規 DB 無直接對應；可能已由自律規範或管理辦法取代，且非法律／命令。建議先排除。",
    },
    "證券商辦理財富管理業務應注意事項": {
        "action": "exclude_candidate",
        "confidence": "none",
        "proposed_law_name": "",
        "notes": "現行法規 DB 無直接對應；可能已由自律規範或管理辦法取代，且非法律／命令。建議先排除。",
    },
    "人身保險商品審查應注意事項": {
        "action": "needs_legal_review",
        "confidence": "low",
        "proposed_law_name": "",
        "notes": "現行 DB 無直接對應；可能與「保險商品銷售前程序作業準則」相關，但非同一名稱，需法務／保險專業確認。",
    },
    "財產保險商品審查應注意事項": {
        "action": "needs_legal_review",
        "confidence": "low",
        "proposed_law_name": "",
        "notes": "現行 DB 無直接對應；可能與「保險商品銷售前程序作業準則」相關，但非同一名稱，需法務／保險專業確認。",
    },
    "證券投資人及期貨交易人保護機構調處規則": {
        "action": "propose_alias",
        "confidence": "high",
        "proposed_law_name": "證券投資人及期貨交易人保護機構調處委員會組織及調處辦法",
        "notes": "現行名稱加入「調處委員會組織及調處辦法」；語意與原條目相符。",
    },
    "證券暨期貨市場各服務業建立內部控制制度處理準則": {
        "action": "propose_alias",
        "confidence": "high",
        "proposed_law_name": "證券暨期貨市場各服務事業建立內部控制制度處理準則",
        "notes": "「各服務業」改為「各服務事業」；現行 DB 有對應。",
    },
    "防制洗錢及打擊資恐內部控制與稽核制度實施辦法": {
        "action": "split_required",
        "confidence": "medium",
        "proposed_law_name": "",
        "notes": "現行規範依業別拆分：銀行業、證券期貨業、保險業、辦理融資性租賃業務事業等各有專法。需決定是否以多部現行法規取代單一白名單條目。",
    },
    "辦理融資性租賃業務事業防制洗錢及打擊資恐辦法": {
        "action": "propose_alias",
        "confidence": "medium",
        "proposed_law_name": "辦理融資性租賃業務事業防制洗錢辦法",
        "notes": "現行 DB 有「防制洗錢辦法」與「防制洗錢及打擊資恐內部控制與稽核制度實施辦法」兩部；原條目較接近前者，但名稱少了「打擊資恐」，需確認。",
    },
    "臺灣地區與大陸地區金融業務往來及投資許可辦法": {
        "action": "propose_alias",
        "confidence": "high",
        "proposed_law_name": "臺灣地區與大陸地區金融業務往來及投資許可管理辦法",
        "notes": "「辦法」改為「管理辦法」；現行 DB 有對應。",
    },
    "臺灣地區與大陸地區證券及期貨業務往來及投資許可辦法": {
        "action": "propose_alias",
        "confidence": "high",
        "proposed_law_name": "臺灣地區與大陸地區證券期貨業務往來及投資許可管理辦法",
        "notes": "「證券及期貨」改為「證券期貨」，並改為「管理辦法」；現行 DB 有對應。",
    },
    "臺灣地區與大陸地區保險業務往來及投資許可辦法": {
        "action": "propose_alias",
        "confidence": "high",
        "proposed_law_name": "臺灣地區與大陸地區保險業務往來及投資許可管理辦法",
        "notes": "「辦法」改為「管理辦法」；現行 DB 有對應。",
    },
    "銀行對同一人同一關係人或同一關係企業之授信限額規定": {
        "action": "needs_legal_review",
        "confidence": "low",
        "proposed_law_name": "",
        "notes": "現行 DB 無同名規定；可能由「銀行法第三十三條之三授權規定事項辦法」或個別函令規範。需確認白名單所指層級。",
    },
    "銀行自有資本與風險性資產之計算方法審查原則及配息限制遵行辦法": {
        "action": "needs_legal_review",
        "confidence": "low",
        "proposed_law_name": "",
        "notes": "現行 DB 無同名辦法；可能與「銀行資本適足性及資本等級管理辦法」及計算方法說明相關。需確認是否已被取代。",
    },
    "證券商內部控制制度標準規範": {
        "action": "exclude_candidate",
        "confidence": "none",
        "proposed_law_name": "",
        "notes": "此名稱較像業界標準規範，不是現行法律／命令；現行 DB 無對應。建議排除。",
    },
}


def main() -> int:
    settings = Settings.from_env()
    engine = create_engine(settings.database_url)
    session_factory = sessionmaker(bind=engine)
    try:
        with session_factory() as session:
            current_laws = {
                str(law.law_name): law
                for law in session.scalars(
                    select(LawDocument).where(LawDocument.is_current.is_(True))
                ).all()
            }
    finally:
        engine.dispose()

    rows: List[Dict[str, Any]] = []
    with INPUT.open(encoding="utf-8", newline="") as handle:
        for row in csv.DictReader(handle):
            entry = row["entry"]
            proposal = PROPOSALS.get(entry)
            if proposal is None:
                if row["status"] != "exact":
                    raise SystemExit(f"Missing proposal for {entry}")
                rows.append(
                    {
                        "entry": entry,
                        "action": "keep_exact",
                        "confidence": "high",
                        "proposed_law_name": row["matched_law_name"],
                        "proposed_source_type": row["matched_source_type"],
                        "proposed_law_key": row["matched_law_key"],
                        "notes": "現行 DB 精確匹配。",
                    }
                )
                continue
            proposed = proposal["proposed_law_name"]
            law = current_laws.get(proposed) if proposed else None
            if proposed and law is None:
                raise SystemExit(
                    f"Proposed law not current: {entry} -> {proposed}"
                )
            rows.append(
                {
                    "entry": entry,
                    "action": proposal["action"],
                    "confidence": proposal["confidence"],
                    "proposed_law_name": proposed,
                    "proposed_source_type": law.source_type if law else "",
                    "proposed_law_key": law.law_key if law else "",
                    "notes": proposal["notes"],
                }
            )

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    with OUTPUT.open("w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(
            handle,
            fieldnames=[
                "entry",
                "action",
                "confidence",
                "proposed_law_name",
                "proposed_source_type",
                "proposed_law_key",
                "notes",
            ],
        )
        writer.writeheader()
        writer.writerows(rows)

    counts: Dict[str, int] = {}
    for row in rows:
        counts[row["action"]] = counts.get(row["action"], 0) + 1
    print(
        json.dumps(
            {
                "output": str(OUTPUT),
                "total": len(rows),
                "actions": counts,
            },
            ensure_ascii=False,
            indent=2,
        )
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
