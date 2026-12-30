import assert from "node:assert/strict";
import test from "node:test";

import {
  GRAPH_CITES_NOTE,
  renderGraphResults,
  renderGraphSuggestions,
} from "../src/judgment/web/static/assets/js/pages/graph.js";
import {
  GRAPH_CANVAS3D_EFFECTS,
  GRAPH_PACKAGE_LAYOUTS,
  GRAPH_PALETTES,
  GRAPH_RENDER_PACKAGES,
  GRAPH_VIEW_MODES,
  NEO4J_FEATURES,
  NEO4J_USE_CASES,
  canvas3dEffectById,
  computeCanvas3DLayout,
  computeForceLayout,
  computeGraphColorMap,
  computeGraphLayout,
  computeHierarchyLayout,
  computeRadialLayout,
  computeSphereLayout,
  graphNodeColor,
  lawSourceName,
  layoutForPackage,
  layoutsForPackage,
  nodeTooltip,
  paletteById,
  renderGraphDepthButtons,
  renderGraphExplorerGraph,
  renderGraphExplorerResult,
  renderGraphGuidePage,
  renderGraphLayoutButtons,
  renderGraphNodeSuggestions,
  renderGraphPackageButtons,
  renderGraphPaletteButtons,
  renderNeo4jShowcase,
} from "../src/judgment/web/static/assets/js/pages/graph_explorer.js";

const sample = {
  profile: "demo_securities_v1",
  article: {
    law_name: "證券交易法",
    article_no: "第171條",
    article_match_key: "第171條",
    source_type: "law",
    law_key: "證券交易法",
    article_uid: "1234567890abcdef",
    import_run_id: "run-1",
    imported_at: "2026-01-01T00:00:00Z",
  },
  co_cited_articles: [
    {
      law_name: "證券交易法",
      article_no: "第155條",
      co_judgment_count: 12,
    },
  ],
  citing_judgments: [
    {
      jid: "TPSM,113,台上,1,20240101,1",
      court_normalized: "最高法院",
      jdate: "20240101",
      citation_texts: ["證券交易法第171條"],
      parser_version: "016-citation-parser-v1",
    },
  ],
  counts: {
    citing_judgments_total: 1,
    co_cited_articles_returned: 1,
    limit: 10,
    offset: 0,
  },
};

test("graph results render semantic warning and source metadata", () => {
  const html = renderGraphResults(sample);
  assert.equal(html.includes(GRAPH_CITES_NOTE), true);
  assert.equal(html.includes("證券交易法 第171條"), true);
  assert.equal(html.includes("共同引用判決數"), true);
  assert.equal(html.includes("共引條文"), true);
  assert.equal(html.includes("TPSM,113,台上,1,20240101,1"), true);
  assert.equal(html.includes("第 1 頁"), true);
  assert.equal(html.includes("CITES"), true);
});

test("graph results escape untrusted source values", () => {
  const html = renderGraphResults({
    ...sample,
    article: { ...sample.article, law_name: "<img src=x onerror=1>" },
    citing_judgments: [
      {
        jid: "<script>alert(1)</script>",
        court_normalized: "<b>court</b>",
        jdate: "20240101",
        citation_texts: ["<svg onload=1>"],
      },
    ],
  });
  assert.equal(html.includes("<script>"), false);
  assert.equal(html.includes("<img"), false);
  assert.equal(html.includes("<svg onload"), false);
  assert.equal(html.includes("&lt;script&gt;"), true);
  assert.equal(html.includes("&lt;svg onload=1&gt;"), true);
});

test("graph suggestions render selectable fuzzy results and escape html", () => {
  const html = renderGraphSuggestions(
    [
      {
        law_name: "證券交易法",
        article_match_key: "第30條",
        source_type: "law",
      },
      {
        law_name: "<b>bad</b>",
        article_match_key: "<script>1</script>",
        source_type: "order",
      },
    ],
    1,
  );
  assert.equal(html.includes('data-graph-suggestion-index="0"'), true);
  assert.equal(html.includes("證券交易法"), true);
  assert.equal(html.includes("第30條"), true);
  assert.equal(html.includes("is-active"), true);
  assert.equal(html.includes("<script>"), false);
  assert.equal(html.includes("&lt;script&gt;1&lt;/script&gt;"), true);
  assert.equal(renderGraphSuggestions([]), "");
});

test("graph results handle empty co-cited and citing lists", () => {
  const html = renderGraphResults({
    ...sample,
    co_cited_articles: [],
    citing_judgments: [],
    counts: { citing_judgments_total: 0, limit: 10, offset: 0 },
  });
  assert.equal(html.includes("目前沒有共引條文"), true);
  assert.equal(html.includes("目前沒有引用此條文的判決"), true);
  assert.equal(html.includes('data-graph-page="next" disabled'), true);
  assert.equal(html.includes('data-graph-page="prev" disabled'), true);
});

const graphPayload = {
  profile: "demo_securities_v1",
  center: {
    key: "Article:uid-171",
    kind: "Article",
    id: "uid-171",
    label: "第 171 條",
    subtitle: "證券交易法",
    title: "證券交易法 第 171 條",
    hop: 0,
    degree: 3,
    properties: {
      article_uid: "uid-171",
      article_no: "第 171 條",
      article_match_key: "第171條",
      law_name: "證券交易法",
      source_type: "law",
    },
    stats: { citing_judgments_total: 6375 },
  },
  center_key: "Article:uid-171",
  depth: 2,
  nodes: [
    {
      key: "Article:uid-171",
      kind: "Article",
      id: "uid-171",
      label: "第 171 條",
      subtitle: "證券交易法",
      title: "證券交易法 第 171 條",
      hop: 0,
      degree: 3,
      properties: {
        article_uid: "uid-171",
        article_no: "第 171 條",
        article_match_key: "第171條",
        law_name: "證券交易法",
        source_type: "law",
      },
      stats: { citing_judgments_total: 6375 },
    },
    {
      key: "Law:law-uid",
      kind: "Law",
      id: "law-uid",
      label: "證券交易法",
      subtitle: "law",
      title: "證券交易法",
      hop: 1,
      degree: 1,
      properties: {
        law_uid: "law-uid",
        law_name: "證券交易法",
        law_key: "證券交易法",
        source_type: "law",
      },
      stats: {},
    },
    {
      key: "Judgment:J1",
      kind: "Judgment",
      id: "J1",
      label: "最高法院",
      subtitle: "20260101",
      title: "最高法院 · J1",
      hop: 1,
      degree: 2,
      properties: {
        jid: "J1",
        court_normalized: "最高法院",
        jdate: "20260101",
        parser_version: "016-citation-parser-v1",
      },
      stats: {},
    },
    {
      key: "Article:uid-20",
      kind: "Article",
      id: "uid-20",
      label: "第 20 條",
      subtitle: "證券交易法",
      title: "證券交易法 第 20 條",
      hop: 2,
      degree: 1,
      properties: {
        article_uid: "uid-20",
        article_no: "第 20 條",
        article_match_key: "第20條",
        law_name: "證券交易法",
      },
      stats: { co_judgment_count: 1996 },
    },
  ],
  edges: [
    {
      key: "PART_OF:Article:uid-171->Law:law-uid",
      kind: "PART_OF",
      label: "屬於",
      source: "Article:uid-171",
      target: "Law:law-uid",
      properties: {},
    },
    {
      key: "CITES:Judgment:J1->Article:uid-171",
      kind: "CITES",
      label: "引用",
      source: "Judgment:J1",
      target: "Article:uid-171",
      properties: {},
    },
    {
      key: "CITES:Judgment:J1->Article:uid-20",
      kind: "CITES",
      label: "引用",
      source: "Judgment:J1",
      target: "Article:uid-20",
      properties: {},
    },
  ],
  counts: {
    nodes: 4,
    edges: 3,
    by_kind: { Law: 1, Article: 2, Judgment: 1 },
    truncated: true,
    limits: { articles: 8, judgments: 6, laws: 4 },
  },
  semantic_note: "CITES 只代表判決引用條文，不代表違反、適用或判決結果。",
  warnings: ["引用判決共 6,375 筆，圖中僅顯示 6 筆代表性判決。"],
};

test("neo4j showcase covers native graph features and use cases", () => {
  const html = renderNeo4jShowcase();
  for (const term of [
    "Native Graph Database",
    "Property Graph",
    "免索引鄰接",
    "Cypher",
    "ACID",
    "向量與圖混合查詢",
    "金融風控與反洗錢",
    "推薦系統",
    "知識圖譜與企業搜尋",
  ]) {
    assert.equal(html.includes(term), true, term);
  }
  assert.equal(NEO4J_FEATURES.length, 5);
  assert.equal(NEO4J_USE_CASES.length, 3);
  assert.deepEqual(
    GRAPH_VIEW_MODES.map((mode) => mode.id),
    ["radial", "force", "hierarchy", "sphere", "table"],
  );
});

test("graph explorer exposes ten palettes and depth controls", () => {
  assert.equal(GRAPH_PALETTES.length, 10);
  assert.deepEqual(
    GRAPH_PALETTES.map((palette) => palette.bg),
    [
      "#0F172A",
      "#090D16",
      "#121212",
      "#061A17",
      "#13091F",
      "#F8FAFC",
      "#FFFFFF",
      "#F4F3EF",
      "#FAFAFA",
      "#FAF6F0",
    ],
  );
  assert.deepEqual(GRAPH_PALETTES[0].colors, [
    "#38BDF8",
    "#818CF8",
    "#34D399",
  ]);
  assert.deepEqual(GRAPH_PALETTES[8].colors, [
    "#D55E00",
    "#0072B2",
    "#009E73",
  ]);
  const paletteHtml = renderGraphPaletteButtons("midnight-neon");
  assert.equal(paletteHtml.includes('data-graph-palette="midnight-neon"'), true);
  assert.equal(paletteHtml.includes('data-graph-palette="cyber-slate"'), true);
  assert.equal(paletteHtml.includes("暗夜霓虹"), true);
  assert.equal(paletteHtml.includes('aria-pressed="true"'), true);
  assert.equal(paletteHtml.includes("rgba(244, 63, 94, 0.25)"), true);
  const depthHtml = renderGraphDepthButtons(3);
  assert.equal(depthHtml.includes('data-graph-depth="1"'), true);
  assert.equal(depthHtml.includes('data-graph-depth="3" aria-pressed="true"'), true);
  const depthFourHtml = renderGraphDepthButtons(4);
  assert.equal(depthFourHtml.includes('data-graph-depth="4" aria-pressed="true"'), true);
  const result = renderGraphExplorerResult(
    { ...graphPayload, depth: 3 },
    "hierarchy",
    "builtin",
    "clean-corporate",
  );
  assert.equal(result.includes('data-graph-result-palette="clean-corporate"'), true);
  assert.equal(result.includes("--graph-canvas-bg:#F8FAFC"), true);
  assert.equal(result.includes("--graph-center:#2563EB"), true);
  assert.equal(result.includes("· 3 層"), true);
  assert.equal(result.includes('value="warm-latte"'), true);
  assert.equal(result.includes("階層樹狀"), true);
  assert.equal(result.includes("data-graph-mode=\"hierarchy\""), true);
});

test("graph explorer colors courts, law names and articles by type and law source", () => {
  const palette = paletteById("cyber-slate");
  const nodes = [
    ...graphPayload.nodes,
    {
      key: "Article:uid-184",
      kind: "Article",
      id: "uid-184",
      label: "第 184 條",
      subtitle: "民法",
      title: "民法 第 184 條",
      hop: 2,
      properties: { law_name: "民法", article_no: "第 184 條" },
      stats: {},
    },
    {
      key: "Law:law-civil",
      kind: "Law",
      id: "law-civil",
      label: "民法",
      title: "民法",
      hop: 3,
      properties: { law_name: "民法", law_key: "民法" },
      stats: {},
    },
  ];
  const colorMap = computeGraphColorMap(
    { ...graphPayload, nodes },
    palette,
  );
  const lawNode = nodes.find(
    (node) => node.kind === "Law" && node.label === "證券交易法",
  );
  const articleNode = nodes.find((node) => node.key === "Article:uid-171");
  const coArticleNode = nodes.find((node) => node.key === "Article:uid-20");
  const otherLawArticle = nodes.find((node) => node.key === "Article:uid-184");
  const judgmentNode = nodes.find((node) => node.kind === "Judgment");
  const lawColor = graphNodeColor(lawNode, palette, colorMap);
  const articleColor = graphNodeColor(articleNode, palette, colorMap);
  const coArticleColor = graphNodeColor(coArticleNode, palette, colorMap);
  const courtColor = graphNodeColor(judgmentNode, palette, colorMap);
  const otherLawColor = graphNodeColor(otherLawArticle, palette, colorMap);
  assert.equal(lawSourceName(lawNode), "證券交易法");
  assert.equal(lawSourceName(articleNode), "證券交易法");
  assert.equal(lawSourceName(judgmentNode), "");
  assert.equal(articleColor, coArticleColor);
  assert.notEqual(lawColor, articleColor);
  assert.notEqual(lawColor, courtColor);
  assert.notEqual(articleColor, courtColor);
  assert.notEqual(otherLawColor, articleColor);
  assert.equal(lawColor, colorMap.lawColors.get("證券交易法").law);
  assert.equal(articleColor, colorMap.lawColors.get("證券交易法").article);
  assert.equal(colorMap.lawColors.size, 2);
  assert.equal(courtColor, "#38BDF8");
  const html = renderGraphExplorerGraph(
    { ...graphPayload, nodes },
    { mode: "radial", paletteId: "cyber-slate" },
  );
  assert.equal(html.includes(`--node-color:${lawColor}`), true);
  assert.equal(html.includes(`--node-color:${articleColor}`), true);
  assert.equal(html.includes(`--node-color:${courtColor}`), true);
  const result = renderGraphExplorerResult(
    { ...graphPayload, nodes },
    "radial",
    "builtin",
    "cyber-slate",
  );
  assert.equal(result.includes("法院 Judgment"), true);
  assert.equal(result.includes("法規名稱（深色）"), true);
  assert.equal(result.includes("條號（同法規淺色）"), true);
  assert.equal(result.includes("--graph-court-color:#38BDF8"), true);
  assert.equal(result.includes(`--graph-law-dark:${lawColor}`), true);
  assert.equal(result.includes(`--graph-law-light:${articleColor}`), true);
});

test("graph explorer suggestions render mixed node kinds and escape html", () => {
  const html = renderGraphNodeSuggestions(
    [
      {
        kind: "Article",
        id: "uid-1",
        title: "證券交易法 第171條",
        subtitle: "第171條",
      },
      {
        kind: "Judgment",
        id: "J1",
        title: "<script>alert(1)</script>",
        subtitle: "最高法院",
      },
    ],
    1,
  );
  assert.equal(html.includes('data-graph-node-suggestion-index="0"'), true);
  assert.equal(html.includes('data-graph-node-suggestion-index="1"'), true);
  assert.equal(html.includes("graph-suggestion--judgment"), true);
  assert.equal(html.includes("is-active"), true);
  assert.equal(html.includes("<script>"), false);
  assert.equal(html.includes("&lt;script&gt;"), true);
  assert.equal(renderGraphNodeSuggestions([]), "");
});

test("graph explorer layouts return finite positions for every mode", () => {
  for (const [name, fn] of [
    ["radial", computeRadialLayout],
    ["force", computeForceLayout],
    ["hierarchy", computeHierarchyLayout],
    ["sphere", computeSphereLayout],
  ]) {
    const layout = fn(graphPayload);
    assert.equal(layout.width, 960, name);
    assert.equal(layout.height, 600, name);
    assert.equal(layout.order.length, graphPayload.nodes.length, name);
    const positions = graphPayload.nodes.map((node) => layout.positions[node.key]);
    assert.equal(positions.every((pos) => Number.isFinite(pos.x) && Number.isFinite(pos.y)), true, name);
    assert.equal(layout.positions["Article:uid-171"].x, 480, name);
    assert.equal(
      layout.positions["Article:uid-171"].y,
      name === "hierarchy" ? 82 : 300,
      name,
    );
    for (let i = 0; i < positions.length; i += 1) {
      for (let j = i + 1; j < positions.length; j += 1) {
        const distance = Math.hypot(
          positions[i].x - positions[j].x,
          positions[i].y - positions[j].y,
        );
        assert.equal(distance > 20, true, `${name} distance ${i}-${j}`);
      }
    }
  }
  const hierarchy = computeHierarchyLayout(graphPayload);
  assert.equal(hierarchy.positions["Law:law-uid"].y, hierarchy.positions["Judgment:J1"].y);
  assert.equal(
    hierarchy.positions["Article:uid-20"].y > hierarchy.positions["Judgment:J1"].y,
    true,
  );
  assert.equal(computeGraphLayout(graphPayload, "table").order.length, 0);
  assert.equal(computeGraphLayout(graphPayload, "radial").positions["Law:law-uid"].hop, 1);
});

test("graph explorer node tooltips explain node properties and interaction", () => {
  const articleTip = nodeTooltip(graphPayload.nodes[0], 2);
  assert.equal(articleTip.includes("證券交易法 第 171 條"), true);
  assert.equal(articleTip.includes("引用判決總數：6,375 筆"), true);
  assert.equal(articleTip.includes("點擊：以此節點為中心展開 2 層"), true);
  assert.equal(articleTip.includes("CITES 只代表判決引用條文"), true);
  const judgmentTip = nodeTooltip(graphPayload.nodes[2], 2);
  assert.equal(judgmentTip.includes("J1"), true);
  assert.equal(judgmentTip.includes("最高法院"), true);
  assert.equal(judgmentTip.includes("parser：016-citation-parser-v1"), true);
});

test("graph explorer renders all visual modes and table mode", () => {
  for (const mode of ["radial", "force", "hierarchy", "sphere"]) {
    const html = renderGraphExplorerGraph(graphPayload, { mode });
    assert.equal(html.includes(`data-graph-mode="${mode}"`), true, mode);
    assert.equal((html.match(/data-graph-node-key=/g) || []).length, 4, mode);
    assert.equal((html.match(/data-graph-edge=/g) || []).length, 3, mode);
    assert.equal(html.includes("點擊：以此節點為中心展開 2 層"), true, mode);
    assert.equal(html.includes("marker-end=\"url(#graph-arrow-cites)\""), true, mode);
    assert.equal(html.includes("graph-node--hop0"), true, mode);
    assert.equal(html.includes("graph-node--hop1"), true, mode);
    assert.equal(html.includes("graph-node--hop2"), true, mode);
    if (mode === "force") {
      assert.equal(html.includes(" Q "), true);
      assert.equal(html.includes("力導向"), true);
    }
    if (mode === "hierarchy") {
      assert.equal(html.includes(" C "), true);
      assert.equal(html.includes("階層樹狀"), true);
    }
    if (mode === "sphere") {
      assert.equal(html.includes("style=\"opacity:"), true);
      assert.equal(html.includes("3D 球面透視投影"), true);
    }
  }
  const animatedHtml = renderGraphExplorerGraph(graphPayload, { mode: "radial" });
  assert.equal((animatedHtml.match(/data-graph-edge-flow/g) || []).length, 3);
  assert.equal((animatedHtml.match(/<animateMotion/g) || []).length, 3);
  assert.equal((animatedHtml.match(/class="graph-node-frame"/g) || []).length, 4);
  assert.equal((animatedHtml.match(/<animateTransform/g) || []).length, 4);
  const paletteHtml = renderGraphExplorerGraph(graphPayload, {
    mode: "radial",
    paletteId: "warm-latte",
  });
  assert.equal(paletteHtml.includes("--graph-canvas-bg:#FAF6F0"), true);
  assert.equal(paletteHtml.includes("--graph-center:#B45309"), true);
  const table = renderGraphExplorerGraph(graphPayload, { mode: "table" });
  assert.equal(table.includes("節點清單"), true);
  assert.equal(table.includes("關係清單"), true);
  assert.equal(table.includes("PART_OF"), true);
  assert.equal(table.includes("CITES"), true);
  assert.equal(table.includes("以此展開"), true);
});

test("graph explorer result escapes untrusted values and lists warnings", () => {
  const unsafe = {
    ...graphPayload,
    center: { ...graphPayload.center, title: "<img src=x onerror=1>" },
    nodes: graphPayload.nodes.map((node) =>
      node.key === "Law:law-uid"
        ? { ...node, title: "<svg onload=1>", label: "<b>bad</b>" }
        : node,
    ),
    warnings: ["<script>alert(1)</script>", "引用判決共 6,375 筆"],
  };
  const html = renderGraphExplorerResult(unsafe, "force");
  assert.equal(html.includes("<script>"), false);
  assert.equal(html.includes("<img"), false);
  assert.equal(html.includes("<svg onload"), false);
  assert.equal(html.includes("&lt;script&gt;alert(1)&lt;/script&gt;"), true);
  assert.equal(html.includes("&lt;img src=x onerror=1&gt;"), true);
  assert.equal(html.includes("&lt;svg onload=1&gt;"), true);
  assert.equal(html.includes("力導向"), true);
  assert.equal(html.includes("代表性節點"), true);
  assert.equal(html.includes("引用判決共 6,375 筆"), true);
  assert.equal(html.includes("CITES 語意"), true);
});

test("graph explorer lists selectable visualization packages and disables NVL with license reason", () => {
  assert.deepEqual(
    GRAPH_RENDER_PACKAGES.map((item) => item.id),
    ["builtin", "canvas3d", "echarts", "vis", "g6", "three", "nvl"],
  );
  const labels = GRAPH_RENDER_PACKAGES.map((item) => item.label);
  for (const label of [
    "內建 SVG",
    "Canvas 3D",
    "Apache ECharts",
    "PyVis (vis-network)",
    "AntV G6",
    "3d-force-graph",
    "Neo4j NVL",
  ]) {
    assert.equal(labels.includes(label), true, label);
  }
  const nvl = GRAPH_RENDER_PACKAGES.find((item) => item.id === "nvl");
  assert.equal(nvl.available, false);
  assert.equal(nvl.reason.includes("Neo4j Aura"), true);
  const buttons = renderGraphPackageButtons("echarts");
  assert.equal(buttons.includes('data-graph-package="echarts"'), true);
  assert.equal(buttons.includes('aria-pressed="true"'), true);
  assert.equal(buttons.includes('data-graph-package="nvl"'), true);
  assert.equal(buttons.includes('aria-disabled="true"'), true);
  assert.equal(buttons.includes("授權僅限 Neo4j Aura"), true);
  assert.equal(buttons.includes("支援圖形："), true);
});

test("graph explorer lists package-specific supported graph types", () => {
  assert.deepEqual(
    Object.keys(GRAPH_PACKAGE_LAYOUTS),
    ["builtin", "canvas3d", "echarts", "vis", "g6", "three", "nvl"],
  );
  assert.deepEqual(
    layoutsForPackage("builtin").map((item) => item.id),
    ["radial", "force", "hierarchy", "sphere", "table"],
  );
  assert.equal(GRAPH_CANVAS3D_EFFECTS.length, 10);
  assert.deepEqual(
    layoutsForPackage("canvas3d").map((item) => item.id),
    GRAPH_CANVAS3D_EFFECTS.map((item) => item.id),
  );
  assert.equal(new Set(GRAPH_CANVAS3D_EFFECTS.map((item) => item.id)).size, 10);
  assert.equal(new Set(GRAPH_CANVAS3D_EFFECTS.map((item) => item.label)).size, 10);
  assert.equal(new Set(GRAPH_CANVAS3D_EFFECTS.map((item) => item.geometry)).size, 10);
  for (const effect of GRAPH_CANVAS3D_EFFECTS) {
    assert.equal(effect.hint.length > 10, true, effect.id);
    assert.equal(canvas3dEffectById(effect.id).id, effect.id);
  }
  assert.deepEqual(
    layoutsForPackage("echarts").map((item) => item.id),
    ["force", "circular", "radial", "hierarchy", "sphere"],
  );
  assert.deepEqual(
    layoutsForPackage("vis").map((item) => item.id),
    [
      "force-atlas2",
      "barnes-hut",
      "repulsion",
      "hierarchical-ud",
      "hierarchical-lr",
      "radial",
    ],
  );
  assert.equal(
    layoutsForPackage("g6").some((item) => item.id === "force-atlas2"),
    true,
  );
  assert.equal(
    layoutsForPackage("g6").some((item) => item.id === "antv-dagre"),
    true,
  );
  assert.equal(
    layoutsForPackage("g6").length >= 10,
    true,
  );
  const ngraph = layoutsForPackage("three").find(
    (item) => item.id === "ngraph",
  );
  assert.equal(Boolean(ngraph), true);
  assert.equal(ngraph.disabled, true);
  assert.equal(ngraph.reason.includes("CSP"), true);
  assert.equal(layoutForPackage("three", "ngraph").id, "force");
  assert.equal(
    layoutsForPackage("three").some((item) => item.id === "dag-radialout"),
    true,
  );
  assert.equal(
    layoutsForPackage("nvl").some((item) => item.id === "forceDirected"),
    true,
  );
  assert.equal(layoutForPackage("vis", "barnes-hut").label, "Barnes-Hut");
  assert.equal(layoutForPackage("g6", "unknown").id, "d3-force");
  const g6Buttons = renderGraphLayoutButtons("g6", "concentric");
  assert.equal(g6Buttons.includes('data-graph-view-mode="d3-force"'), true);
  assert.equal(g6Buttons.includes('data-graph-view-mode="grid"'), true);
  assert.equal(g6Buttons.includes('data-graph-view-mode="antv-dagre"'), true);
  assert.equal(
    g6Buttons.includes('data-graph-view-mode="concentric" aria-pressed="true"'),
    true,
  );
  const visResult = renderGraphExplorerResult(
    graphPayload,
    "barnes-hut",
    "vis",
  );
  assert.equal(visResult.includes("Vis") || visResult.includes("vis-network"), true);
  assert.equal(visResult.includes("Barnes-Hut"), true);
  assert.equal(visResult.includes("圖形種類（6）"), true);
  const threeResult = renderGraphExplorerResult(
    graphPayload,
    "force",
    "three",
  );
  assert.equal(threeResult.includes("3D 力導向 ngraph"), true);
  assert.equal(threeResult.includes("aria-disabled=\"true\""), true);
  assert.equal(threeResult.includes("圖形種類（7）"), true);
});

test("graph explorer renders external package hosts without inline graph markup", () => {
  for (const id of ["echarts", "vis", "g6", "three"]) {
    const html = renderGraphExplorerResult(graphPayload, "radial", id);
    assert.equal(
      html.includes(`data-graph-result-package="${id}"`),
      true,
      id,
    );
    assert.equal(
      html.includes(`data-graph-external-host="${id}"`),
      true,
      id,
    );
    assert.equal(html.includes("data-graph-node-key="), false, id);
    assert.equal(html.includes("graph-explorer-warnings"), true, id);
    assert.equal(html.includes("CITES 語意"), true, id);
  }
  const builtin = renderGraphExplorerResult(graphPayload, "force", "builtin");
  assert.equal(builtin.includes('data-graph-result-package="builtin"'), true);
  assert.equal(builtin.includes("data-graph-node-key="), true);
  assert.equal(builtin.includes("data-graph-view-mode="), true);
  const nvl = renderGraphExplorerResult(graphPayload, "radial", "nvl");
  assert.equal(nvl.includes("Neo4j NVL 未內嵌"), true);
  assert.equal(nvl.includes("Neo4j Aura"), true);
  assert.equal(nvl.includes("data-graph-external-host"), false);
});

test("canvas 3d effects compute deterministic finite layouts with a center node", () => {
  const centerKey = "Article:uid-171";
  const secondLayoutPayload = {
    ...graphPayload,
    nodes: [
      ...graphPayload.nodes,
      {
        key: "Article:uid-30",
        kind: "Article",
        id: "uid-30",
        label: "第 30 條",
        hop: 2,
        properties: { law_name: "證券交易法", article_no: "第 30 條" },
        stats: {},
      },
    ],
  };
  for (const effect of GRAPH_CANVAS3D_EFFECTS) {
    const layout = computeCanvas3DLayout(secondLayoutPayload, effect.id);
    const repeat = computeCanvas3DLayout(secondLayoutPayload, effect.id);
    assert.deepEqual(layout, repeat, effect.id);
    assert.equal(layout[centerKey].x, 0, effect.id);
    assert.equal(layout[centerKey].y, 0, effect.id);
    assert.equal(layout[centerKey].z, 0, effect.id);
    const points = secondLayoutPayload.nodes.map((node) => layout[node.key]);
    for (const point of points) {
      assert.equal(Number.isFinite(point.x), true, effect.id);
      assert.equal(Number.isFinite(point.y), true, effect.id);
      assert.equal(Number.isFinite(point.z), true, effect.id);
      assert.equal(Math.hypot(point.x, point.y, point.z) <= 1.000001, true, effect.id);
    }
    for (let i = 0; i < points.length; i += 1) {
      for (let j = i + 1; j < points.length; j += 1) {
        const distance = Math.hypot(
          points[i].x - points[j].x,
          points[i].y - points[j].y,
          points[i].z - points[j].z,
        );
        assert.equal(distance > 0.05, true, `${effect.id} distance ${i}-${j}`);
      }
    }
  }
});

test("canvas 3d package renders a canvas host and ten selectable 3d effects", () => {
  for (const effect of GRAPH_CANVAS3D_EFFECTS) {
    const html = renderGraphExplorerResult(
      graphPayload,
      effect.id,
      "canvas3d",
      "cyber-slate",
    );
    assert.equal(html.includes('data-graph-result-package="canvas3d"'), true, effect.id);
    assert.equal(html.includes(`data-graph-result-mode="${effect.id}"`), true, effect.id);
    assert.equal(html.includes(`data-graph-canvas3d-stage="${effect.id}"`), true, effect.id);
    assert.equal(html.includes("data-graph-canvas3d-canvas"), true, effect.id);
    assert.equal(html.includes(`data-graph-view-mode="${effect.id}"`), true, effect.id);
    assert.equal(html.includes("圖形種類（10）"), true, effect.id);
    assert.equal(html.includes(effect.label), true, effect.id);
    assert.equal(html.includes("data-graph-node-key="), false, effect.id);
    assert.equal(html.includes("data-graph-external-host"), false, effect.id);
  }
  const fallback = renderGraphExplorerResult(graphPayload, "unknown", "canvas3d");
  assert.equal(fallback.includes('data-graph-result-mode="deep-orbit-lights"'), true);
});

test("graph guide page owns the neo4j showcase and links to graph search", () => {
  const html = renderGraphGuidePage();
  assert.equal(html.includes("圖形關聯說明"), true);
  assert.equal(html.includes('data-neo4j-showcase'), true);
  assert.equal(html.includes("Native Graph Database"), true);
  assert.equal(html.includes('href="#/graph/explorer"'), true);
  assert.equal(html.includes("前往圖形關聯搜尋"), true);
});
