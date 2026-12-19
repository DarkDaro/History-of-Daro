/* Визуальная проверка (с68 v2): прокрутка для lazy-загрузки + скриншоты видимой области. */
const { chromium } = require("playwright");

const OUT = "/home/z/my-project/tool-results";
const BASE = "http://localhost:8124/History-of-Daro";

const PAGES = [
  { name: "shot-story", url: "/story/" },
  { name: "shot-gallery", url: "/gallery/" },
  { name: "shot-books", url: "/books/" },
];

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  for (const p of PAGES) {
    try {
      await page.goto(BASE + p.url, { waitUntil: "networkidle", timeout: 60000 });
      await page.waitForTimeout(800);
      // прокрутка вниз с шагом, чтобы сработали lazy-изображения
      await page.evaluate(async () => {
        const step = 700;
        const h = document.body.scrollHeight;
        for (let y = 0; y < h; y += step) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 180));
        }
        window.scrollTo(0, 0);
      });
      await page.waitForTimeout(1500);
      await page.screenshot({ path: `${OUT}/${p.name}.png` });
      console.log(`OK ${p.name}`);
    } catch (e) {
      console.log(`FAIL ${p.name}: ${e.message.split("\n")[0]}`);
    }
  }
  await browser.close();
})();
