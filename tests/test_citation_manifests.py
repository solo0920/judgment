from __future__ import annotations

import importlib.util
from pathlib import Path


def _load_script(name: str):
    path = Path(__file__).resolve().parents[1] / "scripts" / f"{name}.py"
    spec = importlib.util.spec_from_file_location(f"test_{name}", path)
    assert spec and spec.loader
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


manifests = _load_script("build_citation_manifests")


def _synthetic_pool():
    rows = []
    for index in range(150):
        rows.append(
            {
                "id": index + 1,
                "jid": f"SEC-{index:04d}",
                "matched_laws": ["證券交易法"],
                "matched_laws_text": "\n證券交易法\n",
                "citations": [
                    {
                        "law_name": "證券交易法",
                        "article_no": "第1條",
                    }
                ],
                "citation_count": 1,
            }
        )
    for index in range(250):
        rows.append(
            {
                "id": 1000 + index,
                "jid": f"MULTI-{index:04d}",
                "matched_laws": ["民法", "銀行法"],
                "matched_laws_text": "\n民法\n銀行法\n",
                "citations": [
                    {"law_name": "民法", "article_no": "第184條"},
                    {"law_name": "銀行法", "article_no": "第125條"},
                ],
                "citation_count": 2,
            }
        )
    for index in range(200):
        rows.append(
            {
                "id": 2000 + index,
                "jid": f"HIGH-{index:04d}",
                "matched_laws": ["民法"],
                "matched_laws_text": "\n民法\n",
                "citations": [
                    {"law_name": "民法", "article_no": "第184條"},
                    {"law_name": "民法", "article_no": f"第{300 + index}條"},
                ],
                "citation_count": 2,
            }
        )
    for index in range(100):
        rows.append(
            {
                "id": 3000 + index,
                "jid": f"SINGLE-{index:04d}",
                "matched_laws": ["銀行法"],
                "matched_laws_text": "\n銀行法\n",
                "citations": [
                    {"law_name": "銀行法", "article_no": f"第{500 + index}條"}
                ],
                "citation_count": 1,
            }
        )
    for index in range(300):
        rows.append(
            {
                "id": 4000 + index,
                "jid": f"GENERAL-{index:04d}",
                "matched_laws": ["民法"],
                "matched_laws_text": "\n民法\n",
                "citations": [
                    {"law_name": "民法", "article_no": f"第{1000 + index}條"},
                    {"law_name": "民法", "article_no": f"第{2000 + index}條"},
                ],
                "citation_count": 2,
            }
        )
    return rows


def test_quality_sample_selection_is_unique_stratified_and_seeded():
    pool = _synthetic_pool()
    first = manifests.select_quality_sample(pool, seed=20261229)
    second = manifests.select_quality_sample(pool, seed=20261229)
    assert first["layer_counts"] == {
        "securities_law_crosscheck": 150,
        "multi_law_or_multi_citation": 250,
        "high_frequency_article_citation": 200,
        "single_law_single_citation": 100,
        "remaining_general": 300,
    }
    assert first["judgments"] == second["judgments"]
    jids = [item["jid"] for item in first["judgments"]]
    assert len(jids) == 1000
    assert len(set(jids)) == 1000
    assert all(item["fallback_filled"] == 0 for item in first["layers"])
    assert [item["priority"] for item in first["layers"]] == [1, 2, 3, 4, 5]
    assert first["top_articles"][0]["law_name"] == "民法"
    assert first["top_articles"][0]["article_no"] == "第184條"
    assert sum(1 for item in first["judgments"] if item["layer"] == "securities_law_crosscheck") == 150
    assert sum(1 for item in first["judgments"] if item["jid"].startswith("SEC-")) == 150
