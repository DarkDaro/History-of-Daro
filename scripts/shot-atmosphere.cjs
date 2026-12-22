/* Приёмка с45: скриншот AtmosphereFX (спрайты свечения) в full-режиме. */
const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch();
  const p = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await p.addInitScript(() => {
    try { localStorage.setItem("daro:effects", "full"); } catch {}
  });
  await p.goto("http://localhost:8901/History-of-Daro/", { waitUntil: "networkidle" });
  await p.waitForTimeout(2500); // частицы поднимаются, мерцание видно
  await p.screenshot({ path: "/tmp/render/atmospherefx.png" });
  const errors = [];
  p.on("pageerror", (e) => errors.push(String(e)));
  console.log("shot ok, errors:", errors.length);
  await browser.close();
})();
