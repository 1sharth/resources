#!/usr/bin/env python3
"""Compile Paper Hierarchy (4 tracks, 94 unique papers) + 159 Daily Paper Explainers into local branded HTML."""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path("/mnt/NewVolume/projects/avg_programmer/cse_material")
sys.path.insert(0, str(ROOT / "scripts"))

from track_builder import GOOGLE_FONTS, esc, render_diagram_figure

OUT_DIR = ROOT / "papers"
PAGES_DIR = OUT_DIR / "pages"
DATA_OUT_DIR = OUT_DIR / "data"

KATEX_HEAD = (
    '<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css">\n'
    '<script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"></script>\n'
    '<script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js" '
    'onload="renderMathInElement(document.body,{delimiters:[{left:\'\\\\[\',right:\'\\\\]\',display:true},{left:\'$$\',right:\'$$\',display:true},{left:\'\\\\(\',right:\'\\\\)\',display:false},{left:\'$\',right:\'$\',display:false}]});"></script>'
)


def render_score_bars_svg(vis: dict, title: str) -> str:
    items = vis.get("items") or []
    if not items:
        return ""
    vmax = float(vis.get("max") or max(float(it.get("value", 0)) for it in items) or 1)
    unit = vis.get("unit", "")
    row_h = 34
    label_w = 230
    bar_max_w = 390
    h = 24 + len(items) * row_h + 10
    w = label_w + bar_max_w + 110
    parts = []
    for idx, it in enumerate(items):
        y = 18 + idx * row_h
        val = float(it.get("value", 0))
        bw = max(3.0, (val / vmax) * bar_max_w) if vmax > 0 else 3.0
        emph = bool(it.get("emphasized"))
        fill = "var(--accent-tint)" if emph else "var(--bg-inset)"
        stroke = "var(--accent)" if emph else "var(--border-strong)"
        tcol = "var(--accent)" if emph else "var(--text-primary)"
        lbl = str(it.get("label", ""))[:32]
        val_txt = f"{val:g}{unit}"
        parts.append(f'<text x="{label_w - 10}" y="{y + 15}" text-anchor="end" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12">{esc(lbl)}</text>')
        parts.append(f'<rect x="{label_w}" y="{y + 2}" width="{bw:.1f}" height="18" rx="3" fill="{fill}" stroke="{stroke}" stroke-width="1.2"/>')
        parts.append(f'<text x="{label_w + bw + 8:.1f}" y="{y + 15}" fill="{tcol}" font-family="var(--font-mono)" font-size="11.5" font-weight="600">{esc(val_txt)}</text>')
    return f'<svg class="diagram-svg" viewBox="0 0 {w} {h}" role="img" aria-label="{esc(title)}">{"".join(parts)}</svg>'


def render_concept_svg(vis: dict, title: str) -> str:
    labels = vis.get("labels") or []
    if not labels:
        return ""
    n = min(5, len(labels))
    box_w = 135
    gap = 30
    w = 32 + n * box_w + max(0, n - 1) * gap
    h = 110
    parts = [
        '<defs><marker id="pc-arr" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">'
        '<path d="M0 0.5L6.5 3.5L0 6.5Z" fill="var(--text-primary)"/></marker></defs>'
    ]
    for idx, lbl in enumerate(labels[:n]):
        x = 16 + idx * (box_w + gap)
        emph = idx == n - 1
        fill = "var(--accent-tint)" if emph else "var(--bg-surface)"
        stroke = "var(--accent)" if emph else "var(--border-strong)"
        parts.append(f'<rect x="{x}" y="26" width="{box_w}" height="48" rx="5" fill="{fill}" stroke="{stroke}" stroke-width="1.2"/>')
        parts.append(f'<text x="{x + box_w/2}" y="54" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="11.5" font-weight="500">{esc(str(lbl)[:20])}</text>')
        if idx < n - 1:
            parts.append(f'<line x1="{x + box_w}" y1="50" x2="{x + box_w + gap - 2}" y2="50" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#pc-arr)"/>')
    return f'<svg class="diagram-svg" viewBox="0 0 {w} {h}" role="img" aria-label="{esc(title)}">{"".join(parts)}</svg>'


def render_visual_block(b: dict) -> tuple[str, int]:
    v = b.get("visual") or {}
    kind = v.get("kind", "")
    title = b.get("title", "Figure")
    caption = b.get("caption") or b.get("altText") or ""

    if kind == "score-bars":
        svg = render_score_bars_svg(v, title)
        if svg:
            return render_diagram_figure(svg, f"{title} — {caption}".strip(" —"), False, True), 1
    if kind == "paper-concept":
        svg = render_concept_svg(v, title)
        if svg:
            return render_diagram_figure(svg, f"{title} — {caption}".strip(" —"), False, True), 1
    if kind == "corpus-flywheel" and v.get("iterations"):
        iters = v["iterations"]
        box_w, gap = 148, 26
        w = 32 + len(iters) * box_w + max(0, len(iters) - 1) * gap
        parts = ['<defs><marker id="fw-arr" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0.5L6.5 3.5L0 6.5Z" fill="var(--text-primary)"/></marker></defs>']
        for idx, it in enumerate(iters):
            x = 16 + idx * (box_w + gap)
            parts.append(f'<rect x="{x}" y="20" width="{box_w}" height="62" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/>')
            parts.append(f'<text x="{x + box_w/2}" y="44" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="11.5" font-weight="600">{esc(it.get("title",""))}</text>')
            parts.append(f'<text x="{x + box_w/2}" y="64" text-anchor="middle" fill="var(--accent)" font-family="var(--font-mono)" font-size="10.5">{esc(it.get("metric",""))}</text>')
            if idx < len(iters) - 1:
                parts.append(f'<line x1="{x + box_w}" y1="51" x2="{x + box_w + gap - 2}" y2="51" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#fw-arr)"/>')
        svg = f'<svg class="diagram-svg" viewBox="0 0 {w} 105" role="img" aria-label="{esc(title)}">{"".join(parts)}</svg>'
        return render_diagram_figure(svg, f"{title} — {caption}".strip(" —"), False, True), 1

    # Clean structured figure card for specialized topologies
    alt = b.get("altText") or caption or title
    return f'<aside class="callout"><div class="callout-title">Figure · {esc(title)}</div><p>{esc(alt)}</p></aside>', 0


def render_daily_body(exp: dict, sources_map: dict[str, dict]) -> tuple[str, int]:
    parts: list[str] = []
    d_cnt = 0
    if exp.get("dek"):
        parts.append(f'<p class="ie-chapter-lede">{esc(exp["dek"])}</p>')

    for sec in exp.get("sections", []):
        if sec.get("title"):
            parts.append(f'<h2>{esc(sec["title"])}</h2>')
        if sec.get("lede"):
            parts.append(f'<p style="color:var(--text-secondary)">{esc(sec["lede"])}</p>')

        for b in sec.get("blocks", []):
            bk = b.get("kind")
            if bk == "paragraph":
                parts.append(f'<p>{esc(b.get("text", ""))}</p>')
            elif bk == "callout":
                tone = b.get("tone", "")
                is_warn = tone in ("warning", "caution", "pitfall")
                parts.append(f'<aside class="callout{" callout-warn" if is_warn else ""}"><div class="callout-title">{esc(b.get("label") or b.get("title") or "Key note")}</div><p>{esc(b.get("text", ""))}</p></aside>')
            elif bk == "equation":
                tex = b.get("tex", "")
                lbl = b.get("label", "Equation")
                plain = b.get("plain", "")
                parts.append(f'<aside class="callout"><div class="callout-title">{esc(lbl)}</div><p>\\[{esc(tex)}\\]</p>{f"<p>{esc(plain)}</p>" if plain else ""}</aside>')
            elif bk == "visual":
                html_fig, dc = render_visual_block(b)
                parts.append(html_fig)
                d_cnt += dc
            elif bk == "check":
                choices = b.get("choices") or []
                opts = "".join(f'<li>{esc(c.get("label", ""))}</li>' for c in choices)
                ans_id = b.get("answerId") or b.get("correctId")
                ans_lbl = next((c.get("label", "") for c in choices if c.get("id") == ans_id), "")
                expl = b.get("explanation", "")
                parts.append(
                    f'<div class="callout"><div class="callout-title">{esc(b.get("label", "Check"))}</div>'
                    f'<p>{esc(b.get("prompt", ""))}</p><ul>{opts}</ul>'
                    f'<details style="margin-top:8px"><summary style="cursor:pointer;font:600 12px var(--font-mono);color:var(--accent)">Reveal answer</summary>'
                    f'{f"<p style=\"margin-top:6px\"><strong>Answer:</strong> {esc(ans_lbl)}</p>" if ans_lbl else ""}'
                    f'{f"<p>{esc(expl)}</p>" if expl else ""}</details></div>'
                )
            elif bk == "links":
                sids = b.get("sourceIds") or []
                lis = []
                for sid in sids:
                    src = sources_map.get(sid)
                    if src and src.get("url"):
                        lis.append(f'<li><a href="{esc(src["url"])}" target="_blank" rel="noopener noreferrer">{esc(src.get("label") or src.get("title") or src["url"])}</a></li>')
                if lis:
                    parts.append(f'<h3>{esc(b.get("title", "Sources"))}</h3><ul>{"".join(lis)}</ul>')

    if exp.get("sources"):
        src_list = exp["sources"]
        if isinstance(src_list, list):
            lis = "".join(
                f'<li><a href="{esc(s.get("url", "#"))}" target="_blank" rel="noopener noreferrer">{esc(s.get("label") or s.get("title") or s.get("url", ""))}</a></li>'
                for s in src_list if s.get("url")
            )
            if lis:
                parts.append(f"<h2>Paper &amp; reference links</h2><ul>{lis}</ul>")

    return "\n".join(parts), d_cnt


def main():
    PAGES_DIR.mkdir(parents=True, exist_ok=True)
    DATA_OUT_DIR.mkdir(parents=True, exist_ok=True)

    with open(ROOT / "data/content-index.json", encoding="utf-8") as f:
        idx = json.load(f)
    ph = idx["paperHierarchy"]

    with open(ROOT / "data/raw/fanout_daily_papers.json", encoding="utf-8") as f:
        dp_raw = json.load(f)
    daily_meta = dp_raw["dailyMeta"]
    explainers = dp_raw["explainers"]

    # Sidebar nav grouped by year-month
    by_ym: dict[str, list[dict]] = {}
    for p in daily_meta:
        ym = (p.get("date") or "Archive")[:7]
        by_ym.setdefault(ym, []).append({"slug": p["id"], "title": p["title"]})

    nav_groups = [{
        "title": "Daily Papers",
        "modules": [
            {"number": ym, "title": f"{len(items)} papers", "units": items}
            for ym, items in sorted(by_ym.items(), reverse=True)
        ],
    }]
    with open(DATA_OUT_DIR / "nav.js", "w", encoding="utf-8") as f:
        f.write("window.COURSE_NAV = ")
        json.dump({"title": "Papers & Daily", "groups": nav_groups}, f, separators=(",", ":"), ensure_ascii=False)
        f.write(";\n")

    total_diagrams = 0
    for pos, p in enumerate(daily_meta):
        pid = p["id"]
        exp = explainers.get(pid, {})
        sources_list = exp.get("sources") or []
        sources_map = {s["id"]: s for s in sources_list if isinstance(s, dict) and s.get("id")}
        body_html, d_cnt = render_daily_body(exp, sources_map)
        total_diagrams += d_cnt
        wc = len(re.sub(r"<[^>]+>", " ", body_html).split())
        prev_u = (daily_meta[pos - 1]["id"], daily_meta[pos - 1]["title"]) if pos > 0 else None
        next_u = (daily_meta[pos + 1]["id"], daily_meta[pos + 1]["title"]) if pos + 1 < len(daily_meta) else None

        prev_html = f'<a class="nav-card" href="{esc(prev_u[0])}.html"><div class="nav-card-dir">← Newer</div><div class="nav-card-title">{esc(prev_u[1])}</div></a>' if prev_u else ""
        next_html = f'<a class="nav-card" href="{esc(next_u[0])}.html" style="text-align:right"><div class="nav-card-dir">Older →</div><div class="nav-card-title">{esc(next_u[1])}</div></a>' if next_u else ""
        orig_link = f'<a class="meta-pill is-accent" href="{esc(p["url"])}" target="_blank" rel="noopener noreferrer" style="text-decoration:none">arXiv / Paper ↗</a>' if p.get("url") else ""

        page_html = f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{esc(exp.get("title") or p["title"])} — Papers</title>
  {GOOGLE_FONTS}
  {KATEX_HEAD}
  <link rel="stylesheet" href="../../assets/brand.css">
  <link rel="stylesheet" href="../../assets/reader.css">
</head>
<body data-course-id="papers" data-slug="{esc(pid)}" data-base-prefix="../">
  <div class="reader-layout">
    <aside class="reader-sidebar" id="sidebar-nav" aria-label="Daily papers"></aside>
    <main class="reader-main">
      <header class="reader-topbar">
        <div class="breadcrumbs">
          <button type="button" class="sidebar-toggle" id="sidebar-toggle" aria-expanded="false" aria-controls="sidebar-nav">Menu</button>
          <a href="../../index.html">Index Map</a>
          <span>/</span>
          <a href="../index.html">Papers</a>
          <span>/</span>
          <span>{esc(p.get("date", ""))}</span>
        </div>
        <div class="topbar-controls">
          <button type="button" class="complete-btn" id="complete-btn" aria-pressed="false">Mark read</button>
          <label class="control-label" style="font-size:12px;color:var(--text-secondary)">
            Appearance
            <select id="theme-select">
              <option value="system">System</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </label>
        </div>
      </header>
      <article class="article-wrap">
        <header class="article-header">
          <div class="article-meta">
            <span class="meta-pill is-accent">Daily Paper</span>
            <span class="meta-pill">{esc(p.get("date", ""))}</span>
            <span class="meta-pill">~{exp.get("readMinutes", 10)} min · {wc} words</span>
            <span class="meta-pill">{d_cnt} charts</span>
            {orig_link}
          </div>
          <h1>{esc(exp.get("title") or p["title"])}</h1>
        </header>
        <div class="prose">{body_html}</div>
        <footer class="article-footer">{prev_html}{next_html}</footer>
      </article>
    </main>
  </div>
  <script src="../data/nav.js"></script>
  <script src="../../assets/reader-ui.js"></script>
</body>
</html>
"""
        with open(PAGES_DIR / f"{pid}.html", "w", encoding="utf-8") as f:
            f.write(page_html)

    # Build Papers Hub combining 4 Paper Hierarchy Tracks + 159 Daily Papers
    tracks_json = json.dumps(ph["tracks"], ensure_ascii=False).replace("</", "<\\/")
    daily_json = json.dumps(daily_meta, ensure_ascii=False).replace("</", "<\\/")
    hub_html = f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Foundational Papers &amp; Daily Briefs — Local Hub</title>
  {GOOGLE_FONTS}
  <link rel="stylesheet" href="../assets/brand.css">
  <style>
    .shell {{ max-width: 1180px; margin: 0 auto; padding: 24px 24px 72px; }}
    .topbar {{ display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 16px; padding-bottom: 18px; border-bottom: 1px solid var(--border-structural); }}
    .eyebrow {{ font: 12px/1.4 var(--font-mono); color: var(--text-secondary); margin-bottom: 4px; }}
    h1 {{ margin: 0; font: 600 22px/1.25 var(--font-ui); letter-spacing: -0.02em; }}
    .subtitle {{ margin: 4px 0 0; color: var(--text-secondary); font-size: 13px; max-width: 72ch; }}
    .controls {{ display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }}
    .metrics {{ display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); border-bottom: 1px solid var(--border-structural); padding: 14px 0; gap: 12px; }}
    .metric {{ border-right: 1px solid var(--border-structural); padding-right: 12px; }}
    .metric:last-child {{ border-right: none; }}
    .metric-val {{ font: 600 18px/1.2 var(--font-mono); font-variant-numeric: tabular-nums; }}
    .metric-lbl {{ font-size: 12px; color: var(--text-secondary); margin-top: 2px; }}
    .part-head {{ margin: 28px 0 10px; padding-bottom: 6px; border-bottom: 1px solid var(--border-structural); display: flex; justify-content: space-between; align-items: baseline; }}
    .part-head h2 {{ margin: 0; font: 600 16px/1.3 var(--font-ui); }}
    .mod-card {{ margin-top: 10px; border: 1px solid var(--border-structural); border-radius: var(--radius-sm); background: var(--bg-surface); content-visibility: auto; contain-intrinsic-size: auto 56px; }}
    .mod-card > summary {{ cursor: pointer; list-style: none; padding: 11px 14px; display: grid; grid-template-columns: 74px 1fr auto; gap: 10px; align-items: center; }}
    .mod-card > summary::-webkit-details-marker {{ display: none; }}
    .mod-card > summary:hover {{ background: var(--bg-inset); }}
    .mod-body {{ border-top: 1px solid var(--border-structural); padding: 10px 14px 12px; }}
    .unit-list {{ width: 100%; border-collapse: collapse; font-size: 13px; }}
    .unit-list tr {{ border-bottom: 1px solid var(--border-structural); }}
    .unit-list tr:last-child {{ border-bottom: none; }}
    .unit-list td {{ padding: 6px 8px 6px 0; vertical-align: top; }}
    .unit-ord {{ width: 88px; font: 11.5px var(--font-mono); color: var(--text-secondary); }}
    .badge {{ display: inline-block; font: 11px var(--font-mono); padding: 2px 6px; border: 1px solid var(--border-structural); border-radius: var(--radius-xs); color: var(--text-secondary); }}
  </style>
</head>
<body>
  <main class="shell">
    <header class="topbar">
      <div>
        <div class="eyebrow"><a href="../index.html">Content Index Map</a> / Papers</div>
        <h1>Foundational Paper Hierarchy &amp; Daily Briefs</h1>
        <p class="subtitle">94 unique papers sequenced across 4 research tracks plus 159 parsed daily paper guides with SVG charts and KaTeX equations.</p>
      </div>
      <div class="controls">
        <input id="filter-input" type="search" placeholder="Filter papers, authors, years..." aria-label="Filter papers" style="width:240px">
        <label style="font-size:12px;color:var(--text-secondary);display:inline-flex;align-items:center;gap:6px">
          Appearance
          <select id="theme-select"><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select>
        </label>
      </div>
    </header>
    <section class="metrics">
      <div class="metric"><div class="metric-val">4</div><div class="metric-lbl">Hierarchy Tracks</div></div>
      <div class="metric"><div class="metric-val">{ph["uniquePaperCount"]}</div><div class="metric-lbl">Unique Hierarchy Papers</div></div>
      <div class="metric"><div class="metric-val">{len(daily_meta)}</div><div class="metric-lbl">Daily Paper Guides</div></div>
      <div class="metric"><div class="metric-val">{total_diagrams}</div><div class="metric-lbl">SVG Figures</div></div>
    </section>
    <div id="hub-root"></div>
  </main>
  <script>
    (() => {{
      const tracks = {tracks_json};
      const daily = {daily_json};
      const THEME_KEY = "fanout-local-theme";
      const themeSel = document.getElementById("theme-select");
      function applyTheme(v) {{
        if (v === "system") document.documentElement.removeAttribute("data-theme");
        else document.documentElement.setAttribute("data-theme", v);
        themeSel.value = v;
        try {{ localStorage.setItem(THEME_KEY, v); }} catch {{}}
      }}
      let t = "system";
      try {{ const s = localStorage.getItem(THEME_KEY); if (["system","light","dark"].includes(s)) t = s; }} catch {{}}
      applyTheme(t);
      themeSel.addEventListener("change", e => applyTheme(e.target.value));
      const esc = (s) => String(s ?? "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
      const root = document.getElementById("hub-root");
      function render(q = "") {{
        const ql = q.trim().toLowerCase();
        const match = (...xs) => !ql || xs.some(x => x && String(x).toLowerCase().includes(ql));
        let html = `<div class="part-head"><h2>Paper Hierarchy (Reading Order)</h2></div>`;
        for (const tr of tracks) {{
          const items = tr.placements.filter(p => match(tr.title, p.title, p.authors, p.year, p.why));
          if (!items.length) continue;
          html += `<details class="mod-card"${{ql ? " open" : ""}}><summary><span class="mod-num">${{esc(tr.shortTitle)}}</span><span style="font-weight:600">${{esc(tr.title)}}</span><span class="badge">${{items.length}} papers</span></summary><div class="mod-body"><table class="unit-list"><tbody>${{items.map(p => `<tr><td class="unit-ord">#${{String(p.order).padStart(2,"0")}} · ${{p.year||""}}</td><td><strong>${{esc(p.title)}}</strong> <span style="color:var(--text-secondary)">(${{esc(p.authors)}})</span>${{p.why?`<div style="font-size:12px;color:var(--text-secondary);margin-top:2px">${{esc(p.why)}}</div>`:""}}</td><td style="text-align:right;white-space:nowrap">${{p.dailyId ? `<a href="pages/${{esc(p.dailyId)}}.html">brief →</a>` : (p.url ? `<a href="${{esc(p.url)}}" target="_blank" rel="noopener noreferrer">paper ↗</a>` : "")}}</td></tr>`).join("")}}</tbody></table></div></details>`;
        }}
        const dItems = daily.filter(d => match(d.title, d.date, d.id));
        if (dItems.length) {{
          html += `<div class="part-head"><h2>Daily Paper Explainers (${{dItems.length}})</h2></div>`;
          html += `<details class="mod-card" open><summary><span class="mod-num">DAILY</span><span style="font-weight:600">Chronological Paper Guides</span><span class="badge">${{dItems.length}} briefs</span></summary><div class="mod-body"><table class="unit-list"><tbody>${{dItems.map(d => `<tr><td class="unit-ord">${{esc(d.date)}}</td><td><a href="pages/${{esc(d.id)}}.html">${{esc(d.title)}}</a></td><td style="text-align:right"><a href="${{esc(d.url)}}" target="_blank" rel="noopener noreferrer">source ↗</a></td></tr>`).join("")}}</tbody></table></div></details>`;
        }}
        root.innerHTML = html;
      }}
      document.getElementById("filter-input").addEventListener("input", e => render(e.target.value));
      render();
    }})();
  </script>
</body>
</html>
"""
    with open(OUT_DIR / "index.html", "w", encoding="utf-8") as f:
        f.write(hub_html)

    print(f"Papers: {len(daily_meta)} daily paper pages, 4 hierarchy tracks, {total_diagrams} SVG figures.")


if __name__ == "__main__":
    main()
