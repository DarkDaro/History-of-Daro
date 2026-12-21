/**
 * Спойлер-режим «прочитано до…» (BACKLOG п.42).
 *
 * Читатель помечает, до какого тома дошёл, — и страницы канона
 * (/timeline, /characters, /glossary) прячут материал, который
 * раскрывается дальше прочитанного.
 *
 * Модель уровней: уровень спойлера = номер тома, в котором материал
 * впервые раскрывается (1 — Том I «Красный сдвиг», 2 — Том II
 * «Стеклянные небеса», 3 — Том III «Пепел и неон»). «Прочитано до» —
 * сколько томов прочитано (0 — не начал, 3 — всё). Материал скрыт,
 * если его уровень выше прочитанного.
 *
 * Разметка уровней — только по якорям канона (акты томов в BOOKS,
 * фрагменты в EXCERPTS); поле `spoiler` в карточках опционально:
 * нет пометки — материал всегда виден. Остальные уровни вписывает
 * автор по рецепту AUTHOR-GUIDE («Спойлер-режим»).
 *
 * Дефолт — «всё прочитано»: сайт по умолчанию открыт целиком,
 * режим opt-in (не ломает ни демо-аудиторию, ни SEO-HTML —
 * фильтрация только клиентская).
 *
 * Хранение — localStorage, шаблон night-mode.ts: событие смены в
 * своей вкладке + storage-событие соседних (ключ фильтруется —
 * чужие записи localStorage не гоняют перерисовку).
 */

export const READ_UP_TO_STORAGE_KEY = "daro:read-up-to";

/** «Прочитано до»: 0 томов, Том I, Том II, всё (Том III включён). */
export type ReadUpTo = "none" | "tom-1" | "tom-2" | "all";

/** Уровень спойлера: номер тома, в котором материал раскрывается. */
export type SpoilerLevel = 1 | 2 | 3;

/** Сколько томов прочитано (0–3). Чистая функция (unit-тесты). */
export function resolveReadLevel(upTo: ReadUpTo): number {
  switch (upTo) {
    case "none":
      return 0;
    case "tom-1":
      return 1;
    case "tom-2":
      return 2;
    default:
      return 3;
  }
}

/**
 * Скрыт ли материал: помечен уровнем и этот уровень ещё не прочитан.
 * Чистая функция (unit-тесты). Без пометки (`undefined`) — виден всегда.
 */
export function isSpoilerHidden(
  spoiler: SpoilerLevel | undefined,
  readLevel: number,
): boolean {
  return spoiler !== undefined && spoiler > readLevel;
}

/** Эры таймлайна (дублирует union TimelineEra без импорта канона). */
export type SpoilerEra = "pre10" | "pre3" | "pred" | "t1" | "t2" | "t3";

/**
 * Уровень спойлера эры таймлайна: события томов привязаны к своим
 * томам (t1 → 1, t2 → 2, t3 → 3); эры до цикла (pre10/pre3/pred) —
 * фон мира, видны всегда. Чистая функция (unit-тесты).
 */
export function spoilerLevelForEra(era: SpoilerEra): SpoilerLevel | undefined {
  switch (era) {
    case "t1":
      return 1;
    case "t2":
      return 2;
    case "t3":
      return 3;
    default:
      return undefined;
  }
}

/** Чтение предпочтения из localStorage (клиент). Дефолт — «всё». */
export function readReadUpTo(): ReadUpTo {
  try {
    const s = window.localStorage.getItem(READ_UP_TO_STORAGE_KEY);
    return s === "none" || s === "tom-1" || s === "tom-2" ? s : "all";
  } catch {
    return "all";
  }
}

/** Сохранение предпочтения (клиент). */
export function writeReadUpTo(value: ReadUpTo): void {
  try {
    window.localStorage.setItem(READ_UP_TO_STORAGE_KEY, value);
  } catch {
    /* приватный режим — применяем только на текущую сессию */
  }
}

/** Событие «прочитано до сменилось» — слушают страницы канона. */
export const READ_UP_TO_CHANGE_EVENT = "daro:read-up-to-change";

/**
 * Подписка на смену: событие своей вкладки + storage соседних.
 * В storage-событиях реагируем только на свой ключ (null — очистка):
 * чужие записи localStorage не должны гонять перерисовку
 * (тот же аудит-паттерн, что у night-mode).
 */
export function subscribeReadUpTo(onChange: () => void): () => void {
  const handler = (event: Event) => {
    if (event.type === "storage") {
      const key = (event as StorageEvent).key;
      if (key !== READ_UP_TO_STORAGE_KEY && key !== null) return;
    }
    onChange();
  };
  window.addEventListener(READ_UP_TO_CHANGE_EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(READ_UP_TO_CHANGE_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

/**
 * Записать предпочтение и разослать событие (шаблон commitNightPreference:
 * запись — до события, слушатели читают localStorage).
 */
export function commitReadUpTo(value: ReadUpTo): ReadUpTo {
  writeReadUpTo(value);
  try {
    window.dispatchEvent(new CustomEvent(READ_UP_TO_CHANGE_EVENT));
  } catch {
    /* noop */
  }
  return value;
}
