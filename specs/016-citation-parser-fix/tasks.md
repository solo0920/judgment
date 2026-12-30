---
description: "Task list for 016 Citation Parser Missing-Pattern Fix"
---

# Tasks: Citation Parser Missing-Pattern Fix

**Input**: Design documents from `/specs/016-citation-parser-fix/`

**Prerequisites**: `spec.md`、`plan.md`、`contracts/citation-item.schema.json`、`checklists/requirements.md`（皆已建立）；**本階段只準備實作，尚未修改程式碼／資料庫**。

**Tests**: 新增 parser／RAG 相容性測試、200 篇 dev 回歸、未看過驗收樣本人工審閱；無需前端改動。

**Organization**: 依 spec.md 的 User Stories；200 篇只作 dev；最終驗收另抽未看過判決。所有任務須等維護者核准 016 規劃後才開始實作。

> **Agent 自我驗收閘門**：`T###` 任務只有在實作、測試與 agent 自驗通過後才可由 agent 勾選 `[x]`；未完成的 `tasks.md` 會先列在「尚未實作」分頁並逐項提供「實作」按鈕，全部 `T###` 完成後該 feature 文件才會移到「人工驗收」；`G###` follow-up 不計入閘門。

## Format: `[ID] [P?] [Story] Description`

- **[P]**: 不同檔案、可並行
- **[Story]**: 對應 spec.md User Story
- `[HUMAN]` 表示需人工審閱或簽核

## Path Conventions

- Parser：`src/judgment/judgment_import.py`、`src/judgment/judgment_citations.py`
- 測試：`tests/test_judgment_import.py`、`tests/test_judgment_citations.py`、`tests/test_citation_parser_fix.py`
- 稽核／重抽：`scripts/audit_citation_parser.py`、`scripts/reextract_citations.py`（名稱依實作微調）
- 輸出：`.run/citation-graph/`（gitignored）
- 規格與契約：`specs/016-citation-parser-fix/`

---

## Phase 1: Setup / Sealed Samples（實作第一步；先不讀驗收全文）

- [x] T001 建立 200 篇 dev sample manifest（重現 seed `20261227` 四層各 50；儲存 jids、strata、來源 SQL 與 hash 到 `.run/citation-graph/parser-audit/dev-sample-v1.json`）；確認與既有 `summary.json` 計數一致
- [x] T002 建立未看過 acceptance sample manifest：新 seed、排除 dev 200 jids；**召回率 30 篇優先從原始資料（raw.parquet／raw archive）搜尋含白名單法規全名的判決挑選，以涵蓋舊 parser 未匯入 PostgreSQL 的整篇漏抓**；precision 50 條來源亦取自未看過判決且與 recall 30 篇不重複；若第一版先只用 PostgreSQL，manifest 與報告必須明示範圍限舊 parser 已匯入判決。保存 manifest/hash，**parser 候選凍結前不得讀取 full_text**，不得把 jids 當調參材料
- [x] T003 驗證 `contracts/citation-item.schema.json` 欄位（`source_text`、`source_start`、`source_end`）與 `spec.md`／`plan.md` 一致；準備後續測試 helper 驗證 offset invariant

## Phase 2: Parser Core（US1）

- [x] T004 在 `src/judgment/judgment_import.py` 實作 normalized-text-to-original offset map（NFKC＋去空白後仍可回推原文區間）；新增單元測試覆蓋空白、全半形、NFKC 展開與多字元替換
- [x] T005 擴充 `ARTICLE_PATTERN`／`extract_citations()` 與 `src/judgment/judgment_citations.py` 的 `article_match_key()`：支援 `第157條之1`、`第157之1條`、`第157-1條` 並統一為同一 canonical article key；確認 lookup 與 dedupe 一致
- [x] T006 實作相鄰並列（`第125條、第136條之1`、`第29條及第29條之1`）與跨項／款並列（`第171條第1項第1款、第179條`、`第178條第1項第4款及第179條第1項`）；正確繼承同法規、保留項／款 modifier 作驗證但不拆成錯誤條號，遇新法規／句界停止。必測：並列後無項／款、並列後重新指定項／款、同句出現另一法規、跨句後新條號
- [x] T007 實作篇內簡稱解析：`下稱`／`以下簡稱`／`簡稱`（含括號／引號／空白）、`全稱→簡稱` map 只在同篇內且定義後生效；支援 `證券交易法（下稱證交法）第171條` 與後續 `證交法第179條`；衝突／未定義／非白名單 alias 不猜測
- [x] T008 實作 `同法` 回溯與誤抓防護：只追溯同一句／可確定最近白名單法規；非白名單法規與不確定邊界不解析；排除「合同法」「相同法」等詞語誤抓；確認 `公平交易法（下稱公平法）` 等白名單簡稱可正確使用
- [x] T009 在 `CitationItem` 輸出加入 `source_text`、`source_start`、`source_end`，保證 `source_text == full_text[source_start:source_end]`、offset 為原文 0-based code point；同一 `(law_name, normalized article_no)` 不同位置／寫法只保留最先出現的一筆。必測 Unicode 邊界：全形／半形、NFKC 多字元展開或合併、移除空白、相鄰引用切分、去重保留首次原文位置
- [x] T010 更新 `src/judgment/judgment_citations.py` 的 RAG 相容層：確認 `law_citations_for_record`／`_build_citations` 等既有 public payload 與 prompt 不含意外的 `source_*` 欄位、不改變既有鍵與順序；新增測試鎖定舊 API 相容性

## Phase 3: Dev Regression & Parser Audit（US1／US3）

- [x] T011 新增 `tests/test_citation_parser_fix.py`：覆蓋全部合成案例（含負面誤抓）、alias 不跨判決、重複位置去重、source offset invariant、`citation_count` 仍為去重引用數
- [x] T012 建立 `scripts/audit_citation_parser.py`（或同等工具）：對 dev 200 manifest 輸出 before/after 各類 metrics（原始四類＋簡稱＋跨項款）、新增誤抓分類與 examples；不改 PostgreSQL；核對 200 篇 baseline 與新結果
- [x] T013 依 T012 結果修正殘留漏抓／誤抓；只有 dev 樣本可用於調校；重跑 T011／T012 並保存 dev audit report 到 `.run/citation-graph/parser-audit/post-fix/`

## Phase 4: Re-extraction Scope & Dry-run（US2）

- [x] T014 實作展示子集全文候選搜尋：**從原始 `raw.parquet`／raw archive 找候選判決，包含舊 parser 完全未匯入 PostgreSQL 的判決**，並列入重抽後的新增匯入清單；不可只搜 PostgreSQL `full_text` 或舊 `citations`／`matched_laws`。若第一版不做 raw 匯入，必須在規格與展示頁明確標示「範圍限舊 parser 已匯入判決」。記錄查詢條件、耗時與候選數；**quality sample manifest 由 016 依 015 已核准抽樣規則產生並封存**（記錄 seed、SQL、priority、jid、快照時間與 hash），015 後續只能使用此封存 manifest，不得重新抽樣改變驗收母體
- [x] T015 建立 `scripts/reextract_citations.py`：`--scope quality_sample_v1|demo_securities_v1`、`--manifest`、`--dry-run`、`--apply`、`--backup-dir`、`--report-dir`；先完成 dry-run，輸出 before/after citations、matched_laws、citation_count、各 pattern 增量、範例，以及 `matched_laws` 變更對 Qdrant 索引的影響清單（哪些判決 payload／嵌入文字含 matched_laws 需要後續重建）；不改 DB
- [x] T016a 實作 apply／backup／rollback 程式與測試：在**專用測試 DB**驗證只更新 manifest 指定 `jid` 的 `citations`、`matched_laws`、`matched_laws_text`、`citation_count`；不改 `full_text`、`content_hash`、其他欄位；計算並輸出 `citations_hash`／`parser_version` 供下游同步；備份舊值並驗證 rollback；不碰正式 DB
- [x] T016b（**最後才執行**）只有在 T018、T020 人工驗收通過、T015 dry-run 報告經核准且 T016a 測試通過後，才允許對正式 PostgreSQL 執行 manifest 範圍 apply；apply 後驗證備份／rollback 可用，且不碰全量 4,714,967 筆
- [x] T017 在測試 DB／測試資料驗證 dry-run、apply 範圍、rollback、重跑冪等；確認 quality sample 與 demo subset 的輸出可交付 015，且不污染其他列

## Phase 5: Acceptance Review（US3；未看過樣本）

- [x] T018 [HUMAN] 凍結 parser 候選（commit/版本）後才打開 acceptance sample：執行 30 篇人工全文召回率審閱（目標 ≥90%）與 50 條引用原文精確率審閱（目標 ≥48/50）；逐筆保存分子／分母、漏抓原因與新增誤抓分類
- [x] T019 若未達門檻或發現新增誤抓：只在 dev 樣本修正，再重新封存新的未看過 acceptance split 重驗；不得修改已看過的驗收答案或降低門檻
- [x] T020 確認 `source_text`／offset 可回查原文、同引用不重複、RAG public payload／prompt 無退化；撰寫 `.run/citation-graph/acceptance/parser-report.md` 並由人工簽核
- [x] T021 執行完整 `uv run pytest -q`、`uv run ruff check .` 與相關既有 RAG／import 測試；確認沒有修改 015／Neo4j／Docker／前端 UI；保存 016 交接摘要供 015 重抽使用

## Follow-up（016 驗收後才可開始）

- [ ] G001 015 實作只能使用 016 驗收通過後的重抽 citations；015 仍維持 015 的 sample／demo 兩個 Neo4j 容器與 profile guard
- [ ] G002 後續 Agent spec（原規劃 017）前確認 P0 Ollama 與正式 llama-server runtime；018 Power BI 另案
- [ ] G003 若之後要全量重抽 4,714,967 筆，另開獨立變更／backfill 計畫，不在 016 第一版範圍

## Dependencies & Execution Order

- T001–T003 → T004–T010（parser 核心）→ T011–T013（dev 回歸）→ T014–T015（raw 候選與 dry-run）→ T016a（apply 程式於測試 DB）→ T018–T020（未看過驗收與簽核）→ T016b（正式 DB apply，僅最後人工核准後）→ T021。
- T002 驗收 manifest 必須在 T018 前保持未讀全文；T018 前不得以驗收樣本調參。Recall 樣本優先來自 raw 資料，以涵蓋未匯入資料庫的整篇漏判；若用 DB 抽樣需明示範圍。
- T014 全文候選查詢需先確認唯讀效能；T016a 不可連正式資料庫；T016b 是明確 opt-in，需在 T015 dry-run、T018、T020 人工核准後才執行。
- 016 產生並封存 quality sample manifest 後，015 不得重新抽樣；`matched_laws` 變更對 Qdrant 索引的影響列在 T015 報告，不自動重建索引。
- T018 可由人工與代理協作準備表格，但最終判定與 T020 簽核必須人工完成。
- 本階段（規格／準備）不執行任何 T 任務，不修改 parser、DB、Docker 或 015。
