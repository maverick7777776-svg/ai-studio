/* 8F 老闆辦公室與個人靜修書房：照真實主管辦公室、居家書房做法重做（2026-12-07 早，每日排程）
 *
 * 現實依據：
 * - 主管辦公室常見四區：工作區（主桌＋背後矮櫃 credenza，深 45–50 cm、高 72–75 cm）、
 *   訪客區（桌前兩張訪客椅，離桌緣約 90 cm）、小會議區（直徑 105–120 cm 圓桌配 4 椅，牆上視訊螢幕＋鏡頭）、
 *   休息洽談區（沙發＋茶几＋單椅）；收納靠牆做到頂的書櫃（下櫃上開架）、防火保險箱、橫式檔案櫃。
 *   吸音布板（織物包覆 2.5–5 cm）貼在硬牆面，降低迴響讓視訊清楚；門邊放衣帽架與傘架（高雄常下雨）。
 * - 居家書房：整面到頂書牆（層板深 28–35 cm、層距 30–35 cm，高處配滑軌梯）、書桌靠窗（側光、不反光），
 *   閱讀角＝扶手椅＋腳凳＋邊几＋弧形落地燈（閱讀約 300–500 lux、暖色 2700–3000 K），窗邊紗簾柔化日光；
 *   靜坐角用方墊（zabuton）＋圓蒲團（zafu），LED 蠟燭不用明火。
 * - 這間書房保留原本「用了解填滿房間」的個人元素，但全部改成真實尺寸：K 線改成牆上的裱框圖、看盤改成三螢幕、
 *   長笛放笛架（長 67 cm）、譜架、數位鋼琴、相機、手沖咖啡、啞鈴、籃球、小絨毛吉祥物（約 30 cm）放在扶手椅上。
 * 時間：螢幕只在台股盤中（平日 09:00–13:30）跑 K 線，其他時間顯示收盤摘要或休眠；燈具 17:30 後與陰天更亮；
 *   老闆辦公室的視訊螢幕讀 __office.BOOK 顯示老闆今天的會。
 * 做法：桌、櫃、椅交給 mergeStatic 合併；書（近千本）與接觸陰影用實例化（各 1 次繪製）。
 */
(function () {
  'use strict';
  const R = window.OFFICE_REALISM; if (!R) return;
  let T = null, G = null;
  const S = R.exec8 = { built: 0, books: 0, blobs: 0 };
  const Y0 = 0.125, PI = Math.PI;
  const tpMs = () => { const O = window.__office; return (O && O.WCLK ? O.WCLK.ms : Date.now()) + 8 * 3600e3; };
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
  const MS = new Map(); const std = o => { const k = JSON.stringify(o); if (!MS.has(k)) MS.set(k, new T.MeshStandardMaterial(Object.assign({ roughness: 0.6, metalness: 0 }, o))); return MS.get(k); };
  const GC = new Map(); const bg = (w, h, d) => { const k = w + ',' + h + ',' + d; if (!GC.has(k)) GC.set(k, new T.BoxGeometry(w, h, d)); return GC.get(k); };
  const CC = new Map(); const cg = (a, b, h, s) => { const k = [a, b, h, s].join(','); if (!CC.has(k)) CC.set(k, new T.CylinderGeometry(a, b, h, s)); return CC.get(k); };
  const box = (w, h, d, m, x, y, z, cast = true, par = G) => { const o = new T.Mesh(bg(w, h, d), m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; par.add(o); return o; };
  const cyl = (r1, r2, h, m, x, y, z, seg = 14, par = G) => { const o = new T.Mesh(cg(r1, r2, h, seg), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; par.add(o); return o; };
  const grp = (x, z, ry = 0, y = Y0) => { const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; G.add(g); return g; };
  function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; if (draw) draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.userData = { c }; return t; }
  const font = (x, px, wt = 800) => { x.font = `${wt} ${px}px "Noto Sans TC",sans-serif`; };
  const plane = (w, h, mat, x, y, z, ry = 0, par = G) => { const o = new T.Mesh(new T.PlaneGeometry(w, h), mat); o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = false; par.add(o); return o; };
  const glowMats = [];   // [material, 開燈強度]
  const glow = (col, k) => { const m = new T.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: k, roughness: 0.4 }); m.userData.keep = true; glowMats.push([m, k]); return m; };
  const poolMats = [];
  let M4, Q, V, SC, E; const vecs = () => { if (!M4) { M4 = new T.Matrix4(); Q = new T.Quaternion(); V = new T.Vector3(); SC = new T.Vector3(); E = new T.Euler(); } };

  /* ---------- 共用材質 ---------- */
  let MAT = null;
  function mats() {
    if (MAT) return MAT;
    const wood = canvasTex(512, 256, (x, w, h) => {   // 胡桃木直紋（寫實木紋：底色＋細紋＋年輪）
      x.fillStyle = '#5a3c27'; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 260; i++) { const y = Math.random() * h, a = 0.05 + Math.random() * 0.12; x.strokeStyle = `rgba(${Math.random() < 0.5 ? '30,18,10' : '120,84,56'},${a})`; x.lineWidth = 0.6 + Math.random() * 1.6; x.beginPath(); x.moveTo(0, y); for (let k = 0; k <= 8; k++) x.lineTo(k * w / 8, y + Math.sin(k * 0.9 + i) * 3); x.stroke(); }
    });
    wood.wrapS = wood.wrapT = T.RepeatWrapping;
    MAT = {
      walnut: new T.MeshStandardMaterial({ map: wood, roughness: 0.42, metalness: 0 }),
      oak: std({ color: 0xc49a6c, roughness: 0.55 }), brass: std({ color: 0xc9a25a, roughness: 0.28, metalness: 0.9 }),
      black: std({ color: 0x1d1e21, roughness: 0.45, metalness: 0.5 }), steel: std({ color: 0x8d9298, roughness: 0.35, metalness: 0.8 }),
      leather: std({ color: 0x3a2a22, roughness: 0.55 }), cognac: std({ color: 0x8a4f2a, roughness: 0.5 }), wool: std({ color: 0x7d7f78, roughness: 0.95 }),
      linen: std({ color: 0xd9d2c3, roughness: 0.95 }), sage: std({ color: 0x6e7d66, roughness: 0.95 }), navy: std({ color: 0x2c3a52, roughness: 0.9 }),
      panel: std({ color: 0x5b5f57, roughness: 0.98 }), panel2: std({ color: 0x8c8172, roughness: 0.98 }), white: std({ color: 0xf2f0ea, roughness: 0.5 }),
      stone: std({ color: 0xe9e6df, roughness: 0.25 }), glass: new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.25, depthWrite: false }),
      screenOff: std({ color: 0x0d0f12, roughness: 0.2, metalness: 0.3 }), paper: std({ color: 0xf6f3ea, roughness: 0.9 }), ceramic: std({ color: 0xf1eee6, roughness: 0.3 }),
      sheer: new T.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 1, transparent: true, opacity: 0.55, side: T.DoubleSide, depthWrite: false }),
    };
    MAT.walnut.userData.real = true;
    return MAT;
  }

  /* ---------- 實例化：書本、接觸陰影 ---------- */
  const BOOKS = [], BLOBS = [];
  const book = (x, y, z, w, h, d, ry, col) => BOOKS.push([x, y, z, w, h, d, ry, col]);
  const blob = (x, z, sx, sz, k = 0.55) => BLOBS.push([x, z, sx, sz, k]);
  function fillShelf(x0, x1, yb, z, ry, maxH, seed) {   // 一層書：高矮不一、偶爾一本斜靠、偶爾一段空位放擺飾
    const COL = [0x7b2d2a, 0x2f4a6b, 0x3e5b45, 0xc9b48a, 0x8a6a3e, 0x1f2a36, 0xe6dccb, 0x6b4a6e, 0xa3542f, 0x51606b, 0xd8b26a, 0x2b2b2b, 0xf0ebe0, 0x9b8c74];
    let x = x0 + 0.02, i = 0;
    while (x < x1 - 0.04) {
      const r = hash(seed + ':' + i++);
      if (r < 0.06) { x += 0.12 + r * 2; continue; }
      const w = 0.022 + hash(seed + 'w' + i) * 0.035, h = Math.min(maxH, 0.18 + hash(seed + 'h' + i) * 0.12), d = 0.15 + hash(seed + 'd' + i) * 0.07;
      if (x + w > x1 - 0.02) break;
      const lean = r > 0.97 ? 0.25 : 0;
      book(x + w / 2 + (lean ? h * 0.12 : 0), yb + h / 2 - (lean ? 0.01 : 0), z, w, h, d, lean, COL[Math.floor(hash(seed + 'c' + i) * COL.length)]);
      x += w + 0.002;
      if (lean) x += 0.06;
    }
  }
  function flushInstances() {
    vecs();
    if (BOOKS.length) {
      const o = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.72 }), BOOKS.length);
      BOOKS.forEach(([x, y, z, w, h, d, lean, col, ry2], i) => { o.setMatrixAt(i, M4.compose(V.set(x, y, z), Q.setFromEuler(E.set(0, 0, lean)), SC.set(w, h, d))); o.setColorAt(i, new T.Color(col)); });
      o.userData.keep = true; o.castShadow = true; o.receiveShadow = true; o.raycast = () => {}; G.add(o); o.computeBoundingSphere(); S.books = BOOKS.length;
    }
    if (BLOBS.length) {   // 接觸陰影（家具貼地處的暗邊，補即時陰影照不到的 AO）
      const tex = canvasTex(128, 128, (x) => { const gr = x.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.55, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); });
      const m = new T.MeshBasicMaterial({ map: tex, color: 0x000000, transparent: true, opacity: 0.42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
      const o = new T.InstancedMesh(new T.PlaneGeometry(1, 1), m, BLOBS.length);
      BLOBS.forEach(([x, z, sx, sz, k], i) => o.setMatrixAt(i, M4.compose(V.set(x, Y0 + 0.006, z), Q.setFromEuler(E.set(-PI / 2, 0, 0)), SC.set(sx * 1.25, sz * 1.25, 1))));
      o.userData.keep = true; o.castShadow = false; o.raycast = () => {}; o.renderOrder = 1; G.add(o); o.computeBoundingSphere(); S.blobs = BLOBS.length;
    }
  }
  function pool(x, z, rx, rz, k = 0.22, col = 0xffd9a8) {   // 燈下的光暈（暖光，開燈時才亮）
    const tex = canvasTex(128, 128, (c) => { const gr = c.createRadialGradient(64, 64, 2, 64, 64, 63); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, 128, 128); });
    const m = new T.MeshBasicMaterial({ map: tex, color: col, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, toneMapped: false });
    poolMats.push([m, k]); const o = plane(rx * 2, rz * 2, m, x, Y0 + 0.008, z); o.rotation.x = -PI / 2; o.userData.keep = true; o.renderOrder = 2; return o;
  }
  function rug(x, z, w, d, col, border) {
    const tex = canvasTex(256, 256, (c, W) => { c.fillStyle = col; c.fillRect(0, 0, W, W); for (let i = 0; i < 2200; i++) { c.fillStyle = `rgba(${Math.random() < 0.5 ? '0,0,0' : '255,255,255'},${0.02 + Math.random() * 0.04})`; c.fillRect(Math.random() * W, Math.random() * W, 2, 2); } c.strokeStyle = border; c.lineWidth = 10; c.strokeRect(14, 14, W - 28, W - 28); c.lineWidth = 2; c.strokeRect(30, 30, W - 60, W - 60); });
    const o = box(w, 0.012, d, new T.MeshStandardMaterial({ map: tex, roughness: 1 }), x, Y0 + 0.006, z, false); o.receiveShadow = true; return o;
  }

  /* ---------- 家具零件 ---------- */
  function armchair(x, z, ry, fab, wide = 0.8) {
    const c = grp(x, z, ry), M = mats();
    box(wide, 0.2, 0.78, fab, 0, 0.3, 0, true, c); box(wide - 0.16, 0.12, 0.62, fab, 0, 0.46, 0.04, true, c);
    box(wide, 0.5, 0.16, fab, 0, 0.6, -0.31, true, c); [-1, 1].forEach(s => box(0.12, 0.26, 0.74, fab, s * (wide / 2 - 0.06), 0.52, 0, true, c));
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => cyl(0.018, 0.014, 0.2, M.walnut, a * (wide / 2 - 0.08), 0.1, b * 0.3, 8, c));
    blob(x, z, wide + 0.15, 0.95); return c;
  }
  function chair(x, z, ry, fab, arm = false) {   // 會議椅／訪客椅：皮面＋金屬框
    const c = grp(x, z, ry), M = mats();
    box(0.5, 0.06, 0.48, fab, 0, 0.46, 0, true, c); const b = box(0.48, 0.42, 0.05, fab, 0, 0.74, -0.23, true, c); b.rotation.x = -0.12;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b2]) => cyl(0.012, 0.012, 0.44, M.black, a * 0.21, 0.22, b2 * 0.2, 6, c));
    if (arm) [-1, 1].forEach(s => box(0.04, 0.03, 0.4, M.black, s * 0.26, 0.64, -0.02, true, c));
    blob(x, z, 0.6, 0.6, 0.4); return c;
  }
  function taskChair(x, z, ry, fab) {
    const c = grp(x, z, ry), M = mats();
    box(0.5, 0.08, 0.48, fab, 0, 0.48, 0, true, c); const b = box(0.46, 0.6, 0.06, fab, 0, 0.86, -0.24, true, c); b.rotation.x = -0.1;
    cyl(0.025, 0.025, 0.38, M.black, 0, 0.26, 0, 8, c); cyl(0.32, 0.32, 0.03, M.black, 0, 0.06, 0, 5, c);
    blob(x, z, 0.7, 0.7, 0.4); return c;
  }
  function plantPot(x, z, h, H) { if (H && H.makePlant) H.makePlant(G, x, z, h); blob(x, z, 0.6, 0.6, 0.5); }
  function floorLamp(x, z, armDir = 1) {   // 弧形落地燈：大理石座＋黃銅弧臂＋布罩
    const M = mats(), c = grp(x, z, 0);
    cyl(0.17, 0.19, 0.06, M.stone, 0, 0.03, 0, 20, c); cyl(0.012, 0.012, 1.55, M.brass, 0, 0.8, 0, 8, c);
    const arm = box(0.012, 0.012, 0.75, M.brass, 0, 1.6, armDir * 0.3, false, c); arm.rotation.x = armDir * 0.5;
    cyl(0.14, 0.2, 0.22, M.linen, 0, 1.6, armDir * 0.68, 18, c); const bulb = cyl(0.09, 0.09, 0.02, glow(0xfff0d0, 1.6), 0, 1.5, armDir * 0.68, 12, c); bulb.castShadow = false;
    pool(x, z + armDir * 0.68, 1.0, 1.0, 0.28); blob(x, z, 0.4, 0.4, 0.5);
  }
  function deskLamp(x, y, z, ry = 0) {
    const M = mats(), c = grp(x, z, ry, y);
    cyl(0.07, 0.08, 0.02, M.brass, 0, 0.01, 0, 14, c); cyl(0.008, 0.008, 0.4, M.brass, 0, 0.21, 0, 6, c);
    cyl(0.06, 0.1, 0.13, std({ color: 0x2d4a3a, roughness: 0.3, metalness: 0.3 }), 0, 0.4, 0.04, 16, c); cyl(0.05, 0.05, 0.01, glow(0xfff0d0, 1.4), 0, 0.335, 0.04, 10, c).castShadow = false;
    pool(x, z, 0.55, 0.55, 0.18);
  }
  function frame(w, h, tex, x, y, z, ry) {   // 裱框畫：木框＋白卡紙＋畫面
    const M = mats(), c = grp(x, z, ry, y);
    box(w + 0.08, h + 0.08, 0.03, M.black, 0, 0, 0, false, c); plane(w, h, M.paper, 0, 0, 0.016, 0, c);
    const art = new T.MeshStandardMaterial({ map: tex, roughness: 0.6 }); art.userData.real = true; plane(w * 0.8, h * 0.8, art, 0, 0, 0.018, 0, c); return c;
  }

  /* ---------- 畫面貼圖 ---------- */
  const SCR = { list: [], key: '' };
  function klineArt() {   // 牆上的裱框 K 線圖（以前是房間裡的巨大 K 棒雕塑）
    return canvasTex(512, 360, (x, w, h) => {
      x.fillStyle = '#f5f1e8'; x.fillRect(0, 0, w, h); let p = 200; const pts = [];
      for (let i = 0; i < 34; i++) { const o = p, c = p + (hash('k' + i) - 0.46) * 34, hi = Math.max(o, c) + hash('h' + i) * 14, lo = Math.min(o, c) - hash('l' + i) * 14, X = 24 + i * 14, y = v => h - v;
        x.strokeStyle = '#3a3530'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(X, y(hi)); x.lineTo(X, y(lo)); x.stroke(); x.fillStyle = c >= o ? '#c8453b' : '#2f7d5c'; x.fillRect(X - 4, y(Math.max(o, c)), 8, Math.max(2, Math.abs(c - o))); p = c; pts.push([X, y(c)]); }
      x.strokeStyle = '#c99a2e'; x.lineWidth = 2.5; x.beginPath(); pts.forEach(([a, b], i) => { const m = pts.slice(Math.max(0, i - 4), i + 1), av = m.reduce((s, q) => s + q[1], 0) / m.length; i ? x.lineTo(a, av) : x.moveTo(a, av); }); x.stroke();
      x.fillStyle = '#3a3530'; font(x, 18, 600); x.fillText('耐心，等價格走到價值裡', 24, 30);
    });
  }
  function screenTex() { return canvasTex(384, 216); }
  function drawScreen(t, kind, ms) {
    const x = t.userData.c.getContext('2d'), W = 384, Hh = 216, d = new Date(ms), wd = d.getUTCDay(), h = d.getUTCHours() + d.getUTCMinutes() / 60;
    const open = wd > 0 && wd < 6 && h >= 9 && h < 13.5, after = wd > 0 && wd < 6 && h >= 13.5 && h < 22, dayKey = Math.floor(ms / 864e5);
    x.fillStyle = '#0d1117'; x.fillRect(0, 0, W, Hh);
    if (!open && !after) { x.fillStyle = '#1a2230'; font(x, 22, 600); x.fillText(String(d.getUTCHours()).padStart(2, '0') + ':' + String(d.getUTCMinutes()).padStart(2, '0'), 150, 118); t.needsUpdate = true; return 0.25; }
    const n = open ? Math.max(4, Math.floor((h - 9) * 12)) : 54, s = dayKey + kind;
    let p = 120; x.strokeStyle = '#263041'; x.lineWidth = 1; for (let i = 1; i < 5; i++) { x.beginPath(); x.moveTo(0, i * 43); x.lineTo(W, i * 43); x.stroke(); }
    for (let i = 0; i < n; i++) { const o = p, c = p + (hash(s + 'c' + i) - 0.48) * 9, X = 8 + i * 6.8; x.strokeStyle = c >= o ? '#ef5350' : '#26a69a'; x.beginPath(); x.moveTo(X, Hh - Math.max(o, c) - 6 - hash(s + 'h' + i) * 5); x.lineTo(X, Hh - Math.min(o, c) + 6); x.stroke(); x.fillStyle = x.strokeStyle; x.fillRect(X - 2.2, Hh - Math.max(o, c), 4.4, Math.max(1.5, Math.abs(c - o))); p = Math.max(40, Math.min(190, c)); }
    x.fillStyle = '#c9d1d9'; font(x, 13, 600); x.fillText(open ? '盤中（模擬）' : '收盤（模擬）', 8, 16); t.needsUpdate = true; return 1;
  }
  function drawAgenda(t, ms) {
    const x = t.userData.c.getContext('2d'), W = 640, Hh = 360, d = new Date(ms), h = d.getUTCHours() + d.getUTCMinutes() / 60, O = window.__office, B = O && O.BOOK;
    x.fillStyle = '#10151d'; x.fillRect(0, 0, W, Hh); x.fillStyle = '#e9e4d8'; font(x, 30); x.fillText('今日行程', 30, 52);
    font(x, 26, 600); x.textAlign = 'right'; x.fillText(String(d.getUTCHours()).padStart(2, '0') + ':' + String(d.getUTCMinutes()).padStart(2, '0'), W - 30, 52); x.textAlign = 'left';
    const mine = B ? B.list.filter(b => b.host && (b.host.role.id === 'boss' || (b.members || []).some(m => m.role.id === 'boss'))) : [];
    const f = v => String(Math.floor(v)).padStart(2, '0') + ':' + String(Math.round(v % 1 * 60)).padStart(2, '0');
    if (!mine.length) { x.fillStyle = '#8b96a5'; font(x, 24, 600); x.fillText(d.getUTCDay() % 6 === 0 ? '週末，沒有排會' : '今天沒有排會', 30, 130); }
    mine.slice(0, 5).forEach((b, i) => { const now = h >= b.start && h < b.end, past = h >= b.end; x.fillStyle = now ? '#e35d6a' : past ? '#5b6573' : '#c9d1db'; font(x, 24, now ? 800 : 600); x.fillText(`${f(b.start)}–${f(b.end)}　${b.topic}${now ? '（進行中）' : ''}`, 30, 120 + i * 46); });
    x.fillStyle = '#5b6573'; font(x, 18, 500); x.fillText('視訊：鏡頭在螢幕上緣，入座即可加入', 30, Hh - 26); t.needsUpdate = true;
  }

  /* ---------- 老闆辦公室 ---------- */
  function buildBoss(r, g, H) {
    G = g; const M = mats(), { x0, x1, z0, z1 } = r, wall = z0 + 0.12;
    // 西側：到頂書櫃（下門片櫃 0.8 m＋上開架四層）
    const bx0 = x0 + 0.25, bW = 3.6, bD = 0.38, bz = wall + bD / 2, bH = 2.6;
    box(bW, 0.8, bD, M.walnut, bx0 + bW / 2, Y0 + 0.4, bz); for (let i = 0; i < 4; i++) box(0.012, 0.6, 0.01, M.brass, bx0 + 0.45 + i * 0.9, Y0 + 0.55, bz + bD / 2 + 0.006, false);
    [0, bW / 3, bW * 2 / 3, bW].forEach(o => box(0.03, bH - 0.8, bD, M.walnut, bx0 + o, Y0 + 0.8 + (bH - 0.8) / 2, bz));
    box(bW, 0.025, bD, M.walnut, bx0 + bW / 2, Y0 + bH, bz); box(bW, bH - 0.8, 0.012, M.walnut, bx0 + bW / 2, Y0 + 0.8 + (bH - 0.8) / 2, wall + 0.006, false);
    for (let k = 0; k < 4; k++) { const yb = Y0 + 0.82 + k * 0.45; box(bW, 0.025, bD, M.walnut, bx0 + bW / 2, yb, bz, false); for (let b = 0; b < 3; b++) fillShelf(bx0 + b * bW / 3 + 0.02, bx0 + (b + 1) * bW / 3 - 0.02, yb + 0.013, bz + 0.03, 0, 0.38, 'bk' + k + b); }
    blob(bx0 + bW / 2, bz, bW + 0.2, 0.7);
    // 主桌背後：矮櫃（credenza）＋上方掛老闆的舵輪（真實尺寸 0.9 m）
    const deskX = -11.12, credZ = wall + 0.25;
    box(2.1, 0.68, 0.5, M.walnut, deskX, Y0 + 0.4, credZ); box(2.12, 0.03, 0.52, M.stone, deskX, Y0 + 0.755, credZ); box(2.0, 0.06, 0.4, M.black, deskX, Y0 + 0.03, credZ, false);
    [-0.7, 0, 0.7].forEach(o => box(0.3, 0.012, 0.01, M.brass, deskX + o, Y0 + 0.62, credZ + 0.256, false));
    deskLamp(deskX - 0.7, Y0 + 0.77, credZ); frame(0.32, 0.24, klineArt(), deskX + 0.55, Y0 + 0.92, credZ - 0.05, 0).rotation.x = -0.15;
    cyl(0.06, 0.05, 0.16, M.ceramic, deskX + 0.15, Y0 + 0.85, credZ, 14); blob(deskX, credZ, 2.3, 0.7);
    if (typeof window.buildProp === 'function') { try { const w = window.buildProp('wheel'); if (w) { w.scale.setScalar(1.2); w.position.set(deskX, Y0 + 1.75, wall + 0.06); G.add(w); } } catch (e) { /* 舊零件不在就略過 */ } }
    // 桌前兩張訪客椅（離桌緣約 0.9 m）
    chair(deskX - 0.45, -4.6, PI - 0.15, M.cognac, true); chair(deskX + 0.45, -4.6, PI + 0.15, M.cognac, true);
    // 秘書桌後：橫式檔案櫃×2＋防火保險箱＋吸音布板
    const secX = -7.37; [-0.55, 0.55].forEach(o => { box(1.0, 1.05, 0.48, M.white, secX + o, Y0 + 0.525, wall + 0.24); for (let k = 0; k < 3; k++) box(0.9, 0.012, 0.01, M.steel, secX + o, Y0 + 0.25 + k * 0.33, wall + 0.485, false); });
    blob(secX, wall + 0.24, 2.3, 0.7);
    box(0.5, 0.62, 0.5, std({ color: 0x3b3e43, roughness: 0.35, metalness: 0.6 }), secX - 1.45, Y0 + 0.31, wall + 0.27); cyl(0.05, 0.05, 0.03, M.steel, secX - 1.45, Y0 + 0.4, wall + 0.53, 16).rotation.x = PI / 2; blob(secX - 1.45, wall + 0.27, 0.6, 0.6);
    [[-1.0, M.panel], [0, M.panel2], [1.0, M.panel]].forEach(([o, m]) => box(0.9, 1.1, 0.04, m, secX + o, Y0 + 1.75, wall + 0.02, false));
    // 小會議區（東側）：Ø1.1 m 圓桌＋4 椅＋牆上視訊螢幕＋吊燈
    const mx = x1 - 2.4, mz = -6.4;
    rug(mx, mz, 3.0, 3.0, '#4b4f4a', '#2e302c');
    cyl(0.55, 0.55, 0.035, M.walnut, mx, Y0 + 0.74, mz, 32); cyl(0.05, 0.05, 0.7, M.black, mx, Y0 + 0.37, mz, 10); cyl(0.3, 0.32, 0.03, M.black, mx, Y0 + 0.02, mz, 24); blob(mx, mz, 1.3, 1.3, 0.45);
    [0, 1, 2, 3].forEach(i => { const a = i * PI / 2 + PI / 4; chair(mx + Math.sin(a) * 0.85, mz + Math.cos(a) * 0.85, a + PI, M.leather); });
    const agT = canvasTex(640, 360); const tv = plane(1.42, 0.8, new T.MeshStandardMaterial({ map: agT, emissive: 0xffffff, emissiveMap: agT, emissiveIntensity: 0.85, roughness: 0.3 }), mx, Y0 + 1.55, wall + 0.05);
    tv.userData.keep = true; box(1.46, 0.84, 0.04, M.black, mx, Y0 + 1.55, wall + 0.025, false); [-0.35, 0.35].forEach(o => { box(0.05, 1.5, 0.04, M.black, mx + o, Y0 + 0.75, wall + 0.0, false); box(0.06, 0.03, 0.6, M.black, mx + o, Y0 + 0.03, wall + 0.25, false); cyl(0.025, 0.025, 0.03, M.black, mx + o, Y0 + 0.015, wall + 0.52, 8); }); blob(mx, wall + 0.25, 1.0, 0.65, 0.4);   // 行動電視架（會議室常用，靠牆放） box(0.14, 0.03, 0.04, M.black, mx, Y0 + 1.99, wall + 0.06, false);   // 邊框＋視訊鏡頭
    box(0.9, 0.06, 0.08, M.black, mx, Y0 + 1.08, wall + 0.06, false);   // 聲霸
    SCR.agenda = agT;
    cyl(0.003, 0.003, 0.9, M.black, mx, 2.95, mz, 4); cyl(0.32, 0.32, 0.04, M.black, mx, 2.5, mz, 28); cyl(0.3, 0.3, 0.01, glow(0xfff2dc, 1.2), mx, 2.475, mz, 28).castShadow = false; pool(mx, mz, 1.3, 1.3, 0.16);
    // 休息洽談區（西側近走廊）：三人沙發靠西牆、茶几、單椅
    const sx = x0 + 0.65, sz = -4.6;
    rug(sx + 1.4, sz, 3.0, 2.6, '#8a7d6b', '#5e5446');
    const sofa = grp(sx, sz, PI / 2); box(2.1, 0.22, 0.9, M.wool, 0, 0.32, 0, true, sofa); [-0.68, 0, 0.68].forEach(o => box(0.66, 0.12, 0.72, M.wool, o, 0.49, 0.06, true, sofa)); box(2.1, 0.5, 0.2, M.wool, 0, 0.62, -0.36, true, sofa); [-1, 1].forEach(s => box(0.16, 0.3, 0.9, M.wool, s * 0.98, 0.55, 0, true, sofa));
    [-0.7, 0.55].forEach((o, i) => { const p = box(0.4, 0.38, 0.12, i ? M.sage : M.navy, o, 0.68, -0.2, true, sofa); p.rotation.x = -0.2; });
    blob(sx, sz, 1.1, 2.3);
    box(1.1, 0.03, 0.6, M.stone, sx + 1.35, Y0 + 0.42, sz); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => box(0.03, 0.4, 0.03, M.brass, sx + 1.35 + a * 0.5, Y0 + 0.2, sz + b * 0.25, false)); blob(sx + 1.35, sz, 1.2, 0.7, 0.4);
    box(0.24, 0.04, 0.18, M.navy, sx + 1.2, Y0 + 0.455, sz - 0.05, false); cyl(0.09, 0.07, 0.05, M.ceramic, sx + 1.55, Y0 + 0.46, sz + 0.1, 16);
    armchair(sx + 2.35, sz, -PI / 2, M.cognac);
    floorLamp(sx + 0.15, sz - 1.35, 1);
    // 門邊：衣帽架＋傘架；兩盆大型植栽
    const coat = grp(x0 + 0.5, z1 - 0.55); cyl(0.2, 0.22, 0.03, M.black, 0, 0.015, 0, 16, coat); cyl(0.015, 0.015, 1.75, M.black, 0, 0.88, 0, 8, coat); [0, 1, 2, 3].forEach(i => { const hk = box(0.18, 0.015, 0.015, M.black, Math.cos(i * PI / 2) * 0.09, 1.72, Math.sin(i * PI / 2) * 0.09, false, coat); hk.rotation.y = i * PI / 2; });
    box(0.3, 1.1, 0.12, M.navy, 0.12, 1.1, 0, true, coat).rotation.z = 0.05; blob(x0 + 0.5, z1 - 0.55, 0.5, 0.5);
    cyl(0.12, 0.12, 0.5, M.steel, x0 + 0.95, Y0 + 0.25, z1 - 0.45, 16); cyl(0.012, 0.012, 0.85, M.navy, x0 + 0.95, Y0 + 0.5, z1 - 0.45, 6).rotation.z = 0.08;
    plantPot(x1 - 0.55, wall + 0.45, 1.4, H); plantPot(x0 + 4.25, wall + 0.4, 1.3, H);
    S.built |= 1;
  }

  /* ---------- 個人靜修書房 ---------- */
  function buildStudy(r, g, H) {
    G = g; const M = mats(), { x0, x1, z0, z1 } = r, wall = z0 + 0.12;
    // 書牆：x 4.4 → 東牆，深 0.33 m、層距 0.34 m、到頂 2.7 m，配滑軌梯
    const sx0 = x0 + 5.4, sx1 = x1 - 0.25, sD = 0.33, sz = wall + sD / 2, bays = Math.round((sx1 - sx0) / 0.9), bw = (sx1 - sx0) / bays;
    box(sx1 - sx0, 2.7, 0.015, M.oak, (sx0 + sx1) / 2, Y0 + 1.35, wall + 0.008, false);
    for (let b = 0; b <= bays; b++) box(0.025, 2.7, sD, M.oak, sx0 + b * bw, Y0 + 1.35, sz);
    for (let k = 0; k < 8; k++) { const yb = Y0 + 0.08 + k * 0.34; box(sx1 - sx0, 0.022, sD, M.oak, (sx0 + sx1) / 2, yb, sz, false); if (k < 7) for (let b = 0; b < bays; b++) { if (k === 3 && b % 3 === 1) continue; fillShelf(sx0 + b * bw + 0.015, sx0 + (b + 1) * bw - 0.015, yb + 0.011, sz + 0.02, 0, 0.3, 'st' + k + '-' + b); } }
    box(sx1 - sx0, 0.02, 0.02, M.black, (sx0 + sx1) / 2, Y0 + 2.55, wall + sD + 0.06, false);   // 梯子滑軌
    const lad = grp(sx0 + bw * 3.2, wall + sD + 0.45); [-0.2, 0.2].forEach(o => { const rl = box(0.04, 2.6, 0.04, M.oak, o, 1.3, 0, true, lad); rl.rotation.x = -0.17; }); for (let k = 0; k < 7; k++) { const st = box(0.4, 0.025, 0.08, M.oak, 0, 0.3 + k * 0.33, -0.05 - k * 0.056, false, lad); }
    blob((sx0 + sx1) / 2, sz + 0.05, sx1 - sx0 + 0.2, 0.7);
    // 留空的格子放擺飾：相機、地球儀、小盆栽
    const nook = k => sx0 + (k + 0.5) * bw, ny = Y0 + 0.08 + 3 * 0.34 + 0.012;
    { const c = grp(nook(1), sz + 0.03, 0.3, ny); box(0.14, 0.09, 0.07, M.black, 0, 0.045, 0, false, c); cyl(0.032, 0.034, 0.06, M.black, 0, 0.045, 0.06, 14, c).rotation.x = PI / 2; }
    { cyl(0.012, 0.02, 0.08, M.brass, nook(4), ny + 0.04, sz, 8); const gl = new T.Mesh(new T.SphereGeometry(0.09, 20, 14), std({ color: 0x6f8fa8, roughness: 0.5 })); gl.position.set(nook(4), ny + 0.17, sz); G.add(gl); }
    cyl(0.06, 0.05, 0.1, M.ceramic, nook(7), ny + 0.05, sz, 12); { const lf = new T.Mesh(new T.SphereGeometry(0.08, 10, 8), M.sage); lf.position.set(nook(7), ny + 0.15, sz); lf.scale.set(1, 0.8, 1); G.add(lf); }
    // 靠窗書桌（側光）：1.6 m 實木桌＋三螢幕看盤＋檯燈，窗邊紗簾
    const dx = x0 + 2.4, dz = wall + 0.75;
    box(1.6, 0.04, 0.75, M.walnut, dx, Y0 + 0.73, dz); [-0.76, 0.76].forEach(o => box(0.04, 0.71, 0.68, M.black, dx + o, Y0 + 0.355, dz)); blob(dx, dz, 1.8, 0.95);
    box(0.9, 0.003, 0.35, std({ color: 0x2a2b2e, roughness: 0.95 }), dx, Y0 + 0.752, dz + 0.12, false);   // 桌墊
    box(0.44, 0.015, 0.14, M.white, dx, Y0 + 0.76, dz + 0.16, false); box(0.16, 0.012, 0.1, M.white, dx + 0.36, Y0 + 0.758, dz + 0.16, false);
    cyl(0.02, 0.02, 0.45, M.black, dx, Y0 + 0.97, dz - 0.3, 8);
    [-0.56, 0, 0.56].forEach((o, i) => { const t = screenTex(), m = new T.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.9, roughness: 0.3 }); m.userData.keep = true;
      const c = grp(dx + o, dz - 0.18, -o * 0.55, Y0 + 1.07); box(0.56, 0.33, 0.025, M.black, 0, 0, 0, false, c); plane(0.54, 0.31, m, 0, 0, 0.0135, 0, c).userData.keep = true; SCR.list.push({ t, m, kind: i }); });
    deskLamp(dx - 0.65, Y0 + 0.75, dz + 0.05, 0.4);
    cyl(0.045, 0.04, 0.1, M.ceramic, dx + 0.62, Y0 + 0.8, dz + 0.2, 14);
    taskChair(dx + 0.05, dz + 0.75, PI + 0.1, M.leather);
    // 閱讀角：扶手椅＋腳凳＋邊几＋弧形落地燈（暖光 2700 K），椅上放小吉祥物
    const rx = x0 + 7.4, rz = -6.0;
    rug(rx + 0.3, rz + 0.2, 3.6, 2.6, '#6d5f78', '#4a3f55');
    armchair(rx, rz, PI * 0.82, std({ color: 0x8a6c55, roughness: 0.7 }), 0.86);
    const ot = box(0.55, 0.36, 0.45, std({ color: 0x8a6c55, roughness: 0.7 }), rx - 0.35, Y0 + 0.2, rz + 0.85); blob(rx - 0.35, rz + 0.85, 0.6, 0.5);
    cyl(0.22, 0.22, 0.03, M.walnut, rx + 0.75, Y0 + 0.55, rz - 0.1, 24); cyl(0.02, 0.02, 0.53, M.brass, rx + 0.75, Y0 + 0.27, rz - 0.1, 8); cyl(0.16, 0.16, 0.015, M.brass, rx + 0.75, Y0 + 0.01, rz - 0.1, 20); blob(rx + 0.75, rz - 0.1, 0.45, 0.45);
    [0, 1, 2].forEach(i => box(0.2 - i * 0.01, 0.03, 0.14, [M.navy, M.sage, std({ color: 0xa3542f, roughness: 0.7 })][i], rx + 0.75, Y0 + 0.582 + i * 0.03, rz - 0.1, false).rotation.y = i * 0.3);
    floorLamp(rx + 0.65, rz - 0.55, 1);
    { const pl = grp(rx - 0.05, rz + 0.05, PI * 0.82, Y0 + 0.52); const fz = std({ color: 0xfbf3e2, roughness: 1 }), pu = std({ color: 0x9a7bd6, roughness: 1 });   // 小絨毛吉祥物（奶油白＋紫），約 30 cm
      const bd = new T.Mesh(new T.SphereGeometry(0.13, 18, 14), fz); bd.position.y = 0.12; bd.scale.set(1, 0.95, 0.9); pl.add(bd);
      [-1, 1].forEach(s => { const e = new T.Mesh(new T.SphereGeometry(0.045, 10, 8), pu); e.position.set(s * 0.1, 0.23, 0); pl.add(e); const ey = new T.Mesh(new T.SphereGeometry(0.016, 8, 6), std({ color: 0x3a2a5c, roughness: 0.3 })); ey.position.set(s * 0.045, 0.14, 0.11); pl.add(ey); }); }
    { const bk = grp(rx - 0.35, rz + 0.85, 0.5, Y0 + 0.39); box(0.17, 0.025, 0.24, M.paper, 0.09, 0.01, 0, false, bk).rotation.z = -0.08; box(0.17, 0.025, 0.24, M.paper, -0.09, 0.01, 0, false, bk).rotation.z = 0.08; }
    // 靜坐角：方墊＋圓蒲團＋矮几上的 LED 蠟燭
    const mx = x0 + 3.0, mz = -4.3;
    box(0.8, 0.05, 0.8, M.navy, mx, Y0 + 0.025, mz, false); cyl(0.2, 0.2, 0.16, std({ color: 0x3f4a3a, roughness: 1 }), mx, Y0 + 0.13, mz, 24); blob(mx, mz, 0.95, 0.95, 0.35);
    box(0.55, 0.025, 0.3, M.walnut, mx, Y0 + 0.28, mz - 0.75); [-1, 1].forEach(s => box(0.04, 0.26, 0.26, M.walnut, mx + s * 0.24, Y0 + 0.14, mz - 0.75, false));
    cyl(0.035, 0.035, 0.08, M.ceramic, mx - 0.1, Y0 + 0.335, mz - 0.75, 12); const flame = cyl(0.008, 0.012, 0.025, glow(0xffb44a, 2.2), mx - 0.1, Y0 + 0.39, mz - 0.75, 8); flame.castShadow = false; S.flame = flame;
    cyl(0.05, 0.05, 0.02, M.brass, mx + 0.12, Y0 + 0.302, mz - 0.75, 16);   // 頌缽
    // 音樂角（東南）：數位鋼琴靠東牆、譜架、長笛放笛架
    const px = x1 - 0.35, pz = -4.2;
    const pi = grp(px, pz, -PI / 2); box(1.36, 0.1, 0.36, M.black, 0, 0.78, 0, true, pi); box(1.3, 0.02, 0.15, M.white, 0, 0.84, 0.1, false, pi); for (let k = 0; k < 36; k++) if ([1, 3, 6, 8, 10].includes(k % 12)) box(0.014, 0.02, 0.08, M.black, -0.63 + k * 0.036, 0.858, 0.06, false, pi);
    [-0.64, 0.64].forEach(o => box(0.04, 0.74, 0.34, M.black, o, 0.37, 0, true, pi)); box(1.3, 0.25, 0.02, M.black, 0, 0.98, -0.15, false, pi); box(0.6, 0.3, 0.005, M.paper, 0, 1.0, -0.13, false, pi); blob(px, pz, 0.5, 1.45);
    const bench = grp(px - 0.75, pz, -PI / 2); box(0.6, 0.05, 0.32, M.black, 0, 0.5, 0, true, bench); [-0.26, 0.26].forEach(o => box(0.04, 0.48, 0.3, M.black, o, 0.24, 0, false, bench)); blob(px - 0.75, pz, 0.45, 0.65);
    const ms = grp(px - 0.9, pz + 1.3, -2.2); cyl(0.008, 0.008, 1.1, M.black, 0, 0.55, 0, 6, ms); [0, 1, 2].forEach(i => { const lg = cyl(0.006, 0.006, 0.35, M.black, Math.cos(i * 2.1) * 0.12, 0.14, Math.sin(i * 2.1) * 0.12, 6, ms); lg.rotation.set(Math.sin(i * 2.1) * 0.6, 0, -Math.cos(i * 2.1) * 0.6); });
    box(0.46, 0.32, 0.012, M.black, 0, 1.15, 0, false, ms).rotation.x = -0.3; box(0.42, 0.3, 0.004, M.paper, 0, 1.155, 0.012, false, ms).rotation.x = -0.3;
    const fs = grp(px - 0.3, pz + 1.0, 0); cyl(0.09, 0.09, 0.015, M.black, 0, 0.008, 0, 12, fs); cyl(0.01, 0.012, 0.2, M.black, 0, 0.1, 0, 6, fs); cyl(0.0095, 0.0095, 0.67, M.steel, 0, 0.42, 0, 10, fs); for (let k = 0; k < 6; k++) cyl(0.012, 0.012, 0.006, M.steel, 0, 0.3 + k * 0.06, 0.008, 8, fs).rotation.x = PI / 2;
    // 運動角：瑜伽墊、啞鈴架、籃球（球網袋）
    const fx = x1 - 1.6, fz = z1 - 0.7;
    const mat2 = box(0.61, 0.006, 1.83, std({ color: 0x4f6b78, roughness: 0.95 }), fx - 1.4, Y0 + 0.004, fz - 0.6, false); mat2.rotation.y = PI / 2;
    box(0.5, 0.3, 0.25, M.black, fx, Y0 + 0.15, fz); [[-0.12, 0.33], [0.12, 0.33]].forEach(([o, y]) => { const d = cyl(0.013, 0.013, 0.3, M.steel, fx + o, Y0 + y, fz, 8); d.rotation.z = PI / 2; [-1, 1].forEach(s => { const p = cyl(0.045, 0.045, 0.05, M.black, fx + o + s * 0.13, Y0 + y, fz, 14); p.rotation.z = PI / 2; }); });
    blob(fx, fz, 0.6, 0.4); { const ball = new T.Mesh(new T.SphereGeometry(0.12, 20, 14), std({ color: 0xc8662e, roughness: 0.75 })); ball.position.set(fx + 0.55, Y0 + 0.12, fz); ball.castShadow = true; G.add(ball); blob(fx + 0.55, fz, 0.3, 0.3, 0.6); }
    // 西牆（與老闆辦公室共用）：矮邊櫃上手沖咖啡組，牆上裱框 K 線圖與一張照片
    const cx2 = x0 + 0.3, cz2 = -3.6;
    box(0.45, 0.8, 1.6, M.walnut, cx2, Y0 + 0.4, cz2); box(0.47, 0.025, 1.62, M.stone, cx2, Y0 + 0.81, cz2); blob(cx2, cz2, 0.6, 1.75);
    cyl(0.06, 0.07, 0.14, M.steel, cx2, Y0 + 0.895, cz2 - 0.45, 14); { const sp = cyl(0.006, 0.01, 0.16, M.steel, cx2 + 0.05, Y0 + 0.92, cz2 - 0.36, 6); sp.rotation.x = -0.9; }   // 細口壺
    box(0.12, 0.22, 0.14, M.black, cx2, Y0 + 0.935, cz2 - 0.1); cyl(0.05, 0.045, 0.08, M.glass, cx2, Y0 + 0.865, cz2 + 0.15, 14); cyl(0.07, 0.04, 0.07, M.ceramic, cx2, Y0 + 0.94, cz2 + 0.15, 14);   // 磨豆機、分享壺、濾杯
    [0, 1].forEach(i => cyl(0.04, 0.035, 0.08, M.ceramic, cx2 + (i ? 0.1 : -0.08), Y0 + 0.865, cz2 + 0.45, 12));
    frame(1.0, 0.7, klineArt(), x0 + 0.05, Y0 + 1.65, cz2 - 0.15, PI / 2);
    frame(0.42, 0.56, canvasTex(168, 224, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9fb6c9'); gr.addColorStop(0.6, '#e8d7b8'); gr.addColorStop(1, '#6d7a5c'); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.fillStyle = '#3d4a36'; x.beginPath(); x.moveTo(0, h * 0.7); for (let i = 0; i <= 8; i++) x.lineTo(i * w / 8, h * (0.62 + Math.sin(i * 1.3) * 0.05)); x.lineTo(w, h); x.lineTo(0, h); x.fill(); }), x0 + 0.05, Y0 + 1.65, cz2 + 0.75, PI / 2);
    plantPot(x0 + 4.9, wall + 0.45, 1.4, H); plantPot(x1 - 0.55, z1 - 1.9, 1.1, H);
    S.built |= 2;
  }

  /* ---------- 掛勾與時間 ---------- */
  let pending = 0;
  R.norug = R.norug || new Set(); R.norug.add('boss'); R.norug.add('myroom');
  R.deco = R.deco || {};
  const prevB = R.deco.bossroom, prevM = R.deco.myroom;
  const done = (g) => { if (++pending === 2) flushInstances(); return true; };
  // 書與陰影要等兩間都蓋好才合成一份實例（同一樓層群組）
  R.deco.bossroom = (r, g, h) => { if (r.id !== 'boss') return prevB ? prevB(r, g, h) : false; T = h.T; vecs(); buildBoss(r, g, h); return done(g); };
  R.deco.myroom = (r, g, h) => { if (r.id !== 'myroom') return prevM ? prevM(r, g, h) : false; T = h.T; vecs(); buildStudy(r, g, h); return done(g); };
  let F8 = -1;
  R.zone({ id: 'exec-8f', floor_tag: '8F', tick(t, dt, focus) {
    if (S.built !== 3) return;
    if (F8 < 0 && R.ctx && R.ctx.FLOORS) F8 = R.ctx.FLOORS.findIndex(f => f.tag === '8F');
    const ms = tpMs(), d = new Date(ms), hr = d.getUTCHours() + d.getUTCMinutes() / 60, mk = Math.floor(ms / 60e3);
    const on = hr >= 7.5 && hr < 23 ? (hr >= 17.5 || hr < 8.5 ? 1 : 0.55) : 0;
    if (on !== S.on) { S.on = on; glowMats.forEach(([m, k]) => { m.emissiveIntensity = on ? k * (0.6 + on * 0.4) : 0.02; }); poolMats.forEach(([m, k]) => { m.opacity = k * on; }); }
    if (S.flame) S.flame.scale.y = 0.85 + Math.sin(t * 7.3) * 0.08 + Math.sin(t * 13.1) * 0.05;
    if (focus !== undefined && focus !== F8 && SCR.key) return;   // 不在 8F 時畫面不重畫（第一次一定畫）
    if (mk === SCR.key) return; SCR.key = mk;
    SCR.list.forEach(s => { const k = drawScreen(s.t, s.kind, ms); s.m.emissiveIntensity = 0.9 * k; });
    if (SCR.agenda) drawAgenda(SCR.agenda, ms);
  } });
})();
