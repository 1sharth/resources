/* Interactive widgets for sys-napkin.html.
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
  function fmt(v, d) {
    if (d === undefined) d = 1;
    if (!isFinite(v)) return "∞";
    return v.toFixed(d).replace("-", "−");
  }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* One server, random arrivals, random service times. Returns the measured
     average time in the system, which should land on S / (1 - rho). The first
     `warm` requests are discarded so the empty-system start does not drag the
     average down. */
  function mm1Sim(rho, S, n, seed, warm) {
    var rnd = mulberry32(seed);
    var lam = rho / S;
    var t = 0, freeAt = 0, total = 0, counted = 0;
    for (var i = 0; i < n; i++) {
      t += -Math.log(1 - rnd()) / lam;
      var start = t > freeAt ? t : freeAt;
      freeAt = start + (-Math.log(1 - rnd()) * S);
      if (i >= warm) { total += freeAt - t; counted++; }
    }
    return total / counted;
  }

  function queueWidget() {
    var mount = document.getElementById("viz-queue");
    if (!mount) return;
    var svg = mount.querySelector("svg");
    var rhoIn = document.getElementById("q-rho");
    var rhoOut = document.getElementById("q-rho-out");
    var sIn = document.getElementById("q-s");
    var sOut = document.getElementById("q-s-out");
    var bump = document.getElementById("q-bump");
    var simBtn = document.getElementById("q-sim");
    var resetBtn = document.getElementById("q-reset");
    var readout = document.getElementById("q-readout");
    if (!svg || !rhoIn || !sIn) return;

    var X0 = 100, X1 = 860, Y0 = 95, Y1 = 380, YMAX = 20;
    var ghost = null, simText = "";

    function px(rho) { return X0 + rho * (X1 - X0); }
    function py(m) { return Y1 - Math.min(m, YMAX) / YMAX * (Y1 - Y0); }

    function draw() {
      var rho = +rhoIn.value / 100;
      var S = +sIn.value;
      var mult = 1 / (1 - rho);
      clear(svg);

      txt(svg, 16, 28, "The utilisation hockey stick: W = S / (1 − ρ)", "t-title");
      txt(svg, 16, 50, "vertical axis = response time ÷ service time. Drag the slider; the dot walks the curve.", "t-small t-muted");

      var ticks = [0, 5, 10, 15, 20];
      for (var i = 0; i < ticks.length; i++) {
        var y = py(ticks[i]);
        el("line", { x1: X0, y1: y, x2: X1, y2: y, "class": "grid-line" }, svg);
        txt(svg, X0 - 10, y + 4, ticks[i] + "×", "t-small t-muted", "end");
      }
      el("line", { x1: X0, y1: Y1, x2: X1, y2: Y1, "class": "edge-strong" }, svg);
      el("line", { x1: X0, y1: Y0, x2: X0, y2: Y1, "class": "edge-strong" }, svg);
      el("line", { x1: X1, y1: Y0, x2: X1, y2: Y1, "class": "grid-line dashed" }, svg);

      for (var p = 0; p <= 100; p += 20) {
        txt(svg, px(p / 100), Y1 + 20, p + "%", "t-small t-muted", "middle");
      }
      txt(svg, (X0 + X1) / 2, Y1 + 42, "utilisation ρ (fraction of time the server is busy)", "t-small t-muted", "middle");

      var d = "", first = true;
      for (var q = 0; q <= 0.952; q += 0.004) {
        var m = 1 / (1 - q);
        if (m > YMAX) break;
        d += (first ? "M " : " L ") + fmt(px(q), 1) + " " + fmt(py(m), 1);
        first = false;
      }
      el("path", { d: d, fill: "none", "class": "edge-accent" }, svg);

      if (ghost !== null && ghost < 0.999) {
        var gm = 1 / (1 - ghost);
        el("line", { x1: px(rho), y1: py(mult), x2: px(ghost), y2: py(gm), "class": "edge-trap dashed" }, svg);
        el("circle", { cx: px(ghost), cy: py(gm), r: 6, "class": "fill-trap" }, svg);
        txt(svg, px(ghost) - 12, py(gm) + 4, "+10% traffic → " + fmt(ghost * 100) + "% → " + fmt(gm) + "×", "t-small t-trap", "end");
      }

      el("circle", { cx: px(rho), cy: py(mult), r: 7, "class": "fill-accent" }, svg);
      var lbl = fmt(rho * 100) + "% → " + (mult > YMAX ? "off the chart (" + fmt(mult) + "×)" : fmt(mult) + "×");
      txt(svg, px(rho) < 700 ? px(rho) + 14 : px(rho) - 14, py(mult) - 12, lbl, "t-small t-accent", px(rho) < 700 ? "start" : "end");

      /* Busy / idle strip: the thing that actually absorbs randomness. */
      var BY = Y1 + 62, BH = 24;
      el("rect", { x: X0, y: BY, width: X1 - X0, height: BH, rx: 4, "class": "fill-line" }, svg);
      el("rect", { x: X0, y: BY, width: (X1 - X0) * rho, height: BH, rx: 4, "class": "fill-accent" }, svg);
      txt(svg, X0 - 10, BY + 17, "server", "t-small t-muted", "end");
      if (rho < 0.93) txt(svg, X1 - 10, BY + 17, "idle " + fmt((1 - rho) * 100) + "%", "t-small t-muted", "end");
      txt(svg, X0, BY + 44, "Busy " + fmt(rho * 100) + "%. Idle time is the slack that absorbs bursts, and there is "
        + fmt((1 - rho) * 100) + "% of it left.", "t-small t-muted");

      var wait = S * mult - S;
      rhoOut.textContent = fmt(rho * 100) + "%";
      sOut.textContent = S + " ms";
      readout.textContent = "ρ = " + fmt(rho * 100) + "%. Queue multiple 1/(1 − ρ) = " + fmt(mult, 2)
        + "×, so a " + S + " ms request takes about " + fmt(S * mult) + " ms, of which "
        + fmt(wait) + " ms is spent waiting in line." + simText;
    }

    rhoIn.addEventListener("input", function () { ghost = null; simText = ""; draw(); });
    sIn.addEventListener("input", function () { simText = ""; draw(); });
    if (bump) bump.addEventListener("click", function () {
      var rho = +rhoIn.value / 100;
      ghost = Math.min(rho * 1.1, 0.999);
      simText = "";
      draw();
    });
    if (simBtn) simBtn.addEventListener("click", function () {
      var rho = +rhoIn.value / 100, S = +sIn.value;
      var meas = mm1Sim(rho, S, 500000, 12345, 25000);
      var pred = S / (1 - rho);
      simText = " Simulated 500,000 random arrivals: measured " + fmt(meas)
        + " ms against the formula's " + fmt(pred) + " ms.";
      if (rho >= 0.93) {
        simText += " Above about 93% the measured average is itself unreliable:"
          + " the queue spends long stretches deep in backlog, so even half a million"
          + " requests are not enough to pin the mean down. That is the same effect as the curve, seen from the other side.";
      }
      draw();
    });
    if (resetBtn) resetBtn.addEventListener("click", function () {
      rhoIn.value = 85; sIn.value = 10; ghost = null; simText = ""; draw();
    });
    draw();
  }

  /* Amdahl and the Universal Scalability Law on one pair of axes. */
  function scalingWidget() {
    var mount = document.getElementById("viz-usl");
    if (!mount) return;
    var svg = mount.querySelector("svg");
    var aIn = document.getElementById("u-alpha");
    var bIn = document.getElementById("u-beta");
    var aOut = document.getElementById("u-alpha-out");
    var bOut = document.getElementById("u-beta-out");
    var resetBtn = document.getElementById("u-reset");
    var readout = document.getElementById("u-readout");
    if (!svg || !aIn || !bIn) return;

    var X0 = 95, X1 = 860, Y0 = 85, Y1 = 390, NMAX = 100;

    function draw() {
      var a = +aIn.value / 1000, b = +bIn.value / 100000;
      clear(svg);
      var amd = function (n) { return n / (1 + a * (n - 1)); };
      var usl = function (n) { return n / (1 + a * (n - 1) + b * n * (n - 1)); };

      var ceiling = a > 0 ? 1 / a : NMAX;
      var top = Math.max(ceiling * 1.25, 6);
      if (top > NMAX) top = NMAX;

      function px(n) { return X0 + ((n - 1) / (NMAX - 1)) * (X1 - X0); }
      function py(v) { return Y1 - Math.min(v, top) / top * (Y1 - Y0); }

      txt(svg, 16, 28, "Throughput against nodes: ideal, Amdahl, and the Universal Scalability Law", "t-title");
      txt(svg, 16, 50, "X(n) = n / (1 + α(n − 1) + βn(n − 1)).  α is contention, β is the per-pair cost of coordination.", "t-small t-muted");

      for (var g = 0; g <= 4; g++) {
        var yv = top * g / 4, y = py(yv);
        el("line", { x1: X0, y1: y, x2: X1, y2: y, "class": "grid-line" }, svg);
        txt(svg, X0 - 10, y + 4, fmt(yv, 0) + "×", "t-small t-muted", "end");
      }
      el("line", { x1: X0, y1: Y1, x2: X1, y2: Y1, "class": "edge-strong" }, svg);
      el("line", { x1: X0, y1: Y0, x2: X0, y2: Y1, "class": "edge-strong" }, svg);
      for (var t = 0; t <= 100; t += 20) {
        txt(svg, px(Math.max(t, 1)), Y1 + 20, t === 0 ? "1" : "" + t, "t-small t-muted", "middle");
      }
      txt(svg, (X0 + X1) / 2, Y1 + 42, "nodes", "t-small t-muted", "middle");

      function curve(fn, cls) {
        var d = "", started = false;
        for (var n = 1; n <= NMAX; n++) {
          var v = fn(n);
          if (v > top) { if (started) break; continue; }
          d += (started ? " L " : "M ") + fmt(px(n), 1) + " " + fmt(py(v), 1);
          started = true;
        }
        if (d) el("path", { d: d, fill: "none", "class": cls }, svg);
      }
      curve(function (n) { return n; }, "edge-strong dashed");
      curve(amd, "edge-accent");
      curve(usl, "edge-trap");

      if (a > 0) {
        el("line", { x1: X0, y1: py(ceiling), x2: X1, y2: py(ceiling), "class": "grid-line dashed" }, svg);
        txt(svg, X1 - 6, py(ceiling) - 8, "Amdahl ceiling 1/α = " + fmt(ceiling, 1) + "×", "t-small t-accent", "end");
      }
      txt(svg, px(Math.min(NMAX, Math.max(8, top * 0.9))), py(top * 0.96), "ideal: n", "t-small t-muted");

      var nStar = b > 0 ? Math.sqrt((1 - a) / b) : Infinity;
      var verdict;
      if (b > 0 && nStar <= NMAX) {
        var peak = usl(nStar);
        el("circle", { cx: px(nStar), cy: py(peak), r: 7, "class": "fill-trap" }, svg);
        el("line", { x1: px(nStar), y1: py(peak), x2: px(nStar), y2: Y1, "class": "edge-trap dashed" }, svg);
        txt(svg, px(nStar) + 12, py(peak) - 10, "peak " + fmt(peak, 1) + "× at n* = " + fmt(nStar, 0), "t-small t-trap");
        verdict = " Throughput peaks at n* = √((1 − α)/β) = " + fmt(nStar, 0)
          + " nodes and falls after that: node " + (Math.round(nStar) + 1)
          + " adds more coordination cost than work.";
      } else if (b > 0) {
        verdict = " With β this small the peak sits beyond " + NMAX + " nodes, off the right of the chart.";
      } else {
        verdict = " With β = 0 the red curve sits exactly on Amdahl's: no coordination cost, so throughput flattens but never falls.";
      }

      aOut.textContent = fmt(a * 100, 1) + "%";
      bOut.textContent = b === 0 ? "0" : fmt(b * 100, 3) + "%";
      readout.textContent = "α = " + fmt(a * 100, 1) + "% contention caps speed-up at 1/α = "
        + (a > 0 ? fmt(ceiling, 1) + "×" : "nothing (perfect scaling)") + "." + verdict;
    }

    aIn.addEventListener("input", draw);
    bIn.addEventListener("input", draw);
    if (resetBtn) resetBtn.addEventListener("click", function () { aIn.value = 50; bIn.value = 100; draw(); });
    draw();
  }

  /* One slow leaf in a wide fan-out. */
  function fanoutWidget() {
    var mount = document.getElementById("viz-fanout");
    if (!mount) return;
    var svg = mount.querySelector("svg");
    var pIn = document.getElementById("f-p");
    var nIn = document.getElementById("f-n");
    var hedge = document.getElementById("f-hedge");
    var pOut = document.getElementById("f-p-out");
    var nOut = document.getElementById("f-n-out");
    var readout = document.getElementById("f-readout");
    if (!svg || !pIn || !nIn) return;

    var X0 = 95, X1 = 860, Y0 = 85, Y1 = 380, NMAX = 300;

    function draw() {
      var p = +pIn.value / 1000, N = +nIn.value;
      var hedged = hedge && hedge.checked;
      clear(svg);

      function px(n) { return X0 + (n / NMAX) * (X1 - X0); }
      function py(v) { return Y1 - v * (Y1 - Y0); }
      var risk = function (n) { return 1 - Math.pow(1 - p, n); };
      var riskH = function (n) { return 1 - Math.pow(1 - p * p, n); };

      txt(svg, 16, 28, "The tail at scale: P(at least one slow leaf) = 1 − (1 − p)ᴺ", "t-title");
      txt(svg, 16, 50, "Each leaf is slow with probability p, independently. Widen the fan-out and the rare becomes routine.", "t-small t-muted");

      for (var g = 0; g <= 5; g++) {
        var y = py(g / 5);
        el("line", { x1: X0, y1: y, x2: X1, y2: y, "class": "grid-line" }, svg);
        txt(svg, X0 - 10, y + 4, (g * 20) + "%", "t-small t-muted", "end");
      }
      el("line", { x1: X0, y1: Y1, x2: X1, y2: Y1, "class": "edge-strong" }, svg);
      el("line", { x1: X0, y1: Y0, x2: X0, y2: Y1, "class": "edge-strong" }, svg);
      for (var t = 0; t <= NMAX; t += 50) txt(svg, px(t), Y1 + 20, "" + t, "t-small t-muted", "middle");
      txt(svg, (X0 + X1) / 2, Y1 + 42, "fan-out N (leaf servers per user request)", "t-small t-muted", "middle");

      function curve(fn, cls) {
        var d = "";
        for (var n = 0; n <= NMAX; n += 2) d += (n ? " L " : "M ") + fmt(px(n), 1) + " " + fmt(py(fn(n)), 1);
        el("path", { d: d, fill: "none", "class": cls }, svg);
      }
      curve(risk, "edge-trap");
      if (hedged) {
        curve(riskH, "edge-accent");
        txt(svg, X1 - 6, py(riskH(NMAX)) - 10, "with hedging: p² per leaf", "t-small t-accent", "end");
      }

      el("circle", { cx: px(N), cy: py(risk(N)), r: 7, "class": "fill-trap" }, svg);
      txt(svg, px(N) < 600 ? px(N) + 14 : px(N) - 14, py(risk(N)) - 12,
        "N = " + N + " → " + fmt(risk(N) * 100) + "%", "t-small t-trap", px(N) < 600 ? "start" : "end");

      pOut.textContent = fmt(p * 100, 2) + "%";
      nOut.textContent = N;
      var msg = "Each leaf is slow " + fmt(p * 100, 2) + "% of the time, so a request touching "
        + N + " of them is slow " + fmt(risk(N) * 100) + "% of the time."
        + " A one-in-" + fmt(1 / p, 0) + " event at the leaf is a one-in-" + fmt(1 / risk(N), 1) + " event for the user.";
      if (hedged) {
        msg += " Hedging (send a second copy when the first is slow) needs both to be slow, p² per leaf, which brings it back to "
          + fmt(riskH(N) * 100, 2) + "%.";
      }
      readout.textContent = msg;
    }

    pIn.addEventListener("input", draw);
    nIn.addEventListener("input", draw);
    if (hedge) hedge.addEventListener("change", draw);
    draw();
  }

  function start() { queueWidget(); scalingWidget(); fanoutWidget(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();