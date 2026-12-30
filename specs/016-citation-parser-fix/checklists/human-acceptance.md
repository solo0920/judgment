<!-- speckit:human-acceptance-visible -->
# 016 人工驗收清單（前置人工閘門）

**Status**: Approved via web manual acceptance (2026-12-27T15:54:10Z, actor solo4study@gmail.com)

## 人工驗收

- [ ] **T018-RECALL** 通讀 30 篇 acceptance sample 全文，填寫 `.run/citation-graph/acceptance/t018-recall-review.jsonl`，召回率達 ≥90%
- [ ] **T018-PRECISION** 核對 50 條引用與原文，填寫 `.run/citation-graph/acceptance/t018-precision-review.jsonl`，精確率達 ≥48/50
- [ ] **T019-RECHECK** 若 T018 未達門檻或有新增誤抓，只在 dev sample 修正並重新封存未看過的 acceptance split（達門檻可註記不適用）
- [ ] **T015-QUALITY** 審閱並核准 `.run/citation-graph/reextract/quality_sample_v1-dry-run/reextract-report.md`
- [ ] **T015-DEMO** 審閱並核准 `.run/citation-graph/reextract/demo_securities_v1-dry-run/reextract-report.md`
- [ ] **T020-SIGN** 完成 `.run/citation-graph/acceptance/parser-report.md` 的人工審閱結論與簽核
- [ ] **T016B-APPLY** 核准正式 PostgreSQL apply 範圍與備份／rollback 計畫（須待前述項目通過）
- [ ] **T021-HANDOFF** 確認最終檢查與 015 交接摘要可交付
