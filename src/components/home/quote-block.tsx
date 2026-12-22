"use client";

import { motion } from "framer-motion";
import { Quote } from "lucide-react";
import { Corners } from "@/components/cyber";

/* ============================================================
   Главная — цитата мировоззрения (терминал «Спектры»).
   Вынесено из page.tsx (п. 54а, сессия 48).
   ============================================================ */

export function HomeQuote() {
  return (
    <section className="relative border-t border-white/10 py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.blockquote
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="relative mx-auto max-w-3xl"
        >
          <Corners color="magenta" />
          <div className="beam-border-static">
            <div className="flex items-center gap-2 border-b border-white/10 px-5 py-3">
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--neon-magenta)]/70" aria-hidden />
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--neon-amber)]/70" aria-hidden />
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--neon-cyan)]/70" aria-hidden />
              <span className="font-mono-cyber ml-3 text-[10px] uppercase tracking-[0.3em] text-white/55">
                мировоззрение цикла
              </span>
            </div>
            <div className="p-6 sm:p-8">
              <Quote className="neon-magenta mb-4 h-5 w-5" aria-hidden />
              <p className="font-cyber text-lg italic leading-relaxed text-white/85 sm:text-xl">
                «Мир не разрушен. Он контролируется. Это хуже. Но контроль
                держится на реестрах, а реестры — на людях, которые их ещё
                заполняют».
              </p>
              <cite className="font-mono-cyber mt-4 block text-xs uppercase not-italic tracking-[0.3em] text-white/50">
                — СВОДКА ОБСТАНОВКИ · ЦЕНЗУРА «СПЕКТРА»
              </cite>
            </div>
          </div>
        </motion.blockquote>
      </div>
    </section>
  );
}
