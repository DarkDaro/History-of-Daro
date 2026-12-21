#!/bin/bash
# Генерация артов «История Даро» — пакет с74 (свежий канон с70–с73).
# Запуск: bash scripts/gen-art-s74.sh
# Единый стиль: тёмный реализм, киберпанк, дождь, промышленные купола.
set -u
cd /home/z/my-project

STYLE="dark realistic cyberpunk digital painting, muted realism, heavy filtered rain, industrial domed megacity with layered tiers, neon cyan and magenta accents, cinematic moody lighting, volumetric fog, gritty textures, high detail, no text, no watermark, no lettering"

gen () { # gen <outfile.webp> <size> <prompt>
  local out="$1" size="$2" prompt="$3"
  if [ -f "$out" ] && [ "$(stat -c%s "$out")" -gt 10000 ]; then echo "skip (exists): $out"; return 0; fi
  local tmp="/tmp/art_$(basename "${out%.webp}").png"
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

# — персонажи (канон с70–с72) —
gen "public/img/chars/kell.webp" "864x1152" \
  "portrait of a mysterious male cybernetic assassin in a dark hood, combat armor with visible servo actuators, cybernetic implant cluster on the side of his neck, eyes glowing deep crimson red light as the only strong light source on his face, face half in shadow, no blue light anywhere, standing in a rain-soaked neon alley of an industrial megacity, $STYLE" \
&& gen "public/img/gallery/elaine-portrait.webp" "864x1152" \
  "portrait of an elegant female double agent corporate operative, split composition: one half of her body in cold sterile white corporate interior light, the other half in dark neon undercity rain, ambiguous unreadable expression, high-collar tech coat with erased insignia, $STYLE" \
&& gen "public/img/gallery/anna-portrait.webp" "864x1152" \
  "portrait of a frail quiet young woman in a dim resistance base infirmary, a metal collar with a small serial tag on her neck, pale skin, exhausted eyes, faint ghostly thought-wave echoes floating around her head like translucent ripples, warm blanket, soft amber lamp light against cold shadows, $STYLE" \
&& gen "public/img/gallery/weapon-vibroblades.webp" "1344x768" \
  "close-up of a pair of sleek forearm-embedded vibroblade weapons extending from cybernetic arm bracers, barely visible vibrating blade edges with slight motion blur, dark armor plating, red optic glow reflection, cold workshop light, macro detail of carbon fiber and worn metal, $STYLE" \
&& gen "public/img/gallery/project-iskra.webp" "1344x768" \
  "advanced humanoid combat android prototype standing in a corporate testing hangar, sleek white and dark chrome armor, self-repair module panels open on one arm, glowing plasma cutter tool, almost human calm face, engineering scaffolding and scan rings around it, $STYLE" \
&& gen "public/img/gallery/project-gigant.webp" "1344x768" \
  "colossal dormant war machine in glossy black chrome, giant red scanning eye lights, standing frozen in a dark cryo-preservation depot behind scaffold cages and frost-covered cables, dust in the air, ominous scale against a tiny human maintenance platform, $STYLE" \
&& gen "public/img/scenes/scene-impulse.webp" "1344x768" \
  "hooded cybernetic agent moving at extreme superhuman speed through a narrow rain-soaked lower-tier alley, long motion streaks splitting the falling rain, afterimage trails, red optic glow like a dashed line of light, stunned crowd frozen mid-step in the background, $STYLE" \
&& gen "public/img/scenes/scene-eclipse.webp" "1344x768" \
  "secret corporate laboratory activation chamber, female cyborg suspended in a dark biomechanical cradle, digitized consciousness streams as glowing data ribbons entering her head, biomechanical arm half-formed, floating holographic project panels, cold magenta lab lighting, $STYLE" \
&& gen "public/img/scenes/scene-kira.webp" "1344x768" \
  "warm nostalgic memory flashback scene, young rebel leader woman laughing with comrades around a small fire on a rooftop of the lower tiers, worn resistance jacket, genuine joy, soft amber and warm tones breaking the usual cold rain palette, blurred rainy megacity towers far behind, dreamlike soft focus edges, $STYLE" \
&& gen "public/img/scenes/scene-signal.webp" "1344x768" \
  "clandestine resistance radio broadcast from a hidden bunker terminal, old antenna array patched into the city grid, a cyan signal wave pulsing outward across a dark stormy skyline, handful of survivors gathered around the glow of a battered console, hopeful mood against cold rain, $STYLE" \
&& gen "public/img/scenes/scene-voskhod.webp" "1344x768" \
  "abandoned corporate cryo-storage facility interior, rows of frosted stasis pods, one pod open with empty restraint cradle, a single metal collar with a serial plate lying on the floor, flickering cold lights, drifting frost mist, erased registry panels with blank name slots, $STYLE" \
&& gen "public/img/gallery/club-lounge.webp" "1344x768" \
  "cozy underground resistance-style lounge repurposed as a fan club hub, large central terminal screen with a scrolling question feed rendered as abstract glowing glyphs, worn couches and cargo crates, string of warm lights mixed with neon cyan signage, rain-streaked window, inviting atmosphere, $STYLE" \
&& gen "public/img/gallery/studio-desk.webp" "1344x768" \
  "moody writer studio at night, dark wooden desk with scattered manuscript pages and an old terminal glowing with draft text lines, large wall board covered with pinned photos, red thread and blank index cards, cup of coffee, single warm desk lamp against neon magenta city glow outside the window, $STYLE"

echo "DONE"
