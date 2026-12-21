#!/usr/bin/env python3
# ============================================================
# ИСТОРИЯ ДАРО — стена «Артефакты» (BACKLOG п.16/п.24):
# обои из готовых картинок /gallery. Без обращения к внешним
# API: только локальная обработка существующих файлов public/.
#   сцены 1344x768  -> рабочий стол 1920x1080 (кроп 16:9)
#   портреты 864x1152, обложки 768x1344 -> телефон 1080x1920
#     (кроп 9:16 по центру, полная высота сохраняется)
# Апскейл Lanczos + лёгкая доводка резкости; webp q=85.
# Запуск: python3 scripts/make-wallpapers.py  (из корня репо)
# История: с62-63 (архив 2026-12-10) — первый батч; с63 —
# перегенерация raiden/aya/jack/raiz под тёмный реализм с62 и
# добавление телефонов тёмных портретов и Хьюго.
# ============================================================

from pathlib import Path
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
OUT = PUBLIC / "wallpapers"

# (исходник, базовое имя, вариант)
JOBS = [
    # — рабочий стол: сцены —
    ("covers/hero-city.png",      "wp-desktop-city",     "desktop"),
    ("img/scenes/world.webp",     "wp-desktop-world",    "desktop"),
    ("img/scenes/implants.webp",  "wp-desktop-implants", "desktop"),
    ("img/scenes/armory.webp",    "wp-desktop-armory",   "desktop"),
    ("img/scenes/story.webp",     "wp-desktop-story",    "desktop"),
    ("img/scenes/pobeg.webp",     "wp-desktop-pobeg",    "desktop"),
    # — рабочий стол: сцены, батч 4 —
    ("img/scenes/scene-kotel.webp",        "wp-desktop-kotel",        "desktop"),
    ("img/scenes/scene-cleaners.webp",     "wp-desktop-cleaners",     "desktop"),
    ("img/scenes/scene-hunter.webp",       "wp-desktop-hunter",       "desktop"),
    ("img/scenes/scene-perimeter.webp",    "wp-desktop-perimeter",    "desktop"),
    ("img/scenes/scene-technodominus.webp","wp-desktop-technodominus","desktop"),
    ("img/scenes/scene-dominator.webp",    "wp-desktop-dominator",    "desktop"),
    ("img/scenes/scene-lab.webp",          "wp-desktop-lab",          "desktop"),
    ("img/scenes/scene-conveyor.webp",     "wp-desktop-conveyor",     "desktop"),
    ("img/scenes/scene-skybridge.webp",    "wp-desktop-skybridge",    "desktop"),
    # — рабочий стол: тёмный реализм с55 (с63, батч 5) —
    ("img/gallery/megapolis-dark.webp",    "wp-desktop-megapolis-dark",    "desktop"),
    ("img/gallery/higama-towers.webp",     "wp-desktop-higama-towers",     "desktop"),
    ("img/gallery/location-kotel.webp",    "wp-desktop-kotel-dark",        "desktop"),
    ("img/gallery/hovercar.webp",          "wp-desktop-hovercar",          "desktop"),
    ("img/gallery/drones.webp",            "wp-desktop-drones",            "desktop"),
    ("img/gallery/karatel-machine.webp",   "wp-desktop-karatel",           "desktop"),
    ("img/gallery/mech-strazh.webp",       "wp-desktop-strazh",            "desktop"),
    ("img/gallery/synthetics.webp",        "wp-desktop-synthetics",        "desktop"),
    ("img/gallery/cybernet-enforcers.webp","wp-desktop-cybernet",          "desktop"),
    ("img/gallery/implants.webp",          "wp-desktop-implants-dark",     "desktop"),
    ("img/gallery/weapons.webp",           "wp-desktop-weapons",           "desktop"),
    ("img/gallery/artefact-iskin.webp",    "wp-desktop-iskin",             "desktop"),
    # — рабочий стол: догенерация с68 —
    ("img/gallery/cruiser-avangard.webp",  "wp-desktop-avangard",          "desktop"),
    ("img/gallery/citadel-gamma.webp",     "wp-desktop-citadel-gamma",     "desktop"),
    ("img/gallery/reactor-5000.webp",      "wp-desktop-reactor-5000",      "desktop"),
    ("img/gallery/weapon-predator.webp",   "wp-desktop-predator",          "desktop"),
    ("img/gallery/weapon-glush.webp",      "wp-desktop-glush",             "desktop"),
    # — телефон: портреты (с63: обновлены под тёмный реализм с62) —
    ("img/chars/raiden.webp",     "wp-phone-raiden",     "phone"),
    ("img/chars/ohotnik.webp",    "wp-phone-ohotnik",    "phone"),  # архивный портрет (с70: стал враждебным агентом AG-???)
    ("img/chars/konrad.webp",     "wp-phone-konrad",     "phone"),  # с69: собственный портрет Конрада
    ("img/chars/lina.webp",       "wp-phone-lina",       "phone"),
    ("img/chars/aya.webp",        "wp-phone-aya",        "phone"),
    ("img/chars/nemezida.webp",   "wp-phone-nemezida",   "phone"),
    ("img/chars/jack.webp",       "wp-phone-jack",       "phone"),
    ("img/chars/raiz.webp",       "wp-phone-raiz",       "phone"),
    ("img/chars/skorpion.webp",   "wp-phone-skorpion",   "phone"),
    ("img/chars/berginator.webp", "wp-phone-berginator", "phone"),
    ("img/chars/darkdarus.webp",  "wp-phone-darkdarus",  "phone"),
    # — телефон: тёмные портреты с55 и догенерированные с61 —
    ("img/gallery/daro-portrait.webp",     "wp-phone-daro-dark",     "phone"),
    ("img/gallery/lina-portrait.webp",     "wp-phone-lina-dark",     "phone"),
    ("img/gallery/ohotnik-portrait.webp",  "wp-phone-ohotnik-dark",  "phone"),
    ("img/gallery/skorpion-portrait.webp", "wp-phone-skorpion-dark", "phone"),
    ("img/chars/hugo.webp",                "wp-phone-hugo",          "phone"),
    ("img/chars/robert.webp",              "wp-phone-robert",        "phone"),
    ("img/chars/vins.webp",                "wp-phone-vins",          "phone"),
    ("img/chars/maksimus.webp",            "wp-phone-maksimus",      "phone"),
    ("img/chars/utilizator.webp",          "wp-phone-utilizator",    "phone"),
    # — телефон: обложки томов —
    ("covers/book1.png",          "wp-phone-tom1",       "phone"),
    ("covers/book2.png",          "wp-phone-tom2",       "phone"),
    ("covers/book3.png",          "wp-phone-tom3",       "phone"),
    # — с75: арт-пак свежего канона (с74) —
    ("img/scenes/scene-impulse.webp",       "wp-desktop-impulse",   "desktop"),
    ("img/scenes/scene-eclipse.webp",       "wp-desktop-eclipse",   "desktop"),
    ("img/scenes/scene-voskhod.webp",       "wp-desktop-voskhod",   "desktop"),
    ("img/scenes/scene-kira.webp",          "wp-desktop-kira",      "desktop"),
    ("img/scenes/scene-signal.webp",        "wp-desktop-signal",    "desktop"),
    ("img/gallery/weapon-vibroblades.webp", "wp-desktop-vibroblades", "desktop"),
    ("img/gallery/project-iskra.webp",      "wp-desktop-iskra",     "desktop"),
    ("img/gallery/project-gigant.webp",     "wp-desktop-gigant",    "desktop"),
    ("img/gallery/club-lounge.webp",        "wp-desktop-club",      "desktop"),
    ("img/gallery/studio-desk.webp",        "wp-desktop-studio",    "desktop"),
    ("img/chars/kell.webp",                 "wp-phone-kell",        "phone"),
    ("img/gallery/elaine-portrait.webp",    "wp-phone-elaine",      "phone"),
    ("img/gallery/anna-portrait.webp",      "wp-phone-anna",        "phone"),
]

DESKTOP = (1920, 1080)
PHONE = (1080, 1920)


def center_crop_to_ratio(im: Image.Image, ratio: float) -> Image.Image:
    """Кроп по центру до заданного отношения сторон (w/h), высота полная."""
    w, h = im.size
    target_w = round(h * ratio)
    if target_w <= w:
        x0 = (w - target_w) // 2
        return im.crop((x0, 0, x0 + target_w, h))
    # исходник уже ýже целевого (не бывает в наших наборах) — режем по высоте
    target_h = round(w / ratio)
    y0 = (h - target_h) // 2
    return im.crop((0, y0, w, y0 + target_h))


def make_wallpaper(src: Path, dst: Path, variant: str) -> tuple:
    im = Image.open(src).convert("RGB")
    ratio = DESKTOP[0] / DESKTOP[1] if variant == "desktop" else PHONE[0] / PHONE[1]
    im = center_crop_to_ratio(im, ratio)
    im = im.resize(DESKTOP if variant == "desktop" else PHONE, Image.LANCZOS)
    # лёгкая доводка резкости после апскейла — чтобы не мылило
    im = im.filter(ImageFilter.UnsharpMask(radius=1.6, percent=60, threshold=2))
    im.save(dst, "WEBP", quality=85, method=6)
    return im.size


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    total = 0
    for src_rel, name, variant in JOBS:
        src = PUBLIC / src_rel
        if not src.exists():
            raise SystemExit(f"НЕТ ФАЙЛА: {src}")
        dst = OUT / f"{name}.webp"
        size = make_wallpaper(src, dst, variant)
        print(f"{dst.relative_to(ROOT)}  {size[0]}x{size[1]}")
        total += 1
    print(f"OK: {total} обоев")


if __name__ == "__main__":
    main()
