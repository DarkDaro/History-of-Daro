"use client";

import { useEffect, useRef } from "react";
import { audioRunning } from "@/lib/audio-engine";
import { ETHER_EVENT, etherEnabled, sfx } from "@/lib/sfx";
import { charDelay, getTypeTempo, TEMPO_PARAMS } from "@/lib/typewriter";

/* ============================================================
   Hero-машинка с тиками (п.49, сессия 23): JS-драйвер строки
   терминала главной. Прогрессивное улучшение, ничего не ломает:

   • без JS, в lite и при prefers-reduced-motion — прежняя
     CSS-печать (или полный текст сразу), ноль звука и запросов;
   • «Эфир» играет (сбежался с прошлого визита, SPA-возврат на
     главную) — драйвер забирает строку: ширина едет по символу,
     на каждый удар сэмпл type-hard/soft из пака в шину «ui»;
   • «Эфир» включили посреди визита — строка перепечатывается
     один раз со звуком (вкус п.49 слышен без перезагрузки);
     выключили — строка мгновенно показывается целиком;
   • темп — daro-type-tempo из микшера, читается на каждом
     символе: смена применяется на лету.

   Тон удара: заглавные, цифры, знаки — акцентный type-hard,
   строчные — type-soft (вердикт п.49 в typewriter.ts).

   Текст всегда лежит в DOM целиком (спрятан шириной) — SEO и
   скринридеры не страдают; ширина в ch — шрифт моноширинный.
   ============================================================ */

const HARD_RE = /[A-ZА-ЯЁ0-9.,!?%«»—–:;]/;

export function HeroTypewriter({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lite = document.documentElement.dataset.effects === "lite";
    if (reduced || lite) return; // прежняя ветка CSS: полный текст, без звука

    let timer: ReturnType<typeof setTimeout> | null = null;
    let running = false;

    const stopTimer = () => {
      if (timer !== null) {
        clearTimeout(timer);
        timer = null;
      }
    };

    /* Строка целиком: сиюминутный финал (выключили «Эфир» посреди
       печати — живой текст вместо замершей щели). */
    const finish = () => {
      stopTimer();
      if (!running) return;
      running = false;
      el.style.width = `${text.length}ch`;
      el.classList.add("typewriter--done");
    };

    const step = (i: number) => {
      if (!running) return;
      el.style.width = `${i}ch`;
      sfx("type", { hard: HARD_RE.test(text[i - 1] ?? "") });
      if (i >= text.length) {
        finish();
        return;
      }
      const base = TEMPO_PARAMS[getTypeTempo()].base;
      timer = setTimeout(() => step(i + 1), charDelay(text[i] ?? " ", base));
    };

    const run = (delayMs: number) => {
      if (running) return;
      stopTimer();
      running = true;
      el.classList.remove("typewriter--done");
      el.classList.add("typewriter--js");
      el.style.width = "0ch";
      timer = setTimeout(() => {
        if (!running) return;
        if (!etherEnabled() || !audioRunning()) {
          /* звук невозможен (armed-ожидание жеста, контекст не встал) —
             тихо откатываемся к CSS-ветке, запросов к /sfx/ нет */
          running = false;
          el.classList.remove("typewriter--js");
          el.style.width = "";
          return;
        }
        step(1);
      }, delayMs);
    };

    const onEther = (e: Event) => {
      const on = (e as CustomEvent<{ on?: boolean }>).detail?.on ?? false;
      if (on) run(500); // включили посреди визита — перепечатка со звуком
      else finish();
    };

    window.addEventListener(ETHER_EVENT, onEther);
    if (etherEnabled() && audioRunning()) run(1200); // Эфир уже играет

    return () => {
      window.removeEventListener(ETHER_EVENT, onEther);
      stopTimer();
    };
  }, [text]);

  return <span ref={ref} className="typewriter">{text}</span>;
}
