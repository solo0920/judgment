(function () {
  var DEMO_VISITOR_THEME = "nvidia";
  var DEFAULT_THEME = "claude";
  try {
    var theme = localStorage.getItem("judgment.theme");
    var allowed = [
      "claude",
      "vercel",
      "apple",
      "meta",
      "nvidia",
      "ibm",
      "stripe",
      "linear",
      "figma",
      "notion",
      "openai",
    ];
    if (theme && allowed.indexOf(theme) !== -1) {
      document.documentElement.dataset.theme = theme;
    } else {
      var demoVisitor = true;
      try {
        var cached = JSON.parse(
          localStorage.getItem("judgment.demo_context.v1") || "null",
        );
        if (cached && typeof cached.admin === "boolean") {
          demoVisitor = !cached.admin;
        }
      } catch (error) {
        /* fall back to visitor default until auth resolves */
      }
      document.documentElement.dataset.theme = demoVisitor
        ? DEMO_VISITOR_THEME
        : DEFAULT_THEME;
    }
    var appearance = localStorage.getItem("judgment.appearance");
    if (["light", "dark", "system"].indexOf(appearance) === -1) {
      appearance = "system";
    }
    var resolvedAppearance =
      appearance === "system"
        ? window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light"
        : appearance;
    document.documentElement.dataset.appearance = resolvedAppearance;
    document.documentElement.dataset.appearanceMode = appearance;
  } catch (error) {
    /* localStorage may be unavailable */
    document.documentElement.dataset.theme = DEMO_VISITOR_THEME;
  }
})();
