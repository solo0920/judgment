from __future__ import annotations

from types import SimpleNamespace
from pathlib import Path

from judgment.judgment_citations import (
    article_match_key,
    law_citations_for_record,
)
from judgment.judgment_import import (
    build_citation_pattern,
    extract_citations,
    load_law_list,
)


def _pattern(tmp_path: Path):
    path = tmp_path / "laws.md"
    path.write_text(
        "民法\n銀行法\n證券交易法\n公平交易法\n公司法\n保險法\n",
        encoding="utf-8",
    )
    return build_citation_pattern(load_law_list(path))


def _keys(result):
    return [(item["law_name"], item["article_no"]) for item in result.citations]


def test_subarticle_forms_normalize_to_same_canonical_key(tmp_path: Path) -> None:
    pattern = _pattern(tmp_path)
    for text in (
        "證券交易法第157條之1",
        "證券交易法第157之1條",
        "證券交易法第157-1條",
    ):
        result = extract_citations(text, pattern)
        assert _keys(result) == [("證券交易法", "第157-1條")]
        item = result.citations[0]
        assert item["source_text"] == text
        assert item["source_start"] == 0
        assert item["source_end"] == len(text)
        assert text[item["source_start"] : item["source_end"]] == item["source_text"]

    combined = extract_citations(
        "證券交易法第157條之1、證券交易法第157之1條、證券交易法第157-1條",
        pattern,
    )
    assert len(combined.citations) == 1
    assert article_match_key("第157之1條") == "第157-1條"
    assert article_match_key("第157-1條") == "第157-1條"


def test_parallel_and_cross_item_paragraph_lists(tmp_path: Path) -> None:
    pattern = _pattern(tmp_path)
    result = extract_citations("銀行法第125條、第136條之1", pattern)
    assert _keys(result) == [
        ("銀行法", "第125條"),
        ("銀行法", "第136-1條"),
    ]
    assert result.citations[1]["source_text"] == "第136條之1"

    result = extract_citations("銀行法第29條及第29條之1", pattern)
    assert _keys(result) == [
        ("銀行法", "第29-1條"),
        ("銀行法", "第29條"),
    ]

    result = extract_citations(
        "證券交易法第171條第1項第1款、第179條",
        pattern,
    )
    assert _keys(result) == [
        ("證券交易法", "第171條"),
        ("證券交易法", "第179條"),
    ]
    assert result.citations[1]["source_text"] == "第179條"
    assert "第1項" not in result.citations[1]["source_text"]

    result = extract_citations(
        "證券交易法第178條第1項第4款及第179條第1項",
        pattern,
    )
    assert _keys(result) == [
        ("證券交易法", "第178條"),
        ("證券交易法", "第179條"),
    ]
    assert result.citations[1]["source_text"] == "第179條第1項"

    # A different law name or a sentence boundary stops inheritance.
    result = extract_citations(
        "證券交易法第171條第1項第1款、公司法第23條",
        pattern,
    )
    assert _keys(result) == [
        ("公司法", "第23條"),
        ("證券交易法", "第171條"),
    ]
    result = extract_citations("證券交易法第171條。第179條", pattern)
    assert _keys(result) == [("證券交易法", "第171條")]


def test_inline_aliases_are_scoped_per_judgment(tmp_path: Path) -> None:
    pattern = _pattern(tmp_path)
    result = extract_citations(
        "證券交易法（下稱證交法）第171條，另依證交法第179條。",
        pattern,
    )
    assert _keys(result) == [
        ("證券交易法", "第171條"),
        ("證券交易法", "第179條"),
    ]
    assert result.citations[0]["source_text"] == "證券交易法（下稱證交法）第171條"
    assert result.citations[1]["source_text"] == "證交法第179條"

    result = extract_citations(
        "證券交易法（以下簡稱證交法）第171條；證交法第179條。",
        pattern,
    )
    assert _keys(result) == [
        ("證券交易法", "第171條"),
        ("證券交易法", "第179條"),
    ]

    # Alias definitions must not leak across separate judgments.
    assert extract_citations("證交法第171條", pattern).citations == ()

    result = extract_citations(
        "公平交易法(下稱公平法)第23條、公平法第35條",
        pattern,
    )
    assert _keys(result) == [
        ("公平交易法", "第23條"),
        ("公平交易法", "第35條"),
    ]

    # Conflicting aliases before use are ambiguous and must not be guessed.
    result = extract_citations(
        "證券交易法(下稱本法)第171條、銀行法(下稱本法)第29條、本法第1條",
        pattern,
    )
    assert _keys(result) == [
        ("證券交易法", "第171條"),
        ("銀行法", "第29條"),
    ]

    # A company alias is not a whitelist law alias.
    result = extract_citations(
        "公司法設立之有限公司(下稱甲公司)第23條",
        pattern,
    )
    assert result.citations == ()


def test_same_law_resolution_and_false_positive_guards(tmp_path: Path) -> None:
    pattern = _pattern(tmp_path)
    result = extract_citations(
        "證券交易法第155條第1項。同法第171條",
        pattern,
    )
    assert _keys(result) == [
        ("證券交易法", "第155條"),
        ("證券交易法", "第171條"),
    ]
    assert result.citations[1]["source_text"] == "同法第171條"

    result = extract_citations(
        "證券交易法第155條第1項。刑法第339條第1項、同法第342條第1項。",
        pattern,
    )
    assert _keys(result) == [("證券交易法", "第155條")]

    result = extract_citations(
        "證券交易法第155條第1項。所得稅法第89條第3項、同法第92條。",
        pattern,
    )
    assert _keys(result) == [("證券交易法", "第155條")]

    assert extract_citations("合同法第159條", pattern).citations == ()
    result = extract_citations(
        "證券交易法第155條。合同法第159條",
        pattern,
    )
    assert _keys(result) == [("證券交易法", "第155條")]


def test_source_offsets_unicode_and_dedupe(tmp_path: Path) -> None:
    pattern = _pattern(tmp_path)
    text = "㈱ 銀行法第１２５條；銀行法第 125 條"
    result = extract_citations(text, pattern)
    assert _keys(result) == [("銀行法", "第125條")]
    item = result.citations[0]
    assert item["source_start"] == 2
    assert item["source_text"] == "銀行法第１２５條"
    assert text[item["source_start"] : item["source_end"]] == item["source_text"]

    text = "e\u0301銀行法第184條"
    result = extract_citations(text, pattern)
    assert len(result.citations) == 1
    item = result.citations[0]
    assert item["source_start"] == 2
    assert item["source_text"] == "銀行法第184條"
    assert text[item["source_start"] : item["source_end"]] == item["source_text"]

    text = "銀行法第136條之1；銀行法第136-1條"
    result = extract_citations(text, pattern)
    assert _keys(result) == [("銀行法", "第136-1條")]
    item = result.citations[0]
    assert item["source_text"] == "銀行法第136條之1"
    assert item["source_start"] == 0


def test_source_metadata_does_not_leak_into_rag_payload() -> None:
    record = SimpleNamespace(
        full_text="依銀行法第125條第1項規定，另見第136條之1。",
        citations=[
            {
                "law_name": "銀行法",
                "article_no": "第125條",
                "text": "銀行法第125條",
                "source_text": "銀行法第125條",
                "source_start": 1,
                "source_end": 8,
            },
            {
                "law_name": "銀行法",
                "article_no": "第136-1條",
                "text": "銀行法第136-1條",
                "source_text": "第136條之1",
                "source_start": 19,
                "source_end": 25,
            },
        ],
    )
    citations = law_citations_for_record(record)
    assert [item["article_no"] for item in citations] == ["第125條", "第136-1條"]
    assert citations[0]["paragraphs"] == ["第1項"]
    for item in citations:
        assert "source_text" not in item
        assert "source_start" not in item
        assert "source_end" not in item
