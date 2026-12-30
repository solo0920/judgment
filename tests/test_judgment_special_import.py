from __future__ import annotations

import json
import zipfile
from pathlib import Path

from sqlalchemy import create_engine, select
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from judgment.config import Settings
from judgment.db import init_db
from judgment.judgment_special_import import (
    import_special_documents,
    parse_special_document,
)
from judgment.models import JudgmentDocument, JudgmentImportRun


def _zip_json(path: Path, name: str, payload: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(path, "w") as archive:
        archive.writestr(
            name,
            json.dumps(payload, ensure_ascii=False).encode("utf-8"),
        )


def test_parse_interpretation_and_constitutional_judgment() -> None:
    interpretation = {
        "data": {
            "inte_no": "100",
            "inte_date": "1963/2/27 上午 12:00:00",
            "inte_issue": "公司法問題",
            "inte_desc": "[]　　解釋文內容",
            "inte_reason": "理由內容",
            "data_url": "https://example.test/inte/100",
        }
    }
    row = parse_special_document(
        interpretation,
        source_category="052",
        archive_name="釋字第100號.zip",
    )
    assert row is not None
    assert row["jid"] == "INTE,100"
    assert row["jdate"] == "19630227"
    assert row["jyear"] == "52"
    assert row["source_category"] == "052"
    assert row["title"] == "釋字第100號"
    assert "解釋文內容" in row["full_text"]
    assert row["court"] == "司法院"

    ruling = {
        "data": {
            "ruling_year": "111",
            "ruling_word": "憲判",
            "ruling_no": "10",
            "ruling_name": "警消人員獎懲案",
            "ruling_date": "2022/6/24 上午 12:00:00",
            "ruling_content": "主文內容",
            "ruling_reason": "理由內容",
            "data_url": "https://example.test/ruling/10",
        }
    }
    row = parse_special_document(
        ruling,
        source_category="053",
        archive_name="111年憲判字第10號.zip",
    )
    assert row is not None
    assert row["jid"] == "CONST,111,憲判,10"
    assert row["jdate"] == "20220624"
    assert row["jyear"] == "111"
    assert "主文內容" in row["full_text"]
    assert row["court"] == "憲法法庭"


def test_import_special_documents_into_shared_table(tmp_path: Path) -> None:
    data_dir = tmp_path / "judgments"
    _zip_json(
        data_dir / "raw_special" / "052" / "釋字第100號.zip",
        "大法官解釋-釋字第100號.json",
        {
            "data": {
                "inte_no": "100",
                "inte_date": "1963/2/27 上午 12:00:00",
                "inte_desc": "依銀行法第1條之解釋。",
            }
        },
    )
    _zip_json(
        data_dir / "raw_special" / "053" / "111年憲判字第10號.zip",
        "憲法法庭判決-111年憲判字第10號.json",
        {
            "data": {
                "ruling_year": "111",
                "ruling_word": "憲判",
                "ruling_no": "10",
                "ruling_date": "2022/6/24 上午 12:00:00",
                "ruling_content": "與刑法第1條有關。",
            }
        },
    )
    law_list = tmp_path / "laws.md"
    law_list.write_text("銀行法\n", encoding="utf-8")
    engine = create_engine(
        "sqlite+pysqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
        future=True,
    )
    init_db(engine)
    session_factory = sessionmaker(
        bind=engine, autoflush=False, expire_on_commit=False, future=True
    )
    settings = Settings(
        database_url="sqlite+pysqlite:///:memory:",
        law_data_dir=tmp_path / "laws",
        law_api_url="https://example.test/law",
        order_api_url="https://example.test/order",
        judgment_data_dir=data_dir,
        judgment_law_list=law_list,
        auto_create_schema=False,
    )

    summary = import_special_documents(
        settings=settings,
        law_list_path=law_list,
        session_factory=session_factory,
    )

    assert summary["status"] == "success"
    assert summary["archive_count"] == 2
    assert summary["added"] == 2
    with session_factory() as session:
        rows = {
            row.jid: row
            for row in session.scalars(select(JudgmentDocument)).all()
        }
        run = session.scalars(select(JudgmentImportRun)).one()
    assert set(rows) == {"INTE,100", "CONST,111,憲判,10"}
    assert rows["INTE,100"].source_category == "052"
    assert rows["INTE,100"].is_financial is True
    assert rows["INTE,100"].issue_month == ""
    assert rows["CONST,111,憲判,10"].source_category == "053"
    assert rows["CONST,111,憲判,10"].is_financial is False
    assert run.import_mode == "special"

    second = import_special_documents(
        settings=settings,
        law_list_path=law_list,
        session_factory=session_factory,
    )
    assert second["added"] == 0
    assert second["unchanged"] == 2
    engine.dispose()
