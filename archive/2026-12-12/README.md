# Архив 2026-12-12 (сессия 53): хвосты Т7/Т8 аудита

Перемещено, НЕ удалено — вернуть можно git mv обратно.

| Что | Почему |
| --- | --- |
| scripts/decompose-home.py | одноразовый, декомпозиция главной (с48) выполнена |
| scripts/meta-cleanup-c48.py | одноразовый, мета-чистка с48 выполнена |
| scripts/split-content.mjs | одноразовый, контент-сплит применён |
| tests/*.sh (3 файла) | про песочницу/бэкенд-фазу, не сайт (Т8) |
| daro-rules-kit.zip | дубль rules-kit/ (Т8) |
| components.json | конфиг shadcn-CLI: витрина ui/ мертва на 41/44, TW v4 без него (Т8) |
| tools/docx-report/ | генератор отчётов .docx, задача отчёта закрыта (Т8) |

НЕ тронуто (вне списка Т7/Т8 или живое): shot-*.cjs (покрытие п.53),
verify-*.cjs (регрессия), audit-*.mjs/cjs (в CI/аудит-плане),
build-vault.py + dump-vault.mjs (связка vault, Т13), build-releases.sh,
tools/sfx-gen.
