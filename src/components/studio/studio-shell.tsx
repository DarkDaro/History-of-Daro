"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import { Lock } from "lucide-react";
import { Corners } from "@/components/cyber";
import { sfx } from "@/lib/sfx";
import { studioSubscribe } from "@/lib/studio-store";

/* ============================================================
   Студия автора — заставка-кодовое слово (BACKLOG §5Б).
   Удобство, а не защита: секретов в студии не хранят, всё
   client-only в localStorage. Кодовое слово — «даро».
   ============================================================ */

const GATE_KEY = "daro:studio";
const PASS = "даро";

export interface StudioTab {
  id: string;
  label: string;
  /** Панель пульта — серверная страница передаёт client-компонент */
  content: React.ReactNode;
}

export function StudioShell({ tabs }: { tabs: StudioTab[] }) {
  const open = useSyncExternalStore(
    studioSubscribe,
    () => window.localStorage.getItem(GATE_KEY) === "on",
    () => false,
  );
  const [value, setValue] = useState("");
  const [shake, setShake] = useState(false);
  const [active, setActive] = useState(tabs[0]?.id ?? "");

  const unlock = useCallback(() => {
    if (value.trim().toLowerCase() === PASS) {
      window.localStorage.setItem(GATE_KEY, "on");
      sfx("confirm");
      window.dispatchEvent(new Event("daro:studio"));
    } else {
      sfx("deny");
      setShake(true);
      window.setTimeout(() => setShake(false), 400);
    }
  }, [value]);

  if (!open) {
    return (
      <section className={`relative mx-auto max-w-xl px-4 py-16 ${shake ? "animate-pulse" : ""}`}>
        <div className="relative border border-white/15 bg-black/60 p-8">
          <Corners />
          <p className="font-mono-cyber text-[10px] uppercase tracking-[0.3em] text-[var(--neon-cyan)]">
            Служебный терминал · доступ ограничен
          </p>
          <h2 className="mt-4 flex items-center gap-2 text-xl font-semibold text-white">
            <Lock className="h-4 w-4 text-[var(--neon-cyan)]" aria-hidden /> Студия автора
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-white/60">
            Личный пульт писателя: трекер глав, дневник объёма, журнал
            публикаций. Для входа назовите кодовое слово автора.
          </p>
          <form
            className="mt-6 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              unlock();
            }}
          >
            <input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="font-mono-cyber flex-1 border border-white/20 bg-black/60 px-3 py-2 text-sm text-white outline-none focus:border-[var(--neon-cyan)]"
              placeholder="кодовое слово"
              aria-label="Кодовое слово"
              autoFocus
            />
            <button
              type="submit"
              className="font-mono-cyber border border-[var(--neon-cyan)]/60 bg-[var(--neon-cyan)]/10 px-4 py-2 text-xs uppercase tracking-[0.2em] text-[var(--neon-cyan)] transition-colors hover:bg-[var(--neon-cyan)]/20"
            >
              Войти
            </button>
          </form>
        </div>
      </section>
    );
  }

  return (
    <div>
      <div
        role="tablist"
        aria-label="Инструменты студии"
        className="font-mono-cyber flex flex-wrap gap-2"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active === tab.id}
            onClick={() => {
              sfx("click");
              setActive(tab.id);
            }}
            className={`border px-4 py-2 text-xs uppercase tracking-[0.2em] transition-colors ${
              active === tab.id
                ? "border-[var(--neon-magenta)]/60 bg-[var(--neon-magenta)]/10 text-[var(--neon-magenta)]"
                : "border-white/15 text-white/50 hover:border-white/30 hover:text-white/80"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {tabs.map((tab) => (
        <div
          key={tab.id}
          role="tabpanel"
          hidden={active !== tab.id}
          className="relative mt-8 border border-white/10 bg-black/40 p-6"
        >
          <Corners color="magenta" />
          {tab.content}
        </div>
      ))}
    </div>
  );
}
