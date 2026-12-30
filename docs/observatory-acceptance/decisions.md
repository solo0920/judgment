# Judicial Observatory v2 — 預設決策（D-01 ~ D-12）

> 本文件記錄本次「全部實作」所採用的工程預設值；依 2026-12-29 使用者授權，先以預設值完成實作與資料建置，於人工驗收時逐項覆核。若人工驗收否決某項，只需調整本表對應決策，不需重做整體架構。

| 編號 | 預設決策 | 實作落點 | 驗收備註 |
|---|---|---|---|
| D-01 | 不另開新 repo；觀測站與分析管線留在現有 `judgment` repo，正式 PBIP 另行輸出至 `powerbi/observatory/` / `build/observatory/pbip/`。 | `src/judgment/web/static/assets/observatory/`、`scripts/observatory_*` | 建議正式版仍可拆成獨立 `pbi_observatory` repo。 |
| D-02 | 以本機 MBP 為資料與 API 主機；靜態前端部署 Cloudflare Pages；正式 Power BI 採本機 Windows Power BI Desktop 開啟 PBIP 驗收，暫不設定 Power BI Service / Gateway。 | `scripts/deploy_frontend_pages.sh`、`build/observatory/pbip/` | 若驗收通過再決定 Service 發佈。 |
| D-03 | 第一版 analytics 資料放在現有 `judgment` PostgreSQL 的 public schema，以 `observatory_` 前綴命名新表；原始表保持唯讀，不覆寫。 | `observatory_outcomes`、`observatory_legal_versions` | 正式環境建議搬至獨立 `analytics` schema 或資料庫。 |
| D-04 | `052`（大法官解釋）、`053`（憲法法庭判決）、`054`（憲法法庭實體裁定）不合併入 `051` 主母體；另列來源對照與各自統計。 | 匯出資料的 `meta.sources`、DQ 頁 | 避免年度與法院口徑斷裂。 |
| D-05 | 憲法法庭列為獨立司法機關層級，不合併到最高法院／最高行政法院；憲法相關案由維持獨立標示。 | 法院層級規則、L1／案件分類 | 保留未來與大法官解釋併軌的彈性。 |
| D-06 | P3 裁判結果先做全部程序（刑事、民事、行政、非訟、其他）的規則抽取；`DimResult` 採程序別獨立詞表；金額同時呈現名目與 CPI 實質（CPI 基期 2021=100，來源主計總處；無法連線時明示以名目為主並保留欄位）。 | `observatory/outcomes` 資料表與頁 05 | 規則版本 `rule-regex-v1.0`；小樣本依 D-10 抑制。 |
| D-07 | 不動既有 `23:19` 排程；新增可手動重跑的 `scripts/observatory_refresh.sh`（匯出 → 驗證 → 建置 PBIP），不自動註冊 LaunchAgent。 | 新腳本與驗收文件 | 由人工驗收後決定是否加入排程。 |
| D-08 | P3 裁判結果抽取只使用規則式 regex（無數字 API 成本、可逐筆回溯）；保留 `extraction_method`、`confidence`、`rule_version` 與全文起訖位置。AI/LLM 僅作為後續輔助，不單獨作為結果欄位來源。 | `src/judgment/observatory_outcomes.py` | 規則錯誤可重跑修正；不產生不可解釋的推估值。 |
| D-09 | PBIP 以 Power BI Desktop 目前 TMDL/PBIR 格式產生；觀測站預設淺色 Claude 主題，深色模式沿用主系統 `data-appearance="dark"` tokens。 | `scripts/observatory_pbip_build.py` | 需在 Windows Power BI Desktop 實開確認版面與 Refresh。 |
| D-10 | 小樣本門檻 `n < 30`：不顯示比例／平均等推估，改顯示「—（n<30）」。 | 頁 02、03、05、06 與 PBIP measures | 門檻可改；若改動門檻須重算快照。 |
| D-11 | Parser 範圍：判決主文欄位抽取、法條條號中文數字正規化、條文項／款／目拆分、法院簡易庭／庭別由原始 `court` 欄位解析；不在本次重寫判決全文 NLP 分章。 | `observatory_outcomes.py`、`observatory_legal_versions`、DQ 頁 | 法規 `law` 原文分項／條號正規化已完成；進階 NLP 分章列後續。 |
| D-12 | DQ 頁欄位與門檻：保留原 8 項，新增 JSON 格式異常率、PDF 實際下載成功率、重複 hash、快照 raw 對帳、空白全文、法院庭別、法條正規化／拆分、DimLegalVersion；欄位完整率 <95% 警告、JSON 異常率 >0.1% 警告、PDF 成功率 <80% 警告。 | 頁 07、`build/observatory/dq_supplement.json` | 門檻可於驗收會議調整。 |

## 共用口徑

- 主母體：`judgment_documents` 中 `source_category='051' AND is_current`（22,734,700 筆，資料期間 1996-01-01–2026-09-30）。
- L1 規則推估維持 `v0.1`，頁面持續標示「待法務驗收」；P3 抽取另以主文證據校正程序別（`procedure`），不改寫原始 `l1`。
- 所有新增資料表／輸出檔皆可重跑、可追溯到 JID 或原始資料版本；不改寫 `judgment_documents`、`law_documents` 等原始表。
