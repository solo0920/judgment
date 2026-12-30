# Specification Quality Checklist: Citation Parser Missing-Pattern Fix

**Purpose**: Validate specification completeness and quality before planning
**Created**: 2026-12-27
**Feature**: [spec.md](../spec.md)

## Content Quality

- [x] Focused on user value — 修正引用漏抓，讓 015 圖譜與共引分析建立在可靠輸入上
- [x] No implementation code required — 尚未實作，只定義行為與驗收
- [x] Required sections completed — User Scenarios、Requirements、Key Entities、Success Criteria、Assumptions

## Requirement Completeness

- [x] All observed miss classes covered — `X之N條`、`X-N條`、相鄰並列、跨項／款並列、篇內簡稱（`下稱／以下簡稱`）、`同法`
- [x] Normalization specified — 三種 `第157條之1／第157之1條／第157-1條` 必須同一 canonical key
- [x] False-positive guard specified — 非白名單 `同法`、`合同法` 等詞語不得錯歸；簡稱需本篇內定義且白名單
- [x] Source metadata specified — `CitationItem` 增加 `source_text`、`source_start`、`source_end`，且為原始全文 offset
- [x] Backward compatibility specified — 既有 `law_name`／`article_no`／`text` 與 RAG 欄位／prompt 不退化
- [x] Development vs acceptance sample separated — 200 篇只作 dev/regression；50 條精確率／30 篇召回率抽未看過且排除 dev jids 的新樣本
- [x] Scope bounded — 第一版只重抽證券交易法展示子集與 quality sample；不含全量 4,714,967 筆重抽、Neo4j、015 實作
- [x] Re-extraction candidate method specified — 先以全文候選搜尋，不沿用舊 `citations`
- [x] Dry-run and rollback required before PostgreSQL update
- [x] `citation_count` semantics corrected and excluded from graph attributes
- [x] Measurable acceptance criteria — unseen 50 precision ≥96%、unseen 30 recall ≥90%、200-sample dev before/after、synthetic regression cases、false-positive audit

## Notes

- Baseline measurement: `.run/citation-graph/parser-audit/summary.json` (gitignored), 2026-12-27 read-only SQL sample 200.
- Additional read-only sample results: alias definition/use 2 judgments, 6 missed unique keys; item/paragraph parallel (e.g. `第171條第1項第1款、第179條`) 39 judgments, 29 missed unique keys.
- 200 篇樣本只用於開發／回歸；最終驗收需另抽未看過判決，避免分數偏高。
- 015 實作前置為本 spec 的修正與重抽完成；本 spec 目前尚未核准與實作。
