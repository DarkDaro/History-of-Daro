#!/usr/bin/env python3
"""archive/art-versions/ — архив всех исторических версий артов из git-истории.

Каждая версия файла public/img/**, отличающаяся от текущей, выкладывается
в архив с хронологическим индексом v1, v2... (без SHA — история переписывается,
даты и содержимое стабильны). Запуск: python3 scripts/extract-old-arts.py
"""
import subprocess
from pathlib import Path

ROOT = Path("/home/z/my-project")
DEST = ROOT / "archive" / "art-versions"


def run(*args: str) -> str:
    return subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True, check=True).stdout


def main() -> None:
    paths = [l for l in run("ls-files", "public/img").splitlines() if l.strip()]
    rows: list[tuple[str, str, str, int]] = []  # path, version, date, bytes
    total = 0
    for path in sorted(paths):
        log = run("log", "--all", "--format=%H %ad", "--date=short", "--", path)
        if not log.strip():
            continue
        seen: dict[str, str] = {}  # blob -> date (first occurrence)
        for line in log.splitlines():
            sha, date = line.split()
            try:
                blob = run("rev-parse", f"{sha}:{path}").strip()
            except subprocess.CalledProcessError:
                continue  # файл не существовал в этом коммите
            seen.setdefault(blob, date)
        try:
            current = run("rev-parse", f"HEAD:{path}").strip()
        except subprocess.CalledProcessError:
            current = None
        old_blobs = [(b, d) for b, d in seen.items() if b != current]
        # хронологический порядок по дате первого появления
        old_blobs.sort(key=lambda x: x[1])
        ext = Path(path).suffix
        rel = Path(path).relative_to("public")
        for i, (blob, date) in enumerate(old_blobs, 1):
            content = subprocess.run(["git", "cat-file", "blob", blob], cwd=ROOT, capture_output=True, check=True).stdout
            out = DEST / rel.parent / f"{rel.stem}.v{i}{ext}"
            out.parent.mkdir(parents=True, exist_ok=True)
            out.write_bytes(content)
            rows.append((path, f"v{i}", date, len(content)))
            total += 1

    readme = ["# art-versions — архивные версии артов", "",
              "Старые версии каждого изображения из `public/img/`, заменённые в ходе",
              "визуальных аудитов (с55, с60–62, с74→с77, с78 и далее). Извлечены из",
              "git-истории (содержимое байт-в-байт; индекс хронологический, v1 — самая",
              "ранняя). Текущая (принятая) версия живёт в `public/img/`, в архив не кладётся.", "",
              "| файл (прод) | версия | дата коммита | байт |", "| --- | --- | --- | --- |"]
    for path, ver, date, size in rows:
        readme.append(f"| `{path}` | {ver} | {date} | {size} |")
    readme += ["", "Смежные архивы: `archive/2026-12-14/gen-art-sources/` (PNG-исходники",
               "портретов с60–62), `archive/2026-12-14/replaced-portraits/`. Реестр промптов —",
               "`ART-PROMPTS.md` в корне репозитория.", ""]
    (DEST / "README.md").write_text("\n".join(readme), encoding="utf-8")
    print(f"OK: {total} старых версий -> {DEST}")


if __name__ == "__main__":
    main()
