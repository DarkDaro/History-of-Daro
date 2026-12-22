#!/bin/bash
# Раунд 4 с77: Эклипс v4 (силуэт за матовым стеклом капсулы — обход приора «кресло»),
# Виброклинки v4 (два браслета на подставках, клинки НЕ отсоединены).
set -u
cd /home/z/my-project

STYLE="dark realistic cyberpunk digital painting, muted realism, heavy filtered rain, industrial domed megacity with layered tiers, neon cyan and magenta accents, cinematic moody lighting, volumetric fog, gritty textures, high detail, no text, no watermark, no lettering, no readable words"

refine () {
  local out="$1" size="$2" prompt="$3"
  local tmp="/tmp/fix4_$(basename "${out%.webp}").png"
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

refine "public/img/scenes/scene-eclipse.webp" "1344x768" \
  "dark industrial activation hall, one tall vertical stasis capsule standing in the center glowing with bright magenta light from inside, behind the frosted capsule glass a barely visible dark humanoid female silhouette with cable bundles entering her body, heavy black cable umbilicals descending from the ceiling machinery into the top of the capsule, small monitoring consoles with tiny indicator lights in the shadowed foreground, volumetric fog on the floor, enclosed interior with walls of pipes and machines, ominous cold magenta and violet lighting, $STYLE"

refine "public/img/gallery/weapon-vibroblades.webp" "1344x768" \
  "still-life product shot of two black cybernetic forearm bracers each mounted upright on its own dark steel display stand side by side on a workbench, a thin straight matte steel vibroblade extending forward out of the launcher slot of each bracer, each blade firmly attached to its bracer, blade edges shimmering with vibration motion blur, subtle deep red glow reflected along both blades, macro detail of carbon fiber, scratched gunmetal and small servo motors, forearm bracers only cut off at the elbow, no hands, no fingers, no people, dark workshop background with cold rim light, $STYLE"

echo "DONE"
