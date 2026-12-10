/* ============================================================
   accents.ts — общий модуль акцентов (AUDIT-SITE п. 7 / B-7).

   До правки карты ACCENT_TEXT / ACCENT_BORDER / ACCENT_LINE были
   скопированы в 10+ страниц и начали расходиться. Источник — один:
   этот модуль. Ключи — Accent ("cyan" | "magenta" | "amber" из
   content/shared); для чужих значений — безопасный фолбэк на циан
   (Record<string,string> сохраняет прежнюю слабую типизацию мест
   использования).
   ============================================================ */

export const ACCENT_TEXT: Record<string, string> = {
  cyan: "neon-cyan",
  magenta: "neon-magenta",
  amber: "text-[var(--neon-amber)]",
};

export const ACCENT_BORDER: Record<string, string> = {
  cyan: "border-[var(--neon-cyan)]/40",
  magenta: "border-[var(--neon-magenta)]/40",
  amber: "border-[var(--neon-amber)]/40",
};

export const ACCENT_LINE: Record<string, string> = {
  cyan: "bg-[var(--neon-cyan)]",
  magenta: "bg-[var(--neon-magenta)]",
  amber: "bg-[var(--neon-amber)]",
};
