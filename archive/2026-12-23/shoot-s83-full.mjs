import { chromium } from "playwright";
import { createServer } from "http";
import { readFileSync, existsSync, statSync } from "fs";
import { join, extname } from "path";

const ROOT = "/home/z/my-project/out";
const MIME = { ".html":"text/html", ".js":"text/javascript", ".css":"text/css", ".webp":"image/webp", ".png":"image/png", ".svg":"image/svg+xml", ".woff2":"font/woff2", ".mp3":"audio/mpeg", ".webmanifest":"application/manifest+json", ".json":"application/json" };
const BASE = "/History-of-Daro";
const server = createServer((req, res) => {
  let url = req.url.split("?")[0];
  if (url.startsWith(BASE)) url = url.slice(BASE.length) || "/";
  let p = join(ROOT, url);
  if (!existsSync(p) || !statSync(p).isFile()) p = join(ROOT, url.replace(/\/$/, "") + ".html");
  if (!existsSync(p) || !statSync(p).isFile()) p = join(ROOT, url + "/index.html");
  if (!existsSync(p) || !statSync(p).isFile()) { res.writeHead(404); res.end("nf"); return; }
  res.writeHead(200, { "content-type": MIME[extname(p)] || "application/octet-stream" });
  res.end(readFileSync(p));
});
await new Promise(r => server.listen(4174, r));
const browser = await chromium.launch({ executablePath: "/home/z/.cache/ms-playwright/chromium-1200/chrome-linux64/chrome" });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
for (const [url, name] of [["http://localhost:4174/History-of-Daro/characters", "chars-full"], ["http://localhost:4174/History-of-Daro/gallery", "gallery-full"]]) {
  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForTimeout(1500);
  // прокрутка до низа — ленивые Reveal-анимации отрабатывают
  await page.evaluate(async () => {
    await new Promise((res) => {
      let y = 0;
      const step = () => {
        y += 800; window.scrollTo(0, y);
        if (y < document.body.scrollHeight) setTimeout(step, 60); else res();
      };
      step();
    });
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(800);
  await page.screenshot({ path: `/tmp/render/${name}.png`, fullPage: true });
}
await browser.close();
server.close();
console.log("full shots done");
