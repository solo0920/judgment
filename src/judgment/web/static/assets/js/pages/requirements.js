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
    requirements: [
      "知識圖譜設計工程師",
      "BI Engineer",
      "資料工程師",
    ],
    tools: ["Power BI", "ETL", "Neo4j"],
  },
  {
    id: "ai-engineer",
    index: "02",
    eyebrow: "AI ENGINEER",
    navLabel: "AI Engineer",
    title: "AI Engineer",
    scope: "AI / GenAI / Agent / LLM / RAG",
    requirements: [
      "開發 Agent 流程與平台服務",
      "LLM 調校",
    ],
    tools: [],
  },
  {
    id: "full-stack",
    index: "03",
    eyebrow: "FULL STACK DEVELOPER",
    navLabel: "Full Stack Developer",
    title: "Full Stack Developer",
    scope: "資料 Pipeline / ETL 處理 / 系統開發設計工程師",
    requirements: [
      "開發與建置 Ontology 搜尋資料庫",
      "系統平台框架開發",
      "資料串接整合與清洗",
      "資料視覺化",
    ],
    tools: [],
  },
  {
    id: "frontend-ux",
    index: "04",
    eyebrow: "FRONTEND / UX",
    navLabel: "Frontend / UX",
    title: "Frontend / UX 平台前介面與 UX 設計工程師",
    scope: "平台前介面與 UX 設計",
    requirements: [
      "平台 UX/UI 設計與開發",
    ],
    tools: [],
  },
];

export const REQUIREMENT_TABS = REQUIREMENT_ROLES.map((role) => role.id);
const DEFAULT_TAB = REQUIREMENT_TABS[0];
const TOTAL_REQUIREMENTS = REQUIREMENT_ROLES.reduce(
  (total, role) => total + role.requirements.length,
  0,
);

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

function requirementList(items, className) {
  return `<ul class="${className}">${items
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join("")}</ul>`;
}

function toolsMarkup(tools, className = "requirements-tools") {
  if (!Array.isArray(tools) || !tools.length) {
    return '<span class="requirements-empty">未指定</span>';
  }
  return `<div class="${className}">${tools
    .map(
      (tool) =>
        `<span class="badge badge-neutral badge-mono">${escapeHtml(tool)}</span>`,
    )
    .join("")}</div>`;
}

export function renderRequirementRows(activeTab = DEFAULT_TAB) {
  const activeId = normalizeRequirementTab(activeTab);
  return REQUIREMENT_ROLES.map((role) => {
    const active = role.id === activeId;
    return `<tr data-requirement-row="${escapeHtml(role.id)}"${
      active ? ' class="is-selected"' : ""
    }>
      <td class="requirements-index-cell">
        <span class="requirements-index">${escapeHtml(role.index)}</span>
      </td>
      <td class="requirements-role-cell">
        <a
          class="requirements-role-link"
          href="#/requirements/${escapeHtml(role.id)}"
          ${active ? 'aria-current="true"' : ""}
        >${escapeHtml(role.title)}</a>
        <span class="requirements-role-scope">${escapeHtml(role.scope)}</span>
      </td>
      <td>${requirementList(role.requirements, "requirements-list")}</td>
      <td>${toolsMarkup(role.tools)}</td>
    </tr>`;
  }).join("");
}

function detailMarkup(role) {
  return `<article class="report-card requirements-detail" data-requirement-detail-role="${escapeHtml(role.id)}">
    <div class="report-head requirements-detail-head">
      <div class="report-title-group">
        <div class="report-kicker">${escapeHtml(role.eyebrow)}</div>
        <h2 class="report-title">${escapeHtml(role.title)}</h2>
        <div class="report-sub">${escapeHtml(role.scope)}</div>
      </div>
      <span class="badge badge-info">目前檢視</span>
    </div>
    <div class="requirements-detail-body">
      <div class="requirements-detail-block">
        <h3 class="requirements-detail-label">需求內容</h3>
        ${requirementList(role.requirements, "requirements-detail-list")}
      </div>
      <div class="requirements-detail-block">
        <h3 class="requirements-detail-label">工具／技術</h3>
        ${toolsMarkup(role.tools, "requirements-detail-tools")}
      </div>
    </div>
  </article>`;
}

export async function render(root) {
  const state = {
    activeTab: initialRequirementTab(),
  };
  const activeRole = () => requirementRoleByTab(state.activeTab);

  root.innerHTML = `<section class="page requirements-page">
    <div class="page-header requirements-page-header">
      <div>
        <div class="eyebrow">ROLE REQUIREMENTS</div>
        <h1 class="page-title">AI工程師需求</h1>
        <p class="page-subtitle">整理知識圖譜、AI 工程、全端開發與前端／UX 四類職務需求，對照角色、工作內容與工具。</p>
      </div>
      <div class="requirements-overview" aria-label="需求統計">
        <div>
          <strong>${REQUIREMENT_ROLES.length}</strong>
          <span>類角色</span>
        </div>
        <div>
          <strong>${TOTAL_REQUIREMENTS}</strong>
          <span>項需求</span>
        </div>
      </div>
    </div>

    <div class="requirements-stack">
      <article class="report-card requirements-card">
        <div class="report-head requirements-card-head">
          <div class="report-title-group">
            <div class="report-kicker">REQUIREMENTS MATRIX</div>
            <h2 class="report-title">需求總表</h2>
            <p class="report-sub">左側子項目可切換目前檢視的角色；表格中的角色名稱也可直接開啟。</p>
          </div>
          <span class="badge badge-neutral badge-mono">${REQUIREMENT_ROLES.length} ROLES</span>
        </div>
        <div class="table-wrap requirements-table-wrap">
          <table class="data-table requirements-table" aria-label="AI工程師需求總表">
            <thead>
              <tr>
                <th scope="col" class="requirements-index-head">#</th>
                <th scope="col">角色／職位</th>
                <th scope="col">需求內容</th>
                <th scope="col">工具／技術</th>
              </tr>
            </thead>
            <tbody data-requirement-rows>
              ${renderRequirementRows(state.activeTab)}
            </tbody>
          </table>
        </div>
      </article>
      <div data-requirement-detail>
        ${detailMarkup(activeRole())}
      </div>
    </div>
  </section>`;

  const rows = root.querySelector("[data-requirement-rows]");
  const detail = root.querySelector("[data-requirement-detail]");

  const syncActive = () => {
    if (rows) rows.innerHTML = renderRequirementRows(state.activeTab);
    if (detail) detail.innerHTML = detailMarkup(activeRole());
  };

  const onSubnav = (event) => {
    if (event.detail?.route !== "requirements") return;
    const nextTab = event.detail?.tab;
    if (!REQUIREMENT_TABS.includes(nextTab)) return;
    if (nextTab === state.activeTab) {
      syncActive();
      return;
    }
    state.activeTab = nextTab;
    syncActive();
  };

  window.addEventListener("judgment:subnav", onSubnav);
  setRouteSubTab("requirements", state.activeTab);

  return () => {
    window.removeEventListener("judgment:subnav", onSubnav);
  };
}
