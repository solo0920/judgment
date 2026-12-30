# 司法觀測 v2 — 實作與人工驗收報告

- 產生時間：2026-12-29T20:46:44+08:00
- 正式站：<https://judgment.ragdemo.win>
- 預設決策：見 [`decisions.md`](./decisions.md)（D-01～D-12，待人工覆核）
- 驗收清單：見 [`acceptance-checklist.md`](./acceptance-checklist.md)

## 1. 本輪完成項目

| 項目 | 狀態 | 證據／數字 | 備註 |
|---|---|---|---|
| P3 裁判結果抽取（JFULL 主文規則） | 已建置，待人工驗收 | 規則 `rule-regex-v1.0`；已處理 22,734,700 筆；主文定位＋判決如下 19,864,098 筆（87.4% 已分類，未能判定 2,870,602 筆） | `observatory_outcomes` 表；欄位含主文 span、方法、信心值 |
| 05 裁判結果頁 | 已建置 | 結果／處分／刑度／罰鍰／緩刑／上訴／沒收／當事人角色 | 名片不混算、小樣本 n<30 抑制；CPI 2021=100 |
| 24 關鍵字全量 | 已建置 | 22,734,700 筆全量文件；31 年度 | 全量 `strpos` 字典比對，非語意模型；`TABLESAMPLE` 已移除 |
| 當事人角色（去識別化） | 已建置 | 有角色標記 22,708,971 筆 | 只存通用角色，不存姓名 |
| 月份 × 案件（#02） | 已建置 | Top 30 案由 × 年月切片 9962 列 | 全量掃描切片；頁 01 月別堆疊圖 |
| 法院 × 結果（#09） | 已建置 | Top 25 法院 × 程序 × 結果 | 頁 02 法院結果卡 |
| 案件 × 結果（#08） | 已建置 | Top 40 案由 × 程序 × 結果 | 頁 05 案由結果表 |
| 案件 × 金額（#10） | 已建置 | 法院×案由／案由平均罰鍰（n≥30） | 頁 05 圖表與表格 |
| 證據 × 案件（#12） | 已建置 | 30 案由 × 5 證據詞切片 | 頁 06 證據詞×案由熱表 |
| DimLegalVersion | 已建置 | 237,229 版本段（現行 236,995／歷史 234）；覆蓋 11,809 法規 | `observatory_legal_versions`；有效期段與 762,381 快照列對帳 |
| 條號正規化／項款目拆分 | 已建置 | 現行條文 222,152 條；含之款 7,262 條；重複格式 0 組；多項條文 77,099 筆（34.71%） | 規則近似解析，經人工驗收 |
| Neo4j 法規知識圖譜（P4） | 已接入本地快照 | Law 11,809／Article 222,152／Judgment 20,808；PART_OF 222,152／CITES 101,176 | demo profile 判決覆蓋 20,808（0.0915%）；非全量 22.7M 圖譜 |
| Qdrant 語意檢索（P4） | 已接入本地快照 | `judgments_current` 4,714,967 points（20.74%）；`legal_articles_current` 222,144 points（現行條文 99.996%） | 本地服務實際檢索樣本已寫入快照；判決索引為 4.7M 金融子集 |
| 法院庭別／簡易庭解析 | 已建置 | 原始 `court` 欄位解析（見頁 07） | D-11 |
| CPI 名目／實質罰鍰 | 已建置 | 31 年度；2021=100；來源主計總處 | 2026 以 1–11 月平均（11 個月） |
| DQ 補測（JSON 格式／PDF 下載等） | 已實測 | JSON 全量 raw parquet 掃描 22,881,015 列、malformed 0（0.0000%）；PDF 抽樣 n=148、成功率 100.00%；hash 重複超額 165,741（0.729%）；快照差額 1；空白全文 6；法院庭別可辨識 76.43% | 詳見 `build/observatory/dq_supplement.json` 與頁 07 |
| Power BI PBIP（9 頁） | 已生成 | `build/observatory/pbip/judgment.pbip`（另複本 `powerbi/observatory/`） | 內嵌聚合快照；需在 Windows Power BI Desktop 實際開啟確認 |
| 正式站部署 | 已完成 | <https://judgment.ragdemo.win> | 資產版本見回報 |
| 驗收回歸測試 | 已通過 | `tests/test_observatory_outcomes.py` 與相關 `test_web.py` 子集 | 完整 pytest 仍有兩個既有 CSS 測試失敗，非本輪造成 |

## 2. 尚未完成／限制（不可當成已驗收）

1. **P3 規則精確度尚未人工驗收**：`observatory_outcomes` 為 deterministic regex 抽取；未達「已驗收」前，所有結果比例、平均罰鍰、緩刑率、上訴維持率都只能視為待複核統計。請使用 `build/observatory/outcome_validation_sample.csv` 進行分層抽樣複核（建議每程序／結果至少 30–100 筆，或直接使用附帶樣本）。
2. **全量法條引用重建（22.7M）尚未執行**：`citations`／`matched_laws` 仍為 legacy 20.74%（4,715,019 筆，金融子集）。本輪已建置正規化條號與 DimLegalVersion，但未重跑全量引用抽取；頁面已明確標示。
3. **Neo4j / Qdrant 非全量索引**：Neo4j demo profile 為證券交易法 subset（20,808 判決）；Qdrant judgments_v005 為 4,714,967 筆（20.74%）；兩者介面與查詢已接入，但全量 22.7M 重建需另排資源與排程。
4. **L1 規則推估 v0.1**：仍待法務驗收（全站圖表已標示）。
5. **L3 / L4**：L3 為 JTITLE 規則分類 v1.0（Top 500 案由 93.4%）；L4 為處分類型／關鍵字規則特徵，非 NLP 語意模型。
6. **正式 Power BI Service / 閘道**：未設定；先以本機 Power BI Desktop 開啟 PBIP 驗收（D-02）。
7. **決定事項 D-01～D-12**：已採預設值（見 decisions.md），請人工逐項確認或否決。

## 3. 資料表／輸出清單

- PostgreSQL 新表：`observatory_outcomes`（22,734,700 筆）、`observatory_legal_versions`（237,229 筆）。原始表未被修改。
- 前端：`src/judgment/web/static/assets/observatory/`（Shadow DOM 內嵌、主題同步、頁 02–07 已更新）、`src/judgment/web/static/assets/observatory/data/obs_data.js`。
- 腳本：`scripts/observatory_*.py`、`scripts/observatory_refresh.sh`。
- 證據：`build/observatory/`（`outcomes_summary.json`、`keywords_full.json`、`title_slices.json`、`cpi_taiwan.json`、`legal_versions.json`、`graph_qdrant.json`、`dq_supplement.json`、`outcome_validation_sample.csv`、`pbip/`）。
- 驗收文件：`docs/observatory-acceptance/`。
