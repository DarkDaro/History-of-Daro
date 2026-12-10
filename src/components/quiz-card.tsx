"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, RotateCcw } from "lucide-react";
import { Corners } from "@/components/cyber";
import { sfx } from "@/lib/sfx";

/* ============================================================
   П. 45 — Квиз «кто ты в мире Даро»: пять вопросов, результат —
   архетип из кодекса (каноновые персонажи), в конце — путь на
   /start. Лёгкая интерактивность без бэкенда; результат
   собирается из ответов честным подсчётом, без скрытых весов.
   ============================================================ */

interface Archetype {
  id: string;
  name: string;
  role: string;
  text: string;
}

const ARCHETYPES: Record<string, Archetype> = {
  daro: {
    id: "NN-001",
    name: "Николас / Даро",
    role: "человек и его тень",
    text: "Ты живёшь двойной жизнью и знаешь цену молчанию. Тебя нет в реестрах — и в этом твоя свобода и твоя охота.",
  },
  hunter: {
    id: "RH-087",
    name: "Резонансный Охотник",
    role: "пропавший брат, объект «РХ»",
    text: "Ты ищешь то, что о тебе забыли все системы. Своя игра, своя линия — вне реестров и вне чужих правил.",
  },
  lina: {
    id: "LN-014",
    name: "Лина",
    role: "лидер сопротивления",
    text: "Ты держишь «Периметр Зеро» на плечах: люди за тобой идут, потому что ты отвечаешь за свои решения.",
  },
  ayya: {
    id: "AY-002",
    name: "Айя",
    role: "оператор сопротивления",
    text: "Ты слышишь город сквозь помехи: сигналы, каналы, частоты. Техника доверяет тебе больше, чем людям.",
  },
  nemezida: {
    id: "NZ-000",
    name: "Немезида",
    role: "корпоративная машина",
    text: "Ты — система, которая всегда доигрывает партию. Холодный расчёт там, где другие действуют на нервах.",
  },
  jack: {
    id: "JK-077",
    name: "Джек",
    role: "боец сопротивления",
    text: "Ты действуешь быстро и по делу: сначала выживание, разговоры — потом, если останется время.",
  },
};

interface Q {
  q: string;
  /** ответы → ключ архетипа */
  a: [string, string][];
}

const QUESTIONS: Q[] = [
  {
    q: "Ночь в Хи-Мигате. Патруль «Спектры» просит строку гражданина. Что делаешь?",
    a: [
      ["daro", "Ухожу в тень — этой строки у меня нет"],
      ["hunter", "Иду напролом — пусть реестр сам решает, кто я"],
      ["lina", "Включаю канал «Периметра»: у меня люди за спиной"],
      ["nemezida", "Показываю корпоративный пропуск — он всегда сработает"],
    ],
  },
  {
    q: "Тебе предложили имплант, который даёт силу. Цена — запись в реестре.",
    a: [
      ["daro", "Отказываюсь: то, что записано, — продано"],
      ["ayya", "Беру, но вырежу передатчик — сигнал помешает работе"],
      ["jack", "Беру сразу: сначала выживание, бумажки потом"],
      ["nemezida", "Беру и регистрирую: контроль — это порядок"],
    ],
  },
  {
    q: "Твой метод против семи корпораций:",
    a: [
      ["lina", "Люди и организация — одного я мало"],
      ["daro", "Работаю в одиночку — так безопаснее для всех"],
      ["hunter", "Своя игра на своей территории"],
      ["ayya", "Сигналы, перехваты, частоты — война эфира"],
    ],
  },
  {
    q: "Друг попал в ловушку корпорации. Первое действие:",
    a: [
      ["jack", "Действую — план собирается по дороге"],
      ["nemezida", "Считаю: вытаскивать или это приманка"],
      ["lina", "Поднимаю группу — вытащим как следует"],
      ["daro", "Иду один, тихо: шум только хуже"],
    ],
  },
  {
    q: "Что для тебя Пустошь за куполами?",
    a: [
      ["hunter", "Место, где можно быть тем, кто ты есть"],
      ["nemezida", "Незарегистрированный актив — туда нужно войти"],
      ["lina", "Там наши — и мы вернёмся за своими"],
      ["daro", "Тишина. Её я и ищу"],
    ],
  },
];

export function QuizCard() {
  const [step, setStep] = useState(0);
  const [scores, setScores] = useState<Record<string, number>>({});
  const done = step >= QUESTIONS.length;

  const answer = (key: string) => {
    sfx("click");
    const next = { ...scores, [key]: (scores[key] ?? 0) + 1 };
    setScores(next);
    setStep(step + 1);
    if (step + 1 >= QUESTIONS.length) sfx("confirm");
  };

  const restart = () => {
    sfx("deny");
    setStep(0);
    setScores({});
  };

  if (done) {
    const win = Object.entries(scores).sort((x, y) => y[1] - x[1])[0]?.[0] ?? "daro";
    const r = ARCHETYPES[win] ?? ARCHETYPES.daro;
    return (
      <div className="relative border border-[var(--neon-cyan)]/40 bg-black/60 p-8">
        <Corners />
        <p className="font-mono-cyber text-[10px] uppercase tracking-[0.25em] text-white/40">
          расшифровка досье · {r.id}
        </p>
        <h2 className="mt-3 font-display text-3xl uppercase tracking-wide text-[var(--neon-cyan)]">
          {r.name}
        </h2>
        <p className="font-mono-cyber mt-1 text-xs uppercase tracking-[0.15em] text-white/50">
          {r.role}
        </p>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/70">{r.text}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/start"
            className="font-mono-cyber flex items-center gap-2 border border-[var(--neon-cyan)]/50 px-4 py-2 text-xs uppercase tracking-[0.2em] text-[var(--neon-cyan)] transition-colors hover:bg-[var(--neon-cyan)]/10"
          >
            Начать чтение <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
          <button
            type="button"
            onClick={restart}
            className="font-mono-cyber flex items-center gap-2 border border-white/15 px-4 py-2 text-xs uppercase tracking-[0.2em] text-white/50 transition-colors hover:text-white/80"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden /> Ещё раз
          </button>
        </div>
      </div>
    );
  }

  const q = QUESTIONS[step];
  return (
    <div className="relative border border-white/10 bg-black/60 p-6 sm:p-8">
      <Corners />
      <p className="font-mono-cyber text-[10px] uppercase tracking-[0.25em] text-white/40">
        вопрос {step + 1} / {QUESTIONS.length}
      </p>
      <h2 className="mt-3 text-lg leading-snug text-white sm:text-xl">{q.q}</h2>
      <ul className="mt-5 space-y-3">
        {q.a.map(([key, label]) => (
          <li key={key + label}>
            <button
              type="button"
              onClick={() => answer(key)}
              className="w-full border border-white/10 bg-black/40 px-4 py-3 text-left text-sm text-white/70 transition-colors hover:border-[var(--neon-cyan)]/50 hover:text-white"
            >
              {label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
