#!/bin/bash
# Сессия 77 — финальный (принятый визуальной приёмкой) промпт виброклинков Келла.
# История раундов: v2-подобный кадр был перезаписан позже неудачными вариантами
# (руки/мечи/ножи); принятый результат — пара пусковых модулей на верстаке,
# один клинок выдвинут. Повторный запуск детерминированно НЕ даёт тот же кадр
# (генерация стохастична) — скрипт хранится как референс промпта, не как пайплайн.
set -u
cd /home/z/my-project

z-ai image -p "still-life product shot of a pair of black cybernetic forearm bracers mounted on a dark steel workbench display stand, each bracer with a thin straight matte steel vibroblade extended forward from its forearm launcher, blade edges vibrating with subtle motion blur and faint heat shimmer, carbon fiber and worn gunmetal textures, deep red optic glow reflected on the polished blade surfaces, macro detail of carbon fiber and small servo motors, no people, no hands, no faces, no sword handles, no hilts, dark workshop background with cold rim light, dark realistic cyberpunk digital painting, muted realism, cinematic moody lighting, gritty textures, high detail, no text, no watermark" \
  -o /tmp/vibro_final.png -s 1344x768 \
&& ffmpeg -y -loglevel error -i /tmp/vibro_final.png -c:v libwebp -quality 88 public/img/gallery/weapon-vibroblades.webp \
&& echo "OK: weapon-vibroblades.webp ($(stat -c%s public/img/gallery/weapon-vibroblades.webp) bytes) — требует визуальной приёмки перед коммитом"
