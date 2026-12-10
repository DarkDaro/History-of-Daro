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

console.log(fails === 0 ? "\nUNIT OK" : `\nUNIT FAIL — провалено: ${fails}`);
process.exit(fails === 0 ? 0 : 1);
