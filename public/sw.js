/* Service Worker «Истории Даро» (с41): лечит лаг «установки
   соединения» на GitHub Pages — повторные загрузки отдаются из
   кэша мгновенно, сетевые рывки уходят в фон.

   Стратегии:
   • /_next/static/… (иммутабельные хэши) — cache-first;
   • остальное same-origin GET (страницы, шрифты, sfx, img) —
     stale-while-revalidate: мгновенно из кэша, фоном обновляем;
   • не-GET и cross-origin — мимо св (не трогаем вовсе).

   Границы безопасности:
   • версии кэша по имени; activate чистит чужие кэши;
   • NEVER не перехватываем запросы не-GET (форма подписки и т.п.);
   • при ошибке сети и пустом кэше — отдаём ошибку как обычно. */
const VERSION = "daro-v2"; // п.59 этап 4: bump — ночной пресет в HTML/JS
const STATIC_CACHE = `${VERSION}-static`;
const PAGE_CACHE = `${VERSION}-pages`;

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names.filter((n) => !n.startsWith(VERSION)).map((n) => caches.delete(n))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Иммутабельные хэшированные ассеты Next — cache-first.
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(
      caches.open(STATIC_CACHE).then(async (cache) => {
        const hit = await cache.match(req);
        if (hit) return hit;
        const res = await fetch(req);
        if (res.ok) cache.put(req, res.clone());
        return res;
      })
    );
    return;
  }

  // Всё прочее same-origin — stale-while-revalidate.
  event.respondWith(
    caches.open(PAGE_CACHE).then(async (cache) => {
      const hit = await cache.match(req);
      const network = fetch(req)
        .then((res) => {
          if (res.ok) cache.put(req, res.clone());
          return res;
        })
        .catch(() => hit);
      return hit || network;
    })
  );
});
