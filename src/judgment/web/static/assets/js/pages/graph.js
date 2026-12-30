import { api } from "../api.js";
import {
  emptyState,
  escapeHtml,
  formatDateTime,
  icon,
  routeSubTab,
  setRouteSubTab,
  toast,
} from "../utils.js";
import { renderGraphExplorer, renderGraphGuide } from "./graph_explorer.js";

const GRAPH_TABS = ["relations", "explorer", "guide"];

export const GRAPH_CITES_NOTE =
  "CITES 只代表判決引用條文，不代表違反、適用或判決結果；引用次數不是邊強度。";

export function renderGraphSuggestions(items, activeIndex = -1) {
  if (!Array.isArray(items) || !items.length) return "";
  return items
    .map((item, index) => {
      const article = item.article_match_key || item.article_no || "";
      const active = index === activeIndex;
      return `<button class="graph-suggestion${active ? " is-active" : ""}" type="button" role="option" aria-selected="${active ? "true" : "false"}" data-graph-suggestion-index="${index}">
        <span class="graph-suggestion-law">${escapeHtml(item.law_name || "")}</span>
        <span class="graph-suggestion-article">${escapeHtml(article)}</span>
        <span class="graph-suggestion-meta">${escapeHtml(item.source_type || "")}</span>
      </button>`;
    })
    .join("");
}

export function renderGraphResults(payload) {
  const article = payload?.article || {};
  const counts = payload?.counts || {};
  const coCited = payload?.co_cited_articles || [];
  const judgments = payload?.citing_judgments || [];
  const lawName = String(article.law_name ?? "");
  const articleNo = String(article.article_no ?? "");
  const total = Number(counts.citing_judgments_total || 0);
  const limit = Math.max(1, Number(counts.limit || 10));
  const offset = Math.max(0, Number(counts.offset || 0));

  return `<div class="graph-results" data-graph-results>
    <div class="notice notice-info graph-cites-note" role="note">
      <span class="notice-icon" aria-hidden="true">${icon("info", 12)}</span>
      <div class="notice-body"><strong>CITES 語意</strong><p>${escapeHtml(GRAPH_CITES_NOTE)}</p></div>
    </div>
    <article class="report-card graph-article-card">
      <div class="report-head graph-article-head">
        <div class="report-title-group">
          <div class="report-kicker">引用圖譜 · ${escapeHtml(article.source_type || "law")}</div>
          <div class="report-title">${escapeHtml(lawName)} ${escapeHtml(articleNo)}</div>
          <div class="report-sub">${escapeHtml(article.article_match_key || "")}</div>
        </div>
        <div class="graph-meta">
          <span class="badge badge-neutral badge-mono">引用判決 ${total}</span>
          <span class="badge badge-neutral badge-mono">共引條文 ${coCited.length}</span>
        </div>
      </div>
      <div class="graph-article-body">
        <dl class="graph-meta-grid">
          <div><dt>法規 key</dt><dd class="mono">${escapeHtml(article.law_key || "—")}</dd></div>
          <div><dt>條文 UID</dt><dd class="mono">${escapeHtml(String(article.article_uid || "").slice(0, 16))}…</dd></div>
          <div><dt>import_run_id</dt><dd class="mono">${escapeHtml(article.import_run_id || "—")}</dd></div>
          <div><dt>資料時間</dt><dd>${escapeHtml(article.imported_at ? formatDateTime(article.imported_at) : "—")}</dd></div>
        </dl>
        <section>
          <h3 class="graph-section-title">共引條文</h3>
          ${
            coCited.length
              ? `<div class="graph-table-wrap"><table class="graph-table">
                <thead><tr><th>法規</th><th>條文</th><th>共同引用判決數</th></tr></thead>
                <tbody>${coCited
                  .map(
                    (item) => `<tr>
                      <td>${escapeHtml(item.law_name || "")}</td>
                      <td class="mono">${escapeHtml(item.article_no || "")}</td>
                      <td class="mono">${Number(item.co_judgment_count || 0)}</td>
                    </tr>`,
                  )
                  .join("")}</tbody>
              </table></div>`
              : `<p class="speckit-side-empty">目前沒有共引條文。</p>`
          }
        </section>
        <section>
          <h3 class="graph-section-title">引用判決</h3>
          ${
            judgments.length
              ? `<div class="graph-judgment-list">${judgments
                  .map(
                    (item) => `<article class="graph-judgment-item">
                      <div class="graph-judgment-head">
                        <a class="graph-judgment-jid" href="#/data/judgment" title="前往判決資料查詢">${escapeHtml(item.jid || "")}</a>
                        <span class="graph-judgment-date">${escapeHtml(item.jdate || "")}</span>
                      </div>
                      <div class="graph-judgment-meta">
                        <span>${escapeHtml(item.court_normalized || "—")}</span>
                        ${item.parser_version ? `<span class="mono">${escapeHtml(item.parser_version)}</span>` : ""}
                      </div>
                      ${
                        Array.isArray(item.citation_texts) && item.citation_texts.length
                          ? `<div class="graph-citation-texts">${item.citation_texts
                              .map((text) => `<span class="graph-citation-chip">${escapeHtml(text)}</span>`)
                              .join("")}</div>`
                          : ""
                      }
                    </article>`,
                  )
                  .join("")}</div>`
              : `<p class="speckit-side-empty">目前沒有引用此條文的判決。</p>`
          }
          <div class="graph-pagination">
            <button class="btn btn-secondary btn-sm" type="button" data-graph-page="prev" ${offset <= 0 ? "disabled" : ""}>上一頁</button>
            <span class="graph-page-info">第 ${Math.floor(offset / limit) + 1} 頁 · 顯示 ${offset + 1}–${Math.min(offset + judgments.length, total)} / ${total}</span>
            <button class="btn btn-secondary btn-sm" type="button" data-graph-page="next" ${offset + limit >= total ? "disabled" : ""}>下一頁</button>
          </div>
        </section>
        <p class="graph-source-note">資料來源：PostgreSQL 經 016 parser 重抽後投影至 <code>demo_securities_v1</code> 容器；PostgreSQL 為唯一權威來源。</p>
      </div>
    </article>
  </div>`;
}

async function renderRelations(root) {
  const state = {
    disposed: false,
    lawName: "",
    articleNo: "",
    sourceType: "",
    limit: 10,
    offset: 0,
    loading: false,
    error: "",
    result: null,
    lastQuery: null,
    suggestions: [],
    suggestionLoading: false,
    suggestionActive: -1,
    suggestionSeq: 0,
    suggestionTimer: null,
  };

  root.innerHTML = `<section class="page graph-page">
    <div class="page-header graph-page-header">
      <div>
        <div class="eyebrow">KNOWLEDGE GRAPH</div>
        <h1 class="page-title">條文關聯搜尋</h1>
        <p class="page-subtitle">輸入法規名稱與條號，查看引用判決與共引條文。僅供管理者唯讀查詢。</p>
      </div>
    </div>
    <form class="report-card graph-query-card" data-graph-query-form>
      <div class="graph-query-grid">
        <label class="field">
          <span class="field-label">法規名稱</span>
          <input class="input" type="text" name="law_name" data-graph-law-name placeholder="例如：證券交易法" value="${escapeHtml(state.lawName)}" />
        </label>
        <label class="field">
          <span class="field-label">條號</span>
          <input class="input" type="text" name="article_no" data-graph-article-no placeholder="例如：171、171條或第171條" value="${escapeHtml(state.articleNo)}" />
        </label>
        <label class="field">
          <span class="field-label">來源類型</span>
          <select class="input" name="source_type" data-graph-source-type>
            <option value="">全部（預設 law）</option>
            <option value="law">law</option>
            <option value="order">order</option>
          </select>
        </label>
        <div class="graph-query-actions">
          <button class="btn btn-primary" type="submit" data-graph-submit>
            ${icon("search", 14)}<span>查詢關聯</span>
          </button>
        </div>
      </div>
      <div class="graph-suggestions" data-graph-suggestions role="listbox" aria-label="條文搜尋建議" hidden></div>
      <p class="graph-query-hint">${escapeHtml(GRAPH_CITES_NOTE)}</p>
    </form>
    <div data-graph-result-slot></div>
  </section>`;

  const resultSlot = root.querySelector("[data-graph-result-slot]");
  const suggestionsSlot = root.querySelector("[data-graph-suggestions]");
  const lawInput = root.querySelector("[data-graph-law-name]");
  const articleInput = root.querySelector("[data-graph-article-no]");
  const sourceSelect = root.querySelector("[data-graph-source-type]");

  const renderSuggestionList = () => {
    if (!suggestionsSlot) return;
    if (!state.suggestions.length && !state.suggestionLoading) {
      suggestionsSlot.hidden = true;
      suggestionsSlot.innerHTML = "";
      return;
    }
    suggestionsSlot.hidden = false;
    if (state.suggestionLoading && !state.suggestions.length) {
      suggestionsSlot.innerHTML = `<div class="graph-suggestion-status">搜尋條文建議…</div>`;
      return;
    }
    const list = renderGraphSuggestions(
      state.suggestions,
      state.suggestionActive,
    );
    suggestionsSlot.innerHTML = `${list}${
      state.suggestions.length
        ? ""
        : `<div class="graph-suggestion-status">找不到符合的條文</div>`
    }`;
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
    renderSuggestionList();
  };

  const fetchSuggestions = async (field) => {
    if (state.disposed) return;
    const value =
      field === "law"
        ? String(lawInput?.value || "").trim()
        : String(articleInput?.value || "").trim();
    if (!value) {
      hideSuggestions();
      return;
    }
    const seq = ++state.suggestionSeq;
    const lawFilter =
      field === "article" ? String(lawInput?.value || "").trim() : "";
    state.suggestionLoading = true;
    state.suggestionActive = -1;
    renderSuggestionList();
    try {
      const payload = await api.graphArticleSearch(value, 20, lawFilter);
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

  const scheduleSuggestions = (field) => {
    if (state.suggestionTimer) {
      window.clearTimeout(state.suggestionTimer);
      state.suggestionTimer = null;
    }
    state.suggestionTimer = window.setTimeout(() => {
      state.suggestionTimer = null;
      void fetchSuggestions(field);
    }, 180);
  };

  const applySuggestion = (index) => {
    const item = state.suggestions[index];
    if (!item) return;
    const lawName = String(item.law_name || "");
    const articleNo = String(item.article_match_key || item.article_no || "");
    if (lawInput) lawInput.value = lawName;
    if (articleInput) articleInput.value = articleNo;
    state.lawName = lawName;
    state.articleNo = articleNo;
    if (sourceSelect) {
      const candidate = String(item.source_type || "");
      if ([...sourceSelect.options].some((option) => option.value === candidate)) {
        sourceSelect.value = candidate;
      }
    }
    state.sourceType = sourceSelect?.value || "";
    hideSuggestions();
    void loadRelations();
  };
  const renderResults = () => {
    if (!resultSlot) return;
    if (state.loading) {
      resultSlot.innerHTML = `<div class="speckit-main-card"><div class="speckit-loading"><span class="spinner" aria-hidden="true"></span><span>查詢引用圖譜…</span></div></div>`;
      return;
    }
    if (state.error) {
      resultSlot.innerHTML = `<div class="speckit-main-card"><div class="notice notice-danger" role="alert">
        <span class="notice-icon" aria-hidden="true">${icon("alert", 12)}</span>
        <div class="notice-body"><strong>查詢失敗</strong><p>${escapeHtml(state.error)}</p></div>
      </div></div>`;
      return;
    }
    if (!state.result) {
      resultSlot.innerHTML = `<div class="speckit-main-card">${emptyState({
        iconName: "cube",
        title: "查詢條文關聯",
        text: "輸入法規名稱與條號後，即可查看共引條文與引用判決。",
      })}</div>`;
      return;
    }
    resultSlot.innerHTML = renderGraphResults(state.result);
  };

  const loadRelations = async ({ keepQuery = false } = {}) => {
    const lawName = state.lawName.trim();
    const articleNo = state.articleNo.trim();
    if (!lawName || !articleNo) {
      toast("請輸入法規名稱與條號。", "warn");
      return;
    }
    if (!keepQuery) state.offset = 0;
    state.loading = true;
    state.error = "";
    renderResults();
    try {
      const payload = await api.graphArticleRelations({
        law_name: lawName,
        article_no: articleNo,
        source_type: state.sourceType,
        limit: state.limit,
        offset: state.offset,
      });
      if (state.disposed) return;
      state.result = payload;
      state.lastQuery = { lawName, articleNo };
      state.loading = false;
      renderResults();
    } catch (error) {
      if (state.disposed) return;
      state.loading = false;
      state.error = error?.message || "查詢引用圖譜失敗。";
      state.result = null;
      renderResults();
    }
  };

  const onSubmit = (event) => {
    const form = event.target.closest?.("[data-graph-query-form]");
    if (!form) return;
    event.preventDefault();
    state.lawName = form.querySelector("[data-graph-law-name]")?.value || "";
    state.articleNo = form.querySelector("[data-graph-article-no]")?.value || "";
    state.sourceType = form.querySelector("[data-graph-source-type]")?.value || "";
    hideSuggestions();
    void loadRelations();
  };

  const onClick = (event) => {
    const suggestion = event.target.closest?.("[data-graph-suggestion-index]");
    if (suggestion) {
      event.preventDefault();
      applySuggestion(Number(suggestion.dataset.graphSuggestionIndex));
      return;
    }
    const button = event.target.closest?.("[data-graph-page]");
    if (!button || !state.result) return;
    const direction = button.dataset.graphPage;
    if (direction === "prev") state.offset = Math.max(0, state.offset - state.limit);
    else state.offset += state.limit;
    void loadRelations({ keepQuery: true });
  };

  const onInput = (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (target.matches("[data-graph-law-name]")) {
      scheduleSuggestions("law");
    } else if (target.matches("[data-graph-article-no]")) {
      scheduleSuggestions("article");
    }
  };

  const onKeyDown = (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (
      !target.matches("[data-graph-law-name]") &&
      !target.matches("[data-graph-article-no]")
    ) {
      return;
    }
    if (!state.suggestions.length) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      state.suggestionActive =
        (state.suggestionActive + 1) % state.suggestions.length;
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

  root.addEventListener("submit", onSubmit);
  root.addEventListener("click", onClick);
  root.addEventListener("input", onInput);
  root.addEventListener("keydown", onKeyDown);
  renderResults();
  return () => {
    state.disposed = true;
    if (state.suggestionTimer) window.clearTimeout(state.suggestionTimer);
    root.removeEventListener("submit", onSubmit);
    root.removeEventListener("click", onClick);
    root.removeEventListener("input", onInput);
    root.removeEventListener("keydown", onKeyDown);
  };
}

export async function render(root) {
  let activeTab = routeSubTab("graph", GRAPH_TABS, "relations");
  let mountedTab = "";
  let currentCleanup = null;

  const mount = async (tab) => {
    if (mountedTab === tab) return;
    if (typeof currentCleanup === "function") {
      try {
        currentCleanup();
      } catch (error) {
        /* keep navigation resilient */
      }
    }
    currentCleanup = null;
    mountedTab = tab;
    activeTab = tab;
    setRouteSubTab("graph", tab);
    const cleanup =
      tab === "explorer"
        ? await renderGraphExplorer(root)
        : tab === "guide"
          ? await renderGraphGuide(root)
          : await renderRelations(root);
    if (mountedTab !== tab) {
      if (typeof cleanup === "function") cleanup();
      return;
    }
    currentCleanup = typeof cleanup === "function" ? cleanup : null;
  };

  const onSubnav = (event) => {
    if (event.detail?.route !== "graph") return;
    const nextTab = String(event.detail?.tab || "");
    if (!GRAPH_TABS.includes(nextTab) || nextTab === activeTab) return;
    void mount(nextTab);
  };

  window.addEventListener("judgment:subnav", onSubnav);
  await mount(activeTab);

  return () => {
    window.removeEventListener("judgment:subnav", onSubnav);
    if (typeof currentCleanup === "function") {
      try {
        currentCleanup();
      } catch (error) {
        /* cleanup is best effort */
      }
    }
    currentCleanup = null;
  };
}
