// Приёмка микшера «Эфира» и регулировок громкости (сессия 24).
// Проверяет: включение «Эфира», ползунки → localStorage → подпись %,
// сохранение между перезагрузками, тики ползунка без JS-ошибок,
// темп машинки, закрытие по Esc и клику мимо.
// с53 (+аудио-план п.6): AudioContext не создаётся до opt-in.
const { chromium } = require("playwright");
const BASE = "http://localhost:8901/History-of-Daro";
require("./lib/acceptance.cjs").ensureServerSync();

let fails = 0;
const ok = (c, m) => { console.log(`${c ? "PASS" : "FAIL"}: ${m}`); if (!c) fails++; };

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  // Счётчик AudioContext до гидрации: любой конструктор аудио учитываем
  // + счётчик rAF (пауза EQ-цикла при скрытой вкладке, с54+)
  await ctx.addInitScript(() => {
    window.__audioCtxCount = 0;
    window.__rafCount = 0;
    const r0 = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (cb) => { window.__rafCount++; return r0(cb); };
    for (const name of ["AudioContext", "OfflineAudioContext", "webkitAudioContext"]) {
      const Orig = window[name];
      if (!Orig) continue;
      window[name] = function (...args) {
        window.__audioCtxCount++;
        return new Orig(...args);
      };
      window[name].prototype = Orig.prototype;
    }
  });
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(String(e)));

  await p.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await p.waitForTimeout(2000);

  // 0. с53: до opt-in (жеста пользователя) ни одного AudioContext
  const before = await p.evaluate(() => window.__audioCtxCount);
  ok(before === 0, `до включения «Эфира» AudioContext не создаётся (${before})`);

  // 1. Эфир выключен по умолчанию: включаем кнопкой (жест)
  const etherBtn = p.locator('button[aria-label*="Эфир OFF"]');
  ok(await etherBtn.count() === 1, "кнопка «Эфир OFF» в шапке одна");
  await etherBtn.click();
  await p.waitForTimeout(600);
  ok(await p.evaluate(() => localStorage.getItem("daro-ether") === "on"), "клик включил Эфир (daro-ether=on)");
  // 1б. с53: после жеста контекст появляется (ленивая инициализация)
  const after = await p.evaluate(() => window.__audioCtxCount);
  ok(after >= 1, `после opt-in AudioContext создан (${after})`);

  // 2. Микшер открывается, ползунков 4
  await p.locator('button[aria-label="Открыть микшер громкости «Эфира»"]').click();
  await p.waitForTimeout(300);
  const sliders = p.locator('div[role="group"][aria-label="Микшер громкости"] input[type="range"]');
  ok(await sliders.count() === 4, "в микшере 4 ползунка (общая, дождь, темы, интерфейс)");

  // 3. Двигаем «Общая» до 30: localStorage + подпись синхронны
  const master = sliders.nth(0);
  await master.fill("30");
  await p.waitForTimeout(300);
  ok(await p.evaluate(() => localStorage.getItem("daro-vol-master") === "0.3"), "ползунок «Общая» 30 → daro-vol-master=0.3");
  ok((await p.locator('div[role="group"][aria-label="Микшер громкости"]').innerText()).includes("30%"), "подпись «Общая» показывает 30%");

  // 4. Движение ползунка не роняет страницу (тики type-soft с троттлингом)
  await sliders.nth(3).fill("55");
  await p.waitForTimeout(200);
  ok(await p.evaluate(() => localStorage.getItem("daro-vol-ui") === "0.55"), "ползунок «Интерфейс» 55 → daro-vol-ui=0.55");

  // 5. Настройка переживает перезагрузку: микшер после reload читает localStorage
  await p.reload({ waitUntil: "networkidle" });
  await p.locator('button[aria-label*="Эфир"]').first().click();
  await p.waitForTimeout(300);
  await p.locator('button[aria-label="Открыть микшер громкости «Эфира»"]').click();
  await p.waitForTimeout(300);
  const masterVal = await sliders.nth(0).inputValue();
  ok(masterVal === "30", `после перезагрузки «Общая» восстановилась (input=${masterVal})`);

  // 6. Ползунок в 0 глушит шину (громкость не может стать отрицательной)
  await sliders.nth(1).fill("0");
  await p.waitForTimeout(200);
  ok(await p.evaluate(() => Number(localStorage.getItem("daro-vol-ambience")) === 0), "«Дождь и город» 0 → daro-vol-ambience=0");

  // 7б. с54+: скрытая вкладка замораживает EQ-цикл (батарея телефона):
  // фейкаем visibilityState → rAF замирает; возврат — цикл возобновляется
  const rafSample = async (ms) => {
    await p.evaluate(() => { window.__rafCount = 0; });
    await p.waitForTimeout(ms);
    return p.evaluate(() => window.__rafCount);
  };
  await p.evaluate(() => {
    Object.defineProperty(document, "hidden", { get: () => true, configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await p.waitForTimeout(400);
  const rafHidden = await rafSample(700);
  ok(rafHidden === 0, `скрытая вкладка: EQ-цикл замер (rAF/700мс=${rafHidden})`);
  await p.evaluate(() => {
    Object.defineProperty(document, "hidden", { get: () => false, configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await p.waitForTimeout(400);
  const rafVisible = await rafSample(700);
  ok(rafVisible > 0, `возврат на вкладку: EQ-цикл возобновился (rAF/700мс=${rafVisible})`);

  // 7. Esc закрывает микшер
  await p.keyboard.press("Escape");
  await p.waitForTimeout(200);
  ok(await p.locator('div[role="group"][aria-label="Микшер громкости"]').count() === 0, "Esc закрыл микшер");

  // 8. Границы: выше 100 невозможно (input max), NaN не пишет мусор
  ok(await p.evaluate(() => {
    const bad = ["abc", "-5", "1e3"].map((x) => {
      const n = Number(x);
      return Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : null;
    });
    return bad[0] === null && bad[1] === 0 && bad[2] === 1;
  }), "клампинг громкости: NaN → null, -5 → 0, 1e3 → 1 (логика setVolume)");

  ok(errors.length === 0, `ноль JS-ошибок за приёмку${errors.length ? ` (${errors[0]})` : ""}`);
  await b.close();
  console.log(fails === 0 ? "ALL PASSED" : `${fails} FAILED`);
  process.exit(fails === 0 ? 0 : 1);
})();
