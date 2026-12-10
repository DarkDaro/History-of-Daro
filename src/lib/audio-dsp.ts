"use client";

/* ============================================================
   Общие генераторы Web Audio (сессия 33, техдолг аудита).

   До этого osc/lfo/noiseBuffer/pinkNoiseSource дублировались в
   ambient-audio.tsx (эмбиент) и audio-themes.ts (темы страниц).
   Все функции принимают массив stops и регистрируют в нём
   остановку созданных узлов — владельцу массива достаточно
   вызвать все стопы в cleanup (привычка проекта).

   Важно: buffer-планировщики (капли, ноты) пишут таймеры в
   фиксированные слоты, а не push — см. LESSONS [с32].
   ============================================================ */

/** Один осциллятор, уже запущенный; стоп регистрируется в stops. */
export function dspOsc(
  ctx: AudioContext,
  stops: Array<() => void>,
  type: OscillatorType,
  freq: number,
  dest: AudioNode,
  detune = 0
): OscillatorNode {
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.value = freq;
  o.detune.value = detune;
  o.connect(dest);
  o.start();
  stops.push(() => {
    try {
      o.stop();
    } catch {
      /* already stopped */
    }
  });
  return o;
}

/** LFO на параметр: осциллятор + гейн размаха (min..max). */
export function dspLfo(
  ctx: AudioContext,
  stops: Array<() => void>,
  freq: number,
  min: number,
  max: number,
  param: AudioParam
): void {
  const o = ctx.createOscillator();
  o.frequency.value = freq;
  const g = ctx.createGain();
  g.gain.value = (max - min) / 2;
  o.connect(g);
  g.connect(param);
  param.value = (max + min) / 2;
  o.start();
  stops.push(() => {
    try {
      o.stop();
    } catch {
      /* already stopped */
    }
  });
}

/** Буфер белого шума. */
export function noiseBuffer(ctx: AudioContext, seconds = 2): AudioBuffer {
  const buf = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buf;
}

/** Буфер розового шума (фильтр Пола Келлета), стерео — широкая база. */
export function pinkNoiseBuffer(ctx: AudioContext, seconds = 4): AudioBuffer {
  const len = Math.ceil(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buf.getChannelData(ch);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
    }
  }
  return buf;
}

/** Зацикленный источник шума; randomOffset — старт со случайного
    смещения буфера (каждая сессия звучит иначе, шва нет). */
export function noiseSource(
  ctx: AudioContext,
  stops: Array<() => void>,
  buf: AudioBuffer,
  randomOffset = false
): AudioBufferSourceNode {
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  src.start(0, randomOffset ? Math.random() * buf.duration : 0);
  stops.push(() => {
    try {
      src.stop();
    } catch {
      /* already stopped */
    }
  });
  return src;
}
