/* Judicial Observatory — embeds the observatory dashboard in a Shadow DOM for
   style isolation; theme colors inherit the host console tokens. */

const ASSET_BASE = new URL("./assets/observatory/", document.baseURI).href;
const ASSET_VERSION = String(
  window.JUDGMENT_CONFIG?.assetVersion || "",
).trim();

function observatoryAssetUrl(name) {
  const version = ASSET_VERSION ? `?v=${encodeURIComponent(ASSET_VERSION)}` : "";
  return `${ASSET_BASE}${name}${version}`;
}

let scriptsPromise = null;

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.async = false;
    script.dataset.observatoryAsset = "1";
    script.addEventListener("load", () => resolve(), { once: true });
    script.addEventListener(
      "error",
      () => {
        script.remove();
        reject(new Error(`無法載入 ${src}`));
      },
      { once: true },
    );
    document.head.appendChild(script);
  });
}

function ensureObservatoryLoaded() {
  if (!scriptsPromise) {
    scriptsPromise = (async () => {
      if (!window.echarts) await loadScript(`${ASSET_BASE}echarts.min.js`);
      if (!window.echarts) throw new Error("圖表引擎載入失敗。");
      if (!window.TAIWAN_GEO) await loadScript(`${ASSET_BASE}taiwan_map.js`);
      if (!window.OBS_DATA) await loadScript(`${ASSET_BASE}data/obs_data.js`);
      if (!window.OBS_DATA) throw new Error("司法觀測資料載入失敗。");
      if (!window.JudgmentObservatory) {
        await loadScript(observatoryAssetUrl("app.js"));
      }
      if (!window.JudgmentObservatory) throw new Error("司法觀測模組載入失敗。");
    })().catch((error) => {
      scriptsPromise = null;
      throw error;
    });
  }
  return scriptsPromise;
}

function loadShadowStyles(shadow, href) {
  return new Promise((resolve) => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    link.addEventListener("load", () => resolve(), { once: true });
    link.addEventListener("error", () => resolve(), { once: true });
    shadow.appendChild(link);
  });
}

const SHADOW_TEMPLATE = `
  <div id="app">
    <div class="main">
      <header class="topbar">
        <div class="crumbs"><span>JUDICIAL OBSERVATORY</span><i>/</i><b id="crumb">00 司法總覽</b></div>
        <div class="top-controls">
          <div class="range-ctl" title="年度範圍（套用至支援年度篩選的頁面）">
            <span class="ctl-label">年度範圍</span>
            <select id="yf" aria-label="起始年"></select>
            <span class="dash">—</span>
            <select id="yt" aria-label="結束年"></select>
          </div>
          <div class="presets" id="presets">
            <button data-preset="all" class="active">全期</button>
            <button data-preset="10y">近 10 年</button>
            <button data-preset="5y">近 5 年</button>
          </div>
          <div class="top-badge"><span>N</span><b id="topTotal">22,734,700</b></div>
        </div>
      </header>
      <main id="view" class="view" tabindex="-1"></main>
    </div>
  </div>
  <div id="modal-root"></div>
  <div id="err-toast" class="err-toast" hidden></div>
`;

function showLoadError(container, error) {
  container.hidden = false;
  container.replaceChildren();
  const icon = document.createElement("span");
  icon.className = "observatory-error-mark";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = "!";
  const title = document.createElement("strong");
  title.textContent = "無法載入司法觀測";
  const detail = document.createElement("span");
  detail.textContent = error?.message || "請稍後再試。";
  const retry = document.createElement("button");
  retry.type = "button";
  retry.className = "btn btn-secondary btn-sm";
  retry.textContent = "重新載入";
  retry.addEventListener("click", () =>
    window.dispatchEvent(new Event("hashchange")),
  );
  container.append(icon, title, detail, retry);
}

export async function render(root) {
  root.innerHTML = `<section class="observatory-page" aria-label="司法觀測">
    <div class="observatory-loading" id="observatory-loading" role="status">
      <span class="observatory-spinner" aria-hidden="true"></span>
      <strong>載入司法觀測資料…</strong>
      <span>首次載入圖表引擎與 30 年聚合資料。</span>
    </div>
    <div class="observatory-host" id="observatory-host" hidden></div>
  </section>`;

  const loading = root.querySelector("#observatory-loading");
  const host = root.querySelector("#observatory-host");
  let cleanupMount = null;
  let disposed = false;
  let themeObserver = null;

  const isDarkColor = (value) => {
    if (!value) return false;
    const text = String(value).trim().toLowerCase();
    let red;
    let green;
    let blue;
    const hex = text.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/);
    if (hex) {
      const digits =
        hex[1].length === 3
          ? hex[1]
              .split("")
              .map((char) => char + char)
              .join("")
          : hex[1];
      red = parseInt(digits.slice(0, 2), 16);
      green = parseInt(digits.slice(2, 4), 16);
      blue = parseInt(digits.slice(4, 6), 16);
    } else {
      const rgb = text.match(
        /^rgba?\(\s*([0-9.]+)[,\s]+([0-9.]+)[,\s]+([0-9.]+)/,
      );
      if (!rgb) return false;
      red = Number(rgb[1]);
      green = Number(rgb[2]);
      blue = Number(rgb[3]);
    }
    const luminance = (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255;
    return luminance < 0.42;
  };

  const syncHostTheme = () => {
    const root = document.documentElement;
    const bgToken = getComputedStyle(root).getPropertyValue("--bg").trim();
    const bodyBg = getComputedStyle(document.body).backgroundColor;
    const dark = isDarkColor(bgToken) || isDarkColor(bodyBg);
    host.dataset.appearance = dark ? "dark" : "light";
  };

  const dispose = () => {
    disposed = true;
    if (themeObserver) {
      themeObserver.disconnect();
      themeObserver = null;
    }
    if (typeof cleanupMount === "function") {
      try {
        cleanupMount();
      } catch (error) {
        console.error("Failed to unmount observatory", error);
      }
      cleanupMount = null;
    }
  };

  try {
    syncHostTheme();
    const shadow = host.attachShadow({ mode: "open" });
    shadow.innerHTML = SHADOW_TEMPLATE;
    await Promise.all([
      loadShadowStyles(shadow, observatoryAssetUrl("styles.css")),
      ensureObservatoryLoaded(),
    ]);
    if (disposed || !host.isConnected) return () => {};
    loading.hidden = true;
    host.hidden = false;
    const mountCurrent = () => {
      if (typeof cleanupMount === "function") {
        try {
          cleanupMount();
        } catch (error) {
          console.error("Failed to refresh observatory", error);
        }
      }
      const cleanup = window.JudgmentObservatory.mount(shadow);
      cleanupMount = typeof cleanup === "function" ? cleanup : null;
    };
    mountCurrent();
    themeObserver = new MutationObserver(() => {
      syncHostTheme();
      if (disposed || !host.isConnected || host.hidden) return;
      mountCurrent();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "data-appearance"],
    });
    return dispose;
  } catch (error) {
    console.error("Failed to load observatory", error);
    if (!host.isConnected) return () => {};
    showLoadError(loading, error);
    return dispose;
  }
}
