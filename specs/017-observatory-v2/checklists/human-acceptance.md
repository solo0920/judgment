<!-- speckit:human-acceptance-visible -->
# 017 司法觀測 v2 人工驗收清單

**Status**: Pending human acceptance (2026-12-29)

> 對應驗收包：`docs/observatory-acceptance/acceptance-report.md`、`acceptance-checklist.md`、`decisions.md`、`methodology.md`。
> 實作與產生資料的細節見報告；以下逐項由人工標記通過／不通過並填寫備註。

## 人工驗收

### A. P3 裁判結果抽取（規則 v1.0）

- [ ] **OBS-P3-01** 確認 `observatory_outcomes` 為 22,734,700 列，主鍵／索引存在，原始 `judgment_documents` 未被覆寫。
- [ ] **OBS-P3-02** 抽查 JID 可回溯至 JFULL 主文起訖、`extraction_method`、`confidence`、`rule_version`。
- [ ] **OBS-P3-03** 使用 `build/observatory/outcome_validation_sample.csv`（150 筆分層樣本）完成人工複核，確認規則精確度符合驗收門檻並記錄結果。
- [ ] **OBS-P3-04** 確認程序別詞表分離、未能判定（約 12.6%）、小樣本 n<30 抑制規則與頁面標示可接受。
- [ ] **OBS-P3-05** 確認名目／CPI 實質罰鍰（2021=100；2026 為 1–11 月平均）與行政／刑事／其他程序不混加。

### B. 全量關鍵字、比較與角色

- [ ] **OBS-DATA-01** 確認 24 詞全量字典比對已取代 0.5% 抽樣（全期 22,734,700 筆、31 年度），且頁面明確標示非語意模型。
- [ ] **OBS-DATA-02** 確認比較 #02 月份×案件（Top 30 案由切片、Top 8 顯示）與頁 01 堆疊圖正確。
- [ ] **OBS-DATA-03** 確認比較 #12 證據詞×案件（Top 30 案由 × 5 證據詞，全量字典比對）與頁 06 熱表正確，且不宣稱證據能力。
- [ ] **OBS-DATA-04** 確認當事人角色抽取（去識別化、僅通用角色、不存姓名）與覆蓋數字可接受。

### C. DimLegalVersion 與法規口徑

- [ ] **OBS-LEGAL-01** 確認 `observatory_legal_versions` 共 237,229 版本段（現行 236,995、歷史 234），762,381 筆快照列對帳一致。
- [ ] **OBS-LEGAL-02** 確認有效期段以 `law_dataset_versions` 日期為錨點（非逐條實際生效日）之限制已被接受／記錄。
- [ ] **OBS-LEGAL-03** 抽查條號正規化（0 重複格式）與項／款／目近似拆分結果，抽查多項／含款條文樣本。
- [ ] **OBS-LEGAL-04** 確認 legacy 法條引用僅覆蓋 20.74%（金融子集）尚未全量重建之限制已被接受，頁面警示保留。

### D. 資料品質補測

- [ ] **OBS-DQ-01** 確認 JSON 全量 raw parquet 掃描 22,881,015 列、malformed 0（0%）與抽樣結構檢查 0 異常。
- [ ] **OBS-DQ-02** 確認 content_hash 重複超額 165,741 筆（0.729%，104,229 組、最大 1,101）列待決、不宣稱重複判決數。
- [ ] **OBS-DQ-03** 確認快照 raw +1（唯一差異月份 202304：82,366 vs 82,365）已定位但尚待來源修正。
- [ ] **OBS-DQ-04** 確認 6 筆空白 `full_text`（`full_text_length` 非 0）之 JID 清單、影響範圍與後續補全文處理方式。
- [ ] **OBS-DQ-05** 確認 PDF 下載抽樣（n=148、148/148 成功）的方法與非全量 PDF 驗證限制。
- [ ] **OBS-DQ-06** 確認法院庭別解析（可辨識 76.43%、41/44 法院有庭別資訊）與無法辨識部分之標示。

### E. Web 觀測站與 P4 整合

- [ ] **OBS-WEB-01** 逐頁檢查 00–08（桌機與手機、light/dark 主題切換），確認觀測站滿版無外框、主題色調一致。
- [ ] **OBS-WEB-02** 檢查頁 05 裁判結果與頁 07 DQ／DimLegalVersion 所有圖表、表格與警示文字可讀且無 console error。
- [ ] **OBS-WEB-03** 確認頁 06 的 Neo4j demo 快照（20,808 判決／0.0915%）與 Qdrant 索引（4,714,967／20.74%）覆蓋限制已標示；確認是否接受目前為快照而非全量即時查詢。
- [ ] **OBS-WEB-04** 確認頁 08 仍為 1,216 筆抽樣明細；單筆完整全文 API 載入（需權限）可用。

### F. PBIP、部署與決策

- [ ] **OBS-PBI-01** 在 Windows Power BI Desktop 開啟 `powerbi/observatory/judgment.pbip`，按重新整理後 9 頁與 26 張內嵌表正常顯示、無錯誤。
- [ ] **OBS-PBI-02** 確認 PBIP 為聚合快照而非全量直連；確認是否接受目前不設定 Power BI Service／Gateway。
- [ ] **OBS-DEC-01** 逐項覆核 `docs/observatory-acceptance/decisions.md` 的 D-01～D-12 預設決策（可於備註填寫要修改的編號與內容）。
- [ ] **OBS-DEPLOY-01** 確認正式站資產版本與 PR #89 內容一致，完成審查後再合併部署。
