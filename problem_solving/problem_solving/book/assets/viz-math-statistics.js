/* Interactive widgets for math-statistics.html: CLT sampler, CI coverage, least-squares fitter.
   Vanilla JS, no libraries. Each widget does nothing if its mount is absent.
   Drawing uses the shared SVG classes from style.css so both themes work. */
(function () {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";

  // Seeded PRNG (mulberry32) so a page load always produces the same first draws.
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function gaussian(rng) {
    var u = 0, v = 0;
    while (u === 0) u = rng();
    while (v === 0) v = rng();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }

  function el(tag, attrs, parent, text) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) if (Object.prototype.hasOwnProperty.call(attrs, k)) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }

  function clear(svg) { while (svg.firstChild) svg.removeChild(svg.firstChild); }
  function fmt(x, d) { return Number(x).toFixed(d); }

  // Standard normal CDF via the Abramowitz-Stegun 7.1.26 erf approximation (error < 1.5e-7).
  function phi(z) {
    var x = Math.abs(z) / Math.SQRT2;
    var t = 1 / (1 + 0.3275911 * x);
    var y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return z >= 0 ? 0.5 * (1 + y) : 0.5 * (1 - y);
  }
  // Two-sided critical value: z such that P(|Z| <= z) = conf. Bisection is plenty fast here.
  function zFor(conf) {
    var lo = 0, hi = 6, target = 0.5 + conf / 2;
    for (var i = 0; i < 60; i++) { var mid = (lo + hi) / 2; if (phi(mid) < target) lo = mid; else hi = mid; }
    return (lo + hi) / 2;
  }

  /* ---------------- 1. Central limit theorem sampler ---------------- */
  function initCLT() {
    var root = document.getElementById("viz-clt");
    if (!root) return;
    var svg = root.querySelector("svg");
    var sel = document.getElementById("clt-dist");
    var slider = document.getElementById("clt-n");
    var out = document.getElementById("clt-n-out");
    var btn = document.getElementById("clt-run");
    var readout = document.getElementById("clt-readout");
    if (!svg || !sel || !slider || !btn) return;
    var rng = mulberry32(20261031);

    var SOURCES = {
      exp: { name: "exponential", lo: 0, hi: 4, mu: 1, sigma: 1,
        draw: function () { return -Math.log(1 - rng()); },
        pdf: function (x) { return x < 0 ? 0 : Math.exp(-x); } },
      unif: { name: "uniform", lo: -0.25, hi: 1.25, mu: 0.5, sigma: Math.sqrt(1 / 12),
        draw: function () { return rng(); },
        pdf: function (x) { return x >= 0 && x <= 1 ? 1 : 0; } },
      bimodal: { name: "two humps", lo: 0, hi: 4, mu: 1.7, sigma: Math.sqrt(0.6 / 3 + 0.4 * (37 / 3) - 1.7 * 1.7),
        draw: function () { return rng() < 0.6 ? rng() : 3 + rng(); },
        pdf: function (x) { return x >= 0 && x <= 1 ? 0.6 : (x >= 3 && x <= 4 ? 0.4 : 0); } }
    };

    var L = { x0: 30, x1: 270 }, R = { x0: 330, x1: 870 }, BASE = 310, TOP = 60;

    function draw() {
      var src = SOURCES[sel.value] || SOURCES.exp;
      var n = parseInt(slider.value, 10) || 1;
      if (out) out.textContent = String(n);
      var M = 1000, means = new Array(M), sum = 0;
      for (var i = 0; i < M; i++) {
        var s = 0;
        for (var j = 0; j < n; j++) s += src.draw();
        means[i] = s / n; sum += means[i];
      }
      var mbar = sum / M, ss = 0;
      for (i = 0; i < M; i++) ss += (means[i] - mbar) * (means[i] - mbar);
      var sdMeans = Math.sqrt(ss / (M - 1)), se = src.sigma / Math.sqrt(n);

      clear(svg);
      var span = src.hi - src.lo;
      // Left panel: the source density.
      el("text", { x: L.x0, y: 28, "class": "t-small t-muted" }, svg, "source: " + src.name);
      var lx = function (v) { return L.x0 + (v - src.lo) / span * (L.x1 - L.x0); };
      var pmax = 0, k, steps = 160;
      for (k = 0; k <= steps; k++) pmax = Math.max(pmax, src.pdf(src.lo + span * k / steps));
      var d = "M" + lx(src.lo) + "," + BASE;
      for (k = 0; k <= steps; k++) {
        var xv = src.lo + span * k / steps;
        d += " L" + fmt(lx(xv), 1) + "," + fmt(BASE - src.pdf(xv) / pmax * 150, 1);
      }
      d += " L" + lx(src.hi) + "," + BASE + " Z";
      el("path", { d: d, "class": "box-accent" }, svg);
      el("line", { x1: L.x0, y1: BASE, x2: L.x1, y2: BASE, "class": "edge" }, svg);
      el("line", { x1: lx(src.mu), y1: BASE - 175, x2: lx(src.mu), y2: BASE, "class": "edge-strong dashed" }, svg);
      el("text", { x: lx(src.mu) + 5, y: BASE - 180, "class": "t-small" }, svg, "μ = " + fmt(src.mu, 2));
      el("text", { x: L.x0, y: BASE + 20, "class": "t-small t-muted" }, svg, fmt(src.lo, 1));
      el("text", { x: L.x1, y: BASE + 20, "text-anchor": "end", "class": "t-small t-muted" }, svg, fmt(src.hi, 1));
      el("text", { x: L.x0, y: BASE + 46, "class": "t-small t-muted" }, svg, "σ = " + fmt(src.sigma, 3));

      // Right panel: histogram of the sample means on the same x-range.
      var BINS = 48, bw = span / BINS, counts = new Array(BINS).fill(0), outside = 0;
      for (i = 0; i < M; i++) {
        var b = Math.floor((means[i] - src.lo) / bw);
        if (b < 0 || b >= BINS) { outside++; continue; }
        counts[b]++;
      }
      var rx = function (v) { return R.x0 + (v - src.lo) / span * (R.x1 - R.x0); };
      var peakNormal = 1 / (se * Math.sqrt(2 * Math.PI)), maxDens = peakNormal;
      for (b = 0; b < BINS; b++) maxDens = Math.max(maxDens, counts[b] / (M * bw));
      var scale = (BASE - TOP) / maxDens, pxBin = (R.x1 - R.x0) / BINS;
      el("text", { x: R.x0, y: 28, "class": "t-small t-muted" }, svg, "1,000 sample means, each of n = " + n + " draws");
      for (b = 0; b < BINS; b++) {
        if (!counts[b]) continue;
        var h = counts[b] / (M * bw) * scale;
        el("rect", { x: fmt(R.x0 + b * pxBin + 0.5, 1), y: fmt(BASE - h, 1), width: fmt(pxBin - 1, 1), height: fmt(h, 1), "class": "box-accent" }, svg);
      }
      // Normal curve the CLT predicts: N(mu, sigma/sqrt(n)).
      var nd = "";
      for (k = 0; k <= 300; k++) {
        var xx = src.lo + span * k / 300;
        var y = Math.exp(-0.5 * Math.pow((xx - src.mu) / se, 2)) / (se * Math.sqrt(2 * Math.PI));
        nd += (k ? " L" : "M") + fmt(rx(xx), 1) + "," + fmt(BASE - y * scale, 1);
      }
      el("path", { d: nd, "class": "edge-strong" }, svg);
      el("line", { x1: R.x0, y1: BASE, x2: R.x1, y2: BASE, "class": "edge" }, svg);
      for (k = 0; k <= 4; k++) {
        var tv = src.lo + span * k / 4;
        el("line", { x1: rx(tv), y1: BASE, x2: rx(tv), y2: BASE + 5, "class": "edge" }, svg);
        el("text", { x: rx(tv), y: BASE + 20, "text-anchor": "middle", "class": "t-small t-muted" }, svg, fmt(tv, 2));
      }
      el("text", { x: R.x1, y: BASE + 46, "text-anchor": "end", "class": "t-small t-muted" }, svg, "curve: normal with mean μ and SD σ/√n");
      el("text", { x: R.x0, y: BASE + 46, "class": "t-small t-muted" }, svg, outside ? (outside + " means fell outside the axis") : "");

      if (readout) {
        readout.innerHTML = "Mean of the 1,000 sample means: <b>" + fmt(mbar, 3) + "</b> (true μ = " + fmt(src.mu, 3) +
          "). Their standard deviation: <b>" + fmt(sdMeans, 3) + "</b>; the theory says σ/√n = " + fmt(src.sigma, 3) +
          "/√" + n + " = <b>" + fmt(se, 3) + "</b>.";
      }
    }

    sel.addEventListener("change", draw);
    slider.addEventListener("input", draw);
    btn.addEventListener("click", draw);
    draw();
  }

  /* ---------------- 2. Confidence-interval coverage ---------------- */
  function initCI() {
    var root = document.getElementById("viz-ci");
    if (!root) return;
    var svg = root.querySelector("svg");
    var conf = document.getElementById("ci-conf");
    var confOut = document.getElementById("ci-conf-out");
    var nS = document.getElementById("ci-n");
    var nOut = document.getElementById("ci-n-out");
    var btn = document.getElementById("ci-run");
    var readout = document.getElementById("ci-readout");
    if (!svg || !conf || !nS || !btn) return;
    var rng = mulberry32(95);
    var MU = 50, SIGMA = 10, LO = 10, HI = 90, Y0 = 30, Y1 = 330;
    var totalDraws = 0, totalMiss = 0;
    var yOf = function (v) { return Y1 - (Math.min(HI, Math.max(LO, v)) - LO) / (HI - LO) * (Y1 - Y0); };

    function draw(resetTotals) {
      var c = parseInt(conf.value, 10) / 100;
      var n = parseInt(nS.value, 10) || 2;
      if (confOut) confOut.textContent = Math.round(c * 100) + "%";
      if (nOut) nOut.textContent = String(n);
      if (resetTotals) { totalDraws = 0; totalMiss = 0; }
      var z = zFor(c), half = z * SIGMA / Math.sqrt(n), miss = 0;

      clear(svg);
      for (var g = 20; g <= 80; g += 10) {
        el("line", { x1: 56, y1: yOf(g), x2: 760, y2: yOf(g), "class": "grid-line" }, svg);
        el("text", { x: 48, y: yOf(g) + 4, "text-anchor": "end", "class": "t-small t-muted" }, svg, String(g));
      }
      for (var i = 0; i < 100; i++) {
        var s = 0;
        for (var j = 0; j < n; j++) s += MU + SIGMA * gaussian(rng);
        var xbar = s / n, lo = xbar - half, hi = xbar + half;
        var hit = lo <= MU && MU <= hi;
        if (!hit) miss++;
        var x = 66 + i * 6.9;
        el("line", { x1: fmt(x, 1), y1: fmt(yOf(lo), 1), x2: fmt(x, 1), y2: fmt(yOf(hi), 1), "class": hit ? "edge" : "edge-trap", "stroke-width": hit ? 1.5 : 2.5 }, svg);
        el("circle", { cx: fmt(x, 1), cy: fmt(yOf(xbar), 1), r: hit ? 1.8 : 2.6, "class": hit ? "fill-muted" : "fill-trap" }, svg);
      }
      el("line", { x1: 56, y1: yOf(MU), x2: 760, y2: yOf(MU), "class": "edge-drill" }, svg);
      el("text", { x: 770, y: yOf(MU) - 4, "class": "t-small t-drill" }, svg, "true mean");
      el("text", { x: 770, y: yOf(MU) + 12, "class": "t-small t-drill" }, svg, "μ = 50");
      el("text", { x: 66, y: 356, "class": "t-small t-muted" }, svg, "interval 1");
      el("text", { x: 749, y: 356, "text-anchor": "end", "class": "t-small t-muted" }, svg, "interval 100");
      el("text", { x: 408, y: 356, "text-anchor": "middle", "class": "t-small t-trap" }, svg, miss + " missed (highlighted)");

      totalDraws += 100; totalMiss += miss;
      if (readout) {
        readout.innerHTML = "This draw: <b>" + miss + "</b> of 100 intervals miss μ (expect about " + fmt(100 * (1 - c), 0) +
          "). Each is x̄ ± " + fmt(z, 3) + " × 10/√" + n + " = x̄ ± <b>" + fmt(half, 2) + "</b>. Since you last changed a slider: <b>" +
          totalDraws + "</b> intervals, coverage <b>" + fmt(100 * (1 - totalMiss / totalDraws), 1) + "%</b>.";
      }
    }

    conf.addEventListener("input", function () { draw(true); });
    nS.addEventListener("input", function () { draw(true); });
    btn.addEventListener("click", function () { draw(false); });
    draw(true);
  }

  /* ---------------- 3. Least-squares line fitter ---------------- */
  function initLS() {
    var root = document.getElementById("viz-ls");
    if (!root) return;
    var svg = root.querySelector("svg");
    var tilt = document.getElementById("ls-tilt");
    var tiltOut = document.getElementById("ls-tilt-out");
    var sq = document.getElementById("ls-squares");
    var outBtn = document.getElementById("ls-outlier");
    var resetBtn = document.getElementById("ls-reset");
    var readout = document.getElementById("ls-readout");
    if (!svg || !tilt) return;

    // Equal scales on both axes (40 px per unit) so squared errors are drawn as true squares.
    var U = 40, PX0 = 60, PY0 = 420, XMAX = 20, YMAX = 10;
    var sx = function (x) { return PX0 + x * U; };
    var sy = function (y) { return PY0 - y * U; };

    function initialPoints() {
      var rng = mulberry32(42), pts = [];
      for (var i = 0; i < 9; i++) {
        var x = 1.5 + i * 2 + (rng() - 0.5);
        pts.push({ x: x, y: Math.min(9.6, Math.max(0.4, 2 + 0.4 * x + 0.9 * gaussian(rng))) });
      }
      return pts;
    }
    var pts = initialPoints(), dragging = -1;

    function fit() {
      var n = pts.length;
      if (n < 2) return null;
      var mx = 0, my = 0, i;
      for (i = 0; i < n; i++) { mx += pts[i].x; my += pts[i].y; }
      mx /= n; my /= n;
      var sxy = 0, sxx = 0, syy = 0;
      for (i = 0; i < n; i++) {
        var dx = pts[i].x - mx, dy = pts[i].y - my;
        sxy += dx * dy; sxx += dx * dx; syy += dy * dy;
      }
      if (sxx < 1e-12) return null;
      return { mx: mx, my: my, b: sxy / sxx, sxx: sxx, syy: syy };
    }

    function sseOf(a, b) {
      var s = 0;
      for (var i = 0; i < pts.length; i++) { var r = pts[i].y - (a + b * pts[i].x); s += r * r; }
      return s;
    }

    function render() {
      var t = parseInt(tilt.value, 10) / 100;
      if (tiltOut) tiltOut.textContent = (t > 0 ? "+" : "") + fmt(t * 0.5, 2);
      clear(svg);
      var defs = el("defs", {}, svg);
      var cp = el("clipPath", { id: "ls-clip" }, defs);
      el("rect", { x: PX0, y: PY0 - YMAX * U, width: XMAX * U, height: YMAX * U }, cp);
      for (var gx = 0; gx <= XMAX; gx += 2) {
        el("line", { x1: sx(gx), y1: sy(0), x2: sx(gx), y2: sy(YMAX), "class": "grid-line" }, svg);
        el("text", { x: sx(gx), y: sy(0) + 18, "text-anchor": "middle", "class": "t-small t-muted" }, svg, String(gx));
      }
      for (var gy = 0; gy <= YMAX; gy += 2) {
        el("line", { x1: sx(0), y1: sy(gy), x2: sx(XMAX), y2: sy(gy), "class": "grid-line" }, svg);
        el("text", { x: sx(0) - 8, y: sy(gy) + 4, "text-anchor": "end", "class": "t-small t-muted" }, svg, String(gy));
      }
      var bg = el("rect", { x: PX0, y: PY0 - YMAX * U, width: XMAX * U, height: YMAX * U, fill: "none", "pointer-events": "all", "data-bg": "1" }, svg);
      bg.style.cursor = "crosshair";

      var f = fit(), a = null, b = null, best = null, cur = null;
      var g = el("g", { "clip-path": "url(#ls-clip)", "pointer-events": "none" }, svg);
      if (f) {
        b = f.b + t * 0.5;
        a = f.my - b * f.mx;
        best = sseOf(f.my - f.b * f.mx, f.b);
        cur = sseOf(a, b);
        var showSq = !sq || sq.checked;
        for (var i = 0; i < pts.length; i++) {
          var p = pts[i], yhat = a + b * p.x, r = p.y - yhat;
          if (showSq && Math.abs(r) > 1e-6) {
            var side = Math.abs(r) * U;
            el("rect", { x: fmt(sx(p.x), 1), y: fmt(sy(Math.max(p.y, yhat)), 1), width: fmt(side, 1), height: fmt(side, 1), "class": "box-trap", "fill-opacity": 0.35 }, g);
          }
          el("line", { x1: fmt(sx(p.x), 1), y1: fmt(sy(p.y), 1), x2: fmt(sx(p.x), 1), y2: fmt(sy(yhat), 1), "class": "edge-trap" }, g);
        }
        el("line", { x1: sx(0), y1: fmt(sy(a), 1), x2: sx(XMAX), y2: fmt(sy(a + b * XMAX), 1), "class": "edge-accent", "stroke-width": 2.5 }, g);
        el("circle", { cx: fmt(sx(f.mx), 1), cy: fmt(sy(f.my), 1), r: 5, "class": "fill-bg", stroke: "currentColor", "stroke-width": 1.5, "pointer-events": "none" }, svg);
        el("text", { x: fmt(sx(f.mx) + 8, 1), y: fmt(sy(f.my) + 18, 1), "class": "t-small t-muted", "pointer-events": "none" }, svg, "(x̄, ȳ)");
      }
      for (var k = 0; k < pts.length; k++) {
        var c = el("circle", { cx: fmt(sx(pts[k].x), 1), cy: fmt(sy(pts[k].y), 1), r: 7, "class": "fill-accent", "data-i": k }, svg);
        c.style.cursor = "grab";
      }
      if (readout) {
        if (!f) {
          readout.innerHTML = "Add at least two points with different x values to fit a line.";
        } else {
          var r2 = f.syy > 0 ? 1 - cur / f.syy : 1;
          readout.innerHTML = "n = <b>" + pts.length + "</b> points · line ŷ = <b>" + fmt(a, 2) + "</b> + <b>" + fmt(b, 3) +
            "</b>x · sum of squared errors <b>" + fmt(cur, 2) + "</b> (least-squares minimum " + fmt(best, 2) + ") · R² = <b>" +
            fmt(r2, 3) + "</b>" + (t !== 0 ? " · tilting by δ adds δ² × " + fmt(f.sxx, 1) + " = " + fmt(cur - best, 2) : "");
        }
      }
    }

    function toData(evt) {
      var m = svg.getScreenCTM();
      if (!m) return null;
      var pt = svg.createSVGPoint();
      pt.x = evt.clientX; pt.y = evt.clientY;
      var q = pt.matrixTransform(m.inverse());
      return { x: Math.min(XMAX - 0.1, Math.max(0.1, (q.x - PX0) / U)), y: Math.min(YMAX - 0.1, Math.max(0.1, (PY0 - q.y) / U)) };
    }

    svg.addEventListener("pointerdown", function (evt) {
      var target = evt.target, idx = target && target.getAttribute ? target.getAttribute("data-i") : null;
      if (idx != null) {
        dragging = parseInt(idx, 10);
      } else if (target && target.getAttribute && target.getAttribute("data-bg") && pts.length < 40) {
        var d = toData(evt);
        if (!d) return;
        pts.push(d);
        dragging = pts.length - 1;
      } else {
        return;
      }
      evt.preventDefault();
      if (svg.setPointerCapture) { try { svg.setPointerCapture(evt.pointerId); } catch (e) { /* ignore */ } }
      render();
    });
    svg.addEventListener("pointermove", function (evt) {
      if (dragging < 0) return;
      var d = toData(evt);
      if (!d) return;
      pts[dragging] = d;
      render();
    });
    function endDrag() { dragging = -1; }
    svg.addEventListener("pointerup", endDrag);
    svg.addEventListener("pointercancel", endDrag);

    tilt.addEventListener("input", render);
    if (sq) sq.addEventListener("change", render);
    if (outBtn) outBtn.addEventListener("click", function () { if (pts.length < 40) { pts.push({ x: 19, y: 0.8 }); render(); } });
    if (resetBtn) resetBtn.addEventListener("click", function () { pts = initialPoints(); tilt.value = "0"; render(); });
    render();
  }

  function init() { initCLT(); initCI(); initLS(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
