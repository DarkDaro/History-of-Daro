"use client";

import { useCallback, useSyncExternalStore } from "react";
import {
  EFFECTS_EVENT,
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
  window.addEventListener(EFFECTS_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EFFECTS_EVENT, onChange);
    window.removeEventListener("storage", onChange);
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
