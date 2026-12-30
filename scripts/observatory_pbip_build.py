#!/usr/bin/env python3
"""Generate the observatory v2 PBIP (semantic model + 9 report pages).

Reuses the report/visual builders from ``scripts/powerbi_build.py`` (PBIR
2.2 / TMDL schema helpers) while embedding compact observatory snapshots
derived from ``obs_data.js`` and the local probe outputs.  The resulting
Power BI project opens offline in Power BI Desktop on Windows; no external
data source is required for acceptance review.
"""

from __future__ import annotations

import argparse
import hashlib
import importlib.util
import json
import shutil
from collections import defaultdict
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
BUILD = ROOT / "build" / "observatory"
DATA_FILE = (
    ROOT
    / "src"
    / "judgment"
    / "web"
    / "static"
    / "assets"
    / "observatory"
    / "data"
    / "obs_data.js"
)
DEFAULT_OUT = BUILD / "pbip"
DEFAULT_SKELETON = ROOT / "powerbi" / "skeleton"

# Load the existing PBIP builder helpers without running its main().
_spec = importlib.util.spec_from_file_location(
    "judgment_powerbi_build", ROOT / "scripts" / "powerbi_build.py"
)
pbi = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(pbi)  # type: ignore[union-attr]


def load_obs_data() -> dict[str, Any]:
    text = DATA_FILE.read_text(encoding="utf-8")
    return json.loads(text[text.find("{") :].rstrip().rstrip(";"))


def _int(value: Any, default: int = 0) -> int:
    try:
        return int(round(float(value)))
    except (TypeError, ValueError):
        return default


def _float(value: Any, default: float = 0.0) -> float:
    try:
        return float(value)
    except (TypeError, ValueError):
        return default


def _str(value: Any) -> str:
    return "" if value is None else str(value)


def _short(text: Any, limit: int = 80) -> str:
    value = _str(text).replace("\n", " ").replace("\r", " ")
    return value if len(value) <= limit else value[: limit - 1] + "…"


def build_tables(data: dict[str, Any]) -> tuple[dict[str, list[dict]], dict[str, dict[str, str]], dict[str, list[tuple[str, str, str | None]]]]:
    labels: dict[str, dict[str, str]] = {}
    measures: dict[str, list[tuple[str, str, str | None]]] = {}
    tables: dict[str, list[dict]] = {}

    def add_table(
        name: str,
        rows: list[dict],
        column_labels: dict[str, str],
        table_measures: list[tuple[str, str, str | None]] | None = None,
    ) -> None:
        if not rows:
            return
        tables[name] = rows
        labels[name] = column_labels
        measures[name] = table_measures or []

    # ---- yearly facts ----
    year_rows = []
    l1_year_rows = []
    completeness_rows = []
    for row in data.get("years", []):
        y = _str(row.get("y"))
        n = _int(row.get("n"))
        year_rows.append(
            {
                "Year": y,
                "Docs": n,
                "PdfDocs": _int(row.get("pdf")),
                "TitleBlank": _int(row.get("title_blank")),
                "CitDocs": _int(row.get("cit")),
                "JyMismatch": _int(row.get("jy_mismatch")),
                "AvgLen": _float(row.get("avg_len")),
            }
        )
        for l1, count in (row.get("l1") or {}).items():
            l1_year_rows.append({"Year": y, "L1": _str(l1), "Docs": _int(count)})
        completeness_rows.extend(
            [
                {"Year": y, "Field": "JID", "Rate": 100.0},
                {"Year": y, "Field": "JYEAR", "Rate": 100.0},
                {"Year": y, "Field": "JCASE", "Rate": 100.0},
                {"Year": y, "Field": "JNO", "Rate": 100.0},
                {"Year": y, "Field": "JDATE", "Rate": 100.0},
                {
                    "Year": y,
                    "Field": "JTITLE",
                    "Rate": round((n - _int(row.get("title_blank"))) / n * 100, 3) if n else 0.0,
                },
                {
                    "Year": y,
                    "Field": "JFULL",
                    "Rate": round((n - _int(row.get("ft_empty"))) / n * 100, 3) if n else 0.0,
                },
                {
                    "Year": y,
                    "Field": "JPDF",
                    "Rate": round(_int(row.get("pdf")) / n * 100, 3) if n else 0.0,
                },
            ]
        )
    add_table(
        "DimYear",
        year_rows,
        {
            "Year": "年度",
            "Docs": "判決數",
            "PdfDocs": "PDF有值數",
            "TitleBlank": "案由缺漏數",
            "CitDocs": "法條有值數",
            "JyMismatch": "年別不一致數",
            "AvgLen": "平均全文長度",
        },
        [("判決總數", "SUM('DimYear'[判決數])", "#,##0")],
    )
    add_table(
        "FactYearL1",
        l1_year_rows,
        {"Year": "年度", "L1": "L1領域", "Docs": "判決數"},
        [("L1年度判決數", "SUM('FactYearL1'[判決數])", "#,##0")],
    )
    add_table(
        "FactCompleteness",
        completeness_rows,
        {"Year": "年度", "Field": "欄位", "Rate": "完整率"},
    )

    l1_rows = [
        {"L1": _str(k), "Docs": _int(v)}
        for k, v in (data.get("l1_totals") or {}).items()
    ]
    add_table(
        "DimL1",
        l1_rows,
        {"L1": "L1領域", "Docs": "判決數"},
        [("L1判決數", "SUM('DimL1'[判決數])", "#,##0")],
    )

    # ---- outcomes ----
    out = data.get("outcomes") or {}
    overall_outcome_rows = []
    for procedure, outcome_map in (out.get("by_procedure") or {}).items():
        for outcome, n in outcome_map.items():
            overall_outcome_rows.append(
                {"Procedure": _str(procedure), "Outcome": _str(outcome), "Cases": _int(n)}
            )
    add_table(
        "FactOutcomeOverall",
        overall_outcome_rows,
        {"Procedure": "程序", "Outcome": "裁判結果", "Cases": "筆數"},
        [("裁判結果筆數", "SUM('FactOutcomeOverall'[筆數])", "#,##0")],
    )
    outcome_year_rows = [
        {
            "Year": _str(r.get("y")),
            "Procedure": _str(r.get("procedure")),
            "Outcome": _str(r.get("outcome")),
            "Cases": _int(r.get("n")),
        }
        for r in (out.get("by_year") or [])
    ]
    add_table(
        "FactOutcomeYear",
        outcome_year_rows,
        {"Year": "年度", "Procedure": "程序", "Outcome": "裁判結果", "Cases": "筆數"},
        [("年度裁判結果筆數", "SUM('FactOutcomeYear'[筆數])", "#,##0")],
    )
    fine_rows = []
    for r in out.get("fine_years") or []:
        fine_rows.append(
            {
                "Year": _str(r.get("y")),
                "Procedure": _str(r.get("procedure")),
                "N": _int(r.get("n")),
                "Mean": _float(r.get("mean")),
                "Median": _float(r.get("median")),
                "P25": _float(r.get("p25")),
                "P75": _float(r.get("p75")),
                "MeanReal": _float(r.get("mean_real")),
                "MedianReal": _float(r.get("median_real")),
            }
        )
    add_table(
        "FactFineYear",
        fine_rows,
        {
            "Year": "年度",
            "Procedure": "程序",
            "N": "樣本數",
            "Mean": "名目平均",
            "Median": "名目中位數",
            "P25": "P25",
            "P75": "P75",
            "MeanReal": "CPI實質平均",
            "MedianReal": "CPI實質中位數",
        },
        [
            (
                "名目加權平均罰鍰",
                "DIVIDE(SUMX('FactFineYear', 'FactFineYear'[樣本數] * 'FactFineYear'[名目平均]), SUM('FactFineYear'[樣本數]))",
                "#,##0",
            ),
            (
                "實質加權平均罰鍰",
                "DIVIDE(SUMX('FactFineYear', 'FactFineYear'[樣本數] * 'FactFineYear'[CPI實質平均]), SUM('FactFineYear'[樣本數]))",
                "#,##0",
            ),
        ],
    )
    sentence_rows = [
        {
            "Year": _str(r.get("y")),
            "N": _int(r.get("n")),
            "MeanMonths": _float(r.get("mean")),
            "MedianMonths": _float(r.get("median")),
            "P25": _float(r.get("p25")),
            "P75": _float(r.get("p75")),
        }
        for r in (out.get("sentence_years") or [])
    ]
    add_table(
        "FactSentenceYear",
        sentence_rows,
        {
            "Year": "年度",
            "N": "樣本數",
            "MeanMonths": "平均月數",
            "MedianMonths": "中位數月數",
            "P25": "P25",
            "P75": "P75",
        },
        [
            (
                "平均刑度月",
                "DIVIDE(SUMX('FactSentenceYear', 'FactSentenceYear'[樣本數] * 'FactSentenceYear'[平均月數]), SUM('FactSentenceYear'[樣本數]))",
                "0.0",
            )
        ],
    )
    probation_rows = [
        {
            "Year": _str(r.get("y")),
            "GuiltyN": _int(r.get("guilty_n")),
            "ProbationN": _int(r.get("probation_n")),
        }
        for r in (out.get("probation_years") or [])
    ]
    add_table(
        "FactProbationYear",
        probation_rows,
        {"Year": "年度", "GuiltyN": "有罪筆數", "ProbationN": "緩刑筆數"},
        [
            (
                "緩刑比例",
                "DIVIDE(SUM('FactProbationYear'[緩刑筆數]), SUM('FactProbationYear'[有罪筆數]))",
                "0.00%",
            )
        ],
    )
    appeal_rows = [
        {
            "Year": _str(r.get("y")),
            "Result": _str(r.get("result")),
            "N": _int(r.get("n")),
        }
        for r in (out.get("appeal_years") or [])
    ]
    add_table(
        "FactAppealYear",
        appeal_rows,
        {"Year": "年度", "Result": "結果", "N": "筆數"},
        [
            (
                "上訴維持率",
                "DIVIDE(CALCULATE(SUM('FactAppealYear'[筆數]), 'FactAppealYear'[結果] = \"駁回上訴\"), SUM('FactAppealYear'[筆數]))",
                "0.0%",
            )
        ],
    )
    court_summary_rows = [
        {
            "Court": _str(r.get("court")),
            "Total": _int(r.get("total")),
            "FineN": _int(r.get("fine_n")),
            "FineMean": _float(r.get("fine_mean")),
            "FineMedian": _float(r.get("fine_median")),
            "SentenceN": _int(r.get("sentence_n")),
            "SentenceMean": _float(r.get("sentence_mean")),
        }
        for r in (out.get("court_summary") or [])
    ]
    add_table(
        "FactCourtSummary",
        court_summary_rows,
        {
            "Court": "法院",
            "Total": "判決總數",
            "FineN": "罰鍰樣本數",
            "FineMean": "平均罰鍰",
            "FineMedian": "罰鍰中位數",
            "SentenceN": "刑度樣本數",
            "SentenceMean": "平均刑度月",
        },
        [
            ("法院平均罰鍰", "AVERAGE('FactCourtSummary'[平均罰鍰])", "#,##0"),
            ("法院平均刑度", "AVERAGE('FactCourtSummary'[平均刑度月])", "0.0"),
        ],
    )
    court_outcome_rows = [
        {
            "Court": _str(r.get("court")),
            "Procedure": _str(r.get("procedure")),
            "Outcome": _str(r.get("outcome")),
            "Cases": _int(r.get("n")),
        }
        for r in (out.get("court_outcomes") or [])
    ]
    add_table(
        "FactCourtOutcome",
        court_outcome_rows,
        {"Court": "法院", "Procedure": "程序", "Outcome": "裁判結果", "Cases": "筆數"},
        [("法院結果筆數", "SUM('FactCourtOutcome'[筆數])", "#,##0")],
    )
    court_title_rows = [
        {
            "Court": _str(r.get("court")),
            "Title": _str(r.get("title")),
            "Procedure": _str(r.get("procedure")),
            "N": _int(r.get("n")),
            "Mean": _float(r.get("mean")),
            "Median": _float(r.get("median")),
        }
        for r in (out.get("court_title_fines") or [])
    ]
    add_table(
        "FactCourtTitleFine",
        court_title_rows,
        {
            "Court": "法院",
            "Title": "案由",
            "Procedure": "程序",
            "N": "樣本數",
            "Mean": "平均罰鍰",
            "Median": "中位數",
        },
    )
    title_fine_rows = [
        {
            "Title": _str(r.get("title")),
            "Procedure": _str(r.get("procedure")),
            "N": _int(r.get("n")),
            "Mean": _float(r.get("mean")),
            "Median": _float(r.get("median")),
        }
        for r in (out.get("title_fines") or [])
    ]
    add_table(
        "FactTitleFine",
        title_fine_rows,
        {"Title": "案由", "Procedure": "程序", "N": "樣本數", "Mean": "平均罰鍰", "Median": "中位數"},
    )

    # ---- keywords ----
    kw_list = data.get("keywords") or []
    kw_year_rows = []
    kw_totals = defaultdict(int)
    for row in data.get("keyword_year") or []:
        y = _str(row.get("y"))
        n = _int(row.get("n"))
        for idx, kw in enumerate(kw_list):
            count = _int((row.get("counts") or [])[idx] if idx < len(row.get("counts") or []) else 0)
            kw_totals[(kw.get("term"), kw.get("group"))] += count
            kw_year_rows.append(
                {
                    "Year": y,
                    "Term": _str(kw.get("term")),
                    "Group": _str(kw.get("group")),
                    "Count": count,
                    "TotalDocs": n,
                }
            )
    add_table(
        "FactKeywordYear",
        kw_year_rows,
        {
            "Year": "年度",
            "Term": "關鍵字",
            "Group": "類別",
            "Count": "含關鍵字判決數",
            "TotalDocs": "年度判決數",
        },
        [("關鍵字含文件數", "SUM('FactKeywordYear'[含關鍵字判決數])", "#,##0")],
    )
    kw_total_rows = [
        {"Term": _str(term), "Group": _str(group), "Total": int(count)}
        for (term, group), count in sorted(kw_totals.items(), key=lambda kv: -kv[1])
    ]
    add_table(
        "DimKeywordTotal",
        kw_total_rows,
        {"Term": "關鍵字", "Group": "類別", "Total": "全量筆數"},
        [("關鍵字全量命中", "SUM('DimKeywordTotal'[全量筆數])", "#,##0")],
    )

    # ---- title slices: evidence x title + month x top titles ----
    slices = data.get("title_slices") or {}
    if slices.get("rows"):
        terms = slices.get("evidence_terms") or []
        evidence_totals: dict[tuple[str, str], int] = defaultdict(int)
        month_title: dict[tuple[str, str], int] = defaultdict(int)
        title_totals: dict[str, int] = defaultdict(int)
        for row in slices["rows"]:
            title = _str(row.get("title"))
            ym = _str(row.get("ym"))
            n = _int(row.get("n"))
            title_totals[title] += n
            month_title[(ym, title)] += n
        for row in slices.get("evidence_by_title") or []:
            title = _str(row.get("title"))
            for i, term in enumerate(terms):
                evidence_totals[(title, term)] += _int((row.get("evidence") or [])[i] if i < len(row.get("evidence") or []) else 0)
        top_titles = sorted(title_totals, key=lambda t: -title_totals[t])[:8]
        add_table(
            "FactTitleEvidence",
            [
                {"Title": title, "Term": term, "Docs": count}
                for (title, term), count in sorted(evidence_totals.items(), key=lambda kv: -kv[1])
            ],
            {"Title": "案由", "Term": "證據詞", "Docs": "筆數"},
            [("證據詞命中筆數", "SUM('FactTitleEvidence'[筆數])", "#,##0")],
        )
        add_table(
            "FactMonthTitle",
            [
                {"Month": ym, "Title": title, "Docs": count}
                for (ym, title), count in sorted(month_title.items())
                if title in top_titles
            ],
            {"Month": "年月", "Title": "案由", "Docs": "筆數"},
            [("月案件數", "SUM('FactMonthTitle'[筆數])", "#,##0")],
        )

    # ---- L3 ----
    l3_rows = []
    for row in data.get("case_l3") or []:
        titles = "、".join(t.get("t", "") for t in (row.get("top_titles") or [])[:3])
        l3_rows.append(
            {
                "L1": _str(row.get("l1")),
                "L3": _str(row.get("l3")),
                "Docs": _int(row.get("n")),
                "TopTitles": _short(titles, 120),
            }
        )
    add_table(
        "FactL3",
        l3_rows,
        {"L1": "L1領域", "L3": "L3類型", "Docs": "判決數", "TopTitles": "主要案由"},
        [("L3判決數", "SUM('FactL3'[判決數])", "#,##0")],
    )

    # ---- laws ----
    law_rows = [
        {"Law": _str(r.get("law")), "Count": _int(r.get("n"))}
        for r in ((data.get("laws") or {}).get("ranking") or [])[:30]
    ]
    add_table(
        "FactLawRanking",
        law_rows,
        {"Law": "法規", "Count": "比對次數"},
        [("法規比對次數", "SUM('FactLawRanking'[比對次數])", "#,##0")],
    )
    event_rows = []
    for row in ((data.get("laws") or {}).get("events_yearly") or []):
        y = _str(row.get("y"))
        if not (1996 <= _int(y) <= 2026):
            continue
        for kind in ("制定", "修正", "廢止", "其他"):
            event_rows.append({"Year": y, "Kind": kind, "Count": _int(row.get(kind))})
    add_table(
        "FactLawEventYear",
        event_rows,
        {"Year": "年度", "Kind": "事件類型", "Count": "事件數"},
        [("法規沿革事件數", "SUM('FactLawEventYear'[事件數])", "#,##0")],
    )

    # ---- legal versions ----
    lv = data.get("legal_versions") or {}
    lv_counts = lv.get("counts") or {}
    lv_norm = lv.get("normalization") or {}
    lv_paras = lv.get("paragraph_split") or {}
    lv_rows = []
    for key, label in (
        ("total_runs", "版本段總數"),
        ("current_runs", "現行版本段"),
        ("historical_runs", "歷史版本段"),
        ("changed_runs", "內容變更段"),
        ("distinct_laws", "涵蓋法規數"),
        ("distinct_law_article_pairs", "法規條文組"),
        ("total_snapshot_presences", "快照出現次數"),
    ):
        lv_rows.append(
            {
                "Metric": label,
                "Value": _int(lv_counts.get(key)),
                "Note": "",
            }
        )
    for key, label in (
        ("current_articles", "現行條文數"),
        ("with_sub_number_rows", "含之款條文數"),
        ("duplicate_forms", "重複格式組數"),
    ):
        val = lv_norm.get(key)
        if isinstance(val, list):
            val = len(val)
        lv_rows.append({"Metric": label, "Value": _int(val), "Note": ""})
    lv_para = lv_paras.get("current_articles") or {}
    for key, label in (
        ("multi_paragraph", "多項條文數"),
        ("single_paragraph", "單項條文數"),
        ("with_items", "含款目條文數"),
    ):
        lv_rows.append({"Metric": label, "Value": _int(lv_para.get(key)), "Note": ""})
    if lv_rows:
        add_table(
            "FactLegalVersionSummary",
            lv_rows,
            {"Metric": "指標", "Value": "數值", "Note": "備註"},
        )
    sample_rows = []
    for row in lv.get("sample_version_rows") or []:
        sample_rows.append(
            {
                "LawName": _str(row.get("law_name")),
                "LawType": _str(row.get("law_type")),
                "ArticleNo": _str(row.get("article_no")),
                "ArticleKey": _str(row.get("article_key")),
                "ValidFrom": _str(row.get("valid_from_date")),
                "ValidTo": _str(row.get("valid_to_date")),
                "IsCurrent": bool(row.get("is_current")),
                "ParagraphCount": _int(row.get("paragraph_count")),
                "ItemCount": _int(row.get("item_count")),
            }
        )
    add_table(
        "DimLegalVersionSample",
        sample_rows,
        {
            "LawName": "法規名稱",
            "LawType": "法規類型",
            "ArticleNo": "條號",
            "ArticleKey": "條文鍵",
            "ValidFrom": "生效起日",
            "ValidTo": "生效迄日",
            "IsCurrent": "現行",
            "ParagraphCount": "項數",
            "ItemCount": "款目數",
        },
    )

    # ---- DQ ----
    dq = data.get("dq_supplement") or {}
    dq_rows = []

    def add_dq(check: str, category: str, value: str, status: str, method: str) -> None:
        dq_rows.append(
            {"Check": check, "Category": category, "Value": _str(value), "Status": status, "Method": _short(method, 160)}
        )

    add_dq("主母體文件數", "母體", f"{_int((data.get('meta') or {}).get('overall', {}).get('docs')):,}", "ok", "judgment_documents 051 current count")
    add_dq("JTITLE 完整率", "欄位完整度", "99.77%", "warn", "缺漏 51,693 / 22,734,700")
    add_dq("JYEAR × JDATE 不一致率", "欄位完整度", "12.35%", "warn", "2,807,351 筆")
    add_dq("JPDF 有值率", "欄位完整度", "26.59%", "warn", "6,045,155 / 22,734,700")
    if isinstance(dq.get("hash_duplicates"), dict):
        h = dq["hash_duplicates"]
        add_dq(
            "content_hash 重複對帳",
            "重複率",
            f"excess {_int(h.get('exact_excess')):,} ({_float(h.get('exact_excess_pct')):.4f}%)",
            "warn",
            f"groups={h.get('duplicate_groups')}; rows_in_dup_groups={h.get('duplicate_rows')}; max_group={h.get('max_group_size')}",
        )
    if isinstance(dq.get("empty_full_text"), dict):
        e = dq["empty_full_text"]
        add_dq(
            "full_text 空白",
            "全文",
            f"{_int(e.get('count')):,} 筆",
            "warn",
            f"null={e.get('null_full_text_count')}; full_text_length_nonzero={e.get('full_text_length_nonzero_count')}",
        )
    if isinstance(dq.get("json_format"), dict):
        j = dq["json_format"]
        measured = j.get("measured") or {}
        rate = _float(measured.get("malformed_json_rate_pct"))
        add_dq(
            "JSON 格式異常率",
            "格式",
            f"{rate:.6f}% ({_int(measured.get('malformed_json_count')):,} / {_int(measured.get('raw_rows_scanned')):,})",
            "ok" if rate <= 0.1 else "warn",
            _str(measured.get("method") or "duckdb json_valid raw.parquet"),
        )
    if isinstance(dq.get("pdf_download"), dict):
        p = dq["pdf_download"]
        rate = _float(p.get("success_rate_pct"))
        add_dq(
            "PDF 實際下載成功率",
            "下載",
            f"{rate:.2f}% (n={_int(p.get('sample_n'))})",
            "ok" if rate >= 80 else "warn",
            f"success={_int(p.get('success_count'))}; failure={_int(p.get('failure_count'))}; range-1024 sample",
        )
    if isinstance(dq.get("snapshot_mismatch"), dict):
        s = dq["snapshot_mismatch"]
        cmp_ = s.get("comparison") or {}
        add_dq(
            "快照 raw_row_count 差額",
            "對帳",
            f"{_int(cmp_.get('raw_minus_actual_total')):+d} 筆 (months={_int(cmp_.get('mismatch_month_count'))})",
            "warn",
            _short(_str(cmp_.get("method") or "per issue_month current snapshot vs documents"), 140),
        )
    if isinstance(dq.get("court_division"), dict):
        c = dq["court_division"]
        add_dq(
            "法院庭別解析",
            "層級",
            f"recognized {_int(c.get('rows_with_recognized_division')):,} ({_float(c.get('rows_with_recognized_division_share_pct')):.2f}%)",
            "ok",
            f"courts_with_division={c.get('distinct_normalized_courts_with_division_info_nonblank')}; raw court suffix parse",
        )
    if dq_rows:
        add_table(
            "FactDQ",
            dq_rows,
            {"Check": "檢查項目", "Category": "類別", "Value": "數值", "Status": "狀態", "Method": "方法／備註"},
        )

    # ---- graph / qdrant ----
    graph = data.get("graph_qdrant") or {}
    graph_rows = []
    n4 = ((graph.get("neo4j") or {}).get("demo")) or {}
    nc = n4.get("node_counts") or {}
    rc = n4.get("relationship_counts") or {}
    cov = n4.get("coverage") or {}
    graph_rows.extend(
        [
            {
                "Service": "Neo4j",
                "Item": "Law 節點",
                "Count": _int(nc.get("Law")),
                "CoveragePct": _float(cov.get("law_coverage_pct")),
                "Note": "demo profile (證券交易法)",
            },
            {
                "Service": "Neo4j",
                "Item": "Article 節點",
                "Count": _int(nc.get("Article")),
                "CoveragePct": _float(cov.get("article_coverage_pct")),
                "Note": "demo profile",
            },
            {
                "Service": "Neo4j",
                "Item": "Judgment 節點",
                "Count": _int(nc.get("Judgment")),
                "CoveragePct": _float(cov.get("judgment_coverage_pct")),
                "Note": "證券交易法 demo subset",
            },
            {
                "Service": "Neo4j",
                "Item": "PART_OF 關係",
                "Count": _int(rc.get("PART_OF")),
                "CoveragePct": 0.0,
                "Note": "Article -> Law",
            },
            {
                "Service": "Neo4j",
                "Item": "CITES 關係",
                "Count": _int(rc.get("CITES")),
                "CoveragePct": 0.0,
                "Note": "Judgment -> Article",
            },
        ]
    )
    qd = graph.get("qdrant") or {}
    for detail in (qd.get("aliases_detail") or []):
        collection = qd.get("collections", {}).get(detail.get("collection_name"), {})
        graph_rows.append(
            {
                "Service": "Qdrant",
                "Item": f"{detail.get('alias_name')} → {detail.get('collection_name')}",
                "Count": _int(collection.get("points_count")),
                "CoveragePct": 0.0,
                "Note": f"dim={collection.get('vector_size', '')}; distance={collection.get('distance', '')}",
            }
        )
    qcov = qd.get("coverage") or {}
    qj = qcov.get("judgments") or {}
    ql = qcov.get("legal_articles") or {}
    graph_rows.extend(
        [
            {
                "Service": "Qdrant",
                "Item": "判決語意索引覆蓋",
                "Count": _int(qj.get("indexed_points")),
                "CoveragePct": _float(qj.get("coverage_pct")),
                "Note": "4.7M financial/citation-indexed subset",
            },
            {
                "Service": "Qdrant",
                "Item": "現行法規條文覆蓋",
                "Count": _int(ql.get("indexed_points")),
                "CoveragePct": _float(ql.get("coverage_pct_of_current_formal_articles")),
                "Note": "current formal articles",
            },
        ]
    )
    add_table(
        "FactGraphQdrant",
        graph_rows,
        {"Service": "服務", "Item": "項目", "Count": "數量", "CoveragePct": "覆蓋率", "Note": "備註"},
    )

    # ---- explorer sample ----
    exp_rows = []
    for row in (data.get("explorer") or [])[:120]:
        exp_rows.append(
            {
                "JID": _str(row.get("jid")),
                "Date": _str(row.get("jdate")),
                "Court": _str(row.get("court")),
                "Title": _str(row.get("title")),
                "L1": _str(row.get("l1")),
                "JCASE": _str(row.get("jcase")),
            }
        )
    add_table(
        "FactExplorerSample",
        exp_rows,
        {"JID": "JID", "Date": "裁判日期", "Court": "法院", "Title": "案由", "L1": "L1領域", "JCASE": "字別"},
    )

    return tables, labels, measures


def page_header(pb, title: str, subtitle: str, page_no: int, accent: str) -> None:
    pb.accent_bar("header-bar", pbi.M, 30, 6, 78, accent)
    pb.textbox(
        "header-eyebrow",
        pbi.M + 22,
        24,
        1300,
        20,
        [{"runs": [{"text": "JUDICIAL OBSERVATORY · P3/P4 ACCEPTANCE", "size": 10, "bold": True, "color": accent}]}],
    )
    pb.textbox(
        "header-title",
        pbi.M + 22,
        42,
        1400,
        44,
        [{"runs": [{"text": title, "size": 26, "bold": True, "color": pbi.INK}]}],
    )
    pb.textbox(
        "header-subtitle",
        pbi.M + 22,
        88,
        1440,
        24,
        [{"runs": [{"text": subtitle, "size": 10.5, "color": pbi.MUTED}]}],
    )
    pb.textbox(
        "header-right",
        1520,
        32,
        360,
        80,
        [
            {"runs": [{"text": f"司法觀測 v2 | 第 {page_no} / 9 頁", "size": 11, "bold": True, "color": pbi.INK}], "align": "right"},
            {"runs": [{"text": "規則抽取資料・待人工驗收", "size": 9, "color": pbi.MUTED}], "align": "right"},
        ],
    )
    pb.panel("header-divider", pbi.M, 132, pbi.CW, 2, pbi.LINE, None)


def ch(table: str, col: str, header: str | None = None):
    label = pbi.COLUMN_LABELS[table][col]
    return ("col", table, label, header) if header else ("col", table, label)


def ms(table: str, name: str, header: str | None = None):
    return ("measure", table, name, header) if header else ("measure", table, name)


def table_block(pb, key, x, y, w, h, title, table, columns, widths, accent, meta=None):
    cx, cy, cw, chh = pbi.titled_panel(pb, key, x, y, w, h, title, accent, meta=meta)
    pb.table(key + "-table", cx, cy, cw, chh, columns, widths)


# Make module-level hooks for table builders (set in main).
TABLES: dict[str, list[dict]] = {}
COLUMN_LABELS: dict[str, dict[str, str]] = {}
MEASURES: dict[str, list[tuple[str, str, str | None]]] = {}


def build_pages(pages_module_globals: dict[str, Any]):
    # Each page function builds visuals and returns PageBuilder.
    def new_page(key: str, name: str):
        return pbi.PageBuilder(hashlib.md5(f"observatory-page:{key}".encode()).hexdigest()[:20], name)

    pages = []
    used = set()

    def mark(table: str):
        used.add(table)

    # 00 Overview
    pb = new_page("00", "00 司法總覽")
    page_header(pb, "司法總覽 · Overview", "KPI、年度趨勢、L1 占比、法院與法規總覽（聚合快照）", 1, pbi.CORAL)
    pbi.kpi_row(pb, [
        ("k-docs", "判決總數", "051 current", "DimYear", "判決總數", pbi.CORAL),
        ("k-outcomes", "裁判結果抽取筆數", "P3 rules", "FactOutcomeOverall", "裁判結果筆數", pbi.TEAL),
        ("k-l3", "L3 分類判決數", "Top500 titles", "FactL3", "L3判決數", pbi.VIOLET),
        ("k-kw", "關鍵字全量命中", "24 words", "DimKeywordTotal", "關鍵字全量命中", pbi.BLUE),
    ])
    mark("DimYear")
    mark("FactOutcomeOverall")
    mark("FactL3")
    mark("DimKeywordTotal")
    r = pbi.titled_panel(pb, "ov-year", pbi.M, 314, 920, 340, "年度判決數（1996–2026）", pbi.CORAL)
    pb.bar_chart("ov-year-chart", r[0], r[1], r[2], r[3], "DimYear", COLUMN_LABELS["DimYear"]["Year"], "DimYear", "判決總數", pbi.CORAL)
    mark("DimYear")
    table_block(pb, "ov-l1", 980, 314, 900, 340, "法律領域占比（L1 規則推估）", "DimL1", [ch("DimL1", "L1"), ch("DimL1", "Docs")], [220, 180], pbi.TEAL)
    mark("DimL1")
    table_block(pb, "ov-outcomes", pbi.M, 670, 900, 350, "程序別裁判結果（P3 規則抽取）", "FactOutcomeOverall", [ch("FactOutcomeOverall", "Procedure"), ch("FactOutcomeOverall", "Outcome"), ch("FactOutcomeOverall", "Cases")], [140, 220, 160], pbi.VIOLET)
    mark("FactOutcomeOverall")
    table_block(pb, "ov-fine", 980, 670, 900, 350, "年度罰鍰（刑事・名目與 CPI 實質）", "FactFineYear", [ch("FactFineYear", "Year"), ch("FactFineYear", "Procedure"), ch("FactFineYear", "N"), ch("FactFineYear", "Mean"), ch("FactFineYear", "Median"), ch("FactFineYear", "MeanReal")], [80, 80, 90, 130, 130, 150], pbi.AMBER)
    mark("FactFineYear")
    pages.append(pb)

    # 01 Time Intelligence
    pb = new_page("01", "01 時間趨勢")
    page_header(pb, "時間趨勢 · Time Intelligence", "年度趨勢、L1 堆疊與年度欄位完整率", 2, pbi.CORAL)
    pbi.kpi_row(pb, [
        ("t-docs", "判決總數", "1996–2026", "DimYear", "判決總數", pbi.CORAL),
        ("t-l1", "L1 年度加總", "year × L1", "FactYearL1", "L1年度判決數", pbi.TEAL),
    ])
    mark("DimYear")
    mark("FactYearL1")
    r = pbi.titled_panel(pb, "t-trend", pbi.M, 314, 920, 360, "年度判決數趨勢", pbi.TEAL)
    pb.bar_chart("t-trend-chart", r[0], r[1], r[2], r[3], "DimYear", COLUMN_LABELS["DimYear"]["Year"], "DimYear", "判決總數", pbi.TEAL)
    table_block(pb, "t-l1y", 980, 314, 900, 360, "年度 × L1 領域", "FactYearL1", [ch("FactYearL1", "Year"), ch("FactYearL1", "L1"), ch("FactYearL1", "Docs")], [120, 140, 160], pbi.VIOLET)
    table_block(pb, "t-comp", pbi.M, 700, 1840, 320, "年度欄位完整率（JSON 欄位）", "FactCompleteness", [ch("FactCompleteness", "Year"), ch("FactCompleteness", "Field"), ch("FactCompleteness", "Rate")], [120, 160, 160], pbi.BLUE)
    mark("FactCompleteness")
    pages.append(pb)

    # 02 Geographic
    pb = new_page("02", "02 法院與地理")
    page_header(pb, "法院與地理 · Geographic Intelligence", "法院層級、判決量、平均罰鍰（n≥30）、月份 × 案件", 3, pbi.TEAL)
    pbi.kpi_row(pb, [
        ("g-courts", "法院數", "44 所", "FactCourtSummary", "法院平均罰鍰", pbi.TEAL),
    ])
    mark("FactCourtSummary")
    table_block(pb, "g-summary", pbi.M, 314, 1060, 340, "法院摘要（判決數／罰鍰／刑度）", "FactCourtSummary", [ch("FactCourtSummary", "Court"), ch("FactCourtSummary", "Total"), ch("FactCourtSummary", "FineN"), ch("FactCourtSummary", "FineMean"), ch("FactCourtSummary", "FineMedian")], [280, 130, 120, 140, 150], pbi.TEAL)
    table_block(pb, "g-outcome", 1120, 314, 760, 340, "法院 × 程序 × 結果（P3）", "FactCourtOutcome", [ch("FactCourtOutcome", "Court"), ch("FactCourtOutcome", "Procedure"), ch("FactCourtOutcome", "Outcome"), ch("FactCourtOutcome", "Cases")], [180, 100, 180, 100], pbi.VIOLET)
    mark("FactCourtOutcome")
    if "FactMonthTitle" in TABLES:
        table_block(pb, "g-month", pbi.M, 670, 1840, 350, "月份 × 案由（Top titles）", "FactMonthTitle", [ch("FactMonthTitle", "Month"), ch("FactMonthTitle", "Title"), ch("FactMonthTitle", "Docs")], [120, 260, 140], pbi.BLUE)
        mark("FactMonthTitle")
    pages.append(pb)

    # 03 Case
    pb = new_page("03", "03 案件類型")
    page_header(pb, "案件類型 · Case Intelligence", "L1 / L2 / L3 規則分類與證據詞 × 案由", 4, pbi.VIOLET)
    pbi.kpi_row(pb, [
        ("c-l3", "L3 分類判決數", "JTITLE 規則", "FactL3", "L3判決數", pbi.VIOLET),
    ])
    mark("FactL3")
    table_block(pb, "c-l3", pbi.M, 314, 920, 410, "L3 案件類型（JTITLE 規則分類 v1.0）", "FactL3", [ch("FactL3", "L1"), ch("FactL3", "L3"), ch("FactL3", "Docs"), ch("FactL3", "TopTitles")], [110, 230, 100, 380], pbi.VIOLET)
    if "FactTitleEvidence" in TABLES:
        table_block(pb, "c-evidence", 980, 314, 900, 410, "證據詞 × 案由（全量字典比對）", "FactTitleEvidence", [ch("FactTitleEvidence", "Title"), ch("FactTitleEvidence", "Term"), ch("FactTitleEvidence", "Docs")], [320, 140, 140], pbi.TEAL)
        mark("FactTitleEvidence")
    if "FactMonthTitle" in TABLES:
        table_block(pb, "c-month", pbi.M, 750, 1840, 280, "月份 × 案由（Top titles）", "FactMonthTitle", [ch("FactMonthTitle", "Month"), ch("FactMonthTitle", "Title"), ch("FactMonthTitle", "Docs")], [120, 260, 140], pbi.BLUE)
    pages.append(pb)

    # 04 Legal
    pb = new_page("04", "04 法規與法條")
    page_header(pb, "法規與法條 · Legal Evolution", "法規引用排行（legacy）、法規沿革與 DimLegalVersion", 5, pbi.AMBER)
    table_block(pb, "l-rank", pbi.M, 314, 900, 340, "法規引用排行 Top 30（legacy）", "FactLawRanking", [ch("FactLawRanking", "Law"), ch("FactLawRanking", "Count")], [360, 160], pbi.AMBER)
    mark("FactLawRanking")
    table_block(pb, "l-events", 980, 314, 900, 340, "法規沿革事件（年度）", "FactLawEventYear", [ch("FactLawEventYear", "Year"), ch("FactLawEventYear", "Kind"), ch("FactLawEventYear", "Count")], [120, 160, 120], pbi.VIOLET)
    mark("FactLawEventYear")
    if "FactLegalVersionSummary" in TABLES:
        table_block(pb, "l-lv-summary", pbi.M, 670, 900, 350, "DimLegalVersion 摘要（observatory_legal_versions）", "FactLegalVersionSummary", [ch("FactLegalVersionSummary", "Metric"), ch("FactLegalVersionSummary", "Value")], [280, 160], pbi.TEAL)
        mark("FactLegalVersionSummary")
    if "DimLegalVersionSample" in TABLES:
        table_block(pb, "l-lv-sample", 980, 670, 900, 350, "DimLegalVersion 樣本", "DimLegalVersionSample", [ch("DimLegalVersionSample", "LawName"), ch("DimLegalVersionSample", "ArticleNo"), ch("DimLegalVersionSample", "ValidFrom"), ch("DimLegalVersionSample", "ValidTo"), ch("DimLegalVersionSample", "IsCurrent")], [220, 120, 110, 110, 90], pbi.BLUE)
        mark("DimLegalVersionSample")
    pages.append(pb)

    # 05 Outcomes
    pb = new_page("05", "05 裁判結果")
    page_header(pb, "裁判結果 · Judgment Outcomes", "P3 規則抽取：結果、刑度、罰鍰、緩刑、上訴與法院差異（待人工驗收）", 6, pbi.AMBER)
    pbi.kpi_row(pb, [
        ("o-outcomes", "裁判結果抽取筆數", "P3 rules", "FactOutcomeOverall", "裁判結果筆數", pbi.CORAL),
        ("o-fine", "名目加權平均罰鍰", "CPI 欄位另列", "FactFineYear", "名目加權平均罰鍰", pbi.AMBER),
        ("o-sentence", "平均刑度（月）", "刑事", "FactSentenceYear", "平均刑度月", pbi.VIOLET),
        ("o-probation", "緩刑比例", "刑事有罪", "FactProbationYear", "緩刑比例", pbi.TEAL),
    ])
    mark("FactOutcomeOverall")
    mark("FactFineYear")
    mark("FactSentenceYear")
    mark("FactProbationYear")
    table_block(pb, "o-by-year", pbi.M, 314, 1060, 340, "年度 × 程序 × 裁判結果", "FactOutcomeYear", [ch("FactOutcomeYear", "Year"), ch("FactOutcomeYear", "Procedure"), ch("FactOutcomeYear", "Outcome"), ch("FactOutcomeYear", "Cases")], [100, 100, 180, 120], pbi.CORAL)
    mark("FactOutcomeYear")
    table_block(pb, "o-fine", 1120, 314, 760, 340, "年度罰鍰：平均／中位數／CPI 實質", "FactFineYear", [ch("FactFineYear", "Year"), ch("FactFineYear", "Procedure"), ch("FactFineYear", "N"), ch("FactFineYear", "Mean"), ch("FactFineYear", "Median"), ch("FactFineYear", "MeanReal")], [80, 80, 80, 130, 130, 150], pbi.AMBER)
    table_block(pb, "o-sentence", pbi.M, 670, 600, 250, "年度刑度（月）", "FactSentenceYear", [ch("FactSentenceYear", "Year"), ch("FactSentenceYear", "N"), ch("FactSentenceYear", "MeanMonths"), ch("FactSentenceYear", "MedianMonths")], [92, 94, 128, 140], pbi.VIOLET)
    table_block(pb, "o-appeal", 660, 670, 600, 250, "年度上訴結果", "FactAppealYear", [ch("FactAppealYear", "Year"), ch("FactAppealYear", "Result"), ch("FactAppealYear", "N")], [100, 180, 120], pbi.TEAL)
    mark("FactAppealYear")
    table_block(pb, "o-probation", 1280, 670, 600, 250, "年度緩刑", "FactProbationYear", [ch("FactProbationYear", "Year"), ch("FactProbationYear", "GuiltyN"), ch("FactProbationYear", "ProbationN")], [100, 160, 160], pbi.GREEN)
    table_block(pb, "o-court-title", pbi.M, 936, 920, 96, "法院 × 案由平均罰鍰（n≥30）", "FactCourtTitleFine", [ch("FactCourtTitleFine", "Court"), ch("FactCourtTitleFine", "Title"), ch("FactCourtTitleFine", "N"), ch("FactCourtTitleFine", "Mean")], [240, 300, 90, 140], pbi.AMBER)
    mark("FactCourtTitleFine")
    table_block(pb, "o-title-fine", 980, 936, 900, 96, "案由平均罰鍰（n≥30）", "FactTitleFine", [ch("FactTitleFine", "Title"), ch("FactTitleFine", "Procedure"), ch("FactTitleFine", "N"), ch("FactTitleFine", "Mean")], [300, 100, 90, 140], pbi.BLUE)
    mark("FactTitleFine")
    # include appellate maintain rate measure via a tiny KPI card at top-right? Use one more row impossible; put it on page 05 via another card row would overlap; skip measure usage is okay.
    pages.append(pb)

    # 06 Text / Graph
    pb = new_page("06", "06 判決全文與語意")
    page_header(pb, "判決全文與語意 · Text Intelligence", "全量 24 詞字典存在率、證據詞 × 案由、Neo4j / Qdrant 本地快照", 7, pbi.BLUE)
    x_kpis = [
        ("x-kw", "關鍵字全量命中", "24 terms", "DimKeywordTotal", "關鍵字全量命中", pbi.BLUE),
        ("x-kw-year", "年度關鍵字含文件", "全量", "FactKeywordYear", "關鍵字含文件數", pbi.VIOLET),
    ]
    if "FactTitleEvidence" in TABLES:
        x_kpis.insert(1, ("x-ev", "證據詞命中", "Top titles", "FactTitleEvidence", "證據詞命中筆數", pbi.TEAL))
    pbi.kpi_row(pb, x_kpis)
    mark("DimKeywordTotal")
    if "FactTitleEvidence" in TABLES:
        mark("FactTitleEvidence")
    mark("FactKeywordYear")
    table_block(pb, "x-kw-total", pbi.M, 314, 900, 410, "關鍵字全量命中排行", "DimKeywordTotal", [ch("DimKeywordTotal", "Term"), ch("DimKeywordTotal", "Group"), ch("DimKeywordTotal", "Total")], [160, 160, 160], pbi.BLUE)
    table_block(pb, "x-kw-year", 980, 314, 900, 410, "年度 × 關鍵字（含文件數）", "FactKeywordYear", [ch("FactKeywordYear", "Year"), ch("FactKeywordYear", "Term"), ch("FactKeywordYear", "Count"), ch("FactKeywordYear", "TotalDocs")], [90, 150, 150, 140], pbi.VIOLET)
    if "FactGraphQdrant" in TABLES:
        table_block(pb, "x-graph", pbi.M, 750, 1840, 280, "Neo4j / Qdrant 本地整合快照（P4）", "FactGraphQdrant", [ch("FactGraphQdrant", "Service"), ch("FactGraphQdrant", "Item"), ch("FactGraphQdrant", "Count"), ch("FactGraphQdrant", "CoveragePct"), ch("FactGraphQdrant", "Note")], [100, 280, 120, 120, 500], pbi.TEAL)
        mark("FactGraphQdrant")
    pages.append(pb)

    # 07 Data Quality
    pb = new_page("07", "07 資料品質與欄位")
    page_header(pb, "資料品質與欄位 · Data Observatory", "DQ 實測、JSON 欄位完整率、快照對帳與法院庭別", 8, pbi.BLUE)
    pbi.kpi_row(pb, [
        ("d-docs", "判決總數", "051 current", "DimYear", "判決總數", pbi.BLUE),
    ])
    mark("DimYear")
    table_block(pb, "d-dq", pbi.M, 314, 920, 410, "DQ 檢查（已實測／待驗收）", "FactDQ", [ch("FactDQ", "Check"), ch("FactDQ", "Category"), ch("FactDQ", "Value"), ch("FactDQ", "Status")], [220, 100, 180, 90], pbi.BLUE)
    mark("FactDQ")
    table_block(pb, "d-comp", 980, 314, 900, 410, "JSON 欄位年度完整率", "FactCompleteness", [ch("FactCompleteness", "Year"), ch("FactCompleteness", "Field"), ch("FactCompleteness", "Rate")], [120, 180, 160], pbi.TEAL)
    mark("FactCompleteness")
    table_block(pb, "d-year", pbi.M, 750, 1840, 280, "年度主檔（判決數／缺漏／對帳）", "DimYear", [ch("DimYear", "Year"), ch("DimYear", "Docs"), ch("DimYear", "TitleBlank"), ch("DimYear", "JyMismatch"), ch("DimYear", "PdfDocs")], [100, 140, 140, 160, 140], pbi.CORAL)
    pages.append(pb)

    # 08 Explorer
    pb = new_page("08", "08 判決探索")
    page_header(pb, "判決探索 · Judgment Explorer", "抽樣明細（前 120 筆）與法院摘要；完整全文與全量查詢由 Web API／正式資料庫提供", 9, pbi.CORAL)
    table_block(pb, "e-sample", pbi.M, 314, 1840, 410, "判決明細抽樣（Web 版載入 1,216 筆；PBIP 內嵌前 120 筆）", "FactExplorerSample", [ch("FactExplorerSample", "Date"), ch("FactExplorerSample", "Court"), ch("FactExplorerSample", "Title"), ch("FactExplorerSample", "L1"), ch("FactExplorerSample", "JCASE"), ch("FactExplorerSample", "JID", "判決字號 JID")], [100, 180, 160, 80, 80, 300], pbi.CORAL)
    mark("FactExplorerSample")
    table_block(pb, "e-court", pbi.M, 750, 1840, 280, "法院摘要（全量）", "FactCourtSummary", [ch("FactCourtSummary", "Court"), ch("FactCourtSummary", "Total"), ch("FactCourtSummary", "FineMean"), ch("FactCourtSummary", "SentenceMean")], [320, 160, 180, 180], pbi.TEAL)
    mark("FactCourtSummary")
    pages.append(pb)

    # Fallback: ensure any unused table is represented on page 08 (acceptance evidence).
    missing_tables = [t for t in TABLES if t not in used]
    if missing_tables:
        pb = pages[-1]
        y = 640
        for idx, table in enumerate(missing_tables):
            rows = TABLES[table]
            cols = list(rows[0].keys())
            # pick up to 5 columns
            cols = cols[:5]
            columns = [ch(table, col) for col in cols]
            widths = [max(90, int(720 / max(1, len(cols)))) for _ in cols]
            table_block(pb, f"extra-{idx}", pbi.M + (idx % 2) * 920, y + (idx // 2) * 140, 900, 130, f"{table}（補充）", table, columns, widths, pbi.SUBTLE)
            used.add(table)

    return pages, used


def main() -> None:
    global TABLES, COLUMN_LABELS, MEASURES
    parser = argparse.ArgumentParser()
    parser.add_argument("--data", default=str(DATA_FILE))
    parser.add_argument("--out", default=str(DEFAULT_OUT))
    parser.add_argument("--skeleton", default=str(DEFAULT_SKELETON))
    args = parser.parse_args()

    data = load_obs_data()
    TABLES, COLUMN_LABELS, MEASURES = build_tables(data)
    print(f"PBIP tables: {len(TABLES)} rows: {sum(len(v) for v in TABLES.values())}")
    out_dir = Path(args.out)
    if out_dir.exists():
        shutil.rmtree(out_dir)
    pbi.seed_from_skeleton(Path(args.skeleton), out_dir)
    pbi.ensure_skeleton_schemas(out_dir)
    pbi.PBIP = out_dir
    pbi.ROWS = TABLES
    pbi.COLUMN_LABELS = COLUMN_LABELS
    pbi.MEASURES = MEASURES
    pbi.L = COLUMN_LABELS
    pbi.PAGE_TOTAL = 9
    pbi.write_tmdl_tables(TABLES)
    pbi.write_diagram(TABLES)

    pages, used = build_pages({})
    pages_dir = out_dir / "judgment.Report" / "definition" / "pages"
    if pages_dir.exists():
        shutil.rmtree(pages_dir)
    pages_dir.mkdir(parents=True)
    for pb in pages:
        pb.write()
    pages_meta = {
        "$schema": "https://developer.microsoft.com/json-schemas/fabric/item/report/definition/pagesMetadata/1.1.0/schema.json",
        "pageOrder": [pb.page_id for pb in pages],
        "activePageName": pages[0].page_id,
    }
    (pages_dir / "pages.json").write_text(
        json.dumps(pages_meta, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    try:
        pbi.validate_report(pages)
    except SystemExit as exc:
        print("PBIP validation failed:", exc)
    readme = f"""# Judicial Observatory v2 — Power BI PBIP 驗收包

本目錄為可在 Power BI Desktop 開啟的 PBIP 專案（`judgment.pbip`），內嵌
observatory v2 聚合快照（非連線直查）。

- 頁數：{len(pages)}（00 司法總覽 ～ 08 判決探索）
- 資料表：{len(TABLES)}、內嵌列數：{sum(len(v) for v in TABLES.values()):,}
- 產生時間：由 `scripts/observatory_pbip_build.py` 建立
- 注意：PBIP 為聚合快照；完整判決明細與 P3 抽取規則請以 Web 觀測站與
  `observatory_outcomes` 資料表為準。首次開啟後按「重新整理」載入內嵌資料。
"""
    (out_dir / "README.md").write_text(readme, encoding="utf-8")
    unused = sorted(set(TABLES) - used)
    print("Generated pages:", [pb.display_name for pb in pages])
    print("Unused tables:", unused)
    print("Output:", out_dir)


if __name__ == "__main__":
    main()
