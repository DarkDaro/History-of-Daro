# SFX · источники и лицензии

Звуковой пак сайта (сессия 21, 2026-12-05). Все эффекты из
[Mixkit](https://mixkit.co/free-sound-effects/) — лицензия Mixkit:
бесплатно для коммерческих проектов, атрибуция не требуется,
изменение разрешено. Ссылка на каждый эффект — по id в адресе.

Конвертация: одиночные удары до 0.8 с — WAV mono 16-bit 44.1 kHz
(мгновенный отклик UI без задержки декодера); остальное — MP3 mono
128 kbps (петли 60+ с — 112 kbps). Стерео не сохранялось
(контент монофоничен, вес меньше). Пики одиночных (ui/keys/tape)
нормализованы до −1.5 dBFS, атмосферы — как в источнике.
Звуки из фильма Blade Runner не использовались (копирайт) — подобраны
свободные эффекты «в духе»: дроны, низкий гул, синт, промышленность.

Сборка воспроизводима: `python3 scripts/fetch-sfx-pack.py --fetch`
(список PICKS внутри). Файл → id Mixkit · название:

## атмосферы · машины, дроны, гул

| Файл | id | Название на Mixkit |
| --- | --- | --- |
| `amb/bass-glitch.mp3` (1289 КБ) | 686 | Glitchy Sci Fi bass suspense |
| `amb/bass-pulse.mp3` (260 КБ) | 2298 | Mystwrious bass pulse |
| `amb/city.mp3` (899 КБ) | 2465 | Urban ambient sound |
| `amb/door-metal.mp3` (40 КБ) | 200 | Industrial metal sliding door |
| `amb/drone-engine.mp3` (1210 КБ) | 2745 | Low drone engine hum |
| `amb/drone-terror.mp3` (1229 КБ) | 2749 | Drone terror ambience |
| `amb/hum-tech.mp3` (95 КБ) | 2133 | Technological futuristic hum |
| `amb/machine-activate.mp3` (43 КБ) | 3180 | Machine activation short |
| `amb/machine-hum.mp3` (626 КБ) | 2137 | Sci fi machine deep hum |
| `amb/machine-start.mp3` (122 КБ) | 2689 | Futuristic machine starting |
| `amb/machines-metal.mp3` (62 КБ) | 2691 | Sci fi alien space metallic machines |
| `amb/space-intro.mp3` (127 КБ) | 2523 | Futuristic space intro |
| `amb/synth-dark.mp3` (149 КБ) | 646 | Dark synth oscillator |
| `amb/wind-tunnel.mp3` (876 КБ) | 894 | Horror sci-fi wind tunnel |
## клавиатура / машинка

| Файл | id | Название на Mixkit |
| --- | --- | --- |
| `keys/type-hard.wav` (29 КБ) | 1119 | Hard typewriter click |
| `keys/type-soft.wav` (19 КБ) | 1125 | Typewriter soft click |
| `keys/typing-laptop.mp3` (308 КБ) | 2531 | Typing on a laptop keyboard |
| `keys/typing-loop.mp3` (412 КБ) | 1386 | Keyboard typing |
## плёнка · перехваты

| Файл | id | Название на Mixkit |
| --- | --- | --- |
| `tape/tape-reel.mp3` (61 КБ) | 1095 | Reel to reel rewind |
| `tape/tape-rewind.mp3` (31 КБ) | 1092 | Fast tape rewind cinematic transition |
| `tape/tape-stretch.mp3` (43 КБ) | 3097 | Cassette tape stretch |
| `tape/tape-switch.mp3` (32 КБ) | 3096 | Tape switch |
## UI · клики и всплывашки

| Файл | id | Название на Mixkit |
| --- | --- | --- |
| `ui/boot-start.mp3` (38 КБ) | 2574 | Software interface start |
| `ui/click-classic.wav` (25 КБ) | 1117 | Classic click |
| `ui/click-interface.wav` (17 КБ) | 2568 | Cool interface click tone |
| `ui/click-sci-fi.wav` (60 КБ) | 900 | Sci fi click |
| `ui/click-select.mp3` (18 КБ) | 1109 | Select click |
| `ui/confirm-beep.wav` (48 КБ) | 221 | Positive interface beep |
| `ui/confirm-sci-fi.mp3` (17 КБ) | 914 | Sci Fi confirmation |
| `ui/confirm-tone.mp3` (21 КБ) | 2867 | Confirmation tone |
| `ui/error-click.mp3` (18 КБ) | 1110 | Click error |
| `ui/error-reject.mp3` (51 КБ) | 896 | Sci-Fi reject notification |
| `ui/error-tone.mp3` (21 КБ) | 2569 | Negative tone interface tap |
| `ui/hint.mp3` (28 КБ) | 911 | Interface hint notification |
| `ui/nav-back.mp3` (22 КБ) | 2575 | Software interface back |
| `ui/panel-close.mp3` (35 КБ) | 2576 | Software interface remove |
| `ui/panel-expand.wav` (56 КБ) | 913 | Interface sci fi expand or zoom |
| `ui/panel-open.mp3` (19 КБ) | 2578 | Opening software interface |
| `ui/pop-alert.wav` (33 КБ) | 2357 | Bubble pop up alert notification |
| `ui/pop-dry.wav` (26 КБ) | 2356 | Dry pop up notification alert |
| `ui/pop-message.mp3` (18 КБ) | 2354 | Message pop alert |
| `ui/scan.mp3` (160 КБ) | 905 | Scanning sci fi alarm |
| `ui/select-option.mp3` (25 КБ) | 2573 | Interface option select |
| `ui/select-tech.wav` (43 КБ) | 3124 | Modern technology select |

Итого ~8.6 МБ.

## собственные сэмплы · не из Mixkit

Три файла — не из пакета Mixkit, а синтезированы кодом и добавлены
сессией 33 (2026-12-08); лицензия — проекта, автор DarkDaro:

| Файл | Источник |
| --- | --- |
| `ui/hover.wav` (8 КБ) | tools/sfx-gen/fallbacks.cjs — блип 1250→1650 Гц |
| `ui/whoosh.wav` (35 КБ) | tools/sfx-gen/fallbacks.cjs — band-SVF свип 500→2600 Гц |
| `ui/glitch.wav` (14 КБ) | tools/sfx-gen/fallbacks.cjs — 3 burst'а + суб, битcrush |

Регенерация: `node tools/sfx-gen/fallbacks.cjs`.
