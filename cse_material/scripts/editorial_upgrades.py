#!/usr/bin/env python3
"""High-retention, engineering-blog-grounded rewrites for flagship System Design topics."""

EDITORIAL_UPGRADES: dict[str, str] = {
    "retries-timeouts-idempotency": """# Retries, timeouts, and idempotency

In February 2017, Stripe engineer Brandur Leach documented a failure mode every payments API encounters: a client submits a charge, the server commits it to Postgres, and the TCP connection drops before the `200 OK` reaches the caller. From the caller's seat, a lost request and a lost reply look identical. Retry blindly without deduplication and you double-charge the customer; refuse to retry and transient packet loss drops legitimate revenue.

Marc Brooker (AWS Principal Engineer, *Amazon Builders' Library*: "Timeouts, retries, and backoff with jitter") pairs this with the complementary hazard at fleet scale: **retries without backoff, jitter, and global budgets amplify a partial brownout into a self-inflicted outage**. Timeouts bound waiting, retries recover transient faults, and idempotency makes replay safe. None of the three substitutes for the others.

## Timeouts: derive the ceiling from downstream p99.9

Threads, sockets, and connection pools are finite resources. Waiting indefinitely on a stalled peer pins those resources until callers upstream collapse too. Yet setting timeouts aggressively short triggers **false timeouts**—canceling requests that were 95% done and immediately converting them into extra retry traffic.

Brooker's rule of thumb in AWS services is to pick an acceptable false-timeout budget (typically **0.1%**) and set the per-attempt timeout near the downstream service's **p99.9 latency**, paired with a separate end-to-end **request deadline** propagated across hops. If an operation has a 1,000 ms overall budget and 650 ms has elapsed across queueing and attempt 1, attempt 2 must inherit the remaining 350 ms—not start a fresh 1,000 ms clock.

## Backoff + Full Jitter breaks retry synchronization

Plain exponential backoff (`1s, 2s, 4s, 8s...`, capped at a ceiling such as 20s) gives a degraded dependency breathing room, but introduces a subtler failure: **synchronized waves**. When 5,000 clients fail against a recovering shard at `t = 0`, deterministic backoff aligns all 5,000 retries at `t = 1s`, `t = 3s`, and `t = 7s`—hammering the recovering shard in periodic spikes.

AWS's benchmark of backoff variants recommends **Full Jitter**, drawing each sleep uniformly across `[0, cap_delay]`:

```python title="exponential backoff with full jitter (AWS Builders' Library)"
import random

def backoff_with_full_jitter(attempt: int, base_ms: float = 100.0, cap_ms: float = 20_000.0) -> float:
    exp_ceiling = min(cap_ms, base_ms * (2 ** attempt))
    return random.uniform(0.0, exp_ceiling)
```

Full Jitter spreads retry load smoothly across time while preserving lower average completion latency than fixed backoff.

## Retry amplification and retry budgets

If layer A retries 3 times, layer B retries 3 times, and layer C retries 3 times, a single failing leaf call causes `3^3 = 27` upstream attempts—a classic **retry storm**. Two production guardrails prevent this:

1. **Retry at a single layer** (typically closest to the caller that owns the UX or durable job), while internal hops fail fast with explicit retryability headers.
2. **Enforce a retry budget** (popularized by Google SRE and Finagle/Envoy): track total requests vs. retries in a rolling window and cap retries at **~10% of total traffic** (plus a small baseline allowance for low-QPS periods). Once the budget drains, fail fast rather than fueling a congestive death spiral.

## Idempotency keys turn network ambiguity into safe replay

```mermaid
sequenceDiagram
    participant Client
    participant API
    participant Ledger as Postgres Ledger

    Client->>API: POST /charges (Idempotency-Key: k1)
    API->>Ledger: INSERT INTO idempotency_keys (key=k1, state=in_flight)
    API->>Ledger: Commit charge + update key response_snapshot
    Note over Client,API: Reply packet dropped on network
    Client->>API: Retry POST /charges (Idempotency-Key: k1)
    API->>Ledger: SELECT response_snapshot WHERE key=k1
    Ledger-->>API: Found committed snapshot
    API-->>Client: Replay saved 200 OK (no second charge)
```

Following Stripe's Postgres pattern, an idempotency key (`UUIDv4` generated once per user intent, not per HTTP attempt) protects mutations through three invariants:

- **Payload fingerprint check:** Store a hash of the request parameters alongside the key; reject reuse of the same key with different parameters (`422`/`409`) instead of silently returning the old result.
- **Atomic recovery points:** Record progress inside the same local ACID transaction as the business mutation, or split external side effects into explicit recovery phases so a crash mid-flight leaves a deterministic resume point.
- **Concurrent duplicate lock:** When two identical retries arrive simultaneously before either finishes, return `409 Conflict` ("request in progress") rather than executing twice.

| Mechanism | Primary Failure Prevented | Key Parameter / Invariant | Production Source |
| --- | --- | --- | --- |
| Attempt timeout + deadline | Hung threads & pool exhaustion | ~p99.9 downstream + propagated remaining budget | AWS Builders' Library |
| Full Jitter backoff | Synchronized thundering-herd retry waves | `uniform(0, min(cap, base * 2^attempt))` | Marc Brooker (AWS) |
| Retry budget (~10%) | Multi-hop `3^N` retry amplification storms | Cap retries as a fraction of active traffic | Google SRE / Envoy |
| Idempotency ledger | Duplicate side effects on lost replies | Unique `(actor, key)` + payload hash + saved response | Brandur Leach (Stripe) |

## Useful References

- [Marc Brooker — Timeouts, retries, and backoff with jitter (AWS Builders' Library)](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/)
- [Brandur Leach — Implementing Stripe-like Idempotency Keys in Postgres](https://brandur.org/idempotency-keys)
- [[wiki/case-stripe-idempotency-keys|Case: Stripe's idempotency keys]]
- [[wiki/load-shedding|Load shedding]]
""",

    "tail-latency": """# Tail latency

Jeff Dean and Luiz André Barroso opened their landmark 2013 paper *"The Tail at Scale"* (*Communications of the ACM*) with a counterintuitive production fact: **a server that is fast 99% of the time still produces slow responses for the majority of users once requests fan out.**

When a single user query fans out in parallel across 100 leaf partitions—typical of search, news feeds, or microservice graphs—the coordinator cannot reply until the **slowest** of the 100 backends finishes. Even if every backend maintains a 99th percentile (`p99`) latency of 1 second, the probability that *at least one* of the 100 servers hits its slow 1% tail is:

```text title="fan-out tail probability"
P(slow) = 1 - 0.99^100 ≈ 0.634  (63.4%)
```

More than three out of every five user requests cross the 1-second mark, even though every individual machine hits its SLA 99% of the time.

```mermaid
flowchart LR
    accTitle: Fan-out tail latency amplification across parallel leaf shards
    accDescr: One slow backend out of N parallel shards dictates overall coordinator response latency.
    Client[Coordinator Query] --> S1[Shard 1: 8ms]
    Client --> S2[Shard 2: 11ms]
    Client -.-> S99[Shard 100 GC/Queue Stall: 1,100ms]
    S1 --> Join[Wait for Slowest]
    S2 --> Join
    S99 --> Join
    Join --> Resp[User Latency = 1,100ms]
```

## Why individual servers stutter

Tail spikes rarely come from a single broken algorithm; they emerge from shared-resource interference across machines:

- **Garbage collection & compaction:** Stop-the-world JVM GC pauses or background LSM-tree compactions freeze request threads for tens or hundreds of milliseconds (the exact trigger behind Discord's migration from 177 Cassandra nodes to ScyllaDB).
- **Queueing behind heavy requests:** A single expensive scan or cold cache fill sits ahead of tiny point lookups in a shared FIFO queue.
- **Noisy neighbors & power management:** Multi-tenant CPU throttling, NIC interrupts, and background OS page-cache flushes briefly starve foreground threads.

## Mitigation 1: Hedged requests (trading ~2% load for 20× lower p99.9)

If tail latency is largely uncorrelated across replicas, waiting blindly for one slow replica wastes time. With **hedged requests**, the client sends the read to Replica A, waits a short threshold (typically the **p95 latency**, e.g., 10 ms), and only if Replica A has not replied, dispatches a duplicate read to Replica B, taking whichever finishes first.

In Google's benchmark reading 1,000 keys across 100 servers, deferring a hedged copy by just 10 ms slashed **p99.9 latency from 1,800 ms down to 74 ms** while adding only **~2% extra server load**—because 95% of requests never trigger the hedge at all.

:::misconception
Hedged requests must **only** target idempotent reads and must be gated by a circuit breaker or retry budget. Hedging under global fleet saturation turns a 2% overhead into a 2× load spike.
:::

## Mitigation 2: Tied requests cancel queued duplicates

Hedged requests risk double-executing if both replicas sit in queues and start simultaneously. **Tied requests** solve this by attaching the sibling's address to each duplicate: the moment Replica A dequeues the request and **begins execution**, it sends a lightweight cancellation packet to Replica B so B drops the duplicate from its queue before spending compute.

## Mitigation 3: Canary requests and micro-partitioning

- **Canary requests:** Before fanning out a dangerous new query across 1,000 shards, test it against 1 shard first so a bad regex or query plan doesn't trigger correlated crashes across the entire fleet.
- **Micro-partitioning:** Assigning many small virtual shards per physical host (rather than 1 giant shard per machine) lets an overloaded machine shed small slices smoothly to multiple healthy peers.

| Technique | Primary Mechanism | Extra Load | Best Applied When |
| --- | --- | --- | --- |
| Hedged requests | Issue replica read after p95 delay | ~2–5% | Uncorrelated single-node stalls on idempotent reads |
| Tied requests | Dequeueing replica cancels sibling queue | <2% | Queueing delay dominates execution time |
| Canary requests | Probe 1 shard before wide fan-out | Negligible | Complex user queries / untrusted filters |
| Micro-sharding | Fine-grained partitions per physical node | None | Rapidly rebalancing hot or degraded hosts |

## Useful References

- [Jeff Dean & Luiz André Barroso — The Tail at Scale (CACM 2013)](https://research.google/pubs/the-tail-at-scale/)
- [[wiki/retries-timeouts-idempotency|Retries, timeouts, and idempotency]]
- [[wiki/load-shedding|Load shedding]]
""",

    "load-shedding": """# Load shedding

In *Amazon Builders' Library* ("Using load shedding to avoid overload"), David Yanacek draws a sharp distinction between **throughput** (total requests a server attempts) and **goodput** (requests completed successfully before the caller's timeout expires). When arrival rate exceeds capacity, queues inside load balancers and application thread pools swell. Raw throughput may look flat, while **goodput collapses toward zero** because the server burns CPU finishing requests whose callers have already timed out and retried.

**Load shedding** is the deliberate, cheap refusal of excess work early in the request path so the capacity you still have finishes real work inside SLO.

## Little's Law explains why queues trigger collapse

**Little's Law** binds active concurrency (`L`), arrival rate (`λ`), and average latency (`W`):

```text title="Little's Law"
L = λ × W
```

If a database connection pool caps concurrency at `L = 100` and a slow query increases `W` from 10 ms to 200 ms, sustainable throughput `λ` drops 20×—from 10,000 req/s down to 500 req/s. Any arrivals above 500 req/s cannot execute concurrently; they pile into buffers, driving `W` higher still, causing client timeouts, triggering retries, and locking the service in **congestive collapse**.

```mermaid
flowchart LR
    accTitle: Early admission and load shedding vs FIFO queue collapse
    accDescr: Shedding excess load before expensive DB or compute work preserves goodput under spike.
    In[Traffic Spike] --> Gate{Admission Cap / Priority}
    Gate -->|Within Concurrency| Worker[Pool Executes Fast]
    Gate -.->|Over Cap: Cheap 503| Drop[Fail Fast + Retry-After]
    Worker --> Good[High Goodput Preserved]
```

## FIFO vs. LIFO under overload

When queues are unavoidable, **FIFO is the worst possible scheduling order during sustained overload**: every request sits through the entire backlog before execution, so *all* requests risk exceeding client timeouts.

AWS and Google SRE recommend switching overloaded internal queues to **LIFO (Last-In, First-Out)**—or **CoDel** (Controlled Delay, which drops items that waited longer than a target threshold):

- **LIFO serves the freshest arrivals first**, where the client is still connected and waiting for an answer.
- Stale requests pushed to the tail expire cleanly via deadline checks instead of consuming database locks or CPU cycles for an abandoned caller.

## Priority-aware shedding and adaptive concurrency

Not all requests carry equal business value during an incident. A checkout write or health check should survive while background analytics, search autocomplete, or non-critical enrichment shed cleanly:

1. **Shed before spending the scarce resource:** Reject at the edge proxy or middleware *before* parsing large JSON bodies, running auth crypto if unauthenticated, or opening DB transactions.
2. **Tiered criticality:** Classify traffic into `critical` (payments, login), `standard` (reads), and `sheddable` (recommendations, telemetry) and drop lower tiers first when queue wait or CPU crosses threshold.
3. **Adaptive concurrency limits (Netflix Concurrency Limits):** Instead of static thread limits, measure minimum baseline RTT (`RTT_min`) vs. observed `RTT` (TCP Vegas / Gradient2 algorithms) to shrink the in-flight concurrency window dynamically whenever queueing builds up.

| Strategy | Behavior Under Spike | Trade-off |
| --- | --- | --- |
| Unbounded FIFO queue | Latency grows linearly; callers time out; goodput hits 0 | Never use without strict queue-wait caps |
| Fixed concurrency cap + 503 | Rejects excess cheaply at entry; preserves baseline latency | Requires tuning cap per hardware/workload |
| LIFO + deadline check | Prioritizes connected callers; drops stale items at dequeue | Older requests starve during continuous overload |
| Adaptive limit (Gradient2) | Tracks RTT inflation to adjust concurrency automatically | Needs noisy-measurement smoothing |

## Useful References

- [David Yanacek — Using load shedding to avoid overload (AWS Builders' Library)](https://aws.amazon.com/builders-library/using-load-shedding-to-avoid-overload/)
- [Google SRE Book — Handling Overload](https://sre.google/sre-book/handling-overload/)
- [[wiki/retries-timeouts-idempotency|Retries, timeouts, and idempotency]]
- [[wiki/tail-latency|Tail latency]]
""",

    "consistent-hashing": """# Consistent hashing

Naive modulo partitioning (`shard = hash(key) % N`) works only while `N` stays fixed. Change `N` from 10 to 11—because a node crashed or a new node scaled out—and nearly **10/11 (~91%) of keys change their remainder**. In a distributed cache, that causes a fleet-wide cache miss storm straight into the primary database; in a stateful store, it forces massive cross-network data migration.

Introduced by Karger et al. (1997) for Akamai web caching and popularized by Amazon's **Dynamo** paper (2007), **consistent hashing** bounds key movement to roughly **1 / N** whenever a node joins or leaves—assuming the hash ring itself is configured to avoid uneven gaps.

## Virtual nodes fix ring skew

Placing one point per physical server on a `[0, 2^32)` ring fails in practice: with 10 servers, random hash spacing routinely leaves one server owning 3× the key range of another, and losing one server dumps 100% of its traffic onto a single clockwise neighbor.

Production rings (Dynamo, Cassandra, Memcached clients) map each physical machine to **100–200 virtual nodes (vnodes)** scattered around the ring:

- **Uniform variance:** Key ownership variance drops from `O(1)` down to `O(1 / √V)`, smoothing capacity across heterogeneous hardware (a 64 GB node can receive twice as many vnodes as a 32 GB node).
- **Distributed recovery:** When one physical host dies, its 150 vnodes scatter across dozens of surviving peers rather than overwhelming one successor.

```mermaid
flowchart LR
    accTitle: Consistent hashing ring with virtual nodes and key lookup
    accDescr: Keys hash onto a fixed ring and walk clockwise to the next virtual node mapped to a physical shard.
    Key[hash key = 20] --> Walk[Clockwise Search]
    Walk --> VNode[Next vnode D at 25]
    VNode --> Phys[Physical Shard B]
    Phys -.-> Repl[Next distinct physical shard for replica]
```

:::interactive name="ConsistentHashRing"
:::

## Bounded Loads prevent hot-key meltdowns (Vimeo & Google)

Standard consistent hashing handles **uniform** keys well, but fails when one viral key receives 40% of cluster traffic—or when a node becomes overloaded and its immediate clockwise neighbor inherits the overload too.

Mirrokni et al. (*Consistent Hashing with Bounded Loads*, 2017—used in **Vimeo's** and **Google Maglev / Cloudflare** load balancers) enforces a hard capacity cap on every node:

1. Compute average cluster load `L̄ = total_load / N` and cap each node at `c = ceil((1 + ε) · L̄)` (e.g., `ε = 0.25`, max 125% of mean load).
2. Hash the key to its primary ring node. If that node is already at cap $c$, **walk clockwise to the first node below $c$**.
3. If every node is saturated, shed load rather than cascading.

This preserves near-minimal key churn during scaling while guaranteeing no single backend absorbs unbounded hot-key traffic.

:::note
Consistent hashing only solves **routing**. For a cache, stale misses heal lazily; for a durable storage shard, adding a node still requires streaming historical key ranges before cutting over ownership.
:::

## Useful References

- [Amazon Dynamo Paper (SOSP 2007)](https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf)
- [Vimeo Engineering — Improving Load Balancing with Consistent Hashing with Bounded Loads](https://medium.com/vimeo-engineering-blog/improving-load-balancing-with-a-new-consistent-hashing-algorithm-9f1bd75709ed)
- [[wiki/sharding-and-partitioning|Sharding and partitioning]]
- [[wiki/distributed-cache-design|Distributed cache design]]
""",

    "distributed-cache-design": """# Distributed cache design

A single in-process `Map` is fast until you run 50 stateless web servers: hit rate fragments 50 ways, and every deploy wipes cold memory across the fleet. Moving cached entries into a shared cluster (`Memcached` / `Redis`) pools hit rates—and immediately introduces three production failure modes documented in Facebook's landmark NSDI 2013 paper, ***"Scaling Memcache at Facebook"*** (Nishtala et al.).

## Problem 1: Stale sets and thundering herds (solved via Lease Tokens)

Suppose Writer A updates `user:42` in MySQL and invalidates the cache, while Reader B concurrently misses the cache, queries an old replica, and writes the stale value back into Memcached *after* the invalidation. The cache is now **silently poisoned** until TTL expires. Meanwhile, if `user:42` is a viral key that expires, thousands of concurrent misses stampede the database simultaneously (**thundering herd**).

Facebook eliminated both failures with a single mechanism—**64-bit Memcache Lease Tokens** (analogous to hardware `load-link / store-conditional`):

```mermaid
sequenceDiagram
    participant C1 as Client 1 (miss)
    participant C2 as Client 2 (concurrent miss)
    participant MC as Memcache Server
    participant DB as Database

    C1->>MC: GET hot_key
    MC-->>C1: MISS + Lease Token L1 (10s cooldown starts)
    C2->>MC: GET hot_key
    MC-->>C2: WAIT (cooldown active, no DB stampede)
    C1->>DB: SELECT row
    DB-->>C1: fresh value
    C1->>MC: SET(hot_key, val, lease=L1)
    Note over MC: Reject if DELETE arrived since L1 issued
    MC-->>C1: OK (stored)
```

1. **Stopping stale sets:** Every cache miss receives a 64-bit `lease_token`. If a `DELETE` invalidates that key before the client calls `SET(key, val, lease_token)`, Memcache rejects the `SET`.
2. **Stopping thundering herds:** Memcache issues at most **one lease token per key every 10 seconds**. Concurrent miss callers receive a "wait and retry `GET` in a few milliseconds" reply rather than hitting the database, collapsing 10,000 DB queries into **1**.

## Problem 2: Node failure floods the database (solved via Gutter Pool)

Even with consistent hashing, losing 1 out of 100 Memcached servers shifts 1% of cache traffic onto the database—often enough to trigger a cascading DB outage if the database runs near capacity. Rebalancing consistent hashing keys to neighbors helps slowly, or spreads hot keys unpredictably.

Facebook reserved **~1% of machines as a dedicated Gutter Pool**:

- When a client's request to primary Memcached node `M` times out, it retries immediately against a hashed server in the **Gutter Pool**.
- Gutter entries use a **very short TTL** (seconds/minutes) and bypass explicit cross-region invalidations.
- The database absorbs only one warm-up miss per hot key in Gutter rather than sustained miss traffic while `M` is replaced.

## Cache-Aside vs. Read/Write-Through vs. Coalescing

| Pattern | Consistency / Staleness Risk | Failure Isolation | Typical Production Use |
| --- | --- | --- | --- |
| Cache-Aside + Lease | Bounded by DB invalidation + lease check | App continues (degraded) if cache fails | General web/API reads (Meta Memcache) |
| Read-Through / Write-Through | Cache stays synchronized on write path | Tighter coupling to cache availability | Managed Redis/DAX object caches |
| Singleflight / Request Coalescing | Collapses concurrent in-flight misses per shard | Protects DB during viral spikes | Discord Rust Data Services, Go `singleflight` |

## Useful References

- [Nishtala et al. — Scaling Memcache at Facebook (NSDI 2013)](https://www.usenix.org/conference/nsdi13/technical-sessions/presentation/nishtala)
- [AWS Builders' Library — Caching challenges and strategies](https://aws.amazon.com/builders-library/caching-challenges-and-strategies/)
- [[wiki/cache-eviction-policies|Cache eviction policies]]
- [[wiki/cache-concurrency-control|Cache concurrency control]]
""",

    "redis-redlock-and-fencing-tokens": """# Redis Redlock and fencing tokens

In 2016, Martin Kleppmann (author of *Designing Data-Intensive Applications*) published *"How to do distributed locking"*, sparking one of the most cited architecture debates in distributed systems over Redis's **Redlock** algorithm. The core insight applies far beyond Redis: **any lease-based lock without storage-enforced fencing tokens cannot guarantee mutual exclusion when process pauses happen.**

## Why a client can hold an expired lock without knowing it

Every distributed lock must expire via a TTL (`PX <ttl_ms>`) so a crashed client cannot deadlock the system forever. But process execution in real systems is asynchronous—a JVM stop-the-world GC pause, kernel memory compaction, or VM live-migration can freeze a worker for **15 seconds** at any arbitrary instruction:

```mermaid
sequenceDiagram
    participant A as Client A (GC Risk)
    participant L as Lock Service (ZooKeeper/etcd)
    participant B as Client B
    participant S as Storage Server (tracks max_token)

    A->>L: Acquire lock (10s TTL)
    L-->>A: Granted (fencing token = 33)
    Note over A: JVM GC pause freezes Client A for 15s (lease expires!)
    B->>L: Acquire lock
    L-->>B: Granted (fencing token = 34)
    B->>S: Write(data, token=34)
    S-->>B: OK (max_token updated to 34)
    Note over A: Client A wakes up, thinks lock is still valid
    A->>S: Write(stale_data, token=33)
    S-->>A: REJECTED (33 < max_token 34)
```

Without a storage-side check, Client A wakes up after checking its local clock *before* the GC pause, believes it still holds the lock, and overwrites Client B's committed data.

## What Redlock actually guarantees—and where it falls short

Redlock attempts to eliminate single-node Redis SPOF by running `N = 5` independent Redis primaries and acquiring `SET resource_name random_val NX PX ttl` on a majority (`≥ 3`) within a tight elapsed-time budget.

Kleppmann's critique identifies two structural gaps when Redlock is used for **correctness** (preventing data corruption) rather than **efficiency** (avoiding duplicate background work):

1. **No monotonic fencing tokens:** Redlock generates a random nonce per acquisition, not a strictly increasing counter across lock handoffs. Even if you added a counter per Redis node, independent nodes do not replicate a shared order, so two clients acquiring majorities from overlapping sets cannot derive a single monotonic token sequence.
2. **Reliance on bounded timing & clocks:** Redlock subtracts elapsed acquisition time and clock drift from the TTL. If an operator runs `ntpdate` or a Redis node experiences a long `fsync` / VM pause, two clients can hold overlapping leases simultaneously.

## The safe split: efficiency locks vs. correctness locks

- **Efficiency locks (duplicate work is harmless):** Preventing two cron jobs from sending the same digest email twice (or avoiding duplicate cache recomputation) works fine with single-instance Redis `SET NX PX` or Redlock—an occasional overlap costs wasted CPU, not corrupted state.
- **Correctness locks (overlapping writes corrupt state):** Require a consensus-backed coordinator (**ZooKeeper `zxid`**, **etcd `mod_revision`**, or **Postgres serializable row version**) that issues a **monotonically increasing fencing token** on every lock grant, **and** a storage layer that rejects any mutation carrying `token < max_seen_token`.

:::interactive name="LeaseFencing"
:::

## Useful References

- [Martin Kleppmann — How to do distributed locking](https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html)
- [Salvatore Sanfilippo (antirez) — Is Redlock safe?](https://antirez.com/news/101)
- [[wiki/distributed-locks-and-leases|Distributed locks and leases]]
- [[wiki/clocks-and-ordering|Clocks and ordering]]
""",

    "lsm-tree-storage-engine": """# LSM-tree storage engine

Relational databases traditionally update B-tree pages **in place**—forcing random 4–16 KB disk writes across scattered leaf pages on every insert. As SSD/HDD write rates scaled in the 2000s, systems like **Google Bigtable**, **LevelDB**, **RocksDB**, **Apache Cassandra**, and **ScyllaDB** standardized on **Log-Structured Merge-trees (LSM-trees)** (O'Neil et al., 1996) to turn every incoming mutation into sequential append-only I/O.

## The write path: sequential at every step

1. **Write-Ahead Log (WAL):** Every `PUT` or `DELETE` (written as a **tombstone** marker, never an immediate in-place erase) appends sequentially to an on-disk WAL for crash durability.
2. **Memtable:** Simultaneously, the mutation inserts into an in-memory sorted structure (typically a skip list or red-black tree). Reads always check the Memtable first so recent writes are immediately visible.
3. **Immutable SSTable flush:** Once the Memtable reaches its size threshold (e.g., 64 MB), it freezes and flushes sequentially to disk as an immutable **Sorted String Table (SSTable)** at Level 0 (`L0`), accompanied by a per-SSTable **Bloom filter** and **sparse index** (fence pointers to data blocks).

```mermaid
flowchart LR
    accTitle: LSM-tree write path and leveled compaction
    accDescr: Writes append to WAL and Memtable, flush sequentially to L0, and compact downward into non-overlapping levels.
    W[Write PUT/DEL] --> WAL[(WAL Sequential Append)]
    W --> Mem[Memtable SkipList]
    Mem -->|Flush 64MB| L0[L0 SSTables: Overlapping]
    L0 -->|Compaction| L1[L1 SSTables: Disjoint Ranges]
    L1 -->|10x Size Ratio| L2[L2 SSTables: Disjoint Ranges]
    Read[Point Read] --> Mem
    Read -.->|Bloom Filter Check| L0
    Read -.->|Binary Search Fence Ptr| L1
```

:::interactive name="LsmRuns"
:::

## The read path: why Bloom filters and fence pointers are mandatory

Because `L0` SSTables come directly from time-ordered Memtable flushes, their key ranges **overlap**. A point `GET(k)` for a non-existent key would otherwise probe every `L0` file plus one file per deeper level (`L1..Ln`). Two metadata structures keep point reads fast:

- **Per-SSTable Bloom filter** (typically ~10 bits/key for ~1% false positive rate): eliminates ~99% of disk seeks for absent keys in RAM before touching storage.
- **Sparse index (fence pointers):** Stores the first key and byte offset of every 4–16 KB compressed block inside an SSTable, reducing a lookup inside an SSTable to **one binary search in RAM + one sequential block read**.

## The RUM Conjecture: Leveled vs. Tiered compaction

As Manos Athanassoulis et al. formalized in the **RUM Conjecture**, any storage engine trades off **Read amplification**, **Update (Write) amplification**, and **Memory/Space amplification**—you cannot minimize all three simultaneously:

| Compaction Strategy | Write Amplification | Read Amplification | Space Amplification | Typical Engine Default |
| --- | --- | --- | --- | --- |
| **Leveled** (RocksDB / LevelDB) | High (~10–30×; files rewritten across 10× levels) | Low (at most 1 file per level `L1+`) | Low (~1.1×; dead versions cleaned eagerly) | Read-heavy + SSD space-constrained workloads |
| **Size-Tiered** (Cassandra STCS) | Low (merges equal-sized runs infrequently) | High (many overlapping SSTables to probe) | High (up to ~2× temporary disk headroom needed) | Write-intensive / time-series ingestion |

## Useful References

- [Facebook / Meta — RocksDB Architecture & Compaction Tuning](https://github.com/facebook/rocksdb/wiki/RocksDB-Overview)
- [Google Bigtable Paper (OSDI 2006)](https://research.google/pubs/bigtable-a-distributed-storage-system-for-structured-data/)
- [[wiki/compaction-and-amplification|Compaction and amplification]]
- [[wiki/lsm-read-path-bloom-and-sparse-index|LSM read path: Bloom filters and sparse index]]
""",

    "cap-and-pacelc": """# CAP and PACELC

Eric Brewer's CAP conjecture (formalized by Gilbert and Lynch in 2002) proved a narrow impossibility result: when a **network partition** cuts a distributed store into disconnected halves, the system cannot simultaneously guarantee **linearizable Consistency** (every read sees the most recent write or errors) and **100% Availability** (every non-failing node answers every request).

In practice, calling a database "CP" or "AP" hides the decision engineers care about 99.99% of the time—when **no partition exists**. In 2012, Yale professor **Daniel Abadi** introduced **PACELC** (*"Consistency Tradeoffs in Modern Distributed Database System Design"*) to model both regimes explicitly:

> **If Partition (P):** choose **Availability (A)** or **Consistency (C)**;
> **Else (E, normal operation):** choose **Latency (L)** or **Consistency (C)**.

```mermaid
flowchart LR
    accTitle: PACELC decision tree across partition and normal-operation regimes
    accDescr: Partitions force a CP vs AP safety decision; normal operation still trades replication latency against consistency.
    Start[Distributed Operation] --> P{Network Partition?}
    P -->|Yes: P| CP_AP{Safety Policy}
    CP_AP -->|PC| Refuse[Refuse Minority Writes]
    CP_AP -->|PA| Diverge[Serve Both + Reconcile Later]
    P -.->|No: Else normal| EC_EL{Replication Ack Policy}
    EC_EL -->|EC| Quorum[Wait for Cross-AZ Quorum: Higher RTT]
    EC_EL -->|EL| Local[Reply on Local Write: Low Latency, Lag Risk]
```

## Why "Always-Consistent" (PC/EC) pays a speed-of-light tax

Even on a completely healthy network, replicating every write synchronously across three availability zones or regions adds the speed-of-light network round trip (1–3 ms cross-AZ, 40–120 ms cross-continent) plus tail jitter to every write.

Systems like **Google Spanner**, **ZooKeeper**, and **etcd** accept that latency cost (`PC/EC`) because linearizability is non-negotiable for lock coordination, metadata, or financial ledgers. By contrast, **Cassandra** and **Dynamo-style** stores default to `PA/EL`—returning immediately from local replicas (`EL`) and accepting writes on both sides of a partition (`PA`), relying on read repair, hinted handoff, or CRDTs to converge afterward.

## The hybrid middle: PC/EL and tunable quorums

Notice that a single database can inhabit different corners depending on query flags:

| System | PACELC Classification | Normal-Case Mechanism | Partition Behavior |
| --- | --- | --- | --- |
| **ZooKeeper / etcd** | `PC/EC` | Raft / Zab leader replicates to majority before ACK | Minority partition rejects writes & linearizable reads |
| **Google Spanner** | `PC/EC` | Paxos groups + TrueTime bounded clock uncertainty | Minority Paxos side stalls until quorum reconnects |
| **Cassandra (default `ONE`)** | `PA/EL` | Coordinator ACKs after 1 replica; async hints | Both sides accept writes; Last-Write-Wins / tombstones |
| **DynamoDB (default vs `ConsistentRead`)** | `PC/EL` (default) or `PC/EC` | Leader Paxos on write; async read replica (`EL`) unless strongly consistent flag (`EC`) | Minority partition loses leader lease; strongly consistent reads/writes block |

:::misconception
"AP" does not mean "no guarantees" and "CP" does not mean "zero downtime." Even a `CP` system remains available on the majority partition—and most real outages happen not from clean fiber cuts between datacenters, but from asymmetric packet loss, GC pauses, and overloaded leaders.
:::

## Useful References

- [Daniel Abadi — Consistency Tradeoffs in Modern Distributed Database System Design (PACELC)](https://cs-people.bu.edu/mathan/reading-groups/abadi-pacelc.pdf)
- [Martin Kleppmann — Please stop calling databases CP or AP](https://martin.kleppmann.com/2015/05/11/please-stop-calling-databases-cp-or-ap.html)
- [[wiki/consistency-models|Consistency models]]
- [[wiki/replication-lag-and-failover|Replication lag and failover]]
""",

    "sharding-and-partitioning": """# Sharding and partitioning

Single-node databases hit hard physical ceilings—disk IOPS, memory for working-set indexes, and single-writer lock contention. **Partitioning** splits a logical table into smaller segments (e.g., PostgreSQL range partitions on `created_at` inside one server for fast index pruning). **Sharding** distributes those segments across **independent server clusters** so write throughput and memory scale horizontally.

Discord's engineering team lived through every stage of this progression while scaling from millions to **trillions of messages** (*"How Discord Stores Trillions of Messages"*, 2023):

1. **MongoDB → Cassandra (2017):** Single-primary MongoDB exhausted RAM indexes; Discord moved to Cassandra's LSM-tree sharded architecture partitioned by `(channel_id, bucket)`.
2. **Cassandra → ScyllaDB (2023):** At **177 Cassandra nodes**, JVM garbage-collection pauses and heavy compaction toil drove severe tail-latency spikes. Migrating to **ScyllaDB** (C++, shard-per-core, zero JVM GC) cut clusters from 177 nodes down to **72 nodes** and slashed p99 read latencies from **40–125 ms down to ~15 ms**.
3. **Adding a Rust Data Service for Request Coalescing:** Database tuning alone couldn't stop **hot partitions**—viral public servers where 100,000 users query the exact same `channel_id` simultaneously. Discord placed a **Rust data service** in front of ScyllaDB using **consistent-hash routing** by `channel_id` and **request coalescing**, collapsing 1,000 concurrent identical channel reads into **1** ScyllaDB query.

## Choosing a shard key: locality vs. spread

```mermaid
flowchart LR
    accTitle: Request coalescing and consistent-hash routing protecting hot database shards
    accDescr: Viral channel reads coalesce in an intermediate data service layer before touching ScyllaDB partitions.
    Users[1,000 Concurrent Reads for channel:viral] --> Router[Consistent-Hash Router]
    Router --> Coalesce[Rust Data Service: Coalesce In-Flight]
    Coalesce -->|1 Query| Scylla[(ScyllaDB Partition)]
    Scylla -->|Single Result| Coalesce
    Coalesce -->|Fan-out Reply| Users
```

Every shard key balances two conflicting goals:

- **Hash partitioning (`hash(user_id)` or `hash(channel_id)`):** Spreads uniform traffic evenly across shards, but turns range scans (`WHERE created_at > ...` across all users) into expensive **scatter-gather** fan-outs across every shard.
- **Range partitioning (`user_id` or `tenant_id` ranges):** Keeps range queries fast on a single shard, but concentrates sequential inserts or heavy tenants onto the newest/hottest range shard.
- **Hot-partition mitigation:** When a single celebrity key saturates one shard, append a bounded salt (`celeb:1#0` .. `celeb:1#15`) for writes, scattering load across 16 shards at the cost of reading/merging 16 keys on lookup—or coalesce concurrent reads upstream like Discord.

## Resharding without downtime: Dual-Write + CDC Backfill

Splitting a live database shard cannot freeze production writes for hours:

1. **Provision** target shards and start **CDC (Change Data Capture)** or snapshot replication from the old shard to the new shards.
2. **Dual-write** (or shadow-write via stream) new mutations to both old and new shards while backfilling historical rows in throttled batches.
3. **Verify checksums** across old and new shards, flip read traffic progressively, and cut over the authoritative write pointer cleanly.

| Dimension | Local Partitioning (Postgres) | Hash Sharding | Range Sharding |
| --- | --- | --- | --- |
| Write scaling ceiling | Single primary node | Linear across shards | Risk of hot newest range |
| Cross-key range queries | Fast single-instance scan | Scatter-gather across all shards | Fast within contiguous key range |
| Hot-key exposure | Shared host CPU/RAM | Isolates blast radius to 1 shard | Isolates blast radius to 1 range |

## Useful References

- [Discord Engineering — How Discord Stores Trillions of Messages](https://discord.com/blog/how-discord-stores-trillions-of-messages)
- [[wiki/case-discord-message-storage|Case: how Discord stores trillions of messages]]
- [[wiki/hot-partitions|Hot partitions]]
- [[wiki/consistent-hashing|Consistent hashing]]
""",

    "back-of-the-envelope-capacity-planning": """# Back-of-the-envelope capacity planning

Back-of-the-envelope estimation is not about predicting an exact AWS bill to two decimal places. Its sole engineering purpose is **order-of-magnitude bottleneck discovery**: finding out in 90 seconds whether your design saturates **NIC bandwidth**, **index RAM**, **disk IOPS**, or **CPU** before you draw a single microservice box.

## Jeff Dean's latency hierarchy (still the right mental ruler)

Every capacity estimate rests on the relative cost gap between memory, local NVMe/SSD, and network round trips:

| Operation | Approximate Order | Relative Scale |
| --- | --- | --- |
| L1 cache / mutex lock | ~1–25 ns | Baseline |
| Main memory (DRAM) reference | ~100 ns | 100× L1 |
| NVMe SSD random read (4 KB) | ~50–150 µs | 500–1,500× DRAM |
| Same-datacenter / cross-AZ RPC | ~0.5–1.5 ms | 5,000–15,000× DRAM |
| Cross-continent round trip (US ↔ EU) | ~80–150 ms | ~1,000,000× DRAM |

If an API endpoint requires **20 sequential cross-AZ database queries**, the speed of light alone guarantees **20–30 ms** of network wait before executing a single line of business logic.

## The four-step capacity derivation

```mermaid
flowchart LR
    accTitle: Capacity derivation chain from DAU to QPS, bandwidth, and storage
    accDescr: Derive average and peak QPS first, then bound network throughput, RAM index footprint, and multi-year disk storage.
    DAU[10M DAU × 10 reads/d] -->|÷ 86,400 ≈ 10^5| Avg[Avg ~1,150 QPS]
    Avg -->|× 3–5x Peak| Peak[Peak ~5,000 QPS]
    Peak -->|× 2 KB Resp| Net[Egress ~10 MB/s]
    DAU -->|5 yrs × 500B/row| Disk[Storage + 3x Replica]
```

Use clean round divisors (`1 day = 86,400 s ≈ 10^5 s`, `1M = 10^6`, `1B = 10^9`) so arithmetic stays verifiable in your head:

1. **Convert daily volume to average & peak QPS:**
   - `10^7` DAU × 10 requests/day = `10^8` requests/day.
   - Divide by `10^5` seconds/day → **~1,000 avg QPS**; multiply by **3×–5×** diurnal/event burst factor → **~3,000–5,000 peak QPS**.
2. **Apply Little's Law (`L = λ × W`) for concurrency:**
   - At `λ = 5,000 req/s` and average service time `W = 0.02 s` (20 ms), steady-state active concurrency is `L = 5,000 × 0.02 = 100` concurrent requests.
3. **Separate index RAM from payload disk:**
   - Storing 1 billion 2 KB objects takes **2 TB** raw (or **6 TB** with 3× replication)—trivial on modern NVMe SSDs.
   - However, keeping a 64-byte in-memory hash index entry per key for 1 billion keys requires **64 GB of RAM** before any caching or OS page cache. Index RAM often hits a wall long before SSD capacity does.
4. **Check NIC saturation:**
   - Serving 10,000 concurrent 500 KB media thumbnails directly from origin equals **5 GB/s = 40 Gbps** egress—immediately forcing an edge CDN in front of origin storage.

## Useful References

- [Jeff Dean — Numbers Every Programmer Should Know (updated interactive references)](https://colin-scott.github.io/personal_website/research/interactive_latency.html)
- [[wiki/non-functional-requirements|Non-functional requirements]]
- [[wiki/system-design-tradeoffs|System design tradeoffs]]
""",
}
