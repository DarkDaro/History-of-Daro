import type { Metadata } from "next";
import { PageHero } from "@/components/blocks";
import { Corners } from "@/components/cyber";
import { SoundsBoard } from "@/components/sounds-board";
import { SFX_TOTAL } from "@/lib/sfx-catalog";

export const metadata: Metadata = {
  title: "Звуковой стенд",
  description:
    "Витрина звукового пака «Истории Даро»: клики интерфейса, всплывашки, машинка, плёнка и атмосферы города — послушать каждый эффект прямо в браузере.",
  // Своя OG-карточка (с75): профильная картинка раздела при шере.
  openGraph: {
    title: 'Звуковой стенд — витрина «Эфира»',
    images: [{ url: "/covers/og-sounds.png", width: 1200, height: 630, alt: 'Звуковой стенд — витрина «Эфира»' }],
  },
  alternates: { canonical: "/sounds" },
};

/* ============================================================
   /sounds — звуковой стенд (сессия 22, запрос автора).

   Витрина сэмплов пака public/sfx (каталог sfx-catalog): клик по карточке
   играет звук в браузере (жест пользователя — autoplay-политика
   соблюдена). Стенд НЕ включает «Эфир»: фоновый звук сайта
   остаётся opt-in. Список — единственный источник sfx-catalog.ts,
   атрибуция — public/sfx/CREDITS.md.
   ============================================================ */

export default function SoundsPage() {
  return (
    <>
      <PageHero
        kicker="Sound check"
        title="Звуковой стенд"
        lead={`Все ${SFX_TOTAL} эффектов сайта в одном месте: клики, всплывашки, машинка, плёнка, дроны и гул города. Клик по карточке играет звук здесь и сейчас — без «Эфира», только по твоему жесту.`}
        accent="cyan"
        breadcrumb={[{ href: "/sounds", label: "Звуковой стенд" }]}
      />
      <section className="relative mx-auto max-w-6xl px-5 py-14 sm:px-8">
        <Corners />
        <SoundsBoard />
      </section>
    </>
  );
}
