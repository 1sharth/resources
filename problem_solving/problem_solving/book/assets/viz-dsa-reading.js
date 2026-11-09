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

  function start() { budgetWidget(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
