#!/usr/bin/env python3
"""Shared branded HTML course & page compiler for Fanout tracks."""

from __future__ import annotations

import html
import json
import re
import sys
from pathlib import Path

ROOT = Path("/mnt/NewVolume/projects/avg_programmer/cse_material")
SCRIPTS_DIR = ROOT / "scripts"
sys.path.insert(0, str(SCRIPTS_DIR))

from image_diagrams import resolve_image_diagram
from mermaid_svg import compile_mermaid

GOOGLE_FONTS = (
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?'
    'family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500&'
    'family=Newsreader:opsz,wght@6..72,400;6..72,500;6..72,600&display=swap">'
)


def esc(s: str) -> str:
    return html.escape(s, quote=True)


def render_diagram_figure(svg: str, caption: str, has_dashed: bool = False, has_accent: bool = False) -> str:
    legend_items = ["<span>solid: primary flow</span>"]
    if has_dashed:
        legend_items.append("<span>dashed: secondary / feedback</span>")
    if has_accent:
        legend_items.append("<span>highlighted: key stage</span>")
    cap_html = esc(caption) if caption else "Architectural diagram"
    return (
        f'<figure class="diagram-figure">\n'
        f"  {svg}\n"
        f'  <figcaption class="diagram-caption">\n'
        f"    <span>{cap_html}</span>\n"
        f'    <span class="diagram-legend">{" · ".join(legend_items)}</span>\n'
        f"  </figcaption>\n"
        f"</figure>"
    )


def format_inline(text: str, valid_slugs: set[str], page_titles: dict[str, str], local_prefix: str = "") -> str:
    placeholders: dict[str, str] = {}

    def hold(rendered: str) -> str:
        key = f"\x00PH{len(placeholders)}\x00"
        placeholders[key] = rendered
        return key

    def repl_code(m: re.Match) -> str:
        return hold(f"<code>{esc(m.group(1))}</code>")

    text = re.sub(r"`([^`\n]+)`", repl_code, text)

    def repl_wiki(m: re.Match) -> str:
        inner = m.group(1).strip()
        target, label = ([x.strip() for x in inner.split("|", 1)] if "|" in inner else (inner, inner))
        norm = target.replace("wiki/", "").strip()
        if norm in valid_slugs:
            disp = label if "|" in inner else page_titles.get(norm, norm)
            return hold(f'<a href="{esc(local_prefix + norm)}.html">{esc(disp)}</a>')
        return hold(f'<span class="vault-ref">{esc(label)}</span>')

    text = re.sub(r"\[\[([^\]]+)\]\]", repl_wiki, text)

    def repl_link(m: re.Match) -> str:
        lbl, url = m.group(1), m.group(2).strip()
        if url.startswith("/"):
            url = f"https://fanout.sh{url}"
        ext = ' target="_blank" rel="noopener noreferrer"' if url.startswith("http") else ""
        return hold(f'<a href="{esc(url)}"{ext}>{esc(lbl)}</a>')

    text = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", repl_link, text)
    text = esc(text)
    text = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"(?<!\*)\*([^*\n]+)\*(?!\*)", r"<em>\1</em>", text)

    for k, v in placeholders.items():
        text = text.replace(k, v)
    return text


def convert_markdown(
    slug: str,
    md_text: str,
    valid_slugs: set[str] | None = None,
    page_titles: dict[str, str] | None = None,
    extra_diagrams: dict[str, tuple[str, str]] | None = None,
) -> tuple[str, int]:
    valid_slugs = valid_slugs or set()
    page_titles = page_titles or {}
    md_text = md_text.strip()
    lines = md_text.splitlines()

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
        stripped = lines[i].strip()
        if not stripped:
            i += 1
            continue

        # Fenced blocks: mermaid, math, answer, experiment, or code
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
            i += 1
            body = "\n".join(code_lines).strip()

            if lang == "mermaid":
                svg, cap, has_dashed, has_accent = compile_mermaid(body, next_uid("m"))
                blocks.append(render_diagram_figure(svg, cap, has_dashed, has_accent))
                diagram_count += 1
            elif lang == "math":
                blocks.append(
                    f'<aside class="callout"><div class="callout-title">Equation</div>'
                    f'<pre style="margin:0;font:13.5px/1.6 var(--font-mono);white-space:pre-wrap">{esc(body)}</pre></aside>'
                )
            elif lang == "answer":
                blocks.append(
                    f'<details class="callout" style="padding:10px 14px"><summary style="cursor:pointer;font:600 12px var(--font-mono);color:var(--accent)">Check answer</summary>'
                    f'<p style="margin-top:8px">{format_inline(body, valid_slugs, page_titles)}</p></details>'
                )
            elif lang == "experiment":
                blocks.append(
                    f'<div class="interactive-widget" data-interactive="{esc(body)}"></div>'
                )
            elif lang == "diagram":
                diag_svgs = {
                    "inception": (
                        "Inception multi-scale parallel branches concatenated along the channel axis",
                        '<svg class="diagram-svg" viewBox="0 0 740 210" role="img" aria-label="Inception module branching 1x1, 3x3, 5x5 convolutions and max pool"><defs><marker id="inc-s" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0.5L6.5 3.5L0 6.5Z" fill="var(--text-primary)"/></marker></defs><rect x="20" y="78" width="110" height="50" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/><text x="75" y="107" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">Previous Layer</text><line x1="130" y1="103" x2="210" y2="35" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#inc-s)"/><line x1="130" y1="103" x2="210" y2="80" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#inc-s)"/><line x1="130" y1="103" x2="210" y2="128" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#inc-s)"/><line x1="130" y1="103" x2="210" y2="173" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#inc-s)"/><rect x="212" y="14" width="210" height="36" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/><text x="317" y="36" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-mono)" font-size="11.5">1×1 Conv</text><rect x="212" y="60" width="210" height="36" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/><text x="317" y="82" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-mono)" font-size="11.5">1×1 Bottleneck → 3×3 Conv</text><rect x="212" y="108" width="210" height="36" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/><text x="317" y="130" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-mono)" font-size="11.5">1×1 Bottleneck → 5×5 Conv</text><rect x="212" y="154" width="210" height="36" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/><text x="317" y="176" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-mono)" font-size="11.5">3×3 MaxPool → 1×1 Conv</text><line x1="422" y1="32" x2="510" y2="96" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#inc-s)"/><line x1="422" y1="78" x2="510" y2="100" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#inc-s)"/><line x1="422" y1="126" x2="510" y2="106" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#inc-s)"/><line x1="422" y1="172" x2="510" y2="112" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#inc-s)"/><rect x="512" y="76" width="190" height="54" rx="5" fill="var(--accent-tint)" stroke="var(--accent)" stroke-width="1.3"/><text x="607" y="100" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">Channel Concat</text><text x="607" y="117" text-anchor="middle" fill="var(--accent)" font-family="var(--font-mono)" font-size="10.5">multi-scale feature map</text></svg>'
                    ),
                    "dqn": (
                        "Deep Q-Network (DQN): Experience Replay buffer decorrelating transitions and periodic Target Network sync",
                        '<svg class="diagram-svg" viewBox="0 0 740 165" role="img" aria-label="DQN training loop with Replay Buffer and frozen Target Network"><defs><marker id="dqn-s" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0.5L6.5 3.5L0 6.5Z" fill="var(--text-primary)"/></marker><marker id="dqn-d" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0.5L6.5 3.5L0 6.5Z" fill="var(--accent)"/></marker></defs><rect x="20" y="45" width="135" height="58" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/><text x="87" y="70" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">Environment</text><text x="87" y="87" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10.5">(s, a, r, s\', done)</text><line x1="155" y1="74" x2="210" y2="74" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#dqn-s)"/><rect x="212" y="45" width="155" height="58" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/><text x="289" y="70" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">Replay Buffer</text><text x="289" y="87" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10.5">sample i.i.d. minibatch</text><line x1="367" y1="62" x2="438" y2="44" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#dqn-s)"/><line x1="367" y1="86" x2="438" y2="114" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#dqn-s)"/><rect x="440" y="18" width="145" height="48" rx="5" fill="var(--accent-tint)" stroke="var(--accent)" stroke-width="1.3"/><text x="512" y="46" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">Online Q_θ(s,a)</text><rect x="440" y="94" width="145" height="48" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/><text x="512" y="122" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">Target Q_θ⁻(s\',a\')</text><line x1="512" y1="66" x2="512" y2="91" stroke="var(--accent)" stroke-width="1.2" stroke-dasharray="4 4" marker-end="url(#dqn-d)"/><rect x="615" y="45" width="108" height="58" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/><text x="669" y="70" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">TD Loss</text><text x="669" y="87" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10.5">(r + γ max Q⁻ − Q)²</text><line x1="585" y1="42" x2="613" y2="62" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#dqn-s)"/><line x1="585" y1="118" x2="613" y2="88" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#dqn-s)"/></svg>'
                    ),
                    "lora": (
                        "LoRA forward pass: frozen pretrained weight W summed with low-rank adapter ΔW = B·A (r ≪ d)",
                        '<svg class="diagram-svg" viewBox="0 0 740 165" role="img" aria-label="LoRA frozen base weight W plus trainable low-rank matrices A and B"><defs><marker id="lora-s" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0.5L6.5 3.5L0 6.5Z" fill="var(--text-primary)"/></marker><marker id="lora-d" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0.5L6.5 3.5L0 6.5Z" fill="var(--accent)"/></marker></defs><rect x="20" y="54" width="105" height="50" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/><text x="72" y="83" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">Input x (d)</text><line x1="125" y1="68" x2="218" y2="42" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#lora-s)"/><line x1="125" y1="90" x2="218" y2="118" stroke="var(--accent)" stroke-width="1.2" stroke-dasharray="4 4" marker-end="url(#lora-d)"/><rect x="220" y="16" width="280" height="48" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/><text x="360" y="38" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">Frozen Pretrained W (d × d)</text><text x="360" y="54" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10.5">no gradient updates</text><rect x="220" y="96" width="128" height="48" rx="5" fill="var(--accent-tint)" stroke="var(--accent)" stroke-width="1.3"/><text x="284" y="118" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-mono)" font-size="11.5" font-weight="600">A (r × d)</text><text x="284" y="134" text-anchor="middle" fill="var(--accent)" font-family="var(--font-mono)" font-size="10">N(0, σ²)</text><line x1="348" y1="120" x2="370" y2="120" stroke="var(--accent)" stroke-width="1.2" stroke-dasharray="4 4" marker-end="url(#lora-d)"/><rect x="372" y="96" width="128" height="48" rx="5" fill="var(--accent-tint)" stroke="var(--accent)" stroke-width="1.3"/><text x="436" y="118" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-mono)" font-size="11.5" font-weight="600">B (d × r)</text><text x="436" y="134" text-anchor="middle" fill="var(--accent)" font-family="var(--font-mono)" font-size="10">init = 0</text><line x1="500" y1="40" x2="578" y2="70" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#lora-s)"/><line x1="500" y1="120" x2="578" y2="88" stroke="var(--accent)" stroke-width="1.2" stroke-dasharray="4 4" marker-end="url(#lora-d)"/><rect x="580" y="52" width="138" height="54" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/><text x="649" y="76" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">h = Wx + (α/r)BAx</text><text x="649" y="93" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10.5">mergeable at inference</text></svg>'
                    ),
                }
                if body in diag_svgs:
                    cap, svg = diag_svgs[body]
                    blocks.append(render_diagram_figure(svg, cap, body in ("dqn", "lora"), True))
                    diagram_count += 1
                else:
                    blocks.append(f'<aside class="callout"><div class="callout-title">Diagram</div><p>{esc(body)}</p></aside>')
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

        # ::: directives
        m_dir = re.match(r"^:::(.*)$", stripped)
        if m_dir:
            header = m_dir.group(1).strip()
            inner_lines = []
            i += 1
            while i < n and lines[i].strip() != ":::":
                inner_lines.append(lines[i])
                i += 1
            i += 1
            if header.startswith("interactive"):
                nm = re.search(r'name="([^"]+)"', header)
                wname = nm.group(1) if nm else header
                blocks.append(f'<div class="interactive-widget" data-interactive="{esc(wname)}"></div>')
            else:
                kind = header.split()[0] if header else "note"
                is_warn = kind == "misconception"
                title_lbl = "Common misconception" if is_warn else "Engineering note"
                inner_html = "\n".join(
                    f"<p>{format_inline(p.strip(), valid_slugs, page_titles)}</p>"
                    for p in "\n".join(inner_lines).split("\n\n")
                    if p.strip()
                )
                blocks.append(
                    f'<aside class="callout{" callout-warn" if is_warn else ""}">'
                    f'<div class="callout-title">{title_lbl}</div>{inner_html}</aside>'
                )
            continue

        # Image
        m_img = re.match(r"^!\[([^\]]*)\]\(([^)]+)\)$", stripped)
        if m_img:
            alt, src = m_img.group(1), m_img.group(2)
            mapped = resolve_image_diagram(src, alt, next_uid("img"))
            if mapped:
                svg, cap = mapped
                blocks.append(render_diagram_figure(svg, cap, True, True))
                diagram_count += 1
            else:
                blocks.append(f'<aside class="callout"><div class="callout-title">Figure</div><p>{esc(alt or src)}</p></aside>')
            i += 1
            continue

        # Headings
        m_h = re.match(r"^(#{1,6})\s+(.+)$", stripped)
        if m_h:
            lvl = max(2, min(4, len(m_h.group(1))))
            blocks.append(f"<h{lvl}>{format_inline(m_h.group(2).strip(), valid_slugs, page_titles)}</h{lvl}>")
            i += 1
            continue

        if re.match(r"^[-*_]{3,}$", stripped):
            blocks.append("<hr>")
            i += 1
            continue

        # Tables
        if "|" in stripped and i + 1 < n and re.match(r"^\s*\|?[\s:|-]+\|[\s:|-]*$", lines[i + 1]):
            def split_row(r: str) -> list[str]:
                r = r.strip().strip("|")
                cells, cur, in_c, wd, k = [], [], False, 0, 0
                while k < len(r):
                    if r[k] == "`":
                        in_c = not in_c
                        cur.append(r[k])
                    elif not in_c and r[k:k+2] == "[[":
                        wd += 1; cur.append("[["); k += 2; continue
                    elif not in_c and wd > 0 and r[k:k+2] == "]]":
                        wd -= 1; cur.append("]]"); k += 2; continue
                    elif r[k] == "|" and not in_c and wd == 0:
                        cells.append("".join(cur).strip()); cur = []; k += 1; continue
                    else:
                        cur.append(r[k])
                    k += 1
                cells.append("".join(cur).strip())
                return cells

            headers = split_row(lines[i])
            i += 2
            rows = []
            while i < n and "|" in lines[i] and lines[i].strip():
                rows.append(split_row(lines[i]))
                i += 1
            th_html = "".join(f"<th>{format_inline(h, valid_slugs, page_titles)}</th>" for h in headers)
            tr_html = "".join(
                "<tr>" + "".join(f"<td>{format_inline(c, valid_slugs, page_titles)}</td>" for c in r) + "</tr>"
                for r in rows
            )
            blocks.append(f'<div class="table-wrap"><table><thead><tr>{th_html}</tr></thead><tbody>{tr_html}</tbody></table></div>')
            continue

        # Blockquote
        if stripped.startswith(">"):
            q_lines = []
            while i < n and lines[i].strip().startswith(">"):
                q_lines.append(lines[i].strip().lstrip(">").strip())
                i += 1
            blocks.append(f"<blockquote><p>{format_inline(' '.join(q_lines), valid_slugs, page_titles)}</p></blockquote>")
            continue

        # Lists
        if re.match(r"^([-*+]|\d+\.)\s+", stripped):
            is_ol = bool(re.match(r"^\d+\.\s+", stripped))
            tag = "ol" if is_ol else "ul"
            items = []
            while i < n:
                cur = lines[i].strip()
                if is_ol and re.match(r"^\d+\.\s+", cur):
                    items.append(re.sub(r"^\d+\.\s+", "", cur)); i += 1
                elif not is_ol and re.match(r"^[-*+]\s+", cur):
                    items.append(re.sub(r"^[-*+]\s+", "", cur)); i += 1
                elif cur and not cur.startswith("#") and not cur.startswith("```") and items:
                    items[-1] += " " + cur; i += 1
                else:
                    break
            li_html = "".join(f"<li>{format_inline(it, valid_slugs, page_titles)}</li>" for it in items)
            blocks.append(f"<{tag}>{li_html}</{tag}>")
            continue

        # Paragraph
        p_lines = []
        while i < n:
            cur = lines[i].strip()
            if (
                not cur or cur.startswith("#") or cur.startswith("```")
                or cur.startswith(":::") or cur.startswith(">")
                or re.match(r"^!\[[^\]]*\]\([^)]+\)$", cur)
                or re.match(r"^([-*+]|\d+\.)\s+", cur)
                or ("|" in cur and i + 1 < n and re.match(r"^\s*\|?[\s:|-]+\|", lines[i + 1]))
            ):
                break
            p_lines.append(cur)
            i += 1
        blocks.append(f"<p>{format_inline(' '.join(p_lines), valid_slugs, page_titles)}</p>")

    if diagram_count == 0 and extra_diagrams and slug in extra_diagrams:
        cap, svg = extra_diagrams[slug]
        fig = render_diagram_figure(svg, cap, True, True)
        blocks.insert(1 if len(blocks) > 1 else len(blocks), fig)
        diagram_count += 1

    return "\n".join(blocks), diagram_count


def render_page_html(
    course_id: str,
    course_title: str,
    slug: str,
    title: str,
    page_type: str,
    group_label: str,
    mod_label: str,
    word_count: int,
    body_html: str,
    diagram_count: int,
    prev_unit: tuple[str, str] | None,
    next_unit: tuple[str, str] | None,
    has_interactive: bool = False,
    is_upgraded: bool = False,
    extra_pills: list[str] | None = None,
) -> str:
    read_mins = max(1, round(word_count / 210)) if word_count else 2
    prev_html = (
        f'<a class="nav-card" href="{esc(prev_unit[0])}.html"><div class="nav-card-dir">← Previous</div><div class="nav-card-title">{esc(prev_unit[1])}</div></a>'
        if prev_unit else ""
    )
    next_html = (
        f'<a class="nav-card" href="{esc(next_unit[0])}.html" style="text-align:right"><div class="nav-card-dir">Next →</div><div class="nav-card-title">{esc(next_unit[1])}</div></a>'
        if next_unit else ""
    )
    upgrade_pill = (
        '<span class="meta-pill" style="border-color:var(--status-ok);color:var(--status-ok)">editorial synthesis</span>'
        if is_upgraded else ""
    )
    extra_html = "".join(f'<span class="meta-pill">{esc(p)}</span>' for p in (extra_pills or []))

    return f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{esc(title)} — {esc(course_title)}</title>
  {GOOGLE_FONTS}
  <link rel="stylesheet" href="../../assets/brand.css">
  <link rel="stylesheet" href="../../assets/reader.css">
</head>
<body data-course-id="{esc(course_id)}" data-slug="{esc(slug)}" data-base-prefix="../">
  <div class="reader-layout">
    <aside class="reader-sidebar" id="sidebar-nav" aria-label="{esc(course_title)} modules"></aside>
    <main class="reader-main">
      <header class="reader-topbar">
        <div class="breadcrumbs">
          <button type="button" class="sidebar-toggle" id="sidebar-toggle" aria-expanded="false" aria-controls="sidebar-nav">Menu</button>
          <a href="../../index.html">Index Map</a>
          <span>/</span>
          <a href="../index.html">{esc(course_title)}</a>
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
            <span class="meta-pill">{esc(group_label)}</span>
            <span class="meta-pill">~{read_mins} min read · {word_count} words</span>
            <span class="meta-pill">{diagram_count} diagrams</span>
            {upgrade_pill}
            {extra_html}
          </div>
          <h1>{esc(title)}</h1>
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
  <script src="../data/nav.js"></script>
  <script src="../../assets/reader-ui.js"></script>
  {'<script src="../../assets/interactive.js"></script>' if has_interactive else ''}
</body>
</html>
"""


def render_hub_html(
    course_id: str,
    course_title: str,
    subtitle: str,
    metrics: list[tuple[str, str]],
    diagram_svg: str,
    groups: list[dict],
    total_units: int,
) -> str:
    groups_json = json.dumps(groups, ensure_ascii=False).replace("</", "<\\/")
    metrics_html = "".join(
        f'<div class="metric"><div class="metric-val">{esc(val)}</div><div class="metric-lbl">{esc(lbl)}</div></div>'
        for val, lbl in metrics
    )
    return f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{esc(course_title)} — Local Reading Hub</title>
  {GOOGLE_FONTS}
  <link rel="stylesheet" href="../assets/brand.css">
  <style>
    .shell {{ max-width: 1180px; margin: 0 auto; padding: 24px 24px 72px; }}
    .topbar {{ display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 16px; padding-bottom: 18px; border-bottom: 1px solid var(--border-structural); }}
    .eyebrow {{ font: 12px/1.4 var(--font-mono); color: var(--text-secondary); margin-bottom: 4px; }}
    h1 {{ margin: 0; font: 600 22px/1.25 var(--font-ui); letter-spacing: -0.02em; }}
    .subtitle {{ margin: 4px 0 0; color: var(--text-secondary); font-size: 13px; max-width: 72ch; }}
    .controls {{ display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }}
    .metrics {{ display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); border-bottom: 1px solid var(--border-structural); padding: 14px 0; gap: 12px; }}
    .metric {{ border-right: 1px solid var(--border-structural); padding-right: 12px; }}
    .metric:last-child {{ border-right: none; }}
    .metric-val {{ font: 600 18px/1.2 var(--font-mono); font-variant-numeric: tabular-nums; }}
    .metric-lbl {{ font-size: 12px; color: var(--text-secondary); margin-top: 2px; }}
    .diagram-panel {{ margin-top: 22px; background: var(--bg-surface); border: 1px solid var(--border-structural); border-radius: var(--radius-md); padding: 16px 18px; }}
    .part-head {{ margin: 28px 0 10px; padding-bottom: 6px; border-bottom: 1px solid var(--border-structural); display: flex; justify-content: space-between; align-items: baseline; flex-wrap: wrap; gap: 10px; }}
    .part-head h2 {{ margin: 0; font: 600 16px/1.3 var(--font-ui); }}
    .part-head span {{ font: 12px/1.3 var(--font-mono); color: var(--text-secondary); }}
    .mod-card {{ margin-top: 10px; border: 1px solid var(--border-structural); border-radius: var(--radius-sm); background: var(--bg-surface); content-visibility: auto; contain-intrinsic-size: auto 56px; }}
    .mod-card > summary {{ cursor: pointer; list-style: none; padding: 11px 14px; display: grid; grid-template-columns: 58px 1fr auto; gap: 10px; align-items: center; }}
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
    .unit-list td {{ padding: 6px 8px 6px 0; vertical-align: top; }}
    .unit-ord {{ width: 64px; font: 11.5px var(--font-mono); color: var(--text-secondary); }}
    .badge {{ display: inline-block; font: 11px var(--font-mono); padding: 2px 6px; border: 1px solid var(--border-structural); border-radius: var(--radius-xs); color: var(--text-secondary); }}
    .badge-ok {{ border-color: var(--status-ok); color: var(--status-ok); }}
    .badge-accent {{ border-color: var(--accent); color: var(--accent); background: var(--accent-tint); }}
  </style>
</head>
<body>
  <main class="shell">
    <header class="topbar">
      <div>
        <div class="eyebrow"><a href="../index.html">Content Index Map</a> / {esc(course_title)}</div>
        <h1>{esc(course_title)}</h1>
        <p class="subtitle">{esc(subtitle)}</p>
      </div>
      <div class="controls">
        <input id="filter-input" type="search" placeholder="Filter modules or lessons..." aria-label="Filter {esc(course_title)}" style="width:240px">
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
      {metrics_html}
      <div class="metric"><div class="metric-val" id="done-metric">0 / {total_units}</div><div class="metric-lbl">Local Progress</div></div>
    </section>

    <section class="diagram-panel" aria-label="Track topology diagram">
      {diagram_svg}
    </section>

    <div id="hub-root"></div>
  </main>

  <script>
    (() => {{
      const groups = {groups_json};
      const THEME_KEY = "fanout-local-theme";
      const DONE_KEY = "fanout-{esc(course_id)}-done";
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
      document.getElementById("done-metric").textContent = `${{done.size}} / {total_units}`;

      const esc = (s) => String(s ?? "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
      const root = document.getElementById("hub-root");
      const filterEl = document.getElementById("filter-input");

      function render(q = "") {{
        const ql = q.trim().toLowerCase();
        const match = (...xs) => !ql || xs.some(x => x && String(x).toLowerCase().includes(ql));
        let html = "";

        for (const g of groups) {{
          let modsHtml = "";
          let gCount = 0;
          for (const m of g.modules) {{
            const units = m.units.filter(u => match(g.title, m.title, u.title, u.slug, u.code));
            if (!units.length) continue;
            gCount += units.length;
            modsHtml += `
              <details class="mod-card"${{ql || groups.length === 1 ? " open" : ""}}>
                <summary>
                  <span class="mod-num">${{esc(m.number || "")}}</span>
                  <span class="mod-title">${{esc(m.title)}}</span>
                  <span class="mod-meta">${{units.length}} units</span>
                </summary>
                <div class="mod-body">
                  ${{m.description ? `<p class="mod-desc">${{esc(m.description)}}</p>` : ""}}
                  <table class="unit-list"><tbody>
                    ${{units.map(u => `
                      <tr>
                        <td class="unit-ord">${{esc(u.code || "")}}</td>
                        <td><a href="pages/${{esc(u.slug)}}.html">${{esc(u.title)}}</a></td>
                        <td style="text-align:right;white-space:nowrap">
                          ${{done.has(u.slug) ? '<span class="badge badge-ok">done</span> ' : ''}}
                          ${{u.upgraded ? '<span class="badge badge-ok">synthesis</span> ' : ''}}
                          ${{u.badge ? `<span class="badge">${{esc(u.badge)}}</span>` : ''}}
                        </td>
                      </tr>
                    `).join("")}}
                  </tbody></table>
                </div>
              </details>
            `;
          }}
          if (gCount) {{
            if (g.title) html += `<div class="part-head"><h2>${{esc(g.title)}}</h2><span>${{gCount}} units</span></div>`;
            html += modsHtml;
          }}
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
