"use client";

import { sfx } from "@/lib/sfx";

/* ============================================================
   Темп тиков печатной машинки (п.49, сессия 23).

   Вердикт по темпу: CSS-версия строки терминала печатала 55
   символов за 2.8 с — это ~20 симв/с, «пулемёт»: на такой
   скорости тики сливаются в треск, сэмплы удара (0.22–0.33 с)
   накладываются втрое-вчетверо. Живая печать на механической
   машинке — 6–10 симв/с. Три вкуса в микшере «Эфира»:

     slow — 140 мс/симв (≈7 симв/с) — строчник под дождём;
     mid  — 100 мс/симв (≈10 симв/с) — живая печать (дефолт);
     fast — 62 мс/симв (≈16 симв/с) — терминальный прогон.

   Ритм человечный: дрожь ±35%, запятая/двоеточие — пауза ×1.7,
   точка/тире — ×2.1, пробел — ×0.85, и 6% «раздумий» ×2.4.
   Тон удара: заглавные, цифры и знаки — type-hard (акцентный),
   строчные — type-soft; в строке терминала получается ~30%
   жёстких ударов, как у живой машинистки.

   Выбор живёт в localStorage (daro-type-tempo), читается на
   каждом символе — смена темпа в микшере применяется на лету.
   ============================================================ */

export const TYPE_TEMPO_KEY = "daro-type-tempo";

export type TypeTempo = "slow" | "mid" | "fast";

export const TYPE_TEMPO_DEFAULT: TypeTempo = "mid";

/** База такта, мс на символ (см. вердикт в шапке). */
export const TEMPO_PARAMS: Record<TypeTempo, { base: number }> = {
  slow: { base: 140 },
  mid: { base: 100 },
  fast: { base: 62 },
};

/** Безопасное чтение (SSR и приватные режимы не падают). */
export function getTypeTempo(): TypeTempo {
  if (typeof window === "undefined") return TYPE_TEMPO_DEFAULT;
  try {
    const raw = window.localStorage.getItem(TYPE_TEMPO_KEY);
    if (raw === "slow" || raw === "mid" || raw === "fast") return raw;
  } catch {
    /* приватный режим — дефолт */
  }
  return TYPE_TEMPO_DEFAULT;
}

/** Записать темп. Событие не нужно: драйвер читает ключ на
    каждом символе, микшер — при открытии; применяется на лету. */
export function setTypeTempo(t: TypeTempo): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(TYPE_TEMPO_KEY, t);
  } catch {
    /* приватный режим — только на текущую сессию */
  }
}

/** Пауза перед следующим символом — ритм живой печати. */
export function charDelay(ch: string, base: number): number {
  let k = 0.72 + Math.random() * 0.63; // дрожь ±35%
  if (/[,:;]/.test(ch)) k *= 1.7; // запятая — полсекунды жизни
  else if (/[.!?—–]/.test(ch)) k *= 2.1; // точка — конец фразы
  else if (ch === " ") k *= 0.85; // пробел — быстрая лапка
  if (Math.random() < 0.06) k *= 2.4; // раздумье печатника
  return Math.round(base * k);
}

/** Пробный залп тиков в выбранном темпе (микшер, «вкус п.49»):
    три удара с акцентом на среднем. Молчит у выключивших
    «Эфир» — sfx() сам соблюдает opt-in. */
export function previewTempo(t: TypeTempo): void {
  if (typeof window === "undefined") return;
  const base = TEMPO_PARAMS[t].base;
  [0, 1, 2].forEach((n) => {
    window.setTimeout(
      () => sfx("type", { hard: n === 1 }),
      n * Math.round(base * 1.15)
    );
  });
}
