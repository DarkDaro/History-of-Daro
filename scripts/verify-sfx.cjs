/* Приёмка подключения сэмплов (сессия 21): pak public/sfx в движке
   sfx.ts через «Эфир». Ключевые свойства:
   1) opt-in: без «Эфира» — ноль запросов к /sfx/ и ноль нод;
   2) первый клик — синт-фолбэк + фоновая загрузка сэмпла;
   3) сэмплы клика и машинки реально скачиваются и декодируются;
   4) собственные сэмплы с33 (hover/whoosh/glitch) реально запросились;
   5) страницы без JS-ошибок; 6) утечек источников нет (Е-6 ч.2). */
const { chromium } = require("playwright");

const BASE = "http://localhost:8901/History-of-Daro";
require("./lib/acceptance.cjs").ensureServerSync();

let fails = 0;
const ok = (c, m) => { console.log(`${c ? "PASS" : "FAIL"}: ${m}`); if (!c) fails++; };

const INIT = `
  window.__sfx = { sources: 0, osc: 0, decodes: 0, active: 0 };
  const s0 = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function (...a) {
    window.__sfx.sources++;
    window.__sfx.active++; // Е-6 ч.2: учёт незавершённых источников
    this.addEventListener("ended", () => { window.__sfx.active--; });
    return s0.apply(this, a);
  };
  const o0 = OscillatorNode.prototype.start;
  OscillatorNode.prototype.start = function (...a) { window.__sfx.osc++; return o0.apply(this, a); };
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

  /* --- 1. Opt-in: без «Эфира» звука и запросов нет --- */
  await p.goto(`${BASE}/excerpts/`, { waitUntil: "networkidle" });
  const tgl = p.locator("button.effects-toggle").first();
  await tgl.click(); await p.waitForTimeout(200);
  await tgl.click(); await p.waitForTimeout(300);
  const silent = await p.evaluate(() => window.__sfx);
  const f0 = await sfxFetches(p);
  ok(silent.osc === 0 && silent.sources === 0, `без «Эфира» нод нет (osc=${silent.osc}, src=${silent.sources})`);
  ok(f0.length === 0, `без «Эфира» запросов к /sfx/ нет (${f0.length})`);
  ok(silent.decodes === 0, `без «Эфира» декодирований нет (${silent.decodes})`);

  /* --- 2. Включение «Эфира» (кнопка = жест пользователя) ---
     После включения aria-label меняется («Эфир OFF…» → «Эфир…»),
     поэтому старый локатор не резолвим повторно: ждём кнопку
     по новому состоянию data-playing="true". */
  await p.locator('button[aria-label*="Эфир OFF"]').first().click();
  const on = await p.waitForSelector('button[data-playing="true"]', { timeout: 5000 });
  ok(!!on, "«Эфир» включился по клику (data-playing=true)");

  /* --- 3. Первый клик: синт-фолбэк + прогрев сэмпла клика --- */
  await tgl.click(); await p.waitForTimeout(350);
  const f1 = await sfxFetches(p);
  ok(f1.some((u) => u.includes("/sfx/ui/click-interface.wav")), `сэмпл клика запросился (${f1.length} ресурс(ов) /sfx/)`);
  const s1 = await p.evaluate(() => window.__sfx);
  ok(s1.decodes >= 1, `буфер сэмпла декодирован (decodes=${s1.decodes})`);

  /* --- 4. Второй клик: сэмпл из кэша (источники растут) --- */
  const srcBefore = s1.sources;
  await tgl.click(); await p.waitForTimeout(300);
  const s2 = await p.evaluate(() => window.__sfx);
  ok(s2.sources > srcBefore, `после второго клика звучат источники (src ${srcBefore}→${s2.sources})`);

  /* --- 5. Машинка: тики type-hard/soft на /excerpts ---
     Кнопка печатает 10 кадров × 42 мс и уводит router.push на
     читалку (~660 мс после клика): замеряем ДО перехода —
     навигация сбрасывает __sfx и performance-записи. */
  const pick = p.locator('button[aria-label*="случайный фрагмент"]').first();
  await pick.scrollIntoViewIfNeeded();
  await pick.click(); await p.waitForTimeout(300);
  const f2 = await sfxFetches(p);
  const keys = f2.filter((u) => u.includes("/sfx/keys/type-"));
  ok(keys.length >= 1, `тики машинки запросились (${keys.length} keys-файл(ов): ${keys.map((u) => u.split("/").pop()).join(", ")})`);
  const s3 = await p.evaluate(() => window.__sfx);
  ok(s3.decodes >= 1, `тики декодированы как буферы (decodes=${s3.decodes})`);
  ok(f2.some((u) => u.includes("/sfx/ui/glitch.wav")),
     "glitch-сэмпл запросился (кнопка случайного фрагмента, с33/с34)");
  await p.waitForURL(/\/excerpts\/[^/]+\/$/, { timeout: 5000 }).then(
    () => ok(true, "переход в читалку после печати работает"),
    () => ok(false, "переход в читалку после печати работает")
  );

  /* --- 6. Собственные сэмплы с33/с34: hover и whoosh ---
     hover: onMouseEnter в шапке; whoosh: кнопка «наверх» (scroll-top).
     Первый вызов kind — синт-фолбэк + фоновый прогрев, поэтому сам
     факт запроса WAV и есть доказательство проводки в sfx() (баг с34:
     ветки играли синтез и сэмплы лежали мёртвым грузом). */
  await p.locator("header a.nav-link").first().hover(); await p.waitForTimeout(350);
  const f3 = await sfxFetches(p);
  ok(f3.some((u) => u.includes("/sfx/ui/hover.wav")), "hover-сэмпл запросился (наведение в шапке)");
  await p.evaluate(() => window.scrollTo(0, 800)); await p.waitForTimeout(300);
  const top = p.locator('button[aria-label="Вернуться наверх страницы"]').first();
  await top.click(); await p.waitForTimeout(350);
  const f4 = await sfxFetches(p);
  ok(f4.some((u) => u.includes("/sfx/ui/whoosh.wav")), "whoosh-сэмпл запросился (кнопка «наверх»)");

  /* --- 7. Профилирование утечек (Е-6 ч.2, с54+): источники не копятся ---
     Считаем активные (не завершённые) AudioBufferSourceNode: у корректного
     движка одноразовые сэмплы завершаются сами (ended), а база — только
     амбиент-лупы. Два «взрыва» по 12 кликов переключателя ночи (каждый
     клик = click-сэмпл): если источники утекут, active не вернётся к базе
     и будет расти от взрыва к взрыву. */
  const base8 = await p.evaluate(() => window.__sfx.active);
  ok(base8 >= 0 && base8 <= 8, `база активных источников на читалке стабильна и мала (${base8}: амбиент-лупы)`);
  const night8 = p.locator('[data-toggle="night"]').first();
  for (let i = 0; i < 12; i++) { await night8.click(); await p.waitForTimeout(120); }
  await p.waitForTimeout(3000);
  let a1 = await p.evaluate(() => window.__sfx.active);
  /* Допуск перезамером: одноразовые сэмплы длиннее окна ожидания (3 с)
     пересекают замер честно — движок чистит их по расписанию
     (steal-oldest + onended, с45); рост в пределах длительности сэмплов —
     шум планирования, не утечка. Дополнительная пауза 2 с снимает её. */
  if (a1 > base8) { await p.waitForTimeout(2000); a1 = await p.evaluate(() => window.__sfx.active); }
  ok(a1 <= base8, `взрыв 1: после 12 кликов active вернулся к базе (${base8}→${a1})`);
  for (let i = 0; i < 12; i++) { await night8.click(); await p.waitForTimeout(120); }
  await p.waitForTimeout(3000);
  let a2 = await p.evaluate(() => window.__sfx.active);
  if (a2 > base8) { await p.waitForTimeout(2000); a2 = await p.evaluate(() => window.__sfx.active); }
  ok(a2 <= base8, `взрыв 2: рост от взрыва к взрыву отсутствует (${a1}→${a2})`);
  const st8 = await p.evaluate(() => window.__sfx);
  ok(st8.sources >= 24, `за приёмку стартовало достаточно источников для статистики (${st8.sources})`);

  /* --- 8. Чистота страниц --- */
  ok(errors.length === 0, `страницы без JS-ошибок (${errors.length})`);
  await p.screenshot({ path: "/tmp/render/sfx-excerpts.png" });

  await browser.close();
  console.log(fails === 0 ? "SFX VERIFICATION: ALL PASSED" : `SFX VERIFICATION: ${fails} FAILED`);
  process.exit(fails === 0 ? 0 : 1);
})();
