# с60: порядок галереи — сцены → портреты → обложки; дубли старых
# портретов героев убраны из GALLERY (файлы остаются в public/img/chars).
import re

PATH = "src/content/gallery.ts"
REMOVE = {"art-daro", "art-ohotnik", "art-lina", "art-nemezida", "art-skorpion"}
NEW = [
    {
        "id": "art-raiden",
        "src": 'asset("/img/chars/daro.webp")',
        "title": "Райден · портрет",
        "kind": "ПОРТРЕТ",
        "caption": 'Катана «Ветер 9» ручной работы и голоса прошлого: киборг «Генезиса», который сломался об приказ уничтожить мирных — и сбежал.',
        "accent": "cyan",
    },
    {
        "id": "art-nazar",
        "src": 'asset("/img/chars/skorpion.webp")',
        "title": "Назар · портрет",
        "kind": "ПОРТРЕТ",
        "caption": "Молчаливый, тяжёлый на подъём, надёжный в обороне: когда база готовится к штурму Скорпиона, самый опасный сектор держит он.",
        "accent": "cyan",
    },
    {
        "id": "art-sena",
        "src": 'asset("/img/chars/lina.webp")',
        "title": "Сена · портрет",
        "kind": "ПОРТРЕТ",
        "caption": "Склады, журналы и неудобные вопросы: база выжила потому, что кто-то считает. «Я не спорю. Я считаю. Числа не спорят».",
        "accent": "cyan",
    },
    {
        "id": "art-konrad",
        "src": 'asset("/img/chars/ohotnik.webp")',
        "title": "Конрад · портрет",
        "kind": "ПОРТРЕТ",
        "caption": "Оружейник «Периметра Зеро»: рельсотроны, плазменные пушки и генератор щита — всё, что стреляет и защищает, его рук дело.",
        "accent": "amber",
    },
]

text = open(PATH, encoding="utf-8").read()
head, rest = text.split("export const GALLERY: GalleryItem[] = [", 1)
body, tail = rest.split("\n];", 1)

lines = body.split("\n")
entries, cur, comment = {}, None, None
for ln in lines:
    s = ln.strip()
    if s.startswith("/*"):
        comment = ln
        continue
    if s == "{":
        cur = ["  {"]
        if comment:
            pass  # комментарий уже собран отдельно
        continue
    if cur is not None:
        cur.append(ln)
        if s.startswith("}"):
            block = "\n".join(cur)
            m = re.search(r'id: "([^"]+)"', block)
            entries[m.group(1)] = block
            cur = None

ORDER = {
    "scenes": [
        "art-city", "art-world", "art-implants", "art-armory", "art-story", "art-pobeg",
        "art-scene-alley", "art-scene-domes", "art-scene-wasteland", "art-scene-tunnel",
        "art-scene-terminal", "art-scene-dossier", "art-scene-council", "art-scene-grid",
        "art-scene-kotel", "art-scene-cleaners", "art-scene-hunter", "art-scene-perimeter",
        "art-scene-technodominus", "art-scene-dominator", "art-scene-lab",
        "art-scene-conveyor", "art-scene-skybridge",
    ],
    "dark_scenes": [
        "art-dark-megapolis", "art-dark-higama", "art-dark-kotel", "art-dark-hovercar",
        "art-dark-drones", "art-dark-karatel", "art-dark-strazh", "art-dark-synthetics",
        "art-dark-cybernet", "art-dark-implants", "art-dark-weapons", "art-dark-iskin",
    ],
    "portraits": [
        "art-dark-daro", "art-dark-lina", "art-dark-nemezida", "art-dark-ohotnik",
        "art-dark-skorpion", "art-aya", "art-jack", "art-raiz", "art-berginator",
        "art-darkdarus", "art-raiden", "art-nazar", "art-sena", "art-konrad",
    ],
    "covers": ["art-tom-1", "art-tom-2", "art-tom-3"],
}
HEADS = {
    "scenes": "  /* — сцены — */",
    "dark_scenes": "  /* — арт-пак «тёмный реализм» (с55): сцены — */",
    "portraits": "  /* — портреты — */",
    "covers": "  /* — обложки — */",
}

for gid in NEW:
    block = '  {\n    id: "%(id)s",\n    src: %(src)s,\n    title: "%(title)s",\n    kind: "%(kind)s",\n    caption:\n      "%(caption)s",\n    accent: "%(accent)s",\n  },' % gid
    entries[gid["id"]] = block

removed = [k for k in REMOVE if k in entries]
missing = [k for groups in ORDER.values() for k in groups if k not in entries]
assert not missing, f"нет записей: {missing}"

out = []
for key, ids in ORDER.items():
    out.append(HEADS[key])
    for gid in ids:
        out.append(entries[gid])
new_body = "\n".join(out)

open(PATH, "w", encoding="utf-8").write(
    head + "export const GALLERY: GalleryItem[] = [" + new_body + "\n];" + tail
)
print("OK; удалены из галереи:", removed, "; всего записей:", sum(len(v) for v in ORDER.values()))
