# Implementation Plan: Agent 前置準備與工具呼叫實測（P0）

**Branch**: `014-agent-readiness` | **Date**: 2026-12-27 | **Spec**: [specs/014-agent-readiness/spec.md](./spec.md)

**Input**: Feature specification from `/specs/014-agent-readiness/spec.md`

## Summary

在**不修改既有應用程式碼與模型設定**的前提下完成五件事：把目前工作目錄（含未 commit 變更）固化為獨立分支的基線 commit（不 push）；以基於該 commit 的 worktree 執行獨立工具呼叫探測腳本，量測所有可達 chat 模型的原生 tool calling 與結構化 JSON fallback；跑一次 Pilot 30 baseline；定義 repo 外的 holdout 治理與狀態；產出比較表與 P1 技術選型建議，交由維護者決定是否進入 P1。

### Git 處理評估結論

| 方案 | 優點 | 問題 |
|---|---|---|
| 直接以 `af31e1e` 開乾淨 worktree（ChatGPT 建議） | 不動目前工作目錄 | **測到舊版 `rag.py`（5,673 行 vs 目前 5,731 行）與缺少本機新功能**，baseline 不對應實際運作版本；目前工作目錄有 75 個 tracked 修改與 33 個 untracked 檔案（含 `llm_health.py`、`judgmentctl`、`menubar/` 等新元件） |
| 直接 commit／push 到 `main`（風險高） | 簡單 | 公開 repo，未審核變更會進正式歷史；不應 push |
| **採用：新分支 commit（不 push）＋由該 commit 開 worktree 實測** | 保留目前實際版本為基線、`main` 不受污染、可審核、可重現；worktree 隔離測試產物 | 提交前需逐一審核 tracked diff 與 untracked 檔案 |

**決定**：以目前工作目錄建立 `chore/pre-agent-baseline` 分支並選擇性 commit（`chore: baseline before agent work`），**不 push**；再由該 commit 建立 `../judgment-p0` worktree（分支 `p0/agent-tool-probe`）執行 P0 實測與新增檔案。原工作目錄不再被測試產物修改。

## Technical Context

**Language/Version**: Python 3.12（`.python-version`、`.venv/`、`uv`）

**Primary Dependencies**: `httpx`（既有依賴，用於 HTTP 請求）；`psutil`（既有依賴，可選用於本機程序資源取樣）；標準庫 `argparse`、`json`、`time`、`datetime`、`pathlib`。**不新增依賴**。

**Storage**: 無新增資料表。原始回應與摘要寫入 `.run/p0-agent-probe/<UTC timestamp>/`（已由 `.gitignore` 忽略）；最終比較表與決策文件寫入 `specs/014-agent-readiness/`。Pilot 30 baseline 透過既有 `BenchmarkManager`／API 建立正式 benchmark run（既有資料表）。

**Testing**: 探測腳本提供 `--self-test` 以內建假回應驗證解析／schema 判定邏輯；執行時對每個模型模式產生 JSON 原始輸出與 summary。不新增／修改既有 pytest 測試（既有應用程式未改動）。

**Target Platform**: macOS 本機（開發機）；本機服務 `127.0.0.1:11436` llama-server、`127.0.0.1:11434` Ollama，選配探測 `x570:11436`。

**Project Type**: 單一 Python 專案（FastAPI 後端 + SPA 前端）；本 feature 只新增獨立 CLI 腳本與規格文件。

**Performance Goals**: 探測以完整矩陣為準（10 題 × 至少 3 次 × 2 模式 × 可達 chat 模型），可設定每請求逾時（預設 120 秒）與模型篩選；報表記錄 p50／p95 延遲、Token 用量與逾時次數。

**Constraints**: 不修改既有應用程式碼、`.env`、模型設定、Docker Compose、前端；不 push；不呼叫外部付費 API；原始輸出不得含密碼／token（不輸出 `.env` 內容）；holdout 題目與答案不得進入 repo 或 log。

**Scale/Scope**: 10 固定探測題、3 個假工具、2 種模式、預估 5 個本機 chat 模型（llama-server `gemma3:4b`；Ollama `gemma3:4b`、`gemma3:27b`、`granite4:small-h`、`command-r:latest`、`phonon:latest`，實際以探測時清單為準）；Pilot 30 一輪 baseline。

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **I. 可追溯與不虛構**：PASS — 探測工具回傳值明確標示為假資料；比較表只引用實際原始回應；無證據時明確記錄失敗；決策報告不宣稱未量測的能力。
- **II. 原始資料不可變，衍生資料版本化**：PASS — 不修改原始判決／法規；保留原始回應 JSON；Pilot 30 run 走既有版本化 benchmark；baseline commit 固定版本。
- **III. 明確降級，不偽裝可用**：PASS — 模型／端點不可達、逾時、tool calling 不支援都明確記錄狀態；不以單次成功判定可用。
- **IV. 查詢唯讀，管理操作顯式**：PASS — 探測工具為假回傳，不碰正式資料；Pilot 30 baseline 透過既有明確的 benchmark API；不執行寫入 workflow。
- **V. 可驗證的變更**：PASS — 文件提供可重跑指令、原始輸出位置與判定規則；P0 不改應用程式，無須重建前端；新腳本以 `--self-test` 驗證。
- 文件位置：使用者報告與決策摘要放 `specs/014-agent-readiness/`（feature artifacts），正式長期報告依憲章可放 `documents/agent/`；不新增 `docs/`。
- 不提交 `.env`、`.run/`、資料檔、日誌或大型資料：PASS — 提交前掃描，`.run/` 已在 `.gitignore`。

## Project Structure

### Documentation (this feature)

```text
specs/014-agent-readiness/
├── spec.md                  # 已建立（需求規格）
├── checklists/
│   └── requirements.md      # 已建立（規格品質檢核）
├── plan.md                  # 本檔（技術計畫）
├── research.md              # 決策與研究筆記（含路由與模型現況）
├── data-model.md            # 探測結果與比較表結構
├── quickstart.md            # 可重現操作指令
├── contracts/
│   ├── probe-questions.json # 10 題固定探測題
│   ├── probe-tools.json     # 3 個工具 Schema 與假回傳
│   └── probe-result.schema.json # 原始結果 JSON 結構
└── tasks.md                 # 任務清單（由 /speckit.tasks 產生風格）
```

### Source Code (repository root)

```text
scripts/
└── agent_tool_probe.py      # 新增獨立探測腳本（唯一新增程式檔）

# 執行時產物（gitignored，不提交）
.run/p0-agent-probe/<UTC timestamp>/
├── baseline.md              # 基線 commit、範圍與排除清單紀錄
├── raw/<model>/<mode>/<question-id>-r<N>.json
├── summary.json
├── comparison.md
└── comparison.csv

# repo 外（維護者自行建立，實作代理不得讀取內容）
~/judgment-holdout/          # 建議位置；實際位置由維護者決定
└── v1/ ...                  # 題目與標準答案，版本化保存
```

**Structure Decision**: 單一專案結構；P0 唯一新增程式為 `scripts/agent_tool_probe.py`，不觸碰 `src/judgment/`、`frontend/`、`.env`、`docker-compose.yml`。未來 P1 才會新增 `src/judgment/agent/` 模組（不在本 feature）。

## P0 執行設計

### 1. 基線固化（US1）

1. `git status --short` 與 `git diff` 逐一審核；`git status --porcelain | grep '^??'` 逐一檢視 33 個 untracked 檔案。
2. 排除：`.env`（已在 `.gitignore`）、`.run/`、`data/laws/`、`data/judgments/`、模型檔、日誌、個人設定；確認沒有 token／密碼字串（掃描 staged diff）。
3. `git switch -c chore/pre-agent-baseline`；以明確檔案清單 `git add <files>`（不用 `git add -A`）；`git diff --cached --check`；`git commit -m "chore: baseline before agent work"`；`git log -1 --stat` 留存摘要；**不 push**。
4. 由該 commit 建 worktree：`git worktree add ../judgment-p0 -b p0/agent-tool-probe`（後續 P0 檔案與輸出都在此 worktree，除非使用者另指定）。
5. `.run/p0-agent-probe/baseline.md` 記錄 commit hash、日期、納入／排除清單與 `git status` 結果；必要時在本機建立 tag（不 push）。

### 2. 探測腳本（US2）

- 檔案：`scripts/agent_tool_probe.py`；執行：`uv run python scripts/agent_tool_probe.py`。
- CLI 參數（建議）：
  - `--output-dir`（預設 `.run/p0-agent-probe/<UTC timestamp>`）
  - `--repeats`（預設 3，最低 1）
  - `--modes native,json`（預設兩者）
  - `--timeout`（單一 HTTP 請求秒數，預設 120）
  - `--models`（可選；未指定時自動探索）
  - `--self-test`（不呼叫網路，驗證解析與 schema 判定）
- 端點探索：
  - llama-server：`GET http://127.0.0.1:11436/v1/models`（逾時 2 秒）
  - Ollama：`GET http://127.0.0.1:11434/v1/models`（逾時 2 秒）；chat 候選排除 embedding／rerank（`bge-*`、reranker）或依已知 chat 模型清單
  - x570：`GET http://x570:11436/v1/models`（逾時 2 秒；不可達則記錄 skipped）
- 工具定義與固定回傳放 `contracts/probe-tools.json`；問題放 `contracts/probe-questions.json`（10 題：8 題預期呼叫工具、2 題不應呼叫）。
- 原生模式：`POST /v1/chat/completions`，帶 `tools`（function schemas）、`tool_choice: "auto"`、`temperature: 0`、`stream: false`；解析 `choices[0].message.tool_calls`。合法 tool call → 驗證名稱與參數 schema → 以 `role: "tool"` 附加假結果與 `tool_call_id` → 第二次請求取得最終回答；記錄耗時與結果。
- 結構化 JSON 模式：不送 `tools`；system prompt 要求只輸出 JSON `{"tool": "<name>"|null, "arguments": {...}}`；解析（容許 code fence）→ 驗證 schema → 以第二輪訊息附上假結果要求回答。
- 每次請求：記錄開始／結束時間、elapsed_ms、HTTP status、原始回應 json（完整，但請求內容不含任何密碼）、錯誤訊息（如「model does not support tools」）。
- 資源取樣：探測開始／結束記錄主機 load average；若以 `psutil` 可識別對應 port 的監聽程序，記錄其 RSS 起始／結束值；回應若有 `usage` 欄位則記錄 prompt／completion tokens。
- 逾時與例外：每請求逾時即記錄 `timeout`，不中斷其他模型／題目。
- 指標（每個模型 × 模式）：
  - `expected_tool_runs = 8 題 × repeats`；`valid_tool_call`（有合法 tool_calls）／`tool_name_correct`／`args_schema_valid`／`followup_answer_ok`
  - `no_tool_runs = 2 題 × repeats`；`false_tool_call` 次數
  - `repeat_consistency`：每題 3 次結果是否一致（列出一致題數／總題數）
  - p50／p95 延遲（第一輪、第二輪分開或合併標示）
  - 錯誤分類計數與樣本訊息
- 輸出：`raw/` 每請求一檔 JSON；`summary.json` 完整結構化資料；`comparison.md` 表格；`comparison.csv`。

### 3. Pilot 30 baseline（US3）

- 讀取 `.env` 的 `JUDGMENT_ADMIN_TOKEN` 僅在記憶體中使用，不列印、不寫入檔案；或由既有 UI 啟動。
- 確認 suite：`GET /api/benchmark/suites` 尋找 name `Pilot 30`（若無先 `uv run python scripts/seed_question_bank.py`，既有流程）。
- `POST /api/benchmark/runs`：`{"suite_id": <Pilot 30 id>, "config": {"label": "P0 baseline <UTC date>", "embedding_model": "bge-m3", "llm_model": "gemma3:4b", "top_k": 4, "score_threshold": 0.35, "enable_law_retrieval": true, "judge_enabled": true, "repeats": 1}, "actor": "p0-baseline"}`；以回應實際 normalized config 為準（judge 可能自動停用）。
- 輪詢 `GET /api/benchmark/runs/{run_id}?include_cases=true` 至完成；保存摘要（run_id、suite_version、config_hash、index version、model、metrics）。
- 寫入 `.run/p0-agent-probe/baseline/pilot30-run.json`；並在 `specs/014-agent-readiness/baseline-report.md` 摘要（不含敏感資料）。

### 4. Holdout 治理（US4）

- 本實作代理只建立狀態檔 `.run/p0-agent-probe/holdout-status.json`（欄位：status、count、has_graph_questions、graph_question_count、version_hash、external_location、confirmed_by、confirmed_at），內容由維護者提供確認。
- 提供維護者 check list（不顯示任何既有 holdout 答案）：24 題目標（至少 20）、至少 3–4 題圖譜題、題目與答案存 repo 外、標準答案由原始判決／PostgreSQL 人工核對、版本 hash 凍結、不得由 LLM 生成未核對內容。
- 若維護者尚未完成，狀態為 `pending_owner_authoring`；不阻塞 P0 工具實測，但在報告明確列出，且提醒 P3 最終評估前必須完成。
- 圖譜題型示例（僅題型，不是正式題目）： 「哪些判決同時引用證券交易法第 A 條與第 B 條？」；子集限證券交易法；答案不得用 Neo4j 圖譜結果產生。

### 5. 報告與決策閘門（US5）

- 產生 `specs/014-agent-readiness/report.md`，包含：
  - 模型比較表（每個模型 × 模式，全部用絕對次數）
  - 至少 3 筆失敗原始回應摘錄（或若無失敗，附成功樣本與說明）
  - 原始輸出目錄與可重跑指令
  - 基線 commit、Pilot 30 run 摘要、holdout 狀態
  - 技術選型建議（原生 tool calling／結構化 JSON／換模型／雙路徑），以及限制與待決事項
- `specs/014-agent-readiness/decision.md`：最終經維護者確認的決策紀錄（先留 `Pending review`）。
- **閘門**：未經維護者確認，不建立 P1 Spec Kit feature、不新增／修改 `src/judgment/`、不改模型設定。

## 後續 Demo 路線圖（不在本 feature 範圍）

本 feature 只涵蓋 P0；完成後依序各自建立 Spec Kit feature（編號依當時下一個可用號）：

| 階段 | 後續 feature 方向 | 主要交付 | 前置條件 |
|---|---|---|---|
| P1 | Legal Research Agent MVP | `src/judgment/agent/`（tools／loop／schemas）、重用現有法規／判決／引用驗證函式、最多 5 次工具呼叫＋整體逾時、SSE 步驟到既有 Flow、拒答、開關切換、最小 run/step/tool_call 資料表 | P0 決策：模型／tool calling 路徑 |
| P2 | 法規知識圖譜（Neo4j） | 證券交易法子集、`Law`/`Article`/`Judgment`/`Court`、`HAS_ARTICLE`／`CITES`／`DECIDED_BY`、冪等 MERGE、唯讀圖譜工具；`CITES` 不稱違反 | P1 可用 |
| P3 | Agent 評測 | 凍結 holdout（含圖譜題）上比較 RAG／Agent／Agent＋圖譜；引用正確率、拒答、成本、延遲、Agent 價值判斷；如實呈現無改善 | P1/P2、holdout 完成 |
| P4 | 公開 Demo | 證券交易法子集部署、demo mode 限流與費用上限、`ragdemo.win`、另一裝置驗證、操作影片 | P3 |
| P5a | Power BI（優先於 LoRA） | 資料品質／檢索與評測／Agent 評測三頁報表 | P3 資料 |
| P5b | LoRA／QLoRA（有時間） | 固定 holdout before/after、版本追溯；不把法規知識訓練進權重 | P3/P5a |

## Complexity Tracking

無 Constitution Check 違規；不新增資料表、框架或基礎設施。P0 唯一新增程式為獨立探測腳本。
