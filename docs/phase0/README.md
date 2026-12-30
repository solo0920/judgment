# Phase 0：官方條文題庫前置作業

- **日期**：2026-12-07
- **狀態**：工程可完成項目已完成；法務確認與人工審閱待辦
- **主結論**：四個外部來源排除、`tw-law-article-chat` 僅附條件參考；以全國法規資料庫官方條文自建題庫。

## 交付物

| 文件／檔案 | 用途 |
| --- | --- |
| `docs/phase0/authorization-matrix.md` | 官方與外部來源的授權矩陣、證據、法務待確認清單 |
| `docs/phase0/pilot-design.md` | 300 題 pilot 抽樣、schema、金融三分類、生成與驗收規則 |
| `docs/phase0/validation-report.md` | 300 筆自動驗證、30 筆抽查、白名單映射結果 |
| `data/benchmarks/phase0_pilot_candidates.json` | 200 金融 + 100 非金融官方條文候選 |
| `data/benchmarks/phase0_pilot_candidates_validation.json` | 300 個候選的 DB 驗證結果（0 errors） |
| `data/benchmarks/phase0_scope_verification_all_laws.json` | 全法規 scope 查驗（8,212 非白名單法規，0 false positives／negatives） |
| `data/benchmarks/phase0_pilot_spotcheck_30.csv` | 30 筆人工抽查清單（15 金融 + 15 非金融，含全文） |
| `data/benchmarks/phase0_pilot_spotcheck_30.html` | 可列印／另存 PDF 的 30 筆抽查頁 |
| `data/benchmarks/phase0_financial_whitelist_reconciliation.csv` | 99 項白名單的初步對帳 |
| `data/benchmarks/phase0_financial_whitelist_proposed_mapping.csv` | 99 項白名單的建議映射（72 exact、11 alias、7 法務、8 排除、1 split） |
| `scripts/phase0_sample_pilot_candidates.py` | 可重跑的抽樣腳本 |
| `scripts/phase0_propose_whitelist_mapping.py` | 產生白名單建議映射 |
| `scripts/phase0_validate_candidates.py` | 驗證候選並產生 30 筆抽查清單 |
| `scripts/phase0_verify_scope_all_laws.py` | 對全法規驗證 99 白名單服務邊界 |
| `scripts/phase0_render_spotcheck_html.py` | 將抽查 CSV 轉成可列印 HTML |
| `tests/test_phase0_artifacts.py` | 確認候選、驗證、白名單與抽查檔的一致性 |

## 已完成

- [x] 全國法規資料庫網站資料開放宣告查核（OGDL-Taiwan-1.0）
- [x] 全國法規資料庫 OpenAPI 端點確認（Ch/En × Law/Order）
- [x] 目前 222,144 條索引來源稽核（官方 API，非第三方資料集）
- [x] 司法院網站資料開放宣告查核（OGDL；API 條款待確認）
- [x] 五個外部資料集的授權決策（四個排除、一個附條件）
- [x] 300 個官方條文候選抽樣（200 金融、100 非金融）
- [x] 100 部非白名單法規分層抽樣（全法規母體 8,284 部）
- [x] 300 個候選 DB 驗證（0 errors）
- [x] 全法規 scope 查驗（8,212 非白名單法規，0 false positives／negatives）
- [x] 30 筆人工抽查清單（15 金融 + 15 非金融）
- [x] 99 項金融白名單對帳（74 精確、25 待人工；72 有效、2 廢止）
- [x] 25 項待對帳的建議映射（11 alias、7 法務、8 排除、1 split）
- [x] 題庫 schema、provenance、scope、quality tier 設計
- [x] 金融／非金融三分類規則
- [x] 非金融 reference-law 回覆契約
- [x] pilot 驗收門檻

## 待辦

- [ ] 法務確認 OGDL 標示格式
- [ ] 法務確認命令／英譯／API 授權
- [ ] 法務確認司法院裁判書 API 條款（若要判決評測）
- [ ] 法務／領域人員確認 25 項白名單的建議映射（`phase0_financial_whitelist_proposed_mapping.csv`）
- [ ] 人工抽查 30 筆候選條文（`phase0_pilot_spotcheck_30.csv`），填 reviewer_notes／decision
- [ ] 指派審閱者與工時
- [ ] Phase 1：LLM 起草、自動驗證、人工覆核

## 快速檢查

```bash
uv run python scripts/phase0_sample_pilot_candidates.py
python - <<'PY'
import json
p = json.load(open("data/benchmarks/phase0_pilot_candidates.json"))
print(p["counts"])
print(p["source"])
PY
```
