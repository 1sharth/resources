/* Brand-native interactive visualizers for System Design lessons */
(() => {
  const esc = (s) => String(s ?? "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  function hash32(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0) % 100;
  }

  const widgets = {
    ConsistentHashRing(el) {
      let nodes = [{ id: "A", pos: 12 }, { id: "B", pos: 41 }, { id: "C", pos: 88 }];
      const keys = ["k:user-1", "k:session-9", "k:order-4", "k:cart-7"];

      function ownerOf(pos) {
        const sorted = [...nodes].sort((a, b) => a.pos - b.pos);
        return sorted.find(n => n.pos >= pos) || sorted[0];
      }

      function render() {
        const cx = 140, cy = 110, r = 78;
        const sorted = [...nodes].sort((a, b) => a.pos - b.pos);
        const pt = (pos, rad) => {
          const ang = (pos / 100) * Math.PI * 2 - Math.PI / 2;
          return [cx + rad * Math.cos(ang), cy + rad * Math.sin(ang)];
        };
        const keyRows = keys.map(k => {
          const h = hash32(k);
          const own = ownerOf(h);
          const [kx, ky] = pt(h, r);
          return { k, h, own, kx, ky };
        });

        el.innerHTML = `
          <div class="widget-head">
            <span class="widget-title">Consistent Hash Ring (0–99 space)</span>
            <span class="widget-tag">interactive</span>
          </div>
          <div class="widget-controls">
            <button type="button" data-act="toggle-d">${nodes.some(n => n.id === "D") ? "Remove node D (25)" : "Insert node D (25)"}</button>
            <button type="button" data-act="add-rand">Add random node</button>
            <button type="button" data-act="reset">Reset</button>
          </div>
          <div style="display:grid;grid-template-columns:280px 1fr;gap:14px;align-items:center">
            <svg viewBox="0 0 280 220" style="width:100%;height:auto">
              <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--border-strong)" stroke-width="1.4"/>
              ${keyRows.map(kr => `
                <circle cx="${kr.kx.toFixed(1)}" cy="${kr.ky.toFixed(1)}" r="4" fill="var(--text-secondary)"/>
                <text x="${kr.kx.toFixed(1)}" y="${(kr.ky - 7).toFixed(1)}" text-anchor="middle" font-family="var(--font-mono)" font-size="9.5" fill="var(--text-secondary)">${kr.h}</text>
              `).join("")}
              ${sorted.map(n => {
                const [nx, ny] = pt(n.pos, r);
                const [lx, ly] = pt(n.pos, r + 18);
                return `
                  <circle cx="${nx.toFixed(1)}" cy="${ny.toFixed(1)}" r="6" fill="var(--accent-tint)" stroke="var(--accent)" stroke-width="1.5"/>
                  <text x="${lx.toFixed(1)}" y="${(ly + 3).toFixed(1)}" text-anchor="middle" font-family="var(--font-mono)" font-size="11" font-weight="600" fill="var(--accent)">${esc(n.id)}:${n.pos}</text>
                `;
              }).join("")}
            </svg>
            <div>
              <div class="widget-grid">
                ${keyRows.map(kr => `<div class="widget-stat"><strong>${esc(kr.k)} → ${esc(kr.own.id)}</strong><span>hash=${kr.h} (next ≥ ${kr.own.pos})</span></div>`).join("")}
              </div>
              <div class="widget-output">Adding D at 25 only reassigns keys in (12, 25]; keys on B and C stay put.</div>
            </div>
          </div>
        `;
      }

      el.addEventListener("click", (e) => {
        const act = e.target.closest("[data-act]")?.dataset.act;
        if (!act) return;
        if (act === "toggle-d") {
          if (nodes.some(n => n.id === "D")) nodes = nodes.filter(n => n.id !== "D");
          else nodes.push({ id: "D", pos: 25 });
        } else if (act === "add-rand") {
          const id = String.fromCharCode(65 + nodes.length);
          nodes.push({ id, pos: Math.floor(Math.random() * 98) + 1 });
        } else if (act === "reset") {
          nodes = [{ id: "A", pos: 12 }, { id: "B", pos: 41 }, { id: "C", pos: 88 }];
        }
        render();
      });
      render();
    },

    BloomFilter(el) {
      const m = 16;
      let bits = new Array(m).fill(0);
      let inserted = [];
      let probe = "banana";

      function hashes(key) {
        const h1 = hash32("1:" + key) % m;
        const h2 = hash32("2:" + key) % m;
        const h3 = (h1 + h2 + 3) % m;
        return [h1, h2, h3];
      }

      function render() {
        const pIdx = hashes(probe);
        const maybe = pIdx.every(i => bits[i] === 1);
        const exact = inserted.includes(probe);
        el.innerHTML = `
          <div class="widget-head">
            <span class="widget-title">Bloom Filter (m=${m} bits, k=3 hashes)</span>
            <span class="widget-tag">interactive</span>
          </div>
          <div class="widget-controls">
            <button type="button" data-ins="apple">Insert "apple"</button>
            <button type="button" data-ins="orange">Insert "orange"</button>
            <button type="button" data-ins="mango">Insert "mango"</button>
            <button type="button" data-act="clear">Clear</button>
            <label style="font-size:12px">Probe:
              <select data-probe>
                ${["apple", "orange", "mango", "banana", "grape", "cherry"].map(w => `<option value="${w}" ${w === probe ? "selected" : ""}>${w}</option>`).join("")}
              </select>
            </label>
          </div>
          <div style="display:grid;grid-template-columns:repeat(16,minmax(0,1fr));gap:4px">
            ${bits.map((b, i) => {
              const hit = pIdx.includes(i);
              const bg = b ? "var(--accent-tint)" : "var(--bg-canvas)";
              const bd = hit ? "var(--accent)" : "var(--border-structural)";
              return `<div style="border:1.4px solid ${bd};background:${bg};border-radius:3px;padding:6px 0;text-align:center;font:600 12px var(--font-mono)">${b}<div style="font-size:9px;color:var(--text-secondary)">${i}</div></div>`;
            }).join("")}
          </div>
          <div class="widget-output">
            Probe("${esc(probe)}") → indices [${pIdx.join(", ")}] → ${maybe ? (exact ? "MAYBE IN SET (true positive)" : "MAYBE IN SET (false positive!)") : "DEFINITELY NOT IN SET"} · Inserted: [${inserted.join(", ") || "none"}]
          </div>
        `;
      }

      el.addEventListener("click", (e) => {
        const ins = e.target.closest("[data-ins]")?.dataset.ins;
        if (ins) {
          if (!inserted.includes(ins)) inserted.push(ins);
          hashes(ins).forEach(i => { bits[i] = 1; });
          render();
          return;
        }
        if (e.target.closest("[data-act='clear']")) {
          bits = new Array(m).fill(0);
          inserted = [];
          render();
        }
      });
      el.addEventListener("change", (e) => {
        if (e.target.matches("[data-probe]")) {
          probe = e.target.value;
          render();
        }
      });
      render();
    },

    CacheEviction(el) {
      const cap = 3;
      const seq = ["A", "B", "C", "A", "D", "B", "E"];
      let step = 0;
      let policy = "LRU";

      function simulate(upTo) {
        let cache = [];
        let hits = 0, misses = 0, evicted = null;
        for (let i = 0; i <= upTo && i < seq.length; i++) {
          const k = seq[i];
          evicted = null;
          const idx = cache.indexOf(k);
          if (idx !== -1) {
            hits++;
            if (policy === "LRU") { cache.splice(idx, 1); cache.push(k); }
          } else {
            misses++;
            if (cache.length >= cap) evicted = cache.shift();
            cache.push(k);
          }
        }
        return { cache, hits, misses, evicted, current: seq[upTo] };
      }

      function render() {
        const st = simulate(step);
        el.innerHTML = `
          <div class="widget-head">
            <span class="widget-title">Cache Eviction Trace (capacity=${cap})</span>
            <span class="widget-tag">interactive</span>
          </div>
          <div class="widget-controls">
            <button type="button" data-pol="LRU" aria-pressed="${policy === "LRU"}">LRU</button>
            <button type="button" data-pol="FIFO" aria-pressed="${policy === "FIFO"}">FIFO</button>
            <button type="button" data-step="prev" ${step === 0 ? "disabled" : ""}>Prev step</button>
            <button type="button" data-step="next" ${step === seq.length - 1 ? "disabled" : ""}>Next step</button>
            <button type="button" data-step="reset">Reset</button>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
            ${seq.map((s, i) => `<span style="padding:3px 8px;border-radius:3px;font:12px var(--font-mono);border:1px solid ${i === step ? "var(--accent)" : "var(--border-structural)"};background:${i === step ? "var(--accent-tint)" : "var(--bg-canvas)"}">${s}</span>`).join("")}
          </div>
          <div class="widget-grid">
            <div class="widget-stat"><strong>[${st.cache.join(" · ")}]</strong><span>Cache order (oldest → newest)</span></div>
            <div class="widget-stat"><strong>${st.hits} hits / ${st.misses} misses</strong><span>Key: ${st.current}${st.evicted ? ` · evicted ${st.evicted}` : ""}</span></div>
          </div>
        `;
      }

      el.addEventListener("click", (e) => {
        const pol = e.target.closest("[data-pol]")?.dataset.pol;
        if (pol) { policy = pol; render(); return; }
        const stp = e.target.closest("[data-step]")?.dataset.step;
        if (stp === "next" && step < seq.length - 1) step++;
        else if (stp === "prev" && step > 0) step--;
        else if (stp === "reset") step = 0;
        render();
      });
      render();
    },

    LoadBalancerRouting(el) {
      let algo = "least";
      let backends = [
        { id: "B1", inflight: 2, handled: 4, healthy: true },
        { id: "B2", inflight: 0, handled: 3, healthy: true },
        { id: "B3", inflight: 4, handled: 5, healthy: true }
      ];
      let rrIdx = 0;
      let lastPicked = "—";

      function render() {
        el.innerHTML = `
          <div class="widget-head">
            <span class="widget-title">Load Balancer Routing Pool</span>
            <span class="widget-tag">interactive</span>
          </div>
          <div class="widget-controls">
            <button type="button" data-algo="rr" aria-pressed="${algo === "rr"}">Round Robin</button>
            <button type="button" data-algo="least" aria-pressed="${algo === "least"}">Least Connections</button>
            <button type="button" data-act="send">Send Request</button>
            <button type="button" data-act="finish">Complete Oldest</button>
            <button type="button" data-act="toggle-b2">${backends[1].healthy ? "Fail B2" : "Recover B2"}</button>
          </div>
          <div class="widget-grid">
            ${backends.map(b => `
              <div class="widget-stat" style="border-color:${!b.healthy ? "var(--status-warn)" : (b.id === lastPicked ? "var(--accent)" : "var(--border-structural)")}">
                <strong>${b.id} · ${b.healthy ? `${b.inflight} active` : "UNHEALTHY"}</strong>
                <span>total served: ${b.handled}</span>
              </div>
            `).join("")}
          </div>
          <div class="widget-output">Last routed to: ${lastPicked} (${algo === "rr" ? "Round Robin across healthy pool" : "Minimum active in-flight connections"})</div>
        `;
      }

      el.addEventListener("click", (e) => {
        const al = e.target.closest("[data-algo]")?.dataset.algo;
        if (al) { algo = al; render(); return; }
        const act = e.target.closest("[data-act]")?.dataset.act;
        if (act === "send") {
          const pool = backends.filter(b => b.healthy);
          if (!pool.length) { lastPicked = "503 (no healthy backends)"; render(); return; }
          let target;
          if (algo === "rr") {
            target = pool[rrIdx % pool.length];
            rrIdx++;
          } else {
            target = [...pool].sort((a, b) => a.inflight - b.inflight)[0];
          }
          target.inflight++;
          target.handled++;
          lastPicked = target.id;
        } else if (act === "finish") {
          const busy = backends.find(b => b.inflight > 0);
          if (busy) busy.inflight--;
        } else if (act === "toggle-b2") {
          backends[1].healthy = !backends[1].healthy;
        }
        render();
      });
      render();
    },

    SlidingWindowLimiter(el) {
      const limit = 3;
      const winSec = 10;
      let t = 0;
      let hits = [];

      function render() {
        const cutoff = t - winSec;
        const active = hits.filter(h => h > cutoff);
        el.innerHTML = `
          <div class="widget-head">
            <span class="widget-title">Sliding Window Log Rate Limiter (limit=${limit} / ${winSec}s)</span>
            <span class="widget-tag">interactive</span>
          </div>
          <div class="widget-controls">
            <button type="button" data-act="req">Send request at t=${t}s</button>
            <button type="button" data-act="adv">+2s time</button>
            <button type="button" data-act="reset">Reset</button>
          </div>
          <div class="widget-grid">
            <div class="widget-stat"><strong>t = ${t}s</strong><span>Active window (${Math.max(0, cutoff)}s, ${t}s]</span></div>
            <div class="widget-stat"><strong>${active.length} / ${limit}</strong><span>Admitted timestamps: [${active.join(", ") || "none"}]</span></div>
            <div class="widget-stat"><strong>${active.length < limit ? "ALLOW (200)" : "REJECT (429)"}</strong><span>Next admission status</span></div>
          </div>
        `;
      }

      el.addEventListener("click", (e) => {
        const act = e.target.closest("[data-act]")?.dataset.act;
        if (act === "req") {
          const active = hits.filter(h => h > t - winSec);
          if (active.length < limit) hits.push(t);
        } else if (act === "adv") {
          t += 2;
        } else if (act === "reset") {
          t = 0; hits = [];
        }
        render();
      });
      render();
    },

    LeaseFencing(el) {
      let epoch = 1;
      let holder = "Worker A";
      let staleAttempt = null;

      function render() {
        el.innerHTML = `
          <div class="widget-head">
            <span class="widget-title">Monotonic Fencing Token Guard</span>
            <span class="widget-tag">interactive</span>
          </div>
          <div class="widget-controls">
            <button type="button" data-act="expire">Lease expires → Grant Worker B (token ${epoch + 1})</button>
            <button type="button" data-act="stale">Paused Worker A writes with token 1</button>
            <button type="button" data-act="reset">Reset</button>
          </div>
          <div class="widget-grid">
            <div class="widget-stat"><strong>${holder}</strong><span>Current lock service holder</span></div>
            <div class="widget-stat"><strong>token = ${epoch}</strong><span>Storage server max_seen_token</span></div>
            <div class="widget-stat"><strong>${staleAttempt ?? "No stale write yet"}</strong><span>Storage fence check</span></div>
          </div>
        `;
      }

      el.addEventListener("click", (e) => {
        const act = e.target.closest("[data-act]")?.dataset.act;
        if (act === "expire") {
          epoch += 1;
          holder = `Worker ${epoch % 2 === 0 ? "B" : "A"}`;
          staleAttempt = `Accepted token=${epoch}`;
        } else if (act === "stale") {
          staleAttempt = epoch > 1 ? `REJECTED (1 < ${epoch}): split-brain prevented` : `Accepted (1 >= 1)`;
        } else if (act === "reset") {
          epoch = 1; holder = "Worker A"; staleAttempt = null;
        }
        render();
      });
      render();
    },

    BTreeInsertion(el) {
      const stages = [
        { keys: "[10, 20]", note: "Order-3 node has space (max 2 keys)." },
        { keys: "[10, 20, 30] → overflow", note: "Inserting 30 exceeds node capacity (3 keys)." },
        { keys: "Root [20] → Left [10] | Right [30]", note: "Median key 20 promotes upward; tree stays balanced at height 2." }
      ];
      let idx = 0;
      function render() {
        const s = stages[idx];
        el.innerHTML = `
          <div class="widget-head"><span class="widget-title">B-Tree Split Progression</span><span class="widget-tag">interactive</span></div>
          <div class="widget-controls">
            <button type="button" data-s="0" aria-pressed="${idx === 0}">1. Before insert</button>
            <button type="button" data-s="1" aria-pressed="${idx === 1}">2. Insert 30</button>
            <button type="button" data-s="2" aria-pressed="${idx === 2}">3. Split &amp; promote</button>
          </div>
          <div class="widget-stat"><strong>${esc(s.keys)}</strong><span>${esc(s.note)}</span></div>
        `;
      }
      el.addEventListener("click", (e) => {
        const s = e.target.closest("[data-s]")?.dataset.s;
        if (s !== undefined) { idx = Number(s); render(); }
      });
      render();
    },

    LsmRuns(el) {
      let memtable = 2;
      let l0 = 2;
      let l1 = 1;
      function render() {
        el.innerHTML = `
          <div class="widget-head"><span class="widget-title">LSM-Tree Write Path &amp; Compaction</span><span class="widget-tag">interactive</span></div>
          <div class="widget-controls">
            <button type="button" data-act="write">Append Write (WAL + Memtable)</button>
            <button type="button" data-act="compact">Run L0 → L1 Compaction</button>
            <button type="button" data-act="reset">Reset</button>
          </div>
          <div class="widget-grid">
            <div class="widget-stat"><strong>Memtable: ${memtable}/4</strong><span>Flushes to L0 when full</span></div>
            <div class="widget-stat"><strong>L0 SSTables: ${l0}</strong><span>Overlapping key ranges (read amplification)</span></div>
            <div class="widget-stat"><strong>L1 SSTables: ${l1}</strong><span>Sorted, non-overlapping runs</span></div>
          </div>
        `;
      }
      el.addEventListener("click", (e) => {
        const a = e.target.closest("[data-act]")?.dataset.act;
        if (a === "write") { memtable++; if (memtable >= 4) { memtable = 0; l0++; } }
        else if (a === "compact" && l0 > 0) { l1 += 1; l0 = 0; }
        else if (a === "reset") { memtable = 2; l0 = 2; l1 = 1; }
        render();
      });
      render();
    },

    ReplicationVisibility(el) {
      let leaderVer = 5;
      let replicaVer = 3;
      let mode = "eventual";
      function render() {
        el.innerHTML = `
          <div class="widget-head"><span class="widget-title">Replication Lag &amp; Read Consistency</span><span class="widget-tag">interactive</span></div>
          <div class="widget-controls">
            <button type="button" data-act="write">Write to Leader</button>
            <button type="button" data-act="sync">Replicate 1 step</button>
            <button type="button" data-mode="eventual" aria-pressed="${mode === "eventual"}">Read Any Replica</button>
            <button type="button" data-mode="ryw" aria-pressed="${mode === "ryw"}">Read-Your-Writes (min v${leaderVer})</button>
          </div>
          <div class="widget-grid">
            <div class="widget-stat"><strong>Leader: v${leaderVer}</strong><span>Authoritative write state</span></div>
            <div class="widget-stat"><strong>Follower: v${replicaVer}</strong><span>Lag = ${leaderVer - replicaVer} versions</span></div>
            <div class="widget-stat"><strong>${mode === "eventual" ? `Returns v${replicaVer}` : (replicaVer >= leaderVer ? `Follower serves v${replicaVer}` : `Routed to Leader → v${leaderVer}`)}</strong><span>Client read result</span></div>
          </div>
        `;
      }
      el.addEventListener("click", (e) => {
        const a = e.target.closest("[data-act]")?.dataset.act;
        const m = e.target.closest("[data-mode]")?.dataset.mode;
        if (a === "write") leaderVer++;
        else if (a === "sync" && replicaVer < leaderVer) replicaVer++;
        else if (m) mode = m;
        render();
      });
      render();
    },

    QueueLag(el) {
      let arrival = 120;
      let capacity = 100;
      function render() {
        const backlogPerMin = Math.max(0, (arrival - capacity) * 60);
        el.innerHTML = `
          <div class="widget-head"><span class="widget-title">Queue Lag vs Throughput Imbalance</span><span class="widget-tag">interactive</span></div>
          <div class="widget-controls">
            <label>Ingress (msg/s): <input type="range" min="40" max="200" step="10" value="${arrival}" data-k="in"> <span class="mono">${arrival}</span></label>
            <label>Workers (msg/s): <input type="range" min="40" max="200" step="10" value="${capacity}" data-k="cap"> <span class="mono">${capacity}</span></label>
          </div>
          <div class="widget-grid">
            <div class="widget-stat"><strong>${arrival - capacity > 0 ? `+${arrival - capacity} msg/s` : `${arrival - capacity} msg/s`}</strong><span>Net queue growth rate</span></div>
            <div class="widget-stat"><strong>${backlogPerMin} msgs / min</strong><span>${arrival > capacity ? "Unbounded lag growth" : "Draining / stable"}</span></div>
          </div>
        `;
      }
      el.addEventListener("input", (e) => {
        if (e.target.dataset.k === "in") arrival = Number(e.target.value);
        if (e.target.dataset.k === "cap") capacity = Number(e.target.value);
        render();
      });
      render();
    },

    FeedPushPull(el) {
      let followers = 10000;
      function render() {
        const pushWrites = followers;
        const pullReads = 1;
        el.innerHTML = `
          <div class="widget-head"><span class="widget-title">Fan-out on Write (Push) vs Fan-out on Read (Pull)</span><span class="widget-tag">interactive</span></div>
          <div class="widget-controls">
            <button type="button" data-f="150" aria-pressed="${followers === 150}">Regular author (150 followers)</button>
            <button type="button" data-f="10000" aria-pressed="${followers === 10000}">Mid creator (10k)</button>
            <button type="button" data-f="5000000" aria-pressed="${followers === 5000000}">Celebrity (5M)</button>
          </div>
          <div class="widget-grid">
            <div class="widget-stat"><strong>${pushWrites.toLocaleString()} writes</strong><span>Push fan-out per post</span></div>
            <div class="widget-stat"><strong>${pullReads} write + merge on read</strong><span>Pull model (hybrid threshold recommended above ~50k)</span></div>
          </div>
        `;
      }
      el.addEventListener("click", (e) => {
        const f = e.target.closest("[data-f]")?.dataset.f;
        if (f) { followers = Number(f); render(); }
      });
      render();
    },

    HyperLogLog(el) {
      let regs = [2, 1, 4, 2, 3, 1, 2, 3];
      function estimate() {
        const m = regs.length;
        const z = regs.reduce((acc, r) => acc + Math.pow(2, -r), 0);
        return Math.round((0.673 * m * m) / z);
      }
      function render() {
        el.innerHTML = `
          <div class="widget-head"><span class="widget-title">HyperLogLog Registers (m=8 buckets)</span><span class="widget-tag">interactive</span></div>
          <div class="widget-controls">
            <button type="button" data-act="obs">Observe New Distinct ID</button>
            <button type="button" data-act="reset">Reset</button>
          </div>
          <div style="display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:6px">
            ${regs.map((r, i) => `<div class="widget-stat" style="text-align:center"><strong>ρ=${r}</strong><span>B${i}</span></div>`).join("")}
          </div>
          <div class="widget-output">Harmonic mean cardinality estimate ≈ ${estimate()} distinct elements using only 8 small registers.</div>
        `;
      }
      el.addEventListener("click", (e) => {
        const a = e.target.closest("[data-act]")?.dataset.act;
        if (a === "obs") {
          const b = Math.floor(Math.random() * regs.length);
          const rho = 1 + Math.floor(Math.random() * 5);
          if (rho > regs[b]) regs[b] = rho;
        } else if (a === "reset") regs = [2, 1, 4, 2, 3, 1, 2, 3];
        render();
      });
      render();
    },

    GeohashZoom(el) {
      let prec = 5;
      const widths = { 4: "~39.1 km × 19.5 km", 5: "~4.89 km × 4.89 km", 6: "~1.22 km × 0.61 km", 7: "~153 m × 153 m", 8: "~38 m × 19 m" };
      function render() {
        const sample = "u4pruydqqvj".slice(0, prec);
        el.innerHTML = `
          <div class="widget-head"><span class="widget-title">Geohash Prefix Precision</span><span class="widget-tag">interactive</span></div>
          <div class="widget-controls">
            ${[4, 5, 6, 7, 8].map(p => `<button type="button" data-p="${p}" aria-pressed="${prec === p}">Precision ${p}</button>`).join("")}
          </div>
          <div class="widget-grid">
            <div class="widget-stat"><strong>"${sample}"</strong><span>Shared prefix key (base-32)</span></div>
            <div class="widget-stat"><strong>${widths[prec]}</strong><span>Cell bounds (search 9 neighbors for boundary queries)</span></div>
          </div>
        `;
      }
      el.addEventListener("click", (e) => {
        const p = e.target.closest("[data-p]")?.dataset.p;
        if (p) { prec = Number(p); render(); }
      });
      render();
    },

    ServerConcurrency(el) {
      let mode = "event";
      function render() {
        const info = mode === "thread"
          ? { workers: "4 OS threads", io: "Blocked per socket", mem: "~8 MB stack/1k conn", throughput: "Saturates on slow I/O" }
          : { workers: "1 event loop + epoll", io: "Non-blocking callbacks", mem: "~1 MB / 1k conn", throughput: "High C10K I/O concurrency" };
        el.innerHTML = `
          <div class="widget-head"><span class="widget-title">Thread-Per-Connection vs Event-Loop Multiplexing</span><span class="widget-tag">interactive</span></div>
          <div class="widget-controls">
            <button type="button" data-m="thread" aria-pressed="${mode === "thread"}">Thread-per-request</button>
            <button type="button" data-m="event" aria-pressed="${mode === "event"}">Event loop (epoll/kqueue)</button>
          </div>
          <div class="widget-grid">
            <div class="widget-stat"><strong>${info.workers}</strong><span>Execution model</span></div>
            <div class="widget-stat"><strong>${info.io}</strong><span>I/O wait behavior</span></div>
            <div class="widget-stat"><strong>${info.mem}</strong><span>Memory footprint</span></div>
            <div class="widget-stat"><strong>${info.throughput}</strong><span>Scaling characteristic</span></div>
          </div>
        `;
      }
      el.addEventListener("click", (e) => {
        const m = e.target.closest("[data-m]")?.dataset.m;
        if (m) { mode = m; render(); }
      });
      render();
    },

    AutocompleteTyping(el) {
      const dict = ["system design", "system calls", "syslog", "search index", "serializable", "sharding", "snowflake id"];
      let q = "sys";
      function render() {
        const hits = dict.filter(w => w.startsWith(q.toLowerCase()));
        el.innerHTML = `
          <div class="widget-head"><span class="widget-title">Prefix Trie Autocomplete Lookup</span><span class="widget-tag">interactive</span></div>
          <div class="widget-controls">
            <input type="text" value="${esc(q)}" placeholder="Type prefix..." aria-label="Prefix query">
          </div>
          <div class="widget-output">Prefix "${esc(q)}" → ${hits.length ? hits.join(" · ") : "no trie matches"}</div>
        `;
      }
      el.addEventListener("input", (e) => {
        if (e.target.matches("input")) {
          const val = e.target.value;
          const pos = e.target.selectionStart;
          q = val;
          render();
          const inp = el.querySelector("input");
          inp.focus();
          inp.setSelectionRange(pos, pos);
        }
      });
      render();
    },

    AutocompleteRace(el) {
      let guard = true;
      let state = "Initial query: 'sy' (seq 1) & 'sys' (seq 2)";
      function render() {
        el.innerHTML = `
          <div class="widget-head"><span class="widget-title">Out-of-Order Response Race</span><span class="widget-tag">interactive</span></div>
          <div class="widget-controls">
            <button type="button" data-act="toggle" aria-pressed="${guard}">Sequence Guard: ${guard ? "ON" : "OFF"}</button>
            <button type="button" data-act="sim">Simulate slow seq=1 arriving after seq=2</button>
          </div>
          <div class="widget-stat"><strong>${esc(state)}</strong><span>Latest issued seq = 2 ("sys")</span></div>
        `;
      }
      el.addEventListener("click", (e) => {
        const a = e.target.closest("[data-act]")?.dataset.act;
        if (a === "toggle") guard = !guard;
        else if (a === "sim") {
          state = guard
            ? "Dropped late seq=1 ('sy') because seq < latestSeq (2). Suggestions stay on 'sys'."
            : "BUG: late seq=1 ('sy') overwrote newer 'sys' suggestions!";
        }
        render();
      });
      render();
    },

    VideoRenditions(el) {
      let net = 4.5;
      const rungs = [
        { label: "360p", mbps: 0.8 },
        { label: "720p", mbps: 2.8 },
        { label: "1080p", mbps: 5.5 },
        { label: "4K", mbps: 14.0 }
      ];
      function render() {
        const chosen = [...rungs].reverse().find(r => r.mbps <= net * 0.85) || rungs[0];
        el.innerHTML = `
          <div class="widget-head"><span class="widget-title">ABR Segment Ladder Selection</span><span class="widget-tag">interactive</span></div>
          <div class="widget-controls">
            <label>Bandwidth (Mbps): <input type="range" min="0.5" max="18" step="0.5" value="${net}"> <span class="mono">${net} Mbps</span></label>
          </div>
          <div class="widget-grid">
            ${rungs.map(r => `<div class="widget-stat" style="border-color:${r.label === chosen.label ? "var(--accent)" : "var(--border-structural)"};background:${r.label === chosen.label ? "var(--accent-tint)" : "var(--bg-canvas)"}"><strong>${r.label}</strong><span>${r.mbps} Mbps</span></div>`).join("")}
          </div>
          <div class="widget-output">Selected rendition: ${chosen.label} (with 15% safety headroom below ${net} Mbps)</div>
        `;
      }
      el.addEventListener("input", (e) => {
        if (e.target.matches("input")) { net = Number(e.target.value); render(); }
      });
      render();
    },

    KVCacheBudget(el) {
      let ctx = 8192;
      let gqaRatio = 4; // 8 KV heads vs 32 Q heads
      let dtypeBytes = 2; // FP16
      function render() {
        const layers = 32, kvHeads = Math.round(32 / gqaRatio), headDim = 128;
        const perTokBytes = 2 * layers * kvHeads * headDim * dtypeBytes;
        const perSeqMB = (perTokBytes * ctx) / (1024 * 1024);
        const freeVramGB = 48; // 80GB H100 minus ~32GB weights/activations for 16B/8B
        const maxConcurrency = Math.max(1, Math.floor((freeVramGB * 1024) / perSeqMB));
        el.innerHTML = `
          <div class="widget-head"><span class="widget-title">KV Cache Memory &amp; Concurrency Calculator (32-layer, 32-Q-head model)</span><span class="widget-tag">interactive</span></div>
          <div class="widget-controls">
            <label>Context: <select data-k="ctx">${[2048, 8192, 32768, 131072].map(c => `<option value="${c}" ${c===ctx?'selected':''}>${c.toLocaleString()}</option>`).join("")}</select></label>
            <label>Attention: <select data-k="gqa"><option value="1" ${gqaRatio===1?'selected':''}>MHA (32 KV heads)</option><option value="4" ${gqaRatio===4?'selected':''}>GQA-4 (8 KV heads)</option><option value="8" ${gqaRatio===8?'selected':''}>GQA-8 (4 KV heads)</option></select></label>
            <label>Precision: <select data-k="dt"><option value="2" ${dtypeBytes===2?'selected':''}>FP16 (2 B)</option><option value="1" ${dtypeBytes===1?'selected':''}>FP8 (1 B)</option></select></label>
          </div>
          <div class="widget-grid">
            <div class="widget-stat"><strong>${(perTokBytes / 1024).toFixed(0)} KB / tok</strong><span>2 × ${layers} × ${kvHeads} × ${headDim} × ${dtypeBytes}B</span></div>
            <div class="widget-stat"><strong>${perSeqMB.toFixed(1)} MB / req</strong><span>At ${ctx.toLocaleString()} tokens</span></div>
            <div class="widget-stat"><strong>~${maxConcurrency} concurrent</strong><span>In 48 GB free KV pool</span></div>
          </div>
        `;
      }
      el.addEventListener("change", (e) => {
        if (e.target.dataset.k === "ctx") ctx = Number(e.target.value);
        if (e.target.dataset.k === "gqa") gqaRatio = Number(e.target.value);
        if (e.target.dataset.k === "dt") dtypeBytes = Number(e.target.value);
        render();
      });
      render();
    },

    TemperatureTopP(el) {
      let temp = 0.7;
      let topP = 0.9;
      const logits = [
        { tok: "cache", z: 4.2 },
        { tok: "index", z: 3.1 },
        { tok: "queue", z: 2.0 },
        { tok: "shard", z: 1.1 },
        { tok: "proxy", z: 0.4 }
      ];
      function render() {
        const scaled = logits.map(x => Math.exp(x.z / Math.max(0.1, temp)));
        const sum = scaled.reduce((a, b) => a + b, 0);
        const probs = logits.map((x, i) => ({ tok: x.tok, p: scaled[i] / sum }));
        let cum = 0;
        const kept = probs.map(x => {
          const inNucleus = cum < topP;
          cum += x.p;
          return { ...x, inNucleus };
        });
        el.innerHTML = `
          <div class="widget-head"><span class="widget-title">Softmax Temperature &amp; Top-p Nucleus Filter</span><span class="widget-tag">interactive</span></div>
          <div class="widget-controls">
            <label>Temp: <input type="range" min="0.1" max="2.0" step="0.1" value="${temp}" data-k="t"> <span class="mono">${temp.toFixed(1)}</span></label>
            <label>Top-p: <input type="range" min="0.5" max="1.0" step="0.05" value="${topP}" data-k="p"> <span class="mono">${topP.toFixed(2)}</span></label>
          </div>
          <div class="widget-grid">
            ${kept.map(k => `<div class="widget-stat" style="opacity:${k.inNucleus?1:0.45};border-color:${k.inNucleus?'var(--accent)':'var(--border-structural)'}"><strong>"${k.tok}" ${(k.p*100).toFixed(1)}%</strong><span>${k.inNucleus?'in nucleus':'masked out'}</span></div>`).join("")}
          </div>
        `;
      }
      el.addEventListener("input", (e) => {
        if (e.target.dataset.k === "t") temp = Number(e.target.value);
        if (e.target.dataset.k === "p") topP = Number(e.target.value);
        render();
      });
      render();
    },

    RagFusionSimulator(el) {
      let k = 60;
      const bm25 = ["doc:refund-policy", "doc:sla-credits", "doc:billing-faq"];
      const dense = ["doc:billing-faq", "doc:cancel-steps", "doc:refund-policy"];
      function render() {
        const scores = {};
        bm25.forEach((d, r) => { scores[d] = (scores[d] || 0) + 1 / (k + r + 1); });
        dense.forEach((d, r) => { scores[d] = (scores[d] || 0) + 1 / (k + r + 1); });
        const ranked = Object.entries(scores).sort((a, b) => b[1] - a[1]);
        el.innerHTML = `
          <div class="widget-head"><span class="widget-title">Reciprocal Rank Fusion (BM25 + Dense Vector)</span><span class="widget-tag">interactive</span></div>
          <div class="widget-controls">
            <label>RRF k constant: <input type="range" min="10" max="100" step="10" value="${k}"> <span class="mono">${k}</span></label>
          </div>
          <div class="widget-grid">
            ${ranked.map(([d, s], i) => `<div class="widget-stat"><strong>#${i+1} ${d}</strong><span>RRF score: ${s.toFixed(4)}</span></div>`).join("")}
          </div>
          <div class="widget-output">Documents appearing in both lexical (BM25) and semantic (dense) top-k outrank single-retriever hits.</div>
        `;
      }
      el.addEventListener("input", (e) => {
        if (e.target.matches("input")) { k = Number(e.target.value); render(); }
      });
      render();
    },

    SpeculativeDecoding(el) {
      let gamma = 4;
      let alpha = 0.75;
      function render() {
        const expectedAccepted = alpha === 1 ? gamma : (1 - Math.pow(alpha, gamma + 1)) / (1 - alpha) - 1;
        const tokensPerVerifyStep = expectedAccepted + 1; // +1 bonus/corrected token
        el.innerHTML = `
          <div class="widget-head"><span class="widget-title">Speculative Decoding Expected Yield</span><span class="widget-tag">interactive</span></div>
          <div class="widget-controls">
            <label>Draft tokens (γ): <input type="range" min="1" max="8" step="1" value="${gamma}" data-k="g"> <span class="mono">${gamma}</span></label>
            <label>Acceptance rate (α): <input type="range" min="0.3" max="0.95" step="0.05" value="${alpha}" data-k="a"> <span class="mono">${alpha.toFixed(2)}</span></label>
          </div>
          <div class="widget-grid">
            <div class="widget-stat"><strong>${tokensPerVerifyStep.toFixed(2)} tok / target pass</strong><span>1 verifier forward pass emits γ+1 max</span></div>
            <div class="widget-stat"><strong>~${(tokensPerVerifyStep / (1 + gamma * 0.1)).toFixed(2)}× net speedup</strong><span>Assuming draft step costs ~10% of verifier</span></div>
          </div>
        `;
      }
      el.addEventListener("input", (e) => {
        if (e.target.dataset.k === "g") gamma = Number(e.target.value);
        if (e.target.dataset.k === "a") alpha = Number(e.target.value);
        render();
      });
      render();
    },

    "function-machine"(el) {
      let x = 2, w = 2, b = 1;
      function render() {
        const y = w * x + b;
        el.innerHTML = `
          <div class="widget-head"><span class="widget-title">Affine Function Rule: f(x) = w·x + b</span><span class="widget-tag">experiment</span></div>
          <div class="widget-controls">
            <label>x: <input type="range" min="-5" max="5" step="1" value="${x}" data-k="x"> <span class="mono">${x}</span></label>
            <label>w: <input type="range" min="-3" max="4" step="1" value="${w}" data-k="w"> <span class="mono">${w}</span></label>
            <label>b: <input type="range" min="-4" max="4" step="1" value="${b}" data-k="b"> <span class="mono">${b}</span></label>
          </div>
          <div class="widget-stat"><strong>f(${x}) = ${w}×(${x}) + ${b} = ${y}</strong><span>Slope w scales input; bias b shifts output offset</span></div>
        `;
      }
      el.addEventListener("input", (e) => {
        if (e.target.dataset.k === "x") x = Number(e.target.value);
        if (e.target.dataset.k === "w") w = Number(e.target.value);
        if (e.target.dataset.k === "b") b = Number(e.target.value);
        render();
      });
      render();
    },

    "gradient-step"(el) {
      let x = 4.0, lr = 0.25, step = 0;
      function render() {
        const loss = (x - 1) * (x - 1);
        const grad = 2 * (x - 1);
        el.innerHTML = `
          <div class="widget-head"><span class="widget-title">Gradient Descent Step on L(x) = (x − 1)²</span><span class="widget-tag">experiment</span></div>
          <div class="widget-controls">
            <label>lr: <input type="range" min="0.05" max="1.1" step="0.05" value="${lr}"> <span class="mono">${lr.toFixed(2)}</span></label>
            <button type="button" data-act="step">Take Step (x ← x − lr·∇L)</button>
            <button type="button" data-act="reset">Reset</button>
          </div>
          <div class="widget-grid">
            <div class="widget-stat"><strong>step ${step}: x = ${x.toFixed(3)}</strong><span>Target minimum at x = 1.000</span></div>
            <div class="widget-stat"><strong>L(x) = ${loss.toFixed(4)}</strong><span>Gradient ∇L = ${grad.toFixed(3)}</span></div>
          </div>
        `;
      }
      el.addEventListener("input", (e) => { if (e.target.matches("input")) { lr = Number(e.target.value); render(); } });
      el.addEventListener("click", (e) => {
        const a = e.target.closest("[data-act]")?.dataset.act;
        if (a === "step") { x = x - lr * 2 * (x - 1); step++; render(); }
        else if (a === "reset") { x = 4.0; step = 0; render(); }
      });
      render();
    },

    "binary-entropy"(el) {
      let p = 0.8;
      function render() {
        const h = (p <= 0 || p >= 1) ? 0 : -(p * Math.log2(p) + (1 - p) * Math.log2(1 - p));
        el.innerHTML = `
          <div class="widget-head"><span class="widget-title">Binary Shannon Entropy H(p)</span><span class="widget-tag">experiment</span></div>
          <div class="widget-controls">
            <label>p(heads): <input type="range" min="0.01" max="0.99" step="0.01" value="${p}"> <span class="mono">${p.toFixed(2)}</span></label>
          </div>
          <div class="widget-grid">
            <div class="widget-stat"><strong>H(p) = ${h.toFixed(3)} bits</strong><span>Maximum 1.000 bit at p = 0.50 (uniform uncertainty)</span></div>
          </div>
        `;
      }
      el.addEventListener("input", (e) => { if (e.target.matches("input")) { p = Number(e.target.value); render(); } });
      render();
    },

    "softmax-temperature"(el) {
      widgets.TemperatureTopP(el);
    },

    "attention-mixture"(el) {
      let q0 = 1.0, q1 = 0.0;
      function render() {
        const sA = q0 * 1 + q1 * 0;
        const sB = q0 * 0 + q1 * 1;
        const eA = Math.exp(sA), eB = Math.exp(sB);
        const wA = eA / (eA + eB), wB = eB / (eA + eB);
        const out0 = wA * 10 + wB * 0;
        const out1 = wA * 0 + wB * 20;
        el.innerHTML = `
          <div class="widget-head"><span class="widget-title">Dot-Product Attention Mixture: softmax(q·Kᵀ)V</span><span class="widget-tag">experiment</span></div>
          <div class="widget-controls">
            <label>q[0]: <input type="range" min="-2" max="3" step="0.5" value="${q0}" data-k="0"> <span class="mono">${q0.toFixed(1)}</span></label>
            <label>q[1]: <input type="range" min="-2" max="3" step="0.5" value="${q1}" data-k="1"> <span class="mono">${q1.toFixed(1)}</span></label>
          </div>
          <div class="widget-grid">
            <div class="widget-stat"><strong>w_A = ${(wA*100).toFixed(1)}%</strong><span>Key A=[1,0], Val=[10,0]</span></div>
            <div class="widget-stat"><strong>w_B = ${(wB*100).toFixed(1)}%</strong><span>Key B=[0,1], Val=[0,20]</span></div>
            <div class="widget-stat"><strong>Out = [${out0.toFixed(1)}, ${out1.toFixed(1)}]</strong><span>Weighted blend of V</span></div>
          </div>
        `;
      }
      el.addEventListener("input", (e) => {
        if (e.target.dataset.k === "0") q0 = Number(e.target.value);
        if (e.target.dataset.k === "1") q1 = Number(e.target.value);
        render();
      });
      render();
    },

    "convolution-window"(el) {
      let offset = 0;
      const img = [[1,2,0,1],[3,1,2,0],[0,4,1,2],[2,1,0,3]];
      const kern = [[1,0],[0,-1]];
      function render() {
        const r = Math.floor(offset / 3), c = offset % 3;
        const val = img[r][c]*kern[0][0] + img[r][c+1]*kern[0][1] + img[r+1][c]*kern[1][0] + img[r+1][c+1]*kern[1][1];
        el.innerHTML = `
          <div class="widget-head"><span class="widget-title">2×2 Convolution Window Slide</span><span class="widget-tag">experiment</span></div>
          <div class="widget-controls">
            <label>Window position (0–8): <input type="range" min="0" max="8" step="1" value="${offset}"> <span class="mono">(${r},${c})</span></label>
          </div>
          <div class="widget-stat"><strong>Output[${r},${c}] = ${val}</strong><span>Kernel [[1,0],[0,-1]] highlights diagonal intensity contrast</span></div>
        `;
      }
      el.addEventListener("input", (e) => { if (e.target.matches("input")) { offset = Number(e.target.value); render(); } });
      render();
    },

    "digit-mask"(el) {
      let thresh = 128;
      function render() {
        const pixels = [20, 140, 220, 90, 190, 45];
        const mask = pixels.map(p => p >= thresh ? 1 : 0);
        el.innerHTML = `
          <div class="widget-head"><span class="widget-title">Pixel Activation Threshold Mask</span><span class="widget-tag">experiment</span></div>
          <div class="widget-controls">
            <label>Threshold: <input type="range" min="0" max="255" step="16" value="${thresh}"> <span class="mono">${thresh}</span></label>
          </div>
          <div class="widget-stat"><strong>Active mask: [${mask.join(", ")}]</strong><span>From intensities [${pixels.join(", ")}]</span></div>
        `;
      }
      el.addEventListener("input", (e) => { if (e.target.matches("input")) { thresh = Number(e.target.value); render(); } });
      render();
    }
  };

  document.querySelectorAll("[data-interactive]").forEach((el) => {
    const name = el.getAttribute("data-interactive");
    if (widgets[name]) {
      widgets[name](el);
    } else {
      el.innerHTML = `<div class="widget-head"><span class="widget-title">${esc(name)}</span><span class="widget-tag">component</span></div><div class="widget-output">Interactive model placeholder (${esc(name)}).</div>`;
    }
  });
})();
