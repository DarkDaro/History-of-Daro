/* ============================================================
   ИСТОРИЯ ДАРО — Галерея: арты и кадры.
   Часть канона (B3): правь здесь, content.ts — только ре-экспорт.
   ============================================================ */

import { type Accent, asset } from "./shared";

/** Карточка галереи /gallery: существующий арт из public/ с канон-подписью. */
export interface GalleryItem {
  id: string;
  /** Путь через asset() — работает в обеих сборках (Pages и корень). */
  src: string;
  title: string;
  /** Метка группы: сцена / портрет / обложка. */
  kind: "СЦЕНА" | "ПОРТРЕТ" | "ОБЛОЖКА";
  caption: string;
  accent: Accent;
  /** Свежая запись (арт-пак с74): чип «новое» в сетке и фильтр «Новое». */
  isNew?: boolean;
}

export const GALLERY: GalleryItem[] = [  /* — сцены — */
  {
    id: "art-city",
    src: asset("/covers/hero-city.png"),
    title: "Хи-Мигата",
    kind: "СЦЕНА",
    caption:
      "Город-завод «Хи-Гамы»: купола, промышленные ярусы и вечный фильтрованный дождь с привкусом озона.",
    accent: "cyan",
  },
  {
    id: "art-world",
    src: asset("/img/scenes/world.webp"),
    title: "Мир под куполами",
    kind: "СЦЕНА",
    caption:
      "Мир не разрушен — он обслуживается: воздух, вода и даже дождь идут через счётчики.",
    accent: "cyan",
  },
  {
    id: "art-implants",
    src: asset("/img/scenes/implants.webp"),
    title: "Импланты «Синтеза»",
    kind: "СЦЕНА",
    caption:
      "«Синтез» продаёт человеку его же тело в рассрочку: память, эмоции, рефлексы — по подписке.",
    accent: "magenta",
  },
  {
    id: "art-armory",
    src: asset("/img/scenes/armory.webp"),
    title: "Арсенал «Бергинатора»",
    kind: "СЦЕНА",
    caption:
      "Дроны, стражи и прототипы «Карателей»: для дирекции война — плановая единица отчётности.",
    accent: "amber",
  },
  {
    id: "art-story",
    src: asset("/img/scenes/story.webp"),
    title: "Хроника Перелома",
    kind: "СЦЕНА",
    caption:
      "Перепись населения не проводилась с момента Перелома: реестр не считает людьми тех, кого не считает.",
    accent: "magenta",
  },
  {
    id: "art-pobeg",
    src: asset("/img/scenes/pobeg.webp"),
    title: "Побег объекта «РХ»",
    kind: "СЦЕНА",
    caption:
      "Сирены, красный свет и шесть кибернетов на пересечении коридора. Объект «РХ» впервые сам решает, кого убивать.",
    accent: "amber",
  },
  {
    id: "art-scene-alley",
    src: asset("/img/scenes/scene-alley.webp"),
    title: "Переулок нижних ярусов",
    kind: "СЦЕНА",
    caption:
      "Неон здесь не выключают: вывески работают даже когда квартал глохнет от сбоя. Дождь смывает афиши, но не цены.",
    accent: "magenta",
  },
  {
    id: "art-scene-domes",
    src: asset("/img/scenes/scene-domes.webp"),
    title: "Купол над ярусами",
    kind: "СЦЕНА",
    caption:
      "Город виден со стороны только одному типу наблюдателей — тем, кому не нужен пропуск обратно. Купол держит воздух и не выпускает лишних.",
    accent: "cyan",
  },
  {
    id: "art-scene-wasteland",
    src: asset("/img/scenes/scene-wasteland.webp"),
    title: "Пустошь за периметром",
    kind: "СЦЕНА",
    caption:
      "За купольным периметром не тишина: ветер, ржавые мачты ретрансляторов и чужие сигналы на краю диапазона.",
    accent: "amber",
  },
  {
    id: "art-scene-tunnel",
    src: asset("/img/scenes/scene-tunnel.webp"),
    title: "Служебный туннель",
    kind: "СЦЕНА",
    caption:
      "Аварийное освещение технического яруса. Сюда не доходят патрули, но доходит дождевая вода — и она идёт без счётчика.",
    accent: "cyan",
  },
  {
    id: "art-scene-terminal",
    src: asset("/img/scenes/scene-terminal.webp"),
    title: "Перехват",
    kind: "СЦЕНА",
    caption:
      "Чужой терминал на середине расшифровки: половина строк — мусор, половина — слишком похожа на правду.",
    accent: "magenta",
  },
  {
    id: "art-scene-dossier",
    src: asset("/img/scenes/scene-dossier.webp"),
    title: "Архив личных дел",
    kind: "СЦЕНА",
    caption:
      "Хранилище досье сопротивления: каждое дело — человек, которого реестр исключил. Пустой слот в среднем ряду — место, которое держат для нового файла.",
    accent: "cyan",
  },
  {
    id: "art-scene-council",
    src: asset("/img/scenes/scene-council.webp"),
    title: "Зал совета семи",
    kind: "СЦЕНА",
    caption:
      "Стол, за которым решают цену воздуха. Голограммы города встают из столешницы — город как отчёт, жители как графа расходов.",
    accent: "magenta",
  },
  {
    id: "art-scene-grid",
    src: asset("/img/scenes/scene-grid.webp"),
    title: "Тактический стол «Периметра»",
    kind: "СЦЕНА",
    caption:
      "Реконструкция города на столе разведки: каркас купола, маршруты патрулей, метки объектов. Схема собирается из украденных данных — и потому приблизительная.",
    accent: "cyan",
  },
  {
    id: "art-scene-kotel",
    src: asset("/img/scenes/scene-kotel.webp"),
    title: "Рынок «Котёл»",
    kind: "СЦЕНА",
    caption:
      "Чёрный рынок в Доках — единственное место, где не проверяют гражданский код. Импланты здесь сняты с ещё живых людей: продавец показывает сертификат, а не историю донора.",
    accent: "magenta",
  },
  {
    id: "art-scene-cleaners",
    src: asset("/img/scenes/scene-cleaners.webp"),
    title: "Сектора «Чистильщиков»",
    kind: "СЦЕНА",
    caption:
      "Банда со своим уставом и своим промыслом: охота на киборгов и вырезанное железо на продажу. Город считает их симптомом, а не причиной.",
    accent: "amber",
  },
  {
    id: "art-scene-hunter",
    src: asset("/img/scenes/scene-hunter.webp"),
    title: "Охотник на краю крыши",
    kind: "СЦЕНА",
    caption:
      "Объект «РХ»: телекинетический резонанс того же класса, что у Даро. Дождь вокруг него сгибается — приборы консорциума списывают это на турбулентность.",
    accent: "cyan",
  },
  {
    id: "art-scene-perimeter",
    src: asset("/img/scenes/scene-perimeter.webp"),
    title: "База «Периметр Зеро»",
    kind: "СЦЕНА",
    caption:
      "Заброшенная станция под верхними ярусами: серверы на перебоях, украденный щит и люди, которых реестр не считает. Пока горит хотя бы один терминал — учёт ведётся.",
    accent: "cyan",
  },
  {
    id: "art-scene-technodominus",
    src: asset("/img/scenes/scene-technodominus.webp"),
    title: "Шпиль Технодоминуса",
    kind: "СЦЕНА",
    caption:
      "Корпорация, контролирующая сеть, вычисления и небо. Стерильные залы и голограммы вместо грохота: Технодоминус не подавляет — переигрывает.",
    accent: "magenta",
  },
  {
    id: "art-scene-dominator",
    src: asset("/img/scenes/scene-dominator.webp"),
    title: "Проект «Доминатор»",
    kind: "СЦЕНА",
    caption:
      "Орбитальная система Скорпиона, способная подчинить или уничтожить всех. Город сверху виден как схема — потому даже корпорации пересчитывают союзников.",
    accent: "amber",
  },
  {
    id: "art-scene-lab",
    src: asset("/img/scenes/scene-lab.webp"),
    title: "Лаборатория «Синтеза»",
    kind: "СЦЕНА",
    caption:
      "Корпорация продаёт человеку его же тело в рассрочку. Танки с подсветкой — каталог: то, что плавает внутри, ещё числится товаром.",
    accent: "magenta",
  },
  {
    id: "art-scene-conveyor",
    src: asset("/img/scenes/scene-conveyor.webp"),
    title: "Цех утилизации",
    kind: "СЦЕНА",
    caption:
      "Механические руки сортируют то, что город снял с людей. Официально — «оптимизация персонала»: система не считает нужным другое слово.",
    accent: "amber",
  },
  {
    id: "art-scene-skybridge",
    src: asset("/img/scenes/scene-skybridge.webp"),
    title: "Эстакада между ярусами",
    kind: "СЦЕНА",
    caption:
      "Транспортный поток верхних ярусов идёт по расписанию даже в дождь. Пешеходная галерея ниже — для тех, чей тариф не включает небо.",
    accent: "cyan",
  },
  /* — с74: арт-пак свежего канона — */
  {
    id: "art-impulse",
    src: asset("/img/scenes/scene-impulse.webp"),
    title: "Импульсный скачок",
    kind: "СЦЕНА",
    isNew: true,
    caption:
      "Сверхскорость на боевых имплантах: дождь раскалывается полосами, красное свечение оптики остаётся штриховой линией. Лимит не обозначен — организм покажет.",
    accent: "cyan",
  },
  {
    id: "art-eclipse",
    src: asset("/img/scenes/scene-eclipse.webp"),
    title: "Проект «Эклипс»",
    kind: "СЦЕНА",
    isNew: true,
    caption:
      "Оцифрованное сознание и передовая биомеханика: когда обычные войска проваливали задачи, армия машин получила единицу, которую почти не видно. Активация — после длительного резерва.",
    accent: "magenta",
  },
  {
    id: "art-voskhod",
    src: asset("/img/scenes/scene-voskhod.webp"),
    title: "Проект «Восход»",
    kind: "СЦЕНА",
    isNew: true,
    caption:
      "Ряды крио-капсул и один распахнутый каркас: номер «7531» на ошейнике — единственное, что реестр признаёт своим. Официально она числилась списанной; фактически — жива.",
    accent: "amber",
  },
  {
    id: "art-kira",
    src: asset("/img/scenes/scene-kira.webp"),
    title: "Кира Найтс · до",
    kind: "СЦЕНА",
    isNew: true,
    caption:
      "Воспоминание Роберта — редкий кадр, где палитра цикла ломается: «Я знал её. Она смеялась. Машины не смеются».",
    accent: "amber",
  },
  {
    id: "art-signal",
    src: asset("/img/scenes/scene-signal.webp"),
    title: "«Следите за сигналом»",
    kind: "СЦЕНА",
    isNew: true,
    caption:
      "Фраза Лины из вещания после штурма: сигнал есть — мы живы, сигнал пропал — приходите сами. На чёрных узлах её повторяют те, кто базы не видел никогда.",
    accent: "cyan",
  },
  {
    id: "art-vibroblades",
    src: asset("/img/gallery/weapon-vibroblades.webp"),
    title: "Виброклинки Келла",
    kind: "СЦЕНА",
    isNew: true,
    caption:
      "Пара клинков, вживлённых в предплечья: кромка — едва видимое дрожание. Почерк тот же, что в войсках Хи-Гамы: тихо, быстро, до прибытия служб.",
    accent: "magenta",
  },
  {
    id: "art-iskra",
    src: asset("/img/gallery/project-iskra.webp"),
    title: "«Искра»",
    kind: "СЦЕНА",
    isNew: true,
    caption:
      "Боевой андроид нового поколения — проект Скорпиона на наработках «Генезиса»: модули самовосстановления, плазменные резаки и лицо, которое почти человеческое. Прототип готов, идёт тестирование.",
    accent: "amber",
  },
  {
    id: "art-gigant",
    src: asset("/img/gallery/project-gigant.webp"),
    title: "«Стальной Гигант»",
    kind: "СЦЕНА",
    isNew: true,
    caption:
      "Гигантская машина в чёрном хроме с красными глазами-сканерами — замороженный проект Скорпиона. Строка реестра когда-то склеила его с «Искрой»; записи разведены, обе сохранены.",
    accent: "amber",
  },
  {
    id: "art-club-lounge",
    src: asset("/img/gallery/club-lounge.webp"),
    title: "Клуб «История Даро»",
    kind: "СЦЕНА",
    isNew: true,
    caption:
      "Терминал с лентой вопросов, тёплый свет и дождь за окном: клуб пускает и бесплатных — считать это можно как «нулевую строку реестра».",
    accent: "cyan",
  },
  {
    id: "art-studio-desk",
    src: asset("/img/gallery/studio-desk.webp"),
    title: "Студия автора",
    kind: "СЦЕНА",
    isNew: true,
    caption:
      "Ночные правки, рукописи и нити на доске: студия автора — место, где канон пишется до того, как попадёт в файлы сайта.",
    accent: "amber",
  },
  /* — арт-пак «тёмный реализм» (с55): сцены — */
  {
    id: "art-dark-megapolis",
    src: asset("/img/gallery/megapolis-dark.webp"),
    title: "Хи-Мигата под куполами",
    kind: "СЦЕНА",
    caption:
      "Город-завод ночью: ярусы за ярусами, дым в оранжереях фильтров и прожекты патрулей вместо звёзд.",
    accent: "cyan",
  },
  {
    id: "art-dark-higama",
    src: asset("/img/gallery/higama-towers.webp"),
    title: "Башни «Хи-Гамы»",
    kind: "СЦЕНА",
    caption:
      "Реакторы в основании, кабели между шпилями, маджента тревожных маяков. Город носит её имя — это подпись владельца.",
    accent: "magenta",
  },
  {
    id: "art-dark-kotel",
    src: asset("/img/gallery/location-kotel.webp"),
    title: "Доки «Котёл»",
    kind: "СЦЕНА",
    caption:
      "Контейнеры, пар из решёток и торговцы, у которых сертификат есть, а история донора — нет.",
    accent: "amber",
  },
  {
    id: "art-dark-hovercar",
    src: asset("/img/gallery/hovercar.webp"),
    title: "Ховеркар верхних ярусов",
    kind: "СЦЕНА",
    caption:
      "Транспорт идёт по расписанию даже в дождь — для тех, чей тариф включает небо.",
    accent: "cyan",
  },
  {
    id: "art-dark-drones",
    src: asset("/img/gallery/drones.webp"),
    title: "Патруль дронов",
    kind: "СЦЕНА",
    caption:
      "Порядок в куполах держат не договоры, а патрули дронов и армия машин.",
    accent: "magenta",
  },
  {
    id: "art-dark-karatel",
    src: asset("/img/gallery/karatel-machine.webp"),
    title: "«Каратель»",
    kind: "СЦЕНА",
    caption:
      "Машина высотой с дом, рассчитанная на осаду базы. Все три прототипа вышли из второй ночи в виде металлолома.",
    accent: "amber",
  },
  {
    id: "art-dark-strazh",
    src: asset("/img/gallery/mech-strazh.webp"),
    title: "«Тяжёлый страж»",
    kind: "СЦЕНА",
    caption:
      "Шагающая платформа идёт следом за дронами, чтобы добить то, что уцелело. Если импульс успели — она превращается в груду.",
    accent: "amber",
  },
  {
    id: "art-dark-synthetics",
    src: asset("/img/gallery/synthetics.webp"),
    title: "Синтетики «Синтеза»",
    kind: "СЦЕНА",
    caption:
      "Одинаковые спокойные лица и швы на коже: каталог, в котором то, что дышит, ещё числится товаром.",
    accent: "magenta",
  },
  {
    id: "art-dark-cybernet",
    src: asset("/img/gallery/cybernet-enforcers.webp"),
    title: "Кибернеты корпораций",
    kind: "СЦЕНА",
    caption:
      "Безликие шлемы, оптические щели, щиты: порядок внутри куполов — это они. Сотрудники, а не жители.",
    accent: "cyan",
  },
  {
    id: "art-dark-implants",
    src: asset("/img/gallery/implants.webp"),
    title: "Импланты вне реестра",
    kind: "СЦЕНА",
    caption:
      "Мнемокассета, «третий глаз», каркас позвоночника — хром и углеволокно в холодном свете операционной.",
    accent: "cyan",
  },
  {
    id: "art-dark-weapons",
    src: asset("/img/gallery/weapons.webp"),
    title: "Стена арсенала",
    kind: "СЦЕНА",
    caption:
      "Катана с едва заметной кромкой, излучатель «Глушь», «Стропа» — поцарапанный металл и промасленная ткань.",
    accent: "amber",
  },
  {
    id: "art-predator",
    src: asset("/img/gallery/weapon-predator.webp"),
    title: "Лук «Хищник-М»",
    kind: "СЦЕНА",
    caption:
      "Блочный лук Лины на основе электромагнитного ускорителя: болты, ограниченный боезапас и честная уязвимость к ЭМИ. Тёплая лампа мастерской — единственный мягкий кадр в этом каталоге.",
    accent: "magenta",
  },
  {
    id: "art-glush",
    src: asset("/img/gallery/weapon-glush.webp"),
    title: "ЭМИ-излучатель «Глушь»",
    kind: "СЦЕНА",
    caption:
      "Главный козырь сопротивления: один импульс глушит дронов, стражей и электронику корпораций. Подпись в паспорте устройства — Кайдзо; с фрагментом Искина у козыря появился срок.",
    accent: "cyan",
  },
  {
    id: "art-dark-iskin",
    src: asset("/img/gallery/artefact-iskin.webp"),
    title: "Фрагмент Искина",
    kind: "СЦЕНА",
    caption:
      "Треснувшее ядро на чёрной ткани: цепи внутри ещё светят и медленно гаснут. Артефакт, за которым охотятся все.",
    accent: "magenta",
  },
  /* — проекты и техника, догенерация с68 — */
  {
    id: "art-avangard",
    src: asset("/img/gallery/cruiser-avangard.webp"),
    title: "Крейсер «Авангард»",
    kind: "СЦЕНА",
    caption:
      "Флагман Технодоминуса: тюрьма-лаборатория в небе над городом. На его борту Райз заключил с Даро сделку, о которой тот молчит даже со своими.",
    accent: "magenta",
  },
  {
    id: "art-citadel-gamma",
    src: asset("/img/gallery/citadel-gamma.webp"),
    title: "«Цитадель-Гамма»",
    kind: "СЦЕНА",
    caption:
      "Проект Скорпиона: многослойные энергощиты, автоматические турели и штаб-тюрьма в сердце Хи-Мигаты. Управление городом задумано отсюда.",
    accent: "amber",
  },
  {
    id: "art-reactor-5000",
    src: asset("/img/gallery/reactor-5000.webp"),
    title: "«Реактор 5000»",
    kind: "СЦЕНА",
    caption:
      "Энергия для армад машин Скорпиона и «Хи-Гамы». Статус — в разработке: пока реактор не выйдет на режим, армады остаются машинами, а не приговором.",
    accent: "amber",
  },
  /* — портреты — */
  {
    id: "art-dark-daro",
    src: asset("/img/gallery/daro-portrait.webp"),
    title: "Даро · тёмный портрет",
    kind: "ПОРТРЕТ",
    caption:
      "Катана, дождь и тень, которая двигается сама. Граница между ними тоньше с каждым боем.",
    accent: "cyan",
  },
  {
    id: "art-dark-lina",
    src: asset("/img/gallery/lina-portrait.webp"),
    title: "Лина · тёмный портрет",
    kind: "ПОРТРЕТ",
    caption:
      "Командование взялось не по желанию — по остаточному принципу. «Кто-то должен вести. Лучше я, чем очередь из корпорации».",
    accent: "magenta",
  },
  {
    id: "art-dark-nemezida",
    src: asset("/img/gallery/nemezida-portrait.webp"),
    title: "Немезида · тёмный портрет",
    kind: "ПОРТРЕТ",
    caption:
      "Машина, из которой сделали охотницу на её бывших союзников. Память отнята — но не стёрта до конца.",
    accent: "magenta",
  },
  {
    id: "art-dark-ohotnik",
    src: asset("/img/gallery/ohotnik-portrait.webp"),
    title: "Резонансный Охотник · тёмный портрет",
    kind: "ПОРТРЕТ",
    caption:
      "Янтарные линии имплантов на шее и виске. Из всего прошлого — два осколка: имя Алексей и чужое «Даро» в голове.",
    accent: "amber",
  },
  {
    id: "art-hugo",
    src: asset("/img/chars/hugo.webp"),
    title: "Хьюго · вне реестров",
    kind: "ПОРТРЕТ",
    caption:
      "То же тело — другая запись. Под именем Хьюго объект «РХ» живёт вне схем: улыбка открытым лицом, которым у Охотника и не пахнет. Появляется там, где его не ждали.",
    accent: "amber",
  },
  {
    id: "art-dark-skorpion",
    src: asset("/img/gallery/skorpion-portrait.webp"),
    title: "Лорд Скорпион",
    kind: "ПОРТРЕТ",
    caption:
      "Хром на челюсти и холодный взгляд из индустриального тронного зала: давление открытой силой — его половина власти.",
    accent: "magenta",
  },
  {
    id: "art-aya",
    src: asset("/img/chars/aya.webp"),
    title: "Айя",
    kind: "ПОРТРЕТ",
    caption: "«Если меня можно любить просто так — покажите инструкции».",
    accent: "cyan",
  },
  {
    id: "art-jack",
    src: asset("/img/chars/jack.webp"),
    title: "Джек",
    kind: "ПОРТРЕТ",
    caption: "«Он нас спас. Вопрос — чего это стоило ему».",
    accent: "cyan",
  },
  {
    id: "art-raiz",
    src: asset("/img/chars/raiz.webp"),
    title: "Сандерс Райз",
    kind: "ПОРТРЕТ",
    caption: "«Я не ваш союзник. Я враг моего врага. Пока».",
    accent: "magenta",
  },
  {
    id: "art-berginator",
    src: asset("/img/chars/berginator.webp"),
    title: "Бергинатор",
    kind: "ПОРТРЕТ",
    caption: "«Это не война. Это плановая операция».",
    accent: "amber",
  },
  {
    id: "art-darkdarus",
    src: asset("/img/chars/darkdarus.webp"),
    title: "Даркдарус",
    kind: "ПОРТРЕТ",
    caption: "Безликая тень в фиолетовой бездне: края расплываются, как дым. «Ты звал меня всю жизнь. Не останавливайся на середине».",
    accent: "magenta",
  },
  {
    id: "art-raiden",
    src: asset("/img/chars/raiden.webp"),
    title: "Райден · портрет",
    kind: "ПОРТРЕТ",
    caption:
      "Катана «Ветер 9» ручной работы и голоса прошлого: киборг «Генезиса», который сломался об приказ уничтожить мирных — и сбежал.",
    accent: "cyan",
  },
  {
    id: "art-nazar",
    src: asset("/img/chars/skorpion.webp"),
    title: "Назар · портрет",
    kind: "ПОРТРЕТ",
    caption:
      "Молчаливый, тяжёлый на подъём, надёжный в обороне: когда база готовится к штурму Скорпиона, самый опасный сектор держит он.",
    accent: "cyan",
  },
  {
    id: "art-sena",
    src: asset("/img/chars/lina.webp"),
    title: "Сена · портрет",
    kind: "ПОРТРЕТ",
    caption:
      "Склады, журналы и неудобные вопросы: база выжила потому, что кто-то считает. «Я не спорю. Я считаю. Числа не спорят».",
    accent: "cyan",
  },
  {
    id: "art-konrad",
    src: asset("/img/chars/konrad.webp"),
    title: "Конрад · портрет",
    kind: "ПОРТРЕТ",
    caption:
      "Дружелюбный мастер «Периметра Зеро»: в его мастерской рельсотроны, плазменные пушки и генератор щита — всё, что стреляет и защищает, чинится и рождается заново.",
    accent: "amber",
  },
  {
    id: "art-robert",
    src: asset("/img/chars/robert.webp"),
    title: "Роберт · портрет",
    kind: "ПОРТРЕТ",
    caption:
      "Человек, который знал Киру Найтс до Скорпиона. «Я знал её. Она смеялась. Машины не смеются».",
    accent: "cyan",
  },
  {
    id: "art-vins",
    src: asset("/img/chars/vins.webp"),
    title: "Винс · портрет",
    kind: "ПОРТРЕТ",
    caption:
      "Слишком часто исчезает и слишком хорошо заметает следы. Файл открыт: следствие продолжается.",
    accent: "cyan",
  },
  {
    id: "art-maksimus",
    src: asset("/img/chars/maksimus.webp"),
    title: "Максимус · портрет",
    kind: "ПОРТРЕТ",
    caption:
      "Погиб, прикрывая отход команды. «Уходите. Я прикрою. Я успею». Оружие пережило хозяина и продолжает службу.",
    accent: "cyan",
  },
  {
    id: "art-utilizator",
    src: asset("/img/chars/utilizator.webp"),
    title: "Утилизатор · портрет",
    kind: "ПОРТРЕТ",
    caption:
      "Наёмник без единого импланта: нельзя считать, взломать или перепрошить. Тёмный плащ, маска, только глаза.",
    accent: "amber",
  },
  {
    id: "art-kell",
    src: asset("/img/chars/kell.webp"),
    title: "Келл · тёмный портрет",
    kind: "ПОРТРЕТ",
    isNew: true,
    caption:
      "Капюшон, броня с сервоприводами и красное свечение оптики: свидетели вспоминают только свет глаз. Заказчик подтверждён — Лорд Скорпион. Файл открыт: наблюдение продолжается.",
    accent: "magenta",
  },
  {
    id: "art-ohotnik-early",
    src: asset("/img/chars/ohotnik.webp"),
    title: "Келл · ранний кадр (архив)",
    kind: "ПОРТРЕТ",
    isNew: true,
    caption:
      "Первый кадр записи агента до персонализации (с60–с70): сняли до того, как дело свели с открытым файлом «Келл» — только после этого у карточки в кодексе появился капюшон и красная оптика. История правок — часть архива: арты не удалять.",
    accent: "amber",
  },
  {
    id: "art-elaine",
    src: asset("/img/gallery/elaine-portrait.webp"),
    title: "Элайн · тёмный портрет",
    kind: "ПОРТРЕТ",
    isNew: true,
    caption:
      "Одна половина кадра — стерильный свет корпорации, вторая — неон нижних ярусов: вопрос «сопротивление или Технодоминус» в файле оставлен без ответа. Лояльность: строка изъята.",
    accent: "amber",
  },
  {
    id: "art-anna",
    src: asset("/img/gallery/anna-portrait.webp"),
    title: "Анна · тёмный портрет",
    kind: "ПОРТРЕТ",
    isNew: true,
    caption:
      "Ошейник «7531» — единственная строка, которую реестр признаёт своим. Чтение мыслей не отключается никогда; говорит тихо, шёпотом, обрывками. Файл закрыт. Пока.",
    accent: "amber",
  },
  /* — обложки — */
  {
    id: "art-tom-1",
    src: asset("/covers/book1.png"),
    title: "Том I · Красный сдвиг",
    kind: "ОБЛОЖКА",
    caption:
      "В Хи-Мигате у всякой силы есть владелец. Телекинез Даро не принадлежит никому — и потому он опаснее любого оружия.",
    accent: "cyan",
  },
  {
    id: "art-tom-2",
    src: asset("/covers/book2.png"),
    title: "Том II · Стеклянные небеса",
    kind: "ОБЛОЖКА",
    caption:
      "Плен на «Авангарде» закончился сделкой, о которой Даро молчит. А молчание в Хи-Мигате дороже слов.",
    accent: "magenta",
  },
  {
    id: "art-tom-3",
    src: asset("/covers/book3.png"),
    title: "Том III · Пепел и неон",
    kind: "ОБЛОЖКА",
    caption:
      "Финальный том — о том, сколько человеческого остаётся в человеке, когда всё остальное отнято.",
    accent: "amber",
  },
];
