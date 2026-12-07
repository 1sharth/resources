#!/usr/bin/env python3
"""Rich synthesized reading chapters for the 9 ML Math Decoder video guides."""

from __future__ import annotations

ML_DECODER_ORDER: list[str] = [
    "equations-are-typed-sentences",
    "read-mathematical-notation-aloud",
    "subscripts-superscripts-and-decorations",
    "brackets-scope-and-operator-precedence",
    "definitions-objectives-and-updates",
    "ambiguous-glyphs-and-the-notation-ledger",
    "scalars-vectors-matrices-and-tensors",
    "sets-membership-and-logic",
    "functions-mappings-and-bound-variables",
]

ML_DECODER_SVG: dict[str, tuple[str, str]] = {
    "equations-are-typed-sentences": (
        "Grammatical and tensor-type parse of Scaled Dot-Product Attention",
        '<svg class="diagram-svg" viewBox="0 0 760 175" role="img" aria-label="Attention equation parsed into typed inputs, main verb, and normalized output">'
        '<defs><marker id="md1-s" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0.5L6.5 3.5L0 6.5Z" fill="var(--text-primary)"/></marker></defs>'
        '<rect x="16" y="34" width="152" height="92" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/>'
        '<text x="92" y="58" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10">NOUN (OUTPUT)</text>'
        '<text x="92" y="82" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="13" font-weight="600">Attention(Q,K,V)</text>'
        '<text x="92" y="104" text-anchor="middle" fill="var(--accent)" font-family="var(--font-mono)" font-size="10.5">shape: [N, d_v]</text>'
        '<rect x="192" y="52" width="76" height="56" rx="5" fill="var(--accent-tint)" stroke="var(--accent)" stroke-width="1.3"/>'
        '<text x="230" y="76" text-anchor="middle" fill="var(--accent)" font-family="var(--font-mono)" font-size="10">VERB</text>'
        '<text x="230" y="96" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-mono)" font-size="15" font-weight="600">=</text>'
        '<line x1="168" y1="80" x2="190" y2="80" stroke="var(--text-primary)" stroke-width="1.2"/>'
        '<line x1="268" y1="80" x2="292" y2="80" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#md1-s)"/>'
        '<rect x="294" y="24" width="248" height="112" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/>'
        '<text x="418" y="48" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10">OPERATOR PHRASE (WEIGHTS)</text>'
        '<text x="418" y="74" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-mono)" font-size="12.5" font-weight="600">softmax( Q Kᵀ / √d_k )</text>'
        '<text x="418" y="96" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10.5">[N, d_k] × [d_k, N] → [N, N]</text>'
        '<text x="418" y="116" text-anchor="middle" fill="var(--accent)" font-family="var(--font-mono)" font-size="10">rows normalized to sum = 1</text>'
        '<line x1="542" y1="80" x2="572" y2="80" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#md1-s)"/>'
        '<rect x="574" y="34" width="168" height="92" rx="5" fill="var(--accent-tint)" stroke="var(--accent)" stroke-width="1.3"/>'
        '<text x="658" y="58" text-anchor="middle" fill="var(--accent)" font-family="var(--font-mono)" font-size="10">PAYLOAD COMBINATION</text>'
        '<text x="658" y="82" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-mono)" font-size="13" font-weight="600">× V</text>'
        '<text x="658" y="104" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10.5">[N, N] × [N, d_v] → [N, d_v]</text>'
        '</svg>'
    ),
    "read-mathematical-notation-aloud": (
        "Reading visual math left-to-right versus spoken dependency order preserves structure and scope",
        '<svg class="diagram-svg" viewBox="0 0 760 165" role="img" aria-label="Mapping autoregressive log-likelihood symbols to spoken English clauses">'
        '<defs><marker id="md2-s" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0.5L6.5 3.5L0 6.5Z" fill="var(--accent)"/></marker></defs>'
        '<rect x="20" y="24" width="165" height="108" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/>'
        '<text x="102" y="54" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-mono)" font-size="14" font-weight="600">Σ_{t=1}^T</text>'
        '<text x="102" y="82" text-anchor="middle" fill="var(--accent)" font-family="var(--font-ui)" font-size="11.5">1. Loop header</text>'
        '<text x="102" y="102" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10">"Sum over t = 1..T of..."</text>'
        '<line x1="185" y1="78" x2="215" y2="78" stroke="var(--accent)" stroke-width="1.2" marker-end="url(#md2-s)"/>'
        '<rect x="217" y="24" width="175" height="108" rx="5" fill="var(--accent-tint)" stroke="var(--accent)" stroke-width="1.3"/>'
        '<text x="304" y="54" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-mono)" font-size="14" font-weight="600">log p_θ( x_t</text>'
        '<text x="304" y="82" text-anchor="middle" fill="var(--accent)" font-family="var(--font-ui)" font-size="11.5">2. Scalar score</text>'
        '<text x="304" y="102" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10">"log prob under θ of x_t"</text>'
        '<line x1="392" y1="78" x2="422" y2="78" stroke="var(--accent)" stroke-width="1.2" marker-end="url(#md2-s)"/>'
        '<rect x="424" y="24" width="316" height="108" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/>'
        '<text x="582" y="54" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-mono)" font-size="14" font-weight="600">| x_{&lt;t} )</text>'
        '<text x="582" y="82" text-anchor="middle" fill="var(--accent)" font-family="var(--font-ui)" font-size="11.5">3. Conditioning guard</text>'
        '<text x="582" y="102" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10">"given all prior tokens x_1 through x_{t-1}"</text>'
        '</svg>'
    ),
    "subscripts-superscripts-and-decorations": (
        "Visual positions around a base glyph encode indices, iterations, algebraic powers, estimates, and optima",
        '<svg class="diagram-svg" viewBox="0 0 760 175" role="img" aria-label="Anatomy of superscripts, subscripts, and accents on ML variables">'
        '<rect x="20" y="24" width="165" height="124" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/>'
        '<text x="102" y="58" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-mono)" font-size="18" font-weight="600">x_i</text>'
        '<text x="102" y="86" text-anchor="middle" fill="var(--accent)" font-family="var(--font-ui)" font-size="12" font-weight="600">Subscript index</text>'
        '<text x="102" y="108" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10">element i of vector x</text>'
        '<text x="102" y="126" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10">or step t in θ_t</text>'
        '<rect x="205" y="24" width="165" height="124" rx="5" fill="var(--accent-tint)" stroke="var(--accent)" stroke-width="1.3"/>'
        '<text x="287" y="58" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-mono)" font-size="18" font-weight="600">β₁ᵗ vs x⁽ˡ⁾</text>'
        '<text x="287" y="86" text-anchor="middle" fill="var(--accent)" font-family="var(--font-ui)" font-size="12" font-weight="600">Power vs layer</text>'
        '<text x="287" y="108" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10">β₁ᵗ = t-th power</text>'
        '<text x="287" y="126" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10">x⁽ˡ⁾ = layer l state</text>'
        '<rect x="390" y="24" width="165" height="124" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/>'
        '<text x="472" y="58" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-mono)" font-size="18" font-weight="600">ŷ , m̂_t</text>'
        '<text x="472" y="86" text-anchor="middle" fill="var(--accent)" font-family="var(--font-ui)" font-size="12" font-weight="600">Hat decoration</text>'
        '<text x="472" y="108" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10">predicted value /</text>'
        '<text x="472" y="126" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10">debiased estimator</text>'
        '<rect x="575" y="24" width="165" height="124" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/>'
        '<text x="657" y="58" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-mono)" font-size="18" font-weight="600">Aᵀ , θ*</text>'
        '<text x="657" y="86" text-anchor="middle" fill="var(--accent)" font-family="var(--font-ui)" font-size="12" font-weight="600">Operator / star</text>'
        '<text x="657" y="108" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10">T = transpose op</text>'
        '<text x="657" y="126" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10">* = optimal solution</text>'
        '</svg>'
    ),
    "brackets-scope-and-operator-precedence": (
        "Boxing operator scope clarifies what sits inside a summation, norm, or logarithm before evaluating",
        '<svg class="diagram-svg" viewBox="0 0 760 175" role="img" aria-label="Nested operator scope boxes for softmax cross-entropy loss">'
        '<rect x="20" y="20" width="720" height="135" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/>'
        '<text x="38" y="42" fill="var(--text-primary)" font-family="var(--font-mono)" font-size="11.5" font-weight="600">Outer negation &amp; mean:  − (1 / N) Σ_{i=1}^N [  ...  ]</text>'
        '<rect x="44" y="54" width="672" height="86" rx="5" fill="var(--accent-tint)" stroke="var(--accent)" stroke-width="1.2"/>'
        '<text x="62" y="74" fill="var(--accent)" font-family="var(--font-mono)" font-size="11.5" font-weight="600">Log scope:  log (  exp(z_{i, y_i})  /  denominator(i)  )</text>'
        '<rect x="330" y="86" width="366" height="42" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/>'
        '<text x="513" y="112" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-mono)" font-size="11.5">Inner sum scope (index j bound here): Σ_{j=1}^C exp(z_{i,j})</text>'
        '</svg>'
    ),
    "definitions-objectives-and-updates": (
        "Separating static definitions, optimization targets (argmin), and iterative state transitions",
        '<svg class="diagram-svg" viewBox="0 0 760 165" role="img" aria-label="Three distinct equation roles: Definition, Objective, and State Update">'
        '<defs><marker id="md5-s" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0.5L6.5 3.5L0 6.5Z" fill="var(--text-primary)"/></marker></defs>'
        '<rect x="20" y="28" width="218" height="108" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/>'
        '<text x="129" y="54" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10">1. DEFINITION (:=, ≜)</text>'
        '<text x="129" y="80" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-mono)" font-size="13" font-weight="600">r_t(θ) := π_θ / π_old</text>'
        '<text x="129" y="106" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-ui)" font-size="11">Names a quantity once;</text>'
        '<text x="129" y="122" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-ui)" font-size="11">nothing is solved yet</text>'
        '<line x1="238" y1="82" x2="266" y2="82" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#md5-s)"/>'
        '<rect x="268" y="28" width="224" height="108" rx="5" fill="var(--accent-tint)" stroke="var(--accent)" stroke-width="1.3"/>'
        '<text x="380" y="54" text-anchor="middle" fill="var(--accent)" font-family="var(--font-mono)" font-size="10">2. OBJECTIVE (max / argmin)</text>'
        '<text x="380" y="80" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-mono)" font-size="12.5" font-weight="600">max_θ E[ min(r_t A, clip·A) ]</text>'
        '<text x="380" y="106" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-ui)" font-size="11">Declares the desired optimum</text>'
        '<text x="380" y="122" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-ui)" font-size="11">across allowed parameters</text>'
        '<line x1="492" y1="82" x2="520" y2="82" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#md5-s)"/>'
        '<rect x="522" y="28" width="218" height="108" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/>'
        '<text x="631" y="54" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10">3. UPDATE (← , t → t+1)</text>'
        '<text x="631" y="80" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-mono)" font-size="12.5" font-weight="600">θ_{t+1} ← θ_t + η ∇J(θ_t)</text>'
        '<text x="631" y="106" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-ui)" font-size="11">Mutates state step by step</text>'
        '<text x="631" y="122" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-ui)" font-size="11">during optimization</text>'
        '</svg>'
    ),
    "ambiguous-glyphs-and-the-notation-ledger": (
        "Disambiguating an overloaded glyph such as '|' using surrounding type and delimiter patterns",
        '<svg class="diagram-svg" viewBox="0 0 760 175" role="img" aria-label="One glyph vertical bar resolved into four distinct meanings by context">'
        '<defs><marker id="md6-s" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0.5L6.5 3.5L0 6.5Z" fill="var(--text-primary)"/></marker></defs>'
        '<rect x="20" y="52" width="142" height="72" rx="5" fill="var(--accent-tint)" stroke="var(--accent)" stroke-width="1.3"/>'
        '<text x="91" y="84" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-mono)" font-size="22" font-weight="600">|</text>'
        '<text x="91" y="108" text-anchor="middle" fill="var(--accent)" font-family="var(--font-mono)" font-size="10">Overloaded glyph</text>'
        '<line x1="162" y1="68" x2="232" y2="38" stroke="var(--text-primary)" stroke-width="1.1" marker-end="url(#md6-s)"/>'
        '<line x1="162" y1="80" x2="232" y2="70" stroke="var(--text-primary)" stroke-width="1.1" marker-end="url(#md6-s)"/>'
        '<line x1="162" y1="95" x2="232" y2="104" stroke="var(--text-primary)" stroke-width="1.1" marker-end="url(#md6-s)"/>'
        '<line x1="162" y1="108" x2="232" y2="138" stroke="var(--text-primary)" stroke-width="1.1" marker-end="url(#md6-s)"/>'
        '<rect x="234" y="20" width="506" height="30" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/>'
        '<text x="250" y="39" fill="var(--text-primary)" font-family="var(--font-mono)" font-size="11.5">P(x_t | x_{&lt;t})   →   Conditioning separator ("given prior context")</text>'
        '<rect x="234" y="55" width="506" height="30" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/>'
        '<text x="250" y="74" fill="var(--text-primary)" font-family="var(--font-mono)" font-size="11.5">{x ∈ ℝ | x &gt; 0}   →   Set-builder filter ("such that x &gt; 0")</text>'
        '<rect x="234" y="90" width="506" height="30" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/>'
        '<text x="250" y="109" fill="var(--text-primary)" font-family="var(--font-mono)" font-size="11.5">|V| or |θ_i|      →   Cardinality of finite set V or magnitude of scalar</text>'
        '<rect x="234" y="125" width="506" height="30" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/>'
        '<text x="250" y="144" fill="var(--text-primary)" font-family="var(--font-mono)" font-size="11.5">D_KL( p ‖ q )     →   Double bar: asymmetric divergence between distributions</text>'
        '</svg>'
    ),
    "scalars-vectors-matrices-and-tensors": (
        "Tracking tensor rank, axis labels, and contracted dimensions through Multi-Head Attention",
        '<svg class="diagram-svg" viewBox="0 0 760 168" role="img" aria-label="Multi-head attention tensor contraction from 4D Q and K^T to score matrix">'
        '<defs><marker id="md7-s" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0.5L6.5 3.5L0 6.5Z" fill="var(--accent)"/></marker></defs>'
        '<rect x="20" y="32" width="195" height="96" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/>'
        '<text x="117" y="56" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">Query Tensor Q</text>'
        '<text x="117" y="80" text-anchor="middle" fill="var(--accent)" font-family="var(--font-mono)" font-size="12">[ B, H, T_q, d_h ]</text>'
        '<text x="117" y="104" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10">rank-4 tensor (4 axes)</text>'
        '<rect x="238" y="32" width="215" height="96" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/>'
        '<text x="345" y="56" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">Transposed Key Kᵀ</text>'
        '<text x="345" y="80" text-anchor="middle" fill="var(--accent)" font-family="var(--font-mono)" font-size="12">[ B, H, d_h, T_k ]</text>'
        '<text x="345" y="104" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10">contracts d_h across last 2 axes</text>'
        '<line x1="453" y1="80" x2="495" y2="80" stroke="var(--accent)" stroke-width="1.3" marker-end="url(#md7-s)"/>'
        '<rect x="498" y="32" width="242" height="96" rx="5" fill="var(--accent-tint)" stroke="var(--accent)" stroke-width="1.3"/>'
        '<text x="619" y="56" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">Score Matrix S = QKᵀ/√d_h</text>'
        '<text x="619" y="80" text-anchor="middle" fill="var(--accent)" font-family="var(--font-mono)" font-size="12">[ B, H, T_q, T_k ]</text>'
        '<text x="619" y="104" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10">batch B, head H stay aligned</text>'
        '</svg>'
    ),
    "sets-membership-and-logic": (
        "Reading set-builder notation as a typed filter pipeline over an ambient candidate domain",
        '<svg class="diagram-svg" viewBox="0 0 760 165" role="img" aria-label="Probability simplex as a typed domain filter on R^V">'
        '<defs><marker id="md8-s" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0.5L6.5 3.5L0 6.5Z" fill="var(--text-primary)"/></marker></defs>'
        '<rect x="20" y="36" width="186" height="90" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/>'
        '<text x="113" y="62" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10">AMBIENT DOMAIN</text>'
        '<text x="113" y="86" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-mono)" font-size="14" font-weight="600">p ∈ ℝ^V</text>'
        '<text x="113" y="108" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10">all V-dim vectors</text>'
        '<line x1="206" y1="81" x2="246" y2="81" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#md8-s)"/>'
        '<rect x="248" y="36" width="248" height="90" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/>'
        '<text x="372" y="60" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10">PREDICATE GUARD (|)</text>'
        '<text x="372" y="84" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-mono)" font-size="12.5" font-weight="600">∀i: p_i ≥ 0  ∧  Σ_i p_i = 1</text>'
        '<text x="372" y="108" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10">must satisfy both conditions</text>'
        '<line x1="496" y1="81" x2="536" y2="81" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#md8-s)"/>'
        '<rect x="538" y="36" width="202" height="90" rx="5" fill="var(--accent-tint)" stroke="var(--accent)" stroke-width="1.3"/>'
        '<text x="639" y="62" text-anchor="middle" fill="var(--accent)" font-family="var(--font-mono)" font-size="10">FILTERED SET</text>'
        '<text x="639" y="86" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-mono)" font-size="13.5" font-weight="600">Δ^(V−1) Simplex</text>'
        '<text x="639" y="108" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10">valid token probabilities</text>'
        '</svg>'
    ),
    "functions-mappings-and-bound-variables": (
        "Separating free contract parameters from local variables bound inside expectations and sums",
        '<svg class="diagram-svg" viewBox="0 0 760 175" role="img" aria-label="Free parameters vs bound variables in variational ELBO">'
        '<rect x="20" y="24" width="330" height="122" rx="5" fill="var(--accent-tint)" stroke="var(--accent)" stroke-width="1.3"/>'
        '<text x="185" y="48" text-anchor="middle" fill="var(--accent)" font-family="var(--font-mono)" font-size="10.5" font-weight="600">FREE VARIABLES (FUNCTION CONTRACT)</text>'
        '<text x="185" y="76" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-mono)" font-size="13" font-weight="600">L(θ, φ; x)</text>'
        '<text x="185" y="102" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-ui)" font-size="11.5">Caller supplies weights θ, φ and data x.</text>'
        '<text x="185" y="122" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-ui)" font-size="11.5">Gradients ∇_θ, ∇_φ differentiate w.r.t. these.</text>'
        '<rect x="380" y="24" width="360" height="122" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/>'
        '<text x="560" y="48" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10.5" font-weight="600">BOUND VARIABLES (LOCAL SCOPE)</text>'
        '<text x="560" y="76" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-mono)" font-size="13" font-weight="600">E_{z ~ q_φ(·|x)} [ log p_θ(x | z) ]</text>'
        '<text x="560" y="102" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-ui)" font-size="11.5">z is sampled &amp; integrated out inside E[...];</text>'
        '<text x="560" y="122" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-ui)" font-size="11.5">renaming z → u leaves L(θ, φ; x) unchanged.</text>'
        '</svg>'
    ),
}

ML_DECODER_CHAPTERS: dict[str, dict] = {
    "equations-are-typed-sentences": {
        "title": "Equations are typed sentences",
        "access": "free",
        "outcome": (
            "Before trying to manipulate or differentiate an equation in an ML paper, parse it like a typed program statement: "
            "identify its mathematical nouns, their tensor shapes or domains, and the single main verb connecting them."
        ),
        "sections": [
            {
                "heading": "Why notation feels dense before type checking",
                "body": [
                    "Most confusion when reading a deep learning paper comes from scanning symbols left-to-right as raw algebra rather than parsing their grammatical roles. Just like a well-typed Python function signature, every well-formed equation pairs **nouns** (scalars, vectors, matrices, probability distributions, sets) with a **main verb** (`=`, `\\approx`, `\\leftarrow`, `\\le`, `\\in`) and **modifiers** (`\\sum`, `\\max`, `\\nabla`, `\\mid`).",
                    "Take Scaled Dot-Product Attention from Vaswani et al.: \\[\\mathrm{Attention}(Q, K, V) = \\operatorname{softmax}\\!\\left(\\frac{Q K^\\top}{\\sqrt{d_k}}\\right) V\\] Reading this structurally first tells you the *shape invariant* before any arithmetic: if \\(Q \\in \\mathbb{R}^{N \\times d_k}\\), \\(K \\in \\mathbb{R}^{N \\times d_k}\\), and \\(V \\in \\mathbb{R}^{N \\times d_v}\\), then \\(QK^\\top\\) must be an \\(N \\times N\\) affinity table, dividing by the scalar \\(\\sqrt{d_k}\\) preserves shape, row-wise \\(\\operatorname{softmax}\\) outputs convex combination weights, and multiplying by \\(V\\) returns an \\(N \\times d_v\\) matrix."
                ],
            },
            {
                "heading": "A four-step parsing routine for any paper equation",
                "body": [
                    "First, locate the **main verb**: does the line claim equality (`=`), state an asymptotic or empirical approximation (`\\approx`, `\\propto`), define a new symbol (`:=`), or mutate state (`\\leftarrow`)? Second, label the **type of the left-hand side**—is it a scalar loss, a gradient vector, or a conditional distribution?",
                    "Third, verify that the right-hand side **type-checks** to the same shape or unit. In gradient descent, \\(\\theta_{t+1} = \\theta_t - \\eta \\nabla_\\theta \\mathcal{L}(\\theta_t)\\), subtracting \\(\\eta \\nabla_\\theta \\mathcal{L}(\\theta_t)\\) from \\(\\theta_t\\) only makes sense because the scalar learning rate \\(\\eta \\in \\mathbb{R}_{>0}\\) scales a gradient vector in \\(\\mathbb{R}^p\\) to match the exact parameter dimension of \\(\\theta_t\\). Fourth, summarize the verb phrase in plain English: *take the current weights and nudge them opposite the loss gradient*."
                ],
            },
        ],
        "studyNotes": [
            {
                "label": "Dimensional sanity check",
                "tone": "note",
                "formula": "Left-hand side type == Right-hand side type",
                "body": "If you suspect you misread a transpose or contraction index in a paper, write the shape tuple under each factor. Type mismatches expose misreadings immediately."
            },
        ],
        "quiz": [
            {
                "prompt": "In \\(\\theta_{t+1} = \\theta_t - \\eta \\nabla_\\theta \\mathcal{L}(\\theta_t)\\), what mathematical type is the product \\(\\eta \\nabla_\\theta \\mathcal{L}(\\theta_t)\\) when \\(\\theta_t \\in \\mathbb{R}^p\\)?",
                "options": [
                    {"id": "a", "label": "A scalar real number in \\(\\mathbb{R}\\)"},
                    {"id": "b", "label": "A vector in \\(\\mathbb{R}^p\\) matching \\(\\theta_t\\)"},
                    {"id": "c", "label": "A \\(p \\times p\\) Hessian matrix"},
                ],
                "correctOptionId": "b",
                "explanation": "Since \\(\\mathcal{L}\\) maps \\(\\mathbb{R}^p \\to \\mathbb{R}\\), its gradient \\(\\nabla_\\theta \\mathcal{L}\\) lives in \\(\\mathbb{R}^p\\). Multiplying by scalar \\(\\eta\\) preserves shape \\(\\mathbb{R}^p\\) so vector subtraction is valid."
            },
            {
                "prompt": "Why does dividing by \\(\\sqrt{d_k}\\) inside \\(\\operatorname{softmax}(QK^\\top / \\sqrt{d_k})\\) not alter matrix compatibility with \\(V\\)?",
                "options": [
                    {"id": "a", "label": "\\(\\sqrt{d_k}\\) is a scalar multiplier, leaving the \\([N, N]\\) shape unchanged"},
                    {"id": "b", "label": "Because softmax drops the key dimension automatically"},
                    {"id": "c", "label": "Because \\(V\\) has shape \\([d_k, d_k]\\)"},
                ],
                "correctOptionId": "a",
                "explanation": "Scalar elementwise division preserves tensor shape, so \\(QK^\\top / \\sqrt{d_k}\\) remains \\(N \\times N\\) before row-wise normalization."
            },
        ],
    },
    "read-mathematical-notation-aloud": {
        "title": "Read mathematical notation aloud",
        "access": "free",
        "outcome": (
            "Silently skimming glyphs hides operator order and conditioning boundaries. Converting symbols into spoken prose forces you "
            "to resolve every domain, dependency, and grouping."
        ),
        "sections": [
            {
                "heading": "Visual layout hides control flow",
                "body": [
                    "Eyes jump over stacked fractions, subscripts, and conditioning bars; your voice cannot. Saying a formula out loud linearizes two-dimensional typesetting into an unambiguous sequence of operations.",
                    "Consider autoregressive language modeling log-likelihood: \\[\\log p_\\theta(x_{1:T}) = \\sum_{t=1}^{T} \\log p_\\theta(x_t \\mid x_{<t})\\] A rushed reader mutters *log p theta of x equals sum log p theta of x t line x less than t*—which loses the conditioning meaning. Spoken precisely: *The log-probability under model parameters \\(\\theta\\) of the full sequence \\(x_1\\) through \\(x_T\\) equals the sum, for step \\(t\\) from \\(1\\) to \\(T\\), of the log-probability of token \\(x_t\\) given all preceding tokens \\(x_1\\) through \\(x_{t-1}\\).*"
                ],
            },
            {
                "heading": "Reading divergences and asymmetries accurately",
                "body": [
                    "Spoken phrasing also catches asymmetries that silent scanning overlooks. Look at Kullback–Leibler divergence: \\[D_{\\mathrm{KL}}(p \\,\\|\\, q) = \\sum_{x \\in \\mathcal{X}} p(x) \\log \\frac{p(x)}{q(x)}\\] Instead of reading *KL of p, q*, read: *the KL divergence from approximating distribution \\(q\\) to reference distribution \\(p\\), equal to the \\(p\\)-weighted expectation of log \\(p(x)\\) over \\(q(x)\\).* Saying *\\(p\\)-weighted* immediately tells you why places where \\(p(x) > 0\\) and \\(q(x) = 0\\) blow up to \\(+\\infty\\), whereas \\(p(x) = 0\\) contributes zero regardless of \\(q(x)\\)."
                ],
            },
        ],
        "studyNotes": [
            {
                "label": "Translate punctuation to English connectors",
                "tone": "note",
                "formula": "p(A | B) → 'probability of A given B';   E_{x ~ p}[f(x)] → 'average of f(x) under draws x from p'",
                "body": "Replacing vertical bars, tildes, and double-bars with consistent spoken prepositions ('given', 'drawn from', 'relative to') makes long proofs read like algorithms."
            },
        ],
        "quiz": [
            {
                "prompt": "In \\(D_{\\mathrm{KL}}(p \\,\\|\\, q) = \\sum_x p(x) \\log \\frac{p(x)}{q(x)}\\), which spoken phrasing explains why \\(q(x)=0\\) when \\(p(x)>0\\) diverges?",
                "options": [
                    {"id": "a", "label": "The expectation is weighted by \\(q(x)\\) over all outcomes"},
                    {"id": "b", "label": "The sum weights \\(\\log(p(x)/q(x))\\) by \\(p(x)\\), dividing positive probability mass by zero"},
                    {"id": "c", "label": "The logarithm forces \\(p(x)\\) and \\(q(x)\\) to be symmetric"},
                ],
                "correctOptionId": "b",
                "explanation": "Because \\(p(x)\\) sits outside the log as the weight and \\(q(x)\\) sits in the denominator, nonzero \\(p(x)\\) paired with zero \\(q(x)\\) produces infinite penalty."
            },
        ],
    },
    "subscripts-superscripts-and-decorations": {
        "title": "Subscripts, superscripts, and decorations",
        "access": "free",
        "outcome": (
            "Small marks around a symbol do wildly different jobs: some index tensors, some track optimizer steps, "
            "some denote real exponentiation, and others mark estimated or optimal variants."
        ),
        "sections": [
            {
                "heading": "One tiny corner, four completely different jobs",
                "body": [
                    "In standard calculus, superscripts almost always mean powers (`x^2`). In machine learning papers, superscripts are heavily overloaded—so authors alternate parentheses, primes, stars, and hats to stay sane.",
                    "Compare four ways to decorate the weight or activation variable \\(x\\): subscript \\(x_i\\) selects the \\(i\\)-th coordinate or sample; parenthesized superscript \\(x^{(l)}\\) selects layer \\(l\\) in a residual network without confusing it with an exponent; transpose \\(A^\\top\\) applies an algebraic operator flipping rows and columns; and \\(\\theta^*\\) marks a fixed optimal parameter configuration rather than a variable still being optimized."
                ],
            },
            {
                "heading": "Case study: catching the power vs iteration contrast in Adam",
                "body": [
                    "Nowhere is decoration discipline clearer than in the Adam optimizer update equations: \\[m_t = \\beta_1 m_{t-1} + (1 - \\beta_1) g_t, \\qquad \\hat{m}_t = \\frac{m_t}{1 - \\beta_1^t}\\] Look closely at how \\(t\\) and `1` behave in those two lines: in \\(m_t\\) and \\(g_t\\), subscript \\(t\\) is an **iteration index**; in \\(\\beta_1\\), subscript `1` distinguishes the **first hyperparameter** from \\(\\beta_2\\) (not element 1 of a vector); in \\(\\hat{m}_t\\), the **hat** signals a bias-corrected *estimate* of the true first moment; and in \\(\\beta_1^t\\), the bare superscript \\(t\\) really IS **raising \\(\\beta_1\\) to the \\(t\\)-th power** so bias correction fades exponentially as training progresses!"
                ],
            },
        ],
        "studyNotes": [
            {
                "label": "Common decoration legend in ML",
                "tone": "note",
                "formula": "ŷ = model prediction   |   x̄ = empirical mean   |   θ* = optimal weights   |   x̃ = corrupted/noisy input",
                "body": "When scanning a loss function like Diffusion's noise objective, check whether accents like tilde (~) mean noisy/perturbed while hat (^) means network prediction."
            },
        ],
        "quiz": [
            {
                "prompt": "In Adam's bias-correction equation \\(\\hat{m}_t = \\frac{m_t}{1 - \\beta_1^t}\\), what are the roles of \\(t\\) in \\(m_t\\) versus \\(t\\) in \\(\\beta_1^t\\)?",
                "options": [
                    {"id": "a", "label": "Both are iteration indices selecting a stored constant"},
                    {"id": "b", "label": "In \\(m_t\\), \\(t\\) is the time-step index; in \\(\\beta_1^t\\), \\(t\\) is an actual exponent"},
                    {"id": "c", "label": "In \\(\\beta_1^t\\), \\(t\\) stands for matrix transpose"},
                ],
                "correctOptionId": "b",
                "explanation": "Since \\(m_t\\) starts at 0, multiplying \\(\\beta_1\\) repeatedly gives \\((1-\\beta_1^t)\\) geometric decay; \\(t\\) is an exponent on scalar \\(\\beta_1\\) and an index on vector state \\(m_t\\)."
            },
        ],
    },
    "brackets-scope-and-operator-precedence": {
        "title": "Brackets, scope, and operator precedence",
        "access": "free",
        "outcome": (
            "Before simplifying any sum, integral, gradient, or norm, draw invisible boxes showing where every operator's scope starts and ends."
        ),
        "sections": [
            {
                "heading": "How scope errors corrupt derivations",
                "body": [
                    "In code, curly braces `{}` or indentation force you to declare which loop owns which statement. In math, authors frequently omit outer parentheses after \\(\\sum\\), \\(\\mathbb{E}\\), or \\(\\nabla\\), expecting the reader to infer scope from precedence rules.",
                    "A classic silent trap sits inside **Categorical Cross-Entropy from logits**: \\[\\mathcal{L}(z, y) = -\\log \\frac{\\exp(z_y)}{\\sum_{j=1}^{C} \\exp(z_j)} = -z_y + \\log \\left( \\sum_{j=1}^{C} \\exp(z_j) \\right)\\] Notice the nested scope: \\(\\log\\) wraps the *entire* ratio, while \\(\\sum_{j=1}^C\\) binds *only* the denominator's \\(\\exp(z_j)\\) and stops before the numerator or outer minus sign. Dropping the outer parentheses in \\(-z_y + \\log \\sum_{j=1}^C \\exp(z_j)\\) relies on the convention that \\(\\sum\\) binds tighter than `+` on the left, while \\(\\log\\) eats the full sum immediately following it."
                ],
            },
            {
                "heading": "Reading LayerNorm and RMSNorm scopes cleanly",
                "body": [
                    "In normalization layers, misreading where variance or mean reduction ends leads to buggy tensor broadcasts: \\[\\mathrm{LayerNorm}(x) = \\frac{x - \\mu}{\\sqrt{\\sigma^2 + \\varepsilon}} \\odot \\gamma + \\beta, \\qquad \\mu = \\frac{1}{d} \\sum_{i=1}^{d} x_i\\] Here the horizontal fraction bar acts as an implicit pair of parentheses grouping the numerator \\((x - \\mu)\\) separately from the square root denominator \\(\\sqrt{\\sigma^2 + \\varepsilon}\\). Crucially, the scale \\(\\gamma\\) and shift \\(\\beta\\) sit *outside* the fraction bar—applied elementwise after variance normalization, never summed inside \\(\\mu\\)."
                ],
            },
        ],
        "studyNotes": [
            {
                "label": "Box test for precedence ambiguity",
                "tone": "warning",
                "formula": "E_x[ f(x) + g(x) ]  vs  E_x[ f(x) ] + g(y)",
                "body": "Whenever an equation drops brackets after Σ, ∫, or E, test whether any variable to the right depends on the loop index (x, i, t). If yes, that term still sits inside the operator scope."
            },
        ],
        "quiz": [
            {
                "prompt": "In \\(-z_y + \\log \\sum_{j=1}^C \\exp(z_j)\\), which sub-expressions fall inside the scope of \\(\\sum_{j=1}^C\\)?",
                "options": [
                    {"id": "a", "label": "Only \\(\\exp(z_j)\\); index \\(j\\) is meaningless outside that term"},
                    {"id": "b", "label": "\\(-z_y\\) and \\(\\exp(z_j)\\)"},
                    {"id": "c", "label": "The outer \\(\\log\\) as well"},
                ],
                "correctOptionId": "a",
                "explanation": "Summation index j appears only inside exp(z_j); + splits the additive -z_y term cleanly outside the log-sum-exp block."
            },
        ],
    },
    "definitions-objectives-and-updates": {
        "title": "Definitions, objectives, and updates",
        "access": "free",
        "outcome": (
            "ML papers write almost everything with an `=` sign, even when three lines are doing completely different work: "
            "naming an expression, declaring an optimization goal, and mutating algorithm state."
        ),
        "sections": [
            {
                "heading": "Same glyph (`=`), three radically different meanings",
                "body": [
                    "When you inspect an algorithm block in a reinforcement learning or generative modeling paper, three consecutive lines often look deceptively alike because all three use `=` or stacked operators.",
                    "First are **definitions** (`:=`, `\\triangleq`): \\(r_t(\\theta) := \\frac{\\pi_\\theta(a_t \\mid s_t)}{\\pi_{\\theta_{\\mathrm{old}}}(a_t \\mid s_t)}\\). This computes nothing new; it merely introduces shorthand \\(r_t(\\theta)\\) so later formulas stay readable. Second are **objectives** (`\\max_\\theta`, `\\arg\\min_\\theta`): in PPO, \\[J^{\\mathrm{CLIP}}(\\theta) = \\hat{\\mathbb{E}}_t \\Big[ \\min\\big(r_t(\\theta)\\hat{A}_t,\\; \\operatorname{clip}(r_t(\\theta), 1-\\epsilon, 1+\\epsilon)\\hat{A}_t\\big) \\Big]\\] Maximizing \\(J^{\\mathrm{CLIP}}(\\theta)\\) does not specify *how* parameters move—it specifies the **scoreboard** telling you which policies are better."
                ],
            },
            {
                "heading": "Reading iterative updates as state machines",
                "body": [
                    "Third are **state updates** (`\\leftarrow`, `\\theta_{t+1} = \\dots`): \\[\\theta_{t+1} \\leftarrow \\theta_t + \\eta \\nabla_\\theta J^{\\mathrm{CLIP}}(\\theta_t)\\] Unlike a static equation asking you to solve for \\(\\theta\\) (where canceling \\(\\theta\\) from both sides would leave `0 = η∇J`!), an update rule takes the old register state on the right-hand side and writes the next state on the left.",
                    "Whenever you read a training paper—whether SGD, Direct Preference Optimization (DPO), or Diffusion sampling—separating lines into **Define**, **Select**, and **Update** turns a wall of math into clean pseudocode you can trace line by line."
                ],
            },
        ],
        "studyNotes": [
            {
                "label": "The cancellation test",
                "tone": "note",
                "formula": "Static equation: 2x = x + 3  (solvable)   |   Update rule: θ ← θ − η∇L  (do NOT cancel θ!)",
                "body": "In code or pseudo-code papers that omit subscripts and write θ = θ - η∇L, treat '=' as the imperative assignment operator '←', not an algebraic identity."
            },
        ],
        "quiz": [
            {
                "prompt": "Why does writing \\(r_t(\\theta) := \\pi_\\theta(a_t \\mid s_t) / \\pi_{\\mathrm{old}}(a_t \\mid s_t)\\) in PPO differ from writing \\(\\theta_{t+1} \\leftarrow \\theta_t + \\eta \\nabla J\\)?",
                "options": [
                    {"id": "a", "label": "The first is a pure naming definition (shorthand); the second advances iterative optimizer state"},
                    {"id": "b", "label": "Both perform stateful gradient steps during backpropagation"},
                    {"id": "c", "label": "The := operator declares a constraint that must be maximized directly"},
                ],
                "correctOptionId": "a",
                "explanation": ":= binds a local alias for readability without mutating weights; ← specifies a discrete-time state transition."
            },
        ],
    },
    "ambiguous-glyphs-and-the-notation-ledger": {
        "title": "Ambiguous glyphs and the notation ledger",
        "access": "free",
        "outcome": (
            "Math uses a small alphabet across huge concepts. Resolving overloaded letters reliably means reading surrounding "
            "type context and keeping a lightweight per-paper notation ledger."
        ),
        "sections": [
            {
                "heading": "Why the same letter means different things across two pages",
                "body": [
                    "No paper invents 80 unique alphabets; authors recycle Latin and Greek letters within a section, expecting type context to disambiguate them. The letter \\(T\\) alone routinely means **sequence length** (`x_{1:T}`), **matrix transpose** (`Q K^T`), **softmax temperature** (`\\exp(z_i / T)`), and **diffusion horizon** (`t \\in \\{1, \\dots, T\\}`).",
                    "Similarly, \\(\\varepsilon\\) denotes **numerical division stability** (`10^{-8}` inside RMSNorm's `\\sqrt{\\sigma^2 + \\varepsilon}`), **stochastic Gaussian noise** (`\\varepsilon \\sim \\mathcal{N}(0, I)` in VAE reparameterization or DDPM), and **clipping radius** (`\\epsilon = 0.2` in PPO) all within the same Transformer + RLHF stack!"
                ],
            },
            {
                "heading": "Maintaining a four-column notation ledger while reading",
                "body": [
                    "Whenever a dense paper introduces symbols quickly, keep a tiny margin table with four columns: **Glyph**, **Meaning**, **Type / Shape**, and **Where Introduced**. Look up overloaded delimiters by their neighbors:",
                    "1) Single vertical bar `|` inside `P(A | B)` means conditional probability; inside `{x | cond}` it means *such that*; flanking a scalar `|z|` it means absolute value; flanking a discrete set `|V|` it means cardinality (vocabulary size). 2) Double bar `‖v‖_2` indicates Euclidean vector norm, while `D_KL(p ‖ q)` signals an asymmetric divergence between two distributions."
                ],
            },
        ],
        "studyNotes": [
            {
                "label": "Quick context clues for top overloaded marks",
                "tone": "note",
                "formula": "T as exponent: Transpose  |  T in Σ_{t=1}^T: Horizon  |  |V|: Set size  |  p(y|x): Conditional",
                "body": "Position (exponent vs summation limit vs pair-delimiter) resolves almost every glyph collision within a single glance."
            },
        ],
        "quiz": [
            {
                "prompt": "Compare \\(\\sqrt{\\mathrm{Var}(x) + \\varepsilon}\\) in RMSNorm/LayerNorm with \\(z = \\mu + \\sigma \\odot \\varepsilon\\) in a VAE. What distinguishes the two \\(\\varepsilon\\) symbols?",
                "options": [
                    {"id": "a", "label": "RMSNorm uses a tiny constant hyperparameter to avoid division by zero; VAE draws a random \\(\\mathcal{N}(0, I)\\) vector per sample"},
                    {"id": "b", "label": "Both are zero-mean Gaussian random tensors"},
                    {"id": "c", "label": "RMSNorm's \\(\\varepsilon\\) is learned via backpropagation"},
                ],
                "correctOptionId": "a",
                "explanation": "Context resolves the type: inside √(· + ε) it is a deterministic small positive scalar (e.g. 1e-6); sampled via ε ~ N(0, I) in a VAE it is a stochastic standard-normal vector."
            },
        ],
    },
    "scalars-vectors-matrices-and-tensors": {
        "title": "Scalars, vectors, matrices, and tensors",
        "access": "pro",
        "outcome": (
            "Rank-N tensors stop looking intimidating once you read them axis-first: count the axes, name what each axis indexes, "
            "and track which axis gets contracted away in matrix multiplication."
        ),
        "sections": [
            {
                "heading": "Classifying numerical objects by axis semantics",
                "body": [
                    "A scalar (`\\eta \\in \\mathbb{R}`) has **0 axes**—one magnitude. A vector (`v \\in \\mathbb{R}^d`) has **1 axis** (`[d]`)—typically features for a single token or parameter list. A matrix (`W \\in \\mathbb{R}^{d_{\\mathrm{in}} \\times d_{\\mathrm{out}}}`) has **2 axes**, storing a linear map between spaces. Higher-dimensional arrays in neural nets are rank-3 or rank-4 tensors stacking independent batch or head dimensions alongside linear-algebraic axes.",
                    "Consider **Multi-Head Attention shape flow**: \\[Q, K, V \\in \\mathbb{R}^{B \\times H \\times T \\times d_h} \\implies S = \\frac{Q K^\\top}{\\sqrt{d_h}} \\in \\mathbb{R}^{B \\times H \\times T \\times T}\\] The first two axes (`B` batch, `H` attention head) are *batch/map dimensions* carried untouched in parallel; the transpose swaps only the final two axes (`[T, d_h]` → `[d_h, T]`) so batched matrix multiplication contracts over feature width `d_h` and yields token-by-token scores `[T, T]` per head."
                ],
            },
            {
                "heading": "Capacity and systems math built from pure axis products",
                "body": [
                    "Axis literacy directly unlocks LLM systems capacity formulas. Why is raw **KV-Cache memory** equal to: \\[M_{\\mathrm{KV}} = 2 \\cdot L \\cdot B \\cdot T \\cdot H_{kv} \\cdot d_h \\cdot b_{\\mathrm{dtype}}\\] Because every layer (`L`), batch sequence (`B`), cached token (`T`), and KV head (`H_kv`) stores both a Key vector and a Value vector (`factor of 2`) of width `d_h` taking `b_dtype` bytes (e.g. 2 bytes for BF16). Every term is simply the cardinality of one tensor axis!"
                ],
            },
        ],
        "studyNotes": [
            {
                "label": "Batched matmul rule",
                "tone": "note",
                "formula": "[..., M, K] @ [..., K, N] -> [..., M, N]",
                "body": "Always check the last two axes for inner contraction K; all leading axes must broadcast identically."
            },
        ],
        "quiz": [
            {
                "prompt": "When computing batched attention logits \\(S = Q K^\\top\\) where \\(Q, K \\in \\mathbb{R}^{B \\times H \\times T \\times d_h}\\), which axis is summed out (contracted)?",
                "options": [
                    {"id": "a", "label": "Sequence length \\(T\\)"},
                    {"id": "b", "label": "Per-head feature dimension \\(d_h\\)"},
                    {"id": "c", "label": "Head count \\(H\\)"},
                ],
                "correctOptionId": "b",
                "explanation": "K^T swaps the last two axes to [B, H, d_h, T]; contracting the shared inner dimension d_h yields [B, H, T, T]."
            },
        ],
    },
    "sets-membership-and-logic": {
        "title": "Sets, membership, and logic",
        "access": "pro",
        "outcome": (
            "Set-builder notation is a typed comprehension filter—read the candidate domain on the left of `|` and treat the proposition "
            "on the right as a boolean acceptance test."
        ),
        "sections": [
            {
                "heading": "Reading set builders like list comprehensions",
                "body": [
                    "When you encounter braces with a bar or colon—for example `{x ∈ D | P(x)}` or `{x ∈ D : P(x)}`—translate it directly into code: *take all candidates `x` drawn from typed domain `D` such that boolean condition `P(x)` holds true.*",
                    "In language modeling, the **probability simplex** over vocabulary size \\(V\\) is defined cleanly this way: \\[\\Delta^{V-1} := \\left\\{ p \\in \\mathbb{R}^V \\;\\middle|\\; (\\forall i \\in \\{1,\\dots,V\\},\\; p_i \\ge 0) \\;\\land\\; \\sum_{i=1}^{V} p_i = 1 \\right\\}\\] Reading left to right: start with the ambient \\(V\\)-dimensional real vectors (`p ∈ R^V`), then enforce two logical clauses connected by `∧` (AND)—every entry must be non-negative (`∀i, p_i ≥ 0`), and all entries must sum to `1`."
                ],
            },
            {
                "heading": "Spotting indicator filters in routing and discrete objectives",
                "body": [
                    "In sparse **Top-k Mixture-of-Experts routing**, set membership selects which subset of experts executes per token: \\[y(x) = \\sum_{i \\in \\mathcal{T}_k(x)} g_i(x) \\, E_i(x), \\qquad \\mathcal{T}_k(x) := \\operatorname{TopK}(\\mathrm{logits}(x), k)\\] Rather than summing over all `N` experts, the subscript `i ∈ T_k(x)` restricts evaluation strictly to indices inside the selected active set of size `k`. Quantifiers (`∀` for all, `∃` there exists) and indicator brackets (`1[y = c]` returning `1` when true and `0` when false) operate with the exact same boolean logic."
                ],
            },
        ],
        "studyNotes": [
            {
                "label": "Distinguishing domain restriction from set equality",
                "tone": "note",
                "formula": "p ∈ Δ^(V-1)  (vector satisfies simplex constraints)   vs   S ⊂ R^d  (entire subspace)",
                "body": "Read ∈ as 'is a member of (instance : Type)' and ⊆ / ⊂ as 'is a subset of (SubType extends Type)'."
            },
        ],
        "quiz": [
            {
                "prompt": "Why does the probability simplex over \\(V\\) outcomes carry superscript \\(\\Delta^{V-1}\\) rather than \\(\\Delta^V\\)?",
                "options": [
                    {"id": "a", "label": "Because the final token in the vocabulary always has probability zero"},
                    {"id": "b", "label": "Because the equality constraint \\(\\sum_{i=1}^V p_i = 1\\) removes 1 degree of freedom, leaving a \\((V-1)\\)-dimensional manifold"},
                    {"id": "c", "label": "Because softmax drops the first logit"},
                ],
                "correctOptionId": "b",
                "explanation": "Once V-1 non-negative probabilities are chosen (summing to ≤ 1), the last entry is uniquely forced to 1 minus their sum."
            },
        ],
    },
    "functions-mappings-and-bound-variables": {
        "title": "Functions, mappings, and bound variables",
        "access": "pro",
        "outcome": (
            "An equation can reference variables at two very different scoping levels: free inputs named by the function signature, "
            "and local dummy names bound temporarily inside sums, integrals, or expectations."
        ),
        "sections": [
            {
                "heading": "Reading input-output contracts (`f : X -> Y`)",
                "body": [
                    "Before diving into a formula body, check its signature. A mapping declaration \\(f_\\theta : \\mathbb{R}^d \\to \\Delta^{V-1}\\) tells you two facts: subscript \\(\\theta\\) parameterizes *which* function in the neural family you are using, the domain \\(\\mathbb{R}^d\\) is the hidden state entering the LM head, and the codomain \\(\\Delta^{V-1}\\) is the normalized next-token probability distribution leaving it.",
                    "Crucially, distinguishing **free variables** (which remain exposed as parameters or inputs of the function) from **bound variables** (local loop variables inside \\(\\sum_{i=1}^N\\), \\(\\int\\), or \\(\\mathbb{E}_{z \\sim q}\\)) prevents bogus derivatives. Inside \\(L(\\theta) = \\sum_{i=1}^N \\ell_\\theta(x_i)\\), `i` cannot appear outside the sum, and differentiating `\\nabla_\\theta L(\\theta)` never differentiates with respect to dummy index `i`."
                ],
            },
            {
                "heading": "Why the VAE reparameterization trick is fundamentally a scoping fix",
                "body": [
                    "Look at why variational autoencoders rewrite latent sampling before differentiating the ELBO: \\[\\mathbb{E}_{z \\sim q_\\phi(z \\mid x)} [\\log p_\\theta(x \\mid z)] = \\mathbb{E}_{\\varepsilon \\sim \\mathcal{N}(0, I)} \\big[\\log p_\\theta\\big(x \\mid \\mu_\\phi(x) + \\sigma_\\phi(x) \\odot \\varepsilon\\big)\\big]\\] On the left, the bound variable \\(z\\) is sampled from a distribution whose shape depends on free parameter \\(\\phi\\), blocking simple pathwise backprop. On the right, moving randomness into parameter-free bound variable \\(\\varepsilon \\sim \\mathcal{N}(0, I)\\) makes the sampling distribution independent of \\(\\phi\\) while exposing \\(\\mu_\\phi(x)\\) and \\(\\sigma_\\phi(x)\\) directly inside a smooth differentiable expression."
                ],
            },
        ],
        "studyNotes": [
            {
                "label": "Alpha-renaming test for bound variables",
                "tone": "note",
                "formula": "Σ_{i=1}^N f(x_i)  ≡  Σ_{k=1}^N f(x_k)    (identical meaning)",
                "body": "If renaming a variable inside an operator (e.g., i -> k, or z -> u) leaves the outer meaning completely unchanged, that symbol is bound locally to that operator."
            },
        ],
        "quiz": [
            {
                "prompt": "In \\(L(\\theta, \\phi; x) = \\mathbb{E}_{\\varepsilon \\sim \\mathcal{N}(0,I)} [\\log p_\\theta(x \\mid \\mu_\\phi(x) + \\sigma_\\phi(x) \\odot \\varepsilon)]\\), which symbols are free inputs to \\(L\\) versus bound locally?",
                "options": [
                    {"id": "a", "label": "θ, φ, and x are free contract inputs; ε is bound locally inside the expectation"},
                    {"id": "b", "label": "ε and θ are free inputs; x is bound locally"},
                    {"id": "c", "label": "All four symbols are bound dummy indices"},
                ],
                "correctOptionId": "a",
                "explanation": "L takes θ, φ, and observation x as arguments and integrates over noise variable ε internally."
            },
        ],
    },
}
