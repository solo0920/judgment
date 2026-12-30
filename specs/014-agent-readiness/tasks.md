---

description: "Task list for P0 Agent Readiness (v1.1)"
---

# Tasks: Agent 前置準備與工具呼叫實測（P0）

**Input**: Design documents from `/specs/014-agent-readiness/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Execution status legend**: `[x]` 已完成；`[ ]` 未完成。所有工作於 worktree `/Users/leesolomon/projects/judgment-p0`（分支 `p0/agent-tool-probe`，基線 `14dd857`）；原工作目錄與 `main` 不修改；不 push。

## Phase 1: Setup

- [x] T001 驗證並記錄環境快照到 `.run/p0-agent-probe/env.json`（Python/httpx/psutil 版本、llama-server 11436、Ollama 11434、x570 可達性與 chat 模型清單、loadavg、baseline commit）；不輸出任何 token 或 `.env` 內容
- [x] T002 確認 `.gitignore` 已忽略 `.env`、`.run/`；建立 `.run/p0-agent-probe/` 並確認沒有機密檔案進入版本控制

---

## Phase 2: User Story 1 - 驗證既有公開基線並建立隔離 worktree (Priority: P1) 🎯 MVP

**Goal**: 驗證已 push 的公開基線 `14dd857`（不重做）＋公開內容稽核＋worktree 隔離

- [x] T003 [US1] 驗證 `chore/pre-agent-baseline` HEAD = `14dd857005ab36a6c1820f9273dbc2a65a788dc2`、`main` = `af31e1e`、upstream 為 `origin/chore/pre-agent-baseline`；不重做、amend、reset 或 force-push 基線 commit
- [x] T004 [US1] 對 `af31e1e..14dd857` 新增行執行公開內容稽核（密鑰、Email、IP、內部主機名／路徑、資料檔），結果寫入 `.run/p0-agent-probe/public-audit.md`；記錄 main 既有 admin email／hostname 為後續清理建議，不改系統行為
- [x] T005 [US1] 驗證 worktree `/Users/leesolomon/projects/judgment-p0`（分支 `p0/agent-tool-probe`）基於 `14dd857` 且建立時乾淨；`git worktree add ../judgment-p0 -b p0/agent-tool-probe 14dd857`
- [x] T006 [US1] 記錄基線驗證（`.run/p0-agent-probe/baseline.md`）並確認原工作目錄沒有 P0 測試產物；原目錄維持 `chore/pre-agent-baseline` clean

---

## Phase 3: User Story 2 - 工具呼叫實測（Priority: P1）

**Goal**: 獨立腳本量測所有可達 chat 模型的原生 tool calling 與結構化 JSON fallback，含多輪、TTFT、GPU、schema 邊界與 follow-up 品質

- [x] T007 [US2] 依回饋修訂 `specs/014-agent-readiness/` 文件（spec/plan/research/data-model/quickstart/checklists/contracts/tasks）：基線已 push、TTFT、GPU、enum/邊界 schema、follow-up 四項判定、Pilot 30 不自動 seed、12 題含 2 題連續兩工具
- [x] T008 [US2] 更新 `contracts/probe-questions.json`（12 題：8 單工具、2 no-tool、2 連續兩工具含預期順序）與 `contracts/probe-tools.json`（enum 參數、key_tokens、可接續 `cited_articles` 假回傳）與 `probe-result.schema.json`（turns/TTFT/resource/outcome v1.1）
- [x] T009 [US2] 新增獨立腳本 `scripts/agent_tool_probe.py` CLI、端點／chat 模型探索與過濾、`.run` 輸出布局；不修改既有應用程式碼或設定
- [x] T010 [US2] 實作 streaming SSE 請求與 TTFT 量測（含非串流回退）、原始事件保存、native 模式工具迴圈（單輪多 calls、跨輪接續、最多 5 次）與 JSON Schema 遞迴驗證（required/type/enum/additionalProperties/空值/非物件/缺必填/未知工具）
- [x] T011 [US2] 實作結構化 JSON 模式（code fence、`"null"`/`"none"` 正規化、多輪假結果回饋）與 outcome 分類（序列比對、missing/unexpected、schema error kinds、max_tool_calls）
- [x] T012 [US2] 實作 follow-up 品質判定（consumed／nonempty／referenced／possible_fabrication 與 identifiers）、GPU（`nvidia-smi`／Apple `ioreg`）＋RSS＋loadavg 背景取樣、`summary.json`／`comparison.md`／`comparison.csv` 產出
- [x] T013 [US2] 實作／執行 `--self-test`（schema 邊界、JSON 解析、SSE chunk 累積與多工具呼叫、outcome 分類）；`ruff check` 通過
- [x] T014 [US2] 執行 smoke（`llama-server:gemma3:4b` + `ollama:granite4:small-h`、`--repeats 1`、兩模式、12 題、上限 5 次工具呼叫）到 `.run/p0-agent-probe/smoke`；檢查腳本判定與原始輸出正確
- [x] T015 [US2] 執行完整矩陣（所有可達 chat 模型 × `native`/`json` × 12 題 × 3 次）到 `.run/p0-agent-probe/run-<UTC>`；確認每模型／模式／題目／重複皆有結果或明確 error
- [x] T016 [US2] 從完整矩陣與 smoke 整理至少 3 筆失敗原始回應摘錄（含 Ollama `gemma3:4b` 若不支援原生 tools 的原始錯誤）到 `.run/p0-agent-probe/run-<UTC>/failure-samples.md`

---

## Phase 4: User Story 3 - Pilot 30 Baseline (Priority: P2)

**Goal**: 以現有 benchmark API 完成一次 Pilot 30 baseline，不自動 seed 題庫

- [x] T017 [US3] 以 `.env` 的 `JUDGMENT_ADMIN_TOKEN`（僅程序記憶體，不輸出）查詢 `GET /api/benchmark/suites`：確認 `Pilot 30` 存在（id=1、version=2、30 items、frozen），保存 `.run/p0-agent-probe/pilot30/suites.json`；不執行 seed
- [x] T018 [US3] 原始 Pilot 30 因 6 題 `changes_requested` 被 API 422 拒絕後，以 24 accepted 題建立衍生 suite（id=6, `Pilot 30 accepted subset (24) - P0 baseline`）並凍結；原 suite 未改、未 seed；live API 因 LLM_URL x570 不可達與 capability probe 只讀 primary 而 422，改以既有 `BenchmarkManager` 獨立程序、僅記憶體替換 fallback 端點執行 run `5f0aa290aea745abaa75be0ceb42566d`（status success, 24/24）至完成；保存完整 `run.json` 與 `summary.json`；記錄這是新增一筆 benchmark run
- [x] T019 [US3] 撰寫 `.run/p0-agent-probe/pilot30/summary.md`：run id、suite/config/index 版本、normalized config、models、metrics、可重現指令（不含 token）、Pilot 30 題目範圍註記（證券交易法與其他法律需分開計分）；若 suite 缺失則改為停止回報證明（本次已確認存在）

---

## Phase 5: User Story 4 - Holdout 治理與狀態 (Priority: P3)

**Goal**: repo 外 holdout 流程與 metadata 狀態，實作代理不接触正式題目

- [x] T020 [US4] 撰寫 `.run/p0-agent-probe/holdout-owner-checklist.md`：≥20 題（目標 24）、3–4 題圖譜題、證券交易法子集、答案由原始判決／PostgreSQL 人工核對（不得由圖譜產生）、存放 repo 外、凍結 hash、只用 Pilot 30 調校；不建立題目內容
- [x] T021 [US4] 撰寫 `.run/p0-agent-probe/holdout-status.json`：`status=pending_owner_authoring`、total=0、has_graph=false、external_location=`~/judgment-holdout/v1/`；只含 metadata；確認 repo/log 無正式 holdout 題目與答案
- [x] T022 [US4] 在報告記錄 holdout 狀態、圖譜題要求、同一語料子集與 P3 前必須完成提醒；確認不觸及 holdout 內容

---

## Phase 6: User Story 5 - 比較報告與決策閘門 (Priority: P4)

**Goal**: 產出報告與 Pending review 決策，停在閘門前

- [x] T023 [US5] 撰寫 `specs/014-agent-readiness/report.md`：比較表（全部絕對次數）、smoke 與完整矩陣、方法／端點／模型、TTFT（第一輪／後續、cold／warm）、GPU／RSS、失敗原始回應摘錄、Pilot 30 baseline 摘要、holdout 狀態、公開稽核摘要、限制與可重跑指令
- [x] T024 [US5] 撰寫 `specs/014-agent-readiness/decision.md`：狀態 `Pending review`；依實際數據提出 P1 建議路徑與 fallback；若模型皆不穩定，提出替代方案與待決事項；每個結論附比較表數字與原始檔路徑
- [x] T025 [US5] 合規檢查：`git -C ../judgment-p0 status --short`、`git -C ../judgment-p0 diff 14dd857 --stat` 只包含新增探測腳本、feature 文件與（如需要）README 對齊；`git diff 14dd857 -- src/judgment .env docker-compose.yml frontend .specify` 無變更；無 token／holdout 內容；不 push
- [x] T026 [US5] 把比較表、失敗原始回應摘錄與決策建議留在報告／回報；停止等待維護者核准；未核准前不建立 P1 feature、不改 `src/judgment/`、不改模型設定

---

## Dependencies & Execution Order

- T001–T006（Setup + US1）→ T007–T016（US2）→ T017–T019（US3）→ T020–T022（US4）→ T023–T026（US5）。
- US2 的 smoke（T014）必須先於完整矩陣（T015）；完整矩陣必須在 Pilot 30 baseline 之前或避免與 benchmark 同時執行（避免模型／GPU 資源互相干擾量測）。
- US4 checklist／metadata 可與 US2 並行。
- US5 報告依賴 T014、T015、T018、T021 的實際結果。

## Implementation Strategy

先確認基線與公開稽核（US1），再以 self-test + smoke 驗證腳本，確認無誤後跑完整矩陣，接著跑 Pilot 30 baseline，最後彙整報告與決策。全部在 worktree 的 `p0/agent-tool-probe`，不 push；最終停在人工決策閘門。
