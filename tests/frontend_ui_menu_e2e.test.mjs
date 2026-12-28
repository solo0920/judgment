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
  "AI engineer requirements page is public and lists selected role features",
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

      const initial = await browser.evaluate(`(() => {
        const group = document.querySelector('[data-nav-group="requirements"]');
        const link = group?.querySelector('.nav-link[data-route="requirements"]');
        const articles = [...document.querySelectorAll("[data-requirement-article]")];
        const article = articles[0] || null;
        return {
          groupHidden: Boolean(group?.hidden),
          linkHidden: Boolean(link?.hidden),
          title: document.querySelector(".requirements-page .page-title")?.textContent?.trim(),
          articleCount: articles.length,
          article: article?.dataset.requirementArticle || "",
          features: [...(article?.querySelectorAll("[data-requirement-feature]") || [])].map(
            (item) => item.querySelector(".requirements-feature-name")?.textContent?.trim(),
          ),
          featureLinks: [...(article?.querySelectorAll("[data-requirement-feature]") || [])].map(
            (item) => ({
              name: item.querySelector(".requirements-feature-name")?.textContent?.trim(),
              links: [...item.querySelectorAll(".requirements-feature-link")].map((link) => ({
                label: link.textContent?.trim(),
                href: link.getAttribute("href"),
              })),
            }),
          ),
          hash: location.hash,
          text: article?.textContent || "",
        };
      })()`);
      assert.equal(initial.groupHidden, false);
      assert.equal(initial.linkHidden, false);
      assert.equal(initial.title, "AI工程師需求");
      assert.equal(initial.articleCount, 1);
      assert.equal(initial.article, "knowledge-graph");
      assert.deepEqual(initial.features, ["Power BI", "ETL", "Neo4j"]);
      assert.equal(
        initial.text.includes("MSI 筆電 › %OneDrive%\\powerbi\\judgment.pbip"),
        true,
      );
      assert.deepEqual(initial.featureLinks, [
        { name: "Power BI", links: [] },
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
      assert.equal(initial.hash, "#/requirements/knowledge-graph");
      assert.equal(initial.text.includes("LLM 調校"), false);

      await browser.evaluate(
        "document.querySelector('[data-nav-group=\"requirements\"] [data-nav-tab=\"ai-engineer\"]').click()",
      );
      await waitFor(() =>
        browser.evaluate(
          "document.querySelector('[data-requirement-article]')?.dataset.requirementArticle === 'ai-engineer'",
        ),
      );
      const switched = await browser.evaluate(`(() => {
        const articles = [...document.querySelectorAll("[data-requirement-article]")];
        const article = articles[0] || null;
        return {
          hash: location.hash,
          articleCount: articles.length,
          article: article?.dataset.requirementArticle || "",
          features: [...(article?.querySelectorAll("[data-requirement-feature]") || [])].map(
            (item) => item.querySelector(".requirements-feature-name")?.textContent?.trim(),
          ),
          featureLinks: [...(article?.querySelectorAll("[data-requirement-feature]") || [])].map(
            (item) => ({
              name: item.querySelector(".requirements-feature-name")?.textContent?.trim(),
              links: [...item.querySelectorAll(".requirements-feature-link")].map((link) => ({
                label: link.textContent?.trim(),
                href: link.getAttribute("href"),
              })),
            }),
          ),
          activeTab: document.querySelector('[data-nav-group="requirements"] .nav-sublink.is-active')?.dataset.navTab,
          open: document.querySelector('[data-nav-group="requirements"]').classList.contains("is-open"),
          text: article?.textContent || "",
        };
      })()`);
      assert.equal(switched.hash, "#/requirements/ai-engineer");
      assert.equal(switched.articleCount, 1);
      assert.equal(switched.article, "ai-engineer");
      assert.deepEqual(switched.features, [
        "AI / GenAI / Agent / LLM / RAG",
        "開發 Agent 流程與平台服務",
        "LLM 調校",
      ]);
      assert.deepEqual(
        switched.featureLinks.find(
          (item) => item.name === "開發 Agent 流程與平台服務",
        ).links,
        [],
      );
      assert.deepEqual(
        switched.featureLinks
          .find((item) => item.name === "AI / GenAI / Agent / LLM / RAG")
          .links.map((link) => link.href),
        ["#/rag", "#/quality/create", "#/status/local-model"],
      );
      assert.equal(switched.activeTab, "ai-engineer");
      assert.equal(switched.open, true);
      assert.equal(switched.text.includes("Neo4j"), false);

      await browser.evaluate(
        "document.querySelector('[data-nav-group=\"requirements\"] [data-nav-tab=\"full-stack\"]').click()",
      );
      await waitFor(() =>
        browser.evaluate(
          "document.querySelector('[data-requirement-article]')?.dataset.requirementArticle === 'full-stack'",
        ),
      );
      const fullStack = await browser.evaluate(`(() => {
        const article = document.querySelector("[data-requirement-article]");
        return {
          hash: location.hash,
          features: [...(article?.querySelectorAll("[data-requirement-feature]") || [])].map(
            (item) => item.querySelector(".requirements-feature-name")?.textContent?.trim(),
          ),
          featureLinks: [...(article?.querySelectorAll("[data-requirement-feature]") || [])].map(
            (item) => ({
              name: item.querySelector(".requirements-feature-name")?.textContent?.trim(),
              links: [...item.querySelectorAll(".requirements-feature-link")].map((link) => ({
                href: link.getAttribute("href"),
              })),
            }),
          ),
          text: article?.textContent || "",
        };
      })()`);
      assert.equal(fullStack.hash, "#/requirements/full-stack");
      assert.equal(fullStack.features.includes("Ontology 搜尋資料庫"), true);
      assert.equal(fullStack.features.includes("資料視覺化"), true);
      assert.equal(fullStack.text.includes("Power BI"), false);
      assert.deepEqual(
        fullStack.featureLinks.find(
          (item) => item.name === "Ontology 搜尋資料庫",
        ).links,
        [
          { href: "#/graph/relations" },
          { href: "#/graph/explorer" },
        ],
      );
      assert.equal(
        fullStack.featureLinks
          .find((item) => item.name === "資料視覺化")
          .links.some((link) => link.href === "#/performance/overview"),
        true,
      );

      await browser.evaluate(
        "document.querySelector('[data-nav-group=\"requirements\"] [data-nav-tab=\"frontend-ux\"]').click()",
      );
      await waitFor(() =>
        browser.evaluate(
          "document.querySelector('[data-requirement-article]')?.dataset.requirementArticle === 'frontend-ux'",
        ),
      );
      const frontend = await browser.evaluate(`(() => {
        const article = document.querySelector("[data-requirement-article]");
        return {
          hash: location.hash,
          features: [...(article?.querySelectorAll("[data-requirement-feature]") || [])].map(
            (item) => item.querySelector(".requirements-feature-name")?.textContent?.trim(),
          ),
          locations: [...(article?.querySelectorAll("[data-requirement-feature]") || [])].map(
            (item) => ({
              name: item.querySelector(".requirements-feature-name")?.textContent?.trim(),
              locations: [...item.querySelectorAll(".requirements-feature-location")].map(
                (location) => location.textContent?.trim(),
              ),
            }),
          ),
        };
      })()`);
      assert.equal(frontend.hash, "#/requirements/frontend-ux");
      assert.deepEqual(frontend.features, [
        "平台前介面",
        "平台 UX/UI 設計與開發",
      ]);
      assert.deepEqual(
        frontend.locations.find(
          (item) => item.name === "平台 UX/UI 設計與開發",
        ).locations,
        ["帳號選單 › UI"],
      );
    } finally {
      browser.close();
    }
  },
);
