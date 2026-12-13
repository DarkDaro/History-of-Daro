/* ============================================================
   ИСТОРИЯ ДАРО — Общий клей канона: акценты, basePath-ассеты, кадры-сцены.
   Часть канона (B3): правь здесь, content.ts — только ре-экспорт.
   ============================================================ */

export type Accent = "cyan" | "magenta" | "amber";

/* ------------------------------------------------------------
   Пути к ассетам с учётом basePath.
   GitHub Pages project-сайт живёт в подпапке (/<repo>), а
   next/image с images.unoptimized НЕ добавляет basePath к src
   автоматически — поэтому префикс делаем сами на уровне данных.
   В обычной сборке и dev-режиме переменная пустая и ничего не меняет.
   ------------------------------------------------------------ */

const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "");

export function asset(path: string): string {
  return `${BASE_PATH}${path}`;
}

/* Широкие кадры-сцены для страниц разделов. */
export const VISUALS = {
  city: asset("/covers/hero-city.png"),
  world: asset("/img/gallery/megapolis-dark.webp"),
  implants: asset("/img/gallery/implants.webp"),
  armory: asset("/img/gallery/weapons.webp"),
  story: asset("/img/scenes/story.webp"),
  excerpts: asset("/img/scenes/scene-terminal.webp"),
  characters: asset("/img/scenes/scene-dossier.webp"),
  corporations: asset("/img/gallery/higama-towers.webp"),
  map: asset("/img/scenes/scene-grid.webp"),
} as const;

/* ------------------------- КНИГИ ------------------------- */
