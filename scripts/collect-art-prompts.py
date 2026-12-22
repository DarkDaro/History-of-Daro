#!/usr/bin/env python3
"""ART-PROMPTS.md — реестр промптов генерации артов «История Даро».

Собирает промпты из всех ген-скриптов (scripts/ + archive/), разворачивает
shell-переменные (STYLE/PORTRAIT/...), строит сводную таблицу «изображение
на проде → финальный промпт». Запуск: python3 scripts/collect-art-prompts.py
"""
import re
import subprocess
from pathlib import Path

ROOT = Path("/home/z/my-project")
OUT = ROOT / "ART-PROMPTS.md"

SCRIPTS = [
    ("archive/2026-12-10/scripts/gen_assets.sh", "ранние ассеты (архив 2026-12-10)"),
    ("archive/2026-12-10/scripts/gen-scenes-batch4.sh", "батч сцен, архив 2026-12-10"),
    ("archive/2026-12-10/scripts/gen_images.sh", "обложки томов I–III + hero-city (public/covers)"),
    ("archive/2026-12-10/scripts/gen_support_images.sh", "картинки страницы /support (public/covers)"),
    ("scripts/gen-art.sh", "с68-подготовка (13.12): пак тёмного реализма, сырьё download/daro-art"),
    ("scripts/gen-arts.sh", "с68: замена артов 31.10 + догенерация (a1 замены сцен, a2 обложки, a3 новые)"),
    ("scripts/gen-darkdarus.sh", "с60: Даркдарус «пустотный дух», перегенерация"),
    ("scripts/gen-portraits-v2.sh", "с60–61: портреты досье, партия 2"),
    ("scripts/gen-portraits-v3.sh", "с61: портреты без визуальных записей (robert/vins/maksimus/utilizator)"),
    ("scripts/gen-portraits-v4.sh", "с62: замена портретов и выравнивание стиля досье (raiden/aya/jack/raiz)"),
    ("scripts/gen-art-s74.sh", "с74: пак «свежий канон», 13 изображений (6 принято, 7 заменено в с77)"),
    ("scripts/gen-art-s77-fix.sh", "с77: раунд 1 перегенерации брака с74"),
    ("scripts/gen-art-s77-fix2.sh", "с77: раунд 2"),
    ("scripts/gen-art-s77-fix3.sh", "с77: раунд 3"),
    ("scripts/gen-art-s77-fix4.sh", "с77: раунд 4"),
    ("scripts/gen-art-s77-final-vibro.sh", "с77: финал виброклинков (7-й раунд, 4 концепта отвергнуты)"),
    ("scripts/gen-art-s78.sh", "с78: точечные замены (daro/lina/technodominus) — с83 отменены как канон-пробой"),
    ("scripts/gen-art-s83.sh", "с83: канон внешности по директиве автора — восстановление Даро v3 и Лины v2 из archive/art-versions; перегенерация Охотника, Хьюго, Айи, Райза (молодой аристократичный азиат), Сены"),
]

# Восстановления из archive/art-versions (не генерация): файл заменён
# байт-в-байт архивной версией — в таблице финальный скрипт помечается.
RESTORES = {
    "public/img/gallery/daro-portrait.webp": "восстановление v3 (с55) из archive/art-versions, байт-в-байт",
    "public/img/gallery/lina-portrait.webp": "восстановление v2 (с55) из archive/art-versions, байт-в-байт",
}


PROVENANCE = {
    "public/img/chars/archive/darkdarus-female.webp": "6ad674c, 02.11: прежний портрет Даркдаруса (женский силуэт), перемещён в архив при замене на мужской",
    "public/img/chars/berginator.webp": "2ef6473, 02.11: портрет Бергинатора — холодный стратег в адаптивной броне; промпт не сохранялся",
    "public/img/chars/konrad.webp": "870d557, с69 (19.12): портрет Конрада — седой оружейник в мастерской; промпт не сохранён, канон внешности в vault-карточке и сообщении коммита",
    "public/img/scenes/scene-alley.webp": "e3c1e9b, 04.11: пять атмосферных сцен (переулок); промпт не сохранялся",
    "public/img/scenes/scene-domes.webp": "e3c1e9b, 04.11: пять атмосферных сцен (купол); промпт не сохранялся",
    "public/img/scenes/scene-wasteland.webp": "e3c1e9b, 04.11: пять атмосферных сцен (пустошь); промпт не сохранялся",
    "public/img/scenes/scene-tunnel.webp": "e3c1e9b, 04.11: пять атмосферных сцен (туннель); промпт не сохранялся",
    "public/img/scenes/scene-terminal.webp": "e3c1e9b, 04.11: пять атмосферных сцен (перехват/терминал); промпт не сохранялся",
    "public/img/scenes/scene-dossier.webp": "6368445, 04.11: три сцены (архив досье); промпт не сохранялся",
    "public/img/scenes/scene-council.webp": "6368445, 04.11: три сцены (совет семи); промпт не сохранялся",
    "public/img/scenes/scene-grid.webp": "6368445, 04.11: три сцены (тактический стол); промпт не сохранялся",
    "public/img/scenes/scene-conveyor.webp": "a0f9bfa, 05.11: батч 4 (утилизация); промпт не сохранён",
    "public/img/scenes/scene-skybridge.webp": "a0f9bfa, 05.11: батч 4 (эстакада); промпт не сохранён",
}


def script_first_date(path: str) -> str:
    out = subprocess.run(
        ["git", "log", "--format=%ad", "--date=short", "--diff-filter=A", "--", path],
        cwd=ROOT, capture_output=True, text=True, check=True,
    ).stdout.strip().splitlines()
    return out[-1].strip() if out else ""


def parse_vars(text: str) -> dict[str, str]:
    return {m.group(1): m.group(2) for m in re.finditer(r'^([A-Z_][A-Z0-9_]*)="([^"]+)"', text, re.M)}


def expand(p: str, varmap: dict[str, str]) -> str:
    for _ in range(3):  # вложенные переменные, максимум 3 прохода
        p2 = re.sub(r"\$\{?([A-Z_][A-Z0-9_]*)\}?", lambda m: varmap.get(m.group(1), m.group(0)), p)
        if p2 == p:
            break
        p = p2
    return re.sub(r"\s+", " ", p).strip()


def parse_script(text: str) -> tuple[list[tuple[str, str]], list[dict], list[tuple[int, str]]]:
    """(vars, entries[{target,size,prompt}], fallback[(line, str)])."""
    text = re.sub(r"\\\s*\n", " ", text)  # shell-продолжение строки -> пробел
    varmap = parse_vars(text)
    entries: list[dict] = []

    for m in re.finditer(r'(?:gen|refine)\s+"?([^"\s]+)"?\s+"?([^"\s]+)"?\s+"([^"]+)"', text):
        entries.append({"target": m.group(1), "size": m.group(2), "prompt": expand(m.group(3), varmap)})

    jm = re.search(r"JOBS=\((.*?)\n\)", text, re.S)
    if jm:
        for m in re.finditer(r'"([^"|]+)\|([^|"]+)\|([^"]+)"', jm.group(1)):
            entries.append({"target": m.group(1), "size": m.group(2), "prompt": expand(m.group(3), varmap)})

    # прямые вызовы генератора вне обёрток gen/refine (batch4, точечные скрипты):
    # -p "..." -o ЦЕЛЬ -s РАЗМЕР; вызовы с shell-переменными вместо литералов —
    # это тело функции-обёртки, не конкретный экземпляр, пропускаем.
    for m in re.finditer(r'-p\s+"([^"]+)"[^"\n]*?-o\s+"?([^"\s]+)"?[^"\n]*?-s\s+"?([^"\s]+)"?', text):
        pr = expand(m.group(1), varmap)
        tg = expand(m.group(2), varmap)
        sz = expand(m.group(3), varmap)
        if "$" in pr or "$" in tg:
            continue
        entries.append({"target": tg, "size": sz, "prompt": pr})

    consumed = [e["prompt"] for e in entries] + list(varmap.values())
    fallback: list[tuple[int, str]] = []
    for m in re.finditer(r'"([^"]{60,})"', text):
        s = expand(m.group(1), varmap)
        if s in consumed or (not entries and s in varmap.values()):
            continue
        if any(s == c for c in consumed):
            continue
        consumed.append(s)
        fallback.append((text[: m.start()].count("\n") + 1, s))
    return varmap, entries, fallback


ALIASES = {
    # сырые имена перегенераций, отличающиеся от прод-имён
    "darkdarus-v2": "public/img/chars/darkdarus.webp",
}


def resolve_target(t: str, size: str = "") -> str | None:
    if t.startswith("./"):
        t = t[2:]
    p = ROOT / t
    if p.exists():
        return t
    stem = Path(t).stem
    if stem in ALIASES:
        return ALIASES[stem]
    cands = [str(h.relative_to(ROOT)) for h in (ROOT / "public").rglob(f"{stem}.*")]
    # конвенция батча сцен: <name>.png -> public/img/scenes/scene-<name>.webp
    cands += [str(h.relative_to(ROOT)) for h in (ROOT / "public").rglob(f"scene-{stem}.*")]
    if not cands:
        return None
    if len(cands) > 1 and size == "1024x1024":
        gallery = [c for c in cands if "/gallery/" in c]
        if gallery:
            return gallery[0]
    if len(cands) > 1 and size == "1344x768":
        scenes = [c for c in cands if "/scenes/" in c]
        if scenes:
            return scenes[0]
    return sorted(cands)[0]


def main() -> None:
    records = []
    for path, label in SCRIPTS:
        p = ROOT / path
        if not p.exists():
            records.append((path, label, "", [], [], []))
            continue
        varmap, entries, fallback = parse_script(p.read_text(encoding="utf-8"))
        records.append((path, label, script_first_date(path), varmap, entries, fallback))

    final: dict[str, str] = {}
    history: dict[str, list[str]] = {}
    for path, _l, _d, _v, entries, _f in records:
        for e in entries:
            t = resolve_target(e["target"], e.get("size", ""))
            if t:
                history.setdefault(t, []).append(path)
                final[t] = path
    # восстановления с83: Daro v3 / Lina v2 вернулись из архива — финальный
    # скрипт для них gen-art-s83.sh (restore-ветка, не refine).
    for t in RESTORES:
        history.setdefault(t, []).append("scripts/gen-art-s83.sh")
        final[t] = "scripts/gen-art-s83.sh"

    L: list[str] = []
    A = L.append
    A("# ART-PROMPTS — реестр промптов генерации артов")
    A("")
    A("Метадокумент проекта «История Даро». Собирает в одном месте все промпты,")
    A("по которым рисовались арты сайта: сценарии в `scripts/gen-*.sh` и архивные")
    A("копии в `archive/2026-12-10/scripts/`. Источник истины — сами скрипты;")
    A("реестр обновляется скриптом `scripts/collect-art-prompts.py` при каждом новом паке.")
    A("")
    A("Промпты пишутся по-английски, внешность персонажей — чертами, без имён")
    A("актёров (иначе блокировка генератора). Инструмент генерации — CLI из")
    A("ген-скриптов (см. `archive/2026-12-14/README.md`, решение автора")
    A("«песочница — всё в репо» от 2026-12-14).")
    A("")
    A("## Правила приёмки (навсегда, по директиве автора)")
    A("")
    A("1. Каждый арт просматривается глазами до коммита (контактные листы, правило с77).")
    A("2. Внешность задаётся явно («european»), референс лица — существующие портреты.")
    A("3. Один субъект на кадр — против «размножения» персонажей.")
    A("4. Негативные формулировки («no chair») модель игнорирует — работают")
    A("   позитивные описания композиции.")
    A("5. Надёжные композиции: одиночный предмет, натюрморт на подставке,")
    A("   силуэт за матовым стеклом.")
    A("6. Замена файла под тем же именем = bump VERSION в `public/sw.js`.")
    A("7. Старые версии не удаляются: git-история + `archive/art-versions/`.")
    A("")
    A("## Канон-маркеры портретов")
    A("")
    A("- **Келл** — капюшон, сервоприводы, красная оптика (синяя оптика — брак).")
    A("- **Анна** — европейская внешность, бледная кожа, светлые волосы почти блонд,")
    A("  выцветшие близко к пепельному, металлический ошейник с пластиной 7531,")
    A("  измотанный вид (не гламурный).")
    A("- **Элайн** — сплит-композиция «корпорация/подполье», двойная агентура.")
    A("- **Даро** — ранний возраст (~30), европейское лицо «хмурого британского")
    A("  актёра»: угловатое, впалые щёки, светлые глубоко посаженные глаза,")
    A("  тёмные растрёпанные волосы, катана. Канон — v3 (с55, восстановлен в с83);")
    A("  азиатский вариант с78 отменён как канон-пробой.")
    A("- **Лина** — рыжие (медные) волосы до плеч, веснушки, европейское лицо,")
    A("  хакерская куртка. Канон — v2 (с55, восстановлен в с83); «чёрное каре»")
    A("  с78 отменено. У Сены (подруги Лины) волосы светло-каштановые — не рыжие.")
    A("- **Азиатская внешность — только у двоих** (директива автора, с83):")
    A("  Райден (киборг «Генезиса») и Сандерс Райз — молодой аристократичный")
    A("  корпоративный азиат ~35 лет (НЕ седой старик). Остальной состав —")
    A("  европейская внешность.")
    A("- **Охотник / Хьюго** — одно тело — две записи: европ. лицо ~35 (узкие бледные")
    A("  глаза, тёмные волосы, щетина); Охотник — измотанный, янтарные импланты;")
    A("  Хьюго — открытая улыбка, очки на лбу.")
    A("- **Хи-Мигата** — японско-именной город: азиатский колорит фоновых сцен канонен.")
    A("")
    A("## Сводная таблица: изображение на проде → финальный промпт")
    A("")
    A("| изображение | финальный скрипт | раунды |")
    A("| --- | --- | --- |")
    for t in sorted(final):
        rounds = " → ".join(x.replace("scripts/", "").replace("archive/2026-12-10/scripts/", "[архив] ") for x in history[t])
        script = f"`{final[t]}`"
        if t in RESTORES:
            script = f"`{final[t]}` ({RESTORES[t]})"
            rounds += " → **восстановление**"
        A(f"| `{t}` | {script} | {rounds} |")
    A("")
    # честная секция: прод-изображения, чьи промпты не сохранились (аудит с81)
    actual = {
        str(p.relative_to(ROOT))
        for p in (ROOT / "public" / "img").rglob("*")
        if p.is_file() and p.suffix.lower() in {".webp", ".png", ".jpg", ".jpeg"}
    }
    uncovered = sorted(actual - set(final))
    if uncovered:
        A("## Изображения без сохранённых промптов (аудит с81)")
        A("")
        A("Промпты этих изображений не сохранились: они созданы до введения")
        A("ген-скриптов либо разово, вне репозитория. Происхождение — по коммуту")
        A("добавления в git-истории. Замена любого из них — только с новым")
        A("ген-скриптом, чтобы промпт остался в реестре.")
        A("")
        A("| изображение | происхождение |")
        A("| --- | --- |")
        for t in uncovered:
            A(f"| `{t}` | {PROVENANCE.get(t, 'см. коммит добавления в git-истории')} |")
        A("")

    A("Изображения, добавленные до введения ген-скриптов или унаследованные,")
    A("описаны в секциях ниже по своим скриптам.")
    A("")

    for i, (path, label, date, varmap, entries, fallback) in enumerate(records, 1):
        A(f"## {i}. `{path}`")
        A("")
        meta = [x for x in (label, date) if x]
        A(f"*({' — '.join(meta)})*")
        A("")
        for name, val in varmap.items():
            if len(val) > 40:
                A(f"**${name}:** `{val}`")
                A("")
        if not entries and not fallback:
            A("*(целей не найдено — см. скрипт)*")
            A("")
            continue
        for e in entries:
            A(f"**{e['target']}** — `{e['size']}`:")
            A("")
            A("```text")
            A(e["prompt"])
            A("```")
            A("")
        for ln, s in fallback:
            A(f"**строка {ln}**:")
            A("")
            A("```text")
            A(s)
            A("```")
            A("")

    OUT.write_text("\n".join(L) + "\n", encoding="utf-8")
    n_targets = len(final)
    print(f"OK: {OUT} ({OUT.stat().st_size} bytes), скриптов {len(records)}, разрешённых целей {n_targets}")


if __name__ == "__main__":
    main()
