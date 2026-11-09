/* Interactive widgets for math-linear-algebra.html.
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
  function fmt(v, d) {
    if (d === undefined) d = 2;
    var s = (Math.abs(v) < 0.5 * Math.pow(10, -d) ? 0 : v).toFixed(d);
    return s.replace("-", "−");
  }
  function svgPoint(svg, evt) {
    var pt = svg.createSVGPoint();
    pt.x = evt.clientX; pt.y = evt.clientY;
    var m = svg.getScreenCTM();
    return m ? pt.matrixTransform(m.inverse()) : { x: 0, y: 0 };
  }
  function markers(defs, prefix) {
    ["accent", "trap", "drill", "strong"].forEach(function (c) {
      var m = el("marker", { id: prefix + "-" + c, viewBox: "0 0 10 10", refX: "9", refY: "5",
        markerWidth: "7", markerHeight: "7", orient: "auto-start-reverse" }, defs);
      el("path", { d: "M0,0 L10,5 L0,10 z", "class": "ah-" + c }, m);
    });
  }
  /* Make a circle draggable; onMove receives SVG coordinates. Works with mouse, pen and touch. */
  function draggable(svg, handle, onMove) {
    handle.style.cursor = "grab";
    handle.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      handle.setPointerCapture(e.pointerId);
      handle.style.cursor = "grabbing";
      function move(ev) { var p = svgPoint(svg, ev); onMove(p.x, p.y); }
      function up(ev) {
        handle.releasePointerCapture(ev.pointerId);
        handle.style.cursor = "grab";
        handle.removeEventListener("pointermove", move);
        handle.removeEventListener("pointerup", up);
        handle.removeEventListener("pointercancel", up);
      }
      handle.addEventListener("pointermove", move);
      handle.addEventListener("pointerup", up);
      handle.addEventListener("pointercancel", up);
    });
  }

  /* ---------- Widget 1: 2D transformation playground ---------- */
  function transformWidget() {
    var root = document.getElementById("viz-transform");
    if (!root) return;
    var svg = root.querySelector("svg");
    var readout = document.getElementById("m-readout");
    var ids = ["a", "b", "c", "d"];
    var inputs = {}, outs = {};
    for (var i = 0; i < ids.length; i++) {
      inputs[ids[i]] = document.getElementById("m-" + ids[i]);
      outs[ids[i]] = document.getElementById("m-" + ids[i] + "-out");
      if (!inputs[ids[i]]) return;
    }
    var W = 900, H = 460, CX = 450, CY = 230, S = 50;
    var PRESETS = {
      "m-id": [1, 0, 0, 1], "m-rot": [0, -1, 1, 0], "m-shear": [1, 1, 0, 1],
      "m-swap": [0, 1, 1, 0], "m-squash": [1, 2, 0.5, 1], "m-stretch": [2, 1, 1, 2]
    };
    var defs = el("defs", {}, svg);
    markers(defs, "la-tf-ah");
    var clip = el("clipPath", { id: "la-tf-clip" }, defs);
    el("rect", { x: 0, y: 0, width: W, height: H }, clip);
    var gStatic = el("g", { "clip-path": "url(#la-tf-clip)" }, svg);
    var gDyn = el("g", { "clip-path": "url(#la-tf-clip)" }, svg);
    var gTop = el("g", {}, svg);
    // Handles persist across redraws so pointer capture survives a drag.
    var gHandles = el("g", {}, svg);
    var hi = el("circle", { r: 12, "class": "fill-accent", "fill-opacity": 0.35 }, gHandles);
    var hj = el("circle", { r: 12, "class": "fill-trap", "fill-opacity": 0.35 }, gHandles);
    draggable(svg, hi, function (x, y) { setFromDrag("a", "c", x, y); });
    draggable(svg, hj, function (x, y) { setFromDrag("b", "d", x, y); });

    // Original grid (faint) and axes.
    for (var gx = -9; gx <= 9; gx++) el("line", { x1: CX + gx * S, y1: 0, x2: CX + gx * S, y2: H, "class": "grid-line" }, gStatic);
    for (var gy = -5; gy <= 5; gy++) el("line", { x1: 0, y1: CY - gy * S, x2: W, y2: CY - gy * S, "class": "grid-line" }, gStatic);

    function P(x, y) { return [CX + x * S, CY - y * S]; }

    function draw() {
      var a = +inputs.a.value, b = +inputs.b.value, c = +inputs.c.value, d = +inputs.d.value;
      ids.forEach(function (k) { if (outs[k]) outs[k].textContent = fmt(+inputs[k].value, 1); });
      while (gDyn.firstChild) gDyn.removeChild(gDyn.firstChild);
      while (gTop.firstChild) gTop.removeChild(gTop.firstChild);
      function T(x, y) { return P(a * x + b * y, c * x + d * y); }
      // Transformed grid lines.
      for (var k = -12; k <= 12; k++) {
        var p1 = T(k, -12), p2 = T(k, 12), q1 = T(-12, k), q2 = T(12, k);
        var cls = k === 0 ? "edge-strong" : "edge";
        el("line", { x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1], "class": cls, "stroke-opacity": k === 0 ? 1 : 0.45 }, gDyn);
        el("line", { x1: q1[0], y1: q1[1], x2: q2[0], y2: q2[1], "class": cls, "stroke-opacity": k === 0 ? 1 : 0.45 }, gDyn);
      }
      // Image of the unit square.
      var sq = [T(0, 0), T(1, 0), T(1, 1), T(0, 1)];
      el("polygon", { points: sq.map(function (p) { return p.join(","); }).join(" "), "class": "box-accent", "fill-opacity": 0.55 }, gDyn);
      // Eigen-directions.
      var tr = a + d, det = a * d - b * c, disc = tr * tr - 4 * det;
      var eig = [];
      var isScalar = Math.abs(b) < 1e-9 && Math.abs(c) < 1e-9 && Math.abs(a - d) < 1e-9;
      if (disc >= -1e-9 && !isScalar) {
        var r = Math.sqrt(Math.max(0, disc));
        var lams = r < 1e-9 ? [tr / 2] : [(tr + r) / 2, (tr - r) / 2];
        lams.forEach(function (lam) {
          var v;
          if (Math.abs(b) > 1e-9) v = [b, lam - a];
          else if (Math.abs(c) > 1e-9) v = [lam - d, c];
          else v = Math.abs(a - lam) < 1e-9 ? [1, 0] : [0, 1];
          var n = Math.hypot(v[0], v[1]);
          if (n > 1e-9) eig.push({ lam: lam, v: [v[0] / n, v[1] / n] });
        });
        eig.forEach(function (e) {
          var e1 = P(-20 * e.v[0], -20 * e.v[1]), e2 = P(20 * e.v[0], 20 * e.v[1]);
          el("line", { x1: e1[0], y1: e1[1], x2: e2[0], y2: e2[1], "class": "edge-drill dashed" }, gDyn);
        });
      }
      // Basis vectors and their handles.
      var o = P(0, 0), ti = P(a, c), tj = P(b, d);
      el("line", { x1: o[0], y1: o[1], x2: ti[0], y2: ti[1], "class": "edge-accent", "stroke-width": 3, "marker-end": "url(#la-tf-ah-accent)" }, gTop);
      el("line", { x1: o[0], y1: o[1], x2: tj[0], y2: tj[1], "class": "edge-trap", "stroke-width": 3, "marker-end": "url(#la-tf-ah-trap)" }, gTop);
      txt(gTop, ti[0] + 12, ti[1] - 10, "î → (" + fmt(a, 1) + ", " + fmt(c, 1) + ")", "t-small t-accent");
      txt(gTop, tj[0] + 12, tj[1] - 10, "ĵ → (" + fmt(b, 1) + ", " + fmt(d, 1) + ")", "t-small t-trap");
      hi.setAttribute("cx", ti[0]); hi.setAttribute("cy", ti[1]);
      hj.setAttribute("cx", tj[0]); hj.setAttribute("cy", tj[1]);
      // Readout.
      var msg = "Matrix <b>[[" + fmt(a, 1) + ", " + fmt(b, 1) + "], [" + fmt(c, 1) + ", " + fmt(d, 1) + "]]</b>. Determinant <b>" + fmt(det) + "</b>: ";
      if (Math.abs(det) < 1e-9) msg += "space is squashed onto a line or a point, so the matrix is <b>not invertible</b>. ";
      else msg += "areas scale by " + fmt(Math.abs(det)) + (det < 0 ? " and orientation flips (î and ĵ swap handedness)" : "") + "; <b>invertible</b>. ";
      if (isScalar) msg += "Every direction is an eigen-direction (pure scaling by " + fmt(a) + ").";
      else if (eig.length) msg += "Eigen-directions (dashed): " + eig.map(function (e) { return "λ = <b>" + fmt(e.lam) + "</b> along (" + fmt(e.v[0]) + ", " + fmt(e.v[1]) + ")"; }).join("; ") + ".";
      else msg += "No real eigen-directions: every vector gets turned (complex eigenvalues).";
      if (readout) readout.innerHTML = msg;
    }
    function clampTo(input, v) {
      var lo = +input.min, hi = +input.max, st = +input.step || 0.1;
      v = Math.round(v / st) * st;
      return Math.max(lo, Math.min(hi, v));
    }
    var pending = false;
    function setFromDrag(kx, ky, sx, sy) {
      inputs[kx].value = clampTo(inputs[kx], (sx - CX) / S);
      inputs[ky].value = clampTo(inputs[ky], (CY - sy) / S);
      if (!pending) { pending = true; requestAnimationFrame(function () { pending = false; draw(); }); }
    }
    ids.forEach(function (k) { inputs[k].addEventListener("input", draw); });
    function setAll(v) { ids.forEach(function (k, i) { inputs[k].value = v[i]; }); draw(); }
    var reset = document.getElementById("m-reset");
    if (reset) reset.addEventListener("click", function () { setAll([1, 0, 0, 1]); });
    Object.keys(PRESETS).forEach(function (id) {
      var btn = document.getElementById(id);
      if (btn) btn.addEventListener("click", function () { setAll(PRESETS[id]); });
    });
    draw();
  }

  /* ---------- Widget 2: dot product and projection ---------- */
  function dotWidget() {
    var root = document.getElementById("viz-dot");
    if (!root) return;
    var svg = root.querySelector("svg");
    var readout = document.getElementById("dot-readout");
    var W = 900, H = 460, CX = 450, CY = 250, S = 60;
    var A0 = [3, 1], B0 = [1, 2.5];
    var A = A0.slice(), B = B0.slice();
    var defs = el("defs", {}, svg);
    markers(defs, "la-dot-ah");
    var g0 = el("g", {}, svg), g = el("g", {}, svg), gH = el("g", {}, svg);
    var ha = el("circle", { r: 12, "class": "fill-accent", "fill-opacity": 0.35 }, gH);
    var hb = el("circle", { r: 12, "class": "fill-trap", "fill-opacity": 0.35 }, gH);
    draggable(svg, ha, function (x, y) { set(A, x, y); });
    draggable(svg, hb, function (x, y) { set(B, x, y); });
    for (var gx = -7; gx <= 7; gx++) el("line", { x1: CX + gx * S, y1: 0, x2: CX + gx * S, y2: H, "class": "grid-line" }, g0);
    for (var gy = -3; gy <= 4; gy++) el("line", { x1: 0, y1: CY - gy * S, x2: W, y2: CY - gy * S, "class": "grid-line" }, g0);
    el("line", { x1: 0, y1: CY, x2: W, y2: CY, "class": "edge" }, g0);
    el("line", { x1: CX, y1: 0, x2: CX, y2: H, "class": "edge" }, g0);
    function P(v) { return [CX + v[0] * S, CY - v[1] * S]; }

    function draw() {
      while (g.firstChild) g.removeChild(g.firstChild);
      var dot = A[0] * B[0] + A[1] * B[1];
      var na = Math.hypot(A[0], A[1]), nb = Math.hypot(B[0], B[1]);
      var o = P([0, 0]), pa = P(A), pb = P(B);
      var cos = na > 1e-9 && nb > 1e-9 ? dot / (na * nb) : 0;
      cos = Math.max(-1, Math.min(1, cos));
      var theta = Math.acos(cos);
      // Projection of a onto b.
      var k = nb > 1e-9 ? dot / (nb * nb) : 0;
      var proj = [k * B[0], k * B[1]], pp = P(proj);
      // Line through b (so the projection can land behind the origin).
      if (nb > 1e-9) {
        var u = [B[0] / nb, B[1] / nb], l1 = P([-12 * u[0], -12 * u[1]]), l2 = P([12 * u[0], 12 * u[1]]);
        el("line", { x1: l1[0], y1: l1[1], x2: l2[0], y2: l2[1], "class": "grid-line", "stroke-width": 2 }, g);
      }
      // Angle arc.
      if (na > 1e-9 && nb > 1e-9) {
        var r = 34, angA = Math.atan2(A[1], A[0]), angB = Math.atan2(B[1], B[0]);
        var d = angB - angA; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
        var s1 = [CX + r * Math.cos(angA), CY - r * Math.sin(angA)], s2 = [CX + r * Math.cos(angA + d), CY - r * Math.sin(angA + d)];
        el("path", { d: "M" + s1.join(",") + " A" + r + "," + r + " 0 0," + (d > 0 ? 0 : 1) + " " + s2.join(","), "class": "edge-strong" }, g);
        var mid = angA + d / 2;
        txt(g, CX + (r + 18) * Math.cos(mid), CY - (r + 18) * Math.sin(mid) + 4, "θ", "t-small", "middle");
      }
      // Drop from a's tip to the projection, then the projection itself.
      el("line", { x1: pa[0], y1: pa[1], x2: pp[0], y2: pp[1], "class": "edge dashed" }, g);
      el("line", { x1: o[0], y1: o[1], x2: pp[0], y2: pp[1], "class": "edge-drill", "stroke-width": 5, "stroke-opacity": 0.75 }, g);
      el("line", { x1: o[0], y1: o[1], x2: pa[0], y2: pa[1], "class": "edge-accent", "stroke-width": 3, "marker-end": "url(#la-dot-ah-accent)" }, g);
      el("line", { x1: o[0], y1: o[1], x2: pb[0], y2: pb[1], "class": "edge-trap", "stroke-width": 3, "marker-end": "url(#la-dot-ah-trap)" }, g);
      txt(g, pa[0] + 12, pa[1] - 10, "a = (" + fmt(A[0], 1) + ", " + fmt(A[1], 1) + ")", "t-small t-accent");
      txt(g, pb[0] + 12, pb[1] - 10, "b = (" + fmt(B[0], 1) + ", " + fmt(B[1], 1) + ")", "t-small t-trap");
      txt(g, pp[0] + 10, pp[1] + 20, "projection of a on b", "t-small t-drill");
      ha.setAttribute("cx", pa[0]); ha.setAttribute("cy", pa[1]);
      hb.setAttribute("cx", pb[0]); hb.setAttribute("cy", pb[1]);
      var verdict = Math.abs(cos) < 0.05 ? "perpendicular: a has no component along b" :
        cos > 0.9 ? "pointing almost the same way" : cos > 0 ? "broadly the same way" :
        cos < -0.9 ? "pointing almost opposite ways" : "broadly opposite ways";
      if (readout) readout.innerHTML =
        "a · b = " + fmt(A[0], 1) + "×" + fmt(B[0], 1) + " + " + fmt(A[1], 1) + "×" + fmt(B[1], 1) + " = <b>" + fmt(dot) + "</b>. " +
        "|a| = <b>" + fmt(na) + "</b>, |b| = <b>" + fmt(nb) + "</b>, so |a||b| cos θ = " + fmt(na * nb * cos) + " (same number). " +
        "Cosine similarity = <b>" + fmt(cos, 3) + "</b>, θ = <b>" + fmt(theta * 180 / Math.PI, 1) + "°</b> (" + verdict + "). " +
        "Projection of a on b = (a·b / |b|²) b = <b>(" + fmt(proj[0]) + ", " + fmt(proj[1]) + ")</b>, signed length " + fmt(nb > 1e-9 ? dot / nb : 0) + ".";
    }
    var pending = false;
    function set(v, sx, sy) {
      v[0] = Math.max(-7, Math.min(7, Math.round((sx - CX) / S * 10) / 10));
      v[1] = Math.max(-3.5, Math.min(4, Math.round((CY - sy) / S * 10) / 10));
      if (!pending) { pending = true; requestAnimationFrame(function () { pending = false; draw(); }); }
    }
    var reset = document.getElementById("dot-reset");
    if (reset) reset.addEventListener("click", function () { A = A0.slice(); B = B0.slice(); draw(); });
    var perp = document.getElementById("dot-perp");
    if (perp) perp.addEventListener("click", function () { B = [-A[1], A[0]]; draw(); });
    var opp = document.getElementById("dot-opp");
    if (opp) opp.addEventListener("click", function () { B = [-A[0], -A[1]]; draw(); });
    draw();
  }

  document.addEventListener("DOMContentLoaded", function () {
    transformWidget();
    dotWidget();
  });
})();
