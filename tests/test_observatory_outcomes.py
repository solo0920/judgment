from __future__ import annotations

from judgment.observatory_outcomes import (
    extract_outcome_fields,
    parse_chinese_number,
)
from judgment.observatory_rules import classify_title


def _row(full_text: str, title: str = "公共危險", court: str = "臺灣臺北地方法院") -> dict:
    return {
        "jid": "TEST,113,簡,1,20250101,1",
        "jdate": "20250101",
        "court": court,
        "court_normalized": court,
        "title": title,
        "full_text": full_text,
    }


def test_parse_chinese_numbers() -> None:
    assert parse_chinese_number("壹仟貳佰") == 1200
    assert parse_chinese_number("貳拾貳年") == 22
    assert parse_chinese_number("100萬") == 1_000_000
    assert parse_chinese_number("1,234") == 1234
    assert parse_chinese_number("陸月") == 6


def test_rule_l1_matches_known_title_keywords() -> None:
    assert classify_title("支付命令") == "非訟"
    assert classify_title("本票裁定") == "非訟"
    assert classify_title("交通裁決") == "行政"
    assert classify_title("公共危險") == "刑事"
    assert classify_title("損害賠償") == "民事"
    assert classify_title("憲法法庭") == "其他"


def test_main_section_ignores_reason_wording() -> None:
    text = (
        "臺灣臺北地方法院刑事判決\r\n"
        "113年度訴字第1號\r\n"
        "被告甲\r\n"
        "主  文\r\n"
        "甲犯竊盜罪，處有期徒刑陸月，如易科罰金，以新臺幣壹仟元折算壹日。\r\n"
        "    理  由\r\n"
        "一、被告雖辯稱無罪，惟查...\r\n"
    )
    result = extract_outcome_fields(_row(text, title="竊盜"))
    assert result["outcome"] == "有罪"
    assert result["sentence_months"] == 6
    assert result["extraction_method"] == "main_heading"
    assert result["main_text_start"] < result["main_text_end"]


def test_judged_as_follows_and_fine_probation() -> None:
    text = (
        "臺灣臺北地方法院刑事判決\r\n"
        "被告乙\r\n"
        "上列被告因公共危險案件，本院判決如下：\r\n"
        "主文\r\n"
        "乙犯不能安全駕駛動力交通工具罪，處有期徒刑貳月，併科罰金新臺幣參萬元，"
        "緩刑貳年。\r\n"
        "事實及理由\r\n"
        "一、上開犯罪事實，業據被告坦承不諱。\r\n"
    )
    result = extract_outcome_fields(_row(text, title="公共危險"))
    assert result["outcome"] == "有罪"
    assert result["sentence_months"] == 2
    assert result["fine_amount"] == 30_000
    assert result["probation_years"] == 2.0
    assert "緩刑" in result["disposition_types"]
    assert "罰金" in result["disposition_types"]


def test_payment_order_and_promissory_note() -> None:
    pay = (
        "臺灣彰化地方法院支付命令\r\n"
        "114年度司促字第1008號\r\n"
        "債  權  人  甲\r\n"
        "債  務  人  乙\r\n"
        "一、債務人應向債權人給付新臺幣肆萬伍仟壹佰陸拾捌元及利息。\r\n"
        "中    華    民    國    114    年    1    月    1    日\r\n"
    )
    pay_result = extract_outcome_fields(_row(pay, title="支付命令"))
    assert pay_result["outcome"] == "准許"
    assert pay_result["l1"] == "非訟"
    assert "債務人" in pay_result["party_roles"]

    note = (
        "臺灣嘉義地方法院民事裁定\r\n"
        "112年度司票字第912號\r\n"
        "主  文\r\n"
        "相對人簽發之本票准予強制執行。\r\n"
        "    理  由\r\n"
        "一、本件聲請核與票據法第123條相符。\r\n"
    )
    note_result = extract_outcome_fields(_row(note, title="本票裁定"))
    assert note_result["outcome"] == "准許"


def test_civil_partial_grant_and_appeal() -> None:
    text = (
        "臺灣臺北地方法院民事判決\r\n"
        "原告甲\r\n被告乙\r\n"
        "被告應給付原告新臺幣壹萬元。\r\n"
        "原告其餘之訴駁回。\r\n"
        "訴訟費用由被告負擔。\r\n"
        "事實及理由\r\n"
        "一、...\r\n"
    )
    result = extract_outcome_fields(_row(text, title="損害賠償"))
    assert result["outcome"] == "部分准許"
    assert "民事給付" in result["disposition_types"]

    appeal = (
        "臺灣高等法院民事判決\r\n"
        "上  訴  人  甲\r\n"
        "上訴駁回。\r\n"
        "第二審訴訟費用由上訴人負擔。\r\n"
        "    理  由\r\n"
        "一、...\r\n"
    )
    appeal_result = extract_outcome_fields(
        _row(appeal, title="損害賠償", court="臺灣高等法院")
    )
    assert appeal_result["outcome"] == "駁回上訴"
    assert appeal_result["appeal_result"] == "駁回上訴"


def test_administrative_and_separate_appeal() -> None:
    text = (
        "臺灣臺北高等行政法院判決\r\n"
        "原告之訴駁回。\r\n"
        "訴訟費用由原告負擔。\r\n"
        "    理  由\r\n"
        "一、...\r\n"
    )
    result = extract_outcome_fields(
        _row(text, title="交通裁決", court="臺北高等行政法院")
    )
    assert result["outcome"] == "駁回"
    assert result["procedure"] == "行政"


def test_confiscation_and_appeal_wording() -> None:
    text = (
        "臺灣高等法院刑事判決\r\n"
        "原判決撤銷，發回臺灣高等法院。\r\n"
        "    理  由\r\n"
        "一、...\r\n"
    )
    result = extract_outcome_fields(_row(text, title="詐欺", court="臺灣高等法院"))
    assert result["outcome"] == "發回更審"
    assert result["appeal_result"] == "發回更審"
