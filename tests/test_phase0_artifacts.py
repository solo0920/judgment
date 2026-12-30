from __future__ import annotations

import csv
import json
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BENCHMARKS = ROOT / "data" / "benchmarks"


def _read_csv(name: str) -> list[dict[str, str]]:
    with (BENCHMARKS / name).open(encoding="utf-8", newline="") as handle:
        return list(csv.DictReader(handle))


def test_phase0_pilot_candidate_manifest() -> None:
    payload = json.loads(
        (BENCHMARKS / "phase0_pilot_candidates.json").read_text(
            encoding="utf-8"
        )
    )
    assert payload["counts"] == {
        "financial_candidates": 200,
        "non_financial_candidates": 100,
        "total": 300,
    }
    assert payload["source"]["whitelist_active_matches"] == 72
    assert payload["source"]["repealed_whitelist_excluded"] == 2
    assert payload["source"]["non_financial_selected_law_count"] == 100
    candidates = payload["candidates"]
    assert len(candidates) == 300
    assert len({row["candidate_id"] for row in candidates}) == 300
    assert Counter(row["scope_hint"] for row in candidates) == {
        "financial": 200,
        "non_financial": 100,
    }
    for row in candidates:
        assert row["law_name"]
        assert row["article_no"]
        assert row["law_url"]
        assert row["content_hash"]
        assert row["article_excerpt"]
        assert isinstance(row["char_count"], int)
        assert isinstance(row["quality_flags"], list)


def test_phase0_candidate_validation_has_no_errors() -> None:
    payload = json.loads(
        (
            BENCHMARKS / "phase0_pilot_candidates_validation.json"
        ).read_text(encoding="utf-8")
    )
    assert payload["counts"]["total"] == 300
    assert payload["counts"]["checked"] == 300
    assert payload["counts"]["errors"] == 0
    assert payload["errors"] == []
    assert "short_lt_80" in payload["counts"]["quality_flags"]


def test_phase0_whitelist_reconciliation_and_mapping() -> None:
    reconciliation = _read_csv(
        "phase0_financial_whitelist_reconciliation.csv"
    )
    mapping = _read_csv(
        "phase0_financial_whitelist_proposed_mapping.csv"
    )
    assert len(reconciliation) == 99
    assert len(mapping) == 99
    assert Counter(row["status"] for row in reconciliation) == {
        "exact": 74,
        "needs_review": 25,
    }
    assert Counter(row["action"] for row in mapping) == {
        "keep_exact": 72,
        "propose_alias": 11,
        "needs_legal_review": 7,
        "exclude_candidate": 8,
        "split_required": 1,
    }
    for row in mapping:
        if row["action"] == "propose_alias":
            assert row["proposed_law_name"]


def test_phase0_scope_verification_covers_all_active_laws() -> None:
    payload = json.loads(
        (
            BENCHMARKS / "phase0_scope_verification_all_laws.json"
        ).read_text(encoding="utf-8")
    )
    assert payload["counts"]["active"] == 8284
    assert payload["counts"]["whitelist"] == 72
    assert payload["counts"]["non_whitelist"] == 8212
    assert payload["counts"]["false_positives"] == 0
    assert payload["counts"]["false_negatives"] == 0
    assert {case["expected"] for case in payload["generic_cases"]} == {
        True,
        False,
    }


def test_phase0_spotcheck_sheet() -> None:
    rows = _read_csv("phase0_pilot_spotcheck_30.csv")
    assert len(rows) == 30
    assert Counter(row["scope_hint"] for row in rows) == {
        "financial": 15,
        "non_financial": 15,
    }
    assert len({row["law_name"] for row in rows}) == 30
    assert all(row["validation"] == "ok" for row in rows)
    assert all(row["article_content"] for row in rows)
    assert all("char_count" in row and "quality_flags" in row for row in rows)
