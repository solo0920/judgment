# Quickstart: P0 Agent Readiness（已核准執行）

**Feature**: `014-agent-readiness` | **Date**: 2026-12-27（v1.1）

> 基線 `14dd857` 已 commit 並 push 到 `origin/chore/pre-agent-baseline`；**不要重做或 push 基線**。P0 在 worktree `../judgment-p0`（`p0/agent-tool-probe`）執行，原工作目錄不修改。不修改既有應用程式碼、`.env`、模型設定、Docker Compose、前端。

## 0. 驗證基線與 worktree（US1）

```bash
git rev-parse chore/pre-agent-baseline    # 14dd857005ab36a6c1820f9273dbc2a65a788dc2
git rev-parse main                        # af31e1e
git worktree list
cd ../judgment-p0
git rev-parse HEAD                        # 14dd857...
git status --short --branch

# 環境快照（不輸出 .env 內容）
/Users/leesolomon/projects/judgment/.venv/bin/python -V
curl -sS -m 3 http://127.0.0.1:11436/v1/models
curl -sS -m 3 http://127.0.0.1:11434/v1/models
curl -sS -m 3 http://x570:11436/v1/models || true
```

公開稽核結果存在 `.run/p0-agent-probe/public-audit.md`；基線驗證存在 `.run/p0-agent-probe/baseline.md`。worktree 沒有 `.venv`，一律用原 repo 的 `.venv/bin/python` 執行腳本。

## 1. 探測腳本（US2）

新增 `scripts/agent_tool_probe.py` 後：

```bash
cd /Users/leesolomon/projects/judgment-p0
PY=/Users/leesolomon/projects/judgment/.venv/bin/python

# 自我測試（不呼叫網路；涵蓋 schema/enum/多工具/串流累積/分類）
$PY scripts/agent_tool_probe.py --self-test

# smoke：2 個模型、重複 1 次、12 題、兩模式（先確認腳本）
$PY scripts/agent_tool_probe.py \
  --models llama-server:gemma3:4b,ollama:granite4:small-h \
  --modes native,json --repeats 1 --timeout 120 --max-tokens 512 \
  --output-dir .run/p0-agent-probe/smoke

# 完整矩陣：所有可達 chat 模型 × 兩模式 × 12 題 × 3 次
$PY scripts/agent_tool_probe.py \
  --modes native,json --repeats 3 --timeout 120 --max-tokens 512 \
  --output-dir .run/p0-agent-probe/run-$(date -u +%Y%m%dT%H%M%SZ)
```

參數：`--models host:model,...`（省略則自動探索）、`--max-tool-calls 5`、`--max-tokens 512`、`--question-ids`（除錯用）、`--output-dir`。輸出在 `raw/`（每請求原始事件 JSON）、`summary.json`、`comparison.md`、`comparison.csv`。

注意：
- 每請求先以 `stream=true` 量 TTFT；失敗回退非串流並標 `ttft_ms=null`。
- 工具呼叫上限 5 次／題；跨輪接續與單輪多 tool calls 都會被記錄。
- 延遲分第一輪工具決策與後續回答；首次模型呼叫 vs warm 分開。
- GPU：macOS `ioreg`（Apple GPU）、`nvidia-smi`（NVIDIA）；取不到為 null/unavailable。

## 2. Pilot 30 baseline（US3；不自動 seed）

```bash
set -a; . /Users/leesolomon/projects/judgment/.env; set +a

# 找 Pilot 30 suite；若不存在就停止回報，不要執行 seed_question_bank.py
curl -sS -H "X-Judgment-Admin-Token: ${JUDGMENT_ADMIN_TOKEN}" \
  http://127.0.0.1:9200/api/benchmark/suites

# 啟動 baseline（<PILOT30_SUITE_ID> 換成實際 id；config 以 API normalized 為準）
curl -sS -X POST http://127.0.0.1:9200/api/benchmark/runs \
  -H "Content-Type: application/json" \
  -H "X-Judgment-Admin-Token: ${JUDGMENT_ADMIN_TOKEN}" \
  -d '{
    "suite_id": <PILOT30_SUITE_ID>,
    "actor": "p0-baseline",
    "config": {
      "label": "P0 baseline 2026-12-27",
      "embedding_model": "bge-m3",
      "llm_model": "gemma3:4b",
      "top_k": 4,
      "score_threshold": 0.35,
      "enable_law_retrieval": true,
      "judge_enabled": true,
      "repeats": 1
    }
  }'

# 輪詢並保存 .run/p0-agent-probe/pilot30/run.json（不輸出 token）
unset JUDGMENT_ADMIN_TOKEN
```

記載這次是新增一筆 benchmark run；Pilot 30 範圍外法律在後續與證券交易法圖譜比較時分開計分。

## 3. Holdout（US4；維護者於 repo 外執行）

- 清單：`.run/p0-agent-probe/holdout-owner-checklist.md`
- 狀態：`.run/p0-agent-probe/holdout-status.json`（目前 `pending_owner_authoring`）
- 規則：≥20 題（目標 24）、3–4 題圖譜題、證券交易法子集、答案由原始判決／PostgreSQL 人工核對（不得由圖譜產生）、repo 外 `~/judgment-holdout/v1/`、凍結版本 hash。
- **禁止**把正式 holdout 題目／答案寫入 repo、log、prompt。

## 4. 報告與決策閘門（US5）

產生 `specs/014-agent-readiness/report.md` 與 `decision.md`（Pending review），內容含：比較表（絕對次數）、TTFT／cold-warm／GPU、失敗樣本（≥3 或成功樣本）、smoke 與完整矩陣、Pilot 30 baseline、holdout 狀態、公開稽核摘要、建議與 fallback。

合規檢查：

```bash
cd /Users/leesolomon/projects/judgment-p0
git status --short
git diff 14dd857 --stat
git diff 14dd857 -- src/judgment .env docker-compose.yml frontend .specify
```

**閘門**：不 push；未經維護者核准不建立 P1 feature、不改 `src/judgment/`。
