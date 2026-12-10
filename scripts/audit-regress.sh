#!/bin/bash
# Полная регрессия сайта (сессия 34/35): tsc → lint → build:static →
# smoke → все аудио-приёмки. Сервер приёмки поднимается сам (скрипты
# verify-* вызывают scripts/lib/acceptance.cjs) — запускать можно
# «вслепую», как и все скрипты репо: bash scripts/audit-regress.sh
set -u
cd "$(dirname "$0")/.."

npx tsc --noEmit >/tmp/tsc.log 2>&1 && echo "tsc: 0" || { echo "tsc FAIL"; tail -4 /tmp/tsc.log; exit 1; }
npm run lint >/tmp/lint.log 2>&1 && echo "lint: 0" || { echo "lint FAIL"; tail -4 /tmp/lint.log; exit 1; }
npm run build:static >/tmp/build.log 2>&1 && echo "build: ok" || { echo "build FAIL"; tail -4 /tmp/build.log; exit 1; }
npm run smoke >/tmp/smoke.log 2>&1 && tail -1 /tmp/smoke.log || { echo "smoke FAIL"; tail -4 /tmp/smoke.log; exit 1; }

for s in verify-audio-rms verify-sfx verify-sounds verify-amb-loop verify-mixer verify-hero-type; do
  echo "== $s"
  node scripts/$s.cjs 2>&1 | tail -2
done
