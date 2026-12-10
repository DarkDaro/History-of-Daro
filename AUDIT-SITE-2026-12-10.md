# Аудит сайта — 2026-12-10 (сессия 42)

> Скоуп: тесты скриптами → страницы → техстек → общий вид. Только
> факты с файлом:строкой. План улучшений — в конце; всё md, без
> вордов/PDF. Пункты плана после подтверждения автора уходят в
> BACKLOG и правятся по 1 коммиту с прогоном гейта.

## 0. Прогон тестов (всё зелёное)

- unit-tests.mjs — 19/19 PASS (п. 66).
- check-content.mjs — OK (слагов 8, маршрутов 30, sitemap 29; WARNING
  `/studio` вне sitemap — намеренно, noindex, `studio/page.tsx:14`).
- audit-links.mjs — OK: 1059 внутренних ссылок, 29 страниц, 0 битых
  якорей; вне sitemap только `/404`, `/_not-found`, `/studio` (норм).
- build:static OK, smoke 32/32, verify-audio-rms ALL PASSED (RMS
  каждого сэмпла и петли в OfflineAudioContext).
- CI Actions: job `checks` (tsc→unit→eslint→build→smoke) + job
  `audio-verify` (Playwright Chromium) на каждый push/PR.

## 1. Общий вид (визуальная проверка: главная desktop/mobile, /books)

- Шапка после с41: три неона (циан/маджента/фиолетовый), HUD-скосы,
  скан-линии — система выдержана, выбиваний нет.
- Мобильная шапка: 4 иконки (поиск, мьют, «Эфир», микшер) + бургер
  влезают на 390px, но ряд плотный; «Эфир OFF» подпись скрыта — ок.
- Подсказка «Эфира» (chamfer-hint) перекрывает верх hero на первом
  экране до закрытия — терпимо, можно автоскрытие через 6–8 с.
- Hero: параллакс/градиенты/дождь работают; типографика в порядке;
  конфликтов z-index не видно. /books: kicker+заголовок+фон — ок.
- Вердикт: «общий вид» цельный; доработки точечные, не системные.

## 2. Контент: устаревшее и неактуальное

| # | Находка | Где |
|---|---------|-----|
| К1 | Реквизиты донатов — заглушки: ЮMoney `410000000000000`, TON/USDT из нулей; кнопки ведут на невалидные адреса | `src/content/support.ts:66,80,94` |
| К2 | Boosty-ссылка помечена «ЗАГЛУШКА — автор проверит» | `src/content/support.ts:44` |
| К3 | Telegram/почта «канал закрыт · адрес у автора» — без href | `src/app/contact/page.tsx:83-94` |
| К4 | «Каждый арт можно скачать обоями» — неверно: обои есть у 27 из 36 артов (без обоев art-scene-alley/council/domes/dossier/grid/terminal/tunnel/wasteland) | `gallery/page.tsx:22`, `search-index.ts:62`, `wallpapers.ts:31-64` |
| К5 | Опечатка «Файлы-codeкс» (латиница внутри кириллицы) | `corporations/page.tsx:99`, `characters/page.tsx:117` |
| К6 | Масштаб цикла расходится: «Замысел — 3–5 романов» vs «трилогия» и «Три тома — одна война» | `author/page.tsx:77`, `gallery/page.tsx:27`, `page.tsx:59` |
| К7 | Комментарий «44 сэмпла» при фактических 47 (число на витрине динамическое — только комментарий) | `sounds/page.tsx:17` |
| К8 | Календарь 2147 «даты примерные, будут проставлены позже» — шаблон | `src/content/calendar.ts:31-32` |
| К9 | API-заглушка `{ message: "Hello, world!" }` — остаток скаффолда | `src/app/api/route.ts:7` |

## 3. Консистентность контента

- Дубли текстов с расползанием: «Спектра» (`corporations.ts:60` vs
  `map.ts:84`), «Бергинатор» (`corporations.ts:44` vs `map.ts:155`),
  описание Хи-Мигаты (`world.ts:29` vs `dossier.ts:70`), «Призрачный
  клинок» vs «Призрачный клинок Даро» (`weapons.ts:37` vs
  `weapon-specs.ts:42`) — править в одном месте, ссылаться из другого.
- Дубль «Технодоминус»: в FACTIONS (id TD-F, `corporations.ts:95-100`)
  при том, что он уже в «Семи корпорациях»; в vault-индексе мира во
  фракциях его нет — кандидат на удаление из FACTIONS.
- Написания в порядке: «Хи-Мигата» 107 вхождений без отклонений,
  кавычки только «», тире только «—», ё повсеместно. Терминология мира
  (консорциум, «Периметр Зеро», «Синтез», «Код 87-А») единообразна.
- «Анна» (`synopsis.ts:40,48`) — единственное имя без досье на
  /characters (и в vault файла нет).

## 4. Консистентность UI

- Карта `ACCENT_TEXT` скопирована в 8+ страниц (chronicles:20,
  excerpts:21, world:46, support:38, contact:28, faq:25, quotes:27,
  start:26, story:33); `ACCENT_BORDER` в 3, `ACCENT_LINE` в 2 →
  вынести в общий модуль `src/lib/accents.ts`.
- Обёртка секции `cyber-grid … opacity-[0.05]` повторяется на каждой
  странице → кандидат на `<Section>`-компонент.
- Фон `#05050a` литералом на каждой странице → константа/класс.
- Фиолетовый — только в шапке (намеренно, с41); amber задействован в
  ACCENT-картах — ок. Кнопки: `btn-beam` (11 мест) + `hud-btn/hud-cta`
  в шапке — система выдержана.
- OG-картинки: у `/start`, `/faq`, `/quotes`, `/contact`, `/sounds`
  нет своих карточек (наследуют hero-city.png); у `/chronicles/*` нет
  OG вовсе (`chronicle-detail.tsx:266-272`).
- `/sounds` — офан: нет в шапке, футере и поиске (достижим только по
  URL/sitemap).
- `SITE_URL` дефолт `localhost:3000` (`src/lib/site.ts:8`) — без env
  canonical/OG/sitemap уходят в localhost; задокументировано, но
  рисково: проставить в build-static и в workflows.
- robots.txt не блокирует `/studio` (только noindex-мета) — добавить
  Disallow для чистоты.

## 5. Техстек: устаревшее и мёртвое

| # | Находка | Действие |
|---|---------|----------|
| Т1 | Мёртвые зависимости (~25 пакетов, 0 импортов): next-auth, @tanstack/react-query+table, @dnd-kit/*, zustand, react-markdown, react-syntax-highlighter, uuid, next-intl, date-fns, zod, react-hook-form+resolvers, input-otp, cmdk, react-day-picker, react-resizable-panels, sonner, next-themes, tailwindcss-animate, z-ai-web-dev-sdk, bun-types и 25 из 27 Radix | зависимости отключаем в package.json — секция `_daro-disabled` + комментарии (включить обратно легко) |
| Т2 | `prisma`+`@prisma/client` ^6.11.1 и весь слой БД (`src/lib/db.ts` 0 импортеров, `prisma/schema.prisma` — шаблон, db:* скрипты) — отключить: зависимости в `_daro-disabled`, db:*-скрипты закомментировать; файлы db.ts/schema.prisma не удалять |
| Т3 | `playwright` отсутствует в package.json, но используется 18 скриптами и tests.yml — ставится мимо lock-файла | объявить в devDependencies с пином |
| Т4 | `tailwind.config.ts` мёртв целиком: TW v4 CSS-first (`@import "tailwindcss"`, `@theme inline`), директивы `@config` нет; не удалять: исключён из tsc; шапка-комментарий «не подключён, TW v4 CSS-first — см. globals.css @theme»; включить = убрать комментарий |
| Т5 | `src/components/ui/*` — из 44 живы 3 (toast, toaster, dropdown-menu) | файлы не трогать: импортов нет — на сборку не влияют; при чистке — комментирующая шапка, не удаление |
| Т6 | `src/app/api/route.ts` — заглушка | не удалять: тело закомментировать + «заглушка, отключена»; включить = раскомментировать |
| Т7 | Одноразовые скрипты: gen_*.sh, make-og*.py, make-wallpapers.py, inject-og.py (сирота), club_pdf_*, shot-*.cjs, upload-releases*.sh, mobile-shots*.sh, verify-сессионные вне регресс-шестёрки (audit-regress.sh:14), ci-poll.py (привязан к потерянному токену), check-run.py | в archive/ |
| Т8 | Прочее: examples/websocket (0 импортов, в exclude tsconfig), tests/*.sh (про песочницу, не сайт), tools/docx-report, daro-rules-kit.zip (дубль rules-kit/), components.json, bun-types | в archive/ (перемещение, не удаление — всегда можно вернуть) |
| Т9 | `framer-motion` ^12 — живой (9 компонентов), пакет переименован в `motion` | миграция отдельной задачей, не срочно |
| Т10 | tsconfig: `noImplicitAny: false` (дыра в strict), мёртвые exclude (`skills`, `_archive`), target ES2017 | почистить |
| Т11 | Мелочи: комментарий next.config «/istoriya-daro» vs реальный `/History-of-Daro`; `start` скрипт ссылается на standalone (не для Pages) | ✅ готово (с44): комментарий исправлен; `start` оставлен — он корректен для режима 1 (standalone/VPS-Vercel, см. шапку next.config.ts), для Pages используется build:static + Pages-деплой |
| Т12 | Корневые md: CI-CD-AUDIT-REPORT.md и AUDIT-History-of-Daro.md — одноразовые отчёты, выводы применены | в archive/ |
| Т13 | НЕ ТРОГАТЬ: fuse.js, vaul, framer-motion, rules-kit/ (гейт AGENTS.md), vault/ + build-vault.py + dump-vault.mjs (связка), public/releases (решение автора) | — |

## 6. CI-хвосты

- С1: setup (checkout+setup-node+npm ci) повторён 3 раза, build+smoke
  — 2 раза → composite action `.github/actions/setup-build`, артефакт
  `out/` вместо повторной сборки.
- С2: deploy.yml не ждёт зелёный tests.yml (параллельные триггеры на
  push) → `workflow_run` или объединение; красные тесты не должны
  останавливать деплой молча — нужен явный гейт.
- С3: `npx serve` + `sleep 3` в deploy.yml:104-107 — хрупкий expect →
  wait-loop по URL.
- С4: SESSIONS.md раздувается (1399 строк) — ок, но держать в уме.

## 7. План улучшений (очередь, по 1 коммиту)

Прогресс 2026-12-10 (первая волна, все правки обратимые — без удаления
файлов; зависимости перенесены в `_daro-disabled`, данные
закомментированы): выполнены пункты 2, 3, 4 (смягчение текста),
5, 6, 8, 10 и частично 13 (18 пакетов отключены; playwright в devDeps
— осталась), 14 (tailwind.config исключён из tsc; ui/* пока на месте).
Политика автора 2026-12-10: файлы не удаляем; ненужное —
отключаем/комментируем с возможностью включить обратно. Каждая
правка — мелкий коммит, легко откатить. Соцсети/реквизиты (К1–К3,
п. 1) пока оставляем как есть — по решению автора.

Вторая волна (та же сессия): выполнены п. 7 (модуль accents.ts,
10 страниц), 12 (Спектра/клинок — канон выровнен) и 13 полностью
(playwright ^1.65.2 в devDeps), 9 частично (OG у детальных хроник
из обложки; свои og-*.png — после генерации).

Приоритет A — фальшь и опечатки (правки контента, без риска):
1. Заменить реквизиты support.ts на боевые (данные от автора).
2. Опечатка «Файлы-codeкс» → «Файлы-кодекс» (2 файла).
3. Убрать дубль Технодоминуса из FACTIONS.
4. Смягчить текст обоев в gallery/search-index (или приложить обои к
   8 артам — генерация).
5. Комментарий «44 сэмпла» → динамический счётчик.
6. Выравнять масштаб цикла (3–5 романов ↔ трилогия) — одна формулировка.

Приоритет B — консистентность и навигация:
7. `src/lib/accents.ts` — общий модуль ACCENT_*; переподключить 12 страниц.
8. `/sounds` в навигацию (панель «Ещё» → «Кодекс») и search-index.
9. OG-карточки для start/faq/quotes/contact/sounds (make-og.py) + OG в
   chronicleMeta. — ✅ готово: og-*.png для всех разделов сгенерированы и
   подключены (15 страниц, см. сессии 40–42).
10. robots.txt: Disallow /studio.
11. SITE_URL: проставлять в build-static.mjs и workflows.
12. Дубли текстов (Спектра/Бергинатор/Хи-Мигата/Призрачный клинок) —
    единый источник в content, вторые места ссылаются.

Приоритет C — чистка и CI:
13. Отключить dead-deps (~25) — секция `_daro-disabled`; prisma-слой
    и db:*-скрипты закомментировать; api/route.ts — комментирующая
    заглушка; playwright в devDeps. Файлы не удалять. Гейт build+smoke.
    — ✅ готово полностью (с44): prisma/@prisma/client → _daro-disabled,
    db:*-скрипты убраны (возврат описан в _daro-disabled._note), lockfile
    без prisma (−~130 МБ в node_modules и CI).
14. tailwind.config.ts и мёртвые ui/* не удалять: исключить из
    проверок + шапки-комментарии «отключено, как включить — см.
    комментарий».
15. Одноразовые скрипты и 2 аудита-md → archive/ (перемещение,
    не удаление; возврат — git mv обратно).
16. CI: composite action, артефакт out/, деплой после зелёного tests,
    wait-loop вместо sleep.
17. tsconfig: noImplicitAny: true, чистка exclude, target ES2022.
18. Автоскрытие подсказки «Эфира» через 6–8 с (мобильный UX). — ✅ готово (с42): 7 с, пауза при открытом мобильном меню.
19. (Опция) миграция framer-motion → `motion`.
20. (Опция) обложка/досье для «Анны» — когда даст автор.

Гейт каждого пункта: tsc 0 → eslint 0 → unit → build:static → smoke
32 → (аудио-пункты) verify-набор. Коммиты — русские, 1 пункт = 1
коммит; md-правки — сразу.
