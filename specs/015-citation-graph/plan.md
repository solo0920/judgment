# Implementation Plan: Citation Graph & Ontology Search

**Branch**: `015-citation-graph` | **Date**: 2026-12-27 | **Spec**: [specs/015-citation-graph/spec.md](./spec.md)

**Input**: Feature specification from `/specs/015-citation-graph/spec.md`

## Summary

建立第一版法規／判決引用圖譜與 Ontology 搜尋：以 PostgreSQL 為唯一權威來源，先依 Ontology 契約把現行法規、正式條文與判決引用單向投影到 Neo4j，再提供條文關聯查詢 API 與「知識圖譜 › 條文關聯搜尋」頁面。品質抽樣（分層 1,000 筆）與證券交易法展示子集分開執行，且各自使用獨立 Neo4j Community 容器。因 200 篇量測已確認現行 parser 漏抓並列條號、同法與部分條號寫法，**015 實作前必須先另有 `specs/016-citation-parser-fix` 修正並重抽品質抽樣／展示子集**；匯入必須冪等、可清理失效關係、輸出 unresolved 報表；並以 50 條原文精確率、30 篇原文召回率、完整性檢查與固定題目三方法比較作為驗收。本階段只修訂文件，不實作程式、不改資料庫／Docker／依賴，也不 commit／push。

## Technical Context

**Language/Version**: Python 3.12（`.python-version`、`.venv/`、`uv`）；前端既有 Vanilla JavaScript SPA。

**Primary Dependencies**（實作階段才新增／使用；本階段不改）:
- 既有：FastAPI、SQLAlchemy、psycopg、PyArrow、DuckDB、httpx。
- 預計新增：官方 Neo4j Python driver；兩個獨立 Neo4j Community Docker services（quality／demo，精確實作版本在 Phase 0 以相容性檢查後以 image digest/tag 固定；Community 只有一個使用者資料庫，兩 profile 不得共用容器）。
- 既有前端：ES modules + `scripts/build_frontend.py`；無新框架。
- 前置：`specs/016-citation-parser-fix` 的 parser 修正與第一版重抽；015 不修改 parser，也不直接沿用舊 `citations` 作最終驗收。

**Storage**:
- PostgreSQL：唯一權威來源（`law_documents`、`law_dataset_versions`、`law_article_versions`、`judgment_documents`）。
- Neo4j：可重建的衍生圖譜投影；`quality_sample_v1` 與 `demo_securities_v1` 各自使用獨立容器、volume 與 bolt port（quality `127.0.0.1:7688`、demo `127.0.0.1:7687`；可由實作調整但不可共用）。第一版不新增 PostgreSQL 資料表；匯入 run 資訊以 manifest／報告與 Neo4j properties 為主；若實作需要，之後另開 migration 規格，不在 015 偷加 schema。
- 正式圖譜投影不取代 PostgreSQL、Parquet 或 Qdrant。

**Testing**:
- Python `pytest`（既有 `tests/`）；前端源碼與 standalone bundle 需要時加 `node --test` 與既有靜態檢查。
- 刪除／失效同步測試只使用專用測試 PostgreSQL／Neo4j fixture，不得指向正式 `DATABASE_URL` 或正式 Neo4j。
- 人工驗收：50 條 `CITES` 原文精確率抽查、30 篇判決全文召回率通讀、固定題目人工核對答案。

**Target Platform**: macOS 開發機 + Docker Compose 本機服務；Neo4j 僅 loopback 綁定（如 `127.0.0.1:7687`），不公開瀏覽器介面；後端由 FastAPI 在既有 `127.0.0.1:9200` 服務。

**Project Type**: 單一 Python 專案（FastAPI 後端 + SPA 前端），加上 CLI 匯入／稽核腳本。

**Performance Goals**:
- 證券交易法展示子集的條文關聯查詢需具互動性；記錄 API p50／p95 延遲，目標在 local demo 子集 p95 ≤ 2 秒（不含冷啟動與外部網路）。
- 匯入以批次處理；1,000 筆抽樣需可重跑完成且不影響現有 RAG／ETL 路徑。
- 固定題目比較需量測向量、SQL、Neo4j 三方法的 p50／p95 延遲。

**Constraints**:
- 第一版範圍：品質抽樣 1,000 筆 + 證券交易法展示子集；不匯入 4,714,967 筆全量判決、不建歷史條文版本圖譜。
- Ontology 與 Neo4j 投影分離；PostgreSQL 永不因圖譜匯入／查詢被修改。
- `CITES` 只代表引用，不代表違反。
- `judgment_documents.citation_count` 是去重後的引用對數，不是原文引用次數；不得匯入為圖譜屬性、門檻或邊強度。
- 所有刪除／變更測試必須有測試環境保護機制，拒絕對正式 DB／profile container 執行。
- Profile 隔離：兩個 Neo4j Community 容器／volume／port 不得共用；Graph API 只讀 `demo_securities_v1` 容器。
- 015 實作前置：`specs/016-citation-parser-fix` 完成並以全文候選搜尋重抽品質抽樣與展示子集；未完成不核准 015 實作。
- Graph API v1 為唯讀 `ADMIN_ONLY`；面試展示先用錄影／截圖或另開具名 demo 規格，不直接公開 admin API。
- 密碼只從環境變數讀取，不進 repo、log 或報告。
- 本階段禁止修改應用程式碼、資料庫、Docker Compose、依賴設定；禁止 commit／push。

**Scale/Scope**:
- 2026-12-27 唯讀資料盤點：現行 `law_documents` 11,809（law 1,351；order 10,458）、現行 `judgment_documents` 4,714,967（全部 `citation_count > 0`、`citations` 非空、count 與陣列長度一致）、現行版本條文 236,995（正式 `article_type='A'` 222,152；章節 `C` 14,843）。
- 品質抽樣固定 1,000 筆（可取得互斥分層 150／250／200／100／300；無引用分層為空，已移除）；展示子集為證券交易法可解析現行判決子集（實際筆數由 manifest 查詢計數記錄）。
- 兩個 Neo4j 服務（quality／demo），第一版不新增 Power BI／Agent／LoRA 功能。

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **I. 可追溯與不虛構**：PASS — 所有圖譜節點／邊可追溯到 PostgreSQL 原始列；unresolved 不猜測；Graph API／UI 顯示來源與版本；品質驗收對照判決原文，不只比對 DB。
- **II. 原始資料不可變，衍生資料版本化**：PASS — 圖譜是衍生投影，不改原始資料；匯入有 run manifest、來源 hash 與可重建性；條文只讀現行版本，歷史版本不在 v1 混淆。
- **III. 明確降級，不偽裝可用**：PASS — Neo4j 未設定／不可用、找不到條文、空結果有明確狀態；品質門檻未達時不得宣稱完成或更新需求頁連結。
- **IV. 查詢唯讀，管理操作顯式**：PASS — Graph API 與網站查詢唯讀；匯入為獨立 CLI／管理操作；測試刪除只限專用測試資料庫。
- **V. 可驗證的變更**：PASS — 規格含可重現 SQL／匯入／稽核／比較驗收；實作階段須同步測試、前端 bundle 與 README／規格；本階段只新增文件與契約，不動應用程式。
- 文件位置：feature artifacts 放 `specs/015-citation-graph/`；未來長期報告依憲章放 `documents/`，不用 `docs/`。

## Read-only Baseline Audit（2026-12-27）

本階段以唯讀交易查詢目前 PostgreSQL；未做任何寫入，也未改 Docker／依賴。查詢結果寫入本文件的目的是讓後續實作有可重複的基準，正式實作前仍需重跑 SQL 驗證最新快照。

### 既有程式與結構

- 目前 repo 無 Neo4j driver／Docker service、無 `src/judgment/graph/`、無 Graph API 或知識圖譜頁面。
- `law_documents` 已有 `uq_law_document_source_key (source_type, law_key)`。
- `law_article_versions` 已有 `uq_law_article_version_key (law_id, law_version_id, article_key)`；唯讀查詢以現行 `law_dataset_versions.is_current` 與 `law_documents.is_current` 取快照。
- `judgment_documents.jid` 為 unique；`citations` 是 JSON 陣列，單筆結構為 `{"law_name", "article_no", "text"}`。`citation_count` 是 `extract_citations()` 去重後的引用對數，不是原文引用次數；全庫 4,714,967 筆現行判決中 `citation_count=0`、空 `citations`、空 `matched_laws`、`citation_count` 與陣列長度不一致皆為 0 筆。
- `article_match_key()` 已存在於 `src/judgment/judgment_citations.py`，會做 NFKC、去空白與 `第136條之1 → 第136-1條` 正規化。
- 既有前端路由／頁面在 `src/judgment/web/static/` 與 `frontend/`；新頁面需依既有靜態資源與 build 流程處理。

### SQL 唯讀盤點結果

| 項目 | 觀察 |
|---|---:|
| 現行 `law_dataset_versions` | law: 1、order: 1 |
| 現行 `law_documents` | 11,809（law 1,351、order 10,458） |
| 現行 `law_documents` 重複 `law_name`（原始／正規化） | 0 群 |
| 現行 `judgment_documents` | 4,714,967 |
| 現行版本 `law_article_versions` 總列數 | 236,995 |
| `article_type='A'` 且 `article_no` 非空 | 222,152 |
| `article_type='C'` 且 `article_no` 為空（章節標題） | 14,843 |
| `(source_type, law_key, article_key)` 現行唯一鍵 | 236,995 唯一、0 重複群 |
| `(source_type, law_key, article_match_key)` 全部列 | 1,854 重複群，全部來自 `C` 空 `article_no` |
| 僅正式 A 條文的正規化鍵 | 222,152 唯一、0 重複群 |

**結論與設計修正**:

1. `Article` 唯一鍵改為 `(source_type, law_key, article_match_key)`；但必須先排除 `article_type='C'`／空 `article_no` 的章節列，否則會產生 14,843 筆空鍵與 1,854 個重複群。實作與測試必須保留這項 SQL 前檢與排除計數。
2. `Law` 目前 11,809 筆現行名稱無重名，但 resolver 仍必須處理 `law_not_found`／`law_ambiguous`，不得把目前資料 observation 當永久保證。
3. `citation_count` 不具「引用次數」語意：`extract_citations()` 已按 `(law_name, article_no)` 去重，`citation_count` 只是去重後的引用對數。015 契約已移除 `Judgment`／`CITES` 的 `citation_count` 屬性；`CITES` 只保存去重後 `citation_texts`，不推論原始次數或邊強度。
4. 尚不可從唯讀盤點推得全庫 unresolved 比例與原文精確率／召回率；這些必須在實作階段由品質抽樣與人工審核產生，不得先寫入猜測數字。

### Parser 抽樣量測（2026-12-27，唯讀）

依 Claude 回饋，以 `TABLESAMPLE SYSTEM (1) REPEATABLE (20261227)` 取得現行判決 metadata 後，選出四層各 50 篇、共 200 篇互斥樣本（證券交易法、多法規、高引用、其餘一般），以現行 `judgment_import.extract_citations()` 重跑，再以目標 pattern 掃描全文找漏抓。完整摘要保存在 `.run/citation-graph/parser-audit/summary.json`（gitignored）。

| 漏抓寫法 | 樣本出現次數 | 漏抓次數 | 受影響判決 | 漏抓唯一引用鍵 | 代表性例子 |
|---|---:|---:|---:|---:|---|
| `X之N條`（如 `第157之1條`） | 2 | 1 | 1 | 1 | `民法第1030之3條` |
| `X-N條`（如 `第157-1條`） | 0 | 0 | 0 | 0 | 合成測試確認現行 parser 抓不到 |
| 並列條號（頓號／及／或） | 154 | 78 | 45 | 47 | `民法第184條、第185條` 只抓到前者 |
| `同法第...條`（最近前述法規推估，人工複核用） | 109 | 33 | 27 | 30 | `證券交易法第155條…觸犯同法第171條` |
| 篇內簡稱定義／使用（追加量測） | 14 | 14 | 2 | 6 | `公平交易法(下稱公平法)第23條`、`證交法…` |
| 隔項／款並列（`第X條第Y項…、第Z條`，追加量測） | 134 | 71 | 39 | 29 | `證券交易法第171條第1項第1款、第179條` |

- 四層中至少有一個 detected missed citation 的判決：證券交易法 20/50、多法規 18/50、高引用 16/50、一般 7/50；整體 61/200（30.5%）。（此為原始四類 targeted pattern；追加兩類另計，並非全資料集漏抓率。）
- 樣本目前 parser 產出 818 個唯一引用鍵，另偵測 75 個 targeted missed 唯一鍵（最低估計漏抓率約 75/(818+75) ≈ 8.4%；僅計本次指定 pattern，非所有可能漏抓）。
- 合成案例亦確認：`證券交易法第157條之1` 可抓，`第157之1條`／`第157-1條` 抓不到；`銀行法第125條、第136條之1` 只抓前者；`銀行法第29條及第29條之1` 只抓前者；`同法第179條`、`證券交易法（下稱證交法）第171條`、`證交法第171條`、`第171條第1項第1款、第179條` 需要在 parser 修正中處理，否則不會出現在 `citations` 或 unresolved 報表。所有 200 篇數字只代表開發樣本 targeted pattern，不可當成全庫比例；最終 50 條精確率／30 篇召回率須由 016 另抽未看過判決。
- 2026-12-27 唯讀查詢亦確認：`judgment_documents` 現行 4,714,967 筆全部有非空 `citations` 與 `citation_count > 0`；因此原規劃的「無引用／不完整 150 筆」分層無法從現行資料取得，已由契約改成「單一法規低引用 100 筆」＋「剩餘一般 300 筆」等可取得互斥分層。

**結論**: 漏抓情況足以影響共引分析與 30 篇召回率，因此另開 `specs/016-citation-parser-fix/spec.md` 先修 parser 並重抽展示子集／品質抽樣；015 不自行修改 parser，且必須等 016 完成後才能核准實作。`unresolved` 只代表 parser 已產出但無法映射到現行 Law／Article 的引用，不代表 parser 漏抓率。

## Project Structure

### Documentation (this feature)

```text
specs/015-citation-graph/
├── spec.md                  # 本 feature 規格（已修訂）
├── plan.md                  # 本檔
├── tasks.md                 # 實作任務清單（已修訂，尚未實作）
├── checklists/
│   └── requirements.md      # 規格品質檢核
└── contracts/
    └── ontology.json        # Ontology 契約（classes、relations、keys、resolution、profiles）

specs/016-citation-parser-fix/
└── spec.md                  # 前置 parser 修正規格（另開，不併入 015）
```

實作階段才新增（本階段不存在、不建立）：

```text
src/judgment/graph/
├── __init__.py
├── ontology.py              # 載入並驗證 contracts/ontology.json 的 key/class/relation 定義
├── resolver.py              # 法規名稱／條文正規化、unresolved 分類
├── importer.py              # PostgreSQL 選取、Neo4j MERGE、增量更新與失效清理
└── queries.py               # Graph API 查詢（條文關聯、共引、引用判決、分頁）

scripts/
├── build_citation_graph_manifest.py   # 產生品質抽樣 1,000 與展示子集 manifest
├── import_citation_graph.py           # 單向匯入 CLI（--profile/--manifest/--dry-run）
└── audit_citation_graph.py            # 完整性檢查、unresolved 報告、固定題目比較輸出

tests/
├── test_citation_graph_resolver.py
├── test_citation_graph_importer.py
├── test_citation_graph_api.py
└── frontend_graph.test.mjs / e2e 測試（依既有前端測試模式）

src/judgment/web/static/assets/js/pages/graph.js
src/judgment/web/static/index.html      # 新增側邊欄 知識圖譜 › 條文關聯搜尋
src/judgment/web/static/assets/js/app.js
src/judgment/web/static/assets/js/api.js
src/judgment/web/static/assets/styles.css
docker-compose.yml / pyproject.toml      # 實作階段才新增 Neo4j service 與 driver
```

**Structure Decision**: 採單一 Python 專案；後端 Graph 模組與 CLI 分離，既有 RAG／資料處理不動。前端沿用 Vanilla JS SPA 頁面與既有 sidebar 子選單模式，不新增框架。

## Design

### 1. 四層語意分離

| 層 | 責任 | 本 feature 的具體內容 |
|---|---|---|
| Ontology | 概念、屬性、關係、語意約束 | `contracts/ontology.json`：`Law`、`Article`、`Judgment`、`PART_OF`、`CITES`、唯一鍵、resolver 規則 |
| Neo4j projection | Ontology 的實例化結果 | 由 PostgreSQL 單向匯入的可重建圖譜；不是權威資料 |
| Graph API | 唯讀查詢介面 | 依法規／條文查相關判決、共引條文、來源與版本 |
| Ontology Search | 使用者操作頁面 | 側邊欄「知識圖譜 › 條文關聯搜尋」表單、結果、空／錯誤狀態與來源連結 |

### 2. 唯一鍵與解析策略

- **Law**：`(source_type, law_key)`；來源 `law_documents.is_current=true`。若有未來同名，resolver 以正規化名稱匹配；0 個 → `law_not_found`，多個 → `law_ambiguous`。
- **Article**：`(source_type, law_key, article_match_key)`；來源現行 `law_article_versions` 與 `law_documents.is_current=true`、`law_dataset_versions.is_current=true`，只取 `article_type='A'` 且 `article_no` 非空。`article_match_key()` 使用既有 `judgment_citations.article_match_key`。`article_type='C'` 章節列排除並計數。
- **Judgment**：`jid`；來源 `judgment_documents.is_current=true`；投影保存 `content_hash`、`citations_hash`、`parser_version`。`citations_hash` 以 canonical sorted citations 計算，讓 016 重抽僅改變引用內容時也能觸發 015 同步；不可只靠不變的全文 `content_hash`。`matched_laws`／`citation_count` 亦被 `judgment_index.build_index_text()` 與 Qdrant payload 使用，016 dry-run 必須列出受影響 `jid` 供另行索引更新，015 不自動重建 Qdrant。
- **CITES**：來源為 016 parser 修正後重抽的 `citations`；每筆 item 三個欄位：`law_name`、`article_no`、`text`。以 `(jid, article_uid)` MERGE 唯一關係；同判決同條文的多個原始 item 合併，`citation_texts` 去重保存。`judgment_documents.citation_count` 是去重引用對數，不匯入為圖譜屬性、次數或邊強度。
- **PART_OF**：每個 Article 恰對應一個 Law；以 `(article_uid, law_uid)` 唯一。
- **Neo4j merge key**：在實作階段以穩定 derived UID（或複合 property uniqueness）實作；邏輯唯一鍵仍以本體契約為準。需先驗證 Neo4j Community 版本的 constraint 支援，避免把 Enterprise node key 當必要條件。
- **Ontology constraints**：禁止 `VIOLATES`、`VIOLATION` 等語意；`CITES` 在 API／UI 必須附語意說明。

### 3. 抽樣與投影 profiles

#### 品質抽樣 `quality_sample_v1`（1,000 筆）

- 以固定 seed、可重現查詢建立 manifest；不得以資料庫自然順序取前 1,000 筆；分層以 priority 順序取互斥 `jid`，避免重複。
- 2026-12-27 SQL 已確認全庫現行 4,714,967 筆判決都有非空 `citations`、`matched_laws` 且 `citation_count` 等於陣列長度；因此「無引用／不完整」不是必要分層，改成以下可取得分層（合計 1,000；不足時記錄並由剩餘合格池回填）：
  1. 證券交易法交叉檢查：150（僅作跨子集驗證，不是展示子集）
  2. 多法規或 ≥3 引用項目判決：250（以 `matched_laws` 數量或 `citations` JSON 陣列長度判定，不用 `citation_count` 當次數）
  3. 高頻被引用條文的引用判決：200
  4. 單一法規且單一引用項目判決：100（取代不存在的無引用分層）
  5. 剩餘一般判決：300
- Manifest 保存 seed、profile version、SQL 規則、priority、選取 `jid`、各層實際數量、PostgreSQL 快照時間；不要提交大型 manifest 到 repo，放 `.run/citation-graph/`（已 gitignore）。

#### 展示子集 `demo_securities_v1`

- 以獨立 PostgreSQL 查詢選取現行判決中命中證券交易法且可解析到證券交易法 Article 的集合；實際筆數由 manifest 記錄。
- 網站 Graph API 只讀此展示投影；品質抽樣不用來充當網站資料。
- 若展示子集太稀疏，先調整展示 profile 查詢／增加明示關聯範圍並記錄，不把品質抽樣結果默默混入。
- **Neo4j 隔離**：Neo4j Community 只能有一個使用者資料庫，兩個 profile 又可能重疊同一批判決，因此品質抽樣與展示子集各自使用獨立容器、volume、bolt port（建議 quality `127.0.0.1:7688`、demo `127.0.0.1:7687`）；每個容器有 profile marker，importer 寫入前確認 profile，拒絕跨 profile 匯入／清理；Graph API 只設 demo 連線。

### 4. 匯入、增量更新與清理

- 匯入 CLI 支援 `--profile quality_sample_v1|demo_securities_v1`、`--manifest`、`--dry-run`、`--batch-size`、`--output-dir`（實際參數名在實作階段固定）。
- 匯入前必須確認 `specs/016-citation-parser-fix` 已完成並產生重抽後的 `citations`；第一版只重抽品質抽樣與展示子集，且以全文候選搜尋找出候選判決，不沿用舊漏抓結果；全量 4,714,967 筆重抽不在 015。
- 只讀 PostgreSQL 的現行資料；不寫回 PostgreSQL。
- 節點／關係以 MERGE／UNWIND 批次建立；以來源 `content_hash`、`import_run_id`、`imported_at` 和 profile 記錄可追溯性。
- 增量同步：
  - 判決 `content_hash`、`citations_hash` 或 `parser_version` 改變 → 重算該 `jid` 的 CITES（先比對或刪除舊邊再寫新邊，確保不重複且無殘留）；不可因全文 `content_hash` 未變而漏掉重抽後的引用更新。
  - 判決 `is_current=false` 或來源移除 → 刪除該 `jid` 的 CITES，並視需要刪除該 Judgment 節點。
  - 法規／條文失效或內容變更 → 更新 Article 屬性或刪除不再存在的 Article 及相關 PART_OF／CITES；不得留下 orphan。
  - 清理只作用於當前 profile 的獨立 Neo4j 容器內；跨 profile 的來源資料不得誤刪；目標容器 profile marker 不符時必須拒絕。
- 匯入前檢與合規：
  - 刪除／更新測試必須在專用測試 PostgreSQL／Neo4j fixture（第三個測試容器或專用測試資料庫），不可使用正式 DB 或兩個 profile 容器；CLI 可設 `TEST_DATABASE`／測試標記保護，當偵測到正式連線設定時拒絕破壞性測試操作。
  - 所有密碼從環境變數注入，log 與 manifest 不得輸出密碼。

### 5. Unresolved 報表

- 每筆 `citations[]` 都要有結局：建立／合併 CITES 或寫入 unresolved。
- 原因至少包含：`malformed_citation`、`law_not_found`、`law_ambiguous`、`article_not_found`、`non_article_heading`、`article_ambiguous`、`judgment_not_current`、`source_missing`。
- 輸出：
  - `.run/citation-graph/<run_id>/unresolved.jsonl`
  - `.run/citation-graph/<run_id>/unresolved.csv`
  - `.run/citation-graph/<run_id>/summary.md`（總數、已解析、未解析、各原因數／比例、示範案例）
- 報告必含 `run_id`、profile、`jid`、原始 `law_name`／`article_no`、原因、候選 `law_key`、來源 `content_hash`；不可含密碼。
- **語意邊界**：unresolved 只覆蓋 parser 已產生但映射失敗的引用；parser 本身漏抓（如 `X之N條`、並列條號、`同法`）不會出現在此報表，必須由 016 的 parser 測試與召回率驗收處理。

### 6. Graph API 與 Ontology Search UI

- 後端：
  - 新增 `src/judgment/graph/queries.py`，以 Neo4j 唯讀查詢取得：條文資訊、共引條文（依共同引用判決數排序）、引用判決（分頁）、總數與來源 metadata。
  - 新增唯讀 Graph API（例如 `GET /api/graph/articles/relations` 與條文搜尋端點；精確路徑於實作時登錄 `route_policies.json`）。回應包含 `profile`、`import_run_id`／`imported_at`、查詢法規／條文、`co_cited_articles`、`citing_judgments`、`counts`、`warnings`。
  - Neo4j 未設定／不可用回明確錯誤狀態；不得回空清單冒充成功。
  - 第一版先採明確 route policy（唯讀 ADMIN_ONLY），不改動既有 demo feature 白名單；面試官需要實際操作時，先用錄影／截圖展示；若要公開互動展示，另開具名唯讀 demo 規格處理 demo feature／policy，不得直接把 admin API 公開。
- 前端：
  - 側邊欄新增 `data-nav-group` 分組：`知識圖譜`，子項目：`條文關聯搜尋`（建議 `#/graph/relations`）。
  - 頁面提供法規／條號查詢、結果分區（共引條文、引用判決）、分頁、載入／錯誤／空狀態、CITES 語意提醒與來源連結（既有法規／判決詳情）。
  - 同步更新 `api.js`、`app.js`、`styles.css`、standalone `frontend/` 建置；既有頁面回歸測試不可退化。
- 驗收後才更新需求頁 `Neo4j`、`Ontology 搜尋資料庫` 狀態與網站連結。

### 7. 品質驗證設計

1. **前置**：確認 `specs/016-citation-parser-fix` 已驗收，且品質抽樣與展示子集的 `citations` 是以新 parser 從全文候選搜尋重抽（不是沿用舊 `citations`）；記錄重抽版本與 manifest。
2. **SQL 前檢**：重跑 Article 唯一鍵查詢，確認正式 A 條文在正規化鍵上 0 重複，C 章節排除數有記錄；以 SQL 再確認 sample 中沒有虛構的無引用分層。
3. **投影完整性**：作用範圍內比較 PostgreSQL 與 Neo4j 的 Law／Article／Judgment 節點數與 PART_OF／CITES 邊數；孤立的 Article（缺 PART_OF）為 0；重複邊為 0；抽樣結果可回查 PG 列；Neo4j 目標必須是對應 profile 容器。
4. **50 條原文精確率**：
   - 從品質抽樣圖譜的 CITES 邊做可重現抽樣（記錄 seed／分層，至少涵蓋不同法規與熱門／長尾條文）。
   - 審閱者對照原始 `judgment_documents.full_text`（不是只對照 `citations` JSON）確認法規名稱與條號確實出現；記錄每筆通過／失敗、原因與分母。
   - 門檻：至少 48/50（96%）；低於門檻列為未通過，分析 parser、法規名／條號正規化或 projection 問題。
5. **30 篇原文召回率**：
   - 以品質抽樣（多法規、單一法規低引用、證券交易法交叉子集等可取得分層）選 30 篇判決；審閱者通讀全文，人工列出所有應出現於現行金融法規清單範圍內的「法規＋條文」引用。
   - 與新 parser 產生的 PostgreSQL `citations`／圖譜 CITES 比對，計算召回率、漏抓清單與原因；門檻 ≥ 90%。
   - 人工審閱紀錄與抽樣 manifest 保存；不得由 LLM 生成標準答案未經人工確認。
6. **Unresolved 檢查**：每筆 parser 輸出都有 resolved 或 unresolved；報表總數與重抽後來源 `citations` 總數一致；unresolved 比例與原因分布納入驗收報告，但不與 parser 漏抓率混為一談。
7. **增量刪除測試**：僅在專用測試資料庫／測試 Neo4j fixture 修改、刪除或停用測試資料，確認清理成功且正式 DB／兩個 profile 容器零變更。

### 8. 「為什麼用 Neo4j」固定題目比較

- 實作前建立並凍結至少 12 題固定題目（`contracts/evaluation-questions.json` 於實作階段建立；題目與人工標準答案由維護者／審閱者確認），至少涵蓋：
  - 直接引用：查某條文被哪些判決引用
  - 共引：哪些條文常與此條文一起被引用
  - 多跳：由判決 → 條文 → 共同引用條文或相關條文
  - 無結果／邊界：不存在條號、無關聯條文、查無判決、陳舊版本等
- 三種方法（同一證券交易法展示子集、同一資料版本）：
  1. 既有向量檢索（Qdrant／RAG 檢索，不改既有 pipeline）
  2. PostgreSQL SQL（明確的關聯查詢，含適合的 JSON／條文表查詢）
  3. Neo4j 圖譜查詢（Graph API／Cypher）
- 每題記錄：輸出結果、正確性（人工核對標準答案；可含 top-k hit 與完整答案命中）、耗時 ms、錯誤；報表列出每方法正確率與 p50／p95 延遲，並在結論誠實說明 Neo4j 是否有可量測優勢。
- 比較輸出放 `.run/citation-graph/evaluation/<run_id>/`，摘要納入 feature 驗收報告；不得用不同資料範圍或不同題目偷換比較。

### 9. 相容性與後續閘門

- **Neo4j 環境**：實作前先確認 Docker 版本、driver 支援、Neo4j Community constraint 能力、環境變數命名、loopback 綁定與現有 `docker-compose.yml` 並存方式；依 profile 使用兩個獨立容器／volume／port（quality、demo）並加一個測試 fixture；密碼不進 repo。可先用獨立容器／測試 volume 驗證，再接入 compose。
- **Parser 前置（另開 `specs/016-citation-parser-fix`）**：200 篇量測顯示 current parser 漏抓並列條號（45/200 判決、47 漏抓鍵）、同法（27/200 判決、30 漏抓鍵）與部分 `X之N條`；015 不修 parser，必須等 016 修正並以全文候選搜尋重抽品質抽樣與展示子集後才核准實作。全量 4,714,967 筆重抽可留待後續。
- **後續 Agent 環境（不在 015 實作）**：P0 實測建議使用 Ollama `gemma3:27b` 的結構化 JSON protocol；目前 README／runtime 以 llama-server 為主。**後續 Agent spec 核准前**必須確認正式 runtime 與 P0 實測環境是否一致；不同時以 P0 合約在正式 runtime 重測，再決定方案。016 已用於 parser 修正，Agent 順延下一個可用編號。
- **Graph API 展示權限（不在 015 公開）**：v1 預設唯讀 ADMIN_ONLY；面試展示先用錄影／截圖；若需要面試官互動操作，另開具名 demo 唯讀規格，不直接公開 admin API。
- **公開 repo 清理（不在 015 實作）**：`main` 既有 admin email／內網 hostname 等敏感資訊，不阻塞 015，但列為投履歷前必須完成；另開清理變更，本 feature 不順手修改。
- **後續順序**：先完成 `016-citation-parser-fix`，再核准／實作 015；015 驗收通過後再建立後續 Agent spec；Power BI Analytics Mart 可作平行支線；LLM LoRA 放獨立實驗，不進 Judgment 核心。

## Complexity Tracking

> 無 Constitution Check 違規；本 feature 不新增 PostgreSQL schema、不採新前端框架、不改既有 RAG／ETL 路徑。刪除測試限測試資料庫與多層唯讀檢查已列為硬性安全約束，不視為 violation。

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| 無 | — | — |
