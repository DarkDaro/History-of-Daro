#!/bin/bash
# ============================================================
# ИСТОРИЯ ДАРО — генерация артов (с68): замена старых артов
# 31 окт + догенерация недостающих. Стиль — тёмный реализм с55.
# Сырые PNG -> tool-results/gen/, далее postprocess-arts.py
# раскладывает их в public/. Запуск: bash scripts/gen-arts.sh <группа>
# Группы: a1 (замены сцен), a2 (обложки), a3 (новые арты)
# ============================================================
set -u
GEN="/home/z/my-project/tool-results/gen"
mkdir -p "$GEN"

STYLE="dark realistic cyberpunk concept art, muted desaturated palette of steel blue, graphite and charcoal, heavy rain, wet reflective surfaces, volumetric fog, industrial brutalist megacity, cinematic moody lighting, gritty texture detail, photorealistic render, high quality, detailed, no text, no letters, no typography, no logos, no watermark, no signature"

gen() {
  local name="$1"; local size="$2"; local prompt="$3"
  local out="$GEN/$name.png"
  if [ -s "$out" ]; then echo "SKIP $name (exists)"; return 0; fi
  for attempt in 1 2 3; do
    echo "=== $name (попытка $attempt) ==="
    if z-ai image -p "$prompt, $STYLE" -o "$out" -s "$size"; then
      if [ -s "$out" ]; then echo "OK $name: $(du -h "$out" | cut -f1)"; return 0; fi
    fi
    sleep 3
  done
  echo "FAIL $name"; return 1
}

case "${1:-}" in
a1)
  # --- замены старых сцен (1344x768) ---
  gen story 1344x768 "Five adult battle-hardened resistance fighters seen only from behind, standing in a loose line at the edge of a high rooftop at night, looking out over a vast dark industrial megacity under domes; worn tactical armor under long weathered coats, one carries a katana diagonally across the back, one a rifle slung on the shoulder, adult soldiers, grim veterans, no backpacks, heavy rain streaks, distant searchlight beams, sparse magenta and cyan beacon lights on far towers, somber documentary war-report mood, wide cinematic composition"
  gen world 1344x768 "Rain-soaked narrow street in the lower tiers of a brutalist factory-city at night, few pedestrians in dark hooded coats seen from behind, steam rising from street grates, dim shop lights, one distant magenta neon sign on a concrete wall, massive concrete overpass overhead, wet asphalt with muted reflections, oppressive regulated-city atmosphere, no crowd brightness, gloomy and quiet"
  gen implants 1344x768 "Small grimy implant shop storefront at night on a rain-soaked cyberpunk lower-tier street: display window with cybernetic eyes, spinal implants and prosthetic hands laid on dark velvet, cold fluorescent interior light leaking onto wet pavement, small magenta sign glow on the left edge, hooded customer silhouette from behind, grim bargain atmosphere"
  gen armory 1344x768 "Vast dark corporate armory hangar interior: rows of combat drones hanging from ceiling rails, two heavy walker mechs in maintenance cradles, a huge siege mech prototype behind a chain-link fence, amber warning strobes, engineers in dark uniforms small in frame, cold industrial lighting, concrete pillars and cable bundles, scale and quiet menace"
  gen hero-city 1344x768 "Aerial panorama of a vast factory-megacity under huge weather domes at night, tiered industrial towers and smokestacks with filtered smoke, elevated highways with sparse light trails, patrol searchlight beams cutting through rain clouds, muted steel-blue palette, sparse cyan beacons, oppressive industrial scale, city as a machine"
  ;;
a2)
  # --- обложки томов (768x1344, вертикаль) ---
  gen book1 768x1344 "Vertical book cover artwork without any text: lone figure in a long dark coat with a katana standing in the middle of a rain-soaked industrial avenue at night, seen from behind at a low angle, towering brutalist towers dissolving into rain and haze above, cold cyan glow from street beacons and a faint ominous red glow on the horizon, dramatic vertical composition, large dark negative space in the upper third"
  gen book2 768x1344 "Vertical book cover artwork without any text: colossal glass-and-steel corporate towers seen from below through heavy rain at night, a massive angular military cruiser silhouette drifting between the towers, magenta warning beacons reflecting on wet glass facades, tiny human silhouette alone on a skybridge, cold magenta and graphite palette, oppressive vertical scale, large dark negative space at top"
  gen book3 768x1344 "Vertical book cover artwork without any text: ruined city street after a great battle, drifting ash and glowing amber embers against dark collapsed structures, a single flickering magenta neon sign far in the distance, lone armored figure with a katana walking away through debris seen from behind, amber and charcoal palette, funeral and solemn mood, large dark negative space at top"
  ;;
a3)
  # --- догенерация недостающих артов (1344x768) ---
  gen cruiser-avangard 1344x768 "Enormous angular flagship cruiser of a technocratic corporation hovering low over a dark rainy megacity at night, brutalist armored hull with rows of small hangar lights, prison-laboratory superstructure on top, escort fighters in formation around it, city searchlight beams hitting its underside, sparse magenta beacon accents, scale that crushes the skyline"
  gen citadel-gamma 1344x768 "High-tech fortified military base in the heart of an industrial megacity at night: concentric rings of walls with automated turrets, layered energy shield faintly visible as a translucent dome, central black citadel tower with antenna arrays, spotlight sweeps, armored columns in the yard, amber and red warning lights, storm clouds above, cold dread, machine-god architecture"
  gen reactor-5000 1344x768 "Gigantic underground reactor hall of a corporate megacity: towering cylindrical reactor core with pale amber energy veins, maintenance gantries and catwalks with tiny engineers for scale, steam and coolant mist rolling along the floor, thick cable bundles, cold industrial lighting with amber core glow, cathedral of energy"
  gen weapon-predator 1344x768 "Dark still life on a scratched steel workbench in a resistance workshop: futuristic compound bow built around an electromagnetic accelerator rail, matte carbon fiber limbs, a quiver of slim bolts with capsule tips, coiled cables, oily rag, single warm amber workshop lamp in the dark, gritty realistic materials, shallow depth of field"
  gen weapon-glush 1344x768 "Dark still life on a wet metal table in a hideout at night: compact handheld electromagnetic pulse emitter device built from salvaged industrial parts, thick discharge coil, cracked monochrome screen showing a flatline, faint pale cyan charge glow deep inside its core, scattered tools and solder, gritty realism, solitary and dangerous"
  ;;
*)
  echo "Использование: gen-arts.sh a1|a2|a3"; exit 1
  ;;
esac
