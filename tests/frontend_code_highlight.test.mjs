import assert from "node:assert/strict";
import test from "node:test";

import {
  highlightCode,
  languageForPath,
  languageLabel,
} from "../src/judgment/web/static/assets/js/code_highlight.js";

test("languageForPath maps requirement file extensions", () => {
  assert.equal(languageForPath("src/judgment/workflows.py"), "python");
  assert.equal(languageForPath("frontend/assets/js/app.js"), "javascript");
  assert.equal(languageForPath("tests/demo.test.mjs"), "javascript");
  assert.equal(languageForPath("specs/014/decision.md"), "markdown");
  assert.equal(languageForPath("docker-compose.yml"), "yaml");
  assert.equal(languageForPath("powerbi/skeleton/judgment.pbip"), "json");
  assert.equal(languageForPath("unknown.bin"), "text");
  assert.equal(languageLabel("python"), "Python");
  assert.equal(languageLabel("yml"), "YAML");
});

test("highlightCode tokenizes Python and escapes markup", () => {
  const html = highlightCode(
    'def run():\n    """doc"""\n    return "<x>"  # note\n',
    "python",
  );
  assert.equal(html.includes("<x>"), false);
  assert.equal(html.includes("&lt;x&gt;"), true);
  assert.equal(html.includes('req-tok--keyword">def</span>'), true);
  assert.equal(html.includes('req-tok--function">run</span>'), true);
  assert.equal(html.includes('req-tok--string">&quot;&quot;&quot;doc&quot;&quot;&quot;</span>'), true);
  assert.equal(html.includes('req-tok--keyword">return</span>'), true);
  assert.equal(html.includes('req-tok--comment"># note</span>'), true);
});

test("highlightCode tokenizes JavaScript, JSON, CSS and Markdown", () => {
  const js = highlightCode(
    'const value = {key: "text"}; // comment',
    "javascript",
  );
  assert.equal(js.includes('req-tok--keyword">const</span>'), true);
  assert.equal(js.includes('req-tok--property">key</span>'), true);
  assert.equal(js.includes('req-tok--string">&quot;text&quot;</span>'), true);
  assert.equal(js.includes('req-tok--comment">// comment</span>'), true);

  const json = highlightCode('{"key": 42, "ok": true}', "json");
  assert.equal(json.includes('req-tok--property">&quot;key&quot;</span>'), true);
  assert.equal(json.includes('req-tok--number">42</span>'), true);
  assert.equal(json.includes('req-tok--constant">true</span>'), true);

  const css = highlightCode(".card { color: #fff; }", "css");
  assert.equal(css.includes('req-tok--property">color</span>'), true);
  assert.equal(css.includes('req-tok--color">#fff</span>'), true);

  const md = highlightCode("# Heading\n\n- item\n\n`code`", "markdown");
  assert.equal(md.includes('req-tok--heading"># Heading</span>'), true);
  assert.equal(md.includes('req-tok--list">- </span>'), true);
  assert.equal(md.includes('req-tok--inlinecode">`code`</span>'), true);
});

test("highlightCode leaves text plain and safe", () => {
  assert.equal(highlightCode("<b>plain</b>", "text"), "&lt;b&gt;plain&lt;/b&gt;");
});
