#!/bin/bash
# Перегенерация 3 портретов в европейском стиле с актёрскими референсами
# (запрос автора 2026-12-13). Николас/Даро — референс Р. Патинсон,
# Лина — референс Э. Стоун, Немезида — референс А. Тейлор-Джой + аугментации.
set -uo pipefail
OUT=/home/z/my-project/download/daro-art
mkdir -p "$OUT"

STYLE="dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed skin texture, European facial features, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos"
PORTRAIT="$STYLE, low-angle character portrait, moody rim light, shallow depth of field"

JOBS=(
"daro-portrait|864x1152|$PORTRAIT, European man in his early thirties resembling a brooding British actor: angular gaunt face, hollow cheeks, intense deep-set pale eyes, messy dark brown hair, sharp jawline, lean tall build, wearing a long dark coat, holding a katana, telekinetic shimmer bending rain around his hand, face half in shadow"
"lina-portrait|864x1152|$PORTRAIT, European woman resembling a charismatic actress with large expressive almond eyes, full lips, freckles, shoulder-length auburn red hair, determined defiant expression, wearing a worn hacker jacket with a fur collar and a data jack at her temple, faint cyan holographic interface reflections on her face, resistance hacker leader in a dark hideout"
"nemezida-portrait|864x1152|$PORTRAIT, European woman resembling an actress with striking wide-set large eyes, delicate bone structure, pale porcelain skin and dark hair, beautiful and unsettling, visible cybernetic augmentations: carbon-fiber seams along her cheek and neck, a chrome plate over her temple, glowing magenta optic lines under the skin, synthetic assassin with cold distant expression"
)

fail=0
for job in "${JOBS[@]}"; do
  IFS='|' read -r name size prompt <<< "$job"
  f="$OUT/$name-v2.png"
  if [ -s "$f" ]; then echo "skip: $name"; continue; fi
  ok=0
  for a in 1 2 3; do
    if z-ai image -p "$prompt" -o "$f" -s "$size" >/dev/null 2>&1 && [ -s "$f" ]; then
      echo "ok: $name ($(du -k "$f" | cut -f1) KB)"; ok=1; break
    fi
    echo "retry $a: $name"; sleep 2
  done
  [ "$ok" = 1 ] || { echo "FAIL: $name"; fail=1; }
done
echo "готово"
exit $fail
