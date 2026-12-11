/* ============================================================
   Генератор docx-отчётов (сессия 32, tools/).

   Переиспользуемый тул: собирает .docx по конфигу — обложка
   R1 (Deep Sea, палитра DS-1 из design-system) → оглавление
   (римская нумерация) → тело (арабская с 1). Секции задаются
   декларативно блоками: h1/h2/p/pRuns/bullets/table.

   Запуск:  node tools/docx-report/report.js <файл-конфига.cjs>
   Пример:  tools/docx-report/report.js tools/docx-report/example-audio-32.cjs
   Выход:   <name>.docx + <name>.pdf (LibreOffice, если есть) рядом
            с конфигом или в path, указанном в конфиге.

   Зависимости: npm i -D docx (devDependency репозитория);
   после генерации оглавление обновить полями Word (updateFields
   включается автоматически через add_toc_placeholders, см. README).
   ============================================================ */

const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  Header, Footer, PageNumber, NumberFormat, AlignmentType, HeadingLevel,
  WidthType, BorderStyle, ShadingType, TableLayoutType, TableOfContents,
  PageBreak, SectionType,
} = require("docx");
const fs = require("fs");
const path = require("path");

/* ---------- Палитра DS-1 (design-system, design_system.md) ---------- */
const P = {
  bg: "0B1C2C", accent: "529286",
  titleColor: "FFFFFF", subtitleColor: "B0B8C0", metaColor: "90989F", footerColor: "687078",
  headerBg: "529286", headerText: "FFFFFF", innerLine: "BECFCC", surface: "E8ECEB",
  body: "1A1A1A", muted: "555555",
};
const FONT = { ascii: "Calibri", eastAsia: "Microsoft YaHei" };
const NB = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const noBorders = { top: NB, bottom: NB, left: NB, right: NB };
const allNoBorders = { ...noBorders, insideHorizontal: NB, insideVertical: NB };

/* ---------- Раскладка заголовка обложки (из design-system) ---------- */
function splitTitleLines(title, cpl) {
  if (title.length <= cpl) return [title];
  const breakAfter = new Set([..."，。、；：！？", ..." \t-—–·/"]);
  const lines = []; let rem = title;
  while (rem.length > cpl) {
    let br = -1;
    for (let i = cpl; i >= Math.floor(cpl * 0.6); i--) if (i < rem.length && breakAfter.has(rem[i - 1])) { br = i; break; }
    if (br === -1) { const lim = Math.min(rem.length, Math.ceil(cpl * 1.3)); for (let i = cpl + 1; i < lim; i++) if (breakAfter.has(rem[i - 1])) { br = i; break; } }
    if (br === -1) br = cpl;
    lines.push(rem.slice(0, br).trim()); rem = rem.slice(br).trim();
  }
  if (rem) lines.push(rem);
  if (lines.length > 1 && lines[lines.length - 1].length <= 2) { const last = lines.pop(); lines[lines.length - 1] += last; }
  return lines;
}
function calcTitleLayout(title, maxW, prefPt = 40, minPt = 24) {
  const cplOf = (pt) => Math.floor(maxW / (pt * 14)); // кириллица уже CJK
  let pt = prefPt, lines;
  while (pt >= minPt) { const c = cplOf(pt); if (c < 2) { pt -= 2; continue; } lines = splitTitleLines(title, c); if (lines.length <= 3) break; pt -= 2; }
  if (!lines || lines.length > 3) { lines = splitTitleLines(title, cplOf(minPt)); pt = minPt; }
  return { titlePt: pt, titleLines: lines };
}
function calcCoverSpacing(p) {
  const { titleLineCount = 1, titlePt = 36, hasSubtitle = false, hasEnglishLabel = false, metaLineCount = 0, fixedHeight = 800 } = p;
  const usable = 16838 - 1200;
  const content = titleLineCount * (titlePt * 23 + 200) + (hasSubtitle ? 12 * 23 + 600 : 0) +
    (hasEnglishLabel ? 9 * 23 + 600 : 0) + metaLineCount * (10 * 23 + 100) + fixedHeight + 900;
  const rem = Math.max(usable - content, 400);
  const FOOTER_MIN = 800;
  const rawTop = Math.floor(rem * 0.45), rawBottom = Math.floor(rem * 0.45);
  const bottomSpacing = Math.max(rawBottom, FOOTER_MIN);
  const topSpacing = Math.max(rawTop - Math.max(0, FOOTER_MIN - rawBottom), 400);
  return { topSpacing, bottomSpacing };
}

/* ---------- Обложка R1: одна таблица-обёртка 16838, без вложенных ---------- */
function buildCoverR1(config) {
  const padL = 1200, padR = 800;
  const availableWidth = 11906 - padL - padR - 300;
  const { titlePt, titleLines } = calcTitleLayout(config.title, availableWidth, 40, 24);
  const titleSize = titlePt * 2;
  const spacing = calcCoverSpacing({
    titleLineCount: titleLines.length, titlePt,
    hasSubtitle: !!config.subtitle, hasEnglishLabel: !!config.englishLabel,
    metaLineCount: (config.metaLines || []).length, fixedHeight: 400,
  });
  const accentLeft = { style: BorderStyle.SINGLE, size: 8, color: P.accent, space: 12 };
  const children = [];
  children.push(new Paragraph({ spacing: { before: spacing.topSpacing } }));
  if (config.englishLabel) children.push(new Paragraph({
    indent: { left: padL, right: padR }, spacing: { after: 500 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: P.accent, space: 8 } },
    children: [new TextRun({ text: config.englishLabel.split("").join("  "), size: 18, color: P.accent, font: { ascii: "Arial", eastAsia: "SimHei" }, characterSpacing: 40 })],
  }));
  for (let i = 0; i < titleLines.length; i++) children.push(new Paragraph({
    indent: { left: padL },
    spacing: { after: i < titleLines.length - 1 ? 100 : 300, line: Math.ceil(titlePt * 23), lineRule: "atLeast" },
    children: [new TextRun({ text: titleLines[i], size: titleSize, bold: true, color: P.titleColor, font: { eastAsia: "SimHei", ascii: "Arial" } })],
  }));
  if (config.subtitle) children.push(new Paragraph({
    indent: { left: padL }, spacing: { after: 800 },
    children: [new TextRun({ text: config.subtitle, size: 24, color: P.subtitleColor, font: { eastAsia: "Microsoft YaHei", ascii: "Arial" } })],
  }));
  for (const line of (config.metaLines || [])) children.push(new Paragraph({
    indent: { left: padL + 200 }, spacing: { after: 80 }, border: { left: accentLeft },
    children: [new TextRun({ text: line, size: 24, color: P.metaColor, font: { eastAsia: "Microsoft YaHei", ascii: "Arial" } })],
  }));
  children.push(new Paragraph({ spacing: { before: spacing.bottomSpacing } }));
  children.push(new Paragraph({
    indent: { left: padL, right: padR },
    border: { top: { style: BorderStyle.SINGLE, size: 2, color: P.accent, space: 8 } },
    spacing: { before: 200 },
    children: [
      new TextRun({ text: config.footerLeft || "", size: 16, color: P.footerColor, font: { ascii: "Arial" } }),
      new TextRun({ text: "                                        " }),
      new TextRun({ text: config.footerRight || "", size: 16, color: P.footerColor, font: { ascii: "Arial" } }),
    ],
  }));
  return [new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    borders: allNoBorders,
    rows: [new TableRow({
      height: { value: 16838, rule: "exact" },
      children: [new TableCell({ shading: { type: ShadingType.CLEAR, fill: P.bg }, borders: noBorders, children })],
    })],
  })];
}

/* ---------- Блоки тела ---------- */
const cell = (text, opts = {}) => new TableCell({
  children: [new Paragraph({ spacing: { line: 312 }, children: [new TextRun({ text, size: 20, color: opts.hdr ? P.headerText : P.body, bold: !!opts.hdr, font: FONT })] })],
  shading: { type: ShadingType.CLEAR, fill: opts.hdr ? P.headerBg : opts.fill || "FFFFFF" },
  margins: { top: 80, bottom: 80, left: 120, right: 120 },
  width: opts.w ? { size: opts.w, type: WidthType.PERCENTAGE } : undefined,
});
const tbl = (headers, rows, widths) => new Table({
  width: { size: 100, type: WidthType.PERCENTAGE },
  borders: {
    top: { style: BorderStyle.SINGLE, size: 2, color: P.accent },
    bottom: { style: BorderStyle.SINGLE, size: 2, color: P.accent },
    left: NB, right: NB,
    insideHorizontal: { style: BorderStyle.SINGLE, size: 1, color: P.innerLine },
    insideVertical: NB,
  },
  rows: [
    new TableRow({ tableHeader: true, cantSplit: true, children: headers.map((t, i) => cell(t, { hdr: true, w: widths[i] })) }),
    ...rows.map((r, ri) => new TableRow({ cantSplit: true, children: r.map((t, i) => cell(t, { w: widths[i], fill: ri % 2 ? P.surface : "FFFFFF" })) })),
  ],
});

/** Декларативные блоки секций → элементы docx. */
function renderBlocks(blocks) {
  const out = [];
  for (const b of blocks) {
    if (b.t === "h1") out.push(new Paragraph({ heading: HeadingLevel.HEADING_1, spacing: { before: 320, after: 160, line: 312 }, children: [new TextRun({ text: b.x, bold: true, size: 32, color: P.bg, font: FONT })] }));
    else if (b.t === "h2") out.push(new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: 240, after: 120, line: 312 }, children: [new TextRun({ text: b.x, bold: true, size: 26, color: P.bg, font: FONT })] }));
    else if (b.t === "p") out.push(new Paragraph({ alignment: AlignmentType.JUSTIFIED, spacing: { after: 120, line: 312 }, children: [new TextRun({ text: b.x, size: 22, color: P.body, font: FONT })] }));
    else if (b.t === "pRuns") out.push(new Paragraph({ alignment: AlignmentType.JUSTIFIED, spacing: { after: 120, line: 312 }, children: b.x.map(r => new TextRun({ size: 22, color: P.body, font: FONT, ...r })) }));
    else if (b.t === "bullets") for (const item of b.x) out.push(new Paragraph({
      alignment: AlignmentType.LEFT, spacing: { after: 100, line: 312 }, bullet: { level: 0 },
      children: item.lead
        ? [new TextRun({ text: item.lead, bold: true, size: 22, color: P.body, font: FONT }), new TextRun({ text: item.x, size: 22, color: P.body, font: FONT })]
        : [new TextRun({ text: item.x || item, size: 22, color: P.body, font: FONT })],
    }));
    else if (b.t === "table") {
      out.push(new Paragraph({ keepNext: true, spacing: { before: 160, after: 80 }, children: [new TextRun({ text: b.title, bold: true, size: 21, color: P.muted, font: FONT })] }));
      out.push(tbl(b.head, b.rows, b.widths));
    }
    else throw new Error("unknown block type: " + b.t);
  }
  return out;
}

const pageFooter = () => new Footer({
  children: [new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ children: ["Стр. ", PageNumber.CURRENT, " из ", PageNumber.TOTAL_PAGES], size: 18, color: P.muted, font: FONT })],
  })],
});
const pageHeader = (label) => new Header({
  children: [new Paragraph({
    alignment: AlignmentType.RIGHT,
    border: { bottom: { style: BorderStyle.SINGLE, size: 2, color: P.innerLine, space: 4 } },
    children: [new TextRun({ text: label, size: 16, color: P.muted, font: FONT })],
  })],
});

/**
 * config: {
 *   title, subtitle, englishLabel, metaLines[], footerLeft, footerRight,
 *   headerLabel, blocks: [...блоки тела...], out: "путь/файл.docx"
 * }
 */
async function buildReport(config) {
  const pgSize = { width: 11906, height: 16838 };
  const pgMargin = { top: 1417, bottom: 1417, left: 1701, right: 1417 };
  const doc = new Document({
    styles: { default: { document: { run: { font: FONT, size: 22 } } } },
    sections: [
      {
        properties: { page: { size: pgSize, margin: { top: 0, bottom: 0, left: 0, right: 0 } } },
        children: buildCoverR1(config),
      },
      {
        properties: {
          type: SectionType.NEXT_PAGE,
          page: { size: pgSize, margin: pgMargin, pageNumbers: { start: 1, formatType: NumberFormat.UPPER_ROMAN } },
        },
        headers: { default: pageHeader(config.headerLabel || config.title) },
        footers: { default: pageFooter() },
        children: [
          // без Heading-стиля: иначе «Оглавление» индексирует само себя
          new Paragraph({ spacing: { after: 200 }, children: [new TextRun({ text: "Оглавление", bold: true, size: 32, color: P.bg, font: FONT })] }),
          new TableOfContents("Содержание", { hyperlink: true, headingStyleRange: "1-2" }),
          new Paragraph({
            spacing: { before: 200 },
            children: [new TextRun({ text: "Примечание: оглавление построено на полях документа. После правок обновите номера страниц: правый клик по оглавлению — «Обновить поле».", italics: true, size: 18, color: "888888", font: FONT })],
          }),
          // PageBreak не нужен: следующая секция NEXT_PAGE сама начинает страницу
        ],
      },
      {
        properties: {
          type: SectionType.NEXT_PAGE,
          page: { size: pgSize, margin: pgMargin, pageNumbers: { start: 1, formatType: NumberFormat.DECIMAL } },
        },
        headers: { default: pageHeader(config.headerLabel || config.title) },
        footers: { default: pageFooter() },
        children: renderBlocks(config.blocks),
      },
    ],
  });
  const buf = await Packer.toBuffer(doc);
  fs.mkdirSync(path.dirname(config.out), { recursive: true });
  fs.writeFileSync(config.out, buf);
  console.log("OK", config.out, buf.length);
  return config.out;
}

module.exports = { buildReport, P, FONT };

/* CLI: node report.js <config.cjs> — конфиг требует buildReport. */
if (require.main === module) {
  const cfgPath = process.argv[2];
  if (!cfgPath) { console.error("usage: node report.js <config.cjs>"); process.exit(1); }
  const cfg = require(path.resolve(cfgPath));
  if (typeof cfg === "function") void cfg(buildReport);
  else void buildReport(cfg);
}
