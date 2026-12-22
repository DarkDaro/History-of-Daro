"use client";

import { busInput, ensureAudioContext } from "@/lib/audio-engine";
import { playSample, primeSample } from "@/lib/sfx-samples";

/* ============================================================
   SFX-движок «Истории Даро»: звуки интерфейса.
   С сессии 21 — настоящие сэмплы пака public/sfx (Mixkit,
   лицензия free commercial; см. sfx-samples.ts), синтез на
   Web Audio API остаётся мгновенным фолбэком на первый вызов
   каждого kind и на offline-визитах. hover/glitch/whoosh —
   собственные сэмплы tools/sfx-gen/fallbacks.cjs (сессия 33).
   Работает только когда включён «Эфир» (та же кнопка, что и
   дарк-эмбиент) — предпочтение хранится в localStorage.
   Вывод в шину «ui» общего аудио-ядра (A1) — громкость
   регулируется ползунком «Интерфейс» микшера.
   ============================================================ */

export const ETHER_KEY = "daro-ether";

/** Событие «Эфир стал слышен / замолчал» (detail: { on: boolean }).
    Срабатывает из setEtherEnabled (кнопка) и из notifyEtherStarted
    (восстановленный с прошлого визита «Эфир» дождался жеста).
    Слушает hero-машинка: включили посреди визита — строка
    перепечатывается с тиками, выключили — показывает текст целиком. */
export const ETHER_EVENT = "daro:ether";

/** Анонс «Эфир реально звучит» — для armed-восстановления, где
    setEtherEnabled не вызывается (в хранилище уже «on»). */
export function notifyEtherStarted(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(ETHER_EVENT, { detail: { on: true } }));
}

export type SfxKind =
  | "hover"
  | "click"
  | "confirm"
  | "deny"
  | "boot"
  | "whoosh"
  | "glitch"
  | "type"
  | "transition"
  | "palette"
  | "open"
  | "close";

let lastHover = 0;
let lastType = 0;

/** Безопасное чтение предпочтения (SSR и приватные режимы не падают). */
export function etherEnabled(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(ETHER_KEY) === "on";
  } catch {
    return false;
  }
}

export function setEtherEnabled(on: boolean): void {
  try {
    window.localStorage.setItem(ETHER_KEY, on ? "on" : "off");
  } catch {
    /* приватный режим — просто не запоминаем */
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(ETHER_EVENT, { detail: { on } }));
  }
}

function audio(): AudioContext | null {
  if (!etherEnabled()) return null;
  return ensureAudioContext();
}

/** Сэмпл kind из кэша буферов; если ещё не готов — играет
    синтезированную версию и запускает фоновый прогрев: первый
    вызов каждого kind звучит синт-фолбэком, со второго —
    настоящим сэмплом (схема без двойного звука). */
function trySample(ac: AudioContext, kind: SfxKind, prefer?: number): boolean {
  if (playSample(kind, ac, prefer)) return true;
  primeSample(kind, ac);
  return false;
}

/** Один синтезированный тон с огибающей. */
function tone(
  ac: AudioContext,
  {
    freq,
    to,
    dur,
    gain,
    type = "sine",
    delay = 0,
  }: {
    freq: number;
    to?: number;
    dur: number;
    gain: number;
    type?: OscillatorType;
    delay?: number;
  }
) {
  const t0 = ac.currentTime + delay;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(busInput("ui", ac));
  o.start(t0);
  o.stop(t0 + dur + 0.05);
}

/** Кэш шумового буфера на контекст (с45): один общий белый шум —
 *  бандpass-фильтр всё равно маскирует источник, различие слышно в
 *  огибающей, а не в зёрнах шума. */
const noiseCache = new WeakMap<AudioContext, AudioBuffer>();

/** Короткий шумовой всплеск через фильтр (для «вжух» и «бут»). */
function noise(
  ac: AudioContext,
  {
    from,
    to,
    dur,
    gain,
    q = 1,
    delay = 0,
  }: { from: number; to: number; dur: number; gain: number; q?: number; delay?: number }
) {
  const t0 = ac.currentTime + delay;
  const seconds = Math.max(0.25, dur + 0.1);
  // с45: буфер шума кэшируется на контекст — раньше пересоздавался
  // и заполнялся Math.random() на каждый всплеск (до 0.8 с × 44.1 кГц)
  let buf = noiseCache.get(ac);
  if (!buf || buf.duration < seconds) {
    buf = ac.createBuffer(1, Math.ceil(ac.sampleRate * seconds), ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    noiseCache.set(ac, buf);
  }
  const src = ac.createBufferSource();
  src.buffer = buf;
  const f = ac.createBiquadFilter();
  f.type = "bandpass";
  f.Q.value = q;
  f.frequency.setValueAtTime(from, t0);
  f.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  const g = ac.createGain();
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + dur * 0.25);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(f).connect(g).connect(busInput("ui", ac));
  src.start(t0);
  src.stop(t0 + seconds);
}

/** Опции воспроизведения. hard — тон тика машинки: true —
    акцентный type-hard (заглавные, цифры, знаки), false —
    type-soft; undefined — случайное чередование (как раньше). */
export type SfxOpts = { hard?: boolean };

/**
 * Проиграть звук интерфейса. Тихий, ненавязчивый, с защитой
 * от спама (ховер — не чаще раза в 90 мс).
 */
function sfxUnsafe(kind: SfxKind, opts?: SfxOpts): void {
  const ac = audio();
  if (!ac) return;

  switch (kind) {
    case "hover": {
      const now = performance.now();
      if (now - lastHover < 90) return;
      lastHover = now;
      if (trySample(ac, "hover")) break;
      tone(ac, { freq: 1250, to: 1650, dur: 0.07, gain: 0.028, type: "sine" });
      break;
    }
    case "click":
      if (trySample(ac, "click")) break;
      tone(ac, { freq: 740, to: 1180, dur: 0.09, gain: 0.09, type: "triangle" });
      tone(ac, { freq: 2960, dur: 0.03, gain: 0.03, type: "sine", delay: 0.01 });
      break;
    case "confirm":
      if (trySample(ac, "confirm")) break;
      tone(ac, { freq: 660, dur: 0.12, gain: 0.08, type: "triangle" });
      tone(ac, { freq: 880, dur: 0.12, gain: 0.08, type: "triangle", delay: 0.09 });
      tone(ac, { freq: 1320, dur: 0.2, gain: 0.08, type: "triangle", delay: 0.18 });
      break;
    case "deny":
      if (trySample(ac, "deny")) break;
      tone(ac, { freq: 420, to: 220, dur: 0.22, gain: 0.09, type: "sawtooth" });
      break;
    case "boot":
      if (trySample(ac, "boot")) break;
      tone(ac, { freq: 70, to: 330, dur: 0.6, gain: 0.11, type: "sawtooth" });
      noise(ac, { from: 300, to: 3200, dur: 0.55, gain: 0.05, q: 2 });
      tone(ac, { freq: 1320, dur: 0.14, gain: 0.05, type: "sine", delay: 0.62 });
      break;
    case "whoosh":
      if (trySample(ac, "whoosh")) break;
      noise(ac, { from: 500, to: 2600, dur: 0.32, gain: 0.06, q: 1.4 });
      break;
    case "glitch": {
      /* A5: рваный битовый шорох — расшифровка досье, засекреченные файлы. */
      if (trySample(ac, "glitch")) break;
      for (let i = 0; i < 3; i++) {
        noise(ac, {
          from: 800 + Math.random() * 2600,
          to: 400 + Math.random() * 900,
          dur: 0.03 + Math.random() * 0.03,
          gain: 0.05,
          q: 6 + Math.random() * 6,
          delay: i * 0.028,
        });
      }
      tone(ac, { freq: 140 + Math.random() * 90, to: 60, dur: 0.08, gain: 0.06, type: "square" });
      break;
    }
    case "type": {
      /* A5+21+23: тик терминала → сэмплы машинки type-hard/soft;
         hero-драйвер задаёт тон удара по символу (opts.hard),
         прочие вызовы — случайное чередование. Троттлинг жёстче
         hover — печать часто. Синт-тик — фолбэк на первый вызов. */
      const tNow = performance.now();
      if (tNow - lastType < 45) return;
      lastType = tNow;
      const prefer = opts?.hard === undefined ? undefined : opts.hard ? 0 : 1;
      if (trySample(ac, "type", prefer)) break;
      tone(ac, { freq: 2200 + Math.random() * 600, dur: 0.025, gain: 0.016, type: "square" });
      break;
    }
    case "transition":
      /* A5+21: смена страницы — сэмпл nav-back, синт — фолбэк. */
      if (trySample(ac, "transition")) break;
      noise(ac, { from: 2400, to: 500, dur: 0.26, gain: 0.045, q: 1.2 });
      break;
    case "palette":
      /* A5+21: открытие Ctrl+K — сэмпл select-option. */
      if (trySample(ac, "palette")) break;
      tone(ac, { freq: 880, dur: 0.06, gain: 0.05, type: "sine" });
      tone(ac, { freq: 1320, dur: 0.09, gain: 0.05, type: "sine", delay: 0.055 });
      break;
    case "open":
      /* A5+21: открытие досье/панели — сэмпл panel-open. */
      if (trySample(ac, "open")) break;
      noise(ac, { from: 300, to: 1800, dur: 0.14, gain: 0.04, q: 3 });
      tone(ac, { freq: 220, to: 440, dur: 0.1, gain: 0.045, type: "triangle", delay: 0.06 });
      break;
    case "close":
      /* A5+21: закрытие — сэмпл panel-close, синт — фолбэк. */
      if (trySample(ac, "close")) break;
      tone(ac, { freq: 440, to: 180, dur: 0.12, gain: 0.05, type: "triangle" });
      noise(ac, { from: 1500, to: 400, dur: 0.1, gain: 0.03, q: 3, delay: 0.02 });
      break;
  }
}

/**
 * Публичная обёртка: ни один сбой аудио (блокировка контекста,
 * битый сэмпл, переполнение стека синтеза) не может выбросить
 * исключение из onClick ссылки — иначе цепочка обработчиков
 * Next-Link рвётся до навигации и переход «проглатывается»
 * (симптом: клик по иконке сайта «не всегда грузит»).
 */
export function sfx(kind: SfxKind, opts?: SfxOpts): void {
  try {
    sfxUnsafe(kind, opts);
  } catch {
    /* звук — украшение, навигация — обязанность */
  }
}
