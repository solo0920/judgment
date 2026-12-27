# Implementation Plan: Citation Parser Missing-Pattern Fix

**Branch**: `016-citation-parser-fix` | **Date**: 2026-12-27 | **Spec**: [specs/016-citation-parser-fix/spec.md](./spec.md)

**Input**: Feature specification from `/specs/016-citation-parser-fix/spec.md`

## Summary

修正 `judgment_import.extract_citations()` 的漏抓：`X之N條`、`X-N條`、相鄰並列條號、跨項／款並列條號、判決內 `下稱／以下簡稱` 別名、以及可確定的 `同法` 參考；同時防止把非白名單法規或詞語中的「同法」錯歸，並為每個 `CitationItem` 增加原始全文片段與 offset。先以已凍結的 200 篇開發樣本做 before/after 與回歸；最終 50 條精確率、30 篇召回率改用未看過的獨立驗收樣本。016 完成並驗收通過後，才可由 015 以全文候選搜尋重抽 quality sample／demo subset；本階段只準備實作與文件，不改程式碼、資料庫或 Docker。

## Technical Context

**Language/Version**: Python 3.12（`.python-version`、`.venv/`、`uv`）

**Primary Dependencies**: 既有標準庫 `re`、`unicodedata`、`sqlite`/SQLAlchemy、PyArrow/DuckDB、FastAPI 現有堆疊；**不新增第三方 parser 依賴**。若需要效能更好的大量全文候選查詢，沿用既有 PostgreSQL／DuckDB／PyArrow，不引入新框架。

**Storage**:
- PostgreSQL `judgment_documents.full_text` 是原文權威；`citations`、`matched_laws`、`citation_count` 是衍生欄位。
- 重抽第一版只允許更新 manifest 指定的展示子集與品質抽樣；其餘 4,714,967 筆不動。
- 不新增資料表；before/after 與備份輸出放 `.run/citation-graph/`（gitignored）。

**Testing**:
- `pytest` 新增 parser unit／integration／RAG compatibility tests；`ruff check .`。
- 既有 `tests/test_judgment_import.py`、`tests/test_judgment_citations.py`、`tests/test_rag.py` 與完整測試不得回歸。
- 200 篇開發樣本回歸；獨立未看過驗收樣本人工精確率／召回率。

**Target Platform**: macOS 開發機，PostgreSQL / DuckDB / Python CLI；不需要 Neo4j 或前端變更。

**Project Type**: 單一 Python 專案（FastAPI + CLI scripts）；parser 変更のみ，不改前端 UI、Docker Compose、Neo4j、015。

**Performance Goals**:
- 單篇判決 parser 保持線性可接受；200 篇回歸與 1,000 筆 sample 重抽可在合理時間內完成。
- 展示子集全文候選查詢先以唯讀 SQL／DuckDB 路徑測量；不因候選查詢鎖住正式 DB 或逾時拖垮服務。

**Constraints**:
- 200 篇（seed `20261227`）只用於開發與回歸；不得用作最終精確率／召回率分母。
- 最終驗收樣本需新 seed、排除 200 篇 jids、候選凍結前不讀全文；50 條精確率與 30 篇召回率需完全分開記錄，且檢查新增誤抓。
- 第一版重抽只做展示子集與品質抽樣，不全量重跑 4.7M 筆。
- `citation_count` 永遠是去重引用對數，不是原文 mention 次數。
- 保留既有 RAG output 契約；新增 location 欄位不可破壞既有測試或 prompt。
- 不實作 015／Neo4j／Agent／Power BI。

**Scale/Scope**:
- 開發樣本：200 篇（四層各 50）。
- 驗收樣本：另抽未看過判決；至少足以抽 50 條精確率與 30 篇召回率，不重疊開發樣本。
- 詳細 baseline：`.run/citation-graph/parser-audit/summary.json`（gitignored）。

## Constitution Check

*GATE: Must pass before implementation.*

- **I. 可追溯與不虛構**：PASS — 所有引用都保留原文片段與原始 offset；精確率／召回率以人工核對全文為準；不以 200 篇 targeted 結果宣稱全庫比例。
- **II. 原始資料不可變，衍生資料版本化**：PASS — `full_text` 不改；`citations` 等衍生欄位只可對核准 manifest 範圍更新，先備份、dry-run、可回滾；全量重抽另案。
- **III. 明確降級，不偽裝可用**：PASS — 未定義／衝突簡稱不猜測；非白名單法規不明確歸類；parse 失敗與未命中分開記錄。
- **IV. 查詢唯讀，管理操作顯式**：PASS — 量測與候選查詢唯讀；DB 更新需明確 `--apply`／核准與備份；不修改 015／Neo4j。
- **V. 可驗證的變更**：PASS — 合成案例、200 篇 dev 回歸、未看過驗收樣本、RAG 回歸、`pytest`／`ruff` 都是必要驗收。

## Read-only Baseline（2026-12-27）

### 原始四類（200 篇開發樣本）

| 漏抓寫法 | occurrences | missing occurrences | 受影響判決 | 漏抓唯一鍵 |
|---|---:|---:|---:|---:|
| `X之N條` | 2 | 1 | 1 | 1 |
| `X-N條` | 0 | 0 | 0 | 0 |
| 相鄰並列條號（頓號／及／或） | 154 | 78 | 45 | 47 |
| `同法`（heuristic） | 109 | 33 | 27 | 30 |

- 四層受影響合計 61/200 篇；原始 target 類別漏抓 75 個唯一鍵、現行 parser 818 個唯一鍵。
- 這是 targeted pattern 的開發樣本量測，不是全資料集漏抓率；`同法` 判斷為 heuristic，不能對外當精確統計。

### 追加兩類（本次唯讀量測）

| 漏抓寫法 | occurrences | missing occurrences | 受影響判決 | 漏抓唯一鍵 | 代表案例 |
|---|---:|---:|---:|---:|---|
| 篇內簡稱定義／使用（`下稱`／`以下簡稱`／`簡稱`） | 14 | 14 | 2 | 6 | `公平交易法(下稱公平法)第23條`、`證交法…` |
| 跨項／款並列（`第X條第Y項…、第Z條`） | 134 | 71 | 39 | 29 | `證券交易法第171條第1項第1款、第179條` |

- 簡稱輪廓：樣本中嚴格定義只有 2 個（`公平交易法→公平法`、`證券交易法→證交法`），13 個簡稱使用，2 篇受影響、6 個漏抓鍵；未定義的簡稱與非白名單法規不得猜測。
- 跨項／款並列：57 篇出現此 pattern，其中 39 篇有漏抓、29 個漏抓鍵；與原四類分開統計，不直接相加為全庫比例。
- 200 篇中現行表資料：`judgment_documents` 4,714,967 筆皆有非空 `citations`、`matched_laws`，`citation_count` 等於去重後引用數；零引用分層仍不存在。

## Project Structure（實作階段才修改）

```text
src/judgment/
├── judgment_import.py       # parser pattern/alias/parallel/同法、offset mapping、matched fields
└── judgment_citations.py    # article_match_key normalization + RAG citation payload 相容過濾

scripts/
└── audit_citation_parser.py # 200 篇 dev 回歸、未看過驗收樣本、before/after 報告（可與 reextract 合併）
scripts/reextract_citations.py # 全文候選搜尋、dry-run/apply、備份與 rollback report（實作階段新增；名稱可調整）

tests/
├── test_judgment_import.py  # 擴充 parser 合成與 behavior tests
├── test_judgment_citations.py
└── test_citation_parser_fix.py # 新 parser regression、alias scope、offset、RAG compatibility

specs/016-citation-parser-fix/
├── spec.md
├── plan.md
├── tasks.md
├── contracts/
│   └── citation-item.schema.json
└── checklists/
    └── requirements.md
```

## Parser Design

### 1. 正規化與原文 offset

- 在 `judgment_import.py` 建立 `normalize_with_offsets(full_text)`（名稱可調整）：輸出 normalized 字串與每個 normalized char 對應的 original `full_text` 字元區間。
- 現行 `_normalize_for_match()` 會 NFKC 並移除所有空白，造成 normalized offset 與原文不同；新 parser 的所有 match 必須從 normalization map 回推原始 `source_start`／`source_end`，以原文 0-based code point 計。
- `source_text` 必須等於 `full_text[source_start:source_end]`（原文片段，不含未匹配的額外空白）；若 NFKC 展開，map 覆蓋整個原字元區間。
- 輸出維持排序 `(law_name, article_no)`，但同一 `(law_name, canonical article_no)` 以原文最先出現者為保留項目；不因重複位置增加關係。

### 2. 條號與並列清單

- 條號 pattern 支援：
  - `第157條之1`
  - `第157之1條`
  - `第157-1條`（全半形／連字號變體）
  - 既有 `第125條` 等
- `article_match_key()` 同步擴充，將三種形式正規化為 `第157-1條`，確保 parser、lookup、去重一致。
- 相鄰並列：`法規A第125條、第136條之1`、`法規A第29條及第29條之1`，所有條號 inherit 法規 A。
- 跨項／款並列：`法規A第171條第1項第1款、第179條`、`法規A第178條第1項第4款及第179條第1項`，第二個條號亦可繼承法規 A；`第X項／第X款／第X目` 只作 modifier，不變成條號。
- 繼承範圍以同一句／同一法規引用清單為限；遇到另一法規名稱、句號、明顯段落邊界即停止，不得跨越無關句子。
- 非白名單法規不被 inherit 或誤抓。

### 3. 篇內簡稱

- 掃描 `下稱`、`以下簡稱`、`簡稱` 定義（含 `()`／`（）`、`「」`、空白）：
  - 全稱必須是白名單法規名；
  - alias 需唯一且不像公司名／非法規詞；範例 `公平交易法（下稱公平法）` → `公平法`。
- `alias` 只在同一篇判決、定義之後生效；`extract_citations()` 每次呼叫重新建立 map，不跨判決共享。
- 支援定義後直接接條號：`證券交易法（下稱證交法）第171條` → 取得 `證券交易法第171條`；後續 `證交法第179條` → `證券交易法第179條`。
- 未定義／多義／非白名單／衝突 alias 不猜測；保留 diagnostics 可記錄但不進 `citations`。

### 4. 同法與誤抓防護

- `同法第...條` 只在同一句／鄰近可確定前文存在唯一白名單法規時解析；追蹤法規提及與 alias map，遇到非白名單法規（如刑法、所得稅法等）或不確定邊界即停止，不把其同法歸到先前金融法規。
- 避免匹配詞語中的 `同法`：使用前後文邊界檢查（例如排除 `合同法`、`相同法` 等；不以簡單 substring 誤抓）。
- 非白名單法規之 `同法` 不產生引用；`合同法第159條` 等不得被當 `同法`。
- 同法只能取得 article number，必要時仍保留原始 `source_text`／offset 對應 `同法第...條` 片段。

### 5. CitationItem schema 與相容性

- Parser 輸出既有欄位 + `source_text`、`source_start`、`source_end`（見 `contracts/citation-item.schema.json`）。
- 舊資料（缺新欄位）仍可被讀取；不要求立刻回填全部歷史列。
- `judgment_citations.law_citations_from_items()`／RAG 接口需明確過濾或維持現有 public payload 欄位，避免 `source_*` 意外加入 prompt 或改動既有 `law_citations` 測試；以相容性測試鎖定。
- `citation_count` 仍由去重後的 `len(citations)` 產生；不變為原文出現次數。

## Re-extraction Design

- 第一版 scope：
  1. `quality_sample_v1` manifest 的 1,000 篇：**由 016 依 015 已核准抽樣規則產生並封存**（seed、SQL、priority、jid、快照時間、hash）；015 後續只能使用這份封存 manifest，不得自行重新抽樣改變驗收母體。
  2. 證券交易法 `demo_securities_v1` 展示子集：**從原始 `raw.parquet`／raw archive 全文候選搜尋**找含目標法規的判決，包含舊 parser 完全未匯入 PostgreSQL 的判決，列入新增匯入清單；不可只搜 PostgreSQL `full_text` 或舊 `citations`／`matched_laws`。若第一版不做 raw 匯入，必須在規格與展示頁明示「範圍限舊 parser 已匯入判決」。
- 候選搜尋先以唯讀查詢／DuckDB 掃描測試效能，記錄查詢條件、耗時與候選數；不在未核准前批次更新。
- `scripts/reextract_citations.py`（名稱可調整）支援 `--scope`、`--manifest`、`--dry-run`、`--apply`、`--backup-dir`、`--report-dir`：
  - `--dry-run`：輸出新舊 citations／matched_laws／citation_count 差異、各 pattern 增量、範例、before/after 統計，不改 PostgreSQL。
  - `--apply`（拆分為程式測試與正式核准兩步：T016a 測試 DB；T016b 正式 DB）：只在 T018／T020 驗收通過與 dry-run 報告核准後，逐批 transaction 更新 manifest 指定 `jid` 的 `citations`、`matched_laws`、`matched_laws_text`、`citation_count`；不改 `full_text`、`content_hash`、其他欄位，不重寫全量。
  - 另計算 `citations_hash`（正規化引用內容 hash）與 `parser_version` 供 015 圖譜同步偵測；不把 parser-only 變更偽裝成 `content_hash` 變更。
  - 備份 selected rows（或必要欄位）到 `.run/citation-graph/reextract/<run_id>/backup.jsonl`，提供 rollback 指令與驗證。
  - 盤點 `matched_laws` 變更對 Qdrant 判決索引的影響：`judgment_index.build_index_text()` 會把 `matched_laws` 放進嵌入文字與 payload，`citation_count` 也在 payload；T015 dry-run 需輸出受影響 `jid` 清單與數量，標示需後續重建／更新索引的範圍，但本 feature 不自動重建 Qdrant。
- 更新前後確認 parser 版本、source manifest、各 pattern 統計；輸出 report 到 `.run` 與 015 可讀的交接資料。

## Validation Design

1. **合成測試**：所有 `X之N條`／`X-N條`／並列／跨項款／alias／同法／負面誤抓案例；offset invariant；位置跨 whitespace／NFKC 邊界。
2. **200 篇 dev 回歸**：以固定 seed 重現 200 篇 manifest，跑 before/after；確認原四類與追加兩類 targeted misses 下降，無新增誤抓；不以 dev 當最終驗收。
3. **未看過驗收樣本**：
   - 新 seed、排除 dev 200 jids、manifest 先封存；parser 候選凍結前不讀全文。
   - Recall 30 篇優先從原始 `raw.parquet`／raw archive 中含白名單法規全名的判決抽樣，以量測「整篇未被舊 parser 匯入」的漏抓；若第一版只用 PostgreSQL 抽樣，報告與 manifest 必須明示範圍。Precision 50 條來源不與 recall 重複且同樣未看過。
   - 30 篇人工通讀召回率（≥90%）與 50 條精確率（≥48/50）。
   - 另列新 parser 新增的誤抓（若有的話）依 alias／並列／同法／正規化分類。
4. **RAG 相容性**：既有 `law_citations_for_record`／`_build_citations`／prompt 行為測試不變；新欄位只在內部資料結構存在，不污染 public payload。
5. **重抽範圍與回滾**：dry-run 不改 DB；apply 只改 manifest 範圍；rollback 後比對原值一致；全量 4.7M 筆不動。

## Complexity Tracking

無 Constitution Check 違規；不新增 DB schema、Docker 服務、第三方 parser 或前端框架。最大風險是 alias／同法的誤抓與全文候選查詢效能，將以保守規則、固定字串測試與唯讀效能測量控制。

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| 無 | — | — |
