/* ============================================================
   verify-catalog-pack.cjs — приёмка «каталог = пак» (с34→с37).
   С34 поймали, что новые сэмплы не попали на витрину /sounds.
   Тест сверяет: каждый аудиофайл public/sfx/** должен быть
   записан в src/lib/sfx-catalog.ts (и наоборот) — новый файл
   пака без записи в каталог вали валидацию.
   Запуск: node scripts/verify-catalog-pack.cjs (без браузера).
   ============================================================ */
const fs = require("fs");
const path = require("path");

let fails = 0;
const ok = (c, m) => { console.log(`${c ? "PASS" : "FAIL"}: ${m}`); if (!c) fails++; };

const sfxDir = path.join(__dirname, "..", "public", "sfx");
const pack = [];
for (const sub of ["ui", "keys", "amb", "tape"]) {
  const d = path.join(sfxDir, sub);
  if (!fs.existsSync(d)) continue;
  for (const f of fs.readdirSync(d)) {
    if (/\.(wav|mp3)$/.test(f)) pack.push(`/sfx/${sub}/${f}`);
  }
}

const catSrc = fs.readFileSync(path.join(__dirname, "..", "src", "lib", "sfx-catalog.ts"), "utf-8");
const catalog = [...catSrc.matchAll(/["']\/sfx\/[\w-]+\/[\w.-]+["']/g)]
  .map((m) => m[0].slice(1, -1));

const packSet = new Set(pack);
const catSet = new Set(catalog);
const missing = pack.filter((u) => !catSet.has(u));
const extra = catalog.filter((u) => !packSet.has(u));

ok(pack.length >= 40, `файлов пака: ${pack.length}`);
ok(catalog.length >= 40, `записей каталога: ${catalog.length}`);
ok(missing.length === 0, missing.length ? `нет на витрине: ${missing.join(", ")}` : "все файлы пака в каталоге");
ok(extra.length === 0, extra.length ? `в каталоге лишние (файла нет): ${extra.join(", ")}` : "лишних записей в каталоге нет");

// CREDITS.md должен существовать и покрывать ui-сэмплы отметкой о собственных
const credits = fs.readFileSync(path.join(sfxDir, "CREDITS.md"), "utf-8");
const own = ["hover", "whoosh", "glitch"].filter((n) => !credits.includes(`${n}.wav`));
ok(own.length === 0, own.length ? `CREDITS.md: нет отметки собственных ${own.join(", ")}` : "CREDITS.md отмечает собственные hover/whoosh/glitch");

console.log(fails === 0 ? "CATALOG/PACK VERIFICATION: ALL PASSED" : `CATALOG/PACK VERIFICATION: FAILED (${fails})`);
process.exit(fails === 0 ? 0 : 1);
