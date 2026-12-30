import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import net from "node:net";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import test from "node:test";
import { pathToFileURL } from "node:url";

const CHROME_CANDIDATES = [
  process.env.CHROME_BIN,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/google-chrome-stable",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
].filter(Boolean);

const chrome = CHROME_CANDIDATES.find((candidate) => existsSync(candidate));
const indexUrl = pathToFileURL(
  resolve("frontend/index.html"),
);

function freePort() {
  return new Promise((resolvePort, reject) => {
    const server = net.createServer();
    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      const port = typeof address === "object" && address ? address.port : 0;
      server.close(() => resolvePort(port));
    });
  });
}

function delay(ms) {
  return new Promise((resolveDelay) => setTimeout(resolveDelay, ms));
}

async function waitFor(fn, timeoutMs = 8000) {
  const deadline = Date.now() + timeoutMs;
  let lastError = null;
  while (Date.now() < deadline) {
    try {
      const value = await fn();
      if (value) return value;
    } catch (error) {
      lastError = error;
    }
    await delay(100);
  }
  throw lastError || new Error("Timed out waiting for browser condition");
}

async function openCdp() {
  const port = await freePort();
  const profile = mkdtempSync(join(tmpdir(), "judgment-ui-e2e-"));
  const child = spawn(
    chrome,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-sandbox",
      "--disable-dev-shm-usage",
      "--window-size=1280,900",
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${profile}`,
      "about:blank",
    ],
    { stdio: "ignore" },
  );

  const target = await waitFor(async () => {
    const response = await fetch(`http://127.0.0.1:${port}/json/list`);
    if (!response.ok) return null;
    const pages = await response.json();
    return pages.find((page) => page.type === "page") || null;
  });

  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolveOpen, rejectOpen) => {
    socket.addEventListener("open", resolveOpen, { once: true });
    socket.addEventListener("error", rejectOpen, { once: true });
  });

  let nextId = 0;
  const pending = new Map();
  socket.addEventListener("message", (event) => {
    const message = JSON.parse(String(event.data));
    if (!message.id || !pending.has(message.id)) return;
    const { resolve: resolveCommand, reject } = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) reject(new Error(message.error.message || "CDP failed"));
    else resolveCommand(message.result || {});
  });

  const send = (method, params = {}) =>
    new Promise((resolveSend, reject) => {
      const id = ++nextId;
      pending.set(id, { resolve: resolveSend, reject });
      socket.send(JSON.stringify({ id, method, params }));
    });

  const evaluate = async (expression) => {
    const result = await send("Runtime.evaluate", {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (result.exceptionDetails) {
      throw new Error(
        result.exceptionDetails.exception?.description ||
          result.exceptionDetails.text ||
          "Browser evaluation failed",
      );
    }
    return result.result?.value;
  };

  const close = () => {
    try {
      socket.close();
    } catch {
      /* already closed */
    }
    try {
      child.kill("SIGKILL");
    } catch {
      /* already exited */
    }
    try {
      rmSync(profile, { recursive: true, force: true });
    } catch {
      /* temporary profile cleanup is best effort */
    }
  };

  return { send, evaluate, close };
}

test(
  "account menu opens UI settings for logged-out visitors",
  { skip: !chrome, timeout: 25000 },
  async () => {
    const browser = await openCdp();
    try {
      await browser.send("Page.enable");
      await browser.send("Runtime.enable");
      const pageUrl = `${indexUrl.href}?api=${encodeURIComponent("http://127.0.0.1:1")}#/home`;
      await browser.send("Page.navigate", { url: pageUrl });

      await waitFor(() =>
        browser.evaluate(
          "Boolean(document.querySelector('#auth-login-trigger'))",
        ),
      );

      const initial = await browser.evaluate(`(() => {
        const menu = document.querySelector("#auth-menu");
        const trigger = document.querySelector("#auth-login-trigger");
        return {
          menuHidden: Boolean(menu?.hidden),
          expanded: trigger?.getAttribute("aria-expanded"),
          inMenu: Boolean(menu?.querySelector("#settings-trigger")),
          uiText: menu?.querySelector("#settings-trigger")?.textContent?.trim(),
        };
      })()`);
      assert.equal(initial.menuHidden, true);
      assert.equal(initial.expanded, "false");
      assert.equal(initial.inMenu, true);
      assert.equal(initial.uiText, "UI");

      await browser.evaluate(
        "document.querySelector('#auth-login-trigger').click()",
      );
      const opened = await browser.evaluate(`(() => {
        const menu = document.querySelector("#auth-menu");
        const ui = menu?.querySelector("#settings-trigger");
        const rect = ui?.getBoundingClientRect();
        return {
          menuHidden: Boolean(menu?.hidden),
          expanded: document.querySelector("#auth-login-trigger")?.getAttribute("aria-expanded"),
          visible: Boolean(rect && rect.width > 0 && rect.height > 0),
          text: ui?.textContent?.trim(),
        };
      })()`);
      assert.equal(opened.menuHidden, false);
      assert.equal(opened.expanded, "true");
      assert.equal(opened.visible, true);
      assert.equal(opened.text, "UI");

      await browser.evaluate(
        "document.querySelector('#settings-trigger').click()",
      );
      const afterOpen = await browser.evaluate(`(() => ({
        settingsOpen: document.body.classList.contains("settings-open"),
        sidebarHidden: document.querySelector("#settings-sidebar")?.getAttribute("aria-hidden"),
        menuHidden: Boolean(document.querySelector("#auth-menu")?.hidden),
        accountExpanded: document.querySelector("#auth-login-trigger")?.getAttribute("aria-expanded"),
        uiExpanded: document.querySelector("#settings-trigger")?.getAttribute("aria-expanded"),
        heading: document.querySelector("#settings-sidebar-title")?.textContent?.trim(),
      }))()`);
      assert.equal(afterOpen.settingsOpen, true);
      assert.equal(afterOpen.sidebarHidden, "false");
      assert.equal(afterOpen.menuHidden, true);
      assert.equal(afterOpen.accountExpanded, "false");
      assert.equal(afterOpen.uiExpanded, "true");
      assert.equal(afterOpen.heading, "UI");

      await browser.evaluate(
        "document.querySelector('#settings-close').click()",
      );
      const afterClose = await browser.evaluate(`(() => ({
        settingsOpen: document.body.classList.contains("settings-open"),
        sidebarHidden: document.querySelector("#settings-sidebar")?.getAttribute("aria-hidden"),
        uiExpanded: document.querySelector("#settings-trigger")?.getAttribute("aria-expanded"),
        focusId: document.activeElement?.id,
      }))()`);
      assert.equal(afterClose.settingsOpen, false);
      assert.equal(afterClose.sidebarHidden, "true");
      assert.equal(afterClose.uiExpanded, "false");
      assert.equal(afterClose.focusId, "auth-login-trigger");
    } finally {
      browser.close();
    }
  },
);

test(
  "AI engineer requirements page is public and lists every role application on one page",
  { skip: !chrome, timeout: 25000 },
  async () => {
    const browser = await openCdp();
    try {
      await browser.send("Page.enable");
      await browser.send("Runtime.enable");
      const pageUrl = `${indexUrl.href}?api=${encodeURIComponent("http://127.0.0.1:1")}#/requirements`;
      await browser.send("Page.navigate", { url: pageUrl });
      await waitFor(() =>
        browser.evaluate("Boolean(document.querySelector('.requirements-page'))"),
      );

      const collectArticles = `[...document.querySelectorAll("[data-requirement-article]")].map((article) => ({
        id: article.dataset.requirementArticle,
        active: article.classList.contains("is-active"),
        features: [...article.querySelectorAll("[data-requirement-feature]")].map(
          (item) => item.querySelector(".requirements-feature-name")?.textContent?.trim(),
        ),
        featureLinks: [...article.querySelectorAll("[data-requirement-feature]")].map(
          (item) => ({
            name: item.querySelector(".requirements-feature-name")?.textContent?.trim(),
            links: [...item.querySelectorAll(".requirements-feature-link")].map((link) => ({
              label: link.textContent?.trim(),
              href: link.getAttribute("href"),
            })),
          }),
        ),
        locations: [...article.querySelectorAll("[data-requirement-feature]")].map(
          (item) => ({
            name: item.querySelector(".requirements-feature-name")?.textContent?.trim(),
            locations: [...item.querySelectorAll(".requirements-feature-location")].map(
              (location) => location.textContent?.trim(),
            ),
          }),
        ),
      }))`;

      const initial = await browser.evaluate(`(() => {
        const group = document.querySelector('[data-nav-group="requirements"]');
        const link = group?.querySelector('.nav-link[data-route="requirements"]');
        return {
          groupHidden: Boolean(group?.hidden),
          linkHidden: Boolean(link?.hidden),
          title: document.querySelector(".requirements-page .page-title")?.textContent?.trim(),
          articles: ${collectArticles},
          activeTab: document.querySelector('[data-nav-group="requirements"] .nav-sublink.is-active')?.dataset.navTab,
          open: group?.classList.contains("is-open"),
          hash: location.hash,
          text: document.querySelector(".requirements-page")?.textContent || "",
        };
      })()`);
      assert.equal(initial.groupHidden, false);
      assert.equal(initial.linkHidden, false);
      assert.equal(initial.title, "AI工程師需求");
      assert.equal(initial.open, true);
      assert.equal(initial.activeTab, "knowledge-graph");
      assert.equal(initial.hash, "#/requirements/knowledge-graph");
      assert.deepEqual(
        initial.articles.map((article) => article.id),
        ["knowledge-graph", "ai-engineer", "full-stack", "frontend-ux"],
      );
      assert.deepEqual(
        initial.articles.map((article) => article.active),
        [true, false, false, false],
      );
      assert.deepEqual(
        initial.articles.map((article) => article.features),
        [
          ["Power BI", "ETL", "Neo4j"],
          [
            "AI / GenAI / Agent / LLM / RAG",
            "開發 Agent 流程與平台服務",
            "LLM 調校",
          ],
          [
            "資料 Pipeline",
            "ETL 處理",
            "系統開發設計",
            "Ontology 搜尋資料庫",
            "系統平台框架開發",
            "資料串接整合與清洗",
            "資料視覺化",
          ],
          ["平台前介面", "平台 UX/UI 設計與開發"],
        ],
      );
      assert.equal(initial.text.includes("[PDF 1]"), true);
      assert.equal(initial.text.includes("LLM 調校"), true);
      assert.equal(initial.text.includes("Ontology 搜尋資料庫"), true);
      assert.equal(initial.text.includes("平台 UX/UI 設計與開發"), true);
      const knowledgeGraph = initial.articles[0];
      assert.deepEqual(knowledgeGraph.featureLinks, [
        {
          name: "Power BI",
          links: [
            { label: "[PDF 1]", href: "./assets/documents/demo.pdf" },
          ],
        },
        {
          name: "ETL",
          links: [
            { label: "資料處理 › 處理總覽", href: "#/processing/overview" },
            { label: "資料品質 › 品質總覽", href: "#/quality/overview" },
          ],
        },
        {
          name: "Neo4j",
          links: [
            {
              label: "知識圖譜 › 條文關聯搜尋",
              href: "#/graph/relations",
            },
            {
              label: "知識圖譜 › 圖形關聯搜尋",
              href: "#/graph/explorer",
            },
          ],
        },
      ]);

      const detailsInitial = await browser.evaluate(`(() => {
        const items = [...document.querySelectorAll("[data-requirement-feature]")];
        const toggles = [...document.querySelectorAll("[data-requirement-feature-toggle]")];
        const details = [...document.querySelectorAll("[data-requirement-feature-details]")];
        const first = items[0];
        const toggle = first?.querySelector("[data-requirement-feature-toggle]");
        const panel = first?.querySelector("[data-requirement-feature-details]");
        return {
          itemCount: items.length,
          toggleCount: toggles.length,
          detailCount: details.length,
          allCollapsed: toggles.every(
            (button) => button.getAttribute("aria-expanded") === "false",
          ),
          allHidden: details.every((detail) => detail.hidden === true),
          controls: toggle?.getAttribute("aria-controls"),
          panelId: panel?.id,
          labels: [...(panel?.querySelectorAll("dt") || [])].map((dt) =>
            dt.textContent?.trim(),
          ),
        };
      })()`);
      assert.equal(detailsInitial.itemCount, 15);
      assert.equal(detailsInitial.toggleCount, 15);
      assert.equal(detailsInitial.detailCount, 15);
      assert.equal(detailsInitial.allCollapsed, true);
      assert.equal(detailsInitial.allHidden, true);
      assert.equal(detailsInitial.controls, detailsInitial.panelId);
      assert.equal(Boolean(detailsInitial.controls), true);
      assert.deepEqual(detailsInitial.labels, [
        "專案目錄相關檔案路徑",
        "本專案採用技術",
        "採用技術的理由",
      ]);

      await browser.evaluate(
        "document.querySelector('[data-requirement-feature] [data-requirement-feature-toggle]').click()",
      );
      const detailsExpanded = await browser.evaluate(`(() => {
        const item = document.querySelector("[data-requirement-feature]");
        const toggle = item.querySelector("[data-requirement-feature-toggle]");
        const panel = item.querySelector("[data-requirement-feature-details]");
        return {
          expanded: toggle.getAttribute("aria-expanded"),
          hidden: panel.hidden,
          visibleText: panel.textContent || "",
        };
      })()`);
      assert.equal(detailsExpanded.expanded, "true");
      assert.equal(detailsExpanded.hidden, false);
      assert.equal(
        detailsExpanded.visibleText.includes("powerbi/skeleton/judgment.pbip"),
        true,
      );
      assert.equal(detailsExpanded.visibleText.includes("Power BI PBIP"), true);
      assert.equal(detailsExpanded.visibleText.includes("單一來源重建"), true);

      await browser.evaluate(
        "document.querySelector('[data-requirement-feature] [data-requirement-feature-toggle]').click()",
      );
      const detailsCollapsedAgain = await browser.evaluate(`(() => {
        const item = document.querySelector("[data-requirement-feature]");
        const toggle = item.querySelector("[data-requirement-feature-toggle]");
        const panel = item.querySelector("[data-requirement-feature-details]");
        return {
          expanded: toggle.getAttribute("aria-expanded"),
          hidden: panel.hidden,
        };
      })()`);
      assert.equal(detailsCollapsedAgain.expanded, "false");
      assert.equal(detailsCollapsedAgain.hidden, true);

      await browser.evaluate(
        "document.querySelector('[data-nav-group=\"requirements\"] [data-nav-tab=\"ai-engineer\"]').click()",
      );
      await waitFor(() =>
        browser.evaluate(
          "document.querySelector('[data-requirement-article].is-active')?.dataset.requirementArticle === 'ai-engineer'",
        ),
      );
      const switched = await browser.evaluate(`(() => ({
        hash: location.hash,
        articles: ${collectArticles},
        activeTab: document.querySelector('[data-nav-group="requirements"] .nav-sublink.is-active')?.dataset.navTab,
        open: document.querySelector('[data-nav-group="requirements"]').classList.contains("is-open"),
      }))()`);
      assert.equal(switched.hash, "#/requirements/ai-engineer");
      assert.equal(switched.articles.length, 4);
      assert.equal(switched.activeTab, "ai-engineer");
      assert.equal(switched.open, true);
      assert.deepEqual(
        switched.articles.map((article) => article.active),
        [false, true, false, false],
      );
      const aiEngineer = switched.articles[1];
      assert.deepEqual(
        aiEngineer.featureLinks.find(
          (item) => item.name === "開發 Agent 流程與平台服務",
        ).links,
        [
          {
            label: "資料處理 › 處理總覽",
            href: "#/processing/overview",
          },
          {
            label: "資料品質 › OpenCode 批次佇列",
            href: "#/quality/opencode-queue",
          },
          {
            label: "資料品質 › OpenCode 驗收",
            href: "#/quality/opencode-acceptance",
          },
          {
            label: "系統狀態 › 前後端架構",
            href: "#/status/architecture",
          },
        ],
      );
      assert.deepEqual(
        aiEngineer.featureLinks
          .find((item) => item.name === "AI / GenAI / Agent / LLM / RAG")
          .links.map((link) => link.href),
        ["#/rag", "#/quality/create", "#/status/local-model"],
      );

      await browser.evaluate(
        "document.querySelector('[data-nav-group=\"requirements\"] [data-nav-tab=\"full-stack\"]').click()",
      );
      await waitFor(() =>
        browser.evaluate(
          "document.querySelector('[data-requirement-article].is-active')?.dataset.requirementArticle === 'full-stack'",
        ),
      );
      const fullStack = await browser.evaluate(`(() => ({
        hash: location.hash,
        articles: ${collectArticles},
      }))()`);
      assert.equal(fullStack.hash, "#/requirements/full-stack");
      assert.deepEqual(
        fullStack.articles.map((article) => article.active),
        [false, false, true, false],
      );
      const fullStackArticle = fullStack.articles[2];
      assert.deepEqual(
        fullStackArticle.featureLinks.find(
          (item) => item.name === "Ontology 搜尋資料庫",
        ).links,
        [
          { label: "知識圖譜 › 條文關聯搜尋", href: "#/graph/relations" },
          { label: "知識圖譜 › 圖形關聯搜尋", href: "#/graph/explorer" },
        ],
      );
      assert.equal(
        fullStackArticle.featureLinks
          .find((item) => item.name === "資料視覺化")
          .links.some((link) => link.href === "#/performance/overview"),
        true,
      );

      await browser.evaluate(
        "document.querySelector('[data-nav-group=\"requirements\"] [data-nav-tab=\"frontend-ux\"]').click()",
      );
      await waitFor(() =>
        browser.evaluate(
          "document.querySelector('[data-requirement-article].is-active')?.dataset.requirementArticle === 'frontend-ux'",
        ),
      );
      const frontend = await browser.evaluate(`(() => ({
        hash: location.hash,
        articles: ${collectArticles},
      }))()`);
      assert.equal(frontend.hash, "#/requirements/frontend-ux");
      assert.deepEqual(
        frontend.articles.map((article) => article.active),
        [false, false, false, true],
      );
      const frontendArticle = frontend.articles[3];
      assert.deepEqual(
        frontendArticle.locations.find(
          (item) => item.name === "平台 UX/UI 設計與開發",
        ).locations,
        ["帳號選單 › UI"],
      );
    } finally {
      browser.close();
    }
  },
);

test(
  "narrow viewport keeps the sidebar RAG nav item from stretching",
  { skip: !chrome, timeout: 20000 },
  async () => {
    const browser = await openCdp();
    try {
      await browser.send("Page.enable");
      await browser.send("Runtime.enable");
      await browser.send("Emulation.setDeviceMetricsOverride", {
        width: 984,
        height: 856,
        deviceScaleFactor: 1,
        mobile: false,
      });
      const pageUrl = `${indexUrl.href}?api=${encodeURIComponent("http://127.0.0.1:1")}#/requirements`;
      await browser.send("Page.navigate", { url: pageUrl });
      await waitFor(() =>
        browser.evaluate("Boolean(document.querySelector('.requirements-page'))"),
      );
      const sizes = await browser.evaluate(`(() => {
        document.body.classList.remove("is-demo-closed");
        document
          .querySelectorAll(".nav-link, [data-nav-group], .nav-submenu")
          .forEach((element) => {
            element.hidden = false;
          });
        const rag = document.querySelector('.nav-link[data-route="rag"]');
        const data = document.querySelector('.nav-link[data-route="data"]');
        const style = getComputedStyle(rag);
        return {
          flexGrow: style.flexGrow,
          flexBasis: style.flexBasis,
          ragHeight: rag.getBoundingClientRect().height,
          dataHeight: data.getBoundingClientRect().height,
        };
      })()`);
      assert.equal(sizes.flexGrow, "0");
      assert.equal(sizes.flexBasis, "auto");
      assert.equal(
        Math.abs(sizes.ragHeight - sizes.dataHeight) < 1,
        true,
        `RAG nav height ${sizes.ragHeight} should match other nav height ${sizes.dataHeight}`,
      );
    } finally {
      browser.close();
    }
  },
);

test(
  "sidebar primary navigation follows the interview tour order",
  { skip: !chrome, timeout: 20000 },
  async () => {
    const browser = await openCdp();
    try {
      await browser.send("Page.enable");
      await browser.send("Runtime.enable");
      const pageUrl = `${indexUrl.href}?api=${encodeURIComponent("http://127.0.0.1:1")}#/requirements`;
      await browser.send("Page.navigate", { url: pageUrl });
      await waitFor(() =>
        browser.evaluate("Boolean(document.querySelector('.requirements-page'))"),
      );
      const nav = await browser.evaluate(`(() => {
        const primary = document.querySelector('.app-sidebar .primary-nav');
        const order = [...primary.children].map((element) => {
          if (element.matches("[data-nav-group]")) {
            return element.dataset.navGroup;
          }
          if (element.matches(".nav-link[data-route]")) {
            return element.dataset.route;
          }
          return element.classList.contains("app-sidebar-library")
            ? "library"
            : element.className;
        });
        const performanceLink = primary.querySelector(
          '[data-nav-group="performance"] .nav-link[data-route="performance"]',
        );
        return {
          order,
          performanceHref: performanceLink?.getAttribute("href"),
          performanceLabel: performanceLink
            ?.querySelector("span")
            ?.textContent?.trim(),
        };
      })()`);
      assert.deepEqual(nav.order, [
        "requirements",
        "observatory",
        "graph",
        "rag",
        "library",
        "performance",
        "processing",
        "status",
        "data",
        "quality",
        "speckit",
      ]);
      assert.equal(nav.performanceHref, "#/performance/benchmark");
      assert.equal(nav.performanceLabel, "RAG Benchmark");
    } finally {
      browser.close();
    }
  },
);
