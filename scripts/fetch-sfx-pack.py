#!/usr/bin/env python3
"""Сборка звукового пака сайта «История Даро» (сессия 21, 2026-12-05).

Источник: Mixkit (https://mixkit.co/free-sound-effects/) — лицензия
Mixkit License: бесплатно для коммерческих проектов, атрибуция не
требуется, изменение разрешено. Прямой файл каждого эффекта —
https://assets.mixkit.co/active_storage/sfx/<id>/<id>-preview.mp3.

Резервные источники (не понадобились): Kenney (CC0, zip за JS-маршрутом
со сессией), Pixabay (бот-чек), archive.org (недоступен из песочницы).
Настоящие звуки из Blade Runner не использовались — копирайт; вместо
них CC-эффекты «в духе» (дроны, гул, синт-осциллятор, промышленность).

Форматы: одиночные удары до 0.8 с — WAV (mono, 16-bit, 44.1 kHz, без
задержки декодера — для мгновенных UI-кликов); всё остальное — MP3
(mono 128 kbps, петли 60+ с — 112 kbps: слышимый диапазон гулов/дронов
не страдает). Стерео намеренно не сохраняем: контент монофоничен.
Пики одиночных (ui/keys/tape) нормализованы до −1.5 dBFS — набор
должен щёлкать одинаково громко; атмосферы — как в источнике.

Режимы:
  --fetch    скачать по PICKS и конвертировать в public/sfx/
  --report   размеры и длительности файлов public/sfx/
  --credits  перегенерировать public/sfx/CREDITS.md по факту

Список PICKS — отобранные эффекты (id Mixkit → файл). Новые звуки
добавлять сюда и звать --fetch; файлы, выпавшие из PICKS, скрипт
не трогает (руками — archive/, по политике проекта).
"""
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SFX = ROOT / "public" / "sfx"
STAGE = Path("/tmp/sfx-src")

# id: (папка, имя файла, формат, название на Mixkit)
PICKS = {
    # — UI: одиночные удары < 0.8 с — wav, длиннее — mp3 —
    900:  ("ui", "click-sci-fi",   "wav", "Sci fi click"),
    1109: ("ui", "click-select",   "mp3", "Select click"),
    1117: ("ui", "click-classic",  "wav", "Classic click"),
    2568: ("ui", "click-interface", "wav", "Cool interface click tone"),
    3124: ("ui", "select-tech",    "wav", "Modern technology select"),
    2573: ("ui", "select-option",  "mp3", "Interface option select"),
    2575: ("ui", "nav-back",       "mp3", "Software interface back"),
    2578: ("ui", "panel-open",     "mp3", "Opening software interface"),
    2576: ("ui", "panel-close",    "mp3", "Software interface remove"),
    2574: ("ui", "boot-start",     "mp3", "Software interface start"),
    913:  ("ui", "panel-expand",   "wav", "Interface sci fi expand or zoom"),
    221:  ("ui", "confirm-beep",   "wav", "Positive interface beep"),
    914:  ("ui", "confirm-sci-fi", "mp3", "Sci Fi confirmation"),
    2867: ("ui", "confirm-tone",   "mp3", "Confirmation tone"),
    2354: ("ui", "pop-message",    "mp3", "Message pop alert"),
    2357: ("ui", "pop-alert",      "wav", "Bubble pop up alert notification"),
    2356: ("ui", "pop-dry",        "wav", "Dry pop up notification alert"),
    1110: ("ui", "error-click",    "mp3", "Click error"),
    2569: ("ui", "error-tone",     "mp3", "Negative tone interface tap"),
    896:  ("ui", "error-reject",   "mp3", "Sci-Fi reject notification"),
    905:  ("ui", "scan",           "mp3", "Scanning sci fi alarm"),
    911:  ("ui", "hint",           "mp3", "Interface hint notification"),
    # — клавиатура/машинка: циклы — mp3, одиночные удары — wav —
    1386: ("keys", "typing-loop",   "mp3", "Keyboard typing"),
    2531: ("keys", "typing-laptop", "mp3", "Typing on a laptop keyboard"),
    1119: ("keys", "type-hard",    "wav", "Hard typewriter click"),
    1125: ("keys", "type-soft",    "wav", "Typewriter soft click"),
    # — плёнка: «перехваты»/хроники —
    1092: ("tape", "tape-rewind",  "mp3", "Fast tape rewind cinematic transition"),
    1095: ("tape", "tape-reel",    "mp3", "Reel to reel rewind"),
    3096: ("tape", "tape-switch",  "mp3", "Tape switch"),
    3097: ("tape", "tape-stretch", "mp3", "Cassette tape stretch"),
    # — атмосферы: машины, дроны, низкий гул — mp3 —
    2745: ("amb", "drone-engine",    "mp3", "Low drone engine hum"),
    2137: ("amb", "machine-hum",     "mp3", "Sci fi machine deep hum"),
    2749: ("amb", "drone-terror",    "mp3", "Drone terror ambience"),
    646:  ("amb", "synth-dark",      "mp3", "Dark synth oscillator"),
    686:  ("amb", "bass-glitch",     "mp3", "Glitchy Sci Fi bass suspense"),
    2133: ("amb", "hum-tech",        "mp3", "Technological futuristic hum"),
    2298: ("amb", "bass-pulse",      "mp3", "Mystwrious bass pulse"),
    2465: ("amb", "city",            "mp3", "Urban ambient sound"),
    200:  ("amb", "door-metal",      "mp3", "Industrial metal sliding door"),
    2689: ("amb", "machine-start",   "mp3", "Futuristic machine starting"),
    2691: ("amb", "machines-metal",  "mp3", "Sci fi alien space metallic machines"),
    3180: ("amb", "machine-activate", "mp3", "Machine activation short"),
    894:  ("amb", "wind-tunnel",     "mp3", "Horror sci-fi wind tunnel"),
    2523: ("amb", "space-intro",     "mp3", "Futuristic space intro"),
}

URL = "https://assets.mixkit.co/active_storage/sfx/{i}/{i}-preview.mp3"


def probe_duration(path):
    import json
    p = subprocess.run(
        ["ffprobe", "-v", "quiet", "-print_format", "json", "-show_format", str(path)],
        capture_output=True, text=True,
    )
    return float(json.loads(p.stdout)["format"]["duration"])


def peak_db(path):
    """Пиковый уровень в dBFS (ffmpeg volumedetect)."""
    p = subprocess.run(
        ["ffmpeg", "-i", str(path), "-af", "volumedetect", "-f", "null", "-"],
        capture_output=True, text=True,
    )
    m = re.search(r"max_volume:\s*(-?[\d.]+)", p.stderr)
    return float(m.group(1)) if m else 0.0


def fetch():
    STAGE.mkdir(parents=True, exist_ok=True)
    done = 0
    for i, (sub, name, ext, _title) in PICKS.items():
        src = STAGE / f"mixkit-{i}.mp3"
        if not src.exists() or src.stat().st_size == 0:
            subprocess.run(
                ["curl", "-sL", "--fail", "-o", str(src), URL.format(i=i)],
                check=True,
            )
        dest = SFX / sub / f"{name}.{ext}"
        dest.parent.mkdir(parents=True, exist_ok=True)
        # при смене формата в PICKS убрать файл старого расширения
        for old in dest.parent.glob(f"{name}.*"):
            if old.suffix != dest.suffix and old.name != "CREDITS.md":
                old.unlink()
        if ext == "wav":
            codec = ["-codec:a", "pcm_s16le"]
        else:
            # петли 60+ с — 112 kbps, остальное — 128 kbps
            rate = "112k" if probe_duration(src) >= 60 else "128k"
            codec = ["-codec:a", "libmp3lame", "-b:a", rate]
        # одиночные эффекты (ui/keys/tape) — пик −1.5 dBFS: набор должен
        # щёлкать одинаково громко; атмосферы — как в источнике
        filters = []
        if sub != "amb":
            gain = round(-1.5 - peak_db(src), 1)
            if gain > 0.1:
                filters.append(f"volume={gain}dB")
        cmd = ["ffmpeg", "-y", "-loglevel", "error", "-i", str(src),
               "-ac", "1", "-ar", "44100", *codec]
        if filters:
            cmd += ["-af", ",".join(filters)]
        cmd.append(str(dest))
        subprocess.run(cmd, check=True)
        done += 1
    print(f"готово: {done} файлов в public/sfx/")


def report():
    import json
    total = 0
    for f in sorted(SFX.rglob("*.[mw]*")):
        if f.name == "CREDITS.md" or f.suffix not in (".wav", ".mp3"):
            continue
        p = subprocess.run(
            ["ffprobe", "-v", "quiet", "-print_format", "json",
             "-show_format", str(f)],
            capture_output=True, text=True,
        )
        d = json.loads(p.stdout)["format"]
        kb = int(d["size"]) / 1024
        total += kb
        print(f"{f.relative_to(ROOT)}: {kb:7.1f} КБ  {float(d['duration']):6.2f} с")
    print(f"— итого: {total/1024:.1f} МБ")


def credits():
    import json
    lines = [
        "# SFX · источники и лицензии",
        "",
        "Звуковой пак сайта (сессия 21, 2026-12-05). Все эффекты из",
        "[Mixkit](https://mixkit.co/free-sound-effects/) — лицензия Mixkit:",
        "бесплатно для коммерческих проектов, атрибуция не требуется,",
        "изменение разрешено. Ссылка на каждый эффект — по id в адресе.",
        "",
        "Конвертация: одиночные удары до 0.8 с — WAV mono 16-bit 44.1 kHz",
        "(мгновенный отклик UI без задержки декодера); остальное — MP3 mono",
        "128 kbps (петли 60+ с — 112 kbps). Стерео не сохранялось",
        "(контент монофоничен, вес меньше). Пики одиночных (ui/keys/tape)",
        "нормализованы до −1.5 dBFS, атмосферы — как в источнике.",
        "Звуки из фильма Blade Runner не использовались (копирайт) — подобраны",
        "свободные эффекты «в духе»: дроны, низкий гул, синт, промышленность.",
        "",
        "Сборка воспроизводима: `python3 scripts/fetch-sfx-pack.py --fetch`",
        "(список PICKS внутри). Файл → id Mixkit · название:",
        "",
    ]
    cur = None
    total = 0
    for i, (sub, name, ext, title) in sorted(PICKS.items(), key=lambda kv: kv[1][:2]):
        if sub != cur:
            cur = sub
            label = {"ui": "UI · клики и всплывашки", "keys": "клавиатура / машинка",
                     "tape": "плёнка · перехваты", "amb": "атмосферы · машины, дроны, гул"}[sub]
            lines += [f"## {label}", "", "| Файл | id | Название на Mixkit |", "| --- | --- | --- |"]
        f = SFX / sub / f"{name}.{ext}"
        size = f.stat().st_size / 1024 if f.exists() else 0
        total += size
        lines.append(f"| `{sub}/{name}.{ext}` ({size:.0f} КБ) | {i} | {title} |")
    lines += ["", f"Итого ~{total/1024:.1f} МБ."]
    (SFX / "CREDITS.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"CREDITS.md: {len(PICKS)} файлов, ~{total/1024:.1f} МБ")


if __name__ == "__main__":
    mode = sys.argv[1] if len(sys.argv) > 1 else ""
    {"--fetch": fetch, "--report": report, "--credits": credits}.get(mode, lambda: print(__doc__))()
