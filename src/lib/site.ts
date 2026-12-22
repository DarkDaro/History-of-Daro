/**
 * Центральная конфигурация сайта (SEO).
 * Перед деплоем задай NEXT_PUBLIC_SITE_URL в .env — например:
 *   NEXT_PUBLIC_SITE_URL=https://istoriya-daro.ru
 * Все канонические URL, OG-теги, robots.txt и sitemap.xml берутся отсюда.
 * Хост приводится к нижнему регистру: deploy.yml подставляет
 * github.repository_owner как есть («DarkDaro»), а canonical/og/sitemap
 * должны совпадать посимвольно (аудит 2026-12-12, P2).
 */
function normalizeSiteUrl(raw: string): string {
  try {
    const u = new URL(raw);
    u.host = u.host.toLowerCase();
    return u.toString().replace(/\/+$/, "");
  } catch {
    return raw;
  }
}

export const SITE_URL = normalizeSiteUrl(
  (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, ""),
);

export const SITE_NAME = "История Даро";

export const SITE_DESCRIPTION =
  "Официальный сайт цикла «История Даро»: неонуар и антиутопия в Хи-Мигате 2147 года, городе семи корпораций. Воздух и память продаются, а человек по имени Даро числится на балансе — и вышел из него. Три тома, мир, персонажи, хроники.";
