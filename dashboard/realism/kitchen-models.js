/* 每日寫實升級：食材與容器的程序模型（給 kitchen-supply.js 用）
 * 每種食材照真實的樣子做：大小用公尺、顏色與紋路照市場上看到的（高麗菜外葉、牛番茄的稜與蒂頭、白玉苦瓜的瘤、
 * 絲瓜的淺溝、洋蔥的乾皮、蛤蜊的同心紋……）。重複的東西用 InstancedMesh，一箱只多幾個 draw call。
 * 容器也照實際：鏤空塑膠菜籃、牛皮紙箱（印字、封箱膠帶）、保麗龍箱＋冰寶、蛋盤、真空包、米袋、18 公升油桶。
 */
(function () {
  'use strict';
  let T = null;
  const G = {}, MT = {}, TX = {};
  const once = (bag, k, f) => (bag[k] || (bag[k] = f()));
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967295; };
  function rng(seed) { let a = Math.floor(hash(String(seed)) * 4294967295) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function cvs(w, h, draw, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
  const std = o => new T.MeshStandardMaterial(Object.assign({ roughness: 0.7, metalness: 0 }, o));
  const phys = o => new T.MeshPhysicalMaterial(Object.assign({ roughness: 0.4, metalness: 0 }, o));
  const M4 = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(sx, sy, sz));
  // 把幾何頂點依函式推一推（做出不規則、稜、瘤）
  function displace(geo, f) { const p = geo.attributes.position, v = new T.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); f(v, i); p.setXYZ(i, v.x, v.y, v.z); } geo.computeVertexNormals(); return geo; }
  function lathe(pts, seg = 20) { return new T.LatheGeometry(pts.map(([r, y]) => new T.Vector2(r, y)), seg); }

  /* ---------- 紋理 ---------- */
  const tx = {
    cabbage: () => once(TX, 'cab', () => cvs(256, 256, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.7); g.addColorStop(0, '#eef3cf'); g.addColorStop(1, '#bcd68c'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.strokeStyle = 'rgba(250,252,235,.85)'; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; x.lineWidth = 3; x.beginPath(); x.moveTo(w / 2, h); x.quadraticCurveTo(w / 2 + Math.cos(a) * 60, h / 2, w / 2 + Math.cos(a) * 128, Math.sin(a) * 40 + 20); x.stroke();
        x.lineWidth = 1; for (let k = 0; k < 6; k++) { x.beginPath(); const sx = w / 2 + Math.cos(a) * (20 + k * 18), sy = h - k * 34; x.moveTo(sx, sy); x.lineTo(sx + 18, sy - 22); x.stroke(); } } })),
    leaf: () => once(TX, 'leaf', () => cvs(128, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#5f9640'; x.beginPath(); x.moveTo(w / 2, h); x.bezierCurveTo(-10, h * 0.6, 10, 10, w / 2, 0); x.bezierCurveTo(w - 10, 10, w + 10, h * 0.6, w / 2, h); x.fill();
      x.strokeStyle = 'rgba(200,230,160,.8)'; x.lineWidth = 3; x.beginPath(); x.moveTo(w / 2, h); x.lineTo(w / 2, 6); x.stroke(); x.lineWidth = 1.2; for (let i = 1; i < 9; i++) { const y = h - i * 26; x.beginPath(); x.moveTo(w / 2, y); x.lineTo(w / 2 - 40, y - 26); x.moveTo(w / 2, y); x.lineTo(w / 2 + 40, y - 26); x.stroke(); } })),
    arrow: () => once(TX, 'arrowleaf', () => cvs(128, 256, (x, w, h) => { x.fillStyle = '#4f8a35'; x.beginPath(); x.moveTo(w / 2, 0); x.lineTo(w - 8, h * 0.8); x.lineTo(w / 2, h * 0.68); x.lineTo(8, h * 0.8); x.closePath(); x.fill(); x.fillRect(w / 2 - 3, h * 0.68, 6, h * 0.32); x.strokeStyle = 'rgba(190,225,150,.8)'; x.lineWidth = 2; x.beginPath(); x.moveTo(w / 2, 8); x.lineTo(w / 2, h); x.stroke(); })),
    pumpkin: () => once(TX, 'pk', () => cvs(256, 128, (x, w, h) => { x.fillStyle = '#2f4a2a'; x.fillRect(0, 0, w, h); const r = rng('pk'); for (let i = 0; i < 10; i++) { x.fillStyle = 'rgba(150,170,110,.35)'; x.fillRect(i * w / 10 + 8, 0, 6, h); }
      for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${170 + r() * 60},${180 + r() * 50},${120 + r() * 40},${0.25 + r() * 0.4})`; x.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); } })),
    wart: () => once(TX, 'wart', () => cvs(128, 256, (x, w, h) => { x.fillStyle = '#808080'; x.fillRect(0, 0, w, h); const r = rng('wart'); for (let i = 0; i < 260; i++) { const cx = r() * w, cy = r() * h, rr = 3 + r() * 6, g = x.createRadialGradient(cx, cy, 0, cx, cy, rr); g.addColorStop(0, '#ffffff'); g.addColorStop(1, 'rgba(128,128,128,0)'); x.fillStyle = g; x.fillRect(cx - rr, cy - rr, rr * 2, rr * 2); }
      for (let i = 0; i < 10; i++) { x.fillStyle = 'rgba(40,40,40,.5)'; x.fillRect(i * w / 10, 0, 2, h); } }, false)),
    loofah: () => once(TX, 'lf', () => cvs(256, 64, (x, w, h) => { x.fillStyle = '#3f5f2d'; x.fillRect(0, 0, w, h); for (let i = 0; i < 10; i++) { x.fillStyle = 'rgba(25,45,20,.7)'; x.fillRect(i * w / 10, 0, 3, h); x.fillStyle = 'rgba(140,170,100,.25)'; x.fillRect(i * w / 10 + 8, 0, 8, h); }
      const r = rng('lf'); for (let i = 0; i < 300; i++) { x.fillStyle = `rgba(160,190,120,${r() * 0.3})`; x.fillRect(r() * w, r() * h, 2, 1); } })),
    onion: () => once(TX, 'on', () => cvs(256, 128, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#8a5526'); g.addColorStop(0.5, '#c68a46'); g.addColorStop(1, '#a86a34'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      const r = rng('on'); for (let i = 0; i < 60; i++) { x.strokeStyle = `rgba(${90 + r() * 80},${50 + r() * 40},20,${0.3 + r() * 0.4})`; x.lineWidth = 1 + r() * 2; const sx = r() * w; x.beginPath(); x.moveTo(sx, 0); x.bezierCurveTo(sx + 10, h * 0.3, sx - 10, h * 0.7, sx + r() * 8, h); x.stroke(); }
      x.fillStyle = 'rgba(240,220,180,.35)'; for (let i = 0; i < 6; i++) x.fillRect(r() * w, r() * h, 20 + r() * 30, 4 + r() * 8); })),
    clam: () => once(TX, 'clam', () => cvs(128, 128, (x, w, h) => { x.fillStyle = '#b8a48c'; x.fillRect(0, 0, w, h); for (let i = 0; i < 12; i++) { x.strokeStyle = i % 2 ? 'rgba(80,64,50,.55)' : 'rgba(230,220,200,.5)'; x.lineWidth = 3; x.beginPath(); x.arc(w / 2, h, 10 + i * 9, Math.PI, 0); x.stroke(); }
      x.fillStyle = 'rgba(60,50,40,.5)'; for (let i = 0; i < 5; i++) { x.save(); x.translate(w / 2, h); x.rotate(-Math.PI / 2 + (i - 2) * 0.35); x.fillRect(-2, -h, 4, h); x.restore(); } })),
    holes: () => once(TX, 'holes', () => cvs(256, 128, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = '#000'; for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { const px = 12 + i * 27.5, py = 16 + j * 26; x.beginPath(); x.roundRect(px, py, 18, 16, 4); x.fill(); } }, false)),
    kraft: (brand, sub) => once(TX, 'kraft' + brand + sub, () => cvs(512, 256, (x, w, h) => { x.fillStyle = '#c49a64'; x.fillRect(0, 0, w, h); const r = rng(brand); for (let i = 0; i < 2000; i++) { x.fillStyle = `rgba(${120 + r() * 60},${90 + r() * 40},50,${r() * 0.18})`; x.fillRect(r() * w, r() * h, 2, 1); }
      x.fillStyle = 'rgba(60,40,20,.12)'; for (let i = 0; i < w; i += 6) x.fillRect(i, 0, 1, h);
      x.fillStyle = '#2b6a3a'; x.font = '900 64px "Noto Sans TC",sans-serif'; x.textAlign = 'center'; x.fillText(brand, w / 2, 110); x.fillStyle = '#3a2a1a'; x.font = '700 34px "Noto Sans TC",sans-serif'; x.fillText(sub, w / 2, 170);
      x.strokeStyle = '#3a2a1a'; x.lineWidth = 3; x.strokeRect(20, 196, 120, 40); x.font = '700 22px sans-serif'; x.fillText('↑↑ 此面向上', w - 110, 226); })),
    tape: () => once(TX, 'tape', () => cvs(64, 64, (x, w, h) => { x.fillStyle = 'rgba(214,190,140,.92)'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < w; i += 4) x.fillRect(i, 0, 1, h); })),
    foam: () => once(TX, 'foam', () => cvs(256, 256, (x, w, h) => { x.fillStyle = '#f3f3ef'; x.fillRect(0, 0, w, h); const r = rng('foam'); for (let i = 0; i < 1600; i++) { x.strokeStyle = `rgba(200,200,195,${r() * 0.5})`; x.beginPath(); x.arc(r() * w, r() * h, 2 + r() * 4, 0, 6.3); x.stroke(); } })),
    sack: (t1, t2) => once(TX, 'sack' + t1, () => cvs(512, 512, (x, w, h) => { x.fillStyle = '#eee6d2'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(170,160,135,.45)'; x.lineWidth = 2; for (let i = 0; i < w; i += 5) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); }
      x.fillStyle = '#b2262c'; x.font = '900 90px "Noto Sans TC",sans-serif'; x.textAlign = 'center'; x.fillText(t1, w / 2, 210); x.fillStyle = '#1f4a2a'; x.font = '800 54px "Noto Sans TC",sans-serif'; x.fillText(t2, w / 2, 300);
      x.strokeStyle = '#2b6a3a'; x.lineWidth = 8; x.beginPath(); x.ellipse(w / 2, 400, 120, 40, 0, 0, 6.3); x.stroke(); x.fillStyle = '#2b6a3a'; x.font = '700 30px sans-serif'; x.fillText('產地 台灣', w / 2, 412); })),
    label: (t1, t2, bg, fg, w = 256, h = 128) => once(TX, 'lab' + t1 + t2 + bg, () => cvs(w, h, (x) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = fg; x.textAlign = 'center'; x.font = `900 ${h * 0.36}px "Noto Sans TC",sans-serif`; x.fillText(t1, w / 2, h * 0.48); x.font = `700 ${h * 0.2}px "Noto Sans TC",sans-serif`; x.fillText(t2, w / 2, h * 0.82); })),
    sticker: (day) => once(TX, 'stk' + day, () => cvs(128, 64, (x, w, h) => { x.fillStyle = '#fffdf2'; x.fillRect(0, 0, w, h); x.fillStyle = '#d23a2c'; x.fillRect(0, 0, w, 14); x.fillStyle = '#fff'; x.font = '700 11px sans-serif'; x.textAlign = 'center'; x.fillText('進貨日 先進先出', w / 2, 11); x.fillStyle = '#222'; x.font = '900 26px sans-serif'; x.fillText(day, w / 2, 46); x.font = '600 10px sans-serif'; x.fillText('驗收：掌杓人', w / 2, 60); })),
    film: () => once(TX, 'film', () => cvs(128, 128, (x, w, h) => { x.fillStyle = '#888'; x.fillRect(0, 0, w, h); const r = rng('film'); for (let i = 0; i < 40; i++) { x.strokeStyle = `rgba(255,255,255,${0.2 + r() * 0.5})`; x.lineWidth = 1 + r() * 2; x.beginPath(); const a = r() * w, b = r() * h; x.moveTo(a, b); x.bezierCurveTo(a + 20, b - 10, a + 30, b + 15, a + 50 * r(), b + 30 * r()); x.stroke(); } }, false)),
    ribs: () => once(TX, 'ribs', () => cvs(256, 128, (x, w, h) => { x.fillStyle = '#c4675c'; x.fillRect(0, 0, w, h); const r = rng('rib'); for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(250,235,225,${0.3 + r() * 0.4})`; x.beginPath(); x.ellipse(r() * w, r() * h, 6 + r() * 14, 3 + r() * 6, r() * 3, 0, 6.3); x.fill(); }
      for (let i = 0; i < 6; i++) { x.fillStyle = '#f0e6d8'; x.beginPath(); x.ellipse(20 + i * 42, h * 0.5, 7, 10, 0, 0, 6.3); x.fill(); x.fillStyle = '#c9a07c'; x.beginPath(); x.arc(20 + i * 42, h * 0.5, 3, 0, 6.3); x.fill(); } })),
    thigh: () => once(TX, 'thigh', () => cvs(256, 128, (x, w, h) => { x.fillStyle = '#e9b99a'; x.fillRect(0, 0, w, h); const r = rng('th'); for (let i = 0; i < 300; i++) { x.fillStyle = `rgba(${210 + r() * 40},${150 + r() * 50},${120 + r() * 40},${r() * 0.5})`; x.fillRect(r() * w, r() * h, 2, 2); }
      for (let i = 0; i < 8; i++) { x.fillStyle = 'rgba(205,110,100,.35)'; x.beginPath(); x.ellipse(r() * w, r() * h, 20, 8, r() * 3, 0, 6.3); x.fill(); } x.fillStyle = 'rgba(255,248,220,.5)'; for (let i = 0; i < 6; i++) x.fillRect(r() * w, r() * h, 18, 3); })),
    tray: () => once(TX, 'tray', () => cvs(128, 128, (x, w, h) => { x.fillStyle = '#b9b3a6'; x.fillRect(0, 0, w, h); const r = rng('tray'); for (let i = 0; i < 1200; i++) { x.fillStyle = `rgba(${90 + r() * 60},${90 + r() * 60},${80 + r() * 50},${r() * 0.35})`; x.fillRect(r() * w, r() * h, 2, 1); } })),
  };

  /* ---------- 食材（回傳 parts：[{ geo, mat, m }]，每顆的局部座標原點在底部中心） ---------- */
  const MODELS = {
    高麗菜() { return once(G, 'cabbage', () => {
      const core = displace(new T.SphereGeometry(0.085, 24, 16), (v, i) => { const n = 1 + 0.04 * Math.sin(v.x * 70 + v.z * 40) + 0.03 * Math.sin(v.y * 90); v.multiplyScalar(n); v.y *= 0.84; });
      const inner = std({ map: tx.cabbage(), roughness: 0.55, color: 0xf4f8e2 });
      const outer = std({ color: 0x8ebd5e, roughness: 0.6, side: T.DoubleSide, map: tx.cabbage() });
      const parts = [{ geo: core, mat: inner, m: M4(0, 0.072, 0) }];
      for (let k = 0; k < 4; k++) { const sh = displace(new T.SphereGeometry(0.092 + k * 0.004, 18, 10, 0, 1.9, 0.5 + k * 0.08, 1.9), (v) => { v.multiplyScalar(1 + 0.05 * Math.sin(v.x * 50 + k)); v.y *= 0.86; }); parts.push({ geo: sh, mat: outer, m: M4(0, 0.07, 0, 0.12 * (k % 2 ? 1 : -1), k * 1.65, 0.1) }); }
      parts.push({ geo: new T.CylinderGeometry(0.018, 0.022, 0.012, 10), mat: std({ color: 0xe8edc8, roughness: 0.8 }), m: M4(0, 0.005, 0) });   // 切口
      return parts; }); },
    番茄() { return once(G, 'tomato', () => {
      const body = displace(new T.SphereGeometry(0.042, 24, 16), (v) => { const a = Math.atan2(v.z, v.x), up = Math.max(0, v.y / 0.042); v.x *= 1 + 0.06 * Math.cos(a * 5) * up; v.z *= 1 + 0.06 * Math.cos(a * 5) * up; v.y *= 0.8; });
      const calyx = (() => { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, r = i % 2 ? 0.006 : 0.026; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } return new T.ShapeGeometry(s); })();
      return [{ geo: body, mat: phys({ color: 0xc92a18, roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.2 }), m: M4(0, 0.034, 0) },
        { geo: calyx, mat: std({ color: 0x4d7a2c, side: T.DoubleSide }), m: M4(0, 0.068, 0, -Math.PI / 2) },
        { geo: new T.CylinderGeometry(0.003, 0.004, 0.012, 6), mat: std({ color: 0x5a7a30 }), m: M4(0, 0.074, 0) }]; }); },
    白蘿蔔() { return once(G, 'radish', () => {
      const g = lathe([[0, 0], [0.012, 0.02], [0.026, 0.12], [0.034, 0.26], [0.035, 0.34], [0.028, 0.37], [0, 0.375]], 18);
      displace(g, (v) => { v.x *= 1 + 0.03 * Math.sin(v.y * 120); v.z *= 1 + 0.03 * Math.sin(v.y * 120); });
      return [{ geo: g, mat: std({ color: 0xf4f2ea, roughness: 0.45 }), m: M4(0.19, 0.035, 0, 0, 0, Math.PI / 2) },
        { geo: lathe([[0.032, 0], [0.02, 0.02], [0.012, 0.03], [0, 0.03]], 12), mat: std({ color: 0xc8dca0, roughness: 0.6 }), m: M4(-0.185, 0.035, 0, 0, 0, Math.PI / 2) },   // 上端偏綠
        { geo: new T.CylinderGeometry(0.008, 0.012, 0.04, 8), mat: std({ color: 0x6f9a40 }), m: M4(-0.205, 0.035, 0, 0, 0, Math.PI / 2) },
        { geo: new T.CylinderGeometry(0.0008, 0.002, 0.06, 4), mat: std({ color: 0xd8cfb8 }), m: M4(0.22, 0.035, 0, 0, 0, Math.PI / 2) }]; }); },
    南瓜() { return once(G, 'pumpkin', () => {
      const b = displace(new T.SphereGeometry(0.085, 32, 18), (v) => { const a = Math.atan2(v.z, v.x); const k = 1 + 0.07 * Math.abs(Math.cos(a * 5)) - 0.05; v.x *= k; v.z *= k; v.y *= 0.72; if (Math.abs(v.y) > 0.055) { v.x *= 0.92; v.z *= 0.92; } });
      return [{ geo: b, mat: std({ map: tx.pumpkin(), roughness: 0.5 }), m: M4(0, 0.062, 0) },
        { geo: new T.CylinderGeometry(0.008, 0.014, 0.03, 7), mat: std({ color: 0x8a7a50, roughness: 0.9 }), m: M4(0, 0.13, 0, 0.2) },
        { geo: new T.CylinderGeometry(0.02, 0.02, 0.004, 10), mat: std({ color: 0xd9b86a, roughness: 0.9 }), m: M4(0, 0.003, 0) }]; }); },
    苦瓜() { return once(G, 'bitter', () => {
      const g = lathe([[0, 0], [0.02, 0.02], [0.034, 0.07], [0.036, 0.13], [0.03, 0.19], [0.014, 0.225], [0.004, 0.235], [0, 0.236]], 22);
      displace(g, (v) => { const a = Math.atan2(v.z, v.x), k = 1 + 0.08 * Math.max(0, Math.cos(a * 9)) + 0.04 * Math.sin(v.y * 160 + a * 3); v.x *= k; v.z *= k; });
      return [{ geo: g, mat: std({ color: 0xe6efd4, roughness: 0.42, bumpMap: tx.wart(), bumpScale: 2.2 }), m: M4(0.118, 0.034, 0, 0, 0, Math.PI / 2) },
        { geo: new T.CylinderGeometry(0.003, 0.005, 0.03, 6), mat: std({ color: 0x7a8a50 }), m: M4(-0.128, 0.034, 0, 0, 0, Math.PI / 2) }]; }); },
    絲瓜() { return once(G, 'loofah', () => {
      const g = lathe([[0, 0], [0.018, 0.015], [0.027, 0.06], [0.029, 0.2], [0.03, 0.28], [0.02, 0.31], [0, 0.315]], 20);
      displace(g, (v) => { const a = Math.atan2(v.z, v.x), k = 1 - 0.06 * Math.pow(Math.abs(Math.cos(a * 5)), 6); v.x *= k; v.z *= k; });
      return [{ geo: g, mat: std({ map: tx.loofah(), roughness: 0.55 }), m: M4(0.157, 0.029, 0, 0, 0, Math.PI / 2) },
        { geo: new T.SphereGeometry(0.006, 8, 6), mat: std({ color: 0x9a8a4a }), m: M4(0.315, 0.029, 0) },
        { geo: new T.CylinderGeometry(0.004, 0.006, 0.035, 6), mat: std({ color: 0x5f7a38 }), m: M4(-0.015, 0.029, 0, 0, 0, Math.PI / 2) }]; }); },
    洋蔥() { return once(G, 'onion', () => [
      { geo: displace(lathe([[0, 0], [0.012, 0.004], [0.036, 0.022], [0.042, 0.045], [0.034, 0.066], [0.012, 0.082], [0.006, 0.096], [0, 0.098]], 20), (v) => { v.x *= 1 + 0.03 * Math.sin(v.y * 90); }), mat: std({ map: tx.onion(), roughness: 0.62 }), m: M4() },
      { geo: new T.CylinderGeometry(0.009, 0.0005, 0.012, 8), mat: std({ color: 0xd8c4a0, roughness: 0.9 }), m: M4(0, -0.002, 0) }]); },
    蒜() { return once(G, 'garlic', () => {
      const g = displace(lathe([[0, 0], [0.016, 0.004], [0.027, 0.018], [0.026, 0.034], [0.012, 0.05], [0.004, 0.06], [0, 0.062]], 24), (v) => { const a = Math.atan2(v.z, v.x), k = 1 + 0.08 * Math.abs(Math.cos(a * 4)); v.x *= k; v.z *= k; });
      return [{ geo: g, mat: std({ color: 0xf2ebe4, roughness: 0.5 }), m: M4() },
        { geo: new T.CylinderGeometry(0.012, 0.012, 0.004, 10), mat: std({ color: 0xc6b08a, roughness: 0.95 }), m: M4(0, 0.001, 0) },
        { geo: new T.SphereGeometry(0.02, 10, 6, 0, 6.3, 0.6, 1.2), mat: std({ color: 0xc9a0b8, roughness: 0.6, transparent: true, opacity: 0.35, side: T.DoubleSide }), m: M4(0, 0.026, 0) }]; }); },
    薑() { return once(G, 'ginger', () => { const g = displace(new T.SphereGeometry(0.022, 14, 10), (v) => { v.multiplyScalar(1 + 0.14 * Math.sin(v.x * 160 + v.z * 90) * Math.cos(v.y * 120)); v.x *= 1.5; v.y *= 0.7; });
      const m = std({ color: 0xe0bd82, roughness: 0.75, bumpMap: tx.wart(), bumpScale: 0.6 }), tip = std({ color: 0xe8b0a0, roughness: 0.6 });   // 嫩薑的粉紅芽點
      const parts = [[0, 0, 0, 0, 1], [0.04, 0.004, 0.02, 0.7, 0.8], [-0.035, 0.002, 0.018, -0.5, 0.75], [0.02, 0.003, -0.03, 1.4, 0.7], [-0.02, 0.004, -0.028, -1.2, 0.65], [0.065, 0.006, 0.0, 0.2, 0.55]].map(([x, y, z, ry, sc]) => ({ geo: g, mat: m, m: M4(x, 0.015 + y, z, 0, ry, 0, sc) }));
      parts.push({ geo: new T.SphereGeometry(0.006, 8, 6), mat: tip, m: M4(0.09, 0.02, 0.0) }, { geo: new T.SphereGeometry(0.006, 8, 6), mat: tip, m: M4(0.035, 0.02, -0.048) });
      return parts; }); },
    老薑() { return once(G, 'oldginger', () => MODELS.薑().map(p => ({ geo: p.geo, mat: once(MT, 'oldg', () => std({ color: 0xa87c48, roughness: 0.88, bumpMap: tx.wart(), bumpScale: 1.0 })), m: p.m }))); },
    青蔥() { return once(G, 'scallion', () => {
      const parts = [], white = std({ color: 0xf3f2e6, roughness: 0.5 }), green = std({ color: 0x3f8a2c, roughness: 0.55 }), root = std({ color: 0xd8ccae, roughness: 0.95 });
      const wg = new T.CylinderGeometry(0.006, 0.007, 0.14, 8), gg = new T.CylinderGeometry(0.003, 0.0055, 0.3, 6), rg = new T.ConeGeometry(0.008, 0.015, 6);
      for (let i = 0; i < 14; i++) { const z = (i % 5 - 2) * 0.011, y = 0.008 + Math.floor(i / 5) * 0.011, sp = (i * 37 % 11 - 5) * 0.004;
        parts.push({ geo: wg, mat: white, m: M4(-0.15, y, z, 0, 0, Math.PI / 2) }, { geo: gg, mat: green, m: M4(0.07, y, z + sp, sp * 2, 0, Math.PI / 2) }, { geo: rg, mat: root, m: M4(-0.226, y, z, 0, 0, Math.PI / 2) }); }
      parts.push({ geo: new T.TorusGeometry(0.03, 0.004, 6, 16), mat: std({ color: 0xd8352a }), m: M4(-0.12, 0.018, 0, 0, Math.PI / 2, 0, 1, 0.6, 1) });
      return parts; }); },
    空心菜() { return once(G, 'kongxin', () => {
      const parts = [], stem = std({ color: 0x9cc46a, roughness: 0.5 }), lf = std({ map: tx.arrow(), alphaTest: 0.5, side: T.DoubleSide, roughness: 0.6 });
      const sg = new T.CylinderGeometry(0.004, 0.005, 0.32, 6), lg = new T.PlaneGeometry(0.05, 0.1);
      for (let i = 0; i < 12; i++) { const z = (i % 4 - 1.5) * 0.012, y = 0.01 + Math.floor(i / 4) * 0.01, a = (i * 53 % 13 - 6) * 0.05;
        parts.push({ geo: sg, mat: stem, m: M4(0, y, z, a, 0, Math.PI / 2) }); if (i % 2 === 0) parts.push({ geo: lg, mat: lf, m: M4(0.17 + (i % 3) * 0.02, y + 0.012, z + a * 0.1, -Math.PI / 2 + 0.3, 0, -Math.PI / 2 + a) }); }
      parts.push({ geo: new T.TorusGeometry(0.026, 0.004, 6, 14), mat: std({ color: 0xd8352a }), m: M4(-0.05, 0.02, 0, 0, Math.PI / 2, 0, 1, 0.65, 1) });
      return parts; }); },
    菠菜() { return once(G, 'spinach', () => {
      const parts = [], root = std({ color: 0xc23b5a, roughness: 0.6 }), stem = std({ color: 0x7fae52, roughness: 0.55 }), lf = std({ map: tx.leaf(), alphaTest: 0.5, side: T.DoubleSide, roughness: 0.5, color: 0xa0c890 });
      parts.push({ geo: new T.ConeGeometry(0.018, 0.04, 8), mat: root, m: M4(-0.15, 0.02, 0, 0, 0, Math.PI / 2) });
      for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.12, y = 0.015 + (i % 3) * 0.012;
        parts.push({ geo: new T.CylinderGeometry(0.003, 0.004, 0.12, 5), mat: stem, m: M4(-0.08, y, a * 0.05, a, 0, Math.PI / 2) }, { geo: new T.PlaneGeometry(0.07, 0.15), mat: lf, m: M4(0.04, y + 0.01, a * 0.18, -Math.PI / 2 + 0.15, 0, -Math.PI / 2 + a) }); }
      return parts; }); },
    雞蛋() { return eggTray(0xe8cba4, 'egg'); },
    鹹蛋() { return eggTray(0xe3e8de, 'salted'); },
    嫩豆腐() { return once(G, 'tofu', () => [
      { geo: new T.BoxGeometry(0.12, 0.045, 0.1), mat: phys({ color: 0xffffff, roughness: 0.15, transmission: 0.6, transparent: true, opacity: 0.45, thickness: 0.002 }), m: M4(0, 0.0225, 0) },
      { geo: new T.BoxGeometry(0.11, 0.04, 0.09), mat: std({ color: 0xfbf8ee, roughness: 0.35 }), m: M4(0, 0.021, 0) },
      { geo: new T.PlaneGeometry(0.118, 0.098), mat: std({ map: tx.label('嫩豆腐', '冷藏 0–7°C・300g', '#ffffff', '#1d4f8a'), transparent: true, opacity: 0.92 }), m: M4(0, 0.0455, 0, -Math.PI / 2) }]); },
    去骨雞腿() { return vacPack(tx.thigh(), '去骨雞腿 2kg', 'thigh'); },
    排骨() { return vacPack(tx.ribs(), '豬小排 2kg', 'ribs'); },
    蛤蜊() { return once(G, 'clam', () => { const g = displace(new T.SphereGeometry(0.018, 14, 10), (v) => { v.y *= 0.42; v.z *= 0.78; if (v.y > 0) v.y *= 1.1; });
      return [{ geo: g, mat: std({ map: tx.clam(), roughness: 0.38 }), m: M4(0, 0.008, 0) }]; }); },
    白米() { return once(G, 'rice', () => [{ geo: displace(new T.BoxGeometry(0.62, 0.2, 0.42, 8, 4, 6), (v) => { const r = Math.hypot(v.x / 0.31, v.z / 0.21); v.y *= 1 - 0.25 * Math.pow(Math.max(Math.abs(v.x) / 0.31, Math.abs(v.z) / 0.21), 4); v.y += 0.1; void r; }), mat: std({ map: tx.sack('台灣白米', '禾田米糧・25 公斤'), roughness: 0.92 }), m: M4() }]); },
    油() { return once(G, 'oil', () => [
      { geo: new T.BoxGeometry(0.24, 0.34, 0.24), mat: [std({ color: 0xc8ccd0, metalness: 0.85, roughness: 0.3 }), std({ color: 0xc8ccd0, metalness: 0.85, roughness: 0.3 }), std({ color: 0xc8ccd0, metalness: 0.85, roughness: 0.3 }), std({ color: 0xc8ccd0, metalness: 0.85, roughness: 0.3 }), std({ map: tx.label('大豆沙拉油', '18 公升・食品級', '#f4c21a', '#7a1a14'), metalness: 0.3, roughness: 0.35 }), std({ map: tx.label('大豆沙拉油', '18 公升・食品級', '#f4c21a', '#7a1a14'), metalness: 0.3, roughness: 0.35 })], m: M4(0, 0.17, 0) },
      { geo: new T.CylinderGeometry(0.022, 0.022, 0.025, 12), mat: std({ color: 0xd23a2c, roughness: 0.4 }), m: M4(0.06, 0.352, 0.06) },
      { geo: new T.TorusGeometry(0.05, 0.005, 6, 16, Math.PI), mat: std({ color: 0x9aa0a6, metalness: 0.9, roughness: 0.3 }), m: M4(0, 0.342, 0) }]); },
    米酒() { return bottle(0xd8e4e0, 0.6, '米酒', '0.6L', '#ffffff', '#c8202a', 0.035, 0.22, 'rw'); },
    黑麻油() { return bottle(0x3a1c0a, 0.9, '純黑麻油', '3L', '#f2c24a', '#4a1a0a', 0.06, 0.26, 'so'); },
    番茄醬() { return bottle(0xc8241a, 0.35, '番茄醬', '3.3kg', '#ffffff', '#c8241a', 0.065, 0.28, 'kc', true); },
    味噌() { return once(G, 'miso', () => [{ geo: new T.CylinderGeometry(0.07, 0.065, 0.1, 20), mat: std({ map: tx.label('白味噌', '1kg', '#f4ead4', '#7a3a14', 256, 96), roughness: 0.45 }), m: M4(0, 0.05, 0) }, { geo: new T.CylinderGeometry(0.073, 0.073, 0.015, 20), mat: std({ color: 0xd9622b, roughness: 0.4 }), m: M4(0, 0.105, 0) }]); },
    糖() { return bag('二號砂糖', '3 公斤', '#f6e3b4', '#7a4a14', 'sugar', 0.3, 0.08, 0.2); },
    鹽() { return bag('精鹽', '1 公斤', '#ffffff', '#1d4f8a', 'salt', 0.18, 0.05, 0.12); },
    柴魚片() { return bag('柴魚片', '500g', '#f2e8d4', '#5a3414', 'katsuo', 0.26, 0.06, 0.18); },
    麵線() { return once(G, 'misua', () => { const parts = [], nm = std({ color: 0xf4ecd8, roughness: 0.6 }), paper = std({ color: 0xc8202a, roughness: 0.6 });
      for (let i = 0; i < 4; i++) { const z = (i - 1.5) * 0.045; parts.push({ geo: new T.CylinderGeometry(0.018, 0.018, 0.28, 12), mat: nm, m: M4(0, 0.02, z, 0, 0, Math.PI / 2) }, { geo: new T.CylinderGeometry(0.0195, 0.0195, 0.08, 12), mat: paper, m: M4(0, 0.02, z, 0, 0, Math.PI / 2) }); }
      return parts; }); },
    冰寶() { return once(G, 'ice', () => [{ geo: displace(new T.BoxGeometry(0.16, 0.025, 0.11, 4, 1, 3), (v) => { v.y *= 1 - 0.4 * (Math.abs(v.x) / 0.08) ** 2; }), mat: phys({ color: 0x4aa8e8, roughness: 0.2, clearcoat: 1 }), m: M4(0, 0.0125, 0) }]); },
  };
  function eggTray(col, k) { return once(G, 'tray' + k, () => {
    const parts = [], egg = new T.SphereGeometry(0.0215, 14, 10); egg.scale(1, 1.32, 1); egg.translate(0, 0.02, 0);
    const em = std({ color: col, roughness: 0.55 }), tm = std({ map: tx.tray(), roughness: 0.95 });
    parts.push({ geo: new T.BoxGeometry(0.3, 0.012, 0.3), mat: tm, m: M4(0, 0.006, 0) });
    const cup = new T.CylinderGeometry(0.023, 0.018, 0.024, 10, 1, true); const cm = std({ map: tx.tray(), roughness: 0.95, side: T.DoubleSide });
    for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) { const x = -0.125 + i * 0.05, z = -0.1 + j * 0.05; parts.push({ geo: cup, mat: cm, m: M4(x, 0.018, z) }); parts.push({ geo: egg, mat: em, m: M4(x, 0.012, z, 0.15 * ((i + j) % 3 - 1), (i * 7 + j) * 0.7, 0) }); }
    if (k === 'salted') parts.push({ geo: new T.PlaneGeometry(0.06, 0.03), mat: std({ map: tx.label('鹹', '鴨蛋', '#d8202a', '#ffffff', 64, 32), transparent: true }), m: M4(-0.125, 0.07, -0.1, -Math.PI / 2) });
    return parts; }); }
  function vacPack(map, name, k) { return once(G, 'vac' + k, () => {
    const meat = displace(new T.BoxGeometry(0.26, 0.05, 0.18, 10, 2, 8), (v) => { v.y *= 1 - 0.5 * Math.pow(Math.max(Math.abs(v.x) / 0.13, Math.abs(v.z) / 0.09), 3); v.y += 0.025; v.x += 0.006 * Math.sin(v.z * 60); });
    const film = meat.clone(); film.scale(1.04, 1.12, 1.06);
    return [{ geo: meat, mat: std({ map, roughness: 0.45 }), m: M4() },
      { geo: film, mat: phys({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.22, clearcoat: 1, clearcoatRoughness: 0.02, bumpMap: tx.film(), bumpScale: 0.6 }), m: M4() },
      { geo: new T.PlaneGeometry(0.1, 0.06), mat: std({ map: tx.label(name.split(' ')[0], name.split(' ')[1] + '・0–7°C', '#ffffff', '#b2262c', 160, 96), roughness: 0.5 }), m: M4(0.04, 0.056, 0.02, -Math.PI / 2) }]; }); }
  function bottle(col, op, t1, t2, bg, fg, r, h, k, plastic) { return once(G, 'bt' + k, () => {
    const g = lathe([[0, 0], [r, 0.004], [r, h * 0.62], [r * 0.92, h * 0.72], [r * 0.4, h * 0.86], [r * 0.32, h * 0.97], [0, h]], 20);
    return [{ geo: g, mat: plastic ? std({ color: col, roughness: 0.3 }) : phys({ color: col, roughness: 0.06, transmission: op < 0.8 ? 0.7 : 0, transparent: true, opacity: op < 0.8 ? 0.7 : 0.95, thickness: 0.01, clearcoat: 1 }), m: M4() },
      { geo: new T.CylinderGeometry(r * 1.005, r * 1.005, h * 0.3, 20, 1, true), mat: std({ map: tx.label(t1, t2, bg, fg, 256, 128), roughness: 0.5 }), m: M4(0, h * 0.35, 0) },
      { geo: new T.CylinderGeometry(r * 0.34, r * 0.34, h * 0.05, 12), mat: std({ color: plastic ? 0xf2f2ee : 0xd8a020, metalness: plastic ? 0 : 0.7, roughness: 0.3 }), m: M4(0, h * 1.01, 0) }]; }); }
  function bag(t1, t2, bg, fg, k, w, h, d) { return once(G, 'bag' + k, () => [{ geo: displace(new T.BoxGeometry(w, h, d, 8, 3, 6), (v) => { v.y *= 1 - 0.35 * Math.pow(Math.max(Math.abs(v.x) / (w / 2), Math.abs(v.z) / (d / 2)), 3); v.y += h / 2; }),
    mat: std({ map: tx.label(t1, t2, bg, fg), roughness: 0.6 }), m: M4() }]); }

  /* ---------- 擺放：一箱放幾顆、怎麼排（局部座標，箱底中心＝0） ---------- */
  function grid(nx, nz, sx, sz, y = 0, jitter = 0, seed = 'g', rotY = true) {
    const r = rng(seed), out = [];
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) out.push(M4((i - (nx - 1) / 2) * sx + (r() - 0.5) * jitter, y, (j - (nz - 1) / 2) * sz + (r() - 0.5) * jitter, (r() - 0.5) * 0.25, rotY ? r() * 6.28 : (r() - 0.5) * 0.2, (r() - 0.5) * 0.25));
    return out;
  }
  const FILL = {   // 容器裡露出來那一層（底下幾層看不到就不畫）
    高麗菜: s => grid(3, 2, 0.17, 0.16, 0.0, 0.02, s).concat(grid(1, 1, 0.1, 0.1, 0.11, 0.04, s + 't')),
    番茄: s => grid(5, 3, 0.088, 0.095, 0.02, 0.01, s).concat(grid(4, 2, 0.088, 0.09, 0.075, 0.02, s + 't')),
    白蘿蔔: s => grid(1, 4, 0.1, 0.075, 0.0, 0.01, s, false).concat(grid(1, 3, 0.1, 0.075, 0.068, 0.02, s + 't', false)),
    南瓜: s => grid(2, 2, 0.2, 0.15, 0.0, 0.02, s),
    苦瓜: s => grid(2, 4, 0.24, 0.075, 0.0, 0.01, s, false).concat(grid(1, 3, 0.24, 0.075, 0.068, 0.03, s + 't', false)),
    絲瓜: s => grid(1, 5, 0.1, 0.064, 0.0, 0.01, s, false).concat(grid(1, 4, 0.1, 0.064, 0.058, 0.02, s + 't', false)),
    洋蔥: s => grid(5, 3, 0.095, 0.1, 0.0, 0.02, s).concat(grid(3, 2, 0.095, 0.1, 0.08, 0.03, s + 't')),
    蒜: s => grid(6, 4, 0.075, 0.075, 0.0, 0.02, s),
    薑: s => grid(4, 3, 0.11, 0.1, 0.0, 0.02, s), 老薑: s => grid(4, 3, 0.11, 0.1, 0.0, 0.02, s),
    青蔥: s => grid(1, 4, 0.1, 0.075, 0.0, 0.01, s, false),
    空心菜: s => grid(1, 4, 0.1, 0.075, 0.0, 0.01, s, false).concat(grid(1, 2, 0.1, 0.08, 0.03, 0.02, s + 't', false)),
    菠菜: s => grid(1, 4, 0.1, 0.075, 0.0, 0.01, s, false).concat(grid(1, 2, 0.1, 0.08, 0.035, 0.02, s + 't', false)),
    雞蛋: s => [M4(0, 0, 0), M4(0, 0.05, 0, 0, 0.02)], 鹹蛋: s => [M4(0, 0, 0)],
    嫩豆腐: s => grid(4, 3, 0.125, 0.105, 0.0, 0.003, s, false).concat(grid(4, 3, 0.125, 0.105, 0.047, 0.003, s + 't', false)),
    去骨雞腿: s => grid(1, 2, 0.1, 0.19, 0.0, 0.01, s, false).concat(grid(1, 1, 0.1, 0.1, 0.06, 0.03, s + 't', false)),
    排骨: s => grid(1, 2, 0.1, 0.19, 0.0, 0.01, s, false).concat(grid(1, 1, 0.1, 0.1, 0.06, 0.03, s + 't', false)),
    蛤蜊: s => { const r = rng(s), out = []; for (let i = 0; i < 70; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 0.15; out.push(M4(Math.cos(a) * d * 1.3, 0.03 + r() * 0.05 * (1 - d / 0.16), Math.sin(a) * d * 0.8, (r() - 0.5) * 1.2, r() * 6.28, (r() - 0.5) * 1.2)); } return out; },
    米酒: s => grid(4, 3, 0.075, 0.075, 0, 0, s, false), 黑麻油: s => grid(2, 2, 0.13, 0.13, 0, 0, s, false), 番茄醬: s => grid(2, 2, 0.14, 0.14, 0, 0, s, false),
    味噌: s => grid(3, 2, 0.15, 0.15, 0, 0, s, false), 麵線: s => grid(1, 2, 0.1, 0.17, 0, 0.01, s, false).concat(grid(1, 2, 0.1, 0.17, 0.04, 0.01, s + 't', false)),
    糖: s => [M4(0, 0, 0, 0, 0.05)], 鹽: s => grid(2, 2, 0.2, 0.14, 0, 0.01, s, false), 柴魚片: s => [M4(0, 0, 0, 0, 0.1)],
    白米: s => [M4()], 油: s => [M4()], 冰寶: s => [M4(-0.1, 0, 0.12, 0, 0.1), M4(0.12, 0, -0.12, 0, -0.2)],
  };
  // 用 InstancedMesh 把一組 parts 依 placements 畫出來
  function instance(parts, places, parent, shadow) {
    parts.forEach(p => { const im = new T.InstancedMesh(p.geo, p.mat, places.length), m = new T.Matrix4();
      places.forEach((pl, i) => { m.multiplyMatrices(pl, p.m); im.setMatrixAt(i, m); });
      im.castShadow = !!shadow; im.receiveShadow = true; im.userData.keep = true; im.frustumCulled = false; parent.add(im); });
  }

  /* ---------- 容器 ---------- */
  const CRATE_COL = { 綠: 0x2f8a4a, 藍: 0x2a62b8, 黃: 0xe8b21a, 紅: 0xc23a2a, 灰: 0x707a80 };
  function crate(col, h = 0.26) {   // 鏤空塑膠菜籃（外 0.56×0.37，內高 h）
    const g = new T.Group(), L = 0.56, W = 0.37;
    const m = once(MT, 'crate' + col + h, () => std({ color: CRATE_COL[col] || col, roughness: 0.55, alphaMap: tx.holes(), alphaTest: 0.5, side: T.DoubleSide }));
    const rim = once(MT, 'rim' + col, () => std({ color: new T.Color(CRATE_COL[col] || col).multiplyScalar(0.85), roughness: 0.5 }));
    const side = (w, x, z, ry) => { const p = new T.Mesh(once(G, 'cs' + w + h, () => new T.PlaneGeometry(w, h)), m); p.position.set(x, h / 2 + 0.01, z); p.rotation.y = ry; p.castShadow = true; g.add(p); };
    side(L, 0, W / 2, 0); side(L, 0, -W / 2, 0); side(W, L / 2, 0, Math.PI / 2); side(W, -L / 2, 0, Math.PI / 2);
    const b = new T.Mesh(once(G, 'cb', () => new T.BoxGeometry(L, 0.015, W)), rim); b.position.y = 0.008; b.receiveShadow = true; g.add(b);
    [[L, 0.025, 0.02, 0, W / 2], [L, 0.025, 0.02, 0, -W / 2], [0.02, 0.025, W, L / 2, 0], [0.02, 0.025, W, -L / 2, 0]].forEach(([a, bb, c, x, z]) => { const r = new T.Mesh(once(G, 'cr' + a + c, () => new T.BoxGeometry(a, bb, c)), rim); r.position.set(x, h + 0.012, z); g.add(r); });
    [-1, 1].forEach(s => { const hd = new T.Mesh(once(G, 'chd', () => new T.BoxGeometry(0.012, 0.03, 0.11)), once(MT, 'hole-dark', () => std({ color: 0x111111 }))); hd.position.set(s * (L / 2 + 0.003), h - 0.03, 0); g.add(hd); });   // 提把孔
    g.userData.dims = { L, W, H: h + 0.025 }; return g;
  }
  function carton(brand, sub, h = 0.24, open = true) {   // 牛皮紙箱：印字、封箱膠帶；開口的上面翻起四片蓋
    const g = new T.Group(), L = 0.5, W = 0.34, km = once(MT, 'kraft' + brand + sub, () => std({ map: tx.kraft(brand, sub), roughness: 0.92 })), plain = once(MT, 'kraftp', () => std({ color: 0xc49a64, roughness: 0.92, side: T.DoubleSide }));
    if (open) { [[L, W / 2, 0], [L, -W / 2, 0], [W, L / 2, Math.PI / 2], [W, -L / 2, Math.PI / 2]].forEach(([w, o, ry], i) => { const p = new T.Mesh(once(G, 'kp' + w + h, () => new T.PlaneGeometry(w, h)), i < 2 ? km : plain); p.rotation.y = ry; p.position.set(ry ? o : 0, h / 2, ry ? 0 : o); p.castShadow = true; g.add(p);
        const f = new T.Mesh(once(G, 'kf' + w, () => new T.PlaneGeometry(w, i < 2 ? W / 2 : 0.14)), plain); f.rotation.y = ry; f.position.set(ry ? o * 1.18 : 0, h + 0.05, ry ? 0 : o * 1.18); f.rotateX(i % 2 ? 0.9 : -0.9); g.add(f); });
      const bt = new T.Mesh(once(G, 'kb', () => new T.BoxGeometry(L, 0.01, W)), plain); bt.position.y = 0.005; g.add(bt); }
    else { const bx = new T.Mesh(once(G, 'kbox' + h, () => new T.BoxGeometry(L, h, W)), [plain, plain, plain, plain, km, km]); bx.position.y = h / 2; bx.castShadow = true; g.add(bx);
      const tp = new T.Mesh(once(G, 'ktp', () => new T.BoxGeometry(L + 0.004, 0.003, 0.06)), once(MT, 'tape', () => std({ map: tx.tape(), roughness: 0.3, transparent: true }))); tp.position.y = h + 0.002; g.add(tp); }
    g.userData.dims = { L, W, H: h }; return g;
  }
  function foamBox(h = 0.24) {   // 保麗龍箱（蓋子斜放在旁邊）＋冰寶
    const g = new T.Group(), L = 0.56, W = 0.38, t = 0.03, fm = once(MT, 'foam', () => std({ map: tx.foam(), roughness: 0.95 }));
    [[L, h, t, 0, W / 2 - t / 2], [L, h, t, 0, -W / 2 + t / 2], [t, h, W, L / 2 - t / 2, 0], [t, h, W, -L / 2 + t / 2, 0], [L, t, W, 0, 0]].forEach(([a, b, c, x, z], i) => { const m = new T.Mesh(once(G, 'fb' + a + b + c, () => new T.BoxGeometry(a, b, c)), fm); m.position.set(x, i === 4 ? t / 2 : b / 2, z); m.castShadow = true; g.add(m); });
    g.userData.dims = { L, W, H: h, inner: t }; return g;
  }
  function meshBag(col) {   // 紅色網袋（裝蛤蜊）
    return new T.Mesh(once(G, 'mbag', () => displace(new T.SphereGeometry(0.17, 16, 10), (v) => { v.y = Math.max(0, v.y) * 0.5 + 0.005; v.x *= 1.3; v.z *= 0.8; })), once(MT, 'mbag' + col, () => std({ color: col, roughness: 0.7, wireframe: true, transparent: true, opacity: 0.85 })));
  }

  /* 一個貨件：容器＋裡面的食材，回傳 Group（底部中心是原點） */
  const PACK = {
    高麗菜: ['crate', '綠'], 番茄: ['carton', '青果行', '牛番茄 10kg'], 白蘿蔔: ['crate', '藍'], 南瓜: ['crate', '黃'], 苦瓜: ['crate', '綠'], 絲瓜: ['crate', '藍'],
    洋蔥: ['crate', '紅'], 蒜: ['crate', '灰', 0.14], 薑: ['crate', '黃', 0.14], 老薑: ['crate', '黃', 0.14], 青蔥: ['crate', '綠', 0.14], 空心菜: ['crate', '藍', 0.16], 菠菜: ['crate', '綠', 0.16],
    雞蛋: ['carton', '晨光豆蛋', '洗選蛋 30 粒×2', 0.12], 鹹蛋: ['carton', '晨光豆蛋', '鹹鴨蛋 30 粒', 0.1], 嫩豆腐: ['crate', '藍', 0.12],
    去骨雞腿: ['foam'], 排骨: ['foam'], 蛤蜊: ['foam'],
    白米: ['none'], 油: ['none'], 米酒: ['carton', '米酒', '0.6L×12', 0.24], 黑麻油: ['carton', '麻油行', '3L×4', 0.28], 番茄醬: ['carton', '番茄醬', '3.3kg×4', 0.3],
    味噌: ['carton', '味噌', '1kg×6', 0.12], 糖: ['none'], 鹽: ['carton', '精鹽', '1kg×4', 0.08], 柴魚片: ['none'], 麵線: ['carton', '手工麵線', '300g×8', 0.1],
  };
  function build(name, seed = name) {
    const spec = PACK[name] || ['crate', '灰'], g = new T.Group(); let c = null, y0 = 0.015;
    if (spec[0] === 'crate') { c = crate(spec[1], spec[2] || 0.26); y0 = 0.016 + Math.max(0, (spec[2] || 0.26) - 0.26) * 0; }
    else if (spec[0] === 'carton') { c = carton(spec[1], spec[2], spec[3] || 0.24, true); y0 = 0.01 + Math.max(0, (spec[3] || 0.24) - 0.14); }
    else if (spec[0] === 'foam') { c = foamBox(0.22); y0 = 0.03 + 0.08; instance(MODELS.冰寶(), FILL.冰寶(seed).map(m => new T.Matrix4().multiplyMatrices(new T.Matrix4().makeTranslation(0, 0.03, 0), m)), g); }
    if (c) g.add(c);
    if (spec[0] === 'crate') y0 = 0.016 + Math.max(0, (spec[2] || 0.26) - 0.2);   // 淺籃：東西就放在底上
    if (spec[0] === 'crate' && (spec[2] || 0.26) <= 0.16) y0 = 0.016;
    if (name === '蛤蜊') { const bagM = meshBag(0xd8352a); bagM.position.y = y0; g.add(bagM); }
    const places = (FILL[name] || (s => [M4()]))(seed).map(m => new T.Matrix4().multiplyMatrices(new T.Matrix4().makeTranslation(0, y0, 0), m));
    instance(MODELS[name] ? MODELS[name]() : [], places, g, spec[0] === 'none');
    if (spec[0] === 'crate' && (spec[2] || 0.26) > 0.2) {   // 深籃：底下塞滿的那幾層，用一塊同色的「堆」補起來，從籃子孔看得到
      const fillCol = { 高麗菜: 0xb8d48a, 白蘿蔔: 0xf0eee4, 南瓜: 0x2f4a2a, 苦瓜: 0xdfe8cc, 絲瓜: 0x3f5f2d, 洋蔥: 0xb07a40 }[name];
      if (fillCol) { const f = new T.Mesh(once(G, 'fill', () => new T.BoxGeometry(0.52, 1, 0.33)), once(MT, 'fill' + fillCol, () => std({ color: fillCol, roughness: 0.7 }))); f.scale.y = y0 - 0.02; f.position.y = 0.016 + (y0 - 0.02) / 2; g.add(f); }
    }
    g.userData.dims = c ? c.userData.dims : { L: 0.62, W: 0.42, H: 0.3 };
    g.traverse(o => { o.userData.keep = true; });
    return g;
  }
  function stickerMesh(day) { const m = new T.Mesh(once(G, 'stk', () => new T.PlaneGeometry(0.11, 0.055)), once(MT, 'stk' + day, () => std({ map: tx.sticker(day), roughness: 0.6 }))); m.userData.keep = true; return m; }

  window.KITCHEN_MODELS = { init(three) { T = three; }, build, stickerMesh, PACK, names: () => Object.keys(MODELS).filter(k => k !== '冰寶'), crate, carton, foamBox, std, phys, cvs, M4, hash, rng };
})();
