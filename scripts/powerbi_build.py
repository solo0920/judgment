#!/usr/bin/env python3
"""Build the Judgment AI-engineer requirements PBIP from a snapshot.

The report is intentionally small: 5 embedded tables (Role, Feature,
FeatureLocation, ProductModule, TechStack), 9 measures and 6 pages.  It is
built from ``powerbi/skeleton`` plus ``snapshot.json`` produced by
``scripts/powerbi_requirements.py``.

Usage:
    python scripts/powerbi_build.py --snapshot build/powerbi/snapshot.json \
        --skeleton powerbi/skeleton --out build/powerbi/pbip
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import shutil
import uuid
from collections import Counter
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
DEFAULT_SNAPSHOT = REPO_ROOT / "build" / "powerbi" / "snapshot.json"
DEFAULT_OUT = REPO_ROOT / "build" / "powerbi" / "pbip"
DEFAULT_SKELETON = REPO_ROOT / "powerbi" / "skeleton"

PAGE_TOTAL = 6

# ---------------------------------------------------------------------------
# Data model: labels, measures, formats
# ---------------------------------------------------------------------------

COLUMN_LABELS: dict[str, dict[str, str]] = {
    "Role": {
        "RoleId": "角色代碼",
        "RoleIndex": "角色序號",
        "RoleShort": "角色簡稱",
        "RoleName": "角色名稱",
        "RoleTitle": "角色職稱",
        "RoleScope": "角色範圍",
        "RoleEyebrow": "角色眉標",
        "RoleRoles": "職務列表",
        "AccentColor": "主題色",
        "SortOrder": "排序",
    },
    "Feature": {
        "FeatureId": "功能代碼",
        "RoleId": "角色代碼",
        "FeatureOrder": "功能序號",
        "FeatureName": "功能名稱",
        "FeatureDescription": "功能說明",
        "SortOrder": "排序",
    },
    "FeatureLocation": {
        "LocationId": "入口代碼",
        "FeatureId": "功能代碼",
        "LocationLabel": "入口位置",
        "LocationArea": "平台場域",
        "LocationKind": "入口類型",
        "LocationHref": "入口連結",
        "LocationDescription": "入口說明",
        "SortOrder": "排序",
    },
    "ProductModule": {
        "ModuleId": "模組代碼",
        "ModuleName": "模組名稱",
        "Category": "模組分類",
        "Stage": "平台階段",
        "Description": "模組說明",
        "SortOrder": "排序",
    },
    "TechStack": {
        "TechId": "技術代碼",
        "Layer": "平台層",
        "Technology": "技術名稱",
        "Purpose": "用途",
        "SortOrder": "排序",
    },
}

MEASURES: dict[str, list[tuple[str, str, str | None]]] = {
    "Role": [
        ("角色數", "COUNTROWS('Role')", "#,##0"),
        ("功能數", "COUNTROWS('Feature')", "#,##0"),
        ("功能入口數", "COUNTROWS('FeatureLocation')", "#,##0"),
        (
            "網站入口數",
            "COUNTROWS(FILTER('FeatureLocation', 'FeatureLocation'[入口連結] <> \"\"))",
            "#,##0",
        ),
        (
            "平台場域數",
            "DISTINCTCOUNT('FeatureLocation'[平台場域])",
            "#,##0",
        ),
        (
            "具入口功能數",
            "COUNTROWS(FILTER('Feature', CALCULATE(COUNTROWS('FeatureLocation')) > 0))",
            "#,##0",
        ),
        ("入口覆蓋率", "DIVIDE([具入口功能數], [功能數])", "0.0%"),
        ("平台模組數", "COUNTROWS('ProductModule')", "#,##0"),
        ("技術項目數", "COUNTROWS('TechStack')", "#,##0"),
    ],
}

PERCENT_MEASURES = {"入口覆蓋率"}

# ---------------------------------------------------------------------------
# TMDL generation
# ---------------------------------------------------------------------------

PBIP = DEFAULT_OUT


def lineage(key: str) -> str:
    return str(uuid.uuid5(uuid.NAMESPACE_URL, f"judgment-requirements:{key}"))


def m_string(value: str) -> str:
    if "#(" in value:
        raise SystemExit(f"unsupported M escape sequence in value: {value[:60]!r}")
    value = (
        value.replace("\r", "#(cr)")
        .replace("\n", "#(lf)")
        .replace("\t", "#(tab)")
    )
    return '"' + value.replace('"', '""') + '"'


def m_number(value: float) -> str:
    if value != value or value in (float("inf"), float("-inf")):
        raise SystemExit("non-finite float in snapshot")
    s = format(value, ".12f").rstrip("0")
    if s.endswith("."):
        s += "0"
    if "." not in s:
        s += ".0"
    if s.startswith("."):
        s = "0" + s
    elif s.startswith("-."):
        s = "-0" + s[1:]
    return s


def m_value(value) -> str:
    if isinstance(value, bool):
        return "true" if value else "false"
    if isinstance(value, int):
        return str(value)
    if isinstance(value, float):
        return m_number(value)
    return m_string(str(value))


def col_specs(value) -> tuple[str, str]:
    """Return (TMDL dataType, M type) for a snapshot value."""
    if isinstance(value, bool):
        return ("boolean", "Logical.Type")
    if isinstance(value, int):
        return ("int64", "Int64.Type")
    if isinstance(value, float):
        return ("double", "Number.Type")
    if isinstance(value, str):
        return ("string", "Text.Type")
    raise SystemExit(f"unsupported snapshot value type: {type(value).__name__}")


def validate_snapshot(rows_by_table: dict[str, list[dict]]) -> None:
    if not rows_by_table:
        raise SystemExit("snapshot has no tables")
    for table, rows in rows_by_table.items():
        if table not in COLUMN_LABELS:
            raise SystemExit(f"unknown table in snapshot: {table}")
        if not rows:
            raise SystemExit(f"table {table} has no rows")
        cols = list(rows[0].keys())
        for i, row in enumerate(rows):
            if list(row.keys()) != cols:
                raise SystemExit(f"inconsistent columns in {table} row {i}")
            for col in cols:
                if col not in COLUMN_LABELS[table]:
                    raise SystemExit(f"missing Chinese label for {table}.{col}")
                t1 = type(row[col])
                t0 = type(rows[0][col])
                if t1 is not t0:
                    raise SystemExit(f"mixed types in {table}.{col}: {t0} vs {t1}")
                if isinstance(row[col], float) and (
                    row[col] != row[col] or row[col] in (float("inf"), float("-inf"))
                ):
                    raise SystemExit(f"non-finite value in {table}.{col}")
        labels = [COLUMN_LABELS[table][c] for c in cols]
        if len(set(labels)) != len(labels):
            dup = [x for x, n in Counter(labels).items() if n > 1]
            raise SystemExit(f"duplicate Chinese column labels in {table}: {dup}")
        for lab in labels:
            if "'" in lab or "]" in lab or "\n" in lab:
                raise SystemExit(f"unsupported column label {lab!r} in {table}")
    missing = set(MEASURES) - set(rows_by_table)
    if missing:
        raise SystemExit(f"measures reference missing tables: {missing}")
    names = []
    for table, specs in MEASURES.items():
        for name, expr, _fmt in specs:
            names.append(name)
            if any(ch in name for ch in ("'", "]", "\n")):
                raise SystemExit(f"unsupported measure name {name!r}")
            if not expr.strip():
                raise SystemExit(f"empty expression for measure {name}")
    dup = [x for x, n in Counter(names).items() if n > 1]
    if dup:
        raise SystemExit(f"duplicate measure names: {dup}")


def column_format(table: str, col: str, tmdl_type: str) -> str | None:
    if tmdl_type == "int64":
        return "#,##0"
    if tmdl_type == "double":
        return "0.00"
    return None


def write_tmdl_tables(rows_by_table: dict[str, list[dict]]) -> None:
    tables_dir = PBIP / "judgment.SemanticModel" / "definition" / "tables"
    if tables_dir.exists():
        shutil.rmtree(tables_dir)
    tables_dir.mkdir(parents=True)

    table_order = list(rows_by_table.keys())
    for table, rows in rows_by_table.items():
        cols = list(rows[0].keys())
        lines = [
            f"table {table}",
            f"\tlineageTag: {lineage('table:' + table)}",
            f"\tsourceLineageTag: {lineage('table:' + table)}",
            "",
        ]
        for col in cols:
            label = COLUMN_LABELS[table][col]
            tmdl_type, _m_type = col_specs(rows[0][col])
            lines.append(f"\t/// {label}（{col}）")
            lines.append(f"\tcolumn '{label}'")
            lines.append(f"\t\tdataType: {tmdl_type}")
            lines.append(f"\t\tlineageTag: {lineage(f'{table}.{label}')}")
            lines.append("\t\tsummarizeBy: none")
            fmt = column_format(table, col, tmdl_type)
            if fmt:
                lines.append(f"\t\tformatString: {fmt}")
            lines.append(f"\t\tsourceColumn: {col}")
            lines.append("")
            lines.append("\t\tannotation SummarizationSetBy = Automatic")
            lines.append("")
        for measure_name, expr, fmt in MEASURES.get(table, []):
            lines.append(f"\t/// 量值：{measure_name}")
            lines.append(f"\tmeasure '{measure_name}' = {expr}")
            if fmt:
                lines.append(f"\t\tformatString: {fmt}")
            lines.append(
                f"\t\tlineageTag: {lineage(f'{table}.measure.{measure_name}')}"
            )
            lines.append("")
        typed = ", ".join(
            f"{col} = {col_specs(rows[0][col])[1]}" for col in cols
        )
        lines.append(f"\tpartition {table} = m")
        lines.append("\t\tmode: import")
        lines.append("\t\tsource =")
        lines.append("\t\t\t\tlet")
        lines.append("\t\t\t\t    Source = Table.FromRecords({")
        for i, row in enumerate(rows):
            pairs = ", ".join(f"{col} = {m_value(row[col])}" for col in cols)
            comma = "," if i < len(rows) - 1 else ""
            lines.append(f"\t\t\t\t        [{pairs}]{comma}")
        lines.append(f"\t\t\t\t    }}, type table [{typed}])")
        lines.append("\t\t\t\tin")
        lines.append("\t\t\t\t    Source")
        lines.append("")
        lines.append("\tannotation PBI_ResultType = Table")
        lines.append("")
        (tables_dir / f"{table}.tmdl").write_text(
            "\n".join(lines) + "\n", encoding="utf-8"
        )

    q_order = json.dumps(table_order, ensure_ascii=False, separators=(",", ":"))
    model = [
        "model Model",
        "\tculture: zh-TW",
        "\tdefaultPowerBIDataSourceVersion: powerBI_V3",
        "\tsourceQueryCulture: zh-TW",
        "\tvalueFilterBehavior: independent",
        "\tdataAccessOptions",
        "\t\tlegacyRedirects",
        "\t\treturnErrorValuesAsNull",
        "",
        "annotation __PBI_TimeIntelligenceEnabled = 0",
        "",
        "annotation PBI_ProTooling = [\"DevMode\"]",
        "",
        f"annotation PBI_QueryOrder = {q_order}",
        "",
        *[f"ref table {t}" for t in table_order],
        "",
        "ref cultureInfo zh-TW",
        "",
    ]
    model_dir = PBIP / "judgment.SemanticModel" / "definition"
    (model_dir / "model.tmdl").write_text("\n".join(model), encoding="utf-8")

    rels = model_dir / "relationships.tmdl"
    if rels.exists():
        rels.unlink()


def write_relationships() -> None:
    """Role 1—* Feature 1—* FeatureLocation (enables the role page filters)."""
    rels = [
        (
            lineage("rel:Feature.RoleId->Role.RoleId"),
            "Feature",
            COLUMN_LABELS["Feature"]["RoleId"],
            "Role",
            COLUMN_LABELS["Role"]["RoleId"],
        ),
        (
            lineage("rel:FeatureLocation.FeatureId->Feature.FeatureId"),
            "FeatureLocation",
            COLUMN_LABELS["FeatureLocation"]["FeatureId"],
            "Feature",
            COLUMN_LABELS["Feature"]["FeatureId"],
        ),
    ]
    lines = []
    for guid, from_table, from_col, to_table, to_col in rels:
        lines.append(f"relationship {guid}")
        lines.append(f"\tfromColumn: {from_table}.'{from_col}'")
        lines.append(f"\ttoColumn: {to_table}.'{to_col}'")
        lines.append("")
    path = PBIP / "judgment.SemanticModel" / "definition" / "relationships.tmdl"
    path.write_text("\n".join(lines), encoding="utf-8")


def write_diagram(rows_by_table: dict[str, list[dict]]) -> None:
    table_order = list(rows_by_table.keys())
    nodes = []
    for i, table in enumerate(table_order):
        nodes.append(
            {
                "location": {"x": i * 400, "y": 0},
                "nodeIndex": table,
                "nodeLineageTag": lineage("table:" + table),
                "size": {"height": 320, "width": 320},
                "zIndex": i,
            }
        )
    diagram = {
        "version": "1.1.0",
        "diagrams": [
            {
                "ordinal": 0,
                "scrollPosition": {"x": 0, "y": 0},
                "nodes": nodes,
                "name": "所有資料表",
                "zoomValue": 100,
                "pinKeyFieldsToTop": False,
                "showExtraHeaderInfo": False,
                "hideKeyFieldsWhenCollapsed": False,
                "tablesLocked": False,
            }
        ],
        "selectedDiagram": "所有資料表",
        "defaultDiagram": "所有資料表",
    }
    (PBIP / "judgment.SemanticModel" / "diagramLayout.json").write_text(
        json.dumps(diagram, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )


# ---------------------------------------------------------------------------
# PBIR helpers
# ---------------------------------------------------------------------------


def lit_bool(value: bool):
    return {"expr": {"Literal": {"Value": "true" if value else "false"}}}


def lit_str(value: str):
    return {"expr": {"Literal": {"Value": "'" + value.replace("'", "''") + "'"}}}


def lit_num(value):
    if isinstance(value, str):
        return {"expr": {"Literal": {"Value": value}}}
    return {"expr": {"Literal": {"Value": f"{value}D"}}}


def lit_int(value: int):
    return {"expr": {"Literal": {"Value": f"{value}L"}}}


def solid(color: str):
    return {"solid": {"color": lit_str(color)}}


FONT_NORMAL_LIT = "'''Segoe UI'', wf_segoe-ui_normal, helvetica, arial, sans-serif'"
FONT_SEMI_LIT = "'''Segoe UI Semibold'', wf_segoe-ui_semibold, helvetica, arial, sans-serif'"
FONT_BOLD_LIT = "'''Segoe UI Bold'', wf_segoe-ui_bold, helvetica, arial, sans-serif'"

BG = "#F4F6FA"
SURFACE = "#FFFFFF"
INK = "#0F172A"
MUTED = "#64748B"
SUBTLE = "#94A3B8"
LINE = "#E2E8F0"
BLUE = "#0070F3"
VIOLET = "#635BFF"
TEAL = "#0D9488"
CORAL = "#D97757"
AMBER = "#B45309"
RED = "#DC2626"
GREEN = "#15803D"

W, H = 1920, 1080
M = 40
CW = W - 2 * M
GAP = 12
STRIP_Y = 142
STRIP_H = 40
KPI_Y = 194
KPI_H = 108
CONTENT_TOP = 314
CONTENT_BOTTOM = 1040

# Table geometry (report pixels) used to size panels so every row fits.
# The table visual reserves ~50 px at the top when its header (sort/filter
# buttons) is shown; layouts add that allowance where space permits.
TABLE_HEADER_H = 24
TABLE_ROW_H = 16
TABLE_PAD = 6
TABLE_HEADER_ALLOWANCE = 72


def table_height(rows: int) -> int:
    return TABLE_HEADER_H + rows * TABLE_ROW_H + TABLE_PAD


def measure_field(entity, prop):
    return {
        "Measure": {
            "Expression": {"SourceRef": {"Entity": entity}},
            "Property": prop,
        }
    }


def column_field(entity, prop):
    return {
        "Column": {
            "Expression": {"SourceRef": {"Entity": entity}},
            "Property": prop,
        }
    }


def measure_proj(entity, prop, display=None):
    proj = {
        "field": measure_field(entity, prop),
        "queryRef": f"{entity}.{prop}",
        "nativeQueryRef": prop,
    }
    proj["displayName"] = display or prop
    return proj


def column_proj(entity, prop, active=None, display=None):
    proj = {
        "field": column_field(entity, prop),
        "queryRef": f"{entity}.{prop}",
        "nativeQueryRef": prop,
    }
    proj["displayName"] = display or prop
    if active is not None:
        proj["active"] = bool(active)
    return proj


def base_vco():
    header_props = {"show": lit_bool(False)}
    for name in (
        "showVisualInformationButton",
        "showVisualWarningButton",
        "showVisualErrorButton",
        "showDrillRoleSelector",
        "showDrillUpButton",
        "showDrillToggleButton",
        "showDrillDownLevelButton",
        "showDrillDownExpandButton",
        "showPinButton",
        "showFilterRestatementButton",
        "showFocusModeButton",
        "showCopyVisualImageButton",
        "showSeeDataLayoutToggleButton",
        "showOptionsMenu",
        "showCommentButton",
        "showTooltipButton",
        "showPersonalizeVisualButton",
        "showSmartNarrativeButton",
        "showSetAlertButton",
        "showFollowVisualButton",
    ):
        header_props[name] = lit_bool(False)
    return {
        "background": [{"properties": {"show": lit_bool(False)}}],
        "border": [{"properties": {"show": lit_bool(False)}}],
        "visualHeader": [{"properties": header_props}],
        "title": [{"properties": {"show": lit_bool(False)}}],
    }


class PageBuilder:
    def __init__(self, page_id: str, display_name: str, filter_config=None):
        self.page_id = page_id
        self.display_name = display_name
        self.filter_config = filter_config
        self.visuals = []
        self.z = 100
        self.tab = 100

    @property
    def page_dir(self) -> Path:
        return PBIP / "judgment.Report" / "definition" / "pages" / self.page_id

    def _name(self, key: str) -> str:
        return hashlib.md5(f"{self.page_id}:{key}".encode()).hexdigest()[:20]

    def add_visual(self, key: str, x, y, w, h, visual: dict, z=None):
        name = self._name(key)
        if any(v["name"] == name for v in self.visuals):
            raise SystemExit(f"duplicate visual key {key} on page {self.display_name}")
        self.z += 10
        self.tab += 1
        pos = {
            "x": x,
            "y": y,
            "z": z if z is not None else self.z,
            "height": h,
            "width": w,
            "tabOrder": self.tab,
        }
        self.visuals.append({"name": name, "position": pos, "visual": visual})
        return name

    def panel(self, key, x, y, w, h, fill=SURFACE, outline=LINE):
        self.add_visual(
            key,
            x,
            y,
            w,
            h,
            {
                "visualType": "shape",
                "objects": {
                    "shape": [{"properties": {"tileShape": lit_str("rectangle")}}],
                    "rotation": [{"properties": {"shapeAngle": lit_int(0)}}],
                    "fill": [
                        {
                            "properties": {"fillColor": solid(fill)},
                            "selector": {"id": "default"},
                        }
                    ],
                    "outline": [
                        {
                            "properties": {
                                "show": lit_bool(outline is not None),
                                "weight": lit_num("1D"),
                                "lineColor": solid(outline or fill),
                            },
                            "selector": {"id": "default"},
                        }
                    ],
                },
                "visualContainerObjects": {
                    "visualHeader": [{"properties": {"show": lit_bool(False)}}],
                    "title": [{"properties": {"show": lit_bool(False)}}],
                },
                "drillFilterOtherVisuals": True,
            },
            z=10,
        )

    def accent_bar(self, key, x, y, w, h, color):
        self.add_visual(
            key,
            x,
            y,
            w,
            h,
            {
                "visualType": "shape",
                "objects": {
                    "shape": [{"properties": {"tileShape": lit_str("rectangle")}}],
                    "rotation": [{"properties": {"shapeAngle": lit_int(0)}}],
                    "fill": [
                        {
                            "properties": {"fillColor": solid(color)},
                            "selector": {"id": "default"},
                        }
                    ],
                    "outline": [
                        {
                            "properties": {"show": lit_bool(False)},
                            "selector": {"id": "default"},
                        }
                    ],
                },
                "visualContainerObjects": {
                    "visualHeader": [{"properties": {"show": lit_bool(False)}}],
                    "title": [{"properties": {"show": lit_bool(False)}}],
                },
                "drillFilterOtherVisuals": True,
            },
            z=20,
        )

    def textbox(self, key, x, y, w, h, paragraphs, z=None):
        paras = []
        for para in paragraphs:
            p = {"textRuns": []}
            for run in para["runs"]:
                style = {
                    "fontFamily": run.get("family", "Segoe UI"),
                    "fontSize": f"{run.get('size', 11)}pt",
                    "color": run.get("color", INK),
                    "fontWeight": "bold" if run.get("bold") else "normal",
                    "fontStyle": "italic" if run.get("italic") else "normal",
                }
                p["textRuns"].append({"value": run["text"], "textStyle": style})
            if "align" in para:
                p["horizontalTextAlignment"] = para["align"]
            paras.append(p)
        self.add_visual(
            key,
            x,
            y,
            w,
            h,
            {
                "visualType": "textbox",
                "objects": {"general": [{"properties": {"paragraphs": paras}}]},
                "visualContainerObjects": base_vco(),
            },
            z=z,
        )

    def card(self, key, x, y, w, h, entity, measure, color, font_size=24):
        vco = base_vco()
        vco["padding"] = [
            {
                "properties": {
                    "top": lit_num("0D"),
                    "bottom": lit_num("0D"),
                    "left": lit_num("0D"),
                    "right": lit_num("0D"),
                }
            }
        ]
        self.add_visual(
            key,
            x,
            y,
            w,
            h,
            {
                "visualType": "card",
                "query": {
                    "queryState": {
                        "Values": {"projections": [measure_proj(entity, measure)]}
                    }
                },
                "objects": {
                    "labels": [
                        {
                            "properties": {
                                "color": solid(color),
                                "fontFamily": {
                                    "expr": {"Literal": {"Value": FONT_SEMI_LIT}}
                                },
                                "fontSize": lit_num(f"{font_size}D"),
                            }
                        }
                    ],
                    "categoryLabels": [{"properties": {"show": lit_bool(False)}}],
                    "wordWrap": [{"properties": {"show": lit_bool(False)}}],
                },
                "visualContainerObjects": vco,
                "drillFilterOtherVisuals": True,
            },
        )

    def kpi(self, key, x, y, w, h, label, sub, entity, measure, accent, font_size=24):
        self.panel(f"kpi-panel-{key}", x, y, w, h, SURFACE, LINE)
        self.accent_bar(f"kpi-bar-{key}", x, y + 14, 5, h - 28, accent)
        self.textbox(
            f"kpi-label-{key}",
            x + 18,
            y + 9,
            w - 30,
            20,
            [{"runs": [{"text": label, "size": 10, "bold": True, "color": "#475569"}]}],
        )
        self.card(
            f"kpi-value-{key}",
            x + 14,
            y + 31,
            w - 28,
            54,
            entity,
            measure,
            accent,
            font_size=font_size,
        )
        self.textbox(
            f"kpi-sub-{key}",
            x + 18,
            y + 86,
            w - 30,
            18,
            [{"runs": [{"text": sub, "size": 8.5, "color": MUTED}]}],
        )

    def bar_chart(
        self,
        key,
        x,
        y,
        w,
        h,
        category_entity,
        category_prop,
        measure_entity,
        measure_measure,
        color,
        desc=True,
        category_font_size=9,
        label_size=8,
    ):
        sort_def = {
            "sort": [
                {
                    "field": measure_field(measure_entity, measure_measure),
                    "direction": "Descending" if desc else "Ascending",
                }
            ],
            "isDefaultSort": True,
        }
        self.add_visual(
            key,
            x,
            y,
            w,
            h,
            {
                "visualType": "barChart",
                "query": {
                    "queryState": {
                        "Category": {
                            "projections": [
                                column_proj(category_entity, category_prop, active=True)
                            ]
                        },
                        "Y": {
                            "projections": [
                                measure_proj(measure_entity, measure_measure)
                            ]
                        },
                    },
                    "sortDefinition": sort_def,
                },
                "objects": {
                    "dataPoint": [
                        {
                            "properties": {"fill": solid(color)},
                            "selector": {
                                "data": [
                                    {"dataViewWildcard": {"matchingOption": 1}}
                                ]
                            },
                        }
                    ],
                    "labels": [
                        {
                            "properties": {
                                "show": lit_bool(True),
                                "labelOrientation": lit_num("0D"),
                                "enableBackground": lit_bool(False),
                                "labelOverflow": lit_bool(False),
                                "fontSize": lit_num(f"{label_size}D"),
                            }
                        }
                    ],
                    "categoryAxis": [
                        {
                            "properties": {
                                "show": lit_bool(True),
                                "showAxisTitle": lit_bool(False),
                                "labelColor": solid("#334155"),
                                "fontSize": lit_num(f"{category_font_size}D"),
                            }
                        }
                    ],
                    "valueAxis": [
                        {
                            "properties": {
                                "show": lit_bool(False),
                                "showAxisTitle": lit_bool(False),
                            }
                        }
                    ],
                    "legend": [
                        {
                            "properties": {
                                "show": lit_bool(False),
                                "showTitle": lit_bool(False),
                            }
                        }
                    ],
                },
                "visualContainerObjects": base_vco(),
                "drillFilterOtherVisuals": True,
            },
        )

    def donut_chart(
        self,
        key,
        x,
        y,
        w,
        h,
        category_entity,
        category_prop,
        measure_entity,
        measure_measure,
        legend_font_size=9,
        label_font_size=9,
    ):
        self.add_visual(
            key,
            x,
            y,
            w,
            h,
            {
                "visualType": "donutChart",
                "query": {
                    "queryState": {
                        "Category": {
                            "projections": [
                                column_proj(category_entity, category_prop, active=True)
                            ]
                        },
                        "Y": {
                            "projections": [
                                measure_proj(measure_entity, measure_measure)
                            ]
                        },
                    },
                    "sortDefinition": {
                        "sort": [
                            {
                                "field": measure_field(
                                    measure_entity, measure_measure
                                ),
                                "direction": "Descending",
                            }
                        ],
                        "isDefaultSort": True,
                    },
                },
                "objects": {
                    "labels": [
                        {
                            "properties": {
                                "show": lit_bool(True),
                                "labelStyle": lit_str("Data value, percent of total"),
                                "fontSize": lit_num(f"{label_font_size}D"),
                            }
                        }
                    ],
                    "legend": [
                        {
                            "properties": {
                                "show": lit_bool(True),
                                "position": lit_str("Right"),
                                "showTitle": lit_bool(False),
                                "labelColor": solid("#475569"),
                                "fontSize": lit_num(f"{legend_font_size}D"),
                            }
                        }
                    ],
                },
                "visualContainerObjects": base_vco(),
                "drillFilterOtherVisuals": True,
            },
        )

    def table(
        self,
        key,
        x,
        y,
        w,
        h,
        columns,
        widths,
        sort=None,
        font_size=8,
        header_size=8,
        wrap=False,
        header_bg="#F1F5F9",
    ):
        if len(columns) != len(widths):
            raise SystemExit(f"table {key}: columns/widths length mismatch")
        # Leave room for the table's internal padding/scrollbar so no horizontal
        # scrollbar appears; scale the requested column widths to usable width.
        usable = w - 56
        total = sum(widths)
        scaled = [max(24, round(width * usable / total)) for width in widths]
        scaled[-1] += usable - sum(scaled)
        projections = []
        widths_json = []
        shown = set()
        for spec, width in zip(columns, scaled):
            if len(spec) == 4:
                kind, entity, prop, display = spec
            else:
                kind, entity, prop = spec
                display = None
            if kind == "measure":
                projections.append(measure_proj(entity, prop, display))
            else:
                projections.append(column_proj(entity, prop, display=display))
            shown.add((kind, entity, prop))
            widths_json.append(
                {
                    "properties": {"value": lit_num(f"{width}D")},
                    "selector": {"metadata": f"{entity}.{prop}"},
                }
            )
        query = {"queryState": {"Values": {"projections": projections}}}
        if sort:
            sort_kind, sort_entity, sort_prop, direction = sort
            if (sort_kind, sort_entity, sort_prop) not in shown:
                hidden = (
                    measure_proj(sort_entity, sort_prop)
                    if sort_kind == "measure"
                    else column_proj(sort_entity, sort_prop)
                )
                hidden["hidden"] = True
                projections.append(hidden)
            field = (
                measure_field(sort_entity, sort_prop)
                if sort_kind == "measure"
                else column_field(sort_entity, sort_prop)
            )
            query["sortDefinition"] = {
                "sort": [{"field": field, "direction": direction}],
                "isDefaultSort": True,
            }
        self.add_visual(
            key,
            x,
            y,
            w,
            h,
            {
                "visualType": "tableEx",
                "query": query,
                "objects": {
                    "values": [
                        {
                            "properties": {
                                "fontSize": lit_num(f"{font_size}D"),
                                "fontFamily": {
                                    "expr": {"Literal": {"Value": FONT_NORMAL_LIT}}
                                },
                                "fontColorPrimary": solid("#1E293B"),
                                "backColorPrimary": solid("#FFFFFF"),
                                "fontColorSecondary": solid("#1E293B"),
                                "backColorSecondary": solid("#F8FAFC"),
                                "wordWrap": lit_bool(wrap),
                            }
                        }
                    ],
                    "columnHeaders": [
                        {
                            "properties": {
                                "fontSize": lit_num(f"{header_size}D"),
                                "fontFamily": {
                                    "expr": {"Literal": {"Value": FONT_BOLD_LIT}}
                                },
                                "fontColor": solid("#334155"),
                                "backColor": solid(header_bg),
                                "autoSizeColumnWidth": lit_bool(False),
                                "outlineStyle": lit_int(4),
                            }
                        }
                    ],
                    "grid": [
                        {
                            "properties": {
                                "gridHorizontal": lit_bool(True),
                                "gridVertical": lit_bool(False),
                                "gridHorizontalColor": solid("#E2E8F0"),
                                "outlineColor": solid("#E2E8F0"),
                                "outlineWeight": lit_num("1D"),
                                "rowPadding": lit_num("0D"),
                                "textSize": lit_num(f"{font_size}D"),
                            }
                        }
                    ],
                    "columnWidth": widths_json,
                    "actionButtonSection": [
                        {"properties": {"show": lit_bool(False)}}
                    ],
                },
                "visualContainerObjects": base_vco(),
                "drillFilterOtherVisuals": True,
            },
        )

    def write(self):
        self.page_dir.mkdir(parents=True, exist_ok=True)
        visuals_dir = self.page_dir / "visuals"
        if visuals_dir.exists():
            shutil.rmtree(visuals_dir)
        visuals_dir.mkdir(parents=True)
        for item in self.visuals:
            vdir = visuals_dir / item["name"]
            vdir.mkdir(parents=True, exist_ok=True)
            doc = {
                "$schema": "https://developer.microsoft.com/json-schemas/fabric/item/report/definition/visualContainer/2.2.0/schema.json",
                "name": item["name"],
                "position": item["position"],
                "visual": item["visual"],
            }
            (vdir / "visual.json").write_text(
                json.dumps(doc, ensure_ascii=False, indent=2) + "\n",
                encoding="utf-8",
            )
        page_doc = {
            "$schema": "https://developer.microsoft.com/json-schemas/fabric/item/report/definition/page/2.2.0/schema.json",
            "name": self.page_id,
            "displayName": self.display_name,
            "displayOption": "FitToPage",
            "height": H,
            "width": W,
            "objects": {
                "background": [
                    {
                        "properties": {
                            "color": solid(BG),
                            "transparency": lit_num("0D"),
                        }
                    }
                ]
            },
        }
        if self.filter_config:
            page_doc["filterConfig"] = self.filter_config
        (self.page_dir / "page.json").write_text(
            json.dumps(page_doc, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )


def page_id(key: str) -> str:
    return hashlib.md5(f"judgment-requirements-page:{key}".encode()).hexdigest()


# ---------------------------------------------------------------------------
# Page building helpers
# ---------------------------------------------------------------------------

L = COLUMN_LABELS
ROWS: dict[str, list[dict]] = {}
SNAP: dict = {}


def c(table: str, src: str):
    return ("col", table, L[table][src])


def ch(table: str, src: str, header: str):
    return ("col", table, L[table][src], header)


def ms(table: str, name: str):
    return ("measure", table, name)


def mh(table: str, name: str, header: str):
    return ("measure", table, name, header)


def one(table: str) -> dict:
    return ROWS[table][0]


def fint(value) -> str:
    return f"{value:,.0f}"


def fnum(value, digits=1) -> str:
    return f"{value:,.{digits}f}"


def fpct(value, digits=1) -> str:
    return f"{value * 100:.{digits}f}%"


def summary_box(pb: PageBuilder, key: str, rect, lines, size=9, line_color=INK):
    x, y, w, h = rect
    paras = []
    for line in lines:
        if isinstance(line, tuple):
            text, opts = line
        else:
            text, opts = line, {}
        paras.append(
            {
                "runs": [
                    {
                        "text": text,
                        "size": opts.get("size", size),
                        "bold": opts.get("bold", False),
                        "color": opts.get("color", line_color),
                    }
                ]
            }
        )
    pb.textbox(key, x, y, w, h, paras)


def header(pb: PageBuilder, accent, eyebrow, title, subtitle, page_no):
    pb.accent_bar("header-bar", M, 30, 6, 78, accent)
    pb.textbox(
        "header-eyebrow",
        M + 22,
        24,
        1300,
        20,
        [{"runs": [{"text": eyebrow, "size": 10, "bold": True, "color": accent}]}],
    )
    pb.textbox(
        "header-title",
        M + 22,
        42,
        1340,
        44,
        [{"runs": [{"text": title, "size": 26, "bold": True, "color": INK}]}],
    )
    pb.textbox(
        "header-subtitle",
        M + 22,
        88,
        1360,
        24,
        [{"runs": [{"text": subtitle, "size": 10.5, "color": MUTED}]}],
    )
    pb.textbox(
        "header-right",
        1420,
        28,
        460,
        90,
        [
            {
                "runs": [
                    {
                        "text": f"{SNAP.get('snapshot_local', '')} 快照",
                        "size": 12,
                        "bold": True,
                        "color": INK,
                    }
                ],
                "align": "right",
            },
            {
                "runs": [
                    {
                        "text": f"AI 工程師職務需求 · 第 {page_no} / {PAGE_TOTAL} 頁",
                        "size": 9,
                        "color": MUTED,
                    }
                ],
                "align": "right",
            },
        ],
    )
    pb.panel("header-divider", M, 132, CW, 2, LINE, None)


def role_strip(pb: PageBuilder, active_role_id=None):
    roles = sorted(ROWS["Role"], key=lambda r: r["SortOrder"])
    feat_role = {f["FeatureId"]: f["RoleId"] for f in ROWS["Feature"]}
    n = len(roles)
    w = (CW - (n - 1) * GAP) // n
    for i, r in enumerate(roles):
        x = M + i * (w + GAP)
        accent = r["AccentColor"]
        active = r["RoleId"] == active_role_id
        fill = SURFACE if active else "#F8FAFC"
        outline = accent if active else LINE
        n_feat = sum(1 for f in ROWS["Feature"] if f["RoleId"] == r["RoleId"])
        n_loc = sum(
            1
            for loc in ROWS["FeatureLocation"]
            if feat_role.get(loc["FeatureId"]) == r["RoleId"]
        )
        pb.panel(f"strip-panel-{r['RoleId']}", x, STRIP_Y, w, STRIP_H, fill, outline)
        pb.accent_bar(f"strip-bar-{r['RoleId']}", x, STRIP_Y + 8, 4, STRIP_H - 16, accent)
        pb.textbox(
            f"strip-text-{r['RoleId']}",
            x + 12,
            STRIP_Y + 2,
            w - 20,
            STRIP_H - 4,
            [
                {
                    "runs": [
                        {
                            "text": f"{r['RoleIndex']} {r['RoleShort']}",
                            "size": 8.5,
                            "bold": True,
                            "color": INK,
                        }
                    ]
                },
                {
                    "runs": [
                        {
                            "text": f"{r['RoleTitle']} · {n_feat} 功能 / {n_loc} 入口",
                            "size": 7.5,
                            "color": MUTED,
                        }
                    ]
                },
            ],
        )


def titled_panel(pb: PageBuilder, key, x, y, w, h, title, accent, meta=None):
    pb.panel(f"{key}-panel", x, y, w, h, SURFACE, LINE)
    pb.accent_bar(f"{key}-bar", x, y + 12, 4, 20, accent)
    title_w = w - 32 - (200 if meta else 0)
    pb.textbox(
        f"{key}-title",
        x + 16,
        y + 8,
        title_w,
        28,
        [{"runs": [{"text": title, "size": 13, "bold": True, "color": INK}]}],
    )
    if meta:
        pb.textbox(
            f"{key}-meta",
            x + w - 224,
            y + 11,
            208,
            22,
            [
                {
                    "runs": [{"text": meta, "size": 8.5, "color": MUTED}],
                    "align": "right",
                }
            ],
        )
    return (x + 14, y + 38, w - 28, h - 48)


def kpi_row(pb: PageBuilder, specs):
    n = len(specs)
    w = (CW - (n - 1) * GAP) // n
    for i, (key, label, sub, entity, measure, accent) in enumerate(specs):
        x = M + i * (w + GAP)
        pb.kpi(key, x, KPI_Y, w, KPI_H, label, sub, entity, measure, accent, font_size=24)


def role_filter(role_id: str) -> dict:
    return {
        "filters": [
            {
                "name": "Filter" + hashlib.md5(f"role:{role_id}".encode()).hexdigest()[:20],
                "ordinal": 0,
                "field": {
                    "Column": {
                        "Expression": {"SourceRef": {"Entity": "Role"}},
                        "Property": L["Role"]["RoleId"],
                    }
                },
                "type": "Categorical",
                "filter": {
                    "Version": 2,
                    "From": [{"Name": "r", "Entity": "Role", "Type": 0}],
                    "Where": [
                        {
                            "Condition": {
                                "In": {
                                    "Expressions": [
                                        {
                                            "Column": {
                                                "Expression": {"SourceRef": {"Source": "r"}},
                                                "Property": L["Role"]["RoleId"],
                                            }
                                        }
                                    ],
                                    "Values": [[{"Literal": {"Value": f"'{role_id}'"}}]],
                                }
                            }
                        }
                    ],
                },
                "howCreated": "User",
                "isHiddenInViewMode": True,
                "isLockedInViewMode": True,
            }
        ]
    }


# ---------------------------------------------------------------------------
# Pages
# ---------------------------------------------------------------------------


def page_overview():
    pb = PageBuilder(page_id("overview"), "總覽")
    accent = BLUE
    roles = sorted(ROWS["Role"], key=lambda r: r["SortOrder"])
    features = ROWS["Feature"]
    locations = ROWS["FeatureLocation"]
    web_count = sum(1 for r in locations if r["LocationHref"])
    areas = sorted({r["LocationArea"] for r in locations})
    with_loc = sum(
        1
        for feature in features
        if any(loc["FeatureId"] == feature["FeatureId"] for loc in locations)
    )
    header(
        pb,
        accent,
        "JUDGMENT · AI 工程師職務需求",
        "AI 工程師職務需求總覽",
        "依 Judgment 平台實際功能盤點四類職務：知識圖譜／BI／資料工程、AI Engineer、Full Stack Developer、Frontend / UX。",
        1,
    )
    role_strip(pb, None)
    kpi_row(
        pb,
        [
            ("roles", "職務角色數", f"{len(roles)} 類職務角色", "Role", "角色數", BLUE),
            ("features", "功能項目數", f"{len(features)} 項平台功能", "Role", "功能數", TEAL),
            ("locations", "功能入口數", f"{len(locations)} 個功能入口", "Role", "功能入口數", VIOLET),
            ("web", "網站入口數", f"{web_count} 個網站入口", "Role", "網站入口數", CORAL),
            ("areas", "平台場域數", f"{len(areas)} 個平台場域", "Role", "平台場域數", AMBER),
            ("coverage", "入口覆蓋率", f"{with_loc} / {len(features)} 項功能有入口", "Role", "入口覆蓋率", GREEN),
        ],
    )

    # Row A: role table + features-per-role chart
    ay, ah = CONTENT_TOP, 250
    r = titled_panel(pb, "ov-roles", M, ay, 1100, ah, "職務角色總覽", BLUE, f"{len(roles)} 類職務")
    pb.table(
        "ov-roles-table",
        *r,
        [
            ch("Role", "RoleIndex", "序號"),
            ch("Role", "RoleShort", "角色簡稱"),
            ch("Role", "RoleName", "角色名稱"),
            ch("Role", "RoleScope", "角色範圍"),
            mh("Role", "功能數", "功能數"),
            mh("Role", "功能入口數", "入口數"),
        ],
        [56, 170, 170, 260, 80, 80],
        sort=("col", "Role", L["Role"]["SortOrder"], "Ascending"),
        font_size=8,
        header_size=8,
    )
    r = titled_panel(pb, "ov-feat-chart", 1152, ay, 728, ah, "各角色功能數", TEAL, "功能數")
    pb.bar_chart(
        "ov-feat-bar",
        r[0],
        r[1] + 2,
        r[2],
        r[3] - 4,
        "Role",
        L["Role"]["RoleShort"],
        "Role",
        "功能數",
        TEAL,
        desc=True,
        category_font_size=9,
        label_size=8,
    )

    # Row B: locations-per-role donut + role summary
    by, bh = 576, CONTENT_BOTTOM - 576
    r = titled_panel(pb, "ov-loc-donut", M, by, 600, bh, "各角色入口數", VIOLET, f"{len(locations)} 個入口")
    pb.donut_chart(
        "ov-loc-donut-chart",
        r[0] + 4,
        r[1] + 4,
        r[2] - 8,
        r[3] - 8,
        "Role",
        L["Role"]["RoleShort"],
        "Role",
        "功能入口數",
        legend_font_size=9.5,
        label_font_size=9,
    )
    r = titled_panel(pb, "ov-summary", 652, by, 1228, bh, "角色職務與範圍", BLUE)
    lines = []
    for role in roles:
        n_feat = sum(1 for f in features if f["RoleId"] == role["RoleId"])
        n_loc = sum(
            1
            for loc in locations
            if loc["FeatureId"].startswith(role["RoleId"] + "-")
        )
        lines.append(
            (
                f"{role['RoleIndex']} {role['RoleName']}｜{role['RoleTitle']}",
                {"bold": True, "size": 10, "color": role["AccentColor"]},
            )
        )
        lines.append(f"角色範圍：{role['RoleScope']}")
        lines.append(f"職務列表：{role['RoleRoles'] or '—'}")
        lines.append(f"功能 {n_feat} 項 · 入口 {n_loc} 個")
        lines.append("")
    summary_box(pb, "ov-summary-text", r, lines, size=9)
    return pb


def page_role(role_id: str):
    role = next(r for r in ROWS["Role"] if r["RoleId"] == role_id)
    accent = role["AccentColor"]
    features = [f for f in ROWS["Feature"] if f["RoleId"] == role_id]
    locs = [
        loc
        for loc in ROWS["FeatureLocation"]
        if any(f["FeatureId"] == loc["FeatureId"] for f in features)
    ]
    web_count = sum(1 for loc in locs if loc["LocationHref"])
    areas = sorted({loc["LocationArea"] for loc in locs})
    page_no = int(role["RoleIndex"]) + 1
    pb = PageBuilder(
        page_id(f"role-{role_id}"),
        f"{role['RoleIndex']} {role['RoleName']}",
        filter_config=role_filter(role_id),
    )
    header(
        pb,
        accent,
        f"ROLE {role['RoleIndex']} · {role['RoleEyebrow']}",
        f"{role['RoleIndex']} {role['RoleName']}",
        f"{role['RoleTitle']} · {role['RoleScope']}",
        page_no,
    )
    role_strip(pb, role_id)
    kpi_row(
        pb,
        [
            ("features", "功能項目數", f"{len(features)} 項功能", "Role", "功能數", accent),
            ("locations", "功能入口數", f"{len(locs)} 個入口", "Role", "功能入口數", TEAL),
            ("web", "網站入口數", f"{web_count} 個網站入口", "Role", "網站入口數", BLUE),
            ("areas", "平台場域數", f"{len(areas)} 個平台場域", "Role", "平台場域數", AMBER),
        ],
    )

    # Row A: role info + feature table (height follows the feature count,
    # including the table's total row and the visual-header allowance).
    feat_table_h = (
        table_height(len(features)) + TABLE_ROW_H + TABLE_HEADER_ALLOWANCE + 4
    )
    row_a_h = max(230, 48 + feat_table_h + 6)
    ay = CONTENT_TOP
    r = titled_panel(pb, "role-info", M, ay, 560, row_a_h, "角色資訊", accent, f"ROLE {role['RoleIndex']}")
    summary_box(
        pb,
        "role-info-text",
        r,
        [
            (role["RoleTitle"], {"bold": True, "size": 10.5, "color": accent}),
            f"角色範圍：{role['RoleScope']}",
            f"職務列表：{role['RoleRoles'] or '—'}",
            f"功能 {len(features)} 項 · 入口 {len(locs)} 個 · 網站入口 {web_count} 個 · 平台場域 {len(areas)} 個",
            "資料來源：requirements.js（Judgment 平台）",
        ],
        size=9,
    )
    r = titled_panel(
        pb, "role-features", 612, ay, 1268, row_a_h, "角色功能清單", accent, f"{len(features)} 項功能"
    )
    pb.table(
        "role-features-table",
        r[0],
        r[1],
        r[2],
        min(r[3], feat_table_h),
        [
            ch("Feature", "FeatureOrder", "序號"),
            ch("Feature", "FeatureName", "功能名稱"),
            ch("Feature", "FeatureDescription", "功能說明"),
            mh("Role", "功能入口數", "入口數"),
        ],
        [64, 190, 760, 96],
        sort=("col", "Feature", L["Feature"]["SortOrder"], "Ascending"),
        font_size=8,
        header_size=8,
    )

    # Row B: location table + per-feature location chart
    by = ay + row_a_h + GAP
    bh = CONTENT_BOTTOM - by
    r = titled_panel(
        pb, "role-locations", M, by, 1200, bh, "功能入口清單", accent, f"{len(locs)} 個入口"
    )
    pb.table(
        "role-locations-table",
        *r,
        [
            ch("Feature", "FeatureName", "功能名稱"),
            ch("FeatureLocation", "LocationLabel", "入口位置"),
            ch("FeatureLocation", "LocationArea", "平台場域"),
            ch("FeatureLocation", "LocationKind", "入口類型"),
            ch("FeatureLocation", "LocationDescription", "入口說明"),
        ],
        [150, 220, 90, 90, 620],
        sort=("col", "FeatureLocation", L["FeatureLocation"]["SortOrder"], "Ascending"),
        font_size=8,
        header_size=8,
    )
    r = titled_panel(pb, "role-chart-panel", 1252, by, 628, bh, "各功能入口數", TEAL, "入口數")
    pb.bar_chart(
        "role-chart-bar",
        r[0],
        r[1] + 2,
        r[2],
        r[3] - 4,
        "Feature",
        L["Feature"]["FeatureName"],
        "Role",
        "功能入口數",
        TEAL,
        desc=True,
        category_font_size=9,
        label_size=8,
    )
    return pb


def page_tech():
    pb = PageBuilder(page_id("tech"), "資料模型與平台技術棧")
    accent = TEAL
    modules = ROWS["ProductModule"]
    tech = ROWS["TechStack"]
    header(
        pb,
        accent,
        "SEMANTIC MODEL · TECH STACK · OPEN GUIDE",
        "資料模型與平台技術棧",
        "AI 工程師職務需求報表的語意模型、平台模組、技術棧與開啟方式。",
        PAGE_TOTAL,
    )
    role_strip(pb, None)
    kpi_row(
        pb,
        [
            ("modules", "平台模組數", f"{len(modules)} 個平台模組", "Role", "平台模組數", TEAL),
            ("tech", "技術項目數", f"{len(tech)} 項平台技術", "Role", "技術項目數", BLUE),
            ("locations", "功能入口數", f"{len(ROWS['FeatureLocation'])} 個功能入口", "Role", "功能入口數", VIOLET),
            ("areas", "平台場域數", f"{len({r['LocationArea'] for r in ROWS['FeatureLocation']})} 個平台場域", "Role", "平台場域數", AMBER),
        ],
    )

    # Row A: tech stack table + locations-per-area chart
    ay, ah = CONTENT_TOP, 360
    r = titled_panel(pb, "tech-stack", M, ay, 1100, ah, "平台技術棧", TEAL, f"{len(tech)} 項技術")
    pb.table(
        "tech-stack-table",
        *r,
        [
            ch("TechStack", "TechId", "代碼"),
            ch("TechStack", "Layer", "平台層"),
            ch("TechStack", "Technology", "技術名稱"),
            ch("TechStack", "Purpose", "用途"),
        ],
        [60, 96, 180, 560],
        sort=("col", "TechStack", L["TechStack"]["SortOrder"], "Ascending"),
        font_size=8,
        header_size=8,
    )
    r = titled_panel(pb, "tech-areas-panel", 1152, ay, 728, ah, "平台場域入口數", BLUE, "入口數")
    pb.bar_chart(
        "tech-areas-bar",
        r[0],
        r[1] + 2,
        r[2],
        r[3] - 4,
        "FeatureLocation",
        L["FeatureLocation"]["LocationArea"],
        "Role",
        "功能入口數",
        BLUE,
        desc=True,
        category_font_size=8,
        label_size=7.5,
    )

    # Row B: product modules table + model/open guide
    by = ay + ah + GAP
    bh = CONTENT_BOTTOM - by
    r = titled_panel(pb, "tech-modules", M, by, 1100, bh, "平台模組", VIOLET, f"{len(modules)} 個模組")
    pb.table(
        "tech-modules-table",
        *r,
        [
            ch("ProductModule", "ModuleId", "代碼"),
            ch("ProductModule", "ModuleName", "模組名稱"),
            ch("ProductModule", "Category", "模組分類"),
            ch("ProductModule", "Stage", "平台階段"),
            ch("ProductModule", "Description", "模組說明"),
        ],
        [56, 190, 90, 80, 470],
        sort=("col", "ProductModule", L["ProductModule"]["SortOrder"], "Ascending"),
        font_size=8,
        header_size=8,
    )
    r = titled_panel(pb, "tech-guide", 1152, by, 728, bh, "語意模型與開啟方式", AMBER)
    summary_box(
        pb,
        "tech-guide-text",
        r,
        [
            ("語意模型（5 張內嵌資料表、70 列）", {"bold": True, "size": 10, "color": AMBER}),
            "Role（4 列）→ Feature（15 列）→ FeatureLocation（31 列）",
            "ProductModule（11 列）、TechStack（9 列）",
            "關聯：Feature[角色代碼] → Role[角色代碼]；FeatureLocation[功能代碼] → Feature[功能代碼]",
            "量值：角色數、功能數、功能入口數、網站入口數、平台場域數、具入口功能數、入口覆蓋率、平台模組數、技術項目數",
            "",
            ("開啟方式", {"bold": True, "size": 10, "color": AMBER}),
            "1. 在 Windows 開啟本機工作目錄的 judgment.pbip（Power BI Desktop）。",
            "2. PBIP 不保存資料快取；首次開啟若顯示「部分資料表資料不完整或沒有資料」，按「重新整理」載入內嵌資料（約數秒）。",
            "3. 更新資料：在 MBP 執行 python scripts/powerbi_requirements.py，再於 Windows 執行 pwsh -File scripts\\refresh_from_mbp.ps1 重建 PBIP。",
            "4. 資料來源：src/judgment/web/static/assets/js/pages/requirements.js（角色、功能、入口）與平台模組／技術棧靜態資料。",
        ],
        size=8.5,
    )
    return pb


# ---------------------------------------------------------------------------
# Validation
# ---------------------------------------------------------------------------


def collect_field_refs(obj, out):
    if isinstance(obj, dict):
        for key in ("Column", "Measure"):
            if key in obj and isinstance(obj[key], dict):
                node = obj[key]
                entity = (
                    node.get("Expression", {})
                    .get("SourceRef", {})
                    .get("Entity")
                )
                prop = node.get("Property")
                if entity is not None and prop is not None:
                    out.add((key.lower(), entity, prop))
        for v in obj.values():
            collect_field_refs(v, out)
    elif isinstance(obj, list):
        for v in obj:
            collect_field_refs(v, out)


def validate_report(pages):
    cols = {t: {L[t][c] for c in rs[0]} for t, rs in ROWS.items()}
    meas = {t: {name for name, _e, _f in specs} for t, specs in MEASURES.items()}
    all_meas = [(t, n) for t, ns in meas.items() for n in ns]
    if len({n for _, n in all_meas}) != len(all_meas):
        raise SystemExit("measure names are not globally unique")
    used_tables = set()
    errors = []
    for pb in pages:
        content_rects = []
        for item in pb.visuals:
            v = item["visual"]
            name = item["name"]
            pos = item["position"]
            x, y, w, h = pos["x"], pos["y"], pos["width"], pos["height"]
            if x < 0 or y < 0 or x + w > W or y + h > H:
                errors.append((pb.display_name, name, "out of bounds", (x, y, w, h)))
            refs = set()
            collect_field_refs(v, refs)
            for kind, entity, prop in refs:
                if entity not in ROWS:
                    errors.append((pb.display_name, name, "unknown entity", entity))
                    continue
                used_tables.add(entity)
                if kind == "column" and prop not in cols[entity]:
                    errors.append((pb.display_name, name, "unknown column", entity, prop))
                if kind == "measure" and prop not in meas.get(entity, set()):
                    errors.append((pb.display_name, name, "unknown measure", entity, prop))
            if v.get("visualType") == "tableEx":
                for proj in v["query"]["queryState"]["Values"]["projections"]:
                    if proj.get("hidden"):
                        continue
                    display = proj.get("displayName") or proj.get("queryRef", "")
                    if not re.search(r"[\u4e00-\u9fff]", display):
                        errors.append((pb.display_name, name, "non-Chinese table header", display))
            if v.get("visualType") in ("card", "tableEx", "barChart", "donutChart"):
                content_rects.append((name, x, y, w, h))
        for i in range(len(content_rects)):
            n1, x1, y1, w1, h1 = content_rects[i]
            for j in range(i + 1, len(content_rects)):
                n2, x2, y2, w2, h2 = content_rects[j]
                if x1 < x2 + w2 and x2 < x1 + w1 and y1 < y2 + h2 and y2 < y1 + h1:
                    errors.append((pb.display_name, "overlap", n1, n2))
        names = [v["name"] for v in pb.visuals]
        if len(set(names)) != len(names):
            errors.append((pb.display_name, "duplicate visual names"))
        if not any(
            v["visual"].get("visualType") in ("card", "tableEx", "barChart", "donutChart")
            for v in pb.visuals
        ):
            errors.append((pb.display_name, "no content visuals"))
    missing = sorted(set(ROWS) - used_tables)
    if missing:
        errors.append(("missing tables used in report", missing))
    if errors:
        for e in errors[:50]:
            print("VALIDATION ERROR:", e)
        raise SystemExit(f"report validation failed with {len(errors)} error(s)")
    return len(used_tables)


# ---------------------------------------------------------------------------
# README / skeleton / main
# ---------------------------------------------------------------------------


def build_readme() -> str:
    total_rows = sum(len(v) for v in ROWS.values())
    return f"""# Judgment AI 工程師職務需求儀表板

本資料夾是可在 Power BI Desktop 直接開啟的 PBIP 專案：`judgment.pbip`。

## 在 Windows 本機開啟

- 專案路徑：Windows 本機工作目錄的 `judgment.pbip`（例如 `%USERPROFILE%\\projects\\pbi_judgment\\judgment.pbip`）。
- 以 Power BI Desktop 直接開啟本機工作目錄的 `judgment.pbip`；報表資料已內嵌，不需要外部資料來源。
- PBIP 不保存資料快取，首次開啟若顯示「部分資料表資料不完整或沒有資料」，請按功能區「重新整理」或橫幅「立即重新整理」載入內嵌資料（約數秒）；之後在 Desktop 按重新整理也只會重載同一份內嵌資料，不會取得新資料。
- 報表與語意模型（`judgment.Report`、`judgment.SemanticModel`）必須保持在同一資料夾。
- 若 Power BI Desktop 無法直接開啟 `.pbip`，請到「檔案 › 選項與設定 › 選項 › 預覽功能」啟用「Power BI Project (.pbip) 儲存選項」後重新開啟。

## 報表結構（{PAGE_TOTAL} 頁 / {len(ROWS)} 張資料表 / {total_rows:,} 列）

1. `總覽`：四類職務 KPI、職務角色總覽、各角色功能數、各角色入口數與角色職務摘要。
2. `01 知識圖譜／BI／資料工程`：Data Architect, Knowledge Graph Engineer 的角色資訊、功能清單與入口清單。
3. `02 AI Engineer`：AI Engineer 的角色資訊、功能清單與入口清單。
4. `03 Full Stack Developer`：Full Stack Developer 的角色資訊、功能清單與入口清單。
5. `04 Frontend / UX`：Frontend / UX 平台前介面與 UX 設計工程師的角色資訊、功能清單與入口清單。
6. `資料模型與平台技術棧`：平台技術棧、平台場域入口數、平台模組、語意模型與開啟方式。

## 資料來源與更新流程

報表資料來自 `src/judgment/web/static/assets/js/pages/requirements.js`（角色、功能、入口與入口說明）以及平台模組／技術棧靜態資料，由 `scripts/powerbi_requirements.py` 產生 `build/powerbi/snapshot.json`（{len(ROWS)} 張資料表、{total_rows:,} 列），再由 `scripts/powerbi_build.py` 從 `powerbi/skeleton/` 骨架重建完整 PBIP：

1. 在 MBP repo 根目錄執行 `python scripts/powerbi_requirements.py`（或 `uv run python scripts/powerbi_requirements.py`）擷取需求資料，輸出 `build/powerbi/snapshot.json`。
2. 執行 `python scripts/powerbi_build.py --snapshot build/powerbi/snapshot.json --out build/powerbi/pbip`（預設讀取 `powerbi/skeleton`）從骨架重新產生 TMDL 語意模型與 6 頁 PBIR 報表。
3. 在 Windows 執行 `pwsh -File scripts\\refresh_from_mbp.ps1`：以金鑰 SSH 到 MBP 擷取 `snapshot.json`、`powerbi/skeleton` 與建置腳本，在本機重建並更新工作目錄的 `judgment.pbip`；更新前請先關閉 Power BI Desktop。若排程執行時 Power BI Desktop 正在執行，腳本會自動略過且不覆寫開啟中的 PBIP，關閉後下一小時再自動更新。

## 語意模型

- 5 張獨立內嵌資料表：`Role`（4 列）、`Feature`（15 列）、`FeatureLocation`（31 列）、`ProductModule`（11 列）、`TechStack`（9 列）。
- 關聯：`Feature[角色代碼]` → `Role[角色代碼]`、`FeatureLocation[功能代碼]` → `Feature[功能代碼]`；角色頁面以頁面篩選 `Role[角色代碼]` 連動功能與入口。
- 9 個全域唯一 DAX 量值：角色數、功能數、功能入口數、網站入口數、平台場域數、具入口功能數、入口覆蓋率、平台模組數、技術項目數。
- 報表刻意保持精簡（5 張表、{total_rows:,} 列、6 頁），重新整理與頁面切換都比原本 13 頁／71 張表／1,127 個視覺的營運監控報表快上許多。
"""


def ensure_skeleton_schemas(pbip: Path) -> None:
    """Restore PBIP entry-file $schema URLs if a skeleton lost them."""
    schemas = {
        pbip / "judgment.pbip": "https://developer.microsoft.com/json-schemas/fabric/pbip/pbipProperties/1.0.0/schema.json",
        pbip / "judgment.Report" / "definition.pbir": "https://developer.microsoft.com/json-schemas/fabric/item/report/definitionProperties/2.0.0/schema.json",
        pbip / "judgment.SemanticModel" / "definition.pbism": "https://developer.microsoft.com/json-schemas/fabric/item/semanticModel/definitionProperties/1.0.0/schema.json",
    }
    for path, schema in schemas.items():
        if not path.exists():
            continue
        data = json.loads(path.read_text(encoding="utf-8"))
        if data.get("$schema") != schema:
            ordered = {"$schema": schema}
            ordered.update({k: v for k, v in data.items() if k != "$schema"})
            path.write_text(
                json.dumps(ordered, ensure_ascii=False, indent=2) + "\n",
                encoding="utf-8",
            )


def seed_from_skeleton(skeleton: Path, pbip: Path) -> None:
    """Copy the static PBIP skeleton into the output folder before rebuilding."""
    required = (
        "judgment.pbip",
        "judgment.Report/definition/report.json",
        "judgment.Report/definition.pbir",
        "judgment.SemanticModel/definition.pbism",
    )
    missing = [rel for rel in required if not (skeleton / rel).is_file()]
    if missing:
        raise SystemExit(
            f"PBIP skeleton not found or incomplete at {skeleton}: missing "
            f"{', '.join(missing)}. Pass --skeleton <skeleton folder> "
            "(default: powerbi/skeleton in the repo)."
        )
    skel_res = skeleton.resolve()
    out_res = pbip.resolve()
    if out_res == skel_res or skel_res in out_res.parents:
        raise SystemExit("--out must not be the skeleton folder or inside it.")
    pbip.mkdir(parents=True, exist_ok=True)
    shutil.copytree(
        skeleton,
        pbip,
        dirs_exist_ok=True,
        ignore=shutil.ignore_patterns(".pbi", "__pycache__"),
    )


def main():
    global PBIP, ROWS, SNAP
    parser = argparse.ArgumentParser()
    parser.add_argument("--snapshot", default=str(DEFAULT_SNAPSHOT))
    parser.add_argument("--skeleton", default=str(DEFAULT_SKELETON))
    parser.add_argument("--out", default=str(DEFAULT_OUT))
    args = parser.parse_args()

    snapshot = json.loads(Path(args.snapshot).read_text(encoding="utf-8"))
    ROWS = snapshot["rows"]
    SNAP = snapshot
    validate_snapshot(ROWS)

    PBIP = Path(args.out)
    seed_from_skeleton(Path(args.skeleton), PBIP)
    print("Skeleton:", Path(args.skeleton))
    ensure_skeleton_schemas(PBIP)
    write_tmdl_tables(ROWS)
    write_relationships()
    write_diagram(ROWS)

    pages = [page_overview()]
    for role in sorted(ROWS["Role"], key=lambda r: r["SortOrder"]):
        pages.append(page_role(role["RoleId"]))
    pages.append(page_tech())

    pages_dir = PBIP / "judgment.Report" / "definition" / "pages"
    if pages_dir.exists():
        shutil.rmtree(pages_dir)
    pages_dir.mkdir(parents=True)
    for pb in pages:
        pb.write()

    pages_meta = {
        "$schema": "https://developer.microsoft.com/json-schemas/fabric/item/report/definition/pagesMetadata/1.1.0/schema.json",
        "pageOrder": [pb.page_id for pb in pages],
        "activePageName": pages[0].page_id,
    }
    (pages_dir / "pages.json").write_text(
        json.dumps(pages_meta, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    used = validate_report(pages)
    (PBIP / "README.md").write_text(build_readme(), encoding="utf-8")
    print("Generated pages:", [pb.display_name for pb in pages])
    print("Pages:", len(pages), "Tables:", len(ROWS), "Rows:", sum(len(v) for v in ROWS.values()))
    print("Tables referenced in report:", used)
    print("Visuals:", sum(len(pb.visuals) for pb in pages))


if __name__ == "__main__":
    main()
