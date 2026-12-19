/* Визуальная проверка собранного сайта (с68): скриншоты ключевых страниц. */
const { chromium } = require("playwright");
const path = require("path");

const OUT = "/home/z/my-project/tool-results";
const BASE = "http://localhost:8124/History-of-Daro";

const PAGES = [
  { name: "shot-story", url: "/story/", sel: "main", full: false },
  { name: "shot-support", url: "/support/", sel: "main", full: false },
  { name: "shot-presskit", url: "/press-kit/", sel: "main", full: false },
  { name: "shot-gallery", url: "/gallery/", sel: "main", full: false },
  { name: "shot-books", url: "/books/", sel: "main", full: false },
];

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  for (const p of PAGES) {
    try {
      await page.goto(BASE + p.url, { waitUntil: "networkidle", timeout: 45000 });
      await page.waitForTimeout(1200);
      const el = await page.$(p.sel);
      if (el) {
        await el.screenshot({ path: `${OUT}/${p.name}.png` });
        console.log(`OK ${p.name}`);
      } else {
        await page.screenshot({ path: `${OUT}/${p.name}.png` });
        console.log(`OK ${p.name} (viewport)`);
      }
    } catch (e) {
      console.log(`FAIL ${p.name}: ${e.message.split("\n")[0]}`);
    }
  }
  await browser.close();
})();
