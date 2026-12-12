"use client";

import { useCallback, useSyncExternalStore } from "react";
import {
  EFFECTS_EVENT,
  EFFECTS_STORAGE_KEY,
  readEffectsMode,
  setEffectsMode,
  type EffectsMode,
} from "@/lib/effects";

/**
 * Подписка на «Шум и свет» (PROJECT-META §18): custom-событие той же вкладки
 * + storage-событие соседних вкладок — режим меняется синхронно везде.
 * useSyncExternalStore выбран намеренно: серверный снапшот "full", на
 * гидратации клиент сразу читает сохранённый режим — без вспышки и без
 * рассинхрона DOM-структуры (Rain и партнёры размонтируются до первого кадра).
 */
function subscribe(onChange: () => void) {
  const handler = (event: Event) => {
    // storage соседних вкладок: только свой ключ (null — очистка);
    // чужие записи не гоняют перерасчёт режима (аудит 2026-12-12, P2).
    if (event.type === "storage") {
      const key = (event as StorageEvent).key;
      if (key !== EFFECTS_STORAGE_KEY && key !== null) return;
    }
    onChange();
  };
  window.addEventListener(EFFECTS_EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(EFFECTS_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

export function useEffectsMode(): [EffectsMode, (mode: EffectsMode) => void] {
  const mode = useSyncExternalStore(
    subscribe,
    readEffectsMode,
    () => "full" as EffectsMode,
  );
  const setMode = useCallback((next: EffectsMode) => setEffectsMode(next), []);
  return [mode, setMode];
}
