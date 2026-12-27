import { api } from "../api.js";
import {
  copyText,
  emptyState,
  escapeHtml,
  formatBytes,
  formatDateTime,
  icon,
  routeSubTab,
  setBusy,
  setRouteSubTab,
  toast,
} from "../utils.js";

export const SPECKIT_TABS = ["spec", "implementation", "acceptance", "records"];
const DEFAULT_TAB = "acceptance";

const TAB_LABELS = {
  spec: "Spec",
  implementation: "尚未實作",
  acceptance: "人工驗收",
  records: "驗收記錄",
};

const TAB_ALIASES = {
  "acceptance-records": "records",
  unimplemented: "implementation",
};

const KIND_LABELS = {
  spec: "SPEC",
  plan: "PLAN",
  tasks: "TASKS",
  research: "RESEARCH",
  "data-model": "DATA MODEL",
  quickstart: "QUICKSTART",
  checklist: "CHECKLIST",
  report: "REPORT",
  document: "DOC",
};

const STATUS_LABELS = {
  pending: "待驗收",
  pass: "已通過",
  fail: "未通過",
};

const STATUS_TONES = {
  pending: "badge-neutral",
  pass: "badge-ok",
  fail: "badge-danger",
};

function kindLabel(kind) {
  const key = String(kind || "document").toLowerCase();
  return KIND_LABELS[key] || key.toUpperCase();
}

export function acceptanceStatusLabel(status) {
  return STATUS_LABELS[status] || STATUS_LABELS.pending;
}

function statusBadge(status, extraClass = "") {
  const normalized = Object.prototype.hasOwnProperty.call(STATUS_LABELS, status)
    ? status
    : "pending";
  const cls = ["badge", STATUS_TONES[normalized], "speckit-status-badge", extraClass]
    .filter(Boolean)
    .join(" ");
  return `<span class="${cls}">${acceptanceStatusLabel(normalized)}</span>`;
}

function truncateText(value, max = 120) {
  const text = String(value || "").replace(/\s+/g, " ").trim();
  if (text.length <= max) return text;
  return `${text.slice(0, Math.max(1, max - 1))}…`;
}

function matchesQuery(query, values) {
  const needle = String(query || "").trim().toLowerCase();
  if (!needle) return true;
  return values.some((value) =>
    String(value || "")
      .toLowerCase()
      .includes(needle),
  );
}

export function filterDocuments(documents, query = "") {
  const list = Array.isArray(documents) ? documents : [];
  const needle = String(query || "").trim().toLowerCase();
  if (!needle) return list;
  return list.filter((doc) =>
    matchesQuery(needle, [doc.title, doc.name, doc.path, doc.group, doc.kind]),
  );
}

function renderInline(text) {
  let html = escapeHtml(String(text || ""));
  const codeSpans = [];
  html = html.replace(/`([^`]+)`/g, (_match, code) => {
    codeSpans.push(code);
    return `\u0000${codeSpans.length - 1}\u0000`;
  });
  html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/__([^_]+)__/g, "<strong>$1</strong>");
  html = html.replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>");
  html = html.replace(
    /\[([^\]]+)\]\(([^)\s]+)\)/g,
    (match, label, href) => {
      const decoded = href.replace(/&amp;/g, "&");
      if (!/^(https?:\/\/|#)/i.test(decoded)) return label;
      return `<a href="${href}" target="_blank" rel="noopener noreferrer">${label}</a>`;
    },
  );
  html = html.replace(
    /\u0000(\d+)\u0000/g,
    (_match, index) => `<code>${codeSpans[Number(index)] || ""}</code>`,
  );
  return html;
}

export function renderMarkdown(source) {
  const lines = String(source || "")
    .replace(/\r\n?/g, "\n")
    .split("\n");
  const output = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];
    const fence = line.match(/^\s*(```+|~~~+)\s*(.*)$/);
    if (fence) {
      const marker = fence[1][0];
      const language = String(fence[2] || "").trim().split(/\s+/)[0] || "";
      const code = [];
      index += 1;
      const closing = new RegExp(`^\\s*${marker}{3,}\\s*$`);
      while (index < lines.length && !closing.test(lines[index])) {
        code.push(lines[index]);
        index += 1;
      }
      if (index < lines.length) index += 1;
      const langAttr = language
        ? ` data-lang="${escapeHtml(language)}"`
        : "";
      output.push(
        `<pre class="speckit-code"><code${langAttr}>${escapeHtml(code.join("\n"))}</code></pre>`,
      );
      continue;
    }

    if (!line.trim()) {
      index += 1;
      continue;
    }

    const heading = line.match(/^(#{1,6})\s+(.+?)\s*#*\s*$/);
    if (heading) {
      const level = heading[1].length;
      output.push(
        `<h${level} class="speckit-md-heading speckit-md-h${level}">${renderInline(heading[2])}</h${level}>`,
      );
      index += 1;
      continue;
    }

    if (/^\s*([-*_])(?:\s*\1){2,}\s*$/.test(line)) {
      output.push("<hr />");
      index += 1;
      continue;
    }

    if (/^\s*>\s?/.test(line)) {
      const quote = [];
      while (index < lines.length && /^\s*>\s?/.test(lines[index])) {
        quote.push(lines[index].replace(/^\s*>\s?/, ""));
        index += 1;
      }
      output.push(`<blockquote>${quote.map(renderInline).join("<br>")}</blockquote>`);
      continue;
    }

    if (/^\s*[-*+]\s+/.test(line)) {
      const items = [];
      while (index < lines.length && /^\s*[-*+]\s+/.test(lines[index])) {
        let text = lines[index].replace(/^\s*[-*+]\s+/, "");
        let checked = null;
        const task = text.match(/^\[([ xX])\]\s+(.*)$/);
        if (task) {
          checked = task[1].toLowerCase() === "x";
          text = task[2];
        }
        items.push({ text, checked });
        index += 1;
      }
      output.push(
        `<ul>${items
          .map((item) => {
            const mark =
              item.checked === null
                ? ""
                : `<span class="speckit-task${item.checked ? " is-checked" : ""}" aria-hidden="true">${item.checked ? "✓" : "○"}</span> `;
            return `<li>${mark}${renderInline(item.text)}</li>`;
          })
          .join("")}</ul>`,
      );
      continue;
    }

    if (/^\s*\d+\.\s+/.test(line)) {
      const items = [];
      while (index < lines.length && /^\s*\d+\.\s+/.test(lines[index])) {
        items.push({
          number: lines[index].match(/^\s*(\d+)\./)[1],
          text: lines[index].replace(/^\s*\d+\.\s+/, ""),
        });
        index += 1;
      }
      output.push(
        `<ol>${items
          .map(
            (item) =>
              `<li value="${escapeHtml(item.number)}">${renderInline(item.text)}</li>`,
          )
          .join("")}</ol>`,
      );
      continue;
    }

    const paragraph = [];
    while (
      index < lines.length &&
      lines[index].trim() &&
      !/^(#{1,6})\s+/.test(lines[index]) &&
      !/^\s*(```+|~~~+)/.test(lines[index]) &&
      !/^\s*[-*+]\s+/.test(lines[index]) &&
      !/^\s*\d+\.\s+/.test(lines[index]) &&
      !/^\s*>\s?/.test(lines[index]) &&
      !/^\s*([-*_])(?:\s*\1){2,}\s*$/.test(lines[index])
    ) {
      paragraph.push(lines[index]);
      index += 1;
    }
    if (paragraph.length) {
      output.push(`<p>${paragraph.map(renderInline).join("<br>")}</p>`);
    } else {
      index += 1;
    }
  }

  return output.join("\n");
}

function loadingMarkup(text) {
  return `<div class="speckit-loading" role="status">
    <span class="spinner" aria-hidden="true"></span>
    <span>${escapeHtml(text || "載入中…")}</span>
  </div>`;
}

function errorMarkup(title, message, retryTab) {
  return `<div class="speckit-error-card">
    <div class="notice notice-danger" role="alert">
      <span class="notice-icon" aria-hidden="true">${icon("alert", 12)}</span>
      <div class="notice-body">
        <strong>${escapeHtml(title || "載入失敗")}</strong>
        <p>${escapeHtml(message || "請稍後再試。")}</p>
      </div>
    </div>
    <div class="speckit-error-actions">
      <button class="btn btn-secondary btn-sm" type="button" data-speckit-retry="${escapeHtml(retryTab || "")}">
        ${icon("refresh", 14)}<span>重試</span>
      </button>
    </div>
  </div>`;
}

function initialTab() {
  const raw = window.location.hash.replace(/^#\/?/, "").trim().split("/")[1] || "";
  const tab = TAB_ALIASES[raw] || raw;
  if (SPECKIT_TABS.includes(tab)) return tab;
  return DEFAULT_TAB;
}

export async function render(root) {
  const state = {
    disposed: false,
    activeTab: initialTab(),
    spec: {
      loading: false,
      loaded: false,
      error: "",
      payload: null,
      query: "",
      selectedPath: "",
      docCache: new Map(),
      currentDoc: null,
      docLoading: false,
      docError: "",
      docSeq: 0,
    },
    acceptance: {
      loading: false,
      loaded: false,
      stale: false,
      error: "",
      payload: null,
      query: "",
      selectedDoc: "",
      selectedItemId: "",
      pendingTarget: null,
      savingId: "",
      bulkSaving: false,
    },
    implementation: {
      loading: false,
      loaded: false,
      stale: false,
      error: "",
      payload: null,
      query: "",
      selectedDoc: "",
    },
    records: {
      loading: false,
      loaded: false,
      stale: true,
      error: "",
      payload: null,
      status: "",
      query: "",
      limit: 100,
      selectedId: "",
    },
  };

  const tabMarkup = (tab) => {
    const active = state.activeTab === tab;
    return `<button
      class="speckit-tab${active ? " is-active" : ""}"
      id="speckit-tab-${tab}"
      type="button"
      role="tab"
      aria-selected="${active ? "true" : "false"}"
      aria-controls="speckit-tabpanel-${tab}"
      tabindex="${active ? "0" : "-1"}"
      data-speckit-tab="${tab}"
    >
      <span>${TAB_LABELS[tab]}</span>
      <span class="speckit-tab-count" data-speckit-tab-count="${tab}" aria-hidden="true" hidden></span>
    </button>`;
  };

  const panelMarkup = (tab) => {
    const active = state.activeTab === tab;
    return `<div
      class="speckit-workspace-panel"
      id="speckit-tabpanel-${tab}"
      role="tabpanel"
      aria-labelledby="speckit-tab-${tab}"
      data-speckit-panel="${tab}"
      ${active ? "" : "hidden"}
    >
      <aside class="speckit-side-pane" data-speckit-side="${tab}" aria-label="${escapeHtml(TAB_LABELS[tab])}側邊欄"></aside>
      <section class="speckit-main-pane" data-speckit-main="${tab}"></section>
    </div>`;
  };

  root.innerHTML = `<section class="page speckit-page">
    <div class="page-header speckit-page-header">
      <div>
        <div class="eyebrow">SPEC KIT WORKSPACE</div>
        <h1 class="page-title">Spec 工作台</h1>
        <p class="page-subtitle">瀏覽 specs/ 與 .specify/ 的 speckit 文件，追蹤尚未實作任務、執行人工驗收，並查詢驗收記錄。</p>
      </div>
      <div class="speckit-header-actions">
        <button class="btn btn-secondary btn-sm" type="button" data-speckit-refresh>
          ${icon("refresh", 14)}<span>重新整理</span>
        </button>
      </div>
    </div>
    <div class="speckit-tabs" role="tablist" aria-label="Spec 工作台分頁">
      ${SPECKIT_TABS.map(tabMarkup).join("")}
    </div>
    <div class="speckit-workspace">
      ${SPECKIT_TABS.map(panelMarkup).join("")}
    </div>
  </section>`;

  const sideEl = (tab) =>
    root.querySelector(`[data-speckit-side="${tab}"]`);
  const mainEl = (tab) =>
    root.querySelector(`[data-speckit-main="${tab}"]`);

  const updateTabState = () => {
    root.querySelectorAll("[data-speckit-tab]").forEach((button) => {
      const active = button.dataset.speckitTab === state.activeTab;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-selected", active ? "true" : "false");
      button.tabIndex = active ? 0 : -1;
    });
    root.querySelectorAll("[data-speckit-panel]").forEach((panel) => {
      panel.hidden = panel.dataset.speckitPanel !== state.activeTab;
    });
  };

  const updateTabCounts = () => {
    const counts = [
      [
        "implementation",
        Number(state.implementation.payload?.summary?.tasks_pending || 0),
      ],
      [
        "acceptance",
        Number(state.acceptance.payload?.summary?.pending || 0),
      ],
    ];
    for (const [tab, count] of counts) {
      const badge = root.querySelector(
        `[data-speckit-tab-count="${tab}"]`,
      );
      if (!badge) continue;
      badge.hidden = count <= 0;
      badge.textContent = count > 99 ? "99+" : String(count);
    }
  };

  // ------------------------------------------------------------- Spec tab
  const specGroupsMarkup = () => {
    const spec = state.spec;
    const payload = spec.payload;
    if (!payload) return "";
    const filtered = filterDocuments(payload.documents || [], spec.query);
    const groups = [];
    const groupIndex = new Map();
    for (const doc of filtered) {
      let group = groupIndex.get(doc.group);
      if (!group) {
        group = {
          name: doc.group,
          count: 0,
          documents: [],
        };
        groupIndex.set(doc.group, group);
        groups.push(group);
      }
      group.count += 1;
      group.documents.push(doc);
    }
    if (!groups.length) {
      return `<p class="speckit-side-empty">找不到符合的文件。</p>`;
    }
    return groups
      .map(
        (group) => `<section class="speckit-doc-group">
          <h3 class="speckit-doc-group-title">
            <span>${escapeHtml(group.name)}</span>
            <span class="speckit-doc-group-count">${group.count}</span>
          </h3>
          <div class="speckit-doc-list">
            ${group.documents
              .map((doc) => {
                const selected = doc.path === spec.selectedPath;
                return `<button
                  class="speckit-doc-item${selected ? " is-selected" : ""}"
                  type="button"
                  data-speckit-doc="${escapeHtml(doc.path)}"
                  aria-current="${selected ? "true" : "false"}"
                >
                  <span class="speckit-doc-kind">${escapeHtml(kindLabel(doc.kind))}</span>
                  <span class="speckit-doc-title">${escapeHtml(doc.title || doc.name)}</span>
                  <span class="speckit-doc-path">${escapeHtml(doc.path)}</span>
                </button>`;
              })
              .join("")}
          </div>
        </section>`,
      )
      .join("");
  };

  const updateSpecDocList = () => {
    const list = sideEl("spec")?.querySelector("[data-speckit-spec-list]");
    if (list) list.innerHTML = specGroupsMarkup();
  };

  const renderSpecSide = () => {
    const holder = sideEl("spec");
    if (!holder) return;
    const spec = state.spec;
    if (spec.loading && !spec.payload) {
      holder.innerHTML = `<div class="speckit-side-inner">${loadingMarkup("載入 Spec 文件列表…")}</div>`;
      return;
    }
    if (spec.error && !spec.payload) {
      holder.innerHTML = `<div class="speckit-side-inner">${errorMarkup("文件列表載入失敗", spec.error, "spec")}</div>`;
      return;
    }
    if (!spec.payload) {
      holder.innerHTML = "";
      return;
    }
    holder.innerHTML = `<div class="speckit-side-inner">
      <div class="speckit-side-head">
        <div>
          <h2 class="speckit-side-title">Spec 文件</h2>
          <p class="speckit-side-subtitle">specs/ 與 .specify/ 的 Markdown 文件</p>
        </div>
        <span class="speckit-side-count">${spec.payload.total || 0} 份</span>
      </div>
      <input
        class="speckit-search"
        type="search"
        data-speckit-doc-query
        placeholder="搜尋文件標題、路徑或群組"
        aria-label="搜尋 Spec 文件"
        value="${escapeHtml(spec.query)}"
      />
      <div class="speckit-spec-groups" data-speckit-spec-list>
        ${specGroupsMarkup()}
      </div>
    </div>`;
  };

  const renderSpecMain = () => {
    const holder = mainEl("spec");
    if (!holder) return;
    const spec = state.spec;
    if (spec.loading && !spec.payload) {
      holder.innerHTML = `<div class="speckit-main-card">${loadingMarkup("載入 Spec 文件…")}</div>`;
      return;
    }
    if (spec.error && !spec.payload) {
      holder.innerHTML = `<div class="speckit-main-card">${errorMarkup("Spec 文件載入失敗", spec.error, "spec")}</div>`;
      return;
    }
    if (!spec.payload) {
      holder.innerHTML = "";
      return;
    }
    if (!spec.selectedPath) {
      holder.innerHTML = `<div class="speckit-main-card">${emptyState({
        iconName: "file",
        title: "沒有可瀏覽的 Spec 文件",
        text: "找不到 specs/ 或 .specify/ 下的 Markdown 文件。",
      })}</div>`;
      return;
    }
    if (spec.docLoading) {
      holder.innerHTML = `<div class="speckit-main-card">${loadingMarkup("讀取文件內容…")}</div>`;
      return;
    }
    if (spec.docError) {
      holder.innerHTML = `<div class="speckit-main-card">${errorMarkup(
        "文件內容讀取失敗",
        spec.docError,
        "spec",
      )}</div>`;
      return;
    }
    const doc = spec.currentDoc;
    if (!doc) {
      holder.innerHTML = `<div class="speckit-main-card">${emptyState({
        iconName: "file",
        title: "選擇一份 Spec 文件",
        text: "從左側列表選擇文件以瀏覽內容。",
      })}</div>`;
      return;
    }
    holder.innerHTML = `<article class="report-card speckit-doc-card">
      <div class="report-head speckit-doc-head">
        <div class="report-title-group">
          <div class="report-kicker">${escapeHtml(kindLabel(doc.kind))} · SPEC KIT</div>
          <div class="report-title">${escapeHtml(doc.title || doc.name)}</div>
          <div class="report-sub speckit-doc-path-line">${escapeHtml(doc.path)}</div>
        </div>
        <div class="speckit-doc-meta">
          <span class="badge badge-neutral badge-mono">${escapeHtml(kindLabel(doc.kind))}</span>
          <span class="speckit-meta-text">${Number(doc.line_count) || 0} 行</span>
          <span class="speckit-meta-text">${escapeHtml(formatBytes(doc.size))}</span>
          <span class="speckit-meta-text">${formatDateTime(doc.modified_at)}</span>
        </div>
      </div>
      <div class="speckit-markdown">
        ${renderMarkdown(doc.content)}
      </div>
    </article>`;
  };

  const loadSpecDocument = async (path, { force = false } = {}) => {
    const spec = state.spec;
    spec.selectedPath = path;
    spec.docError = "";
    if (!force && spec.docCache.has(path)) {
      spec.currentDoc = spec.docCache.get(path);
      spec.docLoading = false;
      renderSpecSide();
      renderSpecMain();
      return;
    }
    const seq = ++spec.docSeq;
    spec.docLoading = true;
    spec.currentDoc = null;
    renderSpecSide();
    renderSpecMain();
    try {
      const doc = await api.speckitDocument(path);
      if (state.disposed || seq !== spec.docSeq) return;
      spec.docCache.set(path, doc);
      spec.currentDoc = doc;
      spec.docLoading = false;
      renderSpecSide();
      renderSpecMain();
    } catch (error) {
      if (state.disposed || seq !== spec.docSeq) return;
      spec.docLoading = false;
      spec.docError = error?.message || "讀取文件失敗。";
      renderSpecSide();
      renderSpecMain();
    }
  };

  const loadSpec = async ({ force = false } = {}) => {
    const spec = state.spec;
    if (spec.loading) return;
    if (spec.loaded && !force) return;
    if (force) {
      spec.docCache.clear();
      spec.docSeq += 1;
    }
    spec.loading = true;
    spec.error = "";
    renderSpecSide();
    renderSpecMain();
    try {
      const payload = await api.speckitDocuments();
      if (state.disposed) return;
      spec.payload = payload;
      spec.loaded = true;
      spec.loading = false;
      const documents = payload.documents || [];
      if (!spec.selectedPath || !documents.some((doc) => doc.path === spec.selectedPath)) {
        const preferred =
          documents.find((doc) => doc.kind === "spec") || documents[0];
        spec.selectedPath = preferred?.path || "";
        spec.currentDoc = null;
      }
      renderSpecSide();
      renderSpecMain();
      if (spec.selectedPath) {
        await loadSpecDocument(spec.selectedPath, { force });
      }
    } catch (error) {
      if (state.disposed) return;
      spec.loading = false;
      spec.error = error?.message || "載入文件列表失敗。";
      renderSpecSide();
      renderSpecMain();
    }
  };

  // --------------------------------------------------- Implementation tab
  const implementationDocFor = (documentPath) => {
    const payload = state.implementation.payload;
    if (!payload) return null;
    return (
      (payload.documents || []).find(
        (doc) => doc.document === documentPath,
      ) || null
    );
  };

  const implementationItemsForDoc = (documentPath) => {
    const payload = state.implementation.payload;
    if (!payload) return [];
    return (payload.items || []).filter(
      (item) => item.document === documentPath,
    );
  };

  const implementationItemMatchesQuery = (item, doc = null) =>
    matchesQuery(state.implementation.query, [
      item.task_id,
      item.label,
      item.text,
      item.section,
      item.document,
      item.document_title,
      doc?.title,
      doc?.status,
    ]);

  const filteredImplementationItems = () => {
    const implementation = state.implementation;
    const doc = implementationDocFor(implementation.selectedDoc);
    return implementationItemsForDoc(implementation.selectedDoc).filter(
      (item) => implementationItemMatchesQuery(item, doc),
    );
  };

  const ensureImplementationSelection = () => {
    const implementation = state.implementation;
    if (!implementation.payload) return;
    const docs = implementation.payload.documents || [];
    if (
      !docs.some((doc) => doc.document === implementation.selectedDoc)
    ) {
      implementation.selectedDoc = docs[0]?.document || "";
    }
  };

  const implementationDocsMarkup = () => {
    const implementation = state.implementation;
    const payload = implementation.payload;
    if (!payload) return "";
    const docs = (payload.documents || []).filter(
      (doc) =>
        matchesQuery(implementation.query, [
          doc.title,
          doc.document,
          doc.group,
        ]) ||
        implementationItemsForDoc(doc.document).some((item) =>
          implementationItemMatchesQuery(item, doc),
        ),
    );
    if (!docs.length) {
      return `<p class="speckit-side-empty">${
        implementation.query
          ? "找不到符合的待實作文件。"
          : "目前沒有尚未實作的 tasks.md 任務。"
      }</p>`;
    }
    return docs
      .map((doc) => {
        const selected = doc.document === implementation.selectedDoc;
        const completed = Number(doc.tasks_completed || 0);
        const total = Number(doc.tasks_total || 0);
        const pending = Number(doc.tasks_pending || 0);
        return `<button
          class="speckit-acceptance-doc${selected ? " is-selected" : ""}"
          type="button"
          data-speckit-implementation-doc="${escapeHtml(doc.document)}"
          aria-current="${selected ? "true" : "false"}"
        >
          <span class="speckit-doc-title speckit-acceptance-doc-name">${escapeHtml(doc.document)}</span>
          <span class="speckit-doc-path">${escapeHtml(doc.title || "")}</span>
          <span class="speckit-doc-progress">
            <span class="speckit-progress-count">${completed}/${total}</span>
            <span class="speckit-progress-pending">${pending} 待實作</span>
          </span>
        </button>`;
      })
      .join("");
  };

  const updateImplementationLists = () => {
    const side = sideEl("implementation");
    if (!side) return;
    const docs = side.querySelector("[data-speckit-implementation-docs]");
    if (docs) docs.innerHTML = implementationDocsMarkup();
    if (state.implementation.selectedDoc) {
      renderImplementationMain();
    }
  };

  const renderImplementationSide = () => {
    const holder = sideEl("implementation");
    if (!holder) return;
    const implementation = state.implementation;
    if (implementation.loading && !implementation.payload) {
      holder.innerHTML = `<div class="speckit-side-inner">${loadingMarkup("載入待實作任務…")}</div>`;
      return;
    }
    if (implementation.error && !implementation.payload) {
      holder.innerHTML = `<div class="speckit-side-inner">${errorMarkup(
        "待實作任務載入失敗",
        implementation.error,
        "implementation",
      )}</div>`;
      return;
    }
    const payload = implementation.payload;
    if (!payload) {
      holder.innerHTML = "";
      return;
    }
    const summary = payload.summary || {};
    const docs = payload.documents || [];
    holder.innerHTML = `<div class="speckit-side-inner">
      <div class="speckit-side-head">
        <div>
          <h2 class="speckit-side-title">尚未實作</h2>
          <p class="speckit-side-subtitle">tasks.md 中尚未完成的 T### 實作任務</p>
        </div>
        <span class="speckit-side-count">${summary.tasks_pending || 0} 項</span>
      </div>
      <div class="speckit-summary-grid" aria-label="實作進度統計">
        <div class="speckit-summary-cell is-pending"><strong>${summary.tasks_pending || 0}</strong><span>待實作</span></div>
        <div class="speckit-summary-cell is-pass"><strong>${summary.tasks_completed || 0}</strong><span>已完成</span></div>
        <div class="speckit-summary-cell"><strong>${summary.tasks_total || 0}</strong><span>任務總數</span></div>
        <div class="speckit-summary-cell"><strong>${summary.documents || 0}</strong><span>文件</span></div>
      </div>
      <input
        class="speckit-search"
        type="search"
        data-speckit-implementation-query
        placeholder="搜尋文件路徑、任務編號或內容"
        aria-label="搜尋待實作任務"
        value="${escapeHtml(implementation.query)}"
      />
      <section class="speckit-side-section" aria-label="待實作文件">
        <h3 class="speckit-side-section-title">待實作文件路徑（${docs.length}）</h3>
        <div class="speckit-acceptance-docs" data-speckit-implementation-docs>
          ${implementationDocsMarkup()}
        </div>
      </section>
    </div>`;
  };

  const implementationPromptFor = (item, doc) => {
    const feature = String(doc?.group || "").replace(/^specs\//, "");
    return [
      `/speckit.implement ${feature} ${item.task_id}`,
      "",
      `請只實作 ${item.document} 的 ${item.task_id}，不要更動其他任務狀態。`,
      "",
      "任務內容：",
      item.text || "",
      "",
      "完成實作、測試與 agent 自我驗收後，才可將 tasks.md 的此任務勾選為 [x]；若需要人工核准、遇到阻塞或無法驗證，請停止並回報，不要勾選。",
    ].join("\n");
  };

  const implementationAllPromptFor = (doc, items) => {
    const feature = String(doc?.group || "").replace(/^specs\//, "");
    const taskLines = items.map(
      (item) =>
        `- ${item.task_id}: ${String(item.text || "")
          .replace(/\s+/g, " ")
          .trim()}`,
    );
    return [
      `/speckit.implement ${feature}`,
      "",
      `請依 ${doc.document} 實作以下全部尚未完成的 T### 任務（共 ${items.length} 項），並維持其他任務狀態不變：`,
      "",
      ...taskLines,
      "",
      "每項任務完成實作、測試與 agent 自我驗收後，才可將該任務在 tasks.md 勾選為 [x]；若需要人工核准、遇到阻塞或無法驗證，請停止並回報，不要勾選。",
    ].join("\n");
  };

  const implementationCardMarkup = (item) => {
    const taskId = item.task_id || item.label || "";
    return `<article class="speckit-implementation-entry" data-speckit-implementation-item="${escapeHtml(item.id)}" aria-label="${escapeHtml(taskId)}">
      <div class="speckit-implementation-entry-head">
        <div class="speckit-implementation-entry-meta">
          <span class="badge badge-warn badge-mono">${escapeHtml(taskId)}</span>
          ${item.human ? '<span class="badge badge-neutral">需人工</span>' : ""}
          ${item.story ? `<span class="badge badge-neutral badge-mono">${escapeHtml(item.story)}</span>` : ""}
          ${item.parallel ? '<span class="badge badge-neutral badge-mono">P</span>' : ""}
        </div>
        <button
          class="btn btn-primary btn-sm speckit-implementation-button"
          type="button"
          data-speckit-task-implement
          data-speckit-item-id="${escapeHtml(item.id)}"
          title="複製 ${escapeHtml(taskId)} 的實作指令"
        >
          ${icon("play", 13)}<span>實作</span>
        </button>
      </div>
      <div class="speckit-acceptance-text">${renderMarkdown(item.text || "")}</div>
    </article>`;
  };

  const renderImplementationMain = () => {
    const holder = mainEl("implementation");
    if (!holder) return;
    const implementation = state.implementation;
    if (implementation.loading && !implementation.payload) {
      holder.innerHTML = `<div class="speckit-main-card">${loadingMarkup("載入待實作任務…")}</div>`;
      return;
    }
    if (implementation.error && !implementation.payload) {
      holder.innerHTML = `<div class="speckit-main-card">${errorMarkup(
        "待實作任務載入失敗",
        implementation.error,
        "implementation",
      )}</div>`;
      return;
    }
    const doc = implementationDocFor(implementation.selectedDoc);
    if (!doc) {
      const hasDocs = (implementation.payload?.documents || []).length > 0;
      holder.innerHTML = `<div class="speckit-main-card">${emptyState({
        iconName: "terminal",
        title: hasDocs ? "選擇待實作文件" : "目前沒有尚未實作任務",
        text: hasDocs
          ? "從左側選擇 tasks.md 後，即可檢視待實作任務並取得實作指令。"
          : "所有 tasks.md 的 T### 任務都已完成，相關文件已可進入「人工驗收」。",
      })}</div>`;
      return;
    }
    const items = filteredImplementationItems();
    const groups = [];
    const groupIndex = new Map();
    for (const item of items) {
      const name = item.section || "未分類";
      let group = groupIndex.get(name);
      if (!group) {
        group = { name, items: [] };
        groupIndex.set(name, group);
        groups.push(group);
      }
      group.items.push(item);
    }
    const completed = Number(doc.tasks_completed || 0);
    const total = Number(doc.tasks_total || 0);
    const pending = Number(doc.tasks_pending || 0);
    holder.innerHTML = `<article class="report-card speckit-acceptance-card speckit-implementation-card" data-speckit-document="${escapeHtml(doc.document)}" data-speckit-implementation-document="${escapeHtml(doc.document)}">
      <div class="report-head speckit-acceptance-head">
        <div class="report-title-group">
          <div class="report-kicker">尚未實作 · TASKS${doc.modified_at ? ` · 檔案時間 ${escapeHtml(formatDateTime(doc.modified_at))}` : ""}</div>
          <div class="report-title speckit-acceptance-doc-title">${escapeHtml(doc.document)}</div>
          <div class="report-sub speckit-doc-path-line">${escapeHtml(doc.title || "")}${doc.status ? ` · ${escapeHtml(doc.status)}` : ""}</div>
        </div>
        <div class="speckit-acceptance-head-actions">
          <span class="badge badge-warn badge-mono speckit-agent-progress">Agent 自驗收 ${completed}/${total}</span>
          <span class="badge badge-neutral badge-mono">${pending} 待實作</span>
          <button
            class="btn btn-primary btn-sm speckit-implement-all"
            type="button"
            data-speckit-implement-all
            data-speckit-document="${escapeHtml(doc.document)}"
            title="複製此文件全部待實作任務的實作指令"
          >
            ${icon("play", 13)}<span>全部實作</span>
          </button>
        </div>
      </div>
      <div class="speckit-implementation-body">
        <p class="speckit-implementation-hint">點擊「實作」或「全部實作」會複製 OpenCode 實作指令；實作完成並在 tasks.md 勾選 <code>[x]</code> 後，全部 T### 完成時文件才會移到「人工驗收」。</p>
        ${
          groups.length
            ? groups
                .map(
                  (group) => `<section class="speckit-implementation-group">
                    <h3 class="speckit-implementation-group-title">${escapeHtml(group.name)}</h3>
                    <div class="speckit-implementation-list">
                      ${group.items.map(implementationCardMarkup).join("")}
                    </div>
                  </section>`,
                )
                .join("")
            : `<p class="speckit-side-empty">找不到符合的待實作任務。</p>`
        }
      </div>
    </article>`;
  };

  const loadImplementation = async ({ force = false } = {}) => {
    const implementation = state.implementation;
    if (implementation.loading) return;
    if (implementation.loaded && !force && !implementation.stale) return;
    implementation.loading = true;
    implementation.error = "";
    renderImplementationSide();
    renderImplementationMain();
    try {
      const payload = await api.speckitImplementation();
      if (state.disposed) return;
      implementation.payload = payload;
      implementation.loaded = true;
      implementation.stale = false;
      implementation.loading = false;
      state.acceptance.stale = true;
      ensureImplementationSelection();
      renderImplementationSide();
      renderImplementationMain();
      updateTabCounts();
    } catch (error) {
      if (state.disposed) return;
      implementation.loading = false;
      implementation.error =
        error?.message || "載入待實作任務失敗。";
      renderImplementationSide();
      renderImplementationMain();
    }
  };

  const copyImplementationPrompt = async (itemId) => {
    const implementation = state.implementation;
    const item = implementation.payload?.items?.find(
      (entry) => entry.id === itemId,
    );
    if (!item) return;
    const doc = implementationDocFor(item.document);
    const prompt = implementationPromptFor(item, doc);
    const ok = await copyText(prompt);
    toast(
      ok
        ? `已複製 ${item.task_id} 的實作指令；完成並勾選 tasks.md 後才會移到「人工驗收」。`
        : "無法複製實作指令，請確認瀏覽器剪貼簿權限。",
      ok ? "ok" : "warn",
    );
  };

  const copyAllImplementationPrompts = async (documentPath) => {
    const doc = implementationDocFor(documentPath);
    const items = implementationItemsForDoc(documentPath);
    if (!doc || !items.length) {
      toast("目前沒有符合的待實作任務。", "info");
      return;
    }
    const ok = await copyText(implementationAllPromptFor(doc, items));
    toast(
      ok
        ? `已複製 ${doc.document} 的 ${items.length} 項實作指令。`
        : "無法複製實作指令，請確認瀏覽器剪貼簿權限。",
      ok ? "ok" : "warn",
    );
  };

  // ------------------------------------------------------- Acceptance tab
  const acceptanceDocFor = (documentPath) => {
    const payload = state.acceptance.payload;
    if (!payload) return null;
    return (
      (payload.documents || []).find(
        (doc) => doc.document === documentPath,
      ) || null
    );
  };

  const acceptanceItemsForDoc = (documentPath) => {
    const payload = state.acceptance.payload;
    if (!payload) return [];
    return (payload.items || []).filter(
      (item) => item.document === documentPath,
    );
  };

  const itemMatchesAcceptanceQuery = (item, doc = null) =>
    matchesQuery(state.acceptance.query, [
      item.label,
      item.code,
      item.text,
      item.section,
      item.note,
      item.document,
      item.document_title,
      doc?.title,
      doc?.status,
    ]);

  const filteredAcceptanceItems = () => {
    const acceptance = state.acceptance;
    const doc = acceptanceDocFor(acceptance.selectedDoc);
    return acceptanceItemsForDoc(acceptance.selectedDoc).filter((item) =>
      itemMatchesAcceptanceQuery(item, doc),
    );
  };

  const pendingAcceptanceDocs = () =>
    (state.acceptance.payload?.documents || []).filter(
      (doc) => Number(doc.pending || 0) > 0,
    );

  const ensureAcceptanceSelection = () => {
    const acceptance = state.acceptance;
    if (!acceptance.payload) return;
    const pendingDocs = pendingAcceptanceDocs();
    if (!pendingDocs.some((doc) => doc.document === acceptance.selectedDoc)) {
      acceptance.selectedDoc = pendingDocs[0]?.document || "";
      acceptance.selectedItemId = "";
    }
    if (acceptance.selectedDoc) {
      const items = acceptanceItemsForDoc(acceptance.selectedDoc);
      if (
        !acceptance.selectedItemId ||
        !items.some((item) => item.id === acceptance.selectedItemId)
      ) {
        acceptance.selectedItemId = items[0]?.id || "";
      }
    } else {
      acceptance.selectedItemId = "";
    }
  };

  const acceptanceDocsMarkup = () => {
    const acceptance = state.acceptance;
    const payload = acceptance.payload;
    if (!payload) return "";
    const docs = pendingAcceptanceDocs().filter(
      (doc) =>
        matchesQuery(acceptance.query, [doc.title, doc.document, doc.group]) ||
        acceptanceItemsForDoc(doc.document).some((item) =>
          itemMatchesAcceptanceQuery(item, doc),
        ),
    );
    if (!docs.length) {
      return `<p class="speckit-side-empty">${
        acceptance.query
          ? "找不到符合的待驗收文件。"
          : "目前沒有待驗收文件，已完成項目請至「驗收記錄」查看。"
      }</p>`;
    }
    return docs
      .map((doc) => {
        const selected = doc.document === acceptance.selectedDoc;
        const reviewed = Number(doc.pass || 0) + Number(doc.fail || 0);
        return `<button
          class="speckit-acceptance-doc${selected ? " is-selected" : ""}"
          type="button"
          data-speckit-acceptance-doc="${escapeHtml(doc.document)}"
          aria-current="${selected ? "true" : "false"}"
        >
          <span class="speckit-doc-title speckit-acceptance-doc-name">${escapeHtml(doc.document)}</span>
          <span class="speckit-doc-path">${escapeHtml(doc.title || "")}</span>
          <span class="speckit-doc-progress">
            <span class="speckit-progress-count">${reviewed}/${doc.total}</span>
            <span class="speckit-progress-pending">${doc.pending} 待驗收</span>
          </span>
        </button>`;
      })
      .join("");
  };

  const updateAcceptanceLists = () => {
    const side = sideEl("acceptance");
    if (!side) return;
    const docs = side.querySelector("[data-speckit-acceptance-docs]");
    if (docs) docs.innerHTML = acceptanceDocsMarkup();
    if (state.acceptance.selectedDoc) {
      renderAcceptanceMain();
    }
  };

  const renderAcceptanceSide = () => {
    const holder = sideEl("acceptance");
    if (!holder) return;
    const acceptance = state.acceptance;
    if (acceptance.loading && !acceptance.payload) {
      holder.innerHTML = `<div class="speckit-side-inner">${loadingMarkup("載入驗收項目…")}</div>`;
      return;
    }
    if (acceptance.error && !acceptance.payload) {
      holder.innerHTML = `<div class="speckit-side-inner">${errorMarkup(
        "驗收項目載入失敗",
        acceptance.error,
        "acceptance",
      )}</div>`;
      return;
    }
    const payload = acceptance.payload;
    if (!payload) {
      holder.innerHTML = "";
      return;
    }
    const summary = payload.summary || {};
    holder.innerHTML = `<div class="speckit-side-inner">
      <div class="speckit-side-head">
        <div>
          <h2 class="speckit-side-title">人工驗收</h2>
          <p class="speckit-side-subtitle">僅列出狀態非 Implemented 的 spec</p>
        </div>
        <span class="speckit-side-count">${summary.total || 0} 項</span>
      </div>
      <div class="speckit-summary-grid" aria-label="驗收進度統計">
        <div class="speckit-summary-cell is-pending"><strong>${summary.pending || 0}</strong><span>待驗收</span></div>
        <div class="speckit-summary-cell is-pass"><strong>${summary.pass || 0}</strong><span>已通過</span></div>
        <div class="speckit-summary-cell is-fail"><strong>${summary.fail || 0}</strong><span>未通過</span></div>
        <div class="speckit-summary-cell"><strong>${summary.documents || 0}</strong><span>文件</span></div>
      </div>
      <input
        class="speckit-search"
        type="search"
        data-speckit-acceptance-query
        placeholder="搜尋文件路徑或驗收內容"
        aria-label="搜尋驗收文件與內容"
        value="${escapeHtml(acceptance.query)}"
      />
      <section class="speckit-side-section" aria-label="待驗收文件">
        <h3 class="speckit-side-section-title">待驗收文件路徑（${pendingAcceptanceDocs().length}）</h3>
        <div class="speckit-acceptance-docs" data-speckit-acceptance-docs>
          ${acceptanceDocsMarkup()}
        </div>
      </section>
    </div>`;
  };

  const acceptanceItemCardMarkup = (
    item,
    actionsDisabled = false,
    disabledTitle = "",
  ) => {
    const selected = item.id === state.acceptance.selectedItemId;
    const disabledAttr = actionsDisabled
      ? ` disabled title="${escapeHtml(
          disabledTitle || "此文件所有項目已通過，無法再變更",
        )}"`
      : "";
    return `<article class="speckit-acceptance-entry${selected ? " is-selected" : ""}${actionsDisabled ? " is-locked" : ""}" data-speckit-item="${escapeHtml(item.id)}" aria-label="${escapeHtml(item.code || item.label || "驗收項目")}">
      <div class="speckit-acceptance-text">${renderMarkdown(item.text || "")}</div>
      <div class="speckit-acceptance-actions">
        <button
          class="btn btn-primary btn-sm speckit-status-action${item.status === "pass" ? " is-current" : ""}"
          type="button"
          data-speckit-status="pass"
          data-speckit-item-id="${escapeHtml(item.id)}"
          aria-pressed="${item.status === "pass" ? "true" : "false"}"
          ${disabledAttr}
        >
          ${icon("check", 14)}<span>通過</span>
        </button>
        <button
          class="btn btn-secondary btn-sm speckit-status-action${item.status === "fail" ? " is-current" : ""}"
          type="button"
          data-speckit-status="fail"
          data-speckit-item-id="${escapeHtml(item.id)}"
          aria-pressed="${item.status === "fail" ? "true" : "false"}"
          ${disabledAttr}
        >
          ${icon("x", 14)}<span>未通過</span>
        </button>
        <button
          class="btn btn-secondary btn-sm speckit-status-action${item.status === "pending" ? " is-current" : ""}"
          type="button"
          data-speckit-status="pending"
          data-speckit-item-id="${escapeHtml(item.id)}"
          aria-pressed="${item.status === "pending" ? "true" : "false"}"
          ${disabledAttr}
        >
          ${icon("history", 14)}<span>重設待驗收</span>
        </button>
      </div>
    </article>`;
  };

  const renderAcceptanceMain = () => {
    const holder = mainEl("acceptance");
    if (!holder) return;
    const acceptance = state.acceptance;
    if (acceptance.loading && !acceptance.payload) {
      holder.innerHTML = `<div class="speckit-main-card">${loadingMarkup("載入驗收項目…")}</div>`;
      return;
    }
    if (acceptance.error && !acceptance.payload) {
      holder.innerHTML = `<div class="speckit-main-card">${errorMarkup(
        "驗收項目載入失敗",
        acceptance.error,
        "acceptance",
      )}</div>`;
      return;
    }
    const doc = acceptanceDocFor(acceptance.selectedDoc);
    if (!doc) {
      const hasPending = pendingAcceptanceDocs().length > 0;
      holder.innerHTML = `<div class="speckit-main-card">${emptyState({
        iconName: "shield",
        title: hasPending ? "選擇驗收文件" : "目前沒有待驗收文件",
        text: hasPending
          ? "從左側選擇文件路徑後，即可在文章中檢視並驗收該文件包含的內容。"
          : "所有待驗收文件都已完成，歷史驗收紀錄請至「驗收記錄」查看。",
      })}</div>`;
      return;
    }
    const items = filteredAcceptanceItems();
    const reviewed = Number(doc.pass || 0) + Number(doc.fail || 0);
    const allPassed =
      Number(doc.total || 0) > 0 &&
      Number(doc.pass || 0) === Number(doc.total || 0);
    const bulkBusy = Boolean(acceptance.bulkSaving);
    const implementationReady = doc.implementation_ready !== false;
    const tasksTotal = Number(doc.tasks_total || 0);
    const tasksCompleted = Number(doc.tasks_completed || 0);
    const implementationTitle = implementationReady
      ? ""
      : `此文件尚未完成 tasks.md 實作任務（${tasksCompleted}/${tasksTotal}），完成後才能進行人工驗收`;
    const lockItemActions =
      !implementationReady ||
      allPassed ||
      bulkBusy ||
      Boolean(acceptance.savingId);
    const itemLockTitle = !implementationReady
      ? implementationTitle
      : allPassed
        ? "此文件所有項目已通過，無法再變更"
        : "";
    const bulkDisabled =
      !implementationReady ||
      allPassed ||
      bulkBusy ||
      Boolean(acceptance.savingId);
    const bulkTitle = !implementationReady
      ? implementationTitle
      : allPassed
        ? "此文件所有項目已通過"
        : "將此文件所有驗收項目標記為通過";
    holder.innerHTML = `<article class="report-card speckit-acceptance-card speckit-acceptance-article" data-speckit-document="${escapeHtml(doc.document)}">
      <div class="report-head speckit-acceptance-head">
        <div class="report-title-group">
          <div class="report-kicker">人工驗收 · SPEC 文件${doc.modified_at ? ` · 檔案時間 ${escapeHtml(formatDateTime(doc.modified_at))}` : ""}</div>
          <div class="report-title speckit-acceptance-doc-title">${escapeHtml(doc.document)}</div>
          <div class="report-sub speckit-doc-path-line">${escapeHtml(doc.title || "")}${doc.status ? ` · ${escapeHtml(doc.status)}` : ""}</div>
        </div>
        <div class="speckit-acceptance-head-actions">
          ${
            tasksTotal > 0
              ? `<span class="badge ${
                  implementationReady ? "badge-ok" : "badge-warn"
                } badge-mono speckit-agent-progress" title="${escapeHtml(
                  implementationReady
                    ? "Agent 自我驗收完成：tasks.md 全部任務已勾選"
                    : implementationTitle,
                )}">Agent 自驗收 ${tasksCompleted}/${tasksTotal}</span>`
              : ""
          }
          <span class="badge badge-neutral badge-mono">${reviewed}/${doc.total}</span>
          <button
            class="btn btn-primary btn-sm speckit-pass-all"
            type="button"
            data-speckit-acceptance-pass-all
            data-speckit-document="${escapeHtml(doc.document)}"
            aria-busy="${bulkBusy ? "true" : "false"}"
            ${bulkDisabled ? "disabled" : ""}
            title="${escapeHtml(bulkTitle)}"
          >
            ${icon("check", 14)}<span>全部驗收通過</span>
          </button>
        </div>
      </div>
      <div class="speckit-acceptance-article-body">
        ${
          items.length
            ? items
                .map((item) =>
                  acceptanceItemCardMarkup(
                    item,
                    lockItemActions,
                    itemLockTitle,
                  ),
                )
                .join("")
            : `<p class="speckit-side-empty">找不到符合的驗收內容。</p>`
        }
      </div>
    </article>`;
  };

  const selectAcceptanceTarget = (target) => {
    const acceptance = state.acceptance;
    if (!acceptance.payload || !target?.itemId) return false;
    const item = acceptance.payload.items.find(
      (entry) => entry.id === target.itemId,
    );
    if (!item) return false;
    acceptance.selectedDoc = item.document;
    acceptance.selectedItemId = item.id;
    return true;
  };

  const loadAcceptance = async ({ force = false } = {}) => {
    const acceptance = state.acceptance;
    if (acceptance.loading) return;
    if (acceptance.loaded && !force && !acceptance.stale) return;
    acceptance.loading = true;
    acceptance.error = "";
    renderAcceptanceSide();
    renderAcceptanceMain();
    try {
      const payload = await api.speckitAcceptance();
      if (state.disposed) return;
      acceptance.payload = payload;
      acceptance.loaded = true;
      acceptance.stale = false;
      acceptance.loading = false;
      const items = payload.items || [];
      const documents = payload.documents || [];
      if (acceptance.pendingTarget) {
        selectAcceptanceTarget(acceptance.pendingTarget);
        acceptance.pendingTarget = null;
      }
      if (
        acceptance.selectedDoc &&
        !documents.some((doc) => doc.document === acceptance.selectedDoc)
      ) {
        acceptance.selectedDoc = "";
        acceptance.selectedItemId = "";
      }
      ensureAcceptanceSelection();
      renderAcceptanceSide();
      renderAcceptanceMain();
      updateTabCounts();
    } catch (error) {
      if (state.disposed) return;
      acceptance.loading = false;
      acceptance.error = error?.message || "載入驗收項目失敗。";
      renderAcceptanceSide();
      renderAcceptanceMain();
    }
  };

  const bulkPassAcceptance = async (documentPath, button) => {
    const acceptance = state.acceptance;
    const doc = acceptanceDocFor(documentPath);
    if (!doc || acceptance.bulkSaving || acceptance.savingId) return;
    if (doc.implementation_ready === false) {
      toast(
        `此文件尚未完成 tasks.md 實作任務（${Number(
          doc.tasks_completed || 0,
        )}/${Number(doc.tasks_total || 0)}），完成後才能進行人工驗收。`,
        "warn",
      );
      return;
    }
    if (
      Number(doc.total || 0) > 0 &&
      Number(doc.pass || 0) === Number(doc.total || 0)
    ) {
      toast("此文件所有項目已通過。", "info");
      return;
    }
    acceptance.bulkSaving = true;
    setBusy(button, true, "儲存中…");
    try {
      const result = await api.speckitBulkAcceptance(documentPath, "pass");
      if (state.disposed) return;
      const payload = acceptance.payload;
      if (payload && Array.isArray(result?.items)) {
        const updates = new Map(
          result.items.map((item) => [item.id, item]),
        );
        payload.items = (payload.items || []).map((item) =>
          updates.has(item.id) ? { ...item, ...updates.get(item.id) } : item,
        );
        if (result.summary) payload.summary = result.summary;
        if (result.documents) payload.documents = result.documents;
      }
      state.records.stale = true;
      acceptance.bulkSaving = false;
      acceptance.savingId = "";
      ensureAcceptanceSelection();
      renderAcceptanceSide();
      renderAcceptanceMain();
      updateTabCounts();
      const changedCount = Number(result?.changed_count || 0);
      if (changedCount > 0) {
        toast(`已將 ${changedCount} 項驗收標記為通過。`, "ok");
      } else {
        toast("此文件所有項目已通過。", "info");
      }
    } catch (error) {
      if (state.disposed) return;
      acceptance.bulkSaving = false;
      setBusy(button, false);
      toast(error?.message || "批次更新驗收項目失敗。", "danger");
    }
  };

  const updateAcceptanceItem = async (itemId, status, button) => {
    const acceptance = state.acceptance;
    const item = acceptance.payload?.items?.find((entry) => entry.id === itemId);
    if (!item || acceptance.savingId || acceptance.bulkSaving) return;
    const doc = acceptanceDocFor(item.document);
    if (doc && doc.implementation_ready === false) {
      toast(
        `此文件尚未完成 tasks.md 實作任務（${Number(
          doc.tasks_completed || 0,
        )}/${Number(doc.tasks_total || 0)}），完成後才能進行人工驗收。`,
        "warn",
      );
      return;
    }
    if (
      doc &&
      Number(doc.total || 0) > 0 &&
      Number(doc.pass || 0) === Number(doc.total || 0)
    ) {
      toast("此文件所有項目已通過，無法再變更。", "info");
      return;
    }
    const note = item.note || "";
    acceptance.savingId = item.id;
    setBusy(button, true, "儲存中…");
    try {
      const result = await api.speckitUpdateAcceptance(item.id, {
        status,
        note,
      });
      if (state.disposed) return;
      const payload = acceptance.payload;
      if (payload && result?.item) {
        const index = payload.items.findIndex((entry) => entry.id === item.id);
        if (index >= 0) {
          payload.items[index] = { ...payload.items[index], ...result.item };
        }
        if (result.summary) payload.summary = result.summary;
        if (result.documents) payload.documents = result.documents;
      }
      state.records.stale = true;
      acceptance.savingId = "";
      ensureAcceptanceSelection();
      renderAcceptanceSide();
      renderAcceptanceMain();
      updateTabCounts();
      if (!result?.changed) {
        toast("沒有需要儲存的變更。", "info");
      } else if (status === "pass") {
        toast("已標記為通過。", "ok");
      } else if (status === "fail") {
        toast("已標記為未通過。", "warn");
      } else {
        toast("已重設為待驗收。", "info");
      }
    } catch (error) {
      if (state.disposed) return;
      acceptance.savingId = "";
      setBusy(button, false);
      toast(error?.message || "更新驗收項目失敗。", "danger");
    }
  };

  // ---------------------------------------------------------- Records tab
  const recordsListMarkup = () => {
    const records = state.records;
    const list = records.payload?.records || [];
    if (!list.length) {
      return `<p class="speckit-side-empty">${
        records.status || records.query
          ? "找不到符合的驗收記錄。"
          : "尚無驗收記錄。"
      }</p>`;
    }
    return `<ul class="speckit-records-list">
      ${list
        .map((record) => {
          const target = record.item || {};
          const selected = record.id === records.selectedId;
          const note = truncateText(record.note, 70);
          return `<li>
            <button
              class="speckit-record-item${selected ? " is-selected" : ""}"
              type="button"
              data-speckit-record="${escapeHtml(record.id)}"
              aria-current="${selected ? "true" : "false"}"
            >
              <span class="speckit-record-head">
                ${statusBadge(record.status)}
                <span class="speckit-record-time">${formatDateTime(record.created_at)}</span>
              </span>
              <span class="speckit-record-target">${escapeHtml(
                target.document || target.label || target.code || record.item_id,
              )}</span>
              <span class="speckit-record-path">${escapeHtml(
                [target.code || target.label, target.section].filter(Boolean).join(" · "),
              )}</span>
              ${note ? `<span class="speckit-record-note">${escapeHtml(note)}</span>` : ""}
            </button>
          </li>`;
        })
        .join("")}
    </ul>`;
  };

  const renderRecordsSide = () => {
    const holder = sideEl("records");
    if (!holder) return;
    const records = state.records;
    if (records.loading && !records.payload) {
      holder.innerHTML = `<div class="speckit-side-inner">${loadingMarkup("載入驗收記錄…")}</div>`;
      return;
    }
    if (records.error && !records.payload) {
      holder.innerHTML = `<div class="speckit-side-inner">${errorMarkup(
        "驗收記錄載入失敗",
        records.error,
        "records",
      )}</div>`;
      return;
    }
    const payload = records.payload;
    if (!payload) {
      holder.innerHTML = "";
      return;
    }
    const counts = payload.counts || {};
    const statusOptions = [
      ["", "全部狀態"],
      ["pass", "已通過"],
      ["fail", "未通過"],
      ["pending", "待驗收"],
    ];
    const hasMore = (payload.records?.length || 0) < Number(payload.total || 0);
    holder.innerHTML = `<div class="speckit-side-inner">
      <div class="speckit-side-head">
        <div>
          <h2 class="speckit-side-title">驗收記錄</h2>
          <p class="speckit-side-subtitle">查詢已儲存的驗收變更歷史</p>
        </div>
        <span class="speckit-side-count">${payload.total || 0} 筆</span>
      </div>
      <form class="speckit-records-filter" data-speckit-records-filter>
        <label class="speckit-filter-field">
          <span>狀態</span>
          <select data-speckit-records-status>
            ${statusOptions
              .map(
                ([value, label]) =>
                  `<option value="${escapeHtml(value)}"${records.status === value ? " selected" : ""}>${escapeHtml(label)}</option>`,
              )
              .join("")}
          </select>
        </label>
        <label class="speckit-filter-field">
          <span>關鍵字</span>
          <input
            type="search"
            data-speckit-records-query
            placeholder="文件、項目、備註或操作者"
            aria-label="搜尋驗收記錄"
            value="${escapeHtml(records.query)}"
          />
        </label>
        <div class="speckit-filter-actions">
          <button class="btn btn-secondary btn-sm" type="submit">${icon("search", 13)}<span>查詢</span></button>
          <button class="btn btn-secondary btn-sm" type="button" data-speckit-records-reset>清除篩選</button>
        </div>
      </form>
      <div class="speckit-records-counts">
        <span>總記錄 ${counts.total || 0}</span>
        <span>通過 ${counts.pass || 0}</span>
        <span>未通過 ${counts.fail || 0}</span>
        <span>待驗收 ${counts.pending || 0}</span>
      </div>
      <div class="speckit-records-list-wrap">
        ${recordsListMarkup()}
      </div>
      ${hasMore ? `<button class="btn btn-secondary btn-sm speckit-load-more" type="button" data-speckit-records-more ${records.loading ? "disabled" : ""}>${records.loading ? "載入中…" : "載入更多"}</button>` : ""}
    </div>`;
  };

  const selectedRecord = () => {
    const records = state.records;
    const list = records.payload?.records || [];
    return list.find((record) => record.id === records.selectedId) || null;
  };

  const renderRecordsMain = () => {
    const holder = mainEl("records");
    if (!holder) return;
    const records = state.records;
    if (records.loading && !records.payload) {
      holder.innerHTML = `<div class="speckit-main-card">${loadingMarkup("載入驗收記錄…")}</div>`;
      return;
    }
    if (records.error && !records.payload) {
      holder.innerHTML = `<div class="speckit-main-card">${errorMarkup(
        "驗收記錄載入失敗",
        records.error,
        "records",
      )}</div>`;
      return;
    }
    const record = selectedRecord();
    if (!record) {
      holder.innerHTML = `<div class="speckit-main-card">${emptyState({
        iconName: "history",
        title: records.status || records.query ? "找不到符合的驗收記錄" : "尚無驗收記錄",
        text:
          records.status || records.query
            ? "請調整狀態或關鍵字後重新查詢。"
            : "完成人工驗收後，通過、未通過與備註變更會記錄在此處。",
      })}</div>`;
      return;
    }
    const target = record.item || {};
    const previous = record.previous_status
      ? acceptanceStatusLabel(record.previous_status)
      : "—";
    holder.innerHTML = `<article class="report-card speckit-record-card">
      <div class="report-head speckit-acceptance-head">
        <div class="report-title-group">
          <div class="report-kicker">驗收記錄 · RECORD</div>
          <div class="report-title speckit-acceptance-doc-title">${escapeHtml(target.document || record.item_id || "驗收文件")}</div>
          <div class="report-sub speckit-doc-path-line">${escapeHtml([target.code || target.label, target.section].filter(Boolean).join(" · "))}</div>
        </div>
        <div class="speckit-acceptance-head-status">
          ${statusBadge(record.status, "speckit-status-large")}
        </div>
      </div>
      <div class="speckit-record-body">
        <dl class="speckit-meta-grid">
          <div><dt>狀態變更</dt><dd>${escapeHtml(previous)} → ${acceptanceStatusLabel(record.status)}</dd></div>
          <div><dt>操作者</dt><dd>${escapeHtml(record.actor || "—")}</dd></div>
          <div><dt>時間</dt><dd>${formatDateTime(record.created_at)}</dd></div>
          <div><dt>項目 ID</dt><dd class="speckit-mono">${escapeHtml(record.item_id || "—")}</dd></div>
        </dl>
        <section class="speckit-record-target" aria-label="驗收項目快照">
          <div class="speckit-section-label">驗收項目內容</div>
          <div class="speckit-acceptance-text">${renderMarkdown(target.text || "（找不到此項目的快照文字）")}</div>
        </section>
        <section class="speckit-record-note-box" aria-label="驗收備註">
          <div class="speckit-section-label">備註</div>
          <p class="speckit-record-note-text">${record.note ? escapeHtml(record.note) : "（未填寫備註）"}</p>
        </section>
        <div class="speckit-acceptance-actions">
          <button
            class="btn btn-secondary btn-sm"
            type="button"
            data-speckit-open-item
            data-item-id="${escapeHtml(record.item_id || "")}"
            data-document="${escapeHtml(target.document || "")}"
          >
            ${icon("shield", 14)}<span>開啟人工驗收項目</span>
          </button>
        </div>
      </div>
    </article>`;
  };

  const loadRecords = async ({ force = false, append = false } = {}) => {
    const records = state.records;
    if (records.loading) return;
    if (!append && records.loaded && !force && !records.stale) return;
    records.loading = true;
    records.error = "";
    renderRecordsSide();
    renderRecordsMain();
    try {
      const offset = append ? records.payload?.records?.length || 0 : 0;
      const payload = await api.speckitRecords({
        status: records.status,
        q: records.query,
        limit: records.limit,
        offset,
      });
      if (state.disposed) return;
      if (append && records.payload) {
        const seen = new Set(records.payload.records.map((record) => record.id));
        records.payload = {
          ...payload,
          records: [
            ...records.payload.records,
            ...(payload.records || []).filter((record) => !seen.has(record.id)),
          ],
          limit: records.limit,
          offset: 0,
        };
      } else {
        records.payload = payload;
      }
      records.loaded = true;
      records.stale = false;
      records.loading = false;
      if (
        !records.selectedId ||
        !(records.payload.records || []).some(
          (record) => record.id === records.selectedId,
        )
      ) {
        records.selectedId = records.payload.records?.[0]?.id || "";
      }
      renderRecordsSide();
      renderRecordsMain();
    } catch (error) {
      if (state.disposed) return;
      records.loading = false;
      records.error = error?.message || "載入驗收記錄失敗。";
      if (!append) records.payload = null;
      renderRecordsSide();
      renderRecordsMain();
    }
  };

  const activateTab = (tab, options = {}) => {
    if (!SPECKIT_TABS.includes(tab)) return;
    const changed = state.activeTab !== tab;
    state.activeTab = tab;
    if (changed || options.resetHash) {
      setRouteSubTab("speckit", tab);
    }
    updateTabState();
    if (tab === "spec") {
      void loadSpec({ force: Boolean(options.force) });
    } else if (tab === "implementation") {
      void loadImplementation({ force: Boolean(options.force) });
    } else if (tab === "acceptance") {
      if (options.target) {
        state.acceptance.pendingTarget = options.target;
        if (state.acceptance.payload) {
          selectAcceptanceTarget(options.target);
          state.acceptance.pendingTarget = null;
          renderAcceptanceSide();
          renderAcceptanceMain();
        }
      }
      void loadAcceptance({ force: Boolean(options.force) });
    } else {
      void loadRecords({ force: Boolean(options.force) });
    }
  };

  const refreshActive = () => {
    if (state.activeTab === "spec") {
      void loadSpec({ force: true });
    } else if (state.activeTab === "implementation") {
      state.acceptance.stale = true;
      void loadImplementation({ force: true });
    } else if (state.activeTab === "acceptance") {
      state.implementation.stale = true;
      void loadAcceptance({ force: true });
    } else {
      void loadRecords({ force: true });
    }
  };

  const onClick = (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const tabButton = target.closest("[data-speckit-tab]");
    if (tabButton) {
      event.preventDefault();
      activateTab(tabButton.dataset.speckitTab);
      return;
    }
    if (target.closest("[data-speckit-refresh]")) {
      refreshActive();
      return;
    }
    const retry = target.closest("[data-speckit-retry]");
    if (retry) {
      const tab = retry.dataset.speckitRetry;
      if (tab === "spec") void loadSpec({ force: true });
      else if (tab === "implementation") {
        void loadImplementation({ force: true });
      } else if (tab === "acceptance") {
        void loadAcceptance({ force: true });
      } else if (tab === "records") void loadRecords({ force: true });
      return;
    }
    const docButton = target.closest("[data-speckit-doc]");
    if (docButton) {
      void loadSpecDocument(docButton.dataset.speckitDoc || "");
      return;
    }
    const implementationDoc = target.closest(
      "[data-speckit-implementation-doc]",
    );
    if (implementationDoc) {
      const implementation = state.implementation;
      implementation.selectedDoc =
        implementationDoc.dataset.speckitImplementationDoc || "";
      renderImplementationSide();
      renderImplementationMain();
      return;
    }
    const implementAllButton = target.closest("[data-speckit-implement-all]");
    if (implementAllButton) {
      void copyAllImplementationPrompts(
        implementAllButton.dataset.speckitDocument || "",
      );
      return;
    }
    const implementButton = target.closest("[data-speckit-task-implement]");
    if (implementButton) {
      void copyImplementationPrompt(
        implementButton.dataset.speckitItemId || "",
      );
      return;
    }
    const acceptanceDoc = target.closest("[data-speckit-acceptance-doc]");
    if (acceptanceDoc) {
      const acceptance = state.acceptance;
      acceptance.selectedDoc = acceptanceDoc.dataset.speckitAcceptanceDoc || "";
      const first = acceptanceItemsForDoc(acceptance.selectedDoc)[0];
      acceptance.selectedItemId = first?.id || "";
      renderAcceptanceSide();
      renderAcceptanceMain();
      return;
    }
    const passAllButton = target.closest(
      "[data-speckit-acceptance-pass-all]",
    );
    if (passAllButton) {
      void bulkPassAcceptance(
        passAllButton.dataset.speckitDocument || "",
        passAllButton,
      );
      return;
    }
    const statusButton = target.closest("[data-speckit-status]");
    if (statusButton) {
      void updateAcceptanceItem(
        statusButton.dataset.speckitItemId || "",
        statusButton.dataset.speckitStatus || "pending",
        statusButton,
      );
      return;
    }
    const recordButton = target.closest("[data-speckit-record]");
    if (recordButton) {
      state.records.selectedId = recordButton.dataset.speckitRecord || "";
      renderRecordsSide();
      renderRecordsMain();
      return;
    }
    if (target.closest("[data-speckit-records-more]")) {
      void loadRecords({ append: true });
      return;
    }
    if (target.closest("[data-speckit-records-reset]")) {
      state.records.status = "";
      state.records.query = "";
      void loadRecords({ force: true });
      return;
    }
    const openItem = target.closest("[data-speckit-open-item]");
    if (openItem) {
      activateTab("acceptance", {
        target: {
          itemId: openItem.dataset.itemId || "",
          document: openItem.dataset.document || "",
        },
      });
    }
  };

  const onInput = (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (target.matches("[data-speckit-doc-query]")) {
      state.spec.query = target.value || "";
      updateSpecDocList();
    } else if (target.matches("[data-speckit-implementation-query]")) {
      state.implementation.query = target.value || "";
      updateImplementationLists();
    } else if (target.matches("[data-speckit-acceptance-query]")) {
      state.acceptance.query = target.value || "";
      updateAcceptanceLists();
    } else if (target.matches("[data-speckit-records-query]")) {
      state.records.query = target.value || "";
    }
  };

  const onChange = (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (target.matches("[data-speckit-records-status]")) {
      state.records.status = target.value || "";
      void loadRecords({ force: true });
    }
  };

  const onSubmit = (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (!target.matches("[data-speckit-records-filter]")) return;
    event.preventDefault();
    const input = target.querySelector("[data-speckit-records-query]");
    if (input) state.records.query = input.value || "";
    void loadRecords({ force: true });
  };

  const onKeyDown = (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const tabButton = target.closest("[data-speckit-tab]");
    if (!tabButton) return;
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) {
      return;
    }
    event.preventDefault();
    const currentIndex = SPECKIT_TABS.indexOf(state.activeTab);
    let nextIndex = currentIndex;
    if (event.key === "ArrowRight") {
      nextIndex = (currentIndex + 1) % SPECKIT_TABS.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (currentIndex - 1 + SPECKIT_TABS.length) % SPECKIT_TABS.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = SPECKIT_TABS.length - 1;
    }
    const nextTab = SPECKIT_TABS[nextIndex];
    activateTab(nextTab);
    root.querySelector(`[data-speckit-tab="${nextTab}"]`)?.focus();
  };

  const onSubnav = (event) => {
    if (event.detail?.route !== "speckit") return;
    const tab = TAB_ALIASES[event.detail?.tab] || event.detail?.tab;
    if (SPECKIT_TABS.includes(tab) && tab !== state.activeTab) {
      activateTab(tab);
    }
  };

  root.addEventListener("click", onClick);
  root.addEventListener("input", onInput);
  root.addEventListener("change", onChange);
  root.addEventListener("submit", onSubmit);
  root.addEventListener("keydown", onKeyDown);
  window.addEventListener("judgment:subnav", onSubnav);

  setRouteSubTab("speckit", state.activeTab);
  updateTabState();
  activateTab(state.activeTab);
  if (state.activeTab !== "implementation") void loadImplementation();
  if (state.activeTab !== "acceptance") void loadAcceptance();

  return () => {
    state.disposed = true;
    root.removeEventListener("click", onClick);
    root.removeEventListener("input", onInput);
    root.removeEventListener("change", onChange);
    root.removeEventListener("submit", onSubmit);
    root.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("judgment:subnav", onSubnav);
  };
}
