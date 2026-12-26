# Feature Specification: Agent 前置準備與工具呼叫實測（P0）

**Feature Branch**: `014-agent-readiness`

**Created**: 2026-12-27

**Status**: Draft — 待核准，尚未實作

**Input**: v2 定案計畫 P0；整合 Claude 與 ChatGPT 對 Git 基準、工具呼叫實測、Pilot 30 baseline 與 holdout 治理的修正意見

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 固化目前工作版本為可審核的測試基線 (Priority: P1)

目前 `main` 的 HEAD 為 `af31e1e`（2026-11-29），但工作目錄有大量未 commit 修改（例如 `src/judgment/rag.py` 5,731 行 vs HEAD 5,673 行）與未追蹤檔案。這些本機變更代表目前實際運作的版本；直接以 `af31e1e` 建立乾淨 worktree 會得到舊版 baseline，而直接 push 未審核變更又會污染公開 repo。需要一個不出現在遠端、可追溯且不含機密的基線 commit，並讓 P0 實測在隔離環境進行。

**Why this priority**: 沒有可信基線，Pilot 30 baseline 與工具實測結果都無法對應實際版本；後續 P1 也無從比較。

**Independent Test**: 可在新分支看到基線 commit；commit 內容不含 `.env`、`.run/`、大型資料或密碼；原工作目錄未被測試產物污染。

**Acceptance Scenarios**:

1. **Given** 目前帶有未 commit 變更與未追蹤檔案的工作目錄，**When** 人工檢視並選擇性提交，**Then** 所有確認過的變更被提交到獨立分支，且未 push 到 `origin`。
2. **Given** 基線 commit 已建立，**When** P0 實測開始，**Then** 實測在基於該 commit 的獨立 worktree 進行，原工作目錄與 `main` 不新增測試檔或輸出。
3. **Given** 未追蹤檔案清單，**When** 提交前審核，**Then** `.env`、`.run/`、模型檔、資料集、日誌與任何 token／密碼都不進入 commit。

---

### User Story 2 - 量測各模型的原生工具呼叫與結構化 JSON 替代方案 (Priority: P1)

需要知道目前可用 chat 模型是否能穩定完成「選工具 → 填參數 → 接收工具結果 → 完成回答」流程，才能決定 P1 Agent 要用原生 tool calling、結構化 JSON 指令，或改換模型。單次成功不足以判定可用。

**Why priority**: 這是 P1 最大的未知數；模型行為會直接決定 Agent 設計與 fallback 路徑。

**Independent Test**: 對目前可連線的每個 chat 模型，各以 10 個固定問題、3 次重複、原生 tool calling 與結構化 JSON 兩種模式執行獨立腳本；產出原始回應 JSON、比較表與技術選型建議。

**Acceptance Scenarios**:

1. **Given** 本機 llama-server 與 Ollama 可用，**When** 執行探測，**Then** 每個可用 chat 模型都收到相同的 3 個測試工具定義（`search_law`、`search_judgment`、`verify_citation`）與假回傳值，且不含 embedding／rerank 模型。
2. **Given** 10 題固定問題（含 2 題不應呼叫工具），**When** 模型回傳 tool calls，**Then** 逐筆記錄是否合法、工具名稱是否正確、參數是否符合 JSON Schema、是否誤呼叫工具、取得工具結果後能否完成回答。
3. **Given** 相同模型與問題，**When** 至少重複 3 次，**Then** 報告呈現每次結果與一致性，不以單次成功推論可用。
4. **Given** 原生 tool calling 失敗（例如 HTTP 錯誤或沒有 `tool_calls`），**When** 擷取原始錯誤訊息，**Then** 記錄於原始輸出並繼續執行該模型的結構化 JSON 模式，不中斷整體測試。
5. **Given** 某模型／端點逾時或不可達（例如 x570），**When** 探測完成，**Then** 報告標示不可達或逾時，不阻塞其他模型測試。

---

### User Story 3 - 建立可重現的 Pilot 30 Baseline (Priority: P2)

以目前工作版本跑一次現有 Pilot 30 benchmark，作為後續 Agent 與圖譜評測的開發基準。Pilot 30 只作開發／回歸基準，不對外稱為 holdout 或準確率基準。

**Independent Test**: 可從報告查到 benchmark run id、suite 版本、config hash、index version、模型與指標；重跑指令可重現相同 suite/config。

**Acceptance Scenarios**:

1. **Given** Pilot 30 題庫與 suite 可用，**When** 啟動 benchmark，**Then** 保存 suite 版本、config hash、index version（含 physical collection）、模型與逐題結果。
2. **Given** baseline 已完成，**When** 檢視輸出，**Then** 報告列出可重現指令與 run 摘要，且不更動模型設定或既有程式。
3. **Given** benchmark 題目涵蓋其他法律，**When** 後續與知識圖譜計畫比較，**Then** 先在文件標示需依語料子集（證券交易法）分開計分，不混用。

---

### User Story 4 - 定義 Holdout 題庫治理與狀態 (Priority: P3)

P0 需要啟用 holdout 草稿流程，但 holdout 必須由維護者撰寫或逐題確認，且放在 repo 外；若開發代理看過題目與答案，就不能再稱為 holdout。24 題草稿需涵蓋圖譜題型，且圖譜題答案不得由圖譜本身產生。

**Independent Test**: 報告記錄 holdout 目前狀態（是否完成、題數、是否含圖譜題、版本 hash、存放於 repo 外地點）但 repo 內不出現題目或答案內容；P0 實作代理未讀取內容。

**Acceptance Scenarios**:

1. **Given** P0 實作代理，**When** 處理 holdout 任務，**Then** 只提供分類／欄位需求與狀態記錄，不生成、不讀取、不輸出正式 holdout 題目與答案。
2. **Given** 維護者撰寫 holdout，**When** 完成草稿，**Then** 題目存於 repo 外，總數至少 20 題（目標 24 題），且包含 3–4 題圖譜題型，並記錄是否包含圖譜題的 metadata。
3. **Given** 圖譜題標準答案，**When** 人工確認，**Then** 答案來自原始判決或 PostgreSQL 查詢並人工核對，不是由 Neo4j 圖譜查詢結果產生。
4. **Given** 圖譜子集只含證券交易法，**When** 設計題目與評測範圍，**Then** 圖譜題與三組比較都限制在同一語料子集；Pilot 30 中其他法律題目另行分類分數。
5. **Given** 調整系統或 Prompt 期間，**When** 進行模型比較或調校，**Then** 只使用 Pilot 30 等開發題，holdout 僅保留給最終評估。

---

### User Story 5 - 產出技術選型決策紀錄 (Priority: P4)

彙整比較表、失敗案例原始回應與建議方案，讓維護者決定 P1 實作方向後才建立下一個 Spec Kit feature。

**Independent Test**: 報告包含模型比較表、至少數筆失敗原始回應摘要、各模型絕對成功次數（分子／分母）與建議（原生 tool calling／結構化 JSON／換模型／雙路徑）。

**Acceptance Scenarios**:

1. **Given** 所有可達模型測試完成，**When** 產生報告，**Then** 每個結論都附原始輸出檔路徑與可重跑指令。
2. **Given** 沒有任何模型能穩定呼叫工具，**When** 撰寫建議，**Then** 明確提出替代方案（結構化 JSON、換模型或先維持純 RAG）並列出待決策點，不自行進入 P1。
3. **Given** P0 報告完成，**When** 維護者尚未核准，**Then** 不建立 P1 Spec Kit feature、不修改應用程式碼、不變更模型設定。

---

### Edge Cases

- Ollama 的 `gemma3:4b` 可能不支援原生 tool calling：必須保存完整錯誤訊息，先確認是模型／端點限制而非探測腳本錯誤，再記錄結構化 JSON 模式結果。
- x570 可能無法連線：探測時快速逾時並標示不可達，不讓整體流程卡住。
- 模型可能把 `arguments` 回成字串、空物件、或多個 tool calls：需解析並標示 schema 失敗原因。
- 模型可能在不需要工具的題目呼叫工具，或需要工具時直接回答：各自計入誤呼叫率與未呼叫率。
- 第一次呼叫模型可能包含載入時間（Ollama／llama-server cold start）：報告需能區分或至少記錄原始延遲，避免把載入時間誤判為推論延遲。
- 大型模型（如 `gemma3:27b`）可能非常慢：使用逾時上限，逾時記為失敗樣本而非無限等待。
- benchmark 若沒有 chat judge 模型可用：沿用系統實際 normalized config（judge 可能自動停用），只需忠實記錄，不修改設定。
- 未追蹤檔案可能包含大型資料、報告或憑證：提交前逐一檢查，不能只看 `git diff`。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 實作前 MUST 在獨立分支（`chore/pre-agent-baseline`）建立目前工作版本的基線 commit；審核所有 tracked 修改與 untracked 檔案；MUST NOT push 到遠端。
- **FR-002**: 基線 commit MUST NOT 包含 `.env`、`.run/`、模型檔、日誌、憑證、token、大型資料或個人設定；提交前需執行機密與檔案類型檢查。
- **FR-003**: P0 實測 MUST 在基於基線 commit 的獨立 worktree／分支執行，使原工作目錄與 `main` 不被測試檔案或輸出污染。
- **FR-004**: 工具呼叫探測腳本 MUST 是新增的獨立腳本，不得修改既有應用程式碼、設定檔、模型設定或資料庫 schema；輸出 MUST 寫入 `.run/p0-agent-probe/` 等不進 Git 的位置。
- **FR-005**: 探測 MUST 使用三個假工具：`search_law`、`search_judgment`、`verify_citation`，每個工具具備名稱、描述、JSON Schema 參數與固定假回傳值；不得實際查詢或修改正式資料。
- **FR-006**: 探測 MUST 使用同一組 10 個固定問題，其中至少 2 題不應呼叫任何工具；問題與預期工具定義保存於 feature 目錄的合約檔。
- **FR-007**: 探測 MUST 同時測試（a）OpenAI 相容原生 `tools` 呼叫與（b）無 `tools` 參數的結構化 JSON 指令兩種模式。
- **FR-008**: 探測 MUST 涵蓋目前可連線端點上的所有可用 chat 模型（至少包含 llama-server 的 `gemma3:4b` 與 Ollama 可用的 chat 模型；x570 可連線時一併納入）；embedding 與 rerank 模型 MUST 排除。
- **FR-009**: 每個模型 × 模式 × 問題 MUST 至少執行 3 次，並保存每次的原始 HTTP 狀態、原始回應 JSON、解析結果、耗時與錯誤字串。
- **FR-010**: 每次執行 MUST 判定並記錄：是否為合法 tool call、工具名稱是否正確、參數是否符合 JSON Schema、不該呼叫工具時是否誤呼叫、工具結果送回後是否完成最終回答。
- **FR-011**: 延遲與資源紀錄 MUST 至少包含每次請求延遲、p50／p95、逾時次數、回傳 Token 用量（若端點提供）與可取得的本機程序資源資訊。
- **FR-012**: 比較表 MUST 以每個模型的絕對次數／總數呈現（例如成功次數／總次數），並包含重複一致性與錯誤分類；不得只用平均值或單次成功判定。
- **FR-013**: 報告 MUST 保存比較表、原始輸出位置、至少數筆失敗原始回應摘錄、可重現指令與技術選型建議。
- **FR-014**: P0 MUST 以現有 Pilot 30 題庫與 benchmark 流程執行一次 baseline，保存 suite 版本、config hash、index version、使用模型與指標；不得更動模型設定。
- **FR-015**: Holdout 題目 MUST 由維護者撰寫或逐題確認，存放於 repo 外；P0 實作代理 MUST NOT 生成、讀取或複製正式 holdout 題目與答案到 repo、log 或 prompt。
- **FR-016**: Holdout 草稿目標 24 題（至少 20 題），MUST 包含 3–4 題圖譜題型；repo 內只記錄不洩漏內容的 metadata（狀態、題數、是否含圖譜題、版本 hash、repo 外位置）。
- **FR-017**: 圖譜題標準答案 MUST 來自原始判決或 PostgreSQL 查詢並經人工核對，MUST NOT 由圖譜查詢產生或作為唯一依據。
- **FR-018**: 圖譜題與後續三組評測 MUST 使用同一語料子集（證券交易法）；Pilot 30 若含範圍外法律，MUST 在評測設計中分開計分。
- **FR-019**: 後續知識圖譜關聯語意僅使用 `CITES`（引用），不得把引用關係命名或解讀為「違反條文」。
- **FR-020**: P0 完成後 MUST 停在決策閘門：由維護者檢視比較表與失敗案例，決定 P1 採用原生 tool calling、結構化 JSON、換模型或雙路徑，才建立下一個 Spec Kit feature。

### Key Entities

- **BaselineCommit**: 現況基線；屬性含分支名稱、commit hash、提交檔案數、排除清單、建立時間。不得含機密內容。
- **ProbeQuestion**: 固定探測題；屬性含 id、問題文字、類別、預期工具集合（可為空）、是否須完成後續回答。
- **ProbeTool**: 測試工具定義；屬性含名稱、描述、參數 JSON Schema、固定假回傳值。
- **ProbeRunResult**: 單次模型請求結果；屬性含模型、端點、模式、問題 id、重複序號、原始回應、解析後 tool calls、各項判定、延遲、Token 用量、錯誤。
- **ModelComparisonRow**: 模型 × 模式彙總；屬性含各指標分子／分母、重複一致性、p50／p95 延遲、錯誤分類統計。
- **PilotBaseline**: Pilot 30 基準；屬性含 run id、suite 版本、config hash、index version、模型、指標摘要、可重現指令。
- **HoldoutManifest**: repo 外的 holdout 狀態摘要；只記錄版本、題數、圖譜題數、狀態、hash、外部位置，不含題目與答案。
- **DecisionRecord**: P1 選型建議；屬性含建議方案、比較表連結、失敗樣本摘要、待決事項與決策狀態。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 基線 commit 存在於獨立分支且未 push；提交前檢查確認 0 個機密檔案（`.env`、token、密碼）進入 commit，且原工作目錄在實測後無測試產物。
- **SC-002**: 10 題 × 至少 3 次 × 兩種模式 × 所有可達 chat 模型都有完整原始輸出 JSON；不可達或逾時模型有明確狀態紀錄。
- **SC-003**: 比較表涵蓋每個模型的工具呼叫合法率、工具名稱正確率、Schema 通過率、誤呼叫率、後續回答完成率、重複一致性與延遲，且全部以絕對次數呈現。
- **SC-004**: 報告包含至少 3 筆失敗原始回應摘要（若無失敗則說明並附成功樣本），並能從報告指到原始檔案與可重跑指令。
- **SC-005**: Pilot 30 baseline 完成並記錄 run id、suite／config／index 版本與指標；可由同一指令重現。
- **SC-006**: Holdout metadata 顯示至少 20 題（目標 24）且圖譜題 3–4 題，或明確標示尚未完成；repo 內無任何正式 holdout 題目或答案內容。
- **SC-007**: 既有應用程式碼、模型設定與 RAG 行為在 P0 期間零修改；P1 未經決策核准前不建立 feature 或改碼。
- **SC-008**: 決策紀錄提出明確 P1 建議路徑與 fallback；若所有模型皆不穩定，也明確建議替代方案而非硬推 P1。

## Assumptions

- 本機服務可用：llama-server `127.0.0.1:11436`（`gemma3:4b`）、Ollama `127.0.0.1:11434`（多個 chat 模型）；x570 可能離線，測試時動態探測。
- 模型探測只呼叫本機／內部端點，不呼叫外部付費 API，不修改模型設定或下載新模型。
- `.run/` 已列入 `.gitignore`，原始輸出與報告草稿可安全存放；最終摘要與決策文件才進 Git。
- Pilot 30 題庫與 suite 已存在；若不存在，依 README 以 `scripts/seed_question_bank.py` 初始化，屬既有流程，不改程式。
- Holdout 由維護者於 repo 外撰寫／確認；本 feature 僅定義治理規則與狀態紀錄，不承諾由實作代理產出正式題目內容。
- P0 通過後，P1–P5 各自建立後續 Spec Kit feature；本規格不包含 Neo4j 匯入、Agent API、UI 或部署實作。
