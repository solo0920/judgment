import {
  escapeHtml,
  routeSubTab,
  setRouteSubTab,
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
        locations: [
          {
            label: "MSI 筆電 › %OneDrive%\\powerbi\\judgment.pbip",
          },
        ],
      },
      {
        name: "ETL",
        description: "從法規與判決原始資料進行下載、解析、清洗、匯入與品質檢查的資料處理流程。",
        locations: [
          { label: "資料處理 › 處理總覽", href: "#/processing/overview" },
          { label: "資料品質 › 品質總覽", href: "#/quality/overview" },
        ],
      },
      {
        name: "Neo4j",
        description: "以 Neo4j 儲存 PostgreSQL 投影的 Law／Article／Judgment 引用圖譜，支援條文共引、引用判決查詢與 2 層互動圖形探索。",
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
        locations: [
          { label: "RAG 提問", href: "#/rag" },
          { label: "資料品質 › 題庫新增", href: "#/quality/create" },
          { label: "系統狀態 › Model Provider", href: "#/status/local-model" },
        ],
      },
      {
        name: "開發 Agent 流程與平台服務",
        description: "規劃與建置 Agent 工具呼叫、流程編排及平台服務整合。",
        locations: [],
      },
      {
        name: "LLM 調校",
        description: "查看本地 LLM provider、執行系統測試與 RAG benchmark，支援模型選擇與調校評估。",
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
        locations: [
          { label: "資料處理 › 處理總覽", href: "#/processing/overview" },
          { label: "效能報表 › RAG Pipeline", href: "#/performance/pipeline" },
        ],
      },
      {
        name: "ETL 處理",
        description: "執行資料擷取、轉換與載入，並透過品質總覽檢查資料覆蓋與一致性。",
        locations: [
          { label: "資料處理 › 處理總覽", href: "#/processing/overview" },
          { label: "資料品質 › 品質總覽", href: "#/quality/overview" },
        ],
      },
      {
        name: "系統開發設計",
        description: "呈現系統前後端架構、API 端點與服務設計資訊。",
        locations: [
          { label: "系統狀態 › 前後端架構", href: "#/status/architecture" },
          { label: "系統狀態 › API 端點", href: "#/status/api" },
        ],
      },
      {
        name: "Ontology 搜尋資料庫",
        description: "以本體定義的引用圖譜查詢法規條文、共引條文與引用判決，並以互動圖形探索 2 層關聯。",
        locations: [
          { label: "知識圖譜 › 條文關聯搜尋", href: "#/graph/relations" },
          { label: "知識圖譜 › 圖形關聯搜尋", href: "#/graph/explorer" },
        ],
      },
      {
        name: "系統平台框架開發",
        description: "查看 FastAPI 後端、靜態前端與平台服務的架構與 API。",
        locations: [
          { label: "系統狀態 › 前後端架構", href: "#/status/architecture" },
          { label: "系統狀態 › API 端點", href: "#/status/api" },
        ],
      },
      {
        name: "資料串接整合與清洗",
        description: "整合法規與判決資料來源、法院名稱正規化與資料品質檢查。",
        locations: [
          { label: "資料處理 › 處理總覽", href: "#/processing/overview" },
          { label: "資料品質 › 品質總覽", href: "#/quality/overview" },
          { label: "資料處理 › 法院名稱正規化", href: "#/processing/normalize_courts" },
        ],
      },
      {
        name: "資料視覺化",
        description: "透過首頁摘要、效能報表與資料品質頁面呈現資料與系統狀態。",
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
        locations: [
          { label: "首頁", href: "#/home" },
          { label: "RAG 提問", href: "#/rag" },
        ],
      },
      {
        name: "平台 UX/UI 設計與開發",
        description: "設計與實作網站版面、主題、帳號選單 UI 與互動體驗。",
        locations: [
          { label: "首頁", href: "#/home" },
          { label: "帳號選單 › UI", href: "" },
        ],
      },
    ],
  },
];

const REQUIREMENT_LOCATION_DESCRIPTIONS = {
  "MSI 筆電 › %OneDrive%\\powerbi\\judgment.pbip":
    "在 MSI Windows 筆電開啟 OneDrive 中的 powerbi\\judgment.pbip（Power BI Desktop 專案）；完整路徑通常為 C:\\Users\\<使用者>\\OneDrive\\powerbi\\judgment.pbip。",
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
          return `<a class="requirements-feature-link" href="${escapeHtml(
            location.href,
          )}" title="${tooltip}">${label}</a>`;
        }
        return `<span class="requirements-feature-location" title="${tooltip}">${label}</span>`;
      })
      .join("")}
  </span>`;
}

export function renderRequirementArticle(activeTab = DEFAULT_TAB) {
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
  return `<article class="report-card requirements-article" data-requirement-article="${escapeHtml(role.id)}">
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
          .map(
            (feature, index) => `<li class="requirements-feature-item" data-requirement-feature title="${escapeHtml(
              feature.description || feature.name,
            )}">
              <span class="requirements-feature-index">${String(index + 1).padStart(2, "0")}</span>
              <span class="requirements-feature-name">${escapeHtml(feature.name)}</span>
              ${locationsMarkup(feature.locations)}
            </li>`,
          )
          .join("")}
      </ol>
    </div>
  </article>`;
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
        <p class="page-subtitle">選擇左側子項目，查看該角色對應的網站功能列表。</p>
      </div>
    </div>
    <div data-requirement-article-slot>
      ${renderRequirementArticle(state.activeTab)}
    </div>
  </section>`;

  const articleSlot = root.querySelector("[data-requirement-article-slot]");

  const syncArticle = () => {
    if (articleSlot) {
      articleSlot.innerHTML = renderRequirementArticle(state.activeTab);
    }
  };

  const onSubnav = (event) => {
    if (event.detail?.route !== "requirements") return;
    const nextTab = event.detail?.tab;
    if (!REQUIREMENT_TABS.includes(nextTab)) return;
    state.activeTab = nextTab;
    syncArticle();
  };

  window.addEventListener("judgment:subnav", onSubnav);
  setRouteSubTab("requirements", state.activeTab);

  return () => {
    window.removeEventListener("judgment:subnav", onSubnav);
  };
}
