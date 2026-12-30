#!/usr/bin/env bash
# Rebuild the standalone frontend from the same ES-module sources the FastAPI
# console serves, then upload it to Cloudflare Pages.
#
# Demo and admin therefore use one UI source; the only difference is the
# server-side permission boundary for each principal.  Always deploy through
# this script (not a stale checked-in frontend/) so the public demo cannot drift
# back to an older screen.
#
# Usage:
#   scripts/deploy_frontend_pages.sh
#
# Optional environment variables:
#   FRONTEND_API_BASE        API origin written to config.js
#   JUDGMENT_PAGES_PROJECT   Cloudflare Pages project (default: judgment)
#   JUDGMENT_PAGES_BRANCH    Pages branch (default: main)
#   JUDGMENT_FRONTEND_DIR    Build output directory (default: frontend)
set -euo pipefail

cd "$(dirname "$0")/.."

PROJECT="${JUDGMENT_PAGES_PROJECT:-judgment}"
BRANCH="${JUDGMENT_PAGES_BRANCH:-main}"
OUT_DIR="${JUDGMENT_FRONTEND_DIR:-frontend}"

read_env_value() {
  local key="$1"
  [[ -f .env ]] || return 0
  awk -v key="${key}" -F= '
    $1 == key {
      sub(/^[^=]*=/, "")
      gsub(/\r$/, "")
      print
      exit
    }
  ' .env
}

api_base="${FRONTEND_API_BASE:-}"
if [[ -z "${api_base}" ]]; then
  api_base="$(read_env_value FRONTEND_API_BASE)"
fi
if [[ -z "${api_base}" ]]; then
  api_base="$(sed -n 's/^[[:space:]]*apiBase:[[:space:]]*"\([^"]*\)",.*/\1/p' \
    "${OUT_DIR}/config.js" 2>/dev/null | head -1 || true)"
fi
if [[ -z "${api_base}" ]]; then
  echo "錯誤：找不到 FRONTEND_API_BASE；請在 .env 設定或先建置既有 ${OUT_DIR}/config.js。" >&2
  exit 1
fi

if ! command -v uv >/dev/null 2>&1; then
  echo "錯誤：找不到 uv。" >&2
  exit 1
fi
if ! command -v npx >/dev/null 2>&1; then
  echo "錯誤：找不到 npx（需要 Node.js 才能部署 Pages）。" >&2
  exit 1
fi

echo "從 src/judgment/web/static 重建 ${OUT_DIR}…"
uv run python scripts/build_frontend.py \
  --out-dir "${OUT_DIR}" \
  --api-base "${api_base}"

echo "部署 ${OUT_DIR} 到 Cloudflare Pages（${PROJECT} / ${BRANCH}）…"
npx --yes wrangler@latest pages deploy "${OUT_DIR}" \
  --project-name "${PROJECT}" \
  --branch "${BRANCH}" \
  --commit-dirty=true
