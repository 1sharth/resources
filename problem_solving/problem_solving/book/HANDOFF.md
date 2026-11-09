# Handoff: finishing the Deductive Problem Solver guide

If you are an AI agent (Claude, Codex, Copilot, …) picking this up, read in this order:

1. `tools/STYLE_GUIDE.md` — the full writing contract (reader, voice, components, accuracy rules, diagrams, code rules).
2. `method.html` — the exemplar chapter. Match it.
3. `assets/manifest.js` — every page in the guide. A page listed there but missing from this folder still needs writing.

## Find what's left

```bash
cd book
grep -o '"[a-z0-9-]*\.html"' assets/manifest.js | tr -d '"' | while read f; do [ -f "$f" ] || echo "missing: $f"; done
```

A page that exists can still be incomplete (a writer stopped mid-file). Signs: no `</article>`, no `section.takeaways`, or a file much smaller than its siblings (most finished pages are 80–160 KB).

```bash
for f in *.html; do grep -q '</article>' "$f" || echo "unfinished: $f"; done
```

## Per-page briefs

The detailed brief for each page (topics, examples, facts to verify) is in the parent session. If you don't have it, the blurb in `assets/manifest.js` plus the matching section of `STYLE_GUIDE.md` is enough to write a good page.

## Verify before calling a page done

```bash
python3 -I tools/check_code.py PAGE.html   # every Python/Java block must pass
python3 -I tools/lint.py PAGE.html         # fix everything except links to pages not yet written
```

## When all pages exist

```bash
python3 -I tools/check_code.py --all
python3 -I tools/lint.py --all
python3 -I tools/build_index.py            # rebuilds assets/search-index.js
```

Do not edit `assets/*` except to rebuild the search index. Preview locally with `python3 -m http.server` from `book/`.

## Final assembly after new pages land (as of 2026-10-31)

All 70 chapters (incl. CS foundations, practice gym, ranges, advanced algos, probability, AI engineering, AI-era career; accuracy-audited) are written (plus review.html in-guide spaced repetition fed by assets/cards.js from tools/build_anki.py) and Version 10 of https://claude.ai/artifact/YNRykvAWiLi1pco8GgJ8Wq is live (2026-10-31).

```bash
python3 -I tools/build_glossary.py      # vocabulary → assets/glossary.js (term links)
python3 -I tools/lint.py --all
python3 -I tools/check_code.py --all    # 492/492 passed before the new pages
python3 -I tools/build_index.py         # search
python3 -I tools/build_anki.py          # ../anki/deductive_problem_solver.tsv
```
Then republish book/index.html with every *.html (except index.html and _*) and every assets/* file as `files`.
Without Claude's Artifact tool, preview locally: `python3 -m http.server 8811 --bind 127.0.0.1` in book/.

## Done (2026-10-31): "Mathematics for computer science" part

All six pages are written, linted, code-checked and browser-verified. The part is live in
`assets/manifest.js` as `mathcs`, placed after "CS foundations".

| Page | Widgets (all verified rendering in headless Chrome) |
|---|---|
| math-counting.html | `viz-pascal`, `viz-lattice` |
| math-probability.html | `viz-bayes`, `viz-dist` |
| math-statistics.html | `viz-clt`, `viz-ci`, `viz-ls` |
| math-linear-algebra.html | `viz-dot`, `viz-transform` |
| math-calculus.html | `viz-deriv`, `viz-gd` |
| math-prob.html | (existing, no widgets) |

Widget behaviour was driven interactively, not just rendered: on `viz-deriv` the secant/exact gap
for x² at x = 1 is 1.0, 0.1, 0.01 as h shrinks (matching 2x + h), and σ′(1) = 0.1966; on `viz-gd`
η = 0.1 converges to f ≈ 0 while η = 0.4 diverges in y to 920.35 = 1.1 × 1.4²⁰, confirming the
stability limit 2/(largest curvature) = 1/3 claimed in the prose.

Assembly completed after the pages landed:
`build_glossary.py` (397 terms) → `lint.py --all` (76 pages clean) → `check_code.py --all`
(600/600) → `build_index.py` (3,454 entries) → `build_anki.py` (2,465 cards).

Published as Version 11 (2026-11-02) together with the first-principles fixes and a wide-screen layout (type, column and wide elements scale up at 1600/2000/2400px). Previously:
publish note above). Local preview meanwhile: `python3 -m http.server 8811 --bind 127.0.0.1`.

### Useful technique: driving widgets without Playwright

Playwright browsers are not installed on this machine, but Chrome is. To verify a widget:

```bash
python3 -m http.server 8811 --bind 127.0.0.1 &   # from book/
# append a <script> that drives the controls and writes results to document.title,
# save as _test-PAGE.html (the _ prefix keeps it out of publish), then:
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --disable-gpu \
  --virtual-time-budget=9000 --dump-dom http://127.0.0.1:8811/_test-PAGE.html \
  | grep -o '<title>[^<]*</title>'
rm _test-PAGE.html
```
Note: "Run"-style buttons use `requestAnimationFrame` and do not advance under `--dump-dom`;
click the single-step button in a loop instead. Delete the harness file afterwards.

### Original plan (for reference)

User request: refresh math from first principles (not forced into engineering framing), with interactive
diagrams for the harder formulas, "cool problems" that force visualisation, drawn from DSA, aptitude puzzles
and AI/ML. Probability should arrive naturally at its formulas and at Bayes, then statistics. Include the
linear algebra and calculus essentials for AI/ML and data engineering.

Plan (new manifest part `mathcs`, "Mathematics for computer science", placed after "CS foundations"):
| Page | Content | Interactive widgets |
|---|---|---|
| math-counting.html | Counting from scratch: product/sum rules, permutations, combinations, Pascal, binomial theorem, stars and bars, inclusion–exclusion, Catalan, recurrences | Pascal's triangle explorer, lattice-path counter |
| math-probability.html | Probability from scratch: sample spaces → rules → conditional → Bayes (derived) → random variables, expectation, variance → distributions | Bayes area diagram (sliders), distribution explorer (binomial/geometric/Poisson/normal) |
| math-statistics.html | Statistics from scratch: describing data, sampling, LLN, CLT, confidence intervals, hypothesis tests, regression, correlation | CLT sampler, CI coverage simulator, least-squares line fitter |
| math-linear-algebra.html | Vectors, dot product, projections, matrices as transformations, determinants, inverses, eigenvectors (intuition), embeddings and cosine similarity in AI | 2D transformation playground, dot-product/projection widget |
| math-calculus.html | Limits → derivatives → partial derivatives → gradients → chain rule → gradient descent and backprop; integrals as accumulation (brief) | derivative zoom (secant → tangent), gradient descent on a bowl with learning-rate slider |
| math-prob.html (existing) | Moved into this part as "Probability at work" (engineering applications) | — |

Widget code: each page loads its own `assets/viz-<page>.js` from <head> (no inline scripts inside <article>);
widgets read theme colours from CSS variables so they work in light and dark.
Finish with: build_glossary, lint --all, check_code on the new pages, build_index, build_anki, publish.

---

## First-principles audit of the rest of the book (2026-10-31)

After the `mathcs` part landed, the rest of the book was audited for the same flaw it was built to fix:
results asserted as formulas to memorise. Four parallel agent audits plus a manual pass; every HIGH claim
was re-verified by hand before acting, and several agent findings were **rejected as wrong**.

**Already first-principles, do not "fix" these.** The Master theorem (built from the recursion tree, root
work vs leaves), the 10^8 ops/sec constant (explicitly justified, with a Python figure), monotonic-stack
amortisation, Dijkstra/Bellman-Ford/Floyd-Warshall invariants, max-flow min-cut, Fisher-Yates, reservoir
sampling, B+ tree height, quorums (pigeonhole + brute-force check), Fermi error cancellation, perf-sql
percentile counterexamples.

**Deliberately left as citations** (tough and out of scope for the reader; deriving them would not pay):
HyperLogLog's 1.04 constant, Edmonds-Karp O(VE), Fermat's little theorem, CRC guarantees, skip-list expected
height, the Shannon source-coding theorem, Kingman, inverse Ackermann. Bloom's exact false-positive formula
was also left alone for now (the `(1-1/m)^kn ~ e^(-kn/m)` step is derivable in a paragraph if ever wanted;
the optimal k needs calculus).

### Changed

| Page | Change |
|---|---|
| `sys-napkin.html` #queueing | M/M/1 `W = S/(1-rho)` **derived** from Little's Law (`W = S + rho*W`), replacing a bare assertion. Both hidden assumptions named. Static hockey-stick SVG replaced by interactive `#viz-queue`. |
| `sys-napkin.html` #tail | Fan-out `1-(1-p)^N` now explained as the complement rule + independence, cross-linked to `math-probability.html#complement`, with the correlated-failure caveat. |
| `conc-foundations.html` #pools | Thread-pool formula **derived** as the reciprocal of a duty cycle (a thread holds a core for C of every C+W), replacing a bare citation to Goetz. New interactive `#viz-pool`. |
| `cs-auth-crypto.html` #asymmetric | ECDSA nonce reuse: the page promised "high-school algebra" and never showed it. Now shows the two equations, the subtraction that cancels `r*d`, recovery of k then d, plus a runnable Python block that recovers a P-256-order private key from two signatures. |
| `sys-structures.html` #hll | `1/sqrt(m)` scaling explained as averaging m independent estimates, cross-linked to `math-statistics.html#clt`; the 1.04 honestly flagged as not derivable here. |
| `sys-structures.html` #consistent | vnode load-balancing explained as `1/sqrt(V)` averaging (sqrt(200) ~ 14x, which is what turns a 2-3x overshoot into ~10%), cross-linked to the CLT. |
| `dsa-strings.html` #ff-str-birthday | Birthday bound cross-linked to `math-counting.html#combinations` (C(n,2) ~ n^2/2) and `math-probability.html#expectation` (expectation adds without independence). |

### New widgets

- `assets/viz-sys-napkin.js` -> `#viz-queue`: utilisation slider walks a dot along the 1/(1-rho) curve,
  busy/idle strip underneath, "Add 10% traffic" shows the 85% -> 93.5% jump (6.7x -> 15x), and "Simulate"
  runs a real M/M/1 queue of 500,000 arrivals.
- `assets/viz-conc-foundations.js` -> `#viz-pool`: stacked thread timelines (solid = computing, hollow =
  waiting) above a "threads wanting a core" curve with the core count as a dashed line. "Use the formula"
  sets N = cores*(1+W/C) and the curve lands exactly on the line.

**Gotcha found the hard way:** the queue simulation first used 20,000 arrivals and overshot the formula by
8% at rho = 0.85, which would have made the caption a false claim. M/M/1 converges slowly near saturation.
It now runs 500,000 with a 25,000 warm-up discard (0.0% / 1.8% / 2.5% error at rho = 50 / 85 / 95%), and the
readout says plainly that above ~93% the measured average is itself unreliable, which reinforces the
section's thesis rather than hiding the problem.

### Four more widgets (second pass)

A survey of all ~250 static diagrams found most are flowcharts, 2x2 maps and decision trees, where a slider
would be decoration. Interactivity was added only where a **parameter drives a counterintuitive result**:

| Page | Widget | Why |
|---|---|---|
| `sys-napkin.html` #scaling | `#viz-usl` | Amdahl + USL on one pair of axes. Drag beta to 0 and the USL curve lands exactly on Amdahl's, which is the clearest way to see Amdahl is the no-coordination special case. Defaults peak at n* = 31. |
| `sys-napkin.html` #tail | `#viz-fanout` | 1 - (1-p)^N. Nobody believes 1% x 100 leaves = 63% until they drag N. Hedging toggle shows the p^2 fix. |
| `sys-structures.html` #bloom | `#viz-bloom` | False-positive rate vs k on a log axis, with the minimum at k = (m/n)ln2 marked and a 100-square grid showing the array fill. A static chart cannot show you *finding* the optimum. (The 16-bit cat/dog/fox concept diagram was left alone; it is good.) |
| `dsa-reading.html` #constraints | `#viz-budget` | Replaces the static complexity grid. Drag n and watch classes cross the one-second budget line; the crossing order *is* the table competitive programmers memorise. Python budget switch moves every threshold a decade left. |

All four reproduce the numbers the surrounding prose already claimed: USL peak 31, fan-out 63.4% at N=100,
hedging back to 1.00%, Bloom 0.997% at m/n=9.6 and k=7, and the budget frontier's n^3 / n^2 / n log n
diagonal at n = 100 / 10,000 / 1,000,000.

### Verification after these changes
`lint.py --all` 76 pages 0 problems; `check_code.py --all` **601/601** (was 600, +1 ECDSA block);
glossary 397 terms; index 3,454 entries; anki 2,465 cards. All six widgets browser-tested headless and
rendering live in their real pages: viz-queue 31, viz-fanout 27, viz-usl 30, viz-bloom 131, viz-budget 42,
viz-pool 54 SVG nodes. Widget files added: `viz-sys-napkin.js`, `viz-conc-foundations.js`,
`viz-sys-structures.js`, `viz-dsa-reading.js`.

**Deliberately left static:** 2x2 maps (`ai-agents`, `debugging`, `comm-audiences`, `career-product`),
decision trees (`puzzles-logic` 12-coin), flowcharts (`delivery` canary), class diagrams (`patterns-code`
Strategy vs State), and all the anatomy/layout diagrams. They have no parameter worth varying.
Remaining tier-2 candidates if ever wanted: `brain-science` forgetting curve with adjustable review
intervals, and `patterns-resilience` nested-timeout inversion.

## Reading themes: macOS Books palette (cream light, warm dark)

Both themes were repalettised to reduce eye strain, modelled on the macOS Books app: a warm cream
sepia for light and a soft warm near-black for dark. Pure white and pure cold grey are both gone.

| Token | Light (cream) | Dark (warm night) |
|---|---|---|
| `--bg` | `#f7f1e3` | `#1c1b18` |
| `--surface` | `#fdfaf2` | `#201e1b` |
| `--surface-2` | `#f0e8d7` | `#272521` |
| `--rail-bg` | `#f3ebda` | `#191814` |
| `--fg` | `#2b2721` | `#ddd8cc` |
| `--muted` | `#6a6254` | `#a59e91` |
| `--faint` | `#8f8676` | `#7d766b` |
| `--line` | `#e3d9c4` | `#302e29` |
| `--line-strong` | `#d2c4a8` | `#423f38` |
| `--accent` | `#28468f` | `#adbff0` |
| `--code-bg` | `#f2ebda` | `#211f1b` |

Contrast was computed before applying, not after. Body text went from 17.6:1 to **13.2:1** in light and
15.8:1 to **12.1:1** in dark. That is a deliberate softening and both are still WCAG AAA; every accent
and muted pair clears AA. `--faint` sits around 3.2:1 in light, which matches what the old palette did.

**Three blocks must stay in sync**, and the last two are byte-identical:
`:root {` (light), `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"])`, and
`:root[data-theme="dark"]`. Patch them from one table, never by hand. The media block ends with
`\n  }\n}` rather than `\n}\n}`, so find its end by searching for the next selector. `:root` now also
declares `color-scheme: light` so native sliders and scrollbars follow a forced-light choice on a dark OS.
There are only two hardcoded rgba values left in the file, both overlays.

### Gotcha this pass uncovered: `.fill-muted` is a text colour

`.dg .fill-muted { fill: var(--muted); }` renders as a solid mid-tone that **inverts between themes**.
Used as an "empty state" fill it turns unset Bloom bits and idle server time into solid dark blocks.
For empty tracks, unset bits and idle slack use **`.fill-line`** (`var(--line-strong)`), which stays
subtle in both themes. This is invisible in the DOM and only shows up in a screenshot.

Two further screenshot-only bugs were fixed at the same time: the Bloom grid caption ran past the 900-wide
viewBox and was clipped, now split across three shorter lines; and the queue widget's `busy 85.0%` label
sat dark-on-dark-blue inside the accent bar, so it moved into the sentence underneath the strip.

### Verifying colour work

DOM dumps cannot catch any of the above. Use a screenshot and actually look at it:

```
python3 -m http.server 8811 --bind 127.0.0.1          # from book/
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --disable-gpu --no-sandbox \
  --window-size=1100,1250 --virtual-time-budget=6000 --screenshot=/tmp/x.png http://127.0.0.1:8811/<page>.html
```

Force a theme with `data-theme="light"` or `"dark"` on `<html>` in a throwaway `_shot.html` harness; the
leading underscore keeps it out of publish. Delete the harness afterwards. `sips --cropOffset Y 0
--cropToHeightWidth H W` is handy for zooming into one widget.

**Open question for the author:** Books actually offers white, sepia and night as three separate choices.
This change replaces white with cream outright rather than adding a fourth option. If some readers want
plain white back, the toggle in `app.js` would need a four-way cycle and a `:root[data-theme="paper"]`
block rather than the current system/light/dark.
