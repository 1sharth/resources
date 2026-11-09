/* Interactive widgets for sys-structures.html.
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
  function fmt(v, d) { if (d === undefined) d = 1; return v.toFixed(d).replace("-", "−"); }
  function pct(p) {
    if (p >= 0.01) return fmt(p * 100, 1) + "%";
    if (p >= 0.0001) return fmt(p * 100, 3) + "%";
    return "1 in " + Math.round(1 / p).toLocaleString("en-GB");
  }

  /* False-positive rate against the number of hash functions, for a given
     budget of bits per item. The curve has a visible minimum at k = (m/n) ln 2. */
  function bloomWidget() {
    var mount = document.getElementById("viz-bloom");
    if (!mount) return;
    var svg = mount.querySelector("svg");
    var bIn = document.getElementById("b-bits");
    var kIn = document.getElementById("b-k");
    var bOut = document.getElementById("b-bits-out");
    var kOut = document.getElementById("b-k-out");
    var optBtn = document.getElementById("b-opt");
    var readout = document.getElementById("b-readout");
    if (!svg || !bIn || !kIn) return;

    var X0 = 95, X1 = 620, Y0 = 85, Y1 = 380, KMAX = 20;

    function fp(mn, k) { return Math.pow(1 - Math.exp(-k / mn), k); }

    function draw() {
      var mn = +bIn.value / 10, k = +kIn.value;
      var kOpt = mn * Math.LN2;
      var p = fp(mn, k), pOpt = fp(mn, kOpt);
      clear(svg);

      /* Log scale on the vertical axis: false-positive rates span decades. */
      var lo = Math.min(pOpt / 3, 1e-6), hi = 1;
      function px(kk) { return X0 + (kk / KMAX) * (X1 - X0); }
      function py(v) {
        var t = (Math.log10(Math.max(v, lo)) - Math.log10(lo)) / (Math.log10(hi) - Math.log10(lo));
        return Y1 - t * (Y1 - Y0);
      }

      txt(svg, 16, 28, "Bloom filter: false-positive rate against the number of hash functions", "t-title");
      txt(svg, 16, 50, "p ≈ (1 − e^(−k/(m/n)))^k  ·  more hashes set more bits, so there is a best k, not a biggest k", "t-small t-muted");

      var dec = Math.ceil(Math.log10(lo));
      for (var e2 = dec; e2 <= 0; e2++) {
        var v = Math.pow(10, e2), y = py(v);
        if (y > Y1 || y < Y0) continue;
        el("line", { x1: X0, y1: y, x2: X1, y2: y, "class": "grid-line" }, svg);
        txt(svg, X0 - 10, y + 4, e2 === 0 ? "100%" : (e2 === -2 ? "1%" : "10^" + e2), "t-small t-muted", "end");
      }
      el("line", { x1: X0, y1: Y1, x2: X1, y2: Y1, "class": "edge-strong" }, svg);
      el("line", { x1: X0, y1: Y0, x2: X0, y2: Y1, "class": "edge-strong" }, svg);
      for (var t2 = 0; t2 <= KMAX; t2 += 5) txt(svg, px(t2), Y1 + 20, "" + t2, "t-small t-muted", "middle");
      txt(svg, (X0 + X1) / 2, Y1 + 42, "k (hash functions per item)", "t-small t-muted", "middle");

      var d = "";
      for (var kk = 0.2; kk <= KMAX; kk += 0.2) {
        d += (d ? " L " : "M ") + fmt(px(kk), 1) + " " + fmt(py(fp(mn, kk)), 1);
      }
      el("path", { d: d, fill: "none", "class": "edge-accent" }, svg);

      el("line", { x1: px(kOpt), y1: Y0, x2: px(kOpt), y2: Y1, "class": "edge-trap dashed" }, svg);
      txt(svg, px(kOpt) + 8, Y0 + 16, "best k = (m/n)·ln2 = " + fmt(kOpt, 1), "t-small t-trap");
      el("circle", { cx: px(k), cy: py(p), r: 7, "class": "fill-accent" }, svg);

      /* Bit array: roughly what fraction of bits are set at this k. */
      var set = 1 - Math.exp(-k / mn);
      var BX = 660, BY = 120, cols = 10, cell = 18;
      txt(svg, BX, BY - 26, "bits set: " + fmt(set * 100, 0) + "%", "t-small t-muted");
      for (var i = 0; i < 100; i++) {
        var on = i < Math.round(set * 100);
        el("rect", {
          x: BX + (i % cols) * cell, y: BY + Math.floor(i / cols) * cell,
          width: cell - 3, height: cell - 3, rx: 2,
          "class": on ? "fill-accent" : "fill-line"
        }, svg);
      }
      txt(svg, BX, BY + 10 * cell + 16, "At the best k about half", "t-small t-muted");
      txt(svg, BX, BY + 10 * cell + 32, "the bits are set: the most", "t-small t-muted");
      txt(svg, BX, BY + 10 * cell + 48, "information per bit.", "t-small t-muted");

      bOut.textContent = fmt(mn, 1);
      kOut.textContent = k;
      var mib = (mn * 100e6) / 8 / 1048576;
      readout.textContent = "With " + fmt(mn, 1) + " bits per item and k = " + k
        + ", the false-positive rate is " + pct(p) + ". The best k here is " + fmt(kOpt, 1)
        + ", which would give " + pct(pOpt) + ". For 100 million items this filter costs "
        + fmt(mib, 0) + " MiB, and the item size makes no difference: a 1 KB URL costs the same as an 8-byte integer.";
    }

    bIn.addEventListener("input", draw);
    kIn.addEventListener("input", draw);
    if (optBtn) optBtn.addEventListener("click", function () {
      kIn.value = Math.max(1, Math.min(+kIn.max, Math.round((+bIn.value / 10) * Math.LN2)));
      draw();
    });
    draw();
  }

  function start() { bloomWidget(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
