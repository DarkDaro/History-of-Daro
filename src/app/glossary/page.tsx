import type { Metadata } from "next";
import { CrossLinks, PageHero } from "@/components/blocks";
import { Reveal } from "@/components/cyber";
import { GlossaryLevels } from "@/components/glossary-levels";

export const metadata: Metadata = {
  openGraph: {
    title: "Глоссарий — словарь мира",
    images: [{ url: "/covers/og-glossary.png", width: 1200, height: 630, alt: "Глоссарий мира — История Даро" }],
  },
  title: "Глоссарий",
  description:
    "Словарь мира «Истории Даро»: общий язык жанра, знакомые слова со сдвигом смысла, собственные термины Хи-Мигаты, имена проектов, бытовые реалии и сленг фракций. Версия 1.1 — редакция автора.",
  alternates: { canonical: "/glossary" },
};

export default function GlossaryPage() {
  return (
    <main className="min-h-screen bg-[#05050a] text-white">
      <PageHero
        kicker="Словарь мира · версия 1.1 · редакция автора"
        title="Глоссарий"
        glitch
        lead="Город говорит на шести слоях сразу: общим языком жанра, знакомыми словами со сдвинутым смыслом, собственным лексиконом реестров, именами операций, бытовыми реалиями — и сленгом фракций. Этот словарь собирает всё, чтобы читатель, зашедший с середины, не тону в «Периметре Зеро», «Резонансе» и «балансе». Часть терминов публикуется впервые."
        accent="cyan"
        breadcrumb={[{ href: "/glossary", label: "Глоссарий" }]}
      />

      {/* уровни словаря + спойлер-режим «прочитано до…» (BACKLOG п.42) */}
      <GlossaryLevels />

      {/* финальная цитата */}
      <section className="relative border-t border-white/10 py-20 sm:py-24">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <Reveal>
            <p className="font-cyber text-xl italic leading-relaxed text-white/85 sm:text-2xl">
              «Система идентификации целей активирована».
            </p>
            <p className="font-mono-cyber mt-5 text-xs uppercase tracking-[0.3em] text-white/50">
              — Искин · голос, который слышат все, кто попал внутрь
            </p>
          </Reveal>
        </div>
      </section>
      {/* куда дальше */}
      <CrossLinks
        intro="За каждым термином стоит раздел: досье мира объясняет устройство города, каталог имплантов — железо, личные дела — тех, кто им живет."
        links={[
          { href: "/world", label: "Мир · досье" },
          { href: "/implants", label: "Импланты · каталог" },
          { href: "/characters", label: "Персонажи · дела" },
        ]}
      />
    </main>
  );
}
