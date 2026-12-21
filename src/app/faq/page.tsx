import type { Metadata } from "next";
import { ACCENT_TEXT } from "@/lib/accents";
import Link from "next/link";
import { CrossLinks, PageHero } from "@/components/blocks";
import { Corners, Reveal } from "@/components/cyber";
import { BOOKS } from "@/lib/content";

export const metadata: Metadata = {
  title: "Частые вопросы",
  description:
    "Справка по циклу «История Даро»: порядок чтения томов, кто такой Даро, стоимость, новые главы, права на арты и поддержка автора.",
  // Своя OG-карточка (с75): профильная картинка раздела при шере.
  openGraph: {
    title: 'Частые вопросы — История Даро',
    images: [{ url: "/covers/og-faq.png", width: 1200, height: 630, alt: 'Частые вопросы — История Даро' }],
  },
  alternates: { canonical: "/faq" },
};

/* ============================================================
   /faq — частые вопросы (BACKLOG п. 32).

   Ответы собраны из уже живущих на сайте формулировок и фактов
   (тома, статусы, права, подписка, поддержка); новой канон-
   информации страница не создаёт. Дальше становится каркасом
   «Перехватов» (PROJECT-META 13.4).
   ============================================================ */

type Accent = "cyan" | "magenta" | "amber";

const volumes = BOOKS.map((b) => `«${b.title}»`).join(" → ");

const FAQ: { q: string; a: string; links?: { href: string; label: string }[]; accent: Accent }[] = [
  {
    q: "В каком порядке читать?",
    a: `Тома идут по нумерации: I → II → III (${volumes}). Фрагменты можно открывать в любом порядке — тома не спойлерят друг друга.`,
    links: [
      { href: "/books", label: "Тома" },
      { href: "/start", label: "Маршрут новичка" },
    ],
    accent: "cyan",
  },
  {
    q: "Кто такой Даро?",
    a: "Центральный персонаж цикла. Его личное дело — в досье персонажей; остальное раскрывается в томах: страница дела спойлеров не прячет.",
    links: [{ href: "/characters", label: "Личные дела" }],
    accent: "magenta",
  },
  {
    q: "Что за город и в каком году всё происходит?",
    a: "Хи-Мигата, 2147 год: семь корпораций делят город под куполами, дождь не заканчивается. Досье города — файлы, активы, перехваты — собрано на отдельной странице.",
    links: [{ href: "/world", label: "Досье города" }],
    accent: "amber",
  },
  {
    q: "Сколько это стоит?",
    a: "Некоммерческий проект: весь контент бесплатен — тома, фрагменты, досье, арты.",
    accent: "cyan",
  },
  {
    q: "Когда появятся новые главы?",
    a: "Фрагменты публикуются по мере готовности текста: сначала архив, потом книга. Новые материалы выходят нерегулярно — «Периметр Зеро» передаёт сигнал, когда файл расшифрован.",
    links: [{ href: "/#subscribe", label: "Подписка" }],
    accent: "magenta",
  },
  {
    q: "Как узнавать о новых материалах?",
    a: "Подписка на главной странице и RSS-лента сайта — анонсы дублируются там автоматически; в Boosty они выходят первыми.",
    links: [
      { href: "/#subscribe", label: "Подписка" },
      { href: "/author", label: "Об авторе" },
    ],
    accent: "cyan",
  },
  {
    q: "Можно ли использовать арты и тексты?",
    a: "Код, персонажи, тексты и идеи — собственность автора: любое использование без письменного разрешения запрещено. Арты из галереи можно скачать обоями — рабочий стол 1920×1080 и телефон 1080×1920.",
    links: [{ href: "/gallery", label: "Галерея" }],
    accent: "amber",
  },
  {
    q: "Термины непонятны — где словарь?",
    a: "Словарь мира на /glossary: термины по трём уровням — от «Периметра Зеро» и «Сбоя» до бытовых реалий города. У объектов карты тоже есть ссылки на свои словарные статьи.",
    links: [
      { href: "/glossary", label: "Глоссарий" },
      { href: "/map", label: "Карта города" },
    ],
    accent: "amber",
  },
  {
    q: "На сайте будут спойлеры?",
    a: "Досье персонажей и хроника отражают текущий прогресс цикла: дела героев открыты, финал третьего тома засекречен и показан размытым. Тома не спойлерят друг друга — читайте по порядку, таймлайн открывайте после прочтения.",
    links: [
      { href: "/timeline", label: "Таймлайн" },
      { href: "/characters", label: "Личные дела" },
    ],
    accent: "magenta",
  },
  {
    q: "Хочу глубже в мир — что смотреть после книг?",
    a: "Схема города с досье объектов, карта событий по годам, реестр семи корпораций, арсенал и звуковой раздел — мир собран по полкам в навигации «Ещё».",
    links: [
      { href: "/map", label: "Карта" },
      { href: "/corporations", label: "Корпорации" },
      { href: "/sounds", label: "Звуковой раздел" },
    ],
    accent: "cyan",
  },
  {
    q: "Как поддержать цикл?",
    a: "Донаты — энергия для передатчика: иллюстрации, редактура, время на текст. Boosty и бесплатные способы — на странице поддержки.",
    links: [{ href: "/support", label: "Поддержать" }],
    accent: "magenta",
  },
];

export default function FaqPage() {
  return (
    <main className="min-h-screen bg-[#05050a] text-white">
      <PageHero
        kicker="Справка · частые вопросы"
        title="Частые вопросы"
        glitch
        accent="magenta"
        lead="Короткие ответы на то, что спрашивают чаще всего: порядок чтения, стоимость, новые главы и права на материалы. Не нашлось — маршрут новичка и глоссарий рядом."
        breadcrumb={[{ href: "/faq", label: "Частые вопросы" }]}
      />

      <section className="relative py-20 sm:py-24">
        <div className="cyber-grid absolute inset-0 opacity-[0.05]" aria-hidden />
        <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6">
            {FAQ.map((f, i) => (
              <Reveal key={f.q} delay={i * 0.06}>
                <article className="group relative border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm transition-colors duration-300 hover:border-white/25 sm:p-7">
                  <Corners color={f.accent} />
                  <p className={`font-mono-cyber text-[9px] uppercase tracking-[0.35em] ${ACCENT_TEXT[f.accent]}`}>
                    {"// вопрос"} {String(i + 1).padStart(2, "0")}
                  </p>
                  <h2 className="font-display mt-3 text-xl uppercase leading-snug tracking-wide sm:text-2xl">{f.q}</h2>
                  <p className="font-cyber mt-4 text-sm leading-relaxed text-white/70">{f.a}</p>
                  {f.links && (
                    <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
                      {f.links.map((l) => (
                        <Link
                          key={l.href}
                          href={l.href}
                          className={`font-mono-cyber text-[11px] uppercase tracking-[0.25em] ${ACCENT_TEXT[f.accent]} transition-opacity hover:opacity-70`}
                        >
                          {l.label} →
                        </Link>
                      ))}
                    </div>
                  )}
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CrossLinks
        intro="Вопрос без ответа? Начните с маршрута новичка или найдите термин в словаре мира."
        links={[
          { href: "/start", label: "С чего начать" },
          { href: "/glossary", label: "Глоссарий" },
          { href: "/support", label: "Поддержать автора" },
        ]}
      />
    </main>
  );
}
