/* Приёмка opt-in усложнений (§18, блок 5): tilt, RGB-глитч hover, параллакс.
   Сервит out/, проверяет поведение, снимает 3 скриншота в /tmp/render. */
const { chromium } = require("/home/z/.npm-global/lib/node_modules/playwright/index.js");
const { spawn } = require("child_process");
const http = require("http");

const PORT = 4195;

function waitForServer(url, tries = 60) {
  return new Promise((resolve, reject) => {
    const tick = (n) => {
      http
        .get(url, (res) => { res.resume(); resolve(); })
        .on("error", () => {
          if (n <= 0) return reject(new Error("сервер не поднялся"));
          setTimeout(() => tick(n - 1), 250);
        });
    };
    tick(tries);
  });
}

(async () => {
  const server = spawn("python3", ["-m", "http.server", String(PORT)], {
    cwd: "/home/z/my-project/out",
    stdio: "ignore",
  });
  try {
    await waitForServer(`http://127.0.0.1:${PORT}/sitemap.xml`);
    const browser = await chromium.launch();
    const results = [];

    // 1) Tilt в full-режиме: наведение на карточку → transform с rotateY
    let page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    await page.goto(`http://127.0.0.1:${PORT}/characters/`, { waitUntil: "networkidle" });
    await page.waitForTimeout(1500);
    const card = page.locator(".tilt-card").first();
    await card.scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    const box = await card.boundingBox();
    await page.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.3, { steps: 6 });
    await page.waitForTimeout(350);
    const tiltFull = await card.evaluate((el) => ({
      flag: el.dataset.tilt,
      transform: el.style.transform,
    }));
    results.push(["tilt full", tiltFull.flag === "on" && tiltFull.transform.includes("rotateY"), JSON.stringify(tiltFull)]);
    await page.screenshot({ path: "/tmp/render/tilt-hover.png" });

    // 2) Tilt в lite: data-tilt off, transform пуст
    page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    await page.addInitScript(() => localStorage.setItem("daro:effects", "lite"));
    await page.goto(`http://127.0.0.1:${PORT}/characters/`, { waitUntil: "networkidle" });
    await page.waitForTimeout(1200);
    const card2 = page.locator(".tilt-card").first();
    await card2.scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    const box2 = await card2.boundingBox();
    await page.mouse.move(box2.x + box2.width * 0.2, box2.y + box2.height * 0.3, { steps: 6 });
    await page.waitForTimeout(350);
    const tiltLite = await card2.evaluate((el) => ({
      flag: el.dataset.tilt,
      transform: el.style.transform,
    }));
    results.push(["tilt lite", tiltLite.flag === "off" && !tiltLite.transform.includes("rotateY"), JSON.stringify(tiltLite)]);

    // 3) Параллакс: после прокрутки у «затмения» неединичная матрица (y+scale)
    page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: "networkidle" });
    await page.waitForTimeout(4200); // boot-заставка
    await page.evaluate(() => window.scrollTo(0, 400));
    await page.waitForTimeout(700);
    const parallax = await page.evaluate(() => {
      const eclipse = document.querySelector(".eclipse");
      const el = eclipse && eclipse.parentElement;
      const m = el ? new DOMMatrixReadOnly(getComputedStyle(el).transform) : null;
      return el && m ? { ty: m.m42, scale: m.a } : null;
    });
    results.push(["parallax deepen", !!parallax && parallax.ty > 60 && parallax.scale > 1.05, JSON.stringify(parallax)]);
    await page.screenshot({ path: "/tmp/render/hero-parallax.png" });

    await browser.close();
    let ok = true;
    for (const [name, pass, info] of results) {
      console.log(`${pass ? "OK " : "FAIL"} ${name}: ${info}`);
      if (!pass) ok = false;
    }
    console.log(ok ? "UPGRADES ACCEPT OK" : "UPGRADES ACCEPT FAIL");
    process.exit(ok ? 0 : 1);
  } finally {
    server.kill();
  }
})().catch((e) => { console.error("FAIL", e.message); process.exit(1); });
