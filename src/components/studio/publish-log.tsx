"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { Check, Plus, Trash2 } from "lucide-react";
import { sfx } from "@/lib/sfx";
import {
  readRaw,
  saveStore,
  studioNotify,
  studioSubscribe,
} from "@/lib/studio-store";

/* ============================================================
   П. 38 — Журнал публикаций: чеклист «выложил главу»
   (AUTHOR-GUIDE 5.8: фрагмент → OG → RSS → sitemap → коммит)
   с датами. Данные — localStorage «daro:studio:publisher».
   ============================================================ */

const KEY = "daro:studio:publisher";

/** Шаги выхода главы — по AUTHOR-GUIDE 5.8 (порядок важен). */
const STEPS = [
  "Фрагмент добавлен в excerpts.ts",
  "OG-картинка сгенерирована (make-og.py)",
  "Поиск подхватил страницу",
  "RSS отдал новую запись",
  "Sitemap обновился",
  "Сборка и smoke зелёные",
  "Коммит и пуш — деплой Pages",
];

interface PublishRecord {
  id: string;
  title: string;
  date: string; // ISO YYYY-MM-DD
  steps: boolean[];
}

export function PublishLog() {
  const raw = useSyncExternalStore(
    studioSubscribe,
    () => readRaw(KEY),
    () => null,
  );

  const records = useMemo<PublishRecord[]>(() => {
    if (raw === null) return [];
    try {
      const parsed = JSON.parse(raw) as PublishRecord[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, [raw]);

  const update = useCallback((next: PublishRecord[]) => {
    saveStore(KEY, next);
    studioNotify();
  }, []);

  const addRecord = () => {
    const rec: PublishRecord = {
      id: `pub-${Date.now()}`,
      title: "Новая глава",
      date: new Date().toISOString().slice(0, 10),
      steps: STEPS.map(() => false),
    };
    sfx("click");
    update([rec, ...records]);
  };

  const done = records.filter((r) => r.steps.every(Boolean)).length;

  return (
    <div>
      <div className="mb-6 flex items-center gap-4 font-mono-cyber text-[11px] uppercase tracking-[0.2em] text-white/50">
        <span>Публикаций: {records.length}</span>
        <span className="text-[var(--neon-cyan)]">Завершено: {done}</span>
        <button
          type="button"
          onClick={addRecord}
          className="ml-auto flex items-center gap-1 border border-[var(--neon-cyan)]/50 px-3 py-1 text-[var(--neon-cyan)] transition-colors hover:bg-[var(--neon-cyan)]/10"
        >
          <Plus className="h-3 w-3" aria-hidden /> Запись
        </button>
      </div>

      {records.length === 0 && (
        <p className="py-6 text-center text-sm text-white/40">
          Журнал пуст. Добавьте запись — чеклист из AUTHOR-GUIDE 5.8
          ведёт главу от фрагмента до деплоя.
        </p>
      )}

      <ul className="space-y-4">
        {records.map((rec) => {
          const passed = rec.steps.filter(Boolean).length;
          const complete = passed === STEPS.length;
          return (
            <li
              key={rec.id}
              className={`border bg-black/40 p-4 ${
                complete ? "border-[var(--neon-cyan)]/40" : "border-white/10"
              }`}
            >
              <div className="flex flex-wrap items-center gap-3">
                <input
                  value={rec.title}
                  onChange={(e) =>
                    update(
                      records.map((r) =>
                        r.id === rec.id ? { ...r, title: e.target.value } : r,
                      ),
                    )
                  }
                  className="min-w-40 flex-1 border border-transparent bg-transparent text-sm font-semibold text-white outline-none focus:border-white/20"
                  aria-label="Название главы"
                />
                <input
                  type="date"
                  value={rec.date}
                  onChange={(e) =>
                    update(
                      records.map((r) =>
                        r.id === rec.id ? { ...r, date: e.target.value } : r,
                      ),
                    )
                  }
                  className="font-mono-cyber border border-white/15 bg-black/60 px-2 py-1 text-xs text-white/70 outline-none focus:border-[var(--neon-cyan)]"
                  aria-label="Дата публикации"
                />
                <span
                  className={`font-mono-cyber text-[10px] uppercase tracking-[0.15em] ${
                    complete ? "text-[var(--neon-cyan)]" : "text-white/40"
                  }`}
                >
                  {passed}/{STEPS.length}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    sfx("deny");
                    update(records.filter((r) => r.id !== rec.id));
                  }}
                  className="text-white/30 transition-colors hover:text-[var(--neon-magenta)]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden />
                  <span className="sr-only">Убрать запись</span>
                </button>
              </div>

              <div className="mt-3 h-1.5 w-full bg-white/10">
                <div
                  className="h-full bg-[var(--neon-cyan)] transition-all"
                  style={{ width: `${(passed / STEPS.length) * 100}%` }}
                  role="progressbar"
                  aria-valuenow={passed}
                  aria-valuemin={0}
                  aria-valuemax={STEPS.length}
                  aria-label={`Прогресс публикации: ${rec.title}`}
                />
              </div>

              <ul className="mt-3 grid gap-x-8 gap-y-2 sm:grid-cols-2">
                {STEPS.map((step, i) => (
                  <li key={step}>
                    <button
                      type="button"
                      onClick={() => {
                        const next = rec.steps.slice();
                        next[i] = !next[i];
                        sfx(next[i] ? "confirm" : "click");
                        update(
                          records.map((r) =>
                            r.id === rec.id ? { ...r, steps: next } : r,
                          ),
                        );
                      }}
                      className={`flex w-full items-center gap-2 text-left text-xs transition-colors ${
                        rec.steps[i] ? "text-[var(--neon-cyan)]" : "text-white/50 hover:text-white/80"
                      }`}
                      aria-pressed={rec.steps[i]}
                    >
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center border ${
                          rec.steps[i]
                            ? "border-[var(--neon-cyan)]/60 bg-[var(--neon-cyan)]/15"
                            : "border-white/25"
                        }`}
                        aria-hidden
                      >
                        {rec.steps[i] && <Check className="h-3 w-3" />}
                      </span>
                      {step}
                    </button>
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
