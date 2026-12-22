import { BOOKS, CHRONICLES, EXCERPTS } from "@/lib/content";
import { SITE_URL, SITE_NAME, SITE_DESCRIPTION } from "@/lib/site";
import type { Book } from "@/content/books";
import type { Chronicle } from "@/content/chronicles";
import type { Excerpt } from "@/content/excerpts";

// Для статического экспорта (GitHub Pages) роут должен быть статическим:
// при npm run build:static файл feed.xml появится в out/.
export const dynamic = "force-static";

/** Экранирование спецсимволов XML. */
function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/* RSS-поля, зависящие от данных контента (с56): pubDate и enclosure
   выводятся ТОЛЬКО когда в записи заполнены published / audioUrl.
   Время сборки в pubDate подставлять нельзя (аудит §10.5): все items
   получали бы одну дату и перетасовывались при каждом деплое. */
const AUDIO_MIME: Record<string, string> = {
  mp3: "audio/mpeg",
  ogg: "audio/ogg",
  oga: "audio/ogg",
  m4a: "audio/mp4",
  wav: "audio/wav",
};

function itemExtras(
  item: Pick<Book | Chronicle | Excerpt, "published" | "audioUrl" | "audioBytes">
): string {
  let out = "";
  if (item.published) {
    const d = new Date(`${item.published}T00:00:00Z`);
    if (!Number.isNaN(d.getTime())) out += `      <pubDate>${d.toUTCString()}</pubDate>\n`;
  }
  if (item.audioUrl) {
    const ext = item.audioUrl.split("?")[0].split(".").pop()?.toLowerCase() ?? "mp3";
    const type = AUDIO_MIME[ext] ?? "audio/mpeg";
    const len = typeof item.audioBytes === "number" && item.audioBytes > 0 ? item.audioBytes : 0;
    out += `      <enclosure url="${esc(item.audioUrl)}" length="${len}" type="${type}" />\n`;
  }
  return out;
}

/**
 * RSS-лента: https://<домен>/feed.xml
 * Только фактология — выходы фрагментов (анонсы: том, название,
 * статус, подводка — без художественного текста), статусы томов
 * и расшифрованные хроники.
 */
export function GET(): Response {
  const built = new Date().toUTCString();

  const bookItems = BOOKS.map(
    (b) => `    <item>
      <title>${esc(`${b.volume}: «${b.title}» — ${b.status}`)}</title>
      <link>${SITE_URL}/books/${b.slug}</link>
      <guid isPermaLink="true">${SITE_URL}/books/${b.slug}</guid>
      <description>${esc(b.logline)}</description>
${itemExtras(b)}    </item>`
  );

  const excerptItems = EXCERPTS.map((e) => {
    const b = BOOKS.find((x) => x.slug === e.bookSlug);
    const title = `Фрагмент · ${b ? b.volume : "цикл"}: «${e.title}» — ${e.status}`;
    return `    <item>
      <title>${esc(title)}</title>
      <link>${SITE_URL}/excerpts/${e.slug}</link>
      <guid isPermaLink="true">${SITE_URL}/excerpts/${e.slug}</guid>
      <description>${esc(e.lead)}</description>
${itemExtras(e)}    </item>`;
  });

  const chronicleItems = CHRONICLES.map(
    (c) => `    <item>
      <title>${esc(`Хроника: «${c.title}» — ${c.status}`)}</title>
      <link>${SITE_URL}/chronicles/${c.slug}</link>
      <guid isPermaLink="true">${SITE_URL}/chronicles/${c.slug}</guid>
      <description>${esc(c.lead)}</description>
${itemExtras(c)}    </item>`
  );

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(SITE_NAME)} — цикл романов</title>
    <link>${SITE_URL}</link>
    <description>${esc(SITE_DESCRIPTION)}</description>
    <language>ru</language>
    <lastBuildDate>${built}</lastBuildDate>
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml" />
${[...excerptItems, ...bookItems, ...chronicleItems].join("\n")}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
