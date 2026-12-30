const DEFAULT_TIMEOUT = 30000;
const RAG_TIMEOUT = 300000;
const POWER_AGENT_PORT = 9201;
const API_BASE_STORAGE_KEY = "judgment.api_base";
const ADMIN_TOKEN_STORAGE_KEY = "judgment.admin_token";
export const DEFAULT_FILE_API_BASE = "http://127.0.0.1:9200";

export class ApiError extends Error {
  constructor(message, status = 0, detail = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.detail = detail;
  }
}

function isLocalHostname(hostname) {
  return ["localhost", "127.0.0.1", "::1", "[::1]"].includes(hostname);
}

export function normalizeApiBase(value) {
  let base = String(value ?? "").trim();
  if (!base || base === "/") return "";
  base = base.replace(/\/+$/, "");

  if (!/^https?:\/\//i.test(base) && !base.startsWith("/")) {
    base = `${isLocalHostname(base.split(":")[0]) ? "http" : "https"}://${base}`;
  }

  try {
    const url = new URL(base, window.location.href);
    if (url.protocol !== "http:" && url.protocol !== "https:") return "";
    return `${url.origin}${url.pathname === "/" ? "" : url.pathname.replace(/\/+$/, "")}`;
  } catch (error) {
    return base;
  }
}

export function isValidApiBase(value) {
  const base = normalizeApiBase(value);
  if (!base) return true;
  try {
    const url = new URL(base);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch (error) {
    return false;
  }
}

function queryApiBase() {
  try {
    const params = new URLSearchParams(window.location.search);
    if (!params.has("api")) return null;
    return normalizeApiBase(params.get("api"));
  } catch (error) {
    return null;
  }
}

function storedApiBase() {
  try {
    const value = window.localStorage.getItem(API_BASE_STORAGE_KEY);
    return value === null ? null : normalizeApiBase(value);
  } catch (error) {
    return null;
  }
}

function configuredApiBase() {
  const value = window.JUDGMENT_CONFIG && window.JUDGMENT_CONFIG.apiBase;
  return normalizeApiBase(value || "");
}

export function getApiBase() {
  const query = queryApiBase();
  if (query !== null) return query;

  const stored = storedApiBase();
  if (stored !== null) return stored;

  const configured = configuredApiBase();
  if (configured) return configured;

  if (window.location.protocol === "file:") return DEFAULT_FILE_API_BASE;
  return "";
}

export function hasExplicitApiBase() {
  if (queryApiBase() !== null) return true;
  const stored = storedApiBase();
  if (stored !== null) return Boolean(stored);
  return Boolean(configuredApiBase());
}

export function getApiBaseSource() {
  if (queryApiBase() !== null) return "query";
  if (storedApiBase() !== null) return "storage";
  if (configuredApiBase()) return "config";
  if (window.location.protocol === "file:") return "file-default";
  return "same-origin";
}

export function getPowerBase() {
  const configured = window.JUDGMENT_CONFIG && window.JUDGMENT_CONFIG.powerBase;
  if (configured) return normalizeApiBase(configured);

  let source;
  try {
    source = new URL(getApiBase() || window.location.href);
  } catch (error) {
    return "";
  }
  if (!isLocalHostname(source.hostname)) return "";
  return `http://127.0.0.1:${POWER_AGENT_PORT}`;
}

export function needsApiConfiguration() {
  if (hasExplicitApiBase()) return false;
  if (window.location.protocol === "file:") return false;
  // Only the bundled standalone artifact has config.js. FastAPI serving the
  // source frontend is same-origin even when it binds to a LAN address.
  if (!window.JUDGMENT_CONFIG) return false;
  return !isLocalHostname(window.location.hostname);
}

export function setApiBase(value) {
  const base = normalizeApiBase(value);
  try {
    if (base) window.localStorage.setItem(API_BASE_STORAGE_KEY, base);
    else window.localStorage.removeItem(API_BASE_STORAGE_KEY);
  } catch (error) {
    /* storage may be unavailable */
  }
  return base;
}

export function getAdminToken() {
  try {
    const current = String(
      window.sessionStorage.getItem(ADMIN_TOKEN_STORAGE_KEY) || "",
    ).trim();
    if (current) return current;
    // Migrate tokens stored by older builds, then remove the persistent copy.
    const legacy = String(
      window.localStorage.getItem(ADMIN_TOKEN_STORAGE_KEY) || "",
    ).trim();
    if (legacy) {
      window.sessionStorage.setItem(ADMIN_TOKEN_STORAGE_KEY, legacy);
      window.localStorage.removeItem(ADMIN_TOKEN_STORAGE_KEY);
      return legacy;
    }
    return "";
  } catch (error) {
    return "";
  }
}

export function setAdminToken(value) {
  const token = String(value || "").trim();
  try {
    if (token) window.sessionStorage.setItem(ADMIN_TOKEN_STORAGE_KEY, token);
    else window.sessionStorage.removeItem(ADMIN_TOKEN_STORAGE_KEY);
    // Never leave a persistent legacy copy behind.
    window.localStorage.removeItem(ADMIN_TOKEN_STORAGE_KEY);
  } catch (error) {
    /* storage may be unavailable */
  }
  return token;
}

function adminTokenForRequest() {
  // Never send the admin token to an API base supplied by ?api= — that URL
  // could be an attacker-controlled endpoint.
  if (getApiBaseSource() === "query") return "";
  return getAdminToken();
}

export function apiBaseLabel(base = getApiBase()) {
  return base || "同源（目前網域）";
}

export function apiUrl(path, base = getApiBase()) {
  if (!base) return path;
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

// The ?api= query parameter is user-controlled.  Auth redirects and session
// probes must not follow it; the admin-token path remains available for
// explicitly configured API bases.
export function getAuthApiBase() {
  if (getApiBaseSource() === "query") return "";
  return getApiBase();
}

async function sseTicketForRequest() {
  const token = adminTokenForRequest();
  const headers = { Accept: "application/json" };
  if (token) headers["X-Judgment-Admin-Token"] = token;
  try {
    const response = await fetch(apiUrl("/api/auth/sse-ticket"), {
      method: "POST",
      headers,
      credentials: "include",
    });
    if (!response.ok) return "";
    const payload = await response.json();
    return String(payload.ticket || "");
  } catch (error) {
    return "";
  }
}

export function subscribeRefresh(
  topics,
  onRefresh,
  { onError = null, onProgress = null } = {},
) {
  if (document.body.classList.contains("is-demo-visitor")) {
    return () => {};
  }
  const list = (Array.isArray(topics) ? topics : [topics])
    .map((topic) => String(topic || "").trim())
    .filter(Boolean);
  if (!list.length || typeof EventSource === "undefined") {
    return () => {};
  }
  let source = null;
  let opened = 0;
  let closed = false;
  let retryTimer = null;

  const handleRefresh = (event) => {
    let payload = {};
    try {
      payload = JSON.parse(event.data || "{}");
    } catch (error) {
      payload = {};
    }
    // The initial event can carry the authoritative snapshot.  Topics that
    // only send a refresh notification still skip the first event after the
    // page's initial load, as before.
    if (payload.initial && opened <= 1 && !payload.snapshot) return;
    onRefresh?.(payload.topic || list[0], payload);
  };
  const handleProgress = (event) => {
    let payload = {};
    try {
      payload = JSON.parse(event.data || "{}");
    } catch (error) {
      payload = {};
    }
    onProgress?.(payload.topic || list[0], payload);
  };

  const connect = async () => {
    if (closed) return;
    const ticket = await sseTicketForRequest();
    if (closed) return;
    const params = new URLSearchParams({ topic: list.join(",") });
    if (ticket) params.set("ticket", ticket);
    source = new EventSource(
      apiUrl(`/api/events/stream?${params.toString()}`),
      { withCredentials: true },
    );
    source.onopen = () => {
      opened += 1;
      if (retryTimer) {
        window.clearTimeout(retryTimer);
        retryTimer = null;
      }
    };
    source.addEventListener("refresh", handleRefresh);
    source.addEventListener("progress", handleProgress);
    source.onerror = () => {
      onError?.();
      if (closed || !source) return;
      source.close();
      source = null;
      if (retryTimer) return;
      retryTimer = window.setTimeout(() => {
        retryTimer = null;
        connect();
      }, 3000);
    };
  };

  connect();
  return () => {
    closed = true;
    if (retryTimer) {
      window.clearTimeout(retryTimer);
      retryTimer = null;
    }
    if (source) {
      source.removeEventListener("refresh", handleRefresh);
      source.removeEventListener("progress", handleProgress);
      source.close();
      source = null;
    }
  };
}

const processingRequestCache = new Map();

const qualityRequestCache = new Map();

function requestQuality({ cached = false } = {}) {
  const key = cached ? "/api/quality?cached=1" : "/api/quality";
  const existing = qualityRequestCache.get(key);
  if (existing) return existing;
  const promise = request(key, {
    timeout: 180000,
    trackClient: false,
  });
  qualityRequestCache.set(key, promise);
  const clear = () =>
    window.setTimeout(() => {
      if (qualityRequestCache.get(key) === promise) {
        qualityRequestCache.delete(key);
      }
    }, 1500);
  promise.then(clear, clear);
  return promise;
}

function requestProcessing({ cached = false, slim = false } = {}) {
  const params = new URLSearchParams();
  if (cached) params.set("cached", "1");
  if (slim) params.set("slim", "1");
  const query = params.toString();
  const key = `/api/processing${query ? `?${query}` : ""}`;
  const existing = processingRequestCache.get(key);
  if (existing) return existing;
  const promise = request(key, {
    timeout: 45000,
    trackClient: false,
  });
  processingRequestCache.set(key, promise);
  const clear = () =>
    window.setTimeout(() => {
      if (processingRequestCache.get(key) === promise) {
        processingRequestCache.delete(key);
      }
    }, 1500);
  promise.then(clear, clear);
  return promise;
}

function networkErrorMessage(base) {
  const where = base ? `（${base}）` : "";
  return `無法連線到伺服器${where}，請確認後端是否啟動，或到「系統測試」頁設定後端位址。`;
}

async function request(path, options = {}) {
  const { base: explicitBase, ...fetchOptions } = options;
  const base =
    explicitBase !== undefined ? normalizeApiBase(explicitBase) : getApiBase();
  const controller = new AbortController();
  const timeout = options.timeout === undefined ? DEFAULT_TIMEOUT : options.timeout;
  const timer =
    timeout > 0
      ? window.setTimeout(() => controller.abort(), timeout)
      : null;
  const clientStartedAt = Date.now();
  const clientStarted = performance.now();
  const requestId = options.requestId || newRequestId();
  const headers = {
    Accept: "application/json",
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    "X-Judgment-Request-Id": requestId,
    "X-Judgment-Client-Started-At": String(clientStartedAt),
    ...(adminTokenForRequest()
      ? { "X-Judgment-Admin-Token": adminTokenForRequest() }
      : {}),
    ...(options.headers || {}),
  };

  let response;
  try {
    response = await fetch(apiUrl(path, base), {
      ...fetchOptions,
      headers,
      credentials: "include",
      signal: controller.signal,
    });
  } catch (error) {
    if (error.name === "AbortError") {
      throw new ApiError("請求逾時，請稍後再試。", 0, null);
    }
    throw new ApiError(networkErrorMessage(base), 0, error);
  } finally {
    if (timer) window.clearTimeout(timer);
  }

  let payload = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    try {
      payload = await response.json();
    } catch (error) {
      payload = null;
    }
  } else {
    try {
      payload = await response.text();
    } catch (error) {
      payload = null;
    }
  }

  const responseReceived = performance.now();
  const responseRequestId =
    response.headers.get("X-Judgment-Request-Id") || requestId;
  if (options.trackClient !== false && responseRequestId) {
    const totalMs = Math.round(performance.now() - clientStarted);
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        reportClientTiming({
          request_id: responseRequestId,
          route: `${window.location.pathname}${window.location.hash || ""}`,
          total_ms: totalMs,
          render_ms: Math.max(0, Math.round(performance.now() - responseReceived)),
          status: response.ok ? "success" : "failed",
        });
      });
    });
  }

  if (!response.ok) {
    if (
      response.status === 403 &&
      payload &&
      typeof payload === "object" &&
      ["demo_closed", "demo_hard_disabled"].includes(
        payload.code,
      )
    ) {
      window.dispatchEvent(
        new CustomEvent("judgment:demo-denied", { detail: payload }),
      );
    }
    const detail =
      payload && typeof payload === "object" ? payload.detail || payload.message : payload;
    const message =
      typeof detail === "string" && detail
        ? detail
        : `伺服器回應 ${response.status}，請稍後再試。`;
    throw new ApiError(message, response.status, detail);
  }

  return payload;
}

function newRequestId() {
  try {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID().replace(/-/g, "").slice(0, 32);
    }
  } catch (error) {
    /* fall through */
  }
  return `req${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
}

function reportClientTiming(payload) {
  if (document.body.classList.contains("is-demo-visitor")) return;
  try {
    fetch(apiUrl("/api/performance/client", getApiBase()), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
      credentials: "include",
      keepalive: true,
    }).catch(() => {});
  } catch (error) {
    /* performance telemetry must never break the page */
  }
}

export async function testApiConnection(value) {
  const base = normalizeApiBase(value);
  if (!isValidApiBase(base)) {
    throw new ApiError("API 位址格式不正確，請輸入 http:// 或 https:// 開頭的網址。");
  }
  const started = performance.now();
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(apiUrl("/api/health", base), {
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new ApiError(`API 回應 ${response.status}。`, response.status);
    }
    const payload = await response.json();
    return {
      base,
      version: payload.version || "—",
      duration_ms: Math.round(performance.now() - started),
    };
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error.name === "AbortError") {
      throw new ApiError("連線測試逾時，請確認 API 位址與網路。", 0, error);
    }
    throw new ApiError(networkErrorMessage(base), 0, error);
  } finally {
    window.clearTimeout(timer);
  }
}

async function powerRequest(path, { method = "GET" } = {}) {
  const base = getPowerBase();
  if (!base) {
    throw new ApiError("電源控制僅支援本機後端（localhost 或 127.0.0.1）。");
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 45000);
  let response;
  try {
    response = await fetch(`${base}${path}`, {
      method,
      headers: {
        Accept: "application/json",
        "X-Judgment-Power": "1",
      },
      signal: controller.signal,
    });
  } catch (error) {
    if (error.name === "AbortError") {
      throw new ApiError("電源控制器逾時，請確認後端是否已啟動。", 0, error);
    }
    throw new ApiError(
      "無法連線到本機電源控制器（9201）。請確認後端是以 judgment-web 啟動，或執行 judgment-power-agent。",
      0,
      error,
    );
  } finally {
    window.clearTimeout(timer);
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch (error) {
    payload = null;
  }
  if (!response.ok) {
    const detail =
      payload && typeof payload === "object" && payload.detail
        ? payload.detail
        : `電源控制器回應 ${response.status}。`;
    throw new ApiError(detail, response.status, payload);
  }
  return payload;
}

export const powerApi = {
  status() {
    return powerRequest("/api/power/status");
  },
  start() {
    return powerRequest("/api/power/start", { method: "POST" });
  },
  stop() {
    return powerRequest("/api/power/stop", { method: "POST" });
  },
};

export const api = {
  health() {
    return request("/api/health");
  },

  authMe() {
    return request("/api/auth/me", {
      base: getAuthApiBase(),
      trackClient: false,
    });
  },

  authLogout() {
    return request("/api/auth/logout", {
      method: "POST",
      base: getAuthApiBase(),
      trackClient: false,
    });
  },

  authLogoutAll() {
    return request("/api/auth/logout-all", {
      method: "POST",
      base: getAuthApiBase(),
      trackClient: false,
    });
  },

  demoStatus() {
    return request("/api/demo/status", {
      timeout: 15000,
      trackClient: false,
    });
  },

  adminDemo() {
    return request("/api/admin/demo", {
      timeout: 15000,
      trackClient: false,
    });
  },

  updateDemo(payload) {
    return request("/api/admin/demo", {
      method: "PUT",
      body: JSON.stringify(payload),
      timeout: 30000,
      trackClient: false,
    });
  },

  adminSecurityAudit(limit = 20) {
    return request(
      `/api/admin/security-audit?limit=${encodeURIComponent(limit)}`,
      {
        timeout: 15000,
        trackClient: false,
      },
    );
  },

  closeDemo() {
    return request("/api/admin/demo/close", {
      method: "POST",
      body: JSON.stringify({}),
      timeout: 30000,
      trackClient: false,
    });
  },

  adminSiteVersion() {
    return request("/api/admin/site", {
      timeout: 15000,
      trackClient: false,
    });
  },

  checkSiteVersion() {
    return request("/api/admin/site/check", {
      method: "POST",
      body: JSON.stringify({}),
      timeout: 30000,
      trackClient: false,
    });
  },

  deploySiteVersion() {
    return request("/api/admin/site/deploy", {
      method: "POST",
      body: JSON.stringify({}),
      timeout: 30000,
      trackClient: false,
    });
  },

  demoAudit(limit = 20) {
    const params = new URLSearchParams({ limit: String(limit) });
    return request(`/api/admin/demo/audit?${params.toString()}`, {
      timeout: 15000,
      trackClient: false,
    });
  },

  status() {
    return request("/api/status", { trackClient: false });
  },

  ollamaHosts() {
    return request("/api/llama-server/hosts", {
      timeout: 30000,
      trackClient: false,
    });
  },

  addOllamaHost(payload) {
    return request("/api/llama-server/hosts", {
      method: "POST",
      body: JSON.stringify(payload),
      timeout: 30000,
      trackClient: false,
    });
  },

  updateOllamaHost(hostId, payload) {
    return request(`/api/llama-server/hosts/${encodeURIComponent(hostId)}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
      timeout: 30000,
      trackClient: false,
    });
  },

  deleteOllamaHost(hostId) {
    return request(`/api/llama-server/hosts/${encodeURIComponent(hostId)}`, {
      method: "DELETE",
      timeout: 30000,
      trackClient: false,
    });
  },

  activateOllamaHost(hostId) {
    return request(
      `/api/llama-server/hosts/${encodeURIComponent(hostId)}/activate`,
      { method: "POST", timeout: 30000, trackClient: false },
    );
  },

  deactivateOllamaHosts() {
    return request("/api/llama-server/hosts/deactivate", {
      method: "POST",
      timeout: 30000,
      trackClient: false,
    });
  },

  reorderOllamaHosts(hostIds) {
    return request("/api/llama-server/hosts/reorder", {
      method: "POST",
      body: JSON.stringify({ host_ids: hostIds }),
      timeout: 30000,
      trackClient: false,
    });
  },

  checkOllamaCapabilities() {
    return request("/api/llama-server/hosts/capabilities/test", {
      method: "POST",
      timeout: 180000,
      trackClient: false,
    });
  },

  selectOllamaModel(hostId, payload) {
    return request(
      `/api/llama-server/hosts/${encodeURIComponent(hostId)}/models/select`,
      {
        method: "POST",
        body: JSON.stringify(payload),
        timeout: 30000,
        trackClient: false,
      },
    );
  },

  clearOllamaModel(hostId, payload) {
    return request(
      `/api/llama-server/hosts/${encodeURIComponent(hostId)}/models/clear`,
      {
        method: "POST",
        body: JSON.stringify(payload),
        timeout: 30000,
        trackClient: false,
      },
    );
  },

  systemUsage() {
    return request("/api/system-usage", { trackClient: false });
  },

  indexVersions() {
    return request("/api/index-versions", { trackClient: false });
  },

  indexVersion(versionId) {
    return request(`/api/index-versions/${encodeURIComponent(versionId)}`, {
      trackClient: false,
    });
  },

  validateIndexVersion(versionId) {
    return request(
      `/api/index-versions/${encodeURIComponent(versionId)}/validate`,
      { method: "POST", trackClient: false },
    );
  },

  activateIndexVersion(versionId) {
    return request(
      `/api/index-versions/${encodeURIComponent(versionId)}/activate`,
      { method: "POST", trackClient: false },
    );
  },

  rollbackIndexVersion() {
    return request("/api/index-versions/rollback", {
      method: "POST",
      trackClient: false,
    });
  },

  reconcileIndexAlias(repair = false) {
    return request("/api/index-alias/reconcile", {
      method: "POST",
      body: JSON.stringify({ repair: Boolean(repair) }),
      trackClient: false,
    });
  },

  catalog() {
    return request("/api/catalog");
  },

  homeSummary() {
    return request("/api/home");
  },

  judgmentStats() {
    return request("/api/judgment-stats");
  },

  query({ database, filters, page = 1, pageSize = 25 }) {
    return request("/api/query", {
      method: "POST",
      body: JSON.stringify({
        database,
        filters,
        page,
        page_size: pageSize,
      }),
    });
  },

  dataSuggest({ kind, query = "", limit = 12 }) {
    const params = new URLSearchParams({
      kind,
      query,
      limit: String(limit),
    });
    return request(`/api/data/suggest?${params.toString()}`, {
      timeout: 45000,
      trackClient: false,
    });
  },

  schemaSuggest({ database, table, column, query, limit = 1000 }) {
    const params = new URLSearchParams({
      database,
      table,
      column,
      q: query || "",
      limit: String(limit),
    });
    return request(`/api/schema/suggest?${params.toString()}`, {
      timeout: 30000,
    });
  },

  lawDetail(lawKey, sourceType = "", versionId = "", articleNo = "") {
    const params = new URLSearchParams({ law_key: lawKey });
    if (sourceType) params.set("source_type", sourceType);
    if (versionId) params.set("version_id", String(versionId));
    if (articleNo) params.set("article_no", String(articleNo));
    return request(`/api/law?${params.toString()}`, { timeout: 45000 });
  },

  judgmentDetail(jid, source = "") {
    const params = new URLSearchParams({ jid });
    if (source) params.set("source", source);
    return request(`/api/judgment?${params.toString()}`, { timeout: 45000 });
  },

  testMode() {
    return request("/api/test-mode", { trackClient: false });
  },

  llmModels() {
    return request("/api/llm/models", {
      timeout: 60000,
      trackClient: false,
    });
  },

  testLlmModels() {
    return request("/api/llm/models/test", {
      method: "POST",
      timeout: 120000,
      trackClient: false,
    });
  },

  rerankStatus() {
    return request("/api/rerank/status", {
      timeout: 60000,
      trackClient: false,
    });
  },

  testReranker() {
    return request("/api/rerank/test", {
      method: "POST",
      timeout: 120000,
      trackClient: false,
    });
  },

  selectLlmModel(model, hostId = null) {
    return request("/api/llm/model", {
      method: "POST",
      body: JSON.stringify({ model, host_id: hostId }),
      timeout: 30000,
      trackClient: false,
    });
  },

  setTestMode(enabled) {
    return request("/api/test-mode", {
      method: "POST",
      body: JSON.stringify({ enabled: Boolean(enabled) }),
      trackClient: false,
    });
  },

  testRuns(limit = 20) {
    const params = new URLSearchParams({ limit: String(limit) });
    return request(`/api/test-runs?${params.toString()}`, {
      trackClient: false,
    });
  },

  testRunCurrent() {
    return request("/api/test-runs/current", { trackClient: false });
  },

  testRun(runId) {
    return request(`/api/test-runs/${encodeURIComponent(runId)}`, {
      trackClient: false,
    });
  },

  performanceOptions() {
    return request("/api/performance/options", { trackClient: false });
  },

  performance(filters = {}, page = 1, pageSize = 25) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(filters)) {
      if (value === null || value === undefined || value === "") continue;
      params.set(key, String(value));
    }
    params.set("page", String(page));
    params.set("page_size", String(pageSize));
    return request(`/api/performance?${params.toString()}`, {
      timeout: 45000,
      trackClient: false,
    });
  },

  quality({ cached = false } = {}) {
    return requestQuality({ cached });
  },

  demoQuality() {
    return request("/api/demo/quality", {
      timeout: 20000,
      trackClient: false,
    });
  },

  processing({ cached = false, slim = false } = {}) {
    return requestProcessing({ cached, slim });
  },

  demoProcessing() {
    return request("/api/demo/processing", {
      timeout: 20000,
      trackClient: false,
    });
  },

  processingActive() {
    return request("/api/processing/active", {
      timeout: 3000,
      trackClient: false,
    });
  },

  judgmentDownloadStatus() {
    return request("/api/judgment-download/status", {
      timeout: 30000,
      trackClient: false,
    });
  },

  versioningSummary() {
    return request("/api/versioning/summary", { trackClient: false });
  },

  updatesStatus() {
    return request("/api/updates/status", { trackClient: false });
  },

  checkCourts() {
    return request("/api/courts/check", {
      timeout: 60000,
      trackClient: false,
    });
  },

  checkLawVersions() {
    return request("/api/law-versions/check", {
      timeout: 60000,
      trackClient: false,
    });
  },

  checkUpdates(sourceTypes = []) {
    const payload = Array.isArray(sourceTypes) && sourceTypes.length
      ? { source_types: sourceTypes }
      : {};
    return request("/api/updates/check", {
      method: "POST",
      body: JSON.stringify(payload),
      timeout: 120000,
      trackClient: false,
    });
  },

  versioningSnapshots(params = {}) {
    const query = new URLSearchParams();
    if (params.issue_month) query.set("issue_month", params.issue_month);
    if (params.limit) query.set("limit", String(params.limit));
    return request(`/api/versioning/judgments/snapshots?${query.toString()}`, {
      trackClient: false,
    });
  },

  versioningChanges(params = {}) {
    const query = new URLSearchParams();
    if (params.issue_month) query.set("issue_month", params.issue_month);
    if (params.since_id) query.set("since_id", String(params.since_id));
    if (params.limit) query.set("limit", String(params.limit));
    return request(`/api/versioning/judgments/changes?${query.toString()}`, {
      trackClient: false,
    });
  },

  versioningJudgment(jid) {
    return request(`/api/versioning/judgments/${encodeURIComponent(jid)}`, {
      trackClient: false,
    });
  },

  versioningVersion(versionId) {
    return request(
      `/api/versioning/judgments/versions/${encodeURIComponent(versionId)}`,
      { trackClient: false },
    );
  },

  versioningVector(jid, versionId) {
    return request(
      `/api/versioning/judgments/${encodeURIComponent(jid)}/vectors/${encodeURIComponent(versionId)}`,
      { trackClient: false },
    );
  },

  versioningAudit(params = {}) {
    const query = new URLSearchParams();
    if (params.issue_month) query.set("issue_month", params.issue_month);
    if (params.since_id) query.set("since_id", String(params.since_id));
    if (params.limit) query.set("limit", String(params.limit || 500));
    return request(`/api/versioning/audit?${query.toString()}`, {
      trackClient: false,
    });
  },

  questionBankStats() {
    return request("/api/question-bank/stats", { trackClient: false });
  },

  questionBankItems(filters = {}, limit = 50, offset = 0) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(filters)) {
      if (value === null || value === undefined || value === "") continue;
      if (Array.isArray(value)) {
        for (const item of value) {
          if (item === null || item === undefined || item === "") continue;
          params.append(key, String(item));
        }
        continue;
      }
      params.set(key, String(value));
    }
    params.set("limit", String(limit));
    params.set("offset", String(offset));
    return request(`/api/question-bank/items?${params.toString()}`, {
      timeout: 45000,
      trackClient: false,
    });
  },

  questionBankTags(query = "", limit = 12) {
    const params = new URLSearchParams({ query, limit: String(limit) });
    return request(`/api/question-bank/tags?${params.toString()}`, {
      timeout: 45000,
      trackClient: false,
    });
  },

  questionBankItem(itemId) {
    return request(`/api/question-bank/items/${encodeURIComponent(itemId)}`, {
      timeout: 45000,
      trackClient: false,
    });
  },

  createQuestionBankItem(payload) {
    return request("/api/question-bank/items", {
      method: "POST",
      body: JSON.stringify(payload),
      timeout: 45000,
      trackClient: false,
    });
  },

  createQuestionBankItemWithAI(payload) {
    return request("/api/question-bank/ai-items", {
      method: "POST",
      body: JSON.stringify(payload),
      timeout: 420000,
      trackClient: false,
    });
  },

  updateQuestionBankItem(itemId, payload) {
    return request(`/api/question-bank/items/${encodeURIComponent(itemId)}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
      timeout: 45000,
      trackClient: false,
    });
  },

  deleteQuestionBankItem(itemId) {
    return request(`/api/question-bank/items/${encodeURIComponent(itemId)}`, {
      method: "DELETE",
      timeout: 45000,
      trackClient: false,
    });
  },

  restoreQuestionBankItem(itemId) {
    return request(
      `/api/question-bank/items/${encodeURIComponent(itemId)}/restore`,
      {
        method: "POST",
        timeout: 45000,
        trackClient: false,
      },
    );
  },

  submitQuestionBankItemForReview(itemId) {
    return request(
      `/api/question-bank/items/${encodeURIComponent(itemId)}/submit`,
      {
        method: "POST",
        timeout: 45000,
        trackClient: false,
      },
    );
  },

  reviewQuestionBankItem(itemId, payload) {
    return request(
      `/api/question-bank/items/${encodeURIComponent(itemId)}/review`,
      {
        method: "POST",
        body: JSON.stringify(payload),
        timeout: 45000,
        trackClient: false,
      },
    );
  },

  importQuestionBank(payload) {
    return request("/api/question-bank/import", {
      method: "POST",
      body: JSON.stringify(payload),
      timeout: 45000,
      trackClient: false,
    });
  },

  exportQuestionBank({ status = "accepted" } = {}) {
    const params = new URLSearchParams({ status });
    return request(`/api/question-bank/export?${params.toString()}`, {
      timeout: 45000,
      trackClient: false,
    });
  },

  revalidateQuestionBank() {
    return request("/api/question-bank/revalidate", {
      method: "POST",
      body: JSON.stringify({}),
      timeout: 120000,
      trackClient: false,
    });
  },

  benchmarkReadyQuestions(limit = 200) {
    return request(`/api/question-bank/benchmark-ready?limit=${limit}`, {
      timeout: 45000,
      trackClient: false,
    });
  },

  benchmarkSuites() {
    return request("/api/benchmark/suites", {
      timeout: 45000,
      trackClient: false,
    });
  },

  benchmarkSuiteLatestAnswers(suiteId) {
    return request(
      `/api/benchmark/suites/${encodeURIComponent(suiteId)}/latest-answers`,
      { timeout: 45000, trackClient: false },
    );
  },

  removeBenchmarkSuiteItem(suiteId, itemId) {
    return request(
      `/api/benchmark/suites/${encodeURIComponent(suiteId)}/items/${encodeURIComponent(itemId)}`,
      { method: "DELETE", timeout: 45000, trackClient: false },
    );
  },

  createBenchmarkSuite(payload) {
    return request("/api/benchmark/suites", {
      method: "POST",
      body: JSON.stringify(payload),
      timeout: 45000,
      trackClient: false,
    });
  },

  updateBenchmarkSuite(suiteId, payload) {
    return request(`/api/benchmark/suites/${encodeURIComponent(suiteId)}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
      timeout: 45000,
      trackClient: false,
    });
  },

  deleteBenchmarkSuite(suiteId) {
    return request(`/api/benchmark/suites/${encodeURIComponent(suiteId)}`, {
      method: "DELETE",
      timeout: 45000,
      trackClient: false,
    });
  },

  benchmarkRuns(limit = 20) {
    return request(`/api/benchmark/runs?limit=${limit}`, {
      timeout: 45000,
      trackClient: false,
    });
  },

  startBenchmarkRun(payload) {
    return request("/api/benchmark/runs", {
      method: "POST",
      body: JSON.stringify(payload),
      timeout: 45000,
      trackClient: false,
    });
  },

  benchmarkRun(runId, includeCases = true) {
    return request(
      `/api/benchmark/runs/${encodeURIComponent(runId)}?include_cases=${includeCases}`,
      { timeout: 45000, trackClient: false },
    );
  },

  stopBenchmarkRun(runId) {
    return request(
      `/api/benchmark/runs/${encodeURIComponent(runId)}/stop`,
      {
        method: "POST",
        body: JSON.stringify({}),
        timeout: 45000,
        trackClient: false,
      },
    );
  },

  reviewBenchmarkResult(resultId, payload) {
    return request(
      `/api/benchmark/results/${encodeURIComponent(resultId)}/review`,
      {
        method: "POST",
        body: JSON.stringify(payload),
        timeout: 45000,
        trackClient: false,
      },
    );
  },

  benchmarkModels() {
    return request("/api/benchmark/models", {
      timeout: 45000,
      trackClient: false,
    });
  },

  benchmarkFingerprintHistory(fingerprint, limit = 50) {
    return request(
      `/api/benchmark/fingerprints/${encodeURIComponent(fingerprint)}?limit=${limit}`,
      { timeout: 45000, trackClient: false },
    );
  },

  processingPlan() {
    return request("/api/processing/plan", {
      timeout: 45000,
      trackClient: false,
    });
  },

  startProcessingWorkflow(workflowId) {
    return request(
      `/api/processing/workflows/${encodeURIComponent(workflowId)}/run`,
      { method: "POST", body: JSON.stringify({}) },
    );
  },

  startProcessingUpdate(index = false) {
    return request("/api/processing/update", {
      method: "POST",
      body: JSON.stringify({ index: Boolean(index) }),
      timeout: 45000,
      trackClient: false,
    });
  },

  stopProcessingUpdate() {
    return request("/api/processing/stop", {
      method: "POST",
      body: JSON.stringify({}),
      timeout: 45000,
      trackClient: false,
    });
  },

  rag(question, options = {}) {
    return request("/api/rag/query", {
      method: "POST",
      body: JSON.stringify({
        question,
        conversation_id: options.conversationId || "",
      }),
      timeout: options.testMode ? 0 : RAG_TIMEOUT,
    });
  },

  ragShareCreate(payload) {
    return request("/api/rag/share", {
      method: "POST",
      body: JSON.stringify(payload),
      timeout: 30000,
      trackClient: false,
    });
  },

  ragShareGet(shareId) {
    return request(`/api/rag/share/${encodeURIComponent(shareId)}`, {
      timeout: 30000,
      trackClient: false,
    });
  },

  ragFeedbackCreate(payload) {
    return request("/api/rag/feedback", {
      method: "POST",
      body: JSON.stringify(payload),
      timeout: 30000,
      trackClient: false,
    });
  },

  ragQuestionCandidateCreate(payload) {
    return request("/api/rag/question-bank-candidate", {
      method: "POST",
      body: JSON.stringify(payload),
      timeout: 30000,
      trackClient: false,
    });
  },

  ragFeedbackStats() {
    return request("/api/rag/feedback/stats", {
      timeout: 30000,
      trackClient: false,
    });
  },

  ragOpencodeSummary() {
    return request("/api/rag/opencode/summary", {
      timeout: 30000,
      trackClient: false,
    });
  },

  ragOpencodeQueue(params = {}) {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === null || value === "") continue;
      query.set(key, String(value));
    }
    const suffix = query.toString() ? `?${query.toString()}` : "";
    return request(`/api/rag/opencode/queue${suffix}`, {
      timeout: 45000,
      trackClient: false,
    });
  },

  ragOpencodeBatches(params = {}) {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === null || value === "") continue;
      query.set(key, String(value));
    }
    const suffix = query.toString() ? `?${query.toString()}` : "";
    return request(`/api/rag/opencode/batches${suffix}`, {
      timeout: 45000,
      trackClient: false,
    });
  },

  ragOpencodeBatchCreate(payload) {
    return request("/api/rag/opencode/batches", {
      method: "POST",
      body: JSON.stringify(payload),
      timeout: 60000,
      trackClient: false,
    });
  },

  ragOpencodeBatchDetail(batchId) {
    return request(
      `/api/rag/opencode/batches/${encodeURIComponent(batchId)}`,
      { timeout: 60000, trackClient: false },
    );
  },

  ragOpencodeBatchUpdate(batchId, payload) {
    return request(
      `/api/rag/opencode/batches/${encodeURIComponent(batchId)}`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
        timeout: 30000,
        trackClient: false,
      },
    );
  },

  ragOpencodeBatchDeliver(batchId) {
    return request(
      `/api/rag/opencode/batches/${encodeURIComponent(batchId)}/deliver`,
      {
        method: "POST",
        body: JSON.stringify({}),
        timeout: 45000,
        trackClient: false,
      },
    );
  },

  ragOpencodeBatchRerun(batchId, limit = 5) {
    return request(
      `/api/rag/opencode/batches/${encodeURIComponent(batchId)}/rerun`,
      {
        method: "POST",
        body: JSON.stringify({ limit }),
        timeout: 0,
        trackClient: false,
      },
    );
  },

  ragOpencodeItemUpdate(batchId, itemId, payload) {
    return request(
      `/api/rag/opencode/batches/${encodeURIComponent(batchId)}/items/${encodeURIComponent(itemId)}`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
        timeout: 30000,
        trackClient: false,
      },
    );
  },

  ragOpencodeItemAccept(batchId, itemId, payload = {}) {
    return request(
      `/api/rag/opencode/batches/${encodeURIComponent(batchId)}/items/${encodeURIComponent(itemId)}/accept`,
      {
        method: "POST",
        body: JSON.stringify(payload),
        timeout: 30000,
        trackClient: false,
      },
    );
  },

  ragOpencodeItemReject(batchId, itemId, payload = {}) {
    return request(
      `/api/rag/opencode/batches/${encodeURIComponent(batchId)}/items/${encodeURIComponent(itemId)}/reject`,
      {
        method: "POST",
        body: JSON.stringify(payload),
        timeout: 30000,
        trackClient: false,
      },
    );
  },

  ragOpencodeBatchAccept(batchId, payload = {}) {
    return request(
      `/api/rag/opencode/batches/${encodeURIComponent(batchId)}/accept`,
      {
        method: "POST",
        body: JSON.stringify(payload),
        timeout: 60000,
        trackClient: false,
      },
    );
  },

  async ragOpencodeHandoffDownload(batchId) {
    const token = adminTokenForRequest();
    const response = await fetch(
      apiUrl(
        `/api/rag/opencode/batches/${encodeURIComponent(batchId)}/handoff`,
      ),
      {
        credentials: "include",
        cache: "no-store",
        headers: token ? { "X-Judgment-Admin-Token": token } : {},
      },
    );
    if (!response.ok) {
      throw new Error(`下載 handoff 失敗（HTTP ${response.status}）`);
    }
    return response.blob();
  },

  speckitDocuments() {
    return request("/api/speckit/documents", {
      timeout: 45000,
      trackClient: false,
    });
  },

  speckitDocument(path) {
    return request(
      `/api/speckit/document?path=${encodeURIComponent(String(path || ""))}`,
      { timeout: 45000, trackClient: false },
    );
  },

  requirementFile(path) {
    return request(
      `/api/requirements/file?path=${encodeURIComponent(String(path || ""))}`,
      { timeout: 45000, trackClient: false },
    );
  },

  speckitImplementation() {
    return request("/api/speckit/implementation", {
      timeout: 45000,
      trackClient: false,
    });
  },

  speckitAcceptance() {
    return request("/api/speckit/acceptance", {
      timeout: 45000,
      trackClient: false,
    });
  },

  speckitUpdateAcceptance(itemId, payload = {}) {
    return request(
      `/api/speckit/acceptance/items/${encodeURIComponent(String(itemId || ""))}`,
      {
        method: "POST",
        body: JSON.stringify(payload),
        timeout: 45000,
        trackClient: false,
      },
    );
  },

  speckitBulkAcceptance(documentPath, status = "pass") {
    return request("/api/speckit/acceptance/bulk", {
      method: "POST",
      body: JSON.stringify({
        document: String(documentPath || ""),
        status: String(status || "pass"),
      }),
      timeout: 45000,
      trackClient: false,
    });
  },

  graphArticleRelations(params = {}) {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === null || value === "") continue;
      query.set(key, String(value));
    }
    return request(`/api/graph/articles/relations?${query.toString()}`, {
      timeout: 45000,
      trackClient: false,
    });
  },

  graphArticleSearch(q, limit = 20, lawName = "") {
    const query = new URLSearchParams({
      q: String(q || ""),
      limit: String(limit),
    });
    if (String(lawName || "").trim()) {
      query.set("law_name", String(lawName).trim());
    }
    return request(`/api/graph/articles/search?${query.toString()}`, {
      timeout: 30000,
      trackClient: false,
    });
  },

  graphNodeSearch(q, limit = 12) {
    const query = new URLSearchParams({
      q: String(q || ""),
      limit: String(limit),
    });
    return request(`/api/graph/nodes/search?${query.toString()}`, {
      timeout: 60000,
      trackClient: false,
    });
  },

  graphNodeNeighborhood(params = {}) {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === null || value === "") continue;
      query.set(key, String(value));
    }
    return request(`/api/graph/nodes/neighborhood?${query.toString()}`, {
      timeout: 60000,
      trackClient: false,
    });
  },

  speckitRecords(params = {}) {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === null || value === "") continue;
      query.set(key, String(value));
    }
    const suffix = query.toString() ? `?${query.toString()}` : "";
    return request(`/api/speckit/records${suffix}`, {
      timeout: 45000,
      trackClient: false,
    });
  },

  ragFeedbackList(params = {}) {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === null || value === "") continue;
      query.set(key, String(value));
    }
    const suffix = query.toString() ? `?${query.toString()}` : "";
    return request(`/api/rag/feedback${suffix}`, {
      timeout: 45000,
      trackClient: false,
    });
  },

  ragFeedbackIssues(params = {}) {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === null || value === "") continue;
      query.set(key, String(value));
    }
    const suffix = query.toString() ? `?${query.toString()}` : "";
    return request(`/api/rag/feedback-issues${suffix}`, {
      timeout: 30000,
      trackClient: false,
    });
  },

  ragFeedbackIssueDetail(issueId, days = 30) {
    return request(
      `/api/rag/feedback-issues/${encodeURIComponent(issueId)}?days=${encodeURIComponent(days)}`,
      { timeout: 45000, trackClient: false },
    );
  },

  holdoutRotations(status = "pending", limit = 50) {
    return request(
      `/api/rag/holdout-rotations?status=${encodeURIComponent(status)}&limit=${encodeURIComponent(limit)}`,
      { timeout: 45000, trackClient: false },
    );
  },

  planHoldoutRotations(payload = {}) {
    return request("/api/rag/holdout-rotations/plan", {
      method: "POST",
      body: JSON.stringify(payload),
      timeout: 60000,
      trackClient: false,
    });
  },

  applyHoldoutRotation(rotationId, payload = {}) {
    return request(
      `/api/rag/holdout-rotations/${encodeURIComponent(rotationId)}/apply`,
      {
        method: "POST",
        body: JSON.stringify(payload),
        timeout: 45000,
        trackClient: false,
      },
    );
  },

  rejectHoldoutRotation(rotationId, payload = {}) {
    return request(
      `/api/rag/holdout-rotations/${encodeURIComponent(rotationId)}/reject`,
      {
        method: "POST",
        body: JSON.stringify(payload),
        timeout: 45000,
        trackClient: false,
      },
    );
  },

  ragFeedbackIssueBatch(issueId, payload) {
    return request(
      `/api/rag/feedback-issues/${encodeURIComponent(issueId)}/batch`,
      {
        method: "POST",
        body: JSON.stringify(payload),
        timeout: 45000,
        trackClient: false,
      },
    );
  },

  ragFeedbackIssueCreate(payload) {
    return request("/api/rag/feedback-issues", {
      method: "POST",
      body: JSON.stringify(payload),
      timeout: 30000,
      trackClient: false,
    });
  },

  ragFeedbackIssueUpdate(issueId, payload) {
    return request(
      `/api/rag/feedback-issues/${encodeURIComponent(issueId)}`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
        timeout: 30000,
        trackClient: false,
      },
    );
  },

  ragFeedbackDetail(feedbackId) {
    return request(
      `/api/rag/feedback/${encodeURIComponent(feedbackId)}`,
      {
        timeout: 45000,
        trackClient: false,
      },
    );
  },

  ragFeedbackUpdate(feedbackId, payload) {
    return request(
      `/api/rag/feedback/${encodeURIComponent(feedbackId)}`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
        timeout: 45000,
        trackClient: false,
      },
    );
  },

  ragFeedbackPromote(feedbackId) {
    return request(
      `/api/rag/feedback/${encodeURIComponent(feedbackId)}/promote`,
      {
        method: "POST",
        body: JSON.stringify({}),
        timeout: 60000,
        trackClient: false,
      },
    );
  },

  ragFeedbackRerun(feedbackId) {
    return request(
      `/api/rag/feedback/${encodeURIComponent(feedbackId)}/rerun`,
      {
        method: "POST",
        body: JSON.stringify({}),
        timeout: 300000,
        trackClient: false,
      },
    );
  },

  ragReviewQueue(params = {}) {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === null || value === "") continue;
      query.set(key, String(value));
    }
    const suffix = query.toString() ? `?${query.toString()}` : "";
    return request(`/api/rag/feedback/review-queue${suffix}`, {
      timeout: 45000,
      trackClient: false,
    });
  },

  ragReviewCandidate(requestId) {
    return request(
      `/api/rag/feedback/review-queue/${encodeURIComponent(requestId)}`,
      { timeout: 45000, trackClient: false },
    );
  },

  ragReviewMark(requestId, payload) {
    return request(
      `/api/rag/feedback/review-queue/${encodeURIComponent(requestId)}/review`,
      {
        method: "POST",
        body: JSON.stringify(payload),
        timeout: 30000,
        trackClient: false,
      },
    );
  },

  ragQualityReport(days = 7) {
    return request(
      `/api/rag/feedback/report?days=${encodeURIComponent(days)}`,
      { timeout: 60000, trackClient: false },
    );
  },

  ragFeedbackExperiment(payload) {
    return request("/api/rag/feedback/experiments", {
      method: "POST",
      body: JSON.stringify(payload),
      timeout: 900000,
      trackClient: false,
    });
  },

  ragFeedbackExperiments(limit = 20) {
    return request(
      `/api/rag/feedback/experiments?limit=${encodeURIComponent(limit)}`,
      { timeout: 30000, trackClient: false },
    );
  },

  ragFeedbackEvaluate(payload) {
    return request("/api/rag/feedback/evaluate", {
      method: "POST",
      body: JSON.stringify(payload),
      timeout: 600000,
      trackClient: false,
    });
  },

  ragFeedbackEvaluations(limit = 20) {
    return request(
      `/api/rag/feedback/evaluations?limit=${encodeURIComponent(limit)}`,
      { timeout: 30000, trackClient: false },
    );
  },

  async ragFeedbackExport(params = {}) {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === null || value === "") continue;
      query.set(key, String(value));
    }
    const suffix = query.toString() ? `?${query.toString()}` : "";
    return request(`/api/rag/feedback/export${suffix}`, {
      timeout: 60000,
      trackClient: false,
    });
  },

  async ragStream(
    question,
    {
      testMode = false,
      conversationId = "",
      onStep = null,
      onPartial = null,
      onQueued = null,
      onToken = null,
      onTokenReset = null,
    } = {},
  ) {
    const base = getApiBase();
    const controller = new AbortController();
    const timeout = testMode ? 0 : RAG_TIMEOUT;
    const timer =
      timeout > 0 ? window.setTimeout(() => controller.abort(), timeout) : null;
    const clientStartedAt = Date.now();
    const clientStarted = performance.now();
    const requestId = newRequestId();
    const headers = {
      Accept: "text/event-stream",
      "Content-Type": "application/json",
      "X-Judgment-Request-Id": requestId,
      "X-Judgment-Client-Started-At": String(clientStartedAt),
    };
    let response;
    try {
      response = await fetch(apiUrl("/api/rag/query/stream", base), {
        method: "POST",
        headers,
        body: JSON.stringify({
          question,
          conversation_id: conversationId,
        }),
        credentials: "include",
        signal: controller.signal,
      });
    } catch (error) {
      if (error.name === "AbortError") {
        throw new ApiError("請求逾時，請稍後再試。", 0, null);
      }
      throw new ApiError(networkErrorMessage(base), 0, error);
    } finally {
      if (timer) window.clearTimeout(timer);
    }
    if (!response.ok) {
      let detail = null;
      try {
        detail = await response.json();
      } catch (error) {
        detail = null;
      }
      const message =
        detail && typeof detail === "object" && detail.detail
          ? String(detail.detail)
          : `伺服器回應 ${response.status}，請稍後再試。`;
      throw new ApiError(message, response.status, detail);
    }
    if (!response.body) {
      throw new ApiError("伺服器沒有回傳可讀取的流程串流。", 0, null);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let result = null;
    let streamError = null;
    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        let boundary = buffer.indexOf("\n\n");
        while (boundary >= 0) {
          const block = buffer.slice(0, boundary).replace(/\r/g, "");
          buffer = buffer.slice(boundary + 2);
          let event = "message";
          const dataLines = [];
          for (const line of block.split("\n")) {
            if (line.startsWith("event:")) event = line.slice(6).trim();
            else if (line.startsWith("data:")) dataLines.push(line.slice(5).trimStart());
          }
          if (dataLines.length) {
            let payload = null;
            try {
              payload = JSON.parse(dataLines.join("\n"));
            } catch (error) {
              payload = null;
            }
            if (payload) {
              if (event === "step" && typeof onStep === "function") {
                try {
                  onStep(payload);
                } catch (error) {
                  /* process rendering must not break the request */
                }
              } else if (event === "partial") {
                if (typeof onPartial === "function") {
                  try {
                    onPartial(payload);
                  } catch (error) {
                    /* partial rendering must not break the request */
                  }
                }
              } else if (event === "queued") {
                if (typeof onQueued === "function") {
                  try {
                    onQueued(payload);
                  } catch (error) {
                    /* queue rendering must not break the request */
                  }
                }
              } else if (event === "token") {
                if (typeof onToken === "function") {
                  try {
                    onToken(String(payload.text || ""));
                  } catch (error) {
                    /* token rendering must not break the request */
                  }
                }
              } else if (event === "token_reset") {
                if (typeof onTokenReset === "function") {
                  try {
                    onTokenReset();
                  } catch (error) {
                    /* token reset must not break the request */
                  }
                }
              } else if (event === "result") {
                result = payload;
              } else if (event === "error") {
                streamError = new ApiError(
                  payload.message || payload.detail || "RAG 流程失敗。",
                  0,
                  payload,
                );
              }
            }
          }
          boundary = buffer.indexOf("\n\n");
        }
      }
    } finally {
      try {
        await reader.cancel();
      } catch (error) {
        /* already closed */
      }
      if (timer) window.clearTimeout(timer);
    }

    if (streamError) throw streamError;
    if (!result) {
      throw new ApiError("流程串流結束，但沒有收到最終回答。", 0, null);
    }
    const totalMs = Math.round(performance.now() - clientStarted);
    reportClientTiming({
      request_id: requestId,
      route: `${window.location.pathname}${window.location.hash || ""}`,
      total_ms: totalMs,
      render_ms: 0,
      status: "success",
    });
    if (result && typeof result === "object") {
      result._client_request_id = requestId;
    }
    return result;
  },
};
