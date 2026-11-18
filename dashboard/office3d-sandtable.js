/* 夜航沙盤：1F 接待大廳裡的桌上微縮模型
 * 整個夜航世界縮在一張 3.6 × 2.4 m 的沙盤上：一條環線窄軌，沿線五站（晨庫、燈籠渡口、十二點便利站、回聲礦坑、空白站）。
 * 小火車像真的模型鐵道一樣一直繞圈、每站停一下；真正的夜航現在在哪一站（照台灣時間的班表）會用銅色立牌和亮燈標出來。
 * 用法：const S = SANDTABLE(THREE, { night: () => 0..1 }); group 放進場景，每格呼叫 S.tick(dt, 台灣時間小時)。
 * 座標：沙盤中心是原點，x 沿長邊（3.6 m），z 沿短邊（2.4 m），y 向上，單位公尺；桌面高 0.86 m。
 * 版面照 reference/sandtable/plan.json（站點、軌道、河道、山）。
 */
(function () {
'use strict';

/* ---------- 平面圖（公尺） ---------- */
const PLAN = {
  table: { w: 3.6, d: 2.4, top: 0.86 },
  // 沿線依序：晨庫（起終點）→ 燈籠渡口 → 十二點便利站 → 回聲礦坑 → 空白站 → 回晨庫
  stations: [
    { id: 'depot', name: '晨庫', at: [-1.02, 0.66], arr: 6.0, dep: 18.5, line: '白天在晨庫整備，18:30 發車。' },
    { id: 'ferry', name: '燈籠渡口', at: [0.62, 0.74], arr: 19 + 20 / 60, dep: 19 + 40 / 60, line: '皮影戲開演，河燈一盞一盞漂下去。' },
    { id: 'midnight', name: '十二點便利站', at: [1.38, -0.12], arr: 24.0, dep: 24 + 20 / 60, line: '永遠是十二點，販賣機一台台亮著。' },
    { id: 'mine', name: '回聲礦坑', at: [0.18, -0.74], arr: 24 + 2 + 40 / 60, dep: 24 + 3, line: '每顆水晶封著一段聲音。' },
    { id: 'blank', name: '空白站', at: [-1.32, -0.42], arr: 24 + 4 + 50 / 60, dep: 24 + 5 + 10 / 60, line: '還沒畫完的地方，開過去才有顏色。' },
  ],
  // 軌道中心線控制點（封閉環線，Catmull-Rom 拉成平滑曲線）
  track: [[-1.02, 0.66], [-0.3, 0.8], [0.62, 0.74], [1.18, 0.5], [1.4, 0.12], [1.38, -0.22], [1.08, -0.62], [0.18, -0.74], [-0.62, -0.78], [-1.32, -0.42], [-1.5, 0.1]],
  river: [[0.18, -1.12], [0.3, -0.5], [0.12, 0.0], [0.34, 0.5], [0.3, 1.12]],
  mountain: { at: [0.32, -1.02], r: 0.62, h: 0.42 },
};

window.SANDTABLE = function (T, opts = {}) {
  const night = opts.night || (() => 0);
  const phone = !!opts.phone;
  const root = new T.Group(); root.name = 'sandtable'; root.userData.sand = true;
  const W = PLAN.table.w, D = PLAN.table.d, TOP = PLAN.table.top;
  const mats = new Map();
  const mat = (c, o = {}) => { const k = c + JSON.stringify(o); if (!mats.has(k)) mats.set(k, new T.MeshStandardMaterial({ color: c, roughness: o.r ?? 0.8, metalness: o.m ?? 0, emissive: o.e ?? 0, emissiveIntensity: o.ei ?? 1, transparent: !!o.t, opacity: o.op ?? 1, flatShading: !!o.flat, vertexColors: !!o.vc })); return mats.get(k); };
  const glow = [];   // 夜裡會亮起來的材質：{ m, lo, hi }
  const lit = (c, lo, hi) => { const m = new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: hi, roughness: 0.5 }); glow.push({ m, lo, hi }); return m; };
  const add = (geo, m, x, y, z, parent = root, shadow = false) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = shadow; o.receiveShadow = true; parent.add(o); return o; };
  const box = (w, h, d) => new T.BoxGeometry(w, h, d);
  const cyl = (a, b, h, s = 16) => new T.CylinderGeometry(a, b, h, s);
  const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };

  /* ---------- 桌子：淡金橡木框、深色石材底座、銅邊與銘牌 ---------- */
  const OAK = mat(0xb8915e, { r: 0.55 }), OAK2 = mat(0x8a6a44, { r: 0.6 }), PLINTH = mat(0x2b2730, { r: 0.7 }), BRASS = mat(0xc9a25a, { r: 0.3, m: 0.85 });
  add(box(W + 0.16, 0.62, D + 0.16), PLINTH, 0, 0.34, 0, root, true);                     // 底座
  add(box(W + 0.3, 0.05, D + 0.3), OAK2, 0, 0.04, 0);                                      // 踢腳
  [[0, D / 2 + 0.07, W + 0.3, 0.14], [0, -D / 2 - 0.07, W + 0.3, 0.14]].forEach(([x, z, w, d]) => add(box(w, 0.2, d), OAK, x, TOP - 0.04, z, root, true));
  [[W / 2 + 0.07, 0], [-W / 2 - 0.07, 0]].forEach(([x, z]) => add(box(0.14, 0.2, D), OAK, x, TOP - 0.04, z, root, true));
  [[0, D / 2 + 0.145, W + 0.31, 0.012], [0, -D / 2 - 0.145, W + 0.31, 0.012]].forEach(([x, z, w, d]) => add(box(w, 0.025, d), BRASS, x, TOP + 0.03, z));
  [[W / 2 + 0.145, 0], [-W / 2 - 0.145, 0]].forEach(([x, z]) => add(box(0.012, 0.025, D + 0.31), BRASS, x, TOP + 0.03, z));
  // 南面（大廳正門那側）銘牌
  const plaqueTex = canvasTex(512, 96, (x, w, h) => {
    x.fillStyle = '#2a2018'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c9a25a'; x.lineWidth = 4; x.strokeRect(6, 6, w - 12, h - 12);
    x.fillStyle = '#e8cf95'; x.font = '600 40px "Noto Serif TC","Noto Sans TC",serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('夜 航 沙 盤', w / 2, h / 2 - 8);
    x.font = '18px "Noto Sans TC",sans-serif'; x.fillStyle = '#b8a27a'; x.fillText('晨庫・燈籠渡口・十二點便利站・回聲礦坑・空白站', w / 2, h / 2 + 26);
  });
  const plaque = add(new T.PlaneGeometry(0.8, 0.15), new T.MeshStandardMaterial({ map: plaqueTex, roughness: 0.45, metalness: 0.3 }), 0, TOP - 0.05, D / 2 + 0.141);
  plaque.castShadow = false;

  /* ---------- 地形：每站一種地貌，軌道路基壓平、河道下切、礦山隆起 ---------- */
  const track = new T.CatmullRomCurve3(PLAN.track.map(([x, z]) => new T.Vector3(x, 0, z)), true, 'centripetal', 0.5);
  const TN = 600, tpts = track.getSpacedPoints(TN);
  const river = new T.CatmullRomCurve3(PLAN.river.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal');
  const rpts = river.getSpacedPoints(120);
  const distTo = (pts, x, z) => { let b = 1e9; for (let i = 0; i < pts.length; i++) { const dx = pts[i].x - x, dz = pts[i].z - z, d = dx * dx + dz * dz; if (d < b) b = d; } return Math.sqrt(b); };
  const noise = (x, z) => Math.sin(x * 7.1 + 1.3) * Math.sin(z * 6.3 + 0.4) * 0.5 + Math.sin(x * 17.3 + z * 13.1) * 0.25 + Math.sin(x * 31.7 - z * 27.9) * 0.12;
  const MT = PLAN.mountain;
  const heightAt = (x, z, dTrack, dRiver) => {
    let h = 0.025 + noise(x, z) * 0.012;
    const dm = Math.hypot(x - MT.at[0], (z - MT.at[1]) * 1.25) / MT.r;
    if (dm < 1) h += MT.h * Math.pow(Math.cos(dm * Math.PI / 2), 1.6) * (0.85 + 0.25 * noise(x * 2, z * 2));
    const hill = (cx, cz, r, hh) => { const d = Math.hypot(x - cx, z - cz) / r; if (d < 1) h += hh * (1 - d * d) * (1 - d * d); };
    hill(-0.55, 0.05, 0.38, 0.07); hill(1.05, 0.95, 0.3, 0.05); hill(-1.6, 0.9, 0.3, 0.05);
    const bed = 0.032;                                                   // 路基高度
    const kT = T.MathUtils.smoothstep(dTrack, 0.05, 0.13);
    h = bed + (h - bed) * kT;
    const kR = T.MathUtils.smoothstep(dRiver, 0.06, 0.12);               // 河道：下切到水面以下
    if (dTrack > 0.06) h = -0.012 + (h + 0.012) * kR;
    return h;
  };
  const SEG = phone ? [120, 80] : [180, 120];
  const tg = new T.PlaneGeometry(W, D, SEG[0], SEG[1]); tg.rotateX(-Math.PI / 2);
  const P = tg.attributes.position, col = new Float32Array(P.count * 3), cc = new T.Color(), tmp = new T.Color();
  const zoneCol = {
    depot: new T.Color(0x7d8a6a), ferry: new T.Color(0x3f5a4c), midnight: new T.Color(0x5b5e66), mine: new T.Color(0x6b5d55), blank: new T.Color(0xeee7d8),
  };
  const ST = PLAN.stations;
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), z = P.getZ(i), dT = distTo(tpts, x, z), dR = distTo(rpts, x, z);
    const h = heightAt(x, z, dT, dR); P.setY(i, h);
    // 地貌顏色：按離各站的距離混合
    let ws = 0; cc.setRGB(0, 0, 0);
    ST.forEach(s => { const d = Math.hypot(x - s.at[0], z - s.at[1]); const w = 1 / Math.pow(d + 0.08, 4); ws += w; tmp.copy(zoneCol[s.id]).multiplyScalar(w); cc.add(tmp); });
    cc.multiplyScalar(1 / ws);
    const n = noise(x * 3, z * 3) * 0.06; cc.offsetHSL(0, 0, n);
    if (h > 0.12) cc.lerp(tmp.set(0x8a8079), T.MathUtils.smoothstep(h, 0.12, 0.38));        // 山上的岩石
    if (dT < 0.09) cc.lerp(tmp.set(0x6e655c), 1 - T.MathUtils.smoothstep(dT, 0.05, 0.09)); // 碎石路基
    if (dR < 0.12 && dT > 0.06) cc.lerp(tmp.set(0x2f3a36), 1 - T.MathUtils.smoothstep(dR, 0.07, 0.12)); // 河岸
    col.set([cc.r, cc.g, cc.b], i * 3);
  }
  tg.setAttribute('color', new T.BufferAttribute(col, 3)); tg.computeVertexNormals();
  const terrain = add(tg, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), 0, TOP, 0); terrain.receiveShadow = false;   // 細網格收陰影會出條紋
  const H = (x, z) => heightAt(x, z, distTo(tpts, x, z), distTo(rpts, x, z));   // 擺東西用

  // 空白站：鉛筆稿的紙紋（只在那一角）
  const paperTex = canvasTex(512, 512, (x, w, h) => {
    x.fillStyle = '#efe9dc'; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(70,62,58,.35)'; x.lineWidth = 1.2;
    for (let i = 0; i < 70; i++) { const a = Math.random() * w, b = Math.random() * h, l = 20 + Math.random() * 60, t = Math.random() * 6.28; x.beginPath(); x.moveTo(a, b); x.lineTo(a + Math.cos(t) * l, b + Math.sin(t) * l); x.stroke(); }
    x.strokeStyle = 'rgba(70,62,58,.18)'; for (let i = 0; i < 24; i++) { x.beginPath(); x.moveTo(0, i * 22); x.lineTo(w, i * 22 + 8); x.stroke(); }
  });
  const paper = add(new T.CircleGeometry(0.42, 40), new T.MeshStandardMaterial({ map: paperTex, roughness: 1, transparent: true, opacity: 0.92, polygonOffset: true, polygonOffsetFactor: -2 }), -1.38, TOP + 0.034, -0.66);
  paper.rotation.x = -Math.PI / 2;

  /* ---------- 河：深青水面＋漂流的河燈 ---------- */
  const rg = new T.PlaneGeometry(0.8, 2.3, 1, 1); rg.rotateX(-Math.PI / 2);
  const water = new T.MeshPhysicalMaterial({ color: 0x14303a, roughness: 0.08, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05, emissive: 0x081820, emissiveIntensity: 0.6 });
  add(rg, water, 0.26, TOP + 0.002, 0);
  const lanternN = 14, lanterns = new T.InstancedMesh(new T.SphereGeometry(0.008, 8, 6), lit(0xffb35a, 0.4, 2.6), lanternN);
  lanterns.castShadow = false; root.add(lanterns);
  const lanternPhase = Array.from({ length: lanternN }, (_, i) => i / lanternN + Math.random() * 0.03);

  /* ---------- 軌道：枕木（實例化）＋兩條鋼軌 ---------- */
  const RAIL_Y = TOP + 0.034, GAUGE = 0.022;
  const ties = new T.InstancedMesh(box(0.05, 0.006, 0.012), mat(0x4a3a2c), TN); ties.castShadow = false; ties.receiveShadow = true;
  const m4 = new T.Matrix4(), q = new T.Quaternion(), e3 = new T.Euler(), v3 = new T.Vector3(), one = new T.Vector3(1, 1, 1);
  for (let i = 0; i < TN; i++) {
    const u = i / TN, p = track.getPointAt(u), t = track.getTangentAt(u);
    e3.set(0, Math.atan2(-t.z, t.x) + Math.PI / 2, 0); q.setFromEuler(e3);
    m4.compose(v3.set(p.x, RAIL_Y, p.z), q, one); ties.setMatrixAt(i, m4);
  }
  root.add(ties);
  const RAIL = mat(0x9a9aa2, { r: 0.35, m: 0.9 });
  [-1, 1].forEach(s => {
    const pts = [];
    for (let i = 0; i <= TN; i++) { const u = (i % TN) / TN, p = track.getPointAt(u), t = track.getTangentAt(u); pts.push(new T.Vector3(p.x - t.z * s * GAUGE / 2, RAIL_Y + 0.006, p.z + t.x * s * GAUGE / 2)); }
    const c = new T.CatmullRomCurve3(pts, true);
    add(new T.TubeGeometry(c, TN, 0.0022, 4, true), RAIL, 0, 0, 0);
  });
  // 鐵橋：軌道跨河那段
  const nearU = (x, z) => { let b = 1e9, bu = 0; for (let i = 0; i < TN; i++) { const d = (tpts[i].x - x) ** 2 + (tpts[i].z - z) ** 2; if (d < b) { b = d; bu = i / TN; } } return bu; };
  [[0.34, 0.62], [0.12, -0.75]].forEach(([x, z]) => {     // 兩處過河
    const u = nearU(x, z), p = track.getPointAt(u), t = track.getTangentAt(u), a = Math.atan2(-t.z, t.x);
    const br = new T.Group(); br.position.set(p.x, RAIL_Y, p.z); br.rotation.y = a; root.add(br);
    const IRON = mat(0x3a3f48, { r: 0.5, m: 0.6 });
    [-1, 1].forEach(s => { for (let k = 0; k < 6; k++) { const b = add(box(0.004, 0.004, 0.06), IRON, -0.12 + k * 0.048, 0.03, s * 0.02, br); b.rotation.x = 0; b.rotation.z = (k % 2 ? 1 : -1) * 0.8; b.scale.set(1, 1, 0.01 / 0.06); }
      add(box(0.28, 0.005, 0.005), IRON, 0, 0.055, s * 0.02, br); add(box(0.28, 0.006, 0.006), IRON, 0, 0.004, s * 0.02, br); });
    add(box(0.02, 0.05, 0.05), mat(0x8a8079), -0.13, -0.02, 0, br); add(box(0.02, 0.05, 0.05), mat(0x8a8079), 0.13, -0.02, 0, br);
  });

  const PLAT = [];
  /* ---------- 小工具：房子、窗光、樹 ---------- */
  const winTex = canvasTex(64, 64, (x, w, h) => { x.fillStyle = '#2a2420'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd08a'; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) x.fillRect(8 + i * 28, 10 + j * 26, 18, 16); });
  const winMat = new T.MeshStandardMaterial({ map: winTex, emissive: 0xffc070, emissiveMap: winTex, emissiveIntensity: 1.6, roughness: 0.6 }); glow.push({ m: winMat, lo: 0.15, hi: 1.8 });
  const ROOF = mat(0x3b3436, { r: 0.7 }), WALL = mat(0xe8dfcf), WOOD = mat(0x6b4e36);
  function house(x, z, w, d, h, ry = 0, roof = ROOF, wall = WALL) {
    const g = new T.Group(); g.position.set(x, TOP + H(x, z), z); g.rotation.y = ry; root.add(g);
    add(box(w, h, d), wall, 0, h / 2, 0, g, true);
    const front = add(new T.PlaneGeometry(w * 0.7, h * 0.55), winMat, 0, h * 0.48, d / 2 + 0.001, g); front.castShadow = false;
    const r = new T.Mesh(new T.CylinderGeometry(0.001, w * 0.62, h * 0.55, 4, 1), roof); r.rotation.y = Math.PI / 4; r.scale.set(1, 1, d / w); r.position.y = h + h * 0.27; r.castShadow = true; g.add(r);
    return g;
  }
  const treeN = phone ? 70 : 120;
  const trunks = new T.InstancedMesh(cyl(0.004, 0.006, 0.04, 5), WOOD, treeN), crowns = new T.InstancedMesh(new T.ConeGeometry(0.03, 0.09, 7), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }), treeN);
  crowns.castShadow = true; trunks.castShadow = false;
  const treeCol = new T.Color();
  let tn = 0;
  for (let k = 0; k < 900 && tn < treeN; k++) {
    const x = (Math.random() - 0.5) * (W - 0.12), z = (Math.random() - 0.5) * (D - 0.12);
    const dT = distTo(tpts, x, z), dR = distTo(rpts, x, z);
    if (dT < 0.12 || dR < 0.13) continue;
    if (Math.hypot(x + 1.38, z + 0.66) < 0.5) continue;                       // 空白站另外畫線稿樹
    if (ST.some(s => Math.hypot(x - s.at[0], z - s.at[1]) < 0.26)) continue;  // 站體留空
    const y = TOP + heightAt(x, z, dT, dR), s = 0.7 + Math.random() * 0.7;
    if (y - TOP > 0.3) continue;
    m4.compose(v3.set(x, y + 0.02 * s, z), q.identity(), one.clone().multiplyScalar(s)); trunks.setMatrixAt(tn, m4);
    m4.compose(v3.set(x, y + 0.075 * s, z), q.identity(), one.clone().multiplyScalar(s)); crowns.setMatrixAt(tn, m4);
    const nearMid = Math.hypot(x - 1.38, z + 0.12) < 0.6;
    crowns.setColorAt(tn, treeCol.setHSL(0.33 + Math.random() * 0.07, nearMid ? 0.14 : 0.32, 0.34 + Math.random() * 0.1)); tn++;
  }
  trunks.count = crowns.count = tn; root.add(trunks, crowns);

  /* ---------- 晨庫：雙股車庫、轉車盤、水塔、月台 ---------- */
  const S0 = ST[0].at;
  {
    const g = new T.Group(); g.position.set(S0[0] - 0.32, TOP + 0.032, S0[1] - 0.22); g.rotation.y = 0.12; root.add(g);
    const BRICK = mat(0x8a5a46), SLATE = mat(0x3a3a42, { r: 0.6 });
    add(box(0.42, 0.13, 0.2), BRICK, 0, 0.065, 0, g, true);
    [-1, 1].forEach(s => { const r = add(box(0.45, 0.008, 0.125), SLATE, 0, 0.165, s * 0.052, g, true); r.rotation.x = s * 0.62; });
    [-0.05, 0.05].forEach(z => add(new T.PlaneGeometry(0.07, 0.09), lit(0xffd59a, 0.25, 1.6), 0.211, 0.05, z, g).rotation.y = Math.PI / 2);
    for (let i = 0; i < 6; i++) add(new T.PlaneGeometry(0.03, 0.03), winMat, -0.18 + i * 0.07, 0.09, 0.101, g);
  }
  const turn = new T.Group(); turn.position.set(S0[0] + 0.2, TOP + 0.03, S0[1] - 0.3); root.add(turn);
  add(cyl(0.11, 0.11, 0.012, 32), mat(0x4a4540, { r: 0.8 }), 0, 0, 0, turn);
  const turnBridge = add(box(0.21, 0.01, 0.03), mat(0x2c2f36, { m: 0.5, r: 0.5 }), 0, 0.01, 0, turn);
  { const tw = new T.Group(); tw.position.set(S0[0] - 0.62, TOP + H(S0[0] - 0.62, S0[1] + 0.12), S0[1] + 0.12); root.add(tw);
    [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => add(cyl(0.003, 0.003, 0.1, 5), WOOD, a * 0.022, 0.05, b * 0.022, tw));
    add(cyl(0.035, 0.035, 0.05, 14), mat(0x6b4a34), 0, 0.12, 0, tw, true); add(new T.ConeGeometry(0.04, 0.03, 14), ROOF, 0, 0.16, 0, tw); }
  platform(ST[0], 0x8f8a80);

  /* ---------- 燈籠渡口：河岸町屋、有頂燈籠橋、皮影幕 ---------- */
  house(0.86, 1.0, 0.09, 0.07, 0.07, 0.1); house(0.98, 0.96, 0.07, 0.07, 0.06, -0.2); house(-0.02, 1.02, 0.08, 0.07, 0.065, 0.2); house(0.06, 0.38, 0.08, 0.06, 0.06, 0.4); house(0.52, 0.32, 0.07, 0.07, 0.07, -0.3);
  {
    const g = new T.Group(); g.position.set(0.24, TOP + 0.03, 0.98); g.rotation.y = 0.05; root.add(g);    // 有頂燈籠橋（下游）
    add(box(0.32, 0.008, 0.05), WOOD, 0, 0.015, 0, g, true);
    for (let i = 0; i < 6; i++) [-1, 1].forEach(s => add(cyl(0.002, 0.002, 0.04, 4), WOOD, -0.15 + i * 0.06, 0.035, s * 0.022, g));
    const r = add(box(0.34, 0.005, 0.065), ROOF, 0, 0.058, 0, g, true);
    for (let i = 0; i < 7; i++) add(new T.SphereGeometry(0.006, 8, 6), lit(0xff9a4a, 0.3, 2.4), -0.15 + i * 0.05, 0.047, 0.03, g);
  }
  const shadowTex = canvasTex(256, 160, (x, w, h) => {
    const gr = x.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.6); gr.addColorStop(0, '#ffe2a8'); gr.addColorStop(1, '#d9842e'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.fillStyle = '#2a1408';
    x.beginPath(); x.ellipse(80, 70, 14, 16, 0, 0, 6.3); x.fill(); x.fillRect(70, 84, 22, 46); x.fillRect(56, 92, 14, 6); x.fillRect(92, 96, 28, 5);  // 皮影人
    x.beginPath(); x.moveTo(150, 130); x.lineTo(170, 60); x.lineTo(190, 130); x.fill(); x.beginPath(); x.arc(170, 52, 12, 0, 6.3); x.fill();
    x.fillRect(0, 130, w, 30);
  });
  const screenMat = new T.MeshStandardMaterial({ map: shadowTex, emissive: 0xffffff, emissiveMap: shadowTex, emissiveIntensity: 1.4, roughness: 0.8, side: T.DoubleSide }); glow.push({ m: screenMat, lo: 0.25, hi: 1.5 });
  { const g = new T.Group(); g.position.set(0.66, TOP + 0.035, 1.0); g.rotation.y = -0.15; root.add(g);
    add(new T.PlaneGeometry(0.14, 0.09), screenMat, 0, 0.065, 0, g);
    [-1, 1].forEach(s => add(cyl(0.003, 0.003, 0.12, 5), WOOD, s * 0.072, 0.06, 0, g)); add(box(0.16, 0.006, 0.006), WOOD, 0, 0.115, 0, g); }
  platform(ST[1], 0x7a6a58);
  // 渡口站燈籠串
  for (let i = 0; i < 9; i++) add(new T.SphereGeometry(0.005, 8, 6), lit(0xffa050, 0.25, 2.2), 0.42 + i * 0.045, TOP + 0.09, 0.84 + Math.sin(i) * 0.005);

  /* ---------- 十二點便利站：便利店、販賣機排、雨棚、路燈 ---------- */
  const S2 = ST[2].at;
  { const g = new T.Group(); g.position.set(S2[0] - 0.12, TOP + 0.032, S2[1] - 0.04); g.rotation.y = Math.PI / 2 + 0.08; root.add(g);
    add(box(0.2, 0.08, 0.12), mat(0xf2f0ea), 0, 0.04, 0, g, true);
    add(box(0.205, 0.012, 0.122), lit(0x6fe0c0, 0.4, 2.2), 0, 0.072, 0, g);                 // 薄荷色招牌帶
    add(new T.PlaneGeometry(0.17, 0.045), lit(0xe8fff6, 0.3, 1.9), 0, 0.03, 0.061, g);        // 落地玻璃的白光
    const vm = [0xe85a6a, 0x5aa0e8, 0xf0c050, 0x7ad07a, 0xb07ae0];
    vm.forEach((c, i) => add(box(0.024, 0.05, 0.018), lit(c, 0.3, 1.6), -0.09 + i * 0.03, 0.025, 0.09, g));
    add(box(0.26, 0.004, 0.08), mat(0x5a5e66, { m: 0.4, r: 0.5 }), 0, 0.1, 0.1, g);         // 雨棚
    [-1, 1].forEach(s => add(cyl(0.002, 0.002, 0.1, 4), mat(0x5a5e66), s * 0.12, 0.05, 0.13, g)); }
  [[S2[0] + 0.14, S2[1] - 0.32], [S2[0] + 0.12, S2[1] + 0.3]].forEach(([x, z]) => { add(cyl(0.002, 0.002, 0.12, 4), mat(0x3a3e46), x, TOP + 0.09, z); add(new T.SphereGeometry(0.008, 8, 6), lit(0xdffcf0, 0.2, 2.6), x, TOP + 0.15, z); });
  platform(ST[2], 0x6a6d74);

  /* ---------- 回聲礦坑：山、礦口、木架、水晶 ---------- */
  const S3 = ST[3].at;
  { const mx = S3[0] + 0.04, mz = S3[1] - 0.12, g = new T.Group(); g.position.set(mx, TOP + H(mx, mz + 0.03) - 0.004, mz); root.add(g);
    const mouth = add(new T.CircleGeometry(0.05, 20, 0, Math.PI), mat(0x0a0a0e, { r: 1 }), 0, 0.0, 0.0, g); mouth.position.y = 0.002;
    [-1, 1].forEach(s => add(box(0.008, 0.06, 0.008), WOOD, s * 0.05, 0.03, 0.005, g, true)); add(box(0.11, 0.008, 0.01), WOOD, 0, 0.062, 0.005, g, true);
    for (let i = 0; i < 3; i++) { const c = new T.Group(); c.position.set(0.1 + i * 0.045, 0.012, 0.06); g.add(c); add(box(0.035, 0.018, 0.022), mat(0x4a3f38), 0, 0.009, 0, c, true); add(new T.OctahedronGeometry(0.008), lit(0xa98bff, 0.4, 2.0), 0, 0.022, 0, c); } }
  const cryN = 46, crystals = new T.InstancedMesh(new T.OctahedronGeometry(0.012, 0), new T.MeshStandardMaterial({ color: 0xb79cff, emissive: 0x8a6cff, emissiveIntensity: 1.6, roughness: 0.2, metalness: 0.1 }), cryN);
  glow.push({ m: crystals.material, lo: 0.35, hi: 2.0 });
  const cryCol = new T.Color();
  for (let i = 0; i < cryN; i++) {
    const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * MT.r * 0.75, x = MT.at[0] + Math.cos(a) * r, z = MT.at[1] + Math.sin(a) * r * 0.8;
    if (Math.abs(z) > D / 2 - 0.04 || distTo(tpts, x, z) < 0.07) continue;
    const y = TOP + H(x, z), s = 0.6 + Math.random() * 1.4;
    e3.set(Math.random() * 0.6, Math.random() * 6, Math.random() * 0.6); q.setFromEuler(e3);
    m4.compose(v3.set(x, y + 0.008 * s, z), q, new T.Vector3(s * 0.7, s * 1.6, s * 0.7)); crystals.setMatrixAt(i, m4);
    crystals.setColorAt(i, cryCol.setHSL(Math.random() < 0.3 ? 0.48 : 0.72, 0.6, 0.65));
  }
  root.add(crystals);
  platform(ST[3], 0x5a524c);

  /* ---------- 空白站：線稿房子、線稿樹、只有輪廓的月台 ---------- */
  const PENCIL = new T.LineBasicMaterial({ color: 0x4a423e, transparent: true, opacity: 0.85 });
  const sketch = (geo, x, y, z, ry = 0) => { const l = new T.LineSegments(new T.EdgesGeometry(geo, 1), PENCIL); l.position.set(x, y, z); l.rotation.y = ry; root.add(l); return l; };
  const S4 = ST[4].at;
  sketch(box(0.1, 0.07, 0.08), S4[0] - 0.12, TOP + 0.07, S4[1] - 0.24, 0.3); sketch(new T.ConeGeometry(0.075, 0.05, 4, 1), S4[0] - 0.12, TOP + 0.13, S4[1] - 0.24, 0.3 + Math.PI / 4);
  sketch(box(0.07, 0.05, 0.06), S4[0] + 0.12, TOP + 0.06, S4[1] - 0.32, -0.2);
  for (let i = 0; i < 7; i++) { const a = i * 0.9, x = -1.38 + Math.cos(a) * 0.3, z = -0.66 + Math.sin(a) * 0.25; if (distTo(tpts, x, z) < 0.08) continue; sketch(new T.ConeGeometry(0.028, 0.08, 6, 1), x, TOP + 0.08, z); }
  sketch(box(0.22, 0.012, 0.05), S4[0] + 0.02, TOP + 0.04, S4[1] + 0.05, 0.6);

  /* ---------- 月台與「真正的夜航在這裡」立牌 ---------- */
  function platform(s, c) {
    const u = nearU(s.at[0], s.at[1]); s.u = u;
    const p = track.getPointAt(u), t = track.getTangentAt(u), a = Math.atan2(-t.z, t.x);
    const side = s.id === 'midnight' || s.id === 'depot' ? -1 : 1;
    const g = new T.Group(); g.position.set(p.x - t.z * side * 0.045, TOP + 0.032, p.z + t.x * side * 0.045); g.rotation.y = a; root.add(g);
    add(box(0.26, 0.012, 0.035), mat(c, { r: 0.85 }), 0, 0.006, 0, g, true);
    const lamp = lit(0xffd7a0, 0.15, 2.4);
    [-0.1, 0.1].forEach(x => { add(cyl(0.0018, 0.0018, 0.05, 4), mat(0x2a2a30), x, 0.035, side * 0.01, g); add(new T.SphereGeometry(0.0055, 8, 6), lamp, x, 0.062, side * 0.01, g); });
    // 站牌（canvas 字）
    const tex = canvasTex(256, 64, (x, w, h) => { x.fillStyle = '#f3ead8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#2a2420'; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, h - 6); x.fillStyle = '#2a2420'; x.font = '600 34px "Noto Sans TC",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s.name, w / 2, h / 2 + 2); });
    const sign = add(new T.PlaneGeometry(0.07, 0.0175), new T.MeshStandardMaterial({ map: tex, roughness: 0.7, side: T.DoubleSide }), 0, 0.05, side * 0.012, g);
    if (side < 0) sign.rotation.y = Math.PI;
    // 銅色立牌（真正的夜航停在這站時亮）
    const pin = new T.Group(); pin.position.set(0.15, 0, side * 0.015); g.add(pin);
    add(cyl(0.0025, 0.0025, 0.1, 6), BRASS, 0, 0.05, 0, pin);
    const flag = add(new T.SphereGeometry(0.011, 14, 10), new T.MeshStandardMaterial({ color: 0xffc860, emissive: 0xffa040, emissiveIntensity: 0, roughness: 0.3, metalness: 0.4 }), 0, 0.108, 0, pin);
    PLAT.push({ s, pin, flag, lamp });
  }

  /* ---------- 小火車：蒸汽車頭＋四節客車，沿環線跑、每站停一下 ---------- */
  const train = []; const BLACK = mat(0x1d1c22, { r: 0.45, m: 0.4 }), RED = mat(0x8a2a2a, { r: 0.5 }), GOLD = mat(0xd4ad62, { r: 0.3, m: 0.8 }), CREAM = mat(0xe9dfcc, { r: 0.6 });
  const carWin = lit(0xffd38a, 0.25, 2.0);
  { // 車頭
    const g = new T.Group();
    const boiler = add(cyl(0.013, 0.013, 0.09, 14), BLACK, 0.02, 0.026, 0, g, true); boiler.rotation.z = Math.PI / 2;
    add(cyl(0.0135, 0.0135, 0.004, 14), GOLD, 0.045, 0.026, 0, g).rotation.z = Math.PI / 2;
    add(box(0.04, 0.036, 0.03), BLACK, -0.04, 0.03, 0, g, true); add(box(0.046, 0.005, 0.034), RED, -0.04, 0.05, 0, g);
    add(cyl(0.004, 0.006, 0.022, 8), BLACK, 0.05, 0.048, 0, g); add(new T.SphereGeometry(0.006, 10, 8), GOLD, 0.02, 0.042, 0, g);
    add(new T.PlaneGeometry(0.02, 0.012), carWin, -0.04, 0.036, 0.0151, g); add(new T.PlaneGeometry(0.02, 0.012), carWin, -0.04, 0.036, -0.0151, g).rotation.y = Math.PI;
    const head = add(new T.SphereGeometry(0.004, 8, 6), lit(0xfff1c8, 0.6, 3.0), 0.067, 0.026, 0, g);
    [-0.03, 0.0, 0.03].forEach(x => [-1, 1].forEach(s => add(cyl(0.008, 0.008, 0.003, 12), RED, x, 0.009, s * 0.0135, g).rotation.x = Math.PI / 2));
    add(box(0.11, 0.006, 0.028), BLACK, 0, 0.007, 0, g);
    root.add(g); train.push({ g, off: 0, len: 0.12 });
  }
  for (let i = 0; i < 4; i++) {
    const g = new T.Group();
    add(box(0.1, 0.03, 0.026), i === 3 ? mat(0x3b2f4a, { r: 0.55 }) : CREAM, 0, 0.027, 0, g, true);
    add(box(0.104, 0.006, 0.03), BLACK, 0, 0.045, 0, g); add(box(0.1, 0.004, 0.027), RED, 0, 0.014, 0, g);
    for (let k = 0; k < 4; k++) [-1, 1].forEach(s => { const w = add(new T.PlaneGeometry(0.014, 0.01), carWin, -0.036 + k * 0.024, 0.03, s * 0.0131, g); if (s < 0) w.rotation.y = Math.PI; });
    [-0.032, 0.032].forEach(x => [-1, 1].forEach(s => add(cyl(0.006, 0.006, 0.003, 10), BLACK, x, 0.008, s * 0.0135, g).rotation.x = Math.PI / 2));
    root.add(g); train.push({ g, off: 0, len: 0.105 });
  }
  { let o = 0; train.forEach(c => { c.off = o + c.len / 2; o += c.len + 0.012; }); }
  const L = track.getLength();

  // 煙：柔邊圓點精靈池
  const puffTex = canvasTex(64, 64, (x, w, h) => { const g = x.createRadialGradient(32, 32, 2, 32, 32, 30); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
  const puffs = Array.from({ length: phone ? 16 : 26 }, () => { const s = new T.Sprite(new T.SpriteMaterial({ map: puffTex, color: 0xd9d4cc, transparent: true, opacity: 0, depthWrite: false })); s.scale.setScalar(0.02); root.add(s); return { s, life: 1, v: new T.Vector3() }; });
  let puffI = 0, puffT = 0;

  /* ---------- 時刻：真正的夜航現在在哪 ---------- */
  function service(h) {   // h：台灣時間小時（0–24）
    const hh = h < 12 ? h + 24 : h;                                  // 過午夜接在同一晚
    const L5 = ST.length;
    for (let i = 0; i < L5; i++) {
      const s = ST[i], arr = i === 0 ? s.arr + 24 : s.arr, dep = s.dep;
      if (i > 0 && hh >= arr && hh < dep) return { at: i, text: `真正的夜航正停在${s.name}（${fmt(arr)}–${fmt(dep)}）。${s.line}` };
    }
    if (h >= 6 && h < 18.5) return { at: 0, text: `夜航白天在晨庫整備，${fmt(ST[0].dep)} 發車。` };
    for (let i = 0; i < L5; i++) {
      const s = ST[i], n = ST[(i + 1) % L5], dep = s.dep, arr = i + 1 === L5 ? 30 : n.arr;
      if (hh >= dep && hh < arr) return { at: -1, next: (i + 1) % L5, text: `真正的夜航正開往${n.name}，${fmt(arr)} 到站。` };
    }
    return { at: 0, text: '夜航在晨庫。' };
  }
  const fmt = h => { h = ((h % 24) + 24) % 24; const m = Math.round((h % 1) * 60); return `${String(Math.floor(h) + (m === 60 ? 1 : 0)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };

  /* ---------- 每格更新 ---------- */
  const MODEL_SPEED = 0.16, DWELL = 6, NOSE = 0.2;                 // 模型車每秒 16 公分、每站停 6 秒
  let s0 = ST[0].u * L + 0.21, dwell = 0, lastStop = 0, rush = 0, turnA = 0, turnGoal = 0, turnWait = 3, lastTxt = '', status = service(12);
  const stopsAt = ST.map(s => s.u * L);
  const wrap = x => ((x % L) + L) % L;
  const nightLv = () => { const n = night(); return Math.max(n, 0.18); };
  function tick(dt, h) {
    dt = Math.min(dt, 0.1);
    status = service(h);
    const n = nightLv();
    glow.forEach(o => { o.m.emissiveIntensity = o.lo + (o.hi - o.lo) * n; });
    // 真正的夜航所在站：立牌發光
    PLAT.forEach((p, i) => { const on = status.at === i || status.next === i; p.flag.material.emissiveIntensity += ((on ? (status.at === i ? 2.6 : 1.0) : 0) - p.flag.material.emissiveIntensity) * Math.min(1, dt * 3); p.pin.visible = on; });
    // 模型車
    if (dwell > 0) dwell -= dt;
    else {
      const sp = MODEL_SPEED * (rush > 0 ? 2.2 : 1); if (rush > 0) rush -= dt;
      const prev = s0; s0 = wrap(s0 + sp * dt);
      stopsAt.forEach((st, i) => { const a = wrap(prev - st - NOSE), b = wrap(s0 - st - NOSE); if (a > L - 0.5 && b < 0.5 && lastStop !== i + 1) { dwell = rush > 0 ? 1.5 : DWELL; lastStop = i + 1; } });
    }
    train.forEach(c => {
      const u = wrap(s0 - c.off) / L, p = track.getPointAt(u), t = track.getTangentAt(u);
      c.g.position.set(p.x, RAIL_Y + 0.004, p.z); c.g.rotation.y = Math.atan2(-t.z, t.x);
    });
    // 煙
    puffT -= dt; const moving = dwell <= 0;
    if (puffT <= 0) { puffT = moving ? 0.12 : 0.45; const p = puffs[puffI++ % puffs.length], loco = train[0].g; p.s.position.set(0.05, 0.065, 0).applyMatrix4(loco.matrix); p.life = 0; p.v.set((Math.random() - 0.5) * 0.01, 0.05 + Math.random() * 0.02, (Math.random() - 0.5) * 0.01); }
    puffs.forEach(p => { if (p.life >= 1) { p.s.material.opacity = 0; return; } p.life += dt / 2.6; p.s.position.addScaledVector(p.v, dt); p.s.scale.setScalar(0.015 + p.life * 0.06); p.s.material.opacity = 0.55 * (1 - p.life) * Math.min(1, p.life * 8); p.s.material.color.setHSL(0.08, 0.08, 0.86 - n * 0.35); });
    // 河燈順流
    const tt = performance.now() / 1000;
    for (let i = 0; i < lanternN; i++) {
      const u = (lanternPhase[i] + tt * 0.012) % 1, p = river.getPointAt(1 - u);
      m4.compose(v3.set(p.x + Math.sin(i * 3.1) * 0.04, TOP + 0.006 + Math.sin(tt * 2 + i) * 0.0015, p.z), q.identity(), one); lanterns.setMatrixAt(i, m4);
    }
    lanterns.instanceMatrix.needsUpdate = true;
    // 轉車盤：偶爾轉半圈
    turnWait -= dt; if (turnWait <= 0) { turnGoal += Math.PI / 2; turnWait = 9 + Math.random() * 8; }
    turnA += (turnGoal - turnA) * Math.min(1, dt * 0.8); turnBridge.rotation.y = turnA;
  }

  root.traverse(o => { o.userData.sand = true; });
  return {
    group: root, plan: PLAN, tick,
    status: () => status,
    rush() { rush = 12; },                                      // 點沙盤：讓模型車加速跑一段給你看
    trainPos(v = new T.Vector3()) { return train[0].g.getWorldPosition(v); },
    viewSpots: [[0, 1.75, Math.PI], [0, -1.75, 0], [2.45, 0, -Math.PI / 2], [-2.45, 0, Math.PI / 2], [1.2, 1.7, Math.PI], [-1.2, 1.7, Math.PI], [1.2, -1.7, 0], [-1.2, -1.7, 0]],   // 站著看沙盤的位置（沙盤座標、面向）
  };
};
})();
