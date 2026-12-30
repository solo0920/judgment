import { api } from "../api.js";
import {
  TOOLTIP_DELAY_MS,
  escapeHtml,
  formatDateTime,
  formatNumber,
  icon,
  notice,
  setBusy,
  toast,
} from "../utils.js";

export const OPENCODE_STATE_LABELS = {
  none: "未標記",
  requested: "待交付",
  batched: "已建立批次",
  delivered: "已交付",
  verifying: "待驗收",
  accepted: "驗收通過",
  rejected: "驗收退回",
};

const BATCH_STATE_LABELS = {
  draft: "草稿",
  delivered: "已交付",
  in_progress: "處理中",
  verifying: "待驗收",
  accepted: "驗收通過",
  partially_accepted: "部分通過",
  rejected: "已退回",
  cancelled: "已取消",
};

const CORRECTION_TYPE_LABELS = {
  unknown: "尚未分類",
  answer_wrong: "答案內容錯誤",
  missing_citation: "漏引用",
  wrong_citation: "引用錯誤",
  wrong_refusal: "過度／不當拒答",
  retrieval_miss: "檢索未命中",
  reranker_order: "Reranker 排序不當",
  context_gap: "Context 組裝遺漏",
  generation: "生成偏離證據",
  data_quality: "資料品質／版本",
  other: "其他",
};

const CORRECTION_SCOPE_LABELS = {
  engine: "引擎通用修正",
  case: "個案資料修正",
  data: "資料品質修正",
};

function stateBadge(state) {
  const tone =
    state === "accepted"
      ? "badge-ok"
      : state === "rejected"
        ? "badge-danger"
        : state === "verifying" || state === "delivered"
          ? "badge-warn"
          : "badge-neutral";
  return `<span class="badge ${tone}">${escapeHtml(
    OPENCODE_STATE_LABELS[state] || state || "—",
  )}</span>`;
}

function batchBadge(state) {
  const tone =
    state === "accepted"
      ? "badge-ok"
      : state === "rejected"
        ? "badge-danger"
        : state === "partially_accepted"
          ? "badge-warn"
          : state === "verifying"
            ? "badge-warn"
            : "badge-neutral";
  return `<span class="badge ${tone}">${escapeHtml(
    BATCH_STATE_LABELS[state] || state || "—",
  )}</span>`;
}

function shortQuestion(value, limit = 110) {
  const text = String(value || "").trim();
  if (!text) return "（沒有問題文字）";
  return text.length > limit ? `${text.slice(0, limit - 1)}…` : text;
}

function tooltipSection(title, body) {
  if (!body) return "";
  return `<section class="opencode-tip-section">
    <strong>${escapeHtml(title)}</strong>
    <div>${body}</div>
  </section>`;
}

function feedbackTooltip(item) {
  const reasons = (item.reasons || [])
    .map((code) => `<span class="badge badge-neutral">${escapeHtml(code)}</span>`)
    .join(" ");
  const required = (item.required_sources || []).length
    ? `<ul>${item.required_sources.map((value) => `<li>${escapeHtml(value)}</li>`).join("")}</ul>`
    : "";
  const forbidden = (item.forbidden_sources || []).length
    ? `<ul>${item.forbidden_sources.map((value) => `<li>${escapeHtml(value)}</li>`).join("")}</ul>`
    : "";
  const criteria = (item.acceptance_criteria || []).length
    ? `<ul>${item.acceptance_criteria.map((value) => `<li>${escapeHtml(value)}</li>`).join("")}</ul>`
    : "";
  return `<div class="opencode-tip-head">
      <strong>${escapeHtml(shortQuestion(item.question, 160))}</strong>
      <span>${escapeHtml(formatDateTime(item.created_at))} · #${item.id}</span>
    </div>
    <div class="opencode-tip-badges">
      ${stateBadge(item.opencode_state)}
      <span class="badge badge-warn">${escapeHtml(item.severity || "—")}</span>
      ${reasons}
    </div>
    ${tooltipSection("原始回答", `<pre>${escapeHtml(item.answer || "（沒有回答文字）")}</pre>`)}
    ${tooltipSection("意見內容", escapeHtml(item.comment || "—"))}
    ${tooltipSection(
      "修正規格",
      `<div>${escapeHtml(CORRECTION_TYPE_LABELS[item.correction_type] || item.correction_type || "尚未分類")} · ${escapeHtml(CORRECTION_SCOPE_LABELS[item.correction_scope] || item.correction_scope || "—")}</div>
       <p>${escapeHtml(item.expected_behavior || "尚未填寫 expected_behavior")}</p>
       ${required ? `<div><em>必要來源</em>${required}</div>` : ""}
       ${forbidden ? `<div><em>禁止來源</em>${forbidden}</div>` : ""}
       ${criteria ? `<div><em>驗收標準</em>${criteria}</div>` : ""}
       ${item.root_cause_hypothesis ? `<p><em>根因假設</em>：${escapeHtml(item.root_cause_hypothesis)}</p>` : ""}
       ${item.correct_answer ? `<p><em>正確答案（僅驗收參考）</em>：${escapeHtml(item.correct_answer)}</p>` : ""}`,
    )}
    ${tooltipSection(
      "判定",
      `<div>root cause：${escapeHtml(item.root_cause_stage || "—")}</div>
       <div>answer verdict：${escapeHtml(item.answer_verdict || "—")}</div>
       <div>預期模式：${escapeHtml(item.expected_answer_mode || "—")} · 拒答：${escapeHtml(item.expected_refusal || "—")}</div>`,
    )}
    ${
      item.blockers?.length
        ? tooltipSection(
            "尚未符合交付條件",
            `<ul>${item.blockers.map((value) => `<li>${escapeHtml(value)}</li>`).join("")}</ul>`,
          )
        : ""
    }`;
}

function installTooltip(root) {
  let tip = null;
  let timer = 0;
  let target = null;
  let dataset = new Map();

  const ensure = () => {
    if (tip?.isConnected) return tip;
    tip = document.createElement("div");
    tip.className = "opencode-tip";
    tip.setAttribute("role", "tooltip");
    tip.hidden = true;
    document.body.appendChild(tip);
    return tip;
  };

  const hide = () => {
    if (timer) {
      window.clearTimeout(timer);
      timer = 0;
    }
    target = null;
    if (tip && !tip.hidden) tip.hidden = true;
  };

  const position = (element) => {
    if (!tip || tip.hidden) return;
    const rect = element.getBoundingClientRect();
    const tipRect = tip.getBoundingClientRect();
    const gap = 9;
    const padding = 8;
    let left = rect.left + rect.width - tipRect.width;
    left = Math.max(
      padding,
      Math.min(left, window.innerWidth - tipRect.width - padding),
    );
    let top = rect.bottom + gap;
    if (top + tipRect.height > window.innerHeight - padding) {
      top = rect.top - tipRect.height - gap;
    }
    top = Math.max(
      padding,
      Math.min(top, window.innerHeight - tipRect.height - padding),
    );
    tip.style.left = `${Math.round(left)}px`;
    tip.style.top = `${Math.round(top)}px`;
  };

  const show = (element) => {
    timer = 0;
    const item = dataset.get(element.dataset.opencodeId);
    if (!item || !element.isConnected) return;
    const box = ensure();
    box.innerHTML = feedbackTooltip(item);
    box.hidden = false;
    position(element);
  };

  const onOver = (event) => {
    const element = event.target.closest?.("[data-opencode-id]");
    if (!element) {
      if (target && !target.contains(event.target)) hide();
      return;
    }
    if (element === target) return;
    hide();
    target = element;
    timer = window.setTimeout(() => show(element), TOOLTIP_DELAY_MS);
  };

  const onOut = (event) => {
    if (!target) return;
    const next = event.relatedTarget;
    if (next instanceof Node && target.contains(next)) return;
    hide();
  };

  root.addEventListener("pointerover", onOver);
  root.addEventListener("pointerout", onOut);
  root.addEventListener("focusin", (event) => {
    const element = event.target.closest?.("[data-opencode-id]");
    if (element) show(element);
  });
  root.addEventListener("focusout", hide);
  window.addEventListener("scroll", hide, { capture: true, passive: true });
  window.addEventListener("resize", hide);

  return {
    setItems(items) {
      dataset = new Map(items.map((item) => [String(item.id), item]));
    },
    hide,
    destroy() {
      hide();
      if (tip?.isConnected) tip.remove();
      tip = null;
      dataset = new Map();
    },
  };
}

async function downloadHandoff(batchId, batchCode) {
  const blob = await api.ragOpencodeHandoffDownload(batchId);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${batchCode || `opencode-batch-${batchId}`}.zip`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function createOpencodeQueueController(
  container,
  { onStats = null, onOpenAcceptance = null } = {},
) {
  let queue = null;
  let batches = null;
  let selected = new Set();
  let disposed = false;
  let tooltip = null;
  let loading = false;

  const render = () => {
    if (disposed) return;
    const items = Array.isArray(queue?.items) ? queue.items : [];
    const ready = items.filter((item) => item.ready);
    const batchRows = Array.isArray(batches?.batches) ? batches.batches : [];
    if (tooltip) tooltip.setItems(items);
    container.innerHTML = `<div class="report-card opencode-workspace">
      <div class="report-head">
        <div class="report-title-group">
          <div class="report-kicker">OPENCODE HANDOFF</div>
          <div class="report-title">Opencode 批次更新</div>
          <div class="report-sub">將人工批注轉成可驗證的工程需求；交付檔不含原始留言與 correct_answer，OpenCode 必須先診斷根因，再修正通用機制。P0 建議先選 3–5 題、涵蓋不同 root cause。</div>
        </div>
        <button class="btn btn-secondary btn-sm" type="button" data-opencode-action="refresh">${icon("refresh", 13)}<span>重新整理</span></button>
      </div>
      <div class="opencode-summary-strip">
        <span class="badge badge-neutral">待交付 ${formatNumber(items.length)} 筆</span>
        <span class="badge badge-ok">可交付 ${formatNumber(ready.length)} 筆</span>
        <span class="badge badge-warn">選取 ${formatNumber(selected.size)} 筆</span>
      </div>
      <div class="opencode-toolbar">
        <label class="opencode-select-all">
          <input type="checkbox" data-opencode-select-all ${ready.length && selected.size === ready.length ? "checked" : ""} />
          <span>全選可交付</span>
        </label>
        <button class="btn btn-primary btn-sm" type="button" data-opencode-action="create-batch" ${selected.size ? "" : "disabled"}>
          ${icon("send", 13)}<span>批次交付 OpenCode 處理${selected.size ? `（${selected.size}）` : ""}</span>
        </button>
      </div>
      ${
        items.length
          ? `<div class="opencode-queue-list">${items
              .map((item) => {
                const checked = selected.has(item.id);
                return `<div class="opencode-queue-item${item.ready ? "" : " is-blocked"}${checked ? " is-selected" : ""}" data-opencode-id="${item.id}" tabindex="0">
                  <label class="opencode-queue-check" title="${item.ready ? "選取" : "尚未符合交付條件"}">
                    <input type="checkbox" data-opencode-select="${item.id}" ${checked ? "checked" : ""} ${item.ready ? "" : "disabled"} />
                  </label>
                  <span class="opencode-queue-time">${escapeHtml(formatDateTime(item.created_at))}</span>
                  <span class="opencode-queue-question">${escapeHtml(shortQuestion(item.question))}</span>
                  <span class="opencode-queue-meta">
                    ${stateBadge(item.opencode_state)}
                    <span class="badge badge-warn">${escapeHtml(item.severity || "—")}</span>
                    ${(item.reasons || []).slice(0, 2).map((reason) => `<span class="badge badge-neutral">${escapeHtml(reason)}</span>`).join("")}
                    ${item.ready ? "" : `<span class="badge badge-danger">${escapeHtml(item.blockers?.[0] || "未就緒")}</span>`}
                  </span>
                </div>`;
              })
              .join("")}</div>`
          : `<div class="opencode-empty">目前沒有被標記「交由 OpenCode 處理」的回饋。</div>`
      }
      <div class="opencode-batches-block">
        <div class="report-section-title">最近批次</div>
        ${
          batchRows.length
            ? `<div class="opencode-batch-list">${batchRows
                .map(
                  (batch) => `<div class="opencode-batch-row">
                    <span class="opencode-batch-code mono">${escapeHtml(batch.batch_code)}</span>
                    ${batchBadge(batch.status)}
                    <span>${formatNumber(batch.item_count)} 題</span>
                    <span class="muted">${escapeHtml(formatDateTime(batch.created_at))}</span>
                    <span class="opencode-batch-actions">
                      ${
                        batch.status === "draft"
                          ? `<button class="btn btn-primary btn-sm" type="button" data-opencode-action="deliver" data-batch-id="${batch.id}" data-batch-code="${escapeHtml(batch.batch_code)}">${icon("send", 13)}<span>交付</span></button>`
                          : `<button class="btn btn-secondary btn-sm" type="button" data-opencode-action="download" data-batch-id="${batch.id}" data-batch-code="${escapeHtml(batch.batch_code)}">${icon("download", 13)}<span>下載 ZIP</span></button>`
                      }
                      <button class="btn btn-secondary btn-sm" type="button" data-opencode-action="acceptance" data-batch-id="${batch.id}">驗收</button>
                    </span>
                  </div>`,
                )
                .join("")}</div>`
            : `<div class="opencode-empty">尚未建立批次。</div>`
        }
      </div>
    </div>`;
  };

  const load = async () => {
    if (loading || disposed) return;
    loading = true;
    try {
      const [queueData, batchData] = await Promise.all([
        api.ragOpencodeQueue({ limit: 100 }),
        api.ragOpencodeBatches({ limit: 10 }),
      ]);
      if (disposed) return;
      queue = queueData;
      batches = batchData;
      const readyIds = new Set(
        (queueData.items || [])
          .filter((item) => item.ready)
          .map((item) => item.id),
      );
      selected = new Set([...selected].filter((id) => readyIds.has(id)));
      render();
      onStats?.();
    } catch (error) {
      if (disposed) return;
      container.innerHTML = `<div class="report-card">${notice({
        tone: "danger",
        title: "無法讀取 OpenCode 待交付清單",
        text: escapeHtml(error.message || "請稍後再試。"),
      })}</div>`;
    } finally {
      loading = false;
    }
  };

  const createBatch = async () => {
    if (!selected.size) return;
    const ids = [...selected];
    if (
      !window.confirm(
        `確定將 ${ids.length} 筆回饋建立 OpenCode 批次並輸出 handoff？`,
      )
    ) {
      return;
    }
    const button = container.querySelector(
      '[data-opencode-action="create-batch"]',
    );
    setBusy(button, true, "建立中…");
    try {
      const created = await api.ragOpencodeBatchCreate({
        feedback_ids: ids,
        title: "",
        summary: "",
      });
      const delivered = await api.ragOpencodeBatchDeliver(created.id);
      await downloadHandoff(created.id, created.batch_code);
      selected = new Set();
      toast(
        `已交付批次 ${created.batch_code}，handoff ZIP 已下載。`,
        "ok",
        6000,
      );
      await load();
      onOpenAcceptance?.(delivered.id);
    } catch (error) {
      toast(error.message || "建立 OpenCode 批次失敗。", "danger");
    } finally {
      if (!disposed) setBusy(button, false);
    }
  };

  container.addEventListener("click", (event) => {
    const actionButton = event.target.closest("[data-opencode-action]");
    if (actionButton) {
      const action = actionButton.dataset.opencodeAction;
      if (action === "refresh") void load();
      if (action === "create-batch") void createBatch();
      if (action === "download") {
        void downloadHandoff(
          Number(actionButton.dataset.batchId),
          actionButton.dataset.batchCode,
        ).catch((error) =>
          toast(error.message || "下載 handoff 失敗。", "danger"),
        );
      }
      if (action === "deliver") {
        void (async () => {
          const batchId = Number(actionButton.dataset.batchId);
          setBusy(actionButton, true, "交付中…");
          try {
            const delivered = await api.ragOpencodeBatchDeliver(batchId);
            await downloadHandoff(batchId, delivered.batch_code);
            toast(`已交付批次 ${delivered.batch_code}。`, "ok", 5000);
            await load();
          } catch (error) {
            toast(error.message || "交付批次失敗。", "danger");
          } finally {
            if (!disposed) setBusy(actionButton, false);
          }
        })();
      }
      if (action === "acceptance") {
        onOpenAcceptance?.(Number(actionButton.dataset.batchId));
      }
      return;
    }
    const checkbox = event.target.closest("[data-opencode-select]");
    if (checkbox) {
      const id = Number(checkbox.dataset.opencodeSelect);
      if (checkbox.checked) selected.add(id);
      else selected.delete(id);
      const row = checkbox.closest(".opencode-queue-item");
      row?.classList.toggle("is-selected", checkbox.checked);
      const button = container.querySelector(
        '[data-opencode-action="create-batch"]',
      );
      if (button) {
        button.disabled = selected.size === 0;
        button.querySelector("span").textContent = `批次交付 OpenCode 處理${
          selected.size ? `（${selected.size}）` : ""
        }`;
      }
      return;
    }
    if (event.target.closest("[data-opencode-select-all]")) {
      const items = Array.isArray(queue?.items) ? queue.items : [];
      const readyIds = items.filter((item) => item.ready).map((item) => item.id);
      const allSelected =
        readyIds.length > 0 && readyIds.every((id) => selected.has(id));
      selected = allSelected ? new Set() : new Set(readyIds);
      render();
      return;
    }
    const row = event.target.closest(".opencode-queue-item");
    if (row && !event.target.closest("input, button, label")) {
      const id = Number(row.dataset.opencodeId);
      const item = (queue?.items || []).find((entry) => entry.id === id);
      if (!item?.ready) return;
      if (selected.has(id)) selected.delete(id);
      else selected.add(id);
      render();
    }
  });

  const show = () => {
    tooltip = tooltip || installTooltip(container);
    if (queue) render();
    void load();
  };

  return {
    show,
    refresh: load,
    dispose() {
      disposed = true;
      tooltip?.destroy();
      tooltip = null;
    },
  };
}

export function createOpencodeAcceptanceController(
  container,
  { onStats = null, initialBatchId = null } = {},
) {
  let batches = null;
  let current = null;
  let disposed = false;
  let busy = false;
  let targetBatchId = initialBatchId;

  const reviewComment = () =>
    String(
      container.querySelector("[data-opencode-review-comment]")?.value || "",
    ).trim();

  const renderList = () => {
    const rows = Array.isArray(batches?.batches) ? batches.batches : [];
    container.innerHTML = `<div class="report-card opencode-workspace">
      <div class="report-head">
        <div class="report-title-group">
          <div class="report-kicker">OPENCODE ACCEPTANCE</div>
          <div class="report-title">Opencode 工作驗收</div>
          <div class="report-sub">P0 提供原題重跑與人工驗收；L2 同類題與 L3 Regression Benchmark 會在 P1 接上。</div>
        </div>
        <button class="btn btn-secondary btn-sm" type="button" data-opencode-action="refresh-acceptance">${icon("refresh", 13)}<span>重新整理</span></button>
      </div>
      ${
        rows.length
          ? `<div class="opencode-batch-list">${rows
              .map(
                (batch) => `<button class="opencode-batch-card" type="button" data-opencode-batch-open="${batch.id}">
                  <span class="opencode-batch-card-head">
                    <strong class="mono">${escapeHtml(batch.batch_code)}</strong>
                    ${batchBadge(batch.status)}
                  </span>
                  <span class="opencode-batch-card-meta">
                    <span>${formatNumber(batch.item_count)} 題</span>
                    <span>交付 ${escapeHtml(formatDateTime(batch.delivered_at || batch.created_at))}</span>
                    <span>通過 ${formatNumber(batch.accepted_count)} · 退回 ${formatNumber(batch.rejected_count)}</span>
                  </span>
                  <span class="opencode-batch-card-env mono">env ${escapeHtml((batch.environment_fingerprint || "").slice(0, 12) || "—")}</span>
                </button>`,
              )
              .join("")}</div>`
          : `<div class="opencode-empty">尚未建立批次。</div>`
      }
    </div>`;
  };

  const renderDetail = () => {
    if (!current) return;
    const items = Array.isArray(current.items) ? current.items : [];
    container.innerHTML = `<div class="report-card opencode-workspace">
      <div class="report-head">
        <div class="report-title-group">
          <button class="btn btn-secondary btn-sm opencode-back" type="button" data-opencode-action="back">← 返回批次列表</button>
          <div class="report-kicker">OPENCODE BATCH</div>
          <div class="report-title mono">${escapeHtml(current.batch_code)}</div>
          <div class="report-sub">${batchBadge(current.status)} 環境指紋 <span class="mono">${escapeHtml(current.environment_fingerprint || "—")}</span> · 交付 ${escapeHtml(formatDateTime(current.delivered_at || current.created_at))}</div>
        </div>
        <button class="btn btn-secondary btn-sm" type="button" data-opencode-action="download-current">${icon("download", 13)}<span>下載 ZIP</span></button>
      </div>
      <div class="opencode-batch-toolbar">
        <button class="btn btn-primary btn-sm" type="button" data-opencode-action="rerun" ${busy ? "disabled" : ""}>${icon("refresh", 13)}<span>重新驗證（最多 5 題）</span></button>
        <button class="btn btn-secondary btn-sm" type="button" data-opencode-action="accept-batch" ${items.some((item) => item.acceptance_status === "pending") ? "" : "disabled"}>${icon("check", 13)}<span>全部驗收通過</span></button>
        <span class="badge badge-neutral">通過 ${formatNumber(current.accepted_count)}</span>
        <span class="badge badge-danger">退回 ${formatNumber(current.rejected_count)}</span>
      </div>
      <div class="opencode-batch-form">
        <label>PR URLs（每行一筆）
          <textarea class="input" rows="2" data-opencode-prs>${escapeHtml((current.pr_urls || []).join("\n"))}</textarea>
        </label>
        <label>驗收備註
          <input class="input" type="text" maxlength="4000" data-opencode-review-comment value="${escapeHtml(current.review_comment || "")}" />
        </label>
        <button class="btn btn-secondary btn-sm" type="button" data-opencode-action="save-batch">儲存批次資訊</button>
      </div>
      <div class="opencode-acceptance-list">
        ${items
          .map((item) => {
            const runs = Array.isArray(item.verification_runs)
              ? item.verification_runs
              : [];
            const latest = runs.length ? runs[runs.length - 1] : null;
            const diff = latest?.diff || {};
            const currentAnswer =
              latest?.current?.answer || item.baseline?.answer || "";
            return `<section class="opencode-acceptance-item">
              <header>
                <div>
                  <strong>${escapeHtml(shortQuestion(item.question, 140))}</strong>
                  <div class="opencode-acceptance-meta">
                    <span class="mono">#${item.feedback_id}</span>
                    ${stateBadge(item.state)}
                    <span class="badge badge-neutral">${escapeHtml(item.correction?.correction_type || "—")}</span>
                    <span class="badge badge-neutral">驗收 ${escapeHtml(item.acceptance_status || "pending")}</span>
                    ${runs.length ? `<span class="badge badge-info">重跑 ${runs.length} 次</span>` : ""}
                  </div>
                </div>
                <div class="opencode-item-actions">
                  <button class="btn btn-primary btn-sm" type="button" data-opencode-action="accept-item" data-item-id="${item.id}">驗收通過</button>
                  <button class="btn btn-secondary btn-sm" type="button" data-opencode-action="reject-item" data-item-id="${item.id}">退回</button>
                </div>
              </header>
              <div class="opencode-compare-grid">
                <div>
                  <span class="opencode-compare-label">Before（原始回答）</span>
                  <pre>${escapeHtml(item.baseline?.answer || "（沒有回答）")}</pre>
                </div>
                <div>
                  <span class="opencode-compare-label">After（最近重跑）</span>
                  <pre>${escapeHtml(latest ? currentAnswer || "（沒有回答）" : "尚未重新驗證")}</pre>
                </div>
              </div>
              ${
                latest
                  ? `<div class="opencode-diff-row">
                      <span class="badge ${diff.answer_changed ? "badge-warn" : "badge-neutral"}">回答${diff.answer_changed ? "已變更" : "未變更"}</span>
                      <span class="badge badge-neutral">引用 +${(diff.citations_added || []).length} / -${(diff.citations_removed || []).length}</span>
                      <span class="badge badge-neutral">法規 +${(diff.laws_added || []).length} / -${(diff.laws_removed || []).length}</span>
                      <span class="badge badge-neutral">${escapeHtml(latest.current?.answer_source || "—")}</span>
                      <span class="badge badge-neutral">${escapeHtml(latest.current?.retrieval_mode || "—")}</span>
                    </div>`
                  : ""
              }
              <div class="opencode-spec-grid">
                <div><span class="muted">expected_behavior</span><p>${escapeHtml(item.expected_behavior || "—")}</p></div>
                <div><span class="muted">驗收標準</span><p>${escapeHtml((item.correction?.acceptance_criteria || []).join("；") || "—")}</p></div>
                <div><span class="muted">正確答案（僅驗收）</span><p>${escapeHtml(item.feedback?.correct_answer || "—")}</p></div>
              </div>
              <div class="opencode-item-edit">
                <label>OpenCode 根因分析
                  <textarea class="input" rows="2" data-opencode-root-cause="${item.id}">${escapeHtml(item.opencode_root_cause || "")}</textarea>
                </label>
                <label>Changed files（每行一筆）
                  <textarea class="input" rows="2" data-opencode-changed-files="${item.id}">${escapeHtml((item.changed_files || []).join("\n"))}</textarea>
                </label>
                <button class="btn btn-secondary btn-sm" type="button" data-opencode-action="save-item" data-item-id="${item.id}">儲存項目資訊</button>
              </div>
            </section>`;
          })
          .join("")}
      </div>
    </div>`;
  };

  const loadBatches = async () => {
    if (disposed || busy) return;
    try {
      batches = await api.ragOpencodeBatches({ limit: 30 });
      if (disposed) return;
      if (targetBatchId) {
        const id = targetBatchId;
        targetBatchId = null;
        await openBatch(id);
        return;
      }
      if (current) {
        renderDetail();
      } else {
        renderList();
      }
      onStats?.();
    } catch (error) {
      if (disposed) return;
      container.innerHTML = `<div class="report-card">${notice({
        tone: "danger",
        title: "無法讀取 OpenCode 批次",
        text: escapeHtml(error.message || "請稍後再試。"),
      })}</div>`;
    }
  };

  const openBatch = async (batchId) => {
    try {
      current = await api.ragOpencodeBatchDetail(batchId);
      if (disposed) return;
      renderDetail();
      onStats?.();
    } catch (error) {
      toast(error.message || "無法讀取批次明細。", "danger");
    }
  };

  const rerun = async () => {
    if (!current || busy) return;
    busy = true;
    const button = container.querySelector('[data-opencode-action="rerun"]');
    setBusy(button, true, "重跑中…");
    try {
      const result = await api.ragOpencodeBatchRerun(current.id, 5);
      current = result.batch;
      renderDetail();
      toast("已完成批次重新驗證，請人工檢視 before/after。", "ok", 5200);
      onStats?.();
    } catch (error) {
      toast(error.message || "批次重新驗證失敗。", "danger");
    } finally {
      busy = false;
      if (!disposed) setBusy(button, false);
    }
  };

  const saveBatch = async () => {
    if (!current) return;
    const prs = String(
      container.querySelector("[data-opencode-prs]")?.value || "",
    )
      .split("\n")
      .map((value) => value.trim())
      .filter(Boolean)
      .slice(0, 20);
    try {
      current = await api.ragOpencodeBatchUpdate(current.id, {
        pr_urls: prs,
        review_comment: reviewComment(),
      });
      renderDetail();
      toast("已儲存批次資訊。", "ok", 2600);
      onStats?.();
    } catch (error) {
      toast(error.message || "儲存批次資訊失敗。", "danger");
    }
  };

  const saveItem = async (itemId) => {
    if (!current) return;
    const rootCause = String(
      container.querySelector(`[data-opencode-root-cause="${itemId}"]`)
        ?.value || "",
    );
    const files = String(
      container.querySelector(`[data-opencode-changed-files="${itemId}"]`)
        ?.value || "",
    )
      .split("\n")
      .map((value) => value.trim())
      .filter(Boolean)
      .slice(0, 50);
    try {
      await api.ragOpencodeItemUpdate(current.id, itemId, {
        opencode_root_cause: rootCause,
        changed_files: files,
      });
      current = await api.ragOpencodeBatchDetail(current.id);
      renderDetail();
      toast("已儲存項目資訊。", "ok", 2600);
    } catch (error) {
      toast(error.message || "儲存項目資訊失敗。", "danger");
    }
  };

  const reviewItem = async (itemId, accept) => {
    if (!current) return;
    try {
      current = accept
        ? await api.ragOpencodeItemAccept(current.id, itemId, {
            review_comment: reviewComment(),
          })
        : await api.ragOpencodeItemReject(current.id, itemId, {
            review_comment: reviewComment(),
          });
      renderDetail();
      toast(accept ? "已驗收通過。" : "已退回項目。", "ok", 3000);
      onStats?.();
    } catch (error) {
      toast(error.message || "更新驗收狀態失敗。", "danger");
    }
  };

  const acceptBatch = async () => {
    if (!current) return;
    if (!window.confirm("確定將此批次所有待驗收項目標記為驗收通過？")) return;
    try {
      current = await api.ragOpencodeBatchAccept(current.id, {
        review_comment: reviewComment(),
      });
      renderDetail();
      toast("批次已驗收通過。", "ok", 3200);
      onStats?.();
    } catch (error) {
      toast(error.message || "批次驗收失敗。", "danger");
    }
  };

  container.addEventListener("click", (event) => {
    const button = event.target.closest("[data-opencode-action]");
    if (button) {
      const action = button.dataset.opencodeAction;
      if (action === "refresh-acceptance") {
        current = null;
        void loadBatches();
      }
      if (action === "back") {
        current = null;
        void loadBatches();
      }
      if (action === "rerun") void rerun();
      if (action === "save-batch") void saveBatch();
      if (action === "save-item") {
        void saveItem(Number(button.dataset.itemId));
      }
      if (action === "accept-item") {
        void reviewItem(Number(button.dataset.itemId), true);
      }
      if (action === "reject-item") {
        void reviewItem(Number(button.dataset.itemId), false);
      }
      if (action === "accept-batch") void acceptBatch();
      if (action === "download-current" && current) {
        void downloadHandoff(current.id, current.batch_code).catch((error) =>
          toast(error.message || "下載 handoff 失敗。", "danger"),
        );
      }
      return;
    }
    const card = event.target.closest("[data-opencode-batch-open]");
    if (card) {
      void openBatch(Number(card.dataset.opencodeBatchOpen));
    }
  });

  const show = () => {
    if (current) {
      renderDetail();
      onStats?.();
      return;
    }
    if (!batches && !targetBatchId) {
      void loadBatches();
      return;
    }
    if (targetBatchId) {
      const id = targetBatchId;
      targetBatchId = null;
      void openBatch(id);
      return;
    }
    if (current) renderDetail();
    else renderList();
    onStats?.();
  };

  return {
    show,
    refresh: loadBatches,
    openBatch,
    dispose() {
      disposed = true;
    },
  };
}
