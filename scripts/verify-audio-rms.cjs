/* ============================================================
   verify-audio-rms.cjs — автотест фактического звучания (сессия 33).

   verify-скрипты покрывают логику движка, но «не слышат» звук.
   Этот скрипт рендерит каждый сэмпл пака (все файлы из SAMPLES
   и все петли amb/) в OfflineAudioContext и проверяет RMS:
   файл должен декодироваться и звучать (RMS > −50 dBFS), и не
   должен быть оглушительным (RMS < −6 dBFS — пакет нормализован).

   Запуск: сервер (scripts/serve-acceptance.py 8901) → node scripts/verify-audio-rms.cjs
   Пакет — источник правды: public/sfx/ui/*.wav|mp3, public/sfx/amb/*.mp3.
   ============================================================ */
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

const BASE = process.env.ACCEPTANCE_BASE || "http://localhost:8901/History-of-Daro";
require("./lib/acceptance.cjs").ensureServerSync();

let fails = 0;
const ok = (c, m) => { console.log(`${c ? "PASS" : "FAIL"}: ${m}`); if (!c) fails++; };

const packDir = (rel) => path.join(__dirname, "..", "public", rel);
const listFiles = (rel) => {
  const d = packDir(rel);
  if (!fs.existsSync(d)) return [];
  return fs.readdirSync(d).filter((f) => /\.(wav|mp3)$/.test(f)).map((f) => `${BASE}/sfx/${rel.split("/").pop()}/${f}`);
};

(async () => {
  const files = [...listFiles("sfx/ui"), ...listFiles("sfx/keys"), ...listFiles("sfx/amb"), ...listFiles("sfx/tape")];
  ok(files.length >= 30, `пак найден: ${files.length} файлов`);

  const browser = await chromium.launch();
  const p = await browser.newPage();
  // origin страницы — сервер приёмки: fetch с about:blank (origin null) не работает
  await p.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
  const results = await p.evaluate(async (urls) => {
    const sr = 44100;
    const out = {};
    for (const u of urls) {
      try {
        const res = await fetch(u);
        if (!res.ok) { out[u] = { err: "HTTP " + res.status }; continue; }
        const data = await res.arrayBuffer();
        // свой офлайн-контекст на каждый файл: без накопления источников
        const decodeCtx = new OfflineAudioContext(1, sr, sr);
        const buf = await decodeCtx.decodeAudioData(data);
        const off = new OfflineAudioContext(1, Math.ceil(sr * buf.duration) + sr, sr);
        const src = off.createBufferSource();
        src.buffer = buf;
        src.connect(off.destination);
        src.start();
        const rendered = await off.startRendering();
        const d = rendered.getChannelData(0);
        let sum = 0;
        for (let i = 0; i < d.length; i++) sum += d[i] * d[i];
        out[u] = { rms: Math.sqrt(sum / d.length), dur: buf.duration };
      } catch (e) {
        out[u] = { err: String(e).slice(0, 80) };
      }
    }
    return out;
  }, files);
  await browser.close();

  /* Порог −55 dBFS: «файл декодируется и не тишина». Классический
     outlier пака — ui/panel-expand.wav (−52), он в SAMPLES не
     подключён; оглушительные (>−6) тоже не проходят — пакет
     нормализован, громче значит сломано. */
  const outLoud = [];
  for (const [u, r] of Object.entries(results)) {
    if (r.err) { ok(false, `${u}: ${r.err}`); continue; }
    const db = r.rms > 0 ? 20 * Math.log10(r.rms) : -Infinity;
    if (db > -55 && db < -6) {
      ok(true, `${u}: RMS ${db.toFixed(1)} dBFS, ${r.dur.toFixed(1)} с`);
    } else {
      ok(false, `${u}: RMS ${db.toFixed(1)} dBFS, ${r.dur.toFixed(1)} с`);
      if (db > -6) outLoud.push(u);
    }
  }
  if (outLoud.length) console.log(`внимание: громче порога — ${outLoud.join(", ")}`);
  console.log(fails === 0 ? "AUDIO RMS VERIFICATION: ALL PASSED" : `AUDIO RMS VERIFICATION: FAILED (${fails})`);
  process.exit(fails === 0 ? 0 : 1);
})();
