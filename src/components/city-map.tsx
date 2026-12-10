"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Corners } from "@/components/cyber";
import { sfx } from "@/lib/sfx";
import {
  GLOSSARY,
  MAP_CATEGORIES,
  MAP_DISTRICTS,
  MAP_NOTE,
  MAP_POINTS,
  type Accent,
  type MapCategory,
  type MapPoint,
  type MapTier,
} from "@/lib/content";

/* ============================================================
   Тактическая схема Хи-Мигаты v2 (сессия 43): SVG-карта с
   районами-полигонами, формами маркеров по категориям,
   панорамированием и зумом. Координаты и районы —
   в src/content/map.ts (гайд для автора в шапке файла):
   правки без кода, draft-точки помечены плашкой «ЧЕРНОВИК».
   ============================================================ */

const ACCENT_COLOR: Record<Accent, string> = {
  cyan: "var(--neon-cyan)",
  magenta: "var(--neon-magenta)",
  amber: "var(--neon-amber)",
};

const ACCENT_TEXT: Record<Accent, string> = {
  cyan: "neon-cyan",
  magenta: "neon-magenta",
  amber: "text-[var(--neon-amber)]",
};

/** Акцент категории на схеме и в карточке. */
const CAT_ACCENT: Record<MapCategory, Accent> = {
  corps: "cyan",
  city: "amber",
  market: "magenta",
  resistance: "cyan",
  transit: "amber",
  hidden: "magenta",
};

/** Форма маркера категории (стиль тактических схем Deus Ex / CP2077):
    ромб — корпорации, квадрат — город, круг — рынок, треугольник —
    сопротивление, двойная стрелка — транспорт, шестиугольник — скрытое. */
function markerShape(category: MapCategory, r: number): string {
  switch (category) {
    case "corps": // ромб
      return `0,${-r} ${r},0 0,${r} ${-r},0`;
    case "city": // квадрат
      return `${-r},${-r} ${r},${-r} ${r},${r} ${-r},${r}`;
    case "resistance": // треугольник вверх
      return `0,${-r} ${r},${r * 0.8} ${-r},${r * 0.8}`;
    case "transit": // двойной шеврон
      return `0,${-r} ${r * 0.7},0 0,${r} ${-r * 0.7},0 0,${-r * 0.45} ${r * 0.4},0 0,${-r * 0.45}`;
    case "hidden": // шестиугольник
      return Array.from({ length: 6 }, (_, i) => {
        const a = (Math.PI / 3) * i - Math.PI / 2;
        return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
      }).join(" ");
    default: // market — круг рисуется отдельным circle
      return "";
  }
}

/** Тон района по ярусу (низкая плотность, чтобы не спорить с маркерами). */
const TIER_STYLE: Record<MapTier, { fill: string; stroke: string; label: string }> = {
  upper: { fill: "rgba(181,55,242,0.07)", stroke: "rgba(181,55,242,0.35)", label: "ВЕРХНИЙ ЯРУС" },
  mid: { fill: "rgba(34,211,238,0.05)", stroke: "rgba(34,211,238,0.30)", label: "СРЕДНИЙ ЯРУС" },
  low: { fill: "rgba(249,200,14,0.05)", stroke: "rgba(249,200,14,0.28)", label: "НИЖНИЙ ЯРУС" },
  outer: { fill: "rgba(255,255,255,0.03)", stroke: "rgba(255,255,255,0.20)", label: "ЗА КУПОЛОМ" },
  under: { fill: "rgba(34,211,238,0.04)", stroke: "rgba(34,211,238,0.25)", label: "ПОД ГОРОДОМ" },
};

function labelAnchor(pos: MapPoint["labelPos"]): { dx: number; dy: number; anchor: "start" | "middle" | "end" } {
  switch (pos) {
    case "top":
      return { dx: 0, dy: -18, anchor: "middle" };
    case "bottom":
      return { dx: 0, dy: 30, anchor: "middle" };
    case "left":
      return { dx: -18, dy: 4, anchor: "end" };
    default:
      return { dx: 18, dy: 4, anchor: "start" };
  }
}

/** Словарная запись по якорю (для связки «объект карты → термин глоссария»). */
function glossaryTerm(id: string) {
  for (const level of GLOSSARY) {
    const found = level.entries.find((e) => e.id === id);
    if (found) return found;
  }
  return undefined;
}

/** Границы вида: w/h зума, панорама в пределах схемы. */
const VIEW_FULL = { x: 0, y: 0, w: 1000, h: 800 };
const MIN_ZOOM_W = 320;

interface ViewBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

function clampView(v: ViewBox): ViewBox {
  const x = Math.min(Math.max(v.x, 0), VIEW_FULL.w - v.w);
  const y = Math.min(Math.max(v.y, 0), VIEW_FULL.h - v.h);
  return { x, y, w: v.w, h: v.h };
}

export function CityMap() {
  const [active, setActive] = useState<MapPoint | null>(null);
  const [off, setOff] = useState<Set<MapCategory>>(new Set());
  /* с43: слой районов-полигонов (MAP_DISTRICTS) */
  const [districts, setDistricts] = useState(true);
  /* с43: панорамирование/зум — viewBox, drag только мышью (тач скроллит страницу) */
  const [view, setView] = useState<ViewBox>(VIEW_FULL);
  const drag = useRef<{ sx: number; sy: number; vx: number; vy: number } | null>(null);
  const [dragging, setDragging] = useState(false);

  const toggle = (id: MapCategory) => {
    sfx("click");
    setOff((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const zoom = (factor: number) => {
    sfx("click");
    setView((v) => {
      const w = Math.min(Math.max(v.w * factor, MIN_ZOOM_W), VIEW_FULL.w);
      const h = (w * VIEW_FULL.h) / VIEW_FULL.w;
      // держим центр в той же точке карты
      const cx = v.x + v.w / 2;
      const cy = v.y + v.h / 2;
      return clampView({ x: cx - w / 2, y: cy - h / 2, w, h });
    });
  };

  const resetView = () => {
    sfx("click");
    setView(VIEW_FULL);
  };

  const onPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.pointerType === "touch") return; // тач — прокрутка страницы
    drag.current = { sx: e.clientX, sy: e.clientY, vx: view.x, vy: view.y };
    setDragging(true);
    (e.target as Element).setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!drag.current) return;
    const svg = e.currentTarget.getBoundingClientRect();
    const scale = view.w / svg.width;
    setView(
      clampView({
        ...view,
        x: drag.current.vx - (e.clientX - drag.current.sx) * scale,
        y: drag.current.vy - (e.clientY - drag.current.sy) * scale,
      }),
    );
  };
  const endDrag = () => {
    drag.current = null;
    setDragging(false);
  };

  const select = useCallback((p: MapPoint | null) => {
    if (p) sfx("open");
    setActive(p);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const visible = MAP_POINTS.filter((p) => !off.has(p.category));
  const accent = active ? CAT_ACCENT[active.category] : null;
  const activeGl = active?.glossary ? glossaryTerm(active.glossary) : undefined;

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div>
        {/* слои */}
        <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Слои карты">
          <button
            type="button"
            onClick={() => {
              sfx("click");
              setDistricts((d) => !d);
            }}
            aria-pressed={districts}
            className={`font-mono-cyber border px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] transition-colors ${
              districts ? "border-white/25 bg-white/[0.04] text-white/80" : "border-white/10 text-white/30"
            }`}
          >
            <span
              aria-hidden
              className="mr-2 inline-block h-2 w-2 rounded-full align-middle"
              style={{ background: "var(--neon-purple)", opacity: districts ? 1 : 0.25 }}
            />
            Районы
          </button>
          {MAP_CATEGORIES.map((c) => {
            const on = !off.has(c.id);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => toggle(c.id)}
                aria-pressed={on}
                className={`font-mono-cyber border px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] transition-colors ${
                  on ? "border-white/25 bg-white/[0.04] text-white/80" : "border-white/10 text-white/30"
                }`}
              >
                <span
                  aria-hidden
                  className="mr-2 inline-block h-2 w-2 rounded-full align-middle"
                  style={{
                    background: ACCENT_COLOR[c.accent],
                    opacity: on ? 1 : 0.25,
                  }}
                />
                {c.label}
              </button>
            );
          })}
        </div>

        {/* зум-панель */}
        <div className="mb-4 flex items-center gap-2">
          <button
            type="button"
            onClick={() => zoom(0.75)}
            aria-label="Приблизить схему"
            className="font-mono-cyber border border-white/15 px-3 py-1 text-sm text-white/60 transition-colors hover:border-white/40 hover:text-white"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => zoom(1.33)}
            aria-label="Отдалить схему"
            className="font-mono-cyber border border-white/15 px-3 py-1 text-sm text-white/60 transition-colors hover:border-white/40 hover:text-white"
          >
            −
          </button>
          <button
            type="button"
            onClick={resetView}
            className="font-mono-cyber border border-white/15 px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] text-white/60 transition-colors hover:border-white/40 hover:text-white"
          >
            вся схема
          </button>
          <span className="font-mono-cyber hidden text-[10px] uppercase tracking-[0.2em] text-white/35 sm:inline">
            {"//"} мышью можно перетаскивать схему
          </span>
        </div>

        {/* схема */}
        <div className="beam-border-static relative bg-[#070710]">
          <Corners color={accent ?? "cyan"} />
          <svg
            viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`}
            className={`block h-auto w-full select-none ${dragging ? "cursor-grabbing" : "cursor-grab"}`}
            style={{ touchAction: "pan-y" }}
            /* role=group, а не img: внутри интерактивные маркеры —
               под role=img скринридеры прячут дочерние элементы (a11y) */
            role="group"
            aria-label="Тактическая схема Хи-Мигаты: интерактивные объекты доступны с клавиатуры (Tab, Enter, Esc)"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerLeave={endDrag}
          >
            <defs>
              <filter id="cm-glow" x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur stdDeviation="3.5" result="b" />
                <feMerge>
                  <feMergeNode in="b" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <pattern id="cm-hatch" width="10" height="10" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
                <line x1="0" y1="0" x2="0" y2="10" stroke="rgba(255,255,255,0.08)" strokeWidth="1.5" />
              </pattern>
              <radialGradient id="cm-vig" cx="50%" cy="45%" r="75%">
                <stop offset="60%" stopColor="rgba(0,0,0,0)" />
                <stop offset="100%" stopColor="rgba(0,0,0,0.55)" />
              </radialGradient>
            </defs>

            {/* фон: сетка города */}
            <rect width="1000" height="800" fill="#070710" />
            {Array.from({ length: 19 }, (_, i) => (
              <line key={`v${i}`} x1={i * 55} y1={0} x2={i * 55} y2={800} stroke="rgba(255,255,255,0.035)" strokeWidth="1" />
            ))}
            {Array.from({ length: 15 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={i * 57} x2={1000} y2={i * 57} stroke="rgba(255,255,255,0.035)" strokeWidth="1" />
            ))}

            {/* Пустошь — за стеной, справа внизу */}
            <polygon points="960,600 1000,600 1000,800 850,800" fill="url(#cm-hatch)" />
            <line x1="960" y1="600" x2="850" y2="800" stroke="rgba(255,255,255,0.25)" strokeWidth="2" strokeDasharray="4 6" />
            <text x="936" y="762" className="font-mono-cyber" fontSize="12" letterSpacing="3" fill="rgba(255,255,255,0.4)" textAnchor="middle">
              ПУСТОШЬ
            </text>

            {/* подполье — под доками */}
            <rect x="40" y="745" width="780" height="50" fill="rgba(0,0,0,0.5)" />
            <line x1="40" y1="745" x2="820" y2="745" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" strokeDasharray="2 5" />
            <text x="700" y="738" className="font-mono-cyber" fontSize="10" letterSpacing="3" fill="rgba(255,255,255,0.3)">
              ПОДПОЛЬЕ · ПОДЗЕМНЫЕ КОМПЛЕКСЫ
            </text>

            {/* купол */}
            <path
              d="M 40 600 Q 500 40 960 600"
              fill="none"
              stroke="var(--neon-cyan)"
              strokeWidth="2"
              strokeDasharray="10 8"
              opacity="0.55"
              filter="url(#cm-glow)"
            />
            <text x="500" y="255" className="font-mono-cyber" fontSize="11" letterSpacing="4" fill="rgba(255,255,255,0.4)" textAnchor="middle">
              КУПОЛЬНЫЙ ПЕРИМЕТР · ТЕХНОЛОГИЯ «КУПОЛА»
            </text>

            {/* ярусы */}
            {[
              { y1: 340, y2: 470, label: "ВЕРХНИЕ ЯРУСЫ · КОРПОРАЦИИ" },
              { y1: 470, y2: 590, label: "СРЕДНИЕ ЯРУСЫ · ЖИЛЫЕ СЕКТОРА" },
              { y1: 590, y2: 660, label: "НИЖНИЕ ЯРУСЫ · ПРОИЗВОДСТВО" },
              { y1: 660, y2: 745, label: "ДОКИ" },
            ].map((b) => (
              <g key={b.label}>
                <line x1="40" y1={b.y2} x2="960" y2={b.y2} stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
                <text x="52" y={b.y1 + 18} className="font-mono-cyber" fontSize="10" letterSpacing="3" fill="rgba(255,255,255,0.28)">
                  {b.label}
                </text>
              </g>
            ))}

            {/* районы: полигоны из MAP_DISTRICTS — слой «Районы» */}
            {districts &&
              MAP_DISTRICTS.map((d) => {
                const st = TIER_STYLE[d.tier];
                return (
                  <g key={d.id} className="cursor-help">
                    <title>{`${d.id} · ${d.name} — ${st.label}. ${d.blurb}`}</title>
                    <polygon
                      points={d.shape}
                      fill={st.fill}
                      stroke={st.stroke}
                      strokeWidth="1.5"
                      strokeDasharray={d.draft ? "6 5" : undefined}
                    />
                    <text
                      x={d.labelX}
                      y={d.labelY}
                      className="font-mono-cyber"
                      fontSize="11"
                      letterSpacing="2.5"
                      fill="rgba(255,255,255,0.5)"
                      textAnchor="middle"
                    >
                      {d.name.toUpperCase()}
                    </text>
                  </g>
                );
              })}

            {/* Нейросетка: связи между узлами города (декор) */}
            <g opacity="0.35" stroke="var(--neon-cyan)" strokeWidth="1" strokeDasharray="3 6" fill="none">
              <path d="M 500 330 L 655 405 L 725 545 L 705 695" />
              <path d="M 500 330 L 330 425 L 300 545 L 295 692" />
              <path d="M 655 405 L 565 520 L 430 622 L 555 708" />
            </g>
            <text x="742" y="592" className="font-mono-cyber" fontSize="10" letterSpacing="2" fill="rgba(255,255,255,0.3)">
              НЕЙРОСЕТКА
            </text>

            {/* маршрут патрулей дронов — слой «Город» */}
            {!off.has("city") && (
              <g>
                <ellipse
                  cx="500"
                  cy="565"
                  rx="205"
                  ry="72"
                  fill="none"
                  stroke="var(--neon-amber)"
                  strokeWidth="1.2"
                  strokeDasharray="6 10"
                  opacity="0.5"
                  className="cm-patrol"
                />
                <text x="500" y="648" className="font-mono-cyber" fontSize="10" letterSpacing="2" fill="rgba(255,255,255,0.35)" textAnchor="middle">
                  ПАТРУЛИ ДРОНОВ · СКАНЕРЫ НА ПЕРЕХОДАХ
                </text>
              </g>
            )}

            {/* клик по пустому месту снимает выбор — под маркерами */}
            <rect
              width="1000"
              height="800"
              fill="transparent"
              onClick={() => select(null)}
              className="cursor-default"
            />

            {/* объекты: маркер = форма категории + подпись; draft — пунктир */}
            {visible.map((p) => {
              const col = ACCENT_COLOR[CAT_ACCENT[p.category]];
              const isActive = active?.id === p.id;
              const l = labelAnchor(p.labelPos);
              const shape = markerShape(p.category, p.category === "market" ? 0 : 7);
              return (
                <g
                  key={p.id}
                  transform={`translate(${p.x} ${p.y})`}
                  className="cm-marker cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-label={`${p.id} · ${p.name}${p.draft ? " · черновик автора" : ""}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    select(p);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      select(p);
                    }
                  }}
                  onMouseEnter={() => sfx("hover")}
                >
                  <circle r="20" fill="transparent" />
                  {/* видимый фокус с клавиатуры (a11y): подсвечивается по .cm-marker:focus-visible */}
                  <circle className="cm-focus" r="17" fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="1.5" aria-hidden />
                  {/* внешнее кольцо: у черновика пунктир — «заполнит автор» */}
                  <circle
                    r={isActive ? 14 : 11}
                    fill="none"
                    stroke={col}
                    strokeWidth="1.5"
                    strokeDasharray={p.draft ? "3 4" : p.category === "hidden" ? "3 3" : undefined}
                    opacity={isActive ? 0.95 : 0.6}
                    filter="url(#cm-glow)"
                  />
                  {/* внутренняя форма категории (у рынка — точка) */}
                  {p.category === "market" ? (
                    <circle r="5" fill={col} filter="url(#cm-glow)" />
                  ) : (
                    <polygon points={shape} fill={col} opacity={isActive ? 1 : 0.85} filter="url(#cm-glow)" />
                  )}
                  <text
                    x={l.dx}
                    y={l.dy}
                    textAnchor={l.anchor}
                    className="font-mono-cyber"
                    fontSize="11"
                    letterSpacing="1.5"
                    fill={isActive ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.62)"}
                    fontStyle={p.draft ? "italic" : undefined}
                  >
                    {p.name}
                  </text>
                </g>
              );
            })}

            {/* затемнение по краям */}
            <rect width="1000" height="800" fill="url(#cm-vig)" pointerEvents="none" />
          </svg>

          {/* подпись под схемой */}
          <p className="font-mono-cyber border-t border-white/10 px-5 py-4 text-[10px] uppercase leading-relaxed tracking-[0.2em] text-white/55">
            {MAP_NOTE}
          </p>
        </div>
      </div>

      {/* карточка объекта: aria-live — выбор объекта объявляется скринридеру */}
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="beam-border-static relative min-h-[280px] bg-[#0a0a16] p-7" aria-live="polite">
          <Corners color={accent ?? "cyan"} />
          {active ? (
            <div>
              <p className={`font-mono-cyber text-[10px] uppercase tracking-[0.3em] ${ACCENT_TEXT[CAT_ACCENT[active.category]]}`}>
                {active.id} · {MAP_CATEGORIES.find((c) => c.id === active.category)?.label}
              </p>
              <h3 className="font-display mt-3 text-xl uppercase leading-snug tracking-wide text-white/95">
                {active.name}
              </h3>
              {active.draft && (
                <p className="font-mono-cyber mt-2 inline-block border border-[var(--neon-amber)]/40 bg-[var(--neon-amber)]/10 px-2 py-1 text-[9px] uppercase tracking-[0.25em] text-[var(--neon-amber)]">
                  черновик автора · заготовка — заполняется в src/content/map.ts
                </p>
              )}
              <p className="font-cyber mt-4 text-sm leading-relaxed text-white/70">{active.text}</p>
              {(active.href || activeGl) && (
                <div className="mt-6 flex flex-col items-start gap-2.5">
                  {active.href && (
                    <Link
                      href={active.href}
                      className="font-mono-cyber inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.25em] text-white/50 transition-colors hover:text-[var(--neon-cyan)]"
                    >
                      {"//"} {active.hrefLabel ?? "на сайте"} <span aria-hidden>→</span>
                    </Link>
                  )}
                  {activeGl && (
                    <Link
                      href={`/glossary#${activeGl.id}`}
                      className="font-mono-cyber inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.25em] text-white/50 transition-colors hover:text-[var(--neon-magenta)]"
                    >
                      {"//"} Словарь · {activeGl.term} <span aria-hidden>→</span>
                    </Link>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="flex min-h-[240px] flex-col justify-center">
              <p className="font-mono-cyber text-[10px] uppercase tracking-[0.3em] text-white/55">
                {"//"} реестр объекта пуст
              </p>
              <p className="font-cyber mt-4 text-sm leading-relaxed text-white/55">
                Выберите точку на схеме — досье объекта откроется здесь. Слои и районы переключаются чипами над картой; пунктирные точки и курсивные подписи — черновики, которые автор заполняет сам.
              </p>
            </div>
          )}
        </div>

        {/* легенда */}
        <div className="font-mono-cyber mt-6 space-y-2 border border-white/10 bg-white/[0.02] p-5 text-[10px] uppercase leading-relaxed tracking-[0.2em] text-white/40">
          <p className="text-white/55">Условности схемы:</p>
          <p>{"//"} ромб — корпорации · квадрат — город · круг — рынок</p>
          <p>{"//"} треугольник — сопротивление · стрелка — транспорт</p>
          <p>{"//"} шестиугольник — скрытое · пунктир кольца — черновик</p>
          <p>{"//"} фиолетовые полигоны — районы (слой «Районы»)</p>
          <p>{"//"} пунктирный купол — силовые поля «Купола»</p>
          <p>{"//"} голубая сетка — связи Нейросетки</p>
          <p>{"//"} амбер-эллипс — маршрут патрулей дронов</p>
          <p>{"//"} штриховка — Пустошь за стеной города</p>
        </div>
      </aside>
    </div>
  );
}
