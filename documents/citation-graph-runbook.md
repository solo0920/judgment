# Citation Graph Runbook (015)

## Services and isolation

The citation graph uses two independent Neo4j Community 5.26 containers plus a
test-only fixture container:

- Quality sample: `judgment-neo4j-quality`, volume `judgment_neo4j_quality`,
  loopback `127.0.0.1:7688`, profile marker `quality_sample_v1`.
- Demo subset: `judgment-neo4j-demo`, volume `judgment_neo4j_demo`, loopback
  `127.0.0.1:7687`, profile marker `demo_securities_v1`.
- Test fixture: `judgment-neo4j-test` (`docker compose --profile test`),
  `127.0.0.1:7689`, volume `judgment_neo4j_test`.

Never merge the quality and demo containers: both profiles can overlap in
judgment `jid`s and Community only has one user database. The Graph API reads
only the demo container.

Required environment variables (secrets only in local `.env`):

```text
NEO4J_URI=bolt://127.0.0.1:7687
NEO4J_USER=neo4j
NEO4J_PASSWORD=...
NEO4J_QUALITY_URI=bolt://127.0.0.1:7688
NEO4J_QUALITY_USER=neo4j
NEO4J_QUALITY_PASSWORD=...
NEO4J_TEST_URI=bolt://127.0.0.1:7689
NEO4J_TEST_USER=neo4j
NEO4J_TEST_PASSWORD=...
```

Start the containers:

```bash
docker compose up -d neo4j-quality neo4j-demo
# Test fixture only:
docker compose --profile test up -d neo4j-test
```

## Prerequisites: 016 parser re-extraction

015 must not use legacy citations. Complete 016 parser acceptance and apply the
sealed 016 manifests before graph import, then validate the sealed samples and
build graph manifests:

```bash
uv run python scripts/build_citation_graph_manifest.py \
  --sealed-dir .run/citation-graph/manifests \
  --output-dir .run/citation-graph/graph-manifests
```

The graph manifest keeps only current PostgreSQL rows. Raw-only 016 candidates
are listed in `demo_securities_v1.raw-only.jsonl` and are not inserted into
PostgreSQL by 015.

## Import

Dry-run first (reads PostgreSQL, writes reports only; no Neo4j writes):

```bash
uv run python scripts/import_citation_graph.py \
  --profile quality_sample_v1 \
  --manifest .run/citation-graph/graph-manifests/quality_sample_v1.json \
  --dry-run --output-dir .run/citation-graph/quality-sample-dry-run

uv run python scripts/import_citation_graph.py \
  --profile demo_securities_v1 \
  --manifest .run/citation-graph/graph-manifests/demo_securities_v1.json \
  --dry-run --output-dir .run/citation-graph/demo-securities-dry-run
```

Apply to the matching isolated container:

```bash
uv run python scripts/import_citation_graph.py \
  --profile quality_sample_v1 \
  --manifest .run/citation-graph/graph-manifests/quality_sample_v1.json \
  --output-dir .run/citation-graph/quality-sample --batch-size 1000

uv run python scripts/import_citation_graph.py \
  --profile demo_securities_v1 \
  --manifest .run/citation-graph/graph-manifests/demo_securities_v1.json \
  --output-dir .run/citation-graph/demo-securities --batch-size 1000
```

The importer validates manifest profile, Neo4j port/isolation, and the target
container's `_GraphProfile` marker. It refuses non-empty containers without the
expected marker. Re-running is idempotent; stale judgment/article/law nodes are
removed using the current import run id. `citation_count` is never written to
the graph.

Unresolved citation reports are written under the selected `--output-dir`:

- `unresolved.jsonl`
- `unresolved.csv`
- `summary.md`
- `import-result.json`

Unresolved counts only parser-produced citations that failed mapping; it is not
a parser recall/miss metric.

## Audit and Graph API

Audit counts against PostgreSQL:

```bash
uv run python scripts/audit_citation_graph.py \
  --profile quality_sample_v1 \
  --manifest .run/citation-graph/graph-manifests/quality_sample_v1.json \
  --output-dir .run/citation-graph/quality-sample/audit

uv run python scripts/audit_citation_graph.py \
  --profile demo_securities_v1 \
  --manifest .run/citation-graph/graph-manifests/demo_securities_v1.json \
  --output-dir .run/citation-graph/demo-securities/audit
```

Read-only Graph API (v1 ADMIN_ONLY, reads only `demo_securities_v1`):

- `GET /api/graph/articles/relations?law_name=證券交易法&article_no=第171條&limit=10&offset=0`
- `GET /api/graph/articles/search?q=證券交易法`
- `GET /api/graph/nodes/search?q=證券交易法%20171&limit=12`
- `GET /api/graph/nodes/neighborhood?node_type=Article&node_id=<article_uid>&depth=2`
- `GET /api/graph/nodes/neighborhood?q=證券交易法%20171&depth=2`

The node search endpoint returns fuzzy matches across `Law`, `Article`, and
`Judgment` nodes. The neighborhood endpoint returns a bounded 2-hop (default)
subgraph with node/edge properties, hop labels, representative-node warnings,
and the `CITES` semantic note. Responses include source/import metadata
(`import_run_id`, `imported_at`, `parser_version`, `citations_hash`) where
applicable. If Neo4j is unconfigured/unavailable, the API returns explicit 503
errors rather than an empty success.

## UI

Admin console: sidebar **知識圖譜 › 條文關聯搜尋** (`#/graph/relations`),
**圖形關聯搜尋** (`#/graph/explorer`), and **圖形關聯說明** (`#/graph/guide`).

- 條文關聯搜尋 provides law/article query, co-cited article table, citing
  judgments with pagination, loading/empty/error states, source links, and the
  CITES semantic warning.
- 圖形關聯說明 (`#/graph/guide`) contains the Neo4j Native Graph Database
  feature/use-case showcase, model diagram, and Cypher example, with a direct
  link to graph search.
- 圖形關聯搜尋 focuses on interaction without the showcase at the top: fuzzy search with
  suggestions across laws/articles/judgments, a 2-layer interactive graph with
  per-node hover tooltips, click-to-recenter expansion, hover adjacency focus,
  and a package-specific graph-type selector: built-in SVG offers radial,
  force, hierarchical, pseudo-3D sphere and relation table; Canvas 3D is a
  dependency-free Canvas 2D renderer with ten selectable 3D effects (deep
  orbit lights, aurora veil, solar corona, nebula spiral, crystal lattice,
  cyber pulse, emerald torus, violet helix, ice prism, holo blueprint)
  featuring glow spheres, flowing link particles, drag rotation, wheel/pinch
  zoom, click-to-focus adjacency, and double-click/recenter expansion;
  ECharts offers force, circular, concentric, hierarchy and 3D-projection;
  vis-network offers
  ForceAtlas2, Barnes-Hut, Repulsion, hierarchical UD/LR and radial; G6 offers
  D3 Force, Force, Force Atlas 2, Fruchterman, MDS, Circular, Concentric,
  Grid, Radial, Dagre and AntV Dagre; 3d-force-graph offers 3D force (d3),
  DAG top-down/radial-out, and fixed radial/hierarchy/sphere projections
  (ngraph is listed as disabled because CSP blocks unsafe-eval); NVL lists
  Force Directed, D3 Force, Hierarchical, Circular, Grid and Free as
  disabled-license metadata. It also includes a 10-palette color
  theme selector (court / law-name dark / article light / edge colors; law and
  article nodes from the same source share a hue while different laws rotate
  hues), and 1–4 layer expansion depth control (default 2). It also offers a **使用套件** selector:
  built-in SVG, Canvas 3D (pure Canvas 2D, no vendor bundle), Apache ECharts
  6.1.0, PyVis's vis-network 10.3.18 engine, AntV G6 5.1.1, and
  3d-force-graph 1.82.0. External packages are bundled locally under
  `src/judgment/web/static/assets/vendor/` and lazy-loaded on selection so the
  page remains offline-capable under the existing CSP. Neo4j NVL 2.2.0 is
  listed as a disabled option because its license permits use only with Neo4j
  Aura or commercially licensed Neo4j products, not Community. The graph is
  deliberately capped per node kind and reports truncation warnings; it is a
  representative subgraph, not the full citation neighborhood.

Non-admin/demo visitors do not get these routes in v1; no demo feature
whitelist was expanded.

## Evaluation and acceptance

- Evaluation questions contract: `specs/015-citation-graph/contracts/evaluation-questions.json`
  (`review_status: pending_human_T040`).
- Evaluation runner: `scripts/evaluate_citation_graph_methods.py` (SQL, Neo4j,
  vector; outputs JSON/CSV/Markdown under `.run/citation-graph/evaluation/`).
- Human acceptance packets/draft report: `.run/citation-graph/acceptance/`
  (`t028-precision-review.jsonl`, `t029-recall-review.jsonl`, `report.md`).
- T031/T032/T040 require human review/signoff; requirements page update T042 is
  intentionally gated until those approvals complete.

## Known limitations

- First version imports only the quality sample (1,000) and current
  PostgreSQL-backed securities demo subset (20,808); it does not import all
  4.7M judgments and does not insert the 7,362 raw-only candidates into
  PostgreSQL.
- Qdrant index rebuild is not triggered by graph import; 016 dry-run index
  impact lists remain the separate source for Qdrant refresh.
- Historical article versions are not part of v1 graph scope.
