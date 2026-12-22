/* Визуальная проверка чанков 1–3: /contact, штамп закрытых дел, панель «Ещё».
   Сервит out/ и снимает три скриншота в /tmp/render. Запуск:
   node scripts/shot-chunk.js */
const { chromium } = require("/home/z/.npm-global/lib/node_modules/playwright/index.js");
const { spawn } = require("child_process");
const http = require("http");

const PORT = 4193;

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
  const server = spawn("python3", ["-m", "http.server", String(PORT)], {
    cwd: "/home/z/my-project/out",
    stdio: "ignore",
  });
  try {
    await waitForServer(`http://127.0.0.1:${PORT}/sitemap.xml`);
    const browser = await chromium.launch();

    // 1) /contact — верх страницы (hero + первые частоты)
    let page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    await page.goto(`http://127.0.0.1:${PORT}/contact/`, { waitUntil: "networkidle" });
    await page.waitForTimeout(900);
    await page.screenshot({ path: "/tmp/render/contact-top.png" });
    await page.evaluate(() => window.scrollBy(0, 1400));
    await page.waitForTimeout(900);
    await page.screenshot({ path: "/tmp/render/contact-mid.png" });

    // 2) панель «Ещё» с подписями
    page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: "networkidle" });
    await page.waitForTimeout(700);
    await page.getByRole("button", { name: "Ещё разделы" }).click();
    await page.waitForTimeout(500);
    await page.screenshot({ path: "/tmp/render/nav-more.png" });

    // 3) /characters — сетка, фильтр «Закрытые файлы» → штамп ДОСТУП ЗАКРЫТ
    page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    await page.goto(`http://127.0.0.1:${PORT}/characters/`, { waitUntil: "networkidle" });
    await page.waitForTimeout(800);
    await page.getByRole("button", { name: /Закрытые файлы/ }).click();
    await page.waitForTimeout(700);
    await page.screenshot({ path: "/tmp/render/chars-closed.png" });

    await browser.close();
    console.log("SHOTS OK");
  } finally {
    server.kill();
  }
})().catch((e) => { console.error("FAIL", e.message); process.exit(1); });
