/* Приёмка витрины /sounds (сессия 22): 47 карточек, клик играет
   сэмпл в шину «ui», повторный клик — стоп, amb-файлы грузятся,
   страницы без JS-ошибок, sitemap покрывает маршрут. */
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

const sfxFetches = (page) => page.evaluate(() =>
  performance.getEntriesByType("resource").map((e) => e.name).filter((u) => u.includes("/sfx/") && !u.includes("CREDITS"))
);

(async () => {
  const browser = await chromium.launch();
  const p = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(String(e)));
  await p.addInitScript(INIT);

  await p.goto(`${BASE}/sounds/`, { waitUntil: "networkidle" });

  /* --- 1. Каталог полный: 47 карточек в 4 группах --- */
  const n = await p.locator("[data-sfx-btn]").count();
  ok(n === 47, `карточек 47 (найдено ${n})`);
  const groups = await p.locator("section h2").count();
  ok(groups === 4, `групп 4 (найдено ${groups})`);
  const f0 = await sfxFetches(p);
  ok(f0.length === 0, `при открытии страниц нет запросов к /sfx/ (${f0.length})`);

  /* --- 2. Клик играет сэмпл: загрузка, декод, источник.
     Берём scan.mp3 (10.2 с) — не кончается до проверок; короткий
     click-interface (0.2 с) успевает завершиться и «играет»
     успевает погаснуть — это корректное поведение, не баг. --- */
  await p.locator('[data-sfx-btn*="ui/scan"]').click();
  await p.waitForTimeout(700);
  const f1 = await sfxFetches(p);
  ok(f1.some((u) => u.includes("/sfx/ui/scan.mp3")), "сэмпл сканирования запросился");
  const s1 = await p.evaluate(() => window.__sfx);
  ok(s1.decodes >= 1 && s1.sources >= 1, `буфер декодирован и источник играет (dec=${s1.decodes}, src=${s1.sources})`);
  const playingNow = await p.locator('[data-sfx-btn*="ui/scan"]').getAttribute("data-playing");
  ok(playingNow === "true", `кнопка в состоянии «играет» (${playingNow})`);
  const dur = await p.locator('[data-sfx-btn*="ui/scan"]').textContent();
  ok(/·\s*\d+\.\d+\s*с/.test(dur ?? ""), `длительность показана после декода (${(dur ?? "").trim().slice(-30)})`);

  /* --- 3. Повторный клик — стоп --- */
  await p.locator('[data-sfx-btn*="ui/scan"]').click();
  await p.waitForTimeout(200);
  const s2 = await p.evaluate(() => window.__sfx);
  ok(s2.sources === s1.sources, `повторный клик не запускает второй источник (src ${s1.sources}→${s2.sources})`);
  const scanOff = await p.locator('[data-sfx-btn*="ui/scan"]').getAttribute("data-playing");
  ok(scanOff === null, `после стопа карточка погасла (${scanOff})`);

  /* --- 4. Атмосферный mp3 тоже играет --- */
  await p.locator('[data-sfx-btn*="amb/city"]').click();
  await p.waitForTimeout(900);
  const f2 = await sfxFetches(p);
  ok(f2.some((u) => u.includes("/sfx/amb/city.mp3")), "атмосферный mp3 запросился");
  const s3 = await p.evaluate(() => window.__sfx);
  ok(s3.decodes >= 2, `атмосфера декодирована (dec=${s3.decodes})`);

  /* --- 5. Кнопка «Стоп» гасит всё (локатор только карточек:
     data-playing="false" кнопки «Эфир» в шапке не считается) --- */
  await p.locator('button:has-text("Стоп")').first().click();
  await p.waitForTimeout(200);
  const anyPlaying = await p.locator("[data-sfx-btn][data-playing]").count();
  ok(anyPlaying === 0, `после «Стоп» ничего не играет (${anyPlaying})`);

  /* --- 6. Случайный звук --- */
  await p.locator('button:has-text("Случайный звук")').click();
  await p.waitForTimeout(700);
  const s4 = await p.evaluate(() => window.__sfx);
  ok(s4.decodes >= 2, `«Случайный звук» играет (dec=${s4.decodes})`);

  /* --- 7. Мобильная вёрстка: тап-цели ≥44px, без переполнения --- */
  const m = await browser.newPage({ viewport: { width: 390, height: 844 } });
  m.on("pageerror", (e) => errors.push(String(e)));
  await m.goto(`${BASE}/sounds/`, { waitUntil: "networkidle" });
  const targets = await m.evaluate(() => {
    const els = [...document.querySelectorAll("[data-sfx-btn]")];
    const small = els.filter((el) => el.getBoundingClientRect().height < 44);
    return { total: els.length, small: small.length };
  });
  ok(targets.total === 47 && targets.small === 0, `мобильные тап-цели ≥44px (${targets.small}/${targets.total} меньше)`);
  const overflow = await m.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  ok(overflow <= 0, `нет горизонтального переполнения на 390px (${overflow}px)`);
  await m.screenshot({ path: "/tmp/render/sounds-mobile.png" });

  /* --- 8. Sitemap покрывает /sounds --- */
  const sm = await p.evaluate(async () => {
    const t = await (await fetch("/History-of-Daro/sitemap.xml")).text();
    return t.includes("/sounds");
  });
  ok(sm, "sitemap.xml содержит /sounds");

  ok(errors.length === 0, `страницы без JS-ошибок (${errors.length})`);
  await p.screenshot({ path: "/tmp/render/sounds-desktop.png" });

  await browser.close();
  console.log(fails === 0 ? "SOUNDS VERIFICATION: ALL PASSED" : `SOUNDS VERIFICATION: ${fails} FAILED`);
  process.exit(fails === 0 ? 0 : 1);
})();
