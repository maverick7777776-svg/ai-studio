/* 開放世界分區（Z1：環園大道＋分區載入框架）——純資料與規則，瀏覽器與 node 測試共用
 * 2026-12-15 老闆批准 PR #136 分區圖（選 A，含東南側生活活動區），開始真的建造。
 * 這一批（Z1）只做：
 *   - 六個區域的位置、區門、環園大道與支線（同一個平面、和主大樓相連）
 *   - 走得到：大樓基地外，照這裡的步道與區域範圍判斷能不能走（基地裡照舊用 1F 格子）
 *   - 分區載入：走近 60 m 才蓋細節、離開 80 m 或進室內就藏起來；遠處只畫低面數輪廓（LOD）
 *   - 每區手機預算：繪製 ≤150、三角形 ≤15 萬、點光 ≤2
 *   - 全區小地圖、一鍵走到某一區（route）
 * 場館本身照 PR #136 順序在 Z2–Z6 原樣搬進來（功能與資料不重做）。
 * Z3：AI 伺服器園區總台＋14 站搬入（open:'Z3'、分塊 zones、步道 lanes 多條）。
 * Z2：電力公園四站搬入（open:'Z2'、電流步道 lane）；設備佔地 block()；任意兩點走法 pathTo()（區↔區、區↔大樓）。
 * 座標＝場景公尺，主樓中心 (0,0)，正門在南（+z），−z 是北。
 */
(function (root) {
  'use strict';

  /* ---------- 六個區域（和 PR #136 分區圖同一組座標） ---------- */
  // rect：[xmin, xmax, zmin, zmax]；gate：區門（在區域邊上）；via：從環園大道上的哪一點岔出去（中間轉折點）
  const DISTRICTS = [
    { id: 'power', name: '電力公園', batch: 'Z2', color: '#e8b923', rect: [45, 105, -53, -16], gate: [45, -28], via: [[40, -28]],
      moves: ['發電（RF 機房）', '輸配電（1F 戶外東）', '儲能（B1 停車場）', '燃料電池（1F 戶外北）'], note: '沿「電流」步道依序走四站',
      open: 'Z2', lane: [[48, -28], [60, -24.6], [90, -24.6], [90, -44.4], [60, -44.4]] },   // Z2 已搬入：電流步道 發電→輸配電→儲能→燃料電池
    { id: 'ai', name: 'AI 伺服器園區', batch: 'Z3', color: '#2f6fb0', rect: [-30, 30, -98, -42], gate: [0, -42], via: [[0, -35]],
      moves: ['3F 總台', '4F 機櫃拆解站與 7、8 站', '2F 實作教室 2–6', 'B2 機電 9–11', 'RF 太陽能 12', '4F 測試實驗室 13–14'], note: '資料中心主館＋附屬機電棟',
      open: 'Z3',   // Z3 已搬入：總台＋14 站（站點座標在 zoning.js aiServer）
      zones: [
        { id: 'plaza', name: '入口廣場・總台', rect: [-4, 10, -50, -44] },
        { id: 'main', name: '主館・中游（機櫃、網路、晶片、測試）', rect: [-26, -4, -80, -50] },
        { id: 'workshop', name: '實作教室・上游（晶圓→載板）', rect: [6, 22, -64, -50] },
        { id: 'mech', name: '機電棟・下游（散熱、電源）', rect: [-26, -4, -96, -82] },
        { id: 'grid', name: '電網・下游（輸電）', rect: [6, 22, -96, -82] },
      ],
      lanes: [[[0, -45], [0, -90]], [[0, -57], [9.4, -57]], [[0, -66], [-15.9, -66]], [[-15.9, -57.4], [-15.9, -73.6]], [[-22, -85], [16, -85]]] },
    { id: 'finance', name: '金融街', batch: 'Z4', color: '#b03a3a', rect: [-110, -45, -45, 15], gate: [-45, -10], via: [[-40, -10]],
      moves: ['數據播報牆＋分析師', '總經簡報牆', '量化證據桌'], note: '量化只當證據層，不是買賣訊號', open: 'Z4', lane: [[-48, -10], [-62, -10], [-62, -22.6], [-88, -22.6]] },
    { id: 'gov', name: '治理監控中心', batch: 'Z5', color: '#5b43a8', rect: [45, 95, -98, -58], gate: [45, -64], via: [[40, -35], [40, -64]],
      moves: ['多角色治理監控室', '秘書派工台'], note: '健康燈號、關卡、紀錄鏈', open: 'Z5', lane: [[48, -64], [62, -64], [62, -78.6], [82, -78.6]] },
    { id: 'create', name: '創作區', batch: 'Z5', color: '#2e8a62', rect: [-95, -45, -98, -58], gate: [-45, -64], via: [[-40, -35], [-40, -64]],
      moves: ['AI 創作互動台', '作品展示牆'], note: 'AI 出草稿、人來改', open: 'Z5', lane: [[-48, -64], [-62, -64], [-62, -78.6], [-82, -78.6]] },
    { id: 'life', name: '生活活動區', batch: 'Z6', color: '#c0622a', rect: [45, 105, -11, 15], gate: [45, 4], via: [[40, 4]],
      moves: ['住宅休息艙', '戶外食堂露台', '活動會展廳', '公園跑道'], note: '休息、點餐、活動報名、跑圈都可記錄', open: 'Z6', lane: [[48, 4], [60, 4], [60, -6.6], [80, -6.6], [90, -6.6], [90, 10.6], [60, 10.6]] },
  ];
  const ORDER = ['Z1', 'Z2', 'Z3', 'Z4', 'Z5', 'Z6'];

  /* ---------- 主大樓基地（1F 格子管的範圍）與出口 ---------- */
  const SITE = { rect: [-34.6, 34.6, -20.6, 29.8], building: [-17, 17, -11, 11] };
  // 基地裡三個接大道的出口，都在外觀檔的可走範圍內：人行道東端（過車道口）、人行道西端、北側草地中間（過雨水花園木棧道）
  const EXITS = { XE: [18.3, 16.9], XW: [-33.8, 16.9], XN: [0, -14.9] };

  /* ---------- 環園大道與支線：線段＋半寬 ---------- */
  const RING = { S: 16.9, N: -35, E: 40, W: -40, half: 2, south: 1.2 };
  const SEGS = [
    { a: EXITS.XE, b: [RING.E, RING.S], hw: RING.south, kind: '人行道延伸' },
    { a: [RING.W, RING.S], b: EXITS.XW, hw: RING.south, kind: '人行道延伸' },
    { a: [RING.E, RING.S], b: [RING.E, RING.N], hw: RING.half, kind: '環園大道' },
    { a: [RING.W, RING.S], b: [RING.W, RING.N], hw: RING.half, kind: '環園大道' },
    { a: [RING.W, RING.N], b: [RING.E, RING.N], hw: RING.half, kind: '環園大道' },
    { a: EXITS.XN, b: [0, RING.N], hw: 1.5, kind: '北側連絡道' },
  ];
  // 支線：大道上的岔點 → 轉折 → 區門 → 進區 3 m
  DISTRICTS.forEach(d => {
    const pts = [...d.via, d.gate], [x0, x1, z0, z1] = d.rect, g = d.gate;
    const inward = g[0] === x0 ? [3, 0] : g[0] === x1 ? [-3, 0] : g[1] === z0 ? [0, 3] : [0, -3];
    pts.push([g[0] + inward[0], g[1] + inward[1]]);
    for (let i = 0; i + 1 < pts.length; i++) SEGS.push({ a: pts[i], b: pts[i + 1], hw: 1.5, kind: '支線', to: d.id });
    d.spur = pts;
  });
  const WORLD = [-118, 118, -106, 30];   // 地面範圍（含南邊街道）

  const inRect = (x, z, r, pad = 0) => x >= r[0] - pad && x <= r[1] + pad && z >= r[2] - pad && z <= r[3] + pad;
  function segDist(x, z, a, b) { const dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz; let t = L ? ((x - a[0]) * dx + (z - a[1]) * dz) / L : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(x - (a[0] + dx * t), z - (a[1] + dz * t)); }
  const HEDGE = 0.9;   // 區域邊上一圈矮樹籬：只有區門那一段可以進出
  const inGrid = (x, z) => inRect(x, z, SITE.rect, -0.1);

  // 各區搬進來的設備佔地（例如電力公園四站）：由畫面檔登記，走路時繞開
  const BLOCKS = [];
  function block(rect, tag) { BLOCKS.push({ rect, tag: tag || '' }); }
  function unblock(tag) { for (let i = BLOCKS.length - 1; i >= 0; i--) if (BLOCKS[i].tag === tag) BLOCKS.splice(i, 1); }
  // 大樓基地外能不能走（基地裡回傳 null，交給 1F 格子）
  function walk(x, z) {
    if (BLOCKS.length && !inGrid(x, z) && BLOCKS.some(b => inRect(x, z, b.rect))) return false;
    if (SEGS.some(s => segDist(x, z, s.a, s.b) <= s.hw)) return true;
    if (inGrid(x, z)) return null;
    return DISTRICTS.some(d => inRect(x, z, d.rect, -HEDGE));
  }
  function at(x, z) { return DISTRICTS.find(d => inRect(x, z, d.rect)) || null; }
  function nameAt(x, z) {
    const d = at(x, z); if (d) { const zn = (d.zones || []).find(q => inRect(x, z, q.rect)); return zn ? `${d.name}・${zn.name.split('・')[0]}` : d.name; }
    const s = SEGS.find(q => segDist(x, z, q.a, q.b) <= q.hw && !inGrid(x, z)); if (!s) return '';
    return s.kind === '支線' ? `往${DISTRICTS.find(q => q.id === s.to).name}` : s.kind;
  }
  function distRect(x, z, r) { const dx = Math.max(r[0] - x, 0, x - r[1]), dz = Math.max(r[2] - z, 0, z - r[3]); return Math.hypot(dx, dz); }

  /* ---------- 分區載入（有遲滯：60 m 內蓋、80 m 外藏、室內全藏） ---------- */
  const LOAD = { near: 60, far: 80 };
  const BUDGET = { calls: 150, tris: 150000, lights: 2 };
  function loadStep(prev, p, { indoor = false } = {}) {
    const out = {};
    DISTRICTS.forEach(d => {
      const was = prev && prev[d.id] === 'near', dist = distRect(p.x, p.z, d.rect);
      out[d.id] = indoor ? (was ? 'hidden' : 'hidden') : dist <= LOAD.near || (was && dist <= LOAD.far) ? 'near' : 'far';
    });
    return out;
  }

  /* ---------- 一鍵走到某一區：路網最短路 ---------- */
  // 節點：出口、大道轉角、岔點、轉折、區門、區內；基地裡的出口之間走 1F 格子（grid=true）
  function graph() {
    const N = new Map(), E = [], key = p => p[0].toFixed(1) + ',' + p[1].toFixed(1);
    const node = p => { const k = key(p); if (!N.has(k)) N.set(k, { k, x: p[0], z: p[1], adj: [] }); return N.get(k); };
    const link = (a, b, grid = false) => { const A = node(a), B = node(b), w = Math.hypot(a[0] - b[0], a[1] - b[1]) * (grid ? 1.3 : 1); A.adj.push({ n: B, w, grid }); B.adj.push({ n: A, w, grid }); };
    // 大道上的岔點要切進線段：把每條大道線段依沿線的點分段
    const stops = [...DISTRICTS.map(d => d.spur[0]), [RING.E, RING.S], [RING.W, RING.S], [RING.E, RING.N], [RING.W, RING.N], [0, RING.N]];
    SEGS.filter(s => s.kind !== '支線').forEach(s => {
      const on = stops.filter(p => segDist(p[0], p[1], s.a, s.b) < 0.01), L = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]);
      const ts = [s.a, ...on, s.b].map(p => ({ p, t: Math.hypot(p[0] - s.a[0], p[1] - s.a[1]) / L })).sort((u, v) => u.t - v.t);
      for (let i = 0; i + 1 < ts.length; i++) if (ts[i + 1].t - ts[i].t > 1e-6) link(ts[i].p, ts[i + 1].p);
    });
    DISTRICTS.forEach(d => { for (let i = 0; i + 1 < d.spur.length; i++) link(d.spur[i], d.spur[i + 1]); link(d.spur[d.spur.length - 1], center(d)); });
    link(EXITS.XE, EXITS.XW, true); link(EXITS.XE, EXITS.XN, true); link(EXITS.XW, EXITS.XN, true);
    return { N, node, key };
  }
  const center = d => [(d.rect[0] + d.rect[1]) / 2, (d.rect[2] + d.rect[3]) / 2];
  function nearestNode(G, p) {   // 起點接進路網：在基地裡接三個出口（走格子），在外面接最近的節點
    let best = null; G.N.forEach(n => { const d = Math.hypot(n.x - p.x, n.z - p.z); if (!best || d < best.d) best = { n, d }; }); return best.n;
  }
  function route(from, id) {
    const home = id === 'site', d = home ? { name: '主大樓' } : DISTRICTS.find(q => q.id === id); if (!d) return null;
    const G = graph(), inside = inGrid(from.x, from.z) && walk(from.x, from.z) !== true;
    if (home && inside) return { id, name: d.name, pts: [], length: 0 };
    let goal = home ? null : G.N.get(G.key(center(d)));
    const starts = inside ? Object.values(EXITS).map(e => ({ n: G.N.get(G.key(e)), w: Math.hypot(e[0] - from.x, e[1] - from.z) * 1.3, grid: true }))
      : [{ n: at(from.x, from.z) ? G.N.get(G.key(at(from.x, from.z).spur[at(from.x, from.z).spur.length - 1])) : nearestNode(G, from), w: 0, grid: false }];   // 在某區裡：從那區的區門內側出發，不先走回中心
    const dist = new Map(), prev = new Map(), Q = [];
    starts.forEach(s => { dist.set(s.n.k, s.w); prev.set(s.n.k, { from: null, grid: s.grid }); Q.push(s.n); });
    while (Q.length) {
      Q.sort((a, b) => dist.get(a.k) - dist.get(b.k)); const u = Q.shift(); if (u === goal) break;
      if (home && Object.values(EXITS).some(e => G.key(e) === u.k)) { goal = u; break; }   // 回主大樓：先到最近的出口，之後走 1F 格子
      u.adj.forEach(e => { const nd = dist.get(u.k) + e.w; if (nd < (dist.has(e.n.k) ? dist.get(e.n.k) : Infinity)) { dist.set(e.n.k, nd); prev.set(e.n.k, { from: u, grid: e.grid }); if (!Q.includes(e.n)) Q.push(e.n); } });
    }
    if (!goal || !dist.has(goal.k)) return null;
    const pts = []; let k = goal; while (k) { const pv = prev.get(k.k); pts.unshift({ x: k.x, z: k.z, grid: pv.grid }); k = pv.from; }
    return { id, name: d.name, pts, length: Math.round(dist.get(goal.k)) };
  }

  // 兩點之間直線走得通嗎（每 0.4 m 檢查一次；基地裡的點交給 1F 格子，算通）
  function clear(a, b) {
    const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.4));
    for (let i = 1; i < n; i++) { const t = i / n, w = walk(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t); if (w === false) return false; }
    return true;
  }
  const inSiteGrid = p => inGrid(p.x, p.z) && walk(p.x, p.z) !== true;
  // 任意兩點的走法（1F）：兩點都在基地裡回傳 null（照舊用 1F 格子）；否則回傳路點，grid=true 的那段走 1F 格子
  const lanesOf = d => (d.lanes || []).concat(d.lane ? [d.lane] : []);
  // 區內走法：沿區內步道（lanes）繞開設備。步道線段在交叉點、起訖點的投影點切開成路網，用最短路；沒有步道的區直接走
  function inner(d, a, b) {
    if (clear(a, b)) return [b];
    const L = lanesOf(d); if (!L.length) { const c = center(d), C = { x: c[0], z: c[1] }; return clear(a, C) && clear(C, b) ? [C, b] : [b]; }
    const segs = []; L.forEach(l => { for (let i = 0; i + 1 < l.length; i++) segs.push({ p: { x: l[i][0], z: l[i][1] }, q: { x: l[i + 1][0], z: l[i + 1][1] }, on: [] }); });
    const proj = (s, p) => { const dx = s.q.x - s.p.x, dz = s.q.z - s.p.z, L2 = dx * dx + dz * dz, t = L2 ? Math.max(0, Math.min(1, ((p.x - s.p.x) * dx + (p.z - s.p.z) * dz) / L2)) : 0; return { t, x: s.p.x + dx * t, z: s.p.z + dz * t }; };
    const nodes = [], node = (x, z) => { let n = nodes.find(q => Math.abs(q.x - x) < 0.05 && Math.abs(q.z - z) < 0.05); if (!n) { n = { x, z, adj: [] }; nodes.push(n); } return n; };
    const link = (u, v) => { if (u === v) return; const w = Math.hypot(u.x - v.x, u.z - v.z); u.adj.push({ n: v, w }); v.adj.push({ n: u, w }); };
    segs.forEach(s => { s.on.push({ t: 0, n: node(s.p.x, s.p.z) }, { t: 1, n: node(s.q.x, s.q.z) }); });
    segs.forEach((s, i) => segs.forEach((o, j) => { if (j <= i) return; [o.p, o.q].forEach(e => { const r = proj(s, e); if (Math.hypot(r.x - e.x, r.z - e.z) < 0.05) s.on.push({ t: r.t, n: node(e.x, e.z) }); }); [s.p, s.q].forEach(e => { const r = proj(o, e); if (Math.hypot(r.x - e.x, r.z - e.z) < 0.05) o.on.push({ t: r.t, n: node(e.x, e.z) }); });
      // 十字交叉
      const d1x = s.q.x - s.p.x, d1z = s.q.z - s.p.z, d2x = o.q.x - o.p.x, d2z = o.q.z - o.p.z, den = d1x * d2z - d1z * d2x; if (Math.abs(den) < 1e-9) return;
      const t = ((o.p.x - s.p.x) * d2z - (o.p.z - s.p.z) * d2x) / den, u = ((o.p.x - s.p.x) * d1z - (o.p.z - s.p.z) * d1x) / den;
      if (t > 0 && t < 1 && u > 0 && u < 1) { const n = node(s.p.x + d1x * t, s.p.z + d1z * t); s.on.push({ t, n }); o.on.push({ t: u, n }); } }));
    const A = { x: a.x, z: a.z, adj: [] }, B = { x: b.x, z: b.z, adj: [] };
    [A, B].forEach(E => segs.forEach(s => { const r = proj(s, E); const n = node(r.x, r.z); s.on.push({ t: r.t, n }); }));
    segs.forEach(s => { s.on.sort((u, v) => u.t - v.t); for (let i = 0; i + 1 < s.on.length; i++) link(s.on[i].n, s.on[i + 1].n); });
    [A, B].forEach(E => nodes.forEach(n => { if (Math.hypot(n.x - E.x, n.z - E.z) < 40 && clear(E, n)) link(E, n); }));
    const dist = new Map([[A, 0]]), prev = new Map(), Q = [A];
    while (Q.length) { Q.sort((u, v) => dist.get(u) - dist.get(v)); const u = Q.shift(); if (u === B) break; u.adj.forEach(e => { const nd = dist.get(u) + e.w; if (nd < (dist.has(e.n) ? dist.get(e.n) : Infinity)) { dist.set(e.n, nd); prev.set(e.n, u); if (!Q.includes(e.n)) Q.push(e.n); } }); }
    if (!dist.has(B)) return [b];
    const out = []; let k = B; while (k && k !== A) { out.unshift(k === B ? b : { x: k.x, z: k.z }); k = prev.get(k); }
    return out;
  }
  // 任意兩點的走法（1F）：兩點都在基地裡回傳 null（照舊用 1F 格子）；否則回傳路點，grid=true 的那段走 1F 格子
  // 進出某區都經過區門內側那一點（gate），區內走 inner()
  function pathTo(from, to) {
    const fin = inSiteGrid(from), tin = inSiteGrid(to), fd = at(from.x, from.z), td = at(to.x, to.z), T = { x: to.x, z: to.z };
    if (fin && tin) return null;
    const gateIn = d => { const g = d.spur[d.spur.length - 1]; return { x: g[0], z: g[1] }; };
    if (td && fd === td) return inner(td, from, T);
    let start = from, pre = [];
    if (fd) { const g = gateIn(fd); pre = inner(fd, from, g); start = g; }
    let mid;
    if (td) { const r = route(start, td.id); if (!r) return null; mid = r.pts.slice(0, -1); const g = gateIn(td); if (!mid.length || Math.hypot(mid[mid.length - 1].x - g.x, mid[mid.length - 1].z - g.z) > 0.05) mid.push(g); mid = mid.concat(inner(td, g, T)); }
    else if (tin) { const r = route(start, 'site'); if (!r) return null; mid = [...r.pts, { ...T, grid: true }]; }
    else mid = [T];
    if (fd && mid.length && Math.hypot(mid[0].x - start.x, mid[0].z - start.z) < 0.05) mid.shift();
    return pre.concat(mid);
  }

  const API = { lanesOf, DISTRICTS, ORDER, SITE, EXITS, RING, SEGS, WORLD, LOAD, BUDGET, HEDGE, BLOCKS, inRect, segDist, distRect, walk, at, nameAt, loadStep, route, center, block, unblock, clear, pathTo, inner };
  if (typeof module === 'object' && module.exports) module.exports = API;
  root.YUYU_DISTRICTS = API;
})(typeof window !== 'undefined' ? window : globalThis);
