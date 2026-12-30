# 司法觀測 v2 — 資料與方法口徑

本文件說明本次「全部實作」的資料來源、抽取規則與可重現方式，供人工驗收對照。

## 1. 資料來源與版本

- PostgreSQL `judgment_documents`：`source_category='051' AND is_current`，22,734,700 筆（1996-01-01–2026-09-30；2026 僅 1–9 月）。
- 原始匯出時間：2026-12-29（最新 current 快照 2026-09，來源更新日 2026-11-16）。
- `052`（803 筆）、`053`（26 筆）、`054`（0 筆）維持獨立，不併入 051。
- 原始資料表不改寫；新增表：
  - `observatory_outcomes`：P3 規則抽取明細（每 JID 一列，可回溯 `main_text_start/main_text_end`）。
  - `observatory_legal_versions`：DimLegalVersion 條文有效期段（237,229 列；來源 762,381 筆條文快照列）。

## 2. P3 裁判結果抽取（`observatory_outcomes`）

- 規則版本：`rule-regex-v1.0`（`src/judgment/observatory_outcomes.py`）。
- 流程：
  1. 以 `判決如下`／`裁定如下`、行首 `主文` 定位主文區；若無，由文首推論。
  2. 於 `事實及理由`、`理由`、`犯罪事實`、`據上論結`、`中華民國` 等段落起點截斷，避免理由欄污染。
  3. 程序別（`procedure`）預設採 L1 規則推估 v0.1；若行政／其他案由主文有明確刑事判決句（處有期徒刑／拘役／罰金、犯…罪處…），校正為刑事。
  4. 抽取欄位：
     - `outcome`：程序別結果分類（例如刑事：有罪／無罪／定應執行刑／駁回上訴／程序裁定等；非訟：准許／駁回等）。
     - `disposition_types`：主文命中處分類型（可複選）。
     - `sentence_months`：有期徒刑換算月數（年×12＋月）。
     - `detention_days`：拘役日數。
     - `fine_amount` / `fine_kind`：罰金／罰鍰名目金額（新臺幣元）。
     - `probation_years`：緩刑年數（排除「撤銷緩刑」；上限 20 年避免日期字串誤判）。
     - `appeal_result`：駁回上訴／撤銷改判／發回更審／不受理／其他。
     - `confiscation` / `confiscation_amount`：沒收／沒入與可解析金額。
     - `party_roles`：書狀當事人角色通用類別（去識別化；不保存姓名）。
     - `main_text_start` / `main_text_end`：原 JFULL 主文區字元起訖；`extraction_method`、`confidence`、`rule_version` 保留供稽核。
- 已知限制：
  - 純規則式，未使用 AI；`未能判定` 保留，不以推估補值。
  - 金額只抽主文命中金額；不處理多被告／多罪之逐項明細拆分。
  - 小樣本依 D-10：`n < 30` 不顯示推估平均／比例。
  - 人工驗收：`build/observatory/outcome_validation_sample.csv` 為分層抽樣清單，可逐筆填寫 reviewer_verdict；必要時重跑修正規則。
- 重跑：`uv run python scripts/observatory_extract_outcomes.py --resume --workers 8`。

## 3. 全量關鍵字（頁 06）

- 24 詞固定詞表（`src/judgment/observatory_rules.py`）。
- 全量 051 current 22,734,700 筆逐字 `strpos(full_text, term) > 0` 計數；存在率＝含詞文件數 ÷ 該年全量文件數。
- 不是語意模型、未處理否定語境與加權；語意檢索由 Qdrant（本地現有索引）呈現。

## 4. 月份×案件／證據×案件（比較 #02、#12）

- `scripts/observatory_export_title_slices.py` 針對 Top 30 案由全量掃描，輸出：
  - 年月 × 案由計數；
  - 5 個證據詞（證人、監視器、鑑定、搜索、扣押）於全文的命中件數。
- 頁 01 顯示期間內 12 個月 × Top 8 案由堆疊；頁 06 顯示 Top 12 案由 × 5 證據詞熱表。

## 5. DimLegalVersion 與條號正規化（頁 04、07）

- `scripts/observatory_legal_versions.py`：
  - 以 `law_dataset_versions.update_date` 排序各版本，將相同 `(law_id, article_key)` 的連續相同內容摺疊為有效期段；`valid_from_date` 為首見日期、`valid_to_date` 為下次變更日期（現行段為 NULL）。
  - 條號中國數字→阿拉伯數字正規化（含 `第X條之Y`、`第X-Y條` 等），統計重複格式。
  - 以正則近似拆分項／款／目（`paragraph_count`、`item_count`、`has_split`）；表格／換行可能造成近似誤差。
- 本版有效期欄位以資料集快照日為準（約 5 週），非逐條生效日；此限制已記錄於 `build/observatory/legal_versions.json` 的 `data_caveats`。

## 6. Neo4j / Qdrant（P4）

- `scripts/observatory_graph_qdrant_probe.py` 僅讀取本地服務：
  - Neo4j demo profile：法規 11,809、條文 222,152、判決 20,808（CITES 101,176、PART_OF 222,152）；`quality_sample_v1` 判決 1,000。
  - Qdrant aliases：`judgments_current → judgments_v005`（4,714,967 points）、`legal_articles_current → legal_articles_v007`（222,144 points）；收錄 3 組真實相似檢索樣本。
- 索引覆蓋限制：Neo4j demo 判決 0.0915%、Qdrant 判決 20.74%（金融子集）；全量 22.7M 重建未執行，已在頁面與驗收文件標示。

## 7. DQ 補測與 CPI

- `scripts/observatory_dq_probe.py`（唯讀）實測結果（詳見 `build/observatory/dq_supplement.json`）：
  - `content_hash`：distinct 22,568,959；精確超額 **165,741 列（0.729%）**、重複群 104,229 組、群內列 269,970、最大群 1,101。仍列待決，不宣稱重複判決數。
  - 快照 raw 對帳：現行 369 個月合計 22,734,701 vs 文件 22,734,700（**+1**），唯一差異月份為 **202304**（snapshot 82,366 vs 實際 82,365）。
  - `full_text` 空白：**6 筆**（JID 清單在 JSON），且這 6 筆 `full_text_length` 非 0（不一致）。
  - JSON 格式：DuckDB `json_valid` 全量掃描 371 個 raw.parquet、**22,881,015 列 → 0 malformed（0%）**；31 個年度分層樣本 1,962,846 列必要欄位型別異常 0；DB 解析後 `jyear/jdate` 不一致 2,807,351（12.35%）。
  - PDF 下載：每年 md5 排序取前 5、共 **n=148**，HTTP Range 驗證 **148/148 成功（100%）**。
  - 法院庭別：raw `court` suffix 可辨識**庭別 17,377,115 列（76.43%）**；44 所正規化法院中 41 所有庭別資訊；主要桶：民事庭 7,586,275、其他/未標示 5,357,585、刑事庭 4,865,985、簡易庭 4,039,663、小額 666,638、行政庭 194,554、家事庭 23,928、少年庭 72。
  - 全文長度：<50 字 2,205、>10 萬字 12,616；總字數 53,346,296,786；平均 2,346.47、中位數 1,055。
- `scripts/observatory_export_cpi.py`：主計總處消費者物價指數（民國 110 年＝100）歷年年度平均（1996–2026 共 31 年；2026 為 1–11 月平均）；來源網址與抓取時間寫入 `build/observatory/cpi_taiwan.json`。

## 8. 前端與 PBIP

- 前端：`src/judgment/web/static/assets/observatory/`（Shadow DOM；主題 token 與主系統同步；資料包 `data/obs_data.js` 由 `scripts/observatory_export_bundle.py` 重建）。
- PBIP：`scripts/observatory_pbip_build.py` 產生 `build/observatory/pbip/`（複本 `powerbi/observatory/`），9 頁、內嵌聚合快照；需在 Windows Power BI Desktop 開啟驗收。
- 部署：`scripts/deploy_frontend_pages.sh` 重建 `frontend/` 並部署 Cloudflare Pages `judgment` / `main`。
- 手動刷新：`scripts/observatory_refresh.sh`（不自動註冊排程，D-07）。
