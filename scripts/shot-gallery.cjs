// с60: приёмка галереи и карточек персонажей (порядок, новые портреты).
const { ensureServerSync } = require("./lib/acceptance.cjs");
const { chromium } = require("playwright");

(async () => {
  const base = "http://localhost:8901/History-of-Daro";
  require("./lib/acceptance.cjs").ensureServerSync();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const shots = [
    ["/gallery", "shot-gallery-top", 0],
    ["/gallery", "shot-gallery-portraits", "text=Портреты"],
    ["/characters", "shot-characters", 0],
  ];
  for (const [path, name, scroll] of shots) {
    await page.goto(base + path, { waitUntil: "networkidle" });
    if (scroll === "text=Портреты") {
      await page.evaluate(() => document.querySelectorAll("img").forEach((i) => i.scrollIntoView));
      const img = page.locator('img[src*="raiden"], img[src*="darkdarus"]').first();
      await img.scrollIntoViewIfNeeded();
    }
    await page.waitForTimeout(400);
    await page.screenshot({ path: `/tmp/render/${name}.png` });
    console.log("shot", name);
  }
  // счётчики записей на живой странице
  await page.goto(base + "/gallery", { waitUntil: "networkidle" });
  const n = await page.locator("img").count();
  console.log("images on /gallery:", n);
  await browser.close();
})();
