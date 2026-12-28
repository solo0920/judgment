import assert from "node:assert/strict";
import test from "node:test";

import {
  REQUIREMENT_ROLES,
  REQUIREMENT_TABS,
  normalizeRequirementTab,
  renderRequirementArticle,
  requirementRoleByTab,
} from "../src/judgment/web/static/assets/js/pages/requirements.js";

function featureNames(tab) {
  return requirementRoleByTab(tab).features.map((feature) => feature.name);
}

function featureBlock(html, name) {
  const nameIndex = html.indexOf(
    `class="requirements-feature-name">${name}<`,
  );
  assert.notEqual(nameIndex, -1, `missing feature name: ${name}`);
  const start = html.lastIndexOf("<li ", nameIndex);
  const end = html.indexOf("</li>", nameIndex);
  return html.slice(start, end + 5);
}

test("requirements define the four roles and their website feature names", () => {
  assert.deepEqual(REQUIREMENT_TABS, [
    "knowledge-graph",
    "ai-engineer",
    "full-stack",
    "frontend-ux",
  ]);
  assert.equal(REQUIREMENT_ROLES.length, 4);
  assert.deepEqual(featureNames("knowledge-graph"), [
    "Power BI",
    "ETL",
    "Neo4j",
  ]);
  assert.deepEqual(featureNames("ai-engineer"), [
    "AI / GenAI / Agent / LLM / RAG",
    "開發 Agent 流程與平台服務",
    "LLM 調校",
  ]);
  assert.deepEqual(featureNames("full-stack"), [
    "資料 Pipeline",
    "ETL 處理",
    "系統開發設計",
    "Ontology 搜尋資料庫",
    "系統平台框架開發",
    "資料串接整合與清洗",
    "資料視覺化",
  ]);
  assert.deepEqual(featureNames("frontend-ux"), [
    "平台前介面",
    "平台 UX/UI 設計與開發",
  ]);
  assert.equal(normalizeRequirementTab("missing"), "knowledge-graph");
});

test("requirements link Neo4j and Ontology to the verified graph pages", () => {
  const graphLocations = [
    { label: "知識圖譜 › 條文關聯搜尋", href: "#/graph/relations" },
    { label: "知識圖譜 › 圖形關聯搜尋", href: "#/graph/explorer" },
  ];
  assert.deepEqual(
    requirementRoleByTab("knowledge-graph").features[2].locations,
    graphLocations,
  );
  assert.deepEqual(
    requirementRoleByTab("full-stack").features[3].locations,
    graphLocations,
  );
  assert.deepEqual(
    requirementRoleByTab("knowledge-graph").features[0].locations,
    [
      {
        label: "MSI 筆電 › %OneDrive%\\powerbi\\judgment.pbip",
      },
    ],
  );
  assert.deepEqual(
    requirementRoleByTab("ai-engineer").features[1].locations,
    [],
  );
});

test("requirements render hover tooltips for features and location links", () => {
  const first = renderRequirementArticle("knowledge-graph");
  const etlBlock = featureBlock(first, "ETL");
  assert.equal(
    etlBlock.includes('title="從法規與判決原始資料進行下載、解析、清洗、匯入與品質檢查的資料處理流程。"'),
    true,
  );
  assert.equal(
    etlBlock.includes('title="查看目前處理流程、進度、歷史執行紀錄與各階段狀態。"'),
    true,
  );
  const neoBlock = featureBlock(first, "Neo4j");
  assert.equal(
    neoBlock.includes('title="輸入法規與條號，查詢共引條文及引用該條文的判決。"'),
    true,
  );
  assert.equal(
    neoBlock.includes(
      'title="以模糊搜尋建立 2 層互動引用圖，hover 節點看說明並可點選重新置中。"',
    ),
    true,
  );
  assert.equal(
    featureBlock(first, "Power BI").includes("以 Power BI 進行法規與判決資料分析"),
    true,
  );
  const fourth = renderRequirementArticle("frontend-ux");
  const uxBlock = featureBlock(fourth, "平台 UX/UI 設計與開發");
  assert.equal(
    uxBlock.includes('title="開啟帳號選單調整主題、字型等 UI 偏好設定。"'),
    true,
  );
  assert.equal(uxBlock.includes('class="requirements-feature-location"'), true);
});

test("requirements render the selected role article with site locations", () => {
  const first = renderRequirementArticle("knowledge-graph");
  assert.equal(first.includes('data-requirement-article="knowledge-graph"'), true);
  assert.equal(first.includes('data-requirement-article="ai-engineer"'), false);
  assert.equal((first.match(/data-requirement-feature(?=[ >])/g) || []).length, 3);
  for (const feature of ["Power BI", "ETL", "Neo4j"]) {
    assert.equal(first.includes(`>${feature}<`), true);
  }
  const powerBiBlock = featureBlock(first, "Power BI");
  assert.equal(powerBiBlock.includes("requirements-feature-link"), false);
  assert.equal(powerBiBlock.includes("requirements-feature-location"), true);
  assert.equal(
    powerBiBlock.includes("MSI 筆電 › %OneDrive%\\powerbi\\judgment.pbip"),
    true,
  );
  assert.equal(
    powerBiBlock.includes("Power BI Desktop 專案"),
    true,
  );
  assert.equal(
    featureBlock(first, "Neo4j").includes('href="#/graph/relations"'),
    true,
  );
  assert.equal(
    featureBlock(first, "Neo4j").includes('href="#/graph/explorer"'),
    true,
  );
  assert.equal(
    featureBlock(first, "Neo4j").includes("知識圖譜 › 條文關聯搜尋"),
    true,
  );
  assert.equal(
    featureBlock(first, "Neo4j").includes("知識圖譜 › 圖形關聯搜尋"),
    true,
  );
  const etlBlock = featureBlock(first, "ETL");
  assert.equal(etlBlock.includes('href="#/processing/overview"'), true);
  assert.equal(etlBlock.includes('href="#/quality/overview"'), true);
  assert.equal(etlBlock.includes("資料處理 › 處理總覽"), true);
  assert.equal(first.includes("Ontology 搜尋資料庫"), false);
  assert.equal(first.includes("LLM 調校"), false);

  const second = renderRequirementArticle("ai-engineer");
  assert.equal(second.includes('data-requirement-article="ai-engineer"'), true);
  assert.equal(second.includes("Power BI"), false);
  assert.equal(second.includes("Neo4j"), false);
  const aiBlock = featureBlock(second, "AI / GenAI / Agent / LLM / RAG");
  assert.equal(aiBlock.includes('href="#/rag"'), true);
  assert.equal(aiBlock.includes('href="#/quality/create"'), true);
  assert.equal(
    featureBlock(second, "開發 Agent 流程與平台服務").includes(
      "requirements-feature-location",
    ),
    false,
  );
  const llmBlock = featureBlock(second, "LLM 調校");
  assert.equal(llmBlock.includes('href="#/status/local-model"'), true);
  assert.equal(llmBlock.includes('href="#/status/tests"'), true);
  assert.equal(llmBlock.includes('href="#/performance/benchmark"'), true);

  const third = renderRequirementArticle("full-stack");
  assert.equal(third.includes('data-requirement-article="full-stack"'), true);
  assert.equal(
    featureBlock(third, "Ontology 搜尋資料庫").includes(
      'href="#/graph/relations"',
    ),
    true,
  );
  assert.equal(
    featureBlock(third, "資料串接整合與清洗").includes(
      'href="#/processing/normalize_courts"',
    ),
    true,
  );
  assert.equal(
    featureBlock(third, "資料視覺化").includes('href="#/performance/overview"'),
    true,
  );

  const fourth = renderRequirementArticle("frontend-ux");
  assert.equal(fourth.includes('data-requirement-article="frontend-ux"'), true);
  assert.equal(fourth.includes("平台 UX/UI 設計與開發"), true);
  assert.equal(fourth.includes("帳號選單 › UI"), true);
  assert.equal(fourth.includes("Power BI"), false);
});
