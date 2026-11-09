#!/usr/bin/env python3
"""Structural lint for chapter pages.

Usage:  python3 -I tools/lint.py page.html [...]   |   --all
Checks: tag balance, required head/scripts, one h1, unique ids, h2 ids,
allowed external hosts, internal links point at real files, quiz shape,
SVG markers referenced exist, no inline <script>/<style> inside article.
"""
import os
import re
import sys
from html.parser import HTMLParser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr",
        "path", "line", "rect", "circle", "ellipse", "polyline", "polygon", "stop", "use"}
ALLOWED_HOSTS = ("https://fonts.googleapis.com", "https://fonts.gstatic.com", "https://cdnjs.cloudflare.com")


class P(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack, self.errors, self.ids, self.h1, self.links, self.srcs = [], [], {}, 0, [], []
        self.marker_ids, self.marker_refs = set(), set()

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        line = self.getpos()[0]
        if "id" in a:
            if a["id"] in self.ids:
                self.errors.append(f"line {line}: duplicate id '{a['id']}' (first at {self.ids[a['id']]})")
            self.ids[a["id"]] = line
        if tag == "h1":
            self.h1 += 1
        if tag == "a" and a.get("href"):
            self.links.append((line, a["href"]))
        for k in ("src", "href"):
            if tag in ("script", "link") and a.get(k):
                self.srcs.append((line, a[k]))
        if tag == "marker" and "id" in a:
            self.marker_ids.add(a["id"])
        for k in ("marker-end", "marker-start", "marker-mid"):
            if k in a:
                m = re.match(r"url\(#([^)]+)\)", a[k])
                if m:
                    self.marker_refs.add(m.group(1))
        if tag not in VOID:
            self.stack.append((tag, line))

    def handle_startendtag(self, tag, attrs):
        a = dict(attrs)
        if "id" in a:
            if a["id"] in self.ids:
                self.errors.append(f"line {self.getpos()[0]}: duplicate id '{a['id']}'")
            self.ids[a["id"]] = self.getpos()[0]
        for k in ("marker-end", "marker-start", "marker-mid"):
            if k in a:
                m = re.match(r"url\(#([^)]+)\)", a[k])
                if m:
                    self.marker_refs.add(m.group(1))

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        line = self.getpos()[0]
        if not self.stack:
            self.errors.append(f"line {line}: stray </{tag}>")
            return
        if self.stack[-1][0] == tag:
            self.stack.pop()
            return
        # implicit closes for p/li/td etc.
        names = [t for t, _ in self.stack]
        if tag in names:
            while self.stack and self.stack[-1][0] != tag:
                t, l = self.stack.pop()
                if t not in ("p", "li", "td", "th", "tr", "dt", "dd", "option"):
                    self.errors.append(f"line {line}: <{t}> opened at {l} not closed before </{tag}>")
            self.stack.pop()
        else:
            self.errors.append(f"line {line}: </{tag}> without matching open tag")


def lint(path):
    src = open(path, encoding="utf-8").read()
    name = os.path.basename(path)
    p = P()
    p.feed(src)
    errs = list(p.errors)
    for t, l in p.stack:
        if t not in ("p", "li"):
            errs.append(f"unclosed <{t}> from line {l}")
    if name != "index.html":
        if not src.lstrip().lower().startswith("<!doctype html>"):
            errs.append("missing <!doctype html>")
        for need in ("assets/style.css", "assets/manifest.js", "assets/app.js", "highlight.js/11.9.0/highlight.min.js"):
            if need not in src:
                errs.append(f"head missing {need}")
        if '<article class="chapter">' not in src:
            errs.append('missing <article class="chapter">')
        if p.h1 != 1:
            errs.append(f"expected exactly one <h1>, found {p.h1}")
    for line, s in p.srcs:
        if s.startswith("http") and not s.startswith(ALLOWED_HOSTS):
            errs.append(f"line {line}: external resource not allowed: {s}")
    files = set(os.listdir(ROOT))
    for line, h in p.links:
        if h.startswith(("http://", "https://", "#", "mailto:")):
            continue
        f = h.split("#")[0]
        if f and f not in files:
            errs.append(f"line {line}: link to missing page {h}")
    for h2 in re.finditer(r"<h2(?![^>]*\bid=)[^>]*>", src):
        errs.append(f"line {src.count(chr(10), 0, h2.start()) + 1}: <h2> without id")
    for ref in p.marker_refs - p.marker_ids:
        errs.append(f"marker url(#{ref}) referenced but not defined")
    art = re.search(r"<article class=\"chapter\">(.*)</article>", src, re.S)
    if art and re.search(r"<(script|style)\b", art.group(1)):
        errs.append("inline <script>/<style> inside article (not allowed)")
    for q in re.finditer(r"<div class=\"quiz-q\">(.*?)</div>\s*(?=<div class=\"quiz-q\">|</div>)", src, re.S):
        n = q.group(1).count("data-correct")
        if n != 1:
            errs.append(f"line {src.count(chr(10), 0, q.start()) + 1}: quiz question has {n} correct options (need 1)")
    for m in re.finditer(r"—", re.sub(r"<pre.*?</pre>", "", src, flags=re.S)):
        pass
    return errs


def main(argv):
    files = argv[1:]
    if files == ["--all"]:
        files = sorted(os.path.join(ROOT, f) for f in os.listdir(ROOT) if f.endswith(".html"))
    bad = 0
    for f in files:
        errs = lint(f)
        if errs:
            bad += 1
            print(f"== {os.path.basename(f)}: {len(errs)} problem(s)")
            for e in errs[:40]:
                print("  ", e)
        else:
            print(f"ok {os.path.basename(f)}")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
