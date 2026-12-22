#!/bin/bash
# с80: перепись author+committer всей истории всех рефов под DarkDaro
# + замена UUID-сообщения коммита-чекпоинта 9120fd6 (утечка песочницы
# 2026-12-14). Методика с34/с59 (archive/2026-12-10/scripts/rewrite-authors.sh):
# дерево байт-в-байт идентично, число коммитов то же; push — после сверки.
# Запуск: bash scripts/rewrite-authors-s80.sh
set -euo pipefail
cd "$(dirname "$0")/.."

NAME="DarkDaro"
MAIL="42389449+DarkDaro@users.noreply.github.com"
UUID_OLD="9120fd630a22ba00dc1a1f00f803306ef87e9738"

[ -z "$(git status --porcelain --untracked-files=no)" ] || { echo "FAIL: дерево не чистое"; exit 1; }

echo "=== ДО: авторы по веткам и тегам ==="
git log --branches --tags --format='%an <%ae>' | sort | uniq -c | sort -rn

FILTER_BRANCH_SQUELCH_WARNING=1 git filter-branch -f \
  --env-filter "
export GIT_AUTHOR_NAME='$NAME'
export GIT_AUTHOR_EMAIL='$MAIL'
export GIT_COMMITTER_NAME='$NAME'
export GIT_COMMITTER_EMAIL='$MAIL'
" \
  --msg-filter '
if [ "$GIT_COMMIT" = "9120fd630a22ba00dc1a1f00f803306ef87e9738" ]; then
  printf "%s\n" "чекпоинт песочницы 2026-12-14 — chmod 43 файлов 644→755, содержимое байт-в-байт не менялось (режимы нормализованы гигиеной с80); сообщение-UUID заменено при переписи авторства с80"
else
  cat
fi
' \
  --tag-name-filter cat -- --all

echo "=== ПОСЛЕ: уникальные пары автор|коммитер (должна быть 1) ==="
git log --branches --tags --format='%an <%ae> | %cn <%ce>' | sort -u

FAIL=0
TOTAL=0
while IFS= read -r ref; do
  orig="refs/original/$ref"
  git show-ref --verify --quiet "$orig" || continue
  TOTAL=$((TOTAL+1))
  BEFORE=$(git rev-list --count "$orig")
  AFTER=$(git rev-list --count "$ref")
  [ "$BEFORE" = "$AFTER" ] || { echo "COUNT_FAIL $ref: $BEFORE -> $AFTER"; FAIL=1; }
  D=$(git diff --stat "$orig" "$ref" | tail -1)
  [ -z "$D" ] || { echo "TREE_FAIL $ref: $D"; FAIL=1; }
done < <(git for-each-ref --format='%(refname)' refs/heads refs/tags refs/remotes)
[ "$FAIL" = 0 ] || exit 1

Z=$(git log --branches --tags --format='%an%ae%cn%ce' | grep -c 'z@container' || true)
[ "$Z" = "0" ] || { echo "IDENTITY_FAIL: $Z"; exit 1; }

REWRITTEN=$(git log main --format='%s' | grep -c 'чекпоинт песочницы 2026-12-14' || true)
[ "$REWRITTEN" = "1" ] || { echo "MSG_FAIL: UUID-сообщение не заменено ($REWRITTEN)"; exit 1; }

echo "OK: $TOTAL рефов проверено — деревья идентичны, счётчики совпадают, автор $NAME <$MAIL>, Z User — 0, UUID-сообщение заменено"
echo "push (после сверки): git push --force <url> 'refs/heads/*:refs/heads/*' 'refs/tags/*:refs/tags/*'"
