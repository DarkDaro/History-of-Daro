/**
 * Ночной пресет «Ночь в Хи-Мигате» (п.59 BACKLOG).
 *
 * Три режима: auto (по локальному времени, 21:00–07:00), day, night.
 * Ручной выбор (day/night) имеет приоритет над auto и хранится в
 * localStorage. Атрибут data-night="1" на <html> включает CSS-блок
 * ночного пресета (globals.css, блок «НОЧНОЙ ПРЕСЕТ»).
 *
 * Этап 3 (с51) добавит переключатель в HUD/мобильное меню и
 * пере-инициализацию звукового пресета «Ночь» на лету; сейчас —
 * визуальный слой: boot-скрипт + атрибут до первой отрисовки.
 */

export const NIGHT_STORAGE_KEY = "daro:night-mode";

export type NightPreference = "auto" | "day" | "night";

/** Границы «ночи» для auto (локальное время, час 0–23). */
const NIGHT_START_HOUR = 21;
const NIGHT_END_HOUR = 7;

/** Чистая функция (unit-тесты): решает, включён ли ночной пресет. */
export function resolveNightActive(
  preference: NightPreference,
  hour: number,
): boolean {
  if (preference === "night") return true;
  if (preference === "day") return false;
  return hour >= NIGHT_START_HOUR || hour < NIGHT_END_HOUR;
}

/** Чтение предпочтения из localStorage (клиент). */
export function readNightPreference(): NightPreference {
  try {
    const s = window.localStorage.getItem(NIGHT_STORAGE_KEY);
    return s === "day" || s === "night" ? s : "auto";
  } catch {
    return "auto";
  }
}

/** Сохранение предпочтения и немедленное применение атрибута (клиент). */
export function writeNightPreference(preference: NightPreference): void {
  try {
    window.localStorage.setItem(NIGHT_STORAGE_KEY, preference);
  } catch {
    /* приватный режим — применяем только на текущую сессию */
  }
  const hour = new Date().getHours();
  const active = resolveNightActive(preference, hour);
  if (active) {
    document.documentElement.setAttribute("data-night", "1");
  } else {
    document.documentElement.removeAttribute("data-night");
  }
}

/**
 * Inline-скрипт в layout.tsx (рядом с EFFECTS_BOOT_SCRIPT): ставит
 * data-night до первой отрисовки — без вспышки дневного неона.
 *
 * ВНИМАНИЕ: логика дублирует resolveNightActive (inline-скрипт не может
 * вызвать TS-функции) — при изменении ключей/границ править ОБА места:
 * этот файл и NIGHT_BOOT_SCRIPT.
 */
export const NIGHT_BOOT_SCRIPT = `(function(){try{var s=window.localStorage.getItem("${NIGHT_STORAGE_KEY}");var p=(s==="day"||s==="night")?s:"auto";var h=new Date().getHours();var n=p==="night"||(p!=="day"&&(h>=21||h<7));if(n)document.documentElement.setAttribute("data-night","1")}catch(e){}})();`;
