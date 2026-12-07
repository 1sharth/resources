#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Master Curriculum Builder: 'Combinatorics, Probability & Statistics from First Principles'
Comprehensive 27-chapter synthesis:
- Part I: Guided Discovery in Counting (Kenneth P. Bogart Foundations) - Chapters 1 to 9
- Part II: Probability & Random Processes (Joseph K. Blitzstein Foundations) - Chapters 10 to 18
- Part III: Essential Statistics for Data Science, Research & CS - Chapters 19 to 27

Complies with BRAND_UI_UX.md:
- Warm Paper (#F6F1E7) and Dark Charcoal (#24211D) palettes
- Newsreader serif reading prose at 18px (line-height 1.7)
- Geist sans UI / Geist Mono code & math
- Ink-blue accents (#284B9F / #A9BCF2)
- Collapsible sidebar TOC with instant filter
- Dynamic font-size adjuster (A- / A+)
- Working KaTeX math rendering (offline bundle + CDN fallback)
- MathML reflowable EPUB3 eBook via Pandoc
"""

import os
import sys
import shutil
import subprocess

# Ensure we import parts from current directory
CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
if CURRENT_DIR not in sys.path:
    sys.path.insert(0, CURRENT_DIR)

from part1_combinatorics import COMBINATORICS_CHAPTERS
from part2_probability import PROBABILITY_CHAPTERS
from part3_statistics import STATISTICS_CHAPTERS

CHAPTERS = COMBINATORICS_CHAPTERS + PROBABILITY_CHAPTERS + STATISTICS_CHAPTERS
BUILD_DIR = "/tmp/full_curriculum_build"
os.makedirs(BUILD_DIR, exist_ok=True)

def generate_chapter_html(ch):
    sec_html = ""
    for sec in ch["sections"]:
        sec_html += f"""
        <section class="ch-section">
          <h3>{sec['title']}</h3>
          {sec['content']}
        </section>
        """

    act_html = ""
    for act in ch.get("activities", []):
        act_html += f"""
        <div class="quiz-card" id="act-{ch['id']}-{act['num'].replace('.', '-')}">
          <div class="quiz-title">Guided Activity {act['num']} &bull; {act['title']}</div>
          <p class="quiz-prompt">{act['statement']}</p>
          <details>
            <summary>Reveal First-Principles Derivation &amp; Solution</summary>
            <div class="solution-box">
              <p>{act['solution']}</p>
            </div>
          </details>
        </div>
        """

    return f"""
    <article class="chapter" id="{ch['id']}">
      <header class="ch-hero">
        <p class="eyebrow">{ch['part']}</p>
        <h2>Chapter {ch['number']}: {ch['title']}</h2>
        <p class="lede">{ch['lede']}</p>
      </header>

      {sec_html}

      <div class="activities-wrapper">
        <h4 style="margin: 32px 0 16px; font-family: var(--reading-font); font-size: 1.35rem; font-weight: 600;">Guided Activities &amp; Solutions</h4>
        {act_html}
      </div>
    </article>
    """

def build_curriculum():
    print(f"Building complete master curriculum ({len(CHAPTERS)} chapters)...")

    # 1. Prepare chapter HTML files for Pandoc EPUB
    ch_files = []
    for ch in CHAPTERS:
        fn = os.path.join(BUILD_DIR, f"{ch['id']}.html")
        content = f"""<!doctype html>
<html>
<head>
<meta charset="utf-8">
<title>Chapter {ch['number']}: {ch['title']}</title>
</head>
<body>
<h1>Chapter {ch['number']}: {ch['title']}</h1>
<p><em>{ch['part']}</em></p>
<p><strong>{ch['lede']}</strong></p>
"""
        for sec in ch["sections"]:
            content += f"<h2>{sec['title']}</h2>\n{sec['content']}\n"
        content += "<h2>Guided Activities &amp; Solutions</h2>\n"
        for act in ch.get("activities", []):
            content += f"<h3>Activity {act['num']}: {act['title']}</h3>\n<p><strong>Problem:</strong> {act['statement']}</p>\n<p><strong>Solution:</strong> {act['solution']}</p>\n"
        content += "</body></html>"
        with open(fn, "w", encoding="utf-8") as f:
            f.write(content)
        ch_files.append(fn)

    # 2. Compile EPUB3 with Pandoc (MathML)
    epub_out_primary = os.path.join(CURRENT_DIR, "counting_probability_statistics.epub")
    epub_out_mirror = os.path.join(CURRENT_DIR, "counting_probability.epub")
    print("Compiling EPUB3 with Pandoc (MathML)...")
    cmd = [
        "pandoc", "-f", "html+tex_math_dollars+tex_math_single_backslash",
        *ch_files, "-o", epub_out_primary,
        "--mathml",
        "--metadata", "title=Combinatorics, Probability & Statistics from First Principles",
        "--metadata", "author=Bogart, Blitzstein & Modern Statistics Synthesis",
        "--metadata", "publisher=Deductive Problem Solver",
        "--metadata", "language=en",
        "--toc", "--toc-depth=2"
    ]
    subprocess.run(cmd, check=True)
    shutil.copy2(epub_out_primary, epub_out_mirror)
    print(f"Generated {os.path.basename(epub_out_primary)} ({os.path.getsize(epub_out_primary) // 1024} KB)")

    # 3. Build Master Standalone HTML Book
    print("Compiling Master HTML Book...")
    all_chapters_html = "\n<hr class='chapter-divider'>\n".join([generate_chapter_html(ch) for ch in CHAPTERS])

    # Sidebar TOC links with group headers
    sidebar_links = ""
    current_part = ""
    for ch in CHAPTERS:
        if ch["part"] != current_part:
            current_part = ch["part"]
            if "Part I" in current_part:
                part_title = "Part I: Combinatorics"
            elif "Part II" in current_part:
                part_title = "Part II: Probability"
            else:
                part_title = "Part III: Essential Statistics"
            sidebar_links += f"<div class='toc-part-header'>{part_title}</div>\n"
        sidebar_links += f"<a class='toc-link' href='#{ch['id']}'>Ch {ch['number']}: {ch['title']}</a>\n"

    html_content = f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>Combinatorics, Probability &amp; Statistics from First Principles</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500&family=Newsreader:ital,opsz,wght@0,6..72,400..700;1,6..72,400..700&display=swap">
  <!-- KaTeX Math Rendering (Offline Local + CDN Fallback) -->
  <link rel="stylesheet" href="katex/katex.min.css">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.css">
  <script defer src="katex/katex.min.js"></script>
  <script defer src="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/katex.min.js"></script>
  <script defer src="katex/auto-render.min.js"></script>
  <script defer src="https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.9/contrib/auto-render.min.js"></script>
  <link rel="stylesheet" href="reader-responsive.css">
  <script defer src="../shared/diagram-explorers.js"></script>
  <script defer src="../shared/math-probability-explorers.js"></script>

  <style>
    :root {{
      color-scheme: light;
      --bg: #F6F1E7;
      --surface: #FCF8F0;
      --inset: #EDE6DA;
      --fg: #24211D;
      --muted: #6C6458;
      --line: #D8CFC0;
      --accent: #284B9F;
      --accent-soft: rgba(40, 75, 159, 0.08);
      --border: #DCD6CD;
      --reading-font: "Newsreader", "Iowan Old Style", Georgia, serif;
      --ui-font: "Geist", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      --mono-font: "Geist Mono", ui-monospace, Menlo, Consolas, monospace;
      --radius-sm: 4px;
      --radius-md: 6px;
      --radius-lg: 8px;
      --base-font-size: 18px;
    }}
    :root[data-theme="dark"] {{
      color-scheme: dark;
      --bg: #24211D;
      --surface: #2C2823;
      --inset: #343029;
      --fg: #E6E1D8;
      --muted: #B8AD9D;
      --line: #3F3B35;
      --accent: #A9BCF2;
      --accent-soft: rgba(169, 188, 242, 0.12);
      --border: #3F3B35;
    }}
    @media (prefers-color-scheme: dark) {{
      :root:not([data-theme="light"]) {{
        color-scheme: dark;
        --bg: #24211D;
        --surface: #2C2823;
        --inset: #343029;
        --fg: #E6E1D8;
        --muted: #B8AD9D;
        --line: #3F3B35;
        --accent: #A9BCF2;
        --accent-soft: rgba(169, 188, 242, 0.12);
        --border: #3F3B35;
      }}
    }}

    * {{ box-sizing: border-box; margin: 0; padding: 0; }}
    body {{
      background: var(--bg);
      color: var(--fg);
      font-family: var(--ui-font);
      height: 100vh;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      -webkit-font-smoothing: antialiased;
    }}

    /* Top Utility Header */
    .top-bar {{
      height: 48px;
      border-bottom: 1px solid var(--line);
      background: var(--surface);
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0 16px;
      flex-shrink: 0;
      z-index: 100;
    }}
    .top-left, .top-right {{
      display: flex;
      align-items: center;
      gap: 12px;
    }}
    .book-title {{
      font-family: var(--reading-font);
      font-size: 16px;
      font-weight: 600;
      color: var(--fg);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }}
    .book-authors {{
      font-size: 12px;
      color: var(--muted);
      white-space: nowrap;
    }}
    button, select {{
      background: var(--inset);
      border: 1px solid var(--line);
      color: var(--fg);
      padding: 4px 10px;
      border-radius: var(--radius-sm);
      font-family: var(--ui-font);
      font-size: 13px;
      cursor: pointer;
      transition: background 0.15s, border-color 0.15s;
    }}
    button:hover, select:hover {{
      border-color: var(--accent);
    }}
    .font-ctrl {{
      font-family: var(--mono-font);
      font-weight: 600;
      padding: 4px 8px;
    }}
    .epub-btn {{
      color: var(--accent);
      text-decoration: none;
      font-family: var(--mono-font);
      font-size: 12px;
      border: 1px solid var(--line);
      padding: 4px 10px;
      border-radius: var(--radius-sm);
      transition: all 0.15s;
    }}
    .epub-btn:hover {{
      background: var(--accent-soft);
      border-color: var(--accent);
    }}

    /* Workspace */
    .workspace {{
      display: flex;
      flex: 1;
      height: calc(100vh - 48px);
      overflow: hidden;
    }}

    /* Sidebar TOC */
    .sidebar {{
      width: 320px;
      border-right: 1px solid var(--line);
      background: var(--surface);
      display: flex;
      flex-direction: column;
      flex-shrink: 0;
      overflow: hidden;
      transition: transform 0.2s ease, width 0.2s ease;
    }}
    .sidebar.collapsed {{
      display: none;
    }}
    .toc-search {{
      padding: 10px 14px;
      border-bottom: 1px solid var(--line);
    }}
    .search-input {{
      width: 100%;
      padding: 6px 10px;
      background: var(--inset);
      border: 1px solid var(--line);
      border-radius: var(--radius-sm);
      color: var(--fg);
      font-family: var(--ui-font);
      font-size: 13px;
    }}
    .search-input:focus {{
      outline: none;
      border-color: var(--accent);
    }}
    .toc-links {{
      flex: 1;
      overflow-y: auto;
      padding: 12px 8px 32px;
    }}
    .toc-part-header {{
      font-family: var(--ui-font);
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--muted);
      padding: 14px 10px 6px;
    }}
    .toc-link {{
      display: block;
      padding: 6px 10px;
      color: var(--fg);
      text-decoration: none;
      font-size: 13px;
      line-height: 1.4;
      border-radius: var(--radius-sm);
      transition: background 0.12s, color 0.12s;
    }}
    .toc-link:hover {{
      background: var(--inset);
      color: var(--accent);
    }}
    .toc-link.active {{
      background: var(--accent-soft);
      color: var(--accent);
      font-weight: 600;
    }}

    /* Reader Stage */
    .reader-stage {{
      flex: 1;
      overflow-y: auto;
      scroll-behavior: smooth;
      padding: 40px 24px 120px;
    }}
    .reading-content {{
      max-width: 760px;
      margin: 0 auto;
    }}

    /* Hero Book Header */
    .book-header {{
      margin-bottom: 56px;
      padding-bottom: 32px;
      border-bottom: 2px solid var(--line);
    }}
    .book-eyebrow {{
      font-family: var(--mono-font);
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--accent);
      margin-bottom: 12px;
      font-weight: 600;
    }}
    .book-h1 {{
      font-family: var(--reading-font);
      font-size: 2.75rem;
      font-weight: 700;
      line-height: 1.15;
      margin-bottom: 16px;
      color: var(--fg);
    }}
    .book-intro {{
      font-family: var(--reading-font);
      font-size: 1.18rem;
      line-height: 1.65;
      color: var(--muted);
    }}

    /* Chapter */
    .chapter {{
      margin-bottom: 64px;
      scroll-margin-top: 32px;
    }}
    .ch-hero {{
      margin-bottom: 28px;
    }}
    .eyebrow {{
      font-family: var(--mono-font);
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--muted);
      margin-bottom: 6px;
    }}
    .ch-hero h2 {{
      font-family: var(--reading-font);
      font-size: 2.1rem;
      font-weight: 700;
      line-height: 1.25;
      margin-bottom: 12px;
      color: var(--fg);
    }}
    .lede {{
      font-family: var(--reading-font);
      font-size: 1.15rem;
      line-height: 1.6;
      color: var(--muted);
      font-style: italic;
    }}

    /* Prose & Sections */
    .ch-section {{
      margin-bottom: 32px;
    }}
    .ch-section h3 {{
      font-family: var(--ui-font);
      font-size: 1.25rem;
      font-weight: 600;
      margin: 28px 0 12px;
      color: var(--fg);
      border-bottom: 1px solid var(--line);
      padding-bottom: 4px;
    }}
    p {{
      font-family: var(--reading-font);
      font-size: var(--base-font-size);
      line-height: 1.7;
      margin-bottom: 16px;
      color: var(--fg);
    }}
    ul, ol {{
      font-family: var(--reading-font);
      font-size: var(--base-font-size);
      line-height: 1.7;
      margin: 0 0 18px 24px;
      color: var(--fg);
    }}
    li {{
      margin-bottom: 8px;
    }}
    strong {{
      font-weight: 600;
    }}

    /* Formula Box */
    .formula-box {{
      background: var(--surface);
      border: 1px solid var(--line);
      border-left: 3px solid var(--accent);
      border-radius: var(--radius-sm);
      padding: 14px 20px;
      margin: 20px 0;
      overflow-x: auto;
      text-align: center;
    }}

    /* Cards & Callouts */
    .cards {{
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 16px;
      margin: 24px 0;
    }}
    .card {{
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: var(--radius-md);
      padding: 16px;
    }}
    .card .kicker {{
      font-family: var(--mono-font);
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--accent);
      margin-bottom: 4px;
      font-weight: 600;
    }}
    .card h4 {{
      font-family: var(--ui-font);
      font-size: 14px;
      margin-bottom: 8px;
      color: var(--fg);
    }}
    .card p {{
      font-family: var(--reading-font);
      font-size: 14px;
      line-height: 1.5;
      margin-bottom: 0;
      color: var(--muted);
    }}

    .callout {{
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: var(--radius-md);
      padding: 16px 20px;
      margin: 24px 0;
    }}
    .callout-title {{
      font-family: var(--ui-font);
      font-size: 14px;
      font-weight: 600;
      color: var(--accent);
      margin-bottom: 8px;
    }}
    .callout.warning .callout-title {{
      color: #b7791f;
    }}
    :root[data-theme="dark"] .callout.warning .callout-title {{
      color: #ecc94b;
    }}

    /* Activity & Solution Cards */
    .quiz-card {{
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: var(--radius-md);
      padding: 20px;
      margin-bottom: 18px;
    }}
    .quiz-title {{
      font-family: var(--mono-font);
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--accent);
      margin-bottom: 8px;
      font-weight: 600;
    }}
    .quiz-prompt {{
      font-family: var(--reading-font);
      font-size: var(--base-font-size);
      font-weight: 500;
      margin-bottom: 14px;
    }}
    details summary {{
      cursor: pointer;
      font-family: var(--mono-font);
      font-size: 12px;
      color: var(--accent);
      user-select: none;
      padding: 6px 0;
    }}
    details[open] summary {{
      margin-bottom: 12px;
      border-bottom: 1px dashed var(--line);
    }}
    .solution-box {{
      font-family: var(--reading-font);
      font-size: var(--base-font-size);
      line-height: 1.65;
      background: var(--inset);
      padding: 14px 18px;
      border-radius: var(--radius-sm);
    }}
    .chapter-divider {{
      border: 0;
      height: 1px;
      background: var(--line);
      margin: 64px 0;
    }}

    /* KaTeX Display Tuning */
    .katex-display {{
      margin: 12px 0 !important;
      overflow-x: auto;
      overflow-y: hidden;
    }}
    .katex {{
      font-size: 1.05em;
    }}

    /* Responsive */
    @media (max-width: 860px) {{
      .sidebar {{
        position: absolute;
        z-index: 99;
        height: calc(100vh - 48px);
        box-shadow: 2px 0 12px rgba(0,0,0,0.15);
      }}
      .book-h1 {{
        font-size: 2.1rem;
      }}
      .reader-stage {{
        padding: 24px 16px 80px;
      }}
    }}
  </style>
</head>
<body>
  <header class="top-bar">
    <div class="top-left">
      <button id="toggle-sidebar" title="Toggle Table of Contents">TOC</button>
      <div class="book-title">Combinatorics, Probability &amp; Statistics</div>
      <div class="book-authors">— First Principles Curriculum</div>
    </div>
    <div class="top-right">
      <button id="font-dec" class="font-ctrl" title="Decrease font size">A−</button>
      <button id="font-inc" class="font-ctrl" title="Increase font size">A+</button>
      <select id="theme-select" onchange="setTheme(this.value)">
        <option value="system">System Theme</option>
        <option value="light">Light Paper</option>
        <option value="dark">Dark Charcoal</option>
      </select>
      <a href="counting_probability_statistics.epub" download class="epub-btn">Download EPUB</a>
    </div>
  </header>

  <div class="workspace">
    <aside id="sidebar" class="sidebar">
      <div class="toc-search">
        <input type="search" id="search-input" class="search-input" placeholder="Filter 27 chapters...">
      </div>
      <div id="toc-links" class="toc-links">
        {sidebar_links}
      </div>
    </aside>

    <main id="reader-stage" class="reader-stage">
      <div class="reading-content">
        <div class="book-header">
          <div class="book-eyebrow">Complete Integrated Curriculum &bull; 27 Chapters Across 3 Parts</div>
          <h1 class="book-h1">Combinatorics, Probability &amp; Statistics from First Principles</h1>
          <p class="book-intro">A rigorous, unified foundation designed for computer science, data science, survey methodology, and quantitative research. Moving seamlessly from constructive counting and symmetries (Bogart), through axiomatic conditioning and stochastic processes (Blitzstein &amp; Hwang), to estimation, inference, causal DAGs, and streaming algorithms.</p>
        </div>

        {all_chapters_html}
      </div>
    </main>
  </div>

  <script>
    // Theme Management
    function setTheme(t) {{
      if (t === 'system') {{
        document.documentElement.removeAttribute('data-theme');
      }} else {{
        document.documentElement.setAttribute('data-theme', t);
      }}
      localStorage.setItem('user_theme', t);
    }}
    const savedTheme = localStorage.getItem('user_theme');
    if (savedTheme) {{
      setTheme(savedTheme);
      document.getElementById('theme-select').value = savedTheme;
    }}

    // Font Size Scaler
    let currentFontSize = parseInt(localStorage.getItem('user_font_size') || '18', 10);
    function applyFontSize(sz) {{
      currentFontSize = Math.min(24, Math.max(15, sz));
      document.documentElement.style.setProperty('--base-font-size', currentFontSize + 'px');
      localStorage.setItem('user_font_size', currentFontSize);
    }}
    applyFontSize(currentFontSize);
    document.getElementById('font-dec').onclick = () => applyFontSize(currentFontSize - 1);
    document.getElementById('font-inc').onclick = () => applyFontSize(currentFontSize + 1);

    // Sidebar Toggle
    document.getElementById('toggle-sidebar').onclick = () => {{
      const sb = document.getElementById('sidebar');
      sb.classList.toggle('collapsed');
    }};

    // Live TOC Filter
    document.getElementById('search-input').oninput = e => {{
      const q = e.target.value.toLowerCase();
      document.querySelectorAll('.toc-link').forEach(el => {{
        el.style.display = el.textContent.toLowerCase().includes(q) ? 'block' : 'none';
      }});
    }};

    // Active Chapter Observer
    const observer = new IntersectionObserver((entries) => {{
      entries.forEach(entry => {{
        if (entry.isIntersecting) {{
          const id = entry.target.id;
          document.querySelectorAll('.toc-link').forEach(a => {{
            a.classList.toggle('active', a.getAttribute('href') === '#' + id);
          }});
        }}
      }});
    }}, {{ root: document.getElementById('reader-stage'), threshold: 0.15 }});

    document.querySelectorAll('article.chapter').forEach(ch => observer.observe(ch));

    // KaTeX Math Rendering Configuration
    function initMath() {{
      if (typeof renderMathInElement === 'function') {{
        renderMathInElement(document.body, {{
          delimiters: [
            {{left: '$$', right: '$$', display: true}},
            {{left: '$', right: '$', display: false}},
            {{left: '\\\\[', right: '\\\\]', display: true}},
            {{left: '\\\\(', right: '\\\\)', display: false}}
          ],
          ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code', 'option'],
          throwOnError: false
        }});
      }} else {{
        setTimeout(initMath, 40);
      }}
    }}
    if (document.readyState === 'loading') {{
      document.addEventListener('DOMContentLoaded', initMath);
    }} else {{
      initMath();
    }}
    window.addEventListener('load', initMath);
  </script>
</body>
</html>
"""

    html_out_primary = os.path.join(CURRENT_DIR, "counting_probability_statistics.html")
    html_out_mirror = os.path.join(CURRENT_DIR, "counting_probability.html")
    with open(html_out_primary, "w", encoding="utf-8") as f:
        f.write(html_content)
    shutil.copy2(html_out_primary, html_out_mirror)
    print(f"Generated {os.path.basename(html_out_primary)} ({os.path.getsize(html_out_primary) // 1024} KB)")

    # Clean build dir
    shutil.rmtree(BUILD_DIR)
    print("Master curriculum compilation complete!")

if __name__ == "__main__":
    build_curriculum()
