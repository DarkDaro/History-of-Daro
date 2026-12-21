#!/usr/bin/env python3
# ============================================================
# ИСТОРИЯ ДАРО — OG-обложки разделов, которых не хватало (с75).
# Стиль повторяет существующие og-*.png: тёмный фон, уголки-скобки
# cyan, кикер «ИСТОРИЯ ДАРО // ХИ-МИГАТА · 2147», крупный белый
# заголовок, cyan-подчёркивание, адрес daro://<route>.
# Запуск: python3 scripts/make-og-s75.py  (из корня репо)
# ============================================================

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "covers"

W, H = 1200, 630
BG_TOP = (11, 13, 22)
BG_BOT = (7, 8, 14)
WHITE = (240, 242, 247)
GREY = (145, 150, 165)
CYAN = (34, 221, 238)

FONT_BOLD = "/usr/share/fonts/truetype/chinese/NotoSansSC-Bold.ttf"
FONT_REG = "/usr/share/fonts/truetype/chinese/NotoSansSC-Regular.ttf"
if not Path(FONT_BOLD).exists():
    import subprocess
    FONT_BOLD = subprocess.check_output(["fc-match", "-f", "%{file}", "Noto Sans SC:style=Bold"], text=True).strip()
    FONT_REG = subprocess.check_output(["fc-match", "-f", "%{file}", "Noto Sans SC"], text=True).strip()

# (файл, заголовок по строкам, маршрут)
JOBS = [
    ("og-start.png",    ["С ЧЕГО", "НАЧАТЬ"],        "start"),
    ("og-faq.png",      ["ЧАСТЫЕ", "ВОПРОСЫ"],       "faq"),
    ("og-contact.png",  ["ВЫХОД", "НА СВЯЗЬ"],       "contact"),
    ("og-club.png",     ["КЛУБ", "ЦИКЛА"],           "club"),
    ("og-schedule.png", ["РАСПИСАНИЕ", "ВЫХОДА"],    "schedule"),
    ("og-quotes.png",   ["ПЕРЕХВАЧЕННЫЙ", "ЭФИР"],   "quotes"),
    ("og-sounds.png",   ["ЭФИР ·", "ЗВУКИ"],         "sounds"),
    ("og-quiz.png",     ["КТО ТЫ В МИРЕ", "ДАРО?"],  "quiz"),
    ("og-presskit.png", ["ПРЕСС-КИТ"],               "press-kit"),
]

KICKER = "ИСТОРИЯ ДАРО // ХИ-МИГАТА · 2147"


def font(path, size):
    return ImageFont.truetype(path, size)


def make(fname, lines, route):
    img = Image.new("RGB", (W, H), BG_TOP)
    d = ImageDraw.Draw(img)
    # вертикальный градиент
    for y in range(H):
        t = y / H
        d.line([(0, y), (W, y)], fill=tuple(int(a + (b - a) * t) for a, b in zip(BG_TOP, BG_BOT)))

    # уголки-скобки (как в существующих og)
    L, T, M = 40, 40, 34
    for cx, cy, dx, dy in [(L, T, 1, 1), (W - L, T, -1, 1), (L, H - T, 1, -1), (W - L, H - T, -1, -1)]:
        d.line([(cx, cy), (cx + dx * M, cy)], fill=CYAN, width=3)
        d.line([(cx, cy), (cx, cy + dy * M)], fill=CYAN, width=3)

    # кикер
    f_k = font(FONT_REG, 26)
    kw = d.textlength(KICKER, font=f_k)
    d.text(((W - kw) / 2, 96), KICKER, font=f_k, fill=GREY)

    # заголовок
    f_t = font(FONT_BOLD, 92 if max(len(l) for l in lines) <= 12 else 76)
    y = 200
    for line in lines:
        lw = d.textlength(line, font=f_t)
        d.text(((W - lw) / 2, y), line, font=f_t, fill=WHITE)
        y += 118 if f_t.size == 92 else 96

    # подчёркивание
    uy = y + 30
    d.line([(W / 2 - 160, uy), (W / 2 + 160, uy)], fill=CYAN, width=3)

    # адрес
    addr = f"daro://{route}"
    f_a = font(FONT_REG, 30)
    aw = d.textlength(addr, font=f_a)
    d.text(((W - aw) / 2, uy + 28), addr, font=f_a, fill=CYAN)

    img.save(OUT / fname, "PNG")
    print("OK:", fname)


for job in JOBS:
    make(*job)
print("DONE — 9 og-обложек")
