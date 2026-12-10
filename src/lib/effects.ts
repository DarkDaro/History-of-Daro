/* ============================================================
   «ШУМ И СВЕТ» — настройки эффектов сайта (2026-12-05).
   Решение автора: усложнения визуала допустимы, но опционально —
   посетитель включает и отключает «тяжёлые» эффекты сам;
   выбор живёт в localStorage и применяется до первой отрисовки.
   Полная механика и правила — PROJECT-META.md, §18.

   Два режима:
   • full — полный: дождь, частицы, молнии, брызги, boot-заставка,
     все анимации CSS-слоя;
   • lite — приглушённый: JS-атмосфера размонтируется (cyber.tsx),
     CSS-анимации гасятся блоком html[data-effects="lite"] в
     globals.css; статичный слой (шум, виньетка, силуэт города)
     остаётся — без него ломается сцена.

   Дефолт БЕЗ сохранённого выбора: lite на мобильных (< 768px) и
   при системном prefers-reduced-motion; сохранённый выбор
   читателя всегда главнее дефолта.
   ============================================================ */

export type EffectsMode = "full" | "lite";

export const EFFECTS_STORAGE_KEY = "daro:effects";
export const EFFECTS_EVENT = "daro:effects-change";

/** Дефолт без сохранённого выбора (клиент): lite на мобильных и при reduced motion. */
export function defaultEffectsMode(): EffectsMode {
  if (typeof window === "undefined") return "full";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mobile = window.matchMedia("(max-width: 767px)").matches;
  return reduce || mobile ? "lite" : "full";
}

/** Текущий режим: сохранённый выбор главнее, иначе — дефолт. */
export function readEffectsMode(): EffectsMode {
  if (typeof window === "undefined") return "full";
  try {
    const saved = window.localStorage.getItem(EFFECTS_STORAGE_KEY);
    if (saved === "full" || saved === "lite") return saved;
  } catch {
    /* приватный режим браузера — живём на дефолте */
  }
  return defaultEffectsMode();
}

/** Записать выбор: localStorage + data-атрибут на <html> + событие подписчикам. */
export function setEffectsMode(mode: EffectsMode): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(EFFECTS_STORAGE_KEY, mode);
  } catch {
    /* приватный режим — применяем только на текущую сессию */
  }
  document.documentElement.dataset.effects = mode;
  window.dispatchEvent(new Event(EFFECTS_EVENT));
}

/**
 * Inline-скрипт в начале <body> (layout.tsx): ставит data-effects на <html>
 * до первой отрисовки — без вспышки полного режима на мобильных.
 *
 * ВНИМАНИЕ: логика дублирует readEffectsMode/defaultEffectsMode (inline-скрипт
 * не может вызвать TS-функции) — при изменении ключей или порогов править ОБА
 * места: этот файл и EFFECTS_BOOT_SCRIPT.
 */
export const EFFECTS_BOOT_SCRIPT = `(function(){try{var s=window.localStorage.getItem("${EFFECTS_STORAGE_KEY}");var m=(s==="full"||s==="lite")?s:((window.matchMedia("(prefers-reduced-motion: reduce)").matches||window.matchMedia("(max-width: 767px)").matches)?"lite":"full");document.documentElement.dataset.effects=m}catch(e){document.documentElement.dataset.effects="full"}})();`;
