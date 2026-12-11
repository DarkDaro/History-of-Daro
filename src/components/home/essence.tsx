"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { HUMAN_STORIES } from "@/lib/content";

/* ============================================================
   Главная — «Убери неон — и останется» (суть цикла). Вынесено
   из page.tsx (п. 54а, сессия 48); данные из канона.
   ============================================================ */

export function HomeEssence() {
  return (
    <section id="essence" className="relative py-24 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          >
            <p className="font-mono-cyber text-xs uppercase tracking-[0.4em] neon-cyan">
              00 / О чём это на самом деле
            </p>
            <h2 className="font-display mt-3 text-3xl uppercase tracking-wide text-white sm:text-4xl">
              Убери неон — и останется
            </h2>
            <p className="font-cyber mt-6 text-base leading-relaxed text-white/70">
              Это не история о победе над корпорациями. Корпорации не
              проигрывают — они перевыставляют счёт. История про пятерых:
              город под куполами, вечный дождь и то, что остаётся у людей,
              когда у людей отняли всё остальное.
            </p>
            <div className="mt-8">
              <Link
                href="/story"
                className="btn-beam group inline-flex items-center gap-2 border border-white/15 bg-white/5 px-6 py-3.5 font-mono-cyber text-xs uppercase tracking-widest text-white/80 transition-colors hover:border-[var(--neon-cyan)] hover:text-[var(--neon-cyan)]"
              >
                Прочитать целиком
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden />
              </Link>
            </div>
          </motion.div>

          <div className="space-y-3">
            {HUMAN_STORIES.map((s, i) => (
              <motion.div
                key={s.title}
                initial={{ opacity: 0, x: 24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.55, ease: "easeOut", delay: i * 0.08 }}
                className="group relative border border-white/10 bg-white/[0.03] p-4 transition-colors hover:border-white/25 sm:p-5"
              >
                <span
                  aria-hidden
                  className={`font-mono-cyber absolute right-4 top-4 text-[10px] tracking-[0.3em] ${
                    s.accent === "cyan"
                      ? "text-[var(--neon-cyan)]/50"
                      : s.accent === "magenta"
                        ? "text-[var(--neon-magenta)]/50"
                        : "text-[var(--neon-amber)]/50"
                  }`}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p className="font-cyber pr-10 text-sm font-bold leading-snug text-white/90">
                  {s.title}
                </p>
                <p className="font-cyber mt-2 hidden text-sm leading-relaxed text-white/55 sm:block">
                  {s.text}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
