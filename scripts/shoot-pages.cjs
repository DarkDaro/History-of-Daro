/* Скриншот-приёмка страниц с новыми баннерами и портретами (с56). */
const { chromium } = require("playwright");
const { ensureServerSync } = require("./lib/acceptance.cjs");

const BASE = "http://localhost:8901/History-of-Daro";
const PAGES = process.argv.slice(2).length
  ? process.argv.slice(2)
  : ["/world", "/map", "/armory", "/corporations", "/story", "/characters"];

(async () => {
  if (!ensureServerSync()) process.exit(1);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  for (const r of PAGES) {
    const name = r === "/" ? "home" : r.replace(/\//g, "_").replace(/^_/, "");
    try {
      await page.goto(`${BASE}${r}`, { waitUntil: "networkidle", timeout: 30000 });
      await page.waitForTimeout(700);
      await page.screenshot({ path: `/tmp/render/${name}.png`, fullPage: false });
      console.log("shot:", r);
    } catch (e) {
      console.log("FAIL:", r, String(e).slice(0, 120));
    }
  }
  await browser.close();
})();
