"use client";

import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, BookOpen, ChevronDown, ScrollText } from "lucide-react";
import { Rain, Skyline } from "@/components/cyber";
import { FogBand } from "@/components/blocks";
import { HeroTypewriter } from "@/components/hero-typewriter";
import { MARQUEE_ITEMS } from "@/lib/content";

/* ============================================================
   Главная — hero и бегущая строка. Вынесены из page.tsx (п. 54а,
   сессия 48): page.tsx стал серверным, параллакс и motion живут
   здесь. Тексты — канон, правки только в этом файле.
   ============================================================ */

export function HomeHero() {
  const { scrollY } = useScroll();
  // Параллакс hero: «затмение», город, туман — три слоя на разной глубине.
  const ySun = useTransform(scrollY, [0, 700], [0, 160]);
  const scaleSun = useTransform(scrollY, [0, 700], [1, 1.18]);
  const ySky = useTransform(scrollY, [0, 700], [0, 80]);
  const yFog = useTransform(scrollY, [0, 700], [0, 44]);
  // Сессия 27: scroll-затухание текста hero (opacityHero) удалено —
  // на мобильном при листании вниз текст «расплывался»/гас; текст
  // теперь статичен, глубину даёт только параллакс фоновых слоёв.

  return (
    <>
      {/* ======================= HERO ======================= */}
      <section id="top" className="relative flex min-h-screen items-center justify-center overflow-hidden">
        {/* «Затмение» — тонкий светящийся обод над городом */}
        <motion.div style={{ y: ySun, scale: scaleSun }} aria-hidden className="absolute inset-x-0 top-[6%] z-0 flex justify-center">
          <div className="eclipse h-64 w-64 sm:h-80 sm:w-80" />
        </motion.div>

        <motion.div style={{ y: ySky }} aria-hidden className="absolute inset-x-0 bottom-0 z-[1]">
          <Skyline />
        </motion.div>

        <motion.div style={{ y: yFog }} aria-hidden className="absolute inset-x-0 bottom-0 z-[2] h-52 sm:h-72">
          <FogBand />
        </motion.div>

        <div aria-hidden className="absolute inset-0 z-[2]">
          <Rain count={46} />
        </div>

        <div aria-hidden className="absolute inset-0 z-[3] bg-gradient-to-b from-[#05050a]/85 via-[#05050a]/35 to-[#05050a]" />

        {/* w-full: секция — flex, без этого контейнер сжимается по
            max-content (ширина самой широкой строки) и текст hero
            вылезает за края экрана телефона */}
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-20 pt-28 text-center sm:px-6 lg:px-8">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.15, duration: 0.7 }}
            className="font-mono-cyber mb-7 text-[10px] uppercase tracking-[0.4em] text-white/55 sm:text-xs"
          >
            Цикл романов · Хи-Мигата · 2147 год
          </motion.p>

          {/* сессия 30: только opacity — анимация letterSpacing/scale
              растрирует текст в GPU-слой, после скролла вниз и возврата
              он остаётся размытым (баг мобильных); размер — clamp,
              чтобы «История Даро» не выходила за экран телефона */}
          <motion.h1
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
            className="font-display text-[clamp(1.75rem,8.6vw,8rem)] uppercase leading-none"
          >
            <span className="text-white">История</span>{" "}
            <span className="glitch text-gradient-cyan" data-text="Даро">
              Даро
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.45, duration: 0.8 }}
            className="font-mono-cyber mt-7 text-xs tracking-[0.35em] text-white/55 sm:text-sm"
          >
            купола держат · дождь идёт · реестр помнит всех
          </motion.p>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.8 }}
            className="font-cyber mx-auto mt-8 max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg"
          >
            Хи-Мигата принадлежит семи корпорациям. В их реестрах нет
            человека, который двигает металл усилием воли, — зато на балансе
            он числится. В сводках это неполадка, в приказах — актив, в боях
            за куполом — имя Даро.
          </motion.p>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9, duration: 0.2 }}
            className="hero-typeline"
          >
            <HeroTypewriter text="> доступ к архиву: «История Даро» — восстановлено 98.4%" />
          </motion.p>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.75, duration: 0.8 }}
            className="mt-11 flex flex-col items-center justify-center gap-4 sm:flex-row"
          >
            <Link
              href="/excerpts/holodnyj-start"
              className="btn-beam group inline-flex items-center gap-2 bg-[var(--neon-magenta)] px-8 py-4 font-mono-cyber text-sm font-bold uppercase tracking-widest text-black shadow-[0_0_28px_rgba(255,42,109,0.45)] transition-shadow hover:shadow-[0_0_44px_var(--neon-magenta)]"
            >
              <ScrollText className="h-4 w-4" aria-hidden />
              Читать фрагмент
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
            </Link>
            <Link
              href="/books"
              className="inline-flex items-center gap-2 px-8 py-4 font-mono-cyber text-sm uppercase tracking-widest neon-border-cyan text-[var(--neon-cyan)] transition-colors hover:bg-[var(--neon-cyan)]/10"
            >
              <BookOpen className="h-4 w-4" aria-hidden />
              Книги цикла
            </Link>
          </motion.div>
        </div>

        <Link
          href="#essence"
          aria-label="Листайте вниз — о сути истории"
          className="absolute bottom-7 left-1/2 z-10 -translate-x-1/2 text-white/50 transition-colors hover:text-[var(--neon-cyan)]"
        >
          <ChevronDown className="h-8 w-8 animate-bounce" aria-hidden />
        </Link>
      </section>

      {/* ======================= MARQUEE ======================= */}
      <div className="overflow-hidden border-y border-white/10 bg-black/70 py-3" aria-hidden>
        <div className="marquee-track">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0">
              {MARQUEE_ITEMS.map((item, i) => (
                <span key={`${copy}-${i}`} className="font-mono-cyber px-8 text-[11px] tracking-[0.25em] text-white/40">
                  {item}
                  <span className="ml-8 text-white/20">·</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
