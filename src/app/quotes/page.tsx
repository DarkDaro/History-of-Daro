import type { Metadata } from "next";
import Link from "next/link";
import { CrossLinks, PageHero, SectionHeading } from "@/components/blocks";
import { QuoteCopyButton } from "@/components/quote-copy-button";
import { Corners, Reveal } from "@/components/cyber";
import { CHARACTERS, EXCERPTS, type Accent } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Цитаты",
  description:
    "Перехваченный эфир «Истории Даро»: цитаты томов и личных дел — кнопка копирует цитату с подписью и ссылкой, готовый материал для анонсов в соцсетях.",
  alternates: { canonical: "/quotes" },
};

/* ============================================================
   /quotes — «Цитаты» (BACKLOG п. 43).

   Канон-источники только из src/content/*: терминальные цитаты
   фрагментов (terminalQuote) и цитаты личных дел (quote у
   CodexEntry) — тексты не переписываются, атрибуция ведёт в
   источник. Кнопка копирования собирает готовый материал для
   анонса: цитата, подпись, ссылка на источник. Канон не
   расширяется.
   ============================================================ */

const ACCENT_TEXT: Record<Accent, string> = {
  cyan: "neon-cyan",
  magenta: "neon-magenta",
  amber: "text-[var(--neon-amber)]",
};

const ACCENT_BORDER: Record<Accent, string> = {
  cyan: "border-[var(--neon-cyan)]/40",
  magenta: "border-[var(--neon-magenta)]/40",
  amber: "border-[var(--neon-amber)]/40",
};

/** Терминальные цитаты фрагментов — «перехваты эфира». */
const wireQuotes = EXCERPTS.map((e) => ({
  text: e.terminalQuote.text,
  source: e.terminalQuote.source,
  href: `/excerpts/${e.slug}`,
  accent: e.accent,
  excerptTitle: e.title,
}));

/** Цитаты личных дел — голоса досье. */
const dossierQuotes = CHARACTERS.filter((r) => r.quote).map((r) => ({
  text: r.quote as string,
  name: r.name,
  id: r.id,
  href: `/characters#${r.id}`,
  accent: r.accent,
}));

function wirePayload(text: string, source: string, href: string): string {
  return `«${text}»\n— ${source} · «История Даро»\n${SITE_URL}${href}`;
}

function dossierPayload(text: string, name: string, href: string): string {
  return `«${text}»\n— личное дело ${name} · «История Даро»\n${SITE_URL}${href}`;
}

export default function QuotesPage() {
  return (
    <main className="min-h-screen bg-[#05050a] text-white">
      <PageHero
        kicker="Перехваченный эфир · материал для анонсов"
        title="Цитаты"
        glitch
        accent="magenta"
        lead="Строки, которые сопротивление выловило из эфира и личных дел. Кнопка на каждой карточке копирует цитату вместе с подписью и ссылкой на источник — готовый материал для поста, не нужно перепечатывать."
        breadcrumb={[{ href: "/quotes", label: "Цитаты" }]}
      />

      {/* перехваты: терминальные цитаты фрагментов */}
      <section className="relative py-20 sm:py-24">
        <div className="cyber-grid absolute inset-0 opacity-[0.05]" aria-hidden />
        <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <SectionHeading kicker="Эфир томов" title="Перехваты" num="01" accent="cyan" />
          <Reveal className="mb-10">
            <p className="font-cyber mx-auto max-w-2xl text-sm leading-relaxed text-white/60">
              Терминальные строки из фрагментов трёх томов — те же, что
              светятся в читалке при расшифровке файла.
            </p>
          </Reveal>
          <div className="grid gap-6">
            {wireQuotes.map((q, i) => (
              <Reveal key={q.href} delay={i * 0.06}>
                <article className="group relative border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm transition-colors duration-300 hover:border-white/25 sm:p-8">
                  <Corners color={q.accent} />
                  <p className={`font-mono-cyber text-[9px] uppercase tracking-[0.35em] ${ACCENT_TEXT[q.accent]}`}>
                    {"// перехват"} {String(i + 1).padStart(2, "0")} · {q.source}
                  </p>
                  <blockquote className="font-cyber mt-4 text-base leading-relaxed text-white/85 sm:text-lg">
                    «{q.text}»
                  </blockquote>
                  <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-white/10 pt-4">
                    <Link
                      href={q.href}
                      className={`font-mono-cyber text-[11px] uppercase tracking-[0.25em] ${ACCENT_TEXT[q.accent]} transition-opacity hover:opacity-70`}
                    >
                      Фрагмент «{q.excerptTitle}» →
                    </Link>
                    <QuoteCopyButton
                      payload={wirePayload(q.text, q.source, q.href)}
                      label={`Копировать цитату: ${q.source.toLowerCase()}`}
                    />
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* цитаты личных дел */}
      <section className="relative border-t border-white/10 py-20 sm:py-24">
        <div className="cyber-grid absolute inset-0 opacity-[0.05]" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading kicker="Голоса досье" title="Из личных дел" num="02" accent="magenta" />
          <Reveal className="mb-10">
            <p className="font-cyber mx-auto max-w-2xl text-sm leading-relaxed text-white/60">
              Графа «цитата» из досье персонажей: то, что аналитики
              сопротивления внесли в дело. Полные файлы — в реестре.
            </p>
          </Reveal>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {dossierQuotes.map((q, i) => (
              <Reveal key={q.id} delay={(i % 3) * 0.06}>
                <article className="group relative flex h-full flex-col border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm transition-colors duration-300 hover:border-white/25">
                  <Corners color={q.accent} />
                  <p className={`font-mono-cyber text-[9px] uppercase tracking-[0.3em] ${ACCENT_TEXT[q.accent]}`}>
                    {q.id}
                  </p>
                  <blockquote className="font-cyber mt-4 flex-1 text-sm leading-relaxed text-white/80">
                    «{q.text}»
                  </blockquote>
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-t border-white/10 pt-4">
                    <Link
                      href={q.href}
                      className={`font-mono-cyber text-[10px] uppercase tracking-[0.2em] ${ACCENT_TEXT[q.accent]} transition-opacity hover:opacity-70`}
                    >
                      {q.name} →
                    </Link>
                    <QuoteCopyButton
                      payload={dossierPayload(q.text, q.name, q.href)}
                      label={`Копировать цитату: личное дело ${q.name}`}
                    />
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CrossLinks
        intro="Цитата — вход с улицы. Полные файлы — в читалке фрагментов и реестре личных дел, визуальный архив — отдельной страницей."
        links={[
          { href: "/excerpts", label: "Фрагменты" },
          { href: "/characters", label: "Личные дела" },
          { href: "/gallery", label: "Галерея" },
        ]}
      />
    </main>
  );
}
