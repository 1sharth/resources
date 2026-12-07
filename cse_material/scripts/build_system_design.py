#!/usr/bin/env python3
"""Compile all 243 Fanout System Design pages and 12 runnable builds into local branded HTML."""

from __future__ import annotations

import html
import json
import re
import sys
from pathlib import Path

ROOT = Path("/mnt/NewVolume/projects/avg_programmer/cse_material")
SCRIPTS_DIR = ROOT / "scripts"
sys.path.insert(0, str(SCRIPTS_DIR))

from editorial_upgrades import EDITORIAL_UPGRADES
from image_diagrams import FOUNDATIONAL_DIAGRAMS, resolve_image_diagram
from mermaid_svg import compile_mermaid

OUT_DIR = ROOT / "system-design"
PAGES_DIR = OUT_DIR / "pages"
BUILDS_DIR = OUT_DIR / "builds"
DATA_OUT_DIR = OUT_DIR / "data"

GOOGLE_FONTS = (
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?'
    'family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500&'
    'family=Newsreader:opsz,wght@6..72,400;6..72,500;6..72,600&display=swap">'
)


def esc(s: str) -> str:
    return html.escape(s, quote=True)


def clean_vault_noise(text: str) -> str:
    """Remove raw Obsidian/claudex vault labels while keeping valid content."""
    text = text.replace(" -claudex, made by claude", "").replace(" - claudex (odin)", "")
    text = re.sub(r"^Useful References\s*$", "## Useful References", text, flags=re.M)
    return text


def format_inline(text: str, page_titles: dict[str, str], valid_slugs: set[str]) -> str:
    """Format inline markdown: code spans, wiki links, markdown links, bold, italic."""
    placeholders: dict[str, str] = {}

    def hold(rendered: str) -> str:
        key = f"\x00PH{len(placeholders)}\x00"
        placeholders[key] = rendered
        return key

    # 1. Inline code spans first
    def repl_code(m: re.Match) -> str:
        return hold(f"<code>{esc(m.group(1))}</code>")

    text = re.sub(r"`([^`\n]+)`", repl_code, text)

    # 2. Inline images (if any appear inside text)
    # Handled at block level when standalone, or fallback inline
    def repl_wiki(m: re.Match) -> str:
        inner = m.group(1).strip()
        if "|" in inner:
            target, label = [x.strip() for x in inner.split("|", 1)]
        else:
            target, label = inner, inner
        norm = target.replace("wiki/", "").strip()
        if norm in valid_slugs:
            disp = label if "|" in inner else page_titles.get(norm, norm.replace("-", " ").title())
            return hold(f'<a href="{esc(norm)}.html">{esc(disp)}</a>')
        clean_lbl = norm.replace("-", " ") if target.startswith("wiki/") else label
        return hold(f'<span class="vault-ref">{esc(clean_lbl)}</span>')

    text = re.sub(r"\[\[([^\]]+)\]\]", repl_wiki, text)

    # 3. Markdown links [label](url)
    def repl_link(m: re.Match) -> str:
        lbl, url = m.group(1), m.group(2).strip()
        if url.startswith("/system/archive/"):
            slug = url.removeprefix("/system/archive/").split("#")[0].strip("/")
            if slug in valid_slugs:
                return hold(f'<a href="{esc(slug)}.html">{esc(lbl)}</a>')
        if url.startswith("/"):
            url = f"https://fanout.sh{url}"
        ext = ' target="_blank" rel="noopener noreferrer"' if url.startswith("http") else ""
        return hold(f'<a href="{esc(url)}"{ext}>{esc(lbl)}</a>')

    text = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", repl_link, text)

    # 4. Escape remaining HTML
    text = esc(text)

    # 5. Bold and italic
    text = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"(?<!\*)\*([^*\n]+)\*(?!\*)", r"<em>\1</em>", text)

    for k, v in placeholders.items():
        text = text.replace(k, v)
    return text


def render_diagram_figure(svg: str, caption: str, has_dashed: bool = False, has_accent: bool = False) -> str:
    legend_items = ['<span>solid: primary flow</span>']
    if has_dashed:
        legend_items.append('<span>dashed: secondary / async</span>')
    if has_accent:
        legend_items.append('<span>highlighted: key boundary</span>')
    cap_html = esc(caption) if caption else "Architectural diagram"
    return (
        f'<figure class="diagram-figure">\n'
        f'  {svg}\n'
        f'  <figcaption class="diagram-caption">\n'
        f'    <span>{cap_html}</span>\n'
        f'    <span class="diagram-legend">{" · ".join(legend_items)}</span>\n'
        f'  </figcaption>\n'
        f'</figure>'
    )


def convert_markdown(
    slug: str,
    md_text: str,
    page_titles: dict[str, str],
    valid_slugs: set[str],
) -> tuple[str, int]:
    """Convert Fanout markdown into semantic HTML and return (html, diagram_count)."""
    md_text = clean_vault_noise(md_text).strip()
    lines = md_text.splitlines()

    # Strip leading H1 if it duplicates page title
    if lines and lines[0].startswith("# "):
        lines = lines[1:]
        while lines and not lines[0].strip():
            lines.pop(0)

    blocks: list[str] = []
    diagram_count = 0
    diag_seq = 0
    i = 0
    n = len(lines)

    def next_uid(prefix: str) -> str:
        nonlocal diag_seq
        diag_seq += 1
        return f"{re.sub(r'[^a-zA-Z0-9]', '', slug)[:12]}-{prefix}-{diag_seq}"

    while i < n:
        line = lines[i]
        stripped = line.strip()

        if not stripped:
            i += 1
            continue

        # 1. Fenced code / mermaid blocks
        m_fence = re.match(r"^```(.*)$", stripped)
        if m_fence:
            info = m_fence.group(1).strip()
            lang = info.split()[0] if info else ""
            title_m = re.search(r'title="([^"]+)"', info)
            code_title = title_m.group(1) if title_m else ""
            code_lines = []
            i += 1
            while i < n and not lines[i].strip().startswith("```"):
                code_lines.append(lines[i])
                i += 1
            i += 1  # consume closing ```
            body = "\n".join(code_lines)

            if lang == "mermaid":
                svg, cap, has_dashed, has_accent = compile_mermaid(body, next_uid("m"))
                blocks.append(render_diagram_figure(svg, cap, has_dashed, has_accent))
                diagram_count += 1
            else:
                header_label = f"{lang or 'text'}" + (f" · {code_title}" if code_title else "")
                aria_lbl = code_title or f"{lang or 'Code'} snippet"
                blocks.append(
                    f'<figure class="code-figure">\n'
                    f'  <figcaption class="code-head"><span>{esc(header_label)}</span><button type="button" class="copy-btn">Copy</button></figcaption>\n'
                    f'  <pre role="region" aria-label="{esc(aria_lbl)}" tabindex="0"><code class="language-{esc(lang or "text")}">{esc(body)}</code></pre>\n'
                    f'</figure>'
                )
            continue

        # 2. ::: directives (interactive, note, misconception)
        m_dir = re.match(r"^:::(.*)$", stripped)
        if m_dir:
            header = m_dir.group(1).strip()
            inner_lines = []
            i += 1
            while i < n and lines[i].strip() != ":::":
                inner_lines.append(lines[i])
                i += 1
            i += 1  # consume closing :::

            if header.startswith("interactive"):
                nm = re.search(r'name="([^"]+)"', header)
                wname = nm.group(1) if nm else header
                blocks.append(f'<div class="interactive-widget" data-interactive="{esc(wname)}"></div>')
            else:
                kind = header.split()[0] if header else "note"
                is_warn = kind == "misconception"
                title_lbl = "Common misconception" if is_warn else "Engineering note"
                inner_html = "\n".join(
                    f"<p>{format_inline(p.strip(), page_titles, valid_slugs)}</p>"
                    for p in "\n".join(inner_lines).split("\n\n")
                    if p.strip()
                )
                blocks.append(
                    f'<aside class="callout{" callout-warn" if is_warn else ""}">\n'
                    f'  <div class="callout-title">{title_lbl}</div>\n'
                    f'  {inner_html}\n'
                    f'</aside>'
                )
            continue

        # 3. Standalone image line ![alt](src)
        m_img = re.match(r"^!\[([^\]]*)\]\(([^)]+)\)$", stripped)
        if m_img:
            alt, src = m_img.group(1), m_img.group(2)
            mapped = resolve_image_diagram(src, alt, next_uid("img"))
            if mapped:
                svg, cap = mapped
                blocks.append(render_diagram_figure(svg, cap, True, True))
                diagram_count += 1
            else:
                blocks.append(
                    f'<aside class="callout"><div class="callout-title">Figure</div>'
                    f'<p>{esc(alt or src)}</p></aside>'
                )
            i += 1
            continue

        # 4. Headings (# / ## / ### / #### -> clamped to h2..h4 so h1 stays unique)
        m_h = re.match(r"^(#{1,6})\s+(.+)$", stripped)
        if m_h:
            lvl = max(2, min(4, len(m_h.group(1))))
            blocks.append(f"<h{lvl}>{format_inline(m_h.group(2).strip(), page_titles, valid_slugs)}</h{lvl}>")
            i += 1
            continue

        # 5. Horizontal rule
        if re.match(r"^[-*_]{3,}$", stripped):
            blocks.append("<hr>")
            i += 1
            continue

        # 6. Markdown Table
        if "|" in stripped and i + 1 < n and re.match(r"^\s*\|?[\s:|-]+\|[\s:|-]*$", lines[i + 1]):
            def split_row(r: str) -> list[str]:
                r = r.strip()
                if r.startswith("|"):
                    r = r[1:]
                if r.endswith("|"):
                    r = r[:-1]
                cells = []
                cur = []
                in_code = False
                wiki_depth = 0
                k = 0
                while k < len(r):
                    if r[k] == "`":
                        in_code = not in_code
                        cur.append(r[k])
                    elif not in_code and r[k:k+2] == "[[":
                        wiki_depth += 1
                        cur.append("[[")
                        k += 2
                        continue
                    elif not in_code and wiki_depth > 0 and r[k:k+2] == "]]":
                        wiki_depth = max(0, wiki_depth - 1)
                        cur.append("]]")
                        k += 2
                        continue
                    elif r[k] == "|" and not in_code and wiki_depth == 0:
                        cells.append("".join(cur).strip())
                        cur = []
                        k += 1
                        continue
                    else:
                        cur.append(r[k])
                    k += 1
                cells.append("".join(cur).strip())
                return cells

            headers = split_row(lines[i])
            i += 2  # skip header + separator
            rows = []
            while i < n and "|" in lines[i] and lines[i].strip():
                rows.append(split_row(lines[i]))
                i += 1
            th_html = "".join(f"<th>{format_inline(h, page_titles, valid_slugs)}</th>" for h in headers)
            tr_html = "".join(
                "<tr>" + "".join(f"<td>{format_inline(c, page_titles, valid_slugs)}</td>" for c in r) + "</tr>"
                for r in rows
            )
            blocks.append(f'<div class="table-wrap"><table><thead><tr>{th_html}</tr></thead><tbody>{tr_html}</tbody></table></div>')
            continue

        # 7. Blockquote
        if stripped.startswith(">"):
            q_lines = []
            while i < n and lines[i].strip().startswith(">"):
                q_lines.append(lines[i].strip().lstrip(">").strip())
                i += 1
            blocks.append(f"<blockquote><p>{format_inline(' '.join(q_lines), page_titles, valid_slugs)}</p></blockquote>")
            continue

        # 8. Unordered or Ordered List
        if re.match(r"^([-*+]|\d+\.)\s+", stripped):
            is_ol = bool(re.match(r"^\d+\.\s+", stripped))
            tag = "ol" if is_ol else "ul"
            items = []
            while i < n:
                cur = lines[i].strip()
                if is_ol and re.match(r"^\d+\.\s+", cur):
                    items.append(re.sub(r"^\d+\.\s+", "", cur))
                    i += 1
                elif not is_ol and re.match(r"^[-*+]\s+", cur):
                    items.append(re.sub(r"^[-*+]\s+", "", cur))
                    i += 1
                elif cur and not cur.startswith("#") and not cur.startswith("```") and items:
                    items[-1] += " " + cur
                    i += 1
                else:
                    break
            li_html = "".join(f"<li>{format_inline(it, page_titles, valid_slugs)}</li>" for it in items)
            blocks.append(f"<{tag}>{li_html}</{tag}>")
            continue

        # 9. Paragraph
        p_lines = []
        while i < n:
            cur = lines[i].strip()
            if (
                not cur
                or cur.startswith("#")
                or cur.startswith("```")
                or cur.startswith(":::")
                or cur.startswith(">")
                or re.match(r"^!\[[^\]]*\]\([^)]+\)$", cur)
                or re.match(r"^([-*+]|\d+\.)\s+", cur)
                or ("|" in cur and i + 1 < n and re.match(r"^\s*\|?[\s:|-]+\|", lines[i + 1]))
            ):
                break
            p_lines.append(cur)
            i += 1
        blocks.append(f"<p>{format_inline(' '.join(p_lines), page_titles, valid_slugs)}</p>")

    # Inject bespoke architectural diagram into foundational 0-diagram lessons after opening paragraph
    if diagram_count == 0 and slug in FOUNDATIONAL_DIAGRAMS:
        cap, svg = FOUNDATIONAL_DIAGRAMS[slug]
        fig = render_diagram_figure(svg, cap, True, True)
        insert_at = 1 if len(blocks) > 1 else len(blocks)
        blocks.insert(insert_at, fig)
        diagram_count += 1

    return "\n".join(blocks), diagram_count


def render_page_html(
    slug: str,
    title: str,
    page_type: str,
    part_label: str,
    mod_label: str,
    tags: list[str],
    word_count: int,
    body_html: str,
    diagram_count: int,
    prev_unit: tuple[str, str] | None,
    next_unit: tuple[str, str] | None,
    paired_build: tuple[str, str] | None,
    has_interactive: bool,
    is_upgraded: bool = False,
) -> str:
    read_mins = max(1, round(word_count / 210)) if word_count else 3
    tags_html = "".join(f'<span class="tag-chip">{esc(t)}</span>' for t in tags[:6])
    prev_html = (
        f'<a class="nav-card" href="{esc(prev_unit[0])}.html"><div class="nav-card-dir">← Previous</div><div class="nav-card-title">{esc(prev_unit[1])}</div></a>'
        if prev_unit else ""
    )
    next_html = (
        f'<a class="nav-card" href="{esc(next_unit[0])}.html" style="text-align:right"><div class="nav-card-dir">Next →</div><div class="nav-card-title">{esc(next_unit[1])}</div></a>'
        if next_unit else ""
    )
    build_pill = (
        f'<a class="meta-pill is-accent" href="../builds/{esc(paired_build[0])}.html" style="text-decoration:none">Build: {esc(paired_build[1])} ↗</a>'
        if paired_build else ""
    )
    upgrade_pill = (
        '<span class="meta-pill" style="border-color:var(--status-ok);color:var(--status-ok)">editorial synthesis</span>'
        if is_upgraded else ""
    )

    return f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{esc(title)} — System Design</title>
  {GOOGLE_FONTS}
  <link rel="stylesheet" href="../../assets/brand.css">
  <link rel="stylesheet" href="../../assets/reader.css">
</head>
<body data-slug="{esc(slug)}" data-base-prefix="../">
  <div class="reader-layout">
    <aside class="reader-sidebar" id="sidebar-nav" aria-label="System Design modules"></aside>
    <main class="reader-main">
      <header class="reader-topbar">
        <div class="breadcrumbs">
          <button type="button" class="sidebar-toggle" id="sidebar-toggle" aria-expanded="false" aria-controls="sidebar-nav">Menu</button>
          <a href="../../index.html">Index Map</a>
          <span>/</span>
          <a href="../index.html">System Design</a>
          <span>/</span>
          <span>{esc(mod_label)}</span>
        </div>
        <div class="topbar-controls">
          <button type="button" class="complete-btn" id="complete-btn" aria-pressed="false">Mark complete</button>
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
            <span class="meta-pill is-accent">{esc(page_type)}</span>
            <span class="meta-pill">{esc(part_label)}</span>
            <span class="meta-pill">~{read_mins} min read · {word_count} words</span>
            <span class="meta-pill">{diagram_count} diagrams</span>
            {upgrade_pill}
            {build_pill}
          </div>
          <h1>{esc(title)}</h1>
          {f'<div class="article-tags">{tags_html}</div>' if tags_html else ''}
        </header>

        <div class="prose">
          {body_html}
        </div>

        <footer class="article-footer">
          {prev_html}
          {next_html}
        </footer>
      </article>
    </main>
  </div>
  <script src="../data/system-nav.js"></script>
  <script src="../../assets/reader-ui.js"></script>
  {'<script src="../../assets/interactive.js"></script>' if has_interactive else ''}
</body>
</html>
"""


def render_build_html(build_meta: dict, impl_data: dict, page_titles: dict[str, str]) -> str:
    bid = build_meta["id"]
    title = build_meta["title"]
    summary = build_meta["summary"]
    primary_slug = build_meta.get("primarySlug", "")
    archive_slugs = build_meta.get("archiveSlugs", [])
    files = impl_data.get("files", {})

    files_json = json.dumps(files, ensure_ascii=False).replace("</", "<\\/")
    related_links = "".join(
        f'<a class="meta-pill" href="../pages/{esc(s)}.html" style="text-decoration:none">{esc(page_titles.get(s, s))}</a>'
        for s in archive_slugs
    )

    return f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{esc(title)} — Runnable Build</title>
  {GOOGLE_FONTS}
  <link rel="stylesheet" href="../../assets/brand.css">
  <link rel="stylesheet" href="../../assets/reader.css">
  <style>
    .ide-grid {{
      display: grid;
      grid-template-columns: 230px minmax(0, 1fr);
      border: 1px solid var(--border-structural);
      border-radius: var(--radius-md);
      background: var(--bg-surface);
      overflow: hidden;
      margin-top: 20px;
      max-width: 96ch;
    }}
    .ide-files {{
      border-right: 1px solid var(--border-structural);
      padding: 10px;
      background: var(--bg-canvas);
    }}
    .ide-files-head {{
      font: 600 11px/1.3 var(--font-mono);
      text-transform: uppercase;
      color: var(--text-secondary);
      padding: 4px 6px 8px;
    }}
    .ide-file-btn {{
      display: block;
      width: 100%;
      text-align: left;
      border: none;
      background: transparent;
      padding: 6px 8px;
      font: 12px/1.4 var(--font-mono);
      border-radius: var(--radius-xs);
      color: var(--text-secondary);
    }}
    .ide-file-btn:hover {{
      background: var(--bg-inset);
      color: var(--text-primary);
    }}
    .ide-file-btn[aria-current="true"] {{
      background: var(--accent-tint);
      color: var(--accent);
      font-weight: 600;
    }}
    .ide-editor {{
      min-width: 0;
    }}
    .ide-bar {{
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 8px 14px;
      background: var(--bg-inset);
      border-bottom: 1px solid var(--border-structural);
      font: 12px/1.3 var(--font-mono);
      color: var(--text-secondary);
    }}
    .ide-code {{
      margin: 0;
      padding: 14px 16px;
      overflow-x: auto;
      font: 12.5px/1.6 var(--font-mono);
      max-height: 70vh;
    }}
    @media (max-width: 760px) {{
      .ide-grid {{ grid-template-columns: 1fr; }}
      .ide-files {{ border-right: none; border-bottom: 1px solid var(--border-structural); }}
    }}
  </style>
</head>
<body data-slug="build:{esc(bid)}" data-base-prefix="../">
  <div class="reader-layout">
    <aside class="reader-sidebar" id="sidebar-nav" aria-label="System Design modules"></aside>
    <main class="reader-main">
      <header class="reader-topbar">
        <div class="breadcrumbs">
          <button type="button" class="sidebar-toggle" id="sidebar-toggle" aria-expanded="false" aria-controls="sidebar-nav">Menu</button>
          <a href="../../index.html">Index Map</a>
          <span>/</span>
          <a href="../index.html">System Design</a>
          <span>/</span>
          <span>Build · {esc(bid)}</span>
        </div>
        <div class="topbar-controls">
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
            <span class="meta-pill is-accent">Runnable Build</span>
            <span class="meta-pill">{len(files)} files</span>
            {f'<a class="meta-pill" href="../pages/{esc(primary_slug)}.html" style="text-decoration:none">Primary Lesson →</a>' if primary_slug else ''}
          </div>
          <h1>{esc(title)}</h1>
          <p class="reading" style="margin:6px 0 10px;color:var(--text-secondary)">{esc(summary)}</p>
          <div class="article-meta">{related_links}</div>
        </header>

        <section class="ide-grid" aria-label="Source files">
          <div class="ide-files">
            <div class="ide-files-head">Files ({len(files)})</div>
            <div id="file-list"></div>
          </div>
          <div class="ide-editor">
            <div class="ide-bar">
              <span id="cur-file-name"></span>
              <button type="button" class="copy-btn" id="copy-code-btn">Copy file</button>
            </div>
            <pre class="ide-code" role="region" aria-label="Source code" tabindex="0"><code id="cur-file-code"></code></pre>
          </div>
        </section>
      </article>
    </main>
  </div>
  <script src="../data/system-nav.js"></script>
  <script src="../../assets/reader-ui.js"></script>
  <script>
    (() => {{
      const files = {files_json};
      const names = Object.keys(files).sort((a, b) => (a === "README.md" ? -1 : b === "README.md" ? 1 : a.localeCompare(b)));
      const listEl = document.getElementById("file-list");
      const nameEl = document.getElementById("cur-file-name");
      const codeEl = document.getElementById("cur-file-code");
      const copyBtn = document.getElementById("copy-code-btn");
      let active = names[0] || "";

      function show(fname) {{
        active = fname;
        nameEl.textContent = fname;
        codeEl.textContent = files[fname] || "";
        listEl.innerHTML = names.map(n =>
          `<button type="button" class="ide-file-btn" data-file="${{n.replace(/"/g, "&quot;")}}" aria-current="${{n === active}}">${{n}}</button>`
        ).join("");
      }}

      listEl.addEventListener("click", (e) => {{
        const b = e.target.closest("[data-file]");
        if (b) show(b.dataset.file);
      }});

      copyBtn.addEventListener("click", async () => {{
        try {{
          await navigator.clipboard.writeText(files[active] || "");
          copyBtn.textContent = "Copied";
          setTimeout(() => {{ copyBtn.textContent = "Copy file"; }}, 1200);
        }} catch {{}}
      }});

      if (active) show(active);
    }})();
  </script>
</body>
</html>
"""


def render_hub_html(sys_course: dict, builds: list[dict], extras: list[dict], total_diagrams: int) -> str:
    parts_json = json.dumps(sys_course["parts"], ensure_ascii=False).replace("</", "<\\/")
    builds_json = json.dumps(builds, ensure_ascii=False).replace("</", "<\\/")
    extras_json = json.dumps(extras, ensure_ascii=False).replace("</", "<\\/")

    return f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>System Design — Local Reading &amp; Architecture Hub</title>
  {GOOGLE_FONTS}
  <link rel="stylesheet" href="../assets/brand.css">
  <style>
    .shell {{ max-width: 1180px; margin: 0 auto; padding: 24px 24px 72px; }}
    .topbar {{ display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 16px; padding-bottom: 18px; border-bottom: 1px solid var(--border-structural); }}
    .eyebrow {{ font: 12px/1.4 var(--font-mono); color: var(--text-secondary); margin-bottom: 4px; }}
    h1 {{ margin: 0; font: 600 22px/1.25 var(--font-ui); letter-spacing: -0.02em; }}
    .subtitle {{ margin: 4px 0 0; color: var(--text-secondary); font-size: 13px; max-width: 72ch; }}
    .controls {{ display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }}
    .metrics {{ display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); border-bottom: 1px solid var(--border-structural); padding: 14px 0; gap: 12px; }}
    .metric {{ border-right: 1px solid var(--border-structural); padding-right: 12px; }}
    .metric:last-child {{ border-right: none; }}
    .metric-val {{ font: 600 18px/1.2 var(--font-mono); font-variant-numeric: tabular-nums; }}
    .metric-lbl {{ font-size: 12px; color: var(--text-secondary); margin-top: 2px; }}
    .diagram-panel {{ margin-top: 22px; background: var(--bg-surface); border: 1px solid var(--border-structural); border-radius: var(--radius-md); padding: 16px 18px; }}
    .part-head {{ margin: 28px 0 10px; padding-bottom: 6px; border-bottom: 1px solid var(--border-structural); display: flex; justify-content: space-between; align-items: baseline; flex-wrap: wrap; gap: 10px; }}
    .part-head h2 {{ margin: 0; font: 600 16px/1.3 var(--font-ui); }}
    .part-head span {{ font: 12px/1.3 var(--font-mono); color: var(--text-secondary); }}
    .mod-card {{ margin-top: 10px; border: 1px solid var(--border-structural); border-radius: var(--radius-sm); background: var(--bg-surface); content-visibility: auto; contain-intrinsic-size: auto 56px; }}
    .mod-card > summary {{ cursor: pointer; list-style: none; padding: 11px 14px; display: grid; grid-template-columns: 52px 1fr auto; gap: 10px; align-items: center; }}
    .mod-card > summary::-webkit-details-marker {{ display: none; }}
    .mod-card > summary:hover {{ background: var(--bg-inset); }}
    .mod-num {{ font: 500 12px var(--font-mono); color: var(--text-secondary); }}
    .mod-title {{ font: 600 14px/1.3 var(--font-ui); }}
    .mod-meta {{ font: 12px var(--font-mono); color: var(--text-secondary); }}
    .mod-body {{ border-top: 1px solid var(--border-structural); padding: 10px 14px 12px; }}
    .mod-desc {{ font: 14.5px/1.5 var(--font-reading); color: var(--text-secondary); margin: 0 0 10px; max-width: 70ch; }}
    .unit-list {{ width: 100%; border-collapse: collapse; font-size: 13px; }}
    .unit-list tr {{ border-bottom: 1px solid var(--border-structural); }}
    .unit-list tr:last-child {{ border-bottom: none; }}
    .unit-list td {{ padding: 6px 8px 6px 0; }}
    .unit-ord {{ width: 58px; font: 11.5px var(--font-mono); color: var(--text-secondary); }}
    .badge {{ display: inline-block; font: 11px var(--font-mono); padding: 2px 6px; border: 1px solid var(--border-structural); border-radius: var(--radius-xs); color: var(--text-secondary); }}
    .badge-sys {{ border-color: var(--accent); color: var(--accent); background: var(--accent-tint); }}
    .badge-done {{ border-color: var(--status-ok); color: var(--status-ok); }}
    .builds-grid {{ display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 10px; margin-top: 12px; }}
    .build-card {{ display: block; border: 1px solid var(--border-structural); background: var(--bg-surface); border-radius: var(--radius-sm); padding: 12px 14px; text-decoration: none; color: var(--text-primary); }}
    .build-card:hover {{ background: var(--bg-inset); text-decoration: none; }}
    .build-card strong {{ display: block; font: 600 13.5px/1.3 var(--font-ui); margin-bottom: 4px; }}
    .build-card span {{ font: 12.5px/1.45 var(--font-reading); color: var(--text-secondary); }}
    @media (max-width: 820px) {{ .metrics {{ grid-template-columns: repeat(2, minmax(0, 1fr)); }} }}
  </style>
</head>
<body>
  <main class="shell">
    <header class="topbar">
      <div>
        <div class="eyebrow"><a href="../index.html">Content Index Map</a> / System Design</div>
        <h1>System Design In Depth</h1>
        <p class="subtitle">243 parsed pages, {total_diagrams} brand-native SVG architectural diagrams, 17 interactive sandboxes, and 12 runnable builds.</p>
      </div>
      <div class="controls">
        <input id="filter-input" type="search" placeholder="Filter units, builds, guides..." aria-label="Filter System Design units" style="width:240px">
        <button type="button" id="expand-all">Expand all</button>
        <button type="button" id="collapse-all">Collapse all</button>
        <label style="font-size:12px;color:var(--text-secondary);display:inline-flex;align-items:center;gap:6px">
          Appearance
          <select id="theme-select">
            <option value="system">System</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </label>
      </div>
    </header>

    <section class="metrics" aria-label="Course metrics">
      <div class="metric"><div class="metric-val">165</div><div class="metric-lbl">Core Lessons</div></div>
      <div class="metric"><div class="metric-val">35</div><div class="metric-lbl">System Designs</div></div>
      <div class="metric"><div class="metric-val">43</div><div class="metric-lbl">Paper &amp; Lecture Guides</div></div>
      <div class="metric"><div class="metric-val">{total_diagrams}</div><div class="metric-lbl">SVG Diagrams</div></div>
      <div class="metric"><div class="metric-val" id="done-metric">0 / 200</div><div class="metric-lbl">Local Progress</div></div>
    </section>

    <section class="diagram-panel" aria-label="Course architecture map">
      <svg viewBox="0 0 920 155" style="width:100%;height:auto;display:block" role="img" aria-label="Three-part System Design progression from Fundamentals to Real-world Systems to Case Studies and Builds">
        <defs>
          <marker id="sd-arr" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0.5L6.5 3.5L0 6.5Z" fill="var(--text-primary)"/></marker>
          <marker id="sd-dash" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0.5L6.5 3.5L0 6.5Z" fill="var(--accent)"/></marker>
        </defs>
        <line x1="220" y1="62" x2="288" y2="62" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#sd-arr)"/>
        <line x1="510" y1="62" x2="578" y2="62" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#sd-arr)"/>
        <path d="M120 96 C120 128, 390 128, 390 98" fill="none" stroke="var(--accent)" stroke-width="1.2" stroke-dasharray="4 4" marker-end="url(#sd-dash)"/>
        <rect x="20" y="30" width="200" height="64" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/>
        <text x="120" y="56" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12.5" font-weight="600">Part 1 · Fundamentals</text>
        <text x="120" y="76" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="11">14 modules · 162 units</text>

        <rect x="290" y="30" width="220" height="64" rx="5" fill="var(--accent-tint)" stroke="var(--accent)" stroke-width="1.3"/>
        <text x="400" y="56" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12.5" font-weight="600">Part 2 · Real-world Systems</text>
        <text x="400" y="76" text-anchor="middle" fill="var(--accent)" font-family="var(--font-mono)" font-size="11">3 modules · 33 systems</text>

        <rect x="580" y="30" width="160" height="64" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/>
        <text x="660" y="56" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12.5" font-weight="600">Part 3 · Case Studies</text>
        <text x="660" y="76" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="11">5 production analyses</text>

        <rect x="760" y="30" width="140" height="64" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/>
        <text x="830" y="56" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12.5" font-weight="600">12 Builds &amp; 43 Refs</text>
        <text x="830" y="76" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="11">code + paper notes</text>
        <text x="255" y="142" text-anchor="middle" fill="var(--accent)" font-family="var(--font-mono)" font-size="10.5">12 runnable builds reinforce core storage, hashing &amp; concurrency primitives</text>
      </svg>
    </section>

    <div id="hub-root"></div>
  </main>

  <script>
    (() => {{
      const parts = {parts_json};
      const builds = {builds_json};
      const extras = {extras_json};
      const THEME_KEY = "fanout-local-theme";
      const DONE_KEY = "fanout-system-done";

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

      let done = new Set();
      try {{ done = new Set(JSON.parse(localStorage.getItem(DONE_KEY) || "[]")); }} catch {{}}
      document.getElementById("done-metric").textContent = `${{done.size}} / 200`;

      const esc = (s) => String(s ?? "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
      const root = document.getElementById("hub-root");
      const filterEl = document.getElementById("filter-input");

      function render(q = "") {{
        const ql = q.trim().toLowerCase();
        const match = (...xs) => !ql || xs.some(x => x && String(x).toLowerCase().includes(ql));
        let html = "";

        for (const p of parts) {{
          let modsHtml = "";
          let pCount = 0;
          for (const m of p.modules) {{
            const units = m.units.filter(u => match(p.title, m.title, u.title, u.slug));
            if (!units.length) continue;
            pCount += units.length;
            modsHtml += `
              <details class="mod-card"${{ql || p.number >= 2 ? " open" : ""}}>
                <summary>
                  <span class="mod-num">${{esc(m.number)}}</span>
                  <span class="mod-title">${{esc(m.title)}}</span>
                  <span class="mod-meta">${{units.length}} units</span>
                </summary>
                <div class="mod-body">
                  ${{m.summary ? `<p class="mod-desc">${{esc(m.summary)}}</p>` : ""}}
                  <table class="unit-list"><tbody>
                    ${{units.map(u => `
                      <tr>
                        <td class="unit-ord">${{esc(m.number)}}.${{String(u.order).padStart(2, "0")}}</td>
                        <td><a href="pages/${{esc(u.slug)}}.html">${{esc(u.title)}}</a></td>
                        <td style="text-align:right;white-space:nowrap">
                          ${{done.has(u.slug) ? '<span class="badge badge-done">done</span> ' : ''}}
                          ${{u.kind === "system" ? '<span class="badge badge-sys">system</span>' : '<span class="badge">lesson</span>'}}
                        </td>
                      </tr>
                    `).join("")}}
                  </tbody></table>
                </div>
              </details>
            `;
          }}
          if (pCount) {{
            html += `<div class="part-head"><h2>Part ${{p.number}} · ${{esc(p.title)}}</h2><span>${{pCount}} units</span></div>${{modsHtml}}`;
          }}
        }}

        const fBuilds = builds.filter(b => match(b.title, b.summary, b.id));
        if (fBuilds.length) {{
          html += `<div class="part-head"><h2>Runnable Code Implementations</h2><span>${{fBuilds.length}} builds</span></div>`;
          html += `<div class="builds-grid">${{fBuilds.map(b => `
            <a class="build-card" href="builds/${{esc(b.id)}}.html">
              <strong>${{esc(b.title)}}</strong>
              <span>${{esc(b.summary)}}</span>
            </a>
          `).join("")}}</div>`;
        }}

        const fExtras = extras.filter(x => match(x.title, x.slug, x.type));
        if (fExtras.length) {{
          html += `<div class="part-head"><h2>Reference Archive (Paper Summaries &amp; Resource Guides)</h2><span>${{fExtras.length}} pages</span></div>`;
          html += `
            <details class="mod-card"${{ql ? " open" : ""}}>
              <summary><span class="mod-num">REF</span><span class="mod-title">Source Summaries, Lecture Notes &amp; Resource Maps</span><span class="mod-meta">${{fExtras.length}} pages</span></summary>
              <div class="mod-body"><table class="unit-list"><tbody>
                ${{fExtras.map((x, idx) => `
                  <tr>
                    <td class="unit-ord">R.${{String(idx+1).padStart(2,"0")}}</td>
                    <td><a href="pages/${{esc(x.slug)}}.html">${{esc(x.title)}}</a></td>
                    <td style="text-align:right"><span class="badge">${{esc(x.type)}}</span></td>
                  </tr>
                `).join("")}}
              </tbody></table></div>
            </details>
          `;
        }}

        root.innerHTML = html;
      }}

      filterEl.addEventListener("input", e => render(e.target.value));
      document.getElementById("expand-all").addEventListener("click", () => root.querySelectorAll("details.mod-card").forEach(d => d.open = true));
      document.getElementById("collapse-all").addEventListener("click", () => root.querySelectorAll("details.mod-card").forEach(d => d.open = false));
      render();
    }})();
  </script>
</body>
</html>
"""


def main():
    PAGES_DIR.mkdir(parents=True, exist_ok=True)
    BUILDS_DIR.mkdir(parents=True, exist_ok=True)
    DATA_OUT_DIR.mkdir(parents=True, exist_ok=True)

    with open(ROOT / "data/content-index.json", encoding="utf-8") as f:
        idx = json.load(f)
    with open(ROOT / "data/raw/fanout_system_full.json", encoding="utf-8") as f:
        sys_full = json.load(f)
    with open(ROOT / "data/raw/fanout_system_pages_content.json", encoding="utf-8") as f:
        pages_raw = json.load(f)["pages"]
    with open(ROOT / "data/raw/fanout_system_implementations.json", encoding="utf-8") as f:
        impl_raw = json.load(f)

    sys_course = next(c for c in idx["courses"] if c["id"] == "system-design")
    archive_meta = {p["slug"]: p for p in sys_full["archivePages"]}
    valid_slugs = set(pages_raw.keys())
    page_titles = {s: archive_meta.get(s, {}).get("title") or s for s in valid_slugs}

    # Build lookup from slug -> (part, module, prev_slug, next_slug)
    ordered_course_units: list[tuple[str, str, str, str]] = []
    unit_context: dict[str, tuple[str, str]] = {}
    course_slug_set: set[str] = set()

    for p in sys_course["parts"]:
        p_lbl = f"Part {p['number']} · {p['title']}"
        for m in p["modules"]:
            m_lbl = f"{m['number']} {m['title']}"
            for u in m["units"]:
                s = u["slug"]
                course_slug_set.add(s)
                unit_context[s] = (p_lbl, m_lbl)
                ordered_course_units.append((s, u["title"], p_lbl, m_lbl))

    prev_map: dict[str, tuple[str, str]] = {}
    next_map: dict[str, tuple[str, str]] = {}
    for k, (s, t, _, _) in enumerate(ordered_course_units):
        if k > 0:
            prev_map[s] = (ordered_course_units[k - 1][0], ordered_course_units[k - 1][1])
        if k + 1 < len(ordered_course_units):
            next_map[s] = (ordered_course_units[k + 1][0], ordered_course_units[k + 1][1])

    # Map builds by archiveSlugs
    builds_meta = impl_raw["buildsMeta"]
    build_by_slug: dict[str, tuple[str, str]] = {}
    for b in builds_meta:
        for s in b.get("archiveSlugs", []):
            build_by_slug[s] = (b["id"], b["title"])

    extras_meta = [
        {"slug": p["slug"], "title": p["title"], "type": p["type"]}
        for p in sys_full["archivePages"]
        if p["slug"] not in course_slug_set
    ]

    # Write shared navigation payload
    nav_payload = {
        "parts": [
            {
                "number": p["number"],
                "title": p["title"],
                "modules": [
                    {
                        "number": m["number"],
                        "title": m["title"],
                        "units": [{"slug": u["slug"], "title": u["title"]} for u in m["units"]],
                    }
                    for m in p["modules"]
                ],
            }
            for p in sys_course["parts"]
        ],
        "builds": [{"id": b["id"], "title": b["title"]} for b in builds_meta],
        "extras": extras_meta,
    }
    with open(DATA_OUT_DIR / "system-nav.js", "w", encoding="utf-8") as f:
        f.write("window.SYSTEM_NAV = ")
        json.dump(nav_payload, f, separators=(",", ":"), ensure_ascii=False)
        f.write(";\n")

    # Compile all 243 pages
    total_diagrams = 0
    interactive_pages = 0
    upgraded_count = 0
    for slug, raw_md in pages_raw.items():
        meta = archive_meta.get(slug, {})
        title = meta.get("title") or slug
        ptype = meta.get("type") or "lesson"
        tags = meta.get("tags") or []
        is_upgraded = slug in EDITORIAL_UPGRADES
        md_source = EDITORIAL_UPGRADES[slug] if is_upgraded else raw_md
        if is_upgraded:
            upgraded_count += 1
        wc = len(md_source.split()) if is_upgraded else (meta.get("wordCount") or len(md_source.split()))
        p_lbl, m_lbl = unit_context.get(slug, ("Reference Archive", ptype.replace("-", " ").title()))

        body_html, diag_cnt = convert_markdown(slug, md_source, page_titles, valid_slugs)
        total_diagrams += diag_cnt
        has_int = 'data-interactive="' in body_html
        if has_int:
            interactive_pages += 1

        page_html = render_page_html(
            slug=slug,
            title=title,
            page_type=ptype,
            part_label=p_lbl,
            mod_label=m_lbl,
            tags=tags,
            word_count=wc,
            body_html=body_html,
            diagram_count=diag_cnt,
            prev_unit=prev_map.get(slug),
            next_unit=next_map.get(slug),
            paired_build=build_by_slug.get(slug),
            has_interactive=has_int,
            is_upgraded=is_upgraded,
        )
        with open(PAGES_DIR / f"{slug}.html", "w", encoding="utf-8") as f:
            f.write(page_html)

    # Compile all 12 builds
    for b in builds_meta:
        bid = b["id"]
        impl_data = impl_raw["implementations"].get(bid, {})
        b_html = render_build_html(b, impl_data, page_titles)
        with open(BUILDS_DIR / f"{bid}.html", "w", encoding="utf-8") as f:
            f.write(b_html)

    # Compile System Design hub
    hub_html = render_hub_html(sys_course, builds_meta, extras_meta, total_diagrams)
    with open(OUT_DIR / "index.html", "w", encoding="utf-8") as f:
        f.write(hub_html)

    print(f"Generated {len(pages_raw)} pages ({upgraded_count} editorial upgrades), {len(builds_meta)} builds, {total_diagrams} SVG diagrams ({interactive_pages} interactive pages).")


if __name__ == "__main__":
    main()
