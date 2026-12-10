"use client";

import { useCallback, useMemo, useSyncExternalStore, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { CHARACTERS } from "@/content/characters";
import { sfx } from "@/lib/sfx";
import {
  readRaw,
  saveStore,
  studioNotify,
  studioSubscribe,
} from "@/lib/studio-store";

/* ============================================================
   П. 39 — Канон-заметки: быстрые «кто где когда» для контроля
   противоречий. Данные — localStorage «daro:studio:canon»;
   vault и src/content остаются источником истины — здесь
   только рабочие пометки автора, не канон.
   Имена персонажей подсказываются из кодекса (datalist).
   ============================================================ */

const KEY = "daro:studio:canon";

interface CanonNote {
  id: string;
  who: string;
  where: string;
  when: string;
  text: string;
}

const NAMES = CHARACTERS.map((c) => c.name);

export function CanonNotes() {
  const raw = useSyncExternalStore(
    studioSubscribe,
    () => readRaw(KEY),
    () => null,
  );

  const notes = useMemo<CanonNote[]>(() => {
    if (raw === null) return [];
    try {
      const parsed = JSON.parse(raw) as CanonNote[];
      return Array.isArray(parsed)
        ? parsed.filter((n) => typeof n.id === "string")
        : [];
    } catch {
      return [];
    }
  }, [raw]);

  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return notes;
    return notes.filter((n) =>
      [n.who, n.where, n.when, n.text].some((f) => f.toLowerCase().includes(q)),
    );
  }, [notes, query]);

  const update = useCallback((next: CanonNote[]) => {
    saveStore(KEY, next);
    studioNotify();
  }, []);

  const addNote = () => {
    const note: CanonNote = { id: `canon-${Date.now()}`, who: "", where: "", when: "", text: "" };
    sfx("click");
    update([note, ...notes]);
    setQuery("");
  };

  const patch = (id: string, field: keyof Omit<CanonNote, "id">, value: string) =>
    update(notes.map((n) => (n.id === id ? { ...n, [field]: value } : n)));

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-4 font-mono-cyber text-[11px] uppercase tracking-[0.2em] text-white/50">
        <span>Заметок: {notes.length}</span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="фильтр: имя, место, событие…"
          className="w-56 border border-white/15 bg-black/60 px-3 py-1.5 font-sans text-xs normal-case tracking-normal text-white/80 outline-none placeholder:text-white/25 focus:border-[var(--neon-cyan)]"
          aria-label="Фильтр заметок"
        />
        <button
          type="button"
          onClick={addNote}
          className="ml-auto flex items-center gap-1 border border-[var(--neon-cyan)]/50 px-3 py-1 text-[var(--neon-cyan)] transition-colors hover:bg-[var(--neon-cyan)]/10"
        >
          <Plus className="h-3 w-3" aria-hidden /> Заметка
        </button>
      </div>

      {notes.length === 0 && (
        <p className="py-6 text-center text-sm text-white/40">
          Канон-заметок нет. Фиксируйте «кто где когда» по ходу глав —
          так противоречия ловятся до редактуры. Источник истины — vault
          и src/content: здесь только рабочие пометки.
        </p>
      )}
      {notes.length > 0 && filtered.length === 0 && (
        <p className="py-6 text-center text-sm text-white/40">
          По фильтру «{query}» ничего не нашлось.
        </p>
      )}

      <ul className="space-y-4">
        {filtered.map((note) => (
          <li key={note.id} className="border border-white/10 bg-black/40 p-4">
            <div className="flex flex-wrap items-center gap-2">
              <input
                value={note.who}
                onChange={(e) => patch(note.id, "who", e.target.value)}
                list="canon-names"
                placeholder="кто"
                className="w-40 border border-transparent bg-transparent font-mono-cyber text-xs uppercase tracking-[0.1em] text-[var(--neon-cyan)] outline-none placeholder:text-white/25 focus:border-white/20"
                aria-label="Кто (персонаж)"
              />
              <input
                value={note.where}
                onChange={(e) => patch(note.id, "where", e.target.value)}
                placeholder="где"
                className="w-44 border border-transparent bg-transparent text-xs text-white/70 outline-none placeholder:text-white/25 focus:border-white/20"
                aria-label="Где"
              />
              <input
                value={note.when}
                onChange={(e) => patch(note.id, "when", e.target.value)}
                placeholder="когда"
                className="w-36 border border-transparent bg-transparent text-xs text-white/70 outline-none placeholder:text-white/25 focus:border-white/20"
                aria-label="Когда"
              />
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
              onChange={(e) => patch(note.id, "text", e.target.value)}
              rows={3}
              placeholder="Деталь, связь, что проверить на непротиворечивость…"
              className="mt-2 w-full resize-y border border-transparent bg-transparent text-sm leading-relaxed text-white/80 outline-none placeholder:text-white/25 focus:border-white/20"
              aria-label="Текст заметки"
            />
          </li>
        ))}
      </ul>

      <datalist id="canon-names">
        {NAMES.map((n) => (
          <option key={n} value={n} />
        ))}
      </datalist>
    </div>
  );
}
