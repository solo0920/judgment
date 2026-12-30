#!/usr/bin/env bash
# Manual refresh pipeline for the judicial observatory v2 acceptance package.
# Intentionally not registered as a cron/LaunchAgent (decision D-07).
set -euo pipefail
cd "$(dirname "$0")/.."

echo "[1/9] P3 outcome extraction (resume-safe)"
uv run python scripts/observatory_extract_outcomes.py --resume --workers 8

echo "[2/9] full-corpus keyword scan"
uv run python scripts/observatory_export_keywords.py

echo "[3/9] title slices (month x case / evidence x case)"
uv run python scripts/observatory_export_title_slices.py

echo "[4/9] Taiwan CPI"
uv run python scripts/observatory_export_cpi.py

echo "[5/9] DimLegalVersion (observatory_legal_versions)"
uv run python scripts/observatory_legal_versions.py

echo "[6/9] Neo4j / Qdrant snapshot"
uv run python scripts/observatory_graph_qdrant_probe.py

echo "[7/9] P0/P3 DQ probe"
uv run python scripts/observatory_dq_probe.py

echo "[8/9] rebuild obs_data.js bundle + validation sample"
uv run python scripts/observatory_export_bundle.py --refresh-outcomes
uv run python scripts/observatory_export_validation_sample.py

echo "[9/9] rebuild PBIP + acceptance report"
uv run python scripts/observatory_pbip_build.py
rm -rf powerbi/observatory
cp -R build/observatory/pbip powerbi/observatory
uv run python scripts/observatory_acceptance_report.py
echo "Refresh complete. Re-run tests and deploy with scripts/deploy_frontend_pages.sh."
