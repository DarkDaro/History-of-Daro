"use client";

import { useMemo, useState } from "react";
import { Check, ClipboardCopy } from "lucide-react";
import { EXCERPTS } from "@/content/excerpts";
import { SUPPORT_WAYS } from "@/content/support";
import { useToast } from "@/hooks/use-toast";
import { sfx } from "@/lib/sfx";

/* ============================================================
   П. 40 — Генератор анонсов: шаблоны постов Boosty/Telegram
   по выбранному фрагменту (номер/название из канона, цитата
   из terminalQuote, ссылка на прод). Тексты — только из
   канона, правятся на месте; результат — в буфер обмена.
   ============================================================ */

const SITE = "https://darkdaro.github.io/History-of-Daro";
const BOOSTY = SUPPORT_WAYS.find((w) => w.id === "boosty")?.href ?? "https://boosty.to/darkdaro";

/** Порядок и подпись главы — по положению в EXCERPTS (канон). */
interface Pick {
  slug: string;
  book: string;
  title: string;
  quote: string;
  lead: string;
  num: number;
}

const PICKS: Pick[] = EXCERPTS.map((e, i) => ({
  slug: e.slug,
  book: e.bookSlug,
  title: e.title,
  quote: e.terminalQuote.text,
  lead: e.lead,
  num: i + 1,
}));

/** «Фрагмент 07 — Холодный старт» для селекта. */
const label = (p: Pick) => `Фрагмент ${String(p.num).padStart(2, "0")} — ${p.title}`;

function templates(p: Pick, quote: string, link: string): { id: string; name: string; text: string }[] {
  return [
    {
      id: "boosty",
      name: "Boosty",
      text: `Новый фрагмент «Истории Даро» — ${p.title}\n\n${quote}\n\nЧитать целиком: ${link}\n\nПродолжение и ранний доступ — на Boosty: ${BOOSTY}`,
    },
    {
      id: "telegram",
      name: "Telegram",
      text: `📡 Фрагмент ${String(p.num).padStart(2, "0")}: ${p.title}\n\n«${quote}»\n\n${link}`,
    },
  ];
}

export function AnnounceGen() {
  const [slug, setSlug] = useState(PICKS[0]?.slug ?? "");
  const [copied, setCopied] = useState<string | null>(null);
  const { toast } = useToast();

  const pick = useMemo(() => PICKS.find((p) => p.slug === slug) ?? PICKS[0], [slug]);
  const link = `${SITE}/excerpts/${pick.slug}`;
  const tpl = templates(pick, pick.quote, link);

  const copy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      sfx("confirm");
      setCopied(id);
      window.setTimeout(() => setCopied(null), 2000);
      toast({
        title: "Сигнал скопирован",
        description: "Анонс передан в буфер обмена.",
      });
    } catch {
      sfx("deny");
      toast({
        variant: "destructive",
        title: "Передача сорвана",
        description: "Браузер не дал доступ к буферу обмена.",
      });
    }
  };

  return (
    <div>
      <label className="mb-2 block font-mono-cyber text-[11px] uppercase tracking-[0.2em] text-white/50">
        Фрагмент из канона
      </label>
      <select
        value={slug}
        onChange={(e) => {
          setSlug(e.target.value);
          sfx("click");
        }}
        className="mb-6 w-full max-w-md border border-white/15 bg-black/60 px-3 py-2 text-sm text-white outline-none focus:border-[var(--neon-cyan)]"
        aria-label="Выбор фрагмента для анонса"
      >
        {PICKS.map((p) => (
          <option key={p.slug} value={p.slug} className="bg-black">
            {label(p)} · том {p.book}
          </option>
        ))}
      </select>

      <div className="grid gap-4 lg:grid-cols-2">
        {tpl.map((t) => (
          <div key={t.id} className="border border-white/10 bg-black/40 p-4">
            <div className="mb-3 flex items-center gap-3">
              <span className="font-mono-cyber text-[11px] uppercase tracking-[0.2em] text-[var(--neon-cyan)]">
                {t.name}
              </span>
              <button
                type="button"
                onClick={() => copy(t.id, t.text)}
                className="ml-auto font-mono-cyber flex items-center gap-2 border border-white/10 px-3 py-1.5 text-[10px] uppercase tracking-[0.25em] text-white/60 transition-colors hover:border-[var(--neon-cyan)]/50 hover:text-[var(--neon-cyan)]"
              >
                {copied === t.id ? (
                  <Check className="h-3 w-3 text-[var(--neon-cyan)]" aria-hidden />
                ) : (
                  <ClipboardCopy className="h-3 w-3" aria-hidden />
                )}
                {copied === t.id ? "Скопировано" : "Копировать"}
              </button>
            </div>
            <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-white/80">
              {t.text}
            </pre>
          </div>
        ))}
      </div>

      <p className="mt-4 text-xs leading-relaxed text-white/40">
        Цитата и название берутся из канона (terminalQuote фрагмента) —
        выдумывать здесь нечего. Ссылка ведёт на прод; тонкие правки
        текста — уже в соцсети после копирования.
      </p>
    </div>
  );
}
