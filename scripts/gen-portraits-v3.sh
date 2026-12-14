#!/bin/bash
# с61: портреты персонажей без визуальных записей (тёмный реализм,
# стиль арт-пака с55; референсы описаны чертами, без имён актёров).
set -u
OUT="download/daro-art"
STYLE="dark gritty realistic cinematic digital painting, cyberpunk, European facial features, no anime, moody neon rim light, rain and smoke atmosphere, ultra dark background, no text"
JOBS=(
"robert|864x1152|Portrait of a man in his fifties, weathered tired kind eyes, grey stubble, deep wrinkles, worn civilian coat with a technician badge, standing in a dim archive room lit by server racks, hands of a worker, the look of a man who remembers too much. $STYLE"
"vins|864x1152|Portrait of a suspicious young man, half of his face hidden in shadow, hooded jacket, sharp wary eyes looking sideways over his shoulder, nervous tension, standing in a narrow alley of a lower industrial tier, cyan neon reflections on wet metal. $STYLE"
"maksimus|864x1152|Memorial portrait of a fallen resistance soldier, heroic calm face with a fresh scar, short dark hair, battle-worn armor plate with the mark of the resistance, faint cyan light like a candle vigil, rain on his shoulders, dignified and mournful mood. $STYLE"
"utilizator|864x1152|Portrait of a faceless mercenary wrapped in a heavy dark cloak and a respirator mask, only two cold pale eyes visible in the shadow under the hood, no implants or chrome, black smoke drifting around him, cold thermal-green rim light, terrifying professional calm. $STYLE"
)
for job in "${JOBS[@]}"; do
  IFS='|' read -r name size prompt <<< "$job"
  out="$OUT/$name.png"
  [ -f "$out" ] && { echo "skip $name"; continue; }
  for i in 1 2 3; do
    z-ai image -p "$prompt" -o "$out" -s "$size" && break
    echo "retry $name ($i)"; sleep 3
  done
done
ls -la "$OUT"/robert.png "$OUT"/vins.png "$OUT"/maksimus.png "$OUT"/utilizator.png 2>/dev/null
