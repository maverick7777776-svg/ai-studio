/* 夜航沙盤：1F 接待大廳裡的桌上微縮模型
 * 整個夜航世界縮在一張 3.6 × 2.4 m 的沙盤上：一條環線窄軌，沿線五站（晨庫、燈籠渡口、十二點便利站、回聲礦坑、空白站）。
 * 小火車像真的模型鐵道一樣一直繞圈、每站停一下；真正的夜航現在在哪一站（照台灣時間的班表）用銅色立牌標出來。
 * 用法：const S = SANDTABLE(THREE, { night: () => 0..1, phone }); S.group 放進場景，每格呼叫 S.tick(dt, 台灣時間小時)。
 *
 * 版面照 reference/sandtable/sandtable-plan.json（Codex 出的平面圖，x 向東、y 向北，原點桌面中心）。
 * 這裡的 3D 座標：x 同平面圖，z = −y（大樓裡 +z 朝南、對著大廳正門），y 向上，單位公尺。
 * 質感照 reference/sandtable/sandtable-lobby.png（GPT 美術圖）：橡木桌、苔草地、石頭、櫻花、燈籠橋、碼頭小船、雨夜便利站、礦坑木架與紫水晶、鉛筆白紙站。
 */
(function () {
'use strict';

/* ---------- 平面圖（照 sandtable-plan.json 抄過來，y 是北） ---------- */
const PLAN = {
  table: { w: 3.6, h: 2.4, frame: 0.1, top: 0.86 },
  trackLen: 8.547,
  track: [[-0.6,-0.88],[-0.5,-0.88],[-0.4,-0.88],[-0.3,-0.88],[-0.2,-0.88],[-0.1,-0.88],[0,-0.88],[0.1,-0.88],[0.2,-0.88],[0.3,-0.88],[0.4,-0.88],[0.5,-0.88],[0.6,-0.88],[0.7,-0.88],[0.8,-0.88],[0.9,-0.88],[1,-0.88],[1.099,-0.869],[1.193,-0.836],[1.278,-0.784],[1.349,-0.714],[1.403,-0.63],[1.437,-0.536],[1.45,-0.437],[1.45,-0.337],[1.45,-0.237],[1.45,-0.137],[1.45,-0.037],[1.45,0.063],[1.45,0.163],[1.45,0.263],[1.45,0.363],[1.449,0.463],[1.43,0.561],[1.391,0.653],[1.332,0.734],[1.257,0.799],[1.169,0.847],[1.073,0.874],[0.974,0.88],[0.874,0.88],[0.774,0.88],[0.674,0.88],[0.574,0.88],[0.474,0.88],[0.374,0.88],[0.274,0.88],[0.174,0.88],[0.074,0.88],[-0.026,0.88],[-0.126,0.88],[-0.226,0.88],[-0.326,0.88],[-0.426,0.88],[-0.526,0.88],[-0.626,0.88],[-0.726,0.88],[-0.826,0.88],[-0.926,0.88],[-1.026,0.879],[-1.125,0.862],[-1.217,0.824],[-1.298,0.767],[-1.365,0.693],[-1.414,0.606],[-1.443,0.51],[-1.45,0.411],[-1.45,0.311],[-1.45,0.211],[-1.45,0.111],[-1.45,0.011],[-1.45,-0.089],[-1.45,-0.189],[-1.45,-0.289],[-1.45,-0.389],[-1.446,-0.489],[-1.422,-0.586],[-1.377,-0.675],[-1.314,-0.752],[-1.235,-0.814],[-1.145,-0.856],[-1.047,-0.878],[-0.947,-0.88],[-0.847,-0.88],[-0.747,-0.88],[-0.647,-0.88]],
  // 沿線依序（逆時針）：晨庫（起終點）→ 燈籠渡口 → 十二點便利站 → 回聲礦坑 → 空白站
  stations: [
    { id: 'depot', name: '晨庫', at: [-0.6, -0.6], size: [0.72, 0.36], stop: [-0.6, -0.88], s: 0, arr: 6.0, dep: 18.5, line: '白天在晨庫整備。' },
    { id: 'ferry', name: '燈籠渡口', at: [1.12, -0.08], size: [0.4, 0.5], stop: [1.45, -0.08], s: 2.655, arr: 19 + 20 / 60, dep: 19 + 40 / 60, line: '皮影戲開演，河燈一盞一盞漂下去。' },
    { id: 'midnight', name: '十二點便利站', at: [0.55, 0.62], size: [0.6, 0.34], stop: [0.55, 0.88], s: 4.325, arr: 24.0, dep: 24 + 20 / 60, line: '永遠是十二點，販賣機一台台亮著。' },
    { id: 'mine', name: '回聲礦坑', at: [-0.62, 0.6], size: [0.56, 0.3], stop: [-0.62, 0.88], s: 5.495, arr: 26 + 40 / 60, dep: 27, line: '每顆水晶封著一段聲音。' },
    { id: 'blank', name: '空白站', at: [-1.12, -0.12], size: [0.4, 0.6], stop: [-1.45, -0.12], s: 7.13, arr: 28 + 50 / 60, dep: 29 + 10 / 60, line: '還沒畫完的地方，開過去才有顏色。' },
  ],
  turntable: { at: [-0.82, -0.6], d: 0.24 },
  river: [[1.8,-0.5],[1.62,-0.46],[1.45,-0.42],[1.25,-0.4],[1.05,-0.36],[0.85,-0.26],[0.68,-0.16],[0.52,-0.1],[0.4,-0.08]], riverW: 0.1,
  pond: { at: [0.3, -0.06], rx: 0.16, ry: 0.1 },
  bridge: { at: [1.45, -0.42], len: 0.22 },
  mountain: [[-1.8,0.5],[-1.6,0.56],[-1.42,0.58],[-1.2,0.66],[-1,0.76],[-0.92,0.92],[-0.7,0.96],[-0.45,0.98],[-0.3,1.08],[-0.28,1.2],[-1.8,1.2]],
  peaks: [[-1.45, 0.98, 0.26], [-1.05, 1.04, 0.3], [-0.6, 1.1, 0.22]],
  tunnel: { from: [-0.94, 0.88], to: [-1.42, 0.59], s: [5.815, 6.415] },
  cave: { at: [-0.62, 1.04], w: 0.16 },
};

window.SANDTABLE = function (T, opts = {}) {
  const night = opts.night || (() => 0);
  const phone = !!opts.phone;
  const V2 = ([x, y]) => [x, -y];                       // 平面圖 → 3D 的 (x, z)
  const root = new T.Group(); root.name = 'sandtable';
  const W = PLAN.table.w, D = PLAN.table.h, TOP = PLAN.table.top;
  const mats = new Map();
  const mat = (c, o = {}) => { const k = c + JSON.stringify(o); if (!mats.has(k)) mats.set(k, new T.MeshStandardMaterial({ color: c, roughness: o.r ?? 0.85, metalness: o.m ?? 0, flatShading: !!o.flat })); return mats.get(k); };
  const glow = [];   // 夜裡會亮起來的材質：{ m, lo, hi }
  const litCache = new Map();
  const lit = (c, lo, hi) => { const k = c + ':' + lo + ':' + hi; if (litCache.has(k)) return litCache.get(k); const m = new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: hi, roughness: 0.5 }); glow.push({ m, lo, hi }); litCache.set(k, m); return m; };
  const add = (geo, m, x, y, z, parent = root, shadow = false) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = shadow; o.receiveShadow = true; parent.add(o); return o; };
  const box = (w, h, d) => new T.BoxGeometry(w, h, d);
  const cyl = (a, b, h, s = 16, ...r) => new T.CylinderGeometry(a, b, h, s, ...r);
  const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };   // 固定亂數：每次打開長得一樣
  const m4 = new T.Matrix4(), q = new T.Quaternion(), e3 = new T.Euler(), v3 = new T.Vector3(), sc = new T.Vector3(), one = new T.Vector3(1, 1, 1);

  /* ---------- 桌子：淡金橡木框、四腳與裙板（照美術圖），南面銘牌 ---------- */
  const OAK = mat(0xc49a63, { r: 0.5 }), OAK2 = mat(0x9a7448, { r: 0.55 }), BASE = mat(0x3a2e26, { r: 0.8 }), BRASS = mat(0xc9a25a, { r: 0.3, m: 0.85 });
  const FR = PLAN.table.frame + 0.04;
  add(box(W, 0.1, D), BASE, 0, TOP - 0.06, 0, root, true);                                  // 地台底板
  [[0, D / 2 + FR / 2, W + FR * 2, FR], [0, -D / 2 - FR / 2, W + FR * 2, FR]].forEach(([x, z, w, d]) => add(box(w, 0.13, d), OAK, x, TOP - 0.02, z, root, true));
  [[W / 2 + FR / 2, 0], [-W / 2 - FR / 2, 0]].forEach(([x, z]) => add(box(FR, 0.13, D), OAK, x, TOP - 0.02, z, root, true));
  [[0, D / 2 + 0.02, W + 0.04, 0.03], [0, -D / 2 - 0.02, W + 0.04, 0.03]].forEach(([x, z, w, d]) => add(box(w, 0.16, d), OAK2, x, TOP - 0.18, z, root, true));   // 裙板
  [[W / 2 + 0.02, 0], [-W / 2 - 0.02, 0]].forEach(([x, z]) => add(box(0.03, 0.16, D), OAK2, x, TOP - 0.18, z, root, true));
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b]) => add(box(0.11, TOP - 0.08, 0.11), OAK, a * (W / 2 + 0.02), (TOP - 0.08) / 2, b * (D / 2 + 0.02), root, true));
  const plaqueTex = canvasTex(640, 120, (x, w, h) => {
    x.fillStyle = '#2a2018'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c9a25a'; x.lineWidth = 5; x.strokeRect(8, 8, w - 16, h - 16);
    x.fillStyle = '#ecd49a'; x.font = '600 50px "Noto Serif TC","Noto Sans TC",serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('夜 航 沙 盤', w / 2, h / 2 - 12);
    x.font = '22px "Noto Sans TC",sans-serif'; x.fillStyle = '#bfa77c'; x.fillText('晨庫・燈籠渡口・十二點便利站・回聲礦坑・空白站', w / 2, h / 2 + 32);
  });
  add(new T.PlaneGeometry(0.62, 0.115), new T.MeshStandardMaterial({ map: plaqueTex, roughness: 0.45, metalness: 0.3 }), 0, TOP - 0.02, D / 2 + FR + 0.001);

  /* ---------- 軌道曲線、河、山 ---------- */
  const track = new T.CatmullRomCurve3(PLAN.track.map(p => { const [x, z] = V2(p); return new T.Vector3(x, 0, z); }), true, 'catmullrom', 0.2);
  const L = track.getLength();
  const sU = s => ((s / PLAN.trackLen) % 1 + 1) % 1;       // 平面圖的里程 → 曲線參數
  const TN = 860, tpts = track.getSpacedPoints(TN);
  const TUN = PLAN.tunnel.s.map(sU);
  const inTunnel = u => u > TUN[0] && u < TUN[1];
  const openPts = tpts.filter((p, i) => !inTunnel(i / TN)), tunPts = tpts.filter((p, i) => inTunnel(i / TN));
  const river = new T.CatmullRomCurve3(PLAN.river.map(p => { const [x, z] = V2(p); return new T.Vector3(x, 0, z); }), false, 'centripetal');
  const rpts = river.getSpacedPoints(160);
  const PD = PLAN.pond, PDc = V2(PD.at);
  const MPOLY = PLAN.mountain.map(V2);
  const inPoly = (x, z, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, zi] = poly[i], [xj, zj] = poly[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
  const polyDist = (x, z, poly) => { let b = 1e9; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [ax, az] = poly[j], [bx, bz] = poly[i], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); b = Math.min(b, Math.hypot(x - ax - dx * t, z - az - dz * t)); } return b; };
  const distTo = (pts, x, z) => { let b = 1e9; for (let i = 0; i < pts.length; i++) { const dx = pts[i].x - x, dz = pts[i].z - z, d = dx * dx + dz * dz; if (d < b) b = d; } return Math.sqrt(b); };
  const noise = (x, z) => Math.sin(x * 7.1 + 1.3) * Math.sin(z * 6.3 + 0.4) * 0.5 + Math.sin(x * 17.3 + z * 13.1) * 0.25 + Math.sin(x * 31.7 - z * 27.9) * 0.12;
  const BED = 0.03;                                                     // 路基高
  function field(x, z) {
    const dT = distTo(openPts, x, z), dTun = tunPts.length ? distTo(tunPts, x, z) : 9, dR = distTo(rpts, x, z);
    const dP = Math.hypot((x - PDc[0]) / PD.rx, (z - PDc[1]) / PD.ry);
    let h = 0.022 + noise(x, z) * 0.01;
    const inside = inPoly(x, z, MPOLY), edge = polyDist(x, z, MPOLY);
    if (inside) {   // 山：多邊形內隆起，三座峰
      let m = 0.05 + 0.04 * noise(x * 2.3, z * 2.3);
      PLAN.peaks.forEach(([px, py, ph]) => { const [cx, cz] = V2([px, py]); const d = Math.hypot(x - cx, z - cz) / 0.42; if (d < 1) m = Math.max(m, ph * Math.pow(Math.cos(d * Math.PI / 2), 1.3) * (0.9 + 0.2 * noise(x * 4, z * 4))); });
      h += m * T.MathUtils.smoothstep(edge, 0, 0.12);
      if (dTun < 0.08) h = Math.max(h, 0.13);                           // 隧道上方保留山體
    }
    const hill = (cx, cz, r, hh) => { const d = Math.hypot(x - cx, z - cz) / r; if (d < 1) h += hh * (1 - d * d) * (1 - d * d); };
    hill(0.0, -0.2, 0.32, 0.035); hill(1.62, -0.95, 0.25, 0.04); hill(-1.62, 1.0, 0.25, 0.03);
    h = BED + (h - BED) * T.MathUtils.smoothstep(dT, 0.045, 0.11);   // 路基壓平（隧道段不壓）
    const carve = Math.min(T.MathUtils.smoothstep(dR, PLAN.riverW / 2, PLAN.riverW / 2 + 0.04), T.MathUtils.smoothstep(dP, 1.0, 1.35));
    if (dT > 0.05) h = -0.012 + (h + 0.012) * carve;                   // 河與池：下切到水面以下
    return { h, dT, dR, dP, inside };
  }
  const H = (x, z) => field(x, z).h;

  /* ---------- 地形：苔草、碎石路基、河岸、山岩 ---------- */
  const SEG = phone ? [150, 100] : [216, 144];
  const tg = new T.PlaneGeometry(W, D, SEG[0], SEG[1]); tg.rotateX(-Math.PI / 2);
  const P = tg.attributes.position, col = new Float32Array(P.count * 3), cc = new T.Color(), tmp = new T.Color();
  const zone = { depot: 0x7a8656, ferry: 0x5c7a48, midnight: 0x627058, mine: 0x6f6e50, blank: 0xe9e2d2 };
  const ST = PLAN.stations;
  ST.forEach(s => { s.p = V2(s.at); s.stopP = V2(s.stop); s.u = sU(s.s); });
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), z = P.getZ(i), f = field(x, z); P.setY(i, f.h);
    let ws = 0; cc.setRGB(0, 0, 0);
    ST.forEach(s => { const d = Math.hypot(x - s.p[0], z - s.p[1]); const w = 1 / Math.pow(d + 0.1, 4); ws += w; tmp.set(zone[s.id]).multiplyScalar(w); cc.add(tmp); });
    cc.multiplyScalar(1 / ws);
    cc.offsetHSL(0, 0, noise(x * 3, z * 3) * 0.05 + noise(x * 11, z * 9) * 0.02);
    if (f.inside && f.h > 0.07) cc.lerp(tmp.set(0x8d8478), T.MathUtils.smoothstep(f.h, 0.07, 0.24));            // 山岩
    if (f.dT < 0.085) cc.lerp(tmp.set(0x7a7066), 1 - T.MathUtils.smoothstep(f.dT, 0.04, 0.085));                  // 碎石路基
    if ((f.dR < 0.1 || f.dP < 1.5) && f.dT > 0.05) cc.lerp(tmp.set(0x4a4a3c), 1 - Math.min(T.MathUtils.smoothstep(f.dR, 0.05, 0.1), T.MathUtils.smoothstep(f.dP, 1.0, 1.5))); // 河岸泥
    col.set([cc.r, cc.g, cc.b], i * 3);
  }
  tg.setAttribute('color', new T.BufferAttribute(col, 3)); tg.computeVertexNormals();
  const terrain = add(tg, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), 0, TOP, 0); terrain.receiveShadow = false;   // 細網格收陰影會出條紋

  // 水面：整張桌子底下一片深青亮面，地形挖開的地方就是河與池
  const water = new T.MeshPhysicalMaterial({ color: 0x1a3644, roughness: 0.06, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.04, emissive: 0x0a1c26, emissiveIntensity: 0.7 });
  const wp = add(new T.PlaneGeometry(W - 0.02, D - 0.02), water, 0, TOP + 0.003, 0); wp.rotation.x = -Math.PI / 2;

  // 空白站：撕邊的鉛筆稿白紙
  const B = ST[4];
  const paperTex = canvasTex(512, 640, (x, w, h) => {
    x.clearRect(0, 0, w, h); x.fillStyle = '#f2ece0'; x.beginPath();
    for (let i = 0; i <= 40; i++) { const t = i / 40 * Math.PI * 2, r = 1 + Math.sin(i * 2.7) * 0.025 + (rnd() - 0.5) * 0.04; x.lineTo(w / 2 + Math.cos(t) * w * 0.47 * r, h / 2 + Math.sin(t) * h * 0.47 * r); }
    x.closePath(); x.fill();
    x.strokeStyle = 'rgba(70,62,58,.5)'; x.lineWidth = 1.6;
    const sk = (pts) => { x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); };
    for (let i = 0; i < 4; i++) { const tx = 110 + i * 90, ty = 160 + (i % 2) * 40; sk([[tx, ty + 60], [tx, ty]]); x.beginPath(); x.arc(tx, ty - 10, 26, 0, 6.3); x.stroke(); }
    sk([[80, 460], [430, 460]]); sk([[80, 480], [430, 480]]); for (let i = 0; i < 18; i++) sk([[90 + i * 19, 452], [90 + i * 19, 488]]);
    x.strokeStyle = 'rgba(70,62,58,.22)'; x.lineWidth = 1; for (let i = 0; i < 90; i++) { const a = rnd() * w, b = rnd() * h, l = 10 + rnd() * 40, t = rnd() * 6.28; sk([[a, b], [a + Math.cos(t) * l, b + Math.sin(t) * l]]); }
  });
  const paper = add(new T.PlaneGeometry(0.56, 0.76), new T.MeshStandardMaterial({ map: paperTex, transparent: true, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 }), B.p[0] + 0.02, TOP + BED + 0.004, B.p[1]);
  paper.rotation.x = -Math.PI / 2;

  /* ---------- 軌道：枕木（實例化）＋兩條鋼軌＋過河燈籠橋＋隧道口 ---------- */
  const RAIL_Y = TOP + BED + 0.003, GAUGE = 0.03;
  const ties = new T.InstancedMesh(box(0.05, 0.006, 0.012), mat(0x4a3a2c), TN); ties.castShadow = false;
  let tc = 0;
  for (let i = 0; i < TN; i++) {
    const u = i / TN; if (inTunnel(u)) continue;
    const p = track.getPointAt(u), t = track.getTangentAt(u);
    e3.set(0, Math.atan2(-t.z, t.x) + Math.PI / 2, 0); q.setFromEuler(e3);
    ties.setMatrixAt(tc++, m4.compose(v3.set(p.x, RAIL_Y, p.z), q, one));
  }
  ties.count = tc; root.add(ties);
  const RAIL = mat(0x9c9aa0, { r: 0.35, m: 0.9 });
  [-1, 1].forEach(s => {
    const pts = [];
    for (let i = 0; i < TN; i++) { const u = i / TN, p = track.getPointAt(u), t = track.getTangentAt(u); pts.push(new T.Vector3(p.x - t.z * s * GAUGE / 2, RAIL_Y + 0.006, p.z + t.x * s * GAUGE / 2)); }
    add(new T.TubeGeometry(new T.CatmullRomCurve3(pts, true), TN, 0.0024, 4, true), RAIL, 0, 0, 0);
  });
  const nearU = (x, z) => { let b = 1e9, bu = 0; for (let i = 0; i < TN; i++) { const d = (tpts[i].x - x) ** 2 + (tpts[i].z - z) ** 2; if (d < b) { b = d; bu = i / TN; } } return bu; };
  const frameAt = u => { const p = track.getPointAt(u), t = track.getTangentAt(u); return { p, t, a: Math.atan2(-t.z, t.x) }; };
  const WOOD = mat(0x6b4e36), DARKW = mat(0x4a3628), ROOF = mat(0x3d3638, { r: 0.7 }), WALL = mat(0xe9dfcd), STONE = mat(0x9a9286, { r: 0.95 }), IRON = mat(0x34383f, { r: 0.5, m: 0.6 });
  { // 燈籠橋：軌道過河（平面圖標的位置）
    const [bx, bz] = V2(PLAN.bridge.at), f = frameAt(nearU(bx, bz));
    const g = new T.Group(); g.position.set(f.p.x, RAIL_Y, f.p.z); g.rotation.y = f.a; root.add(g);
    add(box(PLAN.bridge.len + 0.04, 0.012, 0.06), DARKW, 0, -0.004, 0, g, true);
    [-1, 1].forEach(s => { for (let k = 0; k < 7; k++) add(box(0.004, 0.035, 0.004), WOOD, -0.12 + k * 0.04, 0.018, s * 0.03, g); add(box(PLAN.bridge.len + 0.04, 0.004, 0.005), WOOD, 0, 0.036, s * 0.03, g);
      for (let k = 0; k < 4; k++) add(new T.SphereGeometry(0.0065, 10, 8), lit(0xff9a4a, 0.35, 2.6), -0.09 + k * 0.06, 0.03, s * 0.036, g); });
    [-0.12, 0.12].forEach(x => add(box(0.03, 0.05, 0.07), STONE, x, -0.03, 0, g, true));
  }
  { // 隧道口：兩端石拱
    const portal = (pp, toward) => {
      const [x, z] = V2(pp), f = frameAt(nearU(x, z)), g = new T.Group(); g.position.set(f.p.x, RAIL_Y - 0.003, f.p.z); g.rotation.y = f.a + (toward ? 0 : Math.PI); root.add(g);
      const arch = new T.Mesh(new T.TorusGeometry(0.036, 0.012, 8, 18, Math.PI), STONE); arch.rotation.y = Math.PI / 2; arch.position.set(0, 0.02, 0); arch.castShadow = true; g.add(arch);
      [-1, 1].forEach(s => add(box(0.02, 0.04, 0.024), STONE, 0, 0.012, s * 0.04, g, true));
      add(box(0.006, 0.05, 0.07), mat(0x0b0b0e, { r: 1 }), 0.012, 0.022, 0, g);
      add(box(0.03, 0.02, 0.11), STONE, 0, 0.062, 0, g, true);
    };
    portal(PLAN.tunnel.from, true); portal(PLAN.tunnel.to, false);
  }

  /* ---------- 小工具：房子、窗光、樹、石頭、灌木、路燈 ---------- */
  const winTex = canvasTex(64, 64, (x, w, h) => { x.fillStyle = '#2a2420'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd08a'; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) x.fillRect(8 + i * 28, 10 + j * 26, 18, 16); });
  const winMat = new T.MeshStandardMaterial({ map: winTex, emissive: 0xffc070, emissiveMap: winTex, emissiveIntensity: 1.6, roughness: 0.6 }); glow.push({ m: winMat, lo: 0.2, hi: 1.9 });
  function house(x, z, w, d, h, ry = 0, roof = ROOF, wall = WALL) {
    const g = new T.Group(); g.position.set(x, TOP + H(x, z), z); g.rotation.y = ry; root.add(g);
    add(box(w, h, d), wall, 0, h / 2, 0, g, true);
    add(new T.PlaneGeometry(w * 0.6, h * 0.45), winMat, 0, h * 0.5, d / 2 + 0.001, g);
    add(new T.PlaneGeometry(w * 0.6, h * 0.45), winMat, 0, h * 0.5, -d / 2 - 0.001, g).rotation.y = Math.PI;
    [-1, 1].forEach(s => { const r = add(box(w + 0.02, 0.006, d * 0.62), roof, 0, h + d * 0.16, s * d * 0.25, g, true); r.rotation.x = s * 0.62; });
    return g;
  }
  const blocked = [];                       // 站體與擺設的空地，種樹時避開
  const keep = (x, z, r) => blocked.push([x, z, r]);
  ST.forEach(s => keep(s.p[0], s.p[1], Math.max(s.size[0], s.size[1]) * 0.5));
  const pineN = phone ? 60 : 110, roundN = phone ? 50 : 90;
  const pines = new T.InstancedMesh(new T.ConeGeometry(0.03, 0.1, 7), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }), pineN);
  const rounds = new T.InstancedMesh(new T.IcosahedronGeometry(0.034, 1), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, flatShading: true }), roundN);
  const trunks = new T.InstancedMesh(cyl(0.004, 0.006, 0.04, 5), WOOD, pineN + roundN);
  pines.castShadow = rounds.castShadow = true;
  let pn = 0, rn = 0, kn = 0; const tcol = new T.Color();
  const freeAt = (x, z, pad) => { const f = field(x, z); if (f.dT < 0.1 || f.dR < 0.11 || f.dP < 1.5) return null; if (blocked.some(([bx, bz, br]) => Math.hypot(x - bx, z - bz) < br + pad)) return null; if (Math.hypot(x - B.p[0], z - B.p[1]) < 0.42) return null; return f; };
  for (let k = 0; k < 2400 && (pn < pineN || rn < roundN); k++) {
    const x = (rnd() - 0.5) * (W - 0.1), z = (rnd() - 0.5) * (D - 0.1), f = freeAt(x, z, 0.02); if (!f || f.h > 0.2) continue;
    const s = 0.65 + rnd() * 0.75, y = TOP + f.h;
    const cherry = Math.hypot(x - 0.95, z - 0.15) < 0.45 && rnd() < 0.45;
    const usePine = f.inside || (rnd() < 0.42 && !cherry);
    if (usePine && pn < pineN) {
      pines.setMatrixAt(pn, m4.compose(v3.set(x, y + 0.08 * s, z), q.identity(), sc.setScalar(s)));
      pines.setColorAt(pn++, tcol.setHSL(0.36 + rnd() * 0.05, 0.3, 0.26 + rnd() * 0.08));
    } else if (!usePine && rn < roundN) {
      e3.set(0, rnd() * 6, 0); q.setFromEuler(e3);
      rounds.setMatrixAt(rn, m4.compose(v3.set(x, y + 0.065 * s, z), q, sc.set(s, s * 0.85, s)));
      rounds.setColorAt(rn++, cherry ? tcol.setHSL(0.94, 0.45, 0.78) : tcol.setHSL(0.18 + rnd() * 0.08, 0.38, 0.36 + rnd() * 0.1));
    } else continue;
    trunks.setMatrixAt(kn++, m4.compose(v3.set(x, y + 0.02 * s, z), q.identity(), sc.setScalar(s)));
  }
  pines.count = pn; rounds.count = rn; trunks.count = kn; root.add(pines, rounds, trunks);
  const rockN = phone ? 70 : 130, bushN = phone ? 80 : 150;
  const rocks = new T.InstancedMesh(new T.DodecahedronGeometry(0.02, 0), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, flatShading: true }), rockN);
  const bushes = new T.InstancedMesh(new T.IcosahedronGeometry(0.014, 0), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true }), bushN);
  rocks.castShadow = true;
  let rk = 0, bk = 0;
  for (let k = 0; k < 3000 && (rk < rockN || bk < bushN); k++) {
    const x = (rnd() - 0.5) * (W - 0.1), z = (rnd() - 0.5) * (D - 0.1);
    const f = field(x, z); if (f.dT < 0.07 || (f.dR < 0.06 && f.dP > 1) || f.dP < 1) continue; if (Math.hypot(x - B.p[0], z - B.p[1]) < 0.36) continue;
    const nearWater = f.dR < 0.13 || f.dP < 1.7, nearEdge = Math.abs(x) > W / 2 - 0.15 || Math.abs(z) > D / 2 - 0.15;
    if (rk < rockN && (nearWater || f.inside || nearEdge || rnd() < 0.15)) {
      const s = 0.5 + rnd() * (f.inside ? 1.6 : 1.0); e3.set(rnd() * 3, rnd() * 3, rnd() * 3); q.setFromEuler(e3);
      rocks.setMatrixAt(rk, m4.compose(v3.set(x, TOP + f.h + 0.006 * s, z), q, sc.set(s, s * 0.7, s)));
      rocks.setColorAt(rk++, tcol.setHSL(0.08, 0.06 + rnd() * 0.05, 0.42 + rnd() * 0.12));
    } else if (bk < bushN && !blocked.some(([bx, bz, br]) => Math.hypot(x - bx, z - bz) < br)) {
      const s = 0.6 + rnd() * 0.9;
      bushes.setMatrixAt(bk, m4.compose(v3.set(x, TOP + f.h + 0.008 * s, z), q.identity(), sc.set(s, s * 0.7, s)));
      const fl = rnd(); bushes.setColorAt(bk++, fl < 0.2 ? tcol.setHSL(0.9, 0.35, 0.75) : fl < 0.3 ? tcol.setHSL(0.13, 0.5, 0.75) : fl < 0.38 ? tcol.setHSL(0.75, 0.3, 0.7) : tcol.setHSL(0.22 + rnd() * 0.06, 0.35, 0.34 + rnd() * 0.1));
    }
  }
  rocks.count = rk; bushes.count = bk; root.add(rocks, bushes);
  const lamp = (x, z, c = 0xffd7a0, hgt = 0.1) => { const y = TOP + H(x, z); add(cyl(0.0022, 0.0028, hgt, 5), IRON, x, y + hgt / 2, z); add(box(0.012, 0.014, 0.012), lit(c, 0.2, 2.6), x, y + hgt + 0.006, z); add(new T.ConeGeometry(0.011, 0.008, 4), IRON, x, y + hgt + 0.017, z).rotation.y = Math.PI / 4; };

  /* ---------- 月台與「真正的夜航在這裡」立牌 ---------- */
  const PLAT = [];
  function platform(s, c) {
    const f = frameAt(s.u), side = Math.sign((s.p[0] - f.p.x) * -f.t.z + (s.p[1] - f.p.z) * f.t.x) || 1;   // 月台放在站區那一側
    const g = new T.Group(); g.position.set(f.p.x - f.t.z * side * 0.052, TOP + BED, f.p.z + f.t.x * side * 0.052); g.rotation.y = f.a; root.add(g);
    add(box(0.32, 0.016, 0.042), mat(c, { r: 0.85 }), 0, 0.008, 0, g, true);
    add(box(0.32, 0.003, 0.004), mat(0xd9c27a), 0, 0.0165, -side * 0.019, g);
    [-0.12, 0.12].forEach(x => { add(cyl(0.0018, 0.0018, 0.055, 4), IRON, x, 0.044, side * 0.012, g); add(new T.SphereGeometry(0.0058, 8, 6), lit(0xffd7a0, 0.2, 2.6), x, 0.073, side * 0.012, g); });
    const tex = canvasTex(256, 64, (x, w, h) => { x.fillStyle = '#f3ead8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#2a2420'; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, h - 6); x.fillStyle = '#2a2420'; x.font = '600 34px "Noto Sans TC",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s.name, w / 2, h / 2 + 2); });
    add(new T.PlaneGeometry(0.08, 0.02), new T.MeshStandardMaterial({ map: tex, roughness: 0.7, side: T.DoubleSide }), 0, 0.055, side * 0.014, g);
    [-0.03, 0.03].forEach(x => add(cyl(0.0012, 0.0012, 0.045, 4), IRON, x, 0.03, side * 0.0145, g));
    const pin = new T.Group(); pin.position.set(0.17, 0.016, side * 0.012); g.add(pin);
    add(cyl(0.0025, 0.0025, 0.1, 6), BRASS, 0, 0.05, 0, pin);
    const flag = add(new T.SphereGeometry(0.012, 14, 10), new T.MeshStandardMaterial({ color: 0xffc860, emissive: 0xffa040, emissiveIntensity: 0, roughness: 0.3, metalness: 0.4 }), 0, 0.11, 0, pin);
    PLAT.push({ s, pin, flag });
  }

  /* ---------- 晨庫：三拱石砌車庫、轉車盤、水塔、木箱、原木堆 ---------- */
  const S0 = ST[0];
  {
    const g = new T.Group(); g.position.set(S0.p[0] + 0.1, TOP + BED, S0.p[1] + 0.02); root.add(g);
    const BRICK = mat(0x9a7258, { r: 0.9 }), SLATE = mat(0x3a3a44, { r: 0.6 });
    add(box(0.36, 0.12, 0.2), BRICK, 0, 0.06, 0, g, true);
    [-1, 1].forEach(s => { const r = add(box(0.38, 0.008, 0.13), SLATE, 0, 0.152, s * 0.05, g, true); r.rotation.x = -s * 0.62; });
    add(box(0.024, 0.06, 0.024), BRICK, 0.1, 0.18, -0.03, g, true);
    const door = lit(0xffc57a, 0.25, 1.5);
    [-0.11, 0, 0.11].forEach(x => { const a = new T.Mesh(new T.CircleGeometry(0.04, 16, 0, Math.PI), door); a.position.set(x, 0.045, 0.1005); g.add(a); add(box(0.08, 0.045, 0.002), door, x, 0.022, 0.1005, g); });
    for (let i = 0; i < 6; i++) add(new T.PlaneGeometry(0.03, 0.022), winMat, -0.15 + i * 0.06, 0.1, -0.1005, g).rotation.y = Math.PI;
    [-0.11, 0, 0.11].forEach(x => [-1, 1].forEach(s => add(box(0.0035, 0.004, 0.16), RAIL, x + s * GAUGE / 2, 0.003, 0.16, g)));
    for (let i = 0; i < 5; i++) add(box(0.03, 0.025, 0.03), WOOD, -0.2 - (i % 2) * 0.035, 0.0125 + Math.floor(i / 2) * 0.026, 0.1 - (i % 3) * 0.03, g, true);
    for (let i = 0; i < 6; i++) add(cyl(0.008, 0.008, 0.09, 8), mat(0x8a6440), 0.24, 0.008 + Math.floor(i / 3) * 0.015, 0.1 + (i % 3) * 0.017 - (i >= 3 ? 0.008 : 0), g).rotation.z = Math.PI / 2;
  }
  const [ttx, ttz] = V2(PLAN.turntable.at), turn = new T.Group(); turn.position.set(ttx, TOP + BED, ttz); root.add(turn);
  add(cyl(PLAN.turntable.d / 2 + 0.01, PLAN.turntable.d / 2 + 0.01, 0.008, 40), mat(0x5a524a), 0, 0.002, 0, turn);
  add(new T.TorusGeometry(PLAN.turntable.d / 2, 0.004, 6, 40), BRASS, 0, 0.007, 0, turn).rotation.x = Math.PI / 2;
  const turnBridge = new T.Group(); turn.add(turnBridge);
  add(box(PLAN.turntable.d - 0.01, 0.01, 0.036), IRON, 0, 0.011, 0, turnBridge);
  [-1, 1].forEach(s => add(box(PLAN.turntable.d - 0.01, 0.004, 0.0035), RAIL, 0, 0.018, s * GAUGE / 2, turnBridge));
  { const x = S0.p[0] - 0.34, z = S0.p[1] - 0.1, tw = new T.Group(); tw.position.set(x, TOP + H(x, z), z); root.add(tw);    // 水塔
    [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => add(cyl(0.0035, 0.0035, 0.1, 5), WOOD, a * 0.022, 0.05, b * 0.022, tw));
    add(cyl(0.035, 0.035, 0.05, 16), mat(0x7a5a40), 0, 0.125, 0, tw, true); add(new T.ConeGeometry(0.04, 0.03, 16), ROOF, 0, 0.165, 0, tw); }
  lamp(S0.p[0] + 0.32, S0.p[1] - 0.14); lamp(S0.p[0] - 0.12, S0.p[1] - 0.16);
  platform(S0, 0x8f8a80);

  /* ---------- 燈籠渡口：皮影戲棚、河岸町屋、拱橋、碼頭小船、燈籠串 ---------- */
  const S1 = ST[1];
  const shadowTex = canvasTex(256, 160, (x, w, h) => {
    const gr = x.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.6); gr.addColorStop(0, '#ffe6b0'); gr.addColorStop(1, '#d9842e'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.fillStyle = '#2a1408';
    x.beginPath(); x.ellipse(80, 66, 14, 16, 0, 0, 6.3); x.fill(); x.fillRect(70, 80, 22, 50); x.fillRect(54, 90, 16, 6); x.fillRect(92, 94, 30, 5);
    x.beginPath(); x.moveTo(150, 130); x.lineTo(170, 60); x.lineTo(190, 130); x.fill(); x.beginPath(); x.arc(170, 52, 12, 0, 6.3); x.fill(); x.fillRect(176, 70, 26, 5);
  });
  const screenMat = new T.MeshStandardMaterial({ map: shadowTex, emissive: 0xffffff, emissiveMap: shadowTex, emissiveIntensity: 1.4, roughness: 0.8, side: T.DoubleSide }); glow.push({ m: screenMat, lo: 0.3, hi: 1.6 });
  { const x = S1.p[0] - 0.06, z = S1.p[1] - 0.12, g = new T.Group(); g.position.set(x, TOP + H(x, z), z); g.rotation.y = Math.PI / 2 - 0.2; root.add(g);   // 皮影戲棚
    add(box(0.15, 0.008, 0.08), DARKW, 0, 0.004, 0, g, true);
    add(new T.PlaneGeometry(0.11, 0.07), screenMat, 0, 0.055, 0.035, g);
    const RED = mat(0x8a2e2a, { r: 0.8 });
    [-1, 1].forEach(s => add(box(0.02, 0.1, 0.07), RED, s * 0.065, 0.05, 0, g, true)); add(box(0.15, 0.025, 0.075), RED, 0, 0.1, 0, g, true);
    const tent = add(new T.ConeGeometry(0.1, 0.05, 4), RED, 0, 0.137, 0, g, true); tent.rotation.y = Math.PI / 4; tent.scale.set(1, 1, 0.55); }
  house(S1.p[0] + 0.08, S1.p[1] + 0.12, 0.08, 0.07, 0.065, 0.1); house(S1.p[0] - 0.12, S1.p[1] + 0.16, 0.07, 0.07, 0.06, -0.3); house(S1.p[0] + 0.06, S1.p[1] - 0.24, 0.08, 0.06, 0.07, 0.2);
  for (let i = 0; i < 12; i++) { const x = S1.p[0] - 0.16 + i * 0.024, z = S1.p[1] - 0.2 + Math.sin(i * 0.6) * 0.01; add(new T.SphereGeometry(0.0055, 8, 6), lit(0xffa050, 0.3, 2.4), x, TOP + 0.11 - Math.sin(i / 11 * Math.PI) * 0.012, z); }
  [S1.p[0] - 0.17, S1.p[0] + 0.12].forEach(x => add(cyl(0.002, 0.002, 0.11, 4), WOOD, x, TOP + H(x, S1.p[1] - 0.2) + 0.055, S1.p[1] - 0.2));
  { // 行人拱橋（河中段）＋池邊碼頭與小船
    const rp = river.getPointAt(0.55), rt = river.getTangentAt(0.55), g = new T.Group(); g.position.set(rp.x, TOP + 0.02, rp.z); g.rotation.y = Math.atan2(-rt.z, rt.x) + Math.PI / 2; root.add(g);
    const archC = new T.QuadraticBezierCurve3(new T.Vector3(-0.1, 0, 0), new T.Vector3(0, 0.07, 0), new T.Vector3(0.1, 0, 0));
    add(new T.TubeGeometry(archC, 16, 0.012, 4, false), DARKW, 0, 0, 0, g, true).scale.set(1, 1, 2.2);
    [-1, 1].forEach(s => { for (let k = 0; k < 5; k++) { const p = archC.getPoint(k / 4); add(box(0.003, 0.025, 0.003), WOOD, p.x, p.y + 0.02, s * 0.025, g); if (k % 2) add(new T.SphereGeometry(0.005, 8, 6), lit(0xff9a4a, 0.3, 2.4), p.x, p.y + 0.036, s * 0.025, g); } });
    const pd = new T.Group(); pd.position.set(PDc[0] + 0.12, TOP + 0.006, PDc[1] + 0.07); pd.rotation.y = 0.4; root.add(pd);
    add(box(0.12, 0.006, 0.035), DARKW, 0, 0.004, 0, pd, true); [-0.05, 0, 0.05].forEach(x => [-1, 1].forEach(s => add(cyl(0.002, 0.002, 0.03, 4), WOOD, x, -0.006, s * 0.016, pd)));
    const boat = add(cyl(0.014, 0.008, 0.06, 8, 1, false, 0, Math.PI), mat(0x8a6440), PDc[0] + 0.02, TOP + 0.004, PDc[1] + 0.02); boat.rotation.set(Math.PI, 0.6, Math.PI / 2); boat.scale.set(1, 1, 0.7);
  }
  lamp(S1.p[0] - 0.18, S1.p[1] + 0.22); lamp(S1.p[0] + 0.15, S1.p[1] - 0.05);
  platform(S1, 0x7a6a58);
  const lanternN = 16, lanterns = new T.InstancedMesh(new T.SphereGeometry(0.007, 8, 6), lit(0xffb35a, 0.5, 2.8), lanternN); lanterns.castShadow = false; root.add(lanterns);
  const lanternPhase = Array.from({ length: lanternN }, (_, i) => i / lanternN + rnd() * 0.03);

  /* ---------- 十二點便利站：便利店、販賣機、雨棚、路燈、小雨雲與雨絲 ---------- */
  const S2 = ST[2];
  { const g = new T.Group(); g.position.set(S2.p[0] + 0.05, TOP + BED, S2.p[1] - 0.04); root.add(g);
    add(box(0.2, 0.085, 0.12), mat(0xefe9dc), 0, 0.0425, 0, g, true);
    add(box(0.204, 0.014, 0.124), lit(0x6fe0c0, 0.4, 2.4), 0, 0.075, 0, g);
    add(new T.PlaneGeometry(0.17, 0.05), lit(0xeafff6, 0.35, 2.0), 0, 0.032, 0.0605, g);
    const awn = canvasTex(64, 16, (x, w, h) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#f2ece0' : '#b8433e'; x.fillRect(i * 8, 0, 8, h); } });
    const aw = add(box(0.2, 0.004, 0.04), new T.MeshStandardMaterial({ map: awn, roughness: 0.8 }), 0, 0.065, 0.075, g); aw.rotation.x = 0.35;
    add(box(0.22, 0.008, 0.13), mat(0x5a5e66, { m: 0.3, r: 0.5 }), 0, 0.092, 0, g);
    [0xe85a6a, 0x5aa0e8, 0xf0c050, 0x7ad07a, 0xb07ae0].forEach((c, i) => add(box(0.026, 0.055, 0.02), lit(c, 0.35, 1.8), 0.13 + (i % 2) * 0.03, 0.0275, 0.03 - Math.floor(i / 2) * 0.03, g, true));
    add(box(0.008, 0.035, 0.03), mat(0xd9d4cc), -0.12, 0.018, 0.05, g); }
  lamp(S2.p[0] - 0.22, S2.p[1] + 0.12, 0xdffcf0, 0.12); lamp(S2.p[0] + 0.24, S2.p[1] + 0.12, 0xdffcf0, 0.12);
  const wet = add(new T.PlaneGeometry(S2.size[0] + 0.06, S2.size[1] + 0.04), new T.MeshPhysicalMaterial({ color: 0x3a3e44, roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.55, polygonOffset: true, polygonOffsetFactor: -1 }), S2.p[0], TOP + BED + 0.002, S2.p[1]); wet.rotation.x = -Math.PI / 2;   // 濕地反光
  const cloud = new T.Group(); cloud.position.set(S2.p[0], TOP + 0.36, S2.p[1]); root.add(cloud);
  const CLOUD = new T.MeshStandardMaterial({ color: 0x8a8e98, roughness: 1, transparent: true, opacity: 0.88 });
  for (let i = 0; i < 9; i++) add(new T.IcosahedronGeometry(0.05 + rnd() * 0.035, 1), CLOUD, (rnd() - 0.5) * 0.36, (rnd() - 0.5) * 0.04, (rnd() - 0.5) * 0.16, cloud);
  const rainN = phone ? 120 : 220, rainPos = new Float32Array(rainN * 6), rainV = new Float32Array(rainN);
  for (let i = 0; i < rainN; i++) { const x = S2.p[0] + (rnd() - 0.5) * 0.4, z = S2.p[1] + (rnd() - 0.5) * 0.22, y = TOP + 0.04 + rnd() * 0.3; rainPos.set([x, y, z, x - 0.002, y - 0.025, z], i * 6); rainV[i] = 0.7 + rnd() * 0.4; }
  const rainG = new T.BufferGeometry(); rainG.setAttribute('position', new T.BufferAttribute(rainPos, 3));
  root.add(new T.LineSegments(rainG, new T.LineBasicMaterial({ color: 0xcfe6f2, transparent: true, opacity: 0.45 })));
  platform(S2, 0x6a6d74);

  /* ---------- 回聲礦坑：山腳月台、水晶洞口、井架、礦車、圍欄 ---------- */
  const S3 = ST[3], [cvx, cvz] = V2(PLAN.cave.at);
  { const y = TOP + H(cvx, cvz + 0.06), g = new T.Group(); g.position.set(cvx, y, cvz + 0.05); root.add(g);    // 洞口朝南（朝向軌道）
    const mouth = add(new T.CircleGeometry(PLAN.cave.w / 2, 24, 0, Math.PI), new T.MeshStandardMaterial({ color: 0x150f22, emissive: 0x6a48c8, emissiveIntensity: 0.6, roughness: 1 }), 0, 0.0, 0.006, g); glow.push({ m: mouth.material, lo: 0.25, hi: 0.9 });
    [-1, 1].forEach(s => add(box(0.012, 0.09, 0.012), WOOD, s * 0.085, 0.045, 0.012, g, true)); add(box(0.19, 0.014, 0.016), WOOD, 0, 0.088, 0.012, g, true);
    for (let i = 0; i < 6; i++) { const c = add(new T.OctahedronGeometry(0.012 + rnd() * 0.01), lit(i % 3 ? 0xb08cff : 0x7fe0e0, 0.6, 2.4), (rnd() - 0.5) * 0.1, 0.012 + rnd() * 0.035, 0.0, g); c.scale.y = 1.8; c.rotation.z = (rnd() - 0.5) * 0.8; }
    const tw = new T.Group(); tw.position.set(0.15, 0.0, 0.04); g.add(tw);    // 井架
    [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => { const l = add(box(0.006, 0.16, 0.006), WOOD, a * 0.022, 0.08, b * 0.022, tw); l.rotation.z = -a * 0.08; l.rotation.x = b * 0.08; });
    for (let k = 0; k < 3; k++) add(box(0.05, 0.005, 0.05), DARKW, 0, 0.04 + k * 0.05, 0, tw);
    add(new T.TorusGeometry(0.018, 0.003, 6, 16), IRON, 0, 0.17, 0, tw); }
  for (let i = 0; i < 3; i++) { const x = S3.p[0] + 0.12 + i * 0.05, z = S3.p[1] - 0.12, c = new T.Group(); c.position.set(x, TOP + H(x, z), z); root.add(c);   // 礦車
    add(box(0.035, 0.02, 0.024), mat(0x5a4636), 0, 0.016, 0, c, true); add(new T.OctahedronGeometry(0.009), lit(0xa98bff, 0.5, 2.0), 0, 0.03, 0, c); [-1, 1].forEach(s => add(cyl(0.005, 0.005, 0.026, 8), IRON, s * 0.011, 0.006, 0, c).rotation.x = Math.PI / 2); }
  for (let i = 0; i < 8; i++) { const x = S3.p[0] - 0.2 + i * 0.05, z = S3.p[1] + 0.12; add(box(0.004, 0.025, 0.004), WOOD, x, TOP + H(x, z) + 0.012, z); if (i) add(box(0.05, 0.003, 0.003), WOOD, x - 0.025, TOP + H(x, z) + 0.02, z); }
  lamp(S3.p[0] - 0.24, S3.p[1] - 0.1, 0xffd08a); lamp(S3.p[0] + 0.28, S3.p[1] - 0.16, 0xffd08a);
  const cryN = phone ? 30 : 50, crystals = new T.InstancedMesh(new T.OctahedronGeometry(0.012, 0), new T.MeshStandardMaterial({ color: 0xc0a8ff, emissive: 0x8a6cff, emissiveIntensity: 1.6, roughness: 0.2, metalness: 0.1 }), cryN);
  glow.push({ m: crystals.material, lo: 0.4, hi: 2.0 });
  let cn = 0;
  for (let k = 0; k < 600 && cn < cryN; k++) {
    const x = -1.75 + rnd() * 1.5, z = -1.15 + rnd() * 0.65, f = field(x, z); if (!f.inside || f.h < 0.05 || f.dT < 0.06) continue;
    const s = 0.6 + rnd() * 1.3; e3.set((rnd() - 0.5) * 0.8, rnd() * 6, (rnd() - 0.5) * 0.8); q.setFromEuler(e3);
    crystals.setMatrixAt(cn, m4.compose(v3.set(x, TOP + f.h + 0.006 * s, z), q, sc.set(s * 0.7, s * 1.7, s * 0.7)));
    crystals.setColorAt(cn++, tcol.setHSL(rnd() < 0.3 ? 0.48 : 0.73, 0.55, 0.7));
  }
  crystals.count = cn; root.add(crystals);
  platform(S3, 0x5a524c);

  /* ---------- 空白站：線稿房子、線稿樹、線稿月台與路燈 ---------- */
  const PENCIL = new T.LineBasicMaterial({ color: 0x3e3834, transparent: true, opacity: 0.9 });
  const sketch = (geo, x, y, z, ry = 0, parent = root) => { const l = new T.LineSegments(new T.EdgesGeometry(geo, 1), PENCIL); l.position.set(x, y, z); l.rotation.y = ry; parent.add(l); return l; };
  const by = TOP + BED + 0.005;
  sketch(box(0.1, 0.07, 0.08), B.p[0] + 0.06, by + 0.035, B.p[1] - 0.2, 0.2); sketch(new T.ConeGeometry(0.075, 0.05, 4, 1), B.p[0] + 0.06, by + 0.095, B.p[1] - 0.2, 0.2 + Math.PI / 4);
  sketch(box(0.06, 0.05, 0.06), B.p[0] + 0.1, by + 0.025, B.p[1] + 0.2, -0.3);
  { const g = new T.Group(); g.position.set(B.p[0] - 0.1, by, B.p[1]); g.rotation.y = Math.PI / 2; root.add(g);    // 線稿月台雨棚與長椅
    sketch(box(0.22, 0.004, 0.06), 0, 0.08, 0, 0, g);
    [-0.1, 0.1].forEach(x => sketch(box(0.003, 0.08, 0.003), x, 0.04, 0, 0, g));
    sketch(box(0.06, 0.012, 0.02), 0, 0.012, 0.012, 0, g); }
  for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3, x = B.p[0] + Math.cos(a) * 0.16, z = B.p[1] + Math.sin(a) * 0.27; sketch(new T.ConeGeometry(0.026, 0.07, 6, 1), x, by + 0.05, z); sketch(cyl(0.003, 0.003, 0.02, 4), x, by + 0.01, z); }
  sketch(cyl(0.002, 0.002, 0.1, 4), B.p[0] + 0.12, by + 0.05, B.p[1] - 0.02);
  add(new T.SphereGeometry(0.006, 8, 6), lit(0xffe2b0, 0.3, 2.2), B.p[0] + 0.12, by + 0.104, B.p[1] - 0.02);      // 只有燈是亮的
  platform(B, 0xe6dfd0);

  /* ---------- 小火車：蒸汽車頭＋煤水車＋三節客車 ---------- */
  const train = []; const BLACK = mat(0x24232a, { r: 0.4, m: 0.45 }), RED = mat(0x7a2a2a, { r: 0.5 }), GOLD = mat(0xd4ad62, { r: 0.3, m: 0.8 }), CAR = mat(0x4a3a30, { r: 0.55 });
  const carWin = lit(0xffd38a, 0.3, 2.2);
  { const g = new T.Group();
    add(cyl(0.015, 0.015, 0.1, 16), BLACK, 0.022, 0.03, 0, g, true).rotation.z = Math.PI / 2;
    [0.0, 0.04].forEach(x => add(cyl(0.0158, 0.0158, 0.004, 16), GOLD, x, 0.03, 0, g).rotation.z = Math.PI / 2);
    add(box(0.045, 0.042, 0.034), BLACK, -0.045, 0.035, 0, g, true); add(box(0.052, 0.006, 0.04), BLACK, -0.045, 0.059, 0, g);
    add(cyl(0.005, 0.007, 0.026, 10), BLACK, 0.055, 0.056, 0, g); add(new T.SphereGeometry(0.007, 10, 8), GOLD, 0.025, 0.048, 0, g);
    [-1, 1].forEach(s => { const w = add(new T.PlaneGeometry(0.022, 0.014), carWin, -0.045, 0.042, s * 0.0171, g); if (s < 0) w.rotation.y = Math.PI; });
    add(new T.SphereGeometry(0.0045, 8, 6), lit(0xfff1c8, 0.8, 3.2), 0.074, 0.034, 0, g);
    add(new T.ConeGeometry(0.014, 0.018, 4), BLACK, 0.078, 0.012, 0, g).rotation.z = -Math.PI / 2;
    [-0.035, 0.0, 0.035].forEach(x => [-1, 1].forEach(s => add(cyl(0.01, 0.01, 0.003, 14), RED, x, 0.011, s * 0.0155, g).rotation.x = Math.PI / 2));
    add(box(0.13, 0.007, 0.03), BLACK, 0, 0.008, 0, g);
    root.add(g); train.push({ g, len: 0.135 }); }
  { const g = new T.Group(); add(box(0.06, 0.03, 0.032), BLACK, 0, 0.026, 0, g, true); add(box(0.05, 0.008, 0.026), mat(0x1a1a1a, { r: 1 }), 0, 0.044, 0, g); [-0.018, 0.018].forEach(x => [-1, 1].forEach(s => add(cyl(0.007, 0.007, 0.003, 12), BLACK, x, 0.008, s * 0.0155, g).rotation.x = Math.PI / 2)); root.add(g); train.push({ g, len: 0.062 }); }
  for (let i = 0; i < 3; i++) {
    const g = new T.Group();
    add(box(0.11, 0.034, 0.03), CAR, 0, 0.03, 0, g, true);
    const rf = add(cyl(0.02, 0.02, 0.114, 12, 1, false, 0, Math.PI), BLACK, 0, 0.042, 0, g); rf.rotation.z = Math.PI / 2; rf.scale.set(1, 0.35, 0.82);
    add(box(0.11, 0.004, 0.031), GOLD, 0, 0.016, 0, g);
    for (let k = 0; k < 4; k++) [-1, 1].forEach(s => { const w = add(new T.PlaneGeometry(0.017, 0.013), carWin, -0.039 + k * 0.026, 0.033, s * 0.0151, g); if (s < 0) w.rotation.y = Math.PI; });
    [-0.036, 0.036].forEach(x => [-1, 1].forEach(s => add(cyl(0.0065, 0.0065, 0.003, 12), BLACK, x, 0.008, s * 0.0155, g).rotation.x = Math.PI / 2));
    root.add(g); train.push({ g, len: 0.115 });
  }
  { let o = 0; train.forEach(c => { c.off = o + c.len / 2; o += c.len + 0.01; }); }
  const puffTex = canvasTex(64, 64, (x, w, h) => { const g = x.createRadialGradient(32, 32, 2, 32, 32, 30); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
  const puffs = Array.from({ length: phone ? 18 : 30 }, () => { const s = new T.Sprite(new T.SpriteMaterial({ map: puffTex, color: 0xdedad2, transparent: true, opacity: 0, depthWrite: false })); s.scale.setScalar(0.02); root.add(s); return { s, life: 1, v: new T.Vector3() }; });
  let puffI = 0, puffT = 0;

  /* ---------- 時刻：真正的夜航現在在哪（台灣時間） ---------- */
  const fmt = h => { h = ((h % 24) + 24) % 24; let H0 = Math.floor(h), m = Math.round((h - H0) * 60); if (m === 60) { H0 = (H0 + 1) % 24; m = 0; } return `${String(H0).padStart(2, '0')}:${String(m).padStart(2, '0')}`; };
  function service(h) {
    const hh = h < 12 ? h + 24 : h, N = ST.length;
    for (let i = 1; i < N; i++) { const s = ST[i]; if (hh >= s.arr && hh < s.dep) return { at: i, text: `真正的夜航正停在${s.name}（${fmt(s.arr)}–${fmt(s.dep)}）。${s.line}` }; }
    if (h >= 6 && h < 18.5) return { at: 0, text: `夜航白天在晨庫整備，${fmt(ST[0].dep)} 發車。` };
    for (let i = 0; i < N; i++) { const s = ST[i], n = ST[(i + 1) % N], arr = i + 1 === N ? 30 : n.arr; if (hh >= s.dep && hh < arr) return { at: -1, next: (i + 1) % N, text: `真正的夜航正開往${n.name}，${fmt(arr)} 到站。` }; }
    return { at: 0, text: '夜航在晨庫。' };
  }

  /* ---------- 每格更新 ---------- */
  const SPEED = 0.17, DWELL = 6, NOSE = 0.24;    // 模型車每秒 17 公分、每站停 6 秒、車頭停在月台前端
  const wrap = x => ((x % L) + L) % L;
  const stopsAt = ST.map(s => s.u * L);
  let s0 = wrap(stopsAt[0] + NOSE + 0.01), dwell = 2, lastStop = 1, rush = 0, turnA = 0, turnGoal = 0, turnWait = 4, status = service(12), clock = 0;
  function tick(dt, h) {
    dt = Math.min(dt, 0.1); clock += dt;
    status = service(h);
    const n = Math.max(night(), 0.15);
    glow.forEach(o => { o.m.emissiveIntensity = o.lo + (o.hi - o.lo) * n; });
    PLAT.forEach((p, i) => { const on = status.at === i || status.next === i, goal = on ? (status.at === i ? 2.8 : 1.1) : 0; p.flag.material.emissiveIntensity += (goal - p.flag.material.emissiveIntensity) * Math.min(1, dt * 3); p.pin.visible = on; });
    if (dwell > 0) dwell -= dt;
    else {
      const sp = SPEED * (rush > 0 ? 2.4 : 1); if (rush > 0) rush -= dt;
      const prev = s0; s0 = wrap(s0 + sp * dt);
      stopsAt.forEach((st, i) => { const a = wrap(prev - st - NOSE), b = wrap(s0 - st - NOSE); if (a > L - 0.5 && b < 0.5 && lastStop !== i + 1) { dwell = rush > 0 ? 1.5 : DWELL; lastStop = i + 1; } });
    }
    train.forEach(c => {
      const u = wrap(s0 - c.off) / L, p = track.getPointAt(u), t = track.getTangentAt(u);
      c.g.position.set(p.x, RAIL_Y + 0.004, p.z); c.g.rotation.y = Math.atan2(-t.z, t.x);
      c.g.visible = !(u > TUN[0] + 0.006 && u < TUN[1] - 0.006);     // 進隧道就看不見
    });
    puffT -= dt; const moving = dwell <= 0, loco = train[0].g;
    if (puffT <= 0 && loco.visible) { puffT = moving ? 0.11 : 0.5; const p = puffs[puffI++ % puffs.length]; p.s.position.set(0.055, 0.075, 0).applyMatrix4(loco.matrix); p.life = 0; p.v.set((Math.random() - 0.5) * 0.012, 0.05 + Math.random() * 0.025, (Math.random() - 0.5) * 0.012); }
    puffs.forEach(p => { if (p.life >= 1) { p.s.material.opacity = 0; return; } p.life += dt / 2.8; p.s.position.addScaledVector(p.v, dt); p.s.scale.setScalar(0.016 + p.life * 0.07); p.s.material.opacity = 0.6 * (1 - p.life) * Math.min(1, p.life * 8); p.s.material.color.setHSL(0.08, 0.06, 0.88 - n * 0.35); });
    for (let i = 0; i < lanternN; i++) {   // 河燈從東邊桌緣順流漂進小池
      const u = (lanternPhase[i] + clock * 0.014) % 1, p = river.getPointAt(Math.min(u, 0.999)), drift = Math.sin(i * 3.1) * 0.025;
      lanterns.setMatrixAt(i, m4.compose(v3.set(p.x + drift * 0.3, TOP + 0.007 + Math.sin(clock * 2 + i) * 0.0015, p.z + drift), q.identity(), sc.setScalar(u > 0.94 ? (1 - u) / 0.06 : 1)));
    }
    lanterns.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < rainN; i++) {      // 雨
      const k = i * 6, d = rainV[i] * dt * 0.45; rainPos[k + 1] -= d; rainPos[k + 4] -= d;
      if (rainPos[k + 4] < TOP + BED) { const y = TOP + 0.33; rainPos[k + 1] = y; rainPos[k + 4] = y - 0.025; }
    }
    rainG.attributes.position.needsUpdate = true;
    cloud.position.x = S2.p[0] + Math.sin(clock * 0.2) * 0.02;
    turnWait -= dt; if (turnWait <= 0) { turnGoal += Math.PI / 2; turnWait = 9 + Math.random() * 8; }
    turnA += (turnGoal - turnA) * Math.min(1, dt * 0.8); turnBridge.rotation.y = turnA;
  }

  root.traverse(o => { o.userData.sand = true; });
  return {
    group: root, plan: PLAN, tick,
    status: () => status,
    rush() { rush = 12; },                       // 點沙盤：讓模型車加速跑一段
    // 站著看沙盤的位置（沙盤座標 x、z、面向）：四邊走道
    viewSpots: [[0, 1.75, Math.PI], [0, -1.75, 0], [2.45, 0, -Math.PI / 2], [-2.45, 0, Math.PI / 2], [1.2, 1.7, Math.PI], [-1.2, 1.7, Math.PI], [1.2, -1.7, 0], [-1.2, -1.7, 0]],
  };
};
})();
