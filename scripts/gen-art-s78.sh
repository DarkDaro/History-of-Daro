#!/bin/bash
# Сессия 78 — устранение «клонов персонажей» и канон-пробоя по итогам
# сплошного аудита 74 изображений (листы contact-sheet-s78.py):
# 1) daro-portrait — было лицо мужчины 40+ при карточном молодом Даро;
# 2) lina-portrait — была рыжей при карточной Лине с чёрным каре;
# 3) scene-technodominus — клон Эмпайр-стейт-билдинга (реальный ориентир
#    в вымышленной Хи-Мигате) вместо корпоративного шпиля данных.
# Файлы заменяются под теми же именами (правило «арты не удалять»).
set -u
cd /home/z/my-project

STYLE="dark realistic cyberpunk digital painting, muted realism, heavy filtered rain, industrial domed megacity with layered tiers, neon cyan and magenta accents, cinematic moody lighting, volumetric fog, gritty textures, high detail, no text, no watermark, no lettering, no readable words"

refine () {
  local out="$1" size="$2" prompt="$3"
  local tmp="/tmp/s78_$(basename "${out%.webp}").png"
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

# Даро · тёмный портрет — лицо согласовано с карточным chars/daro.webp
# (молодой, тёмные растрёпанные волосы), катана по подписи карточки.
refine "public/img/gallery/daro-portrait.webp" "864x1152" \
  "portrait of a young man in his early twenties with dark messy hair falling over his forehead, sharp youthful face, quiet intense gaze, lean build, wearing a long black leather trench coat over a dark shirt, holding a katana lowered at his side, standing in a rain-soaked neon alley of the lower city tiers, magenta and cyan signage blurred behind him, moody lone vigilante mood, $STYLE"

# Лина · тёмный портрет — лицо согласовано с карточным chars/lina.webp
# (чёрное каре с выбритым виском), командир сопротивления.
refine "public/img/gallery/lina-portrait.webp" "864x1152" \
  "portrait of a young woman with a jet black chin-length bob haircut with one shaved undercut side, dark eyebrows, tired steady commander's gaze, wearing a black leather jacket with glowing cyan circuit-line accents, headphones resting around her neck, resistance base corridor with server racks and cold monitor light, rain-streaked window behind, $STYLE"

# Шпиль Технодоминуса — вымышленная архитектура вместо реального небоскрёба.
refine "public/img/scenes/scene-technodominus.webp" "1344x768" \
  "the colossal corporate spire of the Technodominus corporation towering over the lower city tiers, a fictional black glass and steel data monolith with stacked asymmetric tiers and antenna arrays, glowing magenta data streams running up its facade like veins, hovering security drones and sweeping searchlights, industrial domes and archive towers of the megacity around it, heavy storm clouds and rain, $STYLE"

echo "DONE"
