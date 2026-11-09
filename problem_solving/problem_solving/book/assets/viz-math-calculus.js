/* Interactive widgets for math-calculus.html.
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
    if (d === undefined) d = 3;
    if (!isFinite(v)) return v > 0 ? "∞" : "−∞";
    var s = (Math.abs(v) < 0.5 * Math.pow(10, -d) ? 0 : v).toFixed(d);
    return s.replace("-", "−");
  }
  function svgPoint(svg, evt) {
    var pt = svg.createSVGPoint();
    pt.x = evt.clientX; pt.y = evt.clientY;
    var m = svg.getScreenCTM();
    return m ? pt.matrixTransform(m.inverse()) : { x: 0, y: 0 };
  }
  function draggable(svg, handle, onMove) {
    handle.style.cursor = "grab";
    handle.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      handle.setPointerCapture(e.pointerId);
      function move(ev) { var p = svgPoint(svg, ev); onMove(p.x, p.y); }
      function up(ev) {
        handle.releasePointerCapture(ev.pointerId);
        handle.removeEventListener("pointermove", move);
        handle.removeEventListener("pointerup", up);
        handle.removeEventListener("pointercancel", up);
      }
      handle.addEventListener("pointermove", move);
      handle.addEventListener("pointerup", up);
      handle.addEventListener("pointercancel", up);
    });
  }
  function sig(z) { return 1 / (1 + Math.exp(-z)); }

  /* ---------- Widget 1: derivative zoom (secant -> tangent) ---------- */
  var FUNCS = {
    sq: { name: "x²", f: function (x) { return x * x; }, df: function (x) { return 2 * x; }, xr: [-3, 3], yr: [-1.5, 9.5], x0: 1 },
    sin: { name: "sin x", f: Math.sin, df: Math.cos, xr: [-6.5, 6.5], yr: [-1.7, 1.7], x0: 0.8 },
    exp: { name: "eˣ", f: Math.exp, df: Math.exp, xr: [-3, 2.6], yr: [-1.2, 13], x0: 1 },
    sig: { name: "σ(x)", f: sig, df: function (x) { var s = sig(x); return s * (1 - s); }, xr: [-7, 7], yr: [-0.25, 1.25], x0: 1 }
  };
  function derivWidget() {
    var root = document.getElementById("viz-deriv");
    if (!root) return;
    var svg = root.querySelector("svg");
    var sel = document.getElementById("d-fn"), hIn = document.getElementById("d-h"), hOut = document.getElementById("d-h-out");
    var readout = document.getElementById("d-readout");
    if (!sel || !hIn) return;
    var W = 900, H = 460, L = 40, R = 870, T = 20, B = 440;
    var gAxes = el("g", {}, svg), gPlot = el("g", {}, svg), gH = el("g", {}, svg);
    var defs = el("defs", {}, svg), clip = el("clipPath", { id: "calc-dz-clip" }, defs);
    el("rect", { x: L, y: T, width: R - L, height: B - T }, clip);
    gPlot.setAttribute("clip-path", "url(#calc-dz-clip)");
    var handle = el("circle", { r: 12, "class": "fill-accent", "fill-opacity": 0.4 }, gH);
    var x = FUNCS[sel.value].x0;
    function cur() { return FUNCS[sel.value] || FUNCS.sq; }
    function hVal() { return Math.pow(10, +hIn.value); } // slider holds log10(h)
    function sx(v) { var F = cur(); return L + (v - F.xr[0]) / (F.xr[1] - F.xr[0]) * (R - L); }
    function sy(v) { var F = cur(); return B - (v - F.yr[0]) / (F.yr[1] - F.yr[0]) * (B - T); }
    function line(x1, y1, x2, y2, cls, g) { return el("line", { x1: sx(x1), y1: sy(y1), x2: sx(x2), y2: sy(y2), "class": cls }, g); }
    function draw() {
      var F = cur(), h = hVal();
      if (hOut) hOut.textContent = h < 0.01 ? h.toExponential(1) : h.toFixed(h < 0.1 ? 3 : 2);
      clear(gAxes); clear(gPlot);
      // Axes and light grid.
      for (var gx = Math.ceil(F.xr[0]); gx <= F.xr[1]; gx++) line(gx, F.yr[0], gx, F.yr[1], "grid-line", gAxes);
      line(F.xr[0], 0, F.xr[1], 0, "edge", gAxes);
      line(0, F.yr[0], 0, F.yr[1], "edge", gAxes);
      txt(gAxes, R - 4, sy(0) - 6, "x", "t-small t-muted", "end");
      txt(gAxes, L + 6, T + 14, "f(x) = " + F.name, "t-small t-muted");
      // Curve.
      var d = "", n = 400;
      for (var i = 0; i <= n; i++) {
        var xv = F.xr[0] + (F.xr[1] - F.xr[0]) * i / n;
        d += (i ? " L" : "M") + sx(xv).toFixed(1) + "," + sy(F.f(xv)).toFixed(1);
      }
      el("path", { d: d, "class": "edge-strong" }, gPlot);
      var fx = F.f(x), fxh = F.f(x + h), slope = (fxh - fx) / h, exact = F.df(x);
      var span = F.xr[1] - F.xr[0];
      // Tangent (dashed) and secant.
      line(x - span, fx - exact * span, x + span, fx + exact * span, "edge-accent dashed", gPlot);
      line(x - span, fx - slope * span, x + span, fx + slope * span, "edge-trap", gPlot);
      // Rise/run triangle.
      el("path", { d: "M" + sx(x) + "," + sy(fx) + " L" + sx(x + h) + "," + sy(fx) + " L" + sx(x + h) + "," + sy(fxh), "class": "edge dashed" }, gPlot);
      el("circle", { cx: sx(x + h), cy: sy(fxh), r: 5, "class": "fill-trap" }, gPlot);
      el("circle", { cx: sx(x), cy: sy(fx), r: 5, "class": "fill-accent" }, gPlot);
      handle.setAttribute("cx", sx(x)); handle.setAttribute("cy", sy(fx));
      var err = Math.abs(slope - exact);
      if (readout) readout.innerHTML = "At x = <b>" + fmt(x, 2) + "</b>, h = <b>" + (h < 0.01 ? h.toExponential(1) : fmt(h, 3)) + "</b>: secant slope (f(x+h) − f(x)) / h = <b>" + fmt(slope, 4) +
        "</b>; exact derivative f′(x) = <b>" + fmt(exact, 4) + "</b>; gap = " + fmt(err, 4) + ". Shrink h and the solid secant swings onto the dashed tangent.";
    }
    var pending = false;
    draggable(svg, handle, function (px) {
      var F = cur();
      x = F.xr[0] + (px - L) / (R - L) * (F.xr[1] - F.xr[0]);
      x = Math.max(F.xr[0] + 0.05, Math.min(F.xr[1] - 0.05, Math.round(x * 100) / 100));
      if (!pending) { pending = true; requestAnimationFrame(function () { pending = false; draw(); }); }
    });
    sel.addEventListener("change", function () { x = cur().x0; draw(); });
    hIn.addEventListener("input", draw);
    var reset = document.getElementById("d-reset");
    if (reset) reset.addEventListener("click", function () { hIn.value = 0; x = cur().x0; draw(); });
    draw();
  }

  /* ---------- Widget 2: gradient descent on contour maps ---------- */
  var SURF = {
    bowl: {
      f: function (x, y) { return x * x + 3 * y * y; },
      g: function (x, y) { return [2 * x, 6 * y]; },
      levels: [0.1, 0.3, 0.6, 1, 1.6, 2.4, 3.4, 4.6, 6, 7.6], start: [-2.2, 1.1]
    },
    valleys: {
      f: function (x, y) { var q = x * x - 1; return q * q + 0.3 * x + 2 * y * y; },
      g: function (x, y) { return [4 * x * x * x - 4 * x + 0.3, 4 * y]; },
      levels: [-0.25, -0.1, 0.1, 0.3, 0.5, 0.8, 1.01, 1.4, 2, 3, 4.5, 6.5], start: [2.2, 1.1]
    }
  };
  function gdWidget() {
    var root = document.getElementById("viz-gd");
    if (!root) return;
    var svg = root.querySelector("svg");
    var sel = document.getElementById("g-surf"), lr = document.getElementById("g-lr"), lrOut = document.getElementById("g-lr-out");
    var readout = document.getElementById("g-readout");
    if (!sel || !lr) return;
    var W = 900, H = 460, CX = 450, CY = 230, S = 150; // x in [-2.8, 2.8], y in [-1.4, 1.4] after margins
    var defs = el("defs", {}, svg), clip = el("clipPath", { id: "calc-gd-clip" }, defs);
    el("rect", { x: 30, y: 20, width: 840, height: 420 }, clip);
    var gC = el("g", { "clip-path": "url(#calc-gd-clip)" }, svg), gP = el("g", { "clip-path": "url(#calc-gd-clip)" }, svg), gH = el("g", {}, svg);
    el("rect", { x: 30, y: 20, width: 840, height: 420, "class": "edge", fill: "none" }, svg);
    var handle = el("circle", { r: 12, "class": "fill-accent", "fill-opacity": 0.4 }, gH);
    var path = [], timer = null, status = "";
    function X(v) { return CX + v * S; }
    function Y(v) { return CY - v * S; }
    function surf() { return SURF[sel.value] || SURF.bowl; }

    function contours() {
      clear(gC);
      var F = surf(), nx = 112, ny = 56, x0 = -2.8, y0 = -1.4, dx = 5.6 / nx, dy = 2.8 / ny;
      var vals = [];
      for (var j = 0; j <= ny; j++) { vals.push([]); for (var i = 0; i <= nx; i++) vals[j].push(F.f(x0 + i * dx, y0 + j * dy)); }
      F.levels.forEach(function (lv, li) {
        var d = "";
        for (var j = 0; j < ny; j++) for (var i = 0; i < nx; i++) {
          var c = [vals[j][i], vals[j][i + 1], vals[j + 1][i + 1], vals[j + 1][i]];
          var px = [x0 + i * dx, x0 + (i + 1) * dx, x0 + (i + 1) * dx, x0 + i * dx];
          var py = [y0 + j * dy, y0 + j * dy, y0 + (j + 1) * dy, y0 + (j + 1) * dy];
          var pts = [];
          for (var e = 0; e < 4; e++) {
            var a = c[e], b = c[(e + 1) % 4];
            if ((a < lv) !== (b < lv)) {
              var t = (lv - a) / (b - a);
              var ex = px[e] + t * (px[(e + 1) % 4] - px[e]), ey = py[e] + t * (py[(e + 1) % 4] - py[e]);
              pts.push([X(ex), Y(ey)]);
            }
          }
          for (var k = 0; k + 1 < pts.length; k += 2)
            d += "M" + pts[k][0].toFixed(1) + "," + pts[k][1].toFixed(1) + "L" + pts[k + 1][0].toFixed(1) + "," + pts[k + 1][1].toFixed(1);
        }
        el("path", { d: d, "class": li % 2 ? "edge" : "edge-strong", "stroke-opacity": 0.55, "stroke-width": 1 }, gC);
      });
      el("line", { x1: X(-2.8), y1: Y(0), x2: X(2.8), y2: Y(0), "class": "grid-line" }, gC);
      el("line", { x1: X(0), y1: Y(-1.4), x2: X(0), y2: Y(1.4), "class": "grid-line" }, gC);
    }
    function drawPath() {
      clear(gP);
      if (!path.length) return;
      var d = "";
      path.forEach(function (p, i) { d += (i ? "L" : "M") + X(p[0]).toFixed(1) + "," + Y(p[1]).toFixed(1); });
      el("path", { d: d, "class": status === "diverged" ? "edge-trap" : "edge-accent", "stroke-width": 2 }, gP);
      path.forEach(function (p, i) {
        if (Math.abs(p[0]) < 50 && Math.abs(p[1]) < 50)
          el("circle", { cx: X(p[0]), cy: Y(p[1]), r: i ? 3.5 : 6, "class": status === "diverged" ? "fill-trap" : "fill-accent" }, gP);
      });
      handle.setAttribute("cx", X(path[0][0])); handle.setAttribute("cy", Y(path[0][1]));
      var p = path[path.length - 1], F = surf(), gr = F.g(p[0], p[1]);
      var gn = Math.hypot(gr[0], gr[1]);
      var msg = "Step <b>" + (path.length - 1) + "</b>: (x, y) = <b>(" + fmt(p[0], 3) + ", " + fmt(p[1], 3) + ")</b>, f = <b>" + fmt(F.f(p[0], p[1]), 4) + "</b>, |∇f| = " + fmt(gn, 4) + ". ";
      if (status === "diverged") msg += "<b>Diverged</b>: each step overshoots by more than it corrects, so the error grows. Lower the learning rate.";
      else if (status === "converged") msg += "Converged: the gradient is (almost) zero here.";
      else msg += "Each step moves by −η∇f = (" + fmt(-lr.value * gr[0], 3) + ", " + fmt(-lr.value * gr[1], 3) + ").";
      if (readout) readout.innerHTML = msg;
    }
    function step() {
      if (status) return false;
      var F = surf(), p = path[path.length - 1], g = F.g(p[0], p[1]), eta = +lr.value;
      var q = [p[0] - eta * g[0], p[1] - eta * g[1]];
      path.push(q);
      var gq = F.g(q[0], q[1]);
      if (!isFinite(q[0]) || !isFinite(q[1]) || Math.abs(q[0]) > 1e3 || Math.abs(q[1]) > 1e3) status = "diverged";
      else if (Math.hypot(gq[0], gq[1]) < 1e-4) status = "converged";
      else if (path.length > 400) status = "stopped";
      drawPath();
      return !status;
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function restart(start) { stop(); status = ""; path = [start || surf().start.slice()]; drawPath(); }
    function run() {
      stop();
      var n = 0;
      timer = setInterval(function () { n++; if (!step() || n >= 80) stop(); }, 90);
    }
    lr.addEventListener("input", function () {
      if (lrOut) lrOut.textContent = (+lr.value).toFixed(2);
      restart(path.length ? path[0] : null);
    });
    sel.addEventListener("change", function () { contours(); restart(); });
    var b;
    if ((b = document.getElementById("g-step"))) b.addEventListener("click", function () { stop(); step(); });
    if ((b = document.getElementById("g-run"))) b.addEventListener("click", run);
    if ((b = document.getElementById("g-reset"))) b.addEventListener("click", function () { restart(); });
    var pending = false;
    draggable(svg, handle, function (px, py) {
      var x = Math.max(-2.7, Math.min(2.7, (px - CX) / S)), y = Math.max(-1.35, Math.min(1.35, (CY - py) / S));
      stop(); status = ""; path = [[Math.round(x * 100) / 100, Math.round(y * 100) / 100]];
      if (!pending) { pending = true; requestAnimationFrame(function () { pending = false; drawPath(); }); }
    });
    if (lrOut) lrOut.textContent = (+lr.value).toFixed(2);
    contours();
    restart();
  }

  document.addEventListener("DOMContentLoaded", function () {
    derivWidget();
    gdWidget();
  });
})();
