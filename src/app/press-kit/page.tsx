import type { Metadata } from "next";
import { PageHero, SectionHeading } from "@/components/blocks";
import { Corners } from "@/components/cyber";
import { BOOKS } from "@/content/books";
import { EXCERPTS } from "@/content/excerpts";
import { CHARACTERS } from "@/content/characters";
import { SUPPORT_WAYS } from "@/content/support";
import { asset } from "@/content/shared";
import { SITE_URL as SITE } from "@/lib/site";

/* ============================================================
   П. 44 — Пресс-кит: материалы для стримеров, обзорщиков и
   прессы. Всё из готовых артефактов и канона: обложки томов
   (public/covers), логотип, краткие описания (лиды фрагментов),
   живые ссылки. Без цены и продающих обещаний — правило
   «Не делаем»: покупка живёт на Boosty.
   ============================================================ */

export const metadata: Metadata = {
  // Своя OG-карточка: при шере профильная картинка автора/проекта
  // вместо общей главной (аудит 2026-12-12 §10.6).
  openGraph: {
    title: "Пресс-кит — История Даро",
    images: [{ url: "/covers/og-presskit.png", width: 1200, height: 630, alt: "Пресс-кит «Истории Даро» — материалы для прессы" }],
  },
  title: "Пресс-кит",
  description:
    "«История Даро» — материалы для обзорщиков и прессы: обложки, логотип, описания томов, факты о проекте.",
  // Свой canonical: без него страница канонизировалась на главную
  // (аудит 2026-12-12, P1 — риск исключения из индекса).
  alternates: {
    canonical: "/press-kit",
  },
};

const BOOSTY = SUPPORT_WAYS.find((w) => w.id === "boosty")?.href ?? "https://boosty.to/darkdaro";

/** Лид первого фрагмента тома — каноновый бла-бг книги. */
function bookBlurb(bookSlug: string): string {
  const first = EXCERPTS.find((e) => e.bookSlug === bookSlug);
  return first?.lead ?? "";
}

export default function PressKitPage() {
  const facts = [
    { n: String(BOOKS.length), label: "тома цикла" },
    { n: String(EXCERPTS.length), label: "фрагментов выложено" },
    { n: String(CHARACTERS.length), label: "досье в кодексе" },
    { n: "RSS", label: "подписка без посредников" },
  ];

  return (
    <div>
      <PageHero
        kicker="для стримеров, обзорщиков и прессы"
        title="Пресс-кит"
        lead="Обложки, логотип и краткие описания «Истории Даро» — забирайте для обзоров, видео и статей. Всё некоммерческое: тексты читаются бесплатно, поддержка — добровольная."
        accent="magenta"
      />

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading num="01" kicker="факты" title="О проекте" />
        <div className="mt-8 grid gap-4 sm:grid-cols-4">
          {facts.map((f) => (
            <div key={f.label} className="relative border border-white/10 bg-black/40 p-5">
              <Corners />
              <p className="font-display text-3xl text-[var(--neon-cyan)]">{f.n}</p>
              <p className="mt-1 text-sm text-white/50">{f.label}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 max-w-3xl text-sm leading-relaxed text-white/60">
          «История Даро» — киберпанк-роман, который автор публикует по
          фрагментам: мрачный мегаполис Хи-Мигата, человек без строки
          гражданина и тень, которая сильнее любого импланта. Сайт —
          витрина мира: кодекс досье, хронология, карта города, терминальная
          читалка. Адрес: {SITE}. Публичный сайт, ссылаться можно без
          согласования; тексты — некоммерческое чтение с сайта.
        </p>
      </section>

      <section className="border-t border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeading num="02" kicker="материалы" title="Обложки томов" />
          <p className="mt-4 text-sm text-white/50">
            PNG для превью и видео; клик — скачать файл.
          </p>
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {BOOKS.map((b, i) => (
              <li key={b.slug} className="border border-white/10 bg-black/40 p-4">
                <a
                  href={asset(`/covers/book${i + 1}.png`)}
                  download
                  className="block overflow-hidden border border-white/10"
                  aria-label={`Скачать обложку тома «${b.title}»`}
                >
                  <img
                    src={asset(`/covers/book${i + 1}.png`)}
                    alt={`Обложка тома «${b.title}»`}
                    className="w-full transition-transform hover:scale-[1.02]"
                    loading="lazy"
                  />
                </a>
                <h3 className="mt-3 font-display text-lg uppercase tracking-wide text-white">
                  {b.title}
                </h3>
                <p className="font-mono-cyber mt-1 text-[10px] uppercase tracking-[0.2em] text-white/40">
                  {b.status}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-white/55">{bookBlurb(b.slug)}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeading num="03" kicker="фирстиль" title="Логотип и фон" />
          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <a
              href={asset("/logo.svg")}
              download
              className="flex items-center justify-center border border-white/10 bg-black/40 p-8 transition-colors hover:border-[var(--neon-cyan)]/50"
              aria-label="Скачать логотип SVG"
            >
              <img src={asset("/logo.svg")} alt="Логотип «Истории Даро»" className="h-24" loading="lazy" />
            </a>
            <a
              href={asset("/covers/hero-city.png")}
              download
              className="flex items-center justify-center overflow-hidden border border-white/10 bg-black/40 transition-colors hover:border-[var(--neon-cyan)]/50"
              aria-label="Скачать арт города"
            >
              <img
                src={asset("/covers/hero-city.png")}
                alt="Арт: Хи-Мигата"
                className="h-40 object-cover"
                loading="lazy"
              />
            </a>
          </div>
        </div>
      </section>

      <section className="border-t border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeading num="04" kicker="контакты" title="Связь и ссылки" />
          <ul className="mt-6 space-y-2 font-mono-cyber text-sm">
            <li className="text-white/60">
              Boosty автора: <a className="text-[var(--neon-cyan)] hover:underline" href={BOOSTY} target="_blank" rel="noopener noreferrer">{BOOSTY}</a>
            </li>
            <li className="text-white/60">
              RSS лента фрагментов: <a className="text-[var(--neon-cyan)] hover:underline" href={`${SITE}/feed.xml`}>{SITE}/feed.xml</a>
            </li>
            <li className="text-white/60">
              Начать чтение: <a className="text-[var(--neon-cyan)] hover:underline" href={`${SITE}/start`}>{SITE}/start</a>
            </li>
          </ul>
        </div>
      </section>

      {/* Арты для обзоров (с75): свежий арт-пак с74 — файлы для
          статей и превью, клик — скачать. Полный архив — /gallery. */}
      <section className="border-t border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeading num="05" kicker="визуал" title="Арты для обзоров" />
          <p className="mt-4 text-sm text-white/50">
            Свежий арт-пак (сцены и портреты из канона): клик — скачать файл. Полный архив с подписями — <a href={asset("/gallery")} className="text-[var(--neon-cyan)] hover:underline">галерея</a>.
          </p>
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { src: "/img/scenes/scene-impulse.webp", alt: "Импульсный скачок — агент Келл" },
              { src: "/img/scenes/scene-eclipse.webp", alt: "Проект «Эклипс» — активация Немезиды" },
              { src: "/img/scenes/scene-signal.webp", alt: "«Следите за сигналом» — вещание сопротивления" },
              { src: "/img/chars/kell.webp", alt: "Келл, агент Лорда Скорпиона" },
              { src: "/img/gallery/elaine-portrait.webp", alt: "Элайн — двойной агент" },
              { src: "/img/gallery/anna-portrait.webp", alt: "Анна — жертва проекта «Восход»" },
            ].map((art) => (
              <li key={art.src} className="border border-white/10 bg-black/40 p-4">
                <a
                  href={asset(art.src)}
                  download
                  className="block overflow-hidden border border-white/10"
                  aria-label={`Скачать арт: ${art.alt}`}
                >
                  <img src={asset(art.src)} alt={art.alt} className="w-full transition-transform hover:scale-[1.02]" loading="lazy" />
                </a>
                <p className="mt-3 text-xs leading-relaxed text-white/55">{art.alt}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
