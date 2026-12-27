# Specification Quality Checklist: Citation Parser Missing-Pattern Fix

**Purpose**: Validate specification completeness and quality before planning
**Created**: 2026-12-27
**Feature**: [spec.md](../spec.md)

## Content Quality

- [x] Focused on user value — 修正引用漏抓，讓 015 圖譜與共引分析建立在可靠輸入上
- [x] No implementation code required — 尚未實作，只定義行為與驗收
- [x] Required sections completed — User Scenarios、Requirements、Key Entities、Success Criteria、Assumptions

## Requirement Completeness

- [x] All four observed miss classes covered — `X之N條`、`X-N條`、並列條號、`同法`
- [x] Normalization specified — 三種 `第157條之1／第157之1條／第157-1條` 必須同一 canonical key
- [x] False-positive guard specified — 非白名單／`合同法` 等不得錯歸
- [x] Scope bounded — 第一版只重抽證券交易法展示子集與 quality sample；不含全量 4,714,967 筆重抽、Neo4j、015 實作
- [x] Re-extraction candidate method specified — 先以全文候選搜尋，不沿用舊 `citations`
- [x] Dry-run and rollback required before PostgreSQL update
- [x] `citation_count` semantics corrected and excluded from graph attributes
- [x] Measurable acceptance criteria — 50 precision ≥96%、30 recall ≥90%、200-sample before/after、synthetic regression cases

## Notes

- Baseline measurement: `.run/citation-graph/parser-audit/summary.json` (gitignored), 2026-12-27 read-only SQL sample 200.
- 015 實作前置為本 spec 的修正與重抽完成；本 spec 目前尚未核准與實作。
