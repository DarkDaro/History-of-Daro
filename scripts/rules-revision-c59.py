#!/usr/bin/env python3
"""С59: ревизия правил — устаревшие команды и пути, конфликт
ci-gates.md с AGENTS.md (md-правки), мобильный режим ожидания CI."""
import pathlib

R = pathlib.Path("/home/z/my-project")

# ---------- rules-kit/ci-gates.md ----------
p = R / "rules-kit/ci-gates.md"
s = p.read_text(encoding="utf-8")

s = s.replace(
"""```bash
node scripts/check-links.mjs      # ссылки, якоря, картинки
python3 scripts/check-slop.py .   # стоп-лист, плейсхолдеры, следы
```

- Для правок только `*.md` (метафайлы, правила) — пайплайн не нужен.
- Всё подсветившееся чинится ДО коммита, а не «поправлю потом».
- Пайплайн фиксирован и не обсуждается на ходу: менять его —
  отдельный чанк `инфра:`.""",
"""Набор зависит от типа правки (сверка с AGENTS.md Ядро 7, с59):

```bash
# правки md/README (метафайлы, правила):
python3 rules-kit/scripts/check-slop.py --ignore archive
node scripts/check-content.mjs

# правки кода/контента — то же плюс полный набор:
npx tsc --noEmit
npm run lint
npm run test            # unit-приёмки (scripts/unit-tests.mjs)
npm run build:static
npm run smoke

# правки аудио/движка звука — плюс полный регресс:
bash scripts/audit-regress.sh
```

- Всё подсветившееся чинится ДО коммита, а не «поправлю потом».
- Пайплайн фиксирован и не обсуждается на ходу: менять его —
  отдельный чанк `инфра:`.""")

s = s.replace("`.github/workflows/deploy-pages.yml` (готовый — в `examples/`):",
              "`.github/workflows/deploy.yml` (гейт: деплой по `workflow_run` после зелёного Tests):")
s = s.replace("2. гейты: `check-links.mjs` + `check-slop.py` — падение ломает деплой;",
              "2. гейты: check-content + check-slop в Tests-воркфлоу; деплой стартует только после зелёного Tests;")
s = s.replace("for p in / /about /gallery; do", "for p in / /books /gallery; do")

s = s.replace(
"""1. Проверить CI по SHA (`gh run list` или API check-runs); первый
   ответ часто `pending` → пауза 45–75 секунд, повтор. Красный CI =
   чанк не закрыт, следующий чанк не начинается.""",
"""1. Проверить CI по SHA (`gh run list` или API check-runs); первый
   ответ часто `pending` → пауза 45–75 секунд, повтор. Красный CI =
   чанк не закрыт, следующий чанк не начинается.
   **Мобильный режим (решение автора 2026-12-13):** если ожидание
   CI невозможно (автор с телефона), после зелёных локальных
   проверок агент пушит и отчитывается сразу; CI-статус добирается
   в начале следующей сессии. Красный CI не теряется: пометка в
   хвосте SESSIONS с SHA, чинится первым чанком. Прод защищён
   независимо от агента: deploy.yml не публикует без зелёного Tests.""")
p.write_text(s, encoding="utf-8")
print("ci-gates.md ok")

# ---------- AGENTS.md Ядро 7 ----------
p = R / "AGENTS.md"
s = p.read_text(encoding="utf-8")
old = """7. **Проверяй, а не предполагай** (см. `rules-kit/ci-gates.md`): после
   каждой правки — `node scripts/check-content.mjs`,
   `python3 rules-kit/scripts/check-slop.py --ignore archive`,
   `npm run build:static`, `npm run smoke`. Красный CI = чанк не
   закрыт."""
new = """7. **Проверяй, а не предполагай** (см. `rules-kit/ci-gates.md`):
   наборы проверок по типу правки (с59) — md/README: check-slop
   (`--ignore archive`) + check-content; код/контент: то же плюс
   tsc, lint, `npm run test`, `npm run build:static`,
   `npm run smoke`; аудио: плюс `bash scripts/audit-regress.sh`.
   Красный CI = чанк не закрыт; ожидание CI в чате — по мобильному
   режиму ci-gates §5 (решение автора 2026-12-13)."""
assert old in s
p.write_text(s.replace(old, new), encoding="utf-8")
print("AGENTS.md ok")
