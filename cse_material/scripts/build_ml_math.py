#!/usr/bin/env python3
"""Compile Advanced ML Mathematics (301 topics + 9 decoder guides, 12 modules) into local branded HTML."""

from __future__ import annotations

import html
import json
import re
import sys
from pathlib import Path

ROOT = Path("/mnt/NewVolume/projects/avg_programmer/cse_material")
sys.path.insert(0, str(ROOT / "scripts"))

from track_builder import GOOGLE_FONTS, convert_markdown, esc, format_inline, render_diagram_figure, render_hub_html
from ml_decoder_chapters import ML_DECODER_CHAPTERS, ML_DECODER_ORDER, ML_DECODER_SVG

OUT_DIR = ROOT / "ml-math"
PAGES_DIR = OUT_DIR / "pages"
DATA_OUT_DIR = OUT_DIR / "data"

KATEX_HEAD = (
    '<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css">\n'
    '<script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"></script>\n'
    '<script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js" '
    'onload="renderMathInElement(document.body,{delimiters:[{left:\'\\\\[\',right:\'\\\\]\',display:true},{left:\'$$\',right:\'$$\',display:true},{left:\'\\\\(\',right:\'\\\\)\',display:false},{left:\'$\',right:\'$\',display:false}]});"></script>'
)

ML_SVG_DIAGRAMS: dict[str, tuple[str, str]] = {
    "sets-special-sets-and-the-number-system-ladder-t-1ojbjcc": (
        "Strict containment ladder from natural numbers to complex numbers (N ⊂ Z ⊂ Q ⊂ R ⊂ C)",
        '<svg class="diagram-svg" viewBox="0 0 740 155" role="img" aria-label="Nested number systems N, Z, Q, R, C"><defs><marker id="ml1-s" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0.5L6.5 3.5L0 6.5Z" fill="var(--text-primary)"/></marker></defs><rect x="20" y="40" width="112" height="62" rx="5" fill="var(--accent-tint)" stroke="var(--accent)" stroke-width="1.3"/><text x="76" y="66" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-mono)" font-size="13" font-weight="600">ℕ (1,2,3)</text><text x="76" y="85" text-anchor="middle" fill="var(--accent)" font-family="var(--font-mono)" font-size="10">counts/indices</text><line x1="132" y1="71" x2="164" y2="71" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#ml1-s)"/><rect x="166" y="40" width="118" height="62" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/><text x="225" y="66" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-mono)" font-size="13" font-weight="600">ℤ (…,−1,0,1)</text><text x="225" y="85" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10">+ zero &amp; signs</text><line x1="284" y1="71" x2="316" y2="71" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#ml1-s)"/><rect x="318" y="40" width="118" height="62" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/><text x="377" y="66" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-mono)" font-size="13" font-weight="600">ℚ (a/b, b≠0)</text><text x="377" y="85" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10">+ fractions</text><line x1="436" y1="71" x2="468" y2="71" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#ml1-s)"/><rect x="470" y="40" width="118" height="62" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/><text x="529" y="66" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-mono)" font-size="13" font-weight="600">ℝ (√2, π)</text><text x="529" y="85" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10">+ continuum</text><line x1="588" y1="71" x2="620" y2="71" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#ml1-s)"/><rect x="622" y="40" width="98" height="62" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/><text x="671" y="66" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-mono)" font-size="13" font-weight="600">ℂ (a+bi)</text><text x="671" y="85" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10">spectra / FFT</text></svg>'
    ),
    "spectral-eigenvalues-and-eigenvectors-for-2x2-matrices-t-0qf4zop": (
        "A linear transformation A scales eigenvectors along their own span without rotating them off the invariant line",
        '<svg class="diagram-svg" viewBox="0 0 740 165" role="img" aria-label="General vector rotated by A vs eigenvector scaled along same direction"><defs><marker id="eig-s" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0.5L6.5 3.5L0 6.5Z" fill="var(--text-primary)"/></marker><marker id="eig-a" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0.5L6.5 3.5L0 6.5Z" fill="var(--accent)"/></marker></defs><rect x="20" y="20" width="320" height="125" rx="5" fill="var(--bg-surface)" stroke="var(--border-structural)"/><text x="180" y="42" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-ui)" font-size="12" font-weight="600">Generic vector x: direction changes</text><line x1="110" y1="120" x2="205" y2="95" stroke="var(--text-primary)" stroke-width="1.5" marker-end="url(#eig-s)"/><text x="214" y="99" fill="var(--text-primary)" font-family="var(--font-mono)" font-size="11">x</text><line x1="110" y1="120" x2="155" y2="55" stroke="var(--status-warn)" stroke-width="1.5" stroke-dasharray="4 3" marker-end="url(#eig-s)"/><text x="163" y="59" fill="var(--status-warn)" font-family="var(--font-mono)" font-size="11">Ax (rotated)</text><rect x="380" y="20" width="340" height="125" rx="5" fill="var(--accent-tint)" stroke="var(--accent)" stroke-width="1.3"/><text x="550" y="42" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">Eigenvector v: Av = λv (same line)</text><line x1="430" y1="120" x2="660" y2="62" stroke="var(--border-strong)" stroke-width="1" stroke-dasharray="3 3"/><line x1="430" y1="120" x2="520" y2="97" stroke="var(--text-primary)" stroke-width="1.8" marker-end="url(#eig-s)"/><text x="515" y="114" fill="var(--text-primary)" font-family="var(--font-mono)" font-size="11">v</text><line x1="430" y1="120" x2="635" y2="68" stroke="var(--accent)" stroke-width="1.5" stroke-dasharray="4 3" marker-end="url(#eig-a)"/><text x="642" y="68" fill="var(--accent)" font-family="var(--font-mono)" font-size="11">Av = λv</text></svg>'
    ),
    "low-rank-singular-values-as-matrix-stretch-t-0hyqio8": (
        "SVD decomposes any linear map A = U Σ Vᵀ into orthogonal rotation Vᵀ, axis-aligned scaling Σ, and rotation U",
        '<svg class="diagram-svg" viewBox="0 0 740 155" role="img" aria-label="Singular Value Decomposition three-step geometric action"><defs><marker id="svd-s" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0.5L6.5 3.5L0 6.5Z" fill="var(--text-primary)"/></marker></defs><rect x="20" y="42" width="145" height="62" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/><text x="92" y="68" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">1. Rotate (Vᵀ)</text><text x="92" y="86" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10.5">align input basis</text><line x1="165" y1="73" x2="215" y2="73" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#svd-s)"/><rect x="217" y="42" width="165" height="62" rx="5" fill="var(--accent-tint)" stroke="var(--accent)" stroke-width="1.3"/><text x="299" y="68" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">2. Stretch (Σ)</text><text x="299" y="86" text-anchor="middle" fill="var(--accent)" font-family="var(--font-mono)" font-size="10.5">scale by σ₁ ≥ σ₂ ≥ …</text><line x1="382" y1="73" x2="432" y2="73" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#svd-s)"/><rect x="434" y="42" width="145" height="62" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/><text x="506" y="68" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">3. Rotate (U)</text><text x="506" y="86" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10.5">output principal axes</text><line x1="579" y1="73" x2="616" y2="73" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#svd-s)"/><rect x="618" y="42" width="102" height="62" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/><text x="669" y="68" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">Rank-r Fit</text><text x="669" y="86" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10.5">LoRA / PCA</text></svg>'
    ),
    "calculus-the-gradient-vector-t-1qglfs3": (
        "The gradient ∇f(x) points normal to level contours in the direction of steepest ascent; −∇f descends",
        '<svg class="diagram-svg" viewBox="0 0 740 165" role="img" aria-label="Gradient vector perpendicular to contour curve pointing toward steepest ascent"><defs><marker id="grd-s" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0.5L6.5 3.5L0 6.5Z" fill="var(--text-primary)"/></marker><marker id="grd-a" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0.5L6.5 3.5L0 6.5Z" fill="var(--accent)"/></marker></defs><ellipse cx="220" cy="84" rx="145" ry="58" fill="none" stroke="var(--border-strong)" stroke-width="1"/><ellipse cx="220" cy="84" rx="92" ry="37" fill="none" stroke="var(--border-strong)" stroke-width="1"/><ellipse cx="220" cy="84" rx="44" ry="18" fill="var(--accent-tint)" stroke="var(--accent)" stroke-width="1.2"/><circle cx="305" cy="60" r="4" fill="var(--text-primary)"/><line x1="305" y1="60" x2="255" y2="72" stroke="var(--accent)" stroke-width="1.5" marker-end="url(#grd-a)"/><line x1="305" y1="60" x2="352" y2="48" stroke="var(--text-primary)" stroke-width="1.3" stroke-dasharray="4 3" marker-end="url(#grd-s)"/><text x="220" y="88" text-anchor="middle" fill="var(--accent)" font-family="var(--font-mono)" font-size="10.5">min</text><text x="364" y="52" fill="var(--text-primary)" font-family="var(--font-mono)" font-size="11">+∇f (steepest ascent)</text><text x="395" y="92" fill="var(--accent)" font-family="var(--font-mono)" font-size="11">−∇f (descent step normal to contour)</text></svg>'
    ),
    "probability-bayes-theorem-t-0oro9z1": (
        "Bayesian updating multiplies prior belief P(H) by data likelihood P(E|H) and normalizes by evidence P(E)",
        '<svg class="diagram-svg" viewBox="0 0 740 155" role="img" aria-label="Bayesian update cycle from Prior and Likelihood to Posterior"><defs><marker id="bay-s" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0.5L6.5 3.5L0 6.5Z" fill="var(--text-primary)"/></marker></defs><rect x="20" y="42" width="150" height="62" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/><text x="95" y="68" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">Prior P(H)</text><text x="95" y="85" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10.5">pre-data belief</text><line x1="170" y1="73" x2="218" y2="73" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#bay-s)"/><rect x="220" y="42" width="180" height="62" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/><text x="310" y="68" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">× Likelihood P(E | H)</text><text x="310" y="85" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10.5">÷ evidence P(E)</text><line x1="400" y1="73" x2="458" y2="73" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#bay-s)"/><rect x="460" y="42" width="250" height="62" rx="5" fill="var(--accent-tint)" stroke="var(--accent)" stroke-width="1.3"/><text x="585" y="68" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">Posterior P(H | E)</text><text x="585" y="85" text-anchor="middle" fill="var(--accent)" font-family="var(--font-mono)" font-size="10.5">becomes next prior as new data arrives</text></svg>'
    ),
        "inference-fitting-parameters-by-maximum-likelihood-t-1pux3al": (
        "MLE maximizes log-likelihood over observed data—equivalent to minimizing cross-entropy / KL divergence from empirical distribution",
        '<svg class="diagram-svg" viewBox="0 0 740 155" role="img" aria-label="MLE equivalence to cross-entropy minimization"><defs><marker id="mle-s" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0.5L6.5 3.5L0 6.5Z" fill="var(--text-primary)"/></marker></defs><rect x="20" y="42" width="175" height="62" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/><text x="107" y="68" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">Data Samples x₁..xₙ</text><text x="107" y="85" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10.5">i.i.d. draws</text><line x1="195" y1="73" x2="245" y2="73" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#mle-s)"/><rect x="247" y="42" width="220" height="62" rx="5" fill="var(--accent-tint)" stroke="var(--accent)" stroke-width="1.3"/><text x="357" y="68" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">Maximize Σ log p_θ(xᵢ)</text><text x="357" y="85" text-anchor="middle" fill="var(--accent)" font-family="var(--font-mono)" font-size="10.5">log turns products into sums</text><line x1="467" y1="73" x2="517" y2="73" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#mle-s)"/><rect x="519" y="42" width="200" height="62" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/><text x="619" y="68" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">Min KL(p_data ‖ p_θ)</text><text x="619" y="85" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10.5">cross-entropy loss</text></svg>'
    ),
    **{f"decoder-{k}": v for k, v in ML_DECODER_SVG.items()},
}

ML_UPGRADES: dict[str, tuple[str, list[dict]]] = {
    "spectral-eigenvalues-and-eigenvectors-for-2x2-matrices-t-0qf4zop": (
        "Eigenvectors reveal the invariant axes of a linear operator—where matrix multiplication collapses to scalar scaling.",
        [
            {"heading": "Geometric meaning: invariant directions under transformation", "body": [
                "Most vectors rotate when multiplied by a square matrix \\(A\\). An **eigenvector** \\(v \\neq 0\\) is a special direction that stays on its exact line after transformation, changing only in length or sign: \\(Av = \\lambda v\\). The scalar \\(\\lambda\\) is its **eigenvalue**.",
                "For deep learning and dynamical systems, repeating \\(A^k v = \\lambda^k v\\) exposes why spectral radius governs training stability: eigenvalues with \\(|\\lambda| > 1\\) explode exponentially across layers or time steps, while \\(|\\lambda| < 1\\) vanish toward zero."
            ]},
            {"heading": "Characteristic polynomial and invariant trace/determinant checks", "body": [
                "Rearranging \\(Av = \\lambda v\\) yields \\((A - \\lambda I)v = 0\\). For a non-zero solution \\(v\\) to exist, \\(A - \\lambda I\\) must squash space onto a lower dimension, meaning \\(\\det(A - \\lambda I) = 0\\).",
                "For any \\(2 \\times 2\\) matrix, the characteristic quadratic simplifies directly using two invariants you can check mentally: \\(\\lambda^2 - \\operatorname{tr}(A)\\lambda + \\det(A) = 0\\). Thus the eigenvalues always sum to the trace (\\(\\lambda_1 + \\lambda_2 = a_{11} + a_{22}\\)) and multiply to the determinant (\\(\\lambda_1\\lambda_2 = \\det(A)\\))."
            ]}
        ]
    ),
    "low-rank-singular-values-as-matrix-stretch-t-0hyqio8": (
        "Singular Value Decomposition (SVD) generalizes eigendecomposition to every rectangular matrix—powering PCA, pseudoinverses, and LoRA compression.",
        [
            {"heading": "Why eigendecomposition is not enough", "body": [
                "Eigenvectors exist only for square matrices, and even square non-symmetric matrices may lack a full orthogonal eigenbasis. **Singular Value Decomposition** works on *every* real \\(m \\times n\\) matrix \\(A\\): \\[A = U \\Sigma V^\\top\\] where \\(V\\) (\\(n \\times n\\)) and \\(U\\) (\\(m \\times m\\)) are orthogonal rotation/reflection matrices and \\(\\Sigma\\) holds non-negative singular values \\(\\sigma_1 \\ge \\sigma_2 \\ge \\dots \\ge 0\\).",
                "Geometrically, SVD maps the unit sphere in \\(\\mathbb{R}^n\\) to an ellipsoid in \\(\\mathbb{R}^m\\) whose semi-axis lengths are precisely the singular values \\(\\sigma_i\\). The largest singular value \\(\\sigma_1 = \\|A\\|_2\\) measures the maximum amplification factor of \\(A\\)."
            ]},
            {"heading": "Connection to Gram matrices and Eckart–Young low-rank optimality", "body": [
                "Computing \\(A^\\top A = V (\\Sigma^\\top \\Sigma) V^\\top\\) reveals that the right singular vectors \\(V\\) are eigenvectors of the symmetric positive semi-definite matrix \\(A^\\top A\\), and \\(\\sigma_i = \\sqrt{\\lambda_i(A^\\top A)}\\).",
                "By the **Eckart–Young–Mirsky theorem**, keeping only the top \\(r\\) singular triples \\(\\sum_{i=1}^r \\sigma_i u_i v_i^\\top\\) produces the mathematically optimal rank-\\(r\\) approximation in both Frobenius and spectral norms—the foundational geometry behind PCA dimensionality reduction and low-rank weight adapters like LoRA."
            ]}
        ]
    ),
    "probability-bayes-theorem-t-0oro9z1": (
        "Bayes' theorem quantifies how new evidence shifts prior hypothesis odds—separating base rates from test sensitivity.",
        [
            {"heading": "Base-rate neglect and the likelihood ratio", "body": [
                "A classifier with 99% accuracy still produces mostly false positives when deployed on an event with a 0.1% base rate. **Bayes' theorem** updates a prior probability \\(P(H)\\) after observing evidence \\(E\\): \\[P(H \\mid E) = \\frac{P(E \\mid H)\\,P(H)}{P(E)}\\]",
                "The denominator \\(P(E) = P(E \\mid H)P(H) + P(E \\mid \\neg H)P(\\neg H)\\) ensures probabilities sum to 1 across all mutually exclusive hypotheses."
            ]},
            {"heading": "Odds form for rapid mental calibration", "body": [
                "Dividing posterior probabilities for \\(H\\) and \\(\\neg H\\) cancels \\(P(E)\\) cleanly: posterior odds equal **prior odds × likelihood ratio** (Bayes factor). If a rare anomaly has prior odds 1:999 and a detector fires 99× more often on anomalies than normal traffic, the posterior odds move to 99:999—still under 10% probability!"
            ]}
        ]
    ),
}


def render_blocks_html(blocks: list[dict], valid_slugs: set[str], page_titles: dict[str, str]) -> str:
    parts: list[str] = []
    for b in blocks:
        kind = b.get("kind")
        if kind == "text":
            parts.append(f"<p>{format_inline(b.get('text', ''), valid_slugs, page_titles)}</p>")
        elif kind == "formula":
            tex = b.get("tex", "")
            rd = b.get("reading", "")
            parts.append(f'<aside class="callout"><div class="callout-title">Formula</div><p>\\[{esc(tex)}\\]</p>{f"<p>{format_inline(rd, valid_slugs, page_titles)}</p>" if rd else ""}</aside>')
        elif kind == "note":
            parts.append(f'<aside class="callout"><div class="callout-title">{esc(b.get("title", "Note"))}</div><p>{format_inline(b.get("text", ""), valid_slugs, page_titles)}</p></aside>')
        elif kind == "table":
            ths = "".join(f"<th>{format_inline(str(h), valid_slugs, page_titles)}</th>" for h in b.get("headings", []))
            trs = "".join("<tr>" + "".join(f"<td>{format_inline(str(c), valid_slugs, page_titles)}</td>" for c in r) + "</tr>" for r in b.get("rows", []))
            parts.append(f'<div class="table-wrap"><table><thead><tr>{ths}</tr></thead><tbody>{trs}</tbody></table></div>')
        elif kind == "example":
            steps = b.get("steps", [])
            lis = "".join(f"<li>{format_inline(str(st), valid_slugs, page_titles)}</li>" for st in steps)
            parts.append(f'<aside class="callout"><div class="callout-title">{esc(b.get("title", "Worked example"))}</div><ul>{lis}</ul></aside>')
        elif kind == "code":
            parts.append(f'<figure class="code-figure"><figcaption class="code-head"><span>{esc(b.get("language", "python"))}</span><button type="button" class="copy-btn">Copy</button></figcaption><pre tabindex="0"><code>{esc(b.get("code", ""))}</code></pre></figure>')
        elif kind in ("figure", "visual"):
            cap = b.get("caption", "") or b.get("title", "")
            if cap:
                parts.append(f'<aside class="callout"><div class="callout-title">Visual concept</div><p>{format_inline(cap, valid_slugs, page_titles)}</p></aside>')
    return "\n".join(parts)


def render_pro_topic_html(lesson: dict, slug: str, valid_slugs: set[str], page_titles: dict[str, str]) -> tuple[str, int]:
    parts: list[str] = []
    d_cnt = 0

    if lesson.get("outcome"):
        parts.append(f'<p class="ie-chapter-lede">{format_inline(lesson["outcome"], valid_slugs, page_titles)}</p>')

    if slug in ML_SVG_DIAGRAMS:
        cap, svg = ML_SVG_DIAGRAMS[slug]
        parts.append(render_diagram_figure(svg, cap, True, True))
        d_cnt += 1

    for sec in lesson.get("sections", []):
        if sec.get("heading"):
            parts.append(f"<h2>{format_inline(sec['heading'], valid_slugs, page_titles)}</h2>")
        for p in sec.get("body", []):
            parts.append(f"<p>{format_inline(p, valid_slugs, page_titles)}</p>")

    if lesson.get("studyNotes"):
        parts.append("<h2>Study notes</h2>")
        for n in lesson["studyNotes"]:
            is_warn = n.get("tone") == "warning"
            formula = f"<p>{esc(n['formula'])}</p>" if n.get("formula") else ""
            body = f"<p>{format_inline(n.get('body', ''), valid_slugs, page_titles)}</p>" if n.get("body") else ""
            parts.append(f'<aside class="callout{" callout-warn" if is_warn else ""}"><div class="callout-title">{esc(n.get("label", "Note"))}</div>{formula}{body}</aside>')

    if lesson.get("quiz"):
        parts.append("<h2>Concept checks</h2>")
        for qi, q in enumerate(lesson["quiz"], start=1):
            opts = "".join(f"<li>{format_inline(o.get('label', ''), valid_slugs, page_titles)}</li>" for o in q.get("options", []))
            correct_id = q.get("correctOptionId")
            correct_lbl = next((o.get("label", "") for o in q.get("options", []) if o.get("id") == correct_id), "")
            expl = q.get("explanation", "")
            parts.append(
                f'<div class="callout"><div class="callout-title">Check {qi}</div>'
                f'<p>{format_inline(q.get("prompt", ""), valid_slugs, page_titles)}</p>'
                f'<ul>{opts}</ul>'
                f'<details style="margin-top:8px"><summary style="cursor:pointer;font:600 12px var(--font-mono);color:var(--accent)">Reveal answer</summary>'
                f'<p style="margin-top:6px"><strong>Answer:</strong> {format_inline(correct_lbl, valid_slugs, page_titles)}</p>'
                f'{f"<p>{format_inline(expl, valid_slugs, page_titles)}</p>" if expl else ""}</details></div>'
            )

    if lesson.get("resources"):
        parts.append("<h2>References</h2><ul>")
        for r in lesson["resources"]:
            parts.append(f'<li><a href="{esc(r.get("url", "#"))}" target="_blank" rel="noopener noreferrer">{esc(r.get("title", r.get("url", "")))}</a></li>')
        parts.append("</ul>")

    return "\n".join(parts), d_cnt


def render_ml_page(
    slug: str,
    title: str,
    page_type: str,
    group_label: str,
    mod_label: str,
    wc: int,
    body_html: str,
    d_cnt: int,
    prev_u: tuple[str, str] | None,
    next_u: tuple[str, str] | None,
    is_upgraded: bool = False,
) -> str:
    read_mins = max(1, round(wc / 200)) if wc else 2
    prev_html = f'<a class="nav-card" href="{esc(prev_u[0])}.html"><div class="nav-card-dir">← Previous</div><div class="nav-card-title">{esc(prev_u[1])}</div></a>' if prev_u else ""
    next_html = f'<a class="nav-card" href="{esc(next_u[0])}.html" style="text-align:right"><div class="nav-card-dir">Next →</div><div class="nav-card-title">{esc(next_u[1])}</div></a>' if next_u else ""
    up_pill = '<span class="meta-pill" style="border-color:var(--status-ok);color:var(--status-ok)">editorial synthesis</span>' if is_upgraded else ""

    return f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{esc(title)} — ML Mathematics</title>
  {GOOGLE_FONTS}
  {KATEX_HEAD}
  <link rel="stylesheet" href="../../assets/brand.css">
  <link rel="stylesheet" href="../../assets/reader.css">
</head>
<body data-course-id="ml-math" data-slug="{esc(slug)}" data-base-prefix="../">
  <div class="reader-layout">
    <aside class="reader-sidebar" id="sidebar-nav" aria-label="ML Math modules"></aside>
    <main class="reader-main">
      <header class="reader-topbar">
        <div class="breadcrumbs">
          <button type="button" class="sidebar-toggle" id="sidebar-toggle" aria-expanded="false" aria-controls="sidebar-nav">Menu</button>
          <a href="../../index.html">Index Map</a>
          <span>/</span>
          <a href="../index.html">ML Mathematics</a>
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
            <span class="meta-pill">~{read_mins} min read · {wc} words</span>
            <span class="meta-pill">{d_cnt} diagrams</span>
            {up_pill}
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
</body>
</html>
"""


def main():
    PAGES_DIR.mkdir(parents=True, exist_ok=True)
    DATA_OUT_DIR.mkdir(parents=True, exist_ok=True)

    with open(ROOT / "data/content-index.json", encoding="utf-8") as f:
        idx = json.load(f)
    ml = next(c for c in idx["courses"] if c["id"] == "ml-math")

    with open(ROOT / "data/raw/fanout_ml_math_pages.json", encoding="utf-8") as f:
        pro = json.load(f)["proLessons"]
    with open(ROOT / "data/raw/fanout_ml_math_free.json", encoding="utf-8") as f:
        subs = json.load(f)["submodules"]
    with open(ROOT / "data/raw/fanout_ml_math_first_sub_parsed.json", encoding="utf-8") as f:
        fs = json.load(f)

    free_by_tid: dict[str, list[dict]] = {}
    for sec in fs["sections"]:
        if sec.get("topicId"):
            free_by_tid.setdefault(sec["topicId"], []).append(sec)
    for sub in subs.values():
        for sec in sub.get("sections", []):
            if sec.get("topicId"):
                free_by_tid.setdefault(sec["topicId"], []).append(sec)

    decoder_mod = {
        "number": "00",
        "shortTitle": "00 · Math Decoder",
        "title": "Math Decoder Foundations (Video Syntheses)",
        "thesis": "Nine notation-literacy chapters synthesized from the Math Decoder curriculum: how to type-check, speak, scope, and disambiguate ML paper equations.",
        "groups": [{
            "order": 1,
            "title": "Reading Mathematical Notation",
            "topics": [
                {
                    "id": f"decoder:{k}",
                    "slug": f"decoder-{k}",
                    "title": ML_DECODER_CHAPTERS[k]["title"],
                    "access": ML_DECODER_CHAPTERS[k]["access"],
                    "order": idx_i + 1,
                    "outcome": ML_DECODER_CHAPTERS[k]["outcome"],
                    "decoderKey": k,
                }
                for idx_i, k in enumerate(ML_DECODER_ORDER)
            ],
        }],
    }
    all_modules = [decoder_mod, *ml["modules"]]

    ordered = []
    for m in all_modules:
        for g in m["groups"]:
            for t in g["topics"]:
                ordered.append((m, g, t))

    valid_slugs = {t["slug"] for _, _, t in ordered}
    page_titles = {t["slug"]: t["title"] for _, _, t in ordered}

    nav_groups = [
        {
            "title": "Math Decoder",
            "modules": [
                {
                    "number": decoder_mod["number"],
                    "title": decoder_mod["shortTitle"],
                    "units": [{"slug": t["slug"], "title": t["title"]} for g in decoder_mod["groups"] for t in g["topics"]],
                }
            ],
        },
        {
            "title": "Modules (1–12)",
            "modules": [
                {
                    "number": m["number"],
                    "title": m["shortTitle"],
                    "units": [{"slug": t["slug"], "title": t["title"]} for g in m["groups"] for t in g["topics"]],
                }
                for m in ml["modules"]
            ],
        },
    ]
    with open(DATA_OUT_DIR / "nav.js", "w", encoding="utf-8") as f:
        f.write("window.COURSE_NAV = ")
        json.dump({"title": "ML Mathematics", "groups": nav_groups}, f, separators=(",", ":"), ensure_ascii=False)
        f.write(";\n")

    hub_modules = []
    total_diagrams = 0
    upgraded_count = 0
    topic_count = sum(len(g["topics"]) for m in ml["modules"] for g in m["groups"])

    for m in all_modules:
        m_units = []
        for g in m["groups"]:
            for t in g["topics"]:
                slug = t["slug"]
                tid = t["id"]
                pos = next(i for i, it in enumerate(ordered) if it[2]["slug"] == slug)
                prev_u = (ordered[pos - 1][2]["slug"], ordered[pos - 1][2]["title"]) if pos > 0 else None
                next_u = (ordered[pos + 1][2]["slug"], ordered[pos + 1][2]["title"]) if pos + 1 < len(ordered) else None

                is_dec = "decoderKey" in t
                is_up = is_dec or (slug in ML_UPGRADES)
                if is_dec:
                    upgraded_count += 1
                    dc = ML_DECODER_CHAPTERS[t["decoderKey"]]
                    body_html, d_cnt = render_pro_topic_html(dc, slug, valid_slugs, page_titles)
                elif slug in ML_UPGRADES:
                    upgraded_count += 1
                    outcome, secs = ML_UPGRADES[slug]
                    synth_lesson = {
                        "outcome": outcome,
                        "sections": secs,
                        "studyNotes": pro.get(slug, {}).get("studyNotes", []),
                        "quiz": pro.get(slug, {}).get("quiz", []),
                        "resources": pro.get(slug, {}).get("resources", []),
                    }
                    body_html, d_cnt = render_pro_topic_html(synth_lesson, slug, valid_slugs, page_titles)
                elif slug in pro:
                    body_html, d_cnt = render_pro_topic_html(pro[slug], slug, valid_slugs, page_titles)
                else:
                    # Free topic built from submodule sections
                    secs = free_by_tid.get(tid, [])
                    parts = []
                    d_cnt = 0
                    if t.get("outcome"):
                        parts.append(f'<p class="ie-chapter-lede">{format_inline(t["outcome"], valid_slugs, page_titles)}</p>')
                    if slug in ML_SVG_DIAGRAMS:
                        cap, svg = ML_SVG_DIAGRAMS[slug]
                        parts.append(render_diagram_figure(svg, cap, True, True))
                        d_cnt += 1
                    for sec in secs:
                        if sec.get("title"):
                            parts.append(f"<h2>{format_inline(sec['title'], valid_slugs, page_titles)}</h2>")
                        parts.append(render_blocks_html(sec.get("blocks", []), valid_slugs, page_titles))
                    body_html = "\n".join(parts)

                total_diagrams += d_cnt
                wc = len(re.sub(r"<[^>]+>", " ", body_html).split())
                p_html = render_ml_page(
                    slug=slug,
                    title=t["title"],
                    page_type="decoder synthesis" if is_dec else ("synthesis" if is_up else ("free" if t["access"] == "free" else "topic")),
                    group_label=f"Module {m['number']} · {g['title']}",
                    mod_label=m["shortTitle"],
                    wc=wc,
                    body_html=body_html,
                    d_cnt=d_cnt,
                    prev_u=prev_u,
                    next_u=next_u,
                    is_upgraded=is_up,
                )
                with open(PAGES_DIR / f"{slug}.html", "w", encoding="utf-8") as f:
                    f.write(p_html)

                m_units.append({
                    "code": f"{m['number']}.{g['order']}.{t['order']}",
                    "slug": slug,
                    "title": t["title"],
                    "badge": t["access"],
                    "upgraded": is_up,
                })

        hub_modules.append({
            "number": m["number"],
            "title": m["title"],
            "description": m.get("thesis", ""),
            "units": m_units,
        })

    hub_svg = (
        '<svg viewBox="0 0 920 140" style="width:100%;height:auto;display:block" role="img" aria-label="ML Math progression from sets and linear systems to spectra, calculus, and statistical inference">'
        '<defs><marker id="mlh-s" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0.5L6.5 3.5L0 6.5Z" fill="var(--text-primary)"/></marker></defs>'
        '<line x1="190" y1="68" x2="228" y2="68" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#mlh-s)"/>'
        '<line x1="418" y1="68" x2="456" y2="68" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#mlh-s)"/>'
        '<line x1="646" y1="68" x2="684" y2="68" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#mlh-s)"/>'
        '<rect x="20" y="36" width="170" height="64" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/>'
        '<text x="105" y="62" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">01–02 · Sets &amp; Logic</text>'
        '<text x="105" y="80" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10.5">Domains · Proof Rules</text>'
        '<rect x="230" y="36" width="188" height="64" rx="5" fill="var(--accent-tint)" stroke="var(--accent)" stroke-width="1.3"/>'
        '<text x="324" y="62" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">03–08 · Linear &amp; SVD</text>'
        '<text x="324" y="80" text-anchor="middle" fill="var(--accent)" font-family="var(--font-mono)" font-size="10.5">Spectra · Projections · LS</text>'
        '<rect x="458" y="36" width="188" height="64" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/>'
        '<text x="552" y="62" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">09 · Vector Calculus</text>'
        '<text x="552" y="80" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10.5">Gradients · Jacobians</text>'
        '<rect x="686" y="36" width="214" height="64" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/>'
        '<text x="793" y="62" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">10–12 · Prob &amp; Inference</text>'
        '<text x="793" y="80" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10.5">Bayes · MLE · Estimators</text>'
        '</svg>'
    )

    hub_html = render_hub_html(
        course_id="ml-math",
        course_title="Advanced ML Mathematics",
        subtitle=f"{topic_count} parsed topics across 12 modules and {len(ML_DECODER_ORDER)} synthesized Math Decoder reading guides with KaTeX typeset equations, study notes, self-check quizzes, and geometric SVG diagrams.",
        metrics=[
            ("12 + 1", "Modules"),
            (str(topic_count), "Topics"),
            (str(len(ML_DECODER_ORDER)), "Decoder Guides"),
            (str(upgraded_count), "Editorial Syntheses"),
            (str(total_diagrams), "SVG Diagrams"),
        ],
        diagram_svg=hub_svg,
        groups=[{"title": "", "modules": hub_modules}],
        total_units=len(ordered),
    )
    with open(OUT_DIR / "index.html", "w", encoding="utf-8") as f:
        f.write(hub_html)

    print(f"ML Math: {len(ordered)} pages ({upgraded_count} upgrades), {total_diagrams} SVG diagrams.")


if __name__ == "__main__":
    main()
