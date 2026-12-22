#!/bin/bash
# с80-guard: в истории веток и тегов не должно быть чужой identity
# («Z User <z@container>» — след песочницы, переписан в с80; проверять
# после каждой сессии, работавшей из свежего контейнера).
# Запуск: bash scripts/check-git-identity.sh
set -euo pipefail
cd "$(dirname "$0")/.."

BAD=$(git log --branches --tags --format='%an|%ae|%cn|%ce' 2>/dev/null | grep -vic 'darkdaro' || true)
PAIRS=$(git log --branches --tags --format='%an <%ae> | %cn <%ce>' 2>/dev/null | sort -u)

if [ "$BAD" != "0" ]; then
  echo "IDENTITY_FAIL: $BAD записей авторства не DarkDaro:"
  git log --branches --tags --format='%h %an <%ae>' | grep -vi darkdaro | head -10
  echo "чинится scripts/rewrite-authors-s80.sh (методика с34/с59/с80)"
  exit 1
fi
echo "IDENTITY OK — единственная пара:"
echo "$PAIRS"
