"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Images, Menu, Radio, Search, X } from "lucide-react";
import { CyberAmbientButton } from "@/components/ambient-audio";
import { SearchPalette } from "@/components/search-palette";
import { EffectsToggle } from "@/components/effects-toggle";
import { NightToggle } from "@/components/night-toggle";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { sfx } from "@/lib/sfx";
import { stripBasePath } from "@/lib/utils";
import { asset } from "@/lib/content";

/* ============================================================
   Общая «обвязка» сайта: навигация + футер.

   Структура навигации (намеренно короткая):
   • основная строка (lg+) — 4 ключевых раздела, без перегруза;
   • «Галерея» — отдельная неоновая кнопка (маджента) рядом с
     основной строкой; первая в мобильном меню;
   • «Ещё» — кнопка с панелью-индексом, сгруппированным по
     темам (панель 2×2, те же группы в мобильном меню);
   • справа — поиск, «Эфир», подписка: без лишних слов на узких
     десктопах (подписи всплывают только на xl+).
   ============================================================ */

/** Основная строка (lg+): курс — от книг к героям. */
export const NAV_MAIN: { href: string; label: string }[] = [
  { href: "/books", label: "Книги" },
  { href: "/story", label: "Суть" },
  { href: "/world", label: "Мир" },
  { href: "/characters", label: "Персонажи" },
];

/** Панель «Ещё»: сгруппированный индекс остальных разделов.
 *  hint — однострочная подпись под ярлыком (индекс архива); в мобильном меню подписи не выводятся. */
export const NAV_MORE: { title: string; links: { href: string; label: string; hint?: string }[] }[] = [
  {
    title: "Читать",
    links: [
      { href: "/start", label: "С чего начать", hint: "маршрут входа: три шага до первого фрагмента" },
      { href: "/faq", label: "Частые вопросы", hint: "порядок чтения, стоимость, права" },
      { href: "/schedule", label: "Расписание выхода", hint: "что и когда выходит: статусы томов" },
      { href: "/excerpts", label: "Фрагменты", hint: "читалка: эпизоды трёх томов" },
      { href: "/chronicles", label: "Хроники", hint: "восстановленные записи города" },
      { href: "/quotes", label: "Цитаты", hint: "перехваченный эфир: материал для постов" },
      { href: "/quiz", label: "Квиз", hint: "кто ты в мире Даро: пять вопросов" },
    ],
  },
  {
    title: "Мир",
    links: [
      { href: "/corporations", label: "Корпорации", hint: "семь монополий консорциума" },
      { href: "/map", label: "Карта города", hint: "ярусы, доки, «Периметр Зеро»" },
      { href: "/timeline", label: "Таймлайн 2147", hint: "хронология: от Перелома до финала" },
    ],
  },
  {
    title: "Кодекс",
    links: [
      { href: "/implants", label: "Импланты", hint: "каталог «Синтеза» и чёрного рынка" },
      { href: "/armory", label: "Вооружение", hint: "арсенал обеих сторон и владельцы" },
      { href: "/glossary", label: "Глоссарий", hint: "словарь мира Хи-Мигаты" },
      { href: "/sounds", label: "Звуки", hint: "витрина звуковых сцен города" },
    ],
  },
  {
    title: "Автор",
    links: [
      { href: "/author", label: "Об авторе", hint: "кто передаёт сигнал" },
      { href: "/support", label: "Поддержать", hint: "энергия для передатчика" },
      { href: "/club", label: "Клуб", hint: "сообщество цикла: уровни и доступ" },
      { href: "/contact", label: "Выход на связь", hint: "узел связи: каналы и анонсы" },
      { href: "/press-kit", label: "Пресс-кит", hint: "материалы для обзоров и прессы" },
    ],
  },
];

/** Мобильное меню: все маршруты, сгруппированные по темам. */
const NAV_MOBILE_GROUPS: { title: string; links: { href: string; label: string }[] }[] = [
  {
    title: "Цикл",
    links: [
      { href: "/start", label: "С чего начать" },
      { href: "/faq", label: "Частые вопросы" },
      { href: "/schedule", label: "Расписание выхода" },
      { href: "/books", label: "Книги" },
      { href: "/excerpts", label: "Фрагменты" },
      { href: "/story", label: "Суть" },
      { href: "/chronicles", label: "Хроники" },
      { href: "/quotes", label: "Цитаты" },
      { href: "/quiz", label: "Квиз" },
    ],
  },
  {
    title: "Мир",
    links: [
      { href: "/world", label: "Мир" },
      { href: "/corporations", label: "Корпорации" },
      { href: "/characters", label: "Персонажи" },
      { href: "/map", label: "Карта города" },
      { href: "/timeline", label: "Таймлайн 2147" },
    ],
  },
  {
    title: "Кодекс",
    links: [
      { href: "/implants", label: "Импланты" },
      { href: "/armory", label: "Вооружение" },
      { href: "/glossary", label: "Глоссарий" },
      { href: "/sounds", label: "Звуки" },
    ],
  },
  {
    title: "Автор",
    links: [
      { href: "/author", label: "Об авторе" },
      { href: "/support", label: "Поддержать автора" },
      { href: "/club", label: "Клуб" },
      { href: "/contact", label: "Выход на связь" },
      { href: "/press-kit", label: "Пресс-кит" },
    ],
  },
];

/** Все маршруты навигации — для проверки полноты в тестах. */
export const NAV_ROUTES = [
  ...NAV_MAIN.map((l) => l.href),
  "/gallery",
  ...NAV_MORE.flatMap((g) => g.links.map((l) => l.href)),
];

/** Активна ли панель «Ещё» (текущий маршрут внутри её групп). */
function isMoreActive(pathname: string): boolean {
  return NAV_MORE.some((g) => g.links.some((l) => isActive(pathname, l.href)));
}

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Страховка навигации (с41): на статике (GitHub Pages) SPA-переход
 *  изредка обрывается молча — не долетел RSC-фрагмент, чанк устарел
 *  после деплоя. Если через 1.2 с URL не сменился, форсируем полную
 *  загрузку через location.assign (с basePath через asset()). При
 *  обычной работе таймер просто сверяет адрес и умирает — не мешает.
 *  Симптом, который лечим: «клик по иконке сайта не всегда грузит». */
function navFallback(href: string): void {
  if (typeof window === "undefined") return;
  const before = window.location.href;
  window.setTimeout(() => {
    if (window.location.href === before) window.location.assign(asset(href));
  }, 1200);
}

export function SiteNav() {
  // stripBasePath: на прямых заходах usePathname() приносит basePath
  // («/History-of-Daro/...») и подсветка активного раздела молча
  // не сходится — срезаем префикс (см. src/lib/utils.ts).
  const pathname = stripBasePath(usePathname());

  // A5: короткий «вжух» при смене страницы (первый рендер — без звука).
  const prevRoute = useRef(pathname);
  useEffect(() => {
    if (prevRoute.current !== pathname) {
      prevRoute.current = pathname;
      sfx("transition");
    }
  }, [pathname]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  // При смене страницы мобильное меню закрывается (setState во время рендера —
  // рекомендуемый React-паттерн вместо эффекта: см. react.dev/learn/you-might-not-need-an-effect)
  const [prevPath, setPrevPath] = useState(pathname);
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    if (menuOpen) setMenuOpen(false);
  }

  // Пока меню открыто, страница под ним не прокручивается; Esc и переход
  // на десктопную ширину (lg) закрывают меню.
  useEffect(() => {
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    const desktop = window.matchMedia("(min-width: 1024px)");
    const onDesktop = () => desktop.matches && setMenuOpen(false);
    desktop.addEventListener("change", onDesktop);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      desktop.removeEventListener("change", onDesktop);
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  // с41: шапка сообщает «меню открыто» — подсказка «Эфира» уходит с
  // экрана, пока меню поверх неё (ambient-audio слушает daro:nav-menu).
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("daro:nav-menu", { detail: { open: menuOpen } }));
    return () => {
      window.dispatchEvent(new CustomEvent("daro:nav-menu", { detail: { open: false } }));
    };
  }, [menuOpen]);

  // Ctrl+K / Cmd+K открывает палитру поиска с любой страницы.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Линия прогресса чтения по нижней кромке шапки: глубина прокрутки
  // страницы → scaleX линии (rAF-троттлинг, пассивные слушатели).
  const progressRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const el = progressRef.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
      el.style.transform = `scaleX(${ratio})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    // с41: на мобильном без backdrop-blur (джанк скролла на слабых Android),
    // фон плотнее; скобки-скосы и градиентная линия — класс header-hud
    <header className="header-hud fixed inset-x-0 top-0 z-50 bg-[#05050a]/95 text-white lg:bg-[#05050a]/85 lg:backdrop-blur-md">
      <nav
        className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-1 px-2.5 sm:gap-3 sm:px-6 lg:px-8"
        aria-label="Основная навигация"
      >
        <Link
          href="/"
          className="logo-link flex shrink-0 items-center gap-2"
          aria-label="ДАРО// — на главную"
          onClick={() => navFallback("/")}
        >
          <Radio className="neon-cyan h-5 w-5" aria-hidden />
          {/* RGB-глитч только на hover/focus ссылки; текст «ДАРО» — literal */}
          <span data-text="ДАРО//" className="logo-glitch font-display text-base tracking-widest sm:text-lg">
            ДАРО<span className="neon-magenta">{"//"}</span>
          </span>
        </Link>

        {/* Центр: 4 ссылки + «Галерея» + «Ещё» — единым блоком, без расталкивания. */}
        <div className="hidden items-center gap-1.5 lg:flex">
          <ul className="hidden items-center gap-5 font-mono-cyber text-[11px] uppercase tracking-[0.15em] text-white/70 lg:flex">
            {NAV_MAIN.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="nav-link"
                  data-active={isActive(pathname, l.href) ? "true" : "false"}
                  onMouseEnter={() => sfx("hover")}
                  onClick={() => {
                    sfx("click");
                    navFallback(l.href);
                  }}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>

          <span aria-hidden className="mx-1.5 h-4 w-px bg-white/15" />

          {/* Галерея — выделенная неоновая кнопка (всегда на виду на десктопе). */}
          <Link
            href="/gallery"
            data-active={isActive(pathname, "/gallery") ? "true" : undefined}
            className={`btn-beam hud-btn hud-btn-magenta btn-scan neon-border-magenta hidden h-10 items-center gap-2 px-3.5 font-mono-cyber text-[11px] uppercase tracking-[0.2em] text-[var(--neon-magenta)] hover:bg-[var(--neon-magenta)]/10 lg:inline-flex ${
              isActive(pathname, "/gallery") ? "bg-[var(--neon-magenta)]/15" : ""
            }`}
            onMouseEnter={() => sfx("hover")}
            onClick={() => {
              sfx("click");
              navFallback("/gallery");
            }}
          >
            <Images className="h-4 w-4" aria-hidden />
            Галерея
          </Link>

          {/* Ещё — панель-индекс: чтение, мир, кодекс, автор. */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                onClick={() => sfx("click")}
                data-active={isMoreActive(pathname) ? "true" : undefined}
                aria-label="Ещё разделы"
                className="hud-btn hud-btn-purple btn-scan hidden h-10 items-center gap-2 border border-white/15 bg-white/[0.03] px-3 font-mono-cyber text-[10px] uppercase tracking-[0.2em] text-white/60 hover:border-[var(--neon-purple)]/50 hover:text-[var(--neon-purple)] data-[active=true]:border-[var(--neon-purple)]/60 data-[active=true]:text-[var(--neon-purple)] lg:inline-flex"
              >
                Ещё
                <ChevronDown className="h-3.5 w-3.5" aria-hidden />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              sideOffset={12}
              className="chamfer-clip w-[min(32rem,calc(100vw-2rem))] rounded-none border border-[rgba(0,240,255,0.22)] bg-[#0a0d14]/95 p-4 shadow-none backdrop-blur-md"
            >
              <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                {NAV_MORE.map((g) => (
                  <div key={g.title}>
                    <p className="font-mono-cyber flex items-center gap-2 px-1 text-[9px] uppercase tracking-[0.35em] text-white/35">
                      <span aria-hidden className="hud-tick text-[var(--neon-purple)]" />
                      {g.title}
                    </p>
                    <ul className="mt-1.5">
                      {g.links.map((l) => (
                        <DropdownMenuItem key={l.href} asChild>
                          <Link
                            href={l.href}
                            className="group cursor-pointer rounded-none px-1 py-2 outline-none transition-colors data-[highlighted]:bg-white/[0.04]"
                          >
                            <span className="font-mono-cyber block text-[11px] uppercase tracking-[0.2em] text-white/70 group-data-[highlighted]:text-[var(--neon-purple)]">
                              {l.label}
                            </span>
                            {l.hint && (
                              <span className="font-mono-cyber mt-0.5 block text-[10px] leading-snug tracking-[0.1em] text-white/50">
                                {l.hint}
                              </span>
                            )}
                          </Link>
                        </DropdownMenuItem>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => {
              sfx("click");
              setSearchOpen(true);
            }}
            aria-label="Поиск по сайту · Ctrl+K"
            title="Поиск · Ctrl+K"
            className="hud-btn hud-btn-purple btn-scan touch-44 group flex h-10 items-center gap-2 border border-white/15 bg-white/[0.03] px-2 font-mono-cyber text-[10px] uppercase tracking-[0.2em] text-white/60 hover:border-[var(--neon-purple)]/50 hover:text-[var(--neon-purple)] sm:px-3"
          >
            <Search className="h-4 w-4" aria-hidden />
            <kbd className="hidden border border-white/15 px-1.5 py-0.5 text-[9px] tracking-[0.15em] text-white/40 group-hover:text-white/60 2xl:inline">
              Ctrl K
            </kbd>
          </button>
          {/* п.59 этап 3: ночной пресет — рядом с поиском (иконка) */}
          <NightToggle compact />
          <CyberAmbientButton />
          <Link
            href="/#subscribe"
            className="hud-cta btn-beam hidden h-10 items-center px-4 font-mono-cyber text-xs uppercase tracking-widest lg:inline-flex"
          >
            Подписаться
          </Link>
          <button
            type="button"
            onClick={() => {
              sfx("click");
              setMenuOpen((v) => !v);
            }}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Закрыть меню" : "Открыть меню"}
            className="hud-btn hud-btn-magenta hud-bracket btn-scan neon-border-magenta inline-flex h-[46px] w-[46px] m-[-3px] items-center justify-center text-[var(--neon-magenta)] [--hud-color:var(--neon-magenta)] sm:h-11 sm:w-11 sm:m-0 lg:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div
          aria-hidden
          onClick={() => {
            sfx("close");
            setMenuOpen(false);
          }}
          className="fixed inset-x-0 bottom-0 top-16 z-0 bg-black/70 backdrop-blur-sm lg:hidden"
        />
      )}
      {menuOpen && (
        // с41: панель — chamfer-панель (рамка — слой ::before); скролл
        // вынесен во внутренний div, чтобы фон-слой не уезжал при прокрутке
        <div
          id="mobile-menu"
          className="chamfer-panel chamfer-menu relative z-10 lg:hidden"
        >
          <div className="max-h-[calc(100dvh-4rem)] overflow-y-auto">
          {/* Галерея — первой строкой, выделенная. */}
          <div className="px-4 pt-4">
            <Link
              href="/gallery"
              onClick={() => {
                sfx("click");
                setMenuOpen(false);
              }}
              data-active={isActive(pathname, "/gallery") ? "true" : undefined}
              className="hud-btn hud-btn-magenta btn-scan neon-border-magenta flex min-h-[48px] items-center gap-3 px-3 py-2.5 font-mono-cyber text-sm uppercase tracking-[0.25em] text-[var(--neon-magenta)]"
            >
              <Images className="h-4 w-4 shrink-0" aria-hidden />
              Галерея
            </Link>
          </div>
          {NAV_MOBILE_GROUPS.map((g) => (
            <div key={g.title} className="px-4 pb-1 pt-4">
              <p className="font-mono-cyber flex items-center gap-3 px-2 text-[9px] font-semibold uppercase tracking-[0.35em] text-[var(--neon-purple)]">
                <span aria-hidden className="hud-tick text-[var(--neon-purple)]" />
                {g.title}
                <span aria-hidden className="h-px flex-1 bg-white/10" />
              </p>
              {/* две колонки: всё меню помещается на один экран 390px */}
              <ul className="mt-1 grid grid-cols-2 gap-x-2">
                {g.links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      onClick={() => {
                        sfx("click");
                        setMenuOpen(false);
                      }}
                      className="menu-link flex min-h-[44px] items-center px-2 font-mono-cyber text-[11px] uppercase leading-snug tracking-[0.18em] text-white/75 hover:text-[var(--neon-purple)] data-[active=true]:bg-[var(--neon-purple)]/10 data-[active=true]:text-[var(--neon-purple)]"
                      data-active={isActive(pathname, l.href) ? "true" : undefined}
                    >
                      {"//"} {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {/* «Шум и свет» + ночной пресет: оба в один тап (§18, п.59 этап 3) */}
          <div className="px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-5">
            <NightToggle className="w-full justify-center" />
            <EffectsToggle className="mt-2 w-full justify-center" />
          </div>
          </div>
        </div>
      )}

      {/* линия прогресса чтения по нижней кромке шапки */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-px">
        <div
          ref={progressRef}
          className="h-full origin-left bg-[var(--neon-cyan)] shadow-[0_0_8px_var(--neon-cyan)]"
          style={{ transform: "scaleX(0)" }}
        />
      </div>

      <SearchPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="relative mt-auto border-t border-white/10 bg-black/80 pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-10 text-white">
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[var(--neon-cyan)] to-transparent"
      />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-10 md:flex-row md:justify-between">
          <div>
            <p className="font-display text-lg tracking-widest">
              ДАРО<span className="neon-magenta">{"//"}</span>
            </p>
            <p className="font-mono-cyber mt-3 max-w-xs text-[10px] uppercase leading-relaxed tracking-[0.25em] text-white/50">
              Цикл романов · город Хи-Мигата · 2147 год · дождь не заканчивается
            </p>
          </div>
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
            <div>
              <p className="font-mono-cyber text-[10px] uppercase tracking-[0.3em] text-white/50">Цикл</p>
              <ul className="font-mono-cyber mt-3 space-y-2 text-[11px] uppercase tracking-[0.2em] text-white/60">
                <li><Link href="/books" className="inline-block py-1.5 -my-1.5 hover:text-[var(--neon-cyan)]">Все тома</Link></li>
                <li><Link href="/books/tom-1" className="inline-block py-1.5 -my-1.5 hover:text-[var(--neon-cyan)]">Том I</Link></li>
                <li><Link href="/books/tom-2" className="inline-block py-1.5 -my-1.5 hover:text-[var(--neon-cyan)]">Том II</Link></li>
                <li><Link href="/books/tom-3" className="inline-block py-1.5 -my-1.5 hover:text-[var(--neon-cyan)]">Том III</Link></li>
              </ul>
            </div>
            <div>
              <p className="font-mono-cyber text-[10px] uppercase tracking-[0.3em] text-white/50">Мир</p>
              <ul className="font-mono-cyber mt-3 space-y-2 text-[11px] uppercase tracking-[0.2em] text-white/60">
                <li><Link href="/world" className="inline-block py-1.5 -my-1.5 hover:text-[var(--neon-cyan)]">Хи-Мигата</Link></li>
                <li><Link href="/map" className="inline-block py-1.5 -my-1.5 hover:text-[var(--neon-cyan)]">Карта города</Link></li>
                <li><Link href="/corporations" className="inline-block py-1.5 -my-1.5 hover:text-[var(--neon-cyan)]">Корпорации</Link></li>
                <li><Link href="/timeline" className="inline-block py-1.5 -my-1.5 hover:text-[var(--neon-cyan)]">Таймлайн 2147</Link></li>
                <li><Link href="/characters" className="inline-block py-1.5 -my-1.5 hover:text-[var(--neon-cyan)]">Персонажи</Link></li>
                <li><Link href="/implants" className="inline-block py-1.5 -my-1.5 hover:text-[var(--neon-cyan)]">Импланты</Link></li>
                <li><Link href="/armory" className="inline-block py-1.5 -my-1.5 hover:text-[var(--neon-cyan)]">Вооружение</Link></li>
                <li><Link href="/chronicles" className="inline-block py-1.5 -my-1.5 hover:text-[var(--neon-cyan)]">Хроники</Link></li>
                <li><Link href="/gallery" className="inline-block py-1.5 -my-1.5 hover:text-[var(--neon-cyan)]">Галерея</Link></li>
              </ul>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <p className="font-mono-cyber text-[10px] uppercase tracking-[0.3em] text-white/50">Прочее</p>
              <ul className="font-mono-cyber mt-3 space-y-2 text-[11px] uppercase tracking-[0.2em] text-white/60">
                <li><Link href="/story" className="inline-block py-1.5 -my-1.5 hover:text-[var(--neon-cyan)]">Суть истории</Link></li>
                <li><Link href="/glossary" className="inline-block py-1.5 -my-1.5 hover:text-[var(--neon-cyan)]">Глоссарий</Link></li>
                <li><Link href="/quiz" className="inline-block py-1.5 -my-1.5 hover:text-[var(--neon-cyan)]">Квиз</Link></li>
                <li><Link href="/schedule" className="inline-block py-1.5 -my-1.5 hover:text-[var(--neon-cyan)]">Расписание выхода</Link></li>
                <li><Link href="/club" className="inline-block py-1.5 -my-1.5 hover:text-[var(--neon-cyan)]">Клуб</Link></li>
                <li><Link href="/sounds" className="inline-block py-1.5 -my-1.5 hover:text-[var(--neon-cyan)]">Звуки</Link></li>
                <li><Link href="/press-kit" className="inline-block py-1.5 -my-1.5 hover:text-[var(--neon-cyan)]">Пресс-кит</Link></li>
                <li><Link href="/author" className="inline-block py-1.5 -my-1.5 hover:text-[var(--neon-cyan)]">Автор</Link></li>
                <li><Link href="/support" className="inline-block py-1.5 -my-1.5 hover:text-[var(--neon-cyan)]">Поддержать автора</Link></li>
                <li><Link href="/#subscribe" className="inline-block py-1.5 -my-1.5 hover:text-[var(--neon-cyan)]">Подписка</Link></li>
                <li><a href={asset("/feed.xml")} className="inline-block py-1.5 -my-1.5 hover:text-[var(--neon-cyan)]">RSS-лента</a></li>
              </ul>
            </div>
          </div>
        </div>
        {/* «Шум и свет» + ночной пресет — под колонками ссылок (§18, п.59) */}
        <div className="mt-10 flex flex-wrap justify-center gap-2">
          <EffectsToggle />
          <NightToggle />
        </div>
        <p className="font-mono-cyber mt-10 border-t border-white/5 pt-6 text-center text-[10px] uppercase tracking-[0.3em] text-white/55">
          © 2026 DarkDaro · Вселенная «Истории Даро» — личный авторский проект
        </p>
        <p className="font-mono-cyber mx-auto mt-3 max-w-2xl text-center text-[9px] uppercase leading-relaxed tracking-[0.2em] text-white/50">
          Все права защищены. Код, персонажи, тексты и идеи — собственность автора; любое использование без письменного разрешения запрещено. Сайт носит ознакомительный характер.
        </p>
      </div>
    </footer>
  );
}
