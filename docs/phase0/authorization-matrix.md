# Phase 0 授權矩陣與查核紀錄

- **日期**：2026-12-07
- **狀態**：Phase 0 工程查核完成；法務確認待辦
- **範圍**：全國法規資料庫、司法院開放資料、五個外部 Hugging Face 來源
- **聲明**：以下為工程與資料治理查核，不構成法律意見；實際使用前請法務確認。

---

## 1. 決策摘要

| 來源 | 授權查核 | Phase 0 決策 |
| --- | --- | --- |
| 全國法規資料庫：中文法規 | 網站資料開放宣告採 OGDL-Taiwan-1.0；須註明出處 | **採用** |
| 全國法規資料庫：中文命令 | 網站宣告涵蓋網站資料與素材；命令檔未見例外 | **採用，待法務確認** |
| 全國法規資料庫：英譯法規 | 同上；英譯檔可能另有註記 | **保留，待法務確認** |
| 全國法規資料庫 Open API | Swagger 提供 Ch/En × Law/Order；網站宣告是否及於 API 需確認 | **使用現有索引，待法務確認 API 條款** |
| 司法院網站資料 | 網站資料開放宣告採 OGDL-Taiwan-1.0；個資須自行處理 | **可用於判決評測的前提** |
| 司法院資料開放平臺／裁判書 API | 需申請帳號與 Token；使用規範與 API 條款未完成查核 | **待確認；Phase 0 不接判決** |
| `tw-legal-qa-chat` | CC BY-NC-ND 4.0 | **排除** |
| `tw-legal-qa-3M` | CC BY-NC-ND 4.0 | **排除** |
| `NchuNLP/Legal-Document-Question-Answering` | 是模型，不是公開資料集；無授權標示 | **排除** |
| `tw-legal-synthetic-qa` | Apache-2.0，但上游 ChatGLM3 與 `tw-processed-judgments` 授權有疑慮；資料卡自承錯誤 | **排除** |
| `tw-law-article-chat` | CC BY-SA 4.0、gated、LLM 生成、Repository 授權標示不一致 | **附條件保留，只作參考** |

---

## 2. 官方來源查核

### 2.1 全國法規資料庫網站資料開放宣告

查核頁面：<https://law.moj.gov.tw/Service/Copyright.aspx>

重點：

- 法務部網站上刊載之所有資料與素材，其得受著作權保護之範圍，採「政府資料開放授權條款-第 1 版」（OGDL-Taiwan-1.0）發布。
- 以無償、非專屬、得由使用者再授權的方式提供公眾使用。
- 不限時間及地域，可重製、改作、編輯、公開傳輸或為其他方式利用，開發各種產品或服務。
- 授權不會嗣後撤回，使用者無須取得書面授權；**使用時應註明出處**。
- 授權範圍只及於著作權，不及於專利、商標、機關標誌等其他智慧財產權。
- 涉及個人資料時，使用者須自行依個人資料保護法處理。
- 不得惡意變更資訊；若展示資訊與原資料不符且可歸責，使用者自負民刑事責任。
- 部分影音、圖像、樂譜、專人專案撰文或其他著作，若機關特別聲明須經同意，不在宣告範圍。

**Phase 0 判讀**：中文法規、中文命令與英譯法規都在「網站上刊載之資料與素材」範圍內；未見命令或英譯的例外聲明。但因授權矩陣需要逐項確認，仍將命令／英譯列為「待法務確認」，不把它當成已完成的書面授權。

### 2.2 全國法規資料庫 Open API

Swagger：<https://law.moj.gov.tw/api/swagger/index.html>  
OpenAPI JSON：<https://law.moj.gov.tw/api/swagger/docs/v1>

目前提供四個端點：

```text
/Ch/Law/{fileType}
/Ch/Order/{fileType}
/En/Law/{fileType}
/En/Order/{fileType}
```

`fileType` 可為 `xml` 或 `json`。實際下載：

```text
https://law.moj.gov.tw/api/ch/law/json
https://law.moj.gov.tw/api/ch/order/json
https://law.moj.gov.tw/api/en/law/json
https://law.moj.gov.tw/api/en/order/json
```

其中 `en/law/json` 與 `en/order/json` 回傳 ZIP，內含 `EnLaw.json`／`EnOrder.json`。

**待確認**：網站資料開放宣告是否同樣適用 API 輸出；API 是否另有速率、欄位或再散布限制。Phase 0 先把 API 當「與網站同一授權」使用，但法務未確認前不對外承諾。

### 2.3 目前索引來源稽核

本機 manifest：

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

目前 Qdrant：

```text
alias: legal_articles_current
collection: legal_articles_v007
points: 222,144
dimension: 1024
```

**結論**：222,144 條法規索引來自全國法規資料庫官方 API，不是 `tw-*` 第三方資料集。這解決了「索引來源是否為第三方資料」的問題；仍需確認 API 條款與命令／英譯檔授權。

### 2.4 司法院資料

司法院全球資訊網網站資料開放宣告：  
<https://www.judicial.gov.tw/tw/cp-1327-84674-d8e05-1.html>

重點：

- 司法院網站上刊載之所有資料與素材，其得受著作權保護之範圍，採政府資料開放授權條款-第 1 版。
- 無償、非專屬、得再授權；可不限時間地域重製、改作、編輯、公開傳輸。
- 使用時應註明出處。
- 涉及個人資料時，使用者須自行依個人資料保護法處理。
- 部分資料若機關特別聲明須經同意，不在宣告範圍。

司法院資料開放平臺：<https://opendata.judicial.gov.tw>

**待確認**：

- 裁判書 API 的申請條款與使用規範。
- 裁判書平臺本身的條款（網站宣告是否完全涵蓋 API 輸出）。
- 裁判書中的姓名、地址等個資處理方式。
- 若要做判決評測，需由誰申請帳號、Token 與保存期限。

Phase 0 先不接判決 API；判決評測列為 Phase 0 之外的待辦。

---

## 3. 外部資料集查核

### 3.1 `tw-legal-qa-chat`（527 題）

- 授權：CC BY-NC-ND 4.0。
- 資料卡明列不適用商業模型訓練，也不可改作或衍生散布。
- 是 `tw-legal-qa-3M` 的子集。
- **決策：排除。**

### 3.2 `tw-legal-qa-3M`（5,393 題）

- 授權：CC BY-NC-ND 4.0。
- 「情境＋解答」連續文本，不是現成 Q/A；拆成 question／answer 即改作。
- **決策：排除。**

### 3.3 `NchuNLP/Legal-Document-Question-Answering`

- Hugging Face 上是 `bert-base-chinese` 的 extractive QA 模型，不是 dataset。
- 該組織 HF datasets 為 0；模型卡只列 `datasets: LegalDocumentDataset`，沒有授權標示。
- **決策：排除；除非作者提供資料與書面授權。**

### 3.4 `tw-legal-synthetic-qa`（9,631 題）

- 資料卡：由 `THUDM/chatglm3-6b-32k` 從 `lianghsun/tw-processed-judgments` 取樣生成。
- ChatGLM3 模型卡：學術研究完全開放；商業使用需填問卷登記。模型授權可撤銷、非再授權，並以中國法律為準據法。
- `tw-processed-judgments` 目前查不到公開頁面與授權。
- 資料卡自承有簡中用語、半型標點、法條名稱與法院名稱錯誤；抽樣 500 題也看到中國法制概念與答案不相關的情況。
- **決策：排除。** Apache-2.0 只標在合成資料集上，不能自動解決上游模型與判決資料的權利問題。

### 3.5 `tw-law-article-chat`（1,652 題）

- 授權：CC BY-SA 4.0；HF gated，需登入同意條款。
- 問答與 chosen/rejected 由未具名 LLM 生成；資料卡不保證法律正確性，條文可能未反映最新修正。
- 資料卡 Repository 連結指向另一個標示 Apache-2.0 但近乎空白的 repo，授權標示不一致（同事查核）。
- **決策：附條件保留。** 只參考題型、法規覆蓋與 expected law/article 標註方式；不直接匯入答案，不作為 production 題庫依賴。

---

## 4. 法務待確認清單

| # | 問題 | 影響 | 建議負責 |
| ---: | --- | --- | --- |
| 1 | 全國法規資料庫 OGDL 的「註明出處」具體格式？ | 題庫、UI、匯出檔的 attribution | 法務 |
| 2 | 中文命令資料檔是否與中文法規同一授權？ | 命令題庫是否可用 | 法務／工程 |
| 3 | 英譯法規是否同一授權？ | 英文版功能 | 法務 |
| 4 | Open API 輸出是否適用同一授權？有無速率／再散布限制？ | 自動更新與索引 | 法務／工程 |
| 5 | 司法院裁判書 API 的申請條款與個資處理？ | 判決評測能否使用 | 法務／資料 |
| 6 | `tw-law-article-chat` 的生成模型與 Repository 授權標示？ | 是否可參考／匯入 | 法務／作者聯絡 |
| 7 | LLM 依官方條文生成的題目與答案，是否屬 OGDL 的「加值衍生物」？需要如何標示？ | 題庫授權與對外散布 | 法務 |

---

## 5. Phase 0 授權結論

1. **可以開始**：以全國法規資料庫官方條文自建題庫；先做 internal pilot，不急著對外散布。
2. **可以保留**：`tw-law-article-chat` 只作參考，不進 production。
3. **先不要做**：NC-ND 資料、synthetic、NchuNLP、判決 API 接入。
4. **法務確認前不要對外承诺**：命令／英譯／API 的授權範圍，以及 OGDL 標示格式。

---

## 6. 參考

- 全國法規資料庫網站資料開放宣告：<https://law.moj.gov.tw/Service/Copyright.aspx>
- 全國法規資料庫 OpenAPI：<https://law.moj.gov.tw/api/swagger/index.html>
- 政府資料開放授權條款：<https://data.gov.tw/license>
- 司法院網站資料開放宣告：<https://www.judicial.gov.tw/tw/cp-1327-84674-d8e05-1.html>
- 司法院資料開放平臺：<https://opendata.judicial.gov.tw>
- 同事簡報：`/Users/leesolomon/Downloads/外部法律問答資料集授權查核與決策簡報（2026-12-07 更新版）.md`
