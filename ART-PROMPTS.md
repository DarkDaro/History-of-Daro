# ART-PROMPTS — реестр промптов генерации артов

Метадокумент проекта «История Даро». Собирает в одном месте все промпты,
по которым рисовались арты сайта: сценарии в `scripts/gen-*.sh` и архивные
копии в `archive/2026-12-10/scripts/`. Источник истины — сами скрипты;
реестр обновляется скриптом `scripts/collect-art-prompts.py` при каждом новом паке.

Промпты пишутся по-английски, внешность персонажей — чертами, без имён
актёров (иначе блокировка генератора). Инструмент генерации — CLI из
ген-скриптов (см. `archive/2026-12-14/README.md`, решение автора
«песочница — всё в репо» от 2026-12-14).

## Правила приёмки (навсегда, по директиве автора)

1. Каждый арт просматривается глазами до коммита (контактные листы, правило с77).
2. Внешность задаётся явно («european»), референс лица — существующие портреты.
3. Один субъект на кадр — против «размножения» персонажей.
4. Негативные формулировки («no chair») модель игнорирует — работают
   позитивные описания композиции.
5. Надёжные композиции: одиночный предмет, натюрморт на подставке,
   силуэт за матовым стеклом.
6. Замена файла под тем же именем = bump VERSION в `public/sw.js`.
7. Старые версии не удаляются: git-история + `archive/art-versions/`.

## Канон-маркеры портретов

- **Келл** — капюшон, сервоприводы, красная оптика (синяя оптика — брак).
- **Анна** — европейская внешность, бледная кожа, светлые волосы почти блонд,
  выцветшие близко к пепельному, металлический ошейник с пластиной 7531,
  измотанный вид (не гламурный).
- **Элайн** — сплит-композиция «корпорация/подполье», двойная агентура.
- **Даро** — ранний возраст (~30), европейское лицо «хмурого британского
  актёра»: угловатое, впалые щёки, светлые глубоко посаженные глаза,
  тёмные растрёпанные волосы, катана. Канон — v3 (с55, восстановлен в с83);
  азиатский вариант с78 отменён как канон-пробой.
- **Лина** — рыжие (медные) волосы до плеч, веснушки, европейское лицо,
  хакерская куртка. Канон — v2 (с55, восстановлен в с83); «чёрное каре»
  с78 отменено. У Сены (подруги Лины) волосы светло-каштановые — не рыжие.
- **Азиатская внешность — только у двоих** (директива автора, с83):
  Райден (киборг «Генезиса») и Сандерс Райз — молодой аристократичный
  корпоративный азиат ~35 лет (НЕ седой старик). Остальной состав —
  европейская внешность.
- **Охотник / Хьюго** — одно тело — две записи: европ. лицо ~35 (узкие бледные
  глаза, тёмные волосы, щетина); Охотник — измотанный, янтарные импланты;
  Хьюго — открытая улыбка, очки на лбу.
- **Хи-Мигата** — японско-именной город: азиатский колорит фоновых сцен канонен.

## Сводная таблица: изображение на проде → финальный промпт

| изображение | финальный скрипт | раунды |
| --- | --- | --- |
| `public/covers/book1.png` | `scripts/gen-arts.sh` | archive/2026-12-10/gen_images.sh → gen-arts.sh |
| `public/covers/book2.png` | `scripts/gen-arts.sh` | archive/2026-12-10/gen_images.sh → gen-arts.sh |
| `public/covers/book3.png` | `scripts/gen-arts.sh` | archive/2026-12-10/gen_images.sh → gen-arts.sh |
| `public/covers/hero-city.png` | `scripts/gen-arts.sh` | archive/2026-12-10/gen_images.sh → gen-arts.sh |
| `public/covers/support-beacon.png` | `archive/2026-12-10/scripts/gen_support_images.sh` | archive/2026-12-10/gen_support_images.sh |
| `public/covers/support-terminal.png` | `archive/2026-12-10/scripts/gen_support_images.sh` | archive/2026-12-10/gen_support_images.sh |
| `public/img/chars/aya.webp` | `scripts/gen-art-s83.sh` | archive/2026-12-10/gen_assets.sh → gen-portraits-v4.sh → gen-art-s83.sh |
| `public/img/chars/darkdarus.webp` | `scripts/gen-darkdarus.sh` | archive/2026-12-10/gen_assets.sh → gen-darkdarus.sh |
| `public/img/chars/daro.webp` | `archive/2026-12-10/scripts/gen_assets.sh` | archive/2026-12-10/gen_assets.sh |
| `public/img/chars/hugo.webp` | `scripts/gen-art-s83.sh` | archive/2026-12-10/gen_assets.sh → gen-art-s83.sh |
| `public/img/chars/jack.webp` | `scripts/gen-portraits-v4.sh` | gen-portraits-v4.sh |
| `public/img/chars/kell.webp` | `scripts/gen-art-s74.sh` | gen-art-s74.sh |
| `public/img/chars/lina.webp` | `scripts/gen-art-s83.sh` | archive/2026-12-10/gen_assets.sh → gen-art-s83.sh |
| `public/img/chars/maksimus.webp` | `scripts/gen-portraits-v3.sh` | gen-portraits-v3.sh |
| `public/img/chars/nemezida.webp` | `archive/2026-12-10/scripts/gen_assets.sh` | archive/2026-12-10/gen_assets.sh |
| `public/img/chars/ohotnik.webp` | `archive/2026-12-10/scripts/gen_assets.sh` | archive/2026-12-10/gen_assets.sh |
| `public/img/chars/raiden.webp` | `scripts/gen-portraits-v4.sh` | gen-portraits-v4.sh |
| `public/img/chars/raiz.webp` | `scripts/gen-art-s83.sh` | archive/2026-12-10/gen_assets.sh → gen-portraits-v4.sh → gen-art-s83.sh |
| `public/img/chars/robert.webp` | `scripts/gen-portraits-v3.sh` | gen-portraits-v3.sh |
| `public/img/chars/skorpion.webp` | `archive/2026-12-10/scripts/gen_assets.sh` | archive/2026-12-10/gen_assets.sh |
| `public/img/chars/utilizator.webp` | `scripts/gen-portraits-v3.sh` | gen-portraits-v3.sh |
| `public/img/chars/vins.webp` | `scripts/gen-portraits-v3.sh` | gen-portraits-v3.sh |
| `public/img/gallery/anna-portrait.webp` | `scripts/gen-art-s77-fix3.sh` | gen-art-s74.sh → gen-art-s77-fix.sh → gen-art-s77-fix2.sh → gen-art-s77-fix3.sh |
| `public/img/gallery/artefact-iskin.webp` | `scripts/gen-art.sh` | gen-art.sh |
| `public/img/gallery/citadel-gamma.webp` | `scripts/gen-arts.sh` | gen-arts.sh |
| `public/img/gallery/club-lounge.webp` | `scripts/gen-art-s77-fix.sh` | gen-art-s74.sh → gen-art-s77-fix.sh |
| `public/img/gallery/cruiser-avangard.webp` | `scripts/gen-arts.sh` | gen-arts.sh |
| `public/img/gallery/cybernet-enforcers.webp` | `scripts/gen-art.sh` | gen-art.sh |
| `public/img/gallery/daro-portrait.webp` | `scripts/gen-art-s83.sh` (восстановление v3 (с55) из archive/art-versions, байт-в-байт) | gen-art.sh → gen-portraits-v2.sh → gen-art-s78.sh → gen-art-s83.sh → **восстановление** |
| `public/img/gallery/drones.webp` | `scripts/gen-art.sh` | gen-art.sh |
| `public/img/gallery/elaine-portrait.webp` | `scripts/gen-art-s74.sh` | gen-art-s74.sh |
| `public/img/gallery/higama-towers.webp` | `scripts/gen-art.sh` | gen-art.sh |
| `public/img/gallery/hovercar.webp` | `scripts/gen-art.sh` | gen-art.sh |
| `public/img/gallery/implants.webp` | `scripts/gen-art.sh` | gen-art.sh |
| `public/img/gallery/karatel-machine.webp` | `scripts/gen-art.sh` | gen-art.sh |
| `public/img/gallery/lina-portrait.webp` | `scripts/gen-art-s83.sh` (восстановление v2 (с55) из archive/art-versions, байт-в-байт) | gen-portraits-v2.sh → gen-art-s78.sh → gen-art-s83.sh → **восстановление** |
| `public/img/gallery/location-kotel.webp` | `scripts/gen-art.sh` | gen-art.sh |
| `public/img/gallery/mech-strazh.webp` | `scripts/gen-art.sh` | gen-art.sh |
| `public/img/gallery/megapolis-dark.webp` | `scripts/gen-art.sh` | gen-art.sh |
| `public/img/gallery/nemezida-portrait.webp` | `scripts/gen-portraits-v2.sh` | gen-art.sh → gen-portraits-v2.sh |
| `public/img/gallery/ohotnik-portrait.webp` | `scripts/gen-art-s83.sh` | gen-art.sh → gen-art-s83.sh |
| `public/img/gallery/project-gigant.webp` | `scripts/gen-art-s74.sh` | gen-art-s74.sh |
| `public/img/gallery/project-iskra.webp` | `scripts/gen-art-s77-fix.sh` | gen-art-s74.sh → gen-art-s77-fix.sh |
| `public/img/gallery/reactor-5000.webp` | `scripts/gen-arts.sh` | gen-arts.sh |
| `public/img/gallery/skorpion-portrait.webp` | `scripts/gen-art.sh` | gen-art.sh |
| `public/img/gallery/studio-desk.webp` | `scripts/gen-art-s74.sh` | gen-art-s74.sh |
| `public/img/gallery/synthetics.webp` | `scripts/gen-art.sh` | gen-art.sh |
| `public/img/gallery/weapon-glush.webp` | `scripts/gen-arts.sh` | gen-arts.sh |
| `public/img/gallery/weapon-predator.webp` | `scripts/gen-arts.sh` | gen-arts.sh |
| `public/img/gallery/weapon-vibroblades.webp` | `scripts/gen-art-s77-fix4.sh` | gen-art-s74.sh → gen-art-s77-fix.sh → gen-art-s77-fix2.sh → gen-art-s77-fix3.sh → gen-art-s77-fix4.sh |
| `public/img/gallery/weapons.webp` | `scripts/gen-art.sh` | gen-art.sh |
| `public/img/scenes/armory.webp` | `scripts/gen-arts.sh` | archive/2026-12-10/gen_assets.sh → gen-arts.sh |
| `public/img/scenes/implants.webp` | `scripts/gen-arts.sh` | archive/2026-12-10/gen_assets.sh → gen-arts.sh |
| `public/img/scenes/pobeg.webp` | `archive/2026-12-10/scripts/gen_assets.sh` | archive/2026-12-10/gen_assets.sh |
| `public/img/scenes/scene-cleaners.webp` | `archive/2026-12-10/scripts/gen-scenes-batch4.sh` | archive/2026-12-10/gen-scenes-batch4.sh |
| `public/img/scenes/scene-conveyor.webp` | `archive/2026-12-10/scripts/gen-scenes-batch4.sh` | archive/2026-12-10/gen-scenes-batch4.sh |
| `public/img/scenes/scene-dominator.webp` | `archive/2026-12-10/scripts/gen-scenes-batch4.sh` | archive/2026-12-10/gen-scenes-batch4.sh |
| `public/img/scenes/scene-eclipse.webp` | `scripts/gen-art-s77-fix4.sh` | gen-art-s74.sh → gen-art-s77-fix.sh → gen-art-s77-fix2.sh → gen-art-s77-fix3.sh → gen-art-s77-fix4.sh |
| `public/img/scenes/scene-hunter.webp` | `archive/2026-12-10/scripts/gen-scenes-batch4.sh` | archive/2026-12-10/gen-scenes-batch4.sh |
| `public/img/scenes/scene-impulse.webp` | `scripts/gen-art-s74.sh` | gen-art-s74.sh |
| `public/img/scenes/scene-kira.webp` | `scripts/gen-art-s77-fix.sh` | gen-art-s74.sh → gen-art-s77-fix.sh |
| `public/img/scenes/scene-kotel.webp` | `archive/2026-12-10/scripts/gen-scenes-batch4.sh` | archive/2026-12-10/gen-scenes-batch4.sh |
| `public/img/scenes/scene-lab.webp` | `archive/2026-12-10/scripts/gen-scenes-batch4.sh` | archive/2026-12-10/gen-scenes-batch4.sh |
| `public/img/scenes/scene-perimeter.webp` | `archive/2026-12-10/scripts/gen-scenes-batch4.sh` | archive/2026-12-10/gen-scenes-batch4.sh |
| `public/img/scenes/scene-signal.webp` | `scripts/gen-art-s77-fix2.sh` | gen-art-s74.sh → gen-art-s77-fix.sh → gen-art-s77-fix2.sh |
| `public/img/scenes/scene-skybridge.webp` | `archive/2026-12-10/scripts/gen-scenes-batch4.sh` | archive/2026-12-10/gen-scenes-batch4.sh |
| `public/img/scenes/scene-technodominus.webp` | `scripts/gen-art-s78.sh` | archive/2026-12-10/gen-scenes-batch4.sh → gen-art-s78.sh |
| `public/img/scenes/scene-voskhod.webp` | `scripts/gen-art-s74.sh` | gen-art-s74.sh |
| `public/img/scenes/story.webp` | `scripts/gen-arts.sh` | archive/2026-12-10/gen_assets.sh → gen-arts.sh |
| `public/img/scenes/world.webp` | `scripts/gen-arts.sh` | archive/2026-12-10/gen_assets.sh → gen-arts.sh |

## Изображения без сохранённых промптов (аудит с81)

Промпты этих изображений не сохранились: они созданы до введения
ген-скриптов либо разово, вне репозитория. Происхождение — по коммуту
добавления в git-истории. Замена любого из них — только с новым
ген-скриптом, чтобы промпт остался в реестре.

| изображение | происхождение |
| --- | --- |
| `public/img/chars/archive/darkdarus-female.webp` | 6ad674c, 02.11: прежний портрет Даркдаруса (женский силуэт), перемещён в архив при замене на мужской |
| `public/img/chars/berginator.webp` | 2ef6473, 02.11: портрет Бергинатора — холодный стратег в адаптивной броне; промпт не сохранялся |
| `public/img/chars/konrad.webp` | 870d557, с69 (19.12): портрет Конрада — седой оружейник в мастерской; промпт не сохранён, канон внешности в vault-карточке и сообщении коммита |
| `public/img/scenes/scene-alley.webp` | e3c1e9b, 04.11: пять атмосферных сцен (переулок); промпт не сохранялся |
| `public/img/scenes/scene-council.webp` | 6368445, 04.11: три сцены (совет семи); промпт не сохранялся |
| `public/img/scenes/scene-domes.webp` | e3c1e9b, 04.11: пять атмосферных сцен (купол); промпт не сохранялся |
| `public/img/scenes/scene-dossier.webp` | 6368445, 04.11: три сцены (архив досье); промпт не сохранялся |
| `public/img/scenes/scene-grid.webp` | 6368445, 04.11: три сцены (тактический стол); промпт не сохранялся |
| `public/img/scenes/scene-terminal.webp` | e3c1e9b, 04.11: пять атмосферных сцен (перехват/терминал); промпт не сохранялся |
| `public/img/scenes/scene-tunnel.webp` | e3c1e9b, 04.11: пять атмосферных сцен (туннель); промпт не сохранялся |
| `public/img/scenes/scene-wasteland.webp` | e3c1e9b, 04.11: пять атмосферных сцен (пустошь); промпт не сохранялся |

Изображения, добавленные до введения ген-скриптов или унаследованные,
описаны в секциях ниже по своим скриптам.

## 1. `archive/2026-12-10/scripts/gen_assets.sh`

*(ранние ассеты (архив 2026-12-10) — 2026-12-10)*

**$STYLE:** `dark neo-noir cyberpunk digital painting, dystopia 2147, teal and magenta neon palette, rain and haze, cinematic lighting, gritty detail, no text, no letters, no watermark, no logo`

**daro** — `864x1152`:

```text
Dossier portrait of a young man with a split personality, antihero: human half with tired sad eyes, dark alt-ego shadow silhouette overlapping his face like smoke, short dark hair, black high-collar techwear jacket, faint cyan circuit lines on neck, magenta neon rim light from left, cyan from right, blurred rainy megacity bokeh background, dark neo-noir cyberpunk digital painting, dystopia 2147, teal and magenta neon palette, rain and haze, cinematic lighting, gritty detail, no text, no letters, no watermark, no logo
```

**ohotnik** — `864x1152`:

```text
Dossier portrait of a lost cybernetic assassin, hooded man, scarred face, one glowing red cybernetic eye, exposed cybernetic spinal connector at base of neck, worn dark armored suit, red alarm light and sparks behind him, dystopian laboratory corridor, dark neo-noir cyberpunk digital painting, dystopia 2147, teal and magenta neon palette, rain and haze, cinematic lighting, gritty detail, no text, no letters, no watermark, no logo
```

**lina** — `864x1152`:

```text
Dossier portrait of a young woman, hacker and resistance leader, sharp confident gaze, short asymmetric dark hair, headphones around neck, dark jacket with glowing magenta circuit details, holographic code reflections on face, dark server racks behind, dark neo-noir cyberpunk digital painting, dystopia 2147, teal and magenta neon palette, rain and haze, cinematic lighting, gritty detail, no text, no letters, no watermark, no logo
```

**aya** — `864x1152`:

```text
Dossier portrait of a young woman, communications operator, gentle cautious face, headset with microphone, cyan holographic radio map reflected on her skin, dark control room with glowing panels, dark neo-noir cyberpunk digital painting, dystopia 2147, teal and magenta neon palette, rain and haze, cinematic lighting, gritty detail, no text, no letters, no watermark, no logo
```

**nemezida** — `864x1152`:

```text
Dossier portrait of a cyborg woman warrior, stoic beautiful face with cold stare, sleek cybernetic arm with magenta glow lines, black tactical suit, fragmented memory glitch effect across image, dark industrial background, dark neo-noir cyberpunk digital painting, dystopia 2147, teal and magenta neon palette, rain and haze, cinematic lighting, gritty detail, no text, no letters, no watermark, no logo
```

**skorpion** — `864x1152`:

```text
Dossier portrait of a warlord in heavy armored exosuit, scarred face half hidden by respirator mask, amber glowing visor slits, massive silhouette, drone swarm in dark sky behind, dark neo-noir cyberpunk digital painting, dystopia 2147, teal and magenta neon palette, rain and haze, cinematic lighting, gritty detail, no text, no letters, no watermark, no logo
```

**raiz** — `864x1152`:

```text
Dossier portrait of a calm middle-aged corporate director, silver-streaked hair, precise grey suit, subtle glowing cyan pin on lapel, cold calculating eyes, dark skyscraper office with holographic charts, dark neo-noir cyberpunk digital painting, dystopia 2147, teal and magenta neon palette, rain and haze, cinematic lighting, gritty detail, no text, no letters, no watermark, no logo
```

**hugo** — `864x1152`:

```text
Dossier portrait of an underground information broker, man with easy smirk, amber-tinted goggles pushed up on forehead, layered worn techwear coat, dim black market alley with neon haze behind, dark neo-noir cyberpunk digital painting, dystopia 2147, teal and magenta neon palette, rain and haze, cinematic lighting, gritty detail, no text, no letters, no watermark, no logo
```

**darkdarus** — `864x1152`:

```text
Abstract portrait of an ancient dark entity, humanoid silhouette of black smoke and violet-magenta lightning, no face, dissolving into tendrils, cosmic dread inside neon darkness, dark neo-noir cyberpunk digital painting, dystopia 2147, teal and magenta neon palette, rain and haze, cinematic lighting, gritty detail, no text, no letters, no watermark, no logo
```

**pobeg** — `1344x768`:

```text
Wide cinematic shot, dark laboratory corridor flooded with blood-red alarm light, sparks falling from torn ceiling panels, wrecked robotic guards on floor, hooded figure with glowing energy rifle walking away from camera into shadows, dark neo-noir cyberpunk digital painting, dystopia 2147, teal and magenta neon palette, rain and haze, cinematic lighting, gritty detail, no text, no letters, no watermark, no logo
```

**world** — `1344x768`:

```text
Street level of a dystopian megacity under a giant glowing dome, filtered rain, crowds in dark coats under neon signs, colossal corporate tower looming, wet asphalt reflections, dark neo-noir cyberpunk digital painting, dystopia 2147, teal and magenta neon palette, rain and haze, cinematic lighting, gritty detail, no text, no letters, no watermark, no logo
```

**implants** — `1344x768`:

```text
Extreme macro close-up of a cybernetic spine implant with glowing neural ports along a human neck, cyan interface light, dark clinical room with magenta accents, dark neo-noir cyberpunk digital painting, dystopia 2147, teal and magenta neon palette, rain and haze, cinematic lighting, gritty detail, no text, no letters, no watermark, no logo
```

**armory** — `1344x768`:

```text
Dark weapons locker wall: curved katana, energy carbine and pulse rifles on magnetic racks, amber and cyan indicator lights, welding sparks in background, dark neo-noir cyberpunk digital painting, dystopia 2147, teal and magenta neon palette, rain and haze, cinematic lighting, gritty detail, no text, no letters, no watermark, no logo
```

**story** — `1344x768`:

```text
Five silhouetted figures on a rooftop seen from behind, overlooking vast neon megacity at night in the rain, cyan and magenta city glow, dark but hopeful mood, dark neo-noir cyberpunk digital painting, dystopia 2147, teal and magenta neon palette, rain and haze, cinematic lighting, gritty detail, no text, no letters, no watermark, no logo
```

## 2. `archive/2026-12-10/scripts/gen-scenes-batch4.sh`

*(батч сцен, архив 2026-12-10 — 2026-12-10)*

**/tmp/scenes2/kotel.png** — `1344x768`:

```text
Underground black market bazaar in a cyberpunk megacity, cramped stalls selling glowing cybernetic implants and prosthetic arms under torn tarpaulin, hooded figures trading, hanging cables and steam, cyan and magenta neon signs reflecting in puddles, grimy dock district, dark cinematic wide shot, highly detailed digital painting, no text, no letters
```

**/tmp/scenes2/cleaners.png** — `1344x768`:

```text
Gang of menacing silhouettes in gas masks and heavy coats walking through a steam-filled cyberpunk alley at night, carrying glowing red cutting tools, wet pavement with magenta neon reflections, industrial pipes overhead, threatening mood, cinematic composition, highly detailed digital painting, no text, no letters
```

**/tmp/scenes2/hunter.png** — `1344x768`:

```text
Lone cybernetic hunter standing on a rooftop edge in heavy rain, telekinetic distortion rippling the air around his outstretched hand, falling raindrops bending away from him, glowing cyan cracks in dark armor, megacity with magenta neon far below, ominous cinematic mood, highly detailed digital painting, no text, no letters
```

**/tmp/scenes2/perimeter.png** — `1344x768`:

```text
Hidden resistance base inside an abandoned underground metro station, makeshift server racks with cyan blinking lights, holographic city map floating over a central table, people in worn coats working, warm amber lamps against cold cyan glow, rainwater dripping from ceiling, dark cinematic atmosphere, highly detailed digital painting, no text, no letters
```

**/tmp/scenes2/technodominus.png** — `1344x768`:

```text
Colossal corporate arcology tower piercing smog in a cyberpunk megacity at night, sterile white and cyan lights, holographic rings rotating around the spire, searchlights scanning low clouds, flying vehicles in formation, cold authoritarian atmosphere, cinematic wide angle from street level, highly detailed digital painting, no text, no letters
```

**/tmp/scenes2/dominator.png** — `1344x768`:

```text
View from a rain-soaked cyberpunk city street looking straight up into the night sky, colossal orbital weapons platform glowing ominous amber above the cloud layer, framed by dark skyscrapers, magenta and cyan neon signs at the edges, tiny silhouettes of people stopping to look up, ominous cinematic mood, highly detailed digital painting, no text, no letters
```

**/tmp/scenes2/lab.png** — `1344x768`:

```text
Sterile corporate cybernetics laboratory, rows of glass pod tanks filled with glowing cyan liquid and human silhouettes inside, surgical robotic arms, cold white-cyan light, magenta warning indicators, fog creeping on the floor, dystopian clean atmosphere, cinematic wide shot, highly detailed digital painting, no text, no letters
```

**/tmp/scenes2/conveyor.png** — `1344x768`:

```text
Dark industrial processing plant interior, endless conveyor line with mechanical arms sorting glowing cybernetic parts and cables, cyan arc lights and orange sparks, hanging chains, heavy shadows, dystopian factory atmosphere, cinematic wide shot, highly detailed digital painting, no text, no letters
```

**/tmp/scenes2/skybridge.png** — `1344x768`:

```text
Elevated highway bridge between tiers of a cyberpunk megacity at night, stream of flying vehicles with light trails, heavy rain, pedestrians with umbrellas on a lower walkway, cyan and magenta neon reflections on wet asphalt, layered city depth fading into fog, cinematic wide shot, highly detailed digital painting, no text, no letters
```

## 3. `archive/2026-12-10/scripts/gen_images.sh`

*(обложки томов I–III + hero-city (public/covers) — 2026-12-10)*

**./book1.png** — `768x1344`:

```text
Cyberpunk book cover art, neon noir, lone woman in long coat standing in rain-soaked megacity street, towering skyscrapers, magenta and cyan neon holograms and signs, Blade Runner 2049 atmosphere, cinematic lighting, highly detailed digital painting, no text, no letters
```

**./book2.png** — `768x1344`:

```text
Cyberpunk book cover art, dystopian megacity towers rising above glowing cloud layer, glass and chrome skyscrapers, cyan and teal neon glow, flying vehicles, Ghost in the Shell atmosphere, cinematic, highly detailed digital painting, no text, no letters
```

**./book3.png** — `768x1344`:

```text
Cyberpunk book cover art, ruined neon city district at night, embers and ash floating in air, flickering magenta neon signs, silhouette of woman with cybernetic arm holding a katana, dark dystopian mood, cinematic, highly detailed digital painting, no text, no letters
```

**./hero-city.png** — `1440x720`:

```text
Vast cyberpunk megacity at night in the rain, seen from above, endless neon signs in cyan and magenta, flying cars with light trails, dense dark atmosphere, cinematic wide shot, very dark tones suitable as website background, highly detailed, no text, no letters
```

## 4. `archive/2026-12-10/scripts/gen_support_images.sh`

*(картинки страницы /support (public/covers) — 2026-12-10)*

**./support-beacon.png** — `1344x768`:

```text
Lone radio transmitter tower with glowing cyan antenna light on a rooftop of a cyberpunk megacity at night, heavy rain, magenta and cyan neon holograms below, dark brooding atmosphere, cinematic wide shot, Blade Runner 2049 style, very dark tones suitable as website background, highly detailed digital painting, no text, no letters
```

**./support-terminal.png** — `864x1152`:

```text
Cyberpunk street kiosk terminal glowing with holographic cyan interface, anonymous figure in long coat inserting a glowing cyan coin into the slot, magenta neon reflections on wet pavement, night rain, dark cinematic mood, highly detailed digital painting, no text, no letters
```

**строка 9**:

```text
-s 1344x768 # 2) Вертикальный кадр: уличный голо-терминал, рука вставляет светящуюся монету z-ai image -p
```

## 5. `scripts/gen-art.sh`

*(с68-подготовка (13.12): пак тёмного реализма, сырьё download/daro-art — 2026-12-13)*

**$STYLE:** `dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia of a factory city, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed textures, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos`

**$PORTRAIT:** `$STYLE, low-angle character portrait, moody rim light, shallow depth of field`

**daro-portrait** — `864x1152`:

```text
dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia of a factory city, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed textures, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, low-angle character portrait, moody rim light, shallow depth of field, a lean man in a long dark coat holding a katana, his shadow on the wall moving on its own, telekinetic shimmer in the rain, face half in shadow
```

**ohotnik-portrait** — `864x1152`:

```text
dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia of a factory city, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed textures, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, low-angle character portrait, moody rim light, shallow depth of field, a rugged man with glowing amber implant lines along his neck and temple, worn practical gear, scarred face of a hunted brother, standing off-grid in a dark alley
```

**skorpion-portrait** — `864x1152`:

```text
dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia of a factory city, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed textures, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, low-angle character portrait, moody rim light, shallow depth of field, a cyberpunk crime lord called Lord Scorpion, heavy dark armored coat with subtle scorpion motifs, cold cruel face, chrome augmentations on jaw and eye, seated in a shadowy industrial throne room
```

**nemezida-portrait** — `864x1152`:

```text
dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia of a factory city, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed textures, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, low-angle character portrait, moody rim light, shallow depth of field, a synthetic woman assassin, flawless cyborg body with visible carbon-fiber seams, cold distant expression, stolen memories in her eyes, magenta accent lighting
```

**megapolis-dark** — `1344x768`:

```text
dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia of a factory city, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed textures, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, wide cinematic establishing shot, an oppressive industrial megacity under sealed domes at night, endless factory tiers, smokestacks, rusted gantries, weak cyan glow through smog, drone patrol searchlights, no people visible, view from a rain-slick rooftop
```

**higama-towers** — `1344x768`:

```text
dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia of a factory city, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed textures, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, wide cinematic establishing shot, colossal brutalist corporate towers of the Higama energy corporation rising over factory districts, glowing reactor cores in their base, heavy cables spanning between buildings, magenta warning beacons, ash and rain in the air
```

**location-kotel** — `1344x768`:

```text
dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia of a factory city, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed textures, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, wide cinematic establishing shot, the lawless cargo docks district called Kotel, rusted freight containers, cracked concrete, flickering salvage lights, black-market stalls hidden under tarpaulins, steam rising from grates, mercenary figures in the fog
```

**hovercar** — `1344x768`:

```text
dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia of a factory city, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed textures, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, wide cinematic establishing shot, a sleek armored hovercar drifting through night traffic between tower megablocks, wet asphalt reflections, thruster glow, police searchlight beams in background
```

**drones** — `1344x768`:

```text
dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia of a factory city, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed textures, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, wide cinematic establishing shot, a swarm of hostile security drones with cyan optic sensors hunting through a narrow industrial canyon, rain streaking past, searchlights, oppressive scale
```

**karatel-machine** — `1344x768`:

```text
dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia of a factory city, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed textures, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, wide cinematic establishing shot, a house-sized bipedal siege war machine, hulking armored prototype with cannon arms, stepping through a destroyed industrial district, wrecked vehicles around, magenta corporate markings
```

**mech-strazh** — `1344x768`:

```text
dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia of a factory city, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed textures, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, wide cinematic establishing shot, a walking heavy guard platform, four-legged armored walker with plate armor immune to small arms, following a drone swarm through fog, amber optics, rain
```

**implants** — `1024x1024`:

```text
dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia of a factory city, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed textures, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, still life on a steel lab table of illegal cybernetic implants, a neural memory cassette, a third-eye optic module, a spinal bridge frame, chrome and carbon parts in petri dishes, cold surgical light
```

**weapons** — `1024x1024`:

```text
dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia of a factory city, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed textures, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, still life of an armory wall, a worn katana with a faint cyan edge glow, an EMP emitter rifle, a grapple launcher, scratched metal and oiled cloth, single hard light source
```

**artefact-iskin** — `1024x1024`:

```text
dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia of a factory city, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed textures, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, a cracked AI core fragment on black cloth, glowing internal circuits slowly dying, thin cables still attached, mysterious artifact in a dark vault, dust motes in the light beam
```

**synthetics** — `1344x768`:

```text
dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia of a factory city, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed textures, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, wide cinematic establishing shot, synthetic humans of a corporation standing in a white-into-grey assembly hall, identical calm faces, exposed seam lines on skin, cold laboratory lighting, unsettling order
```

**cybernet-enforcers** — `1344x768`:

```text
dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia of a factory city, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed textures, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, wide cinematic establishing shot, corporate enforcer squad of full-body cyborgs in dark heavy armor marching through a flooded underpass, faceless helmets, blue-white optic slits, riot shields, mist and rain
```

**строка 10**:

```text
dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia of a factory city, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed textures, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, low-angle character portrait, moody rim light, shallow depth of field
```

**строка 14**:

```text
daro-portrait|864x1152|dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia of a factory city, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed textures, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, low-angle character portrait, moody rim light, shallow depth of field, a lean man in a long dark coat holding a katana, his shadow on the wall moving on its own, telekinetic shimmer in the rain, face half in shadow
```

**строка 15**:

```text
ohotnik-portrait|864x1152|dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia of a factory city, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed textures, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, low-angle character portrait, moody rim light, shallow depth of field, a rugged man with glowing amber implant lines along his neck and temple, worn practical gear, scarred face of a hunted brother, standing off-grid in a dark alley
```

**строка 16**:

```text
skorpion-portrait|864x1152|dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia of a factory city, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed textures, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, low-angle character portrait, moody rim light, shallow depth of field, a cyberpunk crime lord called Lord Scorpion, heavy dark armored coat with subtle scorpion motifs, cold cruel face, chrome augmentations on jaw and eye, seated in a shadowy industrial throne room
```

**строка 17**:

```text
nemezida-portrait|864x1152|dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia of a factory city, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed textures, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, low-angle character portrait, moody rim light, shallow depth of field, a synthetic woman assassin, flawless cyborg body with visible carbon-fiber seams, cold distant expression, stolen memories in her eyes, magenta accent lighting
```

**строка 18**:

```text
megapolis-dark|1344x768|dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia of a factory city, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed textures, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, wide cinematic establishing shot, an oppressive industrial megacity under sealed domes at night, endless factory tiers, smokestacks, rusted gantries, weak cyan glow through smog, drone patrol searchlights, no people visible, view from a rain-slick rooftop
```

**строка 19**:

```text
higama-towers|1344x768|dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia of a factory city, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed textures, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, wide cinematic establishing shot, colossal brutalist corporate towers of the Higama energy corporation rising over factory districts, glowing reactor cores in their base, heavy cables spanning between buildings, magenta warning beacons, ash and rain in the air
```

**строка 20**:

```text
location-kotel|1344x768|dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia of a factory city, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed textures, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, wide cinematic establishing shot, the lawless cargo docks district called Kotel, rusted freight containers, cracked concrete, flickering salvage lights, black-market stalls hidden under tarpaulins, steam rising from grates, mercenary figures in the fog
```

**строка 21**:

```text
hovercar|1344x768|dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia of a factory city, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed textures, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, wide cinematic establishing shot, a sleek armored hovercar drifting through night traffic between tower megablocks, wet asphalt reflections, thruster glow, police searchlight beams in background
```

**строка 22**:

```text
drones|1344x768|dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia of a factory city, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed textures, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, wide cinematic establishing shot, a swarm of hostile security drones with cyan optic sensors hunting through a narrow industrial canyon, rain streaking past, searchlights, oppressive scale
```

**строка 23**:

```text
karatel-machine|1344x768|dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia of a factory city, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed textures, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, wide cinematic establishing shot, a house-sized bipedal siege war machine, hulking armored prototype with cannon arms, stepping through a destroyed industrial district, wrecked vehicles around, magenta corporate markings
```

**строка 24**:

```text
mech-strazh|1344x768|dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia of a factory city, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed textures, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, wide cinematic establishing shot, a walking heavy guard platform, four-legged armored walker with plate armor immune to small arms, following a drone swarm through fog, amber optics, rain
```

**строка 25**:

```text
implants|1024x1024|dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia of a factory city, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed textures, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, still life on a steel lab table of illegal cybernetic implants, a neural memory cassette, a third-eye optic module, a spinal bridge frame, chrome and carbon parts in petri dishes, cold surgical light
```

**строка 26**:

```text
weapons|1024x1024|dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia of a factory city, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed textures, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, still life of an armory wall, a worn katana with a faint cyan edge glow, an EMP emitter rifle, a grapple launcher, scratched metal and oiled cloth, single hard light source
```

**строка 27**:

```text
artefact-iskin|1024x1024|dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia of a factory city, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed textures, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, a cracked AI core fragment on black cloth, glowing internal circuits slowly dying, thin cables still attached, mysterious artifact in a dark vault, dust motes in the light beam
```

**строка 28**:

```text
synthetics|1344x768|dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia of a factory city, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed textures, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, wide cinematic establishing shot, synthetic humans of a corporation standing in a white-into-grey assembly hall, identical calm faces, exposed seam lines on skin, cold laboratory lighting, unsettling order
```

**строка 29**:

```text
cybernet-enforcers|1344x768|dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia of a factory city, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed textures, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, wide cinematic establishing shot, corporate enforcer squad of full-body cyborgs in dark heavy armor marching through a flooded underpass, faceless helmets, blue-white optic slits, riot shields, mist and rain
```

**строка 36**:

```text
; continue; fi ok=0 for a in 1 2 3; do if z-ai image -p
```

## 6. `scripts/gen-arts.sh`

*(с68: замена артов 31.10 + догенерация (a1 замены сцен, a2 обложки, a3 новые) — 2026-12-19)*

**$STYLE:** `dark realistic cyberpunk concept art, muted desaturated palette of steel blue, graphite and charcoal, heavy rain, wet reflective surfaces, volumetric fog, industrial brutalist megacity, cinematic moody lighting, gritty texture detail, photorealistic render, high quality, detailed, no text, no letters, no typography, no logos, no watermark, no signature`

**story** — `1344x768`:

```text
Five adult battle-hardened resistance fighters seen only from behind, standing in a loose line at the edge of a high rooftop at night, looking out over a vast dark industrial megacity under domes; worn tactical armor under long weathered coats, one carries a katana diagonally across the back, one a rifle slung on the shoulder, adult soldiers, grim veterans, no backpacks, heavy rain streaks, distant searchlight beams, sparse magenta and cyan beacon lights on far towers, somber documentary war-report mood, wide cinematic composition
```

**world** — `1344x768`:

```text
Rain-soaked narrow street in the lower tiers of a brutalist factory-city at night, few pedestrians in dark hooded coats seen from behind, steam rising from street grates, dim shop lights, one distant magenta neon sign on a concrete wall, massive concrete overpass overhead, wet asphalt with muted reflections, oppressive regulated-city atmosphere, no crowd brightness, gloomy and quiet
```

**implants** — `1344x768`:

```text
Small grimy implant shop storefront at night on a rain-soaked cyberpunk lower-tier street: display window with cybernetic eyes, spinal implants and prosthetic hands laid on dark velvet, cold fluorescent interior light leaking onto wet pavement, small magenta sign glow on the left edge, hooded customer silhouette from behind, grim bargain atmosphere
```

**armory** — `1344x768`:

```text
Vast dark corporate armory hangar interior: rows of combat drones hanging from ceiling rails, two heavy walker mechs in maintenance cradles, a huge siege mech prototype behind a chain-link fence, amber warning strobes, engineers in dark uniforms small in frame, cold industrial lighting, concrete pillars and cable bundles, scale and quiet menace
```

**hero-city** — `1344x768`:

```text
Aerial panorama of a vast factory-megacity under huge weather domes at night, tiered industrial towers and smokestacks with filtered smoke, elevated highways with sparse light trails, patrol searchlight beams cutting through rain clouds, muted steel-blue palette, sparse cyan beacons, oppressive industrial scale, city as a machine
```

**book1** — `768x1344`:

```text
Vertical book cover artwork without any text: lone figure in a long dark coat with a katana standing in the middle of a rain-soaked industrial avenue at night, seen from behind at a low angle, towering brutalist towers dissolving into rain and haze above, cold cyan glow from street beacons and a faint ominous red glow on the horizon, dramatic vertical composition, large dark negative space in the upper third
```

**book2** — `768x1344`:

```text
Vertical book cover artwork without any text: colossal glass-and-steel corporate towers seen from below through heavy rain at night, a massive angular military cruiser silhouette drifting between the towers, magenta warning beacons reflecting on wet glass facades, tiny human silhouette alone on a skybridge, cold magenta and graphite palette, oppressive vertical scale, large dark negative space at top
```

**book3** — `768x1344`:

```text
Vertical book cover artwork without any text: ruined city street after a great battle, drifting ash and glowing amber embers against dark collapsed structures, a single flickering magenta neon sign far in the distance, lone armored figure with a katana walking away through debris seen from behind, amber and charcoal palette, funeral and solemn mood, large dark negative space at top
```

**cruiser-avangard** — `1344x768`:

```text
Enormous angular flagship cruiser of a technocratic corporation hovering low over a dark rainy megacity at night, brutalist armored hull with rows of small hangar lights, prison-laboratory superstructure on top, escort fighters in formation around it, city searchlight beams hitting its underside, sparse magenta beacon accents, scale that crushes the skyline
```

**citadel-gamma** — `1344x768`:

```text
High-tech fortified military base in the heart of an industrial megacity at night: concentric rings of walls with automated turrets, layered energy shield faintly visible as a translucent dome, central black citadel tower with antenna arrays, spotlight sweeps, armored columns in the yard, amber and red warning lights, storm clouds above, cold dread, machine-god architecture
```

**reactor-5000** — `1344x768`:

```text
Gigantic underground reactor hall of a corporate megacity: towering cylindrical reactor core with pale amber energy veins, maintenance gantries and catwalks with tiny engineers for scale, steam and coolant mist rolling along the floor, thick cable bundles, cold industrial lighting with amber core glow, cathedral of energy
```

**weapon-predator** — `1344x768`:

```text
Dark still life on a scratched steel workbench in a resistance workshop: futuristic compound bow built around an electromagnetic accelerator rail, matte carbon fiber limbs, a quiver of slim bolts with capsule tips, coiled cables, oily rag, single warm amber workshop lamp in the dark, gritty realistic materials, shallow depth of field
```

**weapon-glush** — `1344x768`:

```text
Dark still life on a wet metal table in a hideout at night: compact handheld electromagnetic pulse emitter device built from salvaged industrial parts, thick discharge coil, cracked monochrome screen showing a flatline, faint pale cyan charge glow deep inside its core, scattered tools and solder, gritty realism, solitary and dangerous
```

**строка 29**:

```text
in a1) # --- замены старых сцен (1344x768) --- gen story 1344x768
```

## 7. `scripts/gen-darkdarus.sh`

*(с60: Даркдарус «пустотный дух», перегенерация — 2026-12-14)*

**$PROMPT:** `dark gritty cinematic digital painting: an amorphous void spirit — a faceless wraith made of deep purple and violet smoke, no face, no hair, no human anatomy, a tall shadow silhouette whose edges dissolve and drift apart like ash and black mist, long tendrils of dark smoke trailing off the body into the darkness, faint magenta-purple glow from within, two dim violet points of light where eyes would be, standing in a cosmic abyss with faint stars, barely corporeal, eldritch and incorporeal, ultra dark background, high contrast, painterly realism, no text`

**download/daro-art/darkdarus-v2.png** — `864x1152`:

```text
dark gritty cinematic digital painting: an amorphous void spirit — a faceless wraith made of deep purple and violet smoke, no face, no hair, no human anatomy, a tall shadow silhouette whose edges dissolve and drift apart like ash and black mist, long tendrils of dark smoke trailing off the body into the darkness, faint magenta-purple glow from within, two dim violet points of light where eyes would be, standing in a cosmic abyss with faint stars, barely corporeal, eldritch and incorporeal, ultra dark background, high contrast, painterly realism, no text
```

## 8. `scripts/gen-portraits-v2.sh`

*(с60–61: портреты досье, партия 2 — 2026-12-13)*

**$STYLE:** `dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed skin texture, European facial features, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos`

**$PORTRAIT:** `$STYLE, low-angle character portrait, moody rim light, shallow depth of field`

**daro-portrait** — `864x1152`:

```text
dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed skin texture, European facial features, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, low-angle character portrait, moody rim light, shallow depth of field, European man in his early thirties resembling a brooding British actor: angular gaunt face, hollow cheeks, intense deep-set pale eyes, messy dark brown hair, sharp jawline, lean tall build, wearing a long dark coat, holding a katana, telekinetic shimmer bending rain around his hand, face half in shadow
```

**lina-portrait** — `864x1152`:

```text
dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed skin texture, European facial features, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, low-angle character portrait, moody rim light, shallow depth of field, European woman resembling a charismatic actress with large expressive almond eyes, full lips, freckles, shoulder-length auburn red hair, determined defiant expression, wearing a worn hacker jacket with a fur collar and a data jack at her temple, faint cyan holographic interface reflections on her face, resistance hacker leader in a dark hideout
```

**nemezida-portrait** — `864x1152`:

```text
dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed skin texture, European facial features, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, low-angle character portrait, moody rim light, shallow depth of field, European woman resembling an actress with striking wide-set large eyes, delicate bone structure, pale porcelain skin and dark hair, beautiful and unsettling, visible cybernetic augmentations: carbon-fiber seams along her cheek and neck, a chrome plate over her temple, glowing magenta optic lines under the skin, synthetic assassin with cold distant expression
```

**строка 10**:

```text
dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed skin texture, European facial features, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, low-angle character portrait, moody rim light, shallow depth of field
```

**строка 13**:

```text
daro-portrait|864x1152|dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed skin texture, European facial features, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, low-angle character portrait, moody rim light, shallow depth of field, European man in his early thirties resembling a brooding British actor: angular gaunt face, hollow cheeks, intense deep-set pale eyes, messy dark brown hair, sharp jawline, lean tall build, wearing a long dark coat, holding a katana, telekinetic shimmer bending rain around his hand, face half in shadow
```

**строка 14**:

```text
lina-portrait|864x1152|dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed skin texture, European facial features, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, low-angle character portrait, moody rim light, shallow depth of field, European woman resembling a charismatic actress with large expressive almond eyes, full lips, freckles, shoulder-length auburn red hair, determined defiant expression, wearing a worn hacker jacket with a fur collar and a data jack at her temple, faint cyan holographic interface reflections on her face, resistance hacker leader in a dark hideout
```

**строка 15**:

```text
nemezida-portrait|864x1152|dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed skin texture, European facial features, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, low-angle character portrait, moody rim light, shallow depth of field, European woman resembling an actress with striking wide-set large eyes, delicate bone structure, pale porcelain skin and dark hair, beautiful and unsettling, visible cybernetic augmentations: carbon-fiber seams along her cheek and neck, a chrome plate over her temple, glowing magenta optic lines under the skin, synthetic assassin with cold distant expression
```

**строка 22**:

```text
; continue; fi ok=0 for a in 1 2 3; do if z-ai image -p
```

## 9. `scripts/gen-portraits-v3.sh`

*(с61: портреты без визуальных записей (robert/vins/maksimus/utilizator) — 2026-12-14)*

**$STYLE:** `dark gritty realistic cinematic digital painting, cyberpunk, European facial features, no anime, moody neon rim light, rain and smoke atmosphere, ultra dark background, no text`

**robert** — `864x1152`:

```text
Portrait of a man in his fifties, weathered tired kind eyes, grey stubble, deep wrinkles, worn civilian coat with a technician badge, standing in a dim archive room lit by server racks, hands of a worker, the look of a man who remembers too much. dark gritty realistic cinematic digital painting, cyberpunk, European facial features, no anime, moody neon rim light, rain and smoke atmosphere, ultra dark background, no text
```

**vins** — `864x1152`:

```text
Portrait of a suspicious young man, half of his face hidden in shadow, hooded jacket, sharp wary eyes looking sideways over his shoulder, nervous tension, standing in a narrow alley of a lower industrial tier, cyan neon reflections on wet metal. dark gritty realistic cinematic digital painting, cyberpunk, European facial features, no anime, moody neon rim light, rain and smoke atmosphere, ultra dark background, no text
```

**maksimus** — `864x1152`:

```text
Memorial portrait of a fallen resistance soldier, heroic calm face with a fresh scar, short dark hair, battle-worn armor plate with the mark of the resistance, faint cyan light like a candle vigil, rain on his shoulders, dignified and mournful mood. dark gritty realistic cinematic digital painting, cyberpunk, European facial features, no anime, moody neon rim light, rain and smoke atmosphere, ultra dark background, no text
```

**utilizator** — `864x1152`:

```text
Portrait of a faceless mercenary wrapped in a heavy dark cloak and a respirator mask, only two cold pale eyes visible in the shadow under the hood, no implants or chrome, black smoke drifting around him, cold thermal-green rim light, terrifying professional calm. dark gritty realistic cinematic digital painting, cyberpunk, European facial features, no anime, moody neon rim light, rain and smoke atmosphere, ultra dark background, no text
```

**строка 8**:

```text
robert|864x1152|Portrait of a man in his fifties, weathered tired kind eyes, grey stubble, deep wrinkles, worn civilian coat with a technician badge, standing in a dim archive room lit by server racks, hands of a worker, the look of a man who remembers too much. dark gritty realistic cinematic digital painting, cyberpunk, European facial features, no anime, moody neon rim light, rain and smoke atmosphere, ultra dark background, no text
```

**строка 9**:

```text
vins|864x1152|Portrait of a suspicious young man, half of his face hidden in shadow, hooded jacket, sharp wary eyes looking sideways over his shoulder, nervous tension, standing in a narrow alley of a lower industrial tier, cyan neon reflections on wet metal. dark gritty realistic cinematic digital painting, cyberpunk, European facial features, no anime, moody neon rim light, rain and smoke atmosphere, ultra dark background, no text
```

**строка 10**:

```text
maksimus|864x1152|Memorial portrait of a fallen resistance soldier, heroic calm face with a fresh scar, short dark hair, battle-worn armor plate with the mark of the resistance, faint cyan light like a candle vigil, rain on his shoulders, dignified and mournful mood. dark gritty realistic cinematic digital painting, cyberpunk, European facial features, no anime, moody neon rim light, rain and smoke atmosphere, ultra dark background, no text
```

**строка 11**:

```text
utilizator|864x1152|Portrait of a faceless mercenary wrapped in a heavy dark cloak and a respirator mask, only two cold pale eyes visible in the shadow under the hood, no implants or chrome, black smoke drifting around him, cold thermal-green rim light, terrifying professional calm. dark gritty realistic cinematic digital painting, cyberpunk, European facial features, no anime, moody neon rim light, rain and smoke atmosphere, ultra dark background, no text
```

## 10. `scripts/gen-portraits-v4.sh`

*(с62: замена портретов и выравнивание стиля досье (raiden/aya/jack/raiz) — 2026-12-14)*

**$STYLE:** `dark gritty realistic cinematic digital painting, cyberpunk, moody neon rim light, rain and smoke atmosphere, ultra dark background, no text`

**raiden** — `864x1152`:

```text
Portrait of a restrained cyborg tactician, ex-super-soldate, stoic face with a clenched jaw and tired hard eyes, faint seam scars and subtle implant ports on his temple and neck, short dark hair, worn tactical armor with a light exoskeleton frame, holding a handmade katana with a slightly asymmetric hand-forged blade resting on his shoulder, standing in the shadows of a resistance base, cold cyan rim light. dark gritty realistic cinematic digital painting, cyberpunk, moody neon rim light, rain and smoke atmosphere, ultra dark background, no text
```

**aya** — `864x1152`:

```text
Portrait of a young female communications operator, dark hair tied back, wearing a headset with microphone, cautious distant eyes that avoid direct contact, freckles, dark simple jacket, sitting in a dim operations room lit by console screens, faint cyan holographic reflections, loneliness in her posture. dark gritty realistic cinematic digital painting, cyberpunk, moody neon rim light, rain and smoke atmosphere, ultra dark background, no text
```

**jack** — `864x1152`:

```text
Portrait of a friendly resistance fighter in his thirties, lopsided confident grin, stubble, messy dark hair, scarred brow, worn bomber jacket with patches over light body armor, relaxed soldier stance, warm amber light against cold neon shadows of a lower-tier street. dark gritty realistic cinematic digital painting, cyberpunk, moody neon rim light, rain and smoke atmosphere, ultra dark background, no text
```

**raiz** — `864x1152`:

```text
Portrait of an elderly corporate executive, silver hair combed back, deep cold calculating eyes, elegant dark high-collar suit with a discreet glowing badge pin, standing in a glass office high above a neon city at night, magenta rim light, the look of a man who owns debts of everyone in the room. dark gritty realistic cinematic digital painting, cyberpunk, moody neon rim light, rain and smoke atmosphere, ultra dark background, no text
```

**строка 10**:

```text
raiden|864x1152|Portrait of a restrained cyborg tactician, ex-super-soldate, stoic face with a clenched jaw and tired hard eyes, faint seam scars and subtle implant ports on his temple and neck, short dark hair, worn tactical armor with a light exoskeleton frame, holding a handmade katana with a slightly asymmetric hand-forged blade resting on his shoulder, standing in the shadows of a resistance base, cold cyan rim light. dark gritty realistic cinematic digital painting, cyberpunk, moody neon rim light, rain and smoke atmosphere, ultra dark background, no text
```

**строка 11**:

```text
aya|864x1152|Portrait of a young female communications operator, dark hair tied back, wearing a headset with microphone, cautious distant eyes that avoid direct contact, freckles, dark simple jacket, sitting in a dim operations room lit by console screens, faint cyan holographic reflections, loneliness in her posture. dark gritty realistic cinematic digital painting, cyberpunk, moody neon rim light, rain and smoke atmosphere, ultra dark background, no text
```

**строка 12**:

```text
jack|864x1152|Portrait of a friendly resistance fighter in his thirties, lopsided confident grin, stubble, messy dark hair, scarred brow, worn bomber jacket with patches over light body armor, relaxed soldier stance, warm amber light against cold neon shadows of a lower-tier street. dark gritty realistic cinematic digital painting, cyberpunk, moody neon rim light, rain and smoke atmosphere, ultra dark background, no text
```

**строка 13**:

```text
raiz|864x1152|Portrait of an elderly corporate executive, silver hair combed back, deep cold calculating eyes, elegant dark high-collar suit with a discreet glowing badge pin, standing in a glass office high above a neon city at night, magenta rim light, the look of a man who owns debts of everyone in the room. dark gritty realistic cinematic digital painting, cyberpunk, moody neon rim light, rain and smoke atmosphere, ultra dark background, no text
```

## 11. `scripts/gen-art-s74.sh`

*(с74: пак «свежий канон», 13 изображений (6 принято, 7 заменено в с77) — 2026-12-21)*

**$STYLE:** `dark realistic cyberpunk digital painting, muted realism, heavy filtered rain, industrial domed megacity with layered tiers, neon cyan and magenta accents, cinematic moody lighting, volumetric fog, gritty textures, high detail, no text, no watermark, no lettering`

**public/img/chars/kell.webp** — `864x1152`:

```text
portrait of a mysterious male cybernetic assassin in a dark hood, combat armor with visible servo actuators, cybernetic implant cluster on the side of his neck, eyes glowing deep crimson red light as the only strong light source on his face, face half in shadow, no blue light anywhere, standing in a rain-soaked neon alley of an industrial megacity, dark realistic cyberpunk digital painting, muted realism, heavy filtered rain, industrial domed megacity with layered tiers, neon cyan and magenta accents, cinematic moody lighting, volumetric fog, gritty textures, high detail, no text, no watermark, no lettering
```

**public/img/gallery/elaine-portrait.webp** — `864x1152`:

```text
portrait of an elegant female double agent corporate operative, split composition: one half of her body in cold sterile white corporate interior light, the other half in dark neon undercity rain, ambiguous unreadable expression, high-collar tech coat with erased insignia, dark realistic cyberpunk digital painting, muted realism, heavy filtered rain, industrial domed megacity with layered tiers, neon cyan and magenta accents, cinematic moody lighting, volumetric fog, gritty textures, high detail, no text, no watermark, no lettering
```

**public/img/gallery/anna-portrait.webp** — `864x1152`:

```text
portrait of a frail quiet young woman in a dim resistance base infirmary, a metal collar with a small serial tag on her neck, pale skin, exhausted eyes, faint ghostly thought-wave echoes floating around her head like translucent ripples, warm blanket, soft amber lamp light against cold shadows, dark realistic cyberpunk digital painting, muted realism, heavy filtered rain, industrial domed megacity with layered tiers, neon cyan and magenta accents, cinematic moody lighting, volumetric fog, gritty textures, high detail, no text, no watermark, no lettering
```

**public/img/gallery/weapon-vibroblades.webp** — `1344x768`:

```text
close-up of a pair of sleek forearm-embedded vibroblade weapons extending from cybernetic arm bracers, barely visible vibrating blade edges with slight motion blur, dark armor plating, red optic glow reflection, cold workshop light, macro detail of carbon fiber and worn metal, dark realistic cyberpunk digital painting, muted realism, heavy filtered rain, industrial domed megacity with layered tiers, neon cyan and magenta accents, cinematic moody lighting, volumetric fog, gritty textures, high detail, no text, no watermark, no lettering
```

**public/img/gallery/project-iskra.webp** — `1344x768`:

```text
advanced humanoid combat android prototype standing in a corporate testing hangar, sleek white and dark chrome armor, self-repair module panels open on one arm, glowing plasma cutter tool, almost human calm face, engineering scaffolding and scan rings around it, dark realistic cyberpunk digital painting, muted realism, heavy filtered rain, industrial domed megacity with layered tiers, neon cyan and magenta accents, cinematic moody lighting, volumetric fog, gritty textures, high detail, no text, no watermark, no lettering
```

**public/img/gallery/project-gigant.webp** — `1344x768`:

```text
colossal dormant war machine in glossy black chrome, giant red scanning eye lights, standing frozen in a dark cryo-preservation depot behind scaffold cages and frost-covered cables, dust in the air, ominous scale against a tiny human maintenance platform, dark realistic cyberpunk digital painting, muted realism, heavy filtered rain, industrial domed megacity with layered tiers, neon cyan and magenta accents, cinematic moody lighting, volumetric fog, gritty textures, high detail, no text, no watermark, no lettering
```

**public/img/scenes/scene-impulse.webp** — `1344x768`:

```text
hooded cybernetic agent moving at extreme superhuman speed through a narrow rain-soaked lower-tier alley, long motion streaks splitting the falling rain, afterimage trails, red optic glow like a dashed line of light, stunned crowd frozen mid-step in the background, dark realistic cyberpunk digital painting, muted realism, heavy filtered rain, industrial domed megacity with layered tiers, neon cyan and magenta accents, cinematic moody lighting, volumetric fog, gritty textures, high detail, no text, no watermark, no lettering
```

**public/img/scenes/scene-eclipse.webp** — `1344x768`:

```text
secret corporate laboratory activation chamber, female cyborg suspended in a dark biomechanical cradle, digitized consciousness streams as glowing data ribbons entering her head, biomechanical arm half-formed, floating holographic project panels, cold magenta lab lighting, dark realistic cyberpunk digital painting, muted realism, heavy filtered rain, industrial domed megacity with layered tiers, neon cyan and magenta accents, cinematic moody lighting, volumetric fog, gritty textures, high detail, no text, no watermark, no lettering
```

**public/img/scenes/scene-kira.webp** — `1344x768`:

```text
warm nostalgic memory flashback scene, young rebel leader woman laughing with comrades around a small fire on a rooftop of the lower tiers, worn resistance jacket, genuine joy, soft amber and warm tones breaking the usual cold rain palette, blurred rainy megacity towers far behind, dreamlike soft focus edges, dark realistic cyberpunk digital painting, muted realism, heavy filtered rain, industrial domed megacity with layered tiers, neon cyan and magenta accents, cinematic moody lighting, volumetric fog, gritty textures, high detail, no text, no watermark, no lettering
```

**public/img/scenes/scene-signal.webp** — `1344x768`:

```text
clandestine resistance radio broadcast from a hidden bunker terminal, old antenna array patched into the city grid, a cyan signal wave pulsing outward across a dark stormy skyline, handful of survivors gathered around the glow of a battered console, hopeful mood against cold rain, dark realistic cyberpunk digital painting, muted realism, heavy filtered rain, industrial domed megacity with layered tiers, neon cyan and magenta accents, cinematic moody lighting, volumetric fog, gritty textures, high detail, no text, no watermark, no lettering
```

**public/img/scenes/scene-voskhod.webp** — `1344x768`:

```text
abandoned corporate cryo-storage facility interior, rows of frosted stasis pods, one pod open with empty restraint cradle, a single metal collar with a serial plate lying on the floor, flickering cold lights, drifting frost mist, erased registry panels with blank name slots, dark realistic cyberpunk digital painting, muted realism, heavy filtered rain, industrial domed megacity with layered tiers, neon cyan and magenta accents, cinematic moody lighting, volumetric fog, gritty textures, high detail, no text, no watermark, no lettering
```

**public/img/gallery/club-lounge.webp** — `1344x768`:

```text
cozy underground resistance-style lounge repurposed as a fan club hub, large central terminal screen with a scrolling question feed rendered as abstract glowing glyphs, worn couches and cargo crates, string of warm lights mixed with neon cyan signage, rain-streaked window, inviting atmosphere, dark realistic cyberpunk digital painting, muted realism, heavy filtered rain, industrial domed megacity with layered tiers, neon cyan and magenta accents, cinematic moody lighting, volumetric fog, gritty textures, high detail, no text, no watermark, no lettering
```

**public/img/gallery/studio-desk.webp** — `1344x768`:

```text
moody writer studio at night, dark wooden desk with scattered manuscript pages and an old terminal glowing with draft text lines, large wall board covered with pinned photos, red thread and blank index cards, cup of coffee, single warm desk lamp against neon magenta city glow outside the window, dark realistic cyberpunk digital painting, muted realism, heavy filtered rain, industrial domed megacity with layered tiers, neon cyan and magenta accents, cinematic moody lighting, volumetric fog, gritty textures, high detail, no text, no watermark, no lettering
```

## 12. `scripts/gen-art-s77-fix.sh`

*(с77: раунд 1 перегенерации брака с74 — 2026-12-22)*

**$STYLE:** `dark realistic cyberpunk digital painting, muted realism, heavy filtered rain, industrial domed megacity with layered tiers, neon cyan and magenta accents, cinematic moody lighting, volumetric fog, gritty textures, high detail, no text, no watermark, no lettering, no readable words`

**public/img/scenes/scene-kira.webp** — `1344x768`:

```text
warm nostalgic memory flashback scene, single young european woman with dark brown shoulder-length hair, a rebel leader in her mid twenties, laughing genuinely with open joy, worn dark jacket over a simple shirt, sitting relaxed on a rooftop terrace of the lower city tiers at golden hour, warm amber sunset light breaking through heavy rain clouds, blurred industrial megacity towers far behind her, soft dreamlike focus at the edges, she is the only person in the frame, no campfire, dark realistic cyberpunk digital painting, muted realism, heavy filtered rain, industrial domed megacity with layered tiers, neon cyan and magenta accents, cinematic moody lighting, volumetric fog, gritty textures, high detail, no text, no watermark, no lettering, no readable words
```

**public/img/gallery/anna-portrait.webp** — `864x1152`:

```text
portrait of a frail quiet young european woman with pale skin and light faded ash-blonde hair, the color washed out almost to grey-platinum, exhausted wary eyes, thin frail build, sitting in a dim resistance base infirmary wrapped in a warm blanket, a heavy dark metal collar with a small blank serial plate locked around her neck, faint ghostly telepathic thought-wave ripples floating around her head like translucent concentric rings, soft amber lamp light against cold shadows, whisper-quiet vulnerable mood, dark realistic cyberpunk digital painting, muted realism, heavy filtered rain, industrial domed megacity with layered tiers, neon cyan and magenta accents, cinematic moody lighting, volumetric fog, gritty textures, high detail, no text, no watermark, no lettering, no readable words
```

**public/img/scenes/scene-eclipse.webp** — `1344x768`:

```text
dark secret corporate laboratory activation chamber with no windows, a female cyborg with short dark hair suspended upright inside an open biomechanical cradle frame, glowing data ribbons and thick cable umbilicals entering the back of her skull, one arm half-formed with exposed biomechanics, cold magenta and violet laboratory lighting, condensation and faint frost, ominous machine activation ritual, claustrophobic industrial interior, dark realistic cyberpunk digital painting, muted realism, heavy filtered rain, industrial domed megacity with layered tiers, neon cyan and magenta accents, cinematic moody lighting, volumetric fog, gritty textures, high detail, no text, no watermark, no lettering, no readable words
```

**public/img/gallery/weapon-vibroblades.webp** — `1344x768`:

```text
extreme macro close-up of two thin straight vibroblade weapons extending forward from forearm-mounted launchers built into black cybernetic arm bracers, blade edges vibrating with subtle motion blur and faint heat shimmer, carbon fiber and worn gunmetal textures, deep red optic glow reflected on the polished blade surfaces, only the forearms in frame, no full body, no face, no sword hilt, no handle, blurred dark workshop background, dark realistic cyberpunk digital painting, muted realism, heavy filtered rain, industrial domed megacity with layered tiers, neon cyan and magenta accents, cinematic moody lighting, volumetric fog, gritty textures, high detail, no text, no watermark, no lettering, no readable words
```

**public/img/gallery/project-iskra.webp** — `1344x768`:

```text
advanced humanoid female android prototype standing in a dark corporate testing hangar, sleek white and dark chrome armor plates, calm almost human face with short dark hair, one forearm opened with an exposed self-repair module panel and a glowing plasma cutter tool, engineering scaffolding around her, holographic scan rings sweeping her body, thick data cables, cold white laboratory spotlights against deep shadows, dark realistic cyberpunk digital painting, muted realism, heavy filtered rain, industrial domed megacity with layered tiers, neon cyan and magenta accents, cinematic moody lighting, volumetric fog, gritty textures, high detail, no text, no watermark, no lettering, no readable words
```

**public/img/scenes/scene-signal.webp** — `1344x768`:

```text
clandestine resistance radio broadcast inside a hidden underground bunker lit by monitors, four distinct survivors in worn coats with varied faces gathered around a battered radio console, natural human eyes with no glow, a large cyan signal waveform pulsing across the main monitor screen, through a heavy open blast door the silhouette of an old antenna array against a stormy night skyline, hopeful tense mood, cold draft and rain outside, dark realistic cyberpunk digital painting, muted realism, heavy filtered rain, industrial domed megacity with layered tiers, neon cyan and magenta accents, cinematic moody lighting, volumetric fog, gritty textures, high detail, no text, no watermark, no lettering, no readable words
```

**public/img/gallery/club-lounge.webp** — `1344x768`:

```text
cozy underground resistance-style lounge hub at night, large central terminal screen filled with a scrolling feed of glowing cyan question-mark glyphs and abstract code fragments only, absolutely no readable letters or words on the screen, worn leather couches, cargo crates as furniture, string of warm fairy lights mixed with neon cyan signage, two visitors talking quietly on a couch in the corner, rain-streaked window with magenta city glow outside, inviting warm atmosphere, dark realistic cyberpunk digital painting, muted realism, heavy filtered rain, industrial domed megacity with layered tiers, neon cyan and magenta accents, cinematic moody lighting, volumetric fog, gritty textures, high detail, no text, no watermark, no lettering, no readable words
```

**строка 21**:

```text
return 1 fi } # 1. Кира Найтс до лабораторий — тёплое воспоминание Роберта. ОДИН субъект, # европейская внешность, референс лица — портрет Немезиды (тёмные волосы до плеч). refine
```

## 13. `scripts/gen-art-s77-fix2.sh`

*(с77: раунд 2 — 2026-12-22)*

**$STYLE:** `dark realistic cyberpunk digital painting, muted realism, heavy filtered rain, industrial domed megacity with layered tiers, neon cyan and magenta accents, cinematic moody lighting, volumetric fog, gritty textures, high detail, no text, no watermark, no lettering, no readable words`

**public/img/gallery/anna-portrait.webp** — `864x1152`:

```text
portrait of a frail exhausted young european woman with pale grey-white skin and dark circles under her eyes, her light ash-blonde hair faded and washed out to a muted cool grey-platinum tone with no golden warm tones, slightly messy thin hair, wrapped in a thick knitted blanket, a wide heavy matte dark steel restraint collar encircling her whole neck with a flat rectangular identification plate riveted to its front, not a necklace, not a pendant, faint translucent telepathic thought ripples floating around her head, dim resistance infirmary room, single amber desk lamp, cold shadows, quiet vulnerable mood, dark realistic cyberpunk digital painting, muted realism, heavy filtered rain, industrial domed megacity with layered tiers, neon cyan and magenta accents, cinematic moody lighting, volumetric fog, gritty textures, high detail, no text, no watermark, no lettering, no readable words
```

**public/img/scenes/scene-eclipse.webp** — `1344x768`:

```text
dark windowless corporate activation chamber, a female cyborg with short dark hair strapped upright into a vertical open biomechanical cradle frame, her body held by clamps at shoulders and wrists, thick black cable umbilicals connected to ports on the back of her skull, glowing magenta data streams flowing through the cables into her head, her left arm disassembled with visible servo actuators and mechanical tendons, cold magenta and violet lighting, low fog on the floor, ominous atmosphere, no bones, no skeleton, no chair, no windows, dark realistic cyberpunk digital painting, muted realism, heavy filtered rain, industrial domed megacity with layered tiers, neon cyan and magenta accents, cinematic moody lighting, volumetric fog, gritty textures, high detail, no text, no watermark, no lettering, no readable words
```

**public/img/gallery/weapon-vibroblades.webp** — `1344x768`:

```text
still-life product shot of a pair of black cybernetic forearm bracers mounted on a dark steel workbench display stand, each bracer with a thin straight matte steel vibroblade extended forward from its forearm launcher, blade edges shimmering with vibration motion blur, subtle deep red glow reflected along the blades, macro detail of carbon fiber, scratched gunmetal and small servo motors, no people, no hands, no faces, no sword handles, no hilts, no guards, dark workshop background with cold rim light, dark realistic cyberpunk digital painting, muted realism, heavy filtered rain, industrial domed megacity with layered tiers, neon cyan and magenta accents, cinematic moody lighting, volumetric fog, gritty textures, high detail, no text, no watermark, no lettering, no readable words
```

**public/img/scenes/scene-signal.webp** — `1344x768`:

```text
inside a hidden resistance bunker lit by monitors, a woman with short dark hair and a scarf operating a battered radio console, an older grey-bearded man standing beside her holding a metal mug, two clearly different faces and different ages, both with natural human eyes without any glow, the main monitor showing a large pulsing cyan waveform, through a heavy open blast door in the background the silhouette of a tall old antenna array against a stormy night sky, cold cyan monitor light on their faces, hopeful tense mood, dark realistic cyberpunk digital painting, muted realism, heavy filtered rain, industrial domed megacity with layered tiers, neon cyan and magenta accents, cinematic moody lighting, volumetric fog, gritty textures, high detail, no text, no watermark, no lettering, no readable words
```

## 14. `scripts/gen-art-s77-fix3.sh`

*(с77: раунд 3 — 2026-12-22)*

**$STYLE:** `dark realistic cyberpunk digital painting, muted realism, heavy filtered rain, industrial domed megacity with layered tiers, neon cyan and magenta accents, cinematic moody lighting, volumetric fog, gritty textures, high detail, no text, no watermark, no lettering, no readable words`

**public/img/gallery/anna-portrait.webp** — `864x1152`:

```text
portrait of a frail exhausted young european woman whose hair is very pale ash-blonde, the colour of cold faded ash, cool grey-platinum blonde without any golden warm tones, thin messy hair strands around her face, pale white skin, dark circles under tired wary eyes, wrapped in a thick knitted blanket, a wide heavy matte dark steel collar encircling her entire neck with a flat rectangular metal identification plate built flush into the front of the collar band itself, faint translucent telepathic thought ripples floating around her head, dim resistance infirmary, single amber desk lamp, cold shadows, quiet vulnerable mood, dark realistic cyberpunk digital painting, muted realism, heavy filtered rain, industrial domed megacity with layered tiers, neon cyan and magenta accents, cinematic moody lighting, volumetric fog, gritty textures, high detail, no text, no watermark, no lettering, no readable words
```

**public/img/scenes/scene-eclipse.webp** — `1344x768`:

```text
dark industrial laboratory interior with walls of pipes and heavy machinery, a female cyborg with short dark hair suspended vertically in mid-air inside a large open metal cradle apparatus, her body held upright by metal clamps at the shoulders and wrists, thick black cable umbilicals plugged into ports on the back of her skull, glowing magenta data streams flowing along the cables into her head, her left forearm disassembled with visible servo actuators, cold magenta and violet lighting, low fog on the floor, ominous atmosphere, enclosed interior space, dark realistic cyberpunk digital painting, muted realism, heavy filtered rain, industrial domed megacity with layered tiers, neon cyan and magenta accents, cinematic moody lighting, volumetric fog, gritty textures, high detail, no text, no watermark, no lettering, no readable words
```

**public/img/gallery/weapon-vibroblades.webp** — `1344x768`:

```text
still-life product shot of two black cybernetic forearm bracers mounted side by side on a dark steel workbench display stand, each bracer extended forward with a thin straight matte steel vibroblade, two blades in total pointing forward in parallel, blade edges shimmering with vibration motion blur, subtle deep red glow reflected along both blades, macro detail of carbon fiber, scratched gunmetal and small servo motors, no people, no hands, no faces, dark workshop background with cold rim light, dark realistic cyberpunk digital painting, muted realism, heavy filtered rain, industrial domed megacity with layered tiers, neon cyan and magenta accents, cinematic moody lighting, volumetric fog, gritty textures, high detail, no text, no watermark, no lettering, no readable words
```

## 15. `scripts/gen-art-s77-fix4.sh`

*(с77: раунд 4 — 2026-12-22)*

**$STYLE:** `dark realistic cyberpunk digital painting, muted realism, heavy filtered rain, industrial domed megacity with layered tiers, neon cyan and magenta accents, cinematic moody lighting, volumetric fog, gritty textures, high detail, no text, no watermark, no lettering, no readable words`

**public/img/scenes/scene-eclipse.webp** — `1344x768`:

```text
dark industrial activation hall, one tall vertical stasis capsule standing in the center glowing with bright magenta light from inside, behind the frosted capsule glass a barely visible dark humanoid female silhouette with cable bundles entering her body, heavy black cable umbilicals descending from the ceiling machinery into the top of the capsule, small monitoring consoles with tiny indicator lights in the shadowed foreground, volumetric fog on the floor, enclosed interior with walls of pipes and machines, ominous cold magenta and violet lighting, dark realistic cyberpunk digital painting, muted realism, heavy filtered rain, industrial domed megacity with layered tiers, neon cyan and magenta accents, cinematic moody lighting, volumetric fog, gritty textures, high detail, no text, no watermark, no lettering, no readable words
```

**public/img/gallery/weapon-vibroblades.webp** — `1344x768`:

```text
still-life product shot of two black cybernetic forearm bracers each mounted upright on its own dark steel display stand side by side on a workbench, a thin straight matte steel vibroblade extending forward out of the launcher slot of each bracer, each blade firmly attached to its bracer, blade edges shimmering with vibration motion blur, subtle deep red glow reflected along both blades, macro detail of carbon fiber, scratched gunmetal and small servo motors, forearm bracers only cut off at the elbow, no hands, no fingers, no people, dark workshop background with cold rim light, dark realistic cyberpunk digital painting, muted realism, heavy filtered rain, industrial domed megacity with layered tiers, neon cyan and magenta accents, cinematic moody lighting, volumetric fog, gritty textures, high detail, no text, no watermark, no lettering, no readable words
```

## 16. `scripts/gen-art-s77-final-vibro.sh`

*(с77: финал виброклинков (7-й раунд, 4 концепта отвергнуты) — 2026-12-22)*

**/tmp/vibro_final.png** — `1344x768`:

```text
still-life product shot of a pair of black cybernetic forearm bracers mounted on a dark steel workbench display stand, each bracer with a thin straight matte steel vibroblade extended forward from its forearm launcher, blade edges vibrating with subtle motion blur and faint heat shimmer, carbon fiber and worn gunmetal textures, deep red optic glow reflected on the polished blade surfaces, macro detail of carbon fiber and small servo motors, no people, no hands, no faces, no sword handles, no hilts, dark workshop background with cold rim light, dark realistic cyberpunk digital painting, muted realism, cinematic moody lighting, gritty textures, high detail, no text, no watermark
```

**строка 10**:

```text
OK: weapon-vibroblades.webp ($(stat -c%s public/img/gallery/weapon-vibroblades.webp) bytes) — требует визуальной приёмки перед коммитом
```

## 17. `scripts/gen-art-s78.sh`

*(с78: точечные замены (daro/lina/technodominus) — с83 отменены как канон-пробой — 2026-12-22)*

**$STYLE:** `dark realistic cyberpunk digital painting, muted realism, heavy filtered rain, industrial domed megacity with layered tiers, neon cyan and magenta accents, cinematic moody lighting, volumetric fog, gritty textures, high detail, no text, no watermark, no lettering, no readable words`

**public/img/gallery/daro-portrait.webp** — `864x1152`:

```text
portrait of a young man in his early twenties with dark messy hair falling over his forehead, sharp youthful face, quiet intense gaze, lean build, wearing a long black leather trench coat over a dark shirt, holding a katana lowered at his side, standing in a rain-soaked neon alley of the lower city tiers, magenta and cyan signage blurred behind him, moody lone vigilante mood, dark realistic cyberpunk digital painting, muted realism, heavy filtered rain, industrial domed megacity with layered tiers, neon cyan and magenta accents, cinematic moody lighting, volumetric fog, gritty textures, high detail, no text, no watermark, no lettering, no readable words
```

**public/img/gallery/lina-portrait.webp** — `864x1152`:

```text
portrait of a young woman with a jet black chin-length bob haircut with one shaved undercut side, dark eyebrows, tired steady commander's gaze, wearing a black leather jacket with glowing cyan circuit-line accents, headphones resting around her neck, resistance base corridor with server racks and cold monitor light, rain-streaked window behind, dark realistic cyberpunk digital painting, muted realism, heavy filtered rain, industrial domed megacity with layered tiers, neon cyan and magenta accents, cinematic moody lighting, volumetric fog, gritty textures, high detail, no text, no watermark, no lettering, no readable words
```

**public/img/scenes/scene-technodominus.webp** — `1344x768`:

```text
the colossal corporate spire of the Technodominus corporation towering over the lower city tiers, a fictional black glass and steel data monolith with stacked asymmetric tiers and antenna arrays, glowing magenta data streams running up its facade like veins, hovering security drones and sweeping searchlights, industrial domes and archive towers of the megacity around it, heavy storm clouds and rain, dark realistic cyberpunk digital painting, muted realism, heavy filtered rain, industrial domed megacity with layered tiers, neon cyan and magenta accents, cinematic moody lighting, volumetric fog, gritty textures, high detail, no text, no watermark, no lettering, no readable words
```

**строка 23**:

```text
return 1 fi } # Даро · тёмный портрет — лицо согласовано с карточным chars/daro.webp # (молодой, тёмные растрёпанные волосы), катана по подписи карточки. refine
```

## 18. `scripts/gen-art-s83.sh`

*(с83: канон внешности по директиве автора — восстановление Даро v3 и Лины v2 из archive/art-versions; перегенерация Охотника, Хьюго, Айи, Райза (молодой аристократичный азиат), Сены)*

**$STYLE55:** `dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia of a factory city, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed skin texture, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, low-angle character portrait, moody rim light, shallow depth of field`

**public/img/gallery/ohotnik-portrait.webp** — `864x1152`:

```text
European facial features, a rugged European man in his mid-thirties, narrow pale grey eyes, short dark hair with stubble, scarred hunted face of a fugitive, glowing amber implant lines along his neck and temple, worn practical gear with armored collar, standing off-grid in a dark alley under a dying streetlight, exhausted vigilant posture, dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia of a factory city, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed skin texture, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, low-angle character portrait, moody rim light, shallow depth of field
```

**public/img/chars/hugo.webp** — `864x1152`:

```text
European facial features, portrait of a European man in his mid-thirties with short dark hair and stubble, the same angular hunted face but relaxed here: easy smirk, amber-tinted goggles pushed up on his forehead, layered worn techwear coat, dim black market alley with neon haze behind, dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia of a factory city, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed skin texture, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, low-angle character portrait, moody rim light, shallow depth of field
```

**public/img/chars/aya.webp** — `864x1152`:

```text
European facial features, portrait of a young European female communications operator in her mid-twenties, dark chestnut hair tied back, freckles, wearing a headset with microphone, cautious distant eyes that avoid direct contact, dark simple jacket, sitting in a dim operations room lit by console screens, faint cyan holographic reflections on her face, loneliness in her posture, dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia of a factory city, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed skin texture, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, low-angle character portrait, moody rim light, shallow depth of field
```

**public/img/chars/raiz.webp** — `864x1152`:

```text
East Asian facial features, portrait of a young aristocratic East Asian corporate executive in his mid-thirties, refined elegant features, sleek black hair combed back perfectly, cold calculating dark eyes, immaculate tailored dark high-collar suit with a discreet glowing badge pin, no visible implants, standing in a sterile glass office high above a neon city at night, magenta rim light, composed faint smile that never reaches his eyes, the look of a man who owns the debts of everyone in the room, dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, rain-soaked cyberpunk dystopia of a factory city, muted desaturated palette with sparse cyan and magenta neon accents, volumetric fog, film grain, dramatic chiaroscuro lighting, hyper-detailed skin texture, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, low-angle character portrait, moody rim light, shallow depth of field
```

**public/img/chars/lina.webp** — `864x1152`:

```text
European facial features, portrait of a youthful European woman aged twenty-five, pretty young face with soft rounded features, light brown hair in a practical low ponytail, warm hazel eyes, light freckles across her nose, wearing a worn utility jacket over a knit sweater with a supply tablet strapped to her forearm, standing in a resistance supply depot with metal shelves and ration crates behind her, dark gritty realistic cinematic digital painting, photorealistic detail, heavy atmosphere, cyberpunk dystopia interior, muted desaturated palette with sparse cyan neon accents, volumetric light, film grain, dramatic chiaroscuro lighting, hyper-detailed skin texture, no anime, no cartoon, no stylized illustration, no text, no watermarks, no logos, moody rim light, shallow depth of field
```

**строка 39**:

```text
# 3. Резонансный Охотник (объект «РХ») — европ. лицо, янтарные импланты. refine
```

