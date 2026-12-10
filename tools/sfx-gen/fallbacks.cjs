#!/usr/bin/env node
/* ============================================================
   tools/sfx-gen/fallbacks.cjs — генератор собственных SFX-сэмплов
   (сессия 33). hover/whoosh/glitch не было в паке Mixkit — раньше
   звучали только синтезом в рантайме; теперь рендерятся здесь
   один раз и живут в public/sfx/ui как обычные WAV.

   Всё синтезируется кодом (свой DSP: осцилляторы + state-variable
   фильтр) — лицензия наша, в CREDITS.md не нужен. Выход — WAV mono
   16-bit 44.1 кГц (правило пака: короткие удары — WAV без задержки
   декодера).

   Запуск: node tools/sfx-gen/fallbacks.cjs
   Правка звука: крутите параметры СЕКЦИЙ ниже и перезапускайте.
   ============================================================ */
const fs = require("fs");
const path = require("path");

const SR = 44100;
const OUT_DIR = path.join(__dirname, "..", "..", "public", "sfx", "ui");

/* ---------- мини-DSP ---------- */
function wavMono(samples, peak = 1) {
  let max = 0;
  for (const v of samples) max = Math.max(max, Math.abs(v));
  const k = max > 0 ? peak / max : 0;
  const n = samples.length;
  const buf = Buffer.alloc(44 + n * 2);
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write("WAVE", 8);
  buf.write("fmt ", 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 2, 28);
  buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
  buf.write("data", 36); buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) {
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, samples[i] * k)) * 32767), 44 + i * 2);
  }
  return buf;
}
/** State-variable фильтр: вход x, частота fc (Гц), Q (резонанс);
    обратная связь — 1/Q (дампинг), иначе Q>1 взрывает фильтр. */
function svf(x, fcStart, fcEnd, Q, mode = "band") {
  const out = new Float64Array(x.length);
  let low = 0, band = 0;
  const damp = 1 / Math.max(0.5, Q);
  for (let i = 0; i < x.length; i++) {
    const t = i / x.length;
    const fc = fcStart * Math.pow(fcEnd / fcStart, t); // лог-свип
    const f = 2 * Math.sin(Math.PI * Math.min(fc, SR / 2.2) / SR);
    const high = x[i] - low - damp * band;
    band += f * high;
    low += f * band;
    out[i] = mode === "band" ? band : low;
  }
  return out;
}
const env = (n, aSec, dSec, curve = 3) => {
  const a = Math.max(1, Math.round(aSec * SR)), d = Math.max(1, Math.round(dSec * SR));
  const e = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    if (i < a) e[i] = i / a;
    else e[i] = Math.pow(1 - (i - a) / d, curve);
  }
  return e;
};

/* ---------- hover: мягкий высокий блип 1250→1650 Гц, 70 мс ---------- */
function hover() {
  const n = Math.round(SR * 0.09);
  const s = new Float64Array(n);
  const e = env(n, 0.006, 0.084, 2.2);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const fc = 1250 + (1650 - 1250) * (t / 0.07);
    s[i] = Math.sin(2 * Math.PI * fc * t) * e[i] * 0.6;
  }
  return wavMono(s, 0.5); // тихий: ~ -6 dBFS
}

/* ---------- whoosh: шумовой свип 500→2600 Гц через band-SVF, 0.32 с ---------- */
function whoosh() {
  const n = Math.round(SR * 0.4);
  const raw = new Float64Array(n);
  for (let i = 0; i < n; i++) raw[i] = Math.random() * 2 - 1;
  const banded = svf(raw, 500, 2600, 1.4, "band");
  const e = env(n, 0.05, 0.35, 1.6);
  const s = new Float64Array(n);
  for (let i = 0; i < n; i++) s[i] = banded[i] * e[i] * 2.2;
  return wavMono(s, 0.45);
}

/* ---------- glitch: рваный битовый шорох — 3 burst'а с резонансным
   SVF (высокие Q, спад частот) + квадратный суб 140→60 Гц ---------- */
function glitch() {
  const bursts = [0, 0.028, 0.056].map((d, i) => {
    const len = Math.round(SR * (0.03 + Math.random() * 0.03));
    const raw = new Float64Array(len);
    for (let j = 0; j < len; j++) raw[j] = Math.random() * 2 - 1;
    const f0 = 800 + Math.random() * 2600, f1 = 400 + Math.random() * 900;
    const banded = svf(raw, f1, f0, 6 + Math.random() * 6, "band"); // вверх: свип задом наперёд
    const e = env(len, 0.002, len / SR, 2.5);
    const seg = new Float64Array(Math.round(SR * 0.14));
    for (let j = 0; j < len; j++) seg[j] = banded[j] * e[j] * 1.8;
    return { seg, at: Math.round(d * SR), g: 1 - i * 0.15 };
  });
  const subLen = Math.round(SR * 0.08);
  const sub = new Float64Array(subLen);
  const subE = env(subLen, 0.004, subLen / SR, 2);
  for (let j = 0; j < subLen; j++) {
    const t = j / SR;
    const fc = 140 + (60 - 140) * (t / 0.08);
    sub[j] = Math.sin(2 * Math.PI * fc * t) * subE[j] * 0.9;
  }
  const total = Math.round(SR * 0.16);
  const s = new Float64Array(total);
  for (const b of bursts) for (let j = 0; j < b.seg.length && b.at + j < total; j++) s[b.at + j] += b.seg[j] * b.g;
  for (let j = 0; j < subLen; j++) s[j] += sub[j];
  // bitcrush 6 бит — «рваность»
  for (let j = 0; j < total; j++) s[j] = Math.round(s[j] * 32) / 32;
  return wavMono(s, 0.5);
}

/* ---------- генерация ---------- */
const jobs = { "hover.wav": hover, "whoosh.wav": whoosh, "glitch.wav": glitch };
fs.mkdirSync(OUT_DIR, { recursive: true });
for (const [name, gen] of Object.entries(jobs)) {
  const p = path.join(OUT_DIR, name);
  fs.writeFileSync(p, gen());
  console.log("OK", p, fs.statSync(p).size, "bytes");
}
