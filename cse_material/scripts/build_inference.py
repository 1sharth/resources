#!/usr/bin/env python3
"""Compile Inference Engineering (226 lessons, 10 spaces, 32 modules) into local branded HTML."""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path("/mnt/NewVolume/projects/avg_programmer/cse_material")
sys.path.insert(0, str(ROOT / "scripts"))

from track_builder import convert_markdown, render_hub_html, render_page_html

OUT_DIR = ROOT / "inference"
PAGES_DIR = OUT_DIR / "pages"
DATA_OUT_DIR = OUT_DIR / "data"

INF_UPGRADES: dict[str, str] = {
    "07-03": """# Continuous Batching (Iteration-Level Scheduling)

Static (request-level) batching waits for **every** sequence in a batch to hit `<EOS>` before returning answers or admitting newly arrived requests. In a batch of 8 prompts where 7 finish at 50 output tokens and 1 rambles to 1,200 tokens, **7/8 of the GPU's batch slots sit idle** for 95% of the decode run—burning memory bandwidth and inflating queue latency for every waiting caller.

Yu et al. (*Orca*, OSDI 2022) replaced request-level batching with **iteration-level (continuous) batching**, scheduling at the boundary of every single forward pass (`1` decode step ≈ 10–30 ms).

```mermaid
flowchart LR
    accTitle: Iteration-level continuous batching freeing finished slots immediately
    accDescr: As soon as sequence A emits EOS at step t, sequence D from the waiting queue enters slot 1 at step t+1 without waiting for sequence B.
    StepT[Step t: Batch slots A, B, C] -->|A emits EOS| Free[Free Slot 1 Immediately]
    Queue[(Waiting Queue: D, E)] -->|Admit D at Step t+1| StepT1[Step t+1: Batch slots D, B, C]
```

## Why transformers make iteration-level batching possible

1. **Same weights, independent tokens:** At decode step `t`, every active sequence executes the exact same linear projections (`Q, K, V, O, MLP`), regardless of how many tokens it already generated.
2. **Only attention depends on sequence history:** Wrapping attention in ragged/paged kernels (`PagedAttention` / `FlashInfer`) lets sequences of length 14, 392, and 2,048 share one GEMM batch without zero-padding waste.
3. **2×–10× throughput gain:** Eliminating straggler padding and idle tail slots keeps batch size saturated at the GPU's HBM/compute sweet spot.

## Useful References

- [Yu et al. — Orca: A Distributed Serving System for Transformer-Based Generative Models (OSDI 2022)](https://www.usenix.org/conference/osdi22/presentation/yu)
- [[08-03|PagedAttention]]
- [[10-02|Chunked Prefill & Choosing the Chunk Size]]
""",

    "08-03": """# PagedAttention & Block-Level KV Management

Before vLLM (Kwon et al., SOSP 2023), LLM serving engines allocated a contiguous VRAM buffer of size `max_model_len` per request up front. Because actual output lengths are unknown at admission, internal fragmentation and over-reservation wasted **60%–80% of KV memory**—capping batch size artificially and stalling throughput.

**PagedAttention** applies OS virtual memory directly to attention keys and values: split KV memory into fixed physical blocks (typically **16 tokens per block**), and maintain a lightweight **Block Table** per sequence mapping logical token blocks to non-contiguous physical GPU blocks.

```mermaid
flowchart LR
    accTitle: PagedAttention virtual block table mapping and copy-on-write sharing
    accDescr: Two sequences sharing a system prompt reference the same physical KV block until divergence triggers copy-on-write.
    Req1[Sequence 1 Logical Blocks] --> BT1[Block Table 1]
    Req2[Sequence 2 Logical Blocks] --> BT2[Block Table 2]
    BT1 --> P0[Physical Block 0: Shared Prefix]
    BT2 -.->|CoW Refcount=2| P0
    BT1 --> P3[Physical Block 3]
    BT2 --> P7[Physical Block 7]
```

## Three production wins beyond fragmentation

- **Near-zero internal waste:** At most `block_size - 1` tokens (~15 tokens) wasted per active request instead of thousands.
- **Prefix caching (Automatic Prefix Caching / RadixAttention):** Requests sharing long system prompts or few-shot documents hash block contents and reuse identical physical KV blocks across turns—skipping redundant prefill compute.
- **Preemption without deadlock:** When concurrent sequences outgrow VRAM mid-decode, the scheduler evicts or swaps a victim sequence's blocks cleanly to CPU host RAM and resumes later.

:::interactive name="KVCacheBudget"
:::

## Useful References

- [Kwon et al. — Efficient Memory Management for LLM Serving with PagedAttention (SOSP 2023)](https://arxiv.org/abs/2309.06180)
""",

    "10-02": """# Chunked Prefill & Avoiding Decode Stalls

Running continuous batching naively introduces a subtle tail-latency killer: **prefill–decode interference**. Admitting one new 8,192-token prompt into the GPU ties up Tensor Cores for 400–800 ms while executing that single prefill pass—freezing **every active decode user** and spiking Inter-Token Latency (**ITL** / TPOT) into multi-hundred-millisecond stutters.

Agrawal et al. (*Sarathi-Serve*, OSDI 2024) solved this by slicing long prefills into bounded **chunks** (e.g., 512 tokens per scheduler iteration) and **piggybacking active decode tokens** into the exact same forward pass:

```mermaid
flowchart LR
    accTitle: Chunked prefill piggybacked with active decode tokens in one forward pass
    accDescr: An 8K prompt splits into 512-token chunks so every batch mixes bounded prefill compute with latency-sensitive decode steps.
    P[8K Prompt] -->|Slice 512 tok/step| Chunk[Chunk k: 512 tokens]
    Dec[Active Decodes: 32 tokens] --> Mix[Hybrid Batch: 544 tokens]
    Chunk --> Mix
    Mix -->|Bounded ~25ms step| GPU[GPU Compute + Bandwidth Balanced]
```

## Why hybrid batches improve *both* TTFT and ITL

- **Decode stalls vanish:** Capping total tokens per iteration (e.g., `max_num_batched_tokens = 512` or `1024`) bounds step time so decode users never pause for a massive prompt.
- **Free arithmetic intensity for decode weights:** Decode tokens are memory-bandwidth bound (loading weights for 1 token/seq); piggybacking prefill chunks turns those weight loads into dense GEMMs that amortize weight reads across 512+ tokens nearly for free.
""",

    "12-07": """# Compute-Bound vs. Memory-Bound & the Roofline Model

Every GPU kernel hits one of two physical ceilings on the **Roofline Model** (Williams et al., 2009): peak **compute FLOP/s** (Tensor Cores) or peak **HBM memory bandwidth** (bytes/s). The ratio separating them is the hardware's **arithmetic intensity ridge point**:

```text title="H100 SXM5 BF16 ridge point"
Peak BF16 Tensor Core ≈ 989 TFLOP/s
Peak HBM3 Bandwidth   ≈ 3.35 TB/s
Ridge Point = 989e12 / 3.35e12 ≈ 295 FLOPs / byte
```

Any operation doing **fewer than ~295 FLOPs per byte moved from HBM** sits on the sloped left side of the roofline: Tensor Cores stall idle waiting on HBM memory transfers.

```mermaid
flowchart LR
    accTitle: Prefill compute-bound regime vs Decode memory-bandwidth-bound regime
    accDescr: Large-batch GEMMs exceed the ridge point and saturate compute; single-token decode has arithmetic intensity near 1 FLOP/byte and stalls on HBM bandwidth.
    Op[Matmul Operation] --> AI{Arithmetic Intensity FLOPs / Byte}
    AI -->|Prefill / Large Batch > 295| Comp[Compute-Bound: Tensor Core Saturated]
    AI -.->|Decode Batch=1 ≈ 1–2| Mem[Memory-Bandwidth-Bound: HBM Stalled]
```

## Why LLM prefill and decode behave like two different workloads

- **Prefill (`seq_len = 2,048`):** Multiplies `[2048, d]` by `[d, d]`, reusing every loaded weight across 2,048 tokens (`AI ≫ 295`). Compute-bound—doubling batch size doubles latency.
- **Decode (`batch = 1`, `1` token):** Multiplies `[1, d]` by `[d, d]`—loading all weights (and the full KV cache) to produce **1 token** (`AI ≈ 1` FLOP/byte in FP16). Memory-bandwidth bound—adding up to ~100–200 concurrent decode tokens in a batch yields nearly **zero extra step latency** until reaching the roofline ridge!

## Useful References

- [[03-04|Build a KV Cache]]
- [[14-03|FlashAttention]]
""",

    "14-03": """# FlashAttention: IO-Aware Tiling Across HBM & SRAM

Standard scaled dot-product attention writes the full `N × N` score matrix `S = QK^T` and `P = softmax(S)` out to slow GPU **HBM** (~3 TB/s), only to read them straight back for `PV`. At `N = 16,384`, HBM transfers dominate runtime while SRAM (~20+ TB/s on-chip) sits underused.

Tri Dao et al. (*FlashAttention*, NeurIPS 2022; *FlashAttention-2*, 2023) fused all three steps into a single tiled SRAM kernel that never materializes the `N × N` matrix in HBM.

```mermaid
flowchart LR
    accTitle: FlashAttention SRAM tiling and online softmax rescaling
    accDescr: Tiles of Q, K, and V stream from HBM into on-chip SRAM where online softmax accumulates exact output without writing N×N intermediates.
    HBM[(HBM: Q, K, V)] -->|Load B_r × B_c tiles| SRAM[On-Chip SRAM]
    SRAM --> Soft[Online Softmax: track max m_i & sum l_i]
    Soft --> Write[Write final O block to HBM]
```

## Online softmax makes tiling mathematically exact

Softmax normally requires two passes over a row: one to find the row maximum `m` (for numerical stability) and sum `l = Σ exp(x - m)`, then a second to normalize. FlashAttention computes streaming partial blocks, tracking running `(m_new, l_new)` and rescaling previously accumulated `O` blocks by `exp(m_old - m_new)`—producing exact attention in **one HBM pass** with `O(N)` memory instead of `O(N^2)`.
""",

    "16-08": """# Speculative Decoding: Turning Memory Bandwidth Into Speedup

Because single-request decode sits far below the GPU roofline (`AI ≈ 1`), verifying `γ = 4–5` candidate tokens in parallel costs almost the exact same latency as verifying `1` token. **Speculative decoding** (Leviathan et al., 2023) pairs a fast draft mechanism (smaller draft model, EAGLE head, or n-gram lookup) with exact rejection sampling against the target model.

```mermaid
flowchart LR
    accTitle: Speculative decoding draft-and-verify step
    accDescr: Draft proposes γ tokens cheaply; Target scores all γ+1 positions in parallel and accepts matching prefix losslessly.
    Draft[Draft Model / EAGLE Head] -->|Propose γ tokens| Ver[Target Model: 1 Parallel Pass]
    Ver -->|Match prefix + 1 bonus token| Out[Emit 1..γ+1 Exact Tokens]
```

:::interactive name="SpeculativeDecoding"
:::

## When speculative decoding loses

Speculative decoding **only wins when the GPU is memory-bandwidth bound** (low-to-medium batch size). At very high concurrent batch sizes (`batch ≥ 128–256`), the target verifier is already compute-bound—verifying `γ × batch` tokens adds real compute time and can make speculative decoding *slower* than standard decode.
""",

    "18-03": """# Tensor Parallelism (Megatron-LM Column/Row Splits)

When a model's weights exceed one GPU's VRAM (e.g., 70B FP16 = 140 GB > 80 GB H100) or single-GPU decode latency exceeds the TPOT budget, **Tensor Parallelism (TP)** splits each individual layer's matrices across `N` GPUs connected over high-bandwidth NVLink.

Using Shoeybi et al.'s **Megatron-LM** pattern, pairing a **column-parallel** linear layer with a **row-parallel** linear layer eliminates intermediate synchronization inside each MLP and Attention block:

```mermaid
flowchart LR
    accTitle: Megatron-LM Column-Parallel then Row-Parallel tensor split
    accDescr: Input broadcasts to column-sharded first projection, applies activation locally without sync, then row-sharded second projection sums via one AllReduce.
    X[Broadcast Input X] --> C1[GPU 0: Column Shard A1]
    X --> C2[GPU 1: Column Shard A2]
    C1 -->|Local GeLU/SiLU| R1[GPU 0: Row Shard B1]
    C2 -->|Local GeLU/SiLU| R2[GPU 1: Row Shard B2]
    R1 --> AR[Single AllReduce Sum]
    R2 --> AR
```

## Communication budget: why TP stays inside one node

Every transformer layer incurs **two `AllReduce` collectives** (one after Attention `W_O`, one after MLP `W_down`) on the critical path of *every single generated token*. Across 80 layers, that is **160 synchronous AllReduces per token**. Intra-node NVLink (900 GB/s) handles this in microseconds; cross-node Ethernet/InfiniBand kills TPOT latency immediately—so use **TP inside a node**, and **Pipeline or Data/DP-Attention parallelism across nodes**.
""",

    "21-01": """# Prefill–Decode Disaggregation (Splitwise / DistServe)

Colocating prefill and decode on the same GPU pool creates an unavoidable scheduling conflict: prefill wants **huge compute-bound batches** to maximize throughput (optimizing TTFT), while decode wants **uninterrupted low-latency steps** over large KV caches (optimizing TPOT/ITL).

Systems like **DistServe** (OSDI 2024) and **Splitwise** (ISCA 2024) physically separate the cluster into two specialized pools connected over fast RDMA/NVLink:

```mermaid
flowchart LR
    accTitle: Disaggregated prefill and decode worker pools with KV transfer
    accDescr: Prefill pool processes input prompt compute-bound and streams KV cache blocks over RDMA to an independent decode pool.
    Req[Incoming Request] --> Pre[Prefill Pool: Compute-Optimized]
    Pre -->|Stream KV Cache via RDMA| Dec[Decode Pool: Bandwidth-Optimized]
    Dec -->|Stream Tokens| Client[Caller]
```

## Why disaggregation unlocks independent scaling

- **Independent parallelism per phase:** Run compute-heavy prefill with smaller TP / chunking, and run decode with larger KV memory pools or different quantization/parallelism tuned strictly for TPOT.
- **Zero cross-phase interference:** A burst of 64K-token prompts saturates the prefill queue without introducing a single millisecond of jitter into active decode streams.
- **Trade-off:** Transferring KV blocks (`2 × L × n_kv × d_head × N_prompt`) between pools requires fast RDMA/InfiniBand (`≥ 200–400 Gbps`) and careful overlap (transferring layer-by-layer during prefill) so KV transfer latency does not exceed prefill compute savings.
""",
}


def clean_inference_html(raw_html: str, valid_ids: set[str]) -> str:
    """Normalize Fanout's rendered React HTML into clean reader.css markup."""
    s = raw_html.strip()
    if s.startswith("<div>"):
        s = s[5:]
    if s.endswith("</div>"):
        s = s[:-6]
    s = re.sub(r'^<article[^>]*>', "", s)
    s = re.sub(r"</article>$", "", s)
    s = re.sub(r'<div class="orientation-chapter-content">', "<div>", s, count=1)

    # Rewrite internal curriculum links to local pages
    def repl_href(m: re.Match) -> str:
        target = m.group(1)
        if target in valid_ids:
            return f'href="{target}.html"'
        return f'href="https://fanout.sh/inference-eng/curriculum/{target}" target="_blank" rel="noopener noreferrer"'

    s = re.sub(r'href="/inference-eng/curriculum/([a-zA-Z0-9_-]+)(?:#[^"]*)?"', repl_href, s)
    s = re.sub(r'href="/inference-eng/curriculum(?:#[^"]*)?"', 'href="../index.html"', s)
    s = re.sub(r'href="(/[^"]+)"', r'href="https://fanout.sh\1" target="_blank" rel="noopener noreferrer"', s)

    # Normalize code panel copy button so reader-ui.js handles it
    s = re.sub(
        r'<button[^>]*class="[^"]*ga-btn[^"]*"[^>]*>.*?</button>',
        '<button type="button" class="copy-btn">Copy</button>',
        s,
        flags=re.S,
    )
    # Remove any dead icon font tags
    s = re.sub(r'<i class="ph[^"]*"[^>]*></i>', "", s)
    return s


def main():
    PAGES_DIR.mkdir(parents=True, exist_ok=True)
    DATA_OUT_DIR.mkdir(parents=True, exist_ok=True)

    with open(ROOT / "data/content-index.json", encoding="utf-8") as f:
        idx = json.load(f)
    inf_course = next(c for c in idx["courses"] if c["id"] == "inference")

    with open(ROOT / "data/raw/fanout_inference_part1.json", encoding="utf-8") as f:
        raw_pages = json.load(f)["pages"]
    with open(ROOT / "data/raw/fanout_inference_part2.json", encoding="utf-8") as f:
        raw_pages.update(json.load(f)["pages"])

    ordered = []
    for sp in inf_course["spaces"]:
        sp_lbl = f"Space {sp['number']} · {sp['title']}"
        for m in sp["modules"]:
            for l in m["lessons"]:
                ordered.append((sp_lbl, m, l))

    valid_ids = {l["id"] for _, _, l in ordered}
    page_titles = {l["id"]: l["title"] for _, _, l in ordered}

    nav_groups = [
        {
            "number": sp["number"],
            "title": sp["title"],
            "modules": [
                {
                    "number": m["number"],
                    "title": m["title"],
                    "units": [{"slug": l["id"], "title": l["title"]} for l in m["lessons"]],
                }
                for m in sp["modules"]
            ],
        }
        for sp in inf_course["spaces"]
    ]
    with open(DATA_OUT_DIR / "nav.js", "w", encoding="utf-8") as f:
        f.write("window.COURSE_NAV = ")
        json.dump({"title": "Inference Engineering", "groups": nav_groups}, f, separators=(",", ":"), ensure_ascii=False)
        f.write(";\n")

    hub_groups = []
    total_diagrams = 0
    upgraded_count = 0
    interactive_count = 0

    for sp in inf_course["spaces"]:
        sp_lbl = f"Space {sp['number']} · {sp['title']}"
        sp_modules = []
        for m in sp["modules"]:
            m_units = []
            for l in m["lessons"]:
                lid = l["id"]
                pos = next(i for i, it in enumerate(ordered) if it[2]["id"] == lid)
                prev_u = (ordered[pos - 1][2]["id"], ordered[pos - 1][2]["title"]) if pos > 0 else None
                next_u = (ordered[pos + 1][2]["id"], ordered[pos + 1][2]["title"]) if pos + 1 < len(ordered) else None

                is_up = lid in INF_UPGRADES
                if is_up:
                    upgraded_count += 1
                    body_html, d_cnt = convert_markdown(lid, INF_UPGRADES[lid], valid_ids, page_titles)
                    wc = len(re.sub(r"```.*?```", "", INF_UPGRADES[lid], flags=re.S).split())
                else:
                    body_html = clean_inference_html(raw_pages.get(lid, ""), valid_ids)
                    d_cnt = len(re.findall(r"<svg\b", body_html))
                    wc = len(re.sub(r"<[^>]+>", " ", body_html).split())

                total_diagrams += d_cnt
                has_int = 'data-interactive="' in body_html
                if has_int:
                    interactive_count += 1

                p_html = render_page_html(
                    course_id="inference",
                    course_title="Inference Engineering",
                    slug=lid,
                    title=l["title"],
                    page_type="synthesis" if is_up else "lesson",
                    group_label=sp_lbl,
                    mod_label=f"{m['number']} {m['title']}",
                    word_count=wc,
                    body_html=body_html,
                    diagram_count=d_cnt,
                    prev_unit=prev_u,
                    next_unit=next_u,
                    has_interactive=has_int,
                    is_upgraded=is_up,
                    extra_pills=[l.get("code", lid)],
                )
                with open(PAGES_DIR / f"{lid}.html", "w", encoding="utf-8") as f:
                    f.write(p_html)

                m_units.append({
                    "code": l.get("code") or lid,
                    "slug": lid,
                    "title": l["title"],
                    "badge": l.get("access", "pro"),
                    "upgraded": is_up,
                })
            sp_modules.append({
                "number": m["number"],
                "title": m["title"],
                "description": m.get("orientation", ""),
                "units": m_units,
            })
        hub_groups.append({"title": sp_lbl, "modules": sp_modules})

    hub_svg = (
        '<svg viewBox="0 0 920 145" style="width:100%;height:auto;display:block" role="img" aria-label="Inference Engineering 10-space progression">'
        '<defs><marker id="inf-s" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0.5L6.5 3.5L0 6.5Z" fill="var(--text-primary)"/></marker></defs>'
        '<line x1="182" y1="68" x2="218" y2="68" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#inf-s)"/>'
        '<line x1="398" y1="68" x2="434" y2="68" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#inf-s)"/>'
        '<line x1="636" y1="68" x2="672" y2="68" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#inf-s)"/>'
        '<rect x="18" y="34" width="164" height="68" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/>'
        '<text x="100" y="60" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">Spaces 1–3 · Core</text>'
        '<text x="100" y="79" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10.5">Prefill · Decode · KV</text>'
        '<rect x="220" y="34" width="178" height="68" rx="5" fill="var(--accent-tint)" stroke="var(--accent)" stroke-width="1.3"/>'
        '<text x="309" y="60" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">Spaces 4–5 · Serving</text>'
        '<text x="309" y="79" text-anchor="middle" fill="var(--accent)" font-family="var(--font-mono)" font-size="10.5">Batching · Paged · Quant</text>'
        '<rect x="436" y="34" width="200" height="68" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/>'
        '<text x="536" y="60" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">Spaces 6–7 · Kernels &amp; Dist</text>'
        '<text x="536" y="79" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10.5">FlashAttn · Triton · TP/PD</text>'
        '<rect x="674" y="34" width="228" height="68" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/>'
        '<text x="788" y="60" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">Spaces 8–10 · Production</text>'
        '<text x="788" y="79" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10.5">Routing · Engine · Capstone</text>'
        '</svg>'
    )

    hub_html = render_hub_html(
        course_id="inference",
        course_title="Inference Engineering",
        subtitle="226 parsed lessons across 10 spaces and 32 modules: transformer arithmetic, continuous batching, PagedAttention, FlashAttention, speculative decoding, TP, and PD disaggregation.",
        metrics=[
            ("10", "Spaces"),
            ("32", "Modules"),
            (str(len(ordered)), "Lessons"),
            (str(upgraded_count), "Editorial Rewrites"),
            (str(total_diagrams), "SVG Diagrams"),
        ],
        diagram_svg=hub_svg,
        groups=hub_groups,
        total_units=len(ordered),
    )
    with open(OUT_DIR / "index.html", "w", encoding="utf-8") as f:
        f.write(hub_html)

    print(f"Inference Engineering: {len(ordered)} pages ({upgraded_count} rewrites), {total_diagrams} SVG diagrams, {interactive_count} interactive pages.")


if __name__ == "__main__":
    main()
