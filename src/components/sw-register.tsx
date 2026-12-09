"use client";

import { useEffect } from "react";
import { asset } from "@/content/shared";

/* с41: регистрация service worker (public/sw.js). Только прод и
   только https/localhost; сам реестрация молчаливая — любая ошибка
   не должна влиять на страницу. SW лечит лаг «установки соединения»
   на GitHub Pages: повторные визиты отдаются из кэша мгновенно. */
export function SwRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
    if (window.location.protocol !== "https:" && window.location.hostname !== "localhost") return;
    const swUrl = asset("/sw.js");
    navigator.serviceWorker.register(swUrl).catch(() => undefined);
  }, []);
  return null;
}
