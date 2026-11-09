#!/usr/bin/env python3
"""Build an Anki import file (tab-separated, HTML allowed) from the guide.

Cards come from four sources:
  * quiz questions        front: prompt + options        back: correct option + explanation
  * false friends (.misfit) front: "Looks like ... why not?" back: why it fails, breaking input, use instead
  * unknown unknowns (.uu)  front: name                   back: explanation + "Use it"
  * pause-and-think         front: question               back: answer (first 900 chars)

Output: ../anki/deductive_problem_solver.tsv  (import in Anki: File > Import, fields separated by Tab,
"Allow HTML in fields" on; field 1 = Front, field 2 = Back, field 3 = Tags).
"""
import html
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(os.path.dirname(ROOT), "anki")


def clean(s, limit=None):
    s = re.sub(r"<(svg|script|style)\b.*?</\1>", " ", s, flags=re.S)
    s = re.sub(r"<(?!/?(b|i|em|strong|code|br|sub|sup)\b)[^>]+>", " ", s)
    s = re.sub(r"\s+", " ", s).strip()
    if limit and len(s) > limit:
        s = s[:limit].rsplit(" ", 1)[0] + " …"
    return s.replace("\t", " ")


def text(s):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s))).strip()


def manifest_titles():
    src = open(os.path.join(ROOT, "assets", "manifest.js"), encoding="utf-8").read()
    return {f: t for f, t in re.findall(r'\["([a-z0-9-]+\.html)", "([^"]+)"', src)}


def main():
    titles = manifest_titles()
    rows, seen = [], set()

    def add(front, back, tags):
        key = text(front)[:200]
        if not key or key in seen or not text(back):
            return
        seen.add(key)
        rows.append((front, back, tags))

    for f in sorted(os.listdir(ROOT)):
        if not f.endswith(".html") or f == "index.html" or f.startswith("_"):
            continue
        src = open(os.path.join(ROOT, f), encoding="utf-8").read()
        stem = f[:-5]
        where = f'<br><i>{html.escape(titles.get(f, stem))}</i>'
        tag = "dps " + stem

        for q in re.finditer(r'<div class="quiz-q">(.*?)</div>\s*(?=<div class="quiz-q">|</div>)', src, re.S):
            body = q.group(1)
            p = re.search(r'<p class="quiz-prompt">(.*?)</p>', body, re.S)
            opts = re.findall(r"<li( data-correct)?>(.*?)</li>", body, re.S)
            ex = re.search(r'<p class="quiz-explain">(.*?)</p>', body, re.S)
            if not p or not opts:
                continue
            letters = "ABCDEFG"
            front = clean(p.group(1)) + "<br><br>" + "<br>".join(f"{letters[i]}. {clean(o[1])}" for i, o in enumerate(opts))
            right = [f"{letters[i]}. {clean(o[1])}" for i, o in enumerate(opts) if o[0]]
            back = "<b>" + (right[0] if right else "") + "</b>" + ("<br><br>" + clean(ex.group(1)) if ex else "") + where
            add(front, back, tag + " quiz")

        for m in re.finditer(r'<div class="misfit"[^>]*>(.*?)</dl>\s*</div>', src, re.S):
            body = m.group(1)
            head = re.search(r'<p class="misfit-head">(?:<span>.*?</span>)?(.*?)</p>', body, re.S)
            pairs = re.findall(r"<dt[^>]*>(.*?)</dt>\s*<dd>(.*?)</dd>", body, re.S)
            if not head or not pairs:
                continue
            d = {text(k).lower(): clean(v) for k, v in pairs}
            front = "Looks like it fits: <b>" + clean(head.group(1)) + "</b><br>Why might it fail, and what should you use instead?"
            parts = []
            for k in ("why it fails", "breaking input", "use instead", "tell-tale sign"):
                if k in d:
                    parts.append(f"<b>{k.capitalize()}:</b> {d[k]}")
            add(front, "<br>".join(parts) + where, tag + " false-friend")

        for m in re.finditer(r'<div class="uu( vocab)?"[^>]*>(.*?)</div>', src, re.S):
            vocab, body = bool(m.group(1)), m.group(2)
            h = re.search(r"<h4[^>]*>(.*?)</h4>", body, re.S)
            if not h:
                continue
            paras = re.findall(r"<p( class=\"[a-z-]+\")?>(.*?)</p>", body, re.S)
            back = "<br><br>".join(clean(p[1]) for p in paras)
            if f == "fallacies.html":
                add("Fallacy: <b>" + clean(h.group(1)) + "</b><br>How does it sound in a meeting, and how would you defuse it without naming it?", back + where, tag + " fallacy")
            elif vocab:
                add("Term: <b>" + clean(h.group(1)) + "</b><br>What does it mean, and how would you use it in a sentence?", back + where, tag + " vocabulary")
            else:
                add("Unknown unknown: <b>" + clean(h.group(1)) + "</b><br>What is it, and when does it matter?", back + where, tag + " unknown-unknown")

        for m in re.finditer(r'<div class="scenario" id="[^"]+">(.*?)<details class="sc-answer">.*?<p class="sc-idea">(.*?)</p>', src, re.S):
            body = m.group(1)
            head = re.search(r'<p class="sc-head">(?:<span>.*?</span>)?(.*?)</p>', body, re.S)
            prompt = re.search(r'<p class="sc-prompt">(.*?)</p>', body, re.S)
            ctx = re.search(r'<p class="sc-context">(.*?)</p>', body, re.S)
            if head and prompt:
                front = "<b>" + clean(head.group(1)) + "</b><br>" + (clean(ctx.group(1), 400) + "<br>" if ctx else "") + clean(prompt.group(1)) + "<br><i>Say your answer aloud first.</i>"
                add(front, clean(m.group(2)) + where, tag + " conversation")

        for m in re.finditer(r'<details class="think"[^>]*>\s*<summary><span class="q">(.*?)</span></summary>\s*<div class="a">(.*?)</div>\s*</details>', src, re.S):
            add(clean(m.group(1)), clean(m.group(2), 900) + where, tag + " think")

    os.makedirs(OUT_DIR, exist_ok=True)
    out = os.path.join(OUT_DIR, "deductive_problem_solver.tsv")
    with open(out, "w", encoding="utf-8") as fh:
        fh.write("#separator:tab\n#html:true\n#columns:Front\tBack\tTags\n#tags column:3\n")
        for r in rows:
            fh.write("\t".join(r) + "\n")
    # Same cards for the in-guide review page (review.html), with stable ids.
    import hashlib, json
    cards = []
    for front, back, tags in rows:
        cid = hashlib.sha1(text(front).encode("utf-8")).hexdigest()[:10]
        cards.append({"i": cid, "f": front, "b": back, "t": tags.split()[-1], "c": tags.split()[1] if len(tags.split()) > 2 else ""})
    js = "window.CARDS = " + json.dumps(cards, ensure_ascii=False, separators=(",", ":")) + ";\n"
    js = js.replace("\ufffd", "\\ufffd")
    open(os.path.join(ROOT, "assets", "cards.js"), "w", encoding="utf-8").write(js)
    counts = {}
    for _, _, t in rows:
        k = t.split()[-1]
        counts[k] = counts.get(k, 0) + 1
    print(len(rows), "cards", counts, "->", out)


if __name__ == "__main__":
    main()
