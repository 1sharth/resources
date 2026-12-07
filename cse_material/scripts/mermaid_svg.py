#!/usr/bin/env python3
"""Compile Mermaid diagrams (flowchart, sequenceDiagram, erDiagram, stateDiagram-v2)
into crisp, theme-reactive SVG diagrams matching BRAND_UI_UX.md."""

from __future__ import annotations

import html
import json
import re
import subprocess
import textwrap
from dataclasses import dataclass, field


def _esc(s: str) -> str:
    return html.escape(s, quote=True)


def _wrap_lines(text: str, max_chars: int = 24) -> list[str]:
    text = text.replace("\\n", "\n").replace("<br/>", "\n").replace("<br>", "\n").strip()
    out: list[str] = []
    for para in text.splitlines():
        para = para.strip()
        if not para:
            continue
        wrapped = textwrap.wrap(para, width=max_chars, break_long_words=False, break_on_hyphens=False)
        out.extend(wrapped if wrapped else [para])
    return out or [""]


def _clean_label(s: str) -> str:
    s = s.strip()
    if len(s) >= 2 and ((s[0] == '"' and s[-1] == '"') or (s[0] == "'" and s[-1] == "'")):
        s = s[1:-1]
    return s.strip()


# ---------------------------------------------------------------------------
# Graphviz-backed layout for flowchart, stateDiagram-v2, erDiagram
# ---------------------------------------------------------------------------

@dataclass
class GNode:
    nid: str
    label: str
    shape: str = "rect"  # rect, db, diamond, circle, entity
    accent: bool = False
    subgraph: str | None = None
    attrs: list[str] = field(default_factory=list)


@dataclass
class GEdge:
    src: str
    dst: str
    label: str = ""
    dashed: bool = False
    bidir: bool = False


def _parse_node_token(tok: str) -> tuple[str, str | None, str]:
    """Parse ID[Label], ID[(Label)], ID((Label)), ID{Label}, ID(Label), or bare ID."""
    tok = tok.strip()
    m = re.match(r"^([A-Za-z0-9_.-]+)\s*\[\((.+)\)\]$", tok, re.S)
    if m:
        return m.group(1), _clean_label(m.group(2)), "db"
    m = re.match(r"^([A-Za-z0-9_.-]+)\s*\(\((.+)\)\)$", tok, re.S)
    if m:
        return m.group(1), _clean_label(m.group(2)), "circle"
    m = re.match(r"^([A-Za-z0-9_.-]+)\s*\[\[(.+)\]\]$", tok, re.S)
    if m:
        return m.group(1), _clean_label(m.group(2)), "rect"
    m = re.match(r"^([A-Za-z0-9_.-]+)\s*\[(.+)\]$", tok, re.S)
    if m:
        return m.group(1), _clean_label(m.group(2)), "rect"
    m = re.match(r"^([A-Za-z0-9_.-]+)\s*\{(.+)\}$", tok, re.S)
    if m:
        return m.group(1), _clean_label(m.group(2)), "diamond"
    m = re.match(r"^([A-Za-z0-9_.-]+)\s*\((.+)\)$", tok, re.S)
    if m:
        return m.group(1), _clean_label(m.group(2)), "rect"
    m = re.match(r"^([A-Za-z0-9_.-]+)$", tok)
    if m:
        return m.group(1), None, "rect"
    return re.sub(r"[^A-Za-z0-9_]", "_", tok)[:24] or "node", tok, "rect"


def _split_chain_tokens(line: str) -> list[tuple[str, str, bool, bool]]:
    """Split a flowchart statement like `A[x] -->|lbl| B[y] -.-> C` into edge segments.
    Returns list of (node_expr, edge_label_to_next, dashed, bidir)."""
    # Protect brackets/parens/quotes while scanning arrows
    arrow_re = re.compile(
        r"""
        \s*(
            <-->
          | <-\.->
          | -\.->
          | -\.-
          | ==>
          | -->
          | ---
          | --\s+[^-][^->]*?\s+-->
          | -\.-\s+[^.][^->]*?\s+\.->
        )\s*
        (\|[^|]*\|)?\s*
        """,
        re.VERBOSE,
    )
    parts: list[str] = []
    edges: list[tuple[str, bool, bool]] = []
    pos = 0
    depth = 0
    in_quote: str | None = None
    i = 0
    while i < len(line):
        ch = line[i]
        if in_quote:
            if ch == in_quote and (i == 0 or line[i - 1] != "\\"):
                in_quote = None
            i += 1
            continue
        if ch in ('"', "'"):
            in_quote = ch
            i += 1
            continue
        if ch in "([{":
            depth += 1
            i += 1
            continue
        if ch in ")]}":
            depth = max(0, depth - 1)
            i += 1
            continue
        if depth == 0:
            m = arrow_re.match(line, i)
            if m:
                parts.append(line[pos:i].strip())
                raw_arrow = m.group(1).strip()
                pipe_lbl = m.group(2)
                lbl = _clean_label(pipe_lbl[1:-1]) if pipe_lbl else ""
                if not lbl and raw_arrow.startswith("-- ") and raw_arrow.endswith("-->"):
                    lbl = raw_arrow[3:-3].strip()
                elif not lbl and raw_arrow.startswith("-.- ") and raw_arrow.endswith(".->"):
                    lbl = raw_arrow[4:-3].strip()
                dashed = "." in raw_arrow
                bidir = raw_arrow.startswith("<")
                edges.append((lbl, dashed, bidir))
                i = m.end()
                pos = i
                continue
        i += 1
    parts.append(line[pos:].strip())
    out = []
    for idx, p in enumerate(parts):
        if idx < len(edges):
            out.append((p, edges[idx][0], edges[idx][1], edges[idx][2]))
        else:
            out.append((p, "", False, False))
    return out


def _parse_flowchart(src: str) -> tuple[str, str, str, dict[str, GNode], list[GEdge], dict[str, str]]:
    lines = src.splitlines()
    header = lines[0].strip().split()
    direction = header[1].upper() if len(header) > 1 else "LR"
    if direction == "TD":
        direction = "TB"
    if direction not in ("LR", "RL", "TB", "BT"):
        direction = "LR"

    acc_title = ""
    acc_descr = ""
    nodes: dict[str, GNode] = {}
    edges: list[GEdge] = []
    subgraphs: dict[str, str] = {}
    sg_stack: list[str] = []

    def ensure_node(expr: str) -> str:
        # Handle A & B syntax inside a single token? Split handled by caller
        nid, lbl, shape = _parse_node_token(expr)
        if nid not in nodes:
            nodes[nid] = GNode(nid=nid, label=lbl if lbl is not None else nid, shape=shape, subgraph=sg_stack[-1] if sg_stack else None)
        else:
            if lbl is not None:
                nodes[nid].label = lbl
            if shape != "rect":
                nodes[nid].shape = shape
            if sg_stack and not nodes[nid].subgraph:
                nodes[nid].subgraph = sg_stack[-1]
        return nid

    for raw in lines[1:]:
        line = raw.strip()
        if not line or line.startswith("%%"):
            continue
        if line.startswith("accTitle:"):
            acc_title = line.split(":", 1)[1].strip()
            continue
        if line.startswith("accDescr:"):
            acc_descr = line.split(":", 1)[1].strip()
            continue
        if line.startswith("direction "):
            continue
        if line.startswith("classDef ") or line.startswith("style ") or line.startswith("linkStyle "):
            continue
        if line.startswith("subgraph "):
            rest = line[len("subgraph "):].strip()
            m = re.match(r"^([A-Za-z0-9_.-]+)\s*\[(.+)\]$", rest)
            if m:
                sg_id, sg_lbl = m.group(1), _clean_label(m.group(2))
            else:
                sg_id = re.sub(r"[^A-Za-z0-9_]", "_", rest) or f"sg_{len(subgraphs)}"
                sg_lbl = _clean_label(rest)
            subgraphs[sg_id] = sg_lbl
            sg_stack.append(sg_id)
            continue
        if line == "end":
            if sg_stack:
                sg_stack.pop()
            continue

        segs = _split_chain_tokens(line)
        if len(segs) == 1:
            # Standalone node definition
            for sub in segs[0][0].split("&"):
                sub = sub.strip()
                if sub:
                    ensure_node(sub)
        else:
            for k in range(len(segs) - 1):
                left_expr, lbl, dashed, bidir = segs[k]
                right_expr = segs[k + 1][0]
                left_ids = [ensure_node(s.strip()) for s in left_expr.split("&") if s.strip()]
                right_ids = [ensure_node(s.strip()) for s in right_expr.split("&") if s.strip()]
                for lid in left_ids:
                    for rid in right_ids:
                        edges.append(GEdge(src=lid, dst=rid, label=lbl, dashed=dashed, bidir=bidir))

    # Highlight terminal/sink or primary decision nodes subtly when appropriate
    out_deg = {nid: 0 for nid in nodes}
    in_deg = {nid: 0 for nid in nodes}
    for e in edges:
        out_deg[e.src] = out_deg.get(e.src, 0) + 1
        in_deg[e.dst] = in_deg.get(e.dst, 0) + 1
    for nid, n in nodes.items():
        if n.shape == "diamond" or (in_deg.get(nid, 0) > 0 and out_deg.get(nid, 0) == 0 and len(nodes) > 2):
            n.accent = True

    return direction, acc_title, acc_descr, nodes, edges, subgraphs


def _parse_state_diagram(src: str) -> tuple[str, str, str, dict[str, GNode], list[GEdge], dict[str, str]]:
    nodes: dict[str, GNode] = {}
    edges: list[GEdge] = []
    acc_title = ""
    acc_descr = ""

    def ensure(sid: str) -> str:
        clean = "start" if sid == "[*]" else sid
        if clean not in nodes:
            lbl = "Start" if sid == "[*]" else clean
            shape = "circle" if sid == "[*]" else "rect"
            nodes[clean] = GNode(nid=clean, label=lbl, shape=shape, accent=(sid == "[*]"))
        return clean

    for raw in src.splitlines()[1:]:
        line = raw.strip()
        if not line or line.startswith("%%"):
            continue
        if line.startswith("accTitle:"):
            acc_title = line.split(":", 1)[1].strip()
            continue
        if line.startswith("accDescr:"):
            acc_descr = line.split(":", 1)[1].strip()
            continue
        m = re.match(r"^(\[\*\]|[A-Za-z0-9_.-]+)\s*-->\s*(\[\*\]|[A-Za-z0-9_.-]+)(?:\s*:\s*(.+))?$", line)
        if m:
            s = ensure(m.group(1))
            d = ensure(m.group(2))
            lbl = (m.group(3) or "").strip()
            edges.append(GEdge(src=s, dst=d, label=lbl))
    return "LR", acc_title, acc_descr, nodes, edges, {}


def _parse_er_diagram(src: str) -> tuple[str, str, str, dict[str, GNode], list[GEdge], dict[str, str]]:
    nodes: dict[str, GNode] = {}
    edges: list[GEdge] = []
    acc_title = ""
    acc_descr = ""
    cur_entity: str | None = None

    def ensure(eid: str) -> str:
        if eid not in nodes:
            nodes[eid] = GNode(nid=eid, label=eid, shape="entity")
        return eid

    for raw in src.splitlines()[1:]:
        line = raw.strip()
        if not line or line.startswith("%%"):
            continue
        if line.startswith("accTitle:"):
            acc_title = line.split(":", 1)[1].strip()
            continue
        if line.startswith("accDescr:"):
            acc_descr = line.split(":", 1)[1].strip()
            continue
        if cur_entity:
            if line == "}":
                cur_entity = None
            else:
                nodes[cur_entity].attrs.append(line)
            continue
        m_blk = re.match(r"^([A-Za-z0-9_.-]+)\s*\{$", line)
        if m_blk:
            cur_entity = ensure(m_blk.group(1))
            continue
        m_rel = re.match(r"^([A-Za-z0-9_.-]+)\s+([|o}{]+--[|o}{]+|\.\.[|o}{]+|[|o}{]+\.\.[|o}{]+)\s+([A-Za-z0-9_.-]+)\s*:\s*(.+)$", line)
        if m_rel:
            s = ensure(m_rel.group(1))
            rel = m_rel.group(2)
            d = ensure(m_rel.group(3))
            lbl = _clean_label(m_rel.group(4))
            edges.append(GEdge(src=s, dst=d, label=lbl, dashed=("." in rel), bidir=False))
    return "LR", acc_title, acc_descr, nodes, edges, {}


def _layout_with_dot(
    direction: str,
    nodes: dict[str, GNode],
    edges: list[GEdge],
    subgraphs: dict[str, str],
) -> dict:
    """Invoke Graphviz `dot -Tjson` to compute node, cluster, and spline positions."""
    dot_lines = [
        "digraph G {",
        f'  rankdir="{direction}";',
        '  graph [pad="0.35", nodesep="0.45", ranksep="0.65", splines="ortho"];',
        '  node [fontname="Geist", fontsize="12"];',
        '  edge [fontname="Geist Mono", fontsize="10"];',
    ]

    # Measure nodes conservatively in inches (72 pt = 1 in)
    node_sizes: dict[str, tuple[float, float, list[str]]] = {}
    for nid, n in nodes.items():
        if n.shape == "entity" and n.attrs:
            lines = [n.label] + n.attrs[:8]
            max_len = max(len(x) for x in lines)
            w_px = max(140, min(260, max_len * 7.4 + 28))
            h_px = 34 + len(lines[1:]) * 17 + 10
        elif n.shape == "circle":
            lines = _wrap_lines(n.label, 14)
            max_len = max(len(x) for x in lines)
            dim = max(44, min(90, max_len * 7.5 + 22))
            w_px, h_px = dim, dim
        else:
            lines = _wrap_lines(n.label, 24)
            max_len = max((len(x) for x in lines), default=4)
            w_px = max(92, min(230, max_len * 7.4 + 28))
            h_px = max(36, 18 + len(lines) * 16 + (10 if n.shape == "db" else 0))
            if n.shape == "diamond":
                w_px += 24
                h_px += 16
        node_sizes[nid] = (w_px, h_px, lines)

    def emit_node(nid: str, indent: str = "  "):
        w_px, h_px, _ = node_sizes[nid]
        dot_lines.append(f'{indent}"{nid}" [width={w_px/72:.3f}, height={h_px/72:.3f}, fixedsize=true, label=""];')

    # Group nodes by subgraph
    by_sg: dict[str | None, list[str]] = {}
    for nid, n in nodes.items():
        by_sg.setdefault(n.subgraph, []).append(nid)

    for nid in by_sg.get(None, []):
        emit_node(nid)

    for sg_id, sg_lbl in subgraphs.items():
        sg_nodes = by_sg.get(sg_id, [])
        if not sg_nodes:
            continue
        dot_lines.append(f'  subgraph "cluster_{sg_id}" {{')
        dot_lines.append(f'    label="{sg_lbl.replace(chr(34), chr(39))}";')
        dot_lines.append('    margin="18";')
        for nid in sg_nodes:
            emit_node(nid, "    ")
        dot_lines.append("  }")

    for idx, e in enumerate(edges):
        dot_lines.append(f'  "{e.src}" -> "{e.dst}" [id="e{idx}"];')

    dot_lines.append("}")
    dot_src = "\n".join(dot_lines)

    # Note: splines="ortho" in Graphviz fails occasionally on self-loops or dense graphs; fallback to splines="polyline"
    for spline_mode in ("polyline", "true"):
        test_src = dot_src.replace('splines="ortho"', f'splines="{spline_mode}"')
        proc = subprocess.run(
            ["dot", "-Tjson"],
            input=test_src,
            text=True,
            capture_output=True,
            check=False,
        )
        if proc.returncode == 0 and proc.stdout.strip():
            return {"layout": json.loads(proc.stdout), "sizes": node_sizes}
    raise RuntimeError("dot layout failed")


def _render_graph_svg(
    direction: str,
    acc_title: str,
    acc_descr: str,
    nodes: dict[str, GNode],
    edges: list[GEdge],
    subgraphs: dict[str, str],
    uid_prefix: str,
) -> tuple[str, bool, bool]:
    res = _layout_with_dot(direction, nodes, edges, subgraphs)
    layout = res["layout"]
    sizes = res["sizes"]

    bb = [float(x) for x in layout.get("bb", "0,0,400,200").split(",")]
    max_y = bb[3]
    pad = 16.0
    width = max(320.0, bb[2] - bb[0] + pad * 2)
    height = max(120.0, bb[3] - bb[1] + pad * 2)

    def tx(x: float) -> float:
        return x - bb[0] + pad

    def ty(y: float) -> float:
        return (max_y - y) + pad

    svg_parts: list[str] = []
    has_dashed = any(e.dashed for e in edges)
    has_accent = any(n.accent for n in nodes.values())

    # Subgraphs / clusters
    clusters = [o for o in layout.get("objects", []) if o.get("name", "").startswith("cluster_")]
    for cl in clusters:
        cbb = cl.get("bb")
        if not cbb:
            continue
        x1, y1, x2, y2 = [float(v) for v in cbb.split(",")]
        rx1, ry1 = tx(x1), ty(y2)
        rw, rh = x2 - x1, y2 - y1
        sg_id = cl["name"][len("cluster_"):]
        sg_lbl = subgraphs.get(sg_id, sg_id)
        svg_parts.append(
            f'<rect x="{rx1:.1f}" y="{ry1:.1f}" width="{rw:.1f}" height="{rh:.1f}" rx="6" '
            f'fill="var(--bg-canvas)" fill-opacity="0.5" stroke="var(--border-strong)" stroke-width="1" stroke-dasharray="4 3"/>'
        )
        svg_parts.append(
            f'<text x="{rx1 + 10:.1f}" y="{ry1 + 16:.1f}" fill="var(--text-secondary)" '
            f'font-family="var(--font-mono)" font-size="11" font-weight="500">{_esc(sg_lbl)}</text>'
        )

    # Edges (draw under nodes)
    node_pos: dict[str, tuple[float, float, float, float]] = {}
    for o in layout.get("objects", []):
        if o.get("name") in nodes and "pos" in o:
            px, py = [float(v) for v in o["pos"].split(",")]
            w_px, h_px, _ = sizes[o["name"]]
            node_pos[o["name"]] = (tx(px), ty(py), w_px, h_px)

    edge_objs = layout.get("edges", [])
    for idx, e in enumerate(edges):
        eo = edge_objs[idx] if idx < len(edge_objs) else None
        pts: list[tuple[float, float]] = []
        if eo and "pos" in eo:
            raw_pos = eo["pos"]
            # Graphviz spline format: "e,x,y x0,y0 x1,y1 ..." or "s,x,y e,x,y ..."
            tokens = raw_pos.split()
            end_pt = None
            start_pt = None
            body_pts: list[tuple[float, float]] = []
            for tok in tokens:
                if tok.startswith("e,"):
                    ex, ey = [float(v) for v in tok[2:].split(",")]
                    end_pt = (tx(ex), ty(ey))
                elif tok.startswith("s,"):
                    sx, sy = [float(v) for v in tok[2:].split(",")]
                    start_pt = (tx(sx), ty(sy))
                elif "," in tok:
                    bx, by = [float(v) for v in tok.split(",")]
                    body_pts.append((tx(bx), ty(by)))
            if start_pt:
                pts.append(start_pt)
            pts.extend(body_pts)
            if end_pt:
                pts.append(end_pt)

        if len(pts) < 2 and e.src in node_pos and e.dst in node_pos:
            sx, sy, _, _ = node_pos[e.src]
            dx, dy, _, _ = node_pos[e.dst]
            pts = [(sx, sy), (dx, dy)]

        if len(pts) >= 2:
            # Build SVG cubic Bezier path if (len - 1) % 3 == 0, else polyline
            if len(pts) >= 4 and (len(pts) - 1) % 3 == 0:
                d_cmds = [f"M{pts[0][0]:.1f} {pts[0][1]:.1f}"]
                for k in range(1, len(pts), 3):
                    p1, p2, p3 = pts[k], pts[k + 1], pts[k + 2]
                    d_cmds.append(f"C{p1[0]:.1f} {p1[1]:.1f} {p2[0]:.1f} {p2[1]:.1f} {p3[0]:.1f} {p3[1]:.1f}")
                path_d = " ".join(d_cmds)
            else:
                path_d = "M" + " L".join(f"{p[0]:.1f} {p[1]:.1f}" for p in pts)

            stroke = "var(--accent)" if e.dashed else "var(--text-primary)"
            dash = ' stroke-dasharray="4 4"' if e.dashed else ""
            marker_end = f' marker-end="url(#{uid_prefix}-{"dash" if e.dashed else "solid"})"'
            marker_start = f' marker-start="url(#{uid_prefix}-{"dash" if e.dashed else "solid"})"' if e.bidir else ""
            svg_parts.append(
                f'<path d="{path_d}" fill="none" stroke="{stroke}" stroke-width="1.2"{dash}{marker_end}{marker_start}/>'
            )

            if e.label:
                mid = pts[len(pts) // 2]
                lbl_lines = _wrap_lines(e.label, 22)
                lw = max(len(x) for x in lbl_lines) * 6.5 + 10
                lh = len(lbl_lines) * 13 + 4
                svg_parts.append(
                    f'<rect x="{mid[0] - lw/2:.1f}" y="{mid[1] - lh/2:.1f}" width="{lw:.1f}" height="{lh:.1f}" rx="3" '
                    f'fill="var(--bg-canvas)" stroke="var(--border-structural)" stroke-width="0.8"/>'
                )
                for li, line in enumerate(lbl_lines):
                    ly = mid[1] - lh / 2 + 12 + li * 13
                    svg_parts.append(
                        f'<text x="{mid[0]:.1f}" y="{ly:.1f}" text-anchor="middle" fill="{stroke}" '
                        f'font-family="var(--font-mono)" font-size="10">{_esc(line)}</text>'
                    )

    # Nodes
    for nid, n in nodes.items():
        if nid not in node_pos:
            continue
        cx, cy, w_px, h_px = node_pos[nid]
        _, _, lines = sizes[nid]
        x0 = cx - w_px / 2
        y0 = cy - h_px / 2
        fill = "var(--accent-tint)" if n.accent else "var(--bg-surface)"
        stroke = "var(--accent)" if n.accent else "var(--border-strong)"
        sw = "1.3" if n.accent else "1"

        if n.shape == "circle":
            r = min(w_px, h_px) / 2
            svg_parts.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>')
        elif n.shape == "diamond":
            pts_d = f"{cx:.1f},{y0:.1f} {x0+w_px:.1f},{cy:.1f} {cx:.1f},{y0+h_px:.1f} {x0:.1f},{cy:.1f}"
            svg_parts.append(f'<polygon points="{pts_d}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>')
        elif n.shape == "db":
            ry = 6.0
            svg_parts.append(
                f'<path d="M{x0:.1f} {y0+ry:.1f} L{x0:.1f} {y0+h_px-ry:.1f} '
                f'A{w_px/2:.1f} {ry:.1f} 0 0 0 {x0+w_px:.1f} {y0+h_px-ry:.1f} '
                f'L{x0+w_px:.1f} {y0+ry:.1f} Z" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>'
            )
            svg_parts.append(
                f'<ellipse cx="{cx:.1f}" cy="{y0+ry:.1f}" rx="{w_px/2:.1f}" ry="{ry:.1f}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>'
            )
        elif n.shape == "entity" and n.attrs:
            svg_parts.append(f'<rect x="{x0:.1f}" y="{y0:.1f}" width="{w_px:.1f}" height="{h_px:.1f}" rx="5" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>')
            svg_parts.append(f'<line x1="{x0:.1f}" y1="{y0+28:.1f}" x2="{x0+w_px:.1f}" y2="{y0+28:.1f}" stroke="var(--border-structural)" stroke-width="1"/>')
            svg_parts.append(f'<text x="{cx:.1f}" y="{y0+18:.1f}" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">{_esc(lines[0])}</text>')
            for ai, attr in enumerate(lines[1:]):
                svg_parts.append(f'<text x="{x0+10:.1f}" y="{y0+44+ai*17:.1f}" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="11">{_esc(attr)}</text>')
            continue
        else:
            svg_parts.append(f'<rect x="{x0:.1f}" y="{y0:.1f}" width="{w_px:.1f}" height="{h_px:.1f}" rx="5" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>')

        # Centered label lines
        line_h = 15.0
        total_h = len(lines) * line_h
        y_start = cy - total_h / 2 + 11.5 + (3.0 if n.shape == "db" else 0.0)
        for li, line in enumerate(lines):
            svg_parts.append(
                f'<text x="{cx:.1f}" y="{y_start + li * line_h:.1f}" text-anchor="middle" '
                f'fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="500">{_esc(line)}</text>'
            )

    aria = acc_title or acc_descr or "Architecture diagram"
    svg = (
        f'<svg class="diagram-svg" viewBox="0 0 {width:.1f} {height:.1f}" role="img" aria-label="{_esc(aria)}">\n'
        f'  <defs>\n'
        f'    <marker id="{uid_prefix}-solid" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto-start-reverse">\n'
        f'      <path d="M0 0.5L6.5 3.5L0 6.5Z" fill="var(--text-primary)"/>\n'
        f'    </marker>\n'
        f'    <marker id="{uid_prefix}-dash" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto-start-reverse">\n'
        f'      <path d="M0 0.5L6.5 3.5L0 6.5Z" fill="var(--accent)"/>\n'
        f'    </marker>\n'
        f'  </defs>\n'
        f'  {"".join(svg_parts)}\n'
        f'</svg>'
    )
    return svg, has_dashed, has_accent


# ---------------------------------------------------------------------------
# Sequence Diagram Renderer
# ---------------------------------------------------------------------------

def _render_sequence_svg(src: str, uid_prefix: str) -> tuple[str, str, str, bool, bool]:
    lines = src.splitlines()[1:]
    acc_title = ""
    acc_descr = ""
    participants: list[tuple[str, str]] = []  # (id, label)
    p_map: dict[str, int] = {}

    def ensure_p(pid: str, lbl: str | None = None) -> int:
        pid = pid.strip()
        if pid not in p_map:
            p_map[pid] = len(participants)
            participants.append((pid, lbl or pid))
        elif lbl:
            participants[p_map[pid]] = (pid, lbl)
        return p_map[pid]

    events: list[dict] = []
    for raw in lines:
        line = raw.strip()
        if not line or line.startswith("%%"):
            continue
        if line.startswith("accTitle:"):
            acc_title = line.split(":", 1)[1].strip()
            continue
        if line.startswith("accDescr:"):
            acc_descr = line.split(":", 1)[1].strip()
            continue
        m_p = re.match(r"^(?:participant|actor)\s+([A-Za-z0-9_.-]+)(?:\s+as\s+(.+))?$", line)
        if m_p:
            ensure_p(m_p.group(1), _clean_label(m_p.group(2)) if m_p.group(2) else None)
            continue
        m_blk = re.match(r"^(alt|else|opt|loop)\b\s*(.*)$", line)
        if m_blk:
            events.append({"kind": "block", "op": m_blk.group(1), "label": m_blk.group(2).strip()})
            continue
        if line == "end":
            events.append({"kind": "end"})
            continue
        m_note = re.match(r"^[Nn]ote\s+(?:over|right of|left of)\s+([^:]+):\s*(.+)$", line)
        if m_note:
            targets = [t.strip() for t in m_note.group(1).split(",")]
            for t in targets:
                ensure_p(t)
            events.append({"kind": "note", "targets": targets, "text": m_note.group(2).strip()})
            continue
        m_msg = re.match(r"^([A-Za-z0-9_.-]+)\s*(-->>|->>|-->|->)\s*([A-Za-z0-9_.-]+)\s*:\s*(.*)$", line)
        if m_msg:
            s_id, arrow, d_id, msg = m_msg.group(1), m_msg.group(2), m_msg.group(3), m_msg.group(4).strip()
            ensure_p(s_id)
            ensure_p(d_id)
            events.append({"kind": "msg", "src": s_id, "dst": d_id, "dashed": arrow.startswith("--"), "text": msg})
            continue

    n_p = max(1, len(participants))
    col_w = 156.0 if n_p <= 5 else 134.0
    pad_x = 32.0
    box_w = min(136.0, col_w - 18.0)
    box_h = 34.0
    top_y = 20.0

    # Compute y positions
    y = top_y + box_h + 28.0
    block_stack: list[dict] = []
    finished_blocks: list[dict] = []

    for ev in events:
        if ev["kind"] == "block":
            if ev["op"] == "else" and block_stack:
                block_stack[-1]["elses"].append({"y": y, "label": ev["label"]})
                y += 28.0
            else:
                block_stack.append({"op": ev["op"], "label": ev["label"], "y_start": y, "elses": []})
                y += 28.0
        elif ev["kind"] == "end":
            if block_stack:
                blk = block_stack.pop()
                blk["y_end"] = y + 6.0
                finished_blocks.append(blk)
                y += 18.0
        elif ev["kind"] == "note":
            ev["y"] = y
            lines_n = _wrap_lines(ev["text"], 30)
            ev["lines"] = lines_n
            y += 18.0 + len(lines_n) * 14.0 + 12.0
        elif ev["kind"] == "msg":
            ev["y"] = y
            lines_m = _wrap_lines(ev["text"], 28)
            ev["lines"] = lines_m
            extra_self = 22.0 if ev["src"] == ev["dst"] else 0.0
            y += 18.0 + len(lines_m) * 14.0 + extra_self + 10.0

    bottom_y = y + 14.0
    total_w = pad_x * 2 + n_p * col_w
    total_h = bottom_y + box_h + 20.0

    def cx_of(pid: str) -> float:
        return pad_x + (p_map[pid] + 0.5) * col_w

    svg_parts: list[str] = []

    # Alt / opt / loop frames
    for blk in finished_blocks:
        bx = 16.0
        bw = total_w - 32.0
        bh = blk["y_end"] - blk["y_start"]
        svg_parts.append(
            f'<rect x="{bx:.1f}" y="{blk["y_start"]:.1f}" width="{bw:.1f}" height="{bh:.1f}" rx="4" '
            f'fill="var(--bg-canvas)" fill-opacity="0.45" stroke="var(--border-strong)" stroke-width="1" stroke-dasharray="4 3"/>'
        )
        tag_lbl = f'{blk["op"]} {blk["label"]}'.strip()
        svg_parts.append(
            f'<text x="{bx + 10:.1f}" y="{blk["y_start"] + 15:.1f}" fill="var(--text-secondary)" '
            f'font-family="var(--font-mono)" font-size="11" font-weight="500">{_esc(tag_lbl)}</text>'
        )
        for el in blk["elses"]:
            svg_parts.append(
                f'<line x1="{bx:.1f}" y1="{el["y"]:.1f}" x2="{bx + bw:.1f}" y2="{el["y"]:.1f}" '
                f'stroke="var(--border-strong)" stroke-width="1" stroke-dasharray="3 3"/>'
            )
            if el["label"]:
                svg_parts.append(
                    f'<text x="{bx + 10:.1f}" y="{el["y"] + 15:.1f}" fill="var(--text-secondary)" '
                    f'font-family="var(--font-mono)" font-size="11">else {_esc(el["label"])}</text>'
                )

    # Lifelines & participant headers/footers
    for pid, lbl in participants:
        cx = cx_of(pid)
        svg_parts.append(
            f'<line x1="{cx:.1f}" y1="{top_y + box_h:.1f}" x2="{cx:.1f}" y2="{bottom_y:.1f}" '
            f'stroke="var(--border-structural)" stroke-width="1" stroke-dasharray="3 3"/>'
        )
        for by in (top_y, bottom_y):
            svg_parts.append(
                f'<rect x="{cx - box_w/2:.1f}" y="{by:.1f}" width="{box_w:.1f}" height="{box_h:.1f}" rx="5" '
                f'fill="var(--bg-surface)" stroke="var(--border-strong)" stroke-width="1"/>'
            )
            p_lines = _wrap_lines(lbl, 16)[:2]
            py0 = by + box_h / 2 - (len(p_lines) * 14) / 2 + 11
            for li, pl in enumerate(p_lines):
                svg_parts.append(
                    f'<text x="{cx:.1f}" y="{py0 + li*14:.1f}" text-anchor="middle" fill="var(--text-primary)" '
                    f'font-family="var(--font-ui)" font-size="12" font-weight="600">{_esc(pl)}</text>'
                )

    # Messages & notes
    has_dashed = any(ev.get("dashed") for ev in events if ev["kind"] == "msg")
    for ev in events:
        if ev["kind"] == "note":
            xs = [cx_of(t) for t in ev["targets"]]
            nx = min(xs) - 58.0
            nw = max(130.0, (max(xs) - min(xs)) + 116.0)
            nh = len(ev["lines"]) * 14.0 + 12.0
            svg_parts.append(
                f'<rect x="{nx:.1f}" y="{ev["y"]:.1f}" width="{nw:.1f}" height="{nh:.1f}" rx="4" '
                f'fill="var(--accent-tint)" stroke="var(--accent)" stroke-width="1"/>'
            )
            for li, nl in enumerate(ev["lines"]):
                svg_parts.append(
                    f'<text x="{nx + nw/2:.1f}" y="{ev["y"] + 16 + li*14:.1f}" text-anchor="middle" '
                    f'fill="var(--text-primary)" font-family="var(--font-mono)" font-size="11">{_esc(nl)}</text>'
                )
        elif ev["kind"] == "msg":
            sx = cx_of(ev["src"])
            dx = cx_of(ev["dst"])
            dashed = ev["dashed"]
            stroke = "var(--accent)" if dashed else "var(--text-primary)"
            dash_attr = ' stroke-dasharray="4 4"' if dashed else ""
            marker = f' marker-end="url(#{uid_prefix}-{"dash" if dashed else "solid"})"'
            ly = ev["y"] + len(ev["lines"]) * 14.0 + 6.0

            if ev["src"] == ev["dst"]:
                # Self-call loop
                for li, ml in enumerate(ev["lines"]):
                    svg_parts.append(
                        f'<text x="{sx + 10:.1f}" y="{ev["y"] + 11 + li*14:.1f}" text-anchor="start" '
                        f'fill="{stroke}" font-family="var(--font-mono)" font-size="11">{_esc(ml)}</text>'
                    )
                svg_parts.append(
                    f'<path d="M{sx:.1f} {ly:.1f} L{sx+34:.1f} {ly:.1f} L{sx+34:.1f} {ly+18:.1f} L{sx+3:.1f} {ly+18:.1f}" '
                    f'fill="none" stroke="{stroke}" stroke-width="1.2"{dash_attr}{marker}/>'
                )
            else:
                mid_x = (sx + dx) / 2
                for li, ml in enumerate(ev["lines"]):
                    svg_parts.append(
                        f'<text x="{mid_x:.1f}" y="{ev["y"] + 11 + li*14:.1f}" text-anchor="middle" '
                        f'fill="{stroke}" font-family="var(--font-mono)" font-size="11">{_esc(ml)}</text>'
                    )
                x1 = sx + (3 if dx > sx else -3)
                x2 = dx - (4 if dx > sx else -4)
                svg_parts.append(
                    f'<line x1="{x1:.1f}" y1="{ly:.1f}" x2="{x2:.1f}" y2="{ly:.1f}" '
                    f'stroke="{stroke}" stroke-width="1.2"{dash_attr}{marker}/>'
                )

    aria = acc_title or acc_descr or "Sequence diagram"
    svg = (
        f'<svg class="diagram-svg" viewBox="0 0 {total_w:.1f} {total_h:.1f}" role="img" aria-label="{_esc(aria)}">\n'
        f'  <defs>\n'
        f'    <marker id="{uid_prefix}-solid" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">\n'
        f'      <path d="M0 0.5L6.5 3.5L0 6.5Z" fill="var(--text-primary)"/>\n'
        f'    </marker>\n'
        f'    <marker id="{uid_prefix}-dash" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">\n'
        f'      <path d="M0 0.5L6.5 3.5L0 6.5Z" fill="var(--accent)"/>\n'
        f'    </marker>\n'
        f'  </defs>\n'
        f'  {"".join(svg_parts)}\n'
        f'</svg>'
    )
    return svg, acc_title, acc_descr, has_dashed, False


def compile_mermaid(mermaid_src: str, uid_prefix: str = "diag") -> tuple[str, str, bool, bool]:
    """Return (svg_html, caption, has_dashed, has_accent)."""
    stripped = mermaid_src.strip()
    if not stripped:
        raise ValueError("Empty mermaid block")
    first = stripped.splitlines()[0].strip().split()[0]
    if first == "sequenceDiagram":
        svg, title, descr, has_dashed, has_accent = _render_sequence_svg(stripped, uid_prefix)
        return svg, title or descr, has_dashed, has_accent
    if first in ("flowchart", "graph"):
        direction, title, descr, nodes, edges, subgraphs = _parse_flowchart(stripped)
        svg, has_dashed, has_accent = _render_graph_svg(direction, title, descr, nodes, edges, subgraphs, uid_prefix)
        return svg, title or descr, has_dashed, has_accent
    if first == "stateDiagram-v2":
        direction, title, descr, nodes, edges, subgraphs = _parse_state_diagram(stripped)
        svg, has_dashed, has_accent = _render_graph_svg(direction, title, descr, nodes, edges, subgraphs, uid_prefix)
        return svg, title or descr, has_dashed, has_accent
    if first == "erDiagram":
        direction, title, descr, nodes, edges, subgraphs = _parse_er_diagram(stripped)
        svg, has_dashed, has_accent = _render_graph_svg(direction, title, descr, nodes, edges, subgraphs, uid_prefix)
        return svg, title or descr, has_dashed, has_accent
    raise ValueError(f"Unsupported diagram type: {first}")


if __name__ == "__main__":
    with open("/mnt/NewVolume/projects/avg_programmer/cse_material/data/raw/fanout_system_pages_content.json") as f:
        pages = json.load(f)["pages"]

    total = 0
    ok = 0
    failures = []
    for slug, txt in pages.items():
        for i, m in enumerate(re.findall(r"```mermaid\n(.*?)```", txt, re.S)):
            total += 1
            try:
                svg, cap, _, _ = compile_mermaid(m, f"{slug}-{i}")
                if "<svg" in svg:
                    ok += 1
            except Exception as exc:
                failures.append((slug, i, str(exc)))

    print(f"Compiled {ok}/{total} Mermaid diagrams cleanly. Failures: {len(failures)}")
    for f_item in failures[:10]:
        print("  FAIL:", f_item)
