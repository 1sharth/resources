// Single source of truth for navigation. Each page: [file, title, short blurb].
window.BOOK = {
  title: "Deductive Problem Solver",
  parts: [
    {
      id: "start", name: "Start here",
      blurb: "What this guide can and cannot do for you, and the paths that turn reading into skill.",
      pages: [
        ["start.html", "How to use this guide", "The contract, the map, and how to use AI to clear doubts without outsourcing your thinking."],
        ["plan.html", "Learning paths", "The order to read things in, goal-based routes, and a lifelong practice rhythm."],
        ["review.html", "Today's review", "Spaced repetition over every quiz, false friend, term and drill in the guide."]
      ]
    },
    {
      id: "method", name: "1 · The method",
      blurb: "One approach that works on any analytical problem, and the moves that power it.",
      pages: [
        ["method.html", "SOLVED: one loop for any problem", "The six-step loop, its 60-second form for calls and its deep form for hard problems."],
        ["moves-proof.html", "Thinking moves I: certainty moves", "Invariants, fuel gauges, extremes, exchange, pigeonhole, parity, counterexamples."],
        ["moves-search.html", "Thinking moves II: discovery moves", "Small cases, work backwards, change the representation, decompose, reduce, bisect, estimate, invert."],
        ["traps.html", "Thinking traps", "The ways smart engineers fool themselves, and the habits that catch it."],
        ["fallacies.html", "Fallacies in technical discussions", "Bad arguments that sound reasonable in meetings, how to spot them, and how to defuse them without naming them."]
      ]
    },
    {
      id: "dsa", name: "2 · DSA through the method",
      blurb: "Data structures and algorithms as a gym for the method, organised by how you recognise them.",
      pages: [
        ["dsa-reading.html", "Reading a problem", "Constraints tell you the complexity. Cues tell you the pattern. A protocol for problems you have never seen."],
        ["dsa-arrays.html", "Arrays, hashing & two pointers", "Prefix sums, hash maps, two pointers, sliding windows."],
        ["dsa-binary-search.html", "Binary search on answers", "Monotonic predicates and the one template that never goes off by one."],
        ["dsa-stacks.html", "Stacks, queues & monotonic structures", "Next greater element, monotonic deques, amortised analysis."],
        ["dsa-heaps.html", "Heaps, sorting & intervals", "Top-k, k-way merge, running median, sweep lines, interval scheduling."],
        ["dsa-trees.html", "Trees, recursion & tries", "Trust the recursion, BST invariants, traversal choices, tries."],
        ["dsa-graphs.html", "Graphs", "BFS, DFS, Dijkstra, union-find, topological sort, MST, modelling problems as graphs."],
        ["dsa-greedy.html", "Greedy & the exchange argument", "When local choices are safe, and how to prove it in two minutes."],
        ["dsa-dp.html", "Dynamic programming without fear", "From brute-force recursion to a table, one mechanical step at a time."],
        ["dsa-backtracking.html", "Backtracking, bits & math", "Search with pruning, bitmasks, modular arithmetic, randomised tricks."],
        ["dsa-strings.html", "Strings", "Rolling hash, KMP, palindromes, anagram windows, parsing."],
        ["dsa-ranges.html", "Range queries, merge-sort tricks & streams", "Sparse tables, segment trees, square-root decomposition, merge-sort counting, two-stack queues, stream problems."],
        ["dsa-advanced.html", "Advanced strings & graphs", "Z, Manacher, Aho–Corasick, SCCs, bridges, max flow, matching, Euler paths, binary lifting."],
        ["dsa-ladder.html", "The problem ladder", "A tracked, sequenced set of problems that builds pattern recognition."]
      ]
    },
    {
      id: "conc", name: "3 · Concurrency",
      blurb: "Thread safety as a problem-solving discipline: interleavings, invariants and proofs of safety.",
      pages: [
        ["conc-foundations.html", "Races, visibility & deadlock", "What actually goes wrong when two threads share state, in Java and Python."],
        ["conc-problems.html", "Concurrency problems, solved", "Bounded buffers, ordering, philosophers, thread-safe caches and rate limiters."]
      ]
    },
    {
      id: "sys", name: "4 · Algorithms inside systems",
      blurb: "The same ideas at system scale: queues, data structures in databases, distributed invariants.",
      pages: [
        ["sys-napkin.html", "Napkin math, queues & latency", "Latency numbers, Little's Law, utilisation curves, tail latency."],
        ["sys-structures.html", "Data structures inside real systems", "B-trees, LSM trees, Bloom filters, HyperLogLog, consistent hashing and more."],
        ["sys-distributed.html", "Distributed invariants", "Retries, idempotency, ordering, quorums, consensus, clocks."],
        ["sys-aws.html", "Your stack: Kinesis, Lambda, DynamoDB, SQS", "The method applied to the serverless systems you run."],
        ["sys-design-method.html", "Approaching any system design", "A repeatable path from vague requirement to defended design."]
      ]
    },
    {
      id: "cs", name: "CS foundations",
      blurb: "The computer science you actually use at work: OS, web, auth and crypto, encoding, databases, containers.",
      pages: [
        ["cs-os.html", "The OS under your code", "Processes, threads, memory, file descriptors, I/O models, signals and the OOM killer."],
        ["cs-web.html", "Networking & web for backend engineers", "DNS, TCP, TLS, HTTP, headers, caching, cookies, CORS, CSP, webhooks, load balancers."],
        ["cs-auth-crypto.html", "Authentication, authorisation & crypto", "Sessions, JWT, OAuth and OIDC, IAM, password hashing, encryption, signing, certificates."],
        ["cs-encoding.html", "Encoding, serialization & compression", "Base64, UTF-8, JSON vs Protobuf, gzip and zstd, checksums, columnar formats."],
        ["cs-databases.html", "Databases in practice", "Choosing a store, transactions, replication, migrations, backups and caching."],
        ["cs-containers.html", "Containers, VMs & serverless", "Namespaces, cgroups, images, Kubernetes basics, Firecracker and resource limits."]
      ]
    },
    {
      id: "mathcs", name: "Mathematics for computer science",
      blurb: "Counting, probability, statistics, linear algebra and calculus from first principles, with interactive diagrams.",
      pages: [
        ["math-counting.html", "Counting from first principles", "Permutations, combinations, Pascal, binomials, stars and bars, inclusion–exclusion, Catalan."],
        ["math-probability.html", "Probability from first principles", "From sample spaces to Bayes, expectation, variance and the main distributions."],
        ["math-statistics.html", "Statistics from first principles", "Describing data, sampling, the central limit theorem, confidence intervals, tests, regression."],
        ["math-linear-algebra.html", "Vectors and matrices", "Dot products, projections, matrices as transformations, eigenvectors, embeddings."],
        ["math-calculus.html", "Calculus for machine learning", "Derivatives, gradients, the chain rule, gradient descent and backpropagation."],
        ["math-prob.html", "Probability at work", "Collisions, retries, availability, percentiles and A/B tests in engineering."]
      ]
    },
    {
      id: "design", name: "5 · Design & code structure",
      blurb: "Patterns as named solutions to recurring forces, and how to design under a clock.",
      pages: [
        ["patterns-code.html", "Design patterns that earn their keep", "The essential patterns, the smell that calls for each, and when not to use them."],
        ["patterns-resilience.html", "Architecture & resilience patterns", "Circuit breakers, bulkheads, outbox, saga, CQRS and friends."],
        ["lld.html", "Low-level design & machine coding", "A 90-minute method and worked designs."]
      ]
    },
    {
      id: "delivery", name: "6 · Debugging & delivery",
      blurb: "Debugging as science, incidents under pressure, and delivery processes as feedback loops.",
      pages: [
        ["debugging.html", "Debugging as science", "Hypotheses, bisection, minimal repros and the bugs that hide."],
        ["perf-sql.html", "Performance & SQL investigations", "Measure first: USE and RED, profilers, query plans, indexes, N+1 and lock waits."],
        ["incidents.html", "Thinking during incidents", "Stabilise first, reason in public, learn without blame."],
        ["delivery.html", "SDLC, CI/CD & Agile, as problem solving", "Batch size, feedback loops, WIP limits and estimation, seen as systems."]
      ]
    },
    {
      id: "puzzles", name: "7 · Puzzles & estimation",
      blurb: "Puzzles that train specific moves, and estimation you can do out loud.",
      pages: [
        ["puzzles-logic.html", "Puzzles I: information & knowledge", "Weighings, poisoned wine, hats, islanders, invariant puzzles."],
        ["puzzles-games.html", "Puzzles II: games, chance & cycles", "Nim, probability traps, prisoners and cycles."],
        ["fermi.html", "Fermi estimation", "Getting within 3x of anything, fast, in front of people."]
      ]
    },
    {
      id: "life", name: "8 · Thinking in real life",
      blurb: "The method under real conditions: live calls, long problems, uncertain decisions.",
      pages: [
        ["live-thinking.html", "Thinking on calls & in meetings", "Buying time, clarifying, reasoning out loud, recovering from blanks."],
        ["deep-thinking.html", "Deep thinking offline", "Writing to think, incubation, problem journals, AI as a sparring partner."],
        ["decisions.html", "Decisions under uncertainty", "Reversible vs irreversible, expected value, pre-mortems, second-order effects."],
        ["ai-agents.html", "Solving problems with AI agents", "Decompose, give context, verify, and keep your own thinking sharp."],
        ["ai-engineering.html", "Building with LLMs", "AI engineering for backend engineers: tool calling, RAG, agents, MCP, evals, guardrails, cost."],
        ["practice-gym.html", "Mixed practice: which tool fits?", "Shuffled problems from every part of the guide. Recognise the move before you solve."]
      ]
    },
    {
      id: "comm", name: "9 · Communication",
      blurb: "Saying the right thing in the right order to the right person.",
      pages: [
        ["comm-core.html", "Lead with the answer", "Pyramid structure, SCQA, levels of abstraction, precise language."],
        ["comm-audiences.html", "Engineers, executives & non-tech", "What each audience needs, and how to translate."],
        ["comm-situations.html", "Hard situations", "Status, bad news, pushback, saying no, estimates, escalation, design reviews."],
        ["comm-live.html", "Speaking on the spot", "Structures for answering live, handling hard questions, presenting."],
        ["comm-vocabulary.html", "The engineer's vocabulary", "Precise terms that compress a paragraph into a word: what they mean and how to say them."],
        ["conv-meetings.html", "Conversation drills I: team & technical", "Standups, design reviews, incident bridges and debates: listen, then answer."],
        ["conv-stakeholders.html", "Conversation drills II: managers & clients", "Asks, estimates, recommendations under uncertainty, pushback and bad news."],
        ["conv-writing.html", "Conversation drills III: written tone", "Emails and chat where direct reads as rude and indirect reads as awkward."]
      ]
    },
    {
      id: "brain", name: "10 · Train the brain",
      blurb: "What the evidence says builds problem-solving skill, and protocols to apply it.",
      pages: [
        ["brain-science.html", "How skill is built", "Chunking, working memory, retrieval, spacing, sleep, and the myths to drop."],
        ["brain-protocols.html", "Training protocols", "Daily and weekly routines for focus, memory and pressure."]
      ]
    },
    {
      id: "uu", name: "11 · Unknown unknowns",
      blurb: "Ideas most engineers never meet until they get burned. Skim them all once.",
      pages: [
        ["uu-engineering.html", "Engineering & systems", "Laws, failure modes and hard-won lessons from production."],
        ["uu-thinking.html", "Thinking, math & statistics", "Mental shortcuts, statistical traps and counter-intuitive results."],
        ["uu-people.html", "People, career & organisations", "How organisations, influence and careers actually work."]
      ]
    },
    {
      id: "career", name: "12 · Interviews & career",
      blurb: "Applying everything to interviews and to the move from service to product companies.",
      pages: [
        ["career-interviews.html", "The interview playbook", "DSA rounds, machine coding, design rounds, behavioural, under pressure."],
        ["career-hld-india.html", "India-scale design cases", "UPI-style payments, Tatkal ticketing, live cricket streaming."],
        ["career-product.html", "Service to product", "What changes at L5/L6, ownership, impact stories."],
        ["ai-career.html", "Staying valuable as AI changes the job", "What AI automates and what it doesn't, the skills that compound, and a 90-day plan."]
      ]
    },
    {
      id: "ref", name: "Reference",
      blurb: "Quick recall and further study.",
      pages: [
        ["cheatsheet.html", "Cheat sheet", "Everything important on one screen."],
        ["resources.html", "Resources", "The few books, courses and sites worth your time."]
      ]
    }
  ]
};
