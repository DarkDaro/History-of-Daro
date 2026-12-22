import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// Для статического экспорта (GitHub Pages) роут должен быть статическим.
export const dynamic = "force-static";

/**
 * robots.txt: https://<домен>/robots.txt
 * Генерируется динамически, чтобы Sitemap всегда указывал
 * на актуальный домен из NEXT_PUBLIC_SITE_URL.
 */
export default function robots(): MetadataRoute.Robots {
  // GitHub Pages project-сайт отдаёт robots.txt с корня хоста:
  // пути в disallow считаются от домена, поэтому /studio нужно
  // с префиксом basePath (/History-of-Daro/studio). Локально/на
  // своём домене basePath пуст — остаётся /studio.
  const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "");
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // /studio — личный терминал автора: noindex-метой + здесь.
        disallow: `${basePath}/studio`,
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
