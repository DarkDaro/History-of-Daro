import type { Metadata } from "next";
import { ACCENT_TEXT, ACCENT_BORDER } from "@/lib/accents";
import Link from "next/link";
import { PageHero, SectionHeading, CrossLinks } from "@/components/blocks";
import { Corners, Reveal } from "@/components/cyber";
import { SUPPORT_WAYS } from "@/lib/content";

export const metadata: Metadata = {
  title: "Клуб «История Даро»",
  description:
    "Клуб цикла «История Даро»: сообщество читателей вокруг романа — лента вопросов, полный текст на Boosty, ранние анонсы и демо-том на витрине. Что даёт клуб и как попасть.",
  // Своя OG-карточка (с75): профильная картинка раздела при шере.
  openGraph: {
    title: 'Клуб «История Даро» — сообщество цикла',
    images: [{ url: "/covers/og-club.png", width: 1200, height: 630, alt: 'Клуб «История Даро» — сообщество цикла' }],
  },
  alternates: { canonical: "/club" },
};

/* ============================================================
   /club — витрина клуба (BACKLOG п. 34, CLUB-DESIGN.md).

   Границы страницы:
   — это АНОНС клуба, не продающая страница: цен на сайте нет
     (правило «Не делаем»: цены живут на Boosty), уровни —
     каркас выгод из CLUB-DESIGN §3, названия уровней выберет
     автор (наборы А/Б/В §3 — на сайте не публикуются);
   — клуб-терминал (/club вход, кабинет, лента Q&A) — фаза 2
     вместе с бэкендом (BACKEND-PLAN, чанк Б-7): здесь он
     не запускается и не имитируется; боевой доступ уже сейчас —
     подписка на Boosty (href из SUPPORT_WAYS, единый источник);
   — канон не расширяется: всё из CLUB-DESIGN, ничего сверх.
   ============================================================ */

type Accent = "cyan" | "magenta" | "amber";

const boostyHref = SUPPORT_WAYS.find((w) => w.id === "boosty")?.href ?? "";

const LEVELS: {
  num: string;
  name: string;
  tag: string;
  text: string;
  accent: Accent;
}[] = [
  {
    num: "00",
    name: "Гость",
    tag: "бесплатно",
    text: "Вход без подписки: лента вопросов и ответов, демо-том на витрине сайта, RSS-лента — и один вопрос в месяц в общей очереди. Клуб пускает и бесплатных: считать это можно как «нулевую строку реестра».",
    accent: "cyan",
  },
  {
    num: "01",
    name: "Уровень 1",
    tag: "название уровня — у автора",
    text: "Приоритет в очереди вопросов, голос за тему очередного разбора мира и ранние анонсы глав раньше общего эфира. Для тех, кто хочет двигаться чуть быстрее очереди.",
    accent: "cyan",
  },
  {
    num: "02",
    name: "Уровень 2",
    tag: "название уровня — у автора",
    text: "Вопросы без месячного лимита и полный текст романа: закрытые посты по главам выходят на Boosty уровнями выше гостя. Главный уровень для тех, кто читает цикл целиком.",
    accent: "magenta",
  },
  {
    num: "03",
    name: "Уровень 3",
    tag: "название уровня — у автора",
    text: "Вопрос вне очереди — ответ в течение недели, имя в благодарностях тома и раз в месяц — право выбрать тему хронологии. Максимальный допуск: до закрытых файлов города.",
    accent: "amber",
  },
];

const STEPS: { num: string; title: string; text: string }[] = [
  {
    num: "01",
    title: "Подписка на Boosty",
    text: "Boosty — единственная касса клуба: там уровни, чеки и отмены. На сайте денег нет и не появится — витрина остаётся статикой.",
  },
  {
    num: "02",
    title: "Код-пропуск из закрытого поста",
    text: "В закрытом посте каждого уровня лежит код вида «ПЕРИМ-XXXX». Один код — один участник: код привязывается к почте и повышает уровень. Утечка лечится перевыпуском за минуту.",
  },
  {
    num: "03",
    title: "Активация в кабинете клуба",
    text: "Вход в клуб-терминал — по одноразовому коду с почты, паролей в системе не существует — их нечем украсть. Кабинет показывает уровень, статус пропуска и личные вопросы.",
  },
];

export default function ClubPage() {
  return (
    <main className="min-h-screen bg-[#05050a] text-white">
      <PageHero
        kicker="Клуб · анонс частоты"
        title="Клуб «История Даро»"
        glitch
        accent="magenta"
        lead="Сообщество вокруг цикла: лента вопросов, полный текст романа на Boosty, ранние анонсы и разборы мира. Клуб пускает и бесплатных, и платных — касса на стороне Boosty, сайт остаётся витриной."
        breadcrumb={[{ href: "/club", label: "Клуб" }]}
      />

      {/* что такое клуб */}
      <section className="relative py-16 sm:py-20">
        <div className="cyber-grid absolute inset-0 opacity-[0.05]" aria-hidden />
        <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <SectionHeading num="34" kicker="что это" title="Зачем клуб" />
          <div className="font-cyber mt-6 space-y-5 text-sm leading-relaxed text-white/70">
            <p>
              Клуб — это структурированный способ быть рядом с циклом: вместо разрозненных
              комментариев — лента вопросов и ответов со статусами, вместо «когда том» —
              ранние анонсы, вместо пересказов — полный текст романа по главам на Boosty.
              Каждый уровень включает всё предыдущего, а гость получает доступ бесплатно.
            </p>
            <p>
              Механика простая и честная: деньги принимает Boosty — там уровни, чеки и
              отмены; сайт остаётся витриной без собственной кассы. Демо-том читается прямо
              здесь, на витрине, — то, что участник платного уровня читает главы на Boosty,
              а гость — подборку фрагментов на сайте, и есть воронка без единой строки
              платёжного кода.
            </p>
            <p>
              Названия уровней автор выберет из трёх наборов мира цикла — «Периметр Зеро»,
              эфир и «актив, ушедший с баланса»; цены назначаются при настройке Boosty и на
              сайте не публикуются. Ниже — каркас выгод: что даёт каждый допуск.
            </p>
          </div>
        </div>
      </section>

      {/* уровни */}
      <section className="relative py-8 sm:py-12">
        <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <SectionHeading num="02" kicker="уровни допуска" title="Что даёт клуб" />
          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            {LEVELS.map((l, i) => (
              <Reveal key={l.num} delay={i * 0.06}>
                <article className="group relative h-full border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm transition-colors duration-300 hover:border-white/25">
                  <Corners color={l.accent} />
                  <p className={`font-mono-cyber text-[9px] uppercase tracking-[0.35em] ${ACCENT_TEXT[l.accent]}`}>
                    {"// уровень"} {l.num}
                  </p>
                  <h3 className="font-display mt-3 text-lg uppercase tracking-wide sm:text-xl">{l.name}</h3>
                  <p className="font-mono-cyber mt-1 text-[9px] uppercase tracking-[0.25em] text-white/50">{l.tag}</p>
                  <p className="font-cyber mt-4 text-sm leading-relaxed text-white/70">{l.text}</p>
                </article>
              </Reveal>
            ))}
          </div>
          <p className="font-mono-cyber mt-6 border border-white/10 bg-black/40 px-4 py-3 text-[10px] uppercase leading-relaxed tracking-[0.2em] text-white/50">
            Цены и названия уровней живут на Boosty — витрина их не публикует
          </p>
        </div>
      </section>

      {/* как попасть */}
      <section className="relative py-16 sm:py-20">
        <div className="cyber-grid absolute inset-0 opacity-[0.05]" aria-hidden />
        <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <SectionHeading num="03" kicker="протокол входа" title="Как попасть" />
          <div className="mt-8 grid gap-6">
            {STEPS.map((s, i) => (
              <Reveal key={s.num} delay={i * 0.06}>
                <article className="group relative border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm transition-colors duration-300 hover:border-white/25 sm:p-7">
                  <Corners color="cyan" />
                  <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                    <span className={`font-mono-cyber text-[10px] uppercase tracking-[0.35em] ${ACCENT_TEXT.cyan}`}>
                      {"// шаг"} {s.num}
                    </span>
                    <h3 className="font-display text-lg uppercase tracking-wide">{s.title}</h3>
                  </div>
                  <p className="font-cyber mt-3 text-sm leading-relaxed text-white/70">{s.text}</p>
                </article>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.1}>
            <div className="mt-8 border border-white/10 bg-white/[0.03] p-6 sm:p-7">
              <p className={`font-mono-cyber text-[9px] uppercase tracking-[0.35em] ${ACCENT_TEXT.amber}`}>
                {"// статус частоты"}
              </p>
              <p className="font-cyber mt-3 text-sm leading-relaxed text-white/70">
                Клуб-терминал — вход, кабинет и лента вопросов — стартует следующим этапом,
                вместе с серверным контуром проекта; сейчас он не имитируется и в реестре
                боевых маршрутов не числится. Боевой доступ уже работает там, где живёт
                касса: подписка на Boosty — это и есть членство в клубе, закрытые посты
                уровней уже ждут.
              </p>
              <div className="mt-5 flex flex-wrap gap-4">
                <Link
                  href={boostyHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`font-mono-cyber inline-block border ${ACCENT_BORDER.magenta} bg-black/40 px-4 py-2.5 text-[11px] uppercase tracking-[0.25em] ${ACCENT_TEXT.magenta} transition-colors hover:bg-white/[0.04]`}
                >
                  Открыть Boosty →
                </Link>
                <Link
                  href="/excerpts"
                  className={`font-mono-cyber inline-block border ${ACCENT_BORDER.cyan} bg-black/40 px-4 py-2.5 text-[11px] uppercase tracking-[0.25em] ${ACCENT_TEXT.cyan} transition-colors hover:bg-white/[0.04]`}
                >
                  Демо-том на витрине →
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <CrossLinks
        intro="Рядом: поддержка автора — канал энергии для передатчика, фрагменты — демо-том витрины, выход на связь — узел с частотами и анонсами."
        links={[
          { href: "/support", label: "Поддержать автора" },
          { href: "/excerpts", label: "Фрагменты" },
          { href: "/contact", label: "Выход на связь" },
        ]}
      />
    </main>
  );
}
