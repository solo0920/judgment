import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  REQUIREMENT_ROLES,
  REQUIREMENT_TABS,
  normalizeRequirementTab,
  renderRequirementArticle,
  renderRequirementArticles,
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

test("requirements render every role application list on one page", () => {
  const html = renderRequirementArticles("full-stack");
  assert.equal(html.includes("data-requirement-article-stack"), true);
  for (const tab of REQUIREMENT_TABS) {
    assert.equal(html.includes(`data-requirement-article="${tab}"`), true);
    assert.equal(html.includes(`id="requirement-${tab}"`), true);
  }
  assert.equal(
    (html.match(/data-requirement-feature(?=[ >])/g) || []).length,
    15,
  );
  assert.equal(
    (html.match(/requirements-article is-active/g) || []).length,
    1,
  );
  assert.equal(
    html.includes(
      '<article class="report-card requirements-article is-active" id="requirement-full-stack" data-requirement-article="full-stack">',
    ),
    true,
  );
});

test("requirements render collapsed detail panels with files, technology and rationale", () => {
  const repoRoot = fileURLToPath(new URL("..", import.meta.url));
  const features = REQUIREMENT_ROLES.flatMap((role) => role.features);
  assert.equal(features.length, 15);
  for (const feature of features) {
    assert.equal(
      Array.isArray(feature.files) && feature.files.length > 0,
      true,
      `missing files for ${feature.name}`,
    );
    assert.equal(
      feature.technology.trim().length > 0,
      true,
      `missing technology for ${feature.name}`,
    );
    assert.equal(
      feature.rationale.trim().length > 0,
      true,
      `missing rationale for ${feature.name}`,
    );
    for (const file of feature.files) {
      assert.equal(
        existsSync(resolve(repoRoot, file)),
        true,
        `missing referenced path for ${feature.name}: ${file}`,
      );
    }
  }

  const html = renderRequirementArticle("knowledge-graph");
  assert.equal(
    (html.match(/data-requirement-feature-toggle/g) || []).length,
    3,
  );
  assert.equal(
    (html.match(/aria-expanded="false"/g) || []).length,
    3,
  );
  assert.equal(
    (html.match(/data-requirement-feature-details/g) || []).length,
    3,
  );
  assert.equal((html.match(/data-requirement-feature-details[^>]* hidden>/g) || []).length, 3);
  for (const label of [
    "專案目錄相關檔案路徑",
    "本專案採用技術",
    "採用技術的理由",
  ]) {
    assert.equal((html.match(new RegExp(label, "g")) || []).length, 3);
  }
  const powerBiBlock = featureBlock(html, "Power BI");
  assert.equal(
    powerBiBlock.includes(
      'class="requirements-feature-file">powerbi/skeleton/judgment.pbip</code>',
    ),
    true,
  );
  assert.equal(powerBiBlock.includes("PBIP"), true);
  assert.equal(powerBiBlock.includes("單一來源重建"), true);
  const neoBlock = featureBlock(html, "Neo4j");
  assert.equal(neoBlock.includes("src/judgment/graph/queries.py"), true);
  assert.equal(neoBlock.includes("Cypher"), true);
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
        label: "[PDF 1]",
        href: "./assets/documents/demo.pdf",
      },
    ],
  );
  assert.deepEqual(
    requirementRoleByTab("ai-engineer").features[1].locations,
    [
      { label: "資料處理 › 處理總覽", href: "#/processing/overview" },
      {
        label: "資料品質 › OpenCode 批次佇列",
        href: "#/quality/opencode-queue",
      },
      {
        label: "資料品質 › OpenCode 驗收",
        href: "#/quality/opencode-acceptance",
      },
      { label: "系統狀態 › 前後端架構", href: "#/status/architecture" },
    ],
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
  assert.equal(powerBiBlock.includes('class="requirements-feature-link"'), true);
  assert.equal(
    powerBiBlock.includes('class="requirements-feature-location"'),
    false,
  );
  assert.equal(
    powerBiBlock.includes('href="./assets/documents/demo.pdf"'),
    true,
  );
  assert.equal(powerBiBlock.includes(">[PDF 1]</a>"), true);
  assert.equal(powerBiBlock.includes('target="_blank"'), true);
  assert.equal(powerBiBlock.includes('rel="noopener noreferrer"'), true);
  assert.equal(
    powerBiBlock.includes("Power BI 司法觀測儀表板 PDF 報告"),
    true,
  );
  const repoRoot = fileURLToPath(new URL("..", import.meta.url));
  assert.equal(
    existsSync(resolve(repoRoot, "src/judgment/web/static/assets/documents/demo.pdf")),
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
  const agentBlock = featureBlock(second, "開發 Agent 流程與平台服務");
  assert.equal(agentBlock.includes('href="#/processing/overview"'), true);
  assert.equal(agentBlock.includes('href="#/quality/opencode-queue"'), true);
  assert.equal(
    agentBlock.includes('href="#/quality/opencode-acceptance"'),
    true,
  );
  assert.equal(agentBlock.includes('href="#/status/architecture"'), true);
  assert.equal(
    agentBlock.includes(
      'title="將人工批註的回饋建立 OpenCode 修正批次並檢視交付佇列。"',
    ),
    true,
  );
  assert.equal(agentBlock.includes('class="requirements-feature-location"'), false);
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

test("requirements render clickable file buttons and non-clickable directories", () => {
  const html = renderRequirementArticle("ai-engineer");
  const agentBlock = featureBlock(html, "開發 Agent 流程與平台服務");
  assert.equal(
    agentBlock.includes(
      'data-requirement-file-open="src/judgment/workflows.py"',
    ),
    true,
  );
  assert.equal(
    agentBlock.includes(
      'data-requirement-file-open="specs/014-agent-readiness/decision.md"',
    ),
    true,
  );

  const etlBlock = featureBlock(
    renderRequirementArticle("knowledge-graph"),
    "ETL",
  );
  assert.equal(
    etlBlock.includes(
      'class="requirements-file-button" type="button" data-requirement-file-open="src/judgment/workflows.py"',
    ),
    true,
  );
  assert.equal(etlBlock.includes("requirements-feature-file--dir"), true);
  assert.equal(
    etlBlock.includes('data-requirement-file-open="src/judgment/law_download/"'),
    false,
  );
});
