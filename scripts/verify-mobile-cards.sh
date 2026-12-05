#!/usr/bin/env bash
# Приёмка чанка «списки и карточки» + overflow-аудит изменённых маршрутов.
set -u
BASE="http://localhost:8901/History-of-Daro"
OUT=/tmp/shots
mkdir -p "$OUT"

shotat() { # url, name, scrollY
  agent-browser set viewport 390 844 >/dev/null 2>&1
  agent-browser open "$1" >/dev/null 2>&1
  agent-browser wait 1400 >/dev/null 2>&1
  agent-browser eval "window.scrollTo(0, $3)" >/dev/null 2>&1
  agent-browser wait 500 >/dev/null 2>&1
  agent-browser screenshot "$OUT/$2.png" >/dev/null 2>&1
  echo "shot: $2"
}

shotat "$BASE/excerpts/" "new-excerpts-card" 1500
shotat "$BASE/characters/" "new-characters-chips" 950
shotat "$BASE/armory/" "new-armory-card" 1400

# overflow: изменённые маршруты + смежные списки
for r in "/" "/excerpts/" "/characters/" "/armory/" "/implants/" "/books/" "/excerpts/holodnyj-start/"; do
  agent-browser set viewport 390 844 >/dev/null 2>&1
  agent-browser open "$BASE$r" >/dev/null 2>&1
  agent-browser wait 1200 >/dev/null 2>&1
  out=$(agent-browser eval "document.documentElement.clientWidth + '|' + document.documentElement.scrollWidth" 2>/dev/null)
  echo "ROUTE [$r] → $out"
done
