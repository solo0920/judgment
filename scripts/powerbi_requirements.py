#!/usr/bin/env python3
"""Build the Power BI snapshot for the AI engineer requirements report.

Reads the Judgment web app's requirements page
(``src/judgment/web/static/assets/js/pages/requirements.js``) and writes
``build/powerbi/snapshot.json`` with the Role / Feature / FeatureLocation
tables plus the static ProductModule / TechStack tables.

The report is intentionally small (5 tables, ~70 rows) so Power BI Desktop
opens and refreshes quickly.  Run from the repository root:

    python scripts/powerbi_requirements.py
"""

from __future__ import annotations

import argparse
import json
import re
from datetime import datetime, timezone
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
DEFAULT_SOURCE = (
    REPO_ROOT
    / "src"
    / "judgment"
    / "web"
    / "static"
    / "assets"
    / "js"
    / "pages"
    / "requirements.js"
)
DEFAULT_OUT = REPO_ROOT / "build" / "powerbi" / "snapshot.json"

ROLE_ACCENTS = {
    "knowledge-graph": "#0070F3",
    "ai-engineer": "#635BFF",
    "full-stack": "#0D9488",
    "frontend-ux": "#D97757",
}

# The web app still points at the retired OneDrive PBIP; the report shows the
# current local workspace path instead.
POWERBI_LOCATION_LABEL = "MSI 筆電 › 本機工作目錄 judgment.pbip"
POWERBI_LOCATION_DESCRIPTION = (
    "在 MSI Windows 筆電開啟本機工作目錄的 judgment.pbip（Power BI Desktop 專案）。"
)

PRODUCT_MODULES = [
    ("m01", "法規下載模組", "資料工程", "資料層", "下載法律／命令 ZIP、驗證結構、保存原始 Parquet 與版本化 PostgreSQL 資料。", 1),
    ("m02", "判決下載與金融法規篩選", "資料工程", "資料層", "備份司法院原始 JSON Parquet，依金融法規清單篩選並匯入 PostgreSQL。", 2),
    ("m03", "資料庫查詢與 Schema 瀏覽", "資料工程", "資料層", "以模糊多條件查詢法規／判決，並瀏覽資料表 Schema、預覽與匯出。", 3),
    ("m04", "資料品質檢查", "資料工程", "資料層", "以 DuckDB 掃描原始判決 Parquet，檢查重複、缺漏與分布統計。", 4),
    ("m05", "題庫與 RAG Benchmark", "AI／評測", "評測層", "管理題庫與 suite，執行 benchmark、模型比較、LLM judge 與品質指標。", 5),
    ("m06", "版本化判決向量索引", "AI／檢索", "檢索層", "建立版本化判決 Qdrant collection，支援 alias 切換、驗證與 rollback。", 6),
    ("m07", "法規／命令條文向量索引", "AI／檢索", "檢索層", "建立法規與命令條文向量索引，支援法規優先題型與混合檢索。", 7),
    ("m08", "RAG 提問與引用驗證", "AI／應用", "應用層", "本地 LLM 產生有引用依據的回答，驗證引用編號並回傳判決／法規卡片。", 8),
    ("m09", "Neo4j 引用圖譜與本體搜尋", "知識圖譜", "圖譜層", "投影 Law／Article／Judgment 引用圖譜，支援條文共引與 2 層關聯探索。", 9),
    ("m10", "Web 主控台", "平台介面", "介面層", "FastAPI + Vanilla JS SPA，整合處理、品質、知識圖譜、效能與系統狀態。", 10),
    ("m11", "Power BI 角色能力儀表板", "BI 視覺化", "BI 層", "以 PBIP 呈現四角色功能地圖、入口清單、平台模組與技術棧。", 11),
]

TECH_STACK = [
    ("t01", "資料庫", "PostgreSQL", "儲存法規版本、判決、條文、處理紀錄與索引版本中繼資料", 1),
    ("t02", "向量資料庫", "Qdrant", "版本化判決（judgments_v005）與法規條文（legal_articles_v007）向量索引", 2),
    ("t03", "圖資料庫", "Neo4j", "Law／Article／Judgment 引用圖譜與 2 層關聯查詢", 3),
    ("t04", "分析引擎", "DuckDB", "掃描原始判決 Parquet，執行資料品質檢查與統計", 4),
    ("t05", "儲存格式", "Parquet", "不可變原始資料備份與資料湖快照（判決 45GB／法規 0.29GB）", 5),
    ("t06", "後端服務", "Python / FastAPI", "REST API 171 端點、RAG 管線與 Web 主控台服務", 6),
    ("t07", "前端介面", "Vanilla JS SPA", "無框架主控台、互動知識圖譜與 ECharts／vis-network 視覺套件", 7),
    ("t08", "模型服務", "llama-server / Ollama", "本地 LLM gemma3:4b、Embedding bge-m3、Reranker bge-reranker-v2-m3", 8),
    ("t09", "BI 報表", "Power BI（PBIP / TMDL / PBIR）", "AI 工程師職務需求儀表板：6 頁、5 張內嵌資料表（Role／Feature／FeatureLocation／ProductModule／TechStack）", 9),
]


def _extract_block(text: str, marker: str, open_ch: str, close_ch: str) -> str:
    start = text.index(marker)
    i = text.index(open_ch, start)
    depth = 0
    in_str = False
    esc = False
    for k in range(i, len(text)):
        ch = text[k]
        if in_str:
            if esc:
                esc = False
            elif ch == "\\":
                esc = True
            elif ch == '"':
                in_str = False
        else:
            if ch == '"':
                in_str = True
            elif ch == open_ch:
                depth += 1
            elif ch == close_ch:
                depth -= 1
                if depth == 0:
                    return text[i : k + 1]
    raise ValueError(f"unterminated block after {marker!r}")


def _js_to_json(block: str) -> str:
    """Convert a JSON-like JS object/array literal (unquoted keys, trailing commas)."""
    out: list[str] = []
    i = 0
    n = len(block)
    in_str = False
    while i < n:
        ch = block[i]
        if in_str:
            out.append(ch)
            if ch == "\\" and i + 1 < n:
                out.append(block[i + 1])
                i += 2
                continue
            if ch == '"':
                in_str = False
            i += 1
            continue
        if ch == '"':
            in_str = True
            out.append(ch)
            i += 1
            continue
        if ch.isalpha() or ch == "_":
            j = i
            while j < n and (block[j].isalnum() or block[j] in "_$"):
                j += 1
            word = block[i:j]
            k = j
            while k < n and block[k] in " \t\r\n":
                k += 1
            if k < n and block[k] == ":" and word not in ("true", "false", "null"):
                out.append('"' + word + '"')
            else:
                out.append(word)
            i = j
            continue
        out.append(ch)
        i += 1
    text = "".join(out)
    text = re.sub(r",(\s*[}\]])", r"\1", text)
    return text


def parse_requirements(source: Path) -> tuple[list[dict], dict[str, str]]:
    text = source.read_text(encoding="utf-8")
    roles_block = _extract_block(text, "REQUIREMENT_ROLES", "[", "]")
    desc_block = _extract_block(text, "REQUIREMENT_LOCATION_DESCRIPTIONS", "{", "}")
    roles = json.loads(_js_to_json(roles_block))
    descriptions = json.loads(_js_to_json(desc_block))
    return roles, descriptions


def _location_kind(label: str, href: str) -> str:
    if label.startswith("MSI 筆電"):
        return "Power BI 專案"
    if href:
        return "網站功能"
    return "UI 元件"


def _location_area(label: str) -> str:
    return label.split(" › ", 1)[0] if " › " in label else label


def build_rows(roles: list[dict], descriptions: dict[str, str]) -> dict[str, list[dict]]:
    role_rows: list[dict] = []
    feature_rows: list[dict] = []
    location_rows: list[dict] = []
    loc_sort = 0
    for role_pos, role in enumerate(roles, 1):
        role_id = role["id"]
        role_rows.append(
            {
                "RoleId": role_id,
                "RoleIndex": role.get("index", f"{role_pos:02d}"),
                "RoleShort": role.get("navLabel", role_id),
                "RoleName": role.get("navLabel", role_id),
                "RoleTitle": role.get("title", ""),
                "RoleScope": role.get("scope", ""),
                "RoleEyebrow": role.get("eyebrow", ""),
                "RoleRoles": "、".join(role.get("roles", [])),
                "AccentColor": ROLE_ACCENTS.get(role_id, "#0070F3"),
                "SortOrder": role_pos,
            }
        )
        for feat_pos, feature in enumerate(role.get("features", []), 1):
            feature_id = f"{role_id}-f{feat_pos:02d}"
            feature_rows.append(
                {
                    "FeatureId": feature_id,
                    "RoleId": role_id,
                    "FeatureOrder": f"{feat_pos:02d}",
                    "FeatureName": feature.get("name", ""),
                    "FeatureDescription": feature.get("description", ""),
                    "SortOrder": role_pos * 100 + feat_pos,
                }
            )
            for loc_pos, loc in enumerate(feature.get("locations", []), 1):
                label = loc.get("label", "")
                href = loc.get("href", "") or ""
                description = descriptions.get(label, f"前往 {label}")
                if label.startswith("MSI 筆電"):
                    label = POWERBI_LOCATION_LABEL
                    description = POWERBI_LOCATION_DESCRIPTION
                loc_sort += 1
                location_rows.append(
                    {
                        "LocationId": f"{feature_id}-l{loc_pos:02d}",
                        "FeatureId": feature_id,
                        "LocationLabel": label,
                        "LocationArea": _location_area(label),
                        "LocationKind": _location_kind(label, href),
                        "LocationHref": href,
                        "LocationDescription": description,
                        "SortOrder": loc_sort,
                    }
                )
    module_rows = [
        {
            "ModuleId": mid,
            "ModuleName": name,
            "Category": category,
            "Stage": stage,
            "Description": desc,
            "SortOrder": sort,
        }
        for mid, name, category, stage, desc, sort in PRODUCT_MODULES
    ]
    tech_rows = [
        {
            "TechId": tid,
            "Layer": layer,
            "Technology": tech,
            "Purpose": purpose,
            "SortOrder": sort,
        }
        for tid, layer, tech, purpose, sort in TECH_STACK
    ]
    return {
        "Role": role_rows,
        "Feature": feature_rows,
        "FeatureLocation": location_rows,
        "ProductModule": module_rows,
        "TechStack": tech_rows,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", default=str(DEFAULT_SOURCE))
    parser.add_argument("--out", default=str(DEFAULT_OUT))
    args = parser.parse_args()

    source = Path(args.source)
    if not source.is_file():
        raise SystemExit(f"requirements source not found: {source}")
    roles, descriptions = parse_requirements(source)
    rows = build_rows(roles, descriptions)
    now = datetime.now(timezone.utc)
    snapshot = {
        "snapshot_at": now.isoformat(),
        "snapshot_local": now.astimezone().strftime("%Y-%m-%d %H:%M"),
        "source": str(source),
        "rows": rows,
    }
    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(snapshot, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    counts = ", ".join(f"{name}={len(items)}" for name, items in rows.items())
    print(f"[requirements] source={source}")
    print(f"[requirements] wrote {out} ({counts})")


if __name__ == "__main__":
    main()
