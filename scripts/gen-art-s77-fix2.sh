#!/bin/bash
# Раунд 2 перегенерации с77: Анна (пепельный блонд, жёсткий ошейник),
# Эклипс (вертикальная колыбель, без скелета), Виброклинки (натюрморт без людей),
# Сигнал (два РАЗНЫХ человека, без свечения глаз).
set -u
cd /home/z/my-project

STYLE="dark realistic cyberpunk digital painting, muted realism, heavy filtered rain, industrial domed megacity with layered tiers, neon cyan and magenta accents, cinematic moody lighting, volumetric fog, gritty textures, high detail, no text, no watermark, no lettering, no readable words"

refine () {
  local out="$1" size="$2" prompt="$3"
  local tmp="/tmp/fix2_$(basename "${out%.webp}").png"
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
  "portrait of a frail exhausted young european woman with pale grey-white skin and dark circles under her eyes, her light ash-blonde hair faded and washed out to a muted cool grey-platinum tone with no golden warm tones, slightly messy thin hair, wrapped in a thick knitted blanket, a wide heavy matte dark steel restraint collar encircling her whole neck with a flat rectangular identification plate riveted to its front, not a necklace, not a pendant, faint translucent telepathic thought ripples floating around her head, dim resistance infirmary room, single amber desk lamp, cold shadows, quiet vulnerable mood, $STYLE"

refine "public/img/scenes/scene-eclipse.webp" "1344x768" \
  "dark windowless corporate activation chamber, a female cyborg with short dark hair strapped upright into a vertical open biomechanical cradle frame, her body held by clamps at shoulders and wrists, thick black cable umbilicals connected to ports on the back of her skull, glowing magenta data streams flowing through the cables into her head, her left arm disassembled with visible servo actuators and mechanical tendons, cold magenta and violet lighting, low fog on the floor, ominous atmosphere, no bones, no skeleton, no chair, no windows, $STYLE"

refine "public/img/gallery/weapon-vibroblades.webp" "1344x768" \
  "still-life product shot of a pair of black cybernetic forearm bracers mounted on a dark steel workbench display stand, each bracer with a thin straight matte steel vibroblade extended forward from its forearm launcher, blade edges shimmering with vibration motion blur, subtle deep red glow reflected along the blades, macro detail of carbon fiber, scratched gunmetal and small servo motors, no people, no hands, no faces, no sword handles, no hilts, no guards, dark workshop background with cold rim light, $STYLE"

refine "public/img/scenes/scene-signal.webp" "1344x768" \
  "inside a hidden resistance bunker lit by monitors, a woman with short dark hair and a scarf operating a battered radio console, an older grey-bearded man standing beside her holding a metal mug, two clearly different faces and different ages, both with natural human eyes without any glow, the main monitor showing a large pulsing cyan waveform, through a heavy open blast door in the background the silhouette of a tall old antenna array against a stormy night sky, cold cyan monitor light on their faces, hopeful tense mood, $STYLE"

echo "DONE"
