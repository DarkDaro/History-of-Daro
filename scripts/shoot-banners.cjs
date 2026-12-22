/* Точечная приёмка новых баннеров: скролл к каждому изображению. */
const { chromium } = require("playwright");
const { ensureServerSync } = require("./lib/acceptance.cjs");

const BASE = "http://localhost:8901/History-of-Daro";
const TARGETS = [
  ["/world", 'img[src*="hovercar"]', "v-hovercar"],
  ["/world", 'img[src*="drones"]', "v-drones"],
  ["/armory", 'img[src*="karatel-machine"]', "v-karatel"],
  ["/armory", 'img[src*="mech-strazh"]', "v-strazh"],
  ["/corporations", 'img[src*="synthetics"]', "v-synth"],
  ["/corporations", 'img[src*="cybernet-enforcers"]', "v-cybernet"],
  ["/map", 'img[src*="location-kotel"]', "v-kotel"],
  ["/story", 'img[src*="artefact-iskin"]', "v-iskin"],
  ["/characters", 'img[src*="lina-portrait"]', "v-lina"],
  ["/characters", 'img[src*="nemezida-portrait"]', "v-nemezida"],
];

(async () => {
  if (!ensureServerSync()) process.exit(1);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const seen = new Map();
  let fails = 0;
  for (const [route, sel, name] of TARGETS) {
    try {
      if (!seen.has(route)) {
        await page.goto(`${BASE}${route}`, { waitUntil: "networkidle", timeout: 30000 });
        seen.set(route, 1);
      }
      const el = page.locator(sel).first();
      await el.scrollIntoViewIfNeeded();
      await page.waitForTimeout(400);
      await page.screenshot({ path: `/tmp/render/${name}.png` });
      console.log("ok:", name);
    } catch (e) {
      console.log("FAIL:", name, String(e).slice(0, 100));
      fails++;
    }
  }
  await browser.close();
  process.exit(fails ? 1 : 0);
})();
