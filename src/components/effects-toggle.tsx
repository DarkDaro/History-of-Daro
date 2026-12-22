"use client";

import { useEffectsMode } from "@/lib/use-effects-mode";
import { sfx } from "@/lib/sfx";

/**
 * Переключатель «Шум и свет» (PROJECT-META §18): полные / приглушённые
 * эффекты. Живёт в футере и в мобильном меню; выбор сохраняется в
 * localStorage и применяется на всех страницах и вкладках.
 */
export function EffectsToggle({ className = "" }: { className?: string }) {
  const [mode, setMode] = useEffectsMode();
  const lite = mode === "lite";

  return (
    <button
      type="button"
      onClick={() => {
        sfx("click");
        setMode(lite ? "full" : "lite");
      }}
      aria-pressed={!lite}
      title="Тяжёлые анимации и эффекты сайта: включить или приглушить. Выбор сохраняется в браузере."
      className={`effects-toggle font-mono-cyber inline-flex items-center gap-2.5 border border-white/15 bg-white/[0.03] px-3.5 py-2.5 text-[10px] uppercase tracking-[0.2em] text-white/60 transition-colors hover:border-[var(--neon-cyan)]/50 hover:text-[var(--neon-cyan)] ${className}`}
    >
      <span
        aria-hidden
        className={`h-1.5 w-1.5 shrink-0 ${
          lite
            ? "bg-white/40"
            : "bg-[var(--neon-cyan)] shadow-[0_0_8px_var(--neon-cyan)]"
        }`}
      />
      Шум и свет:&nbsp;
      <span className={lite ? "text-white/70" : "text-[var(--neon-cyan)]"}>
        {lite ? "приглушённые" : "полные"}
      </span>
    </button>
  );
}
