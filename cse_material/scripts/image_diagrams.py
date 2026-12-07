#!/usr/bin/env python3
"""Brand-native SVG diagram builders replacing Fanout cartoon illustrations and filling 0-diagram units."""

from __future__ import annotations

import html
import math


def _esc(s: str) -> str:
    return html.escape(s, quote=True)


def _svg_wrap(width: int, height: int, aria: str, body: str, uid: str = "img") -> str:
    return (
        f'<svg class="diagram-svg" viewBox="0 0 {width} {height}" role="img" aria-label="{_esc(aria)}">\n'
        f'  <defs>\n'
        f'    <marker id="{uid}-solid" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">\n'
        f'      <path d="M0 0.5L6.5 3.5L0 6.5Z" fill="var(--text-primary)"/>\n'
        f'    </marker>\n'
        f'    <marker id="{uid}-dash" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">\n'
        f'      <path d="M0 0.5L6.5 3.5L0 6.5Z" fill="var(--accent)"/>\n'
        f'    </marker>\n'
        f'    <marker id="{uid}-warn" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">\n'
        f'      <path d="M0 0.5L6.5 3.5L0 6.5Z" fill="var(--status-warn)"/>\n'
        f'    </marker>\n'
        f'  </defs>\n'
        f'  {body}\n'
        f'</svg>'
    )


def _box(x: float, y: float, w: float, h: float, title: str, sub: str = "", accent: bool = False, warn: bool = False) -> str:
    fill = "var(--accent-tint)" if accent else "var(--bg-surface)"
    stroke = "var(--status-warn)" if warn else ("var(--accent)" if accent else "var(--border-strong)")
    sw = "1.3" if (accent or warn) else "1"
    ty = y + (h / 2 - 4 if sub else h / 2 + 4)
    parts = [f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="5" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"/>']
    parts.append(f'<text x="{x + w/2}" y="{ty}" text-anchor="middle" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">{_esc(title)}</text>')
    if sub:
        parts.append(f'<text x="{x + w/2}" y="{ty + 15}" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10.5">{_esc(sub)}</text>')
    return "\n  ".join(parts)


def _arrow(x1: float, y1: float, x2: float, y2: float, label: str = "", dashed: bool = False, warn: bool = False, uid: str = "img", dy: float = -7) -> str:
    stroke = "var(--status-warn)" if warn else ("var(--accent)" if dashed else "var(--text-primary)")
    mark = f"{uid}-warn" if warn else (f"{uid}-dash" if dashed else f"{uid}-solid")
    dash = ' stroke-dasharray="4 4"' if dashed else ""
    out = [f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{stroke}" stroke-width="1.2"{dash} marker-end="url(#{mark})"/>']
    if label:
        mx, my = (x1 + x2) / 2, (y1 + y2) / 2 + dy
        out.append(f'<text x="{mx}" y="{my}" text-anchor="middle" fill="{stroke}" font-family="var(--font-mono)" font-size="10.5">{_esc(label)}</text>')
    return "\n  ".join(out)


def _split_diagram(uid: str, aria: str, left_box: tuple, right_box: tuple, mid_arrow: tuple, note: str) -> str:
    lx, ly, lw, lh, lt, ls, la, lwn = left_box
    rx, ry, rw, rh, rt, rs, ra, rwn = right_box
    lbl, dashed, warn = mid_arrow
    body = "\n  ".join([
        _box(lx, ly, lw, lh, lt, ls, accent=la, warn=lwn),
        _box(rx, ry, rw, rh, rt, rs, accent=ra, warn=rwn),
        _arrow(lx + lw, ly + lh / 2, rx - 2, ry + rh / 2, lbl, dashed=dashed, warn=warn, uid=uid),
        f'<text x="360" y="136" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="11">{_esc(note)}</text>',
    ])
    return _svg_wrap(720, 152, aria, body, uid)


def render_bm25_saturation(uid: str = "bm25") -> str:
    # Mathematical curve: tf*(k1+1)/(tf + k1*(1-b + b*dl/avgdl)), here dl=avgdl=20 so tf*(k1+1)/(tf+k1)
    w, h = 680, 240
    ox, oy, pw, ph = 64, 24, 560, 164
    pts_12 = []
    pts_50 = []
    for tf in range(0, 21):
        x = ox + (tf / 20.0) * pw
        v12 = tf * (1.2 + 1) / (tf + 1.2)
        v50 = tf * (5.0 + 1) / (tf + 5.0)
        # Max value on y axis = 5.2
        y12 = oy + ph - (v12 / 5.2) * ph
        y50 = oy + ph - (v50 / 5.2) * ph
        pts_12.append(f"{x:.1f},{y12:.1f}")
        pts_50.append(f"{x:.1f},{y50:.1f}")

    grid = []
    for ytick in range(0, 6):
        gy = oy + ph - (ytick / 5.2) * ph
        grid.append(f'<line x1="{ox}" y1="{gy:.1f}" x2="{ox+pw}" y2="{gy:.1f}" stroke="var(--border-structural)" stroke-width="0.7" stroke-dasharray="2 3"/>')
        grid.append(f'<text x="{ox-8}" y="{gy+4:.1f}" text-anchor="end" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10">{ytick}</text>')
    for xtick in (0, 5, 10, 15, 20):
        gx = ox + (xtick / 20.0) * pw
        grid.append(f'<text x="{gx:.1f}" y="{oy+ph+16}" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10">{xtick}</text>')

    body = "\n  ".join([
        *grid,
        f'<line x1="{ox}" y1="{oy}" x2="{ox}" y2="{oy+ph}" stroke="var(--border-strong)" stroke-width="1"/>',
        f'<line x1="{ox}" y1="{oy+ph}" x2="{ox+pw}" y2="{oy+ph}" stroke="var(--border-strong)" stroke-width="1"/>',
        f'<polyline fill="none" stroke="var(--accent)" stroke-width="2" points="{" ".join(pts_50)}"/>',
        f'<polyline fill="none" stroke="var(--text-primary)" stroke-width="2" stroke-dasharray="5 3" points="{" ".join(pts_12)}"/>',
        f'<text x="{ox+pw-8}" y="{oy+24}" text-anchor="end" fill="var(--accent)" font-family="var(--font-mono)" font-size="11">k1 = 5.0 (slow saturation)</text>',
        f'<text x="{ox+pw-8}" y="{oy+112}" text-anchor="end" fill="var(--text-primary)" font-family="var(--font-mono)" font-size="11">k1 = 1.2 (rapid saturation)</text>',
        f'<text x="{ox+pw/2}" y="{oy+ph+36}" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="11">Term frequency (tf) in 20-token document</text>',
    ])
    return _svg_wrap(w, h, "BM25 term frequency saturation curves for k1=1.2 and k1=5.0", body, uid)


def render_ray_crossing(uid: str = "ray") -> str:
    # Polygon vertices: (1,1) (7,1) (7,9) (4,5) (1,9) in [0..9]x[0..10]
    def px(x: float) -> float: return 70 + x * 46
    def py(y: float) -> float: return 220 - y * 20
    poly = [(1, 1), (7, 1), (7, 9), (4, 5), (1, 9)]
    pstr = " ".join(f"{px(x)},{py(y)}" for x, y in poly)
    body = "\n  ".join([
        f'<polygon points="{pstr}" fill="var(--accent-tint)" stroke="var(--border-strong)" stroke-width="1.4"/>',
        # Ray 1: y=8 from x=2 (outside notch: 2 crossings -> even -> outside)
        f'<line x1="{px(2)}" y1="{py(8)}" x2="{px(8.5)}" y2="{py(8)}" stroke="var(--status-warn)" stroke-width="1.3" stroke-dasharray="4 3" marker-end="url(#{uid}-warn)"/>',
        f'<circle cx="{px(2)}" cy="{py(8)}" r="4" fill="var(--status-warn)"/>',
        f'<circle cx="{px(6.25)}" cy="{py(8)}" r="3.5" fill="var(--bg-canvas)" stroke="var(--status-warn)" stroke-width="1.4"/>',
        f'<circle cx="{px(7)}" cy="{py(8)}" r="3.5" fill="var(--bg-canvas)" stroke="var(--status-warn)" stroke-width="1.4"/>',
        f'<text x="{px(2)-8}" y="{py(8)-8}" text-anchor="end" fill="var(--status-warn)" font-family="var(--font-mono)" font-size="11">(2,8): 2 crossings (even = outside)</text>',
        # Ray 2: y=2 from x=2 (1 crossing -> odd -> inside)
        f'<line x1="{px(2)}" y1="{py(2)}" x2="{px(8.5)}" y2="{py(2)}" stroke="var(--accent)" stroke-width="1.3" marker-end="url(#{uid}-dash)"/>',
        f'<circle cx="{px(2)}" cy="{py(2)}" r="4" fill="var(--accent)"/>',
        f'<circle cx="{px(7)}" cy="{py(2)}" r="3.5" fill="var(--bg-canvas)" stroke="var(--accent)" stroke-width="1.4"/>',
        f'<text x="{px(2)-8}" y="{py(2)-8}" text-anchor="end" fill="var(--accent)" font-family="var(--font-mono)" font-size="11">(2,2): 1 crossing (odd = inside)</text>',
    ])
    return _svg_wrap(640, 240, "Ray-casting even-odd crossing count test on concave polygon", body, uid)


def render_h3_containment(uid: str = "h3") -> str:
    # Hex parent outline vs 7 rotated child hexes showing non-exact containment
    def hex_pts(cx: float, cy: float, r: float, rot: float = 0.0) -> str:
        return " ".join(
            f"{cx + r * math.cos(math.radians(60*i + rot)):.1f},{cy + r * math.sin(math.radians(60*i + rot)):.1f}"
            for i in range(6)
        )
    cx, cy = 220, 115
    children = [(cx, cy)]
    for k in range(6):
        ang = math.radians(60 * k + 19)
        children.append((cx + 56 * math.cos(ang), cy + 56 * math.sin(ang)))
    child_svg = [f'<polygon points="{hex_pts(x, y, 30, 19)}" fill="var(--bg-surface)" stroke="var(--border-strong)" stroke-width="1"/>' for x, y in children]
    body = "\n  ".join([
        *child_svg,
        f'<polygon points="{hex_pts(cx, cy, 82, 0)}" fill="none" stroke="var(--accent)" stroke-width="1.6" stroke-dasharray="5 4"/>',
        f'<circle cx="{cx + 22}" cy="{cy - 76}" r="4.5" fill="var(--status-warn)"/>',
        f'<text x="355" y="68" fill="var(--text-primary)" font-family="var(--font-ui)" font-size="12" font-weight="600">H3 Aperture-7 Child Overlap</text>',
        f'<text x="355" y="90" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="11">Dashed: res-8 parent boundary</text>',
        f'<text x="355" y="108" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="11">Solid: 7 rotated res-9 children</text>',
        f'<text x="355" y="132" fill="var(--status-warn)" font-family="var(--font-mono)" font-size="11">Point in child falls outside parent</text>',
    ])
    return _svg_wrap(640, 225, "H3 parent hexagon vs seven aperture-7 child hexagons showing boundary overhang", body, uid)


def render_geofence_points(uid: str = "fence") -> str:
    poly = "120,35 340,35 340,185 250,185 230,125 200,185 120,185"
    hole = "155,75 215,75 215,115 155,115"
    body = "\n  ".join([
        f'<polygon points="{poly}" fill="var(--accent-tint)" stroke="var(--border-strong)" stroke-width="1.4"/>',
        f'<polygon points="{hole}" fill="var(--bg-canvas)" stroke="var(--border-strong)" stroke-width="1.2" stroke-dasharray="3 2"/>',
        f'<circle cx="285" cy="95" r="4" fill="var(--accent)"/><text x="294" y="99" fill="var(--text-primary)" font-family="var(--font-mono)" font-size="11">inside</text>',
        f'<circle cx="185" cy="95" r="4" fill="var(--status-warn)"/><text x="165" y="130" fill="var(--status-warn)" font-family="var(--font-mono)" font-size="11">hole (outside)</text>',
        f'<circle cx="228" cy="162" r="4" fill="var(--status-warn)"/><text x="236" y="166" fill="var(--status-warn)" font-family="var(--font-mono)" font-size="11">notch (outside)</text>',
        f'<circle cx="340" cy="110" r="4" fill="var(--text-primary)"/><text x="350" y="114" fill="var(--text-primary)" font-family="var(--font-mono)" font-size="11">edge</text>',
        f'<circle cx="340" cy="35" r="4" fill="var(--text-primary)"/><text x="350" y="39" fill="var(--text-primary)" font-family="var(--font-mono)" font-size="11">vertex</text>',
        f'<circle cx="65" cy="110" r="4" fill="var(--text-secondary)"/><text x="20" y="114" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="11">outside</text>',
    ])
    return _svg_wrap(520, 215, "Planar geofence boundary edge cases: inside, hole, notch, edge, vertex, outside", body, uid)


IMAGE_DIAGRAMS: dict[str, tuple[str, str]] = {
    "chat-device-read.webp": (
        "Per-device sync watermark vs server read cursor",
        _split_diagram("chat", "Phone read watermark vs offline laptop sync state",
            (40, 32, 230, 68, "Phone (online)", "read_seq = 42 · synced", True, False),
            (450, 32, 230, 68, "Laptop (offline)", "local_seq = 31 · stale", False, True),
            ("independent device cursors", True, False),
            "Reading on one device does not advance another device's local replica."
        )
    ),
    "notification-accepted.webp": (
        "Provider queue acceptance vs inbox delivery",
        _split_diagram("notif", "Provider 202 Accepted vs downstream inbox delivery",
            (40, 32, 230, 68, "Mail Provider API", "202 Accepted · queued", True, False),
            (450, 32, 230, 68, "Recipient Inbox", "delivery unconfirmed", False, True),
            ("async SMTP / bounce lag", True, True),
            "Provider acceptance confirms handoff, not terminal delivery or render."
        )
    ),
    "payment-balanced.webp": (
        "Ledger arithmetic balance vs business entity accuracy",
        _split_diagram("pay", "Double-entry ledger balance vs payment intent verification",
            (40, 32, 230, 68, "Double-Entry Ledger", "debits == credits (balanced)", True, False),
            (450, 32, 230, 68, "Payment Intent Receipt", "wrong payee or order_id", False, True),
            ("reconcile entity IDs", True, True),
            "Balanced postings guarantee conservation, not that the correct counterparty was billed."
        )
    ),
    "product-key-or-predicate.webp": (
        "Exact primary-key lookup vs secondary predicate filter",
        _split_diagram("kvdoc", "Key-value point lookup vs document predicate scan",
            (40, 32, 230, 68, "Key-Value Lookup", "GET product:p7 -> O(1)", True, False),
            (450, 32, 230, 68, "Predicate Query", "color=blue & type=mug", False, False),
            ("requires secondary index", True, False),
            "KV stores optimize exact key access; predicate filters require indexed attributes."
        )
    ),
    "h3-logical-parent.svg": ("H3 resolution-8 parent vs seven rotated resolution-9 children", render_h3_containment()),
    "seen-sparse-pool.webp": (
        "Candidate pool filtering: sparse pool vs exact set",
        _split_diagram("seen", "Bloom filter / seen-set candidate exhaustion",
            (40, 32, 230, 68, "Dense Pool (4 items)", "1 seen -> 3 remain", True, False),
            (450, 32, 230, 68, "Sparse Pool (1 item)", "1 seen -> 0 remain (fallback)", False, True),
            ("over-filtering risk", True, True),
            "Filtering seen IDs on small candidate pools requires fallback relaxation."
        )
    ),
    "tcp-editorial.webp": (
        "TCP byte-stream coalescing vs UDP datagram boundaries",
        _split_diagram("tcp1", "TCP stream framing vs UDP datagram preservation",
            (40, 32, 230, 68, "TCP Byte Stream", "writes cat+nap -> reads ca+tnap", False, False),
            (450, 32, 230, 68, "UDP Datagrams", "cat | nap boundary preserved", True, False),
            ("app framing needed on TCP", True, False),
            "TCP preserves byte order without message boundaries; protocols must frame records."
        )
    ),
    "tcp-sketch.webp": (
        "Kernel TCP ACK vs application fsync durability",
        _split_diagram("tcp2", "Kernel socket buffer ACK before application persistence",
            (40, 32, 230, 68, "Kernel Recv Buffer", "TCP ACK sent to client", False, True),
            (450, 32, 230, 68, "App WAL / Storage", "not yet fsynced on crash", True, False),
            ("app-level ACK required", True, True),
            "A TCP ACK proves kernel receipt, not durable application commit."
        )
    ),
    "bm25-saturation.svg": ("BM25 term-frequency saturation curves (k1 = 1.2 vs k1 = 5.0)", render_bm25_saturation()),
    "cache-copy.webp": (
        "Authoritative source ledger vs derived cache copy",
        _split_diagram("cache", "Source-of-truth store vs stale cache copy",
            (40, 32, 230, 68, "Source Ledger", "product:p7 = authoritative", True, False),
            (450, 32, 230, 68, "Cache Node", "copy (TTL / invalidation lag)", False, False),
            ("async copy / TTL", True, False),
            "Caches hold derived copies; callers must tolerate staleness or invalidate on write."
        )
    ),
    "backup-and-key-v2.webp": (
        "Encrypted backup durability vs KMS key availability",
        _split_diagram("bkp", "Encrypted snapshot coupled with independent key custody",
            (40, 32, 230, 68, "Snapshot Storage", "ciphertext verified", True, False),
            (450, 32, 230, 68, "KMS / Decryption Key", "separate recovery domain", False, True),
            ("restore requires both", True, True),
            "An encrypted backup without a tested decryption key recovery path is unrecoverable."
        )
    ),
    "ticket-editorial.webp": (
        "Shared sequence allocator vs sharded row persistence",
        _split_diagram("tkt1", "Ticket server allocator assigning monotonic IDs across shards",
            (40, 32, 230, 68, "Ticket Allocator", "issues ID 42, ID 43", True, False),
            (450, 32, 230, 68, "App Shard A / B", "persist rows independently", False, False),
            ("decoupled ID vs storage", False, False),
            "Centralized ticket ranges avoid write contention while guaranteeing global uniqueness."
        )
    ),
    "ticket-sketch.webp": (
        "ID allocation order vs database commit order",
        _split_diagram("tkt2", "Worker pause inverting ticket ID order and commit timestamp",
            (40, 32, 230, 68, "Worker B (ID 4)", "fast commit -> visible first", False, False),
            (450, 32, 230, 68, "Worker A (ID 1)", "GC pause -> commits later", False, True),
            ("ID order != commit order", True, True),
            "Monotonic ID allocation does not guarantee monotonic commit visibility."
        )
    ),
    "deployment-code-and-data.webp": (
        "Stateless code rollback vs stateful database schema/writes",
        _split_diagram("dep", "Rolling back application code while shared database retains v2 writes",
            (40, 32, 230, 68, "App Rollback (v2 -> v1)", "stateless binary reverted", True, False),
            (450, 32, 230, 68, "Shared Database", "retains v2 rows & schema", False, True),
            ("expand-contract required", True, True),
            "Code rolls back instantaneously; database state persists and requires backward compatibility."
        )
    ),
    "uncertain-reply.webp": (
        "Partial failure: completed remote write with lost response",
        _split_diagram("unc", "Indistinguishable timeout: lost request vs lost reply",
            (40, 32, 230, 68, "Caller Timeout", "state unknown (Saved?)", False, True),
            (450, 32, 230, 68, "Server State", "committed (Saved.)", True, False),
            ("reply dropped on network", True, True),
            "Without idempotency keys, retries after lost replies duplicate committed mutations."
        )
    ),
    "two-carts-one-poster.webp": (
        "Optimistic cart state vs atomic inventory reservation",
        _split_diagram("inv", "Two carts referencing one physical unit before atomic reservation",
            (40, 32, 230, 68, "Shopping Carts (x2)", "non-exclusive intent", False, False),
            (450, 32, 230, 68, "Inventory Row (qty = 1)", "single atomic decrement", True, True),
            ("checkout lock / CAS", False, False),
            "Cart additions do not reserve inventory; serialize stock decrement at hold/checkout."
        )
    ),
    "m23-fence.svg": ("Planar geofence boundary classifications", render_geofence_points()),
    "shared-machine.webp": (
        "Logical copies on shared physical failure domain",
        _split_diagram("dom", "Two replicas colocated on one physical host share a single fault domain",
            (40, 32, 230, 68, "Host A (Copy A + B)", "1 machine = correlated loss", False, True),
            (450, 32, 230, 68, "Zone A / Zone B", "independent fault domains", True, False),
            ("place across fault domains", True, False),
            "Replication only improves durability when copies span independent failure domains."
        )
    ),
    "queue-age.webp": (
        "Queue depth vs oldest-message age",
        _split_diagram("qage", "Low queue depth masking head-of-line or poison-pill message age",
            (40, 32, 230, 68, "Queue Depth = 3", "looks shallow by count", False, False),
            (450, 32, 230, 68, "Oldest Age = 42m", "SLA breach / stuck job", False, True),
            ("alert on age, not count", True, True),
            "Queue length alone hides stalled consumers; track oldest unacknowledged message age."
        )
    ),
    "reaction-old-reply.webp": (
        "Out-of-order stale response overwriting newer local state",
        _split_diagram("rxn", "Stale v1 HTTP response arriving after optimistic v2 client update",
            (40, 32, 230, 68, "Client State (clap v2)", "newer local mutation", True, False),
            (450, 32, 230, 68, "Late Reply (heart v1)", "stale version overwrites", False, True),
            ("reject via version/epoch", True, True),
            "Monotonic client versions or sequence numbers prevent stale replies from regressing UI state."
        )
    ),
    "ray-crossing-counts.svg": ("Ray-casting parity counts on a concave polygon", render_ray_crossing()),
    "reservoir-rare-event.webp": (
        "Uniform reservoir sampling under rare-event skew",
        _split_diagram("res", "Uniform k-sample missing rare error events in high-volume stream",
            (40, 32, 230, 68, "Stream (10M ok, 1 err)", "rare anomaly event", False, True),
            (450, 32, 230, 68, "Uniform Sample (k=100)", "P(capture) ~ 1e-5", True, False),
            ("stratify error paths", True, False),
            "Uniform reservoir sampling preserves ratios; capture rare failures via dedicated tail/error streams."
        )
    ),
    "index-capacity.webp": (
        "Disk value storage vs RAM index footprint",
        _split_diagram("idxcap", "Values fitting on SSD while primary index exceeds available RAM",
            (40, 32, 230, 68, "Disk Value Log", "fits capacity easily", True, False),
            (450, 32, 230, 68, "In-Memory Index", "OOM if key count grows", False, True),
            ("size index bytes/key", True, True),
            "Hash/in-memory indexes constrain key cardinality independently of value storage on disk."
        )
    ),
    "infrastructure-owner.webp": (
        "Operational blast radius of adding a new stateful tier",
        _split_diagram("infra", "Adding a cache service introduces failure modes, eviction skew, and on-call ownership",
            (40, 32, 230, 68, "Proposed Cache Tier", "lower p99 read latency", True, False),
            (450, 32, 230, 68, "Operational Cost", "invalidation bugs + paging", False, True),
            ("measure bottleneck first", True, True),
            "Every added component expands failure modes and operational ownership."
        )
    ),
    "views-and-accounts.webp": (
        "Event count vs unique-actor cardinality",
        _split_diagram("views", "Raw view event counter vs HyperLogLog / distinct account cardinality",
            (40, 32, 230, 68, "Event Counter = 3", "total view impressions", False, False),
            (450, 32, 230, 68, "Unique Accounts = 2", "distinct viewers (Ada, Bo)", True, False),
            ("separate count metrics", False, False),
            "Impression counters and distinct-user estimators require distinct schemas and aggregation paths."
        )
    ),
    "shortener-recorded-not-loaded.webp": (
        "Redirect dispatch vs destination page availability",
        _split_diagram("sh1", "Shortener 302 recorded vs upstream destination failure",
            (40, 32, 230, 68, "Shortener Service", "302 issued · event logged", True, False),
            (450, 32, 230, 68, "Target Origin", "502 / unreachable", False, True),
            ("client follows redirect", True, True),
            "Logging a redirect emit confirms lookup success, not destination reachability."
        )
    ),
    "shortener-cache-event-failure.webp": (
        "Cache hit redirect vs mandatory audit/analytics sink",
        _split_diagram("sh2", "Cached URL lookup blocked or degraded by failed required event sink",
            (40, 32, 230, 68, "URL Cache Hit", "target URL resolved", True, False),
            (450, 32, 230, 68, "Required Event Sink", "write failed -> fail closed?", False, True),
            ("decouple or fail policy", True, True),
            "Define explicitly whether billing/audit logging fails open or blocks redirect emission."
        )
    ),
    "ride-offer-not-assignment.webp": (
        "Pending driver offer vs confirmed trip assignment",
        _split_diagram("ride", "Offer-in-flight state machine before driver lock-in",
            (40, 32, 230, 68, "Offer Dispatched", "awaiting driver ACK (TTL)", False, True),
            (450, 32, 230, 68, "Trip Assigned", "exclusive match committed", True, False),
            ("CAS on accept before TTL", False, False),
            "Separate transient dispatch offers from committed driver-rider assignments."
        )
    ),
    "m24-image-source.png": (
        "Original 320x180 (16:9) source raster before CDN variant derivation",
        _svg_wrap(480, 175, "320x180 source image canvas", "\n  ".join([
            _box(40, 20, 320, 120, "Source Master (PNG)", "320 × 180 px · lossless", True, False),
            '<text x="200" y="162" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="11">Canonical asset stored in origin object store</text>'
        ]), "imgsrc")
    ),
    "m24-image-resized.jpg": (
        "Resized 160x90 (16:9) JPEG variant served from edge CDN",
        _svg_wrap(480, 175, "160x90 resized JPEG variant", "\n  ".join([
            _box(40, 20, 160, 75, "CDN Variant", "160 × 90 · JPEG", True, False),
            _arrow(205, 58, 268, 58, "4× fewer pixels", uid="imgrsz"),
            _box(270, 28, 175, 60, "Edge Cache Key", "hash(src, w=160, fmt=jpg)", False, False),
            '<text x="240" y="135" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="11">Derived on-demand and cached immutably by transform parameters.</text>'
        ]), "imgrsz")
    ),
    "m22-photo-overlay.webp": (
        "Normalized [0,1] tag coordinates inside a contained square preview",
        _svg_wrap(440, 200, "Square 1:1 preview frame with letterbox margins and normalized marker coordinates", "\n  ".join([
            '<rect x="110" y="16" width="220" height="168" rx="4" fill="var(--bg-inset)" stroke="var(--border-strong)" stroke-width="1"/>',
            '<rect x="110" y="42" width="220" height="116" fill="var(--bg-surface)" stroke="var(--accent)" stroke-width="1.2"/>',
            '<circle cx="164" cy="74" r="14" fill="var(--accent-tint)" stroke="var(--accent)" stroke-width="1.3"/>',
            '<circle cx="164" cy="74" r="3" fill="var(--accent)"/>',
            '<text x="220" y="33" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10">letterbox top margin</text>',
            '<text x="220" y="176" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="10">letterbox bottom margin</text>',
            '<text x="255" y="78" fill="var(--accent)" font-family="var(--font-mono)" font-size="10.5">(0.25, 0.28) relative to image box</text>',
        ]), "overlay")
    ),
}


# Bespoke architectural SVG diagrams for key 0-diagram foundational units
FOUNDATIONAL_DIAGRAMS: dict[str, tuple[str, str]] = {
    "requirements-clarification": (
        "Turning an open prompt into bounded functional roles, operations, and failure promises",
        _svg_wrap(760, 170, "Requirements clarification pipeline from actors to operations to invariants", "\n  ".join([
            _box(20, 44, 150, 64, "1. Actors & Roles", "Creator · Reader · Admin", False, False),
            _arrow(170, 76, 212, 76, "use cases", uid="req"),
            _box(214, 44, 165, 64, "2. Core Operations", "Create · Resolve · Disable", False, False),
            _arrow(379, 76, 421, 76, "bounds", uid="req"),
            _box(423, 44, 155, 64, "3. Edge Cases", "Mutability · Auth · Quota", False, False),
            _arrow(578, 76, 614, 76, "locks", uid="req"),
            _box(616, 44, 128, 64, "4. Invariants", "Latency · Durability", True, False),
            '<text x="380" y="144" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="11">Clarify roles, mutations, and failure promises before selecting storage or topology.</text>'
        ]), "req")
    ),
    "non-functional-requirements": (
        "Translating qualitative expectations into testable SLOs and architectural constraints",
        _svg_wrap(760, 180, "Mapping NFR targets to measurable SLIs and system mechanisms", "\n  ".join([
            _box(20, 26, 170, 52, "Latency (p95 / p99)", "e.g. < 50ms read", True, False),
            _box(20, 96, 170, 52, "Availability / RPO", "99.9% · zero lost writes", False, False),
            _arrow(190, 52, 260, 52, "drives", uid="nfr"),
            _arrow(190, 122, 260, 122, "drives", uid="nfr"),
            _box(262, 26, 210, 52, "Caching & Indexing", "memory tier · read replicas", False, False),
            _box(262, 96, 210, 52, "Replication & WAL", "multi-AZ · quorum writes", False, False),
            _arrow(472, 52, 535, 86, "verified by", True, uid="nfr"),
            _arrow(472, 122, 535, 92, "verified by", True, uid="nfr"),
            _box(537, 56, 200, 64, "Measurable SLI", "probe / synthetic load test", True, False),
        ]), "nfr")
    ),
    "back-of-the-envelope-capacity-planning": (
        "Capacity derivation chain: QPS, peak burst factor, storage growth, and bandwidth",
        _svg_wrap(760, 155, "Back-of-the-envelope capacity derivation flow", "\n  ".join([
            _box(18, 36, 150, 62, "DAU & Actions", "10M DAU × 5 req/d", False, False),
            _arrow(168, 67, 208, 67, "÷ 86,400", uid="boe"),
            _box(210, 36, 155, 62, "Avg & Peak QPS", "avg × 3–5× burst", True, False),
            _arrow(365, 67, 405, 67, "× payload", uid="boe"),
            _box(407, 36, 155, 62, "Bandwidth", "ingress / egress MB/s", False, False),
            _arrow(562, 67, 602, 67, "× retention", uid="boe"),
            _box(604, 36, 138, 62, "Storage", "5-yr disk + replica", False, False),
            '<text x="380" y="132" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="11">Order-of-magnitude bounds identify whether CPU, RAM, IOPS, or network saturates first.</text>'
        ]), "boe")
    ),
    "api-gateway-vs-load-balancer": (
        "Request ingress split: policy & service routing at the API gateway vs pool selection at the load balancer",
        _svg_wrap(760, 195, "Client traffic flowing through API gateway policy layer into load-balanced backend pools", "\n  ".join([
            _box(20, 68, 110, 56, "Client", "HTTPS request", False, False),
            _arrow(130, 96, 178, 96, "TLS", uid="aglb"),
            _box(180, 56, 175, 80, "API Gateway", "Auth · Rate limit · /path", True, False),
            _arrow(355, 78, 415, 50, "/payments/*", uid="aglb"),
            _arrow(355, 114, 415, 142, "/users/*", uid="aglb"),
            _box(417, 22, 145, 56, "Load Balancer", "Least-conn / health", False, False),
            _box(417, 114, 145, 56, "Load Balancer", "Round-robin / weight", False, False),
            _arrow(562, 50, 608, 50, "replica", uid="aglb"),
            _arrow(562, 142, 608, 142, "replica", uid="aglb"),
            _box(610, 22, 130, 56, "Payment Pool", "Node 1 · Node 2", False, False),
            _box(610, 114, 130, 56, "User Pool", "Node 1 · Node 2", False, False),
        ]), "aglb")
    ),
    "database-indexing": (
        "B-tree index traversal vs full heap scan and covering index lookup",
        _svg_wrap(760, 175, "Query execution comparing B-tree index seek plus heap fetch vs full table scan", "\n  ".join([
            _box(20, 60, 140, 56, "Query Predicate", "WHERE user_id = 42", False, False),
            _arrow(160, 78, 220, 48, "indexed", uid="dbi"),
            _arrow(160, 98, 220, 132, "unindexed", True, True, uid="dbi"),
            _box(222, 20, 185, 54, "B-Tree Index Seek", "O(log N) -> page + offset", True, False),
            _box(222, 104, 185, 54, "Sequential Heap Scan", "O(N) pages read", False, True),
            _arrow(407, 47, 472, 47, "row pointer", uid="dbi"),
            _box(474, 20, 135, 54, "Heap Fetch", "random I/O (unless covering)", False, False),
            _arrow(609, 47, 650, 47, "", uid="dbi"),
            _box(652, 20, 90, 54, "Result", "low latency", True, False),
        ]), "dbi")
    ),
    "database-locking-and-isolation": (
        "Isolation anomalies prevented as isolation guarantees tighten from Read Committed to Serializable",
        _svg_wrap(760, 165, "SQL isolation hierarchy from Read Committed to Repeatable Read to Serializable", "\n  ".join([
            _box(20, 40, 165, 64, "Read Committed", "prevents dirty reads", False, False),
            _arrow(185, 72, 225, 72, "snapshot", uid="iso"),
            _box(227, 40, 175, 64, "Repeatable Read", "prevents non-repeatable", False, False),
            _arrow(402, 72, 442, 72, "range/SSI", uid="iso"),
            _box(444, 40, 165, 64, "Serializable", "prevents write skew", True, False),
            _arrow(609, 72, 645, 72, "cost", True, uid="iso"),
            _box(647, 40, 96, 64, "Contention", "aborts / locks", False, True),
            '<text x="380" y="138" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="11">Stronger isolation eliminates anomalies at the expense of lock contention or SSI retry aborts.</text>'
        ]), "iso")
    ),
    "cap-and-pacelc": (
        "CAP & PACELC decision branches: partition behavior (PC/PA) and normal-operation latency vs consistency (EL/EC)",
        _svg_wrap(760, 175, "CAP and PACELC trade-off branches during partition and normal operation", "\n  ".join([
            _box(20, 58, 175, 58, "Network Partition?", "CAP / PACELC branch", False, True),
            _arrow(195, 75, 265, 46, "Yes: CP vs AP", uid="cap"),
            _arrow(195, 99, 265, 128, "No (normal): Else", True, uid="cap"),
            _box(267, 18, 220, 56, "CP: Reject Minority", "linearizable, blocks writes", True, False),
            _box(267, 102, 220, 56, "EL: Local Latency", "async replication (<5ms)", False, False),
            _arrow(487, 46, 540, 46, "or AP", True, uid="cap"),
            _arrow(487, 128, 540, 128, "or EC", uid="cap"),
            _box(542, 18, 195, 56, "AP: Serve & Merge", "divergent writes + CRDT", False, False),
            _box(542, 102, 195, 56, "EC: Sync Quorum", "pays cross-AZ RTT", True, False),
        ]), "cap")
    ),
    "monolith-vs-microservices": (
        "Deployment & failure boundary comparison: modular monolith vs distributed microservices",
        _svg_wrap(760, 175, "Modular monolith in-process calls vs microservices RPC boundaries", "\n  ".join([
            _box(20, 30, 310, 110, "Modular Monolith", "In-process calls · single transaction · 1 deploy", True, False),
            _arrow(335, 85, 405, 85, "split only on need", True, uid="mvm"),
            _box(407, 30, 330, 110, "Microservices", "RPC latency · partial failure · independent deploys", False, True),
        ]), "mvm")
    ),
    "http-rest-grpc": (
        "Protocol trade-offs: human-readable JSON/REST over HTTP vs strongly-typed Protobuf/gRPC over HTTP/2",
        _svg_wrap(760, 165, "HTTP REST JSON vs gRPC Protobuf over HTTP/2 multiplexing", "\n  ".join([
            _box(20, 36, 220, 68, "REST / JSON (HTTP/1.1–2)", "Public APIs · cacheable · text", False, False),
            _arrow(240, 70, 298, 70, "vs internal RPC", True, uid="grpc"),
            _box(300, 36, 215, 68, "gRPC / Protobuf (HTTP/2)", "Typed schema · streaming · binary", True, False),
            _arrow(515, 70, 565, 70, "needs", uid="grpc"),
            _box(567, 36, 173, 68, "Edge Transcoding", "Envoy / gRPC-Gateway", False, False),
        ]), "grpc")
    ),
    "tail-latency": (
        "Fan-out amplification: when a request fans out to N backends, slow tail probabilities multiply",
        _svg_wrap(760, 165, "Tail latency amplification across fan-out RPCs", "\n  ".join([
            _box(20, 48, 130, 56, "Coordinator", "issues N=20 RPCs", True, False),
            _arrow(150, 76, 218, 76, "parallel fan-out", uid="tail"),
            _box(220, 22, 185, 46, "19 Fast Shards", "complete in 8ms", False, False),
            _box(220, 86, 185, 46, "1 Slow Shard (p99)", "GC / queue stall: 140ms", False, True),
            _arrow(405, 45, 470, 72, "", uid="tail"),
            _arrow(405, 109, 470, 82, "blocks response", True, True, uid="tail"),
            _box(472, 44, 265, 64, "User Latency = max(shards)", "p99 across 20 shards ≈ 1 - 0.99^20 (18%)", True, True),
        ]), "tail")
    ),
    "hot-partitions": (
        "Skewed key concentration saturating one shard while peer shards sit idle",
        _svg_wrap(760, 165, "Hot partition key skew mitigated by key salting", "\n  ".join([
            _box(20, 44, 155, 64, "Hot Key (celeb:1)", "90% of write QPS", False, True),
            _arrow(175, 76, 238, 76, "salt suffix (0..k)", uid="hot"),
            _box(240, 44, 175, 64, "Salted Keys", "celeb:1#0 .. #7", True, False),
            _arrow(415, 76, 475, 76, "spreads", uid="hot"),
            _box(477, 44, 260, 64, "Shards 0..N Balanced", "reads scatter-gather k shards", False, False),
        ]), "hot")
    ),
    "snowflake-id-design": (
        "64-bit Snowflake ID bit layout: sign (1) + timestamp ms (41) + datacenter/worker (10) + sequence (12)",
        _svg_wrap(760, 155, "64-bit Snowflake ID bit allocation", "\n  ".join([
            _box(20, 38, 60, 58, "1 bit", "sign=0", False, False),
            _box(84, 38, 250, 58, "41 bits · Timestamp (ms)", "~69 yrs from custom epoch", True, False),
            _box(338, 38, 195, 58, "10 bits · Node ID", "5b DC + 5b worker (1024)", False, False),
            _box(537, 38, 200, 58, "12 bits · Sequence", "4096 IDs / ms / node", False, False),
            '<text x="380" y="130" text-anchor="middle" fill="var(--text-secondary)" font-family="var(--font-mono)" font-size="11">K-ordered across nodes without central coordination; guard against NTP clock backward jumps.</text>'
        ]), "snow")
    ),
    "keyset-pagination": (
        "OFFSET scans and discards O(N) rows per page; keyset cursor seeks directly in O(log N)",
        _svg_wrap(760, 160, "OFFSET vs Keyset cursor pagination seek cost", "\n  ".join([
            _box(20, 22, 330, 52, "OFFSET 100000 LIMIT 20", "Scans & drops 100,000 rows · drifts on inserts", False, True),
            _box(20, 90, 330, 52, "WHERE (created_at, id) < ($ts, $id) LIMIT 20", "B-tree index seek · constant time · stable", True, False),
            _arrow(350, 48, 435, 48, "O(offset)", True, True, uid="pag"),
            _arrow(350, 116, 435, 116, "O(log N)", False, False, uid="pag"),
            _box(437, 22, 295, 52, "Degrades linearly with page depth", "", False, True),
            _box(437, 90, 295, 52, "Flat p99 at page 1 or page 10,000", "", True, False),
        ]), "pag")
    ),
    "compaction-and-amplification": (
        "RUM conjecture / amplification trade-off across Write, Read, and Space amplification",
        _svg_wrap(760, 165, "LSM compaction balancing write, read, and space amplification", "\n  ".join([
            _box(20, 42, 210, 66, "Write Amplification", "bytes written to SSD / logical write", False, True),
            _arrow(230, 75, 278, 75, "leveled vs tiered", uid="amp"),
            _box(280, 42, 200, 66, "Read Amplification", "SSTables + Bloom filters probed", True, False),
            _arrow(480, 75, 528, 75, "compaction", uid="amp"),
            _box(530, 42, 210, 66, "Space Amplification", "obsolete versions + tombstones", False, False),
        ]), "amp")
    ),
    "fanout-patterns": (
        "Fan-out on write (precomputed inboxes) vs fan-out on read (merge at query time)",
        _svg_wrap(760, 165, "Fanout on write vs fanout on read dataflow", "\n  ".join([
            _box(20, 44, 145, 62, "Author Post", "celebrity vs normal", True, False),
            _arrow(165, 62, 240, 38, "normal (<50k)", uid="fan"),
            _arrow(165, 88, 240, 112, "celebrity (5M)", True, True, uid="fan"),
            _box(242, 16, 220, 48, "Async Worker Fan-out", "push post_id to follower caches", False, False),
            _box(242, 92, 220, 48, "Author Outbox Only", "skip 5M writes; merge on read", False, True),
            _arrow(462, 40, 535, 66, "", uid="fan"),
            _arrow(462, 116, 535, 86, "", True, uid="fan"),
            _box(537, 44, 200, 62, "Reader Home Feed", "O(1) inbox + few celebrity pulls", True, False),
        ]), "fan")
    ),
    "idempotency-and-retries": (
        "Idempotency key deduplication flow guarding side effects across client retries",
        _svg_wrap(760, 175, "Idempotency middleware checking key state before executing side effects", "\n  ".join([
            _box(20, 56, 130, 58, "Client Retry", "Idempotency-Key: k1", False, False),
            _arrow(150, 85, 195, 85, "", uid="idem"),
            _box(197, 56, 170, 58, "Ledger Lookup", "unique (client, k1)", True, False),
            _arrow(367, 72, 435, 42, "new key", uid="idem"),
            _arrow(367, 98, 435, 128, "replay", True, uid="idem"),
            _box(437, 16, 150, 52, "Execute & Commit", "persist result atomically", False, False),
            _box(437, 102, 150, 52, "Return Saved Reply", "skip side effects", True, False),
            _arrow(587, 42, 632, 72, "", uid="idem"),
            _arrow(587, 128, 632, 98, "", True, uid="idem"),
            _box(634, 56, 108, 58, "200 OK", "exact response", False, False),
        ]), "idem")
    ),
}


def resolve_image_diagram(src: str, alt: str, uid: str = "img") -> tuple[str, str] | None:
    """Return (svg_html, caption) for an image path if mapped."""
    fname = src.rsplit("/", 1)[-1]
    if fname in IMAGE_DIAGRAMS:
        cap, svg = IMAGE_DIAGRAMS[fname]
        return svg, cap
    return None
