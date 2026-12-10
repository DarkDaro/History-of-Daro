/* Приёмка петель города (сессия 22): у включившего «Эфир» на
   главной играет amb/city.mp3, при переходе в другой раздел
   петля кроссфейдится на амбиент раздела (books → machine-hum).
   Без «Эфира» amb-запросов нет (ленивая загрузка, opt-in). */
const { chromium } = require("playwright");

const BASE = "http://localhost:8901/History-of-Daro";
require("./lib/acceptance.cjs").ensureServerSync();

let fails = 0;
const ok = (c, m) => { console.log(`${c ? "PASS" : "FAIL"}: ${m}`); if (!c) fails++; };

const INIT = `
  window.__sfx = { sources: 0, decodes: 0 };
  const s0 = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function (...a) { window.__sfx.sources++; return s0.apply(this, a); };
  const d0 = AudioContext.prototype.decodeAudioData;
  AudioContext.prototype.decodeAudioData = function (b, ...r) { window.__sfx.decodes++; return d0.apply(this, [b, ...r]); };
`;

const ambFetches = (page) => page.evaluate(() =>
  performance.getEntriesByType("resource").map((e) => e.name).filter((u) => u.includes("/sfx/amb/"))
);

(async () => {
  const browser = await chromium.launch();
  const p = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(String(e)));
  await p.addInitScript(INIT);

  /* --- 1. Без «Эфира»: на / и при переходах amb-запросов нет --- */
  await p.goto(`${BASE}/`, { waitUntil: "networkidle" });
  const booksLink = p.locator("nav a", { hasText: "Книги" }).first();
  await booksLink.click();
  await p.waitForURL(/\/books\/?$/, { timeout: 8000 });
  await p.waitForTimeout(1200);
  const f0 = await ambFetches(p);
  ok(f0.length === 0, `без «Эфира» amb-запросов нет (${f0.length})`);

  /* --- 2. Включение «Эфира» на /books: петля machine-hum --- */
  await p.locator('button[aria-label*="Эфир OFF"]').first().click();
  await p.waitForSelector('button[data-playing="true"]', { timeout: 5000 });
  await p.waitForTimeout(3500); // загрузка + старт петли
  const f1 = await ambFetches(p);
  ok(f1.some((u) => u.includes("/sfx/amb/machine-hum.mp3")), `петля раздела запросилась (${f1.length} amb-файл(ов))`);
  const s1 = await p.evaluate(() => window.__sfx);
  ok(s1.decodes >= 1 && s1.sources >= 1, `буфер декодирован, луп играет (dec=${s1.decodes}, src=${s1.sources})`);

  /* --- 3. Переход на главную: кроссфейд на city.mp3 --- */
  await p.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
  // при новой загрузке Эфир восстановится на первом жесте — клик по странице
  await p.locator("body").click({ position: { x: 640, y: 500 } });
  await p.waitForTimeout(3500);
  const f2 = await ambFetches(p);
  ok(f2.some((u) => u.includes("/sfx/amb/city.mp3")), `петля главной запросилась (${f2.map((u) => u.split("/").pop()).join(", ")})`);
  const s2 = await p.evaluate(() => window.__sfx);
  ok(s2.decodes >= 2, `вторая петля декодирована (dec=${s2.decodes})`);

  ok(errors.length === 0, `страницы без JS-ошибок (${errors.length})`);
  await browser.close();
  console.log(fails === 0 ? "AMB LOOP VERIFICATION: ALL PASSED" : `AMB LOOP VERIFICATION: ${fails} FAILED`);
  process.exit(fails === 0 ? 0 : 1);
})();
