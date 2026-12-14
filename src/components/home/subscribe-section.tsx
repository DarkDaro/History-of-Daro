"use client";

import { motion } from "framer-motion";
import { FogBand } from "@/components/blocks";
import { SubscribeForm } from "@/components/subscribe-form";

/* ============================================================
   Главная — блок подписки (канал связи). Вынесено из page.tsx
   (п. 54а, сессия 48).
   ============================================================ */

export function HomeSubscribe() {
  return (
    <section id="subscribe" className="relative overflow-hidden border-t border-white/10 py-24 sm:py-28">
      <div aria-hidden className="aurora-blob cyan left-[8%] top-[10%] h-72 w-72" />
      <div aria-hidden className="aurora-blob magenta bottom-[5%] right-[6%] h-80 w-80" />
      <FogBand className="opacity-60" />
      <div className="relative mx-auto max-w-2xl px-4 text-center sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7, ease: "easeOut" }}
        >
          <p className="font-mono-cyber text-xs uppercase tracking-[0.4em] neon-cyan">03 / Связь</p>
          <h2 className="font-display mt-3 text-3xl uppercase tracking-wide text-white sm:text-5xl">
            Подписка
          </h2>
          <div className="mx-auto mt-5 h-px w-24 bg-[var(--neon-cyan)] shadow-[0_0_12px_var(--neon-cyan)]" />
          <p className="font-cyber mt-8 text-white/70">
            Канал связи с «Периметром Зеро»: анонсы томов, фрагменты глав и
            заметки о мире Хи-Мигаты.
          </p>
          <div className="mt-9 text-left">
            <SubscribeForm />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
