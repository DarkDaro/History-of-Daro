import type { Metadata } from "next";
import { PageHero, SectionHeading } from "@/components/blocks";
import { StudioShell, type StudioTab } from "@/components/studio/studio-shell";
import { ChapterTracker } from "@/components/studio/chapter-tracker";
import { WordCounter } from "@/components/studio/word-counter";
import { PublishLog } from "@/components/studio/publish-log";
import { PinBoard } from "@/components/studio/pin-board";
import { AnnounceGen } from "@/components/studio/announce-gen";
import { CanonNotes } from "@/components/studio/canon-notes";

export const metadata: Metadata = {
  title: "Студия",
  description: "Служебный терминал автора: инструменты повседневного письма.",
  robots: { index: false, follow: false },
};

/* ============================================================
   /studio — «Студия автора» (BACKLOG §5Б, пп. 36–41).

   Скрытый маршрут: вне навигации и sitemap, noindex. Всё
   client-only (localStorage), в сборку попадает как обычная
   html-страница — заставка-кодовое слово это удобство, а не
   защита; секретов в студии не хранят.
   ============================================================ */

const tabs: StudioTab[] = [
  { id: "tracker", label: "Трекер глав", content: <ChapterTracker /> },
  { id: "words", label: "Объём и стрик", content: <WordCounter /> },
  { id: "publish", label: "Журнал публикаций", content: <PublishLog /> },
  { id: "ideas", label: "Пин-борд идей", content: <PinBoard /> },
  { id: "announce", label: "Генератор анонсов", content: <AnnounceGen /> },
  { id: "canon", label: "Канон-заметки", content: <CanonNotes /> },
];

export default function StudioPage() {
  return (
    <div>
      <PageHero
        kicker="Служебный терминал"
        title="Студия автора"
        lead="Личный пульт писателя «Истории Даро»: трекер глав, дневник объёма, журнал публикаций, пин-борд идей, генератор анонсов, канон-заметки. Данные живут только в этом браузере — в сети их нет."
        accent="magenta"
      />

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading num="36" kicker="пульт" title="Инструменты" />
        <StudioShell tabs={tabs} />
      </section>
    </div>
  );
}
