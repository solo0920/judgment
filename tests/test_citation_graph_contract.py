from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ONTOLOGY_PATH = ROOT / "specs" / "015-citation-graph" / "contracts" / "ontology.json"
SPEC_PATH = ROOT / "specs" / "015-citation-graph" / "spec.md"
PLAN_PATH = ROOT / "specs" / "015-citation-graph" / "plan.md"


def _ontology() -> dict:
    return json.loads(ONTOLOGY_PATH.read_text(encoding="utf-8"))


def test_ontology_classes_relations_and_keys_match_contract() -> None:
    ontology = _ontology()
    classes = {item["name"]: item for item in ontology["classes"]}
    assert set(classes) == {"Law", "Article", "Judgment"}
    assert classes["Law"]["unique_key"] == ["source_type", "law_key"]
    assert classes["Article"]["unique_key"] == [
        "source_type",
        "law_key",
        "article_match_key",
    ]
    assert classes["Judgment"]["unique_key"] == ["jid"]

    relationships = {
        item["type"]: item for item in ontology["relationships"]
    }
    assert set(relationships) == {"PART_OF", "CITES"}
    assert relationships["PART_OF"]["from"] == "Article"
    assert relationships["PART_OF"]["to"] == "Law"
    assert relationships["PART_OF"]["unique_key"] == ["article_uid", "law_uid"]
    assert relationships["CITES"]["from"] == "Judgment"
    assert relationships["CITES"]["to"] == "Article"
    assert relationships["CITES"]["unique_key"] == ["jid", "article_uid"]
    assert "citation_texts" in relationships["CITES"]["properties"]
    assert "violation" in relationships["CITES"]["semantic_warning"].lower()


def test_ontology_has_no_citation_count_property_anywhere() -> None:
    ontology = _ontology()
    for class_item in ontology["classes"]:
        assert "citation_count" not in class_item["properties"]
    for relation in ontology["relationships"]:
        assert "citation_count" not in relation["properties"]
    assert "citation_count" in ontology["semantics"]["citation_count_semantics"]


def test_ontology_article_filter_excludes_chapter_headings() -> None:
    ontology = _ontology()
    article_source = next(
        item["source"]
        for item in ontology["classes"]
        if item["name"] == "Article"
    )
    assert any("article_type = 'A'" in item for item in article_source["filter"])
    assert "C" in article_source["excluded_rows"]


def test_ontology_unresolved_reasons_and_profiles_are_versioned() -> None:
    ontology = _ontology()
    reason_codes = {
        item["code"] for item in ontology["resolution"]["unresolved_reasons"]
    }
    assert reason_codes == {
        "malformed_citation",
        "law_not_found",
        "law_ambiguous",
        "article_not_found",
        "non_article_heading",
        "article_ambiguous",
        "judgment_not_current",
        "source_missing",
    }
    profiles = ontology["projection_profiles"]
    assert set(profiles) == {"quality_sample_v1", "demo_securities_v1"}
    quality = profiles["quality_sample_v1"]["neo4j_isolation"]
    demo = profiles["demo_securities_v1"]["neo4j_isolation"]
    assert quality["container_service"] != demo["container_service"]
    assert quality["volume"] != demo["volume"]
    assert quality["bolt_endpoint"] != demo["bolt_endpoint"]
    assert quality["served_by_graph_api"] is False
    assert demo["served_by_graph_api"] is True
    assert sum(
        item["count"]
        for item in profiles["quality_sample_v1"]["required_strata"]
    ) == 1000


def test_spec_and_plan_reference_same_ontology_terms() -> None:
    spec = SPEC_PATH.read_text(encoding="utf-8")
    plan = PLAN_PATH.read_text(encoding="utf-8")
    for term in (
        "Law",
        "Article",
        "Judgment",
        "PART_OF",
        "CITES",
        "malformed_citation",
        "law_not_found",
        "law_ambiguous",
        "article_not_found",
        "non_article_heading",
        "article_ambiguous",
        "judgment_not_current",
        "source_missing",
    ):
        assert term in spec
        assert term in plan
