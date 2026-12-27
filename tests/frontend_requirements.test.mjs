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

test("requirements leave features without matching site functions blank", () => {
  assert.deepEqual(
    requirementRoleByTab("knowledge-graph").features[0].locations,
    [],
  );
  assert.deepEqual(
    requirementRoleByTab("knowledge-graph").features[2].locations,
    [],
  );
  assert.deepEqual(
    requirementRoleByTab("ai-engineer").features[1].locations,
    [],
  );
  assert.deepEqual(
    requirementRoleByTab("full-stack").features[3].locations,
    [],
  );
});

test("requirements render the selected role article with site locations", () => {
  const first = renderRequirementArticle("knowledge-graph");
  assert.equal(first.includes('data-requirement-article="knowledge-graph"'), true);
  assert.equal(first.includes('data-requirement-article="ai-engineer"'), false);
  assert.equal((first.match(/data-requirement-feature>/g) || []).length, 3);
  for (const feature of ["Power BI", "ETL", "Neo4j"]) {
    assert.equal(first.includes(`>${feature}<`), true);
  }
  assert.equal(
    featureBlock(first, "Power BI").includes("requirements-feature-link"),
    false,
  );
  assert.equal(
    featureBlock(first, "Neo4j").includes("requirements-feature-link"),
    false,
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
      "requirements-feature-link",
    ),
    false,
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
