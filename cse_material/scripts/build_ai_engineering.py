#!/usr/bin/env python3
"""Compile AI Engineering (43 lessons, 9 modules) into local branded HTML with diagrams, interactive labs, and editorial rewrites."""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path("/mnt/NewVolume/projects/avg_programmer/cse_material")
sys.path.insert(0, str(ROOT / "scripts"))

from ae_video_chapters import AE_VIDEO_CHAPTERS
from track_builder import convert_markdown, render_hub_html, render_page_html

OUT_DIR = ROOT / "ai-engineering"
PAGES_DIR = OUT_DIR / "pages"
DATA_OUT_DIR = OUT_DIR / "data"

AE_UPGRADES: dict[str, str] = {
    "llms-and-rag": """# Retrieval-augmented generation (Hybrid + Contextual Retrieval)

Naive RAG—chunking documents into fixed 500-token slices, embedding them, and retrieving the top-$k$ cosine matches—fails reliably on two real-world queries: exact identifiers (error codes, SKUs, policy clause numbers) and chunks whose meaning depends on surrounding context ("the annual plan limit is 14 days" stripped of the product header).

Anthropic's *Contextual Retrieval* engineering report demonstrated that combining **contextualized chunk headers**, **BM25 lexical search**, **dense embeddings**, and **reranking** cut top-20 retrieval failure rates by **49%** (and **67%** when paired with reranking).

```mermaid
flowchart LR
    accTitle: Hybrid RAG retrieval and reranking pipeline
    accDescr: Queries run against both dense vector and BM25 lexical indexes, fuse via RRF, and pass top candidates to a cross-encoder reranker.
    Q[User Query] --> Dense[Dense Vector Index: Semantic]
    Q --> BM25[BM25 Lexical Index: Exact Terms]
    Dense --> RRF[Reciprocal Rank Fusion]
    BM25 --> RRF
    RRF --> Rerank[Cross-Encoder Reranker]
    Rerank --> Prompt[Bounded Context + Citations]
```

## Separate retrieval failures from generation failures

When a RAG system hallucinates, inspect the retrieved chunks *before* editing the system prompt:

- **Retrieval miss (recall problem):** The ground-truth clause never appeared in the top-`k` candidates. Fix chunking boundaries, prepend document/section breadcrumbs (`"Product: Pro Plan > Refunds > "` before embedding), or fuse BM25 + dense scores via Reciprocal Rank Fusion (`1 / (k + rank)`).
- **Context poisoning / ordering problem:** The clause was retrieved at rank 14, buried in irrelevant boilerplate ("lost in the middle"). Add a cross-encoder reranker over the top 50 candidates and pass only the top 5–8 chunks.
- **Generation drift (faithfulness problem):** The ground-truth clause was in the prompt, yet the model ignored an exception ("unless usage exceeds 100 GB"). Enforce structured citations (`claim + chunk_id`) and evaluate groundedness separately from retrieval recall.

:::interactive name="RagFusionSimulator"
:::

## Useful References

- [Anthropic — Introducing Contextual Retrieval](https://www.anthropic.com/news/contextual-retrieval)
- [Jason Liu — Systematically Improving RAG Applications](https://jxnl.co/writing/2024/02/28/levels-of-complexity-rag-applications/)
""",

    "ai-agents": """# AI agents and bounded workflow loops

In *"Building Effective Agents"*, Anthropic draws the sharpest architectural boundary in applied AI: **workflows** (LLMs orchestrated through predefined code paths) vs. **agents** (LLMs dynamically directing their own tool calls and control flow in a loop). Most production systems fail when teams deploy an autonomous loop where a deterministic workflow—or a single augmented call—would be faster, cheaper, and debuggable.

```mermaid
flowchart LR
    accTitle: Agent feedback loop with tool execution and termination guards
    accDescr: Model inspects state, selects a tool call, executes against environment, observes output, and stops on completion or budget limit.
    State[Task + Context Window] --> Model[LLM Reasoner]
    Model -->|tool_call| Guard{Policy & Budget Guard}
    Guard -->|allowed| Tool[Execute Tool / Sandbox]
    Tool -->|observation| State
    Guard -.->|max_steps or done| Out[Verified Final Output]
```

## Five composable patterns before full autonomy

1. **Prompt chaining:** Sequential steps with deterministic programmatic checks between calls (e.g., draft outline → verify schema → expand sections).
2. **Routing:** Classify incoming intent once and dispatch to specialized prompts/models (cheap model for FAQ, frontier model for refund exceptions).
3. **Parallelization (sectioning & voting):** Split independent subtasks across concurrent calls, or run redundant guardrails in parallel with generation.
4. **Orchestrator–workers:** A planner model decomposes a dynamic task (e.g., multi-file code edit) and delegates bounded sub-calls to worker models.
5. **Evaluator–optimizer:** Separate generation from critique in a bounded retry loop using explicit pass/fail rubrics.

## Production invariants for tool-using agents

- **Separate read tools from mutating tools:** Require explicit human confirmation or dry-run diffs before irreversible mutations (refunds, deletes, prod deploys).
- **Cap step budgets and token ceilings:** Every agent loop must enforce `max_turns`, `max_tool_calls`, and per-tool timeouts so a confused model cannot spin up unbounded API spend.
- **Invest in tool interfaces (ACI — Agent–Computer Interface):** Clear parameter schemas, enum constraints, and actionable error strings matter more than clever persona prompting.

## Useful References

- [Anthropic — Building Effective Agents](https://www.anthropic.com/engineering/building-effective-agents)
- [Lilian Weng — LLM Powered Autonomous Agents](https://lilianweng.github.io/posts/2023-06-23-agent/)
""",

    "context-engineering": """# Context engineering

Prompt engineering focuses on phrasing a single instruction; **context engineering** treats the model's entire active token window as scarce working memory—curating system rules, retrieved facts, conversation state, and tool schemas so the model has the *minimum high-signal token set* needed for the next step.

```mermaid
flowchart LR
    accTitle: Context window allocation and prefix cache boundary
    accDescr: Static instructions and tool definitions sit at the prefix for KV-cache hits, while dynamic retrieval and recent turns sit at the tail.
    Sys[Static System Rules + Tools: KV Cached] --> Mem[Structured Memory / Summary]
    Mem --> RAG[Dynamic Retrieved Chunks]
    RAG --> Turns[Recent Tool Observations & User Turn]
```

## Four levers that govern long-horizon agent quality

1. **Prefix stability for KV-cache reuse:** Put immutable system prompts and tool schemas first; never inject dynamic timestamps or per-request IDs at token index 0, or you bust prefix caches across every turn.
2. **Compaction over raw history:** When multi-turn tool outputs bloat the window, summarize resolved tool traces into compact state checkpoints while keeping recent observations verbatim.
3. **Just-in-time retrieval:** Pass file paths, IDs, or lightweight indexes rather than pre-stuffing 80 KB of raw logs "just in case."
4. **Tool-output hygiene:** Truncate verbose JSON/HTML tool results cleanly and return structured error diagnostics instead of stack dumps.

## Useful References

- [Anthropic — Effective Context Engineering for AI Agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
""",

    "model-context-protocol": """# Model Context Protocol (MCP)

Before MCP, connecting `M` AI applications to `N` external systems (GitHub, Postgres, Slack, local filesystems) required `M × N` bespoke glue integrations. **Model Context Protocol (MCP)** standardizes that boundary over JSON-RPC 2.0: a **Host** (IDE/agent app) runs **Clients** that connect 1:1 to **Servers** exposing capability primitives.

```mermaid
flowchart LR
    accTitle: MCP Host, Client, and Server capability architecture
    accDescr: Host manages MCP clients connected over stdio or Streamable HTTP to external tool, resource, and prompt servers.
    Host[AI Host App] --> C1[MCP Client 1]
    Host --> C2[MCP Client 2]
    C1 -->|stdio / local| S1[Filesystem / Git Server]
    C2 -->|Streamable HTTP| S2[Remote API / DB Server]
```

## Three server primitives

- **Tools (model-controlled):** Executable actions with typed JSON Schema inputs (e.g., `query_db`, `create_issue`). Treat every write tool as an untrusted privilege boundary.
- **Resources (application-controlled):** Read-only contextual data addressed by URI (`file://`, `postgres://schema`) attached by the host before inference.
- **Prompts (user-controlled):** Reusable parameterized workflow templates surfaced explicitly in host UI slash commands.

## Security & operational boundaries

- Never pass raw user strings straight into SQL or shell inside an MCP server; enforce parameterized queries and path-prefix sandboxes.
- Keep tool schemas concise and non-overlapping—dumping 80 verbose tool definitions into context degrades tool-selection accuracy and burns prefix tokens.
""",

    "kv-cache": """# KV cache and memory-bandwidth bottlenecks

During autoregressive decoding, generating token `t` needs Key (`K`) and Value (`V`) projections from every single prior token `1 … t-1` across every layer. Recomputing past projections from raw prompt tokens at every step would turn generating `T` tokens into quadratic `O(T^2)` forward compute—making long chats crawl within seconds.

Caching each layer's past `K` and `V` tensors inside GPU HBM eliminates redundant prefix math (`O(T)` per step), flipping decode cleanly from a **compute-bound** phase during prefill into a **memory-bandwidth-bound** streaming loop during generation.

```mermaid
flowchart LR
    accTitle: Prefill compute-bound pass vs Decode memory-bandwidth-bound KV read
    accDescr: Prefill computes all prompt KV pairs in parallel; each decode step streams the entire KV cache from HBM to compute one token.
    Prompt[Prompt Tokens] -->|Parallel GEMM: Compute-bound| Prefill[Write K/V Cache]
    Prefill --> Loop[Decode Step t]
    Loop -->|Stream Weights + Past KV from HBM| Attn[Compute 1 Token]
    Attn -->|Append K_t, V_t| Prefill
```

## Exact KV cache sizing formula

For `L` transformer layers, `n_kv` key-value heads (reduced via GQA/MQA), per-head dimension `d_head`, and `b` bytes per element (`2` for FP16/BF16, `1` for FP8):

```text title="KV cache bytes per token"
bytes_per_token = 2 × L × n_kv × d_head × b
```

Notice the multiplier `2` (one tensor for `K`, one for `V`). For Llama 3 8B (`L = 32`, `n_kv = 8` via GQA, `d_head = 128`, `b = 2`), each cached token takes `2 × 32 × 8 × 128 × 2 = 131 KB`. A 100k-token context window therefore consumes `~13.1 GB` of VRAM **for a single user**, before batching!

:::note
Switching from Multi-Head Attention (`32` KV heads) to Grouped-Query Attention (`8` KV heads) shrinks KV memory and per-token HBM streaming bandwidth **4×**, directly multiplying concurrent serving batch size inside the same GPU.
:::

:::interactive name="KVCacheBudget"
:::

## Useful References

- [Pope et al. — Efficiently Scaling Transformer Inference](https://arxiv.org/abs/2211.05102)
- [PagedAttention (vLLM)](paged-attention.html)
""",

    "paged-attention": """# PagedAttention (vLLM)

Static KV cache allocation reserves contiguous VRAM for the model's `max_seq_len` (e.g., 32,768 tokens) for every active request—even when most prompts finish after 400 tokens. In Kwon et al.'s *vLLM / PagedAttention* paper (SOSP 2023), internal fragmentation, external fragmentation, and reserved future slots wasted **60%–80% of KV memory** in naive serving engines.

```mermaid
flowchart LR
    accTitle: Logical token sequence mapped via Block Table to non-contiguous physical KV blocks
    accDescr: Virtual-memory-style paging eliminates pre-reservation waste and enables copy-on-write prefix sharing.
    SeqA[Request A Logical Tokens] --> BT_A[Block Table A]
    SeqB[Request B Shared Prefix] --> BT_B[Block Table B]
    BT_A -->|Page 0| P0[Physical Block 0: Shared System Prompt]
    BT_B -->|Page 0 CoW| P0
    BT_A -->|Page 1| P4[Physical Block 4]
    BT_B -->|Page 1| P2[Physical Block 2]
```

## How OS virtual memory solves GPU serving fragmentation

1. **Fixed-size KV blocks:** Partition VRAM into fixed blocks (e.g., 16 tokens per block). Requests allocate blocks on demand as tokens arrive, capping internal waste to less than one block per sequence.
2. **Non-contiguous physical storage:** A lightweight per-request **Block Table** maps logical token positions to arbitrary physical blocks—eliminating contiguous allocation failures.
3. **Copy-on-Write (CoW) prefix sharing:** Multiple requests sharing a system prompt or parallel beam-search branches point to the *same* physical blocks with reference counts, duplicating a block only when a sequence diverges and writes.

:::interactive name="KVCacheBudget"
:::

## Useful References

- [Kwon et al. — Efficient Memory Management for Large Language Model Serving with PagedAttention (SOSP 2023)](https://arxiv.org/abs/2309.06180)
""",

    "flash-attention": """# FlashAttention: IO-aware tiled attention

Standard self-attention materializes the full `N × N` attention score matrix `S = QK^T` and probability matrix `P = softmax(S)` inside slow GPU **HBM** (High Bandwidth Memory), reading and writing `O(N^2)` bytes between SRAM and HBM. At `N = 32,768`, `S` alone consumes gigabytes of bandwidth and stalls Tensor Cores waiting on memory transfers.

Tri Dao et al. (*FlashAttention*, NeurIPS 2022 / *FlashAttention-2*, 2023) fused `QK^T`, softmax, and `PV` into a single CUDA kernel that never writes the `N × N` matrix to HBM.

```mermaid
flowchart LR
    accTitle: FlashAttention tiling between HBM and on-chip SRAM
    accDescr: Q, K, and V tiles load into fast SRAM where online softmax accumulates output without materializing N×N matrices in HBM.
    HBM[(GPU HBM: Q, K, V)] -->|Load small B_r × B_c tiles| SRAM[On-Chip SRAM]
    SRAM --> Softmax[Online Softmax Rescaling]
    Softmax --> Acc[Accumulate O tile]
    Acc -->|Write final O only| HBM
```

## Two pillars that make tiling exact

1. **Online softmax:** Standard softmax needs the global row maximum `m` and denominator `l` across all columns before dividing. FlashAttention tracks running `(m_i, l_i)` per tile and rescales partial outputs whenever a new tile increases the row max—producing **mathematically exact** attention in one pass.
2. **Activation recomputation on backward pass:** Instead of saving `O(N^2)` attention weights for backprop, FlashAttention saves only `(O, m, l)` (`O(N)` memory) and recomputes tiles quickly in SRAM during the backward pass, trading negligible compute for **10×–20× HBM memory savings** and **2×–4× wall-clock speedups**.
""",

    "speculative-decoding": """# Speculative decoding

Autoregressive LLM decoding is **memory-bandwidth bound**: generating 1 token on an 70B model transfers ~140 GB of weights from HBM per step while leaving GPU Tensor Cores mostly idle. Verification, however, is **parallelizable**: evaluating `γ + 1` candidate tokens in one forward pass costs almost the exact same wall-clock time as generating 1 token.

Leviathan et al. (*Fast Inference from Transformers via Speculative Decoding*, ICML 2023) exploited this asymmetry:

```mermaid
flowchart LR
    accTitle: Speculative decoding draft-and-verify loop
    accDescr: Small draft model generates γ tokens sequentially; large target model scores all γ+1 positions in one parallel pass.
    Draft[Small Draft Model] -->|γ fast sequential steps| Cand[Candidate Tokens t1..tγ]
    Cand --> Target[Large Target Model: 1 Parallel Pass]
    Target -->|Rejection Sampling| Accept[Accept Prefix + 1 Corrected/Bonus Token]
```

## Exact distribution preservation (lossless)

Speculative decoding is **not** an approximation—through modified rejection sampling, the output distribution matches the standalone target model identically:

- For each drafted token `x_i`, accept it if `p_target(x_i) >= p_draft(x_i)`.
- Otherwise accept with probability `p_target(x_i) / p_draft(x_i)`; on the first rejection, resample from the adjusted residual distribution `norm(max(0, p_target - p_draft))` and discard remaining draft tokens.
- If all `γ` tokens pass, the target model's final logit also yields 1 extra bonus token (`γ + 1` tokens in one verifier pass).

:::interactive name="SpeculativeDecoding"
:::
""",

    "llm-text-generation": """# Sampling: temperature, top-k, and top-p

A transformer's final linear head outputs raw unnormalized scores (**logits** `z`) over the vocabulary (`|V| ≈ 32k–128k`). How those logits map to the next token controls factual precision vs. diversity.

```mermaid
flowchart LR
    accTitle: Token decoding pipeline from logits to sampled token
    accDescr: Logits divide by temperature, convert to probabilities via softmax, filter via top-k/top-p, and sample.
    Logits[Raw Logits z] -->|z / T| Temp[Temperature Scaling]
    Temp -->|Softmax| Probs[Probability Distribution]
    Probs -->|Keep k / cumulative p| Filter[Top-k & Top-p Nucleus]
    Filter --> Sample[Multinomial Sample]
```

- **Temperature (`T`):** Divides logits before softmax (`softmax(z / T)`). `T → 0` approaches greedy argmax (deterministic extraction, code, JSON); `T > 1` flattens peaks and raises rare-token probability.
- **Top-k:** Keeps only the `k` highest-probability tokens. Fixed `k` struggles when distributions switch between sharp (1 obvious next word) and flat (many valid continuations).
- **Top-p (Nucleus sampling, Holtzman et al.):** Keeps the smallest set of top tokens whose cumulative probability reaches `p` (e.g., `0.90`)—adapting dynamically to model confidence.

:::interactive name="TemperatureTopP"
:::
""",

    "choosing-the-right-db": """# Matching vector storage to your workload

Not every semantic search feature warrants standing up a distributed vector database cluster. Spinning up separate infrastructure before measuring vector cardinality, filter selectivity, update churn, and team ownership introduces distributed consistency bugs—keeping Postgres rows and vector payloads in sync across dual writes is one of the fastest ways to leak stale permissions.

```mermaid
flowchart LR
    accTitle: Vector storage selection decision path
    accDescr: Route small/relational workloads to pgvector, exact/sparse search to BM25, and billion-scale low-latency ANN to dedicated vector engines.
    Work[Retrieval Workload] --> Scale{Vectors < ~5–10M & Relational Joins?}
    Scale -->|Yes| PG[(Postgres + pgvector HNSW)]
    Scale -->|No: High QPS / Sharding| Dedicated[(Qdrant / Milvus / Turbopuffer)]
    Work -.->|Exact SKU / Code / Keyword| Lex[(OpenSearch / Tantivy BM25)]
```

## Decision matrix across real workloads

| Workload Shape | Best Fit | Why |
| --- | --- | --- |
| `< 5–10M` chunks + transactional joins + row-level ACLs | **Postgres (`pgvector` HNSW / `pgvectorscale`)** | Zero extra sync pipeline; atomic deletes and ACID permission joins |
| Exact identifiers, regex, logs, hybrid lexical | **BM25 (`OpenSearch` / `Elasticsearch` / `Tantivy`)** | Dense embeddings blur exact IDs; inverted indexes guarantee lexical recall |
| `50M–1B+` vectors, strict `<20 ms` p99, high write QPS | **Dedicated Engine (`Qdrant` / `Milvus` / `Turbopuffer`)** | Distributed shard routing, scalar payload pre-filters, and NVMe/object storage tiering |

:::misconception
Dual-writing document updates to Postgres and a separate vector service *without* transactional outbox sync creates phantom search results where deleted or ACL-revoked documents still leak in semantic top-k retrieval. Until scale forces sharding out of one node, Postgres + `pgvector` keeps permissions and vectors atomic.
:::

**Quick check:** A SaaS app indexes 2 million support tickets and must filter every search strictly by `org_id` and `ticket_status`. Which storage architecture avoids dual-write drift while meeting latency targets?

```answer
Postgres with `pgvector` (or `pgvectorscale` StreamingDiskANN): 2 million vectors fit cleanly in one primary + read replica, while relational `WHERE org_id = $1` joins stay strongly consistent without CDC/outbox lag.
```

## Useful References

- [Milvus Architecture Overview](milvus-db.html)
- [Jonathan Katz — pgvector HNSW Performance Notes](https://jkatz05.com/post/postgres/pgvector-hnsw-performance/)
""",

    "indexing-techniques---making-vector-search-scale": """# Vector indexing: HNSW vs. IVF-PQ

Exact nearest-neighbor search scans every `d`-dimensional vector (`O(N · d)`), saturating CPU and RAM bandwidth above a few hundred thousand embeddings. **Approximate Nearest Neighbor (ANN)** indexes trade tiny recall drops (`95%–99%`) for sub-10 ms queries across tens of millions of vectors.

```mermaid
flowchart LR
    accTitle: HNSW multi-layer navigable small world graph search
    accDescr: Search enters sparse top layer for coarse hops and descends to dense layer 0 for exact local refinement.
    Q[Query Vector] --> L2[Layer 2: Sparse Long-Range Hops]
    L2 --> L1[Layer 1: Regional Refinement]
    L1 --> L0[Layer 0: Dense Local Neighbors]
    L0 --> TopK[Top-k Candidates]
```

- **HNSW (Hierarchical Navigable Small World):** Builds layered proximity graphs. Searches start at sparse upper layers to jump across the embedding space in `O(log N)` hops, then refine greedily on Layer 0. High recall and fast reads, but memory-heavy because graph edges sit in RAM (`~1.5–2×` raw vector footprint).
- **IVF-PQ (Inverted File + Product Quantization):** Partitions space into `k` Voronoi centroids (`IVF`), probes only the nearest `nprobe` clusters, and compresses sub-vectors via codebook centroids (`PQ`). Cuts RAM usage **8×–32×** at the cost of lower recall unless reranked with full-precision vectors.
""",
}


def synthesize_video_lesson(lesson: dict) -> str:
    """Turn video-only metadata into a structured technical reading page."""
    title = lesson.get("title", "")
    summary = lesson.get("summary", "").strip()
    concepts = lesson.get("concepts") or []
    reading = lesson.get("reading") or []
    dur = lesson.get("durationSec")
    dur_str = f"{int(dur // 60)}m {int(dur % 60):02d}s" if dur else ""

    parts = [f"# {title}\n"]
    if summary:
        parts.append(summary + "\n")
    if dur_str:
        parts.append(f":::note\nCompanion video briefing duration: `{dur_str}`. Key architectural mechanisms and reference readings are distilled below.\n:::\n")
    if concepts:
        parts.append("## Core mechanisms & takeaways\n")
        for c in concepts:
            parts.append(f"- {c}")
        parts.append("")
    if reading:
        parts.append("## Primary references\n")
        for r in reading:
            parts.append(f"- [{r.get('n', r.get('u'))}]({r.get('u', '')})")
        parts.append("")
    return "\n".join(parts)


AE_DIAGRAMS: dict[str, tuple[str, str]] = {
    "what-ai-engineering-is": (
        "AI Engineering scope: model orchestration, evaluation, retrieval, and production reliability around pretrained models",
        '<svg class="diagram-svg" viewBox="0 0 740 150" role="img" aria-label="AI Engineering stack around foundation models"><defs><marker id="ae1-s" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0.5L6.5 3.5L0 6.5Z" fill="var(--text-primary)"/></marker></defs><rect x="20" y="42" width="150" height="58" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/><text x="95" y="68" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">Data &amp; Retrieval</text><text x="95" y="85" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10.5">Chunking · Hybrid Search</text><line x1="170" y1="71" x2="216" y2="71" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#ae1-s)"/><rect x="218" y="42" width="160" height="58" rx="5" fill="var(--accent-tint)" stroke="var(--accent)" stroke-width="1.3"/><text x="298" y="68" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">Context &amp; Tools</text><text x="298" y="85" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10.5">Prompt · MCP · Agents</text><line x1="378" y1="71" x2="424" y2="71" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#ae1-s)"/><rect x="426" y="42" width="135" height="58" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/><text x="493" y="68" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">Model Runtime</text><text x="493" y="85" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10.5">KV · Quant · Routing</text><line x1="561" y1="71" x2="604" y2="71" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#ae1-s)"/><rect x="606" y="42" width="114" height="58" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/><text x="663" y="68" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">Evals &amp; Guard</text><text x="663" y="85" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10.5">Latency · Faithfulness</text></svg>'
    ),
    "transformer-architecture": (
        "Decoder-only transformer block: RMSNorm, masked self-attention with residual stream, and gated MLP",
        '<svg class="diagram-svg" viewBox="0 0 740 155" role="img" aria-label="Decoder-only transformer layer dataflow"><defs><marker id="ae2-s" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0.5L6.5 3.5L0 6.5Z" fill="var(--text-primary)"/></marker><marker id="ae2-d" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0.5L6.5 3.5L0 6.5Z" fill="var(--accent)"/></marker></defs><rect x="20" y="48" width="110" height="52" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/><text x="75" y="78" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">Residual x</text><line x1="130" y1="74" x2="176" y2="74" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#ae2-s)"/><rect x="178" y="48" width="150" height="52" rx="5" fill="var(--accent-tint)" stroke="var(--accent)" stroke-width="1.3"/><text x="253" y="70" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">Norm + Attention</text><text x="253" y="87" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10.5">mixes across positions</text><line x1="328" y1="74" x2="376" y2="74" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#ae2-s)"/><rect x="378" y="48" width="150" height="52" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/><text x="453" y="70" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">Norm + SwiGLU MLP</text><text x="453" y="87" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10.5">per-token transform</text><line x1="528" y1="74" x2="576" y2="74" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#ae2-s)"/><rect x="578" y="48" width="142" height="52" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/><text x="649" y="78" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">LM Head → Logits</text><path d="M75 48 C75 18, 353 18, 353 68" fill="none" stroke="var(--accent)" stroke-width="1.2" stroke-dasharray="4 4" marker-end="url(#ae2-d)"/></svg>'
    ),
}


def main():
    PAGES_DIR.mkdir(parents=True, exist_ok=True)
    DATA_OUT_DIR.mkdir(parents=True, exist_ok=True)

    with open(ROOT / "data/raw/fanout_ai_engineering_full.json", encoding="utf-8") as f:
        modules = json.load(f)["modules"]
    with open(ROOT / "data/raw/fanout_ai_engineering_content.json", encoding="utf-8") as f:
        fetched = json.load(f)["lessons"]

    ordered = []
    for idx, m in enumerate(modules, start=1):
        m_num = f"{idx:02d}"
        for l_idx, l in enumerate(m.get("lessons", []), start=1):
            ordered.append((m_num, m["title"], l_idx, l))

    valid_slugs = {l["slug"] for _, _, _, l in ordered}
    page_titles = {l["slug"]: l["title"] for _, _, _, l in ordered}

    nav_groups = [{
        "title": "Curriculum",
        "modules": [
            {
                "number": f"{idx:02d}",
                "title": m.get("shortTitle") or m["title"],
                "units": [{"slug": l["slug"], "title": l["title"]} for l in m.get("lessons", [])],
            }
            for idx, m in enumerate(modules, start=1)
        ],
    }]
    with open(DATA_OUT_DIR / "nav.js", "w", encoding="utf-8") as f:
        f.write("window.COURSE_NAV = ")
        json.dump({"title": "AI Engineering", "groups": nav_groups}, f, separators=(",", ":"), ensure_ascii=False)
        f.write(";\n")

    hub_modules = []
    total_diagrams = 0
    upgraded_count = 0
    interactive_count = 0

    for idx, m in enumerate(modules, start=1):
        m_num = f"{idx:02d}"
        hub_units = []
        for l_idx, l in enumerate(m.get("lessons", []), start=1):
            slug = l["slug"]
            pos_in_all = next(i for i, item in enumerate(ordered) if item[3]["slug"] == slug)
            prev_u = (ordered[pos_in_all - 1][3]["slug"], ordered[pos_in_all - 1][3]["title"]) if pos_in_all > 0 else None
            next_u = (ordered[pos_in_all + 1][3]["slug"], ordered[pos_in_all + 1][3]["title"]) if pos_in_all + 1 < len(ordered) else None

            is_up = slug in AE_UPGRADES or slug in AE_VIDEO_CHAPTERS
            if slug in AE_UPGRADES:
                md = AE_UPGRADES[slug]
                upgraded_count += 1
            elif slug in AE_VIDEO_CHAPTERS:
                md = AE_VIDEO_CHAPTERS[slug]
                upgraded_count += 1
            elif slug in fetched and fetched[slug].get("content"):
                md = fetched[slug]["content"]
            else:
                md = synthesize_video_lesson(l)

            body_html, d_cnt = convert_markdown(slug, md, valid_slugs, page_titles, AE_DIAGRAMS)
            total_diagrams += d_cnt
            has_int = 'data-interactive="' in body_html
            if has_int:
                interactive_count += 1

            wc = len(re.sub(r"```mermaid.*?```", "", md, flags=re.S).split())
            p_html = render_page_html(
                course_id="ai-engineering",
                course_title="AI Engineering",
                slug=slug,
                title=l["title"],
                page_type="synthesis" if is_up else l.get("kind", "lesson"),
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
                "badge": l.get("kind", "lesson"),
                "upgraded": is_up,
            })

        hub_modules.append({
            "number": m_num,
            "title": m["title"],
            "description": "",
            "units": hub_units,
        })

    hub_svg = (
        '<svg viewBox="0 0 920 140" style="width:100%;height:auto;display:block" role="img" aria-label="AI Engineering curriculum flow from retrieval and LLM internals to optimizations, reasoning, and agents">'
        '<defs><marker id="aeh-s" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0.5L6.5 3.5L0 6.5Z" fill="var(--text-primary)"/></marker></defs>'
        '<line x1="185" y1="68" x2="225" y2="68" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#aeh-s)"/>'
        '<line x1="395" y1="68" x2="435" y2="68" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#aeh-s)"/>'
        '<line x1="605" y1="68" x2="645" y2="68" stroke="var(--text-primary)" stroke-width="1.2" marker-end="url(#aeh-s)"/>'
        '<rect x="20" y="36" width="165" height="64" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/>'
        '<text x="102" y="62" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">01–02 · Retrieval &amp; RAG</text>'
        '<text x="102" y="80" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10.5">Vectors · HNSW · Hybrid</text>'
        '<rect x="227" y="36" width="168" height="64" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/>'
        '<text x="311" y="62" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">03–05 · LLM Internals</text>'
        '<text x="311" y="80" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10.5">Attention · KV Cache</text>'
        '<rect x="437" y="36" width="168" height="64" rx="5" fill="var(--accent-tint)" stroke="var(--accent)" stroke-width="1.3"/>'
        '<text x="521" y="62" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">06–07 · Optimizations</text>'
        '<text x="521" y="80" text-anchor="middle" fill="var(--accent)" font-family="var(--font-mono)" font-size="10.5">Paged · Flash · SpecDec</text>'
        '<rect x="647" y="36" width="253" height="64" rx="5" fill="var(--bg-surface)" stroke="var(--border-strong)"/>'
        '<text x="773" y="62" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">08–09 · Reasoning, Context &amp; MCP</text>'
        '<text x="773" y="80" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10.5">Loops · Tool Protocols · Evals</text>'
        '</svg>'
    )

    hub_html = render_hub_html(
        course_id="ai-engineering",
        course_title="AI Engineering",
        subtitle="43 parsed lessons across 9 modules: hybrid retrieval, LLM internals, Flash/PagedAttention, speculative decoding, context engineering, and MCP agents.",
        metrics=[
            ("9", "Modules"),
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

    print(f"AI Engineering: {len(ordered)} pages ({upgraded_count} rewrites), {total_diagrams} SVG diagrams, {interactive_count} interactive pages.")


if __name__ == "__main__":
    main()
