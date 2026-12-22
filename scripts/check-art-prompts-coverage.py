#!/usr/bin/env python3
# с81: сверка ART-PROMPTS.md с фактическими изображениями public/img
import re, pathlib
root = pathlib.Path('/home/z/my-project')
md = (root / 'ART-PROMPTS.md').read_text(encoding='utf-8')
table_paths = set(re.findall(r'`(public/img/[^`\s]+\.(?:webp|png|jpe?g))`', md))
actual = {
    str(p.relative_to(root))
    for p in (root / 'public' / 'img').rglob('*')
    if p.is_file() and p.suffix.lower() in {'.webp', '.png', '.jpg', '.jpeg'}
}
missing_in_md = sorted(actual - table_paths)
stale_in_md = sorted(table_paths - actual)
print(f'фактических изображений public/img: {len(actual)}')
print(f'из них упомянуты в ART-PROMPTS.md: {len(actual) - len(missing_in_md)}')
print(f'— НЕТ в реестре ({len(missing_in_md)}):')
for p in missing_in_md:
    print('  +', p)
print(f'— в реестре, но файла нет ({len(stale_in_md)}):')
for p in stale_in_md:
    print('  -', p)
