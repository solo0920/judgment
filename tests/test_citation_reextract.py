from __future__ import annotations

import importlib.util
import json
from pathlib import Path
from types import SimpleNamespace

import pytest
from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session

from judgment.judgment_import import build_citation_pattern, extract_citations, load_law_list
from judgment.models import Base, JudgmentDocument


def _load_script(name: str):
    path = Path(__file__).resolve().parents[1] / "scripts" / f"{name}.py"
    spec = importlib.util.spec_from_file_location(f"test_{name}", path)
    assert spec and spec.loader
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


reextract = _load_script("reextract_citations")


def _write_laws(path: Path) -> Path:
    path.write_text(
        "證券交易法\n銀行法\n公平交易法\n民法\n",
        encoding="utf-8",
    )
    return path


def _after_fields(full_text: str, laws_path: Path):
    law_list = load_law_list(laws_path)
    pattern = build_citation_pattern(law_list)
    result = extract_citations(full_text, pattern, law_names=law_list.names)
    citations = [dict(item) for item in result.citations]
    matched = list(result.matched_laws)
    return {
        "citations": citations,
        "matched_laws": matched,
        "matched_laws_text": "\n" + "\n".join(matched) + "\n",
        "citation_count": len(citations),
    }


def _make_db(tmp_path: Path, laws_path: Path):
    engine = create_engine(
        f"sqlite+pysqlite:///{tmp_path / 'test-reextract.db'}",
        future=True,
    )
    Base.metadata.create_all(engine)
    changed_text = (
        "依證券交易法第157條之1、第179條及同法第171條規定，"
        "並參銀行法第125條第1項、第136條之1。"
    )
    unchanged_text = "依銀行法第125條第1項規定。"
    unchanged = _after_fields(unchanged_text, laws_path)
    unrelated_text = "依民法第184條規定。"
    with Session(engine) as session:
        session.add_all(
            [
                JudgmentDocument(
                    jid="J-CHANGED",
                    full_text=changed_text,
                    content_hash="hash-changed",
                    citations=[
                        {
                            "law_name": "證券交易法",
                            "article_no": "第157條",
                            "text": "證券交易法第157條",
                        }
                    ],
                    matched_laws=["證券交易法"],
                    matched_laws_text="\n證券交易法\n",
                    citation_count=1,
                    court="最高法院",
                    court_normalized="最高法院",
                    title="違反證券交易法",
                    jdate="20250101",
                    is_current=True,
                    full_text_length=len(changed_text),
                ),
                JudgmentDocument(
                    jid="J-UNCHANGED",
                    full_text=unchanged_text,
                    content_hash="hash-unchanged",
                    citations=unchanged["citations"],
                    matched_laws=unchanged["matched_laws"],
                    matched_laws_text=unchanged["matched_laws_text"],
                    citation_count=unchanged["citation_count"],
                    court="最高法院",
                    court_normalized="最高法院",
                    title="銀行法",
                    jdate="20250202",
                    is_current=True,
                    full_text_length=len(unchanged_text),
                ),
                JudgmentDocument(
                    jid="J-OUTSIDE",
                    full_text=unrelated_text,
                    content_hash="hash-outside",
                    citations=[],
                    matched_laws=[],
                    matched_laws_text="\n\n",
                    citation_count=0,
                    court="最高法院",
                    court_normalized="最高法院",
                    title="民法",
                    jdate="20250303",
                    is_current=True,
                    full_text_length=len(unrelated_text),
                ),
            ]
        )
        session.commit()
    return engine, changed_text


def _snapshot(engine):
    with Session(engine) as session:
        rows = session.scalars(select(JudgmentDocument).order_by(JudgmentDocument.jid)).all()
        return {
            row.jid: {
                "citations": row.citations,
                "matched_laws": row.matched_laws,
                "matched_laws_text": row.matched_laws_text,
                "citation_count": row.citation_count,
                "full_text": row.full_text,
                "content_hash": row.content_hash,
                "updated_at": row.updated_at,
                "court": row.court,
                "title": row.title,
                "jdate": row.jdate,
            }
            for row in rows
        }


def test_reextract_dry_run_apply_backup_rollback_and_idempotence(tmp_path: Path):
    laws_path = _write_laws(tmp_path / "laws.md")
    engine, changed_text = _make_db(tmp_path, laws_path)
    manifest_path = tmp_path / "quality.json"
    manifest_path.write_text(
        json.dumps(
            {
                "manifest_version": 1,
                "profile": "quality_sample_v1",
                "manifest_hash": "test-hash",
                "judgments": [
                    {"jid": "J-CHANGED"},
                    {"jid": "J-UNCHANGED"},
                    {"jid": "J-MISSING"},
                ],
            },
            ensure_ascii=False,
        ),
        encoding="utf-8",
    )
    before = _snapshot(engine)

    dry_dir = tmp_path / "dry"
    dry = reextract.reextract_citations(
        scope="quality_sample_v1",
        manifest_path=manifest_path,
        mode="dry-run",
        report_dir=dry_dir,
        engine=engine,
        law_list_path=laws_path,
    )
    assert dry["summary"]["manifest_count"] == 3
    assert dry["summary"]["existing_processed"] == 2
    assert dry["summary"]["changed_count"] == 1
    assert dry["summary"]["unchanged_count"] == 1
    assert dry["summary"]["missing_count"] == 1
    assert dry["summary"]["added_pairs"] > 0
    assert "J-CHANGED" in dry["summary"]["index_impact_jids"]
    assert "J-UNCHANGED" not in dry["summary"]["index_impact_jids"]
    assert dry["parser_version"] == reextract.CITATION_PARSER_VERSION
    assert (dry_dir / "reextract-report.json").is_file()
    assert (dry_dir / "reextract-report.md").is_file()
    assert (dry_dir / "changes.jsonl").is_file()
    assert (dry_dir / "index-impact.json").is_file()
    assert (dry_dir / "handoff.jsonl").is_file()
    index_impact = json.loads((dry_dir / "index-impact.json").read_text())
    assert index_impact["jids"] == ["J-CHANGED"]
    handoff_lines = [
        json.loads(line)
        for line in (dry_dir / "handoff.jsonl").read_text().splitlines()
        if line
    ]
    assert {item["jid"] for item in handoff_lines} == {"J-CHANGED", "J-UNCHANGED"}
    assert all(item["parser_version"] == reextract.CITATION_PARSER_VERSION for item in handoff_lines)
    assert all(len(item["citations_hash"]) == 64 for item in handoff_lines)
    assert _snapshot(engine) == before

    apply_dir = tmp_path / "apply"
    apply_report = reextract.reextract_citations(
        scope="quality_sample_v1",
        manifest_path=manifest_path,
        mode="apply",
        report_dir=apply_dir,
        backup_dir=apply_dir,
        engine=engine,
        law_list_path=laws_path,
    )
    assert apply_report["summary"]["updated_count"] == 1
    assert apply_report["summary"]["changed_count"] == 1
    assert apply_report["summary"]["missing_count"] == 1
    assert (apply_dir / "backup.jsonl").is_file()
    after_apply = _snapshot(engine)
    assert after_apply["J-CHANGED"]["full_text"] == changed_text
    assert after_apply["J-CHANGED"]["content_hash"] == "hash-changed"
    assert after_apply["J-CHANGED"]["citations"] == _after_fields(changed_text, laws_path)["citations"]
    assert after_apply["J-CHANGED"]["matched_laws"] == ["證券交易法", "銀行法"]
    assert after_apply["J-CHANGED"]["citation_count"] > 1
    assert after_apply["J-CHANGED"]["updated_at"] == before["J-CHANGED"]["updated_at"]
    assert after_apply["J-UNCHANGED"] == before["J-UNCHANGED"]
    assert after_apply["J-OUTSIDE"] == before["J-OUTSIDE"]

    rollback_report = reextract.rollback_reextract(
        backup_path=apply_dir / "backup.jsonl",
        report_dir=apply_dir,
        engine=engine,
    )
    assert rollback_report["restored_count"] == 2
    assert _snapshot(engine) == before
    assert (apply_dir / "rollback-report.json").is_file()

    # Re-apply then re-apply again: second run must be idempotent.
    first = reextract.reextract_citations(
        scope="quality_sample_v1",
        manifest_path=manifest_path,
        mode="apply",
        report_dir=tmp_path / "apply-1",
        backup_dir=tmp_path / "apply-1",
        engine=engine,
        law_list_path=laws_path,
    )
    assert first["summary"]["updated_count"] == 1
    second = reextract.reextract_citations(
        scope="quality_sample_v1",
        manifest_path=manifest_path,
        mode="apply",
        report_dir=tmp_path / "apply-2",
        backup_dir=tmp_path / "apply-2",
        engine=engine,
        law_list_path=laws_path,
    )
    assert second["summary"]["updated_count"] == 0
    assert second["summary"]["changed_count"] == 0
    assert second["summary"]["unchanged_count"] == 2


def test_reextract_production_apply_requires_explicit_flag(tmp_path: Path, monkeypatch):
    laws_path = _write_laws(tmp_path / "laws.md")
    engine, _ = _make_db(tmp_path, laws_path)
    manifest_path = tmp_path / "quality.json"
    manifest_path.write_text(
        json.dumps(
            {
                "profile": "quality_sample_v1",
                "judgments": [{"jid": "J-CHANGED"}],
            }
        ),
        encoding="utf-8",
    )
    monkeypatch.setattr(
        reextract.Settings,
        "from_env",
        staticmethod(
            lambda: SimpleNamespace(
                database_url="postgresql+psycopg://prod.invalid/judgment",
                judgment_law_list=laws_path,
                judgment_data_dir=tmp_path,
            )
        ),
    )
    with pytest.raises(PermissionError):
        reextract.reextract_citations(
            scope="quality_sample_v1",
            manifest_path=manifest_path,
            mode="apply",
            report_dir=tmp_path / "blocked",
            engine=engine,
            database_url="postgresql+psycopg://prod.invalid/judgment",
            allow_production=False,
            law_list_path=laws_path,
        )
    with pytest.raises(PermissionError):
        reextract.rollback_reextract(
            backup_path=tmp_path / "missing.jsonl",
            engine=engine,
            database_url="postgresql+psycopg://prod.invalid/judgment",
            allow_production=False,
        )


def test_reextract_demo_raw_only_candidate_preview(tmp_path: Path):
    import duckdb

    laws_path = _write_laws(tmp_path / "laws.md")
    engine, _ = _make_db(tmp_path, laws_path)
    raw_full_text = "依證券交易法第157條之1規定。"
    cache_path = tmp_path / "demo.candidates.parquet"
    connection = duckdb.connect()
    try:
        connection.execute(
            "CREATE TABLE candidates(jid VARCHAR, full_text VARCHAR, raw_file VARCHAR, "
            "entry_index BIGINT, source_archive VARCHAR, content_hash VARCHAR)"
        )
        connection.execute(
            "INSERT INTO candidates VALUES (?, ?, ?, ?, ?, ?)",
            [
                "J-RAW-NEW",
                raw_full_text,
                "raw/test.parquet",
                1,
                "test.rar",
                "raw-hash",
            ],
        )
        connection.execute(
            f"COPY candidates TO '{cache_path}' (FORMAT PARQUET)"
        )
    finally:
        connection.close()
    manifest_path = tmp_path / "demo.json"
    manifest_path.write_text(
        json.dumps(
            {
                "manifest_version": 1,
                "profile": "demo_securities_v1",
                "manifest_hash": "demo-hash",
                "candidate_cache_path": str(cache_path),
                "new_import_jids": ["J-RAW-NEW"],
                "judgments": [
                    {
                        "jid": "J-RAW-NEW",
                        "in_postgres_current": False,
                    },
                    {
                        "jid": "J-CHANGED",
                        "in_postgres_current": True,
                    },
                ],
            },
            ensure_ascii=False,
        ),
        encoding="utf-8",
    )
    report_dir = tmp_path / "demo-dry"
    report = reextract.reextract_citations(
        scope="demo_securities_v1",
        manifest_path=manifest_path,
        mode="dry-run",
        report_dir=report_dir,
        engine=engine,
        law_list_path=laws_path,
        raw_cache_path=cache_path,
    )
    assert report["summary"]["new_import_count"] == 1
    assert report["summary"]["existing_processed"] == 1
    preview_lines = [
        json.loads(line)
        for line in (report_dir / "new-import-preview.jsonl").read_text().splitlines()
        if line
    ]
    assert preview_lines[0]["jid"] == "J-RAW-NEW"
    assert preview_lines[0]["citations_hash"]
    assert preview_lines[0]["parser_version"] == reextract.CITATION_PARSER_VERSION
