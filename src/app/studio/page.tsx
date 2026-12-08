import type { Metadata } from "next";
import { PageHero, SectionHeading } from "@/components/blocks";
import { Corners } from "@/components/cyber";
import { StudioShell } from "@/components/studio/studio-shell";
import { ChapterTracker } from "@/components/studio/chapter-tracker";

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

export default function StudioPage() {
  return (
    <div>
      <PageHero
        kicker="Служебный терминал"
        title="Студия автора"
        lead="Личный пульт писателя «Истории Даро»: трекер глав, дневник объёма, журнал публикаций. Данные живут только в этом браузере — в сети их нет."
        accent="magenta"
      />

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <StudioShell>
          <SectionHeading num="36" kicker="пульт" title="Инструменты" />
          <div className="relative mt-8 border border-white/10 bg-black/40 p-6">
            <Corners color="magenta" />
            <ChapterTracker />
          </div>
        </StudioShell>
      </section>
    </div>
  );
}
