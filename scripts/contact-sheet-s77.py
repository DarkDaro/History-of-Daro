#!/usr/bin/env python3
"""Контактный лист артов для визуальной приёмки (с77)."""
from PIL import Image, ImageDraw

CELL_W, CELL_H, LABEL_H = 640, 700, 28
COLS, ROWS = 2, 4

FILES = [
    ("/home/z/my-project/public/img/scenes/scene-kira.webp", "1 scene-kira"),
    ("/home/z/my-project/public/img/gallery/anna-portrait.webp", "2 anna-portrait"),
    ("/home/z/my-project/public/img/scenes/scene-eclipse.webp", "3 scene-eclipse"),
    ("/home/z/my-project/public/img/gallery/weapon-vibroblades.webp", "4 vibroblades"),
    ("/home/z/my-project/public/img/gallery/project-iskra.webp", "5 project-iskra"),
    ("/home/z/my-project/public/img/scenes/scene-signal.webp", "6 scene-signal"),
    ("/home/z/my-project/public/img/gallery/club-lounge.webp", "7 club-lounge"),
]

sheet = Image.new("RGB", (COLS * CELL_W, ROWS * (CELL_H + LABEL_H)), (24, 24, 28))
draw = ImageDraw.Draw(sheet)

for i, (path, label) in enumerate(FILES):
    col, row = i % COLS, i // COLS
    x0, y0 = col * CELL_W, row * (CELL_H + LABEL_H)
    draw.rectangle([x0, y0, x0 + CELL_W, y0 + LABEL_H], fill=(10, 10, 12))
    draw.text((x0 + 10, y0 + 7), label, fill=(255, 255, 255))
    img = Image.open(path).convert("RGB")
    img.thumbnail((CELL_W - 12, CELL_H - 12))
    px = x0 + (CELL_W - img.width) // 2
    py = y0 + LABEL_H + (CELL_H - img.height) // 2
    sheet.paste(img, (px, py))

sheet.save("/tmp/contact-s77.png")
print("saved /tmp/contact-s77.png", sheet.size)
