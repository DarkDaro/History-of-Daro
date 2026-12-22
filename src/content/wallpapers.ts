/* ============================================================
   ИСТОРИЯ ДАРО — стена «Артефакты»: обои на /gallery.
   Часть канона (B3): правь здесь, content.ts — только ре-экспорт.

   Обои собираются из готовых файлов public/ локальным скриптом
   scripts/make-wallpapers.py (без внешних API): сцены —
   рабочий стол 1920×1080 (кроп 16:9), портреты и обложки —
   телефон 1080×1920 (кроп 9:16 по центру, высота полная).
   Результат — public/wallpapers/wp-*.webp.

   galleryId — id записи из gallery.ts: секция сама подтянет
   превью, название и подпись. Новых картинок здесь не хранят —
   только пути к сгенерированным файлам.
   ============================================================ */

export interface Wallpaper {
  /** id записи GALLERY (gallery.ts) — источник превью и названия */
  galleryId: string;
  /** файл обоев под рабочий стол (путь через asset() на рендере) */
  desktop?: string;
  /** файл обоев под телефон (путь через asset() на рендере) */
  phone?: string;
}

/** Разрешения для подписей на кнопках скачивания. */
export const WALLPAPER_SIZES = {
  desktop: "1920 × 1080",
  phone: "1080 × 1920",
} as const;

export const WALLPAPERS: Wallpaper[] = [
  /* — рабочий стол: сцены — */
  { galleryId: "art-city", desktop: "/wallpapers/wp-desktop-city.webp" },
  { galleryId: "art-world", desktop: "/wallpapers/wp-desktop-world.webp" },
  { galleryId: "art-implants", desktop: "/wallpapers/wp-desktop-implants.webp" },
  { galleryId: "art-armory", desktop: "/wallpapers/wp-desktop-armory.webp" },
  { galleryId: "art-story", desktop: "/wallpapers/wp-desktop-story.webp" },
  { galleryId: "art-pobeg", desktop: "/wallpapers/wp-desktop-pobeg.webp" },
  /* — рабочий стол: сцены, батч 4 — */
  { galleryId: "art-scene-kotel", desktop: "/wallpapers/wp-desktop-kotel.webp" },
  { galleryId: "art-scene-cleaners", desktop: "/wallpapers/wp-desktop-cleaners.webp" },
  { galleryId: "art-scene-hunter", desktop: "/wallpapers/wp-desktop-hunter.webp" },
  { galleryId: "art-scene-perimeter", desktop: "/wallpapers/wp-desktop-perimeter.webp" },
  { galleryId: "art-scene-technodominus", desktop: "/wallpapers/wp-desktop-technodominus.webp" },
  { galleryId: "art-scene-dominator", desktop: "/wallpapers/wp-desktop-dominator.webp" },
  { galleryId: "art-scene-lab", desktop: "/wallpapers/wp-desktop-lab.webp" },
  { galleryId: "art-scene-conveyor", desktop: "/wallpapers/wp-desktop-conveyor.webp" },
  { galleryId: "art-scene-skybridge", desktop: "/wallpapers/wp-desktop-skybridge.webp" },
  /* — рабочий стол: тёмный реализм с55 (с63, батч 5) — */
  { galleryId: "art-dark-megapolis", desktop: "/wallpapers/wp-desktop-megapolis-dark.webp" },
  { galleryId: "art-dark-higama", desktop: "/wallpapers/wp-desktop-higama-towers.webp" },
  { galleryId: "art-dark-kotel", desktop: "/wallpapers/wp-desktop-kotel-dark.webp" },
  { galleryId: "art-dark-hovercar", desktop: "/wallpapers/wp-desktop-hovercar.webp" },
  { galleryId: "art-dark-drones", desktop: "/wallpapers/wp-desktop-drones.webp" },
  { galleryId: "art-dark-karatel", desktop: "/wallpapers/wp-desktop-karatel.webp" },
  { galleryId: "art-dark-strazh", desktop: "/wallpapers/wp-desktop-strazh.webp" },
  { galleryId: "art-dark-synthetics", desktop: "/wallpapers/wp-desktop-synthetics.webp" },
  { galleryId: "art-dark-cybernet", desktop: "/wallpapers/wp-desktop-cybernet.webp" },
  { galleryId: "art-dark-implants", desktop: "/wallpapers/wp-desktop-implants-dark.webp" },
  { galleryId: "art-dark-weapons", desktop: "/wallpapers/wp-desktop-weapons.webp" },
  { galleryId: "art-dark-iskin", desktop: "/wallpapers/wp-desktop-iskin.webp" },
  /* — рабочий стол: проекты и техника, догенерация с68 — */
  { galleryId: "art-avangard", desktop: "/wallpapers/wp-desktop-avangard.webp" },
  { galleryId: "art-citadel-gamma", desktop: "/wallpapers/wp-desktop-citadel-gamma.webp" },
  { galleryId: "art-reactor-5000", desktop: "/wallpapers/wp-desktop-reactor-5000.webp" },
  { galleryId: "art-predator", desktop: "/wallpapers/wp-desktop-predator.webp" },
  { galleryId: "art-glush", desktop: "/wallpapers/wp-desktop-glush.webp" },
  /* — телефон: портреты — */
  { galleryId: "art-raiden", phone: "/wallpapers/wp-phone-raiden.webp" }, // с63: обои перегенерированы под портрет с62
  { galleryId: "art-konrad", phone: "/wallpapers/wp-phone-konrad.webp" }, // с69: новый портрет Конрада — обои перегенерированы
  { galleryId: "art-sena", phone: "/wallpapers/wp-phone-lina.webp" }, // прежняя Лина — Сена
  { galleryId: "art-aya", phone: "/wallpapers/wp-phone-aya.webp" }, // с63: тёмный реализм с62
  { galleryId: "art-jack", phone: "/wallpapers/wp-phone-jack.webp" }, // с63: тёмный реализм с62
  { galleryId: "art-raiz", phone: "/wallpapers/wp-phone-raiz.webp" }, // с63: тёмный реализм с62
  { galleryId: "art-nazar", phone: "/wallpapers/wp-phone-skorpion.webp" }, // прежний Скорпион — Назар
  { galleryId: "art-berginator", phone: "/wallpapers/wp-phone-berginator.webp" },
  { galleryId: "art-darkdarus", phone: "/wallpapers/wp-phone-darkdarus.webp" },
  /* — телефон: тёмные портреты с55 и догенерированные с61 (с63) — */
  { galleryId: "art-dark-daro", phone: "/wallpapers/wp-phone-daro-dark.webp" },
  { galleryId: "art-dark-lina", phone: "/wallpapers/wp-phone-lina-dark.webp" },
  { galleryId: "art-dark-ohotnik", phone: "/wallpapers/wp-phone-ohotnik-dark.webp" },
  { galleryId: "art-dark-skorpion", phone: "/wallpapers/wp-phone-skorpion-dark.webp" },
  { galleryId: "art-dark-nemezida", phone: "/wallpapers/wp-phone-nemezida.webp" }, // файл был собран с60, запись подключена с63
  { galleryId: "art-hugo", phone: "/wallpapers/wp-phone-hugo.webp" },
  { galleryId: "art-robert", phone: "/wallpapers/wp-phone-robert.webp" },
  { galleryId: "art-vins", phone: "/wallpapers/wp-phone-vins.webp" },
  { galleryId: "art-maksimus", phone: "/wallpapers/wp-phone-maksimus.webp" },
  { galleryId: "art-utilizator", phone: "/wallpapers/wp-phone-utilizator.webp" },
  /* — телефон: обложки томов — */
  { galleryId: "art-tom-1", phone: "/wallpapers/wp-phone-tom1.webp" },
  { galleryId: "art-tom-2", phone: "/wallpapers/wp-phone-tom2.webp" },
  { galleryId: "art-tom-3", phone: "/wallpapers/wp-phone-tom3.webp" },
  /* — с75: арт-пак свежего канона (с74) + архивный портрет (с60) — */
  { galleryId: "art-impulse", desktop: "/wallpapers/wp-desktop-impulse.webp" }, // с75
  { galleryId: "art-eclipse", desktop: "/wallpapers/wp-desktop-eclipse.webp" }, // с75
  { galleryId: "art-voskhod", desktop: "/wallpapers/wp-desktop-voskhod.webp" }, // с75
  { galleryId: "art-kira", desktop: "/wallpapers/wp-desktop-kira.webp" }, // с75
  { galleryId: "art-signal", desktop: "/wallpapers/wp-desktop-signal.webp" }, // с75
  { galleryId: "art-vibroblades", desktop: "/wallpapers/wp-desktop-vibroblades.webp" }, // с75
  { galleryId: "art-iskra", desktop: "/wallpapers/wp-desktop-iskra.webp" }, // с75
  { galleryId: "art-gigant", desktop: "/wallpapers/wp-desktop-gigant.webp" }, // с75
  { galleryId: "art-club-lounge", desktop: "/wallpapers/wp-desktop-club.webp" }, // с75
  { galleryId: "art-studio-desk", desktop: "/wallpapers/wp-desktop-studio.webp" }, // с75
  { galleryId: "art-kell", phone: "/wallpapers/wp-phone-kell.webp" }, // с75
  { galleryId: "art-elaine", phone: "/wallpapers/wp-phone-elaine.webp" }, // с75
  { galleryId: "art-anna", phone: "/wallpapers/wp-phone-anna.webp" }, // с75
  { galleryId: "art-ohotnik-early", phone: "/wallpapers/wp-phone-ohotnik.webp" }, // с75: архивный портрет (с60) вернулся в оборот
];
