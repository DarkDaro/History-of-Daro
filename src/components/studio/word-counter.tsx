"use client";

import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { Target } from "lucide-react";
import { sfx } from "@/lib/sfx";
import {
  readRaw,
  saveStore,
  studioNotify,
  studioSubscribe,
  type ChapterEntry,
} from "@/lib/studio-store";

/* ============================================================
   П. 37 — Счётчик слов и стрик: дневной лог объёма, цель на
   день/неделю, прогресс по томам. Данные — localStorage:
   «daro:studio:words» (лог {дата: слова}), «daro:studio:goals»
   (цели), объём томов берётся из трекера глав (п. 36).
   ============================================================ */

const LOG_KEY = "daro:studio:words";
const GOALS_KEY = "daro:studio:goals";
const TRACKER_KEY = "daro:studio:chapters";

interface WordLog {
  [date: string]: number;
}

interface Goals {
  day: number;
  week: number;
}

const DEFAULT_GOALS: Goals = { day: 500, week: 3500 };

const fmt = (n: number) => n.toLocaleString("ru-RU");
const today = () => new Date().toISOString().slice(0, 10);

/** Последние n дат, включая сегодня (для недельной цели и стрика). */
function lastDays(n: number): string[] {
  const out: string[] = [];
  const d = new Date();
  for (let i = 0; i < n; i++) {
    out.push(d.toISOString().slice(0, 10));
    d.setDate(d.getDate() - 1);
  }
  return out;
}

export function WordCounter() {
  const logRaw = useSyncExternalStore(
    studioSubscribe,
    () => readRaw(LOG_KEY),
    () => null,
  );
  const trackerRaw = useSyncExternalStore(
    studioSubscribe,
    () => readRaw(TRACKER_KEY),
    () => null,
  );
  const goalsRaw = useSyncExternalStore(
    studioSubscribe,
    () => readRaw(GOALS_KEY),
    () => null,
  );

  const log = useMemo<WordLog>(() => {
    if (!logRaw) return {};
    try {
      return JSON.parse(logRaw) as WordLog;
    } catch {
      return {};
    }
  }, [logRaw]);

  const goals = useMemo<Goals>(() => {
    if (!goalsRaw) return DEFAULT_GOALS;
    try {
      const parsed = JSON.parse(goalsRaw) as Partial<Goals>;
      return {
        day: Math.max(1, parsed.day || DEFAULT_GOALS.day),
        week: Math.max(1, parsed.week || DEFAULT_GOALS.week),
      };
    } catch {
      return DEFAULT_GOALS;
    }
  }, [goalsRaw]);

  const [date, setDate] = useState(today());
  const [input, setInput] = useState("");

  const setGoals = useCallback((next: Partial<Goals>) => {
    const current = (() => {
      try {
        return JSON.parse(readRaw(GOALS_KEY) ?? "{}") as Partial<Goals>;
      } catch {
        return {};
      }
    })();
    saveStore(GOALS_KEY, { ...DEFAULT_GOALS, ...current, ...next });
    studioNotify();
  }, []);

  const addWords = () => {
    const delta = Math.round(Number(input) || 0);
    if (!delta) return;
    const merged = { ...log, [date]: Math.max(0, (log[date] ?? 0) + delta) };
    saveStore(LOG_KEY, merged);
    studioNotify();
    sfx("confirm");
    setInput("");
  };

  // Прогресс: неделя = последние 7 дней; стрик = непрерывные дни >= дневной цели.
  const weekDays = useMemo(() => lastDays(7), []);
  const weekSum = weekDays.reduce((acc, d) => acc + (log[d] ?? 0), 0);
  const streak = useMemo(() => {
    let count = 0;
    for (const d of weekDays) {
      if ((log[d] ?? 0) >= goals.day) count++;
      else break;
    }
    return count;
  }, [log, goals.day, weekDays]);

  // Прогресс по томам — из трекера глав (п. 36).
  const perVolume = useMemo(() => {
    if (!trackerRaw) return [];
    try {
      const rows = JSON.parse(trackerRaw) as ChapterEntry[];
      const map = new Map<string, number>();
      for (const r of rows) {
        map.set(r.volume, (map.get(r.volume) ?? 0) + (r.words || 0));
      }
      return Array.from(map.entries());
    } catch {
      return [];
    }
  }, [trackerRaw]);

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="relative border border-white/10 bg-black/50 p-4 text-center">
          <p className="font-mono-cyber text-[10px] uppercase tracking-[0.25em] text-white/40">Сегодня</p>
          <p className="mt-2 text-2xl font-semibold text-white">{fmt(log[today()] ?? 0)}</p>
          <p className="font-mono-cyber mt-1 text-[10px] text-white/40">цель дня: {fmt(goals.day)}</p>
        </div>
        <div className="relative border border-white/10 bg-black/50 p-4 text-center">
          <p className="font-mono-cyber text-[10px] uppercase tracking-[0.25em] text-white/40">Неделя</p>
          <p className="mt-2 text-2xl font-semibold text-[var(--neon-cyan)]">{fmt(weekSum)}</p>
          <div className="mx-auto mt-2 h-1.5 w-3/4 bg-white/10">
            <div
              className="h-full bg-[var(--neon-cyan)] transition-all"
              style={{ width: `${Math.min(100, (weekSum / goals.week) * 100)}%` }}
              role="progressbar"
              aria-valuenow={weekSum}
              aria-valuemin={0}
              aria-valuemax={goals.week}
              aria-label="Прогресс недельной цели"
            />
          </div>
          <p className="font-mono-cyber mt-1 text-[10px] text-white/40">цель недели: {fmt(goals.week)}</p>
        </div>
        <div className="relative border border-white/10 bg-black/50 p-4 text-center">
          <p className="font-mono-cyber text-[10px] uppercase tracking-[0.25em] text-white/40">Стрик</p>
          <p className="mt-2 text-2xl font-semibold text-[var(--neon-magenta)]">
            {streak} {streak === 1 ? "день" : streak >= 2 && streak <= 4 ? "дня" : "дней"}
          </p>
          <p className="font-mono-cyber mt-1 text-[10px] text-white/40">дни с объёмом ≥ {fmt(goals.day)}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <label className="font-mono-cyber text-[10px] uppercase tracking-[0.2em] text-white/40">
          Дата
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="mt-1 block border border-white/15 bg-black/60 px-2 py-1.5 text-xs text-white outline-none focus:border-[var(--neon-cyan)]"
          />
        </label>
        <label className="font-mono-cyber text-[10px] uppercase tracking-[0.2em] text-white/40">
          Объём (слов)
          <input
            type="number"
            min={0}
            value={input}
            placeholder="0"
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addWords()}
            className="mt-1 block w-32 border border-white/15 bg-black/60 px-2 py-1.5 text-xs text-white outline-none focus:border-[var(--neon-cyan)]"
            aria-label="Объём за день"
          />
        </label>
        <button
          type="button"
          onClick={addWords}
          className="font-mono-cyber border border-[var(--neon-cyan)]/60 bg-[var(--neon-cyan)]/10 px-4 py-2 text-xs uppercase tracking-[0.2em] text-[var(--neon-cyan)] transition-colors hover:bg-[var(--neon-cyan)]/20"
        >
          Записать
        </button>
        <div className="ml-auto flex items-center gap-3">
          <Target className="h-4 w-4 text-white/30" aria-hidden />
          <label className="font-mono-cyber text-[10px] text-white/40">
            день
            <input
              type="number"
              min={1}
              value={goals.day}
              onChange={(e) => setGoals({ day: Math.max(1, Number(e.target.value) || 1) })}
              className="ml-1 w-20 border border-white/15 bg-black/60 px-2 py-1 text-right text-xs text-white outline-none focus:border-[var(--neon-cyan)]"
              aria-label="Цель на день"
            />
          </label>
          <label className="font-mono-cyber text-[10px] text-white/40">
            неделя
            <input
              type="number"
              min={1}
              value={goals.week}
              onChange={(e) => setGoals({ week: Math.max(1, Number(e.target.value) || 1) })}
              className="ml-1 w-24 border border-white/15 bg-black/60 px-2 py-1 text-right text-xs text-white outline-none focus:border-[var(--neon-cyan)]"
              aria-label="Цель на неделю"
            />
          </label>
        </div>
      </div>

      {perVolume.length > 0 && (
        <div>
          <p className="font-mono-cyber mb-3 text-[10px] uppercase tracking-[0.3em] text-[var(--neon-magenta)]">
            Объём по томам — из трекера глав
          </p>
          <ul className="space-y-2">
            {perVolume.map(([volume, words]) => (
              <li key={volume} className="flex items-center gap-3 text-sm">
                <span className="w-56 shrink-0 truncate text-white/70">{volume}</span>
                <div className="h-2 flex-1 bg-white/10">
                  <div
                    className="h-full bg-[var(--neon-magenta)]"
                    style={{
                      width: `${Math.min(100, (words / Math.max(...perVolume.map(([, w]) => w))) * 100)}%`,
                    }}
                  />
                </div>
                <span className="font-mono-cyber w-28 text-right text-[11px] text-white/50">
                  {fmt(words)} слов
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
