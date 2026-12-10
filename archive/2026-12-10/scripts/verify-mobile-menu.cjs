// Проверка поведения мобильного меню: бэкдроп, Esc, скролл-лок, активная подсветка.
const { chromium } = require("playwright");
const BASE = "http://localhost:8901/History-of-Daro";
require("./lib/acceptance.cjs").ensureServerSync();

let fails = 0;
const ok = (c, m) => { console.log(`${c ? "PASS" : "FAIL"}: ${m}`); if (!c) fails++; };

(async () => {
  const b = await chromium.launch();
  const m = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  m.on("pageerror", (e) => errors.push(String(e)));

  await m.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await m.locator('button[aria-label="Открыть меню"]').click();
  await m.waitForTimeout(300);
  ok(await m.evaluate(() => document.body.style.overflow === "hidden"), "меню открыто: скролл body заблокирован");
  ok(await m.evaluate(() => !!document.querySelector('div[aria-hidden][class*="bg-black/70"]')), "бэкдроп присутствует");

  // клик по бэкдропу закрывает меню
  await m.evaluate(() => document.querySelector('div[aria-hidden][class*="bg-black/70"]').click());
  await m.waitForTimeout(300);
  ok(await m.evaluate(() => document.getElementById("mobile-menu") === null), "клик по бэкдропу закрыл меню");
  ok(await m.evaluate(() => document.body.style.overflow !== "hidden"), "скролл body разблокирован после закрытия");

  // Esc закрывает
  await m.locator('button[aria-label="Открыть меню"]').click();
  await m.waitForTimeout(300);
  await m.keyboard.press("Escape");
  await m.waitForTimeout(300);
  ok(await m.evaluate(() => document.getElementById("mobile-menu") === null), "Esc закрыл меню");

  // тап-цели ссылок ≥ 44px
  await m.locator('button[aria-label="Открыть меню"]').click();
  await m.waitForTimeout(300);
  const small = await m.evaluate(() =>
    [...document.querySelectorAll('#mobile-menu a')].filter(a => a.getBoundingClientRect().height < 43.5).map(a => a.textContent.trim())
  );
  ok(small.length === 0, `все тап-цели меню ≥ 44px (мелкие: ${JSON.stringify(small)})`);

  // активный раздел подсвечен
  await m.goto(`${BASE}/books/`, { waitUntil: "networkidle" });
  await m.locator('button[aria-label="Открыть меню"]').click();
  await m.waitForTimeout(300);
  const activeCount = await m.evaluate(() =>
    [...document.querySelectorAll('#mobile-menu a[data-active="true"]')].map(a => a.getAttribute("href"))
  );
  ok(activeCount.some(h => h.includes("/books")), `активный раздел подсвечен: ${JSON.stringify(activeCount)}`);
  await m.screenshot({ path: "/tmp/shots/menu-active.png" });

  // меню целиком на одном экране 390×844 (с учётом прокрутки внутренней)
  const fits = await m.evaluate(() => {
    const menu = document.getElementById("mobile-menu");
    return menu.scrollHeight <= window.innerHeight - 64 + 4;
  });
  ok(fits, "меню помещается в один экран 390×844 без внутренней прокрутки");

  ok(errors.length === 0, `консоль без ошибок (${errors.length})`);
  await b.close();
  process.exit(fails === 0 ? 0 : 1);
})();
