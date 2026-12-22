#!/usr/bin/env python3
"""С59: пин actions по SHA в deploy.yml и composite action,
nightly-воркфлоу полного регресса, BACKLOG п.52/67."""
import pathlib

R = pathlib.Path("/home/z/my-project")

# ---------- deploy.yml: пин по SHA ----------
p = R / ".github/workflows/deploy.yml"
s = p.read_text(encoding="utf-8")
pins = {
    "actions/checkout@v4": "actions/checkout@11d5960a326750d5838078e36cf38b85af677262 # v4",
    "reviewdog/action-actionlint@v1": "reviewdog/action-actionlint@63472f129a96809089d4399247e62e489ab2d3ec # v1",
    "treosh/lighthouse-ci-action@v12": "treosh/lighthouse-ci-action@3e7e23fb74242897f95c0ba9cabad3d0227b9b18 # v12",
    "actions/configure-pages@v5": "actions/configure-pages@983d7736d9b0ae728b81ab479565c72886d7745b # v5",
    "actions/upload-pages-artifact@v3": "actions/upload-pages-artifact@56afc609e74202658d3ffba0e8f6dda462b719fa # v3",
    "actions/deploy-pages@v4": "actions/deploy-pages@d6db90164ac5ed86f2b6aed7e0febac5b3c0c03e # v4",
}
for a, b in pins.items():
    assert a in s, a
    s = s.replace(a, b)
s = s.replace("# Автодеплой статической версии сайта на GitHub Pages.\n# Pages включается автоматически (enablement: true в configure-pages).",
              "# Автодеплой статической версии сайта на GitHub Pages.\n# Pages включается автоматически (enablement: true в configure-pages).\n# Все actions запинены по SHA коммитов (с59, supply-chain): теги\n# @v4/@v12 двигаются, SHA неизменяем. Обновление — новая пара\n# «SHA # версия» с коммитом.")
p.write_text(s, encoding="utf-8")
print("deploy.yml ok")

# ---------- composite action: пин setup-node ----------
p = R / ".github/actions/setup-build/action.yml"
s = p.read_text(encoding="utf-8")
old = "    - uses: actions/setup-node@v4"
new = "    - uses: actions/setup-node@49933ea5288caeca8642d1e84afbd3f7d6820020 # v4 (пин по SHA, с59)"
assert old in s
p.write_text(s.replace(old, new), encoding="utf-8")
print("setup-build ok")
