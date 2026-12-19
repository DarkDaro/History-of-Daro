// Одноразовый визуальный контроль: скриншот блока Конрада на /characters (сборка out/)
// Сервер отдаёт out/ с basePath /History-of-Daro — как на GitHub Pages.
import { chromium } from "playwright-core";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { join, extname } from "node:path";

const ROOT = join(process.cwd(), "out");
const MIME = {
  ".html": "text/html", ".webp": "image/webp", ".css": "text/css",
  ".js": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png",
  ".xml": "text/xml", ".webmanifest": "application/manifest+json",
};
const server = createServer(async (req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]).replace(/^\/History-of-Daro/, "");
  if (p.endsWith("/")) p += "index.html";
  try {
    const buf = await readFile(join(ROOT, p));
    res.setHeader("Content-Type", MIME[extname(p)] || "application/octet-stream");
    res.end(buf);
  } catch {
    res.statusCode = 404; res.end("no");
  }
});
await new Promise((r) => server.listen(4444, r));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.goto("http://127.0.0.1:4444/History-of-Daro/characters/index.html", { waitUntil: "load" });

const img = page.locator('img[src*="konrad"]').first();
await img.scrollIntoViewIfNeeded();
const loaded = await img.evaluate(
  (el) =>
    new Promise((res) => {
      if (el.complete && el.naturalWidth > 0) return res(true);
      el.onload = () => res(true);
      setTimeout(() => res(el.complete && el.naturalWidth > 0), 4000);
    })
);
console.log("portrait src:", await img.getAttribute("src"), "| loaded:", loaded);
await page.waitForTimeout(500);
await page.screenshot({ path: "/tmp/render/konrad-card.png" });
await browser.close();
server.close();
