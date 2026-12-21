"use client";

import {
  commitReadUpTo,
  resolveReadLevel,
  type ReadUpTo,
} from "@/lib/read-up-to";
import { useReadUpTo } from "@/lib/use-read-up-to";
import { sfx } from "@/lib/sfx";

/* ============================================================
   Переключатель спойлер-режима «прочитано до…» (BACKLOG п.42).
   Стили — те же чипы, что у фильтров эпох/групп; выбор хранится
   в localStorage (daro:read-up-to) и синхронизируется между
   вкладками. Дефолт «всё» — сайт открыт целиком.
   ============================================================ */

const OPTIONS: { value: ReadUpTo; label: string }[] = [
  { value: "none", label: "не начал" },
  { value: "tom-1", label: "Том I" },
  { value: "tom-2", label: "Том II" },
  { value: "all", label: "всё" },
];

export function SpoilerToggle({ className = "" }: { className?: string }) {
  const upTo = useReadUpTo();

  return (
    <div
      className={`flex flex-wrap items-center gap-2 ${className}`}
      role="group"
      aria-label="Спойлер-режим: прочитано до"
    >
      <span className="font-mono-cyber text-[10px] uppercase tracking-[0.25em] text-white/55">
        Прочитано до:
      </span>
      {OPTIONS.map((o) => {
        const isActive = upTo === o.value;
        return (
          <button
            key={o.value}
            onClick={() => {
              sfx("click");
              commitReadUpTo(o.value);
            }}
            onMouseEnter={() => sfx("hover")}
            aria-pressed={isActive}
            title={
              o.value === "all"
                ? "Сайт открыт целиком"
                : `Скрыть материал томов после «${resolveReadLevel(o.value)}-го тома»`
            }
            className={`font-mono-cyber border px-4 py-2 text-[10px] uppercase tracking-[0.25em] transition-colors ${
              isActive
                ? "border-[var(--neon-magenta)]/60 bg-[var(--neon-magenta)]/[0.08] text-white"
                : "border-white/10 bg-white/[0.02] text-white/50 hover:border-white/25 hover:text-white/80"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
