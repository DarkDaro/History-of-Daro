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
await new Promise(r => server.listen(4175, r));
const browser = await chromium.launch({ executablePath: "/home/z/.cache/ms-playwright/chromium-1200/chrome-linux64/chrome" });
const page = await browser.newPage({ viewport: { width: 1440, height: 1400 } });
const shots = [
  ["/characters", 1150, "s-ch-codex"],
  ["/characters", 2600, "s-ch-grid1"],
  ["/characters", 12400, "s-ch-grid2"],
  ["/gallery", 1050, "s-g-scenes"],
  ["/gallery", 9800, "s-g-portraits"],
  ["/gallery", 12200, "s-g-covers"],
];
for (const [path, y, name] of shots) {
  await page.goto("http://localhost:4175" + BASE + path, { waitUntil: "networkidle" });
  await page.evaluate((yy) => window.scrollTo({ top: yy, behavior: "instant" }), y);
  await page.waitForTimeout(1600);
  await page.screenshot({ path: `/tmp/render/${name}.png` });
}
await browser.close();
server.close();
console.log("step shots done");
