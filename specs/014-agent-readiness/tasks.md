---

description: "Task list for P0 Agent Readiness"
---

# Tasks: Agent 前置準備與工具呼叫實測（P0）

**Input**: Design documents from `/specs/014-agent-readiness/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: 本 feature 不改既有應用程式碼；不新增 pytest 測試。探測腳本以內建 `--self-test` 驗證解析與判定邏輯，成果以原始輸出與比較表驗收。

**Organization**: 依 spec.md 的 User Stories（US1–US5）分階段；US1 基線為後續所有工作的前置。

## Format: `[ID] [P?] [Story] Description`

- **[P]**: 可並行（不同檔案、無相依）
- **[Story]**: 對應 spec.md User Story
- 所有任務含明確檔案路徑

## Path Conventions

- 單一 Python 專案：repo 根目錄、`scripts/`、`specs/014-agent-readiness/`
- 後續實測在 worktree `../judgment-p0`（分支 `p0/agent-tool-probe`）
- 執行輸出在 `.run/p0-agent-probe/`（gitignored）
- Holdout 正式內容在 repo 外（`~/judgment-holdout/`），不在任務中建立或讀取

---

## Phase 1: Setup

**Purpose**: 確認環境與輸出位置（不改任何既有程式或設定）

- [ ] T001 確認環境：`git branch --show-current`、`git log -1 --oneline`、`.venv/bin/python -V`、`uv run python -c "import httpx, psutil; print('ok')"`；確認目前服務端點（llama-server `127.0.0.1:11436`、Ollama `127.0.0.1:11434`、x570 可達性）並把唯讀快照寫入 `.run/p0-agent-probe/env.json`（不包含任何 token 或 `.env` 內容）
- [ ] T002 確認 `.gitignore` 已忽略 `.env` 與 `.run/`，建立 `.run/p0-agent-probe/` 目錄；確認 repo 內沒有準備提交的機密檔案

---

## Phase 2: User Story 1 - 固化目前工作版本為可審核的測試基線 (Priority: P1) 🎯 MVP

**Goal**: 產生不上遠端、不含機密的基線 commit，並建立隔離 worktree

**Independent Test**: 基線分支存在且未 push；commit 不含 `.env`／`.run/`／大型資料；`../judgment-p0` worktree 可建立且基於該 commit；原工作目錄未被測試產物污染

### Implementation for User Story 1

- [ ] T003 [US1] 審核 tracked 修改（`git diff --stat`、`git diff`）與所有 untracked 檔案（`git status --porcelain | grep '^??'`）；列出要提交與排除的清單，排除 `.env`、`.run/`、模型檔、日誌、大型資料、憑證與不想要的實驗檔
- [ ] T004 [US1] 建立分支 `git switch -c chore/pre-agent-baseline`，以明確檔案清單 `git add <確認過的檔案...>` 暫存；執行 `git diff --cached --check` 與機密字串掃描（staged diff 不含 token／密碼／API key），確認通過
- [ ] T005 [US1] 提交基線 `git commit -m "chore: baseline before agent work"`（**不執行 push**）；把 commit hash、分支、檔案統計、排除清單與掃描結果記錄到 `.run/p0-agent-probe/baseline.md`
- [ ] T006 [US1] 建立 worktree `git worktree add ../judgment-p0 -b p0/agent-tool-probe <baseline-commit-hash>`；確認 `git -C ../judgment-p0 status` 乾淨且 `git -C ../judgment-p0 log -1 --oneline` 等於基線 commit；後續 T007 起全部在 `../judgment-p0` 執行

**Checkpoint**: 基線固定、原工作目錄不再被修改；可開始工具探測

---

## Phase 3: User Story 2 - 量測各模型的原生工具呼叫與結構化 JSON 替代方案 (Priority: P1)

**Goal**: 獨立探測腳本量測所有可達 chat 模型，產出原始 JSON、比較表與失敗樣本

**Independent Test**: 執行 `uv run python scripts/agent_tool_probe.py` 後，`raw/` 有所有模型 × 模式 × 10 題 × 3 次的結果（或明確錯誤）；產生 `summary.json`、`comparison.md`、`comparison.csv`

### Implementation for User Story 2

- [ ] T007 [US2] 在 `../judgment-p0/specs/014-agent-readiness/contracts/` 核對 `probe-questions.json`（10 題、2 題 no-tool）、`probe-tools.json`（3 個工具 schema 與 fake_result）與 `probe-result.schema.json` 可被 `json.load` 解析且欄位符合 data-model.md
- [ ] T008 [US2] 在 `../judgment-p0/scripts/agent_tool_probe.py` 實作 CLI 骨架：`--output-dir`、`--repeats`（預設 3）、`--modes`（預設 `native,json`）、`--timeout`（預設 120）、`--models`、`--self-test`；實作端點探索（llama-server 11436、Ollama 11434、x570 11436 快速逾時）、chat 模型過濾（排除 embed／rerank）與不可達標記
- [ ] T009 [US2] 在 `scripts/agent_tool_probe.py` 實作 native 模式：送 `/v1/chat/completions` 帶 `tools`、`tool_choice="auto"`、`temperature=0`；解析 `tool_calls`、驗證工具名稱與 JSON Schema（required／type／additionalProperties）、以 `role="tool"` 附加假結果與 `tool_call_id` 做第二輪取得最終回答；完整保存兩輪原始回應、狀態碼、耗時與錯誤
- [ ] T010 [US2] 在 `scripts/agent_tool_probe.py` 實作結構化 JSON 模式：不送 `tools`，system prompt 要求輸出 `{"tool": name|null, "arguments": {...}}`；容許 code fence 解析、驗證 schema、第二輪提供假結果要求回答；記錄與 native 模式相同欄位
- [ ] T011 [US2] 在 `scripts/agent_tool_probe.py` 實作彙總輸出：每請求原始 JSON 存 `raw/<model>/<mode>/<question-id>-r<N>.json`（符合 `contracts/probe-result.schema.json`）；產生 `summary.json`、`comparison.md`、`comparison.csv`，內容含每模型×模式絕對次數（分子/分母）、誤呼叫次數、重複一致性、p50/p95 延遲、Token 用量、錯誤分類與代表錯誤訊息、資源資訊（load average／可取得之程序 RSS）
- [ ] T012 [US2] 在 `scripts/agent_tool_probe.py` 加入 `--self-test`：以內建假資料驗證合法 tool call、錯誤工具名、參數 schema 失敗、無工具題誤呼叫、JSON 解析失敗與逾時分類；執行 `uv run python scripts/agent_tool_probe.py --self-test` 通過
- [ ] T013 [US2] 執行小規模 smoke（單一模型 `127.0.0.1:11436:gemma3:4b`、`--repeats 1`、兩模式）到 `.run/p0-agent-probe/smoke`，確認輸出路徑與 schema 正確後，再執行完整矩陣（所有可達 chat 模型 × 2 模式 × 10 題 × 3 次）到 `.run/p0-agent-probe/run-<UTC>/`；確認每個模型／模式／題目／重複都有結果或明確 error
- [ ] T014 [US2] 從完整矩陣輸出整理失敗樣本：至少 3 筆失敗原始回應摘錄（若無失敗則附成功樣本與說明），特別保存 Ollama `gemma3:4b` 若不支援原生 tools 的完整錯誤訊息，寫入 `.run/p0-agent-probe/run-<UTC>/failure-samples.md`

**Checkpoint**: 比較表與原始輸出可用於決策；不改既有程式／設定

---

## Phase 4: User Story 3 - 建立可重現的 Pilot 30 Baseline (Priority: P2)

**Goal**: 以現有 benchmark 流程完成 Pilot 30 baseline 並記錄版本與指標

**Independent Test**: 可由報告查到 run id、suite／config／index 版本、模型與指標，並有可重現指令

### Implementation for User Story 3

- [ ] T015 [US3] 讀取 `.env` 的 `JUDGMENT_ADMIN_TOKEN` 至程序記憶體（不列印、不寫檔），呼叫 `GET /api/benchmark/suites` 找 `Pilot 30` suite；記錄 id／version／item 數到 `.run/p0-agent-probe/pilot30/suite.json`；若不存在才執行 `uv run python scripts/seed_question_bank.py`（既有流程）並再查詢
- [ ] T016 [US3] 呼叫 `POST /api/benchmark/runs` 啟動 P0 baseline（config：`embedding_model=bge-m3`、`llm_model=gemma3:4b`、`top_k=4`、`score_threshold=0.35`、`enable_law_retrieval=true`、`judge_enabled=true`、`repeats=1`、`actor=p0-baseline`）；輪詢 `GET /api/benchmark/runs/{run_id}?include_cases=true` 至完成，把完整回應存 `.run/p0-agent-probe/pilot30/run.json` 並摘要 run_id、suite_version、config_hash、normalized config、index version、模型與 metrics 到 `.run/p0-agent-probe/pilot30/summary.json`；確認未更動模型設定
- [ ] T017 [US3] 在 `.run/p0-agent-probe/pilot30/summary.md` 記錄可重現指令（不含 token）與 Pilot 30 題目範圍註記：後續 P2／P3 與證券交易法圖譜比較時，需把證券交易法題目與其他法律題目分開計分

**Checkpoint**: Pilot 30 baseline 完成可重現；holdout 未被使用

---

## Phase 5: User Story 4 - 定義 Holdout 題庫治理與狀態 (Priority: P3)

**Goal**: 建立 repo 外 holdout 流程與 metadata 狀態，不讓實作代理接觸正式題目

**Independent Test**: `.run/p0-agent-probe/holdout-status.json` 存在且只含 metadata；repo 與 log 中找不到任何正式 holdout 題目或答案；報告說明目前狀態

### Implementation for User Story 4

- [ ] T018 [US4] 在 `../judgment-p0/.run/p0-agent-probe/` 建立 holdout 作者檢查清單（不建立題目內容）：依 `specs/013-quality-holdout/authoring-plan.md` 類別配額、至少 20 題（目標 24 題）、3–4 題圖譜題型、證券交易法子集、標準答案由原始判決／PostgreSQL 查詢並人工核對（不得由圖譜產生）、存放 repo 外（建議 `~/judgment-holdout/v1/`）、凍結版本與內容 hash；檔名 `holdout-owner-checklist.md`
- [ ] T019 [US4] 建立 `.run/p0-agent-probe/holdout-status.json`（欄位依 `data-model.md` §7）：維護者尚未提供確認時填 `status="pending_owner_authoring"`、`total_questions=0`、`graph_question_count=0`、`external_location="~/judgment-holdout/v1/"`；若維護者已提供 metadata，只記錄數量／hash／位置，不記錄題目與答案內容；檢查 `git status` 與輸出檔案確認 repo 內沒有正式 holdout 內容
- [ ] T020 [US4] 在報告草稿記錄 holdout 狀態、是否含圖譜題（metadata）、P3 前必須完成的提醒，以及規則：模型／Prompt 調校只用 Pilot 30，holdout 留最終評估；子集限證券交易法、Pilot 30 範圍外法律分開計分

**Checkpoint**: Holdout 治理與狀態就緒；無內容外洩

---

## Phase 6: User Story 5 - 產出技術選型決策紀錄 (Priority: P4)

**Goal**: 完成比較報告與 Pending review 的決策紀錄，停在閘門前

**Independent Test**: `specs/014-agent-readiness/report.md` 與 `decision.md` 存在；內容所有數字可對應原始輸出與指令；未進入 P1

### Implementation for User Story 5

- [ ] T021 [US5] 撰寫 `../judgment-p0/specs/014-agent-readiness/report.md`：模型×模式比較表（全部用絕對次數／總數）、方法與環境（模型清單、端點可達性）、原始輸出目錄與可重跑指令、失敗樣本摘錄（至少 3 筆或說明）、基線 commit 摘要、Pilot 30 baseline 摘要、holdout 狀態與限制、延遲／資源／Token 結果
- [ ] T022 [US5] 撰寫 `../judgment-p0/specs/014-agent-readiness/decision.md`：狀態 `Pending review`；依實際結果提出 P1 建議路徑（原生 tool calling／結構化 JSON／換模型／雙路徑）與 fallback；若所有模型皆不穩定，明確建議替代方案與待決事項；每個結論附比較表數字與原始檔路徑
- [ ] T023 [US5] 執行合規檢查：`git -C ../judgment-p0 status --short`、`git -C ../judgment-p0 diff <baseline-commit> --stat` 只應有新增探測腳本與 feature 文件；`git -C ../judgment-p0 diff <baseline-commit> -- src/judgment .env docker-compose.yml frontend .specify` 應無變更；檢查 `report.md`／`decision.md` 不含 token、密碼或 holdout 內容；不 push
- [ ] T024 [US5] 把比較表與失敗原始回應摘錄回報給維護者並停止；等待維護者核准 `decision.md` 後，才建立下一個 Spec Kit feature（P1，下一個可用編號）並更新 `.specify/feature.json`；未經核准不得新增／修改 `src/judgment/` 或模型設定

**Checkpoint**: P0 完成，決策閘門待人工核准

---

## Dependencies & Execution Order

- T001–T002（Setup）→ T003–T006（US1）→ 其餘所有任務。
- US2（T007–T014）與 US3（T015–T017）在 US1 後可並行；但實測與 baseline 輸出共用 `.run/p0-agent-probe/`，建議先完成 US2 smoke 確認環境。
- US4（T018–T020）可與 US2／US3 並行；不要讀取正式 holdout 內容。
- US5（T021–T024）依賴 US2、US3、US4 輸出完成。

## Parallel Execution Examples

- US2 的 T008–T012 都在同一支 `scripts/agent_tool_probe.py`，依序實作；不可與修改同一檔案並行。
- US3 的 benchmark run 在背景等待時，可同步進行 US4 的 checklist／metadata。
- US2 完整矩陣（T013）與 US3 baseline（T016）都使用本機模型服務，建議避免同時大量佔用 GPU／CPU，以免延遲數據互相干擾（若同時進行需在報告註明）。

## Implementation Strategy

MVP 先完成 US1（基線）→ US2（工具呼叫實測）→ US5（報告與決策閘門）；US3（Pilot 30 baseline）與 US4（holdout metadata）併入同一 P0 報告。全部在 worktree 的 `p0/agent-tool-probe` 分支，不 push；等維護者審核比較表後再決定 P1。
