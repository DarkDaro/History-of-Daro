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

/**
 * Миллисекунды до ближайшей границы авто-ночи (07:00 или 21:00).
 * Чистая функция (unit-тесты). Вызывающий таймер добавляет небольшой
 * запас, чтобы после срабатывания getHours() уже показывал новый час.
 */
export function msToNextNightBoundary(now: Date): number {
  const next = new Date(now.getTime());
  next.setMinutes(0, 0, 0);
  const h = next.getHours();
  next.setHours(
    h < NIGHT_END_HOUR
      ? NIGHT_END_HOUR
      : h < NIGHT_START_HOUR
        ? NIGHT_START_HOUR
        : NIGHT_END_HOUR,
  );
  if (next.getTime() <= now.getTime()) next.setDate(next.getDate() + 1);
  return next.getTime() - now.getTime();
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

/** Событие «ночной пресет сменился» — слушают Эфир (ambient-audio, с50). */
export const NIGHT_CHANGE_EVENT = "daro:night-change";

/** Снимок состояния для useSyncExternalStore: режим + активна ли ночь. */
export type NightSnapshot = { mode: NightPreference; nightOn: boolean };

export function readNightSnapshot(): NightSnapshot {
  const mode = readNightPreference();
  return { mode, nightOn: resolveNightActive(mode, new Date().getHours()) };
}

/**
 * Ключ-снимок для useSyncExternalStore. Обязательно ПРИМИТИВ (строка):
 * объект, созданный на каждый вызов getSnapshot, ломает сравнение
 * Object.is → бесконечный ререндер (React #185).
 */
export function readNightSnapshotKey(): string {
  const s = readNightSnapshot();
  return `${s.mode}:${s.nightOn ? "1" : "0"}`;
}

/** Серверный снимок (статика): авто, день — совпадает с boot-скриптом. */
export const NIGHT_SERVER_SNAPSHOT_KEY = "auto:0";

/**
 * Подписка на смену пресета: событие той же вкладки + storage соседних.
 *
 * ВАЖНО: перед колбэком перекладываем атрибут на <html> — событие
 * storage приходит в СОСЕДНИЕ вкладки, где атрибут ещё старый (ставит
 * его только commitNightPreference в той вкладке, где кликнули).
 * Без этого кнопка во второй вкладке показывает «ночь», а CSS-пресет
 * не применён. Идемпотентно: та же вкладка просто перезапишет то же
 * значение. Эфир (ambient-audio) слушает daro:night-change и читает
 * атрибут после колбэка — порядок сохранён.
 */
export function subscribeNight(onChange: () => void): () => void {
  const handler = (event: Event) => {
    // storage-события соседних вкладок: реагируем только на свой ключ
    // (null — очистка). Чужие записи localStorage не должны гонять
    // перерисовку HUD (аудит 2026-12-12, P2).
    if (event.type === "storage") {
      const key = (event as StorageEvent).key;
      if (key !== NIGHT_STORAGE_KEY && key !== null) return;
    }
    const { nightOn } = readNightSnapshot();
    if (nightOn) {
      document.documentElement.setAttribute("data-night", "1");
    } else {
      document.documentElement.removeAttribute("data-night");
    }
    onChange();
  };
  window.addEventListener(NIGHT_CHANGE_EVENT, handler);
  window.addEventListener("storage", handler);

  // Авто-ночь у ОТКРЫТОЙ страницы: таймер до ближайшей границы 07:00/21:00
  // применяет пресет без перезагрузки и будит «Эфир» событием (аудит
  // 2026-12-12, P2). Ручные day/night таймер не меняет — handler
  // пересчитывает снимок, резолютивный режим остаётся выбранным.
  // Несколько подписчиков (шапка/меню/футер) — несколько таймеров,
  // обработчики идемпотентны.
  let timer: ReturnType<typeof setTimeout> | null = null;
  const schedule = () => {
    timer = setTimeout(() => {
      handler(new Event(NIGHT_CHANGE_EVENT)); // атрибут + onChange
      try {
        window.dispatchEvent(new CustomEvent(NIGHT_CHANGE_EVENT)); // Эфир
      } catch {
        /* noop */
      }
      schedule(); // страница может жить днями — планируем дальше
    }, msToNextNightBoundary(new Date()) + 100);
  };
  schedule();

  return () => {
    if (timer !== null) clearTimeout(timer);
    window.removeEventListener(NIGHT_CHANGE_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

/**
 * Записать предпочтение, применить атрибут и разослать событие.
 * Порядок важен: атрибут ставится ДО события — слушатели (Эфир) читают
 * document.documentElement, а не аргумент.
 */
export function commitNightPreference(preference: NightPreference): NightSnapshot {
  writeNightPreference(preference);
  const snap = readNightSnapshot();
  try {
    window.dispatchEvent(new CustomEvent(NIGHT_CHANGE_EVENT));
  } catch {
    /* noop */
  }
  return snap;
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
