#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────
#  60-Day Rust + AI Learning — Daily Noon Launcher
#  Opens the SPA in your browser via a local HTTP server.
#  Runs Mon–Fri at 12:00; called by cron (see crontab entry).
# ─────────────────────────────────────────────────────────────

set -euo pipefail

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PORT=8765
URL="http://localhost:${PORT}"
LOG="${DIR}/launch.log"

# ── Already running? ─────────────────────────────────────────
if lsof -ti tcp:"${PORT}" &>/dev/null; then
  echo "$(date '+%F %T')  Server already on :${PORT} — opening browser" >> "${LOG}"
else
  echo "$(date '+%F %T')  Starting HTTP server on :${PORT}" >> "${LOG}"
  # python3 is always available; fallback to npx serve
  if command -v python3 &>/dev/null; then
    nohup python3 -m http.server "${PORT}" --directory "${DIR}" \
      >> "${LOG}" 2>&1 &
  elif command -v npx &>/dev/null; then
    nohup npx --yes serve "${DIR}" -p "${PORT}" \
      >> "${LOG}" 2>&1 &
  else
    echo "$(date '+%F %T')  ERROR: no python3 or npx found" >> "${LOG}"
    exit 1
  fi
  # Give the server a moment to start
  sleep 1
fi

# ── Open browser ─────────────────────────────────────────────
echo "$(date '+%F %T')  Opening ${URL}" >> "${LOG}"

if command -v xdg-open &>/dev/null; then
  xdg-open "${URL}" &>/dev/null &          # Linux (X11/Wayland)
elif command -v gnome-open &>/dev/null; then
  gnome-open "${URL}" &>/dev/null &
elif command -v sensible-browser &>/dev/null; then
  sensible-browser "${URL}" &>/dev/null &
else
  echo "$(date '+%F %T')  WARNING: no browser launcher found — open ${URL} manually" >> "${LOG}"
fi

echo "$(date '+%F %T')  Done" >> "${LOG}"
