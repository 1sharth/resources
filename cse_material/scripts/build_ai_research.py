#!/usr/bin/env python3
"""Compile AI Research (108 lessons, 12 modules) into local branded HTML."""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path("/mnt/NewVolume/projects/avg_programmer/cse_material")
sys.path.insert(0, str(ROOT / "scripts"))

from track_builder import convert_markdown, render_hub_html, render_page_html

OUT_DIR = ROOT / "ai-research"
PAGES_DIR = OUT_DIR / "pages"
DATA_OUT_DIR = OUT_DIR / "data"

AI_UPGRADES: dict[str, str] = {
    "math-fundamentals-backprop-python": """# Backpropagation in Python (Reverse-Mode Autodiff)

Every modern neural framework—PyTorch's `autograd`, JAX's `vjp`, and Andrej Karpathy's `micrograd`—rests on a single 40-line mechanism: **reverse-mode automatic differentiation**. Instead of computing symbolic derivatives for an entire equation or running expensive finite differences per parameter, reverse-mode builds a dynamic directed acyclic graph (DAG) during the forward pass and walks it backward once via the chain rule.

```mermaid
flowchart LR
    accTitle: Forward pass values and reverse-mode gradient flow
    accDescr: Forward pass computes intermediate scalars; backward pass multiplies upstream dL/dout by local partial derivatives.
    X[a=2, b=-3] -->|mul| Mul[e = a·b = -6]
    C[c = 10] --> Add[d = e + c = 4]
    Mul --> Add
    Add -->|dL/dd = 1| Loss[Loss L = d]
    Loss -.->|grad to e: 1| Mul
    Mul -.->|grad to a: b = -3| X
```

## Why reverse-mode wins for neural networks

A neural network maps **millions or billions of parameters** (`W ∈ R^N`) to **one scalar loss** (`L ∈ R`). Forward-mode differentiation computes the derivative of every output with respect to *one* input per pass (`N` passes). Reverse-mode computes the derivative of *one scalar loss* with respect to **every parameter simultaneously** in a single backward traversal (`1` pass).

```python title="minimal scalar autograd engine (Karpathy micrograd pattern)"
class Value:
    def __init__(self, data, _children=()):
        self.data = data
        self.grad = 0.0
        self._backward = lambda: None
        self._prev = set(_children)

    def __mul__(self, other):
        out = Value(self.data * other.data, (self, other))
        def _backward():
            self.grad += other.data * out.grad   # accumulate (+=) for fan-out reuse
            other.grad += self.data * out.grad
        out._backward = _backward
        return out
```

Notice the `+=` in `_backward`: whenever a variable feeds multiple branches in the computational graph, multivariable calculus sums the gradients arriving along every path. Overwriting with `=` silently drops upstream branches.

## Useful References

- [Andrej Karpathy — micrograd & Building makemore](https://github.com/karpathy/micrograd)
- [Baydin et al. — Automatic Differentiation in Machine Learning: a Survey](https://arxiv.org/abs/1502.05767)
""",

    "transformers-attention-mechanism": """# Scaled Dot-Product Attention

Recurrent networks process tokens sequentially (`h_t = f(h_{t-1}, x_t)`), creating an `O(T)` serial path where distant context degrades across steps and GPU cores sit idle waiting on `t - 1`. In *"Attention Is All You Need"* (Vaswani et al., 2017), **self-attention** replaces recurrence with direct `O(1)` content-based routing between every pair of tokens in parallel.

```mermaid
flowchart LR
    accTitle: Scaled dot-product attention pipeline
    accDescr: Queries and Keys dot-product, scale by 1/sqrt(d_k), apply causal mask and softmax, and weight Values.
    Q[Queries Q] --> Mat[Q · K^T]
    K[Keys K] --> Mat
    Mat -->|÷ sqrt d_k| Mask[Causal Mask + Softmax]
    Mask --> Out[Weights · V]
    V[Values V] --> Out
```

## Why dividing by `sqrt(d_k)` keeps gradients alive

If elements of `q` and `k` have zero mean and unit variance, their dot product `q · k` has variance `d_k`. Without scaling (`d_k = 128`), dot products routinely reach `±30`, pushing `softmax` into flat saturation regions where gradients vanish toward zero. Dividing by `sqrt(d_k)` restores unit variance before softmax.

```experiment
attention-mixture
```

## Useful References

- [Vaswani et al. — Attention Is All You Need (NeurIPS 2017)](https://arxiv.org/abs/1706.03762)
- [Jay Alammar — The Illustrated Transformer](https://jalammar.github.io/illustrated-transformer/)
""",

    "fine-tuning-lora": """# LoRA & QLoRA: Low-Rank Adaptation

Full fine-tuning of a 70B parameter model requires holding FP16 weights (140 GB), gradients (140 GB), and AdamW optimizer states (`m`, `v`, FP32 master weights ≈ 840 GB)—exceeding a single 8-GPU node. **LoRA** (Hu et al., 2021) freezes the pretrained weights `W` and injects trainable low-rank decompositions `ΔW = B · A` where rank `r ≪ d` (e.g., `r = 16` vs `d = 4096`).

```diagram
lora
```

## Why LoRA works—and zero inference latency

Empirical intrinsic-rank studies show task adaptation updates live in a low-dimensional subspace. Initializing `A ~ N(0, σ^2)` and `B = 0` guarantees `ΔW = 0` at step 0 so training starts cleanly from the pretrained checkpoint. At deployment, `W' = W + (α / r) · B · A` folds directly into `W` with **zero extra inference latency**.

**QLoRA** (Dettmers et al., 2023) pushes memory down another 4× by storing the frozen base model in **4-bit NormalFloat (NF4)** with double quantization and paged optimizer states, fine-tuning 65B models on a single 48 GB GPU.

## Useful References

- [Hu et al. — LoRA: Low-Rank Adaptation of Large Language Models](https://arxiv.org/abs/2106.09685)
- [Dettmers et al. — QLoRA: Efficient Finetuning of Quantized LLMs](https://arxiv.org/abs/2305.14314)
""",

    "reinforcement-learning-qwen-deepseek-grpo": """# DeepSeek-R1 & GRPO: Reinforcement Learning for Reasoning

Standard RLHF with **PPO** requires four models simultaneously in memory: the trainable Policy, a Reference policy (for KL penalty), a Reward model, and a learned **Value (Critic) network** matching the policy's size. For 70B–671B models, training the critic doubles memory and compute cost.

**DeepSeekMath / DeepSeek-R1** replaced the learned critic with **GRPO (Group Relative Policy Optimization)** and verifiable outcome rewards (unit tests, exact math answers):

```mermaid
flowchart LR
    accTitle: GRPO group sampling and relative advantage calculation
    accDescr: Policy samples G completions per prompt, scores them via deterministic verifiers, and normalizes group rewards as advantages.
    Prompt[Prompt q] -->|Sample G completions| Rollouts[o1, o2, ... oG]
    Rollouts --> Verifier[Deterministic Verifier: Math / Code]
    Verifier --> Norm[Group Advantage: r_i - mean / std]
    Norm --> Update[Clipped Policy Update + KL Penalty]
```

## Mechanism & emergent behavior

1. **Critic-free advantage:** For each prompt `q`, sample a group of `G` completions `{o_1 ... o_G}`, score each with verifiable rules, and compute advantage `A_i = (r_i - mean(r)) / std(r)` directly within the group.
2. **Emergent test-time compute:** Pure RL on verifiable math/code tasks (R1-Zero) caused models to allocate longer chains of thought spontaneously—exhibiting self-verification and backtracking without human-labeled reasoning traces.
3. **Cold-start SFT + RL:** Adding a small high-quality SFT stage before GRPO fixed readability and language-mixing issues while preserving reasoning gains.

## Useful References

- [DeepSeek-AI — DeepSeek-R1: Incentivizing Reasoning Capability in LLMs via RL](https://arxiv.org/abs/2501.12948)
""",

    "transformers-self-attention": """# Causal Multi-Head Self-Attention

Single-head attention computes one similarity weighting over past tokens—forcing syntax, coreference, and positional locality to fight for the same dot-product subspace. **Multi-head causal self-attention** projects embeddings into `h` lower-dimensional subspaces in parallel, masking future tokens (`j > i`) before softmax so token `i` can never peek ahead during parallel training.

```mermaid
flowchart LR
    accTitle: Multi-head causal self-attention tensor flow
    accDescr: Input X splits into h parallel Q/K/V projections, applies causal lower-triangular mask, and concatenates head outputs.
    X[Input X: B × T × d_model] --> QKV[Linear Projections into h Heads]
    QKV --> Mask[Causal Mask j > i → -inf]
    Mask --> Soft[Softmax per Head]
    Soft --> Concat[Concatenate h Heads · W_O]
```

## Shape invariants to keep in your head

- Per-head dimension `d_k = d_model / h` (e.g., `4096 / 32 = 128`). Total projection FLOPs stay identical to single-head attention while learning `h` independent relationship patterns simultaneously.
- Because the causal mask zeros out upper-triangular weights (`j > i`) across all `T` positions at once, a single forward pass trains next-token prediction across **all `T` positions in parallel**—the primary reason transformers scale beyond RNNs.

## Useful References

- [Andrej Karpathy — Let's build GPT: from scratch, in code, spelled out](https://www.youtube.com/watch?v=kCc8FmEb1nY)
- [Vaswani et al. — Attention Is All You Need](https://arxiv.org/abs/1706.03762)
""",

    "llm-from-scratch-deepseek-v3": """# DeepSeek-V3: Multi-Head Latent Attention (MLA) & Auxiliary-Loss-Free MoE

At frontier scale (`671B` total parameters, `37B` active per token), inference bottlenecks on two fronts: **KV cache VRAM capacity** during long contexts and **load imbalance** across Mixture-of-Experts (MoE) shards. DeepSeek-V3 solved both with two architectural departures:

```mermaid
flowchart LR
    accTitle: DeepSeek-V3 Multi-head Latent Attention compression and MoE routing
    accDescr: MLA projects hidden state into a compressed KV latent vector c_KV; shared plus auxiliary-bias-routed experts process each token.
    H[Hidden State h_t] --> Comp[Down-Project to Compressed c_KV]
    Comp -.->|Store tiny latent in KV Cache| Cache[(Compressed KV Cache)]
    H --> Shared[Shared Experts: Always Active]
    H --> Gate[Router + Dynamic Bias b_i]
    Gate --> TopK[Top-K Routed Experts]
```

## Two key architectural ideas

1. **Multi-Head Latent Attention (MLA):** Instead of caching full multi-head `K` and `V` tensors per token, MLA projects hidden states into a low-rank compressed latent vector `c_KV` (`d_c ≪ n_h · d_h`) and stores *only* `c_KV` (plus decoupled RoPE keys) in the KV cache—cutting KV cache memory below GQA while preserving expressive capacity via absorbed up-projection matrices during inference.
2. **Auxiliary-loss-free MoE balancing:** Classic MoE adds an auxiliary load-balancing loss term that fights task cross-entropy. DeepSeek-V3 keeps routing unbiased in the loss and instead adjusts a **per-expert bias term `b_i`** dynamically between batches—nudging overloaded experts down and underloaded experts up without distorting gradients.

## Useful References

- [DeepSeek-AI — DeepSeek-V3 Technical Report](https://arxiv.org/abs/2412.19437)
""",

    "neural-network-from-scratch-rmsnorm": """# RMSNorm & Pre-Norm Residual Stability

As transformers deepen to 32–80 layers, Post-Norm LayerNorm (`LayerNorm(x + Sublayer(x))`) destabilizes gradients near the output and forces fragile learning-rate warmup schedules. Modern LLMs (LLaMA, Gemma, Mistral, Qwen) combine **Pre-Norm** (`x + Sublayer(Norm(x))`) with **RMSNorm** (Zhang & Sennrich, 2019).

```mermaid
flowchart LR
    accTitle: Pre-Norm residual block with RMSNorm
    accDescr: Input splits along an untouched identity residual path and a normalized sublayer branch before summing.
    X[Residual Stream x] --> Add((+))
    X --> Norm[RMSNorm: scale by 1/rms x]
    Norm --> Sub[Attention or SwiGLU MLP]
    Sub --> Add
```

## Why drop mean-centering?

Standard `LayerNorm` computes both mean `μ` and variance `σ^2`, requiring two reduction passes over the hidden vector. **RMSNorm** drops mean-centering entirely and normalizes strictly by the root-mean-square magnitude:

```math
RMSNorm(x) = (x / sqrt(mean(x^2) + eps)) * gamma
```

Empirically, re-scaling invariance contributes virtually all of LayerNorm's stabilization benefit while saving ~10–15% normalization kernel overhead—and Pre-Norm keeps an unobstructed identity highway from loss back to token embeddings.

## Useful References

- [Zhang & Sennrich — Root Mean Square Layer Normalization (NeurIPS 2019)](https://arxiv.org/abs/1910.07467)
""",
}


def main():
    PAGES_DIR.mkdir(parents=True, exist_ok=True)
    DATA_OUT_DIR.mkdir(parents=True, exist_ok=True)

    with open(ROOT / "data/raw/fanout_ai_research_content.json", encoding="utf-8") as f:
        modules = json.load(f)["aiCurriculum"]

    ordered = []
    for idx, m in enumerate(modules, start=1):
        m_num = f"{idx:02d}"
        for l_idx, l in enumerate(m.get("lessons", []), start=1):
            slug = f"{m['id']}-{l['id']}"
            ordered.append((m_num, m, l_idx, l, slug))

    valid_slugs = {item[4] for item in ordered}
    page_titles = {item[4]: item[3]["title"] for item in ordered}

    nav_groups = [{
        "title": "Curriculum",
        "modules": [
            {
                "number": f"{idx:02d}",
                "title": m.get("shortTitle") or m["title"],
                "units": [{"slug": f"{m['id']}-{l['id']}", "title": l["title"]} for l in m.get("lessons", [])],
            }
            for idx, m in enumerate(modules, start=1)
        ],
    }]
    with open(DATA_OUT_DIR / "nav.js", "w", encoding="utf-8") as f:
        f.write("window.COURSE_NAV = ")
        json.dump({"title": "AI Research", "groups": nav_groups}, f, separators=(",", ":"), ensure_ascii=False)
        f.write(";\n")

    hub_modules = []
    total_diagrams = 0
    upgraded_count = 0
    interactive_count = 0

    for idx, m in enumerate(modules, start=1):
        m_num = f"{idx:02d}"
        hub_units = []
        for l_idx, l in enumerate(m.get("lessons", []), start=1):
            slug = f"{m['id']}-{l['id']}"
            pos = next(i for i, it in enumerate(ordered) if it[4] == slug)
            prev_u = (ordered[pos - 1][4], ordered[pos - 1][3]["title"]) if pos > 0 else None
            next_u = (ordered[pos + 1][4], ordered[pos + 1][3]["title"]) if pos + 1 < len(ordered) else None

            is_up = slug in AI_UPGRADES
            if is_up:
                md = AI_UPGRADES[slug]
                upgraded_count += 1
            else:
                md = l.get("content", "")
                if l.get("notes"):
                    md = md.rstrip() + "\n\n## Key notes\n\n" + l["notes"].strip()

            body_html, d_cnt = convert_markdown(slug, md, valid_slugs, page_titles)
            total_diagrams += d_cnt
            has_int = 'data-interactive="' in body_html
            if has_int:
                interactive_count += 1

            wc = len(re.sub(r"```.*?```", "", md, flags=re.S).split())
            p_html = render_page_html(
                course_id="ai-research",
                course_title="AI Research",
                slug=slug,
                title=l["title"],
                page_type="synthesis" if is_up else "lesson",
                group_label=f"Module {m_num}",
                mod_label=m.get("shortTitle") or m["title"],
                word_count=wc,
                body_html=body_html,
                diagram_count=d_cnt,
                prev_unit=prev_u,
                next_unit=next_u,
                has_interactive=has_int,
                is_upgraded=is_up,
            )
            with open(PAGES_DIR / f"{slug}.html", "w", encoding="utf-8") as f:
                f.write(p_html)

            hub_units.append({
                "code": f"{m_num}.{l_idx:02d}",
                "slug": slug,
                "title": l["title"],
                "badge": "free" if not l.get("locked", True) else "lesson",
                "upgraded": is_up,
            })

        hub_modules.append({
            "number": m_num,
            "title": m["title"],
            "description": m.get("description", ""),
            "units": hub_units,
        })

    hub_svg = (
        '<svg viewBox="0 0 920 140" style="width:100%;height:auto;display:block" role="img" aria-label="AI Research curriculum progression from Math and Neural Nets to Transformers, RL, LLMs, and MLOps">'
        '<defs><marker id="air-s" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0.5L6.5 3.5L0 6.5Z" fill="var(--text-primary)"/></marker></defs>'
        '<line x1="185" y1="68" x2="225" y2="68" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#air-s)"/>'
        '<line x1="405" y1="68" x2="445" y2="68" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#air-s)"/>'
        '<line x1="635" y1="68" x2="675" y2="68" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#air-s)"/>'
        '<rect x="20" y="36" width="165" height="64" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/>'
        '<text x="102" y="62" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">01–04 · Foundations</text>'
        '<text x="102" y="80" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10.5">Calculus · PyTorch · TF</text>'
        '<rect x="227" y="36" width="178" height="64" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/>'
        '<text x="316" y="62" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">05–06 · Nets &amp; Attention</text>'
        '<text x="316" y="80" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10.5">Backprop · Transformers</text>'
        '<rect x="447" y="36" width="188" height="64" rx="5" fill="var(--accent-tint)" stroke="var(--accent)" stroke-width="1.3"/>'
        '<text x="541" y="62" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">07–10 · RL, LLMs &amp; LoRA</text>'
        '<text x="541" y="80" text-anchor="middle" fill="var(--accent)" font-family="var(--font-mono)" font-size="10.5">DQN · GRPO · Fine-Tuning</text>'
        '<rect x="677" y="36" width="223" height="64" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/>'
        '<text x="788" y="62" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">11–12 · Distributed &amp; MLOps</text>'
        '<text x="788" y="80" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10.5">DDP · FSDP · Monitoring</text>'
        '</svg>'
    )

    hub_html = render_hub_html(
        course_id="ai-research",
        course_title="AI Research",
        subtitle="108 parsed lessons across 12 modules: mathematical foundations, neural networks from scratch, attention, RL, LLMs, LoRA, and distributed MLOps.",
        metrics=[
            ("12", "Modules"),
            (str(len(ordered)), "Lessons"),
            (str(upgraded_count), "Editorial Rewrites"),
            (str(total_diagrams), "SVG Diagrams"),
            (str(interactive_count), "Interactive Labs"),
        ],
        diagram_svg=hub_svg,
        groups=[{"title": "", "modules": hub_modules}],
        total_units=len(ordered),
    )
    with open(OUT_DIR / "index.html", "w", encoding="utf-8") as f:
        f.write(hub_html)

    print(f"AI Research: {len(ordered)} pages ({upgraded_count} rewrites), {total_diagrams} SVG diagrams, {interactive_count} interactive pages.")


if __name__ == "__main__":
    main()
