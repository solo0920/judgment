"""Rule-based P3 outcome extraction for Taiwan judgment full texts.

The extractor deliberately only reads the main disposition section (主文 or
the text after ``判決如下``/``裁定如下``) before the reasons section.  It
stores character spans so every extracted field can be traced back to the
original JFULL text.  No AI/LLM classification is used in this version.
"""

from __future__ import annotations

import re
from dataclasses import dataclass
from typing import Any

from .observatory_rules import classify_title

RULE_VERSION = "rule-regex-v1.0"

_WS_RE = re.compile(r"\s+")

_END_RE = re.compile(
    r"(?m)^[ \t　]*(?:"
    r"事[ \t　]*實[ \t　]*及[ \t　]*理[ \t　]*由(?:要領)?|"
    r"事[ \t　]*實[ \t　]*理[ \t　]*由(?:要領)?|"
    r"事[ \t　]*實|"
    r"理[ \t　]*由(?:要領)?|"
    r"犯[ \t　]*罪[ \t　]*事[ \t　]*實(?:及理由)?|"
    r"據[ \t　]*上[ \t　]*論[ \t　]*結|"
    r"中[ \t　]*華[ \t　]*民[ \t　]*國)"
)
_INLINE_END_RE = re.compile(
    r"。\s*(?:事[ \t　]*實[ \t　]*及[ \t　]*理[ \t　]*由|"
    r"事[ \t　]*實[ \t　]*理[ \t　]*由|"
    r"理[ \t　]*由[一二三四五六七八九十]*[、：:]|犯[ \t　]*罪[ \t　]*事[ \t　]*實)"
)
_JUDGE_MARKER_RE = re.compile(r"(?:判決|裁定|處分|議決|決定)[ \t　]*如下[ \t　]*[:：︰]?")
_MAIN_HEADING_RE = re.compile(r"(?:^|[\n:：])[ \t　]*主[ \t　]*文[ \t　]*")

_CN_DIGITS = {
    "零": 0,
    "〇": 0,
    "○": 0,
    "一": 1,
    "壹": 1,
    "二": 2,
    "貳": 2,
    "兩": 2,
    "三": 3,
    "參": 3,
    "叁": 3,
    "四": 4,
    "肆": 4,
    "五": 5,
    "伍": 5,
    "六": 6,
    "陸": 6,
    "七": 7,
    "柒": 7,
    "八": 8,
    "捌": 8,
    "九": 9,
    "玖": 9,
}
_CN_UNITS = {"十": 10, "拾": 10, "百": 100, "佰": 100, "千": 1000, "仟": 1000}
_CN_BIG = {"萬": 10000, "万": 10000, "億": 100000000, "亿": 100000000}
_NUMBER_CHARS = "0-9零〇○一二兩三參叁参四五六七八九十壹貳貳参參叁肆伍陸柒捌玖拾佰仟萬万億亿,"

_SENTENCE_RE = re.compile(r"有期徒刑([^，。；、\n]{0,16})")
_DETENTION_RE = re.compile(r"拘役([^，。；、\n]{0,16})")
_FINE_RE = re.compile(
    rf"(?:處|科|併科|判處|應執行|宣告)(罰金|罰鍰)"
    rf"(?:新臺幣|新台幣)?(?:（[^）]{{0,20}}）)?([{_NUMBER_CHARS}]+)元"
)
_PROBATION_RE = re.compile(rf"(?<!撤銷)緩刑(?:([{_NUMBER_CHARS}]+)年)?")
_SENTENCE_PART_RE = re.compile(
    rf"([{_NUMBER_CHARS}]+)年|([{_NUMBER_CHARS}]+)月|([{_NUMBER_CHARS}]+)日"
)

_PARTY_ROLES = (
    "上訴人",
    "被上訴人",
    "再審原告",
    "再審被告",
    "抗告人",
    "相對人",
    "聲請人",
    "債權人",
    "債務人",
    "原告",
    "被告",
    "檢察官",
    "自訴人",
    "受刑人",
    "告訴人",
    "被害人",
    "受處分人",
    "移送機關",
    "原處分機關",
    "參加人",
    "關係人",
    "第三人",
    "異議人",
    "聲明人",
    "具保人",
    "辯護人",
    "訴訟代理人",
    "法定代理人",
)


def parse_chinese_number(text: str) -> int | None:
    """Parse an Arabic/Chinese legal numeral such as 壹仟貳佰 or 100萬."""
    if not text:
        return None
    cleaned = str(text).replace(",", "").replace("，", "").strip()
    if not cleaned:
        return None
    if cleaned.isdigit():
        return int(cleaned)
    total = 0
    section = 0
    number = 0
    has_digit = False
    for char in cleaned:
        if char.isdigit():
            number = number * 10 + int(char)
            has_digit = True
        elif char in _CN_DIGITS:
            number = _CN_DIGITS[char]
            has_digit = True
        elif char in _CN_UNITS:
            unit = _CN_UNITS[char]
            if number == 0 and not has_digit:
                number = 1
            section += number * unit
            number = 0
            has_digit = True
        elif char in _CN_BIG:
            section = (section + number) * _CN_BIG[char]
            total += section
            section = 0
            number = 0
            has_digit = True
    if not has_digit:
        return None
    return total + section + number


def _extract_main_section(full_text: str) -> tuple[int, int, str, str]:
    """Return (start, end, compact_main, method) for the disposition section."""
    if not full_text:
        return 0, 0, "", "empty"
    head = full_text[:20000]
    judge_match = _JUDGE_MARKER_RE.search(head[:10000])
    heading_match = _MAIN_HEADING_RE.search(head[:10000])

    start = 0
    method = "inferred"
    if heading_match and (
        not judge_match
        or (
            heading_match.start() >= judge_match.start()
            and heading_match.start() - judge_match.end() <= 160
        )
    ):
        start = heading_match.end()
        method = "main_heading"
    elif judge_match:
        start = judge_match.end()
        method = "judge_clause"
    elif heading_match:
        start = heading_match.end()
        method = "main_heading"

    # Skip a leading "主文" label after a 判決如下 clause.
    while start < len(head) and head[start] in " \t　\r\n":
        start += 1
    if head.startswith("主文", start):
        start += 2
        method = "main_heading"

    end = len(head)
    end_match = _END_RE.search(head, start)
    inline_match = _INLINE_END_RE.search(head, start)
    candidates = [m.start() for m in (end_match, inline_match) if m]
    if candidates:
        end = min(candidates)
    if end <= start:
        # Fall back to the end of the full text if the heading was missing.
        end = min(len(full_text), start + 12000)
    end = min(end, start + 12000, len(full_text))
    main_text = full_text[start:end]
    compact = _WS_RE.sub("", main_text)
    return start, end, compact, method


def _parse_months_from_segment(segment: str) -> int | None:
    years = months = days = 0
    found = False
    for year_text, month_text, day_text in _SENTENCE_PART_RE.findall(segment):
        if year_text:
            val = parse_chinese_number(year_text)
            if val:
                years += val
                found = True
        elif month_text:
            val = parse_chinese_number(month_text)
            if val:
                months += val
                found = True
        elif day_text:
            val = parse_chinese_number(day_text)
            if val:
                days += val
                found = True
    if not found:
        return None
    return years * 12 + months + (1 if days > 0 else 0)


def _extract_sentence(compact: str) -> int | None:
    values: list[int] = []
    for match in _SENTENCE_RE.finditer(compact):
        tail = compact[match.end() : match.end() + 18]
        if "以上" in tail and not _SENTENCE_PART_RE.search(tail):
            continue
        months = _parse_months_from_segment(match.group(1))
        if months is not None:
            values.append(months)
    return max(values) if values else None


def _extract_detention(compact: str) -> int | None:
    values: list[int] = []
    for match in _DETENTION_RE.finditer(compact):
        segment = match.group(1)
        days = 0
        found = False
        for year_text, month_text, day_text in _SENTENCE_PART_RE.findall(
            segment
        ):
            if year_text:
                val = parse_chinese_number(year_text)
                if val:
                    days += val * 365
                    found = True
            elif month_text:
                val = parse_chinese_number(month_text)
                if val:
                    days += val * 30
                    found = True
            elif day_text:
                val = parse_chinese_number(day_text)
                if val:
                    days += val
                    found = True
        if found:
            values.append(days)
    return max(values) if values else None


def _extract_fine(compact: str) -> tuple[int | None, str]:
    best: int | None = None
    best_kind = ""
    for match in _FINE_RE.finditer(compact):
        amount = parse_chinese_number(match.group(2))
        if amount is None:
            continue
        if best is None or amount > best:
            best = amount
            best_kind = match.group(1)
    return best, best_kind


def _extract_probation(compact: str) -> tuple[float | None, bool]:
    found = False
    years: float | None = None
    for match in _PROBATION_RE.finditer(compact):
        found = True
        if match.group(1):
            val = parse_chinese_number(match.group(1))
            # Taiwan probation is bounded (typically <= 5 years); reject
            # OCR/date-adjacent runs such as a timestamp followed by 年.
            if val is not None and 0 < val <= 20:
                years = float(val)
    return years, found


def _extract_party_roles(header_text: str) -> list[str]:
    compact = _WS_RE.sub("", header_text[:1200])
    roles = [role for role in _PARTY_ROLES if role in compact]
    # Avoid counting 被告/原告 when they are only substrings of longer roles.
    deduped = []
    for role in roles:
        if role == "原告" and any(r in compact for r in ("再審原告", "上訴人")):
            # Still meaningful when the main header has 原告; keep only if it
            # appears with a typical label boundary.
            if not re.search(r"(?:^|[^再審])原告", compact):
                continue
        deduped.append(role)
    return deduped


def _appeal_result(compact: str, court: str, title: str) -> str:
    if re.search(r"上訴駁回|駁回上訴|抗告駁回|駁回抗告|駁回其抗告|再抗告駁回", compact):
        return "駁回上訴"
    if re.search(r"撤銷發回|發回原法院|發回更審|發回.{0,8}法院", compact):
        return "發回更審"
    if re.search(r"上訴不受理|抗告不受理", compact):
        return "不受理"
    if re.search(
        r"(?:原判決|原審判決|原裁定)[^。；]{0,90}?(?:撤銷|廢棄)"
        r"|撤銷(?:原判決|原審判決|原裁定)",
        compact,
    ):
        return "撤銷改判"
    if any(
        token in court
        for token in ("高等法院", "最高法院", "最高行政法院", "最高軍事法院")
    ) or any(token in title for token in ("上訴", "抗告", "再審", "再抗告")):
        return "其他"
    return ""


def _criminal_outcome(title: str, compact: str, court: str) -> str:
    if "附帶民事訴訟" in compact and "移送" in compact:
        return "移送民事庭"
    if (
        "定應執行" in title
        or "定其應執行" in title
        or re.search(r"應執行(?:有期|拘役|罰金|罰鍰)", compact)
        or ("所犯如附表所示" in compact and "應執行" in compact)
    ):
        return "定應執行刑"
    if "無罪" in compact and "無罪推定" not in compact:
        return "無罪"
    if "免訴" in compact:
        return "免訴"
    if "不受理" in compact:
        return "不受理"
    if "管轄錯誤" in compact:
        return "管轄錯誤"
    if re.search(r"(?:判決|判處|處)[^。]{0,20}免刑|免除其刑", compact):
        return "免刑"
    if _appeal_result(compact, court, title):
        appeal = _appeal_result(compact, court, title)
        if appeal in ("駁回上訴", "撤銷改判", "發回更審", "不受理"):
            return appeal
    if re.search(
        r"(?:處|判處|科以|宣告)(?:有期徒刑|拘役|罰金)"
        r"|(?:犯|係犯)[^。]{0,60}(?:罪|法)[^。]{0,30}(?:處|判處)"
        r"|應執行有期徒刑",
        compact,
    ):
        return "有罪"
    if re.search(
        r"簡式審判程序|簡易判決處刑|通常程序審理|準備程序|延長羈押|"
        r"停止羈押|具保|交保|觀察勒戒|強制戒治|撤銷緩刑|沒收|沒入|"
        r"假釋|保護管束|聲請回復原狀|交付審判|再審|非常上訴|更定其刑|"
        r"定應執行|補充判決|更正",
        compact,
    ):
        return "程序裁定"
    return "未能判定"


def _civil_outcome(title: str, compact: str, court: str) -> str:
    appeal = _appeal_result(compact, court, title)
    if appeal:
        return appeal
    if "和解成立" in compact or "調解成立" in compact:
        return "和解/調解成立"
    if re.search(r"補正|命原告|補繳裁判費|補繳第一審裁判費", compact):
        return "補正裁定"
    if re.search(r"(?:移送|移轉管轄)", compact):
        return "移送"
    if "公示催告" in compact:
        return "公示催告"
    if "公示送達" in compact:
        return "公示送達"
    if re.search(r"承受訴訟|易科罰金之折算標準|確定訴訟費用額|選任|解任|備查|更正", compact):
        return "程序裁定"
    if re.search(r"確認[^。]{0,90}(?:不存在|無效|成立)|法律關係不存在", compact):
        return "准許"
    if re.search(r"原告(?:之訴|其餘之訴|其餘之請求)[^。]{0,20}駁回|駁回原告之訴", compact):
        if re.search(
            r"被告[^。]{0,20}?(?:應|須)(?:連帶)?(?:給付|返還|賠償|塗銷|將|協同|容忍|履行|支付|清償|移轉|拆除|遷讓)",
            compact,
        ):
            return "部分准許"
        return "駁回"
    if re.search(r"被告[^。]{0,20}?(?:應|須)(?:連帶)?(?:給付|返還|賠償|塗銷|將|協同|容忍|履行|支付|清償|移轉|拆除|遷讓)", compact):
        return "准許"
    if re.search(r"聲請駁回|請求駁回|再審之訴駁回|請求權不存在", compact):
        return "駁回"
    if re.search(r"准予|准許|許可", compact):
        return "准許"
    if "未據繳納" in compact or "補正" in compact:
        return "補正裁定"
    return "未能判定"


def _administrative_outcome(title: str, compact: str, court: str) -> str:
    appeal = _appeal_result(compact, court, title)
    if appeal:
        return appeal
    if re.search(r"原告(?:之訴|其餘之訴)[^。]{0,20}駁回|駁回原告之訴", compact):
        if re.search(
            r"(?:原處分|訴願決定|再訴願決定)[^。]{0,30}(?:撤銷|部分撤銷)",
            compact,
        ):
            return "部分撤銷"
        return "駁回"
    if re.search(
        r"(?:原處分|訴願決定|再訴願決定|原判決)[^。]{0,30}撤銷"
        r"|撤銷(?:原處分|訴願決定|原判決)",
        compact,
    ):
        return "撤銷"
    if re.search(r"續予收容|延長收容|停止收容|准予收容|收容異議駁回|異議駁回", compact):
        return "駁回" if "駁回" in compact else "准許"
    if re.search(r"停止執行|裁定停止", compact):
        return "程序裁定"
    if re.search(r"准予|准許|許可", compact):
        return "准許"
    return "未能判定"


def _noncont_outcome(title: str, compact: str, court: str) -> str:
    appeal = _appeal_result(compact, court, title)
    if appeal:
        return appeal
    if title.startswith("支付命令") or "支付命令" in compact:
        if re.search(
            r"債務人應(?:向債權人)?(?:給付|返還|連帶給付|清償|支付|賠償)",
            compact,
        ):
            return "准許"
        if "駁回" in compact:
            return "駁回"
    if title.startswith("本票裁定"):
        if re.search(r"准予強制執行|得為強制執行|准予", compact):
            return "准許"
        if "駁回" in compact:
            return "駁回"
    if re.search(r"准予|准許|認可|許可", compact):
        return "准許"
    if "駁回" in compact:
        return "駁回"
    if "更正" in compact:
        return "更正裁定"
    if "公示催告" in compact or "催告" in compact:
        return "公示催告"
    if re.search(r"選任|解任|解任|許可|備查", compact):
        return "程序裁定"
    return "未能判定"


def _other_outcome(title: str, compact: str, court: str) -> str:
    appeal = _appeal_result(compact, court, title)
    if appeal:
        return appeal
    if "不受理" in compact:
        return "不受理"
    if "駁回" in compact:
        return "駁回"
    if re.search(r"懲戒處分|撤職|休職|降級|減俸|記過|申誡", compact):
        return "懲戒處分"
    if "撤銷" in compact:
        return "撤銷"
    if re.search(r"准予|准許|認可", compact):
        return "准許"
    return "其他"


def extract_outcome_fields(row: dict[str, Any]) -> dict[str, Any]:
    """Extract all P3 outcome fields from one judgment row."""
    full_text = str(row.get("full_text") or "")
    title = str(row.get("title") or "")
    court = str(row.get("court_normalized") or "未對應")
    l1 = classify_title(title)
    start, end, compact, method = _extract_main_section(full_text)
    procedure = l1
    if l1 in ("行政", "其他") and re.search(
        r"處(?:有期徒刑|拘役|罰金)|犯[^。]{0,40}罪[^。]{0,20}處",
        compact,
    ):
        procedure = "刑事"

    if procedure == "刑事":
        outcome = _criminal_outcome(title, compact, court)
    elif procedure == "行政":
        outcome = _administrative_outcome(title, compact, court)
    elif procedure == "非訟":
        outcome = _noncont_outcome(title, compact, court)
    elif procedure == "民事":
        outcome = _civil_outcome(title, compact, court)
    else:
        outcome = _other_outcome(title, compact, court)

    sentence_months = _extract_sentence(compact)
    detention_days = _extract_detention(compact)
    fine_amount, fine_kind = _extract_fine(compact)
    probation_years, has_probation = _extract_probation(compact)
    appeal_result = _appeal_result(compact, court, title)
    confiscation = bool(re.search(r"沒收|沒入", compact))
    confiscation_amount = None
    if confiscation:
        match = re.search(
            rf"(?:沒收|沒入)[^。；]{{0,30}}?(?:新臺幣|新台幣)?([{_NUMBER_CHARS}]+)元",
            compact,
        )
        if match:
            confiscation_amount = parse_chinese_number(match.group(1))

    dispositions: list[str] = []
    for term, label in (
        ("有期徒刑", "有期徒刑"),
        ("拘役", "拘役"),
        ("罰金", "罰金"),
        ("罰鍰", "罰鍰"),
        ("緩刑", "緩刑"),
        ("沒收", "沒收"),
        ("沒入", "沒入"),
        ("保安處分", "保安處分"),
        ("保護管束", "保護管束"),
        ("觀察勒戒", "觀察勒戒"),
        ("強制戒治", "強制戒治"),
        ("易科罰金", "易科罰金"),
        ("易服勞役", "易服勞役"),
    ):
        if term == "緩刑":
            if has_probation:
                dispositions.append(label)
        elif term in compact:
            if term in ("罰金",) and fine_amount is None and "罰金" not in compact:
                continue
            dispositions.append(label)
    if l1 == "民事":
        if re.search(r"被告[^。]{0,20}給付", compact):
            dispositions.append("民事給付")
        if "假執行" in compact:
            dispositions.append("假執行")
        if "訴訟費用" in compact:
            dispositions.append("訴訟費用")

    header = full_text[: min(1200, start if start else 1200)]
    party_roles = _extract_party_roles(header)

    if outcome == "未能判定":
        confidence = 0.35
    elif method in ("main_heading", "judge_clause"):
        confidence = 0.9
    else:
        confidence = 0.7

    return {
        "jid": row["jid"],
        "jdate": row.get("jdate") or "",
        "y": str(row.get("jdate") or "")[:4],
        "court": court,
        "title": title,
        "l1": l1,
        "procedure": procedure,
        "outcome": outcome,
        "disposition_types": dispositions,
        "sentence_months": sentence_months,
        "detention_days": detention_days,
        "fine_amount": fine_amount,
        "fine_kind": fine_kind,
        "probation_years": probation_years,
        "appeal_result": appeal_result,
        "confiscation": confiscation,
        "confiscation_amount": confiscation_amount,
        "party_roles": party_roles,
        "main_text_start": start,
        "main_text_end": end,
        "extraction_method": method,
        "confidence": confidence,
        "rule_version": RULE_VERSION,
    }


@dataclass(frozen=True)
class OutcomeSummary:
    total: int
    classified: int
    unknown: int

    @property
    def classified_rate(self) -> float:
        return self.classified / self.total if self.total else 0.0
