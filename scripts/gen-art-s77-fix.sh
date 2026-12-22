#!/bin/bash
# Перегенерация брака арт-пака с74 — сессия 77.
# Причина: визуальный аудит с77 забраковал 7/13 артов (канон и качество).
# Отличия от с74: внешность задана явно (европейская), одиночный субъект
# против дублей, макро-кадры без «копий персонажей», запрет читаемого текста.
# Запуск: bash scripts/gen-art-s77-fix.sh
set -u
cd /home/z/my-project

STYLE="dark realistic cyberpunk digital painting, muted realism, heavy filtered rain, industrial domed megacity with layered tiers, neon cyan and magenta accents, cinematic moody lighting, volumetric fog, gritty textures, high detail, no text, no watermark, no lettering, no readable words"

refine () { # refine <outfile.webp> <size> <prompt> — всегда перегенерирует
  local out="$1" size="$2" prompt="$3"
  local tmp="/tmp/fix_$(basename "${out%.webp}").png"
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

# 1. Кира Найтс до лабораторий — тёплое воспоминание Роберта. ОДИН субъект,
#    европейская внешность, референс лица — портрет Немезиды (тёмные волосы до плеч).
refine "public/img/scenes/scene-kira.webp" "1344x768" \
  "warm nostalgic memory flashback scene, single young european woman with dark brown shoulder-length hair, a rebel leader in her mid twenties, laughing genuinely with open joy, worn dark jacket over a simple shirt, sitting relaxed on a rooftop terrace of the lower city tiers at golden hour, warm amber sunset light breaking through heavy rain clouds, blurred industrial megacity towers far behind her, soft dreamlike focus at the edges, she is the only person in the frame, no campfire, $STYLE"

# 2. Анна — канон внешности от автора: европейская, бледная кожа, светлые
#    выцветшие волосы почти блонд близко к пепельному. Ошейник с номерной пластиной.
refine "public/img/gallery/anna-portrait.webp" "864x1152" \
  "portrait of a frail quiet young european woman with pale skin and light faded ash-blonde hair, the color washed out almost to grey-platinum, exhausted wary eyes, thin frail build, sitting in a dim resistance base infirmary wrapped in a warm blanket, a heavy dark metal collar with a small blank serial plate locked around her neck, faint ghostly telepathic thought-wave ripples floating around her head like translucent concentric rings, soft amber lamp light against cold shadows, whisper-quiet vulnerable mood, $STYLE"

# 3. «Эклипс» — активация Немезиды: тёмная камера, колыбель, потоки сознания.
#    Не кресло, не стерильный зал с видом на город.
refine "public/img/scenes/scene-eclipse.webp" "1344x768" \
  "dark secret corporate laboratory activation chamber with no windows, a female cyborg with short dark hair suspended upright inside an open biomechanical cradle frame, glowing data ribbons and thick cable umbilicals entering the back of her skull, one arm half-formed with exposed biomechanics, cold magenta and violet laboratory lighting, condensation and faint frost, ominous machine activation ritual, claustrophobic industrial interior, $STYLE"

# 4. Виброклинки Келла — макро без фигуры и лица, никаких мечей с рукоятью.
refine "public/img/gallery/weapon-vibroblades.webp" "1344x768" \
  "extreme macro close-up of two thin straight vibroblade weapons extending forward from forearm-mounted launchers built into black cybernetic arm bracers, blade edges vibrating with subtle motion blur and faint heat shimmer, carbon fiber and worn gunmetal textures, deep red optic glow reflected on the polished blade surfaces, only the forearms in frame, no full body, no face, no sword hilt, no handle, blurred dark workshop background, $STYLE"

# 5. «Искра» — прототип на испытаниях: ангар, леса, скан-кольца, панель самовосстановления.
refine "public/img/gallery/project-iskra.webp" "1344x768" \
  "advanced humanoid female android prototype standing in a dark corporate testing hangar, sleek white and dark chrome armor plates, calm almost human face with short dark hair, one forearm opened with an exposed self-repair module panel and a glowing plasma cutter tool, engineering scaffolding around her, holographic scan rings sweeping her body, thick data cables, cold white laboratory spotlights against deep shadows, $STYLE"

# 6. «Следите за сигналом» — бункер внутри, обычные глаза (никакого свечения),
#    разные лица без дублей.
refine "public/img/scenes/scene-signal.webp" "1344x768" \
  "clandestine resistance radio broadcast inside a hidden underground bunker lit by monitors, four distinct survivors in worn coats with varied faces gathered around a battered radio console, natural human eyes with no glow, a large cyan signal waveform pulsing across the main monitor screen, through a heavy open blast door the silhouette of an old antenna array against a stormy night skyline, hopeful tense mood, cold draft and rain outside, $STYLE"

# 7. Клуб — лента вопросов как глифы, БЕЗ читаемых букв (было «Q&A?» на экране).
refine "public/img/gallery/club-lounge.webp" "1344x768" \
  "cozy underground resistance-style lounge hub at night, large central terminal screen filled with a scrolling feed of glowing cyan question-mark glyphs and abstract code fragments only, absolutely no readable letters or words on the screen, worn leather couches, cargo crates as furniture, string of warm fairy lights mixed with neon cyan signage, two visitors talking quietly on a couch in the corner, rain-streaked window with magenta city glow outside, inviting warm atmosphere, $STYLE"

echo "DONE"
