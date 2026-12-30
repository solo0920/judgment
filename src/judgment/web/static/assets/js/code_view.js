/* Code preview rendering with line/block analysis and hover explanations. */

import {
  languageLabel,
  normalizeLanguage,
  tokenizeCode,
} from "./code_highlight.js";

const ESCAPES = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ESCAPES[char]);
}

function clip(value, max = 140) {
  const text = String(value || "").replace(/\s+/g, " ").trim();
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

const CLASS_LABELS = {
  python: {
    comment: "註解",
    string: "字串",
    keyword: "關鍵字",
    constant: "常值",
    number: "數字",
    function: "函式／建構子呼叫",
    decorator: "裝飾器",
    operator: "運算子／標點",
  },
  javascript: {
    comment: "註解",
    string: "字串／模板字串",
    keyword: "關鍵字",
    constant: "常值",
    number: "數字",
    function: "函式呼叫",
    property: "屬性名稱",
    operator: "運算子／標點",
  },
  json: {
    property: "物件鍵",
    string: "字串",
    number: "數字",
    constant: "常值",
    operator: "JSON 標點",
  },
  yaml: {
    comment: "註解",
    property: "設定鍵",
    string: "字串",
    constant: "常值",
    number: "數字",
    variable: "變數",
    operator: "YAML 符號",
  },
  toml: {
    comment: "註解",
    heading: "區段標題",
    property: "設定鍵",
    string: "字串",
    constant: "常值",
    number: "數字",
    operator: "TOML 標點",
  },
  markdown: {
    fence: "程式碼圍欄",
    heading: "標題",
    quote: "引用",
    inlinecode: "行內程式碼",
    link: "連結",
    bold: "粗體",
    list: "清單標記",
  },
  bash: {
    comment: "註解",
    string: "字串",
    variable: "變數",
    keyword: "關鍵字",
    number: "數字",
    operator: "Shell 運算子",
  },
  html: {
    comment: "註解",
    doctype: "DOCTYPE 宣告",
    tag: "HTML 標籤",
    attr: "屬性名稱",
    string: "屬性值",
    operator: "HTML 符號",
  },
  css: {
    comment: "註解",
    string: "字串",
    atrule: "At 規則",
    property: "CSS 屬性",
    color: "顏色值",
    number: "數值／單位",
    keyword: "關鍵字",
    function: "CSS 函式",
    operator: "CSS 標點",
  },
  tmdl: {
    comment: "註解",
    string: "字串",
    keyword: "TMDL 關鍵字",
    number: "數字",
    property: "屬性名稱",
  },
  text: {},
};

const CLASS_FALLBACKS = {
  python: {
    comment:
      "Python 註解：以 # 開頭，從 # 到行尾不會被執行，用來補充說明或暫時停用程式。",
    string:
      "Python 字串：以單／雙引號或三引號包住文字；f 前綴可插值、r 前綴為原始字串，三引號常用於 docstring。",
    function:
      "Python 函式或建構子呼叫：名稱後接括號，例如 foo(...)；可能是自訂函式、類別建構子或內建函式。",
    constant:
      "Python 常值：True／False／None 分別代表布林真、布林假與空值。",
    number:
      "Python 數字字面值：整數、浮點數、十六進位／二進位／八進位或科學記號。",
    decorator:
      "Python 裝飾器：以 @ 修飾下方函式或類別，例如 @dataclass、@staticmethod。",
    operator:
      "Python 運算子或標點：用於指派、比較、型別註解、括號分組與區塊結尾。",
  },
  javascript: {
    comment:
      "JavaScript 註解：// 是單行註解，/* ... */ 是跨行註解，不參與執行。",
    string:
      "JavaScript 字串：單引號、雙引號或反引號模板字串；模板字串可用 ${...} 插入變數。",
    function:
      "JavaScript 函式呼叫或建構子：名稱後接括號，例如 foo(...)；也可能是內建 API。",
    constant:
      "JavaScript 常值：true／false／null／undefined／NaN／Infinity。",
    number: "JavaScript 數字字面值：整數、小數、指數或十六進位。",
    property:
      "JavaScript 屬性名稱：位於冒號左側，用於物件字面值或鍵值設定。",
    operator:
      "JavaScript 運算子或標點：用於指派、比較、箭頭函式、括號分組與區塊結尾。",
  },
  json: {
    property:
      "JSON 物件鍵：以雙引號包住，後面接冒號，例如 {\"key\": value}。",
    string: "JSON 字串值：必須使用雙引號包住文字。",
    number: "JSON 數字值：可為整數、小數或科學記號。",
    constant: "JSON 常值：true、false 或 null。",
    operator: "JSON 結構符號：大括號表示物件、中括號表示陣列、逗號分隔項目。",
  },
  yaml: {
    comment: "YAML 註解：以 # 開頭至行尾，不會被解析為設定值。",
    property:
      "YAML 設定鍵：位於冒號左側，使用縮排建立巢狀設定；值可以是純量、清單或物件。",
    string: "YAML 字串值：可用單引號或雙引號包住，避免特殊字元被誤解析。",
    constant: "YAML 布林／空值關鍵字，例如 true、false、null、yes、no。",
    number: "YAML 數字值。",
    variable: "YAML／設定檔中的變數佔位符，例如 ${VAR}。",
    operator: "YAML 特殊符號，例如錨點（&）、別名（*）或區塊標記。",
  },
  toml: {
    comment: "TOML 註解：以 # 開頭至行尾。",
    heading:
      "TOML 區段標題：以 [section] 或 [[array]] 定義設定表，後續鍵值屬於該區段。",
    property: "TOML 設定鍵：以 key = value 語法指派值。",
    string: "TOML 字串值：以單引號或雙引號包住。",
    constant: "TOML 布林值 true／false。",
    number: "TOML 數字值。",
    operator: "TOML 標點：等號、方括號、大括號與逗號。",
  },
  markdown: {
    heading:
      "Markdown 標題：以 1–6 個 # 開頭，# 數量代表標題層級（H1–H6）。",
    fence:
      "Markdown 程式碼圍欄：以三個反引號（```）開始與結束，可標示程式語言。",
    quote: "Markdown 引用：以 > 開頭，常用於引用段落或提示。",
    inlinecode: "Markdown 行內程式碼：以單個反引號包住，保留等寬字體。",
    link: "Markdown 連結：使用 [文字](網址) 語法建立超連結。",
    bold: "Markdown 粗體：使用 **文字** 或 __文字__ 強調內容。",
    list: "Markdown 清單標記：以 -、*、+ 或數字加句點建立項目。",
  },
  bash: {
    comment: "Shell 註解：以 # 開頭，不會被 shell 執行。",
    string:
      "Shell 字串：單引號保留原樣，雙引號允許變數展開與命令替換。",
    variable:
      "Shell 變數：以 $VAR 或 ${VAR} 取值；常用於路徑、參數與環境變數。",
    number: "Shell 數字常值。",
    operator: "Shell 運算子：管線、重新導向、條件與命令串接。",
  },
  html: {
    comment: "HTML 註解：<!-- ... --> 不會顯示在頁面上。",
    doctype: "DOCTYPE 宣告：告訴瀏覽器使用何種 HTML 文件模式。",
    tag: "HTML 標籤：以 <tag> 開始、</tag> 結束，定義文件結構。",
    attr: "HTML 屬性名稱：寫在標籤內，例如 class、href、src。",
    string: "HTML 屬性值：以單引號或雙引號包住。",
    operator: "HTML 符號：標籤、屬性和內容之間的分隔符號。",
  },
  css: {
    comment: "CSS 註解：/* ... */ 不會套用到樣式。",
    string: "CSS 字串值，例如字型名稱或 content 內容。",
    atrule: "CSS At 規則：以 @ 開頭，例如 @media、@import、@keyframes。",
    property:
      "CSS 屬性：位於大括號內，以 property: value 語法宣告樣式。",
    color: "CSS 顏色值：以十六進位表示，例如 #fff 或 #1a2b3c。",
    number: "CSS 數值與單位，例如 16px、1.5rem、50%。",
    keyword: "CSS 關鍵字值，例如 flex、grid、none、auto。",
    function: "CSS 函式，例如 rgb()、calc()、var()。",
    operator: "CSS 標點：選擇器、屬性與值之間的結構符號。",
  },
  tmdl: {
    comment: "TMDL 註解。",
    string: "TMDL 字串。",
    keyword: "TMDL 關鍵字：用於定義語意模型物件（table、column、measure 等）。",
    number: "TMDL 數字。",
    property: "TMDL 屬性名稱。",
  },
  text: {},
};

const PYTHON_KEYWORDS = {
  from: "Python 關鍵字 from：搭配 import 指定來源模組或要匯入的名稱，例如 from pathlib import Path。",
  import: "Python 關鍵字 import：載入模組或名稱，可使用標準庫、第三方套件或專案內模組。",
  def: "Python 關鍵字 def：定義函式；函式主體以縮排界定，可用 return 回傳值。",
  class: "Python 關鍵字 class：定義類別；以縮排容納屬性、方法與巢狀類別。",
  return: "Python 關鍵字 return：從函式傳回值；沒有運算式時傳回 None。",
  yield: "Python 關鍵字 yield：產生器函式的暫停點，逐次產生值給呼叫端。",
  if: "Python 關鍵字 if：條件成立時執行縮排內的程式區塊。",
  elif: "Python 關鍵字 elif：前方 if／elif 條件不成立時，再檢查這個條件。",
  else: "Python 關鍵字 else：條件不成立或迴圈正常結束時執行。",
  for: "Python 關鍵字 for：逐一走訪可迭代物件（list、dict、generator 等）。",
  while: "Python 關鍵字 while：條件維持成立時重複執行縮排內程式。",
  try: "Python 關鍵字 try：標記可能拋出例外的程式區塊，搭配 except／finally。",
  except: "Python 關鍵字 except：捕捉並處理指定型別的例外。",
  finally: "Python 關鍵字 finally：不論是否發生例外都會執行的清理區塊。",
  with: "Python 關鍵字 with：使用 context manager 自動管理資源的進入與釋放。",
  as: "Python 關鍵字 as：為匯入名稱、例外或 with 資源建立別名。",
  raise: "Python 關鍵字 raise：主動拋出例外，中止目前流程並交由上層處理。",
  pass: "Python 關鍵字 pass：不執行任何動作的佔位語句，用於保持區塊完整。",
  break: "Python 關鍵字 break：立即跳出最內層 for／while 迴圈。",
  continue: "Python 關鍵字 continue：跳過本圈剩餘程式，直接進入下一圈。",
  and: "Python 邏輯運算子 and：兩側皆為真時才為真，並回傳其中一個運算元。",
  or: "Python 邏輯運算子 or：任一側為真即為真，可用於提供預設值。",
  not: "Python 邏輯運算子 not：將布林值反轉。",
  in: "Python 關鍵字 in：檢查成員是否存在於容器或可迭代物件，或用於 for 迴圈。",
  is: "Python 關鍵字 is：比較兩個物件是否為同一個物件（身分），不同於 == 值比較。",
  lambda: "Python 關鍵字 lambda：建立簡短的匿名函式，語法為 lambda 參數: 運算式。",
  async: "Python 關鍵字 async：宣告非同步函式或非同步 context manager。",
  await: "Python 關鍵字 await：暫停目前協程，等待非同步工作完成。",
  global: "Python 關鍵字 global：宣告使用模組層級的變數。",
  nonlocal: "Python 關鍵字 nonlocal：宣告使用外層函式的變數。",
  assert: "Python 關鍵字 assert：檢查條件，失敗時拋出 AssertionError。",
  del: "Python 關鍵字 del：刪除名稱、屬性、清單元素或字典鍵。",
  match: "Python 關鍵字 match：結構化模式比對的起點。",
  case: "Python 關鍵字 case：結構化模式比對中的分支。",
};

const JAVASCRIPT_KEYWORDS = {
  const: "JavaScript 關鍵字 const：宣告不可重新指派的區塊層級變數。",
  let: "JavaScript 關鍵字 let：宣告可重新指派的區塊層級變數。",
  var: "JavaScript 關鍵字 var：宣告函式層級變數（較舊語法）。",
  function: "JavaScript 關鍵字 function：定義函式；函式本體以 { } 界定。",
  return: "JavaScript 關鍵字 return：從函式回傳值並結束執行。",
  import: "JavaScript 關鍵字 import：以 ES module 語法載入其他模組。",
  export: "JavaScript 關鍵字 export：將函式、變數或類別匯出給其他模組使用。",
  from: "JavaScript 關鍵字 from：搭配 import／export 指定模組來源。",
  class: "JavaScript 關鍵字 class：定義類別，使用 constructor 與方法封裝行為。",
  extends: "JavaScript 關鍵字 extends：宣告類別繼承另一個類別。",
  new: "JavaScript 關鍵字 new：建立類別或建構子的實例。",
  async: "JavaScript 關鍵字 async：宣告非同步函式，會回傳 Promise。",
  await: "JavaScript 關鍵字 await：等待 Promise 完成，只能在 async 函式內使用。",
  if: "JavaScript 關鍵字 if：條件成立時執行 { } 內的程式。",
  else: "JavaScript 關鍵字 else：條件不成立時執行。",
  for: "JavaScript 關鍵字 for：以計數器或 of／in 走訪迴圈。",
  while: "JavaScript 關鍵字 while：條件成立時重複執行。",
  try: "JavaScript 關鍵字 try：標記可能拋出例外的程式。",
  catch: "JavaScript 關鍵字 catch：捕捉 try 區塊拋出的例外。",
  finally: "JavaScript 關鍵字 finally：無論是否發生例外都會執行。",
  throw: "JavaScript 關鍵字 throw：主動拋出例外或錯誤物件。",
  typeof: "JavaScript 關鍵字 typeof：回傳運算元的型別字串。",
  instanceof: "JavaScript 關鍵字 instanceof：檢查物件是否為某建構子的實例。",
  this: "JavaScript 關鍵字 this：目前函式或方法的執行上下文物件。",
  switch: "JavaScript 關鍵字 switch：依運算式值比對多個 case 分支。",
  case: "JavaScript 關鍵字 case：switch 中的比對分支。",
  break: "JavaScript 關鍵字 break：跳出迴圈或 switch。",
  continue: "JavaScript 關鍵字 continue：跳過本圈剩餘程式。",
  do: "JavaScript 關鍵字 do：搭配 while 的先執行後判斷迴圈。",
};

const LANGUAGE_KEYWORDS = {
  python: PYTHON_KEYWORDS,
  javascript: JAVASCRIPT_KEYWORDS,
};

const PYTHON_BUILTINS = {
  print: "Python 內建函式 print()：將文字輸出到標準輸出，flush=True 可立即刷新緩衝區。",
  len: "Python 內建函式 len()：回傳容器或序列的元素數量。",
  str: "Python 內建型別 str()：建立或轉換為字串。",
  int: "Python 內建型別 int()：建立或轉換為整數。",
  float: "Python 內建型別 float()：建立或轉換為浮點數。",
  bool: "Python 內建型別 bool()：轉換為布林值。",
  dict: "Python 內建型別 dict()：建立字典（鍵值對集合）。",
  list: "Python 內建型別 list()：建立清單。",
  set: "Python 內建型別 set()：建立不重複元素集合。",
  tuple: "Python 內建型別 tuple()：建立不可變的元組。",
  isinstance: "Python 內建函式 isinstance()：檢查物件是否為指定型別或其子類別。",
  iter: "Python 內建函式 iter()：取得可迭代物件的迭代器。",
  range: "Python 內建函式 range()：產生整數序列，常用於 for 迴圈。",
  sum: "Python 內建函式 sum()：加總可迭代物件中的數值。",
  max: "Python 內建函式 max()：取出最大值。",
  min: "Python 內建函式 min()：取出最小值。",
  sorted: "Python 內建函式 sorted()：回傳排序後的新清單。",
  enumerate: "Python 內建函式 enumerate()：同時取得索引與元素。",
  zip: "Python 內建函式 zip()：將多個可迭代物件逐項配對。",
  open: "Python 內建函式 open()：開啟檔案；常搭配 with 確保自動關閉。",
  super: "Python 內建函式 super()：呼叫父類別的實作。",
};

const JS_BUILTINS = {
  console: "JavaScript console 物件：輸出除錯訊息（console.log／warn／error）。",
  JSON: "JavaScript JSON 物件：JSON.parse() 解析、JSON.stringify() 序列化。",
  Math: "JavaScript Math 物件：提供數學常數與函式，例如 Math.floor()。",
  Object: "JavaScript Object 建構子：操作物件鍵值，例如 Object.keys()。",
  Array: "JavaScript Array 建構子：建立或操作陣列。",
  Promise: "JavaScript Promise：表示非同步操作的最終結果，可搭配 await。",
  fetch: "JavaScript fetch()：發送 HTTP 請求並回傳 Promise<Response>。",
};

const OPERATOR_TIPS = {
  "=": "指派運算子：把右側的值指定給左側變數或屬性。",
  "==": "相等比較運算子：比較兩側值是否相等（Python 使用 ==）。",
  "===": "JavaScript 嚴格相等比較：同時比較型別與值，不做型別轉換。",
  "!=": "不等比較運算子：兩側值不相等時為真。",
  "->": "箭頭符號：在 Python 型別註解中表示函式回傳型別；在 JavaScript 可表示箭頭函式。",
  ":": "冒號：在 Python 表示區塊開頭或字典鍵值分隔；在本語言用於對應語法。",
  "(": "左括號：用於函式呼叫、參數列或運算式分組。",
  ")": "右括號：關閉對應的左括號。",
  "[": "左中括號：用於索引、清單／陣列或屬性存取。",
  "{": "左大括號：用於字典、物件、集合或程式碼區塊開始。",
  "}": "右大括號：關閉對應的程式碼或資料區塊。",
  "+": "加號運算子：數值相加或字串／清單串接。",
  "-": "減號運算子：數值相減或表示負數。",
  "*": "星號運算子：乘法；在 Python 也用於 *args／**kwargs 展開。",
  "/": "斜線運算子：除法；在 Python 中 // 為整數除法。",
  "%": "百分比運算子：取餘數或百分比格式化。",
  "**": "雙星號：Python 次方運算，或字典展開語法。",
};

const MARKDOWN_KEYWORDS = {};
const YAML_KEY_HINTS = {
  services: "定義 Docker Compose 服務清單。",
  image: "指定服務使用的容器映像與版本。",
  container_name: "指定容器名稱。",
  ports: "設定主機與容器之間的連接埠映射。",
  volumes: "設定資料磁碟區或主機目錄掛載。",
  environment: "設定容器環境變數。",
  healthcheck: "定義容器健康檢查指令與間隔。",
  restart: "設定容器結束後的重啟策略。",
  depends_on: "宣告服務啟動依賴順序。",
  build: "指定由 Dockerfile 建置映像的設定。",
  deploy: "設定部署資源，例如 GPU 或複本數。",
  networks: "設定服務加入的網路。",
  name: "設定專案或資源名稱。",
};

function tokenTipTitle(language, tokenClass, text) {
  const label = CLASS_LABELS[language]?.[tokenClass] || "語法";
  if (tokenClass === "keyword") {
    return `${languageLabel(language)} 關鍵字 · ${text}`;
  }
  return `${languageLabel(language)} · ${label}`;
}

export function describeToken(rawText, tokenClass, language) {
  const lang = normalizeLanguage(language);
  const text = String(rawText ?? "");
  const cls = String(tokenClass || "plain");
  const name = languageLabel(lang);
  const keywordMap = LANGUAGE_KEYWORDS[lang] || {};
  if (cls === "keyword") {
    const specific = keywordMap[text];
    if (specific) {
      return { title: `${name} 關鍵字 · ${text}`, body: specific };
    }
    return {
      title: tokenTipTitle(lang, cls, text),
      body: CLASS_FALLBACKS[lang]?.[cls] || `${name} 關鍵字。`,
    };
  }
  if (cls === "string" && lang === "python") {
    const stripped = text.trim();
    const prefix = (stripped.match(/^[rRbBuUfF]+/) || [""])[0].toLowerCase();
    const triple = stripped.includes('"""') || stripped.includes("'''");
    const extras = [];
    if (prefix.includes("f")) extras.push("f 前綴代表 f-string，可在字串內插入 {運算式}");
    if (prefix.includes("r")) extras.push("r 前綴代表原始字串，反斜線不轉義");
    if (prefix.includes("b")) extras.push("b 前綴代表 bytes 位元組字串");
    if (triple) extras.push("三引號字串可跨行，常見於 docstring");
    return {
      title: "Python 字串",
      body:
        CLASS_FALLBACKS.python.string +
        (extras.length ? `這一段：${extras.join("；")}。` : ""),
    };
  }
  if (cls === "comment") {
    const marker = text.trim().startsWith("//")
      ? "//"
      : text.trim().startsWith("/*")
        ? "/* ... */"
        : text.trim().startsWith("#")
          ? "#"
          : "註解";
    return {
      title: `${name} 註解（${marker}）`,
      body: CLASS_FALLBACKS[lang]?.comment || `${name} 註解，不會被執行。`,
    };
  }
  if (cls === "function" && lang === "python" && PYTHON_BUILTINS[text]) {
    return { title: `Python 內建 · ${text}`, body: PYTHON_BUILTINS[text] };
  }
  if (cls === "function" && lang === "javascript" && JS_BUILTINS[text]) {
    return { title: `JavaScript 內建 · ${text}`, body: JS_BUILTINS[text] };
  }
  if (cls === "operator" && OPERATOR_TIPS[text]) {
    return {
      title: tokenTipTitle(lang, cls, text),
      body: OPERATOR_TIPS[text],
    };
  }
  if (cls === "property" && lang === "yaml") {
    const hint = YAML_KEY_HINTS[text];
    return {
      title: `YAML 鍵 · ${text}`,
      body: hint
        ? `使用 YAML 的「${text}: value」語法定義設定；${hint}`
        : CLASS_FALLBACKS.yaml.property,
    };
  }
  return {
    title: tokenTipTitle(lang, cls, text),
    body:
      CLASS_FALLBACKS[lang]?.[cls] ||
      `${name} 語法元素（${text || cls}）。`,
  };
}

function indentOf(line) {
  const match = line.match(/^[ \t]*/);
  return (match ? match[0] : "").replace(/\t/g, "    ").length;
}

function findIndentedEnd(lines, start, indent) {
  let end = start;
  for (let index = start + 1; index < lines.length; index += 1) {
    const line = lines[index];
    if (!line.trim()) continue;
    if (indentOf(line) <= indent) break;
    end = index;
  }
  return end;
}

function setLineTip(tips, start, end, tip) {
  for (let index = start; index <= end; index += 1) {
    tips[index + 1] = tip;
  }
}

function extractPythonDocstring(lines, start, end) {
  for (let index = start + 1; index <= Math.min(end, start + 8); index += 1) {
    const trimmed = lines[index].trim();
    if (!trimmed) continue;
    const match = trimmed.match(/^[rRuUbBfF]{0,2}(?:"""|''')([\s\S]*)/);
    if (!match) return "";
    let text = match[1];
    const quote = trimmed.includes('"""') ? '"""' : "'''";
    if (!text.includes(quote)) {
      for (let next = index + 1; next <= end; next += 1) {
        text += ` ${lines[next].trim()}`;
        if (lines[next].includes(quote)) break;
      }
    }
    text = text.replace(/"""|'''/g, "").trim();
    return clip(text, 150);
  }
  return "";
}

function guessPythonPurpose(name) {
  const lower = String(name || "").toLowerCase();
  const rules = [
    ["download", "下載遠端檔案或壓縮檔"],
    ["authenticate", "取得或驗證存取權杖"],
    ["metadata", "查詢遠端檔案的中繼資料"],
    ["headers", "建立 HTTP 請求標頭"],
    ["filename", "整理或清理檔名"],
    ["manifest", "讀寫 manifest 檔案"],
    ["save", "儲存資料"],
    ["write", "寫入資料"],
    ["load", "載入資料"],
    ["read", "讀取資料"],
    ["hash", "計算雜湊值"],
    ["sha", "計算 SHA 雜湊"],
    ["progress", "更新或回報處理進度"],
    ["month", "解析或轉換月份鍵值"],
    ["scan", "掃描檔案或資料"],
    ["prune", "清理舊版本檔案"],
    ["status", "整理目前狀態"],
    ["validate", "驗證資料"],
    ["check", "檢查條件或狀態"],
    ["main", "作為命令列程式入口"],
    ["run", "執行主要流程"],
  ];
  for (const [needle, description] of rules) {
    if (lower.includes(needle)) {
      return `依函式命名推測，這個函式用來${description}。`;
    }
  }
  return "這個函式封裝一段可重複呼叫的邏輯。";
}

function analyzePython(lines, tips) {
  let index = 0;
  while (index < lines.length) {
    if (indentOf(lines[index]) === 0 && /^(?:import |from )/.test(lines[index])) {
      let end = index;
      while (end + 1 < lines.length) {
        if (indentOf(lines[end + 1]) === 0 && /^(?:import |from )/.test(lines[end + 1])) {
          end += 1;
        } else if (
          !lines[end + 1].trim() &&
          /^(?:import |from )/.test(lines[end + 2] || "")
        ) {
          end += 1;
        } else {
          break;
        }
      }
      const modules = [
        ...new Set(
          lines
            .slice(index, end + 1)
            .map((line) => {
              const match = line.match(/^(?:from|import)\s+([A-Za-z0-9_.]+)/);
              return match ? match[1] : "";
            })
            .filter(Boolean),
        ),
      ];
      const future = lines.slice(index, end + 1).join(" ").includes("__future__");
      setLineTip(tips, index, end, {
        title: "Python 匯入區塊",
        body: `使用 Python import／from … import 語法載入 ${modules.length} 個模組（${modules.slice(0, 5).join("、")}${modules.length > 5 ? "…" : ""}）${future ? "；其中 __future__ 用來啟用新版語法" : ""}。`,
      });
      index = end + 1;
      continue;
    }
    index += 1;
  }

  index = 0;
  while (index < lines.length) {
    if (indentOf(lines[index]) === 0 && /^[A-Z][A-Z0-9_]*\s*(?::[^=]+)?=/.test(lines[index])) {
      let end = index;
      while (
        end + 1 < lines.length &&
        indentOf(lines[end + 1]) === 0 &&
        /^[A-Z][A-Z0-9_]*\s*(?::[^=]+)?=/.test(lines[end + 1])
      ) {
        end += 1;
      }
      const names = lines
        .slice(index, end + 1)
        .map((line) => (line.match(/^([A-Z][A-Z0-9_]*)/) || [])[1])
        .filter(Boolean);
      setLineTip(tips, index, end, {
        title: "Python 模組常數區塊",
        body: `以全大寫命名慣例定義 ${names.length} 個模組層級常數／設定值（${names.slice(0, 4).join("、")}${names.length > 4 ? "…" : ""}），通常在模組載入時建立並供後續程式共用。`,
      });
      index = end + 1;
      continue;
    }
    index += 1;
  }

  const compoundTips = {
    if: "Python 條件判斷區塊（if）：條件成立時執行縮排內程式；可搭配 elif／else。",
    elif: "Python 條件判斷區塊（elif）：前方條件不成立時再檢查這個條件。",
    else: "Python else 區塊：前方條件不成立或迴圈正常結束時執行。",
    for: "Python for 迴圈區塊：逐一走訪可迭代物件（list、dict、generator 等）。",
    while: "Python while 迴圈區塊：條件成立時重複執行縮排內程式。",
    with: "Python with 區塊：使用 context manager 自動管理資源的取得與釋放。",
    try: "Python try 區塊：監控可能發生例外的程式，由 except／finally 處理。",
    except: "Python except 區塊：捕捉並處理指定型別的例外。",
    finally: "Python finally 區塊：無論是否發生例外都會執行，常用於清理資源。",
  };
  lines.forEach((line, lineIndex) => {
    const match = line.match(/^(\s*)(if|elif|else|for|while|with|try|except|finally)\b/);
    if (!match) return;
    const indent = indentOf(line);
    const end = findIndentedEnd(lines, lineIndex, indent);
    const keyword = match[2];
    setLineTip(tips, lineIndex, end, {
      title: `Python ${keyword} 區塊`,
      body: compoundTips[keyword],
    });
  });
  lines.forEach((line, lineIndex) => {
    if (
      /^(\s*)if\s+__name__\s*==\s*['"]__main__['"]\s*:/.test(line)
    ) {
      const end = findIndentedEnd(lines, lineIndex, indentOf(line));
      setLineTip(tips, lineIndex, end, {
        title: "Python 程式入口判斷",
        body: "使用 if __name__ == \"__main__\" 判斷：只有直接執行這個檔案時才會進入區塊，通常用來呼叫 main() 或啟動 CLI。",
      });
    }
  });

  const callableBlocks = [];
  lines.forEach((line, lineIndex) => {
    const classMatch = line.match(/^(\s*)class\s+([A-Za-z_]\w*)/);
    if (classMatch) {
      callableBlocks.push({
        kind: "class",
        name: classMatch[2],
        start: lineIndex,
        indent: indentOf(line),
      });
      return;
    }
    const defMatch = line.match(/^(\s*)(async\s+)?def\s+([A-Za-z_]\w*)\s*\(/);
    if (defMatch) {
      callableBlocks.push({
        kind: "def",
        name: defMatch[3],
        isAsync: Boolean(defMatch[2]),
        start: lineIndex,
        indent: indentOf(line),
      });
    }
  });
  callableBlocks.sort((a, b) => a.start - b.start);
  callableBlocks.forEach((block) => {
    const end = findIndentedEnd(lines, block.start, block.indent);
    const doc = extractPythonDocstring(lines, block.start, end);
    let tip;
    if (block.kind === "class") {
      const head = lines[block.start].match(/class\s+[A-Za-z_]\w*\s*(?:\(([^)]*)\))?/);
      const bases = (head && head[1] ? head[1].trim() : "").replace(/\s+/g, " ");
      tip = {
        title: `Python 類別區塊 · ${block.name}`,
        body: `使用 Python class 語法定義類別 ${block.name}${bases ? `（繼承 ${clip(bases, 60)}）` : ""}；以縮排與方法封裝狀態。${doc ? `docstring 說明：${doc}` : ""}`,
      };
    } else {
      const signature = clip(
        lines.slice(block.start, Math.min(end + 1, block.start + 8)).join(" "),
        120,
      );
      tip = {
        title: `Python 函式區塊 · ${block.isAsync ? "async def" : "def"} ${block.name}`,
        body: `使用 Python ${block.isAsync ? "async def" : "def"} 語法定義函式 ${block.name}（${signature}）；主體以縮排與 return 界定。${doc ? `docstring 說明：${doc}` : guessPythonPurpose(block.name)}`,
      };
    }
    let start = block.start;
    while (
      start > 0 &&
      lines[start - 1].trim().startsWith("@") &&
      indentOf(lines[start - 1]) === block.indent
    ) {
      start -= 1;
    }
    setLineTip(tips, start, end, tip);
  });
}

function stripJsNoise(line) {
  return String(line || "")
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .replace(/\/\/.*$/, " ")
    .replace(/`(?:\\.|[^`\\])*`/g, " ")
    .replace(/"(?:\\.|[^"\\])*"/g, " ")
    .replace(/'(?:\\.|[^'\\])*'/g, " ");
}

function jsBraceDelta(line) {
  const cleaned = stripJsNoise(line);
  let delta = 0;
  for (const char of cleaned) {
    if (char === "{") delta += 1;
    else if (char === "}") delta -= 1;
  }
  return delta;
}

function findJsBraceEnd(lines, start) {
  let depth = 0;
  let seenBrace = false;
  const maxLookahead = Math.min(lines.length, start + 8);
  for (let index = start; index < lines.length; index += 1) {
    const cleaned = stripJsNoise(lines[index]);
    if (cleaned.includes("{")) seenBrace = true;
    depth += jsBraceDelta(lines[index]);
    if (seenBrace && depth <= 0) return index;
    if (!seenBrace && index >= maxLookahead) return start;
  }
  return start;
}

function analyzeJavaScript(lines, tips) {
  let index = 0;
  while (index < lines.length) {
    if (/^\s*import\b/.test(lines[index])) {
      let end = index;
      while (end + 1 < lines.length && /^\s*import\b/.test(lines[end + 1])) {
        end += 1;
      }
      setLineTip(tips, index, end, {
        title: "JavaScript 匯入區塊",
        body: "使用 ES module 的 import 語法載入其他檔案提供的函式、元件或常數；打包工具會依賴關係將模組合併。",
      });
      index = end + 1;
      continue;
    }
    index += 1;
  }

  const controls = {
    if: "JavaScript 條件判斷區塊（if）：條件成立時執行 { } 內程式。",
    for: "JavaScript for 迴圈區塊：重複執行 { } 內程式，常用於走訪陣列或物件。",
    while: "JavaScript while 迴圈區塊：條件成立時重複執行。",
    switch: "JavaScript switch 區塊：依值比對 case 分支。",
    try: "JavaScript try 區塊：監控可能拋出例外的程式，搭配 catch／finally。",
    do: "JavaScript do…while 迴圈：先執行一次再檢查條件。",
  };
  lines.forEach((line, lineIndex) => {
    const match = stripJsNoise(line).match(/^\s*(if|for|while|switch|try|do)\b/);
    if (!match) return;
    const end = findJsBraceEnd(lines, lineIndex);
    if (end === lineIndex && !stripJsNoise(line).includes("{")) return;
    setLineTip(tips, lineIndex, end, {
      title: `JavaScript ${match[1]} 區塊`,
      body: controls[match[1]],
    });
  });

  const blocks = [];
  lines.forEach((line, lineIndex) => {
    const clean = stripJsNoise(line);
    let match = clean.match(
      /^\s*(?:export\s+)?(?:default\s+)?(?:async\s+)?function\s*\*?\s*([A-Za-z_$][\w$]*)\s*\(/,
    );
    if (match) {
      blocks.push({ kind: "函式", name: match[1], start: lineIndex });
      return;
    }
    match = clean.match(/^\s*(?:export\s+)?(?:default\s+)?class\s+([A-Za-z_$][\w$]*)/);
    if (match) {
      blocks.push({ kind: "類別", name: match[1], start: lineIndex });
      return;
    }
    match = clean.match(
      /^\s*(?:export\s+)?(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?(?:function\b|\([^)]*\)\s*=>|[A-Za-z_$][\w$]*\s*=>)/,
    );
    if (match) {
      blocks.push({ kind: "箭頭函式／函式運算式", name: match[1], start: lineIndex });
    }
  });
  blocks.forEach((block) => {
    const end = findJsBraceEnd(lines, block.start);
    setLineTip(tips, block.start, end, {
      title: `JavaScript ${block.kind}區塊 · ${block.name}`,
      body: `使用 JavaScript ${block.kind}語法與 { } 界定 ${block.name} 區塊；可封裝邏輯、接收參數並回傳結果。`,
    });
  });
}

const MARKDOWN_KEYWORD_LABELS = {
  fence: "以三個反引號圍住程式碼，可標示語言並保留原始排版。",
  heading: "以 # 數量表示標題層級（H1–H6）。",
  quote: "以 > 標示引用段落。",
  inlinecode: "以反引號包住行內程式碼、指令或檔名。",
  link: "使用 [文字](網址) 建立連結。",
  bold: "使用 **文字** 或 __文字__ 標示強調。",
  list: "以 -、*、+ 或數字加句點建立清單。",
};

function analyzeMarkdown(lines, tips) {
  const headings = [];
  lines.forEach((line, index) => {
    const match = line.match(/^(#{1,6})\s+(.+?)\s*#*\s*$/);
    if (match) {
      headings.push({ index, level: match[1].length, title: match[2].trim() });
    }
  });
  headings.forEach((heading, order) => {
    let end = lines.length - 1;
    for (let next = order + 1; next < headings.length; next += 1) {
      if (headings[next].level <= heading.level) {
        end = headings[next].index - 1;
        break;
      }
    }
    setLineTip(tips, heading.index, end, {
      title: `Markdown H${heading.level} 章節 · ${clip(heading.title, 36)}`,
      body: `使用 ${"#".repeat(heading.level)} 標題語法建立第 ${heading.level} 層章節「${clip(heading.title, 50)}」，涵蓋第 ${heading.index + 1}–${end + 1} 行。`,
    });
  });

  let fenceStart = -1;
  let fenceLang = "";
  lines.forEach((line, index) => {
    const match = line.match(/^\s*```\s*([A-Za-z0-9_+-]*)/);
    if (!match) return;
    if (fenceStart < 0) {
      fenceStart = index;
      fenceLang = match[1] || "";
    } else {
      setLineTip(tips, fenceStart, index, {
        title: `Markdown 程式碼區塊${fenceLang ? `（${fenceLang}）` : ""}`,
        body: "以三個反引號（```）圍住原始程式碼，內容不解析 Markdown；可標示語言並保留縮排與換行。",
      });
      fenceStart = -1;
      fenceLang = "";
    }
  });

  let index = 0;
  while (index < lines.length) {
    if (/^\s*>/.test(lines[index])) {
      let end = index;
      while (end + 1 < lines.length && /^\s*>/.test(lines[end + 1])) end += 1;
      setLineTip(tips, index, end, {
        title: "Markdown 引用區塊（blockquote）",
        body: "使用 > 語法標示引用段落，常用於提示、引言或補充說明。",
      });
      index = end + 1;
      continue;
    }
    index += 1;
  }
}

function analyzeYaml(lines, tips) {
  lines.forEach((line, index) => {
    if (!line.trim() || line.trim().startsWith("#")) return;
    const match = line.match(/^([ \t]*)([A-Za-z0-9_.-]+):(?:\s|$)/);
    if (!match) return;
    const indent = indentOf(line);
    const end = findIndentedEnd(lines, index, indent);
    const key = match[2];
    const hint = YAML_KEY_HINTS[key];
    setLineTip(tips, index, end, {
      title: `YAML 鍵 · ${key}`,
      body: hint
        ? `使用 YAML 的「${key}: value」語法定義設定；${hint}`
        : `使用 YAML 的「${key}: value」語法與縮排定義巢狀設定；縮排越深代表越內層。`,
    });
  });
}

function analyzeToml(lines, tips) {
  lines.forEach((line, index) => {
    const match = line.match(/^\s*\[\[?([^\]]+)\]\]?/);
    if (!match) return;
    let end = lines.length - 1;
    for (let next = index + 1; next < lines.length; next += 1) {
      if (/^\s*\[\[?[^\]]+\]\]?/.test(lines[next])) {
        end = next - 1;
        break;
      }
    }
    setLineTip(tips, index, end, {
      title: `TOML 區段 · ${match[1]}`,
      body: `使用 TOML 的 [section] 語法定義設定表；其下的 key = value 都屬於這個區段。`,
    });
  });
}

function analyzeCss(lines, tips) {
  let index = 0;
  while (index < lines.length) {
    if (!lines[index].includes("{")) {
      index += 1;
      continue;
    }
    const selector = stripJsNoise(lines[index].slice(0, lines[index].indexOf("{")))
      .trim();
    let depth = 0;
    let end = index;
    for (let next = index; next < lines.length; next += 1) {
      const cleaned = stripJsNoise(lines[next]);
      for (const char of cleaned) {
        if (char === "{") depth += 1;
        else if (char === "}") depth -= 1;
      }
      if (depth <= 0) {
        end = next;
        break;
      }
    }
    if (selector) {
      setLineTip(tips, index, end, {
        title: `${selector.startsWith("@") ? "CSS At 規則" : "CSS 規則區塊"} · ${clip(selector, 60)}`,
        body: `使用 CSS 選擇器與 { } 宣告區塊；內部 property: value 設定樣式，套用到符合選擇器的元素。`,
      });
    }
    index = end + 1;
  }
}

function analyzeBash(lines, tips) {
  const blockMap = {
    if: { close: "fi", title: "Shell if 條件區塊", body: "依條件執行不同指令分支，以 fi 結束。" },
    for: { close: "done", title: "Shell for 迴圈區塊", body: "逐一走訪清單或範圍，以 done 結束。" },
    while: { close: "done", title: "Shell while 迴圈區塊", body: "條件成立時重複執行，以 done 結束。" },
    case: { close: "esac", title: "Shell case 分支區塊", body: "依樣式比對多個分支，以 esac 結束。" },
  };
  lines.forEach((line, index) => {
    const func = line.match(/^\s*(?:function\s+)?([A-Za-z_]\w*)\s*\(\)\s*\{?/);
    if (func) {
      let depth = 0;
      let seen = false;
      let end = index;
      for (let next = index; next < lines.length; next += 1) {
        const cleaned = stripJsNoise(lines[next]);
        for (const char of cleaned) {
          if (char === "{") {
            depth += 1;
            seen = true;
          } else if (char === "}") {
            depth -= 1;
          }
        }
        if (seen && depth <= 0) {
          end = next;
          break;
        }
      }
      setLineTip(tips, index, end, {
        title: `Shell 函式區塊 · ${func[1]}`,
        body: `使用 Shell 函式語法（${func[1]}() { ... }）封裝可重複呼叫的指令；以 { } 界定範圍。`,
      });
      return;
    }
    const control = line.match(/^\s*(if|for|while|case)\b/);
    if (!control) return;
    const info = blockMap[control[1]];
    let end = index;
    for (let next = index; next < lines.length; next += 1) {
      if (new RegExp(`\\b${info.close}\\b`).test(lines[next])) {
        end = next;
        break;
      }
    }
    setLineTip(tips, index, end, {
      title: info.title,
      body: info.body,
    });
  });
}

export function buildLineTips(lines, language) {
  const lang = normalizeLanguage(language);
  const tips = {};
  if (lang === "python") analyzePython(lines, tips);
  else if (lang === "javascript") analyzeJavaScript(lines, tips);
  else if (lang === "markdown") analyzeMarkdown(lines, tips);
  else if (lang === "yaml") analyzeYaml(lines, tips);
  else if (lang === "toml") analyzeToml(lines, tips);
  else if (lang === "css") analyzeCss(lines, tips);
  else if (lang === "bash") analyzeBash(lines, tips);
  return tips;
}

function splitSegmentsIntoLines(segments) {
  const lines = [[]];
  segments.forEach((segment) => {
    const parts = String(segment.text).split("\n");
    parts.forEach((part, index) => {
      if (index > 0) lines.push([]);
      const text = part.replace(/\r$/, "");
      if (text) lines[lines.length - 1].push({ type: segment.type, text });
    });
  });
  return lines;
}

function renderSegments(segments) {
  return segments
    .map((segment) =>
      segment.type === "plain"
        ? escapeHtml(segment.text)
        : `<span class="req-tok req-tok--${segment.type}">${escapeHtml(
            segment.text,
          )}</span>`,
    )
    .join("");
}

export function renderCodeView(source, language = "text") {
  const lang = normalizeLanguage(language);
  let text = String(source ?? "");
  if (text.endsWith("\n")) text = text.slice(0, -1);
  const rawLines = text.split(/\r?\n/);
  const lineSegments = splitSegmentsIntoLines(tokenizeCode(text, lang));
  while (lineSegments.length < rawLines.length) lineSegments.push([]);
  while (lineSegments.length > rawLines.length) lineSegments.pop();
  const lineTips = buildLineTips(rawLines, lang);
  const html = lineSegments
    .map((segments, index) => {
      const lineNumber = index + 1;
      const hasTip = Boolean(lineTips[lineNumber]);
      return `<span class="req-code-line${
        hasTip ? " has-block-tip" : ""
      }" data-line="${lineNumber}">${renderSegments(segments)}</span>`;
    })
    .join("");
  return { html, lineTips, lineCount: rawLines.length };
}
