/* Interactive widgets for math-probability.html: Bayes area diagram and distribution explorer.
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
  function pct(x, d) { return (100 * x).toFixed(d === undefined ? 1 : d) + "%"; }

  /* ---------- Widget 1: Bayes as areas ---------- */
  function bayes() {
    var root = document.getElementById("viz-bayes");
    if (!root) return;
    var svg = root.querySelector("svg");
    var sPrior = document.getElementById("bayes-prior"), sSens = document.getElementById("bayes-sens"), sFpr = document.getElementById("bayes-fpr");
    var oPrior = document.getElementById("bayes-prior-out"), oSens = document.getElementById("bayes-sens-out"), oFpr = document.getElementById("bayes-fpr-out");
    var readout = document.getElementById("bayes-readout");

    function draw() {
      var prior = parseInt(sPrior.value, 10) / 1000;
      var sens = parseInt(sSens.value, 10) / 100;
      var fpr = parseFloat(sFpr.value) / 100;
      oPrior.textContent = pct(prior); oSens.textContent = pct(sens, 0); oFpr.textContent = pct(fpr);
      clear(svg);
      var X = 40, Y = 30, W = 480, H = 330;
      var ws = Math.max(2, W * prior);
      svg.appendChild(el("text", { x: X, y: 20, "class": "t-small t-muted" }, "everyone (area = 1)"));
      // sick strip: positives on top
      svg.appendChild(el("rect", { x: X, y: Y, width: ws, height: H, "class": "box" }));
      svg.appendChild(el("rect", { x: X, y: Y, width: ws, height: H * sens, "class": "box-accent" }));
      // healthy strip
      svg.appendChild(el("rect", { x: X + ws, y: Y, width: W - ws, height: H, "class": "box" }));
      if (fpr > 0) svg.appendChild(el("rect", { x: X + ws, y: Y, width: W - ws, height: H * fpr, "class": "box-trap" }));
      svg.appendChild(el("text", { x: X, y: Y + H + 20, "class": "t-small t-accent" }, "← sick: " + pct(prior) + " wide"));
      svg.appendChild(el("text", { x: X + W, y: Y + H + 20, "text-anchor": "end", "class": "t-small t-muted" }, "healthy: " + pct(1 - prior) + " wide →"));
      svg.appendChild(el("text", { x: X + W + 10, y: Y + Math.max(12, H * fpr / 2 + 4), "class": "t-small t-trap" }, "false +"));

      // natural frequencies out of 1,000
      var sick = 1000 * prior, tp = sick * sens, fp = (1000 - sick) * fpr, pos = tp + fp;
      var post = pos > 0 ? tp / pos : 0;
      var bx = 610, bw = 260;
      svg.appendChild(el("text", { x: bx, y: 50, "class": "t-small t-muted" }, "positives, out of 1,000 people"));
      if (pos > 0) {
        var wt = bw * tp / pos;
        svg.appendChild(el("rect", { x: bx, y: 64, width: Math.max(0, wt), height: 34, "class": "box-accent" }));
        svg.appendChild(el("rect", { x: bx + wt, y: 64, width: Math.max(0, bw - wt), height: 34, "class": "box-trap" }));
      }
      svg.appendChild(el("text", { x: bx, y: 124, "class": "t-small t-accent" }, "true +  " + tp.toFixed(1)));
      svg.appendChild(el("text", { x: bx + bw, y: 124, "text-anchor": "end", "class": "t-small t-trap" }, "false +  " + fp.toFixed(1)));
      svg.appendChild(el("text", { x: bx, y: 180, "class": "t-small t-muted" }, "P(sick | positive)"));
      svg.appendChild(el("text", { x: bx, y: 214, "class": "t-big t-accent" }, pct(post)));
      svg.appendChild(el("text", { x: bx, y: 262, "class": "t-small t-muted" }, "P(positive)"));
      svg.appendChild(el("text", { x: bx, y: 290, "class": "t-title" }, pct(pos / 1000)));

      readout.innerHTML = "Out of 1,000 people, <b>" + sick.toFixed(1) + "</b> are sick and <b>" + tp.toFixed(1) +
        "</b> of them test positive. Of the <b>" + (1000 - sick).toFixed(1) + "</b> healthy, <b>" + fp.toFixed(1) +
        "</b> also test positive. So P(sick | positive) = " + tp.toFixed(1) + " / (" + tp.toFixed(1) + " + " + fp.toFixed(1) +
        ") = <b>" + pct(post) + "</b>. The shaded areas are the only part of the universe left once you know the test was positive.";
    }
    [sPrior, sSens, sFpr].forEach(function (s) { s.addEventListener("input", draw); });
    draw();
  }

  /* ---------- Widget 2: distribution explorer ---------- */
  function logFact(n) { var s = 0; for (var i = 2; i <= n; i++) s += Math.log(i); return s; }
  function binomPmf(n, p, k) {
    if (p <= 0) return k === 0 ? 1 : 0;
    if (p >= 1) return k === n ? 1 : 0;
    return Math.exp(logFact(n) - logFact(k) - logFact(n - k) + k * Math.log(p) + (n - k) * Math.log(1 - p));
  }
  function poisPmf(l, k) { return Math.exp(-l + k * Math.log(l) - logFact(k)); }

  function dist() {
    var root = document.getElementById("viz-dist");
    if (!root) return;
    var svg = root.querySelector("svg");
    var readout = document.getElementById("dist-readout");
    var kind = "binomial";
    var ids = ["dist-n", "dist-p", "dist-lambda", "dist-mu", "dist-sigma"];
    var s = {};
    ids.forEach(function (id) { s[id] = document.getElementById(id); });
    var groups = {
      binomial: ["dist-n", "dist-p"], geometric: ["dist-p"], poisson: ["dist-lambda"], normal: ["dist-mu", "dist-sigma"]
    };
    var buttons = root.querySelectorAll("button[data-dist]");

    function val(id) { return parseFloat(s[id].value); }

    function draw() {
      ids.forEach(function (id) {
        var lab = s[id].closest("label");
        if (lab) lab.style.display = groups[kind].indexOf(id) < 0 ? "none" : "";
        var o = document.getElementById(id + "-out");
        if (o) o.textContent = s[id].value;
      });
      for (var b = 0; b < buttons.length; b++) buttons[b].setAttribute("aria-pressed", buttons[b].getAttribute("data-dist") === kind ? "true" : "false");
      clear(svg);
      var L = 60, R = 870, T = 30, B = 330;
      svg.appendChild(el("line", { x1: L, y1: B, x2: R, y2: B, "class": "edge" }));
      svg.appendChild(el("line", { x1: L, y1: T, x2: L, y2: B, "class": "edge" }));
      var mean, variance, name, txt;

      if (kind === "normal") {
        var mu = val("dist-mu"), sg = val("dist-sigma"), xmin = -10, xmax = 10, ymax = 1.4;
        var sx = function (x) { return L + (x - xmin) / (xmax - xmin) * (R - L); };
        var sy = function (y) { return B - y / ymax * (B - T); };
        [[2, "box-2"], [1, "box-accent"]].forEach(function (band) {
          var a = Math.max(xmin, mu - band[0] * sg), c = Math.min(xmax, mu + band[0] * sg);
          svg.appendChild(el("rect", { x: sx(a), y: T, width: sx(c) - sx(a), height: B - T, "class": band[1], opacity: 0.55 }));
        });
        var d = "";
        for (var i = 0; i <= 400; i++) {
          var x = xmin + (xmax - xmin) * i / 400;
          var y = Math.exp(-0.5 * Math.pow((x - mu) / sg, 2)) / (sg * Math.sqrt(2 * Math.PI));
          d += (i ? "L" : "M") + sx(x).toFixed(1) + "," + sy(y).toFixed(1);
        }
        svg.appendChild(el("path", { d: d, "class": "edge-accent", "stroke-width": 2.5 }));
        for (var t = xmin; t <= xmax; t += 2) svg.appendChild(el("text", { x: sx(t), y: B + 18, "text-anchor": "middle", "class": "t-small t-muted" }, String(t)));
        svg.appendChild(el("line", { x1: sx(mu), y1: T, x2: sx(mu), y2: B, "class": "edge-trap dashed" }));
        svg.appendChild(el("text", { x: sx(mu) + 6, y: T + 12, "class": "t-small t-trap" }, "mean"));
        svg.appendChild(el("text", { x: L + 6, y: T + 12, "class": "t-small t-muted" }, "density (y-axis fixed so you see the area stay 1)"));
        mean = mu; variance = sg * sg; name = "Normal(μ = " + mu + ", σ = " + sg + ")";
        txt = "Inner band: μ ± σ holds about 68% of the area; outer band μ ± 2σ about 95%; μ ± 3σ about 99.7%. Widen σ and the curve must flatten, because the total area stays 1.";
      } else {
        var pts = [], kmin = 0, kmax;
        if (kind === "binomial") {
          var n = val("dist-n"), p = val("dist-p");
          kmax = n;
          for (var k = 0; k <= n; k++) pts.push([k, binomPmf(n, p, k)]);
          mean = n * p; variance = n * p * (1 - p); name = "Binomial(n = " + n + ", p = " + p + ")";
          txt = "P(k) = C(n,k) p<sup>k</sup>(1−p)<sup>n−k</sup>: choose which k of the n trials succeed, times the chance of one such sequence.";
        } else if (kind === "geometric") {
          var g = val("dist-p");
          kmin = 1; kmax = Math.min(60, Math.max(10, Math.ceil(Math.log(0.001) / Math.log(1 - g))));
          for (var k2 = 1; k2 <= kmax; k2++) pts.push([k2, Math.pow(1 - g, k2 - 1) * g]);
          mean = 1 / g; variance = (1 - g) / (g * g); name = "Geometric(p = " + g + "), trials until first success";
          txt = "P(k) = (1−p)<sup>k−1</sup> p: k−1 failures, then a success. Every bar is the previous one times (1−p).";
        } else {
          var lam = val("dist-lambda");
          kmax = Math.ceil(lam + 4 * Math.sqrt(lam) + 4);
          for (var k3 = 0; k3 <= kmax; k3++) pts.push([k3, poisPmf(lam, k3)]);
          mean = lam; variance = lam; name = "Poisson(λ = " + lam + ")";
          txt = "P(k) = e<sup>−λ</sup> λ<sup>k</sup> / k!: the binomial with huge n and tiny p, where only np = λ survives.";
        }
        var ym = 0;
        pts.forEach(function (q) { ym = Math.max(ym, q[1]); });
        ym = ym * 1.12 || 1;
        var span = kmax - kmin + 1, bw = (R - L) / span;
        var stepLabel = Math.max(1, Math.ceil(span / 15));
        pts.forEach(function (q) {
          var h = q[1] / ym * (B - T), x = L + (q[0] - kmin) * bw;
          svg.appendChild(el("rect", { x: x + bw * 0.12, y: B - h, width: bw * 0.76, height: h, "class": "box-accent" }));
          if ((q[0] - kmin) % stepLabel === 0) svg.appendChild(el("text", { x: x + bw / 2, y: B + 18, "text-anchor": "middle", "class": "t-small t-muted" }, String(q[0])));
        });
        var mx = L + (mean - kmin + 0.5) * bw;
        if (mx <= R) {
          svg.appendChild(el("line", { x1: mx, y1: T, x2: mx, y2: B, "class": "edge-trap dashed" }));
          svg.appendChild(el("text", { x: mx + 6, y: T + 12, "class": "t-small t-trap" }, "mean"));
        }
        svg.appendChild(el("text", { x: L + 6, y: B + 40, "class": "t-small t-muted" }, "k (bar height = P(X = k), tallest bar ≈ " + (ym / 1.12).toFixed(3) + ")"));
      }
      readout.innerHTML = "<b>" + name + "</b>: mean = <b>" + (+mean.toFixed(3)) + "</b>, variance = <b>" + (+variance.toFixed(3)) +
        "</b>, standard deviation = <b>" + (+Math.sqrt(variance).toFixed(3)) + "</b>. " + txt;
    }
    for (var b = 0; b < buttons.length; b++) {
      buttons[b].addEventListener("click", function (ev) { kind = ev.currentTarget.getAttribute("data-dist"); draw(); });
    }
    ids.forEach(function (id) { if (s[id]) s[id].addEventListener("input", draw); });
    draw();
  }

  function init() {
    try { bayes(); } catch (err) { if (window.console) console.error(err); }
    try { dist(); } catch (err) { if (window.console) console.error(err); }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
