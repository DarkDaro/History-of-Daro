"use client";

import { useCallback, useRef, useState } from "react";
import { Play, Square, Shuffle, Volume2 } from "lucide-react";
import { asset } from "@/content/shared";
import { busInput, ensureAudioContext } from "@/lib/audio-engine";
import { SFX_CATALOG, SFX_CATS, type SfxCat, type SfxEntry } from "@/lib/sfx-catalog";

/* ============================================================
   Витрина звукового пака (страница /sounds, сессия 22).

   Каждая карточка — сэмпл из public/sfx: клик играет его прямо
   в браузере. Это витрина-стенд: воспроизведение происходит
   только по явному клику на кнопку (жест пользователя, как
   требует autoplay-политика браузеров) и НЕ включает «Эфир» —
   фоновые звуки сайта остаются opt-in, как и раньше.

   Технично: буферы декодируются один раз и кэшируются; вывод —
   в шину «ui» аудио-ядра, так что ползунок «Интерфейс» микшера
   «Эфира» управляет громкостью витрины тоже. Повторный клик по
   играющей карточке останавливает её; «Стоп» гасит всё сразу.
   ============================================================ */

type PlayState = { file: string; since: number };

export function SoundsBoard() {
  const [playing, setPlaying] = useState<PlayState | null>(null);
  const [durations, setDurations] = useState<Record<string, number>>({});
  const sourcesRef = useRef<AudioBufferSourceNode[]>([]);
  const bufferCache = useRef<Map<string, AudioBuffer>>(new Map());

  const stopAll = useCallback(() => {
    sourcesRef.current.forEach((s) => {
      try {
        s.onended = null;
        s.stop();
      } catch {
        /* уже остановлен */
      }
    });
    sourcesRef.current = [];
    setPlaying(null);
  }, []);

  const toggle = useCallback(
    async (entry: SfxEntry) => {
      // витрина играет только по клику — это и есть жест пользователя
      if (playing?.file === entry.file) {
        stopAll();
        return;
      }
      stopAll();
      const ac = ensureAudioContext();
      if (!ac) return;
      await ac.resume().catch(() => undefined);

      const url = asset(entry.file);
      let buf = bufferCache.current.get(url);
      if (!buf) {
        try {
          const res = await fetch(url);
          if (!res.ok) throw new Error(String(res.status));
          buf = await ac.decodeAudioData(await res.arrayBuffer());
          bufferCache.current.set(url, buf);
        } catch {
          return; // offline / 404 — молча, витрина не критична
        }
      }
      // длительность показываем и при повторном воспроизведении из кэша
      setDurations((prev) =>
        prev[entry.file] === buf!.duration ? prev : { ...prev, [entry.file]: buf!.duration }
      );

      const src = ac.createBufferSource();
      src.buffer = buf;
      const g = ac.createGain();
      g.gain.value = 0.9;
      src.connect(g).connect(busInput("ui", ac));
      src.onended = () => {
        sourcesRef.current = sourcesRef.current.filter((s) => s !== src);
        setPlaying((cur) => (cur?.file === entry.file ? null : cur));
      };
      src.start();
      sourcesRef.current.push(src);
      setPlaying({ file: entry.file, since: Date.now() });
    },
    [playing, stopAll]
  );

  const playRandom = useCallback(() => {
    const pool = SFX_CATALOG.filter((e) => e.file !== playing?.file);
    if (pool.length > 0) void toggle(pool[Math.floor(Math.random() * pool.length)]);
  }, [playing, toggle]);

  const cats = Object.keys(SFX_CATS) as SfxCat[];

  return (
    <div>
      {/* панель управления витриной */}
      <div className="mb-8 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={playRandom}
          className="btn-beam inline-flex min-h-[44px] items-center gap-2 border border-[var(--neon-magenta)]/45 bg-black/50 px-5 py-2.5 font-mono-cyber text-[11px] uppercase tracking-[0.25em] text-white/80 transition-colors hover:border-[var(--neon-magenta)] hover:text-white"
        >
          <Shuffle className="h-4 w-4" aria-hidden />
          Случайный звук
        </button>
        <button
          type="button"
          onClick={stopAll}
          disabled={!playing}
          className="inline-flex min-h-[44px] items-center gap-2 border border-white/15 bg-black/50 px-5 py-2.5 font-mono-cyber text-[11px] uppercase tracking-[0.25em] text-white/60 transition-colors hover:text-white disabled:opacity-40"
        >
          <Square className="h-4 w-4" aria-hidden />
          Стоп
        </button>
        <span className="font-mono-cyber text-[10px] uppercase tracking-[0.2em] text-white/35">
          {playing ? "играет…" : "выбери звук и кликни"}
        </span>
      </div>

      {cats.map((cat) => (
        <section key={cat} className="mb-10 last:mb-0">
          <h2 className="font-mono-cyber mb-4 flex items-center gap-3 text-[11px] uppercase tracking-[0.3em] text-white/50">
            <Volume2 className="h-4 w-4 text-[var(--neon-cyan)]" aria-hidden />
            {SFX_CATS[cat]}
            <span aria-hidden className="h-px flex-1 bg-white/10" />
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {SFX_CATALOG.filter((e) => e.cat === cat).map((entry) => {
              const isPlaying = playing?.file === entry.file;
              const dur = durations[entry.file];
              return (
                <button
                  key={entry.file}
                  type="button"
                  data-sfx-btn={entry.file}
                  data-playing={isPlaying || undefined}
                  onClick={() => void toggle(entry)}
                  className={`group flex min-h-[44px] items-center gap-3 border bg-black/50 px-4 py-3 text-left transition-colors ${
                    isPlaying
                      ? "neon-border-cyan text-[var(--neon-cyan)]"
                      : "border-white/15 text-white/75 hover:border-[var(--neon-cyan)]/50 hover:text-white"
                  }`}
                  aria-pressed={isPlaying}
                >
                  <span
                    aria-hidden
                    className={`flex h-8 w-8 shrink-0 items-center justify-center border ${
                      isPlaying
                        ? "border-[var(--neon-cyan)]/60"
                        : "border-white/15 group-hover:border-[var(--neon-cyan)]/40"
                    }`}
                  >
                    {isPlaying ? (
                      <Square className="h-3.5 w-3.5" aria-hidden />
                    ) : (
                      <Play className="h-3.5 w-3.5" aria-hidden />
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm leading-snug">{entry.title}</span>
                    <span className="font-mono-cyber block truncate text-[9px] uppercase tracking-[0.15em] text-white/35">
                      {entry.file.replace("/sfx/", "").replace(/\.(wav|mp3)$/, "")}
                      {dur ? ` · ${dur.toFixed(1)} с` : ""}
                      {entry.note ? ` · ${entry.note}` : ""}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      ))}

      <p className="font-mono-cyber mt-10 border-t border-white/10 pt-5 text-[10px] uppercase leading-relaxed tracking-[0.15em] text-white/35">
        На сайте эти звуки играют только у включивших «Эфир» (кнопка в шапке) —
        витрина не включает его сама. Громкость витрины — ползунок «Интерфейс»
        в микшере «Эфира». Сэмплы: Mixkit, свободная лицензия; полная атрибуция —{" "}
        <a href={asset("/sfx/CREDITS.md")} className="text-[var(--neon-cyan)] hover:underline">
          sfx/CREDITS.md
        </a>
        .
      </p>
    </div>
  );
}
