# Research & Decisions: P0 Agent Readiness

**Date**: 2026-12-27 | **Feature**: `014-agent-readiness`

## 1. 已核對的專案現況

| 項目 | 觀察 | 來源 |
|---|---|---|
| Git 分支／HEAD | `main`，最後 commit `af31e1e`（2026-11-29，PR #84） | `git branch --show-current`、`git log -1` |
| 工作目錄狀態 | 75 個 tracked 修改 + 33 個 untracked；`rag.py` 目前 5,731 行 vs HEAD 5,673 行；diff 統計約 +24,662／−13,269 行 | `git status --porcelain`、`git diff --stat` |
| 代表本機新增內容 | `llm_health.py`、`judgmentctl`、`menubar/`、`opencode.py`、`phase0_*` 腳本與資料、`docs/judgmentctl-schema.md`、`docs/phase0/` 等 | `git status --short` |
| 流程工具 | Spec Kit 1.4.4（`.specify/`、`.opencode/commands/speckit.*`）；無 `openspec/` root | `ls`、`openspec list --json` 回 `root:null` |
| 規格編號 | `specs/001`–`013`（含兩個 005 目錄），下一個可用 `014` | `ls specs/` |
| 本機模型端點 | llama-server `127.0.0.1:11436`：`gemma3:4b`（`--jinja`）；Ollama `127.0.0.1:11434`：`gemma3:4b`、`gemma3:27b`、`granite4:small-h`、`command-r:latest`、`phonon:latest`（另有 `bge-m3:latest`、reranker 非 chat）；x570 `11436` 逾時 | `/v1/models`、`/api/tags`、`ps` |
| 既有 RAG／Agent | `rag.py` 已有 `_search_hits`、`_search_legal_articles`、`_citation_audit`、`answer_question`；`llm_backends.py` 無 `tool_calls`／`tools=` 實作；無 Neo4j／圖譜程式 | grep 結果 |
| Benchmark／Holdout | Pilot 30 題庫 `data/benchmarks/pilot_30.json`（30 題），seed 腳本 `scripts/seed_question_bank.py`；`specs/013-quality-holdout/authoring-plan.md` 標示 production holdout = 0 題、建議 24 題 | 檔案／README |
| Demo mode | 已有 per-IP 限流與 demo policies（`src/judgment/web/demo_mode.py`）；P0 不修改 | grep 結果 |
| 本機 API 認證 | `GET /api/benchmark/*` 目前需要管理權杖或 Google 登入（即使 loopback 也回 401 詳情） | `curl 127.0.0.1:9200/api/benchmark/suites` |
| 環境設定 | `.env` 有 `LLM_FALLBACK_URL=http://127.0.0.1:11436`、`LLM_FALLBACK_MODEL=gemma3:4b`、`RERANK_*`、`JUDGMENT_ADMIN_TOKEN` 等；`.env` 已被 `.gitignore` 排除 | grep（不輸出秘密值） |

## 2. 關鍵決策

### D-001 Git 基線處理：分支 commit ＋ worktree（不 push）

- **決策**：由目前工作目錄建立 `chore/pre-agent-baseline` 分支，逐一審核 75+33 個變更後選擇性 commit `chore: baseline before agent work`，不 push；再由此 commit 開 `../judgment-p0`（分支 `p0/agent-tool-probe`）worktree 執行 P0 新增腳本與產出。
- **理由**：
  - 目前實際運作版本包含未 commit 變更（如 `llm_health.py`、`rag.py` 5,731 行）；若以 `af31e1e` 開乾淨 worktree 會測到舊版，baseline 不一致（否決 ChatGPT 的純 worktree 方案）。
  - 直接 push 未審核變更到公開 repo 風險高；分支 commit 可審核、可回退，且不影響 `main`（否決直接 commit/push 方案）。
  - worktree 隔離測試腳本與 `.run` 輸出，且包含目前版本全部變更。
- **風險控制**：提交前逐一檢視 tracked diff 與 untracked 清單；排除 `.env`、`.run/`、大型資料、憑證；不以 `git add -A` 盲加；不 push。

### D-002 探測腳本以「獨立腳本＋假工具」實施

- 新增 `scripts/agent_tool_probe.py`（僅新增、不修改既有程式），以 `httpx` 呼叫 OpenAI 相容端點；不新增第三方依賴（`httpx`、`psutil` 已在 `pyproject.toml`）。
- 工具固定為 `search_law`、`search_judgment`、`verify_citation`，全部回傳明確標示「探測用假資料」的固定結果；不呼叫正式資料庫／Qdrant。
- 原生模式送 `tools` + `tool_choice: "auto"`；收到合法 tool call 後以 `role: "tool"` 送回假結果，再做第二輪取得最終答案。
- 結構化 JSON 模式不送 `tools`，要求模型輸出 `{"tool":..., "arguments":{...}}`，解析後走相同驗證與第二輪流程。
- 判定門檻不以單次成功：10 題 × 至少 3 次 × 2 模式 × 所有可達 chat 模型，全部保留原始回應 JSON 與絕對次數。

### D-003 模型候選與過濾

- 端點以 `/v1/models` 探索：`127.0.0.1:11436`（llama-server）、`127.0.0.1:11434`（Ollama）、`x570:11436`（若可達）。
- 過濾規則：排除名稱含 `embed`／`bge-`／`rerank` 或已知非 chat 模型；只測 chat 模型。
- 已知 Ollama `gemma3:4b` 可能不支援原生 tool calling：必須保存原始錯誤訊息（不可誤判為腳本錯誤），並繼續結構化 JSON 模式。
- 大型模型（如 `gemma3:27b`）可能很慢：預設單一請求逾時 120 秒，可由 CLI 調整；逾時計入失敗統計。

### D-004 Pilot 30 baseline

- 透過既有 `/api/benchmark/runs` 建立正式 run（suite `Pilot 30`），設定沿用目前預設：`embedding_model=bge-m3`、`llm_model=gemma3:4b`、`top_k=4`、`score_threshold=0.35`、`enable_law_retrieval=true`、`judge_enabled=true`、`repeats=1`；以 API 回傳 normalized config 為準（若無可用 judge 會自動停用，僅忠實記錄）。
- 管理權杖只在程序記憶體中從 `.env` 讀取，不輸出、不寫檔。若 `Pilot 30` suite 不存在，才執行既有 `scripts/seed_question_bank.py`。
- Pilot 30 僅作 dev／回歸基準；不稱為 holdout。因題目可能含證券交易法以外法律，後續與圖譜比較時須分開計分。

### D-005 Holdout 治理

- holdout 題目與答案存放 repo 外（建議 `~/judgment-holdout/v1/`）；由維護者撰寫或逐題確認，P0 實作代理不得生成、讀取或記錄內容。
- 目標 24 題（至少 20 題），需含 3–4 題圖譜題型；標準答案由原始判決／PostgreSQL 查詢並人工核對，不由圖譜查詢產生。
- repo 只保存 metadata：狀態、題數、是否含圖譜題、版本 hash、外部位置、確認者／時間。
- 調整系統與 Prompt 期間只用 Pilot 30 等開發題；holdout 留給最終評估（P3）。

### D-006 圖譜語意與語料子集

- 圖譜關聯只使用引用語意：`CITES`（判決→條文），不得命名或解讀為「違反條文」。
- 圖譜子集：證券交易法及其相關判決；圖譜題與後續三組（RAG／Agent／Agent＋圖譜）比較需限同一語料子集；Pilot 30 範圍外題目分開計分。

### D-007 輸出位置

- 原始輸出與執行產物：`.run/p0-agent-probe/<UTC timestamp>/`（gitignored）。
- 最終摘要文件：`specs/014-agent-readiness/report.md`、`decision.md`（feature artifacts；決策狀態先留 Pending review）。
- 正式長期報告若需單獨文件，依憲章放 `documents/`（不使用 `docs/`）。
