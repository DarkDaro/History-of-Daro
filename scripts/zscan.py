#!/usr/bin/env python3
"""Скан углов изображений на предмет водяных знаков (буква «Z» и пр.)."""
import os, sys, glob
from PIL import Image, ImageDraw, ImageFont

PUB = "/home/z/my-project/public"
OUT = "/home/z/my-project/tool-results"
os.makedirs(OUT, exist_ok=True)

def load_font(size):
    for p in ["/usr/share/fonts/truetype/chinese/NotoSansSC-Regular.ttf",
              "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"]:
        if os.path.exists(p):
            try:
                return ImageFont.truetype(p, size)
            except Exception:
                pass
    return ImageFont.load_default()

def scan(paths, out_name, cell_w=230, crop_frac=(0.34, 0.16), corner="br"):
    font = load_font(11)
    cells = []
    for path in paths:
        try:
            im = Image.open(path).convert("RGB")
            w, h = im.size
            cw, ch = int(w * crop_frac[0]), int(h * crop_frac[1])
            if corner == "br":
                box = (w - cw, h - ch, w, h)
            elif corner == "bl":
                box = (0, h - ch, cw, h)
            elif corner == "tr":
                box = (w - cw, 0, w, ch)
            crop = im.crop(box)
            scale = cell_w / crop.width
            crop = crop.resize((cell_w, max(1, int(crop.height * scale))))
            cells.append((crop, os.path.relpath(path, PUB)))
        except Exception as e:
            cells.append((None, f"{os.path.relpath(path, PUB)} ERR {e}"))
    cols = 6
    label_h = 16
    rows = (len(cells) + cols - 1) // cols
    cell_h = max(c.height for c, _ in cells if c) + label_h if cells else 60
    W = cols * (cell_w + 6) + 6
    H = rows * (cell_h + 6) + 6
    canvas = Image.new("RGB", (W, H), (30, 30, 34))
    d = ImageDraw.Draw(canvas)
    for i, (crop, label) in enumerate(cells):
        r, c = divmod(i, cols)
        x = 6 + c * (cell_w + 6)
        y = 6 + r * (cell_h + 6)
        if crop:
            canvas.paste(crop, (x, y))
        else:
            d.rectangle([x, y, x + cell_w, y + 40], outline=(200, 60, 60))
        d.text((x + 1, y + cell_h - label_h), label[-52:], fill=(225, 225, 225), font=font)
    out = os.path.join(OUT, out_name)
    canvas.save(out, "JPEG", quality=78)
    print(f"{out}: {canvas.width}x{canvas.height}, {len(cells)} crops, {os.path.getsize(out)//1024} KB")

if __name__ == "__main__":
    def ls(pat):
        return sorted(glob.glob(os.path.join(PUB, pat)))
    for what in sys.argv[1:]:
        if what == "br1":  # gallery + scenes, bottom-right
            scan(ls("img/gallery/*.webp") + ls("img/scenes/*.webp"), "zscan-br1.jpg")
        elif what == "br2":  # chars + wallpapers
            scan(ls("img/chars/*.webp") + ls("wallpapers/*.webp"), "zscan-br2.jpg", cell_w=200)
        elif what == "br3":  # covers art
            scan(ls("covers/hero-city.png") + ls("covers/book*.png") + ls("covers/support-*.png") + ls("covers/og-daro.jpg"),
                 "zscan-br3.jpg")
        elif what == "tr1":  # top-right gallery + scenes
            scan(ls("img/gallery/*.webp") + ls("img/scenes/*.webp"), "zscan-tr1.jpg", corner="tr")
        elif what == "tr2":  # top-right chars + wallpapers
            scan(ls("img/chars/*.webp") + ls("wallpapers/*.webp"), "zscan-tr2.jpg", cell_w=200, corner="tr")
