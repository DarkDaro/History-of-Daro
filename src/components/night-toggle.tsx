"use client";

import { useCallback, useSyncExternalStore } from "react";
import { MoonStar } from "lucide-react";
import {
  NIGHT_SERVER_SNAPSHOT_KEY,
  commitNightPreference,
  readNightSnapshotKey,
  subscribeNight,
  type NightPreference,
} from "@/lib/night-mode";
import { sfx } from "@/lib/sfx";

/**
 * Переключатель ночного пресета «Ночь в Хи-Мигате» (п.59 BACKLOG, этап 3).
 *
 * Три режима по кругу: авто → ночь → день → авто.
 * • авто — по локальному времени (21:00–07:00), решение уже принято
 *   boot-скриптом; переключатель только показывает текущее состояние;
 * • ночь/день — ручной выбор, сохраняется в localStorage и имеет
 *   приоритет над auto.
 *
 * Смена применяется без перезагрузки: commitNightPreference() ставит/
 * снимает data-night на <html> (CSS-пресет подхватывается мгновенно),
 * а событие daro:night-change переставляет звуковой пресет «Эфира»
 * (ambient-audio слушает его с с50). Работает и в lite-режиме: ночной
 * пресет — это только переменные CSS, без анимаций.
 *
 * useSyncExternalStore — как в use-effects-mode: серверный снимок
 * «авто/день», клиент читает localStorage/атрибут при гидрации; событие
 * той же вкладки + storage соседних вкладок синхронизируют состояние.
 */

/** Порядок цикла: авто → ночь → день → авто. */
const NEXT_MODE: Record<NightPreference, NightPreference> = {
  auto: "night",
  night: "day",
  day: "auto",
};

const LABEL: Record<NightPreference, string> = {
  auto: "авто",
  night: "ночь",
  day: "день",
};

export function NightToggle({
  className = "",
  compact = false,
}: {
  className?: string;
  /** Компактный вариант для шапки: только иконка (как кнопка поиска). */
  compact?: boolean;
}) {
  // Примитивный снимок «mode:nightOn» — см. readNightSnapshotKey (React #185)
  const snapKey = useSyncExternalStore(
    subscribeNight,
    readNightSnapshotKey,
    () => NIGHT_SERVER_SNAPSHOT_KEY,
  );
  const [mode, nightFlag] = snapKey.split(":") as [NightPreference, string];
  const nightOn = nightFlag === "1";
  const cycle = useCallback(() => {
    const next = NEXT_MODE[readNightSnapshotKey().split(":")[0] as NightPreference];
    sfx("click");
    commitNightPreference(next);
  }, []);

  const stateText =
    mode === "auto"
      ? `авто · ${nightOn ? "ночь" : "день"}`
      : mode;

  if (compact) {
    // Шапка: иконка — как кнопка поиска, ширина не ест.
    return (
      <button
        type="button"
        data-toggle="night"
        data-mode={mode}
        data-night={nightOn ? "1" : "0"}
        onClick={cycle}
        aria-label={`Ночной пресет: ${stateText}. Переключить на «${LABEL[NEXT_MODE[mode]]}»`}
        title="Ночной пресет · авто (21:00–07:00) / ночь / день"
        className={`night-toggle hud-btn hud-btn-purple btn-scan touch-44 group inline-flex h-10 items-center gap-2 border border-white/15 bg-white/[0.03] px-2 text-white/60 hover:border-[var(--neon-cyan)]/50 sm:px-3 ${className}`}
      >
        <MoonStar
          aria-hidden
          className={`h-4 w-4 ${
            nightOn
              ? "text-[var(--neon-cyan)] drop-shadow-[0_0_6px_var(--neon-cyan)]"
              : "text-white/40 group-hover:text-[var(--neon-cyan)]"
          }`}
        />
      </button>
    );
  }

  return (
    <button
      type="button"
      data-toggle="night"
      data-mode={mode}
      data-night={nightOn ? "1" : "0"}
      onClick={cycle}
      aria-label={`Ночной пресет: ${stateText}. Переключить на «${LABEL[NEXT_MODE[mode]]}»`}
      title="Ночной пресет сайта: авто (21:00–07:00) / ночь / день. Выбор сохраняется в браузере."
      className={`night-toggle font-mono-cyber inline-flex items-center gap-2.5 border border-white/15 bg-white/[0.03] px-3.5 py-2.5 text-[10px] uppercase tracking-[0.2em] text-white/60 transition-colors hover:border-[var(--neon-cyan)]/50 hover:text-[var(--neon-cyan)] ${className}`}
    >
      <MoonStar
        aria-hidden
        className={`h-4 w-4 shrink-0 ${
          nightOn
            ? "text-[var(--neon-cyan)] drop-shadow-[0_0_6px_var(--neon-cyan)]"
            : "text-white/40"
        }`}
      />
      Ночь:&nbsp;
      <span className={nightOn ? "text-[var(--neon-cyan)]" : "text-white/70"}>
        {stateText}
      </span>
    </button>
  );
}
