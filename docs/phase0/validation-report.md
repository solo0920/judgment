# Phase 0 驗證與抽查報告

- **日期**：2026-12-07
- **狀態**：工程驗證完成；人工抽查待填
- **輸入**：`data/benchmarks/phase0_pilot_candidates.json`
- **驗證腳本**：`scripts/phase0_validate_candidates.py`

---

## 1. 自動驗證結果

```text
候選總數          300
已檢查            300
錯誤              0
金融候選          200
非金融候選        100
```

每筆候選都檢查：

- 法規是否存在且 current
- `source_type` 與候選一致
- `law_version_id` 與現行版本一致
- `content_hash` 與 DB 條文一致
- `article_excerpt` 確實出現在現行條文中
- `candidate_id` 不重複

結果檔案：`data/benchmarks/phase0_pilot_candidates_validation.json`

---

## 2. 人工抽查清單

檔案：`data/benchmarks/phase0_pilot_spotcheck_30.csv`  
可列印版：`data/benchmarks/phase0_pilot_spotcheck_30.html`

```text
總筆數            30
金融              15
非金融            15
不同法規數        30
validation=ok     30
```

抽查設計：

- 每個 scope 各 15 筆。
- 每筆來自不同法規，避免同一法規主導。
- 種子 `20261207`，可重現。
- CSV 含完整條文、官方 URL、`content_hash`、`reviewer_notes`、`reviewer_decision`。

**待人工**：由法律／領域審閱者逐筆確認：

- 法規與條號是否正確。
- 條文是否為現行版本。
- 是否適合拿來生成該 scope 的題目。
- 有無需要排除的條文（例如過短、純程序、無實質規範）。

### 2.1 條文品質旗標

抽樣腳本現在會優先選長條文；只有為了法規覆蓋才會選短條文。300 筆候選的品質旗標：

| 旗標 | 數量 | 說明 |
| --- | ---: | --- |
| `short_lt_80` | 54 | 條文少於 80 字 |
| `definition` | 9 | 含「本法所稱」或主管機關定義 |
| `cross_reference` | 15 | 含「準用」等跨條文引用 |
| `commencement` | 1 | 含「施行日期」 |
| `purpose` | 3 | 含「特制定本法」 |

30 筆抽查中：

- 7 筆 `short_lt_80`
- 2 筆 `cross_reference`

**Phase 1 建議**：

- `short_lt_80`、`commencement`、`purpose` 不適合生成 `law_concept`；可保留給 `article_lookup` 或直接跳過。
- `definition` 可生成「名詞定義」題，但答案必須嚴格限於條文。
- `cross_reference` 需把被引用的條文一起放進 context，否則答案容易不完整。
- 每一題仍要人工覆核，不能只看旗標。

---

## 3. 抽樣過程中發現的分類問題

初版非金融對照組曾包含：

- `民法`
- `消費者保護法`
- `個人資料保護法`

這三部法其實都在 99 項金融白名單內，因此不能當非金融對照。已修正為：

- 移除上述三部法。
- 加入 `醫療法`、`社會秩序維護法`、`文化資產保存法`。
- 在 `scripts/phase0_sample_pilot_candidates.py` 加上防呆：非金融清單若命中金融白名單，腳本直接失敗。

這也確認了一個重要語意：

> `financial` 在這個 pilot 指的是「在 99 項白名單範圍內」，不是「法律關係實質上屬於金融」。白名單包含民法、消保法、個資法、公司法、票據法、海商法等一般民商法。

---

## 4. 白名單建議映射

檔案：`data/benchmarks/phase0_financial_whitelist_proposed_mapping.csv`

```text
總數              99
keep_exact        72
propose_alias     11
needs_legal_review 7
exclude_candidate  8
split_required     1
```

其中 2 項 `keep_exact` 原本可精確對應，但現行 snapshot 標示為廢止法規（信用合作社／票券商內部控制），已改列 `exclude_candidate`，不納入服務與抽樣。

高信心 alias 範例：

- `證券商辦理期貨交易輔助業務管理規則` → `證券商經營期貨交易輔助業務管理規則`
- `證券投資信託事業管理規則` → `證券投資信託事業管理規則（93.10.30 訂定）`
- `金融消費爭議處理機構評議委員資格與指派辦法` → `金融消費爭議處理機構評議委員資格條件聘任解任及評議程序辦法`
- `證券投資人及期貨交易人保護機構調處規則` → `證券投資人及期貨交易人保護機構調處委員會組織及調處辦法`
- `臺灣地區與大陸地區金融業務往來及投資許可辦法` → `臺灣地區與大陸地區金融業務往來及投資許可管理辦法`

需要法務／領域確認：

- `防制洗錢及打擊資恐內部控制與稽核制度實施辦法`：現行規範依業別拆分，需決定用哪幾部。
- `票券商管理規則`：現行「票券商管理辦法」已廢止，另有負責人／業務人員管理規則，範圍不同。
- `人身保險商品審查應注意事項`、`財產保險商品審查應注意事項`：現行 DB 無直接對應，可能與保險商品銷售前程序準則相關。
- `銀行對同一人同一關係人或同一關係企業之授信限額規定`：可能由銀行法授權辦法或函令規範。
- `銀行自有資本與風險性資產之計算方法審查原則及配息限制遵行辦法`：可能已被銀行資本適足性辦法取代。

---

## 5. 全法規 scope 查驗

檔案：`data/benchmarks/phase0_scope_verification_all_laws.json`

```text
所有 current rows        11,809
廢止法規排除              3,525
有效法規／命令            8,284
白名單有效法規               72
非白名單有效法規          8,212
false positives               0
false negatives               0
```

測試方式：對每一部有效法規／命令，建立「請說明《法規名稱》的規定。」並把該法規放進 `law_sources`，檢查 `is_financial_query()`：

- 白名單法規必須回傳 in-scope。
- 非白名單法規必須回傳 out-of-scope，即使名稱含「保險、銀行、基金、投資」等金融關鍵詞。
- 泛金融但沒有明確法規的問題（例如「詐騙集團車手的刑責是什麼？」）仍可走關鍵詞 fallback。

另外，白名單有 2 項精確對應但屬廢止法規（信用合作社／票券商內部控制），已從服務與抽樣中排除。

---

## 6. 下一步

1. 人工填寫 `phase0_pilot_spotcheck_30.csv` 的 reviewer 欄位。
2. 法務／領域確認 `phase0_financial_whitelist_proposed_mapping.csv` 的 25 項。
3. 確認後，Phase 1 才開始用官方條文生成題目。
4. 生成時仍須：

   - `pending_review`
   - `visibility=shared`
   - `quality_tier=silver`
   - `provenance` 含官方 URL、版本、hash、授權、生成方式
   - 人工逐題覆核後才能 `accepted`

---

## 7. 參考

- `docs/phase0/pilot-design.md`
- `docs/phase0/authorization-matrix.md`
- `data/benchmarks/phase0_pilot_candidates_validation.json`
- `data/benchmarks/phase0_pilot_spotcheck_30.csv`
- `data/benchmarks/phase0_financial_whitelist_proposed_mapping.csv`
