#!/bin/bash
# Раунд 3 перегенерации с77: Анна v3 (пепельные волосы, пластина вровень),
# Эклипс v3 (подвес вертикально, без кресла и города), Виброклинки v3 (ПАРА клинков).
set -u
cd /home/z/my-project

STYLE="dark realistic cyberpunk digital painting, muted realism, heavy filtered rain, industrial domed megacity with layered tiers, neon cyan and magenta accents, cinematic moody lighting, volumetric fog, gritty textures, high detail, no text, no watermark, no lettering, no readable words"

refine () {
  local out="$1" size="$2" prompt="$3"
  local tmp="/tmp/fix3_$(basename "${out%.webp}").png"
  z-ai image -p "$prompt" -o "$tmp" -s "$size" >/dev/null 2>&1
  if [ -f "$tmp" ] && [ "$(stat -c%s "$tmp")" -gt 10000 ]; then
    ffmpeg -y -loglevel error -i "$tmp" -c:v libwebp -quality 88 "$out"
    echo "OK: $out ($(stat -c%s "$out") bytes)"
    rm -f "$tmp"
  else
    echo "FAIL: $out"
    return 1
  fi
}

refine "public/img/gallery/anna-portrait.webp" "864x1152" \
  "portrait of a frail exhausted young european woman whose hair is very pale ash-blonde, the colour of cold faded ash, cool grey-platinum blonde without any golden warm tones, thin messy hair strands around her face, pale white skin, dark circles under tired wary eyes, wrapped in a thick knitted blanket, a wide heavy matte dark steel collar encircling her entire neck with a flat rectangular metal identification plate built flush into the front of the collar band itself, faint translucent telepathic thought ripples floating around her head, dim resistance infirmary, single amber desk lamp, cold shadows, quiet vulnerable mood, $STYLE"

refine "public/img/scenes/scene-eclipse.webp" "1344x768" \
  "dark industrial laboratory interior with walls of pipes and heavy machinery, a female cyborg with short dark hair suspended vertically in mid-air inside a large open metal cradle apparatus, her body held upright by metal clamps at the shoulders and wrists, thick black cable umbilicals plugged into ports on the back of her skull, glowing magenta data streams flowing along the cables into her head, her left forearm disassembled with visible servo actuators, cold magenta and violet lighting, low fog on the floor, ominous atmosphere, enclosed interior space, $STYLE"

refine "public/img/gallery/weapon-vibroblades.webp" "1344x768" \
  "still-life product shot of two black cybernetic forearm bracers mounted side by side on a dark steel workbench display stand, each bracer extended forward with a thin straight matte steel vibroblade, two blades in total pointing forward in parallel, blade edges shimmering with vibration motion blur, subtle deep red glow reflected along both blades, macro detail of carbon fiber, scratched gunmetal and small servo motors, no people, no hands, no faces, dark workshop background with cold rim light, $STYLE"

echo "DONE"
