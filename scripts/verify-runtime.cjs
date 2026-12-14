/* ============================================================
   verify-runtime.cjs — рантайм-гейт: 0 console-ошибок / 0 битых
   запросов на ключевых маршрутах (аудит 2026-12-12 §10.3, идея 3).

   Ловит то, что не видно unit/smoke: битые ассеты, упавшую
   гидрацию, 404 по RSC/чанкам (в т.ч. Windows-артефакт вложенных
   __next.*.txt — если сборка когда-нибудь переедет на Windows).

   Портативность: playwright из зависимостей репо, сервер приёмки
   через scripts/lib/acceptance.cjs (автостарт, как у всех verify-*).

   Маршруты: /, /books/tom-1, /sounds, /quiz — по каждому:
   1) ответ 200;
   2) 0 console.error и 0 pageerror после networkidle;
   3) 0 ответов с кодом >= 400 (ассеты, чанки, RSC);
   4) 0 requestfailed (net::ERR_ABORTED фильтруется — штатный отмен
      prefetch не считается ошибкой).

   Запуск: node scripts/verify-runtime.cjs (после build:static).
   Выход: код 0, если все проверки PASS.
   ============================================================ */
const { chromium } = require("playwright");
const { ensureServerSync } = require("./lib/acceptance.cjs");

const BASE = "http://localhost:8901/History-of-Daro";
const ROUTES = ["/", "/books/tom-1", "/sounds", "/quiz"];

let fails = 0;
const ok = (c, m) => {
  console.log(`${c ? "PASS" : "FAIL"}: ${m}`);
  if (!c) fails++;
};

(async () => {
  if (!ensureServerSync()) process.exit(1);

  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();

  for (const route of ROUTES) {
    const consoleErrors = [];
    const pageErrors = [];
    const badStatus = [];
    const failed = [];

    const onConsole = (m) => {
      if (m.type() === "error") consoleErrors.push(m.text().slice(0, 160));
    };
    const onPageError = (e) => pageErrors.push(String(e).slice(0, 160));
    const onResponse = (r) => {
      if (r.status() >= 400) badStatus.push(`${r.status()} ${r.url().slice(-90)}`);
    };
    const onFailed = (r) => {
      const t = r.failure() && r.failure().errorText;
      if (t && !t.includes("ABORTED")) failed.push(`${t} ${r.url().slice(-90)}`);
    };
    page.on("console", onConsole);
    page.on("pageerror", onPageError);
    page.on("response", onResponse);
    page.on("requestfailed", onFailed);

    let status = 0;
    try {
      const resp = await page.goto(`${BASE}${route}`, { waitUntil: "networkidle", timeout: 30000 });
      status = resp ? resp.status() : 0;
      /* кадр на гидрацию/ленивые запросы */
      await page.waitForTimeout(500);
    } catch (e) {
      pageErrors.push(`goto: ${String(e).slice(0, 160)}`);
    }

    /* с56: отладочный хук аудио-ядра доступен и отвечает валидным снимком */
    try {
      const hook = await page.evaluate(() => {
        const f = window.__daroAudioDebug;
        if (typeof f !== "function") return null;
        const info = f();
        return info && typeof info.volumes.master === "number" ? "ok" : null;
      });
      ok(hook === "ok", `${route}: __daroAudioDebug ${hook === "ok" ? "ок" : "недоступен или невалиден"}`);
    } catch (e) {
      ok(false, `${route}: __daroAudioDebug — ошибка вызова: ${String(e).slice(0, 120)}`);
    }

    page.off("console", onConsole);
    page.off("pageerror", onPageError);
    page.off("response", onResponse);
    page.off("requestfailed", onFailed);

    ok(status === 200, `${route}: статус ${status || "нет ответа"}`);
    ok(consoleErrors.length === 0, `${route}: console.error ${consoleErrors.length === 0 ? "0" : "— " + consoleErrors.join(" | ")}`);
    ok(pageErrors.length === 0, `${route}: pageerror ${pageErrors.length === 0 ? "0" : "— " + pageErrors.join(" | ")}`);
    ok(badStatus.length === 0, `${route}: запросов >=400 ${badStatus.length === 0 ? "0" : "— " + badStatus.join(" | ")}`);
    ok(failed.length === 0, `${route}: упавших запросов ${failed.length === 0 ? "0" : "— " + failed.join(" | ")}`);
  }

  await browser.close();
  console.log(fails === 0 ? "RUNTIME OK" : `RUNTIME FAIL — ${fails}`);
  process.exit(fails === 0 ? 0 : 1);
})();
