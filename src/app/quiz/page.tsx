import type { Metadata } from "next";
import { PageHero, SectionHeading } from "@/components/blocks";
import { QuizCard } from "@/components/quiz-card";

/* ============================================================
   П. 45 — Квиз «кто ты в мире Даро»: пять вопросов, результат —
   архетип из кодекса, в конце — путь на /start. Лёгкая
   интерактивность без бэкенда; тексты только из канона.
   ============================================================ */

export const metadata: Metadata = {
  // Своя OG-карточка: при шере профильная картинка кодекса вместо
  // общей главной (аудит 2026-12-12 §10.6).
  openGraph: {
    title: "Квиз — кто ты в мире Даро",
    images: [{ url: "/covers/og-characters.png", width: 1200, height: 630, alt: "Квиз «кто ты в мире Даро» — досье кодекса" }],
  },
  title: "Квиз — кто ты в мире Даро",
  description:
    "Пять вопросов по Хи-Мигате: узнай, на кого из кодекса ты похож, и начни читать «Историю Даро» с нужного места.",
  // Свой canonical: без него страница канонизировалась на главную
  // (аудит 2026-12-12, P1 — риск исключения из индекса).
  alternates: {
    canonical: "/quiz",
  },
};

export default function QuizPage() {
  return (
    <div>
      <PageHero
        kicker="лёгкий допуск в мир"
        title="Кто ты в мире Даро"
        lead="Пять вопросов о ночи в Хи-Мигате — и расшифровка досье: на кого из кодекса ты похож. Результат подскажет, с чего начать чтение."
        accent="cyan"
      />

      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading num="45" kicker="квиз" title="Допуск" />
        <div className="mt-8">
          <QuizCard />
        </div>
      </section>
    </div>
  );
}
