/* Interactive widgets for conc-foundations.html.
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
    return v.toFixed(d).replace("-", "−");
  }

  function poolWidget() {
    var mount = document.getElementById("viz-pool");
    if (!mount) return;
    var svg = mount.querySelector("svg");
    var coresIn = document.getElementById("p-cores");
    var cIn = document.getElementById("p-compute");
    var wIn = document.getElementById("p-wait");
    var nIn = document.getElementById("p-threads");
    var coresOut = document.getElementById("p-cores-out");
    var cOut = document.getElementById("p-compute-out");
    var wOut = document.getElementById("p-wait-out");
    var nOut = document.getElementById("p-threads-out");
    var useBtn = document.getElementById("p-use");
    var readout = document.getElementById("p-readout");
    if (!svg || !coresIn || !cIn || !wIn || !nIn) return;

    var X0 = 130, X1 = 860;
    var TY0 = 86, TY1 = 300;
    var DY0 = 348, DY1 = 452;
    var MAXROWS = 12;

    function draw() {
      var cores = +coresIn.value, C = +cIn.value, W = +wIn.value, N = +nIn.value;
      var P = C + W;
      var needed = Math.max(1, Math.round(cores * (1 + W / C)));
      var span = 2 * P;
      clear(svg);

      function px(t) { return X0 + (t / span) * (X1 - X0); }

      txt(svg, 16, 28, "Why a thread needs company: it only holds a core for C of every C + W", "t-title");
      txt(svg, 16, 50, "Each row is one thread. Solid = computing (holds a core). Hollow = waiting on I/O (holds nothing).", "t-small t-muted");

      /* Thread timelines, evenly staggered: the best case a scheduler can manage. */
      var rows = Math.min(N, MAXROWS);
      var rh = (TY1 - TY0) / rows;
      var bh = Math.max(6, Math.min(16, rh - 4));
      for (var i = 0; i < rows; i++) {
        var y = TY0 + i * rh;
        var phase = (i * P) / N;
        el("line", { x1: X0, y1: y + bh / 2, x2: X1, y2: y + bh / 2, "class": "grid-line" }, svg);
        for (var j = -1; j <= 3; j++) {
          var s0 = phase + j * P;
          var s1 = s0 + C;
          if (s1 <= 0 || s0 >= span) continue;
          var a = Math.max(s0, 0), b = Math.min(s1, span);
          el("rect", { x: px(a), y: y, width: Math.max(1, px(b) - px(a)), height: bh, rx: 2, "class": "fill-accent" }, svg);
        }
        if (i < 6 || rows <= 8) txt(svg, X0 - 10, y + bh - 1, "thread " + (i + 1), "t-small t-muted", "end");
      }
      if (N > MAXROWS) txt(svg, X0 - 10, TY1 + 16, "+ " + (N - MAXROWS) + " more", "t-small t-muted", "end");

      /* Demand for cores over time. */
      var samples = 240, maxD = 0, sumBusy = 0, dem = [];
      for (var k = 0; k <= samples; k++) {
        var t = (k / samples) * span, busy = 0;
        for (var m = 0; m < N; m++) {
          var off = ((t - (m * P) / N) % P + P) % P;
          if (off < C) busy++;
        }
        dem.push(busy);
        if (busy > maxD) maxD = busy;
        sumBusy += Math.min(busy, cores);
      }
      var util = sumBusy / (samples + 1) / cores;
      var top = Math.max(maxD, cores) * 1.18 || 1;
      function dy(v) { return DY1 - (v / top) * (DY1 - DY0); }

      el("line", { x1: X0, y1: DY1, x2: X1, y2: DY1, "class": "edge-strong" }, svg);
      el("line", { x1: X0, y1: DY0, x2: X0, y2: DY1, "class": "edge-strong" }, svg);
      txt(svg, 16, DY0 - 14, "Threads wanting a core at each instant", "t-small t-muted");

      var d = "";
      for (var k2 = 0; k2 < dem.length; k2++) {
        d += (k2 ? " L " : "M ") + fmt(px((k2 / samples) * span), 1) + " " + fmt(dy(dem[k2]), 1);
      }
      el("path", { d: d, fill: "none", "class": "edge-accent" }, svg);

      el("line", { x1: X0, y1: dy(cores), x2: X1, y2: dy(cores), "class": "edge-trap dashed" }, svg);
      txt(svg, X1, dy(cores) - 8, cores + " cores available", "t-small t-trap", "end");
      txt(svg, X0 - 10, dy(cores) + 4, cores + "", "t-small t-muted", "end");
      txt(svg, X0 - 10, DY1 + 4, "0", "t-small t-muted", "end");

      txt(svg, (X0 + X1) / 2, DY1 + 26, "time (two full cycles of " + fmt(P, 0) + " ms)", "t-small t-muted", "middle");

      var verdict;
      if (N < needed) verdict = "Too few threads: the demand curve sits under the core line, so cores go idle.";
      else if (N > needed * 1.08) verdict = "More threads than the cores can absorb: the extra ones just queue for CPU and add context switches.";
      else verdict = "Demand sits right on the core line. This is the pool size the formula gives.";

      coresOut.textContent = cores;
      cOut.textContent = C + " ms";
      wOut.textContent = W + " ms";
      nOut.textContent = N;
      readout.textContent = "A thread holds a core for " + C + " of every " + fmt(P, 0) + " ms, a fraction of "
        + fmt(C / P, 2) + ". To keep " + cores + " core" + (cores === 1 ? "" : "s") + " busy you need "
        + cores + " × (1 + " + W + "/" + C + ") = " + needed + " threads. With " + N
        + " you reach " + fmt(util * 100) + "% CPU use. " + verdict;
    }

    [coresIn, cIn, wIn, nIn].forEach(function (inp) { inp.addEventListener("input", draw); });
    if (useBtn) useBtn.addEventListener("click", function () {
      var cores = +coresIn.value, C = +cIn.value, W = +wIn.value;
      nIn.value = Math.min(+nIn.max, Math.max(1, Math.round(cores * (1 + W / C))));
      draw();
    });
    draw();
  }

  function start() { poolWidget(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
