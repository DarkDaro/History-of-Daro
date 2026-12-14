/* Одноразовый замер: тач-цели шапки ≥44 и переполнения по X (390/360).
   Песочница-only, в репо не коммитится (см. коммит-сообщение чанка). */
const { ensureServerSync } = require("/home/z/my-project/scripts/lib/acceptance.cjs");
const { chromium } = require("playwright");

(async () => {
  if (!ensureServerSync()) process.exit(1);
  const browser = await chromium.launch();
  let fails = 0;
  for (const width of [390, 360]) {
    const page = await browser.newPage({ viewport: { width, height: 844 } });
    await page.goto("http://localhost:8901/History-of-Daro/");
    await page.waitForFunction(() => !!document.querySelector('[data-toggle="night"]'));
    await page.waitForTimeout(400);
    const m = await page.evaluate(() => {
      const out = [];
      const inflate = (r, vx = 6, vy = 4) => ({
        w: r.width + vx * 2,
        h: r.height + vy * 2,
      });
      for (const b of document.querySelectorAll("nav button")) {
        const label = b.getAttribute("aria-label") || "?";
        const r = b.getBoundingClientRect();
        if (!r.width) continue;
        const hit = b.className.includes("touch-44-xl") ? { w: r.width + 32, h: r.height + 32 } : b.className.includes("touch-44") ? inflate(r) : { w: r.width, h: r.height };
        out.push({ label, w: Math.round(hit.w), h: Math.round(hit.h) });
      }
      return {
        buttons: out,
        overflowX: document.documentElement.scrollWidth > window.innerWidth,
        headerH: Math.round(document.querySelector("nav").getBoundingClientRect().height),
      };
    });
    console.log(`=== ${width}px: headerH=${m.headerH} overflowX=${m.overflowX}`);
    for (const b of m.buttons) {
      const bad = b.w < 44 || b.h < 44;
      if (bad) fails++;
      console.log(`  ${bad ? "FAIL" : "PASS"}: ${b.label} → ${b.w}×${b.h}`);
    }
    await page.close();
  }
  await browser.close();
  console.log(fails === 0 ? "\nTOUCH OK" : `\nTOUCH FAIL: ${fails}`);
  process.exit(fails === 0 ? 0 : 1);
})();
