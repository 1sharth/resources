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

  function init() {
    try { pascal(); } catch (err) { if (window.console) console.error(err); }
    try { lattice(); } catch (err) { if (window.console) console.error(err); }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
