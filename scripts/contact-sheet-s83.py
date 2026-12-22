#!/usr/bin/env python3
"""Контакт-лист с83: все портреты карточек персонажей + версии архивных замен."""
import os
from PIL import Image, ImageDraw, ImageFont

FONT_PATH = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
font = ImageFont.truetype(FONT_PATH, 16)
font_small = ImageFont.truetype(FONT_PATH, 13)

PUB = "/home/z/my-project/public"
ARC = "/home/z/my-project/archive/art-versions/img"

CURRENT = [
    ("gallery/daro-portrait.webp", "daro-portrait (Даро)"),
    ("gallery/ohotnik-portrait.webp", "ohotnik (Охотник)"),
    ("gallery/lina-portrait.webp", "lina-portrait (Лина)"),
    ("chars/aya.webp", "aya (Айя)"),
    ("gallery/nemezida-portrait.webp", "nemezida (Немезида)"),
    ("chars/jack.webp", "jack (Джек)"),
    ("chars/skorpion.webp", "skorpion (Назар)"),
    ("chars/robert.webp", "robert (Роберт)"),
    ("chars/lina.webp", "chars/lina (Сена)"),
    ("chars/konrad.webp", "konrad (Конрад)"),
    ("chars/raiden.webp", "raiden (Райден)"),
    ("chars/vins.webp", "vins (Винс)"),
    ("chars/maksimus.webp", "maksimus (Максимус)"),
    ("chars/raiz.webp", "raiz (Сандерс Райз)"),
    ("gallery/skorpion-portrait.webp", "skorpion-portrait (Скорпион)"),
    ("chars/berginator.webp", "berginator (Бергинатор)"),
    ("chars/utilizator.webp", "utilizator (Утилизатор)"),
    ("chars/kell.webp", "kell (Келл)"),
    ("chars/darkdarus.webp", "darkdarus (Даркдарус)"),
    ("chars/hugo.webp", "hugo (Хьюго?)"),
]

VERSIONS = [
    ("gallery/daro-portrait.v1.webp", "daro v1"),
    ("gallery/daro-portrait.v2.webp", "daro v2"),
    ("gallery/daro-portrait.v3.webp", "daro v3 (s55?)"),
    ("chars/daro.webp", "chars/daro (старый)"),
    ("gallery/lina-portrait.v1.webp", "lina v1"),
    ("gallery/lina-portrait.v2.webp", "lina v2"),
    ("chars/lina.webp", "chars/lina (старый)"),
    ("chars/raiz.v1.webp" if os.path.exists(f"{ARC}/chars/raiz.v1.webp") else "chars/raiz.webp", "raiz v1"),
    ("chars/raiden.webp", "raiden (текущий)"),
]


def sheet(groups, out_name, cols=4, cell_w=340):
    cell_h = int(cell_w * 1.28)
    label_h = 30
    rows = (len(groups) + cols - 1) // cols
    W = cols * (cell_w + 8) + 8
    H = rows * (cell_h + label_h + 8) + 8
    canvas = Image.new("RGB", (W, H), (20, 20, 24))
    d = ImageDraw.Draw(canvas)
    for i, (rel, label) in enumerate(groups):
        for base in (os.path.join(PUB, "img"), ARC):
            cand = os.path.join(base, rel)
            if os.path.exists(cand):
                path = cand
                break
        else:
            path = None
        r, c = divmod(i, cols)
        x = 8 + c * (cell_w + 8)
        y = 8 + r * (cell_h + label_h + 8)
        try:
            im = Image.open(path).convert("RGB")
            w, h = im.size
            scale = min(cell_w / w, cell_h / h)
            im = im.resize((int(w * scale), int(h * scale)))
            canvas.paste(im, (x + (cell_w - im.size[0]) // 2, y + (cell_h - im.size[1]) // 2))
        except Exception as e:
            d.text((x + 8, y + 8), f"ERR {e}", font=font_small, fill=(255, 80, 80))
        d.text((x + 6, y + cell_h + 6), label, font=font, fill=(230, 230, 230))
    canvas.save(out_name, quality=82)
    print(out_name, canvas.size)


sheet(CURRENT, "/tmp/render/chars-current.jpg", cols=4, cell_w=330)
sheet(VERSIONS, "/tmp/render/chars-versions.jpg", cols=3, cell_w=380)
