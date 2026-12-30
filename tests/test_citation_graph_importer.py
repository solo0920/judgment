from __future__ import annotations

from pathlib import Path

import pytest
from sqlalchemy.orm import Session

from judgment.graph.importer import (
    GraphImportError,
    ProfileMismatchError,
    build_projection,
    import_citation_graph,
    load_graph_source,
    write_projection_to_neo4j,
)
from judgment.graph.ontology import article_uid, law_uid
from judgment.models import (
    Base,
    JudgmentDocument,
    LawArticleVersion,
    LawDatasetVersion,
    LawDocument,
)

from tests.graph_helpers import (
    assert_safe_test_database_url,
    make_sqlite_engine,
    neo4j_test_driver,
)


def _seed_source(engine):
    assert_safe_test_database_url(engine.url.render_as_string(hide_password=False))
    Base.metadata.create_all(engine)
    with Session(engine) as session:
        law_version = LawDatasetVersion(
            source_type="law",
            source_url="https://example.test/law",
            update_date="20260101",
            version_code="v1",
            content_sha256="a" * 64,
            raw_json_sha256="b" * 64,
            zip_sha256="c" * 64,
            zip_path="/tmp/law.zip",
            parquet_path="/tmp/law.parquet",
            is_current=True,
        )
        order_version = LawDatasetVersion(
            source_type="order",
            source_url="https://example.test/order",
            update_date="20260101",
            version_code="v1",
            content_sha256="d" * 64,
            raw_json_sha256="e" * 64,
            zip_sha256="f" * 64,
            zip_path="/tmp/order.zip",
            parquet_path="/tmp/order.parquet",
            is_current=True,
        )
        session.add_all([law_version, order_version])
        session.flush()
        law = LawDocument(
            source_type="law",
            law_key="證券交易法",
            law_name="證券交易法",
            content_hash="lawhash",
            first_seen_version_id=law_version.id,
            last_seen_version_id=law_version.id,
            is_current=True,
        )
        bank = LawDocument(
            source_type="law",
            law_key="銀行法",
            law_name="銀行法",
            content_hash="bankhash",
            first_seen_version_id=law_version.id,
            last_seen_version_id=law_version.id,
            is_current=True,
        )
        order = LawDocument(
            source_type="order",
            law_key="某命令",
            law_name="某命令",
            content_hash="orderhash",
            first_seen_version_id=order_version.id,
            last_seen_version_id=order_version.id,
            is_current=True,
        )
        session.add_all([law, bank, order])
        session.flush()
        session.add_all(
            [
                LawArticleVersion(
                    law_id=law.id,
                    law_key="證券交易法",
                    law_version_id=law_version.id,
                    article_key="第157-1條",
                    article_type="A",
                    article_no="第157條之1",
                    article_index=1,
                    content_hash="a1",
                ),
                LawArticleVersion(
                    law_id=law.id,
                    law_key="證券交易法",
                    law_version_id=law_version.id,
                    article_key="第1條",
                    article_type="A",
                    article_no="第1條",
                    article_index=2,
                    content_hash="a2",
                ),
                LawArticleVersion(
                    law_id=law.id,
                    law_key="證券交易法",
                    law_version_id=law_version.id,
                    article_key="chapter-1",
                    article_type="C",
                    article_no="",
                    article_index=0,
                    content_hash="c1",
                ),
                LawArticleVersion(
                    law_id=bank.id,
                    law_key="銀行法",
                    law_version_id=law_version.id,
                    article_key="第125條",
                    article_type="A",
                    article_no="第125條",
                    article_index=1,
                    content_hash="b1",
                ),
            ]
        )
        session.add_all(
            [
                JudgmentDocument(
                    jid="J1",
                    full_text="依證券交易法第157條之1、第171條及銀行法第125條。",
                    content_hash="jhash1",
                    citations=[
                        {
                            "law_name": "證券交易法",
                            "article_no": "第157-1條",
                            "text": "證券交易法第157-1條",
                        },
                        {
                            "law_name": "證券交易法",
                            "article_no": "第157-1條",
                            "text": "重複引用",
                        },
                        {
                            "law_name": "證券交易法",
                            "article_no": "第999條",
                            "text": "證券交易法第999條",
                        },
                        {
                            "law_name": "不存在法",
                            "article_no": "第1條",
                            "text": "不存在法第1條",
                        },
                        {
                            "law_name": "銀行法",
                            "article_no": "",
                            "text": "銀行法章節",
                        },
                    ],
                    matched_laws=["證券交易法", "銀行法"],
                    matched_laws_text="\n證券交易法\n銀行法\n",
                    citation_count=5,
                    court_normalized="最高法院",
                    jdate="20260101",
                    is_current=True,
                ),
                JudgmentDocument(
                    jid="J2",
                    full_text="依銀行法第125條。",
                    content_hash="jhash2",
                    citations=[
                        {
                            "law_name": "銀行法",
                            "article_no": "第125條",
                            "text": "銀行法第125條",
                        }
                    ],
                    matched_laws=["銀行法"],
                    matched_laws_text="\n銀行法\n",
                    citation_count=1,
                    is_current=True,
                ),
            ]
        )
        session.commit()


def test_projection_excludes_chapters_dedupes_and_reports_unresolved(tmp_path: Path) -> None:
    engine = make_sqlite_engine(tmp_path)
    _seed_source(engine)
    source = load_graph_source(engine, ["J1", "J2", "MISSING"])
    projection = build_projection(
        source, profile="quality_sample_v1", run_id="run-1", imported_at="2026-01-01T00:00:00Z"
    )
    assert projection["summary"]["laws"] == 3
    assert projection["summary"]["articles"] == 3
    assert projection["summary"]["excluded_chapter_rows"] == 1
    assert projection["summary"]["judgments"] == 2
    assert projection["summary"]["cites"] == 2
    assert projection["summary"]["missing_manifest_jids"] == 1
    assert projection["missing_manifest_jids"] == ["J1", "J2", "MISSING"][-1:]
    assert len(projection["unresolved"]) == 3
    assert {item["reason"] for item in projection["unresolved"]} == {
        "article_not_found",
        "law_not_found",
        "non_article_heading",
    }
    cites = {(item["jid"], item["article_uid"]): item for item in projection["cites"]}
    key = ("J1", article_uid("law", "證券交易法", "第157-1條"))
    assert len(cites[key]["citation_texts"]) == 2
    assert "重複引用" in cites[key]["citation_texts"]
    for node in projection["judgments"]:
        assert "citation_count" not in node
    for item in projection["cites"]:
        assert len(item["citation_texts"]) == len(set(item["citation_texts"]))

    dry = import_citation_graph(
        engine=engine,
        manifest={"profile": "quality_sample_v1", "judgments": [{"jid": "J1"}, {"jid": "J2"}]},
        profile="quality_sample_v1",
        dry_run=True,
        output_dir=tmp_path / "report",
        run_id="dry-1",
    )
    assert dry["mode"] == "dry-run"
    assert dry["summary"]["cites"] == 2
    assert Path(dry["outputs"]["unresolved_jsonl"]).is_file()
    assert Path(dry["outputs"]["unresolved_csv"]).is_file()
    assert Path(dry["outputs"]["unresolved_summary"]).is_file()


def test_projection_rejects_profile_mismatch(tmp_path: Path) -> None:
    engine = make_sqlite_engine(tmp_path)
    _seed_source(engine)
    with pytest.raises(ProfileMismatchError):
        import_citation_graph(
            engine=engine,
            manifest={"profile": "demo_securities_v1", "judgments": [{"jid": "J1"}]},
            profile="quality_sample_v1",
            dry_run=True,
        )


def test_neo4j_import_idempotence_incremental_cleanup_and_profile_guard(tmp_path: Path) -> None:
    driver = neo4j_test_driver()
    if driver is None:
        pytest.skip("NEO4J_TEST_URI/NEO4J_TEST_PASSWORD not configured")
    engine = make_sqlite_engine(tmp_path)
    try:
        _seed_source(engine)
        source = load_graph_source(engine, ["J1", "J2"])
        projection = build_projection(source, profile="demo_securities_v1", run_id="r1")
        counts1 = write_projection_to_neo4j(driver, projection, profile="demo_securities_v1")
        counts2 = write_projection_to_neo4j(driver, projection, profile="demo_securities_v1")
        assert counts1["Law"] == 3
        assert counts1["Article"] == 3
        assert counts1["Judgment"] == 2
        assert counts1["PART_OF"] == 3
        assert counts1["CITES"] == 2
        assert counts1["duplicate_cites"] == 0
        assert counts1["orphan_articles"] == 0
        assert counts1 == counts2

        # Profile mismatch guard: container already has demo marker.
        with pytest.raises(ProfileMismatchError):
            write_projection_to_neo4j(driver, projection, profile="quality_sample_v1")

        # Incremental removal: J2 removed, changed citation hash updates J1 edges.
        with Session(engine) as session:
            row = session.query(JudgmentDocument).filter(JudgmentDocument.jid == "J1").one()
            row.citations = [
                {"law_name": "銀行法", "article_no": "第125條", "text": "銀行法第125條"}
            ]
            row.content_hash = "jhash1-new"
            row.is_current = True
            j2 = session.query(JudgmentDocument).filter(JudgmentDocument.jid == "J2").one()
            j2.is_current = False
            session.commit()
        changed_source = load_graph_source(engine, ["J1", "J2"])
        changed = build_projection(changed_source, profile="demo_securities_v1", run_id="r2")
        counts3 = write_projection_to_neo4j(driver, changed, profile="demo_securities_v1")
        assert counts3["Judgment"] == 1
        assert counts3["CITES"] == 1
        assert counts3["duplicate_cites"] == 0
        with driver.session() as session:
            row = session.run(
                "MATCH (j:Judgment {jid:'J1'}) RETURN j.content_hash AS h, j.citations_hash AS ch"
            ).single()
            assert row["h"] == "jhash1-new"
            assert row["ch"]

        # Remove/disable a formal article (turn it into a chapter row): stale
        # Article, PART_OF, and CITES relationships must be cleaned up.
        with Session(engine) as session:
            bank_article = (
                session.query(LawArticleVersion)
                .filter(LawArticleVersion.article_no == "第125條")
                .one()
            )
            bank_article.article_type = "C"
            session.commit()
        disabled_source = load_graph_source(engine, ["J1"])
        disabled = build_projection(
            disabled_source, profile="demo_securities_v1", run_id="r3"
        )
        counts4 = write_projection_to_neo4j(
            driver, disabled, profile="demo_securities_v1"
        )
        assert counts4["Article"] == 2
        assert counts4["PART_OF"] == 2
        assert counts4["CITES"] == 0
        assert counts4["orphan_articles"] == 0
        assert counts4["duplicate_cites"] == 0
    finally:
        driver.close()


def test_import_totals_and_no_citation_count_property_in_projection(tmp_path: Path) -> None:
    engine = make_sqlite_engine(tmp_path)
    _seed_source(engine)
    source = load_graph_source(engine, ["J1"])
    projection = build_projection(source, profile="quality_sample_v1", run_id="r")
    assert projection["summary"]["part_of"] == projection["summary"]["articles"]
    assert projection["summary"]["laws"] == 3
    assert law_uid("law", "證券交易法")
    assert all("citation_count" not in row for row in projection["laws"])
    assert all("citation_count" not in row for row in projection["articles"])
    assert all("citation_count" not in row for row in projection["judgments"])
    assert all("citation_count" not in row for row in projection["cites"])
    # duplicate normalized article key rejection
    source.duplicate_article_keys = [("law", "證券交易法", "第157-1條")]
    with pytest.raises(GraphImportError):
        build_projection(source, profile="quality_sample_v1", run_id="r")
