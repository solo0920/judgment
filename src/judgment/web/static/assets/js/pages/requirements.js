import { api } from "../api.js";
import { languageForPath, languageLabel } from "../code_highlight.js";
import { describeToken, renderCodeView } from "../code_view.js";
import {
  copyText,
  escapeHtml,
  formatBytes,
  formatNumber,
  icon,
  routeSubTab,
  setRouteSubTab,
  toast,
} from "../utils.js";

export const REQUIREMENT_ROLES = [
  {
    id: "knowledge-graph",
    index: "01",
    eyebrow: "DATA ARCHITECT · KNOWLEDGE GRAPH",
    navLabel: "知識圖譜／BI／資料工程",
    title: "Data Architect, Knowledge Graph Engineer",
    scope: "知識語意資料結構",
    roles: ["知識圖譜設計工程師", "BI Engineer", "資料工程師"],
    features: [
      {
        name: "Power BI",
        description: "以 Power BI 進行法規與判決資料分析、報表建置與視覺化。",
        files: [
          "powerbi/skeleton/judgment.pbip",
          "powerbi/skeleton/judgment.Report/definition/report.json",
          "powerbi/skeleton/judgment.SemanticModel/definition/database.tmdl",
          "powerbi/observatory/judgment.pbip",
          "scripts/powerbi_requirements.py",
          "scripts/powerbi_build.py",
          "scripts/observatory_pbip_build.py",
        ],
        technology:
          "Power BI PBIP（PBIR 報表定義＋TMDL 語意模型）、內嵌資料表與 DAX 量值；以 Python 腳本從 requirements.js 擷取需求快照並由 skeleton 重建 6 頁 PBIP。",
        rationale:
          "PBIP 以文字檔保存報表與模型，可進版控並由 requirements.js 單一來源重建，避免手動維護漂移；小型內嵌模型離線即可開啟與快速重新整理，適合職務需求展示與交付。",
        locations: [
          {
            label: "[PDF 1]",
            href: "./assets/documents/demo.pdf",
          },
        ],
      },
      {
        name: "ETL",
        description: "從法規與判決原始資料進行下載、解析、清洗、匯入與品質檢查的資料處理流程。",
        files: [
          "src/judgment/law_download/",
          "src/judgment/judgment_download.py",
          "src/judgment/judgment_import.py",
          "src/judgment/judgment_raw_parquet.py",
          "src/judgment/judgment_parquet.py",
          "src/judgment/processing_update.py",
          "src/judgment/workflows.py",
          "src/judgment/workflow_runner.py",
          "src/judgment/web/processing.py",
          "src/judgment/web/quality.py",
        ],
        technology:
          "Python ETL：下載法規 ZIP／判決 RAR、解析與清洗、原始 Parquet（PyArrow）留存、PostgreSQL 版本化匯入、DuckDB 資料品質掃描；背景流程由白名單 workflow runner 執行，並以 SQLite 狀態與 SSE 回報。",
        rationale:
          "原始 Parquet 不可變留存可重跑與稽核，PostgreSQL 支援交易與版本查詢，DuckDB 直接掃描大量 Parquet 做缺漏／重複檢查；白名單與狀態機確保長流程可中斷續跑、避免重複執行。",
        locations: [
          { label: "資料處理 › 處理總覽", href: "#/processing/overview" },
          { label: "資料品質 › 品質總覽", href: "#/quality/overview" },
        ],
      },
      {
        name: "Neo4j",
        description: "以 Neo4j 儲存 PostgreSQL 投影的 Law／Article／Judgment 引用圖譜，支援條文共引、引用判決查詢與 2 層互動圖形探索。",
        files: [
          "src/judgment/graph/ontology.py",
          "src/judgment/graph/importer.py",
          "src/judgment/graph/resolver.py",
          "src/judgment/graph/queries.py",
          "src/judgment/web/app.py",
          "src/judgment/web/static/assets/js/pages/graph.js",
          "src/judgment/web/static/assets/js/pages/graph_explorer.js",
          "specs/015-citation-graph/contracts/ontology.json",
          "docker-compose.yml",
          "scripts/import_citation_graph.py",
          "scripts/audit_citation_graph.py",
        ],
        technology:
          "Neo4j 5.26 Community（quality／demo／test 三個獨立容器）＋官方 Python driver 與 Cypher；PostgreSQL 為唯一權威來源，經 manifest 與 importer 單向投影 Law／Article／Judgment 及 PART_OF／CITES 關聯；FastAPI 提供唯讀 Graph API，前端支援多種互動圖形引擎。",
        rationale:
          "引用圖譜是多跳關聯查詢，圖資料庫比 SQL join 更直覺且適合共引／鄰域探索；單向投影避免雙寫不一致，獨立 profile 隔離驗證與展示資料；前端多引擎便於比較效能與視覺效果，同時維持 CSP 與離線可用。",
        locations: [
          { label: "知識圖譜 › 條文關聯搜尋", href: "#/graph/relations" },
          { label: "知識圖譜 › 圖形關聯搜尋", href: "#/graph/explorer" },
        ],
      },
    ],
  },
  {
    id: "ai-engineer",
    index: "02",
    eyebrow: "AI ENGINEER",
    navLabel: "AI Engineer",
    title: "AI Engineer",
    scope: "AI / GenAI / Agent / LLM / RAG",
    roles: [],
    features: [
      {
        name: "AI / GenAI / Agent / LLM / RAG",
        description: "提供 RAG 提問、題庫建立與模型 provider 設定的 AI 應用功能。",
        files: [
          "src/judgment/rag.py",
          "src/judgment/law_rag.py",
          "src/judgment/query_parser.py",
          "src/judgment/query_plan.py",
          "src/judgment/vector_store.py",
          "src/judgment/embeddings.py",
          "src/judgment/rerank.py",
          "src/judgment/llm_backends.py",
          "src/judgment/rag_gate.py",
          "src/judgment/web/query.py",
          "src/judgment/web/static/assets/js/pages/rag.js",
          "documents/rag-architecture.md",
        ],
        technology:
          "RAG 管線：PostgreSQL metadata＋Qdrant 版本化向量索引（bge-m3 1024 維）＋法規模擬 BM25／概念排名與 dense RRF＋BGE-reranker-v2-m3 精排＋本機 llama-server／Ollama LLM（gemma3:4b 預設、可切換）＋引用編號驗證與結構化法規查詢，支援 SSE 串流回覆。",
        rationale:
          "法律問答必須可追溯：混合檢索補足純向量對條號與專有名詞的弱點，cross-encoder 精排提高證據品質，引用驗證與失敗降級降低幻覺；本機模型與可切換 provider 控制成本、隱私與部署彈性。",
        locations: [
          { label: "RAG 提問", href: "#/rag" },
          { label: "資料品質 › 題庫新增", href: "#/quality/create" },
          { label: "系統狀態 › Model Provider", href: "#/status/local-model" },
        ],
      },
      {
        name: "開發 Agent 流程與平台服務",
        description: "規劃與建置 Agent 工具呼叫、流程編排及平台服務整合。",
        files: [
          "src/judgment/workflows.py",
          "src/judgment/workflow_runner.py",
          "src/judgment/processing_state.py",
          "src/judgment/web/power_agent.py",
          "src/judgment/web/opencode.py",
          "src/judgment/web/static/assets/js/pages/opencode.js",
          "scripts/agent_tool_probe.py",
          "specs/014-agent-readiness/decision.md",
        ],
        technology:
          "Python 白名單工作流程（WorkflowDefinition）＋子程序 runner＋SQLite 狀態；FastAPI 管理 API 與 SSE；OpenCode 回饋批次交接（manifest／items.jsonl／ACCEPTANCE.md）；本機 HTTP power_agent 服務控制與健康檢查；Agent 工具呼叫以 P0 結構化 JSON 協議實測（gemma3:27b 為主）並保留原生 tool calling 評估。",
        rationale:
          "先以原生 Python 與既有 API 建立可稽核、可測試的流程編排，不急著導入外部 Agent 框架；狀態持久化、白名單與嚴格 schema／步數／逾時可降低任意執行與模型亂叫工具的風險，失敗時仍可退回既有 RAG。",
        locations: [
          { label: "資料處理 › 處理總覽", href: "#/processing/overview" },
          { label: "資料品質 › OpenCode 批次佇列", href: "#/quality/opencode-queue" },
          { label: "資料品質 › OpenCode 驗收", href: "#/quality/opencode-acceptance" },
          { label: "系統狀態 › 前後端架構", href: "#/status/architecture" },
        ],
      },
      {
        name: "LLM 調校",
        description: "查看本地 LLM provider、執行系統測試與 RAG benchmark，支援模型選擇與調校評估。",
        files: [
          "src/judgment/llm_backends.py",
          "src/judgment/llm_health.py",
          "src/judgment/llm_capabilities.py",
          "src/judgment/benchmark.py",
          "src/judgment/retrieval_eval.py",
          "src/judgment/question_bank.py",
          "src/judgment/web/performance.py",
          "src/judgment/web/static/assets/js/pages/benchmark_page.js",
          "scripts/rag_query_benchmark.py",
          "scripts/rag_regression_gate.py",
          "scripts/agent_tool_probe.py",
          "specs/014-agent-readiness/report.md",
        ],
        technology:
          "llama-server（OpenAI-compatible）與 Ollama 原生雙協議 adapter；模型 capability probing；凍結題庫 suite、benchmark run、LLM judge／人工 rubric、fingerprint 跨 run 比較、延遲與 token 指標；RAG 查詢回歸閘門、holdout 輪替與 P0 tool-calling 矩陣實測。",
        rationale:
          "以可重現的題庫與量化指標選模型和參數，避免憑印象調整；能力探測可排除不支援 chat／tools 的模型；fingerprint 與凍結 suite 讓新舊結果可比，回歸閘門避免調校造成既有題型退化。",
        locations: [
          { label: "系統狀態 › Model Provider", href: "#/status/local-model" },
          { label: "系統狀態 › 系統測試", href: "#/status/tests" },
          { label: "效能報表 › RAG Benchmark", href: "#/performance/benchmark" },
        ],
      },
    ],
  },
  {
    id: "full-stack",
    index: "03",
    eyebrow: "FULL STACK DEVELOPER",
    navLabel: "Full Stack Developer",
    title: "Full Stack Developer",
    scope: "資料 Pipeline / ETL 處理 / 系統開發設計工程師",
    roles: [],
    features: [
      {
        name: "資料 Pipeline",
        description: "管理法規與判決從下載、備份、匯入到索引建置的完整資料管線。",
        files: [
          "src/judgment/processing_update.py",
          "src/judgment/workflows.py",
          "src/judgment/workflow_runner.py",
          "src/judgment/processing_state.py",
          "src/judgment/processing_event_store.py",
          "src/judgment/web/processing.py",
          "src/judgment/web/events.py",
          "src/judgment/judgment_index.py",
          "src/judgment/legal_index.py",
          "src/judgment/law_article_versions.py",
          "src/judgment/web/static/assets/js/pages/processing.js",
          "docker-compose.yml",
        ],
        technology:
          "Python 多階段資料管線：法規／命令與判決下載→原始 Parquet→PostgreSQL→Qdrant 向量索引；版本化 Blue-Green collection／alias；ProcessingManager 與 workflow runner 背景執行；SQLite WAL 狀態與 event journal＋Unix socket→SSE 即時推送；Docker Compose 管理 PostgreSQL／Qdrant／Neo4j。",
        rationale:
          "階段化與可續跑設計支援長時間全量匯入與索引；Blue-Green alias 可在驗證後原子切換並回滾；事件驅動推送比輪詢更低延遲；容器化讓服務依賴與環境可重現。",
        locations: [
          { label: "資料處理 › 處理總覽", href: "#/processing/overview" },
          { label: "效能報表 › RAG Pipeline", href: "#/performance/pipeline" },
        ],
      },
      {
        name: "ETL 處理",
        description: "執行資料擷取、轉換與載入，並透過品質總覽檢查資料覆蓋與一致性。",
        files: [
          "src/judgment/law_download/cli.py",
          "src/judgment/law_download/parser.py",
          "src/judgment/law_download/service.py",
          "src/judgment/law_download/storage.py",
          "src/judgment/judgment_download.py",
          "src/judgment/judgment_import.py",
          "src/judgment/judgment_raw_parquet.py",
          "src/judgment/judgment_special_import.py",
          "src/judgment/judgment_parquet.py",
          "src/judgment/web/quality.py",
          "src/judgment/web/static/assets/js/pages/quality.js",
        ],
        technology:
          "法規 ZIP 與判決 RAR 下載／驗證／解壓縮、JSON 解析、原始 Parquet 備份（PyArrow）、PostgreSQL 批次匯入、Parquet 快照匯出；DuckDB 掃描原始判決 Parquet 做重複、缺漏、分布與一致性檢查。",
        rationale:
          "原始資料留檔讓 ETL 可重跑與回溯；Parquet 壓縮率高且適合 DuckDB 大規模分析；PostgreSQL 提供結構化查詢與版本欄位；將下載與解析分階段可處理中斷續傳與增量更新。",
        locations: [
          { label: "資料處理 › 處理總覽", href: "#/processing/overview" },
          { label: "資料品質 › 品質總覽", href: "#/quality/overview" },
        ],
      },
      {
        name: "系統開發設計",
        description: "呈現系統前後端架構、API 端點與服務設計資訊。",
        files: [
          "src/judgment/web/app.py",
          "src/judgment/web/route_policy.py",
          "src/judgment/web/auth.py",
          "src/judgment/web/demo_mode.py",
          "src/judgment/config.py",
          "src/judgment/db.py",
          "src/judgment/models.py",
          "pyproject.toml",
          "docker-compose.yml",
          "up.sh",
          "down.sh",
          "restart.sh",
        ],
        technology:
          "Python／FastAPI／Pydantic／SQLAlchemy 2／uvicorn API；PostgreSQL 16、Qdrant、Neo4j 由 Docker Compose 管理；OAuth 與 admin token 驗證、集中 route policy 權限、示範模式、SSE 與靜態前端掛載；uv 管理依賴，pytest 與 ruff 做測試與靜態檢查。",
        rationale:
          "FastAPI 的型別驗證、依賴注入與 OpenAPI 適合快速建構多模組 API；集中 route policy 與驗證元件避免權限規則散落；型別化 ORM 與容器化環境提升可維護性與可重現性，也方便前後端契約測試。",
        locations: [
          { label: "系統狀態 › 前後端架構", href: "#/status/architecture" },
          { label: "系統狀態 › API 端點", href: "#/status/api" },
        ],
      },
      {
        name: "Ontology 搜尋資料庫",
        description: "以本體定義的引用圖譜查詢法規條文、共引條文與引用判決，並以互動圖形探索 2 層關聯。",
        files: [
          "specs/015-citation-graph/contracts/ontology.json",
          "src/judgment/graph/ontology.py",
          "src/judgment/graph/resolver.py",
          "src/judgment/graph/importer.py",
          "src/judgment/graph/queries.py",
          "src/judgment/judgment_citations.py",
          "src/judgment/web/app.py",
          "src/judgment/web/static/assets/js/pages/graph.js",
          "src/judgment/web/static/assets/js/pages/graph_explorer.js",
          "src/judgment/web/static/assets/js/pages/graph_vendors.js",
          "scripts/build_citation_graph_manifest.py",
          "scripts/import_citation_graph.py",
          "scripts/audit_citation_graph.py",
        ],
        technology:
          "JSON Ontology 契約定義 Law／Article／Judgment 類別、唯一鍵與 PART_OF／CITES 關聯及 unresolved reasons；016 引用解析器產出 sealed manifest；Python importer 投影至 Neo4j；FastAPI 唯讀 Cypher API；前端模糊搜尋、1 至 4 層關聯展開與 SVG／Canvas／ECharts／vis-network／G6／3d-force-graph 多引擎。",
        rationale:
          "先以可驗證 JSON 契約統一解析、投影、查詢與前端語意，降低名詞不一致；Neo4j 負責關聯探索、PostgreSQL 保留權威資料與稽核；manifest 與 audit 報告能量化解析失敗與投影完整性。",
        locations: [
          { label: "知識圖譜 › 條文關聯搜尋", href: "#/graph/relations" },
          { label: "知識圖譜 › 圖形關聯搜尋", href: "#/graph/explorer" },
        ],
      },
      {
        name: "系統平台框架開發",
        description: "查看 FastAPI 後端、靜態前端與平台服務的架構與 API。",
        files: [
          "src/judgment/web/app.py",
          "src/judgment/web/static/index.html",
          "src/judgment/web/static/assets/js/app.js",
          "src/judgment/web/static/assets/js/api.js",
          "src/judgment/web/static/assets/js/utils.js",
          "src/judgment/web/static/assets/styles.css",
          "src/judgment/web/static/assets/themes.css",
          "scripts/build_frontend.py",
          "scripts/deploy_frontend_pages.sh",
          "src/judgment/workflows.py",
          "src/judgment/processing_state.py",
          "up.sh",
        ],
        technology:
          "FastAPI 後端掛載原生 ES Modules SPA（Vanilla JS，無框架）；hash routing、集中式 API client、SSE 訂閱、共用 UI 元件與 CSS design tokens／主題；esbuild 將前端打包為單一 IIFE 供應 file:// 與 Cloudflare Pages；Docker／cloudflared 與版本檢查一鍵發布流程。",
        rationale:
          "不引入大型前端框架可降低依賴體積與 CSP 複雜度，並讓 FastAPI 與靜態展示站共用同一份原始碼避免版本漂移；集中 API／SSE 與設計 tokens 提升重用性；打包與部署腳本確保本機、展示站與後端版本一致。",
        locations: [
          { label: "系統狀態 › 前後端架構", href: "#/status/architecture" },
          { label: "系統狀態 › API 端點", href: "#/status/api" },
        ],
      },
      {
        name: "資料串接整合與清洗",
        description: "整合法規與判決資料來源、法院名稱正規化與資料品質檢查。",
        files: [
          "src/judgment/court_normalize.py",
          "src/judgment/text_normalization.py",
          "src/judgment/judgment_citations.py",
          "src/judgment/legal_terms.py",
          "src/judgment/legal_term_matching.py",
          "src/judgment/data/legal_terms_registry.json",
          "src/judgment/law_download/parser.py",
          "src/judgment/judgment_import.py",
          "src/judgment/judgment_special_import.py",
          "src/judgment/graph/resolver.py",
          "src/judgment/web/quality.py",
        ],
        technology:
          "集中式清洗規則模組：法院名稱正規化與歷史機關對照、文字全半角／空白正規化、判決引用條文解析、法律術語 Registry（429 術語、別名／概念展開）、版本化 hash；匯入流程串接來源解析與 DuckDB 品質檢查。",
        rationale:
          "法律資料常有異體字、全半角、簡稱與機關更名，集中規則可讓匯入、檢索、引用解析與圖譜投影使用一致標準；規則版本化與品質掃描可追蹤資料變化、提升比對召回並降低漏判。",
        locations: [
          { label: "資料處理 › 處理總覽", href: "#/processing/overview" },
          { label: "資料品質 › 品質總覽", href: "#/quality/overview" },
          { label: "資料處理 › 法院名稱正規化", href: "#/processing/normalize_courts" },
        ],
      },
      {
        name: "資料視覺化",
        description: "透過首頁摘要、效能報表與資料品質頁面呈現資料與系統狀態。",
        files: [
          "src/judgment/web/static/assets/js/pages/home.js",
          "src/judgment/web/static/assets/js/pages/performance.js",
          "src/judgment/web/static/assets/js/pages/quality.js",
          "src/judgment/web/static/assets/js/pages/observatory.js",
          "src/judgment/web/static/assets/observatory/",
          "src/judgment/web/static/assets/js/pages/graph_explorer.js",
          "src/judgment/web/static/assets/js/pages/graph_canvas3d.js",
          "src/judgment/web/static/assets/js/pages/graph_vendors.js",
          "src/judgment/web/static/assets/vendor/",
          "src/judgment/web/static/assets/styles.css",
          "src/judgment/observability.py",
        ],
        technology:
          "原生 JS 自訂 SVG／CSS 圖表元件（KPI、Pipeline waterfall、月份時間表）、Apache ECharts、vis-network、AntV G6、3d-force-graph 與原生 Canvas 2D 3D 特效；前端由 REST API 與 SSE 取得資料，Observatory 以 Shadow DOM 隔離樣式。",
        rationale:
          "原生 SVG 對流程階段與狀態版面可精確控制且不增加依賴；成熟圖表套件處理大量節點與複雜網路圖；vendor 套件本機延遲載入符合 CSP 且可離線；Shadow DOM 避免觀測站樣式污染主控台。",
        locations: [
          { label: "首頁", href: "#/home" },
          { label: "效能報表 › 效能總覽", href: "#/performance/overview" },
          { label: "資料品質 › 品質總覽", href: "#/quality/overview" },
        ],
      },
    ],
  },
  {
    id: "frontend-ux",
    index: "04",
    eyebrow: "FRONTEND / UX",
    navLabel: "Frontend / UX",
    title: "Frontend / UX 平台前介面與 UX 設計工程師",
    scope: "平台前介面與 UX 設計",
    roles: [],
    features: [
      {
        name: "平台前介面",
        description: "提供 RAG 提問與全站一致的操作介面。",
        files: [
          "src/judgment/web/static/index.html",
          "src/judgment/web/static/assets/js/app.js",
          "src/judgment/web/static/assets/js/api.js",
          "src/judgment/web/static/assets/js/utils.js",
          "src/judgment/web/static/assets/js/auth.js",
          "src/judgment/web/static/assets/js/demo.js",
          "src/judgment/web/static/assets/js/pages/",
          "src/judgment/web/static/assets/styles.css",
          "src/judgment/web/static/assets/themes.css",
        ],
        technology:
          "語意化 HTML＋原生 ES Modules SPA、hash routing、CSS Grid／Flexbox 響應式版面、design tokens 主題、ARIA 與鍵盤操作、共用 toast／dialog／notice 與 loading／empty／error 狀態元件。",
        rationale:
          "共用一套前端原始碼同時服務 FastAPI 與靜態展示站，減少重複實作；語意化標籤、ARIA 與一致元件提升可用性與可測試性；原生技術無框架生命週期負擔且部署簡單。",
        locations: [
          { label: "首頁", href: "#/home" },
          { label: "RAG 提問", href: "#/rag" },
        ],
      },
      {
        name: "平台 UX/UI 設計與開發",
        description: "設計與實作網站版面、主題、帳號選單 UI 與互動體驗。",
        files: [
          "src/judgment/web/static/assets/styles.css",
          "src/judgment/web/static/assets/themes.css",
          "src/judgment/web/static/assets/js/settings.js",
          "src/judgment/web/static/assets/js/themes.js",
          "src/judgment/web/static/assets/js/boot.js",
          "src/judgment/web/static/assets/js/app.js",
          "frontend/assets/js/app.js",
          "tests/frontend_ui_menu_e2e.test.mjs",
        ],
        technology:
          "CSS 自訂屬性 design tokens、多主題（themes.css／themes.js）、字型大小偏好與 prefers-color-scheme 深色模式、帳號選單 UI 設定面板、焦點管理與 Escape 關閉、響應式斷點與前端 E2E 驗證。",
        rationale:
          "以 design tokens 統一視覺並支援主題與字級調整，避免元件樣式分歧；偏好儲存於 localStorage 可即時套用；明確鍵盤／focus 行為與 E2E 測試鎖定互動契約，降低版面與無障礙功能回歸風險。",
        locations: [
          { label: "首頁", href: "#/home" },
          { label: "帳號選單 › UI", href: "" },
        ],
      },
    ],
  },
];

const REQUIREMENT_LOCATION_DESCRIPTIONS = {
  "[PDF 1]":
    "開啟 Power BI 司法觀測儀表板 PDF 報告（documents/demo.pdf），包含司法總覽、時間趨勢等 9 頁報表。",
  "資料處理 › 處理總覽":
    "查看目前處理流程、進度、歷史執行紀錄與各階段狀態。",
  "效能報表 › RAG Pipeline":
    "檢視 RAG 查詢流程各階段耗時、Token 用量與 waterfall。",
  "資料品質 › 品質總覽":
    "檢查原始資料覆蓋率、資料品質統計與匯入一致性。",
  "知識圖譜 › 條文關聯搜尋":
    "輸入法規與條號，查詢共引條文及引用該條文的判決。",
  "知識圖譜 › 圖形關聯搜尋":
    "以模糊搜尋建立 2 層互動引用圖，hover 節點看說明並可點選重新置中。",
  "系統狀態 › 前後端架構":
    "檢視網站前端、FastAPI 後端、資料庫與向量服務架構。",
  "系統狀態 › API 端點":
    "瀏覽目前後端 REST API 端點與權限分類。",
  "資料品質 › OpenCode 批次佇列":
    "將人工批註的回饋建立 OpenCode 修正批次並檢視交付佇列。",
  "資料品質 › OpenCode 驗收":
    "檢視 OpenCode 修正批次、重新提問比對前後差異並人工驗收。",
  "資料處理 › 法院名稱正規化":
    "檢查並執行法院名稱正規化與歷史機關名稱對照。",
  "首頁": "查看網站總覽、即時摘要與各服務入口。",
  "效能報表 › 效能總覽":
    "查看 API／RAG 效能統計、Flow 與延遲分布。",
  "RAG 提問":
    "以自然語言查詢金融法規與判決，取得引用導向的回答。",
  "資料品質 › 題庫新增":
    "建立、匯入或由模型產生題庫題目。",
  "系統狀態 › Model Provider":
    "查看與切換 llama-server／Ollama 等模型 provider 設定與可用模型。",
  "系統狀態 › 系統測試":
    "執行模型與 RAG 系統測試，檢查服務可用性。",
  "效能報表 › RAG Benchmark":
    "執行與檢視題庫 benchmark、模型比較與品質指標。",
  "帳號選單 › UI":
    "開啟帳號選單調整主題、字型等 UI 偏好設定。",
};

function locationTooltip(location) {
  return (
    REQUIREMENT_LOCATION_DESCRIPTIONS[location.label] ||
    `前往 ${location.label}`
  );
}

export const REQUIREMENT_TABS = REQUIREMENT_ROLES.map((role) => role.id);
const DEFAULT_TAB = REQUIREMENT_TABS[0];

export function normalizeRequirementTab(value) {
  return REQUIREMENT_TABS.includes(value) ? value : DEFAULT_TAB;
}

export function requirementRoleByTab(tab) {
  const id = normalizeRequirementTab(tab);
  return (
    REQUIREMENT_ROLES.find((role) => role.id === id) ||
    REQUIREMENT_ROLES[0]
  );
}

export function initialRequirementTab() {
  return normalizeRequirementTab(
    routeSubTab("requirements", REQUIREMENT_TABS, DEFAULT_TAB),
  );
}

function locationsMarkup(locations) {
  if (!Array.isArray(locations) || !locations.length) return "";
  return `<span class="requirements-feature-locations">
    ${locations
      .map((location) => {
        const label = escapeHtml(location.label);
        const tooltip = escapeHtml(locationTooltip(location));
        if (location.href) {
          const external = !String(location.href).startsWith("#");
          return `<a class="requirements-feature-link" href="${escapeHtml(
            location.href,
          )}" title="${tooltip}"${
            external ? ' target="_blank" rel="noopener noreferrer"' : ""
          }>${label}</a>`;
        }
        return `<span class="requirements-feature-location" title="${tooltip}">${label}</span>`;
      })
      .join("")}
  </span>`;
}

function featureDetailsMarkup(feature, roleId, index) {
  const detailId = `requirement-detail-${roleId}-${index + 1}`;
  const files = Array.isArray(feature.files)
    ? `<div class="requirements-feature-files">
        ${feature.files
          .map((file) => {
            const safe = escapeHtml(file);
            if (String(file).endsWith("/")) {
              return `<span class="requirements-file-static"><code class="requirements-feature-file requirements-feature-file--dir" title="目錄">${safe}</code></span>`;
            }
            return `<button class="requirements-file-button" type="button" data-requirement-file-open="${safe}" title="檢視 ${safe} 原始碼"><code class="requirements-feature-file">${safe}</code></button>`;
          })
          .join("")}
      </div>`
    : "";
  return `<div class="requirements-feature-details" id="${detailId}" data-requirement-feature-details hidden>
    <dl class="requirements-feature-detail-list">
      <div class="requirements-feature-detail">
        <dt>專案目錄相關檔案路徑</dt>
        <dd>${files || '<span class="requirements-feature-muted">—</span>'}</dd>
      </div>
      <div class="requirements-feature-detail">
        <dt>本專案採用技術</dt>
        <dd>${escapeHtml(feature.technology || "—")}</dd>
      </div>
      <div class="requirements-feature-detail">
        <dt>採用技術的理由</dt>
        <dd>${escapeHtml(feature.rationale || "—")}</dd>
      </div>
    </dl>
  </div>`;
}

export function renderRequirementArticle(
  activeTab = DEFAULT_TAB,
  { active = true } = {},
) {
  const role = requirementRoleByTab(activeTab);
  const roleTags = role.roles.length
    ? `<div class="requirements-article-roles" aria-label="角色職稱">
        ${role.roles
          .map(
            (roleName) =>
              `<span class="badge badge-neutral">${escapeHtml(roleName)}</span>`,
          )
          .join("")}
      </div>`
    : "";
  return `<article class="report-card requirements-article${active ? " is-active" : ""}" id="requirement-${escapeHtml(role.id)}" data-requirement-article="${escapeHtml(role.id)}">
    <div class="report-head requirements-article-head">
      <div class="report-title-group">
        <div class="report-kicker">${escapeHtml(role.eyebrow)}</div>
        <h2 class="report-title">${escapeHtml(role.title)}</h2>
        <div class="report-sub">${escapeHtml(role.scope)}</div>
      </div>
      <span class="badge badge-info">ROLE ${escapeHtml(role.index)}</span>
    </div>
    ${roleTags}
    <div class="requirements-article-body">
      <div class="requirements-article-label-row">
        <h3 class="requirements-article-label">網站功能列表</h3>
        <span class="requirements-article-count">${role.features.length} 項</span>
      </div>
      <ol class="requirements-feature-list">
        ${role.features
          .map((feature, index) => {
            const detailId = `requirement-detail-${role.id}-${index + 1}`;
            return `<li class="requirements-feature-item" data-requirement-feature title="${escapeHtml(
              feature.description || feature.name,
            )}">
              <div class="requirements-feature-row">
                <span class="requirements-feature-index">${String(index + 1).padStart(2, "0")}</span>
                <button class="requirements-feature-toggle" type="button" data-requirement-feature-toggle aria-expanded="false" aria-controls="${detailId}">
                  <span class="requirements-feature-name">${escapeHtml(feature.name)}</span>
                  <svg class="requirements-feature-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"></path></svg>
                </button>
                ${locationsMarkup(feature.locations)}
              </div>
              ${featureDetailsMarkup(feature, role.id, index)}
            </li>`;
          })
          .join("")}
      </ol>
    </div>
  </article>`;
}

export function renderRequirementArticles(activeTab = DEFAULT_TAB) {
  const active = normalizeRequirementTab(activeTab);
  return `<div class="requirements-article-stack" data-requirement-article-stack>
    ${REQUIREMENT_ROLES.map((role) =>
      renderRequirementArticle(role.id, { active: role.id === active }),
    ).join("\n")}
  </div>`;
}

export async function render(root) {
  const state = {
    activeTab: initialRequirementTab(),
  };

  root.innerHTML = `<section class="page requirements-page">
    <div class="page-header requirements-page-header">
      <div>
        <div class="eyebrow">ROLE REQUIREMENTS</div>
        <h1 class="page-title">AI工程師需求</h1>
        <p class="page-subtitle">依四項職務需求彙整本專案各項應用清單；點選左側子項目可快速前往對應類別。</p>
      </div>
    </div>
    <div data-requirement-article-slot>
      ${renderRequirementArticles(state.activeTab)}
    </div>
    <dialog id="requirements-file-dialog" class="judgment-dialog requirements-file-dialog" aria-labelledby="requirements-file-dialog-title"></dialog>
  </section>`;

  const syncActiveArticle = () => {
    root.querySelectorAll("[data-requirement-article]").forEach((article) => {
      article.classList.toggle(
        "is-active",
        article.dataset.requirementArticle === state.activeTab,
      );
    });
  };

  const scrollToActiveArticle = () => {
    const target = root.querySelector(
      `[data-requirement-article="${state.activeTab}"]`,
    );
    if (typeof target?.scrollIntoView === "function") {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const onSubnav = (event) => {
    if (event.detail?.route !== "requirements") return;
    const nextTab = event.detail?.tab;
    if (!REQUIREMENT_TABS.includes(nextTab)) return;
    state.activeTab = nextTab;
    syncActiveArticle();
    scrollToActiveArticle();
  };

  const onFeatureToggle = (event) => {
    const toggle = event.target.closest?.("[data-requirement-feature-toggle]");
    if (!toggle || !root.contains(toggle)) return;
    const item = toggle.closest("[data-requirement-feature]");
    const details = item?.querySelector("[data-requirement-feature-details]");
    if (!details) return;
    const expanded = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!expanded));
    details.hidden = expanded;
  };

  const fileDialog = root.querySelector("#requirements-file-dialog");
  let fileDialogSeq = 0;
  let fileDialogContent = "";
  let fileDialogTrigger = null;
  let fileDialogView = null;
  let tooltipTarget = null;
  let disposed = false;

  const syncDialogScrollLock = () => {
    document.documentElement.classList.toggle(
      "dialog-open",
      Boolean(document.querySelector("dialog[open]")),
    );
  };

  const fileDialogFrame = (path, body, eyebrow = "PROJECT SOURCE FILE") => {
    const name = String(path || "").split("/").pop() || path || "檔案";
    return `<div class="judgment-dialog-head">
      <div>
        <div class="eyebrow">${escapeHtml(eyebrow)}</div>
        <h2 id="requirements-file-dialog-title">${escapeHtml(name)}</h2>
      </div>
      <button class="judgment-dialog-close" type="button" data-requirement-file-close aria-label="關閉檔案檢視">${icon("x", 14)}</button>
    </div>
    <div class="judgment-dialog-body">${body}</div>`;
  };

  const renderRequirementFile = (payload) => {
    const language = payload.language || languageForPath(payload.path);
    const content = String(payload.content || "");
    fileDialogContent = content;
    const view = renderCodeView(content, language);
    fileDialogView = { ...view, language };
    tooltipTarget = null;
    const truncated = payload.truncated
      ? `<div class="requirements-file-truncated">${icon(
          "info",
          12,
        )}<span>檔案較大，僅顯示前 ${formatNumber(
          payload.line_count,
        )} 行（共 ${formatNumber(payload.total_lines)} 行）。</span></div>`
      : "";
    return fileDialogFrame(
      payload.path || "檔案",
      `<div class="requirements-file-toolbar">
        <div class="requirements-file-meta">
          <span class="badge badge-neutral">${escapeHtml(
            languageLabel(language),
          )}</span>
          <span class="mono">${escapeHtml(payload.path || "")}</span>
          <span>${formatNumber(payload.line_count)} 行</span>
          <span>${formatBytes(payload.size)}</span>
        </div>
        <button class="btn btn-secondary btn-sm" type="button" data-requirement-file-copy>${icon(
          "copy",
          13,
        )}<span>複製程式碼</span></button>
      </div>
      <p class="requirements-file-hint">${icon(
        "info",
        12,
      )}<span>將滑鼠移到語法或程式碼區塊上，可查看語言語法、含意與功能說明。</span></p>
      ${truncated}
      <pre class="requirements-file-code" tabindex="0"><code class="language-${escapeHtml(
        language,
      )}">${view.html}</code></pre>
      <div class="requirements-code-tooltip" data-code-tooltip role="tooltip" hidden></div>`,
    );
  };

  const hideCodeTooltip = () => {
    tooltipTarget = null;
    const tip = fileDialog?.querySelector("[data-code-tooltip]");
    if (tip) tip.hidden = true;
  };

  const positionCodeTooltip = (event, tip) => {
    const margin = 12;
    const rect = tip.getBoundingClientRect();
    let left = event.clientX + 14;
    let top = event.clientY + 16;
    if (left + rect.width > window.innerWidth - margin) {
      left = event.clientX - rect.width - 14;
    }
    if (top + rect.height > window.innerHeight - margin) {
      top = event.clientY - rect.height - 14;
    }
    tip.style.left = `${Math.max(margin, left)}px`;
    tip.style.top = `${Math.max(margin, top)}px`;
  };

  const onFileDialogMove = (event) => {
    if (!fileDialogView) return;
    const tip = fileDialog?.querySelector("[data-code-tooltip]");
    if (!tip) return;
    const tokenEl = event.target.closest?.(".req-tok");
    const lineEl = tokenEl ? null : event.target.closest?.(".req-code-line");
    let target = null;
    let kicker = "";
    let title = "";
    let body = "";
    if (tokenEl && fileDialog.contains(tokenEl)) {
      const classNames = Array.from(tokenEl.classList);
      const tokenClass =
        (classNames
          .find((name) => name.startsWith("req-tok--"))
          ?.slice("req-tok--".length) || "plain");
      const tipContent = describeToken(
        tokenEl.textContent || "",
        tokenClass,
        fileDialogView.language,
      );
      target = tokenEl;
      kicker = "語法說明";
      title = tipContent.title;
      body = tipContent.body;
    } else if (lineEl && fileDialog.contains(lineEl)) {
      const lineTip = fileDialogView.lineTips[String(lineEl.dataset.line || "")];
      if (lineTip) {
        target = lineEl;
        kicker = "區塊說明";
        title = lineTip.title;
        body = lineTip.body;
      }
    }
    if (!target) {
      hideCodeTooltip();
      return;
    }
    if (tooltipTarget !== target || tip.hidden) {
      tooltipTarget = target;
      tip.innerHTML = `<span class="requirements-code-tooltip-kicker">${escapeHtml(
        kicker,
      )}</span><strong>${escapeHtml(title)}</strong><p>${escapeHtml(
        body,
      )}</p>`;
      tip.hidden = false;
    }
    positionCodeTooltip(event, tip);
  };

  const closeRequirementFile = () => {
    hideCodeTooltip();
    if (fileDialog?.open) fileDialog.close();
  };

  const openRequirementFile = async (path, trigger) => {
    if (!fileDialog || !path) return;
    const seq = ++fileDialogSeq;
    fileDialogTrigger = trigger || null;
    fileDialogContent = "";
    fileDialogView = null;
    tooltipTarget = null;
    if (!fileDialog.open) fileDialog.showModal();
    syncDialogScrollLock();
    fileDialog.innerHTML = fileDialogFrame(
      path,
      `<div class="judgment-dialog-loading">
        <span class="spinner"></span>
        <span>正在讀取 ${escapeHtml(path)}…</span>
      </div>`,
    );
    try {
      const payload = await api.requirementFile(path);
      if (disposed || seq !== fileDialogSeq) return;
      fileDialog.innerHTML = renderRequirementFile(payload);
    } catch (error) {
      if (disposed || seq !== fileDialogSeq) return;
      fileDialogView = null;
      fileDialog.innerHTML = fileDialogFrame(
        path,
        `<div class="notice notice-danger">
          <div class="notice-body">
            <strong>無法讀取檔案</strong>
            <p>${escapeHtml(error?.message || "讀取檔案失敗。")}</p>
          </div>
        </div>
        <div class="judgment-dialog-actions">
          <button class="btn btn-secondary btn-sm" type="button" data-requirement-file-close>關閉</button>
        </div>`,
      );
    }
  };

  const onFileDialogClick = (event) => {
    if (event.target === fileDialog) closeRequirementFile();
  };

  const onFileDialogLeave = () => {
    hideCodeTooltip();
  };

  const onFileDialogScroll = () => {
    hideCodeTooltip();
  };

  const onFileDialogClose = () => {
    fileDialogSeq += 1;
    fileDialogContent = "";
    fileDialogView = null;
    hideCodeTooltip();
    syncDialogScrollLock();
    if (fileDialogTrigger && typeof fileDialogTrigger.focus === "function") {
      fileDialogTrigger.focus();
    }
    fileDialogTrigger = null;
  };

  const onRootClick = (event) => {
    const closeButton = event.target.closest?.("[data-requirement-file-close]");
    if (closeButton && root.contains(closeButton)) {
      closeRequirementFile();
      return;
    }
    const copyButton = event.target.closest?.("[data-requirement-file-copy]");
    if (copyButton && root.contains(copyButton)) {
      void copyText(fileDialogContent).then((ok) => {
        toast(
          ok ? "已複製檔案內容" : "無法複製檔案內容",
          ok ? "ok" : "danger",
        );
      });
      return;
    }
    const fileButton = event.target.closest?.("[data-requirement-file-open]");
    if (fileButton && root.contains(fileButton)) {
      openRequirementFile(
        fileButton.getAttribute("data-requirement-file-open") || "",
        fileButton,
      );
      return;
    }
    onFeatureToggle(event);
  };

  root.addEventListener("click", onRootClick);
  fileDialog?.addEventListener("click", onFileDialogClick);
  fileDialog?.addEventListener("mousemove", onFileDialogMove);
  fileDialog?.addEventListener("mouseleave", onFileDialogLeave);
  fileDialog?.addEventListener("scroll", onFileDialogScroll, true);
  fileDialog?.addEventListener("close", onFileDialogClose);
  window.addEventListener("judgment:subnav", onSubnav);
  setRouteSubTab("requirements", state.activeTab);
  syncActiveArticle();
  requestAnimationFrame(scrollToActiveArticle);

  return () => {
    disposed = true;
    fileDialogSeq += 1;
    if (fileDialog?.open) fileDialog.close();
    root.removeEventListener("click", onRootClick);
    fileDialog?.removeEventListener("click", onFileDialogClick);
    fileDialog?.removeEventListener("mousemove", onFileDialogMove);
    fileDialog?.removeEventListener("mouseleave", onFileDialogLeave);
    fileDialog?.removeEventListener("scroll", onFileDialogScroll, true);
    fileDialog?.removeEventListener("close", onFileDialogClose);
    window.removeEventListener("judgment:subnav", onSubnav);
    syncDialogScrollLock();
  };
}
