import assert from "node:assert/strict";
import test from "node:test";

import {
  buildLineTips,
  describeToken,
  renderCodeView,
} from "../src/judgment/web/static/assets/js/code_view.js";

test("renderCodeView wraps lines and attaches Python block tips", () => {
  const source = [
    "from __future__ import annotations",
    "",
    "import os",
    "",
    "class Client:",
    '    """Remote API client."""',
    "",
    "    def fetch(self, url):",
    '        """Download one URL."""',
    "        return url",
  ].join("\n");
  const view = renderCodeView(source, "python");
  assert.equal(view.lineCount, 10);
  assert.equal((view.html.match(/class="req-code-line/g) || []).length, 10);
  assert.equal(view.lineTips["1"].title, "Python 匯入區塊");
  assert.equal(view.lineTips["5"].title, "Python 類別區塊 · Client");
  assert.equal(view.lineTips["8"].title, "Python 函式區塊 · def fetch");
  assert.equal(view.lineTips["8"].body.includes("Download one URL."), true);
  assert.equal(view.html.includes("req-tok--keyword"), true);
  assert.equal(view.html.includes("&lt;script&gt;"), false);
});

test("renderCodeView escapes code markup", () => {
  const view = renderCodeView('value = "<script>alert(1)</script>"', "python");
  assert.equal(view.html.includes("<script>"), false);
  assert.equal(view.html.includes("&lt;script&gt;"), true);
});

test("describeToken explains keywords, strings and markup", () => {
  const keyword = describeToken("from", "keyword", "python");
  assert.equal(keyword.title, "Python 關鍵字 · from");
  assert.equal(keyword.body.includes("import"), true);

  const string = describeToken('f"value={x}"', "string", "python");
  assert.equal(string.body.includes("f-string"), true);

  const property = describeToken("healthcheck", "property", "yaml");
  assert.equal(property.title, "YAML 鍵 · healthcheck");
  assert.equal(property.body.includes("健康檢查"), true);

  const tag = describeToken("<div", "tag", "html");
  assert.equal(tag.title, "HTML · HTML 標籤");
});

test("buildLineTips covers Markdown, YAML and JavaScript blocks", () => {
  const markdown = buildLineTips(
    ["# Title", "", "```python", "print(1)", "```", "", "## Sub", "- item"],
    "markdown",
  );
  assert.equal(markdown["1"].title, "Markdown H1 章節 · Title");
  assert.equal(markdown["3"].title, "Markdown 程式碼區塊（python）");
  assert.equal(markdown["7"].title, "Markdown H2 章節 · Sub");

  const yaml = buildLineTips(
    ["services:", "  postgres:", "    image: postgres:16", "    ports:", '      - "5432:5432"'],
    "yaml",
  );
  assert.equal(yaml["1"].title, "YAML 鍵 · services");
  assert.equal(yaml["3"].body.includes("容器映像"), true);

  const js = buildLineTips(
    ["import x from './x.js';", "export function load() {", "  return x;", "}"],
    "javascript",
  );
  assert.equal(js["1"].title, "JavaScript 匯入區塊");
  assert.equal(js["2"].title, "JavaScript 函式區塊 · load");
  assert.equal(js["4"].title, "JavaScript 函式區塊 · load");
});
