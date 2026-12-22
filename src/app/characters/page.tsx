import type { Metadata } from "next";
import Image from "next/image";
import { PageHero, SectionHeading, MoreLink, SceneBanner, CrossLinks } from "@/components/blocks";
import { CharacterDossier } from "@/components/character-dossier";
import { Corners, Reveal } from "@/components/cyber";
import { CHARACTERS, VISUALS } from "@/lib/content";

export const metadata: Metadata = {
  openGraph: {
    title: "Персонажи",
    images: [{ url: "/covers/og-characters.png", width: 1200, height: 630, alt: "Персонажи — История Даро" }],
  },
  title: "Персонажи",
  description:
    "Герои цикла «История Даро»: Николас и Даро с расщеплённой личностью, Резонансный Охотник — пропавший брат Николаса, хакер Лина, Немезида (Кира Найтс), Айя, соратники «Периметра Зеро», беглый киборг Райден, охотник за головами Утилизатор, подозреваемый Винс и антагонисты — Сандерс Райз, Лорд Скорпион, Бергинатор.",
  alternates: { canonical: "/characters" },
};

export default function CharactersPage() {
  const hero = CHARACTERS[0];

  return (
    <main className="min-h-screen bg-[#05050a] text-white">
      <PageHero
        kicker="Личные дела · файлы сопротивления"
        title="Персонажи"
        glitch
        lead="В центре — человек с расколотой личностью, который боится потерять себя. Вокруг — женщина, ставшая лидером, потому что некому больше; девушка, не верящая, что её можно любить; оружие, ищущее, кем оно было. И те, кто ломает их мир."
        breadcrumb={[{ href: "/characters", label: "Персонажи" }]}
      />

      {/* реконструкция архива личных дел */}
      <section className="relative pb-6 pt-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SceneBanner
            src={VISUALS.characters}
            alt="Архив личных дел: тёмное хранилище со светящимися голографическими досье"
            caption="АРХИВ ЛИЧНЫХ ДЕЛ · ХРАНИЛИЩЕ «ПЕРИМЕТРА ЗЕРО» · ДОСТУП ОГРАНИЧЕН"
            accent="cyan"
            priority
          />
        </div>
      </section>

      {/* кодекс личных дел: протагонист — первой карточкой */}
      <section className="relative py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            kicker="Файлы-кодекс · вкладка NN-001"
            title="Личные дела"
            num="01"
            accent="cyan"
          />
          <Reveal className="mt-10">
            <div id={hero.id} className="grid scroll-mt-28 gap-8 border border-white/10 bg-white/[0.03] p-6 backdrop-blur-sm sm:p-10 lg:grid-cols-[1fr_320px]">
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono-cyber text-[10px] tracking-[0.3em] text-white/55">{hero.id}</span>
                  <ChipInline accent="cyan" text={hero.tag} />
                </div>
                <h2 className="font-display mt-4 text-3xl uppercase tracking-wide sm:text-4xl">
                  Николас <span className="neon-magenta">{"//"}</span>{" "}
                  <span className="glitch neon-cyan" data-text="Даро">
                    Даро
                  </span>
                </h2>
                <p className="font-mono-cyber mt-2 text-[10px] uppercase tracking-[0.25em] neon-cyan">
                  {hero.role}
                </p>
                <p className="font-cyber mt-5 text-base leading-relaxed text-white/80">{hero.text}</p>
                <p className="font-cyber mt-4 text-sm leading-relaxed text-white/60">
                  Николас — человеческая половина: память, совесть, страх. Даро — то, что выросло на
                  силе Даркдаруса: телекинез, катана, призрачный клинок. Для мира это один человек с
                  двумя голосами; для войны — единственный, кто выходит за купол один против армии
                  машин. Единственная статья расхода, которую консорциум не заложил в баланс, —
                  личность.
                </p>
                <p className="font-mono-cyber mt-6 border-t border-white/10 pt-4 text-[11px] italic leading-relaxed text-white/45">
                  «{hero.quote}»
                </p>
              </div>
              <div className="flex flex-col gap-4">
                {hero.portrait && (
                  <div className="relative">
                    <Corners color="cyan" />
                    <div className="relative aspect-[3/4] overflow-hidden border border-white/10">
                      <Image
                        src={hero.portrait}
                        alt="Визуальная запись досье: Николас / Даро"
                        fill
                        sizes="(max-width: 1024px) 60vw, 320px"
                        className="cover-tone object-cover"
                        priority
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a16] via-transparent to-transparent" />
                      <p className="font-mono-cyber absolute bottom-3 left-3 text-[9px] uppercase tracking-[0.3em] text-white/60">
                        {hero.id} · визуальная запись восстановлена
                      </p>
                    </div>
                  </div>
                )}
                <MiniStat label="Угроза" value={10} />
                <MiniStat label="Воля" value={7} />
                <MiniStat label="Целостность личности" value={4} />
                <div className="beam-border-static p-4">
                  <p className="font-mono-cyber text-[9px] uppercase tracking-[0.3em] text-white/55">
                    Статус в реестрах консорциума
                  </p>
                  <p className="font-mono-cyber mt-2 text-sm neon-magenta">
                    ЛИЧНОСТЬ НЕ СИНХРОНИЗИРОВАНА
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* остальные дела кодекса */}
      <section className="relative border-t border-white/10 py-16 sm:py-20">
        <div className="cyber-grid absolute inset-0 opacity-[0.05]" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading kicker="Файлы-кодекс" title="Соперники и соратники" num="02" accent="magenta" />
          <Reveal className="mt-6 mb-10">
            <p className="font-cyber mx-auto max-w-2xl text-sm leading-relaxed text-white/60">
              Каждая карточка — вкладка личного дела. Нажмите, чтобы открыть
              файл целиком: визуальная запись, показатели и то, что аналитики
              сопротивления внесли в графу «цитата». Полное досье протагониста
              — выше, в разделе «Личные дела».
            </p>
          </Reveal>
          <CharacterDossier items={CHARACTERS.slice(1)} />
        </div>
      </section>

      {/* куда дальше */}
      <CrossLinks
        intro="Визуальные записи этих дел вынесены в отдельный архив — там
              же сцены города и обложки томов с подписями из реестра."
        links={[
          { href: "/gallery", label: "Галерея · визуальный архив" },
          { href: "/world", label: "Досье мира" },
          { href: "/armory", label: "Вооружение · владельцы" },
          { href: "/chronicles", label: "Хроники · судьбы" },
        ]}
      />
    </main>
  );
}

function ChipInline({ accent, text }: { accent: "cyan" | "magenta" | "amber"; text: string }) {
  const cls =
    accent === "cyan"
      ? "border-[var(--neon-cyan)]/50 text-[var(--neon-cyan)]"
      : accent === "magenta"
        ? "border-[var(--neon-magenta)]/50 text-[var(--neon-magenta)]"
        : "border-[var(--neon-amber)]/50 text-[var(--neon-amber)]";
  return (
    <span className={`inline-flex items-center gap-1.5 border bg-black/50 px-2.5 py-1 font-mono-cyber text-[9px] uppercase tracking-[0.25em] ${cls}`}>
      <span className="pulse-dot h-1 w-1 rounded-full bg-current" aria-hidden />
      {text}
    </span>
  );
}

function MiniStat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="flex items-center justify-between font-mono-cyber text-[9px] uppercase tracking-[0.25em] text-white/40">
        <span>{label}</span>
        <span className="neon-cyan">{value}/10</span>
      </div>
      <div className="mt-1.5 h-1 w-full overflow-hidden bg-white/10">
        <div className="h-full bg-[var(--neon-cyan)] shadow-[0_0_8px_currentColor]" style={{ width: `${value * 10}%` }} />
      </div>
    </div>
  );
}
