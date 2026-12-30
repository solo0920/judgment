/* Lightweight, dependency-free syntax highlighter for requirement file previews. */

const ESCAPES = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

const LANGUAGE_LABELS = {
  python: "Python",
  javascript: "JavaScript",
  json: "JSON",
  markdown: "Markdown",
  yaml: "YAML",
  toml: "TOML",
  bash: "Shell",
  html: "HTML",
  css: "CSS",
  tmdl: "TMDL",
  text: "Text",
};

const EXTENSION_LANGUAGES = {
  ".py": "python",
  ".js": "javascript",
  ".mjs": "javascript",
  ".json": "json",
  ".jsonl": "json",
  ".md": "markdown",
  ".yml": "yaml",
  ".yaml": "yaml",
  ".toml": "toml",
  ".sh": "bash",
  ".html": "html",
  ".css": "css",
  ".pbip": "json",
  ".tmdl": "tmdl",
  ".txt": "text",
};

const NUMBER =
  "\\b(?:0[xX][0-9a-fA-F]+|0[bB][01]+|0[oO][0-7]+|\\d+(?:\\.\\d+)?(?:[eE][+-]?\\d+)?)\\b";
const OPERATOR = "->|:=|==|!=|<=|>=|\\*\\*|//|<<|>>|[+\\-*/%@&|^~<>=!:]+";
const STRING =
  '"(?:\\\\.|[^"\\\\\\n])*"|\'(?:\\\\.|[^\'\\\\\\n])*\'';

const RULES = {
  python: [
    ["comment", "#[^\\n]*"],
    [
      "string",
      `(?:[rRbBuUfF]{0,2})(?:(?:"""[\\s\\S]*?""")|(?:'''[\\s\\S]*?''')|${STRING})`,
    ],
    ["decorator", "@[A-Za-z_][A-Za-z0-9_.]*"],
    [
      "keyword",
      "\\b(?:and|as|assert|async|await|break|class|continue|def|del|elif|else|except|finally|for|from|global|if|import|in|is|lambda|nonlocal|not|or|pass|raise|return|try|while|with|yield|match|case)\\b",
    ],
    ["constant", "\\b(?:True|False|None)\\b"],
    ["number", NUMBER],
    ["function", "\\b[A-Za-z_][A-Za-z0-9_]*(?=\\s*\\()"],
    ["operator", OPERATOR],
  ],
  javascript: [
    ["comment", "//[^\\n]*|/\\*[\\s\\S]*?\\*/"],
    [
      "string",
      "`(?:\\\\[\\s\\S]|[^`\\\\])*`|" + STRING,
    ],
    [
      "keyword",
      "\\b(?:async|await|break|case|catch|class|const|continue|debugger|default|delete|do|else|export|extends|finally|for|from|function|get|if|import|in|instanceof|let|new|of|return|set|static|super|switch|this|throw|try|typeof|var|void|while|with|yield)\\b",
    ],
    ["constant", "\\b(?:true|false|null|undefined|NaN|Infinity)\\b"],
    ["number", NUMBER],
    ["function", "\\b[A-Za-z_$][A-Za-z0-9_$]*(?=\\s*\\()"],
    ["property", "\\b[A-Za-z_$][A-Za-z0-9_$]*(?=\\s*:)"],
    ["operator", OPERATOR],
  ],
  json: [
    ["property", '"(?:\\\\.|[^"\\\\])*"(?=\\s*:)'],
    ["string", '"(?:\\\\.|[^"\\\\])*"'],
    ["number", "-?\\b\\d+(?:\\.\\d+)?(?:[eE][+-]?\\d+)?\\b"],
    ["constant", "\\b(?:true|false|null)\\b"],
    ["operator", "[{}\\[\\],:]"],
  ],
  yaml: [
    ["comment", "#[^\\n]*"],
    [
      "property",
      "^[ \\t]*(?:- )?[A-Za-z_][A-Za-z0-9_.-]*(?=\\s*:)",
    ],
    ["string", STRING],
    ["constant", "\\b(?:true|false|null|yes|no|on|off)\\b"],
    ["number", NUMBER],
    ["variable", "\\$\\{?[A-Za-z_][A-Za-z0-9_]*\\}?"],
    ["operator", "[&*!|>-]"],
  ],
  toml: [
    ["comment", "#[^\\n]*"],
    ["heading", "^[ \\t]*\\[\\[?[^\\]\\n]+\\]\\]?"],
    ["property", "^[ \\t]*[A-Za-z0-9_.-]+(?=\\s*=)"],
    ["string", STRING],
    ["constant", "\\b(?:true|false)\\b"],
    ["number", NUMBER],
    ["operator", "[=\\[\\]{}.,]"],
  ],
  markdown: [
    ["fence", "^[ \\t]*```[^\\n]*$"],
    ["heading", "^#{1,6}[^\\n]*$"],
    ["quote", "^>[^\\n]*$"],
    ["inlinecode", "`[^`\\n]+`"],
    ["link", "\\[[^\\]\\n]+\\]\\([^)]+\\)"],
    ["bold", "\\*\\*[^*\\n]+\\*\\*|__[^_\\n]+__"],
    ["list", "^[ \\t]*(?:[-*+]|\\d+\\.)[ \\t]+"],
  ],
  bash: [
    ["comment", "#[^\\n]*"],
    ["string", '"(?:\\\\.|[^"\\\\])*"|\'[^\']*\''],
    [
      "variable",
      "\\$\\{?[A-Za-z_][A-Za-z0-9_]*\\}?|\\$[0-9@*#?$!-]",
    ],
    [
      "keyword",
      "\\b(?:if|then|else|elif|fi|for|while|until|do|done|case|esac|in|function|local|export|readonly|return|exit|set|unset|source|shift|trap|true|false)\\b",
    ],
    ["number", NUMBER],
    ["operator", "&&|\\|\\||[|&;<>]=?|=|\\[\\[?|\\]\\]?"],
  ],
  html: [
    ["comment", "<!--[\\s\\S]*?-->"],
    ["doctype", "<![Dd][Oo][Cc][Tt][Yy][Pp][Ee][^>]*>"],
    ["tag", "</?[A-Za-z][A-Za-z0-9:-]*"],
    ["attr", "[A-Za-z_:][A-Za-z0-9:.-]*(?==)"],
    ["string", '"[^"]*"|\'[^\']*\''],
    ["operator", "[<>/=]"],
  ],
  css: [
    ["comment", "/\\*[\\s\\S]*?\\*/"],
    ["string", STRING],
    ["atrule", "@[A-Za-z-]+"],
    ["property", "(?:--[A-Za-z0-9-]+|[A-Za-z-]+)(?=\\s*:)"],
    ["color", "#[0-9a-fA-F]{3,8}\\b"],
    [
      "number",
      "\\b\\d+(?:\\.\\d+)?(?:px|rem|em|%|vh|vw|s|ms|deg|fr)?\\b",
    ],
    [
      "keyword",
      "\\b(?:important|inherit|initial|unset|none|auto|flex|grid|block|inline-block|inline|relative|absolute|fixed|sticky)\\b",
    ],
    ["function", "\\b[A-Za-z-]+(?=\\()"],
    ["operator", "[{}:;,()]"],
  ],
  tmdl: [
    ["comment", "(?://|#)[^\\n]*"],
    ["string", STRING],
    [
      "keyword",
      "\\b(?:model|table|column|measure|relationship|database|partition|hierarchy|role|perspective|culture|expression|formatString|dataType|sourceColumn|lineageTag|isHidden|description|name)\\b",
    ],
    ["number", NUMBER],
    ["property", "[A-Za-z_][A-Za-z0-9_]*(?=\\s*:)"],
  ],
  text: [],
};

const MATCHERS = new Map();

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ESCAPES[char]);
}

export function normalizeLanguage(language) {
  const key = String(language || "").trim().toLowerCase();
  if (key === "py") return "python";
  if (key === "js" || key === "mjs" || key === "node") return "javascript";
  if (key === "yml") return "yaml";
  if (key === "md") return "markdown";
  if (key === "sh" || key === "shell") return "bash";
  if (key === "htm") return "html";
  if (key === "txt") return "text";
  return Object.prototype.hasOwnProperty.call(RULES, key) ? key : "text";
}

export function languageForPath(path) {
  const name = String(path || "").split("/").pop() || "";
  const dot = name.lastIndexOf(".");
  const suffix = dot >= 0 ? name.slice(dot).toLowerCase() : "";
  return EXTENSION_LANGUAGES[suffix] || "text";
}

export function languageLabel(language) {
  const key = normalizeLanguage(language);
  return LANGUAGE_LABELS[key] || "Text";
}

function matcherFor(language) {
  let matcher = MATCHERS.get(language);
  if (matcher) return matcher;
  const rules = RULES[language] || [];
  if (!rules.length) {
    matcher = null;
  } else {
    matcher = new RegExp(
      rules.map(([, pattern]) => `(${pattern})`).join("|"),
      "gm",
    );
  }
  MATCHERS.set(language, matcher);
  return matcher;
}

export function tokenizeCode(source, language = "text") {
  const code = String(source ?? "");
  const key = normalizeLanguage(language);
  const rules = RULES[key] || [];
  const matcher = matcherFor(key);
  if (!rules.length || !matcher) return [{ type: "plain", text: code }];

  const segments = [];
  matcher.lastIndex = 0;
  let cursor = 0;
  let match = matcher.exec(code);
  while (match !== null) {
    const token = match[0];
    if (!token) {
      matcher.lastIndex += 1;
      match = matcher.exec(code);
      continue;
    }
    if (match.index > cursor) {
      segments.push({ type: "plain", text: code.slice(cursor, match.index) });
    }
    let tokenClass = "plain";
    for (let index = 0; index < rules.length; index += 1) {
      if (match[index + 1] !== undefined) {
        tokenClass = rules[index][0];
        break;
      }
    }
    segments.push({ type: tokenClass, text: token });
    cursor = match.index + token.length;
    if (matcher.lastIndex <= match.index) matcher.lastIndex = cursor;
    match = matcher.exec(code);
  }
  if (cursor < code.length) {
    segments.push({ type: "plain", text: code.slice(cursor) });
  }
  return segments;
}

export function highlightCode(source, language = "text") {
  return tokenizeCode(source, language)
    .map((segment) =>
      segment.type === "plain"
        ? escapeHtml(segment.text)
        : `<span class="req-tok req-tok--${segment.type}">${escapeHtml(
            segment.text,
          )}</span>`,
    )
    .join("");
}
