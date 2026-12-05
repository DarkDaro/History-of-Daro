# История Даро — промо-сайт трилогии

[![Deploy to GitHub Pages](https://github.com/DarkDaro/History-of-Daro/actions/workflows/deploy.yml/badge.svg)](https://github.com/DarkDaro/History-of-Daro/actions/workflows/deploy.yml)

Сайт литературного цикла **«История Даро»** — антиутопия с элементами
постапокалипсиса, боевик и неонуар. Действие — 2147 год, город
**Хи-Мигата**, семь корпораций, антигерой **Даро** (актив, ушедший с
баланса), сопротивление «Периметр Зеро». Атмосферные ориентиры —
*Blade Runner*, *Ghost in the Shell*, *Cyberpunk 2077*.

Адрес сайта: <https://darkdaro.github.io/History-of-Daro/> —
GitHub Pages, статическая сборка, обновляется при каждом push в `main`.

> Тексты держатся в голосе цикла: деталь вместо объяснения, цена вместо
> лозунга. Правила стиля текстов, карта данных и стоп-лист фраз — в
> [CONTENT.md](CONTENT.md).

## Разделы (20 маршрутов)

| Адрес | Раздел |
| --- | --- |
| `/` | Главная: hero-оффер, marquee, суть цикла, блоки-из-контента, подписка |
| `/books`, `/books/tom-1..3` | Три тома: обложки, логлайны, аннотации, узлы сюжета, факты |
| `/world` | Досье мира: корпорации, фракции, технологии, аномалии, повседневность |
| `/characters` | Персонажи: досье-карточки с характеристиками |
| `/corporations` | Реестр семи корпораций + блок «Сопротивление и независимые» |
| `/implants` | Справочник имплантов |
| `/armory` | Вооружение: арсенал войны + канон-каталог «Оружие и владельцы» |
| `/story` | Суть истории: синопсис, темы, человеческие истории, влияния |
| `/chronicles`, `/chronicles/<код>` | Хроники: архив расшифровок, детальные страницы |
| `/excerpts`, `/excerpts/<код>` | Фрагменты томов в читалке |
| `/timeline` | Хронология цикла + календарь событий мира 2147 |
| `/gallery` | Галерея: сцены, портреты, обложки |
| `/author` | Автор + подписка |
| `/download.html` | Загрузки сборок (static / source / standalone) |

## Стек

- **Next.js 16** (App Router, React 19) + **TypeScript**
- **Tailwind CSS 4** (`@theme inline`): неоновая палитра в CSS-переменных
  `globals.css` — циан `#00f0ff`, маджента `#ff2a6d`, фон `#05050a`
- **framer-motion** — анимации; **lucide-react** — иконки; shadcn/ui — примитивы
- **Fuse.js** — поиск по сайту (палитра `Ctrl+K`, индекс собирается на сборке)
- Аудио — генеративный Web Audio, без файлов: эмбиент «Эфир» (дождь, дрон,
  гром), микшер громкости, темы по разделам (`src/lib/audio-engine.ts`,
  `audio-themes.ts`, `sfx.ts`)
- Шрифты с кириллицей: Russo One (дисплейный), Play (основной), JetBrains Mono (моно)

## Как устроено

- **Весь контент — в модулях канона `src/content/*.ts`** («база данных»
  сайта): books, characters, corporations, dossier, world, implants,
  weapons, weapon-specs, chronicles, timeline, calendar, excerpts,
  gallery, synopsis, story, home, shared. `src/lib/content.ts` — точка
  входа с ре-экспортами. Новая запись в модуле = карточка, страница,
  строка в поиске и sitemap появляются сами.
- `src/app/` — маршруты и обвязка: layout (шапка/футер, эффекты, SEO),
  robots.ts, sitemap.ts, feed.xml (RSS), manifest.ts, not-found.tsx.
- `src/components/` — блоки: site-chrome (шапка/футер), cyber (эффекты:
  glitch, scanlines, дождь, HUD), dossier-панели, excerpt-reader (читалка),
  calendar-view, gallery-grid, search-palette, subscribe-form, seo (JSON-LD).
- `scripts/` — служебное: check-content.mjs (линтер контента, гоняется
  в CI перед сборкой), build-static.mjs и post-build.mjs (сборки),
  make-og.py (OG-картинки томов и разделов), build-releases.sh (архивы +
  manifest.json с sha256), smoke.mjs (приёмка статики), mobile-audit.sh
  (аудит мобильного вьюпорта 390px).

## Команды

```bash
npm install
npm run dev           # живой просмотр → http://localhost:3000
npm run build:static  # статика для GitHub Pages → out/
npm run build         # standalone-сервер; запуск: npm run start
npm run smoke         # приёмка статики: 20 маршрутов + sitemap/robots/manifest
npm run lint          # ESLint
node scripts/check-content.mjs   # линтер контента: слаги, ссылки, sitemap
```

## Публикация

push в `main` → GitHub Actions (`.github/workflows/deploy.yml`):
линтер контента → статическая сборка → публикация на Pages (~3 минуты).

basePath (`/History-of-Daro/`) и `NEXT_PUBLIC_SITE_URL` вычисляются из
имени репозитория автоматически — в коде пути пишутся только через хелпер
`asset()` из `src/content/shared.ts`. Свой домен: basePath отключается
сам, правки кода не нужны. Локально статику посмотреть:
`npm run build:static`, затем любой статический сервер по `out/`.

## Правила репозитория

1. Ничего не удалять без нужды — отключать точечно, с журналом и путём
   возврата (PROJECT-META, п. 6). Чистки зависимостей и бэкенд-части
   не проводятся (решение 2026-11-01, подтверждено 2026-11-02):
   двухрежимная сборка — намеренная архитектура.
2. Секреты в гит не попадают: токены и доступы хранятся вне репозитория;
   в `.gitignore` — `.env`, `*.db`, `/db/`, `.next/`, `out/`.
3. Коммиты: один коммит = одна причина, формат `тип: что и почему`
   (`feat:`, `fix:`, `docs:`, `a11y:`, `seo:`, `метафайл:`…).

## Документация

- **PROJECT-META.md** — карта проекта, причины решений, рецепты отката (главный справочник)
- **ROADMAP.md** — план улучшений, статусы со ссылками на коммиты
- **AUTHOR-GUIDE.md** — рецепты ведения контента без программиста
- **CONTENT.md** — стилистика текстов и стоп-лист фраз
- **DEPLOY.md** — подключение своего GitHub / домена, локальный запуск

## Лицензия

Проект авторский: вселенная, персонажи, тексты, изображения и код —
собственность владельца репозитория, все права защищены
([LICENSE](LICENSE)). Сайт предназначен только для личного
ознакомительного просмотра; любое использование материалов без
письменного разрешения правообладателя запрещено.
