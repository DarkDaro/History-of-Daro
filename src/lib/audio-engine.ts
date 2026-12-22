"use client";

/* ============================================================
   Аудио-ядро «Истории Даро» (A1 ROADMAP).

   Один AudioContext на весь сайт + шина-микшер:

     [ambience] ─┐
     [music]    ─┼→ [master] → destination
     [ui]       ─┘

   - ambience — дождь, дрон, гром, пэд (ambient-audio.tsx);
   - music    — темы страниц (A4, audio-themes.ts);
   - ui       — звуки интерфейса (sfx.ts).

   Громкости каждой шины живут в localStorage (daro-vol-*),
   меняются плавно (setTargetAtTime — без щелчков) и применяются
   к живому звуку мгновенно. Флаг «Эфир» (daro-ether, sfx.ts)
   остаётся главным выключателем: если он off — источники просто
   не запускаются и звуки не воспроизводятся.

   Контекст создаётся лениво; по требованию браузеров реальный
   запуск возможен только из пользовательского жеста — вызывающий
   код (кнопка «Эфир», armed-поток) это уже учитывает.
   ============================================================ */

export type BusName = "ambience" | "music" | "ui";
export type VolumeKey = "master" | BusName;

const VOL_PREFIX = "daro-vol-";

/** Дефолты микшера (0..1). */
export const VOL_DEFAULTS: Record<VolumeKey, number> = {
  master: 0.8,
  ambience: 1,
  music: 0.8,
  ui: 1,
};

/** Безопасное чтение громкости (SSR и приватные режимы не падают). */
export function getVolume(key: VolumeKey): number {
  if (typeof window === "undefined") return VOL_DEFAULTS[key];
  try {
    const raw = window.localStorage.getItem(VOL_PREFIX + key);
    const n = raw === null ? NaN : Number(raw);
    if (!Number.isFinite(n)) return VOL_DEFAULTS[key];
    return Math.min(1, Math.max(0, n));
  } catch {
    return VOL_DEFAULTS[key];
  }
}

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let analyser: AnalyserNode | null = null;
const buses: Record<BusName, GainNode | null> = {
  ambience: null,
  music: null,
  ui: null,
};

function buildBuses(ac: AudioContext) {
  master = ac.createGain();
  master.gain.value = getVolume("master");
  master.connect(ac.destination);
  // сессия 33: анализатор на мастере — EQ-бары кнопки «Эфир»
  // рисуют реальный сигнал (fftSize 64 → 32 бинов, хватит на 4 полосы)
  analyser = ac.createAnalyser();
  analyser.fftSize = 64;
  analyser.smoothingTimeConstant = 0.75;
  master.connect(analyser);
  (Object.keys(buses) as BusName[]).forEach((name) => {
    const g = ac.createGain();
    g.gain.value = getVolume(name);
    g.connect(master as GainNode);
    buses[name] = g;
  });
}

/**
 * Анализатор мастер-шины для визуализации (null — звук не создан).
 * Не создаёт контекст: вызывать при уже играющем «Эфире».
 */
export function masterAnalyser(): AnalyserNode | null {
  return analyser;
}

/**
 * Идёт ли реальное воспроизведение: контекст уже создан и running.
 * В отличие от ensureAudioContext ничего не создаёт и не будит —
 * для решений «включать ли звук прямо сейчас» (hero-машинка):
 * во время armed-ожидания первого жеста ответ честный «нет».
 */
export function audioRunning(): boolean {
  return !!ctx && ctx.state === "running";
}

/**
 * с56 (аудит 2026-12-12, слепое пятно E): отладочный доступ к аудио-ядру.
 * Снимок состояния только для чтения — ничего не создаёт и не будит.
 * Экспортируется в консоль и приёмочные тесты через
 * window.__daroAudioDebug() (вешается в CyberAmbient).
 */
export type AudioDebugInfo = {
  hasContext: boolean;
  contextState: AudioContextState | null;
  sampleRate: number | null;
  running: boolean;
  muted: boolean;
  volumes: Record<VolumeKey, number>;
  masterLevel: number;
};

export function audioDebugInfo(): AudioDebugInfo {
  const ac: AudioContext | null = ctx;
  // пик мастер-шины за последнее окно анализатора (0 — тишина/нет звука)
  let masterLevel = 0;
  const an = masterAnalyser();
  if (an) {
    const buf = new Float32Array(an.fftSize);
    an.getFloatTimeDomainData(buf);
    for (let i = 0; i < buf.length; i += 1) {
      const v = Math.abs(buf[i]);
      if (v > masterLevel) masterLevel = v;
    }
  }
  return {
    hasContext: ac !== null,
    contextState: ac ? ac.state : null,
    sampleRate: ac ? ac.sampleRate : null,
    running: audioRunning(),
    muted: isMuted(),
    volumes: {
      master: getVolume("master"),
      ambience: getVolume("ambience"),
      music: getVolume("music"),
      ui: getVolume("ui"),
    },
    masterLevel,
  };
}

/**
 * Вернуть общий контекст, создав при необходимости.
 * Вне браузера — null. Вызов из обработчика жеста гарантирует
 * resume; из прочих событий контекст может остаться suspended —
 * это допустимо (звук просто подождёт первого жеста).
 */
export function ensureAudioContext(): AudioContext | null {
  if (typeof window === "undefined" || !("AudioContext" in window)) return null;
  if (!ctx) {
    ctx = new AudioContext();
    buildBuses(ctx);
  }
  if (ctx.state === "suspended") {
    // reject (жест ещё не был, политика autoplay) — не должен падать
    // как unhandled promise rejection в консоли
    ctx.resume().catch(() => undefined);
  }
  return ctx;
}

/**
 * Вход указанной шины для подключения источников. Не создаёт
 * контекст (в отличие от ensureAudioContext) — вызывать после того,
 * как контекст гарантированно получен. Фолбэк — выход напрямую.
 */
export function busInput(name: BusName, ac: AudioContext): AudioNode {
  return buses[name] ?? ac.destination;
}

/** Применить сохранённую громкость к живой шине (плавно, без щелчков). */
function applyToLive(key: VolumeKey, value: number) {
  const node = key === "master" ? master : buses[key as BusName];
  if (!node || !ctx) return;
  // мьют — выше громкости мастера: ползунки не теряют значения,
  // но звук глохнет целиком
  const effective =
    key === "master" && isMuted() ? 0 : value;
  node.gain.setTargetAtTime(effective, ctx.currentTime, 0.05);
}

/** Сохранить громкость и сразу применить к живому звуку. */
export function setVolume(key: VolumeKey, value: number): void {
  const v = Math.min(1, Math.max(0, value));
  try {
    window.localStorage.setItem(VOL_PREFIX + key, String(v));
  } catch {
    /* приватный режим — просто не запоминаем */
  }
  applyToLive(key, v);
}

/* ---------- Ночной пресет «Эфира» (п.59 BACKLOG, с50) ---------- */

/**
 * Пресет «Ночь в Хи-Мигате»: мягче и тише — «город после полуночи».
 * Применяется только к ручкам, которые пользователь НЕ двигал вручную
 * (список touched в localStorage): персональные настройки не затираются.
 */
export const NIGHT_PRESET: Record<VolumeKey, number> = {
  master: 0.6,
  ambience: 0.7,
  music: 0.55,
  ui: 0.5,
};

const TOUCHED_KEY = "daro-vol-touched";
const VOL_KEYS: VolumeKey[] = ["master", "ambience", "music", "ui"];

/** Ключи, которые пользователь двигал вручную (клиент). */
function touchedVolumes(): Set<VolumeKey> {
  try {
    const raw = window.localStorage.getItem(TOUCHED_KEY);
    const arr: unknown = raw === null ? [] : JSON.parse(raw);
    return new Set(
      Array.isArray(arr) ? arr.filter((k): k is VolumeKey => VOL_KEYS.includes(k as VolumeKey)) : [],
    );
  } catch {
    return new Set();
  }
}

function markTouched(key: VolumeKey) {
  try {
    const set = touchedVolumes();
    set.add(key);
    window.localStorage.setItem(TOUCHED_KEY, JSON.stringify([...set]));
  } catch {
    /* приватный режим — не запоминаем */
  }
}

/**
 * Применить ночной пресет: не трогает ручки из touched.
 * Возвращает итоговые громкости — для синхронизации UI-состояния.
 */
export function applyNightPreset(): Record<VolumeKey, number> {
  const touched = touchedVolumes();
  const result = {} as Record<VolumeKey, number>;
  for (const key of VOL_KEYS) {
    if (!touched.has(key)) setVolume(key, NIGHT_PRESET[key]);
    result[key] = getVolume(key);
  }
  return result;
}

/** Вернуть дефолты для ручек, не тронутых пользователем (день). */
export function applyDayPreset(): Record<VolumeKey, number> {
  const touched = touchedVolumes();
  const result = {} as Record<VolumeKey, number>;
  for (const key of VOL_KEYS) {
    if (!touched.has(key)) setVolume(key, VOL_DEFAULTS[key]);
    result[key] = getVolume(key);
  }
  return result;
}

/** Отметить ручку как тронутую вручную — вызывать из UI-слайдера. */
export function markVolumeTouched(key: VolumeKey): void {
  markTouched(key);
}

/* ---------- Мьют мастера (сессия 33) ---------- */
const MUTE_KEY = "daro-mute";

/** Мьют мастера (кнопка в шапке). SSR — false. */
export function isMuted(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(MUTE_KEY) === "on";
  } catch {
    return false;
  }
}

/** Вкл/выкл мьют мастера: ползунки громкости сохраняются. */
export function setMuted(on: boolean): void {
  try {
    window.localStorage.setItem(MUTE_KEY, on ? "on" : "off");
  } catch {
    /* приватный режим — просто не запоминаем */
  }
  applyToLive("master", getVolume("master"));
}
