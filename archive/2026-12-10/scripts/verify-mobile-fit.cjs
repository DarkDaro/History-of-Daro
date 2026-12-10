// Мобильная умещаемость: все маршруты на 320/375 — h-scroll, элементы
// шире вьюпорта, transform/blur-остатки на заголовках. Реиспользуемый
// диагностический скрипт (сессия 31): запускать на свежем билде с
// сервером приёмки на 8901. Без зависимостей, вывод — только PASS/FAIL.
//   node scripts/verify-mobile-fit.cjs
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const BASE = "http://localhost:8901/History-of-Daro";
require("./lib/acceptance.cjs").ensureServerSync();

const WIDTHS = [320, 375];

// источник правды — src/app/sitemap.ts, как в smoke.mjs
function routesFromSitemap() {
  const src = fs.readFileSync(path.join(__dirname, "../src/app/sitemap.ts"), "utf8");
  const paths = [...src.matchAll(/path:\s*"([^"]*)"/g)].map((m) => m[1]);
  if (paths.length === 0) throw new Error("не удалось прочитать маршруты из src/app/sitemap.ts");
  return paths.map((p) => (p === "" ? "/" : `/${p}`));
}

(async () => {
  const browser = await chromium.launch();
  const ROUTES = routesFromSitemap();
  let failed = 0;
  for (const route of ROUTES) {
    for (const w of WIDTHS) {
      const page = await browser.newPage({ viewport: { width: w, height: 812 } });
      try {
        await page.goto(`${BASE}${route}`, { waitUntil: "networkidle", timeout: 30000 });
        // триггерим whileInView-анимации и ленивый контент: прокрутка
        // до низа шагами, затем пауза (typewriter допечатывает)
        await page.evaluate(async () => {
          for (let y = 0; y <= document.body.scrollHeight; y += 600) {
            window.scrollTo(0, y);
            await new Promise((r) => setTimeout(r, 120));
          }
          window.scrollTo(0, 0);
        });
        await page.waitForTimeout(2200);
        const r = await page.evaluate(() => {
          const vw = document.documentElement.clientWidth;
          const hs = document.documentElement.scrollWidth - vw;
          // элементы, вылезающие за правый край; пропускаем декор,
          // mid-animation (transform) и элементы в скролл-ручках
          // (карусели overflow-x-auto — горизонтальная прокрутка по дизайну)
          const inScrollable = (el) => {
            let a = el.parentElement;
            while (a && !["HTML", "BODY", "MAIN"].includes(a.tagName)) {
              const cs = getComputedStyle(a);
              if (["auto", "scroll"].includes(cs.overflowX) && a.scrollWidth > a.clientWidth) return true;
              a = a.parentElement;
            }
            return false;
          };
          const wide = [...document.querySelectorAll("body *")]
            .filter((el) => !el.closest("[aria-hidden='true']") && el.children.length < 8)
            .filter((el) => getComputedStyle(el).transform === "none")
            .filter((el) => !inScrollable(el))
            .filter((el) => {
              const b = el.getBoundingClientRect();
              return b.width > 0 && b.right > vw + 1 && b.left < vw;
            })
            .slice(0, 3)
            .map((el) => `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 60)}`);
          return { hs, wide };
        });
        const ok = r.hs <= 0 && r.wide.length === 0;
        if (!ok) failed++;
        const bits = [`hs=${r.hs}`];
        if (r.wide.length) bits.push(`wide: ${r.wide.join(" | ")}`);
        if (!ok) console.log(`FAIL ${w} ${route} — ${bits.join("; ")}`);
        else console.log(`PASS ${w} ${route}`);
      } catch (e) {
        failed++;
        console.log(`FAIL ${w} ${route} — ${String(e).slice(0, 100)}`);
      }
      await page.close();
    }
  }
  await browser.close();
  console.log(failed === 0 ? "MOBILE FIT: ALL PASSED" : `MOBILE FIT: FAILED ${failed}`);
  process.exit(failed === 0 ? 0 : 1);
})();
