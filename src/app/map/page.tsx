import type { Metadata } from "next";
import { CrossLinks, PageHero, SceneBanner } from "@/components/blocks";
import { CityMap } from "@/components/city-map";
import { MAP_CATEGORIES, MAP_DISTRICTS, MAP_POINTS, VISUALS } from "@/lib/content";

export const metadata: Metadata = {
  openGraph: {
    title: "Карта Хи-Мигаты",
    images: [{ url: "/covers/og-map.png", width: 1200, height: 630, alt: "Карта Хи-Мигаты — История Даро" }],
  },
  title: "Карта Хи-Мигаты",
  description:
    "Тактическая схема города из мира «Истории Даро»: купола и ярусы, штабы корпораций, доки и «Котёл», «Периметр Зеро» за периметром и скрытые объекты подземки. Слои, досье объектов, реконструкция сопротивления.",
  alternates: { canonical: "/map" },
};

export default function MapPage() {
  return (
    <main className="min-h-screen bg-[#05050a] text-white">
      <PageHero
        kicker="Реконструкция сопротивления · схема 2147"
        title="Карта Хи-Мигаты"
        glitch
        lead={`Город-завод под куполами: ярусы, районы и штабы семи корпораций, доки без гражданского кода — и то, чего нет в сводках «Спектра». Схема собрана из опубликованных свидетельств и черновиков сопротивления: ${MAP_POINTS.length} объектов, ${MAP_DISTRICTS.length} районов, ${MAP_CATEGORIES.length + 1} слоёв; координаты приблизительные, часть точек — черновики, которые автор заполняет сам.`}
        accent="cyan"
        breadcrumb={[{ href: "/map", label: "Карта" }]}
      />

      {/* реконструкция: тактический стол сопротивления */}
      <section className="relative pb-6 pt-14">
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SceneBanner
            src={VISUALS.map}
            alt="Тактический стол сопротивления: голограммная каркасная карта купольного города"
            caption="ТАКТИЧЕСКИЙ СТОЛ «ПЕРИМЕТРА ЗЕРО» · СХЕМА 2147 · ДАННЫЕ ЧАСТИЧНЫ"
            accent="cyan"
            priority
          />
        </div>
      </section>

      {/* район «Котёл» — врезка к карте */}
      <section className="relative pb-6">
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SceneBanner
            src={VISUALS.kotel}
            alt="Доки «Котёл»: ржавые контейнеры, чёрный рынок, пар из решёток в тумане"
            caption="ДОКИ «КОТЁЛ» · ВНЕЗОННЫЙ РЫНОК · ЗОНА БЕЗ ПАТРУЛЕЙ"
            accent="amber"
          />
        </div>
      </section>

      <section className="relative py-16 sm:py-20">
        <div className="cyber-grid absolute inset-0 opacity-[0.04]" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <CityMap />
        </div>
      </section>
      {/* куда дальше */}
      <CrossLinks
        intro="За каждой точкой карты стоит файл: досье Хи-Мигаты, реестр семи корпораций и хроники событий, которые на этой карте происходили."
        links={[
          { href: "/world", label: "Мир · досье Хи-Мигаты" },
          { href: "/corporations", label: "Корпорации · реестр" },
          { href: "/chronicles", label: "Хроники · события" },
        ]}
      />
    </main>
  );
}
