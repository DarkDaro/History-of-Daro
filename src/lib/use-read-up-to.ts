"use client";

import { useSyncExternalStore } from "react";
import {
  readReadUpTo,
  subscribeReadUpTo,
  type ReadUpTo,
} from "./read-up-to";

/**
 * Хук спойлер-режима «прочитано до…» (BACKLOG п.42) для клиентских
 * компонентов страниц канона (timeline / characters / glossary).
 *
 * Снимок для useSyncExternalStore — ПРИМИТИВ (строка значения):
 * шаблон night-mode — объект-снимок ломает Object.is и даёт
 * бесконечный ререндер (React #185).
 */

function snapshotKey(): ReadUpTo {
  return readReadUpTo();
}

/** Серверный снимок (статика): сайт открыт целиком — совпадает с дефолтом. */
const SERVER_SNAPSHOT_KEY: ReadUpTo = "all";

export function useReadUpTo(): ReadUpTo {
  return useSyncExternalStore(subscribeReadUpTo, snapshotKey, () => SERVER_SNAPSHOT_KEY);
}
