"use client";

import { asset } from "@/content/shared";
import { busInput } from "@/lib/audio-engine";
import type { SfxKind } from "@/lib/sfx";

/* ============================================================
   Сэмплы интерфейсных звуков (сессия 21, 2026-12-05).
   Пак — 44 эффекта из Mixkit в public/sfx/ (лицензия Mixkit:
   бесплатно для коммерческих проектов, атрибуция не требуется,
   изменение разрешено; атрибуция по каждому файлу —
   public/sfx/CREDITS.md). Одиночные удары до 0.8 с — WAV mono
   16-bit (мгновенный отклик без задержки декодера), остальное —
   MP3 mono. Атмосферные петли amb/ пока не подключены —
   эмбиент остаётся генеративным (ambient-audio.tsx).

   Загрузка ленивая: сетевые запросы к /sfx/ идут только у тех
   посетителей, кто включил «Эфир» (opt-in), и только при первом
   воспроизведении звука. До этого — ноль запросов.

   Схема без двойного звука: sfx() сначала пробует playSample()
   (синхронно, из кэша буферов); если буфер ещё не готов —
   играет прежний синтезированный тон и запускает прогрев
   primeSample(). Первый раз — синт, со второго — сэмпл.
   Упавший загрузка кэшируется как null: фолбэк на синт остаётся
   навсегда, повторных попыток нет (offline-визиты не спамят).
   ============================================================ */

/** kind → сэмпл(ы) в public/sfx. Массив — случайный выбор
    при каждом воспроизведении (тик машинки живее с чередованием
    hard/soft). hover, glitch, whoosh — собственные сэмплы,
    сгенерированы tools/sfx-gen/fallbacks.cjs (свой синтез,
    лицензия наша); до сессии 33 были только синтезом в рантайме. */
const SAMPLES: Partial<Record<SfxKind, string[]>> = {
  hover: ["/sfx/ui/hover.wav"],
  click: ["/sfx/ui/click-interface.wav"],
  confirm: ["/sfx/ui/confirm-sci-fi.mp3"],
  deny: ["/sfx/ui/error-tone.mp3"],
  boot: ["/sfx/ui/boot-start.mp3"],
  open: ["/sfx/ui/panel-open.mp3"],
  close: ["/sfx/ui/panel-close.mp3"],
  palette: ["/sfx/ui/select-option.mp3"],
  type: ["/sfx/keys/type-hard.wav", "/sfx/keys/type-soft.wav"],
  transition: ["/sfx/ui/nav-back.mp3"],
  whoosh: ["/sfx/ui/whoosh.wav"],
  glitch: ["/sfx/ui/glitch.wav"],
};

/* Пак нормализован до −1.5 dBFS — заметно громче прежних
   синт-тиков (амплитуды 0.03–0.09). Гейн выравнивает громкость
   по kind; тики машинки мельче остального. Хочется громче/тише —
   крути здесь, а не в паке (см. также микшер «Интерфейс»). */
const GAINS: Partial<Record<SfxKind, number>> = {
  type: 0.28,
  // собственные WAV (tools/sfx-gen/fallbacks.cjs): гейн сведён по
  // замерам RMS пакета (ffmpeg) к эффективным −28 dBFS — середина
  // диапазона эффективных уровней пакета (−25…−35):
  // gain = 10^((−28 − RMS)/20): hover −16.1→0.25, whoosh −22.8→0.55,
  // glitch −20.4→0.42
  hover: 0.25,
  whoosh: 0.55,
  glitch: 0.42,
};
const DEFAULT_GAIN = 0.4;

/** Лимит полифонии по kind (с33): тик машинки и ховеры часто —
    одноразовые узлы наслаиваются и дают треск; при превышении
    лимита самый старый узел этого kind гасится (steal-oldest). */
const MAX_ACTIVE: Partial<Record<SfxKind, number>> = {
  type: 6,
  hover: 4,
  click: 4,
  confirm: 3,
  deny: 3,
  boot: 1,
  open: 3,
  close: 3,
  palette: 3,
  transition: 2,
  whoosh: 2,
  glitch: 2,
};
const activeNodes = new Map<SfxKind, AudioBufferSourceNode[]>();

/** Кэш буферов. null — загрузка уже падала, больше не пробуем. */
const cache = new Map<string, AudioBuffer | null>();
const inflight = new Map<string, Promise<AudioBuffer | null>>();

async function loadBuffer(ac: AudioContext, url: string): Promise<AudioBuffer | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(String(res.status));
    const data = await res.arrayBuffer();
    return await ac.decodeAudioData(data);
  } catch {
    return null; // offline / 404 / плохой кодек — фолбэк на синт
  }
}

/**
 * Прогрев: фоновой загрузкой положить буфер в кэш. Вызывается
 * из sfx() при промахе — чтобы следующий вызов уже сыграл сэмпл.
 */
export function primeSample(kind: SfxKind, ac: AudioContext): void {
  const files = SAMPLES[kind];
  if (!files) return;
  for (const file of files) {
    const url = asset(file);
    if (cache.has(url) || inflight.has(url)) continue;
    const p = loadBuffer(ac, url).then((buf) => {
      cache.set(url, buf);
      inflight.delete(url);
      return buf;
    });
    inflight.set(url, p);
  }
}

/**
 * Синхронно сыграть сэмпл kind из кэша. false — буфера нет
 * (ещё грузится или не смог загрузиться): вызывающий код играет
 * синтезированную версию. Один AudioBufferSourceNode на вызов —
 * узлы одноразовые, наложение тиков машинки допустимо.
 * prefer — индекс файла в SAMPLES[kind], когда нужен конкретный
 * сэмпл (hero-машинка: заглавные/знаки — type-hard, строчные —
 * type-soft); без него — случайный выбор из массива.
 */
export function playSample(kind: SfxKind, ac: AudioContext, prefer?: number): boolean {
  const files = SAMPLES[kind];
  if (!files || files.length === 0) return false;
  const idx =
    prefer !== undefined && prefer >= 0 && prefer < files.length
      ? prefer
      : Math.floor(Math.random() * files.length);
  const buf = cache.get(asset(files[idx]));
  if (!buf) return false;

  const src = ac.createBufferSource();
  src.buffer = buf;
  const g = ac.createGain();
  g.gain.value = GAINS[kind] ?? DEFAULT_GAIN;
  src.connect(g).connect(busInput("ui", ac));
  // steal-oldest в пределах лимита полифонии этого kind
  const list = activeNodes.get(kind) ?? [];
  while (list.length >= (MAX_ACTIVE[kind] ?? 4)) {
    const old = list.shift();
    try {
      old?.stop();
    } catch {
      /* already stopped */
    }
  }
  list.push(src);
  activeNodes.set(kind, list);
  src.onended = () => {
    const l = activeNodes.get(kind);
    if (l) {
      const i = l.indexOf(src);
      if (i >= 0) l.splice(i, 1);
    }
  };
  src.start();
  return true;
}
