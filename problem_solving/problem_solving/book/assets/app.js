/* Deductive Problem Solver: page shell and interactive components.
   Pages ship plain semantic HTML; this file adds navigation, tabs, quizzes, search. */
(function () {
  "use strict";

  var store = {
    get: function (k, d) {
      try { var v = localStorage.getItem("dps:" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; }
    },
    set: function (k, v) {
      try { localStorage.setItem("dps:" + k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ }
    }
  };

  // Theme: apply stored explicit choice; "system" sets nothing.
  var THEMES = ["system", "light", "dark"];
  function applyTheme(t) {
    if (t === "light" || t === "dark") document.documentElement.setAttribute("data-theme", t);
    else document.documentElement.removeAttribute("data-theme");
  }
  applyTheme(store.get("theme", "system"));

  var BOOK = window.BOOK || { parts: [] };
  var flat = [];
  BOOK.parts.forEach(function (p) {
    p.pages.forEach(function (pg) { flat.push({ file: pg[0], title: pg[1], blurb: pg[2], part: p }); });
  });

  function currentFile() {
    var seg = location.pathname.split("/").pop() || "";
    if (!/\.html?$/i.test(seg)) seg = "index.html";
    return seg;
  }
  var here = currentFile();
  var hereIdx = -1;
  flat.forEach(function (p, i) { if (p.file === here) hereIdx = i; });

  function el(tag, attrs, html) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === "class") n.className = attrs[k];
      else if (k === "text") n.textContent = attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    if (html != null) n.innerHTML = html;
    return n;
  }
  function slug(s) {
    return s.toLowerCase().replace(/<[^>]+>/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
  }

  var ICON = {
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    system: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>',
    light: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    dark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>'
  };

  var done = store.get("done", []);
  function isDone(f) { return done.indexOf(f) !== -1; }
  function setDone(f, v) {
    done = done.filter(function (x) { return x !== f; });
    if (v) done.push(f);
    store.set("done", done);
    refreshProgress();
  }

  /* ---------------- shell ---------------- */
  function buildShell() {
    var content = document.querySelector("article.chapter, .home");
    if (!content) return;

    var top = el("header", { class: "topbar" });
    var menuBtn = el("button", { class: "icon-btn menu-btn", "aria-label": "Open chapter list", type: "button" }, ICON.menu);
    var brand = el("a", { class: "brand", href: "index.html" },
      '<span class="brand-mark">∎</span><span class="brand-name">' + BOOK.title + "</span>");
    var spacer = el("div", { class: "spacer" });
    var searchBtn = el("button", { class: "icon-btn search-trigger", type: "button", "aria-label": "Search the guide" },
      ICON.search + "<span>Search the guide</span><kbd>/</kbd>");
    var theme = store.get("theme", "system");
    var themeBtn = el("button", { class: "icon-btn", type: "button" });
    function paintTheme() {
      themeBtn.innerHTML = ICON[theme];
      themeBtn.setAttribute("aria-label", "Theme: " + theme + ". Click to change.");
      themeBtn.title = "Theme: " + theme;
    }
    paintTheme();
    themeBtn.addEventListener("click", function () {
      theme = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];
      store.set("theme", theme); applyTheme(theme); paintTheme();
    });
    var prog = el("div", { class: "reading-progress" });
    top.append(menuBtn, brand, spacer, searchBtn, themeBtn, prog);

    var layout = el("div", { class: "layout" });
    var rail = buildRail();
    var main = el("main", { class: "main", id: "main" });
    var toc = el("aside", { class: "toc", "aria-label": "On this page" });
    var scrim = el("div", { class: "scrim" });

    content.parentNode.insertBefore(top, content);
    content.parentNode.insertBefore(layout, content);
    main.appendChild(content);
    layout.append(rail, main, toc);
    document.body.appendChild(scrim);

    menuBtn.addEventListener("click", function () { document.body.classList.toggle("rail-open"); });
    scrim.addEventListener("click", function () { document.body.classList.remove("rail-open"); });
    searchBtn.addEventListener("click", openSearch);

    if (content.matches("article.chapter")) {
      buildToc(content, toc);
      buildFooter(content);
    }
    window.addEventListener("scroll", function () {
      var h = document.documentElement;
      var max = h.scrollHeight - h.clientHeight;
      prog.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
    }, { passive: true });
  }

  var railLinks = [];
  var progressEls = null;
  function buildRail() {
    var rail = el("nav", { class: "rail", "aria-label": "Chapters" });
    var pr = el("div", { class: "rail-progress" },
      '<div class="label"><span>Your progress</span><span class="pc"></span></div><div class="bar"><i></i></div>');
    rail.appendChild(pr);
    progressEls = { pc: pr.querySelector(".pc"), bar: pr.querySelector(".bar > i") };
    var home = el("a", { href: "index.html" }, '<span class="dot"></span><span>Home</span>');
    if (here === "index.html") home.setAttribute("aria-current", "page");
    rail.appendChild(home);
    var openParts = store.get("openParts", null);
    BOOK.parts.forEach(function (p) {
      var hasHere = p.pages.some(function (pg) { return pg[0] === here; });
      var open = openParts ? (openParts.indexOf(p.id) !== -1 || hasHere) : true;
      var wrap = el("div", { class: "rail-part" + (open ? "" : " collapsed") });
      var btn = el("button", { type: "button", "aria-expanded": String(open) },
        "<span>" + p.name + '</span><span class="chev" aria-hidden="true">▾</span>');
      btn.addEventListener("click", function () {
        var c = wrap.classList.toggle("collapsed");
        btn.setAttribute("aria-expanded", String(!c));
        var ids = [];
        rail.querySelectorAll(".rail-part").forEach(function (w, i) {
          if (!w.classList.contains("collapsed")) ids.push(BOOK.parts[i].id);
        });
        store.set("openParts", ids);
      });
      var ul = el("ul");
      p.pages.forEach(function (pg) {
        var a = el("a", { href: pg[0], "data-file": pg[0] }, '<span class="dot"></span><span>' + pg[1] + "</span>");
        if (pg[0] === here) a.setAttribute("aria-current", "page");
        railLinks.push(a);
        var li = el("li"); li.appendChild(a); ul.appendChild(li);
      });
      wrap.append(btn, ul);
      rail.appendChild(wrap);
    });
    setTimeout(function () {
      var cur = rail.querySelector('[aria-current="page"]');
      if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: "center" });
      window.scrollTo(0, window.scrollY);
    }, 0);
    return rail;
  }
  function refreshProgress() {
    railLinks.forEach(function (a) { a.classList.toggle("done", isDone(a.getAttribute("data-file"))); });
    document.querySelectorAll(".part-card a[data-file]").forEach(function (a) {
      a.classList.toggle("done", isDone(a.getAttribute("data-file")));
    });
    if (progressEls) {
      var n = flat.filter(function (p) { return isDone(p.file); }).length;
      progressEls.pc.textContent = n + " / " + flat.length;
      progressEls.bar.style.width = (flat.length ? (n / flat.length) * 100 : 0) + "%";
    }
  }

  function buildToc(article, toc) {
    var hs = article.querySelectorAll("h2");
    if (!hs.length) return;
    toc.innerHTML = '<div class="toc-title">On this page</div>';
    var ol = el("ol");
    var links = [];
    hs.forEach(function (h) {
      if (h.closest(".quiz, .takeaways") && !h.id) h.id = slug(h.textContent);
      if (!h.id) h.id = slug(h.textContent);
      var a = el("a", { href: "#" + h.id, text: h.textContent });
      links.push([h, a]);
      var li = el("li"); li.appendChild(a); ol.appendChild(li);
    });
    toc.appendChild(ol);
    function spy() {
      var y = window.scrollY + 120, cur = null;
      links.forEach(function (p) { if (p[0].offsetTop <= y) cur = p[1]; });
      links.forEach(function (p) { p[1].classList.toggle("active", p[1] === cur); });
    }
    window.addEventListener("scroll", spy, { passive: true });
    spy();
  }

  function buildFooter(article) {
    var f = el("footer", { class: "ch-footer" });
    var btn = el("button", { class: "done-toggle", type: "button" });
    function paint() {
      var d = isDone(here);
      btn.setAttribute("aria-pressed", String(d));
      btn.textContent = d ? "✓ Marked as done. Click to undo." : "Mark this chapter as done";
    }
    btn.addEventListener("click", function () { setDone(here, !isDone(here)); paint(); });
    paint();
    var pager = el("nav", { class: "pager", "aria-label": "Previous and next chapter" });
    if (hereIdx > 0) {
      var p = flat[hereIdx - 1];
      pager.appendChild(el("a", { href: p.file, class: "prev" }, "<small>← Previous</small>" + p.title));
    }
    if (hereIdx !== -1 && hereIdx < flat.length - 1) {
      var n = flat[hereIdx + 1];
      pager.appendChild(el("a", { href: n.file, class: "next" }, "<small>Next →</small>" + n.title));
    }
    f.append(btn, pager);
    article.appendChild(f);
  }

  /* ---------------- code blocks ---------------- */
  function langOf(code) {
    var m = (code.className || "").match(/language-(\w+)/);
    return m ? m[1] : "";
  }
  var LANG_LABEL = { python: "Python", java: "Java", sql: "SQL", bash: "Shell", javascript: "JavaScript", json: "JSON", yaml: "YAML", text: "Text", plaintext: "Text" };

  function wrapPre(pre) {
    if (pre.parentNode.classList && pre.parentNode.classList.contains("code-wrap")) return pre.parentNode;
    var w = el("div", { class: "code-wrap" });
    pre.parentNode.insertBefore(w, pre);
    w.appendChild(pre);
    var b = el("button", { class: "copy-btn", type: "button", text: "Copy" });
    b.addEventListener("click", function () {
      var txt = pre.innerText;
      function ok() { b.textContent = "Copied"; setTimeout(function () { b.textContent = "Copy"; }, 1400); }
      function fallback() {
        var r = document.createRange(); r.selectNodeContents(pre);
        var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
        b.textContent = "Selected";
      }
      try { navigator.clipboard.writeText(txt).then(ok, fallback); } catch (e) { fallback(); }
    });
    w.appendChild(b);
    return w;
  }

  var tabGroups = [];
  function selectLang(lang) {
    tabGroups.forEach(function (g) { g.select(lang, true); });
  }
  function buildCodeTabs() {
    document.querySelectorAll(".code-tabs").forEach(function (box) {
      var pres = Array.prototype.filter.call(box.children, function (c) { return c.tagName === "PRE"; });
      if (!pres.length) return;
      var list = el("div", { class: "tablist", role: "tablist" });
      var items = pres.map(function (pre, i) {
        var code = pre.querySelector("code") || pre;
        var lang = langOf(code) || "text";
        var label = pre.getAttribute("data-label") || LANG_LABEL[lang] || lang;
        var b = el("button", { type: "button", role: "tab", text: label, "data-lang": lang });
        list.appendChild(b);
        var w = wrapPre(pre);
        w.classList.add("tabpanel");
        return { b: b, w: w, lang: lang };
      });
      box.insertBefore(list, box.firstChild);
      var g = {
        select: function (lang, fromSync) {
          var hit = items.filter(function (it) { return it.lang === lang; })[0];
          if (!hit) { if (fromSync) return; hit = items[0]; }
          items.forEach(function (it) {
            var on = it === hit;
            it.b.setAttribute("aria-selected", String(on));
            it.w.hidden = !on;
          });
        }
      };
      items.forEach(function (it) {
        it.b.addEventListener("click", function () {
          store.set("lang", it.lang);
          var y = it.b.getBoundingClientRect().top;
          selectLang(it.lang);
          // keep the clicked tab under the pointer when other groups change height
          window.scrollBy(0, it.b.getBoundingClientRect().top - y);
        });
      });
      g.select(store.get("lang", "python"), false);
      tabGroups.push(g);
    });
    document.querySelectorAll("pre").forEach(function (pre) {
      if (!pre.closest(".code-tabs") && !pre.closest(".fig-frame")) wrapPre(pre);
    });
  }

  function buildTabs() {
    document.querySelectorAll(".tabs").forEach(function (box) {
      var panels = Array.prototype.filter.call(box.children, function (c) { return c.classList.contains("tabpanel"); });
      if (!panels.length) return;
      var list = el("div", { class: "tablist", role: "tablist" });
      var btns = panels.map(function (p, i) {
        var b = el("button", { type: "button", role: "tab", text: p.getAttribute("data-label") || ("Tab " + (i + 1)) });
        b.addEventListener("click", function () { sel(i); });
        list.appendChild(b);
        return b;
      });
      function sel(i) {
        panels.forEach(function (p, j) { p.hidden = i !== j; btns[j].setAttribute("aria-selected", String(i === j)); });
      }
      box.insertBefore(list, box.firstChild);
      sel(0);
    });
  }

  /* Fold complete, runnable implementations (they carry a main entry point); keep snippets open. */
  var MAIN_RE = /if __name__ == ["']__main__["']|public\s+static\s+void\s+main\s*\(/;
  function isFull(pre) {
    return !pre.hasAttribute("data-norun") && MAIN_RE.test(pre.textContent);
  }
  function foldCode() {
    var targets = [];
    document.querySelectorAll("article.chapter .code-tabs").forEach(function (box) {
      var pres = box.querySelectorAll("pre");
      if (Array.prototype.some.call(pres, isFull)) targets.push({ el: box, pres: pres });
    });
    document.querySelectorAll("article.chapter .code-wrap").forEach(function (w) {
      if (w.closest(".code-tabs")) return;
      var pre = w.querySelector("pre");
      if (pre && isFull(pre)) targets.push({ el: w, pres: [pre] });
    });
    targets.forEach(function (t) {
      var langs = [], lines = 0;
      Array.prototype.forEach.call(t.pres, function (p) {
        var c = p.querySelector("code") || p;
        var l = LANG_LABEL[langOf(c)] || p.getAttribute("data-label") || "";
        if (l && langs.indexOf(l) === -1) langs.push(l);
        lines = Math.max(lines, p.textContent.replace(/\n+$/, "").split("\n").length);
      });
      var d = el("details", { class: "code-fold" });
      var s = el("summary", null,
        '<span class="cf-label">Full implementation</span><span class="cf-meta">' +
        esc(langs.join(" & ")) + " · " + lines + " lines · runnable with tests</span>");
      t.el.parentNode.insertBefore(d, t.el);
      d.append(s, t.el);
    });
  }

  function highlight() {
    if (!window.hljs) return;
    document.querySelectorAll("pre code[class*='language-']").forEach(function (c) {
      var l = langOf(c);
      if (l === "text" || l === "plaintext") return;
      try { window.hljs.highlightElement(c); } catch (e) { /* leave plain */ }
    });
  }

  /* ---------------- quizzes ---------------- */
  function buildQuizzes() {
    document.querySelectorAll(".quiz").forEach(function (quiz) {
      var qs = quiz.querySelectorAll(".quiz-q");
      var head = el("div", { class: "quiz-head" },
        "<b>" + (quiz.getAttribute("data-title") || "Check yourself") + '</b><span class="quiz-score"></span>');
      quiz.insertBefore(head, quiz.firstChild);
      var score = head.querySelector(".quiz-score");
      var right = 0, answered = 0;
      function paint() { score.textContent = answered ? right + " / " + answered + " correct" : qs.length + " questions"; }
      paint();
      qs.forEach(function (q) {
        var lis = q.querySelectorAll(".quiz-options > li");
        var btns = [];
        lis.forEach(function (li) {
          var b = el("button", { type: "button" }, li.innerHTML);
          b._correct = li.hasAttribute("data-correct");
          li.innerHTML = ""; li.appendChild(b); btns.push(b);
        });
        btns.forEach(function (b) {
          b.addEventListener("click", function () {
            if (q.classList.contains("answered")) return;
            q.classList.add("answered"); answered++;
            if (b._correct) right++;
            btns.forEach(function (x) {
              x.disabled = true;
              if (x._correct) x.classList.add("correct");
              else if (x === b) x.classList.add("wrong");
            });
            paint();
          });
        });
      });
    });
  }

  /* ---------------- checklists ---------------- */
  function buildChecklists() {
    document.querySelectorAll("ul.checklist[data-key]").forEach(function (ul) {
      var key = "check:" + ul.getAttribute("data-key");
      var state = store.get(key, {});
      ul.querySelectorAll(":scope > li").forEach(function (li, i) {
        var id = li.getAttribute("data-id") || String(i);
        var body = el("div", { class: "ci-body" });
        while (li.firstChild) body.appendChild(li.firstChild);
        var cb = el("input", { type: "checkbox", "aria-label": "Mark done", id: "cb-" + slug(key) + "-" + slug(id) });
        cb.checked = !!state[id];
        li.classList.toggle("checked", cb.checked);
        cb.addEventListener("change", function () {
          state[id] = cb.checked; store.set(key, state); li.classList.toggle("checked", cb.checked);
          var c = ul.getAttribute("data-counter");
          if (c) paintCounter(ul, document.getElementById(c));
        });
        li.append(cb, body);
      });
      var c = ul.getAttribute("data-counter");
      if (c) paintCounter(ul, document.getElementById(c));
    });
  }
  function paintCounter(ul, node) {
    if (!node) return;
    var all = ul.querySelectorAll("input[type=checkbox]").length;
    var on = ul.querySelectorAll("input[type=checkbox]:checked").length;
    node.textContent = on + " / " + all;
  }

  /* ---------------- filters (compendium pages) ---------------- */
  function buildFilters() {
    document.querySelectorAll(".filter-bar[data-for]").forEach(function (bar) {
      var target = document.getElementById(bar.getAttribute("data-for"));
      if (!target) return;
      var items = target.querySelectorAll("[data-tags]");
      var tag = "all";
      var input = bar.querySelector("input");
      function apply() {
        var q = input ? input.value.trim().toLowerCase() : "";
        items.forEach(function (it) {
          var okTag = tag === "all" || (" " + it.getAttribute("data-tags") + " ").indexOf(" " + tag + " ") !== -1;
          var okQ = !q || it.textContent.toLowerCase().indexOf(q) !== -1;
          it.hidden = !(okTag && okQ);
        });
      }
      bar.querySelectorAll("button[data-tag]").forEach(function (b) {
        b.setAttribute("aria-pressed", String(b.getAttribute("data-tag") === "all"));
        b.addEventListener("click", function () {
          tag = b.getAttribute("data-tag");
          bar.querySelectorAll("button[data-tag]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
          apply();
        });
      });
      if (input) input.addEventListener("input", apply);
    });
  }

  /* ---------------- figures ---------------- */
  function buildFigures() {
    document.querySelectorAll(".fig-frame").forEach(function (frame) {
      var svg = frame.querySelector("svg");
      if (!svg) return;
      var b = el("button", { class: "fig-expand", type: "button", text: "Expand ⤢", "aria-label": "Show diagram full screen" });
      b.addEventListener("click", function () {
        var ov = el("div", { class: "fig-overlay", role: "dialog", "aria-modal": "true" });
        var close = el("button", { class: "icon-btn close", type: "button", text: "Close ✕" });
        ov.appendChild(close);
        var clone = svg.cloneNode(true);
        ov.appendChild(clone);
        var cap = frame.parentNode.querySelector("figcaption");
        if (cap) ov.appendChild(el("p", { class: "ov-cap" }, cap.innerHTML));
        function shut() { ov.remove(); document.removeEventListener("keydown", onKey); b.focus(); }
        function onKey(e) { if (e.key === "Escape") shut(); }
        close.addEventListener("click", shut);
        document.addEventListener("keydown", onKey);
        document.body.appendChild(ov);
        close.focus();
      });
      frame.appendChild(b);
    });
  }

  /* ---------------- search ---------------- */
  var searchLoaded = false, searchOpen = false;
  function loadIndex(cb) {
    if (window.SEARCH_INDEX) return cb();
    if (searchLoaded) return setTimeout(function () { loadIndex(cb); }, 60);
    searchLoaded = true;
    var s = el("script", { src: "assets/search-index.js" });
    s.onload = cb;
    s.onerror = function () { window.SEARCH_INDEX = []; cb(); };
    document.head.appendChild(s);
  }
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function openSearch() {
    if (searchOpen) return;
    searchOpen = true;
    var ov = el("div", { class: "search-overlay", role: "dialog", "aria-modal": "true", "aria-label": "Search" });
    var box = el("div", { class: "search-box" });
    var input = el("input", { type: "search", id: "search-input", placeholder: "Search topics, problems, ideas…", "aria-label": "Search", autocomplete: "off" });
    var res = el("div", { class: "search-results" });
    box.append(input, res);
    ov.appendChild(box);
    document.body.appendChild(ov);
    input.focus();
    var sel = 0, hits = [];
    function shut() { ov.remove(); searchOpen = false; document.removeEventListener("keydown", onKey, true); }
    function onKey(e) {
      if (e.key === "Escape") { e.preventDefault(); shut(); }
      else if (e.key === "ArrowDown") { e.preventDefault(); sel = Math.min(sel + 1, hits.length - 1); paintSel(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); sel = Math.max(sel - 1, 0); paintSel(); }
      else if (e.key === "Enter" && hits[sel]) { e.preventDefault(); location.href = hits[sel].u; }
    }
    function paintSel() {
      var as = res.querySelectorAll("a");
      as.forEach(function (a, i) { a.classList.toggle("sel", i === sel); });
      if (as[sel]) as[sel].scrollIntoView({ block: "nearest" });
    }
    document.addEventListener("keydown", onKey, true);
    ov.addEventListener("click", function (e) { if (e.target === ov) shut(); });
    function run() {
      var q = input.value.trim().toLowerCase();
      res.innerHTML = "";
      if (q.length < 2) { res.appendChild(el("div", { class: "search-empty", text: "Type at least two letters." })); hits = []; return; }
      var terms = q.split(/\s+/).filter(Boolean);
      var idx = window.SEARCH_INDEX || [];
      hits = [];
      idx.forEach(function (d) {
        var t = d.t.toLowerCase(), x = d.x.toLowerCase(), score = 0, all = true;
        terms.forEach(function (w) {
          var inT = t.indexOf(w) !== -1, inX = x.indexOf(w) !== -1;
          if (!inT && !inX) all = false;
          score += (inT ? 10 : 0) + (inX ? 1 : 0);
        });
        if (all) hits.push({ d: d, s: score, u: d.p + (d.a ? "#" + d.a : "") });
      });
      hits.sort(function (a, b) { return b.s - a.s; });
      hits = hits.slice(0, 40);
      if (!hits.length) { res.appendChild(el("div", { class: "search-empty", text: "No matches. Try a different word." })); return; }
      var re = new RegExp("(" + terms.map(function (w) { return w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }).join("|") + ")", "gi");
      hits.forEach(function (h) {
        var x = h.d.x, i = x.toLowerCase().indexOf(terms[0]);
        var snip = x.slice(Math.max(0, i - 60), Math.max(0, i - 60) + 220);
        var a = el("a", { href: h.u },
          '<div class="sr-page">' + esc(h.d.pt) + '</div><div class="sr-title">' + esc(h.d.t).replace(re, "<mark>$1</mark>") +
          '</div><div class="sr-snip">' + esc(snip).replace(re, "<mark>$1</mark>") + "</div>");
        res.appendChild(a);
      });
      sel = 0; paintSel();
    }
    res.appendChild(el("div", { class: "search-empty", text: "Loading index…" }));
    loadIndex(function () { input.addEventListener("input", run); run(); });
  }
  document.addEventListener("keydown", function (e) {
    var tag = (e.target && e.target.tagName) || "";
    if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
    if (e.key === "/" || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k")) { e.preventDefault(); openSearch(); }
  });

  /* ---------------- home ---------------- */
  function buildHome() {
    var host = document.getElementById("parts");
    if (!host) return;
    BOOK.parts.forEach(function (p) {
      var c = el("section", { class: "part-card" });
      c.appendChild(el("div", { class: "kicker", text: p.name }));
      c.appendChild(el("p", { text: p.blurb }));
      var ul = el("ul");
      p.pages.forEach(function (pg) {
        var a = el("a", { href: pg[0], "data-file": pg[0], title: pg[2] }, "<span>" + pg[1] + "</span>");
        var li = el("li"); li.appendChild(a); ul.appendChild(li);
      });
      c.appendChild(ul);
      host.appendChild(c);
    });
  }

  /* ---------------- vocabulary: link the first use of each term ---------------- */
  var VOCAB_PAGE = "comm-vocabulary.html";
  function linkTerms() {
    var article = document.querySelector("article.chapter");
    if (!article || here === VOCAB_PAGE) return;
    var s = el("script", { src: "assets/glossary.js" });
    s.onload = function () {
      var G = window.GLOSSARY || [];
      if (!G.length) return;
      var byForm = {}, forms = [];
      G.forEach(function (g) { g.f.forEach(function (f) { byForm[f] = g; forms.push(f); }); });
      forms.sort(function (a, b) { return b.length - a.length; });
      var esc = function (x) { return x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); };
      var re;
      try { re = new RegExp("(?<![\\w-])(" + forms.map(esc).join("|") + ")(?![\\w-])", "gi"); } catch (e) { return; }
      var SKIP = "a, code, pre, h1, h2, h3, h4, svg, summary, button, .ch-hero, .quiz, .misfit-head, .uu-tag, .eyebrow, .tablist, .callout-title, th";
      var walker = document.createTreeWalker(article, NodeFilter.SHOW_TEXT, {
        acceptNode: function (n) {
          var p = n.parentElement;
          return !p || p.closest(SKIP) || !n.nodeValue.trim() ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
        }
      });
      var nodes = [], n;
      while ((n = walker.nextNode())) nodes.push(n);
      var used = {}, count = 0, MAX = 90;
      nodes.forEach(function (node) {
        if (count >= MAX) return;
        var textv = node.nodeValue, m, last = 0, frag = null;
        re.lastIndex = 0;
        while ((m = re.exec(textv)) && count < MAX) {
          var g = byForm[m[1].toLowerCase()];
          if (!g || used[g.i]) continue;
          used[g.i] = true; count++;
          frag = frag || document.createDocumentFragment();
          frag.appendChild(document.createTextNode(textv.slice(last, m.index)));
          var a = el("a", { class: "term", href: VOCAB_PAGE + "#" + g.i, "data-def": g.t + ": " + g.d });
          a.textContent = m[1];
          frag.appendChild(a);
          last = m.index + m[1].length;
        }
        if (frag) {
          frag.appendChild(document.createTextNode(textv.slice(last)));
          node.parentNode.replaceChild(frag, node);
        }
      });
      var tip = null;
      function hide() { if (tip) { tip.remove(); tip = null; } }
      article.addEventListener("mouseover", function (e) {
        var t = e.target.closest && e.target.closest("a.term");
        if (!t) return;
        hide();
        tip = el("div", { class: "term-tip", role: "tooltip" });
        tip.textContent = t.getAttribute("data-def");
        document.body.appendChild(tip);
        var r = t.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
        var x = Math.min(Math.max(8, r.left), window.innerWidth - w - 8);
        var y = r.top - h - 8 < 64 ? r.bottom + 8 : r.top - h - 8;
        tip.style.left = x + "px"; tip.style.top = y + "px";
      });
      article.addEventListener("mouseout", function (e) {
        if (e.target.closest && e.target.closest("a.term")) hide();
      });
      window.addEventListener("scroll", hide, { passive: true });
    };
    document.head.appendChild(s);
  }

  /* ---------------- conversation scenarios: speech playback ---------------- */
  function buildConvos() {
    var boxes = document.querySelectorAll(".convo");
    if (!boxes.length) return;
    var synth = window.speechSynthesis;
    var GOOD = /natural|neural|premium|enhanced|google|siri|online|samantha|daniel|karen|moira|tessa|serena|ava|allison|zoe/i;
    var playing = null;

    function englishVoices() {
      try { return synth.getVoices().filter(function (v) { return /^en[-_]/i.test(v.lang); }); } catch (e) { return []; }
    }
    function pool() {
      var vs = englishVoices();
      var good = vs.filter(function (v) { return GOOD.test(v.name); });
      var rest = vs.filter(function (v) { return !GOOD.test(v.name); });
      return { list: good.concat(rest), good: good.length > 0 };
    }

    boxes.forEach(function (box) {
      var lines = Array.prototype.slice.call(box.querySelectorAll(".line"));
      lines.forEach(function (ln) {
        if (!ln.querySelector(".who")) {
          var who = el("span", { class: "who", text: ln.getAttribute("data-who") || "" });
          ln.insertBefore(who, ln.firstChild);
        }
      });
      var bar = el("div", { class: "convo-bar" });
      var play = el("button", { type: "button", class: "convo-play" }, "▶ Play conversation");
      var toggle = el("button", { type: "button", class: "convo-toggle" }, "Show transcript");
      var note = el("span", { class: "convo-note" });
      bar.append(play, toggle, note);
      var body = el("div", { class: "convo-body" });
      while (box.firstChild) body.appendChild(box.firstChild);
      box.append(bar, body);

      function setOpen(open) {
        body.hidden = !open;
        toggle.textContent = open ? "Hide transcript" : "Show transcript";
      }
      toggle.addEventListener("click", function () { setOpen(body.hidden); });
      setOpen(true);
      box._setOpen = setOpen;

      function stop() {
        try { synth.cancel(); } catch (e) { /* ignore */ }
        lines.forEach(function (l) { l.classList.remove("speaking"); });
        play.textContent = "▶ Play conversation";
        playing = null;
      }
      play.addEventListener("click", function () {
        if (!synth) return;
        if (playing === box) { stop(); return; }
        if (playing && playing._stop) playing._stop();
        var p = pool();
        if (!p.list.length) { note.textContent = "No English voice available on this device."; setOpen(true); return; }
        var speakers = [];
        lines.forEach(function (l) { var k = l.getAttribute("data-who") || ""; if (speakers.indexOf(k) === -1) speakers.push(k); });
        playing = box; box._stop = stop;
        play.textContent = "■ Stop";
        var i = 0;
        (function next() {
          if (playing !== box) return;
          lines.forEach(function (l) { l.classList.remove("speaking"); });
          if (i >= lines.length) { stop(); return; }
          var ln = lines[i++];
          ln.classList.add("speaking");
          var txt = ln.cloneNode(true);
          var w = txt.querySelector(".who"); if (w) w.remove();
          var u = new SpeechSynthesisUtterance(txt.textContent.trim());
          u.voice = p.list[speakers.indexOf(ln.getAttribute("data-who") || "") % p.list.length];
          u.rate = 1.0;
          u.onend = function () { setTimeout(next, 250); };
          u.onerror = function () { stop(); };
          synth.speak(u);
        })();
      });
    });

    // Collapse transcripts only when a natural-sounding English voice exists.
    function decide() {
      var p = synth ? pool() : { list: [], good: false };
      boxes.forEach(function (box) {
        var btn = box.querySelector(".convo-play");
        if (!synth || !p.list.length) {
          if (btn) btn.hidden = true;
          return;
        }
        if (p.good && box._setOpen) box._setOpen(false);
        var note = box.querySelector(".convo-note");
        if (note && !p.good) note.textContent = "Only basic voices on this device, so the transcript stays open.";
      });
    }
    if (!synth) { decide(); return; }
    var decided = false;
    function once() { if (!decided) { decided = true; decide(); } }
    if (englishVoices().length) once();
    else {
      try { synth.addEventListener("voiceschanged", once); } catch (e) { /* ignore */ }
      setTimeout(once, 1500);
    }
  }

  /* ---------------- in-guide spaced repetition (review.html) ---------------- */
  function buildReview() {
    var host = document.getElementById("review-app");
    if (!host) return;
    var s = el("script", { src: "assets/cards.js" });
    s.onerror = function () { host.innerHTML = '<p class="muted">Could not load the cards.</p>'; };
    s.onload = function () { startReview(host, window.CARDS || []); };
    document.head.appendChild(s);
  }
  function startReview(host, CARDS) {
    var DAY = 86400000, BOXES = [1, 3, 7, 16, 35, 80, 180];
    var DECKS = [["all", "All"], ["false-friend", "False friends"], ["vocabulary", "Vocabulary"], ["fallacy", "Fallacies"],
      ["conversation", "Conversations"], ["quiz", "Quizzes"], ["think", "Pause & think"], ["unknown-unknown", "Unknown unknowns"]];
    var today = Math.floor(Date.now() / DAY);
    var state = store.get("review", {});            // id -> {b: box, d: dueDay}
    var meta = store.get("review-meta", { day: today, fresh: 0, done: 0, limit: 15, deck: "false-friend" });
    if (meta.day !== today) { meta.day = today; meta.fresh = 0; meta.done = 0; }
    var queue = [], current = null, shown = false, again = [];

    function save() { store.set("review", state); store.set("review-meta", meta); }
    function inDeck(c) { return meta.deck === "all" || c.t === meta.deck; }
    function build() {
      var due = [], fresh = [];
      CARDS.forEach(function (c) {
        if (!inDeck(c)) return;
        var st = state[c.i];
        if (st && st.d <= today) due.push(c);
        else if (!st) fresh.push(c);
      });
      // deterministic daily shuffle so new cards vary but stay stable within a day
      function key(c) { var h = 0, str = c.i + today; for (var k = 0; k < str.length; k++) h = (h * 31 + str.charCodeAt(k)) | 0; return h; }
      fresh.sort(function (a, b) { return key(a) - key(b); });
      due.sort(function (a, b) { return key(a) - key(b); });
      var room = Math.max(0, meta.limit - meta.fresh);
      queue = due.concat(fresh.slice(0, room).map(function (c) { c._new = true; return c; }));
      again = [];
    }
    function counts() {
      var due = 0, fresh = 0, learned = 0;
      CARDS.forEach(function (c) {
        if (!inDeck(c)) return;
        var st = state[c.i];
        if (!st) fresh++; else { learned++; if (st.d <= today) due++; }
      });
      return { due: due, fresh: fresh, learned: learned };
    }
    function render() {
      var n = counts();
      var bar = '<div class="rv-bar"><div class="rv-decks">' + DECKS.map(function (d) {
        return '<button type="button" data-deck="' + d[0] + '" aria-pressed="' + (meta.deck === d[0]) + '">' + d[1] + "</button>";
      }).join("") + '</div><div class="rv-stats"><span><b>' + (queue.length + again.length) + "</b> left today</span><span><b>" +
        n.learned + "</b> learned</span><span><b>" + n.fresh + '</b> new</span><label>New per day <input type="number" id="rv-limit" min="0" max="100" value="' +
        meta.limit + '"></label></div></div>';
      if (!current) current = queue.shift() || again.shift() || null;
      var body;
      if (!current) {
        body = '<div class="rv-card rv-empty"><p class="rv-front">All done for today in this deck.</p><p class="muted">Come back tomorrow, raise the new-card limit, or pick another deck.</p></div>';
      } else {
        body = '<div class="rv-card"><div class="rv-kind">' + (current._new ? "New · " : "") + esc((DECKS.filter(function (d) { return d[0] === current.t; })[0] || ["", current.t])[1]) +
          '</div><div class="rv-front">' + current.f + "</div>" +
          (shown ? '<div class="rv-back">' + current.b + '</div><div class="rv-grades">' +
            '<button type="button" data-g="1">Again <kbd>1</kbd></button><button type="button" data-g="2">Hard <kbd>2</kbd></button>' +
            '<button type="button" data-g="3" class="rv-good">Good <kbd>3</kbd></button><button type="button" data-g="4">Easy <kbd>4</kbd></button></div>'
            : '<button type="button" class="rv-reveal">Show answer <kbd>Space</kbd></button>') + "</div>";
      }
      host.innerHTML = bar + body;
      host.querySelectorAll("[data-deck]").forEach(function (b) {
        b.addEventListener("click", function () { meta.deck = b.getAttribute("data-deck"); save(); current = null; shown = false; build(); render(); });
      });
      var lim = host.querySelector("#rv-limit");
      lim.addEventListener("change", function () { meta.limit = Math.max(0, Math.min(100, parseInt(lim.value, 10) || 0)); save(); current = null; shown = false; build(); render(); });
      var rv = host.querySelector(".rv-reveal");
      if (rv) rv.addEventListener("click", function () { shown = true; render(); });
      host.querySelectorAll("[data-g]").forEach(function (b) { b.addEventListener("click", function () { grade(+b.getAttribute("data-g")); }); });
    }
    function grade(g) {
      if (!current || !shown) return;
      var st = state[current.i] || { b: -1, d: today };
      if (current._new) { meta.fresh++; current._new = false; }
      if (g === 1) { st.b = 0; st.d = today; again.push(current); }
      else {
        if (g === 3) st.b = Math.min(BOXES.length - 1, st.b + 1);
        if (g === 4) st.b = Math.min(BOXES.length - 1, st.b + 2);
        if (st.b < 0) st.b = 0;
        st.d = today + BOXES[st.b];
        meta.done++;
      }
      state[current.i] = st;
      save();
      current = null; shown = false;
      render();
    }
    document.addEventListener("keydown", function (e) {
      if (/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || "")) return;
      if (e.key === " " && current && !shown) { e.preventDefault(); shown = true; render(); }
      else if (shown && /^[1-4]$/.test(e.key)) grade(+e.key);
    });
    build();
    render();
  }

  function wrapTables() {
    document.querySelectorAll("article.chapter table").forEach(function (t) {
      if (t.closest(".table-wrap")) return;
      var w = el("div", { class: "table-wrap" });
      t.parentNode.insertBefore(w, t);
      w.appendChild(t);
    });
  }

  function init() {
    buildHome();
    buildReview();
    wrapTables();
    buildShell();
    buildCodeTabs();
    buildTabs();
    highlight();
    foldCode();
    buildQuizzes();
    buildChecklists();
    buildFilters();
    buildFigures();
    refreshProgress();
    buildConvos();
    linkTerms();
    if (location.hash) {
      var t = document.getElementById(location.hash.slice(1));
      if (t) setTimeout(function () { t.scrollIntoView(); }, 0);
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
