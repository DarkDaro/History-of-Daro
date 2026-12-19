#!/usr/bin/env python3
"""Раскладка сгенерированных артов (с68) в public/: конвертация в webp
для сцен/галереи, JPEG-содержимое в .png для обложек (как раньше)."""
import os
from PIL import Image, ImageFilter

GEN = "/home/z/my-project/tool-results/gen"
PUB = "/home/z/my-project/public"

WEBP_TARGETS = [
    # (источник, назначение .webp)
    ("story.png", "img/scenes/story.webp"),
    ("world.png", "img/scenes/world.webp"),
    ("implants.png", "img/scenes/implants.webp"),
    ("armory.png", "img/scenes/armory.webp"),
    ("cruiser-avangard.png", "img/gallery/cruiser-avangard.webp"),
    ("citadel-gamma.png", "img/gallery/citadel-gamma.webp"),
    ("reactor-5000.png", "img/gallery/reactor-5000.webp"),
    ("weapon-predator.png", "img/gallery/weapon-predator.webp"),
    ("weapon-glush.png", "img/gallery/weapon-glush.webp"),
]
COVER_TARGETS = [
    ("hero-city.png", "covers/hero-city.png"),
    ("book1.png", "covers/book1.png"),
    ("book2.png", "covers/book2.png"),
    ("book3.png", "covers/book3.png"),
]

def to_webp(src, dst):
    im = Image.open(src).convert("RGB")
    im = im.filter(ImageFilter.UnsharpMask(radius=1.2, percent=42, threshold=2))
    im.save(dst, "WEBP", quality=88, method=6)
    return im.size, os.path.getsize(dst)

def to_cover_jpg(src, dst):
    im = Image.open(src).convert("RGB")
    im = im.filter(ImageFilter.UnsharpMask(radius=1.2, percent=42, threshold=2))
    im.save(dst, "JPEG", quality=88, optimize=True)  # содержимое JPEG в .png — как в старых файлах
    return im.size, os.path.getsize(dst)

def main():
    jobs = [(s, d, "webp") for s, d in WEBP_TARGETS] + [(s, d, "jpg") for s, d in COVER_TARGETS]
    for s, d, kind in jobs:
        src = os.path.join(GEN, s)
        dst = os.path.join(PUB, d)
        if not os.path.exists(src):
            raise SystemExit(f"НЕТ ФАЙЛА: {src}")
        size, n = to_webp(src, dst) if kind == "webp" else to_cover_jpg(src, dst)
        print(f"{d}: {size[0]}x{size[1]} {n // 1024} KB")

if __name__ == "__main__":
    main()
