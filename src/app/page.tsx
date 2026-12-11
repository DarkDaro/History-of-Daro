import Link from "next/link";
import { Feather, User } from "lucide-react";
import { BootOverlay } from "@/components/cyber";
import { HomeHero } from "@/components/home/hero";
import { HomeEssence } from "@/components/home/essence";
import { HomeWhy } from "@/components/home/why-hooks";
import { HomeBooks } from "@/components/home/books-strip";
import { HomeQuote } from "@/components/home/quote-block";
import { HomeSubscribe } from "@/components/home/subscribe-section";

/* ============================================================
   ИСТОРИЯ ДАРО — главная (сессия 26: лаконичная версия).
   Даро — человек, которого нет в реестрах. Город — Хи-Мигата.
   С прошлого варианта (архив archive/2026-12-07/home-v1.tsx.txt)
   убраны: «Справочник цикла» (сетка разделов), тизер хроник,
   блоки-из-контента HOMEPAGE_BLOCKS (сессия 28: неон вернули —
   перегружена была информация, а не стиль).
   Убранная информация живёт на своих страницах: справочник
   разделов — в меню шапки, хроники — /chronicles, цифры — /world,
   хронология — /timeline, арсенал — /armory.

   П. 54а (сессия 48): секции разнесены в components/home/* —
   страница стала серверным компонентом, клиентские островки
   (motion/параллакс) — в своих файлах.
   ============================================================ */

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col overflow-x-clip bg-[#05050a] text-white">
      <BootOverlay />
      <HomeHero />
      <HomeEssence />
      <HomeWhy />
      <HomeBooks />
      <HomeQuote />
      <HomeSubscribe />

      {/* ======================= АВТОР (тизер) ======================= */}
      <section className="relative border-t border-white/10 py-20">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-6 px-4 text-center sm:px-6 lg:px-8">
          <Feather className="neon-cyan h-7 w-7" aria-hidden />
          <p className="font-cyber max-w-2xl text-sm leading-relaxed text-white/60">
            Пишу о городе, которого нет, — о людях, которые в нём очень даже
            есть. «История Даро» началась с вопроса: если память можно отнять,
            а личность расщепить, то что вообще значит «быть собой»?
          </p>
          <Link
            href="/author"
            className="font-mono-cyber inline-flex items-center gap-2 py-3 -my-3 text-xs uppercase tracking-[0.25em] text-white/50 transition-colors hover:text-[var(--neon-cyan)]"
          >
            <User className="h-3.5 w-3.5" aria-hidden />
            Страница автора →
          </Link>
        </div>
      </section>
    </main>
  );
}
