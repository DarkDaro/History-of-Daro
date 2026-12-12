/* ============================================================
   verify-night-sync.cjs — приёмка ночного пресета (п.59 BACKLOG).

   Порождён сессией 52, сделан портируемым по аудиту 2026-12-12
   (P1: хардкод /home/z/... и python3; ложный красный ночью).

   Портативность:
   • playwright — из зависимостей репо (как в verify-mixer и CI);
   • out/ — относительно корня репо; serve-корень и скриншоты —
     через os.tmpdir() и env NIGHT_SYNC_SHOTS;
   • сервер — python3, при сбое повтор на python (Windows-заглушка);
   • симлинк при запрёте заменяется копией out/.

   Независимость от времени суток: страница пинает часы на 12:00
   (page.clock.setFixedTime — фейкается только Date), поэтому auto
   всегда означает «день». Если clock в браузере нет — ожидание для
   auto вычисляется из реального часа по тем же границам, что и
   resolveNightActive (21:00–07:00).

   Проверки:
   1) boot-скрипт: localStorage daro:night-mode="night" → data-night
      на <html> до первого кадра (без вспышки дневного неона) и
      CSS-блок ночи реально перекрашивает неон (computed style
      --neon-cyan: #00f0ff → #35c4d4; слепое пятно F аудита);
   2) переключатель: клик-цикл авто→ночь→день→авто на одной странице
      (data-night на <html>, data-mode кнопки, localStorage);
   3) синхронизация вкладок: клик в первой вкладке — вторая БЕЗ
      перезагрузки получает и data-night на <html>, и data-mode
      кнопки (storage-событие; баг с52: атрибут отставал от кнопки);
   4) звуковой пресет «Эфира»: событие daro:night-change доходит до
      слушателя ambient-audio (проверка через monkey-patch
      addEventListener до гидрации).

   Запуск: node scripts/verify-night-sync.cjs (после build:static).
   Сервит out/ на 127.0.0.1:4195, скриншоты — $NIGHT_SYNC_SHOTS/night-*.png.
   Выход: код 0, если все проверки PASS.
   ============================================================ */
const { chromium } = require("playwright");
const { spawn } = require("child_process");
const http = require("http");
const os = require("os");
const path = require("path");
const fs = require("fs");

const PORT = 4195;
const BASE = `http://127.0.0.1:${PORT}/History-of-Daro/`;
const OUT_DIR = path.join(__dirname, "..", "out");
const SHOTS_DIR = process.env.NIGHT_SYNC_SHOTS || path.join(os.tmpdir(), "render");

// Границы авто-ночи — синхронно с resolveNightActive (night-mode.ts).
const isNightHour = (h) => h >= 21 || h < 7;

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

function startServer(bin) {
  // out/ сервится с basePath: отдаём родительский каталог, где
  // <serveRoot>/History-of-Daro — симлинк на out/ (иначе /History-of-Daro/ = 404).
  const serveRoot = path.join(os.tmpdir(), "night-sync-serve");
  fs.mkdirSync(serveRoot, { recursive: true });
  const link = path.join(serveRoot, "History-of-Daro");
  if (!fs.existsSync(link)) {
    try {
      fs.symlinkSync(OUT_DIR, link);
    } catch {
      fs.cpSync(OUT_DIR, link, { recursive: true }); // Windows без прав на симлинки
    }
  }
  return spawn(bin, ["-m", "http.server", String(PORT)], { cwd: serveRoot, stdio: "ignore" });
}

/** Пин часов страницы на 12:00 (auto = день всегда). */
async function pinDay(page) {
  try {
    if (page.clock && typeof page.clock.setFixedTime === "function") {
      await page.clock.setFixedTime(new Date(2026, 5, 15, 12, 0, 0));
      return true;
    }
  } catch {
    /* старый playwright — ожидания считаем от реального часа */
  }
  return false;
}

(async () => {
  let server = startServer(process.platform === "win32" ? "python" : "python3");
  try {
    try {
      await waitForServer(`${BASE}sitemap.xml`, 40);
    } catch {
      server.kill();
      server = startServer("python"); // WindowsStore-заглушка python3
      await waitForServer(`${BASE}sitemap.xml`, 40);
    }
    fs.mkdirSync(SHOTS_DIR, { recursive: true });
    const browser = await chromium.launch();

    // Ожидание для auto: пин часов даёт «день»; без пина — реальный час.
    let pinnedAnywhere = false;
    let autoNightFallback = isNightHour(new Date().getHours());
    const autoExpectsNight = () => (pinnedAnywhere ? false : autoNightFallback);

    /* --- 1. boot: предустановленная ночь применяется до гидрации --- */
    {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      await ctx.addInitScript(() => {
        try { window.localStorage.setItem("daro:night-mode", "night"); } catch {}
      });
      const page = await ctx.newPage();
      await pinDay(page);
      await page.goto(`${BASE}?verify=boot`);
      ok(
        await page.evaluate(() => document.documentElement.getAttribute("data-night") === "1"),
        "boot: data-night=1 стоит до первой отрисовки (localStorage=night)",
      );
      // Слепое пятно F аудита: CSS-блок ночи реально применён (computed style).
      const cyan = await page.evaluate(
        () => getComputedStyle(document.documentElement).getPropertyValue("--neon-cyan").trim(),
      );
      ok(cyan.toLowerCase() === "#35c4d4", `boot: CSS ночи перекрасил --neon-cyan (${cyan} вместо #00f0ff)`);
      // с54+ доработка ночи: аврора-пятна приглушаются (город после полуночи)
      const aurora = await page.evaluate(() => {
        const el = document.querySelector(".aurora-blob");
        if (!el) return null;
        return getComputedStyle(el).opacity;
      });
      ok(aurora !== null && Number(aurora) <= 0.45, `ночь: аврора приглушена (opacity=${aurora}, дневная 0.5–0.6)`);
      // с54+: плавный переход день↔ночь (transition на свечениях)
      const trans = await page.evaluate(() => {
        const el = document.querySelector(".aurora-blob");
        return el ? getComputedStyle(el).transitionProperty : "";
      });
      ok(trans.includes("opacity"), `ночь: плавный переход включён (transition: ${trans.slice(0, 60)}…)`);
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
      pinnedAnywhere = await pinDay(p1);
      await p1.goto(`${BASE}?verify=a`);
      await p1.waitForFunction(() => !!document.querySelector('[data-toggle="night"]'));
      const p2 = await ctx.newPage();
      await pinDay(p2);
      await p2.goto(`${BASE}?verify=b`);
      await p2.waitForFunction(() => !!document.querySelector('[data-toggle="night"]'));
      await p2.waitForTimeout(700); // гидрация эффектов (слушатель Эфира)

      // старт в auto: атрибут соответствует ожиданию времени (пин → день)
      const startHtml = await p1.evaluate(() => document.documentElement.hasAttribute("data-night"));
      ok(startHtml === autoExpectsNight(), `старт auto: html=${startHtml} соответствует времени (день=${!autoExpectsNight()})`);

      // с54+: кнопки звука в шапке различимы — «Эфир» иконка Radio,
      // мьют остался VolumeX (были почти идентичны на мобильном)
      const icons = await p1.evaluate(() => {
        const ether = document.querySelector('button[aria-label*="Эфир"] svg');
        const mute = document.querySelector('button[aria-label*="Мьют"] svg');
        const cls = (el) => el ? [...el.classList].find((c) => c.startsWith("lucide-")) || "" : "none";
        return { ether: cls(ether), mute: cls(mute) };
      });
      ok(icons.ether === "lucide-radio" && icons.mute.startsWith("lucide-volume"),
        `кнопки звука различимы: Эфир=${icons.ether}, мьют=${icons.mute}`);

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
      ok(s.ls === "auto" && s.html === autoExpectsNight() && s.mode === "auto",
        `цикл 3/3: день→авто (html=${s.html}, ожидалось ${autoExpectsNight()} — по времени суток)`);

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

      // скриншоты пары «день/ночь» для изучения; имена — по факту
      await p1.evaluate(() => {
        window.localStorage.setItem("daro:night-mode", "auto");
        window.dispatchEvent(new CustomEvent("daro:night-change"));
      });
      await p2.evaluate(() => {
        window.localStorage.setItem("daro:night-mode", "night");
        window.dispatchEvent(new CustomEvent("daro:night-change"));
      });
      await p1.waitForTimeout(500);
      const p1Night = await p1.evaluate(() => document.documentElement.hasAttribute("data-night"));
      await p1.screenshot({ path: path.join(SHOTS_DIR, `night-sync-${p1Night ? "night" : "day"}.png`) });
      await p2.screenshot({ path: path.join(SHOTS_DIR, "night-sync-night.png") });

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
