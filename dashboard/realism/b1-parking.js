/* 每日寫實升級 2026-11-19：B1 停車層
 * 之前：停車場、物流備品室、走廊全鋪木地板，車子是圓角方塊，天花板什麼都沒有。
 * 這次：
 *   - 地坪：灰綠環氧樹脂（有拋光反射、輪胎痕、油漬、伸縮縫、修補痕），車位線、車位編號、行車箭頭、斜線禁停區、綠色人行道、充電車位全部畫在同一張高解析地坪圖上
 *   - 物流備品室：淺灰環氧＋黃色堆高機走道線；收發室：水磨石；走廊：防滑環氧＋導引線
 *   - 車：側面輪廓擠出的真車形（轎車／休旅），烤漆清漆層、深色車窗、輪框、頭燈尾燈、車牌
 *   - 天花設備：紅色消防灑水主管＋下垂頭、灰色電纜線架、LED 燈管（會反射在地坪上）、偶爾閃一下的老燈管
 *   - 車擋、減速丘、限高架、出口燈箱、柱號牌、反光鏡、消防栓箱、滅火器、電動車充電樁
 * 手機（GFX.lvl 不是 high）一樣全部都畫，只少開兩盞點光、地坪圖解析度降一級。
 */
(function () {
  'use strict';
  if (!window.OFFICE_REALISM) return;
  let T, H, ENV = null, tubes = [], flick = null, lights = [];
  const BAYS = []; let PK = null, GATE = null, evLed = null;   // 車位：誰的車、停著沒、正在開進開出

  /* ---------- 小工具 ---------- */
  const R = (a, b) => a + Math.random() * (b - a);
  function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
  function tex(c, srgb = true) {
    const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = H.GFX.aniso || 8; t.needsUpdate = true; return t;
  }
  function box(w, h, d, mat, x, y, z, parent, shadow = true) {
    const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(x, y, z);
    m.castShadow = shadow; m.receiveShadow = true; parent.add(m); return m;
  }
  function cyl(rt, rb, h, mat, x, y, z, parent, seg = 18) {
    const m = new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg), mat); m.position.set(x, y, z);
    m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
  }
  const std = (o) => new T.MeshStandardMaterial(Object.assign({ roughness: 0.8, metalness: 0 }, o));
  const phys = (o) => new T.MeshPhysicalMaterial(Object.assign({ roughness: 0.5, metalness: 0 }, o));
  // 同一種東西共用一個材質（2026-12-02 優化：車擋反光片、柱腳護角、坡道止滑條原本每個各開一個材質），mergeStatic 才能合成一次繪製
  const MS1 = {}; const M1 = (k, o) => MS1[k] || (MS1[k] = std(o));
  const withEnv = (m, k = 1) => { if (ENV) { m.envMap = ENV; m.envMapIntensity = k; } return m; };

  /* 地下室自己的反射環境：昏暗水泥空間＋一排排白色燈管（環氧地坪與車漆會映出燈） */
  function buildEnv(renderer) {
    if (!renderer || !T.PMREMGenerator) return null;
    const s = new T.Scene(); s.background = new T.Color(0x2a2c2e);
    const room = new T.Mesh(new T.BoxGeometry(60, 8, 30), new T.MeshBasicMaterial({ color: 0x3a3d3f, side: T.BackSide })); s.add(room);
    const lamp = new T.MeshBasicMaterial({ color: 0xffffff });
    for (let i = -4; i <= 4; i++) for (let k = -1; k <= 1; k++) { const m = new T.Mesh(new T.BoxGeometry(2.4, 0.1, 0.25), lamp); m.position.set(i * 6, 3.9, k * 8); s.add(m); }
    const pm = new T.PMREMGenerator(renderer); const t = pm.fromScene(s, 0.04).texture; pm.dispose(); return t;
  }

  /* ---------- 地坪圖：每公尺 px 個像素，畫成房間的實際尺寸 ---------- */
  const PPM = () => (H.GFX.lvl === 'high' ? 128 : H.GFX.lvl === 'mid' ? 96 : 64);
  function slabCanvas(w, d, base, opt = {}) {
    const ppm = PPM(), W = Math.round(w * ppm), D = Math.round(d * ppm);
    const [c, x] = canvas(W, D); const [rc, rx] = canvas(W, D); const [bc, bx] = canvas(W, D);
    // 底色：環氧樹脂自流平，顏色有一點點不均
    x.fillStyle = base; x.fillRect(0, 0, W, D);
    for (let i = 0; i < w * d * (opt.blot ?? 1.2); i++) { const r = R(0.6, 3) * ppm;
      x.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '0,0,0'},${R(0.006, 0.016)})`; x.beginPath(); x.ellipse(R(0, W), R(0, D), r, r * R(0.5, 1), R(0, 3), 0, 6.3); x.fill(); }
    // 細砂粒（防滑骨材）
    const n = Math.round(W * D / 90);
    for (let i = 0; i < n; i++) { x.fillStyle = `rgba(${Math.random() < 0.5 ? '250,250,245' : '30,34,30'},${R(0.05, 0.16)})`; x.fillRect(R(0, W), R(0, D), 1.2, 1.2); }
    // 粗糙度：環氧是半光，0.32 左右
    rx.fillStyle = 'rgb(0,82,0)'; rx.fillRect(0, 0, W, D);
    bx.fillStyle = '#808080'; bx.fillRect(0, 0, W, D);
    return { c, x, rc, rx, bc, bx, W, D, ppm, w, d, opt };
  }
  // 伸縮縫：顏色深一點、凹下去
  function joints(S, every = 6) {
    const { x, bx, W, D, ppm } = S;
    x.strokeStyle = 'rgba(20,24,22,.35)'; x.lineWidth = Math.max(1, ppm * 0.012); bx.strokeStyle = '#3a3a3a'; bx.lineWidth = Math.max(1.5, ppm * 0.02);
    for (let m = every; m < S.w; m += every) { const px = m * ppm; [x, bx].forEach(k => { k.beginPath(); k.moveTo(px, 0); k.lineTo(px, D); k.stroke(); }); }
    for (let m = every; m < S.d; m += every) { const pz = m * ppm; [x, bx].forEach(k => { k.beginPath(); k.moveTo(0, pz); k.lineTo(W, pz); k.stroke(); }); }
  }
  // 漆線：白漆比地坪粗糙一點，邊緣有一點磨掉
  function paintRect(S, x0, z0, w, d, col, rough = 120) {
    const { x, rx, ppm } = S;
    x.fillStyle = col; x.fillRect(x0 * ppm, z0 * ppm, w * ppm, d * ppm);
    rx.fillStyle = `rgb(0,${rough},0)`; rx.fillRect(x0 * ppm, z0 * ppm, w * ppm, d * ppm);
    const k = Math.round(w * d * 60);
    for (let i = 0; i < k; i++) { x.fillStyle = 'rgba(70,76,72,.35)'; x.fillRect((x0 + R(0, w)) * ppm, (z0 + R(0, d)) * ppm, R(1, 4), R(1, 4)); }
  }
  function paintText(S, s, cx, cz, size, col, rot = 0) {
    const { x, rx, ppm } = S;
    [x, rx].forEach((k, i) => { k.save(); k.translate(cx * ppm, cz * ppm); k.rotate(rot); k.font = `900 ${size * ppm}px "Noto Sans TC","Microsoft JhengHei",sans-serif`; k.textAlign = 'center'; k.textBaseline = 'middle';
      k.fillStyle = i ? 'rgb(0,125,0)' : col; k.fillText(s, 0, 0); k.restore(); });
  }
  function arrow(S, cx, cz, len, rot, col = 'rgba(244,242,236,.92)') {
    const { x, rx, ppm } = S; const L = len * ppm, Wd = len * 0.32 * ppm;
    [x, rx].forEach((k, i) => { k.save(); k.translate(cx * ppm, cz * ppm); k.rotate(rot); k.fillStyle = i ? 'rgb(0,125,0)' : col; k.beginPath();
      k.moveTo(L / 2, 0); k.lineTo(L * 0.12, -Wd); k.lineTo(L * 0.12, -Wd * 0.42); k.lineTo(-L / 2, -Wd * 0.42); k.lineTo(-L / 2, Wd * 0.42); k.lineTo(L * 0.12, Wd * 0.42); k.lineTo(L * 0.12, Wd); k.closePath(); k.fill(); k.restore(); });
  }
  // 輪胎痕（進出車位的弧線）與油漬（光滑、顏色深）
  function tyre(S, pts, w = 0.18, a = 0.08) {
    const { x, ppm } = S; x.save(); x.strokeStyle = `rgba(18,20,18,${a})`; x.lineWidth = w * ppm; x.lineCap = 'round';
    for (const off of [-0.75, 0.75]) { x.beginPath(); pts.forEach(([px, pz], i) => { const X = (px) * ppm, Z = (pz + off) * ppm; i ? x.lineTo(X, Z) : x.moveTo(X, Z); }); x.stroke(); }
    x.restore();
  }
  function oil(S, cx, cz, r) {
    const { x, rx, ppm } = S;
    for (let i = 0; i < 5; i++) { const ox = R(-r, r) * 0.5, oz = R(-r, r) * 0.5, rr = r * R(0.3, 0.8);
      const g = x.createRadialGradient((cx + ox) * ppm, (cz + oz) * ppm, 0, (cx + ox) * ppm, (cz + oz) * ppm, rr * ppm);
      g.addColorStop(0, 'rgba(25,22,18,.32)'); g.addColorStop(0.7, 'rgba(25,22,18,.12)'); g.addColorStop(1, 'rgba(25,22,18,0)'); x.fillStyle = g; x.fillRect((cx + ox - rr) * ppm, (cz + oz - rr) * ppm, rr * 2 * ppm, rr * 2 * ppm);
      const g2 = rx.createRadialGradient((cx + ox) * ppm, (cz + oz) * ppm, 0, (cx + ox) * ppm, (cz + oz) * ppm, rr * ppm);
      g2.addColorStop(0, 'rgba(0,30,0,.8)'); g2.addColorStop(1, 'rgba(0,30,0,0)'); rx.fillStyle = g2; rx.fillRect((cx + ox - rr) * ppm, (cz + oz - rr) * ppm, rr * 2 * ppm, rr * 2 * ppm); }
  }
  function slabMaterial(S, o = {}) {
    const map = tex(S.c), rough = tex(S.rc, false), bump = tex(S.bc, false);
    return withEnv(phys({ map, roughnessMap: rough, roughness: 1, bumpMap: bump, bumpScale: 0.6, clearcoat: o.cc ?? 0.55, clearcoatRoughness: o.ccr ?? 0.18 }), o.env ?? 0.9);
  }
  // 找到主程式鋪的那塊地板（floorPatch 放在房間中心、y=0.09），換掉材質與貼圖座標
  function findPatch(g, cx, cz, y) {
    return g.children.find(m => m.isMesh && m.geometry && m.geometry.type === 'BoxGeometry' && Math.abs(m.position.y - y) < 1e-3 && Math.abs(m.position.x - cx) < 1e-3 && Math.abs(m.position.z - cz) < 1e-3);
  }

  /* ---------- 停車場地坪 ---------- */
  function parkingFloor(r, g) {
    const w = r.w - 0.3, d = r.d - 0.3, ox = r.x0 + 0.15, oz = r.z0 + 0.15;   // 世界座標 → 圖上公尺
    const L = (wx) => wx - ox, Z = (wz) => wz - oz;
    const S = slabCanvas(w, d, '#8d9690');
    joints(S, 7.5);
    // 綠色人行道（靠走廊那側），加白邊
    paintRect(S, 0, Z(r.z1 - 1.3), w, 0.7, 'rgba(92,140,104,.9)', 95);
    paintRect(S, 0, Z(r.z1 - 1.3), w, 0.06, 'rgba(240,238,230,.9)'); paintRect(S, 0, Z(r.z1 - 0.66), w, 0.06, 'rgba(240,238,230,.9)');
    for (let m = 1; m < w; m += 3.2) { paintText(S, '人行', m, Z(r.z1 - 0.95), 0.32, 'rgba(240,238,230,.85)'); }
    // 車位：沿用主程式的格線位置（x0+1+i*4.3，長 4.4，中心 outZ+1.8）
    const bz0 = r.outZ + 1.8 - 2.2, bz1 = r.outZ + 1.8 + 2.2;
    for (let i = 0; i <= 6; i++) paintRect(S, L(r.x0 + 1 + i * 4.3) - 0.06, Z(bz0), 0.12, bz1 - bz0, 'rgba(242,240,234,.95)');
    paintRect(S, L(r.x0 + 1) - 0.06, Z(bz1) - 0.06, 6 * 4.3 + 0.12, 0.12, 'rgba(242,240,234,.95)');   // 車位前緣線
    // 充電車位（第 3 格）：整格塗綠＋閃電符號
    const ev = 2, evx = r.x0 + 1 + ev * 4.3;
    paintRect(S, L(evx) + 0.1, Z(bz0) + 0.1, 4.1, bz1 - bz0 - 0.2, 'rgba(70,150,96,.55)', 100);
    paintText(S, '⚡', L(evx + 2.15), Z(r.outZ + 1.8 + 0.6), 1.2, 'rgba(245,244,236,.9)');
    paintText(S, '電動車充電', L(evx + 2.15), Z(r.outZ + 1.8 - 0.9), 0.38, 'rgba(245,244,236,.9)');
    // 車位編號（印在車位前端，朝車道）
    for (let i = 0; i < 6; i++) paintText(S, 'B1-' + String(i + 1).padStart(2, '0'), L(r.x0 + 1 + i * 4.3 + 2.15), Z(bz1 - 0.45), 0.42, 'rgba(244,242,236,.92)');
    // 最右邊：斜線禁停區（車道入口旁）
    const hx0 = L(r.x0 + 1 + 6 * 4.3) + 0.2, hx1 = w - 0.3;
    if (hx1 - hx0 > 0.8) {
      S.x.save(); S.x.beginPath(); S.x.rect(hx0 * S.ppm, Z(bz0) * S.ppm, (hx1 - hx0) * S.ppm, (bz1 - bz0) * S.ppm); S.x.clip();
      S.x.strokeStyle = 'rgba(232,190,40,.9)'; S.x.lineWidth = 0.14 * S.ppm;
      for (let k = -6; k < 12; k++) { S.x.beginPath(); S.x.moveTo((hx0 + k * 0.6) * S.ppm, Z(bz0) * S.ppm); S.x.lineTo((hx0 + k * 0.6 + 4.4) * S.ppm, Z(bz1) * S.ppm); S.x.stroke(); }
      S.x.restore(); S.x.strokeStyle = 'rgba(232,190,40,.9)'; S.x.lineWidth = 0.1 * S.ppm; S.x.strokeRect(hx0 * S.ppm, Z(bz0) * S.ppm, (hx1 - hx0) * S.ppm, (bz1 - bz0) * S.ppm);
    }
    // 車道中線（黃色虛線）與行車箭頭
    const laneZ = (bz1 + (r.z1 - 1.3)) / 2;
    for (let m = 0.6; m < w - 0.6; m += 2.4) paintRect(S, m, Z(laneZ) - 0.06, 1.3, 0.12, 'rgba(230,186,40,.92)');
    [w * 0.2, w * 0.5, w * 0.8].forEach((m, i) => { arrow(S, m, Z(laneZ - 0.75), 1.6, Math.PI); arrow(S, m + 1.4, Z(laneZ + 0.75), 1.6, 0); void i; });
    paintText(S, '慢', w - 2.2, Z(laneZ - 0.75), 0.9, 'rgba(244,242,236,.9)', -Math.PI / 2);
    // 輪胎痕：從車道彎進每個車位
    for (let i = 0; i < 6; i++) { const bx = L(r.x0 + 1 + i * 4.3 + 2.15); const zA = Z(laneZ + 0.2), zB = Z(bz1 - 0.3);
      tyre(S, [[bx - 3.5, zA], [bx - 1.6, zA - 0.2], [bx - 0.4, (zA + zB) / 2], [bx, zB], [bx, Z(bz0 + 1.2)]].map(([a, b]) => [a, b]), 0.2, R(0.05, 0.1)); }
    tyre(S, [[0.4, Z(laneZ + 0.2)], [w - 0.4, Z(laneZ + 0.25)]], 0.22, 0.07);
    tyre(S, [[0.4, Z(laneZ - 0.6)], [w - 0.4, Z(laneZ - 0.65)]], 0.22, 0.06);
    // 油漬：停車位中間，車子引擎下方
    for (let i = 0; i < 6; i++) if (i !== ev) oil(S, L(r.x0 + 1 + i * 4.3 + 2.15) + R(-0.3, 0.3), Z(r.outZ + 1.8 - 0.8) + R(-0.3, 0.3), R(0.35, 0.7));
    // 修補痕與刮痕
    for (let i = 0; i < 9; i++) { S.x.fillStyle = `rgba(${R(120, 150)},${R(130, 160)},${R(126, 150)},.45)`; S.x.fillRect(R(0, w) * S.ppm, R(0, d) * S.ppm, R(0.3, 1.2) * S.ppm, R(0.2, 0.6) * S.ppm); }
    S.x.strokeStyle = 'rgba(40,44,40,.22)'; S.x.lineWidth = 1;
    for (let i = 0; i < 120; i++) { const a = R(0, w), b = R(0, d); S.x.beginPath(); S.x.moveTo(a * S.ppm, b * S.ppm); S.x.lineTo((a + R(-0.6, 0.6)) * S.ppm, (b + R(-0.15, 0.15)) * S.ppm); S.x.stroke(); }
    return { S, laneZ, bz0, bz1, ev, evx };
  }

  /* ---------- 車：側面輪廓擠出 ---------- */
  const PAINT = {};
  function carPaint(col) { if (!PAINT[col]) PAINT[col] = withEnv(phys({ color: col, roughness: 0.38, metalness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 }), 0.9); return PAINT[col]; }
  function profile(pts) { const s = new T.Shape(); pts.forEach(([a, b], i) => (i ? s.lineTo(a, b) : s.moveTo(a, b))); s.closePath(); return s; }
  function extrude(shape, depth, mat, parent, bevel = 0.06) {
    const geo = new T.ExtrudeGeometry(shape, { depth: depth - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 10 });
    geo.translate(0, 0, -(depth - bevel * 2) / 2); const m = new T.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
  }
  function car(col, type, plate) {
    const c = new T.Group(); const Lh = 1.8;   // 半長
    const suv = type === 'suv';
    const body = suv
      ? [[-Lh, 0.32], [Lh, 0.32], [Lh, 0.78], [Lh - 0.15, 0.95], [Lh - 0.9, 1.02], [-Lh + 0.1, 1.02], [-Lh, 0.9]]
      : [[-Lh, 0.3], [Lh, 0.3], [Lh, 0.66], [Lh - 0.2, 0.8], [Lh - 1.0, 0.86], [-Lh + 0.25, 0.88], [-Lh, 0.78]];
    extrude(profile(body), 1.7, carPaint(col), c);
    const cab = suv
      ? [[-Lh + 0.12, 0.98], [Lh - 1.0, 0.98], [Lh - 1.55, 1.52], [-Lh + 0.3, 1.55], [-Lh + 0.12, 1.4]]
      : [[-Lh + 0.5, 0.84], [Lh - 1.05, 0.84], [Lh - 1.6, 1.32], [-Lh + 1.15, 1.34], [-Lh + 0.6, 0.98]];
    const glass = withEnv(phys({ color: 0x141a22, roughness: 0.04, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.02 }), 1.4);
    extrude(profile(cab), 1.5, glass, c, 0.05);
    // 車頂（窗框上緣）
    const roofY = suv ? 1.53 : 1.33;
    box(suv ? 2.0 : 1.4, 0.06, 1.42, carPaint(col), suv ? -0.45 : -0.55, roofY, 0, c);
    // 輪子：輪胎＋鋁圈
    const tyreM = std({ color: 0x1b1b1d, roughness: 0.92 }), rimM = withEnv(std({ color: 0xc8ccd2, roughness: 0.28, metalness: 1 }), 1);
    [[-1.15, -0.8], [1.15, -0.8], [-1.15, 0.8], [1.15, 0.8]].forEach(([a, b]) => {
      const t = cyl(0.34, 0.34, 0.26, tyreM, a, 0.34, b, c, 24); t.rotation.x = Math.PI / 2;
      const rm = cyl(0.21, 0.21, 0.27, rimM, a, 0.34, b, c, 20); rm.rotation.x = Math.PI / 2;
      const hub = cyl(0.06, 0.06, 0.28, std({ color: 0x2a2c30, roughness: 0.4, metalness: 0.8 }), a, 0.34, b, c, 10); hub.rotation.x = Math.PI / 2;
    });
    // 車頭燈、尾燈、下巴、車牌
    const head = std({ color: 0xf6f8ff, emissive: 0xdfe8ff, emissiveIntensity: 0.6, roughness: 0.1 }), tail = std({ color: 0x9a1020, emissive: 0xff2a3a, emissiveIntensity: 0.35, roughness: 0.2 });
    [-0.58, 0.58].forEach(z => { box(0.06, 0.12, 0.34, head, Lh + 0.02, suv ? 0.82 : 0.68, z, c, false); box(0.06, 0.12, 0.38, tail, -Lh - 0.02, suv ? 0.86 : 0.72, z, c, false); });
    box(0.08, 0.16, 1.5, std({ color: 0x1d1f22, roughness: 0.6 }), Lh + 0.01, 0.38, 0, c, false);
    box(0.08, 0.16, 1.5, std({ color: 0x1d1f22, roughness: 0.6 }), -Lh - 0.01, 0.38, 0, c, false);
    const [pc, px] = canvas(256, 64); px.fillStyle = '#f4f4f0'; px.fillRect(0, 0, 256, 64); px.strokeStyle = '#222'; px.lineWidth = 4; px.strokeRect(3, 3, 250, 58);
    px.fillStyle = '#1a1a1a'; px.font = '900 40px "Noto Sans TC",sans-serif'; px.textAlign = 'center'; px.textBaseline = 'middle'; px.fillText(plate, 128, 34);
    const pm = std({ map: tex(pc), roughness: 0.5 });
    [Lh + 0.06, -Lh - 0.06].forEach((x, i) => { const p = new T.Mesh(new T.PlaneGeometry(0.5, 0.13), pm); p.position.set(x, 0.5, 0); p.rotation.y = i ? -Math.PI / 2 : Math.PI / 2; c.add(p); });
    // 後照鏡
    [-0.92, 0.92].forEach(z => box(0.12, 0.1, 0.16, carPaint(col), suv ? 0.75 : 0.65, suv ? 1.05 : 0.92, z, c));
    // 車底陰影（接觸暗部）
    const [sc, sx] = canvas(128, 64); const gr = sx.createRadialGradient(64, 32, 4, 64, 32, 62); gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); sx.fillStyle = gr; sx.fillRect(0, 0, 128, 64);
    const sh = new T.Mesh(new T.PlaneGeometry(4.2, 2.3), new T.MeshBasicMaterial({ map: tex(sc), transparent: true, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.045; c.add(sh);
    c.traverse(o => { if (o.isMesh) o.userData.keep = true; });   // 車會開走：不要被主程式合併成靜態網格
    return c;
  }

  /* ---------- 天花設備與附屬設施 ---------- */
  function signTex(lines, bg, fg, w = 512, h = 160) {
    const [c, x] = canvas(w, h); x.fillStyle = bg; x.fillRect(0, 0, w, h);
    x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle';
    lines.forEach(([s, size, y]) => { x.font = `900 ${size}px "Noto Sans TC","Microsoft JhengHei",sans-serif`; x.fillText(s, w / 2, y); });
    return tex(c);
  }
  function stripes(w, h, a = '#f0c419', b = '#1d1d1f', n = 8) { const [c, x] = canvas(256, 64); for (let i = -2; i < n + 2; i++) { x.fillStyle = i % 2 ? a : b; x.beginPath(); x.moveTo(i * 32, 64); x.lineTo(i * 32 + 32, 64); x.lineTo(i * 32 + 64, 0); x.lineTo(i * 32 + 32, 0); x.closePath(); x.fill(); } const t = tex(c); t.wrapS = T.RepeatWrapping; t.repeat.set(w / h / 4, 1); return t; }

  function services(r, g, info) {
    const { laneZ, bz0, bz1, ev, evx } = info;
    const Y = 3.15;   // 天花設備高度
    const red = std({ color: 0xa8262e, roughness: 0.45, metalness: 0.2 }), galv = withEnv(std({ color: 0xc4c9cc, roughness: 0.4, metalness: 0.5 }), 1.3);
    const conc = std({ color: 0xa3a39b, roughness: 0.95 });
    // 消防灑水主管（沿車道）＋支管＋灑水頭
    const main = cyl(0.055, 0.055, r.w - 0.8, red, r.cx, Y + 0.05, laneZ - 0.3, g, 12); main.rotation.z = Math.PI / 2; main.castShadow = false;
    for (let x = r.x0 + 1 + 2.15; x < r.x1 - 0.6; x += 4.3) {
      const br = cyl(0.025, 0.025, 5.2, red, x, Y + 0.05, (bz0 + laneZ) / 2 + 0.3, g, 8); br.rotation.x = Math.PI / 2; br.castShadow = false;
      [bz0 + 1.2, bz0 + 3.0, laneZ + 0.6].forEach(z => { cyl(0.02, 0.02, 0.22, red, x, Y - 0.07, z, g, 6).castShadow = false; cyl(0.05, 0.03, 0.03, galv, x, Y - 0.19, z, g, 10).castShadow = false; });
    }
    // 電纜線架（鍍鋅、梯型）
    const trayZ = laneZ + 0.7;
    box(r.w - 1.0, 0.04, 0.42, galv, r.cx, Y + 0.12, trayZ, g, false);
    [-0.2, 0.2].forEach(dz => box(r.w - 1.0, 0.06, 0.02, galv, r.cx, Y + 0.17, trayZ + dz, g, false));
    for (let x = r.x0 + 1; x < r.x1 - 0.5; x += 2.4) { box(0.03, 0.5, 0.03, galv, x, Y + 0.42, trayZ - 0.22, g, false); box(0.03, 0.5, 0.03, galv, x, Y + 0.42, trayZ + 0.22, g, false); }
    ['#56606e', '#3a3a3e', '#6a5e52'].forEach((c, i) => { const cb = cyl(0.018, 0.018, r.w - 1.1, std({ color: c, roughness: 0.6 }), r.cx, Y + 0.18, trayZ - 0.1 + i * 0.1, g, 8); cb.rotation.z = Math.PI / 2; cb.castShadow = false; });
    // LED 燈管：車道兩排＋車位上方一排；一支老燈管偶爾閃
    const tubeOn = std({ color: 0xffffff, emissive: 0xf2f6ff, emissiveIntensity: 2.2, roughness: 0.3 }), housing = std({ color: 0xe6e8ea, roughness: 0.5, metalness: 0.3 });
    [laneZ - 1.0, laneZ + 1.25, (bz0 + bz1) / 2].forEach((z, row) => {
      for (let x = r.x0 + 2.2; x < r.x1 - 1; x += 4.3) {
        box(1.26, 0.05, 0.12, housing, x, Y - 0.12, z, g, false);
        const tb = box(1.18, 0.035, 0.07, row === 1 && Math.abs(x - r.cx) < 2.2 ? tubeOn.clone() : tubeOn, x, Y - 0.16, z, g, false);
        tubes.push(tb); if (row === 1 && Math.abs(x - r.cx) < 2.2 && !flick) flick = tb;
        [-0.5, 0.5].forEach(dx => cyl(0.006, 0.006, 0.22, galv, x + dx, Y - 0.02, z, g, 4).castShadow = false);
      }
    });
    // 點光：照亮地坪、讓環氧面有燈的反光（手機少兩盞）
    const nL = H.GFX.lvl === 'high' ? 4 : 2;
    for (let i = 0; i < nL; i++) { const l = new T.PointLight(0xf4f6ff, nL === 4 ? 55 : 90, 16, 1.6); l.position.set(r.x0 + (i + 0.5) * r.w / nL, Y - 0.3, (laneZ + bz0) / 2); g.add(l); lights.push(l); }
    // 車擋（混凝土＋黃色反光片），每個車位一個
    for (let i = 0; i < 6; i++) { const x = r.x0 + 1 + i * 4.3 + 2.15; box(1.5, 0.13, 0.22, conc, x, 0.18, bz0 + 0.55, g); [-0.45, 0.45].forEach(dx => box(0.22, 0.05, 0.225, M1('stopRefl', { color: 0xf0c419, roughness: 0.4 }), x + dx, 0.2, bz0 + 0.55, g, false)); }
    // 減速丘（車道入口，黃黑橡膠）
    const bump = box(0.38, 0.07, 2.6, std({ map: stripes(2.6, 0.38), roughness: 0.85 }), r.x1 - 3.3, 0.15, laneZ, g);
    bump.material.map.rotation = Math.PI / 2;
    // 限高架（入口）
    const hb = box(0.18, 0.18, 4.6, std({ map: stripes(4.6, 0.18, '#f0c419', '#1d1d1f', 12), roughness: 0.6 }), r.x1 - 1.6, 2.45, laneZ + 0.2, g);
    [laneZ - 2.1, laneZ + 2.5].forEach(z => cyl(0.012, 0.012, 0.7, galv, r.x1 - 1.6, 2.9, z, g, 4));
    const hs = new T.Mesh(new T.PlaneGeometry(1.4, 0.42), std({ map: signTex([['限高 2.1M', 92, 80]], '#f0c419', '#1d1d1f', 512, 160), roughness: 0.5 })); hs.position.set(r.x1 - 1.69, 2.75, laneZ + 0.2); hs.rotation.y = -Math.PI / 2; g.add(hs);
    // 出口燈箱（綠底白字，會發光）
    const ex = new T.Group(); ex.position.set(r.x0 + 2.0, Y - 0.55, laneZ); g.add(ex);
    box(0.12, 0.42, 1.25, std({ color: 0xeceeee, roughness: 0.4 }), 0, 0, 0, ex, false);
    const em = std({ map: signTex([['出口  EXIT', 84, 60], ['→ 樓梯 ／ 電梯', 44, 128]], '#0f8a4a', '#ffffff', 512, 170), emissive: 0xffffff, emissiveIntensity: 0.9, roughness: 0.4 });
    em.emissiveMap = em.map;
    [-1, 1].forEach(s => { const p = new T.Mesh(new T.PlaneGeometry(1.18, 0.38), em); p.position.x = s * 0.065; p.rotation.y = s * Math.PI / 2; ex.add(p); });
    [-0.45, 0.45].forEach(z => cyl(0.008, 0.008, 0.5, galv, 0, 0.45, z, ex, 4));
    // 柱子：柱號牌＋防撞角
    [-6, 6].forEach((dx, i) => {
      const x = r.cx + dx, z = r.inZ;
      const tag = new T.Mesh(new T.PlaneGeometry(0.62, 0.42), std({ map: signTex([['B1', 70, 50], [i ? 'C-3' : 'C-1', 64, 118]], '#1f3d6e', '#ffffff', 256, 170), roughness: 0.5 }));
      tag.position.set(x, 2.05, z - 0.37); tag.rotation.y = Math.PI; g.add(tag);
      const t2 = tag.clone(); t2.position.set(x, 2.05, z + 0.37); t2.rotation.y = 0; g.add(t2);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => box(0.08, 1.0, 0.08, M1('guard', { color: 0x1d1d1f, roughness: 0.9 }), x + a * 0.37, 0.6, z + b * 0.37, g, false));
    });
    // 消防栓箱＋滅火器（左柱）
    const fx = r.cx - 6 + 0.4, fz = r.inZ;
    box(0.16, 0.95, 0.75, std({ color: 0xc52630, roughness: 0.35, metalness: 0.3 }), fx + 0.02, 1.35, fz, g);
    const fh = new T.Mesh(new T.PlaneGeometry(0.6, 0.22), std({ map: signTex([['消防栓', 96, 80]], '#c52630', '#ffffff', 512, 160) })); fh.position.set(fx + 0.105, 1.62, fz); fh.rotation.y = Math.PI / 2; g.add(fh);
    const ext = new T.Group(); ext.position.set(fx + 0.15, 0.1, fz + 0.5); g.add(ext);
    cyl(0.1, 0.1, 0.5, std({ color: 0xd42a2a, roughness: 0.3, metalness: 0.2 }), 0, 0.28, 0, ext, 14); cyl(0.04, 0.06, 0.08, std({ color: 0x1d1d1f }), 0, 0.57, 0, ext, 8);
    // 轉角反光鏡（入口）
    const mir = new T.Group(); mir.position.set(r.x1 - 0.9, 0, r.z0 + 1.0); g.add(mir);
    cyl(0.035, 0.035, 2.4, std({ color: 0xf06a1a, roughness: 0.5 }), 0, 1.25, 0, mir, 8);
    const mm = new T.Mesh(new T.SphereGeometry(0.42, 24, 12, 0, Math.PI * 2, 0, Math.PI / 3.2), withEnv(std({ color: 0xffffff, roughness: 0.02, metalness: 1 }), 1.6));
    mm.position.set(0, 2.45, 0.05); mm.rotation.x = Math.PI / 2; mm.rotation.z = Math.PI * 0.25; mir.add(mm);
    const ring = new T.Mesh(new T.TorusGeometry(0.36, 0.035, 8, 28), std({ color: 0xf06a1a, roughness: 0.5 })); ring.position.copy(mm.position); ring.rotation.y = Math.PI * 0.25; mir.add(ring);
    // 電動車充電樁（充電車位後牆）
    const chg = new T.Group(); chg.position.set(evx + 2.15, 0.1, r.z0 + 0.35); g.add(chg);
    box(0.55, 1.35, 0.32, std({ color: 0xf2f2ee, roughness: 0.35, metalness: 0.1 }), 0, 0.68, 0, chg);
    box(0.4, 0.26, 0.02, std({ color: 0x101418, roughness: 0.1, emissive: 0x2aff9a, emissiveIntensity: 0.25 }), 0, 1.05, 0.17, chg, false);
    const led = box(0.42, 0.04, 0.02, std({ color: 0x2aff9a, emissive: 0x2aff9a, emissiveIntensity: 1.6 }), 0, 1.3, 0.17, chg, false); led.userData.pulse = 1; tubes.push(led); evLed = led;
    const cable = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(0.2, 0.8, 0.17), new T.Vector3(0.45, 0.35, 0.4), new T.Vector3(0.6, 0.12, 0.8), new T.Vector3(0.3, 0.55, 0.25)]), 24, 0.025, 6), std({ color: 0x1a1a1a, roughness: 0.6 })); chg.add(cable);
    void ev;
  }

  /* ---------- 其他房間與走廊的地坪 ---------- */
  function plainSlab(w, d, base, kind) {
    const S = slabCanvas(w, d, base, { blot: kind === 'terrazzo' ? 0.2 : 0.8 });
    if (kind === 'terrazzo') {   // 水磨石：碎石子
      const n = Math.round(w * d * 900);
      for (let i = 0; i < n; i++) { S.x.fillStyle = ['rgba(110,104,96,.5)', 'rgba(252,250,244,.75)', 'rgba(176,150,124,.45)', 'rgba(84,96,108,.4)'][i % 4]; const s = R(0.006, 0.02) * S.ppm; S.x.fillRect(R(0, S.W), R(0, S.D), s, s * R(0.6, 1.2)); }
      S.rx.fillStyle = 'rgb(0,60,0)'; S.rx.fillRect(0, 0, S.W, S.D);
      S.x.strokeStyle = 'rgba(190,180,160,.9)'; S.x.lineWidth = 0.02 * S.ppm;   // 銅色分割條
      for (let m = 1.2; m < w; m += 1.2) { S.x.beginPath(); S.x.moveTo(m * S.ppm, 0); S.x.lineTo(m * S.ppm, S.D); S.x.stroke(); }
      for (let m = 1.2; m < d; m += 1.2) { S.x.beginPath(); S.x.moveTo(0, m * S.ppm); S.x.lineTo(S.W, m * S.ppm); S.x.stroke(); }
    } else joints(S, 6);
    return S;
  }

  /* ---------- 柵欄機（車道入口）：車靠近就抬桿 ---------- */
  function gate(r, g, laneZ) {
    const x = r.x0 + 2.8, z = laneZ + 1.45;
    box(0.32, 1.05, 0.32, std({ color: 0xe9e6dc, roughness: 0.4, metalness: 0.2 }), x, 0.62, z, g);
    box(0.34, 0.08, 0.34, std({ color: 0xf0c419, roughness: 0.5 }), x, 1.16, z, g, false);
    const pv = new T.Group(); pv.position.set(x, 0.98, z - 0.2); g.add(pv);
    const arm = box(0.07, 0.07, 2.7, std({ map: stripes(2.7, 0.07, '#d8262e', '#f4f2ee', 10), roughness: 0.5 }), 0, 0, -1.35, pv, false);
    arm.userData.keep = true; GATE = { pv, x, up: 0 };
    // 坡道口：地面往上的斜坡（出入口在西端，車從這裡上 1F）
    const ramp = box(1.8, 0.04, 3.2, std({ color: 0x6f7570, roughness: 0.9 }), r.x0 + 0.95, 0.2, laneZ, g, false); ramp.rotation.z = -0.18;
    for (let i = 0; i < 6; i++) box(0.04, 0.02, 3.0, M1('groove', { color: 0x4d524e, roughness: 0.9 }), r.x0 + 0.3 + i * 0.25, 0.14 + i * 0.045, laneZ, g, false);
  }
  /* ---------- 開車上下班 ---------- */
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967295; };
  const V = (x, z) => new T.Vector3(x, 0.115, z);
  function routeIn(b) { const r = PK.r, lz = PK.laneZ; return [{ c: new T.CatmullRomCurve3([V(r.x0 + 0.2, lz + 0.6), V(r.x0 + 3, lz + 0.6), V(b.x - 3.2, lz + 0.6), V(b.x - 1.0, lz + 0.05), V(b.x, PK.bz1 - 0.4), V(b.x, b.z)]), rev: false }]; }
  function routeOut(b) { const r = PK.r, lz = PK.laneZ; return [
    { c: new T.CatmullRomCurve3([V(b.x, b.z), V(b.x, PK.bz1 - 0.3), V(b.x + 0.8, lz - 0.25), V(b.x + 2.4, lz - 0.6)]), rev: true },
    { c: new T.CatmullRomCurve3([V(b.x + 2.4, lz - 0.6), V(b.x, lz - 0.62), V(r.x0 + 3, lz - 0.6), V(r.x0 + 0.2, lz - 0.6)]), rev: false }]; }
  function place(b, seg, u) {
    const p = seg.c.getPointAt(u), t = seg.c.getTangentAt(u), dx = seg.rev ? -t.x : t.x, dz = seg.rev ? -t.z : t.z;
    b.car.position.set(p.x, 0.115, p.z); b.car.rotation.y = Math.atan2(-dz, dx);
  }
  function step(S, dir, dt) {   // S＝這一趟：{ b 車位, car 這個人的車 }；回傳 true＝開到了
    const b = S.b;
    if (!S.anim && dir === 'in' && b.parked && b.car === S.car) return true;   // 已經停好（重新規劃時不要從頭再開一次）
    if (!S.anim && dir === 'out' && S.gone) return true;
    if (!S.anim) { S.anim = { segs: dir === 'in' ? routeIn(b) : routeOut(b), i: 0, s: 0 }; S.car.visible = true; b.parked = false; b.moving = S.car; }
    const a = S.anim, seg = a.segs[a.i], L = seg.c.getLength(), left = L - a.s;
    const v = seg.rev ? 1.2 : Math.min(4.2, 1.0 + left * 0.8, 1.0 + a.s * 1.5);   // 倒車慢；起步、進格都慢下來
    a.s = Math.min(L, a.s + v * dt); place({ car: S.car }, seg, a.s / L);
    if (a.s >= L) { a.i++; a.s = 0; if (a.i >= a.segs.length) { done(S, dir === 'in'); return true; } }
    return false;
  }
  function done(S, parked) {
    const b = S.b; S.anim = null; b.moving = null;
    if (parked) { b.parked = true; b.car = S.car; S.car.visible = true; S.car.position.set(b.x, 0.115, b.z); S.car.rotation.y = Math.PI / 2; }
    else { S.gone = true; S.car.visible = false; if (b.car === S.car) { b.car = null; b.parked = false; b.owner = null; } }
  }
  OFFICE_REALISM.bays = BAYS;

  /* 開不開車，每個人每天自己想：有沒有車、住多遠、愛不愛開車、在不在意環保、今天的天氣、是不是快遲到了。
   * 想好的理由寫進當天日記。車位先到先停；電動車找充電格，油車不佔充電格；停滿了就停外面再走進來。 */
  const taipeiMs = () => { const O = window.__office; return (O && O.WCLK ? O.WCLK.ms : Date.now()) + 8 * 3600e3; };
  const dayKey = () => new Date(taipeiMs()).toISOString().slice(0, 10);
  function weather(key) {
    const m = +key.slice(5, 7), wet = [5, 6, 7, 8, 9].includes(m) ? 0.34 : [12, 1, 2].includes(m) ? 0.3 : 0.22, h = hash(key + '天氣');
    return { rain: h < wet * 0.45 ? 2 : h < wet ? 1 : 0, cold: [12, 1, 2].includes(m) && hash(key + '寒流') < 0.35, hot: [6, 7, 8, 9].includes(m) && hash(key + '高溫') < 0.5 };
  }
  OFFICE_REALISM.weather = () => weather(dayKey());
  const PALETTE = [0xf1f0ec, 0x23345c, 0xe4e7ea, 0x8e1c26, 0x3b3f44, 0xd8d6cf, 0x56606a, 0x2e4a3c, 0x7a6a58, 0x101114, 0xb7bcc2, 0x9db6c8];
  function person(id) {
    const own = hash(id + '有車') < 0.55;
    return { own, ev: own && hash(id + '電動車') < 0.28, love: hash(id + '愛開車'), green: hash(id + '在意環保'), km: Math.round(2 + hash(id + '住多遠') * 34),
      col: PALETTE[Math.floor(hash(id + '車色') * PALETTE.length)], type: hash(id + '車型') < 0.4 ? 'suv' : 'sedan' };
  }
  function plateOf(id, ev) {
    const L = 'ABCDEFGHJKLMNPRSTUVWXYZ', c = k => L[Math.floor(hash(id + '牌' + k) * L.length)];
    return (ev ? 'E' + c(1) + c(2) : c(1) + c(2) + c(3)) + '-' + String(Math.floor(hash(id + '號') * 9000) + 1000);
  }
  const PLANS = {};
  function decide(d) {
    const id = d.role.id, key = dayKey(), k = id + '|' + key; if (PLANS[k]) return PLANS[k];
    const p = person(id), w = weather(key), why = [];
    let drive = false;
    if (!p.own) why.push(p.km <= 4 ? '家住附近，走路來' : hash(id + '騎車') < 0.4 ? '沒有車，騎機車來' : '沒有車，搭捷運來');
    else {
      let s = p.love * 0.5 + Math.min(1, p.km / 30) * 0.45 - p.green * 0.4 + (hash(k + '心情') - 0.5) * 0.35;
      if (w.rain === 2) { s += 0.4; why.push('外面下大雨'); } else if (w.rain === 1) { s += 0.15; why.push('有點毛毛雨'); }
      if (w.cold) { s += 0.15; why.push('寒流來，騎車太冷'); }
      if (w.hot) { s += 0.08; why.push('天氣很熱'); }
      if (hash(k + '快遲到') < 0.12) { s += 0.3; why.push('今天睡過頭快遲到'); }
      if (id === 'chef') { s += 0.35; why.push('清晨就要進廚房、班次還沒那麼密'); }
      if (p.km > 22) why.push(`住 ${p.km} 公里外`);
      drive = s > 0.42;
      if (!drive) why.unshift(p.green > 0.6 ? '想少開一天車，搭大眾運輸' : p.km <= 6 ? '路不遠，騎腳踏車來' : '今天不想塞車，搭捷運');
      else if (!why.length) why.push(p.love > 0.6 ? '喜歡自己開車' : '順路要辦事');
    }
    return (PLANS[k] = { drive, p, why: why.slice(0, 2).join('、'), logged: false });
  }
  OFFICE_REALISM.decide = decide;
  const CARS = {}, TRIPS = {};
  function carOf(id) {
    if (!CARS[id]) { const p = person(id), c = car(p.col, p.type, plateOf(id, p.ev)); c.visible = false; PK.g.add(c); CARS[id] = c; }
    return CARS[id];
  }
  function pickBay(id, ev) {
    const mine = BAYS.find(b => b.owner === id); if (mine) return mine;
    const free = BAYS.filter(b => !b.owner && !b.moving);
    if (ev && free.includes(BAYS[2])) return BAYS[2];
    const ok = free.filter(b => b !== BAYS[2]).sort((a, c) => (c.x - a.x) + (hash(id + a.k) - hash(id + c.k)) * 6);   // 多半挑離電梯近的，但每個人習慣不同
    return ok[0] || null;
  }
  OFFICE_REALISM.commute = (d, dir) => {
    const C = OFFICE_REALISM.ctx; if (!dir || !PK || !C || !d.role) return null;
    const id = d.role.id, plan = decide(d), fi = C.FLOORS.findIndex(f => f.tag === 'B1'); if (fi < 0) return null;
    if (dir === 'in' && !plan.logged) { plan.logged = true; C.logDiary(d, (plan.drive ? '今天開車來：' : '今天沒開車：') + plan.why); }
    if (!plan.drive) return null;
    let S = TRIPS[id];
    if (dir === 'in') {
      if (!S || S.gone || S.dir !== 'in') {
        const b = pickBay(id, plan.p.ev);
        if (!b) { if (!plan.full) { plan.full = 1; C.logDiary(d, 'B1 車位滿了，停到隔壁的收費停車場再走過來'); } return null; }
        b.owner = id; S = TRIPS[id] = { b, car: carOf(id), dir: 'in' };
      }
    } else {
      if (!S || S.gone || !S.b.parked || S.b.car !== S.car) return null;   // 車停在外面：走正門出去
      if (S.dir !== 'out') S = TRIPS[id] = { b: S.b, car: S.car, dir: 'out' };
    }
    const T2 = S, door = C.P(T2.b.x + 1.0, PK.bz1 + 0.65);
    return { dir, fi, door, drive: (dd, dt) => step(T2, dir, dt), done: () => { if (!T2.gone && !(dir === 'in' && T2.b.parked)) done(T2, dir === 'in'); } };
  };
  // 打開頁面時已經在公司、今天又決定開車的人：車早就停好了（照誰比較早到，先到先停）
  function seedParked(C) {
    if (seedParked.done || !C.dolls || !C.dolls.length) return; seedParked.done = 1;
    C.dolls.filter(d => d.role && !d.hidden).sort((a, b) => a.owl - b.owl).forEach(d => {
      const plan = decide(d); if (!plan.drive) return;
      const b = pickBay(d.role.id, plan.p.ev); if (!b) return;
      b.owner = d.role.id; const S = TRIPS[d.role.id] = { b, car: carOf(d.role.id), dir: 'in' }; done(S, true);
    });
  }
  // 跑腿：休息時偶爾去 B1 收包裹、拿備品；後端工程師偶爾下 B2 看機房
  OFFICE_REALISM.errand = (d, st, pl) => {
    const C = OFFICE_REALISM.ctx; if (!C || !d.role) return null;
    const rest = pl === 'pantry' || st.k === 'stretch'; if (!rest || st.k === 'chairs-bed') return null;
    const dept = d.role.dept, id = d.role.id;
    const go = (rid, dx, dz, hd) => { const f = C.findRoom(rid); if (!f) return null; const r = f.room; return { fi: f.fi, pt: C.P(r.cx + dx, r.cz + dz), heading: hd }; };
    if ((id === 'builder' || id === 'architect') && Math.random() < 0.12) return go(Math.random() < 0.5 ? 'elec' : 'pumps', C.rand(-3, 3), 0, Math.PI);
    if (Math.random() < (dept === 'quality' || id === 'inventory' ? 0.16 : 0.06)) return Math.random() < 0.6 ? go('mailroom', 2.5, -1.4 * (C.findRoom('mailroom') || { room: { sgn: 1 } }).room.sgn, 0) : go('logistics', 2, 0, 0);
    return null;
  };

  OFFICE_REALISM.zone({
    id: 'b1-parking', floor_tag: 'B1',
    room(r, g, fl, fi, h) {
      T = h.T; H = h; if (!ENV) ENV = buildEnv(h.renderer);
      const patch = findPatch(g, r.cx, r.cz, 0.09);
      if (r.deco === 'parking') {
        const info = parkingFloor(r, g);
        if (patch) patch.material = slabMaterial(info.S);
        // 拿掉舊的方塊車與舊格線（舊格線被地板蓋住了），換成真車形
        g.children.filter(o => o.isGroup && Math.abs(o.rotation.y - Math.PI / 2) < 1e-3 && Math.abs(o.position.z - (r.outZ + 1.8)) < 1e-3 && o.position.x > r.x0 && o.position.x < r.x1).forEach(o => g.remove(o));
        // 六個車位一開始是空的；誰開車來、停哪一格，由每個人當天自己決定（見上面 decide）
        PK = { r, g, laneZ: info.laneZ, bz1: info.bz1 };
        const blockM = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false });   // 看不見的擋板：讓走路的人不要穿過車位
        for (let k = 0; k < 6; k++) { const x = r.x0 + 1 + k * 4.3 + 2.15, z = r.outZ + 1.8;
          const bl = new T.Mesh(new T.BoxGeometry(3.8, 1.0, 4.0), blockM); bl.position.set(x, 0.6, z); bl.userData.keep = true; bl.renderOrder = -1; g.add(bl);
          BAYS.push({ k, x, z, car: null, owner: null, moving: null, parked: false }); }
        services(r, g, info);
        gate(r, g, info.laneZ);
      } else if (r.deco === 'shelves') {
        const S = plainSlab(r.w - 0.3, r.d - 0.3, '#a7aba6', 'epoxy');
        // 堆高機走道：黃色雙線＋貨架前的禁區斜線
        const y0 = (r.row === 'back' ? r.inZ : r.inZ) - (r.z0 + 0.15) - 0.6;
        paintRect(S, 0.3, y0, S.w - 0.6, 0.1, 'rgba(232,190,40,.95)'); paintRect(S, 0.3, y0 + 1.6, S.w - 0.6, 0.1, 'rgba(232,190,40,.95)');
        arrow(S, S.w * 0.5, y0 + 0.85, 1.2, Math.PI, 'rgba(232,190,40,.9)');
        oil(S, S.w * 0.7, S.d * 0.5, 0.4);
        if (patch) patch.material = slabMaterial(S, { cc: 0.4, ccr: 0.25 });
      } else if (r.deco === 'mailroom') {
        const S = plainSlab(r.w - 0.3, r.d - 0.3, '#d9d3c6', 'terrazzo');
        if (patch) patch.material = slabMaterial(S, { cc: 0.8, ccr: 0.1, env: 0.7 });
      }
    },
    floor(fl, fi, g, h) {
      T = h.T; H = h;
      // 走廊：防滑環氧＋綠色導引線
      const patch = findPatch(g, 0, 0, 0.07);
      if (patch) { const w = h.BW - 0.6, d = h.CORR * 2, S = plainSlab(w, d, '#9aa29c', 'epoxy');
        paintRect(S, 0.4, d / 2 - 0.05, w - 0.8, 0.1, 'rgba(92,150,108,.95)');
        for (let m = 2; m < w - 1; m += 5) arrow(S, m, d / 2, 0.9, 0, 'rgba(92,150,108,.9)');
        patch.material = slabMaterial(S, { cc: 0.45 }); }
    },
    tick(t, dt, focus) {
      // 老燈管偶爾閃兩下；充電樁指示燈慢慢呼吸
      if (flick) { const k = (t % 9.7) < 0.35 ? (Math.sin(t * 60) > 0 ? 0.2 : 2.2) : 2.2; flick.material.emissiveIntensity = k; }
      if (OFFICE_REALISM.ctx) seedParked(OFFICE_REALISM.ctx);
      const charging = BAYS[2] && BAYS[2].parked && BAYS[2].owner && person(BAYS[2].owner).ev;
      tubes.forEach(m => { if (m.userData.pulse) m.material.emissiveIntensity = charging ? 1.0 + Math.sin(t * 5) * 0.9 : 0.5; });
      if (evLed) evLed.material.color.set(charging ? 0x2aff9a : 0x3a8cff), evLed.material.emissive.set(charging ? 0x2aff9a : 0x3a8cff);
      // 柵欄機：有車在入口附近就抬桿
      if (GATE) { const near = BAYS.some(b => b.moving && Math.abs(b.moving.position.x - GATE.x) < 3.2) || (OFFICE_REALISM.gateNear && OFFICE_REALISM.gateNear(GATE.x)); GATE.up += ((near ? 1 : 0) - GATE.up) * Math.min(1, dt * 3); GATE.pv.rotation.x = GATE.up * 1.45; }
      // 地下室燈一直開著；白天有天光從剖面灑進來，燈的光暈收一點，免得地坪過曝（照世界時鐘的台灣時間）
      const O = window.__office, ms = O && O.WCLK ? O.WCLK.ms : Date.now(), hr = ((ms / 3600e3 + 8) % 24 + 24) % 24;
      const day = Math.max(0, Math.min(1, Math.min(hr - 6, 18.5 - hr) / 1.5));
      lights.forEach(l => { l.userData.base ??= l.intensity; l.intensity = l.userData.base * (1 - day * 0.6); });
      void dt; void focus;
    },
  });
})();
