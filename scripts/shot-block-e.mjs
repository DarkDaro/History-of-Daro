// Одноразовый визуальный контроль с72: /club и /schedule
import { chromium } from "playwright-core";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { join, extname } from "node:path";

const ROOT = join(process.cwd(), "out");
const MIME = { ".html": "text/html", ".webp": "image/webp", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png" };
const server = createServer(async (req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]).replace(/^\/History-of-Daro/, "");
  if (p.endsWith("/")) p += "index.html";
  try { const buf = await readFile(join(ROOT, p)); res.setHeader("Content-Type", MIME[extname(p)] || "application/octet-stream"); res.end(buf); }
  catch { res.statusCode = 404; res.end("no"); }
});
await new Promise((r) => server.listen(4446, r));
const browser = await chromium.launch({ executablePath: "/home/z/.cache/ms-playwright/chromium_headless_shell-1200/chrome-headless-shell-linux64/chrome-headless-shell" });
for (const route of ["club", "schedule"]) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(`http://127.0.0.1:4446/History-of-Daro/${route}/index.html`, { waitUntil: "load" });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `/tmp/render/${route}-top.png` });
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(800);
  await page.screenshot({ path: `/tmp/render/${route}-bottom.png` });
  const errors = await page.evaluate(() => document.body.innerText.includes("undefined") || document.body.innerText.includes("NaN"));
  console.log(route, "| text sanity:", errors ? "FAIL" : "ok");
  await page.close();
}
await browser.close(); server.close();
