/* Прицельные скрины: фильтр «Новое»+чипы в галерее, секция «Арты для обзоров» пресс-кита, 404. */
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const OUT = "/tmp/render";
const BASE = "http://localhost:8124/History-of-Daro";

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

  // 1) галерея: фильтр + первая строка карточек с чипами
  await page.goto(BASE + "/gallery/", { waitUntil: "networkidle", timeout: 30000 });
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(700);
  const filters = await page.$('[aria-label="Фильтр галереи"]');
  if (filters) {
    await filters.scrollIntoViewIfNeeded();
    await page.waitForTimeout(900);
    const box = await filters.boundingBox();
    await page.screenshot({
      path: path.join(OUT, "audit-gal-filter.png"),
      clip: { x: 0, y: Math.max(0, box.y - 10), width: 1280, height: 620 },
    });
    console.log("OK: audit-gal-filter");
  } else console.log("FAIL: filters not found");

  // 2) пресс-кит: секция 05
  await page.goto(BASE + "/press-kit/", { waitUntil: "networkidle", timeout: 30000 });
  const sec = await page.evaluateHandle(() => {
    const els = [...document.querySelectorAll("section")];
    return els.find((s) => s.textContent.includes("Арты для обзоров"));
  });
  if (sec && (await sec.asElement())) {
    await sec.asElement().scrollIntoViewIfNeeded();
    await page.waitForTimeout(900);
    await sec.asElement().screenshot({ path: path.join(OUT, "audit-presskit-05.png") });
    console.log("OK: audit-presskit-05");
  } else console.log("FAIL: presskit section not found");

  // 3) 404
  await page.goto(BASE + "/404.html", { waitUntil: "networkidle", timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(OUT, "audit-404.png") });
  console.log("OK: audit-404");

  await browser.close();
})();
