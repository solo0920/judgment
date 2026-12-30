import { api } from "../api.js";
import { emptyState, escapeHtml, formatNumber, icon, toast } from "../utils.js";
import {
  GRAPH_CANVAS3D_EFFECTS,
  canvas3dEffectById,
  mountCanvas3DGraph,
} from "./graph_canvas3d.js";
import { graphThemeColors, mountVendorGraph } from "./graph_vendors.js";

export {
  GRAPH_CANVAS3D_EFFECTS,
  canvas3dEffectById,
  computeCanvas3DLayout,
} from "./graph_canvas3d.js";

const GRAPH_WIDTH = 960;
const GRAPH_HEIGHT = 600;
const GRAPH_DEPTH = 2;

export const GRAPH_VIEW_MODES = [
  {
    id: "radial",
    label: "環形／輻射",
    hint: "中心固定正中央，第 1 層在內圈、第 2 層在外圈；最適合比較擴展層數。",
  },
  {
    id: "force",
    label: "力導向",
    hint: "彈簧物理模擬與曲線邊，中心向外自然展開，hover 時聚焦相鄰節點。",
  },
  {
    id: "hierarchy",
    label: "階層樹狀",
    hint: "依 Hop 由中心向下分層排列，適合上下游、層級與 Dagre 風格比較。",
  },
  {
    id: "sphere",
    label: "3D 球體",
    hint: "球面透視投影與前後景深，呈現立體知識網路感（3D 力導向風格）。",
  },
  {
    id: "table",
    label: "關聯清單",
    hint: "以表格列出節點與關係，便於快速讀取與無障礙檢視。",
  },
];

export const GRAPH_PALETTES = [
  {
    id: "cyber-slate",
    name: "1. 賽博深藍 (Cyber Slate)",
    shortName: "賽博深藍",
    bg: "#0F172A",
    text: "#F8FAFC",
    edge: "rgba(148, 163, 184, 0.35)",
    colors: ["#38BDF8", "#818CF8", "#34D399"],
  },
  {
    id: "midnight-neon",
    name: "2. 暗夜霓虹 (Midnight Neon)",
    shortName: "暗夜霓虹",
    bg: "#090D16",
    text: "#F8FAFC",
    edge: "rgba(244, 63, 94, 0.25)",
    colors: ["#F43F5E", "#F59E0B", "#06B6D4"],
  },
  {
    id: "obsidian-gold",
    name: "3. 黑金奢華 (Obsidian Gold)",
    shortName: "黑金奢華",
    bg: "#121212",
    text: "#F3F4F6",
    edge: "rgba(251, 191, 36, 0.28)",
    colors: ["#FBBF24", "#E5E7EB", "#60A5FA"],
  },
  {
    id: "deep-emerald",
    name: "4. 深邃森林 (Deep Emerald)",
    shortName: "深邃森林",
    bg: "#061A17",
    text: "#ECFDF5",
    edge: "rgba(45, 212, 191, 0.3)",
    colors: ["#10B981", "#2DD4BF", "#A7F3D0"],
  },
  {
    id: "nebula-violet",
    name: "5. 星雲紫羅蘭 (Nebula Violet)",
    shortName: "星雲紫羅蘭",
    bg: "#13091F",
    text: "#FAF5FF",
    edge: "rgba(192, 132, 252, 0.3)",
    colors: ["#E879F9", "#A855F7", "#38BDF8"],
  },
  {
    id: "clean-corporate",
    name: "6. 極簡商務白 (Clean Corporate)",
    shortName: "極簡商務白",
    bg: "#F8FAFC",
    text: "#1E293B",
    edge: "rgba(100, 116, 139, 0.3)",
    colors: ["#2563EB", "#0D9488", "#64748B"],
  },
  {
    id: "academic-paper",
    name: "7. 學術期刊風 (Academic Paper)",
    shortName: "學術期刊風",
    bg: "#FFFFFF",
    text: "#111827",
    edge: "rgba(75, 85, 99, 0.35)",
    colors: ["#DC2626", "#1D4ED8", "#047857"],
  },
  {
    id: "soft-morandi",
    name: "8. 柔和莫蘭迪 (Soft Morandi)",
    shortName: "柔和莫蘭迪",
    bg: "#F4F3EF",
    text: "#333333",
    edge: "rgba(125, 140, 163, 0.35)",
    colors: ["#D97757", "#5B8C85", "#7D8CA3"],
  },
  {
    id: "okabe-ito",
    name: "9. 高對比色盲友善 (Okabe-Ito Safe)",
    shortName: "Okabe-Ito",
    bg: "#FAFAFA",
    text: "#18181B",
    edge: "rgba(120, 120, 120, 0.35)",
    colors: ["#D55E00", "#0072B2", "#009E73"],
  },
  {
    id: "warm-latte",
    name: "10. 暖陽拿鐵 (Warm Latte)",
    shortName: "暖陽拿鐵",
    bg: "#FAF6F0",
    text: "#292524",
    edge: "rgba(180, 83, 9, 0.25)",
    colors: ["#B45309", "#0369A1", "#4D7C0F"],
  },
];

const GRAPH_DEPTH_OPTIONS = [1, 2, 3, 4];
const GRAPH_EXPLORER_HINT =
  "預設展開 2 層；為維持互動效能，每類節點會限制顯示數量並在圖下方標示代表性節點與總數。套件僅在選取時延遲載入本機靜態檔，維持 CSP 與離線可用。CITES 只代表判決引用條文，不代表違反、適用或判決結果。";
const DEFAULT_PALETTE_ID = GRAPH_PALETTES[0].id;

export function paletteById(paletteId) {
  return (
    GRAPH_PALETTES.find((palette) => palette.id === paletteId) ||
    GRAPH_PALETTES[0]
  );
}

function normalizeHexColor(value, fallback = "#38BDF8") {
  const text = String(value || "").trim();
  if (/^#[0-9a-f]{6}$/i.test(text)) return text.toUpperCase();
  if (/^#[0-9a-f]{3}$/i.test(text)) {
    return `#${text
      .slice(1)
      .split("")
      .map((char) => `${char}${char}`)
      .join("")}`.toUpperCase();
  }
  return fallback;
}

function hexToRgb(value) {
  const hex = normalizeHexColor(value).slice(1);
  return [
    parseInt(hex.slice(0, 2), 16),
    parseInt(hex.slice(2, 4), 16),
    parseInt(hex.slice(4, 6), 16),
  ];
}

function rgbToHex(r, g, b) {
  const clamp = (number) =>
    Math.max(0, Math.min(255, Math.round(number)))
      .toString(16)
      .padStart(2, "0")
      .toUpperCase();
  return `#${clamp(r)}${clamp(g)}${clamp(b)}`;
}

function mixHex(first, second, amount) {
  const [r1, g1, b1] = hexToRgb(first);
  const [r2, g2, b2] = hexToRgb(second);
  const ratio = Math.max(0, Math.min(1, Number(amount) || 0));
  return rgbToHex(
    r1 + (r2 - r1) * ratio,
    g1 + (g2 - g1) * ratio,
    b1 + (b2 - b1) * ratio,
  );
}

function rgbToHsl(r, g, b) {
  const red = r / 255;
  const green = g / 255;
  const blue = b / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const delta = max - min;
    s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min);
    if (max === red) h = (green - blue) / delta + (green < blue ? 6 : 0);
    else if (max === green) h = (blue - red) / delta + 2;
    else h = (red - green) / delta + 4;
    h /= 6;
  }
  return [h, s, l];
}

function hslToRgb(h, s, l) {
  if (s === 0) {
    const gray = l * 255;
    return [gray, gray, gray];
  }
  const hue2rgb = (p, q, t) => {
    let value = t;
    if (value < 0) value += 1;
    if (value > 1) value -= 1;
    if (value < 1 / 6) return p + (q - p) * 6 * value;
    if (value < 1 / 2) return q;
    if (value < 2 / 3) return p + (q - p) * (2 / 3 - value) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [
    hue2rgb(p, q, h + 1 / 3) * 255,
    hue2rgb(p, q, h) * 255,
    hue2rgb(p, q, h - 1 / 3) * 255,
  ];
}

function rotateHue(value, degrees) {
  const [r, g, b] = hexToRgb(value);
  const [h, s, l] = rgbToHsl(r, g, b);
  const [nr, ng, nb] = hslToRgb(
    (h + Number(degrees || 0) / 360 + 2) % 1,
    s,
    l,
  );
  return rgbToHex(nr, ng, nb);
}

function colorLuminance(value) {
  const [r, g, b] = hexToRgb(value).map((channel) => channel / 255);
  const linear = [r, g, b].map((channel) =>
    channel <= 0.03928
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4,
  );
  return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
}

function lawColorPair(baseColor) {
  const base = normalizeHexColor(baseColor, "#818CF8");
  const darken = colorLuminance(base) > 0.55 ? 0.34 : 0.2;
  return {
    base,
    law: mixHex(base, "#000000", darken),
    article: mixHex(base, "#FFFFFF", 0.46),
  };
}

function lawBaseColors(palette) {
  const primary = normalizeHexColor(palette.colors[1], "#818CF8");
  const secondary = normalizeHexColor(palette.colors[2], "#34D399");
  const accent = normalizeHexColor(palette.colors[0], "#38BDF8");
  return [
    primary,
    secondary,
    rotateHue(primary, 52),
    rotateHue(secondary, -56),
    rotateHue(accent, 112),
    rotateHue(primary, -64),
    rotateHue(secondary, 122),
    rotateHue(accent, -110),
  ];
}

export function lawSourceName(node) {
  if (!node || typeof node !== "object") return "";
  const props =
    node.properties && typeof node.properties === "object"
      ? node.properties
      : {};
  if (node.kind === "Law") {
    return String(
      props.law_name || node.label || node.title || props.law_key || node.id || "",
    );
  }
  if (node.kind === "Article") {
    return String(props.law_name || node.subtitle || props.law_key || "");
  }
  return "";
}

export function computeGraphColorMap(
  payload,
  palette = paletteById(DEFAULT_PALETTE_ID),
) {
  const activePalette = paletteById(palette.id);
  const bases = lawBaseColors(activePalette);
  const names = [];
  const seen = new Set();
  for (const node of payload?.nodes || []) {
    if (node?.kind !== "Law" && node?.kind !== "Article") continue;
    const name = lawSourceName(node);
    if (!name || seen.has(name)) continue;
    seen.add(name);
    names.push(name);
  }
  names.sort((a, b) => a.localeCompare(b, "zh-Hant"));
  const lawColors = new Map();
  names.forEach((name, index) => {
    lawColors.set(name, {
      ...lawColorPair(bases[index % bases.length]),
      index,
    });
  });
  const centerNode =
    (payload?.nodes || []).find((node) => node?.hop === 0) ||
    (payload?.nodes || [])[0] ||
    null;
  const centerLaw = lawSourceName(centerNode);
  const defaultLaw =
    lawColors.get(centerLaw) ||
    lawColors.get(names[0]) ||
    lawColorPair(bases[0]);
  return {
    courtColor: normalizeHexColor(activePalette.colors[0], "#38BDF8"),
    lawColors,
    defaultLaw,
    lawBases: bases,
  };
}

export function graphNodeColor(
  node,
  palette = paletteById(DEFAULT_PALETTE_ID),
  colorMap = null,
) {
  const map = colorMap || computeGraphColorMap(null, palette);
  if (node?.kind === "Judgment") return map.courtColor;
  const name = lawSourceName(node);
  const pair = map.lawColors.get(name) || map.defaultLaw;
  return node?.kind === "Law" ? pair.law : pair.article;
}

export function paletteStyle(palette, colorMap = null) {
  const pair = colorMap?.defaultLaw || lawColorPair(palette.colors[1]);
  const court = colorMap?.courtColor || normalizeHexColor(palette.colors[0]);
  return [
    `--graph-canvas-bg:${palette.bg}`,
    `--graph-canvas-text:${palette.text}`,
    `--graph-edge:${palette.edge}`,
    `--graph-center:${court}`,
    `--graph-hop1:${pair.law}`,
    `--graph-hop2:${pair.article}`,
    `--graph-court-color:${court}`,
    `--graph-law-dark:${pair.law}`,
    `--graph-law-light:${pair.article}`,
    `--graph-law:${pair.law}`,
    `--graph-article:${pair.article}`,
    `--graph-judgment:${court}`,
  ].join(";");
}

export function renderGraphPaletteButtons(activeId = DEFAULT_PALETTE_ID, { compact = false } = {}) {
  const active = paletteById(activeId).id;
  return GRAPH_PALETTES.map((palette) => {
    const isActive = palette.id === active;
    const pair = lawColorPair(palette.colors[1]);
    const court = normalizeHexColor(palette.colors[0]);
    const swatches = [court, pair.law, pair.article]
      .map(
        (color) =>
          `<span class="graph-palette-dot" style="background:${escapeHtml(color)}"></span>`,
      )
      .join("");
    return `<button class="graph-palette-btn${compact ? " graph-palette-btn--compact" : ""}${isActive ? " is-active" : ""}" type="button" data-graph-palette="${escapeHtml(palette.id)}" aria-pressed="${isActive ? "true" : "false"}" title="${escapeHtml(palette.name)}｜法院 ${escapeHtml(court)}・法規名稱(深) ${escapeHtml(pair.law)}・條號(淺) ${escapeHtml(pair.article)}・連線 ${escapeHtml(palette.edge)}">
      <span class="graph-palette-swatch" style="background:${escapeHtml(palette.bg)}">${swatches}</span>
      <span class="graph-palette-name">${escapeHtml(palette.shortName)}</span>
    </button>`;
  }).join("");
}

export function renderGraphDepthButtons(activeDepth = GRAPH_DEPTH, { compact = false } = {}) {
  const active = GRAPH_DEPTH_OPTIONS.includes(Number(activeDepth))
    ? Number(activeDepth)
    : GRAPH_DEPTH;
  return GRAPH_DEPTH_OPTIONS.map(
    (depth) =>
      `<button class="graph-mode-btn${compact ? " graph-mode-btn--compact" : ""} graph-depth-btn${depth === active ? " is-active" : ""}" type="button" data-graph-depth="${depth}" aria-pressed="${depth === active ? "true" : "false"}" title="展開 ${depth} 層關聯">${depth} 層</button>`,
  ).join("");
}

export const GRAPH_RENDER_PACKAGES = [
  {
    id: "builtin",
    label: "內建 SVG",
    name: "Judgment 原生 SVG",
    available: true,
    hint: "無外部套件；可切換下方排版模式（環形／輻射、力導向、階層樹狀、3D 球體、關聯清單）。",
  },
  {
    id: "canvas3d",
    label: "Canvas 3D",
    name: "Judgment Canvas 3D（純 Canvas，10 種特效）",
    available: true,
    hint: "純 Canvas 3D 光暈引擎：深藍漸層、發光球體、沿引用線流動的光點；支援拖曳旋轉、滾輪／雙指縮放與點選聚焦，提供 10 種可切換的 3D 特效。",
  },
  {
    id: "echarts",
    label: "Apache ECharts",
    name: "Apache ECharts 6.1.0",
    available: true,
    hint: "Graph series 力導向圖、曲線邊與 hover 聚焦相鄰節點（ECharts 風格）。",
  },
  {
    id: "vis",
    label: "PyVis (vis-network)",
    name: "PyVis / vis-network 10.3.18",
    available: true,
    hint: "PyVis 底層使用 vis-network；本頁直接載入 vis-network 瀏覽器引擎重現物理網路圖與 hover 聚焦。",
  },
  {
    id: "g6",
    label: "AntV G6",
    name: "AntV G6 5.1.1",
    available: true,
    hint: "企業級圖形引擎：力導向排版、節點狀態與 hover tooltip，支援拖曳與縮放。",
  },
  {
    id: "three",
    label: "3d-force-graph",
    name: "3d-force-graph 1.82.0（Three.js）",
    available: true,
    hint: "WebGL 立體力導向圖：可旋轉、縮放、hover tooltip 與點擊節點重新置中。",
  },
  {
    id: "nvl",
    label: "Neo4j NVL",
    name: "Neo4j NVL 2.2.0",
    available: false,
    reason:
      "Neo4j NVL 授權僅限 Neo4j Aura 或商用 Neo4j；本機 Community demo 不內嵌，請改用其他套件。",
    hint: "授權僅限 Neo4j Aura／商用 Neo4j，Community demo 未內嵌。",
  },
];

export const GRAPH_PACKAGE_LAYOUTS = {
  builtin: GRAPH_VIEW_MODES,
  canvas3d: GRAPH_CANVAS3D_EFFECTS.map((effect) => ({
    id: effect.id,
    label: effect.label,
    hint: effect.hint,
  })),
  echarts: [
    {
      id: "force",
      label: "力導向",
      hint: "ECharts graph 原生 layout: force（力導向模擬）",
    },
    {
      id: "circular",
      label: "環形",
      hint: "ECharts graph 原生 layout: circular（環形排列）",
    },
    {
      id: "radial",
      label: "同心分層",
      hint: "ECharts graph layout: none + 環形輻射自訂座標",
    },
    {
      id: "hierarchy",
      label: "階層樹狀",
      hint: "ECharts graph layout: none + 階層樹狀自訂座標",
    },
    {
      id: "sphere",
      label: "3D 球體投影",
      hint: "ECharts graph layout: none + 3D 球面透視座標",
    },
  ],
  vis: [
    {
      id: "force-atlas2",
      label: "ForceAtlas2",
      hint: "vis-network physics solver: forceAtlas2Based",
    },
    {
      id: "barnes-hut",
      label: "Barnes-Hut",
      hint: "vis-network physics solver: barnesHut",
    },
    {
      id: "repulsion",
      label: "Repulsion",
      hint: "vis-network physics solver: repulsion",
    },
    {
      id: "hierarchical-ud",
      label: "階層（上→下）",
      hint: "vis-network hierarchical layout: direction UD",
    },
    {
      id: "hierarchical-lr",
      label: "階層（左→右）",
      hint: "vis-network hierarchical layout: direction LR",
    },
    {
      id: "radial",
      label: "環形／輻射",
      hint: "vis-network 固定座標：環形／輻射分層",
    },
  ],
  g6: [
    {
      id: "d3-force",
      label: "D3 Force",
      hint: "G6 原生 layout: d3-force",
    },
    {
      id: "force",
      label: "Force",
      hint: "G6 原生 layout: force",
    },
    {
      id: "force-atlas2",
      label: "Force Atlas 2",
      hint: "G6 原生 layout: force-atlas2",
    },
    {
      id: "fruchterman",
      label: "Fruchterman",
      hint: "G6 原生 layout: fruchterman",
    },
    {
      id: "mds",
      label: "MDS",
      hint: "G6 原生 layout: mds",
    },
    {
      id: "circular",
      label: "Circular",
      hint: "G6 原生 layout: circular",
    },
    {
      id: "concentric",
      label: "Concentric",
      hint: "G6 原生 layout: concentric",
    },
    {
      id: "grid",
      label: "Grid",
      hint: "G6 原生 layout: grid",
    },
    {
      id: "radial",
      label: "Radial（固定座標）",
      hint: "G6 固定座標：環形／輻射分層",
    },
    {
      id: "dagre",
      label: "Dagre",
      hint: "G6 原生 layout: dagre",
    },
    {
      id: "antv-dagre",
      label: "AntV Dagre",
      hint: "G6 原生 layout: antv-dagre",
    },
  ],
  three: [
    {
      id: "force",
      label: "3D 力導向 d3",
      hint: "3d-force-graph forceEngine: d3-force-3d",
    },
    {
      id: "ngraph",
      label: "3D 力導向 ngraph",
      hint: "3d-force-graph forceEngine: ngraph（需 unsafe-eval，受 CSP 限制未啟用）",
      disabled: true,
      reason:
        "3d-force-graph 的 ngraph 引擎使用 new Function，受專案 CSP script-src 'self' 限制，因此本頁未啟用；請改用 d3 引擎。",
    },
    {
      id: "dag-td",
      label: "DAG 上→下",
      hint: "3d-force-graph dagMode: td",
    },
    {
      id: "dag-radialout",
      label: "DAG 放射向外",
      hint: "3d-force-graph dagMode: radialout",
    },
    {
      id: "radial",
      label: "3D 環形投影",
      hint: "固定座標：3D 環形／輻射平面投影",
    },
    {
      id: "hierarchy",
      label: "3D 階層投影",
      hint: "固定座標：3D 階層樹狀平面投影",
    },
    {
      id: "sphere",
      label: "3D 球體",
      hint: "固定座標：球面透視立體投影",
    },
  ],
  nvl: [
    { id: "forceDirected", label: "Force Directed", hint: "NVL layout: forceDirected" },
    { id: "d3Force", label: "D3 Force", hint: "NVL layout: d3Force" },
    { id: "hierarchical", label: "Hierarchical", hint: "NVL layout: hierarchical" },
    { id: "circular", label: "Circular", hint: "NVL layout: circular" },
    { id: "grid", label: "Grid", hint: "NVL layout: grid" },
    { id: "free", label: "Free（固定座標）", hint: "NVL layout: free" },
  ],
};

export function layoutsForPackage(packageId) {
  const id = packageById(packageId).id;
  return GRAPH_PACKAGE_LAYOUTS[id] || GRAPH_PACKAGE_LAYOUTS.builtin;
}

export function layoutForPackage(packageId, layoutId) {
  const layouts = layoutsForPackage(packageId);
  return (
    layouts.find((item) => item.id === layoutId && !item.disabled) ||
    layouts.find((item) => !item.disabled) ||
    layouts[0]
  );
}

function packageById(packageId) {
  return (
    GRAPH_RENDER_PACKAGES.find((item) => item.id === packageId) ||
    GRAPH_RENDER_PACKAGES[0]
  );
}

export function renderGraphLayoutButtons(
  packageId = "builtin",
  activeLayoutId = "",
  { compact = false } = {},
) {
  const active = layoutForPackage(packageId, activeLayoutId).id;
  return layoutsForPackage(packageId)
    .map((item) => {
      const disabled = Boolean(item.disabled);
      const isActive = item.id === active && !disabled;
      return `<button class="graph-mode-btn${compact ? " graph-mode-btn--compact" : ""}${isActive ? " is-active" : ""}${disabled ? " is-disabled" : ""}" type="button" data-graph-view-mode="${escapeHtml(item.id)}" aria-pressed="${isActive ? "true" : "false"}"${disabled ? ' aria-disabled="true"' : ""} title="${escapeHtml(disabled ? item.reason || item.hint : item.hint)}">${escapeHtml(item.label)}</button>`;
    })
    .join("");
}

function renderGraphLayoutControls(packageId, activeLayoutId) {
  const active = layoutForPackage(packageId, activeLayoutId);
  return `<span class="graph-view-modes-label">圖形種類</span>
    ${renderGraphLayoutButtons(packageId, active.id)}`;
}

export function renderGraphPackageButtons(activeId = "builtin", { compact = false } = {}) {
  const active = packageById(activeId).id;
  return GRAPH_RENDER_PACKAGES.map((item) => {
    const isActive = item.id === active;
    const disabled = !item.available;
    const layoutNames = layoutsForPackage(item.id)
      .map((layout) => (layout.disabled ? `${layout.label}（未啟用）` : layout.label))
      .join("、");
    const title = `${disabled ? item.reason : item.hint}｜支援圖形：${layoutNames}`;
    return `<button class="graph-mode-btn${compact ? " graph-mode-btn--compact" : ""}${isActive ? " is-active" : ""}${disabled ? " is-disabled" : ""}" type="button" data-graph-package="${escapeHtml(item.id)}" aria-pressed="${isActive ? "true" : "false"}"${disabled ? ' aria-disabled="true"' : ""} title="${escapeHtml(title)}">${escapeHtml(item.label)}</button>`;
  }).join("");
}

export const NEO4J_FEATURES = [
  {
    id: "property-graph",
    tag: "PROPERTY GRAPH",
    title: "標籤屬性圖模型 Property Graph",
    description:
      "以 Node、Relationship、Label、Property 表達資料；節點與連線都能帶鍵值屬性，結構比固定資料表更有彈性。",
    demo: "本 demo：Law／Article／Judgment 三種節點，搭配 PART_OF／CITES 關係與各自屬性。",
  },
  {
    id: "index-free-adjacency",
    tag: "INDEX-FREE ADJACENCY",
    title: "免索引鄰接與多跳查詢",
    description:
      "關係在寫入時以物理指標串接，多層遍歷或最短路徑不必像多表 JOIN 隨深度爆炸；在複雜關聯場景常與 RDBMS 做效能對比。",
    demo: "本 demo：以 2 層展開條文、判決與共引條文，點選任一節點立即重新置中。",
  },
  {
    id: "cypher",
    tag: "CYPHER",
    title: "Cypher 查詢語言",
    description:
      "用節點與箭頭描述路徑，比巢狀或遞迴 JOIN 更容易讀寫；語法與圖查詢生態也持續朝 GQL 標準靠攏。",
    demo: "本 demo：MATCH (j:Judgment)-[:CITES]->(a:Article)-[:PART_OF]->(l:Law) 即為一條可讀路徑。",
  },
  {
    id: "acid",
    tag: "ACID & CLUSTER",
    title: "ACID 交易與企業級架構",
    description:
      "支援 ACID 一致性；單機適合開發測試，企業部署常見核心讀寫節點搭配唯讀複本叢集，提升可用性與讀取擴充。",
    demo: "本 demo：Neo4j Community 5.26 容器唯讀查詢 demo_securities_v1，PostgreSQL 仍是唯一權威來源。",
  },
  {
    id: "vector-graph",
    tag: "VECTOR + GRAPH",
    title: "向量與圖混合查詢",
    description:
      "Neo4j 5.x 起可結合向量索引與圖遍歷，在單一查詢裡同時做語意相似度與關係篩選，對 RAG 與知識圖譜特別實用。",
    demo: "本 demo 邊界：向量檢索由 Qdrant 負責，Neo4j 專注引用圖譜；後續可延伸混合檢索查詢。",
  },
];

export const NEO4J_USE_CASES = [
  {
    id: "aml",
    title: "金融風控與反洗錢",
    description:
      "追蹤帳戶、裝置、交易鏈與股權／親屬關聯，從多層關係網路中辨識異常模式。",
    demo: "本 demo 類比：沿判決—條文引用鏈追查關聯條文與引用判決。",
  },
  {
    id: "recommendation",
    title: "推薦系統",
    description:
      "以協同過濾或商品屬性與關係進行混合推薦，讓推薦理由可沿關聯路徑解釋。",
    demo: "本 demo 類比：以共同引用判決數找出共引條文，作為相似關聯訊號。",
  },
  {
    id: "knowledge-graph",
    title: "知識圖譜與企業搜尋",
    description:
      "串接分散的實體、文件與研究脈絡，提供結構化查詢，也能作為 LLM 檢索的關聯層。",
    demo: "本 demo：法規、條文、判決三類實體可從模糊搜尋一路追溯到引用關係。",
  },
];

const KIND_LABELS = {
  Law: "法規",
  Article: "條文",
  Judgment: "判決",
};

const KIND_GLYPHS = {
  Law: "法",
  Article: "條",
  Judgment: "判",
};

function kindClass(kind) {
  const key = String(kind || "").toLowerCase();
  if (key === "law") return "law";
  if (key === "judgment") return "judgment";
  return "article";
}

function kindLabel(kind) {
  return KIND_LABELS[kind] || String(kind || "節點");
}

function truncateText(value, maxLength) {
  const chars = [...String(value ?? "")];
  if (chars.length <= maxLength) return chars.join("");
  return `${chars.slice(0, Math.max(1, maxLength - 1)).join("")}…`;
}

function formatShortDate(value) {
  const text = String(value || "").trim();
  if (/^\d{8}$/.test(text)) {
    return `${text.slice(0, 4)}-${text.slice(4, 6)}-${text.slice(6, 8)}`;
  }
  return text;
}

function nodeDisplayLabel(node) {
  const label = String(node?.label || node?.title || node?.id || "節點");
  if (node?.kind === "Judgment") return truncateText(label, 10);
  if (node?.kind === "Law") return truncateText(label, 13);
  return truncateText(label, 12);
}

function nodeDisplaySubtitle(node) {
  if (node?.kind === "Judgment") return formatShortDate(node.subtitle || node?.properties?.jdate || "");
  if (node?.kind === "Article") {
    return truncateText(node.subtitle || node?.properties?.law_name || "", 12);
  }
  if (node?.kind === "Law") {
    const source = String(node?.properties?.source_type || node?.subtitle || "").trim();
    if (!source) return "";
    return source === "law" ? "法律" : source === "order" ? "命令" : source;
  }
  return "";
}

export function nodeTooltip(node, depth = GRAPH_DEPTH) {
  if (!node || typeof node !== "object") return "";
  const kind = node.kind || "Article";
  const props = node.properties && typeof node.properties === "object" ? node.properties : {};
  const stats = node.stats && typeof node.stats === "object" ? node.stats : {};
  const lines = [];
  if (kind === "Law") {
    lines.push(`法規 · ${node.title || node.label || props.law_name || "—"}`);
    lines.push(`法規 key：${props.law_key || "—"}`);
    lines.push(`來源類型：${props.source_type || "—"}`);
    if (props.law_level) lines.push(`法規位階：${props.law_level}`);
  } else if (kind === "Judgment") {
    lines.push(`判決 · ${props.jid || node.id || node.title || "—"}`);
    lines.push(`法院：${props.court_normalized || node.label || "—"}`);
    lines.push(`日期：${formatShortDate(props.jdate || node.subtitle || "") || "—"}`);
    if (stats.shared_article_count !== undefined) {
      lines.push(`與中心判決共同引用 ${formatNumber(stats.shared_article_count)} 條條文`);
    }
    if (props.parser_version) lines.push(`parser：${props.parser_version}`);
    lines.push("CITES 只代表判決引用條文，不代表違反、適用或判決結果。");
  } else {
    lines.push(`條文 · ${node.title || `${props.law_name || ""} ${node.label || ""}`.trim() || "—"}`);
    lines.push(`法規：${props.law_name || node.subtitle || "—"}`);
    lines.push(`條號：${props.article_no || props.article_match_key || node.label || "—"}`);
    if (props.source_type) lines.push(`來源類型：${props.source_type}`);
    if (stats.citing_judgments_total !== undefined) {
      lines.push(`引用判決總數：${formatNumber(stats.citing_judgments_total)} 筆`);
    }
    if (stats.co_judgment_count !== undefined) {
      lines.push(`共同引用中心條文：${formatNumber(stats.co_judgment_count)} 筆判決`);
    }
    if (stats.cited_judgment_count !== undefined) {
      lines.push(`被引用判決數：${formatNumber(stats.cited_judgment_count)} 筆`);
    }
    lines.push("CITES 只代表判決引用條文，不代表違反、適用或判決結果。");
  }
  if (Number.isFinite(Number(node.hop))) {
    lines.push(`距中心 ${Number(node.hop)} 層 · 圖中關聯 ${formatNumber(node.degree || 0)} 條`);
  }
  lines.push(`點擊：以此節點為中心展開 ${depth} 層`);
  return lines.join("\n");
}

export function renderGraphGuidePage() {
  return `<section class="page graph-page graph-guide-page">
    <div class="page-header graph-page-header">
      <div>
        <div class="eyebrow">KNOWLEDGE GRAPH · GRAPH GUIDE</div>
        <h1 class="page-title">圖形關聯說明</h1>
        <p class="page-subtitle">Neo4j 原生圖形資料庫的核心特色、圖譜模型與常見應用場景，以及本 demo 的對應示範。</p>
      </div>
    </div>
    ${renderNeo4jShowcase()}
    <div class="graph-guide-actions">
      <a class="btn btn-primary" href="#/graph/explorer">${icon("search", 14)}<span>前往圖形關聯搜尋</span></a>
    </div>
  </section>`;
}

export async function renderGraphGuide(root) {
  if (!root) return () => {};
  root.innerHTML = renderGraphGuidePage();
  return () => {};
}

export function renderNeo4jShowcase() {
  const features = NEO4J_FEATURES.map(
    (item) => `<article class="neo4j-feature-card">
      <div class="neo4j-feature-tag">${escapeHtml(item.tag)}</div>
      <h3 class="neo4j-feature-title">${escapeHtml(item.title)}</h3>
      <p class="neo4j-feature-desc">${escapeHtml(item.description)}</p>
      <p class="neo4j-feature-demo">${escapeHtml(item.demo)}</p>
    </article>`,
  ).join("");
  const useCases = NEO4J_USE_CASES.map(
    (item) => `<article class="neo4j-usecase-card">
      <h4 class="neo4j-usecase-title">${escapeHtml(item.title)}</h4>
      <p class="neo4j-usecase-desc">${escapeHtml(item.description)}</p>
      <p class="neo4j-usecase-demo">${escapeHtml(item.demo)}</p>
    </article>`,
  ).join("");
  return `<section class="report-card neo4j-showcase" data-neo4j-showcase aria-labelledby="neo4j-showcase-title">
    <div class="neo4j-showcase-head">
      <div class="neo4j-showcase-copy">
        <div class="report-kicker">NEO4J · NATIVE GRAPH DATABASE</div>
        <h2 class="neo4j-showcase-title" id="neo4j-showcase-title">把「關係」當作儲存與查詢的一等公民</h2>
        <p class="neo4j-showcase-lede">Neo4j 是原生圖形資料庫（Native Graph Database），以節點與關係直接表達多層關聯、路徑探索與知識圖譜；處理複雜關聯時，不必像傳統關聯式資料庫依賴大量 JOIN。以下整理它的核心特色、常見應用場景，以及本 demo 的對應示範。</p>
      </div>
      <div class="neo4j-model-card" aria-label="本 demo 圖譜模型">
        <div class="neo4j-model-label">本 demo 圖譜模型</div>
        <div class="neo4j-model-row">
          <span class="neo4j-model-node neo4j-model-node--law">Law</span>
          <span class="neo4j-model-arrow">← PART_OF —</span>
          <span class="neo4j-model-node neo4j-model-node--article">Article</span>
        </div>
        <div class="neo4j-model-row">
          <span class="neo4j-model-node neo4j-model-node--judgment">Judgment</span>
          <span class="neo4j-model-arrow">— CITES →</span>
          <span class="neo4j-model-node neo4j-model-node--article">Article</span>
        </div>
        <p class="neo4j-model-note">節點與關係皆可帶屬性；CITES 僅表示引用，不代表違反或判決結果。</p>
      </div>
    </div>
    <div class="neo4j-feature-grid">${features}</div>
    <div class="neo4j-cypher-strip">
      <span class="neo4j-cypher-label">Cypher 路徑範例</span>
      <code>MATCH (j:Judgment)-[:CITES]-&gt;(a:Article)-[:PART_OF]-&gt;(l:Law) RETURN l.law_name, a.article_no, count(j) ORDER BY count(j) DESC</code>
    </div>
    <div class="neo4j-usecase-block">
      <div class="neo4j-usecase-head">
        <h3 class="neo4j-usecase-heading">常見應用場景</h3>
        <span class="neo4j-usecase-caption">對照本 demo 的引用圖譜示範</span>
      </div>
      <div class="neo4j-usecase-grid">${useCases}</div>
    </div>
  </section>`;
}

export function renderGraphNodeSuggestions(items, activeIndex = -1) {
  if (!Array.isArray(items) || !items.length) return "";
  return items
    .map((item, index) => {
      const active = index === activeIndex;
      const kind = String(item.kind || "Article");
      const title = String(item.title || item.label || "");
      const subtitle = String(item.subtitle || item.properties?.article_no || "");
      return `<button class="graph-suggestion graph-suggestion--${kindClass(kind)}${active ? " is-active" : ""}" type="button" role="option" aria-selected="${active ? "true" : "false"}" data-graph-node-suggestion-index="${index}">
        <span class="graph-suggestion-kind">${escapeHtml(kindLabel(kind))}</span>
        <span class="graph-suggestion-law">${escapeHtml(title)}</span>
        <span class="graph-suggestion-article">${escapeHtml(subtitle)}</span>
      </button>`;
    })
    .join("");
}

function nodeRadius(node, isCenter = false) {
  const base = node?.kind === "Law" ? 24 : node?.kind === "Judgment" ? 18 : 21;
  return base + (isCenter ? 5 : 0);
}

function desiredNeighborAngle(node, edges, positions, center) {
  const neighbors = [];
  for (const edge of edges) {
    if (edge.source === node.key) neighbors.push(edge.target);
    else if (edge.target === node.key) neighbors.push(edge.source);
  }
  let sin = 0;
  let cos = 0;
  let count = 0;
  for (const key of neighbors) {
    const pos = positions[key];
    if (!pos) continue;
    const angle = Math.atan2(pos.y - center.y, pos.x - center.x);
    sin += Math.sin(angle);
    cos += Math.cos(angle);
    count += 1;
  }
  if (!count) return null;
  return Math.atan2(sin / count, cos / count);
}

function spreadAngles(desiredAngles) {
  const count = desiredAngles.length;
  if (!count) return [];
  if (count === 1) return [Number.isFinite(desiredAngles[0]) ? desiredAngles[0] : -Math.PI / 2];
  const slot = (Math.PI * 2) / count;
  let sin = 0;
  let cos = 0;
  let used = 0;
  desiredAngles.forEach((angle, index) => {
    if (!Number.isFinite(angle)) return;
    const delta = angle - index * slot;
    sin += Math.sin(delta);
    cos += Math.cos(delta);
    used += 1;
  });
  const base = used ? Math.atan2(sin / used, cos / used) : -Math.PI / 2;
  return desiredAngles.map((_, index) => base + index * slot);
}

export function computeRadialLayout(
  payload,
  width = GRAPH_WIDTH,
  height = GRAPH_HEIGHT,
) {
  const nodes = Array.isArray(payload?.nodes) ? payload.nodes : [];
  const edges = Array.isArray(payload?.edges) ? payload.edges : [];
  const cx = width / 2;
  const cy = height / 2;
  const positions = {};
  const center = nodes.find((node) => node.hop === 0) || nodes[0] || null;
  if (!center) return { width, height, positions, order: [] };
  positions[center.key] = {
    x: cx,
    y: cy,
    r: nodeRadius(center, true),
    hop: 0,
    depth: 0,
    z: 1,
  };

  const layers = new Map();
  let maxLayer = 1;
  for (const node of nodes) {
    if (node.key === center.key) continue;
    const hop = Math.max(1, Math.min(4, Number(node.hop) || 1));
    maxLayer = Math.max(maxLayer, hop);
    if (!layers.has(hop)) layers.set(hop, []);
    layers.get(hop).push(node);
  }

  const radiiX =
    maxLayer >= 4
      ? { 1: width * 0.13, 2: width * 0.25, 3: width * 0.36, 4: width * 0.45 }
      : { 1: width * 0.26, 2: width * 0.39, 3: width * 0.46, 4: width * 0.48 };
  const radiiY =
    maxLayer >= 4
      ? { 1: height * 0.16, 2: height * 0.26, 3: height * 0.34, 4: height * 0.42 }
      : { 1: height * 0.28, 2: height * 0.37, 3: height * 0.43, 4: height * 0.45 };
  const order = [];
  const denseOrder = { 4: [], 3: [], 2: [], 1: [] };

  for (const layer of [1, 2, 3, 4]) {
    const items = layers.get(layer) || [];
    if (!items.length) continue;
    let ordered = items.slice();
    let angles = [];
    if (layer === 1) {
      const kindOrder = { Law: 0, Article: 1, Judgment: 2 };
      ordered.sort((a, b) => {
        const diff = (kindOrder[a.kind] ?? 9) - (kindOrder[b.kind] ?? 9);
        if (diff !== 0) return diff;
        return String(a.key).localeCompare(String(b.key));
      });
      angles = ordered.map((_, index) => -Math.PI / 2 + (index / ordered.length) * Math.PI * 2);
    } else {
      const withAngles = items
        .map((node) => ({
          node,
          angle: desiredNeighborAngle(node, edges, positions, { x: cx, y: cy }),
        }))
        .sort((a, b) => {
          if (Number.isFinite(a.angle) && Number.isFinite(b.angle)) {
            return a.angle - b.angle;
          }
          if (Number.isFinite(a.angle)) return -1;
          if (Number.isFinite(b.angle)) return 1;
          return String(a.node.key).localeCompare(String(b.node.key));
        });
      ordered = withAngles.map((item) => item.node);
      angles = spreadAngles(withAngles.map((item) => item.angle));
    }
    const rx = radiiX[layer];
    const ry = radiiY[layer];
    ordered.forEach((node, index) => {
      const angle = angles[index] ?? -Math.PI / 2;
      positions[node.key] = {
        x: cx + Math.cos(angle) * rx,
        y: cy + Math.sin(angle) * ry,
        r: nodeRadius(node, false),
        hop: layer,
        depth: layer,
        z: 1,
      };
      denseOrder[layer].push(node.key);
    });
  }
  order.push(
    ...(denseOrder[4] || []),
    ...(denseOrder[3] || []),
    ...(denseOrder[2] || []),
    ...(denseOrder[1] || []),
    center.key,
  );
  return { width, height, positions, order };
}

export function computeForceLayout(
  payload,
  width = GRAPH_WIDTH,
  height = GRAPH_HEIGHT,
) {
  const radial = computeRadialLayout(payload, width, height);
  const nodes = Array.isArray(payload?.nodes) ? payload.nodes : [];
  const edges = Array.isArray(payload?.edges) ? payload.edges : [];
  const keys = nodes.map((node) => node.key);
  if (!keys.length) return radial;
  const cx = width / 2;
  const cy = height / 2;
  const centerKey = (nodes.find((node) => node.hop === 0) || nodes[0]).key;
  const points = {};
  for (const node of nodes) {
    const seed = radial.positions[node.key] || { x: cx, y: cy, r: nodeRadius(node) };
    points[node.key] = {
      x: seed.x,
      y: seed.y,
      r: seed.r,
    };
  }
  points[centerKey].x = cx;
  points[centerKey].y = cy;
  const edgePairs = edges
    .map((edge) => [edge.source, edge.target])
    .filter(([source, target]) => points[source] && points[target]);
  const area = width * height;
  const k = Math.sqrt(area / Math.max(1, keys.length)) * 0.64;
  const rest = k * 0.92;
  const iterations = 170;
  let temperature = width / 7;
  const paddingX = 90;
  const paddingY = 78;

  for (let iteration = 0; iteration < iterations; iteration += 1) {
    const disp = {};
    for (const key of keys) disp[key] = { x: 0, y: 0 };
    for (let i = 0; i < keys.length; i += 1) {
      for (let j = i + 1; j < keys.length; j += 1) {
        const a = points[keys[i]];
        const b = points[keys[j]];
        let dx = a.x - b.x;
        let dy = a.y - b.y;
        let dist = Math.hypot(dx, dy);
        if (dist < 0.5) {
          dx = i % 2 === 0 ? 1 : -1;
          dy = j % 2 === 0 ? 1 : -1;
          dist = Math.hypot(dx, dy);
        }
        const force = (k * k * 0.52) / dist;
        const fx = (dx / dist) * force;
        const fy = (dy / dist) * force;
        disp[keys[i]].x += fx;
        disp[keys[i]].y += fy;
        disp[keys[j]].x -= fx;
        disp[keys[j]].y -= fy;
      }
    }
    for (const [source, target] of edgePairs) {
      const a = points[source];
      const b = points[target];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.max(0.5, Math.hypot(dx, dy));
      const force = (dist - rest) * 0.06;
      const fx = (dx / dist) * force;
      const fy = (dy / dist) * force;
      disp[source].x += fx;
      disp[source].y += fy;
      disp[target].x -= fx;
      disp[target].y -= fy;
    }
    for (const key of keys) {
      const point = points[key];
      const dx = cx - point.x;
      const dy = cy - point.y;
      const dist = Math.max(0.5, Math.hypot(dx, dy));
      const gravity = key === centerKey ? 0 : 0.02;
      disp[key].x += (dx / dist) * dist * gravity;
      disp[key].y += (dy / dist) * dist * gravity;
    }
    for (const key of keys) {
      if (key === centerKey) continue;
      const point = points[key];
      const delta = disp[key];
      const length = Math.hypot(delta.x, delta.y);
      if (!Number.isFinite(length) || length < 0.0001) continue;
      const step = Math.min(length, temperature);
      point.x += (delta.x / length) * step;
      point.y += (delta.y / length) * step;
      point.x = Math.max(paddingX, Math.min(width - paddingX, point.x));
      point.y = Math.max(paddingY, Math.min(height - paddingY, point.y));
    }
    temperature *= 0.965;
  }

  const positions = {};
  for (const node of nodes) {
    const point = points[node.key];
    positions[node.key] = {
      x: point.x,
      y: point.y,
      r: point.r,
      hop: Number(node.hop) || 0,
      depth: Number(node.hop) || 0,
      z: 1,
    };
  }
  const order = keys
    .slice()
    .sort((a, b) => {
      const aCenter = a === centerKey ? 1 : 0;
      const bCenter = b === centerKey ? 1 : 0;
      return aCenter - bCenter;
    });
  return { width, height, positions, order };
}

function rotatePoint(x, y, z, rotateX, rotateY) {
  const cosY = Math.cos(rotateY);
  const sinY = Math.sin(rotateY);
  const x1 = x * cosY + z * sinY;
  const z1 = -x * sinY + z * cosY;
  const cosX = Math.cos(rotateX);
  const sinX = Math.sin(rotateX);
  const y2 = y * cosX - z1 * sinX;
  const z2 = y * sinX + z1 * cosX;
  return { x: x1, y: y2, z: z2 };
}

export function computeSphereLayout(
  payload,
  width = GRAPH_WIDTH,
  height = GRAPH_HEIGHT,
) {
  const nodes = Array.isArray(payload?.nodes) ? payload.nodes : [];
  const cx = width / 2;
  const cy = height / 2;
  if (!nodes.length) return { width, height, positions: {}, order: [] };
  const center = nodes.find((node) => node.hop === 0) || nodes[0];
  const others = nodes.filter((node) => node.key !== center.key);
  const radius = Math.min(width, height) * 0.41;
  const camera = radius * 4.2;
  const positions = {};
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  const raw = new Map();
  raw.set(center.key, { x: 0, y: 0, z: 1 });
  others.forEach((node, index) => {
    const t = (index + 1) / (others.length + 1);
    const y = 1 - 2 * t;
    const ring = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * (index + 1);
    const rotated = rotatePoint(
      Math.cos(theta) * ring,
      y,
      Math.sin(theta) * ring,
      0.28,
      0.45,
    );
    raw.set(node.key, rotated);
  });

  for (const node of nodes) {
    const point = raw.get(node.key) || { x: 0, y: 0, z: 1 };
    const scale = camera / (camera - point.z * radius * 0.75);
    const isCenter = node.key === center.key;
    positions[node.key] = {
      x: cx + point.x * radius * scale,
      y: cy + point.y * radius * scale,
      r: nodeRadius(node, isCenter) * scale * 0.94,
      hop: Number(node.hop) || 0,
      depth: Number(node.hop) || 0,
      z: point.z,
      scale,
      opacity: 0.62 + ((point.z + 1) / 2) * 0.38,
    };
  }
  const keys = nodes.map((node) => node.key);
  for (let iteration = 0; iteration < 70; iteration += 1) {
    for (let i = 0; i < keys.length; i += 1) {
      for (let j = i + 1; j < keys.length; j += 1) {
        const a = positions[keys[i]];
        const b = positions[keys[j]];
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        let dist = Math.hypot(dx, dy);
        if (dist < 0.5) {
          dx = (i % 2 === 0 ? 1 : -1) * 0.5;
          dy = (j % 2 === 0 ? 1 : -1) * 0.5;
          dist = Math.hypot(dx, dy);
        }
        const minDist = a.r + b.r + 38;
        if (dist >= minDist) continue;
        const push = (minDist - dist) * 0.5;
        const ux = dx / dist;
        const uy = dy / dist;
        if (keys[i] === center.key) {
          b.x += ux * push * 2;
          b.y += uy * push * 2;
        } else if (keys[j] === center.key) {
          a.x -= ux * push * 2;
          a.y -= uy * push * 2;
        } else {
          a.x -= ux * push;
          a.y -= uy * push;
          b.x += ux * push;
          b.y += uy * push;
        }
      }
    }
    for (const key of keys) {
      if (key === center.key) continue;
      const point = positions[key];
      point.x = Math.max(88, Math.min(width - 88, point.x));
      point.y = Math.max(58, Math.min(height - 82, point.y));
    }
  }
  const order = nodes
    .map((node) => node.key)
    .sort((a, b) => (positions[a].z || 0) - (positions[b].z || 0));
  return { width, height, positions, order };
}

export function computeHierarchyLayout(
  payload,
  width = GRAPH_WIDTH,
  height = GRAPH_HEIGHT,
) {
  const nodes = Array.isArray(payload?.nodes) ? payload.nodes : [];
  const edges = Array.isArray(payload?.edges) ? payload.edges : [];
  const positions = {};
  const center = nodes.find((node) => node.hop === 0) || nodes[0] || null;
  if (!center) return { width, height, positions, order: [] };
  const maxHop = Math.max(
    1,
    ...nodes.map((node) => Math.min(4, Math.max(0, Number(node.hop) || 0))),
  );
  const useHopMap = maxHop <= 2;
  const effectiveHop = (node) =>
    useHopMap ? Math.min(2, Math.max(0, Number(node.hop) || 0)) : Math.max(0, Number(node.hop) || 0);
  const maxLayer = Math.max(
    1,
    ...nodes.map((node) => effectiveHop(node)),
  );
  const top = 82;
  const bottom = height - 78;
  const rowGap = maxLayer > 0 ? (bottom - top) / maxLayer : 0;
  const cx = width / 2;
  const layers = new Map();
  for (const node of nodes) {
    if (node.key === center.key) continue;
    const hop = effectiveHop(node);
    if (!layers.has(hop)) layers.set(hop, []);
    layers.get(hop).push(node);
  }
  positions[center.key] = {
    x: cx,
    y: top,
    r: nodeRadius(center, true),
    hop: 0,
    depth: 0,
    z: 1,
  };
  const orderByLayer = new Map();
  const xMin = 110;
  const xMax = width - 110;
  for (let hop = 1; hop <= maxLayer; hop += 1) {
    const items = layers.get(hop) || [];
    if (!items.length) {
      orderByLayer.set(hop, []);
      continue;
    }
    const withDesired = items.map((node, index) => {
      let sum = 0;
      let count = 0;
      for (const edge of edges) {
        const otherKey =
          edge.source === node.key
            ? edge.target
            : edge.target === node.key
              ? edge.source
              : "";
        if (!otherKey) continue;
        const otherPos = positions[otherKey];
        const otherNode = nodes.find((entry) => entry.key === otherKey);
        if (otherPos && otherNode && effectiveHop(otherNode) < hop) {
          sum += otherPos.x;
          count += 1;
        }
      }
      return {
        node,
        index,
        desired: count ? sum / count : cx,
      };
    });
    withDesired.sort((a, b) => {
      if (a.desired !== b.desired) return a.desired - b.desired;
      return a.index - b.index;
    });
    const count = withDesired.length;
    const step = count > 1 ? (xMax - xMin) / (count - 1) : 0;
    const layerKeys = [];
    withDesired.forEach((item, index) => {
      const rawX = count > 1 ? xMin + step * index : cx;
      positions[item.node.key] = {
        x: rawX,
        y: top + rowGap * hop,
        r: nodeRadius(item.node, false),
        hop,
        depth: hop,
        z: 1,
      };
      layerKeys.push(item.node.key);
    });
    orderByLayer.set(hop, layerKeys);
  }
  const order = [];
  for (let hop = maxLayer; hop >= 1; hop -= 1) {
    order.push(...(orderByLayer.get(hop) || []));
  }
  order.push(center.key);
  return { width, height, positions, order };
}

export function computeGraphLayout(
  payload,
  mode = "radial",
  width = GRAPH_WIDTH,
  height = GRAPH_HEIGHT,
) {
  if (mode === "table") return { width, height, positions: {}, order: [] };
  if (mode === "force") return computeForceLayout(payload, width, height);
  if (mode === "hierarchy") return computeHierarchyLayout(payload, width, height);
  if (mode === "sphere") return computeSphereLayout(payload, width, height);
  return computeRadialLayout(payload, width, height);
}

function edgeGeometry(source, target, curvature = 0) {
  if (!source || !target) return "";
  const dx = target.x - source.x;
  const dy = target.y - source.y;
  const dist = Math.max(0.001, Math.hypot(dx, dy));
  const ux = dx / dist;
  const uy = dy / dist;
  const startTrim = (source.r || 20) + 3;
  const endTrim = (target.r || 20) + 7;
  const x1 = source.x + ux * Math.min(startTrim, dist * 0.42);
  const y1 = source.y + uy * Math.min(startTrim, dist * 0.42);
  const x2 = target.x - ux * Math.min(endTrim, dist * 0.42);
  const y2 = target.y - uy * Math.min(endTrim, dist * 0.42);
  if (!curvature) {
    return `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  }
  const midX = (x1 + x2) / 2;
  const midY = (y1 + y2) / 2;
  const normalX = -uy;
  const normalY = ux;
  const offset = Math.min(70, dist * curvature);
  const cx = midX + normalX * offset;
  const cy = midY + normalY * offset;
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

function hierarchyEdgeGeometry(source, target) {
  const dy = target.y - source.y;
  if (Math.abs(dy) < 1) return edgeGeometry(source, target, 0);
  const direction = dy >= 0 ? 1 : -1;
  const startX = source.x;
  const startY = source.y + direction * ((source.r || 20) + 4);
  const endX = target.x;
  const endY = target.y - direction * ((target.r || 20) + 8);
  const middleY = (startY + endY) / 2;
  return `M ${startX.toFixed(1)} ${startY.toFixed(1)} C ${startX.toFixed(1)} ${middleY.toFixed(1)}, ${endX.toFixed(1)} ${middleY.toFixed(1)}, ${endX.toFixed(1)} ${endY.toFixed(1)}`;
}

export function renderGraphExplorerGraph(
  payload,
  {
    mode = "radial",
    width = GRAPH_WIDTH,
    height = GRAPH_HEIGHT,
    paletteId = DEFAULT_PALETTE_ID,
    palette: explicitPalette = null,
  } = {},
) {
  if (mode === "table") return renderGraphExplorerTable(payload);
  const palette = explicitPalette || paletteById(paletteId);
  const colorMap = computeGraphColorMap(payload, palette);
  const layout = computeGraphLayout(payload, mode, width, height);
  const nodes = Array.isArray(payload?.nodes) ? payload.nodes : [];
  const edges = Array.isArray(payload?.edges) ? payload.edges : [];
  const nodeMap = new Map(nodes.map((node) => [node.key, node]));
  const positions = layout.positions;
  const depth = Number(payload?.depth) || GRAPH_DEPTH;

  const flowMarkupParts = [];
  const edgeMarkup = edges
    .map((edge, index) => {
      const source = positions[edge.source];
      const target = positions[edge.target];
      if (!source || !target) return "";
      const kind = String(edge.kind || "");
      const isCites = kind === "CITES";
      const curvature = mode === "force" ? 0.16 : 0;
      const d =
        mode === "hierarchy"
          ? hierarchyEdgeGeometry(source, target)
          : edgeGeometry(source, target, curvature);
      const tip = isCites
        ? "CITES：判決引用條文，不代表違反或判決結果"
        : "PART_OF：條文屬於法規";
      const edgeOpacity =
        mode === "sphere"
          ? Math.max(0.22, Math.min(0.78, 0.34 + (((source.z || 0) + (target.z || 0)) / 4 + 0.5) * 0.36))
          : 1;
      const flowDuration = isCites
        ? 7.2 + (index % 5) * 0.8
        : 5.6 + (index % 4) * 0.7;
      const flowDelay = (index * 0.43) % flowDuration;
      flowMarkupParts.push(
        `<g class="graph-edge-flow graph-edge-flow--${isCites ? "cites" : "part-of"}" data-graph-edge-flow data-graph-edge-source="${escapeHtml(edge.source)}" data-graph-edge-target="${escapeHtml(edge.target)}" data-graph-flow-key="${escapeHtml(edge.key)}" aria-hidden="true">
          <circle class="graph-edge-flow-halo" r="5.2" />
          <circle class="graph-edge-flow-core" r="2.2" />
          <animateMotion dur="${flowDuration.toFixed(2)}s" begin="-${flowDelay.toFixed(2)}s" repeatCount="indefinite" path="${d}" />
        </g>`,
      );
      return `<path class="graph-edge graph-edge--${isCites ? "cites" : "part-of"}" d="${d}" data-graph-edge="${escapeHtml(edge.key)}" data-edge-kind="${escapeHtml(kind)}" data-graph-edge-source="${escapeHtml(edge.source)}" data-graph-edge-target="${escapeHtml(edge.target)}" title="${escapeHtml(tip)}" marker-end="url(#graph-arrow-${isCites ? "cites" : "part-of"})" style="opacity:${edgeOpacity.toFixed(2)}" />`;
    })
    .join("");
  const flowMarkup = flowMarkupParts.join("");

  const ringDefs = [];
  const nodeMarkup = layout.order
    .map((key, index) => {
      const node = nodeMap.get(key);
      const pos = positions[key];
      if (!node || !pos) return "";
      const kind = node.kind || "Article";
      const cls = kindClass(kind);
      const hop = Math.max(0, Number(node.hop) || 0);
      const hopClass = Math.min(2, hop);
      const tip = nodeTooltip(node, depth);
      const label = nodeDisplayLabel(node);
      const subtitle = nodeDisplaySubtitle(node);
      const aria = `${kindLabel(kind)} ${node.title || node.label || node.id}，點擊以此節點為中心展開 ${depth} 層`;
      const glyph = KIND_GLYPHS[kind] || "節";
      const opacity = Number.isFinite(pos.opacity) ? pos.opacity : 1;
      const nodeColor = graphNodeColor(node, palette, colorMap);
      const ringGradientId = `graph-node-ring-gradient-${index}`;
      const ringLight = mixHex(nodeColor, "#FFFFFF", 0.62);
      const ringDuration = (3.6 + (index % 6) * 0.35).toFixed(2);
      ringDefs.push(
        `<linearGradient id="${ringGradientId}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${nodeColor}" />
          <stop offset="32%" stop-color="${ringLight}" />
          <stop offset="64%" stop-color="${nodeColor}" />
          <stop offset="100%" stop-color="${ringLight}" />
          <animateTransform attributeName="gradientTransform" type="rotate" from="0 0.5 0.5" to="360 0.5 0.5" dur="${ringDuration}s" repeatCount="indefinite" />
        </linearGradient>`,
      );
      return `<g class="graph-node graph-node--${cls} graph-node--hop${hopClass}${node.hop === 0 ? " is-center" : ""}" data-graph-node data-graph-node-kind="${escapeHtml(kind)}" data-graph-node-id="${escapeHtml(node.id)}" data-graph-node-key="${escapeHtml(node.key)}" data-graph-hop="${hop}" data-graph-node-color="${escapeHtml(nodeColor)}" transform="translate(${pos.x.toFixed(1)} ${pos.y.toFixed(1)})" tabindex="0" role="button" aria-label="${escapeHtml(aria)}" title="${escapeHtml(tip)}" style="opacity:${opacity.toFixed(2)};--node-color:${escapeHtml(nodeColor)}">
        ${node.hop === 0 ? `<circle class="graph-node-halo" r="${(pos.r + 11).toFixed(1)}" />` : ""}
        <circle class="graph-node-frame" r="${(pos.r + 5).toFixed(1)}" stroke="url(#${ringGradientId})" />
        <circle class="graph-node-shape" r="${pos.r.toFixed(1)}" />
        <text class="graph-node-glyph" y="4" text-anchor="middle" aria-hidden="true">${escapeHtml(glyph)}</text>
        <text class="graph-node-label" y="${(pos.r + 17).toFixed(1)}" text-anchor="middle">${escapeHtml(label)}</text>
        ${subtitle ? `<text class="graph-node-sub" y="${(pos.r + 30).toFixed(1)}" text-anchor="middle">${escapeHtml(subtitle)}</text>` : ""}
      </g>`;
    })
    .join("");

  const modeHint =
    mode === "force"
      ? "力導向配置 · 曲線邊 · 光點流向=關係方向 · hover 聚焦相鄰節點"
      : mode === "hierarchy"
        ? "階層樹狀配置 · 依 Hop 由中心向下分層 · 光點流向=關係方向"
        : mode === "sphere"
          ? "3D 球面透視投影 · 依景深排序與縮放 · 光點流向=關係方向"
          : "環形／輻射配置 · 中心 → 第 1 層 → 第 2 層 · 光點流向=關係方向";
  return `<div class="graph-explorer-canvas graph-explorer-canvas--${escapeHtml(mode)}" data-graph-canvas data-graph-mode="${escapeHtml(mode)}" data-graph-palette="${escapeHtml(palette.id)}" style="${escapeHtml(paletteStyle(palette, colorMap))}">
    <svg class="graph-canvas" viewBox="0 0 ${width} ${height}" role="img" aria-label="條文引用關聯圖，共 ${nodes.length} 個節點、${edges.length} 條關係">
      <defs>
        <marker id="graph-arrow-cites" viewBox="0 0 8 8" refX="6.4" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path class="graph-arrow graph-arrow--cites" d="M0 0 L8 4 L0 8 Z" />
        </marker>
        <marker id="graph-arrow-part-of" viewBox="0 0 8 8" refX="6.4" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path class="graph-arrow graph-arrow--part-of" d="M0 0 L8 4 L0 8 Z" />
        </marker>
        ${ringDefs.join("")}
      </defs>
      <g class="graph-edge-layer">${edgeMarkup}</g>
      <g class="graph-edge-flow-layer" aria-hidden="true">${flowMarkup}</g>
      <g class="graph-node-layer">${nodeMarkup}</g>
    </svg>
    <div class="graph-canvas-hint">${escapeHtml(modeHint)} · hover 節點看說明 · 點選節點重新置中展開 ${depth} 層</div>
  </div>`;
}

export function renderGraphExplorerTable(payload) {
  const nodes = Array.isArray(payload?.nodes) ? payload.nodes : [];
  const edges = Array.isArray(payload?.edges) ? payload.edges : [];
  const nodeMap = new Map(nodes.map((node) => [node.key, node]));
  const nodeRows = nodes
    .map((node) => {
      const kind = node.kind || "Article";
      const cls = kindClass(kind);
      const idValue =
        node.properties?.jid ||
        node.properties?.article_no ||
        node.properties?.law_name ||
        node.id ||
        "";
      return `<tr>
        <td><span class="graph-table-kind graph-table-kind--${cls}">${escapeHtml(kindLabel(kind))}</span></td>
        <td><span class="graph-table-title">${escapeHtml(node.title || node.label || "")}</span><span class="graph-table-sub">${escapeHtml(nodeDisplaySubtitle(node))}</span></td>
        <td class="mono">${escapeHtml(idValue)}</td>
        <td class="mono">${node.hop === 0 ? "中心" : `第 ${Number(node.hop) || 0} 層`}</td>
        <td class="mono">${formatNumber(node.degree || 0)}</td>
        <td><button class="btn btn-secondary btn-sm" type="button" data-graph-node-kind="${escapeHtml(kind)}" data-graph-node-id="${escapeHtml(node.id)}">以此展開</button></td>
      </tr>`;
    })
    .join("");
  const edgeRows = edges
    .map((edge) => {
      const source = nodeMap.get(edge.source);
      const target = nodeMap.get(edge.target);
      return `<tr>
        <td>${escapeHtml(source?.title || edge.source || "")}</td>
        <td><span class="graph-table-rel graph-table-rel--${edge.kind === "CITES" ? "cites" : "part-of"}">${escapeHtml(edge.kind || "")}</span><span class="graph-table-sub">${escapeHtml(edge.label || "")}</span></td>
        <td>${escapeHtml(target?.title || edge.target || "")}</td>
      </tr>`;
    })
    .join("");
  return `<div class="graph-explorer-table-wrap" data-graph-canvas data-graph-mode="table">
    <h3 class="graph-section-title">節點清單</h3>
    <div class="graph-table-wrap">
      <table class="graph-table graph-explorer-table">
        <thead><tr><th>類型</th><th>名稱</th><th>識別碼</th><th>層級</th><th>關聯數</th><th>操作</th></tr></thead>
        <tbody>${nodeRows || `<tr><td colspan="6">目前沒有節點。</td></tr>`}</tbody>
      </table>
    </div>
    <h3 class="graph-section-title graph-explorer-table-title">關係清單</h3>
    <div class="graph-table-wrap">
      <table class="graph-table graph-explorer-table">
        <thead><tr><th>來源節點</th><th>關係</th><th>目標節點</th></tr></thead>
        <tbody>${edgeRows || `<tr><td colspan="3">目前沒有可顯示的關係。</td></tr>`}</tbody>
      </table>
    </div>
  </div>`;
}

function renderGraphExplorerCanvas3D(payload, effectId, palette, colorMap) {
  const nodes = Array.isArray(payload?.nodes) ? payload.nodes : [];
  const edges = Array.isArray(payload?.edges) ? payload.edges : [];
  const depth = Number(payload?.depth) || GRAPH_DEPTH;
  const effect = canvas3dEffectById(effectId);
  const styleAttr = escapeHtml(paletteStyle(palette, colorMap));
  return `<div class="graph-explorer-canvas graph-explorer-canvas--canvas3d" data-graph-canvas data-graph-package="canvas3d" data-graph-mode="${escapeHtml(effect.id)}" data-graph-palette="${escapeHtml(palette.id)}" style="${styleAttr}">
    <div class="graph-canvas3d-stage" data-graph-canvas3d-stage="${escapeHtml(effect.id)}">
      <canvas class="graph-canvas3d-canvas" data-graph-canvas3d-canvas width="960" height="560" tabindex="0" role="img" aria-label="3D 引用關聯圖（${escapeHtml(effect.label)}），共 ${formatNumber(nodes.length)} 個節點、${formatNumber(edges.length)} 條關係；可拖曳旋轉、滾輪縮放與點選節點聚焦"></canvas>
      <div class="graph-canvas3d-tooltip" data-graph-canvas3d-tooltip hidden></div>
      <div class="graph-canvas3d-focus" data-graph-canvas3d-focus hidden>
        <span class="graph-canvas3d-focus-text" data-graph-canvas3d-focus-text></span>
        <button class="btn btn-secondary btn-sm" type="button" data-graph-canvas3d-recenter>以此為中心展開</button>
        <button class="btn btn-secondary btn-sm" type="button" data-graph-canvas3d-clear>清除聚焦</button>
      </div>
    </div>
    <div class="graph-canvas-hint">Canvas 3D 特效：${escapeHtml(effect.label)} · ${escapeHtml(effect.hint)} · 拖曳旋轉 · 滾輪／雙指縮放 · 點擊節點聚焦相鄰關聯 · 雙擊或按「以此為中心展開」重新查詢 ${depth} 層</div>
  </div>`;
}

function renderGraphExplorerExternalHost(payload, pkg, mode, palette, colorMap) {
  const depth = Number(payload?.depth) || GRAPH_DEPTH;
  const modeLabel = layoutForPackage(pkg.id, mode).label || mode;
  const styleAttr = escapeHtml(paletteStyle(palette, colorMap));
  if (!pkg.available) {
    return `<div class="graph-explorer-canvas graph-explorer-canvas--external" data-graph-canvas data-graph-package="${escapeHtml(pkg.id)}" data-graph-mode="${escapeHtml(mode)}" data-graph-palette="${escapeHtml(palette.id)}" style="${styleAttr}">
      <div class="graph-external-host">
        <div class="graph-package-error" role="alert">
          ${icon("alert", 14)}
          <div>
            <strong>${escapeHtml(pkg.label)} 未內嵌</strong>
            <p>${escapeHtml(pkg.reason || "")}</p>
          </div>
        </div>
      </div>
      <div class="graph-canvas-hint">套件：${escapeHtml(pkg.name)} · 未載入外部程式</div>
    </div>`;
  }
  return `<div class="graph-explorer-canvas graph-explorer-canvas--external graph-explorer-canvas--${escapeHtml(pkg.id)}" data-graph-canvas data-graph-package="${escapeHtml(pkg.id)}" data-graph-mode="${escapeHtml(mode)}" data-graph-palette="${escapeHtml(palette.id)}" style="${styleAttr}">
    <div class="graph-external-host" data-graph-external-host="${escapeHtml(pkg.id)}">
      <div class="graph-external-loading"><span class="spinner" aria-hidden="true"></span><span>載入 ${escapeHtml(pkg.name)}…</span></div>
    </div>
    <div class="graph-canvas-hint">套件：${escapeHtml(pkg.name)} · 排版：${escapeHtml(modeLabel)} · 配色：${escapeHtml(palette.name)} · hover 節點看說明 · 點選節點重新置中展開 ${depth} 層</div>
  </div>`;
}

export function renderGraphExplorerResult(
  payload,
  mode = "radial",
  packageId = "builtin",
  paletteId = DEFAULT_PALETTE_ID,
) {
  const nodes = Array.isArray(payload?.nodes) ? payload.nodes : [];
  const edges = Array.isArray(payload?.edges) ? payload.edges : [];
  const center = payload?.center || nodes.find((node) => node.hop === 0) || {};
  const counts = payload?.counts || {};
  const warnings = Array.isArray(payload?.warnings) ? payload.warnings : [];
  const depth = Number(payload?.depth) || GRAPH_DEPTH;
  const activePackage = packageById(packageId);
  const activeLayout = layoutForPackage(activePackage.id, mode);
  const activeMode = activeLayout.id;
  const palette = paletteById(paletteId);
  const colorMap = computeGraphColorMap(payload, palette);
  const useTable = activePackage.id === "builtin" && activeMode === "table";
  const useCanvas3d = activePackage.id === "canvas3d";
  const useBuiltin = activePackage.id === "builtin" || useTable;
  const semantic =
    payload?.semantic_note ||
    "CITES 只代表判決引用條文，不代表違反、適用或判決結果。";
  const modeLabel = activeLayout.label || activeMode;
  const displayLabel = useTable
    ? modeLabel
    : useBuiltin
      ? modeLabel
      : `${activePackage.label} · ${modeLabel}`;
  const packageLayouts = layoutsForPackage(activePackage.id);
  const modeSelector = `<div class="graph-result-modes" role="group" aria-label="圖形種類">
      <span class="graph-view-modes-label">圖形種類（${packageLayouts.length}）</span>
      ${renderGraphLayoutButtons(activePackage.id, activeMode, { compact: true })}
    </div>`;
  const paletteOptions = GRAPH_PALETTES.map(
    (item) => `<option value="${escapeHtml(item.id)}"${item.id === palette.id ? " selected" : ""}>${escapeHtml(item.name)}</option>`,
  ).join("");
  const optionsRow = `<div class="graph-result-options">
    <label class="graph-result-option">
      <span class="graph-view-modes-label">配色</span>
      <select class="input graph-option-select" data-graph-palette-select aria-label="配色主題">${paletteOptions}</select>
    </label>
    <div class="graph-result-option" role="group" aria-label="展開層數">
      <span class="graph-view-modes-label">層數</span>
      ${renderGraphDepthButtons(depth, { compact: true })}
    </div>
  </div>`;
  const visual = useTable
    ? renderGraphExplorerTable(payload)
    : useCanvas3d
      ? renderGraphExplorerCanvas3D(payload, activeMode, palette, colorMap)
      : useBuiltin
        ? renderGraphExplorerGraph(payload, {
            mode: activeMode,
            palette,
          })
        : renderGraphExplorerExternalHost(
            payload,
            activePackage,
            activeMode,
            palette,
            colorMap,
          );
  const legend = `<div class="graph-legend" aria-label="圖例">
    <span class="graph-legend-item"><span class="graph-legend-dot graph-legend-dot--court"></span>法院 Judgment</span>
    <span class="graph-legend-item"><span class="graph-legend-dot graph-legend-dot--law"></span>法規名稱（深色）</span>
    <span class="graph-legend-item"><span class="graph-legend-dot graph-legend-dot--article"></span>條號（同法規淺色）</span>
    <span class="graph-legend-item"><span class="graph-legend-line graph-legend-line--part-of"></span>PART_OF 屬於</span>
    <span class="graph-legend-item"><span class="graph-legend-line graph-legend-line--cites"></span>CITES 引用</span>
    <span class="graph-legend-note">字樣 法／條／判 = 法規／條號／法院；不同法規自動使用不同色系</span>
  </div>`;
  return `<div class="graph-explorer-result" data-graph-explorer-result data-graph-result-mode="${escapeHtml(activeMode)}" data-graph-result-package="${escapeHtml(activePackage.id)}" data-graph-result-palette="${escapeHtml(palette.id)}" style="${escapeHtml(paletteStyle(palette, colorMap))}">
    <div class="report-card graph-explorer-graph-card">
      <div class="graph-explorer-toolbar">
        <div class="graph-explorer-summary">
          <span class="badge badge-neutral badge-mono">中心 ${escapeHtml(kindLabel(center.kind))}</span>
          <span class="graph-explorer-center-title">${escapeHtml(center.title || center.label || "—")}</span>
          <span class="badge badge-neutral badge-mono">${escapeHtml(displayLabel)} · ${depth} 層</span>
          <span class="graph-explorer-counts">節點 ${formatNumber(counts.nodes ?? nodes.length)} · 關係 ${formatNumber(counts.edges ?? edges.length)}${counts.truncated ? " · 代表性節點" : ""}</span>
        </div>
        <button class="btn btn-secondary btn-sm" type="button" data-graph-recenter title="重新以中心節點展開 ${depth} 層">
          ${icon("refresh", 14)}<span>重新展開</span>
        </button>
      </div>
      ${legend}
      <div class="graph-result-modes" role="group" aria-label="使用套件">
        <span class="graph-view-modes-label">套件</span>
        ${renderGraphPackageButtons(activePackage.id, { compact: true })}
      </div>
      ${modeSelector}
      ${optionsRow}
      ${visual}
      <div class="graph-explorer-footnotes">
        ${
          warnings.length
            ? `<ul class="graph-explorer-warnings" role="note">${warnings
                .map((warning) => `<li>${escapeHtml(warning)}</li>`)
                .join("")}</ul>`
            : ""
        }
        <p class="graph-source-note">資料來源：PostgreSQL 經 016 parser 重抽後投影至 <code>demo_securities_v1</code> Neo4j 容器；圖中顯示代表性節點，PostgreSQL 為唯一權威來源。</p>
      </div>
    </div>
    <div class="notice notice-info graph-cites-note" role="note">
      <span class="notice-icon" aria-hidden="true">${icon("info", 12)}</span>
      <div class="notice-body"><strong>CITES 語意</strong><p>${escapeHtml(semantic)} 引用次數不是邊強度。</p></div>
    </div>
  </div>`;
}

export async function renderGraphExplorer(root) {
  const state = {
    disposed: false,
    mode: "radial",
    packageId: "builtin",
    paletteId: DEFAULT_PALETTE_ID,
    depth: GRAPH_DEPTH,
    focusNode: null,
    query: "",
    loading: false,
    error: "",
    result: null,
    suggestions: [],
    suggestionLoading: false,
    suggestionActive: -1,
    suggestionSeq: 0,
    suggestionTimer: null,
    requestSeq: 0,
    focusedKey: "",
    retry: null,
  };

  root.innerHTML = `<section class="page graph-page graph-explorer-page">
    <div class="page-header graph-page-header">
      <div>
        <div class="eyebrow">KNOWLEDGE GRAPH · GRAPH EXPLORER</div>
        <h1 class="page-title">圖形關聯搜尋</h1>
        <p class="page-subtitle">以模糊搜尋定位法規、條文或判決，將 2 層引用關聯畫成可互動圖形；hover 節點看說明，點選任一節點即以它為中心重新展開。僅供管理者唯讀查詢。</p>
      </div>
    </div>
    <form class="report-card graph-explorer-search-card" data-graph-explorer-form>
      <div class="graph-explorer-search-row">
        <label class="field graph-explorer-search-field">
          <span class="field-label">模糊搜尋法規／條文／判決</span>
          <input class="input" type="text" name="q" data-graph-explorer-input autocomplete="off" spellcheck="false" placeholder="例如：證券交易法 171、證交 157-1、公司法 8、最高法院、判決字號" />
        </label>
        <button class="btn btn-primary graph-explorer-submit" type="submit" data-graph-explorer-submit>
          ${icon("search", 14)}<span>展開關聯圖</span>
        </button>
      </div>
      <div class="graph-suggestions graph-explorer-suggestions" data-graph-explorer-suggestions role="listbox" aria-label="法規、條文與判決搜尋建議" hidden></div>
      <div class="graph-explorer-presets" aria-label="快速範例">
        <span class="graph-explorer-presets-label">快速範例</span>
        <button type="button" class="graph-preset-btn" data-graph-explorer-preset="證券交易法 171">證券交易法 171</button>
        <button type="button" class="graph-preset-btn" data-graph-explorer-preset="證交 157-1">證交 157-1</button>
        <button type="button" class="graph-preset-btn" data-graph-explorer-preset="公司法 8">公司法 8</button>
        <button type="button" class="graph-preset-btn" data-graph-explorer-preset="最高法院">最高法院</button>
      </div>
      <div class="graph-view-modes graph-package-modes" role="group" aria-label="使用套件">
        <span class="graph-view-modes-label">使用套件</span>
        ${renderGraphPackageButtons(state.packageId)}
      </div>
      <div class="graph-view-modes" data-graph-layout-modes role="group" aria-label="圖形種類">
        ${renderGraphLayoutControls(state.packageId, state.mode)}
      </div>
      <div class="graph-palette-row" role="group" aria-label="配色主題">
        <span class="graph-view-modes-label">配色主題</span>
        <div class="graph-palette-grid">${renderGraphPaletteButtons(state.paletteId)}</div>
      </div>
      <div class="graph-view-modes graph-depth-row" role="group" aria-label="展開層數">
        <span class="graph-view-modes-label" title="${escapeHtml(GRAPH_EXPLORER_HINT)}">展開層數</span>
        ${renderGraphDepthButtons(state.depth)}
        <span class="graph-mode-hint" data-graph-depth-hint>預設 2 層；可選 1～4 層，層數越高節點與關係越多，仍受每類上限保護。</span>
      </div>
    </form>
    <div data-graph-explorer-result-slot></div>
  </section>`;

  const form = root.querySelector("[data-graph-explorer-form]");
  const input = root.querySelector("[data-graph-explorer-input]");
  const suggestionsSlot = root.querySelector("[data-graph-explorer-suggestions]");
  const resultSlot = root.querySelector("[data-graph-explorer-result-slot]");
  const layoutContainer = root.querySelector("[data-graph-layout-modes]");

  const syncModeButtons = () => {
    state.mode = layoutForPackage(state.packageId, state.mode).id;
    const signature = `${state.packageId}:${state.mode}`;
    if (
      layoutContainer &&
      layoutContainer.dataset.layoutSignature !== signature
    ) {
      layoutContainer.innerHTML = renderGraphLayoutControls(
        state.packageId,
        state.mode,
      );
      layoutContainer.dataset.layoutSignature = signature;
    }
    root.querySelectorAll("[data-graph-view-mode]").forEach((button) => {
      const active = button.dataset.graphViewMode === state.mode;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });
  };

  const syncPaletteButtons = () => {
    const activePalette = paletteById(state.paletteId);
    root.querySelectorAll("button[data-graph-palette]").forEach((button) => {
      const active = button.dataset.graphPalette === activePalette.id;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });
    root.querySelectorAll("[data-graph-palette-select]").forEach((select) => {
      select.value = activePalette.id;
    });
  };

  const syncDepthButtons = () => {
    root.querySelectorAll("[data-graph-depth]").forEach((button) => {
      const depth = Number(button.dataset.graphDepth) || GRAPH_DEPTH;
      const active = depth === state.depth;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });
  };

  const syncRendererButtons = () => {
    root.querySelectorAll("[data-graph-package]").forEach((button) => {
      const id = button.dataset.graphPackage || "";
      const pkg = packageById(id);
      const active = pkg.id === state.packageId && pkg.available;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });
    syncModeButtons();
    syncPaletteButtons();
    syncDepthButtons();
  };

  const hideSuggestions = () => {
    state.suggestions = [];
    state.suggestionLoading = false;
    state.suggestionActive = -1;
    state.suggestionSeq += 1;
    if (state.suggestionTimer) {
      window.clearTimeout(state.suggestionTimer);
      state.suggestionTimer = null;
    }
    if (suggestionsSlot) {
      suggestionsSlot.hidden = true;
      suggestionsSlot.innerHTML = "";
    }
  };

  const renderSuggestionList = () => {
    if (!suggestionsSlot) return;
    if (!state.suggestions.length && !state.suggestionLoading) {
      suggestionsSlot.hidden = true;
      suggestionsSlot.innerHTML = "";
      return;
    }
    suggestionsSlot.hidden = false;
    if (state.suggestionLoading && !state.suggestions.length) {
      suggestionsSlot.innerHTML = `<div class="graph-suggestion-status">搜尋法規、條文與判決…</div>`;
      return;
    }
    suggestionsSlot.innerHTML = `${renderGraphNodeSuggestions(
      state.suggestions,
      state.suggestionActive,
    )}${
      state.suggestions.length
        ? ""
        : `<div class="graph-suggestion-status">找不到符合的法規、條文或判決</div>`
    }`;
  };

  const fetchSuggestions = async (value) => {
    if (state.disposed) return;
    if (!value) {
      hideSuggestions();
      return;
    }
    const seq = ++state.suggestionSeq;
    state.suggestionLoading = true;
    state.suggestionActive = -1;
    renderSuggestionList();
    try {
      const payload = await api.graphNodeSearch(value, 10);
      if (state.disposed || seq !== state.suggestionSeq) return;
      state.suggestions = Array.isArray(payload?.items) ? payload.items : [];
      state.suggestionLoading = false;
      renderSuggestionList();
    } catch (error) {
      if (state.disposed || seq !== state.suggestionSeq) return;
      state.suggestionLoading = false;
      state.suggestions = [];
      renderSuggestionList();
    }
  };

  const scheduleSuggestions = (value) => {
    if (state.suggestionTimer) {
      window.clearTimeout(state.suggestionTimer);
      state.suggestionTimer = null;
    }
    state.suggestionTimer = window.setTimeout(() => {
      state.suggestionTimer = null;
      void fetchSuggestions(value);
    }, 180);
  };

  const clearFocus = () => {
    state.focusedKey = "";
    const canvas = root.querySelector("[data-graph-canvas]");
    if (!canvas) return;
    canvas.classList.remove("has-graph-focus");
    canvas.querySelectorAll(".is-focused, .is-neighbor, .is-dimmed").forEach((element) => {
      element.classList.remove("is-focused", "is-neighbor", "is-dimmed");
    });
  };

  const applyFocus = (key) => {
    const canvas = root.querySelector("[data-graph-canvas]");
    if (!canvas || !state.result) return;
    state.focusedKey = key;
    const neighborKeys = new Set([key]);
    for (const edge of state.result.edges || []) {
      if (edge.source === key) neighborKeys.add(edge.target);
      if (edge.target === key) neighborKeys.add(edge.source);
    }
    canvas.classList.add("has-graph-focus");
    canvas.querySelectorAll("[data-graph-node-key]").forEach((node) => {
      const nodeKey = node.dataset.graphNodeKey;
      const focused = nodeKey === key;
      const neighbor = neighborKeys.has(nodeKey);
      node.classList.toggle("is-focused", focused);
      node.classList.toggle("is-neighbor", !focused && neighbor);
      node.classList.toggle("is-dimmed", !neighbor);
    });
    canvas.querySelectorAll("[data-graph-edge], [data-graph-edge-flow]").forEach((edge) => {
      const connected = edge.dataset.graphEdgeSource === key || edge.dataset.graphEdgeTarget === key;
      edge.classList.toggle("is-focused", connected);
      edge.classList.toggle("is-dimmed", !connected);
    });
  };

  let externalCleanup = null;
  let renderSequence = 0;

  const disposeExternal = () => {
    if (typeof externalCleanup === "function") {
      try {
        externalCleanup();
      } catch (error) {
        /* external renderer cleanup is best effort */
      }
    }
    externalCleanup = null;
  };

  const renderResults = () => {
    if (!resultSlot) return;
    state.mode = layoutForPackage(state.packageId, state.mode).id;
    disposeExternal();
    renderSequence += 1;
    const sequence = renderSequence;
    if (state.loading) {
      resultSlot.innerHTML = `<div class="speckit-main-card"><div class="speckit-loading"><span class="spinner" aria-hidden="true"></span><span>建立關聯圖…</span></div></div>`;
      syncRendererButtons();
      return;
    }
    if (state.error) {
      resultSlot.innerHTML = `<div class="speckit-main-card"><div class="notice notice-danger" role="alert">
        <span class="notice-icon" aria-hidden="true">${icon("alert", 12)}</span>
        <div class="notice-body">
          <strong>圖形查詢失敗</strong>
          <p>${escapeHtml(state.error)}</p>
          ${
            state.retry
              ? `<div class="graph-error-actions"><button class="btn btn-secondary btn-sm" type="button" data-graph-retry>${icon("refresh", 14)}<span>重試</span></button></div>`
              : ""
          }
        </div>
      </div></div>`;
      syncRendererButtons();
      return;
    }
    if (!state.result) {
      resultSlot.innerHTML = `<div class="speckit-main-card">${emptyState({
        iconName: "cube",
        title: "建立互動關聯圖",
        text: `輸入法規名稱、條號、法院或判決字號，按 Enter 或選擇建議項目後展開 ${state.depth} 層關聯圖。`,
      })}</div>`;
      syncRendererButtons();
      return;
    }
    resultSlot.innerHTML = renderGraphExplorerResult(
      state.result,
      state.mode,
      state.packageId,
      state.paletteId,
    );
    syncRendererButtons();
    const activePackage = packageById(state.packageId);
    if (activePackage.id === "canvas3d") {
      const stage = resultSlot.querySelector("[data-graph-canvas3d-stage]");
      if (!stage) return;
      const activePalette = paletteById(state.paletteId);
      const colorMap = computeGraphColorMap(state.result, activePalette);
      const depth = Number(state.result.depth) || state.depth;
      try {
        const cleanup = mountCanvas3DGraph(stage, state.result, {
          effect: canvas3dEffectById(state.mode),
          palette: activePalette,
          colorForNode: (node) => graphNodeColor(node, activePalette, colorMap),
          tooltip: (node) => nodeTooltip(node, depth),
          label: nodeDisplayLabel,
          subtitle: nodeDisplaySubtitle,
          onNodeActivate: (node) => {
            void loadNode(node.kind, node.id, node.title);
          },
        });
        if (state.disposed || sequence !== renderSequence || !stage.isConnected) {
          cleanup?.();
          return;
        }
        externalCleanup = cleanup;
      } catch (error) {
        if (state.disposed || sequence !== renderSequence) return;
        stage.innerHTML = `<div class="graph-package-error" role="alert">
          ${icon("alert", 14)}
          <div>
            <strong>Canvas 3D 啟動失敗</strong>
            <p>${escapeHtml(error?.message || "無法建立 Canvas 3D 畫面")}</p>
            <p>可切換其他 3D 特效或改用內建 SVG。</p>
          </div>
        </div>`;
      }
      return;
    }
    if (
      activePackage.id === "builtin" ||
      state.mode === "table" ||
      !activePackage.available
    ) {
      return;
    }
    const host = resultSlot.querySelector("[data-graph-external-host]");
    if (!host) return;
    const depth = Number(state.result.depth) || state.depth;
    const activePalette = paletteById(state.paletteId);
    const colorMap = computeGraphColorMap(state.result, activePalette);
    void mountVendorGraph(host, activePackage.id, state.result, {
      layout: state.mode,
      palette: activePalette,
      colorForNode: (node) => graphNodeColor(node, activePalette, colorMap),
      width: host.clientWidth || GRAPH_WIDTH,
      height: host.clientHeight || 560,
      computeLayout: computeGraphLayout,
      tooltip: (node) => nodeTooltip(node, depth),
      label: nodeDisplayLabel,
      subtitle: nodeDisplaySubtitle,
      radius: nodeRadius,
      colors: graphThemeColors(),
      onNodeClick: (node) => {
        void loadNode(node.kind, node.id, node.title);
      },
    })
      .then((cleanup) => {
        if (
          state.disposed ||
          sequence !== renderSequence ||
          !host.isConnected
        ) {
          if (typeof cleanup === "function") cleanup();
          return;
        }
        externalCleanup = cleanup;
      })
      .catch((error) => {
        if (
          state.disposed ||
          sequence !== renderSequence ||
          !host.isConnected
        ) {
          return;
        }
        host.innerHTML = `<div class="graph-package-error" role="alert">
          ${icon("alert", 14)}
          <div>
            <strong>套件載入失敗</strong>
            <p>${escapeHtml(error?.message || "無法啟動套件")}</p>
            <p>可切換回「內建 SVG」繼續使用關聯圖。</p>
          </div>
        </div>`;
      });
  };

  const formatGraphError = (error, fallback) => {
    const message = error?.message || fallback;
    if (message.includes("逾時")) {
      return `${message} 首次查詢可能正在載入條文目錄，或後端剛重新啟動，請按「重試」。`;
    }
    return message;
  };

  const loadNode = async (kind, id, title = "") => {
    if (state.disposed) return;
    const requestSeq = ++state.requestSeq;
    state.focusNode = { kind, id, title: title || "" };
    state.retry = { kind, id, title: title || "" };
    state.loading = true;
    state.error = "";
    state.result = null;
    state.focusedKey = "";
    if (input && title) input.value = title;
    hideSuggestions();
    renderResults();
    try {
      const payload = await api.graphNodeNeighborhood({
        node_type: kind,
        node_id: id,
        depth: state.depth,
      });
      if (state.disposed || requestSeq !== state.requestSeq) return;
      state.loading = false;
      state.result = payload;
      state.focusNode = {
        kind,
        id,
        title: title || payload?.center?.title || "",
      };
      state.retry = null;
      renderResults();
    } catch (error) {
      if (state.disposed || requestSeq !== state.requestSeq) return;
      state.loading = false;
      state.result = null;
      state.error = formatGraphError(error, "展開圖形關聯失敗。");
      renderResults();
    }
  };

  const resolveAndLoad = async (rawQuery) => {
    const value = String(rawQuery || "").trim();
    if (!value) {
      toast("請輸入法規名稱、條號、法院或判決字號。", "warn");
      return;
    }
    const requestSeq = ++state.requestSeq;
    state.query = value;
    state.retry = { query: value };
    state.loading = true;
    state.error = "";
    state.result = null;
    state.focusedKey = "";
    hideSuggestions();
    renderResults();
    try {
      const payload = await api.graphNodeSearch(value, 1);
      if (state.disposed || requestSeq !== state.requestSeq) return;
      const item = Array.isArray(payload?.items) ? payload.items[0] : null;
      if (!item) {
        state.loading = false;
        state.retry = { query: value };
        state.error = `找不到符合「${value}」的法規、條文或判決。`;
        renderResults();
        return;
      }
      if (input) input.value = item.title || value;
      state.focusNode = {
        kind: item.kind,
        id: item.id,
        title: item.title || value,
      };
      const graph = await api.graphNodeNeighborhood({
        node_type: item.kind,
        node_id: item.id,
        depth: state.depth,
      });
      if (state.disposed || requestSeq !== state.requestSeq) return;
      state.loading = false;
      state.result = graph;
      state.retry = null;
      renderResults();
    } catch (error) {
      if (state.disposed || requestSeq !== state.requestSeq) return;
      state.loading = false;
      state.result = null;
      state.error = formatGraphError(error, "展開圖形關聯失敗。");
      renderResults();
    }
  };

  const applySuggestion = (index) => {
    const item = state.suggestions[index];
    if (!item) return;
    if (input) input.value = item.title || item.label || "";
    void loadNode(item.kind, item.id, item.title || item.label || "");
  };

  const onSubmit = (event) => {
    if (!event.target.closest?.("[data-graph-explorer-form]")) return;
    event.preventDefault();
    if (state.suggestionActive >= 0 && state.suggestions[state.suggestionActive]) {
      applySuggestion(state.suggestionActive);
      return;
    }
    const value = String(input?.value || "").trim();
    void resolveAndLoad(value);
  };

  const onInput = (event) => {
    if (event.target !== input) return;
    const value = String(input?.value || "").trim();
    if (!value) {
      hideSuggestions();
      return;
    }
    scheduleSuggestions(value);
  };

  const onKeyDown = (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const node = target.closest?.("[data-graph-node-key]");
    if (node && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      const nodeData = state.result?.nodes?.find(
        (entry) => entry.key === node.dataset.graphNodeKey,
      );
      if (nodeData) void loadNode(nodeData.kind, nodeData.id, nodeData.title);
      return;
    }
    if (target !== input) return;
    if (!state.suggestions.length) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      state.suggestionActive = (state.suggestionActive + 1) % state.suggestions.length;
      renderSuggestionList();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      state.suggestionActive =
        state.suggestionActive <= 0
          ? state.suggestions.length - 1
          : state.suggestionActive - 1;
      renderSuggestionList();
    } else if (event.key === "Enter" && state.suggestionActive >= 0) {
      event.preventDefault();
      applySuggestion(state.suggestionActive);
    } else if (event.key === "Escape") {
      hideSuggestions();
    }
  };

  const onDocumentPointerDown = (event) => {
    if (!(event.target instanceof Node)) return;
    if (form?.contains(event.target)) return;
    hideSuggestions();
  };

  const setPalette = (paletteId) => {
    const nextPalette = paletteById(paletteId);
    if (nextPalette.id === state.paletteId) return;
    state.paletteId = nextPalette.id;
    syncRendererButtons();
    if (state.result) {
      clearFocus();
      renderResults();
    }
  };

  const setDepth = (nextDepth) => {
    const depth = Number(nextDepth);
    if (!GRAPH_DEPTH_OPTIONS.includes(depth) || depth === state.depth) return;
    state.depth = depth;
    syncRendererButtons();
    if (state.result) {
      const target = state.focusNode || state.result.center;
      if (target) {
        clearFocus();
        void loadNode(target.kind, target.id, target.title || "");
      }
    }
  };

  const onChange = (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (target.matches("[data-graph-palette-select]")) {
      setPalette(target.value);
    }
  };

  const onClick = (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (target.closest("[data-graph-retry]")) {
      const retry = state.retry;
      if (retry?.query) {
        void resolveAndLoad(retry.query);
      } else if (retry?.kind && retry?.id) {
        void loadNode(retry.kind, retry.id, retry.title || "");
      } else {
        const value = String(input?.value || "").trim();
        if (value) void resolveAndLoad(value);
      }
      return;
    }
    const paletteButton = target.closest("button[data-graph-palette]");
    if (paletteButton) {
      setPalette(paletteButton.dataset.graphPalette || "");
      return;
    }
    const depthButton = target.closest("[data-graph-depth]");
    if (depthButton) {
      setDepth(Number(depthButton.dataset.graphDepth));
      return;
    }
    const packageButton = target.closest("[data-graph-package]");
    if (packageButton) {
      const nextPackageId = packageButton.dataset.graphPackage || "";
      const pkg = packageById(nextPackageId);
      if (!pkg || !pkg.available) {
        toast(
          pkg?.reason || "此圖形套件未內嵌，請改用其他套件。",
          "warn",
          4800,
        );
        return;
      }
      if (state.packageId === pkg.id) {
        syncRendererButtons();
        return;
      }
      state.packageId = pkg.id;
      state.mode = layoutForPackage(pkg.id, state.mode).id;
      syncRendererButtons();
      if (state.result) {
        clearFocus();
        renderResults();
      }
      return;
    }
    const modeButton = target.closest("[data-graph-view-mode]");
    if (modeButton) {
      const nextMode = modeButton.dataset.graphViewMode || "radial";
      const selectedLayout = layoutsForPackage(state.packageId).find(
        (item) => item.id === nextMode,
      );
      if (!selectedLayout) return;
      if (selectedLayout.disabled) {
        toast(
          selectedLayout.reason || "此圖形種類目前未啟用。",
          "warn",
          4800,
        );
        return;
      }
      if (selectedLayout.id === state.mode) {
        syncRendererButtons();
        return;
      }
      state.mode = selectedLayout.id;
      syncRendererButtons();
      if (state.result) {
        clearFocus();
        renderResults();
      }
      return;
    }
    const preset = target.closest("[data-graph-explorer-preset]");
    if (preset) {
      const value = preset.dataset.graphExplorerPreset || "";
      if (input) input.value = value;
      void resolveAndLoad(value);
      return;
    }
    const suggestion = target.closest("[data-graph-node-suggestion-index]");
    if (suggestion) {
      event.preventDefault();
      applySuggestion(Number(suggestion.dataset.graphNodeSuggestionIndex));
      return;
    }
    if (target.closest("[data-graph-recenter]") && state.result) {
      const center = state.result.center;
      if (center) void loadNode(center.kind, center.id, center.title);
      return;
    }
    const node = target.closest("[data-graph-node-kind][data-graph-node-id]");
    if (node && state.result) {
      const nodeData = state.result.nodes?.find(
        (entry) =>
          entry.kind === node.dataset.graphNodeKind &&
          entry.id === node.dataset.graphNodeId,
      );
      void loadNode(
        node.dataset.graphNodeKind,
        node.dataset.graphNodeId,
        nodeData?.title || "",
      );
    }
  };

  const onPointerOver = (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const node = target.closest("[data-graph-node-key]");
    if (!node || !state.result) return;
    const key = node.dataset.graphNodeKey || "";
    if (key && key !== state.focusedKey) applyFocus(key);
  };

  const onPointerOut = (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const node = target.closest("[data-graph-node-key]");
    if (!node) return;
    const next = event.relatedTarget;
    if (next instanceof Node && node.contains(next)) return;
    if (state.focusedKey) clearFocus();
  };

  const onFocusIn = (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const node = target.closest("[data-graph-node-key]");
    if (!node || !state.result) return;
    const key = node.dataset.graphNodeKey || "";
    if (key && key !== state.focusedKey) applyFocus(key);
  };

  const onFocusOut = (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const node = target.closest("[data-graph-node-key]");
    if (!node) return;
    const next = event.relatedTarget;
    if (next instanceof Node && node.contains(next)) return;
    if (state.focusedKey) clearFocus();
  };

  root.addEventListener("submit", onSubmit);
  root.addEventListener("input", onInput);
  root.addEventListener("change", onChange);
  root.addEventListener("keydown", onKeyDown);
  root.addEventListener("click", onClick);
  root.addEventListener("pointerover", onPointerOver);
  root.addEventListener("pointerout", onPointerOut);
  root.addEventListener("focusin", onFocusIn);
  root.addEventListener("focusout", onFocusOut);
  document.addEventListener("pointerdown", onDocumentPointerDown);
  renderResults();
  syncRendererButtons();

  return () => {
    state.disposed = true;
    disposeExternal();
    if (state.suggestionTimer) window.clearTimeout(state.suggestionTimer);
    root.removeEventListener("submit", onSubmit);
    root.removeEventListener("input", onInput);
    root.removeEventListener("change", onChange);
    root.removeEventListener("keydown", onKeyDown);
    root.removeEventListener("click", onClick);
    root.removeEventListener("pointerover", onPointerOver);
    root.removeEventListener("pointerout", onPointerOut);
    root.removeEventListener("focusin", onFocusIn);
    root.removeEventListener("focusout", onFocusOut);
    document.removeEventListener("pointerdown", onDocumentPointerDown);
  };
}
