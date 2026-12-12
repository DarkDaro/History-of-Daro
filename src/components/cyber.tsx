"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { animate, motion, useInView } from "framer-motion";
import { sfx } from "@/lib/sfx";
import { useEffectsMode } from "@/lib/use-effects-mode";

/* ============================================================
   Переиспользуемые киберпанк-компоненты
   ============================================================ */

type Accent = "cyan" | "magenta" | "amber";

const ACCENT_BORDER: Record<Accent, string> = {
  cyan: "border-[var(--neon-cyan)]",
  magenta: "border-[var(--neon-magenta)]",
  amber: "border-[var(--neon-amber)]",
};

const ACCENT_BG: Record<Accent, string> = {
  cyan: "bg-[var(--neon-cyan)]",
  magenta: "bg-[var(--neon-magenta)]",
  amber: "bg-[var(--neon-amber)]",
};

const ACCENT_TEXT: Record<Accent, string> = {
  cyan: "text-[var(--neon-cyan)]",
  magenta: "text-[var(--neon-magenta)]",
  amber: "text-[var(--neon-amber)]",
};

/** Появление блока при прокрутке (обёртка для серверных страниц) */
export function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7, ease: "easeOut", delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Угловые HUD-скобки для панелей (вспышка на hover — .hud-corner в globals.css) */
export function Corners({ color = "cyan" }: { color?: Accent }) {
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0 z-10">
      <i className={`hud-corner hud-corner-${color} absolute -left-px -top-px h-3.5 w-3.5 border-l-2 border-t-2 ${ACCENT_BORDER[color]}`} />
      <i className={`hud-corner hud-corner-${color} absolute -right-px -top-px h-3.5 w-3.5 border-r-2 border-t-2 ${ACCENT_BORDER[color]}`} />
      <i className={`hud-corner hud-corner-${color} absolute -bottom-px -left-px h-3.5 w-3.5 border-b-2 border-l-2 ${ACCENT_BORDER[color]}`} />
      <i className={`hud-corner hud-corner-${color} absolute -bottom-px -right-px h-3.5 w-3.5 border-b-2 border-r-2 ${ACCENT_BORDER[color]}`} />
    </span>
  );
}

/** Детерминированный псевдослучай [0,1) — без рассинхрона гидратации */
function seeded(i: number, salt: number): number {
  return ((i * 9301 + salt * 49297) % 233280) / 233280;
}

/** CSS-дождь: анимированные капли.
 *  «Шум и свет» (§18): в lite не рендерится — 46 анимированных капель
 *  на телефоне бьют по батарее; статичная сцена остаётся. */
export function Rain({ count = 46 }: { count?: number }) {
  const [effects] = useEffectsMode();
  const drops = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: seeded(i, 1) * 100,
        dur: 0.75 + seeded(i, 2) * 0.85,
        delay: seeded(i, 3) * 2.2,
        height: 7 + seeded(i, 4) * 9,
        magenta: seeded(i, 5) > 0.72,
        opacity: 0.16 + seeded(i, 6) * 0.3,
      })),
    [count]
  );
  if (effects === "lite") return null;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {drops.map((d, i) => (
        <span
          key={i}
          className={`rain-drop ${d.magenta ? "magenta" : ""}`}
          style={{
            left: `${d.left}%`,
            height: `${d.height}vh`,
            opacity: d.opacity,
            animationDuration: `${d.dur}s`,
            animationDelay: `${d.delay}s`,
          }}
        />
      ))}
    </div>
  );
}

/** Посимвольная печать текста + мигающий курсор */
export function Typewriter({
  text,
  speed = 26,
  className = "",
}: {
  text: string;
  speed?: number;
  className?: string;
}) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (n < text.length) {
      const t = setTimeout(() => setN((v) => v + 1), speed);
      return () => clearTimeout(t);
    }
  }, [n, text, speed]);
  return (
    <span className={className}>
      {text.slice(0, n)}
      <span className="tw-caret" aria-hidden />
    </span>
  );
}

/** Анимированный счётчик при попадании в вьюпорт */
export function Counter({
  to,
  suffix = "",
  group = true,
  className = "",
}: {
  to: number;
  suffix?: string;
  /** Группировка разрядов: 2147 → «2 147». Для годов отключаем. */
  group?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, to, {
      duration: 1.8,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (x) => setV(Math.round(x)),
    });
    return () => controls.stop();
  }, [inView, to]);
  return (
    <span ref={ref} className={className}>
      {group ? v.toLocaleString("ru-RU") : String(v)}
      {suffix}
    </span>
  );
}

/** Полоска характеристики 0–10 */
export function StatBar({
  label,
  value,
  color = "cyan",
}: {
  label: string;
  value: number;
  color?: Accent;
}) {
  return (
    <div>
      <div className="flex items-center justify-between font-mono-cyber text-[9px] uppercase tracking-[0.25em] text-white/40">
        <span>{label}</span>
        <span className={ACCENT_TEXT[color]}>{value}/10</span>
      </div>
      <div className="mt-1.5 h-1 w-full overflow-hidden bg-white/10">
        <motion.div
          className={`h-full ${ACCENT_BG[color]}`}
          style={{ boxShadow: "0 0 8px currentColor" }}
          initial={{ width: 0 }}
          whileInView={{ width: `${value * 10}%` }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
        />
      </div>
    </div>
  );
}

/** Минималистичный прелоадер: логотип, тонкая линия прогресса, процент.
 *  «Шум и свет» (§18): в lite заставки нет — мобильный читатель попадает
 *  на текст сразу; sfx("boot") тоже не звучит. */
export function BootOverlay() {
  const [effects] = useEffectsMode();
  const [progress, setProgress] = useState(0);
  const [closing, setClosing] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (closing || effects === "lite") return;
    const t = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(t);
          setClosing(true);
          return 100;
        }
        return Math.min(100, p + Math.floor(7 + Math.random() * 11));
      });
    }, 90);
    return () => clearInterval(t);
  }, [closing, effects]);

  useEffect(() => {
    if (!closing || effects === "lite") return;
    // «Пуск систем» — только если включён «Эфир» (иначе тишина)
    sfx("boot");
    const t = setTimeout(() => setGone(true), 650);
    return () => clearTimeout(t);
  }, [closing, effects]);

  if (effects === "lite") return null;
  if (gone) return null;

  return (
    <div
      role="status"
      aria-label="Загрузка сайта"
      onClick={() => setProgress(100)}
      className={`boot-overlay fixed inset-0 z-[100] flex cursor-pointer flex-col items-center justify-center bg-[#05050a] ${
        closing ? "boot-closed" : ""
      }`}
    >
      <p className="font-display text-3xl tracking-[0.35em] text-white sm:text-4xl">
        ДАРО<span className="neon-cyan">{"//"}</span>
      </p>
      <p className="font-mono-cyber mt-4 text-[10px] uppercase tracking-[0.4em] text-white/55">
        Установка соединения
      </p>

      <div className="mt-8 h-px w-52 overflow-hidden bg-white/10 sm:w-64">
        <div
          className="h-full bg-gradient-to-r from-[var(--neon-cyan)] to-[var(--neon-magenta)] transition-[width] duration-150 ease-out"
          style={{ width: `${progress}%`, boxShadow: "0 0 12px rgba(0,240,255,0.6)" }}
        />
      </div>
      <p className="font-mono-cyber mt-3 text-[10px] tracking-[0.3em] text-white/50">
        {progress}%
      </p>
    </div>
  );
}

/** Силуэт города Даро на чистом SVG (без ИИ-картинок) */
export function Skyline() {
  const back: Array<[number, number, number]> = [
    [0, 90, 130], [80, 60, 190], [150, 110, 150], [270, 70, 210], [350, 95, 165],
    [455, 60, 230], [525, 120, 150], [655, 75, 200], [740, 100, 170], [850, 65, 240],
    [925, 115, 155], [1050, 80, 205], [1140, 105, 160], [1255, 70, 225], [1335, 105, 175],
  ];
  const front: Array<[number, number, number]> = [
    [30, 110, 95], [170, 85, 130], [275, 130, 80], [430, 90, 145], [545, 105, 105],
    [680, 85, 160], [790, 125, 95], [940, 95, 135], [1060, 115, 85], [1200, 100, 120],
    [1320, 110, 90],
  ];

  return (
    <svg
      aria-hidden
      viewBox="0 0 1440 320"
      preserveAspectRatio="xMidYMax slice"
      className="absolute bottom-0 left-0 h-[32vh] min-h-[180px] w-full"
    >
      {/* задний план */}
      {back.map(([x, w, h], i) => (
        <rect key={`b${i}`} x={x} y={320 - h} width={w} height={h} fill="#0c1122" opacity="0.85" />
      ))}
      {/* маячки на задних башнях */}
      {[[110, 118], [480, 78], [878, 68], [1278, 83]].map(([x, y], i) => (
        <circle key={`m${i}`} cx={x} cy={y} r="2.5" fill="#ff2a6d" className="flicker" opacity="0.9" />
      ))}
      {/* передний план */}
      {front.map(([x, w, h], bi) => {
        const cols = Math.floor(w / 22);
        const rows = Math.floor(h / 34);
        const windows: React.ReactElement[] = [];
        for (let ci = 0; ci < cols; ci++) {
          for (let ri = 0; ri < rows; ri++) {
            const s = bi * 131 + ci * 17 + ri * 7;
            if (s % 5 < 2) {
              windows.push(
                <rect
                  key={`${ci}-${ri}`}
                  x={x + 8 + ci * 20}
                  y={320 - h + 10 + ri * 32}
                  width={6}
                  height={9}
                  fill={s % 11 < 2 ? "#ff2a6d" : "#00f0ff"}
                  opacity={0.35 + (s % 5) * 0.13}
                  className={s % 13 === 0 ? "flicker" : ""}
                />
              );
            }
          }
        }
        return (
          <g key={`f${bi}`}>
            <rect x={x} y={320 - h} width={w} height={h} fill="#070a14" />
            {windows}
            {bi % 3 === 0 && (
              <line x1={x + w / 2} y1={320 - h} x2={x + w / 2} y2={320 - h - 26} stroke="#0c1122" strokeWidth="2" />
            )}
          </g>
        );
      })}
      {/* туман у основания */}
      <rect x="0" y="280" width="1440" height="40" fill="url(#fog)" />
      <defs>
        <linearGradient id="fog" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#05050a" stopOpacity="0" />
          <stop offset="100%" stopColor="#05050a" stopOpacity="1" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/* ============================================================
   Атмосферные эффекты v3
   ============================================================ */

interface Particle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  hue: number;
  alpha: number;
  phase: number;
  spark: boolean;
}

/** Плавающие частицы-спрайты: неоновая пыль и редкие искры (canvas).
 *  «Шум и свет» (§18): самый прожорливый эффект (rAF-цикл) — в lite
 *  canvas не монтируется вовсе. */
export function AtmosphereFX() {
  const [effects] = useEffectsMode();
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if (effects === "lite") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx2d = canvas.getContext("2d");
    if (!ctx2d) return;

    let raf = 0;
    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const particles: Particle[] = [];

    const spawn = (initial: boolean): Particle => ({
      x: Math.random() * w,
      y: initial ? Math.random() * h : h + 10,
      r: 0.6 + Math.random() * 1.8,
      vx: (Math.random() - 0.5) * 0.16,
      vy: -(0.06 + Math.random() * 0.22),
      hue: Math.random() > 0.82 ? 330 : 186,
      alpha: 0.12 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2,
      spark: Math.random() > 0.93,
    });

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const COUNT = Math.min(90, Math.floor(w / 16));
    for (let i = 0; i < COUNT; i++) particles.push(spawn(true));

    let t = 0;
    // с45: спрайты свечения рендерятся один раз на оттенок — раньше
    // createRadialGradient аллоцировался для каждой частицы каждый
    // кадр (46×60 ≈ 2700 градиентов/с); drawImage масштабирует спрайт
    // линейно — картинка идентична, аллокаций в кадре ноль
    const SPRITE = 128; // диаметр свечения в спрайте (радиус = 64)
    const sprites = new Map<number, HTMLCanvasElement>();
    const glowSprite = (hue: number): HTMLCanvasElement => {
      let sp = sprites.get(hue);
      if (!sp) {
        sp = document.createElement("canvas");
        sp.width = SPRITE;
        sp.height = SPRITE;
        const sc = sp.getContext("2d");
        if (sc) {
          const g = sc.createRadialGradient(SPRITE / 2, SPRITE / 2, 0, SPRITE / 2, SPRITE / 2, SPRITE / 2);
          g.addColorStop(0, `hsla(${hue}, 100%, 72%, 1)`);
          g.addColorStop(1, `hsla(${hue}, 100%, 60%, 0)`);
          sc.fillStyle = g;
          sc.fillRect(0, 0, SPRITE, SPRITE);
        }
        sprites.set(hue, sp);
      }
      return sp;
    };
    const draw = () => {
      // с54+: вкладка скрыта — цикл замирает (батарея телефона),
      // возврат на вкладку перезапускает по visibilitychange
      if (document.hidden) { raf = 0; return; }
      t += 0.016;
      ctx2d.clearRect(0, 0, w, h);
      for (const p of particles) {
        p.x += p.vx + Math.sin(t * 0.6 + p.phase) * 0.08;
        p.y += p.vy;
        if (p.y < -12 || p.x < -12 || p.x > w + 12) Object.assign(p, spawn(false));
        const twinkle = 0.55 + 0.45 * Math.sin(t * 1.4 + p.phase * 3);
        const a = p.alpha * twinkle;
        const s = p.spark ? p.r * 2.2 : p.r;
        const d = s * 8; // диаметр = 2 × радиус свечения (s*4), как раньше
        ctx2d.globalAlpha = a;
        ctx2d.drawImage(glowSprite(p.hue), p.x - d / 2, p.y - d / 2, d, d);
        if (p.spark) {
          ctx2d.globalAlpha = a * 0.6;
          ctx2d.strokeStyle = `hsl(${p.hue}, 100%, 80%)`;
          ctx2d.lineWidth = 1;
          ctx2d.beginPath();
          ctx2d.moveTo(p.x - s * 5, p.y);
          ctx2d.lineTo(p.x + s * 5, p.y);
          ctx2d.moveTo(p.x, p.y - s * 5);
          ctx2d.lineTo(p.x, p.y + s * 5);
          ctx2d.stroke();
        }
      }
      ctx2d.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    const onVisibility = () => {
      if (!document.hidden && !raf) raf = requestAnimationFrame(draw);
    };
    document.addEventListener("visibilitychange", onVisibility);

    const onResize = () => resize();
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", onResize);
    };
  }, [effects]);

  if (effects === "lite") return null;

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[40] opacity-70"
    />
  );
}

/** Брызги-круги на мокром полу (CSS, детерминированные).
 *  «Шум и свет» (§18): в lite не рендерится. */
export function Splashes({ count = 12 }: { count?: number }) {
  const [effects] = useEffectsMode();
  const drops = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: 4 + seeded(i, 11) * 92,
        bottom: 2 + seeded(i, 12) * 14,
        dur: 1.6 + seeded(i, 13) * 1.8,
        delay: seeded(i, 14) * 4,
        size: 10 + seeded(i, 15) * 18,
      })),
    [count]
  );
  if (effects === "lite") return null;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[26%] overflow-hidden">
      {drops.map((d, i) => (
        <span
          key={i}
          className="splash-ripple"
          style={{
            left: `${d.left}%`,
            bottom: `${d.bottom}%`,
            width: d.size,
            height: d.size / 2.6,
            animationDuration: `${d.dur}s`,
            animationDelay: `${d.delay}s`,
          }}
        />
      ))}
    </div>
  );
}

/** Вспышки молний (CSS).
 *  «Шум и свет» (§18): в lite не рендерится. */
export function Lightning() {
  const [effects] = useEffectsMode();
  if (effects === "lite") return null;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="lightning-flash absolute inset-0" />
    </div>
  );
}

/** Ссылка со звуком (сессия 24): hover-шорох и клик — для
    серверных блоков, которым нельзя обработчики (blocks.tsx).
    Переход звучит и сам по себе («transition» на смене маршрута),
    клик здесь — тактильный отклик до смены страницы. */
export function SfxLink({
  href,
  children,
  className,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={className}
      onMouseEnter={() => sfx("hover")}
      onClick={() => sfx("click")}
    >
      {children}
    </Link>
  );
}
