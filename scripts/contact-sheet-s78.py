#!/usr/bin/env python3
"""Контактные листы полного аудита галереи (с78): chars / gallery+covers / scenes."""
from PIL import Image, ImageDraw
import os

BASE = "/home/z/my-project/public/img"
CELL_W, CELL_H, LABEL_H, COLS = 340, 340, 24, 3

def sheet(path_tiles, out):
    rows = (len(path_tiles) + COLS - 1) // COLS
    img = Image.new("RGB", (COLS * CELL_W, rows * (CELL_H + LABEL_H)), (24, 24, 28))
    d = ImageDraw.Draw(img)
    for i, (path, label) in enumerate(path_tiles):
        col, row = i % COLS, i // COLS
        x0, y0 = col * CELL_W, row * (CELL_H + LABEL_H)
        d.rectangle([x0, y0, x0 + CELL_W, y0 + LABEL_H], fill=(10, 10, 12))
        d.text((x0 + 8, y0 + 6), label, fill=(255, 255, 255))
        if os.path.exists(path):
            t = Image.open(path).convert("RGB")
            t.thumbnail((CELL_W - 8, CELL_H - 8))
            img.paste(t, (x0 + (CELL_W - t.width) // 2, y0 + LABEL_H + (CELL_H - t.height) // 2))
        else:
            d.text((x0 + 20, y0 + LABEL_H + 40), "MISSING FILE", fill=(255, 80, 80))
    img.save(out)
    print("saved", out, img.size, len(path_tiles), "tiles")

chars = ["aya", "berginator", "darkdarus", "daro", "hugo", "jack", "kell", "konrad",
         "lina", "maksimus", "nemezida", "ohotnik", "raiden", "raiz", "robert",
         "skorpion", "utilizator", "vins"]
gallery = ["anna-portrait", "artefact-iskin", "citadel-gamma", "club-lounge",
           "cruiser-avangard", "cybernet-enforcers", "daro-portrait", "drones",
           "elaine-portrait", "higama-towers", "hovercar", "implants",
           "karatel-machine", "lina-portrait", "location-kotel", "mech-strazh",
           "megapolis-dark", "nemezida-portrait", "ohotnik-portrait", "project-gigant",
           "project-iskra", "reactor-5000", "skorpion-portrait", "studio-desk",
           "synthetics", "weapon-glush", "weapon-predator", "weapon-vibroblades", "weapons"]
scenes = ["armory", "implants", "pobeg", "scene-alley", "scene-cleaners", "scene-conveyor",
          "scene-council", "scene-domes", "scene-dominator", "scene-dossier", "scene-eclipse",
          "scene-grid", "scene-hunter", "scene-impulse", "scene-kira", "scene-kotel",
          "scene-lab", "scene-perimeter", "scene-signal", "scene-skybridge",
          "scene-technodominus", "scene-terminal", "scene-tunnel", "scene-voskhod",
          "scene-wasteland", "story", "world"]

def tiles(names, sub):
    return [(f"{BASE}/{sub}/{n}.webp", n) for n in names]

sheet(tiles(chars, "chars"), "/tmp/audit-1-chars.png")

g1 = tiles(gallery[:15], "gallery")
g2 = tiles(gallery[15:], "gallery") + [
    ("/home/z/my-project/public/covers/book1.png", "COVER book1"),
    ("/home/z/my-project/public/covers/book2.png", "COVER book2"),
    ("/home/z/my-project/public/covers/book3.png", "COVER book3"),
]
sheet(g1, "/tmp/audit-2-gallery-a.png")
sheet(g2, "/tmp/audit-3-gallery-b.png")
sheet(tiles(scenes[:15], "scenes"), "/tmp/audit-4-scenes-a.png")
sheet(tiles(scenes[15:], "scenes"), "/tmp/audit-5-scenes-b.png")
