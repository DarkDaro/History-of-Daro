/* ============================================================
   unit-tests.mjs — быстрые unit/contract-тесты (BACKLOG п. 66).

   Чистые функции lib + контрактные проверки источников, чьи
   регрессии уже ловили баги вживую:
   • utils.stripBasePath ( basePath в usePathname на статике);
   • sfx-catalog: каталог = источник витрины — каждый файл
     существует в public/, категории валидны, пути уникальны;
   • sfx.ts: публичный sfx обёрнут в try/catch (сбой аудио не
     должен рвать onClick ссылки — «клик не всегда грузит»);
   • site-chrome: navFallback подключен к лого и основным
     ссылкам; все href навигации входят в NAV_ROUTES;
   • public/sw.js: не перехватывает не-GET и cross-origin.

   Запуск: node scripts/unit-tests.mjs (без сервера и браузера,
   ~мс) — первый шаг нового CI-воркфлоу Tests.
   ============================================================ */
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
let fails = 0;
const ok = (c, m) => {
  console.log(`${c ? "PASS" : "FAIL"}: ${m}`);
  if (!c) fails++;
};

/* ---------- 1. stripBasePath (src/lib/utils.ts) ---------- */
{
  const { stripBasePath } = await import("../src/lib/utils.ts");
  ok(stripBasePath(null) === "/", "stripBasePath(null) → /");
  ok(stripBasePath("/books/") === "/books/", "без basePath путь не меняется");
  ok(stripBasePath("/") === "/", "stripBasePath(/) → /");
}

/* ---------- 2. sfx-catalog ↔ пакет public/sfx ---------- */
{
  const { SFX_CATALOG, SFX_CATS, SFX_TOTAL } = await import("../src/lib/sfx-catalog.ts");
  ok(SFX_TOTAL === SFX_CATALOG.length && SFX_TOTAL > 0, `каталог непуст (${SFX_TOTAL})`);
  const files = SFX_CATALOG.map((e) => e.file);
  ok(new Set(files).size === files.length, "пути файлов уникальны");
  ok(SFX_CATALOG.every((e) => SFX_CATS[e.cat]), "категории валидны");
  ok(SFX_CATALOG.every((e) => e.title && e.title.trim()), "у всех записей есть название");
  const missing = files.filter((f) => !existsSync(join(ROOT, "public", f)));
  ok(missing.length === 0, `все файлы каталога есть в public/ (нет: ${missing.join(", ") || "—"})`);
  // пакет не «раздувается» мимо каталога: каждый файл пака описан
  const pack = [];
  for (const dir of ["sfx/ui", "sfx/keys", "sfx/tape", "sfx/amb"]) {
    const full = join(ROOT, "public", dir);
    if (existsSync(full)) {
      pack.push(...readdirSync(full).filter((f) => /\.(wav|mp3)$/.test(f)).map((f) => `/${dir}/${f}`));
    }
  }
  const undescribed = pack.filter((f) => !files.includes(f));
  ok(undescribed.length === 0, `файлы пака описаны в каталоге (лишние: ${undescribed.join(", ") || "—"})`);
}

/* ---------- 3. sfx.ts: try/catch-обёртка публичного sfx ---------- */
{
  const src = readFileSync(join(ROOT, "src/lib/sfx.ts"), "utf8");
  ok(/export function sfx\(/.test(src), "экспорт sfx есть");
  ok(
    /function sfxUnsafe\(/.test(src) && /try \{[\s\S]*?sfxUnsafe[\s\S]*?\} catch \{/.test(src),
    "публичный sfx оборачивает sfxUnsafe в try/catch (регрессия «проглоченных» кликов)"
  );
}

/* ---------- 4. site-chrome: navFallback и полнота NAV_ROUTES ---------- */
{
  const src = readFileSync(join(ROOT, "src/components/site-chrome.tsx"), "utf8");
  ok(/function navFallback\(/.test(src), "navFallback объявлен");
  ok(/onClick=\{\(\) => navFallback\("\/"\)\}/.test(src), "navFallback на лого");
  const hrefs = [...src.matchAll(/href=\{?"([^"#]+)"/g)].map((m) => m[1]);
  const routes = [...src.matchAll(/href: "([^"]+)"/g)].map((m) => m[1]);
  // /books/tom-N — ссылки футера (вне NAV_*); /gallery — литерал в NAV_ROUTES;
  // лого "/" — прямой переход на главную.
  const extras = ["/", "/gallery", "/books/tom-1", "/books/tom-2", "/books/tom-3"];
  const navHrefs = [...new Set(hrefs)].filter((h) => h.startsWith("/") && !h.startsWith("/#"));
  const missing = navHrefs.filter((h) => !routes.includes(h) && !extras.includes(h));
  ok(missing.length === 0, `все href шапки/футера объявлены в конфигах навигации (нет: ${missing.join(", ") || "—"})`);
  ok(/NAV_ROUTES/.test(src), "NAV_ROUTES для тестов полноты есть");
}

/* ---------- 5. public/sw.js: границы перехвата ---------- */
{
  const sw = readFileSync(join(ROOT, "public/sw.js"), "utf8");
  ok(/req\.method !== "GET"/.test(sw), "sw пропускает не-GET");
  ok(/url\.origin !== self\.location\.origin/.test(sw), "sw пропускает cross-origin");
  ok(/skipWaiting/.test(sw) && /clients\.claim/.test(sw), "sw активируется сразу");
  ok(/caches\.delete/.test(sw), "sw чистит кэши прошлых версий");
}

/* ---------- 6. night-mode: границы авто, boot-скрипт, переключатель (п.59) ---------- */
{
  const { resolveNightActive, msToNextNightBoundary, NIGHT_BOOT_SCRIPT, NIGHT_STORAGE_KEY, NIGHT_CHANGE_EVENT } =
    await import("../src/lib/night-mode.ts");
  // авто: ночь 21:00–07:00 (границы включительно/исключительно)
  ok(resolveNightActive("auto", 21) === true, "auto 21 → ночь");
  ok(resolveNightActive("auto", 23) === true, "auto 23 → ночь");
  ok(resolveNightActive("auto", 0) === true, "auto 0 → ночь");
  ok(resolveNightActive("auto", 6) === true, "auto 6 → ночь");
  ok(resolveNightActive("auto", 7) === false, "auto 7 → день");
  ok(resolveNightActive("auto", 20) === false, "auto 20 → день");
  // ручной выбор сильнее auto
  ok(resolveNightActive("night", 12) === true, "night 12 → ночь (ручной)");
  ok(resolveNightActive("day", 23) === false, "day 23 → день (ручной)");

  // boot-скрипт синхронен с resolveNightActive (ключ + границы 21/7)
  ok(NIGHT_BOOT_SCRIPT.includes(NIGHT_STORAGE_KEY), "boot-скрипт использует ключ daro:night-mode");
  ok(/h>=21\|\|h<7/.test(NIGHT_BOOT_SCRIPT), "boot-скрипт: границы ночи 21 и 7");
  // событие для «Эфира» — ambient-audio слушает то же имя
  const amb = readFileSync(join(ROOT, "src/components/ambient-audio.tsx"), "utf8");
  ok(amb.includes(NIGHT_CHANGE_EVENT), `ambient-audio слушает ${NIGHT_CHANGE_EVENT}`);
  ok(amb.includes("applyNightPreset") && amb.includes("applyDayPreset"), "Эфир применяет ночной/дневной пресет");
  // переключатель подключён в шапке и футере
  const chrome = readFileSync(join(ROOT, "src/components/site-chrome.tsx"), "utf8");
  ok((chrome.match(/<NightToggle/g) || []).length >= 3, "NightToggle: шапка + мобильное меню + футер");

  // авто-ночь у открытой страницы: таймер до границы 07:00/21:00
  const night = readFileSync(join(ROOT, "src/lib/night-mode.ts"), "utf8");
  const H = 60 * 60 * 1000;
  ok(msToNextNightBoundary(new Date(2026, 5, 15, 20, 0, 0)) === H, "граница: 20:00 → 1ч до 21:00");
  ok(msToNextNightBoundary(new Date(2026, 5, 15, 21, 0, 0)) === 10 * H, "граница: 21:00 → 10ч до 07:00");
  ok(msToNextNightBoundary(new Date(2026, 5, 15, 7, 0, 0)) === 14 * H, "граница: 07:00 → 14ч до 21:00");
  ok(msToNextNightBoundary(new Date(2026, 5, 15, 6, 59, 0)) === 60 * 1000, "граница: 06:59 → 1м до 07:00");
  ok(msToNextNightBoundary(new Date(2026, 5, 15, 23, 30, 0)) === 7.5 * H, "граница: 23:30 → 7.5ч до 07:00");
  ok(
    /msToNextNightBoundary\(new Date\(\)\)/.test(night) && /clearTimeout/.test(night),
    "subscribeNight: таймер границы запланирован и снимается при отписке",
  );
}

/* ---------- 7. storage-слушатели фильтруют event.key (аудит 2026-12-12, P2) ---------- */
{
  const night = readFileSync(join(ROOT, "src/lib/night-mode.ts"), "utf8");
  ok(
    /event\.type === "storage"/.test(night) &&
      /key !== NIGHT_STORAGE_KEY && key !== null/.test(night),
    "night-mode: storage-фильтр по ключу daro:night-mode (null — очистка)",
  );
  const eff = readFileSync(join(ROOT, "src/lib/use-effects-mode.ts"), "utf8");
  ok(
    /event\.type === "storage"/.test(eff) &&
      /key !== EFFECTS_STORAGE_KEY && key !== null/.test(eff),
    "use-effects-mode: storage-фильтр по ключу daro:effects",
  );
  const studio = readFileSync(join(ROOT, "src/lib/studio-store.ts"), "utf8");
  ok(
    /key !== null && !key\.startsWith\("daro:studio"\)/.test(studio),
    "studio-store: storage-фильтр по префиксу daro:studio",
  );
  // серверный снимок эффектов — консервативный lite (аудит P2)
  const effSrc = readFileSync(join(ROOT, "src/lib/use-effects-mode.ts"), "utf8");
  ok(
    /\(\) => "lite" as EffectsMode/.test(effSrc),
    "use-effects-mode: серверный снапшот lite (без JS-вспышки на мобиле)",
  );
  // тач-цели шапки ≥ 44px без сдвига макета (аудит P2)
  const css = readFileSync(join(ROOT, "src/app/globals.css"), "utf8");
  ok(/\.touch-44::after/.test(css) && /inset: -4px -6px/.test(css), "globals.css: утилита touch-44 (хитбокс-псевдоэлемент)");
  const amb = readFileSync(join(ROOT, "src/components/ambient-audio.tsx"), "utf8");
  ok((amb.match(/touch-44/g) || []).length >= 3, "шапка: Эфир/мьют/микшер с touch-44");
  const toggleSrc = readFileSync(join(ROOT, "src/components/night-toggle.tsx"), "utf8");
  ok(/touch-44/.test(toggleSrc), "night-toggle: touch-44");
  const chrome = readFileSync(join(ROOT, "src/components/site-chrome.tsx"), "utf8");
  ok(
    /h-\[46px\] w-\[46px\] m-\[-3px\]/.test(chrome) && /touch-44/.test(chrome),
    "шапка: меню 46px с компенсацией отступа, поиск с touch-44",
  );
}

/* ---------- 8. read-up-to: спойлер-режим «прочитано до…» (BACKLOG п.42) ---------- */
{
  const {
    resolveReadLevel,
    isSpoilerHidden,
    spoilerLevelForEra,
    readReadUpTo,
    READ_UP_TO_STORAGE_KEY,
    READ_UP_TO_CHANGE_EVENT,
  } = await import("../src/lib/read-up-to.ts");

  // уровни «прочитано до»
  ok(resolveReadLevel("none") === 0, "read-up-to: none → 0");
  ok(resolveReadLevel("tom-1") === 1, "read-up-to: tom-1 → 1");
  ok(resolveReadLevel("tom-2") === 2, "read-up-to: tom-2 → 2");
  ok(resolveReadLevel("all") === 3, "read-up-to: all → 3");

  // скрытие материала: без пометки виден всегда, помеченный — по уровню
  ok(isSpoilerHidden(undefined, 0) === false, "read-up-to: без пометки виден всегда");
  ok(isSpoilerHidden(2, 0) === true, "read-up-to: уровень 2 при «не начал» — скрыт");
  ok(isSpoilerHidden(2, 2) === false, "read-up-to: уровень 2 при «Том II» — виден");
  ok(isSpoilerHidden(1, 3) === false, "read-up-to: уровень 1 при «всё» — виден");
  ok(isSpoilerHidden(3, 2) === true, "read-up-to: уровень 3 при «Том II» — скрыт");

  // эры таймлайна: тома привязаны к уровням, фон мира — без пометки
  ok(spoilerLevelForEra("t1") === 1, "read-up-to: эра t1 → 1");
  ok(spoilerLevelForEra("t2") === 2, "read-up-to: эра t2 → 2");
  ok(spoilerLevelForEra("t3") === 3, "read-up-to: эра t3 → 3");
  ok(spoilerLevelForEra("pre10") === undefined, "read-up-to: pre10 — фон, виден всегда");
  ok(spoilerLevelForEra("pred") === undefined, "read-up-to: pred — фон, виден всегда");

  // хранение: ключ и валидация значения (дефолт «всё» — сайт открыт)
  ok(READ_UP_TO_STORAGE_KEY === "daro:read-up-to", "read-up-to: ключ daro:read-up-to");
  ok(READ_UP_TO_CHANGE_EVENT === "daro:read-up-to-change", "read-up-to: событие смены");

  // контракт источников: пометки уровней валидны (1–3)
  // (content-модули под node не импортируются — безрасширительные
  // импорты внутри канона; проверяем источники regex-контрактом)
  const charsSrc = readFileSync(join(ROOT, "src/content/characters.ts"), "utf8");
  const charSpoilers = [...charsSrc.matchAll(/spoiler:\s*(\d)/g)].map((m) => Number(m[1]));
  ok(
    charSpoilers.length > 0 && charSpoilers.every((n) => [1, 2, 3].includes(n)),
    `characters: все spoiler-пометки 1–3 (найдено ${charSpoilers.length}: ${charSpoilers.join(",")})`,
  );
  const glossSrc = readFileSync(join(ROOT, "src/content/glossary.ts"), "utf8");
  const glossSpoilers = [...glossSrc.matchAll(/spoiler:\s*(\d)/g)].map((m) => Number(m[1]));
  ok(
    glossSpoilers.length > 0 && glossSpoilers.every((n) => [1, 2, 3].includes(n)),
    `glossary: все spoiler-пометки 1–3 (найдено ${glossSpoilers.length}: ${glossSpoilers.join(",")})`,
  );
  // тип поля опционален и типизирован уровнем тома
  ok(/spoiler\?: SpoilerLevel;/.test(charsSrc), "characters: поле spoiler?: SpoilerLevel");
  ok(/spoiler\?: SpoilerLevel;/.test(glossSrc), "glossary: поле spoiler?: SpoilerLevel");

  // фильтрация подключена на трёх страницах канона
  const tl = readFileSync(join(ROOT, "src/components/timeline-view.tsx"), "utf8");
  ok(/spoilerLevelForEra/.test(tl) && /isSpoilerHidden/.test(tl), "timeline-view: спойлер-фильтр подключен");
  const cd = readFileSync(join(ROOT, "src/components/character-dossier.tsx"), "utf8");
  ok(/isSpoilerHidden/.test(cd), "character-dossier: спойлер-фильтр подключен");
  const gl = readFileSync(join(ROOT, "src/components/glossary-levels.tsx"), "utf8");
  ok(/isSpoilerHidden/.test(gl), "glossary-levels: спойлер-фильтр подключен");
  // storage-слушатель фильтрует чужие ключи (тот же аудит-паттерн)
  const ru = readFileSync(join(ROOT, "src/lib/read-up-to.ts"), "utf8");
  ok(
    /event\.type === "storage"/.test(ru) &&
      /key !== READ_UP_TO_STORAGE_KEY && key !== null/.test(ru),
    "read-up-to: storage-фильтр по ключу daro:read-up-to (null — очистка)",
  );
}

console.log(fails === 0 ? "\nUNIT OK" : `\nUNIT FAIL — провалено: ${fails}`);
process.exit(fails === 0 ? 0 : 1);
