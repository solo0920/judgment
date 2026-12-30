from __future__ import annotations

from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from judgment.config import Settings
from judgment.graph.queries import GraphQueryError
from judgment.models import Base
from judgment.web.app import create_app
from judgment.web.route_policy import policy_for


class FakeGraphService:
    def search_articles(self, query: str, *, limit: int = 20, law_name: str = ""):
        if query == "boom":
            raise GraphQueryError("Neo4j 查詢失敗：boom", status_code=503, code="neo4j_query_failed")
        return [
            {
                "law_name": "證券交易法",
                "source_type": "law",
                "law_key": "證券交易法",
                "article_no": "第171條",
                "article_match_key": "第171條",
            }
        ][:limit]

    def search_nodes(self, query: str, *, limit: int = 12):
        if query == "boom":
            raise GraphQueryError("Neo4j 查詢失敗：boom", status_code=503, code="neo4j_query_failed")
        items = [
            {
                "key": "Article:uid-171",
                "kind": "Article",
                "id": "uid-171",
                "label": "第171條",
                "subtitle": "證券交易法",
                "title": "證券交易法 第171條",
                "properties": {
                    "article_uid": "uid-171",
                    "article_no": "第171條",
                    "article_match_key": "第171條",
                    "law_name": "證券交易法",
                },
                "hop": 0,
                "stats": {},
            },
            {
                "key": "Judgment:J1",
                "kind": "Judgment",
                "id": "J1",
                "label": "最高法院",
                "subtitle": "20260101",
                "title": "最高法院 · J1",
                "properties": {"jid": "J1", "court_normalized": "最高法院"},
                "hop": 0,
                "stats": {},
            },
            {
                "key": "Law:law-uid",
                "kind": "Law",
                "id": "law-uid",
                "label": "證券交易法",
                "subtitle": "law",
                "title": "證券交易法",
                "properties": {"law_uid": "law-uid", "law_name": "證券交易法"},
                "hop": 0,
                "stats": {},
            },
        ]
        if query == "不存在":
            return []
        return items[:limit]

    def node_neighborhood(
        self,
        *,
        node_type: str = "",
        node_id: str = "",
        query: str = "",
        depth: int = 2,
    ):
        if not node_id and not query:
            raise GraphQueryError(
                "請提供 node_type/node_id 或查詢字串。",
                status_code=422,
                code="missing_node_reference",
            )
        if query:
            matches = self.search_nodes(query, limit=1)
            if not matches:
                raise GraphQueryError(
                    "找不到符合的法規、條文或判決。",
                    status_code=404,
                    code="graph_node_not_found",
                )
            node_type = matches[0]["kind"]
            node_id = matches[0]["id"]
        if node_type.lower() not in {"article", "law", "judgment"}:
            raise GraphQueryError(
                "node_type 必須是 Article、Law 或 Judgment。",
                status_code=422,
                code="invalid_node_type",
            )
        if node_id == "missing":
            raise GraphQueryError(
                "找不到指定的節點。",
                status_code=404,
                code="graph_node_not_found",
            )
        if node_type.lower() == "judgment":
            center = self.search_nodes("J1", limit=2)[1]
        elif node_type.lower() == "law":
            center = self.search_nodes("證券交易法", limit=3)[2]
        else:
            center = self.search_nodes("證券交易法", limit=1)[0]
        nodes = [center]
        edges = []
        if center["kind"] == "Article":
            law = self.search_nodes("證券交易法", limit=3)[2]
            judgment = dict(self.search_nodes("證券交易法", limit=2)[1])
            judgment["hop"] = 1
            judgment["degree"] = 1
            law["hop"] = 1
            law["degree"] = 1
            nodes.extend([law, judgment])
            edges.append(
                {
                    "key": f"PART_OF:{center['key']}->{law['key']}",
                    "kind": "PART_OF",
                    "label": "屬於",
                    "source": center["key"],
                    "target": law["key"],
                    "properties": {},
                }
            )
            edges.append(
                {
                    "key": f"CITES:{judgment['key']}->{center['key']}",
                    "kind": "CITES",
                    "label": "引用",
                    "source": judgment["key"],
                    "target": center["key"],
                    "properties": {},
                }
            )
        center["degree"] = len(edges)
        return {
            "profile": "demo_securities_v1",
            "center": center,
            "center_key": center["key"],
            "depth": depth,
            "nodes": nodes,
            "edges": edges,
            "counts": {
                "nodes": len(nodes),
                "edges": len(edges),
                "by_kind": {"Law": 1, "Article": 1, "Judgment": 1},
                "truncated": False,
                "limits": {"articles": 8, "judgments": 6, "laws": 4},
            },
            "semantic_note": "CITES 只代表判決引用條文，不代表違反、適用或判決結果。",
            "warnings": [],
        }

    def article_relations(
        self,
        *,
        law_name: str,
        article_no: str,
        source_type: str = "",
        limit: int = 10,
        offset: int = 0,
        co_cited_limit: int = 20,
    ):
        if not law_name or not article_no:
            raise GraphQueryError("law_name 與 article_no 為必要參數。", status_code=422, code="missing_query_parameters")
        if law_name == "不存在法":
            raise GraphQueryError("找不到指定的現行法規條文。", status_code=404, code="article_not_found")
        if law_name == "壞掉":
            raise GraphQueryError("Neo4j 未設定。", status_code=503, code="neo4j_not_configured")
        return {
            "profile": "demo_securities_v1",
            "article": {
                "law_name": law_name,
                "source_type": source_type or "law",
                "law_key": law_name,
                "article_no": article_no,
                "article_match_key": "第171條",
                "article_uid": "uid-171",
                "law_uid": "uid-law",
                "import_run_id": "run-1",
                "imported_at": "2026-01-01T00:00:00Z",
            },
            "co_cited_articles": [],
            "citing_judgments": [
                {
                    "jid": "J1",
                    "court_normalized": "最高法院",
                    "jdate": "20260101",
                    "citation_texts": ["證券交易法第171條"],
                    "parser_version": "016-citation-parser-v1",
                }
            ],
            "counts": {
                "citing_judgments_total": 1,
                "co_cited_articles_returned": 0,
                "limit": limit,
                "offset": offset,
            },
            "semantic_note": "CITES 只代表判決引用條文，不代表違反、適用或判決結果。",
            "warnings": [],
        }


@pytest.fixture()
def graph_client(tmp_path: Path):
    data_dir = tmp_path / "data"
    data_dir.mkdir()
    (tmp_path / "judgments").mkdir()
    engine = create_engine(
        "sqlite+pysqlite:///:memory:",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
        future=True,
    )
    Base.metadata.create_all(engine)
    session_factory = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False, future=True)
    settings = Settings(
        database_url="sqlite+pysqlite:///:memory:",
        law_data_dir=data_dir,
        law_api_url="https://example.test/law",
        order_api_url="https://example.test/order",
        judgment_data_dir=tmp_path / "judgments",
        judgment_law_list=Path(__file__).resolve().parents[1] / "documents" / "金融法規.md",
        auto_create_schema=False,
        allow_local_admin_bypass=True,
        disable_background_tasks=True,
    )
    app = create_app(settings=settings, session_factory=session_factory, data_dir=data_dir)
    app.state.graph_service = FakeGraphService()
    with TestClient(app) as client:
        yield client


def test_graph_routes_are_admin_only() -> None:
    assert policy_for("GET", "/api/graph/articles/relations") == "ADMIN_ONLY"
    assert policy_for("GET", "/api/graph/articles/search") == "ADMIN_ONLY"
    assert policy_for("GET", "/api/graph/nodes/search") == "ADMIN_ONLY"
    assert policy_for("GET", "/api/graph/nodes/neighborhood") == "ADMIN_ONLY"
    from judgment.web.route_policy import load_demo_policies

    assert not any("graph" in key for key in load_demo_policies())


def test_graph_relations_api_returns_metadata_and_pagination(graph_client) -> None:
    response = graph_client.get(
        "/api/graph/articles/relations",
        params={"law_name": "證券交易法", "article_no": "第171條", "limit": 5, "offset": 2},
    )
    assert response.status_code == 200
    assert response.headers.get("cache-control") == "no-store"
    payload = response.json()
    assert payload["profile"] == "demo_securities_v1"
    assert payload["article"]["law_name"] == "證券交易法"
    assert payload["citing_judgments"][0]["jid"] == "J1"
    assert payload["counts"]["limit"] == 5
    assert payload["counts"]["offset"] == 2
    assert payload["semantic_note"]


def test_graph_api_errors_are_distinguishable(graph_client) -> None:
    missing = graph_client.get("/api/graph/articles/relations")
    assert missing.status_code == 422
    assert missing.json()["code"] == "missing_query_parameters"
    not_found = graph_client.get(
        "/api/graph/articles/relations",
        params={"law_name": "不存在法", "article_no": "第1條"},
    )
    assert not_found.status_code == 404
    assert not_found.json()["code"] == "article_not_found"
    unavailable = graph_client.get(
        "/api/graph/articles/relations",
        params={"law_name": "壞掉", "article_no": "第1條"},
    )
    assert unavailable.status_code == 503
    assert unavailable.json()["code"] == "neo4j_not_configured"
    bad_query = graph_client.get("/api/graph/articles/search", params={"q": "   "})
    assert bad_query.status_code == 422
    failed_search = graph_client.get("/api/graph/articles/search", params={"q": "boom"})
    assert failed_search.status_code == 503


def test_graph_search_api(graph_client) -> None:
    response = graph_client.get("/api/graph/articles/search", params={"q": "證券交易法", "limit": 5})
    assert response.status_code == 200
    payload = response.json()
    assert payload["count"] == 1
    assert payload["items"][0]["article_no"] == "第171條"


def test_graph_node_search_api(graph_client) -> None:
    response = graph_client.get("/api/graph/nodes/search", params={"q": "證券交易法", "limit": 2})
    assert response.status_code == 200
    assert response.headers.get("cache-control") == "no-store"
    payload = response.json()
    assert payload["count"] == 2
    assert [item["kind"] for item in payload["items"]] == ["Article", "Judgment"]
    empty = graph_client.get("/api/graph/nodes/search", params={"q": "   "})
    assert empty.status_code == 422
    assert empty.json()["code"] == "invalid_query"
    failed = graph_client.get("/api/graph/nodes/search", params={"q": "boom"})
    assert failed.status_code == 503


def test_graph_neighborhood_api(graph_client) -> None:
    response = graph_client.get(
        "/api/graph/nodes/neighborhood",
        params={"node_type": "Article", "node_id": "uid-171", "depth": 2},
    )
    assert response.status_code == 200
    assert response.headers.get("cache-control") == "no-store"
    payload = response.json()
    assert payload["profile"] == "demo_securities_v1"
    assert payload["center"]["kind"] == "Article"
    assert payload["depth"] == 2
    assert {node["kind"] for node in payload["nodes"]} == {"Article", "Law", "Judgment"}
    assert {edge["kind"] for edge in payload["edges"]} == {"PART_OF", "CITES"}
    assert payload["counts"]["limits"]["articles"] == 8
    assert payload["semantic_note"]

    by_query = graph_client.get("/api/graph/nodes/neighborhood", params={"q": "證券交易法"})
    assert by_query.status_code == 200
    assert by_query.json()["center"]["title"] == "證券交易法 第171條"
    depth_three = graph_client.get(
        "/api/graph/nodes/neighborhood",
        params={"node_type": "Article", "node_id": "uid-171", "depth": 3},
    )
    assert depth_three.status_code == 200
    assert depth_three.json()["depth"] == 3
    depth_four = graph_client.get(
        "/api/graph/nodes/neighborhood",
        params={"node_type": "Article", "node_id": "uid-171", "depth": 4},
    )
    assert depth_four.status_code == 200
    assert depth_four.json()["depth"] == 4
    out_of_range = graph_client.get(
        "/api/graph/nodes/neighborhood",
        params={"node_type": "Article", "node_id": "uid-171", "depth": 5},
    )
    assert out_of_range.status_code == 422


def test_graph_neighborhood_errors_are_distinguishable(graph_client) -> None:
    missing = graph_client.get("/api/graph/nodes/neighborhood")
    assert missing.status_code == 422
    assert missing.json()["code"] == "missing_node_reference"
    invalid = graph_client.get(
        "/api/graph/nodes/neighborhood",
        params={"node_type": "Company", "node_id": "uid-1"},
    )
    assert invalid.status_code == 422
    assert invalid.json()["code"] == "invalid_node_type"
    not_found = graph_client.get(
        "/api/graph/nodes/neighborhood",
        params={"node_type": "Article", "node_id": "missing"},
    )
    assert not_found.status_code == 404
    assert not_found.json()["code"] == "graph_node_not_found"
    no_query_match = graph_client.get(
        "/api/graph/nodes/neighborhood",
        params={"q": "不存在"},
    )
    assert no_query_match.status_code == 404
    assert no_query_match.json()["code"] == "graph_node_not_found"


def test_graph_explorer_frontend_wiring() -> None:
    root = Path(__file__).resolve().parents[1]
    static = root / "src" / "judgment" / "web" / "static"
    index_html = (static / "index.html").read_text(encoding="utf-8")
    graph_js = (static / "assets" / "js" / "pages" / "graph.js").read_text(
        encoding="utf-8"
    )
    explorer_js = (
        static / "assets" / "js" / "pages" / "graph_explorer.js"
    ).read_text(encoding="utf-8")
    requirements_js = (
        static / "assets" / "js" / "pages" / "requirements.js"
    ).read_text(encoding="utf-8")
    styles = (static / "assets" / "styles.css").read_text(encoding="utf-8")
    canvas3d_js = (
        static / "assets" / "js" / "pages" / "graph_canvas3d.js"
    ).read_text(encoding="utf-8")
    vendors_js = (
        static / "assets" / "js" / "pages" / "graph_vendors.js"
    ).read_text(encoding="utf-8")
    build_script = (root / "scripts" / "build_frontend.py").read_text(
        encoding="utf-8"
    )

    assert 'data-nav-tab="explorer"' in index_html
    assert 'href="#/graph/explorer"' in index_html
    assert "圖形關聯搜尋" in index_html
    assert 'data-nav-tab="guide"' in index_html
    assert 'href="#/graph/guide"' in index_html
    assert "圖形關聯說明" in index_html
    assert 'routeSubTab("graph", GRAPH_TABS, "relations")' in graph_js
    assert 'from "./graph_explorer.js"' in graph_js
    assert '#/graph/explorer' in requirements_js
    for marker in (
        "GRAPH_VIEW_MODES",
        "GRAPH_CANVAS3D_EFFECTS",
        "GRAPH_PACKAGE_LAYOUTS",
        "GRAPH_PALETTES",
        "GRAPH_RENDER_PACKAGES",
        "mountCanvas3DGraph",
        "canvas3d",
        "data-graph-canvas3d-stage",
        "data-graph-canvas3d-canvas",
        "layoutsForPackage",
        "renderGraphLayoutButtons",
        "renderGraphPaletteButtons",
        "renderGraphDepthButtons",
        "computeHierarchyLayout",
        "NEO4J_FEATURES",
        "NEO4J_USE_CASES",
        "renderNeo4jShowcase",
        "renderGraphGuidePage",
        "renderGraphGuide",
        "renderGraphExplorerGraph",
        "renderGraphPackageButtons",
        "computeForceLayout",
        "computeSphereLayout",
        "data-graph-view-mode",
        "data-graph-package",
        "data-graph-palette",
        "data-graph-depth",
        "點擊：以此節點為中心展開",
        "CITES 只代表判決引用條文",
    ):
        assert marker in explorer_js
    for marker in (
        "GRAPH_CANVAS3D_EFFECTS",
        "computeCanvas3DLayout",
        "mountCanvas3DGraph",
        "deep-orbit-lights",
        "aurora-veil",
        "solar-corona",
        "nebula-spiral",
        "crystal-lattice",
        "cyber-pulse",
        "emerald-torus",
        "violet-helix",
        "ice-prism",
        "holo-blueprint",
        "particleStyle",
    ):
        assert marker in canvas3d_js
    for marker in (
        "mountECharts",
        "mountVisNetwork",
        "mountG6",
        "mount3dForceGraph",
        "assets/vendor/echarts.min.js",
        "assets/vendor/vis-network.min.js",
        "assets/vendor/g6.min.js",
        "assets/vendor/3d-force-graph.min.js",
    ):
        assert marker in vendors_js
    assert 'type: "hover-activate"' in vendors_js
    assert 'degree: 1' in vendors_js
    assert 'inactiveState: "inactive"' not in vendors_js
    vendor_dir = static / "assets" / "vendor"
    for filename in (
        "echarts.min.js",
        "vis-network.min.js",
        "g6.min.js",
        "3d-force-graph.min.js",
        "README.md",
    ):
        path = vendor_dir / filename
        assert path.is_file(), filename
        assert path.stat().st_size > 500, filename
    assert "Neo4j Aura" in (vendor_dir / "README.md").read_text(encoding="utf-8")
    assert "copytree(vendor_dir" in build_script
    for marker in (
        "neo4j-showcase",
        "graph-explorer-canvas--sphere",
        "graph-mode-btn",
        "graph-mode-btn.is-disabled",
        "graph-palette-btn",
        "graph-palette-swatch",
        "graph-result-options",
        "graph-option-select",
        "graph-external-host",
        "graph-vendor-tooltip",
        "graph-node-shape",
        "graph-canvas3d-stage",
        "graph-canvas3d-canvas",
        "graph-canvas3d-tooltip",
        "graph-canvas3d-focus",
        "--graph-canvas-bg",
    ):
        assert marker in styles


def test_graph_query_service_refuses_non_demo_profile() -> None:
    from judgment.graph.queries import GraphQueryError, GraphQueryService

    with pytest.raises(GraphQueryError) as exc:
        GraphQueryService(object(), profile="quality_sample_v1")
    assert exc.value.status_code == 403
    assert exc.value.code == "graph_profile_forbidden"


def test_graph_query_helpers_split_and_normalize() -> None:
    from judgment.graph.queries import (
        GraphQueryError,
        _fuzzy_score,
        _normalize_node_kind,
        _split_graph_query,
    )

    assert _split_graph_query("證券交易法 171") == ("171", "證券交易法")
    assert _split_graph_query("證交 157-1") == ("157-1", "證交")
    assert _split_graph_query("證券交易法171") == ("171", "證券交易法")
    assert _split_graph_query("157-1") == ("157-1", "")
    assert _split_graph_query("TPSM,115,台上,3947,20260930,1") == (
        "TPSM,115,台上,3947,20260930,1",
        "",
    )
    assert _normalize_node_kind("article") == "Article"
    assert _normalize_node_kind("Judgment") == "Judgment"
    with pytest.raises(GraphQueryError) as exc:
        _normalize_node_kind("Company")
    assert exc.value.code == "invalid_node_type"
    assert (
        _fuzzy_score(
            "171",
            law_name="證券交易法",
            article_match_key="第171條",
            article_no="第 171 條",
            law_name_filter="證交",
        )
        == 100
    )


def test_graph_article_shorthand_normalization() -> None:
    from judgment.graph.queries import _fuzzy_score, normalize_article_query

    assert normalize_article_query("30") == "第30條"
    assert normalize_article_query("30條") == "第30條"
    assert normalize_article_query("第30條") == "第30條"
    assert normalize_article_query("第30") == "第30條"
    assert normalize_article_query("157-1") == "第157-1條"
    assert normalize_article_query("157之1條") == "第157之1條"
    assert normalize_article_query("第157之1") == "第157之1條"
    assert (
        _fuzzy_score(
            "30",
            law_name="證券交易法",
            article_match_key="第30條",
            article_no="第 30 條",
        )
        == 100
    )
    assert (
        _fuzzy_score(
            "證交",
            law_name="證券交易法",
            article_match_key="第171條",
            article_no="第 171 條",
        )
        > 0
    )
    assert (
        _fuzzy_score(
            "30",
            law_name="證券交易法",
            article_match_key="第30條",
            article_no="第 30 條",
            law_name_filter="銀行法",
        )
        == -1
    )
