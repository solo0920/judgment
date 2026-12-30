import { api } from "../api.js";
import { OPENCODE_STATE_LABELS } from "./opencode.js";
import { renderRagPipelineWaterfall } from "./performance.js";
import {
  downloadText,
  emptyState,
  escapeHtml,
  formatDateTime,
  formatDuration,
  formatNumber,
  icon,
  notice,
  safeUrl,
  setBusy,
  statusBadge,
  toast,
} from "../utils.js";

const STATUS_TONES = {
  new: "warning",
  triaged: "info",
  planned: "preview",
  resolved: "success",
  dismissed: "neutral",
};

const SENTIMENT_LABELS = {
  satisfied: "滿意",
  unsatisfied: "意見",
};

const REASON_LABELS = {
  off_topic: "答非所問",
  supplement: "補充事項",
  suggested_answer: "建議新答案",
  wrong_citation: "引用或條號有誤",
  incomplete: "答案不完整",
  wrong_question: "不是我問的",
  wrong_refusal: "不該拒答卻拒答",
  slow_or_error: "回應太慢或出錯",
  not_helpful: "內容沒有幫助或無法使用",
  tone_style: "風格或語氣",
  safety_legal: "安全或法律疑慮",
  other: "其他",
};

function reasonLabel(code) {
  return REASON_LABELS[code] || code || "—";
}

const STATUS_LABELS = {
  new: "待處理",
  triaged: "已分類",
  planned: "已排入",
  resolved: "已解決",
  dismissed: "不處理",
};

const SEVERITY_LABELS = {
  low: "低",
  medium: "中",
  high: "高",
};

const ROOT_CAUSE_OPTIONS = [
  ["unknown", "尚未判定"],
  ["query_parse", "問題解析／日期條件"],
  ["financial_scope", "金融範圍判斷"],
  ["law_retrieval", "法規／命令檢索"],
  ["judgment_retrieval", "判決檢索"],
  ["reranker", "Reranker 排序"],
  ["context_builder", "Context 組裝"],
  ["llm_generation", "LLM 生成"],
  ["citation_audit", "引用驗證"],
  ["answer_routing", "回答模式路由"],
  ["refusal_policy", "拒答政策"],
  ["data_quality", "資料品質／版本"],
];

const CORRECTION_TYPE_OPTIONS = [
  ["unknown", "尚未分類"],
  ["answer_wrong", "答案內容錯誤"],
  ["missing_citation", "漏引用"],
  ["wrong_citation", "引用錯誤"],
  ["wrong_refusal", "過度／不當拒答"],
  ["retrieval_miss", "檢索未命中"],
  ["reranker_order", "Reranker 排序不當"],
  ["context_gap", "Context 組裝遺漏"],
  ["generation", "生成偏離證據"],
  ["data_quality", "資料品質／版本"],
  ["other", "其他"],
];

const CORRECTION_SCOPE_OPTIONS = [
  ["engine", "引擎通用修正"],
  ["case", "個案資料修正"],
  ["data", "資料品質修正"],
];

const DISPOSITION_OPTIONS = [
  ["pending", "待批注", "尚未決定處理方式"],
  ["record", "僅記錄", "已看過，暫不交給 OpenCode"],
  ["opencode", "交由 OpenCode", "需要修正 RAG 通用機制"],
  ["data", "資料問題", "資料缺漏／版本，走資料修正"],
  ["dismiss", "不處理", "關閉這筆回饋"],
];

const FILTER_DISPOSITION_OPTIONS = [
  ...DISPOSITION_OPTIONS,
  ["accepted", "已驗收", "已通過 OpenCode 工作驗收"],
];

const PROBLEM_TYPE_OPTIONS = [
  [
    "answer",
    "答案內容不對",
    {
      correction_type: "answer_wrong",
      root_cause_stage: "llm_generation",
      answer_verdict: "incorrect",
      correction_scope: "engine",
    },
  ],
  [
    "citation",
    "引用錯誤或漏引用",
    {
      correction_type: "wrong_citation",
      root_cause_stage: "citation_audit",
      answer_verdict: "partial",
      correction_scope: "engine",
    },
  ],
  [
    "retrieval",
    "找不到該找的資料",
    {
      correction_type: "retrieval_miss",
      root_cause_stage: "law_retrieval",
      answer_verdict: "incorrect",
      correction_scope: "engine",
    },
  ],
  [
    "refusal",
    "拒答判斷不對",
    {
      correction_type: "wrong_refusal",
      root_cause_stage: "refusal_policy",
      answer_verdict: "incorrect",
      correction_scope: "engine",
    },
  ],
  [
    "query",
    "問法理解錯誤",
    {
      correction_type: "other",
      root_cause_stage: "query_parse",
      answer_verdict: "incorrect",
      correction_scope: "engine",
    },
  ],
  [
    "data_quality",
    "資料本身有問題",
    {
      correction_type: "data_quality",
      root_cause_stage: "data_quality",
      answer_verdict: "incorrect",
      correction_scope: "data",
    },
  ],
];

function problemTypeFor(detail) {
  return String(detail?.problem_type || "");
}

function dispositionFor(detail) {
  return String(detail?.disposition || "pending");
}

function dispositionLabel(code) {
  if (code === "accepted") return "已驗收";
  return DISPOSITION_OPTIONS.find(([value]) => value === code)?.[1] || code;
}

function problemTypeLabel(code) {
  return (
    PROBLEM_TYPE_OPTIONS.find(([value]) => value === code)?.[1] || "尚未分類"
  );
}

function problemTypeConfig(type) {
  return (
    PROBLEM_TYPE_OPTIONS.find(([code]) => code === type)?.[2] || {
      correction_type: "unknown",
      root_cause_stage: "unknown",
      answer_verdict: "unknown",
      correction_scope: "engine",
    }
  );
}

const ANSWER_VERDICT_OPTIONS = [
  ["unknown", "尚未判定"],
  ["correct", "正確"],
  ["partial", "部分正確"],
  ["incorrect", "錯誤"],
];

const ANSWER_MODE_OPTIONS = [
  ["unknown", "尚未指定"],
  ["law_first", "法規優先"],
  ["list", "判決列表"],
  ["structured", "結構化回答"],
  ["semantic", "一般語意問答"],
  ["refusal", "應拒答"],
];

const EXPECTED_REFUSAL_OPTIONS = [
  ["unspecified", "未指定"],
  ["should_answer", "應該回答"],
  ["should_refuse", "應該拒答"],
];

const ISSUE_STATUS_LABELS = {
  open: "待處理",
  triaged: "已分類",
  planned: "已排入",
  resolved: "已解決",
  dismissed: "不處理",
};

const CITATION_VERDICT_OPTIONS = [
  ["", "未標註"],
  ["supports", "支持答案"],
  ["irrelevant", "與答案無關"],
  ["wrong", "內容或條號錯誤"],
  ["unsure", "不確定"],
];

function filterValue(filters, key) {
  return String(filters[key] || "");
}

function questionExcerpt(value, limit = 96) {
  const text = String(value || "").replace(/\s+/g, " ").trim();
  if (!text) return "（沒有可重現的問題）";
  return text.length > limit ? `${text.slice(0, limit)}…` : text;
}

function renderStats(stats) {
  const suggestedAnswer =
    (stats?.by_reason || []).find(
      (row) => row.code === "suggested_answer",
    )?.count || 0;
  return `<div class="metric-grid quality-coverage-grid rag-feedback-metrics">
    <div class="metric-card"><div class="metric-label">回饋總數</div><div class="metric-value">${formatNumber(stats?.total || 0)}</div><div class="metric-desc">含舊版滿意與新版意見</div></div>
    <div class="metric-card"><div class="metric-label">意見回饋</div><div class="metric-value">${formatNumber(stats?.unsatisfied || 0)}</div><div class="metric-desc">主要改善來源</div></div>
    <div class="metric-card"><div class="metric-label">含建議新答案</div><div class="metric-value">${formatNumber(suggestedAnswer)}</div><div class="metric-desc">可直接轉題庫 draft</div></div>
    <div class="metric-card"><div class="metric-label">待處理</div><div class="metric-value">${formatNumber(stats?.new || 0)}</div><div class="metric-desc">狀態為待處理</div></div>
    <div class="metric-card"><div class="metric-label">可行動</div><div class="metric-value">${formatNumber(stats?.actionable || 0)}</div><div class="metric-desc">已標記可轉 regression</div></div>
    <div class="metric-card"><div class="metric-label">問題群組</div><div class="metric-value">${formatNumber(stats?.open_issues || 0)}</div><div class="metric-desc">未結案 Issue</div></div>
  </div>
  ${renderAttribution(stats)}`;
}

function renderAttribution(stats) {
  const rows = Array.isArray(stats?.by_root_cause) ? stats.by_root_cause : [];
  if (!rows.length) return "";
  const max = Math.max(...rows.map((row) => Number(row.count) || 0), 1);
  return `<div class="rag-feedback-attribution-stats">
    <div class="report-section-title">錯誤階段分布</div>
    ${rows
      .map((row) => {
        const count = Number(row.count) || 0;
        const width = Math.max(2, (count / max) * 100);
        return `<div class="rag-feedback-attribution-row">
          <span>${escapeHtml(row.label || row.code)}</span>
          <span class="rag-feedback-attribution-track"><i style="width:${width}%"></i></span>
          <strong>${formatNumber(count)}</strong>
        </div>`;
      })
      .join("")}
  </div>`;
}

function optionLabel(options, code) {
  const found = options.find(([value]) => value === code);
  return found ? found[1] : code || "—";
}

function renderIssuePanel(issues, filters) {
  const rows = Array.isArray(issues) ? issues : [];
  const activeId = String(filters?.issue_id || "");
  return `<div class="rag-feedback-issues-head">
      <div>
        <div class="report-section-title">問題群組（Issue）</div>
        <p class="rag-feedback-issues-note">把相同 root cause 的回饋連到同一個群組；點選群組可篩選回饋。</p>
      </div>
      <span class="badge badge-neutral badge-mono">${formatNumber(rows.length)} 組</span>
    </div>
    ${rows.length
      ? `<div class="rag-feedback-issues">${rows
          .map(
            (issue) => `<button type="button" class="rag-feedback-issue${activeId === String(issue.id) ? " is-active" : ""}"
              data-feedback-issue-id="${issue.id}">
              <span class="rag-feedback-issue-main">
                <strong>${escapeHtml(issue.title)}</strong>
                <small>${escapeHtml(optionLabel(ROOT_CAUSE_OPTIONS, issue.root_cause_stage))} · ${escapeHtml(ISSUE_STATUS_LABELS[issue.status] || issue.status)}</small>
              </span>
              <span class="rag-feedback-issue-meta">
                <span class="badge badge-neutral">${formatNumber(issue.feedback_count || 0)} 筆</span>
                ${issue.linked_pr_url ? `<a href="${safeUrl(issue.linked_pr_url)}" target="_blank" rel="noopener noreferrer">PR</a>` : ""}
              </span>
            </button>`,
          )
          .join("")}</div>`
      : '<p class="cell-empty">尚未建立問題群組。</p>'}`;
}

function renderFilterForm(payload, filters) {
  const reasons = payload?.reason_options || [];
  const statuses = payload?.status_options || [];
  const severities = payload?.severity_options || [];
  return `<form class="rag-feedback-filter" data-feedback-filter>
    <input type="hidden" name="issue_id" value="${escapeHtml(filterValue(filters, "issue_id"))}" />
    <label>處理方式
      <select name="disposition" class="input">
        <option value="">全部</option>
        ${FILTER_DISPOSITION_OPTIONS.map(
          ([code, label]) =>
            `<option value="${code}" ${filters.disposition === code ? "selected" : ""}>${escapeHtml(label)}</option>`,
        ).join("")}
      </select>
    </label>
    <label class="rag-feedback-filter-wide">關鍵字
      <input class="input" type="search" name="keyword" maxlength="120" value="${escapeHtml(filterValue(filters, "keyword"))}" placeholder="問題、留言、request_id" />
    </label>
    <label class="rag-feedback-filter-check">
      <input type="checkbox" name="actionable" ${filters.actionable ? "checked" : ""} />
      <span>只看可行動</span>
    </label>
    <div class="rag-feedback-filter-actions">
      <button class="btn btn-secondary btn-sm" type="submit">套用篩選</button>
      <button class="btn btn-ghost btn-sm" type="button" data-feedback-action="reset">清除</button>
      <button class="btn btn-secondary btn-sm" type="button" data-feedback-action="export">${icon("download", 13)}<span>匯出代理 JSONL</span></button>
      <button class="btn btn-secondary btn-sm" type="button" data-feedback-action="evaluate">${icon("refresh", 13)}<span>批次重跑評估</span></button>
      <button class="btn btn-secondary btn-sm" type="button" data-feedback-action="experiment">${icon("sliders", 13)}<span>A/B 參數實驗</span></button>
      <button class="btn btn-secondary btn-sm" type="button" data-feedback-action="report">${icon("activity", 13)}<span>品質週報</span></button>
    </div>
    <details class="rag-feedback-filter-advanced">
      <summary>進階篩選：類型、狀態、原因、錯誤階段、嚴重度</summary>
      <div class="rag-feedback-filter-advanced-body">
        <label>類型
          <select name="sentiment" class="input">
            <option value="">全部</option>
            <option value="unsatisfied" ${filters.sentiment === "unsatisfied" ? "selected" : ""}>意見回饋</option>
            <option value="satisfied" ${filters.sentiment === "satisfied" ? "selected" : ""}>滿意（舊資料）</option>
          </select>
        </label>
        <label>狀態
          <select name="status" class="input">
            <option value="">全部</option>
            ${statuses.map((item) => `<option value="${escapeHtml(item.code)}" ${filters.status === item.code ? "selected" : ""}>${escapeHtml(item.label)}</option>`).join("")}
          </select>
        </label>
        <label>原因
          <select name="reason" class="input">
            <option value="">全部</option>
            ${reasons.map((item) => `<option value="${escapeHtml(item.code)}" ${filters.reason === item.code ? "selected" : ""}>${escapeHtml(item.label)}</option>`).join("")}
          </select>
        </label>
        <label>嚴重度
          <select name="severity" class="input">
            <option value="">全部</option>
            ${severities.map((item) => `<option value="${escapeHtml(item.code)}" ${filters.severity === item.code ? "selected" : ""}>${escapeHtml(item.label)}</option>`).join("")}
          </select>
        </label>
        <label>錯誤階段
          <select name="root_cause_stage" class="input">
            <option value="">全部</option>
            ${ROOT_CAUSE_OPTIONS.map(([code, label]) => `<option value="${code}" ${filters.root_cause_stage === code ? "selected" : ""}>${escapeHtml(label)}</option>`).join("")}
          </select>
        </label>
      </div>
    </details>
  </form>`;
}

function renderList(payload, selectedId) {
  const rows = payload?.items || [];
  if (!rows.length) {
    return emptyState({
      iconName: "message",
      title: "目前沒有符合條件的使用者回饋",
      text: "RAG 回答下方的「意見回饋」送出後，會在這裡出現可重現的快照。",
    });
  }
  return `<div class="table-wrap">
    <table class="data-table is-compact rag-feedback-table">
      <thead><tr>
        <th>時間</th><th>意見選項</th><th>問題摘要</th><th>問題類型</th>
        <th>處理方式</th><th>OpenCode</th><th>嚴重度</th>
      </tr></thead>
      <tbody>
        ${rows
          .map((row) => {
            const disposition = dispositionFor(row);
            const dispositionTone =
              disposition === "opencode"
                ? "warning"
                : disposition === "data"
                  ? "info"
                  : disposition === "dismiss"
                    ? "neutral"
                    : disposition === "record"
                      ? "success"
                      : "neutral";
            return `<tr data-feedback-id="${row.id}" class="${Number(selectedId) === Number(row.id) ? "is-selected" : ""}">
              <td class="mono">${escapeHtml(formatDateTime(row.created_at))}</td>
              <td>${(row.reasons || []).map((code) => `<span class="badge badge-neutral">${escapeHtml(reasonLabel(code))}</span>`).join(" ") || '<span class="cell-empty">—</span>'}</td>
              <td class="rag-feedback-question-cell">${escapeHtml(questionExcerpt(row.question))}</td>
              <td>${escapeHtml(problemTypeLabel(problemTypeFor(row)))}</td>
              <td>${statusBadge(dispositionTone, dispositionLabel(disposition))}</td>
              <td>${statusBadge(
                row.opencode_state === "accepted"
                  ? "success"
                  : row.opencode_state === "rejected"
                    ? "failed"
                    : ["delivered", "verifying"].includes(row.opencode_state)
                      ? "warning"
                      : "neutral",
                OPENCODE_STATE_LABELS[row.opencode_state] ||
                  row.opencode_state ||
                  "未標記",
              )}</td>
              <td>${escapeHtml(SEVERITY_LABELS[row.severity] || row.severity || "—")}</td>
            </tr>`;
          })
          .join("")}
      </tbody>
    </table>
  </div>
  <div class="rag-feedback-pager">
    <span>第 ${formatNumber(payload.page || 1)} / ${formatNumber(payload.pages || 1)} 頁，共 ${formatNumber(payload.total || 0)} 筆</span>
    <button class="btn btn-ghost btn-sm" type="button" data-feedback-action="prev" ${Number(payload.page || 1) <= 1 ? "disabled" : ""}>上一頁</button>
    <button class="btn btn-ghost btn-sm" type="button" data-feedback-action="next" ${Number(payload.page || 1) >= Number(payload.pages || 1) ? "disabled" : ""}>下一頁</button>
  </div>`;
}

function citationKey(item) {
  const jid = String(item?.jid || "").trim();
  if (jid) return `jid:${jid}`;
  return `law:${String(item?.law_name || "").trim()}:${String(
    item?.article_no || "",
  ).trim()}`;
}

function citationVerdictSelect(item, verdicts) {
  const key = citationKey(item);
  const current = String(verdicts?.[key] || "");
  return `<label class="rag-feedback-citation-verdict">來源判定
    <select class="input" data-citation-verdict data-citation-key="${escapeHtml(key)}">
      ${CITATION_VERDICT_OPTIONS.map(
        ([code, label]) =>
          `<option value="${escapeHtml(code)}" ${current === code ? "selected" : ""}>${escapeHtml(label)}</option>`,
      ).join("")}
    </select>
  </label>`;
}

function renderCitations(snapshot, detail) {
  const citations = Array.isArray(snapshot?.citations) && snapshot.citations.length
    ? snapshot.citations
    : Array.isArray(snapshot?.judgments)
      ? snapshot.judgments
      : [];
  const laws = Array.isArray(snapshot?.law_sources) ? snapshot.law_sources : [];
  const verdicts = detail?.citation_verdicts || {};
  return `<div class="rag-feedback-replay-grid">
    <section class="rag-feedback-replay-card">
      <div class="report-section-title">判決引用 ${citations.length} 筆</div>
      ${citations.length
        ? citations
            .map(
              (item) => `<article class="rag-feedback-citation">
                <div class="rag-feedback-citation-head">
                  <strong>${escapeHtml(item.title || item.jid || "判決")}</strong>
                  <span class="mono">${escapeHtml(item.jid || "")}</span>
                </div>
                <div class="rag-feedback-citation-meta">${escapeHtml([item.court, item.jdate].filter(Boolean).join(" · "))}</div>
                ${item.snippet ? `<p>${escapeHtml(item.snippet)}</p>` : ""}
                ${citationVerdictSelect(item, verdicts)}
              </article>`,
            )
            .join("")
        : '<p class="cell-empty">沒有判決引用。</p>'}
    </section>
    <section class="rag-feedback-replay-card">
      <div class="report-section-title">法規來源 ${laws.length} 筆</div>
      ${laws.length
        ? laws
            .map(
              (item) => `<article class="rag-feedback-citation">
                <div class="rag-feedback-citation-head">
                  <strong>${escapeHtml(item.law_name || "法規")}</strong>
                  <span>${escapeHtml(item.article_no || "")}</span>
                </div>
                ${item.snippet || item.text ? `<p>${escapeHtml(item.snippet || item.text)}</p>` : ""}
                ${citationVerdictSelect(item, verdicts)}
              </article>`,
            )
            .join("")
        : '<p class="cell-empty">沒有法規來源。</p>'}
    </section>
  </div>`;
}

function renderRerun(result) {
  if (!result) return "";
  const diff = result.diff || {};
  const flags = [
    ["答案變更", diff.answer_changed],
    ["來源模式變更", diff.answer_source_changed],
    ["狀態變更", diff.status_changed],
    ["檢索模式變更", diff.retrieval_mode_changed],
  ];
  const list = (title, values, tone) => `<div class="rag-feedback-rerun-list">
    <strong>${escapeHtml(title)}</strong>
    ${(values || []).length
      ? values.map((value) => `<span class="badge badge-${tone}">${escapeHtml(value)}</span>`).join(" ")
      : '<span class="cell-empty">無</span>'}
  </div>`;
  return `<section class="report-card rag-feedback-rerun" data-feedback-rerun>
    <div class="report-head">
      <div class="report-title-group">
        <div class="report-kicker">CURRENT PIPELINE RERUN</div>
        <div class="report-title">用目前系統重跑同一題</div>
        <div class="report-sub">此結果不會覆寫原始快照；用來比較修正前後。</div>
      </div>
      <div class="rag-feedback-detail-head-actions">
        ${flags
          .map(([label, changed]) =>
            statusBadge(changed ? "warning" : "success", `${label}：${changed ? "有" : "無"}`),
          )
          .join("")}
      </div>
    </div>
    <div class="report-section">
      <div class="rag-feedback-rerun-grid">
        <div>
          <div class="report-section-title">原始回答</div>
          <pre class="rag-feedback-replay-answer">${escapeHtml(result.previous?.answer || "")}</pre>
        </div>
        <div>
          <div class="report-section-title">目前系統回答</div>
          <pre class="rag-feedback-replay-answer">${escapeHtml(result.current?.answer || "")}</pre>
        </div>
      </div>
      <div class="rag-feedback-rerun-lists">
        ${list("新增判決引用", diff.citations_added, "ok")}
        ${list("移除判決引用", diff.citations_removed, "warn")}
        ${list("新增法規來源", diff.laws_added, "ok")}
        ${list("移除法規來源", diff.laws_removed, "warn")}
      </div>
      <div class="rag-feedback-detail-grid">
        <div><span class="muted">原始 answer_source</span><strong>${escapeHtml(result.previous?.answer_source || "—")}</strong></div>
        <div><span class="muted">目前 answer_source</span><strong>${escapeHtml(result.current?.answer_source || "—")}</strong></div>
        <div><span class="muted">原始檢索模式</span><strong>${escapeHtml(result.previous?.retrieval_mode || "—")}</strong></div>
        <div><span class="muted">目前檢索模式</span><strong>${escapeHtml(result.current?.retrieval_mode || "—")}</strong></div>
      </div>
    </div>
  </section>`;
}


function renderEvaluation(evaluation) {
  if (!evaluation) return "";
  const summary = evaluation.summary || {};
  const results = Array.isArray(evaluation.results)
    ? evaluation.results
    : [];
  const metric = (label, value, desc = "") =>
    `<div class="metric-card"><div class="metric-label">${escapeHtml(label)}</div><div class="metric-value">${formatNumber(value || 0)}</div>${desc ? `<div class="metric-desc">${escapeHtml(desc)}</div>` : ""}</div>`;
  return `<div class="report-card rag-feedback-evaluation" data-feedback-evaluation="${evaluation.id}">
    <div class="report-head">
      <div class="report-title-group">
        <div class="report-kicker">OFFLINE COUNTERFACTUAL EVALUATION</div>
        <div class="report-title">批次重跑評估 #${evaluation.id}</div>
        <div class="report-sub">共 ${formatNumber(evaluation.total || 0)} 筆 · ${escapeHtml(formatDuration(evaluation.duration_ms || 0))} · 以目前 pipeline 重跑，對照原始快照</div>
      </div>
      <div class="rag-feedback-detail-head-actions">
        ${statusBadge(summary.failed ? "warning" : "success", summary.failed ? `${formatNumber(summary.failed)} 筆失敗` : "全部完成")}
      </div>
    </div>
    <div class="report-section">
      <div class="metric-grid quality-coverage-grid rag-feedback-evaluation-metrics">
        ${metric("成功", summary.succeeded)}
        ${metric("失敗", summary.failed)}
        ${metric("答案變更", summary.answer_changed)}
        ${metric("來源模式變更", summary.answer_source_changed)}
        ${metric("判決引用新增", summary.citations_added_total)}
        ${metric("判決引用移除", summary.citations_removed_total)}
      </div>
      <div class="rag-feedback-evaluation-list">
        ${results
          .map(
            (result) => `<button type="button" class="rag-feedback-evaluation-row"
              data-feedback-evaluate-open="${result.feedback_id}">
              <span class="rag-feedback-evaluation-question">#${result.feedback_id} ${escapeHtml(questionExcerpt(result.question || "", 80))}</span>
              <span class="rag-feedback-evaluation-badges">
                ${statusBadge(result.status === "success" ? "success" : "danger", result.status === "success" ? "完成" : "失敗")}
                ${result.diff?.answer_changed ? statusBadge("warning", "答案變更") : ""}
                ${result.diff?.answer_source_changed ? statusBadge("warning", "來源變更") : ""}
                ${(result.diff?.citations_added || []).length ? statusBadge("info", `+${result.diff.citations_added.length} 引用`) : ""}
                ${(result.diff?.citations_removed || []).length ? statusBadge("info", `-${result.diff.citations_removed.length} 引用`) : ""}
              </span>
            </button>`,
          )
          .join("")}
      </div>
      <details class="rag-feedback-raw">
        <summary>完整評估 JSON</summary>
        <pre>${escapeHtml(JSON.stringify(evaluation, null, 2))}</pre>
      </details>
    </div>
  </div>`;
}


function renderExperiment(experiment) {
  if (!experiment) return "";
  const variants = Array.isArray(experiment.variants)
    ? experiment.variants
    : [];
  const results = Array.isArray(experiment.results)
    ? experiment.results
    : [];
  const summaryByVariant = experiment.summary || {};
  return `<div class="report-card rag-feedback-experiment" data-feedback-experiment="${experiment.id}">
    <div class="report-head">
      <div class="report-title-group">
        <div class="report-kicker">OFFLINE A/B PARAMETER EXPERIMENT</div>
        <div class="report-title">A/B 參數實驗 #${experiment.id}</div>
        <div class="report-sub">${formatNumber(experiment.feedback_ids?.length || 0)} 筆回饋 · ${formatNumber(variants.length)} 個變體 · ${escapeHtml(formatDuration(experiment.duration_ms || 0))}</div>
      </div>
      <div class="rag-feedback-detail-head-actions">
        ${statusBadge("info", "離線比較")}
      </div>
    </div>
    <div class="report-section">
      <div class="table-wrap">
        <table class="data-table is-compact rag-feedback-experiment-table">
          <thead><tr>
            <th>變體</th><th>參數</th><th>成功</th><th>答案變更</th>
            <th>來源變更</th><th>目前引用平均</th><th>平均耗時</th>
          </tr></thead>
          <tbody>
            ${variants
              .map((variant, index) => {
                const summary =
                  summaryByVariant[variant.name] ||
                  results[index]?.summary ||
                  {};
                const overrides = variant.overrides || {};
                const overrideText = Object.keys(overrides).length
                  ? Object.entries(overrides)
                      .map(([key, value]) => `${key}=${value}`)
                      .join(" · ")
                  : "目前設定";
                const succeeded = Number(summary.succeeded || 0);
                const avgCitations = succeeded
                  ? (Number(summary.current_citations_total || 0) / succeeded).toFixed(1)
                  : "—";
                return `<tr>
                  <td><strong>${escapeHtml(variant.name)}</strong></td>
                  <td class="mono">${escapeHtml(overrideText)}</td>
                  <td>${formatNumber(succeeded)} / ${formatNumber(Number(summary.failed || 0) + succeeded)}</td>
                  <td>${formatNumber(summary.answer_changed || 0)}</td>
                  <td>${formatNumber(summary.answer_source_changed || 0)}</td>
                  <td>${escapeHtml(avgCitations)}</td>
                  <td>${escapeHtml(formatDuration(summary.avg_duration_ms || 0))}</td>
                </tr>`;
              })
              .join("")}
          </tbody>
        </table>
      </div>
      <p class="rag-feedback-issues-note">這是離線差異比較，不是自動判定哪個變體正確；仍需人工 expected behavior 與 benchmark 驗收。</p>
      <details class="rag-feedback-raw">
        <summary>完整實驗 JSON</summary>
        <pre>${escapeHtml(JSON.stringify(experiment, null, 2))}</pre>
      </details>
    </div>
  </div>`;
}


function renderQualityReport(report) {
  if (!report) return "";
  const totals = report.totals || {};
  const alerts = Array.isArray(report.alerts) ? report.alerts : [];
  const roots = Array.isArray(report.by_root_cause)
    ? report.by_root_cause
    : [];
  const daily = Array.isArray(report.daily) ? report.daily : [];
  const alertTone = { info: "info", warning: "warn", danger: "danger" };
  return `<div class="report-card rag-feedback-report" data-feedback-report>
    <div class="report-head">
      <div class="report-title-group">
        <div class="report-kicker">QUALITY REPORT</div>
        <div class="report-title">品質週報（最近 ${formatNumber(report.period?.days || 7)} 天）</div>
        <div class="report-sub">${escapeHtml(formatDateTime(report.generated_at))} · ${escapeHtml(report.period?.start || "")} ～ ${escapeHtml(report.period?.end || "")}</div>
      </div>
      <div class="rag-feedback-detail-head-actions">
        <button class="btn btn-secondary btn-sm" type="button" data-feedback-action="download-report">${icon("download", 13)}<span>下載 Markdown</span></button>
      </div>
    </div>
    <div class="report-section">
      <div class="metric-grid quality-coverage-grid rag-feedback-report-metrics">
        <div class="metric-card"><div class="metric-label">回饋</div><div class="metric-value">${formatNumber(totals.feedback || 0)}</div><div class="metric-desc">意見 ${formatNumber(totals.unsatisfied || 0)}</div></div>
        <div class="metric-card"><div class="metric-label">意見率</div><div class="metric-value">${totals.unsatisfied_rate == null ? "—" : `${Number(totals.unsatisfied_rate).toFixed(1)}%`}</div><div class="metric-desc">前期 ${totals.previous_unsatisfied_rate == null ? "—" : `${Number(totals.previous_unsatisfied_rate).toFixed(1)}%`}</div></div>
        <div class="metric-card"><div class="metric-label">可行動</div><div class="metric-value">${formatNumber(totals.actionable || 0)}</div><div class="metric-desc">待處理 ${formatNumber(totals.untriaged_actionable || 0)}</div></div>
        <div class="metric-card"><div class="metric-label">Issue</div><div class="metric-value">${formatNumber(totals.open_issues || 0)}</div><div class="metric-desc">未結案</div></div>
        <div class="metric-card"><div class="metric-label">待審抽樣</div><div class="metric-value">${formatNumber(totals.unreviewed_reviews || 0)}</div><div class="metric-desc">主動學習佇列</div></div>
        <div class="metric-card"><div class="metric-label">評估／實驗</div><div class="metric-value">${formatNumber(totals.evaluations || 0)} / ${formatNumber(totals.experiments || 0)}</div><div class="metric-desc">本期報告</div></div>
      </div>
      <div class="rag-feedback-report-alerts">
        ${alerts.length
          ? alerts
              .map(
                (alert) => `<div class="rag-feedback-report-alert is-${alertTone[alert.level] || "info"}">
                  ${statusBadge(alert.level === "danger" ? "danger" : alert.level === "warning" ? "warning" : "info", alert.level)}
                  <span>${escapeHtml(alert.message)}</span>
                </div>`,
              )
              .join("")
          : '<p class="cell-empty">沒有警示。</p>'}
      </div>
      <div class="rag-feedback-report-grid">
        <div>
          <div class="report-section-title">錯誤階段</div>
          ${roots.length
            ? roots
                .map(
                  (row) => `<div class="rag-feedback-attribution-row">
                    <span>${escapeHtml(row.label || row.code)}</span>
                    <span class="rag-feedback-attribution-track"><i style="width:${Math.max(2, (Number(row.count) || 0) / Math.max(...roots.map((item) => Number(item.count) || 0), 1) * 100)}%"></i></span>
                    <strong>${formatNumber(row.count)}</strong>
                  </div>`,
                )
                .join("")
            : '<p class="cell-empty">尚未標註。</p>'}
        </div>
        <div>
          <div class="report-section-title">每日趨勢</div>
          ${daily.length
            ? daily
                .map(
                  (row) => `<div class="rag-feedback-daily-row">
                    <span>${escapeHtml(row.date)}</span>
                    <span class="rag-feedback-attribution-track"><i style="width:${Math.max(2, (Number(row.unsatisfied) || 0) / Math.max(Number(row.total) || 1, 1) * 100)}%"></i></span>
                    <strong>${formatNumber(row.unsatisfied)} / ${formatNumber(row.total)}</strong>
                  </div>`,
                )
                .join("")
            : '<p class="cell-empty">沒有資料。</p>'}
        </div>
      </div>
      <details class="rag-feedback-raw">
        <summary>Markdown 報告</summary>
        <pre>${escapeHtml(report.markdown || "")}</pre>
      </details>
    </div>
  </div>`;
}


function renderIssueDetail(detail) {
  if (!detail?.issue) return "";
  const issue = detail.issue;
  const feedback = Array.isArray(detail.feedback) ? detail.feedback : [];
  const daily = Array.isArray(detail.daily) ? detail.daily : [];
  const reasons = Array.isArray(detail.by_reason) ? detail.by_reason : [];
  const maxDaily = Math.max(
    ...daily.map((row) => Number(row.total) || 0),
    1,
  );
  return `<div class="report-card rag-feedback-issue-detail" data-issue-detail="${issue.id}">
    <div class="report-head">
      <div class="report-title-group">
        <div class="report-kicker">ISSUE DETAIL · #${issue.id}</div>
        <div class="report-title">${escapeHtml(issue.title)}</div>
        <div class="report-sub">${escapeHtml(optionLabel(ROOT_CAUSE_OPTIONS, issue.root_cause_stage))} · ${escapeHtml(ISSUE_STATUS_LABELS[issue.status] || issue.status)} · ${formatNumber(issue.feedback_count || 0)} 筆回饋</div>
      </div>
      <div class="rag-feedback-detail-head-actions">
        ${statusBadge(issue.status === "resolved" ? "success" : issue.status === "dismissed" ? "neutral" : "warning", ISSUE_STATUS_LABELS[issue.status] || issue.status)}
        <button class="judgment-dialog-close" type="button" data-issue-action="close" aria-label="關閉 Issue 詳情">${icon("x", 14)}</button>
      </div>
    </div>
    <div class="report-section">
      <div class="metric-grid quality-coverage-grid rag-feedback-issue-metrics">
        <div class="metric-card"><div class="metric-label">關聯回饋</div><div class="metric-value">${formatNumber(feedback.length)}</div></div>
        <div class="metric-card"><div class="metric-label">意見</div><div class="metric-value">${formatNumber(feedback.filter((row) => row.sentiment === "unsatisfied").length)}</div></div>
        <div class="metric-card"><div class="metric-label">待處理</div><div class="metric-value">${formatNumber(feedback.filter((row) => row.status === "new").length)}</div></div>
        <div class="metric-card"><div class="metric-label">已解決</div><div class="metric-value">${formatNumber(feedback.filter((row) => row.status === "resolved").length)}</div></div>
      </div>
      <div class="rag-feedback-report-grid">
        <div>
          <div class="report-section-title">每日趨勢</div>
          ${daily.length
            ? daily
                .map(
                  (row) => `<div class="rag-feedback-daily-row">
                    <span>${escapeHtml(row.date)}</span>
                    <span class="rag-feedback-attribution-track"><i style="width:${Math.max(2, (Number(row.total) || 0) / maxDaily * 100)}%"></i></span>
                    <strong>${formatNumber(row.total)}</strong>
                  </div>`,
                )
                .join("")
            : '<p class="cell-empty">沒有趨勢資料。</p>'}
        </div>
        <div>
          <div class="report-section-title">原因分布</div>
          ${reasons.length
            ? reasons
                .map(
                  (row) => `<div class="rag-feedback-attribution-row">
                    <span>${escapeHtml(row.label || row.code)}</span>
                    <span class="rag-feedback-attribution-track"><i style="width:${Math.max(2, (Number(row.count) || 0) / Math.max(...reasons.map((item) => Number(item.count) || 0), 1) * 100)}%"></i></span>
                    <strong>${formatNumber(row.count)}</strong>
                  </div>`,
                )
                .join("")
            : '<p class="cell-empty">沒有原因資料。</p>'}
        </div>
      </div>
      <form class="rag-feedback-issue-form" data-issue-form data-issue-id="${issue.id}">
        <label>狀態
          <select class="input" name="status">
            ${Object.entries(ISSUE_STATUS_LABELS).map(([code, label]) => `<option value="${code}" ${issue.status === code ? "selected" : ""}>${escapeHtml(label)}</option>`).join("")}
          </select>
        </label>
        <label>嚴重度
          <select class="input" name="severity">
            ${["low", "medium", "high"].map((code) => `<option value="${code}" ${issue.severity === code ? "selected" : ""}>${escapeHtml(SEVERITY_LABELS[code] || code)}</option>`).join("")}
          </select>
        </label>
        <label class="rag-feedback-issue-form-wide">Linked PR
          <input class="input" type="url" name="linked_pr_url" maxlength="1000" value="${escapeHtml(issue.linked_pr_url || "")}" placeholder="https://github.com/..." />
        </label>
        <div class="rag-feedback-issue-form-actions">
          <span class="rag-feedback-issue-batch-hint">批次套用到 ${formatNumber(feedback.length)} 筆關聯回饋</span>
          <button class="btn btn-secondary btn-sm" type="button" data-issue-batch="plan">${icon("clock", 13)}<span>標記已排入</span></button>
          <button class="btn btn-secondary btn-sm" type="button" data-issue-batch="resolve">${icon("check", 13)}<span>全部解決</span></button>
          <button class="btn btn-secondary btn-sm" type="button" data-issue-batch="dismiss">${icon("x", 13)}<span>全部忽略</span></button>
          <button class="btn btn-primary btn-sm" type="submit">${icon("check", 13)}<span>儲存 Issue</span></button>
        </div>
      </form>
      <div class="rag-feedback-issue-feedback-list">
        ${feedback.length
          ? feedback
              .map(
                (row) => `<button type="button" class="rag-feedback-issue-feedback-row" data-issue-feedback-open="${row.id}">
                  <span class="rag-feedback-issue-feedback-main">
                    <strong>${escapeHtml(questionExcerpt(row.question, 100))}</strong>
                    <small>#${row.id} · ${escapeHtml(formatDateTime(row.created_at))} · ${escapeHtml((row.reasons || []).join(", ") || "未分類")}</small>
                  </span>
                  ${statusBadge(STATUS_TONES[row.status] || "neutral", STATUS_LABELS[row.status] || row.status)}
                </button>`,
              )
              .join("")
          : '<p class="cell-empty">這個群組還沒有回饋。</p>'}
      </div>
    </div>
  </div>`;
}


function renderConversationTimeline(conversation) {
  if (!Array.isArray(conversation) || !conversation.length) return "";
  return `<div class="report-section rag-feedback-conversation">
    <div class="report-section-title">整段對話時間線 · ${formatNumber(conversation.length)} 輪</div>
    <div class="rag-feedback-conversation-list">
      ${conversation
        .map(
          (turn) => `<div class="rag-feedback-conversation-turn ${turn.feedback_id ? "has-feedback" : ""}">
            <div class="rag-feedback-conversation-meta">
              <span class="badge badge-neutral">第 ${formatNumber(Number(turn.turn_index || 0) + 1)} 輪</span>
              ${turn.feedback_id ? statusBadge(turn.feedback_scope === "conversation" ? "warning" : "info", `回饋 #${turn.feedback_id}${turn.feedback_scope === "conversation" ? " · 整段對話" : ""}`) : ""}
              <span class="muted">${escapeHtml(formatDateTime(turn.created_at))}</span>
            </div>
            <div class="rag-feedback-conversation-question">${escapeHtml(turn.question || "")}</div>
            <div class="rag-feedback-conversation-answer">${escapeHtml(turn.answer_preview || "（沒有回答文字）")}</div>
          </div>`,
        )
        .join("")}
    </div>
  </div>`;
}

function renderTriageForm(detail, issues = []) {
  const disposition = dispositionFor(detail);
  const problemType = problemTypeFor(detail);
  const locked = ["batched", "delivered", "verifying", "accepted"].includes(
    String(detail.opencode_state || ""),
  );
  const batchRef = detail.opencode_batch_code
    ? `批次 ${detail.opencode_batch_code}`
    : detail.opencode_batch_id
      ? `批次 #${detail.opencode_batch_id}`
      : "批次";
  const expectedMode =
    detail.expected_answer_mode &&
    detail.expected_answer_mode !== "unknown"
      ? detail.expected_answer_mode
      : "unknown";
  const expectedRefusal = detail.expected_refusal || "unspecified";
  return `<div class="report-section rag-feedback-triage-section">
    <div class="rag-feedback-triage-head">
      <div>
        <div class="report-section-title">管理者批注</div>
        <p class="rag-feedback-triage-note">先判斷處理方式與問題類型，再寫下「應該怎麼改」與驗收標準；根因交由 OpenCode 診斷，不需要管理者預判。</p>
      </div>
      <span class="badge badge-neutral">${escapeHtml(
        OPENCODE_STATE_LABELS[detail.opencode_state] ||
          detail.opencode_state ||
          "未標記",
      )}</span>
    </div>
    ${
      locked
        ? `<div class="rag-feedback-triage-locked">此回饋已凍結於 ${escapeHtml(
            batchRef,
          )}（${escapeHtml(
            OPENCODE_STATE_LABELS[detail.opencode_state] ||
              detail.opencode_state,
          )}），批注規格不可再修改。請至「Opencode工作驗收」退回後再修改。</div>`
        : ""
    }
    <form class="rag-feedback-triage rag-feedback-triage-simple" data-feedback-triage>
      <fieldset class="rag-feedback-choice-group rag-feedback-triage-wide">
        <legend>處理方式</legend>
        <div class="rag-feedback-choice-options">
          ${DISPOSITION_OPTIONS.map(
            ([code, label, hint]) =>
              `<label class="rag-feedback-choice-pill" title="${escapeHtml(hint)}">
                <input type="radio" name="disposition" value="${code}" ${disposition === code ? "checked" : ""} />
                <span>${escapeHtml(label)}</span>
              </label>`,
          ).join("")}
        </div>
      </fieldset>
      <fieldset class="rag-feedback-choice-group rag-feedback-triage-wide">
        <legend>問題類型</legend>
        <div class="rag-feedback-choice-options">
          ${PROBLEM_TYPE_OPTIONS.map(
            ([code, label, config]) =>
              `<label class="rag-feedback-choice-pill" title="${escapeHtml(
                `root cause 預設：${config.root_cause_stage}`,
              )}">
                <input type="radio" name="problem_type" value="${code}" ${problemType === code ? "checked" : ""} />
                <span>${escapeHtml(label)}</span>
              </label>`,
          ).join("")}
        </div>
      </fieldset>
      <div class="rag-feedback-triage-row rag-feedback-triage-wide">
        <fieldset class="rag-feedback-choice-group">
          <legend>嚴重度</legend>
          <div class="rag-feedback-choice-options">
            ${["low", "medium", "high"]
              .map(
                (severity) =>
                  `<label class="rag-feedback-choice-pill">
                    <input type="radio" name="severity" value="${severity}" ${(detail.severity || "medium") === severity ? "checked" : ""} />
                    <span>${escapeHtml(SEVERITY_LABELS[severity] || severity)}</span>
                  </label>`,
              )
              .join("")}
          </div>
        </fieldset>
      </div>
      <label class="rag-feedback-triage-wide">應該怎麼改（expected_behavior）
        <textarea class="input" name="expected_behavior" rows="3" maxlength="4000"
          placeholder="請描述：①應引用什麼 ②不應出現什麼 ③回答應包含的重點">${escapeHtml(detail.expected_behavior || "")}</textarea>
      </label>
      <label class="rag-feedback-triage-wide" data-opencode-criteria ${disposition === "opencode" ? "" : "hidden"}>驗收標準（每行一條；選「交由 OpenCode」時至少一條）
        <textarea class="input" name="acceptance_criteria" rows="3" maxlength="4000"
          placeholder="例：必須引用金融消費者保護法第 13 條&#10;必須區分申訴與評議程序">${escapeHtml((detail.acceptance_criteria || []).join("\n"))}</textarea>
      </label>
      <details class="rag-feedback-triage-advanced">
        <summary>進階設定：來源、回答模式、日期、問題群組、根因</summary>
        <div class="rag-feedback-triage-advanced-body">
          <label>回饋範圍
            <select class="input" name="feedback_scope">
              <option value="turn" ${(detail.feedback_scope || "turn") === "turn" ? "selected" : ""}>這一輪回答</option>
              <option value="conversation" ${detail.feedback_scope === "conversation" ? "selected" : ""}>整段對話</option>
            </select>
          </label>
          <label>預期回答模式
            <select class="input" name="expected_answer_mode">
              ${ANSWER_MODE_OPTIONS.map(
                ([code, label]) =>
                  `<option value="${code}" ${expectedMode === code ? "selected" : ""}>${escapeHtml(label)}</option>`,
              ).join("")}
            </select>
          </label>
          <label>預期拒答
            <select class="input" name="expected_refusal">
              ${EXPECTED_REFUSAL_OPTIONS.map(
                ([code, label]) =>
                  `<option value="${code}" ${expectedRefusal === code ? "selected" : ""}>${escapeHtml(label)}</option>`,
              ).join("")}
            </select>
          </label>
          <label>預期日期起
            <input class="input" type="date" name="expected_date_from" value="${escapeHtml(detail.expected_date_from || "")}" />
          </label>
          <label>預期日期迄
            <input class="input" type="date" name="expected_date_to" value="${escapeHtml(detail.expected_date_to || "")}" />
          </label>
          <label>必要來源（每行一筆）
            <textarea class="input" name="required_sources" rows="2" maxlength="4000"
              placeholder="例：金融消費者保護法 第 13 條（現行版本）">${escapeHtml((detail.required_sources || []).join("\n"))}</textarea>
          </label>
          <label>禁止來源（每行一筆）
            <textarea class="input" name="forbidden_sources" rows="2" maxlength="4000"
              placeholder="例：舊版條文、無關判決">${escapeHtml((detail.forbidden_sources || []).join("\n"))}</textarea>
          </label>
          <label>根因假設（選填）
            <textarea class="input" name="root_cause_hypothesis" rows="2" maxlength="4000"
              placeholder="例：法規版本 filter 未套用。">${escapeHtml(detail.root_cause_hypothesis || "")}</textarea>
          </label>
          <label>人工確認的正確答案（僅驗收參考，不會進 OpenCode handoff）
            <textarea class="input" name="correct_answer" rows="3" maxlength="4000"
              placeholder="例：金融消費者保護法第 13 條：……">${escapeHtml(detail.correct_answer || "")}</textarea>
          </label>
          <label>問題群組
            <select class="input" name="issue_id">
              <option value="">未分類</option>
              ${issues
                .map(
                  (issue) =>
                    `<option value="${issue.id}" ${Number(detail.issue_id) === Number(issue.id) ? "selected" : ""}>#${issue.id} ${escapeHtml(issue.title)}（${formatNumber(issue.feedback_count || 0)} 筆）</option>`,
                )
                .join("")}
            </select>
          </label>
          <label>建立新群組
            <input class="input" type="text" name="new_issue_title" maxlength="300" placeholder="例：近二年日期 filter 未套用" />
          </label>
          <button class="btn btn-secondary btn-sm" type="button" data-feedback-action="create-issue" data-feedback-id="${detail.id}">
            ${icon("plus", 13)}<span>建立並連結</span>
          </button>
        </div>
      </details>
      <label class="rag-feedback-triage-wide">審查備註（僅管理者可見）
        <textarea class="input" name="review_comment" rows="2" maxlength="4000"
          placeholder="例：已確認是引用條號錯誤；完成後回填 PR。">${escapeHtml(detail.review_comment || "")}</textarea>
      </label>
      <div class="rag-feedback-triage-actions">
        <button class="btn btn-primary btn-sm" type="submit" ${locked ? "disabled" : ""}>${icon("check", 13)}<span>儲存批注</span></button>
        <button class="btn btn-secondary btn-sm" type="button"
          data-feedback-action="rerun" data-feedback-id="${detail.id}">
          ${icon("refresh", 13)}<span>用目前系統重跑</span>
        </button>
        <button class="btn btn-secondary btn-sm" type="button"
          data-feedback-action="promote" data-feedback-id="${detail.id}"
          ${detail.linked_question_id || !detail.actionable || !String(detail.expected_behavior || "").trim() ? "disabled" : ""}
          title="${detail.linked_question_id ? "已建立題庫 draft" : "需先標記可行動並填寫 expected_behavior"}">
          ${icon("plus", 13)}<span>${detail.linked_question_id ? `已建立題庫 draft #${detail.linked_question_id}` : "建立題庫 draft"}</span>
        </button>
      </div>
    </form>
  </div>`;
}

function renderDetail(detail, issues = []) {
  const snapshot = detail?.snapshot || {};
  const flow = snapshot.pipeline_flow;
  const waterfall = flow
    ? renderRagPipelineWaterfall(flow, {
        serverDurationMs: Number(snapshot.duration_ms) || 0,
        embedded: true,
      })
    : "";
  const events = Array.isArray(detail?.events) ? detail.events : [];
  const conversationTimeline = renderConversationTimeline(detail?.conversation);
  const feedbackBlock = `<div class="report-section rag-feedback-priority">
      <div class="rag-feedback-priority-head">
        <span class="report-section-title">意見回饋 · 最優先檢視</span>
        ${statusBadge(detail.sentiment === "satisfied" ? "success" : "warning", SENTIMENT_LABELS[detail.sentiment] || "意見")}
      </div>
      <div class="rag-feedback-user-reasons">
        <span class="badge badge-neutral">${detail.feedback_scope === "conversation" ? "整段對話" : "這一輪回答"}</span>
        ${(detail.reasons || []).map((code) => `<span class="badge badge-warn">${escapeHtml(reasonLabel(code))}</span>`).join(" ") || '<span class="cell-empty">沒有選意見選項</span>'}
      </div>
      ${detail.comment ? `<blockquote class="rag-feedback-comment-view">${escapeHtml(detail.comment)}</blockquote>` : '<p class="cell-empty">沒有意見內容。</p>'}
      ${detail.user_answer ? `<div class="rag-feedback-user-answer">
        <div class="rag-feedback-user-answer-label">建議的新答案（使用者意見，未經驗證；僅作題庫草稿）</div>
        <pre>${escapeHtml(detail.user_answer)}</pre>
      </div>` : ""}
    </div>`;
  return `<section class="report-card rag-feedback-detail" data-feedback-detail="${detail.id}">
    ${feedbackBlock}
    <div class="report-head">
      <div class="report-title-group">
        <div class="report-kicker">FEEDBACK REPLAY · #${detail.id}</div>
        <div class="report-title">${escapeHtml(questionExcerpt(detail.question, 140))}</div>
        <div class="report-sub">送出時間 ${escapeHtml(formatDateTime(detail.created_at))} · revision ${formatNumber(detail.revision)} · request_id <span class="mono">${escapeHtml(detail.request_id)}</span></div>
      </div>
      <div class="rag-feedback-detail-head-actions">
        ${statusBadge(detail.sentiment === "satisfied" ? "success" : "warning", SENTIMENT_LABELS[detail.sentiment] || "意見")}
        ${statusBadge("neutral", dispositionLabel(dispositionFor(detail)))}
        ${
          detail.opencode_state && detail.opencode_state !== "none"
            ? statusBadge(
                detail.opencode_state === "accepted"
                  ? "success"
                  : detail.opencode_state === "rejected"
                    ? "failed"
                    : "warning",
                OPENCODE_STATE_LABELS[detail.opencode_state] ||
                  detail.opencode_state,
              )
            : ""
        }
        ${detail.issue ? statusBadge("info", `Issue #${detail.issue.id}`) : ""}
        ${detail.linked_question_id ? statusBadge("info", `題庫 #${detail.linked_question_id}`) : ""}
      </div>
    </div>
    ${renderTriageForm(detail, issues)}
    <div class="report-section">
      <div class="rag-feedback-detail-grid">
        <div><span class="muted">answer_source</span><strong>${escapeHtml(detail.answer_source || "—")}</strong></div>
        <div><span class="muted">LLM</span><strong>${escapeHtml(detail.llm_model || "—")}</strong></div>
        <div><span class="muted">Embedding</span><strong>${escapeHtml(detail.embedding_model || "—")}</strong></div>
        <div><span class="muted">Reranker</span><strong>${escapeHtml(detail.reranker_model || "—")}</strong></div>
        <div><span class="muted">耗時</span><strong>${escapeHtml(formatDuration(detail.duration_ms || 0))}</strong></div>
        <div><span class="muted">可編輯至</span><strong>${escapeHtml(formatDateTime(detail.editable_until))}</strong></div>
        <div><span class="muted">題庫 draft</span><strong>${detail.linked_question_id ? `#${detail.linked_question_id} · pending_review` : "尚未建立"}</strong></div>
      </div>
    </div>
    <div class="report-section">
      <div class="report-section-title">重現使用者看到的問題與回答</div>
      <div class="rag-feedback-replay">
        <div class="rag-feedback-replay-question">${escapeHtml(snapshot.question || detail.question || "")}</div>
        <pre class="rag-feedback-replay-answer">${escapeHtml(snapshot.answer || "（沒有回答文字）")}</pre>
        ${snapshot.notice ? `<div class="answer-notice">${escapeHtml(snapshot.notice)}</div>` : ""}
      </div>
      ${renderCitations(snapshot, detail)}
    </div>
    ${
      conversationTimeline
        ? `<details class="rag-feedback-raw rag-feedback-conversation-collapse">
            <summary>對話時間線</summary>
            ${conversationTimeline}
          </details>`
        : ""
    }
    ${
      waterfall
        ? `<details class="rag-feedback-raw rag-feedback-pipeline-collapse">
            <summary>Pipeline 快照</summary>
            <div class="rag-process-body">${waterfall}</div>
          </details>`
        : ""
    }
    <div class="report-section">
      <details class="rag-feedback-raw">
        <summary>Retrieval、決策與系統版本</summary>
        <pre>${escapeHtml(JSON.stringify({ retrieval: snapshot.retrieval, system_version: detail.system_version, decisions: flow?.decisions || [] }, null, 2))}</pre>
      </details>
      <details class="rag-feedback-raw">
        <summary>回饋事件 ${events.length} 筆</summary>
        <pre>${escapeHtml(JSON.stringify(events, null, 2))}</pre>
      </details>
    </div>
  </section>`;
}

export function createFeedbackController(container, { onStats } = {}) {
  let payload = null;
  let filters = { sentiment: "unsatisfied" };
  let page = 1;
  let selectedId = null;
  let detail = null;
  let rerun = null;
  let issues = [];
  let evaluation = null;
  let experiment = null;
  let qualityReport = null;
  let issueDetail = null;
  let disposed = false;

  const notifyStats = (stats) => {
    if (typeof onStats === "function") onStats(stats);
  };

  const renderShell = () => {
    container.innerHTML = `<div class="report-card rag-feedback-workspace">
      <div class="report-head">
        <div class="report-title-group">
          <div class="report-kicker">USER FEEDBACK</div>
          <div class="report-title">使用者回饋</div>
          <div class="report-sub">顯示使用者送出的意見選項、內容與 server-side snapshot；原始意見僅供管理者檢視，代理匯出不含留言。</div>
        </div>
        <button class="btn btn-secondary btn-sm" type="button" data-feedback-action="refresh">${icon("refresh", 13)}<span>重新整理</span></button>
      </div>
      <div class="report-section" data-feedback-stats></div>
      <div class="report-section" data-feedback-issues></div>
      <div data-feedback-issue-detail-slot></div>
      <div class="report-section" data-feedback-filter-slot></div>
      <div class="report-section" data-feedback-list></div>
      <div data-feedback-evaluation-slot></div>
      <div data-feedback-experiment-slot></div>
      <div data-feedback-report-slot></div>
      <div data-feedback-detail-slot></div>
    </div>`;
  };

  const render = () => {
    if (!payload || disposed) return;
    const statsBox = container.querySelector("[data-feedback-stats]");
    const issueBox = container.querySelector("[data-feedback-issues]");
    const issueDetailBox = container.querySelector(
      "[data-feedback-issue-detail-slot]",
    );
    const filterBox = container.querySelector("[data-feedback-filter-slot]");
    const listBox = container.querySelector("[data-feedback-list]");
    const evaluationBox = container.querySelector(
      "[data-feedback-evaluation-slot]",
    );
    const experimentBox = container.querySelector(
      "[data-feedback-experiment-slot]",
    );
    const reportBox = container.querySelector(
      "[data-feedback-report-slot]",
    );
    const detailBox = container.querySelector("[data-feedback-detail-slot]");
    if (statsBox) statsBox.innerHTML = renderStats(payload.stats || {});
    if (issueBox) issueBox.innerHTML = renderIssuePanel(issues, filters);
    if (issueDetailBox) {
      issueDetailBox.innerHTML = renderIssueDetail(issueDetail);
    }
    if (filterBox) filterBox.innerHTML = renderFilterForm(payload, filters);
    if (listBox) listBox.innerHTML = renderList(payload, selectedId);
    if (evaluationBox) {
      evaluationBox.innerHTML = renderEvaluation(evaluation);
    }
    if (experimentBox) {
      experimentBox.innerHTML = renderExperiment(experiment);
    }
    if (reportBox) {
      reportBox.innerHTML = renderQualityReport(qualityReport);
    }
    if (detailBox) {
      detailBox.innerHTML = detail
        ? `${renderDetail(detail, issues)}${renderRerun(rerun)}`
        : "";
    }
    notifyStats(payload.stats || {});
  };

  const loadIssues = async () => {
    try {
      const data = await api.ragFeedbackIssues({ limit: 100 });
      issues = Array.isArray(data?.issues) ? data.issues : [];
    } catch (error) {
      issues = [];
    }
    if (!disposed) render();
  };

  const load = async () => {
    setBusy(container.querySelector('[data-feedback-action="refresh"]'), true, "讀取中…");
    try {
      payload = await api.ragFeedbackList({
        ...filters,
        page,
        page_size: 25,
      });
      render();
    } catch (error) {
      const listBox = container.querySelector("[data-feedback-list]");
      if (listBox) {
        listBox.innerHTML = notice({
          tone: "danger",
          title: "無法讀取使用者回饋",
          text: escapeHtml(error.message || "請稍後再試。"),
        });
      }
      toast("使用者回饋讀取失敗。", "danger");
    } finally {
      setBusy(container.querySelector('[data-feedback-action="refresh"]'), false);
    }
  };

  const loadDetail = async (id) => {
    selectedId = Number(id);
    rerun = null;
    render();
    try {
      detail = await api.ragFeedbackDetail(selectedId);
      if (!disposed) render();
    } catch (error) {
      toast(error.message || "無法讀取回饋明細。", "danger");
    }
  };

  const collectFilters = (form) => {
    const data = new FormData(form);
    filters = {
      sentiment: String(data.get("sentiment") || ""),
      status: String(data.get("status") || ""),
      reason: String(data.get("reason") || ""),
      severity: String(data.get("severity") || ""),
      issue_id: String(data.get("issue_id") || ""),
      root_cause_stage: String(data.get("root_cause_stage") || ""),
      keyword: String(data.get("keyword") || "").trim(),
      actionable: data.get("actionable") ? "1" : "",
      disposition: String(data.get("disposition") || ""),
    };
    evaluation = null;
    experiment = null;
    issueDetail = null;
    page = 1;
  };

  container.addEventListener("change", (event) => {
    const disposition = event.target.closest?.(
      '[data-feedback-triage] input[name="disposition"]',
    );
    if (!disposition) return;
    const triage = disposition.closest("[data-feedback-triage]");
    const criteria = triage?.querySelector("[data-opencode-criteria]");
    if (criteria) criteria.hidden = disposition.value !== "opencode";
  });

  container.addEventListener("submit", async (event) => {
    const filterForm = event.target.closest("[data-feedback-filter]");
    if (filterForm) {
      event.preventDefault();
      collectFilters(filterForm);
      selectedId = null;
      detail = null;
      rerun = null;
      await load();
      return;
    }
    const issueForm = event.target.closest("[data-issue-form]");
    if (issueForm) {
      event.preventDefault();
      const issueId = issueForm.dataset.issueId;
      const data = new FormData(issueForm);
      const button = issueForm.querySelector('button[type="submit"]');
      setBusy(button, true, "儲存中…");
      try {
        await api.ragFeedbackIssueUpdate(issueId, {
          status: String(data.get("status") || ""),
          severity: String(data.get("severity") || ""),
          linked_pr_url: String(data.get("linked_pr_url") || ""),
          expected_version: Number(issueDetail?.issue?.version || 0) || null,
        });
        issueDetail = await api.ragFeedbackIssueDetail(issueId);
        await loadIssues();
        render();
        toast("已更新問題群組。", "ok", 4200);
      } catch (error) {
        if (error.status === 409) {
          try {
            const latest = await api.ragFeedbackIssueDetail(issueId);
            if (issueDetail?.issue) {
              issueDetail.issue.version = latest?.issue?.version;
            }
            toast(
              "問題群組已被其他人更新，已載入最新版本號；請確認目前內容後再儲存。",
              "warn",
              7600,
            );
          } catch (refreshError) {
            toast(error.message || "問題群組更新失敗。", "danger");
          }
        } else {
          toast(error.message || "問題群組更新失敗。", "danger");
        }
      } finally {
        setBusy(button, false);
      }
      return;
    }
    const triageForm = event.target.closest("[data-feedback-triage]");
    if (triageForm) {
      event.preventDefault();
      if (!detail) return;
      const data = new FormData(triageForm);
      const citationVerdicts = {};
      container
        .querySelectorAll("[data-citation-verdict]")
        .forEach((select) => {
          const verdict = String(select.value || "").trim();
          const key = String(select.dataset.citationKey || "").trim();
          if (verdict && key) citationVerdicts[key] = verdict;
        });
      const textLines = (name) =>
        String(data.get(name) || "")
          .split("\n")
          .map((value) => value.trim())
          .filter(Boolean)
          .slice(0, 20);
      const disposition = String(data.get("disposition") || "pending");
      const problemType = String(data.get("problem_type") || "");
      if (
        !["pending", "dismiss"].includes(disposition) &&
        !problemType
      ) {
        toast("請先選擇問題類型，不要直接沿用系統猜測。", "warn", 5200);
        triageForm
          .querySelector('input[name="problem_type"]')
          ?.focus();
        return;
      }
      if (problemType === "data_quality" && disposition === "opencode") {
        toast(
          "資料本身有問題請選「資料問題」，不要交給 OpenCode 批次。",
          "warn",
          5200,
        );
        return;
      }
      const expectedBehavior = String(
        data.get("expected_behavior") || "",
      ).trim();
      const acceptanceCriteria = textLines("acceptance_criteria");
      const requiredSources = textLines("required_sources");
      const hasWrongCitation = Object.values(citationVerdicts).includes(
        "wrong",
      );
      if (
        problemType === "citation" &&
        !hasWrongCitation &&
        !requiredSources.length
      ) {
        toast(
          "引用問題請先在上方標註來源判定，或填寫必要來源。",
          "warn",
          5200,
        );
        const citationSelect = container.querySelector(
          "[data-citation-verdict]",
        );
        if (citationSelect) citationSelect.focus();
        else
          triageForm
            .querySelector('textarea[name="required_sources"]')
            ?.focus();
        return;
      }
      if (disposition === "opencode" && !expectedBehavior) {
        toast("選「交由 OpenCode」時，請填寫「應該怎麼改」。", "warn", 5200);
        triageForm
          .querySelector('textarea[name="expected_behavior"]')
          ?.focus();
        return;
      }
      if (disposition === "opencode" && !acceptanceCriteria.length) {
        toast("選「交由 OpenCode」時，請至少填一條驗收標準。", "warn", 5200);
        triageForm
          .querySelector('textarea[name="acceptance_criteria"]')
          ?.focus();
        return;
      }
      const config = problemTypeConfig(problemType);
      const isData =
        disposition === "data" || problemType === "data_quality";
      const isOpenCode = disposition === "opencode" && !isData;
      const status = isOpenCode
        ? "planned"
        : disposition === "dismiss"
          ? "dismissed"
          : disposition === "pending"
            ? "new"
            : "triaged";
      const hasProblemType = Boolean(problemType);
      const correctionType = !hasProblemType
        ? detail.correction_type || "unknown"
        : isData
          ? "data_quality"
          : problemType === "citation"
            ? hasWrongCitation
              ? "wrong_citation"
              : "missing_citation"
            : config.correction_type;
      const correctionScope = !hasProblemType
        ? detail.correction_scope || "engine"
        : isData
          ? "data"
          : config.correction_scope;
      citationVerdicts.missing = requiredSources.length > 0;
      const button = triageForm.querySelector('button[type="submit"]');
      setBusy(button, true, "儲存中…");
      try {
        detail = await api.ragFeedbackUpdate(detail.id, {
          status,
          severity: String(data.get("severity") || "medium"),
          actionable:
            isOpenCode ||
            (disposition === "record" && Boolean(expectedBehavior)),
          expected_behavior: expectedBehavior,
          correction_type: correctionType,
          correction_scope: correctionScope,
          scope_confidence: detail.scope_confidence ?? null,
          required_sources: requiredSources,
          forbidden_sources: textLines("forbidden_sources"),
          acceptance_criteria: acceptanceCriteria,
          root_cause_hypothesis: String(
            data.get("root_cause_hypothesis") || "",
          ),
          correct_answer: String(data.get("correct_answer") || ""),
          opencode_requested: isOpenCode,
          root_cause_stage: hasProblemType
            ? config.root_cause_stage
            : detail.root_cause_stage || "unknown",
          answer_verdict: hasProblemType
            ? config.answer_verdict
            : detail.answer_verdict || "unknown",
          expected_answer_mode: String(
            data.get("expected_answer_mode") || "unknown",
          ),
          expected_refusal: String(
            data.get("expected_refusal") || "unspecified",
          ),
          expected_date_from: String(data.get("expected_date_from") || ""),
          expected_date_to: String(data.get("expected_date_to") || ""),
          citation_verdicts: citationVerdicts,
          feedback_scope:
            String(data.get("feedback_scope") || "turn") === "conversation"
              ? "conversation"
              : "turn",
          issue_id: String(data.get("issue_id") || ""),
          review_comment: String(data.get("review_comment") || ""),
        });
        render();
        toast("已儲存回饋 triage。", "ok");
        payload = await api.ragFeedbackList({
          ...filters,
          page,
          page_size: 25,
        });
        render();
      } catch (error) {
        toast(error.message || "triage 儲存失敗。", "danger");
      } finally {
        setBusy(button, false);
      }
    }
  });

  container.addEventListener("click", async (event) => {
    const actionButton = event.target.closest("[data-feedback-action]");
    if (actionButton) {
      const action = actionButton.dataset.feedbackAction;
      if (action === "refresh") {
        await load();
        return;
      }
      if (action === "reset") {
        filters = { sentiment: "unsatisfied" };
        page = 1;
        selectedId = null;
        detail = null;
        await load();
        return;
      }
      if (action === "prev") {
        if (page <= 1) return;
        page -= 1;
        await load();
        return;
      }
      if (action === "next") {
        if (page >= Number(payload?.pages || 1)) return;
        page += 1;
        await load();
        return;
      }
      if (action === "report") {
        setBusy(actionButton, true, "產生中…");
        try {
          qualityReport = await api.ragQualityReport(7);
          render();
          toast("已產生最近 7 天品質週報。", "ok", 5200);
        } catch (error) {
          toast(error.message || "品質週報產生失敗。", "danger");
        } finally {
          setBusy(actionButton, false);
        }
        return;
      }
      if (action === "download-report") {
        if (!qualityReport?.markdown) return;
        downloadText(
          `rag-quality-report-${new Date().toISOString().slice(0, 10)}.md`,
          qualityReport.markdown,
          "text/markdown;charset=utf-8",
        );
        return;
      }
      if (action === "experiment") {
        setBusy(actionButton, true, "實驗中…");
        try {
          experiment = await api.ragFeedbackExperiment({
            filters,
            limit: 5,
            variants: EXPERIMENT_PRESETS,
          });
          render();
          toast(
            `已完成 ${formatNumber(experiment.feedback_ids?.length || 0)} 筆 A/B 參數實驗。`,
            "ok",
            6200,
          );
        } catch (error) {
          toast(error.message || "A/B 實驗失敗。", "danger");
        } finally {
          setBusy(actionButton, false);
        }
        return;
      }
      if (action === "evaluate") {
        setBusy(actionButton, true, "評估中…");
        try {
          evaluation = await api.ragFeedbackEvaluate({
            filters,
            limit: 10,
          });
          render();
          toast(
            `已完成 ${formatNumber(evaluation.total || 0)} 筆批次重跑評估。`,
            "ok",
            6200,
          );
        } catch (error) {
          toast(error.message || "批次評估失敗。", "danger");
        } finally {
          setBusy(actionButton, false);
        }
        return;
      }
      if (action === "export") {
        setBusy(actionButton, true, "匯出中…");
        try {
          const text = await api.ragFeedbackExport(filters);
          downloadText(
            `rag-feedback-agent-${new Date().toISOString().slice(0, 10)}.jsonl`,
            text,
            "application/x-ndjson;charset=utf-8",
          );
          toast("已匯出代理用 JSONL；不含原始留言。", "ok");
        } catch (error) {
          toast(error.message || "匯出失敗。", "danger");
        } finally {
          setBusy(actionButton, false);
        }
        return;
      }
      if (action === "create-issue") {
        const feedbackId = actionButton.dataset.feedbackId;
        const form = actionButton.closest("[data-feedback-triage]");
        const title = String(form?.elements.new_issue_title?.value || "").trim();
        if (title.length < 4) {
          toast("問題群組標題至少需要 4 個字。", "warn");
          form?.elements.new_issue_title?.focus();
          return;
        }
        const rootCause =
          String(form?.elements.root_cause_stage?.value || "unknown");
        const severity =
          form?.querySelector('input[name="severity"]:checked')?.value ||
          "medium";
        setBusy(actionButton, true, "建立中…");
        try {
          const issue = await api.ragFeedbackIssueCreate({
            title,
            root_cause_stage: rootCause,
            severity,
            description: "",
          });
          detail = await api.ragFeedbackUpdate(feedbackId, {
            issue_id: issue.id,
          });
          await loadIssues();
          render();
          toast(`已建立問題群組 #${issue.id} 並連結。`, "ok", 6200);
        } catch (error) {
          toast(error.message || "建立問題群組失敗。", "danger");
        } finally {
          setBusy(actionButton, false);
        }
        return;
      }
      if (action === "rerun") {
        const feedbackId = actionButton.dataset.feedbackId;
        setBusy(actionButton, true, "重跑中…");
        try {
          rerun = await api.ragFeedbackRerun(feedbackId);
          render();
          toast("已完成目前系統重跑，請查看 diff。", "ok", 5200);
        } catch (error) {
          toast(error.message || "重跑失敗。", "danger");
        } finally {
          setBusy(actionButton, false);
        }
        return;
      }
      if (action === "promote") {
        const feedbackId = actionButton.dataset.feedbackId;
        setBusy(actionButton, true, "建立中…");
        try {
          const result = await api.ragFeedbackPromote(feedbackId);
          detail = result.feedback;
          await loadIssues();
          render();
          toast(
            result.reused
              ? `已連結既有題庫 draft #${result.item.id}。`
              : `已建立題庫 draft #${result.item.id}（pending_review）。`,
            "ok",
            6200,
          );
          payload = await api.ragFeedbackList({
            ...filters,
            page,
            page_size: 25,
          });
          render();
        } catch (error) {
          toast(error.message || "建立題庫 draft 失敗。", "danger");
        } finally {
          setBusy(actionButton, false);
        }
        return;
      }
    }
    const issueBatch = event.target.closest("[data-issue-batch]");
    if (issueBatch) {
      const issueId = issueDetail?.issue?.id;
      if (!issueId) return;
      const action = String(issueBatch.dataset.issueBatch || "");
      const actionLabel =
        action === "plan" ? "標記為已排入" : action === "resolve" ? "全部解決" : "全部忽略";
      if (
        (action === "resolve" || action === "dismiss") &&
        !window.confirm(`確定要將此問題群組的全部回饋${actionLabel}嗎？`)
      ) {
        return;
      }
      const form = issueBatch.closest("[data-issue-form]");
      const linkedPr = String(form?.elements?.linked_pr_url?.value || "").trim();
      setBusy(issueBatch, true, "套用中…");
      try {
        const result = await api.ragFeedbackIssueBatch(issueId, {
          action,
          linked_pr_url: linkedPr || null,
          expected_version: Number(issueDetail?.issue?.version || 0) || null,
        });
        issueDetail = await api.ragFeedbackIssueDetail(issueId);
        await Promise.all([loadIssues(), load()]);
        toast(
          `已將 ${formatNumber(result.updated)} 筆回饋${actionLabel}。`,
          "ok",
          4600,
        );
      } catch (error) {
        toast(error.message || "批次操作失敗。", "danger");
        if (error.status === 409) {
          try {
            const latest = await api.ragFeedbackIssueDetail(issueId);
            if (issueDetail?.issue) {
              issueDetail.issue.version = latest?.issue?.version;
            }
            toast(
              "問題群組已被其他人更新，已載入最新版本號；目前表單內容保留，請確認後再試。",
              "warn",
              7600,
            );
          } catch (refreshError) {
            /* keep the original conflict message */
          }
        }
      } finally {
        setBusy(issueBatch, false);
      }
      return;
    }
    const issueAction = event.target.closest("[data-issue-action]");
    if (issueAction?.dataset.issueAction === "close") {
      issueDetail = null;
      render();
      return;
    }
    const issueFeedback = event.target.closest("[data-issue-feedback-open]");
    if (issueFeedback) {
      await loadDetail(issueFeedback.dataset.issueFeedbackOpen);
      return;
    }
    const evaluationRow = event.target.closest(
      "[data-feedback-evaluate-open]",
    );
    if (evaluationRow) {
      await loadDetail(evaluationRow.dataset.feedbackEvaluateOpen);
      return;
    }
    const issueButton = event.target.closest("[data-feedback-issue-id]");
    if (issueButton) {
      if (event.target.closest("a")) return;
      const issueId = String(issueButton.dataset.feedbackIssueId || "");
      filters.issue_id =
        String(filters.issue_id || "") === issueId ? "" : issueId;
      page = 1;
      selectedId = null;
      detail = null;
      rerun = null;
      evaluation = null;
      experiment = null;
      issueDetail = null;
      if (filters.issue_id) {
        try {
          issueDetail = await api.ragFeedbackIssueDetail(filters.issue_id);
        } catch (error) {
          toast(error.message || "無法讀取問題群組詳情。", "danger");
        }
      }
      await load();
      return;
    }
    const row = event.target.closest("tr[data-feedback-id]");
    if (!row) return;
    await loadDetail(row.dataset.feedbackId);
  });

  renderShell();
  return {
    show() {
      if (disposed) return;
      render();
      void loadIssues();
      return load();
    },
    refresh() {
      void loadIssues();
      return load();
    },
    dispose() {
      disposed = true;
    },
  };
}
