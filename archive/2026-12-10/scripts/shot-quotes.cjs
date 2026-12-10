/* Визуальная проверка /quotes: верх (перехваты) и середина (личные дела).
   Сервит out/ и снимает два скриншота в /tmp/render. Запуск:
   node scripts/shot-quotes.cjs */
const { chromium } = require("/home/z/.npm-global/lib/node_modules/playwright/index.js");
const { spawn } = require("child_process");
const http = require("http");

const PORT = 4194;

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
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    await page.goto(`http://127.0.0.1:${PORT}/quotes/`, { waitUntil: "networkidle" });
    await page.waitForTimeout(900);
    await page.screenshot({ path: "/tmp/render/quotes-top.png" });
    await page.evaluate(() => window.scrollBy(0, 1600));
    await page.waitForTimeout(900);
    await page.screenshot({ path: "/tmp/render/quotes-mid.png" });
    await browser.close();
    console.log("SHOTS OK");
  } finally {
    server.kill();
  }
})().catch((e) => { console.error("FAIL", e.message); process.exit(1); });
