/* ============================================================
   Студия автора — общие типы и хранилище (BACKLOG §5Б, пп. 36–41).
   Всё client-only: данные живут в localStorage автора, серверу
   не отправляются; vault остаётся источником истины по канону.
   ============================================================ */

export type ChapterStatus = "draft" | "edit" | "done";

export const STATUS_LABEL: Record<ChapterStatus, string> = {
  draft: "Черновик",
  edit: "Редактура",
  done: "Выложено",
};

export const STATUS_ORDER: ChapterStatus[] = ["draft", "edit", "done"];

export interface ChapterEntry {
  id: string;
  volume: string;
  title: string;
  status: ChapterStatus;
  words: number;
  deadline: string; // ISO YYYY-MM-DD, пусто — нет срока
}

/** Загрузка из localStorage с фолбэком (SSR/первый визит). */
export function loadStore<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

/** Запись в localStorage; ошибка квоты не роняет интерфейс. */
export function saveStore<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* приватный режим — данные живут до перезагрузки */
  }
}

/* --- подписка на изменения студии (вкладка + соседние вкладки) ---
   useSyncExternalStore требует стабильный снапшот, поэтому
   компоненты подписываются на сырую строку JSON и разбирают
   её через useMemo (паттерн use-effects-mode). */

const STUDIO_EVENT = "daro:studio";

export function studioSubscribe(onChange: () => void): () => void {
  const handler = (event: Event) => {
    // storage соседних вкладок: только ключи студии (daro:studio*, null —
    // очистка); чужие записи localStorage не дёргают студию (аудит
    // 2026-12-12, P2).
    if (event.type === "storage") {
      const key = (event as StorageEvent).key;
      if (key !== null && !key.startsWith("daro:studio")) return;
    }
    onChange();
  };
  window.addEventListener(STUDIO_EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(STUDIO_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

/** Уведомление подписчиков после записи (та же вкладка). */
export function studioNotify(): void {
  window.dispatchEvent(new Event(STUDIO_EVENT));
}

/** Сырая строка ключа — стабильный снапшот для useSyncExternalStore. */
export function readRaw(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}
