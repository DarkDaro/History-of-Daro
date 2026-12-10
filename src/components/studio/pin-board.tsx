"use client";

import { useCallback, useMemo, useRef, useSyncExternalStore } from "react";
import { Download, Plus, Trash2, Upload } from "lucide-react";
import { sfx } from "@/lib/sfx";
import {
  readRaw,
  saveStore,
  studioNotify,
  studioSubscribe,
} from "@/lib/studio-store";

/* ============================================================
   П. 41 — Пин-борд идей: быстрые заметки с экспортом/импортом
   JSON (localStorage ненадёжен — копию автор держит в файле).
   Данные — localStorage «daro:studio:notes»; vault остаётся
   источником истины по канону, здесь только рабочие пометки.
   ============================================================ */

const KEY = "daro:studio:notes";

interface Note {
  id: string;
  text: string;
  date: string; // ISO, момент создания
}

export function PinBoard() {
  const raw = useSyncExternalStore(
    studioSubscribe,
    () => readRaw(KEY),
    () => null,
  );

  const notes = useMemo<Note[]>(() => {
    if (raw === null) return [];
    try {
      const parsed = JSON.parse(raw) as Note[];
      return Array.isArray(parsed)
        ? parsed.filter((n) => typeof n.id === "string" && typeof n.text === "string")
        : [];
    } catch {
      return [];
    }
  }, [raw]);

  const update = useCallback((next: Note[]) => {
    saveStore(KEY, next);
    studioNotify();
  }, []);

  const fileRef = useRef<HTMLInputElement>(null);

  const addNote = () => {
    const note: Note = {
      id: `note-${Date.now()}`,
      text: "",
      date: new Date().toISOString().slice(0, 10),
    };
    sfx("click");
    update([note, ...notes]);
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(notes, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `daro-notes-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    sfx("confirm");
  };

  const importJson = (file: File) => {
    file.text().then((text) => {
      try {
        const parsed = JSON.parse(text) as Note[];
        if (!Array.isArray(parsed)) throw new Error("не массив");
        // Сливаем: импорт добавляет заметки, не затирая текущие
        const known = new Set(notes.map((n) => n.id));
        const incoming = parsed
          .filter(
            (n): n is Note =>
              typeof n.id === "string" &&
              typeof n.text === "string" &&
              !known.has(n.id),
          )
          .map((n) => ({
            id: n.id,
            text: n.text,
            date: typeof n.date === "string" ? n.date : "",
          }));
        sfx(incoming.length > 0 ? "confirm" : "deny");
        update([...incoming, ...notes]);
      } catch {
        sfx("deny");
      }
    });
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-4 font-mono-cyber text-[11px] uppercase tracking-[0.2em] text-white/50">
        <span>Заметок: {notes.length}</span>
        <button
          type="button"
          onClick={addNote}
          className="flex items-center gap-1 border border-[var(--neon-cyan)]/50 px-3 py-1 text-[var(--neon-cyan)] transition-colors hover:bg-[var(--neon-cyan)]/10"
        >
          <Plus className="h-3 w-3" aria-hidden /> Заметка
        </button>
        <button
          type="button"
          onClick={exportJson}
          disabled={notes.length === 0}
          className="flex items-center gap-1 border border-white/20 px-3 py-1 transition-colors hover:border-white/50 hover:text-white/80 disabled:opacity-40"
        >
          <Download className="h-3 w-3" aria-hidden /> Экспорт JSON
        </button>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="flex items-center gap-1 border border-white/20 px-3 py-1 transition-colors hover:border-white/50 hover:text-white/80"
        >
          <Upload className="h-3 w-3" aria-hidden /> Импорт JSON
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) importJson(file);
            e.target.value = ""; // повторный выбор того же файла срабатывает
          }}
          aria-label="Файл JSON с заметками"
        />
      </div>

      {notes.length === 0 && (
        <p className="py-6 text-center text-sm text-white/40">
          Пин-борд пуст. Ловите идеи, пока не улетели: каждая заметка
          хранится в этом браузере, а «Экспорт JSON» делает копию файлом
          — localStorage ненадёжен, держите резерв.
        </p>
      )}

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {notes.map((note) => (
          <li key={note.id} className="border border-white/10 bg-black/40 p-4">
            <div className="mb-2 flex items-center gap-2 font-mono-cyber text-[10px] uppercase tracking-[0.15em] text-white/40">
              <span>{note.date}</span>
              <button
                type="button"
                onClick={() => {
                  sfx("deny");
                  update(notes.filter((n) => n.id !== note.id));
                }}
                className="ml-auto text-white/30 transition-colors hover:text-[var(--neon-magenta)]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden />
                <span className="sr-only">Убрать заметку</span>
              </button>
            </div>
            <textarea
              value={note.text}
              onChange={(e) =>
                update(
                  notes.map((n) =>
                    n.id === note.id ? { ...n, text: e.target.value } : n,
                  ),
                )
              }
              rows={5}
              placeholder="Идея, деталь мира, строчка для главы…"
              className="w-full resize-y border border-transparent bg-transparent text-sm leading-relaxed text-white/80 outline-none placeholder:text-white/25 focus:border-white/20"
              aria-label="Текст заметки"
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
