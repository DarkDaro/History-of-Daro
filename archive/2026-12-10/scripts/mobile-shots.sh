#!/usr/bin/env bash
# Снимок мобильных состояний: меню + большие списки/карточки/главы.
set -u
BASE="https://darkdaro.github.io/History-of-Daro"
OUT=/tmp/shots
mkdir -p "$OUT"

shot() { # url, name, extra-js
  agent-browser set viewport 390 844 >/dev/null 2>&1
  agent-browser open "$1" >/dev/null 2>&1
  agent-browser wait 1500 >/dev/null 2>&1
  if [ -n "${3:-}" ]; then agent-browser eval "$3" >/dev/null 2>&1; agent-browser wait 400 >/dev/null 2>&1; fi
  agent-browser screenshot "$OUT/$2.png" >/dev/null 2>&1
  echo "shot: $2"
}

shot "$BASE/" "menu-home" "document.querySelector('button[aria-label=\"Открыть меню\"]').click()"
shot "$BASE/books/tom-1" "tom1-top"
agent-browser eval "window.scrollTo(0, 1600)" >/dev/null 2>&1; agent-browser wait 500 >/dev/null 2>&1
agent-browser screenshot "$OUT/tom1-chapters.png" >/dev/null 2>&1; echo "shot: tom1-chapters"
shot "$BASE/excerpts" "excerpts"
shot "$BASE/characters" "characters"
shot "$BASE/armory" "armory"
shot "$BASE/timeline" "timeline"
shot "$BASE/excerpts/holodnyj-start" "chapter-reading"
ls -la "$OUT"
