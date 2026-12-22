# docx-report — генератор отчётов .docx

Переиспользуемый тул: собирает отчёт по декларативному конфигу.
Появился на сессии 32 (аудит звукового движка) — чтобы следующий
отчёт не писать с нуля.

## Структура отчёта

1. Обложка — рецепт R1 (палитра DS-1 Deep Sea), одна таблица-обёртка
   16838 twips без вложенных таблиц (правило design-system: без
   `allNoBorders` MS Office считает высоту с запасом и даёт пустую
   страницу 2).
2. Оглавление — своя секция, римская нумерация страниц; заголовок
   «Оглавление» намеренно без Heading-стиля (иначе индексирует само
   себя). PageBreak после TOC не ставится — следующая секция
   NEXT_PAGE сама начинает страницу (двойной разрыв = пустой лист).
3. Тело — арабская нумерация с 1, блоки задаются в конфиге.

## Использование

```bash
npm i -D docx                       # если ещё нет (devDependency)
node tools/docx-report/report.js tools/docx-report/example-audio-32.cjs
```

Конфиг (`module.exports = {...}`) или функция
`(buildReport) => buildReport({...})`:

```cjs
module.exports = {
  title: "Заголовок отчёта",           // обложка R1, авто-размер и переносы
  subtitle: "Подзаголовок",
  englishLabel: "REPORT",
  metaLines: ["Сессия 33 · 09.12.2026", "Коммит abc1234"],
  footerLeft: "История Даро", footerRight: "2026",
  headerLabel: "колонтитул тела",
  out: "download/report.docx",
  blocks: [
    { t: "h1", x: "1. Раздел" },
    { t: "h2", x: "1.1. Подраздел" },
    { t: "p", x: "Абзац." },
    { t: "pRuns", x: [{ text: "жирный ", bold: true }, { text: "обычный" }] },
    { t: "bullets", x: [{ lead: "Термин", x: " — пояснение" }, "просто пункт"] },
    { t: "table", title: "Таблица 1. ...", head: ["A", "B"], rows: [["1", "2"]], widths: [50, 50] },
  ],
};
```

## После генерации

- Оглавление: `updateFields` включается в Word автоматически при
  первом открытии; для LibreOffice/WPS — правый клик по оглавлению →
  «Обновить поле». Скрипт `skills/docx/scripts/add_toc_placeholders.py`
  (вне репозитория, см. skill docx) может вшить заглушки.
- Самопроверка: `postcheck.py` (blank pages, отступы, таблицы, TOC).
- Визуальная проверка: `soffice --headless --convert-to pdf` +
  `pdftoppm -r 60 -jpeg` и просмотр страниц.
