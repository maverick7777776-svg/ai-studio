/* 開放世界分區（Z1：環園大道＋分區載入框架）——純資料與規則，瀏覽器與 node 測試共用
 * 2026-12-15 老闆批准 PR #136 分區圖（選 A，含東南側生活活動區），開始真的建造。
 * 這一批（Z1）只做：
 *   - 六個區域的位置、區門、環園大道與支線（同一個平面、和主大樓相連）
 *   - 走得到：大樓基地外，照這裡的步道與區域範圍判斷能不能走（基地裡照舊用 1F 格子）
 *   - 分區載入：走近 60 m 才蓋細節、離開 80 m 或進室內就藏起來；遠處只畫低面數輪廓（LOD）
 *   - 每區手機預算：繪製 ≤150、三角形 ≤15 萬、點光 ≤2
 *   - 全區小地圖、一鍵走到某一區（route）
 * 場館本身照 PR #136 順序在 Z2–Z6 原樣搬進來（功能與資料不重做）。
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
      moves: ['3F 總台', '4F 機櫃拆解站與 7、8 站', '2F 實作教室 2–6', 'B2 機電 9–11', 'RF 太陽能 12', '4F 測試實驗室 13–14'], note: '資料中心主館＋附屬機電棟' },
    { id: 'finance', name: '金融街', batch: 'Z4', color: '#b03a3a', rect: [-110, -45, -45, 15], gate: [-45, -10], via: [[-40, -10]],
      moves: ['3F 數據播報牆＋分析師', '總經簡報分頁', '3F 量化證據桌', '法說簡報室、瓶頸地圖牆'], note: '量化只當證據層，不是買賣訊號' },
    { id: 'gov', name: '治理監控中心', batch: 'Z5', color: '#5b43a8', rect: [45, 95, -98, -58], gate: [45, -64], via: [[40, -35], [40, -64]],
      moves: ['6F 多角色治理監控室', 'AI 員工公司監控'], note: '健康燈號、關卡、紀錄鏈' },
    { id: 'create', name: '創作區', batch: 'Z5', color: '#2e8a62', rect: [-95, -45, -98, -58], gate: [-45, -64], via: [[-40, -35], [-40, -64]],
      moves: ['5F AI 創作互動台', '錄音／剪輯音效間', '貼圖草稿桌'], note: 'AI 出草稿、人來改' },
    { id: 'life', name: '生活活動區', batch: 'Z6', color: '#c0622a', rect: [45, 105, -11, 15], gate: [45, 4], via: [[40, 4]],
      moves: ['住宅休息艙', '戶外食堂露台（菜單接 9F 廚房，不另蓋廚房）', '活動會展廳', '公園跑道'], note: '靠健身房、廚房與晨跑動線' },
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
    const d = at(x, z); if (d) return d.name;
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
  function pathTo(from, to) {
    const fin = inSiteGrid(from), tin = inSiteGrid(to), fd = at(from.x, from.z), td = at(to.x, to.z), T = { x: to.x, z: to.z };
    if (fin && tin) return null;
    if (td) {
      if (fd === td) { const c = center(td), C = { x: c[0], z: c[1] }; return clear(from, T) ? [T] : [C, T]; }
      const r = route(from, td.id); if (!r) return null; const pts = r.pts.slice(), last = pts[pts.length - 1];
      if (!clear(last, T)) { const g = td.spur[td.spur.length - 1]; if (clear({ x: g[0], z: g[1] }, T)) pts.pop(); }
      return out(pts.concat([T]));
    }
    if (tin) { const r = route(from, 'site'); if (!r) return null; return out([...r.pts, { ...T, grid: true }]); }
    return [T];
    function out(pts) {   // 人在某區裡、被設備擋住：先走到區中央再出發
      if (fd && pts.length && !pts[0].grid && !clear(from, pts[0])) { const c = center(fd); pts.unshift({ x: c[0], z: c[1] }); }
      return pts;
    }
  }

  const API = { DISTRICTS, ORDER, SITE, EXITS, RING, SEGS, WORLD, LOAD, BUDGET, HEDGE, BLOCKS, inRect, segDist, distRect, walk, at, nameAt, loadStep, route, center, block, unblock, clear, pathTo };
  if (typeof module === 'object' && module.exports) module.exports = API;
  root.YUYU_DISTRICTS = API;
})(typeof window !== 'undefined' ? window : globalThis);
