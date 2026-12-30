# Pilot 30 Baseline（P0）

**Date**: 2026-12-27
**Baseline commit**: `14dd857005ab36a6c1820f9273dbc2a65a788dc2`
**Status**: 完成（衍生 24 題 accepted 子集）；原始 Pilot 30 被 6 題 changes_requested 阻擋，未修改原題庫

## 結果摘要

- **原始 `Pilot 30` suite（id=1, v=2, 30 items）**：`POST /api/benchmark/runs` 回 422「題庫包含尚未驗收或已過期的題目」；6 題 `changes_requested`（證券交易法公開收購申報、公司法負責人、公司法資本額、期貨交易法期貨交易、投信投顧法許可、刑法竊盜）。未 seed、未核准、未修改原 suite（失敗證據：`.run/p0-agent-probe/pilot30/start-error.json`、`original-not-ready.json`）。
- **端點阻礙**：live `.env` 的 `LLM_URL=http://x570:11436` 不可達；benchmark 模型能力探測只看 primary 導致 API 422「llama-server 沒有支援 chat 的 LLM 模型」。改用既有 `BenchmarkManager` 於獨立程序執行，並**僅在記憶體中**使用 `.env` 既設 fallback 端點（LLM `127.0.0.1:11436`、Embedding `127.0.0.1:11437`），不寫回設定（`.run/p0-agent-probe/run_pilot30_direct.py`）。
- **衍生 suite**：`Pilot 30 accepted subset (24) - P0 baseline`，id=6、version=2、frozen、24 items accepted（原 suite 未動；保留／刪除待維護者決定）。
- **Run**：`run_id=5f0aa290aea745abaa75be0ceb42566d`，status `success`，24/24 cases（0 failed／0 skipped），約 4m57s（19:25:08Z → 19:30:05Z）。
- **Config**：llm `gemma3:4b`、embedding `bge-m3`、top_k=4、score_threshold=0.35、enable_law_retrieval=true、repeats=1、judge_enabled=false（API 自動：無第二 chat 模型）；config_hash `daa60e17c615b2c6826fb948ea4cac345044f8f33f80fc74a23ba1a3762c1d1d`。
- **Index version**：version_id=7、physical_collection=`judgments_v005`、alias=`judgments_current`、embedding `bge-m3@v1`、dimension=1024、documents=4,714,967、indexed=4,714,967。
- **指標**：
  - law_recall **1.0**（gate pass ≥0.75）
  - article_recall **0.0**（gate fail ≥0.7；`retrieved_articles` 全空）
  - citation_valid_rate **0.25**（6/24；gate fail ≥0.95）
  - judgment_recall / refusal_accuracy：null（此 suite 無此指標，gate skipped）
  - judge_overall / human_overall：null（judge disabled；未做人工評分）
  - duration p50 **12,082 ms**、p95 **13,663 ms**（p95 gate pass ≤15,000）；總耗時 295,608 ms
  - gate 總結果：**fail（2 項 fail：article_recall、citation_valid_rate）**
- **階段耗時**：`rag.answer_question` p50 12,073 ms；`rag.llm_request` p50 8,155 ms；`rag.rerank` mean 3,092 ms（log 有 x570 ConnectTimeout + 本機 11435 ReadTimeout，與 `RERANK_TIMEOUT_SECONDS=3` 一致）；`rag.qdrant_search` p50 245 ms；`rag.embed_query` p50 140 ms。
- **品質觀察**：24 題 answer_source 全為 `llm`、判決 citations 0 筆、依法規來源 22 題 1 筆／2 題 3 筆；`retrieved_articles` 全空使 article_recall=0；citation_valid_rate 6/24。以上為既有 benchmark 對目前版本的如實輸出，未調分。P0 只建立 baseline，不修 pipeline。
- **產物**：`.run/p0-agent-probe/pilot30/`（`run.json`、`summary.json`、`summary.md`、`direct-run.log`、`derived-suite-*.json`、`original-not-ready.json`、`start-error.json`）。
- **範圍註記**：此為 dev／回歸 baseline（24 題 accepted 子集），不是 holdout；後續與證券交易法圖譜比較時，證券交易法題目與其他法律需分開計分。x570 恢復後需以原始 30 題或經維護者處理的 suite 重跑，不應直接拿本衍生結果當正式 30 題成績。
