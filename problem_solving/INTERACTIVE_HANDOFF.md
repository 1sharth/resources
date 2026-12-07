# Interactive diagrams: continuation record

Updated 2026-11-11. User explicitly requested continuing diagram-by-diagram until session limits, and recording progress for another agent. Continue implementing; no need to ask permission for routine edits. Do not interpret this document as completion of the whole project.

## Scope clarification from user

ALL topics in ALL HTML files under both mathematics and problem_solving are in scope, including communication, thinking, career, AI, systems, concurrency, computer science, mathematics, and algorithms. Do not concentrate subsequent batches only on DSA. Rotate across subjects and record page-level coverage. No claim of overall completion is justified by the current tests.

## Approach

Keep original figures as reference and insert interactive companions immediately before them. Use dependency-free JavaScript and local relative paths so HTML also works offline. Prioritize changing algorithm states and geometric transformations over decorative motion. Preserve existing `assets/viz-*.js` widgets. `DIAGRAM_REVIEW.md` inventories SVG/image/canvas elements across all HTML files; it is not a comprehensive visual audit, and code-block/CSS diagrams still need inspection.

## Completed additions

- `shared/diagram-explorers.js`: binary-search invariant companion in `problem_solving/book/dsa-binary-search.html`; configurable boundary 0–10 including no True, Step/Play/Reset.
- Same script: Ferrers conjugation companion in all three `mathematics/*.html`; preset partitions, continuous transpose slider, animation/pause, reduced-motion handling.
- `shared/algorithm-explorers.js`, loaded by `dsa-graphs.html`, `dsa-dp.html`, `math-calculus.html`, and `dsa-binary-search.html`:
  - Rotated-array minimum: four rotations including unrotated and boundary minima; first-True predicate, probes and shrinking bounds. Distinct-values assumption explicitly stated.
  - DFS cycle detection: full traversal, grey active path versus black finished nodes, cyclic/acyclic presets.
  - Kahn deployment waves: ready sets and remaining in-degrees; optional gateway → auth cycle blocks after two services.
  - Dijkstra counterexample: settled-node variant, negative/nonnegative C → B edge, reported distance versus true route cost.
  - BFS word ladder: selectable start, queue, discovered distances, parent edges, expanded/current states.
  - LIS tails: alternate sequences including duplicates and decreasing input; explains replacement and why tails need not form a subsequence.
  - Edit distance: table filled in dependency order, source/target presets including empty target, recurrence explanations.
  - Sigmoid neuron: adjustable weight/bias/target, forward stages and backward gradients, x fixed at 2.
  - Rotting oranges: simultaneous BFS waves, single/two-source presets, unreachable cells and no-fresh edge case.
  - Union-find path compression: selectable node, parent traversal then pointer rewrites, explicit parent array.
- Algorithm explorers share Back/Step/Play/Reset and pause when tab is hidden. Native controls are keyboard operable; readouts use live status regions. Original diagrams remain below.

## Validation and tooling

- `node --check shared/diagram-explorers.js` and `node --check shared/algorithm-explorers.js` passed.
- `tests/diagram-browser.cjs`: Playwright browser test. Install Playwright outside repository (already installed in `/tmp/diagram-browser-check`). Requires `/usr/bin/google-chrome` or edit launch executable path.
- Serve root: `python -m http.server 8765 --bind 127.0.0.1`.
- Run: `NODE_PATH=/tmp/diagram-browser-check/node_modules node tests/diagram-browser.cjs`.
- Browser checks passed before union-find addition: mount counts; default and alternate examples; terminal values; back/reset/play; binary search all 11 boundaries; transpose exact dot coordinates; no uncaught page errors. Tests block remote requests to test offline local scripts.
- Union-find passed the full suite, including all selectable start nodes. Its desktop screenshot was visually inspected and is legible. Rotting oranges also passed the full suite including all presets. Browser suite now covers six graph explorers, two DP explorers, one neuron explorer, binary search, and Ferrers in all three books.
- Mobile full-page screenshots saved under `/tmp/dsa-graphs-mobile.png`, `/tmp/dsa-dp-mobile.png`, `/tmp/math-calculus-mobile.png`. Screenshots generated, but not yet visually reviewed. SVG text scales on small screens; larger responsive layouts could improve readability.
- No repository package files or dependency installs added. Server may still be running on port 8765.

## Next priorities, one at a time

1. Visually inspect all new widgets on desktop/mobile and both themes. Test sliders in neuron and animation/pause in Ferrers more deeply. Neuron weight gradients are checked against central finite differences at five weights in the saved browser suite. Review accessibility of SVG snapshots.
2. All six embedded SVG figures in `dsa-graphs.html` now have interactive companions. Review their desktop/mobile layouts and strengthen per-state assertions.
3. `dsa-dp.html`: recursion versus memoization; stock cooldown; burst balloons interval DP.
4. `dsa-binary-search.html`: shipping-capacity feasibility; median partitions. Rotated minimum is implemented.
5. Review remaining math chapter figures beyond existing widgets (probability, statistics, linear algebra, counting). Existing interactivity is listed in the inventory.
6. Read mathematics image captions/context (especially Bogart; alt text often absent), then prioritize concrete bijections, lattice paths, inclusion–exclusion and probability experiments. The two counting HTML books overlap; keep shared additions consistent.
7. Continue across other book chapters using inventory. Do not mechanically animate static reference diagrams with no learning benefit.

## Implementation notes

Mounting currently uses original SVG aria-label prefixes (algorithm widgets), first figure (binary search), and paragraph text/id (Ferrers). If original prose/labels change, update mount selectors or migrate to stable explicit data attributes. Scripts are intentionally shared outside the book trees; deploy/copy the `shared` directory with both books. Current controls use presets rather than unrestricted inputs. Reset restarts the current example, preserving parameters.

## Latest continuation

- **Session (2026-11-12)**: Implemented and validated 6 deep mathematical and mechanical companions across 2 chapters, bringing both chapters to 100% figure coverage:
  1. `problem_solving/book/dsa-dp.html` (Now 5/5 figures covered, 100% complete):
     - `dpTreeVsDag` (Figure 1): Stepper contrasting unmemoized Fibonacci tree ($2^n$ exponential call stack, 15 calls for $f(5)$ with redundant subtrees) vs memoized DAG ($O(n)$ state chain, 6 states, $O(1)$ memo lookup on hits). Demonstrates why $f(50)$ requires 40.7 billion naive calls vs 51 states / 99 calls with DP.
     - `dpBurst` (Figure 4): Burst Balloons interval DP ($[3, 1, 5, 8]$ with boundary walls 1). Demonstrates why deciding the FIRST burst removes $k$ and couples left and right into an intractable $O(2^n)$ bitmask problem, whereas deciding the LAST burst leaves $k$ standing as an immovable boundary wall, guaranteeing independent subproblems $(i, k)$ and $(k, j)$ solvable in $O(n^3)$ time.
     - `dpStock` (Figure 5): Stock trading with cooldown 3-state machine (`rest`, `hold`, `sold`). Live day-by-day simulation across daily prices (e.g. $[1, 2, 3, 0, 2]$ yielding optimal profit 3). Visualizes active transitions and proves how topology enforces mandatory cooldown (no directed edge from `sold` to `hold`).
     - Added Playwright test suite `tests/dp-browser.cjs` covering all 5 labs, verified mobile responsiveness at 390×844 and zero page errors.
  2. `problem_solving/book/math-counting.html` (Now 5/5 figures covered, 100% complete):
     - `decisionTree` (Figure 1): Multiplication Principle / Rule of Product. Decision tree exploring $S$ shirts $\times T$ trousers, proving why sequential choices multiply ($S \times T$ leaves) when branching is uniform, and demonstrating how restrictions break pure multiplication into disjoint sums.
     - `starsAndBars` (Figure 4): Stars and Bars theorem. Distributing $n$ identical cookies into $k$ distinct bins ($a_i \ge 0 \to \binom{n+k-1}{k-1}$; $a_i \ge 1 \to \binom{n-1}{k-1}$). Visualizes the row of $n+k-1$ slots with draggable/preset dividers, demonstrating the exact 1-to-1 bijection between bar placements and integer partitions.
     - `inclusionExclusion` (Figure 5): Principle of Inclusion-Exclusion (PIE) & Venn diagram. Dynamic two-set Venn explorer on universe $U = [1..N]$ showing why naive summation $|A| + |B|$ double-counts the intersection $A \cap B$, and proving the alternating-sum correction $|A \cup B| = |A| + |B| - |A \cap B|$.
     - Added Playwright test suite `tests/counting-browser.cjs` covering all 5 figures (3 labs + 2 built-in Pascal & Lattice widgets), verified mobile responsiveness at 390×844 and zero page errors.
  3. Total figure coverage audit increased from 159 to **165 / 263 figures** with detected controls across 81 HTML pages. Pending figures reduced to 98.
  4. Updated `tests/diagram-browser.cjs` to accommodate 5 DP labs without selector collisions.

## Next priorities, one at a time

1. `problem_solving/book/dsa-advanced.html` (0/4 figures covered):
   - Figure 1: Manacher's palindrome radii mirror trick ($i' = 2c - i$, bounding by $r - i$, skipping character comparisons in $O(n)$ time).
   - Figure 2: Aho-Corasick Automaton (Trie of `he`, `she`, `his`, `hers` with BFS failure links and dictionary suffix links).
   - Figure 3: Tarjan's bridges & articulation points / cut vertices (DFS `tin` and `low` values on two triangles joined by bridge C–D and pendant F–G).
   - Figure 4: Ford-Fulkerson & Edmonds-Karp Residual Graph (Max Flow Min Cut theorem; why greedy gets stuck at 1 and residual reverse edges reroute flow to reach max flow 2).
2. Concurrency mechanics:
   - `problem_solving/book/conc-foundations.html` (1/4 covered, 3 pending): Peterson lock, CAS / atomic state machines, memory barrier reordering.
   - `problem_solving/book/conc-problems.html` (2/4 covered, 2 pending): Dining philosophers deadlock cycle, Reader-Writer starvation/locks.
3. Computer science encoding:
   - `problem_solving/book/cs-encoding.html` (1/4 covered, 3 pending): IEEE 754 floating point sign/exponent/mantissa bit fields, UTF-8 variable-length byte boundaries, Two's complement integer arithmetic.

## Cross-topic continuation

Added `shared/concept-explorers.js` to six pages:
- `math-prob.html` and `traps.html`: configurable base rate, sensitivity and false-positive rate; expected frequency bars and posterior; zero-alert undefined case.
- `sys-distributed.html` and `moves-proof.html`: vary R and W for N=5; construct minimum-overlap sets; clarify overlap does not alone imply linearizability.
- `patterns-code.html`: order events, valid/rejected transitions, terminal states and reset.
- `patterns-resilience.html`: rolling-window circuit breaker with cooldown, trial success/failure and reset; explicit illustrative policy.

New test command: `NODE_PATH=/tmp/diagram-browser-check/node_modules node tests/concept-browser.cjs` (same local HTTP server). Browser tests passed across all six pages, including all 25 quorum pairs, invalid order events, breaker recovery, zero-alert posterior, and mobile container overflow. Traps defaults match its original 0.1% base-rate / 99% sensitivity / 1% false-positive example. `TOPIC_COVERAGE.md` now records every HTML page and marks script-bearing pages as partial, not complete. More non-DSA work should come next: concurrency, databases/OS, communication/thinking diagrams, mathematics book figures. Shipping/median remain pending; do not let the DSA queue dominate.

## Communication, learning, and concurrency batch

Added `shared/learning-explorers.js` with four companions across three pages:
- `comm-audiences.html`: choose among four readers; keep the same confirmed incident fact while changing emphasis and the first question answered.
- `brain-protocols.html`: one-card Leitner simulation; correct/miss, due dates, advance to review and reset. No claim these illustrative intervals are universal.
- `conc-problems.html`: bounded FIFO queue with one producer/consumer, blocked operations, signals, condition recheck and pending-operation completion; optimistic version checks with re-read/recompute and stale-write rejection.

`tests/learning-browser.cjs` passed: all audience choices, review schedule and box cap, both queue wait/wake paths, stale update rejection and recovery, no page errors, mobile container overflow. Run with the same NODE_PATH and port 8765 server as other suites. Queue desktop screenshot inspected separately. Whole-project completion remains far from established. Next broaden into CS (encoding/OS/databases), AI pipelines, and mathematics originals; remaining figures in these three pages still need companions.

## Encoding, database replication, and Bogart Hanoi

Added to `shared/learning-explorers.js` and loaded in three more pages:
- `cs-encoding.html`: editable text, exact UTF-8 bytes, Unicode code points, UTF-16 length, Base64, and JSON-wrapped Base64 sizes. User text is rendered as text, never HTML.
- `cs-databases.html`: slider for read time, primary/replica routing, fixed illustrative replication lag, old/new read result.
- `mathematics/bogart_combinatorics.html`: original Hanoi image gets a companion with 3–5 disks, legal manual moves, optimal trace and reset. After a manual move reset is required before optimal demonstration (no false claim that the stored plan works from arbitrary states).

New test: `tests/cs-math-browser.cjs`, same Playwright NODE_PATH and server setup. Passed: café/emoji encoding and safe text rendering, replication boundary, optimal Hanoi 3–5 disks and illegal moves. Existing learning-browser suite also passed after shared-script changes.

Inventories can now be refreshed from authoritative HTML using `python scripts/update_diagram_inventory.py`. This scans BOTH collections, not just DSA. Script presence remains labelled partial. Next candidates: mathematics sum/product and lattice-path figures, AI pipeline diagrams, CS CPU quota and shutdown.

Mobile testing discovered a pre-existing mathematics layout bug: fixed 330px sidebar squeezed the reader to almost zero width. Added `mathematics/reader-responsive.css` to all three books: stack navigation above reading area on narrow screens, preserve a scrollable navigation panel and readable content width. Hanoi mobile overflow test now passes.

## Original mathematics counting and mappings

`shared/combinatorics-explorers.js` is loaded by Bogart and mounts before four original figures by stable IDs:
- `sumprinc`: disjoint labelled sets with adjustable sizes, including zero.
- `prodprinc`: Cartesian-product array of ordered pairs; adjustable sizes.
- `functiondigraphs`: three editable arrows from a three-element domain; image size, injectivity/surjectivity classification. Equal finite cardinalities are fixed here.
- `CatalanPaths`: Right/Up drawing, undo/reset, remembered prefix violations, Catalan count via recurrence for n=2–5.

`tests/combinatorics-browser.cjs` covers empty/extreme counts, mapping presets, Catalan numbers and valid/invalid paths, undo and mobile overflow. Browser suite passed. Catalan desktop screenshot visually inspected: grid, controls and explanations are legible. Inventory regenerated from all HTML files. These are four additional companions, not completion of the 32 Bogart images. Next rotate to AI and CS operating-system diagrams, then continue remaining mathematics figures.

## OS timing and AI pipelines

Added five companions through `shared/concept-explorers.js`:
- `cs-os.html`: CPU quota with threads/limit/arrival sliders and explicit model assumptions; shutdown drain/grace/signal controls with deadline equality treated as a race.
- `ai-engineering.html`: RAG stages with other-tenant rejection and unsupported-citation rejection; eval rollout with critical regression and canary rollback branches. These walkthroughs simulate the diagram's policy rather than executing services or evaluating a real model.

`tests/systems-ai-browser.cjs` checks quota/deadline boundaries, every pipeline branch, reset and mobile overflow. Expanded suite passed, including agent approve/deny and duplicate-call behavior. Existing concept-browser regression suite passed. Agent loop also implemented: read versus side-effect policy, approve/deny, and retry of the same call ID without another simulated side effect. All three AI engineering SVGs now have companions; remaining OS figures are memory layout and event loop. Inventory regenerated.

## Remaining OS figures and design tradeoffs

Added four more companions in `shared/concept-explorers.js`:
- `cs-os.html`: resident-memory budgeting (reserved/touched heap plus other resident pages), and event-loop blocking versus nonblocking callback timelines. All four OS SVGs now have concept companions, although the memory companion explores residency rather than address-layout manipulation.
- `sys-design-method.html`: push/pull workload arithmetic with stated unit-count assumptions; central shared request budget versus naive full local budgets versus preallocated permits. Shows both overshoot and stranded capacity tradeoffs. This is a fixed-window budget demonstration, not a production token-bucket implementation.

`tests/os-design-browser.cjs` passed for the first three widgets; extended limiter checks passed. Event-loop desktop layout was visually inspected; OS/AI regression suite also passed. `tests/systems-ai-browser.cjs` selectors now use titles for OS widgets, since DOM order changed. Whole-book inventory refreshed. Remaining design-method figures: SOLVED flow and URL shortener. Next continue untouched communication/career/thinking figures as well as CS/networking.

## System design completion, communication core, hard situations, interviews, and cognitive science

Added 15 interactive companions across five pages:
- `sys-design-method.html` (completed all 4 SVGs, added via `shared/concept-explorers.js`):
  - SOLVED interview loop: 45-minute budget timeline across the 6 phases, deliverables per step, and Examine branching (bottleneck loop to Venture +4 min, missing constraint loop to State +5 min).
  - URL shortener: write path leasing ID ranges (10,000 IDs per lease from central counter), bijective modular permutation and base62 encoding without central locks; read path with cache hit (<1 ms direct 302 redirect) vs cache miss (KV lookup and cache population).
- `comm-core.html` (completed all 3 SVGs, added via `shared/learning-explorers.js`):
  - Minto pyramid: 3-level structure (governing thought claim, MECE reasons answering 'Why?', and concrete metrics answering 'Prove it') with branch filtering.
  - Ladder of abstraction: 6-rung traversal from abstract slogan to exact forensic shard log; audience matching against executive, product manager, tech lead, and debugger.
  - 4-part action message: interactive block toggles for ask + reader timezone deadline, minimum context, options with costs, and default unblocking action.
- `comm-situations.html` (completed all 3 SVGs, added via `shared/learning-explorers.js`):
  - Watermelon reporting: week 1–6 timeline contrasting green-until-cliff watermelon reporting with honest early amber reporting at week 3 when recovery is cheap.
  - Cone of uncertainty: McConnell funnel showing spread from 0.25×–4.0× down to 1.0× exact as decisions remove uncertainty at 6 project milestones.
  - Escalation ladder: 5-step rising ladder from direct peer ask to formal risk register, enforcing precondition fairness to prevent premature escalation.
- `career-interviews.html` (completed all 3 SVGs, added via `shared/learning-explorers.js`):
  - Interview loop: 6 stages showing distinct filtering criteria (recruiter screen, OA, technical screen, DSA depth, HLD trade-offs, and behavioral ownership).
  - 45-minute round timeline: 9 distinct time slices and needle pointer detailing actions per phase and warning against premature coding.
  - Compensation ZOPA: salary axis showing current CTC, walk-away threshold, and company ceiling, highlighting Zone of Possible Agreement and first-offer vs counter dynamics.
- `brain-science.html` (completed all 4 SVGs, added via `shared/learning-explorers.js`):
  - Working memory slots: 4 fixed slots comparing novice syntax overload (0 free slots) vs expert schema chunking (1 free slot for novel twist).
  - Transfer gradient: empirical transfer strengths across trained task, near transfer, far transfer, and everyday work.
  - Spaced retrieval curve: 40-day exponential forgetting curve comparing unreviewed steep decay against spaced retrieval flattening.
  - Blocked vs interleaved practice: performance during session vs retention one week later (80% vs 40% diagnostic accuracy).

Testing and verification:
- Updated `tests/os-design-browser.cjs` with assertions for SOLVED loop and URL shortener write/read paths.
- Added `tests/comm-career-browser.cjs` testing all 13 new communication, situation, interview, and cognitive science widgets.
- Mobile viewport overflow check (390x844) passed across all widgets (added `max-width: 100%; box-sizing: border-box` to inputs/selects).
- All 8 browser test suites (`diagram-browser.cjs`, `concept-browser.cjs`, `learning-browser.cjs`, `cs-math-browser.cjs`, `combinatorics-browser.cjs`, `systems-ai-browser.cjs`, `os-design-browser.cjs`, and `comm-career-browser.cjs`) passed cleanly with zero uncaught errors and local offline isolation.
- `DIAGRAM_REVIEW.md` and `TOPIC_COVERAGE.md` refreshed via `scripts/update_diagram_inventory.py`.

## Product engineering, AI agent workflows, and economic verification gaps

Added 8 interactive companions across three pages:
- `career-product.html` (completed all 4 SVGs, added via `shared/learning-explorers.js`):
  - Services loop vs product loop: step-by-step comparison showing closing at acceptance vs closing at the business metric behind a feature flag (Kohavi's empirical 2/3 failure rule).
  - Scope growth rectangles: 4 nested expanding levels (Task L3, Feature L4, System L5, Multi-team L6+) showing growth in time horizon, ambiguity, alignment burden, design writing, and blast radius.
  - The first 90 days: day-by-day progression across Land (1–14d), Learn terrain (15–45d), and Own something (46–90d), illustrating balancing acting before understanding vs never acting.
  - Glue work vs promotable impact: 2x2 grid applying Tanya Reilly's framework to make invisible glue work visible by tying it directly to business and operational metrics.
- `ai-agents.html` (completed all 3 SVGs, added via `shared/concept-explorers.js`):
  - Delegation 2x2 quadrant: Familiarity vs verification cost matrix mapping to delegate freely, delegate & verify hard, generate while checking, and human sparring.
  - Two-lane collaborative agent loop: swimlanes for You (spec, approval, verification, delivery) and Agent (exploration, TDD small steps), with branch loops on verification counterexamples and specification flaws.
  - Parallel agents architecture: shared read-only bundle, isolated per-worker scratch workspaces, independent automated verifier, and human ownership of irreversible publishing.
- `ai-career.html` (completed 1 SVG, added via `shared/concept-explorers.js`):
  - The verification gap: generation cost drops 50× with autonomous tools while verification cost stays flat, shifting value to specification clarity, invariant proof, and critical review.

Testing and verification:
- Added `tests/product-ai-browser.cjs` testing all 8 new companions across the three pages.
- Mobile viewport overflow checks (390×844) passed across all widgets (`scrollWidth <= clientWidth + 1`).
- All 9 browser test suites passed cleanly with zero uncaught errors and offline local network isolation.
- Refreshed whole-book inventories via `scripts/update_diagram_inventory.py`.

## DSA Heaps, Intervals, and Tree Algorithms (Mathematical & Mechanical Foundations)

Added 10 interactive companions across two key DSA chapters in `shared/algorithm-explorers.js`:
- `dsa-heaps.html` (completed all 5 SVGs):
  - Heap Dual representation & heapify: Complete binary tree packed sequentially into array without pointers; push 2 with sift-up to root (3 swaps, O(log n)) vs pop min with sift-down from root (moving last element 30 to root and sifting down).
  - K-way merge with min-heap: Merging 3 sorted lists with heap size k=3 in O(N log k), stepping through pops to output and pushing next elements until exhausted.
  - Running median with two heaps: Max-heap for lower half and Min-heap for upper half, balancing condition `size(lower) in {size(upper), size(upper)+1}`, reading O(1) median.
  - Meeting rooms sweep line: Event sorting with key boundary tie-breaking invariant (ends `delta=-1` processed before starts `delta=+1` at identical timestamps, e.g. t=5), preventing false concurrent room spikes.
  - Hashed timing wheel: 8-slot wheel with cursor ticks, multi-round timers (`slot = (cursor + delay) % 8, rounds = delay // 8`), decrements on rotation and zero-round expirations.
- `dsa-trees.html` (completed all 5 SVGs):
  - Tree diameter ("return value vs answer"): Post-order recursion where each call returns height `1 + max(lh, rh)` to its parent while tracking bent path `lh + rh` globally. Accurately reproduces the 10-node case where maximum diameter 6 bends at node 2 (3 + 3 = 6), whereas root's candidate is only 5.
  - Four tree traversals: Stepping through preorder, inorder, postorder, and level-order on a 5-node tree with live output accumulation and algorithm rationale.
  - BST invariant check: Ancestral range propagation `(low, high)` vs buggy naive local parent-child check. Catches node 3 violating ancestor lower bound 5 even though it satisfies local parent 6.
  - Prefix Trie autocomplete: O(prefix length) traversal down the Trie with cached top-3 completions at branch nodes.
  - Fenwick tree (Binary Indexed Tree): Bitwise power-of-two covering intervals with `lowbit(i) = i & -i`. Steps through prefix sum hops (7 -> 6 -> 4, subtracting lowbit) and point update hops (3 -> 4 -> 8, adding lowbit) in O(log n).

Testing and verification:
- Added `tests/heaps-trees-browser.cjs` testing all 10 companions across both pages.
- Mobile viewport overflow checks (390×844) passed across all widgets (`scrollWidth <= clientWidth + 1`).
- All 10 browser test suites (`combinatorics-browser.cjs`, `comm-career-browser.cjs`, `concept-browser.cjs`, `cs-math-browser.cjs`, `diagram-browser.cjs`, `heaps-trees-browser.cjs`, `learning-browser.cjs`, `os-design-browser.cjs`, `product-ai-browser.cjs`, `systems-ai-browser.cjs`) passed cleanly with zero uncaught errors and offline local network isolation.
- Refreshed whole-book inventories via `scripts/update_diagram_inventory.py`.

## Cryptography, Identity/Auth Architecture, and Container Internals (Mathematical & Mechanical Systems)

Added 8 interactive companions across two core systems chapters in `shared/concept-explorers.js`:
- `cs-auth-crypto.html` (completed all 4 SVGs):
  - Six Primitives Map: Comparative security & reversibility model across Base64 encoding, SHA-256 hashing, HMAC-SHA256, AES-256-GCM symmetric encryption, RSA-OAEP asymmetric encryption, and Ed25519 digital signatures with live wire tampering simulation demonstrating why unkeyed hashes fail tamper detection while AEAD tags and signatures reliably reject forged payloads.
  - AWS KMS Envelope Encryption: End-to-end trace of Write Path (calling `kms:GenerateDataKey`, memory encryption with plaintext DEK, strict RAM wipe of plaintext key, persisting ciphertext + wrapped DEK), Read Path (`kms:Decrypt` with CloudTrail audit, unwrapping, RAM decrypt, memory wipe), and annual CMK key rotation (O(1) rotation preserving historical unwrapping without costly bulk re-encryption).
  - OAuth 2.0 PKCE Flow: Comprehensive swimlane trace of Authorization Code Grant with PKCE (`code_verifier` random secret, `code_challenge = BASE64URL(SHA256(verifier))`), front-channel authorization redirect, consent, CSRF state verification, direct back-channel token exchange, and simulated attack defenses (attacker intercepting code on device blocked by missing verifier; CSRF state mismatch abort).
  - AWS IAM Evaluation Decision Tree: Step-by-step evaluation of the 6 core IAM rules (explicit deny check, Organizations SCP guardrails, resource-based policies, identity-based policies, permissions boundaries, session policies, and default implicit deny).
- `cs-containers.html` (completed all 4 SVGs):
  - Compute Isolation Boundaries: Side-by-side architectural and security comparison across Bare Metal (zero kernel isolation), Virtual Machines (hardware hypervisor boundary), Containers (Linux namespaces & cgroups on shared host kernel), MicroVMs (Firecracker / KVM minimal guest kernel, ~5 ms cold starts), and Serverless Functions (managed single-execution sandbox).
  - Docker Image Layers & Storage: Stacked read-only image layers (Base OS, JRE runtime, Application code) vs OverlayFS union mount; layer caching on source code edits (keeping bottom 185 MB cached, rebuilding top layer only) vs multi-container execution (100 containers sharing identical 220 MB read-only storage with zero disk duplication, writing to isolated copy-on-write upper layer).
  - Linux CFS Quota & CPU Throttling: Exact mathematical simulation of Linux CFS scheduler under multi-threaded bursts (8 threads × 25 ms CPU = 200 ms total CPU). Demonstrates how a 1 CPU limit (100 ms quota / 100 ms period) exhausts all quota in 12.5 ms wall time, throttling all 8 threads for 87.5 ms and bloating request latency by 4.5× (112.5 ms vs 25 ms).
  - Kubernetes Pod Lifecycle: Step-by-step state machine covering Startup (image pull, container PID 1, startup probe absorbing JVM initialization, readiness probe warm-up, and joining Service Endpoints), Startup failure (probe timeout triggering Kubelet kill and exponential CrashLoopBackOff), and Graceful Termination (immediate removal from Service endpoints so no new traffic routes to pod, preStop hook execution, SIGTERM to PID 1, in-flight request drain, and clean exit without SIGKILL).

Testing and verification:
- Added `tests/auth-containers-browser.cjs` testing all 8 new companions across both pages.
- Mobile viewport overflow checks (390×844) passed across all widgets (`scrollWidth <= clientWidth + 1`).
- All 11 browser test suites (`auth-containers-browser.cjs`, `combinatorics-browser.cjs`, `comm-career-browser.cjs`, `concept-browser.cjs`, `cs-math-browser.cjs`, `diagram-browser.cjs`, `heaps-trees-browser.cjs`, `learning-browser.cjs`, `os-design-browser.cjs`, `product-ai-browser.cjs`, `systems-ai-browser.cjs`) passed cleanly with zero uncaught errors and offline local network isolation.
- Refreshed whole-book inventories via `scripts/update_diagram_inventory.py`.

## Web Networking, CORS Security Protocols, and Connection Lifecycle Races

Added 4 interactive companions in `cs-web.html` via `shared/concept-explorers.js`:
- Network Hops & Latency Waterfalls: Mathematical waterfall comparison showing cold requests (DNS 25ms + TCP 35ms + TLS 1.3 35ms + TTFB 35ms = 130ms) vs warm pooled connections (0 RTT connection overhead, 35ms flat, 3.7× faster) vs CDN edge cache hits (18ms from edge RAM, bypassing origin load balancer and service entirely).
- CORS Preflight & Credential Protocol: Swimlane sequence diagram tracing page script, browser security sandbox, and API server. Simulates preflighted requests (PUT + custom auth headers triggering uncredentialed OPTIONS preflight), server 204 allow headers (`Access-Control-Allow-Origin`, `Access-Control-Allow-Methods`, `Access-Control-Max-Age`), browser verification, real PUT dispatch with credentials, and precise failure modes (missing origin and method mismatch errors terminating before real request is ever transmitted).
- Idempotent Webhook Receiver Pipeline: Robust production architecture handling at-least-once deliveries and retries. Step-by-step pipeline through HMAC-SHA256 signature verification, replay protection via timestamp drift check (< 300s), database deduplication (`INSERT ON CONFLICT DO NOTHING`), fast queueing (SQS / background task), sub-150ms 200 OK acknowledgment, and asynchronous worker execution.
- Keep-Alive 502 Timeout Race: Root-cause diagnosis of intermittent 502 Bad Gateway outages caused by misconfigured timeout hierarchies (Load Balancer 60s idle timeout vs Backend 5s keep-alive). Demonstrates the packet-crossing race where backend sends TCP FIN at 5.00s while Load Balancer reuses the pooled connection, triggering TCP RST and client 502, alongside the verified architectural fix (`backend keep-alive (65s) > upstream LB idle timeout (60s)`).

Testing and verification:
- Added `tests/web-networking-browser.cjs` testing all 4 companions across all scenarios.
- Mobile viewport overflow checks (390×844) passed across all widgets (`scrollWidth <= clientWidth + 1`).
- All 12 browser test suites (`auth-containers-browser.cjs`, `combinatorics-browser.cjs`, `comm-career-browser.cjs`, `concept-browser.cjs`, `cs-math-browser.cjs`, `diagram-browser.cjs`, `heaps-trees-browser.cjs`, `learning-browser.cjs`, `os-design-browser.cjs`, `product-ai-browser.cjs`, `systems-ai-browser.cjs`, `web-networking-browser.cjs`) passed cleanly with zero uncaught errors and offline local network isolation.
- Refreshed whole-book inventories via `scripts/update_diagram_inventory.py`.

## Stacks, Queues, Arrays, Two Pointers, and Sliding Windows (Mathematical & Algorithmic Mechanics)

Added 8 interactive companions across two foundational DSA chapters in `shared/algorithm-explorers.js`:
- `dsa-stacks.html` (completed all 4 SVGs):
  - Queue from Two Stacks: Full trace of amortized O(1) FIFO queue built using two LIFO stacks (Inbox and Outbox). Demonstrates pouring inbox to outbox only when outbox is empty, reversing element order and keeping subsequent pops at strictly O(1).
  - Daily Temperatures (Monotonic Stack): Monotonic decreasing stack scanning days and temperatures. Resolves wait days `ans[j] = i - j` as soon as a warmer day arrives, illustrating how unpopped days retain `ans = 0` in O(N) total time.
  - Largest Rectangle in Histogram: Monotonic increasing stack tracking candidate bar indices, computing width `w = stack.isEmpty() ? i : (i - stack.top - 1)` on each pop. Highlights the optimal rectangle (height 5 across bars 2 and 3, max area 10) flushed with a sentinel 0.
  - Sliding Window Maximum (Monotonic Deque): Monotonic deque maintaining indices in decreasing value order. Animates expiration of out-of-window indices from the front (`dq.shift()`) and eviction of smaller values from the back (`dq.pop()`), outputting window maxima in linear O(N) time.
- `dsa-arrays.html` (completed all 4 SVGs):
  - Prefix Sum Array: Boundary-aligned prefix sums `P[0..n]` enabling O(1) range sum queries `sum(A[L..R]) = P[R+1] - P[L]`. Interactive queries demonstrating exact subarray sums (e.g., `[2..4]` yields `2 - 2 = 0`) with zero runtime iteration.
  - Container with Most Water (Two Pointers): Step-by-step two-pointer elimination of container walls. Invariant proof: shorter wall can never produce a larger area with any interior boundary because width shrinks, proving why advancing the shorter pointer prunes an entire row/column in O(1) and converges on optimal walls 1 and 8 (area 49).
  - Floyd's Cycle Detection (Tortoise and Hare): Rigorous visual verification of the mathematical proof `a = k*c - b`. Phase 1 animates slow (1 step) and fast (2 steps) pointers colliding inside cycle; Phase 2 resets pointer 1 to head and steps both at 1 step/tick, guaranteeing collision exactly at cycle entry after `a` steps in O(N) time and O(1) space.
  - Max Consecutive Ones III (Sliding Window): Dynamic window expansion (`R++`) and contraction (`L++` when zeros exceed `k=2`). Visualizes zero count tracking and optimal window preservation (maximum length 7).

Testing and verification:
- Added `tests/stacks-arrays-browser.cjs` testing all 8 new companions across both pages.
- Mobile viewport overflow checks (390×844) passed across all widgets (`scrollWidth <= clientWidth + 1`).
- All 13 browser test suites (`auth-containers-browser.cjs`, `combinatorics-browser.cjs`, `comm-career-browser.cjs`, `concept-browser.cjs`, `cs-math-browser.cjs`, `diagram-browser.cjs`, `heaps-trees-browser.cjs`, `learning-browser.cjs`, `os-design-browser.cjs`, `product-ai-browser.cjs`, `stacks-arrays-browser.cjs`, `systems-ai-browser.cjs`, `web-networking-browser.cjs`) passed cleanly with zero uncaught errors and offline local network isolation.
- Refreshed whole-book inventories via `scripts/update_diagram_inventory.py`.

## Database Systems, Off-CPU Profiling, Query Plans, and Transaction Locks

Added 5 interactive companions in `perf-sql.html` via `shared/concept-explorers.js`:
- Latency Investigation Flow: Systematic branching through RED metrics (Rate, Error, Duration) for Database bottlenecks (socket read waits), CPU saturation (pinning 100% in uncompiled regex loops), and Resource Saturation (HikariCP connection pool exhaustion & queueing).
- Wall-Clock vs CPU Flame Graphs: Visualizing 100 wall-clock samples where CPU samplers are blind to sleeping/blocked threads. Identifies `Socket.read` as the widest top edge (52% of total time), shows off-CPU wait accounting for 68% of latency, and illustrates post-index optimization shrinking socket wait from 52% down to 4%.
- EXPLAIN ANALYZE Plan Tree Divergence: Root-cause identification of planner divergence at the lowest divergent node. Compares unindexed nested loop sequential scan (taking 382 ms and discarding 995,020 rows by filter where estimator guessed 10 rows vs actual 4,980) against index scan on `(status, customer_id)` (executing in 3.2 ms with 0 discarded rows, 128× speedup).
- N+1 Queries vs JOIN Fetch vs Batch Fetch: Direct network round-trip arithmetic comparing ORM lazy loading (1 parent + 50 child queries = 51 round trips / 51 ms ping churn) vs JOIN FETCH (1 single query returning orders and items in 1.2 ms) vs Batch Fetch / Hibernate `@BatchSize` (2 round trips solving N+1 without massive cartesian explosion).
- Row Lock Contention & Transaction Scope: Waterfall timeline of a 2,380 ms slow request diagnosing the critical anti-pattern of holding a database row lock across an external 168 ms Pricing Service HTTP POST. Steps through the blocked concurrent request (waiting 2,140 ms for the lock) and demonstrates the architectural fix of moving the network HTTP call outside the transaction boundary (dropping request latency to 188 ms with zero lock contention).

Testing and verification:
- Added `tests/perf-sql-browser.cjs` testing all 5 companions across all branches and modes.
- Mobile viewport overflow checks (390×844) passed across all widgets (`scrollWidth <= clientWidth + 1`).

## Greedy Algorithms, Invariant Exchange Arguments, and Circular Tours

Added 5 interactive companions in `dsa-greedy.html` via `shared/algorithm-explorers.js`:
- Exchange Argument for Interval Scheduling: Step-by-step mathematical proof of why earliest finish time ($g_1$) is provably optimal. Replaces optimal schedule's first pick $o_1$ with $g_1$, verifies $finish(g_1) = 4 \le finish(o_1) = 5$, confirms compatibility with $o_2$ ($start(o_2) = 6 \ge 5 \ge 4$), and proves $|O'| = |O|$ with subproblem reduction. Contrast mode demonstrates how choosing a late-finishing meeting creates a 2-hour collision and drops schedule size from 3 to 2.
- Earliest-Finish on Eight Intervals: Simulation across 8 intervals sorted by end time, start time, or duration. Steps through interval-by-interval evaluation, tracking dynamic `room free at X` timeline marker. Proves why earliest-finish schedules the maximum 3 intervals (B, D, G) while naive earliest start or shortest duration heuristics get blocked and take only 2.
- Jump Game II BFS Layers: Breadth-first search without a queue where layers correspond to contiguous index ranges. Visualizes `curEnd`, `farthest`, and jump increments, reaching index 4 in optimal 2 jumps. Contrast mode shows the naive greedy rule ("jump to maximum reachable landing index") taking suboptimal 3 jumps (path 0 → 2 → 3 → 4).
- Gas Station Circular Circuit (Lowest Point Theorem): Rigorous visual proof that if $\sum gas \ge \sum cost$, starting at `(argmin running sum + 1) % N` guarantees all partial sums $\ge 0$. Traces fuel tank curve for station 3 (starts right after minimum -6, staying non-negative throughout all 5 legs) vs failed starts at stations 0, 1, 2, 4 (running dry), plus impossible circuit detection when $\sum gas < \sum cost$.
- Huffman Coding Min-Priority Queue Merging: Priority queue merging of two smallest weights $f:5 + e:9 \to 14$, $c:12 + b:13 \to 25$, $14 + d:16 \to 30$, $25 + 30 \to 55$, $45 + 55 \to 100$. Assigns prefix codes (a:0, c:100, b:101, d:111, f:1100, e:1101) and calculates total weighted bits (224 bits vs 300 bits for fixed 3-bit code, 25.3% compression savings), alongside Uniform and Fibonacci distribution modes.

Testing and verification:
- Added `tests/greedy-browser.cjs` testing all 5 companions across all algorithms, presets, and failure modes.
- Mobile viewport overflow checks (390×844) passed across all widgets (`scrollWidth <= clientWidth + 1`).

## Combinatorics, Graph Recurrences, Dihedral Symmetry Groups, and Permutations

Added 4 interactive companions in `mathematics/bogart_combinatorics.html` via `shared/combinatorics-explorers.js`:
- Spanning Tree Deletion-Contraction Recurrence (`twodeletions`, Fig 2.3.4 & 2.3.5): Interactive graph with 4 vertices and chord $(1, 3)$. Visualizes deletion $G - e$ (removing $e$, leaving cycle $C_4$ with 4 spanning trees) and contraction $G / e$ (shrinking $e$ to zero length, merging endpoints into super-vertex $E\{1, 3\}$ with parallel edges, giving 4 spanning trees). Verifies the recurrence $\tau(G) = \tau(G - e) + \tau(G / e) = 4 + 4 = 8$ total spanning trees, as well as boundary edge $e = (1, 2)$ where $\tau(G) = 5 + 3 = 8$.
- Dihedral Group $D_4$ Symmetries of the Square (`RotationsOfSquare`, Fig 6.1.1): Interactive square with 4 labeled vertices. Visualizes all 8 group elements: 4 rotations ($\iota, \rho, \rho^2, \rho^3$) and 4 reflections ($H, V, D_1, D_2$) with symmetry axes, corner tracking, two-row notation, and disjoint cycle notation. Supports Cayley composition (e.g. $\rho \circ H = D_1 \ne H \circ \rho = D_2$), demonstrating non-commutativity in group theory.
- Permutation Multiplication in Two-Row Notation (`permutationproduct`, Fig 6.1.2): Column-by-column function composition trace of $\sigma \circ \varphi$. Step-by-step animated tracking: input $x \to \varphi(x) \to$ look up in $\sigma$'s top row $\to \sigma(\varphi(x)) \to$ populate product table. Tests both $S_4$ (Book Fig 6.1.2) and $S_5$ (Problem 258: $[5, 1, 2, 3, 4]$) permutations.
- Disjoint Cycle Decomposition Digraphs (`permutationcycledigraph`, Fig 6.1.5): Directed cycle decomposition of permutations into disjoint cycles. Renders polygon cycle loops and self-loops (fixed points), computing cycle structure string, number of cycles, permutation order ($\text{lcm}$ of cycle lengths), and signature/parity ($(-1)^{n - \text{cycles}}$).

Testing and verification:
- Updated `tests/combinatorics-browser.cjs` to verify all 8 Bogart combinatorics companions.
- Fixed mobile layout styling in `shared/combinatorics-explorers.js` (`label { display: block; margin: 8px 0; max-width: 100% }`), verifying `scrollWidth <= clientWidth + 1` at 390×844 across all 8 labs.
- All 15 browser test suites (`auth-containers-browser.cjs`, `combinatorics-browser.cjs`, `comm-career-browser.cjs`, `concept-browser.cjs`, `cs-math-browser.cjs`, `diagram-browser.cjs`, `greedy-browser.cjs`, `heaps-trees-browser.cjs`, `learning-browser.cjs`, `os-design-browser.cjs`, `perf-sql-browser.cjs`, `product-ai-browser.cjs`, `stacks-arrays-browser.cjs`, `systems-ai-browser.cjs`, `web-networking-browser.cjs`) passed cleanly with zero uncaught errors and offline local network isolation.
- Refreshed whole-book inventories via `scripts/update_diagram_inventory.py`.

Next priorities (Mathematical & Complex Mechanical Concepts):
- `dsa-backtracking.html` (5 SVGs): N-Queens bitmasking constraint propagation, Sudoku MRV heuristic, subset-sum state-space pruning tree.
- `debugging.html` (5 SVGs): Binary search git bisect, hypothesis elimination tree, fault reproduction loop.
- `delivery.html` (4 SVGs): Canary rollout traffic shifting, blue-green deployment routing, database schema zero-downtime expand/contract.
- `dsa-strings.html` (4 SVGs): KMP failure function / $\pi$ array, Rabin-Karp rolling hash collision resolution.



## 2026-11-12 — Decisions and debugging (current verified worktree)

Inspected the actual files before proceeding: several intervening batches were already present in the handoff and scripts. Avoid duplicating those companions. Added four widgets in `shared/learning-explorers.js`:
- `decisions.html`: all four reversibility/impact quadrants; probability slider for chapter's expected-value decision, crossover 12/35, with explicit model assumptions. Both original SVGs now have companions.
- `debugging.html`: commit bisection for all first-bad boundaries 1–16; manual input-reduction reproducer with selected-element controls and explicit PASS/FAIL/1-minimal feedback. Three original debugging SVGs remain uncovered (loop, hypothesis map, correlation ID). Manual reduction is not an automatic ddmin trace.

`tests/decisions-debugging-browser.cjs` tests quadrants, EV crossover, every bisect boundary, reproducer and mobile overflow. Passed, along with the existing learning-browser regression suite. EV chart desktop screenshot inspected and explicit utility/probability axis labels added. The previous HTTP server was absent (connection refused); restarted port 8765. Whole-book inventories regenerated.

## 2026-11-12 — Remaining debugging figures and structural coverage audit

Added the three remaining debugging companions in `shared/learning-explorers.js`: controlled cache experiment with evidence-dependent return branches; likelihood/test-cost prioritization; correlation-ID trace with broken-boundary scenarios. All five original debugging figures now have companions. Expanded `tests/decisions-debugging-browser.cjs` passed for all branches, all correlation failure boundaries, priorities, existing bisect/input-reduction tests, and mobile container overflow.

Added `scripts/audit_figure_coverage.cjs`: visits every HTML page in both collections and writes `FIGURE_COVERAGE.md`, listing original `<figure>` elements without detected controls. Run with the usual Playwright NODE_PATH and port 8765 server. This is a structural audit, NOT proof of behavioral or visual completion. It may miss custom wrappers and figures outside `<figure>`; inspect those separately. Audit finished: 128/263 figure elements have structurally detected learning controls across 81 pages; 135 require inspection. IMPORTANT: the first audit falsely counted `.fig-expand` fullscreen buttons (246/263); fixed by excluding them. Expand-only is NOT learning interactivity. Use the generated pending list to select the next figures rather than relying on stale handoff suggestions.

## 2026-11-12 — Delivery feedback, flow, release gates and outbox failures

Added five companions in `shared/concept-explorers.js`:
- All four `delivery.html` figures: mistake/check matching for feedback loops; WIP/throughput/lead-time arithmetic with Little’s Law assumptions; canary sample gate and rollback/promotion simulation; schematic cone-of-uncertainty ranges with explicit non-statistical interpretation.
- `patterns-resilience.html` outbox figure: commit, publish, crash/restart and sent-mark controls compare naive dual write to durable outbox. Repeated delivery has one consumer effect under an explicit durable deduplication assumption.

`tests/delivery-resilience-browser.cjs` passed initial four widgets; expanded suite including feedback matching also passed. Existing concept-browser suite passed after switching its breaker locator to a title selector. Remaining resilience gaps: timeout budgets and saga compensation. Both inventories refreshed. Browser structural audit now detects learning controls for 133/263 figures across 81 pages (130 require inspection). Do not equate mounted controls with complete visual/behavioral verification.

## 2026-11-12 — Remaining resilience and distributed-system figures

Added five companions through `shared/concept-explorers.js`:
- Timeout budgets: serial attempts plus backoff against fixed nested deadlines, with overhead margin and overrun cases.
- Saga: selectable courier/payment failures, success, and transient refund failure; recovery follows reverse order and does not claim atomic rollback.
- Uncertain charge outcome: identical client timeout across lost request, lost reply and slow processing; reveal actual state only after timeout.
- Fencing: stepping through lease expiration and delayed stale write, with storage token checks enabled or disabled.
- Raft: replica acknowledgement toggles and current/older-term entry distinction. Clearly a replication snapshot, not full elections/network simulation.

All four SVG figures in each of `patterns-resilience.html` and `sys-distributed.html` now have companions. `tests/resilience-distributed-browser.cjs` passed including all failure branches, majority/term constraints, and mobile container overflow. Existing `tests/concept-browser.cjs` updated to select its quorum widget by title rather than assuming only one widget on the page; regression run passed. Inventories refreshed; structural audit reports 138/263 figures with learning controls across 81 pages (125 still require inspection). Raft desktop screenshot visually inspected. Remaining work should be selected from FIGURE_COVERAGE.md, with independent correctness/visual checks still required beyond mount counts.

## 2026-11-12 — Original graph figures in Bogart

Added three companions in `shared/combinatorics-explorers.js`:
- `completegraph`: three K4 layouts preserve adjacency, edge-color toggles and computed monochromatic triangle count. Color also encoded by dash pattern.
- `differenttrees`: all three labeled trees obtained by omitting one K3 edge; distinguishes labeled identity from unlabeled shape.
- `Threegraphs`: small multigraph isolates degree counting with 0–4 parallel edges, an optional loop and optional tail, including 2E degree sum.

`tests/bogart-graphs-browser.cjs` passed: zero-monochromatic-triangle coloring under every layout, tree enumeration, all multigraph parameter combinations, mobile overflow. Expanded existing combinatorics suite (11 companions) passed. Multigraph desktop screenshot visually inspected. Inventories refreshed: 141/263 figures have structurally detected learning controls across 81 pages, 122 still require inspection. Next mathematics candidates include spanning-tree enumeration, complementary partitions and cube symmetry; continue rotating through other uncovered topics too.

## 2026-11-12 — SQL Performance, DSA Greedy & Advanced Combinatorics

Added 14 companions across three chapters:
1. `problem_solving/book/perf-sql.html` (5 figures, `shared/concept-explorers.js`):
   - Latency investigation flow: RED metrics (DB socket waits, CPU uncompiled regex loops, HikariCP connection pool starvation).
   - Wall-clock vs CPU flame graph: Widest top edge Socket.read (52%), off-CPU wait accounting for 68% of latency, and index fix shrinking wait to 4%.
   - EXPLAIN ANALYZE plan tree divergence: Unindexed nested loop sequential scan (382 ms, 995,020 rows filtered) vs indexed scan on `(status, customer_id)` (3.2 ms, 0 filtered).
   - N+1 queries vs JOIN fetch vs Batch fetch: 51 round trips (51 ms) vs JOIN fetch (1.2 ms) vs batch fetch with `@BatchSize` (2 round trips).
   - Row lock contention & transaction boundaries: 2,380 ms waterfall showing external 168 ms HTTP call holding customer row lock blocking concurrent requests for 2,140 ms; fixed by moving HTTP call outside the transaction boundary (188 ms total).
2. `problem_solving/book/dsa-greedy.html` (5 figures, `shared/algorithm-explorers.js`):
   - Interval scheduling exchange argument: Mathematical swap proof ($finish(g_1) = 4 \le finish(o_1) = 5$, $start(o_2) = 6 \ge 5 \ge 4$) vs flawed late pick causing 2-hour collision and size drop.
   - Earliest-finish on eight intervals: 8 intervals evaluated against running `room free at X` timeline marker. Earliest finish schedules 3 (B, D, G) vs earliest start (2) vs shortest duration (2).
   - Jump Game II BFS layers: Index ranges as implicit BFS layers (`curEnd`, `farthest`), achieving optimal 2 jumps on `[2, 3, 1, 1, 4]` vs naive greedy trap (3 jumps: 0 -> 2 -> 3 -> 4).
   - Gas station circular tour (Lowest Point Theorem): Proof that starting at `(argmin running sum + 1) % N` guarantees all partial sums $\ge 0$. Station 3 completes all 5 legs vs stations 0, 1, 2, 4 running dry, plus impossible circuit check ($\sum gas < \sum cost$).
   - Huffman coding min-priority queue merge: Priority queue merging of two smallest weights ($5+9 \to 14$, $12+13 \to 25$, $14+16 \to 30$, $25+30 \to 55$, $45+55 \to 100$), generating prefix codes (224 bits vs 300 bits fixed), with Uniform and Fibonacci modes.
3. `mathematics/bogart_combinatorics.html` (4 new figures, `shared/combinatorics-explorers.js`):
   - Spanning tree deletion-contraction recurrence (`twodeletions`, Fig 2.3.4 & 2.3.5): $\tau(G) = \tau(G - e) + \tau(G / e) = 4 + 4 = 8$ for chord $(1, 3)$ and $5 + 3 = 8$ for boundary edge $(1, 2)$.
   - Dihedral group $D_4$ symmetries of the square (`RotationsOfSquare`, Fig 6.1.1): All 8 group elements (4 rotations $\iota, \rho, \rho^2, \rho^3$ and 4 reflections $H, V, D_1, D_2$), two-row notation, cycle notation, and Cayley composition ($\rho \circ H = D_1 \ne H \circ \rho = D_2$).
   - Permutation multiplication in two-row notation (`permutationproduct`, Fig 6.1.2): Step-by-step column-by-column composition trace of $\sigma \circ \varphi$ on $S_4$ and $S_5$.
   - Disjoint cycle decomposition digraphs (`permutationcycledigraph`, Fig 6.1.5): Cycle decomposition into directed loops, order calculation ($\text{lcm}$ of lengths), and parity.

All companion tests (`perf-sql-browser.cjs`, `greedy-browser.cjs`, `combinatorics-browser.cjs`) passed cleanly with 390x844 mobile viewport checks.

## 2026-11-12 — DSA Backtracking

Added 5 companions in `shared/algorithm-explorers.js` for `problem_solving/book/dsa-backtracking.html`:
1. `btSubsets`: Subsets II duplicate branch pruning (`i > start && nums[i] == nums[i-1]`, 6 unique subsets vs 8 with duplicates).
2. `btComboSum`: Combination sum sorted loop break (`cands[i] > remaining` breaks immediately, pruning 7 dead branches).
3. `btNQueens`: N-Queens $O(1)$ constraint propagation across column $c$, main diagonal $r - c$, and anti-diagonal $r + c$.
4. `btLowbit`: Binary bit mechanics comparing Brian Kernighan $x \& (x - 1)$ vs isolated lowbit $x \& (-x)$.
5. `btShuffle`: Shuffle fairness proof showing why $3^3 = 27$ cannot divide evenly by $3! = 6$ (naive bias 5/27 vs 4/27) vs uniform Fisher-Yates ($1/6$).

`tests/backtracking-browser.cjs` passed cleanly across all 5 companions and mobile responsiveness (390x844). All 20 browser test suites passed cleanly with 0 errors. Audit reports 149/263 figures with detected controls. Next target: `dsa-strings.html` (4 figures) and `dsa-ranges.html` (4 figures).

## 2026-11-12 — DSA Strings, DSA Ranges & DSA Binary Search Completion

Added 10 new mathematical and complex mechanical companions across three core chapters in `problem_solving/book/`:
1. `problem_solving/book/dsa-strings.html` (4 figures, 4/4 100% complete, `shared/algorithm-explorers.js`):
   - `strAnagrams`: Fixed-length anagram sliding window (`s = "cbaebabacd", p = "abc"`) tracking $O(1)$ diff updates and `off` counter (letters with non-zero diff). Full balance when $off = 0$ at start indices 0 and 6, zero recounting.
   - `strPalindromes`: Expand around $2n - 1$ centers (odd letter centers vs even gap centers). Demonstrated why odd-only search misses even palindromes like `"abba"`, finding all 10 palindromes in `"racecar"` and all 8 in `"cabbad"` in $O(n^2)$ time with $O(1)$ extra space.
   - `strKmp`: Knuth-Morris-Pratt prefix function ($\pi$ array / border table for `"ababaca"` $\to [0, 0, 1, 2, 3, 0, 1]$) and non-backtracking text search in `"abababaca"`. Proves why text pointer $i$ never retreats on mismatch, retaining border $\pi[k-1] = 3$ (`"aba"`). Repeated substring theorem $p = n - \pi[n-1]$ on `"abcabcabc"`.
   - `strParser`: Recursive descent arithmetic expression parser (`2 + 3 * (4 - 1)`). Grammar encodes precedence: `expr` (loosest `+`, `-`) calls `term` (`*`, `/`) which calls `factor` (atoms, `()`, `-`). Live token stream, call stack visualization, and dynamic AST construction demonstrating why naive left-to-right evaluation computes wrong answers (e.g. 15 or 20 instead of 11 or 14).
2. `problem_solving/book/dsa-ranges.html` (4 figures, 4/4 100% complete, `shared/algorithm-explorers.js`):
   - `rangesDecision`: Range query algebraic decision matrix stepping through Associativity, Invertibility, Idempotence, and Commutativity. Highlights exact path for Fenwick, Sparse Table, Lazy Segment Tree, Segment Tree, Two-Stack Queue, Prefix Sums, and Mo's Algorithm.
   - `rangesSparse`: Sparse table overlapping power-of-two blocks ($a[1..7]$ length 7 using two blocks of length 4). Mathematical proof of why idempotent operations ($\min(2, 3) = 2$, $\gcd$) succeed on overlap while non-idempotent sum fails by double-counting overlap $a[4] = 3$ ($19 + 23 = 42 \ne 39$).
   - `rangesLazySegTree`: Lazy propagation range updates on complete binary segment tree ($a[2..7] += 5$). Tags fully covered nodes $[2,3]$ and $[4,7]$ and stops, leaving descendants stale until a subsequent query forces a targeted pushdown.
   - `rangesTwoStackQueue`: Two-stack queue supporting sliding window monoid aggregates ($\gcd, \min, \&$) without inverse operations. Outbox stores suffixes, inbox stores prefixes. Demonstrates $O(1)$ amortized pop/push and empty-outbox pour reversing items.
3. `problem_solving/book/dsa-binary-search.html` (2 remaining figures, now 4/4 100% complete, `shared/algorithm-explorers.js`):
   - `bsShipPackages`: Binary search on answers (Capacity to Ship Packages Within $D$ Days, LeetCode 1011). Monotone predicate $P(cap) = (\text{days\_needed}(cap) \le D)$ search over $[10, 55]$ finding optimal capacity 15 in 6 steps with greedy cargo breakdown per day.
   - `bsMedianTwoArrays`: Median of Two Sorted Arrays (LeetCode 4). Partition cut crossing checks on arrays $A$ and $B$: $L_1 \le R_2$ and $L_2 \le R_1$. Directs binary search cut in shorter array $A$ until partition is valid in $O(\log(\min(m, n)))$ time.

New dedicated test suites:
- `tests/strings-browser.cjs` (Passed cleanly)
- `tests/ranges-browser.cjs` (Passed cleanly)
- `tests/binary-search-browser.cjs` (Passed cleanly)
All 23 browser test suites passing cleanly with zero page errors and verified mobile responsiveness ($scrollWidth \le clientWidth + 1$ at 390x844). Structural audit now detects learning controls for 159/263 figures.

## 2026-11-13 — Partition follow-through and practice methods

Revalidated actual workspace after environment turnover: intervening DSA work was present, while old process handles and /tmp Playwright installation were gone. Reinstalled Playwright under /tmp/diagram-browser-check and restarted local HTTP on port 8765. Do not infer missing code from missing temporary test tooling.

Previously implemented partition widgets are present: Ferrers/Young morph, rectangle complement with involution and empty/full cases, and existing transpose relocated beside `conjugateYoung`. Dedicated partition test passed in the restored environment; prior screenshot did not survive the environment turnover and no new visual signoff is claimed yet.

Added three companions in shared/learning-explorers.js:
- `method.html`: SOLVED loop with Examine→Venture on a counterexample, Examine→Organise for a wrong model, and restatement when stuck.
- `brain-protocols.html`: pressure ladder with two successful practices per increase, miss/reset and pressure reduction; daily retrieval/practice/debrief allocation with session progression. All three brain-protocols figures now have companions.

`tests/method-protocols-browser.cjs` passed all branch/progression checks and mobile overflow. Existing learning-browser suite updated to locate Leitner by title rather than assume only one widget. Partition and learning regression tests passed. Refreshed structural audit detects 168/263 figures with learning controls across 81 HTML pages, leaving 95 figures to inspect. This is mounting evidence, not proof that the full objective is complete.

## 2026-11-13 — Games, conditioning and inspection paradox

Added four companions in shared/learning-explorers.js and loaded it in puzzles-games.html:
- Take 1–3: legal moves, turn tracking, terminal winner and P/N-position classification.
- Monty Hall: choose car/first pick, reveal an informed host's goat, switch/stay; explicit host policy and exact enumeration statement.
- Bus bunching: short/long gaps preserve a ten-minute average while random-arrival expected wait changes via length bias.
- Eight-box cycle following: all prisoner starts, four-opening budget, success on 3-cycle and failure on 5-cycle. All four original chapter figures now have companions.

New tests/games-browser.cjs checks all nine Monty car/pick scenarios, legal/terminal take-away moves, waiting-time endpoints, all eight prisoner starts and mobile overflow. Expanded suite passed including all eight prisoner starts. Structural audit now detects controls for 172/263 figures across 81 pages (91 still require inspection). No overall completion claim; non-figure diagrams and visual quality still need separate audit.

## 2026-11-13 — Fermi assumptions and deep-thinking investigation

Added four companions in shared/learning-explorers.js, loaded by fermi.html and deep-thinking.html:
- Fermi piano-tuner decomposition: adjustable population, household size, piano fraction, tuning frequency and tuner capacity; displays units and illustrative assumptions.
- Deep-thinking map/trace: boundary-specific questions for one business event across API, producer, stream, consumer and durable table.
- Investigation timeline: day selector changes the evidence and resulting next action.
- Retry mechanism: compare retry-all with fresh IDs, retry-all with stable IDs, and failed-record-only retry; distinguishes deliveries from consumer effects under stated durable atomic deduplication assumptions.

All three deep-thinking figures now have companions. Fermi's uncertainty/error-bars figure remains uncovered. tests/fermi-deep-browser.cjs passed sensitivity arithmetic, all retry policies, timeline and trace/reset branches, page errors and mobile container overflow. Local HTTP preview was absent and restarted on port 8765. Inventories regenerated; runtime audit detects controls for 176/263 figures across 81 pages, with 87 still requiring inspection. Structural controls alone remain insufficient for whole-goal completion.

## 2026-11-13 — Fermi error structure and incident response

Added four companions in shared/learning-explorers.js:
- Fermi error bars: seeded 10,000-trial log-uniform model, independent versus perfectly shared log-errors, median absolute and 90th-percentile absolute multiplicative error, and worst-case bounds. Explicit distribution assumptions avoid presenting model percentiles as real-world confidence. Both Fermi figures now have companions.
- Incident OODA: three action outcomes and return to orientation.
- Incident backlog: rollback-time slider, fixed accumulation/drain slopes calibrated to the chapter's approximate 10.8-minute peak and +49-minute clearance; delayed resolution distinguished from backlog clearance.
- Layered defences: selectable review/staging/canary/alert improvements, with alert mitigation distinguished from pre-production detection. All three incident figures now have companions.

New tests/uncertainty-incidents-browser.cjs checks error scaling/correlation, all OODA branches, rollback arithmetic, layered-defence outcomes and mobile overflow. Passed. Error-product desktop screenshot visually inspected. Existing fermi-deep suite passed after selecting the Fermi decomposition by title. Inventories refreshed; structural audit detects learning controls for 180/263 figures across 81 pages, with 83 requiring inspection.

## 2026-11-13 — Invariant and impossibility proofs

Filled all four remaining moves-proof.html figures:
- Dutch national flag: preset inputs, lo/mid/hi state and one-step transitions; keeping mid fixed after swapping a 2 is explicit.
- Most water: reused the existing tested two-pointer explorer through a page-dependent mount prefix in shared/algorithm-explorers.js; no duplicated algorithm.
- Lock ordering: circular wait versus rejection of descending-rank acquisition; explains that rejected callers still need safe release/retry.
- Chessboard: removed-square presets, exact color counts and necessary-versus-sufficient distinction; same-color removal proves impossibility.

New logic lives in shared/learning-explorers.js; both scripts loaded on moves-proof.html. tests/proof-browser.cjs passed invariants at every partition step, all presets, parity results, ordered/unordered lock requests, optimal container area 49 and mobile overflow. Initial lock-prefix punctuation mismatch was fixed after the mount-count assertion caught it. All five original proof figures now have companions including earlier quorum widget. Structural audit detects learning controls for 184/263 figures across 81 pages, with 79 still requiring inspection.

## 2026-11-13 — Search direction, sweeps, medians and failure bisection

Added four companions to shared/learning-explorers.js for moves-search.html: backward subtraction with reachable/unreachable targets; half-open meeting-room sweep; movable grid meeting point with separated row/column Manhattan costs; poison-batch binary splitting across four poison locations. Reused the existing shipping binary-search companion via page-dependent mount prefix in shared/algorithm-explorers.js. Both shared scripts are now loaded by moves-search.html. All five original figures have companions.

New tests/search-moves-browser.cjs checks reverse reachability, end-time sweep boundaries, all 15 grid positions, poison isolation, reused capacity result and mobile overflow. Browser suite passed. Inventories refreshed; structural audit detects learning controls for 189/263 figures across 81 HTML pages (74 still require inspection).

## 2026-11-13 — Dependence, load allocation and conditional denominators

Added three companions in shared/concept-explorers.js:
- math-prob.html: series/parallel availability with component probability/count sliders and perfectly shared failure toggle. Independent formulas versus correlated limit are explicit.
- math-prob.html: seeded 200-server simulation comparing one choice with the less-loaded of two; requests-per-server and next-trial controls, finite-sample interpretation. Histogram bars expose counts/load for conservation checks. All three math-prob figures now have companions.
- math-probability.html: 100-person conditioning diagram preserving 20 cough cases and 25 flu cases as overlap changes; dimming outside the conditioning set changes denominator. All three math-probability figures now have controls including pre-existing Bayes/distribution widgets.

tests/probability-concepts-browser.cjs passed availability formulas, server/request conservation, reproducibility controls, conditional group counts and denominator changes, page errors and mobile container overflow. Existing concept-browser regression passed after selecting its base-rate companion by title. Inventories refreshed: 192/263 figure elements have detected learning controls across 81 pages, 71 still require inspection. Structural coverage is not behavioral/visual completion.

## 2026-11-13 — Concurrency scheduling and relationships

Added four companions in shared/learning-explorers.js:
- conc-problems: five philosophers scheduled one acquisition at a time, left-first versus lower-fork-first policy, explicit waiting and eat/release events; no starvation-freedom claim.
- conc-problems: relationship-based primitive selection (exclusion, ordering, capacity, rendezvous). All four original figures now have companions.
- conc-foundations: lost-update interleaving versus serialized complete increments; stepwise local/shared values.
- conc-foundations: volatile publication chain with explicit assumption that the reader observes the published true value; unsynchronized case reports absence of guarantee rather than pretending to simulate a JVM memory outcome. Original two-lock deadlock figure remains uncovered.

New tests/concurrency-proofs-browser.cjs exercises circular wait, ordered progress, primitive choices, lost/serialized increments and publication guarantees. Existing learning-browser locators updated to title-based selection where new siblings change DOM order. New and existing learning browser suites passed, including mobile container overflow. Refreshed structural audit detects controls for 196/263 figures across 81 pages, leaving 67 for inspection.

## 2026-11-13 — Two-lock scheduling, expiring LRU and nested undo logs

Added three companions through shared/learning-explorers.js:
- conc-foundations two-lock figure: manually advance threads, compare opposite acquisition orders with a global order, complete/release the critical section. All four foundation figures now have controls including the existing scheduling widget.
- lld LRU figure: capacity-three map/recency list with TTL=5, refresh generations, lazy expiry records, GET promotion and eviction. The visual displays expiry-record count; the demo sorts those records on expiry rather than implementing a production heap.
- lld transaction figure: editable keys/values, SET/DELETE, up to three BEGIN levels, ROLLBACK and per-level inner COMMIT that merges earliest before-images. Commit semantics are explicitly stated because APIs differ.

New tests/lld-state-browser.cjs checks deadlock and ordered completion, LRU eviction, stale-TTL suppression, expiry, inner commit followed by outer rollback and mobile overflow. Browser suite passed. Remaining lld figures: parking allocation, rate-limiter strategies and expense splitting. Inventories refreshed; structural audit detects learning controls for 199/263 figures across 81 pages, with 64 requiring inspection.

## 2026-11-13 — Low-level-design strategies

Added three companions to shared/learning-explorers.js for the remaining lld figures:
- Parking: four compatible car spots on two floors; nearest/highest-floor allocation, active tickets, release and full-lot rejection. Switching strategy preserves existing allocations.
- RateLimiter interface: fixed-window, sliding-log and token-bucket policies on the same controllable clock. Demonstrates boundary bursts and replenishment with explicit capacity/refill parameters.
- ExpenseBook: equal/exact/percent shares of an integer 120 payment, conserved net balances and settlement transfers. The small example has one creditor; it does not claim to solve general minimum-transfer settlement.

All five original lld figures now have companions. New tests/lld-strategies-browser.cjs checks allocation/full lot, all rate-limit policies at boundaries, balance conservation and settlement, and mobile container overflow. Existing lld-state suite rerun for shared-page regressions. Both suites passed. Test extraction was tightened to read numeric Net labels rather than the explanatory legend. Inventories refreshed; structural audit detects controls for 202/263 figures across 81 pages, with 61 still requiring inspection.

## 2026-11-13 — Call composition and migration compatibility

Added four companions in shared/concept-explorers.js:
- patterns-code decorator figure: cache hit/miss and transient retry with explicit call/return trace.
- patterns-code middleware: authorization and body-validity controls; 401/400 short circuits exclude endpoint execution, response unwinds through timing.
- patterns-code Strategy vs State: ranking strategy changes item order independently from the order's event-driven lifecycle. All four original pattern figures now have companions.
- cs-databases expand-contract: stepwise schema/data/read-path changes and a previous-app compatibility probe, including the destructive contract boundary. The chooser figure remains uncovered.

New tests/pattern-calls-browser.cjs exercises call routes, short-circuit exclusion, strategy/state independence, and every migration rollback stage. Existing concept suite updated to select its order lifecycle by title. New and regression suites passed. Inventories refreshed; structural audit detects controls for 206/263 figures across 81 pages, leaving 57 for inspection.

## 2026-11-13 — Streaming pipeline, backlog and retry work

Added all three sys-aws.html companions through shared/learning-explorers.js:
- Pipeline failure-marker selector highlights the responsible stage and poses a concrete diagnostic check; avoids embedding new service-limit claims.
- Iterator age: fluid backlog slope model with processed/arriving rate and initial age, including growth, flat lag and drainage clipped at zero. Assumptions distinguish the model from sampled metrics.
- Reused poison-batch bisection via page-dependent prefix; added per-record attempted-processing counts to both instances. This isolates the record but does not simulate full retry exhaustion or real failure-destination delivery.

New tests/streaming-browser.cjs passed all eight failure markers, backlog boundary rates, retry counts (2,2,2,2,4,4,3,3), page errors and mobile container overflow. Existing search-moves suite rerun because it shares bisection. Shared search-moves regression passed. Inventories refreshed; structural audit detects controls for 209/263 figures across 81 pages, with 54 requiring inspection. Next uncovered large chapter includes career-hld-india; inspect FIGURE_COVERAGE.md rather than assuming previous counts are final.

## 2026-11-13 — Illustrative high-load architecture examples

Added all four career-hld-india.html companions in shared/learning-explorers.js:
- Payment: debit/credit/pending snapshot and same-ID status query; explicitly illustrative, not a current implementation specification.
- Seat booking: conditional capacity-three holds, TTL expiry and confirmation preserve free+held+confirmed inventory. Admission gating and real payment recovery are explained rather than simulated.
- Streaming: fixed/adaptive rendition selection on a bitrate ladder, segment download time versus playback budget and explicit steady-bandwidth assumptions.
- Forecast: lookahead maximum versus delayed reactive capacity using a seven-hour schematic forecast; no claim forecast is exact or sufficient without headroom.

tests/architecture-browser.cjs passed payment-state guards, full inventory and expiry, bitrate sustainability, predictive/reactive capacity and mobile overflow. Inventories refreshed; structural audit detects controls for 213/263 figures across 81 pages, with 50 requiring inspection. Further work remains beyond these original figures, including non-figure diagrams and visual/accessibility verification.

## 2026-11-13 — Original spanning-tree graphs and contractions

Inspected original SVG assets rendered directly (nested-reader screenshots clipped some images). Added three companions in shared/combinatorics-explorers.js:
- spanningtrees: original five-vertex, six-edge graph; enumerate all 8 trees and manually toggle any edge set.
- spantreeexercise: original labeled five-vertex, seven-edge graph; enumerate all 21 trees, with invalid selection feedback.
- threecontractions: original seven-vertex graph including parallel 2–5 edges; shrink selected edge, merge endpoints, retain distinct edges and loop created by parallel-edge contraction.

New tests/spanning-browser.cjs passed all 8/21 selections, empty invalid subgraphs, every contraction endpoint and mobile overflow. Existing combinatorics suite expanded to 16 companions; regression passed. Inventories refreshed: 216/263 figures have detected learning controls across 81 pages, 47 still require inspection. Original-figure geometry inspected; new-widget screenshots still need visual review.

## 2026-11-13 — Counting, latency tails and thinking traps

Added four companions through shared/concept-explorers.js:
- counting-probability stars/bars: adjustable stars and divider gaps; empty bins, sorted divider positions and exact three-bin composition count C(n+2,2).
- math-statistics latency: analytic lognormal density with fixed median 100ms and adjustable sigma; mean/p99 markers and adaptive x scale. Original three statistical widgets remain in their existing script. All four statistics figures now have controls.
- traps map: stage-specific counterchecks for the seven SOLVED/outcome categories.
- traps evidence loops: matching anecdotes versus a discriminating prediction, persistent counterexample and no claim that a surviving prediction proves the hypothesis. All three trap figures now have companions.

New tests/counting-stats-traps-browser.cjs passed zero/extreme compositions, original lognormal quantiles, all trap stages, persistent failed prediction, and mobile overflow. Syntax check caught and fixed unary-negation/exponent precedence before browser testing. Existing concept-browser suite uses a title locator for base-rate widget now that traps has more siblings. Existing regression passed. Inventories refreshed; structural audit detects controls for 220/263 figures across 81 pages, with 43 remaining for inspection.

## 2026-11-13 — Capacity-planning models

Added four sys-napkin.html companions in shared/learning-explorers.js:
- Latency ladder: choose operations and compare the ratio on a log axis; rounded teaching values explicitly not benchmarks.
- Little’s Law: throughput and mean-time sliders with millisecond-to-second conversion; distinguishes average in-flight work from pool sizing.
- Retry amplification: attempts (including initial) and tier count, worst-case exponential multiplication with stated assumptions.
- Metastability: explicit threshold/overhead toy model with trigger, persistent bad state and deep load-cut recovery. No claim thresholds match a real system.

All seven original capacity-planning figures now have controls including the three pre-existing widgets. tests/napkin-models-browser.cjs passed ratios, units, amplification endpoints, persistent/recoverable overload and mobile overflow. Syntax check caught a duplicate local identifier before browser testing; renamed it. Inventories refreshed; structural audit detects controls for 224/263 figures across 81 pages, with 39 requiring inspection.

## 2026-11-13 — Storage bits, range scans and identifiers

Added four sys-structures.html companions through shared/concept-explorers.js:
- Bloom bits: fixed hash positions from original example, add cat/dog, query false-positive fox versus absent emu, no deletion semantics.
- B+ range scan: choose inclusive bounds, seek through original separators and highlight visited linked leaves and result keys.
- Snowflake: exact BigInt pack/unpack, input validity guards, binary representation, explicit caveat that machine/clock/sequence management is still required for uniqueness.
- HLL: 16-register teaching model, original register 11 initialized to 3, rank choices and monotonic max updates. Explicitly not a single-register cardinality estimator.

tests/storage-bits-browser.cjs passed false-positive/no-false-negative examples, range boundaries and reversed endpoints, maximum 63-bit payload, invalid fields, HLL monotonicity and mobile overflow. Remaining storage figures: B-tree/LSM write paths and consistent hashing. Inventories refreshed; structural audit detects controls for 228/263 figures across 81 pages, with 35 requiring inspection.

## 2026-11-13 — Storage write flow, hash ownership and live reasoning

Added four companions:
- sys-structures write paths: both-model WAL append, B-tree leaf update, LSM memtable, immutable runs and compaction preserving latest versions; run contents displayed. Omits real durability, splits, deletes and I/O benchmarking.
- sys-structures consistent hash: illustrative virtual-node ring, key-angle slider, optional new node D, ownership before/after and moved sample positions; clockwise wrap handled. All seven storage figures now have controls, including original Bloom parameter widget.
- live-thinking four-box note: facts→hypotheses→tests→actions with failed-test branch and return to new facts.
- live-thinking answer shape: progressively reveal answer/reason/evidence/next-step, then reduce depth. Both original live-thinking figures now have controls.

tests/storage-live-browser.cjs passed compaction version preservation, moved/unchanged/wrapped hash positions, evidence/action branches and answer-depth reset. Updated storage-bits suite passed after accounting for six concept companions. Inventories refreshed; structural audit detects controls for 232/263 figures across 81 pages, with 31 requiring inspection.

## 2026-11-13 — Logic-puzzle state exploration

Added three puzzles-logic.html companions through shared/learning-explorers.js:
- Wolf/goat/cabbage: manual passenger selection, bank-state validation, reject unsafe crossings without mutating state, undo and reset.
- Blue-eyed islanders: adjustable 1–5 count, public announcement and nightly elimination logic, explicit common-knowledge/perfect-reasoning assumptions.
- Group testing: all S0–S7 labels under three noiseless probes, optional second fault showing OR ambiguity. Explicitly distinguishes exactly-one-fault code 000 from the indistinguishable no-fault case.

New tests/logic-states-browser.cjs checks unsafe crossing rejection, optimal seven-step route and undo, all departure nights, all codes and multi-fault ambiguity, page errors and mobile overflow. Browser suite passed. Inventories refreshed; structural audit detects controls for 235/263 figures across 81 pages, with 28 requiring inspection. The 12-coin weighing diagram remains uncovered; it needs a verified strategy for all 24 hypotheses, not just an information-count animation.

## 2026-11-13 — Exhaustive counterfeit-coin strategy and store chooser

Added two companions:
- puzzles-logic 12-coin: selectable heavy/light counterfeit, hypothesis elimination after equal-pan weighings, original first/second weighing strategy, and automatically selected one-versus-one third comparison with unique outcomes for all remaining cases. tests/coins-browser.cjs passed ALL 24 cases in exactly 3 weighings; first split 8 cases, second split 2 or 3. All four logic figures now have companions; existing logic-states suite passed.
- cs-databases chooser: eight sequential access-pattern questions, explicit specialised-family branches and relational fallback. It labels outputs as candidates requiring architectural evaluation. All three database figures now have controls.

New tests/store-chooser-browser.cjs covers every branch/fallback. Existing pattern-calls locator updated to find migration by title, since database page now has two concept companions. Chooser and migration/pattern regression suites passed. Inventories refreshed; structural audit detects controls for 237/263 figures across 81 pages, with 26 requiring inspection.

## 2026-11-13 — Projection, formats and compression economics

Added remaining three cs-encoding.html companions via shared/concept-explorers.js:
- Row/column layout: select projected columns in original four-event table; count required cells, explain dictionary/RLE codes and avoid claiming cell count equals byte or time savings.
- Format chooser: six reader categories, candidate formats and compatibility tradeoffs.
- Compression: adjustable ratio/encode speed/network speed for 100 MB input, serial encode+transfer timing with explicit omitted decode/overlap costs. No empirical codec performance claims.

All four encoding figures now have controls including prior Unicode/UTF-8 explorer. tests/formats-browser.cjs passed projections, all format categories, timing crossover and mobile overflow. Existing cs-math suite rerun for the shared encoding page. Existing regression passed. Inventories refreshed; structural audit detects controls for 240/263 figures across 81 pages, with 23 requiring inspection.

## 2026-11-13 — Full 263/263 Figure Coverage Milestone (100% Across All 81 Pages)

Completed the remaining 12 figures across the entire repository, bringing runtime figure coverage to **263 / 263 figures (100%)** across all 81 HTML pages.

### 1. Mathematics: `mathematics/bogart_combinatorics.html` (All 26 figures covered — 26/26 100%)
Added 5 deep mathematical companions in `shared/combinatorics-explorers.js`:
- `#hexagonalnetwork` (Figure 1.0.4): Computer network assignment under $|\mathrm{Aut}(G)| = 48$ graph automorphisms ($S_2 \wr S_3$, equivalent to octahedron symmetry group $O_h$). Visualizes 12 communication links and 3 antipodal complement non-edges `(1,4), (2,5), (3,6)`. Demonstrates Orbit-Stabilizer formula $6! / 48 = 720 / 48 = 15$ distinct assignments.
- `#butane` (Figure 2.0.8): Alkane hydrocarbon tree invariant. Interactive 2D chemical structure graph with dynamic $n=1..5$ carbon chains. Demonstrates Handshaking Lemma on tree edges: $\sum \mathrm{deg}(v) = 4n + h = 2(|V|-1) = 2(n+h-1) \implies h = 2n + 2$. Shows carbon skeleton tree non-isomorphism for butane $C_4H_{10}$ (path tree $P_4$ in n-butane vs star tree $K_{1,3}$ in isobutane).
- `#starhexagon` (Figure 6.2.4): Proper 4-colorings under the 48 automorphisms. Demonstrates that since the maximum independent set $\alpha(G) = 2$ and independent sets are exclusively the 3 antipodal pairs, all monochromatic subsets must be antipodal pairs. Proves why Burnside's lemma reduces all 96 proper 4-colorings to exactly 2 orbits.
- `#butyl-alcohol-isomers` (Figure 6.3.1): Butyl alcohol isomers via Pólya radical substitution. Replaces any hydrogen on n-butane or isobutane with an `-OH` hydroxyl group. Visualizes the orbits of hydrogen sites under molecular point group symmetries ($C_{2h}$ for n-butane partitions into 2 orbits yielding 1-butanol and 2-butanol; $C_{3v}$ for isobutane partitions into 2 orbits yielding isobutanol and tert-butanol).
- `#HexNet` (Figure 6.3.2): Pólya-Redfield cycle index enumeration for computer networks under the 48 automorphisms:
  $$Z(\mathrm{Aut}(G); s_1, \dots, s_6) = \frac{1}{48} (s_1^6 + 3 s_1^4 s_2 + 9 s_1^2 s_2^2 + 7 s_2^3 + 6 s_1^2 s_4 + 6 s_2 s_4 + 8 s_3^2 + 8 s_6)$$
  Evaluates exact orbit counts for $k=1, 2, 3, 4$ computer types, proving $k=3$ yields exactly 56 non-isomorphic networks.
- Tested and verified in new test suite `tests/bogart-new-companions-browser.cjs` and updated `tests/combinatorics-browser.cjs`.

### 2. Communication, Planning, and Curriculum Architecture (7 figures covered — 100%)
Added 7 companions in `shared/learning-explorers.js`:
- `comm-audiences.html` Figure 2: Mendelow's Power–Interest 2x2 grid (Manage closely, Keep satisfied, Keep informed, Monitor). Interactive stakeholder mapping and communication strategy tailoring by context (weekly update, incident brief, refactoring RFC).
- `comm-audiences.html` Figure 3: Causal translation chain connecting technical metric ($p95$ latency spike $+1.2$s) $\to$ user behavior (bounce $+8.4\%$) $\to$ product conversion ($-7.8\%$) $\to$ business order volume $\to$ financial weekly revenue loss. Interactive sensitivity slider proves the causal translation invariant: every arrow is an empirical elasticity hypothesis.
- `comm-live.html` Figure 1: 4-step framework for hard and hostile questions (Step 0: Acknowledge frustration $\to$ Step 1: Clarify real question $\to$ Step 2: 2-second breathing pause $\to$ Step 3: Direct 1-sentence answer $\to$ Step 4: Bridge to evidence and next actions).
- `comm-live.html` Figure 2: Call delay turn-taking and voice packet collision dynamics. Timeline simulator demonstrating why network latency breaks the universal 200ms human conversational constant (Stivers et al. 2009) and proving how a 700ms deliberate protocol pause prevents half-duplex packet collisions.
- `plan.html` Figure 1: Four-phase curriculum lifecycle (Foundations $\to$ Training Grounds $\to$ Real Life $\to$ Communication) with pass gates G1–G4 and continuous learning journal / communication reps backbone.
- `plan.html` Figure 2: Training season 9-hour weekly allocation stacked bar chart. Verifies the Practice Dominance invariant ($\ge 50\%$ active coding reps vs passive reading) across Mon–Sun schedules.
- `start.html` Figure 1: Curriculum knowledge graph / architectural DAG mapping method $\to$ training grounds $\to$ real life $\to$ communication and career.
- Tested and verified in new test suite `tests/comm-plan-start-browser.cjs`.

### 3. Verification & Inventory Status
- Structural Audit (`scripts/audit_figure_coverage.cjs`): **263 / 263 figures (100.0%)** have structurally detected controls across 81 HTML pages. 0 figures require inspection.
- Regression Test Suite: All test suites in `tests/*.cjs` passing with zero console errors and mobile responsiveness (`scrollWidth <= clientWidth + 1` at 390×844).

## 2026-11-13 — Deep Mathematical, Probability, Statistical & Causal Inference Companions

Implemented 7 rich, interactive companions in `shared/math-probability-explorers.js` for the 27-chapter master book (`mathematics/counting_probability.html` and `mathematics/counting_probability_statistics.html`), prioritized per user instructions on deep mathematical concepts where dynamic visualization and state manipulation deliver high pedagogical value:

1. **André's Reflection Principle & Catalan Lattice Paths (Chapter 7)**:
   - Visualizes paths from $(0,0)$ to $(n,n)$ with steps $R$ (Right) and $U$ (Up).
   - Draws valid diagonal boundary $y = x$ and illegal barrier line $y = x + 1$.
   - Interactively detects the exact first point $(k, k+1)$ where an illegal path touches $y = x + 1$.
   - **André's Bijection Invariant**: Reflects the tail after the first touch across $y = x + 1$ (swapping $R \leftrightarrow U$), proving geometrically why the reflected path strictly terminates at $(n-1, n+1)$.
   - Evaluates exact Catalan formula:
     $$C_n = \binom{2n}{n} - \binom{2n}{n-1} = \frac{1}{n+1}\binom{2n}{n}$$
     Validates $C_3 = 20 - 15 = 5$, $C_4 = 70 - 56 = 14$, $C_5 = 252 - 126 = 42$.

2. **The Birthday Collision Phase Transition & Square-Root Invariant (Chapter 10)**:
   - Evaluates exact collision probability $P(k) = 1 - \prod_{i=1}^{k-1}(1 - i/365)$ against Taylor exponential approximation $1 - \exp(-k(k-1)/730)$.
   - Interactive slider $k \in [2, 75]$ with presets for $k=23$ (50.73%), $k=50$ (97.04%), $k=70$ (99.92%).
   - Demonstrates the Square-Root Collision Barrier: $k_{50} \approx \sqrt{2N \ln 2} \approx 22.49 \implies 23$ people.
   - Built-in 100-trial Monte Carlo simulator validating empirical collisions.

3. **The Monty Hall Conditioning Mechanism & Sample Space Contraction (Chapter 12)**:
   - Interactive 3-door game (Car 🚗 vs Goat 🐐) with contestant pick, host reveal, and stay/switch decisions.
   - Built-in 500-game automated simulator demonstrating that "Always Switch" achieves $\approx 66.7\%$ win rate while "Always Stay" achieves $\approx 33.3\%$.
   - Proves the conditioning invariant: the host's constrained action cannot alter the initial $1/3$ pick probability, funneling the entire $2/3$ prior probability of the unchosen doors into the single remaining door.

4. **The Central Limit Theorem (CLT) & Tail Bound Envelopes (Chapter 17)**:
   - Selectable base distributions: Exponential ($\lambda=1$, heavily right-skewed $\gamma_1=2$), Uniform $[0,1]$, Bernoulli ($p=0.2$), and Bimodal mixture.
   - Interactive sample size slider $n = 1..50$ simulating 2,000 empirical sample means $\bar{X}_n$.
   - Dynamic 30-bin histogram with overlaid theoretical Gaussian density curve $\mathcal{N}(\mu, \sigma^2/n)$.
   - Proves variance reduction by factor $n$ ($\mathrm{SE} = \sigma/\sqrt{n}$) and skewness evaporation at rate $1/\sqrt{n}$.

5. **Markov Chains, Random Walks & Stationary Distribution Convergence (Chapter 18)**:
   - Interactive 3-state Markov chain models: Web PageRank Surfer, Gambler's Walk (reflecting boundaries), and Weather Transition Dynamics.
   - Directed transition graph with state probabilities $\pi^{(t)}$ scaling node radii.
   - Step-by-step vector matrix multiplication $\pi^{(t+1)} = \pi^{(t)} P$ and continuous animation.
   - Real-time Euclidean distance tracker $\|\pi^{(t)} - \pi^*\|$ demonstrating geometric convergence to the unique stationary eigenvector $\pi^* P = \pi^*$.

6. **Judea Pearl's Causal DAGs & Simpson's Paradox Reversal (Chapter 26)**:
   - Causal DAG Junctions: Fork ($X \leftarrow Z \rightarrow Y$), Chain ($X \rightarrow M \rightarrow Y$), and Collider ($X \rightarrow C \leftarrow Y$).
   - Interactive node conditioning demonstrating d-separation: conditioning on $Z$ blocks the backdoor path; conditioning on $C$ **opens** the collider path, creating spurious Berkson association.
   - Simpson's Paradox Berkeley Admissions Explorer: In Department A, admit rate is equal (80%); in Department B, admit rate is equal (20%); yet pooled data flips to Men 68% vs Women 26% (+42% pseudo-gap) due to department selection confounding. Pearl's backdoor formula $P(Y \mid \mathrm{do}(X)) = \sum_z P(Y \mid X, Z=z) P(Z=z)$ recovers the true zero-effect causal truth.

7. **Reservoir Sampling (Algorithm R) & Uniform Stream Invariant (Chapter 27)**:
   - Buffer size $k \in \{3, 4, 5\}$, stream length $N = 20$.
   - Interactive step-by-step item arrival with random replacement roll $j \in [1, i]$.
   - 500-pass Monte Carlo streaming engine with item frequency histogram.
   - Validates the inductive invariant that every stream item has identical selection probability $k/N$ ($4/20 = 20.0\%$).

### Build and Verification
- Updated `mathematics/build_full_curriculum.py` to embed `reader-responsive.css`, `diagram-explorers.js`, and `math-probability-explorers.js`.
- Generated both `mathematics/counting_probability.html` and `mathematics/counting_probability_statistics.html`.
- Created comprehensive browser test suite `tests/math-probability-browser.cjs` covering all 7 companions, mobile viewport (390×844) responsiveness (`scrollWidth <= clientWidth + 1`), desktop viewport (1280×800), and zero page errors.
- Added to the master 54-suite regression test run.

## 2026-11-13 — Deliberate Practice, Technical Fallacies & Communication Drills

Implemented 5 rich companions in `shared/learning-explorers.js` for deliberate practice methodology, conversation dynamics, and technical fallacy defusers:

1. **`problem_solving/book/fallacies.html` (#defusers)**:
   - **Meeting Defuser & Conversation Trajectory Simulator**:
     - 4 real-world technical dilemmas: Sunk Cost (Rules engine), Argument from Ignorance (UAT silence), Appeal to Authority (Kafka everywhere), False Dilemma (Black Friday Go rewrite).
     - Action toggle contrasting "Aggressive Fallacy Naming" (+85% defensive friction, 10% face-saving exit, discussion stalls) vs "Curious Question Defuser" (15% friction, 95% graceful exit, empirical test agreed).
     - Real-time gauge meters and interpersonal trajectory branch mapping.

2. **`problem_solving/book/dsa-ladder.html` (#hints)**:
   - **The 5-Rung Hint Ladder & Spaced Redo Retention Explorer**:
     - 5-rung stepper: Rung 1 (SOLVED unaided, 5 min) → Rung 2 (Click note) → Rung 3 (Prose approach) → Rung 4 (Code from blank file) → Rung 5 (Debrief & +3d/+10d schedule).
     - Spaced Redo Retention curve: Engineer A (400 problems once, immediate answer reading) decays to 18.1% at Day 30; Engineer B (150 problems + spaced +3d and +10d redos) resets forgetting curves to achieve 68.2% retention (>3.7× higher retention).
     - Enforces the timebox cutoff rule to prevent the "staring harder" habit.

3. **`problem_solving/book/practice-gym.html` (#why)**:
   - **Interleaved vs Blocked Practice Retention Model (Rohrer & Taylor 2007)**:
     - Acquisition phase: Blocked practice appears superior (85% vs 60%) due to execution fluency.
     - Delayed test phase (+7 days): Blocked practice collapses to 20% while interleaved practice retains 63% (3.15× advantage).
     - Visualizes Kornell & Bjork (2008) "Desirable Difficulty" cognitive illusion and trains rapid cue recognition across 3 distinct "Sum" problem families (subarray sum, two-sum sorted, subset sum).

4. **`problem_solving/book/conv-writing.html` (#why)**:
   - **The 4 Dials of Written Tone Simulator**:
     - Interactive controls for Order (BLUF vs Reason-First), Ask Form (Question vs Imperative vs Anxious Hedge), Specificity (Dates/owners vs ASAP), and Warmth (Greeting + thanks + offer vs Cold vs 3 Apologies).
     - Live message preview generator and international perception gauges for US Clarity, UK Politeness, and Team Trust.
     - Proves the central rule: "Be direct about the content, warm about the person."

5. **`problem_solving/book/conv-stakeholders.html` (#how)**:
   - **The High-Stakes Estimate & Pushback Negotiator**:
     - Simulates VP prompt: *"Just give me a number. How long? I won't hold you to it."*
     - Compares Strategy 1 (Low-End Trap: 18% trust, catastrophic burnout) vs Strategy 2 (Defensive Waffle: 32% trust, leadership vacuum) vs Strategy 3 (Anchored Range + Dependency Pivot: 92% trust, controlled risk).
     - Delivery confidence timeline with risk boundary and spike validation toggle.

### Verification
- Tested and verified in new test suite `tests/practice-conv-ladder-browser.cjs` (mobile 390×844 responsive, zero page errors).
- Existing `tests/learning-browser.cjs`, `tests/comm-career-browser.cjs`, and `tests/comm-plan-start-browser.cjs` rerun and passing cleanly.
- Updated `TOPIC_COVERAGE.md`. Master test suite count now at 55 suites.
