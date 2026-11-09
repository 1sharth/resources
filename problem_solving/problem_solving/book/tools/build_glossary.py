#!/usr/bin/env python3
"""Extract vocabulary cards from comm-vocabulary.html into assets/glossary.js.

Each card: <div class="uu vocab" id="v-..." data-term="a|b"> <h4>Title</h4> <p class="v-def">...</p>
app.js uses the result to underline the first use of each term on every page.
"""
import html
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GENERIC = {"cache", "queue", "log", "index", "test", "lock", "thread", "state", "event", "batch", "latency", "throughput"}


def text(s):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s))).strip()


def main():
    src = open(os.path.join(ROOT, "comm-vocabulary.html"), encoding="utf-8").read()
    out, seen_forms = [], set()
    for m in re.finditer(r'<div class="uu vocab"([^>]*)>(.*?)</div>', src, re.S):
        attrs, body = m.group(1), m.group(2)
        idm = re.search(r'id="([^"]+)"', attrs)
        tm = re.search(r'data-term="([^"]+)"', attrs)
        h = re.search(r"<h4[^>]*>(.*?)</h4>", body, re.S)
        d = re.search(r'<p class="v-def">(.*?)</p>', body, re.S)
        if not (idm and tm and h and d):
            continue
        forms = []
        for f in html.unescape(tm.group(1)).split("|"):
            f = f.strip().lower()
            if len(f) < 3 or f in GENERIC or f in seen_forms:
                continue
            seen_forms.add(f)
            forms.append(f)
        if forms:
            out.append({"i": idm.group(1), "t": text(h.group(1)), "f": forms, "d": text(d.group(1))})
    js = "window.GLOSSARY = " + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n"
    open(os.path.join(ROOT, "assets", "glossary.js"), "w", encoding="utf-8").write(js)
    print(len(out), "terms,", sum(len(g["f"]) for g in out), "surface forms,", len(js) // 1024, "KB")


if __name__ == "__main__":
    main()
