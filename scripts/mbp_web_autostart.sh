#!/usr/bin/env bash
# Foreground service runner for the Judgment web console on the MBP.
#
# Installed by scripts/deploy_web_macos.sh as the com.judgment.web
# LaunchAgent with KeepAlive=true.  launchd owns the process: if it exits,
# launchd starts it again after ThrottleInterval.  There is no tmux session
# and no periodic watchdog in this mode.
set -euo pipefail

REPO_DIR="$(cd "$(dirname "$0")/.." && pwd)"
PORT="${JUDGMENT_PORT:-9200}"
export PATH="${HOME}/.local/bin:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin"
export TERM="${TERM:-xterm-256color}"

cd "${REPO_DIR}"

log() {
  printf '[%s] %s\n' "$(date '+%Y-%m-%d %H:%M:%S')" "$*"
}

log "com.judgment.web service starting: ${REPO_DIR}"

# OrbStack may not be running yet at login.  Request it in the background and
# wait for the Docker daemon before touching the database or running up.sh.
if ! command -v docker >/dev/null 2>&1; then
  log "ERROR: docker not found in PATH"
  exit 1
fi

orbstack_process_running() {
  pgrep -x OrbStack >/dev/null 2>&1 \
    || pgrep -f "/Applications/OrbStack.app/Contents/MacOS/OrbStack" \
      >/dev/null 2>&1
}

if ! docker info >/dev/null 2>&1; then
  if orbstack_process_running; then
    # OrbStack is already running but its Docker daemon is unavailable.
    # Relaunching the app here would only add noise and can race with its
    # own recovery; just wait for the socket to come back.
    log "OrbStack is running but Docker is not ready; waiting"
  else
    log "Docker not ready; requesting OrbStack start in background"
    open -gja OrbStack >/dev/null 2>&1 || true
  fi
fi
docker_ready=0
for _ in $(seq 1 150); do
  if docker info >/dev/null 2>&1; then
    docker_ready=1
    break
  fi
  sleep 2
done
if [[ "${docker_ready}" != "1" ]]; then
  log "ERROR: Docker daemon not ready after 300 seconds"
  exit 1
fi

# Start PostgreSQL, Qdrant and the reranker, but not another web process.
# up.sh is idempotent; JUDGMENT_DEPS_ONLY makes it exit before the backend
# startup section so this script can exec the web process itself.
log "starting dependencies via ./up.sh (deps-only)"
JUDGMENT_DEPS_ONLY=1 "${REPO_DIR}/up.sh"

log "starting judgment-web on 127.0.0.1:${PORT}"
exec uv run judgment-web --host 127.0.0.1 --port "${PORT}"
