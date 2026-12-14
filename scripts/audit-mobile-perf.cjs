#!/usr/bin/env node
/* Профилирование мобильных тормозов (запрос автора: «сайт тормозит
   с телефона»): на 390px с троттлингом CPU ×4 замеряем на каждой
   странице с sitemap —
   1) rAF-вызовы в секунду в покое (вечные циклы: в идеале 0 при
      выключенном Эфире и lite-эффектах),
   2) активные таймеры (setInterval/setTimeout не очищенные),
   3) long tasks (>50 мс) за окно наблюдения,
   4) время до события load.
   Два прохода: Эфир OFF (дефолт) и Эфир ON.
   Использование: node scripts/audit-mobile-perf.cjs [baseUrl]        */
process.env.PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS = "1";
const { chromium } = require("playwright");

const BASE = process.argv[2] || "http://localhost:8901/History-of-Daro";
require("./lib/acceptance.cjs").ensureServerSync();
const CPU_THROTTLE = 4;

const INIT = `
  window.__prof = { raf: 0, timers: new Set(), longtasks: 0, ltTotal: 0 };
  const r0 = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (cb) => r0((t) => { window.__prof.raf++; return cb(t); });
  const s0 = window.setTimeout.bind(window);
  window.setTimeout = (cb, ms, ...a) => { const id = s0(cb, ms, ...a); window.__prof.timers.add(id); return id; };
  const i0 = window.setInterval.bind(window);
  window.setInterval = (cb, ms, ...a) => { const id = i0(cb, ms, ...a); window.__prof.timers.add("i" + id); return id; };
  const c0 = window.clearTimeout.bind(window);
  window.clearTimeout = (id) => { window.__prof.timers.delete(id); return c0(id); };
  const ci0 = window.clearInterval.bind(window);
  window.clearInterval = (id) => { window.__prof.timers.delete("i" + id); return ci0(id); };
  try {
    new PerformanceObserver((l) => { for (const e of l.getEntries()) { window.__prof.longtasks++; window.__prof.ltTotal += e.duration; } })
      .observe({ entryTypes: ["longtask"] });
  } catch {}
`;

(async () => {
  const res = await fetch(`${BASE}/sitemap.xml`);
  const sm = await res.text();
  const routes = [...sm.matchAll(/<loc>[^<]*<\/loc>/g)]
    .map((m) => m[0].replace(/<\/?loc>/g, ""))
    .map((u) => new URL(u).pathname);

  const browser = await chromium.launch();
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  });
  await ctx.addInitScript(INIT);
  const cdp = await ctx.newCDPSession(await ctx.newPage());
  // страница из контекста ниже; CDP-троттлинг на сессию вкладки
  const problems = [];
  const rows = [];

  for (const ether of ["off", "on"]) {
    const page = await ctx.newPage();
    const ses = await page.context().newCDPSession(page);
    await ses.send("Emulation.setCPUThrottlingRate", { rate: CPU_THROTTLE });
    if (ether === "on") {
      await page.goto(`${BASE}/`, { waitUntil: "load" });
      await page.locator('button[aria-label*="Эфир OFF"]').first().click();
      await page.waitForTimeout(800);
    }
    for (const r of routes) {
      const path = r.startsWith("/History-of-Daro") ? r.slice("/History-of-Daro".length) || "/" : r;
      await page.goto(`${BASE}${path}`, { waitUntil: "load", timeout: 60000 });
      await page.waitForTimeout(1500); // стабилизация гидрации
      await page.evaluate(() => { window.__prof.raf = 0; window.__prof.longtasks = 0; window.__prof.ltTotal = 0; });
      await page.waitForTimeout(3000); // окно покоя
      const m = await page.evaluate(() => {
        const timers = [...window.__prof.timers];
        return {
          raf: window.__prof.raf,
          rafPerSec: +(window.__prof.raf / 3).toFixed(1),
          timers: timers.length,
          timerSample: timers.slice(0, 6).map(String),
          longtasks: window.__prof.longtasks,
          ltTotal: Math.round(window.__prof.ltTotal),
        };
      });
      rows.push({ ether, path, ...m });
      const bad = (ether === "off" && m.rafPerSec > 5) || m.timers > 12 || m.longtasks > 8;
      const flag = bad ? "!!" : "  ";
      console.log(`${flag} [Эфир ${ether}] ${path}: rAF/с=${m.rafPerSec} таймеры=${m.timers} longtasks=${m.longtasks} (${m.ltTotal}мс)`);
      if (bad) problems.push({ ether, path, ...m });
    }
    await page.close();
  }
  await browser.close();

  console.log(`\n=== СВОДКА (CPU ×${CPU_THROTTLE}, 390px) ===`);
  console.log(`проблемных точек: ${problems.length}`);
  for (const p of problems.slice(0, 15)) console.log(`  [Эфир ${p.ether}] ${p.path}: rAF/с=${p.rafPerSec} таймеры=${p.timers} longtasks=${p.longtasks}`);
  // топ rAF при выключенном Эфире — вечные циклы
  const offTop = rows.filter((x) => x.ether === "off").sort((a, b) => b.rafPerSec - a.rafPerSec).slice(0, 8);
  console.log("\nтоп rAF/с при Эфире OFF:");
  for (const p of offTop) console.log(`  ${p.path}: ${p.rafPerSec}`);
  console.log(problems.length ? "\nMOBILE PERF FAIL" : "\nMOBILE PERF OK");
  process.exit(problems.length ? 1 : 0);
})().catch((e) => { console.error("CRASH", e); process.exit(2); });
