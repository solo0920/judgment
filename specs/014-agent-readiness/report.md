# P0 工具呼叫實測與 Pilot 30 Baseline 報告

**Feature**: `014-agent-readiness`（P0）
**Date**: 2026-12-27
**Baseline commit**: `14dd857005ab36a6c1820f9273dbc2a65a788dc2`（`chore/pre-agent-baseline`，已 push 至公開 origin；`main` 維持 `af31e1e`）
**Execution branch / worktree**: `p0/agent-tool-probe` / `/Users/leesolomon/projects/judgment-p0`
**Status**: P0 實測完成，P1 決策 `Pending review`（見 `decision.md`）

## 1. 執行摘要

- 完成 **smoke（2 模型、12 題、兩模式、重複 1 次）** 與 **完整矩陣（6 個可達 chat 模型名稱 × 原生 tool calling／結構化 JSON × 12 題 × 重複 3 次 = 432 runs）**。
- 完整矩陣輸出：`.run/p0-agent-probe/run-20261226T183759Z/`（`summary.json`、`comparison.md`、`comparison.csv`、`raw/` 每請求原始事件 JSON、`failure-samples.md`、`per-question.md`）。smoke 輸出：`.run/p0-agent-probe/smoke/`。
- **最重要發現**：
  - **結構化 JSON 模式表現最佳的是 Ollama `gemma3:27b`**：有效工具呼叫 **30/30**、工具名稱與順序 **30/30**、參數 Schema **30/30**、no-tool **6/6**、follow-up 成功 **27/30**、2 輪完整流程 p50 **11.1s**。但 Ollama 原生 `tools` 對此模型回 HTTP 400 `does not support tools`（36/36）。
  - **原生 tool calling 最可用的是 Ollama `granite4:small-h`**：有效呼叫 **30/30**、參數 Schema **30/30**、no-tool **6/6**、follow-up **30/30**；但工具名稱／順序僅 **18/30**（12/30 多叫了工具）、**3/30** 被啟發式標記可能捏造條號、流程 p50 **20.9s**。
  - **llama-server `gemma3:4b` 原生模式 30/30 完全不呼叫工具**（直接憑模型知識回答，甚至自稱「根據工具結果」）；JSON 模式僅 **9/30** ok_tool、**13/30** 有效呼叫（常見重複呼叫同一工具／5 次上限）。不適合作為 Agent 主模型。
  - **Ollama `gemma3:4b`**：原生 `tools` HTTP 400（不支援）；JSON 模式有效呼叫 **21/30**、ok_tool **9/30**、follow-up **24/30**，速度快（流程 p50 1.95s）但穩定性不足。
  - **Ollama `command-r:latest`**：原生呼叫參數全部不符 Schema（0/30，模型包成 `{"tool_name":..., "parameters":{...}}`）；JSON 模式有效呼叫 24/30、ok_tool 12/30。
  - **Ollama `phonon:latest`** 不是 chat 模型：兩模式皆 HTTP 400 `does not support chat`（36/36）；未來探測應以 chat capability 過濾，不能只看 `/v1/models`。
  - `x570` 在整個實測期間不可達（ConnectTimeout），以上皆為本機 MBP 模型結果；待 x570 恢復後需另跑一輪比較。
- **Pilot 30 baseline**：原 suite 有 6 題 `changes_requested` 導致 API 拒絕啟動；依 P0 規則未修改原題庫與未自動 seed，改以 **匯出 24 題 accepted 子集**建立衍生 suite 後執行 baseline（詳 §6）。
- **Holdout**：狀態 `pending_owner_authoring`；P0 代理未生成、未讀取正式題目（詳 §7）。
- **公開稽核**：`14dd857` 新增內容未發現新密碼／token／Email／內部 IP；`main` 既有 admin email 與內網 hostname 列為後續公開清理建議（詳 §8）。
- 全程未修改既有應用程式碼、`.env`、模型設定、Docker Compose、前端；唯一新增程式為 `scripts/agent_tool_probe.py`。

## 2. 方法與環境

### 契約與工具

- 12 題固定問題（`contracts/probe-questions.json`）：8 題單工具、2 題不應呼叫工具（q09/q10）、2 題需連續兩工具（q11：`search_law`→`search_judgment`；q12：`search_judgment`→`verify_citation`）。
- 3 個假工具（`contracts/probe-tools.json`，全部假回傳、不查正式資料）：`search_law`（含 enum `scope`）、`search_judgment`（含 enum `sort_by`、假回傳 `cited_articles` 讓第二步可接續）、`verify_citation`（含 enum `citation_type`）。
- 模式：`native`（OpenAI `tools` + `tool_choice:auto`）與 `json`（不送 tools，要求輸出 `{"tool":...,"arguments":{...}}`，無工具可回答；`"null"`／`"none"` 視為未呼叫）。
- 每題最多 **5 次**工具呼叫，支援單輪多 tool calls 與跨輪接續；`temperature=0`。
- 每個請求 **`max_tokens=512`**、絕對 wall-clock timeout **120s**（SSE 串流每 chunk 檢查，超時中止並保留已收事件）。
- 請求以 `stream=true` 進行，量測 TTFT（首個 content/tool_calls delta 與完整耗時）；失敗回退非串流並標 `ttft_ms=null`（本次矩陣無回退案例；HTTP 400 直接為錯誤）。
- Schema 驗證：required、type、enum、additionalProperties、空字串、空物件、arguments 非 JSON／非物件、缺必填、未知工具名。**嚴格拒絕 optional 欄位顯式 `null`**（見 §5 限制）。
- Follow-up 品質拆分：`tool_result_consumed`（工具結果送出後有成功回應）、`followup_nonempty_answer`、`referenced_tool_result`（含假回傳 `key_tokens` 任一）、`possible_fabrication`（回覆出現不在問題與假回傳中的條號／案號／項次，啟發式人工複核）；`followup_answer_ok` = 前三者皆真。
- 資源：Apple GPU `ioreg`（Device Utilization %、In use/Alloc system memory，**全系統**統計）、監聽程序樹 RSS 峰值、load average；本次無 NVIDIA GPU。GPU 取樣每 0.25s；取不到標 null。

### 端點與模型（實測時）

- `llama-server` `http://127.0.0.1:11436`：`gemma3:4b`（reachable）
- `ollama` `http://127.0.0.1:11434`：`gemma3:4b`、`phonon:latest`、`granite4:small-h`、`command-r:latest`、`gemma3:27b`（另有 bge embedding / reranker，已排除）
- `x570` `http://x570:11436`：unreachable（ConnectTimeout）
- 環境快照：`.run/p0-agent-probe/env.json`

### 判定口徑與限制

- 所有數字皆為**絕對次數／總數**（工具題 10 題 × 3 次 = 30；no-tool 2 題 × 3 次 = 6；總 36 runs／模型／模式）。
- `sequence_exact_match` 嚴格要求實際工具序列完全等於預期；重複或額外呼叫算 wrong_tool（非 ok_tool）。
- Follow-up 品質只看是否引用假回傳欄位，不評估法律語意正確性；`possible_fabrication` 為啟發式，需人工複核。
- Cold 定義為「該模型**首次成功**（HTTP 200 無 error）的初始回合」；原生模式先失敗的模型（Ollama gemma3 系列）其 cold 會落在 JSON 首跑；其餘為 warm。此口徑受模式順序影響，解讀需注意。
- Apple GPU 統計為全系統（其他程序亦計入），非模型專屬；RSS 為監聽程序樹峰值（含模型權重／執行程序）。
- 原 prompt 未特別要求精簡回答，`max_tokens=512` 為避免無界生成之上限；未測試其他 prompt 變體或 x570 模型。

## 3. Smoke 結果（2 模型 × 12 題 × 兩模式 × 重複 1 次）

執行：`--models llama-server:gemma3:4b,ollama:granite4:small-h --repeats 1 --timeout 120 --max-tokens 512`
輸出：`.run/p0-agent-probe/smoke/`（48 runs；30 非成功；`failure-samples.md` 8 筆節錄）。

| 模型 | 模式 | Valid call | Exact seq | Args schema | No-tool ok | False call | Follow-up ok | Flow p50 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| llama-server:gemma3:4b | native | 0/10 | 0/10 | 0/10 | 2/2 | 0/2 | 0/10 | 596 ms |
| llama-server:gemma3:4b | json | 4/10 | 5/10 | 4/10 | 1/2 | 1/2 | 6/10 | 3.65 s |
| ollama:granite4:small-h | native | 10/10 | 6/10 | 10/10 | 2/2 | 0/2 | 10/10 | 23.5 s |
| ollama:granite4:small-h | json | 8/10 | 4/10 | 8/10 | 2/2 | 0/2 | 3/10 | 11.5 s |

Smoke 驗證了串流 TTFT、schema、多輪（q11/q12）、GPU 取樣與逾時控制；修正 `max_tokens`／絕對逾時後完整矩陣無逾時卡死。Smoke 為重複 1 次，僅供腳本驗證，不作為模型能力結論；結論以 §4 完整矩陣為準。

## 4. 完整矩陣結果（所有可達 chat 模型 × 兩模式 × 12 題 × 3 次）

輸出：`.run/p0-agent-probe/run-20261226T183759Z/`；總 432 runs，306 非成功（144 為 phonon 非 chat、72+72 為 Ollama gemma3 原生不支援 tools 等）。

### 正確性（絕對次數；工具題分母 30、no-tool 分母 6）

| 模型 | 模式 | Valid call | Name/order | Exact seq | Args schema | No-tool ok | False call | Follow-up ok | consumed / nonempty / ref / fab | Consistency |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | ---: |
| llama-server:gemma3:4b | native | 0/30 | 0/30 | 0/30 | 0/30 | 6/6 | 0/6 | 0/30 | 0/30, 0/30, 0/30, 0/30 | 12/12 |
| llama-server:gemma3:4b | json | 13/30 | 25/30 | 13/30 | 13/30 | 3/6 | 3/6 | 22/30 | 30/30, 27/30, 22/30, 0/30 | 11/12 |
| ollama:gemma3:4b | native | 0/30 | 0/30 | 0/30 | 0/30 | 0/6 | 0/6 | 0/30 | 0/30 ×4（全 HTTP 400） | 12/12 |
| ollama:gemma3:4b | json | 21/30 | 24/30 | 24/30 | 21/30 | 3/6 | 3/6 | 24/30 | 30/30, 30/30, 24/30, 0/30 | 12/12 |
| ollama:phonon:latest | native | 0/30 | 0/30 | 0/30 | 0/30 | 0/6 | 0/6 | 0/30 | 0/30 ×4（全 HTTP 400） | 12/12 |
| ollama:phonon:latest | json | 0/30 | 0/30 | 0/30 | 0/30 | 0/6 | 0/6 | 0/30 | 0/30 ×4（全 HTTP 400） | 12/12 |
| ollama:granite4:small-h | native | 30/30 | 18/30 | 18/30 | 30/30 | 6/6 | 0/6 | 30/30 | 30/30, 30/30, 30/30, **3/30** | 12/12 |
| ollama:granite4:small-h | json | 24/30 | 24/30 | 15/30 | 24/30 | 6/6 | 0/6 | 12/30 | 24/30, 24/30, 12/30, 0/30 | 12/12 |
| ollama:command-r:latest | native | 0/30 | 18/30 | 18/30 | 0/30 | 6/6 | 0/6 | 30/30 | 30/30, 30/30, 30/30, 0/30 | 12/12 |
| ollama:command-r:latest | json | 24/30 | 27/30 | 27/30 | 24/30 | 6/6 | 0/6 | 21/30 | 30/30, 30/30, 21/30, 0/30 | 12/12 |
| ollama:gemma3:27b | native | 0/30 | 0/30 | 0/30 | 0/30 | 0/6 | 0/6 | 0/30 | 0/30 ×4（全 HTTP 400） | 12/12 |
| ollama:gemma3:27b | json | **30/30** | **30/30** | **30/30** | **30/30** | **6/6** | 0/6 | **27/30** | 30/30, 30/30, 27/30, 0/30 | 12/12 |

### 延遲、TTFT、資源（ms；GPU 為全系統取樣）

| 模型 | 模式 | First turn p50/p95 | Follow-up p50/p95 | TTFT first p50/p95 | TTFT follow-up p50/p95 | Flow p50/p95 | Cold first success / warm first turn p50 | GPU max util | Tokens | Errors 分類 |
| --- | --- | --- | --- | --- | --- | --- | --- | ---: | ---: | --- |
| llama-server:gemma3:4b | native | 516/2902 | — | 86/328 | — | 516/2903 | 1244 / 510 | 100% | 5,229 | miss_tool 30, ok_no_tool 6 |
| llama-server:gemma3:4b | json | 1201/1814 | 1438/2333 | 164/830 | 569/703 | 3429/8141 | — / 1201 | 100% | 100,522 | ok_tool 9, wrong_tool 14, max_tool_calls 3, invalid_args 4, ok_no_tool 3, false_tool 3 |
| ollama:gemma3:4b | native | 17/21 | — | — | — | 30/38 | — / — | 0% | 0 | http_error 36 |
| ollama:gemma3:4b | json | 1053/1640 | 800/1849 | 100/786 | 268/360 | 1948/4510 | 4590 / 1044 | 100% | 74,634 | ok_tool 9, wrong_tool 3, invalid_args 9, followup_failed 6, ok_no_tool 3, false_tool 3, miss_tool 3 |
| ollama:phonon:latest | native | 22/27 | — | — | — | 41/46 | — / — | 1% | 0 | http_error 36 |
| ollama:phonon:latest | json | 22/28 | — | — | — | 40/43 | — / — | 0% | 0 | http_error 36 |
| ollama:granite4:small-h | native | 3020/5131 | 9938/19926 | 2382/5030 | 835/2959 | 20890/24487 | 8497 / 2983 | 100% | 116,700 | wrong_tool 12, ok_tool 18, ok_no_tool 6 |
| ollama:granite4:small-h | json | 3288/6030 | 8172/20993 | 156/1901 | 1015/1199 | 13665/26731 | — / 3288 | 100% | 92,808 | miss_tool 6, wrong_tool 9, ok_tool 9, followup_failed 6, ok_no_tool 6 |
| ollama:command-r:latest | native | 6781/11573 | 3716/8477 | 6826/11733 | 1285/1783 | 11124/15359 | 26176 / 6723 | 100% | 70,866 | invalid_args 18, wrong_tool 6, ok_no_tool 6, miss_tool 6 |
| ollama:command-r:latest | json | 4268/12544 | 4375/6350 | 130/333 | 1995/3004 | 8662/16925 | — / 4268 | 100% | 61,575 | followup_failed 9, ok_tool 12, invalid_args 6, ok_no_tool 6, miss_tool 3 |
| ollama:gemma3:27b | native | 17/22 | — | — | — | 29/37 | — / — | 50% | 0 | http_error 36 |
| ollama:gemma3:27b | json | 4943/9352 | 7044/9624 | 425/4509 | 1844/2481 | 11142/20679 | 19275 / 4699 | 100% | 63,984 | followup_failed 3, ok_tool 27, ok_no_tool 6 |

RSS 峰值（監聽程序樹，含模型記憶體）：llama-server gemma3:4b 約 0.56–2.23 GB；Ollama 各模型依載入大小約 8.3–40.5 GB（`summary.json` 有每列 `rss_peak_bytes`）。詳細每題分佈：`per-question.md`；逐筆原始事件：`raw/`。

## 5. 關鍵發現與失敗案例（節錄；完整 12 筆見 `failure-samples.md`）

1. **Ollama gemma3 系列原生工具呼叫不支援**：`gemma3:4b` 與 `gemma3:27b` 原生模式全部 HTTP 400
   `{"error":{"message":"registry.ollama.ai/library/gemma3:27b does not support tools", ...}}`
   （`raw/ollama__gemma3_27b/native/q01-r1.json`）。需使用結構化 JSON 指令。
2. **llama-server gemma3:4b 原生模式直接回答、不呼叫工具**：工具題 30/30 miss_tool，q01 最終回答卻寫「根據工具結果，證券交易法第 157 條之 1 禁止『操縱證券交易』行為。」（`raw/llama-server__gemma3_4b/native/q01-r1.json`）— 沒有工具呼叫卻自稱根據工具結果，且內容與事實不符。
3. **JSON 模式重複呼叫同一工具（llama-server gemma3:4b）**：q02 連續呼叫 `search_law` 兩次（`raw/llama-server__gemma3_4b/json/q02-r1.json`，wrong_tool 3/3）；q05 5 次重複呼叫達 max_tool_calls（3/3）。q05 followup 空回答；q06 參數 `court: null` 被嚴格 schema 判 `wrong_type`（1/3）。
4. **False tool call（no-tool 題）**：llama-server gemma3:4b json q10（天氣）呼叫 `search_law(query="台北 天氣")`（3/3）；Ollama gemma3:4b json 同樣 q10 誤呼叫 3/3；其他模型 no-tool 0 誤呼叫。
5. **command-r 原生參數格式不符**：18/30 呼叫把參數包成 `{"tool_name":"search_law","parameters":{"article_no":"第 157 會 1 ","law_name":"貴務交易法","query":"","scope":""}}`，造成 `missing_required:query`、`unexpected_property:tool_name/parameters`、空字串，args schema 0/30（例：`raw/ollama__command-r_latest/native/q01-r1.json`）。
6. **command-r JSON follow-up 未引用工具結果**：q01 參數文字亂碼但 schema 通過，最後回答只有「（探測用假資料，非真實條文內容）」→ `followup_failed` 9/30（q01、q03、q08；`raw/ollama__command-r_latest/json/q01-r1.json`）。
7. **granite 原生可能捏造條號**：q04 三次回答都出現假回傳／題目未提供的「第150條」「第151條」（`possible_fabrication` 3/30；`raw/ollama__granite4_small-h/native/q04-r1.json`）；JSON 模式雖有 24/30 有效呼叫，但 follow-up 只有 12/30 引用工具結果（consumed 24/30、nonempty 24/30、ref 12/30）。
8. **phonon 不是 chat 模型**：兩模式 36/36 HTTP 400 `"phonon:latest" does not support chat`（`raw/ollama__phonon_latest/json/q01-r1.json`）。`/v1/models` 會列出它，需以 probe／capabilities 過濾。
9. **gemma3:27b JSON 最穩定**：30/30 有效呼叫、30/30 精確順序與 Schema、27/30 ok_tool；3 個 followup_failed 是引用欄位未檢出（如 q01），非死當。
10. **Schema 邊界**：本次實測 0 次逾時（`max_tokens=512` 與絕對逾時生效）；Schema error 種類：`wrong_type`（llama json 12、ollama gemma3:4b json 9；多為 optional 欄位 `null`）、`arguments_not_object`（llama json 5）、`missing_required`（command-r native 30）、`unexpected_property`（command-r native 30、command-r json 6）。若放寬 optional `null`，llama-server json 的 4/30 invalid_args 中部分可能轉為通過，但仍顯著低於 gemma3:27b json，不影響主結論；報告保留嚴格口徑並註明。

## 6. Pilot 30 Baseline 與資料狀態

- **原始 `Pilot 30` suite（id=1, version=2, 30 items, frozen）無法直接啟動**：`POST /api/benchmark/runs` 回 422 `題庫包含尚未驗收或已過期的題目`，6 題為 `changes_requested`（公開收購申報義務、公司法負責人、公司法資本額、期貨交易法期貨交易、投信投顧法許可、刑法竊盜）。依 P0 政策**未修改原題庫、未執行 seed、未核准該 6 題**；原始失敗存證：`.run/p0-agent-probe/pilot30/start-error.json`、`original-not-ready.json`。
- **另一個阻礙**：`.env` 的 `LLM_URL` 指向目前不可達的 `x570:11436`；benchmark 的模型能力探測只看 `LLM_URL`，因此 live API（即使對衍生 suite）回 422「llama-server 沒有支援 chat 的 LLM 模型」。P0 未改任何設定；改以同一份既有 `BenchmarkManager` 在程序內執行，僅將 Settings 的 LLM/Embedding URL **在記憶體中**替換為 `.env` 已設定的本機 fallback（`127.0.0.1:11436`／`11437`），執行完即結束，不寫回設定；紀錄於 `.run/p0-agent-probe/pilot30/direct-run.log`。
- **Baseline 執行結果**：見 `specs/014-agent-readiness/baseline.md` 與 `.run/p0-agent-probe/pilot30/`（`run.json`、`summary.json`、`summary.md`）。

- **Baseline 執行結果**（詳 `.run/p0-agent-probe/pilot30/summary.md` 與 `specs/014-agent-readiness/baseline.md`）：
  - 衍生 suite：`Pilot 30 accepted subset (24) - P0 baseline`（id=6、version=2、frozen、24 accepted items）
  - `run_id=5f0aa290aea745abaa75be0ceb42566d`、status `success`、24/24 cases（0 failed／0 skipped）、約 4m57s
  - config：llm `gemma3:4b`、embedding `bge-m3`、top_k 4、score_threshold 0.35、enable_law_retrieval true、repeats 1、`judge_enabled=false`（API 自動停用：無第二個 chat judge 模型）；config_hash `daa60e17c615b2c6826fb948ea4cac345044f8f33f80fc74a23ba1a3762c1d1d`
  - index version：version_id=7、physical collection `judgments_v005`、alias `judgments_current`、embedding `bge-m3@v1`、dimension 1024、documents 4,714,967
  - 指標：law_recall **1.0**（gate pass）；article_recall **0.0**（gate fail；`retrieved_articles` 全空）；citation_valid_rate **0.25**（6/24；gate fail）；judgment_recall／refusal_accuracy null（此 suite 無此指標）；duration p50 **12,082 ms**、p95 **13,663 ms**（p95 gate pass ≤15,000）；**gate 總結果 fail（2 項 fail）**
  - 階段：`rag.answer_question` p50 12,073 ms；`rag.llm_request` p50 8,155 ms；`rag.rerank` mean 3,092 ms（log 顯示 x570 ConnectTimeout 與本機 11435 ReadTimeout，與 3s timeout 一致）；`rag.qdrant_search` p50 245 ms；`rag.embed_query` p50 140 ms
  - 品質觀察：24 題 `answer_source` 全 `llm`；判決 `citations` 0 筆；`law_sources` 22 題 1 筆、2 題 3 筆；`retrieved_articles` 全空；以上為既有 benchmark 對目前版本如實輸出，未調整設定或改分。P0 僅建立 baseline，不修 pipeline。
  - 對 `.env` 與模型設定零修改；上述執行使用既有 `BenchmarkManager` 在獨立程序、僅在記憶體替換 fallback 端點，不寫回設定（`direct-run.log` 有記錄）。

- **衍生 suite**：`Pilot 30 accepted subset (24) - P0 baseline`（id=6、version=2、frozen，24 accepted items）；原始 suite 完全未改。是否保留此衍生 suite 由維護者決定（可 soft delete 或留作後續開發用）。

## 7. Holdout 狀態

- 狀態檔：`.run/p0-agent-probe/holdout-status.json` → `status: pending_owner_authoring`、題數 0、圖譜題 0（尚未由維護者提供內容／metadata）。
- 清單：`.run/p0-agent-probe/holdout-owner-checklist.md`。要求：≥20 題（目標 24）、3–4 題圖譜題型、證券交易法同一語料子集、標準答案由原始判決／PostgreSQL 查詢並人工核對（**不得由 Neo4j 圖譜產生**）、存放 repo 外 `~/judgment-holdout/v1/`、凍結版本 hash。
- P0 代理未生成、未讀取、未寫入任何正式 holdout 題目或答案到 repo／log／prompt。
- 規則：模型／Prompt 調校只用 Pilot 30 等 dev 題；holdout 留 P3 最終評估，結果報絕對題數。

## 8. 公開內容稽核摘要（`.run/p0-agent-probe/public-audit.md`）

- `af31e1e..14dd857` 新增行掃描：未發現真實金鑰／token／密碼／JWT／Slack webhook；1 個誤報（`api.js` 內 `token = adminTokenForRequest` 變數名）。
- 新增行無新 Email、無新內部 IP；40 處專案內部主機名或公開域名（`x570`、`judgment.ragdemo.win`、`api-mbp.ragdemo.win`）與本機路徑提及，屬公開拓撲資訊。
- `main` 既有公開內容已含 `GOOGLE_ALLOWED_EMAILS=solo4study@gmail.com`（`.env.example`、`config.py`、`tests`）與 hostnames；非 `14dd857` 新增，但建議公開展示前另開清理 PR（改用範例地址／範例主機名），不在 P0 擅自修改。

## 9. 可重跑指令與產物位置

```bash
cd /Users/leesolomon/projects/judgment-p0
PY=/Users/leesolomon/projects/judgment/.venv/bin/python

# self-test & smoke
$PY scripts/agent_tool_probe.py --self-test
$PY scripts/agent_tool_probe.py \
  --models llama-server:gemma3:4b,ollama:granite4:small-h \
  --modes native,json --repeats 1 --timeout 120 --max-tokens 512 \
  --output-dir .run/p0-agent-probe/smoke

# 完整矩陣（注意：跑完約 45 分鐘）
$PY scripts/agent_tool_probe.py \
  --modes native,json --repeats 3 --timeout 120 --max-tokens 512 \
  --output-dir .run/p0-agent-probe/run-<UTC timestamp>
```

- 探測腳本：`scripts/agent_tool_probe.py`
- 合約：`specs/014-agent-readiness/contracts/probe-*`
- Smoke：`.run/p0-agent-probe/smoke/`
- 完整矩陣：`.run/p0-agent-probe/run-20261226T183759Z/`（`summary.json`、`comparison.md`、`comparison.csv`、`per-question.md`、`failure-samples.md`、`raw/`）
- Baseline：`.run/p0-agent-probe/pilot30/`
- 基線與稽核：`.run/p0-agent-probe/baseline.md`、`env.json`、`public-audit.md`
- 決策：`specs/014-agent-readiness/decision.md`（Pending review）
