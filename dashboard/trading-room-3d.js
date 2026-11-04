/* 萬錨行・漂價廳（金融操盤研究室）3D 場景：本命世界「漂域」的契檯與漂價牌區
 * 配色＝黑、紫、象牙白＋黃銅；牆上的雲是霧。中央「霧圖桌」：個股＝漂島，研究候選插黃銅錨釘＝定錨。
 * Three.js r160（dashboard/vendor/three.min.js，file:// 可開）
 * 中央是「潮汐池」：池水的起伏跟著加權漲跌走，池上漂的星燈是成交金額前段的個股（紅漲綠跌）。
 * 背牆三面螢幕畫當日官方資料；左牆圓窗是「漂時鐘」，外圈走台股交易時段；天色依台灣時間變。
 */
(function () {
  const T = window.THREE, DATA = window.TRADING_ROOM;
  const host = document.getElementById('scene');
  if (!T || !host || !DATA) return;
  const TAU = Math.PI * 2;
  const UP = '#e5484d', DN = '#1f9d6b', PUR = '#7b5bc4', LAV = '#c9b6ef', INK = '#1d1a24', CREAM = '#fbf7ef';
  const lowPower = matchMedia('(max-width: 720px)').matches;
  const twHour = () => { const d = new Date(Date.now() + 8 * 3600e3); return d.getUTCHours() + d.getUTCMinutes() / 60; };

  /* ---------- 渲染器、相機 ---------- */
  const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, lowPower ? 1.5 : 2));
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  host.appendChild(renderer.domElement);
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-10, 10, 10, -10, 0.1, 300);
  const view = { yaw: 0.72, pitch: 0.6, zoom: lowPower ? 19 : 16.4, target: new T.Vector3(0.2, 1.9, -0.6) };
  function placeCamera() {
    const r = 60, { yaw, pitch, target } = view;
    camera.position.set(target.x + r * Math.cos(pitch) * Math.sin(yaw), target.y + r * Math.sin(pitch), target.z + r * Math.cos(pitch) * Math.cos(yaw));
    camera.lookAt(target);
    const a = host.clientWidth / Math.max(1, host.clientHeight), z = view.zoom;
    camera.left = -z * a / 2; camera.right = z * a / 2; camera.top = z / 2; camera.bottom = -z / 2; camera.updateProjectionMatrix();
  }
  function resize() { renderer.setSize(host.clientWidth, host.clientHeight); placeCamera(); }
  addEventListener('resize', resize);

  /* ---------- 材質與幾何 ---------- */
  const mats = new Map();
  const mat = (c, o = {}) => { const k = c + JSON.stringify(o); if (!mats.has(k)) mats.set(k, new T.MeshStandardMaterial({ color: c, roughness: o.r ?? 0.85, metalness: o.m ?? 0, emissive: o.e ?? 0, emissiveIntensity: o.ei ?? 1, transparent: o.op != null, opacity: o.op ?? 1 })); return mats.get(k); };
  const fuzzC = new Map();
  const fuzz = (c, sheen = 0xffffff) => { const k = c + '_' + sheen; if (!fuzzC.has(k)) fuzzC.set(k, new T.MeshPhysicalMaterial({ color: c, roughness: 1, sheen: 1, sheenRoughness: 0.45, sheenColor: new T.Color(sheen) })); return fuzzC.get(k); };
  const rbCache = new Map();
  function rbox(w, h, d, r = 0.08) {
    r = Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3);
    const ck = [w, h, d, r].map(v => v.toFixed(3)).join(); if (rbCache.has(ck)) return rbCache.get(ck);
    const g = new T.BoxGeometry(1, 1, 1, 4, 4, 4), p = g.attributes.position, n = g.attributes.normal;
    const inner = [w / 2 - r, h / 2 - r, d / 2 - r], v = new T.Vector3(), c = new T.Vector3();
    const map = (t, i) => { const a = Math.abs(t), s = Math.sign(t); return s * (a <= 0.25 ? a / 0.25 * inner[i] : inner[i] + (a - 0.25) / 0.25 * r); };
    for (let i = 0; i < p.count; i++) {
      v.set(map(p.getX(i), 0), map(p.getY(i), 1), map(p.getZ(i), 2));
      c.set(T.MathUtils.clamp(v.x, -inner[0], inner[0]), T.MathUtils.clamp(v.y, -inner[1], inner[1]), T.MathUtils.clamp(v.z, -inner[2], inner[2]));
      v.sub(c); if (v.lengthSq() > 1e-12) { v.normalize(); n.setXYZ(i, v.x, v.y, v.z); v.multiplyScalar(r); } v.add(c); p.setXYZ(i, v.x, v.y, v.z);
    }
    rbCache.set(ck, g); return g;
  }
  const cyl = (rt, rb, h, s = 24) => new T.CylinderGeometry(rt, rb, h, s);
  const sph = (r, a = 20, b = 14) => new T.SphereGeometry(r, a, b);
  function mesh(geo, m, x = 0, y = 0, z = 0, parent = scene, shadow = true) { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = shadow; o.receiveShadow = true; parent.add(o); return o; }
  const C = { brass: 0xc8a25a, cream: 0xf6efe2, cream2: 0xeadfcb, cream3: 0xdccdb3, ink: 0x1d1a24, ink2: 0x2b2633, pur: 0x7b5bc4, lav: 0xc9b6ef, wood: 0xc49565, wood2: 0x9a6b44, silver: 0xbfc3cc, sage: 0x8fb38a, sage2: 0x6f9a6e, pink: 0xf4b6c8 };

  /* ---------- 畫布螢幕 ---------- */
  const screens = [];
  function canvasTex(w, h, draw, every = 0) {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d');
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
    const s = { cv, g, tex, draw, every, last: 0 }; draw(g, w, h, performance.now()); tex.needsUpdate = true; if (every) screens.push(s); return s;
  }
  // 奶油白圓角外框的螢幕
  function screen(parent, w, h, s, x, y, z, ry = 0, ei = 0.55) {
    const grp = new T.Group(); grp.position.set(x, y, z); grp.rotation.y = ry; parent.add(grp);
    mesh(rbox(w + 0.22, h + 0.22, 0.12, 0.1), mat(C.cream, { r: 0.9 }), 0, 0, -0.05, grp);
    mesh(rbox(w + 0.06, h + 0.06, 0.06, 0.04), mat(C.ink), 0, 0, 0.0, grp, false);
    const m = new T.MeshStandardMaterial({ map: s.tex, emissive: 0xffffff, emissiveMap: s.tex, emissiveIntensity: ei, roughness: 0.6 });
    const p = new T.Mesh(new T.PlaneGeometry(w, h), m); p.position.z = 0.035; grp.add(p); return grp;
  }
  const font = (px, w = 700) => `${w} ${px}px "Noto Sans TC","PingFang TC","Microsoft JhengHei","WenQuanYi Zen Hei",sans-serif`;
  const round = (px) => `900 ${px}px "Noto Sans TC","PingFang TC","Microsoft JhengHei","WenQuanYi Zen Hei",sans-serif`;
  const fmt = (n, d = 2) => n == null ? '—' : Number(n).toLocaleString('zh-TW', { minimumFractionDigits: d, maximumFractionDigits: d });
  const sgn = (n, d = 2) => n == null ? '—' : (n > 0 ? '+' : '') + fmt(n, d);
  const col = n => n > 0 ? UP : n < 0 ? DN : '#8a8496';
  function bg(g, w, h) { g.fillStyle = CREAM; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(123,91,196,.08)'; g.lineWidth = 1; for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } }
  function heart(g, x, y, s, c) { g.fillStyle = c; g.beginPath(); g.moveTo(x, y + s * 0.3); g.bezierCurveTo(x, y, x - s * 0.5, y, x - s * 0.5, y + s * 0.3); g.bezierCurveTo(x - s * 0.5, y + s * 0.6, x, y + s * 0.8, x, y + s); g.bezierCurveTo(x, y + s * 0.8, x + s * 0.5, y + s * 0.6, x + s * 0.5, y + s * 0.3); g.bezierCurveTo(x + s * 0.5, y, x, y, x, y + s * 0.3); g.fill(); }
  function title(g, t, sub, w) { heart(g, 32, 22, 26, PUR); g.fillStyle = INK; g.font = font(30, 900); g.fillText(t, 56, 46); if (sub) { g.fillStyle = 'rgba(29,26,36,.5)'; g.font = font(19, 600); g.fillText(sub, 56 + g.measureText(t).width + 24, 46); } g.fillStyle = 'rgba(123,91,196,.35)'; g.fillRect(22, 62, w - 44, 3); }
  function fit(g, text, x, y, maxW) { let s = text; while (g.measureText(s).width > maxW && s.length > 2) s = s.slice(0, -1); g.fillText(s === text ? s : s + '…', x, y); }

  function drawK(g, w, h) {
    bg(g, w, h); const H = DATA.taiexHist.slice(-60); title(g, '加權指數 日K', `${DATA.date}　收 ${fmt(DATA.taiex.close)}　${sgn(DATA.taiex.pct)}%`, w);
    const x0 = 30, x1 = w - 110, y0 = 86, y1 = h - 34; const lo = Math.min(...H.map(d => d.l)), hi = Math.max(...H.map(d => d.h)); const Y = v => y1 - (v - lo) / (hi - lo) * (y1 - y0); const step = (x1 - x0) / H.length;
    g.font = font(17, 600); for (let i = 0; i <= 4; i++) { const v = lo + (hi - lo) * i / 4; g.fillStyle = 'rgba(29,26,36,.08)'; g.fillRect(x0, Y(v), x1 - x0, 1); g.fillStyle = 'rgba(29,26,36,.5)'; g.fillText(fmt(v, 0), x1 + 12, Y(v) + 6); }
    H.forEach((d, i) => { const x = x0 + i * step + step / 2, c = d.c >= d.o ? UP : DN; g.strokeStyle = c; g.fillStyle = c; g.lineWidth = 2; g.beginPath(); g.moveTo(x, Y(d.h)); g.lineTo(x, Y(d.l)); g.stroke(); const t = Y(Math.max(d.o, d.c)), b = Y(Math.min(d.o, d.c)); g.beginPath(); g.roundRect(x - step * 0.33, t, step * 0.66, Math.max(3, b - t), 2); g.fill(); });
    [['ma5', '#e0a020'], ['ma20', PUR], ['ma60', '#3f7fd0']].forEach(([k, c]) => { g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); let s = false; H.forEach((d, i) => { if (d[k] == null) return; const x = x0 + i * step + step / 2; s ? g.lineTo(x, Y(d[k])) : g.moveTo(x, Y(d[k])); s = true; }); g.stroke(); });
    g.font = font(17, 800); [['MA5', '#e0a020'], ['MA20', PUR], ['MA60', '#3f7fd0']].forEach(([t, c], i) => { g.fillStyle = c; g.fillText(t, x0 + 6 + i * 80, y0 + 16); });
  }
  function drawSectors(g, w, h) {
    bg(g, w, h); title(g, '類股強弱', '證交所類指數', w);
    const all = DATA.sectors, S = all.length > 24 ? all.slice(0, 12).concat(all.slice(-12)) : all;
    const cols = 6, cw = (w - 44) / cols, ch = (h - 96) / 4;
    S.forEach((s, i) => { const x = 22 + (i % cols) * cw, y = 80 + Math.floor(i / cols) * ch; const a = Math.min(1, Math.abs(s.pct) / 5) * 0.8 + 0.12; g.fillStyle = s.pct >= 0 ? `rgba(229,72,77,${a})` : `rgba(31,157,107,${a})`; g.beginPath(); g.roundRect(x + 4, y + 4, cw - 8, ch - 8, 14); g.fill(); g.fillStyle = a > 0.45 ? '#fff' : INK; g.font = font(19, 800); g.fillText(s.name.slice(0, 5), x + 14, y + 34); g.font = font(23, 900); g.fillText(sgn(s.pct) + '%', x + 14, y + ch - 20); });
  }
  function drawInst(g, w, h) {
    bg(g, w, h); title(g, '三大法人（億元）', '證交所 BFI82U', w);
    const I = DATA.inst || {}; const items = [['外資', I.foreign], ['投信', I.trust], ['自營', I.dealer], ['合計', I.total]]; const m = Math.max(...items.map(x => Math.abs(x[1] || 0)), 1);
    items.forEach(([k, v], i) => { const y = 100 + i * 58, cx = w / 2 + 50; g.fillStyle = INK; g.font = font(24, 800); g.fillText(k, 28, y + 23); const len = (Math.abs(v || 0) / m) * (w / 2 - 100); g.fillStyle = col(v); g.beginPath(); g.roundRect(v >= 0 ? cx : cx - len, y, Math.max(len, 4), 30, 15); g.fill(); g.fillStyle = 'rgba(29,26,36,.3)'; g.fillRect(cx - 1, y - 6, 2, 42); g.fillStyle = col(v); g.font = font(22, 900); g.fillText(sgn(v), v >= 0 ? cx - 160 : cx + 14, y + 23); });
    const B = DATA.breadth, tot = B.up + B.down + B.flat, y = h - 60; g.fillStyle = INK; g.font = font(22, 800); g.fillText(`上市　漲 ${B.up}　跌 ${B.down}　平 ${B.flat}`, 28, y - 14);
    const bw = w - 56; g.save(); g.beginPath(); g.roundRect(28, y, bw, 24, 12); g.clip(); g.fillStyle = UP; g.fillRect(28, y, bw * B.up / tot, 24); g.fillStyle = '#c9c2d6'; g.fillRect(28 + bw * B.up / tot, y, bw * B.flat / tot, 24); g.fillStyle = DN; g.fillRect(28 + bw * (B.up + B.flat) / tot, y, bw * B.down / tot, 24); g.restore();
  }
  function drawBoard(g, w, h, t) {
    bg(g, w, h); title(g, '行情看板', '成交金額前段', w);
    const L = DATA.movers.value; g.font = font(18, 700); g.fillStyle = 'rgba(29,26,36,.5)'; g.fillText('代號　名稱', 28, 96); g.fillText('收盤', w * 0.5, 96); g.fillText('漲跌%', w * 0.7, 96); g.fillText('億', w - 66, 96);
    const off = Math.floor(t / 2600) % L.length;
    for (let i = 0; i < 10; i++) { const r = L[(i + off) % L.length], y = 132 + i * 44; if (i % 2 === 0) { g.fillStyle = 'rgba(123,91,196,.07)'; g.beginPath(); g.roundRect(16, y - 30, w - 32, 42, 10); g.fill(); } g.fillStyle = INK; g.font = font(22, 800); g.fillText(`${r.code} ${r.name}`.slice(0, 10), 28, y); g.fillStyle = col(r.pct); g.fillText(fmt(r.close, r.close >= 100 ? 0 : 2), w * 0.5, y); g.fillText(sgn(r.pct) + '%', w * 0.7, y); g.fillStyle = 'rgba(29,26,36,.65)'; g.fillText(fmt(r.value, 0), w - 80, y); }
  }

  /* ---------- 燈光（暖陽主光＋藍天補光＋輪廓光） ---------- */
  const hemi = new T.HemisphereLight(0xcfe3ff, 0xf3e3c8, 0.85); scene.add(hemi);
  const sun = new T.DirectionalLight(0xffe4bf, 1.9); sun.position.set(-16, 24, 12); sun.castShadow = true;
  sun.shadow.mapSize.set(lowPower ? 1024 : 2048, lowPower ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, near: 1, far: 80 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.radius = 4; scene.add(sun);
  const rim = new T.DirectionalLight(0xb9a3ff, 0.5); rim.position.set(14, 8, -14); scene.add(rim);

  /* ---------- 房間：奶油白地板、雲朵浮雕牆 ---------- */
  const W = 24, D = 16, X0 = -W / 2, Z0 = -D / 2, WH = 5.4;
  const floorTex = canvasTex(1024, 704, (g, w, h) => {
    g.fillStyle = '#efe4d0'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 44) { const off = (y / 44 % 2) * 90; for (let x = -off; x < w; x += 180) { g.fillStyle = `rgba(${150 + Math.random() * 30},${110 + Math.random() * 20},70,${0.05 + Math.random() * 0.05})`; g.fillRect(x + 2, y + 2, 176, 40); } g.fillStyle = 'rgba(120,90,60,.12)'; g.fillRect(0, y, w, 2); }
  });
  mesh(new T.BoxGeometry(W, 0.4, D), [mat(C.cream2), mat(C.cream2), new T.MeshStandardMaterial({ map: floorTex.tex, roughness: 0.8 }), mat(C.cream2), mat(C.cream2), mat(C.cream2)], 0, -0.2, 0, scene, false);
  mesh(rbox(W + 0.8, 0.6, D + 0.8, 0.28), mat(C.cream3), 0, -0.52, 0, scene, false);
  // 雲朵浮雕：一排圓球疊在牆上
  function cloudRelief(parent, x, y, s = 1, seed = 1) { const g = new T.Group(); g.position.set(x, y, 0.2); g.scale.setScalar(s); parent.add(g); const m = mat(0xfbf6ec, { r: 0.95 }); [[0, 0, 0.55], [-0.6, -0.12, 0.42], [0.62, -0.1, 0.45], [-0.25, 0.28, 0.42], [0.3, 0.3, 0.38]].forEach(([a, b, r], i) => { const o = mesh(sph(r, 18, 12), m, a, b, 0, g, false); o.scale.z = 0.35; }); return g; }
  function starShape(r1 = 0.2, r2 = 0.09) { const st = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + Math.PI / 2, r = i % 2 ? r2 : r1; st[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } return st; }
  function heartShape(s = 0.2) { const h = new T.Shape(); h.moveTo(0, -s); h.bezierCurveTo(-s * 1.2, -s * 0.2, -s * 0.9, s * 0.9, 0, s * 0.35); h.bezierCurveTo(s * 0.9, s * 0.9, s * 1.2, -s * 0.2, 0, -s); return h; }
  const ext = (shape, d = 0.06) => new T.ExtrudeGeometry(shape, { depth: d, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 3 });
  function wall(len, axis, x, z) {
    const g = new T.Group(); g.position.set(x, 0, z); if (axis === 'z') g.rotation.y = Math.PI / 2; scene.add(g);
    mesh(rbox(len, WH, 0.36, 0.12), mat(C.cream, { r: 0.95 }), 0, WH / 2, 0, g);
    mesh(rbox(len, 0.34, 0.2, 0.08), mat(C.ink), 0, 0.17, 0.2, g, false);             // 黑色踢腳
    mesh(rbox(len, 0.1, 0.14, 0.05), mat(C.brass, { m: 0.75, r: 0.35 }), 0, WH - 0.1, 0.16, g, false); // 黃銅收邊
    return g;
  }
  const back = wall(W, 'x', 0, Z0 + 0.18), left = wall(D, 'z', X0 + 0.18, 0);
  [[-9.6, 4.4, 1.0], [-6.6, 4.65, 0.8], [0.1, 4.6, 0.9], [3.9, 4.75, 0.7], [10.4, 4.5, 1.0]].forEach(([x, y, s], i) => cloudRelief(back, x, y, s, i));
  [[-5.8, 4.5, 0.9], [5.6, 4.55, 0.85], [6.9, 1.5, 0.7]].forEach(([x, y, s], i) => cloudRelief(left, x, y, s, i));
  const decoM = { h: mat(C.pur, { r: 0.55 }), s: mat(0xb9a3e3, { r: 0.55 }), p: mat(C.pink, { r: 0.6 }) };
  [[-8.1, 3.7, 'h'], [-7.4, 4.2, 's'], [1.4, 4.85, 's'], [4.9, 4.2, 'h'], [9.2, 4.9, 's'], [11.1, 3.7, 'h']].forEach(([x, y, k]) => { const o = mesh(ext(k === 'h' ? heartShape(0.2) : starShape(0.22, 0.1)), decoM[k], x, y, 0.22, back, false); o.rotation.z = (Math.random() - 0.5) * 0.4; });
  [[-6.8, 3.6, 'h'], [4.6, 4.0, 's']].forEach(([x, y, k]) => mesh(ext(k === 'h' ? heartShape(0.2) : starShape()), decoM[k], x, y, 0.22, left, false));
  // 小紙條
  [[11.3, 2.6, 0.1], [-11.0, 2.4, -0.1]].forEach(([x, y, r], i) => { const n = mesh(rbox(0.5, 0.5, 0.02, 0.02), mat([0xfff3b0, 0xf4d6ff][i]), x, y, 0.22, back, false); n.rotation.z = r; mesh(sph(0.04), mat(C.pur), x, y + 0.2, 0.25, back, false); });

  // 匾額「漂價廳」：黑色圓角牌、象牙白字、黃銅描邊
  const plaque = canvasTex(1024, 300, (g, w, h) => {
    g.fillStyle = '#1d1a24'; g.beginPath(); g.roundRect(0, 0, w, h, 70); g.fill();
    g.strokeStyle = '#c8a25a'; g.lineWidth = 10; g.beginPath(); g.roundRect(14, 14, w - 28, h - 28, 58); g.stroke(); g.fillStyle = '#c8a25a'; g.font = font(30, 800); g.fillText('萬 錨 行', w / 2, 62);
    g.textAlign = 'center'; g.fillStyle = '#fbf7ef'; g.font = round(140); g.fillText('漂價廳', w / 2, 190);
    g.fillStyle = '#c9b6ef'; g.font = font(28, 700); g.fillText('金融操盤研究室・只作研究與提醒，不會自動下單', w / 2, 250);
  });
  { const p = new T.Mesh(new T.PlaneGeometry(4.2, 1.23), new T.MeshStandardMaterial({ map: plaque.tex, transparent: true, roughness: 0.6, emissive: 0xffffff, emissiveMap: plaque.tex, emissiveIntensity: 0.25 })); p.position.set(-6.4, 3.0, 0.21); back.add(p); }

  // 背牆三面螢幕
  const kScr = canvasTex(1024, 560, drawK), secScr = canvasTex(1024, 560, drawSectors), instScr = canvasTex(1024, 560, drawInst);
  screen(back, 3.6, 1.97, kScr, -1.2, 2.55, 0.25);
  screen(back, 2.8, 1.53, secScr, 2.6, 2.75, 0.25);
  screen(back, 2.8, 1.53, instScr, 6.2, 2.75, 0.25);

  // 左牆：漂時鐘圓窗（窗外天色依台灣時間；外圈走 09:00–13:30 交易時段）
  const skyTex = canvasTex(512, 512, (g, w, h) => {
    const hr = twHour(); const day = hr >= 6 && hr < 17.5, eve = hr >= 17.5 && hr < 19.5, dawn = hr >= 5 && hr < 6.5;
    const top = day ? '#7fb6f0' : eve ? '#8a6fc8' : dawn ? '#9fb4e6' : '#1f2550', bot = day ? '#dcecff' : eve ? '#f6b8a8' : dawn ? '#f8d6c0' : '#4a3f7c';
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    if (day || dawn) { g.fillStyle = 'rgba(255,240,200,.95)'; g.beginPath(); g.arc(150, 150, 46, 0, TAU); g.fill(); } else { g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(340, 140, 40, 0, TAU); g.fill(); g.fillStyle = top; g.beginPath(); g.arc(358, 128, 36, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 40; i++) g.fillRect((i * 97) % w, (i * 53) % (h * 0.6), 3, 3); }
    g.fillStyle = 'rgba(255,255,255,.92)'; [[120, 330, 1], [360, 260, 0.8], [260, 420, 1.2]].forEach(([x, y, s]) => { [[0, 0, 40], [-40, 10, 30], [40, 10, 32], [-15, -22, 28], [20, -20, 26]].forEach(([a, b, r]) => { g.beginPath(); g.arc(x + a * s, y + b * s, r * s, 0, TAU); g.fill(); }); });
  }, 60000);
  const ringTex = canvasTex(512, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h); const cx = 256, cy = 256; const hr = twHour(), p = T.MathUtils.clamp((hr - 9) / 4.5, 0, 1);
    g.lineWidth = 34; g.strokeStyle = '#efe6f7'; g.beginPath(); g.arc(cx, cy, 228, 0, TAU); g.stroke();
    g.strokeStyle = '#7b5bc4'; g.lineCap = 'round'; g.beginPath(); g.arc(cx, cy, 228, -Math.PI / 2, -Math.PI / 2 + TAU * Math.max(0.002, p)); g.stroke();
    g.fillStyle = '#1d1a24'; g.font = font(26, 900); g.textAlign = 'center';
    [['09:00', 0], ['10:30', 1 / 3], ['12:00', 2 / 3]].forEach(([s, f]) => { const a = -Math.PI / 2 + f * TAU; g.save(); g.translate(cx + Math.cos(a) * 228, cy + Math.sin(a) * 228); g.rotate(a + Math.PI / 2); g.fillText(s, 0, 9); g.restore(); });
    const st = hr < 9 ? '盤前' : hr < 13.5 ? '盤中' : '收盤'; const d = new Date(Date.now() + 8 * 3600e3);
    g.fillStyle = 'rgba(29,26,36,.82)'; g.beginPath(); g.roundRect(cx - 108, cy + 128, 216, 64, 32); g.fill(); g.fillStyle = '#fbf7ef'; g.font = font(30, 900); g.fillText(`${st} ${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`, cx, cy + 172);
  }, 20000);
  { const g = new T.Group(); g.position.set(-3.2, 2.7, 0.2); left.add(g);
    mesh(new T.TorusGeometry(1.55, 0.2, 16, 64), mat(C.cream, { r: 0.9 }), 0, 0, 0.08, g);
    const sky = new T.Mesh(new T.CircleGeometry(1.5, 64), new T.MeshBasicMaterial({ map: skyTex.tex })); sky.position.z = 0.02; g.add(sky);
    const rg = new T.Mesh(new T.PlaneGeometry(3.3, 3.3), new T.MeshBasicMaterial({ map: ringTex.tex, transparent: true })); rg.position.z = 0.3; g.add(rg);
    const nm = canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#1d1a24'; c.beginPath(); c.roundRect(0, 0, w, h, 32); c.fill(); c.fillStyle = '#fbf7ef'; c.font = font(32, 900); c.textAlign = 'center'; c.fillText('漂時鐘', w / 2, 44); });
    const np = new T.Mesh(new T.PlaneGeometry(1.0, 0.25), new T.MeshBasicMaterial({ map: nm.tex, transparent: true })); np.position.set(0, -1.95, 0.1); g.add(np);
  }
  const board = canvasTex(720, 600, drawBoard, 2600);
  screen(left, 2.9, 2.42, board, 1.6, 2.6, 0.25);
  const news = canvasTex(720, 560, (g, w, h) => { bg(g, w, h); title(g, '重大訊息', '證交所', w); g.font = font(20, 700); DATA.news.slice(0, 8).forEach((n, i) => { const y = 106 + i * 56; g.fillStyle = n.imp >= 3 ? PUR : n.imp === 2 ? '#a07ad8' : 'rgba(29,26,36,.5)'; g.fillText(`［${n.cat}］`, 22, y); g.fillStyle = INK; fit(g, `${n.name}　${n.title}`, 130, y, w - 150); g.fillStyle = 'rgba(29,26,36,.4)'; g.font = font(15, 600); g.fillText(`${n.date.slice(5)} ${n.time}`, 130, y + 22); g.font = font(20, 700); }); });
  screen(left, 2.5, 1.94, news, 5.3, 2.7, 0.25);

  /* ---------- 傢俱 ---------- */
  const INKM = mat(C.ink, { r: 0.7 }), WOOD = mat(C.wood, { r: 0.75 }), SILV = mat(C.silver, { m: 0.6, r: 0.4 });
  function monitor(parent, s, x, y, z, ry = 0, w = 0.66, h = 0.42) {
    const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g);
    mesh(cyl(0.035, 0.035, 0.24, 10), SILV, 0, 0.12, -0.05, g); mesh(rbox(0.26, 0.04, 0.18, 0.02), INKM, 0, 0.02, -0.05, g);
    screen(g, w, h, s, 0, 0.26 + h / 2, 0, 0, 0.5); return g;
  }
  function chair(parent, x, z, ry, c = C.pur) { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g); mesh(rbox(0.62, 0.16, 0.58, 0.08), fuzz(c, 0xe0d0ff), 0, 0.5, 0, g); mesh(rbox(0.62, 0.66, 0.16, 0.08), fuzz(c, 0xe0d0ff), 0, 0.9, 0.25, g); mesh(cyl(0.05, 0.05, 0.4, 10), INKM, 0, 0.24, 0, g); mesh(cyl(0.3, 0.3, 0.05, 16), INKM, 0, 0.04, 0, g); return g; }
  function succulent(x, z, s = 1, parent = scene) { const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g); mesh(rbox(0.6, 0.5, 0.6, 0.2), mat(C.cream, { r: 0.9 }), 0, 0.25, 0, g); mesh(cyl(0.26, 0.26, 0.04, 20), mat(0x6b4a33), 0, 0.5, 0, g); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, r = i < 3 ? 0.06 : 0.17; const l = mesh(sph(0.1, 10, 8), mat(i % 2 ? C.sage : C.sage2, { r: 0.8 }), Math.cos(a) * r, 0.58 + (i < 3 ? 0.08 : 0), Math.sin(a) * r, g); l.scale.set(0.8, 1.5, 0.8); l.rotation.set(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7); } return g; }
  function crate(x, z, s = 1) { const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g); mesh(rbox(0.7, 0.5, 0.5, 0.06), WOOD, 0, 0.25, 0, g); [-1, 1].forEach(k => mesh(rbox(0.72, 0.06, 0.52, 0.02), mat(C.wood2), 0, 0.25 + k * 0.12, 0, g, false)); return g; }
  const mini = fn => canvasTex(320, 200, fn);
  const spark = (g, w, h, arr, c) => { const lo = Math.min(...arr), hi = Math.max(...arr); g.strokeStyle = c; g.lineWidth = 4; g.lineJoin = 'round'; g.beginPath(); arr.forEach((v, i) => { const x = 12 + i / (arr.length - 1) * (w - 24), y = h - 18 - (v - lo) / (hi - lo || 1) * (h - 64); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); };
  const lab = (g, t, c = PUR) => { g.fillStyle = c; g.font = font(22, 900); g.fillText(t, 14, 32); };
  const scr = {
    watch: mini((g, w, h) => { bg(g, w, h); lab(g, '量增異動'); DATA.movers.volume.slice(0, 4).forEach((r, i) => { g.fillStyle = col(r.pct); g.font = font(20, 800); g.fillText(`${r.name} ×${r.volx}`, 14, 68 + i * 34); }); }),
    watch2: mini((g, w, h) => { bg(g, w, h); g.font = font(22, 900); g.fillStyle = UP; g.fillText(`漲停 ${DATA.breadth.limitUp}`, 14, 34); g.fillStyle = DN; g.fillText(`跌停 ${DATA.breadth.limitDown}`, 160, 34); spark(g, w, h, DATA.taiexHist.slice(-30).map(d => d.c), col(DATA.taiex.pct)); }),
    chart: mini((g, w, h) => { bg(g, w, h); lab(g, 'MA20'); spark(g, w, h, DATA.taiexHist.slice(-40).map(d => d.c), INK); spark(g, w, h, DATA.taiexHist.slice(-40).map(d => d.ma20 || d.c), PUR); }),
    news: mini((g, w, h) => { bg(g, w, h); lab(g, '快訊'); g.font = font(17, 700); DATA.news.slice(0, 5).forEach((n, i) => { g.fillStyle = i ? INK : PUR; fit(g, `${n.name} ${n.title}`, 14, 64 + i * 30, w - 24); }); }),
    research: mini((g, w, h) => { bg(g, w, h); lab(g, '研究候選'); g.font = font(19, 800); (DATA.cards.length ? DATA.cards : DATA.movers.value).slice(0, 4).forEach((c, i) => { g.fillStyle = col(c.pct); g.fillText(`${c.code} ${c.name}`, 14, 68 + i * 34); }); }),
    risk: mini((g, w, h) => { bg(g, w, h); lab(g, '風險'); g.fillStyle = INK; g.font = font(19, 700); g.fillText(`ATR ${fmt(DATA.taiex.atr14, 0)} 點`, 14, 72); g.fillText(`20日波動 ${fmt(DATA.taiex.vol20)}%`, 14, 106); g.fillText(`法人 ${sgn(DATA.inst?.total, 0)} 億`, 14, 140); }),
    taiex: mini((g, w, h) => { bg(g, w, h); lab(g, '加權'); g.fillStyle = col(DATA.taiex.pct); g.font = font(42, 900); g.fillText(fmt(DATA.taiex.close, 0), 14, 96); g.font = font(26, 800); g.fillText(`${sgn(DATA.taiex.pct)}%`, 14, 136); }),
    otc: mini((g, w, h) => { bg(g, w, h); lab(g, '櫃買'); const o = DATA.otc || {}; g.fillStyle = col(o.pct); g.font = font(42, 900); g.fillText(fmt(o.close), 14, 96); g.font = font(26, 800); g.fillText(`${sgn(o.pct)}%`, 14, 136); }),
  };

  /* ---------- 潮汐池（中央）＋觀潮台 ---------- */
  const POOL = new T.Vector3(-1.2, 0, 0.6), PR = 2.3;
  mesh(cyl(PR + 0.35, PR + 0.42, 0.2, 64), mat(C.cream, { r: 0.9 }), POOL.x, 0.1, POOL.z); mesh(new T.CylinderGeometry(PR + 0.35, PR + 0.35, 0.22, 64, 1, true), mat(C.cream2, { r: 0.9 }), POOL.x, 0.31, POOL.z).material.side = T.DoubleSide;
  mesh(new T.TorusGeometry(PR + 0.36, 0.09, 12, 72), mat(C.brass, { m: 0.75, r: 0.35 }), POOL.x, 0.36, POOL.z).rotation.x = Math.PI / 2;
  const tideTint = DATA.taiex.pct >= 0 ? new T.Color(0xff9fb2) : new T.Color(0x7fe0c0);
  const waterGeo = new T.RingGeometry(0.001, PR, 72, 18); waterGeo.rotateX(-Math.PI / 2);
  const waterBase = waterGeo.attributes.position.array.slice();
  const water = mesh(waterGeo, new T.MeshPhysicalMaterial({ color: new T.Color(0xb7b0e0).lerp(tideTint, 0.3), roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.08, emissive: new T.Color(0x6b4fd0).lerp(tideTint, 0.3), emissiveIntensity: 0.22, transparent: true, opacity: 0.94 }), POOL.x, 0.33, POOL.z, scene, false); water.receiveShadow = false;
  const amp = 0.025 + Math.min(Math.abs(DATA.taiex.pct), 6) * 0.012;
  // 池上星燈：成交金額前 8 名，紅漲綠跌
  // 漂島：研究候選＝已定錨（黃銅錨釘＋紫線拉到桌緣，看得清楚）；成交前段的其他島＝未定錨（半透明、會晃）
  const anchoredSet = new Set(DATA.cards.slice(0, 4).map(c => c.code));
  const islandList = [...DATA.cards.slice(0, 4), ...DATA.movers.value.filter(r => !anchoredSet.has(r.code))].slice(0, 9);
  const lanterns = islandList.map((r, i) => {
    const anchored = anchoredSet.has(r.code), n = islandList.length;
    const g = new T.Group(); const a = i / n * TAU, rr = 0.85 + (i % 2) * 0.8; g.position.set(POOL.x + Math.cos(a) * rr, 0.42, POOL.z + Math.sin(a) * rr); scene.add(g);
    const c = r.pct > 0 ? 0xe5484d : r.pct < 0 ? 0x1f9d6b : 0x9a94a8;
    const fog = anchored ? {} : { op: 0.55 };
    const rock = mesh(sph(0.26, 16, 10), mat(0xe9e1d0, { r: 0.95, ...fog }), 0, 0.02, 0, g); rock.scale.set(1.15, 0.45, 1);
    const grass = mesh(sph(0.2, 14, 8), mat(0x8fb38a, { r: 0.9, ...fog }), 0.02, 0.1, 0, g); grass.scale.set(1.05, 0.35, 0.9);
    mesh(cyl(0.012, 0.012, 0.36, 6), mat(C.ink, fog), -0.08, 0.3, 0, g, false);
    const flag = mesh(new T.PlaneGeometry(0.2, 0.12), new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.35, side: T.DoubleSide, transparent: !anchored, opacity: anchored ? 1 : 0.6 }), 0.02, 0.42, 0, g, false);
    if (anchored) {
      const pin = new T.Group(); pin.position.set(0.1, 0.12, 0.06); g.add(pin); const bm = mat(C.brass, { m: 0.85, r: 0.3, e: 0x6a4a10, ei: 0.35 });
      mesh(cyl(0.022, 0.022, 0.42, 8), bm, 0, 0.21, 0, pin); mesh(new T.TorusGeometry(0.06, 0.016, 6, 14, Math.PI), bm, 0, 0.02, 0, pin).rotation.z = Math.PI; mesh(sph(0.035, 8, 6), bm, 0, 0.44, 0, pin);
    }
    g.userData = { r, a, rr, phase: i * 0.7, anchored, flag }; return g;
  });
  // 定錨的紫線：從錨釘拉到桌緣
  const tethers = lanterns.filter(l => l.userData.anchored).map(l => { const geo = new T.BufferGeometry().setFromPoints([new T.Vector3(), new T.Vector3()]); const line = new T.Line(geo, new T.LineBasicMaterial({ color: 0x7b5bc4 })); scene.add(line); l.userData.tether = line; return line; });
  // 霧：幾團半透明的霧在桌面上慢慢飄
  const wisps = Array.from({ length: 7 }, (_, i) => { const m = mesh(sph(0.5, 14, 10), new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, depthWrite: false, roughness: 1 }), POOL.x, 0.55, POOL.z, scene, false); m.scale.set(1.4, 0.3, 1); m.castShadow = false; m.userData = { a: i / 7 * TAU, r: 0.6 + (i % 3) * 0.6, s: 0.03 + (i % 2) * 0.02 }; return m; });
  // 觀潮台：繞池 3/4 圈的黑色圓桌
  { const g = new T.Group(); g.position.copy(POOL); scene.add(g);
    const len = Math.PI * 0.82;
    const outer = new T.Mesh(new T.CylinderGeometry(PR + 1.55, PR + 1.55, 0.8, 72, 1, true, Math.PI - len / 2, len), mat(C.ink, { r: 0.7 })); outer.position.y = 0.4; outer.castShadow = true; g.add(outer);
    const inner = new T.Mesh(new T.CylinderGeometry(PR + 0.8, PR + 0.8, 0.8, 72, 1, true, Math.PI - len / 2, len), mat(C.cream2, { r: 0.85, side: 2 })); inner.material.side = T.DoubleSide; inner.position.y = 0.4; g.add(inner);
    const top = new T.Mesh(new T.RingGeometry(PR + 0.75, PR + 1.62, 72, 1, Math.PI / 2 - len / 2, len), mat(C.cream, { r: 0.85 })); top.material.side = T.DoubleSide; top.rotation.x = -Math.PI / 2; top.position.y = 0.82; top.receiveShadow = true; g.add(top);
    [[-0.32, scr.taiex], [0, scr.otc], [0.32, scr.risk]].forEach(([da, s]) => { const a = -Math.PI / 2 + da; monitor(g, s, Math.cos(a) * (PR + 1.25), 0.84, Math.sin(a) * (PR + 1.25), Math.PI - da, 0.66, 0.42); });
  }
  const chiefHome = new T.Vector3(POOL.x, 0, POOL.z - (PR + 2.15));
  chair(scene, chiefHome.x, chiefHome.z - 0.05, Math.PI, C.pur);

  /* ---------- 席位 ---------- */
  function desk(x, z, ry, list, opts = {}) {
    const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
    mesh(rbox(2.4, 0.12, 1.1, 0.06), mat(C.cream, { r: 0.85 }), 0, 0.82, 0, g); mesh(rbox(2.3, 0.72, 0.1, 0.05), INKM, 0, 0.4, -0.48, g);
    [-1, 1].forEach(s => mesh(rbox(0.12, 0.76, 1.04, 0.05), INKM, s * 1.12, 0.39, 0, g));
    list.forEach((s, i) => monitor(g, s, (i - (list.length - 1) / 2) * 0.74, 0.88, -0.24, 0));
    mesh(rbox(0.56, 0.04, 0.18, 0.02), INKM, 0, 0.9, 0.22, g); mesh(sph(0.06), mat(0xfff1d6), 0.42, 0.92, 0.24, g);
    chair(g, 0, 0.78, 0, opts.chair ?? C.pur);
    if (opts.mug) { mesh(cyl(0.07, 0.06, 0.14, 14), mat(0xfbf6ec), -0.95, 0.95, 0.15, g); mesh(new T.TorusGeometry(0.05, 0.015, 6, 12), mat(0xfbf6ec), -0.88, 0.95, 0.15, g); }
    if (opts.plant) succulent(1.0, -0.1, 0.45, g).position.y = 0.88;
    return g;
  }
  const seats = {
    'fin-watch': desk(-8.4, -4.4, Math.PI, [scr.watch, scr.watch2, scr.chart], { mug: 1 }),
    'fin-news': desk(-8.4, 0.4, Math.PI, [scr.news, scr.news], { plant: 1 }),
    'fin-chart': desk(4.6, -3.6, Math.PI, [scr.chart, scr.watch2], { mug: 1 }),
    'fin-research': desk(8.6, -3.6, Math.PI, [scr.research, scr.news], { plant: 1 }),
    'fin-model': desk(-6.6, 4.8, Math.PI, [scr.risk, scr.chart], { mug: 1 }),
  };
  // 席位小物：聽風使的天線、點島客的書櫃、秤島匠的小天秤、刻線師的畫架
  mesh(cyl(0.02, 0.02, 0.9, 6), SILV, -9.4, 1.35, 0.1); mesh(sph(0.08), mat(C.pur, { e: C.pur, ei: 0.8 }), -9.4, 1.83, 0.1);
  { const g = new T.Group(); g.position.set(11.3, 0, -1.6); scene.add(g); mesh(rbox(0.7, 3.0, 2.6, 0.12), mat(C.cream, { r: 0.9 }), 0, 1.5, 0, g); for (let r = 0; r < 4; r++) { mesh(rbox(0.62, 0.06, 2.4, 0.02), INKM, -0.04, 0.3 + r * 0.72, 0, g, false); for (let i = 0; i < 8; i++) mesh(rbox(0.36, 0.48 + ((r * 7 + i * 3) % 5) * 0.03, 0.2, 0.04), mat([C.pur, C.ink, C.lav, 0xf6efe2, C.pink][(r + i) % 5], { r: 0.8 }), -0.08, 0.6 + r * 0.72, -0.95 + i * 0.27, g, false); } }
  { const g = new T.Group(); g.position.set(-5.7, 0.88, 4.6); scene.add(g); const gm = mat(C.silver, { m: 0.7, r: 0.35 }); mesh(cyl(0.025, 0.03, 0.46, 8), gm, 0, 0.23, 0, g); const beam = mesh(rbox(0.6, 0.04, 0.04, 0.015), gm, 0, 0.46, 0, g); beam.rotation.z = 0.1; [-1, 1].forEach(s => mesh(cyl(0.1, 0.08, 0.03, 16), gm, s * 0.29, 0.36 - s * 0.03, 0, g)); mesh(sph(0.045), mat(C.pur), 0.29, 0.4, 0, g); }
  { const g = new T.Group(); g.position.set(6.6, 0, -2.2); g.rotation.y = 0.5; scene.add(g); [-1, 1].forEach(s => { const l = mesh(rbox(0.06, 1.7, 0.06, 0.02), WOOD, s * 0.4, 0.85, 0, g); l.rotation.z = -s * 0.1; }); const bd = mesh(rbox(1.0, 0.75, 0.05, 0.03), mat(0xfbf6ec), 0, 1.25, 0.04, g); const cs = canvasTex(256, 192, (c, w, h) => { c.fillStyle = '#fbf7ef'; c.fillRect(0, 0, w, h); c.strokeStyle = PUR; c.lineWidth = 6; c.beginPath(); c.moveTo(14, 150); c.lineTo(70, 110); c.lineTo(120, 130); c.lineTo(180, 60); c.lineTo(240, 40); c.stroke(); c.setLineDash([10, 8]); c.strokeStyle = UP; c.beginPath(); c.moveTo(10, 60); c.lineTo(246, 60); c.stroke(); c.strokeStyle = DN; c.beginPath(); c.moveTo(10, 140); c.lineTo(246, 140); c.stroke(); }); const p = new T.Mesh(new T.PlaneGeometry(0.92, 0.68), new T.MeshStandardMaterial({ map: cs.tex })); p.position.set(0, 1.25, 0.075); g.add(p); }

  /* ---------- 雲朵沙發圈（大家交流的地方） ---------- */
  const LOUNGE = new T.Vector3(7.4, 0, 4.6);
  const loungeSeats = [];
  { const g = new T.Group(); g.position.copy(LOUNGE); scene.add(g);
    mesh(cyl(2.7, 2.7, 0.04, 64), fuzz(0xe6dbff, 0xffffff), 0, 0.02, 0, g, false);
    const sofa = new T.Mesh(new T.TorusGeometry(2.0, 0.42, 18, 64, Math.PI * 1.45), fuzz(C.pur, 0xe0d0ff)); sofa.rotation.x = Math.PI / 2; sofa.rotation.z = Math.PI * 0.78; sofa.position.y = 0.38; sofa.scale.z = 0.9; sofa.castShadow = true; g.add(sofa);
    const backR = new T.Mesh(new T.TorusGeometry(2.4, 0.28, 14, 64, Math.PI * 1.45), fuzz(C.pur, 0xe0d0ff)); backR.rotation.x = Math.PI / 2; backR.rotation.z = Math.PI * 0.78; backR.position.y = 0.85; backR.castShadow = true; g.add(backR);
    for (let i = 0; i < 6; i++) { const o = mesh(sph(0.26, 16, 12), fuzz(i % 2 ? 0xfbf6ec : C.lav), 0, 0.95, 0, g); const a = Math.PI * 0.78 + Math.PI * 1.45 * (i + 0.5) / 6; o.position.set(Math.cos(a) * 2.25, 0.95, -Math.sin(a) * 2.25); }
    mesh(cyl(0.8, 0.8, 0.1, 40), mat(C.cream, { r: 0.85 }), 0, 0.55, 0, g); mesh(cyl(0.18, 0.3, 0.5, 20), INKM, 0, 0.28, 0, g);
    mesh(ext(heartShape(0.14), 0.05), mat(C.pur), 0, 0.64, 0, g).rotation.x = -Math.PI / 2;
    mesh(cyl(0.08, 0.07, 0.14, 12), mat(0xfbf6ec), 0.4, 0.67, 0.2, g); mesh(cyl(0.08, 0.07, 0.14, 12), mat(0xfbf6ec), -0.35, 0.67, -0.25, g);
    for (let i = 0; i < 6; i++) { const a = Math.PI * 0.78 + Math.PI * 1.45 * (i + 0.5) / 6; loungeSeats.push([LOUNGE.x + Math.cos(a) * 1.75, LOUNGE.z - Math.sin(a) * 1.75, Math.atan2(-Math.cos(a), Math.sin(a))]); }
    const nm = canvasTex(320, 72, (c, w, h) => { c.fillStyle = '#1d1a24'; c.beginPath(); c.roundRect(0, 0, w, h, 36); c.fill(); c.fillStyle = '#fbf7ef'; c.font = font(34, 900); c.textAlign = 'center'; c.fillText('議漂圈', w / 2, 49); });
    const np = new T.Mesh(new T.PlaneGeometry(1.5, 0.34), new T.MeshBasicMaterial({ map: nm.tex, transparent: true })); np.position.set(0, 1.55, -2.45); g.add(np);
  }
  // 小物：多肉、木箱
  succulent(-11.1, -7.1, 1.2); succulent(11.1, -7.1, 1.1); succulent(-11.1, 7.1, 1.0); succulent(3.0, 7.2, 0.9); succulent(-3.5, -7.1, 0.8); crate(-10.7, 6.0, 1.0); crate(-10.0, 6.3, 0.75).position.y = 0.5;
  // 定心鈴（FOMO 的時候敲一下）
  const bell = new T.Group(); bell.position.set(1.6, 0, 6.3); scene.add(bell);
  { mesh(rbox(1.0, 0.8, 1.0, 0.18), mat(C.cream, { r: 0.85 }), 0, 0.4, 0, bell); mesh(rbox(1.04, 0.08, 1.04, 0.04), INKM, 0, 0.82, 0, bell);
    [-1, 1].forEach(s => mesh(cyl(0.04, 0.04, 1.0, 10), INKM, s * 0.38, 1.32, 0, bell)); mesh(rbox(0.9, 0.08, 0.08, 0.04), INKM, 0, 1.82, 0, bell);
    const sw = new T.Group(); sw.position.y = 1.78; bell.add(sw); bell.userData.sw = sw;
    const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(new T.Vector2(0.06 + 0.24 * Math.pow(t, 1.7), -t * 0.62)); }
    const b = new T.Mesh(new T.LatheGeometry(pts, 32), new T.MeshStandardMaterial({ color: 0xc8a25a, metalness: 0.8, roughness: 0.3, side: T.DoubleSide })); b.castShadow = true; sw.add(b);
    mesh(new T.TorusGeometry(0.1, 0.035, 8, 16), mat(C.pur), 0, 0.02, 0, sw).rotation.x = Math.PI / 2; mesh(sph(0.07), mat(C.pur), 0, -0.6, 0, sw);
    const nm = canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#7b5bc4'; c.beginPath(); c.roundRect(0, 0, w, h, 32); c.fill(); c.fillStyle = '#fff'; c.font = font(32, 900); c.textAlign = 'center'; c.fillText('定心鈴', w / 2, 44); });
    const np = new T.Mesh(new T.PlaneGeometry(0.8, 0.2), new T.MeshBasicMaterial({ map: nm.tex, transparent: true })); np.position.set(0, 0.45, 0.51); bell.add(np);
  }

  /* ---------- Q 版員工（大頭、大眼高光、黑髮、黑外套紫絨內裡） ---------- */
  const STAFF = window.TR_STAFF || [];
  const faceTex = blush => canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#ffeee0'; g.fillRect(0, 0, w, h);
    const cx = w * 0.25; // 球面貼圖的正面（+z）在 u=0.25
    [[cx - 38], [cx + 38]].forEach(([x]) => { g.fillStyle = '#1b1622'; g.beginPath(); g.ellipse(x, 128, 17, 25, 0, 0, TAU); g.fill(); g.fillStyle = '#7b5bc4'; g.beginPath(); g.ellipse(x, 137, 11, 14, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 6, 117, 7, 0, TAU); g.fill(); g.beginPath(); g.arc(x + 6, 144, 3.5, 0, TAU); g.fill(); });
    g.fillStyle = blush; g.globalAlpha = 0.5; [cx - 62, cx + 62].forEach(x => { g.beginPath(); g.ellipse(x, 166, 15, 8, 0, 0, TAU); g.fill(); }); g.globalAlpha = 1;
    g.strokeStyle = '#1b1622'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.arc(cx, 160, 9, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
  });
  function chibi(s) {
    const g = new T.Group(); scene.add(g); const body = new T.Group(); g.add(body);
    const coat = s.coat === 'cream' ? fuzz(0xf6efe2, 0xffffff) : fuzz(0x26222e, 0x9c84d0);
    mesh(new T.CapsuleGeometry(0.28, 0.3, 6, 18), coat, 0, 0.62, 0, body);
    mesh(new T.CylinderGeometry(0.13, 0.2, 0.34, 18, 1, true, -0.55, 1.1), fuzz(0x9b7ddc, 0xffffff), 0, 0.68, 0.075, body);         // 紫絨內裡
    mesh(new T.CylinderGeometry(0.1, 0.15, 0.32, 14, 1, true, -0.4, 0.8), mat(0xfbf8f2), 0, 0.68, 0.11, body);                      // 白 T
    mesh(new T.TorusGeometry(0.09, 0.012, 6, 18, Math.PI), SILV, 0, 0.8, 0.17, body).rotation.z = Math.PI;                          // 銀鍊
    mesh(sph(0.05, 10, 8), mat(s.color, { r: 0.5 }), 0.15, 0.78, 0.2, body);                                                       // 席位色徽章
    [-1, 1].forEach(sd => { const arm = new T.Group(); arm.position.set(sd * 0.31, 0.8, 0); body.add(arm); mesh(new T.CapsuleGeometry(0.08, 0.2, 4, 10), coat, 0, -0.14, 0.02, arm); mesh(sph(0.075, 12, 8), mat(0xffeee0), 0, -0.3, 0.02, arm); g.userData[sd < 0 ? 'armL' : 'armR'] = arm; });
    [-1, 1].forEach(sd => mesh(new T.CapsuleGeometry(0.085, 0.1, 4, 10), INKM, sd * 0.12, 0.16, 0, body));
    const head = new T.Group(); head.position.y = 1.32; body.add(head); g.userData.head = head;
    const face = faceTex(s.blush || '#ff8fa0');
    mesh(sph(0.44, 40, 28), new T.MeshStandardMaterial({ color: 0xffffff, map: face.tex, roughness: 0.75 }), 0, 0, 0, head);
    const hm = fuzz(0x1b1622, 0x8f74d8);
    const cap = mesh(new T.SphereGeometry(0.47, 36, 20, 0, TAU, 0, Math.PI * 0.52), hm, 0, 0.04, -0.04, head); cap.rotation.x = -0.32;
    for (let i = -2; i <= 2; i++) { const b = mesh(sph(0.13, 12, 10), hm, i * 0.14, 0.27 - Math.abs(i) * 0.03, 0.3, head); b.scale.set(1, 0.8, 0.7); }
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; mesh(sph(0.15, 12, 10), hm, Math.cos(a) * 0.36, 0.25 + Math.sin(i * 1.7) * 0.06, Math.sin(a) * 0.3 - 0.08, head); }   // 蓬鬆短髮
    if (s.acc === 'crown') { mesh(ext(starShape(0.12, 0.055), 0.04), mat(C.pur, { e: C.pur, ei: 0.4 }), 0.26, 0.38, 0.12, head); }
    if (s.acc === 'cap') { mesh(new T.SphereGeometry(0.49, 28, 12, 0, TAU, 0, Math.PI * 0.3), mat(s.color, { r: 0.7 }), 0, 0.1, -0.02, head); const v = mesh(rbox(0.5, 0.04, 0.26, 0.02), mat(s.color, { r: 0.7 }), 0, 0.26, 0.38, head); v.rotation.x = 0.25; }
    if (s.acc === 'phones') { mesh(new T.TorusGeometry(0.48, 0.035, 8, 24, Math.PI), INKM, 0, 0.04, 0, head); [-1, 1].forEach(sd => { const e = mesh(cyl(0.13, 0.13, 0.1, 18), mat(s.color, { r: 0.6 }), sd * 0.46, 0.0, 0, head); e.rotation.z = Math.PI / 2; }); }
    if (s.acc === 'glasses') { [-1, 1].forEach(sd => mesh(new T.TorusGeometry(0.09, 0.016, 8, 20), INKM, sd * 0.14, -0.02, 0.42, head)); mesh(rbox(0.08, 0.016, 0.016, 0.006), INKM, 0, -0.01, 0.43, head); }
    if (s.acc === 'star') { mesh(ext(starShape(0.11, 0.05), 0.04), mat(0xffd36b, { e: 0xffb020, ei: 0.5 }), 0.3, 0.3, 0.18, head); }
    if (s.acc === 'brush') { const b = mesh(cyl(0.022, 0.022, 0.42, 8), WOOD, 0.36, 0.22, 0.0, head); b.rotation.z = -0.6; mesh(new T.ConeGeometry(0.035, 0.1, 8), INKM, 0.47, 0.04, 0.0, head).rotation.z = Math.PI - 0.6; }
    if (s.acc === 'heart') { mesh(ext(heartShape(0.08), 0.03), mat(C.pink), -0.3, 0.32, 0.2, head); }
    g.userData.body = body; return g;
  }
  const seatHome = id => { if (id === 'fin-chief') return chiefHome.clone(); const v = new T.Vector3(0, 0, 0.62); seats[id].localToWorld(v); return v; };
  const people = STAFF.filter(s => s.id === 'fin-chief' || seats[s.id]).map((s, i) => {
    const g = chibi(s); const home = seatHome(s.id); g.position.copy(home); g.rotation.y = 0;
    return { s, g, home, path: [], state: 'work', phase: i * 1.3, faceTo: 0, homeFace: 0 };
  });

  /* ---------- 名牌、對白 ---------- */
  const tagLayer = document.getElementById('scene-tags');
  people.forEach(p => {
    const el = document.createElement('button'); el.type = 'button'; el.className = 'ntag'; el.innerHTML = `<i style="background:#${p.s.color.toString(16).padStart(6, '0')}"></i>${p.s.name}<em>${p.s.desk}</em>`;
    el.onclick = () => window.dispatchEvent(new CustomEvent('tr:focus', { detail: p.s.id })); tagLayer.appendChild(el); p.tag = el;
    const b = document.createElement('div'); b.className = 'bubble off'; tagLayer.appendChild(b); p.bubble = b;
  });
  const v3 = new T.Vector3();
  function project(obj, dy) { v3.set(0, dy, 0); obj.localToWorld(v3); v3.project(camera); return [(v3.x + 1) / 2 * host.clientWidth, (1 - v3.y) / 2 * host.clientHeight]; }
  function say(id, text, ms = 5200) { const p = people.find(x => x.s.id === id); if (!p) return; people.forEach(q => { if (q !== p) q.bubble.classList.add('off'); }); p.bubble.textContent = text; p.bubble.classList.remove('off'); clearTimeout(p.bt); p.bt = setTimeout(() => p.bubble.classList.add('off'), ms); }

  /* ---------- 行為：上班、到議漂圈交流、回座 ---------- */
  const walkTo = (p, pts, after) => { p.path = pts.map(([x, z]) => new T.Vector3(x, 0, z)); p.state = 'walk'; p.after = after; };
  let inMeeting = false;
  function startMeeting() {
    if (inMeeting) return; inMeeting = true;
    people.forEach((p, i) => { const [sx, sz, f] = loungeSeats[i % loungeSeats.length]; walkTo(p, [[p.home.x, p.home.z + 0.9], [sx + (sx - LOUNGE.x) * 0.5, sz + (sz - LOUNGE.z) * 0.5 + 0.01], [sx, sz]], 'meet'); p.meetFace = f; });
    const lines = (DATA.debate && DATA.debate.length ? DATA.debate : DATA.talk.slice(0, 4));
    lines.forEach((l, i) => setTimeout(() => say(l.who, l.text, 5600), 6500 + i * 6000));
    setTimeout(() => { people.forEach(p => { const sx = p.g.position.x, sz = p.g.position.z; walkTo(p, [[sx + (sx - LOUNGE.x) * 0.5, sz + (sz - LOUNGE.z) * 0.5], [p.home.x, p.home.z + 0.9], [p.home.x, p.home.z]], 'work'); }); setTimeout(() => inMeeting = false, 8000); }, 8000 + lines.length * 6000);
  }
  let talkIdx = 0;
  function nextTalk() { if (inMeeting) return; const l = DATA.talk[talkIdx++ % DATA.talk.length]; say(l.who, l.text); }
  setTimeout(nextTalk, 900); setInterval(nextTalk, 5600);
  setTimeout(startMeeting, 45000); setInterval(startMeeting, 150000);
  window.TR3D = { say, people, meeting: startMeeting, view, placeCamera, scene };

  /* ---------- 操作：拖曳旋轉、滾輪／雙指縮放、點人、點鈴 ---------- */
  const el = renderer.domElement; let drag = null, pinch = null; el.style.touchAction = 'pan-y';
  el.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, yaw: view.yaw, pitch: view.pitch, moved: 0 }; });
  addEventListener('pointermove', e => { if (!drag || pinch) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved = Math.max(drag.moved, Math.abs(dx) + Math.abs(dy)); if (e.pointerType === 'touch' && Math.abs(dy) > Math.abs(dx)) return; view.yaw = drag.yaw - dx * 0.006; view.pitch = T.MathUtils.clamp(drag.pitch + dy * 0.004, 0.32, 1.2); placeCamera(); });
  addEventListener('pointerup', e => { if (drag && drag.moved < 6) click(e); drag = null; });
  el.addEventListener('wheel', e => { e.preventDefault(); view.zoom = T.MathUtils.clamp(view.zoom * (1 + Math.sign(e.deltaY) * 0.1), 6, 26); placeCamera(); }, { passive: false });
  el.addEventListener('touchstart', e => { if (e.touches.length === 2) pinch = { d: Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY), z: view.zoom }; }, { passive: true });
  el.addEventListener('touchmove', e => { if (pinch && e.touches.length === 2) { const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); view.zoom = T.MathUtils.clamp(pinch.z * pinch.d / d, 6, 26); placeCamera(); } }, { passive: true });
  el.addEventListener('touchend', () => { pinch = null; });
  const ray = new T.Raycaster(), mv = new T.Vector2(); let ring = 0;
  function click(e) {
    const r = el.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
    mv.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(mv, camera);
    if (ray.intersectObject(bell, true).length) { ring = 1; window.dispatchEvent(new CustomEvent('tr:bell')); return; }
    for (const l of lanterns) if (ray.intersectObject(l, true).length) { window.dispatchEvent(new CustomEvent('tr:stock', { detail: l.userData.r })); return; }
    for (const p of people) if (ray.intersectObject(p.g, true).length) { window.dispatchEvent(new CustomEvent('tr:focus', { detail: p.s.id })); return; }
  }
  window.TR3D.ring = () => { ring = 1; };

  /* ---------- 主迴圈 ---------- */
  const clock = new T.Clock(); const wp = waterGeo.attributes.position;
  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime, now = performance.now();
    for (const s of screens) if (now - s.last > s.every) { s.last = now; s.draw(s.g, s.cv.width, s.cv.height, now); s.tex.needsUpdate = true; }
    // 潮汐：漲跌越大，浪越大
    for (let i = 0; i < wp.count; i++) { const x = waterBase[i * 3], z = waterBase[i * 3 + 2], r = Math.hypot(x, z); wp.setY(i, Math.sin(r * 3.2 - t * 1.6) * amp * (r / PR) + Math.sin(x * 2.1 + t * 0.9) * amp * 0.4); }
    wp.needsUpdate = true; waterGeo.computeVertexNormals();
    lanterns.forEach(l => { const u = l.userData, drift = u.anchored ? 0 : Math.sin(t * 0.3 + u.phase) * 0.18, a = u.a + (u.anchored ? 0 : t * 0.05); l.position.x = POOL.x + Math.cos(a) * (u.rr + drift); l.position.z = POOL.z + Math.sin(a) * (u.rr + drift); l.position.y = 0.4 + Math.sin(t * 1.4 + u.phase) * amp * (u.anchored ? 0.4 : 1.3); u.flag.rotation.y = Math.sin(t * 2 + u.phase) * 0.4; if (u.tether) { const p = u.tether.geometry.attributes.position; p.setXYZ(0, l.position.x + 0.1, l.position.y + 0.14, l.position.z + 0.06); const dx = l.position.x - POOL.x, dz = l.position.z - POOL.z, d = Math.hypot(dx, dz) || 1; p.setXYZ(1, POOL.x + dx / d * (PR + 0.3), 0.42, POOL.z + dz / d * (PR + 0.3)); p.needsUpdate = true; } });
    wisps.forEach(w => { const u = w.userData, a = u.a + t * u.s; w.position.set(POOL.x + Math.cos(a) * u.r, 0.5 + Math.sin(t * 0.7 + u.a) * 0.04, POOL.z + Math.sin(a) * u.r); });
    if (ring > 0) { ring = Math.max(0, ring - dt * 0.35); bell.userData.sw.rotation.z = Math.sin(t * 14) * 0.45 * ring; }
    for (const p of people) {
      const { g } = p, ud = g.userData;
      if (p.state === 'walk' && p.path.length) {
        const tg = p.path[0], d = tg.clone().sub(g.position); d.y = 0; const len = d.length();
        if (len < 0.06) { p.path.shift(); if (!p.path.length) p.state = p.after; }
        else { g.position.addScaledVector(d.normalize(), Math.min(len, dt * 2.2)); p.faceTo = Math.atan2(d.x, d.z); }
        ud.body.position.y = Math.abs(Math.sin(t * 11 + p.phase)) * 0.07; ud.armL.rotation.x = Math.sin(t * 11) * 0.7; ud.armR.rotation.x = -Math.sin(t * 11) * 0.7;
      } else if (p.state === 'meet') { p.faceTo = p.meetFace; ud.body.position.y = 0.12 + Math.sin(t * 2 + p.phase) * 0.012; ud.armL.rotation.x = -0.5; ud.armR.rotation.x = -0.5 + Math.sin(t * 3 + p.phase) * 0.2; ud.head.rotation.z = Math.sin(t * 1.3 + p.phase) * 0.07; }
      else { p.faceTo = p.homeFace; ud.body.position.y = Math.sin(t * 2.2 + p.phase) * 0.02; ud.armL.rotation.x = -1.1 + Math.sin(t * 16 + p.phase) * 0.12; ud.armR.rotation.x = -1.1 + Math.cos(t * 15 + p.phase) * 0.12; ud.head.rotation.y = Math.sin(t * 0.5 + p.phase) * 0.25; ud.head.rotation.x = 0.08 + Math.sin(t * 0.9 + p.phase) * 0.04; ud.head.rotation.z = 0; }
      let dr = p.faceTo - g.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); g.rotation.y += dr * Math.min(1, dt * 8);
      const [x, y] = project(g, 2.0); p.tag.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
      let [bx, by] = project(g, 2.45); const hw = (p.bubble.offsetWidth || 200) / 2 + 8, sw = host.clientWidth; const cx = Math.min(Math.max(bx, hw), sw - hw); p.bubble.style.transform = `translate(${cx}px,${by}px) translate(-50%,-100%)`; p.bubble.style.setProperty('--tail', `${Math.max(14, Math.min(hw * 2 - 30, bx - cx + hw - 8))}px`);
    }
    renderer.render(scene, camera); requestAnimationFrame(frame);
  }
  scene.background = new T.Color(0xe9e2f4);
  resize(); requestAnimationFrame(frame);
})();
