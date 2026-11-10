/* 餘裕之境：大樓外觀＋基地環境（照 Quan 2026-11-10 給的 BD01「完整外觀建模圖」重做）
 *
 * BD01 的規則：概念圖定風格，尺寸圖定幾何、層數、方向和物件位置（數字優先於參考圖）。
 * 所以這支檔案直接用 BD01 的公尺數字建模：X 東、Y 北、Z 上，原點在大樓西南角，大樓 32×24，屋頂 +34.20。
 * 最後整組轉成辦公室場景座標：x = (X−16)·W/32、y = Z·SV、z = −(Y−12)·D/24
 * （南面朝 +z、東面朝 +x，鏡頭從東南方看）。垂直放大 SV 倍讓 Q 版室內放得下；
 * 樹、座椅、路燈這些圓的或有比例的東西另外補償，保持等比例（PS 倍）。
 *
 * 介面：window.OFFICE_FACADE.build(ctx) → { group, env, building, setFloorGlow(i,k), setNight(n), tick(t,dt) }
 *   ctx = { THREE, W, D, renderer }（有 renderer 才做環境反射）
 */
(function () {
'use strict';
const SV = 1.2;                                            // 垂直放大倍率
const LEVELS = [0, 4.8, 9, 13.2, 17.4, 21.6, 25.8, 30, 34.2];   // B07 地上八層對齊標高
window.YUYU_LEVELS = LEVELS.map(z => z * SV);              // 給 office3d.js 排樓層
const RF = 34.2;

/* ---------- BD01 數字（括號是圖號） ---------- */
const BD = {
  finX: [4, 12, 20, 28], finY: [4, 12, 20],                // B01–B04：成對遮陽在每隔一根直框
  pvX: [2, 5.5, 9, 12.5], pvY: [2, 6, 10, 14, 18], pvW: 3.1, pvD: 3.4, pvTop: 34.65,   // B06
  mech: { x0: 22, y0: 14, s: 8, top: 37.2, fans: [[24, 18], [27.8, 18]], fanTop: 37.35 },
  trees: [[-5.5, -2], [-5.5, 8], [-5.5, 20], [-5.5, 29], [5, 29], [16, 29], [28, 29], [3, -3.1], [28, -3.1], [37, 28]],   // B14
  benches: [[-5, 5, 90], [8, 27.5, 180], [24, 27.5, 180], [8, -1, 0], [26, -1, 0]],
  lamps: [[-2, -4.5], [31, -4.5], [-7.2, 8], [-7.2, 24], [7.5, 31], [28.5, 31]],
  pathLights: [[-1, -4.8], [10, -4.8], [22, -4.8], [33, -4.8]],
  bollards: [[12, -5.25], [20, -5.25]],
  bins: [[-6.5, 2, '回收'], [-5.6, 2, '一般']], bike: [-5, 10], art: [-5.5, 15], wayfind: [10, -4.5],
};

/* 固定亂數：每次開都長得一樣 */
function rng(seed) { return () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

function build(ctx) {
  const T = ctx.THREE, W = ctx.W || 34, D = ctx.D || 22, R = ctx.renderer || null;
  const sx = W / 32, sz = D / 24, PS = 1.1;
  const ANI = R ? Math.min(8, R.capabilities.getMaxAnisotropy()) : 4;

  /* ===================== 貼圖（全部用程式畫，不靠外部檔） ===================== */
  function ctex(w, h, draw, rep) {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
    const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = ANI;
    if (rep) t.repeat.set(1 / rep, 1 / rep);
    return t;
  }
  const speck = (x, w, h, r, n, lo, hi, a0, a1, sz2 = 1) => { for (let i = 0; i < n; i++) { const v = lo + r() * (hi - lo) | 0; x.fillStyle = `rgba(${v},${v},${v},${a0 + r() * (a1 - a0)})`; const s = r() < 0.08 ? sz2 + 1 : sz2; x.fillRect(r() * w, r() * h, s, s); } };
  const pavingTex = (seed, n, grout, rep, warm) => ctex(512, 512, (x, w, h) => {
    const r = rng(seed); x.fillStyle = '#f2f0ea'; x.fillRect(0, 0, w, h);
    const s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = 228 + r() * 24 | 0; x.fillStyle = `rgb(${v},${v - 2},${v - (warm ? 10 : 5)})`; x.fillRect(i * s, j * s, s, s); }
    speck(x, w, h, r, 9000, 150, 255, 0.05, 0.22);
    x.fillStyle = grout; for (let i = 0; i <= n; i++) { x.fillRect(i * s - 1.5, 0, 3, h); x.fillRect(0, i * s - 1.5, w, 3); }
  }, rep);
  const TX = {
    paving: pavingTex(11, 4, 'rgba(120,114,100,.42)', 2.4),           // 0.6 m 方磚
    path: pavingTex(12, 8, 'rgba(130,112,86,.38)', 2.4, true),        // 0.3 m 暖色步道磚
    walk: pavingTex(13, 6, 'rgba(110,108,100,.45)', 2.4),             // 人行道 0.4 m 磚
    deck: pavingTex(14, 3, 'rgba(110,112,104,.35)', 3),               // 屋頂防水層分格
    asphalt: ctex(512, 512, (x, w, h) => { const r = rng(5); x.fillStyle = '#c4c4c4'; x.fillRect(0, 0, w, h); speck(x, w, h, r, 16000, 110, 255, 0.25, 0.6, 1); }, 5),
    lawn: ctex(512, 512, (x, w, h) => {
      const r = rng(9); x.fillStyle = '#e4eedb'; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? 'rgba(255,255,255,.12)' : 'rgba(20,60,10,.07)'; x.fillRect(0, i * h / 4, w, h / 4); }   // 割草條紋
      for (let i = 0; i < 16000; i++) { const g = 130 + r() * 110 | 0; x.fillStyle = `rgba(${g * 0.62 | 0},${g},${g * 0.45 | 0},${0.18 + r() * 0.3})`; x.fillRect(r() * w, r() * h, 1, 2 + r() * 3); }
    }, 8),
    stone: ctex(512, 512, (x, w, h) => {
      const r = rng(3); x.fillStyle = '#ececec'; x.fillRect(0, 0, w, h); speck(x, w, h, r, 26000, 150, 255, 0.25, 0.65, 1);
      x.strokeStyle = 'rgba(255,255,255,.22)'; x.lineWidth = 1.5; for (let i = 0; i < 7; i++) { x.beginPath(); let px = r() * w, py = r() * h; x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (r() - 0.5) * 120; py += (r() - 0.5) * 120; x.lineTo(px, py); } x.stroke(); }
    }, 2),
    brushed: ctex(256, 256, (x, w, h) => { const r = rng(7); x.fillStyle = '#dadada'; x.fillRect(0, 0, w, h); for (let i = 0; i < 520; i++) { const v = 175 + r() * 80 | 0; x.fillStyle = `rgba(${v},${v},${v},${0.2 + r() * 0.4})`; x.fillRect(r() * w, 0, 1 + r() * 1.6, h); } }, 1),
    wood: ctex(512, 128, (x, w, h) => {
      const r = rng(21); x.fillStyle = '#e8d2b4'; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 70; i++) { const y = r() * h, a = 0.08 + r() * 0.2; x.strokeStyle = `rgba(120,80,40,${a})`; x.lineWidth = 0.6 + r() * 1.8; x.beginPath(); x.moveTo(0, y); for (let k = 1; k <= 8; k++) x.lineTo(k * w / 8, y + Math.sin(k * 1.3 + i) * 2.5); x.stroke(); }
    }),
    pv: ctex(256, 256, (x, w, h) => {
      const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#2f5a94'); g.addColorStop(0.45, '#1a335f'); g.addColorStop(1, '#284c82'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.fillStyle = 'rgba(190,210,240,.5)'; for (let i = 0; i <= 12; i++) x.fillRect(i * w / 12 - 0.5, 0, 1, h); for (let j = 0; j <= 16; j++) x.fillRect(0, j * h / 16 - 0.5, w, 1);
      x.fillStyle = '#c9cfd6'; x.fillRect(w / 2 - 2, 0, 4, h); x.fillRect(0, h / 2 - 2, w, 4);
    }),
    glow: ctex(128, 128, (x, w, h) => { const g = x.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }),
  };
  TX.pv.wrapS = TX.pv.wrapT = T.ClampToEdgeWrapping; TX.glow.wrapS = TX.glow.wrapT = T.ClampToEdgeWrapping;
  TX.wood.repeat.set(1, 1);

  /* ===================== 環境反射：一個簡單的天空球，給玻璃和金屬反射 ===================== */
  let envTex = null;
  if (R && T.PMREMGenerator) {
    try {
      const s = new T.Scene(), g = new T.SphereGeometry(50, 48, 24), p = g.attributes.position, col = [];
      const top = new T.Color(0x6f9ed8), hor = new T.Color(0xf6e8d2), gnd = new T.Color(0x7d8379), c = new T.Color();
      for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 50; if (y > 0) c.copy(hor).lerp(top, Math.pow(y, 0.55)); else c.copy(hor).lerp(gnd, Math.min(1, -y * 5)); col.push(c.r, c.g, c.b); }
      g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
      s.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
      const sun = new T.Mesh(new T.SphereGeometry(5, 16, 8), new T.MeshBasicMaterial({ color: 0xfff0d6 })); sun.position.set(-28, 30, 22); s.add(sun);
      const pm = new T.PMREMGenerator(R); envTex = pm.fromScene(s, 0.03).texture; pm.dispose(); g.dispose();
    } catch (e) { envTex = null; }
  }

  /* ===================== 材質（B13 色號、粗糙度、金屬度） ===================== */
  const MS = (o, refl) => new T.MeshStandardMaterial(Object.assign(refl && envTex ? { envMap: envTex, envMapIntensity: refl } : {}, o));
  const M = {
    frame: MS({ color: 0x38423f, roughness: 0.48, metalness: 0.65 }, 1),                 // 框架：黑灰霧面金屬
    fin: MS({ color: 0x997747, roughness: 0.42, metalness: 0.65, map: TX.brushed }, 1),  // 遮陽：金銅色拉絲
    bronze: MS({ color: 0xa8824f, roughness: 0.36, metalness: 0.7, map: TX.brushed }, 1), // 雨棚、女兒牆蓋、門把
    bronze2: MS({ color: 0xb08a50, roughness: 0.3, metalness: 0.75, side: T.DoubleSide }, 1),   // 雕塑
    charcoal: MS({ color: 0x4a514d, roughness: 0.8, metalness: 0.05, map: TX.stone }, 0.25),   // 轉角石柱、基座、女兒牆、擋牆
    stone: MS({ color: 0x929a8d, roughness: 0.9, map: TX.stone }),                       // 招牌牆、雕塑底座
    deck: MS({ color: 0xbfc2b9, roughness: 0.95, map: TX.deck }),
    planter: MS({ color: 0x555c58, roughness: 0.85, map: TX.stone }),
    pv: MS({ color: 0xffffff, roughness: 0.22, metalness: 0.4, map: TX.pv }, 1),
    alu: MS({ color: 0xc8cdce, roughness: 0.32, metalness: 0.85 }, 1),
    louver: MS({ color: 0x4a534f, roughness: 0.5, metalness: 0.55 }, 0.8),
    dark: MS({ color: 0x23282a, roughness: 0.7, metalness: 0.3 }, 0.4),
    wood: MS({ color: 0xb28a58, roughness: 0.8, map: TX.wood }),
    metal: MS({ color: 0x3a4840, roughness: 0.5, metalness: 0.55 }, 0.8),
    door: MS({ color: 0x5a645f, roughness: 0.55, metalness: 0.35 }, 0.6),
    paving: MS({ color: 0xdedbd2, roughness: 0.92, map: TX.paving }),
    path: MS({ color: 0xe6dbc6, roughness: 0.9, map: TX.path }),
    walk: MS({ color: 0xd2cfc5, roughness: 0.92, map: TX.walk }),
    curb: MS({ color: 0xb4b6ae, roughness: 0.9, map: TX.stone }),
    asphalt: MS({ color: 0x7a8380, roughness: 0.96, map: TX.asphalt }),
    paint: MS({ color: 0xf0efe8, roughness: 0.7 }),
    tactile: MS({ color: 0xe2b43c, roughness: 0.7 }),
    lawn: MS({ color: 0xa6c48a, roughness: 1, map: TX.lawn }),
    soil: MS({ color: 0x6e5a48, roughness: 1, map: TX.stone }),
    pebble: MS({ color: 0xa4aaa8, roughness: 0.85, map: TX.stone }),
    plinth: MS({ color: 0x5c625e, roughness: 0.9, map: TX.stone }),
    trunk: MS({ color: 0x6e5440, roughness: 0.9 }),
    leafD: MS({ color: 0x4b6a41, roughness: 0.85 }),                                      // 植栽：深中淺三層綠
    leafM: MS({ color: 0x6a8758, roughness: 0.85 }),
    leafL: MS({ color: 0x9ab47c, roughness: 0.85 }),
    fPink: MS({ color: 0xec9bb8, roughness: 0.8 }), fLav: MS({ color: 0xa88fda, roughness: 0.8 }),
    fWhite: MS({ color: 0xf5f1e6, roughness: 0.8 }), fYel: MS({ color: 0xf1c75b, roughness: 0.8 }),
    lamp: MS({ color: 0xfff4de, emissive: 0xffc489, emissiveIntensity: 0.2, roughness: 0.4 }),     // 路燈 3500K
    pathLamp: MS({ color: 0xfff0d8, emissive: 0xffb46b, emissiveIntensity: 0.2, roughness: 0.4 }), // 步道燈 3000K
    strip: MS({ color: 0xfff4de, emissive: 0xffc489, emissiveIntensity: 0.3, roughness: 0.4 }),    // 雨棚線性燈
  };
  const REFL = ['frame', 'fin', 'bronze', 'bronze2', 'pv', 'alu', 'louver', 'metal', 'door'];
  // 玻璃每層一個材質：晚上有人的樓層，窗子透出暖光（B13 玻璃 #C4DAD5、粗糙 0.12、折射率 1.45）
  const glassMats = LEVELS.slice(0, 8).map(() => new T.MeshPhysicalMaterial({
    color: 0xc4dad5, roughness: 0.12, metalness: 0, ior: 1.45, transparent: true, opacity: 0.34, depthWrite: false, side: T.DoubleSide,
    emissive: 0xffc27a, emissiveIntensity: 0, envMap: envTex, envMapIntensity: 1.4,
  }));
  glassMats.forEach(m => (m.userData.k = 0.3));
  const poolMat = new T.MeshBasicMaterial({ map: TX.glow, color: 0xffd3a0, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending });

  /* ===================== 幾何累加器：同材質合併成一個網格 ===================== */
  const acc = new Map(); let TG = 'b';   // b＝大樓、e＝基地環境
  const bucket = m => { const k = TG + '|' + m; let o = acc.get(k); if (!o) acc.set(k, o = { p: [], n: [], u: [] }); return o; };
  const _a = new T.Vector3(), _b = new T.Vector3(), _c = new T.Vector3();
  // 四邊形：a→b→c→d 從外面看是逆時針；貼圖座標照公尺投影（地面用 XY，牆面用水平＋高度）
  function quad(m, a, b, c, d, uvs) {
    _a.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); _b.set(c[0] - a[0], c[1] - a[1], c[2] - a[2]); _c.crossVectors(_a, _b).normalize();
    const nx = _c.x, ny = _c.y, nz = _c.z, ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz);
    const uv = q => az >= ax && az >= ay ? [q[0], q[1]] : ay >= ax ? [ny < 0 ? q[0] : -q[0], q[2]] : [nx > 0 ? q[1] : -q[1], q[2]];
    const o = bucket(m), pts = [a, b, c, a, c, d], U = uvs ? [uvs[0], uvs[1], uvs[2], uvs[0], uvs[2], uvs[3]] : null;
    pts.forEach((q, i) => { o.p.push(q[0], q[1], q[2]); o.n.push(nx, ny, nz); const t = U ? U[i] : uv(q); o.u.push(t[0], t[1]); });
  }
  function box(m, x0, x1, y0, y1, z0, z1, skip = '') {
    if (!skip.includes('t')) quad(m, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]);
    if (!skip.includes('b')) quad(m, [x0, y1, z0], [x1, y1, z0], [x1, y0, z0], [x0, y0, z0]);
    if (!skip.includes('s')) quad(m, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]);
    if (!skip.includes('n')) quad(m, [x1, y1, z0], [x0, y1, z0], [x0, y1, z1], [x1, y1, z1]);
    if (!skip.includes('e')) quad(m, [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]);
    if (!skip.includes('w')) quad(m, [x0, y1, z0], [x0, y0, z0], [x0, y0, z1], [x0, y1, z1]);
  }
  const flat = (m, x0, x1, y0, y1, z) => quad(m, [x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]);
  function addGeo(m, geo, mtx) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone(); if (mtx) g.applyMatrix4(mtx);
    const o = bucket(m), P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv;
    for (let i = 0; i < P.count; i++) { o.p.push(P.getX(i), P.getY(i), P.getZ(i)); o.n.push(N.getX(i), N.getY(i), N.getZ(i)); if (U) o.u.push(U.getX(i), U.getY(i)); else o.u.push(0, 0); }
    g.dispose();
  }
  // 物件矩陣：底部中心在 (X,Y,Z)、繞 Z 軸轉 deg 度；抵銷整組的不等比縮放，物件本身等比放大 PS 倍
  const I4 = new T.Matrix4();
  const PM = (X, Y, Z = 0, deg = 0) => new T.Matrix4().makeTranslation(X, Y, Z).multiply(new T.Matrix4().makeScale(PS / sx, PS / sz, PS / SV)).multiply(new T.Matrix4().makeRotationZ(deg * Math.PI / 180));
  const L4 = (x, y, z) => new T.Matrix4().makeTranslation(x, y, z);
  const pbox = (m, Mx, cx, cy, z0, dx, dy, dz) => addGeo(m, new T.BoxGeometry(dx, dy, dz), Mx.clone().multiply(L4(cx, cy, z0 + dz / 2)));
  function pcyl(m, Mx, cx, cy, z0, r0, r1, h, seg = 14, open = false) { const g = new T.CylinderGeometry(r1, r0, h, seg, 1, open); g.rotateX(Math.PI / 2); g.translate(cx, cy, z0 + h / 2); addGeo(m, g, Mx); g.dispose(); }
  const _up = new T.Vector3(0, 1, 0);
  function pseg(m, Mx, p0, p1, r0, r1, seg = 7) {   // 兩點之間的圓柱（樹幹、分枝）
    const d = new T.Vector3().subVectors(p1, p0), L = d.length(); const g = new T.CylinderGeometry(r1, r0, L, seg);
    g.translate(0, L / 2, 0); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(_up, d.normalize())); g.translate(p0.x, p0.y, p0.z); addGeo(m, g, Mx); g.dispose();
  }
  // 一團葉子：凹凸的二十面體，法線朝外讓邊緣柔和
  function lump(r, seed, det = 1, squash = 0.9) {
    const g = new T.IcosahedronGeometry(r, det), p = g.attributes.position, n = g.attributes.normal, rr = rng(seed), cache = new Map();
    for (let i = 0; i < p.count; i++) {
      const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), key = Math.round(X * 997) + ',' + Math.round(Y * 997) + ',' + Math.round(Z * 997);
      let k = cache.get(key); if (k == null) { k = 0.84 + rr() * 0.3; cache.set(key, k); }
      p.setXYZ(i, X * k, Y * k, Z * k * squash); const l = Math.hypot(X, Y, Z) || 1; n.setXYZ(i, X / l, Y / l, Z / l);
    }
    return g;
  }
  const lumpAt = (m, Mx, x, y, z, r, seed, det = 1, squash = 0.9) => { const g = lump(r, seed, det, squash); g.translate(x, y, z); addGeo(m, g, Mx); g.dispose(); };

  const group = new T.Group(), building = new T.Group(), env = new T.Group();
  group.name = 'yuyu-facade'; group.add(env, building);
  // BD01 座標 → 場景座標
  group.rotation.x = -Math.PI / 2; group.scale.set(sx, sz, SV); group.position.set(-16 * sx, 0, 12 * sz);

  /* ===================== 大樓 ===================== */
  TG = 'b';
  const Lv = LEVELS;
  // ---- 玻璃（B07：窗下緣高於樓地板 0.12，窗頂避開上層外緣帶）；主入口、後勤門的位置挖開 ----
  const gS = (m, x0, x1, z0, z1) => quad(m, [x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]);
  const gN = (m, x0, x1, z0, z1) => quad(m, [x1, 24, z0], [x0, 24, z0], [x0, 24, z1], [x1, 24, z1]);
  const gW = (m, y0, y1, z0, z1) => quad(m, [0, y1, z0], [0, y0, z0], [0, y0, z1], [0, y1, z1]);
  const gE = (m, y0, y1, z0, z1) => quad(m, [32, y0, z0], [32, y1, z0], [32, y1, z1], [32, y0, z1]);
  for (let f = 0; f < 8; f++) {
    const m = 'glass' + f, z0 = Lv[f] + 0.12, z1 = Lv[f + 1] - 0.13;
    if (f === 0) { gS(m, 0, 15, z0, z1); gS(m, 17, 32, z0, z1); gS(m, 15, 17, 3.28, z1); gS(m, 15, 17, 0, 3.2); }   // 主入口雙扇玻璃門
    else gS(m, 0, 32, z0, z1);
    if (f === 0) { gN(m, 0, 19.1, z0, z1); gN(m, 20.9, 32, z0, z1); gN(m, 19.1, 20.9, 2.76, z1); }
    else gN(m, 0, 32, z0, z1);
    gW(m, 0, 24, z0, z1); gE(m, 0, 24, z0, z1);
  }
  // ---- 直框：4 m 模數，面寬 0.18、深 0.12（B08）；入口和後勤門那根只做到門頂上方 ----
  for (let x = 4; x < 32; x += 4) {
    box('frame', x - 0.09, x + 0.09, -0.06, 0.06, x === 16 ? 3.28 : 0, RF, 'tb');
    box('frame', x - 0.09, x + 0.09, 23.94, 24.06, x === 20 ? 2.76 : 0, RF, 'tb');
  }
  for (let y = 4; y < 24; y += 4) { box('frame', -0.06, 0.06, y - 0.09, y + 0.09, 0, RF, 'tb'); box('frame', 31.94, 32.06, y - 0.09, y + 0.09, 0, RF, 'tb'); }
  // ---- 橫框：每層離地約 1.1 m 一道細框（B01 立面上的細線） ----
  for (let f = 0; f < 8; f++) {
    const z = Lv[f] + (f ? 1.1 : 1.2), z1 = z + 0.05;
    if (f === 0) { box('frame', 0, 15, -0.04, 0.04, z, z1, 'ew'); box('frame', 17, 32, -0.04, 0.04, z, z1, 'ew'); box('frame', 0, 19.1, 23.96, 24.04, z, z1, 'ew'); box('frame', 20.9, 32, 23.96, 24.04, z, z1, 'ew'); }
    else { box('frame', 0, 32, -0.04, 0.04, z, z1, 'ew'); box('frame', 0, 32, 23.96, 24.04, z, z1, 'ew'); }
    box('frame', -0.04, 0.04, 0, 24, z, z1, 'sn'); box('frame', 31.96, 32.04, 0, 24, z, z1, 'sn');
  }
  // ---- 樓板外緣帶 0.25 m、基座、女兒牆、銅蓋 ----
  const ring = (m, z0, z1, out, inn) => {
    box(m, -out, 32 + out, -out, inn, z0, z1); box(m, -out, 32 + out, 24 - inn, 24 + out, z0, z1);
    box(m, -out, inn, inn, 24 - inn, z0, z1, 'sn'); box(m, 32 - inn, 32 + out, inn, 24 - inn, z0, z1, 'sn');
  };
  for (let f = 1; f < 8; f++) ring('frame', Lv[f] - 0.13, Lv[f] + 0.12, 0.09, 0.25);
  ring('charcoal', 0, 0.12, 0.1, 0.3);
  ring('charcoal', RF - 0.13, RF + 0.25, 0.1, 0.25);            // 女兒牆
  ring('bronze', RF + 0.25, RF + 0.29, 0.12, 0.27);             // 女兒牆銅蓋
  // ---- 轉角柱：連接兩側框架，兩面玻璃退入柱內（B08 ③） ----
  [[0, 0], [32, 0], [0, 24], [32, 24]].forEach(([cx, cy]) => {
    const ix = cx ? -1 : 1, iy = cy ? -1 : 1, xa = cx - ix * 0.13, xb = cx + ix * 0.22, ya = cy - iy * 0.13, yb = cy + iy * 0.22;
    box('charcoal', Math.min(xa, xb), Math.max(xa, xb), Math.min(ya, yb), Math.max(ya, yb), 0, RF + 0.25);
  });
  // ---- 成對遮陽：2F–8F，每組 2 片，面寬 0.08、外突 0.45、中心距 0.32；支架在每層上下端，不跨層 ----
  for (let f = 1; f < 8; f++) {
    const z0 = Lv[f] + 0.12, z1 = Lv[f + 1] - 0.13;
    const pair = (fin, brk) => [-0.16, 0.16].forEach(o => { fin(o); brk(o, z0, z0 + 0.09); brk(o, z1 - 0.09, z1); });
    BD.finX.forEach(x => {
      pair(o => box('fin', x + o - 0.04, x + o + 0.04, -0.51, -0.12, z0, z1), (o, a, b) => box('frame', x + o - 0.015, x + o + 0.015, -0.12, -0.06, a, b, 'n'));
      pair(o => box('fin', x + o - 0.04, x + o + 0.04, 24.12, 24.51, z0, z1), (o, a, b) => box('frame', x + o - 0.015, x + o + 0.015, 24.06, 24.12, a, b, 's'));
    });
    BD.finY.forEach(y => {
      pair(o => box('fin', -0.51, -0.12, y + o - 0.04, y + o + 0.04, z0, z1), (o, a, b) => box('frame', -0.12, -0.06, y + o - 0.015, y + o + 0.015, a, b, 'e'));
      pair(o => box('fin', 32.12, 32.51, y + o - 0.04, y + o + 0.04, z0, z1), (o, a, b) => box('frame', 32.06, 32.12, y + o - 0.015, y + o + 0.015, a, b, 'w'));
    });
  }
  // ---- 主入口（B09）：中心 (16,0)，雙扇玻璃門淨寬 2、高 3.2，門把 1.00–1.65 ----
  box('frame', 14.9, 15.0, -0.08, 0.08, 0, 3.28); box('frame', 17.0, 17.1, -0.08, 0.08, 0, 3.28); box('frame', 14.9, 17.1, -0.08, 0.08, 3.2, 3.28);
  box('frame', 15.97, 16.03, -0.05, 0.05, 0, 3.2);
  [15.88, 16.12].forEach(x => { box('bronze', x - 0.02, x + 0.02, -0.14, -0.1, 1.0, 1.65); [1.08, 1.55].forEach(z => box('bronze', x - 0.01, x + 0.01, -0.1, -0.02, z, z + 0.03)); });
  box('dark', 14.6, 17.4, -1.6, -0.1, 0, 0.012, 'b');           // 入口地墊
  // 雨棚 10×2.4、厚 0.2、頂標高 4.35；底部木銅色細格柵間距 0.25；兩側藏線性暖光
  box('bronze', 11, 21, -2.4, 0.0, 4.15, 4.35);
  for (let k = 0; k < 9; k++) { const y = -2.25 + k * 0.25; box('wood', 11.1, 20.9, y - 0.03, y + 0.03, 4.09, 4.15, 't'); }
  box('strip', 11.1, 20.9, -2.37, -2.31, 4.11, 4.15, 't'); box('strip', 11.1, 20.9, -0.17, -0.11, 4.11, 4.15, 't');
  // 招牌牆：寬 3、厚 0.5、高 3.8，石材
  box('stone', 21, 24, -0.5, 0, 0, 3.8, 'n');
  // ---- 北側後勤門（B09 ③）：中心 (20,24)，寬 1.8、高 2.7，深灰齊平門片、右側讀卡器、上方低亮壁燈 ----
  box('frame', 19.0, 19.1, 23.92, 24.08, 0, 2.76); box('frame', 20.9, 21.0, 23.92, 24.08, 0, 2.76); box('frame', 19.0, 21.0, 23.92, 24.08, 2.7, 2.76);
  box('door', 19.1, 20.9, 23.96, 24.04, 0, 2.7, 'tb'); box('dark', 19.993, 20.007, 24.04, 24.046, 0.02, 2.68, 'tb');
  box('dark', 18.7, 18.84, 24.08, 24.12, 1.15, 1.38);           // 讀卡器（從外面看在右手邊＝西側）
  box('bronze', 19.3, 20.7, 24.08, 24.72, 2.97, 3.03);           // 小雨遮
  box('pathLamp', 19.86, 20.14, 24.08, 24.16, 3.12, 3.2);        // 壁燈
  // ---- 屋頂（B06）：防水層、0.6 m 綠帶低灌木、光電 20 片、設備屏 ----
  box('deck', 0.25, 31.75, 0.25, 23.75, RF - 0.25, RF, 'bsnew');
  {
    const a = 0.25, b = 0.85;   // 綠帶花槽
    box('planter', a, 32 - a, a, b, RF, RF + 0.32, 'b'); box('planter', a, 32 - a, 24 - b, 24 - a, RF, RF + 0.32, 'b');
    box('planter', a, b, b, 24 - b, RF, RF + 0.32, 'bsn'); box('planter', 32 - b, 32 - a, b, 24 - b, RF, RF + 0.32, 'bsn');
    const r = rng(31), keys = ['leafD', 'leafM', 'leafM', 'leafL'], c = 0.55, z = RF + 0.3;
    const row = (x0, y0, x1, y1) => { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.round(L / 0.62); for (let i = 0; i <= n; i++) { const t = i / n; lumpAt(keys[r() * 4 | 0], I4, x0 + (x1 - x0) * t + (r() - 0.5) * 0.1, y0 + (y1 - y0) * t + (r() - 0.5) * 0.1, z + 0.12, 0.28 + r() * 0.1, 900 + i + x0 * 7 + y0 * 3, 1, 0.75); } };
    row(c, c, 32 - c, c); row(c, 24 - c, 32 - c, 24 - c); row(c, c + 0.6, c, 24 - c - 0.6); row(32 - c, c + 0.6, 32 - c, 24 - c - 0.6);
  }
  // 光電：4 列×5 排，單片 3.10×3.40，板面標高 34.65，本版平置
  BD.pvX.forEach(x0 => BD.pvY.forEach(y0 => {
    const x1 = x0 + BD.pvW, y1 = y0 + BD.pvD, top = BD.pvTop;
    [y0 + 0.55, y1 - 0.55].forEach(y => { box('alu', x0 + 0.12, x1 - 0.12, y - 0.04, y + 0.04, RF + 0.14, top - 0.05, 'b'); [x0 + 0.35, x1 - 0.35].forEach(x => box('curb', x - 0.18, x + 0.18, y - 0.13, y + 0.13, RF, RF + 0.14, 'b')); });
    pbox('pv', I4, (x0 + x1) / 2, (y0 + y1) / 2, top - 0.05, BD.pvW - 0.08, BD.pvD - 0.08, 0.04);
    box('alu', x0, x1, y0, y0 + 0.04, top - 0.06, top + 0.004, 'b'); box('alu', x0, x1, y1 - 0.04, y1, top - 0.06, top + 0.004, 'b');
    box('alu', x0, x0 + 0.04, y0 + 0.04, y1 - 0.04, top - 0.06, top + 0.004, 'bsn'); box('alu', x1 - 0.04, x1, y0 + 0.04, y1 - 0.04, top - 0.06, top + 0.004, 'bsn');
  }));
  // 設備屏：左下角 (22,14)、8×8、高 3（頂 +37.20）；格柵條寬 0.08、淨縫 0.10；風機在屏內，風機罩最高 +37.35
  const fans = [];
  {
    const { x0, y0, s, top } = BD.mech, x1 = x0 + s, y1 = y0 + s;
    box('dark', x0 + 0.1, x1 - 0.1, y0 + 0.1, y1 - 0.1, RF, RF + 0.12, 'b');
    for (let v = 0; v <= s; v += 2) { [[x0 + v, y0], [x0 + v, y1], [x0, y0 + v], [x1, y0 + v]].forEach(([x, y]) => box('louver', x - 0.06, x + 0.06, y - 0.06, y + 0.06, RF, top)); }
    box('louver', x0 - 0.06, x1 + 0.06, y0 - 0.06, y0 + 0.06, top - 0.1, top + 0.02); box('louver', x0 - 0.06, x1 + 0.06, y1 - 0.06, y1 + 0.06, top - 0.1, top + 0.02);
    box('louver', x0 - 0.06, x0 + 0.06, y0 + 0.06, y1 - 0.06, top - 0.1, top + 0.02, 'sn'); box('louver', x1 - 0.06, x1 + 0.06, y0 + 0.06, y1 - 0.06, top - 0.1, top + 0.02, 'sn');
    for (let z = RF + 0.32; z + 0.08 <= top - 0.12; z += 0.18) {
      box('louver', x0, x1, y0 - 0.025, y0 + 0.025, z, z + 0.08, 'ew'); box('louver', x0, x1, y1 - 0.025, y1 + 0.025, z, z + 0.08, 'ew');
      box('louver', x0 - 0.025, x0 + 0.025, y0, y1, z, z + 0.08, 'sn'); box('louver', x1 - 0.025, x1 + 0.025, y0, y1, z, z + 0.08, 'sn');
    }
    BD.mech.fans.forEach(([fx, fy]) => {
      box('alu', fx - 1.05, fx + 1.05, fy - 1.05, fy + 1.05, RF + 0.12, BD.mech.fanTop - 0.5, 'b');
      pcyl('louver', I4, fx, fy, BD.mech.fanTop - 0.5, 0.86, 0.86, 0.5, 28, true);
      pcyl('dark', I4, fx, fy, BD.mech.fanTop - 0.42, 0.84, 0.84, 0.02, 28);
      pcyl('dark', I4, fx, fy, BD.mech.fanTop - 0.4, 0.12, 0.12, 0.25, 12);
      const fan = new T.Group(); fan.position.set(fx, fy, BD.mech.fanTop - 0.17);
      for (let i = 0; i < 5; i++) { const bl = new T.Mesh(new T.BoxGeometry(0.72, 0.17, 0.02), M.louver); bl.position.set(0.42 * Math.cos(i * 1.2566), 0.42 * Math.sin(i * 1.2566), 0); bl.rotation.set(0.35, 0, i * 1.2566); fan.add(bl); }
      building.add(fan); fans.push(fan);
    });
  }

  /* ===================== 基地環境 ===================== */
  TG = 'e';
  const Z0 = -1.5;   // 模型底座厚度
  // 底座側面
  quad('plinth', [-16, -20, Z0], [48, -20, Z0], [48, -20, -0.12], [-16, -20, -0.12]);
  quad('plinth', [48, 34, Z0], [-16, 34, Z0], [-16, 34, 0], [48, 34, 0]);
  quad('plinth', [-16, -8, Z0], [-16, -20, Z0], [-16, -20, -0.12], [-16, -8, -0.12]); quad('plinth', [-16, 34, Z0], [-16, -8, Z0], [-16, -8, 0], [-16, 34, 0]);
  quad('plinth', [48, -20, Z0], [48, -8, Z0], [48, -8, -0.12], [48, -20, -0.12]); quad('plinth', [48, -8, Z0], [48, 34, Z0], [48, 34, 0], [48, -8, 0]);
  // ---- 南側道路 12 m（路面 Z −0.12）＋人行道 3 m（B10） ----
  flat('asphalt', -16, 48, -20, -8, -0.12);
  for (let x = -16; x < 48; x += 5) { if (x + 2.5 > 12 && x < 20) continue; flat('paint', x, Math.min(48, x + 2.5), -14.06, -13.94, -0.112); }   // 中心虛線，不畫進斑馬線
  for (let k = 0; k < 12; k++) { const y = -8.5 - k; flat('paint', 13, 19, y - 0.225, y + 0.225, -0.112); }                                          // 斑馬線帶寬 6 m，每條 0.45、週期 1 m
  // 路緣石＋入口軸線 X13–19 的無障礙坡口與黃色觸覺磚
  [[-16, 13], [19, 33.75], [40.25, 48]].forEach(([a, b]) => box('curb', a, b, -8, -7.8, -0.12, 0.03, 'b'));
  [[-16, 13], [19, 33.75], [40.25, 48]].forEach(([a, b]) => flat('walk', a, b, -7.8, -5, 0));
  quad('walk', [13, -8, -0.12], [19, -8, -0.12], [19, -7, 0], [13, -7, 0]); flat('walk', 13, 19, -7, -5, 0);
  flat('tactile', 13.2, 18.8, -6.95, -6.35, 0.012);
  // ---- 東側服務車道：X34–40、寬 6，由 Y=−8 降到 Y=16、Z 0 → −4.2（坡度 17.5%），兩側擋牆頂 Z0.30，車庫門在坡底 ----
  quad('asphalt', [34, -8, 0], [40, -8, 0], [40, 16, -4.2], [34, 16, -4.2]);
  quad('asphalt', [34, -8.4, -0.12], [40, -8.4, -0.12], [40, -8, 0], [34, -8, 0]);
  const rampZ = y => -4.2 * (y + 8) / 24 + 0.012;
  [[36.85, 37.15, -2, 2.2]].forEach(([a, b, y0, y1]) => { quad('paint', [a, y0, rampZ(y0)], [b, y0, rampZ(y0)], [b, y1, rampZ(y1)], [a, y1, rampZ(y1)]); quad('paint', [36.4, y1, rampZ(y1)], [37.6, y1, rampZ(y1)], [37.0, y1 + 1.2, rampZ(y1 + 1.2)], [37.0, y1 + 1.2, rampZ(y1 + 1.2)]); });   // 往下的箭頭
  box('charcoal', 33.75, 34, -8, 16.3, -4.3, 0.3, 'b'); box('charcoal', 40, 40.25, -8, 16.3, -4.3, 0.3, 'b');
  box('charcoal', 34, 40, 16, 16.3, -4.3, 0.3, 'bn');
  box('door', 34.6, 39.4, 15.94, 16, -4.2, -1.25, 'n');
  for (let z = -4.1; z < -1.3; z += 0.22) box('louver', 34.6, 39.4, 15.91, 15.94, z, z + 0.05, 'n');
  box('charcoal', 34.45, 39.55, 15.88, 16, -1.25, -1.05, 'n');
  // ---- 基地鋪面（大樓底下不鋪，免得進一樓時跟地板打架） ----
  flat('paving', -3.5, 33.75, -5, 0, 0); flat('paving', -3.5, 0, 0, 24, 0); flat('paving', 32, 33.75, 0, 24, 0); flat('paving', -3.5, 33.75, 24, 27.1, 0);
  flat('path', -3.5, -1.5, -5, 27.1, 0.006); flat('path', -1.5, 33.75, 25.2, 27.1, 0.006); flat('path', 32.3, 33.75, -5, 25.2, 0.006); flat('path', 14.5, 17.5, -5, -0.02, 0.006);   // 主動線：環繞步道＋入口軸線
  flat('lawn', -16, -3.5, -5, 34, 0); flat('lawn', -3.5, 33.75, 27.1, 34, 0); flat('lawn', 33.75, 48, 16.3, 34, 0); flat('lawn', 40.25, 48, -5, 16.3, 0);

  // ---- 花槽：前景地被 0.15 → 花草 0.45 → 灌木 0.80（B13），back＝灌木那一側 ----
  const FL = ['fPink', 'fLav', 'fWhite', 'fYel'];
  function bed(cx, cy, w, d, back, seed) {
    const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - d / 2, y1 = cy + d / 2, e = 0.12, r = rng(seed);
    box('curb', x0, x1, y0, y0 + e, 0, 0.2, 'b'); box('curb', x0, x1, y1 - e, y1, 0, 0.2, 'b');
    box('curb', x0, x0 + e, y0 + e, y1 - e, 0, 0.2, 'bsn'); box('curb', x1 - e, x1, y0 + e, y1 - e, 0, 0.2, 'bsn');
    flat('soil', x0 + e, x1 - e, y0 + e, y1 - e, 0.15);
    const yA = f => back > 0 ? y0 + e + f * (d - 2 * e) : y1 - e - f * (d - 2 * e);
    for (let x = x0 + 0.3; x < x1 - 0.2; x += 0.42) lumpAt(r() < 0.5 ? 'leafM' : 'leafL', I4, x + (r() - 0.5) * 0.15, yA(0.12 + r() * 0.12), 0.2, 0.2 + r() * 0.05, seed * 31 + x * 7, 1, 0.5);   // 地被
    for (let x = x0 + 0.35; x < x1 - 0.3; x += 0.32) {   // 花草：一叢綠底、上面幾朵花
      const y = yA(0.38 + r() * 0.22); lumpAt('leafM', I4, x, y, 0.27, 0.16, seed * 17 + x * 13, 0, 0.8);
      const c = FL[r() * 4 | 0]; for (let k = 0; k < 4; k++) lumpAt(c, I4, x + (r() - 0.5) * 0.24, y + (r() - 0.5) * 0.2, 0.36 + r() * 0.1, 0.055 + r() * 0.03, seed * 7 + x * 19 + k, 0, 0.9);
    }
    for (let x = x0 + 0.45; x < x1 - 0.35; x += 0.7) lumpAt(r() < 0.6 ? 'leafD' : 'leafM', I4, x + (r() - 0.5) * 0.2, yA(0.82), 0.5, 0.4 + r() * 0.06, seed * 13 + x * 11, 1, 0.82);   // 灌木 0.8
  }
  bed(4.5, -3.1, 9, 2.4, +1, 1); bed(27, -3.1, 10, 2.4, +1, 2); bed(16, 30.5, 32, 2, +1, 3);
  // 雨水花園 RAIN-W：下凹的卵石床＋水生草叢
  {
    const x0 = -7.5, x1 = -4.5, y0 = 20.5, y1 = 25.5, r = rng(41);
    box('curb', x0, x1, y0, y0 + 0.1, 0, 0.12, 'b'); box('curb', x0, x1, y1 - 0.1, y1, 0, 0.12, 'b'); box('curb', x0, x0 + 0.1, y0 + 0.1, y1 - 0.1, 0, 0.12, 'bsn'); box('curb', x1 - 0.1, x1, y0 + 0.1, y1 - 0.1, 0, 0.12, 'bsn');
    flat('pebble', x0 + 0.1, x1 - 0.1, y0 + 0.1, y1 - 0.1, 0.02);
    for (let i = 0; i < 26; i++) { const x = x0 + 0.35 + r() * 2.3, y = y0 + 0.35 + r() * 4.3; if (Math.hypot(x + 7.2, y - 24) < 0.4) continue; lumpAt(r() < 0.5 ? 'leafL' : 'leafM', I4, x, y, 0.2, 0.18 + r() * 0.08, 600 + i, 0, 1.6); }
    for (let i = 0; i < 9; i++) lumpAt('pebble', I4, x0 + 0.3 + r() * 2.4, y0 + 0.3 + r() * 4.4, 0.06, 0.1 + r() * 0.08, 700 + i, 0, 0.6);
  }

  // ---- 10 棵基地樹（B13）：總高 7.2、樹冠約 4.4、幹徑 0.32、冠下淨空 3；主幹＋可見分枝，深中淺三層綠 ----
  const LOBES = [[0, 0, 5.5, 1.45, 'leafM'], [1.15, 0.35, 4.85, 1.1, 'leafD'], [-1.05, 0.5, 4.95, 1.15, 'leafD'], [0.25, -1.15, 4.75, 1.05, 'leafD'], [-0.5, -0.55, 6.15, 1.0, 'leafM'],
    [0.65, 0.75, 6.1, 0.95, 'leafL'], [0.05, 0.1, 6.55, 0.68, 'leafL'], [-0.95, -0.85, 4.35, 0.85, 'leafD'], [0.95, -0.55, 4.3, 0.85, 'leafM'], [-0.2, 1.15, 5.6, 0.85, 'leafM']];
  BD.trees.forEach(([X, Y], ti) => {
    const r = rng(100 + ti), Mx = PM(X, Y, 0, r() * 360), s = 0.94 + r() * 0.06, V = (x, y, z) => new T.Vector3(x * s, y * s, z * s);
    const onLawn = !(Y < -2 && Y > -4.5);   // 前庭兩棵種在花槽裡
    if (onLawn) { pcyl('soil', Mx, 0, 0, 0, 0.95, 0.95, 0.05, 22); for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2 + r() * 0.3; lumpAt(k % 3 ? 'leafM' : FL[r() * 4 | 0], Mx, Math.cos(a) * 0.72, Math.sin(a) * 0.72, 0.1, k % 3 ? 0.17 : 0.1, 300 + ti * 10 + k, k % 3 ? 1 : 0, 0.7); } }
    pseg('trunk', Mx, V(0, 0, 0), V(0, 0, 0.35), 0.26, 0.16, 9);
    pseg('trunk', Mx, V(0, 0, 0.3), V(0.06, 0.03, 4.7), 0.16, 0.085, 9);
    [[1, 3.1], [2, 3.35], [3, 2.95], [8, 3.5], [9, 3.8]].forEach(([li, h]) => { const l = LOBES[li]; pseg('trunk', Mx, V(0.02, 0.01, h), V(l[0] * 0.75, l[1] * 0.75, l[2] - 0.15), 0.075, 0.04, 6); });
    LOBES.forEach(([x, y, z, rad, k], li) => { const j = 0.9 + r() * 0.18; lumpAt(k, Mx, x * s + (r() - 0.5) * 0.15, y * s + (r() - 0.5) * 0.15, z * s, rad * s * j, ti * 50 + li, rad > 0.9 ? 2 : 1, 0.92); });
  });

  // ---- 座椅 ×5（B11）：1.80×0.65、座高 0.45、背高 1.00；木條間留 0.02 細縫；0° 面向南 ----
  BD.benches.forEach(([X, Y, deg]) => {
    const Mx = PM(X, Y, 0, deg);
    [-0.75, 0.75].forEach(x => { pbox('metal', Mx, x, -0.22, 0, 0.05, 0.05, 0.42); pbox('metal', Mx, x, 0.27, 0, 0.05, 0.05, 1.0); pbox('metal', Mx, x, 0.02, 0.38, 0.05, 0.6, 0.04); });
    [-0.24, -0.1, 0.04, 0.18].forEach(y => pbox('wood', Mx, 0, y, 0.42, 1.8, 0.12, 0.035));
    [0.62, 0.76, 0.9].forEach(z => pbox('wood', Mx, 0, 0.31, z, 1.8, 0.03, 0.1));
  });
  // ---- 路燈 ×6：4.5 m、桿徑 0.13、圓盤燈頭 0.80、下方暖白發光面；桿底法蘭 ----
  const pools = [], halos = [];   // 地上光暈、燈頭光暈（晚上才亮）
  BD.lamps.forEach(([X, Y]) => {
    const Mx = PM(X, Y, 0);
    pcyl('metal', Mx, 0, 0, 0, 0.17, 0.17, 0.05, 16); pcyl('metal', Mx, 0, 0, 0.05, 0.065, 0.065, 4.33, 12);
    pcyl('bronze', Mx, 0, 0, 4.38, 0.4, 0.4, 0.12, 28); pcyl('lamp', Mx, 0, 0, 4.36, 0.36, 0.36, 0.02, 28);
    pools.push([X, Y, 3.6]); halos.push([X, Y, 4.3, 2.2]);
  });
  // ---- 步道燈 ×4：0.65 m、柱身 0.16、頂蓋 0.20、燈罩發光 0.10 ----
  BD.pathLights.forEach(([X, Y]) => { const Mx = PM(X, Y, 0); pbox('metal', Mx, 0, 0, 0, 0.16, 0.16, 0.5); pbox('pathLamp', Mx, 0, 0, 0.5, 0.14, 0.14, 0.1); pbox('metal', Mx, 0, 0, 0.6, 0.2, 0.2, 0.05); pools.push([X, Y, 1.3]); halos.push([X, Y, 0.55, 0.75]); });
  BD.bollards.forEach(([X, Y]) => { const Mx = PM(X, Y, 0); pcyl('metal', Mx, 0, 0, 0, 0.1, 0.09, 0.85, 14); pcyl('bronze', Mx, 0, 0, 0.7, 0.101, 0.101, 0.05, 14); });
  pools.push([16, -1.3, 4.5, 2.2]);   // 雨棚下
  pools.push([20, 24.9, 1.6]);        // 後勤門口
  halos.push([20, 24.14, 3.16, 0.7, 1]);
  // ---- 分類桶 ×2（B12）：0.65×0.50×0.95，黑灰桶身、木色前板、深色投入口 ----
  BD.bins.forEach(([X, Y]) => { const Mx = PM(X, Y, 0); pbox('metal', Mx, 0, 0, 0, 0.65, 0.5, 0.95); pbox('wood', Mx, 0, -0.255, 0.12, 0.55, 0.02, 0.56); pbox('dark', Mx, 0, -0.255, 0.76, 0.42, 0.02, 0.09); });
  // ---- 自行車架 4 格（B12）：整組寬 3.0、U 型環高 0.85、管徑 0.07、底座固定板 ----
  {
    const Mx = PM(BD.bike[0], BD.bike[1], 0); pbox('metal', Mx, 0, 0, 0, 3.1, 0.3, 0.03);
    [-1.125, -0.375, 0.375, 1.125].forEach(x => {
      [-0.24, 0.24].forEach(dx => pcyl('alu', Mx, x + dx, 0, 0.03, 0.035, 0.035, 0.58, 10));
      const tor = new T.TorusGeometry(0.24, 0.035, 8, 16, Math.PI); tor.rotateX(Math.PI / 2); tor.translate(x, 0, 0.61); addGeo('alu', tor, Mx); tor.dispose();
    });
  }
  // ---- 導引牌 WAYFIND-01：0.80×1.30×0.12，深色牌身、木色底帶 ----
  { const Mx = PM(BD.wayfind[0], BD.wayfind[1], 0); pbox('metal', Mx, 0, 0, 0, 0.8, 0.12, 1.3); pbox('wood', Mx, 0, -0.061, 0.08, 0.72, 0.01, 0.1); }
  // ---- 原創帶狀雕塑 ART-01：寬 1.5、總高 2.2、石材基座；正面是 8 字形、側面扭轉 ----
  {
    const Mx = PM(BD.art[0], BD.art[1], 0, 20); pbox('stone', Mx, 0, 0, 0, 1.5, 0.62, 0.2);
    const N = 160, pos = [], P = t => new T.Vector3(0.5 * Math.sin(2 * t), 0.2 * Math.sin(t), 0.2 + (1 - Math.cos(t)));
    const Y0 = new T.Vector3(0, 1, 0), prev = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N * Math.PI * 2, p = P(t), tg = P(t + 0.01).sub(P(t - 0.01)).normalize();
      const b0 = Y0.clone().sub(tg.clone().multiplyScalar(Y0.dot(tg))).normalize(), w0 = new T.Vector3().crossVectors(tg, b0);
      const ph = 0.9 * Math.sin(t), wv = w0.multiplyScalar(Math.cos(ph)).add(b0.multiplyScalar(Math.sin(ph))).multiplyScalar(0.09);
      const a = p.clone().add(wv), b = p.clone().sub(wv);
      if (prev.length) pos.push(...prev[0].toArray(), ...prev[1].toArray(), ...b.toArray(), ...prev[0].toArray(), ...b.toArray(), ...a.toArray());
      prev[0] = a; prev[1] = b;
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); addGeo('bronze2', g, Mx); g.dispose();
  }

  // ---- 夜間燈光落在地上的光暈（加法混色，一個網格） ----
  {
    const p = [], u = [];
    const pq = (X, Y, rx, ry, z) => { const a = [X - rx, Y - ry, z], b = [X + rx, Y - ry, z], c = [X + rx, Y + ry, z], d = [X - rx, Y + ry, z]; p.push(...a, ...b, ...c, ...a, ...c, ...d); u.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1); };
    pools.forEach(([X, Y, rx, ry]) => { ry = ry || rx; pq(X, Y, rx, ry, 0.025); pq(X, Y, rx * 0.45, ry * 0.45, 0.03); });   // 外圈柔光＋中心亮點
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
    var poolMesh = new T.Mesh(g, poolMat); poolMesh.renderOrder = 3; poolMesh.visible = false; poolMesh.raycast = () => {}; env.add(poolMesh);
  }
  // 燈頭光暈：從上往下看也看得出燈亮著（精靈圖在整組的不等比縮放裡，尺寸要除回去）
  const haloMat = new T.SpriteMaterial({ map: TX.glow, color: 0xffd6a0, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending });
  const haloG = new T.Group(); haloG.visible = false; env.add(haloG);
  halos.forEach(([X, Y, Z, k, raw]) => { const sp = new T.Sprite(haloMat); sp.position.set(X, Y, raw ? Z : Z * PS / SV); sp.scale.set(k / sx, k / sz, 1); sp.raycast = () => {}; haloG.add(sp); });

  /* ===================== 文字：入口招牌、導引牌、分類桶 ===================== */
  const textMesh = (w, h, cw, ch, draw, mtx, parent, mat) => {
    const tex = ctex(cw, ch, draw); tex.wrapS = tex.wrapT = T.ClampToEdgeWrapping;
    const m = mat || new T.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.6 }); if (mat) { m.map = tex; if (m.emissiveMap !== undefined && m.emissive) m.emissiveMap = tex; }
    const g = new T.PlaneGeometry(w, h); g.rotateX(Math.PI / 2); g.applyMatrix4(mtx);
    const me = new T.Mesh(g, m); me.raycast = () => {}; parent.add(me); return me;
  };
  // 招牌字「餘裕之境」：字高 0.36、字厚 0.015，貼在招牌牆南面
  const signMat = new T.MeshStandardMaterial({ transparent: true, roughness: 0.35, metalness: 0.6, color: 0xffffff, emissive: 0xffd9a0, emissiveIntensity: 0.06, envMap: envTex, envMapIntensity: 1 });
  textMesh(2.4, 0.6, 1024, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 152px "Noto Serif TC","Songti TC","PMingLiU","MingLiU",serif'; x.fillStyle = 'rgba(40,36,28,.55)'; x.fillText('餘裕之境', w / 2 + 4, h / 2 + 10); x.fillStyle = '#f6e7c4'; x.fillText('餘裕之境', w / 2, h / 2 + 6); },
    new T.Matrix4().makeTranslation(22.5, -0.515, 2.75).multiply(new T.Matrix4().makeScale(PS / sx, 1, PS / SV)), building, signMat);
  textMesh(0.66, 0.5, 256, 192, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#eef0ea'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 64px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif'; x.fillText('入口 →', w / 2, h * 0.42); x.fillStyle = '#c9a56d'; x.fillRect(w * 0.2, h * 0.72, w * 0.6, 4); },
    PM(BD.wayfind[0], BD.wayfind[1], 0).multiply(L4(0, -0.062, 0.95)), env);
  BD.bins.forEach(([X, Y, label]) => textMesh(0.4, 0.2, 256, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#3b3326'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 70px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif'; x.fillText(label, w / 2, h / 2 + 4); },
    PM(X, Y, 0).multiply(L4(0, -0.267, 0.42)), env));

  /* ===================== 合併成網格 ===================== */
  const NO_CAST = new Set(['paving', 'path', 'walk', 'asphalt', 'paint', 'tactile', 'lawn', 'soil', 'pebble', 'plinth', 'deck', 'strip', 'lamp', 'pathLamp']);
  for (const [k, o] of acc) {
    const [tg, m] = k.split('|');
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(o.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(o.n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(o.u, 2));
    g.computeBoundingSphere();
    const glass = m.startsWith('glass'), mat = glass ? glassMats[+m.slice(5)] : M[m];
    const me = new T.Mesh(g, mat); me.name = 'yuyu-' + m;
    me.castShadow = !glass && !NO_CAST.has(m); me.receiveShadow = !glass;
    if (glass) me.renderOrder = 4;
    me.raycast = () => {};   // 點選只找娃娃，外牆不參加，滑鼠移動才不會卡
    (tg === 'b' ? building : env).add(me);
  }
  fans.forEach(f => f.children.forEach(b => { b.castShadow = true; b.raycast = () => {}; }));

  let lastN = 0;
  const applyGlass = (m, n) => { m.emissiveIntensity = n * 0.7 * (m.userData.k ?? 0.3); m.envMapIntensity = 1.4 - n * 1.0; m.opacity = 0.34 + n * 0.1; };
  return {
    group, env, building,
    setFloorGlow(i, k) { const m = glassMats[i]; if (m) { m.userData.k = k; applyGlass(m, lastN); } },
    setNight(n) {
      lastN = n;
      glassMats.forEach(m => applyGlass(m, n));
      M.lamp.emissiveIntensity = 0.15 + n * 2.8; M.pathLamp.emissiveIntensity = 0.12 + n * 2.4; M.strip.emissiveIntensity = 0.25 + n * 2.6;
      signMat.emissiveIntensity = 0.04 + n * 1.2;
      poolMat.opacity = n * 0.85; poolMesh.visible = n > 0.03; haloMat.opacity = n * 0.9; haloG.visible = n > 0.03;
      if (envTex) REFL.forEach(k => { const m = M[k]; if (m.userData.e0 == null) m.userData.e0 = m.envMapIntensity; m.envMapIntensity = m.userData.e0 * (1 - n * 0.7); });
    },
    tick(t, dt) { const d = Math.min(0.1, dt || 0.016) * 7; fans.forEach((f, i) => (f.rotation.z += d * (i ? 0.92 : 1))); },
  };
}
window.OFFICE_FACADE = { build, SV, LEVELS, BD };
})();
