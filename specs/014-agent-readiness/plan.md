# Implementation Plan: Agent 前置準備與工具呼叫實測（P0）

**Branch**: `014-agent-readiness`（實作分支 `p0/agent-tool-probe`） | **Date**: 2026-12-27 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/014-agent-readiness/spec.md`

## Summary

在**不修改既有應用程式碼與模型設定**的前提下完成：驗證已 push 的公開基線 `14dd857` 與公開內容稽核；在基於該 commit 的 worktree 執行獨立工具呼叫探測腳本；以 12 個固定問題（含 2 題 no-tool、2 題連續兩工具）、最多 5 次工具呼叫、12 題 × 至少 3 次 × 原生 tool calling／結構化 JSON、串流 TTFT 與 GPU 資源量測所有可達 chat 模型；先跑 2 模型、重複 1 次的 smoke 驗證腳本，再跑完整矩陣；執行一次 Pilot 30 baseline（不再自動 seed）；定義 repo 外 holdout 治理與狀態；產出比較表與 P1 選型決策，停在人工核准閘門。

### Git 現況與決策

| 項目 | 狀態 |
|---|---|
| 基線分支 | `chore/pre-agent-baseline`，已 push 至 `origin/chore/pre-agent-baseline` |
| 基線 commit | `14dd857005ab36a6c1820f9273dbc2a65a788dc2` `chore: baseline before agent work`（124 files，+41,877 / −13,269） |
| `main` | 維持 `af31e1e` 不變 |
| P0 實作分支／worktree | `p0/agent-tool-probe` / `/Users/leesolomon/projects/judgment-p0`，基於 `14dd857` |
| 原則 | 不重做、amend、reset 或 force-push 基線；不 push worktree 變更；原工作目錄不再被 P0 修改 |

**結論**：先前「commit 不 push」的規劃已被實際操作取代。公開基線必須視為正式公開內容，P0 先做公開內容稽核（`.run/p0-agent-probe/public-audit.md`），不再重複基線提交步驟。

## Technical Context

**Language/Version**: Python 3.12（`.python-version`；執行使用專案 `.venv` 的 Python）

**Primary Dependencies**: `httpx`（HTTP/SSE streaming）、`psutil`（程序 RSS）、標準庫 `argparse`、`json`、`csv`、`re`、`subprocess`、`threading`。**不新增依賴**。

**Storage**: 無新增資料表。原始事件與摘要寫入 `.run/p0-agent-probe/`（gitignored）；最終比較表／決策文件寫入 `specs/014-agent-readiness/`。Pilot 30 baseline 透過既有 `/api/benchmark/runs` 建立一筆 benchmark run（既有資料表）。

**Testing**: 腳本 `--self-test` 覆蓋 schema 驗證（required/type/enum/additionalProperties/空字串/空物件/arguments 字串或非物件/缺必填/未知工具）、JSON 解析、SSE chunk 累積、多輪 tool calls 與 outcome 分類；smoke（2 模型、repeats=1）先於完整矩陣。

**Target Platform**: macOS 本機（Apple Silicon GPU 以 `ioreg` 取樣）；本機服務 `127.0.0.1:11436` llama-server、`127.0.0.1:11434` Ollama；`x570:11436` 動態探測（目前不可達）。

**Project Type**: 單一 Python 專案；P0 只新增獨立 CLI 腳本與文件。

**Performance Goals**: 完整矩陣 = 所有可達 chat 模型 × 2 模式 × 12 題 × 3 次；每請求逾時預設 120 秒；記錄 TTFT、分輪 p50/p95、cold/warm 首次呼叫、Token 與資源。smoke 為 2 模型（`llama-server:gemma3:4b` + `ollama:granite4:small-h`）× 重複 1 次。

**Constraints**: 不修改既有應用程式碼、`.env`、模型設定、Docker Compose、前端；不 push；不呼叫外部付費 API；不輸出密碼／token；holdout 題目與答案不得進入 repo 或 log；Pilot 30 suite 不存在時停止回報，不自動 seed。

**Scale/Scope**: 12 固定探測題、3 個假工具（含 enum 參數、key_tokens、可接續第二步的假回傳）、2 模式、目前可達 chat 模型 6 個（llama-server：`gemma3:4b`；Ollama：`gemma3:4b`、`gemma3:27b`、`granite4:small-h`、`command-r:latest`、`phonon:latest`）；Pilot 30 一輪 baseline。

## Constitution Check

- **I. 可追溯與不虛構**：PASS — 假工具回傳明確標示；比較表只用實際原始事件；follow-up 捏造僅以啟發式標記並要求人工複核；無證據即記失敗。
- **II. 原始資料不可變，衍生資料版本化**：PASS — 不動原始判決／法規；保留原始串流事件 JSON；Pilot 30 走既有版本化 run；基線 commit 固定不動。
- **III. 明確降級，不偽裝可用**：PASS — 不可達／逾時／不支援 tools／串流失敗回退都明確記錄狀態；不以單次成功判定。
- **IV. 查詢唯讀，管理操作顯式**：PASS — 探測工具為固定假回傳；Pilot 30 baseline 是明確的既有 benchmark API 寫入（新增一筆 run）；不執行資料庫 seed 或其他管理 workflow。
- **V. 可驗證的變更**：PASS — 提供可重跑指令、原始輸出位置與判定規則；不改應用程式無須重建前端；`--self-test` 與合規檢查驗證。
- 文件放 `specs/014-agent-readiness/`；正式長期報告可放 `documents/`（不使用 `docs/`）。
- 不提交 `.env`、`.run/`、大型資料：PASS。

## Project Structure

### Documentation (this feature)

```text
specs/014-agent-readiness/
├── spec.md / plan.md / research.md / data-model.md / quickstart.md / tasks.md
├── checklists/requirements.md
├── contracts/
│   ├── probe-questions.json      # 12 題（2 no-tool、2 multi-step）
│   ├── probe-tools.json          # 3 工具 schema（含 enum）、假回傳、key_tokens
│   └── probe-result.schema.json  # v1.1 多輪結果 schema
├── report.md                     # P0 結果報告（待產生）
└── decision.md                   # P1 選型建議，Pending review（待產生）
```

### Source Code / Runtime Outputs

```text
scripts/agent_tool_probe.py       # 唯一新增程式檔

.run/p0-agent-probe/              # gitignored
├── baseline.md / env.json / public-audit.md
├── smoke/  (2 模型, repeats=1)
├── run-<timestamp>/ (完整矩陣)
├── pilot30/ (suite.json, run.json, summary.json/summary.md)
├── holdout-owner-checklist.md
└── holdout-status.json
```

**Structure Decision**: 單一專案；不觸碰 `src/judgment/`、`frontend/`、`.env`、`docker-compose.yml`。未來 P1 才新增 `src/judgment/agent/`。

## P0 執行設計

### 1. 基線驗證與公開內容稽核（US1）

1. 確認 `chore/pre-agent-baseline` HEAD = `14dd857`、worktree HEAD 相同、`main` = `af31e1e`；不改寫歷史、不 push。
2. 對 `af31e1e..14dd857` 新增行執行公開內容稽核（密鑰格式、Email、內部 IP、主機名稱／路徑、個資），寫入 `.run/p0-agent-probe/public-audit.md`；已知 main 既有 admin email／hostname 列為後續清理建議，P0 不改系統行為。
3. 建立／確認 worktree `../judgment-p0`（`p0/agent-tool-probe`）基於 `14dd857`；記錄 `baseline.md`；原工作目錄不產生測試產物。

### 2. 探測腳本（US2）

- 檔案：`scripts/agent_tool_probe.py`；執行以專案 `.venv` Python（worktree 無 `.venv`，使用原 repo `.venv/bin/python` 或對應 uv 環境）。
- CLI：`--output-dir`、`--repeats`（預設 3）、`--modes native,json`、`--timeout`（預設 120）、`--models host:model,...`（省略時自動探索）、`--max-tool-calls`（預設 5）、`--question-ids`（除錯用）、`--self-test`。
- 端點探索：`{base}/v1/models`，超時 2 秒；llama-server `127.0.0.1:11436`、Ollama `127.0.0.1:11434`、x570 `x570:11436`；chat 模型過濾排除 `embed`／`rerank`／`bge-*`。
- 合約：12 題固定問題（8 單工具、2 no-tool、2 連續兩工具）；3 個假工具含 enum 參數與 `key_tokens`；`search_judgment` 假回傳含 `cited_articles` 讓第二步 `verify_citation` 接續。
- 請求：
  - 每個請求 `max_tokens=512`（`--max-tokens` 可調，0 停用）並設絕對 wall-clock timeout（預設 120s，超過即中止並標 `timeout`），避免模型無界生成拖垮探測；smoke 與完整矩陣使用相同上限。
  - 一律先以 `stream=true`（SSE，`stream_options.include_usage`）量測 TTFT（首個 content 或 tool_calls delta）與完整耗時；若端點 4xx/格式失敗，回退 `stream=false` 並在 turn 標記 `transport=nonstream_fallback`、TTFT=null。
  - native 模式帶 `tools` + `tool_choice:auto`；每輪解析 tool_calls → schema 驗證 → 以 `role:tool` 附假結果 → 下一輪。支援單輪多 tool calls 與跨輪接續，每題總工具呼叫上限 5。
  - json 模式不帶 `tools`；system prompt 要求只輸出 `{"tool":..., "arguments":{...}}` 或直接回答；`"null"`／`"none"` 字串視為無工具；以 user 訊息附假結果接續，最多 5 次工具呼叫。
  - `temperature=0`；所有請求、事件、耗時、狀態寫入 raw JSON（`raw/<host__model>/<mode>/<qid>-r<N>.json`）。
- Schema 驗證：遞迴檢查 required、type、enum、additionalProperties、空字串、空物件、arguments 非 JSON／非物件、未知工具名、缺必填、多工具 calls。
- Follow-up 判定：`tool_result_consumed`（送出工具結果後有成功回應）、`followup_nonempty_answer`、`referenced_tool_result`（含假回傳 key_tokens）、`possible_fabrication`（回覆中出現不在問題與假回傳內的條號／案號／項次，啟發式人工複核）、`followup_answer_ok` = 前三者皆真；另記錄 `fabricated_identifiers`。
- Outcome：`actual_tool_sequence` 與預期順序比對（`sequence_exact_match`、`missing_tools`、`unexpected_tools`、`tool_name_correct`）；分類 `ok_tool`／`ok_no_tool`／`miss_tool`／`false_tool`／`invalid_args`／`wrong_tool`／`followup_failed`／`max_tool_calls`／`http_error`／`timeout`／`unreachable`／`parse_error`。
- 資源：背景 sampler 每 0.25 秒取樣；Apple GPU `ioreg`（Device Utilization %、In use/Alloc system memory）、NVIDIA `nvidia-smi`（utilization、VRAM、power，若存在）、監聽程序 RSS（含 child processes 加總）、load average；遠端 host 不冒充本機 GPU 數據，標記 unavailable。
- 彙總：每模型 × 模式絕對次數（分子/分母）、一致性（每題重複 classify 相同題數）、TTFT（第一輪／後續）p50/p95、完整延遲、cold（該模型首次呼叫）／warm、Token、GPU/RSS、錯誤分類與樣本；輸出 `summary.json`、`comparison.md`、`comparison.csv`。
- 先跑 smoke：`--models llama-server:gemma3:4b,ollama:granite4:small-h --repeats 1`，確認腳本無誤後再跑完整矩陣（遵守使用者指示：smoke 後繼續完成全部步驟）。

### 3. Pilot 30 baseline（US3）

- 管理權杖只在程序記憶體中讀取 `.env` 的 `JUDGMENT_ADMIN_TOKEN`，不輸出、不寫檔。
- `GET /api/benchmark/suites` 尋找 `Pilot 30`；**若不存在即停止回報，不執行 seed**。
- 找到則 `POST /api/benchmark/runs`：`config` = `embedding_model=bge-m3`、`llm_model=gemma3:4b`、`top_k=4`、`score_threshold=0.35`、`enable_law_retrieval=true`、`judge_enabled=true`、`repeats=1`、`label="P0 baseline 2026-12-27"`、`actor="p0-baseline"`；以 normalized config 為準（judge 可能停用）。
- 輪詢至完成，保存完整 run JSON 至 `.run/p0-agent-probe/pilot30/run.json`，摘要 `summary.json`／`summary.md`；記錄這是一次新增 benchmark run 寫入；標註 Pilot 30 範圍外法律需與證券交易法圖譜子集分開計分。

### 4. Holdout 治理（US4）

- `.run/p0-agent-probe/holdout-owner-checklist.md`：24 題目標（至少 20）、3–4 題圖譜題、repo 外存放（建議 `~/judgment-holdout/v1/`）、答案由原始判決／PostgreSQL 人工核對（不得由圖譜產生）、證券交易法同一子集、凍結版本與 hash、不得由代理讀取或生成。
- `.run/p0-agent-probe/holdout-status.json`：目前只能標 `pending_owner_authoring`（維護者未提供 metadata），記錄欄位但不出現題目／答案內容。
- 報告提醒：模型／Prompt 調校只用 Pilot 30 等開發題；holdout 留 P3 最終評估。

### 5. 報告與決策閘門（US5）

- `specs/014-agent-readiness/report.md`：比較表（全部絕對次數）、smoke 與完整矩陣摘要、方法／端點／模型、TTFT 與對照 cold/warm、GPU/RSS、失敗原始回應摘錄（≥3 筆或成功樣本）、Pilot 30 baseline、holdout 狀態、公開稽核摘要、限制與可重跑指令。
- `specs/014-agent-readiness/decision.md`：狀態 `Pending review`；依實際數據建議 P1 路徑（原生 tool calling／結構化 JSON／換模型／雙路徑）與 fallback；若無模型穩定，提出替代方案。
- 合規檢查：worktree 相對基線只新增探測腳本、feature 文件（與必要文件更新）；`src/judgment`、`.env`、`docker-compose.yml`、`frontend`、`.specify` 無變更；不 push。
- 閘門：維護者核准 `decision.md` 後才建立 P1 Spec Kit feature 並開始 `src/judgment/agent/`。

## 後續 Demo 路線圖（不在本 feature 範圍）

| 階段 | 後續 feature 方向 | 主要交付 | 前置條件 |
|---|---|---|---|
| P1 | Legal Research Agent MVP | `src/judgment/agent/`、重用既有法規／判決／引用驗證、最多 5 次工具呼叫＋整體逾時、SSE 步驟到既有 Flow、拒答、開關切換、最小 run/step/tool_call 資料表 | P0 決策 |
| P2 | 法規知識圖譜（Neo4j） | 證券交易法子集、`Law`/`Article`/`Judgment`/`Court`、`HAS_ARTICLE`／`CITES`／`DECIDED_BY`、冪等 MERGE、唯讀圖譜工具；`CITES` 不稱違反 | P1 可用 |
| P3 | Agent 評測 | 凍結 holdout（含圖譜題）上比較 RAG／Agent／Agent＋圖譜；引用正確率、拒答、成本、延遲、Agent 價值判斷；如實呈現無改善 | P1/P2、holdout 完成 |
| P4 | 公開 Demo | 證券交易法子集部署、demo mode 限流與費用上限、`ragdemo.win`、另一裝置驗證、操作影片 | P3 |
| P5a | Power BI（優先於 LoRA） | 資料品質／檢索與評測／Agent 評測三頁報表 | P3 資料 |
| P5b | LoRA／QLoRA（有時間） | 固定 holdout before/after、版本追溯；不把法規知識訓練進權重 | P3/P5a |

## Complexity Tracking

無 Constitution Check 違規；不新增資料表、框架或基礎設施。P0 唯一新增程式為獨立探測腳本。
