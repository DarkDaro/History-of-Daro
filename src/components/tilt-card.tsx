"use client";

import { useEffect, useRef } from "react";
import { useEffectsMode } from "@/lib/use-effects-mode";

/**
 * 3D-tilt карточек (аудит сайта → opt-in усложнения «Шума и света», §18):
 * лёгкий наклон за курсором, максимум ±2.5°, без масштаба — впечатление
 * глубины, а не аттракцион. Работает ТОЛЬКО в «полном» режиме, при точном
 * указателе (мышь/трекпад) и без prefers-reduced-motion. rAF-троттлинг,
 * сброс при уходе курсора; в lite и на тач-устройствах — обычный div.
 */
export function TiltCard({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const [mode] = useEffectsMode();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || mode !== "full") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    let raf = 0;
    const onMove = (e: PointerEvent) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const rect = el.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        el.style.transform = `perspective(900px) rotateY(${(px * 5).toFixed(2)}deg) rotateX(${(-py * 5).toFixed(2)}deg) translateY(-2px)`;
      });
    };
    const onLeave = () => {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      el.style.transform = "";
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      if (raf) cancelAnimationFrame(raf);
      el.style.transform = "";
    };
  }, [mode]);

  return (
    <div
      ref={ref}
      data-tilt={mode === "full" ? "on" : "off"}
      className={`tilt-card ${className}`}
    >
      {children}
    </div>
  );
}
