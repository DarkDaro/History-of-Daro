#!/usr/bin/env bash
# Прокрутка до списков/карточек/читалки на мобильном.
set -u
BASE="https://darkdaro.github.io/History-of-Daro"
OUT=/tmp/shots
mkdir -p "$OUT"

shotat() { # url, name, scrollY
  agent-browser set viewport 390 844 >/dev/null 2>&1
  agent-browser open "$1" >/dev/null 2>&1
  agent-browser wait 1500 >/dev/null 2>&1
  agent-browser eval "window.scrollTo(0, $3)" >/dev/null 2>&1
  agent-browser wait 600 >/dev/null 2>&1
  agent-browser screenshot "$OUT/$2.png" >/dev/null 2>&1
  echo "shot: $2"
}

shotat "$BASE/excerpts" "excerpts-list" 1400
shotat "$BASE/characters" "characters-grid" 1300
shotat "$BASE/armory" "armory-list" 1400
shotat "$BASE/timeline" "timeline-list" 1300
shotat "$BASE/excerpts/holodnyj-start" "reading-body" 1200
shotat "$BASE/chronicles" "chronicles-list" 1300
ls -la "$OUT" | tail -8
