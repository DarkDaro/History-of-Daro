"use client";

import { useEffect, useState } from "react";
import type { Accent } from "@/content/shared";

/* ============================================================
   П. 50 — Оглавление длинного фрагмента со scroll-spy:
   нумерованные ссылки на секции читалки, текущая подсвечена.
   Стиль терминала, одинаково в full/lite (только наблюдение
   за позициями, никакой анимации). Секций меньше двух —
   оглавление не нужно.
   ============================================================ */

const ACCENT = {
  cyan: "text-[var(--neon-cyan)]",
  magenta: "text-[var(--neon-magenta)]",
  amber: "text-[var(--neon-amber)]",
} as const;

export function ExcerptToc({
  titles,
  accent,
}: {
  titles: string[];
  accent: Accent;
}) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const heads = titles
      .map((_, i) => document.getElementById(`sec-${i}`))
      .filter((el): el is HTMLElement => el !== null);
    if (heads.length === 0) return;
    // Ближайшая секция выше центра экрана — она и читается сейчас
    const pick = () => {
      let cur = 0;
      for (let i = 0; i < heads.length; i++) {
        if (heads[i].getBoundingClientRect().top < window.innerHeight * 0.4) cur = i;
      }
      setActive(cur);
    };
    pick();
    window.addEventListener("scroll", pick, { passive: true });
    return () => window.removeEventListener("scroll", pick);
  }, [titles]);

  if (titles.length < 2) return null;

  const jump = (i: number) => {
    document.getElementById(`sec-${i}`)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <nav
      aria-label="Оглавление фрагмента"
      className="font-mono-cyber mt-8 border border-white/10 bg-black/60 px-4 py-3 text-xs"
    >
      <span className="mr-3 uppercase tracking-[0.2em] text-white/40">Разделы</span>
      <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
        {titles.map((t, i) => (
          <li key={i}>
            <button
              type="button"
              onClick={() => jump(i)}
              className={`uppercase tracking-[0.12em] transition-colors ${
                active === i ? ACCENT[accent] : "text-white/50 hover:text-white/80"
              }`}
              aria-current={active === i ? "true" : undefined}
            >
              {String(i + 1).padStart(2, "0")} {t}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
