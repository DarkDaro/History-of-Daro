#!/bin/bash
# с62: выравнивание стиля досье (тёмный реализм с55).
# Райден — новый портрет (вместо реюза старого Даро); Айя, Джек, Райз —
# перегенерация из старого неона в канонический тёмный реализм.
# Референсы описаны чертами, без имён актёров.
set -u
OUT="download/daro-art"
STYLE="dark gritty realistic cinematic digital painting, cyberpunk, moody neon rim light, rain and smoke atmosphere, ultra dark background, no text"
JOBS=(
"raiden|864x1152|Portrait of a restrained cyborg tactician, ex-super-soldate, stoic face with a clenched jaw and tired hard eyes, faint seam scars and subtle implant ports on his temple and neck, short dark hair, worn tactical armor with a light exoskeleton frame, holding a handmade katana with a slightly asymmetric hand-forged blade resting on his shoulder, standing in the shadows of a resistance base, cold cyan rim light. $STYLE"
"aya|864x1152|Portrait of a young female communications operator, dark hair tied back, wearing a headset with microphone, cautious distant eyes that avoid direct contact, freckles, dark simple jacket, sitting in a dim operations room lit by console screens, faint cyan holographic reflections, loneliness in her posture. $STYLE"
"jack|864x1152|Portrait of a friendly resistance fighter in his thirties, lopsided confident grin, stubble, messy dark hair, scarred brow, worn bomber jacket with patches over light body armor, relaxed soldier stance, warm amber light against cold neon shadows of a lower-tier street. $STYLE"
"raiz|864x1152|Portrait of an elderly corporate executive, silver hair combed back, deep cold calculating eyes, elegant dark high-collar suit with a discreet glowing badge pin, standing in a glass office high above a neon city at night, magenta rim light, the look of a man who owns debts of everyone in the room. $STYLE"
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
ls -la "$OUT"/raiden.png "$OUT"/aya.png "$OUT"/jack.png "$OUT"/raiz.png 2>/dev/null
