/* Dependency-free mathematical, probability, statistics & causal inference companions.
   Mounts into mathematics/counting_probability.html, counting_probability_statistics.html,
   and related problem_solving curriculum pages. */
(() => {
  'use strict';

  // Inject styling adhering to Warm Paper & Dark Charcoal palettes
  if (!document.getElementById('math-explorers-style')) {
    const style = document.createElement('style');
    style.id = 'math-explorers-style';
    style.textContent = `
      .math-lab {
        border: 1px solid var(--line, #d8cfc0);
        border-radius: 8px;
        padding: 18px;
        margin: 28px 0;
        color: inherit;
        background: var(--surface, #fcf8f0);
        box-shadow: 0 1px 3px rgba(0,0,0,0.03);
      }
      .math-lab h4 {
        margin: 0 0 10px;
        font-family: var(--ui-font, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif);
        font-size: 1.15rem;
        font-weight: 600;
        color: var(--accent, #284b9f);
      }
      .math-lab .lab-controls {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        align-items: center;
        margin-bottom: 14px;
        font-size: 0.9rem;
      }
      .math-lab button, .math-lab select {
        font: inherit;
        font-size: 0.85rem;
        padding: 5px 12px;
        border-radius: 5px;
        background: var(--bg, #f6f1e7);
        color: var(--fg, #24211d);
        border: 1px solid var(--line, #d8cfc0);
        cursor: pointer;
        transition: background 0.15s, border-color 0.15s;
      }
      .math-lab button:hover, .math-lab select:hover {
        border-color: var(--accent, #284b9f);
      }
      .math-lab button:focus-visible, .math-lab select:focus-visible, .math-lab input:focus-visible {
        outline: 2px solid var(--accent, #284b9f);
        outline-offset: 2px;
      }
      .math-lab button[aria-pressed="true"] {
        background: var(--accent, #284b9f);
        color: #fff;
        border-color: var(--accent, #284b9f);
      }
      .math-lab label {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        cursor: pointer;
      }
      .math-lab input[type="range"] {
        vertical-align: middle;
      }
      .math-lab svg {
        display: block;
        width: 100%;
        height: auto;
        max-width: 760px;
        margin: 12px auto;
        background: var(--inset, #ede6da);
        border-radius: 6px;
      }
      .math-lab [role="status"] {
        margin: 12px 0 0;
        font-size: 0.88rem;
        line-height: 1.5;
        color: var(--muted, #6c6458);
      }
      .math-lab .math-pill {
        display: inline-block;
        padding: 2px 7px;
        margin: 2px 4px;
        background: var(--accent-soft, rgba(40,75,159,0.08));
        border-radius: 4px;
        font-family: var(--mono-font, monospace);
        font-size: 0.85rem;
        font-weight: 500;
      }
      @media (max-width: 600px) {
        .math-lab { padding: 12px; }
        .math-lab .lab-controls { gap: 6px; }
        .math-lab button, .math-lab select { padding: 4px 8px; font-size: 0.8rem; }
      }
    `;
    document.head.append(style);
  }

  const SVG_NS = 'http://www.w3.org/2000/svg';

  function createLab(anchor, title, controlsHtml, svgHeight = 280) {
    const root = document.createElement('section');
    root.className = 'math-lab';
    root.innerHTML = `
      <h4>${title}</h4>
      <div class="lab-controls">${controlsHtml}</div>
      <svg viewBox="0 0 760 ${svgHeight}" role="img" aria-label="${title}"></svg>
      <p role="status" aria-live="polite"></p>
    `;
    anchor.before(root);
    return {
      root,
      svg: root.querySelector('svg'),
      status: root.querySelector('[role="status"]')
    };
  }

  function svgElem(svg, tag, attrs = {}, textContent = null) {
    const node = document.createElementNS(SVG_NS, tag);
    Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
    if (textContent !== null && textContent !== undefined) {
      node.textContent = textContent;
    }
    svg.append(node);
    return node;
  }

  // =========================================================================
  // Companion 1: André's Reflection Trick & Catalan Paths (Chapter 7)
  // =========================================================================
  function initAndreReflection() {
    const ch7 = document.getElementById('ch07');
    if (!ch7) return;
    const anchor = ch7.querySelector('.activities-wrapper') || [...ch7.querySelectorAll('h3')].find(h => h.textContent.includes("André's Reflection")) || ch7.lastElementChild;
    if (!anchor) return;

    const { root, svg, status } = createLab(
      anchor,
      "André's Reflection Principle & Catalan Bijection",
      `
        <label>Grid $n$:
          <select data-n>
            <option value="3" selected>n = 3 (C₃ = 5)</option>
            <option value="4">n = 4 (C₄ = 14)</option>
            <option value="5">n = 5 (C₅ = 42)</option>
          </select>
        </label>
        <label>Path Preset:
          <select data-preset>
            <option value="valid1">Valid Dyck Path (Catalan)</option>
            <option value="valid2">Valid Diagonal-Touching Path</option>
            <option value="invalid1" selected>Illegal: Touch y=x+1 at (0,1)</option>
            <option value="invalid2">Illegal: Touch y=x+1 at (1,2)</option>
            <option value="invalid3">Illegal: Touch y=x+1 at (2,3)</option>
          </select>
        </label>
        <button data-reflect aria-pressed="true">Reflect Across y = x + 1</button>
        <button data-reset>Reset</button>
      `,
      340
    );

    const nSel = root.querySelector('[data-n]');
    const pSel = root.querySelector('[data-preset]');
    const reflectBtn = root.querySelector('[data-reflect]');
    const resetBtn = root.querySelector('[data-reset]');

    let reflectActive = true;

    function getSteps(preset, n) {
      if (preset === 'valid1') {
        if (n === 3) return ['R', 'R', 'U', 'U', 'R', 'U'];
        if (n === 4) return ['R', 'R', 'R', 'U', 'U', 'U', 'R', 'U'];
        return ['R', 'R', 'R', 'R', 'U', 'U', 'U', 'U', 'R', 'U'];
      }
      if (preset === 'valid2') {
        const s = [];
        for (let i = 0; i < n; i++) { s.push('R'); s.push('U'); }
        return s;
      }
      if (preset === 'invalid1') {
        // First step U -> touches (0,1)
        const s = ['U'];
        for (let i = 0; i < n; i++) s.push('R');
        for (let i = 0; i < n - 1; i++) s.push('U');
        return s;
      }
      if (preset === 'invalid2') {
        // R, U, U -> touches (1, 2)
        const s = ['R', 'U', 'U'];
        for (let i = 0; i < n - 1; i++) s.push('R');
        for (let i = 0; i < n - 2; i++) s.push('U');
        return s;
      }
      if (preset === 'invalid3') {
        // R, R, U, U, U -> touches (2, 3)
        const s = ['R', 'R', 'U', 'U', 'U'];
        for (let i = 0; i < n - 2; i++) s.push('R');
        for (let i = 0; i < n - 3; i++) s.push('U');
        return s;
      }
      return [];
    }

    function draw() {
      svg.replaceChildren();
      const n = +nSel.value;
      const steps = getSteps(pSel.value, n);

      // Grid bounds: from (0,0) to (n, n+1)
      const marginX = 80, marginY = 40;
      const plotW = 320, plotH = 260;
      const maxCoord = n + 1;
      const scaleX = plotW / maxCoord;
      const scaleY = plotH / maxCoord;

      const toScreenX = (gx) => marginX + gx * scaleX;
      const toScreenY = (gy) => marginY + (maxCoord - gy) * scaleY;

      // Draw grid
      for (let x = 0; x <= maxCoord; x++) {
        svgElem(svg, 'line', {
          x1: toScreenX(x), y1: toScreenY(0),
          x2: toScreenX(x), y2: toScreenY(maxCoord),
          stroke: '#cbd5e1', 'stroke-width': 1
        });
        svgElem(svg, 'text', {
          x: toScreenX(x), y: toScreenY(0) + 16,
          'text-anchor': 'middle', 'font-size': '11', fill: '#64748b'
        }, String(x));
      }
      for (let y = 0; y <= maxCoord; y++) {
        svgElem(svg, 'line', {
          x1: toScreenX(0), y1: toScreenY(y),
          x2: toScreenX(maxCoord), y2: toScreenY(y),
          stroke: '#cbd5e1', 'stroke-width': 1
        });
        svgElem(svg, 'text', {
          x: toScreenX(0) - 10, y: toScreenY(y) + 4,
          'text-anchor': 'end', 'font-size': '11', fill: '#64748b'
        }, String(y));
      }

      // Valid boundary diagonal: y = x
      svgElem(svg, 'line', {
        x1: toScreenX(0), y1: toScreenY(0),
        x2: toScreenX(n), y2: toScreenY(n),
        stroke: '#2563eb', 'stroke-width': 2, 'stroke-dasharray': '5 4'
      });
      svgElem(svg, 'text', {
        x: toScreenX(n) + 8, y: toScreenY(n) + 12,
        fill: '#2563eb', 'font-size': '11', 'font-weight': '600'
      }, 'Diagonal y = x');

      // Illegal barrier line: y = x + 1
      svgElem(svg, 'line', {
        x1: toScreenX(0), y1: toScreenY(1),
        x2: toScreenX(n - 1), y2: toScreenY(n),
        stroke: '#dc2626', 'stroke-width': 2.5, 'stroke-dasharray': '3 3'
      });
      svgElem(svg, 'text', {
        x: toScreenX(0) + 6, y: toScreenY(1) - 8,
        fill: '#dc2626', 'font-size': '11', 'font-weight': '600'
      }, 'Barrier y = x + 1');

      // Trace path
      let curX = 0, curY = 0;
      let firstBadIndex = -1;
      let firstBadPt = null;

      const pathCoords = [[0, 0]];
      for (let i = 0; i < steps.length; i++) {
        if (steps[i] === 'R') curX++;
        else curY++;
        pathCoords.push([curX, curY]);
        if (firstBadIndex === -1 && curY === curX + 1) {
          firstBadIndex = i + 1;
          firstBadPt = [curX, curY];
        }
      }

      const isIllegal = firstBadIndex !== -1;

      // Draw initial path up to first bad touch
      const prefixCoords = isIllegal && reflectActive ? pathCoords.slice(0, firstBadIndex + 1) : pathCoords;
      let prefixPathD = `M ${toScreenX(prefixCoords[0][0])} ${toScreenY(prefixCoords[0][1])}`;
      for (let i = 1; i < prefixCoords.length; i++) {
        prefixPathD += ` L ${toScreenX(prefixCoords[i][0])} ${toScreenY(prefixCoords[i][1])}`;
      }
      svgElem(svg, 'path', {
        d: prefixPathD,
        fill: 'none',
        stroke: isIllegal ? '#f97316' : '#16a34a',
        'stroke-width': 4,
        'stroke-linecap': 'round'
      });

      if (isIllegal) {
        // Highlight first touch point
        svgElem(svg, 'circle', {
          cx: toScreenX(firstBadPt[0]),
          cy: toScreenY(firstBadPt[1]),
          r: 7,
          fill: '#dc2626',
          stroke: '#fff',
          'stroke-width': 2
        });
        svgElem(svg, 'text', {
          x: toScreenX(firstBadPt[0]) - 14,
          y: toScreenY(firstBadPt[1]) - 12,
          fill: '#dc2626',
          'font-size': '12',
          'font-weight': '700'
        }, `1st Touch (${firstBadPt[0]},${firstBadPt[1]})`);

        // Original remaining tail
        const origTail = pathCoords.slice(firstBadIndex);
        let origTailD = `M ${toScreenX(origTail[0][0])} ${toScreenY(origTail[0][1])}`;
        for (let i = 1; i < origTail.length; i++) {
          origTailD += ` L ${toScreenX(origTail[i][0])} ${toScreenY(origTail[i][1])}`;
        }
        svgElem(svg, 'path', {
          d: origTailD,
          fill: 'none',
          stroke: '#dc2626',
          'stroke-width': 3,
          'stroke-dasharray': '4 4',
          opacity: reflectActive ? '0.45' : '1'
        });

        // Reflected tail
        if (reflectActive) {
          let rx = firstBadPt[0], ry = firstBadPt[1];
          const reflCoords = [[rx, ry]];
          for (let i = firstBadIndex; i < steps.length; i++) {
            const step = steps[i];
            // Swap step: R becomes U, U becomes R
            if (step === 'R') ry++;
            else rx++;
            reflCoords.push([rx, ry]);
          }
          let reflD = `M ${toScreenX(reflCoords[0][0])} ${toScreenY(reflCoords[0][1])}`;
          for (let i = 1; i < reflCoords.length; i++) {
            reflD += ` L ${toScreenX(reflCoords[i][0])} ${toScreenY(reflCoords[i][1])}`;
          }
          svgElem(svg, 'path', {
            d: reflD,
            fill: 'none',
            stroke: '#059669',
            'stroke-width': 4,
            'stroke-linecap': 'round'
          });

          // Mark reflected endpoint (n-1, n+1)
          const lastPt = reflCoords[reflCoords.length - 1];
          svgElem(svg, 'circle', {
            cx: toScreenX(lastPt[0]),
            cy: toScreenY(lastPt[1]),
            r: 7,
            fill: '#059669',
            stroke: '#fff',
            'stroke-width': 2
          });
          svgElem(svg, 'text', {
            x: toScreenX(lastPt[0]) + 10,
            y: toScreenY(lastPt[1]) + 4,
            fill: '#059669',
            'font-size': '12',
            'font-weight': '700'
          }, `Reflected: (${lastPt[0]},${lastPt[1]}) = (n-1, n+1)`);
        }
      }

      // Mark destination (n,n)
      svgElem(svg, 'circle', {
        cx: toScreenX(n),
        cy: toScreenY(n),
        r: 6,
        fill: '#1e293b',
        stroke: '#fff',
        'stroke-width': 1.5
      });
      svgElem(svg, 'text', {
        x: toScreenX(n) + 8,
        y: toScreenY(n) - 8,
        fill: '#1e293b',
        'font-size': '11',
        'font-weight': '600'
      }, `Target (${n},${n})`);

      // Explanatory Panel on right side (x: 430 to 740)
      const panelX = 440;
      svgElem(svg, 'rect', {
        x: panelX, y: marginY, width: 300, height: plotH,
        rx: 6, fill: 'var(--surface, #fff)', stroke: 'var(--line, #cbd5e1)'
      });

      function comb(a, b) {
        let res = 1;
        for (let i = 1; i <= b; i++) res = (res * (a - i + 1)) / i;
        return Math.round(res);
      }
      const totalPaths = comb(2 * n, n);
      const badPaths = comb(2 * n, n - 1);
      const catalan = totalPaths - badPaths;

      svgElem(svg, 'text', {
        x: panelX + 16, y: marginY + 28,
        fill: 'var(--fg, #1e293b)', 'font-size': '14', 'font-weight': '700'
      }, `Combinatorial Invariant (n = ${n})`);

      svgElem(svg, 'text', {
        x: panelX + 16, y: marginY + 56,
        fill: '#475569', 'font-size': '12'
      }, `• Total lattice paths to (${n},${n}): C(2n, n) = ${totalPaths}`);

      svgElem(svg, 'text', {
        x: panelX + 16, y: marginY + 82,
        fill: '#dc2626', 'font-size': '12', 'font-weight': '600'
      }, `• Illegal paths (touch y=x+1): C(2n, n-1) = ${badPaths}`);

      svgElem(svg, 'text', {
        x: panelX + 16, y: marginY + 108,
        fill: '#059669', 'font-size': '12', 'font-weight': '600'
      }, `• Reflected endpoint: always (${n-1}, ${n+1})`);

      svgElem(svg, 'text', {
        x: panelX + 16, y: marginY + 138,
        fill: '#2563eb', 'font-size': '13', 'font-weight': '700'
      }, `Valid Dyck Paths (Catalan Number C_${n}):`);

      svgElem(svg, 'text', {
        x: panelX + 16, y: marginY + 164,
        fill: '#2563eb', 'font-size': '13', 'font-weight': '600'
      }, `${totalPaths} - ${badPaths} = ${catalan} = 1/(${n}+1) * C(${2*n}, ${n})`);

      svgElem(svg, 'text', {
        x: panelX + 16, y: marginY + 200,
        fill: '#64748b', 'font-size': '11'
      }, `Bijection Invariant: André's reflection across`);
      svgElem(svg, 'text', {
        x: panelX + 16, y: marginY + 218,
        fill: '#64748b', 'font-size': '11'
      }, `y = x + 1 is strictly reversible: reflecting back`);
      svgElem(svg, 'text', {
        x: panelX + 16, y: marginY + 236,
        fill: '#64748b', 'font-size': '11'
      }, `at the 1st touch restores the exact illegal path.`);

      if (isIllegal) {
        status.textContent = `Illegal path touches y = x + 1 at (${firstBadPt[0]}, ${firstBadPt[1]}). ${
          reflectActive
            ? `Reflected tail terminates at (${n-1}, ${n+1}). Every bad path bijects 1-to-1 to a path from (0,0) to (${n-1}, ${n+1}). Valid paths = ${totalPaths} - ${badPaths} = ${catalan}.`
            : `Tail reaches (${n},${n}). Enable 'Reflect Across y = x + 1' to witness André's bijection.`
        }`;
      } else {
        status.textContent = `Valid Dyck/Catalan path: stays weakly below the diagonal y = x at every step. Total valid paths for n = ${n} is exactly C_${n} = ${catalan}.`;
      }
    }

    nSel.onchange = draw;
    pSel.onchange = draw;
    reflectBtn.onclick = () => {
      reflectActive = !reflectActive;
      reflectBtn.setAttribute('aria-pressed', String(reflectActive));
      draw();
    };
    resetBtn.onclick = () => {
      nSel.value = '3';
      pSel.value = 'invalid1';
      reflectActive = true;
      reflectBtn.setAttribute('aria-pressed', 'true');
      draw();
    };

    draw();
  }

  // =========================================================================
  // Companion 2: Birthday Collision Phase Transition (Chapter 10)
  // =========================================================================
  function initBirthdayParadox() {
    const ch10 = document.getElementById('ch10');
    if (!ch10) return;
    const anchor = ch10.querySelector('.activities-wrapper') || [...ch10.querySelectorAll('h3')].find(h => h.textContent.includes('Birthday Collision')) || ch10.lastElementChild;
    if (!anchor) return;

    const { root, svg, status } = createLab(
      anchor,
      "The Birthday Collision Phase Transition & Square-Root Invariant",
      `
        <label>People ($k$):
          <input type="range" data-k min="2" max="75" value="23">
          <span class="math-pill" data-k-val>k = 23</span>
        </label>
        <button data-snap="23">k = 23 (50.7%)</button>
        <button data-snap="50">k = 50 (97.0%)</button>
        <button data-snap="70">k = 70 (99.9%)</button>
        <button data-sim>Simulate 100 Trials</button>
      `,
      300
    );

    const kInput = root.querySelector('[data-k]');
    const kVal = root.querySelector('[data-k-val]');
    const simBtn = root.querySelector('[data-sim]');

    let empiricalProb = null;

    function calcExactP(k) {
      let pNoCollision = 1.0;
      for (let i = 1; i < k; i++) {
        pNoCollision *= (365 - i) / 365.0;
      }
      return 1.0 - pNoCollision;
    }

    function calcApproxP(k) {
      return 1.0 - Math.exp(-(k * (k - 1)) / (2.0 * 365.0));
    }

    function runSimulation(k) {
      let collisions = 0;
      const trials = 100;
      for (let t = 0; t < trials; t++) {
        const seen = new Set();
        let hit = false;
        for (let i = 0; i < k; i++) {
          const day = Math.floor(Math.random() * 365);
          if (seen.has(day)) {
            hit = true;
            break;
          }
          seen.add(day);
        }
        if (hit) collisions++;
      }
      return (collisions / trials) * 100;
    }

    function draw() {
      svg.replaceChildren();
      const k = +kInput.value;
      kVal.textContent = `k = ${k}`;

      const exactP = calcExactP(k) * 100;
      const approxP = calcApproxP(k) * 100;

      // Plot layout: x in [0, 75], y in [0, 100%]
      const ox = 70, oy = 240, pw = 420, ph = 200;

      // Axes
      svgElem(svg, 'line', { x1: ox, y1: oy, x2: ox + pw, y2: oy, stroke: '#94a3b8', 'stroke-width': 1.5 });
      svgElem(svg, 'line', { x1: ox, y1: oy, x2: ox, y2: oy - ph, stroke: '#94a3b8', 'stroke-width': 1.5 });

      // Y-axis ticks
      [0, 25, 50, 75, 100].forEach(p => {
        const y = oy - (p / 100) * ph;
        svgElem(svg, 'line', { x1: ox - 4, y1: y, x2: ox + pw, y2: y, stroke: '#e2e8f0', 'stroke-dasharray': p === 50 ? '4 3' : '2 2' });
        svgElem(svg, 'text', { x: ox - 8, y: y + 4, 'text-anchor': 'end', 'font-size': '11', fill: p === 50 ? '#dc2626' : '#64748b', 'font-weight': p === 50 ? '700' : '400' }, `${p}%`);
      });

      // 50% threshold line highlight
      svgElem(svg, 'line', { x1: ox, y1: oy - 0.5 * ph, x2: ox + pw, y2: oy - 0.5 * ph, stroke: '#dc2626', 'stroke-dasharray': '4 4', 'stroke-width': 1.5 });

      // X-axis ticks
      [10, 23, 40, 50, 70].forEach(xv => {
        const x = ox + (xv / 75) * pw;
        svgElem(svg, 'line', { x1: x, y1: oy, x2: x, y2: oy + 5, stroke: '#94a3b8' });
        svgElem(svg, 'text', { x, y: oy + 16, 'text-anchor': 'middle', 'font-size': '11', fill: xv === 23 ? '#2563eb' : '#64748b', 'font-weight': xv === 23 ? '700' : '400' }, `${xv}`);
      });

      // Axis labels
      svgElem(svg, 'text', { x: ox + pw / 2, y: oy + 34, 'text-anchor': 'middle', fill: '#475569', 'font-size': '12', 'font-weight': '600' }, 'Number of People in Room (k)');
      svgElem(svg, 'text', { x: ox - 42, y: oy - ph / 2, 'text-anchor': 'middle', fill: '#475569', 'font-size': '12', 'font-weight': '600', transform: `rotate(-90 ${ox - 42} ${oy - ph / 2})` }, 'Collision Prob P(k)');

      // Draw Curves: Exact (Navy) and Approx (Amber dashed)
      let exactD = `M ${ox} ${oy}`;
      let approxD = `M ${ox} ${oy}`;
      for (let i = 2; i <= 75; i++) {
        const cx = ox + (i / 75) * pw;
        const cyExact = oy - calcExactP(i) * ph;
        const cyApprox = oy - calcApproxP(i) * ph;
        exactD += ` L ${cx} ${cyExact}`;
        approxD += ` L ${cx} ${cyApprox}`;
      }

      svgElem(svg, 'path', { d: approxD, fill: 'none', stroke: '#d97706', 'stroke-width': 2, 'stroke-dasharray': '4 4' });
      svgElem(svg, 'path', { d: exactD, fill: 'none', stroke: '#2563eb', 'stroke-width': 3 });

      // Current k marker
      const curX = ox + (k / 75) * pw;
      const curY = oy - (exactP / 100) * ph;

      svgElem(svg, 'line', { x1: curX, y1: oy, x2: curX, y2: curY, stroke: '#2563eb', 'stroke-dasharray': '3 3' });
      svgElem(svg, 'circle', { cx: curX, cy: curY, r: 6, fill: '#2563eb', stroke: '#fff', 'stroke-width': 2 });

      // Right Stats & Insights Card
      const cardX = 520, cardY = 35;
      svgElem(svg, 'rect', {
        x: cardX, y: cardY, width: 220, height: 235,
        rx: 6, fill: 'var(--surface, #fff)', stroke: 'var(--line, #cbd5e1)'
      });

      svgElem(svg, 'text', { x: cardX + 14, y: cardY + 26, fill: 'var(--fg, #1e293b)', 'font-size': '13', 'font-weight': '700' }, `State Analysis for k = ${k}`);
      svgElem(svg, 'text', { x: cardX + 14, y: cardY + 54, fill: '#2563eb', 'font-size': '12', 'font-weight': '600' }, `Exact Prob: ${exactP.toFixed(2)}%`);
      svgElem(svg, 'text', { x: cardX + 14, y: cardY + 76, fill: '#d97706', 'font-size': '12' }, `Approx e^(-k²/2N): ${approxP.toFixed(2)}%`);

      const pairs = (k * (k - 1)) / 2;
      svgElem(svg, 'text', { x: cardX + 14, y: cardY + 104, fill: '#475569', 'font-size': '11' }, `Pairs of people: C(${k},2) = ${pairs}`);
      svgElem(svg, 'text', { x: cardX + 14, y: cardY + 124, fill: '#475569', 'font-size': '11' }, `Expected collisions: ${(pairs / 365).toFixed(2)}`);

      if (empiricalProb !== null) {
        svgElem(svg, 'text', { x: cardX + 14, y: cardY + 152, fill: '#059669', 'font-size': '12', 'font-weight': '700' }, `100-Trial Sim: ${empiricalProb.toFixed(1)}%`);
      }

      svgElem(svg, 'text', { x: cardX + 14, y: cardY + 180, fill: '#64748b', 'font-size': '10.5', 'font-weight': '600' }, `Square-Root Barrier:`);
      svgElem(svg, 'text', { x: cardX + 14, y: cardY + 198, fill: '#64748b', 'font-size': '10.5' }, `k_50 ≈ √(2 · 365 · ln 2)`);
      svgElem(svg, 'text', { x: cardX + 14, y: cardY + 216, fill: '#64748b', 'font-size': '10.5' }, `    ≈ 22.49 → 23 people.`);

      status.textContent = `At k = ${k} people: Exact collision probability is ${exactP.toFixed(2)}% (Taylor approx ${approxP.toFixed(2)}%). There are C(${k}, 2) = ${pairs} possible pairs of people, producing an expected ${(pairs/365).toFixed(2)} collisions. ${
        k >= 23 ? 'Passes the 50% majority threshold!' : 'Below the 50% majority threshold.'
      }`;
    }

    kInput.oninput = () => { empiricalProb = null; draw(); };
    root.querySelectorAll('[data-snap]').forEach(b => {
      b.onclick = () => {
        kInput.value = b.getAttribute('data-snap');
        empiricalProb = null;
        draw();
      };
    });
    simBtn.onclick = () => {
      empiricalProb = runSimulation(+kInput.value);
      draw();
    };

    draw();
  }

  // =========================================================================
  // Companion 3: Monty Hall Conditioning & Universe Contraction (Chapter 12)
  // =========================================================================
  function initMontyHall() {
    const ch12 = document.getElementById('ch12');
    if (!ch12) return;
    const anchor = ch12.querySelector('.activities-wrapper') || [...ch12.querySelectorAll('h3')].find(h => h.textContent.includes('Monty Hall')) || ch12.lastElementChild;
    if (!anchor) return;

    const { root, svg, status } = createLab(
      anchor,
      "The Monty Hall Conditioning Mechanism & Sample Space Contraction",
      `
        <span style="font-size:0.88rem; font-weight:600;">Pick a Door:</span>
        <button data-pick="0">Door 1</button>
        <button data-pick="1">Door 2</button>
        <button data-pick="2">Door 3</button>
        <button data-action="stay" disabled>Stay</button>
        <button data-action="switch" disabled>Switch</button>
        <button data-sim500>Auto-Simulate 500 Games</button>
        <button data-reset>Reset Game</button>
      `,
      320
    );

    let carDoor = Math.floor(Math.random() * 3);
    let pickedDoor = null;
    let revealedDoor = null;
    let finalChoice = null;
    let outcome = null; // 'win' or 'lose'

    let stats = { stayWins: 0, stayTotal: 0, switchWins: 0, switchTotal: 0 };

    const pickBtns = root.querySelectorAll('[data-pick]');
    const stayBtn = root.querySelector('[data-action="stay"]');
    const switchBtn = root.querySelector('[data-action="switch"]');
    const simBtn = root.querySelector('[data-sim500]');
    const resetBtn = root.querySelector('[data-reset]');

    function startRound(picked) {
      pickedDoor = picked;
      // Host reveals goat door != carDoor and != pickedDoor
      const options = [0, 1, 2].filter(d => d !== carDoor && d !== pickedDoor);
      revealedDoor = options[Math.floor(Math.random() * options.length)];
      finalChoice = null;
      outcome = null;

      stayBtn.disabled = false;
      switchBtn.disabled = false;
      pickBtns.forEach(b => b.disabled = true);
      draw();
    }

    function makeFinalDecision(action) {
      if (action === 'stay') {
        finalChoice = pickedDoor;
        outcome = (finalChoice === carDoor) ? 'win' : 'lose';
        stats.stayTotal++;
        if (outcome === 'win') stats.stayWins++;
      } else {
        finalChoice = [0, 1, 2].find(d => d !== pickedDoor && d !== revealedDoor);
        outcome = (finalChoice === carDoor) ? 'win' : 'lose';
        stats.switchTotal++;
        if (outcome === 'win') stats.switchWins++;
      }
      stayBtn.disabled = true;
      switchBtn.disabled = true;
      draw();
    }

    function resetRound() {
      carDoor = Math.floor(Math.random() * 3);
      pickedDoor = null;
      revealedDoor = null;
      finalChoice = null;
      outcome = null;
      stayBtn.disabled = true;
      switchBtn.disabled = true;
      pickBtns.forEach(b => b.disabled = false);
      draw();
    }

    function autoSimulate() {
      for (let i = 0; i < 500; i++) {
        const c = Math.floor(Math.random() * 3);
        const p = Math.floor(Math.random() * 3);
        const hostOpts = [0, 1, 2].filter(d => d !== c && d !== p);
        const h = hostOpts[Math.floor(Math.random() * hostOpts.length)];
        const sw = [0, 1, 2].find(d => d !== p && d !== h);

        stats.stayTotal++;
        if (p === c) stats.stayWins++;

        stats.switchTotal++;
        if (sw === c) stats.switchWins++;
      }
      draw();
    }

    function draw() {
      svg.replaceChildren();

      // Draw 3 Doors
      const doorW = 100, doorH = 140;
      const startX = 60, gapX = 130;
      const doorY = 35;

      for (let i = 0; i < 3; i++) {
        const dx = startX + i * gapX;
        let fill = 'var(--surface, #fff)';
        let stroke = '#64748b';
        let strokeW = 2;

        if (pickedDoor === i) {
          stroke = '#2563eb';
          strokeW = 3.5;
        }
        if (revealedDoor === i) {
          fill = '#fee2e2';
          stroke = '#dc2626';
        }
        if (finalChoice === i && outcome) {
          fill = outcome === 'win' ? '#dcfce7' : '#fee2e2';
          stroke = outcome === 'win' ? '#16a34a' : '#dc2626';
          strokeW = 4;
        }

        svgElem(svg, 'rect', {
          x: dx, y: doorY, width: doorW, height: doorH,
          rx: 8, fill, stroke, 'stroke-width': strokeW
        });

        // Door Label
        svgElem(svg, 'text', {
          x: dx + doorW / 2, y: doorY + 28,
          'text-anchor': 'middle', 'font-size': '15', 'font-weight': '700',
          fill: 'var(--fg, #1e293b)'
        }, `Door ${i + 1}`);

        // Door contents / iconography
        if (revealedDoor === i) {
          svgElem(svg, 'text', {
            x: dx + doorW / 2, y: doorY + 80,
            'text-anchor': 'middle', 'font-size': '36'
          }, '🐐');
          svgElem(svg, 'text', {
            x: dx + doorW / 2, y: doorY + 115,
            'text-anchor': 'middle', 'font-size': '11', fill: '#dc2626', 'font-weight': '600'
          }, 'Host Reveals Goat');
        } else if (outcome && finalChoice !== null) {
          const isCar = (i === carDoor);
          svgElem(svg, 'text', {
            x: dx + doorW / 2, y: doorY + 80,
            'text-anchor': 'middle', 'font-size': '36'
          }, isCar ? '🚗' : '🐐');
          svgElem(svg, 'text', {
            x: dx + doorW / 2, y: doorY + 115,
            'text-anchor': 'middle', 'font-size': '11',
            fill: isCar ? '#16a34a' : '#dc2626', 'font-weight': '600'
          }, isCar ? 'Car (Prize!)' : 'Goat');
        } else {
          // Closed door handle
          svgElem(svg, 'circle', {
            cx: dx + doorW - 18, cy: doorY + doorH / 2, r: 5, fill: '#475569'
          });
          if (pickedDoor === i) {
            svgElem(svg, 'text', {
              x: dx + doorW / 2, y: doorY + 85,
              'text-anchor': 'middle', 'font-size': '12', fill: '#2563eb', 'font-weight': '700'
            }, '★ Your Initial Pick');
          }
        }
      }

      // Draw Empirical Tallies and Probability Tree on Right
      const rx = 480, ry = 25;
      svgElem(svg, 'rect', {
        x: rx, y: ry, width: 250, height: 275,
        rx: 6, fill: 'var(--surface, #fff)', stroke: 'var(--line, #cbd5e1)'
      });

      svgElem(svg, 'text', {
        x: rx + 14, y: ry + 24, fill: 'var(--fg, #1e293b)', 'font-size': '13', 'font-weight': '700'
      }, 'Long-Run Empirical Invariant');

      const stayPct = stats.stayTotal > 0 ? (stats.stayWins / stats.stayTotal) * 100 : 33.33;
      const swPct = stats.switchTotal > 0 ? (stats.switchWins / stats.switchTotal) * 100 : 66.67;

      // Stay Bar
      svgElem(svg, 'text', { x: rx + 14, y: ry + 52, fill: '#475569', 'font-size': '11', 'font-weight': '600' }, `Strategy: Always Stay (${stats.stayWins}/${stats.stayTotal})`);
      svgElem(svg, 'rect', { x: rx + 14, y: ry + 58, width: 200, height: 16, rx: 3, fill: '#e2e8f0' });
      svgElem(svg, 'rect', { x: rx + 14, y: ry + 58, width: 2 * stayPct, height: 16, rx: 3, fill: '#64748b' });
      svgElem(svg, 'text', { x: rx + 220, y: ry + 71, fill: '#475569', 'font-size': '11', 'font-weight': '600' }, `${stayPct.toFixed(1)}%`);

      // Switch Bar
      svgElem(svg, 'text', { x: rx + 14, y: ry + 96, fill: '#059669', 'font-size': '11', 'font-weight': '600' }, `Strategy: Always Switch (${stats.switchWins}/${stats.switchTotal})`);
      svgElem(svg, 'rect', { x: rx + 14, y: ry + 102, width: 200, height: 16, rx: 3, fill: '#e2e8f0' });
      svgElem(svg, 'rect', { x: rx + 14, y: ry + 102, width: Math.min(200, 2 * swPct), height: 16, rx: 3, fill: '#059669' });
      svgElem(svg, 'text', { x: rx + 220, y: ry + 115, fill: '#059669', 'font-size': '11', 'font-weight': '600' }, `${swPct.toFixed(1)}%`);

      // First principles conditioning explanation
      svgElem(svg, 'text', { x: rx + 14, y: ry + 148, fill: 'var(--fg, #1e293b)', 'font-size': '11.5', 'font-weight': '700' }, 'Conditioning Proof:');
      svgElem(svg, 'text', { x: rx + 14, y: ry + 168, fill: '#475569', 'font-size': '10.5' }, '• P(Initial pick = Car) = 1/3.');
      svgElem(svg, 'text', { x: rx + 14, y: ry + 186, fill: '#475569', 'font-size': '10.5' }, '• P(Initial pick = Goat) = 2/3.');
      svgElem(svg, 'text', { x: rx + 14, y: ry + 204, fill: '#475569', 'font-size': '10.5' }, '• Host NEVER reveals a car.');
      svgElem(svg, 'text', { x: rx + 14, y: ry + 224, fill: '#059669', 'font-size': '10.5', 'font-weight': '600' }, '• If initial was Goat (2/3 prob), host');
      svgElem(svg, 'text', { x: rx + 14, y: ry + 242, fill: '#059669', 'font-size': '10.5', 'font-weight': '600' }, '  MUST open remaining goat. Switch WINS!');
      svgElem(svg, 'text', { x: rx + 14, y: ry + 262, fill: '#2563eb', 'font-size': '11', 'font-weight': '700' }, '∴ P(Switch Win) = 2/3 (doubles odds).');

      // Bottom game guidance
      if (pickedDoor === null) {
        status.textContent = "Click Door 1, Door 2, or Door 3 to place your initial pick.";
      } else if (finalChoice === null) {
        status.textContent = `You chose Door ${pickedDoor + 1}. Host Monty opened Door ${revealedDoor + 1} revealing a Goat. Decide: Stay with Door ${pickedDoor + 1} (P = 1/3) or Switch to Door ${[0,1,2].find(d=>d!==pickedDoor && d!==revealedDoor) + 1} (P = 2/3)?`;
      } else {
        status.textContent = `Outcome: You decided to ${finalChoice === pickedDoor ? 'Stay' : 'Switch'} and ${outcome === 'win' ? 'WON the Car! 🚗' : 'got a Goat 🐐'}. Switch win rate over ${stats.switchTotal} simulated games: ${swPct.toFixed(1)}% (approaches theoretical 2/3 = 66.7%).`;
      }
    }

    pickBtns.forEach(b => {
      b.onclick = () => startRound(+b.getAttribute('data-pick'));
    });
    stayBtn.onclick = () => makeFinalDecision('stay');
    switchBtn.onclick = () => makeFinalDecision('switch');
    simBtn.onclick = autoSimulate;
    resetBtn.onclick = resetRound;

    draw();
  }

  // =========================================================================
  // Companion 4: Central Limit Theorem & Markov/Chebyshev (Chapter 17)
  // =========================================================================
  function initCLT() {
    const ch17 = document.getElementById('ch17');
    if (!ch17) return;
    const anchor = ch17.querySelector('.activities-wrapper') || [...ch17.querySelectorAll('h3')].find(h => h.textContent.includes('Central Limit Theorem')) || ch17.lastElementChild;
    if (!anchor) return;

    const { root, svg, status } = createLab(
      anchor,
      "The Central Limit Theorem (CLT) & Tail Bound Envelopes",
      `
        <label>Base Distribution:
          <select data-dist>
            <option value="exp" selected>Exponential (λ = 1, Skewed)</option>
            <option value="unif">Uniform [0, 1]</option>
            <option value="bern">Bernoulli (p = 0.2)</option>
            <option value="bimodal">Bimodal (Two Peaks)</option>
          </select>
        </label>
        <label>Sample Size ($n$):
          <input type="range" data-n min="1" max="50" value="1">
          <span class="math-pill" data-n-val>n = 1</span>
        </label>
        <button data-resample>Resample 2,000 Means</button>
      `,
      310
    );

    const distSel = root.querySelector('[data-dist]');
    const nInput = root.querySelector('[data-n]');
    const nVal = root.querySelector('[data-n-val]');
    const resampleBtn = root.querySelector('[data-resample]');

    function sampleBase(dist) {
      if (dist === 'unif') return Math.random();
      if (dist === 'exp') return -Math.log(1.0 - Math.random());
      if (dist === 'bern') return Math.random() < 0.2 ? 1.0 : 0.0;
      // Bimodal mixture: 50% around 0.2, 50% around 0.8
      return Math.random() < 0.5 ? 0.2 + (Math.random() - 0.5) * 0.15 : 0.8 + (Math.random() - 0.5) * 0.15;
    }

    function getTheoreticalMoments(dist) {
      if (dist === 'unif') return { mu: 0.5, sigma: 1 / Math.sqrt(12), skew: 0 };
      if (dist === 'exp') return { mu: 1.0, sigma: 1.0, skew: 2.0 };
      if (dist === 'bern') return { mu: 0.2, sigma: Math.sqrt(0.2 * 0.8), skew: (1 - 2 * 0.2) / Math.sqrt(0.2 * 0.8) };
      return { mu: 0.5, sigma: 0.3, skew: 0 };
    }

    function draw() {
      svg.replaceChildren();
      const dist = distSel.value;
      const n = +nInput.value;
      nVal.textContent = `n = ${n}`;

      const { mu, sigma, skew } = getTheoreticalMoments(dist);
      const se = sigma / Math.sqrt(n);
      const expSkew = skew / Math.sqrt(n);

      // Generate 2000 sample means
      const M = 2000;
      const means = new Float32Array(M);
      let minVal = 999, maxVal = -999;
      for (let i = 0; i < M; i++) {
        let sum = 0;
        for (let j = 0; j < n; j++) sum += sampleBase(dist);
        const m = sum / n;
        means[i] = m;
        if (m < minVal) minVal = m;
        if (m > maxVal) maxVal = m;
      }

      // X scale: range [mu - 3.5*se, mu + 3.5*se] or at least span min to max
      const plotMin = Math.max(0, Math.min(minVal, mu - 3.5 * se));
      const plotMax = Math.max(maxVal, mu + 3.5 * se);

      const ox = 70, oy = 240, pw = 430, ph = 190;
      const toX = v => ox + ((v - plotMin) / (plotMax - plotMin)) * pw;

      // 30 Bins
      const BINS = 30;
      const binWidthVal = (plotMax - plotMin) / BINS;
      const counts = new Int32Array(BINS);
      for (let i = 0; i < M; i++) {
        const b = Math.min(BINS - 1, Math.max(0, Math.floor((means[i] - plotMin) / binWidthVal)));
        counts[b]++;
      }
      let maxCount = 0;
      for (let b = 0; b < BINS; b++) if (counts[b] > maxCount) maxCount = counts[b];

      // Draw Histogram Bars
      const barW = pw / BINS;
      for (let b = 0; b < BINS; b++) {
        const bh = (counts[b] / maxCount) * ph;
        const bx = ox + b * barW;
        svgElem(svg, 'rect', {
          x: bx, y: oy - bh, width: Math.max(1, barW - 1), height: bh,
          fill: '#93c5fd', stroke: '#3b82f6', 'stroke-width': 0.5
        });
      }

      // Gaussian bell curve overlay
      let normD = '';
      const steps = 60;
      for (let s = 0; s <= steps; s++) {
        const v = plotMin + (s / steps) * (plotMax - plotMin);
        const z = (v - mu) / se;
        // density: (1 / (se * sqrt(2pi))) * exp(-0.5 * z^2)
        const density = (1.0 / (se * Math.sqrt(2 * Math.PI))) * Math.exp(-0.5 * z * z);
        // scale height relative to bin area: expected bin count = density * binWidthVal * M
        const expBinCount = density * binWidthVal * M;
        const cy = oy - (expBinCount / maxCount) * ph;
        const cx = toX(v);
        normD += (s === 0 ? `M ${cx} ${cy}` : ` L ${cx} ${cy}`);
      }
      svgElem(svg, 'path', {
        d: normD, fill: 'none', stroke: '#dc2626', 'stroke-width': 2.5
      });

      // Mean line
      svgElem(svg, 'line', {
        x1: toX(mu), y1: oy, x2: toX(mu), y2: oy - ph,
        stroke: '#1e293b', 'stroke-width': 1.5, 'stroke-dasharray': '4 4'
      });
      svgElem(svg, 'text', {
        x: toX(mu), y: oy + 16, 'text-anchor': 'middle', 'font-size': '11', 'font-weight': '700', fill: '#1e293b'
      }, `μ = ${mu.toFixed(2)}`);

      // X Axis
      svgElem(svg, 'line', { x1: ox, y1: oy, x2: ox + pw, y2: oy, stroke: '#94a3b8', 'stroke-width': 1.5 });
      svgElem(svg, 'text', {
        x: ox + pw / 2, y: oy + 36, 'text-anchor': 'middle', fill: '#475569', 'font-size': '12', 'font-weight': '600'
      }, 'Sample Mean X̄_n');

      // Right Stats Card
      const cx = 525, cy = 30;
      svgElem(svg, 'rect', {
        x: cx, y: cy, width: 215, height: 245,
        rx: 6, fill: 'var(--surface, #fff)', stroke: 'var(--line, #cbd5e1)'
      });

      svgElem(svg, 'text', { x: cx + 14, y: cy + 24, fill: 'var(--fg, #1e293b)', 'font-size': '13', 'font-weight': '700' }, `CLT Convergence (n = ${n})`);
      svgElem(svg, 'text', { x: cx + 14, y: cy + 52, fill: '#2563eb', 'font-size': '11.5', 'font-weight': '600' }, `Mean: E[X̄_n] = μ = ${mu.toFixed(3)}`);
      svgElem(svg, 'text', { x: cx + 14, y: cy + 74, fill: '#dc2626', 'font-size': '11.5', 'font-weight': '600' }, `Std Error: σ/√n = ${se.toFixed(4)}`);
      svgElem(svg, 'text', { x: cx + 14, y: cy + 96, fill: '#d97706', 'font-size': '11.5' }, `Skewness: γ₁/√n = ${expSkew.toFixed(3)}`);

      svgElem(svg, 'text', { x: cx + 14, y: cy + 128, fill: '#475569', 'font-size': '11', 'font-weight': '700' }, 'Asymptotic Invariant:');
      svgElem(svg, 'text', { x: cx + 14, y: cy + 148, fill: '#64748b', 'font-size': '10.5' }, 'As n increases:');
      svgElem(svg, 'text', { x: cx + 14, y: cy + 166, fill: '#64748b', 'font-size': '10.5' }, '1. Spread shrinks at rate 1/√n.');
      svgElem(svg, 'text', { x: cx + 14, y: cy + 184, fill: '#64748b', 'font-size': '10.5' }, '2. Asymmetry evaporates.');
      svgElem(svg, 'text', { x: cx + 14, y: cy + 202, fill: '#64748b', 'font-size': '10.5' }, '3. Shape locks onto Gaussian');
      svgElem(svg, 'text', { x: cx + 14, y: cy + 220, fill: '#64748b', 'font-size': '10.5' }, '   N(μ, σ²/n) bell curve.');

      status.textContent = `At sample size n = ${n}: Standard Error σ/√n is ${se.toFixed(4)} (variance reduced by factor of ${n}). Skewness reduced from ${skew.toFixed(2)} to ${expSkew.toFixed(2)}. As n increases, the distribution of sample means morphs cleanly into a Gaussian bell curve regardless of the initial distribution shape.`;
    }

    distSel.onchange = draw;
    nInput.oninput = draw;
    resampleBtn.onclick = draw;

    draw();
  }

  // =========================================================================
  // Companion 5: Markov Chains, Random Walks & Stationarity (Chapter 18)
  // =========================================================================
  function initMarkovChain() {
    const ch18 = document.getElementById('ch18');
    if (!ch18) return;
    const anchor = ch18.querySelector('.activities-wrapper') || [...ch18.querySelectorAll('h3')].find(h => h.textContent.includes('Markov Property')) || ch18.lastElementChild;
    if (!anchor) return;

    const { root, svg, status } = createLab(
      anchor,
      "Markov Chains, Random Walks & Stationary Distribution Convergence",
      `
        <label>Model:
          <select data-model>
            <option value="pagerank" selected>Web PageRank Surfer (3 Pages)</option>
            <option value="gambler">Random Walk / Gambler's Walk</option>
            <option value="weather">Weather Transition Dynamics</option>
          </select>
        </label>
        <button data-step>Step (t → t+1)</button>
        <button data-play>Play Animation</button>
        <button data-reset>Reset Vector</button>
      `,
      310
    );

    const modelSel = root.querySelector('[data-model]');
    const stepBtn = root.querySelector('[data-step]');
    const playBtn = root.querySelector('[data-play]');
    const resetBtn = root.querySelector('[data-reset]');

    let t = 0;
    let pi = [1.0, 0.0, 0.0];
    let timer = null;

    function getModelData(model) {
      if (model === 'pagerank') {
        return {
          names: ['Home (1)', 'Blog (2)', 'Shop (3)'],
          P: [
            [0.2, 0.6, 0.2],
            [0.3, 0.1, 0.6],
            [0.5, 0.4, 0.1]
          ],
          stat: [0.3243, 0.3694, 0.3063]
        };
      }
      if (model === 'gambler') {
        return {
          names: ['Low (1)', 'Mid (2)', 'High (3)'],
          P: [
            [0.5, 0.5, 0.0],
            [0.4, 0.2, 0.4],
            [0.0, 0.5, 0.5]
          ],
          stat: [0.2857, 0.4286, 0.2857]
        };
      }
      return {
        names: ['Sunny (1)', 'Rainy (2)', 'Snowy (3)'],
        P: [
          [0.7, 0.2, 0.1],
          [0.3, 0.5, 0.2],
          [0.2, 0.3, 0.5]
        ],
        stat: [0.4615, 0.3077, 0.2308]
      };
    }

    function advance() {
      const { P } = getModelData(modelSel.value);
      const nextPi = [0, 0, 0];
      for (let j = 0; j < 3; j++) {
        for (let i = 0; i < 3; i++) {
          nextPi[j] += pi[i] * P[i][j];
        }
      }
      pi = nextPi;
      t++;
      draw();
    }

    function draw() {
      svg.replaceChildren();
      const { names, P, stat } = getModelData(modelSel.value);

      // Node coordinates in triangle
      const coords = [
        [160, 80],
        [320, 80],
        [240, 220]
      ];

      // Draw transition arrows
      for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
          const prob = P[i][j];
          if (prob <= 0.01) continue;

          if (i === j) {
            // Self loop
            const [cx, cy] = coords[i];
            const loopDirY = cy < 150 ? -1 : 1;
            svgElem(svg, 'circle', {
              cx, cy: cy + loopDirY * 32, r: 16,
              fill: 'none', stroke: '#94a3b8', 'stroke-width': 1.5, 'stroke-dasharray': '3 3'
            });
            svgElem(svg, 'text', {
              x: cx, y: cy + loopDirY * 36,
              'text-anchor': 'middle', 'font-size': '10', fill: '#64748b'
            }, `${prob.toFixed(1)}`);
          } else {
            // Directed edge i -> j
            const [x1, y1] = coords[i];
            const [x2, y2] = coords[j];
            // slight bend offset
            const midX = (x1 + x2) / 2 + (y2 - y1) * 0.18;
            const midY = (y1 + y2) / 2 - (x2 - x1) * 0.18;

            svgElem(svg, 'path', {
              d: `M ${x1} ${y1} Q ${midX} ${midY} ${x2} ${y2}`,
              fill: 'none', stroke: '#64748b', 'stroke-width': 1.5,
              'marker-end': 'url(#ah)'
            });
            svgElem(svg, 'text', {
              x: midX, y: midY,
              'text-anchor': 'middle', 'font-size': '10.5', 'font-weight': '600', fill: '#2563eb'
            }, `${prob.toFixed(1)}`);
          }
        }
      }

      // Draw state nodes
      for (let i = 0; i < 3; i++) {
        const [cx, cy] = coords[i];
        const r = 26 + pi[i] * 22; // node size reflects current probability mass

        svgElem(svg, 'circle', {
          cx, cy, r,
          fill: '#dbeafe', stroke: '#2563eb', 'stroke-width': 2.5
        });

        svgElem(svg, 'text', {
          x: cx, y: cy - 4,
          'text-anchor': 'middle', 'font-size': '11', 'font-weight': '700', fill: '#1e293b'
        }, names[i]);

        svgElem(svg, 'text', {
          x: cx, y: cy + 12,
          'text-anchor': 'middle', 'font-size': '11', 'font-weight': '600', fill: '#2563eb'
        }, `π=${(pi[i] * 100).toFixed(1)}%`);
      }

      // Right Stats Panel: Evolution of Probability Vector
      const px = 460, py = 25;
      svgElem(svg, 'rect', {
        x: px, y: py, width: 270, height: 260,
        rx: 6, fill: 'var(--surface, #fff)', stroke: 'var(--line, #cbd5e1)'
      });

      svgElem(svg, 'text', {
        x: px + 14, y: py + 24, fill: 'var(--fg, #1e293b)', 'font-size': '13', 'font-weight': '700'
      }, `Step t = ${t} · π(t) vs Equilibrium π*`);

      for (let i = 0; i < 3; i++) {
        const barY = py + 50 + i * 54;
        svgElem(svg, 'text', {
          x: px + 14, y: barY, fill: '#475569', 'font-size': '11', 'font-weight': '600'
        }, `${names[i]}: ${(pi[i] * 100).toFixed(1)}% (Equil: ${(stat[i] * 100).toFixed(1)}%)`);

        // Track bar
        svgElem(svg, 'rect', {
          x: px + 14, y: barY + 6, width: 220, height: 14, rx: 3, fill: '#f1f5f9'
        });
        // Current π bar
        svgElem(svg, 'rect', {
          x: px + 14, y: barY + 6, width: pi[i] * 220, height: 14, rx: 3, fill: '#3b82f6'
        });
        // Stationary marker line
        const statX = px + 14 + stat[i] * 220;
        svgElem(svg, 'line', {
          x1: statX, y1: barY + 3, x2: statX, y2: barY + 23,
          stroke: '#dc2626', 'stroke-width': 2.5
        });
      }

      // Euclidean distance to stationary
      let dist = 0;
      for (let i = 0; i < 3; i++) dist += (pi[i] - stat[i]) ** 2;
      dist = Math.sqrt(dist);

      svgElem(svg, 'text', {
        x: px + 14, y: py + 220, fill: dist < 0.005 ? '#059669' : '#d97706', 'font-size': '11', 'font-weight': '700'
      }, dist < 0.005 ? '✓ Converged to Stationary π*P = π*' : `Distance to π*: ||π - π*|| = ${dist.toFixed(4)}`);

      svgElem(svg, 'text', {
        x: px + 14, y: py + 240, fill: '#64748b', 'font-size': '10'
      }, 'Red markers show exact stationary eigenvector π*.');

      status.textContent = `Markov step t = ${t}: State probabilities are [${pi.map(p => (p*100).toFixed(1) + '%').join(', ')}]. Distance to stationary distribution π* is ${dist.toFixed(4)}. Ergodic invariant: π(t+1) = π(t)P locks onto unique fixed point π*P = π*.`;
    }

    stepBtn.onclick = advance;
    playBtn.onclick = () => {
      if (timer) {
        clearInterval(timer);
        timer = null;
        playBtn.textContent = 'Play Animation';
      } else {
        playBtn.textContent = 'Pause';
        timer = setInterval(advance, 600);
      }
    };
    resetBtn.onclick = () => {
      if (timer) { clearInterval(timer); timer = null; playBtn.textContent = 'Play Animation'; }
      t = 0;
      pi = [1.0, 0.0, 0.0];
      draw();
    };
    modelSel.onchange = () => {
      if (timer) { clearInterval(timer); timer = null; playBtn.textContent = 'Play Animation'; }
      t = 0;
      pi = [1.0, 0.0, 0.0];
      draw();
    };

    draw();
  }

  // =========================================================================
  // Companion 6: Judea Pearl's Causal DAGs & Simpson's Paradox (Chapter 26)
  // =========================================================================
  function initCausalSimpson() {
    const ch26 = document.getElementById('ch26');
    if (!ch26) return;
    const anchor = ch26.querySelector('.activities-wrapper') || [...ch26.querySelectorAll('h3')].find(h => h.textContent.includes('Causal DAGs')) || ch26.lastElementChild;
    if (!anchor) return;

    const { root, svg, status } = createLab(
      anchor,
      "Judea Pearl's Causal DAGs & Simpson's Paradox Reversal",
      `
        <label>Structure:
          <select data-dag>
            <option value="fork" selected>Fork: Confounder (X ← Z → Y)</option>
            <option value="chain">Chain: Mediator (X → M → Y)</option>
            <option value="collider">Collider: Berkson's Paradox (X → C ← Y)</option>
            <option value="simpson">Simpson's Paradox (Berkeley Admissions)</option>
          </select>
        </label>
        <button data-toggle-cond>Condition on Middle Node</button>
        <button data-reset>Reset</button>
      `,
      320
    );

    const dagSel = root.querySelector('[data-dag]');
    const condBtn = root.querySelector('[data-toggle-cond]');
    const resetBtn = root.querySelector('[data-reset]');

    let conditioned = false;

    function draw() {
      svg.replaceChildren();
      const mode = dagSel.value;

      if (mode === 'simpson') {
        // Berkeley admissions interactive table & reversed slope visualization
        condBtn.style.display = 'none';

        // Department A: Men 800 (640 pass, 80%), Women 100 (80 pass, 80%)
        // Department B: Men 200 (40 pass, 20%), Women 900 (180 pass, 20%)
        // Total Men: 1000 (680 pass, 68%)
        // Total Women: 1000 (260 pass, 26%)

        const leftX = 60, topY = 40;
        svgElem(svg, 'text', {
          x: leftX, y: topY, fill: 'var(--fg, #1e293b)', 'font-size': '14', 'font-weight': '700'
        }, "Berkeley Admissions: The Confounding Department Paradox");

        // Subgroup 1: Dept A
        svgElem(svg, 'rect', { x: leftX, y: topY + 20, width: 190, height: 100, rx: 6, fill: '#f8fafc', stroke: '#cbd5e1' });
        svgElem(svg, 'text', { x: leftX + 10, y: topY + 40, fill: '#1e293b', 'font-size': '12', 'font-weight': '700' }, 'Dept A (High Admit Rate)');
        svgElem(svg, 'text', { x: leftX + 10, y: topY + 62, fill: '#2563eb', 'font-size': '11' }, 'Men: 640 / 800 = 80.0%');
        svgElem(svg, 'text', { x: leftX + 10, y: topY + 82, fill: '#d97706', 'font-size': '11' }, 'Women: 80 / 100 = 80.0%');
        svgElem(svg, 'text', { x: leftX + 10, y: topY + 104, fill: '#059669', 'font-size': '11', 'font-weight': '700' }, 'Outcome: Equal (0% gap)');

        // Subgroup 2: Dept B
        svgElem(svg, 'rect', { x: leftX + 210, y: topY + 20, width: 190, height: 100, rx: 6, fill: '#f8fafc', stroke: '#cbd5e1' });
        svgElem(svg, 'text', { x: leftX + 220, y: topY + 40, fill: '#1e293b', 'font-size': '12', 'font-weight': '700' }, 'Dept B (Low Admit Rate)');
        svgElem(svg, 'text', { x: leftX + 220, y: topY + 62, fill: '#2563eb', 'font-size': '11' }, 'Men: 40 / 200 = 20.0%');
        svgElem(svg, 'text', { x: leftX + 220, y: topY + 82, fill: '#d97706', 'font-size': '11' }, 'Women: 180 / 900 = 20.0%');
        svgElem(svg, 'text', { x: leftX + 220, y: topY + 104, fill: '#059669', 'font-size': '11', 'font-weight': '700' }, 'Outcome: Equal (0% gap)');

        // Pooled Aggregated Paradox
        svgElem(svg, 'rect', { x: leftX, y: topY + 140, width: 400, height: 110, rx: 6, fill: '#fee2e2', stroke: '#dc2626' });
        svgElem(svg, 'text', { x: leftX + 12, y: topY + 165, fill: '#991b1b', 'font-size': '13', 'font-weight': '700' }, 'POOLED DATA (Confounder Z = Department Ignored):');
        svgElem(svg, 'text', { x: leftX + 12, y: topY + 190, fill: '#2563eb', 'font-size': '12', 'font-weight': '700' }, 'Men Overall: 680 / 1,000 = 68.0%');
        svgElem(svg, 'text', { x: leftX + 12, y: topY + 212, fill: '#d97706', 'font-size': '12', 'font-weight': '700' }, 'Women Overall: 260 / 1,000 = 26.0%');
        svgElem(svg, 'text', { x: leftX + 12, y: topY + 236, fill: '#dc2626', 'font-size': '12', 'font-weight': '800' }, 'Apparent Gender Bias: +42.0% gap in favor of Men!');

        // Right Causal DAG Panel
        const rx = 490, ry = 40;
        svgElem(svg, 'rect', { x: rx, y: ry, width: 230, height: 210, rx: 6, fill: 'var(--surface, #fff)', stroke: 'var(--line, #cbd5e1)' });
        svgElem(svg, 'text', { x: rx + 12, y: ry + 24, fill: 'var(--fg, #1e293b)', 'font-size': '12.5', 'font-weight': '700' }, 'Pearl Backdoor Invariant');
        svgElem(svg, 'text', { x: rx + 12, y: ry + 50, fill: '#475569', 'font-size': '11' }, 'Gender (X) → Dept (Z) → Admit (Y)');
        svgElem(svg, 'text', { x: rx + 12, y: ry + 70, fill: '#475569', 'font-size': '11' }, 'Women applied to Dept B (90%).');
        svgElem(svg, 'text', { x: rx + 12, y: ry + 90, fill: '#475569', 'font-size': '11' }, 'Men applied to Dept A (80%).');
        svgElem(svg, 'text', { x: rx + 12, y: ry + 120, fill: '#059669', 'font-size': '11.5', 'font-weight': '700' }, 'Do-Calculus Adjustment:');
        svgElem(svg, 'text', { x: rx + 12, y: ry + 140, fill: '#059669', 'font-size': '10.5' }, 'P(Y | do(X)) =');
        svgElem(svg, 'text', { x: rx + 12, y: ry + 158, fill: '#059669', 'font-size': '10.5' }, '∑_z P(Y | X, Z=z) P(Z=z)');
        svgElem(svg, 'text', { x: rx + 12, y: ry + 185, fill: '#2563eb', 'font-size': '11', 'font-weight': '700' }, 'Result: Causal Effect = 0!');

        status.textContent = "Simpson's Paradox in action: In Department A, admit rate is equal (80%). In Department B, admit rate is equal (20%). Yet pooled data reports Men 68% vs Women 26% (+42% gap) because department selection acts as a massive confounder.";
        return;
      }

      condBtn.style.display = 'inline-block';
      condBtn.textContent = conditioned ? "Remove Condition on Middle Node" : "Condition on Middle Node";

      // Draw 3 Nodes: Left (X), Middle (Z/M/C), Right (Y)
      const nx1 = 140, ny1 = 160;
      const nx2 = 300, ny2 = (mode === 'fork' ? 80 : mode === 'collider' ? 220 : 160);
      const nx3 = 460, ny3 = 160;

      let midLabel = mode === 'fork' ? 'Z (Confounder)' : mode === 'chain' ? 'M (Mediator)' : 'C (Collider)';
      let pathActive = false;

      if (mode === 'fork') {
        // X <- Z -> Y. Conditioning on Z BLOCKS the backdoor path.
        pathActive = !conditioned;
        svgElem(svg, 'path', { d: `M ${nx2} ${ny2} L ${nx1} ${ny1}`, stroke: pathActive ? '#2563eb' : '#94a3b8', 'stroke-width': 2.5, 'marker-end': 'url(#ah)' });
        svgElem(svg, 'path', { d: `M ${nx2} ${ny2} L ${nx3} ${ny3}`, stroke: pathActive ? '#2563eb' : '#94a3b8', 'stroke-width': 2.5, 'marker-end': 'url(#ah)' });
      } else if (mode === 'chain') {
        // X -> M -> Y. Conditioning on M BLOCKS the causal path.
        pathActive = !conditioned;
        svgElem(svg, 'path', { d: `M ${nx1} ${ny1} L ${nx2} ${ny2}`, stroke: pathActive ? '#2563eb' : '#94a3b8', 'stroke-width': 2.5, 'marker-end': 'url(#ah)' });
        svgElem(svg, 'path', { d: `M ${nx2} ${ny2} L ${nx3} ${ny3}`, stroke: pathActive ? '#2563eb' : '#94a3b8', 'stroke-width': 2.5, 'marker-end': 'url(#ah)' });
      } else {
        // Collider: X -> C <- Y. Unconditioned: BLOCKED. Conditioned: OPENS spurious association!
        pathActive = conditioned;
        svgElem(svg, 'path', { d: `M ${nx1} ${ny1} L ${nx2} ${ny2}`, stroke: pathActive ? '#dc2626' : '#94a3b8', 'stroke-width': 2.5, 'marker-end': 'url(#ah)' });
        svgElem(svg, 'path', { d: `M ${nx3} ${ny3} L ${nx2} ${ny2}`, stroke: pathActive ? '#dc2626' : '#94a3b8', 'stroke-width': 2.5, 'marker-end': 'url(#ah)' });
      }

      // Draw Nodes
      [
        { x: nx1, y: ny1, label: 'X (Treatment)', cond: false },
        { x: nx2, y: ny2, label: midLabel, cond: conditioned },
        { x: nx3, y: ny3, label: 'Y (Outcome)', cond: false }
      ].forEach(node => {
        svgElem(svg, 'circle', {
          cx: node.x, cy: node.y, r: 28,
          fill: node.cond ? '#fef08a' : '#dbeafe',
          stroke: node.cond ? '#ca8a04' : '#2563eb',
          'stroke-width': node.cond ? 3.5 : 2
        });
        svgElem(svg, 'text', {
          x: node.x, y: node.y - 4,
          'text-anchor': 'middle', 'font-size': '11', 'font-weight': '700', fill: '#1e293b'
        }, node.label.split(' ')[0]);
        svgElem(svg, 'text', {
          x: node.x, y: node.y + 12,
          'text-anchor': 'middle', 'font-size': '9', fill: '#64748b'
        }, node.label.split(' ')[1] || '');
      });

      // Right Explanation Panel
      const rx = 520, ry = 40;
      svgElem(svg, 'rect', { x: rx, y: ry, width: 220, height: 230, rx: 6, fill: 'var(--surface, #fff)', stroke: 'var(--line, #cbd5e1)' });

      svgElem(svg, 'text', { x: rx + 12, y: ry + 24, fill: 'var(--fg, #1e293b)', 'font-size': '13', 'font-weight': '700' }, `Junction Invariant`);
      svgElem(svg, 'text', { x: rx + 12, y: ry + 52, fill: pathActive ? (mode === 'collider' ? '#dc2626' : '#2563eb') : '#059669', 'font-size': '12', 'font-weight': '700' }, `Path State: ${pathActive ? 'ACTIVE (Dependent)' : 'BLOCKED (d-separated)'}`);

      svgElem(svg, 'text', { x: rx + 12, y: ry + 82, fill: '#475569', 'font-size': '11', 'font-weight': '600' }, `Conditioning Rule:`);
      if (mode === 'fork') {
        svgElem(svg, 'text', { x: rx + 12, y: ry + 104, fill: '#475569', 'font-size': '10.5' }, '• Unconditioned: X & Y correlated');
        svgElem(svg, 'text', { x: rx + 12, y: ry + 122, fill: '#475569', 'font-size': '10.5' }, '  via backdoor confounder Z.');
        svgElem(svg, 'text', { x: rx + 12, y: ry + 140, fill: '#059669', 'font-size': '10.5', 'font-weight': '600' }, '• Condition on Z: BLOCKS path.');
        svgElem(svg, 'text', { x: rx + 12, y: ry + 158, fill: '#059669', 'font-size': '10.5', 'font-weight': '600' }, '  Yields: (X ⊥ Y | Z).');
      } else if (mode === 'chain') {
        svgElem(svg, 'text', { x: rx + 12, y: ry + 104, fill: '#475569', 'font-size': '10.5' }, '• Unconditioned: X transmits');
        svgElem(svg, 'text', { x: rx + 12, y: ry + 122, fill: '#475569', 'font-size': '10.5' }, '  causal effect to Y via M.');
        svgElem(svg, 'text', { x: rx + 12, y: ry + 140, fill: '#059669', 'font-size': '10.5', 'font-weight': '600' }, '• Condition on M: BLOCKS path.');
        svgElem(svg, 'text', { x: rx + 12, y: ry + 158, fill: '#059669', 'font-size': '10.5', 'font-weight': '600' }, '  Yields: (X ⊥ Y | M).');
      } else {
        svgElem(svg, 'text', { x: rx + 12, y: ry + 104, fill: '#059669', 'font-size': '10.5', 'font-weight': '600' }, '• Unconditioned: X ⊥ Y');
        svgElem(svg, 'text', { x: rx + 12, y: ry + 122, fill: '#059669', 'font-size': '10.5', 'font-weight': '600' }, '  (marginally independent!).');
        svgElem(svg, 'text', { x: rx + 12, y: ry + 140, fill: '#dc2626', 'font-size': '10.5', 'font-weight': '700' }, '• Condition on Collider C:');
        svgElem(svg, 'text', { x: rx + 12, y: ry + 158, fill: '#dc2626', 'font-size': '10.5', 'font-weight': '700' }, '  OPENS path! (Berkson paradox)');
      }

      status.textContent = `${mode.toUpperCase()} junction: Middle node is ${conditioned ? 'CONDITIONED' : 'UNCONDITIONED'}. Path is ${pathActive ? 'ACTIVE (association flows)' : 'BLOCKED (d-separated, conditionally independent)'}. ${
        mode === 'collider'
          ? (conditioned ? "WARNING: Conditioning on a collider OPENS a spurious association between two previously independent causes (Berkson's fallacy)!" : "Collider naturally blocks spurious association without conditioning.")
          : (conditioned ? "Conditioning blocks the path, rendering X and Y conditionally independent." : "Unconditioned path allows association to flow.")
      }`;
    }

    dagSel.onchange = () => { conditioned = false; draw(); };
    condBtn.onclick = () => { conditioned = !conditioned; draw(); };
    resetBtn.onclick = () => { conditioned = false; draw(); };

    draw();
  }

  // =========================================================================
  // Companion 7: Big Data Streaming Sketches - Reservoir Sampling (Chapter 27)
  // =========================================================================
  function initReservoirSampling() {
    const ch27 = document.getElementById('ch27');
    if (!ch27) return;
    const anchor = ch27.querySelector('.activities-wrapper') || [...ch27.querySelectorAll('h3')].find(h => h.textContent.includes('Big Data Streaming')) || ch27.lastElementChild;
    if (!anchor) return;

    const { root, svg, status } = createLab(
      anchor,
      "Reservoir Sampling (Algorithm R) & Uniform Stream Invariant",
      `
        <label>Reservoir Size ($k$):
          <select data-k>
            <option value="3">k = 3</option>
            <option value="4" selected>k = 4</option>
            <option value="5">k = 5</option>
          </select>
        </label>
        <button data-step>Step Next Stream Item</button>
        <button data-sim500>Run 500 Stream Passes</button>
        <button data-reset>Reset Stream</button>
      `,
      310
    );

    const kSel = root.querySelector('[data-k]');
    const stepBtn = root.querySelector('[data-step]');
    const simBtn = root.querySelector('[data-sim500]');
    const resetBtn = root.querySelector('[data-reset]');

    const N = 20; // Stream length
    let curItem = 0;
    let reservoir = [];
    let tally = new Int32Array(N);
    let passes = 0;

    function stepStream() {
      const k = +kSel.value;
      if (curItem >= N) return;
      curItem++;

      if (curItem <= k) {
        reservoir.push(curItem);
      } else {
        const j = Math.floor(Math.random() * curItem) + 1; // 1 to curItem
        if (j <= k) {
          reservoir[j - 1] = curItem; // replace slot j
        }
      }

      if (curItem === N) {
        passes++;
        reservoir.forEach(item => tally[item - 1]++);
      }
      draw();
    }

    function run500() {
      const k = +kSel.value;
      for (let p = 0; p < 500; p++) {
        const res = [];
        for (let i = 1; i <= N; i++) {
          if (i <= k) {
            res.push(i);
          } else {
            const j = Math.floor(Math.random() * i) + 1;
            if (j <= k) res[j - 1] = i;
          }
        }
        res.forEach(item => tally[item - 1]++);
        passes++;
      }
      curItem = N;
      draw();
    }

    function reset() {
      curItem = 0;
      reservoir = [];
      tally.fill(0);
      passes = 0;
      draw();
    }

    function draw() {
      svg.replaceChildren();
      const k = +kSel.value;

      // Draw Reservoir Slots on Left
      const rx = 50, ry = 40;
      svgElem(svg, 'text', {
        x: rx, y: ry, fill: 'var(--fg, #1e293b)', 'font-size': '13', 'font-weight': '700'
      }, `Reservoir Buffer (k = ${k} slots)`);

      for (let s = 0; s < k; s++) {
        const sx = rx + s * 65;
        const sy = ry + 16;
        const val = reservoir[s] || null;

        svgElem(svg, 'rect', {
          x: sx, y: sy, width: 55, height: 55, rx: 6,
          fill: val ? '#dbeafe' : 'var(--surface, #fff)',
          stroke: val ? '#2563eb' : '#94a3b8',
          'stroke-width': 2
        });

        svgElem(svg, 'text', {
          x: sx + 27, y: sy + 34,
          'text-anchor': 'middle', 'font-size': '16', 'font-weight': '700',
          fill: val ? '#1e293b' : '#94a3b8'
        }, val ? `#${val}` : '—');
      }

      // Stream Progress Indicator
      svgElem(svg, 'text', {
        x: rx, y: ry + 104, fill: '#475569', 'font-size': '11', 'font-weight': '600'
      }, `Stream Item: ${curItem} / ${N}`);

      svgElem(svg, 'rect', { x: rx, y: ry + 112, width: 280, height: 10, rx: 3, fill: '#e2e8f0' });
      svgElem(svg, 'rect', { x: rx, y: ry + 112, width: (curItem / N) * 280, height: 10, rx: 3, fill: '#2563eb' });

      // Inductive Mathematical Invariant Explanation
      const targetProb = (k / N) * 100;
      svgElem(svg, 'rect', {
        x: rx, y: ry + 138, width: 280, height: 110,
        rx: 6, fill: '#f8fafc', stroke: '#cbd5e1'
      });
      svgElem(svg, 'text', { x: rx + 10, y: ry + 158, fill: '#1e293b', 'font-size': '11', 'font-weight': '700' }, 'Inductive Uniform Invariant:');
      svgElem(svg, 'text', { x: rx + 10, y: ry + 176, fill: '#475569', 'font-size': '10.5' }, `• For item i > k, keep in reservoir with prob k/i.`);
      svgElem(svg, 'text', { x: rx + 10, y: ry + 194, fill: '#475569', 'font-size': '10.5' }, `• Existing item survives with prob (i - 1)/i.`);
      svgElem(svg, 'text', { x: rx + 10, y: ry + 214, fill: '#059669', 'font-size': '11', 'font-weight': '700' }, `• At stream end N, every item prob = k/N = ${targetProb.toFixed(1)}%!`);

      // Right Side: Empirical Frequency Histogram across Completed Stream Passes
      const hx = 380, hy = 40, hw = 340, hh = 180;
      svgElem(svg, 'text', {
        x: hx, y: hy, fill: 'var(--fg, #1e293b)', 'font-size': '13', 'font-weight': '700'
      }, `Item Selection Frequency (${passes} Stream Passes)`);

      // Axes
      svgElem(svg, 'line', { x1: hx, y1: hy + hh, x2: hx + hw, y2: hy + hh, stroke: '#94a3b8' });
      svgElem(svg, 'line', { x1: hx, y1: hy + hh, x2: hx, y2: hy + 20, stroke: '#94a3b8' });

      // Target dashed line (k/N = targetProb %)
      const targetY = (hy + hh) - (targetProb / 100) * 1.8 * hh;
      svgElem(svg, 'line', {
        x1: hx, y1: targetY, x2: hx + hw, y2: targetY,
        stroke: '#dc2626', 'stroke-width': 1.5, 'stroke-dasharray': '3 3'
      });
      svgElem(svg, 'text', {
        x: hx + hw + 4, y: targetY + 4, fill: '#dc2626', 'font-size': '10', 'font-weight': '700'
      }, `k/N (${targetProb.toFixed(0)}%)`);

      // Bars for items 1..20
      const bWidth = hw / N;
      for (let i = 0; i < N; i++) {
        const pct = passes > 0 ? (tally[i] / passes) * 100 : 0;
        const bHeight = Math.min(hh - 20, (pct / 100) * 1.8 * hh);
        const bx = hx + i * bWidth;

        svgElem(svg, 'rect', {
          x: bx + 1, y: (hy + hh) - bHeight, width: Math.max(1, bWidth - 2), height: bHeight,
          fill: '#93c5fd', stroke: '#3b82f6', 'stroke-width': 0.5
        });

        if ((i + 1) % 5 === 0 || i === 0) {
          svgElem(svg, 'text', {
            x: bx + bWidth / 2, y: hy + hh + 14,
            'text-anchor': 'middle', 'font-size': '9', fill: '#64748b'
          }, `${i + 1}`);
        }
      }

      svgElem(svg, 'text', {
        x: hx + hw / 2, y: hy + hh + 28,
        'text-anchor': 'middle', fill: '#475569', 'font-size': '11'
      }, 'Stream Item Index (1 to 20)');

      status.textContent = `Reservoir sampling: processed ${curItem}/${N} items. Reservoir holds [${reservoir.join(', ')}]. Across ${passes} simulated streams, each of the ${N} items achieves empirical frequency ≈ ${targetProb.toFixed(1)}% (theoretical invariant k/N).`;
    }

    stepBtn.onclick = stepStream;
    simBtn.onclick = run500;
    resetBtn.onclick = reset;
    kSel.onchange = reset;

    draw();
  }

  // =========================================================================
  // Initialize all companions on DOM ready
  // =========================================================================
  function initAll() {
    initAndreReflection();
    initBirthdayParadox();
    initMontyHall();
    initCLT();
    initMarkovChain();
    initCausalSimpson();
    initReservoirSampling();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }
})();
