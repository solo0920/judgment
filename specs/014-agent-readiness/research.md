# Research & Decisions: P0 Agent Readiness

**Date**: 2026-12-27 | **Feature**: `014-agent-readiness`

## 1. 已核對的專案現況

| 項目 | 觀察 | 來源 |
|---|---|---|
| Git 分支／HEAD | `main` `af31e1e`（2026-11-29）；基線分支 `chore/pre-agent-baseline` commit `14dd857`，已 push 至公開 origin | `git log`、`git rev-parse` |
| 基線內容 | 124 files，+41,877 / −13,269；含目前 `rag.py` 5,731 行、menubar、judgmentctl、opencode、llm_health、phase0 分析檔與 specs/014 初版 | `git diff --stat af31e1e..14dd857` |
| 流程工具 | Spec Kit 1.4.4（`.specify/`）；無 OpenSpec root | `openspec list --json` 回 `root:null` |
| 工作目錄 | 原工作目錄在基線 commit 後 clean；P0 在 worktree `/Users/leesolomon/projects/judgment-p0`（`p0/agent-tool-probe`，基於 `14dd857`） | `git worktree list` |
| 本機模型端點 | llama-server `127.0.0.1:11436`：`gemma3:4b`；Ollama `127.0.0.1:11434`：`gemma3:4b`、`phonon:latest`、`granite4:small-h`、`command-r:latest`、`gemma3:27b`（另有 bge embedding / reranker 非 chat）；x570 `11436` 逾時 | `/v1/models`、`env.json` |
| 既有 RAG／Agent | `rag.py` 已有 `_search_hits`、`_search_legal_articles`、`_citation_audit`、`answer_question`；無 tool calling 實作；無 Neo4j／圖譜程式 | grep |
| Benchmark／Holdout | Pilot 30 題庫 `data/benchmarks/pilot_30.json`（30 題）；`specs/013-quality-holdout/authoring-plan.md`：production holdout = 0 題、建議 24 題 | 檔案／README |
| Demo mode | 已有 per-IP 限流與 demo policies；P0 不修改 | grep |
| 本機 API | `/api/benchmark/*` 需要管理權杖（即使 loopback 也回 401） | curl |
| 工具呼叫初探 | llama-server 與 Ollama（granite4/command-r）的 `/v1/chat/completions` 支援 `stream=true` SSE；Ollama 可在 chunk 回 `tool_calls`；llama-server gemma3:4b 對簡單問題傾向直接回答 | 手動 probe |

## 2. 關鍵決策（v1.1，2026-12-27 修訂）

### D-001 基線已 push：改為驗證，不重做

- `14dd857` 已 commit 並 push 到 `origin/chore/pre-agent-baseline`；原規劃「commit 不 push」已被實際操作取代。
- P0 不再 `git switch -c`／amend／重做 commit，只驗證 branch HEAD 與 worktree 同為 `14dd857`、`main` 未動。
- 因公開分支為正式公開內容，P0 執行公開內容稽核：`af31e1e..14dd857` 新增行沒有新 Email、內部 IP、密鑰；有 40 處專案內部主機名／公開域名（`x570`、`judgment.ragdemo.win`）與 1 個 `token = adminTokenForRequest` 誤報。`main` 既有的 admin email／hostname 列後續清理建議（詳 `.run/p0-agent-probe/public-audit.md`）。
- P0 檔案全部在 worktree `p0/agent-tool-probe`；不 push。

### D-002 探測腳本（獨立脚本、12 題、多輪、串流、GPU）

- 唯一新增程式 `scripts/agent_tool_probe.py`；用既有依賴 `httpx`／`psutil`；以原 repo `.venv/bin/python` 執行（worktree 無 `.venv`）。
- 固定合約：12 題（8 單工具、2 no-tool、2 連續兩工具）；3 假工具含 enum 參數（`scope`/`sort_by`/`citation_type`）、`key_tokens`、可接續的 `cited_articles` 假回傳。
- 請求以 `stream=true` 取得 TTFT（首個 content/tool_calls delta）與完整耗時；4xx／格式失敗回退非串流並標 `ttft_ms=null`。
- 為避免模型無界生成（實際 smoke 曾遇 granite JSON 模式長時間串流不結束），每請求設 `max_tokens=512` 與絕對 wall-clock timeout（預設 120s，串流迴圈每個 chunk 檢查）；逾時中止並記 `timeout`，保留已收到的原始事件。smoke 與完整矩陣使用同一組上限。
- 原生模式支援每輪多 tool calls、跨輪接續，上限 5 次；JSON 模式以結構化 JSON 指令與 user 訊息回傳假結果，支援多輪。
- Schema 驗證涵蓋 required/type/enum/additionalProperties、空字串、空物件、arguments 非 JSON／非物件、缺必填、未知工具；`--self-test` 覆蓋。
- Follow-up 拆分：`tool_result_consumed`、`followup_nonempty_answer`、`referenced_tool_result`（key_tokens）、`possible_fabrication`（條號／案號／項次不在問題與假回傳的啟發式旗標）、`followup_answer_ok` 前三者皆真。
- 資源：Apple GPU 用 `ioreg`（Device Utilization %、In use/Alloc system memory）、NVIDIA 用 `nvidia-smi`；另有監聽程序 RSS、loadavg；取不到標 null/unavailable，不用 CPU 冒充 GPU。
- 先 smoke：`llama-server:gemma3:4b` + `ollama:granite4:small-h`，重複 1 次、12 題、兩模式；通過檢查後再跑完整矩陣（所有可達 chat 模型、重複 3 次）。

### D-003 模型候選與過濾

- 端點：llama-server 11436、Ollama 11434、x570 11436（2 秒連線逾時，不可達則記錄）。
- 過濾 embedding／rerank（`bge-*`、`embed`、`rerank`、`nomic-embed`）；目前 chat 模型 6 個。
- Ollama `gemma3:4b` 可能不支援原生 tools：保存原始錯誤訊息，繼續 JSON 模式。
- `gemma3:27b` 很慢：單一請求逾時預設 120 秒，逾時計入失敗統計；完整矩陣排序先快模型後慢模型。

### D-004 Pilot 30 baseline（不自動 seed）

- 透過既有 `/api/benchmark/runs` 建立新 run（suite `Pilot 30`），設定沿用目前預設（bge-m3、gemma3:4b、top_k=4、score_threshold=0.35、enable_law_retrieval=true、judge_enabled=true、repeats=1）；記錄 normalized config。
- 管理權杖只在程序記憶體中從 `.env` 讀取，不輸出、不寫檔。
- **若找不到 Pilot 30 suite：停止回報，不執行 `scripts/seed_question_bank.py`**，避免混入資料寫入。
- Pilot 30 只是 dev／回歸基準；含證券交易法以外法律，P2/P3 比較需分開計分。

### D-005 Holdout 治理

- 題目與答案存 repo 外（建議 `~/judgment-holdout/v1/`），由維護者撰寫／逐題確認；P0 代理不生成、不讀取、不記錄內容。
- 目標 24 題（至少 20），3–4 題圖譜題型；圖譜題答案由原始判決或 PostgreSQL 人工核對，不得由圖譜產生。
- repo 只留 metadata（`.run/p0-agent-probe/holdout-status.json`）；目前 `pending_owner_authoring`。
- 調校／模型比較只用 Pilot 30 等 dev 題；holdout 留 P3 最終評估。

### D-006 圖譜語意與子集

- 關聯只使用 `CITES`（判決→條文），不得命名或解讀為「違反條文」。
- 圖譜子集 = 證券交易法及相關判決；圖譜題與三組比較限同一子集；Pilot 30 範圍外法律分開計分。

### D-007 輸出位置

- 原始輸出／執行產物：`.run/p0-agent-probe/`（gitignored）。
- 最終報告：`specs/014-agent-readiness/report.md`、`decision.md`（Pending review）。
- 正式長期報告依憲章放 `documents/`，不新增 `docs/`。

### D-008 回饋修正紀錄

- TTFT：串流量測＋第一輪／後續分開＋cold/warm 區分（v1 僅非串流總延遲）。
- GPU：補 GPU utilization / memory / power 盡力量測，null 不冒充。
- Schema：enum 與空值／錯誤型別／多 calls／未知工具／缺必填由 self-test 覆蓋。
- Follow-up：由單一布林拆成四項品質判定。
- Pilot：移除自動 seed。
- 多輪：新增 2 題連續兩工具，支援最多 5 次工具呼叫。
