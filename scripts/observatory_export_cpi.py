#!/usr/bin/env python3
"""Fetch Taiwan headline CPI from the DGBAS stat page and cache annual means.

Source: 行政院主計總處 消費者物價指數 (民國110年=100)
https://www.stat.gov.tw/Point.aspx?sid=t.2&n=3581&sms=11480

The page embeds the monthly series in a hidden ``hidChartData`` JSON field.
We average monthly index values by Gregorian year into
``build/observatory/cpi_taiwan.json``.  For 2026 only available months
(Jan-Nov at retrieval time) are averaged and recorded as ``months_2026``.
"""

from __future__ import annotations

import html
import json
import re
from collections import defaultdict
from datetime import datetime, timezone
from pathlib import Path
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "build" / "observatory" / "cpi_taiwan.json"
SOURCE_URL = "https://www.stat.gov.tw/Point.aspx?sid=t.2&n=3581&sms=11480"


def main() -> None:
    request = Request(SOURCE_URL, headers={"User-Agent": "judgment-observatory-cpi/1.0"})
    raw = urlopen(request, timeout=30).read().decode("utf-8", errors="replace")
    match = re.search(
        r'id="ContentPlaceHolder1_hidChartData"\s+value="([^"]+)"', raw
    )
    if not match:
        raise SystemExit("CPI hidChartData not found")
    payload = json.loads(html.unescape(match.group(1)))
    series = payload[0]
    if "消費者物價指數" not in str(series.get("Title", "")):
        raise SystemExit(f"unexpected CPI series title: {series.get('Title')}")
    annual: dict[int, list[float]] = defaultdict(list)
    for row in series.get("data", []):
        year = int(str(row["Date"]).split("/")[0])
        annual[year].append(float(row["Value"]))
    out = {
        "source": "行政院主計總處 消費者物價指數(民國110年=100)",
        "source_url": SOURCE_URL,
        "series_title": series.get("Title"),
        "base_year": 2021,
        "retrieved_at": datetime.now(timezone.utc).isoformat(),
        "method": "monthly CPI annual arithmetic mean; 2026 uses available months",
        "annual_index": {
            str(year): round(sum(values) / len(values), 2)
            for year, values in sorted(annual.items())
            if 1996 <= year <= 2026 and values
        },
        "months_2026": len(annual.get(2026, [])),
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"wrote {OUT} years={len(out['annual_index'])} months_2026={out['months_2026']}")


if __name__ == "__main__":
    main()
