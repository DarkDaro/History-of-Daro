#!/bin/bash
# Полная регрессия сайта (сессии 34/35; аудит 2026-12-12 P1): tsc → lint →
# build:static → smoke → все браузерные приёмки, включая ночной пресет.
# Сервер приёмки поднимается сам (скрипты verify-* вызывают
# scripts/lib/acceptance.cjs; verify-night-sync поднимает свой) —
# запускать можно «вслепую», как и все скрипты репо.
# pipefail обязателен: без него код возврата брала утилита tail,
# и провал любой приёмки проглатывался (аудит: прямой FAIL exit=1,
# через пайп exit=0). С set -euo pipefail провал узла цикла роняет
# весь скрипт с кодом 1, хвост лога при этом печатается.
set -euo pipefail
cd "$(dirname "$0")/.."

bash scripts/check-git-identity.sh >/dev/null && echo "identity: ok" || { echo "identity FAIL"; bash scripts/check-git-identity.sh | head -8; exit 1; }

npx tsc --noEmit >/tmp/tsc.log 2>&1 && echo "tsc: 0" || { echo "tsc FAIL"; tail -4 /tmp/tsc.log; exit 1; }
npm run lint >/tmp/lint.log 2>&1 && echo "lint: 0" || { echo "lint FAIL"; tail -4 /tmp/lint.log; exit 1; }
npm run build:static >/tmp/build.log 2>&1 && echo "build: ok" || { echo "build FAIL"; tail -4 /tmp/build.log; exit 1; }
npm run smoke >/tmp/smoke.log 2>&1 && tail -1 /tmp/smoke.log || { echo "smoke FAIL"; tail -4 /tmp/smoke.log; exit 1; }

for s in verify-audio-rms verify-runtime verify-sfx verify-sounds verify-amb-loop verify-mixer verify-hero-type verify-night-sync; do
  echo "== $s"
  node scripts/$s.cjs 2>&1 | tail -2
done
