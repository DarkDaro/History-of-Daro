/* Приёмка hero-машинки (сессия 23, п.49): JS-драйвер строки
   терминала главной с тиками type-hard/soft. Ключевые свойства:
   1) opt-in: без «Эфира» — ноль запросов к /sfx/keys/, прежняя CSS-ветка;
   2) включение «Эфира» (жест) — строка перепечатывается: класс
      typewriter--js, ширина едет по символу, тики hard+soft скачиваются
      и играют, после набора — typewriter--done;
   3) выключение «Эфира» посреди печати — строка мгновенно целиком;
   4) темп из микшера (daro-type-tempo): fast печатает ощутимо быстрее slow;
   5) prefers-reduced-motion и lite — драйвер не включается, тиков нет;
   6) текст лежит в DOM целиком даже во время печати (SEO);
   7) страницы без JS-ошибок. */
const { chromium } = require("playwright");

const BASE = "http://localhost:8901/History-of-Daro";
require("./lib/acceptance.cjs").ensureServerSync();

let fails = 0;
const ok = (c, m) => { console.log(`${c ? "PASS" : "FAIL"}: ${m}`); if (!c) fails++; };

const INIT = `
  window.__sfx = { sources: 0 };
  const s0 = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function (...a) { window.__sfx.sources++; return s0.apply(this, a); };
`;

const keysFetches = (page) => page.evaluate(() =>
  performance.getEntriesByType("resource").map((e) => e.name).filter((u) => u.includes("/sfx/keys/"))
);

const heroState = (page) => page.evaluate(() => {
  const el = document.querySelector(".hero-typeline .typewriter");
  return el
    ? { cls: el.className, w: el.style.width, len: (el.textContent || "").length }
    : null;
});

(async () => {
  const browser = await chromium.launch();
  const p = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(String(e)));
  await p.addInitScript(INIT);

  /* --- 1. Opt-in: без «Эфира» — CSS-ветка, ноль запросов --- */
  await p.goto(`${BASE}/`, { waitUntil: "networkidle" });
  const f0 = await keysFetches(p);
  ok(f0.length === 0, `без «Эфира» запросов к keys/ нет (${f0.length})`);
  const s0 = await heroState(p);
  ok(s0 && !s0.cls.includes("typewriter--js"), `драйвер не включён без «Эфира» (${s0?.cls})`);
  ok(s0 && s0.len >= 50, `текст лежит в DOM целиком (${s0?.len} симв.)`);

  /* --- 2. Включение «Эфира» (жест): перепечатка с тиками --- */
  await p.locator('button[aria-label*="Эфир OFF"]').first().click();
  await p.waitForSelector('button[data-playing="true"]', { timeout: 5000 });
  await p.waitForSelector(".hero-typeline .typewriter.typewriter--js", { timeout: 8000 });
  const w1 = await p.evaluate(() => document.querySelector(".hero-typeline .typewriter").style.width);
  await p.waitForTimeout(1500);
  const w2 = await p.evaluate(() => document.querySelector(".hero-typeline .typewriter").style.width);
  ok(w1 !== w2, `ширина печатается по символу (${w1} → ${w2})`);
  await p.waitForFunction(
    () => document.querySelector(".hero-typeline .typewriter").classList.contains("typewriter--done"),
    null,
    { timeout: 25000 }
  );
  const f1 = await keysFetches(p);
  ok(
    f1.some((u) => u.includes("type-hard.wav")) && f1.some((u) => u.includes("type-soft.wav")),
    `тики hard+soft запросились (${f1.map((u) => u.split("/").pop()).join(", ")})`
  );
  const s1 = await p.evaluate(() => window.__sfx);
  ok(s1.sources >= 20, `тики сыграли (${s1.sources} источник(ов))`);

  /* --- 3. Темп из микшера: fast ощутимо быстрее slow --- */
  const measureRun = async () => {
    await p.locator('button[aria-label*="выключить"]').first().click();
    await p.waitForTimeout(400);
    const off = await heroState(p);
    ok(
      off && off.cls.includes("typewriter--done") && off.w === `${off.len}ch`,
      `после выключения «Эфира» строка целиком (${off?.w})`
    );
    await p.locator('button[aria-label*="включить"]').first().click();
    await p.waitForSelector(".hero-typeline .typewriter.typewriter--js", { timeout: 8000 });
    const t0 = Date.now();
    await p.waitForFunction(
      () => document.querySelector(".hero-typeline .typewriter").classList.contains("typewriter--done"),
      null,
      { timeout: 30000 }
    );
    return Date.now() - t0;
  };

  await p.locator('button[aria-label="Открыть микшер громкости «Эфира»"]').click();
  await p.getByRole("button", { name: "Быстро", exact: true }).click();
  const tempoFast = await p.evaluate(() => window.localStorage.getItem("daro-type-tempo"));
  ok(tempoFast === "fast", `темп «быстро» сохранён в браузере (${tempoFast})`);
  await p.keyboard.press("Escape");
  const fastMs = await measureRun();

  await p.locator('button[aria-label="Открыть микшер громкости «Эфира»"]').click();
  await p.getByRole("button", { name: "Медленно", exact: true }).click();
  const tempoSlow = await p.evaluate(() => window.localStorage.getItem("daro-type-tempo"));
  ok(tempoSlow === "slow", `темп «медленно» сохранён в браузере (${tempoSlow})`);
  await p.keyboard.press("Escape");
  const slowMs = await measureRun();

  ok(fastMs + 3000 < slowMs, `fast быстрее slow (${Math.round(fastMs)} мс против ${Math.round(slowMs)} мс)`);

  await p.close();

  /* --- 4. prefers-reduced-motion: драйвер спит, тиков нет --- */
  const pr = await browser.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
  pr.on("pageerror", (e) => errors.push(String(e)));
  await pr.addInitScript(() => window.localStorage.setItem("daro-ether", "on"));
  await pr.goto(`${BASE}/`, { waitUntil: "networkidle" });
  const sr = await heroState(pr);
  ok(sr && !sr.cls.includes("typewriter--js"), `reduced-motion: драйвер спит (${sr?.cls})`);
  await pr.locator("body").click({ position: { x: 640, y: 500 } });
  await pr.waitForTimeout(2500);
  const fr = await keysFetches(pr);
  ok(fr.length === 0, `reduced-motion: тиков нет даже с «Эфиром» (${fr.length})`);
  await pr.close();

  /* --- 5. lite: то же --- */
  const pl = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  pl.on("pageerror", (e) => errors.push(String(e)));
  await pl.addInitScript(() => {
    window.localStorage.setItem("daro-ether", "on");
    window.localStorage.setItem("daro:effects", "lite");
  });
  await pl.goto(`${BASE}/`, { waitUntil: "networkidle" });
  const lite = await pl.evaluate(() => document.documentElement.dataset.effects);
  ok(lite === "lite", `lite-режим применился (${lite})`);
  const sl = await heroState(pl);
  ok(sl && !sl.cls.includes("typewriter--js"), `lite: драйвер спит (${sl?.cls})`);
  await pl.locator("body").click({ position: { x: 640, y: 500 } });
  await pl.waitForTimeout(2500);
  const fl = await keysFetches(pl);
  ok(fl.length === 0, `lite: тиков нет даже с «Эфиром» (${fl.length})`);
  await pl.close();

  ok(errors.length === 0, `страницы без JS-ошибок (${errors.length})`);
  await browser.close();
  console.log(fails === 0 ? "HERO TYPE VERIFICATION: ALL PASSED" : `HERO TYPE VERIFICATION: ${fails} FAILED`);
  process.exit(fails === 0 ? 0 : 1);
})().catch((e) => {
  console.error("VERIFY ERROR:", e);
  process.exit(1);
});
