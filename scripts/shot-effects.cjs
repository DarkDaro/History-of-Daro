/* Приёмка «Шум и свет» (PROJECT-META §18): full/lite, дефолты, тумблер.
   Сервит out/, снимает 4 скриншота в /tmp/render и печатает проверки. */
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
    const results = [];

    // 1) Десктоп, без сохранённого выбора → дефолт full: дождь есть, boot прошёл
    let page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: "networkidle" });
    await page.waitForTimeout(4500); // boot-заставка ~2s + закрытие
    const fullState = await page.evaluate(() => ({
      mode: document.documentElement.dataset.effects,
      drops: document.querySelectorAll(".rain-drop").length,
      boot: !!document.querySelector(".boot-overlay"),
    }));
    results.push(["desktop default", fullState.mode === "full" && fullState.drops > 0 && !fullState.boot, JSON.stringify(fullState)]);
    await page.screenshot({ path: "/tmp/render/effects-full-desktop.png" });

    // 2) Тумблер в футере → lite: дождь исчез, выбор в localStorage
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(600);
    await page.getByRole("button", { name: /Шум и свет/ }).click();
    await page.waitForTimeout(900);
    const afterToggle = await page.evaluate(() => ({
      mode: document.documentElement.dataset.effects,
      drops: document.querySelectorAll(".rain-drop").length,
      canvas: !!document.querySelector("canvas"),
      saved: localStorage.getItem("daro:effects"),
    }));
    results.push(["desktop toggle→lite", afterToggle.mode === "lite" && afterToggle.drops === 0 && !afterToggle.canvas && afterToggle.saved === "lite", JSON.stringify(afterToggle)]);
    await page.screenshot({ path: "/tmp/render/effects-toggle-footer.png" });

    // 3) Десктоп, сохранённый lite → к тексту сразу, boot нет
    page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    await page.addInitScript(() => localStorage.setItem("daro:effects", "lite"));
    await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: "networkidle" });
    await page.waitForTimeout(1200);
    const liteState = await page.evaluate(() => ({
      mode: document.documentElement.dataset.effects,
      drops: document.querySelectorAll(".rain-drop").length,
      boot: !!document.querySelector(".boot-overlay"),
      marqueeAnim: getComputedStyle(document.querySelector(".marquee-track") || document.body).animationName,
    }));
    results.push(["desktop saved lite", liteState.mode === "lite" && liteState.drops === 0 && !liteState.boot, JSON.stringify(liteState)]);
    await page.screenshot({ path: "/tmp/render/effects-lite-desktop.png" });

    // 4) Мобильный (390×844), без выбора → дефолт lite: текст сразу, canvas нет
    page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: "networkidle" });
    await page.waitForTimeout(1200);
    const mobileState = await page.evaluate(() => ({
      mode: document.documentElement.dataset.effects,
      drops: document.querySelectorAll(".rain-drop").length,
      canvas: !!document.querySelector("canvas"),
      boot: !!document.querySelector(".boot-overlay"),
    }));
    results.push(["mobile default lite", mobileState.mode === "lite" && mobileState.drops === 0 && !mobileState.canvas && !mobileState.boot, JSON.stringify(mobileState)]);
    await page.screenshot({ path: "/tmp/render/effects-lite-mobile.png" });

    await browser.close();
    let ok = true;
    for (const [name, pass, info] of results) {
      console.log(`${pass ? "OK " : "FAIL"} ${name}: ${info}`);
      if (!pass) ok = false;
    }
    console.log(ok ? "EFFECTS ACCEPT OK" : "EFFECTS ACCEPT FAIL");
    process.exit(ok ? 0 : 1);
  } finally {
    server.kill();
  }
})().catch((e) => { console.error("FAIL", e.message); process.exit(1); });
