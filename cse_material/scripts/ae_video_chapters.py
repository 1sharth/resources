#!/usr/bin/env python3
"""Rich engineering-grounded reading chapters + diagrams replacing video-only stubs in AI Engineering."""

from __future__ import annotations

AE_VIDEO_CHAPTERS: dict[str, str] = {
    "how-are-vectors-constructed": """# From data to vectors

Keyword search treats `"outage"` and `"service down"` as completely unrelated strings because it only counts overlapping surface tokens. Turning unstructured text, images, or user traces into searchable geometry solves this by projecting items onto `d`-dimensional coordinate vectors where angle and proximity capture meaning rather than exact spelling.

Early retrieval systems relied on manual TF-IDF or BM25 scoring over sparse vocabulary bags—fast and exact for identifiers like `ERR_504`, `SKU-921`, or table names, yet blind to paraphrases. Modern semantic engines run inputs through a **bi-encoder transformer** trained with a contrastive objective (`InfoNCE`) over `(query, positive_passage, hard_negative)` tuples so related passages pull tightly together while mismatched passages push apart.

```mermaid
flowchart LR
    accTitle: Text embedding pipeline from tokens to normalized dense vector
    accDescr: Input text tokenizes, passes through encoder layers, pools hidden states, and L2-normalizes onto the unit hypersphere.
    Txt[Input Text] --> Tok[Subword Tokenizer]
    Tok --> Enc[Bi-Encoder Transformer]
    Enc --> Pool[Mean Pooling over Non-Pad Tokens]
    Pool --> Norm[L2 Normalize → Unit Hypersphere R^d]
```

## Sparse lexical axes vs. learned dense embeddings

| Dimension | Sparse Lexical (`BM25` / `SPLADE`) | Dense Bi-Encoder (`d = 384..3072`) |
| --- | --- | --- |
| **Axis meaning** | Each axis = 1 vocabulary term ID | Latent semantic axes learned from corpora |
| **Exact IDs & codes** | Exact deterministic match (`CVE-2024-...`) | Often blurred into neighboring strings |
| **Synonym & paraphrase recall** | Zero overlap unless terms match | Strong cross-phrase & cross-lingual match |
| **Index arithmetic** | Inverted posting lists | Dot product / HNSW / IVF vector index |

## Normalization turns cosine similarity into a dot product

Once an embedding vector `v` is L2-normalized (`v_hat = v / ||v||_2`), cosine similarity reduces to `v_hat · q_hat` without dividing by vector norms at query time. That single algebraic simplification eliminates millions of square roots and divisions per search request and lets SIMD kernels execute pure multiply-accumulate loops.

:::misconception
Truncating a non-Matryoshka embedding from 1536 dimensions to 256 throws away arbitrary late dimensions whose signal was spread uniformly across the vector. Only slice prefix dimensions when the upstream model was explicitly trained with **Matryoshka Representation Learning (MRL)**; otherwise run PCA or re-embed with a smaller model.
:::

**Quick check:** Why do production search pipelines routinely run both a BM25 inverted index and a dense vector index instead of replacing BM25 completely?

```answer
BM25 guarantees exact lexical recall on product SKUs, error codes, function names, and rare proper nouns where dense embeddings smooth tokens together, whereas dense embeddings capture conceptual similarity across different wording. Combining both via Reciprocal Rank Fusion fixes both blind spots.
```

## Useful References

- [Devlin et al. — BERT: Pre-training of Deep Bidirectional Transformers](https://arxiv.org/abs/1810.04805)
- [Jay Alammar — The Illustrated Word2Vec](https://jalammar.github.io/illustrated-word2vec/)
- [TensorFlow Embedding Projector](https://projector.tensorflow.org/)
""",

    "vector-compression": """# Vector compression

Storing 100 million 1536-dimensional `float32` embeddings requires `100M × 1536 × 4 bytes = 614 GB` of raw vectors alone—before accounting for HNSW graph neighbor pointers that frequently double memory consumption past **1.2 TB**. Keeping low-latency ANN indexes resident in RAM or NVMe cache demands shrinking every vector 4× to 32× while protecting recall.

```mermaid
flowchart LR
    accTitle: Three vector compression axes: truncation, scalar quantization, and product quantization
    accDescr: Float32 vectors shrink via Matryoshka dimension slicing, int8/binary quantization, or PQ codebook IDs.
    FP32[1536d × FP32: 6,144 B/vec] -->|Matryoshka Slice 512d| MRL[2,048 B/vec]
    FP32 -->|Scalar Int8 / Binary| SQ[192–1,536 B/vec]
    FP32 -->|Product Quantization PQ| PQ[64–128 B/vec]
```

## Three orthogonal compression levers

| Technique | Compression Ratio | Mechanism | Typical Recall Impact |
| --- | --- | --- | --- |
| **Matryoshka truncation (MRL)** | 2×–6× | Keep leading `d'` dims trained to front-load semantics | Minimal when model is MRL-trained |
| **Scalar Quantization (`int8`)** | 4× | Affine map min/max float range per dim to `[-128, 127]` | `<1%` drop; ideal HNSW fast-path |
| **Binary Quantization (`1-bit`)** | 32× | Store only `sign(x_i)` per dimension; compare via Hamming `popcount` | Needs 4×–10× oversampling + FP32 rescore |
| **Product Quantization (PQ)** | 16×–64× | Split vector into `m` subvectors and quantize each to 256 k-means centroids | Higher distortion; shines under strict RAM caps |

## Oversampling + asymmetric rescoring recovers lost recall

Quantization does not have to determine final ranking order. A proven serving pattern keeps compact `int8` or `1-bit` codes pinned inside RAM for ultra-fast candidate generation (say retrieving `top-100` candidates with oversampling), then performs one sequential batch fetch of the full `float32` vectors from SSD/NVMe for only those 100 IDs to re-score exact distances before returning `top-10`.

:::note
Binary quantization (`32×` compression) behaves poorly on short, low-dimensional embeddings (`d = 384`) because each bit discards too much angular resolution. It retains far more accuracy on wide high-dimensional vectors (`d >= 1024`) trained with unit normalization.
:::

**Quick check:** If you compress 1536-dim FP32 vectors to Scalar `int8`, how many bytes does the vector payload take (ignoring graph edges)?

```answer
1536 dimensions × 1 byte per dimension = 1,536 bytes/vector (down from 6,144 bytes in float32, a 4× reduction plus negligible metadata for per-dim scale/offset).
```

## Useful References

- [Ma et al. — The Era of 1-bit LLMs (BitNet b1.58)](https://arxiv.org/abs/2402.17764)
- [Jegou et al. — Product Quantization for Nearest Neighbor Search](https://hal.inria.fr/inria-00514462/document)
""",

    "vector-search": """# Vector search: exact kNN vs. ANN

Relational B-trees rely on 1D total ordering (`a < b < c`), and hash tables test exact equality (`h(x) == h(y)`). Neither data structure can answer "return the 10 nearest neighbors to this query inside 1536-dimensional space." Exact **k-Nearest Neighbor (`kNN`)** brute-forces distances across every row (`O(N · d)`), guaranteeing 100% recall while saturating memory bandwidth beyond roughly `100k–250k` vectors.

**Approximate Nearest Neighbor (ANN)** structures trade 1%–5% recall for **sub-10 ms p99 search** at millions to billions of vectors by indexing proximity neighborhoods so queries inspect less than 1% of the corpus.

```mermaid
flowchart LR
    accTitle: Exact scan vs Approximate Nearest Neighbor filtering
    accDescr: Exact kNN computes all N distances; ANN prunes via graph hops or cluster centroids before scoring candidates.
    Q[Query Vector] --> Choice{Corpus Size & Latency Budget}
    Choice -->|< 100k vectors| Exact[Exact SIMD Dot-Product Scan]
    Choice -->|Millions+| ANN[ANN Index: HNSW / IVF / DiskANN]
    ANN --> Rescore[Optional Exact Rerank on Top-K]
```

## Tuning the recall–latency dial per index family

- **HNSW (Hierarchical Navigable Small World):** Stacks sparse skip-list express-lane graphs above a dense base proximity graph. Query latency grows logarithmically `O(log N)` with minimal rebuild cost, controlled at query time via `efSearch` (beam width).
- **IVF-Flat / IVF-PQ (Inverted File):** Clusters the dataset into `nlist` Voronoi cells via k-means. Query time probes only the nearest `nprobe` centroids. Raising `nprobe` cures boundary misses where a query sits near a cell wall whose true neighbor belongs to the adjacent Voronoi partition.
- **DiskANN (Vamana graph):** Places compressed PQ codes in RAM to route graph hops while keeping uncompressed neighborhood payloads on NVMe SSDs—cutting RAM requirements by an order of magnitude at mild latency overhead.

:::misconception
Selective metadata filtering (`WHERE org_id = 42 AND status = 'open'`) inside naive ANN indexes fails silently: applying the filter *after* ANN returns top-10 matches yields 0 results if none matched `org_id = 42`, whereas filtering *before* ANN breaks HNSW graph connectivity unless the engine uses graph-aware pre-filtering or per-tenant partitions.
:::

**Quick check:** Why does raising `nprobe` in an IVF index fix recall drops near cluster borders without changing the stored vectors?

```answer
Boundary queries sit close to neighboring Voronoi centroids whose true nearest vectors were assigned to adjacent lists. Probing more centroids (`nprobe`) scans those adjacent cells directly at query time.
```

## Useful References

- [Pinecone — Vector Indexes Primer](https://www.pinecone.io/learn/vector-indexes/)
- [Malkov & Yashunin — Efficient and robust ANN search using HNSW graphs](https://arxiv.org/abs/1603.09320)
""",

    "milvus-db": """# Inside a vector database (Milvus architecture)

An in-memory ANN library (`faiss`, `hnswlib`) computes distances cleanly on static arrays, but a production vector database must also handle streaming mutations, metadata predicates, crash durability, multi-tenancy, and rolling schema updates. **Milvus** exemplifies the disaggregated cloud-native database design that decouples stateless query serving, background indexing, log ingestion, and immutable object storage.

```mermaid
flowchart LR
    accTitle: Milvus four-layer disaggregated vector architecture
    accDescr: Access proxy routes requests to stateless Query/Data/Index workers backed by shared WAL and object storage.
    Client[SDK / gRPC] --> Proxy[Stateless Access Proxy]
    Proxy --> Coord[Coordinator Tier: Root / Query / Data]
    Proxy --> Workers[Query & Data Nodes]
    Workers --> WAL[(Log Broker: Pulsar/Kafka)]
    Workers --> Obj[(Object Store: S3 Sealed Segments)]
```

## Separate write-path ingestion from read-heavy query scaling

1. **Access layer:** Stateless proxies expose gRPC/REST endpoints, validate metadata predicates, scatter searches across collection shards, and reduce partial top-`k` heaps.
2. **Write path (`WAL` + `Data Nodes`):** Inserts append immediately to a durable Write-Ahead Log (Pulsar/Kafka). Data Nodes compact unsealed "growing" streams once segments reach target thresholds (~512 MB) and flush immutable sealed segments into S3/MinIO object storage.
3. **Background Index Nodes:** Build CPU/GPU-heavy HNSW or IVF-PQ index files asynchronously from sealed segments so live traffic never stalls during index builds.
4. **Query Nodes:** Load sealed index segments + recent growing WAL tails into RAM/NVMe to serve real-time reads.

:::note
In real-time ingestion workloads, newly written documents sit in **growing segments** (unindexed raw buffers scanned sequentially) until compaction seals them. Keeping unsealed segment size bounded guarantees fresh documents remain searchable within seconds without degrading scan latency.
:::

**Quick check:** What happens during a sudden 5× spike in vector index rebuilds versus a 5× spike in read QPS under a disaggregated architecture?

```answer
Index rebuilds scale stateless Index Nodes transiently without touching Query Node caches, while read QPS spikes scale Query Nodes horizontally over shared sealed S3 segments without duplicating write pipelines.
```

## Useful References

- [Milvus Architecture Overview](https://milvus.io/docs/architecture_overview.md)
- [Choosing the Right Vector DB](choosing-the-right-db.html)
""",

    "llm-intro": """# What a large language model does

Beneath chat interfaces, agents, and tool schemas, an autoregressive Large Language Model runs a single self-supervised objective: **given tokens `x_1, …, x_{t-1}`, assign a calibrated probability distribution over the next subword token `x_t`**. Multi-step reasoning, code refactoring, translation, and summarization emerge because squeezing next-token prediction loss across trillions of tokens forces internal weights to model syntax, physical cause-and-effect, APIs, and discourse structure.

```mermaid
flowchart LR
    accTitle: Autoregressive next-token training and inference framing
    accDescr: Three orthogonal levers—parameter count, training tokens, and active context window—govern model capability and cost.
    Train[Trillions of Tokens] -->|Chinchilla Compute Budget| Params[Frozen Model Weights θ]
    Params --> Ctx[Active Context Window]
    Ctx -->|Predict 1 Token/Step| Out[Next-Token Distribution]
```

## Three numbers that define any deployment

| Parameter | What It Governs | Deployment Impact |
| --- | --- | --- |
| **Model Weights (`N`)** | Capacity & reasoning ceiling | `2 × N` bytes in BF16 (e.g., `70B ≈ 140 GB`), sets decode memory-bandwidth ceiling |
| **Training Tokens (`D`)** | Knowledge density & over-training | Hoffmann et al. (Chinchilla) balanced `D ≈ 20N`; inference-era 8B models train on `15T` tokens (`~1,800N`) to pack maximum quality into cheap weights |
| **Context Window (`C`)** | Active working memory | Caps prompt + output tokens; drives linear KV-cache VRAM growth per request |

## Base completion engine vs. helpful assistant

A freshly pretrained LLM does **not** naturally answer questions concisely—it predicts statistically plausible web completions (`"What is 2+2?"` might complete with `"What is 3+3?\nWhat is 4+4?"`). Turning a raw text predictor into a dialogue model requires **post-training** (Supervised Fine-Tuning + preference/verifiable-reward alignment) so the distribution collapses onto helpful, structured turns.

:::misconception
Mistaking training-time compute optimality (`D ≈ 20N`) for deployment optimality leads teams to ship overly large under-trained models. Because each model is trained **once** and inferred **billions of times**, modern small models deliberately over-train far past Chinchilla (`D ≫ 20N`) to minimize serving dollar-per-token.
:::

**Quick check:** Why does an 8B model trained on 15 trillion tokens beat an older 70B model trained on 1 trillion tokens on many coding tasks despite 8× fewer parameters?

```answer
Dense over-training beyond the Chinchilla 20× token ratio extracts far higher capability per parameter while slashing deployment VRAM and decode bandwidth ~8×.
```

## Useful References

- [Brown et al. — Language Models are Few-Shot Learners (GPT-3)](https://arxiv.org/abs/2005.14165)
- [Hoffmann et al. — Training Compute-Optimal Large Language Models (Chinchilla)](https://arxiv.org/abs/2203.15556)
""",

    "how-llms-work": """# How LLMs learn and generate text

Every LLM interaction—summarization, JSON extraction, code review—executes the exact same five-stage computational pipeline: subword tokenization, embedding lookup, `L` stacked transformer blocks, unembedding projection onto vocabulary logits, and autoregressive append.

```mermaid
flowchart LR
    accTitle: End-to-end LLM forward pass and autoregressive loop
    accDescr: Text tokenizes into integer IDs, embeds into d_model vectors, passes through L blocks, projects to vocab logits, and appends the sampled token.
    Text[Prompt String] --> BPE[BPE Tokenizer → IDs]
    BPE --> Emb[Embedding Table E]
    Emb --> Stack[L Transformer Blocks]
    Stack --> Head[Unembedding W_U → Logits]
    Head --> Sample[Sample Token x_t]
    Sample -.->|Append to prefix| Stack
```

## Why subword (BPE) tokenization beats characters and words

- **Character-level inputs** keep vocabularies tiny (~256) but stretch a prompt 4×–5× longer, multiplying quadratic attention compute during prefill by 16×–25× and starving effective context reach.
- **Whole-word vocabularies** balloon into millions of sparse rows and still break on compound identifiers, typos, and unseen words (`<UNK>`).
- **Byte-Pair Encoding (BPE)** iteratively merges frequent adjacent UTF-8 byte pairs into a balanced `32k–128k` token table—compressing typical prose to ~0.75 words/token while falling back losslessly to raw UTF-8 bytes for arbitrary scripts, emojis, or malformed strings.

## Prefill (compute-bound) vs. decode (bandwidth-bound)

During **prefill**, the prompt's `T` tokens flow through the `L` transformer blocks in one wide parallel matrix-matrix pass, saturating GPU tensor cores and populating the KV cache. During **decode**, each step appends **1 single token**, turning every MLP and projection matmul into a skinny matrix-vector read gated entirely by HBM memory bandwidth until an `<EOS>` token is sampled.

:::note
Tokenizer quirks explain classic LLM failure modes: because arithmetic digits split into irregular 1- to 3-digit BPE chunks (`"380"` vs `"38" + "0"`) and trailing whitespace attaches to word prefixes (`" apple"` != `"apple"`), string counting and character-reversal tasks often fail unless explicitly unpacked.
:::

**Quick check:** Why does adding one token to a 10,000-token conversation not require re-reading the entire prompt from scratch on the next decode step?

```answer
Every prior token's computed Key and Value vectors at each layer stay pinned in the GPU KV cache; decode only executes projections and attention queries for the single newest token against cached keys and values.
```

## Useful References

- [Brendan Bycroft — LLM 3D Visualization](https://bbycroft.net/llm)
- [Jay Alammar — The Illustrated Transformer](https://jalammar.github.io/illustrated-transformer/)
""",

    "llm-improvements": """# Making a base model useful (Escalation Ladder)

When an AI feature underperforms, jumping straight to LoRA or full-weight fine-tuning usually wastes weeks building datasets for the wrong bottleneck. Seasoned AI engineers climb a disciplined four-rung **escalation ladder**—exhausting low-risk reversible levers with strict offline evaluations at every step before baking behavior into weights.

```mermaid
flowchart LR
    accTitle: Escalation ladder for improving LLM application quality and cost
    accDescr: Teams exhaust evals, prompting, RAG, and caching before taking on fine-tuning or custom model distillation.
    Base[Raw Model Call] --> P[1. Prompting + Evals]
    P --> R[2. RAG for Fresh/Private Data]
    R --> C[3. Prefix & Semantic Caching]
    C --> D[4. Distillation / Fine-Tuning]
```

## When each rung solves the actual bottleneck

1. **Prompting + Structured Outputs + Evals:** Fixes ambiguous instructions, schema parse errors (`JSON Schema` / constrained decoding), and inconsistent tone. Establish golden test cases *before* changing models.
2. **RAG & Tool Grounding:** Fine-tuning **cannot** reliably keep yesterday's pricing, user account state, or volatile inventory accurate. Retrieval fixes missing or fast-changing knowledge with explicit citations.
3. **Prefix & Semantic Caching:** Prefix caching reuses exact matching KV-cache states across shared system prompts and few-shot instructions—delivering lossless latency and cost cuts.
4. **Fine-Tuning & Distillation:** Reserve weight adaptation for teaching subtle style consistency, domain DSL syntax, strict tool latency via small models, or burning complex system instructions out of the prompt budget.

:::misconception
Deploying a **semantic cache** that returns a stored answer whenever `cosine(q_new, q_old) > 0.94` causes silent correctness incidents: `"upgrade my account"` and `"don't upgrade my account"` often score >0.95 cosine similarity, and tenant permissions never match across organizations. Gate semantic hits strictly by verified intent labels and `tenant_id`.
:::

**Quick check:** Suppose your support bot hallucinates refund cutoff dates after a policy change yesterday. Should you curate 2,000 synthetic examples to fine-tune the model today, or fix retrieval?

```answer
Fix retrieval (RAG / dynamic tool lookup). Policy dates are volatile external facts; baking them into model weights stalls every time policy updates and lacks auditable source citations.
```

## Useful References

- [Lilian Weng — Prompt Engineering](https://lilianweng.github.io/posts/2023-03-15-prompt-engineering/)
- [OpenAI — Model Optimization Guide](https://platform.openai.com/docs/guides/optimizing-llm-accuracy)
""",

    "positional-embeddings": """# Positional embeddings & RoPE

At its core, self-attention is a **permutation-equivariant set operation**: without positional cues, `"dog bites man"` and `"man bites dog"` map to the exact same multiset of token vectors and generate identical attention patterns. To let transformers distinguish word order and token distance, modern architectures overwhelmingly adopt **Rotary Position Embeddings (RoPE)** (Su et al., 2021).

```mermaid
flowchart LR
    accTitle: Rotary Position Embedding rotation of Q and K pairs
    accDescr: RoPE rotates 2D coordinate pairs of Q and K by angle m·θ so their dot product depends strictly on relative offset (m - n).
    Q[Query at pos m] -->|Rotate by m·θ| QR[Rotated Q_m]
    K[Key at pos n] -->|Rotate by n·θ| KR[Rotated K_n]
    QR --> Dot[Dot Product depends on m − n]
    KR --> Dot
```

## Why RoPE beats absolute learned tables

Early GPT models added learned position vectors `P[pos]` directly into token embeddings at layer 0 (`X_0 = E[tok] + P[pos]`). That injects positional noise into Value semantics and breaks down immediately beyond the fixed `max_seq_len` seen during pretraining.

RoPE splits each `d_head`-dimensional Query and Key vector into `d_head / 2` independent 2D pairs and multiplies pair `i` at sequence index `m` by a 2D rotation matrix with angle `m · θ_i`, where frequencies decay geometrically across dimensions (`θ_i = 10000^{-2i/d}`)—like multi-hand clock gears spinning at fast local and slow global speeds. Because rotating `q` by `mθ` and `k` by `nθ` makes the inner product equal `R_{(n-m)θ}`, dot-product similarity depends **strictly on relative token distance `(m - n)`** while leaving `Value` vectors uncorrupted!

:::note
Context-extension techniques like **NTK-aware scaling** and **YaRN** modify the rotary base (e.g., increasing RoPE `theta` from `10,000` to `500,000` or `1,000,000`) so slow clock hands wrap cleanly over 128K–1M tokens without needing full pretraining from scratch.
:::

**Quick check:** Why does RoPE apply position rotations only to `Q` and `K` while leaving `V` untouched?

```answer
Only Q and K form attention similarity scores (q_m · k_n), where relative offset (m − n) determines who attends to whom. Leaving V unrotated keeps token value semantics clean across positions.
```

## Useful References

- [Su et al. — RoFormer: Enhanced Transformer with Rotary Position Embedding](https://arxiv.org/abs/2104.09864)
- [EleutherAI — Rotary Embeddings: A Relative Revolution](https://blog.eleuther.ai/rotary-embeddings/)
""",

    "attention": """# Scaled Dot-Product Attention

Before attention, recurrent RNNs compressed an entire paragraph into a single fixed-width hidden state vector, dropping early nouns by the end of a long sentence. **Scaled Dot-Product Attention** builds a direct `O(1)`-hop residual path between *every* pair of tokens, allowing each word to pull exactly the upstream context it needs at every layer.

```mermaid
flowchart LR
    accTitle: QKV scaled dot-product attention flow
    accDescr: Token hidden states project into Q, K, V; scaled dot products pass through softmax to mix Value vectors.
    H[Hidden States X] --> Q[W_Q → Q]
    H --> K[W_K → K]
    H --> V[W_V → V]
    Q --> S[QKᵀ / √d_k → Softmax]
    K --> S
    S --> Out[Attention Weights · V]
    V --> Out
```

```experiment
attention-mixture
```

## Think of Q, K, V as a differentiable fuzzy database query

For every token hidden state `x_t`, learned linear matrices project three distinct roles:
- **Query (`q_t`):** "What kind of syntax or referent am I currently looking for?" (e.g., `"bank"` querying left context for `"river"` vs `"deposit"`).
- **Key (`k_j`):** "What topic or role do I advertise to downstream tokens?"
- **Value (`v_j`):** "What feature vector should I hand over if selected?"

Unlike a discrete SQL hash lookup returning 1 row or nothing, `softmax(Q K^T / sqrt(d_k)) · V` returns a convex weighted blend across *every* relevant key, smoothly differentiable all the way through training.

:::note
Why divide by `sqrt(d_k)`? When random `d_k`-dimensional query and key coordinates have unit variance `1`, their raw dot product has variance `d_k`. Without dividing by `sqrt(d_k)` (e.g., `√128 ≈ 11.3`), large raw logits shove `softmax` into flat one-hot saturation where gradients vanish close to zero.
:::

**Quick check:** If `Q` has shape `[N, 64]`, `K` has `[N, 64]`, and `V` has `[N, 128]`, what is the shape of the attention score matrix and the final output?

```answer
Score matrix QK^T has shape [N, N] (every token vs every token), and multiplying [N, N] × V ([N, 128]) outputs shape [N, 128].
```

## Useful References

- [Vaswani et al. — Attention Is All You Need](https://arxiv.org/abs/1706.03762)
- [Polo Club — Transformer Explainer](https://poloclub.github.io/transformer-explainer/)
""",

    "transformer-architecture": """# Transformer architecture

A modern decoder-only LLM (Llama, Qwen, DeepSeek, Mistral, Claude, GPT) builds intelligence by repeating one remarkably uniform block `32` to `128+` times between embedding lookup and vocabulary logits. Inspecting the parameter budget reveals a crucial split: roughly **two-thirds of model weights sit inside the per-token MLP layers**, while self-attention uses ~one-third solely to route information *between* sequence positions.

```mermaid
flowchart LR
    accTitle: Pre-Norm decoder-only transformer block
    accDescr: Input residual stream passes through RMSNorm + Causal Attention + residual add, then RMSNorm + SwiGLU MLP + residual add.
    In[Residual Stream x] --> N1[RMSNorm] --> Attn[Causal GQA Attention] --> Add1((+))
    In --> Add1
    Add1 --> N2[RMSNorm] --> MLP[SwiGLU MLP] --> Add2((+))
    Add1 --> Add2
```

## The residual stream as shared working memory

Notice how neither Attention nor the MLP overwrites `x` cleanly—both read a normalized snapshot (`RMSNorm(x)`) and **add** a small update back onto the residual stream: `x = x + Sublayer(RMSNorm(x))`. Think of the residual stream as a shared communication bus running vertically from token input to logit head; early layers write syntax and entity tags onto orthogonal subspaces, mid-layers resolve coreference and run factual associations inside MLPs, and final layers align with the unembedding vocabulary.

## Modern shifts from the 2017 Transformer

- **Pre-Norm over Post-Norm:** Applying normalization *before* each sublayer instead of after keeps the residual identity line completely clean, stabilizing training across 100+ layers without heavy warmup fragility.
- **RMSNorm over LayerNorm:** Drops mean-centering and bias parameters, normalizing purely by root-mean-square magnitude (~5% faster kernels, identical accuracy).
- **SwiGLU MLPs (`W_up`, `W_gate`, `W_down`):** Uses three weight matrices instead of two with SiLU gating (`SiLU(W_gate x) ⊙ W_up x`), adding smoother nonlinear feature selection.

:::misconception
Attention does **not** hold the model's encyclopedic facts inside `W_Q, W_K, W_V`. Mechanical interpretability research shows MLPs act as high-capacity key–value associative memory banks storing static knowledge, while attention moves already-retrieved features across tokens.
:::

**Quick check:** Why does Pre-Norm enable training deeper transformers far more reliably than the original 2017 Post-Norm placement?

```answer
Pre-Norm keeps an uninterrupted additive path (`x_L = x_0 + Σ sublayers`) from output logits directly back to early layers, eliminating norm-induced gradient shrinkage on the main residual highway.
```

## Useful References

- [Harvard NLP — The Annotated Transformer](https://nlp.seas.harvard.edu/annotated-transformer/)
- [Andrej Karpathy — Let's build GPT from scratch](https://www.youtube.com/watch?v=kCc8FmEb1nY)
""",

    "masked-attention": """# Causal (masked) attention

Encoder models like BERT attend bidirectionally across an entire fixed snippet (`[CLS] ... [SEP]`) because every token is present simultaneously. An autoregressive generator predicts token `t + 1` from tokens `1 … t`—which creates a tension during training: feeding tokens sequentially one by one across a 4,096-token document would squander GPU parallelism completely.

**Causal (masked) attention** resolves this by applying **teacher forcing in one parallel matrix multiply**, adding an upper-triangular `-∞` mask to `QK^T / √d_k` before softmax so every row `i` is strictly forbidden from peaking at future columns `j > i`.

```mermaid
flowchart LR
    accTitle: Upper-triangular causal mask enforcing autoregressive visibility
    accDescr: Adding -inf above the main diagonal zeros out future attention weights after softmax across all positions in parallel.
    Scores[Raw Score Matrix QKᵀ/√d] --> AddMask[Add Upper-Triangular −∞ Mask]
    AddMask --> Softmax[Row-wise Softmax]
    Softmax --> Lower[Lower-Triangular Attention Weights]
```

## Exact parity between parallel prefill and sequential decode

Because adding `-∞` (or a large negative fill like `-inf` in FP16/BF16) before row-wise `softmax` turns `exp(-∞)` into exact `0.0`:
- Row `0` computes next-token prediction logits seeing `[tok_0]` only.
- Row `1` sees `[tok_0, tok_1]` only.
- Row `T - 1` sees `[tok_0 … tok_{T-1}]`.

In **one** forward pass, the trainer evaluates `T` next-token losses simultaneously (`cross_entropy` per token position), while preserving bit-for-bit causal parity with single-token decode! FlashAttention kernels skip computing the upper-right `-∞` tiles altogether, nearly cutting causal prefill attention FLOPs in half (`~50%` triangular density).

:::misconception
Setting future weights to `0` **after** softmax breaks probability normalization (rows no longer sum to `1`). The `-∞` mask **must** be added to raw pre-softmax logits so valid causal keys renormalize accurately to sum `= 1.0`.
:::

**Quick check:** For an 8-token prompt (`T = 8`), roughly what fraction of pairs in `QK^T` actually hold non-zero causal attention weights?

```answer
Only the lower triangle plus main diagonal (`T(T+1)/2 = 36` out of `64`, roughly half at large `T`). FlashAttention skips masked-out upper tiles directly in SRAM.
```

## Useful References

- [Jay Alammar — The Illustrated GPT-2](https://jalammar.github.io/illustrated-gpt2/)
- [Vaswani et al. — Attention Is All You Need](https://arxiv.org/abs/1706.03762)
""",

    "multihead-attention": """# Multi-head attention & GQA

If a transformer runs only one attention lookup per block, every word is forced into a single compromise probability distribution—forcing a pronoun to pick between tracking its gender/number antecedent, the previous verb tense, or clause punctuation simultaneously. **Multi-Head Attention (MHA)** eliminates this bottleneck by projecting `d_model` into `H` lower-dimensional subspaces (`d_head = d_model / H`), executing `H` independent lookups in parallel, and mixing them cleanly via output matrix `W_O`.

```mermaid
flowchart LR
    accTitle: MHA vs Grouped-Query Attention KV sharing
    accDescr: Standard MHA pairs 1 KV head per Q head; GQA shares each KV head across groups of Q heads to shrink KV cache size.
    Q[32 Query Heads] -->|MHA: 1:1| KV32[32 KV Heads: Large Cache]
    Q -->|GQA-4: 4:1| KV8[8 KV Heads: 4× Smaller Cache]
    Q -->|MQA: 32:1| KV1[1 KV Head: Smallest Cache]
```

## Why GQA replaced vanilla MHA in modern open-weight LLMs

While standard **MHA** (`32 Q : 32 KV` heads) excels in training, it explodes **decode KV-cache size**: every generated token appends fresh K and V tensors for all 32 heads across every layer. Because decode speed is bound by how fast the GPU streams that KV cache from HBM into SRAM, shrinking KV heads became essential.

| Variant | Q : KV Ratio | KV Cache Size | Decode Speedup & Trade-off |
| --- | --- | --- | --- |
| **MHA** (2017–2022 standard) | `1 : 1` (e.g., 32 Q, 32 KV) | `1×` baseline | Highest KV VRAM cost and HBM traffic |
| **MQA** (Shazeer, 2019) | `H : 1` (32 Q share 1 KV) | `32×` smaller | Maximum bandwidth savings; noticeable quality dip at scale |
| **GQA** (Ainslie et al., 2023) | `G : 1` (e.g., 32 Q, 8 KV) | `4×–8×` smaller | Nearly lossless quality vs MHA; used in Llama 3, Qwen, Mistral |

:::note
Multi-Head Latent Attention (**MLA**, introduced in DeepSeek-V2/V3) pushes KV compression even further by projecting Keys and Values down into a shared low-rank latent vector stored in cache and expanding on the fly inside matrix algebra—shrinking KV cache far below GQA.
:::

**Quick check:** Switching a 32-head LLM from standard MHA (`32 KV heads`) to GQA-8 (`8 KV heads`) shrinks the per-token KV cache footprint by what factor?

```answer
4× smaller KV cache (and 4× fewer KV bytes read per decode step), unlocking 4× larger concurrent serving batch sizes inside the same GPU memory budget.
```

## Useful References

- [Ainslie et al. — GQA: Training Generalized Multi-Query Transformer Models](https://arxiv.org/abs/2305.13245)
- [Anthropic Transformer Circuits — In-context Learning and Induction Heads](https://transformer-circuits.pub/2022/in-context-learning-and-induction-heads/index.html)
""",

    "mixture-of-experts": """# Mixture of Experts (MoE)

Dense transformers tie model capacity directly to compute per token: doubling knowledge weights doubles FLOPs and HBM reads for every single generated word. **Mixture of Experts (MoE)** decouples **total knowledge parameters** from **active compute FLOPs** by replacing the single large MLP in each block with `E` specialized smaller MLPs (`8` to `256` experts) paired with a lightweight learned **router**.

```mermaid
flowchart LR
    accTitle: Sparse Mixture of Experts token routing
    accDescr: Router scores E experts per token and activates only top-k paths, decoupling total knowledge capacity from per-token FLOPs.
    Tok[Token x] --> Router[Gating Softmax Top-k]
    Router -->|w1| E1[Expert 1 Active]
    Router -->|w2| E2[Expert 2 Active]
    Router -.->|skipped| E3[Experts 3..E Idle]
    E1 --> Sum[Weighted Sum]
    E2 --> Sum
```

## Total vs. active parameters in flagship MoE systems

For each incoming token hidden vector `x`, the router computes `softmax(W_router x)` and invokes **only the top `k` experts** (`k = 2` in Mixtral `8×7B`, `k = 8` out of `256` in DeepSeek-V3), outputting `Σ w_i Expert_i(x)`.

- **Compute win:** Mixtral `8×7B` has ~47B total weights yet executes only **~13B active parameters** per token—decoding roughly as fast as a dense 13B model while approaching 70B-class quality.
- **Systems trap (VRAM + All-to-All):** Every expert weight matrix *must stay loaded in GPU HBM simultaneously* because different tokens in a batch route to different experts. Serving 47B or 671B total parameters still consumes huge cluster VRAM and relies on **Expert Parallelism (EP)** with `All-to-All` network collectives to ship tokens across GPUs.

:::misconception
Assuming an MoE model fits on a smaller single GPU just because it advertises "13B active parameters" causes immediate OOM crashes. Active parameters set **FLOPs**; total parameters (`47B`, `671B`) still set the **VRAM footprint**.
:::

**Quick check:** Why do MoE training pipelines add an auxiliary **load-balancing loss** (or bias-update balancing in DeepSeek-V3) to the router?

```answer
Without load balancing, routers collapse onto a few popular experts early in training—wasting remaining capacity and stalling distributed batches because straggler GPUs hold overloaded expert queues.
```

## Useful References

- [Fedus et al. — Switch Transformers](https://arxiv.org/abs/2101.03961)
- [Jiang et al. — Mixtral of Experts](https://arxiv.org/abs/2401.04088)
- [DeepSeek-AI — DeepSeek-V3 Technical Report](https://arxiv.org/abs/2412.19437)
""",

    "quantization": """# Quantization (FP16 → FP8 / INT4)

Single-request autoregressive decode is overwhelmingly **memory-bandwidth bound**, not math bound. A 70B BF16 model stores `140 GB` of weights; reading all 140 GB across a 3 TB/s H100 memory bus physically caps bare-metal speed regardless of Tensor Core FLOPs. **Weight quantization** shrinks weights from 16 bits down to **8-bit (`FP8`/`INT8`)** or **4-bit (`AWQ`/`GPTQ`/`NF4`)**—cutting VRAM footprint **2×–4×** and boosting single-stream token rate almost identically.

```mermaid
flowchart LR
    accTitle: Outlier-aware 4-bit weight quantization preserving salient channels
    accDescr: Calibration identifies ~1% high-magnitude activation channels; AWQ scales them before INT4 rounding to protect perplexity.
    W[BF16 Weights: 16-bit] --> Cal[Activation Calibration]
    Cal -->|Protect ~1% Salient Channels| Scale[Per-Channel Scaling]
    Scale --> Pack[4-bit Group Quantized + FP16 Scales]
```

## Why naive rounding destroys LLM accuracy above ~6.7B

Uniformly mapping an entire tensor's `[min, max]` range onto 16 discrete integers (`INT4`) fails catastrophically on large transformers. Dettmers et al. (*LLM.int8()*, 2022) revealed that above ~6.7B parameters, roughly **0.1%–1% of activation feature channels consistently carry values 20×–100× larger** than typical weights. One extreme value stretches the quantization grid, crushing ordinary weights onto zero.

Modern production 4-bit methods defeat outliers with two mechanisms:
- **Group-wise quantization (`group_size = 64` or `128`):** Compute separate scale/zero-point metadata per small block of weights rather than per tensor or whole row.
- **Activation-Aware Weight Quantization (AWQ):** Run a tiny calibration corpus, identify the ~1% high-activation input channels, and scale those weights up prior to INT4 rounding so critical features keep fine resolution.

:::note
Weight-only `W4A16` quantization (`4-bit` weights dequantized on the fly to `FP16` inside registers) speeds up **low-batch latency** because HBM read bytes drop 4×. At **high server batch sizes**, compute dominates instead—favoring **`FP8` (`W8A8`)** native Tensor Core execution on H100/B200 GPUs.
:::

**Quick check:** Roughly how much GPU VRAM is needed purely for model weights when serving a 70B parameter model in 4-bit `AWQ` (group size 128 with FP16 scales)?

```answer
70B × 0.5 bytes = 35 GB for raw 4-bit weights, plus ~2–4 GB for group-size-128 FP16 scale/zero metadata (~38–40 GB total, fitting cleanly onto a single 48 GB or 80 GB GPU with room for KV cache).
```

## Useful References

- [Dettmers et al. — LLM.int8(): 8-bit Matrix Multiplication for Transformers](https://arxiv.org/abs/2208.07339)
- [Lin et al. — AWQ: Activation-aware Weight Quantization](https://arxiv.org/abs/2306.00978)
""",

    "sparse-attention": """# Sparse attention & sliding windows

Standard self-attention connects every token to all prior tokens, demanding `O(N^2)` FLOPs during prefill and unbounded `O(N)` KV-cache growth as conversations stretch toward 128K–1M tokens. **Sparse attention** restricts each query position `t` to a structured subset of keys—typically a **local sliding window** of width `w` (`t - w … t`), **dilated global tokens**, and dedicated **attention sink** anchors—dropping complexity toward linear `O(N · w)`.

```mermaid
flowchart LR
    accTitle: Sliding-window plus attention-sink hybrid attention mask
    accDescr: Each token attends to initial global sink tokens plus its nearest w local predecessors, avoiding quadratic N×N compute.
    Tok[Query Position t] --> Sink[Initial Global / Sink Tokens 0..3]
    Tok --> Win[Local Sliding Window t−w .. t]
    Tok -.->|dropped / evicted| Mid[Old Middle Tokens]
```

## Attention sinks explain why naive sliding windows collapse

Early attempts at rolling KV eviction kept only the latest `w = 4,096` tokens and deleted token `0`. Counterintuitively, perplexity exploded into gibberish the instant token `0` rotated out—even on unrelated recent text!

Xiao et al. (*StreamingLLM*, 2023) uncovered the reason: because `softmax` weights **must sum to `1.0`** at every layer even when a query finds no useful key match, transformers adopt the first few initial tokens (`BOS` / prompt tokens 0–3) as a low-norm **probability sink** ("garbage bin" for unneeded weight). Evicting those sink tokens forces softmax mass abruptly onto random recent words, corrupting activations.

:::note
Retaining **just 4 initial sink tokens** permanently alongside a rolling sliding window of `w` recent tokens stabilizes streaming inference cleanly out to **millions of tokens** without fine-tuning, while bounded KV cache stays strictly `O(4 + w)`.
:::

**Quick check:** In a sliding-window transformer (`w = 4096`) across 32 stacked layers, how far back can a token at layer 32 indirectly see?

```answer
Up to `32 × 4096 = 131,072` tokens! Each layer steps `w` tokens further left through its predecessors, giving an effective multi-hop receptive field `L × w` while keeping per-layer compute linear.
```

## Useful References

- [Xiao et al. — Efficient Streaming Language Models with Attention Sinks (StreamingLLM)](https://arxiv.org/abs/2309.17453)
- [Jiang et al. — Mistral 7B (Sliding Window Attention)](https://arxiv.org/abs/2310.06825)
""",

    "slm-and-distillation": """# Small language models & distillation

Shipping a 400B–671B frontier model for binary routing, structured entity extraction, PII redaction, or repetitive domain SQL generation burns **10×–50× higher latency and inference cost** than the task warrants. **Knowledge distillation** transfers complex judgment from a heavy **teacher** model into a compact **student** (`1.5B–8B` parameters) that executes in milliseconds on a single consumer or edge GPU.

```mermaid
flowchart LR
    accTitle: Teacher-to-student distillation pipeline
    accDescr: Large frontier teacher generates verified reasoning traces and logit targets used to train a fast compact student model.
    Prompts[Curated Domain Prompts] --> Teacher[Frontier Teacher Model]
    Teacher -->|Filter via Verifier / Evals| Gold[Verified Traces & Soft Logits]
    Gold --> Student[Compact 3B–8B Student Model]
    Student --> Prod[Low-Latency On-Prem / Edge Serving]
```

## Two practical ways distillation runs in industry

- **Logit / dark-knowledge matching (Hinton et al.):** Train the student to minimize KL divergence against the teacher's full softened softmax probabilities (`T > 1`) instead of hard 1-hot ground truth, transferring rich ambiguity structure (`"BMW"` ranks closer to `"Audi"` than `"banana"`). Requires direct white-box teacher logits.
- **Synthetic trace & rejection-sampling distillation (modern black-box):** Sample diverse prompts through a frontier model, filter trajectories using unit tests, schema checkers, or verifiers, and fine-tune a small model (`Qwen-7B`, `Llama-8B`) via SFT on the verified reasoning traces—the exact recipe behind `DeepSeek-R1-Distill` compact models.

:::misconception
Distilling unfiltered synthetic outputs blindly replicates teacher hallucinations ("model collapse"). Always place a **deterministic verifier, regex/SQL parser, or human-curated rubric** between teacher generation and student training.
:::

**Quick check:** When does a distilled 7B model outperform a frontier API in production?

```answer
Whenever the task distribution is bounded (classification, JSON parsing, tool routing, domain Q&A), latency targets sit under 150 ms, data cannot leave a VPC, or unit economics scale to billions of monthly tokens.
```

## Useful References

- [DeepSeek-AI — DeepSeek-R1 (Distillation Results)](https://arxiv.org/abs/2501.12948)
- [Hinton et al. — Distilling the Knowledge in a Neural Network](https://arxiv.org/abs/1503.02531)
""",

    "reasoning-models-with-human-feedback": """# Post-training: SFT, RLHF, DPO & RLVR

Raw pretrained LLMs act like autocomplete engines trained on mixed web prose rather than dependable engineers: left unaligned, they drift off format, echo misinformation, or continue prompts rather than answering them. **Post-training alignment** sculpts that base distribution through sequential optimization stages, evolving from human preference tuning into **Reinforcement Learning with Verifiable Rewards (RLVR)**.

```mermaid
flowchart LR
    accTitle: Modern LLM post-training alignment pipeline
    accDescr: Base model undergoes SFT for instruction format, then DPO/RLHF for human preference, and RLVR for verifiable reasoning.
    Base[Pretrained Base Model] --> SFT[1. SFT: Format & Tone]
    SFT --> Pref[2. RLHF / DPO: Human Preferences]
    Pref --> RLVR[3. RLVR: Math / Code Verifier Rewards]
```

| Stage | Optimization Signal | Key Strengths & Failure Modes |
| --- | --- | --- |
| **SFT** (Supervised Fine-Tuning) | Human/teacher `(prompt, response)` pairs | Fast format & chat-template learning; bounded by imitation ceiling |
| **RLHF (PPO)** | Learned Reward Model trained on pairwise `(chosen, rejected)` labels | Captures nuanced tone/safety; complex 4-model GPU memory footprint; vulnerable to reward hacking |
| **DPO** (Direct Preference Opt.) | Closed-form preference loss directly on policy ratios vs frozen reference | No separate Reward Model or online RL rollout needed; can overfit stale offline datasets |
| **RLVR (GRPO / PPO)** | Deterministic programmatic verifiers (unit tests, symbolic math check) | Unlocks deep backtracking & long test-time reasoning (`o1`, `DeepSeek-R1`) without human reward bias |

## Why RLVR unlocked spontaneous self-correction

In creative writing, a reward model only approximates vague human taste—inviting Goodhart's Law exploits (e.g., models rambling in verbose markdown lists because annotators subconsciously equated length with helpfulness). When tasks have **objective deterministic verifiers**—compiling Rust code and passing unit tests, or proving a symbolic math identity—**GRPO** samples groups of completions, rewards strictly `1` for pass / `0` for fail, and reinforces reasoning strategies (`wait, let me recheck step 2...`) purely because they win verifications.

**Quick check:** What explicit component present in classical RLHF (`PPO`) do both `DPO` and verifier-based `GRPO` remove?

```answer
`DPO` eliminates both the explicit Reward Model and online RL sampling (converting preference learning to direct classification loss); verifier `GRPO` removes the learned neural Reward Model and Value critic, using deterministic test outcomes + group-mean baselines instead.
```

## Useful References

- [Ouyang et al. — InstructGPT](https://arxiv.org/abs/2203.02155)
- [Rafailov et al. — Direct Preference Optimization (DPO)](https://arxiv.org/abs/2305.18290)
""",

    "chain-of-thought": """# Chain-of-thought & self-consistency

Because a transformer executes a fixed stack of `L` blocks per forward pass, forcing it to emit a complex final answer immediately (`"Answer: 42"`) restricts computation to `O(1)` sequential steps. **Chain-of-Thought (CoT)** prompting (Wei et al., 2022) converts generated tokens into an externalized **scratchpad working memory**: each intermediate line reads prior steps through causal attention before advancing to the next deduction.

```mermaid
flowchart LR
    accTitle: Single-chain CoT vs Self-Consistency majority voting
    accDescr: Sampling k diverse reasoning chains and taking majority answer eliminates single-path arithmetic slips.
    Q[Complex Prompt] -->|Sample k=8 chains| C1[Chain 1 → Ans: 42]
    Q -->|Sample k=8 chains| C2[Chain 2 → Ans: 42]
    Q -->|Sample k=8 chains| C3[Chain 3 → Ans: 39]
    C1 --> Vote[Majority Vote → 42]
    C2 --> Vote
    C3 --> Vote
```

## Self-consistency converts parallel samples into accuracy

A single greedy (`T = 0`) CoT rollout remains brittle: one sign error midway corrupts the entire remainder. **Self-consistency** (Wang et al., 2022) samples `k` independent reasoning traces at positive temperature (`T ≈ 0.6–0.8`), extracts each candidate's final answer, and outputs the **majority consensus**—consistently turning noisy single-path accuracy into major accuracy gains on math and logic benchmarks because distinct wrong heuristics rarely collide on the identical wrong number.

:::misconception
Prompted Chain-of-Thought strings are **not guaranteed to faithfully mirror internal computation**: models sometimes decide an answer intuitively in early layers and rationalize flawed intermediate steps afterwards. Always route multi-digit math, date arithmetic, and financial invariants into a deterministic Python or SQL tool instead of trusting pure token arithmetic.
:::

**Quick check:** Why does emitting intermediate steps before an answer fundamentally give a fixed-depth transformer more computational power?

```answer
Every generated reasoning token creates a fresh column in the residual stream and runs another full `L`-block forward pass—scaling sequential reasoning depth with sequence length `O(T_thought)` instead of fixed network depth `O(L)`.
```

## Useful References

- [Wei et al. — Chain-of-Thought Prompting Elicits Reasoning in LLMs](https://arxiv.org/abs/2201.11903)
- [Wang et al. — Self-Consistency Improves Chain of Thought Reasoning](https://arxiv.org/abs/2203.11171)
""",

    "tool-usage-in-llms": """# Tool usage & ReAct loops

Even frontier weights freeze knowledge at a training cutoff, guess imperfectly on 8-digit multiplication, and hold zero ability to mutate external state. **ReAct (Reason + Act)** (Yao et al., 2022) solves this by alternating **Thought → structured Tool Call → Environment Observation** inside a loop, turning deterministic software engines (search indexes, SQL warehouses, Python interpreters, ticketing APIs) into live sensors and actuators.

```mermaid
flowchart LR
    accTitle: ReAct thought-action-observation execution cycle
    accDescr: Model emits structured JSON tool arguments, host validates and executes in sandbox, and appends observation to context.
    Model[LLM] -->|Emit JSON tool_call| Val[Schema & Auth Validator]
    Val -->|Execute| Tool[Search / SQL / Code Sandbox]
    Tool -->|Structured Result or Error| Model
```

## Three engineering practices separating toy wrappers from prod agents

1. **Constrained decoding / strict JSON schemas:** Use grammar-masked decoding (`enum`, `required`, strict JSON types) so the model cannot produce unparseable brackets or invented field names under temperature sampling.
2. **Actionable, self-healing error messages:** Do not return generic `"500 Internal Error"` or a 100-line Python traceback to the context window. Return terse diagnostic guidance—`"Unknown column 'usr_id'. Available columns: user_id, created_at"`—allowing the model to self-correct cleanly on the following turn.
3. **Least-privilege sandboxing & idempotency:** Run generated code in ephemeral network-isolated containers (`gVisor` / microVM) with strict wall-clock timeouts, and tag state-mutating tool actions with idempotency keys plus confirmation gates.

:::note
Invest in your **Agent–Computer Interface (ACI)** as carefully as UI design: crisp tool docstrings stating argument formats, edge cases, and expected units cut invalid tool-call retries far better than adding longer persona rules in the system prompt.
:::

**Quick check:** Suppose a SQL execution tool hits a missing-column error on turn 2. What error payload yields the highest recovery rate on turn 3?

```answer
A concise, structured observation naming the invalid identifier alongside the exact list of valid table/column names—not an opaque error code or full framework stack trace.
```

## Useful References

- [Yao et al. — ReAct: Synergizing Reasoning and Acting in Language Models](https://arxiv.org/abs/2210.03629)
- [Anthropic — Building Effective Agents](https://www.anthropic.com/engineering/building-effective-agents)
""",

    "tree-of-thought": """# Tree of thought & test-time compute scaling

Greedy Chain-of-Thought follows one irreversible linear trajectory—if step 2 guesses a dead-end algebraic substitution or misses an invariant, step 8 simply accelerates away from the solution. **Tree of Thought (ToT)** (Yao et al., 2023) applies classical tree search (**BFS, beam search, or Monte Carlo Tree Search**) directly over partial token reasoning states: generate `b` candidate next steps, score partial trajectories with a verifier or critic, prune weak branches, and backtrack deliberately.

```mermaid
flowchart LR
    accTitle: Tree of Thought branching, scoring, and pruning
    accDescr: State branches into multiple candidate thoughts; a verifier scores each branch and prunes weak paths.
    Root[Problem State] -->|Generate b candidates| B1[Branch 1: Score 0.9]
    Root --> B2[Branch 2: Score 0.2]
    B1 --> Expand[Expand Promising Subtree]
    B2 -.-> Prune[Prune Dead End]
```

## Test-time compute acts as a second scaling law

Building on ToT, Snell et al. (*Scaling LLM Test-Time Compute Optimally*, 2024) demonstrated a pivotal trade-off for applied engineers: rather than scaling pretraining parameters unconditionally, allocating extra inference FLOPs to **verifier-guided beam search and iterative self-revision** allowed a compact model to beat a **14× larger pretrained model** operating under a single-pass greedy budget on complex math problems.

## When tree search helps—and when it is overkill

- **Sweet spot:** Lookahead-heavy tasks with crisp intermediate verification (`puzzles`, `proof sketches`, `SQL/code generation with compiler tests`, `multi-step constraint planning`).
- **Overkill:** Low-entropy extraction, classification, or conversational chat where branching multiplies token latency and API cost (`O(b · depth)`) with near-zero quality gain over one well-prompted call.

:::note
Process Reward Models (**PRMs**) score *intermediate* steps rather than waiting for the final answer, enabling early pruning of broken search branches before spending tokens completing doomed subtrees.
:::

**Quick check:** What property must a task have for Tree of Thought or MCTS search to reliably outperform single-shot generation?

```answer
A reliable scoring signal (compiler/test feedback, symbolic verifier, or strong Process Reward Model) that can distinguish promising partial states from dead ends before leaf completion.
```

## Useful References

- [Yao et al. — Tree of Thoughts: Deliberate Problem Solving with LLMs](https://arxiv.org/abs/2305.10601)
- [Snell et al. — Scaling LLM Test-Time Compute Optimally](https://arxiv.org/abs/2408.03314)
""",
}
