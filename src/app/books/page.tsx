import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Chip, CrossLinks, PageHero, SceneBanner, TerminalQuote } from "@/components/blocks";
import { Reveal } from "@/components/cyber";
import { BOOKS, SYNOPSIS_SHORT, VISUALS } from "@/lib/content";
import { AUTHOR_NODE, JsonLd } from "@/components/seo";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  openGraph: {
    title: "Книги цикла",
    // с75: основная карточка + OG-версии обложек томов (og-tom-1..3
    // раньше были вне оборота) — соцсети показывают набор изображений.
    images: [
      { url: "/covers/og-books.png", width: 1200, height: 630, alt: "Книги цикла — История Даро" },
      { url: "/covers/og-tom-1.png", width: 1200, height: 630, alt: "Том I · Красный сдвиг" },
      { url: "/covers/og-tom-2.png", width: 1200, height: 630, alt: "Том II · Стеклянные небеса" },
      { url: "/covers/og-tom-3.png", width: 1200, height: 630, alt: "Том III · Пепел и неон" },
    ],
  },
  title: "Книги цикла",
  description:
    "Три тома цикла «История Даро»: «Красный сдвиг» (готов к публикации), «Стеклянные небеса» (редактура), «Пепел и неон» (в работе). Антиутопия, боевик, неонуар.",
  alternates: { canonical: "/books" },
};

export default function BooksPage() {
  return (
    <main className="min-h-screen bg-[#05050a] text-white">
      {/* Schema.org: серия книг и входящие в неё тома */}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BookSeries",
          name: "История Даро",
          url: `${SITE_URL}/books`,
          inLanguage: "ru",
          author: AUTHOR_NODE,
          hasPart: BOOKS.map((b) => ({
            "@type": "Book",
            name: `«${b.title}»`,
            url: `${SITE_URL}/books/${b.slug}`,
            abstract: b.logline,
            inLanguage: "ru",
            creativeWorkStatus: b.status,
          })),
        }}
      />
      <PageHero
        kicker="Каталог цикла · 3 тома"
        title="Книги"
        lead="Замысел — от трёх до пяти романов. Первый готов к публикации, второй завершён и проходит редактуру, третий в работе. Каждый том можно открыть отдельно: аннотация, узлы сюжета и место в общей войне."
        breadcrumb={[{ href: "/books", label: "Книги" }]}
      />

      {/* панорама Хи-Мигаты — город, в котором всё происходит */}
      <section className="relative pb-6 pt-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SceneBanner
            src={VISUALS.city}
            alt="Ночная панорама Хи-Мигаты: башни консорциума, неон и вечный дождь"
            caption="ХИ-МИГАТА · ОБЩИЙ ПЛАН · 2147 · АРХИВ КОНСОРЦИУМА"
            accent="magenta"
            priority
          />
        </div>
      </section>

      {/* анонс цикла — краткий синопсис от автора */}
      <section className="relative pb-4 pt-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="beam-border-static p-7 sm:p-10">
              <p className="font-mono-cyber text-[10px] uppercase tracking-[0.35em] neon-cyan">
                Анонс цикла · текст автора
              </p>
              <div className="mt-5 max-w-4xl space-y-4">
                {SYNOPSIS_SHORT.map((p, i) => (
                  <p
                    key={i}
                    className={`font-cyber leading-relaxed ${
                      i === 0 ? "text-white/85 sm:text-base" : "text-sm text-white/65 sm:text-base"
                    }`}
                  >
                    {p}
                  </p>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="relative py-20 sm:py-24">
        <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">
          {BOOKS.map((book, i) => (
            <Reveal key={book.slug} delay={i * 0.05}>
              <article className="group relative grid gap-8 border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm transition-colors hover:border-white/25 sm:p-8 lg:grid-cols-[280px_1fr]">
                {/* обложка */}
                <Link
                  href={`/books/${book.slug}`}
                  className="relative block aspect-[3/4] w-full max-w-[280px] overflow-hidden border border-white/10"
                >
                  <Image
                    src={book.cover}
                    alt={`Обложка тома «${book.title}»`}
                    fill
                    sizes="(max-width: 1024px) 100vw, 280px"
                    className="cover-tone object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <span className="font-mono-cyber absolute left-3 top-3 border border-white/20 bg-black/70 px-3 py-1.5 text-[10px] tracking-[0.3em]">
                    {book.volume}
                  </span>
                  <span
                    aria-hidden
                    className="ghost-num font-display absolute -bottom-3 right-3 z-20 text-6xl"
                  >
                    {book.code}
                  </span>
                  <span className="card-scan" aria-hidden />
                </Link>

                {/* текст */}
                <div className="flex flex-col">
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="font-display text-3xl uppercase tracking-wide">{book.title}</h2>
                    <Chip accent={book.accent}>{book.status}</Chip>
                  </div>
                  <p className="font-mono-cyber mt-2 text-[10px] uppercase tracking-[0.25em] text-white/40">
                    {book.pages} · {book.tags.join(" ")}
                  </p>
                  <p className="font-cyber mt-5 text-base leading-relaxed text-white/80">
                    {book.logline}
                  </p>
                  <p className="font-cyber mt-4 text-sm leading-relaxed text-white/55">
                    {book.synopsis[0]}
                  </p>
                  <div className="mt-6 flex flex-wrap items-center gap-4">
                    <Link
                      href={`/books/${book.slug}`}
                      className="btn-beam inline-flex items-center gap-2 border border-white/15 bg-white/5 px-6 py-3 font-mono-cyber text-xs uppercase tracking-widest text-white/80 transition-colors hover:border-[var(--neon-cyan)] hover:text-[var(--neon-cyan)]"
                    >
                      Открыть том
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                    </Link>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}

          <Reveal>
            <div className="beam-border-static p-8 text-center">
              <p className="font-mono-cyber text-xs uppercase tracking-[0.35em] text-white/40">
                ТОМ IV+ {"//"} СЮЖЕТ КЛАССИФИЦИРОВАН
              </p>
              <p className="font-cyber mt-2 text-sm text-white/55">
                Цикл задуман на 3–5 романов. Новые тома появятся здесь — следите за сигналом.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="relative border-t border-white/10 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <TerminalQuote
            text="Война не окончена. Она просто сменила владельца."
            source="ПЕПЕЛ И НЕОН · ТИЗЕР"
          />
        </div>
      </section>
      {/* куда дальше */}
      <CrossLinks
        intro="Том — это остов: между главами живут хроники, по героям расходятся личные дела, а как выглядит этот мир — показывает галерея."
        links={[
          { href: "/excerpts", label: "Фрагменты · читалка" },
          { href: "/chronicles", label: "Хроники · между томами" },
          { href: "/gallery", label: "Галерея · обложки и сцены" },
        ]}
      />
    </main>
  );
}
