# 外部法律問答資料集與官方條文題庫建置評估報告

- **日期**：2026-12-07
- **版本**：v2（授權查核更新版）
- **狀態**：評估草案，尚未實作
- **依據**：本 repo 現況、各資料集 Hugging Face 頁面、政府資料開放平臺與司法院公開宣告，以及同事《外部法律問答資料集授權查核與決策簡報（2026-12-07 更新版）》
- **聲明**：以下為工程、資料治理與產品風險評估，不構成法律意見；授權條款應由法務確認。

> **本版重點**：依同事的授權查核，五個外部來源中 **四個排除、一個附條件保留**；本報告主軸改為 **以全國法規資料庫官方條文自建題庫**，外部資料只作參考，不作為 production 依賴。原 v1 對 `tw-legal-synthetic-qa` 的導入建議不再適用。
>
> **Phase 0 產出**：`docs/phase0/README.md`、`docs/phase0/authorization-matrix.md`、`docs/phase0/pilot-design.md`、`docs/phase0/validation-report.md`、`data/benchmarks/phase0_pilot_candidates.json`、`data/benchmarks/phase0_pilot_candidates_validation.json`、`data/benchmarks/phase0_scope_verification_all_laws.json`、`data/benchmarks/phase0_pilot_spotcheck_30.csv`、`data/benchmarks/phase0_pilot_spotcheck_30.html`、`data/benchmarks/phase0_financial_whitelist_reconciliation.csv`、`data/benchmarks/phase0_financial_whitelist_proposed_mapping.csv`、`scripts/phase0_sample_pilot_candidates.py`、`scripts/phase0_propose_whitelist_mapping.py`、`scripts/phase0_validate_candidates.py`、`scripts/phase0_verify_scope_all_laws.py`、`scripts/phase0_render_spotcheck_html.py`。

---

## 0. 結論摘要

1. **外部資料不作為題庫主體**：
   - `tw-legal-qa-chat`、`tw-legal-qa-3M`：CC BY-NC-ND 4.0，排除。
   - `NchuNLP/Legal-Document-Question-Answering`：是模型，不是公開資料集，排除。
   - `tw-legal-synthetic-qa`：授權與上游資料有疑慮，排除。
   - `tw-law-article-chat`：CC BY-SA 4.0、gated、授權標示不一致；**附條件保留，只當候選題參考**。
2. **建議主來源：全國法規資料庫官方條文**。法律資料檔為政府資料開放授權條款第 1 版（OGDL-Taiwan-1.0），可重製、改作、公開傳輸與商業利用，須註明出處；沒有 share-alike、非商業或禁止改作限制。命令資料檔、英譯檔與 API 條款仍待確認。
3. **作法是「官方條文＋LLM 起草＋人工覆核」**：這與現行 `question_bank_ai.py` 的 AI 起草、`pending_review`、人工審閱流程一致。外部資料不再承擔大量匯入與清洗工作。
4. **現有系統已具備大部分能力**：題庫狀態、版本、stale 驗證、人工審閱、rubric、benchmark suite、holdout 輪替、法規條文向量索引（222,144 條）都已存在。缺的是 **provenance（來源／版本／授權）**、**金融／非金融三分類**、**非金融參考法規回覆模式**。
5. **非金融回覆技術上可行**：目前 RAG 在金融 scope guard 之前就已檢索法規條文，只是 out-of-scope 分支把 `law_sources` 清空。可改成「列出 1–3 個非金融參考法規／條文，但不檢索判決、不呼叫 LLM、不生成法律分析」。
6. **服務範圍嚴格限 99 白名單**：只有 99 項金融白名單內的現行法規屬於服務範圍；其他 8,212 部有效法規／命令只作為 out-of-scope 查驗測試，不進服務回答。`is_financial_query()` 已改為：問題明確指名非白名單法規時一律 out-of-scope，即使名稱含「保險、銀行、基金、投資」等金融關鍵詞。全法規查驗目前 false positive／negative 皆為 0。
7. **holdout 仍須人工撰寫**：依 `specs/013-quality-holdout/authoring-plan.md`，holdout 必須由人撰寫、人工核對官方條文；外部資料或 synthetic 不能直接變成 holdout。
8. **先做 200–300 題 pilot**：量測條文驗證通過率、重複率、人工接受率、每題審閱時間，再決定是否擴大。工程粗估 20–35 人日，但因不再處理多個外部資料集，實際可能偏低，Phase 0 後重估。

---

## 1. 現況盤點

### 1.1 題庫與人工審閱

`question_bank_items` 已支援：

- 題目、題型、難度、狀態、版本
- `expected_laws`、`expected_articles`、`expected_judgments`
- `reference_answer`、`rubric`、`tags`
- `visibility`（`shared`／`holdout`）
- `source`、`notes`
- `content_hash`、`stale`、`stale_reason`
- 建立者、審閱者、審閱批注、最後審閱時間
- 版本快照 `question_bank_item_versions`
- 審閱紀錄 `question_bank_reviews`

狀態流程：

```text
draft → pending_review → accepted / rejected / changes_requested
                      → retired
```

`accepted`、未 stale、且具備 `expected_laws`／`expected_articles`／`expected_judgments` 或 `rubric.must_refuse` 的題目，才會被視為 benchmark-ready。**只有題目與答案、但沒有法規／條文標註的資料，不能直接進 benchmark。**

目前 production 題庫（2026-12-07 查詢）：

| 項目 | 數量 |
| --- | ---: |
| 題庫總數 | 32 |
| `accepted` | 25 |
| `changes_requested` | 7 |
| `holdout` | 0 |
| 有 `expected_laws` | 31 |
| 有 `expected_articles` | 31 |
| 有 `expected_judgments` | 0 |
| 有 `reference_answer` | 32 |
| stale | 0 |

來源以 `pilot_30` 為主（29 題），另有 2 題 manual、1 題 `ollama_auto`；全部是 `shared`，沒有 holdout。目前題庫是小型開發集，不是大規模訓練集。

`question_bank_ai.py` 已經會用本機 LLM 依檢索到的法規條文產生草稿，寫入時 `source=ollama_auto`、`status=pending_review`，再由人工審閱。**目前不是完全「人工給答案」，而是「AI 起草＋人工覆核」。**

### 1.2 金融 scope 與非金融回覆

金融範圍由 `documents/金融法規.md` 的 99 項白名單定義。`law_rag.is_financial_query()` 目前以：

1. 檢索到的法規名稱命中白名單，或
2. 問題文字命中法規名稱／別名，或
3. 問題文字命中金融關鍵詞

判斷是否 in-scope。這個 guard 的缺點是：

- 問題出現「貸款」「保險」「銀行」等詞就可能被判定金融，即使爭點是民法繼承、夫妻財產或一般契約。
- 口語化金融問題若沒命中關鍵詞，可能被誤判非金融。
- `law_sources` 是語意檢索結果，非金融問題也可能檢索到金融法規，讓 guard 誤判 in-scope。

目前非金融回覆是：

```text
本RAG提問功能主要以金融相關判決為主。
此問題未對應 99 項金融相關法規，因此不生成判決 RAG 回答。
```

回覆中 `judgments=[]`、`citations=[]`、`law_sources=[]`，沒有列出參考法規。這與「回答本題不在金融法規中，但可以回答參考的法律有那些，不會有案例判決」不同，需要新增 out-of-scope 回覆模式。

技術上可行：法規條文向量索引 `legal_articles_current` 指向 `legal_articles_v007`，有 **222,144** 個條文點、維度 1024；資料庫有 **11,809** 部現行法規／命令與 **4,714,967** 筆現行判決。法規檢索在 scope guard 之前就已執行，可直接重用 `law_sources`，只顯示法規名稱／條號，不進入判決檢索與 LLM。

### 1.3 「訓練」目前指的是什麼

這個 repo 目前**沒有微調（fine-tuning／SFT／DPO）pipeline**。題庫主要用於：

- RAG benchmark（`benchmark.py`）
- retrieval recall（law／article／judgment）
- LLM judge 與人工 rubric 評分
- holdout 輪替與回歸測試

因此「外部資料進入 RAG 訓練流程」需要先定義：

- **A. RAG 評測／benchmark**：現有流程可直接延伸，重點是 expected laws/articles 與人工標註。
- **B. 模型微調**：目前沒有 pipeline，且授權、資料量、品質、去識別化要求更高。

本報告以 **A（評測／benchmark）** 為主；若要走 B，應另立專案評估。

---

## 2. 授權查核結果

### 2.1 總表

| 來源 | 授權查核結果 | 決定 |
| --- | --- | --- |
| `tw-legal-qa-chat`（527 題） | CC BY-NC-ND 4.0；資料卡列為不適用商業模型訓練，也不可改作或衍生散布 | **排除** |
| `tw-legal-qa-3M`（5,393 題） | CC BY-NC-ND 4.0；qa-chat 為其子集，限制相同 | **排除** |
| `NchuNLP/Legal-Document-Question-Answering` | 是 BERT 問答模型，不是題庫；未找到公開資料集，也未看到授權聲明 | **排除**（除非作者提供資料與書面授權） |
| `tw-legal-synthetic-qa`（9,631 題） | 標示 Apache-2.0，但由 ChatGLM3 從判決書取樣生成；ChatGLM3 商業使用須先登記；上游 `tw-processed-judgments` 授權未查到；資料卡自承有簡中用語與法條、法院名稱錯誤 | **排除**（上游有疑慮） |
| `tw-law-article-chat`（1,652 題） | CC BY-SA 4.0；條文為政府公開資料，問答由未具名的 LLM 生成；資料卡 Repository 連結指向另一個標示 Apache-2.0 但近乎空白的 repo，標示不一致 | **附條件保留**，只當候選題參考 |
| **全國法規資料庫法律資料檔** | 政府資料開放授權條款第 1 版（OGDL-Taiwan-1.0），免費，每月更新，ZIP／XML 下載 | **建議採用** |

### 2.2 各來源細節

#### `tw-legal-qa-chat`／`tw-legal-qa-3M`

- 兩者都是 CC BY-NC-ND 4.0。
- `tw-legal-qa-chat` 只有 527 題，且是 `tw-legal-qa-3M` 的對話格式子集；同時匯入會重複。
- ND 條款限制改作與衍生散布；把「情境＋解答」拆成 question／reference_answer 就是改作。
- 不適合作為商業產品、微調訓練或可對外散布的題庫。

#### `NchuNLP/Legal-Document-Question-Answering`

- Hugging Face 上是 `bert-base-chinese` 的 extractive QA **模型**，不是 dataset。
- 該組織目前沒有公開 dataset；模型卡只列 `datasets: LegalDocumentDataset`，沒有授權標示。
- 若要使用，必須向作者取得 `LegalDocumentDataset` 與書面授權；在此之前不列入。

#### `tw-legal-synthetic-qa`

- 資料卡明說由 `THUDM/chatglm3-6b-32k` 從 `lianghsun/tw-processed-judgments` 取樣生成。
- ChatGLM3 的模型授權要求商業使用先填問卷登記；授權是可撤銷、非再授權，且以中國法律為準據法。資料集標示 Apache-2.0，不能自動消除上游模型與上游判決資料的權利疑慮。
- `tw-processed-judgments` 目前查不到公開頁面與授權，無法確認判決資料的來源與再授權。
- 資料卡自承有一定比例簡中用語、半型標點、法條名稱與法院名稱錯誤；我抽樣 500 題也看到類似情況。
- 因此不再作為 negative／robustness 測試來源；若未來要重新考慮，必須先取得上游資料與模型的書面授權。

#### `tw-law-article-chat`

- 1,652 題、993 部法規，輸入格式為「法規名稱§條號」。
- CC BY-SA 4.0；HF gated，需登入同意條款。
- 問答與 chosen/rejected 由未具名 LLM 生成；資料卡自承不保證法律正確性、條文可能未反映最新修正。
- 資料卡的 Repository 連結與授權標示不一致（同事查核發現）。
- **只保留為候選題參考**：可參考其題型、法規覆蓋與 expected law/article 標註方式，不直接匯入答案，也不作為 production 題庫的唯一來源。
- 若真的要使用，需法務確認 CC BY-SA 的 attribution／share-alike，並向作者確認生成模型與授權細節。

#### 全國法規資料庫官方條文

- 法律資料檔為 OGDL-Taiwan-1.0：無償、非專屬、可再授權，不限時間與地域，可重製、改作、編輯、公開傳輸，並開發產品或服務；使用時須註明出處。
- 授權範圍只涵蓋著作權，不含專利、商標等其他智慧財產權。
- 不得惡意變更資訊；若展示資訊與原資料不符且可歸責，使用者自負民刑責任。
- 涉及個人資料時，使用者須自行依個資法處理。
- 沒有 share-alike、沒有非商業或禁止改作限制。
- **尚待確認**：命令資料檔、英譯法規、API 使用條款是否適用同一授權。

### 2.3 對原報告的影響

- 外部來源由五個縮為一個附條件保留（`tw-law-article-chat`），題量上限約 1,652 題；pilot 200–300 題仍可行。
- 「生活情境」類題目沒有合法的第三方來源，改由官方條文＋LLM 起草、人工覆核補足。
- synthetic 原定的 negative／robustness 測試用途取消。
- Phase 0 的授權確認縮減為：法務確認 OGDL-Taiwan-1.0 的標示義務；決定是否聯絡 `tw-law-article-chat` 作者詢問生成模型與授權。

### 2.4 尚未確認的事項

1. 「中文法規／命令資料檔」與「英譯法規」的授權：目前只確認法律資料檔。
2. 法規 API 的使用條款：現有索引來源是官方 API，但 API 條款與資料檔授權是否完全一致，仍需確認。
3. 司法院裁判書開放 API 的使用條款：API 需在司法院資料開放平臺申請帳號與 Token，申請條款可能更具體；裁判書平臺本身的條款未查到。
4. `tw-processed-judgments` 的授權：搜尋不到頁面；同作者鄰近資料集授權不一致，不能推定為寬鬆授權。
5. `tw-law-article-chat` 的生成模型與 Repository 授權標示不一致：需向作者確認。

### 2.5 現有 222,144 條法規索引的來源

我已核對本機 manifest：

```text
data/laws/raw_parquet/law/20261113/.../manifest.json
  source_url = https://law.moj.gov.tw/api/ch/law/json
  row_count  = 1,351
  source_label = 中文法規

data/laws/raw_parquet/order/20261113/.../manifest.json
  source_url = https://law.moj.gov.tw/api/ch/order/json
  row_count  = 10,458
  source_label = 中文命令
```

因此目前 `legal_articles_current` → `legal_articles_v007` 的 222,144 條索引，來源是**全國法規資料庫官方 API**，不是 `tw-*` 第三方資料集。這降低了索引本身的第三方授權風險；仍需確認 API 條款、命令資料檔與英譯檔授權。

---

## 3. 對你提出流程的逐項評估

### 3.1 建立題目資料庫：改以官方條文為核心

建議不要把「外部資料集匯入」當主流程，而是：

```text
官方現行條文
  → 選定法規／條文
  → LLM 依條文起草題目與答案
  → 自動驗證（條號、版本、引用、PII、重複）
  → 人工對照官方條文覆核
  → accepted
  → benchmark suite
```

每題應記錄 provenance：

- 法規名稱、law_key、條號
- 條文版本／`content_hash`
- 官方來源 URL
- 取得日期
- 題目與答案的生成方式（LLM／人工）
- 授權（OGDL-Taiwan-1.0）
- 覆核人與覆核時間

這比匯入外部資料集更單純，也更容易符合 OGDL 的標示義務。

`tw-law-article-chat` 只作為參考：可看它如何標 expected law/article、如何覆蓋 993 部法規，但不要把它的 LLM 生成答案直接當 reference answer。

### 3.2 金融／非金融篩選：三分類，以 expected law 為主

外部資料不再大量匯入，但分類規則仍然需要。建議：

| 類別 | 判斷方式 | 後續 |
| --- | --- | --- |
| `financial` | expected law 明確在 99 項白名單；或題目明確引用白名單法規／條文 | 進金融題庫候選 |
| `non_financial` | expected law 明確不在白名單；**即使名稱含金融關鍵詞也一樣** | 進 out-of-scope／reference-law 查驗測試，不進服務 |
| `ambiguous` | 沒有 expected law、只有金融關鍵詞、或同時涉及白名單與非白名單法規 | 人工判定，不自動進任何一邊 |

`is_financial_query()` 已改為：

1. 問題明確指名檢索到的非白名單法規 → out-of-scope，即使名稱含「保險、銀行、基金、投資」等詞。
2. 檢索到白名單法規，或問題明確指名白名單法規／alias → in-scope。
3. 沒有明確法規的泛金融問題，才使用關鍵詞 fallback。

全法規查驗：

```text
有效法規／命令        8,284
白名單有效法規           72
非白名單有效法規      8,212
false positives            0
false negatives            0
```

報告：`data/benchmarks/phase0_scope_verification_all_laws.json`。仍需 200–300 題人工標註 calibration set，量測口語化問題的 precision／recall，特別是「民法金錢糾紛」「繼承」「勞動」「一般契約」。但「明確指名非白名單法規」已不會被誤判 in-scope。

### 3.3 金融題進 RAG 流程：先分清楚 benchmark 還是 fine-tune

**如果是 RAG benchmark**：

- 題目必須有 `expected_laws`／`expected_articles`，且為 `accepted`、未 stale。
- 現有 benchmark 已能計算 law recall、article recall、judgment recall、citation valid rate、LLM judge、人工 rubric。
- 這條路徑變動最小，建議先做。

**如果是模型微調**：

- 目前沒有訓練程式、資料切分、去泄漏、訓練／驗證／測試管線。
- 需要另立專案，定義 base model、訓練格式、GPU 預算、評估方式與法律審閱流程。
- 不建議把「題庫」與「微調資料集」混在同一個資料表。

### 3.4 非金融回覆：技術可行，建議 deterministic

建議新增 out-of-scope 回覆模式：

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

1. **不呼叫 LLM**：只做 deterministic 的法規檢索與列表。
2. **不檢索判決**：`judgments=[]`、`citations=[]`。
3. **只列非金融法規**：從 `law_sources` 排除 99 項白名單。
4. **最多 1–3 部法規、每部最多 1–3 條**。
5. **分數門檻與 fallback**：檢索分數太低時回覆「目前無法可靠判斷參考法規」，不要硬列。
6. **明確 disclaimer**：不是法律意見、沒有判決案例、不取代律師。
7. **測試**：`judgments` 為空、`citations` 為空、不得呼叫 LLM、不得回傳金融白名單法規；金融問題不得被誤判為非金融。

現有 test `test_non_financial_question_returns_scope_notice` 目前預期 `law_sources=[]`；改成新模式後需同步調整。

### 3.5 人工審閱：保留，但先控制產能

現有審閱 UI 已支援待審／退回／已核准／已拒絕／草稿、rubric、批注、版本與 stale 驗證。若要規模化，還需要：

- 匯入批次與來源篩選（若使用外部參考題）
- 自動驗證結果（條文存在、版本、引用格式、重複題）
- 批次指派審閱者、審閱進度、SLA
- 退回原因分類
- 相似題叢集
- 唯讀的原始資料預覽與授權標示

粗估人工量：

- 200–300 題 pilot，每題 5–10 分鐘 → 約 17–50 小時。
- 若每題 10–20 分鐘（查法條、比對版本）→ 約 33–100 小時。
- 若擴大到 1,000–2,000 題，人工審閱可能是數百小時，必須先設計抽樣與分級。

### 3.6 外部 `tw-law-article-chat` 的角色

- 只作題型、法規覆蓋與 expected law/article 標註的參考。
- 不直接匯入它的 LLM 生成答案。
- 若真的要匯入少量題目，需法務確認 CC BY-SA 的 attribution／share-alike，並向作者確認生成模型與授權。
- 不作為 production 題庫的唯一來源，也不作為 holdout。

### 3.7 Holdout

依 `specs/013-quality-holdout/authoring-plan.md`：

- holdout 必須由人撰寫、人工核對官方現行法規／命令原文。
- 不得由 LLM 生成後直接採用，也不得由 shared 題目轉換。
- 外部資料或 `tw-law-article-chat` 只能進 shared／dev／refusal suite，不能進 holdout。
- 目前 production holdout = 0 題；這是既存缺口，應另外安排人工出題。

---

## 4. 主要風險

| 風險 | 嚴重度 | 說明 | 緩解 |
| --- | --- | --- | --- |
| 授權不符 | 高 | NC-ND 禁止商業與改作；synthetic 上游模型與判決資料授權不明；article-chat 標示不一致 | 採官方 OGDL 條文；排除四個來源；article-chat 只作參考 |
| 法律答案錯誤 | 高 | LLM 起草可能引用錯條號、舊法或超出來源 | 以現行 DB 重新驗證；人工逐題覆核；stale 機制 |
| 金融／非金融誤判 | 中高 | 現行 keyword guard 太寬；口語問題易誤判 | 三分類＋expected law 優先＋人工 adjudication |
| 評測泄漏 | 中高 | 同一批題目同時用於 dev 與 benchmark，分數會虛高 | 固定 split；holdout 人工撰寫；不得把 holdout 放進 shared／匯出 |
| 審閱產能不足 | 高 | 上萬題不可能全人工深審 | 200–300 pilot；分級 gold/silver/bronze；抽樣與自動驗證 |
| PII／著作權 | 中高 | 判決與案例可能含姓名、地址；資料集編排可能有權利 | 去識別化；只存 jid／條號；授權審查 |
| 繞過審閱 | 中 | `create_item` 可指定 accepted；匯入可帶 status | 外部或 LLM 題目一律 server 端強制 pending_review；audit |
| API 條款變更 | 中 | 法規／判決 API 條款可能與資料檔授權不同 | 法務確認；保存 manifest 與取得日期 |
| 產品責任 | 中高 | 非金融回覆若被當成法律意見 | 明確 disclaimer；只列參考法規；不生成分析 |

---

## 5. 建議實作方案

### 5.1 先做資料治理

1. 建立 **source registry**：官方法規／命令資料檔、API、判決 API 的 URL、授權、取得日期、manifest hash、允許用途。
2. 由法務確認：
   - OGDL-Taiwan-1.0 的標示義務。
   - 命令資料檔、英譯法規、API 條款是否適用同一授權。
   - 司法院裁判書 API 的申請條款（若要做判決評測）。
   - `tw-law-article-chat` 的 CC BY-SA 與 gated 條款（若真的要用）。
3. 建立 attribution／授權頁面，列出官方來源、授權與修改說明。

### 5.2 技術方案

**A. 資料模型**

新增或等價實作：

- `question_bank_items.provenance`（JSON）：法規來源、條文版本／hash、官方 URL、取得日期、生成方式、授權、覆核人。
- `question_bank_items.scope`（`financial`／`non_financial`／`ambiguous`）。
- `question_bank_items.quality_tier`（`gold`／`silver`／`bronze`）。
- 若仍要匯入外部參考題，再增加 `question_bank_import_batches` 與 `import_batch_id`；若只走官方條文＋LLM 起草，可用 provenance 的 `generation_batch` 取代。

MVP 可先用 `tags`＋`rubric`＋`notes`，但 provenance 與 review audit 很難只靠文字欄位維持品質。

**B. 題目生成與驗證 pipeline**

```text
官方現行條文
  → 選定法規／條文
  → LLM 起草題目與答案
  → auto-validation（條文存在、版本 hash、引用格式、PII、重複）
  → scope triage（financial / non_financial / ambiguous）
  → quarantine（pending_review）
  → human review
  → accepted（benchmark-ready）
```

自動驗證至少檢查：

- `expected_laws` 是否為現行法規／命令。
- `expected_articles` 是否存在，且 `content_hash` 是否為現行版本。
- reference_answer 是否包含對應條號；若沒有，標 warning。
- 是否含中國大陸法制用語、簡體字、非台灣管轄詞。
- 是否與現有題目 fingerprint／語意重複。
- 是否含 PII（姓名、地址、身分證、電話）。
- 問題長度、答案長度、是否有虛構引用。

**C. 金融／非金融分流**

- 先以 expected law 對 99 項白名單做精確比對。
- 沒有 expected law 的，再從答案抽取法規名稱／條號。
- 仍無法判斷的，進 ambiguous，不自動分類。
- 建立 200–300 題人工標註的 calibration set。

**D. 非金融回覆**

- 新增 `out_of_scope_law_reference` answer source。
- 重用 scope guard 前的 `law_sources`，排除 99 項白名單。
- 只回法規名稱／條號／官方連結，不回判決、不呼叫 LLM。
- 加上 `judgments=[]`、`citations=[]` 的測試。
- 更新現有 non-financial 測試。

**E. 人工審閱**

- 外部或 LLM 題目一律 `pending_review`、`visibility=shared`、`quality_tier=silver/bronze`。
- 只有人工核准後才能 `accepted` 與進 benchmark。
- 增加 scope／validation status／batch 篩選。
- 記錄 reviewer、decision、rubric、comment、時間。
- 退回原因分類，供後續改善 prompt 與驗證。

### 5.3 分階段建議

| 階段 | 工作 | 產出 | 粗估工程人日（不含法務與審閱） |
| --- | --- | --- | ---: |
| Phase 0 | 授權確認（OGDL、命令／英譯／API）、抽樣、schema 與分流規則 | 授權矩陣、抽樣報告、決策文件 | 2–4 |
| Phase 1 | provenance、官方條文選題、LLM 起草、自動驗證、scope triage | 可重跑的生成與驗證 pipeline | 4–7 |
| Phase 2 | 審閱 UI 篩選／批次／驗證顯示、200–300 題 pilot | pilot 題庫、yield／品質／工時報告 | 5–8 |
| Phase 3 | 非金融 reference-law 回覆模式與測試 | 新 answer source、guard 測試 | 3–5 |
| Phase 4 | 擴大生成、benchmark suite、holdout 流程 | 可持續的題庫營運 | 5–10 |

**總計約 19–34 工程人日**，另加法務審閱與 200–300 題人工審閱時間。因不需處理多個外部資料集的清洗與去重，實際可能偏低，Phase 0 後重估。

### 5.4 Pilot 決策門檻（建議）

| 指標 | 建議門檻 | 未達到的處理 |
| --- | --- | --- |
| 法規／條文驗證通過率 | ≥ 95% | 降低生成量或改善 prompt |
| 完全重複率 | < 2% | 加強 dedupe |
| 管轄／用語污染率 | < 1%（人工判定） | 加 jurisdiction filter |
| 人工接受率 | ≥ 60% | 若太低，調整生成方式或題型 |
| 每題審閱時間 | 先量測 | 若 > 15 分鐘，需改抽樣／分級 |
| 非金融誤判率 | 金融題被誤拒 ≤ 5% | 調整 scope guard |
| 非金融判決洩漏 | 0 | 阻擋上線 |

---

## 6. 建議的最終決策

### 建議採用

1. **以全國法規資料庫官方條文為題庫主來源**，依 OGDL-Taiwan-1.0 標示出處。
2. **官方條文＋LLM 起草＋人工覆核**，沿用現有 `pending_review`／`accepted` 流程。
3. **非金融 reference-law 回覆模式**：只列法規與條文，不檢索判決、不呼叫 LLM。
4. **200–300 題 pilot**：用真實工時與接受率決定是否擴大。

### 附條件保留

- `tw-law-article-chat`：只作題型、法規覆蓋與標註方式的參考；不直接匯入答案。若真的要使用，需法務確認 CC BY-SA 與 gated 條款，並向作者確認生成模型與授權。

### 排除

- `tw-legal-qa-chat`、`tw-legal-qa-3M`：NC-ND。
- `tw-legal-synthetic-qa`：ChatGLM3 上游與 `tw-processed-judgments` 授權不明，且資料卡自承錯誤。
- `NchuNLP`：不是公開資料集，無授權。
- 外部資料作為 holdout。
- 外部答案直接取代人工答案。
- 只用 keyword guard 決定金融／非金融。

---

## 7. 待與同事討論的問題

1. 產品是否商業化或對外展示題目？這決定 `tw-law-article-chat` 的 share-alike 是否構成問題。
2. 是否同意以官方條文自建題庫為主，`tw-law-article-chat` 僅作參考？
3. 命令資料檔、英譯法規與法規 API 的授權是否與法律資料檔一致？
4. 法律審閱由誰負責，每週能投入多少小時？
5. 是否需要用判決做評測？若需要，由誰到司法院資料開放平臺申請並確認條款？
6. 是否寫信給 `tw-law-article-chat` 作者，詢問生成模型與授權細節？
7. 是否要做 fine-tuning？若是，是否另開專案與資料治理預算？

---

## 8. 證據與參考

### 8.1 現況數據

- 題庫：32 題，25 accepted、7 changes_requested、0 holdout；31 題有 expected law/article，0 題有 expected judgment。
- 法規索引：`legal_articles_current` → `legal_articles_v007`，222,144 points，dimension 1024。
- 法規／命令：11,809 部現行資料；判決：4,714,967 筆 current。
- 索引來源 manifest：
  - `https://law.moj.gov.tw/api/ch/law/json`（1,351 筆）
  - `https://law.moj.gov.tw/api/ch/order/json`（10,458 筆）

### 8.2 程式與規範

- 題庫程式：`src/judgment/question_bank.py`、`src/judgment/question_bank_ai.py`
- 題庫資料模型：`src/judgment/models.py`
- 金融 scope：`src/judgment/law_rag.py`
- 非金融分支：`src/judgment/rag.py`
- 法規索引：`src/judgment/legal_index.py`
- Holdout 規範：`specs/013-quality-holdout/authoring-plan.md`
- 題庫與 benchmark 說明：`README.md`

### 8.3 外部參考

- 同事簡報：`/Users/leesolomon/Downloads/外部法律問答資料集授權查核與決策簡報（2026-12-07 更新版）.md`
- 政府資料開放授權條款：<https://data.gov.tw/license>
- 資料集：
  - <https://huggingface.co/datasets/lianghsun/tw-law-article-chat>
  - <https://huggingface.co/datasets/lianghsun/tw-legal-qa-chat>
  - <https://huggingface.co/datasets/lianghsun/tw-legal-qa-3M>
  - <https://huggingface.co/datasets/lianghsun/tw-legal-synthetic-qa>
  - <https://huggingface.co/NchuNLP/Legal-Document-Question-Answering>
