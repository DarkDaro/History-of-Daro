/* Автостарт сервера приёмки (сессия 35).
   Раньше verify-скрипты падали разом с ERR_CONNECTION_REFUSED, если
   scripts/serve-acceptance.py не был запущен заранее (а среда сбрасывает
   процессы). Теперь каждый verify-скрипт одной строкой поднимает сервер:
     require("./lib/acceptance.cjs").ensureServerSync();
   Синхронно — на верхнем уровне CommonJS, без перестройки скриптов.
   Сервер живёт дольше прогона (detached): следующий скрипт переиспользует. */
const { spawn, spawnSync } = require("child_process");
const path = require("path");

const URL_ = "http://localhost:8901/History-of-Daro/";
const SERVER = path.join(__dirname, "..", "serve-acceptance.py");

function up() {
  const r = spawnSync("curl", ["-s", "-o", "/dev/null", "-w", "%{http_code}", URL_], {
    encoding: "utf8",
    timeout: 5000,
  });
  return r.status === 0 && String(r.stdout).trim() === "200";
}

function ensureServerSync() {
  if (up()) return true;
  spawn("python3", [SERVER], { detached: true, stdio: "ignore" }).unref();
  for (let i = 0; i < 40; i++) {
    if (up()) return true;
    spawnSync("sleep", ["0.25"]);
  }
  console.error("FAIL: сервер приёмки не поднялся (python3 scripts/serve-acceptance.py)");
  return false;
}

module.exports = { ensureServerSync };
