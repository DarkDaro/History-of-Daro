#!/usr/bin/env python3
"""Сервер приёмки статического экспорта «Истории Даро».

Раздаёт out/ по префиксу /History-of-Daro — как GitHub Pages
прода-сайт, приёмочные скрипты (verify-*.cjs) ходят на
http://localhost:8901/History-of-Daro/.

Запуск: python3 scripts/serve-acceptance.py [порт]
Сборка должна быть готова: npm run build:static.
"""
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "out"
PREFIX = "/History-of-Daro"


class Handler(SimpleHTTPRequestHandler):
    def translate_path(self, path: str) -> str:
        # рерайт префикса GitHub Pages на корень out/
        if path.startswith(PREFIX):
            path = path[len(PREFIX):] or "/"
        # query-string как у Pages: RSC-запросы вида __next._tree.txt?_rsc=…
        # должны отдавать файл (сессия 27: без этого — консольные 404
        # в verify-nav2 при идентичном проде)
        path, _, _ = path.partition("?")
        # директории SimpleHTTPRequestHandler обслужит через index.html
        return str(OUT / path.lstrip("/"))

    def log_message(self, *args):
        pass  # приёмка шумит ресурс-записями — лог не нужен


def main() -> None:
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8901
    if not (OUT / "index.html").exists():
        sys.exit("нет out/index.html — сначала npm run build:static")
    print(f"приёмка: http://localhost:{port}{PREFIX}/  (out/ = {OUT})")
    ThreadingHTTPServer(("127.0.0.1", port), Handler).serve_forever()


if __name__ == "__main__":
    main()
