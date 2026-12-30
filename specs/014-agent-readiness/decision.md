# P1 技術選型決策紀錄（P0 產出）

**Feature**: `014-agent-readiness`
**Date**: 2026-12-27
**Status**: **Pending review**（P0 結束閘門；未核准前不建立 P1 feature、不改 `src/judgment/`）

## 決策摘要

**建議 P1 採用「結構化 JSON 工具協議（structured JSON tool protocol）＋ Ollama `gemma3:27b` 為主模型」，原生 tool calling 先以 `granite4:small-h` 作實驗性次選；既有 RAG 路徑保留為預設與 fallback，以設定開關切換 Agent。**

- 不導入 LangGraph／外部框架；P1 先寫 Python 原生工具迴圈（最多 5 次工具呼叫＋整體逾時），重用既有法規／判決／引用驗證函式。
- Agent 執行前必須嚴格驗證工具名稱與 JSON Schema；解析失敗、未知工具、參數錯誤、重複呼叫、查無依據時不得假裝成功，走拒答或退回既有 RAG。
- 模型呼叫層以既有 `llm_backends` 包裝（可切換 `gemma3:27b` JSON 協議／`granite4:small-h` 原生），不把模型名稱寫死在 agent 核心。

## 證據摘要（完整見 `report.md` §4；全部絕對次數）

| 模型 | 模式 | Valid call | Exact seq | Args schema | No-tool ok | Ok tool | Follow-up ok | Flow p50 | 判斷 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| ollama:gemma3:27b | json | **30/30** | **30/30** | **30/30** | **6/6** | **27/30** | **27/30** | **11.1 s** | 最佳主模型（JSON 協議） |
| ollama:granite4:small-h | native | **30/30** | 18/30 | **30/30** | **6/6** | 18/30 | **30/30** | 20.9 s | 唯一可用原生；12/30 多叫／錯序、3/30 捏造旗標 |
| ollama:granite4:small-h | json | 24/30 | 15/30 | 24/30 | 6/6 | 9/30 | 12/30 | 13.7 s | JSON 較不穩（引用工具結果低） |
| ollama:gemma3:4b | json | 21/30 | 24/30 | 21/30 | 3/6 | 9/30 | 24/30 | 1.95 s | 快但 false_tool/invalid_args 多，不宜當主模型 |
| llama-server:gemma3:4b | json | 13/30 | 13/30 | 13/30 | 3/6 | 9/30 | 22/30 | 3.43 s | 重複呼叫／5 次上限常見，不建議 |
| llama-server:gemma3:4b | native | 0/30 | 0/30 | 0/30 | 6/6 | 0/30 | 0/30 | 0.52 s | 完全不呼叫工具，直接憑模型知識回答（含幻覺） |
| ollama:command-r:latest | json | 24/30 | 27/30 | 24/30 | 6/6 | 12/30 | 21/30 | 8.66 s | 中等；follow-up 引用與參數問題 |
| ollama:command-r:latest | native | 0/30 | 18/30 | 0/30 | 6/6 | 0/30 | 30/30 | 11.1 s | 參數被包成 tool_name/parameters，不相容 |
| ollama:gemma3:4b / 27b | native | 0/30 | 0/30 | 0/30 | 0/6 | 0/30 | 0/30 | 0.02–0.03 s | Ollama 回 HTTP 400 `does not support tools` |
| ollama:phonon:latest | both | 0/30 | 0/30 | 0/30 | 0/6 | 0/30 | 0/30 | 0.04 s | 非 chat 模型（HTTP 400 `does not support chat`），應排除 |
| x570 | — | — | — | — | — | — | — | — | 實測期間不可達；恢復後需補測 |

補充：`gemma3:27b` JSON 模式 follow-up 3 次失敗皆為回答未引用假回傳關鍵欄位（涉及 q01 等），不代表會拒答或崩潰；`granite4:small-h` native `possible_fabrication` 3/30 為同一題 q04 重複三次。所有模型互相重複性 12/12（或 llama json 11/12），無隨機死當；差異主要來自工具協議格式與 follow-up 品質。

## 為什麼選這個方案

1. **只有 `gemma3:27b` 的 JSON 協議在 3 次重複下達到 30/30 工具名稱／順序／Schema**，是唯一可直接支撐 P1「可靠工具呼叫」的選擇；原生 API 在 Ollama 對此模型不支援，但結構化 JSON 指令表現穩定。
2. `granite4:small-h` 是唯一原生 tool calling 可用者（30/30 合法呼叫、30/30 參數），可作為原生路徑／備援或未來比較組；但 12/30 額外／錯序呼叫與 3/30 捏造旗標，不宜單獨作為可靠度保證。
3. `gemma3:4b`（llama-server 與 Ollama）皆不足以當主模型：llama native 0/30 呼叫，json 重複呼叫／5 次上限；Ollama json 有 3/6 false tool calls 與 9/30 invalid_args。可作為低成本 fallback 實驗，不列入 P1 預設。
4. `command-r` 原生格式不相容（args 0/30），JSON 模式可靠性中等（ok_tool 12/30）；保留作比較不選為主。
5. 成本／延遲：`gemma3:27b` JSON 完整流程 p50 11.1s、p95 20.7s，單輪 TTFT p50 0.42s（首跑 cold 19.3s），比 4b 慢但仍在可接受研究型互動範圍；P0 已量測，不需另行猜測。

## P1 實作必須遵守的設計約束（來自 P0 失敗模式）

1. **工具協議**：使用嚴格 JSON 輸出（可解析 code fence、處理 `"null"` 字串）；工具呼叫參數必須先過 JSON Schema（required/type/enum/additionalProperties）才執行；未知工具、空字串、null/缺參數直接拒絕或要求模型修正，不執行。
2. **步數與逾時**：每題總工具呼叫上限 5 次、每請求 timeout（參考 120s）＋流程總逾時；重複呼叫同一工具超過一次需有理由或視為失敗（P0 觀察到 llama/gemma 常重複）。
3. **No-tool guard**：q09/q10 觀察到 3/6 false_tool（llama json、ollama gemma3:4b json）；P1 需以問題分類／系統提示與後處理避免天氣等無關問題誤叫工具。
4. **Follow-up 驗證**：工具結果回傳後必須檢查最終回答是否引用工具結果關鍵欄位（法規／條號／案號）；未引用不得標示成功，查無依據時拒答，不可只因為有文字回答就視為完成。
5. **不得捏造**：保留 `possible_fabrication` 類比檢查（回答出現未在工具結果的條號／案號），P1 需在引用稽核流程處理。
6. **Fallback**：模型／工具失敗時退回既有 RAG 路徑；保持 `RAG_AGENT_ENABLED`（名稱待 P1 spec 決定）預設關閉或可切換，既有 `/api/rag/*` 行為不變。
7. **模型能力探測**：`/v1/models` 不足以判定 chat／tools 能力（phonon、Ollama gemma3 系列）；P1／P3 需能力快取並回報 `does not support tools/chat` 原始錯誤。
8. **x570 待測**：x570 在 P0 全程逾時；P1 前／後若恢復，需用同一合約補跑比較再決定是否切換主機。

## 待維護者決定的事項

1. **核准 / 修改 `decision.md`**：是否採用上述 P1 路徑（gemma3:27b JSON 協議為主 + granite4:small-h 原生次選）？
2. **Pilot 30 baseline 資料**：原 Pilot 30 有 6 題 `changes_requested` 導致無法直接啟動；P0 未改原題庫，另建衍生 suite id=6（名稱 `Pilot 30 accepted subset (24) - P0 baseline`，24 題 accepted，原 suite 未動）並在其上完成 baseline。請決定：(a) 保留衍生 suite 作為開發 baseline，或 (b) 清理原 Pilot 30 的 6 題（人工驗收／移除）後重新跑原 suite；(c) 刪除衍生 suite。詳 `report.md` §6 與 `.run/p0-agent-probe/pilot30/`。
3. **Holdout**：目前 `pending_owner_authoring`；P3 前需由維護者於 repo 外完成 ≥20 題（目標 24、3–4 題圖譜題、證券交易法子集、原始判決／PostgreSQL 人工核對，不得由圖譜產生）。
4. **公開 repo 清理**（非 P0 阻擋）：`main` 既有 admin email（`GOOGLE_ALLOWED_EMAILS`）與內網 hostname 建議另開 PR 改範例值。
5. **Schema 嚴格度**：本次對 optional 欄位顯式 `null` 採嚴格拒絕；若 P1 想放寬，需在 P1 spec 明定 nullable 規則（不影響主結論）。

## 核准欄位

- 決策： ☐ Approve（照建議） ☐ Approve with changes（請註明） ☐ Reject（另議）
- 核准者：
- 日期：
- 備註：
