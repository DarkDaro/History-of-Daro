import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/* ------------------------------------------------------------
   basePath в usePathname() на прямых заходах (статический
   экспорт, Next 16): первый гидрейт возвращает
   «/History-of-Daro/books/», из-за чего клиентские сравнения
   маршрутов (подсветка навигации, тема эфира) молча не
   сходятся. Срезаем префикс тем же источником правды, что и
   asset() в content/shared: NEXT_PUBLIC_BASE_PATH.
   ------------------------------------------------------------ */

const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "")

export function stripBasePath(path: string | null): string {
  if (!path) return "/"
  if (!BASE_PATH) return path
  return path.startsWith(`${BASE_PATH}/`) || path === BASE_PATH
    ? path.slice(BASE_PATH.length) || "/"
    : path
}
