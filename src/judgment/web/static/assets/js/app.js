import { api, needsApiConfiguration, subscribeRefresh } from "./api.js";
import { initAuth, setAuthUser } from "./auth.js";
import { initSettings, refreshSettings } from "./settings.js";
import { applyTheme, getStoredTheme } from "./themes.js";
import {
  applyDemoShell,
  demoActive,
  demoAdminGuardMarkup,
  demoFeature,
  hydrateDemoContext,
  initDemoLockTooltips,
  isAdmin,
  loadDemoContext,
  readCachedDemoContext,
  renderDemoClosed,
  renderDemoLocked,
} from "./demo.js";
import {
  SITE_TITLE,
  escapeHtml,
  icon,
  initScoreCells,
  initTooltips,
  routeSubTab,
  setRouteSubTab,
  toast,
} from "./utils.js";
import * as adminPage from "./pages/admin.js";
import * as homePage from "./pages/home.js";
import * as ragPage from "./pages/rag.js";
import * as dataPage from "./pages/data.js";
import * as observatoryPage from "./pages/observatory.js";
import * as performancePage from "./pages/performance.js";
import * as processingPage from "./pages/processing.js";
import * as qualityPage from "./pages/quality.js";
import * as statusPage from "./pages/status.js";
import * as testsPage from "./pages/tests.js";
import * as speckitPage from "./pages/speckit.js";
import * as graphPage from "./pages/graph.js";
import * as requirementsPage from "./pages/requirements.js";

const DEFAULT_ROUTE = "home";
const PUBLIC_ROUTES = new Set(["home", "requirements"]);
const ROUTES = {
  home: { page: homePage },
  rag: { page: ragPage },
  data: { page: dataPage },
  observatory: { page: observatoryPage },
  quality: { page: qualityPage },
  performance: { page: performancePage },
  processing: { page: processingPage },
  status: { page: statusPage },
  tests: { page: testsPage },
  speckit: { page: speckitPage },
  graph: { page: graphPage },
  requirements: { page: requirementsPage },
  admin: { page: adminPage },
};

const main = document.getElementById("app-main");
let cleanup = null;
let routeToken = 0;

function parseRoute() {
  const raw = window.location.hash.replace(/^#\/?/, "").trim();
  const route = raw.split("/")[0] || DEFAULT_ROUTE;
  return Object.prototype.hasOwnProperty.call(ROUTES, route) ? route : DEFAULT_ROUTE;
}

function navGroupTabs(route) {
  const group = document.querySelector(`[data-nav-group="${route}"]`);
  if (!group) return [];
  return [...group.querySelectorAll(".nav-sublink[data-nav-tab]")]
    .map((link) => String(link.dataset.navTab || ""))
    .filter(Boolean);
}

function subTabFromHash(route) {
  const tabs = navGroupTabs(route);
  return routeSubTab(route, tabs, tabs[0] || "");
}

function applySharedEntryRoute() {
  try {
    const params = new URLSearchParams(window.location.search);
    const hasShareEntry =
      Boolean(params.get("q")?.trim()) ||
      Boolean(params.get("share")?.trim());
    if (!hasShareEntry) return;
    if (parseRoute() === "rag") return;
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${window.location.search}#/rag`,
    );
  } catch (error) {
    /* hash routing remains the fallback */
  }
}

function setActiveNav(route) {
  document.querySelectorAll(".nav-link[data-route]").forEach((link) => {
    const active = link.dataset.route === route;
    link.classList.toggle("is-active", active);
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  syncNavGroups(route);
}

function syncNavGroups(route) {
  document.querySelectorAll("[data-nav-group]").forEach((group) => {
    const link = group.querySelector(".nav-link[data-route]");
    if (!link) return;
    const groupRoute = String(link.dataset.route || "");
    const active = groupRoute === route;
    group.classList.toggle("is-open", active);
    link.setAttribute("aria-expanded", String(active));
    const submenu = group.querySelector(".nav-submenu");
    if (submenu) submenu.hidden = !active;
    const activeTab = active ? subTabFromHash(groupRoute) : "";
    group.querySelectorAll(".nav-sublink[data-nav-tab]").forEach((sublink) => {
      const subActive =
        Boolean(activeTab) && sublink.dataset.navTab === activeTab;
      sublink.classList.toggle("is-active", subActive);
      if (subActive) sublink.setAttribute("aria-current", "page");
      else sublink.removeAttribute("aria-current");
    });
  });
}

function renderRouteError(error) {
  return `<section class="page">
    <div class="report-card">
      <div class="report-head">
        <div class="report-title-group">
          <div class="report-kicker">CONSOLE ERROR</div>
          <div class="report-title">頁面載入失敗</div>
          <div class="report-sub">沒有顯示任何替代或推測資料。</div>
        </div>
      </div>
      <div class="report-section">
        <div class="notice notice-danger" role="alert">
          <span class="notice-icon" aria-hidden="true">${icon("alert", 12)}</span>
          <div class="notice-body">
            <strong>無法建立頁面</strong>
            <p>${escapeHtml(error.message || "未知錯誤")}</p>
          </div>
        </div>
        <div class="empty-actions" style="justify-content:flex-start;margin-top:14px">
          <button class="btn btn-secondary btn-sm" type="button" id="route-retry">
            ${icon("refresh", 14)}<span>重新載入</span>
          </button>
        </div>
      </div>
    </div>
  </section>`;
}

async function renderRoute() {
  const route = parseRoute();
  const token = ++routeToken;
  document.body.dataset.route = route;
  window.dispatchEvent(new Event("judgment:close-sidebar"));
  setActiveNav(route);

  const canonicalHash = `#/${route}`;
  const currentHash = window.location.hash;
  if (
    currentHash !== canonicalHash &&
    !currentHash.startsWith(`${canonicalHash}/`)
  ) {
    window.history.replaceState(null, "", canonicalHash);
  }

  if (typeof cleanup === "function") {
    try {
      cleanup();
    } catch (error) {
      /* page cleanup should never block navigation */
    }
    cleanup = null;
  }

  document.body.classList.remove("rag-sidebar-active");
  document.getElementById("app-sidebar-library")?.replaceChildren();

  applyDemoShell();
  if (!isAdmin()) {
    if (route === "admin" || route === "speckit" || route === "graph") {
      document.title = SITE_TITLE;
      main.innerHTML = demoAdminGuardMarkup();
      return;
    }
    if (route === "tests") {
      document.title = SITE_TITLE;
      renderDemoLocked(main, route);
      return;
    }
    if (!demoActive()) {
      // Public pages (homepage and requirements reference) stay readable while
      // the demo is closed; RAG and the other demo features are locked.
      if (route !== "home" && !PUBLIC_ROUTES.has(route)) {
        document.title = SITE_TITLE;
        renderDemoClosed(main);
        return;
      }
    } else if (!PUBLIC_ROUTES.has(route) && !demoFeature(route)) {
      document.title = SITE_TITLE;
      renderDemoLocked(main, route);
      return;
    }
  }

  document.title = SITE_TITLE;

  const context = {
    route,
    navigate(next) {
      if (ROUTES[next]) window.location.hash = `#/${next}`;
    },
    setTitle() {
      if (token === routeToken) document.title = SITE_TITLE;
    },
  };

  try {
    // Each page replaces the previous page synchronously before its first
    // await. Keep the old page visible until then instead of flashing a
    // skeleton on every header navigation.
    const resultPromise = ROUTES[route].page.render(main, context);
    refreshSettings();
    window.scrollTo({ top: 0, behavior: "auto" });
    main.focus({ preventScroll: true });
    const result = await resultPromise;
    if (token !== routeToken) {
      if (typeof result === "function") result();
      return;
    }
    cleanup = typeof result === "function" ? result : null;
  } catch (error) {
    if (token !== routeToken) return;
    console.error("Failed to render route", route, error);
    main.innerHTML = renderRouteError(error);
    const retry = document.getElementById("route-retry");
    if (retry) retry.addEventListener("click", () => renderRoute());
    toast("頁面載入失敗，請稍後再試。", "danger");
  }
}

function initGlobalShortcuts() {
  document.addEventListener("keydown", (event) => {
    if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
    const active = document.activeElement;
    const typing =
      active &&
      (active.tagName === "INPUT" ||
        active.tagName === "TEXTAREA" ||
        active.tagName === "SELECT" ||
        active.isContentEditable);
    if (typing) return;
    const route = parseRoute();
    const inputId = route === "home" ? "home-question" : route === "rag" ? "rag-question" : "";
    if (!inputId) return;
    const input = document.getElementById(inputId);
    if (input) {
      event.preventDefault();
      input.focus();
    }
  });
}

function initUpdateBadge() {
  const link = document.querySelector('.nav-link[data-route="processing"]');
  if (!link) return;
  let badge = link.querySelector(".nav-update-badge");
  if (!badge) {
    badge = document.createElement("span");
    badge.className = "nav-update-badge";
    badge.hidden = true;
    link.appendChild(badge);
  }
  let sourceCount = 0;
  let importPending = 0;
  let indexPending = 0;
  let legalIndexPending = 0;
  const renderBadge = () => {
    const parts = [];
    if (sourceCount > 0) {
      parts.push(`法規／命令／判決有 ${sourceCount} 項來源更新`);
    }
    if (importPending > 0) {
      parts.push(`判決匯入待處理 ${importPending} 個月`);
    }
    if (indexPending > 0) {
      parts.push(`Qdrant 向量索引待補 ${indexPending} 個月`);
    }
    if (legalIndexPending > 0) {
      parts.push(`法規／命令索引待重建 ${legalIndexPending} 項`);
    }
    const total =
      sourceCount + importPending + indexPending + legalIndexPending;
    if (!parts.length || total <= 0) {
      badge.hidden = true;
      return;
    }
    badge.textContent = String(total);
    badge.title = parts.join("；");
    badge.hidden = false;
  };
  const refresh = async (data = null) => {
    try {
      const info = data || (await api.updatesStatus());
      sourceCount = Number(info.update_count) || 0;
      if (
        info &&
        Object.prototype.hasOwnProperty.call(info, "import_pending_count")
      ) {
        importPending = Number(info.import_pending_count) || 0;
      }
      if (
        info &&
        Object.prototype.hasOwnProperty.call(info, "index_pending_count")
      ) {
        indexPending = Number(info.index_pending_count) || 0;
      }
      if (
        info &&
        Object.prototype.hasOwnProperty.call(
          info,
          "legal_index_pending_count",
        )
      ) {
        legalIndexPending = Number(info.legal_index_pending_count) || 0;
      }
      renderBadge();
    } catch (error) {
      badge.hidden = true;
    }
  };
  refresh();
  subscribeRefresh("updates", (_topic, payload) =>
    refresh(payload?.snapshot || null),
  );
  window.addEventListener("judgment:processing-pending", (event) => {
    importPending = Number(event.detail?.count) || 0;
    if (
      event.detail &&
      Object.prototype.hasOwnProperty.call(event.detail, "index_pending")
    ) {
      indexPending = Number(event.detail.index_pending) || 0;
    }
    if (
      event.detail &&
      Object.prototype.hasOwnProperty.call(
        event.detail,
        "legal_index_pending",
      )
    ) {
      legalIndexPending = Number(event.detail.legal_index_pending) || 0;
    }
    renderBadge();
  });
  window.addEventListener("judgment:updates-changed", () => refresh());
}

function siteVersionConfig() {
  const config = window.JUDGMENT_CONFIG || {};
  return {
    projectVersion: String(config.projectVersion || ""),
    assetVersion: String(config.assetVersion || ""),
    gitCommit: String(config.gitCommit || ""),
    gitDirty: config.gitDirty === true,
    builtAt: String(config.builtAt || ""),
  };
}

function formatAssetVersion(value) {
  const match = String(value || "").match(
    /^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})$/,
  );
  if (!match) return String(value || "");
  return `${match[1]}-${match[2]}-${match[3]} ${match[4]}:${match[5]}`;
}

let siteVersionData = null;
let siteVersionRequest = null;
let siteVersionLoaded = false;
let siteVersionRetryTimer = 0;
let siteVersionRetryCount = 0;

function renderSiteVersion() {
  const slot = document.getElementById("app-sidebar-version");
  if (!slot) return;
  const config = siteVersionConfig();
  const admin = isAdmin();
  const project = siteVersionData?.project || {};
  const build = siteVersionData?.local?.build || {};
  const remote = siteVersionData?.remote || {};
  const deployment = siteVersionData?.deployment || {};
  const version = String(project.version || config.projectVersion || "—");
  const commit = String(
    project.git_commit || config.gitCommit || "",
  ).slice(0, 8);
  const dirty =
    project.git_dirty === true ||
    (project.git_dirty == null && config.gitDirty === true);
  const siteAsset =
    remote.asset_version || build.asset_version || config.assetVersion;
  const checking =
    Boolean(remote.checking) ||
    siteVersionData?.status === "checking" ||
    Boolean(siteVersionRequest);
  const running = deployment.status === "running";
  const update = Boolean(siteVersionData?.update_available);
  const unreachable = siteVersionData?.status === "unreachable";

  let detail = "";
  let tone = "neutral";
  if (!admin) {
    detail = siteAsset ? `前端 ${formatAssetVersion(siteAsset)}` : "本機前端";
  } else if (running) {
    detail = "正在重建並發布網站…";
    tone = "warn";
  } else if (update) {
    detail = "有新版可發布到展示站";
    tone = "warn";
  } else if (checking) {
    detail = "檢查網站版本…";
  } else if (unreachable) {
    detail = "網站無法連線";
    tone = "danger";
  } else if (siteVersionData?.status === "current") {
    detail = `網站 ${formatAssetVersion(remote.asset_version || siteAsset)}`;
    tone = "ok";
  } else if (siteVersionData?.status === "unconfigured") {
    detail = "未設定展示站網址";
  } else {
    detail = siteAsset ? `本機 ${formatAssetVersion(siteAsset)}` : "版本資訊";
  }

  const label = `v${version}${commit ? ` · ${commit}${dirty ? "+" : ""}` : ""}`;
  const content = `<span class="site-version-dot" aria-hidden="true"></span>
    <span class="site-version-copy">
      <span class="site-version-label">${escapeHtml(label)}</span>
      <span class="site-version-detail">${escapeHtml(detail)}</span>
    </span>
    ${
      admin
        ? `<span class="site-version-action" aria-hidden="true">${update ? "發布" : "›"}</span>`
        : ""
    }`;
  slot.hidden = false;
  slot.className = `app-sidebar-version is-${tone}`;
  if (admin) {
    slot.innerHTML = `<button type="button" class="site-version-button" id="site-version-button" aria-label="${escapeHtml(
      `專案 ${label}；${detail}；開啟管理設定`,
    )}">${content}</button>`;
    slot
      .querySelector("#site-version-button")
      ?.addEventListener("click", () => {
        window.location.hash = "#/admin";
      });
  } else {
    slot.innerHTML = `<div class="site-version-button is-static">${content}</div>`;
  }
}

async function refreshSiteVersion({ force = false } = {}) {
  renderSiteVersion();
  if (!isAdmin()) {
    siteVersionData = null;
    siteVersionLoaded = false;
    if (siteVersionRetryTimer) {
      window.clearTimeout(siteVersionRetryTimer);
      siteVersionRetryTimer = 0;
    }
    return null;
  }
  if (siteVersionRequest) return siteVersionRequest;
  if (!force && siteVersionLoaded && siteVersionData) return siteVersionData;
  if (siteVersionRetryTimer) {
    window.clearTimeout(siteVersionRetryTimer);
    siteVersionRetryTimer = 0;
  }
  siteVersionRequest = (async () => {
    try {
      const data = force
        ? await api.checkSiteVersion()
        : await api.adminSiteVersion();
      siteVersionData = data;
      siteVersionLoaded = true;
      if (
        data?.remote?.checking ||
        data?.status === "checking"
      ) {
        if (siteVersionRetryCount < 15) {
          siteVersionRetryCount += 1;
          siteVersionRetryTimer = window.setTimeout(() => {
            siteVersionRetryTimer = 0;
            siteVersionLoaded = false;
            void refreshSiteVersion();
          }, 2000);
        }
      } else {
        siteVersionRetryCount = 0;
      }
      return data;
    } catch (error) {
      siteVersionData = {
        status: "unreachable",
        remote: { error: error.message || "無法讀取網站版本。" },
      };
      return siteVersionData;
    } finally {
      siteVersionRequest = null;
      renderSiteVersion();
    }
  })();
  renderSiteVersion();
  return siteVersionRequest;
}

window.addEventListener("judgment:site-version", (event) => {
  siteVersionData = event.detail || null;
  siteVersionLoaded = Boolean(siteVersionData);
  renderSiteVersion();
});

function demoContextChanged(before, after) {
  if (!before || !after) return true;
  return (
    Boolean(before.admin) !== Boolean(after.admin) ||
    Boolean(before.enabled) !== Boolean(after.enabled) ||
    String(before.expiresAt || "") !== String(after.expiresAt || "") ||
    JSON.stringify(before.features || {}) !== JSON.stringify(after.features || {})
  );
}

function initNavGroups() {
  document.querySelectorAll("[data-nav-group]").forEach((group) => {
    const link = group.querySelector(".nav-link[data-route]");
    const submenu = group.querySelector(".nav-submenu");
    if (!link || !submenu) return;
    link.addEventListener("click", (event) => {
      if (
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        event.button !== 0
      ) {
        return;
      }
      if (parseRoute() !== (link.dataset.route || "")) return;
      event.preventDefault();
      const open = !group.classList.contains("is-open");
      group.classList.toggle("is-open", open);
      submenu.hidden = !open;
      link.setAttribute("aria-expanded", String(open));
    });
  });

  document.addEventListener("click", (event) => {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }
    const sublink = event.target.closest?.(".nav-sublink[data-nav-tab]");
    if (!sublink) return;
    const group = sublink.closest("[data-nav-group]");
    const route = String(
      group?.querySelector(".nav-link[data-route]")?.dataset.route || "",
    );
    if (!route || parseRoute() !== route) return;
    event.preventDefault();
    const tab = String(sublink.dataset.navTab || "overview");
    setRouteSubTab(route, tab);
    window.dispatchEvent(
      new CustomEvent("judgment:subnav", { detail: { route, tab } }),
    );
  });

  window.addEventListener("judgment:subnav-sync", (event) => {
    const route = String(event.detail?.route || "");
    if (route) syncNavGroups(route);
  });
}

function initAppSidebar() {
  const sidebar = document.getElementById("app-sidebar");
  const scrim = document.getElementById("app-sidebar-scrim");
  const menuButton = document.getElementById("app-topbar-menu");
  const closeButton = document.getElementById("app-sidebar-close");
  if (!sidebar || !scrim || !menuButton) return;

  const mobileQuery = window.matchMedia("(max-width: 900px)");
  const isMobile = () => mobileQuery.matches;

  const setOpen = (open, { restoreFocus = false } = {}) => {
    const next = Boolean(open && isMobile());
    document.body.classList.toggle("sidebar-open", next);
    menuButton.setAttribute("aria-expanded", String(next));

    if (!isMobile()) {
      sidebar.removeAttribute("inert");
      sidebar.removeAttribute("aria-hidden");
      return;
    }
    if (next) {
      sidebar.removeAttribute("inert");
      sidebar.setAttribute("aria-hidden", "false");
      closeButton?.focus({ preventScroll: true });
    } else {
      sidebar.setAttribute("inert", "");
      sidebar.setAttribute("aria-hidden", "true");
      if (restoreFocus) menuButton.focus({ preventScroll: true });
    }
  };

  const sync = () => {
    if (!isMobile()) {
      document.body.classList.remove("sidebar-open");
      sidebar.removeAttribute("inert");
      sidebar.removeAttribute("aria-hidden");
      menuButton.setAttribute("aria-expanded", "false");
      return;
    }
    const open = document.body.classList.contains("sidebar-open");
    menuButton.setAttribute("aria-expanded", String(open));
    if (open) {
      sidebar.removeAttribute("inert");
      sidebar.setAttribute("aria-hidden", "false");
    } else {
      sidebar.setAttribute("inert", "");
      sidebar.setAttribute("aria-hidden", "true");
    }
  };

  menuButton.addEventListener("click", () => {
    setOpen(!document.body.classList.contains("sidebar-open"));
  });
  closeButton?.addEventListener("click", () =>
    setOpen(false, { restoreFocus: true }),
  );
  scrim.addEventListener("click", () => setOpen(false, { restoreFocus: true }));
  document.addEventListener("keydown", (event) => {
    if (
      event.key === "Escape" &&
      document.body.classList.contains("sidebar-open")
    ) {
      setOpen(false, { restoreFocus: true });
    }
  });
  document
    .querySelectorAll(
      ".nav-link[data-route], .nav-sublink[data-nav-tab], [data-sidebar-new-chat]",
    )
    .forEach((link) => {
      link.addEventListener("click", () => {
        if (isMobile()) setOpen(false);
      });
    });
  sidebar.addEventListener("click", (event) => {
    if (!isMobile()) return;
    if (
      event.target.closest(
        'a, #settings-trigger, [data-rag-action="new-chat"], [data-history-open]',
      )
    ) {
      setOpen(false);
    }
  });
  window.addEventListener("judgment:close-sidebar", () => setOpen(false));
  if (typeof mobileQuery.addEventListener === "function") {
    mobileQuery.addEventListener("change", sync);
  } else if (typeof mobileQuery.addListener === "function") {
    mobileQuery.addListener(sync);
  }
  sync();
}

function syncThemeForPrincipal() {
  const demoVisitor = !isAdmin();
  applyTheme(getStoredTheme({ demoVisitor }), { persist: false, demoVisitor });
}

async function boot() {
  applySharedEntryRoute();
  const bootRoute = parseRoute();
  if (bootRoute === "processing") {
    // Start the cached bytes before auth/demo gating resolves.  The page's
    // own request below reuses this in-flight promise.
    void api.processing({ cached: true, slim: true }).catch(() => null);
  } else if (bootRoute === "quality") {
    void api.quality({ cached: true }).catch(() => null);
  }
  const cachedContext = readCachedDemoContext();
  if (cachedContext) hydrateDemoContext(cachedContext);
  const freshContextPromise = loadDemoContext();
  initDemoLockTooltips();
  initScoreCells();
  initTooltips();
  initNavGroups();
  initAppSidebar();
  initSettings();
  initGlobalShortcuts();
  let updateBadgeReady = false;
  const ensureAdminChrome = () => {
    if (isAdmin() && !updateBadgeReady) {
      initUpdateBadge();
      updateBadgeReady = true;
    }
    if (isAdmin()) void refreshSiteVersion();
  };
  window.addEventListener("hashchange", renderRoute);
  window.addEventListener("judgment:auth-changed", async () => {
    const state = await loadDemoContext();
    setAuthUser(state.me);
    ensureAdminChrome();
    applyDemoShell();
    syncThemeForPrincipal();
    void refreshSiteVersion({ force: true });
    renderRoute();
  });
  window.addEventListener("judgment:demo-denied", async () => {
    const state = await loadDemoContext();
    setAuthUser(state.me);
    ensureAdminChrome();
    applyDemoShell();
    syncThemeForPrincipal();
    renderRoute();
  });
  if (cachedContext) {
    initAuth({ user: cachedContext.me });
    ensureAdminChrome();
    applyDemoShell();
    syncThemeForPrincipal();
    renderRoute();
  }
  const freshContext = await freshContextPromise;
  if (!cachedContext) {
    initAuth({ user: freshContext.me });
    ensureAdminChrome();
    applyDemoShell();
    syncThemeForPrincipal();
    renderRoute();
  } else {
    setAuthUser(freshContext.me);
    ensureAdminChrome();
    applyDemoShell();
    syncThemeForPrincipal();
    if (demoContextChanged(cachedContext, freshContext)) {
      renderRoute();
    }
  }

  await refreshSiteVersion();

  if (needsApiConfiguration()) {
    window.setTimeout(() => {
      const route = parseRoute();
      if (route === "rag" || route === "admin") {
        window.location.hash = isAdmin() ? "#/tests" : "#/home";
      }
    }, 700);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
