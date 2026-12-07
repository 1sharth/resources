/* Interactive companions for the original Bogart figures. */
(() => {
  'use strict';
  const style = document.createElement('style');
  style.textContent = '.combinatorics-lab{border:1px solid #8491a0;padding:16px;border-radius:12px;margin:24px 0}.combinatorics-lab label{display:block;margin:8px 0;max-width:100%;box-sizing:border-box}.combinatorics-lab button,.combinatorics-lab select,.combinatorics-lab input{font:inherit;padding:7px;margin:5px 0;max-width:100%;box-sizing:border-box}.combinatorics-lab svg{display:block;width:100%;height:auto}.combinatorics-lab :focus-visible{outline:3px solid #d97706;outline-offset:3px}';
  document.head.append(style);

  function el(svg, tag, attrs, value) {
    const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
    if (value !== undefined) n.textContent = value;
    svg.append(n);
    return n;
  }
  function text(svg, x, y, value) {
    return el(svg, 'text', { x, y, fill: 'currentColor', 'font-size': 18 }, value);
  }
  function mount(id, title, controls) {
    const figure = document.getElementById(id);
    if (!figure) return null;
    const root = document.createElement('section');
    root.className = 'combinatorics-lab';
    root.dataset.figure = id;
    root.innerHTML = `<h3>${title}</h3>${controls}<svg viewBox="0 0 800 360" role="img" aria-label="${title}"></svg><p role="status" aria-live="polite"></p>`;
    figure.before(root);
    return { root, svg: root.querySelector('svg'), status: root.querySelector('[role=status]') };
  }

  // 1 & 2: Sum and Product Principles
  for (const [id, product] of [['sumprinc', false], ['prodprinc', true]]) {
    const lab = mount(id, product ? 'Build a Cartesian product' : 'Count a disjoint union', '<label>Size A <input data-a type="range" min="0" max="8" value="4"></label><label>Size B <input data-b type="range" min="0" max="8" value="5"></label>');
    if (!lab) continue;
    const { root, svg, status } = lab;
    function draw() {
      svg.replaceChildren();
      const a = +root.querySelector('[data-a]').value, b = +root.querySelector('[data-b]').value;
      if (product) {
        for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) {
          el(svg, 'rect', { x: 30 + j * 70, y: 45 + i * 34, width: 62, height: 28, rx: 4, fill: '#bfdbfe' });
          el(svg, 'text', { x: 38 + j * 70, y: 65 + i * 34, fill: '#172033', 'font-size': 16 }, `(${i + 1},${j + 1})`);
        }
        text(svg, 20, 330, `${a} choices for the first coordinate × ${b} for the second = ${a * b}`);
        status.textContent = `A × B has ${a * b} ordered pairs. Each first choice has exactly ${b} second choices; if either set is empty, there are no pairs.`;
      } else {
        for (let i = 0; i < a + b; i++) {
          const first = i < a, j = first ? i : i - a;
          el(svg, 'circle', { cx: 55 + j * 80, cy: first ? 110 : 220, r: 25, fill: first ? '#bfdbfe' : '#fed7aa' });
          el(svg, 'text', { x: 55 + j * 80, y: (first ? 110 : 220) + 6, 'text-anchor': 'middle', fill: '#172033' }, `${first ? 'A' : 'B'}${j + 1}`);
        }
        text(svg, 20, 45, `Disjoint sets: |A| = ${a}, |B| = ${b}`);
        text(svg, 20, 320, `|A ∪ B| = ${a} + ${b} = ${a + b}`);
        status.textContent = 'The labels distinguish every element, so the sets are disjoint. Adding their sizes counts each element exactly once.';
      }
    }
    root.querySelectorAll('input').forEach(e => e.oninput = draw);
    draw();
  }

  // 3: Function Digraphs (Mappings)
  const fn = mount('functiondigraphs', 'Build a function from three inputs to three outputs', '<label>f(1) <select><option>1</option><option>2</option><option>3</option></select></label><label>f(2) <select><option>2</option><option>1</option><option>3</option></select></label><label>f(3) <select><option>3</option><option>1</option><option>2</option></select></label>');
  if (fn) {
    const { root, svg, status } = fn;
    function draw() {
      svg.replaceChildren();
      const values = [...root.querySelectorAll('select')].map(e => +e.value), distinct = new Set(values).size;
      const defs = el(svg, 'defs', {}), marker = el(defs, 'marker', { id: 'function-lab-arrow', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto' });
      el(marker, 'path', { d: 'M0 0 L10 5 L0 10 z', fill: '#64748b' });
      values.forEach((v, i) => el(svg, 'line', { x1: 180, y1: 90 + i * 95, x2: 590, y2: 90 + (v - 1) * 95, stroke: '#64748b', 'stroke-width': 3, 'marker-end': 'url(#function-lab-arrow)' }));
      for (let i = 0; i < 3; i++) for (const x of [150, 620]) {
        el(svg, 'circle', { cx: x, cy: 90 + i * 95, r: 28, fill: x === 150 ? '#bfdbfe' : '#fed7aa', stroke: '#64748b' });
        el(svg, 'text', { x, y: 96 + i * 95, 'text-anchor': 'middle', fill: '#172033' }, i + 1);
      }
      text(svg, 20, 35, 'Each input has exactly one outgoing arrow.');
      status.textContent = `Image size = ${distinct}. ${distinct === 3 ? 'Injective and surjective: a bijection.' : 'Not injective: inputs collide. Not surjective: at least one output is unused.'} Try all three inputs mapping to the same output.`;
    }
    root.querySelectorAll('select').forEach(e => e.onchange = draw);
    draw();
  }

  // 4: Catalan Lattice Paths
  const paths = mount('CatalanPaths', 'Trace a Catalan lattice path', '<label>n <select><option>3</option><option>2</option><option>4</option><option>5</option></select></label><button data-right>Right →</button><button data-up>Up ↑</button><button data-back>Undo</button><button data-reset>Reset</button>');
  if (paths) {
    const { root, svg, status } = paths;
    let steps = [];
    function draw() {
      svg.replaceChildren();
      const n = +root.querySelector('select').value, scale = 260 / n, x = t => 50 + t * scale, y = t => 305 - t * scale, dp = Array.from({ length: n + 1 }, () => Array(n + 1).fill(0));
      dp[0][0] = 1;
      for (let i = 0; i <= n; i++) for (let j = 0; j <= i; j++) if (i || j) dp[i][j] = (i ? dp[i - 1][j] : 0) + (j ? dp[i][j - 1] : 0);
      for (let i = 0; i <= n; i++) {
        el(svg, 'line', { x1: x(i), y1: y(0), x2: x(i), y2: y(n), stroke: '#cbd5e1' });
        el(svg, 'line', { x1: x(0), y1: y(i), x2: x(n), y2: y(i), stroke: '#cbd5e1' });
      }
      el(svg, 'line', { x1: x(0), y1: y(0), x2: x(n), y2: y(n), stroke: '#64748b', 'stroke-dasharray': '5 5' });
      let px = 0, py = 0, valid = true;
      for (const step of steps) {
        const nx = px + (step === 'R'), ny = py + (step === 'U');
        if (ny > nx) valid = false;
        el(svg, 'line', { x1: x(px), y1: y(py), x2: x(nx), y2: y(ny), stroke: valid ? '#2563eb' : '#dc2626', 'stroke-width': 5 });
        px = nx; py = ny;
      }
      el(svg, 'circle', { cx: x(px), cy: y(py), r: 6, fill: '#172033' });
      text(svg, 360, 80, `Endpoint: (${px}, ${py})`);
      text(svg, 360, 125, `Valid complete paths: ${dp[n][n]}`);
      text(svg, 360, 170, 'Rule: stay at or below y = x.');
      text(svg, 360, 215, 'Blue: valid prefix; red: crossed above.');
      text(svg, 30, 345, `Steps: ${steps.join(' ') || 'none'}`);
      root.querySelector('[data-right]').disabled = px === n;
      root.querySelector('[data-up]').disabled = py === n;
      root.querySelector('[data-back]').disabled = !steps.length;
      status.textContent = !valid ? 'This path crossed above the diagonal. Undo to repair it; crossing back does not erase the violation.' : px === n && py === n ? 'Complete valid Catalan path! Each prefix has at least as many Right steps as Up steps.' : 'Predict whether the next step stays below the diagonal. All paths use n Right and n Up steps, but only Catalan paths obey the prefix rule.';
    }
    root.querySelector('[data-right]').onclick = () => { steps.push('R'); draw(); };
    root.querySelector('[data-up]').onclick = () => { steps.push('U'); draw(); };
    root.querySelector('[data-back]').onclick = () => { steps.pop(); draw(); };
    function reset() { steps = []; draw(); }
    root.querySelector('[data-reset]').onclick = reset;
    root.querySelector('select').onchange = reset;
    draw();
  }

  // 5: Spanning Tree Deletion and Contraction (Fig 2.3.4 & 2.3.5)
  const delCon = mount(
    'twodeletions',
    'Explore edge deletion and contraction for spanning trees',
    '<label>Edge choice <select data-edge><option>Diagonal chord e = (1, 3): τ(G) = τ(G-e) + τ(G/e) = 4 + 4 = 8</option><option>Boundary edge e = (1, 2): τ(G) = τ(G-e) + τ(G/e) = 5 + 3 = 8</option></select></label><label>Operation <select data-op><option>Overview: Recurrence τ(G) = τ(G-e) + τ(G/e)</option><option>Deletion G - e (removes e; trees without e)</option><option>Contraction G / e (contracts e; trees with e)</option></select></label>'
  );
  if (delCon) {
    const { root, svg, status } = delCon;
    const edgeSel = root.querySelector('[data-edge]');
    const opSel = root.querySelector('[data-op]');

    function draw() {
      svg.replaceChildren();
      const edgeMode = edgeSel.selectedIndex; // 0: (1,3), 1: (1,2)
      const op = opSel.selectedIndex; // 0: overview, 1: delete, 2: contract
      const isChord = edgeMode === 0;

      // Draw original G on left
      el(svg, 'rect', { x: 20, y: 40, width: 230, height: 260, rx: 8, fill: '#f8fafc', stroke: '#94a3b8' });
      el(svg, 'text', { x: 135, y: 65, 'text-anchor': 'middle', fill: '#172033', 'font-weight': 'bold', 'font-size': 14 }, 'Original Graph G');
      const vG = { 1: [60, 110], 2: [210, 110], 3: [210, 250], 4: [60, 250] };
      const edges = [[1, 2], [2, 3], [3, 4], [4, 1], [1, 3]];
      edges.forEach(([u, v]) => {
        const isTarget = isChord ? (u === 1 && v === 3) : (u === 1 && v === 2);
        el(svg, 'line', {
          x1: vG[u][0], y1: vG[u][1], x2: vG[v][0], y2: vG[v][1],
          stroke: isTarget ? '#ea580c' : '#64748b',
          'stroke-width': isTarget ? 3.5 : 2,
          'stroke-dasharray': isTarget ? '4,4' : 'none'
        });
      });
      Object.entries(vG).forEach(([id, [x, y]]) => {
        el(svg, 'circle', { cx: x, cy: y, r: 16, fill: '#bfdbfe', stroke: '#2563eb' });
        el(svg, 'text', { x, y: y + 5, 'text-anchor': 'middle', fill: '#172033', 'font-size': 12, 'font-weight': 'bold' }, id);
      });
      el(svg, 'text', { x: 135, y: 285, 'text-anchor': 'middle', fill: '#ea580c', 'font-size': 12, 'font-weight': 'bold' }, isChord ? 'e = (1, 3)' : 'e = (1, 2)');

      if (op === 0) {
        // Overview of both G-e and G/e side-by-side
        el(svg, 'rect', { x: 270, y: 40, width: 240, height: 260, rx: 8, fill: '#eff6ff', stroke: '#3b82f6' });
        el(svg, 'text', { x: 390, y: 65, 'text-anchor': 'middle', fill: '#1e40af', 'font-weight': 'bold', 'font-size': 13 }, '1. Deletion G - e');
        el(svg, 'text', { x: 390, y: 88, 'text-anchor': 'middle', fill: '#475569', 'font-size': 11 }, 'Removes e; counts trees without e');

        // Miniature G-e
        const vDel = { 1: [320, 130], 2: [460, 130], 3: [460, 240], 4: [320, 240] };
        edges.forEach(([u, v]) => {
          const isTarget = isChord ? (u === 1 && v === 3) : (u === 1 && v === 2);
          if (!isTarget) {
            el(svg, 'line', { x1: vDel[u][0], y1: vDel[u][1], x2: vDel[v][0], y2: vDel[v][1], stroke: '#2563eb', 'stroke-width': 2 });
          }
        });
        Object.entries(vDel).forEach(([id, [x, y]]) => {
          el(svg, 'circle', { cx: x, cy: y, r: 14, fill: '#bfdbfe', stroke: '#2563eb' });
          el(svg, 'text', { x, y: y + 4, 'text-anchor': 'middle', fill: '#172033', 'font-size': 11 }, id);
        });
        el(svg, 'text', { x: 390, y: 285, 'text-anchor': 'middle', fill: '#1e40af', 'font-weight': 'bold', 'font-size': 13 }, `τ(G - e) = ${isChord ? 4 : 5}`);

        // Miniature G/e
        el(svg, 'rect', { x: 530, y: 40, width: 250, height: 260, rx: 8, fill: '#f0fdf4', stroke: '#16a34a' });
        el(svg, 'text', { x: 655, y: 65, 'text-anchor': 'middle', fill: '#15803d', 'font-weight': 'bold', 'font-size': 13 }, '2. Contraction G / e');
        el(svg, 'text', { x: 655, y: 88, 'text-anchor': 'middle', fill: '#475569', 'font-size': 11 }, 'Shrinks e to 0 length; endpoints merge');

        if (isChord) {
          // Vertices 1 and 3 merge into E at (655, 185)
          const E = [655, 185], v2 = [730, 120], v4 = [580, 250];
          el(svg, 'line', { x1: E[0], y1: E[1], x2: v2[0], y2: v2[1], stroke: '#16a34a', 'stroke-width': 2 });
          el(svg, 'line', { x1: E[0] - 5, y1: E[1] - 5, x2: v2[0] - 5, y2: v2[1] - 5, stroke: '#16a34a', 'stroke-width': 2 });
          el(svg, 'line', { x1: E[0], y1: E[1], x2: v4[0], y2: v4[1], stroke: '#16a34a', 'stroke-width': 2 });
          el(svg, 'line', { x1: E[0] + 5, y1: E[1] + 5, x2: v4[0] + 5, y2: v4[1] + 5, stroke: '#16a34a', 'stroke-width': 2 });
          el(svg, 'circle', { cx: E[0], cy: E[1], r: 18, fill: '#bbf7d0', stroke: '#16a34a', 'stroke-width': 2 });
          el(svg, 'text', { x: E[0], y: E[1] + 5, 'text-anchor': 'middle', fill: '#172033', 'font-weight': 'bold', 'font-size': 11 }, 'E{1,3}');
          el(svg, 'circle', { cx: v2[0], cy: v2[1], r: 14, fill: '#bfdbfe', stroke: '#2563eb' });
          el(svg, 'text', { x: v2[0], y: v2[1] + 4, 'text-anchor': 'middle', fill: '#172033', 'font-size': 11 }, '2');
          el(svg, 'circle', { cx: v4[0], cy: v4[1], r: 14, fill: '#bfdbfe', stroke: '#2563eb' });
          el(svg, 'text', { x: v4[0], y: v4[1] + 4, 'text-anchor': 'middle', fill: '#172033', 'font-size': 11 }, '4');
        } else {
          // Vertices 1 and 2 merge into E at (655, 120)
          const E = [655, 120], v3 = [730, 240], v4 = [580, 240];
          el(svg, 'line', { x1: E[0], y1: E[1], x2: v3[0], y2: v3[1], stroke: '#16a34a', 'stroke-width': 2 });
          el(svg, 'line', { x1: E[0], y1: E[1], x2: v4[0], y2: v4[1], stroke: '#16a34a', 'stroke-width': 2 });
          el(svg, 'line', { x1: v3[0], y1: v3[1], x2: v4[0], y2: v4[1], stroke: '#16a34a', 'stroke-width': 2 });
          el(svg, 'circle', { cx: E[0], cy: E[1], r: 18, fill: '#bbf7d0', stroke: '#16a34a', 'stroke-width': 2 });
          el(svg, 'text', { x: E[0], y: E[1] + 5, 'text-anchor': 'middle', fill: '#172033', 'font-weight': 'bold', 'font-size': 11 }, 'E{1,2}');
          el(svg, 'circle', { cx: v3[0], cy: v3[1], r: 14, fill: '#bfdbfe', stroke: '#2563eb' });
          el(svg, 'text', { x: v3[0], y: v3[1] + 4, 'text-anchor': 'middle', fill: '#172033', 'font-size': 11 }, '3');
          el(svg, 'circle', { cx: v4[0], cy: v4[1], r: 14, fill: '#bfdbfe', stroke: '#2563eb' });
          el(svg, 'text', { x: v4[0], y: v4[1] + 4, 'text-anchor': 'middle', fill: '#172033', 'font-size': 11 }, '4');
        }
        el(svg, 'text', { x: 655, y: 285, 'text-anchor': 'middle', fill: '#15803d', 'font-weight': 'bold', 'font-size': 13 }, `τ(G / e) = ${isChord ? 4 : 3}`);
        text(svg, 20, 340, `Deletion-Contraction Recurrence: τ(G) = τ(G - e) + τ(G / e) = ${isChord ? '4 + 4' : '5 + 3'} = 8 spanning trees.`);
        status.textContent = `Deletion-contraction recurrence: Any spanning tree of G either avoids edge e (counted by τ(G-e)) or contains edge e (counted by τ(G/e)). Total spanning trees = 8.`;
      } else if (op === 1) {
        // Detailed Deletion View
        el(svg, 'rect', { x: 270, y: 40, width: 510, height: 260, rx: 8, fill: '#eff6ff', stroke: '#3b82f6' });
        el(svg, 'text', { x: 525, y: 75, 'text-anchor': 'middle', fill: '#1e40af', 'font-weight': 'bold', 'font-size': 16 }, `Deletion G - e: Edge ${isChord ? '(1, 3)' : '(1, 2)'} Removed`);
        el(svg, 'text', { x: 525, y: 110, 'text-anchor': 'middle', fill: '#334155', 'font-size': 13 }, isChord ? 'Without chord (1, 3), G becomes a simple 4-cycle C₄ on vertices {1, 2, 3, 4}.' : 'Without edge (1, 2), graph G has 4 edges and two cycles sharing (1, 3).');
        el(svg, 'text', { x: 525, y: 140, 'text-anchor': 'middle', fill: '#16a34a', 'font-weight': 'bold', 'font-size': 14 }, `Number of Spanning Trees without e: τ(G - e) = ${isChord ? 4 : 5}`);
        el(svg, 'text', { x: 525, y: 180, 'text-anchor': 'middle', fill: '#475569', 'font-size': 12 }, isChord ? 'A tree on 4 vertices must have 3 edges. Removing any 1 of C₄\'s 4 edges leaves a valid tree (4 choices).' : 'Removing any cycle edge while keeping connectivity leaves 5 valid spanning trees.');
        status.textContent = `Deletion G - e: Edge removed. Every spanning tree of G that does not contain e is a spanning tree of G - e. Count: ${isChord ? 4 : 5}.`;
      } else {
        // Detailed Contraction View
        el(svg, 'rect', { x: 270, y: 40, width: 510, height: 260, rx: 8, fill: '#f0fdf4', stroke: '#16a34a' });
        el(svg, 'text', { x: 525, y: 75, 'text-anchor': 'middle', fill: '#15803d', 'font-weight': 'bold', 'font-size': 16 }, `Contraction G / e: Edge ${isChord ? '(1, 3)' : '(1, 2)'} Contracted`);
        el(svg, 'text', { x: 525, y: 110, 'text-anchor': 'middle', fill: '#334155', 'font-size': 13 }, isChord ? 'Endpoints 1 and 3 are merged into composite vertex E. Parallel edges to 2 and 4 are preserved.' : 'Endpoints 1 and 2 are merged into composite vertex E. Parallel edges are formed.');
        el(svg, 'text', { x: 525, y: 140, 'text-anchor': 'middle', fill: '#16a34a', 'font-weight': 'bold', 'font-size': 14 }, `Number of Spanning Trees with e: τ(G / e) = ${isChord ? 4 : 3}`);
        el(svg, 'text', { x: 525, y: 180, 'text-anchor': 'middle', fill: '#475569', 'font-size': 12 }, 'Bijection: A spanning tree T of G contains e if and only if T / e is a spanning tree of G / e.');
        status.textContent = `Contraction G / e: Endpoints merged. Every spanning tree of G containing e corresponds 1-to-1 to a spanning tree of G / e. Count: ${isChord ? 4 : 3}.`;
      }
    }
    edgeSel.onchange = draw;
    opSel.onchange = draw;
    draw();
  }

  // 6: Dihedral Group D4 Symmetries of the Square (Fig 6.1.1)
  const d4Lab = mount(
    'RotationsOfSquare',
    'Explore the Dihedral Group D₄: symmetries of the square',
    '<label>Transformation <select data-sym><option>ρ: 90° clockwise rotation (1→2, 2→3, 3→4, 4→1)</option><option>ρ²: 180° rotation (1→3, 2→4)</option><option>ρ³: 270° clockwise rotation (1→4, 2→1, 3→2, 4→3)</option><option>ι: Identity 0° (1→1, 2→2, 3→3, 4→4)</option><option>H: Horizontal reflection (1↔4, 2↔3)</option><option>V: Vertical reflection (1↔2, 3↔4)</option><option>D₁: Main diagonal reflection across 1-3 (2↔4)</option><option>D₂: Anti-diagonal reflection across 2-4 (1↔3)</option></select></label><label>Compose with <select data-comp><option>None</option><option>ρ (then 90° rotation)</option><option>H (then horizontal flip)</option></select></label>'
  );
  if (d4Lab) {
    const { root, svg, status } = d4Lab;
    const symSel = root.querySelector('[data-sym]');
    const compSel = root.querySelector('[data-comp]');

    // Symmetries map vertex label i (1..4) to new position
    const syms = [
      { name: 'ρ', map: [2, 3, 4, 1], cycle: '(1 2 3 4)', desc: '90° clockwise rotation' },
      { name: 'ρ²', map: [3, 4, 1, 2], cycle: '(1 3)(2 4)', desc: '180° rotation' },
      { name: 'ρ³', map: [4, 1, 2, 3], cycle: '(1 4 3 2)', desc: '270° clockwise rotation' },
      { name: 'ι', map: [1, 2, 3, 4], cycle: '(1)(2)(3)(4)', desc: 'Identity (0° rotation)' },
      { name: 'H', map: [4, 3, 2, 1], cycle: '(1 4)(2 3)', desc: 'Horizontal reflection across horizontal axis' },
      { name: 'V', map: [2, 1, 4, 3], cycle: '(1 2)(3 4)', desc: 'Vertical reflection across vertical axis' },
      { name: 'D₁', map: [1, 4, 3, 2], cycle: '(2 4)', desc: 'Diagonal reflection across vertices 1-3' },
      { name: 'D₂', map: [3, 2, 1, 4], cycle: '(1 3)', desc: 'Diagonal reflection across vertices 2-4' }
    ];

    function draw() {
      svg.replaceChildren();
      const sIdx = symSel.selectedIndex;
      const cIdx = compSel.selectedIndex;
      let activeSym = syms[sIdx];
      let composedText = '';

      if (cIdx > 0) {
        const secondSym = cIdx === 1 ? syms[0] : syms[4]; // ρ or H
        // Compose: second(first(x))
        const resMap = [1, 2, 3, 4].map(x => secondSym.map[activeSym.map[x - 1] - 1]);
        const match = syms.find(s => s.map.every((v, i) => v === resMap[i])) || { name: 'composite', cycle: 'composite' };
        composedText = `Composition ${secondSym.name} ∘ ${activeSym.name} = ${match.name}`;
        activeSym = { name: `${secondSym.name} ∘ ${activeSym.name}`, map: resMap, cycle: match.cycle, desc: composedText };
      }

      // Draw original reference square
      el(svg, 'rect', { x: 50, y: 70, width: 180, height: 180, rx: 6, fill: '#f8fafc', stroke: '#94a3b8', 'stroke-dasharray': '4,4' });
      el(svg, 'text', { x: 140, y: 55, 'text-anchor': 'middle', fill: '#64748b', 'font-size': 13 }, 'Original Positions');
      const origCorners = [[70, 90], [210, 90], [210, 230], [70, 230]];
      origCorners.forEach(([x, y], i) => {
        el(svg, 'circle', { cx: x, cy: y, r: 14, fill: '#e2e8f0', stroke: '#94a3b8' });
        el(svg, 'text', { x, y: y + 4, 'text-anchor': 'middle', fill: '#64748b', 'font-size': 11 }, i + 1);
      });

      // Arrow in middle
      el(svg, 'text', { x: 275, y: 165, 'text-anchor': 'middle', fill: '#ea580c', 'font-size': 26, 'font-weight': 'bold' }, '→');
      el(svg, 'text', { x: 275, y: 195, 'text-anchor': 'middle', fill: '#172033', 'font-weight': 'bold', 'font-size': 15 }, activeSym.name);

      // Transformed square
      el(svg, 'rect', { x: 330, y: 70, width: 180, height: 180, rx: 6, fill: '#eff6ff', stroke: '#2563eb', 'stroke-width': 2 });
      el(svg, 'text', { x: 420, y: 55, 'text-anchor': 'middle', fill: '#2563eb', 'font-weight': 'bold', 'font-size': 13 }, `Transformed under ${activeSym.name}`);
      const transCorners = [[350, 90], [490, 90], [490, 230], [350, 230]];

      // Corner badges: for each original vertex i (1..4), it is now placed at position activeSym.map[i-1]
      // Invert to find which vertex is at each geometric corner pos (1..4)
      const vertexAtCorner = [0, 0, 0, 0];
      activeSym.map.forEach((pos, origIdx) => {
        vertexAtCorner[pos - 1] = origIdx + 1;
      });

      transCorners.forEach(([x, y], cornerIdx) => {
        const v = vertexAtCorner[cornerIdx];
        el(svg, 'circle', { cx: x, cy: y, r: 15, fill: '#fed7aa', stroke: '#ea580c', 'stroke-width': 2 });
        el(svg, 'text', { x, y: y + 5, 'text-anchor': 'middle', fill: '#172033', 'font-weight': 'bold', 'font-size': 12 }, v);
      });

      // Two-row notation display on right
      el(svg, 'rect', { x: 550, y: 70, width: 230, height: 180, rx: 8, fill: '#f8fafc', stroke: '#cbd5e1' });
      el(svg, 'text', { x: 665, y: 100, 'text-anchor': 'middle', fill: '#172033', 'font-weight': 'bold', 'font-size': 13 }, 'Two-Row Notation:');
      el(svg, 'text', { x: 580, y: 135, fill: '#64748b', 'font-size': 15 }, 'Top (Input):');
      el(svg, 'text', { x: 690, y: 135, fill: '#172033', 'font-weight': 'bold', 'font-size': 15 }, '1  2  3  4');
      el(svg, 'text', { x: 580, y: 165, fill: '#ea580c', 'font-size': 15 }, 'Bot (Output):');
      el(svg, 'text', { x: 690, y: 165, fill: '#ea580c', 'font-weight': 'bold', 'font-size': 15 }, activeSym.map.join('  '));

      el(svg, 'text', { x: 665, y: 205, 'text-anchor': 'middle', fill: '#1e40af', 'font-size': 12, 'font-weight': 'bold' }, `Cycle: ${activeSym.cycle}`);
      el(svg, 'text', { x: 665, y: 230, 'text-anchor': 'middle', fill: '#475569', 'font-size': 11 }, composedText || activeSym.desc);

      text(svg, 20, 320, `Dihedral Group D₄ has 8 elements: 4 rotations (ι, ρ, ρ², ρ³) and 4 reflections (H, V, D₁, D₂).`);
      status.textContent = `Symmetry ${activeSym.name}: ${activeSym.desc}. Permutation cycle: ${activeSym.cycle}. Mapping: 1→${activeSym.map[0]}, 2→${activeSym.map[1]}, 3→${activeSym.map[2]}, 4→${activeSym.map[3]}.`;
    }
    symSel.onchange = draw;
    compSel.onchange = draw;
    draw();
  }

  // 7: Permutation Product / Composition in Two-Row Notation (Fig 6.1.2)
  const permProd = mount(
    'permutationproduct',
    'Multiply permutations in two-row notation',
    '<label>Example <select data-ex><option>Book Fig 6.1.2: σ ∘ φ on S₄ (φ = (1 4 3 2), σ = (1 3 4 2))</option><option>Reversed: φ ∘ σ on S₄ (Demonstrates σ ∘ φ ≠ φ ∘ σ)</option><option>Problem 258: σ ∘ φ on S₅ (5 elements)</option></select></label><button data-step>Step</button><button data-reset>Reset</button>'
  );
  if (permProd) {
    const { root, svg, status } = permProd;
    const exSel = root.querySelector('[data-ex]');
    const stepBtn = root.querySelector('[data-step]');
    const resetBtn = root.querySelector('[data-reset]');
    let curStep = 0;

    const examples = [
      {
        name: 'σ ∘ φ on S₄',
        n: 4,
        phi: [4, 1, 2, 3], // 1->4, 2->1, 3->2, 4->3
        sigma: [3, 1, 4, 2], // 1->3, 2->1, 3->4, 4->2
        res: [2, 3, 1, 4]
      },
      {
        name: 'φ ∘ σ on S₄',
        n: 4,
        phi: [3, 1, 4, 2], // first
        sigma: [4, 1, 2, 3], // second
        res: [2, 4, 3, 1]
      },
      {
        name: 'Problem 258 on S₅',
        n: 5,
        phi: [4, 3, 5, 1, 2],
        sigma: [3, 4, 1, 5, 2],
        res: [5, 1, 2, 3, 4]
      }
    ];

    function draw() {
      svg.replaceChildren();
      const ex = examples[exSel.selectedIndex];
      const n = ex.n;
      const step = curStep;

      text(svg, 20, 30, `Composition (Product): ${ex.name} — Step ${Math.min(step, n)} of ${n}`);

      // First permutation (applied first, written on right in σ ∘ φ)
      // Wait, in text notation: σ ∘ φ means for input x, compute y = φ(x), then z = σ(y).
      // Draw φ on left, σ in middle, Result on right
      const colW = n === 5 ? 26 : 32;

      // φ box
      el(svg, 'rect', { x: 30, y: 55, width: 200, height: 110, rx: 6, fill: '#eff6ff', stroke: '#3b82f6' });
      el(svg, 'text', { x: 130, y: 80, 'text-anchor': 'middle', fill: '#1e40af', 'font-weight': 'bold', 'font-size': 13 }, 'First: φ (Right)');
      for (let i = 1; i <= n; i++) {
        const x = 50 + (i - 1) * colW;
        const active = step === i;
        el(svg, 'text', { x, y: 110, fill: active ? '#ea580c' : '#172033', 'font-weight': active ? 'bold' : 'normal', 'font-size': 14 }, i);
        el(svg, 'text', { x, y: 145, fill: active ? '#ea580c' : '#2563eb', 'font-weight': 'bold', 'font-size': 14 }, ex.phi[i - 1]);
      }

      // σ box
      el(svg, 'rect', { x: 260, y: 55, width: 200, height: 110, rx: 6, fill: '#fef3c7', stroke: '#d97706' });
      el(svg, 'text', { x: 360, y: 80, 'text-anchor': 'middle', fill: '#92400e', 'font-weight': 'bold', 'font-size': 13 }, 'Second: σ (Left)');
      for (let i = 1; i <= n; i++) {
        const x = 280 + (i - 1) * colW;
        const yVal = step > 0 && step <= n ? ex.phi[step - 1] : -1;
        const active = yVal === i;
        el(svg, 'text', { x, y: 110, fill: active ? '#dc2626' : '#172033', 'font-weight': active ? 'bold' : 'normal', 'font-size': 14 }, i);
        el(svg, 'text', { x, y: 145, fill: active ? '#dc2626' : '#d97706', 'font-weight': 'bold', 'font-size': 14 }, ex.sigma[i - 1]);
      }

      // Result box
      el(svg, 'rect', { x: 490, y: 55, width: 220, height: 110, rx: 6, fill: '#f0fdf4', stroke: '#16a34a', 'stroke-width': 2 });
      el(svg, 'text', { x: 600, y: 80, 'text-anchor': 'middle', fill: '#15803d', 'font-weight': 'bold', 'font-size': 13 }, 'Result: σ ∘ φ');
      for (let i = 1; i <= n; i++) {
        const x = 515 + (i - 1) * colW;
        el(svg, 'text', { x, y: 110, fill: '#172033', 'font-size': 14 }, i);
        el(svg, 'text', { x, y: 145, fill: i <= step ? '#16a34a' : '#cbd5e1', 'font-weight': 'bold', 'font-size': 14 }, i <= step ? ex.res[i - 1] : '?');
      }

      // Arrow indicator for active step
      if (step > 0 && step <= n) {
        const xVal = step;
        const yVal = ex.phi[xVal - 1];
        const zVal = ex.sigma[yVal - 1];
        el(svg, 'rect', { x: 30, y: 190, width: 680, height: 90, rx: 8, fill: '#f8fafc', stroke: '#64748b' });
        el(svg, 'text', { x: 50, y: 220, fill: '#172033', 'font-weight': 'bold', 'font-size': 14 }, `Tracing column ${xVal}:`);
        el(svg, 'text', { x: 50, y: 250, fill: '#2563eb', 'font-size': 13 }, `1. In φ: ${xVal} maps to ${yVal} (φ(${xVal}) = ${yVal})`);
        el(svg, 'text', { x: 300, y: 250, fill: '#d97706', 'font-size': 13 }, `2. In σ: look up input ${yVal} → maps to ${zVal} (σ(${yVal}) = ${zVal})`);
        el(svg, 'text', { x: 550, y: 250, fill: '#16a34a', 'font-weight': 'bold', 'font-size': 13 }, `Result: ${xVal} → ${zVal}`);
        status.textContent = `Tracing column ${xVal}: φ(${xVal}) = ${yVal}, then σ(${yVal}) = ${zVal}. Therefore (σ ∘ φ)(${xVal}) = ${zVal}.`;
      } else if (step === 0) {
        el(svg, 'rect', { x: 30, y: 190, width: 680, height: 90, rx: 8, fill: '#f8fafc', stroke: '#64748b' });
        el(svg, 'text', { x: 50, y: 235, fill: '#172033', 'font-size': 13 }, 'Click Step to trace function composition column-by-column: input x → φ(x) → σ(φ(x)).');
        status.textContent = 'Ready: Click Step to trace permutation multiplication column by column.';
      } else {
        el(svg, 'rect', { x: 30, y: 190, width: 680, height: 90, rx: 8, fill: '#bbf7d0', stroke: '#16a34a' });
        el(svg, 'text', { x: 50, y: 235, fill: '#15803d', 'font-weight': 'bold', 'font-size': 14 }, `Finished! Complete product: (${ex.res.join(' ')}) in two-row notation.`);
        status.textContent = `Finished: Complete composition computed! Final product permutation is [${ex.res.join(', ')}].`;
      }

      stepBtn.disabled = curStep > n;
    }

    stepBtn.onclick = () => { curStep++; draw(); };
    resetBtn.onclick = () => { curStep = 0; draw(); };
    exSel.onchange = () => { curStep = 0; draw(); };
    draw();
  }

  // 8: Permutation Cycle Digraphs (Fig 6.1.5)
  const cycleLab = mount(
    'permutationcycledigraph',
    'Decompose permutations into disjoint cycles',
    '<label>Permutation <select data-p><option>σ = [2, 3, 1, 4] (Book Fig 6.1.5: 3-cycle (1 2 3) and 1-cycle (4))</option><option>σ = [3, 4, 1, 2] (Two 2-cycles: (1 3)(2 4))</option><option>σ = [2, 3, 4, 1] (Single 4-cycle: (1 2 3 4))</option><option>σ = [3, 5, 4, 1, 2] (5 elements: (1 3 4)(2 5))</option><option>σ = [1, 2, 3, 4] (Identity: 4 fixed points (1)(2)(3)(4))</option></select></label>'
  );
  if (cycleLab) {
    const { root, svg, status } = cycleLab;
    const pSel = root.querySelector('[data-p]');

    const pOptions = [
      { map: [2, 3, 1, 4], desc: 'Book Fig 6.1.5: 3-cycle and 1-cycle' },
      { map: [3, 4, 1, 2], desc: 'Two 2-cycles' },
      { map: [2, 3, 4, 1], desc: 'Single 4-cycle' },
      { map: [3, 5, 4, 1, 2], desc: '5-element permutation' },
      { map: [1, 2, 3, 4], desc: 'Identity permutation' }
    ];

    function gcd(a, b) { return b === 0 ? a : gcd(b, a % b); }
    function lcm(a, b) { return (a * b) / gcd(a, b); }

    function draw() {
      svg.replaceChildren();
      const opt = pOptions[pSel.selectedIndex];
      const map = opt.map;
      const n = map.length;

      // Decompose into cycles
      const visited = new Set();
      const cycles = [];
      for (let i = 1; i <= n; i++) {
        if (!visited.has(i)) {
          const cyc = [];
          let cur = i;
          while (!visited.has(cur)) {
            visited.add(cur);
            cyc.push(cur);
            cur = map[cur - 1];
          }
          cycles.push(cyc);
        }
      }

      const cycleStr = cycles.map(c => `(${c.join(' ')})`).join('');
      const order = cycles.reduce((acc, c) => lcm(acc, c.length), 1);
      const isEven = (n - cycles.length) % 2 === 0;

      // Draw cycles
      const defs = el(svg, 'defs', {});
      const marker = el(defs, 'marker', { id: 'cycle-arrow', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto' });
      el(marker, 'path', { d: 'M0 0 L10 5 L0 10 z', fill: '#64748b' });

      text(svg, 20, 30, `Disjoint Cycle Digraph: ${cycleStr}`);

      const colors = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'];
      const bgColors = ['#bfdbfe', '#bbf7d0', '#fef3c7', '#ddd6fe'];

      cycles.forEach((cyc, cIdx) => {
        const cX = 140 + cIdx * 190;
        const cY = 160;
        const r = cyc.length === 1 ? 0 : 45;
        const col = colors[cIdx % colors.length];
        const bg = bgColors[cIdx % bgColors.length];

        el(svg, 'text', { x: cX, y: 80, 'text-anchor': 'middle', fill: col, 'font-weight': 'bold', 'font-size': 13 }, `Cycle ${cIdx + 1}: (${cyc.join(' ')})`);

        if (cyc.length === 1) {
          // Self-loop
          const v = cyc[0];
          el(svg, 'circle', { cx: cX, cy: cY, r: 20, fill: bg, stroke: col, 'stroke-width': 2 });
          el(svg, 'text', { x: cX, y: cY + 5, 'text-anchor': 'middle', fill: '#172033', 'font-weight': 'bold', 'font-size': 14 }, v);
          // Self-loop arc
          el(svg, 'path', { d: `M ${cX - 12} ${cY - 16} A 18 18 0 1 1 ${cX + 12} ${cY - 16}`, fill: 'none', stroke: col, 'stroke-width': 2, 'marker-end': 'url(#cycle-arrow)' });
        } else {
          // Polygon arrangement
          const pts = cyc.map((v, i) => {
            const angle = (2 * Math.PI * i) / cyc.length - Math.PI / 2;
            return { v, x: cX + r * Math.cos(angle), y: cY + r * Math.sin(angle) };
          });
          // Draw directed edges
          pts.forEach((pt, i) => {
            const next = pts[(i + 1) % pts.length];
            const dx = next.x - pt.x, dy = next.y - pt.y;
            const dist = Math.hypot(dx, dy);
            const shorten = 20;
            const x1 = pt.x + (dx * shorten) / dist;
            const y1 = pt.y + (dy * shorten) / dist;
            const x2 = next.x - (dx * shorten) / dist;
            const y2 = next.y - (dy * shorten) / dist;
            el(svg, 'line', { x1, y1, x2, y2, stroke: col, 'stroke-width': 2.5, 'marker-end': 'url(#cycle-arrow)' });
          });
          pts.forEach(pt => {
            el(svg, 'circle', { cx: pt.x, cy: pt.y, r: 16, fill: bg, stroke: col, 'stroke-width': 2 });
            el(svg, 'text', { x: pt.x, y: pt.y + 5, 'text-anchor': 'middle', fill: '#172033', 'font-weight': 'bold', 'font-size': 13 }, pt.v);
          });
        }
      });

      // Stats box
      el(svg, 'rect', { x: 20, y: 260, width: 760, height: 80, rx: 8, fill: '#f8fafc', stroke: '#cbd5e1' });
      el(svg, 'text', { x: 40, y: 290, fill: '#172033', 'font-weight': 'bold', 'font-size': 13 }, `Disjoint Cycles: ${cycleStr}  |  Total Cycles: ${cycles.length}`);
      el(svg, 'text', { x: 40, y: 318, fill: '#475569', 'font-size': 12 }, `Order: ${order} (LCM of cycle lengths; σ^${order} = ι)  |  Parity: ${isEven ? 'Even' : 'Odd'} permutation (signature = ${isEven ? '+1' : '-1'})`);

      status.textContent = `Permutation cycle decomposition: ${cycleStr}. Number of disjoint cycles: ${cycles.length}. Order = ${order}. Parity = ${isEven ? 'Even' : 'Odd'}.`;
    }
    pSel.onchange = draw;
    draw();
  }
  const complete=mount('completegraph','Redraw and color the same complete graph','<label>Drawing <select><option>Square with diagonals</option><option>Triangle with interior vertex</option><option>Four points on a line</option></select></label><div data-colors></div>');
  if(complete){const {root,svg,status}=complete;const edges=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]],colors=Array(6).fill(false);edges.forEach(([a,b],i)=>{const button=document.createElement('button');button.textContent=`${a+1}–${b+1}: blue`;button.setAttribute('aria-pressed','false');button.onclick=()=>{colors[i]=!colors[i];button.textContent=`${a+1}–${b+1}: ${colors[i]?'red':'blue'}`;button.setAttribute('aria-pressed',String(colors[i]));draw();};root.querySelector('[data-colors]').append(button);});function draw(){svg.replaceChildren();const mode=root.querySelector('select').selectedIndex,points=mode===0?[[200,70],[500,70],[500,270],[200,270]]:mode===1?[[350,40],[150,285],[550,285],[350,190]]:[[100,220],[280,220],[460,220],[640,220]];edges.forEach(([a,b],i)=>{const [x,y]=points[a],[tx,ty]=points[b];el(svg,'path',{d:mode===2?`M ${x} ${y} Q ${(x+tx)/2} ${y-(b-a)*95} ${tx} ${ty}`:`M ${x} ${y} L ${tx} ${ty}`,fill:'none',stroke:colors[i]?'#dc2626':'#2563eb','stroke-width':3,'stroke-dasharray':colors[i]?'7 4':'none'});});points.forEach(([x,y],i)=>{el(svg,'circle',{cx:x,cy:y,r:20,fill:'#e2e8f0',stroke:'#475569'});el(svg,'text',{x,y:y+6,'text-anchor':'middle',fill:'#172033'},i+1);});let mono=0;for(let a=0;a<4;a++)for(let b=a+1;b<4;b++)for(let c=b+1;c<4;c++){const ids=[[a,b],[a,c],[b,c]].map(([u,v])=>edges.findIndex(([x,y])=>x===u&&y===v));if(ids.every(i=>colors[i]===colors[ids[0]]))mono++;}text(svg,20,335,`6 edges; every vertex has degree 3; monochromatic triangles: ${mono}`);status.textContent='Changing positions does not change adjacency. Crossings are not extra vertices. Toggle edge colors: K4 can avoid monochromatic triangles, so it does not force the Ramsey R(3,3) conclusion.';}root.querySelector('select').onchange=draw;draw();}
  const trees3=mount('differenttrees','Enumerate all labeled trees on three vertices','<label>Omit edge <select><option>1–2</option><option>1–3</option><option>2–3</option></select></label>');
  if(trees3){const {root,svg,status}=trees3;function draw(){svg.replaceChildren();const edges=[[0,1],[0,2],[1,2]],skip=root.querySelector('select').selectedIndex,points=[[170,250],[400,60],[630,250]],degrees=[0,0,0];edges.forEach(([a,b],i)=>{const [x,y]=points[a],[tx,ty]=points[b];el(svg,'line',{x1:x,y1:y,x2:tx,y2:ty,stroke:i===skip?'#cbd5e1':'#2563eb','stroke-width':i===skip?2:5,'stroke-dasharray':i===skip?'6 5':'none'});if(i!==skip){degrees[a]++;degrees[b]++;}});points.forEach(([x,y],i)=>{el(svg,'circle',{cx:x,cy:y,r:25,fill:'#bfdbfe',stroke:'#475569'});el(svg,'text',{x,y:y+6,'text-anchor':'middle',fill:'#172033'},i+1);});text(svg,20,335,`Degrees: ${degrees.join(', ')} · Connected, 2 edges, no cycle`);status.textContent=`Tree ${skip+1} of 3: omit one edge of K3. All three have the same unlabeled shape, but a different labeled center. Cayley’s count is 3^(3−2) = 3.`;}root.querySelector('select').onchange=draw;draw();}
  const degreesLab=mount('Threegraphs','Count degrees with loops and parallel edges','<label>Parallel edges between v and y <input data-parallel type="range" min="0" max="4" value="2"></label><label><input data-loop type="checkbox" checked> Add a loop at y</label><label><input data-tail type="checkbox"> Add edge v–z</label>');
  if(degreesLab){const {root,svg,status}=degreesLab;function draw(){svg.replaceChildren();const parallel=+root.querySelector('[data-parallel]').value,loop=root.querySelector('[data-loop]').checked,tail=root.querySelector('[data-tail]').checked;for(let i=0;i<parallel;i++)el(svg,'path',{d:`M 180 180 Q 340 ${80+i*65} 500 180`,fill:'none',stroke:'#2563eb','stroke-width':3});if(loop)el(svg,'path',{d:'M 485 160 C 420 20 600 20 515 160',fill:'none',stroke:'#c2410c','stroke-width':3});if(tail)el(svg,'line',{x1:180,y1:180,x2:700,y2:280,stroke:'#2563eb','stroke-width':3});const degrees=[parallel+Number(tail),parallel+2*Number(loop),Number(tail)];[[180,180,'v'],[500,180,'y'],[700,280,'z']].forEach(([x,y,name],i)=>{el(svg,'circle',{cx:x,cy:y,r:25,fill:'#e2e8f0',stroke:'#475569'});el(svg,'text',{x,y:y+6,'text-anchor':'middle',fill:'#172033'},name);text(svg,x-55,y+50,`degree ${degrees[i]}`);});const edges=parallel+Number(loop)+Number(tail);text(svg,20,30,`Edges: ${edges}; degree sum: ${degrees.reduce((a,b)=>a+b,0)} = 2 × ${edges}`);status.textContent='Each ordinary edge contributes one endpoint at each end. A loop contributes two at the same vertex; parallel edges count separately. This small multigraph isolates those rules from the original examples.';}root.querySelectorAll('input').forEach(e=>e.oninput=draw);draw();}
  const young=mount('FerrersYoung','Switch between Ferrers dots and Young cells','<label>Partition <select><option>5,3,3,2</option><option>4,4,3,1,1</option><option>6,6,6</option><option>1,1,1,1</option></select></label><label>Representation <input type="range" min="0" max="100" value="0"></label>');
  if(young){const {root,svg,status}=young;function draw(){svg.replaceChildren();const parts=root.querySelector('select').value.split(',').map(Number),t=+root.querySelector('input').value/100;parts.forEach((n,r)=>{for(let c=0;c<n;c++)el(svg,'rect',{x:70+c*40+(1-t)*10,y:45+r*40+(1-t)*10,width:20+t*20,height:20+t*20,rx:(1-t)*10,fill:['#bfdbfe','#fed7aa','#bbf7d0','#ddd6fe','#fbcfe8'][r%5],stroke:'#475569'});text(svg,380,70+r*40,`Row ${r+1}: ${n}`);});const sum=parts.reduce((a,b)=>a+b,0);text(svg,20,310,`${parts.join(' + ')} = ${sum}; ${parts.length} parts`);status.textContent=`${t===0?'Ferrers dots':t===1?'Young cells':'Morphing dots into cells'}: the same ${sum} objects, arranged in nonincreasing row lengths. The representation changes, not the partition.`;}root.querySelectorAll('input,select').forEach(e=>e.oninput=draw);draw();}
  const complement=mount('complementpartition','Complement a partition inside a rectangle','<label>Partition in a 6 × 5 rectangle <select><option>5,3,3,2</option><option>6,6,6,6,6</option><option>0</option><option>4,4,3,1,1</option></select></label><label>Rotate the unused cells <input type="range" min="0" max="100" value="0"></label><button data-flip>Use complement as input</button>');
  if(complement){const {root,svg,status}=complement;let parts=[5,3,3,2];function draw(){svg.replaceChildren();const padded=Array.from({length:5},(_,i)=>parts[i]||0),other=[...padded].reverse().map(v=>6-v).filter(v=>v>0),t=+root.querySelector('input').value/100;const group=el(svg,'g',{transform:`rotate(${180*t} 190 160)`});for(let r=0;r<5;r++)for(let c=0;c<6;c++){const used=c<padded[r];el(group,'rect',{x:70+c*40,y:60+r*40,width:40,height:40,fill:used?'#bfdbfe':'#fed7aa',opacity:used?1-t*.8:1,stroke:'#64748b','data-unused':String(!used)});}const total=padded.reduce((a,b)=>a+b,0);text(svg,380,90,`Original: (${parts.filter(v=>v>0).join(', ')||'empty'})`);text(svg,380,135,`Complement: (${other.join(', ')||'empty'})`);text(svg,380,180,`${total} + ${30-total} = 30 cells`);text(svg,20,315,`Rotation: ${Math.round(180*t)}° · Orange = originally unused cells`);status.textContent=`Pad to 5 rows, reverse the row order, then subtract each length from 6. Rotating the unused region makes the complement a Young diagram. Applying complement twice returns the original partition.`;}root.querySelector('select').onchange=()=>{parts=root.querySelector('select').value.split(',').map(Number).filter(v=>v>0);root.querySelector('input').value=0;draw();};root.querySelector('input').oninput=draw;root.querySelector('[data-flip]').onclick=()=>{parts=Array.from({length:5},(_,i)=>6-(parts[4-i]||0)).filter(v=>v>0);const select=root.querySelector('select');select.querySelector('[data-current]')?.remove();const option=document.createElement('option');option.dataset.current='true';option.value=parts.join(',')||'0';option.textContent=parts.join(',')||'0';select.append(option);select.value=option.value;root.querySelector('input').value=0;draw();};draw();}
  function spanningCount(n,edges){const trees=[];for(let mask=0;mask<2**edges.length;mask++){if(mask.toString(2).replace(/0/g,'').length!==n-1)continue;const parent=Array.from({length:n},(_,i)=>i);function find(a){while(parent[a]!==a)a=parent[a];return a;}let valid=true;edges.forEach(([a,b],i)=>{if(mask&(1<<i)){a=find(a);b=find(b);if(a===b)valid=false;else parent[a]=b;}});if(valid)trees.push(mask);}return trees;}
  for(const [id,edges,points] of [
    ['spanningtrees',[[0,1],[0,2],[0,3],[1,2],[3,2],[2,4]],[[100,50],[330,65],[220,170],[95,285],[350,290]]],
    ['spantreeexercise',[[0,1],[0,3],[0,4],[1,2],[1,3],[2,3],[3,4]],[[170,280],[390,290],[400,60],[220,100],[75,180]]]
  ]){const trees=spanningCount(5,edges),lab=mount(id,'Select and enumerate spanning trees',`<label>Tree <select>${trees.map((_,i)=>`<option value="${i}">${i+1} of ${trees.length}</option>`).join('')}</select></label><div data-edges></div>`);if(!lab)continue;const {root,svg,status}=lab;let selected=trees[0];edges.forEach(([a,b],i)=>{const label=document.createElement('label');label.style.display='inline-block';const input=document.createElement('input');input.type='checkbox';input.dataset.edge=i;label.append(input,`${a+1}–${b+1}`);root.querySelector('[data-edges]').append(label);input.onchange=()=>{selected^=1<<i;draw();};});function draw(){svg.replaceChildren();edges.forEach(([a,b],i)=>{el(svg,'line',{x1:points[a][0],y1:points[a][1],x2:points[b][0],y2:points[b][1],stroke:selected&(1<<i)?'#2563eb':'#cbd5e1','stroke-width':selected&(1<<i)?5:2});root.querySelector(`[data-edge="${i}"]`).checked=!!(selected&(1<<i));});points.forEach(([x,y],i)=>{el(svg,'circle',{cx:x,cy:y,r:22,fill:'#e2e8f0',stroke:'#475569'});el(svg,'text',{x,y:y+6,'text-anchor':'middle',fill:'#172033'},i+1);});const count=edges.filter((_,i)=>selected&(1<<i)).length,valid=trees.includes(selected);text(svg,450,90,`Selected edges: ${count}; vertices: 5`);text(svg,450,140,`Total spanning trees: ${trees.length}`);status.textContent=valid?'A spanning tree: connected, includes every vertex, and has no cycle. Every pair has a unique path.':'This selection is not a spanning tree. It must be connected and cycle-free; merely selecting four edges is insufficient.';const current=trees.indexOf(selected);if(current>=0)root.querySelector('select').value=String(current);else root.querySelector('select').selectedIndex=-1;}root.querySelector('select').onchange=()=>{selected=trees[+root.querySelector('select').value];draw();};draw();}
  const contraction=mount('threecontractions','Contract the selected edge and preserve edge identities','<label>Contract edge <select><option>2–3</option><option>1–7</option><option>2–5 (one of two parallel edges)</option></select></label><label>Contraction progress <input type="range" min="0" max="100" value="0"></label>');
  if(contraction){const {root,svg,status}=contraction,edges=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,0],[0,5],[1,5],[1,4],[1,4]],points=[[100,260],[270,270],[410,230],[390,80],[265,35],[130,80],[40,165]];function draw(){svg.replaceChildren();const mode=root.querySelector('select').selectedIndex,index=[1,6,9][mode],[a,b]=edges[index],t=+root.querySelector('input').value/100,mid=[(points[a][0]+points[b][0])/2,(points[a][1]+points[b][1])/2],p=points.map(([x,y],i)=>i===a||i===b?[x+(mid[0]-x)*t,y+(mid[1]-y)*t]:[x,y]);edges.forEach(([u,v],i)=>{if(i===index&&t===1)return;const [x,y]=p[u],[tx,ty]=p[v];if(i===10&&mode===2&&t===1)el(svg,'path',{d:`M ${x} ${y} c-65 -85 65 -85 0 0`,fill:'none',stroke:'#c2410c','stroke-width':3});else el(svg,'path',{d:i===10?`M ${x+7} ${y} L ${tx+7} ${ty}`:`M ${x} ${y} L ${tx} ${ty}`,stroke:i===index?'#dc2626':'#64748b','stroke-width':3,fill:'none'});});p.forEach(([x,y],i)=>{if(t===1&&i===b)return;el(svg,'circle',{cx:x,cy:y,r:19,fill:'#bfdbfe',stroke:'#475569'});el(svg,'text',{x,y:y+6,'text-anchor':'middle',fill:'#172033'},t===1&&i===a?'E':i+1);});text(svg,450,100,t===1?'Endpoints merged into E':'Red edge shrinks to one vertex');text(svg,450,150,`Vertices: ${t===1?6:7}`);status.textContent=t===1?'Remove the contracted edge; all other edge identities survive. Parallel edges remain distinct. Contracting one of parallel edges leaves the other as a loop; loops never belong to a spanning tree.':'Move the slider to merge endpoints while the rest of the graph follows them. This uses the original figure’s labeled graph.';}root.querySelectorAll('input,select').forEach(e=>e.oninput=draw);draw();}
  const squareAction=mount('rotate-square','Rotate the square’s edges and diagonals','<label>Clockwise rotation <select><option>0°</option><option>90°</option><option>180°</option><option>270°</option></select></label>');
  if(squareAction){const {root,svg,status}=squareAction;function draw(){svg.replaceChildren();const q=root.querySelector('select').selectedIndex,points=[[90,80],[280,80],[280,270],[90,270]],colors=['#2563eb','#c2410c','#15803d','#9333ea'];for(let i=0;i<4;i++){const a=points[(i+q)%4],b=points[(i+1+q)%4];el(svg,'line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:colors[i],'stroke-width':5});text(svg,(a[0]+b[0])/2+8,(a[1]+b[1])/2-8,'abcd'[i]);}for(let i=0;i<2;i++){const a=points[(i+q)%4],b=points[(i+2+q)%4];el(svg,'line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:i?'#c2410c':'#2563eb','stroke-dasharray':'5 4','stroke-width':2});}points.forEach(([x,y],i)=>{el(svg,'circle',{cx:x,cy:y,r:18,fill:'#e2e8f0',stroke:'#475569'});el(svg,'text',{x,y:y+6,'text-anchor':'middle',fill:'#172033'},(i-q+4)%4+1);});text(svg,390,90,`Vertex map: ${[0,1,2,3].map(i=>i+1+'→'+((i+q)%4+1)).join(', ')}`);text(svg,390,145,`Diagonal 13 → ${q%2?'24':'13'}`);text(svg,390,195,`Diagonal 24 → ${q%2?'13':'24'}`);status.textContent='Rotations act on vertices, edges and diagonals. A half-turn moves every vertex and edge but fixes each diagonal as a set. Fixed objects depend on what the group acts on.';}root.querySelector('select').onchange=draw;draw();}
  const colorOrbit=mount('colored-square','Compare a coloring’s orbit and stabilizer','<label>Coloring <select data-pattern><option>R,R,B,B</option><option>R,B,R,B</option><option>R,R,R,R</option><option>R,R,R,B</option></select></label><label>Symmetry <select data-sym>'+Array.from({length:8},(_,i)=>`<option value="${i}">${i<4?'Rotate '+i*90+'°':'Reflect then rotate '+(i-4)*90+'°'}</option>`).join('')+'</select></label>');
  if(colorOrbit){const {root,svg,status}=colorOrbit;function permute(colors,g){const out=[];for(let i=0;i<4;i++)out[(g<4?i+g:g-4-i+4)%4]=colors[i];return out;}function draw(){svg.replaceChildren();const colors=root.querySelector('[data-pattern]').value.split(','),g=+root.querySelector('[data-sym]').value,changed=permute(colors,g),orbit=new Set(Array.from({length:8},(_,i)=>permute(colors,i).join(''))),fixed=Array.from({length:8},(_,i)=>permute(colors,i).join('')===colors.join('')).filter(Boolean).length,points=[[90,80],[280,80],[280,270],[90,270]];el(svg,'rect',{x:90,y:80,width:190,height:190,fill:'none',stroke:'#64748b'});points.forEach(([x,y],i)=>{el(svg,'circle',{cx:x,cy:y,r:25,fill:changed[i]==='R'?'#fecaca':'#bfdbfe',stroke:'#475569'});el(svg,'text',{x,y:y+6,'text-anchor':'middle',fill:'#172033'},changed[i]);});text(svg,390,90,`Original: ${colors.join(',')}`);text(svg,390,145,`D4 orbit size: ${orbit.size}; stabilizer size: ${fixed}`);text(svg,390,200,`${orbit.size} × ${fixed} = 8 symmetries`);status.textContent=changed.join('')===colors.join('')?'This symmetry fixes the coloring even if individual vertices move.':'This symmetry produces a different coloring in the same orbit.';status.textContent+=' The orbit counts distinct colored arrangements, not the number of transformations.';}root.querySelectorAll('select').forEach(e=>e.onchange=draw);draw();}
  const cubeMotion=mount('cube1','Apply a rotation or reflection to cube vertices','<label>Transformation <select><option>Identity</option><option>Quarter turn about vertical axis</option><option>Half turn about left-right axis</option><option>Reflect top and bottom</option></select></label>');
  if(cubeMotion){const {root,svg,status}=cubeMotion,coords=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];function draw(){svg.replaceChildren();const mode=root.querySelector('select').selectedIndex,transform=([x,y,z])=>mode===1?[-y,x,z]:mode===2?[x,-y,-z]:mode===3?[x,y,-z]:[x,y,z],map=coords.map(p=>coords.findIndex(q=>q.every((v,i)=>v===transform(p)[i]))+1),project=([x,y,z])=>[220+80*x+35*y,175-65*z-25*y];for(let i=0;i<8;i++)for(let j=i+1;j<8;j++)if(coords[i].filter((v,k)=>v!==coords[j][k]).length===1){const a=project(coords[i]),b=project(coords[j]);el(svg,'line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:'#94a3b8','stroke-width':2});}coords.forEach((p,i)=>{const [x,y]=project(p),vertex=map.indexOf(i+1)+1;el(svg,'circle',{cx:x,cy:y,r:17,fill:'#bfdbfe',stroke:'#475569'});el(svg,'text',{x,y:y+5,'text-anchor':'middle',fill:'#172033'},vertex);});text(svg,400,80,'Original vertex → destination');for(let i=0;i<4;i++)text(svg,400,125+i*45,`${i+1}→${map[i]}       ${i+5}→${map[i+4]}`);status.textContent=mode===3?'Reflection preserves distances but reverses orientation; this top-bottom swap is not a rigid rotation in three-dimensional space.':'This rigid rotation preserves adjacency, distances and orientation. Vertex labels follow the original figure; positions stay fixed as occupants move.';}root.querySelector('select').onchange=draw;draw();}

  // 7: Hexagonal Computer Network (Fig 1.0.4)
  const hexNetLab1 = mount(
    'hexagonalnetwork',
    'Assign 6 computers to network under 48 graph automorphisms',
    '<label>Assignment orbit <select data-orbit><option value="0">Orbit 1: Identity order [C1, C2, C3, C4, C5, C6]</option><option value="1">Orbit 2: Transposition [C2, C1, C3, C4, C5, C6]</option><option value="2">Orbit 3: Non-adjacent swap [C1, C3, C2, C4, C5, C6]</option></select></label><label>Automorphism symmetry <select data-sym><option value="0">Identity (0°)</option><option value="1">Rotate 60°</option><option value="2">Rotate 120°</option><option value="3">Rotate 180°</option><option value="4">Rotate 240°</option><option value="5">Rotate 300°</option><option value="6">Horizontal reflection</option><option value="7">Antipodal pair swap (1↔4)</option></select></label><label><input data-comp type="checkbox"> Highlight complement non-edges (disconnected pairs)</label>'
  );
  if (hexNetLab1) {
    const { root, svg, status } = hexNetLab1;
    const orbitSel = root.querySelector('[data-orbit]');
    const symSel = root.querySelector('[data-sym]');
    const compCheck = root.querySelector('[data-comp]');

    const R = 105, cX = 200, cY = 180;
    const origPoints = Array.from({ length: 6 }, (_, i) => {
      const ang = (Math.PI / 3) * i - Math.PI / 2;
      return [cX + R * Math.cos(ang), cY + R * Math.sin(ang)];
    });

    const allEdges = [];
    for (let i = 0; i < 6; i++) {
      for (let j = i + 1; j < 6; j++) {
        if (Math.abs(i - j) !== 3) allEdges.push([i, j]);
      }
    }
    const nonEdges = [[0, 3], [1, 4], [2, 5]];

    const orbitBases = [
      [1, 2, 3, 4, 5, 6],
      [2, 1, 3, 4, 5, 6],
      [1, 3, 2, 4, 5, 6]
    ];

    const symPerms = [
      [0, 1, 2, 3, 4, 5],
      [1, 2, 3, 4, 5, 0],
      [2, 3, 4, 5, 0, 1],
      [3, 4, 5, 0, 1, 2],
      [4, 5, 0, 1, 2, 3],
      [5, 0, 1, 2, 3, 4],
      [0, 5, 4, 3, 2, 1],
      [3, 1, 2, 0, 4, 5]
    ];

    function draw() {
      svg.replaceChildren();
      const orbitIdx = +orbitSel.value;
      const symIdx = +symSel.value;
      const showComp = compCheck.checked;

      const baseAssign = orbitBases[orbitIdx];
      const perm = symPerms[symIdx];

      const assigned = Array(6);
      for (let i = 0; i < 6; i++) {
        assigned[perm[i]] = baseAssign[i];
      }

      if (!showComp) {
        allEdges.forEach(([u, v]) => {
          const [x1, y1] = origPoints[u], [x2, y2] = origPoints[v];
          el(svg, 'line', { x1, y1, x2, y2, stroke: '#3b82f6', 'stroke-width': 2.5, opacity: 0.85 });
        });
      } else {
        allEdges.forEach(([u, v]) => {
          const [x1, y1] = origPoints[u], [x2, y2] = origPoints[v];
          el(svg, 'line', { x1, y1, x2, y2, stroke: '#cbd5e1', 'stroke-width': 1.5, 'stroke-dasharray': '3 3' });
        });
        nonEdges.forEach(([u, v]) => {
          const [x1, y1] = origPoints[u], [x2, y2] = origPoints[v];
          el(svg, 'line', { x1, y1, x2, y2, stroke: '#dc2626', 'stroke-width': 3.5, 'stroke-dasharray': '6 4' });
        });
      }

      origPoints.forEach(([x, y], i) => {
        const compId = assigned[i];
        el(svg, 'circle', { cx: x, cy: y, r: 22, fill: '#eff6ff', stroke: '#1d4ed8', 'stroke-width': 2 });
        el(svg, 'text', { x, y: y + 5, 'text-anchor': 'middle', fill: '#1e3a8a', 'font-weight': 'bold', 'font-size': 13 }, `C${compId}`);
        const ang = (Math.PI / 3) * i - Math.PI / 2;
        const lx = cX + (R + 32) * Math.cos(ang);
        const ly = cY + (R + 32) * Math.sin(ang) + 4;
        el(svg, 'text', { x: lx, y: ly, 'text-anchor': 'middle', fill: '#64748b', 'font-size': 11 }, `node ${i + 1}`);
      });

      el(svg, 'rect', { x: 400, y: 35, width: 380, height: 285, rx: 8, fill: '#f8fafc', stroke: '#cbd5e1' });
      el(svg, 'text', { x: 420, y: 65, fill: '#1e293b', 'font-weight': 'bold', 'font-size': 15 }, 'Network Automorphism Counting');
      el(svg, 'text', { x: 420, y: 95, fill: '#334155', 'font-size': 13 }, 'Total 1-to-1 computer assignments: 6! = 720');
      el(svg, 'text', { x: 420, y: 122, fill: '#2563eb', 'font-weight': 'bold', 'font-size': 13 }, '|Aut(G)| = 48 symmetries (wreath product S₂ ≀ S₃)');
      el(svg, 'text', { x: 420, y: 152, fill: '#16a34a', 'font-weight': 'bold', 'font-size': 14 }, 'Distinct Assignments = 720 / 48 = 15 orbits');

      el(svg, 'line', { x1: 420, y1: 170, x2: 760, y2: 170, stroke: '#e2e8f0', 'stroke-width': 1 });

      el(svg, 'text', { x: 420, y: 195, fill: '#475569', 'font-size': 12 }, 'Structural Invariant:');
      el(svg, 'text', { x: 420, y: 218, fill: '#334155', 'font-size': 12 }, 'Two computers communicate ⟺ they are NOT antipodal.');
      el(svg, 'text', { x: 420, y: 240, fill: '#334155', 'font-size': 12 }, 'Complement graph G consists of 3 disjoint edges:');
      const nonCommPairs = nonEdges.map(([u, v]) => `(C${assigned[u]}, C${assigned[v]})`).join(', ');
      el(svg, 'text', { x: 420, y: 265, fill: '#dc2626', 'font-weight': 'bold', 'font-size': 12 }, `Non-communicating: ${nonCommPairs}`);
      el(svg, 'text', { x: 420, y: 295, fill: '#64748b', 'font-size': 11 }, 'Ways to partition 6 items into 3 pairs: 15 × 6 × 1 / 3! = 15');

      status.textContent = `Assignment orbit ${orbitIdx + 1}: ${assigned.map((c, i) => `node ${i + 1}→C${c}`).join(', ')}. Non-communicating pairs: ${nonCommPairs}. |Aut(G)| = 48, yielding 720 / 48 = 15 structurally distinct network assignments.`;
    }

    orbitSel.onchange = draw;
    symSel.onchange = draw;
    compCheck.onchange = draw;
    draw();
  }

  // 8: Alkane Tree Invariant & Butane Isomers (Fig 2.0.8)
  const butaneLab = mount(
    'butane',
    'Alkane hydrocarbon tree invariant and butane isomers',
    '<label>Alkane carbons (n) <select data-n><option value="1">Methane (n = 1)</option><option value="2">Ethane (n = 2)</option><option value="3">Propane (n = 3)</option><option value="4" selected>Butane (n = 4)</option><option value="5">Pentane (n = 5)</option></select></label><label>Isomer <select data-iso><option value="0">Normal Butane (n-butane, unbranched P₄)</option><option value="1">Isobutane (2-methylpropane, branched K₁,₃)</option></select></label><label><input data-showproof type="checkbox" checked> Show tree handshaking derivation</label>'
  );
  if (butaneLab) {
    const { root, svg, status } = butaneLab;
    const nSel = root.querySelector('[data-n]');
    const isoSel = root.querySelector('[data-iso]');
    const proofCheck = root.querySelector('[data-showproof]');

    function updateIsomers() {
      const n = +nSel.value;
      isoSel.replaceChildren();
      if (n === 1) {
        isoSel.append(new Option('Methane (CH₄)', '0'));
      } else if (n === 2) {
        isoSel.append(new Option('Ethane (C₂H₆)', '0'));
      } else if (n === 3) {
        isoSel.append(new Option('Propane (C₃H₈)', '0'));
      } else if (n === 4) {
        isoSel.append(new Option('Normal Butane (n-butane, unbranched P₄)', '0'));
        isoSel.append(new Option('Isobutane (2-methylpropane, branched K₁,₃)', '1'));
      } else if (n === 5) {
        isoSel.append(new Option('n-pentane (linear chain P₅)', '0'));
        isoSel.append(new Option('Isopentane (2-methylbutane)', '1'));
        isoSel.append(new Option('Neopentane (2,2-dimethylpropane, star K₁,₄)', '2'));
      }
    }

    nSel.onchange = () => {
      updateIsomers();
      draw();
    };
    isoSel.onchange = draw;
    proofCheck.onchange = draw;

    function draw() {
      svg.replaceChildren();
      const n = +nSel.value;
      const isoIdx = +isoSel.value;
      const h = 2 * n + 2;
      const totalV = n + h;
      const totalE = totalV - 1;

      let cNodes = [];
      let cBonds = [];
      if (n === 1) {
        cNodes = [{ x: 190, y: 160 }];
      } else if (n === 2) {
        cNodes = [{ x: 140, y: 160 }, { x: 240, y: 160 }];
        cBonds = [[0, 1]];
      } else if (n === 3) {
        cNodes = [{ x: 100, y: 160 }, { x: 190, y: 160 }, { x: 280, y: 160 }];
        cBonds = [[0, 1], [1, 2]];
      } else if (n === 4) {
        if (isoIdx === 0) {
          cNodes = [{ x: 70, y: 160 }, { x: 150, y: 160 }, { x: 230, y: 160 }, { x: 310, y: 160 }];
          cBonds = [[0, 1], [1, 2], [2, 3]];
        } else {
          cNodes = [{ x: 190, y: 160 }, { x: 100, y: 160 }, { x: 280, y: 160 }, { x: 190, y: 80 }];
          cBonds = [[0, 1], [0, 2], [0, 3]];
        }
      } else if (n === 5) {
        if (isoIdx === 0) {
          cNodes = [{ x: 60, y: 160 }, { x: 125, y: 160 }, { x: 190, y: 160 }, { x: 255, y: 160 }, { x: 320, y: 160 }];
          cBonds = [[0, 1], [1, 2], [2, 3], [3, 4]];
        } else if (isoIdx === 1) {
          cNodes = [{ x: 70, y: 160 }, { x: 150, y: 160 }, { x: 230, y: 160 }, { x: 310, y: 160 }, { x: 150, y: 80 }];
          cBonds = [[0, 1], [1, 2], [2, 3], [1, 4]];
        } else {
          cNodes = [{ x: 190, y: 160 }, { x: 100, y: 160 }, { x: 280, y: 160 }, { x: 190, y: 70 }, { x: 190, y: 250 }];
          cBonds = [[0, 1], [0, 2], [0, 3], [0, 4]];
        }
      }

      const hNodes = [];
      const hBonds = [];
      cNodes.forEach((c, cIdx) => {
        const attachedCBonds = cBonds.filter(([u, v]) => u === cIdx || v === cIdx);
        const neededH = 4 - attachedCBonds.length;
        const offsets = [];
        const hasLeft = attachedCBonds.some(([u, v]) => (u === cIdx ? cNodes[v].x < c.x : cNodes[u].x < c.x));
        const hasRight = attachedCBonds.some(([u, v]) => (u === cIdx ? cNodes[v].x > c.x : cNodes[u].x > c.x));
        const hasUp = attachedCBonds.some(([u, v]) => (u === cIdx ? cNodes[v].y < c.y : cNodes[u].y < c.y));
        const hasDown = attachedCBonds.some(([u, v]) => (u === cIdx ? cNodes[v].y > c.y : cNodes[u].y > c.y));

        if (!hasUp && offsets.length < neededH) offsets.push([0, -50]);
        if (!hasDown && offsets.length < neededH) offsets.push([0, 50]);
        if (!hasLeft && offsets.length < neededH) offsets.push([-50, 0]);
        if (!hasRight && offsets.length < neededH) offsets.push([50, 0]);

        offsets.forEach(([dx, dy]) => {
          const hIdx = hNodes.length;
          hNodes.push({ x: c.x + dx, y: c.y + dy });
          hBonds.push([cIdx, hIdx]);
        });
      });

      hBonds.forEach(([cIdx, hIdx]) => {
        el(svg, 'line', { x1: cNodes[cIdx].x, y1: cNodes[cIdx].y, x2: hNodes[hIdx].x, y2: hNodes[hIdx].y, stroke: '#94a3b8', 'stroke-width': 2 });
      });

      cBonds.forEach(([u, v]) => {
        el(svg, 'line', { x1: cNodes[u].x, y1: cNodes[u].y, x2: cNodes[v].x, y2: cNodes[v].y, stroke: '#1e3a8a', 'stroke-width': 3.5 });
      });

      hNodes.forEach((hPt) => {
        el(svg, 'circle', { cx: hPt.x, cy: hPt.y, r: 12, fill: '#f8fafc', stroke: '#64748b', 'stroke-width': 1.5 });
        el(svg, 'text', { x: hPt.x, y: hPt.y + 4, 'text-anchor': 'middle', fill: '#334155', 'font-size': 11, 'font-weight': 'bold' }, 'H');
      });

      cNodes.forEach((cPt) => {
        el(svg, 'circle', { cx: cPt.x, cy: cPt.y, r: 16, fill: '#1e3a8a', stroke: '#172554', 'stroke-width': 2 });
        el(svg, 'text', { x: cPt.x, y: cPt.y + 4, 'text-anchor': 'middle', fill: '#ffffff', 'font-size': 12, 'font-weight': 'bold' }, 'C');
      });

      el(svg, 'rect', { x: 395, y: 30, width: 390, height: 295, rx: 8, fill: '#f8fafc', stroke: '#cbd5e1' });
      el(svg, 'text', { x: 415, y: 60, fill: '#1e293b', 'font-weight': 'bold', 'font-size': 15 }, `Alkane C${n}H${h} Tree Handshaking Invariant`);

      el(svg, 'text', { x: 415, y: 90, fill: '#334155', 'font-size': 13 }, `1. Vertices: |V| = n (C) + h (H) = ${n} + ${h} = ${totalV}`);
      el(svg, 'text', { x: 415, y: 115, fill: '#334155', 'font-size': 13 }, `2. Tree property (acyclic connected): |E| = |V| - 1 = ${totalE}`);
      el(svg, 'text', { x: 415, y: 145, fill: '#2563eb', 'font-weight': 'bold', 'font-size': 13 }, '3. Degree Sum Lemma: ∑ deg(v) = 2|E|');
      el(svg, 'text', { x: 430, y: 170, fill: '#1e40af', 'font-size': 12 }, `4·n + 1·h = 2(n + h - 1) = 2n + 2h - 2`);
      el(svg, 'text', { x: 430, y: 195, fill: '#16a34a', 'font-weight': 'bold', 'font-size': 14 }, `⟹ h = 2n + 2  (here h = 2·${n} + 2 = ${h})`);

      el(svg, 'line', { x1: 415, y1: 215, x2: 765, y2: 215, stroke: '#e2e8f0', 'stroke-width': 1 });

      el(svg, 'text', { x: 415, y: 240, fill: '#0f172a', 'font-weight': 'bold', 'font-size': 13 }, `Isomerism in C₄H₁₀ (Butane):`);
      el(svg, 'text', { x: 415, y: 265, fill: '#475569', 'font-size': 12 }, n === 4 ? (isoIdx === 0 ? 'n-butane: Carbon skeleton is the path tree P₄ (degrees 1,2,2,1).' : 'isobutane: Carbon skeleton is the star tree K₁,₃ (degrees 3,1,1,1).') : `Current alkane has formula C${n}H${h}. For n ≥ 4, multiple non-isomorphic carbon trees exist.`);
      el(svg, 'text', { x: 415, y: 292, fill: '#2563eb', 'font-size': 11 }, 'Chemical graph invariant: Both isomers share exact same formula C₄H₁₀.');

      status.textContent = `Alkane C${n}H${h}: ${n} carbon atoms (deg 4) and ${h} hydrogen atoms (deg 1). Tree degree sum 4n + h = 2(n + h - 1) proves h = 2n + 2. Carbon skeleton tree isomorphism distinguishes chemical isomers.`;
    }

    draw();
  }

  // 9: Graph on 6 Vertices: Chromatic Polynomial & 48 Automorphisms (Fig 6.2.4)
  const starHexLab = mount(
    'starhexagon',
    'Proper 4-colorings of 6-vertex graph under 48 automorphisms',
    '<label>Coloring preset <select data-preset><option value="3col">Proper 3-Coloring (pairs (1,4), (2,5), (3,6) monochromatic)</option><option value="4col">Proper 4-Coloring (2 pairs monochromatic; 1 pair split)</option><option value="invalid">Improper Coloring (conflict on edge 1-2)</option></select></label><label>Automorphism symmetry <select data-sym><option value="0">Identity (0°)</option><option value="1">Rotate 60°</option><option value="2">Rotate 120°</option><option value="3">Rotate 180°</option><option value="4">Flip horizontal</option><option value="5">Antipodal swap (1↔4)</option></select></label>'
  );
  if (starHexLab) {
    const { root, svg, status } = starHexLab;
    const presetSel = root.querySelector('[data-preset]');
    const symSel = root.querySelector('[data-sym]');

    const R = 105, cX = 200, cY = 180;
    const origPoints = Array.from({ length: 6 }, (_, i) => {
      const ang = (Math.PI / 3) * i - Math.PI / 2;
      return [cX + R * Math.cos(ang), cY + R * Math.sin(ang)];
    });

    const edges = [];
    for (let i = 0; i < 6; i++) {
      for (let j = i + 1; j < 6; j++) {
        if (Math.abs(i - j) !== 3) edges.push([i, j]);
      }
    }

    const colorMap = {
      R: { fill: '#fee2e2', stroke: '#dc2626', text: '#991b1b', name: 'Red' },
      B: { fill: '#dbeafe', stroke: '#2563eb', text: '#1e40af', name: 'Blue' },
      G: { fill: '#dcfce7', stroke: '#16a34a', text: '#15803d', name: 'Green' },
      A: { fill: '#fef3c7', stroke: '#d97706', text: '#92400e', name: 'Amber' }
    };

    const presets = {
      '3col': ['R', 'B', 'G', 'R', 'B', 'G'],
      '4col': ['R', 'B', 'G', 'R', 'B', 'A'],
      'invalid': ['R', 'R', 'B', 'G', 'A', 'B']
    };

    const symPerms = [
      [0, 1, 2, 3, 4, 5],
      [1, 2, 3, 4, 5, 0],
      [2, 3, 4, 5, 0, 1],
      [3, 4, 5, 0, 1, 2],
      [0, 5, 4, 3, 2, 1],
      [3, 1, 2, 0, 4, 5]
    ];

    function draw() {
      svg.replaceChildren();
      const pKey = presetSel.value;
      const sIdx = +symSel.value;
      const baseColors = presets[pKey];
      const perm = symPerms[sIdx];

      const currentColors = Array(6);
      for (let i = 0; i < 6; i++) {
        currentColors[perm[i]] = baseColors[i];
      }

      const conflicts = [];
      edges.forEach(([u, v]) => {
        if (currentColors[u] === currentColors[v]) conflicts.push([u, v]);
      });

      edges.forEach(([u, v]) => {
        const isConf = conflicts.some(([cu, cv]) => (cu === u && cv === v) || (cu === v && cv === u));
        const [x1, y1] = origPoints[u], [x2, y2] = origPoints[v];
        el(svg, 'line', {
          x1, y1, x2, y2,
          stroke: isConf ? '#dc2626' : '#94a3b8',
          'stroke-width': isConf ? 4 : 2,
          'stroke-dasharray': isConf ? '6 3' : 'none'
        });
      });

      origPoints.forEach(([x, y], i) => {
        const cKey = currentColors[i];
        const conf = conflicts.some(([cu, cv]) => cu === i || cv === i);
        const meta = colorMap[cKey];
        el(svg, 'circle', {
          cx: x, cy: y, r: 22,
          fill: meta.fill,
          stroke: conf ? '#dc2626' : meta.stroke,
          'stroke-width': conf ? 3.5 : 2.5
        });
        el(svg, 'text', { x, y: y + 5, 'text-anchor': 'middle', fill: meta.text, 'font-weight': 'bold', 'font-size': 13 }, `${i + 1}:${cKey}`);
      });

      el(svg, 'rect', { x: 400, y: 35, width: 380, height: 285, rx: 8, fill: '#f8fafc', stroke: '#cbd5e1' });
      el(svg, 'text', { x: 420, y: 65, fill: '#1e293b', 'font-weight': 'bold', 'font-size': 15 }, 'Proper Colorings under Automorphisms');

      if (conflicts.length > 0) {
        el(svg, 'rect', { x: 420, y: 80, width: 340, height: 42, rx: 6, fill: '#fee2e2', stroke: '#ef4444' });
        el(svg, 'text', { x: 430, y: 106, fill: '#991b1b', 'font-weight': 'bold', 'font-size': 12 }, `INVALID: Edge (${conflicts[0][0] + 1}-${conflicts[0][1] + 1}) connects identical colors!`);
      } else {
        el(svg, 'rect', { x: 420, y: 80, width: 340, height: 42, rx: 6, fill: '#dcfce7', stroke: '#22c55e' });
        const distinctCols = new Set(currentColors).size;
        el(svg, 'text', { x: 430, y: 106, fill: '#14532d', 'font-weight': 'bold', 'font-size': 12 }, `VALID PROPER COLORING using ${distinctCols} colors`);
      }

      el(svg, 'text', { x: 420, y: 148, fill: '#334155', 'font-size': 12 }, 'Antipodal Invariant: Independent Set Size α(G) = 2');
      el(svg, 'text', { x: 420, y: 170, fill: '#64748b', 'font-size': 12 }, 'Non-edges are ONLY the 3 antipodal pairs {1,4}, {2,5}, {3,6}.');
      el(svg, 'text', { x: 420, y: 192, fill: '#64748b', 'font-size': 12 }, 'Any two vertices sharing a color MUST be an antipodal pair.');

      el(svg, 'line', { x1: 420, y1: 208, x2: 760, y2: 208, stroke: '#e2e8f0', 'stroke-width': 1 });

      el(svg, 'text', { x: 420, y: 230, fill: '#1e40af', 'font-weight': 'bold', 'font-size': 13 }, 'Pólya / Burnside Count with 4 Colors:');
      el(svg, 'text', { x: 420, y: 252, fill: '#334155', 'font-size': 12 }, '• 3-Color Orbit (partition 2+2+2): 24 labeled colorings (1 orbit)');
      el(svg, 'text', { x: 420, y: 272, fill: '#334155', 'font-size': 12 }, '• 4-Color Orbit (partition 2+2+1+1): 72 labeled colorings (1 orbit)');
      el(svg, 'text', { x: 420, y: 295, fill: '#16a34a', 'font-weight': 'bold', 'font-size': 13 }, 'Total 96 proper colorings reduce to EXACTLY 2 orbits!');

      status.textContent = conflicts.length > 0 ?
        `Improper coloring: adjacent vertices ${conflicts.map(([u, v]) => `(${u + 1}, ${v + 1})`).join(', ')} share the same color.` :
        `Proper coloring under symmetry ${sIdx}: vertices colored [${currentColors.join(', ')}]. Under the 48 automorphisms, all 96 proper 4-colorings fall into exactly 2 orbits.`;
    }

    presetSel.onchange = draw;
    symSel.onchange = draw;
    draw();
  }

  // 10: Butyl Alcohol Isomers via Pólya Radical Substitution (Fig 6.3.1)
  const butylLab = mount(
    'butyl-alcohol-isomers',
    'Pólya substitution: Butyl alcohol isomers from butane',
    '<label>Butane skeleton <select data-skel><option value="nbutane">Normal Butane (n-butane: linear C4)</option><option value="isobutane">Isobutane (2-methylpropane: branched C4)</option></select></label><label>Substitute -OH position <select data-sub></select></label><label><input data-orbits type="checkbox" checked> Highlight symmetry orbits of hydrogen positions</label>'
  );
  if (butylLab) {
    const { root, svg, status } = butylLab;
    const skelSel = root.querySelector('[data-skel]');
    const subSel = root.querySelector('[data-sub]');
    const orbitsCheck = root.querySelector('[data-orbits]');

    function updateSubOptions() {
      const skel = skelSel.value;
      subSel.replaceChildren();
      if (skel === 'nbutane') {
        subSel.append(new Option('End Carbon C1 (yields 1-butanol / butan-1-ol)', 'c1_h'));
        subSel.append(new Option('Middle Carbon C2 (yields 2-butanol / butan-2-ol)', 'c2_h'));
        subSel.append(new Option('Middle Carbon C3 (equivalent to C2 by symmetry)', 'c3_h'));
        subSel.append(new Option('End Carbon C4 (equivalent to C1 by symmetry)', 'c4_h'));
      } else {
        subSel.append(new Option('Primary Methyl Carbon C1 (yields isobutanol / 2-methylpropan-1-ol)', 'c1_h'));
        subSel.append(new Option('Tertiary Central Carbon C2 (yields tert-butanol / 2-methylpropan-2-ol)', 'c2_h'));
        subSel.append(new Option('Primary Methyl Carbon C3 (equivalent to C1 by symmetry)', 'c3_h'));
        subSel.append(new Option('Primary Methyl Carbon C4 (equivalent to C1 by symmetry)', 'c4_h'));
      }
    }

    skelSel.onchange = () => {
      updateSubOptions();
      draw();
    };
    subSel.onchange = draw;
    orbitsCheck.onchange = draw;
    updateSubOptions();

    function draw() {
      svg.replaceChildren();
      const skel = skelSel.value;
      const subVal = subSel.value;
      const showOrbits = orbitsCheck.checked;

      let cNodes = [];
      let cBonds = [];
      let hSites = [];
      let isomerName = '';
      let iupacDesc = '';
      let orbitSummary = '';

      if (skel === 'nbutane') {
        cNodes = [{ x: 80, y: 170 }, { x: 160, y: 170 }, { x: 240, y: 170 }, { x: 320, y: 170 }];
        cBonds = [[0, 1], [1, 2], [2, 3]];

        hSites = [
          { x: 35, y: 170, cIdx: 0, orbitId: 0, id: 'c1_h' },
          { x: 80, y: 115, cIdx: 0, orbitId: 0, id: 'c1_h' },
          { x: 80, y: 225, cIdx: 0, orbitId: 0, id: 'c1_h' },
          { x: 160, y: 115, cIdx: 1, orbitId: 1, id: 'c2_h' },
          { x: 160, y: 225, cIdx: 1, orbitId: 1, id: 'c2_h' },
          { x: 240, y: 115, cIdx: 2, orbitId: 1, id: 'c3_h' },
          { x: 240, y: 225, cIdx: 2, orbitId: 1, id: 'c3_h' },
          { x: 320, y: 115, cIdx: 3, orbitId: 0, id: 'c4_h' },
          { x: 320, y: 225, cIdx: 3, orbitId: 0, id: 'c4_h' },
          { x: 365, y: 170, cIdx: 3, orbitId: 0, id: 'c4_h' }
        ];

        if (subVal === 'c1_h' || subVal === 'c4_h') {
          isomerName = '1-butanol (butan-1-ol)';
          iupacDesc = 'Primary alcohol: -OH substituted on an end carbon (C1 or C4).';
        } else {
          isomerName = '2-butanol (butan-2-ol)';
          iupacDesc = 'Secondary alcohol: -OH substituted on a middle carbon (C2 or C3).';
        }
        orbitSummary = 'n-butane H sites partition into 2 orbits under C₂ₕ symmetry: 6 end H\'s and 4 middle H\'s.';
      } else {
        cNodes = [{ x: 200, y: 170 }, { x: 110, y: 170 }, { x: 290, y: 170 }, { x: 200, y: 90 }];
        cBonds = [[0, 1], [0, 2], [0, 3]];

        hSites = [
          { x: 200, y: 230, cIdx: 0, orbitId: 1, id: 'c2_h' },
          { x: 65, y: 170, cIdx: 1, orbitId: 0, id: 'c1_h' },
          { x: 110, y: 120, cIdx: 1, orbitId: 0, id: 'c1_h' },
          { x: 110, y: 220, cIdx: 1, orbitId: 0, id: 'c1_h' },
          { x: 335, y: 170, cIdx: 2, orbitId: 0, id: 'c3_h' },
          { x: 290, y: 120, cIdx: 2, orbitId: 0, id: 'c3_h' },
          { x: 290, y: 220, cIdx: 2, orbitId: 0, id: 'c3_h' },
          { x: 200, y: 40, cIdx: 3, orbitId: 0, id: 'c4_h' },
          { x: 155, y: 90, cIdx: 3, orbitId: 0, id: 'c4_h' },
          { x: 245, y: 90, cIdx: 3, orbitId: 0, id: 'c4_h' }
        ];

        if (subVal === 'c2_h') {
          isomerName = 'tert-butanol (2-methylpropan-2-ol)';
          iupacDesc = 'Tertiary alcohol: -OH substituted on the central carbon (C2).';
        } else {
          isomerName = 'isobutanol (2-methylpropan-1-ol)';
          iupacDesc = 'Primary alcohol: -OH substituted on any of the 3 methyl groups.';
        }
        orbitSummary = 'Isobutane H sites partition into 2 orbits under C₃ᵥ symmetry: 9 methyl H\'s and 1 central tertiary H.';
      }

      const subIdx = hSites.findIndex(s => s.id === subVal);
      const activeOrbit = hSites[subIdx].orbitId;

      hSites.forEach((site, i) => {
        const c = cNodes[site.cIdx];
        el(svg, 'line', { x1: c.x, y1: c.y, x2: site.x, y2: site.y, stroke: i === subIdx ? '#059669' : '#94a3b8', 'stroke-width': i === subIdx ? 3 : 2 });
      });

      cBonds.forEach(([u, v]) => {
        el(svg, 'line', { x1: cNodes[u].x, y1: cNodes[u].y, x2: cNodes[v].x, y2: cNodes[v].y, stroke: '#1e3a8a', 'stroke-width': 3.5 });
      });

      hSites.forEach((site, i) => {
        const isSub = (i === subIdx);
        const inOrbit = showOrbits && (site.orbitId === activeOrbit);

        if (isSub) {
          el(svg, 'circle', { cx: site.x, cy: site.y, r: 17, fill: '#10b981', stroke: '#047857', 'stroke-width': 2.5 });
          el(svg, 'text', { x: site.x, y: site.y + 4, 'text-anchor': 'middle', fill: '#ffffff', 'font-size': 11, 'font-weight': 'bold' }, 'OH');
        } else {
          const orbitCol = site.orbitId === 0 ? '#3b82f6' : '#f59e0b';
          el(svg, 'circle', {
            cx: site.x, cy: site.y, r: 13,
            fill: inOrbit ? '#eff6ff' : '#f8fafc',
            stroke: inOrbit ? orbitCol : '#64748b',
            'stroke-width': inOrbit ? 2.5 : 1.5,
            'stroke-dasharray': inOrbit ? '3 2' : 'none'
          });
          el(svg, 'text', { x: site.x, y: site.y + 4, 'text-anchor': 'middle', fill: inOrbit ? orbitCol : '#334155', 'font-size': 11, 'font-weight': 'bold' }, 'H');
        }
      });

      cNodes.forEach((c) => {
        el(svg, 'circle', { cx: c.x, cy: c.y, r: 16, fill: '#1e3a8a', stroke: '#172554', 'stroke-width': 2 });
        el(svg, 'text', { x: c.x, y: c.y + 4, 'text-anchor': 'middle', fill: '#ffffff', 'font-size': 12, 'font-weight': 'bold' }, 'C');
      });

      el(svg, 'rect', { x: 400, y: 30, width: 385, height: 295, rx: 8, fill: '#f8fafc', stroke: '#cbd5e1' });
      el(svg, 'text', { x: 420, y: 60, fill: '#1e293b', 'font-weight': 'bold', 'font-size': 15 }, 'Pólya Radical Substitution');

      el(svg, 'rect', { x: 420, y: 75, width: 345, height: 42, rx: 6, fill: '#ecfdf5', stroke: '#10b981' });
      el(svg, 'text', { x: 430, y: 102, fill: '#065f46', 'font-weight': 'bold', 'font-size': 13 }, isomerName);

      el(svg, 'text', { x: 420, y: 145, fill: '#334155', 'font-size': 12 }, iupacDesc);
      el(svg, 'text', { x: 420, y: 175, fill: '#1e40af', 'font-weight': 'bold', 'font-size': 13 }, 'Mathematical Invariant (Pólya\'s Theorem):');
      el(svg, 'text', { x: 420, y: 198, fill: '#475569', 'font-size': 12 }, 'Group G acts on the set S of 10 hydrogen positions.');
      el(svg, 'text', { x: 420, y: 220, fill: '#475569', 'font-size': 12 }, 'Replacing 1 H with -OH radical gives distinct isomers');
      el(svg, 'text', { x: 420, y: 242, fill: '#16a34a', 'font-weight': 'bold', 'font-size': 13 }, '⟺ distinct orbits of H sites under group action G.');

      el(svg, 'line', { x1: 420, y1: 258, x2: 765, y2: 258, stroke: '#e2e8f0', 'stroke-width': 1 });
      el(svg, 'text', { x: 420, y: 280, fill: '#334155', 'font-size': 12 }, orbitSummary);
      el(svg, 'text', { x: 420, y: 305, fill: '#64748b', 'font-size': 11 }, 'Across both skeletons, there are exactly 4 butyl alcohol isomers.');

      status.textContent = `${isomerName}: ${iupacDesc} By Pólya\'s theorem, the number of distinct isomers under radical substitution equals the number of orbits of hydrogen positions under molecular symmetries (${orbitSummary}).`;
    }

    draw();
  }

  // 11: Pólya-Redfield Cycle Index Enumeration for Computer Networks (Fig 6.3.2)
  const hexNetLab2 = mount(
    'HexNet',
    'Pólya-Redfield cycle index enumeration for computer networks',
    '<label>Computer types (k) <select data-k><option value="1">k = 1: 1 computer type (1 orbit)</option><option value="2">k = 2: 2 types: Server, Client (10 orbits)</option><option value="3" selected>k = 3: 3 types: Server, Workstation, Storage (56 orbits)</option><option value="4">k = 4: 4 types: Server, Workstation, Storage, Gateway (220 orbits)</option></select></label><label>Preset configuration <select data-cfg><option value="uniform">All 6 identical</option><option value="antipodal">3 Antipodal pairs (2 S, 2 W, 2 D)</option><option value="chords">Monochromatic triangle (3 S, 3 W)</option></select></label><label>Symmetry action <select data-sym><option value="0">Identity (0°)</option><option value="1">Rotate 60°</option><option value="2">Rotate 120°</option><option value="3">Rotate 180°</option><option value="4">Flip</option></select></label>'
  );
  if (hexNetLab2) {
    const { root, svg, status } = hexNetLab2;
    const kSel = root.querySelector('[data-k]');
    const cfgSel = root.querySelector('[data-cfg]');
    const symSel = root.querySelector('[data-sym]');

    const R = 105, cX = 200, cY = 180;
    const origPoints = Array.from({ length: 6 }, (_, i) => {
      const ang = (Math.PI / 3) * i - Math.PI / 2;
      return [cX + R * Math.cos(ang), cY + R * Math.sin(ang)];
    });

    const edges = [];
    for (let i = 0; i < 6; i++) {
      for (let j = i + 1; j < 6; j++) {
        if (Math.abs(i - j) !== 3) edges.push([i, j]);
      }
    }

    const compTypes = [
      { key: 'S', name: 'Server', fill: '#dbeafe', stroke: '#2563eb', text: '#1e40af' },
      { key: 'W', name: 'Workstation', fill: '#dcfce7', stroke: '#16a34a', text: '#15803d' },
      { key: 'D', name: 'Storage', fill: '#fef3c7', stroke: '#d97706', text: '#92400e' },
      { key: 'G', name: 'Gateway', fill: '#f3e8ff', stroke: '#9333ea', text: '#6b21a8' }
    ];

    const presets = {
      uniform: [0, 0, 0, 0, 0, 0],
      antipodal: [0, 1, 2, 0, 1, 2],
      chords: [0, 0, 0, 1, 1, 1]
    };

    const symPerms = [
      [0, 1, 2, 3, 4, 5],
      [1, 2, 3, 4, 5, 0],
      [2, 3, 4, 5, 0, 1],
      [3, 4, 5, 0, 1, 2],
      [0, 5, 4, 3, 2, 1]
    ];

    function draw() {
      svg.replaceChildren();
      const k = +kSel.value;
      const cfgKey = cfgSel.value;
      const sIdx = +symSel.value;

      const baseCfg = presets[cfgKey];
      const perm = symPerms[sIdx];

      const currentTypes = Array(6);
      for (let i = 0; i < 6; i++) {
        currentTypes[perm[i]] = baseCfg[i] % k;
      }

      edges.forEach(([u, v]) => {
        const [x1, y1] = origPoints[u], [x2, y2] = origPoints[v];
        el(svg, 'line', { x1, y1, x2, y2, stroke: '#94a3b8', 'stroke-width': 2 });
      });

      origPoints.forEach(([x, y], i) => {
        const tIdx = currentTypes[i];
        const typeMeta = compTypes[tIdx];
        el(svg, 'circle', { cx: x, cy: y, r: 22, fill: typeMeta.fill, stroke: typeMeta.stroke, 'stroke-width': 2.5 });
        el(svg, 'text', { x, y: y + 5, 'text-anchor': 'middle', fill: typeMeta.text, 'font-weight': 'bold', 'font-size': 13 }, `${typeMeta.key}${i + 1}`);
      });

      const term1 = Math.pow(k, 6);
      const term2 = 3 * Math.pow(k, 5);
      const term3 = 9 * Math.pow(k, 4);
      const term4 = 7 * Math.pow(k, 3);
      const term5 = 6 * Math.pow(k, 3);
      const term6 = 6 * Math.pow(k, 2);
      const term7 = 8 * Math.pow(k, 2);
      const term8 = 8 * k;
      const sum = term1 + term2 + term3 + term4 + term5 + term6 + term7 + term8;
      const orbits = sum / 48;

      el(svg, 'rect', { x: 400, y: 30, width: 385, height: 295, rx: 8, fill: '#f8fafc', stroke: '#cbd5e1' });
      el(svg, 'text', { x: 420, y: 58, fill: '#1e293b', 'font-weight': 'bold', 'font-size': 15 }, 'Pólya Cycle Index Formula');

      el(svg, 'text', { x: 420, y: 84, fill: '#2563eb', 'font-weight': 'bold', 'font-size': 12 }, 'Z(Aut(G)) = ¹/₄₈ [ s₁⁶ + 3s₁⁴s₂ + 9s₁²s₂² + 7s₂³ + 6s₁²s₄ + 6s₂s₄ + 8s₃² + 8s₆ ]');

      el(svg, 'text', { x: 420, y: 114, fill: '#334155', 'font-size': 12 }, `Evaluating with k = ${k} computer types (s_i = ${k}):`);
      el(svg, 'text', { x: 420, y: 136, fill: '#475569', 'font-size': 11 }, `• Identity (1 × ${k}⁶ = ${term1})`);
      el(svg, 'text', { x: 420, y: 154, fill: '#475569', 'font-size': 11 }, `• 1-pair flip (3 × ${k}⁵ = ${term2})  • 2-pair swaps (9 × ${k}⁴ = ${term3})`);
      el(svg, 'text', { x: 420, y: 172, fill: '#475569', 'font-size': 11 }, `• 3-pair flips (7 × ${k}³ = ${term4})  • 4-cycles (12 × ${k}²/${k}³ = ${term5 + term6})`);
      el(svg, 'text', { x: 420, y: 190, fill: '#475569', 'font-size': 11 }, `• 3-cycles (8 × ${k}² = ${term7})    • 6-cycles (8 × ${k}¹ = ${term8})`);

      el(svg, 'line', { x1: 420, y1: 206, x2: 765, y2: 206, stroke: '#e2e8f0', 'stroke-width': 1 });

      el(svg, 'text', { x: 420, y: 230, fill: '#1e293b', 'font-weight': 'bold', 'font-size': 13 }, `Total fixed points ∑ |Fix(g)| = ${sum}`);
      el(svg, 'text', { x: 420, y: 256, fill: '#16a34a', 'font-weight': 'bold', 'font-size': 15 }, `Number of Orbits = ${sum} / 48 = ${orbits}`);
      el(svg, 'text', { x: 420, y: 285, fill: '#64748b', 'font-size': 12 }, `For k=1: 1 orbit | k=2: 10 orbits | k=3: 56 orbits | k=4: 220 orbits`);
      el(svg, 'text', { x: 420, y: 308, fill: '#334155', 'font-size': 11 }, 'Burnside\'s lemma ensures no two isomorphic network designs are overcounted.');

      status.textContent = `Pólya enumeration for k = ${k} computer types under 48 automorphisms: Cycle index sum = ${sum}, giving exactly ${orbits} non-isomorphic network placements (k=3 gives 56 orbits).`;
    }

    kSel.onchange = draw;
    cfgSel.onchange = draw;
    symSel.onchange = draw;
    draw();
  }
})();
