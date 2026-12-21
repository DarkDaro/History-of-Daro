/* Визуальная приёмка спойлер-режима (п.42): три страницы канона
   в двух состояниях — «всё» (дефолт) и «не начал» (скрытие). */
const { chromium } = require("playwright");

const OUT = "/home/z/my-project/tool-results";
const BASE = "http://localhost:8124/History-of-Daro";

const CASES = [
  { key: "all", value: "all" },
  { key: "none", value: "none" },
];

const PAGES = [
  { name: "timeline", url: "/timeline/" },
  { name: "characters", url: "/characters/" },
  { name: "glossary", url: "/glossary/" },
];

(async () => {
  const browser = await chromium.launch();
  for (const c of CASES) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    await ctx.addInitScript((v) => {
      window.localStorage.setItem("daro:read-up-to", v);
    }, c.value);
    const page = await ctx.newPage();
    for (const p of PAGES) {
      try {
        await page.goto(BASE + p.url, { waitUntil: "networkidle", timeout: 45000 });
        await page.waitForTimeout(1200);
        const el = await page.$("main");
        if (el) {
          await el.screenshot({ path: `${OUT}/shot-spoiler-${p.name}-${c.key}.png` });
          console.log(`OK ${p.name} [${c.key}]`);
        } else {
          await page.screenshot({ path: `${OUT}/shot-spoiler-${p.name}-${c.key}.png` });
          console.log(`OK ${p.name} [${c.key}] (viewport)`);
        }
      } catch (e) {
        console.log(`FAIL ${p.name} [${c.key}]: ${e.message.split("\n")[0]}`);
      }
    }
    // смена режима на лету: timeline none → all (переключатель в DOM)
    if (c.key === "none") {
      try {
        await page.goto(BASE + "/timeline/", { waitUntil: "networkidle", timeout: 45000 });
        await page.waitForTimeout(800);
        const buttons = await page.$$("button");
        for (const b of buttons) {
          const t = await b.textContent();
          if (t && t.trim() === "всё") {
            await b.click();
            break;
          }
        }
        await page.waitForTimeout(1200);
        const el = await page.$("main");
        await el.screenshot({ path: `${OUT}/shot-spoiler-timeline-switched.png` });
        console.log("OK timeline [switched none→all]");
      } catch (e) {
        console.log(`FAIL timeline [switched]: ${e.message.split("\n")[0]}`);
      }
    }
    await ctx.close();
  }
  await browser.close();
})();
