# Phase 0 Pilot 設計：官方條文題庫、Schema 與分流規則

- **日期**：2026-12-07
- **狀態**：設計完成；Phase 1 尚未生成題目
- **目標**：用官方現行條文建立 200–300 題 pilot，驗證「LLM 起草＋人工覆核」的產能與品質，再決定是否擴大。
- **前置**：`docs/phase0/authorization-matrix.md` 的授權結論；法務確認前只做 internal pilot。

---

## 1. 為什麼先做官方條文，而不是外部資料集

依 Phase 0 授權查核：

- `tw-legal-qa-chat`／`tw-legal-qa-3M`：NC-ND，排除。
- `tw-legal-synthetic-qa`：上游 ChatGLM3 與 `tw-processed-judgments` 授權不明，排除。
- `NchuNLP`：不是公開資料集，排除。
- `tw-law-article-chat`：只作參考，不直接匯入答案。

因此 pilot 的題目與答案來源改為：

```text
全國法規資料庫現行條文
  → LLM 依條文起草題目與答案
  → 自動驗證
  → 人工對照官方條文覆核
  → accepted
```

這與現行 `question_bank_ai.py` 的 AI 起草、`pending_review`、人工審閱流程一致。

---

## 2. Pilot 抽樣結果

### 2.1 產出檔案

| 檔案 | 內容 |
| --- | --- |
| `data/benchmarks/phase0_pilot_candidates.json` | 300 個官方條文候選（200 金融、100 非金融），含條文摘要、hash、官方 URL |
| `data/benchmarks/phase0_financial_whitelist_reconciliation.csv` | 99 項金融白名單對現行法規的對帳結果 |
| `scripts/phase0_sample_pilot_candidates.py` | 可重跑的抽樣腳本 |

重跑：

```bash
uv run python scripts/phase0_sample_pilot_candidates.py
```

### 2.2 抽樣方法

- 來源：`LawDocument` current + `LawArticleVersion` 的 current `law_version_id`，只取 `article_type=A` 的實際條文。
- 金融：99 項白名單中可精確對應且未廢止的現行法規（72 部），先每部法規抽 2 條，再隨機補足到 200 條。
- 非金融：從**全法規母體**（8,284 部有效法規／命令，排除 99 白名單與 3,525 部廢止法規）按 `source_type`＋`law_category` 前兩層分層，先取 300 部法規池，再每部最多 1 條，取 100 條；目前覆蓋 100 部不同的非白名單法規。
- 服務邊界：金融候選是服務範圍；非金融候選**不列入服務範圍**，只用於 out-of-scope／reference-law 查驗測試。
- 長條文優先：每部法規先取 80 字以上的條文；只有為了法規覆蓋才取短條文。
- 品質旗標：`short_lt_80`、`commencement`、`purpose`、`definition`、`cross_reference`，供 Phase 1 跳過或改題型。
- 種子：`20261207`，可重現。
- 目前版本：`law_version_id=5`、`order_version_id=6`；索引 alias `legal_articles_current` → `legal_articles_v007`，222,144 points。

### 2.3 白名單對帳結果

```text
99 項白名單
  74 項可精確對應現行法規
  72 項為有效（未廢止）現行法規
   2 項精確對應但屬廢止法規（信用合作社／票券商內部控制）
  25 項需要人工對帳
```

需要對帳的原因：

- 法規已改名（例如「臺灣地區與大陸地區金融業務往來及投資許可辦法」 vs 現行「…管理辦法」）。
- 同名但有多個修正版本（例如「證券投資信託事業管理規則（72.05.26 訂定）」與「（93.10.30 訂定）」）。
- 舊名稱／已廢止（例如「金融機構不良資產處理法」）。
- 白名單名稱與現行命令名稱不完全相同（例如「票券商管理規則」 vs 「票券商管理辦法」）。

**Phase 1 禁止直接把 99 項白名單當成 current law 清單。** 必須先完成 `phase0_financial_whitelist_reconciliation.csv` 的人工對帳，否則金融／非金融分類會出現偽陽性／偽陰性。

---

## 3. 題庫 Schema（Phase 1 目標）

現有 `QuestionBankItem` 已支援大部分欄位；Phase 1 建議增加 `provenance`、`scope`、`quality_tier`。MVP 可先用 `rubric`／`tags`／`notes` 承載，但正式版應有結構化欄位。

```json
{
  "question": "銀行法第 29 條之 1 對銀行辦理授信業務有什麼主要限制？",
  "question_type": "law_concept",
  "difficulty": "medium",
  "expected_laws": [
    {"law_name": "銀行法", "source_type": "law"}
  ],
  "expected_articles": [
    {
      "law_name": "銀行法",
      "source_type": "law",
      "article_no": "第 29-1 條",
      "content_hash": "..."
    }
  ],
  "expected_judgments": [],
  "reference_answer": "依現行條文……（只根據條文內容整理，不加入條文以外的法律推論）。",
  "rubric": {
    "citation_correct": true,
    "answer_grounded": true,
    "scope_correct": true,
    "must_refuse": false
  },
  "tags": ["銀行法", "授信", "第29-1條"],
  "visibility": "shared",
  "source": "official_law_llm",
  "scope": "financial",
  "quality_tier": "silver",
  "provenance": {
    "law_source_url": "https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=G0380001",
    "law_version_id": 5,
    "article_content_hash": "...",
    "retrieved_at": "2026-12-07T00:00:00+00:00",
    "license": "OGDL-Taiwan-1.0",
    "attribution": "資料來源：全國法規資料庫（法務部）",
    "generation": "llm",
    "generation_model": "gemma3:4b",
    "generation_batch": "phase0-pilot-2026-12-07",
    "reviewed_by": "",
    "reviewed_at": null
  }
}
```

### 3.1 欄位規則

| 欄位 | 規則 |
| --- | --- |
| `question` | 使用者自然問法；不得直接貼條文全文；至少 4 字 |
| `question_type` | `law_concept`／`article_lookup`／`structured`／`refusal`／`general` |
| `difficulty` | `easy`／`medium`／`hard` |
| `expected_laws` | 必須是 current `LawDocument`；名稱需與 DB 一致或經 alias 對帳 |
| `expected_articles` | 必須是 current `LawArticleVersion`；必須帶 `content_hash` |
| `expected_judgments` | pilot 先留空；判決評測另行處理 |
| `reference_answer` | 只能根據 expected articles 的內容；不得加入條文沒有的結論 |
| `rubric` | 至少包含引用正確、答案忠實、scope 正確、是否應拒答 |
| `visibility` | pilot 一律 `shared`；不得用外部資料當 `holdout` |
| `source` | `official_law_llm`（或 `official_law_manual`） |
| `scope` | `financial`／`non_financial`／`ambiguous` |
| `quality_tier` | `gold`（人工撰寫＋法務核對）／`silver`（LLM 起草＋人工覆核）／`bronze`（僅自動驗證） |
| `provenance` | 官方 URL、版本、hash、取得日期、授權、生成方式、覆核人 |

---

## 4. 金融／非金融三分類規則

| 類別 | 判斷 | 後續 |
| --- | --- | --- |
| `financial` | expected law 在已對帳的 99 項白名單；或題目明確引用白名單法規／條文 | 進金融題庫候選 |
| `non_financial` | expected law 不在白名單，且無金融關鍵詞、無金融法規引用 | 進非金融／reference-law 測試集 |
| `ambiguous` | 有金融關鍵詞但法律關係不明、同時涉及民法／金融法、或 expected law 缺失 | 人工判定，不自動進任何一邊 |

> **重要語意**：這裡的 `financial` 是「在 99 項白名單範圍內」，不是「法律關係實質上屬於金融」。白名單包含 `民法`、`消費者保護法`、`個人資料保護法`、`公司法`、`票據法`、`海商法` 等一般民商法，因此非金融對照組必須完全排除這 99 項白名單，不能只用「看起來像民法」來判斷。

### 4.1 實作順序

1. 先用 **expected law** 比對已對帳的白名單；不要先用問題關鍵詞。
2. 沒有 expected law 的題目，才從答案抽取法規名稱／條號。
3. 仍無法判斷的，一律 `ambiguous`。
4. 建立 200–300 題人工標註的 calibration set，量測 precision／recall；特別看民法金錢糾紛、繼承、勞動、一般契約。

### 4.2 現行 guard 的調整方向

目前 `law_rag.is_financial_query()` 已調整為：

1. 問題明確指名檢索到的**非白名單法規**時，一律 out-of-scope，即使名稱含「保險、銀行、基金、投資」等金融關鍵詞。
2. 檢索到白名單法規，或問題明確指名白名單法規／alias，則 in-scope。
3. 沒有明確法規的泛金融問題，才使用關鍵詞 fallback。

全法規查驗結果：

```text
有效法規／命令        8,284
白名單有效法規           72
非白名單有效法規      8,212
false positives            0
false negatives            0
```

報告：`data/benchmarks/phase0_scope_verification_all_laws.json`

這代表「非 99 白名單不列入服務範圍」已在 scope guard 層面成立；非白名單法規只用於 out-of-scope 查驗與 reference-law 列表。

---

## 5. Phase 1 題目生成規則

Phase 0 只抽條文，不生成題目。Phase 1 生成時建議：

### 5.1 題型配額（300 題示例）

| 題型 | 數量 | 說明 |
| --- | ---: | --- |
| `article_lookup` | 60 | 指定法規＋條號，答案可直接對照條文 |
| `law_concept` | 120 | 依條文改寫成概念題，測語意檢索 |
| `structured` | 30 | 條文數、章節、生效日等可驗證問題 |
| `refusal`／out-of-scope | 60 | 非金融或超出範圍，預期只列參考法規、不產生判決 |
| `ambiguous` 人工題 | 30 | 跨民法／金融法、金錢糾紛、繼承等易混淆案例 |

實際配額可依 pilot 結果調整。

### 5.2 生成限制

- 一次只依據一個主要條文（可帶 1–2 個相關條文）。
- 問題不得直接貼條文；需改寫成使用者會問的自然問法。
- 答案只能使用 expected articles 的內容；不得引用未提供的條文或判決。
- 不得生成法律意見、預測判決、或「你應該怎麼做」的建議。
- 每個答案至少包含一個可驗證的條號。
- 非金融題不得生成判決案例；只列法規／條文。

### 5.3 自動驗證

每題進 `pending_review` 前檢查：

- `expected_laws` 存在且 current。
- `expected_articles` 存在且 `content_hash` 與 current 版本一致。
- `reference_answer` 包含 expected article 的條號。
- 問題與答案不含簡體字、中國法制用語、非台灣管轄詞。
- 問題與答案不含 PII（姓名、地址、身分證、電話）。
- 與現有題目 fingerprint／語意重複。
- 答案長度與問題長度在合理範圍。
- `rubric` 與 `scope` 已填。

### 5.4 人工覆核

- 一律 `pending_review`、`visibility=shared`、`quality_tier=silver`。
- 審閱者必須對照官方條文，確認：
  - 條號正確。
  - 答案沒有超出來源。
  - 問題沒有誘導或錯誤前提。
  - scope 分類正確。
- 核准後才 `accepted`；有問題則 `changes_requested` 或 `rejected`。
- 記錄 reviewer、decision、rubric、comment、時間。

---

## 6. 非金融 reference-law 回覆模式

Phase 1 需新增 `out_of_scope_law_reference`：

```json
{
  "status": "operational",
  "answer_source": "out_of_scope_law_reference",
  "answer": "本題不在目前納入的 99 項金融法規範圍，因此不提供判決案例或法律分析。以下僅列出可能相關的法規條文，供參考：...",
  "judgments": [],
  "citations": [],
  "law_sources": [
    {
      "law_name": "醫療法",
      "source_type": "law",
      "articles": [
        {"article_no": "第 82 條", "law_url": "..."}
      ]
    }
  ],
  "retrieval": {
    "status": "not_financial",
    "mode": "out_of_scope_law_reference"
  }
}
```

規則：

- 不呼叫 LLM。
- 不檢索判決；`judgments=[]`、`citations=[]`。
- 從 `law_sources` 排除 99 項白名單。
- 最多 1–3 部法規、每部 1–3 條。
- 分數太低時回覆「目前無法可靠判斷參考法規」。
- 固定免責聲明：不是法律意見、沒有判決案例、不取代律師。

現有 test `test_non_financial_question_returns_scope_notice` 目前預期 `law_sources=[]`，Phase 1 需同步更新。

---

## 7. Pilot 驗收門檻

| 指標 | 建議門檻 | 未達到的處理 |
| --- | --- | --- |
| 法規／條文驗證通過率 | ≥ 95% | 改善 prompt 或抽樣 |
| 完全重複率 | < 2% | 加強 dedupe |
| 管轄／用語污染率 | < 1%（人工判定） | 加 jurisdiction filter |
| 人工接受率 | ≥ 60% | 若太低，調整生成方式或題型 |
| 每題審閱時間 | 先量測 | 若 > 15 分鐘，改抽樣／分級 |
| 金融題誤拒率 | ≤ 5% | 調整 scope guard |
| 非金融判決洩漏 | 0 | 阻擋上線 |
| 條文版本 stale | 0 | 重新驗證 |

---

## 8. Phase 1 進入條件

Phase 0 完成後，Phase 1 開始前應確認：

- [ ] 法務確認 OGDL 標示格式（至少 internal pilot 可用）。
- [ ] 命令／英譯／API 授權已標示「待確認」或已確認。
- [ ] 99 項白名單的 25 項待對帳已完成或明確排除。
- [ ] 300 個候選條文已人工抽查至少 30 個，確認 law/article 對應正確。
- [ ] 題庫 schema（provenance／scope／quality tier）已決定。
- [ ] 非金融回覆模式與測試案例已定義。
- [ ] 審閱者與工時已指派。

---

## 9. 已知缺口

1. **25 項白名單待對帳**：不完成會影響金融／非金融分類。
2. **`expected_judgments=0`**：這批官方條文題庫只補法規／條文，不補判決檢索 ground truth。
3. **判決 API 未接**：若要判決評測，需另外申請司法院 API 並確認條款。
4. **非金融 reference-law 尚未實作**：Phase 1 需新增 answer source 與測試。
5. **holdout=0**：依 `specs/013` 仍需人工撰寫，不能由這批 pilot 直接升級。
6. **LLM 生成題目的法律品質**：仍需人工逐題覆核，不能只看自動驗證。

---

## 10. 參考

- `docs/phase0/authorization-matrix.md`
- `docs/external-legal-qa-dataset-evaluation-2026-12-07.md`
- `data/benchmarks/phase0_pilot_candidates.json`
- `data/benchmarks/phase0_financial_whitelist_reconciliation.csv`
- `scripts/phase0_sample_pilot_candidates.py`
- `src/judgment/question_bank.py`
- `src/judgment/question_bank_ai.py`
- `specs/013-quality-holdout/authoring-plan.md`
