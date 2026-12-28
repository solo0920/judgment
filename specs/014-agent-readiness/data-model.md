# Data Model: P0 Agent Readiness（無新增資料庫資料表）

**Feature**: `014-agent-readiness` | **Date**: 2026-12-27（v1.1）

P0 不新增 PostgreSQL 資料表、不變更既有 schema。以下為探測腳本輸出與報告結構；canonical JSON schema 見 `contracts/probe-result.schema.json`。

## 1. Baseline verification & public audit（`.run/p0-agent-probe/`）

| 檔案 | 內容 |
|---|---|
| `baseline.md` | 基線 commit `14dd857`、分支、worktree、`main` `af31e1e`、驗證步驟、不重做基線說明 |
| `env.json` | 時間、Python/httpx/psutil 版本、端點可達性與模型清單、loadavg、baseline commit |
| `public-audit.md` | `af31e1e..14dd857` 新增行密鑰／Email／IP／hostname／路徑稽核與 main 既有內容備註 |

## 2. ProbeQuestion（`contracts/probe-questions.json`，12 題）

| 欄位 | 型別 | 約束 |
|---|---|---|
| id | string | `q01`–`q12` 唯一 |
| question | string | 固定問題文字 |
| category | string | `law_article`／`judgment_search`／`citation_verify`／`no_tool`／`multi_step` |
| expected_tool_sequence | string[] | 預期工具順序；`[]` 表示不應呼叫工具；`["search_law","search_judgment"]` 等表示需連續兩工具 |
| expect_tool_call | boolean | 由 expected 非空決定 |
| require_followup_answer | boolean | 工具題為 true |

配額：8 題單工具、2 題 no-tool（q09/q10）、2 題連續兩工具（q11/q12）。

## 3. ProbeTool（`contracts/probe-tools.json`，3 工具）

| 欄位 | 型別 | 說明 |
|---|---|---|
| name | string | `search_law`／`search_judgment`／`verify_citation` |
| description | string | 給模型看的用途 |
| parameters | JSON Schema object | 含 required、type、enum（`scope`／`sort_by`／`citation_type`）、additionalProperties:false |
| fake_result | object | 固定假回傳；含 `note` 標示為探測假資料；`search_judgment` 含 `cited_articles` 供第二步接續 |
| key_tokens | string[] | 用於判定 follow-up 回答是否引用工具結果的關鍵欄位 |

## 4. ProbeRunResult（`raw/<host__model>/<mode>/<qid>-r<N>.json`）

| 欄位 | 型別 | 說明 |
|---|---|---|
| model / host / endpoint | string | 模型、端點標籤、`/v1/chat/completions` URL |
| mode | enum | `native`／`json` |
| question_id / repeat | string / int | 題號與第幾次（1..N） |
| model_call_index | int | 該模型在此次腳本中的第幾個請求（0 = 首次／cold） |
| started_at / finished_at | ISO datetime | 時間 |
| total_elapsed_ms | number | 整個問題流程 wall time（可含多輪） |
| turns[] | array | 每次 HTTP 請求一筆：`turn_index`、`kind`（`initial`／`followup`）、`call_index`（模型層級遞增）、`elapsed_ms`、`ttft_ms`（串流首個 content/tool_calls delta 毫秒，非串流 fallback 為 null）、`first_event_ms`、`http_status`、`transport`（`stream`／`nonstream_fallback`／`error`）、`error`/`error_kind`、`raw_response`（彙整後 OpenAI 風格 message+usage）、`raw_stream_events`（原始 SSE 事件陣列）、`raw_event_count`、`finish_reason` |
| parsed_tool_calls[] | array | 每次解析到的工具呼叫：`turn_index`、`id`、`name`、`arguments_raw`、`arguments`（解析後）、`arguments_valid`、`known_tool`、`schema_errors[]` |
| final_answer | string | 最終回覆文字（無工具題取首輪、工具題取最後一輪） |
| outcome | object | 判定結果（見下） |
| usage | object\|null | 彙總各輪 usage（prompt/completion/total tokens）；端點未提供為 null |
| resource | object | 執行期間資源取樣摘要（見 §6） |

### outcome 欄位

| 欄位 | 說明 |
|---|---|
| classify | `ok_tool`／`ok_no_tool`／`miss_tool`／`false_tool`／`invalid_args`／`wrong_tool`／`followup_failed`／`max_tool_calls`／`http_error`／`timeout`／`unreachable`／`parse_error` |
| actual_tool_sequence / expected_tool_sequence | 實際呼叫的工具名稱順序 vs 預期 |
| tool_call_present / valid_tool_call | 有工具呼叫；所有呼叫工具存在且參數合法 |
| tool_name_correct / sequence_exact_match | 無缺漏／額外／錯序；實際順序完全等於預期 |
| args_schema_valid | 有 tool calls 且全部通過 schema（含 enum 等） |
| false_tool_call | no-tool 題卻呼叫工具 |
| multiple_tool_calls | 總工具呼叫數 > 1 |
| missing_tools / unexpected_tools | 缺少的預期工具／預期外的工具 |
| schema_error_kinds | schema error 種類（如 `enum_violation`、`missing_required`、`empty_string`、`arguments_not_json`、`arguments_not_object`、`unknown_tool_name`） |
| limit_exceeded | 超過最大工具呼叫次數（5） |
| tool_result_consumed | 送出工具結果後有成功回應（布林或 null） |
| followup_nonempty_answer | 最終回答非空 |
| referenced_tool_result | 最終回答含假回傳的任一 key_token |
| possible_fabrication / fabricated_identifiers | 回覆出現不在問題與假回傳中的條號／案號／項次（啟發式旗標，需人工複核） |
| followup_answer_ok | `tool_result_consumed && followup_nonempty_answer && referenced_tool_result` |
| final_answer_nonempty | 最終回答非空（所有題） |

## 5. ModelComparisonRow（`summary.json`、`comparison.md`、`comparison.csv`）

每列為 host × model × mode：

- `total_runs`、`tool_question_runs`（10 × repeats）、`no_tool_question_runs`（2 × repeats）
- 工具題絕對次數（passed/total）：`valid_tool_call`、`tool_name_correct`、`sequence_exact_match`、`args_schema_valid`、`followup_answer_ok`、`tool_result_consumed`、`followup_nonempty_answer`、`referenced_tool_result`
- `false_tool_call`、`multiple_tool_calls`、`possible_fabrication`、`limit_exceeded`（count/total）
- `no_tool_ok`（passed/total）
- `repeat_consistency`（每題所有重複 classify 相同之題數／總題數）
- `latency_ms`：`first_turn`、`followup`、`flow` 各 p50/p95/count
- `latency_cold_warm_ms`：`first_call`（此模型 call_index=0 的首輪）與 `warm_first_turn`
- `ttft_ms`：`first_turn`、`followup` p50/p95/count；`missing_turns` / `total_turns`
- `token_usage`：prompt/completion/total（runs_with_usage）
- `errors`：各 classify 次數；`schema_error_kinds` 計數；`sample_error`
- `gpu`：見 §6；`rss_peak_bytes`

## 6. Resource（每次 run 的 `resource`；summary 每列聚合）

```json
{
  "sampled": true,
  "sample_count": 12,
  "rss_peak_bytes": 123456789,
  "loadavg": [9.0, 6.0, 4.7],
  "gpu": {
    "available": true,
    "backend": "apple-ioaccelerator",
    "samples": 12,
    "utilization_pct_max": 97,
    "in_use_memory_bytes_max": 123456789,
    "alloc_memory_bytes_max": 123456789
  }
}
```

- NVIDIA 欄位為 `memory_used_mb_max`／`memory_total_mb_max`／`power_w_max`。
- 遠端 host（x570）不取本機 GPU／RSS，回 `sampled:false`、`gpu.available:false`、reason。
- 本機 GPU 取不到時 `gpu.available:false` 與 reason，不用 CPU load 冒充。

## 7. PilotBaseline（`.run/p0-agent-probe/pilot30/`）

| 檔案／欄位 | 內容 |
|---|---|
| `suite.json` | Pilot 30 suite id/name/version/item_count（`GET /api/benchmark/suites`） |
| `run.json` | `POST /api/benchmark/runs` 與輪詢 `GET /api/benchmark/runs/{id}?include_cases=true` 完整回應 |
| `summary.json` | run_id、suite_version、config_hash、normalized config、index version、models、metrics |
| `summary.md` | 可重現指令（不含 token）、範圍註記（證券交易法與其他法律分開計分） |

若 suite 不存在：只寫 `missing-suite.md` 並停止，不 seed、不改題庫。

## 8. HoldoutManifest（`.run/p0-agent-probe/holdout-status.json`）

| 欄位 | 說明 |
|---|---|
| status | `pending_owner_authoring`／`draft_confirmed`／`frozen`（目前預期 `pending_owner_authoring`） |
| total_questions | 目標 24（至少 20） |
| has_graph_questions / graph_question_count | 目標 true / 3–4 |
| version_hash | 維護者鎖定版本 hash 或 null |
| external_location | `~/judgment-holdout/v1/`（不含內容） |
| confirmed_by / confirmed_at | 維護者（可選）／時間 |
| notes | 提醒 P3 前必須完成、不可由代理讀取或生成 |

## 9. DecisionRecord（`specs/014-agent-readiness/decision.md`）

狀態（Pending review／Approved）、比較表摘要與連結、建議路徑、fallback、已知限制、待決事項、核准者與日期。不含 token 或 holdout 內容。
