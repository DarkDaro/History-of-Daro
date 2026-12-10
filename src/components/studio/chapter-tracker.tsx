"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { Plus, RotateCw, Trash2 } from "lucide-react";
import { sfx } from "@/lib/sfx";
import { BOOKS } from "@/lib/content";
import {
  STATUS_LABEL,
  STATUS_ORDER,
  readRaw,
  saveStore,
  studioNotify,
  studioSubscribe,
  type ChapterEntry,
  type ChapterStatus,
} from "@/lib/studio-store";

/* ============================================================
   П. 36 — Трекер глав: статусы томов и глав (черновик →
   редактура → выложено), объём, дедлайны. Данные —
   localStorage «daro:studio:chapters»; при первом входе
   предзаполняется актами томов из канона BOOKS.
   ============================================================ */

const KEY = "daro:studio:chapters";

/** Активная заливка статуса — цвет + фон. */
const STATUS_STYLE: Record<ChapterStatus, string> = {
  draft: "border-white/25 text-white/60",
  edit: "border-[var(--neon-amber)]/60 bg-[var(--neon-amber)]/10 text-[var(--neon-amber)]",
  done: "border-[var(--neon-cyan)]/60 bg-[var(--neon-cyan)]/10 text-[var(--neon-cyan)]",
};

function seed(): ChapterEntry[] {
  const out: ChapterEntry[] = [];
  for (const book of BOOKS) {
    for (const act of book.acts ?? []) {
      out.push({
        id: `${book.slug}-${act.title}`,
        volume: `${book.volume} · ${book.title}`,
        title: act.title,
        status: "draft",
        words: 0,
        deadline: "",
      });
    }
  }
  return out;
}

export function ChapterTracker() {
  const raw = useSyncExternalStore(
    studioSubscribe,
    () => readRaw(KEY),
    () => null,
  );

  // Снапшот — сырая строка JSON, разбор через useMemo (стабильность).
  const entries = useMemo<ChapterEntry[]>(() => {
    if (raw === null) return seed();
    try {
      const parsed = JSON.parse(raw) as ChapterEntry[];
      return Array.isArray(parsed) ? parsed : seed();
    } catch {
      return seed();
    }
  }, [raw]);

  const update = useCallback(
    (next: ChapterEntry[]) => {
      saveStore(KEY, next);
      studioNotify();
    },
    [],
  );

  const volumes = useMemo(() => {
    const map = new Map<string, ChapterEntry[]>();
    for (const e of entries) {
      const list = map.get(e.volume) ?? [];
      list.push(e);
      map.set(e.volume, list);
    }
    return map;
  }, [entries]);

  

  const counts = STATUS_ORDER.map(
    (s) => entries.filter((e) => e.status === s).length,
  );
  const totalWords = entries.reduce((acc, e) => acc + (e.words || 0), 0);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono-cyber text-[11px] uppercase tracking-[0.2em] text-white/50">
        {STATUS_ORDER.map((s, i) => (
          <span key={s} className={counts[i] ? STATUS_STYLE[s].split(" ").pop() : ""}>
            {STATUS_LABEL[s]}: {counts[i]}
          </span>
        ))}
        <span className="text-white/50">Объём: {totalWords.toLocaleString("ru-RU")} слов</span>
        <button
          type="button"
          onClick={() => {
            sfx("click");
            update([
              ...entries,
              {
                id: `row-${Date.now()}`,
                volume: "Вне томов",
                title: "Новая глава",
                status: "draft",
                words: 0,
                deadline: "",
              },
            ]);
          }}
          className="ml-auto flex items-center gap-1 border border-[var(--neon-cyan)]/50 px-3 py-1 text-[var(--neon-cyan)] transition-colors hover:bg-[var(--neon-cyan)]/10"
        >
          <Plus className="h-3 w-3" aria-hidden /> Глава
        </button>
      </div>

      {Array.from(volumes.entries()).map(([volume, rows]) => (
        <fieldset key={volume} className="mb-8">
          <legend className="font-mono-cyber mb-3 text-[10px] uppercase tracking-[0.3em] text-[var(--neon-magenta)]">
            {volume}
          </legend>
          <ul className="space-y-2">
            {rows.map((row, idx) => {
              const next = () => {
                const order = STATUS_ORDER.indexOf(row.status);
                const status = STATUS_ORDER[(order + 1) % STATUS_ORDER.length];
                sfx(status === "done" ? "confirm" : "click");
                update(entries.map((e) => (e.id === row.id ? { ...e, status } : e)));
              };
              return (
                <li
                  key={row.id}
                  className="flex flex-wrap items-center gap-x-3 gap-y-2 border border-white/10 bg-black/40 px-3 py-2"
                >
                  <span className="font-mono-cyber text-[10px] text-white/30">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <input
                    value={row.title}
                    onChange={(e) =>
                      update(
                        entries.map((it) =>
                          it.id === row.id ? { ...it, title: e.target.value } : it,
                        ),
                      )
                    }
                    className="min-w-40 flex-1 border border-transparent bg-transparent text-sm text-white outline-none focus:border-white/20"
                    aria-label="Название главы"
                  />
                  <button
                    type="button"
                    onClick={next}
                    title="Сменить статус"
                    className={`font-mono-cyber flex items-center gap-1 border px-2 py-1 text-[10px] uppercase tracking-[0.15em] transition-colors ${STATUS_STYLE[row.status]}`}
                  >
                    <RotateCw className="h-3 w-3" aria-hidden /> {STATUS_LABEL[row.status]}
                  </button>
                  <label className="font-mono-cyber flex items-center gap-1 text-[10px] text-white/40">
                    слов
                    <input
                      type="number"
                      min={0}
                      value={row.words || ""}
                      placeholder="0"
                      onChange={(e) =>
                        update(
                          entries.map((it) =>
                            it.id === row.id
                              ? { ...it, words: Math.max(0, Number(e.target.value) || 0) }
                              : it,
                          ),
                        )
                      }
                      className="w-20 border border-white/15 bg-black/60 px-2 py-1 text-right text-xs text-white outline-none focus:border-[var(--neon-cyan)]"
                      aria-label="Объём в словах"
                    />
                  </label>
                  <input
                    type="date"
                    value={row.deadline}
                    onChange={(e) =>
                      update(
                        entries.map((it) =>
                          it.id === row.id ? { ...it, deadline: e.target.value } : it,
                        ),
                      )
                    }
                    className="font-mono-cyber border border-white/15 bg-black/60 px-2 py-1 text-xs text-white/70 outline-none focus:border-[var(--neon-cyan)]"
                    aria-label="Дедлайн"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      sfx("deny");
                      update(entries.filter((it) => it.id !== row.id));
                    }}
                    title="Убрать строку"
                    className="text-white/30 transition-colors hover:text-[var(--neon-magenta)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden />
                    <span className="sr-only">Убрать главу</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </fieldset>
      ))}
    </div>
  );
}
