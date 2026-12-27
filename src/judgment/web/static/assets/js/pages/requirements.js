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
      { name: "Power BI", locations: [] },
      {
        name: "ETL",
        locations: [
          { label: "資料處理 › 處理總覽", href: "#/processing/overview" },
          { label: "資料品質 › 品質總覽", href: "#/quality/overview" },
        ],
      },
      { name: "Neo4j", locations: [] },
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
        locations: [
          { label: "RAG 提問", href: "#/rag" },
          { label: "資料品質 › 題庫新增", href: "#/quality/create" },
          { label: "系統狀態 › Model Provider", href: "#/status/local-model" },
        ],
      },
      {
        name: "開發 Agent 流程與平台服務",
        locations: [],
      },
      {
        name: "LLM 調校",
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
        locations: [
          { label: "資料處理 › 處理總覽", href: "#/processing/overview" },
          { label: "效能報表 › RAG Pipeline", href: "#/performance/pipeline" },
        ],
      },
      {
        name: "ETL 處理",
        locations: [
          { label: "資料處理 › 處理總覽", href: "#/processing/overview" },
          { label: "資料品質 › 品質總覽", href: "#/quality/overview" },
        ],
      },
      {
        name: "系統開發設計",
        locations: [
          { label: "系統狀態 › 前後端架構", href: "#/status/architecture" },
          { label: "系統狀態 › API 端點", href: "#/status/api" },
        ],
      },
      {
        name: "Ontology 搜尋資料庫",
        locations: [],
      },
      {
        name: "系統平台框架開發",
        locations: [
          { label: "系統狀態 › 前後端架構", href: "#/status/architecture" },
          { label: "系統狀態 › API 端點", href: "#/status/api" },
        ],
      },
      {
        name: "資料串接整合與清洗",
        locations: [
          { label: "資料處理 › 處理總覽", href: "#/processing/overview" },
          { label: "資料品質 › 品質總覽", href: "#/quality/overview" },
          { label: "資料處理 › 法院名稱正規化", href: "#/processing/normalize_courts" },
        ],
      },
      {
        name: "資料視覺化",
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
        locations: [
          { label: "首頁", href: "#/home" },
          { label: "RAG 提問", href: "#/rag" },
        ],
      },
      {
        name: "平台 UX/UI 設計與開發",
        locations: [
          { label: "首頁", href: "#/home" },
          { label: "帳號選單 › UI", href: "" },
        ],
      },
    ],
  },
];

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
        if (location.href) {
          return `<a class="requirements-feature-link" href="${escapeHtml(
            location.href,
          )}" title="前往 ${label}">${label}</a>`;
        }
        return `<span class="requirements-feature-location">${label}</span>`;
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
            (feature, index) => `<li class="requirements-feature-item" data-requirement-feature>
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
