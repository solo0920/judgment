---
description: "Task list for 016 Citation Parser Missing-Pattern Fix"
---

# Tasks: Citation Parser Missing-Pattern Fix

**Input**: Design documents from `/specs/016-citation-parser-fix/`

**Prerequisites**: `spec.md`、`plan.md`、`contracts/citation-item.schema.json`、`checklists/requirements.md`（皆已建立）；**本階段只準備實作，尚未修改程式碼／資料庫**。

**Tests**: 新增 parser／RAG 相容性測試、200 篇 dev 回歸、未看過驗收樣本人工審閱；無需前端改動。

**Organization**: 依 spec.md 的 User Stories；200 篇只作 dev；最終驗收另抽未看過判決。所有任務須等維護者核准 016 規劃後才開始實作。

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

- [ ] T001 建立 200 篇 dev sample manifest（重現 seed `20261227` 四層各 50；儲存 jids、strata、來源 SQL 與 hash 到 `.run/citation-graph/parser-audit/dev-sample-v1.json`）；確認與既有 `summary.json` 計數一致
- [ ] T002 建立未看過 acceptance sample manifest：新 seed、排除 dev 200 jids、依 metadata 分層抽出足夠判決；分成 recall 30 篇與 precision 50 條來源（來源判決不與 recall 重複）；保存 manifest/hash，**parser 候選凍結前不得讀取 full_text**，不得把 jids 當調參材料
- [ ] T003 驗證 `contracts/citation-item.schema.json` 欄位（`source_text`、`source_start`、`source_end`）與 `spec.md`／`plan.md` 一致；準備後續測試 helper 驗證 offset invariant

## Phase 2: Parser Core（US1）

- [ ] T004 在 `src/judgment/judgment_import.py` 實作 normalized-text-to-original offset map（NFKC＋去空白後仍可回推原文區間）；新增單元測試覆蓋空白、全半形、NFKC 展開與多字元替換
- [ ] T005 擴充 `ARTICLE_PATTERN`／`extract_citations()` 與 `src/judgment/judgment_citations.py` 的 `article_match_key()`：支援 `第157條之1`、`第157之1條`、`第157-1條` 並統一為同一 canonical article key；確認 lookup 與 dedupe 一致
- [ ] T006 實作相鄰並列（`第125條、第136條之1`、`第29條及第29條之1`）與跨項／款並列（`第171條第1項第1款、第179條`、`第178條第1項第4款及第179條第1項`）；正確繼承同法規、保留項／款 modifier 作驗證但不拆成錯誤條號，遇新法規／句界停止
- [ ] T007 實作篇內簡稱解析：`下稱`／`以下簡稱`／`簡稱`（含括號／引號／空白）、`全稱→簡稱` map 只在同篇內且定義後生效；支援 `證券交易法（下稱證交法）第171條` 與後續 `證交法第179條`；衝突／未定義／非白名單 alias 不猜測
- [ ] T008 實作 `同法` 回溯與誤抓防護：只追溯同一句／可確定最近白名單法規；非白名單法規與不確定邊界不解析；排除「合同法」「相同法」等詞語誤抓；確認 `公平交易法（下稱公平法）` 等白名單簡稱可正確使用
- [ ] T009 在 `CitationItem` 輸出加入 `source_text`、`source_start`、`source_end`，保證 `source_text == full_text[source_start:source_end]`、offset 為原文 0-based code point；同一 `(law_name, normalized article_no)` 不同位置／寫法只保留最先出現的一筆
- [ ] T010 更新 `src/judgment/judgment_citations.py` 的 RAG 相容層：確認 `law_citations_for_record`／`_build_citations` 等既有 public payload 與 prompt 不含意外的 `source_*` 欄位、不改變既有鍵與順序；新增測試鎖定舊 API 相容性

## Phase 3: Dev Regression & Parser Audit（US1／US3）

- [ ] T011 新增 `tests/test_citation_parser_fix.py`：覆蓋全部合成案例（含負面誤抓）、alias 不跨判決、重複位置去重、source offset invariant、`citation_count` 仍為去重引用數
- [ ] T012 建立 `scripts/audit_citation_parser.py`（或同等工具）：對 dev 200 manifest 輸出 before/after 各類 metrics（原始四類＋簡稱＋跨項款）、新增誤抓分類與 examples；不改 PostgreSQL；核對 200 篇 baseline 與新結果
- [ ] T013 依 T012 結果修正殘留漏抓／誤抓；只有 dev 樣本可用於調校；重跑 T011／T012 並保存 dev audit report 到 `.run/citation-graph/parser-audit/post-fix/`

## Phase 4: Re-extraction Scope & Dry-run（US2）

- [ ] T014 實作展示子集全文候選搜尋：以 `full_text`／原始全文找含證券交易法的現行判決（不可只查舊 `citations`／`matched_laws`），與舊名單比對差異、記錄候選 SQL／查詢耗時／筆數；品質抽樣使用 015 manifest 的 1,000 篇
- [ ] T015 建立 `scripts/reextract_citations.py`：`--scope quality_sample_v1|demo_securities_v1`、`--manifest`、`--dry-run`、`--apply`、`--backup-dir`、`--report-dir`；先完成 dry-run，輸出 before/after citations、matched_laws、citation_count、各 pattern 增量與範例；不改 DB
- [ ] T016 實作 apply／backup／rollback：僅在人工核准後更新 manifest 指定 `jid` 的 `citations`、`matched_laws`、`matched_laws_text`、`citation_count`；不改 `full_text`、`content_hash`、其他欄位；備份舊值並驗證 rollback；第一版不碰全量 4,714,967 筆
- [ ] T017 在測試 DB／測試資料驗證 dry-run、apply 範圍、rollback、重跑冪等；確認 quality sample 與 demo subset 的輸出可交付 015，且不污染其他列

## Phase 5: Acceptance Review（US3；未看過樣本）

- [ ] T018 [HUMAN] 凍結 parser 候選（commit/版本）後才打開 acceptance sample：執行 30 篇人工全文召回率審閱（目標 ≥90%）與 50 條引用原文精確率審閱（目標 ≥48/50）；逐筆保存分子／分母、漏抓原因與新增誤抓分類
- [ ] T019 若未達門檻或發現新增誤抓：只在 dev 樣本修正，再重新封存新的未看過 acceptance split 重驗；不得修改已看過的驗收答案或降低門檻
- [ ] T020 確認 `source_text`／offset 可回查原文、同引用不重複、RAG public payload／prompt 無退化；撰寫 `.run/citation-graph/acceptance/parser-report.md` 並由人工簽核
- [ ] T021 執行完整 `uv run pytest -q`、`uv run ruff check .` 與相關既有 RAG／import 測試；確認沒有修改 015／Neo4j／Docker／前端 UI；保存 016 交接摘要供 015 重抽使用

## Follow-up（016 驗收後才可開始）

- [ ] G001 015 實作只能使用 016 驗收通過後的重抽 citations；015 仍維持 015 的 sample／demo 兩個 Neo4j 容器與 profile guard
- [ ] G002 後續 Agent spec（原規劃 017）前確認 P0 Ollama 與正式 llama-server runtime；018 Power BI 另案
- [ ] G003 若之後要全量重抽 4,714,967 筆，另開獨立變更／backfill 計畫，不在 016 第一版範圍

## Dependencies & Execution Order

- T001–T003 → T004–T010（parser 核心）→ T011–T013（dev 回歸）→ T014–T017（重抽 dry-run／apply）→ T018–T021（未看過驗收與簽核）。
- T002 驗收 manifest 必須在 T018 前保持未讀全文；T018 前不得以驗收樣本調參。
- T014 全文候選查詢需先確認唯讀效能；T016 apply 是明確 opt-in，需在 T015 dry-run 與 T018／T020 人工核准後才執行。
- T018 可由人工與代理協作準備表格，但最終判定與 T020 簽核必須人工完成。
- 本階段（規格／準備）不執行任何 T 任務，不修改 parser、DB、Docker 或 015。
