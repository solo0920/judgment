# Feature Specification: Citation Parser Missing-Pattern Fix（前置）

**Feature Branch**: `016-citation-parser-fix`

**Created**: 2026-12-27

**Status**: Draft — 待核准，不實作；015 前置

**Input**: 2026-12-27 Claude 對 015 的審閱與 200 篇唯讀量測結果：現行 `judgment_import.extract_citations()` 漏抓 `X之N條`、`X-N條`、並列條號與 `同法`，且 `citation_count` 僅為去重後引用對數

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 修正條號與同法引用擷取 (Priority: P1)

維護者希望 `extract_citations()` 能辨識判決全文中的各種條號寫法與同一法規的後續省略引用，使引用抽取結果不再漏掉常見的 `第157之1條`、`第157-1條`、並列條號與 `同法第...條`，且不會把非白名單法規的 `同法` 錯誤歸給前一個金融法規。

**Why this priority**: 圖譜若直接使用現有 `citations`，漏抓會直接造成共引分析偏差；`unresolved` 只處理已抽取但無法對應的引用，看不到 parser 漏抓。

**Independent Test**: 以固定合成案例與凍結的 200 篇抽樣全文重跑 parser，逐類比對漏抓數與新輸出；再以人工抽查確認沒有新增明顯誤抓。

**Acceptance Scenarios**:

1. **Given** 原文 `證券交易法第157條之1`、`證券交易法第157之1條`、`證券交易法第157-1條`，**When** 執行 parser，**Then** 都產生同一個正規化「證券交易法＋對應條號」引用鍵。
2. **Given** `銀行法第125條、第136條之1` 或 `銀行法第29條及第29條之1`，**When** 執行 parser，**Then** 兩個條號都各自被擷取，且都繼承正確法規名稱。
3. **Given** 同一判決先出現 `證券交易法第171條`，後出現 `同法第179條`，**When** 執行 parser，**Then** 後者被解析為 `證券交易法第179條`。
4. **Given** `刑法第339條…同法第342條` 或「合同法第159條」等非目標法規／詞語，**When** 執行 parser，**Then** 不得把刑法或詞語中的「同法」錯誤歸到某個金融法規。
5. **Given** 同一引用在全文出現多次或不同條號寫法，**When** 產生結果，**Then** 按 `(law_name, 正規化 article_no)` 去重，不重複輸出同一引用鍵。

---

### User Story 2 - 以全文候選搜尋重抽展示子集與品質抽樣 (Priority: P1)

維護者希望第一版只針對證券交易法展示子集與品質抽樣 1,000 篇，以**全文候選搜尋**找候選判決並用新 parser 重抽，避免舊 `citations` 漏掉整個判決或條號；全量 4,714,967 筆重抽留待後續。

**Why this priority**: 015 圖譜只匯入這兩批資料；若直接沿用舊 `citations`，即使 parser 修好，圖譜仍會漏抓。

**Independent Test**: 以唯讀 SQL／DuckDB 全文本候選查詢產生獨立 manifest，與舊 `citations` 名單比較差異，重抽後產出 before/after counts 與 unresolved 前置報告。

**Acceptance Scenarios**:

1. **Given** 證券交易法展示子集，**When** 建立候選清單，**Then** 使用 `full_text` 候選搜尋（不只查現有 `citations`／`matched_laws`），列出新增命中與排除原因。
2. **Given** 品質抽樣 manifest，**When** 以新 parser 重抽，**Then** 每篇的 `citations`、`matched_laws` 與輸出一致，並保存 before/after 統計與舊值備份位置。
3. **Given** 第一版重抽範圍，**When** 執行完成，**Then** 只更新／產生展示子集與品質抽樣所需輸出；不執行全量 4,714,967 筆重抽。
4. **Given** 重抽後更新 PostgreSQL，**When** 人工核准前，**Then** 先產出 dry-run 差異報告與可回滾備份，不在未核准下批次覆寫正式資料。

---

### User Story 3 - 建立可重跑的精確率／召回率與回歸驗收 (Priority: P2)

維護者需要可重跑的 parser 驗收：固定合成測試、200 篇量測基準、50 條精確率與 30 篇人工召回率，並把「漏抓」與「無法映射的 unresolved」分開呈現。

**Why this priority**: 只有證明 new parser 不再漏抓且沒有大量誤抓，015 才有可信輸入。

**Independent Test**: 重跑 parser 稽核腳本，產生各漏抓分類 before/after、50 條原文精確率與 30 篇全文召回率報告。

**Acceptance Scenarios**:

1. **Given** 200 篇凍結抽樣 manifest（2026-12-27 基準），**When** 重跑 target pattern 檢查，**Then** 產出各類漏抓 before/after；目標為本次量測的 75 個 targeted missing unique keys 大幅下降並逐項解釋殘留。
2. **Given** 固定 50 條新 parser 輸出引用，**When** 對照原文人工檢查，**Then** 精確率至少 48/50（96%）。
3. **Given** 固定 30 篇判決，**When** 人工通讀全文並列出所有應收錄現行金融法規引用，**Then** 召回率至少 90%，並列出所有漏抓案例與原因。
4. **Given** 既有 `tests/` parser、import、RAG 與 API 測試，**When** 執行完整測試，**Then** 無回歸且新增 pattern 測試全數通過。

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: `extract_citations()` MUST 支援 `第N條之M`、`第N之M條`、`第N-M條`（含全半形／連字號變體）等條號寫法，並以既有 lookup 可理解的正規化形式輸出。
- **FR-002**: `article_match_key()` 或等價正規化 MUST 讓 `第157條之1`、`第157之1條`、`第157-1條` 對照到同一個條文鍵；不得只修 parser 而讓 lookup／dedupe 不一致。
- **FR-003**: Parser MUST 支援法規名稱後的並列條號清單，包含頓號、`及`、`或`、`與`、全半形逗號等指定分隔符；不得只取清單第一個條號。
- **FR-004**: 並列條號 MUST 只在同一法規名稱的引用清單範圍內繼承法規；遇到另一個法規名稱、句號或明顯段落邊界不得錯誤繼承。
- **FR-005**: `同法第...條` MUST 解析至可確定的最近前述目標法規；只在其前置法規可唯一判定且屬於 `documents/金融法規.md` 白名單時產生引用。
- **FR-006**: 若 `同法` 無可判定前置法規、前置法規非白名單、或靠近「合同法／相同法」等詞語，MUST NOT 產生錯誤引用；可選擇記錄 parser diagnostics，但不得污染 `citations`。
- **FR-007**: Parser 結果 MUST 維持既有 `CitationResult` 契約（`law_name`、`article_no`、`text` 與 `matched_laws`），同一 `(law_name, normalized_article_no)` 僅保留一筆；`text` 必須是可追溯的 canonical 顯示字串（或等價可辨識文字）。
- **FR-008**: `citation_count` MUST 明確定義為去重後的引用對數，不是原文 mention 次數；不得用其重建 parser 漏抓率或圖譜邊強度。
- **FR-009**: 第一版重抽 MUST 限於證券交易法展示子集與品質抽樣 1,000 篇（含 manifest 的完整判決清單）；全量 4,714,967 筆重抽不在本 feature 範圍。
- **FR-010**: 展示子集候選判決 MUST 以全文候選搜尋（例如 `full_text`／原始全文中的法規名稱與條號 pattern）產生，不得只依賴舊 `citations` 或 `matched_laws` 結果。
- **FR-011**: 重抽 MUST 產出 before/after 報告（判決數、引用鍵數、matched laws、各漏抓分類改善、解析失敗案例）與可回滾備份／dry-run，核准後才可更新 PostgreSQL 選定範圍。
- **FR-012**: 重抽後更新 PostgreSQL 只可作用於 manifest 指定範圍；不得修改其他現行判決或歷史版本資料。
- **FR-013**: 驗收 MUST 使用固定合成案例、凍結 200 篇量測 manifest、50 條原文精確率與 30 篇人工召回率；人工判定與分母必須保留。
- **FR-014**: 本 feature MUST NOT 實作 Neo4j／圖譜投影／Graph API／015 UI；015 僅在 016 驗收及重抽完成後才可使用其輸出。
- **FR-015**: 所有 parser 變更 MUST 新增單元／回歸測試並通過既有 `pytest`、`ruff` 與（若涉及前端文件/SOP）既有驗證；不得破壞既有 RAG 引用與 API 行為。

### Key Entities

- **CitationItem**：`law_name`、`article_no`、`text`；以正規化法規名稱與 `article_match_key` 去重。
- **ParserPatternClass**：`X之N條`、`X-N條`、並列條號、`同法`、既有標準形式。
- **AuditSampleManifest**：固定 seed、分層、判決 `jid`、來源快照；2026-12-27 200 篇基準。
- **ReextractionScope**：`quality_sample_v1`／`demo_securities_v1` 的判決清單、全文候選查詢條件、before/after report。
- **PrecisionRecallReview**：50 條精確率與 30 篇召回率人工判定、分子／分母與漏抓原因。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 所有固定合成案例通過：`第157條之1`、`第157之1條`、`第157-1條` 正規化為同一鍵；`第125條、第136條之1` 與 `第29條及第29條之1` 兩條都抓到；`證券交易法第171條…同法第179條` 解析正確；非白名單 `同法` 不被誤歸。
- **SC-002**: 200 篇凍結基準量測中，本次 targeted missing classes（`X之N條`、`X-N條`、並列條號、`同法`）的 before/after 有完整逐類比較；原本偵測 75 個 missed unique keys 顯著下降，殘留案例逐筆有原因與人工判定。
- **SC-003**: 固定 50 條新 parser 引用對照原始判決全文精確率 ≥48/50（96%）；固定 30 篇判決人工通讀召回率 ≥90%；兩份報告保存抽樣與分子／分母。
- **SC-004**: 證券交易法展示子集以全文候選搜尋產生，與舊 `citations` 名單差異（新增／移除／不變）有報告；第一版只重抽展示子集與品質抽樣，不重抽全量 4,714,967 筆。
- **SC-005**: 重抽 dry-run 可在不改 PostgreSQL 下產生完整 before/after；核准後更新僅影響 manifest 範圍，且備份／回滾步驟驗證通過。
- **SC-006**: `citation_count` 不再被當引用次數使用；015 文件與契約維持移除圖譜 `citation_count` 屬性。
- **SC-007**: 新增與既有 `pytest`、`ruff` 全部通過；015 可明確引用 016 的已驗收重抽輸出作為前置。

## Assumptions

- 本 feature 先只寫規格；尚未實作 parser 或重抽，不改 PostgreSQL、Docker、Neo4j 或應用程式碼。
- 2026-12-27 唯讀量測（`TABLESAMPLE SYSTEM (1) REPEATABLE (20261227)`，200 篇 = 四層各 50：證券交易法、多法規、高引用、一般）顯示：現行 parser 對 `X之N條` 漏 1 個唯一鍵、並列條號漏 47 個唯一鍵（45 篇受影響）、`同法` heuristic 漏 30 個唯一鍵（27 篇受影響），整體 61/200 篇受影響（targeted pattern；完整漏抓率待人工召回率量測）。詳細存 `.run/citation-graph/parser-audit/summary.json`。
- 現行 `judgment_documents.citation_count` 由 `extract_citations()` 去重結果長度產生，不等於原文 mention 次數；全庫現行判決 4,714,967 筆皆有非空 citations，故 015 不再要求無引用分層。
- 015 不修改 parser；015 的 `Neo4j`、`Ontology` 與圖譜驗收必須等本 spec 核准、實作完成並重抽 quality sample／demo subset 後才開始。
- 人工 50 條與 30 篇審閱由維護者或指定審閱者完成；可用代理準備抽樣、before/after 與紀錄表，但最終判定需人工簽核。
- 全量 4,714,967 筆重抽可留待後續獨立變更；本 feature 不承諾全量重抽時間或成本。
