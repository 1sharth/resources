#!/usr/bin/env python3
"""Collect every <figure> with an inline SVG into _gallery.html for visual review (not published)."""
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
pages = sys.argv[1:] or sorted(f for f in os.listdir(ROOT) if f.endswith(".html") and not f.startswith("_") and f != "index.html")
out = []
n = 0
for f in pages:
    src = open(os.path.join(ROOT, f), encoding="utf-8").read()
    for i, m in enumerate(re.finditer(r"<figure\b.*?</figure>", src, re.S)):
        if "<svg" not in m.group(0):
            continue
        n += 1
        out.append(f'<h3 style="font:600 14px var(--mono);margin:28px 0 6px">{n}. {f} · fig {i + 1}</h3>{m.group(0)}')
head = open(os.path.join(ROOT, "method.html"), encoding="utf-8").read().split("<body")[0]
html = head + '<body><article class="chapter"><h1>Diagram gallery</h1>' + "\n".join(out) + "</article></body></html>"
open(os.path.join(ROOT, "_gallery.html"), "w", encoding="utf-8").write(html)
print(n, "figures")
