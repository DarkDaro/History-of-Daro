/* Service Worker «Истории Даро» (с41): лечит лаг «установки
   соединения» на GitHub Pages — повторные загрузки отдаются из
   кэша мгновенно, сетевые рывки уходят в фон.

   Стратегии (аудит 2026-12-12, P1 — stale HTML после деплоя):
   • /_next/static/… (иммутабельные хэши) — cache-first;
   • навигация (HTML) и RSC-запросы (?_rsc) — network-first с
     таймаутом: свежий документ важнее мгновенности, при медленной
     сети/оффлайне — фолбэк на кэш;
   • остальное same-origin GET (шрифты, sfx, img) —
     stale-while-revalidate: мгновенно из кэша, фоном обновляем;
   • не-GET и cross-origin — мимо св (не трогаем вовсе).

   Границы безопасности:
   • версии кэша по имени; activate чистит ВСЕ чужие кэши (точное
     сравнение имён, а не префикс: daro-v20 при daro-v2 пережил бы
     префиксную чистку);
   • NEVER не перехватываем запросы не-GET (форма подписки и т.п.);
   • при ошибке сети и пустом кэше — отдаём ошибку как обычно. */
const VERSION = "daro-v7"; // bump: с77 — замена 7 артов с74 под теми же именами (scene-kira, scene-eclipse, scene-signal, anna-portrait, weapon-vibroblades, project-iskra, club-lounge)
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
        names
          .filter((n) => n !== STATIC_CACHE && n !== PAGE_CACHE)
          .map((n) => caches.delete(n))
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

  // Навигация (HTML) и RSC-запросы — network-first с таймаутом
  // (аудит 2026-12-12, P1: stale-страницы между деплоями). Свежий
  // документ важнее мгновенности; при медленной сети — кэш, при
  // оффлайне — кэш, при пустом кэше — дожидаемся сеть как обычно.
  if (req.mode === "navigate" || url.searchParams.has("_rsc")) {
    event.respondWith(
      caches.open(PAGE_CACHE).then(async (cache) => {
        const network = fetch(req)
          .then((res) => {
            if (res.ok) cache.put(req, res.clone());
            return res;
          })
          .catch(() => null);
        const fast = await Promise.race([
          network,
          new Promise((res) => setTimeout(() => res(null), 3000)),
        ]);
        if (fast) return fast;
        const hit = await cache.match(req);
        if (hit) return hit;
        return network.then((res) => res || Response.error());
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
