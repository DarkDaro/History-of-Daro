#!/usr/bin/env python3
# с81: диагностическая карта — цели ген-скриптов против недостающих строк реестра
import sys, importlib.util
spec = importlib.util.spec_from_file_location('cap', '/home/z/my-project/scripts/collect-art-prompts.py')
cap = importlib.util.module_from_spec(spec)
spec.loader.exec_module(cap)
SCRIPTS, parse_script, ROOT = cap.SCRIPTS, cap.parse_script, cap.ROOT
from pathlib import Path

targets = []  # (script, raw_target, stem)
for path, label in SCRIPTS:
    p = ROOT / path
    if not p.exists():
        continue
    _v, entries, _f = parse_script(p.read_text(encoding='utf-8'))
    for e in entries:
        t = e['target']
        targets.append((path, t, Path(t).stem))

print(f'всего целей из скриптов: {len(targets)}')
unresolved = [(s, t, st) for s, t, st in targets if not (ROOT / t).exists()]
print(f'неразрешённых напрямую: {len(unresolved)}')
for s, t, st in unresolved:
    print(f'  [{s}] {t}  (stem: {st})')

missing = [
    'public/img/chars/archive/darkdarus-female.webp', 'public/img/chars/berginator.webp',
    'public/img/chars/darkdarus.webp', 'public/img/chars/daro.webp', 'public/img/chars/hugo.webp',
    'public/img/chars/konrad.webp', 'public/img/chars/lina.webp', 'public/img/chars/nemezida.webp',
    'public/img/chars/ohotnik.webp', 'public/img/chars/skorpion.webp',
    'public/img/gallery/citadel-gamma.webp', 'public/img/gallery/cruiser-avangard.webp',
    'public/img/gallery/reactor-5000.webp', 'public/img/gallery/weapon-glush.webp',
    'public/img/gallery/weapon-predator.webp', 'public/img/scenes/armory.webp',
    'public/img/scenes/implants.webp', 'public/img/scenes/pobeg.webp',
    'public/img/scenes/scene-alley.webp', 'public/img/scenes/scene-cleaners.webp',
    'public/img/scenes/scene-conveyor.webp', 'public/img/scenes/scene-council.webp',
    'public/img/scenes/scene-domes.webp', 'public/img/scenes/scene-dominator.webp',
    'public/img/scenes/scene-dossier.webp', 'public/img/scenes/scene-grid.webp',
    'public/img/scenes/scene-hunter.webp', 'public/img/scenes/scene-kotel.webp',
    'public/img/scenes/scene-lab.webp', 'public/img/scenes/scene-perimeter.webp',
    'public/img/scenes/scene-skybridge.webp', 'public/img/scenes/scene-terminal.webp',
    'public/img/scenes/scene-tunnel.webp', 'public/img/scenes/scene-wasteland.webp',
    'public/img/scenes/story.webp', 'public/img/scenes/world.webp',
]
print('\n=== кандидаты сопоставления: недостающий файл ← стемы целей ===')
for m in missing:
    ms = Path(m).stem
    cands = [(s, t) for s, t, st in targets if st == ms or st == ms.replace('scene-', '') or ms.replace('scene-', '') == st]
    print(f'{m.split("/")[-1]:32s} <- {cands if cands else "НЕТ КАНДИДАТА"}')
