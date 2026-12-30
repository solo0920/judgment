# Feature Specification: Citation Parser Missing-Pattern Fix（前置）

**Feature Branch**: `016-citation-parser-fix`

**Created**: 2026-12-27

**Status**: Draft — 待核准，不實作；015 前置

**Input**: 2026-12-27 Claude／ChatGPT 對 015、016 的審閱與唯讀量測：200 篇分層樣本確認現行 `judgment_import.extract_citations()` 漏抓 `X之N條`、`X-N條`、並列條號、`同法`；後續補測亦確認漏抓篇內簡稱（`下稱／以下簡稱`）與隔著項／款的並列條號（如 `第171條第1項第1款、第179條`）

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 修正條號、並列清單、簡稱與同法引用擷取 (Priority: P1)

維護者希望 `extract_citations()` 能辨識判決全文中的各種條號寫法、同一法規的後續省略引用、篇內簡稱與隔著項／款的並列條號；不能漏抓常見寫法，也不能把非白名單法規或詞語中的「同法」錯誤歸給金融法規。

**Why this priority**: 圖譜若直接使用現有 `citations`，漏抓會直接造成共引分析偏差；`unresolved` 只處理已抽取但無法對應的引用，看不到 parser 漏抓。

**Independent Test**: 以固定合成案例與凍結的 200 篇開發樣本全文重跑 parser，逐類比對漏抓與新增誤抓；再用未看過的驗收樣本做人工精確率／召回率。

**Acceptance Scenarios**:

1. **Given** 原文 `證券交易法第157條之1`、`證券交易法第157之1條`、`證券交易法第157-1條`，**When** 執行 parser，**Then** 都產生同一個正規化「證券交易法＋對應條號」引用鍵。
2. **Given** `銀行法第125條、第136條之1`、`銀行法第29條及第29條之1` 或 `證券交易法第171條第1項第1款、第179條`，**When** 執行 parser，**Then** 所有條號都被擷取，且正確繼承同一法規名稱；隔著項／款的清單不得只抓第一個條號。
3. **Given** 原文先定義 `證券交易法（下稱證交法）` 或 `證券交易法（以下簡稱證交法）`，後續出現 `證交法第171條`，**When** 執行 parser，**Then** 產生 `證券交易法＋第171條`；`證券交易法（下稱證交法）第171條` 這種定義後直接接條號的寫法也必須抓到。
4. **Given** 同一判決先出現 `證券交易法第171條`，後出現 `同法第179條`，**When** 執行 parser，**Then** 後者被解析為 `證券交易法第179條`。
5. **Given** 別篇判決才定義 `證交法`、或本篇未定義卻只出現 `證交法第171條`，**When** 執行 parser，**Then** 不得跨判決沿用別篇簡稱，也不得猜測未定義簡稱。
6. **Given** `刑法第339條…同法第342條`、`公平交易法（下稱公平法）` 後的 `公平法第23條`，或「合同法第159條」等詞語，**When** 執行 parser，**Then** 非白名單 `同法` 不得歸成金融法規、`合同法` 等詞語不得被當成 `同法`；已定義且屬白名單的 `公平法` 則正確映射至 `公平交易法`。
7. **Given** 同一引用在全文不同位置或不同條號寫法重複出現，**When** 產生結果，**Then** 按 `(law_name, 正規化 article_no)` 去重，不重複增加引用鍵。
8. **Given** 任一擷取結果，**When** 輸出 `CitationItem`，**Then** 除既有 `law_name`、`article_no`、`text` 外，另含原文片段 `source_text` 與原始全文位置 `source_start`／`source_end`；三者必須滿足 `source_text == full_text[source_start:source_end]`。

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

### User Story 3 - 分開開發樣本與未看過驗收樣本，驗證漏抓、錯抓與相容性 (Priority: P2)

維護者需要把已用於找問題的 200 篇保留為開發／回歸樣本；最終 50 條精確率與 30 篇召回率改抽**未看過的判決**，並同時驗證沒有新增錯抓、沒有破壞既有 RAG。

**Why this priority**: 在已看過的 200 篇上評分會偏高；修正漏抓也可能引入新的誤抓（例如簡稱或並列切分錯誤），必須用獨立樣本測量。

**Independent Test**: 以新 seed 且排除 200 篇 jids 的 manifest 抽出未看過驗收樣本；凍結 parser 後才讀全文，完成 50 條精確率、30 篇召回率、新增誤抓分類與 RAG 回歸測試。

**Acceptance Scenarios**:

1. **Given** 已用於量測的 200 篇樣本，**When** 執行自動測試與開發比對，**Then** 僅作為開發／回歸樣本；不得用它作為 50 條精確率與 30 篇召回率的最終驗收分母。
2. **Given** 獨立驗收 manifest，**When** 建立，**Then** 使用不同 seed、排除 200 篇 jids、與開發樣本無重疊，且 parser 候選未凍結前不讀取其中全文。
3. **Given** 未看過的驗收樣本，**When** 執行 50 條精確率與 30 篇召回率，**Then** 精確率 ≥48/50（96%）、召回率 ≥90%，且新 parser 不得新增未經人工判定為正確的誤抓類別。
4. **Given** 新 parser 輸出與既有 RAG，**When** 執行完整測試，**Then** `law_citations` 對外欄位與 RAG 回答流程不退化，`CitationItem` 新欄位可安全存取且不意外改變 prompt 或 API 契約。

---

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: `extract_citations()` MUST 支援 `第N條之M`、`第N之M條`、`第N-M條`（含全半形／連字號變體）等條號寫法，並以既有 lookup 可理解的正規化形式輸出。
- **FR-002**: `article_match_key()` 或等價正規化 MUST 讓 `第157條之1`、`第157之1條`、`第157-1條` 對照到同一個條文鍵；parser、去重與 lookup 必須一致。
- **FR-003**: Parser MUST 支援法規名稱後的並列條號清單，包含頓號、`及`、`或`、`與`、全半形逗號等分隔符；相鄰清單與隔著 `第N項／第N款／第N目` 的清單皆不得只取第一個條號。
- **FR-004**: 並列條號 MUST 只在同一法規名稱的引用清單範圍內繼承法規；遇到另一個法規名稱、句號或明顯段落邊界不得錯誤繼承；後續條號保留其原有項／款／目修飾詞以供驗證，但引用鍵仍為法規＋article_match_key。
- **FR-005**: Parser MUST 解析判決內 `下稱`、`以下簡稱`、`簡稱` 等篇內簡稱定義（含括號、引號與空白變體），將後續 `簡稱＋條號` 映射到同一篇內定義的目標法規；若簡稱後直接接條號（如 `證券交易法（下稱證交法）第171條`），該條號也必須被抓到。
- **FR-006**: 簡稱對應 MUST 只作用於同一篇判決且只用於定義之後；不同判決不得共享；未定義、衝突或非白名單法規的簡稱 MUST NOT 猜測或錯誤歸類；`同法第...條` 亦依同一規則只追溯本篇可確定的最近白名單法規。
- **FR-007**: Parser MUST 避免把詞語中的「同法」或法規簡寫誤抓（例如「合同法第159條」、刑法等非白名單法規的「同法」）；白名單已有明確定義的簡稱（如 `公平交易法（下稱公平法）`）仍須正確處理。
- **FR-008**: Parser 結果 MUST 維持既有 `CitationResult` 的 `law_name`、`article_no`、`text` 與 `matched_laws` 欄位，同一 `(law_name, normalized_article_no)` 僅保留一筆；`text` 維持可相容的 canonical 顯示字串。
- **FR-009**: `CitationItem` MUST 新增 `source_text`、`source_start`、`source_end`：`source_text` 是原始 `full_text` 的實際片段，`source_start`／`source_end` 是原始 `full_text` 的 0-based 字元起點與 exclusive 終點，且必須滿足 `source_text == full_text[source_start:source_end]`；不可直接使用正規化後字串的位置。
- **FR-010**: 新欄位 MUST NOT 破壞既有引用資料／RAG API 契約：既有 `law_citations` 與 prompt 使用的欄位／行為不退化；新欄位可向後相容地保存與讀取，但不得無意改變既有 RAG 測試與前端輸出。
- **FR-011**: `citation_count` MUST 明確定義為去重後的引用對數，不是原文 mention 次數；不得用其重建 parser 漏抓率或圖譜邊強度。
- **FR-012**: 第一版重抽 MUST 限於證券交易法展示子集與品質抽樣 1,000 篇；全量 4,714,967 筆重抽不在本 feature 範圍。
- **FR-013**: 展示子集候選判決 MUST 從原始 `raw.parquet`／raw archive 以全文候選搜尋產生，包含舊 parser 完全未匯入 PostgreSQL 的判決（列入重抽後新增匯入清單）；不得只依賴 PostgreSQL `full_text`、舊 `citations` 或 `matched_laws`。若第一版暫不匯入 raw 候選，必須在規格與展示頁明示「範圍限舊 parser 已匯入判決」。
- **FR-014**: 重抽 MUST 由 016 依 015 已核准抽樣規則產生並封存 quality_sample_v1 manifest（seed、SQL、priority、jid、快照時間、hash）；015 後續只能使用這份封存 manifest，不得重新抽樣改變驗收母體。
- **FR-015**: 重抽 MUST 產出 before/after 報告（判決數、引用鍵數、matched laws、各漏抓分類改善、解析失敗案例）、`citations_hash`／`parser_version` 與可回滾備份／dry-run；核准後才可更新 PostgreSQL 選定範圍；更新只可作用於 manifest 指定範圍，不得修改其他現行判決或歷史版本資料。
- **FR-020**: 重抽報告 MUST 評估 `matched_laws`／`citation_count` 變更對 Qdrant 判決索引的影響：因 `judgment_index.build_index_text()` 與 payload 使用這些欄位，報告需列出受影響 `jid` 清單與數量，供後續索引更新決策；本 feature 不自動重建 Qdrant，也不以 `content_hash` 假造引用內容變更。
- **FR-016**: 最終驗收 MUST 使用與 200 篇開發樣本無重疊、且 parser 候選凍結前未讀全文的新驗收樣本：50 條引用精確率與 30 篇判決召回率；驗收必須同時檢查「漏抓修正」與「沒有新增錯抓」，若發現任何新的誤抓類別需逐類記錄並修正。
- **FR-017**: 200 篇開發樣本（含原始四類與新增簡稱／項款並列量測）只用於開發、回歸與 before/after 比較；不得把 targeted missing keys 或 8.4% 當作全資料集漏抓率，也不得作為最終精確率／召回率分母。
- **FR-018**: 新增 parser 變更 MUST 通過固定合成案例、200 篇回歸、既有 `pytest`、`ruff` 與 RAG 回歸；不得破壞既有 RAG 引用與 API 行為。
- **FR-019**: 本 feature MUST NOT 實作 Neo4j／圖譜投影／Graph API／015 UI；015 僅在 016 驗收及重抽完成後才可使用其輸出。

### Key Entities

- **CitationItem**：`law_name`、`article_no`、`text`（相容欄位）＋ `source_text`、`source_start`、`source_end`（原文片段與位置）；以正規化法規名稱與 `article_match_key` 去重。
- **ParserPatternClass**：`X之N條`、`X-N條`、相鄰並列、跨項／款並列、篇內簡稱定義、簡稱使用、`同法`、既有標準形式。
- **AliasDefinition**：判決內的 `全稱 → 簡稱`，只作用於該篇、定義後生效、需唯一且白名單；含 `下稱`／`以下簡稱`／`簡稱` 變體。
- **DevelopmentSample**：固定 seed 的 200 篇分層樣本（已用於找問題）；只用於開發與回歸。
- **AcceptanceSample**：不同 seed、排除發展樣本 jids、未看過的凍結樣本；提供 50 條精確率與 30 篇召回率人工驗收。
- **ReextractionScope**：`quality_sample_v1`／`demo_securities_v1` 的判決清單、全文候選查詢條件、before/after report。
- **PrecisionRecallReview**：50 條精確率、30 篇召回率、新增誤抓分類、人工判定、分子／分母與漏抓原因。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 所有固定合成案例通過：三種 `第157條之1` 寫法正規化為同鍵；相鄰並列與跨項／款並列（`第171條第1項第1款、第179條`）都完整抓到；簡稱定義後直接接條號與後續簡稱使用都正確；非白名單 `同法`、詞語中的「同法」不被誤抓。
- **SC-002**: 200 篇開發樣本完成 before/after 量測，包含原始漏抓分類與新增簡稱／項款並列分類；對殘留 targeted misses 逐筆解釋；不以 200 篇或 8.4% 宣稱全庫漏抓率。
- **SC-003**: 獨立未看過驗收樣本中，固定 50 條引用對照原文精確率 ≥48/50（96%）；固定 30 篇判決人工通讀召回率 ≥90%；兩份報告保存抽樣、分子／分母與新增誤抓分類。
- **SC-004**: 同一個引用在全文不同位置或不同寫法出現時，最終引用鍵不重複；`source_text == full_text[source_start:source_end]` 對所有輸出成立，且位置可被人工查核。
- **SC-005**: 證券交易法展示子集以原始 `raw.parquet`／raw archive 全文候選搜尋產生，與舊 PostgreSQL `citations` 名單差異（新增／移除／不變，含舊 parser 未匯入判決）有報告；第一版只重抽展示子集與品質抽樣，不重抽全量 4,714,967 筆。
- **SC-006**: 重抽 dry-run 可在不改 PostgreSQL 下產生完整 before/after、`citations_hash`／`parser_version` 與 `matched_laws` 變更對 Qdrant 索引影響清單；程式測試只在測試 DB；正式 apply 僅在人工驗收核准後執行，且更新僅影響 manifest 範圍，備份／回滾步驟驗證通過。
- **SC-007**: `law_citations`／RAG prompt／API 相容性回歸測試通過，既有 RAG 測試不退化；`citation_count` 維持去重引用對數語意且未進入圖譜屬性。
- **SC-008**: 新增與既有 `pytest`、`ruff` 全部通過；015 可明確引用 016 的已驗收重抽輸出作為前置。

## Assumptions

- 本 feature 先修訂規格與準備實作；尚未實作 parser、重抽或修改 PostgreSQL。
- 2026-12-27 唯讀量測（`TABLESAMPLE SYSTEM (1) REPEATABLE (20261227)`，200 篇 = 四層各 50：證券交易法、多法規、高引用、一般）顯示：
  - 原始 targeted pattern（舊量測）：`X之N條` 漏 1 個唯一鍵；並列條號漏 47 個唯一鍵（45 篇受影響）；`同法` heuristic 漏 30 個唯一鍵（27 篇受影響）。
  - 追加量測（本次）：篇內簡稱定義／使用影響 2 篇、漏 6 個唯一鍵、14 個 occurrences（含 2 個定義、13 個簡稱使用）；隔著項／款的並列條號影響 39 篇、漏 29 個唯一鍵（134 個 occurrences、57 篇有 pattern）。
  - 所有 200 篇數字僅供開發與回歸，不是全資料集漏抓率；詳細保存 `.run/citation-graph/parser-audit/summary.json`。
- 現行 `judgment_documents.citation_count` 由 `extract_citations()` 去重結果長度產生，不等於原文 mention 次數；全庫現行判決 4,714,967 筆皆有非空 citations，015 不再要求無引用分層。
- 015 不修改 parser；015 的 `Neo4j`、`Ontology` 與圖譜驗收必須等本 spec 核准、實作完成並重抽 quality sample／demo subset 後才開始。
- 人工 50 條與 30 篇審閱由維護者或指定審閱者完成；可用代理準備抽樣、before/after 與紀錄表，但最終判定需人工簽核；驗收樣本在 parser 候選未凍結前不讀全文。
- 全量 4,714,967 筆重抽可留待後續獨立變更；本 feature 不承諾全量重抽時間或成本。
- 編號沿用：015 圖譜、016 parser、017 Agent、018 Power BI（後續另建）。
