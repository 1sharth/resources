# Deductive Problem Solver: writer's guide

You are writing chapters of a web guide that trains one reader's problem-solving ability.
Read this whole file before writing. Then read `method.html` in full: it is the exemplar
chapter. Match its voice, structure, component usage and level of rigour.

## The reader

- Software engineer, ~7 years of experience, at an Indian IT services company (Infosys).
  Backend + frontend. Works with Java (Quarkus) and Python. Runs AWS serverless pipelines:
  Kinesis streams, Lambda, DynamoDB, SQS, CloudWatch. Uses Claude/AI daily.
- Goal: train their brain so problem solving transfers. Not only tough DSA, but thinking
  quickly and correctly on calls and in meetings when a technical blocker appears, thinking
  deeply offline, puzzles, design discussions. DSA, system-design algorithms and puzzles are
  the *training ground*, not the end.
- After reading, re-reading and clearing doubts with AI, they should feel:
  1. confident in DSA,
  2. confident approaching ANY analytical or logical problem (even ones they cannot solve),
  3. confident communicating with senior technical leaders and non-technical people.
- They want it **pragmatic, not academic**. They do not want to fight academia to learn.
  Rigour is welcome only when it makes them better at the job. Every proof idea must be
  explained through an intuition first, and must end in "here is how you use it".
- They want it **interesting**: hooks, great questions, surprising facts, "pause and think"
  moments. They should want to read the next section.
- They are working on concise, precise communication. Model that in the prose.

## The core framework (use these names consistently)

**SOLVED** is the loop (defined in `method.html`):
S = State it, O = Organise a model, L = Look at small & extreme cases, V = Venture an approach,
E = Examine it, D = Deliver it (then debrief one line in a problem journal).
It has a **60-second mode** (calls/meetings) and a **deep mode** (offline).

**Thinking moves** (defined in `moves-proof.html` and `moves-search.html`). Refer to them by these names:
- Certainty moves: Invariant; Fuel gauge (monovariant: a quantity that strictly shrinks, proving termination);
  Extremes (extremal principle: look at the smallest/largest/first/last); Exchange argument;
  Pigeonhole; Parity/colouring; Counterexample hunt (smallest failing input); Contradiction.
- Discovery moves: Small cases; Work backwards; Change the representation; Decompose;
  Reduce to a known problem; Bisect (halve the search space); Symmetry; Bound & estimate;
  Invert (pre-mortem: how would this fail?); Generalise / specialise; Constraints as hints;
  Brute force minus repeated work.

Tie content back to SOLVED steps and named moves wherever natural (e.g. tags in traces, "this is
the Bisect move"). Link to the defining page the first time on a page.

## Voice and copy rules

- Plain, direct, second person ("you"). Short sentences. Concrete before abstract. An example
  in the first 3 sentences of any new concept.
- Define every term the first time you use it, in plain words.
- No filler. Banned: "In today's fast-paced world", "it's worth noting", "delve", "crucial",
  "leverage" (as a verb), "robust" (unless technical), "game-changer", "unlock", "journey",
  "Let's dive in", "In conclusion", "honest caveat", "simply".
- Avoid mannered devices: em-dash asides, "not X, but Y" framing as a tic, colon-reveal
  sentences as a tic, scare quotes around invented labels. Use commas, colons, parentheses
  or separate sentences instead of em dashes. (A few en dashes in ranges like 5–10 are fine.)
- British/Indian English spelling is fine either way; be consistent within a page (the
  exemplar uses "organise", "optimise").
- No emoji except the icon characters already used by callouts.
- Humour is welcome if dry and short. Never condescending.

## Accuracy rules (non-negotiable)

- **Every factual claim must be true.** If unsure, leave it out or state it with the right
  hedge. Do not invent statistics, studies, quotes, dates, URLs, or company anecdotes.
- Cite research by authors + year (+ venue if you are sure). Describe effects honestly: if a
  finding is contested or failed to replicate (e.g. ego depletion, power posing, growth-mindset
  effect sizes, the "7±2" figure for working memory, learning styles), say so.
- Known v1 errors to avoid: "off-by-one errors are mathematically impossible" (they are only
  prevented if you keep the invariant), "working memory shrinks from 7 slots to 2 under stress"
  (made up; stress does impair working memory but not by that formula), "the physiological
  sigh resets heart rate in 3 seconds" (Balban et al., 2023, Cell Reports Medicine found daily
  cyclic sighing improved mood and lowered resting respiratory rate more than mindfulness
  meditation over a month; one or two sighs do slow breathing and calm you within a few
  breaths, but do not quote invented timings).
- Links: only stable, real URLs. LeetCode links must use real slugs:
  `https://leetcode.com/problems/<slug>/` (e.g. `subarray-sum-equals-k`). If not sure of a slug,
  name the problem and number without a link. Prefer books/papers by name over URLs.
- All Big-O claims, puzzle answers, probabilities and estimates must be checked. Work them out.
- Code must run (see below). Puzzle answers must be verified (write a quick script if
  helpful; you have Python and Java).

## Page skeleton (copy exactly; change title, data-page, content)

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>PAGE TITLE · Deductive Problem Solver</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400..700&family=Geist+Mono:wght@400..600&family=Newsreader:ital,opsz,wght@0,6..72,400..700;1,6..72,400..700&display=swap">
<link rel="stylesheet" href="assets/style.css">
<script src="assets/manifest.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/highlight.min.js" defer></script>
<script src="assets/app.js" defer></script>
</head>
<body data-page="FILE-STEM">
<article class="chapter">
  ... content ...
</article>
</body>
</html>
```

The page title (h1) must match the title in `assets/manifest.js` for that file (you may make the
h1 slightly longer if it reads better, but keep it recognisable). Never edit `assets/*`.
Never add `<script>` or `<style>` inside the article. All styling comes from classes below.
No external images. No other CDNs. No KaTeX/MathJax: write math with plain text, `<sub>`,
`<sup>`, Unicode (≤ ≥ ≠ ∑ √ ∞ ⌊ ⌋ log₂) and optionally `<span class="math">` for italic math.

## Chapter structure (adapt; not every page needs every part)

1. `<header class="ch-hero">` with `p.eyebrow` ("Part N · Part name"), `h1`, `p.lede`
   (what you will be able to do after this page), `div.ch-meta` with spans (read time, worked
   examples, prerequisite).
2. `<div class="hook">` opening question/puzzle/scenario that the chapter answers later.
   Make it vivid and specific. Return to it explicitly later in the page.
3. Core sections (`h2` with `id`, `h3` with `id`). Intuition first, then mechanism, then use.
4. **Worked examples** as thinking traces (`ol.trace`), showing the SOLVED steps with tags,
   including at least one realistic wrong turn (`li.wrong`) and the aha (`li.aha`).
5. **Traps** (`aside.callout.trap`) with the smallest counterexample.
6. **Transfer**: the same idea outside DSA (on a call, in a production system, in a decision).
   Use `aside.callout.call` for "on a call" advice.
7. **Unknown unknowns** inline (`aside.callout.unknown`): ideas most engineers have never met
   but that pay off. At least 2–4 per page. These matter a lot to the reader.
8. **Pause and think** (`details.think`) at least 3–6 per page, spread through the page.
9. **Practice** (`ul.checklist[data-key]` with `li[data-id]`), drills (`aside.callout.drill`).
10. **Quiz** (`div.quiz`) 5–10 questions, each with exactly one `li[data-correct]` and an
    explanation that teaches.
11. **Takeaways** `section.takeaways` containing `h2 id="carry"` "Carry this" + list.
12. **Go deeper**: a short list of the best resources (few, high quality).

Length: be comprehensive. A typical chapter is 6,000–12,000 words of prose plus code, diagrams,
tables. Depth over breadth, but cover the topic fully. The reader explicitly asked for length
and completeness, as long as it stays pragmatic. Write the file in several chunks if needed
(Write the first part, then append with Bash heredocs or Edit).

## Components (HTML contracts; app.js and style.css make them work)

Callouts:
```html
<aside class="callout insight"><p class="callout-title" data-icon="i">Title</p><p>…</p></aside>
<aside class="callout trap"><p class="callout-title" data-icon="!">The trap</p><p>…</p></aside>
<aside class="callout unknown"><p class="callout-title" data-icon="?">Unknown unknown: NAME</p><p>… <b>Use it:</b> …</p></aside>
<aside class="callout call"><p class="callout-title" data-icon="☎">On a call</p><p>…</p></aside>
<aside class="callout drill"><p class="callout-title" data-icon="✓">Drill: NAME</p><p>…</p></aside>
<aside class="callout didyouknow"><p class="callout-title" data-icon="?">Did you know</p><p>…</p></aside>
<aside class="callout note"><p class="callout-title" data-icon="·">Note</p><p>…</p></aside>
```

Pause and think (answer hidden until clicked):
```html
<details class="think">
  <summary><span class="q">Question text?</span></summary>
  <div class="a"><p>Answer…</p></div>
</details>
```
Generic collapsible: `<details class="more"><summary>Title</summary><div>…</div></details>`

Thinking trace:
```html
<ol class="trace">
  <li><span class="tag">S</span> …</li>
  <li class="wrong"><span class="tag">V</span> a plausible wrong idea…</li>
  <li class="aha"><span class="tag">O</span> the insight…</li>
</ol>
```
Tags may be SOLVED letters or short words ("Hypothesis", "Test", "Say").

Code with language tabs (Python first, then Java; both required for algorithmic code):
```html
<div class="code-tabs">
<pre><code class="language-python">…escaped code…</code></pre>
<pre><code class="language-java">…escaped code…</code></pre>
</div>
<p class="code-note">Notes on language differences, pitfalls, complexity.</p>
```
Single-language block: `<pre><code class="language-sql">…</code></pre>` (also bash, json, yaml, text).
Escape `<`, `>`, `&` inside code as `&lt;` `&gt;` `&amp;`.

Generic tabs (e.g. "Senior engineer" / "Executive" / "Non-tech" versions of a message):
```html
<div class="tabs">
  <div class="tabpanel" data-label="Tab one">…</div>
  <div class="tabpanel" data-label="Tab two">…</div>
</div>
```

Before/after script (spoken or written):
```html
<div class="script">
  <div class="line before"><div class="who">Before</div><p>…</p></div>
  <div class="line after"><div class="who">After</div><p>…</p></div>
</div>
```

Side-by-side comparison: `<div class="compare"><div class="bad"><div class="label">…</div>…</div><div class="good"><div class="label">…</div>…</div></div>` (plain `<div>` for neutral).
Cards: `<div class="cards"><div class="card"><div class="kicker">…</div><h4>…</h4><p>…</p></div>…</div>`
Steps strip: see `.steps` in method.html.
Tables: wrap in `<div class="table-wrap"><table>…</table></div>`. Use `class="num"` for numeric cells.
Definitions: `<dl class="terms"><dt>…</dt><dd>…</dd></dl>`.

Checklist (persisted progress):
```html
<ul class="checklist" data-key="PAGE-STEM-practice">
  <li data-id="unique-id"><a href="https://leetcode.com/problems/two-sum/">1. Two Sum</a> <span class="diff e">Easy</span> <span class="ci-meta">Click note…</span></li>
</ul>
```
`diff e|m|h` = Easy/Medium/Hard badges. data-key must be unique across the site (prefix with page stem).

Quiz:
```html
<div class="quiz" data-title="Check yourself">
  <div class="quiz-q">
    <p class="quiz-prompt">Question?</p>
    <ol class="quiz-options">
      <li>Wrong</li>
      <li data-correct>Right</li>
    </ol>
    <p class="quiz-explain">Why, teaching something.</p>
  </div>
</div>
```

Compendium cards (unknown-unknowns pages) with filters:
```html
<div class="filter-bar" data-for="uu-list">
  <button data-tag="all">All</button><button data-tag="systems">Systems</button>…
  <input type="search" id="uu-filter" placeholder="Filter…" aria-label="Filter">
</div>
<div class="uu-grid" id="uu-list">
  <div class="uu" id="uu-littles-law" data-tags="systems"><span class="uu-tag">Systems</span><h4>Little's Law</h4><p>…</p><p class="uu-use"><b>Use it:</b> …</p></div>
</div>
```


## False friends ("looks like it fits, but doesn't")

Every pattern section in a DSA page must say when the pattern LOOKS applicable but fails. Use this block
right after the pattern's "when to use" material (one or more per pattern):

```html
<div class="misfit" id="ff-sliding-window-negatives">
  <p class="misfit-head"><span>Looks like it fits</span>Sliding window on an array with negative numbers</p>
  <dl>
    <dt>Why it tempts</dt><dd>“Contiguous subarray with target sum” is the textbook window cue.</dd>
    <dt class="fail">Why it fails</dt><dd>Shrinking is only safe if extending never lowers the sum. Negatives break that monotonicity, so the window discards valid starts.</dd>
    <dt>Breaking input</dt><dd><code>[5, -10, 5]</code>, k = 0 → a shrink-when-too-big window misses subarrays the brute force finds (verify with your own implementation).</dd>
    <dt class="instead">Use instead</dt><dd>Prefix sums + hash map of prefix counts, O(n).</dd>
    <dt>Tell-tale sign</dt><dd>Values can be negative or zero; the predicate is not monotonic in window length.</dd>
  </dl>
</div>
```
"Tell-tale sign" is the constraint/cue in the statement that should have warned you. Every "Breaking input"
must be verified by running code (brute force vs the tempting approach) before you write it. Each DSA page
also ends its pattern material with a consolidated section `<h2 id="false-friends">Looks like it fits, but doesn't</h2>`:
a table with columns Looks like · Why it fails · Breaking input · Use instead, each row linking to its `.misfit` id.

## Diagrams (important: the reader asked for full, clean diagrams)

Use inline SVG. A diagram earns its place when it shows a mechanism the prose would make the
reader assemble in their head: data flow, state over time, pointer movement, the difference
between two options, a tree of cases. Aim for 2–5 strong diagrams per chapter.

```html
<figure class="fig-wide">
  <div class="fig-frame">
    <svg class="dg" viewBox="0 0 900 H" role="img" aria-label="Same claim as the caption">
      <defs>
        <marker id="PAGE-FIG-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="ah-strong"/></marker>
      </defs>
      …
    </svg>
  </div>
  <figcaption><b>Claim in bold.</b> Then one or two sentences on how to read it.</figcaption>
</figure>
```
- `viewBox` width **900** for wide figures (it renders ~880–1000px wide). Use `<div class="fig-frame narrow">`
  with width ≤ 560 for small figures, and `<figure>` without `fig-wide`.
- Text sizes are set by classes, not attributes. Default text is 13px mono. Classes:
  `t-title` (17px display), `t-big` (24px), `t-body` (14px sans), `t-small` (11.5px), colours
  `t-muted t-accent t-trap t-drill t-unknown t-call`. Do not set font-size attributes.
  Never go below t-small.
- Shapes: `box box-2 box-accent box-trap box-drill box-unknown box-call` (rect fills+strokes),
  `fill-accent fill-trap fill-drill fill-muted fill-line fill-bg fill-surface`,
  lines/paths: `edge edge-strong edge-accent edge-trap edge-drill` + optional `dashed`,
  `grid-line`. Arrowheads in markers: `ah ah-strong ah-accent ah-trap ah-drill`.
- **Marker ids must be unique across the page**: prefix with page stem and figure number.
- Never use literal colours (no `fill="#..."`, no `stroke="red"`). Only the classes, so both
  themes work. `fill="none"` is fine.
- Layout on a grid: shared baselines, even gaps. Estimate text width as 0.6 × font-size per
  character for mono (13px → ~7.8px/char; t-small → ~7px/char) and keep every label inside its
  box with ≥ 8px padding. **Labels must never sit on top of lines or other labels.** Place arc
  labels outside the arc's extreme point, not on it. Check the geometry of Bézier curves.
- Label arrows with what moves along them ("writes", "retries", "ack").
- No `<style>`, `<script>`, `<foreignObject>` inside SVG.
- Array/pointer diagrams: cells as rects (e.g. 44×44) with values centred; pointers as small
  labelled arrows under the cells; show 2–4 states stacked vertically with a step label on the left.

## Code rules

- Algorithmic code: provide **both Python and Java** in `div.code-tabs`. Python first.
- Every runnable block must be **self-contained and pass when run**:
  - Python: runs with `python3 -I file.py` (Python 3.11+ syntax fine), includes a
    `if __name__ == "__main__":` section with `assert`s covering normal + edge cases,
    ideally a randomised check against a brute force, and prints a final line like
    `all checks passed`.
  - Java (JDK 21): one file, one `public class UniqueName` (unique name per page, e.g.
    `SlidingWindowMax`) with `main` that runs checks and throws `AssertionError` on failure
    (do not rely on `assert` keyword alone). Other helper classes in the same file must be
    non-public (nested static classes are best). Standard library only.
  - Concurrency code must terminate deterministically within a few seconds (use timeouts,
    join threads, no infinite loops). Run each a few times to check for flakiness.
- Put `data-norun` on the `<pre>` for fragments that cannot run alone (pseudo-code, partial
  snippets, intentionally buggy "before" code, SQL, config). Keep these few.
- Comments in code explain the *invariant* or the *why*, not the obvious.
- Idiomatic: Python uses type hints, `collections`, `heapq`, `bisect`. Java uses
  `java.util` collections, `ArrayDeque` over `Stack`, records where helpful.

## Verification you must do before finishing

From the `book/` directory:
```
python3 -I tools/check_code.py YOURPAGE.html   # every block must pass
python3 -I tools/lint.py YOURPAGE.html         # fix everything except "link to missing page"
```
"link to missing page" is allowed only for pages listed in `assets/manifest.js` (other writers
are producing them in parallel). Every internal link must target a file in the manifest.
Then re-read your page once purely for factual accuracy and for the copy rules.

## Reference material

- `tools/v1_reference.txt`: plain-text dump of the previous AI-generated version (v1). It has
  useful material (canonical problems, distributed-systems analogies, executive scripts) but
  also overclaims and errors. Reuse ideas only after checking them. Improve on it.
- `method.html`: the exemplar. Read it fully first.
- `assets/manifest.js`: every page in the guide (use it for cross-links).
