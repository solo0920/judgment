# Frontend Graph Visualization Vendors

These browser bundles are checked into the repository so the graph explorer
works offline and satisfies the console CSP (`script-src 'self'`). They are
loaded lazily only after the user selects the corresponding package.

| File | Package | Version | License |
|---|---|---|---|
| `echarts.min.js` | `echarts` | 6.1.0 | Apache-2.0 |
| `vis-network.min.js` | `vis-network` | 10.3.18 | Apache-2.0 / MIT (dual) |
| `g6.min.js` | `@antv/g6` | 5.1.1 | MIT |
| `3d-force-graph.min.js` | `3d-force-graph` | 1.82.0 | MIT |

## Neo4j NVL

Neo4j Visualization Library (`@neo4j-nvl/base` 2.2.0) is **not bundled**.
Its license permits use only with Neo4j Aura or commercially licensed Neo4j
products; this local demo uses Neo4j Community. The UI lists NVL as a
disabled option with the license explanation instead of misrepresenting it
as available.

## Updating a bundle

1. Fetch the pinned package tarball from npm.
2. Copy the listed minified browser bundle and its license into
   `assets/vendor/`.
3. Update this table and rerun `node --test tests/frontend_graph.test.mjs`
   plus the graph explorer browser check.
