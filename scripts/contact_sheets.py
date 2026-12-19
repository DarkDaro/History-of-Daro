#!/usr/bin/env python3
"""Контакт-листы для визуального аудита изображений сайта History-of-Daro."""
import os, sys
from PIL import Image, ImageDraw, ImageFont

PUB = "/home/z/my-project/public"
OUT = "/home/z/my-project/tool-results"
os.makedirs(OUT, exist_ok=True)

FONT_PATHS = [
    "/usr/share/fonts/truetype/chinese/NotoSansSC-Regular.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
]

def load_font(size):
    for p in FONT_PATHS:
        if os.path.exists(p):
            try:
                return ImageFont.truetype(p, size)
            except Exception:
                pass
    return ImageFont.load_default()

def sheet(groups, out_name, cols=3, cell_w=420, ratio=0.5625, label_h=26):
    """groups: list of (path, label). Build one JPEG contact sheet."""
    font = load_font(15)
    cell_h = int(cell_w * ratio)
    rows = (len(groups) + cols - 1) // cols
    W = cols * (cell_w + 8) + 8
    H = rows * (cell_h + label_h + 8) + 8
    canvas = Image.new("RGB", (W, H), (24, 24, 28))
    d = ImageDraw.Draw(canvas)
    for i, (path, label) in enumerate(groups):
        r, c = divmod(i, cols)
        x = 8 + c * (cell_w + 8)
        y = 8 + r * (cell_h + label_h + 8)
        try:
            im = Image.open(path).convert("RGB")
            w, h = im.size
            scale = max(cell_w / w, cell_h / h)
            im = im.resize((int(w * scale) + 1, int(h * scale) + 1))
            left = (im.width - cell_w) // 2
            top = (im.height - cell_h) // 2
            im = im.crop((left, top, left + cell_w, top + cell_h))
            canvas.paste(im, (x, y))
        except Exception as e:
            d.rectangle([x, y, x + cell_w, y + cell_h], outline=(200, 60, 60))
            d.text((x + 6, y + cell_h // 2), f"ERR: {e}", fill=(255, 120, 120), font=font)
        d.text((x + 2, y + cell_h + 4), label, fill=(230, 230, 230), font=font)
    out = os.path.join(OUT, out_name)
    canvas.save(out, "JPEG", quality=72)
    print(f"{out}: {canvas.width}x{canvas.height}, {len(groups)} imgs, {os.path.getsize(out)//1024} KB")

def J(*p):
    return os.path.join(PUB, *p)

def build(sheet_name):
    if sheet_name == "old":
        # Старый батч 31 окт: сцены + обложки
        groups = [
            (J("img/scenes/story.webp"), "scenes/story.webp (31 окт)"),
            (J("img/scenes/world.webp"), "scenes/world.webp (31 окт)"),
            (J("img/scenes/implants.webp"), "scenes/implants.webp (31 окт)"),
            (J("img/scenes/armory.webp"), "scenes/armory.webp (31 окт)"),
            (J("img/scenes/pobeg.webp"), "scenes/pobeg.webp (31 окт)"),
            (J("covers/hero-city.png"), "covers/hero-city.png (31 окт)"),
            (J("covers/book1.png"), "covers/book1.png (31 окт)"),
            (J("covers/book2.png"), "covers/book2.png (31 окт)"),
            (J("covers/book3.png"), "covers/book3.png (31 окт)"),
        ]
        sheet(groups, f"audit-{sheet_name}.jpg", cols=3)
    elif sheet_name == "chars":
        # Портреты: старые (31 окт) и новые с55 (14 дек)
        groups = [
            (J("img/chars/daro.webp"), "chars/daro (31 окт)"),
            (J("img/chars/lina.webp"), "chars/lina (31 окт, = Сена)"),
            (J("img/chars/ohotnik.webp"), "chars/ohotnik (31 окт, = Конрад)"),
            (J("img/chars/skorpion.webp"), "chars/skorpion (31 окт, = Назар)"),
            (J("img/chars/nemezida.webp"), "chars/nemezida (31 окт)"),
            (J("img/gallery/daro-portrait.webp"), "gallery/daro-portrait (с55)"),
            (J("img/gallery/lina-portrait.webp"), "gallery/lina-portrait (с55)"),
            (J("img/gallery/ohotnik-portrait.webp"), "gallery/ohotnik-portrait (с55)"),
            (J("img/gallery/nemezida-portrait.webp"), "gallery/nemezida-portrait (с55)"),
            (J("img/gallery/skorpion-portrait.webp"), "gallery/skorpion-portrait (с55)"),
        ]
        sheet(groups, f"audit-{sheet_name}.jpg", cols=3, ratio=0.75)
    elif sheet_name == "s55":
        # Батч с55 тёмный реализм: галерея 14 дек
        files = [
            "megapolis-dark", "higama-towers", "location-kotel",
            "hovercar", "drones", "karatel-machine",
            "mech-strazh", "artefact-iskin", "synthetics",
            "cybernet-enforcers", "weapons", "implants",
        ]
        groups = [(J("img/gallery", f + ".webp"), f"gallery/{f} (с55)") for f in files]
        sheet(groups, f"audit-{sheet_name}.jpg", cols=3)
    elif sheet_name == "scenes":
        # Батч с60 сцены 11 дек
        files = [
            "scene-alley", "scene-cleaners", "scene-conveyor",
            "scene-council", "scene-domes", "scene-dominator",
            "scene-dossier", "scene-grid", "scene-hunter",
            "scene-kotel", "scene-lab", "scene-perimeter",
            "scene-skybridge", "scene-technodominus", "scene-terminal",
            "scene-tunnel", "scene-wasteland", "world", "pobeg",
        ]
        groups = [(J("img/scenes", f + ".webp"), f"scenes/{f}") for f in files]
        sheet(groups, f"audit-{sheet_name}.jpg", cols=4, cell_w=330)
    elif sheet_name == "chars2":
        # Батч персонажей 11-14 дек
        files = [
            "aya", "berginator", "darkdarus", "hugo", "jack",
            "maksimus", "raiden", "raiz", "robert", "utilizator", "vins",
        ]
        groups = [(J("img/chars", f + ".webp"), f"chars/{f}") for f in files]
        sheet(groups, f"audit-{sheet_name}.jpg", cols=4, cell_w=300, ratio=0.75)
    elif sheet_name == "wp":
        # Обои: примеры
        files = [
            "wp-desktop-story", "wp-desktop-city", "wp-desktop-world",
            "wp-desktop-pobeg", "wp-desktop-implants", "wp-desktop-armory",
            "wp-desktop-megapolis-dark", "wp-desktop-kotel",
            "wp-phone-daro-dark", "wp-phone-lina", "wp-phone-ohotnik", "wp-phone-nemezida",
        ]
        groups = [(J("wallpapers", f + ".webp"), f + "") for f in files]
        sheet(groups, f"audit-{sheet_name}.jpg", cols=4, cell_w=330)
    elif sheet_name == "og":
        # OG-картинки и support-арты
        files = [
            "og-story", "og-world", "og-books", "og-characters",
            "og-support", "support-beacon", "support-terminal", "og-tom-1",
        ]
        groups = [(J("covers", f + ".png"), f"covers/{f}.png") for f in files]
        sheet(groups, f"audit-{sheet_name}.jpg", cols=4, cell_w=330)

if __name__ == "__main__":
    for name in sys.argv[1:]:
        build(name)
