# 司法觀測 v2 — 人工驗收清單

> 驗收日期：________________　驗收人：________________
> 規則抽取 v1.0／預設決策 D-01～D-12；請逐項勾選並填寫備註。

## A. 自動化實作與資料（工程師／資料工程）
- [ ] `observatory_outcomes` 表筆數 = 22,734,700（或依抽取執行結果說明）；主鍵與索引存在。
- [ ] P3 抽取樣本複核：使用 `build/observatory/outcome_validation_sample.csv`，至少審閱 100 筆或全部分層；人工一致率 ≥98% 才可將對應程序／結果標為已驗收。
- [ ] 規則版本、`extraction_method`、`confidence`、`main_text_start/end` 可回溯；抽樣 JID 可對回原 JFULL。
- [ ] 全量關鍵字 `keywords_full.json` 總文件數 22,734,700；`obs_data.js` 已由全量資料取代 0.5% 抽樣。
- [ ] `title_slices.json` 已產生（月份×案由、證據詞×案由）；頁 01／06 對應圖表可載入。
- [ ] `observatory_legal_versions` 共 237,229 列，762,381 快照列全數對帳；隨機檢查 10 筆有效期段。
- [ ] DQ 補充報告 `dq_supplement.json` 已檢視：JSON 格式異常率、PDF 下載成功率、hash 重複、快照差額、空白全文 6 筆、法院庭別。
- [ ] CPI 數列（31 年、2021=100）來源與年度平均方法確認。

## B. Web 觀測站（<https://judgment.ragdemo.win>）
- [ ] 00 司法總覽：KPI、圖表與 15 種比較狀態正常。
- [ ] 01 時間趨勢：年度熱圖、月份×案件（#02）可正常顯示。
- [ ] 02 法院與地理：法院側寫含 P3 結果特徵；法院×結果（#09）表格顯示；平均罰鍰 n≥30 抑制規則正確。
- [ ] 03 案件類型：L3 規則分類（Top 500）與 L4 處分／關鍵字特徵卡顯示。
- [ ] 04 法規與法條：legacy 引用覆蓋警示仍在；DimLegalVersion 摘要／版本段數字正確。
- [ ] 05 裁判結果：案件×結果（#08）、案件×金額（#10）、罰鍰/刑度/緩刑/上訴圖表、欄位覆蓋與 P3 方法卡正常；頁面仍標示「待人工驗收」。
- [ ] 06 全文與語意：全量 24 詞、證據×案件（#12）、當事人角色、Neo4j/Qdrant 快照與連結正常。
- [ ] 07 資料品質：DQ 新量測、法規版本、法院庭別顯示正常；無「未實測」殘留（除已明列限制）。
- [ ] 08 判決探索：抽樣明細可篩選、開啟明細、載入完整全文 API（需權限）可用；抽樣口徑清楚標示。
- [ ] Light / Dark / 不同主題切換後觀測站色調與主系統一致；手機寬度無外框重疊。

## C. Power BI PBIP（Windows Power BI Desktop）
- [ ] 開啟 `build/observatory/pbip/judgment.pbip` 或 `powerbi/observatory/judgment.pbip`（Power BI Desktop）。
- [ ] 首次開啟按「重新整理」後 9 頁與內嵌資料表正常載入，無錯誤。
- [ ] 00 總覽～08 探索共 9 頁可切換；KPI/表格/長條圖顯示合理。
- [ ] 資料表與量值（DimYear、FactOutcome、FactFineYear、FactSentenceYear、FactProbationYear、FactAppealYear、FactKeywordYear、FactL3、FactLegalVersionSummary、FactDQ、FactGraphQdrant 等）可展開。
- [ ] 人工確認 PBIP 為聚合快照（非直連 22.7M 全量）；正式 Service 發佈方式待決。

## D. 決策覆核
- [ ] D-01 專案位置／repo：預設留在 `judgment` repo。
- [ ] D-02 Hosting / 閘道：預設本機 MBP + Cloudflare Pages/Tunnel + 本機 PBIP。
- [ ] D-03 Analytics schema：預設 public `observatory_*` 表。
- [ ] D-04 052–054 不合併：確認。
- [ ] D-05 憲法法庭獨立層級：確認。
- [ ] D-06 P3 程序／DimResult／CPI 2021=100：確認。
- [ ] D-07 新排程不自動掛載：確認（目前僅 `scripts/observatory_refresh.sh`）。
- [ ] D-08 規則式抽取、AI 不使用：確認。
- [ ] D-09 PBIP 與淺/深色主題：確認。
- [ ] D-10 小樣本門檻 n<30：確認。
- [ ] D-11 Parser 範圍：確認。
- [ ] D-12 DQ 欄位與門檻：確認。

## E. 驗收結論
- [ ] 通過（可進入正式發佈／排程化）
- [ ] 有條件通過（需修正備註項目）
- [ ] 不通過（退回修正）

備註：____________________________________________________________________
