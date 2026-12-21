"use client";

import Link from "next/link";
import { ACCENT_TEXT, ACCENT_BORDER, ACCENT_LINE } from "@/lib/accents";
import { SectionHeading } from "@/components/blocks";
import { Reveal } from "@/components/cyber";
import { SpoilerToggle } from "@/components/spoiler-toggle";
import { isSpoilerHidden, resolveReadLevel } from "@/lib/read-up-to";
import { useReadUpTo } from "@/lib/use-read-up-to";
import { GLOSSARY, type Accent } from "@/lib/content";

/* ============================================================
   Уровни словаря на /glossary (п.42 BACKLOG): серверная страница
   отдаёт PageHero/цитату/CrossLinks, рендер уровней — клиентский,
   чтобы спойлер-режим «прочитано до…» фильтровал карточки на лету
   (SSR HTML не меняется: клиентские компоненты рендерятся на сервере
   тоже, дефолт «всё» = открытый сайт).
   ============================================================ */

export function GlossaryLevels() {
  const upTo = useReadUpTo();
  const readLevel = resolveReadLevel(upTo);

  return (
    <>
      {/* спойлер-режим «прочитано до…» (BACKLOG п.42) */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SpoilerToggle className="border border-white/10 bg-white/[0.02] px-4 py-3" />
      </div>

      {/* уровни словаря */}
      {GLOSSARY.map((level, li) => {
        const openEntries = level.entries.filter(
          (e) => !isSpoilerHidden(e.spoiler, readLevel),
        );
        return (
          <section
            key={level.id}
            className={`relative py-20 sm:py-24 ${li > 0 ? "border-t border-white/10" : ""}`}
          >
            {li % 2 === 1 && <div className="cyber-grid absolute inset-0 opacity-[0.05]" aria-hidden />}
            <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <SectionHeading kicker={level.kicker} title={level.title} num={level.num} accent={level.accent as Accent} />
              <Reveal>
                <p className="mt-6 max-w-3xl font-cyber text-sm leading-relaxed text-white/60 sm:text-base">
                  {level.lead}
                </p>
              </Reveal>

              {openEntries.length === 0 ? (
                <p className="font-mono-cyber mt-10 border border-white/10 bg-white/[0.02] px-4 py-3 text-[10px] uppercase tracking-[0.25em] text-white/45">
                  {"> спойлер-режим: термины этого раздела за пределами «прочитано до» — скрыты"}
                </p>
              ) : (
                <div className="mt-10 grid gap-6 sm:grid-cols-2">
                  {openEntries.map((e, i) => (
                    <Reveal key={e.id} delay={(i % 2) * 0.07}>
                      <article
                        id={e.id}
                        className={`group relative h-full scroll-mt-28 border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm transition-colors ${ACCENT_BORDER[e.accent]}`}
                      >
                        <div className="flex items-baseline justify-between gap-3">
                          <h3 className={`font-display text-xl uppercase tracking-wide ${ACCENT_TEXT[e.accent]}`}>
                            {e.term}
                          </h3>
                          {e.kind && (
                            <span className="font-mono-cyber min-w-0 text-right break-words text-[9px] uppercase tracking-[0.25em] text-white/55">
                              {/* сессия 31: без shrink-0 — длинный kind с разрядкой
                                  вылезал за экран на 320px; min-w-0 разрешает сжаться */}
                              {e.kind}
                            </span>
                          )}
                        </div>
                        <div className={`mt-3 h-px w-14 ${ACCENT_LINE[e.accent]}`} aria-hidden />
                        <p className="font-cyber mt-4 text-sm leading-relaxed text-white/70">{e.text}</p>
                        {(e.href || e.also) && (
                          <div className="mt-5 flex flex-col items-start gap-2.5">
                            {e.href && (
                              <Link
                                href={e.href}
                                className="font-mono-cyber inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.25em] text-white/50 transition-colors hover:text-[var(--neon-cyan)]"
                              >
                                {"//"} {e.hrefLabel ?? "на сайте"}
                                <span aria-hidden className="transition-transform group-hover:translate-x-1">
                                  →
                                </span>
                              </Link>
                            )}
                            {e.also && (
                              <Link
                                href={e.also.href}
                                className="font-mono-cyber inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.25em] text-white/50 transition-colors hover:text-[var(--neon-magenta)]"
                              >
                                {"//"} {e.also.label}
                                <span aria-hidden className="transition-transform group-hover:translate-x-1">
                                  →
                                </span>
                              </Link>
                            )}
                          </div>
                        )}
                      </article>
                    </Reveal>
                  ))}
                </div>
              )}
            </div>
          </section>
        );
      })}
    </>
  );
}
