#!/bin/bash
# Сессия 83 — канон внешности по директиве автора:
# 1) daro-portrait — восстановлен байт-в-байт из archive/art-versions v3
#    (с55, европейский облик «британский актёр») — с78-вариант с азиатской
#    внешностью отменён как канон-пробой;
# 2) lina-portrait — восстановлен из архива v2 (с55, рыжая с веснушками) —
#    с78 «согласование» с chars/daro.webp снято;
# 3) перегенерация: ohotnik-portrait (европ.), hugo (европ., то же лицо
#    «одно тело — две записи»), aya (европ.), raiz (МОЛОДОЙ аристократичный
#    корпоративный АЗИАТ — не седой старик), chars/lina=Сена (европ.).
# Райден остаётся азиатом по канону (не трогается).
set -u
cd /home/z/my-project

restore () {
  local src="$1" out="$2"
  cp "$src" "$out"
  echo "RESTORED: $out ($(stat -c%s "$out") bytes)"
}

refine () {
  local out="$1" size="$2" prompt="$3"
  local tmp="/tmp/s83_$(basename "${out%.webp}").png"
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

STYLE55="dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia of a factory city, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed skin texture, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, low-angle character portrait, moody rim light, shallow depth of field"

# 1-2. Восстановление из архива (арты не удалять — версии остаются в archive/).
restore "archive/art-versions/img/gallery/daro-portrait.v3.webp" "public/img/gallery/daro-portrait.webp"
restore "archive/art-versions/img/gallery/lina-portrait.v2.webp" "public/img/gallery/lina-portrait.webp"

# 3. Резонансный Охотник (объект «РХ») — европ. лицо, янтарные импланты.
refine "public/img/gallery/ohotnik-portrait.webp" "864x1152" \
  "European facial features, a rugged European man in his mid-thirties, narrow pale grey eyes, short dark hair with stubble, scarred hunted face of a fugitive, glowing amber implant lines along his neck and temple, worn practical gear with armored collar, standing off-grid in a dark alley under a dying streetlight, exhausted vigilant posture, $STYLE55"

# 4. Хьюго — то же тело, другая запись: то же лицо, но открытое и расслабленное.
refine "public/img/chars/hugo.webp" "864x1152" \
  "European facial features, portrait of a European man in his mid-thirties with short dark hair and stubble, the same angular hunted face but relaxed here: easy smirk, amber-tinted goggles pushed up on his forehead, layered worn techwear coat, dim black market alley with neon haze behind, $STYLE55"

# 5. Айя — связная «Периметра Зеро», европ. лицо.
refine "public/img/chars/aya.webp" "864x1152" \
  "European facial features, portrait of a young European female communications operator in her mid-twenties, dark chestnut hair tied back, freckles, wearing a headset with microphone, cautious distant eyes that avoid direct contact, dark simple jacket, sitting in a dim operations room lit by console screens, faint cyan holographic reflections on her face, loneliness in her posture, $STYLE55"

# 6. Сандерс Райз — МОЛОДОЙ аристократичный корпоративный азиат (канон автора).
refine "public/img/chars/raiz.webp" "864x1152" \
  "East Asian facial features, portrait of a young aristocratic East Asian corporate executive in his mid-thirties, refined elegant features, sleek black hair combed back perfectly, cold calculating dark eyes, immaculate tailored dark high-collar suit with a discreet glowing badge pin, no visible implants, standing in a sterile glass office high above a neon city at night, magenta rim light, composed faint smile that never reaches his eyes, the look of a man who owns the debts of everyone in the room, $STYLE55"

# 7. Сена — боец и снабжение, подруга Лины, европ. лицо (НЕ рыжая — рыжая Лина).
#    Раунд 1 отвергнут визуальной приёмкой: «late twenties» дал лицо ~50 лет.
#    Ниже — финальный раунд 2 с жёстким возрастом (twenty-five, youthful).
refine "public/img/chars/lina.webp" "864x1152" \
  "European facial features, portrait of a youthful European woman aged twenty-five, pretty young face with soft rounded features, light brown hair in a practical low ponytail, warm hazel eyes, light freckles across her nose, wearing a worn utility jacket over a knit sweater with a supply tablet strapped to her forearm, standing in a resistance supply depot with metal shelves and ration crates behind her, dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, cyberpunk dystopia interior, muted desaturated palette with sparse cyan neon accents, volumetric light, film grain, dramatic chiaroscuro lighting, hyper-detailed skin texture, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, moody rim light, shallow depth of field"

echo "DONE"
