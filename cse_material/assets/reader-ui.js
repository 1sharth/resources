/* Shared reader navigation, theme toggle, completion state, and code copy */
(() => {
  const THEME_KEY = "fanout-local-theme";
  const courseId = document.body.dataset.courseId || "system";
  const DONE_KEY = `fanout-${courseId}-done`;

  // 1. Theme handling
  const themeSel = document.getElementById("theme-select");
  function applyTheme(val) {
    if (val === "system") document.documentElement.removeAttribute("data-theme");
    else document.documentElement.setAttribute("data-theme", val);
    if (themeSel) themeSel.value = val;
    try { localStorage.setItem(THEME_KEY, val); } catch {}
  }
  let savedTheme = "system";
  try {
    const v = localStorage.getItem(THEME_KEY);
    if (v === "light" || v === "dark" || v === "system") savedTheme = v;
  } catch {}
  applyTheme(savedTheme);
  if (themeSel) {
    themeSel.addEventListener("change", (e) => applyTheme(e.target.value));
  }

  // 2. Completion state
  function loadDone() {
    try {
      const parsed = JSON.parse(localStorage.getItem(DONE_KEY) || "[]");
      return new Set(Array.isArray(parsed) ? parsed : []);
    } catch {
      return new Set();
    }
  }
  function saveDone(set) {
    try { localStorage.setItem(DONE_KEY, JSON.stringify([...set])); } catch {}
  }

  const currentSlug = document.body.dataset.slug || "";
  const doneSet = loadDone();
  const completeBtn = document.getElementById("complete-btn");

  function syncCompleteBtn() {
    if (!completeBtn || !currentSlug) return;
    const isDone = doneSet.has(currentSlug);
    completeBtn.setAttribute("aria-pressed", String(isDone));
    completeBtn.textContent = isDone ? "Completed ✓" : "Mark complete";
  }

  if (completeBtn && currentSlug) {
    syncCompleteBtn();
    completeBtn.addEventListener("click", () => {
      if (doneSet.has(currentSlug)) doneSet.delete(currentSlug);
      else doneSet.add(currentSlug);
      saveDone(doneSet);
      syncCompleteBtn();
      document.querySelectorAll(`.sidebar-units a[data-slug="${CSS.escape(currentSlug)}"]`).forEach(a => {
        a.classList.toggle("is-done", doneSet.has(currentSlug));
      });
    });
  }

  // 3. Sidebar rendering from window.COURSE_NAV or window.SYSTEM_NAV
  const sidebarEl = document.getElementById("sidebar-nav");
  const navData = window.COURSE_NAV || window.SYSTEM_NAV;
  const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  if (sidebarEl && navData) {
    const basePrefix = document.body.dataset.basePrefix || "";
    const courseTitle = navData.title || "System Design";
    const groups = navData.parts || navData.groups || [];
    let html = `
      <div class="sidebar-brand">
        <a href="${basePrefix}index.html">${esc(courseTitle)}</a>
        <a href="${basePrefix}../index.html" style="font:11px var(--font-mono);color:var(--text-secondary)">Index Map</a>
      </div>
    `;

    for (const part of groups) {
      if (part.title) {
        const pLabel = part.number !== undefined ? `Part ${part.number} · ${part.title}` : part.title;
        html += `<div class="sidebar-part">${esc(pLabel)}</div>`;
      }
      for (const mod of (part.modules || [])) {
        const hasActive = (mod.units || []).some(u => u.slug === currentSlug);
        html += `<details class="sidebar-mod"${hasActive ? " open" : ""}>`;
        html += `<summary><span class="sidebar-mod-num">${esc(mod.number || "")}</span><span>${esc(mod.title)}</span></summary>`;
        html += `<ul class="sidebar-units">`;
        for (const u of (mod.units || [])) {
          const isCur = u.slug === currentSlug;
          const isDone = doneSet.has(u.slug);
          html += `<li><a href="${basePrefix}pages/${esc(u.slug)}.html" data-slug="${esc(u.slug)}"${isCur ? ' aria-current="page"' : ""}${isDone ? ' class="is-done"' : ""}>${esc(u.title)}</a></li>`;
        }
        html += `</ul></details>`;
      }
    }

    if (navData.builds?.length) {
      const hasBuild = navData.builds.some(b => `build:${b.id}` === currentSlug);
      html += `<div class="sidebar-part">Implementations</div>`;
      html += `<details class="sidebar-mod"${hasBuild ? " open" : ""}>`;
      html += `<summary><span class="sidebar-mod-num">BLD</span><span>12 Runnable Builds</span></summary>`;
      html += `<ul class="sidebar-units">`;
      for (const b of navData.builds) {
        const isCur = `build:${b.id}` === currentSlug;
        html += `<li><a href="${basePrefix}builds/${esc(b.id)}.html"${isCur ? ' aria-current="page"' : ""}>${esc(b.title)}</a></li>`;
      }
      html += `</ul></details>`;
    }

    if (navData.extras?.length) {
      const hasExtra = navData.extras.some(x => x.slug === currentSlug);
      html += `<div class="sidebar-part">Reference Archive</div>`;
      html += `<details class="sidebar-mod"${hasExtra ? " open" : ""}>`;
      html += `<summary><span class="sidebar-mod-num">REF</span><span>Summaries &amp; Guides (${navData.extras.length})</span></summary>`;
      html += `<ul class="sidebar-units">`;
      for (const x of navData.extras) {
        const isCur = x.slug === currentSlug;
        html += `<li><a href="${basePrefix}pages/${esc(x.slug)}.html"${isCur ? ' aria-current="page"' : ""}>${esc(x.title)}</a></li>`;
      }
      html += `</ul></details>`;
    }

    sidebarEl.innerHTML = html;
    const activeLink = sidebarEl.querySelector('[aria-current="page"]');
    if (activeLink) activeLink.scrollIntoView({ block: "nearest" });
  }

  // 4. Mobile drawer toggle
  const sidebarToggle = document.getElementById("sidebar-toggle");
  if (sidebarToggle && sidebarEl) {
    sidebarToggle.addEventListener("click", () => {
      const open = sidebarEl.classList.toggle("is-open");
      sidebarToggle.setAttribute("aria-expanded", String(open));
    });
  }

  // 5. Copy buttons for code blocks
  document.addEventListener("click", async (e) => {
    const btn = e.target.closest(".copy-btn");
    if (!btn) return;
    const pre = btn.closest(".code-figure, .ie-code-panel")?.querySelector("pre");
    if (!pre) return;
    try {
      await navigator.clipboard.writeText(pre.textContent || "");
      const old = btn.textContent;
      btn.textContent = "Copied";
      setTimeout(() => { btn.textContent = old; }, 1200);
    } catch {
      btn.textContent = "Select manually";
    }
  });
})();
