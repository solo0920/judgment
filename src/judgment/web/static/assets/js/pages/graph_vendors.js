import { escapeHtml } from "../utils.js";

export const VENDOR_SCRIPT_URLS = {
  echarts: "assets/vendor/echarts.min.js",
  vis: "assets/vendor/vis-network.min.js",
  g6: "assets/vendor/g6.min.js",
  three: "assets/vendor/3d-force-graph.min.js",
};

const VENDOR_GLOBALS = {
  echarts: "echarts",
  vis: "vis",
  g6: "G6",
  three: "ForceGraph3D",
};

const vendorLoadPromises = new Map();

function vendorScriptUrl(relativePath) {
  try {
    const base = document.baseURI || window.location.href;
    const url = new URL(`./${relativePath}`, base);
    url.hash = "";
    return url.href;
  } catch (error) {
    return `./${relativePath}`;
  }
}

export function loadVendorScript(packageId) {
  const relativePath = VENDOR_SCRIPT_URLS[packageId];
  const globalName = VENDOR_GLOBALS[packageId];
  if (!relativePath || !globalName) {
    return Promise.reject(new Error(`未登錄的圖形套件：${packageId}`));
  }
  const existing = window[globalName];
  if (existing) return Promise.resolve(existing);
  if (!vendorLoadPromises.has(packageId)) {
    const promise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = vendorScriptUrl(relativePath);
      script.async = true;
      script.dataset.graphVendor = packageId;
      script.addEventListener("load", () => {
        const library = window[globalName];
        if (library) {
          resolve(library);
          return;
        }
        vendorLoadPromises.delete(packageId);
        script.remove();
        reject(new Error(`套件 ${packageId} 載入後找不到全域物件 ${globalName}。`));
      });
      script.addEventListener("error", () => {
        vendorLoadPromises.delete(packageId);
        script.remove();
        reject(new Error(`無法載入套件 ${packageId}（${relativePath}）。`));
      });
      document.head.appendChild(script);
    });
    vendorLoadPromises.set(packageId, promise);
  }
  return vendorLoadPromises.get(packageId);
}

export function graphThemeColors() {
  const styles = getComputedStyle(document.documentElement);
  const read = (name, fallback) => styles.getPropertyValue(name).trim() || fallback;
  return {
    ink: read("--ink", "#171717"),
    muted: read("--muted", "#666666"),
    surface: read("--surface", "#ffffff"),
    bg: read("--bg-soft", "#fafafa"),
    law: "#d97706",
    article: "#0d9488",
    judgment: "#7c3aed",
  };
}

function paletteFor(options) {
  return (
    options.palette || {
      bg: "#0F172A",
      text: "#F8FAFC",
      edge: "rgba(148, 163, 184, 0.35)",
      colors: ["#38BDF8", "#818CF8", "#34D399"],
    }
  );
}

function nodeColor(node, options) {
  if (typeof options?.colorForNode === "function") {
    const resolved = options.colorForNode(node);
    if (resolved) return resolved;
  }
  const palette = paletteFor(options);
  const hop = Math.max(0, Number(node?.hop) || 0);
  const index = hop <= 0 ? 0 : hop === 1 ? 1 : 2;
  return palette.colors[Math.min(index, palette.colors.length - 1)];
}

function edgeRgb(value) {
  const match = String(value || "").match(/rgba?\(([^)]+)\)/i);
  if (!match) return value;
  const parts = match[1].split(",").map((part) => part.trim());
  if (parts.length < 3) return value;
  return `rgb(${parts[0]}, ${parts[1]}, ${parts[2]})`;
}

function edgeAlpha(value, fallback = 0.35) {
  const match = String(value || "").match(/rgba?\(([^)]+)\)/i);
  if (!match) return fallback;
  const parts = match[1].split(",").map((part) => part.trim());
  const alpha = Number(parts[3]);
  return Number.isFinite(alpha) ? alpha : fallback;
}

function layoutPositions(payload, layout, options) {
  if (!layout || layout === "force" || layout === "table") return null;
  if (typeof options.computeLayout !== "function") return null;
  const width = options.width || 960;
  const height = options.height || 600;
  const result = options.computeLayout(payload, layout, width, height);
  if (!result?.positions || !Object.keys(result.positions).length) return null;
  return result.positions;
}

function tooltipHtml(node, options) {
  return options
    .tooltip(node)
    .split("\n")
    .map((line) => escapeHtml(line))
    .join("<br>");
}

function mountECharts(host, payload, echarts, options) {
  host.innerHTML = "";
  const palette = paletteFor(options);
  const layoutMode = options.layout || "force";
  const nativeLayout =
    layoutMode === "circular"
      ? "circular"
      : layoutMode === "force"
        ? "force"
        : "none";
  const precomputed =
    nativeLayout === "none" ? layoutPositions(payload, layoutMode, options) : null;
  const nodeByKey = new Map((payload.nodes || []).map((node) => [node.key, node]));
  const chart = echarts.init(host, null, { renderer: "canvas" });
  const categories = [
    { name: "法院", itemStyle: { color: palette.colors[0] } },
    { name: "法規名稱", itemStyle: { color: palette.colors[1] } },
    { name: "條號", itemStyle: { color: palette.colors[2] } },
  ];
  const data = (payload.nodes || []).map((node) => {
    const isCenter = node.hop === 0;
    const color = nodeColor(node, options);
    const position = precomputed?.[node.key];
    return {
      id: node.key,
      name: options.label(node),
      value: Number(node.degree) || 0,
      category:
        node.kind === "Judgment" ? 0 : node.kind === "Law" ? 1 : 2,
      ...(position ? { x: position.x, y: position.y } : {}),
      symbol: "circle",
      symbolSize: options.radius(node, isCenter) * 1.9,
      itemStyle: {
        color,
        borderColor: isCenter ? palette.text : palette.bg,
        borderWidth: isCenter ? 2.5 : 1.5,
        shadowBlur: isCenter ? 16 : 6,
        shadowColor: color,
      },
      label: {
        show: true,
        position: "bottom",
        formatter: options.label(node),
        color: palette.text,
        fontSize: 11,
        fontWeight: isCenter ? 700 : 500,
        backgroundColor: palette.bg,
        padding: [1, 3],
        borderRadius: 3,
      },
    };
  });
  const links = (payload.edges || []).map((edge) => {
    const isCites = edge.kind === "CITES";
    return {
      source: edge.source,
      target: edge.target,
      value: edge.kind,
      lineStyle: {
        color: palette.edge,
        width: 1.4,
        opacity: isCites ? 0.95 : 1,
        curveness: 0.16,
        type: isCites ? "solid" : "dashed",
      },
    };
  });
  chart.setOption({
    backgroundColor: palette.bg,
    animationDuration: 450,
    tooltip: {
      trigger: "item",
      confine: true,
      enterable: false,
      backgroundColor: palette.bg,
      borderColor: palette.edge,
      borderWidth: 1,
      padding: [7, 10],
      textStyle: { color: palette.text, fontSize: 12, lineHeight: 18 },
      formatter: (params) => {
        if (params.dataType === "edge") {
          return escapeHtml(
            params.data?.value === "CITES"
              ? "CITES：判決引用條文"
              : "PART_OF：條文屬於法規",
          );
        }
        const node = nodeByKey.get(params.data?.id);
        return node ? tooltipHtml(node, options) : "";
      },
    },
    series: [
      {
        type: "graph",
        layout: nativeLayout,
        ...(nativeLayout === "circular"
          ? { circular: { rotateLabel: false } }
          : {}),
        roam: true,
        draggable: true,
        autoCurveness: nativeLayout !== "none",
        categories,
        data,
        links,
        edgeSymbol: ["none", "arrow"],
        edgeSymbolSize: [0, 7],
        force: {
          repulsion: 720,
          gravity: 0.075,
          edgeLength: [100, 200],
          friction: 0.25,
          layoutAnimation: true,
        },
        emphasis: {
          focus: "adjacency",
          scale: 1.08,
          itemStyle: { borderWidth: 3 },
          lineStyle: { width: 2, opacity: 1 },
        },
        blur: {
          itemStyle: { opacity: 0.22 },
          lineStyle: { opacity: 0.1 },
          label: { opacity: 0.25 },
        },
        labelLayout: { hideOverlap: true },
      },
    ],
  });
  chart.on("click", (params) => {
    if (params.dataType !== "node") return;
    const node = nodeByKey.get(params.data?.id);
    if (node) options.onNodeClick(node);
  });
  const handleResize = () => chart.resize();
  window.addEventListener("resize", handleResize);
  let observer = null;
  if (typeof ResizeObserver !== "undefined") {
    observer = new ResizeObserver(handleResize);
    observer.observe(host);
  }
  return () => {
    window.removeEventListener("resize", handleResize);
    observer?.disconnect();
    chart.dispose();
    host.innerHTML = "";
  };
}

function visPhysicsOptions(solver) {
  const base = {
    enabled: true,
    solver,
    stabilization: {
      enabled: true,
      iterations: 220,
      updateInterval: 25,
      fit: true,
    },
    minVelocity: 0.3,
  };
  if (solver === "barnesHut") {
    return {
      ...base,
      barnesHut: {
        gravitationalConstant: -8000,
        centralGravity: 0.3,
        springLength: 120,
        springConstant: 0.04,
        damping: 0.09,
        avoidOverlap: 0.6,
      },
    };
  }
  if (solver === "repulsion") {
    return {
      ...base,
      repulsion: {
        centralGravity: 0.05,
        springLength: 110,
        springConstant: 0.05,
        damping: 0.09,
        nodeDistance: 180,
      },
    };
  }
  return {
    ...base,
    forceAtlas2Based: {
      gravitationalConstant: -55,
      centralGravity: 0.012,
      springLength: 105,
      springConstant: 0.075,
      damping: 0.45,
      avoidOverlap: 0.65,
    },
  };
}

function mountVisNetwork(host, payload, vis, options) {
  if (!vis?.Network || !vis?.DataSet) {
    throw new Error("vis-network 全域物件不完整。");
  }
  host.innerHTML = "";
  host.style.background = paletteFor(options).bg;
  const palette = paletteFor(options);
  const layoutMode = options.layout || "force-atlas2";
  const solverByLayout = {
    "force-atlas2": "forceAtlas2Based",
    "barnes-hut": "barnesHut",
    repulsion: "repulsion",
  };
  const isHierarchical =
    layoutMode === "hierarchical-ud" || layoutMode === "hierarchical-lr";
  const isFixedRadial = layoutMode === "radial";
  const precomputed = isFixedRadial
    ? layoutPositions(payload, layoutMode, options)
    : null;
  const nodeByKey = new Map((payload.nodes || []).map((node) => [node.key, node]));
  const nodes = new vis.DataSet(
    (payload.nodes || []).map((node) => {
      const isCenter = node.hop === 0;
      const color = nodeColor(node, options);
      const subtitle = options.subtitle(node);
      const position = precomputed?.[node.key];
      return {
        id: node.key,
        label: `${options.label(node)}${subtitle ? `\n${subtitle}` : ""}`,
        shape: "dot",
        size: Math.max(10, options.radius(node, isCenter) * 0.82),
        borderWidth: isCenter ? 3 : 1.5,
        ...(position ? { x: position.x, y: position.y } : {}),
        color: {
          background: color,
          border: isCenter ? palette.text : color,
          highlight: { background: color, border: palette.text },
          hover: { background: color, border: palette.text },
        },
        font: {
          color: palette.text,
          size: 12,
          face: "Inter, Noto Sans TC, sans-serif",
          strokeWidth: 3,
          strokeColor: palette.bg,
          align: "center",
        },
        title: tooltipHtml(node, options),
      };
    }),
  );
  const edges = new vis.DataSet(
    (payload.edges || []).map((edge) => {
      const isCites = edge.kind === "CITES";
      return {
        id: edge.key,
        from: edge.source,
        to: edge.target,
        arrows: { to: { enabled: true, scaleFactor: 0.5 } },
        color: {
          color: palette.edge,
          highlight: palette.edge,
          hover: palette.edge,
          opacity: isCites ? 0.95 : 1,
        },
        dashes: isCites ? false : [5, 4],
        width: 1.2,
        smooth: { enabled: true, type: "continuous", roundness: 0.18 },
      };
    }),
  );
  const network = new vis.Network(
    host,
    { nodes, edges },
    {
      nodes: { shape: "dot", chosen: true },
      edges: {
        arrows: { to: { enabled: true, scaleFactor: 0.5 } },
        smooth: { enabled: true, type: "continuous" },
      },
      physics:
        precomputed || isHierarchical
          ? { enabled: false }
          : visPhysicsOptions(solverByLayout[layoutMode] || "forceAtlas2Based"),
      interaction: {
        hover: true,
        hoverConnectedEdges: true,
        tooltipDelay: 120,
        zoomView: true,
        dragView: true,
        dragNodes: !precomputed && !isHierarchical,
        multiselect: false,
      },
      layout: isHierarchical
        ? {
            hierarchical: {
              enabled: true,
              direction: layoutMode === "hierarchical-lr" ? "LR" : "UD",
              sortMethod: "directed",
              levelSeparation: layoutMode === "hierarchical-lr" ? 180 : 120,
              nodeSpacing: 160,
              treeSpacing: 200,
              blockShifting: true,
              edgeMinimization: true,
              parentCentralization: true,
            },
            randomSeed: 42,
          }
        : { improvedLayout: !precomputed, randomSeed: 42 },
    },
  );
  network.on("click", (params) => {
    if (!params.nodes?.length) return;
    const node = nodeByKey.get(params.nodes[0]);
    if (node) options.onNodeClick(node);
  });
  if (precomputed || isHierarchical) {
    const fitFixed = () => {
      if (!host.isConnected) return;
      try {
        network.fit({ animation: false });
      } catch (error) {
        /* fit is best effort */
      }
    };
    window.setTimeout(fitFixed, 160);
  } else {
    network.once("stabilizationIterationsDone", () => {
      try {
        network.fit({ animation: false });
      } catch (error) {
        /* fit is best effort */
      }
    });
  }
  let observer = null;
  if (typeof ResizeObserver !== "undefined") {
    observer = new ResizeObserver(() => {
      if (!host.isConnected) return;
      network.setSize(`${host.clientWidth}px`, `${host.clientHeight}px`);
      network.redraw();
    });
    observer.observe(host);
  }
  return () => {
    observer?.disconnect();
    try {
      network.destroy();
    } catch (error) {
      /* already destroyed */
    }
    host.innerHTML = "";
  };
}

function g6NodeEventId(event) {
  const target = event?.target;
  if (!target) return "";
  if (typeof target.id === "string") return target.id;
  if (typeof target.id === "number") return String(target.id);
  if (typeof target.getAttribute === "function") {
    const attribute = target.getAttribute("id");
    if (attribute) return String(attribute);
  }
  return "";
}

function g6LayoutOptions(layoutMode, host) {
  if (layoutMode === "force") {
    return {
      type: "force",
      linkDistance: 130,
      nodeStrength: -520,
      edgeStrength: 0.55,
      collide: { radius: 48 },
      preventOverlap: true,
    };
  }
  if (layoutMode === "force-atlas2") return { type: "force-atlas2" };
  if (layoutMode === "fruchterman") return { type: "fruchterman" };
  if (layoutMode === "mds") return { type: "mds" };
  if (layoutMode === "circular") return { type: "circular" };
  if (layoutMode === "concentric") return { type: "concentric" };
  if (layoutMode === "grid") return { type: "grid" };
  if (layoutMode === "dagre") return { type: "dagre" };
  if (layoutMode === "antv-dagre") return { type: "antv-dagre" };
  return {
    type: "d3-force",
    linkDistance: 130,
    nodeStrength: -520,
    edgeStrength: 0.55,
    collide: { radius: 48, strength: 0.85, iterations: 2 },
    center: { x: (host.clientWidth || 960) / 2, y: (host.clientHeight || 560) / 2 },
    preventOverlap: true,
  };
}

function mountG6(host, payload, G6, options) {
  if (!G6?.Graph) throw new Error("AntV G6 全域物件不完整。");
  host.innerHTML = "";
  const palette = paletteFor(options);
  host.style.background = palette.bg;
  const layoutMode = options.layout || "d3-force";
  const precomputed =
    layoutMode === "radial" ? layoutPositions(payload, layoutMode, options) : null;
  const nodeByKey = new Map((payload.nodes || []).map((node) => [node.key, node]));
  const graphConfig = {
    container: host,
    autoFit: "view",
    padding: 42,
    animation: true,
    data: {
      nodes: (payload.nodes || []).map((node) => {
        const isCenter = node.hop === 0;
        const color = nodeColor(node, options);
        const position = precomputed?.[node.key];
        return {
          id: node.key,
          data: { graphNode: node },
          style: {
            ...(position ? { x: position.x, y: position.y } : {}),
            size: isCenter ? 46 : Math.round(options.radius(node, false) * 1.8),
            fill: color,
            fillOpacity: isCenter ? 0.3 : 0.16,
            stroke: color,
            lineWidth: isCenter ? 3 : 1.8,
            shadowColor: color,
            shadowBlur: isCenter ? 14 : 4,
            labelText: options.label(node),
            labelPlacement: "bottom",
            labelFill: palette.text,
            labelFontSize: 11,
            labelFontWeight: isCenter ? 700 : 500,
            labelBackground: true,
            labelBackgroundFill: palette.bg,
            labelBackgroundOpacity: 0.82,
            labelPadding: [1, 3],
            cursor: "pointer",
          },
        };
      }),
      edges: (payload.edges || []).map((edge) => ({
        id: edge.key,
        source: edge.source,
        target: edge.target,
        data: { graphEdge: edge },
        style: {
          stroke: palette.edge,
          strokeOpacity: edge.kind === "CITES" ? 0.95 : 1,
          lineWidth: 1.4,
          lineDash: edge.kind === "CITES" ? undefined : [5, 4],
          endArrow: true,
          endArrowType: "triangle",
          endArrowSize: 6,
        },
      })),
    },
    node: {
      type: "circle",
      state: {
        active: {
          lineWidth: 3.2,
          fillOpacity: 0.42,
          shadowBlur: 18,
          labelFontWeight: 700,
          halo: true,
          haloStroke: palette.colors[0],
          haloLineWidth: 8,
        },
      },
    },
    edge: {
      type: "line",
      state: {
        active: {
          lineWidth: 2.4,
          strokeOpacity: 1,
          stroke: palette.colors[0],
        },
      },
    },
    behaviors: [
      "drag-canvas",
      "zoom-canvas",
      "drag-element",
      {
        type: "hover-activate",
        key: "hover-activate",
        degree: 1,
        state: "active",
      },
    ],
    plugins: [
      {
        type: "tooltip",
        key: "graph-tooltip",
        trigger: "hover",
        getContent: (event) => {
          const id = g6NodeEventId(event);
          const node = nodeByKey.get(id);
          if (!node) return "";
          return `<div class="graph-vendor-tooltip">${tooltipHtml(node, options)}</div>`;
        },
        onOpenChange: () => {},
      },
    ],
  };
  if (!precomputed) {
    graphConfig.layout = g6LayoutOptions(layoutMode, host);
  }
  const graph = new G6.Graph(graphConfig);
  graph.on("node:click", (event) => {
    const id = g6NodeEventId(event);
    const node = nodeByKey.get(id);
    if (node) options.onNodeClick(node);
  });
  void Promise.resolve(graph.render())
    .then(() => {
      if (!host.isConnected || graph.destroyed) return;
      try {
        void graph.fitView();
      } catch (error) {
        /* fit is best effort */
      }
    })
    .catch((error) => {
      if (host.isConnected) {
        host.innerHTML = `<div class="graph-package-error" role="alert">${escapeHtml(error?.message || "AntV G6 渲染失敗")}</div>`;
      }
    });
  let resizeTimer = 0;
  const handleResize = () => {
    if (!host.isConnected || graph.destroyed) return;
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      if (!host.isConnected || graph.destroyed) return;
      try {
        graph.setSize(host.clientWidth || 960, host.clientHeight || 560);
        void graph.fitView();
      } catch (error) {
        /* resize is best effort */
      }
    }, 160);
  };
  window.addEventListener("resize", handleResize);
  return () => {
    window.removeEventListener("resize", handleResize);
    window.clearTimeout(resizeTimer);
    try {
      graph.destroy();
    } catch (error) {
      /* already destroyed */
    }
    host.innerHTML = "";
  };
}

function hasWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      canvas.getContext("webgl2") ||
        canvas.getContext("webgl") ||
        canvas.getContext("experimental-webgl"),
    );
  } catch (error) {
    return false;
  }
}

function mount3dForceGraph(host, payload, ForceGraph3D, options) {
  if (!ForceGraph3D) throw new Error("3d-force-graph 全域物件不完整。");
  if (!hasWebGL()) {
    throw new Error("瀏覽器不支援 WebGL，無法啟動 3d-force-graph。");
  }
  host.innerHTML = "";
  const palette = paletteFor(options);
  host.style.background = palette.bg;
  const layoutMode = options.layout || "force";
  const nativeModes = new Set(["force", "ngraph", "dag-td", "dag-radialout"]);
  const fixedLayout =
    !nativeModes.has(layoutMode) && options.computeLayout
      ? options.computeLayout(payload, layoutMode, 960, 600)
      : null;
  const nodeByKey = new Map((payload.nodes || []).map((node) => [node.key, node]));
  let graph = ForceGraph3D({ controlType: "orbit" })(host)
    .width(host.clientWidth || 960)
    .height(host.clientHeight || 560)
    .backgroundColor(palette.bg)
    .nodeId("key")
    .nodeVal((node) => (node.hop === 0 ? 20 : Math.max(6, options.radius(node, false) * 0.55)))
    .nodeColor((node) => nodeColor(node, options))
    // Text labels are the primary node representation for this package; hide
    // the default WebGL spheres so the graph is a connected label diagram.
    .nodeVisibility(() => false)
    .nodeLabel((node) => `<div class="graph-vendor-tooltip">${tooltipHtml(node, options)}</div>`)
    .linkSource("source")
    .linkTarget("target")
    .linkColor(() => edgeRgb(palette.edge))
    .linkOpacity((edge) =>
      Math.min(1, edgeAlpha(palette.edge, 0.35) * (edge.kind === "PART_OF" ? 1.7 : 1)),
    )
    .linkWidth((edge) => (edge.kind === "PART_OF" ? 1.2 : 0.8))
    .linkCurvature((edge) => (edge.kind === "CITES" ? 0.08 : 0))
    .linkDirectionalArrowLength(4)
    .linkDirectionalArrowRelPos(1)
    .onNodeClick((node) => {
      const graphNode = nodeByKey.get(node.key) || node.graphNode;
      if (graphNode) options.onNodeClick(graphNode);
    })
    .cooldownTicks(fixedLayout ? 0 : 120)
    .onEngineStop(() => {
      try {
        graph.zoomToFit(450, 70);
      } catch (error) {
        /* zoom is best effort */
      }
    });
  if (nativeModes.has(layoutMode)) {
    graph.forceEngine(layoutMode === "ngraph" ? "ngraph" : "d3");
  }
  if (layoutMode === "dag-td" || layoutMode === "dag-radialout") {
    graph
      .dagMode(layoutMode === "dag-td" ? "td" : "radialout")
      .onDagError(() => {});
  }
  if (!fixedLayout && layoutMode !== "ngraph") {
    const charge = graph.d3Force("charge");
    if (charge?.strength) charge.strength(-240);
    const linkForce = graph.d3Force("link");
    if (linkForce?.distance) linkForce.distance(52);
  }
  const nodes = (payload.nodes || []).map((node) => {
    const copy = { ...node, key: node.key };
    const position = fixedLayout?.positions?.[node.key];
    if (position) {
      copy.x = position.x - 480;
      copy.y = 300 - position.y;
      copy.z =
        layoutMode === "sphere" ? (Number(position.z) || 0) * 160 : 0;
      copy.fx = copy.x;
      copy.fy = copy.y;
      copy.fz = copy.z;
    }
    return copy;
  });
  graph.graphData({
    nodes,
    links: (payload.edges || []).map((edge) => ({
      ...edge,
      source: edge.source,
      target: edge.target,
    })),
  });

  // 3d-force-graph only renders WebGL spheres by default; its nodeLabel is a
  // hover tooltip. Add a lightweight DOM label layer (text boxes) projected
  // from each node's 3D position every frame so labels stay readable without
  // requiring an external THREE global or CSS2DRenderer bundle.
  const graphNodeByKey = new Map(nodes.map((node) => [node.key, node]));
  const labelLayer = document.createElement("div");
  labelLayer.className = "graph-3d-label-layer";
  labelLayer.dataset.graph3dLabels = "";
  const labelEntries = (payload.nodes || []).map((node) => {
    const el = document.createElement("button");
    el.type = "button";
    el.className = "graph-3d-label";
    el.tabIndex = -1;
    el.style.setProperty("--node-color", nodeColor(node, options));
    const titleEl = document.createElement("span");
    titleEl.className = "graph-3d-label-title";
    titleEl.textContent =
      typeof options.label === "function"
        ? options.label(node)
        : String(node.title || node.label || node.id || "");
    el.appendChild(titleEl);
    const subtitle =
      typeof options.subtitle === "function" ? options.subtitle(node) : "";
    if (subtitle) {
      const subtitleEl = document.createElement("span");
      subtitleEl.className = "graph-3d-label-sub";
      subtitleEl.textContent = subtitle;
      el.appendChild(subtitleEl);
    }
    el.addEventListener("click", (event) => {
      event.stopPropagation();
      if (typeof options.onNodeClick === "function") options.onNodeClick(node);
    });
    labelLayer.appendChild(el);
    return { key: node.key, node: graphNodeByKey.get(node.key), el };
  });
  host.appendChild(labelLayer);

  let labelFrame = 0;
  let labelScratch = null;
  const update3dLabels = () => {
    if (!host.isConnected) return;
    const width = host.clientWidth || 960;
    const height = host.clientHeight || 560;
    const camera = typeof graph.camera === "function" ? graph.camera() : null;
    const Vector3 = camera?.position?.constructor;
    if (camera && Vector3) {
      if (!labelScratch) {
        labelScratch = {
          dir: new Vector3(),
          point: new Vector3(),
        };
      }
      camera.updateMatrixWorld();
      if (camera.matrixWorldInverse?.copy && camera.matrixWorld?.invert) {
        camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
      }
      camera.getWorldDirection(labelScratch.dir);
      const camPos = camera.position;
      for (const { node, el } of labelEntries) {
        if (
          !node ||
          !Number.isFinite(node.x) ||
          !Number.isFinite(node.y) ||
          !Number.isFinite(node.z)
        ) {
          el.style.display = "none";
          continue;
        }
        const dx = node.x - camPos.x;
        const dy = node.y - camPos.y;
        const dz = node.z - camPos.z;
        if (dx * labelScratch.dir.x + dy * labelScratch.dir.y + dz * labelScratch.dir.z <= 0) {
          el.style.display = "none";
          continue;
        }
        labelScratch.point.set(node.x, node.y, node.z).project(camera);
        const x = (labelScratch.point.x + 1) * (width / 2);
        const y = (1 - labelScratch.point.y) * (height / 2);
        const visible =
          Number.isFinite(x) &&
          Number.isFinite(y) &&
          labelScratch.point.z >= -1 &&
          labelScratch.point.z <= 1 &&
          x >= -80 &&
          x <= width + 80 &&
          y >= -40 &&
          y <= height + 40;
        el.style.display = visible ? "" : "none";
        if (visible) {
          el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
        }
      }
    }
    labelFrame = window.requestAnimationFrame(update3dLabels);
  };
  labelFrame = window.requestAnimationFrame(update3dLabels);
  graph.cameraPosition({ x: 0, y: 0, z: fixedLayout ? 520 : 320 });
  let zoomTimer = window.setTimeout(() => {
    if (!host.isConnected) return;
    try {
      graph.zoomToFit(450, 70);
    } catch (error) {
      /* zoom is best effort */
    }
  }, fixedLayout ? 500 : 900);
  let observer = null;
  if (typeof ResizeObserver !== "undefined") {
    observer = new ResizeObserver(() => {
      if (!host.isConnected) return;
      graph.width(host.clientWidth || 960).height(host.clientHeight || 560);
    });
    observer.observe(host);
  }
  return () => {
    window.clearTimeout(zoomTimer);
    window.cancelAnimationFrame(labelFrame);
    observer?.disconnect();
    try {
      graph.pauseAnimation();
      graph._destructor?.();
    } catch (error) {
      /* already destroyed */
    }
    host.innerHTML = "";
  };
}

export async function mountVendorGraph(host, packageId, payload, options) {
  const library = await loadVendorScript(packageId);
  if (!host?.isConnected) return () => {};
  if (packageId === "echarts") return mountECharts(host, payload, library, options);
  if (packageId === "vis") return mountVisNetwork(host, payload, library, options);
  if (packageId === "g6") return mountG6(host, payload, library, options);
  if (packageId === "three") return mount3dForceGraph(host, payload, library, options);
  throw new Error(`不支援的圖形套件：${packageId}`);
}
