"""Render the Phase 0 30-item spot-check CSV as a print-friendly HTML page."""

from __future__ import annotations

import csv
import html
from pathlib import Path

INPUT = Path("data/benchmarks/phase0_pilot_spotcheck_30.csv")
OUTPUT = Path("data/benchmarks/phase0_pilot_spotcheck_30.html")


def main() -> int:
    with INPUT.open(encoding="utf-8", newline="") as handle:
        rows = list(csv.DictReader(handle))

    body_rows = []
    for index, row in enumerate(rows, 1):
        flags = row.get("quality_flags") or "—"
        body_rows.append(
            f"""
            <tr>
              <td class="num">{index}</td>
              <td><span class="scope {html.escape(row['scope_hint'])}">{html.escape(row['scope_hint'])}</span></td>
              <td>
                <strong>{html.escape(row['law_name'])}</strong><br>
                <span class="muted">{html.escape(row['article_no'])}</span>
              </td>
              <td class="article">{html.escape(row['article_content'])}</td>
              <td class="meta">
                <div>{html.escape(str(row['char_count']))} 字</div>
                <div class="flags">{html.escape(flags)}</div>
                <a href="{html.escape(row['law_url'])}" target="_blank" rel="noreferrer">官方條文</a>
              </td>
              <td class="review"><div class="review-box"></div></td>
            </tr>
            """
        )

    document = f"""<!doctype html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<title>Phase 0 抽查 30 筆</title>
<style>
  :root {{ color-scheme: light; }}
  body {{ font-family: "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif;
         margin: 32px; color: #1f2937; background: #fff; }}
  h1 {{ font-size: 24px; margin: 0 0 8px; }}
  .summary {{ color: #4b5563; margin-bottom: 24px; line-height: 1.7; }}
  .summary code {{ background: #f3f4f6; padding: 2px 5px; border-radius: 4px; }}
  table {{ width: 100%; border-collapse: collapse; table-layout: fixed; }}
  th, td {{ border: 1px solid #d1d5db; padding: 10px; vertical-align: top; text-align: left; }}
  th {{ background: #f3f4f6; font-size: 13px; position: sticky; top: 0; }}
  td {{ font-size: 13px; line-height: 1.65; }}
  .num {{ width: 36px; text-align: right; color: #6b7280; }}
  .scope {{ display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 12px; white-space: nowrap; }}
  .scope.financial {{ background: #dcfce7; color: #166534; }}
  .scope.non_financial {{ background: #dbeafe; color: #1e40af; }}
  .article {{ white-space: pre-wrap; width: 40%; }}
  .meta {{ width: 140px; font-size: 12px; color: #4b5563; }}
  .flags {{ color: #b45309; word-break: break-all; margin: 4px 0; }}
  .muted {{ color: #6b7280; font-size: 12px; }}
  .review {{ width: 160px; }}
  .review-box {{ min-height: 88px; border-bottom: 1px dashed #9ca3af; }}
  .print {{ position: fixed; right: 24px; bottom: 24px; padding: 10px 16px; border: 0;
            border-radius: 8px; background: #111827; color: #fff; cursor: pointer; }}
  @media print {{
    body {{ margin: 12mm; }}
    .print {{ display: none; }}
    th {{ position: static; }}
    tr {{ break-inside: avoid; }}
  }}
</style>
</head>
<body>
  <h1>Phase 0 抽查 30 筆</h1>
  <div class="summary">
    15 筆金融、15 筆非金融，每筆來自不同法規。請對照右側「官方條文」連結，確認法規／條號、
    現行版本、條文內容與 scope；在右側空白處寫下 review notes 或 decision。<br>
    來源：<code>data/benchmarks/phase0_pilot_spotcheck_30.csv</code>；
    條文來源：全國法規資料庫（OGDL-Taiwan-1.0，使用時請註明出處）。
  </div>
  <table>
    <thead>
      <tr>
        <th>#</th><th>Scope</th><th>法規／條號</th><th>條文</th><th>品質</th><th>Review</th>
      </tr>
    </thead>
    <tbody>
      {''.join(body_rows)}
    </tbody>
  </table>
  <button class="print" onclick="window.print()">列印／另存 PDF</button>
</body>
</html>
"""
    OUTPUT.write_text(document, encoding="utf-8")
    print(OUTPUT)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
