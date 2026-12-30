import assert from "node:assert/strict";
import test from "node:test";

import {
  DEFAULT_THEME,
  DEMO_VISITOR_THEME,
  defaultThemeFor,
  getStoredTheme,
  getTheme,
} from "../src/judgment/web/static/assets/js/themes.js";

function stubStorage(value) {
  globalThis.window = {
    localStorage: {
      getItem: () => value,
      setItem: () => {},
    },
  };
}

test("demo visitors default to NVIDIA while admins keep Claude", () => {
  assert.equal(DEFAULT_THEME, "claude");
  assert.equal(DEMO_VISITOR_THEME, "nvidia");
  assert.equal(defaultThemeFor(), "claude");
  assert.equal(defaultThemeFor({ demoVisitor: true }), "nvidia");
  assert.equal(getTheme("missing").id, "claude");
  assert.equal(getTheme("missing", { demoVisitor: true }).id, "nvidia");
});

test("stored theme preference overrides visitor default", () => {
  stubStorage(null);
  assert.equal(getStoredTheme({ demoVisitor: true }), "nvidia");
  assert.equal(getStoredTheme(), "claude");

  stubStorage("apple");
  assert.equal(getStoredTheme({ demoVisitor: true }), "apple");

  stubStorage("unknown");
  assert.equal(getStoredTheme({ demoVisitor: true }), "nvidia");
  assert.equal(getStoredTheme(), "claude");
});
