const TAU = Math.PI * 2;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const DEFAULT_EFFECT_ID = "deep-orbit-lights";
const WORLD_RADIUS = 240;
const FOCAL_LENGTH = 900;

export const GRAPH_CANVAS3D_EFFECTS = [
  {
    id: "deep-orbit-lights",
    label: "深空光暈",
    hint: "預設款：深藍漸層、球面軌道、發光球體與沿引用線流動的光點（對應參考畫法）。",
    geometry: "sphere",
    bgCenter: "#14245a",
    bgOuter: "#040817",
    accent: "#57e0c1",
    accent2: "#8b93ff",
    halo: 2.7,
    edgeAlpha: 0.26,
    particleStyle: "comet",
    particleCount: 1,
    particleSpeed: 0.38,
    particleSize: 1.8,
    spin: 0.105,
    tiltX: -0.25,
    yaw: 0.15,
    stars: 90,
    starColor: "#cbd7ff",
    rings: [
      { r: 1.12, tiltX: 1.15, tiltZ: 0.28, alpha: 0.16, width: 1 },
      { r: 0.92, tiltX: 1.05, tiltZ: -0.55, alpha: 0.1, width: 0.9, dash: [2, 6] },
    ],
  },
  {
    id: "aurora-veil",
    label: "極光流幕",
    hint: "青綠極光與波浪緞帶布局，拖尾光流沿引用線滑動。",
    geometry: "ribbon",
    bgCenter: "#0a3e4b",
    bgOuter: "#020b12",
    accent: "#4ff5c4",
    accent2: "#72b7ff",
    halo: 2.4,
    edgeAlpha: 0.22,
    particleStyle: "streak",
    particleCount: 2,
    particleSpeed: 0.3,
    particleSize: 1.7,
    spin: 0.085,
    tiltX: -0.15,
    yaw: 0.2,
    stars: 55,
    starColor: "#bdf8ea",
    aurora: true,
    rings: [],
  },
  {
    id: "solar-corona",
    label: "日冕軌道",
    hint: "金橘日冕光環與傾斜行星軌道，暖色流光強調引用方向。",
    geometry: "rings",
    bgCenter: "#3a1b06",
    bgOuter: "#090304",
    accent: "#ffb347",
    accent2: "#ff6b6b",
    halo: 2.8,
    edgeAlpha: 0.25,
    particleStyle: "spark",
    particleCount: 1,
    particleSpeed: 0.34,
    particleSize: 1.9,
    spin: 0.09,
    tiltX: -0.4,
    yaw: 0.1,
    stars: 35,
    starColor: "#ffe4b5",
    rings: [
      { r: 0.62, tiltX: 1.04, tiltZ: 0.15, alpha: 0.18, width: 1.1 },
      { r: 0.95, tiltX: -0.7, tiltZ: 0.34, alpha: 0.15, width: 1 },
      { r: 1.18, tiltX: 0.62, tiltZ: -0.42, alpha: 0.13, width: 0.9, dash: [4, 5] },
    ],
  },
  {
    id: "nebula-spiral",
    label: "星雲螺旋",
    hint: "紫藍星雲與銀河螺旋臂布局，星塵光點環繞中心。",
    geometry: "spiral",
    bgCenter: "#2b1057",
    bgOuter: "#070314",
    accent: "#c084fc",
    accent2: "#38bdf8",
    halo: 2.5,
    edgeAlpha: 0.24,
    particleStyle: "comet",
    particleCount: 1,
    particleSpeed: 0.4,
    particleSize: 1.8,
    spin: 0.12,
    tiltX: -0.42,
    yaw: 0.3,
    stars: 130,
    starColor: "#e4d4ff",
    rings: [{ r: 1.08, tiltX: 1.1, tiltZ: 0.3, alpha: 0.12, width: 1 }],
  },
  {
    id: "crystal-lattice",
    label: "水晶晶格",
    hint: "冰藍立方晶格布局與折射光暈，適合觀察多層結構。",
    geometry: "cube",
    bgCenter: "#12314a",
    bgOuter: "#050b16",
    accent: "#9fe8ff",
    accent2: "#7c9cff",
    halo: 2.3,
    edgeAlpha: 0.25,
    particleStyle: "bead",
    particleCount: 1,
    particleSpeed: 0.32,
    particleSize: 2.1,
    spin: 0.08,
    tiltX: -0.32,
    yaw: 0.5,
    stars: 30,
    starColor: "#d8f3ff",
    facets: true,
    nodeRing: true,
    rings: [{ r: 1.1, tiltX: 1.2, tiltZ: 0, alpha: 0.12, width: 1, dash: [1, 4] }],
  },
  {
    id: "cyber-pulse",
    label: "霓虹脈衝",
    hint: "桃紅與青色霓虹網格、陀螺環與脈衝光暈，賽博風格。",
    geometry: "gyroscope",
    bgCenter: "#290a3e",
    bgOuter: "#05020c",
    accent: "#ff4fd8",
    accent2: "#22d3ee",
    halo: 2.5,
    edgeAlpha: 0.28,
    particleStyle: "bead",
    particleCount: 1,
    particleSpeed: 0.45,
    particleSize: 1.8,
    spin: 0.135,
    tiltX: -0.24,
    yaw: 0.4,
    stars: 25,
    starColor: "#ffd6fa",
    pulse: true,
    floorGrid: true,
    nodeRing: true,
    rings: [
      { r: 1.08, tiltX: 1.2, tiltZ: 0.2, alpha: 0.2, width: 1.1, color: "#ff4fd8" },
      { r: 0.84, tiltX: 0.55, tiltZ: 0.85, alpha: 0.14, width: 1, color: "#22d3ee" },
    ],
  },
  {
    id: "emerald-torus",
    label: "翡翠星環",
    hint: "碧綠環面軌道與翡翠流光，中心向外層層環繞。",
    geometry: "torus",
    bgCenter: "#073f32",
    bgOuter: "#02100d",
    accent: "#34d399",
    accent2: "#a7f3d0",
    halo: 2.6,
    edgeAlpha: 0.23,
    particleStyle: "streak",
    particleCount: 1,
    particleSpeed: 0.36,
    particleSize: 1.8,
    spin: 0.1,
    tiltX: -0.5,
    yaw: 0.25,
    stars: 45,
    starColor: "#b9f7df",
    rings: [
      { r: 0.62, tiltX: 0.9, tiltZ: 0.15, alpha: 0.15, width: 1 },
      { r: 1.05, tiltX: 1.2, tiltZ: -0.25, alpha: 0.16, width: 1.1 },
    ],
  },
  {
    id: "violet-helix",
    label: "紫晶雙螺旋",
    hint: "紫羅蘭雙螺旋結構與立體光帶，沿中軸盤旋呈現關聯鏈。",
    geometry: "helix",
    bgCenter: "#311050",
    bgOuter: "#080213",
    accent: "#e879f9",
    accent2: "#818cf8",
    halo: 2.4,
    edgeAlpha: 0.24,
    particleStyle: "comet",
    particleCount: 2,
    particleSpeed: 0.42,
    particleSize: 1.7,
    spin: 0.125,
    tiltX: -0.18,
    yaw: 0.2,
    stars: 65,
    starColor: "#f0dcff",
    rings: [{ r: 0.58, tiltX: 0, tiltZ: 0, alpha: 0.11, width: 1, dash: [3, 5] }],
  },
  {
    id: "ice-prism",
    label: "冰晶雙錐",
    hint: "冰白雙錐結晶布局、折射晶面與冷冽光暈。",
    geometry: "bipyramid",
    bgCenter: "#183a56",
    bgOuter: "#040b14",
    accent: "#bae6fd",
    accent2: "#38bdf8",
    halo: 2.7,
    edgeAlpha: 0.24,
    particleStyle: "diamond",
    particleCount: 1,
    particleSpeed: 0.33,
    particleSize: 1.9,
    spin: 0.085,
    tiltX: -0.3,
    yaw: 0.45,
    stars: 55,
    starColor: "#e0f2fe",
    facets: true,
    nodeRing: true,
    rings: [{ r: 1.12, tiltX: 1.15, tiltZ: 0.18, alpha: 0.16, width: 1 }],
  },
  {
    id: "holo-blueprint",
    label: "全息藍圖",
    hint: "藍圖經緯線框、掃描光束與全息投影標記，工程展示風格。",
    geometry: "grid",
    bgCenter: "#0b2e59",
    bgOuter: "#020a17",
    accent: "#60a5fa",
    accent2: "#93c5fd",
    halo: 2.2,
    edgeAlpha: 0.3,
    particleStyle: "streak",
    particleCount: 1,
    particleSpeed: 0.35,
    particleSize: 1.7,
    spin: 0.095,
    tiltX: -0.2,
    yaw: 0.3,
    stars: 0,
    starColor: "#dbeafe",
    floorGrid: true,
    scan: true,
    nodeRing: true,
    rings: [
      { r: 0.75, tiltX: 1.1, tiltZ: 0, alpha: 0.19, width: 1, color: "#60a5fa" },
      { r: 1.12, tiltX: 1.1, tiltZ: 0, alpha: 0.15, width: 1, color: "#93c5fd" },
      { r: 0.75, tiltX: 0, tiltZ: 0, alpha: 0.1, width: 1, dash: [2, 4], color: "#93c5fd" },
    ],
  },
];

export function canvas3dEffectById(effectId) {
  return (
    GRAPH_CANVAS3D_EFFECTS.find((effect) => effect.id === effectId) ||
    GRAPH_CANVAS3D_EFFECTS[0]
  );
}

const KIND_ORDER = { Law: 0, Article: 1, Judgment: 2 };
const LAYER_RADII = [0, 0.5, 0.78, 0.93, 1];
const RING_TILTS = [
  null,
  { x: 0.58, z: 0.16 },
  { x: -0.46, z: -0.32 },
  { x: 0.96, z: 0.54 },
  { x: -0.84, z: 0.36 },
];

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function nodeKey(node) {
  return String(node?.key ?? `${node?.kind || "Node"}:${node?.id ?? ""}`);
}

function rotateXPoint(x, y, z, angle) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return [x, y * cos - z * sin, y * sin + z * cos];
}

function rotateZPoint(x, y, z, angle) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return [x * cos - y * sin, x * sin + y * cos, z];
}

function fibonacciDirection(index, count, phase) {
  const y = 1 - (2 * (index + 0.5)) / Math.max(1, count);
  const ringRadius = Math.sqrt(Math.max(0, 1 - y * y));
  const theta = index * GOLDEN_ANGLE + phase;
  return [Math.cos(theta) * ringRadius, y, Math.sin(theta) * ringRadius];
}

function shapePosition(geometry, index, count, hop, radius) {
  const safeCount = Math.max(1, count);
  if (geometry === "sphere") {
    const [dx, dy, dz] = fibonacciDirection(index, safeCount, hop * 1.618 + 0.4);
    return { x: dx * radius, y: dy * radius, z: dz * radius };
  }
  if (geometry === "ribbon") {
    const u = safeCount === 1 ? 0 : (index / (safeCount - 1)) * 2 - 1;
    const phase = hop * 0.85 + 0.3;
    const widthFactor = hop === 1 ? 0.78 : 1;
    return {
      x: u * radius * 1.18 * widthFactor,
      y:
        Math.sin(u * Math.PI * 1.05 + phase) * 0.38 * radius +
        (hop % 2 ? 0.16 : -0.16) * radius,
      z: Math.cos(u * Math.PI * 0.72 + phase * 0.7) * 0.36 * radius,
    };
  }
  if (geometry === "rings") {
    const angle = (index / safeCount) * TAU + hop * 0.63;
    const tilt = RING_TILTS[hop] || RING_TILTS[1];
    let [x, y, z] = rotateXPoint(Math.cos(angle) * radius, 0, Math.sin(angle) * radius, tilt.x);
    [x, y, z] = rotateZPoint(x, y, z, tilt.z);
    return { x, y, z };
  }
  if (geometry === "spiral") {
    const fraction = safeCount === 1 ? 0.5 : (index + 0.5) / safeCount;
    const arm = index % 2;
    const shell = radius * (0.68 + 0.32 * fraction);
    const theta = arm * Math.PI + shell * 4.2 + hop * 0.75;
    return {
      x: Math.cos(theta) * shell,
      y: Math.sin(shell * 5.2 + hop) * 0.12 * radius + (arm ? 0.1 : -0.1) * radius,
      z: Math.sin(theta) * shell,
    };
  }
  if (geometry === "cube") {
    const [dx, dy, dz] = fibonacciDirection(index, safeCount, hop * 1.3 + 0.7);
    const extent = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) || 1;
    return {
      x: (dx / extent) * radius,
      y: (dy / extent) * radius,
      z: (dz / extent) * radius,
    };
  }
  if (geometry === "gyroscope") {
    const ring = index % 3;
    const ringIndex = Math.floor(index / 3);
    const perRing = Math.ceil(safeCount / 3);
    const angle = (ringIndex / Math.max(1, perRing)) * TAU + hop * 0.6 + ring * 0.9;
    const ringRadius = radius * (ring === 0 ? 1 : 0.92);
    if (ring === 0) {
      return { x: Math.cos(angle) * ringRadius, y: Math.sin(angle) * ringRadius, z: 0 };
    }
    if (ring === 1) {
      return { x: Math.cos(angle) * ringRadius, y: 0, z: Math.sin(angle) * ringRadius };
    }
    return { x: 0, y: Math.cos(angle) * ringRadius, z: Math.sin(angle) * ringRadius };
  }
  if (geometry === "torus") {
    const u = (index / safeCount) * TAU + hop * 0.8;
    const v = index * GOLDEN_ANGLE + hop * 0.5;
    const majorRadius = radius * 0.76;
    const tubeRadius = radius * 0.22;
    const ringRadius = majorRadius + tubeRadius * Math.cos(v);
    return {
      x: ringRadius * Math.cos(u),
      y: tubeRadius * Math.sin(v),
      z: ringRadius * Math.sin(u),
    };
  }
  if (geometry === "bipyramid") {
    const upperCount = Math.ceil(safeCount / 2);
    const lowerCount = Math.floor(safeCount / 2);
    const upper = index % 2 === 0;
    const ringIndex = Math.floor(index / 2);
    const ringCount = upper ? upperCount : lowerCount;
    const angle =
      (ringIndex / Math.max(1, ringCount)) * TAU +
      hop * 0.7 +
      (upper ? 0 : Math.PI / 2);
    return {
      x: Math.cos(angle) * radius * 0.82,
      y: (upper ? 1 : -1) * radius * 0.55,
      z: Math.sin(angle) * radius * 0.82,
    };
  }
  if (geometry === "grid") {
    const latitudeCount = Math.max(2, Math.min(safeCount, 5));
    const latitudeIndex = index % latitudeCount;
    const longitudeIndex = Math.floor(index / latitudeCount);
    const perLatitude = Math.ceil(safeCount / latitudeCount);
    const latitude = -Math.PI / 2 + (Math.PI * (latitudeIndex + 0.5)) / latitudeCount;
    const ringRadius = Math.cos(latitude) * radius;
    const longitude =
      (longitudeIndex / Math.max(1, perLatitude)) * TAU +
      hop * 0.45 +
      latitudeIndex * 0.35;
    return {
      x: Math.cos(longitude) * ringRadius,
      y: Math.sin(latitude) * radius,
      z: Math.sin(longitude) * ringRadius,
    };
  }
  const [dx, dy, dz] = fibonacciDirection(index, safeCount, hop * 1.618 + 0.4);
  return { x: dx * radius, y: dy * radius, z: dz * radius };
}

export function computeCanvas3DLayout(payload, effectId = DEFAULT_EFFECT_ID) {
  const nodes = Array.isArray(payload?.nodes) ? payload.nodes : [];
  const effect = canvas3dEffectById(effectId);
  const positions = {};
  if (!nodes.length) return positions;

  const center = nodes.find((node) => node.hop === 0) || nodes[0];
  const centerKey = nodeKey(center);
  positions[centerKey] = { x: 0, y: 0, z: 0, hop: 0 };

  const groups = new Map();
  for (const node of nodes) {
    const key = nodeKey(node);
    if (key === centerKey) continue;
    const hop = clamp(Math.round(Number(node.hop) || 1), 1, 4);
    if (!groups.has(hop)) groups.set(hop, []);
    groups.get(hop).push(node);
  }
  for (const list of groups.values()) {
    list.sort((first, second) => {
      const kindDiff =
        (KIND_ORDER[first.kind] ?? 9) - (KIND_ORDER[second.kind] ?? 9);
      if (kindDiff !== 0) return kindDiff;
      return nodeKey(first).localeCompare(nodeKey(second));
    });
  }

  if (effect.geometry === "helix") {
    const ordered = [];
    for (let hop = 1; hop <= 4; hop += 1) {
      for (const node of groups.get(hop) || []) ordered.push({ node, hop });
    }
    const total = ordered.length;
    ordered.forEach(({ node, hop }, index) => {
      const y = total > 1 ? (index / (total - 1) - 0.5) * 1.95 : 0.25;
      const strand = index % 2;
      const radius = 0.4 + Math.min(hop, 3) * 0.085;
      const theta = y * 2.7 + strand * Math.PI + hop * 0.28;
      positions[nodeKey(node)] = {
        x: Math.cos(theta) * radius,
        y,
        z: Math.sin(theta) * radius,
        hop,
      };
    });
  } else {
    for (let hop = 1; hop <= 4; hop += 1) {
      const list = groups.get(hop) || [];
      list.forEach((node, index) => {
        const pos = shapePosition(
          effect.geometry,
          index,
          list.length,
          hop,
          LAYER_RADII[hop],
        );
        positions[nodeKey(node)] = { ...pos, hop };
      });
    }
  }

  let maxRadius = 0;
  for (const pos of Object.values(positions)) {
    maxRadius = Math.max(maxRadius, Math.hypot(pos.x, pos.y, pos.z));
  }
  if (maxRadius > 0) {
    const scale = 1 / maxRadius;
    for (const pos of Object.values(positions)) {
      pos.x *= scale;
      pos.y *= scale;
      pos.z *= scale;
    }
  }
  return positions;
}

function parseColor(value, fallback = "#38BDF8") {
  const text = String(value ?? "").trim();
  const hexMatch = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(text);
  if (hexMatch) {
    const hex = hexMatch[1];
    const expanded =
      hex.length === 3
        ? hex
            .split("")
            .map((char) => `${char}${char}`)
            .join("")
        : hex;
    return [
      parseInt(expanded.slice(0, 2), 16),
      parseInt(expanded.slice(2, 4), 16),
      parseInt(expanded.slice(4, 6), 16),
    ];
  }
  const rgbMatch = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i.exec(text);
  if (rgbMatch) {
    return [
      clamp(Number(rgbMatch[1]) || 0, 0, 255),
      clamp(Number(rgbMatch[2]) || 0, 0, 255),
      clamp(Number(rgbMatch[3]) || 0, 0, 255),
    ];
  }
  return parseColor(fallback, "#38BDF8");
}

function rgba(value, alpha) {
  const [red, green, blue] = parseColor(value);
  return `rgba(${Math.round(red)}, ${Math.round(green)}, ${Math.round(blue)}, ${clamp(Number(alpha) || 0, 0, 1).toFixed(3)})`;
}

function mixColor(first, second, amount) {
  const [r1, g1, b1] = parseColor(first);
  const [r2, g2, b2] = parseColor(second);
  const ratio = clamp(Number(amount) || 0, 0, 1);
  return `rgb(${Math.round(r1 + (r2 - r1) * ratio)}, ${Math.round(g1 + (g2 - g1) * ratio)}, ${Math.round(b1 + (b2 - b1) * ratio)})`;
}

function liftColor(value, minLuminance = 0.2) {
  const [red, green, blue] = parseColor(value);
  const luminance = (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255;
  if (luminance >= minLuminance) {
    return `rgb(${Math.round(red)}, ${Math.round(green)}, ${Math.round(blue)})`;
  }
  const amount = clamp((minLuminance - luminance) / (1 - luminance), 0, 1);
  return `rgb(${Math.round(red + (255 - red) * amount)}, ${Math.round(green + (255 - green) * amount)}, ${Math.round(blue + (255 - blue) * amount)})`;
}

function fallbackNodeColor(node, palette) {
  const colors = Array.isArray(palette?.colors)
    ? palette.colors
    : ["#38BDF8", "#818CF8", "#34D399"];
  if (node?.kind === "Judgment") return colors[0] || "#38BDF8";
  if (node?.kind === "Law") return colors[1] || "#818CF8";
  return colors[2] || "#34D399";
}

function makeStars(count, seed = 7) {
  let state = seed >>> 0;
  const random = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
  return Array.from({ length: Math.max(0, count) }, () => ({
    x: random(),
    y: random(),
    size: 0.45 + random() * 1.45,
    depth: 0.4 + random() * 1.6,
    phase: random() * TAU,
    speed: 0.5 + random() * 1.2,
  }));
}

function fallbackLabel(node) {
  return String(node?.label || node?.title || node?.id || "節點");
}

/**
 * Mount a dependency-free Canvas 2D 3D graph view.
 * Returns a cleanup function; caller owns disposing on rerender/unmount.
 */
export function mountCanvas3DGraph(stage, payload, options = {}) {
  const canvas = stage?.querySelector?.("[data-graph-canvas3d-canvas]");
  const ctx = canvas?.getContext?.("2d");
  if (!canvas || !ctx) {
    throw new Error("瀏覽器無法建立 Canvas 2D 環境。");
  }
  const effect = canvas3dEffectById(
    options.effect?.id || options.effectId || DEFAULT_EFFECT_ID,
  );
  const palette = options.palette || {
    bg: "#0F172A",
    text: "#F8FAFC",
    colors: ["#38BDF8", "#818CF8", "#34D399"],
  };
  const nodes = Array.isArray(payload?.nodes) ? payload.nodes : [];
  const rawEdges = Array.isArray(payload?.edges) ? payload.edges : [];
  const positions = computeCanvas3DLayout(payload, effect.id);
  const centerKey = nodeKey(payload?.center || nodes.find((node) => node.hop === 0) || nodes[0] || {});

  const items = nodes.map((node, index) => {
    const key = nodeKey(node);
    const isCenter = key === centerKey || node.hop === 0;
    const rawColor =
      typeof options.colorForNode === "function"
        ? options.colorForNode(node)
        : fallbackNodeColor(node, palette);
    return {
      index,
      node,
      key,
      pos: positions[key] || { x: 0, y: 0, z: 0 },
      isCenter,
      color: liftColor(rawColor || fallbackNodeColor(node, palette), 0.22),
      label:
        typeof options.label === "function"
          ? String(options.label(node) || "")
          : fallbackLabel(node),
      subtitle:
        typeof options.subtitle === "function"
          ? String(options.subtitle(node) || "")
          : "",
      radiusBase: isCenter
        ? 29
        : node.kind === "Law"
          ? 16.5
          : node.kind === "Judgment"
            ? 13
            : 14.5,
    };
  });
  const itemByKey = new Map(items.map((item) => [item.key, item]));
  const edges = rawEdges
    .map((edge, index) => ({ ...edge, index }))
    .filter((edge) => itemByKey.has(edge.source) && itemByKey.has(edge.target));
  const adjacency = new Map(items.map((item) => [item.key, new Set()]));
  for (const edge of edges) {
    adjacency.get(edge.source)?.add(edge.target);
    adjacency.get(edge.target)?.add(edge.source);
  }
  const stars = makeStars(effect.stars || 0, 7);
  const tooltipEl = stage.querySelector("[data-graph-canvas3d-tooltip]");
  const focusBar = stage.querySelector("[data-graph-canvas3d-focus]");
  const focusText = stage.querySelector("[data-graph-canvas3d-focus-text]");
  const recenterBtn = stage.querySelector("[data-graph-canvas3d-recenter]");
  const clearBtn = stage.querySelector("[data-graph-canvas3d-clear]");
  const fontFamily = '"PingFang TC", "Noto Sans TC", "Microsoft JhengHei", sans-serif';

  const pointers = new Map();
  let disposed = false;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let rx = Number.isFinite(effect.tiltX) ? effect.tiltX : -0.25;
  let ry = Number.isFinite(effect.yaw) ? effect.yaw : 0.15;
  let zoom = 1;
  let selectedKey = null;
  let hoverKey = null;
  let projected = [];
  let projectedByKey = new Map();
  let dragMoved = 0;
  let gestureMoved = false;
  let lastClickKey = null;
  let lastClickAt = 0;
  let rafId = 0;
  let frameTime = 0;
  let startAt = 0;
  let lastFrame = 0;
  let stopped = false;
  const still =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const nowMs = () =>
    typeof performance !== "undefined" && typeof performance.now === "function"
      ? performance.now()
      : Date.now();

  function hideTooltip() {
    if (tooltipEl) {
      tooltipEl.hidden = true;
      tooltipEl.textContent = "";
    }
  }

  function showTooltip(item, clientX, clientY) {
    if (!tooltipEl || !item) {
      hideTooltip();
      return;
    }
    const text =
      typeof options.tooltip === "function"
        ? options.tooltip(item.node)
        : String(item.node?.title || item.label || "");
    if (!text) {
      hideTooltip();
      return;
    }
    tooltipEl.textContent = text;
    tooltipEl.hidden = false;
    const stageRect = stage.getBoundingClientRect();
    const tipRect = tooltipEl.getBoundingClientRect();
    let left = clientX - stageRect.left + 14;
    let top = clientY - stageRect.top + 14;
    if (left + tipRect.width > width - 8) {
      left = clientX - stageRect.left - tipRect.width - 14;
    }
    if (top + tipRect.height > height - 8) {
      top = clientY - stageRect.top - tipRect.height - 14;
    }
    tooltipEl.style.left = `${Math.round(clamp(left, 8, Math.max(8, width - tipRect.width - 8)))}px`;
    tooltipEl.style.top = `${Math.round(clamp(top, 8, Math.max(8, height - tipRect.height - 8)))}px`;
  }

  function hitTestClient(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const x = (clientX - rect.left) * (width / rect.width);
    const y = (clientY - rect.top) * (height / rect.height);
    let best = null;
    for (const point of projected) {
      if (!point) continue;
      const distance = Math.hypot(point.px - x, point.py - y);
      if (distance <= point.r + 8 && (!best || point.pz > best.pz)) {
        best = point;
      }
    }
    return best;
  }

  function updateFocusBar() {
    if (!focusBar) return;
    if (!selectedKey) {
      focusBar.hidden = true;
      if (focusText) focusText.textContent = "";
      return;
    }
    const item = itemByKey.get(selectedKey);
    if (!item) {
      selectedKey = null;
      focusBar.hidden = true;
      return;
    }
    const neighborCount = adjacency.get(selectedKey)?.size || 0;
    if (focusText) {
      focusText.textContent = `聚焦：${item.label} · 相鄰 ${neighborCount} 個節點`;
    }
    if (recenterBtn) recenterBtn.hidden = typeof options.onNodeActivate !== "function";
    focusBar.hidden = false;
  }

  function setFocus(key) {
    const next = key && itemByKey.has(key) ? key : null;
    if (next === selectedKey) return;
    selectedKey = next;
    hoverKey = null;
    hideTooltip();
    updateFocusBar();
    if (still) draw(nowMs());
  }

  function makeProjection() {
    const cosY = Math.cos(ry);
    const sinY = Math.sin(ry);
    const cosX = Math.cos(rx);
    const sinX = Math.sin(rx);
    const minDim = Math.min(width, height);
    const fit = (minDim / 760) * zoom;
    const radiusFit = (minDim / 720) * zoom;

    const project = (nx, ny, nz) => {
      const x = nx * WORLD_RADIUS;
      const y = ny * WORLD_RADIUS;
      const z = nz * WORLD_RADIUS;
      const x1 = x * cosY + z * sinY;
      const z1 = z * cosY - x * sinY;
      const y1 = y * cosX - z1 * sinX;
      const z2 = y * sinX + z1 * cosX;
      const persp = FOCAL_LENGTH / Math.max(240, FOCAL_LENGTH - z2);
      return {
        px: width / 2 + x1 * persp * fit,
        py: height / 2 + y1 * persp * fit,
        pz: z2,
        persp,
      };
    };

    const projectedItems = items.map((item) => {
      const point = project(item.pos.x, item.pos.y, item.pos.z);
      return {
        ...item,
        ...point,
        r: clamp(item.radiusBase * radiusFit * point.persp, 5.5, 46),
      };
    });
    projected = projectedItems;
    projectedByKey = new Map(projectedItems.map((point) => [point.key, point]));
    return { project, projectedItems, radiusFit, minDim };
  }

  function drawStars(time) {
    if (!stars.length) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const star of stars) {
      const x = (((star.x + ry * 0.11 * star.depth) % 1) + 1) % 1;
      const twinkle =
        0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * star.speed + star.phase));
      ctx.fillStyle = rgba(effect.starColor || "#dbeeff", 0.16 + twinkle * 0.46);
      ctx.beginPath();
      ctx.arc(x * width, star.y * height, star.size * twinkle, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawAurora(time) {
    if (!effect.aurora) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";
    const layers = [
      {
        base: 0.22,
        amp: 0.055,
        freq: 1.9,
        color: effect.accent,
        widths: [46, 22, 8],
        alphas: [0.035, 0.06, 0.12],
        speed: 0.25,
      },
      {
        base: 0.42,
        amp: 0.045,
        freq: 2.4,
        color: effect.accent2,
        widths: [38, 18, 6],
        alphas: [0.025, 0.045, 0.09],
        speed: -0.18,
      },
    ];
    for (const layer of layers) {
      for (let pass = 0; pass < layer.widths.length; pass += 1) {
        ctx.beginPath();
        const steps = 40;
        for (let step = 0; step <= steps; step += 1) {
          const normalized = step / steps;
          const x = normalized * width;
          const y =
            height *
            (layer.base +
              Math.sin(
                normalized * Math.PI * 2 * layer.freq +
                  time * layer.speed +
                  pass * 0.25,
              ) *
                layer.amp +
              Math.sin(normalized * Math.PI * 5 + time * layer.speed * 0.7) *
                layer.amp *
                0.28);
          if (step === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = rgba(layer.color, layer.alphas[pass]);
        ctx.lineWidth = layer.widths[pass];
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawOrbitRings(project, time) {
    if (!effect.rings?.length) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    effect.rings.forEach((ring, ringIndex) => {
      const points = [];
      for (let step = 0; step <= 72; step += 1) {
        const angle = (step / 72) * TAU;
        let x = Math.cos(angle) * ring.r;
        let y = 0;
        let z = Math.sin(angle) * ring.r;
        [x, y, z] = rotateXPoint(x, y, z, ring.tiltX || 0);
        [x, y, z] = rotateZPoint(x, y, z, ring.tiltZ || 0);
        points.push(project(x, y, z));
      }
      const pulse = 0.86 + 0.14 * Math.sin(time * 1.2 + ringIndex * 1.7);
      ctx.beginPath();
      points.forEach((point, index) => {
        if (index === 0) ctx.moveTo(point.px, point.py);
        else ctx.lineTo(point.px, point.py);
      });
      ctx.closePath();
      ctx.strokeStyle = rgba(
        ring.color || effect.accent,
        (ring.alpha ?? 0.14) * pulse,
      );
      ctx.lineWidth = ring.width ?? 1;
      ctx.setLineDash(ring.dash || []);
      ctx.stroke();
    });
    ctx.restore();
  }

  function drawFloorGrid(project) {
    if (!effect.floorGrid) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = rgba(effect.accent, 0.1);
    ctx.lineWidth = 1;
    const extent = 1.3;
    const steps = 8;
    const floorY = 1.18;
    for (let index = 0; index <= steps; index += 1) {
      const value = -extent + (extent * 2 * index) / steps;
      const first = project(value, floorY, -extent);
      const second = project(value, floorY, extent);
      ctx.beginPath();
      ctx.moveTo(first.px, first.py);
      ctx.lineTo(second.px, second.py);
      ctx.stroke();
      const third = project(-extent, floorY, value);
      const fourth = project(extent, floorY, value);
      ctx.beginPath();
      ctx.moveTo(third.px, third.py);
      ctx.lineTo(fourth.px, fourth.py);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawPulse(project, time) {
    if (!effect.pulse) return;
    const centerItem = items.find((item) => item.isCenter) || items[0];
    if (!centerItem) return;
    const center = project(centerItem.pos.x, centerItem.pos.y, centerItem.pos.z);
    const unit = Math.min(width, height) / 720;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let index = 0; index < 3; index += 1) {
      const phase = (((time * 0.28 + index / 3) % 1) + 1) % 1;
      ctx.beginPath();
      ctx.arc(center.px, center.py, unit * (20 + phase * 120), 0, TAU);
      ctx.strokeStyle = rgba(effect.accent, (1 - phase) * 0.22);
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawParticle(color, x1, y1, x2, y2, progress, size, alpha, seed) {
    const px = x1 + (x2 - x1) * progress;
    const py = y1 + (y2 - y1) * progress;
    const style = effect.particleStyle;
    const radius = Math.max(1.15, size);
    const tailLength =
      style === "streak" ? 0.14 : style === "comet" ? 0.075 : 0;
    if (tailLength > 0 && progress > 0.004) {
      const tailStart = Math.max(0, progress - tailLength);
      const sx = x1 + (x2 - x1) * tailStart;
      const sy = y1 + (y2 - y1) * tailStart;
      ctx.strokeStyle = rgba(
        color,
        alpha * (style === "streak" ? 0.46 : 0.36),
      );
      ctx.lineWidth = radius * (style === "streak" ? 0.72 : 0.5);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(px, py);
      ctx.stroke();
    }
    ctx.fillStyle = rgba(color, 0.22 * alpha);
    ctx.beginPath();
    ctx.arc(px, py, radius * 2.6, 0, TAU);
    ctx.fill();
    if (style === "spark") {
      const twinkle = 0.55 + 0.45 * Math.sin(frameTime * 5.5 + seed * 7.1);
      ctx.strokeStyle = rgba("#FFFFFF", alpha * twinkle * 0.85);
      ctx.lineWidth = Math.max(0.7, radius * 0.35);
      ctx.beginPath();
      ctx.moveTo(px - radius * 2.5 * twinkle, py);
      ctx.lineTo(px + radius * 2.5 * twinkle, py);
      ctx.moveTo(px, py - radius * 2.5 * twinkle);
      ctx.lineTo(px, py + radius * 2.5 * twinkle);
      ctx.stroke();
      ctx.fillStyle = rgba(color, alpha * twinkle);
      ctx.beginPath();
      ctx.arc(px, py, radius * 1.2, 0, TAU);
      ctx.fill();
      ctx.fillStyle = rgba("#FFFFFF", alpha * twinkle);
      ctx.beginPath();
      ctx.arc(px, py, radius * 0.55, 0, TAU);
      ctx.fill();
      return;
    }
    if (style === "diamond") {
      const angle = Math.atan2(y2 - y1, x2 - x1) + Math.PI / 4;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const points = [
        [radius * 1.8, 0],
        [0, radius * 1.8],
        [-radius * 1.8, 0],
        [0, -radius * 1.8],
      ];
      ctx.beginPath();
      points.forEach(([dx, dy], index) => {
        const x = px + dx * cos - dy * sin;
        const y = py + dx * sin + dy * cos;
        if (index === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.fillStyle = rgba(color, 0.8 * alpha);
      ctx.fill();
      ctx.strokeStyle = rgba("#FFFFFF", 0.7 * alpha);
      ctx.lineWidth = 0.8;
      ctx.stroke();
      return;
    }
    if (style === "bead") {
      ctx.strokeStyle = rgba(color, 0.8 * alpha);
      ctx.lineWidth = Math.max(0.8, radius * 0.35);
      ctx.beginPath();
      ctx.arc(px, py, radius * 1.15, 0, TAU);
      ctx.stroke();
    } else {
      ctx.fillStyle = rgba(color, 0.55 * alpha);
      ctx.beginPath();
      ctx.arc(px, py, radius * 1.35, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = rgba("#FFFFFF", 0.9 * alpha);
    ctx.beginPath();
    ctx.arc(px, py, radius * 0.72, 0, TAU);
    ctx.fill();
  }

  function drawEdges(focusKey, time) {
    ctx.save();
    ctx.lineCap = "round";
    for (const edge of edges) {
      const source = projectedByKey.get(edge.source);
      const target = projectedByKey.get(edge.target);
      if (!source || !target) continue;
      const isCites = edge.kind === "CITES";
      const connected = !focusKey || edge.source === focusKey || edge.target === focusKey;
      const alpha = connected ? (focusKey ? effect.edgeAlpha + 0.12 : effect.edgeAlpha) : 0.045;
      const color = isCites ? effect.accent : effect.accent2;
      const dx = target.px - source.px;
      const dy = target.py - source.py;
      const distance = Math.hypot(dx, dy);
      if (distance < 1) continue;
      const ux = dx / distance;
      const uy = dy / distance;
      const trimStart = Math.min(source.r * 0.92, distance * 0.32);
      const trimEnd = Math.min(target.r * 0.92, distance * 0.32);
      const x1 = source.px + ux * trimStart;
      const y1 = source.py + uy * trimStart;
      const x2 = target.px - ux * trimEnd;
      const y2 = target.py - uy * trimEnd;
      if (Math.hypot(x2 - x1, y2 - y1) < 1) continue;

      ctx.globalCompositeOperation = "lighter";
      ctx.setLineDash(isCites ? [] : [3, 5]);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = rgba(color, alpha * (focusKey ? 0.22 : 0.2));
      ctx.lineWidth = connected ? 3.2 : 1.4;
      ctx.stroke();
      ctx.strokeStyle = rgba(color, alpha);
      ctx.lineWidth = connected ? (focusKey ? 1.35 : isCites ? 1.15 : 1) : 0.7;
      ctx.stroke();
      ctx.setLineDash([]);

      if (
        !connected ||
        still ||
        !effect.particleCount ||
        effect.particleCount <= 0
      ) {
        continue;
      }
      const depthScale = (source.persp + target.persp) / 2;
      for (let index = 0; index < effect.particleCount; index += 1) {
        const progress =
          (((time * effect.particleSpeed + edge.index * 0.137 + index / effect.particleCount) %
            1) +
            1) %
          1;
        drawParticle(
          color,
          x1,
          y1,
          x2,
          y2,
          progress,
          effect.particleSize * depthScale,
          focusKey ? 0.95 : 0.74,
          edge.index + index * 0.37,
        );
      }
    }
    ctx.restore();
  }

  function drawNode(point, nearKeys, focusKey) {
    const inFocus = !focusKey || nearKeys.has(point.key);
    const alpha = inFocus ? clamp(0.78 + point.pz / 520, 0.72, 1) : 0.14;
    const color = point.color;
    const hovered = point.key === hoverKey;
    const selected = point.key === selectedKey;

    ctx.save();
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = alpha;

    const haloRadius = Math.max(3, point.r * effect.halo);
    const halo = ctx.createRadialGradient(
      point.px,
      point.py,
      point.r * 0.55,
      point.px,
      point.py,
      haloRadius,
    );
    halo.addColorStop(0, rgba(color, 0.42));
    halo.addColorStop(0.55, rgba(color, 0.16));
    halo.addColorStop(1, rgba(color, 0));
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(point.px, point.py, haloRadius, 0, TAU);
    ctx.fill();

    if (effect.facets) {
      ctx.beginPath();
      for (let side = 0; side < 6; side += 1) {
        const angle = (side / 6) * TAU + Math.PI / 6;
        const x = point.px + Math.cos(angle) * point.r * 1.55;
        const y = point.py + Math.sin(angle) * point.r * 1.55;
        if (side === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = rgba(color, 0.34);
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    const body = ctx.createRadialGradient(
      point.px - point.r * 0.35,
      point.py - point.r * 0.4,
      point.r * 0.08,
      point.px,
      point.py,
      point.r,
    );
    body.addColorStop(0, "#ffffff");
    body.addColorStop(0.28, liftColor(color, 0.55));
    body.addColorStop(0.62, color);
    body.addColorStop(1, mixColor(color, "#070b1c", 0.72));
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.arc(point.px, point.py, point.r, 0, TAU);
    ctx.fill();

    if (effect.nodeRing || hovered || selected) {
      const highlighted = hovered || selected;
      ctx.strokeStyle = rgba(
        highlighted ? "#FFFFFF" : effect.accent,
        highlighted ? 0.85 : 0.35,
      );
      ctx.lineWidth = highlighted ? 1.6 : 1;
      ctx.beginPath();
      ctx.arc(point.px, point.py, point.r * (highlighted ? 1.45 : 1.28), 0, TAU);
      ctx.stroke();
    }
    if (point.isCenter) {
      ctx.strokeStyle = rgba(effect.accent2, 0.5);
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 4]);
      ctx.beginPath();
      ctx.arc(point.px, point.py, point.r * 1.9, 0, TAU);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.restore();
  }

  function drawLabels(sortedPoints, nearKeys, focusKey) {
    const labelPriority = (point) => {
      if (point.key === hoverKey) return -3;
      if (point.key === selectedKey) return -2;
      if (point.isCenter) return -1;
      if (focusKey && nearKeys.has(point.key)) return 0;
      return 1;
    };
    const ordered = sortedPoints.slice().sort((first, second) => {
      const priorityDiff = labelPriority(first) - labelPriority(second);
      if (priorityDiff !== 0) return priorityDiff;
      return second.pz - first.pz;
    });
    const occupied = [];
    for (const point of ordered) {
      const inFocus = !focusKey || nearKeys.has(point.key);
      const important =
        point.key === hoverKey ||
        point.key === selectedKey ||
        point.isCenter;
      if (!inFocus && !important) continue;
      const fontSize = point.isCenter ? 13 : 11;
      const weight = point.isCenter ? 600 : 500;
      ctx.save();
      ctx.font = `${weight} ${fontSize}px ${fontFamily}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineJoin = "round";
      const labelY = point.py + point.r + (point.isCenter ? 17 : 15);
      const textWidth = ctx.measureText(point.label).width;
      const box = {
        left: point.px - textWidth / 2 - 4,
        right: point.px + textWidth / 2 + 4,
        top: labelY - fontSize,
        bottom: labelY + fontSize,
      };
      const overlaps = occupied.some(
        (other) =>
          !(
            box.right < other.left ||
            box.left > other.right ||
            box.bottom < other.top ||
            box.top > other.bottom
          ),
      );
      if (overlaps && !important) {
        ctx.restore();
        continue;
      }
      ctx.globalAlpha = inFocus ? 1 : 0.28;
      ctx.lineWidth = point.isCenter ? 3.2 : 2.6;
      ctx.strokeStyle = rgba(effect.bgOuter, 0.88);
      ctx.strokeText(point.label, point.px, labelY);
      ctx.fillStyle = "#EEF3FF";
      ctx.fillText(point.label, point.px, labelY);
      if (important && point.subtitle) {
        ctx.font = `400 9.5px ${fontFamily}`;
        ctx.lineWidth = 2.4;
        ctx.strokeStyle = rgba(effect.bgOuter, 0.82);
        ctx.strokeText(point.subtitle, point.px, labelY + 11);
        ctx.fillStyle = "rgba(238, 243, 255, 0.7)";
        ctx.fillText(point.subtitle, point.px, labelY + 11);
        box.bottom = labelY + 22;
      }
      occupied.push(box);
      ctx.restore();
    }
  }

  function drawScan(time) {
    if (!effect.scan) return;
    const ratio = still ? 0.35 : (((time * 0.11) % 1) + 1) % 1;
    const y = ratio * height;
    ctx.save();
    const band = ctx.createLinearGradient(0, y - 28, 0, y + 28);
    band.addColorStop(0, rgba(effect.accent, 0));
    band.addColorStop(0.5, rgba(effect.accent, 0.14));
    band.addColorStop(1, rgba(effect.accent, 0));
    ctx.fillStyle = band;
    ctx.fillRect(0, y - 28, width, 56);
    ctx.fillStyle = rgba(effect.accent, 0.32);
    ctx.fillRect(0, y, width, 1);
    ctx.restore();
  }

  function draw(now) {
    if (!width || !height) return;
    frameTime = still ? 0 : Math.max(0, ((now ?? nowMs()) - startAt) / 1000);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, width, height);

    const background = ctx.createRadialGradient(
      width / 2,
      height / 2,
      0,
      width / 2,
      height / 2,
      Math.max(width, height) * 0.72,
    );
    background.addColorStop(0, effect.bgCenter);
    background.addColorStop(1, effect.bgOuter);
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, width, height);

    drawStars(frameTime);
    drawAurora(frameTime);

    const { project, projectedItems } = makeProjection();
    drawFloorGrid(project);
    drawOrbitRings(project, frameTime);
    drawPulse(project, frameTime);

    const focusKey =
      selectedKey && projectedByKey.has(selectedKey) ? selectedKey : null;
    const nearKeys = focusKey
      ? new Set([focusKey, ...(adjacency.get(focusKey) || [])])
      : null;
    drawEdges(focusKey, frameTime);

    const sorted = projectedItems.slice().sort((first, second) => first.pz - second.pz);
    for (const point of sorted) {
      drawNode(point, nearKeys || new Set(), focusKey);
    }
    drawLabels(sorted, nearKeys || new Set(), focusKey);
    drawScan(frameTime);
  }

  function resizeCanvas() {
    const rect = stage.getBoundingClientRect();
    const nextWidth = Math.max(
      1,
      Math.round(canvas.clientWidth || rect.width || 960),
    );
    const nextHeight = Math.max(
      1,
      Math.round(canvas.clientHeight || rect.height || 560),
    );
    const nextDpr = clamp(window.devicePixelRatio || 1, 1, 2);
    if (
      nextWidth === width &&
      nextHeight === height &&
      nextDpr === dpr
    ) {
      return;
    }
    width = nextWidth;
    height = nextHeight;
    dpr = nextDpr;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (still) draw(nowMs());
  }

  function updateHover(event) {
    if (pointers.size || gestureMoved) return;
    const hit = hitTestClient(event.clientX, event.clientY);
    const nextKey = hit?.key || null;
    if (nextKey !== hoverKey) {
      hoverKey = nextKey;
      if (still) draw(nowMs());
    }
    canvas.style.cursor = nextKey ? "pointer" : "grab";
    if (hit) showTooltip(hit, event.clientX, event.clientY);
    else hideTooltip();
  }

  function onPointerDown(event) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.preventDefault();
    try {
      canvas.focus({ preventScroll: true });
    } catch (error) {
      canvas.focus();
    }
    try {
      canvas.setPointerCapture?.(event.pointerId);
    } catch (error) {
      /* pointer capture is best effort */
    }
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    hoverKey = null;
    if (pointers.size === 1) {
      dragMoved = 0;
      gestureMoved = false;
    } else {
      gestureMoved = true;
    }
    canvas.classList.add("is-dragging");
    canvas.style.cursor = "grabbing";
    hideTooltip();
  }

  function onPointerMove(event) {
    const previous = pointers.get(event.pointerId);
    if (!previous) {
      updateHover(event);
      return;
    }
    const next = { x: event.clientX, y: event.clientY };
    if (pointers.size >= 2) {
      const other = [...pointers.entries()].find(
        ([pointerId]) => pointerId !== event.pointerId,
      )?.[1];
      if (other) {
        const previousDistance = Math.hypot(
          previous.x - other.x,
          previous.y - other.y,
        );
        const nextDistance = Math.hypot(next.x - other.x, next.y - other.y);
        if (previousDistance > 0 && nextDistance > 0) {
          zoom = clamp(zoom * (nextDistance / previousDistance), 0.42, 3.4);
        }
      }
      gestureMoved = true;
    } else {
      const dx = next.x - previous.x;
      const dy = next.y - previous.y;
      dragMoved += Math.abs(dx) + Math.abs(dy);
      if (dragMoved > 3) {
        gestureMoved = true;
        ry += dx * 0.006;
        rx = clamp(rx + dy * 0.006, -1.45, 1.45);
      }
    }
    pointers.set(event.pointerId, next);
    hideTooltip();
    if (still) draw(nowMs());
  }

  function onPointerUp(event) {
    if (!pointers.has(event.pointerId)) return;
    pointers.delete(event.pointerId);
    try {
      canvas.releasePointerCapture?.(event.pointerId);
    } catch (error) {
      /* pointer capture is best effort */
    }
    if (pointers.size === 0) {
      canvas.classList.remove("is-dragging");
      canvas.style.cursor = hoverKey ? "pointer" : "grab";
      if (!gestureMoved && event.type === "pointerup") {
        const hit = hitTestClient(event.clientX, event.clientY);
        const clickedAt = nowMs();
        if (hit) {
          if (hit.key === lastClickKey && clickedAt - lastClickAt < 360) {
            lastClickKey = null;
            lastClickAt = 0;
            if (typeof options.onNodeActivate === "function") {
              options.onNodeActivate(hit.node);
            }
          } else {
            lastClickKey = hit.key;
            lastClickAt = clickedAt;
            setFocus(selectedKey === hit.key ? null : hit.key);
          }
        } else {
          lastClickKey = null;
          lastClickAt = 0;
          setFocus(null);
        }
      }
      dragMoved = 0;
      gestureMoved = false;
    }
    if (still) draw(nowMs());
  }

  function onPointerCancel(event) {
    if (!pointers.has(event.pointerId)) return;
    pointers.delete(event.pointerId);
    if (pointers.size === 0) {
      canvas.classList.remove("is-dragging");
      canvas.style.cursor = "grab";
      gestureMoved = false;
      dragMoved = 0;
    }
    if (still) draw(nowMs());
  }

  function onPointerLeave() {
    if (pointers.size) return;
    hoverKey = null;
    canvas.style.cursor = "grab";
    hideTooltip();
    if (still) draw(nowMs());
  }

  function onWheel(event) {
    event.preventDefault();
    zoom = clamp(zoom * Math.exp(-event.deltaY * 0.001), 0.42, 3.4);
    hoverKey = null;
    hideTooltip();
    if (still) draw(nowMs());
  }

  function onKeyDown(event) {
    if (event.target !== canvas) return;
    lastClickKey = null;
    lastClickAt = 0;
    let handled = true;
    if (event.key === "ArrowLeft") ry -= event.shiftKey ? 0.25 : 0.08;
    else if (event.key === "ArrowRight") ry += event.shiftKey ? 0.25 : 0.08;
    else if (event.key === "ArrowUp") rx = clamp(rx - (event.shiftKey ? 0.2 : 0.06), -1.45, 1.45);
    else if (event.key === "ArrowDown") rx = clamp(rx + (event.shiftKey ? 0.2 : 0.06), -1.45, 1.45);
    else if (event.key === "+" || event.key === "=") zoom = clamp(zoom * 1.1, 0.42, 3.4);
    else if (event.key === "-" || event.key === "_") zoom = clamp(zoom / 1.1, 0.42, 3.4);
    else if (event.key === "Escape") setFocus(null);
    else if (event.key === "Enter" && selectedKey) {
      const item = itemByKey.get(selectedKey);
      if (item && typeof options.onNodeActivate === "function") {
        options.onNodeActivate(item.node);
      }
    } else handled = false;
    if (handled) {
      event.preventDefault();
      if (still) draw(nowMs());
    }
  }

  function onRecenter(event) {
    event.preventDefault();
    if (!selectedKey || typeof options.onNodeActivate !== "function") return;
    const item = itemByKey.get(selectedKey);
    if (item) options.onNodeActivate(item.node);
  }

  function onClearFocus(event) {
    event.preventDefault();
    setFocus(null);
  }

  function frame(now) {
    if (disposed || stopped) return;
    const delta = Math.min(64, Math.max(0, now - lastFrame));
    lastFrame = now;
    if (!pointers.size && !selectedKey && !hoverKey && !still) {
      ry += effect.spin * (delta / 1000);
    }
    draw(now);
    if (!still) rafId = requestAnimationFrame(frame);
  }

  const resizeObserver =
    typeof ResizeObserver !== "undefined"
      ? new ResizeObserver(() => resizeCanvas())
      : null;
  resizeObserver?.observe(stage);
  window.addEventListener("resize", resizeCanvas);
  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", onPointerUp);
  canvas.addEventListener("pointercancel", onPointerCancel);
  canvas.addEventListener("pointerleave", onPointerLeave);
  canvas.addEventListener("wheel", onWheel, { passive: false });
  canvas.addEventListener("keydown", onKeyDown);
  recenterBtn?.addEventListener("click", onRecenter);
  clearBtn?.addEventListener("click", onClearFocus);

  startAt = nowMs();
  lastFrame = startAt;
  resizeCanvas();
  draw(startAt);
  updateFocusBar();
  if (!still) rafId = requestAnimationFrame(frame);

  return () => {
    if (disposed) return;
    disposed = true;
    stopped = true;
    if (rafId) cancelAnimationFrame(rafId);
    resizeObserver?.disconnect();
    window.removeEventListener("resize", resizeCanvas);
    canvas.removeEventListener("pointerdown", onPointerDown);
    canvas.removeEventListener("pointermove", onPointerMove);
    canvas.removeEventListener("pointerup", onPointerUp);
    canvas.removeEventListener("pointercancel", onPointerCancel);
    canvas.removeEventListener("pointerleave", onPointerLeave);
    canvas.removeEventListener("wheel", onWheel);
    canvas.removeEventListener("keydown", onKeyDown);
    recenterBtn?.removeEventListener("click", onRecenter);
    clearBtn?.removeEventListener("click", onClearFocus);
    pointers.clear();
    hideTooltip();
  };
}
