# Data Model: P0 Agent Readiness（無新增資料庫資料表）

**Feature**: `014-agent-readiness` | **Date**: 2026-12-27

P0 不新增 PostgreSQL 資料表、不變更既有 schema。以下為腳本輸出與報告使用的 JSON／文件結構（canonical 定義以 `contracts/` 為準；本檔描述欄位與判定）。

## 1. BaselineCommit（`.run/p0-agent-probe/baseline.md` 記錄）

| 欄位 | 型別 | 說明 |
|---|---|---|
| branch | string | `chore/pre-agent-baseline` |
| worktree_branch | string | `p0/agent-tool-probe` |
| commit | string | 基線 commit hash（不 push） |
| created_at | ISO datetime | 建立時間（UTC 或本機時間加時區） |
| included_files | string[] | 確認後提交的檔案清單摘要／數量 |
| excluded_paths | string[] | 排除清單（`.env`、`.run/`、資料、模型檔等） |
| secret_scan | string | 掃描結果（例如 `clean`） |
| notes | string | 已知未追蹤檔案與判斷 |

## 2. ProbeQuestion（`contracts/probe-questions.json`）

| 欄位 | 型別 | 約束 |
|---|---|---|
| id | string | `q01`–`q10` 唯一 |
| question | string | 固定問題文字，不含答案 |
| category | string | 例：`law_article`／`judgment_search`／`citation_verify`／`no_tool` |
| expected_tools | string[] | 允許的工具名稱集合；`[]` 表示不應呼叫工具 |
| expect_tool_call | boolean | 由 `expected_tools` 非空決定 |
| require_followup_answer | boolean | 有工具呼叫時，第二輪是否必須產生非空最終回答 |

## 3. ProbeTool（`contracts/probe-tools.json`）

| 欄位 | 型別 | 說明 |
|---|---|---|
| name | string | `search_law`／`search_judgment`／`verify_citation` |
| description | string | 給模型看的工具用途 |
| parameters | JSON Schema object | `type: object`、`required`、`properties`、`additionalProperties: false` |
| fake_result | object | 固定假回傳；每個都含 `note` 說明此為探測假資料 |

## 4. ProbeRunResult（`raw/<model>/<mode>/<question-id>-r<N>.json`；schema 見 `contracts/probe-result.schema.json`）

| 欄位 | 型別 | 說明 |
|---|---|---|
| model | string | 模型 id（如 `gemma3:4b`） |
| host | string | `llama-server`／`ollama`／`x570`（去除可能敏感的完整 DSN，只留主機標籤） |
| endpoint | string | 例如 `http://127.0.0.1:11436/v1/chat/completions` |
| mode | enum | `native`／`json` |
| question_id | string | `q01`–`q10` |
| repeat | integer | 1..N（預設 3） |
| started_at / finished_at | ISO datetime | 請求時間 |
| elapsed_ms | number | 該次完整流程（含第二輪，若適用）耗時 |
| first_turn_ms / second_turn_ms | number|null | 分輪耗時 |
| http_status | integer|null | 第一輪狀態碼 |
| raw_response | object|null | 第一輪完整原始回應 JSON（不含祕密） |
| second_raw_response | object|null | 第二輪原始回應 JSON |
| parsed_tool_calls | object[] | `{name, arguments, arguments_valid, schema_errors}` |
| error | string|null | 網路錯誤／逾時／HTTP 錯誤完整訊息（如不支援 tools） |
| outcome | object | 判定欄位見下 |
| usage | object|null | 若回應有 `usage`：prompt_tokens／completion_tokens／total_tokens |
| resource | object|null | 可取得時記錄程序 RSS（bytes）與主機 load average |

### outcome 判定欄位

| 欄位 | 型別 | 規則 |
|---|---|---|
| tool_call_present | boolean | 解析到至少一個 tool call（native `tool_calls` 或 json 模式的合法 JSON tool 指示） |
| valid_tool_call | boolean | tool_call_present 且名稱在允許清單且參數通過 JSON Schema |
| tool_name_correct | boolean | tool_call 名稱在該題 `expected_tools` 中 |
| args_schema_valid | boolean | 參數為 JSON object 且符合該工具 `parameters` 的 required／type／enum／additionalProperties |
| false_tool_call | boolean | 該題 `expected_tools=[]` 卻出現工具呼叫 |
| tool_result_consumed | boolean | 第二輪請求成功送出且有回應 |
| followup_answer_ok | boolean | 第二輪最終回答非空且未出現 HTTP／解析錯誤（工具題必要；no-tool 題不適用時為 null） |
| classify | string | `ok_tool`／`ok_no_tool`／`miss_tool`／`false_tool`／`invalid_args`／`wrong_tool`／`followup_failed`／`http_error`／`timeout`／`unreachable`／`parse_error`／`skipped` |

## 5. ModelComparisonRow（`summary.json` 與 `comparison.md/csv`）

| 欄位 | 型別 | 說明 |
|---|---|---|
| host / model / mode | string | 識別 |
| total_runs | integer | 應為 10 × repeats（若模型不可達為 0 並標 reason） |
| reachable | boolean | 端點可連線 |
| tool_questions | integer | 8（預期呼叫工具題數） |
| no_tool_questions | integer | 2 |
| valid_tool_call | `{passed, total}` | 例：`18/24` |
| tool_name_correct | `{passed, total}` | 同上 |
| args_schema_valid | `{passed, total}` | 同上 |
| false_tool_call | `{count, total}` | 分母為 no-tool 執行次數（`2 × repeats`） |
| followup_answer_ok | `{passed, total}` | 分母為出現合法 tool call 的次數（或預期工具題數，報告需註明） |
| repeat_consistency | `{consistent_questions, total_questions}` | 每題所有重複結果 classify 同類視為一致 |
| latency_ms | `{p50, p95, count}` | 每次完整流程延遲 |
| token_usage | `{prompt, completion, total, runs_with_usage}` | 端點未提供則為 null／0 |
| errors | `{classify: count}` | 例如 `http_error: 6, timeout: 2` |
| sample_error | string|null | 第一筆代表性錯誤訊息 |

## 6. PilotBaseline（`.run/p0-agent-probe/pilot30/run.json` 摘要）

| 欄位 | 說明 |
|---|---|
| run_id | benchmark run id |
| suite | name／id／version |
| config / config_hash | API normalized config 與 hash |
| index | version_id／physical_collection／alias_name（來自 run 詳情或 active version） |
| models | embedding／llm／judge（若有） |
| metrics | 既有 benchmark 輸出指標摘要（逐題與總分保存於 run JSON） |
| started_at / finished_at | 時間 |
| reproducible_command | 實際使用的重現指令（不含 token） |

## 7. HoldoutManifest（`.run/p0-agent-probe/holdout-status.json`：僅 metadata，不含題目／答案）

| 欄位 | 型別 | 說明 |
|---|---|---|
| status | enum | `pending_owner_authoring`／`draft_confirmed`／`frozen` |
| total_questions | integer | 目標 24（至少 20） |
| has_graph_questions | boolean | 是否含圖譜題型 |
| graph_question_count | integer | 應為 3–4 |
| version_hash | string\|null | 維護者鎖定版本內容的 hash（由維護者提供或於 repo 外計算） |
| external_location | string | repo 外路徑（不含內容） |
| confirmed_by | string\|null | 維護者識別（可選，不強制個資） |
| confirmed_at | ISO datetime\|null | 確認時間 |
| notes | string | 例如「P3 前必須完成」 |

## 8. DecisionRecord（`specs/014-agent-readiness/decision.md`）

內容章節：狀態（Pending review／Approved）、比較表摘要（連結 report.md）、建議路徑、fallback、已知限制、待決事項、核准者與日期。不含任何 token 或 holdout 內容。
