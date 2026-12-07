/* Interactive widgets for math-counting.html: Pascal's triangle explorer and lattice-path counter.
   Vanilla JS, no libraries. Draws with the shared .dg diagram classes so both themes work. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  function el(tag, attrs, text) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) if (Object.prototype.hasOwnProperty.call(attrs, k)) e.setAttribute(k, attrs[k]);
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function clear(svg) { while (svg.firstChild) svg.removeChild(svg.firstChild); }
  function comb(n, k) {
    if (k < 0 || k > n) return 0;
    k = Math.min(k, n - k);
    var r = 1;
    for (var i = 1; i <= k; i++) r = r * (n - k + i) / i;
    return Math.round(r);
  }
  function fmt(x) { return x.toLocaleString("en-US"); }

  /* ---------- Widget 1: Pascal's triangle ---------- */
  function pascal() {
    var root = document.getElementById("viz-pascal");
    if (!root) return;
    var svg = root.querySelector("svg");
    var slider = document.getElementById("pascal-n");
    var out = document.getElementById("pascal-n-out");
    var odd = document.getElementById("pascal-odd");
    var readout = document.getElementById("pascal-readout");
    var sel = { r: 4, k: 2 };

    function draw() {
      var n = parseInt(slider.value, 10);
      out.textContent = n;
      if (sel.r > n) { sel.r = n; sel.k = Math.min(sel.k, n); }
      clear(svg);
      var rows = n + 1;
      var cw = Math.min(62, 880 / rows), rh = Math.min(46, 400 / rows);
      var w = cw - 4, h = rh - 6;
      for (var r = 0; r <= n; r++) {
        for (var k = 0; k <= r; k++) {
          var cx = 450 + (k - r / 2) * cw, cy = 10 + r * rh;
          var v = comb(r, k);
          var cls = "box";
          if (r === sel.r && k === sel.k) cls = "box-accent";
          else if (r === sel.r - 1 && (k === sel.k - 1 || k === sel.k)) cls = "box-drill";
          else if (odd.checked && v % 2 === 1) cls = "box-2";
          var g = el("g", { tabindex: "0", role: "button", "aria-label": "C(" + r + "," + k + ") = " + v, style: "cursor:pointer" });
          g.appendChild(el("rect", { x: cx - w / 2, y: cy, width: w, height: h, rx: 4, "class": cls }));
          var label = String(v);
          if (label.length * 7 > w - 4) label = label.length > 5 ? "…" : label;
          g.appendChild(el("text", { x: cx, y: cy + h / 2 + 4, "text-anchor": "middle", "class": "t-small" + (odd.checked && v % 2 === 0 && cls === "box" ? " t-muted" : "") }, label));
          (function (rr, kk) {
            g.addEventListener("click", function () { sel = { r: rr, k: kk }; draw(); });
            g.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); sel = { r: rr, k: kk }; draw(); } });
          })(r, k);
          svg.appendChild(g);
        }
      }
      var R = sel.r, K = sel.k, val = comb(R, K);
      var txt = "<b>C(" + R + "," + K + ") = " + fmt(val) + "</b>: the number of ways to choose " + K + " items from " + R + ". ";
      if (R === 0 || K === 0 || K === R) {
        txt += "Edge cell: there is exactly one way to choose nothing (or everything), so it is 1.";
      } else {
        txt += "Parents (highlighted): C(" + (R - 1) + "," + (K - 1) + ") + C(" + (R - 1) + "," + K + ") = " +
          fmt(comb(R - 1, K - 1)) + " + " + fmt(comb(R - 1, K)) + " = " + fmt(val) +
          ". Item " + R + " is either in the chosen set (choose the other " + (K - 1) + " from " + (R - 1) +
          ") or out (choose all " + K + " from " + (R - 1) + "). Formula: " + R + "! / (" + K + "! · " + (R - K) + "!).";
      }
      txt += " Row " + R + " sums to 2<sup>" + R + "</sup> = " + fmt(Math.pow(2, R)) + ".";
      readout.innerHTML = txt;
    }
    slider.addEventListener("input", draw);
    odd.addEventListener("change", draw);
    draw();
  }

  /* ---------- Widget 2: lattice paths ---------- */
  function lattice() {
    var root = document.getElementById("viz-lattice");
    if (!root) return;
    var svg = root.querySelector("svg");
    var sm = document.getElementById("lattice-m"), sn = document.getElementById("lattice-n");
    var om = document.getElementById("lattice-m-out"), on = document.getElementById("lattice-n-out");
    var diag = document.getElementById("lattice-diag");
    var btn = document.getElementById("lattice-new");
    var readout = document.getElementById("lattice-readout");
    var path = null;

    function randomPath(m, n, dyck) {
      for (var tries = 0; tries < 10000; tries++) {
        var a = [];
        for (var i = 0; i < m; i++) a.push("R");
        for (var j = 0; j < n; j++) a.push("U");
        for (var t = a.length - 1; t > 0; t--) {
          var s = Math.floor(Math.random() * (t + 1));
          var tmp = a[t]; a[t] = a[s]; a[s] = tmp;
        }
        if (!dyck) return a;
        var ok = true, x = 0, y = 0;
        for (var q = 0; q < a.length; q++) {
          if (a[q] === "R") x++; else y++;
          if (y > x) { ok = false; break; }
        }
        if (ok) return a;
      }
      var b = [];
      for (var z = 0; z < m; z++) { b.push("R"); b.push("U"); }
      return b;
    }

    function draw(newPath) {
      var dyck = diag.checked;
      if (dyck) { sn.value = sm.value; sn.disabled = true; } else { sn.disabled = false; }
      var m = parseInt(sm.value, 10), n = parseInt(sn.value, 10);
      om.textContent = m; on.textContent = n;
      if (newPath || !path || path.m !== m || path.n !== n || path.dyck !== dyck) {
        path = { m: m, n: n, dyck: dyck, moves: randomPath(m, n, dyck) };
      }
      clear(svg);
      var cell = Math.min(560 / m, 340 / n);
      var x0 = 60, y0 = 20 + n * cell;
      function P(x, y) { return [x0 + x * cell, y0 - y * cell]; }
      for (var i = 0; i <= m; i++) svg.appendChild(el("line", { x1: P(i, 0)[0], y1: P(i, 0)[1], x2: P(i, n)[0], y2: P(i, n)[1], "class": "grid-line" }));
      for (var j = 0; j <= n; j++) svg.appendChild(el("line", { x1: P(0, j)[0], y1: P(0, j)[1], x2: P(m, j)[0], y2: P(m, j)[1], "class": "grid-line" }));
      if (dyck) {
        var a = P(0, 0), b = P(m, n);
        svg.appendChild(el("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], "class": "edge-trap dashed" }));
      }
      var pts = [P(0, 0)], x = 0, y = 0;
      for (var q = 0; q < path.moves.length; q++) {
        if (path.moves[q] === "R") x++; else y++;
        pts.push(P(x, y));
      }
      svg.appendChild(el("polyline", { points: pts.map(function (p) { return p[0] + "," + p[1]; }).join(" "), "class": "edge-accent", "stroke-width": 3 }));
      var s = P(0, 0), e = P(m, n);
      svg.appendChild(el("circle", { cx: s[0], cy: s[1], r: 6, "class": "fill-accent" }));
      svg.appendChild(el("circle", { cx: e[0], cy: e[1], r: 6, "class": "fill-accent" }));
      svg.appendChild(el("text", { x: s[0] - 10, y: s[1] + 18, "class": "t-small t-muted" }, "start"));
      svg.appendChild(el("text", { x: e[0] + 10, y: e[1] + 4, "class": "t-small t-muted" }, "end"));

      var tx = 700, total = comb(m + n, n);
      svg.appendChild(el("text", { x: tx, y: 40, "class": "t-small t-muted" }, "moves: " + m + " R + " + n + " U"));
      svg.appendChild(el("text", { x: tx, y: 66, "class": "t-small t-muted" }, "all paths"));
      svg.appendChild(el("text", { x: tx, y: 96, "class": "t-big" }, fmt(total)));
      if (dyck) {
        var bad = comb(2 * n, n + 1), cat = total - bad;
        svg.appendChild(el("text", { x: tx, y: 130, "class": "t-small t-trap" }, "cross diagonal"));
        svg.appendChild(el("text", { x: tx, y: 156, "class": "t-title t-trap" }, "− " + fmt(bad)));
        svg.appendChild(el("text", { x: tx, y: 190, "class": "t-small t-accent" }, "never above it"));
        svg.appendChild(el("text", { x: tx, y: 222, "class": "t-big t-accent" }, fmt(cat)));
      }
      var str = path.moves.join("");
      var txt = "<b>C(" + (m + n) + "," + n + ") = " + fmt(total) + "</b> paths: every path is a word of " + (m + n) +
        " letters with " + n + " U's, so you only choose where the U's go. This one: <b>" + str + "</b>.";
      if (dyck) {
        txt += " Staying on or below the diagonal: C(" + 2 * n + "," + n + ") − C(" + 2 * n + "," + (n + 1) + ") = <b>" +
          fmt(total - comb(2 * n, n + 1)) + "</b>, the Catalan number C<sub>" + n + "</sub>. Read R as “(” and U as “)”: the path is a balanced bracket string.";
      }
      readout.innerHTML = txt;
    }
    sm.addEventListener("input", function () { draw(false); });
    sn.addEventListener("input", function () { draw(false); });
    diag.addEventListener("change", function () { draw(true); });
    btn.addEventListener("click", function () { draw(true); });
    draw(true);
  }

  /* ---------- Interactive Companions for Figures 1, 4, 5 ---------- */
  var labStyle = document.createElement("style");
  labStyle.textContent = ".combinatorics-lab{padding:20px;border:1px solid #8895a7;border-radius:12px;margin:24px 0}.combinatorics-lab svg{width:100%;height:auto;display:block}.combinatorics-lab button,.combinatorics-lab select,.combinatorics-lab input{font:inherit;padding:7px;margin:5px;max-width:100%;box-sizing:border-box}.combinatorics-lab label{display:inline-block;margin:8px;max-width:100%}.combinatorics-lab :focus-visible{outline:3px solid #d97706;outline-offset:3px}";
  document.head.appendChild(labStyle);

  function mountLab(prefix, title, controls) {
    var original = Array.from(document.querySelectorAll("svg[aria-label]")).find(function (s) {
      return (s.getAttribute("aria-label") || "").indexOf(prefix) === 0;
    });
    if (!original) return null;
    var root = document.createElement("section");
    root.className = "combinatorics-lab";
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

  // --- Companion 1: Decision tree and Rule of Product ---
  function decisionTree() {
    var root = mountLab(
      "A decision tree: 3 shirt branches",
      "Multiplication Principle: Sequential Choices as a Decision Tree",
      "<label>Shirts (Step 1) <select class=\"tree-s\"><option value=\"3\" selected>3 Shirts (White, Blue, Black)</option><option value=\"2\">2 Shirts (White, Blue)</option><option value=\"4\">4 Shirts (White, Blue, Black, Grey)</option></select></label>" +
      "<label>Trousers (Step 2) <select class=\"tree-t\"><option value=\"2\" selected>2 Trousers (Jeans, Chinos)</option><option value=\"3\">3 Trousers (Jeans, Chinos, Shorts)</option><option value=\"1\">1 Trouser (Jeans only)</option></select></label>" +
      "<label>Branching Condition <select class=\"tree-cond\"><option value=\"uniform\" selected>Uniform choices (S × T outfits)</option><option value=\"restricted\">Restricted: Black shirt forbids chinos (Breaks uniform branching)</option></select></label>"
    );
    if (!root) return;

    labPlayer(root, function () {
      var sCount = parseInt(root.querySelector(".tree-s").value, 10);
      var tCount = parseInt(root.querySelector(".tree-t").value, 10);
      var isRestricted = (root.querySelector(".tree-cond").value === "restricted");

      var shirtNames = ["White shirt", "Blue shirt", "Black shirt", "Grey shirt"].slice(0, sCount);
      var trouserNames = ["Jeans", "Chinos", "Shorts"].slice(0, tCount);

      var steps = [];

      // Step 0: Root start
      steps.push({
        stage: 0, sCount: sCount, tCount: tCount, isRestricted: isRestricted,
        shirtNames: shirtNames, trouserNames: trouserNames, activeShirt: null, activeTrouser: null,
        msg: "Start at the root. We choose an outfit through 2 sequential steps: first pick a shirt, then pick trousers."
      });

      // Step 1: Step 1 shirts
      steps.push({
        stage: 1, sCount: sCount, tCount: tCount, isRestricted: isRestricted,
        shirtNames: shirtNames, trouserNames: trouserNames, activeShirt: null, activeTrouser: null,
        msg: "Step 1: Pick a shirt. There are " + sCount + " distinct branches from the start node."
      });

      // Steps 2 .. sCount + 1: Traverse shirts
      var totalLeaves = 0;
      for (var si = 0; si < sCount; si++) {
        var availT = tCount;
        if (isRestricted && si === 2 && tCount > 1) { // Black shirt restriction
          availT = tCount - 1;
        }
        totalLeaves += availT;

        steps.push({
          stage: 2, sCount: sCount, tCount: tCount, isRestricted: isRestricted,
          shirtNames: shirtNames, trouserNames: trouserNames, activeShirt: si, activeTrouser: null,
          availT: availT,
          msg: "From \"" + shirtNames[si] + "\": sprout " + availT + " trouser branches." +
            (availT < tCount ? " ⚠️ RESTRICTION APPLIED: Chinos forbidden with black shirt!" : " (Uniform branching: exactly " + tCount + " options).")
        });
      }

      // Step Final: All leaves
      var formulaStr = isRestricted && sCount >= 3 && tCount > 1
        ? (sCount - 1) + " × " + tCount + " + " + (tCount - 1) + " = " + totalLeaves + " outfits"
        : sCount + " × " + tCount + " = " + totalLeaves + " outfits";

      steps.push({
        stage: 3, sCount: sCount, tCount: tCount, isRestricted: isRestricted,
        shirtNames: shirtNames, trouserNames: trouserNames, activeShirt: null, activeTrouser: null,
        totalLeaves: totalLeaves,
        msg: "Total leaves = " + formulaStr + ". " +
          (isRestricted && sCount >= 3 && tCount > 1
            ? "When branching is non-uniform, pure multiplication fails and cases must be summed!"
            : "Rule of Product holds: every branch sprouts the SAME number of sub-branches, so c₁ × c₂ counts all leaves.")
      });

      return steps;
    }, function (svg, s, status) {
      // Background panels
      svg.appendChild(el("rect", { x: 10, y: 10, width: 880, height: 260, rx: 8, fill: "#f8fafc", stroke: "#cbd5e1" }));

      // Root Node
      svg.appendChild(el("rect", { x: 400, y: 20, width: 100, height: 28, rx: 5, fill: "#e2e8f0", stroke: "#64748b" }));
      svg.appendChild(el("text", { x: 450, y: 38, "text-anchor": "middle", fill: "#1e293b", "font-size": 12, "font-weight": "bold" }, "start: outfit"));

      var sCount = s.sCount;
      var startX = 60;
      var shirtW = 110;
      var spacing = (880 - 2 * startX) / (sCount > 1 ? (sCount - 1) : 1);
      var shirtY = 90;
      var trouserY = 175;

      // Draw Shirt Nodes and Edges from root
      var shirtXs = [];
      for (var i = 0; i < sCount; i++) {
        var sx = (sCount === 1) ? 450 : (startX + i * spacing);
        shirtXs.push(sx);

        var isActiveShirt = (s.activeShirt === i || s.stage === 1 || s.stage === 3);
        svg.appendChild(el("line", {
          x1: 450, y1: 48, x2: sx, y2: shirtY,
          stroke: isActiveShirt ? "#2563eb" : "#cbd5e1",
          "stroke-width": isActiveShirt ? 2 : 1
        }));

        var isBlackRestricted = (s.isRestricted && i === 2);
        svg.appendChild(el("rect", {
          x: sx - shirtW / 2, y: shirtY, width: shirtW, height: 32, rx: 5,
          fill: (s.activeShirt === i) ? "#fef08a" : (isBlackRestricted ? "#fee2e2" : "#bfdbfe"),
          stroke: (s.activeShirt === i) ? "#b45309" : (isBlackRestricted ? "#ef4444" : "#3b82f6"),
          "stroke-width": 1.5
        }));
        svg.appendChild(el("text", {
          x: sx, y: shirtY + 20, "text-anchor": "middle", fill: "#1e293b", "font-size": 12, "font-weight": "bold"
        }, s.shirtNames[i]));
      }

      // Draw Trouser branches for each shirt
      var leafCount = 0;
      for (var si = 0; si < sCount; si++) {
        var sx = shirtXs[si];
        var numT = s.tCount;
        if (s.isRestricted && si === 2 && s.tCount > 1) numT = s.tCount - 1;

        var subSpan = Math.min(170, spacing * 0.95);
        var subStart = sx - subSpan / 2;
        var subStep = numT > 1 ? subSpan / (numT - 1) : 0;

        for (var ti = 0; ti < numT; ti++) {
          leafCount++;
          var tx = (numT === 1) ? sx : (subStart + ti * subStep);
          var isCurrent = (s.activeShirt === si || s.stage === 3);

          svg.appendChild(el("line", {
            x1: sx, y1: shirtY + 32, x2: tx, y2: trouserY,
            stroke: isCurrent ? "#16a34a" : "#e2e8f0",
            "stroke-width": isCurrent ? 1.8 : 1
          }));

          var tw = 58;
          svg.appendChild(el("rect", {
            x: tx - tw / 2, y: trouserY, width: tw, height: 26, rx: 4,
            fill: isCurrent ? "#dcfce7" : "#f1f5f9",
            stroke: isCurrent ? "#16a34a" : "#cbd5e1"
          }));
          svg.appendChild(el("text", {
            x: tx, y: trouserY + 17, "text-anchor": "middle", fill: "#1e293b", "font-size": 10
          }, s.trouserNames[ti]));

          // Leaf outfit label
          if (s.stage >= 2) {
            svg.appendChild(el("circle", { cx: tx, cy: trouserY + 40, r: 4, fill: "#2563eb" }));
            svg.appendChild(el("text", {
              x: tx, y: trouserY + 54, "text-anchor": "middle", fill: "#475569", "font-size": 9
            }, "#" + leafCount));
          }
        }
      }

      // Bottom Invariant Card
      svg.appendChild(el("rect", { x: 20, y: 220, width: 860, height: 42, rx: 6, fill: "#ffffff", stroke: "#e2e8f0" }));
      svg.appendChild(el("text", { x: 35, y: 245, fill: "#0f172a", "font-size": 13, "font-weight": "bold" },
        s.isRestricted && s.sCount >= 3 && s.tCount > 1
          ? "Non-uniform branching: Outfits = (S - 1) × T + (T - 1) = " + leafCount + " (Product rule requires identical branch sizes!)"
          : "Uniform branching: Outfits = " + s.sCount + " shirts × " + s.tCount + " trousers = " + leafCount + " total leaves."
      ));

      // Status Bar
      svg.appendChild(el("rect", { x: 10, y: 280, width: 880, height: 60, rx: 6, fill: "#f8fafc", stroke: "#cbd5e1" }));
      svg.appendChild(el("text", { x: 25, y: 305, fill: "#0f172a", "font-size": 13, "font-weight": "bold" }, s.msg));
      svg.appendChild(el("text", { x: 25, y: 326, fill: "#64748b", "font-size": 11 },
        "Sequential choices multiply because every branch grows the same number of sub-branches: c₁ × c₂ × ... × cₖ."
      ));

      status.textContent = s.msg;
    });
  }

  // --- Companion 2: Stars and Bars theorem ---
  function starsAndBars() {
    var root = mountLab(
      "Seven stars and two bars in a row",
      "Stars and Bars: Distributing Identical Items into Distinct Bins",
      "<label>Cookies n (Stars) <select class=\"sb-n\"><option value=\"7\" selected>7 Cookies</option><option value=\"5\">5 Cookies</option><option value=\"8\">8 Cookies</option></select></label>" +
      "<label>Children k (Bins) <select class=\"sb-k\"><option value=\"3\" selected>3 Children (A, B, C)</option><option value=\"2\">2 Children (A, B)</option><option value=\"4\">4 Children (A, B, C, D)</option></select></label>" +
      "<label>Constraint <select class=\"sb-rule\"><option value=\"nonneg\" selected>Empty bins allowed (aᵢ ≥ 0): C(n + k − 1, k − 1)</option><option value=\"pos\">At least 1 each (aᵢ ≥ 1): C(n − 1, k − 1)</option></select></label>" +
      "<label>Sample Partition <select class=\"sb-sample\"><option value=\"balanced\" selected>Balanced distribution (e.g. 2, 3, 2)</option><option value=\"empty\">Empty bin (e.g. 0, 5, 2)</option><option value=\"all_in_one\">All to child A</option></select></label>"
    );
    if (!root) return;

    labPlayer(root, function () {
      var n = parseInt(root.querySelector(".sb-n").value, 10);
      var k = parseInt(root.querySelector(".sb-k").value, 10);
      var rule = root.querySelector(".sb-rule").value;
      var sampleType = root.querySelector(".sb-sample").value;

      var numBars = k - 1;
      var totalPositions = n + numBars;
      var childNames = ["Child A", "Child B", "Child C", "Child D"].slice(0, k);

      // Determine partition counts [a_1, a_2, ..., a_k] based on sampleType
      var partition = [];
      if (rule === "pos") {
        // Must have at least 1 in each
        var rem = n - k;
        if (rem < 0) rem = 0;
        partition = Array(k).fill(1);
        if (sampleType === "all_in_one") {
          partition[0] += rem;
        } else if (sampleType === "empty") {
          partition[1] += rem;
        } else {
          for (var r = 0; r < rem; r++) partition[r % k]++;
        }
      } else {
        // Non-negative
        if (sampleType === "all_in_one") {
          partition = Array(k).fill(0);
          partition[0] = n;
        } else if (sampleType === "empty") {
          partition = Array(k).fill(0);
          partition[1] = Math.ceil(n * 0.7);
          partition[k - 1] = n - partition[1];
        } else {
          // Balanced
          partition = Array(k).fill(0);
          var base = Math.floor(n / k), extra = n % k;
          for (var ci = 0; ci < k; ci++) {
            partition[ci] = base + (ci < extra ? 1 : 0);
          }
        }
      }

      // Build row slots array: 'star' or 'bar'
      var slots = [];
      for (var pi = 0; pi < k; pi++) {
        for (var si = 0; si < partition[pi]; si++) slots.push("star");
        if (pi < k - 1) slots.push("bar");
      }

      var totalComb = rule === "pos" ? comb(n - 1, k - 1) : comb(n + k - 1, k - 1);

      var steps = [];

      // Step 0: Setup
      steps.push({
        stage: 0, n: n, k: k, rule: rule, slots: slots, partition: partition, childNames: childNames, totalComb: totalComb,
        msg: "Setup: We have " + n + " identical cookies to divide among " + k + " children (" + childNames.join(", ") + ")."
      });

      // Step 1: Bijection concept
      steps.push({
        stage: 1, n: n, k: k, rule: rule, slots: slots, partition: partition, childNames: childNames, totalComb: totalComb,
        msg: "The cookies are identical (interchangeable), so only the counts (a, b, ...) matter: a + b + ... = " + n + "."
      });

      // Step 2: Laying out slots
      steps.push({
        stage: 2, n: n, k: k, rule: rule, slots: slots, partition: partition, childNames: childNames, totalComb: totalComb,
        msg: "Represent as a row of " + n + " stars and " + numBars + " divider bars occupying " + slots.length + " total positions."
      });

      // Step 3: Partition inspection
      var partStr = partition.map(function (c, idx) { return childNames[idx] + " gets " + c; }).join(", ");
      steps.push({
        stage: 3, n: n, k: k, rule: rule, slots: slots, partition: partition, childNames: childNames, totalComb: totalComb,
        msg: "Active distribution: " + partStr + ". Left of bar 1 goes to " + childNames[0] + ", between bars to next, and so on."
      });

      // Step 4: Combinatorial formula
      var formStr = rule === "pos"
        ? "At least 1 each: C(n − 1, k − 1) = C(" + (n - 1) + ", " + (k - 1) + ") = " + fmt(totalComb) + " ways."
        : "Empty bins allowed: C(n + k − 1, k − 1) = C(" + (n + k - 1) + ", " + (k - 1) + ") = " + fmt(totalComb) + " ways.";

      steps.push({
        stage: 4, n: n, k: k, rule: rule, slots: slots, partition: partition, childNames: childNames, totalComb: totalComb,
        msg: "Combinatorial bijection: Every arrangement of stars and bars is a valid distribution! Total = " + formStr
      });

      return steps;
    }, function (svg, s, status) {
      svg.appendChild(el("rect", { x: 10, y: 10, width: 880, height: 260, rx: 8, fill: "#f8fafc", stroke: "#cbd5e1" }));

      // Title Banner
      svg.appendChild(el("text", { x: 25, y: 35, fill: "#0f172a", "font-size": 14, "font-weight": "bold" },
        "Arrangement of " + s.n + " Stars and " + (s.k - 1) + " Bars (" + s.slots.length + " Positions)"
      ));

      // Draw Slots Row
      var totalSlots = s.slots.length;
      var startX = 60;
      var totalW = 760;
      var stepX = totalW / (totalSlots > 1 ? (totalSlots - 1) : 1);
      var rowY = 100;

      for (var idx = 0; idx < totalSlots; idx++) {
        var sx = startX + idx * stepX;
        var type = s.slots[idx];

        // Position index label
        svg.appendChild(el("text", {
          x: sx, y: rowY - 32, "text-anchor": "middle", fill: "#64748b", "font-size": 11
        }, String(idx + 1)));

        if (type === "star") {
          svg.appendChild(el("circle", { cx: sx, cy: rowY, r: 18, fill: "#fef08a", stroke: "#d97706", "stroke-width": 2 }));
          svg.appendChild(el("text", { x: sx, y: rowY + 5, "text-anchor": "middle", fill: "#b45309", "font-size": 14 }, "★"));
        } else {
          // Divider Bar
          svg.appendChild(el("line", {
            x1: sx, y1: rowY - 26, x2: sx, y2: rowY + 26,
            stroke: "#2563eb", "stroke-width": 5, "stroke-linecap": "round"
          }));
          svg.appendChild(el("text", {
            x: sx, y: rowY + 42, "text-anchor": "middle", fill: "#1d4ed8", "font-size": 11, "font-weight": "bold"
          }, "bar"));
        }
      }

      // Draw Child partition badges
      var badgeW = Math.min(180, 840 / s.k);
      for (var ci = 0; ci < s.k; ci++) {
        var bx = 450 + (ci - (s.k - 1) / 2) * (badgeW + 20);
        var by = 165;
        var count = s.partition[ci];

        svg.appendChild(el("rect", {
          x: bx - badgeW / 2, y: by, width: badgeW, height: 44, rx: 6,
          fill: count === 0 ? "#fee2e2" : "#dcfce7",
          stroke: count === 0 ? "#ef4444" : "#16a34a",
          "stroke-width": 1.5
        }));
        svg.appendChild(el("text", {
          x: bx, y: by + 18, "text-anchor": "middle", fill: "#0f172a", "font-size": 12, "font-weight": "bold"
        }, s.childNames[ci]));
        svg.appendChild(el("text", {
          x: bx, y: by + 34, "text-anchor": "middle", fill: count === 0 ? "#b91c1c" : "#166534", "font-size": 11
        }, count === 0 ? "gets 0 (empty bin)" : "gets " + count + " cookies"));
      }

      // Summary Card
      svg.appendChild(el("rect", { x: 20, y: 220, width: 860, height: 42, rx: 6, fill: "#ffffff", stroke: "#e2e8f0" }));
      var formulaText = (s.rule === "pos")
        ? "At least 1 cookie each: C(n − 1, k − 1) = C(" + (s.n - 1) + ", " + (s.k - 1) + ") = " + fmt(s.totalComb) + " total distributions."
        : "Empty bins allowed: C(n + k − 1, k − 1) = C(" + (s.n + s.k - 1) + ", " + (s.k - 1) + ") = " + fmt(s.totalComb) + " total distributions.";

      svg.appendChild(el("text", { x: 35, y: 245, fill: "#0f172a", "font-size": 13, "font-weight": "bold" }, formulaText));

      // Status Bar
      svg.appendChild(el("rect", { x: 10, y: 280, width: 880, height: 60, rx: 6, fill: "#f8fafc", stroke: "#cbd5e1" }));
      svg.appendChild(el("text", { x: 25, y: 305, fill: "#0f172a", "font-size": 13, "font-weight": "bold" }, s.msg));
      svg.appendChild(el("text", { x: 25, y: 326, fill: "#64748b", "font-size": 11 },
        "A distribution of identical items is just an arrangement of stars and bars: choose which positions hold bars."
      ));

      status.textContent = s.msg;
    });
  }

  // --- Companion 3: Principle of Inclusion-Exclusion (PIE) ---
  function inclusionExclusion() {
    var root = mountLab(
      "Venn diagram: set A of even numbers and set B of multiples of 3 overlap",
      "Principle of Inclusion-Exclusion (PIE) & Venn Explorer",
      "<label>Universe [1..N] <select class=\"pie-n\"><option value=\"10\" selected>1 to 10 (Book example)</option><option value=\"20\">1 to 20</option><option value=\"30\">1 to 30</option></select></label>" +
      "<label>Sets <select class=\"pie-rule\"><option value=\"2_3\" selected>A: Even (÷2), B: Multiples of 3 (÷3)</option><option value=\"3_5\">A: Multiples of 3, B: Multiples of 5</option><option value=\"2_5\">A: Even (÷2), B: Multiples of 5</option></select></label>"
    );
    if (!root) return;

    labPlayer(root, function () {
      var n = parseInt(root.querySelector(".pie-n").value, 10);
      var rule = root.querySelector(".pie-rule").value;

      var divA = 2, divB = 3;
      var nameA = "Even (÷2)", nameB = "Multiples of 3 (÷3)";
      if (rule === "3_5") { divA = 3; divB = 5; nameA = "Multiples of 3 (÷3)"; nameB = "Multiples of 5 (÷5)"; }
      if (rule === "2_5") { divA = 2; divB = 5; nameA = "Even (÷2)"; nameB = "Multiples of 5 (÷5)"; }

      function gcd(a, b) { return b === 0 ? a : gcd(b, a % b); }
      var lcm = (divA * divB) / gcd(divA, divB);

      var universe = [];
      for (var i = 1; i <= n; i++) universe.push(i);

      var onlyA = universe.filter(function (x) { return x % divA === 0 && x % divB !== 0; });
      var onlyB = universe.filter(function (x) { return x % divB === 0 && x % divA !== 0; });
      var both = universe.filter(function (x) { return x % divA === 0 && x % divB === 0; });
      var neither = universe.filter(function (x) { return x % divA !== 0 && x % divB !== 0; });

      var sizeA = onlyA.length + both.length;
      var sizeB = onlyB.length + both.length;
      var sizeBoth = both.length;
      var unionSize = sizeA + sizeB - sizeBoth;

      var steps = [];

      // Step 0: Universe
      steps.push({
        stage: 0, n: n, divA: divA, divB: divB, nameA: nameA, nameB: nameB,
        onlyA: onlyA, onlyB: onlyB, both: both, neither: neither,
        sizeA: sizeA, sizeB: sizeB, sizeBoth: sizeBoth, unionSize: unionSize,
        msg: "Universe U = {1, 2, ..., " + n + "} (" + n + " elements). We want to count numbers in Set A OR Set B."
      });

      // Step 1: Set A
      steps.push({
        stage: 1, n: n, divA: divA, divB: divB, nameA: nameA, nameB: nameB,
        onlyA: onlyA, onlyB: onlyB, both: both, neither: neither,
        sizeA: sizeA, sizeB: sizeB, sizeBoth: sizeBoth, unionSize: unionSize,
        msg: "Step 1: Count Set A (" + nameA + "). |A| = ⌊" + n + "/" + divA + "⌋ = " + sizeA + " elements: {" + (onlyA.concat(both).sort(function (a, b) { return a - b; }).join(", ")) + "}."
      });

      // Step 2: Set B
      steps.push({
        stage: 2, n: n, divA: divA, divB: divB, nameA: nameA, nameB: nameB,
        onlyA: onlyA, onlyB: onlyB, both: both, neither: neither,
        sizeA: sizeA, sizeB: sizeB, sizeBoth: sizeBoth, unionSize: unionSize,
        msg: "Step 2: Count Set B (" + nameB + "). |B| = ⌊" + n + "/" + divB + "⌋ = " + sizeB + " elements: {" + (onlyB.concat(both).sort(function (a, b) { return a - b; }).join(", ")) + "}."
      });

      // Step 3: Overlap Trap
      steps.push({
        stage: 3, n: n, divA: divA, divB: divB, nameA: nameA, nameB: nameB,
        onlyA: onlyA, onlyB: onlyB, both: both, neither: neither,
        sizeA: sizeA, sizeB: sizeB, sizeBoth: sizeBoth, unionSize: unionSize,
        msg: "⚠️ THE OVERLAP TRAP: Naive sum |A| + |B| = " + sizeA + " + " + sizeB + " = " + (sizeA + sizeB) + " counts the intersection {" + both.join(", ") + "} TWICE!"
      });

      // Step 4: Inclusion-Exclusion Subtraction
      steps.push({
        stage: 4, n: n, divA: divA, divB: divB, nameA: nameA, nameB: nameB,
        onlyA: onlyA, onlyB: onlyB, both: both, neither: neither,
        sizeA: sizeA, sizeB: sizeB, sizeBoth: sizeBoth, unionSize: unionSize,
        msg: "Fix by subtraction: |A ∪ B| = |A| + |B| − |A ∩ B| = " + sizeA + " + " + sizeB + " − " + sizeBoth + " = " + unionSize + " distinct elements."
      });

      // Step 5: Complement
      steps.push({
        stage: 5, n: n, divA: divA, divB: divB, nameA: nameA, nameB: nameB,
        onlyA: onlyA, onlyB: onlyB, both: both, neither: neither,
        sizeA: sizeA, sizeB: sizeB, sizeBoth: sizeBoth, unionSize: unionSize,
        msg: "Complement trick: Elements in neither set = N − |A ∪ B| = " + n + " − " + unionSize + " = " + neither.length + " elements: {" + neither.join(", ") + "}."
      });

      return steps;
    }, function (svg, s, status) {
      // Left Box: Venn Diagram
      svg.appendChild(el("rect", { x: 10, y: 10, width: 510, height: 260, rx: 8, fill: "#f8fafc", stroke: "#cbd5e1" }));
      svg.appendChild(el("text", { x: 25, y: 32, fill: "#1e293b", "font-size": 13, "font-weight": "bold" }, "Venn Diagram of Universe [1.." + s.n + "]"));

      var r = 90;
      var cAx = 210, cAy = 145;
      var cBx = 320, cBy = 145;

      // Circle A
      var fillA = (s.stage >= 1) ? "#93c5fd" : "#e2e8f0";
      svg.appendChild(el("circle", { cx: cAx, cy: cAy, r: r, fill: fillA, opacity: "0.55", stroke: "#2563eb", "stroke-width": 2 }));

      // Circle B
      var fillB = (s.stage >= 2) ? "#fed7aa" : "#e2e8f0";
      svg.appendChild(el("circle", { cx: cBx, cy: cBy, r: r, fill: fillB, opacity: "0.55", stroke: "#d97706", "stroke-width": 2 }));

      // Set Labels above circles
      svg.appendChild(el("text", { x: cAx - 40, y: 45, "text-anchor": "middle", fill: "#1d4ed8", "font-size": 12, "font-weight": "bold" }, "Set A: " + s.nameA));
      svg.appendChild(el("text", { x: cBx + 40, y: 45, "text-anchor": "middle", fill: "#b45309", "font-size": 12, "font-weight": "bold" }, "Set B: " + s.nameB));

      // Elements inside Only A
      var textOnlyA = s.onlyA.slice(0, 10).join("  ");
      svg.appendChild(el("text", { x: cAx - 45, y: cAy + 5, "text-anchor": "middle", fill: "#1e293b", "font-size": 13, "font-weight": "bold" }, textOnlyA));

      // Elements inside Intersection (Both)
      var textBoth = s.both.join("  ");
      var isTrap = (s.stage === 3);
      svg.appendChild(el("text", {
        x: (cAx + cBx) / 2, y: cAy + 5, "text-anchor": "middle",
        fill: isTrap ? "#dc2626" : "#0f172a",
        "font-size": isTrap ? 17 : 14,
        "font-weight": "bold"
      }, textBoth));

      if (isTrap) {
        svg.appendChild(el("text", {
          x: (cAx + cBx) / 2, y: cAy + 25, "text-anchor": "middle",
          fill: "#dc2626", "font-size": 10, "font-weight": "bold"
        }, "(counted 2× in sum!)"));
      }

      // Elements inside Only B
      var textOnlyB = s.onlyB.slice(0, 10).join("  ");
      svg.appendChild(el("text", { x: cBx + 45, y: cBy + 5, "text-anchor": "middle", fill: "#1e293b", "font-size": 13, "font-weight": "bold" }, textOnlyB));

      // Elements Outside (Neither)
      var textNeither = "Outside (neither): " + s.neither.slice(0, 8).join(", ") + (s.neither.length > 8 ? "…" : "");
      svg.appendChild(el("text", { x: 25, y: 255, fill: "#64748b", "font-size": 11 }, textNeither));

      // Right Box: Arithmetic & Invariant Table
      svg.appendChild(el("rect", { x: 530, y: 10, width: 360, height: 260, rx: 8, fill: "#f8fafc", stroke: "#cbd5e1" }));
      svg.appendChild(el("text", { x: 545, y: 32, fill: "#1e293b", "font-size": 13, "font-weight": "bold" }, "Inclusion-Exclusion Arithmetic"));

      var rows = [
        { label: "|A| (" + s.nameA + ")", val: s.sizeA, color: "#1d4ed8", sign: "+" },
        { label: "|B| (" + s.nameB + ")", val: s.sizeB, color: "#b45309", sign: "+" },
        { label: "Naive sum: |A| + |B|", val: s.sizeA + s.sizeB, color: "#dc2626", sign: "=" },
        { label: "Overcounted |A ∩ B|", val: s.sizeBoth, color: "#dc2626", sign: "−" },
        { label: "Correct Union |A ∪ B|", val: s.unionSize, color: "#16a34a", sign: "=" }
      ];

      for (var rIdx = 0; rIdx < rows.length; rIdx++) {
        var row = rows[rIdx];
        var ry = 62 + rIdx * 28;
        if (rIdx === 4) {
          svg.appendChild(el("rect", { x: 540, y: ry - 16, width: 340, height: 24, rx: 4, fill: "#dcfce7" }));
        }
        svg.appendChild(el("text", { x: 545, y: ry, fill: "#334155", "font-size": 12 }, row.label));
        svg.appendChild(el("text", { x: 840, y: ry, fill: row.color, "font-size": 13, "font-weight": "bold", "text-anchor": "end" }, row.sign + " " + row.val));
      }

      // Invariant Box at bottom right
      svg.appendChild(el("rect", { x: 540, y: 202, width: 340, height: 58, rx: 6, fill: "#ffffff", stroke: "#e2e8f0" }));
      svg.appendChild(el("text", { x: 550, y: 220, fill: "#0f172a", "font-size": 11, "font-weight": "bold" }, "The Alternating-Sum Invariant:"));
      svg.appendChild(el("text", { x: 550, y: 236, fill: "#475569", "font-size": 10 }, "|A ∪ B| = |A| + |B| − |A ∩ B|"));
      svg.appendChild(el("text", { x: 550, y: 250, fill: "#166534", "font-size": 10, "font-weight": "bold" }, "Elements in intersection counted 1 + 1 − 1 = 1 time!"));

      // Status Bar
      svg.appendChild(el("rect", { x: 10, y: 280, width: 880, height: 60, rx: 6, fill: "#f8fafc", stroke: "#cbd5e1" }));
      svg.appendChild(el("text", { x: 25, y: 305, fill: "#0f172a", "font-size": 13, "font-weight": "bold" }, s.msg));
      svg.appendChild(el("text", { x: 25, y: 326, fill: "#64748b", "font-size": 11 },
        "Adding the two circles counts the lens in the middle twice; subtract it once to restore the exact count."
      ));

      status.textContent = s.msg;
    });
  }

  function init() {
    try { pascal(); } catch (err) { if (window.console) console.error(err); }
    try { lattice(); } catch (err) { if (window.console) console.error(err); }
    try { decisionTree(); } catch (err) { if (window.console) console.error(err); }
    try { starsAndBars(); } catch (err) { if (window.console) console.error(err); }
    try { inclusionExclusion(); } catch (err) { if (window.console) console.error(err); }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
