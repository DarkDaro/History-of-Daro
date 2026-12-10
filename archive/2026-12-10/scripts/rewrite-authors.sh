#!/bin/bash
# Перепись author+committer всей линейки ref под одного автора
# (сессия 34: история была приведена к DarkDaro — 294 коммита,
# 22 из них были «Z User <z@container>»).
#
# Запуск:  bash scripts/rewrite-authors.sh <ref> ["Имя" "email"]
# Дефолт автора — DarkDaro (паспорт репо). Сообщения и даты
# коммитов не трогаются; содержимое проверяется на идентичность
# (дерево до/после), число коммитов должно совпасть.
# Push НЕ выполняется — автор пушит сам после сверки git log.
set -euo pipefail
cd "$(dirname "$0")/.."

REF="${1:?укажи ref, напр. main}"
NAME="${2:-DarkDaro}"
MAIL="${3:-42389449+DarkDaro@users.noreply.github.com}"

git checkout "$REF" 2>/dev/null || true
BEFORE=$(git rev-list --count "$REF")
echo "было: $BEFORE коммитов; авторы:"
git log --format='%an <%ae>' "$REF" | sort | uniq -c | sort -rn

FILTER_BRANCH_SQUELCH_WARNING=1 git filter-branch -f --env-filter "
export GIT_AUTHOR_NAME='$NAME'
export GIT_AUTHOR_EMAIL='$MAIL'
export GIT_COMMITTER_NAME='$NAME'
export GIT_COMMITTER_EMAIL='$MAIL'
" "$REF"

echo "стало (уникальных пар автор|коммитер — должна быть 1):"
git log --format='%an <%ae> | %cn <%ce>' "$REF" | sort -u
AFTER=$(git rev-list --count "$REF")
[ "$BEFORE" = "$AFTER" ] || { echo "COUNT_FAIL: $BEFORE -> $AFTER"; exit 1; }
DIFF=$(git diff --stat "refs/original/refs/$REF" "$REF" | tail -1)
[ -z "$DIFF" ] || { echo "TREE_FAIL: $DIFF"; exit 1; }
echo "OK: $AFTER коммитов, дерево идентично, автор $NAME <$MAIL>"
echo "пуш сам: git push --force-with-lease origin $REF"
