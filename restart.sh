#!/usr/bin/env bash
# Compatibility alias.  All web lifecycle actions go through judgmentctl.
set -euo pipefail
cd "$(dirname "$0")"
exec ./judgmentctl restart web "$@"
