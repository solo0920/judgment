import { api } from "../api.js";
import {
  FEATURES,
  FEATURE_LABELS,
  demoAdminGuardMarkup,
  formatDemoRemaining,
  isAdmin,
} from "../demo.js";
import { escapeHtml, formatDateTime, formatNumber, icon, toast } from "../utils.js";

const DURATIONS = [
  { hours: 2, label: "2 小時" },
  { hours: 24, label: "24 小時" },
  { hours: 168, label: "7 天" },
];

function toggleRow(feature, enabled) {
  return `<label class="demo-toggle-row" for="demo-feature-${feature}">
    <span class="demo-toggle-copy">
      <strong>${escapeHtml(FEATURE_LABELS[feature] || feature)}</strong>
      <small>${enabled ? "訪客可使用此功能的唯讀／公開部分" : "目前未開放給訪客"}</small>
    </span>
    <span class="demo-switch">
      <input type="checkbox" id="demo-feature-${feature}" data-demo-feature="${feature}" aria-label="${escapeHtml(FEATURE_LABELS[feature] || feature)}" ${enabled ? "checked" : ""} />
      <span aria-hidden="true"></span>
    </span>
  </label>`;
}

function auditRows(items) {
  if (!items?.length) {
    return `<div class="demo-empty">尚無切換紀錄。</div>`;
  }
  return `<div class="demo-audit-list">${items
    .map(
      (item) => `<div class="demo-audit-row">
        <span>${escapeHtml(item.created_at || "—")}</span>
        <strong>${escapeHtml(item.action || "—")}</strong>
        <small>${escapeHtml(item.actor_email || "—")}</small>
      </div>`,
    )
    .join("")}</div>`;
}

export function securityAuditRows(items) {
  if (!items?.length) {
    return `<div class="demo-empty">尚無安全稽核事件。</div>`;
  }
  return `<div class="security-audit-list">${items
    .map(
      (item) => `<div class="security-audit-row">
        <span>${escapeHtml(item.created_at || "—")}</span>
        <strong>${escapeHtml(
          `${item.event_type || "—"} · ${item.outcome || "—"}`,
        )}</strong>
        <span>${escapeHtml(
          `${item.method || ""} ${item.path || ""}`.trim() || "—",
        )}</span>
        <small>${escapeHtml(
          [
            item.actor || item.source || "—",
            item.client_ip_hash ? `IP ${item.client_ip_hash}` : "",
          ]
            .filter(Boolean)
            .join(" · "),
        )}</small>
      </div>`,
    )
    .join("")}</div>`;
}

export async function render(root) {
  if (!isAdmin()) {
    root.innerHTML = demoAdminGuardMarkup();
    return;
  }

  root.innerHTML = `<section class="page admin-page">
    <div class="page-header">
      <div class="data-page-heading">
        <div class="eyebrow">ADMIN SETTINGS</div>
        <div class="data-title-line">
          <h1 class="page-title">管理設定</h1>
          <p class="page-subtitle data-page-subtitle">控制面試展示期間對外開放的功能；關閉總開關後，訪客下一個請求即失效。</p>
        </div>
      </div>
      <div class="page-actions">
        <span class="badge badge-neutral badge-mono" id="demo-admin-badge" role="status" aria-live="polite">DEMO · 讀取中</span>
      </div>
    </div>
    <section class="site-release-panel" id="site-release-panel" aria-label="版本與網站發布">
      <div class="processing-loading"><span class="spinner"></span><span>讀取版本資訊…</span></div>
    </section>
    <section class="status-panel admin-panel" id="demo-admin-panel" aria-label="展示模式設定">
      <div class="processing-loading"><span class="spinner"></span><span>讀取展示設定…</span></div>
    </section>
  </section>`;

  const panel = root.querySelector("#demo-admin-panel");
  const badge = root.querySelector("#demo-admin-badge");
  let data = null;
  let securityAudit = { events: [] };
  let timer = 0;
  let durationHours = 2;
  let durationInitialized = false;
  let autoSaveTimer = 0;
  let autoSaveInFlight = false;
  const releasePanel = root.querySelector("#site-release-panel");
  let releaseData = null;
  let releaseTimer = 0;
  let releaseLoading = false;
  let releaseDisposed = false;

  const releaseAssetLabel = (value, builtAt = "") => {
    const match = String(value || "").match(
      /^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})$/,
    );
    if (match) {
      return `${match[1]}-${match[2]}-${match[3]} ${match[4]}:${match[5]}`;
    }
    if (builtAt) return formatDateTime(builtAt);
    return String(value || "—");
  };

  const releaseStatus = (info) => {
    const deployment = info?.deployment || {};
    if (deployment.status === "running") {
      return {
        label: "發布中",
        tone: "badge-warn",
        detail: "正在重建前端並上傳到展示站，完成後會自動重新檢查。",
      };
    }
    if (info?.status === "current") {
      return {
        label: "已是最新",
        tone: "badge-ok",
        detail: "展示站與本機前端使用相同來源，版本一致。",
      };
    }
    if (info?.update_available) {
      return {
        label: "有新版本",
        tone: "badge-warn",
        detail: "本機已有較新的前端版本，發布後展示站會同步更新。",
      };
    }
    if (info?.status === "unreachable") {
      return {
        label: "無法檢查",
        tone: "badge-danger",
        detail: info?.remote?.error || "無法連線展示站。",
      };
    }
    if (info?.status === "unconfigured") {
      return {
        label: "未設定",
        tone: "badge-neutral",
        detail: "請在 .env 設定 JUDGMENT_SITE_URL 後重新啟動後端。",
      };
    }
    return {
      label: "檢查中",
      tone: "badge-neutral",
      detail: "正在讀取展示站版本…",
    };
  };

  const paintRelease = () => {
    if (!releasePanel || releaseDisposed) return;
    if (!releaseData) {
      releasePanel.innerHTML = `<div class="processing-loading"><span class="spinner"></span><span>讀取版本資訊…</span></div>`;
      return;
    }
    const info = releaseData;
    const project = info.project || {};
    const local = info.local || {};
    const build = local.build || {};
    const remote = info.remote || {};
    const deployment = info.deployment || {};
    const status = releaseStatus(info);
    const commit = String(project.git_commit || "").slice(0, 8);
    const dirty = project.git_dirty === true;
    const projectLabel = `v${project.version || "—"}${
      commit ? ` · ${commit}${dirty ? "+" : ""}` : ""
    }`;
    const backendStartedLabel = project.started_at
      ? formatDateTime(project.started_at)
      : "—";
    const localAssetVersion = String(build.asset_version || "—");
    const remoteAssetVersion = String(remote.asset_version || "—");
    const localBuiltLabel = build.built_at
      ? formatDateTime(build.built_at)
      : releaseAssetLabel(build.asset_version);
    const remoteBuiltLabel = remote.built_at
      ? formatDateTime(remote.built_at)
      : releaseAssetLabel(remote.asset_version);
    const localBuildState = build.present
      ? local.build_stale
        ? "來源已變更，發布時會自動重建"
        : "已依目前來源建置"
      : "尚未建置";
    const remoteBuildState = remote.reachable
      ? remote.checked_at
        ? `檢查於 ${formatDateTime(remote.checked_at)}`
        : "已連線"
      : remote.error
        ? "無法連線"
        : "尚無版本資料";
    const update = Boolean(info.update_available);
    const running = deployment.status === "running";
    const canDeploy = Boolean(
      info.deploy_enabled && update && !running,
    );
    const deployHint = !info.deploy_enabled
      ? "部署功能未啟用：請設定 JUDGMENT_SITE_DEPLOY_ENABLED=1。"
      : running
        ? "發布中，請稍候。"
        : update
          ? "會先從 src/judgment/web/static 重建，再部署到展示站。"
          : "目前沒有可發布的新版本。";
    const deployNote =
      deployment.status === "error"
        ? `<div class="notice notice-danger" role="alert">
            <span class="notice-icon" aria-hidden="true">${icon("alert", 12)}</span>
            <div class="notice-body"><strong>網站發布失敗</strong><p>${escapeHtml(
              deployment.message || "請查看部署輸出。",
            )}</p></div>
          </div>
          <details class="site-release-log">
            <summary>部署輸出</summary>
            <pre>${escapeHtml(deployment.output || "—")}</pre>
          </details>`
        : deployment.status === "success"
          ? `<div class="notice notice-ok" role="status">
              <span class="notice-icon" aria-hidden="true">${icon("check", 12)}</span>
              <div class="notice-body"><strong>網站已更新</strong><p>${
                deployment.deploy_url
                  ? `<a href="${escapeHtml(deployment.deploy_url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(deployment.deploy_url)}</a>`
                  : "展示站已取得最新前端。"
              }</p></div>
            </div>`
          : "";
    releasePanel.innerHTML = `<div class="report-card site-release-card">
      <div class="site-release-section">
        <table class="site-release-table">
          <caption class="site-release-caption">
            <div class="site-release-caption-inner">
              <div class="report-title-group">
                <div class="report-kicker">PROJECT &amp; SITE RELEASE</div>
                <div class="report-title">專案與網站版本</div>
                <div class="report-sub">展示站與管理者主控台使用同一份 <span class="mono">src/judgment/web/static</span> 來源。</div>
              </div>
              <div class="site-release-caption-actions">
                <span class="badge ${status.tone}">${escapeHtml(status.label)}</span>
                <button class="btn btn-secondary btn-sm" type="button" id="site-release-check">
                  ${icon("refresh", 14)}<span>重新檢查</span>
                </button>
                ${
                  info.site_url
                    ? `<a class="btn btn-ghost btn-sm" href="${escapeHtml(info.site_url)}" target="_blank" rel="noopener noreferrer">${icon("external", 12)}<span>開啟展示站</span></a>`
                    : ""
                }
              </div>
            </div>
          </caption>
          <thead>
            <tr>
              <th scope="col">部署項目</th>
              <th scope="col">版本</th>
              <th scope="col">時間</th>
              <th scope="col">更新選項</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">後端</th>
              <td data-label="版本">
                <strong class="mono">${escapeHtml(projectLabel)}</strong>
                <small>FastAPI · 後端</small>
              </td>
              <td data-label="時間">
                <strong>${escapeHtml(backendStartedLabel)}</strong>
                <small>啟動</small>
              </td>
              <td class="site-release-empty" data-label="更新選項"></td>
            </tr>
            <tr>
              <th scope="row">本機前端</th>
              <td data-label="版本">
                <strong class="mono">${escapeHtml(localAssetVersion)}</strong>
                <small>${escapeHtml(localBuildState)}</small>
              </td>
              <td data-label="時間">
                <strong>${escapeHtml(localBuiltLabel)}</strong>
                <small>本機建置</small>
              </td>
              <td class="site-release-empty" data-label="更新選項"></td>
            </tr>
            <tr>
              <th scope="row">Cloudflare 前端</th>
              <td data-label="版本">
                <strong class="mono">${escapeHtml(remoteAssetVersion)}</strong>
                <small>${remote.reachable ? "Cloudflare Pages" : "無法取得版本"}</small>
              </td>
              <td data-label="時間">
                <strong>${escapeHtml(remoteBuiltLabel)}</strong>
                <small>${escapeHtml(remoteBuildState)}</small>
              </td>
              <td class="site-release-update-cell" data-label="更新選項">
                <div class="site-release-actions">
                  <button class="btn ${canDeploy ? "btn-primary" : "btn-secondary"} btn-sm" type="button" id="site-release-deploy" ${canDeploy ? "" : "disabled"} title="${escapeHtml(deployHint)}">
                    ${icon("upload", 14)}<span>${running ? "發布中…" : "發布更新"}</span>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
        <div class="site-release-footer">
          <p class="site-release-status">${escapeHtml(status.detail)}</p>
          ${deployNote}
          <p class="site-release-hint">${escapeHtml(deployHint)}</p>
        </div>
      </div>
    </div>`;

    releasePanel
      .querySelector("#site-release-check")
      ?.addEventListener("click", () => loadRelease({ force: true }));
    releasePanel
      .querySelector("#site-release-deploy")
      ?.addEventListener("click", async (event) => {
        const button = event.currentTarget;
        if (
          !window.confirm(
            "確定要將目前前端版本發布到 judgment.ragdemo.win 嗎？",
          )
        ) {
          return;
        }
        button.disabled = true;
        try {
          releaseData = await api.deploySiteVersion();
          paintRelease();
          scheduleRelease();
          toast("已開始發布網站更新。", "ok", 3600);
          window.dispatchEvent(
            new CustomEvent("judgment:site-version", {
              detail: releaseData,
            }),
          );
        } catch (error) {
          toast(error.message || "無法開始發布網站更新。", "danger", 6000);
          button.disabled = false;
        }
      });
  };

  const scheduleRelease = () => {
    if (releaseTimer) {
      window.clearInterval(releaseTimer);
      releaseTimer = 0;
    }
    if (
      releaseData?.remote?.checking ||
      releaseData?.status === "checking" ||
      releaseData?.deployment?.status === "running"
    ) {
      releaseTimer = window.setInterval(() => {
        loadRelease();
      }, 2000);
    }
  };

  const loadRelease = async ({ force = false } = {}) => {
    if (releaseLoading || releaseDisposed) return;
    releaseLoading = true;
    try {
      releaseData = force
        ? await api.checkSiteVersion()
        : await api.adminSiteVersion();
      paintRelease();
      scheduleRelease();
      window.dispatchEvent(
        new CustomEvent("judgment:site-version", { detail: releaseData }),
      );
    } catch (error) {
      if (!releaseDisposed) {
        releasePanel.innerHTML = `<div class="report-card"><div class="report-head">
          <div class="report-title-group"><div class="report-kicker">PROJECT &amp; SITE RELEASE</div>
          <div class="report-title">無法讀取版本資訊</div>
          <div class="report-sub">${escapeHtml(error.message || "請稍後再試。")}</div></div>
        </div></div>`;
      }
    } finally {
      releaseLoading = false;
    }
  };

  const setControlsDisabled = (disabled) => {
    panel
      ?.querySelectorAll(
        "#demo-enabled, #demo-duration, #demo-feature-all, #demo-open, #demo-close, [data-demo-feature]",
      )
      .forEach((node) => {
        node.disabled = disabled;
      });
  };

  const paintBadge = () => {
    if (!data) return;
    const active = Boolean(data.effective?.enabled);
    badge.textContent = active ? "DEMO · 已開啟" : "DEMO · 已關閉";
    badge.classList.toggle("badge-ok", active);
    badge.classList.toggle("badge-danger", !active);
  };

  const paintCountdown = () => {
    root.querySelectorAll("[data-demo-remaining]").forEach((el) => {
      el.textContent = formatDemoRemaining(data?.effective?.expires_at);
    });
  };

  const paint = () => {
    if (!data) return;
    const stored = data.stored || {};
    const effective = data.effective || {};
    const usage = data.usage || {};
    const features = stored.features || {};
    const active = Boolean(effective.enabled);
    const hard = Boolean(data.hard_disabled);
    paintBadge();
    panel.innerHTML = `<div class="report-card">
      <div class="report-head demo-report-head">
        <div class="report-title-group">
          <div class="report-kicker">DEMO MODE</div>
          <div class="report-title">
            展示模式
            <span class="demo-status-pill ${active ? "is-on" : "is-off"}">${active ? "ON" : "OFF"}</span>
          </div>
          <div class="report-sub">
            實際生效：<strong>${active ? "開啟" : "關閉"}</strong>
            ${effective.reason ? ` · 原因：${escapeHtml(effective.reason)}` : ""}
          </div>
        </div>
        <div class="demo-controls" id="demo-controls" role="group" aria-label="展示模式控制">
          <label class="field" for="demo-duration">
            <span class="field-label">開放時間</span>
            <select class="select" id="demo-duration">
              ${DURATIONS.map(
                (item) =>
                  `<option value="${item.hours}" ${
                    item.hours === durationHours ? "selected" : ""
                  }>${item.label}</option>`,
              ).join("")}
            </select>
          </label>
          <div class="demo-controls-actions">
            <button class="btn btn-primary" type="button" id="demo-open">
              ${icon("play", 15)}<span>開啟展示</span>
            </button>
            <button class="btn btn-secondary" type="button" id="demo-close">
              ${icon("x", 15)}<span>立即關閉展示</span>
            </button>
          </div>
        </div>
      </div>
      <div class="report-section">
        ${
          hard
            ? `<div class="notice notice-danger" role="alert">
                <span class="notice-icon" aria-hidden="true">${icon("alert", 12)}</span>
                <div class="notice-body"><strong>環境變數強制關閉</strong>
                <p>JUDGMENT_DEMO_HARD_DISABLE=1，DB 開關目前無效。</p></div>
              </div>`
            : ""
        }
        <div class="demo-admin-stats">
          <div><span>剩餘時間</span><strong data-demo-remaining>${escapeHtml(
            formatDemoRemaining(effective.expires_at),
          )}</strong></div>
          <div><span>今日提問</span><strong>${formatNumber(
            usage.requests || 0,
          )}</strong></div>
          <div><span>今日 tokens</span><strong>${formatNumber(
            usage.tokens || 0,
          )}</strong></div>
          <div><span>設定版本</span><strong>${formatNumber(
            stored.version || 0,
          )}</strong></div>
        </div>

        <div class="demo-master-row">
          <div>
            <strong>總開關（立即生效）</strong>
            <small>關閉時保留首頁與管理者 Login；RAG 與其他功能 API 拒絕訪客。功能旗標仍可先設定，開啟時沿用。</small>
          </div>
          <span class="demo-switch demo-switch-lg">
            <input type="checkbox" id="demo-enabled" aria-label="展示模式總開關" ${stored.enabled ? "checked" : ""} />
            <span aria-hidden="true"></span>
          </span>
        </div>

        <div class="report-section-head">
          <span class="report-section-title">功能旗標</span>
          <button class="btn btn-ghost btn-sm" type="button" id="demo-feature-all">全部勾選</button>
        </div>
        <div class="demo-feature-list">
          ${FEATURES.map((feature) => toggleRow(feature, Boolean(features[feature]))).join("")}
        </div>

        <p class="demo-open-hint">
          選項變更會自動儲存；展示開啟時會依「開放時間」重新計算到期時間。
          「開啟展示」會以目前勾選的功能與期限對訪客開放；總開關開啟不代表全部功能開啟，RAG 提問必須另外勾選 RAG。
        </p>
        ${
          active && !features.rag
            ? `<div class="notice notice-warn" role="status">
                <span class="notice-icon" aria-hidden="true">${icon("alert", 12)}</span>
                <div class="notice-body">
                  <strong>展示已開啟，但 RAG 未勾選</strong>
                  <p>訪客首頁的提問框會保持鎖定。勾選 RAG 後設定會自動儲存；展示開啟時，下一個請求即生效。</p>
                </div>
              </div>`
            : ""
        }

        <div class="demo-admin-section">
          <div class="report-section-head"><span class="report-section-title">最近切換紀錄</span></div>
          ${auditRows(data.audit)}
        </div>

        <div class="demo-admin-section">
          <div class="report-section-head"><span class="report-section-title">安全稽核（最近 20 筆）</span></div>
          ${securityAuditRows(securityAudit.events)}
        </div>
      </div>
    </div>`;

    const featureInputs = [...panel.querySelectorAll("[data-demo-feature]")];
    featureInputs.forEach((input) => {
      input.addEventListener("change", scheduleAutoSave);
    });
    panel.querySelector("#demo-enabled")?.addEventListener("change", scheduleAutoSave);
    panel.querySelector("#demo-feature-all")?.addEventListener("click", () => {
      featureInputs.forEach((input) => {
        input.checked = true;
      });
      scheduleAutoSave();
    });

    panel.querySelector("#demo-duration")?.addEventListener("change", (event) => {
      durationHours = Number(event.currentTarget.value || 2);
      scheduleAutoSave();
    });

    panel.querySelector("#demo-open")?.addEventListener("click", () => {
      void commitSettings({ enabled: true, label: "展示模式已開啟。" });
    });

    panel.querySelector("#demo-close")?.addEventListener("click", async () => {
      cancelAutoSave();
      badge.textContent = "DEMO · 關閉中…";
      badge.classList.remove("badge-ok", "badge-danger");
      setControlsDisabled(true);
      try {
        data = await api.closeDemo();
        toast("展示模式已關閉。", "ok", 3200);
        paint();
      } catch (error) {
        toast(error.message || "無法關閉展示模式。", "danger", 6000);
        setControlsDisabled(false);
        paintBadge();
      }
    });

    if (timer) window.clearInterval(timer);
    timer = window.setInterval(paintCountdown, 1000);
  };

  const selectedFeatures = () =>
    Object.fromEntries(
      [...panel.querySelectorAll("[data-demo-feature]")].map((input) => [
        input.dataset.demoFeature,
        input.checked,
      ]),
    );

  const cancelAutoSave = () => {
    if (autoSaveTimer) {
      window.clearTimeout(autoSaveTimer);
      autoSaveTimer = 0;
    }
  };

  const commitSettings = async ({ enabled, label = "" } = {}) => {
    if (autoSaveInFlight) return;
    cancelAutoSave();
    autoSaveInFlight = true;
    setControlsDisabled(true);
    badge.textContent = "DEMO · 儲存中…";
    badge.classList.remove("badge-ok", "badge-danger");
    const duration = Number(panel.querySelector("#demo-duration")?.value || 2);
    const selected = selectedFeatures();
    if (enabled && !Object.values(selected).some(Boolean)) {
      toast("請至少開啟一個功能，才能開啟展示。", "warn", 5200);
      autoSaveInFlight = false;
      paint();
      return;
    }
    try {
      data = await api.updateDemo({
        enabled,
        duration_hours: enabled ? duration : null,
        features: selected,
        version: data?.stored?.version,
      });
      paint();
      if (label) toast(label, "ok", 3200);
    } catch (error) {
      if (error.status === 409) {
        toast("設定已被其他管理者更新，已重新載入最新狀態。", "warn", 6000);
        durationInitialized = false;
        await load();
      } else {
        toast(
          label
            ? error.message || "無法更新展示設定。"
            : `自動儲存失敗：${error.message || "請稍後再試。"}`,
          "danger",
          6000,
        );
        setControlsDisabled(false);
        paintBadge();
      }
    } finally {
      autoSaveInFlight = false;
    }
  };

  const scheduleAutoSave = () => {
    if (autoSaveInFlight) return;
    cancelAutoSave();
    autoSaveTimer = window.setTimeout(() => {
      autoSaveTimer = 0;
      const master = panel.querySelector("#demo-enabled");
      void commitSettings({ enabled: Boolean(master?.checked) });
    }, 350);
  };

  const inferDurationHours = (expiresAt) => {
    const expires = Date.parse(expiresAt || "");
    if (!Number.isFinite(expires)) return DURATIONS[0].hours;
    const remainingHours = Math.max(0, (expires - Date.now()) / 3600000);
    return (
      DURATIONS.find((item) => item.hours >= remainingHours)?.hours ??
      DURATIONS[DURATIONS.length - 1].hours
    );
  };

  const load = async () => {
    try {
      const [demo, audit] = await Promise.all([
        api.adminDemo(),
        api.adminSecurityAudit(20).catch(() => ({ events: [] })),
      ]);
      data = demo;
      securityAudit = audit || { events: [] };
      if (!durationInitialized) {
        durationHours = inferDurationHours(data.effective?.expires_at);
        durationInitialized = true;
      }
      paint();
    } catch (error) {
      panel.innerHTML = `<div class="report-card"><div class="report-head">
        <div class="report-title-group"><div class="report-kicker">ADMIN SETTINGS</div>
        <div class="report-title">無法讀取展示設定</div>
        <div class="report-sub">${escapeHtml(error.message || "請稍後再試。")}</div></div>
      </div></div>`;
    }
  };

  void loadRelease();
  await load();
  return () => {
    releaseDisposed = true;
    if (releaseTimer) window.clearInterval(releaseTimer);
    releaseTimer = 0;
    if (timer) window.clearInterval(timer);
    timer = 0;
    cancelAutoSave();
  };
}
