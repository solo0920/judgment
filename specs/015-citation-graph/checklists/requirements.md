# Specification Quality Checklist: Citation Graph & Ontology Search

**Purpose**: Validate specification completeness and quality before planning
**Created**: 2026-12-27
**Feature**: [spec.md](../spec.md)

## Content Quality

- [x] No implementation details leak into user-facing requirements beyond necessary keys/contracts — 技術實作、Docker、driver、CLI 細節留在 plan.md／tasks.md
- [x] Focused on user value and business needs — 可追溯圖譜、Ontology 搜尋、品質驗證與 Neo4j 價值比較
- [x] Written for non-technical stakeholders where possible — 以操作流程、驗收證據與可追溯性描述
- [x] All mandatory sections completed — User Scenarios、Requirements、Key Entities、Success Criteria、Assumptions

## Requirement Completeness

- [x] No [NEEDS CLARIFICATION] markers remain — 未確定實作細節放到 assumptions／plan 的實作前檢查
- [x] Requirements are testable and unambiguous — FR-001～FR-032 均有可驗證條件
- [x] Success criteria are measurable — SC-001～SC-010 包含計數、比例、門檻與狀態
- [x] All acceptance scenarios are defined — US1～US5 皆有 GIVEN／WHEN／THEN
- [x] Edge cases are identified — 重複引用、法規名歧義、條號正規化、章節列排除、歷史資料、服務降級、測試 DB 誤指
- [x] Scope is clearly bounded — 僅 015 的 Ontology／Neo4j 投影／Graph API／搜尋／品質驗證；不含 Agent、Power BI、LoRA、全量 4,714,967 筆與歷史版本圖譜
- [x] Dependencies and assumptions identified — 含 PostgreSQL 唯一權威來源、Neo4j 實作階段才加入、P0 環境前置閘門與公開 repo 清理

## Corrections Verification

- [x] Article 唯一鍵已列入 `source_type + law_key + article_match_key`，且先以 SQL 驗證唯一；C 章節列排除並計數
- [x] 驗收包含對照原始判決全文的 50 條精確率與 30 篇人工召回率，不只比對 PostgreSQL `citations`
- [x] 品質抽樣 1,000 筆（分層）與證券交易法展示子集分開 manifest／匯入／報告
- [x] unresolved 引用報表含原因分類、來源欄位與比例，所有引用不得靜默丟棄
- [x] 已規劃固定題目比較向量檢索、SQL、Neo4j 的正確率與延遲
- [x] 增量刪除／失效測試明文限制在專用測試資料庫／Neo4j
- [x] Ontology、Neo4j 投影、Graph API、Ontology Search 四層語意分開
- [x] P0 Ollama／正式 llama-server 執行環境差異已列為 016 前前置閘門，不阻塞 015
- [x] 公開 repo 敏感資訊清理列為投履歷前閘門，不併入 015 實作

## Feature Readiness

- [x] All functional requirements have clear acceptance criteria
- [x] User scenarios cover primary flows and negative paths
- [x] Feature meets measurable outcomes defined in Success Criteria
- [x] Ontology contract `contracts/ontology.json` exists and matches spec/plan keys
- [x] Read-only SQL audit results are recorded and are not treated as permanent guarantees

## Revision 2 Verification（2026-12-27 parser 量測後）

- [x] `citation_count` 已明確標示為去重後的引用對數，不具原始引用次數語意，並從 Ontology `Judgment`／`CITES` 屬性移除
- [x] 品質抽樣已移除不存在的「無引用／不完整」分層（SQL 證實現行 4,714,967 筆全部非空、0 筆 citation_count=0），改為 150／250／200／100／300 可取得互斥分層
- [x] `quality_sample_v1` 與 `demo_securities_v1` 已明定使用不同 Neo4j Community 容器／volume／port 與 profile marker，不共用單一資料庫
- [x] 新增 200 篇分層 parser 抽樣量測：`X之N條` 1、並列條號 47、同法 30 個漏抓引用鍵；整體 61/200 判決受影響（僅 dev/targeted，不得當全庫比例）
- [x] 追加量測篇內簡稱（2 篇、6 個漏抓鍵）與跨項／款並列（39 篇、29 個漏抓鍵）已納入 016 規格
- [x] 另開 `specs/016-citation-parser-fix/spec.md` 作為 parser 修正前置，015 不併入 parser 修改，且 015 實作／驗收須等 parser 修正與全文候選重抽；50 條精確率／30 篇召回率改抽未看過驗收樣本
- [x] unresolved 與 parser 漏抓率已明確分開；第一版重抽只做 quality sample 與 demo 展示子集，不重抽全量 4,714,967 筆
- [x] Graph API v1 ADMIN_ONLY 與面試展示方式（錄影／截圖或另開具名唯讀 demo 規格）已記錄

## Notes

- 2026-12-27 唯讀 SQL 盤點發現：現行版本條文 236,995 列中 222,152 列為正式 A 條文且正規化鍵唯一；14,843 列為空 `article_no` 的 C 章節標題，必須排除，否則會產生 1,854 個重複群組。
- 200 篇 parser 抽樣摘要保存在 `.run/citation-graph/parser-audit/summary.json`（gitignored）；此為 targeted pattern 量測，完整漏抓比例仍需 016 修正後人工抽樣確認。
- 本階段禁止應用程式碼、資料庫、Docker Compose、依賴設定變更，禁止 commit／push；尚未實作任何 tasks。
