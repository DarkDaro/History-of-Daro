import type { Metadata } from "next";
import { ACCENT_TEXT, ACCENT_BORDER } from "@/lib/accents";
import Link from "next/link";
import { PageHero, SectionHeading, CrossLinks } from "@/components/blocks";
import { Corners, Reveal } from "@/components/cyber";
import { BOOKS } from "@/lib/content";

export const metadata: Metadata = {
  title: "Расписание выхода",
  description:
    "Что и когда выходит в цикле «История Даро»: статус трёх томов трилогии, состав актов и где ловить сигнал о новых главах — RSS, подписка, Boosty.",
  // Своя OG-карточка (с75): профильная картинка раздела при шере.
  openGraph: {
    title: 'Расписание выхода — История Даро',
    images: [{ url: "/covers/og-schedule.png", width: 1200, height: 630, alt: 'Расписание выхода — История Даро' }],
  },
  alternates: { canonical: "/schedule" },
};

/* ============================================================
   /schedule — расписание выхода (BACKLOG п. 35).

   Источник данных — модуль BOOKS (статусы томов, акты).
   Правило страницы: НИКАКИХ выдуманных дат. Боевых дат выхода
   томов автор пока не передавал — в графе даты честное
   «уточняется»; когда автор назовёт даты, они вписываются
   в BOOKS (поле published с комментарием-оговоркой) и
   раскладываются отсюда же. Записи «дата записи досье» из
   RSS — даты ленты, а не даты релиза книг: здесь они не
   выдаются за расписанием.
   ============================================================ */

const accentOf = (slug: string) => (slug === "tom-1" ? "cyan" : slug === "tom-2" ? "magenta" : "amber") as
  | "cyan"
  | "magenta"
  | "amber";

export default function SchedulePage() {
  return (
    <main className="min-h-screen bg-[#05050a] text-white">
      <PageHero
        kicker="Эфир · что и когда выходит"
        title="Расписание выхода"
        glitch
        accent="cyan"
        lead="Сводка передатчика: где сейчас каждый том трилогии, из чего он состоит и как узнать первым, когда главы выйдут в эфир. Даты выходов называет автор — в графах ниже только подтверждённые статусы."
        breadcrumb={[{ href: "/schedule", label: "Расписание выхода" }]}
      />

      {/* тома */}
      <section className="relative py-16 sm:py-20">
        <div className="cyber-grid absolute inset-0 opacity-[0.05]" aria-hidden />
        <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <SectionHeading num="35" kicker="таблица томов" title="Трилогия" />
          <div className="mt-8 grid gap-6">
            {BOOKS.map((b, i) => {
              const accent = accentOf(b.slug);
              return (
                <Reveal key={b.slug} delay={i * 0.06}>
                  <article className="group relative border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm transition-colors duration-300 hover:border-white/25 sm:p-7">
                    <Corners color={accent} />
                    <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
                      <p className={`font-mono-cyber text-[9px] uppercase tracking-[0.35em] ${ACCENT_TEXT[accent]}`}>
                        {b.volume} · {b.code}
                      </p>
                      <p className="font-mono-cyber text-[9px] uppercase tracking-[0.25em] text-white/50">
                        статус: {b.status.toLowerCase()}
                      </p>
                    </div>
                    <h2 className="font-display mt-3 text-xl uppercase leading-snug tracking-wide sm:text-2xl">
                      {b.title}
                    </h2>
                    <p className="font-cyber mt-3 text-sm leading-relaxed text-white/70">{b.logline}</p>

                    {b.acts ? (
                      <div className="mt-5">
                        <p className="font-mono-cyber text-[9px] uppercase tracking-[0.3em] text-white/40">
                          {"// состав:"} {b.acts.length}{" "}
                          {b.acts.length === 3 ? "акта" : "актов"}
                        </p>
                        <ul className="font-mono-cyber mt-3 space-y-1.5 text-[11px] uppercase tracking-[0.15em] text-white/60">
                          {b.acts.map((a) => (
                            <li key={a.title}>{a.title}</li>
                          ))}
                        </ul>
                      </div>
                    ) : (
                      <p className="font-mono-cyber mt-5 text-[10px] uppercase tracking-[0.2em] text-white/40">
                        Состав сюжета классифицирован
                      </p>
                    )}

                    <div className="mt-6 flex flex-wrap items-center gap-4">
                      <span
                        className={`font-mono-cyber inline-block border ${ACCENT_BORDER[accent]} bg-black/40 px-4 py-2.5 text-[11px] uppercase tracking-[0.25em] ${ACCENT_TEXT[accent]}`}
                      >
                        Дата выхода: уточняется
                      </span>
                      <Link
                        href={`/books/${b.slug}`}
                        className="font-mono-cyber text-[11px] uppercase tracking-[0.25em] text-white/60 transition-colors hover:text-white"
                      >
                        Досье тома →
                      </Link>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* как ловить сигнал */}
      <section className="relative py-8 sm:py-12">
        <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <SectionHeading num="02" kicker="сигнал" title="Как узнать первым" />
          <div className="font-cyber mt-6 space-y-5 text-sm leading-relaxed text-white/70">
            <p>
              Как только дата выхода очередного тома или главы будет подтверждена, сигнал
              уйдёт сразу по всем каналам: RSS-лента подхватит запись автоматически, форма
              подписки на главной доставит анонс в почту, а на Boosty анонсы и ранние
              фрагменты выходят раньше общего эфира.
            </p>
            <p>
              Регулярная часть эфира не привязана к датам томов: фрагменты пополняют
              читалку, хроники — восстановленные записи города, цитаты — перехваченный
              эфир. Все они собираются в RSS без ручных шагов — подписка один раз, дальше
              лента работает сама.
            </p>
          </div>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/feed.xml"
              target="_blank"
              rel="noopener noreferrer"
              className={`font-mono-cyber inline-block border ${ACCENT_BORDER.cyan} bg-black/40 px-4 py-2.5 text-[11px] uppercase tracking-[0.25em] ${ACCENT_TEXT.cyan} transition-colors hover:bg-white/[0.04]`}
            >
              RSS-лента →
            </Link>
            <Link
              href="/#subscribe"
              className={`font-mono-cyber inline-block border ${ACCENT_BORDER.magenta} bg-black/40 px-4 py-2.5 text-[11px] uppercase tracking-[0.25em] ${ACCENT_TEXT.magenta} transition-colors hover:bg-white/[0.04]`}
            >
              Форма подписки →
            </Link>
          </div>
        </div>
      </section>

      <CrossLinks
        intro="Рядом: досье трёх томов с синопсисами, читалка фрагментов и узел связи — где спросить автора напрямую."
        links={[
          { href: "/books", label: "Книги" },
          { href: "/excerpts", label: "Фрагменты" },
          { href: "/contact", label: "Выход на связь" },
        ]}
      />
    </main>
  );
}
