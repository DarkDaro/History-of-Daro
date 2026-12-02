import type { Metadata } from "next";
import Link from "next/link";
import { CrossLinks, PageHero } from "@/components/blocks";
import { Corners, Reveal } from "@/components/cyber";
import { SUPPORT_WAYS } from "@/lib/content";

export const metadata: Metadata = {
  title: "Выход на связь",
  description:
    "Узел связи цикла «История Даро»: где спросить, куда смотреть анонсы и как добраться до автора — Boosty, подписка, RSS-лента; зарезервированные частоты — Telegram и почта.",
  alternates: { canonical: "/contact" },
};

/* ============================================================
   /contact — «Выход на связь» (BACKLOG п. 33).

   Страница — про связь читателя с проектом, не про деньги:
   /support остаётся единственной точкой донатов. Каналы:
   боевые — Boosty (href из SUPPORT_WAYS, единый источник),
   RSS и подписка; Telegram и почта — зарезервированные
   частоты без адресов (ЗАГЛУШКА, BACKLOG п. 26: заменит
   автор). Живой приёмник сообщений появится с бэкендом
   (BACKEND-PLAN, Telegram-контур). Канон не расширяется.
   ============================================================ */

type Accent = "cyan" | "magenta" | "amber";

const ACCENT_TEXT: Record<Accent, string> = {
  cyan: "neon-cyan",
  magenta: "neon-magenta",
  amber: "text-[var(--neon-amber)]",
};

const ACCENT_BORDER: Record<Accent, string> = {
  cyan: "border-[var(--neon-cyan)]/40",
  magenta: "border-[var(--neon-magenta)]/40",
  amber: "border-[var(--neon-amber)]/40",
};

const boostyHref = SUPPORT_WAYS.find((w) => w.id === "boosty")?.href ?? "";

const CHANNELS: {
  num: string;
  name: string;
  tag: string;
  text: string;
  href?: string;
  cta?: string;
  external?: boolean;
  accent: Accent;
}[] = [
  {
    num: "01",
    name: "Boosty",
    tag: "прямая частота",
    text: "Основное место, где автор отвечает: вопросы в комментариях к постам, опросы о том, что расшифровать дальше, заметки о мире и ранние фрагменты.",
    href: boostyHref,
    cta: "Открыть Boosty",
    external: true,
    accent: "magenta",
  },
  {
    num: "02",
    name: "Подписка",
    tag: "автоматический передатчик",
    text: "Форма на главной странице: письмо-подписка открывается в почтовом клиенте с готовым текстом — анонсы новых фрагментов приходят сами.",
    href: "/#subscribe",
    cta: "К форме подписки",
    accent: "cyan",
  },
  {
    num: "03",
    name: "RSS-лента",
    tag: "автоматический передатчик",
    text: "Канал для читалок и агрегаторов: тома, хроники и новые фрагменты выходят в ленту автоматически, без посредников и алгоритмов.",
    href: "/feed.xml",
    cta: "Открыть ленту",
    external: true,
    accent: "cyan",
  },
  {
    num: "04",
    name: "Telegram",
    tag: "частота зарезервирована",
    text: "Канал анонсов запланирован: адрес откроется, когда передатчик выйдет на боевую мощность. Пока сигналы дублируют Boosty и RSS.",
    accent: "amber",
  },
  {
    num: "05",
    name: "Электронная почта",
    tag: "частота зарезервирована",
    text: "Прямая линия для вопросов по правам на тексты и арты — адрес появится здесь. До тех пор: Boosty-комментарии и форма подписки.",
    accent: "amber",
  },
];

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-[#05050a] text-white">
      <PageHero
        kicker="Узел связи · передача открыта"
        title="Выход на связь"
        glitch
        accent="cyan"
        lead="Хи-Мигата слышит всех — консорциум записывает всё. Каналы ниже — то, что работает без прослушки: где спросить, что подписать и куда смотреть, когда появляется новый файл."
        breadcrumb={[{ href: "/contact", label: "Выход на связь" }]}
      />

      {/* каналы связи */}
      <section className="relative py-20 sm:py-24">
        <div className="cyber-grid absolute inset-0 opacity-[0.05]" aria-hidden />
        <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6">
            {CHANNELS.map((c, i) => (
              <Reveal key={c.num} delay={i * 0.06}>
                <article className="group relative border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm transition-colors duration-300 hover:border-white/25 sm:p-7">
                  <Corners color={c.accent} />
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    <p className={`font-mono-cyber text-[9px] uppercase tracking-[0.35em] ${ACCENT_TEXT[c.accent]}`}>
                      {"// частота"} {c.num}
                    </p>
                    <p className="font-mono-cyber text-[9px] uppercase tracking-[0.25em] text-white/50">
                      {c.tag}
                    </p>
                  </div>
                  <h2 className="font-display mt-3 text-xl uppercase leading-snug tracking-wide sm:text-2xl">
                    {c.name}
                  </h2>
                  <p className="font-cyber mt-3 text-sm leading-relaxed text-white/70">{c.text}</p>
                  {c.href && c.cta ? (
                    <Link
                      href={c.href}
                      {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className={`font-mono-cyber mt-5 inline-block border ${ACCENT_BORDER[c.accent]} bg-black/40 px-4 py-2.5 text-[11px] uppercase tracking-[0.25em] ${ACCENT_TEXT[c.accent]} transition-colors hover:bg-white/[0.04]`}
                    >
                      {c.cta} →
                    </Link>
                  ) : (
                    <p className="font-mono-cyber mt-5 inline-block border border-white/10 bg-black/40 px-4 py-2.5 text-[11px] uppercase tracking-[0.25em] text-white/40">
                      Частота закрыта · адрес у автора
                    </p>
                  )}
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CrossLinks
        intro="Не нашли частоту? Маршрут новичка расставит по разделам, ответы на частые вопросы — рядом, поддержка автора — отдельным каналом."
        links={[
          { href: "/start", label: "С чего начать" },
          { href: "/faq", label: "Частые вопросы" },
          { href: "/support", label: "Поддержать автора" },
        ]}
      />
    </main>
  );
}
