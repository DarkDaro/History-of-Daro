"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { BOOKS } from "@/lib/content";

/* ============================================================
   Главная — полоса томов (каталог цикла). Вынесено из page.tsx
   (п. 54а, сессия 48); данные — BOOKS из канона.
   ============================================================ */

export function HomeBooks() {
  return (
    <section className="relative border-t border-white/10 py-24 sm:py-28">
      <div className="cyber-grid absolute inset-0 opacity-[0.05]" aria-hidden />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="mb-14 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end"
        >
          <div>
            <p className="font-mono-cyber text-xs uppercase tracking-[0.4em] neon-magenta">02 / Каталог</p>
            <h2 className="font-display mt-3 text-3xl uppercase tracking-wide text-white sm:text-5xl">
              Тома цикла
            </h2>
          </div>
          <Link
            href="/books"
            className="font-mono-cyber inline-flex items-center py-3 -my-3 text-xs uppercase tracking-[0.25em] text-white/50 transition-colors hover:text-[var(--neon-cyan)]"
          >
            Все тома {"//"} подробнее →
          </Link>
        </motion.div>

        <div className="grid gap-8 md:grid-cols-3">
          {BOOKS.map((book, i) => (
            <motion.div
              key={book.slug}
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.7, ease: "easeOut", delay: i * 0.12 }}
            >
              <Link
                href={`/books/${book.slug}`}
                className="group relative flex h-full flex-col border border-white/10 bg-white/[0.03] transition-all duration-300 hover:-translate-y-2 hover:border-white/25"
              >
                <div className="relative aspect-[3/4] overflow-hidden border-b border-white/10">
                  <Image
                    src={book.cover}
                    alt={`Обложка тома «${book.title}»`}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="cover-tone object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a16] via-transparent to-transparent" />
                  <span className="font-mono-cyber absolute left-3 top-3 border border-white/20 bg-black/70 px-3 py-1.5 text-[10px] tracking-[0.3em]">
                    {book.volume}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-display text-2xl uppercase tracking-wide">{book.title}</h3>
                  <p className="font-mono-cyber mt-2 text-[10px] uppercase tracking-[0.25em] text-white/45">
                    {book.status} · {book.pages}
                  </p>
                  <p className="font-cyber mt-4 flex-1 text-sm leading-relaxed text-white/70">
                    {book.logline}
                  </p>
                  <span
                    className={`font-mono-cyber mt-5 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.3em] ${
                      book.accent === "cyan"
                        ? "neon-cyan"
                        : book.accent === "magenta"
                          ? "neon-magenta"
                          : "text-[var(--neon-amber)]"
                    }`}
                  >
                    Открыть том <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
