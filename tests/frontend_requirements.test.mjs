import assert from "node:assert/strict";
import test from "node:test";

import {
  REQUIREMENT_ROLES,
  REQUIREMENT_TABS,
  normalizeRequirementTab,
  renderRequirementArticle,
  requirementRoleByTab,
} from "../src/judgment/web/static/assets/js/pages/requirements.js";

test("requirements define the four requested roles and their website features", () => {
  assert.deepEqual(REQUIREMENT_TABS, [
    "knowledge-graph",
    "ai-engineer",
    "full-stack",
    "frontend-ux",
  ]);
  assert.equal(REQUIREMENT_ROLES.length, 4);
  assert.deepEqual(requirementRoleByTab("knowledge-graph").features, [
    "Power BI",
    "ETL",
    "Neo4j",
  ]);
  assert.deepEqual(requirementRoleByTab("ai-engineer").features, [
    "AI / GenAI / Agent / LLM / RAG",
    "開發 Agent 流程與平台服務",
    "LLM 調校",
  ]);
  const fullStackFeatures = requirementRoleByTab("full-stack").features;
  for (const feature of [
    "資料 Pipeline",
    "ETL 處理",
    "系統開發設計",
    "Ontology 搜尋資料庫",
    "系統平台框架開發",
    "資料串接整合與清洗",
    "資料視覺化",
  ]) {
    assert.equal(fullStackFeatures.includes(feature), true, `missing feature: ${feature}`);
  }
  assert.deepEqual(requirementRoleByTab("frontend-ux").features, [
    "平台前介面",
    "平台 UX/UI 設計與開發",
  ]);
  assert.equal(normalizeRequirementTab("missing"), "knowledge-graph");
});

test("requirements render only the selected role article and its feature list", () => {
  const first = renderRequirementArticle("knowledge-graph");
  assert.equal(first.includes('data-requirement-article="knowledge-graph"'), true);
  assert.equal(first.includes('data-requirement-article="ai-engineer"'), false);
  assert.equal((first.match(/data-requirement-feature>/g) || []).length, 3);
  for (const feature of ["Power BI", "ETL", "Neo4j"]) {
    assert.equal(first.includes(`>${feature}<`), true);
  }
  assert.equal(first.includes("Ontology 搜尋資料庫"), false);
  assert.equal(first.includes("LLM 調校"), false);

  const second = renderRequirementArticle("ai-engineer");
  assert.equal(second.includes('data-requirement-article="ai-engineer"'), true);
  assert.equal((second.match(/data-requirement-feature>/g) || []).length, 3);
  assert.equal(second.includes("開發 Agent 流程與平台服務"), true);
  assert.equal(second.includes("Power BI"), false);
  assert.equal(second.includes("Neo4j"), false);

  const third = renderRequirementArticle("full-stack");
  assert.equal(third.includes('data-requirement-article="full-stack"'), true);
  assert.equal(third.includes("Ontology 搜尋資料庫"), true);
  assert.equal(third.includes("資料視覺化"), true);
  assert.equal(third.includes("Neo4j"), false);

  const fourth = renderRequirementArticle("frontend-ux");
  assert.equal(fourth.includes('data-requirement-article="frontend-ux"'), true);
  assert.equal(fourth.includes("平台 UX/UI 設計與開發"), true);
  assert.equal(fourth.includes("Power BI"), false);
});
