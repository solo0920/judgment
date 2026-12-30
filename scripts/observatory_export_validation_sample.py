#!/usr/bin/env python3
"""Create a deterministic stratified validation sample of P3 outcome rows.

Outputs ``build/observatory/outcome_validation_sample.csv`` with blank
reviewer columns for manual acceptance.  The sample is selected from the
``observatory_outcomes`` table (indexed by procedure/outcome) and includes the
original main-text excerpt referenced by ``main_text_start/main_text_end``.
"""

from __future__ import annotations

import argparse
import csv
import json
import os
from pathlib import Path

import psycopg
from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_OUT = ROOT / "build" / "observatory" / "outcome_validation_sample.csv"


def db_url() -> str:
    load_dotenv(ROOT / ".env")
    value = os.environ.get("DATABASE_URL", "")
    if not value:
        raise SystemExit("DATABASE_URL 未設定")
    return value.replace("postgresql+psycopg://", "postgresql://")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", default=str(DEFAULT_OUT))
    parser.add_argument("--per-stratum", type=int, default=5)
    parser.add_argument("--strata-limit", type=int, default=30)
    args = parser.parse_args()

    with psycopg.connect(db_url()) as conn:
        with conn.cursor() as cur:
            cur.execute("SET statement_timeout = '120000'")
            cur.execute(
                """
                SELECT procedure, outcome, count(*) AS n
                FROM observatory_outcomes
                GROUP BY 1, 2
                ORDER BY 3 DESC
                LIMIT %s
                """,
                (args.strata_limit,),
            )
            strata = cur.fetchall()
            rows = []
            for procedure, outcome, _n in strata:
                cur.execute(
                    """
                    SELECT o.jid, o.jdate, o.court, o.title, o.l1, o.procedure,
                           o.outcome, o.disposition_types, o.sentence_months,
                           o.detention_days, o.fine_amount, o.fine_kind,
                           o.probation_years, o.appeal_result, o.confiscation,
                           o.confiscation_amount, o.party_roles, o.extraction_method,
                           o.confidence, o.rule_version, o.main_text_start,
                           o.main_text_end, d.full_text
                    FROM observatory_outcomes o
                    JOIN judgment_documents d ON d.jid = o.jid
                    WHERE o.procedure = %s AND o.outcome = %s
                    ORDER BY o.jid
                    LIMIT %s
                    """,
                    (procedure, outcome, args.per_stratum),
                )
                for row in cur.fetchall():
                    rows.append(row)

    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    fieldnames = [
        "sample_id",
        "jid",
        "jdate",
        "court",
        "title",
        "l1",
        "procedure",
        "outcome",
        "disposition_types",
        "sentence_months",
        "detention_days",
        "fine_amount",
        "fine_kind",
        "probation_years",
        "appeal_result",
        "confiscation",
        "confiscation_amount",
        "party_roles",
        "extraction_method",
        "confidence",
        "rule_version",
        "main_excerpt",
        "reviewer_verdict",
        "reviewer_notes",
        "corrected_value",
    ]
    with out_path.open("w", newline="", encoding="utf-8-sig") as handle:
        writer = csv.DictWriter(handle, fieldnames=fieldnames)
        writer.writeheader()
        for index, row in enumerate(rows, start=1):
            (
                jid,
                jdate,
                court,
                title,
                l1,
                procedure,
                outcome,
                dispositions,
                sentence,
                detention,
                fine,
                fine_kind,
                probation,
                appeal,
                confiscation,
                confiscation_amount,
                roles,
                method,
                confidence,
                rule_version,
                start,
                end,
                full_text,
            ) = row
            text = str(full_text or "")
            start_i = max(0, int(start or 0))
            end_i = max(start_i, int(end or start_i))
            excerpt = text[start_i:end_i][:900].replace("\r", " ").replace("\n", " ")
            writer.writerow(
                {
                    "sample_id": index,
                    "jid": jid,
                    "jdate": jdate,
                    "court": court,
                    "title": title,
                    "l1": l1,
                    "procedure": procedure,
                    "outcome": outcome,
                    "disposition_types": json.dumps(dispositions, ensure_ascii=False),
                    "sentence_months": sentence,
                    "detention_days": detention,
                    "fine_amount": fine,
                    "fine_kind": fine_kind,
                    "probation_years": probation,
                    "appeal_result": appeal,
                    "confiscation": confiscation,
                    "confiscation_amount": confiscation_amount,
                    "party_roles": json.dumps(roles, ensure_ascii=False),
                    "extraction_method": method,
                    "confidence": confidence,
                    "rule_version": rule_version,
                    "main_excerpt": excerpt,
                    "reviewer_verdict": "",
                    "reviewer_notes": "",
                    "corrected_value": "",
                }
            )
    print(f"wrote {out_path} rows={len(rows)} strata={len(strata)}")


if __name__ == "__main__":
    main()
