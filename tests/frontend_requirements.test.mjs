import assert from "node:assert/strict";
import test from "node:test";

import {
  REQUIREMENT_ROLES,
  REQUIREMENT_TABS,
  normalizeRequirementTab,
  renderRequirementRows,
  requirementRoleByTab,
} from "../src/judgment/web/static/assets/js/pages/requirements.js";

test("requirements define the four requested AI engineer roles", () => {
  assert.deepEqual(REQUIREMENT_TABS, [
    "knowledge-graph",
    "ai-engineer",
    "full-stack",
    "frontend-ux",
  ]);
  assert.equal(REQUIREMENT_ROLES.length, 4);
  const text = JSON.stringify(REQUIREMENT_ROLES);
  for (const phrase of [
    "Data Architect, Knowledge Graph Engineer",
    "知識語意資料結構",
    "知識圖譜設計工程師",
    "BI Engineer",
    "資料工程師",
    "Power BI",
    "ETL",
    "Neo4j",
    "AI Engineer",
    "AI / GenAI / Agent / LLM / RAG",
    "開發 Agent 流程與平台服務",
    "LLM 調校",
    "Full Stack Developer",
    "資料 Pipeline / ETL 處理 / 系統開發設計工程師",
    "開發與建置 Ontology 搜尋資料庫",
    "系統平台框架開發",
    "資料串接整合與清洗",
    "資料視覺化",
    "Frontend / UX 平台前介面與 UX 設計工程師",
    "平台 UX/UI 設計與開發",
  ]) {
    assert.equal(text.includes(phrase), true, `missing requirement phrase: ${phrase}`);
  }
});

test("requirements normalize tabs and render selected role rows", () => {
  assert.equal(normalizeRequirementTab("missing"), "knowledge-graph");
  assert.equal(requirementRoleByTab("full-stack").title, "Full Stack Developer");

  const rows = renderRequirementRows("ai-engineer");
  assert.equal((rows.match(/data-requirement-row=/g) || []).length, 4);
  assert.equal(
    rows.match(/<tr data-requirement-row="([^"]+)" class="is-selected">/)?.[1],
    "ai-engineer",
  );
  assert.equal(rows.includes("Power BI"), true);
  assert.equal(rows.includes("Ontology"), true);
});
