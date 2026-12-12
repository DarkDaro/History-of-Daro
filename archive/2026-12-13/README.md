# Архив 2026-12-13 — правки по внешнему аудиту (AUDIT-2026-12-12)

## Что здесь и почему

### api-route.ts.txt
Демо-эндпоинт генератора `src/app/api/route.ts` (NextResponse «Hello,
world!», force-static). Попадал в статический экспорт и отдавался на
проде как `/api` → 200 с JSON-заглушкой (аудит 2026-12-12, P2:
«публичный служебный артефакт генератора»). Никем не использовался:
не в sitemap, ни один скрипт сайта его не читает.

**Правило проекта соблюдено:** не удаление, а перемещение в архив
с расширением `.txt` (не попадает в tsc/lint/slop-проверки).

**Как вернуть:** скопировать файл в `src/app/api/route.ts`,
убрать расширение `.txt`, пересобрать. Роут снова отдаст `/api`.

### tailwind.config.ts.txt
Конфиг Tailwind v3 из корня. Сайт на TW v4 (CSS-first, `@theme` в
`globals.css`) — файл не читается ни сборкой, ни postcss-конфигом,
из tsc исключён с пометкой «мёртв». Зависимость
`tailwindcss-animate` в package.json отключена (`_daro-disabled`).
Правило «ничего не удалять» соблюдено: перемещение в архив с
расширением `.txt`.

**Как вернуть:** скопировать в корень как `tailwind.config.ts`,
вернуть строку exclude в tsconfig.json (или убрать — файл снова
компилируем), при нужде включить `tailwindcss-animate` в
package.json.

## Карта возврата

| Файл архива | Был | Возвращать в |
|---|---|---|
| `api-route.ts.txt` | `src/app/api/route.ts` | `src/app/api/route.ts` |
| `loadStore.ts.txt` | функция в `src/lib/studio-store.ts` | вернуть экспорт в `studio-store.ts` (использований не было — мёртвый код, аудит 2026-12-12 P2) |
| `tailwind.config.ts.txt` | `tailwind.config.ts` (корень) | корень как `tailwind.config.ts` + убрать строку из exclude в tsconfig.json (TW v4 его не читает — только история) |
