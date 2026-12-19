/* Проверка нового logo.svg на /press-kit. */
const { chromium } = require("playwright");
const OUT = "/home/z/my-project/tool-results";
const BASE = "http://localhost:8124/History-of-Daro";

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(BASE + "/press-kit/", { waitUntil: "networkidle", timeout: 60000 });
  await page.waitForTimeout(800);
  const img = await page.$('img[alt*="оготип"]');
  if (!img) { console.log("FAIL: img логотипа не найден"); process.exit(1); }
  await img.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1200);
  // снимок блока вокруг логотипа
  const fig = await page.evaluateHandle((el) => el.closest("div"), img);
  await page.screenshot({ path: `${OUT}/shot-logo.png` });
  // и отдельный файл логотипа напрямую
  await page.goto(BASE + "/logo.svg", { waitUntil: "load", timeout: 30000 });
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/shot-logo-raw.png` });
  console.log("OK logo shots");
  await browser.close();
})();
