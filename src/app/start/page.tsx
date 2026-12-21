import type { Metadata } from "next";
import { ACCENT_TEXT } from "@/lib/accents";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Chip, CrossLinks, PageHero, SectionHeading } from "@/components/blocks";
import { Corners, Reveal } from "@/components/cyber";
import { BOOKS, EXCERPTS, type Accent } from "@/lib/content";

export const metadata: Metadata = {
  title: "С чего начать",
  description:
    "Маршрут входа в «Историю Даро»: суть мира за три шага, первый фрагмент, тома по порядку и куда идти дальше. Для тех, кто открывает цикл впервые.",
  // Своя OG-карточка (с75): профильная картинка раздела при шере.
  openGraph: {
    title: 'С чего начать — маршрут входа в «Историю Даро»',
    images: [{ url: "/covers/og-start.png", width: 1200, height: 630, alt: 'С чего начать — маршрут входа в «Историю Даро»' }],
  },
  alternates: { canonical: "/start" },
};

/* ============================================================
   /start — маршрут новичка (BACKLOG п. 31).

   Одна страница вместо «где тут что»: суть мира за три шага,
   первый файл для чтения, тома по порядку, выход на остальное.
   Данные — из готовых модулей канона (BOOKS, EXCERPTS); тексты
   шагов собраны из формул, уже живущих на сайте, новой канон-
   информации страница не создаёт.
   ============================================================ */

/** Три шага входа: формулы с существующих страниц цикла. */
const STEPS: { num: string; title: string; text: string; href: string; link: string; accent: Accent }[] = [
  {
    num: "01",
    title: "Мир",
    text: "Хи-Мигата, 2147 год. Семь корпораций делят город под куполами, дождь не заканчивается. Досье города: файлы, активы, перехваты.",
    href: "/world",
    link: "Досье города",
    accent: "cyan",
  },
  {
    num: "02",
    title: "История",
    text: "Актив, который научился уходить с баланса, и те, кто по нему идёт. Хронология событий — от Перелома до засекреченного финала.",
    href: "/story",
    link: "Суть истории",
    accent: "magenta",
  },
  {
    num: "03",
    title: "Герои",
    text: "Личные дела: Николас и Даро, Лина, Айя — и остальные, кто в балансе и вне его. Каждое дело открывается прямо из карточки.",
    href: "/characters",
    link: "Личные дела",
    accent: "amber",
  },
];

export default function StartPage() {
  // Первый файл: «холодный старт» — вход по умолчанию; если слаг
  // когда-нибудь переедет — берём первый из архива, страница не падает.
  const first = EXCERPTS.find((e) => e.slug === "holodnyj-start") ?? EXCERPTS[0];
  const firstBook = BOOKS.find((b) => b.slug === first.bookSlug)!;
  const rest = EXCERPTS.filter((e) => e.slug !== first.slug);

  return (
    <main className="min-h-screen bg-[#05050a] text-white">
      <PageHero
        kicker="Маршрут входа · брифинг новичка"
        title="С чего начать"
        glitch
        lead="Город не выдаёт инструкций новичкам — маршрут заменяет их. Три шага о мире, один файл для чтения и тома по порядку: к концу страницы ясно, где что лежит и с чего открывать цикл."
        accent="cyan"
        breadcrumb={[{ href: "/start", label: "С чего начать" }]}
        rainGlass
      />

      {/* 01 — суть за три шага */}
      <section className="relative py-20 sm:py-24">
        <div className="cyber-grid absolute inset-0 opacity-[0.05]" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            kicker="Три шага о мире"
            title="Вход без спойлеров"
            num="01"
            accent="cyan"
          />
          <div className="mt-10 grid gap-6 sm:grid-cols-3">
            {STEPS.map((s, i) => (
              <Reveal key={s.num} delay={i * 0.08}>
                <Link
                  href={s.href}
                  className="group relative flex h-full flex-col border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-white/25"
                >
                  <Corners color={s.accent} />
                  <span className={`font-display text-3xl ${ACCENT_TEXT[s.accent]}`}>{s.num}</span>
                  <h3 className="font-display mt-4 text-xl uppercase tracking-wide">{s.title}</h3>
                  <p className="font-cyber mt-3 flex-1 text-sm leading-relaxed text-white/70">{s.text}</p>
                  <span
                    className={`font-mono-cyber mt-5 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.3em] ${ACCENT_TEXT[s.accent]}`}
                  >
                    {s.link}
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 02 — первый файл */}
      <section className="relative border-t border-white/5 py-20 sm:py-24">
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            kicker="Чтение начинается здесь"
            title="Первый файл"
            num="02"
            accent="magenta"
          />
          <Reveal className="mt-10">
            <Link
              href={`/excerpts/${first.slug}`}
              className="group relative grid gap-6 border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-white/25 sm:p-9 lg:grid-cols-[1fr_260px]"
            >
              <Corners color={first.accent} />
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <span className={`font-display text-2xl ${ACCENT_TEXT[first.accent]}`}>{firstBook.code}</span>
                  <span className="font-mono-cyber border border-white/15 bg-black/50 px-2.5 py-1 text-[9px] uppercase tracking-[0.25em] text-white/60">
                    {first.label}
                  </span>
                  <span className="font-mono-cyber text-[9px] uppercase tracking-[0.25em] text-white/55">
                    {first.time}
                  </span>
                </div>
                <h3 className="font-display mt-4 text-2xl uppercase leading-snug tracking-wide sm:text-3xl">
                  {first.title}
                </h3>
                <p className={`font-mono-cyber mt-2 text-[10px] uppercase tracking-[0.25em] ${ACCENT_TEXT[first.accent]}`}>
                  {firstBook.volume} · «{firstBook.title}»
                </p>
                <p className="font-cyber mt-5 max-w-2xl text-sm leading-relaxed text-white/70 sm:text-base">
                  {first.lead}
                </p>
                <span
                  className={`font-mono-cyber mt-6 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.3em] ${ACCENT_TEXT[first.accent]}`}
                >
                  Открыть файл
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden />
                </span>
              </div>
              <div className="flex flex-col justify-between gap-5 border-t border-white/10 pt-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                <div className="relative aspect-[2/3] max-h-56 w-full max-w-40 overflow-hidden border border-white/10">
                  <Image
                    src={firstBook.cover}
                    alt={`Обложка тома «${firstBook.title}»`}
                    fill
                    sizes="(max-width: 1024px) 160px, 260px"
                    className="cover-tone object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0a0a16] via-transparent to-transparent" />
                  <p className="font-mono-cyber absolute bottom-2 left-2 text-[8px] uppercase tracking-[0.25em] text-white/60">
                    обложка тома
                  </p>
                </div>
                <div>
                  <p className="font-mono-cyber text-[9px] uppercase tracking-[0.3em] text-white/55">Место действия</p>
                  <p className="font-cyber mt-2 text-sm leading-relaxed text-white/70">{first.place}</p>
                </div>
              </div>
            </Link>
          </Reveal>

          {/* остальные файлы архива — на выбор */}
          <Reveal className="mt-6">
            <div className="border border-white/10 bg-white/[0.02] p-6">
              <p className="font-mono-cyber text-[10px] uppercase tracking-[0.3em] text-white/55">
                {"//"} другие файлы архива: {rest.length}
              </p>
              <ul className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                {rest.map((e) => {
                  const b = BOOKS.find((x) => x.slug === e.bookSlug)!;
                  return (
                    <li key={e.slug}>
                      <Link
                        href={`/excerpts/${e.slug}`}
                        className="font-mono-cyber group inline-flex flex-wrap items-baseline gap-x-3 text-[11px] uppercase tracking-[0.2em] text-white/60 transition-colors hover:text-[var(--neon-cyan)]"
                      >
                        <span className={ACCENT_TEXT[e.accent]}>{b.code}</span>
                        {e.title}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 03 — тома по порядку */}
      <section className="relative border-t border-white/5 py-20 sm:py-24">
        <div className="cyber-grid absolute inset-0 opacity-[0.05]" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            kicker="Полный текст — в томах"
            title="Тома по порядку"
            num="03"
            accent="cyan"
          />
          <div className="mt-10 grid gap-6">
            {BOOKS.map((b, i) => (
              <Reveal key={b.slug} delay={i * 0.08}>
                <Link
                  href={`/books/${b.slug}`}
                  className="group relative grid gap-5 border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-white/25 sm:grid-cols-[110px_1fr] sm:p-8"
                >
                  <Corners color={b.accent} />
                  <div className="flex items-start justify-between sm:block">
                    <span className={`font-display text-3xl ${ACCENT_TEXT[b.accent]}`}>{b.code}</span>
                    <Chip accent={b.accent}>{b.status}</Chip>
                  </div>
                  <div>
                    <h3 className="font-display text-xl uppercase leading-snug tracking-wide sm:text-2xl">
                      {b.volume} · «{b.title}»
                    </h3>
                    <p className="font-cyber mt-3 max-w-3xl text-sm leading-relaxed text-white/70">{b.logline}</p>
                    <span
                      className={`font-mono-cyber mt-4 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.3em] ${ACCENT_TEXT[b.accent]}`}
                    >
                      Открыть том
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* куда дальше */}
      <CrossLinks
        intro="После томов мир разложен по полкам: схема города, хронология событий, словарь терминов и визуальный архив."
        links={[
          { href: "/map", label: "Карта города" },
          { href: "/timeline", label: "Таймлайн 2147" },
          { href: "/glossary", label: "Глоссарий" },
          { href: "/gallery", label: "Галерея" },
        ]}
      />
    </main>
  );
}
