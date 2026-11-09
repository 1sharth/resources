#!/usr/bin/env python3
"""Build assets/search-index.js from every page: one entry per h2/h3 section."""
import html
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def text(s):
    s = re.sub(r"<(svg|script|style)\b.*?</\1>", " ", s, flags=re.S)
    s = re.sub(r"<[^>]+>", " ", s)
    return re.sub(r"\s+", " ", html.unescape(s)).strip()


def main():
    out = []
    for f in sorted(os.listdir(ROOT)):
        if not f.endswith(".html") or f == "index.html":
            continue
        src = open(os.path.join(ROOT, f), encoding="utf-8").read()
        m = re.search(r"<article class=\"chapter\">(.*)</article>", src, re.S)
        if not m:
            continue
        body = m.group(1)
        h1 = re.search(r"<h1[^>]*>(.*?)</h1>", body, re.S)
        page_title = text(h1.group(1)) if h1 else f
        parts = re.split(r"(?=<h[23][^>]*>)", body)
        for chunk in parts:
            h = re.match(r"<h([23])([^>]*)>(.*?)</h\1>", chunk, re.S)
            if h:
                idm = re.search(r'id="([^"]+)"', h.group(2))
                title = text(h.group(3))
                anchor = idm.group(1) if idm else ""
                rest = chunk[h.end():]
            else:
                title, anchor, rest = page_title, "", chunk
            x = text(rest)[:1200]
            if not title:
                continue
            out.append({"p": f, "pt": page_title, "t": title, "a": anchor, "x": x})
        # uu cards and checklist items as their own entries
        for card in re.finditer(r"<div class=\"uu(?: vocab)?\"[^>]*?(?:id=\"([^\"]+)\")?[^>]*>(.*?)</div>", body, re.S):
            t = re.search(r"<h4[^>]*>(.*?)</h4>", card.group(2), re.S)
            if t:
                out.append({"p": f, "pt": page_title, "t": text(t.group(1)), "a": card.group(1) or "", "x": text(card.group(2))[:400]})
    js = "window.SEARCH_INDEX = " + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n"
    js = js.replace("\ufffd", "\\ufffd")
    open(os.path.join(ROOT, "assets", "search-index.js"), "w", encoding="utf-8").write(js)
    print(f"{len(out)} entries, {len(js) // 1024} KB")


if __name__ == "__main__":
    main()
