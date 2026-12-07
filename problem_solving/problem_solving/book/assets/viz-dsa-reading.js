/* Interactive widgets for dsa-reading.html.
   Vanilla JS, no libraries. Each widget does nothing if its mount is absent.
   Draws only with the shared SVG classes from style.css so light/dark themes work. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) if (Object.prototype.hasOwnProperty.call(attrs, k)) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function txt(parent, x, y, s, cls, anchor) {
    var t = el("text", { x: x, y: y, "class": cls || "t-small", "text-anchor": anchor || "start" }, parent);
    t.textContent = s;
    return t;
  }
  function clear(g) { while (g.firstChild) g.removeChild(g.firstChild); }

  function sci(v) {
    if (!isFinite(v)) return "overflow";
    if (v < 1000) return "" + Math.round(v);
    var e = Math.floor(Math.log10(v));
    var m = v / Math.pow(10, e);
    return m.toFixed(1) + "×10^" + e;
  }
  function lgamma(x) {
    var c = [76.18009172947146, -86.50532032941677, 24.01409824083091,
      -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
    var y = x, t = x + 5.5;
    t -= (x + 0.5) * Math.log(t);
    var s = 1.000000000190015;
    for (var j = 0; j < 6; j++) s += c[j] / ++y;
    return -t + Math.log(2.5066282746310005 * s / x);
  }

  /* Which complexity classes fit inside one second, at this input size. */
  function budgetWidget() {
    var mount = document.getElementById("viz-budget");
    if (!mount) return;
    var svg = mount.querySelector("svg");
    var nIn = document.getElementById("c-n");
    var langIn = document.getElementById("c-lang");
    var nOut = document.getElementById("c-n-out");
    var readout = document.getElementById("c-readout");
    if (!svg || !nIn) return;

    /* log10 of the number of steps, so huge classes stay representable. */
    var CLASSES = [
      { name: "log n", f: function (n) { return Math.log10(Math.max(Math.log2(n), 1)); } },
      { name: "√n", f: function (n) { return 0.5 * Math.log10(n); } },
      { name: "n", f: function (n) { return Math.log10(n); } },
      { name: "n log n", f: function (n) { return Math.log10(n) + Math.log10(Math.max(Math.log2(n), 1)); } },
      { name: "n²", f: function (n) { return 2 * Math.log10(n); } },
      { name: "n³", f: function (n) { return 3 * Math.log10(n); } },
      { name: "2ⁿ", f: function (n) { return n * Math.log10(2); } },
      { name: "n!", f: function (n) { return lgamma(n + 1) / Math.LN10; } }
    ];

    function draw() {
      var n = Math.round(Math.pow(10, +nIn.value / 100));
      var budgetLog = langIn && langIn.value === "python" ? 7 : 8;
      clear(svg);

      var X0 = 150, X1 = 850, Y0 = 92, rowH = 36;
      var LOGMAX = 18;
      function px(l) { return X0 + Math.min(Math.max(l, 0), LOGMAX) / LOGMAX * (X1 - X0); }

      txt(svg, 16, 28, "What fits in one second at n = " + n.toLocaleString("en-GB"), "t-title");
      txt(svg, 16, 50, "Bar length is the number of steps on a log scale. The dashed line is the budget: 10^"
        + budgetLog + " steps per second.", "t-small t-muted");

      for (var g = 0; g <= LOGMAX; g += 3) {
        el("line", { x1: px(g), y1: Y0 - 14, x2: px(g), y2: Y0 + CLASSES.length * rowH - 8, "class": "grid-line" }, svg);
        txt(svg, px(g), Y0 + CLASSES.length * rowH + 12, "10^" + g, "t-small t-muted", "middle");
      }

      var best = null;
      for (var i = 0; i < CLASSES.length; i++) {
        var c = CLASSES[i], lg = c.f(n), y = Y0 + i * rowH;
        var over = lg > budgetLog + 1, edge = lg > budgetLog && !over;
        var cls = over ? "fill-trap" : (edge ? "fill-muted" : "fill-accent");
        el("rect", { x: X0, y: y - 13, width: Math.max(2, px(lg) - X0), height: 20, rx: 3, "class": cls }, svg);
        txt(svg, X0 - 12, y + 3, c.name, "t-body", "end");
        var label = lg > LOGMAX ? "far off the chart" : sci(Math.pow(10, lg)) + " steps";
        txt(svg, Math.min(px(lg) + 10, X1 - 4), y + 3,
          label + (over ? "  too slow" : (edge ? "  borderline" : "  fits")),
          over ? "t-small t-trap" : (edge ? "t-small t-muted" : "t-small t-accent"));
        if (!over && !edge) best = c.name;
      }

      el("line", { x1: px(budgetLog), y1: Y0 - 30, x2: px(budgetLog), y2: Y0 + CLASSES.length * rowH - 8, "class": "edge-trap dashed" }, svg);
      txt(svg, px(budgetLog), Y0 - 36, "budget 10^" + budgetLog, "t-small t-trap", "middle");

      nOut.textContent = n.toLocaleString("en-GB");
      readout.textContent = "At n = " + n.toLocaleString("en-GB") + " with a budget of 10^" + budgetLog
        + " steps per second, the most expensive complexity that comfortably fits is "
        + (best ? best : "none of these: even a linear pass is too slow, so you need sublinear work or a different model")
        + ". Read it backwards in an interview: the constraint tells you which algorithm they expect.";
    }

    nIn.addEventListener("input", draw);
    if (langIn) langIn.addEventListener("change", draw);
    draw();
  }

  /* ---------- Interactive Companions for Figures 2, 3, 4, 5 ---------- */
  var labStyle = document.createElement("style");
  labStyle.textContent = ".algorithm-lab{padding:20px;border:1px solid #8895a7;border-radius:12px;margin:24px 0}.algorithm-lab svg{width:100%;height:auto;display:block}.algorithm-lab button,.algorithm-lab select,.algorithm-lab input{font:inherit;padding:7px;margin:5px;max-width:100%;box-sizing:border-box}.algorithm-lab label{display:inline-block;margin:8px;max-width:100%}.algorithm-lab :focus-visible{outline:3px solid #d97706;outline-offset:3px}";
  document.head.appendChild(labStyle);

  function mountLab(prefix, title, controls) {
    var original = Array.from(document.querySelectorAll("svg[aria-label]")).find(function (s) {
      return (s.getAttribute("aria-label") || "").indexOf(prefix) === 0;
    });
    if (!original) return null;
    var root = document.createElement("section");
    root.className = "algorithm-lab";
    root.innerHTML = "<h3>" + title + "</h3>" + controls +
      "<div class=\"transport\"><button data-prev>Back</button><button data-next>Step</button><button data-play>Play</button><button data-reset>Reset</button></div>" +
      "<svg viewBox=\"0 0 900 350\" role=\"img\" aria-label=\"" + title + "\"></svg>" +
      "<p role=\"status\" aria-live=\"polite\"></p>";
    original.closest("figure").before(root);
    return root;
  }

  function labPlayer(root, build, draw) {
    var states = [], index = 0, timer = null;
    var svg = root.querySelector("svg"), status = root.querySelector("[role=status]"), play = root.querySelector("[data-play]");
    function stop() { clearInterval(timer); timer = null; play.textContent = "Play"; }
    function render() {
      clear(svg);
      draw(svg, states[index], status);
      root.querySelector("[data-prev]").disabled = (index === 0);
      root.querySelector("[data-next]").disabled = (index === states.length - 1);
      play.disabled = (index === states.length - 1);
      if (index === states.length - 1) stop();
    }
    function reset() { stop(); states = build(); index = 0; render(); }
    root.querySelector("[data-next]").onclick = function () { stop(); index = Math.min(index + 1, states.length - 1); render(); };
    root.querySelector("[data-prev]").onclick = function () { stop(); index = Math.max(0, index - 1); render(); };
    root.querySelector("[data-reset]").onclick = reset;
    play.onclick = function () {
      if (timer) { stop(); return; }
      play.textContent = "Pause";
      timer = setInterval(function () { index = Math.min(index + 1, states.length - 1); render(); }, 1200);
    };
    document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); });
    root.querySelectorAll("select,input").forEach(function (e) { e.addEventListener("input", reset); });
    reset();
  }

  // --- Companion 1: Decision Map (Figure 2) ---
  function decisionMap() {
    var root = mountLab(
      "Decision map from the problem statement to a pattern",
      "Problem-to-Pattern Decision Navigator",
      "<label>Problem Query / Cue <select class=\"dm-cue\"><option value=\"window_sum\" selected>\"Longest contiguous subarray with sum ≤ K\"</option><option value=\"next_greater\">\"First element to the right greater than current\"</option><option value=\"pair_sum\">\"Find two elements in sorted array summing to target\"</option><option value=\"min_days\">\"Minimum capacity to ship all packages in D days\"</option><option value=\"shortest_unweighted\">\"Fewest word transformations from start to target\"</option><option value=\"distinct_ways\">\"Count distinct ways to climb stairs or partition\"</option></select></label>"
    );
    if (!root) return;

    var mappings = {
      window_sum: {
        category: "Contiguous range / subarray",
        cue: "Subarray with constraint on sum/elements",
        why: "Monotone extension: expanding right increases sum, shrinking left decreases sum",
        pattern: "Sliding Window (Two Pointers)",
        complexity: "O(n) time, O(1) space"
      },
      next_greater: {
        category: "Nearest neighbour by value or nesting",
        cue: "Next greater element / daily temperatures",
        why: "Elements waiting for a larger successor form a monotonic decreasing stack",
        pattern: "Monotonic Stack",
        complexity: "O(n) time, O(n) space"
      },
      pair_sum: {
        category: "Sorted or sortable input",
        cue: "Two elements with target sum in sorted array",
        why: "If sum < target, left++ must increase; if sum > target, right-- must decrease",
        pattern: "Two Pointers (Inward)",
        complexity: "O(n) time, O(1) space"
      },
      min_days: {
        category: "Phrased as 'is x enough?' with monotone answer",
        cue: "Minimize maximum capacity / minimum speed",
        why: "If capacity X can ship in D days, any capacity Y > X also can (monotonic predicate)",
        pattern: "Binary Search on Answers",
        complexity: "O(n · log(range)) time, O(1) space"
      },
      shortest_unweighted: {
        category: "Items linked by relationships/edges",
        cue: "Fewest transformations / shortest unweighted path",
        why: "FIFO queue explores states in strictly non-decreasing distance order",
        pattern: "Breadth-First Search (BFS)",
        complexity: "O(V + E) time, O(V) space"
      },
      distinct_ways: {
        category: "Best or count over choices with overlapping subproblems",
        cue: "Count distinct sequences / climb stairs",
        why: "Optimal substructure: subproblems depend only on immediate prior states",
        pattern: "Dynamic Programming (DP)",
        complexity: "O(n) time, O(1) or O(n) space"
      }
    };

    labPlayer(root, function () {
      var cueKey = root.querySelector(".dm-cue").value;
      var data = mappings[cueKey];

      var steps = [
        {
          stage: 0, cueKey: cueKey, data: data,
          msg: "Problem Statement Cue: " + data.cue + ". Analyzing keyword signals."
        },
        {
          stage: 1, cueKey: cueKey, data: data,
          msg: "Branching to Category: \"" + data.category + "\". Testing problem invariant."
        },
        {
          stage: 2, cueKey: cueKey, data: data,
          msg: "Verifying \"Why it fits\": " + data.why + "."
        },
        {
          stage: 3, cueKey: cueKey, data: data,
          msg: "Recommended First Pattern: " + data.pattern + " (" + data.complexity + "). Invariant verified!"
        }
      ];
      return steps;
    }, function (svg, s, status) {
      el("rect", { x: 10, y: 10, width: 880, height: 260, rx: 8, fill: "#f8fafc", stroke: "#cbd5e1" }, svg);

      txt(svg, 25, 34, "Decision Map Traversal: Cue → Category → Invariant → Pattern", "t-title");

      // 4 Horizontal Stages
      var stageBoxes = [
        { title: "1. Problem Cue", desc: s.data.cue, x: 30, w: 190 },
        { title: "2. Category", desc: s.data.category, x: 245, w: 200 },
        { title: "3. Invariant (Why it fits)", desc: s.data.why, x: 470, w: 200 },
        { title: "4. Optimal Pattern", desc: s.data.pattern + "\n" + s.data.complexity, x: 695, w: 180 }
      ];

      stageBoxes.forEach(function (sb, idx) {
        var isReached = (s.stage >= idx);
        var isCurrent = (s.stage === idx);

        el("rect", {
          x: sb.x, y: 65, width: sb.w, height: 130, rx: 6,
          fill: isCurrent ? "#fef08a" : (isReached ? "#dcfce7" : "#ffffff"),
          stroke: isCurrent ? "#b45309" : (isReached ? "#16a34a" : "#cbd5e1"),
          "stroke-width": isCurrent ? 2 : 1
        }, svg);

        txt(svg, sb.x + 12, 88, sb.title, "t-small", "start");

        var descLines = sb.desc.split("\n");
        descLines.forEach(function (dl, lIdx) {
          var t = el("text", {
            x: sb.x + 12, y: 115 + lIdx * 18, fill: isReached ? "#0f172a" : "#94a3b8",
            "font-size": 11, "font-weight": idx === 3 ? "bold" : "normal"
          }, svg);
          t.textContent = dl.length > 28 ? dl.slice(0, 26) + "…" : dl;
        });

        if (idx < 3) {
          txt(svg, sb.x + sb.w + 4, 135, "→", "t-body", "start");
        }
      });

      // Bottom Invariant Card
      el("rect", { x: 30, y: 212, width: 845, height: 48, rx: 6, fill: "#ffffff", stroke: "#e2e8f0" }, svg);
      txt(svg, 45, 241, "Core Principle: Recognition is not memorization — it is matching problem properties to algorithm invariants.", "t-small", "start");

      // Status Bar
      el("rect", { x: 10, y: 280, width: 880, height: 60, rx: 6, fill: "#f8fafc", stroke: "#cbd5e1" }, svg);
      txt(svg, 25, 305, s.msg, "t-body", "start");
      txt(svg, 25, 326, "The 'why it fits' column is what you verify in step E before writing any code.", "t-small t-muted", "start");

      status.textContent = s.msg;
    });
  }

  // --- Companion 2: Five-Minute Protocol (Figure 3) ---
  function fiveMinuteProtocol() {
    var root = mountLab(
      "The five-minute protocol as six boxes in a row",
      "The Five-Minute Coding Interview Protocol",
      "<label>Scenario <select class=\"proto-scen\"><option value=\"sub_sum\" selected>Subarray Sum Equals K (Negative values break 2-pointer! Return loop triggered)</option><option value=\"water\">Trapping Rain Water (2 Pointers vs Monotonic Stack)</option><option value=\"meeting\">Meeting Rooms II (Min Heap on End Times)</option></select></label>"
    );
    if (!root) return;

    labPlayer(root, function () {
      var scen = root.querySelector(".proto-scen").value;
      var steps = [];

      if (scen === "sub_sum") {
        steps.push({
          step: 1, name: "1. Restate & Target", time: "0:45",
          msg: "Restate: Given array of integers (pos/neg) and target k, find total number of contiguous subarrays summing to k. Target: O(n) time, O(n) space."
        });
        steps.push({
          step: 2, name: "2. Two Examples", time: "1:30",
          msg: "Examples: Normal [1, 1, 1], k=2 (ans: 2). Edge case with negatives: [1, -1, 1, -1], k=0 (ans: 4). Negatives mean sum is non-monotonic!"
        });
        steps.push({
          step: 3, name: "3. Brute Force", time: "2:15",
          msg: "Brute force: Check all O(n²) subarrays and sum them in O(n³) or O(n²) with prefix sums. Bottleneck: repeated subarray recalculation."
        });
        steps.push({
          step: 4, name: "4. Bottleneck & Cue", time: "3:00",
          msg: "Cue: 'Contiguous subarray with sum = k'. Candidate pattern: Sliding window (Two pointers)."
        });
        steps.push({
          step: 5, name: "5. Plan with Invariant", time: "3:45", isFailure: true,
          msg: "⚠️ INVARIANT FAILURE! Sliding window requires monotonicity: expanding right must increase sum. Negative numbers destroy monotonicity!"
        });
        steps.push({
          step: 4, name: "4. Return to Cue (Loop)", time: "4:15", isRecovery: true,
          msg: "↩️ RETURN LOOP ACTIVATED: Fall back from Stage 5 to Stage 4. Re-evaluate: sum(i..j) = pref[j] − pref[i-1] = k  ==>  pref[i-1] = pref[j] − k. Pattern: Prefix Sum + Hash Map!"
        });
        steps.push({
          step: 6, name: "6. Say & Code", time: "5:00",
          msg: "Protocol Complete (5:00): Explain prefix sum hash map plan clearly, verify edge cases (sum=0 at start), and begin clean implementation!"
        });
      } else {
        steps.push({
          step: 1, name: "1. Restate & Target", time: "0:45",
          msg: "Restate problem and establish target complexity: O(n) time, O(1) space."
        });
        steps.push({
          step: 2, name: "2. Two Examples", time: "1:30",
          msg: "Two concrete examples: standard test case and one extreme edge case (empty or all-equal)."
        });
        steps.push({
          step: 3, name: "3. Brute Force", time: "2:15",
          msg: "State the obvious brute force and pinpoint the exact computational bottleneck."
        });
        steps.push({
          step: 4, name: "4. Bottleneck & Cue", time: "3:00",
          msg: "Map the bottleneck through a problem cue directly to an optimal pattern."
        });
        steps.push({
          step: 5, name: "5. Plan with Invariant", time: "3:45",
          msg: "State loop invariant, boundary handling, and confirm all edge cases hold."
        });
        steps.push({
          step: 6, name: "6. Say & Code", time: "5:00",
          msg: "Say plan to interviewer, get alignment, and code without hesitation!"
        });
      }

      return steps;
    }, function (svg, s, status) {
      el("rect", { x: 10, y: 10, width: 880, height: 260, rx: 8, fill: "#f8fafc", stroke: "#cbd5e1" }, svg);

      txt(svg, 25, 34, "The 5-Minute Routine: Restate → Examples → Brute Force → Cue → Plan → Code", "t-title");

      var boxes = [
        "1. Restate & Target",
        "2. Examples",
        "3. Brute Force",
        "4. Bottleneck & Cue",
        "5. Plan & Invariant",
        "6. Say & Code"
      ];

      var boxW = 125, boxH = 65, startX = 35, gap = 20;
      var by = 90;

      boxes.forEach(function (bTitle, idx) {
        var bx = startX + idx * (boxW + gap);
        var bNum = idx + 1;
        var isCurrent = (s.step === bNum);
        var isPast = (s.step > bNum && !s.isRecovery);

        var fill = isCurrent ? (s.isFailure ? "#fee2e2" : "#fef08a") : (isPast ? "#dcfce7" : "#ffffff");
        var stroke = isCurrent ? (s.isFailure ? "#ef4444" : "#b45309") : (isPast ? "#16a34a" : "#cbd5e1");

        el("rect", { x: bx, y: by, width: boxW, height: boxH, rx: 6, fill: fill, stroke: stroke, "stroke-width": isCurrent ? 2.5 : 1 }, svg);
        txt(svg, bx + boxW / 2, by + 28, bTitle, "t-small", "middle");

        if (idx < 5) {
          txt(svg, bx + boxW + 4, by + 36, "→", "t-body", "start");
        }
      });

      // Draw Return Loop from Step 5 to Step 4 if Failure / Recovery
      if (s.isFailure || s.isRecovery) {
        var x5 = startX + 4 * (boxW + gap) + boxW / 2;
        var x4 = startX + 3 * (boxW + gap) + boxW / 2;
        el("path", {
          d: "M " + x5 + " " + (by + boxH) + " Q " + ((x4 + x5) / 2) + " " + (by + boxH + 45) + " " + x4 + " " + (by + boxH),
          fill: "none", stroke: "#dc2626", "stroke-width": 2.5, "stroke-dasharray": "4,3"
        }, svg);
        txt(svg, (x4 + x5) / 2, by + boxH + 42, "↩ Return: pattern failed!", "t-small t-trap", "middle");
      }

      // Elapsed Time Badge
      el("rect", { x: 740, y: 195, width: 130, height: 35, rx: 5, fill: "#ffffff", stroke: "#e2e8f0" }, svg);
      txt(svg, 750, 218, "Elapsed: " + s.time + " / 5:00", "t-small", "start");

      // Invariant note
      el("rect", { x: 35, y: 195, width: 685, height: 35, rx: 5, fill: "#ffffff", stroke: "#e2e8f0" }, svg);
      txt(svg, 45, 218, "Key Discipline: Never write code until Stage 5 (Plan with Invariant) is validated.", "t-small", "start");

      // Status Bar
      el("rect", { x: 10, y: 280, width: 880, height: 60, rx: 6, fill: "#f8fafc", stroke: "#cbd5e1" }, svg);
      txt(svg, 25, 305, s.msg, "t-body", "start");
      txt(svg, 25, 326, "A return arrow goes from plan back to bottleneck when the pattern's property fails.", "t-small t-muted", "start");

      status.textContent = s.msg;
    });
  }

  // --- Companion 3: Recursion Tree (Figure 4) ---
  function recursionTree() {
    var root = mountLab(
      "Recursion tree for merge sort",
      "Merge Sort Recursion Tree: Master Theorem Work Summation",
      "<label>Input Size n <select class=\"rec-n\"><option value=\"8\" selected>n = 8 (3 levels)</option><option value=\"16\">n = 16 (4 levels)</option><option value=\"4\">n = 4 (2 levels)</option></select></label>" +
      "<label>Recurrence <select class=\"rec-algo\"><option value=\"mergesort\" selected>Merge Sort: T(n) = 2T(n/2) + O(n) → O(n log n)</option><option value=\"binarysearch\">Binary Search: T(n) = T(n/2) + O(1) → O(log n)</option></select></label>"
    );
    if (!root) return;

    labPlayer(root, function () {
      var n = parseInt(root.querySelector(".rec-n").value, 10);
      var algo = root.querySelector(".rec-algo").value;

      var levels = Math.round(Math.log2(n));
      var steps = [];

      steps.push({
        n: n, algo: algo, levels: levels, activeLevel: 0,
        msg: "Root level (depth 0): Problem size n = " + n + ". Non-recursive work = " + (algo === "mergesort" ? n : 1) + "."
      });

      for (var d = 1; d <= levels; d++) {
        var nodesCount = algo === "mergesort" ? Math.pow(2, d) : 1;
        var subSize = n / Math.pow(2, d);
        var workPerNode = (algo === "mergesort" ? subSize : 1);
        var levelWork = nodesCount * workPerNode;

        steps.push({
          n: n, algo: algo, levels: levels, activeLevel: d,
          nodesCount: nodesCount, subSize: subSize, levelWork: levelWork,
          msg: "Level " + d + ": " + nodesCount + " subproblem(s) of size " + subSize + ". Non-recursive work = " + nodesCount + " × " + workPerNode + " = " + levelWork + "."
        });
      }

      var totalWork = algo === "mergesort" ? (n * (levels + 1)) : (levels + 1);
      steps.push({
        n: n, algo: algo, levels: levels, activeLevel: levels + 1,
        totalWork: totalWork,
        msg: "Work summation complete! " + (levels + 1) + " levels, each summing to " + (algo === "mergesort" ? n : 1) + ". Total work = " +
          (algo === "mergesort" ? "O(n · log₂ n)" : "O(log₂ n)") + "! Leaves do constant work."
      });

      return steps;
    }, function (svg, s, status) {
      el("rect", { x: 10, y: 10, width: 880, height: 260, rx: 8, fill: "#f8fafc", stroke: "#cbd5e1" }, svg);

      txt(svg, 25, 32, "Recursion Tree for T(n) = " + (s.algo === "mergesort" ? "2T(n/2) + O(n)" : "T(n/2) + O(1)"), "t-title");

      // Left: Tree representation
      var maxD = Math.min(s.levels, 3);
      var treeY = 65;

      for (var d = 0; d <= maxD; d++) {
        var numNodes = (s.algo === "mergesort") ? Math.pow(2, d) : 1;
        var subSize = Math.max(1, s.n / Math.pow(2, d));
        var y = treeY + d * 45;
        var stepX = 520 / (numNodes + 1);

        var isLevelActive = (s.activeLevel === d || s.activeLevel > s.levels);

        for (var ni = 1; ni <= numNodes; ni++) {
          var x = 30 + ni * stepX;

          el("rect", {
            x: x - 18, y: y - 12, width: 36, height: 24, rx: 4,
            fill: isLevelActive ? "#dcfce7" : "#f1f5f9",
            stroke: isLevelActive ? "#16a34a" : "#94a3b8"
          }, svg);
          txt(svg, x, y + 4, String(subSize), "t-small", "middle");

          // Line to parent
          if (d > 0) {
            var parentNi = Math.ceil(ni / 2);
            var parentX = 30 + parentNi * (520 / (Math.pow(2, d - 1) + 1));
            var parentY = treeY + (d - 1) * 45;
            el("line", { x1: parentX, y1: parentY + 12, x2: x, y2: y - 12, stroke: "#cbd5e1", "stroke-width": 1 }, svg);
          }
        }
      }

      // Right: Level Sum Bar Chart
      el("rect", { x: 570, y: 50, width: 300, height: 185, rx: 6, fill: "#ffffff", stroke: "#e2e8f0" }, svg);
      txt(svg, 585, 75, "Level Work Sums:", "t-small", "start");

      for (var ld = 0; ld <= s.levels; ld++) {
        var ly = 100 + ld * 28;
        var isCurLevel = (s.activeLevel === ld || s.activeLevel > s.levels);
        var workVal = (s.algo === "mergesort" ? s.n : 1);

        txt(svg, 585, ly + 2, "Level " + ld + ":", "t-small", "start");
        el("rect", {
          x: 645, y: ly - 11, width: isCurLevel ? 150 : 0, height: 16, rx: 3,
          fill: "#93c5fd", stroke: "#2563eb"
        }, svg);
        txt(svg, 810, ly + 2, isCurLevel ? "= " + workVal : "", "t-small", "start");
      }

      txt(svg, 585, 220, "Total = " + (s.algo === "mergesort" ? (s.n + " × " + (s.levels + 1) + " = O(n log n)") : "O(log n)"), "t-small", "start");

      // Status Bar
      el("rect", { x: 10, y: 280, width: 880, height: 60, rx: 6, fill: "#f8fafc", stroke: "#cbd5e1" }, svg);
      txt(svg, 25, 305, s.msg, "t-body", "start");
      txt(svg, 25, 326, "Every level sums to n, and there are log₂ n levels, so the total work is n log n.", "t-small t-muted", "start");

      status.textContent = s.msg;
    });
  }

  // --- Companion 4: Stress Test (Figure 5) ---
  function stressTest() {
    var root = mountLab(
      "A stress test: a generator produces a tiny random input",
      "Automated Stress Testing & Oracle Counterexample Minimizer",
      "<label>Candidate Bug <select class=\"stress-bug\"><option value=\"off_by_one\" selected>Subtle Boundary Bug (fails when target equals min element)</option><option value=\"duplicates\">Duplicate Bug (fails when input has duplicates)</option><option value=\"empty\">Empty Input Bug (fails on n=0)</option></select></label>"
    );
    if (!root) return;

    labPlayer(root, function () {
      var bugType = root.querySelector(".stress-bug").value;

      var steps = [
        {
          iter: 0, input: null, brute: null, fast: null, isDiff: false,
          msg: "Stress test initialized. Generator produces tiny random inputs for candidate vs brute-force oracle."
        },
        {
          iter: 1, input: [4, 7, 9], brute: 2, fast: 2, isDiff: false,
          msg: "Test #1 on input [4, 7, 9]: Brute force = 2, Fast solution = 2. Outputs AGREE ✓. Size slowly increasing."
        },
        {
          iter: 2, input: [3, 8, 12, 15], brute: 1, fast: 1, isDiff: false,
          msg: "Test #2 on input [3, 8, 12, 15]: Brute force = 1, Fast solution = 1. Outputs AGREE ✓."
        },
        {
          iter: 3, input: bugType === "duplicates" ? [5, 5, 8] : (bugType === "empty" ? [] : [2, 6, 8]),
          brute: bugType === "duplicates" ? 1 : (bugType === "empty" ? 0 : 0),
          fast: bugType === "duplicates" ? 2 : (bugType === "empty" ? -1 : -1),
          isDiff: true,
          msg: "🚨 COUNTEREXAMPLE FOUND on Test #3! Brute force and Fast solution DISAGREE!"
        },
        {
          iter: 4, input: bugType === "duplicates" ? [5, 5] : (bugType === "empty" ? [] : [2]),
          brute: bugType === "duplicates" ? 1 : (bugType === "empty" ? 0 : 0),
          fast: bugType === "duplicates" ? 2 : (bugType === "empty" ? -1 : -1),
          isDiff: true, isMinimized: true,
          msg: "Minimizer: Delta-debugged to MINIMAL failing input " + (bugType === "duplicates" ? "[5, 5]" : (bugType === "empty" ? "[]" : "[2]")) + "! Saved as regression unit test."
        }
      ];

      return steps;
    }, function (svg, s, status) {
      el("rect", { x: 10, y: 10, width: 880, height: 260, rx: 8, fill: "#f8fafc", stroke: "#cbd5e1" }, svg);

      txt(svg, 25, 32, "Automated Stress Test Loop: Generator → Oracle & Candidate → Comparator", "t-title");

      // 4 Flow Boxes
      var boxes = [
        { title: "Random Generator", sub: "Tiny Inputs (n=0..10)", x: 40 },
        { title: "Brute Force (Oracle)", sub: "Slow, obviously correct", x: 260 },
        { title: "Fast Solution", sub: "Candidate algorithm", x: 480 },
        { title: "Compare & Minimize", sub: s.isDiff ? "DISAGREEMENT!" : "Outputs match", x: 700 }
      ];

      boxes.forEach(function (b, idx) {
        var isComp = (idx === 3);
        var fill = isComp ? (s.isDiff ? "#fee2e2" : "#dcfce7") : "#ffffff";
        var stroke = isComp ? (s.isDiff ? "#ef4444" : "#16a34a") : "#cbd5e1";

        el("rect", { x: b.x, y: 70, width: 160, height: 80, rx: 6, fill: fill, stroke: stroke, "stroke-width": 1.5 }, svg);
        txt(svg, b.x + 80, 102, b.title, "t-small", "middle");
        txt(svg, b.x + 80, 125, b.sub, isComp && s.isDiff ? "t-small t-trap" : "t-small t-muted", "middle");

        if (idx === 0) {
          txt(svg, 215, 105, "→", "t-body", "middle");
        } else if (idx === 1) {
          txt(svg, 435, 105, "→", "t-body", "middle");
        } else if (idx === 2) {
          txt(svg, 655, 105, "→", "t-body", "middle");
        }
      });

      // Feedback Arrow (Loop back to Generator if agree, or Stop if diff)
      if (!s.isDiff && s.iter > 0) {
        el("path", {
          d: "M 780 150 Q 450 210 120 150",
          fill: "none", stroke: "#16a34a", "stroke-width": 2, "stroke-dasharray": "4,3"
        }, svg);
        txt(svg, 450, 195, "Outputs agree: increase input size slowly and loop", "t-small", "middle");
      } else if (s.isDiff) {
        el("rect", { x: 40, y: 175, width: 820, height: 65, rx: 6, fill: "#fff1f2", stroke: "#fca5a5" }, svg);
        txt(svg, 55, 198, "Minimal Reproducing Counterexample Found: " + JSON.stringify(s.input), "t-body t-trap", "start");
        txt(svg, 55, 222, "Brute Force Output: " + s.brute + "  vs  Fast Solution Output: " + s.fast + " (Saved as permanent regression test)", "t-small", "start");
      }

      // Status Bar
      el("rect", { x: 10, y: 280, width: 880, height: 60, rx: 6, fill: "#f8fafc", stroke: "#cbd5e1" }, svg);
      txt(svg, 25, 305, s.msg, "t-body", "start");
      txt(svg, 25, 326, "A stress test stops you from deceiving yourself with hand-picked examples.", "t-small t-muted", "start");

      status.textContent = s.msg;
    });
  }

  function start() {
    try { budgetWidget(); } catch (e) { if (window.console) console.error(e); }
    try { decisionMap(); } catch (e) { if (window.console) console.error(e); }
    try { fiveMinuteProtocol(); } catch (e) { if (window.console) console.error(e); }
    try { recursionTree(); } catch (e) { if (window.console) console.error(e); }
    try { stressTest(); } catch (e) { if (window.console) console.error(e); }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
