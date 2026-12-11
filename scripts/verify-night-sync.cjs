/* ============================================================
   verify-night-sync.cjs — приёмка ночного пресета (п.59 BACKLOG).

   Рождён как «временный» скрипт сессии 52 по просьбе автора оставлен
   в репо для изучения и повторных прогонов. Проверяет:
   1) boot-скрипт: localStorage daro:night-mode="night" → data-night
      на <html> до первого кадра (без вспышки дневного неона);
   2) переключатель: клик-цикл авто→ночь→день→авто на одной странице
      (data-night на <html>, data-mode кнопки, localStorage);
   3) синхронизация вкладок: клик в первой вкладке — вторая БЕЗ
      перезагрузки получает и data-night на <html>, и data-mode
      кнопки (storage-событие; баг с52: атрибут отставал от кнопки);
   4) звуковой пресет «Эфира»: событие daro:night-change доходит до
      слушателя ambient-audio (проверка через monkey-patch
      addEventListener до гидрации).

   Запуск: node scripts/verify-night-sync.cjs (после build:static).
   Сервит out/ на 127.0.0.1:4195, скриншоты — /tmp/render/night-*.png.
   Выход: код 0, если все проверки PASS.
   ============================================================ */
const { chromium } = require("/home/z/.npm-global/lib/node_modules/playwright/index.js");
const { spawn } = require("child_process");
const http = require("http");

const PORT = 4195;
const BASE = `http://127.0.0.1:${PORT}/History-of-Daro/`;

let fails = 0;
const ok = (c, m) => {
  console.log(`${c ? "PASS" : "FAIL"}: ${m}`);
  if (!c) fails++;
};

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
  // out/ сервится с basePath: отдаём родительский каталог, где
  // /tmp/night-sync-serve/History-of-Daro — симлинк на out/
  // (как в ручных проверках с51–с52; иначе /History-of-Daro/ = 404).
  const { mkdirSync, symlinkSync, existsSync } = require("fs");
  const serveRoot = "/tmp/night-sync-serve";
  mkdirSync(serveRoot, { recursive: true });
  if (!existsSync(`${serveRoot}/History-of-Daro`)) {
    symlinkSync("/home/z/my-project/out", `${serveRoot}/History-of-Daro`);
  }
  const server = spawn("python3", ["-m", "http.server", String(PORT)], {
    cwd: serveRoot,
    stdio: "ignore",
  });
  try {
    await waitForServer(`${BASE}sitemap.xml`);
    const browser = await chromium.launch();

    /* --- 1. boot: предустановленная ночь применяется до гидрации --- */
    {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      await ctx.addInitScript(() => {
        try { window.localStorage.setItem("daro:night-mode", "night"); } catch {}
      });
      const page = await ctx.newPage();
      await page.goto(`${BASE}?verify=boot`);
      ok(
        await page.evaluate(() => document.documentElement.getAttribute("data-night") === "1"),
        "boot: data-night=1 стоит до первой отрисовки (localStorage=night)",
      );
      await ctx.close();
    }

    /* --- 2+3. цикл на странице и синхронизация двух вкладок --- */
    {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      //Monkey-patch ДО навигации: слушателей daro:night-change фиксируем
      await ctx.addInitScript(() => {
        window.__nightListeners = 0;
        const orig = window.addEventListener.bind(window);
        window.addEventListener = function (type, ...rest) {
          if (type === "daro:night-change") window.__nightListeners++;
          return orig(type, ...rest);
        };
      });
      const p1 = await ctx.newPage();
      await p1.goto(`${BASE}?verify=a`);
      await p1.waitForFunction(() => !!document.querySelector('[data-toggle="night"]'));
      const p2 = await ctx.newPage();
      await p2.goto(`${BASE}?verify=b`);
      await p2.waitForFunction(() => !!document.querySelector('[data-toggle="night"]'));
      await p2.waitForTimeout(700); // гидрация эффектов (слушатель Эфира)

      // слушатель Эфира подключился на обеих страницах
      ok(await p1.evaluate(() => window.__nightListeners >= 1), "вкладка 1: ambient-audio слушает daro:night-change");
      ok(await p2.evaluate(() => window.__nightListeners >= 1), "вкладка 2: ambient-audio слушает daro:night-change");

      // 2. клик-цикл на вкладке 1: auto → night → day → auto
      // (после клика пауза: html-атрибут ставится синхронно, а data-mode
      // кнопки обновляется на следующем рендере React)
      const cycle = () =>
        p1.evaluate(() => {
          document.querySelector('[data-toggle="night"]').click();
          return new Promise((res) =>
            setTimeout(() => {
              const b = document.querySelector('[data-toggle="night"]');
              res({
                ls: window.localStorage.getItem("daro:night-mode"),
                html: document.documentElement.hasAttribute("data-night"),
                mode: b.dataset.mode,
              });
            }, 350),
          );
        });
      let s = await cycle();
      ok(s.ls === "night" && s.html && s.mode === "night", `цикл 1/3: авто→ночь (html=${s.html}, mode=${s.mode})`);
      s = await cycle();
      ok(s.ls === "day" && !s.html && s.mode === "day", `цикл 2/3: ночь→день (html=${s.html}, mode=${s.mode})`);
      s = await cycle();
      ok(s.ls === "auto" && !s.html && s.mode === "auto", `цикл 3/3: день→авто (html=${s.html}, mode=${s.mode})`);

      // 3. синхронизация: ночь из вкладки 1 → вкладка 2 без перезагрузки
      await cycle(); // снова ночь
      await p2.waitForTimeout(700); // storage-событие асинхронное
      const t2 = await p2.evaluate(() => ({
        html: document.documentElement.hasAttribute("data-night"),
        mode: document.querySelector('[data-toggle="night"]').dataset.mode,
        ls: window.localStorage.getItem("daro:night-mode"),
      }));
      ok(t2.html && t2.mode === "night" && t2.ls === "night",
        `синхронизация →ночь: вкладка 2 без перезагрузки html=${t2.html}, mode=${t2.mode}`);

      // обратное направление: день из вкладки 2 → вкладка 1
      await p2.evaluate(() => document.querySelector('[data-toggle="night"]').click());
      await p1.waitForTimeout(700);
      const t1 = await p1.evaluate(() => ({
        html: document.documentElement.hasAttribute("data-night"),
        mode: document.querySelector('[data-toggle="night"]').dataset.mode,
      }));
      ok(!t1.html && t1.mode === "day",
        `синхронизация →день (обратная): вкладка 1 html=${t1.html}, mode=${t1.mode}`);

      // скриншоты пары «день/ночь» для изучения
      await p1.evaluate(() => {
        window.localStorage.setItem("daro:night-mode", "auto");
        window.dispatchEvent(new CustomEvent("daro:night-change"));
      });
      await p2.evaluate(() => {
        window.localStorage.setItem("daro:night-mode", "night");
        window.dispatchEvent(new CustomEvent("daro:night-change"));
      });
      await p1.waitForTimeout(500);
      await p1.screenshot({ path: "/tmp/render/night-sync-day.png" });
      await p2.screenshot({ path: "/tmp/render/night-sync-night.png" });

      await ctx.close();
    }

    await browser.close();
  } finally {
    server.kill();
  }

  console.log(
    fails === 0
      ? "\nNIGHT-SYNC OK — все проверки пройдены"
      : `\nNIGHT-SYNC FAIL — провалено: ${fails}`,
  );
  process.exit(fails === 0 ? 0 : 1);
})();
