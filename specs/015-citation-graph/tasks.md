---
description: "Task list for 015 Citation Graph & Ontology Search"
---

# Tasks: Citation Graph & Ontology Search

**Input**: Design documents from `/specs/015-citation-graph/`

**Prerequisites**: `plan.md`、`spec.md`、`contracts/ontology.json`（皆已修訂）；**實作前置**：`specs/016-citation-parser-fix/spec.md` 已核准、parser 修正完成，且品質抽樣與展示子集已由新 parser 以全文候選搜尋重抽。本文件只列後續實作任務，**尚未實作**。

**Tests**: 後端與前端測試列為必要；刪除／失效同步測試只能使用專用測試 PostgreSQL／測試 Neo4j fixture。人工 50 條精確率、30 篇召回率與固定題目標準答案需人工確認。

**Organization**: 依 spec.md 的 User Stories；本階段禁止修改應用程式碼、資料庫、Docker Compose、依賴設定，禁止 commit／push。所有實作任務須等維護者核准 015 修訂版與 016 parser 修正完成後才開始。

> **Agent 自我驗收閘門**：`T###` 任務只有在實作、測試與 agent 自驗通過後才可由 agent 勾選 `[x]`；未完成的 `tasks.md` 會先列在「尚未實作」分頁並逐項提供「實作」按鈕，全部 `T###` 完成後該 feature 文件才會移到「人工驗收」；`G###` follow-up 不計入閘門。

## Format: `[ID] [P?] [Story] Description`

- **[P]**: 不同檔案、可並行
- **[Story]**: 對應 spec.md User Story
- 所有任務含預計檔案路徑；`[HUMAN]` 表示需人工審閱或確認，不能只由代理自動判定

## Path Conventions

- 後端／腳本：`src/judgment/graph/`、`scripts/`、`tests/`
- 前端來源：`src/judgment/web/static/`；standalone 輸出：`frontend/`
- Parser 前置：`specs/016-citation-parser-fix/`（另開，不在 015 實作）
- 稽核／manifest／執行輸出：`.run/citation-graph/`（gitignored；不得提交大型資料或敏感內容）
- 本體契約：`specs/015-citation-graph/contracts/ontology.json`

---

## Phase 1: Setup / Prechecks（核准後第一步，先唯讀驗證）

**Purpose**: 以最新 PostgreSQL 與環境事實確認設計，避免把舊 snapshot 或漏抓 parser 當永久假設；此階段仍先做唯讀檢查。

- [x] T001 [P] 以唯讀 PostgreSQL 交易重跑並記錄 baseline 稽核到 `.run/citation-graph/baseline-audit.json`：現行表 counts、Article 正規化鍵重複群組（正式 A vs 章節 C 分開）、`law_name` 重名、citations 非空／空集合計數、`citation_count` 與 citations 陣列長度一致性；不得寫入任何資料
- [x] T002 [P] 確認 Neo4j 相容性：Community image/tag（或 digest）、Python driver 版本、constraint/index 能力、`NEO4J_URI`／`NEO4J_USER`／`NEO4J_PASSWORD` 命名、loopback port 與 Docker volume 設計；確認 quality／demo 兩個 profile 容器與第三測試 fixture 的隔離方案；先記於實作註記，不在本階段改 compose／依賴
- [x] T003 [P] 驗證 `contracts/ontology.json` 欄位與 `spec.md`／`plan.md` 一致（classes、keys、relations、unresolved reason codes、profiles、無 `citation_count` 屬性）；加入文件／JSON 驗證測試構想
- [x] T004 [HUMAN] 先確認 `specs/016-citation-parser-fix` 已核准且修正／重抽完成；再核准 `specs/015-citation-graph/spec.md`、`plan.md`、`tasks.md` 與本體契約，確認可取得 sample 分層（150／250／200／100／300）與展示子集口徑後才開始 T005 之後工作

## Phase 2: Foundational（所有 User Stories 的前置）

**Purpose**: 建立共同資料存取、Ontology 載入、resolver、測試資料庫邊界；完成前不開始任何使用者故事。

- [x] T005 新增 Neo4j 服務與設定：更新 `docker-compose.yml`（**兩個獨立 Neo4j Community services**：quality `judgment-neo4j-quality`、demo `judgment-neo4j-demo`，各自固定 image、loopback port 7688／7687、獨立 volume `judgment_neo4j_quality`／`judgment_neo4j_demo`、healthcheck、密碼由 `.env` 注入；另備測試用 Neo4j fixture）、`pyproject.toml` 加入官方 Neo4j driver（精確版本依 T002 決定）、`.env.example` 加入固定命名但無數值的變數；不提交任何密碼
- [x] T006 建立 `src/judgment/graph/__init__.py` 與 `src/judgment/graph/ontology.py`：載入並驗證 `specs/015-citation-graph/contracts/ontology.json` 的類別、關係、唯一鍵與 unresolved codes；產生穩定 merge UID 的 helper；profile 必須與契約中的 isolation 設定一致
- [x] T007 建立 `src/judgment/graph/resolver.py`：使用 016 修正後的正規化規則（含 `X之N條`、`X-N條` 正規化）與 `article_match_key`；實作法規名稱 NFKC／空白正規化、現行 `law_documents` 比對、Article 現行正式條文比對、`article_type='C'` 排除與 unresolved reason 分類
- [x] T008 建立測試資料庫／Neo4j fixture 與環境保護：在 `tests/conftest.py` 或新測試 helper 建立專用 test DB／test Neo4j（第三個測試容器或專用測試資料庫）、測試環境標記與禁止指向正式 DSN／profile 容器的 guard；刪除測試必須先呼叫 guard
- [x] T009 新增 `tests/test_citation_graph_resolver.py`：覆蓋正常法規／條文、`第157條之1`／`第157之1條`／`第157-1條` 正規化、空條號、C 章節排除、`law_not_found`、`law_ambiguous`、`article_not_found`、malformed citation
- [x] T010 建立 manifest 產生腳本 `scripts/build_citation_graph_manifest.py`：唯讀 PostgreSQL，產生 quality_sample_v1（固定 seed、priority 互斥分層 1,000：證券交易法 150、多法規或多引用 250、高頻條文引用 200、單一法規低引用 100、剩餘一般 300）與 demo_securities_v1（證券交易法）兩個獨立 manifest 到 `.run/citation-graph/`；含輸入 SQL、實際計數、不足分層回填規則，不用 `citation_count` 當引用次數、不虛構無引用分層、不硬取前 1,000 筆
- [x] T011 建立固定題目契約與人工答案：`specs/015-citation-graph/contracts/evaluation-questions.json`（至少 12 題，涵蓋直接引用、共引、多跳、找不到條文／無結果）；題目與答案由人工核對，不由 Neo4j 結果生成

**Checkpoint**: Ontology、resolver、manifest、測試 DB guard 就緒；016 parser 重抽輸出可用，可開始匯入 US1。

## Phase 3: User Story 1 - 從 PostgreSQL 單向建立可重現的引用圖譜（P1）

**Goal**: 匯入現行 Law／Article／Judgment 與 PART_OF／CITES；重跑不重複，支援失效同步與 unresolved 報表；PostgreSQL 零寫入。

**Independent Test**: 以品質抽樣匯入 quality 容器，重跑比較 counts；在專用測試 DB／Neo4j 修改／移除測試資料後確認清理；檢查 unresolved 與正式 DB 未變。

- [x] T012 [P] [US1] 建立 `src/judgment/graph/importer.py`：從 PostgreSQL 唯讀載入現行 `law_documents`、`law_article_versions`（現行 `law_dataset_versions` + `is_current`）、`judgment_documents`；確認來源 citations 是 016 新 parser 以全文候選搜尋重抽的版本（記錄 parser 版本／manifest），不沿用舊漏抓結果；只取正式 A 條文並計算 `article_match_key`
- [x] T013 [US1] 在 `src/judgment/graph/importer.py` 實作 Neo4j MERGE：`Law`（source_type+law_key）、`Article`（source_type+law_key+article_match_key）、`Judgment`（jid，含 `content_hash`／`citations_hash`／`parser_version`）、`PART_OF`、`CITES`（jid+article_uid 唯一；合併重複原始引用為 `citation_texts`；**不得寫入 `citation_count` 屬性**）；建立 constraint/index 與批次 UNWIND；寫入前檢查目標容器 profile marker
- [x] T014 [US1] 實作增量更新與失效清理：以 `content_hash`／`citations_hash`／`parser_version`／`is_current`／來源鍵偵測判決、法規、條文變更與移除；重抽只改引用時亦須觸發 CITES 更新；只清除當前 profile 容器內且屬於該 profile 的過期關係與節點；拒絕對 profile marker 不符的容器清理；不得留下 orphan Article
- [x] T015 [US1] 實作 unresolved 輸出：`.run/citation-graph/<run_id>/unresolved.jsonl`、`unresolved.csv`、`summary.md`；欄位含 run_id、profile、jid、raw law_name／article_no、reason、candidate law keys、content_hash、總數／比例；所有 parser 輸出引用必須 resolved 或列 unresolved；文件中明示不含 parser 漏抓率
- [x] T016 [US1] 建立 `scripts/import_citation_graph.py`：`--profile`、`--manifest`、`--dry-run`、`--batch-size`、`--output-dir`；設定目標容器必須與 profile 相符，拒絕 quality／demo 交叉匯入；dry-run 只輸出預估／unresolved 不寫 Neo4j；正式匯入前重跑 Article 鍵 SQL 檢查
- [x] T017 [US1] 新增 `tests/test_citation_graph_importer.py`：驗證冪等重跑（counts 不變、0 重複）、正式 A 條文計數、C 章節排除、CITES 去重、PART_OF 唯一、`citation_count` 不存在於圖譜屬性、unresolved 各原因與報表完整性、profile 不符拒絕寫入
- [x] T018 [US1] 在專用測試 PostgreSQL／測試 Neo4j 實作並測試增量刪除：修改判決 `content_hash`、設 `is_current=false`、移除／停用條文後清理成功；驗證測試環境 guard、拒絕正式 DB／profile 容器、以及正式 DB／quality／demo 零變更
- [x] T019 [US1] 以品質抽樣 manifest 匯入 **quality 容器**（`judgment-neo4j-quality`），保存完整 counts、run manifest 與 unresolved 摘要到 `.run/citation-graph/quality-sample/`；不得把樣本結果寫入 demo 容器或網站投影
- [x] T020 [US1] 以 `demo_securities_v1` manifest 匯入 **demo 容器**（`judgment-neo4j-demo`），記錄實際判決／Article／CITES counts 與資料快照時間到 `.run/citation-graph/demo-securities/`；確認展示查詢不讀 quality 容器

**Checkpoint**: US1 完成，具備可重現投影、失效清理與 unresolved 報表。

## Phase 4: User Story 2 - Graph API 與「條文關聯搜尋」頁面（P1）

**Goal**: 使用者可在網站查條文關聯，取得共引條文與引用判決並回到原始資料。

**Independent Test**: 以 demo 容器啟動後端，呼叫 Graph API 與開啟頁面，驗證查詢、分頁、空結果、錯誤／降級與來源連結。

- [x] T021 [US2] 建立 `src/judgment/graph/queries.py`：唯讀查詢單一條文、共引條文（依共同引用判決數排序）、引用判決（分頁）、總數與來源／版本 metadata；只連 demo 容器；參數需處理 source_type、law_key、正規化條號與 limit/offset 上限
- [x] T022 [US2] 在 `src/judgment/web/app.py` 新增唯讀 Graph API 端點（依 T004 核准的精確路徑）並於 `src/judgment/web/route_policies.json` 明確登錄；v1 為 ADMIN_ONLY；錯誤狀態區分參數錯誤、找不到條文、無關聯、Neo4j 未設定／不可用
- [x] T023 [US2] 新增 `tests/test_citation_graph_api.py`：正常回應（共引＋引用判決＋來源 metadata）、分頁、找不到條文、無結果、Neo4j 停用／錯誤、權限（admin-only）與 route policy 測試
- [x] T024 [P] [US2] 新增前端頁面 `src/judgment/web/static/assets/js/pages/graph.js`，並更新 `src/judgment/web/static/assets/js/api.js`：查詢表單、共引條文、引用判決、分頁、CITES 語意提醒、來源連結、載入／空／錯誤狀態
- [x] T025 [P] [US2] 更新 `src/judgment/web/static/index.html`、`app.js`、`styles.css`：側邊欄群組「知識圖譜」與子項目「條文關聯搜尋」（建議 `#/graph/relations`）、route、樣式；同步處理權限／demo 隱藏行為；v1 不擴大 demo feature 白名單，面試展示先以錄影／截圖或另開具名唯讀 demo 規格
- [x] T026 [US2] 新增前端測試（例如 `tests/frontend_graph.test.mjs`、必要時 E2E）並執行 `uv run python scripts/build_frontend.py` 驗證 HTTP 與 `file://` 靜態輸出；確認既有頁面測試不退化

**Checkpoint**: US2 可獨立展示查詢與來源追溯。

## Phase 5: User Story 3 - 品質驗證、unresolved 與圖譜完整性（P1）

**Goal**: 以原始全文驗證精確率／召回率，證明圖譜投影正確且可追溯，並輸出未解析引用比例；不把 unresolved 當 parser 漏抓率。

**Independent Test**: 執行稽核腳本與人工抽樣報告，產生 50 條精確率、30 篇召回率、完整性檢查與 unresolved 報告；未達門檻時不得標示完成。

- [x] T027 [US3] 建立 `scripts/audit_citation_graph.py` 或同等工具：輸出 PostgreSQL vs 對應 profile Neo4j 容器 counts（Law／Article／Judgment、PART_OF／CITES）、孤立 Article、重複關係、缺來源、unresolved 總數／各原因／比例；支援 `--profile`、`--manifest`、`--dry-run` 與 JSON／Markdown 報告；拒絕錯誤 profile 容器
- [x] T028 [US3] 完成 50 條 `CITES` 原文精確率抽查：以固定 seed／分層從 016 重抽後的品質抽樣邊抽樣，對照 `judgment_documents.full_text` 人工核對每筆法規／條號是否確實出現；保存判定表與分子／分母，目標 ≥48/50（未達則記錄失敗原因與修正）
- [x] T029 [US3] 完成 30 篇判決原文召回率人工通讀：以 016 重抽後的品質抽樣可取得分層（多法規、單一法規低引用、證券交易法交叉等）選取，人工列出所有應收錄現行金融法規引用，對照 PostgreSQL／圖譜 CITES，保存漏抓清單、原因與召回率，目標 ≥90%
- [x] T030 [US3] 驗證增量失效與孤立節點：只用專用測試 DB／測試 Neo4j 執行 T018 測試並保存結果；確認正式 PostgreSQL、quality 容器與 demo 容器零刪除或測試污染
- [x] T031 [US3] 彙整 `.run/citation-graph/acceptance/report.md`：016 parser 重抽版本、SQL 前檢、可取得 sample 分層、unresolved 比例、50 條精確率、30 篇召回率、完整性 counts、增量清理結果與未達項目；只有全部通過才可進入需求頁更新
- [x] T032 [HUMAN] [US3] 審閱並簽核 T028／T029 人工抽查與 T031 驗收報告；未核准不更新需求頁、不開始後續 Agent／Power BI

**Checkpoint**: 品質門檻可量測且證據可重跑；正式資料與 profile 容器未受測試影響。

## Phase 6: User Story 4 - 品質抽樣與展示子集分離、增量安全（P2）

**Goal**: 明確隔離品質抽樣與證券交易法展示子集（各自容器），並以專用測試環境驗證增量刪除與 profile 邊界。

**Independent Test**: 兩個 manifest 與兩個 Neo4j 容器獨立存在、可各自匯入指定 profile；測試刪除觸發時只影響測試環境；demo 查詢不出現 quality 資料。

- [x] T033 [US4] 在 `scripts/build_citation_graph_manifest.py` 完成並測試 quality_sample_v1 五層可取得抽樣（150／250／200／100／300）與 demo_securities_v1 獨立 manifest；驗證無重複 jid、分層不足回填、seed 可重現、零引用分層不強行產生；manifest 記錄 SQL counts
- [x] T034 [US4] 在 importer／tests 加入 profile 容器隔離測試：quality 與 demo 使用不同容器／volume／port 與 profile marker；展示查詢只連 demo 容器、不讀 quality sample；測試資料刪除／失效不跨 profile 誤刪；兩批重疊 jid 不會互相污染
- [x] T035 [US4] 在測試工具加入破壞性操作守衛：偵測非測試 DB／非測試 Neo4j（含 quality／demo）時拒絕執行刪除測試；驗證 `DATABASE_URL`／`NEO4J_URI` 指向測試設定與正式環境、quality、demo 容器零變更
- [x] T036 [US4] 重跑 T019／T020 與 T027 並保存兩份獨立報告；若證券交易法展示子集過稀疏，記錄查詢與計數，不偷用抽樣資料補齊

**Checkpoint**: 兩批資料各有 manifest／容器／報告，展示投影與測試刪除邊界清楚。

## Phase 7: User Story 5 - 固定題目比較向量、SQL、Neo4j（P2）

**Goal**: 以同一組固定題目與同一展示子集比較三種查詢方法，證明或否定 Neo4j 的價值。

**Independent Test**: 對固定題目執行三種方法，產生逐題結果、總正確率與 p50／p95 延遲報告，且方法、資料版本可追溯。

- [x] T037 [US5] 完成並凍結 `specs/015-citation-graph/contracts/evaluation-questions.json`：至少 12 題，覆蓋直接條文引用、共引條文、多跳與找不到條文／無結果／邊界（不要求不存在的無引用判決）；附人工核對標準答案與判定規則，不由 Neo4j 生成答案
- [x] T038 [US5] 實作比較腳本 `scripts/audit_citation_graph.py` 或新增 `scripts/evaluate_citation_graph_methods.py`：同一 demo 容器／展示子集上跑（a）既有向量檢索、（b）PostgreSQL SQL、（c）Neo4j Graph API／Cypher；記錄輸出、人工判定、耗時、失敗與版本
- [x] T039 [US5] 產生 `.run/citation-graph/evaluation/<run_id>/` 報告（JSON／CSV／Markdown）：逐題正確率、總正確率、p50／p95 延遲、資料／程式版本；若 Neo4j 無明顯優勢，明確記錄決策建議
- [x] T040 [HUMAN] [US5] 人工複核固定題目標準答案與比較結果，確認沒有不同語料範圍混比；將摘要納入 T031 驗收報告

**Checkpoint**: 能以實測回答「為什麼用 Neo4j」，不以架構偏好取代證據。

## Phase 8: Polish / 文件與需求頁（驗收通過後才做）

- [x] T041 更新 README／`documents/` 必要文件：兩個 Neo4j 容器啟動、環境變數、016 parser 前置、匯入命令（quality／demo-securities）、profile 隔離、Graph API、查詢頁、unresolved 報表與已知限制；同步更新 `.env.example` 與操作 runbook
- [x] T042 只有 T031 驗收與 T032 人工核准通過後，才更新需求頁 `src/judgment/web/static/assets/js/pages/requirements.js`：將 `Neo4j`、`Ontology 搜尋資料庫` 從「規劃中」改為已驗證並加入對應網站連結；若涉及前端變更執行 `uv run python scripts/build_frontend.py`
- [x] T043 執行完整驗證：`uv run pytest -q`、`uv run ruff check .`、必要的前端建置／`node --test`；確認正式 PostgreSQL、quality／demo 容器零測試資料、無密碼進入 repo、文件與程式一致

## Follow-up Gates（不在 015 實作）

- [ ] G001（後續 Agent spec 前）確認正式 runtime 與 P0 實測環境：P0 建議 Ollama `gemma3:27b` JSON protocol，但目前 README／正式環境以 llama-server 為主；不同則依 P0 合約重測後才核准 Agent spec（016 已保留給 citation parser 修正）
- [ ] G002（投履歷前）清理公開 repo 既有敏感資訊：admin email、內網 hostname 等；另開變更，不併入 015
- [ ] G003（015 驗收後）Power BI Analytics Mart、LLM LoRA 另案評估，不阻塞 015 驗收
- [ ] G004（面試展示需要時）若需要面試官線上操作圖譜查詢，另開具名唯讀 demo 規格處理 demo feature／route policy；015 v1 先用錄影／截圖與管理員操作

## Dependencies & Execution Order

- **前置**：`specs/016-citation-parser-fix` 必須先完成 parser 修正、以全文候選搜尋重抽 quality_sample_v1／demo_securities_v1 的 `citations`，且 T004 人工確認後才可進入 015 實作。
- Phase 1（T001–T004）→ Phase 2（T005–T011）→ US1（T012–T020）→ US2（T021–T026）與 US3（T027–T032）可部分並行，但人工審閱依賴 US1 投影與 manifest。
- US4（T033–T036）之 profile 隔離與測試 guard 應在 fixture 建置後、任何刪除測試前完成；T018 只能使用 T008 建立的測試環境。
- US5（T037–T040）在 demo 展示子集與 Graph API 完成後執行；T037 題目凍結需早於比較。
- T041–T043 最後執行；T042 嚴格依賴 T031／T032 通過。
- 不可將 `[HUMAN]` 任務（T004、T032、T040）由代理自動勾選。

## Parallel Execution Examples

- T001–T003 可並行做唯讀盤點、Neo4j 相容性與文件一致性檢查（T004 在後，且需 016 前置）。
- T006（ontology loader）與 T007（resolver）可並行實作，但 T009 測試依賴兩者。
- T024（前端頁面）與 T025（導覽／API 接線）可並行，T026 在後。
- T028 與 T029 人工原文抽查可分開進行；T030 測試刪除只能在測試資料庫／測試 Neo4j 進行。
- T037 題目契約可與 Graph API 平行準備，但比較腳本 T038 需等 demo 投影與 Graph API 就緒。

## Implementation Strategy

先完成 016 parser 修正與全文候選重抽，再完成 015 唯讀前檢與本體契約驗證；以測試資料庫建立 importer／resolver 與冪等／失效測試，接著完成品質抽樣（quality 容器）與證券交易法展示投影（demo 容器），再做 Graph API／UI。50 條精確率、30 篇召回率、unresolved 與固定題目比較是驗收閘門，不是可省略的展示附錄。驗收通過前不得更新需求頁，也不得開始 Agent／Power BI／LLM 微調。
