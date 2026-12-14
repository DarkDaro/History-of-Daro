#!/bin/bash
# Перегенерация портрета Даркдаруса (с60): потусторонняя сущность.
# Референс описан чертами (космические тёмные сущности без имён) — не блокируется.
set -u
OUT="download/daro-art/darkdarus-v2.png"
PROMPT="dark gritty cinematic digital painting: an amorphous void spirit — a faceless wraith made of deep purple and violet smoke, no face, no hair, no human anatomy, a tall shadow silhouette whose edges dissolve and drift apart like ash and black mist, long tendrils of dark smoke trailing off the body into the darkness, faint magenta-purple glow from within, two dim violet points of light where eyes would be, standing in a cosmic abyss with faint stars, barely corporeal, eldritch and incorporeal, ultra dark background, high contrast, painterly realism, no text"
for i in 1 2 3; do
  z-ai image -p "$PROMPT" -o "$OUT" -s "864x1152" && break
  echo "retry $i"; sleep 3
done
