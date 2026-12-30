#!/usr/bin/env bash
# Install the native Judgment menu bar app as a per-user LaunchAgent.
#
# Usage:
#   bash scripts/deploy_menubar_macos.sh
#   bash scripts/deploy_menubar_macos.sh --status
#   bash scripts/deploy_menubar_macos.sh --restart
#   bash scripts/deploy_menubar_macos.sh --uninstall
#   bash scripts/deploy_menubar_macos.sh --build-only
set -euo pipefail

LABEL="${JUDGMENT_MENUBAR_AGENT_LABEL:-com.judgment.menubar}"
DOMAIN="gui/$(id -u)"
REPO_DIR="$(cd "$(dirname "$0")/.." && pwd)"
APP_NAME="JudgmentMenuBar"
APP_DIR="${JUDGMENT_MENUBAR_APP_DIR:-/Applications}"
if [[ ! -w "${APP_DIR}" ]]; then
  APP_DIR="${HOME}/Applications"
fi
DEST="${APP_DIR}/${APP_NAME}.app"
LEGACY_DEST="${HOME}/Applications/${APP_NAME}.app"
PLIST="${HOME}/Library/LaunchAgents/${LABEL}.plist"
LOG_FILE="${HOME}/Library/Logs/judgment-menubar.log"

usage() {
  cat <<'EOF'
Install the native Judgment menu bar app.

Usage:
  bash scripts/deploy_menubar_macos.sh
  bash scripts/deploy_menubar_macos.sh --status
  bash scripts/deploy_menubar_macos.sh --restart
  bash scripts/deploy_menubar_macos.sh --uninstall
  bash scripts/deploy_menubar_macos.sh --build-only
EOF
}

require_macos() {
  if [[ "$(uname -s)" != "Darwin" ]]; then
    echo "此腳本只支援 macOS（目前：$(uname -s)）。" >&2
    exit 1
  fi
  if ! command -v swiftc >/dev/null 2>&1; then
    echo "找不到 swiftc，請先安裝 Xcode Command Line Tools。" >&2
    exit 1
  fi
}

agent_loaded() {
  launchctl print "${DOMAIN}/${LABEL}" >/dev/null 2>&1
}

wait_for_unload() {
  local attempts="${1:-40}"
  for _ in $(seq 1 "${attempts}"); do
    if ! agent_loaded; then
      return 0
    fi
    sleep 0.5
  done
  return 1
}

bootstrap_agent() {
  local attempt
  # An explicit install/reinstall should also restore login auto-start even if
  # the user had switched it off from the menu.
  launchctl enable "${DOMAIN}/${LABEL}" >/dev/null 2>&1 || true
  for attempt in $(seq 1 10); do
    if launchctl bootstrap "${DOMAIN}" "${PLIST}" 2>/dev/null; then
      return 0
    fi
    sleep 1
  done
  echo "錯誤：無法 bootstrap ${LABEL}。" >&2
  return 1
}

show_status() {
  echo "LaunchAgent：${LABEL}"
  echo "App：${DEST}"
  echo "Plist：${PLIST}"
  echo "日誌：${LOG_FILE}"
  echo
  if agent_loaded; then
    echo "launchd：已載入"
    launchctl print "${DOMAIN}/${LABEL}" 2>/dev/null \
      | grep -E '^\s*(state|pid|last exit code|program) =' | sed 's/^/  /' || true
  else
    echo "launchd：未載入"
  fi
  if [[ -f "${LOG_FILE}" ]]; then
    echo
    echo "最近日誌："
    tail -n 10 "${LOG_FILE}" | sed 's/^/  /'
  fi
}

xml_escape() {
  local value="$1"
  value="${value//&/&amp;}"
  value="${value//</&lt;}"
  value="${value//>/&gt;}"
  printf '%s' "${value}"
}

build_app() {
  local built
  built="$(bash "${REPO_DIR}/scripts/build_menubar_app.sh" | tail -1)"
  if [[ ! -d "${built}" ]]; then
    echo "建置失敗：找不到 ${built}" >&2
    exit 1
  fi
  printf '%s' "${built}"
}

install_agent() {
  require_macos
  local built
  built="$(build_app)"

  mkdir -p "${APP_DIR}" "${HOME}/Library/LaunchAgents" "${HOME}/Library/Logs"
  launchctl bootout "${DOMAIN}/${LABEL}" >/dev/null 2>&1 || true
  rm -rf "${DEST}"
  if [[ "${DEST}" != "${LEGACY_DEST}" ]]; then
    rm -rf "${LEGACY_DEST}"
  fi
  cp -R "${built}" "${DEST}"
  xattr -dr com.apple.quarantine "${DEST}" >/dev/null 2>&1 || true
  codesign --force --deep --sign - "${DEST}" >/dev/null 2>&1 || true
  /System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/lsregister \
    -f "${DEST}" >/dev/null 2>&1 || true

  local repo_xml log_xml
  repo_xml="$(xml_escape "${REPO_DIR}")"
  log_xml="$(xml_escape "${LOG_FILE}")"

  cat >"${PLIST}" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key>
  <string>${LABEL}</string>
  <key>ProgramArguments</key>
  <array>
    <string>${DEST}/Contents/MacOS/${APP_NAME}</string>
  </array>
  <key>RunAtLoad</key>
  <true/>
  <key>KeepAlive</key>
  <dict>
    <key>SuccessfulExit</key>
    <false/>
  </dict>
  <key>ThrottleInterval</key>
  <integer>10</integer>
  <key>LimitLoadToSessionType</key>
  <string>Aqua</string>
  <key>ProcessType</key>
  <string>Interactive</string>
  <key>EnvironmentVariables</key>
  <dict>
    <key>JUDGMENT_REPO_DIR</key>
    <string>${repo_xml}</string>
    <key>PATH</key>
    <string>/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin</string>
  </dict>
  <key>StandardOutPath</key>
  <string>${log_xml}</string>
  <key>StandardErrorPath</key>
  <string>${log_xml}</string>
</dict>
</plist>
EOF
  chmod 600 "${PLIST}"
  touch "${LOG_FILE}"
  chmod 600 "${LOG_FILE}" 2>/dev/null || true
  plutil -lint "${PLIST}" >/dev/null

  launchctl bootout "${DOMAIN}/${LABEL}" >/dev/null 2>&1 || true
  wait_for_unload 80 || true
  bootstrap_agent
  echo "已安裝 ${LABEL}。"
  echo "  App：${DEST}"
  echo "  Plist：${PLIST}"
  echo "  日誌：${LOG_FILE}"
  echo
  echo "選單列圖示應已出現；若沒有，請執行："
  echo "  launchctl kickstart -k ${DOMAIN}/${LABEL}"
}

uninstall_agent() {
  launchctl bootout "${DOMAIN}/${LABEL}" >/dev/null 2>&1 || true
  rm -f "${PLIST}"
  rm -rf "${DEST}"
  if [[ "${DEST}" != "${LEGACY_DEST}" ]]; then
    rm -rf "${LEGACY_DEST}"
  fi
  echo "已移除 ${LABEL} 與 ${DEST}。"
}

restart_agent() {
  if ! agent_loaded; then
    echo "尚未載入 ${LABEL}；請先執行 bash $0。" >&2
    exit 1
  fi
  launchctl kickstart -k "${DOMAIN}/${LABEL}"
  echo "已重啟 ${LABEL}。"
}

case "${1:-}" in
  -h|--help)
    usage
    exit 0
    ;;
  --status)
    show_status
    ;;
  --restart)
    restart_agent
    ;;
  --uninstall)
    uninstall_agent
    ;;
  --build-only)
    build_app
    ;;
  "")
    install_agent
    ;;
  *)
    echo "未知參數：$1" >&2
    usage >&2
    exit 2
    ;;
esac
