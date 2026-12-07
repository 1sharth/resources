# Diagram inventory

Element-level inventory only. Prose, code-block and CSS diagrams require separate inspection. See INTERACTIVE_HANDOFF.md for verified progress.

## mathematics/bogart_combinatorics.html

Interactive scripts: ../shared/diagram-explorers.js, ../shared/learning-explorers.js, ../shared/combinatorics-explorers.js

- 1. img: bogart_assets/images/SumPrinc.svg
- 2. img: bogart_assets/images/ProdPrinc.svg
- 3. img: bogart_assets/images/functiondigraph.svg
- 4. img: bogart_assets/images/CatalanPaths.svg
- 5. img: bogart_assets/images/threeK4s.svg
- 6. img: bogart_assets/images/HexagonalNetwork.svg
- 7. img: bogart_assets/images/Hanoi.svg
- 8. img: bogart_assets/images/threegraphs.svg
- 9. img: bogart_assets/images/threetrees.svg
- 10. img: bogart_assets/images/spanningtrees.svg
- 11. img: bogart_assets/images/twodeletions.svg
- 12. img: bogart_assets/images/threecontractions.svg
- 13. img: bogart_assets/images/spantreeexercise.svg
- 14. img: bogart_assets/images/image-20.svg
- 15. img: bogart_assets/images/FerrersYoung.svg
- 16. img: bogart_assets/images/conjugateYoung.svg
- 17. img: bogart_assets/images/complementpartition.svg
- 18. img: bogart_assets/images/spantreeexercise.svg
- 19. img: bogart_assets/images/RotationsOfSquare.svg
- 20. img: bogart_assets/images/productofpermutations.svg
- 21. img: bogart_assets/images/cube1.svg
- 22. img: bogart_assets/images/permutationcycledigraph.svg
- 23. img: bogart_assets/images/image-42.svg
- 24. img: bogart_assets/images/image-43.svg
- 25. img: bogart_assets/images/image-44.svg
- 26. img: bogart_assets/images/image-45.svg
- 27. img: bogart_assets/images/image-46.svg
- 28. img: bogart_assets/images/image-47.svg
- 29. img: bogart_assets/images/NumberedHexagonalNetwork.svg
- 30. img: bogart_assets/images/image-49.svg
- 31. img: bogart_assets/images/image-50.svg
- 32. img: bogart_assets/images/NumberedHexagonalNetwork.svg

## mathematics/counting_probability.html

Interactive scripts: ../shared/diagram-explorers.js, ../shared/math-probability-explorers.js

- No SVG/canvas/image elements. Inspect prose and code diagrams separately.

## mathematics/counting_probability_statistics.html

Interactive scripts: ../shared/diagram-explorers.js, ../shared/math-probability-explorers.js

- No SVG/canvas/image elements. Inspect prose and code diagrams separately.

## problem_solving/book/ai-agents.html

Interactive scripts: ../../shared/concept-explorers.js

- 1. svg: A two by two map. Horizontal axis: cost to verify the output, cheap on the left, expensive on the right. Vertical axis: how familiar the problem is, familiar at the bottom, novel at the top. Familiar and cheap to verify: delegate freely. Familiar and expensive to verify: delegate, then verify hard. Novel and cheap to verify: let the agent generate while you check. Novel and expensive to verify: think it through yourself and use the agent as a sparring partner.
- 2. svg: The agent loop as two lanes. In the You lane: write the spec and tests, approve the plan, verify the diff and harness results, and deliver. In the Agent lane: work a tiny case by hand, then take small steps that each edit and run tests, looping to the next step. Arrows zigzag between lanes. A counterexample found during verification sends work back to the agent's small steps. A wrong spec sends you back to the start.
- 3. svg: Parallel agents. On the left, a shared read-only bundle: style guide, exemplar page, manifest, and hard rules about secrets and personal data. Each writer agent reads the bundle and writes only its own page, using its own scratch folder. Every page goes to an independent verifier that runs every code block and lints every page. The verifier reports to you, and you own the irreversible steps such as publishing. Failures go back to the writer that owns the page.

## problem_solving/book/ai-career.html

Interactive scripts: ../../shared/concept-explorers.js

- 1. svg: Generation cost has fallen sharply while verification cost has stayed roughly flat, so verification is now the bottleneck

## problem_solving/book/ai-engineering.html

Interactive scripts: ../../shared/concept-explorers.js

- 1. svg: RAG pipeline: an event-driven ingest path chunks, embeds and indexes documents with access metadata; the query path retrieves with an access filter, re-ranks, generates with citations and verifies them.
- 2. svg: Agent loop: input guard, model proposes a tool call, policy check splits read-only calls (run now) from side effects (human approval, then run with an idempotency key); results return to the model as untrusted data; final answer passes an output guard.
- 3. svg: Eval loop: a change runs the golden set offline; a gate blocks critical regressions; passing changes go to a canary; production is monitored and sampled for human review; new failures are added to the golden set for the next run.

## problem_solving/book/brain-protocols.html

Interactive scripts: ../../shared/learning-explorers.js

- 1. svg: The daily loop. Ten minutes of spaced retrieval review, then forty to fifty minutes of deliberate practice on one problem using SOLVED, then a ten-minute debrief that writes a journal line and new flashcards. The new cards feed tomorrow's review. Optional reading sits beside the loop.
- 2. svg: Leitner boxes. Five boxes reviewed every 1, 3, 7, 16 and 35 days. A correct answer moves a card one box to the right. A miss sends it back to box 1.
- 3. svg: The pressure ladder: six steps of rising pressure, from untimed practice alone, through timed practice, talking aloud, recording yourself, a mock with a peer, to the real call or interview. Move up a step when you can perform well at the current step twice.

## problem_solving/book/brain-science.html

Interactive scripts: ../../shared/learning-explorers.js

- 1. svg: Same four working-memory slots, different contents. A novice fills all four slots with low-level syntax and has no room left to ask why the code is correct. An expert fills three slots with high-level patterns and keeps one slot free for the new twist.
- 2. svg: Transfer gradient. Evidence of benefit is strong for the trained task, weaker for near-transfer tasks that resemble it, and little or none for far transfer to reasoning tests and for everyday work performance.
- 3. svg: Schematic forgetting curve. Without review, the chance of recall drops steeply and stays low. With spaced reviews at increasing intervals, each successful retrieval restores recall and the curve after it decays more slowly, so reviews can be spaced further apart.
- 4. svg: Blocked practice feels better during practice but produces worse results a week later; interleaved practice feels worse during practice but produces better results a week later.

## problem_solving/book/career-hld-india.html

Interactive scripts: ../../shared/learning-explorers.js

- 1. svg: Sequence diagram of an illustrative UPI-style payment. The payer app sends a pay request with a transaction ID to the switch. The switch asks the remitter bank to debit, which succeeds. The switch asks the beneficiary bank to credit, but the response times out. The transaction is marked pending, and status checks with the same transaction ID resolve it. Reconciliation of all three ledgers is the final safety net.
- 2. svg: Illustrative Tatkal-style booking design. Users reach a CDN that serves static pages and the waiting room. Bot defences filter at the edge. The waiting room issues signed tokens and admits users at a fixed rate the booking tier can handle. The booking API reserves seats in an inventory partition per train, date and class using an atomic conditional decrement, creating a hold with a time limit. Payment success confirms the hold; expiry returns the seat.
- 3. svg: Illustrative live streaming architecture. Production feeds an encoder that creates a bitrate ladder, then a packager that writes segments and playlists to the origin. An origin shield sits between the origin and many CDN edges, which serve players that choose a bitrate adaptively. A separate control plane serves login, entitlement, home page, scorecard and ad decisions, protected by caches and feature flags, and a notification service sends alerts in waves.
- 4. svg: Forecast concurrency over a seven-hour match, with toss, innings break and final overs marked. The capacity line is a step function that stays at or above the highest forecast demand in the next scaling lead time, so it rises before each surge and falls only after it.

## problem_solving/book/career-interviews.html

Interactive scripts: ../../shared/learning-explorers.js

- 1. svg: A typical loop: recruiter call, online assessment, technical screen, then a loop of three to six rounds covering DSA, machine coding, low-level design, high-level design and hiring-manager or behavioural, then debrief and offer. Each stage filters for something different.
- 2. svg: A 45-minute round as a timeline: about 3 minutes of introductions, 4 minutes clarifying, 3 minutes on examples, 3 minutes on brute force, 6 minutes optimising and agreeing the approach, 14 minutes coding, 6 minutes testing with your own cases, 2 minutes on complexity and 4 minutes for your questions. Communication runs throughout.
- 3. svg: A horizontal axis of annual total compensation. Your current CTC sits at the left as a weak anchor. Your walk-away point, set by your best alternative, is further right. The company's ceiling, the top of the band, is further right still. The zone between them is the zone of possible agreement. The company's first offer usually sits low in the zone; your researched counter sits high in it.

## problem_solving/book/career-product.html

Interactive scripts: ../../shared/learning-explorers.js

- 1. svg: Two loops side by side. The services loop runs requirement, build, test, UAT sign-off, release, next change request, and closes at acceptance. The product loop runs problem, hypothesis, build, ship behind a flag, measure, learn, and closes at the metric.
- 2. svg: Four nested rectangles growing from the bottom-left: task (hours to days, entry level), feature (weeks, you plus two or three people, mid-level), system (a quarter or more, one team, roughly senior), multiple teams (a year or more, several teams, roughly staff). On the right, a list of what grows as scope grows: time horizon, ambiguity, people you must align, writing you must do, cost of a wrong call.
- 3. svg: Three phases of the first 90 days. Days 1 to 14, land: dev setup and first deploy, ship one small change, draw the system map, one-to-ones with peers and the PM. Days 15 to 45, learn the terrain: shadow on-call, review others' pull requests daily, find the unwritten rules, agree a 90-day goal. Days 46 to 90, own something: a small project end to end, your first design doc, join the on-call rotation, ask for feedback and adjust.
- 4. svg: A two-by-two grid. Vertical axis: value to the team. Horizontal axis: visibility to the promotion process. Top left, glue work: valuable but often invisible. Top right, promotable impact: valuable and visible. Bottom left, busywork. Bottom right, preening: visible but low value. An arrow from glue work to promotable impact says make glue visible: write it up and tie it to an outcome.

## problem_solving/book/cheatsheet.html

Interactive scripts: none

- No SVG/canvas/image elements. Inspect prose and code diagrams separately.

## problem_solving/book/comm-audiences.html

Interactive scripts: ../../shared/learning-explorers.js

- 1. svg: One event, scores frozen for 18 minutes, in the centre. Four readers around it each ask a different first question. Senior engineer: what was the mechanism and what did you rule out. Executive: how many customers, what did it cost, can it happen again. Engineering manager: who is on it and does it move the release date. Non-tech client: what did my users see and what do I tell my boss.
- 2. svg: A two-by-two grid. Horizontal axis: interest in your work, low to high. Vertical axis: power over your work, low to high. Top right, manage closely: Sarah the VP, Mark the architect, Dave the product owner. Top left, keep satisfied: the client finance head. Bottom right, keep informed: the client support team. Bottom left, monitor: another vendor's team. A legend on the right says what each quadrant gets.
- 3. svg: A chain of five boxes connected by arrows: a tech metric, p95 page load up 1.2 seconds, causes a user behaviour, more shoppers leave early, which causes a product metric, checkout conversion falls, which causes a business metric, fewer orders per week, which causes money, revenue per week. Under each box is the data source to measure it. A note below says each arrow is an assumption to check with your own data.

## problem_solving/book/comm-core.html

Interactive scripts: ../../shared/learning-explorers.js

- 1. svg: A three-level pyramid. The governing thought, batch the DynamoDB writes before the sale, sits on top. Three reasons sit below it: it fixes the throttling, it costs three developer days, it is easy to roll back. Each reason has two pieces of evidence below it. Each level answers the question the level above raises, and each group is one kind of idea with no overlaps or gaps.
- 2. svg: A ladder with six rungs for one fact. From top: customer experience is at risk (too vague for anyone); live scores are sometimes late (VP or client sponsor); score updates lag up to 95 seconds in peak matches (manager or product owner); the Kinesis consumer falls behind at peak (architect or tech lead); IteratorAge peaks at 95 seconds above 1,200 records per second (engineers on the fix); shard 3 at 19:42 BST IteratorAge 95,112 ms (whoever is debugging).
- 3. svg: A chat message split into four labelled blocks: first the ask with a deadline in the reader's time zone; then only the context needed to decide; then options with costs and a recommendation; then what happens if nobody replies.

## problem_solving/book/comm-live.html

Interactive scripts: ../../shared/learning-explorers.js

- 1. svg: Four steps for hard questions: clarify the real question, pause, answer it directly in one sentence, then bridge to evidence and next steps. For hostile questions, acknowledge the frustration before step one.
- 2. svg: Turn-taking with call delay. You finish speaking; the client hears the end about 0.3 seconds later and starts replying after a short gap. You, hearing silence, start adding a point. Each hears the other only after the delay, so both talk over each other before stopping.

## problem_solving/book/comm-situations.html

Interactive scripts: ../../shared/learning-explorers.js

- 1. svg: Six weekly status reports. The reported colour is green for weeks one to five and red in week six. Underneath, what was happening: on plan, one task late, partner API slips, test environment down, three tasks late, date missed. The real risk line rises steadily from week one. An honest amber in week three would have been cheap.
- 2. svg: The cone of uncertainty. At initial concept, the actual effort can range from a quarter to four times the estimate. The range narrows at each milestone: half to twice at approved definition, about two thirds to one and a half times when requirements are complete, 0.8 to 1.25 times when the UI design is complete, 0.9 to 1.1 times when detailed design is complete, and converges at software complete. The cone narrows only when decisions remove uncertainty.
- 3. svg: An escalation ladder of five rising steps: one, ask the owner directly with a date; two, remind with the impact and a deadline; three, involve your manager with facts, impact and what you tried; four, involve their manager, telling the owner first and without blame; five, formal routes such as the steering group or risk register.

## problem_solving/book/comm-vocabulary.html

Interactive scripts: none

- No SVG/canvas/image elements. Inspect prose and code diagrams separately.

## problem_solving/book/conc-foundations.html

Interactive scripts: assets/viz-conc-foundations.js, ../../shared/learning-explorers.js

- 1. svg: Timeline of a lost update. Thread A reads 41, thread B reads 41, A writes 42, B writes 42. Two increments, but the counter only moved from 41 to 42.
- 2. svg: Happens-before chain. In thread A, data = 42 comes before the volatile write ready = true by program order. The volatile write synchronizes-with thread B's volatile read of ready. In thread B the read of ready comes before print(data). By transitivity, B must print 42.
- 3. svg: Left: a deadlock cycle. Lock A is held by T1, T1 waits for lock B, lock B is held by T2, T2 waits for lock A. Right: with a global lock order, both threads try lock A first; T1 holds A and takes B next, T2 waits for A while holding nothing, so there is no cycle.
- 4. svg: Thread timelines stacked in rows, each alternating between a solid computing block and a hollow waiting gap, above a chart of how many threads want a core at each instant compared with the number of cores available.

## problem_solving/book/conc-problems.html

Interactive scripts: ../../shared/learning-explorers.js

- 1. svg: Producers call put into a bounded queue of capacity 4 holding 3 items; consumers call take. Producers wait on the not_full condition while the queue is full and are signalled by take. Consumers wait on not_empty while it is empty and are signalled by put.
- 2. svg: Five philosophers P0 to P4 around a table with forks F0 to F4 between them. Solid arrows show which fork each philosopher picks up first: the lower-numbered one. P0 to P3 take their left fork first; P4 takes F0 first, the opposite side, which breaks the cycle.
- 3. svg: Optimistic concurrency timeline. Client A reads version 7, client B reads version 7. A writes if version is 7 and succeeds, the item becomes version 8. B writes if version is 7 and is rejected. B re-reads version 8 and writes if version is 8, which succeeds, producing version 9. No update is lost.
- 4. svg: Four columns. Mutual exclusion: only one at a time; use a lock, atomic or concurrent collection; problems: counter, LRU, token bucket, readers-writers. Ordering and signalling: B waits for A; use semaphore at 0, latch, condition with while loop, event or future; problems: print in order, FooBar, zero-even-odd, scheduler. Capacity limiting: at most N at once; use semaphore N, bounded queue, pool size, token bucket; problems: bounded buffer, waiter, rate limiter, pool. Rendezvous: K parties meet; use barrier, latch of K, join; problems: H2O, phased jobs, forced-interleaving tests.

## problem_solving/book/conv-meetings.html

Interactive scripts: none

- No SVG/canvas/image elements. Inspect prose and code diagrams separately.

## problem_solving/book/conv-stakeholders.html

Interactive scripts: ../../shared/learning-explorers.js

- No SVG/canvas/image elements. Inspect prose and code diagrams separately.

## problem_solving/book/conv-writing.html

Interactive scripts: ../../shared/learning-explorers.js

- No SVG/canvas/image elements. Inspect prose and code diagrams separately.

## problem_solving/book/counting-probability.html

Interactive scripts: ../../shared/concept-explorers.js

- 1. svg: Stars and bars diagram: 7 stars with 2 dividers creates 3 groups of items.

## problem_solving/book/cs-auth-crypto.html

Interactive scripts: ../../shared/concept-explorers.js

- 1. svg: Six primitives side by side. Encoding and hashing use no key, so anyone can reverse or recompute them. MAC and symmetric encryption use a shared secret key. Asymmetric encryption and signatures use a key pair. What each output lets other people do differs.
- 2. svg: Envelope encryption. The service asks KMS for a data key and gets it twice: plaintext and encrypted under the KMS key. It encrypts the data locally with the plaintext key, discards it, and stores the ciphertext with the encrypted key. To read, it sends the encrypted key to KMS Decrypt and decrypts locally.
- 3. svg: Authorization code flow with PKCE. The app makes a secret verifier and sends only its hash in the browser redirect. The authorization server logs the user in and returns a short code through the browser. The app exchanges the code plus the verifier for tokens directly with the authorization server, which checks the hash. The app then calls the API with the access token, and the API validates it.
- 4. svg: Simplified IAM evaluation for a request within one account. An explicit deny anywhere ends in deny. Then organisation guardrails must allow. A resource-based policy can allow within the same account. Otherwise an identity-based policy must allow, and any permissions boundary and session policy must also allow. Anything not allowed is implicitly denied.

## problem_solving/book/cs-containers.html

Interactive scripts: ../../shared/concept-explorers.js

- 1. svg: Five deployment models side by side, each showing two tenants. Bare metal shares the kernel with no boundary. VMs give each tenant its own guest kernel on a hypervisor. Containers give each tenant its own userland on one shared host kernel. MicroVMs give each tenant a minimal guest kernel on KVM and Firecracker. Functions give you only the handler; AWS manages everything below.
- 2. svg: A Dockerfile's instructions map to stacked read-only layers: base OS and JRE at the bottom, dependencies above, application code on top, with entrypoint and user stored as config, not a layer. Two running containers each add their own writable layer and read through the shared image layers. Changing the application code rebuilds only the top layer.
- 3. svg: A request that needs 8 threads times 25 ms of CPU. With no limit it finishes in 25 ms. With a 1 CPU limit it burns the 100 ms quota in 12.5 ms, is throttled until the 100 ms mark, then finishes at 112.5 ms.
- 4. svg: Timeline of a pod. It pulls the image, starts, and the startup probe fails a few times then succeeds. Only then do liveness and readiness probes begin. Readiness fails twice during warm-up then succeeds, and the pod joins the Service and receives traffic. On deletion, the pod leaves the endpoints, the preStop hook runs, SIGTERM is sent, the app drains and exits, and SIGKILL would follow if the grace period ran out.

## problem_solving/book/cs-databases.html

Interactive scripts: ../../shared/learning-explorers.js, ../../shared/concept-explorers.js

- 1. svg: Store chooser: list access patterns, then ask eight questions in order; each yes points to a specialised store, and if none applies, use a relational database.
- 2. svg: Timeline: Asha writes to the primary at 10 seconds; the replica applies the write at 12 seconds; her read at 10.1 seconds goes to the replica and returns the old name; a read at 13 seconds returns the new one.
- 3. svg: Expand-contract in five steps: add the new column, dual write, backfill, switch reads, then stop writing and drop the old column. Steps one to four can be rolled back by redeploying the previous app version; step five cannot.

## problem_solving/book/cs-encoding.html

Interactive scripts: ../../shared/learning-explorers.js, ../../shared/concept-explorers.js

- 1. svg: The word café passes through four layers. As text it is 4 characters. As Unicode it is 4 code points, U+0063 U+0061 U+0066 U+00E9. Encoded as UTF-8 it is 5 bytes, 63 61 66 C3 A9, because é takes two bytes. Base64 turns those 5 bytes into 8 characters, Y2Fmw6k=. Embedded as a JSON string with quotes it is 10 bytes. Every layer is reversible without a key.
- 2. svg: The same four events stored two ways. Row-oriented JSON lines keep each event's fields together, so a query for one column must read every byte. Columnar storage keeps each column together: the matchId column SM101 SM101 SM101 SM102 becomes a dictionary plus the run-length-encoded codes 0 three times and 1 once. A query that needs matchId and points reads two of four columns and can skip row groups whose min and max statistics exclude the filter.
- 3. svg: Format chooser. Start from who reads the bytes. People, browsers and partners: JSON with OpenAPI, IDs and money as strings. Spreadsheet users: CSV in UTF-8 with a BOM, or XLSX. Your own services over RPC: Protobuf with gRPC. Your own services over an event stream: Avro or Protobuf with a schema registry. Analytics engines: Parquet or ORC. Small devices without a schema: CBOR or MessagePack. Never use Java native serialization, pickle or unsafe YAML loaders across a trust boundary.
- 4. svg: Illustrative chart of compression ratio against compression speed on a log scale. Fast codecs lz4 and snappy sit at the bottom right: very fast, ratio about 2. zstd level 1 and level 3 sit at the top right of the fast group: fast and a ratio near 3. gzip level 1 is slower than zstd level 1 with a lower ratio, and gzip level 6 is slower again. zstd level 19 and brotli level 11 sit top left: highest ratio, slowest compression. The positions follow the shape of the zstd project's published benchmark; they are not measurements of your data.

## problem_solving/book/cs-os.html

Interactive scripts: ../../shared/concept-explorers.js

- 1. svg: Process memory layout on Linux: from low to high addresses, program text, data, the brk heap, a large mmap area holding shared libraries, the Java heap, metaspace, code cache, direct buffers, malloc arenas and thread stacks, then the main stack and kernel space. Only touched pages are resident, and the container limit counts all resident pages, not just the Java heap.
- 2. svg: CPU quota throttling: with a 1-CPU limit and a 100 millisecond period, four threads running in parallel use the whole 100 millisecond budget in the first 25 milliseconds of each period and are then throttled for 75 milliseconds, so a request arriving during the throttled window waits.
- 3. svg: Left: blocking I/O, one thread per connection, most threads asleep in the kernel waiting for data. Right: an event loop, one thread calling epoll_wait over thousands of registered sockets, receiving only the ready ones and running a short handler for each; any handler that blocks stalls every connection.
- 4. svg: Shutdown timeline with a 30 second grace period. Top row, graceful: SIGTERM at zero, stop accepting work, drain in-flight work, commit offsets, exit within a few seconds. Bottom row, SIGTERM ignored: the process keeps working until 30 seconds, then SIGKILL ends it mid-job with exit code 137 and uncommitted work.

## problem_solving/book/cs-web.html

Interactive scripts: ../../shared/concept-explorers.js

- 1. svg: Top: a request passes from client to CDN edge, load balancer, API gateway and your service, after a DNS lookup; each hop is a separate connection. Bottom: a waterfall for a cold request shows DNS, TCP and TLS each costing about one round trip before the request is even sent, while a reused connection goes straight to the request.
- 2. svg: Sequence diagram. The page's script asks the browser to send a PUT with Authorization and JSON. The browser first sends an OPTIONS preflight with Origin and the requested method and headers, but no credentials. The API answers 204 with allow headers. The browser checks them, then sends the real PUT with credentials, and only lets the script read the response if it carries a matching Access-Control-Allow-Origin.
- 3. svg: Webhook receiver. The provider posts a signed event. The receiver verifies the signature and timestamp, records the event id (stopping early if it was seen before), enqueues the event, and returns 200 quickly. A worker processes from the queue idempotently. If the provider sees a timeout or 5xx, it retries the same event id later.
- 4. svg: Timeline with three lanes: client, load balancer with a 60 second idle timeout, backend with a 5 second keep-alive. Request A completes and the connection goes idle. At 5 seconds the backend closes it with FIN. At the same moment request B arrives and the load balancer sends it on the pooled connection; the backend answers with RST and the load balancer returns 502 to the client.

## problem_solving/book/debugging.html

Interactive scripts: ../../shared/learning-explorers.js

- 1. svg: The debugging loop: observe, hypothesise, predict, test, conclude. A failed prediction sends you back to hypothesise, which is progress. A surprise at conclusion sends you back to observe.
- 2. svg: A two-by-two map of hypotheses: likelihood on the vertical axis, cost to test on the horizontal axis. Test the likely and cheap quadrant first, then cheap and unlikely, then likely and expensive; park the unlikely and expensive.
- 3. svg: Bisecting sixteen commits. Each test halves the range of suspects. After four tests, commit eleven is identified as the first bad commit.
- 4. svg: ddmin shrinking an eight-element input in which elements 2 and 6 together cause the failure. It removes chunks that are not needed, ending with exactly elements 2 and 6.
- 5. svg: A correlation ID travelling through API Gateway, an ingest Lambda, a Kinesis stream, an enricher Lambda and DynamoDB, carried in a header, then in the record payload, then in the item, and logged at every step so one query finds the whole path.

## problem_solving/book/decisions.html

Interactive scripts: ../../shared/learning-explorers.js

- 1. svg: Reversibility by impact. Low impact and easy to reverse: just decide. High impact and easy to reverse: decide fast but test small with a rollback plan. Low impact and hard to reverse: decide with a checklist. High impact and hard to reverse: slow down, pre-mortem, write an ADR, get review.
- 2. svg: Decision tree. Ship Friday: 0.8 chance of no incident worth plus 10, 0.2 chance of incident worth minus 30; expected value plus 2. Load test first: 0.8 chance no problem found worth minus 2, 0.2 chance problem found and fixed worth minus 7; expected value minus 3. Break-even: test first if the probability of an incident exceeds about 0.34.

## problem_solving/book/deep-thinking.html

Interactive scripts: ../../shared/learning-explorers.js

- 1. svg: Map then trace: a system map of an order pipeline with four entry, state and call types marked, and one request traced through it in five numbered hops from the API to the enriched table.
- 2. svg: Four-day timeline of the investigation. Day 1: problem doc, event_ids differ, consumer ruled out. Day 2: experiment log, wrong turn on app double-submit, stuck note. Day 3: open questions lead to throttling on the same days and the producer resend. Day 4: decision record, fixes, cleanup, journal entry.
- 3. svg: The duplicate mechanism. Attempt 1 sends five records A to E; C is throttled, and A, B, D, E are written with event ids e1, e2, e4, e5. The buggy retry rebuilds all five with new event ids e6 to e10, and all five are written. A, B, D and E now exist twice with different event ids and different sequence numbers, so the consumer's conditional put on event_id cannot catch them.

## problem_solving/book/delivery.html

Interactive scripts: ../../shared/concept-explorers.js

- 1. svg: Feedback loops ordered by how long they take to close, from seconds for the compiler to months for production use. The later a loop closes, the more work has been built on a mistake before anyone finds it.
- 2. svg: Two Kanban boards with the same team and the same throughput of 0.9 stories per day. The left board has ten stories in progress and a lead time of about eleven days. The right board limits work in progress to five and has a lead time of about five and a half days.
- 3. svg: Canary decision flow. Shift a small slice of traffic, observe metrics against a baseline, and check whether the canary is worse than the baseline beyond a threshold. If yes, abort and roll back. If no, check whether the minimum sample has been reached; if not, keep observing; if yes, promote to the next step and repeat until all traffic is on the new version.
- 4. svg: The cone of uncertainty: at the initial concept stage, the actual effort can range from a quarter to four times the estimate. The range narrows at each milestone as decisions are made, reaching a single value only when the software is complete.

## problem_solving/book/dsa-advanced.html

Interactive scripts: ../../shared/algorithm-explorers.js

- 1. svg: Manacher mirror: inside the rightmost palindrome, the radius at i starts from the radius at its mirror 2c minus i
- 2. svg: Trie of he, she, his, hers with failure links: sh to h, she to he, his to s, hers to s
- 3. svg: DFS discovery and low values on two triangles joined by an edge, with a pendant vertex; bridges C to D and F to G; cut vertices C, D and F
- 4. svg: Left: flow after path s-a-b-t is stuck at 1. Right: the residual graph has path s-b-a-t through the reverse edge b to a, giving flow 2

## problem_solving/book/dsa-arrays.html

Interactive scripts: ../../shared/algorithm-explorers.js

- 1. svg: Prefix sums. The array 3, minus 1, 4, 1, minus 5, 9 sits above its prefix array 0, 3, 2, 6, 7, 2, 11. Each prefix sits on the boundary before an array element. The sum of elements 2 to 4 equals P of 5 minus P of 2, which is 2 minus 2, which is 0.
- 2. svg: Left: the heights 1, 8, 6, 2, 5, 4, 8, 3, 7 as bars, with water between walls 1 and 8 shaded, area 49. Right: the triangle of all pairs i less than j. Step 1 measures pair 0,8 and discards the whole row for wall 0. Steps 2 to 8 each measure one pair with left wall 1 and discard the rest of a column. Every pair is measured or discarded after 8 steps.
- 3. svg: A rho-shaped linked list: a tail of a steps from the head to the cycle entry, then a cycle of length c. Slow and fast meet b steps past the entry. The equations on the right show that a equals k times c minus b, so walking a steps from the head and from the meeting point both arrive at the entry.
- 4. svg: Max consecutive ones with at most 2 zeros flipped, on the array 1 1 0 0 1 1 1 0 1. Five states. At R equals 3 the window is 0 to 3 with 2 zeros, best 4. At R equals 6 the window is 0 to 6, best 7. At R equals 7 the window holds 3 zeros and is invalid. After shrinking, L is 3 and the window holds 2 zeros. At R equals 8 the window is 3 to 8, length 6, and best stays 7.

## problem_solving/book/dsa-backtracking.html

Interactive scripts: ../../shared/algorithm-explorers.js

- 1. svg: The subset tree for sorted input 1, 2, 2. Each node is an answer. Two branches are skipped because a sibling at the same depth already branched on the value 2. Six subsets remain.
- 2. svg: The combination sum search tree for candidates 2, 3, 6, 7 and target 7. Ten nodes are explored; two reach remaining zero and are answers, 2 2 3 and 7. Seven dashed red stubs show where the sorted loop breaks because the next candidate exceeds the remaining target.
- 3. svg: Three 4 by 4 grids label every square with its column, its r minus c value and its r plus c value. The queen at row 0 column 1 claims column 1, the diagonal r minus c equals minus 1, and the anti-diagonal r plus c equals 1. A fourth grid shows a full solution with queens in columns 1, 3, 0, 2.
- 4. svg: Eight-bit rows for x equals 88, x minus 1, x and x minus 1, minus x, and x and minus x. Subtracting 1 flips the lowest set bit and every zero below it, so x and x minus 1 clears the lowest set bit. Minus x flips every bit above the lowest set bit, so x and minus x keeps only the lowest set bit.
- 5. svg: Bar charts of the probability of each ordering of A, B, C. The naive shuffle gives 5 of 27 to ACB, BAC and BCA and 4 of 27 to the other three, so no bar sits on the fair line of one sixth. Fisher–Yates gives exactly 1 of 6 to every ordering.

## problem_solving/book/dsa-binary-search.html

Interactive scripts: ../../shared/diagram-explorers.js, ../../shared/algorithm-explorers.js

- 1. svg: The template on a predicate whose first True is at index 5, over indices 0 to 9 plus an end slot. Step 1: lo 0, hi 10, mid 5 is True, so hi becomes 5. Step 2: mid 2 is False, so lo becomes 3. Step 3: mid 4 is False, so lo becomes 5. Done: lo equals hi equals 5. Cells left of lo are known False, cells from hi on are known True.
- 2. svg: The rotated array 4, 5, 6, 7, 0, 1, 2 drawn as bars. A dashed line at the height of the last value, 2. The left run 4, 5, 6, 7 is above it and marked False; the right run 0, 1, 2 is at or below it and marked True. The first True, index 4, is the minimum.
- 3. svg: Binary search on the answer for shipping weights 1 to 10 in 5 days. A number line of capacities from 10 to 55. Capacities below 15 need more than 5 days; 15 and above are feasible. Five probes, in order: 33 feasible, 21 feasible, 15 feasible, 12 too slow, 14 too slow. The answer is 15.
- 4. svg: A is 1, 3, 8, 9, 15 and B is 7, 11, 18, 19, 21, 25, aligned so the cut lines up: A is cut after 4 elements and B after 2. The left half holds 1, 3, 8, 9, 7, 11. Crossing checks: 9 is at most 18 and 11 is at most 15, so the cut is valid. With 11 values the median is the left half's maximum, 11.

## problem_solving/book/dsa-dp.html

Interactive scripts: ../../shared/algorithm-explorers.js

- 1. svg: Left: the recursion tree of f(5) has 15 calls; the subtrees rooted at the second f(3) and the second f(2) repeat work already done. Right: with a memo, the same computation is a chain of 6 states, each pointing to the two before it.
- 2. svg: Patience sorting on 10, 9, 2, 5, 3, 7, 101, 18. One row per element read. Each row shows the tails array after that element: either the element is appended, making a longer subsequence possible, or it replaces the first tail that is greater than or equal to it. The final length is 4.
- 3. svg: The edit distance table for horse to ros. Rows are prefixes of horse, columns are prefixes of ros. Each cell is computed from the cell above, the cell to the left and the diagonal. The bottom-right cell is 3. A shaded path from the top-left to the bottom-right marks one optimal edit script: replace h with r, delete r, delete e.
- 4. svg: Left: if you choose which balloon bursts first, its removal makes its two neighbours adjacent, so the left and right parts interact and are not independent subproblems. Right: if you choose balloon k to burst last inside the open interval between walls i and j, k separates the interval into two independent parts until the end, and when it bursts its neighbours are exactly i and j.
- 5. svg: State machine for stock trading with cooldown. Three states: rest (free to buy), hold (own a share) and sold (sold today). Rest goes to hold by buying, hold goes to sold by selling, sold goes back to rest after one day. Rest and hold can also stay where they are.

## problem_solving/book/dsa-graphs.html

Interactive scripts: ../../shared/algorithm-explorers.js

- 1. svg: Word ladder from hit to cog drawn as BFS levels. Level 0 hit, level 1 hot, level 2 dot and lot, level 3 dog and log, level 4 cog. Edges join words differing by one letter. Edges within a level are never used for shortest paths.
- 2. svg: A three by three grid of oranges. The rotten orange in the top-left corner is minute 0. Each cell shows the minute it rots. The last orange, in the bottom-right corner, rots at minute 4. Two cells are empty.
- 3. svg: A directed graph mid-way through DFS. A, B and C are grey: they form the current path. D is black: finished. The edge from C back to B points to a grey node, which is a back edge and proves a cycle. The edge from A to D points to a black node and is not a cycle.
- 4. svg: Three nodes A, B and C. A to B costs 1, A to C costs 2, C to B costs minus 2. Dijkstra settles B at distance 1 before it processes C, then ignores the cheaper route through C. The true distance to B is 0.
- 5. svg: Six services arranged in four deployment waves by Kahn's algorithm. Config and db have in-degree 0 and go first. Auth goes second. Payments and orders go third. Gateway goes last. The total in-degree falls from 7 to 4 to 2 to 0.
- 6. svg: Path compression. Before: node 1 points to 2, 2 to 3, 3 to the root 4, and 5 points to 4. After find of 1, nodes 1, 2 and 3 all point directly to the root 4.

## problem_solving/book/dsa-greedy.html

Interactive scripts: ../../shared/algorithm-explorers.js

- 1. svg: Exchange argument for interval scheduling: replacing the optimal schedule's first meeting with the earliest-finishing meeting keeps the schedule valid and the same size, because the greedy meeting ends no later.
- 2. svg: Earliest-finish greedy on eight intervals sorted by end time: it takes B, D and G and skips the rest because each skipped interval starts before the room is free.
- 3. svg: Jump Game II as breadth-first search in layers: layer 0 is index 0, layer 1 is indices 1 and 2, layer 2 is indices 3 and 4, so the answer is 2 jumps.
- 4. svg: Running fuel total starting from station 0 for diffs -2, -2, -2, 3, 3. It falls to -6 after station 2, its lowest point, then rises back to 0. Starting at station 3, right after the lowest point, keeps every partial sum non-negative.
- 5. svg: Huffman tree for frequencies a 45, b 13, c 12, d 16, e 9, f 5. The two rarest symbols f and e are merged first and end up deepest; a, the most common, gets a one-bit code. Total cost 224 bits.

## problem_solving/book/dsa-heaps.html

Interactive scripts: ../../shared/algorithm-explorers.js

- 1. svg: A min-heap of eight values drawn as a tree and as an array. Level order of the tree is exactly the array order. Index i has children 2i+1 and 2i+2 and parent (i-1)//2.
- 2. svg: Three sorted lists with their current heads highlighted. The heap holds exactly one head per list. Popping the heap's minimum appends it to the output and pushes the next item from the same list.
- 3. svg: Seen values in sorted order, split into a lower half held in a max-heap and an upper half held in a min-heap. The median is read from the two tops. After adding 6, the halves rebalance and the median becomes 5.5.
- 4. svg: Five meetings drawn as bars on a time axis from 0 to 12, and below them a step chart of rooms in use. The count rises by one at each start and falls by one at each end. It peaks at 3, so 3 rooms are needed. At time 5, one meeting ends and another starts; processing the end first keeps the count at 2.
- 5. svg: A hashed timing wheel with 8 slots drawn as a row. The cursor is at slot 2. Timers are stored in the slot where they will fire with a count of remaining full rotations. A timer 3 ticks ahead and one 11 ticks ahead share slot 5, with rounds 0 and 1.

## problem_solving/book/dsa-ladder.html

Interactive scripts: ../../shared/learning-explorers.js

- No SVG/canvas/image elements. Inspect prose and code diagrams separately.

## problem_solving/book/dsa-ranges.html

Interactive scripts: ../../shared/algorithm-explorers.js

- 1. svg: Decision tree for range queries. First question: do values change between queries? If no, ask what the operation is: invertible like sum or xor leads to prefix sums with O(1) queries; idempotent like min, max or gcd leads to a sparse table with O(1) queries; neither, like distinct count or mode, leads to Mo's algorithm offline or a merge sort tree. If yes, ask what changes: point updates with sums lead to a Fenwick tree; point updates with any associative operation lead to a segment tree; range updates lead to a lazy segment tree. A separate strip: if queries only slide forward as a window, use a monotonic deque for min or max, or a two-stack queue for any associative operation.
- 2. svg: Array 5, 2, 8, 6, 3, 7, 9, 4, 1, 6 with the query range indices 1 to 7 highlighted. Two blocks of length 4 cover it: indices 1 to 4 with minimum 2 and sum 19, and indices 4 to 7 with minimum 3 and sum 23. They overlap at index 4, value 3. The minimum min(2, 3) = 2 is correct; the sum 19 + 23 = 42 is wrong because the true sum is 39 and index 4 is counted twice.
- 3. svg: Segment tree over 1, 2, 3, 4, 5, 6, 7, 8 after adding 5 to indices 2 through 7. Nodes [2,3] and [4,7] are fully covered, so their sums become 17 and 46 and each carries a lazy tag of plus 5; the update stops there. Their ancestors [0,3] and the root are recomputed to 20 and 66. Everything below the tagged nodes is stale: [4,5] still says 11, [6,7] still says 15, and leaves 3 through 8 are unchanged until a later operation pushes the tag down.
- 4. svg: A sliding window 12, 18, 30, 10, 15 stored as two stacks. The outbox holds the older items 12, 18, 30 with 12 on top; each entry stores the gcd of itself and everything below it: 30 stores 30, 18 stores 6, 12 stores 6. The inbox holds the newer items 10 and 15 with 15 on top; 10 stores 10 and 15 stores gcd 5. Pops take 12 from the outbox top; pushes go onto the inbox top. When the outbox is empty, the inbox is poured into it, reversing its order. The window gcd is gcd of the two top aggregates, gcd(6, 5) = 1.

## problem_solving/book/dsa-reading.html

Interactive scripts: assets/viz-dsa-reading.js

- 1. svg: Bar chart of the number of steps each complexity class needs at the chosen input size, on a logarithmic scale, with a dashed line marking the one-second budget. Bars within budget are highlighted, bars beyond it are marked too slow.
- 2. svg: Decision map from the problem statement to a pattern. Seven questions: is it about a contiguous range; about the nearest neighbour by value or nesting; is the input sorted or sortable; is it phrased as is x enough with an answer that flips once; are items linked by edges; is it best or count over many choices; or a special shape. Each question branches to two to four cues, each with the pattern to try first.
- 3. svg: The five-minute protocol as six boxes in a row: restate and set a complexity target, write two examples of your own, state the brute force and its cost, name the bottleneck and map it through a cue to a pattern, plan with an invariant and edge cases, then say the plan and code. A return arrow goes from plan back to bottleneck when the pattern's property fails.
- 4. svg: Recursion tree for merge sort. The root does n work, two children do n over 2 each, four grandchildren n over 4 each, eight great-grandchildren n over 8 each, down to n leaves of size 1. Every level sums to n, and there are log base 2 of n levels, so the total is n log n.
- 5. svg: A stress test: a generator produces a tiny random input, which goes to both the brute force and your solution. A compare step checks their outputs. If they agree, loop back to the generator with sizes growing slowly. If they differ, print the case, fix the bug and keep the case as a unit test.

## problem_solving/book/dsa-stacks.html

Interactive scripts: ../../shared/algorithm-explorers.js

- 1. svg: A queue built from two stacks. Push adds to the top of the inbox, which holds 4, 5, 6. Pop takes from the top of the outbox, which holds 3, 2, 1 with 1 on top, so pop returns 1, the oldest. Only when the outbox is empty, the whole inbox is poured across, which reverses its order.
- 2. svg: Daily temperatures 73, 74, 75, 71, 69, 72, 76, 73. Three stack snapshots. At index 4, 69 arrives and is pushed onto 75 and 71. At index 5, 72 arrives, pops 69 giving answer 1 for index 4, pops 71 giving answer 2 for index 3, then is pushed onto 75. At index 6, 76 arrives, pops 72 giving answer 1 for index 5, pops 75 giving answer 4 for index 2, and is pushed onto the empty stack.
- 3. svg: Histogram 2, 1, 5, 6, 2, 3 with the best rectangle, height 5 across bars 2 and 3, area 10, shaded. A table of steps: at i 1, bar 0 is popped with area 2. At i 4, height 2 arrives and pops bar 3 for area 6 and bar 2 for area 10, leaving stack 1, 4. At the sentinel, bars 5, 4 and 1 are popped for areas 3, 8 and 6.
- 4. svg: Sliding window maximum on 5, 3, 4, 1, 2, 0 with k equal to 3. At i 2 the deque holds 5 and 4, because 4 evicted 3 from the back; max 5. At i 3, index 0 expires from the front; the deque holds 4 and 1; max 4. At i 4, 2 evicts 1 from the back; deque 4 and 2; max 4. At i 5, index 2 expires; deque 2 and 0; max 2.

## problem_solving/book/dsa-strings.html

Interactive scripts: ../../shared/algorithm-explorers.js

- 1. svg: Sliding a window of length 3 over cbaebabacd looking for anagrams of abc. At right equals 2 the window cba is balanced, off is 0, match at 0. At right equals 3 the window bae has e extra and c missing, off is 2. At right equals 8 the window bac is balanced again, match at 6.
- 2. svg: Expanding around a centre. For racecar, centred on e, the palindrome grows e, cec, aceca, racecar. For cabbad, centred between the two b's, it grows bb, abba, then stops because c and d differ.
- 3. svg: The prefix function of ababaca is 0 0 1 2 3 0 1. Searching abababaca, the first alignment matches ababa then fails on c versus b; KMP keeps the border aba, realigns the pattern at 2, and continues from the same text position without re-reading text.
- 4. svg: Parse tree for 2 + 3 * (4 - 1). The plus is at the root because expr builds it last; the times is built by term; the parenthesised minus is reached through factor calling expr again. The value is 11.

## problem_solving/book/dsa-trees.html

Interactive scripts: ../../shared/algorithm-explorers.js

- 1. svg: A ten-node tree. Each node returns its height to its parent. The longest path, six edges, bends at node 2, not at the root. At the root, left height plus right height is only five.
- 2. svg: The same five-node tree shown four times, with the visit order of each node under it for preorder, inorder, postorder and level order.
- 3. svg: A five-node tree that passes a children-only check but is not a BST. Node 3 is a left child of 6, which is fine locally, but it sits in the right subtree of 5, so it must be greater than 5. The allowed range for each node is shown beside it.
- 4. svg: A trie storing car, cat, cart, do and dog. Shared prefixes share nodes. Highlighted nodes mark where a word ends. The node for the prefix ca caches its three smallest completions for autocomplete.
- 5. svg: A Fenwick tree over eight positions. Each tree cell covers a block ending at its index whose length is its lowest set bit. The prefix sum up to 7 adds tree cells 7, 6 and 4, found by removing the lowest set bit each step.

## problem_solving/book/fallacies.html

Interactive scripts: ../../shared/learning-explorers.js

- No SVG/canvas/image elements. Inspect prose and code diagrams separately.

## problem_solving/book/fermi.html

Interactive scripts: ../../shared/learning-explorers.js

- 1. svg: Decomposition tree for the number of piano tuners in Chicago. Tuners equals tunings needed per year divided by tunings one tuner can do per year. Tunings needed equals pianos times tunings per piano. Pianos equals households times the fraction with a piano. Households equals people divided by people per household. Tuner capacity equals tunings per day times working days.
- 2. svg: Error bars on a logarithmic scale. One factor known to within 2 times either way. Six such factors multiplied: the median error of the product is about 2 times, 90 percent of products are within about 5 times, and the worst case is 64 times.

## problem_solving/book/incidents.html

Interactive scripts: ../../shared/learning-explorers.js

- 1. svg: The OODA loop applied to an incident: observe the metrics, orient by comparing them with what changed and how the system works, decide on the safest reversible action, act and announce it, then observe the result.
- 2. svg: Timeline of the incident. Iterator age rises linearly from the v57 deploy at 14:02, crosses the five-minute alarm threshold around 14:15, peaks at about 10.8 minutes when the rollback completes at 14:29, then falls to zero by about 14:51. The incident is declared resolved at 15:10.
- 3. svg: Swiss cheese model of the worked incident: the v57 change passed through holes in four defences, code review, the staging test, the deployment strategy and alerting, and reached the client as an eleven-minute delay.

## problem_solving/book/index.html

Interactive scripts: none

- No SVG/canvas/image elements. Inspect prose and code diagrams separately.

## problem_solving/book/live-thinking.html

Interactive scripts: ../../shared/learning-explorers.js

- 1. svg: The 4-box note: Facts feed Hypotheses, Hypotheses are split by Tests, Tests become Actions with owners, and the results of actions come back as new Facts. Example content is from a slow search API call.
- 2. svg: The answer shape: four blocks in order, Answer, Reason, Evidence, Next step, each with an example from the slow search API. You can stop after any block once the listener has what they need.

## problem_solving/book/lld.html

Interactive scripts: ../../shared/learning-explorers.js

- 1. svg: Class diagram. ParkingLot has many Spots, issues Tickets, and uses an AllocationStrategy and a PricingStrategy. NearestFirst and HighestFloorFirst implement AllocationStrategy; HourlyPricing implements PricingStrategy.
- 2. svg: LRU cache structure. A hash map points each key to a node in a doubly linked list ordered from most recent (after the head sentinel) to least recent (before the tail sentinel). A min-heap orders entries by expiry time; stale heap entries are skipped.
- 3. svg: Class diagram. A factory function create returns a RateLimiter. FixedWindow, SlidingWindowLog and TokenBucket implement the RateLimiter interface.
- 4. svg: Class diagram. ExpenseBook holds net balances and uses a SplitStrategy; EqualSplit, ExactSplit and PercentSplit implement it. settleUp uses a greedy algorithm over balances.
- 5. svg: After SET a 10, BEGIN, SET a 20, SET b 5, BEGIN, DELETE a: the live map holds b = 5 and no a. The top undo log remembers a was 20; the level-1 log remembers a was 10 and b was missing.

## problem_solving/book/math-calculus.html

Interactive scripts: assets/viz-math-calculus.js, ../../shared/algorithm-explorers.js

- 1. svg: A curve with a draggable point, a secant line through the point and a second point h further along, and the dashed tangent line at the point.
- 2. svg: Contour map of a loss surface with the path taken by gradient descent from a draggable start point.
- 3. svg: Computation graph for one sigmoid neuron with squared loss: inputs x, w and b feed z equals w x plus b, then a equals sigma of z, then L equals a minus y squared. Forward values are written above the arrows and gradients flowing backwards are written below.

## problem_solving/book/math-counting.html

Interactive scripts: assets/viz-math-counting.js

- 1. svg: A decision tree: 3 shirt branches, each splitting into 2 trouser branches, gives 6 leaves, so 3 times 2 outfits
- 2. svg: Pascal's triangle; click a cell to highlight its two parents and see C(n,k) computed from them
- 3. svg: A grid with one random monotone path and the total number of paths C(m+n, n); with the diagonal rule, the Catalan count
- 4. svg: Seven stars and two bars in a row: two stars, a bar, three stars, a bar, two stars, meaning A gets 2, B gets 3, C gets 2
- 5. svg: Venn diagram: set A of even numbers and set B of multiples of 3 overlap in the number 6; size of the union is the sum of sizes minus the overlap

## problem_solving/book/math-linear-algebra.html

Interactive scripts: assets/viz-math-linear-algebra.js

- 1. svg: Two draggable arrows a and b from the origin, the angle between them, and the projection of a onto the line through b.
- 2. svg: The plane before and after a 2 by 2 matrix: the faint grid is the original, the darker grid is transformed, the shaded parallelogram is where the unit square lands, and dashed lines mark eigen-directions.

## problem_solving/book/math-prob.html

Interactive scripts: ../../shared/concept-explorers.js

- 1. svg: Of 10,000 deploys, 100 are bad and 9,900 good. 95 bad deploys alert and 5 do not. 495 good deploys alert falsely and 9,405 do not. Of 590 alerts, only 95 are real: 16 percent.
- 2. svg: Series: a request through auth, orders and payments, each 99.9 percent, has availability 0.999 cubed, 99.70 percent. Parallel: two replicas at 99 percent behind a split, either one enough, give 1 minus 0.01 squared, 99.99 percent, if failures are independent.
- 3. svg: Bar chart of the share of servers by load after 100,000 requests to 100,000 servers. One random choice: 36.8 percent empty, 36.8 percent with one, 18.3 with two, 6.2 with three, and a tail out to 7 or 8. Two choices: 23.8 percent empty, 53.3 percent with one, 22.0 with two, 0.9 with three, maximum 3 or 4.

## problem_solving/book/math-probability.html

Interactive scripts: assets/viz-math-probability.js, ../../shared/concept-explorers.js

- 1. svg: Left: 100 people with regions for cough (20) and flu (25) overlapping in 15. Right: after learning someone has flu, only the 25 flu cases remain, 15 of whom cough, so P(cough given flu) is 15 over 25
- 2. svg: A unit square split vertically by the prior into sick and healthy strips; the top of each strip is shaded for positive tests; the posterior is the shaded sick area divided by all shaded area
- 3. svg: Probability mass function bars or density curve for the chosen distribution, with the mean marked

## problem_solving/book/math-statistics.html

Interactive scripts: assets/viz-math-statistics.js, ../../shared/concept-explorers.js

- 1. svg: Histogram of a right-skewed latency distribution: the peak is near 70 ms, the median at 100 ms, the mean at 120 ms, and the p99 at about 404 ms, far out in the long right tail.
- 2. svg: Left: the source distribution. Right: histogram of 1,000 sample means of size n, with the normal curve predicted by the central limit theorem overlaid.
- 3. svg: One hundred confidence intervals drawn as vertical bars around a horizontal line at the true mean; intervals that miss the true mean are highlighted.
- 4. svg: Scatter plot with a least-squares line, vertical residual segments from each point to the line, and squares whose areas are the squared errors. Points can be dragged or added by clicking.

## problem_solving/book/method.html

Interactive scripts: ../../shared/learning-explorers.js

- 1. svg: The SOLVED loop: six steps in order, each producing an output for the next. Examine sends you back to Venture when a counterexample appears, or back to Organise when the model itself was wrong. Being stuck anywhere sends you back to State.

## problem_solving/book/moves-proof.html

Interactive scripts: ../../shared/concept-explorers.js, ../../shared/learning-explorers.js, ../../shared/algorithm-explorers.js

- 1. svg: Dutch national flag invariant: the array is split into four regions, all zeros, all ones, not yet inspected, and all twos, marked by pointers lo, mid and hi. Below, a trace on the array 1, 2, 0 shows that after swapping a 2 to the end, mid must not move because the value that arrives is uninspected.
- 2. svg: Container with most water on heights 1, 8, 6, 2, 5, 4, 8, 3, 7. Left: the first step uses the outermost lines 0 and 8; line 0 is shorter, so every container using it with a closer partner is narrower and no taller; line 0 is discarded. Right: the best container uses lines 1 and 8, area 7 times 7 equals 49.
- 3. svg: Left: three threads form a wait-for cycle, T1 waits for T2, T2 for T3, T3 for T1, which is a deadlock. Right: locks A, B, C ranked in order; T1 holds A and takes B, T2 holds B and takes C, both moving to higher rank; T3 holding C and wanting A would go backwards and is forbidden by the order, so no cycle can close.
- 4. svg: Five replicas n1 to n5. A write quorum of three, n1 to n3, holds the new version v2. A read quorum of three, n3 to n5, overlaps the write quorum at n3, so the read sees v2. The overlap is at least W plus R minus N, which is 1.
- 5. svg: An 8 by 8 chessboard with two opposite corners removed. Both removed corners are dark, leaving 30 dark and 32 light squares. Each domino covers one dark and one light square, so 31 dominoes would need 31 of each: impossible.

## problem_solving/book/moves-search.html

Interactive scripts: ../../shared/learning-explorers.js, ../../shared/algorithm-explorers.js

- 1. svg: Forward from (1,1) the moves branch into a binary tree that doubles each level. Backward from the target (5,8) each point has exactly one parent, giving a single chain (5,8), (5,3), (2,3), (2,1), (1,1).
- 2. svg: Five meetings A to E drawn as bars on a timeline from 0 to 11. Below, each start is a +1 event and each end a −1 event. At the bottom, the running sum of events is a step chart whose peak of 3, between times 3 and 4, is the number of rooms needed.
- 3. svg: A 3 by 5 grid with people at row 0 column 0, row 0 column 4, and row 2 column 2, and the meeting point M at row 0 column 2. The problem splits into a column problem with values 0, 2, 4 whose median is 2, and a row problem with values 0, 0, 2 whose median is 0. Costs 4 and 2 add to 6.
- 4. svg: Capacities 12 to 18 for weights 1 to 10 and 5 days. 12, 13 and 14 fail; 15 and above succeed. The answer is the first success, 15.
- 5. svg: A batch of 8 records r1 to r8 fails because r6 is poison. Lambda splits it into r1–r4, which succeeds, and r5–r8, which fails. r5–r8 splits into r5–r6, which fails, and r7–r8, which succeeds. r5–r6 splits into r5, which succeeds, and r6, which fails and is isolated for the on-failure destination.

## problem_solving/book/patterns-code.html

Interactive scripts: ../../shared/concept-explorers.js

- 1. svg: A decorator chain. The caller calls rate on Caching, which calls rate on Retrying, which calls the remote API. Results flow back along the same chain. Below, the same shape in java.io: BufferedReader wraps InputStreamReader, which wraps GZIPInputStream, which wraps ByteArrayInputStream.
- 2. svg: Order lifecycle. CREATED goes to PAID on pay, PAID to SHIPPED on ship, SHIPPED to DELIVERED on deliver. CREATED goes to CANCELLED on cancel. PAID goes to REFUNDED on cancel. Cancel from SHIPPED is rejected and leaves the state unchanged. DELIVERED, CANCELLED and REFUNDED are terminal.
- 3. svg: Strategy versus State. Left: a caller chooses a ranking strategy and passes it to the search service, which uses exactly one; strategies do not reference each other. Right: an Order delegates to its current state; states are linked by transitions, so the states themselves decide what comes next.
- 4. svg: A middleware chain. The request passes through timing, auth and validate before reaching create_payment. Each link calls next. Responses return back through the same links. Auth short-circuits with a 401 when the token is missing, so validate and the endpoint never run.

## problem_solving/book/patterns-resilience.html

Interactive scripts: ../../shared/concept-explorers.js

- 1. svg: Two timeout configurations on a 0 to 30 second axis. Inverted: the app gives up at 10 s, API Gateway at 29 s, Lambda runs to 60 s, and the HTTP call has no limit, so everything after 10 s is wasted. Shrinking budget: app 10 s, Lambda 9 s, handler deadline 8 s, and two payment attempts of 2 s each with a short backoff, all inside the deadline.
- 2. svg: Circuit breaker state machine. Closed goes to Open when the failure rate over the window crosses the threshold. Open goes to Half-open when the cool-down elapses. Half-open goes to Closed when trial calls succeed, and back to Open if any trial fails.
- 3. svg: Top: dual write. The service commits the order to the database, then publishes the event to the broker; a crash between the two loses the event. Bottom: transactional outbox. The service writes the order and an outbox row in one transaction. A relay reads unsent outbox rows, publishes them to the broker and marks them sent. Consumers receive at-least-once and deduplicate by event ID.
- 4. svg: Top: a saga's forward steps reserve stock, charge card and book courier. Booking fails, so compensations run in reverse: refund card, then release stock. Bottom left: orchestration, where one orchestrator sends commands to each service. Bottom right: choreography, where each service reacts to the previous service's event.

## problem_solving/book/perf-sql.html

Interactive scripts: ../../shared/concept-explorers.js

- 1. svg: Investigation flow. A symptom leads to RED metrics on the service, then to a latency breakdown that asks where the time goes. Three branches: running on CPU leads to a profiler and flame graph; waiting on the database leads to EXPLAIN, query counts and locks; waiting for a resource leads to the USE method on pools, threads and GC. All branches merge into a one-sentence hypothesis, the cheapest test that could kill it, then changing one thing and verifying on the same percentile and load. If not fixed or the bottleneck moved, measure again.
- 2. svg: A flame graph of 100 wall-clock samples from one request thread. The bottom frame, handle, spans 100 percent. Above it, AuthFilter.check takes 10 percent and OrderResource.list 90 percent. Above OrderResource.list, Json.write takes 22 percent and OrderService.list 66 percent, leaving a 2 percent gap of self time. Above OrderService.list, Mapper.toDto takes 8 percent and Session.load 58 percent. Above Session.load, Hibernate.hydrate takes 6 percent and Jdbc.execute 52 percent, with Socket.read on top at 52 percent: the widest top edge.
- 3. svg: The plan as a tree. The root, Nested Loop, estimated 10 rows and produced 4,980 in 412 milliseconds. Its outer child, a sequential scan on orders run once, estimated 10 rows, produced 4,980, removed 995,020 rows by filter and took 382 milliseconds. Its inner child, an index scan on the customer primary key, returned one row per loop and ran 4,980 times, about 25 milliseconds in total. Rows flow upward. The lowest node where the estimate and the actual diverge is the sequential scan.
- 4. svg: Two sequence diagrams. Left: lazy loading. The application sends SELECT orders, then one SELECT for items per order, order 1, order 2, then 47 more, then order 50: 51 round trips, about 51 milliseconds at 1 millisecond each before the database does real work. Right: one query with a join fetch returns orders and items in one result: one round trip.
- 5. svg: Trace waterfall of one slow request, 2,380 milliseconds in total. The auth filter takes 6 milliseconds. Inside the transactional method, the UPDATE of customer last_seen_at takes 2,140 milliseconds, almost all of it waiting for another request's row lock. Then SELECT orders takes 28 milliseconds, the POST to the pricing service 168 milliseconds, and COMMIT 16 milliseconds; during these roughly 220 milliseconds this request holds the row lock itself while the next request waits. Serialising JSON takes 8 milliseconds.

## problem_solving/book/plan.html

Interactive scripts: ../../shared/learning-explorers.js

- 1. svg: Four phases left to right: foundations, training grounds, real life, communication. Each arrow between phases is a pass gate. A return arc from communication goes back to training grounds for the next, deeper cycle. A band above all four says communication reps and the journal run through every phase.
- 2. svg: Stacked bar chart of a training-season week. Monday to Thursday 75 minutes each, Friday 60, Saturday 180, Sunday rest. Practice dominates: 320 of 540 minutes. Reading is 95 minutes, review 85, apply 40.

## problem_solving/book/practice-gym.html

Interactive scripts: ../../shared/learning-explorers.js

- No SVG/canvas/image elements. Inspect prose and code diagrams separately.

## problem_solving/book/puzzles-games.html

Interactive scripts: ../../shared/learning-explorers.js

- 1. svg: Piles from 0 to 16 sticks, labelled P or N for the game where you take 1 to 3. The P-positions are 0, 4, 8, 12 and 16, the multiples of 4. From each N-position an arrow shows the move to the P-position below it, for example from 7 take 3 to reach 4.
- 2. svg: Probability tree for Monty Hall. Your first pick is the car with probability one third, in which case switching loses. Your first pick is a goat with probability two thirds, in which case the host must reveal the other goat and switching wins.
- 3. svg: A one-hour timeline with buses arriving in bunches: gaps alternate between 2 and 18 minutes, averaging 10. Riders arriving at random land in an 18-minute gap 90 percent of the time and wait 9 minutes on average there, so the average wait is 8.2 minutes, not 5.
- 4. svg: Eight boxes whose contents form two cycles. Box 1 holds 4, box 4 holds 7, box 7 holds 2, box 2 holds 6, box 6 holds 1: a cycle of length 5. Box 3 holds 8, box 8 holds 5, box 5 holds 3: a cycle of length 3. With 4 tries each, the five prisoners on the long cycle fail and the three on the short cycle succeed.

## problem_solving/book/puzzles-logic.html

Interactive scripts: ../../shared/learning-explorers.js

- 1. svg: Decision tree for the 12-coin puzzle. The first weighing, coins 1 to 4 against 5 to 8, splits 24 cases into three branches of 8. The second weighing splits each branch of 8 into groups of 3, 3 and 2. Every group of at most 3 can be finished by one more weighing.
- 2. svg: The eight states of the optimal wolf-goat-cabbage solution, from all four on the near bank to all four on the far bank. The fourth crossing, bringing the goat back, is highlighted as the step most people miss.
- 3. svg: Nested imagined worlds for three blue-eyed islanders A, B and C. In the real world all three are blue. A imagines a world where A is not blue; inside it B imagines a world where B is not blue either; inside that, C would see nobody blue and would leave on night 1. Each quiet night deletes one level of imagined world, and on night 3 all three leave.
- 4. svg: Non-adaptive group testing for 8 services with 3 probes. Each service is included in the probes that match the 1 bits of its number. If service 5 is faulty, probes 1 and 3 fail and probe 2 passes, which reads as binary 101, which is 5. Adaptive bisection also needs 3 tests, but runs them one after another.

## problem_solving/book/resources.html

Interactive scripts: none

- No SVG/canvas/image elements. Inspect prose and code diagrams separately.

## problem_solving/book/review.html

Interactive scripts: none

- No SVG/canvas/image elements. Inspect prose and code diagrams separately.

## problem_solving/book/start.html

Interactive scripts: ../../shared/learning-explorers.js

- 1. svg: Map of the guide. Top tier: the method, made of the SOLVED loop, thinking moves, and thinking traps with fallacies. It feeds the training grounds: DSA, concurrency, systems, CS foundations, design and puzzles. Those feed real life: live calls, deep thinking with AI agents, decisions, and production work (debugging, performance, incidents, delivery). Real life feeds communication (with vocabulary and conversation drills) and career. Train the brain, with the practice gym, the Anki deck and the review page, and unknown unknowns run alongside every tier.

## problem_solving/book/sys-aws.html

Interactive scripts: ../../shared/learning-explorers.js

- 1. svg: Producers write to a Kinesis stream made of shards. An event source mapping polls each shard, batches records, applies filters, retries and bisects failures, then invokes a Lambda alias. The function writes to a DynamoDB table split into partitions. Failed batches leave as metadata to an on-failure destination. CloudWatch observes every hop. Eight numbered markers show where each failure mode enters.
- 2. svg: Three IteratorAge lines over sixty minutes. A slope of 1 means the consumer has stopped. A slope of 0.3 means it processes 70 percent of arrivals. A negative slope means it is catching up.
- 3. svg: A batch of eight records with record 6 poisoned. The whole batch fails. Bisect splits it into records 1 to 4, which succeed, and 5 to 8, which fail. 5 to 8 splits into 5 and 6, which fail, and 7 and 8, which succeed. 5 and 6 split into 5, which succeeds, and 6, which fails until retries run out and goes to the on-failure destination. Record 5 ran four times, records 1 to 4 twice.

## problem_solving/book/sys-design-method.html

Interactive scripts: ../../shared/concept-explorers.js

- 1. svg: SOLVED applied to system design, with the output of each step and a rough time budget for a 45-minute interview. Most of the time goes to requirements, model and the hard part. Examine sends you back to Venture when a bottleneck appears, or to State when a requirement was wrong.
- 2. svg: URL shortener. The write path: client to API servers, each of which leases a range of IDs from a counter row, permutes and base62-encodes them, and writes the code to the key-value store. The read path: client to API, which checks the cache first, falls back to the key-value store on a miss, fills the cache, and returns a 302 redirect.
- 3. svg: Two rate limiter designs. Option A: every API server calls a central Redis store per request; it is exact but adds a network hop and makes Redis critical. Option B: each server keeps local token buckets and synchronises usage periodically; it adds no latency but can overshoot between syncs.
- 4. svg: Three feed designs. Push: a post is copied into every follower's timeline at write time, so reads are one lookup but a celebrity post means millions of writes. Pull: posts are stored once and merged at read time, so writes are cheap but every read fetches from every followee. Hybrid: normal authors are pushed, celebrities are pulled and merged at read time.

## problem_solving/book/sys-distributed.html

Interactive scripts: ../../shared/concept-explorers.js

- 1. svg: Sequence diagram. The client sends a charge request to the payments API, which charges the card network and receives approval. The 200 OK reply is lost on the way back. The client's 2-second timeout fires. From the client's side, a lost request, a lost reply and a slow server all look identical.
- 2. svg: Five replicas n1 to n5. The write quorum is n1, n2 and n3. The read quorum is n3, n4 and n5. They overlap at n3, which holds the latest write, so the read sees it. With N equals 5 and R plus W equals 6, any read set must overlap any write set.
- 3. svg: Raft logs on five servers. Each cell is a log entry labelled with its term. The leader S1 in term 3 has entries 1 to 6. S2 and S3 have acknowledged entry 6. S4 is slow and has up to entry 5. S5 is partitioned and has up to entry 3. Entry 6 is on 3 of 5 servers, a majority, so it is committed.
- 4. svg: Timeline with four lanes: client 1, lock service, client 2 and storage. Client 1 gets a lease with token 34, then pauses for 15 seconds. The lease expires at 10 seconds. Client 2 acquires the lock with token 35 and writes to storage, which records 35. Client 1 wakes up and writes with token 34. Storage rejects it because 34 is less than 35. Without the token check, client 1's stale write would silently win.

## problem_solving/book/sys-napkin.html

Interactive scripts: assets/viz-sys-napkin.js, ../../shared/learning-explorers.js

- 1. svg: Latency ladder on a log scale from 1 nanosecond to 1 second. L1 cache about 1 ns, mutex 20 ns, DRAM 100 ns, context switch a few microseconds, NVMe random read tens of microseconds, same-AZ round trip 0.1 to 0.5 ms, cross-AZ about 1 ms, DynamoDB GetItem single-digit ms, disk seek 10 ms, Mumbai to North Virginia round trip about 200 ms.
- 2. svg: Little's Law: 5,000 requests per second arrive at a system, each spends 200 milliseconds inside, so on average 1,000 requests are inside at any moment, and 5,000 per second leave.
- 3. svg: Chart of response time divided by service time against utilisation for a single server with random arrivals, drawn to scale. The curve is flat until about 60 percent, reaches 5 times at 80 percent, 10 times at 90 percent and 20 times at 95 percent, and goes to infinity at 100 percent. A strip below shows the busy and idle fractions of the server.
- 4. svg: Chart of the fraction of user requests that hit at least one slow server, against fan-out N. When each server is slow 1 percent of the time the curve rises steeply: about 9.6 percent at N equals 10, 39 percent at 50, 63 percent at 100 and 87 percent at 200. A second line shows hedged requests, about 1 percent at N equals 100.
- 5. svg: Throughput against number of nodes for three models. Ideal linear scaling goes off the chart. Amdahl's Law with 5 percent contention flattens towards a ceiling of 20 times. The Universal Scalability Law curve rises, peaks around 31 nodes and then falls.
- 6. svg: A tree showing retry amplification. One client request becomes up to 3 attempts at the API tier, up to 9 calls to the service, and up to 27 calls to the database.
- 7. svg: Three states. Stable moves to vulnerable as load grows, and back as load falls. Vulnerable moves to metastable on a trigger. Metastable has a self-sustaining loop of retries and cache misses. The only path from metastable back to stable is cutting load hard.

## problem_solving/book/sys-structures.html

Interactive scripts: assets/viz-sys-structures.js, ../../shared/concept-explorers.js

- 1. svg: Side-by-side write paths. B-tree: a write is appended to the WAL, then the tree is walked from root to a leaf page, which is modified in place and later rewritten as a whole page at a random location. LSM tree: a write is appended to the WAL and inserted into an in-memory sorted memtable; full memtables are flushed sequentially as immutable SSTables at level 0, and compaction merges them into larger sorted runs at levels 1 and 2.
- 2. svg: A B+ tree. The root holds only the separator key 40. Its left child holds separator 20 and points to leaves [5, 10] and [20, 30]; its right child holds separators 60 and 80 and points to leaves [40, 50], [60, 70] and [80, 90]. Leaves hold every key plus the row or a pointer to it, and each leaf links to the next. A range query for keys between 25 and 65 descends root, left child, leaf [20, 30], then follows the leaf links through [40, 50] to [60, 70] and stops at 70.
- 3. svg: A 16-bit Bloom filter with k equals 3. Adding cat sets bits 1, 5 and 11. Adding dog sets bits 3, 5 and 14. Querying fox checks bits 1, 11 and 14, all set, so the answer is probably yes, a false positive. Querying emu checks bits 3, 8 and 14; bit 8 is zero, so emu is definitely not present.
- 4. svg: False-positive rate on a logarithmic scale against the number of hash functions, for a fixed budget of bits per item. The curve falls, reaches a minimum where k equals m over n times the natural log of 2, and rises again. A grid of 100 squares alongside shows what fraction of the bit array is set.
- 5. svg: HyperLogLog update. The item's 64-bit hash begins 1011, which selects register 11. The remaining bits begin 0001, three zeros then a one, so the rank is 4. Register 11 held 3 and is updated to the maximum, 4. The estimate combines all registers with a harmonic mean. Redis uses 16,384 six-bit registers, 12 KB, with 0.81 percent standard error.
- 6. svg: Two hash rings. Left: nodes A, B and C each own three virtual nodes, nine slices in all. Keys k1 and k2 both fall in the slice ending at B1, so B owns both. Right: node D is added with three virtual nodes. D takes three slices, one from a neighbour at each of its points. k1 now falls in D1's slice and moves to D; k2 stays on B. All other slices are unchanged.
- 7. svg: Snowflake 64-bit ID layout: 1 sign bit, 41 bits of millisecond timestamp, 10 bits of machine ID, 12 bits of sequence. 41 bits of milliseconds last about 69 years; 10 bits allow 1,024 machines; 12 bits allow 4,096 IDs per millisecond per machine.

## problem_solving/book/traps.html

Interactive scripts: ../../shared/concept-explorers.js

- 1. svg: Map of thinking traps by SOLVED step. State: XY problem, easy proxy. Organise: WYSIATI, functional fixedness. Look: availability, streetlight, survivorship. Venture: anchoring, Einstellung, sunk cost. Examine: confirmation, motivated reasoning, premature closure, base-rate neglect, overconfidence, Dunning–Kruger. Deliver: curse of knowledge, illusion of depth, planning fallacy, HiPPO, groupthink. After the outcome: hindsight and outcome bias. Stress makes every column worse.
- 2. svg: Two debugging loops. Left, the confirmation loop: hunch, look for evidence that fits, find some, become more sure, look for more; every pass adds certainty and no information. Right, the falsification loop: hunch, ask what you would see if you were wrong, run a test that could fail, then either it survives and confidence is earned, or it fails and you move to the next idea; each pass adds information.
- 3. svg: Natural-frequency tree for an alert. Of 100,000 five-minute windows, 100 contain a real incident and 99,900 are normal. The alert catches 99 of the 100 real incidents and misses 1. It also fires falsely on 1 percent of normal windows: 999 false alerts, and 98,901 quiet windows. In total 1,098 alerts fire and 99 are real, so an alert is real only about 9 percent of the time.

## problem_solving/book/uu-engineering.html

Interactive scripts: none

- No SVG/canvas/image elements. Inspect prose and code diagrams separately.

## problem_solving/book/uu-people.html

Interactive scripts: none

- No SVG/canvas/image elements. Inspect prose and code diagrams separately.

## problem_solving/book/uu-thinking.html

Interactive scripts: none

- No SVG/canvas/image elements. Inspect prose and code diagrams separately.

