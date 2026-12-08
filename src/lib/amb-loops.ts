"use client";

import { asset } from "@/content/shared";

/* ============================================================
   Петли города для «Эфира» (сессия 22).

   Атмосферные сэмплы amb/ (Mixkit, см. public/sfx/CREDITS.md)
   подмешиваются вторым слоем к генеративному эмбиенту
   (ambient-audio.tsx): у каждой страницы — свой звук города,
   как музыкальная тема (audio-themes.ts), только на шине
   ambience. Кэш буферов общий: повторный визит раздела не
   качает файл заново; петли длинные (40–94 с) — швов не слышно.

   Короткие удары amb/ (двери, запуски — 2–8 с) в луп не берутся:
   для шва они слишком коротки; на витрине /sounds их слушают
   отдельно.
   ============================================================ */

const MAP: Array<[string, string]> = [
  ["/books", "machine-hum"],
  ["/excerpts", "machine-hum"],
  ["/world", "drone-engine"],
  ["/map", "synth-dark"], // сессия 33: у карты — свой тёмный синтовый фон
  ["/corporations", "drone-engine"],
  ["/characters", "drone-terror"],
  ["/gallery", "drone-terror"],
  ["/timeline", "wind-tunnel"],
  ["/chronicles", "wind-tunnel"],
  ["/armory", "bass-glitch"],
  ["/implants", "hum-tech"], // сессия 33: клиника — гул медтехники
  ["/story", "machine-hum"],
];

/** Имя петли для маршрута (без basePath). Неизвестное — улица. */
export function loopForPath(path: string): string {
  const hit = MAP.find(([prefix]) => path.startsWith(prefix));
  return hit ? hit[1] : "city";
}

/** Полный путь к файлу петли внутри public/. */
export function loopFile(name: string): string {
  return asset(`/sfx/amb/${name}.mp3`);
}

const cache = new Map<string, AudioBuffer | null>();
const CACHE_MAX = 12; // FIFO-вытеснение — как витринный кэш (с34/с37):
// имена петель ограничены, лимит страхует будущие новые файлы

/** Декодировать петлю (кэш по имени). null — загрузка не удалась. */
export async function loadLoop(
  ac: AudioContext,
  name: string
): Promise<AudioBuffer | null> {
  if (cache.has(name)) return cache.get(name) ?? null;
  try {
    const res = await fetch(loopFile(name));
    if (!res.ok) throw new Error(String(res.status));
    const buf = await ac.decodeAudioData(await res.arrayBuffer());
    if (cache.size >= CACHE_MAX) {
      const oldest = cache.keys().next().value;
      if (oldest !== undefined && oldest !== name) cache.delete(oldest);
    }
    cache.set(name, buf);
    return buf;
  } catch {
    cache.set(name, null); // offline — больше не пробуем
    return null;
  }
}
