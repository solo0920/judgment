# Feature Specification: Citation Graph & Ontology Search

**Feature Branch**: `015-citation-graph`

**Created**: 2026-12-27

**Status**: Draft — 待核准，不實作

**Input**: 2026-12-27 Claude 與 ChatGPT 對 `015-citation-graph` 的整合意見：主線先做本體／Neo4j／Ontology 搜尋，修正 Article 唯一鍵、分層抽樣、原文精確率／召回率、unresolved 報表、固定題目三方法比較與測試資料庫邊界

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 從 PostgreSQL 單向建立可重現的引用圖譜 (Priority: P1)

維護者要能把現行金融法規／命令、正式條文與現行判決引用，依明確定義的 Ontology 投影到 Neo4j；重跑不產生重複節點或關係，來源資料變更或失效時可以同步更新，且 PostgreSQL 始終是唯一權威來源。

**Why this priority**: 這是所有圖譜查詢、Ontology 搜尋、後續 Agent 圖譜工具與 Power BI 的資料基礎；沒有可信投影，其他功能只是展示。

**Independent Test**: 在測試／抽樣資料上匯入、重跑、變更與移除資料，比對 PostgreSQL 與 Neo4j 的節點數、關係數與清理結果；不觸碰正式資料庫。

**Acceptance Scenarios**:

1. **Given** 現行資料庫快照，**When** 執行品質抽樣匯入，**Then** 只建立 Ontology 定義的 `Law`、`Article`、`Judgment` 節點與 `PART_OF`、`CITES` 關係。
2. **Given** 同一份輸入重跑匯入，**When** 再次執行，**Then** 節點與關係數量不變，重複關係數為 0。
3. **Given** 某筆判決的 `content_hash`、`citations_hash` 或 `parser_version` 改變，或 `is_current` 變成 false，**When** 增量同步，**Then** 舊引用關係被移除或更新，不留下過期關係。
4. **Given** 某條文的章節標題 `article_type='C'` 且 `article_no` 為空，**When** 建立圖譜，**Then** 不建立 Article 節點，且列入排除統計。
5. **Given** 匯入 API 或 CLI 碰到無法對應法規或條文的引用，**When** 匯入完成，**Then** 該引用不建立關係，但一定出現在 unresolved 報表並附原因。

---

### User Story 2 - 用 Ontology 條文關聯搜尋頁面查詢 (Priority: P1)

使用者可在網站左側「知識圖譜 › 條文關聯搜尋」搜尋法規與條文，查看引用該條文的判決，以及經常共同被引用的其他條文，並能回到原始法規／判決資料與查看來源版本。

**Why this priority**: 這是本 feature 對外可操作價值；它要展示 Ontology 與圖譜查詢的用途，而不是只把 Neo4j 裝在背景。

**Independent Test**: 以證券交易法展示子集啟動服務，輸入已知條文，驗證查詢結果包含可追溯的相關判決與共引條文、分頁與空結果狀態。

**Acceptance Scenarios**:

1. **Given** 證券交易法展示圖譜已匯入，**When** 使用者輸入法規與條號，**Then** 頁面顯示該條文、引用判決數、共引條文列表與引用判決列表。
2. **Given** 查詢結果中的判決或條文，**When** 使用者點擊來源連結，**Then** 可開啟既有的資料頁或原文詳情，且畫面顯示資料來源與匯入版本。
3. **Given** 查無對應條文或沒有關聯，**When** 查詢，**Then** 顯示明確空狀態，不推造結果。
4. **Given** 圖譜服務未設定或不可用，**When** 開啟頁面，**Then** 顯示可辨識的降級狀態，不影響既有 RAG／SQL 查詢。

---

### User Story 3 - 驗證圖譜投影品質與 unresolved 比例 (Priority: P1)

維護者需要以原始判決全文驗證圖譜是否「抄得對、沒有漏抓」，並取得 unresolved 引用的比例與原因分類，而不是只比對 PostgreSQL 的 `citations` JSON。

**Why this priority**: 匯入一致性只證明投影沒有抄錯資料庫；還必須證明資料庫引用本身對照原文的精確率與召回率可接受，並知道無法解析的引用有多少。

**Independent Test**: 以品質抽樣執行圖譜完整性檢查、50 條引用精確率人工核對、30 篇判決全文召回率人工通讀，並產出 unresolved 報表；結果可重現且逐筆保存。

**Acceptance Scenarios**:

1. **Given** 品質抽樣圖譜，**When** 執行完整性檢查，**Then** PostgreSQL 與 Neo4j 的節點／關係數在允許範圍內一致，無孤立 Article（缺 `PART_OF`）、無重複 `CITES`／`PART_OF`。
2. **Given** 隨機或分層抽出的 50 條 `CITES` 邊，**When** 人工對照原始判決全文，**Then** 記錄每筆是否確實出現該法規與條號，並輸出精確率分子／分母。
3. **Given** 人工選出的 30 篇判決，**When** 通讀全文並列出所有應被收錄的現行法規／條文引用，**Then** 比對圖譜／PostgreSQL 結果，輸出召回率分子／分母與漏抓原因。
4. **Given** 所有引用輸入，**When** 匯入結束，**Then** unresolved 報表列出每一筆無法解析的法規名、條號、原因、來源 `jid` 與統計比例。

---

### User Story 4 - 分開品質抽樣與展示子集，並安全驗證增量刪除 (Priority: P2)

維護者要用分層的 1,000 筆品質抽樣檢查節點合併、去重、缺漏與同步；另外用證券交易法展示子集提供網站共引查詢，兩批不可混用。增量刪除測試只能在專用測試資料庫執行。

**Why this priority**: 只取前 1,000 筆不具代表性；實測現行資料庫零引用判決為 0 筆，不能假設有所謂「無引用」分層。只匯入證券交易法又可能太稀疏，無法驗證一般判決與多法規情境。測試刪除若誤指正式資料庫會造成真實資料損壞；Neo4j Community 只有一個使用者資料庫，重疊的判決也不能混在同一容器。

**Independent Test**: 產生兩個獨立 manifest、兩個獨立 Neo4j 容器／volume 與匯入報告；在專用測試 PostgreSQL／Neo4j 上修改／刪除測試資料，驗證正式資料庫與兩個 profile 容器不受影響。

**Acceptance Scenarios**:

1. **Given** 品質抽樣 manifest，**When** 檢查分層，**Then** 總數 1,000，包含證券交易法交叉檢查、多法規或多引用、高頻條文引用、單一法規低引用與剩餘一般判決等可實際取得的互斥分層，且不是前 1,000 筆；不含已被 SQL 證實不存在的無引用分層。
2. **Given** 證券交易法展示子集，**When** 匯入並查詢，**Then** 網站只讀取專用展示 Neo4j 容器，不以品質抽樣或品質 Neo4j 容器冒充展示資料。
3. **Given** 增量刪除測試，**When** 測試執行，**Then** 僅連線到專用測試資料庫／測試 Neo4j，且可證明正式 PostgreSQL 與正式 Neo4j 零變更。
4. **Given** 任一測試失敗，**When** 報告產生，**Then** 標示失敗原因與實際 counts，不自動改寫正式資料。

---

### User Story 5 - 用固定題目比較向量檢索、SQL 與 Neo4j (Priority: P2)

維護者要以同一組固定問題、同一證券交易法語料子集，比較向量檢索、PostgreSQL SQL 與 Neo4j 圖譜查詢的正確率與延遲，確認 Neo4j 是否真的帶來價值。

**Why this priority**: 沒有比較就無法回答「為什麼要用 Neo4j」；若 SQL 或向量檢索已足夠，應誠實記錄，而不是只因採用了 Neo4j 就宣稱更好。

**Independent Test**: 使用凍結的固定題庫與人工核對答案，分別以三種查詢方法執行，產出逐題正確性與 p50／p95 延遲報告。

**Acceptance Scenarios**:

1. **Given** 凍結的固定題目，**When** 三種方法各自查詢同一展示子集，**Then** 每題都有方法輸出、正確性判定與耗時。
2. **Given** 同一題重跑，**When** 比較報告產生，**Then** 查詢條件、語料範圍、資料版本與程式版本可追溯。
3. **Given** 結果顯示 Neo4j 無明顯優勢，**When** 撰寫結論，**Then** 如實記錄並提出是否保留圖譜模組的決策，不掩蓋結果。

---

### Edge Cases

- 引用 JSON 內同一判決對同一法規／條文重複出現，或同一條文有不同引用文字：合併為唯一 `CITES` 邊並保存去重後的原文清單 `citation_texts`；不得把 `judgment_documents.citation_count` 當引用次數或圖譜強度（它只是去重後的引用對數）。
- 現行 parser 實測會漏抓 `第157之1條`、`第157-1條`、並列條號（如 `第125條、第136條之1`、`第29條及第29條之1`）與 `同法第179條` 等寫法；漏抓不會出現在 `citations` 或 unresolved 報表。015 必須等 016 parser 修正完成並重抽後才可驗收，不能把 unresolved 比例當成 parser 漏抓率。
- 引用 `law_name` 不含 `source_type`，而現行 `law` 與 `order` 可能同名：先以正規化名稱比對，若有歧義列入 `law_ambiguous`，不得猜測。
- 條文號有空白、全半形、`第136條之1` 與 `第136-1條` 等不同形式：一律使用既有 `article_match_key()` 正規化。
- `article_type='C'` 的章節標題、空 `article_no`、只有標題而無正式條文：排除 Article 節點，列入 non-article/excluded 統計。
- 判決或法規只剩歷史版本（`is_current=false`）：不進第一版圖譜；若先前已存在則視為失效。
- `citations` 欄位不是 list、元素不是 object、欄位為空或法規名不存在：列入 unresolved，不得讓整批匯入中斷。
- 證券交易法展示子集可能沒有可解析引用或過於稀疏：先以 SQL 計數並記錄，不能拿品質抽樣補齊後宣稱是展示子集。
- Neo4j 未啟動或密碼錯誤：匯入失敗需明確回報且不改 PostgreSQL；網站顯示降級。
- Person 執行測試時誤把測試刪除指向正式 `DATABASE_URL`／`NEO4J_URI`：程式必須在刪除測試前檢查測試模式／測試資料庫標記並拒絕執行。

## Requirements *(mandatory)*

### Functional Requirements

#### Ontology 與資料模型

- **FR-001**: 專案 MUST 先有獨立的 Ontology 契約（`specs/015-citation-graph/contracts/ontology.json`），明確定義 `Law`、`Article`、`Judgment`、`PART_OF`、`CITES` 的概念、鍵、屬性、語意與來源對應；Ontology、Neo4j 投影、Graph API 與 Ontology Search 不得混為同一名詞。
- **FR-002**: `Law` 唯一鍵 MUST 為 `(source_type, law_key)`；只匯入 PostgreSQL `law_documents.is_current=true` 的文件。
- **FR-003**: `Article` 唯一鍵 MUST 為 `(source_type, law_key, article_match_key)`；實作前 MUST 以唯讀 SQL 對目標 PostgreSQL 快照驗證唯一性，且不得只依賴未經驗證的假設。
- **FR-004**: Article 匯入 MUST 僅包含現行法規版本中的正式條文（`article_type='A'` 且 `article_no`/正規化鍵非空）；`article_type='C'` 等章節標題 MUST 排除並在匯入報告計數。
- **FR-005**: `Judgment` 唯一鍵 MUST 為 `jid`，僅匯入 `is_current=true` 的現行判決。
- **FR-006**: `PART_OF` MUST 建立於 Article→Law；每篇 Article 必須恰好對應一個 Law。
- **FR-007**: `CITES` MUST 建立於 Judgment→Article，且同一 `(jid, article_uid)` 只能有一條關係；重複的原始引用項目 MUST 合併並保留去重後 `citation_texts`；`citation_count` MUST NOT 匯入圖譜或作為引用次數／邊強度。
- **FR-008**: `CITES` 語意 MUST 只表示引用，不得建立或解讀為違反、責任、適用或裁判結果；UI 必須顯示此語意說明。
- **FR-009**: 第一版圖譜 MUST 不包含歷史條文版本圖譜、`爭議事項` 或沒有來源資料的推論節點。

#### 匯入、抽樣與同步

- **FR-010**: PostgreSQL MUST 是唯一權威來源；Neo4j 只能是單向、可重建的衍生投影，匯入或查詢不得修改 PostgreSQL。
- **FR-011**: 匯入 MUST 支援冪等重跑；相同來源快照重跑後節點與關係數量不得增加重複項。
- **FR-012**: 匯入 MUST 以 `content_hash`、`citations_hash`、`parser_version`、`is_current` 與來源主鍵偵測新增、更新、移除；即使全文 `content_hash` 不變，只要重抽後的引用內容／parser 版本改變，也 MUST 同步移除或更新其舊關係；失效判決、失效法規或變更條文同樣必須清理。
- **FR-013**: 品質抽樣 MUST 為 1,000 筆可重現、互斥分層抽樣（固定 seed 與 manifest），必須涵蓋：證券交易法交叉檢查（150）、多法規或多引用（250）、高頻條文引用（200）、單一法規低引用（100）、剩餘一般判決（300）；禁止使用已由 SQL 證實為 0 筆的「無引用／空 citations」作為必要分層，也不得只取資料庫前 1,000 筆。
- **FR-014**: 展示子集 MUST 是獨立的證券交易法子集 manifest、匯入設定與 Neo4j 容器；品質抽樣與展示子集 MUST 分別使用不同的 Neo4j Community 容器／volume（`quality_sample_v1` 與 `demo_securities_v1` 不可共用一個資料庫），網站 Graph API 只能讀展示容器。
- **FR-015**: 每一批匯入 MUST 保存可追溯 manifest：profile、seed、來源快照時間、選取規則／SQL、實際筆數、layers 計數與執行參數（不得含密碼）。
- **FR-016**: 增量刪除與失效同步測試 MUST 只在專用測試 PostgreSQL／Neo4j 執行，且程式 MUST 在刪除測試開始前驗證測試環境標記／DSN，禁止對正式資料庫執行刪除測試。
- **FR-017**: 匯入 MUST 在完成後核對 PostgreSQL 與 Neo4j 在作用範圍內的節點與關係數量，差異超出容忍值時回報失敗。

#### Unresolved 與品質驗證

- **FR-018**: 匯入 MUST 將所有無法解析的引用輸出到 unresolved 報表（JSONL、CSV 與 Markdown 摘要），每筆包含 `run_id`、`profile`、`jid`、原始 `law_name`／`article_no`、原因、候選法規鍵與來源 `content_hash`；不得靜默丟棄。unresolved MUST 只描述 parser 已產生但無法映射的引用，不得宣稱或當成 parser 漏抓率；parser 漏抓由 016 召回率驗收負責。
- **FR-019**: unresolved 原因至少區分 `malformed_citation`、`law_not_found`、`law_ambiguous`、`article_not_found`、`non_article_heading`、`article_ambiguous`、`judgment_not_current`、`source_missing`，並輸出總引用數、已解析數、未解析數與比例。
- **FR-020**: 品質驗收 MUST 對照原始判決全文抽查 50 條 `CITES` 邊的精確率（不是只對照 PostgreSQL `citations` JSON），逐筆保存判定與分母。
- **FR-021**: 品質驗收 MUST 人工通讀 30 篇判決全文，列出所有應收錄引用，計算召回率並記錄漏抓原因（parser、法規名對應、條號正規化、unresolved 或其他）。
- **FR-022**: 圖譜完整性驗收 MUST 包含：PostgreSQL／Neo4j 節點與關係數核對、孤立 Article（缺 `PART_OF`）檢查、重複 `CITES`／`PART_OF` 檢查、失效關係清除檢查、抽樣結果來源可追溯性檢查。
- **FR-023**: 品質驗收報告 MUST 同時呈現分子／分母與抽樣方法；未達門檻不得標示 feature 完成，也不得在需求頁加入已驗證連結。

#### Graph API、Ontology 搜尋與網站

- **FR-024**: 後端 MUST 提供唯讀 Graph API，依 `source_type`、`law_key`、條號或正規化鍵查詢單一條文、引用該條文的判決（分頁）與共引條文排行；回傳資料範圍、圖譜版本／匯入時間與來源可追溯資訊。
- **FR-025**: Graph API MUST 明確區分找不到條文、沒有關係、Neo4j 未設定／不可用與參數錯誤，不得以空結果掩蓋服務錯誤。
- **FR-026**: 網站 MUST 新增側邊欄分組「知識圖譜」與子項目「條文關聯搜尋」，提供法規／條文查詢、共引條文、引用判決、來源連結與 `CITES` 語意提醒。
- **FR-027**: 查詢結果 MUST 可連結回既有法規／條文與判決詳情或原始資料位置；無結果時顯示空狀態，服務不可用時顯示降級狀態。
- **FR-028**: Graph API 與頁面 MUST 遵循既有 route policy／權限與 demo 行為；第一版 Graph API 預設唯讀 `ADMIN_ONLY`、不得擴大公開或 demo 功能範圍；面試官操作展示需另開具名唯讀 demo 規格或先提供錄影／截圖，不得直接公開 admin API。

#### 為什麼用 Neo4j：固定題目比較

- **FR-029**: 實作前 MUST 凍結一組固定題目（至少 12 題，涵蓋直接條文關聯、共引條文、多跳引用與無結果題）及人工核對答案，存於 feature 契約檔；題目與答案不得由 Neo4j 結果單獨產生。
- **FR-030**: 同一組題目 MUST 在相同證券交易法展示子集上分別以（a）既有向量檢索、（b）PostgreSQL SQL、（c）Neo4j 圖譜查詢執行，記錄正確率與 p50／p95 延遲。
- **FR-031**: 比較報告 MUST 記錄方法、查詢條件、資料／程式版本、逐題結果與延遲；若 Neo4j 無可量測優勢，必須如實記錄並提出決策建議。
- **FR-032**: 所有比較與人工稽核輸出 MUST 可重跑且不修改正式 RAG、ETL、索引與資料表。
- **FR-033**: 015 實作與驗收 MUST 以 `specs/016-citation-parser-fix` 修正後的 parser 輸出為輸入；第一版只重抽品質抽樣與證券交易法展示子集，且重抽前必須以全文找候選判決（不得只沿用既有 `citations`）；全量 4,714,967 筆重抽不在 015 範圍。

### Key Entities

- **Ontology Contract**：`Law`、`Article`、`Judgment` 類別，`PART_OF`、`CITES` 關係與唯一鍵／語意約束。
- **Law**：來源 `law_documents` 的現行法規／命令；鍵為 `(source_type, law_key)`。
- **Article**：來源現行法規版本的正式條文；鍵為 `(source_type, law_key, article_match_key)`；排除章節標題。
- **Judgment**：來源 `judgment_documents` 的現行判決；鍵為 `jid`。
- **CITES**：判決引用條文的關係；同一 `(jid, article_uid)` 唯一；不代表違反。
- **ImportRun / Manifest**：匯入批次、profile、seed、來源快照、計數與報告。
- **UnresolvedCitation**：無法對應到現行 Law／Article 的引用與原因分類。
- **QualityAudit**：50 條精確率抽查、30 篇召回率人工審閱、完整性與增量清理檢查結果。
- **EvaluationQuestion / MethodResult**：固定題目、三種查詢方法輸出、正確性判定與延遲統計。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Ontology 契約存在且包含節點、關係、唯一鍵、語意、來源映射與 unresolved 原因；匯入、API 與 UI 均使用同一份鍵定義。
- **SC-002**: 實作前 SQL 驗證結果顯示正式 Article 鍵 (`source_type + law_key + article_match_key`) 重複群組為 0；章節標題排除筆數與原因有記錄；2026-12-27 唯讀快照已確認 222,152 筆 `article_type='A'` 正式條文唯一、14,843 筆 `article_type='C'` 章節列排除。
- **SC-003**: 品質抽樣 manifest 恰為 1,000 筆且符合五類可取得分層（150／250／200／100／300；不足時依 manifest 回填規則記錄）；不含已被 SQL 證實為 0 筆的無引用分層；證券交易法展示 manifest 與其專用 Neo4j 容器獨立存在且不被品質抽樣替代。
- **SC-004**: 在測試環境重跑匯入後，各 label 節點數與 `PART_OF`／`CITES` 關係數不變；修改與移除測試資料後，過期節點／關係清除成功且正式資料庫零變更。
- **SC-005**: 所有輸入引用都有結果：要嘛建立／合併圖譜關係，要嘛出現在 unresolved 報表；報表包含總數、各原因計數與比例，且沒有靜默丟棄。
- **SC-006**: 對照原始判決全文的 50 條精確率至少 48/50（96%）；30 篇人工通讀的引用召回率至少 90%，且兩份報告都列分子／分母、抽樣方式與失敗案例。
- **SC-007**: 完整性檢查通過：作用範圍內 PostgreSQL／Neo4j 計數一致（差異有記錄與解釋）、孤立 Article 為 0、重複 `CITES`／`PART_OF` 為 0、所有抽樣結果可追溯到 PG 原始列。
- **SC-008**: 約 12 題以上的固定題目全部完成向量、SQL、Neo4j 三方法比較，報告包含每題正確性、總正確率、p50／p95 延遲與資料版本；若 Neo4j 無優勢，報告明確記錄。
- **SC-009**: API 與「條文關聯搜尋」頁面可查詢展示子集，顯示共引條文、引用判決與來源連結；空結果與服務不可用狀態可辨識；既有 RAG／ETL／資料頁測試不退化。
- **SC-010**: 所有新增測試、既有 pytest、ruff 與前端建置檢查通過；需求頁只有在 SC-002～SC-007 與功能頁面驗收通過後才把 `Neo4j`、`Ontology 搜尋資料庫` 從「規劃中」改為連結。
- **SC-011**: 015 不得在 016 parser 修正與重抽完成前核准／開始匯入；016 必須以 200 篇開發樣本回歸及未看過的驗收樣本證明 `X之N條`、`X-N條`、並列條號、`同法`、篇內簡稱與跨項款並列等漏抓已修正且無新增誤抓，且 015 的第一版輸入來自由全文候選搜尋重抽的品質抽樣與展示子集。

## Assumptions

- 專案採既有 Spec Kit 結構（`specs/`、`.specify/`）；本文件建立階段不修改應用程式碼、資料庫、Docker Compose 或依賴設定，也不 commit／push。
- PostgreSQL 為唯一權威資料來源；Neo4j 在實作階段才新增兩個 Docker service（quality、demo）、各自 volume／port 與 Python driver，且連線資訊只用環境變數，不提交密碼。
- 2026-12-27 的唯讀盤點顯示：現行 `law_documents` 11,809 筆（law 1,351、order 10,458）、`judgment_documents` 4,714,967 筆（全部 `citation_count > 0`、`citations` 非空）、現行版本條文 236,995 筆（正式 A 條文 222,152、章節 C 14,843）；實作前仍須對最新快照重跑 SQL 驗證。
- 200 篇分層抽樣量測（四層各 50 篇）確認現行 parser 會漏抓並列條號、同法與部分 `之／-` 條號；因此 **015 不得先於 `specs/016-citation-parser-fix` 核准實作**。第一版重抽以全文候選搜尋進行，只重抽品質抽樣 1,000 與證券交易法展示子集；全量 4,714,967 筆重抽不在 015 範圍。
- 第一版只做品質抽樣 1,000 筆與證券交易法展示子集，不做全量判決圖譜；人工精確率／召回率審閱由維護者或指定審閱者完成，可由代理準備抽樣與紀錄表。
- 向量檢索比較使用既有 RAG 查詢與索引能力；SQL 比較使用 PostgreSQL 唯讀查詢；比較須固定相同語料範圍、資料版本與查詢條件。
- `specs/014-agent-readiness/decision.md` 尚未核准；P0 以 Ollama `gemma3:27b` JSON 模式為建議，但正式 runtime 文件／環境以 llama-server 為主；**後續 Agent spec 核准前必須確認正式執行環境是否一致，不同則重測 P0**（不在 015 範圍；016 已保留給 citation parser 修正）。
- 公開 repo 的敏感資訊清理（admin email／內網 hostname 等）不阻塞 015，但列為投履歷前必須完成的發布前檢查，不屬於本 feature 的程式變更。
- Graph API v1 預設唯讀 ADMIN_ONLY；面試官可操作展示另開唯讀 demo 規格或先以錄影／截圖呈現，不在 015 擴大公開範圍。
- Power BI、LLM LoRA、Agent 實作與正式部署不在 015 範圍。
