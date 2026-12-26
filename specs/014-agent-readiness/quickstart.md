# Quickstart: P0 Agent Readiness（核准後才執行）

**Feature**: `014-agent-readiness` | **Date**: 2026-12-27

> 本文件是給實作代理與維護者的操作順序。**尚未核准前不執行任何步驟**。P0 期間不修改既有應用程式碼、`.env`、模型設定、Docker Compose、前端；不 push。

## 0. 前置檢查（不改設定）

```bash
# 專案根目錄
git status --short
git log -1 --oneline
.venv/bin/python -V
uv run python -c "import httpx, psutil; print('deps ok')"

# 服務與模型（只讀）
curl -sS -m 3 http://127.0.0.1:11436/v1/models
curl -sS -m 3 http://127.0.0.1:11434/v1/models
curl -sS -m 3 http://x570:11436/v1/models || true
```

## 1. 基線分支與 commit（US1，不 push）

```bash
git switch -c chore/pre-agent-baseline

# 1) 逐一看 tracked diff 與 untracked；確認沒有不要的實驗、密碼、token、大型資料
git diff --stat
git diff
git status --porcelain | grep '^??'

# 2) 明確列出已確認要納入基線的檔案（不要用 git add -A）
git add <確認過的檔案...>
git diff --cached --check
git diff --cached | grep -nE '(api[_-]?key|secret|password|token)\s*[:=]' || true

# 3) 提交，不 push
git commit -m "chore: baseline before agent work"
git log -1 --stat
```

記錄基線資訊到 `.run/p0-agent-probe/baseline.md`（commit hash、分支、檔數、排除項目、掃描結果）。

## 2. 建立實測 worktree（US1）

```bash
git worktree add ../judgment-p0 -b p0/agent-tool-probe <baseline-commit-hash>
cd ../judgment-p0
git status
mkdir -p .run/p0-agent-probe
```

後續所有新增檔案、腳本與輸出都在 `../judgment-p0`；原始工作目錄不再改動。不要 push。

## 3. 工具呼叫探測（US2）

新增 `scripts/agent_tool_probe.py` 後：

```bash
# 驗證解析／判定邏輯（不打網路）
uv run python scripts/agent_tool_probe.py --self-test

# 完整矩陣（10 題 × 3 次 × 原生/JSON 兩模式 × 可達 chat 模型）
uv run python scripts/agent_tool_probe.py \
  --repeats 3 \
  --modes native,json \
  --timeout 120 \
  --output-dir .run/p0-agent-probe/run-$(date -u +%Y%m%dT%H%M%SZ)

# 先快速確認腳本能跑（可選；例如只測 llama-server gemma3:4b）
uv run python scripts/agent_tool_probe.py --models 127.0.0.1:11436:gemma3:4b --repeats 1 --modes native,json \
  --output-dir .run/p0-agent-probe/smoke
```

檢查：

- `raw/` 每個模型／模式／題目／重複序號都有 JSON 或明確 error 記錄。
- `summary.json`、`comparison.md`、`comparison.csv` 產生。
- Ollama `gemma3:4b` 若回 tools 不支援，原始錯誤訊息保存在 `raw/` 與失敗樣本，不中斷其他測試。
- `x570` 若不可達，summary 標 `unreachable`／`skipped`，不阻塞。

## 4. Pilot 30 baseline（US3）

管理權杖只從 `.env` 讀入記憶體，不列印、不寫檔：

```bash
set -a; . ./.env; set +a

# 找 Pilot 30 suite（若不存在才執行既有 seed 腳本）
curl -sS -H "X-Judgment-Admin-Token: ${JUDGMENT_ADMIN_TOKEN}" \
  http://127.0.0.1:9200/api/benchmark/suites
# 若沒有 Pilot 30： uv run python scripts/seed_question_bank.py

# 啟動 baseline（將 <PILOT30_SUITE_ID> 換成實際 id）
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

# 輪詢 run 直到 completed；保存 JSON 到 .run/p0-agent-probe/pilot30/run.json
curl -sS -H "X-Judgment-Admin-Token: ${JUDGMENT_ADMIN_TOKEN}" \
  "http://127.0.0.1:9200/api/benchmark/runs/<RUN_ID>?include_cases=true" \
  > .run/p0-agent-probe/pilot30/run.json
unset JUDGMENT_ADMIN_TOKEN
```

記錄：run_id、suite_version、config_hash、index version、model、metrics、run 實際 normalized config。**不修改模型設定**。

## 5. Holdout 治理（US4，維護者執行，實作代理不讀內容）

維護者於 **repo 外**（建議 `~/judgment-holdout/v1/`）：

1. 依 `specs/013-quality-holdout/authoring-plan.md` 撰寫或確認至少 20 題（目標 24 題）。
2. 至少 3–4 題圖譜題型（限證券交易法子集）。
3. 標準答案由原始判決或 PostgreSQL 查詢人工核對；**不得**用 Neo4j 圖譜查詢產生。
4. 凍結版本並計算內容 hash。
5. 只把 metadata 告訴實作代理 / 寫入 `.run/p0-agent-probe/holdout-status.json`：

```json
{
  "status": "pending_owner_authoring",
  "total_questions": 0,
  "has_graph_questions": false,
  "graph_question_count": 0,
  "version_hash": null,
  "external_location": "~/judgment-holdout/v1/",
  "confirmed_by": null,
  "confirmed_at": null,
  "notes": "24 題目標；需含 3–4 題圖譜題；P3 最終評估前必須完成"
}
```

**禁止**：把任何正式 holdout 題目、答案、失敗明細寫入 repo、log、prompt 或 commit。

## 6. 報告與決策閘門（US5）

在 `specs/014-agent-readiness/` 產生：

- `report.md`：比較表（絕對次數／總數）、方法、原始輸出位置、可重跑指令、至少 3 筆失敗原始回應摘錄（若皆成功則附成功樣本）、Pilot 30 baseline 摘要、holdout 狀態、限制。
- `decision.md`：狀態 `Pending review`；建議路徑（原生 tool calling／結構化 JSON／換模型／雙路徑或先維持純 RAG）與理由、待決事項、核准欄位。

完成檢查：

```bash
git status --short
git diff <baseline-commit> --stat   # 僅應有新增探測腳本與 feature 文件
git diff -- src/judgment .env docker-compose.yml frontend .specify   # 應無既有程式／設定變更
```

**閘門**：維護者檢視比較表與失敗案例後決定 P1 方向；未核准前不建立下一個 Spec Kit feature、不開始 P1 實作。
