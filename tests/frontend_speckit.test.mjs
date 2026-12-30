import assert from "node:assert/strict";
import test from "node:test";

import {
  SPECKIT_TABS,
  acceptanceStatusLabel,
  filterDocuments,
  renderMarkdown,
} from "../src/judgment/web/static/assets/js/pages/speckit.js";

test("speckit tabs place unimplemented before manual acceptance", () => {
  assert.deepEqual(SPECKIT_TABS, [
    "spec",
    "implementation",
    "acceptance",
    "records",
  ]);
});

test("speckit markdown renderer escapes raw html and unsafe links", () => {
  const html = renderMarkdown(
    "# Spec\n\n**bold** `<script>alert(1)</script>` [bad](javascript:alert(1))\n\n```js\nconst x = '<img>';\n```\n\n- [x] done\n",
  );
  assert.equal(html.includes("<script"), false);
  assert.equal(html.includes("<img"), false);
  assert.equal(html.includes("javascript:"), false);
  assert.equal(html.includes("&lt;script&gt;"), true);
  assert.equal(html.includes("&lt;img&gt;"), true);
  assert.equal(html.includes("<strong>bold</strong>"), true);
  assert.equal(html.includes('class="speckit-task is-checked"'), true);
});

test("speckit documents filter by title, path and group", () => {
  const documents = [
    {
      title: "Web Console",
      path: "specs/004-web-console/spec.md",
      group: "specs/004-web-console",
    },
    {
      title: "Plan Template",
      path: ".specify/templates/plan-template.md",
      group: ".specify/templates",
    },
  ];
  assert.equal(filterDocuments(documents, "").length, 2);
  assert.equal(filterDocuments(documents, "web-console").length, 1);
  assert.equal(filterDocuments(documents, ".specify").length, 1);
  assert.equal(filterDocuments(documents, "missing").length, 0);
});

test("speckit acceptance status labels fall back to pending", () => {
  assert.equal(acceptanceStatusLabel("pass"), "已通過");
  assert.equal(acceptanceStatusLabel("fail"), "未通過");
  assert.equal(acceptanceStatusLabel("pending"), "待驗收");
  assert.equal(acceptanceStatusLabel("unknown"), "待驗收");
});
