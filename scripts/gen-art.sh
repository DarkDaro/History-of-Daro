#!/bin/bash
# Генерация арт-пака «История Даро» по канону (запрос автора 2026-12-13).
# Тёмный реалистичный стиль, не аниме. Выход: download/daro-art/.
# Повторный запуск пропускает уже сгенерированные файлы.
set -uo pipefail
OUT=/home/z/my-project/download/daro-art
mkdir -p "$OUT"

STYLE="dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia of a factory city, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed textures, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos"
PORTRAIT="$STYLE, low-angle character portrait, moody rim light, shallow depth of field"
SCENE="$STYLE, wide cinematic establishing shot"

JOBS=(
"daro-portrait|864x1152|$PORTRAIT, a lean man in a long dark coat holding a katana, his shadow on the wall moving on its own, telekinetic shimmer in the rain, face half in shadow"
"ohotnik-portrait|864x1152|$PORTRAIT, a rugged man with glowing amber implant lines along his neck and temple, worn practical gear, scarred face of a hunted brother, standing off-grid in a dark alley"
"skorpion-portrait|864x1152|$PORTRAIT, a cyberpunk crime lord called Lord Scorpion, heavy dark armored coat with subtle scorpion motifs, cold cruel face, chrome augmentations on jaw and eye, seated in a shadowy industrial throne room"
"nemezida-portrait|864x1152|$PORTRAIT, a synthetic woman assassin, flawless cyborg body with visible carbon-fiber seams, cold distant expression, stolen memories in her eyes, magenta accent lighting"
"megapolis-dark|1344x768|$SCENE, an oppressive industrial megacity under sealed domes at night, endless factory tiers, smokestacks, rusted gantries, weak cyan glow through smog, drone patrol searchlights, no people visible, view from a rain-slick rooftop"
"higama-towers|1344x768|$SCENE, colossal brutalist corporate towers of the Higama energy corporation rising over factory districts, glowing reactor cores in their base, heavy cables spanning between buildings, magenta warning beacons, ash and rain in the air"
"location-kotel|1344x768|$SCENE, the lawless cargo docks district called Kotel, rusted freight containers, cracked concrete, flickering salvage lights, black-market stalls hidden under tarpaulins, steam rising from grates, mercenary figures in the fog"
"hovercar|1344x768|$SCENE, a sleek armored hovercar drifting through night traffic between tower megablocks, wet asphalt reflections, thruster glow, police searchlight beams in background"
"drones|1344x768|$SCENE, a swarm of hostile security drones with cyan optic sensors hunting through a narrow industrial canyon, rain streaking past, searchlights, oppressive scale"
"karatel-machine|1344x768|$SCENE, a house-sized bipedal siege war machine, hulking armored prototype with cannon arms, stepping through a destroyed industrial district, wrecked vehicles around, magenta corporate markings"
"mech-strazh|1344x768|$SCENE, a walking heavy guard platform, four-legged armored walker with plate armor immune to small arms, following a drone swarm through fog, amber optics, rain"
"implants|1024x1024|$STYLE, still life on a steel lab table of illegal cybernetic implants, a neural memory cassette, a third-eye optic module, a spinal bridge frame, chrome and carbon parts in petri dishes, cold surgical light"
"weapons|1024x1024|$STYLE, still life of an armory wall, a worn katana with a faint cyan edge glow, an EMP emitter rifle, a grapple launcher, scratched metal and oiled cloth, single hard light source"
"artefact-iskin|1024x1024|$STYLE, a cracked AI core fragment on black cloth, glowing internal circuits slowly dying, thin cables still attached, mysterious artifact in a dark vault, dust motes in the light beam"
"synthetics|1344x768|$SCENE, synthetic humans of a corporation standing in a white-into-grey assembly hall, identical calm faces, exposed seam lines on skin, cold laboratory lighting, unsettling order"
"cybernet-enforcers|1344x768|$SCENE, corporate enforcer squad of full-body cyborgs in dark heavy armor marching through a flooded underpass, faceless helmets, blue-white optic slits, riot shields, mist and rain"
)

fail=0
for job in "${JOBS[@]}"; do
  IFS='|' read -r name size prompt <<< "$job"
  f="$OUT/$name.png"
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
