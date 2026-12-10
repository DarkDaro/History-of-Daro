/* ============================================================
   Каталог звукового пака «Истории Даро» (сессия 22).

   Единственный источник списка для витрины /sounds/: страница
   строит кнопки из этого массива. Пути — относительно public/
   (в клиенте через asset()); названия — русские роли на сайте.
   Полная атрибуция по каждому файлу — public/sfx/CREDITS.md
   (Mixkit, лицензия free commercial, атрибуция не требуется).

   Правка паков: файлы добавлять в PICKS скрипта
   scripts/fetch-sfx-pack.py (сборка), затем сюда (витрина).
   ============================================================ */

export type SfxCat = "ui" | "keys" | "tape" | "amb";

export interface SfxEntry {
  /** путь внутри public/ */
  file: string;
  /** красивое название для витрины */
  title: string;
  /** где звучит на сайте (если играет) */
  note?: string;
  cat: SfxCat;
}

export const SFX_CATS: Record<SfxCat, string> = {
  ui: "Интерфейс · клики и всплывашки",
  keys: "Клавиатура и машинка",
  tape: "Плёнка · перехваты",
  amb: "Атмосфера · машины, дроны, гул",
};

export const SFX_CATALOG: SfxEntry[] = [
  /* — интерфейс — */
  { file: "/sfx/ui/click-interface.wav", title: "Клик интерфейса", note: "навигация, меню", cat: "ui" },
  { file: "/sfx/ui/click-classic.wav", title: "Классический клик", cat: "ui" },
  { file: "/sfx/ui/click-sci-fi.wav", title: "Сай-фай клик", cat: "ui" },
  { file: "/sfx/ui/click-select.mp3", title: "Клик выбора", cat: "ui" },
  { file: "/sfx/ui/select-tech.wav", title: "Техно-выбор", cat: "ui" },
  { file: "/sfx/ui/select-option.mp3", title: "Выбор опции", note: "поиск Ctrl+K", cat: "ui" },
  { file: "/sfx/ui/nav-back.mp3", title: "Смена страницы", note: "переходы разделов", cat: "ui" },
  { file: "/sfx/ui/panel-open.mp3", title: "Панель: открыть", note: "досье, списки", cat: "ui" },
  { file: "/sfx/ui/panel-close.mp3", title: "Панель: закрыть", note: "меню, карты", cat: "ui" },
  { file: "/sfx/ui/panel-expand.wav", title: "Панель: развернуть", cat: "ui" },
  { file: "/sfx/ui/boot-start.mp3", title: "Загрузка системы", note: "старт интерфейса", cat: "ui" },
  { file: "/sfx/ui/confirm-beep.wav", title: "Подтверждение: бип", cat: "ui" },
  { file: "/sfx/ui/confirm-sci-fi.mp3", title: "Подтверждение: сай-фай", cat: "ui" },
  { file: "/sfx/ui/confirm-tone.mp3", title: "Подтверждение: тон", cat: "ui" },
  { file: "/sfx/ui/pop-message.mp3", title: "Всплывашка: сообщение", cat: "ui" },
  { file: "/sfx/ui/pop-alert.wav", title: "Всплывашка: алерт", cat: "ui" },
  { file: "/sfx/ui/pop-dry.wav", title: "Всплывашка: сухой поп", cat: "ui" },
  { file: "/sfx/ui/error-click.mp3", title: "Ошибка: клик", cat: "ui" },
  { file: "/sfx/ui/error-tone.mp3", title: "Ошибка: тон", note: "отказ действия", cat: "ui" },
  { file: "/sfx/ui/error-reject.mp3", title: "Ошибка: отказ", cat: "ui" },
  { file: "/sfx/ui/scan.mp3", title: "Сканирование", cat: "ui" },
  { file: "/sfx/ui/hint.mp3", title: "Подсказка", cat: "ui" },
  { file: "/sfx/ui/hover.wav", title: "Ховер", note: "наведение на элементы", cat: "ui" },
  { file: "/sfx/ui/whoosh.wav", title: "Вжух", note: "переходы, свайпы", cat: "ui" },
  { file: "/sfx/ui/glitch.wav", title: "Глитч", note: "расшифровка досье", cat: "ui" },
  /* — клавиатура и машинка — */
  { file: "/sfx/keys/type-hard.wav", title: "Машинка: жёсткий тик", note: "печать на сайте", cat: "keys" },
  { file: "/sfx/keys/type-soft.wav", title: "Машинка: мягкий тик", note: "печать на сайте", cat: "keys" },
  { file: "/sfx/keys/typing-loop.mp3", title: "Машинка: цикл", cat: "keys" },
  { file: "/sfx/keys/typing-laptop.mp3", title: "Клавиатура ноутбука", cat: "keys" },
  /* — плёнка — */
  { file: "/sfx/tape/tape-rewind.mp3", title: "Перемотка плёнки", cat: "tape" },
  { file: "/sfx/tape/tape-reel.mp3", title: "Катушка: отмотка", cat: "tape" },
  { file: "/sfx/tape/tape-switch.mp3", title: "Переключение кассеты", cat: "tape" },
  { file: "/sfx/tape/tape-stretch.mp3", title: "Растянутая плёнка", cat: "tape" },
  /* — атмосфера — */
  { file: "/sfx/amb/city.mp3", title: "Город: улица", note: "петля главной в Эфире", cat: "amb" },
  { file: "/sfx/amb/machine-hum.mp3", title: "Машина: гул", note: "петля архива", cat: "amb" },
  { file: "/sfx/amb/drone-engine.mp3", title: "Дрон: двигатель", cat: "amb" },
  { file: "/sfx/amb/drone-terror.mp3", title: "Дрон: тревога", cat: "amb" },
  { file: "/sfx/amb/wind-tunnel.mp3", title: "Ветер: туннель", cat: "amb" },
  { file: "/sfx/amb/bass-glitch.mp3", title: "Глитч-бас", cat: "amb" },
  { file: "/sfx/amb/bass-pulse.mp3", title: "Пульс города", cat: "amb" },
  { file: "/sfx/amb/hum-tech.mp3", title: "Техно-гул", cat: "amb" },
  { file: "/sfx/amb/synth-dark.mp3", title: "Тёмный синтезатор", cat: "amb" },
  { file: "/sfx/amb/space-intro.mp3", title: "Космо-интро", cat: "amb" },
  { file: "/sfx/amb/machine-start.mp3", title: "Машина: запуск", cat: "amb" },
  { file: "/sfx/amb/machine-activate.mp3", title: "Машина: активация", cat: "amb" },
  { file: "/sfx/amb/machines-metal.mp3", title: "Металлические машины", cat: "amb" },
  { file: "/sfx/amb/door-metal.mp3", title: "Металлическая дверь", cat: "amb" },
];

export const SFX_TOTAL = SFX_CATALOG.length;
