"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Radio, SlidersHorizontal, Volume2, VolumeX, X } from "lucide-react";
import {
  applyDayPreset,
  applyNightPreset,
  audioDebugInfo,
  busInput,
  ensureAudioContext,
  getVolume,
  isMuted,
  markVolumeTouched,
  masterAnalyser,
  setMuted,
  setVolume,
  VOL_DEFAULTS,
  type AudioDebugInfo,
  type VolumeKey,
} from "@/lib/audio-engine";
import { createMusicLayer, themeForPathname } from "@/lib/audio-themes";
import { loadLoop, loopForPath } from "@/lib/amb-loops";
import { dspLfo, dspOsc, noiseBuffer, noiseSource, pinkNoiseBuffer } from "@/lib/audio-dsp";
import { etherEnabled, notifyEtherStarted, setEtherEnabled, sfx } from "@/lib/sfx";
import {
  getTypeTempo,
  previewTempo,
  setTypeTempo,
  type TypeTempo,
} from "@/lib/typewriter";
import { stripBasePath } from "@/lib/utils";

/* ============================================================
   CyberAmbient — генеративный дарк-эмбиент на Web Audio API.
   Слои: дождь (розовый шум + капли + желоба, A3), низкий дрон,
   медленный пэд-аккорд, суб-пульс и случайные раскаты грома;
   плюс музыкальная тема страницы (A4, audio-themes.ts) на шине
   «music» с кроссфейдом при переходах.
   Без внешних файлов. Вывод — в шины аудио-ядра (A1).
   Состояние запоминается: при следующем визите эмбиент
   оживёт сам, на первом жесте пользователя (требование
   браузеров к автозапуску звука). Туда же привязаны SFX.
   ============================================================ */

const AUDIO_OK = typeof window !== "undefined" && "AudioContext" in window;

/** Маршруты архива: слой «радио Спектра» (помехи приёмника). */
const RADIO_PATHS = ["/chronicles", "/excerpts", "/characters"];

function createEngine(ctx: AudioContext, initialPath: string) {
  // С A1: внутренний «master» — это фейд-гейнер слоя эмбиента,
  // он подключается к шине «ambience» общего ядра (микшер).
  const master = ctx.createGain();
  master.gain.setValueAtTime(0, ctx.currentTime);
  master.gain.linearRampToValueAtTime(0.85, ctx.currentTime + 2.2);
  master.connect(busInput("ambience", ctx));

  const stops: Array<() => void> = [];
  const timers: Array<ReturnType<typeof setTimeout>> = [];
  let dead = false; // флаг остановки для планировщиков (капли не живут после cleanup)

  /* Генераторы (osc/lfo/шумовые источники) — общие, в audio-dsp.ts:
     они же используются темами страниц (сессия 33). */

  /* ---------- Слой 1: дождь (A3: розовый шум + капли + желоба) ---------- */
  const rainFilter = ctx.createBiquadFilter();
  rainFilter.type = "lowpass";
  rainFilter.frequency.value = 1000;
  rainFilter.Q.value = 0.4;
  const rainGain = ctx.createGain();
  rainGain.gain.value = 0.17;
  rainFilter.connect(rainGain).connect(master);
  noiseSource(ctx, stops, pinkNoiseBuffer(ctx, 4.3), true).connect(rainFilter);
  dspLfo(ctx, stops, 0.05, 0.12, 0.21, rainGain.gain);

  const hiss = ctx.createBiquadFilter();
  hiss.type = "bandpass";
  hiss.frequency.value = 4200;
  hiss.Q.value = 0.9;
  const hissGain = ctx.createGain();
  hissGain.gain.value = 0.015;
  hiss.connect(hissGain).connect(master);
  noiseSource(ctx, stops, noiseBuffer(ctx, 1.7), true).connect(hiss);
  dspLfo(ctx, stops, 0.11, 0.007, 0.024, hissGain.gain);

  /* Капли по металлу и брезенту: короткие всплески через bandpass,
     случайная плотность 7–18 в секунду, случайный стерео-разлёт. */
  const panner = () => {
    if (!ctx.createStereoPanner) return null;
    const p = ctx.createStereoPanner();
    p.pan.value = Math.random() * 1.5 - 0.75;
    p.connect(master);
    stops.push(() => {
      try {
        p.disconnect();
      } catch {
        /* already disconnected */
      }
    });
    return p;
  };

  /* Планировщики с интервалами (капли 55–85 мс!) пишут свой таймер
     в фиксированный слот: push в общий массив растёт неограниченно
     за длинную сессию (сотни тысяч id за час — утечка). */
  const timerSlot = (slot: number, fn: () => void, ms: number) => {
    timers[slot] = setTimeout(fn, ms);
  };

  /* Одноразовые таймеры кроссфейдов: Set с автоудалением по
     срабатыванию — размер не растёт за длинную сессию
     (аудит 2026-12-12, P2). */
  const oneShots = new Set<ReturnType<typeof setTimeout>>();
  const fadeAfter = (ms: number, fn: () => void) => {
    const id = setTimeout(() => {
      oneShots.delete(id);
      fn();
    }, ms);
    oneShots.add(id);
  };

  const droplet = () => {
    if (dead) return;
    const t = ctx.currentTime;
    const dur = 0.02 + Math.random() * 0.04;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer(ctx, Math.max(0.06, dur + 0.02));
    const f = ctx.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = 1200 + Math.random() * 3000;
    f.Q.value = 2 + Math.random() * 5;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.008 + Math.random() * 0.028, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const p = panner();
    src.connect(f).connect(g).connect(p ?? master);
    src.start(t);
    src.stop(t + dur + 0.05);
    timerSlot(0, droplet, 55 + Math.random() * 85);
  };
  timerSlot(0, droplet, 900 + Math.random() * 800);

  /* Желоб: редкая одиночная капля с нисходящим пингом (раз в 9–20 с). */
  const gutterDrop = () => {
    if (dead) return;
    const t = ctx.currentTime;
    const dur = 0.22 + Math.random() * 0.18;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer(ctx, dur + 0.1);
    const f = ctx.createBiquadFilter();
    f.type = "bandpass";
    const f0 = 620 + Math.random() * 320;
    f.frequency.setValueAtTime(f0, t);
    f.frequency.exponentialRampToValueAtTime(f0 * 0.55, t + dur);
    f.Q.value = 8 + Math.random() * 3;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.05, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const p = panner();
    src.connect(f).connect(g).connect(p ?? master);
    src.start(t);
    src.stop(t + dur + 0.1);
    timerSlot(1, gutterDrop, 9000 + Math.random() * 11000);
  };
  timerSlot(1, gutterDrop, 5000 + Math.random() * 6000);

  /* ---------- Слой 2: дрон ---------- */
  const droneFilter = ctx.createBiquadFilter();
  droneFilter.type = "lowpass";
  droneFilter.frequency.value = 240;
  droneFilter.Q.value = 1.1;
  const droneGain = ctx.createGain();
  droneGain.gain.value = 0.11;
  droneFilter.connect(droneGain).connect(master);
  dspOsc(ctx, stops, "sine", 55, droneFilter);
  dspOsc(ctx, stops, "sine", 55, droneFilter, 9);
  dspOsc(ctx, stops, "sawtooth", 110, droneFilter, -6);
  dspLfo(ctx, stops, 0.03, 150, 330, droneFilter.frequency);

  /* ---------- Слой 3: медленный пэд-аккорд (A2 · E3 · A3 · C4) ---------- */
  const padFilter = ctx.createBiquadFilter();
  padFilter.type = "lowpass";
  padFilter.frequency.value = 750;
  const padGain = ctx.createGain();
  padGain.gain.value = 0.05;
  padFilter.connect(padGain).connect(master);
  [110, 164.81, 220, 261.63].forEach((f, i) => {
    const g = ctx.createGain();
    g.gain.value = 0.35;
    g.connect(padFilter);
    dspOsc(ctx, stops, "triangle", f, g, i * 4 - 6);
    dspLfo(ctx, stops, 0.017 + i * 0.009, 0.12, 0.55, g.gain);
  });

  /* ---------- Слой 4: суб-пульс (сердцебиение города) ---------- */
  const subGain = ctx.createGain();
  subGain.gain.value = 0.05;
  subGain.connect(master);
  dspOsc(ctx, stops, "sine", 27.5, subGain);
  dspLfo(ctx, stops, 0.24, 0.012, 0.06, subGain.gain);

  /* ---------- Слой 5: гром ---------- */
  const thunder = () => {
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer(ctx, 3.5);
    const f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.setValueAtTime(700, t);
    f.frequency.exponentialRampToValueAtTime(70, t + 2.6);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.2, t + 0.25);
    g.gain.exponentialRampToValueAtTime(0.015, t + 2.2);
    g.gain.linearRampToValueAtTime(0, t + 3.2);
    src.connect(f).connect(g).connect(master);
    src.start(t);
    src.stop(t + 3.4);
    timerSlot(2, thunder, 16000 + Math.random() * 22000);
  };
  timerSlot(2, thunder, 7000 + Math.random() * 9000);

  /* ---------- Слой тем страниц (A4): шина «music» ---------- */
  const music = createMusicLayer(ctx);
  music.setTheme(themeForPathname(initialPath));

  /* ---------- Слой 6: петля города (сессия 22) ----------
     Атмосферный сэмпл amb/ по разделу — второй слой под
     генеративным дождём/дроном. Кроссфейд при смене раздела,
     кэш буферов в amb-loops.ts. Загрузка ленивая — только у
     включивших «Эфир» (жест уже был —autoplay ок). */
  const cityGain = ctx.createGain();
  cityGain.gain.value = 0;
  cityGain.connect(master);
  let citySrc: AudioBufferSourceNode | null = null;
  let cityWanted = "";

  const setCityLoop = async (name: string) => {
    if (name === cityWanted) return;
    cityWanted = name;
    const buf = await loadLoop(ctx, name);
    // раздел сменили, пока файл грузился, или Эфир остановили
    if (!buf || dead || name !== cityWanted) return;
    const old = citySrc;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.connect(cityGain);
    src.start();
    citySrc = src;
    stops.push(() => {
      try {
        src.stop();
      } catch {
        /* already stopped */
      }
    });
    // кроссфейд: старую петлю вниз, новую — до рабочего уровня
    const t = ctx.currentTime;
    cityGain.gain.cancelScheduledValues(t);
    cityGain.gain.setValueAtTime(cityGain.gain.value, t);
    cityGain.gain.linearRampToValueAtTime(0, t + 1.2);
    cityGain.gain.setValueAtTime(0, t + 1.2);
    cityGain.gain.linearRampToValueAtTime(0.42, t + 3.0);
    fadeAfter(1300, () => {
      try {
        old?.stop();
      } catch {
        /* already stopped */
      }
    });
  };
  void setCityLoop(loopForPath(initialPath));

  /* ---------- Слой 7: радио «Спектра» (сессия 33) ----------
     Тихая помеха коротковолнового приёмника на страницах
     архива: band-шум через резонансный SVF с медленным
     дрейфом настройки + случайные чирпы (перенастройка).
     Синтез без файлов, включается маршрутом. */
  const radioGain = ctx.createGain();
  radioGain.gain.value = 0;
  radioGain.connect(master);
  const radioNoise = noiseSource(ctx, stops, noiseBuffer(ctx, 2.1));
  const radioFilter = ctx.createBiquadFilter();
  radioFilter.type = "bandpass";
  radioFilter.frequency.value = 2100;
  radioFilter.Q.value = 9;
  radioNoise.connect(radioFilter).connect(radioGain);
  dspLfo(ctx, stops, 0.13, 0.012, 0.05, radioGain.gain); // флаттер приёма
  const radioTimers = new Set<ReturnType<typeof setTimeout>>();
  let radioWanted = false;

  // Отложенные чирпы: Set с автоудалением по срабатыванию — раньше
  // отработавшие id копились в массиве до выключения радио (утечка
  // за длинную сессию с радио, аудит 2026-12-12, P2).
  const radioAfter = (ms: number, fn: () => void) => {
    const id = setTimeout(() => {
      radioTimers.delete(id);
      fn();
    }, ms);
    radioTimers.add(id);
  };

  const radioChirp = () => {
    if (dead || !radioWanted) return;
    const t = ctx.currentTime;
    const to = 900 + Math.random() * 3400;
    radioFilter.frequency.cancelScheduledValues(t);
    radioFilter.frequency.setValueAtTime(radioFilter.frequency.value, t);
    radioFilter.frequency.exponentialRampToValueAtTime(to, t + 0.5 + Math.random() * 1.2);
    radioAfter(2600 + Math.random() * 5200, radioChirp);
  };

  const setRadio = (on: boolean) => {
    if (on === radioWanted) return;
    radioWanted = on;
    const t = ctx.currentTime;
    radioGain.gain.cancelScheduledValues(t);
    radioGain.gain.setValueAtTime(radioGain.gain.value, t);
    radioGain.gain.linearRampToValueAtTime(on ? 0.5 : 0, t + 1.5);
    if (on) {
      radioAfter(800 + Math.random() * 1500, radioChirp);
    } else {
      radioTimers.forEach(clearTimeout);
      radioTimers.clear();
    }
  };
  setRadio(RADIO_PATHS.some((p) => initialPath.startsWith(p)));

  return {
    master,
    music,
    setCityLoop,
    setRadio,
    cleanup() {
      dead = true;
      timers.forEach(clearTimeout);
      oneShots.forEach(clearTimeout);
      radioTimers.forEach(clearTimeout);
      stops.forEach((s) => s());
      music.cleanup();
    },
  };
}

export function CyberAmbientButton() {
  const [playing, setPlaying] = useState(false);
  const [armed, setArmed] = useState(false); // pref «on», ждём первый жест
  const [supported, setSupported] = useState(true);
  /* с33: мьют мастера — чтение после гидратации (SSR-совпадение) */
  const [muted, setMutedState] = useState(false);
  /* с33: онбординг/подсказка «Эфира» — один раз на посетителя */
  const [hint, setHint] = useState<string | null>(null);
  /* с41: открытое мобильное меню глушит подсказку (событие site-chrome) */
  const [menuHidden, setMenuHidden] = useState(false);
  /* с33: EQ-бары ведёт реальный сигнал через masterAnalyser() */
  const barRefs = useRef<Array<HTMLElement | null>>([]);

  const dismissHint = () => {
    setHint(null);
    try {
      window.localStorage.setItem("daro-ether-hint", "done");
    } catch {
      /* приватный режим — покажем в следующий визит */
    }
  };
  const pathname = stripBasePath(usePathname());
  const engineRef = useRef<{
    ctx: AudioContext;
    master: GainNode;
    music: { setTheme: (id: ReturnType<typeof themeForPathname>) => void };
    setCityLoop: (name: string) => Promise<void>;
    setRadio: (on: boolean) => void;
    cleanup: () => void;
  } | null>(null);

  // A4: смена страницы — переключение музыкальной темы (кроссфейд);
  // сессия 22 — заодно петля города под новое разделение (кроссфейд);
  // сессия 33 — слой «радио Спектра» на маршрутах архива.
  useEffect(() => {
    engineRef.current?.music.setTheme(themeForPathname(pathname));
    void engineRef.current?.setCityLoop(loopForPath(pathname));
    engineRef.current?.setRadio(RADIO_PATHS.some((p) => pathname.startsWith(p)));
  }, [pathname]);

  // Предпочтение «Эфира» живёт в localStorage и известно только браузеру,
  // поэтому читаем его строго ПОСЛЕ гидратации. Чтение во время первого
  // рендера рвёт SSR-совпадение (сервер рисует VolumeX, клиент с «on» —
  // Volume2) и даёт hydration-ошибку. RAF-обёртка — устоявшийся в этом
  // файле приём: откладывает setState за пределы синхронного эффекта.
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      if (etherEnabled()) setArmed(true);
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setSupported(AUDIO_OK));
    return () => cancelAnimationFrame(raf);
  }, []);

  // с56 (аудит, слепое пятно E): отладочный доступ к аудио-ядру для
  // приёмочных тестов и консоли — window.__daroAudioDebug().
  // Только чтение: снимок состояния движка, ничего не создаёт и не будит.
  useEffect(() => {
    const w = window as unknown as { __daroAudioDebug?: () => AudioDebugInfo };
    w.__daroAudioDebug = audioDebugInfo;
    return () => {
      delete w.__daroAudioDebug;
    };
  }, []);

  // с33: мьют — состояние читаем только после гидратации
  useEffect(() => {
    const raf = requestAnimationFrame(() => setMutedState(isMuted()));
    return () => cancelAnimationFrame(raf);
  }, []);

  // с33: онбординг «Эфира» — один раз (daro-ether-hint), текст зависит
  // от состояния: pref «on» и ждём жеста → «кликните в любом месте»,
  // выключен → приглашение включить
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      try {
        if (window.localStorage.getItem("daro-ether-hint") === "done") return;
      } catch {
        return; // приватный режим — без подсказки
      }
      setHint(
        etherEnabled()
          ? "«Эфир» уже включён — оживёт на первом клике в любом месте страницы"
          : "Включите «Эфир» — дождь, город и голоса интерфейса; баланс — в микшере"
      );
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  // с42 (п. 18 аудита): подсказка не висит вечно — через 7 с сама
  // уходит и помечается «done» (показывается один раз на посетителя;
  // клик по кнопке «Эфира» или первый жест закрывают её раньше).
  useEffect(() => {
    if (!hint || menuHidden) return;
    const t = window.setTimeout(dismissHint, 7000);
    return () => window.clearTimeout(t);
  }, [hint, menuHidden]);

  // с41: шапка сообщает об открытом мобильном меню (daro:nav-menu) —
  // подсказка не висит поверх пунктов меню; слушатель только в
  // эффекте (SSR-правило), без localStorage — состояние локальное
  useEffect(() => {
    const onNavMenu = (e: Event) => {
      setMenuHidden((e as CustomEvent<{ open?: boolean }>).detail?.open === true);
    };
    window.addEventListener("daro:nav-menu", onNavMenu);
    return () => window.removeEventListener("daro:nav-menu", onNavMenu);
  }, []);

  // с33: EQ-бары — реальный сигнал мастер-шины, 4 полосы по 3 бина,
  // низ гула (до 12% спектра) пропускаем; без игры — CSS-анимация.
  // с45: при мьюте сигнал нулевой — цикл не нужен, rAF каждый кадр
  // читал спектр и писал стили впустую; бары гасим и не тикаем
  useEffect(() => {
    const bars = barRefs.current;
    if (muted) {
      bars.forEach((b) => b?.style.setProperty("--eq", "0"));
      return;
    }
    const an = playing ? masterAnalyser() : null;
    if (an && bars.length === 4) {
      const data = new Uint8Array(an.frequencyBinCount);
      let raf = 0;
      const tick = () => {
        // с54+: вкладка скрыта — цикл замирает (батарея телефона),
        // возврат на вкладку перезапускает по visibilitychange
        if (document.hidden) { raf = 0; return; }
        an.getByteFrequencyData(data);
        for (let i = 0; i < 4; i++) {
          let sum = 0;
          const start = Math.floor(data.length * 0.12) + i * 3;
          for (let j = 0; j < 3; j++) sum += data[start + j] ?? 0;
          bars[i]?.style.setProperty("--eq", (Math.min(1, sum / 3 / 170)).toFixed(2));
        }
        raf = requestAnimationFrame(tick);
      };
      const onVisibility = () => {
        if (!document.hidden && !raf) raf = requestAnimationFrame(tick);
      };
      document.addEventListener("visibilitychange", onVisibility);
      tick();
      return () => {
        document.removeEventListener("visibilitychange", onVisibility);
        cancelAnimationFrame(raf);
        bars.forEach((b) => b?.style.setProperty("--eq", "0"));
      };
    }
  }, [playing, muted]);

  // Восстановление включённого «Эфира» с прошлого визита: браузеры
  // запрещают автозапуск звука, поэтому стартуем на первом жесте.
  useEffect(() => {
    if (!armed) return;
    const startOnGesture = () => {
      if (engineRef.current) return;
      const ac = ensureAudioContext();
      if (!ac) return;
      const engine = createEngine(ac, stripBasePath(window.location.pathname));
      engineRef.current = { ctx: ac, ...engine };
      void ac.resume();
      setPlaying(true);
      setArmed(false);
      dismissHint(); // подсказка отработала — не показываем снова
      notifyEtherStarted();
    };
    window.addEventListener("pointerdown", startOnGesture, { once: true });
    window.addEventListener("keydown", startOnGesture, { once: true });
    return () => {
      window.removeEventListener("pointerdown", startOnGesture);
      window.removeEventListener("keydown", startOnGesture);
    };
  }, [armed]);

  useEffect(
    () => () => {
      // С A1 контекст общий (ядро) — НЕ закрываем его при размонтировании,
      // только останавливаем источники эмбиента.
      engineRef.current?.cleanup();
      engineRef.current = null;
    },
    []
  );

  const stop = useCallback(() => {
    const e = engineRef.current;
    if (!e) return;
    engineRef.current = null;
    const { ctx, master, cleanup } = e;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
    master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.7);
    // С A1 контекст общий — не закрываем: он обслуживает шины и SFX.
    setTimeout(cleanup, 800);
  }, []);

  const toggle = useCallback(() => {
    if (engineRef.current) {
      stop();
      setPlaying(false);
      setEtherEnabled(false);
      return;
    }
    const ctx = ensureAudioContext();
    if (!ctx) return;
    const engine = createEngine(ctx, stripBasePath(window.location.pathname));
    engineRef.current = { ctx, ...engine };
    ctx.resume().catch(() => undefined);
    setPlaying(true);
    setArmed(false);
    setEtherEnabled(true);
  }, [stop]);

  const label = playing
    ? "Эфир"
    : armed
      ? "Эфир…"
      : "Эфир OFF";

  // --- Микшер громкости (A2): ползунки шин ядра ---
  const [mixerOpen, setMixerOpen] = useState(false);
  const [vols, setVols] = useState<Record<VolumeKey, number>>(VOL_DEFAULTS);
  // Темп тиков hero-машинки (п.49): читаем при открытии микшера,
  // пишем по клику — драйвер подхватывает на лету
  const [tempo, setTempo] = useState<TypeTempo>("mid");
  const mixerRef = useRef<HTMLDivElement | null>(null);

  const openMixer = () => {
    // Чтение localStorage — только по клику (после гидратации), SSR не страдает.
    setVols({
      master: getVolume("master"),
      ambience: getVolume("ambience"),
      music: getVolume("music"),
      ui: getVolume("ui"),
    });
    setTempo(getTypeTempo());
    setMixerOpen(true);
    if (hint) dismissHint(); // подсказка уступает место микшеру
  };

  useEffect(() => {
    if (!mixerOpen) return;
    const onDown = (e: PointerEvent) => {
      if (mixerRef.current && !mixerRef.current.contains(e.target as Node)) {
        setMixerOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMixerOpen(false);
    };
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [mixerOpen]);

  // --- Ночной пресет «Эфира» (п.59, с50): тише и мягче «после полуночи».
  // На монтировании — если data-night уже стоит (boot-скрипт), пресет
  // применяется к не тронутым вручную ручкам. Этап 3 добавит переключатель,
  // который будет дергать событие daro:night-change — пресет применяется
  // на лету, без перезагрузки.
  useEffect(() => {
    const isNight = () =>
      document.documentElement.getAttribute("data-night") === "1";
    // Бут-применение без setState: пресет пишется в storage/движок,
    // openMixer перечитывает значения из storage при каждом открытии.
    if (isNight()) applyNightPreset();
    // setState в колбэке события — допустимо (внешняя система -> состояние)
    const onNightChange = () => {
      setVols(isNight() ? applyNightPreset() : applyDayPreset());
    };
    window.addEventListener("daro:night-change", onNightChange);
    return () => window.removeEventListener("daro:night-change", onNightChange);
  }, []);

  const changeVol = (key: VolumeKey, raw: string) => {
    const v = Number(raw) / 100;
    setVolume(key, v);
    markVolumeTouched(key); // п.59: ручка тронута вручную — ночной пресет её не тронет
    setVols((prev) => ({ ...prev, [key]: v }));
    // тик отклика на движение ползунка: type-soft c троттлингом 45 мс —
    // драг не превращается в треск; молчит при выключенном «Эфире»
    sfx("type", { hard: false });
  };

  return (
    <div className="relative" ref={mixerRef}>
      <div className="inline-flex items-stretch chamfer-clip">
        <button
          type="button"
          onClick={toggle}
          disabled={!supported}
          data-playing={playing}
          aria-pressed={playing}
          aria-label={
            playing
              ? "Эфир — выключить атмосферный звук"
              : armed
                ? "Эфир… — звук оживёт при первом клике на странице"
                : "Эфир OFF — включить атмосферный звук"
          }
          title={
            playing
              ? "Атмосферный звук: ВКЛ (дождь · дрон · гром · звуки интерфейса)"
              : armed
                ? "«Эфир» включён — оживёт при первом клике на странице"
                : "Атмосферный звук: ВЫКЛ — включить дарк-эмбиент и звуки интерфейса"
          }
          className={`group hud-btn hud-btn-cyan touch-44 inline-flex h-10 items-center gap-2 px-2 font-mono-cyber text-[10px] uppercase tracking-[0.2em] sm:px-3 ${
            playing
              ? "neon-border-cyan text-[var(--neon-cyan)]"
              : "border border-white/15 text-white/50 hover:text-white/80"
          } disabled:opacity-40`}
        >
          {playing || armed ? (
            <>
              {/* с54+: иконка вещания — отличает «Эфир» от мьюта (VolumeX),
                  на мобильном обе раньше выглядели одинаково */}
              <Radio className={`h-4 w-4 ${playing ? "text-[var(--neon-cyan)]" : ""}`} aria-hidden />
              <span
                className={`eq-bars hidden xl:inline-flex ${playing ? "eq-live" : ""}`}
                aria-hidden
              >
                <i ref={(el) => { barRefs.current[0] = el; }} />
                <i ref={(el) => { barRefs.current[1] = el; }} />
                <i ref={(el) => { barRefs.current[2] = el; }} />
                <i ref={(el) => { barRefs.current[3] = el; }} />
              </span>
              {/* подпись — только на xl+: на lg экономим место шапки */}
              <span className="hidden xl:inline">{label}</span>
            </>
          ) : (
            <>
              <Radio className="h-4 w-4" aria-hidden />
              <span className="hidden xl:inline">Эфир OFF</span>
            </>
          )}
        </button>
        {/* с33: мьют всего звука одним кликом — ползунки сохраняются */}
        <button
          type="button"
          onClick={() => {
            const next = !muted;
            setMuted(next);
            setMutedState(next);
            sfx("click");
          }}
          disabled={!supported}
          aria-pressed={muted}
          aria-label={muted ? "Снять мьют — вернуть звук" : "Мьют — заглушить весь звук"}
          title={
            muted
              ? "Звук заглушён (мьют) — вернуть"
              : "Мьют: заглушить всё, не трогая ползунки"
          }
          className={`hud-btn hud-btn-cyan touch-44 inline-flex h-10 w-9 items-center justify-center border border-l-0 font-mono-cyber sm:w-10 ${
            muted
              ? "neon-border-cyan border-l-0 text-[var(--neon-cyan)]"
              : "border-white/15 text-white/50 hover:text-white/80"
          } disabled:opacity-40`}
        >
          {muted ? <VolumeX className="h-3.5 w-3.5" aria-hidden /> : <Volume2 className="h-3.5 w-3.5" aria-hidden />}
        </button>
        <button
          type="button"
          onClick={() => (mixerOpen ? setMixerOpen(false) : openMixer())}
          disabled={!supported}
          aria-expanded={mixerOpen}
          aria-label="Открыть микшер громкости «Эфира»"
          title="Микшер: общая громкость и баланс слоёв"
          className={`hud-btn hud-btn-cyan touch-44 inline-flex h-10 w-9 items-center justify-center border border-l-0 font-mono-cyber sm:w-10 ${
            mixerOpen
              ? "neon-border-cyan border-l-0 text-[var(--neon-cyan)]"
              : "border-white/15 text-white/50 hover:text-white/80"
          } disabled:opacity-40`}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden />
        </button>
      </div>

      {/* с33: онбординг/подсказка — один раз, до первого включения.
          с41: на мобильном — фиксированная полоса ПОД шапкой (64px + 8px),
          не поверх hero и меню; на sm+ — прежняя панель под кнопкой.
          Глушится при открытом мобильном меню (menuHidden). */}
      {hint && !mixerOpen && !menuHidden && (
        <div
          role="status"
          className="chamfer-panel chamfer-hint fixed inset-x-3 top-[4.5rem] z-40 flex items-start gap-2 px-3 py-2 backdrop-blur-sm sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:z-50 sm:mt-2 sm:max-w-72"
        >
          <span className="font-mono-cyber text-[10px] uppercase leading-relaxed tracking-[0.15em] text-white/70">
            {hint}
          </span>
          <button
            type="button"
            onClick={dismissHint}
            aria-label="Скрыть подсказку"
            className="touch-44-xl relative mt-0.5 shrink-0 text-white/40 transition-colors hover:text-white/80"
          >
            <X className="h-3 w-3" aria-hidden />
          </button>
        </div>
      )}

      {mixerOpen && (
        <div
          role="group"
          aria-label="Микшер громкости"
          className="absolute right-0 top-full z-50 mt-2 w-64 border border-[rgba(0,240,255,0.35)] bg-black/95 p-4 shadow-[0_0_30px_rgba(0,240,255,0.15)] backdrop-blur-sm"
        >
          <div className="mb-3 flex items-center justify-between">
            <span className="neon-cyan font-mono-cyber text-[10px] uppercase tracking-[0.25em]">
              Микшер эфира
            </span>
            {/* с37: мьют невидим в ползунках — показываем бейдж явно */}
            {muted && (
              <span
                data-muted="true"
                className="font-mono-cyber text-[9px] uppercase tracking-[0.2em] text-[var(--neon-cyan)]"
              >
                · мьют
              </span>
            )}
            <button
              type="button"
              onClick={() => setMixerOpen(false)}
              aria-label="Закрыть микшер"
              className="text-white/40 transition-colors hover:text-white/80"
            >
              <X className="h-3.5 w-3.5" aria-hidden />
            </button>
          </div>
          {(
            [
              ["master", "Общая"],
              ["ambience", "Дождь и город"],
              ["music", "Темы страниц"],
              ["ui", "Интерфейс"],
            ] as Array<[VolumeKey, string]>
          ).map(([key, rowLabel]) => (
            <label key={key} className="mb-3 block last:mb-0">
              <span className="font-mono-cyber flex items-baseline justify-between text-[10px] uppercase tracking-[0.2em] text-white/60">
                {rowLabel}
                <span className="neon-cyan">{Math.round(vols[key] * 100)}%</span>
              </span>
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={Math.round(vols[key] * 100)}
                onChange={(e) => changeVol(key, e.target.value)}
                aria-label={`Громкость: ${rowLabel}`}
                className="daro-slider mt-1"
              />
            </label>
          ))}
          <div className="mt-3 border-t border-white/10 pt-3">
            <span className="font-mono-cyber block text-[10px] uppercase tracking-[0.2em] text-white/60">
              Темп тиков машинки
            </span>
            <div className="mt-1.5 grid grid-cols-3 gap-1">
              {(
                [
                  ["slow", "Медленно"],
                  ["mid", "Средне"],
                  ["fast", "Быстро"],
                ] as Array<[TypeTempo, string]>
              ).map(([value, btnLabel]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => {
                    setTypeTempo(value);
                    setTempo(value);
                    previewTempo(value); // пробный залп: вкус п.49 сразу
                  }}
                  aria-pressed={tempo === value}
                  title={`Печать строки терминала на главной: ${btnLabel.toLowerCase()}`}
                  className={`border px-1 py-1.5 font-mono-cyber text-[9px] uppercase tracking-[0.15em] transition-colors ${
                    tempo === value
                      ? "neon-border-cyan text-[var(--neon-cyan)]"
                      : "border-white/15 text-white/50 hover:text-white/80"
                  }`}
                >
                  {btnLabel}
                </button>
              ))}
            </div>
            <p className="font-mono-cyber mt-2 text-[9px] uppercase tracking-[0.2em] text-white/30">
              Слышно на главной, пока играет «Эфир»
            </p>
          </div>
          <p className="font-mono-cyber mt-3 text-[9px] uppercase tracking-[0.2em] text-white/30">
            Настройки запоминаются в браузере
          </p>
        </div>
      )}
    </div>
  );
}
