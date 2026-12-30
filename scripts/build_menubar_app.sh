#!/usr/bin/env bash
# Build the native macOS menu bar app into a self-contained .app bundle.
set -euo pipefail

cd "$(dirname "$0")/.."

APP_NAME="JudgmentMenuBar"
OUT_DIR="${JUDGMENT_MENUBAR_BUILD_DIR:-.run/menubar}"
APP_BUNDLE="${OUT_DIR}/${APP_NAME}.app"
ARCH="$(uname -m)"

if ! command -v swiftc >/dev/null 2>&1; then
  echo "錯誤：找不到 swiftc，請先安裝 Xcode Command Line Tools。" >&2
  exit 1
fi

rm -rf "${APP_BUNDLE}"
mkdir -p "${APP_BUNDLE}/Contents/MacOS" "${APP_BUNDLE}/Contents/Resources"

swiftc \
  -parse-as-library \
  -O \
  -target "${ARCH}-apple-macos13.0" \
  -framework SwiftUI \
  -framework AppKit \
  menubar/JudgmentMenuBar.swift \
  -o "${APP_BUNDLE}/Contents/MacOS/${APP_NAME}"

ICONSET="${OUT_DIR}/AppIcon.iconset"
rm -rf "${ICONSET}"
swift scripts/make_app_icon.swift \
  menubar/Resources/favicon.svg \
  "${ICONSET}"
iconutil -c icns "${ICONSET}" \
  -o "${APP_BUNDLE}/Contents/Resources/AppIcon.icns"
rm -rf "${ICONSET}"

cp menubar/Info.plist "${APP_BUNDLE}/Contents/Info.plist"
cp menubar/Resources/favicon.svg "${APP_BUNDLE}/Contents/Resources/favicon.svg"
cp menubar/Resources/menubar.svg "${APP_BUNDLE}/Contents/Resources/menubar.svg"
chmod +x "${APP_BUNDLE}/Contents/MacOS/${APP_NAME}"
plutil -lint "${APP_BUNDLE}/Contents/Info.plist" >/dev/null

# Local ad-hoc signing is enough for a per-user app; distribution would need
# a Developer ID certificate and notarization.
codesign --force --deep --sign - "${APP_BUNDLE}" >/dev/null 2>&1 || true

printf '%s\n' "${APP_BUNDLE}"
