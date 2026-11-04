/* 漂域・萬錨行 工作室：F5「心象層」（概念圖樓層）
 * 依 Quan 給的三個提示詞（人生博物館、腦內模型屋、用你對我的了解填滿這個房間），
 * 把工作室對 Quan 的理解做成四個房間。不放真人圖、不放姓名與文字標語。
 * 由 office3d.js 透過 window.OFFICE_EXT 呼叫：floors（樓層資料）、textures（畫貼圖）、decorate（擺設）、tick（動畫）。
 * 他理解的 Quan：萬象股界（台股教育 × 奇幻浮島世界觀）、短波段與均線（匯通寶典）、半導體與晶圓、
 * AI 虛擬工作室與 23 位 Q 版角色、奶油白／黑／紫的圓潤絨毛畫風、長笛與鋼琴、海報與紙紋、相機、健身、貓。
 */
(function () {
'use strict';
const ANIM = [];
let H;

const floors = [
  { n: 5, name: '心象層', note: '人生博物館・腦內模型屋・滿滿的房間・概念圖展廊', rooms: [
    { id: 'museum', name: '人生博物館', row: 'back', x: [-16.5, -1], deco: 'museum', col: 0xf3e6c8 },
    { id: 'dollhouse', name: '腦內模型屋', row: 'back', x: [-1, 13.5], deco: 'dollhouse', col: 0xd8c3a0 },
    { id: 'myroom', name: '滿滿的房間', row: 'front', x: [-16.5, -1], deco: 'myroom', col: 0xc9b5f3 },
    { id: 'gallery', name: '概念圖展廊', row: 'front', x: [-1, 13.5], deco: 'gallery', col: 0xbfd9f2 },
  ] },
];

/* ---------- 貼圖：全部 canvas 畫，沒有字 ---------- */
function textures(h) {
  H = h; const { TEX, cvs, star5, cloud, rand, TAU } = h;
  const sky = (x, w, hh, stops) => { const g = x.createLinearGradient(0, 0, 0, hh); stops.forEach(([o, c]) => g.addColorStop(o, c)); x.fillStyle = g; x.fillRect(0, 0, w, hh); };
  const island = (x, cx, cy, s, castle) => {
    x.fillStyle = '#3b2f55'; x.beginPath(); x.moveTo(cx - s, cy); x.quadraticCurveTo(cx - s * 0.5, cy + s * 0.5, cx - s * 0.1, cy + s * 1.1); x.quadraticCurveTo(cx + s * 0.3, cy + s * 0.5, cx + s, cy); x.closePath(); x.fill();
    x.fillStyle = '#5c4a7d'; x.beginPath(); x.moveTo(cx - s * 0.7, cy + 4); x.quadraticCurveTo(cx - s * 0.2, cy + s * 0.5, cx - s * 0.1, cy + s * 0.9); x.lineTo(cx + s * 0.1, cy + 4); x.fill();
    x.fillStyle = '#7fbf8a'; x.beginPath(); x.ellipse(cx, cy, s, s * 0.16, 0, 0, TAU); x.fill();
    x.strokeStyle = 'rgba(160,230,255,.9)'; x.lineWidth = s * 0.06; x.beginPath(); x.moveTo(cx + s * 0.55, cy + 2); x.quadraticCurveTo(cx + s * 0.62, cy + s * 0.6, cx + s * 0.58, cy + s * 1.4); x.stroke();
    if (castle) { x.fillStyle = '#f4ecdc'; [[-0.35, 0.5], [-0.1, 0.8], [0.18, 0.62], [0.4, 0.4]].forEach(([dx, hh]) => { const bx = cx + dx * s, bw = s * 0.16, bh = s * hh; x.fillRect(bx - bw / 2, cy - bh, bw, bh); x.fillStyle = '#9a7bd6'; x.beginPath(); x.moveTo(bx - bw * 0.7, cy - bh); x.lineTo(bx, cy - bh - bw * 1.4); x.lineTo(bx + bw * 0.7, cy - bh); x.fill(); x.fillStyle = '#ffd98a'; x.fillRect(bx - bw * 0.15, cy - bh * 0.6, bw * 0.3, bw * 0.4); x.fillStyle = '#f4ecdc'; }); }
  };
  // 浮島奇幻世界（萬象股界的世界觀）
  TEX.cIsland = cvs(512, 384, (x, w, hh) => {
    sky(x, w, hh, [[0, '#2b2350'], [0.45, '#9a7bd6'], [0.8, '#f3a6c4'], [1, '#ffd9a0']]);
    for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(255,255,240,${rand(0.3, 0.9)})`; x.fillRect(rand(0, w), rand(0, hh * 0.4), 2, 2); }
    x.fillStyle = '#ffe9b0'; x.beginPath(); x.arc(380, 120, 34, 0, TAU); x.fill();
    cloud(x, 110, 300, 140, 'rgba(255,240,250,.85)'); cloud(x, 420, 320, 160, 'rgba(255,235,220,.85)');
    island(x, 250, 200, 120, true); island(x, 90, 120, 45); island(x, 430, 230, 40);
  });
  // 黃昏城市與高鐵（台灣、半導體城市）
  TEX.cCity = cvs(512, 384, (x, w, hh) => {
    sky(x, w, hh, [[0, '#3a3170'], [0.5, '#e89ab8'], [0.75, '#ffcf9a'], [1, '#2a2f55']]);
    x.fillStyle = '#5a4a7a'; x.beginPath(); x.moveTo(0, 230); x.quadraticCurveTo(120, 170, 220, 220); x.quadraticCurveTo(330, 160, 512, 215); x.lineTo(512, 260); x.lineTo(0, 260); x.fill();
    for (let i = 0; i < 26; i++) { const bx = i * 20 + rand(-3, 3), bh = rand(30, 90); x.fillStyle = '#2b2846'; x.fillRect(bx, 270 - bh, 18, bh); x.fillStyle = 'rgba(255,217,138,.85)'; for (let k = 0; k < 6; k++) if (Math.random() < 0.5) x.fillRect(bx + 3 + (k % 2) * 8, 270 - bh + 6 + Math.floor(k / 2) * 12, 4, 5); }
    x.fillStyle = '#2b2846'; [[300, 26, 120], [306, 14, 150], [310, 6, 180]].forEach(([bx, bw, bh]) => x.fillRect(bx - bw / 2 + 10, 270 - bh, bw, bh));
    sky(x, 0, 0, []); x.fillStyle = '#3f6fa8'; x.fillRect(0, 270, w, 114); x.fillStyle = 'rgba(255,207,154,.5)'; for (let i = 0; i < 18; i++) x.fillRect(rand(0, w), rand(276, 380), rand(20, 60), 2);
    x.fillStyle = '#d9dbe6'; x.fillRect(0, 300, w, 6); for (let i = 0; i < 9; i++) x.fillRect(i * 60 + 20, 306, 6, 40);
    x.fillStyle = '#fbf8f2'; x.beginPath(); x.moveTo(60, 286); x.lineTo(330, 286); x.quadraticCurveTo(372, 288, 380, 300); x.lineTo(60, 300); x.fill(); x.fillStyle = '#46a3d9'; x.fillRect(60, 292, 300, 3);
  });
  // K 線與 5/10/20 均線（匯通寶典）
  TEX.cKline = cvs(512, 320, (x, w, hh) => {
    x.fillStyle = '#0b1736'; x.fillRect(0, 0, w, hh); x.strokeStyle = '#1b2d5e'; x.lineWidth = 1; for (let i = 1; i < 8; i++) { x.beginPath(); x.moveTo(0, i * 40); x.lineTo(w, i * 40); x.stroke(); }
    let p = 200; const closes = [];
    for (let i = 0; i < 30; i++) { const o = p, c = p + rand(-22, 18) - (i > 12 ? 4 : -1); const hi = Math.min(o, c) - rand(4, 16), lo = Math.max(o, c) + rand(4, 16); const up = c < o; x.strokeStyle = x.fillStyle = up ? '#ff5a6e' : '#3ff0a0'; const cx = 12 + i * 16.5; x.lineWidth = 2; x.beginPath(); x.moveTo(cx, hi); x.lineTo(cx, lo); x.stroke(); x.fillRect(cx - 5, Math.min(o, c), 10, Math.max(3, Math.abs(c - o))); p = Math.max(40, Math.min(290, c)); closes.push(p); }
    [[5, '#ffd23f'], [10, '#46d9c0'], [20, '#c9b5f3']].forEach(([n, col]) => { x.strokeStyle = col; x.lineWidth = 3; x.beginPath(); closes.forEach((_, i) => { if (i < n - 1) return; const a = closes.slice(i - n + 1, i + 1).reduce((s, v) => s + v, 0) / n; const cx = 12 + i * 16.5; i === n - 1 ? x.moveTo(cx, a) : x.lineTo(cx, a); }); x.stroke(); });
  });
  // 晶圓
  TEX.cWafer = cvs(512, 512, (x, w) => {
    x.fillStyle = '#1d1b22'; x.fillRect(0, 0, w, w); x.save(); x.beginPath(); x.arc(256, 256, 240, 0, Math.PI * 2); x.clip();
    const g = x.createLinearGradient(0, 0, 512, 512); ['#ff7fae', '#ffd23f', '#46d9c0', '#5b9cf0', '#9a7bd6', '#ff7fae'].forEach((c, i) => g.addColorStop(i / 5, c)); x.fillStyle = g; x.fillRect(0, 0, w, w);
    x.strokeStyle = 'rgba(20,20,40,.55)'; x.lineWidth = 2; for (let i = 0; i < 512; i += 24) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 512); x.moveTo(0, i); x.lineTo(512, i); x.stroke(); }
    const s = x.createRadialGradient(180, 160, 10, 256, 256, 260); s.addColorStop(0, 'rgba(255,255,255,.55)'); s.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = s; x.fillRect(0, 0, w, w); x.restore();
    x.strokeStyle = '#c9ccd6'; x.lineWidth = 8; x.beginPath(); x.arc(256, 256, 240, 0, Math.PI * 2); x.stroke();
  });
  // 全息世界地圖
  TEX.cMap = cvs(512, 512, (x, w) => {
    const g = x.createRadialGradient(256, 256, 20, 256, 256, 256); g.addColorStop(0, '#0f4a5c'); g.addColorStop(1, '#06162a'); x.fillStyle = g; x.fillRect(0, 0, w, w);
    x.strokeStyle = 'rgba(63,240,208,.55)'; x.lineWidth = 3; [80, 150, 220, 250].forEach(r => { x.beginPath(); x.arc(256, 256, r, 0, Math.PI * 2); x.stroke(); });
    x.fillStyle = 'rgba(63,240,208,.45)'; [[170, 200, 60, 40], [300, 190, 80, 50], [230, 300, 40, 60], [350, 300, 50, 30], [140, 320, 30, 40]].forEach(([cx, cy, a, b]) => { x.beginPath(); x.ellipse(cx, cy, a, b, rand(0, 3), 0, Math.PI * 2); x.fill(); });
    x.fillStyle = '#ffd23f'; for (let i = 0; i < 14; i++) { x.beginPath(); x.arc(rand(120, 400), rand(140, 380), 5, 0, Math.PI * 2); x.fill(); }
  });
  // Q 版女孩（彩圖師的初作：奶油白長髮、紫眼）
  TEX.cQgirl = cvs(384, 512, (x, w, hh) => {
    sky(x, w, hh, [[0, '#f4ecdc'], [1, '#e3d4f5']]);
    for (let i = 0; i < 10; i++) star5(x, rand(20, 364), rand(20, 200), rand(6, 12), 'rgba(232,195,106,.7)');
    x.fillStyle = '#fbf3e2'; x.beginPath(); x.ellipse(192, 250, 150, 170, 0, 0, Math.PI * 2); x.fill(); x.fillRect(42, 250, 300, 220);
    x.fillStyle = '#2a2731'; x.beginPath(); x.moveTo(110, 420); x.quadraticCurveTo(192, 380, 274, 420); x.lineTo(300, 512); x.lineTo(84, 512); x.fill();
    x.fillStyle = '#f9dccb'; x.beginPath(); x.ellipse(192, 270, 110, 105, 0, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#fbf3e2'; x.beginPath(); x.moveTo(82, 250); x.quadraticCurveTo(120, 150, 192, 160); x.quadraticCurveTo(270, 150, 302, 250); x.quadraticCurveTo(250, 200, 192, 215); x.quadraticCurveTo(130, 200, 82, 250); x.fill();
    [150, 234].forEach(ex => { x.fillStyle = '#3a2a5c'; x.beginPath(); x.ellipse(ex, 285, 24, 32, 0, 0, Math.PI * 2); x.fill(); x.fillStyle = '#9a7bd6'; x.beginPath(); x.ellipse(ex, 295, 18, 20, 0, 0, Math.PI * 2); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(ex - 8, 274, 9, 0, Math.PI * 2); x.arc(ex + 9, 300, 4, 0, Math.PI * 2); x.fill(); });
    x.fillStyle = 'rgba(243,166,196,.6)'; [128, 256].forEach(ex => { x.beginPath(); x.ellipse(ex, 330, 18, 9, 0, 0, Math.PI * 2); x.fill(); });
    x.strokeStyle = '#7a2a3a'; x.lineWidth = 4; x.beginPath(); x.arc(192, 330, 10, 0.2 * Math.PI, 0.8 * Math.PI); x.stroke();
    x.fillStyle = '#9a7bd6'; x.beginPath(); x.ellipse(268, 175, 26, 14, 0.5, 0, Math.PI * 2); x.ellipse(300, 190, 14, 22, 0.2, 0, Math.PI * 2); x.fill();
  });
  // 樂譜（長笛與鋼琴）
  TEX.cSheet = cvs(384, 256, (x, w, hh) => {
    x.fillStyle = '#fffaf0'; x.fillRect(0, 0, w, hh); x.strokeStyle = '#6e4b3b'; x.lineWidth = 1.5;
    for (let s = 0; s < 3; s++) for (let l = 0; l < 5; l++) { x.beginPath(); x.moveTo(16, 40 + s * 72 + l * 8); x.lineTo(368, 40 + s * 72 + l * 8); x.stroke(); }
    x.fillStyle = '#2a2731'; for (let s = 0; s < 3; s++) for (let i = 0; i < 12; i++) { const nx = 40 + i * 27, ny = 40 + s * 72 + Math.floor(rand(0, 9)) * 4; x.beginPath(); x.ellipse(nx, ny, 5, 4, -0.4, 0, Math.PI * 2); x.fill(); x.fillRect(nx + 4, ny - 22, 1.5, 22); }
  });
}

/* ---------- 擺設 ---------- */
function anim(o, fn) { o.traverse(c => { c.userData.keep = true; }); ANIM.push({ o, fn, y0: o.position.y, r0: o.rotation.y }); return o; }
function decorate(r, g, h) {
  H = h; const { T, TEX, C, mesh, rbox, cyl, sph, clay, fuzz, gloss, lumpy, texBox, makePlant, lamp, sofa, miniChair, rand, TAU } = h;
  const { cx, cz, x0, x1, z0, z1, outZ, inZ, sgn } = r;
  const glow = (c, ei = 1.4) => clay(c, { e: c, ei });
  const glass = new T.MeshPhysicalMaterial({ color: 0xe6f4ff, transparent: true, opacity: 0.32, roughness: 0.05, depthWrite: false });
  const gold = clay(C.gold, { r: 0.3, m: 0.6 });
  const marble = gloss(0xfbf6ec);
  const frame = (tex, w, hh, x, y, z, ry = 0, em = 0.25) => { const m = texBox(g, w, hh, 0.14, tex, x, y, z, C.gold, em); m.rotation.y = ry; return m; };
  const floatIsland = (parent, x, y, z, s) => {
    const fi = new T.Group(); fi.position.set(x, y, z); fi.scale.setScalar(s); parent.add(fi);
    const rock = mesh(lumpy(new T.ConeGeometry(1, 1.6, 9, 3), 0.12, 4), clay(0x5c4a7d), 0, -0.8, 0, fi); rock.rotation.x = Math.PI;
    mesh(cyl(1.05, 1.0, 0.25, 18), clay(0x8cc98f, { r: 0.9 }), 0, 0.05, 0, fi);
    [[-0.4, 0.5, 0.2], [0.1, 0.8, -0.2], [0.45, 0.45, 0.25]].forEach(([dx, hh, dz]) => { mesh(cyl(0.14, 0.16, hh, 10), clay(C.cream), dx, 0.18 + hh / 2, dz, fi); mesh(new T.ConeGeometry(0.2, 0.32, 10), clay(C.purple), dx, 0.18 + hh + 0.16, dz, fi); });
    mesh(lumpy(sph(0.3, 10, 8), 0.1, 6), clay(C.sage2), -0.65, 0.35, -0.3, fi);
    const wf = mesh(cyl(0.07, 0.12, 1.4, 8), clay(0x9fe4ff, { e: 0x46c9f0, ei: 0.8, t: true, op: 0.8 }), 0.75, -0.55, 0.2, fi); wf.castShadow = false;
    return fi;
  };
  const candle = (x, z, hh, up, w = 0.5, y0 = 0.1) => { const col = up ? 0xff5a6e : 0x3ff0a0; mesh(rbox(w, hh, w, Math.min(0.08, w * 0.2)), clay(col, { e: col, ei: 0.75, r: 0.4 }), x, y0 + hh / 2, z, g); mesh(cyl(w * 0.08, w * 0.08, hh * 1.35, 6), clay(col, { e: col, ei: 1.2 }), x, y0 + hh / 2, z, g); };

  switch (r.deco) {
    case 'museum': {   // 人生博物館：白色大理石圓廳、玻璃穹頂感、收藏櫃、中央地球儀與浮島
      mesh(cyl(Math.min(r.w, r.d) * 0.48, Math.min(r.w, r.d) * 0.48, 0.05, 40), marble, cx, 0.13, cz, g).castShadow = false;
      const wallM = clay(0xfbf3e2, { r: 0.6 });
      mesh(rbox(r.w - 0.4, 5.2, 0.35, 0.1), wallM, cx, 2.7, z0 + 0.25, g); mesh(rbox(0.35, 5.2, r.d - 0.4, 0.1), wallM, x0 + 0.25, 2.7, cz, g);
      mesh(rbox(r.w - 0.3, 0.18, 0.5, 0.06), gold, cx, 5.35, z0 + 0.3, g); mesh(rbox(0.5, 0.18, r.d - 0.3, 0.06), gold, x0 + 0.3, 5.35, cz, g);
      [[TEX.cIsland, cx - 4.2], [TEX.cKline, cx], [TEX.cCity, cx + 4.2]].forEach(([t, x]) => frame(t, 3.2, 2.3, x, 3.1, z0 + 0.5));
      [-1, 1].forEach(s => { for (let i = 0; i < 3; i++) mesh(cyl(0.05, 0.05, 0.1, 8), glow(0xffe1a0, 2), cx + s * 6.3, 4.6 - i * 1.4, z0 + 0.5, g); });
      const side = texBox(g, 2.6, 3.4, 0.12, TEX.cQgirl, x0 + 0.5, 2.6, cz + 0.4, C.gold, 0.25); side.rotation.y = Math.PI / 2;
      // 中央展台：地球儀＋浮島＋金色環
      mesh(cyl(2.0, 2.2, 0.5, 36), marble, cx, 0.35, cz, g); mesh(new T.TorusGeometry(2.1, 0.06, 8, 48), gold, cx, 0.62, cz, g).rotation.x = Math.PI / 2;
      const globe = anim(mesh(sph(0.95, 32, 24), clay(0x5b9cf0, { e: 0x2a5ab0, ei: 0.35, r: 0.35 }), cx, 2.1, cz, g), (o, t) => { o.rotation.y = t * 0.3; });
      [0, 1, 2].forEach(i => { const c = mesh(lumpy(sph(0.32, 10, 8), 0.2, 5, i), clay(0x8cc98f), 0, 0, 0, globe); c.position.setFromSphericalCoords(0.84, 0.9 + i * 0.5, i * 2.1); c.scale.set(1, 0.4, 1); c.lookAt(0, 0, 0); });
      const ring = mesh(new T.TorusGeometry(1.25, 0.04, 8, 40), gold, cx, 2.1, cz, g); ring.rotation.set(Math.PI / 2.4, 0, 0.3);
      mesh(cyl(0.12, 0.25, 1.0, 10), gold, cx, 1.1, cz, g);
      // 懸吊的星球與月亮
      [[cx - 3, 4.6, cz + 1, 0.55, 0xfff1c2, 1.1], [cx + 2.4, 5.0, cz - 1.5, 0.35, 0xc9b5f3, 0.6], [cx + 3.8, 4.2, cz + 1.8, 0.28, 0xf3a6c4, 0.6], [cx - 1, 5.3, cz - 2.6, 0.22, 0x9fe4ff, 0.8]].forEach(([x, y, z, rr, c, ei], i) => {
        const pl = anim(new T.Group(), (o, t) => { o.position.y = o.userData.y0 + Math.sin(t * 0.7 + i) * 0.15; }); pl.position.set(x, y, z); pl.userData.y0 = y; g.add(pl);
        mesh(sph(rr, 24, 16), clay(c, { e: c, ei }), 0, 0, 0, pl); mesh(cyl(0.012, 0.012, 6 - y + 0.5, 4), gold, 0, (6 - y + 0.5) / 2 + rr, 0, pl).castShadow = false; });
      // 收藏櫃：金牛、Q 版公仔、相機、浮島模型
      const vit = (x, z, fill) => { mesh(rbox(1.2, 0.9, 1.2, 0.08), marble, x, 0.55, z, g); mesh(rbox(1.24, 0.05, 1.24, 0.02), gold, x, 1.02, z, g); const gl = mesh(new T.BoxGeometry(1.1, 1.2, 1.1), glass, x, 1.65, z, g); gl.castShadow = false; gl.renderOrder = 3; mesh(rbox(1.2, 0.05, 1.2, 0.02), gold, x, 2.27, z, g); fill(x, 1.05, z); };
      vit(x0 + 2.0, z0 + 2.0, (x, y, z) => { const b = new T.Group(); b.position.set(x, y + 0.3, z); b.rotation.y = 0.6; g.add(b); mesh(cap(0.2, 0.45), gold, 0, 0.05, 0, b).rotation.z = Math.PI / 2; mesh(sph(0.17, 14, 10), gold, 0.38, 0.12, 0, b); [-1, 1].forEach(s => { mesh(cyl(0.035, 0.035, 0.3, 6), gold, -0.18, -0.2, s * 0.1, b); mesh(cyl(0.035, 0.035, 0.3, 6), gold, 0.2, -0.2, s * 0.1, b); const hn = mesh(new T.ConeGeometry(0.04, 0.22, 8), gold, 0.42, 0.3, s * 0.12, b); hn.rotation.x = s * 0.6; }); });
      vit(x0 + 2.0, z1 - 1.6, (x, y, z) => { mesh(sph(0.26, 20, 14), clay(0xfbf3e2), x, y + 0.6, z, g); mesh(cyl(0.18, 0.24, 0.42, 14), clay(C.black), x, y + 0.22, z, g); [-1, 1].forEach(s => { mesh(sph(0.055, 10, 8), clay(0x3a2a5c), x + s * 0.09, y + 0.6, z + 0.22, g); mesh(sph(0.11, 10, 8), fuzz(C.purple, C.lav), x + s * 0.2, y + 0.82, z, g); }); });
      vit(cx + 4.6, z0 + 2.0, (x, y, z) => { mesh(rbox(0.6, 0.4, 0.3, 0.06), clay(C.black, { r: 0.4 }), x, y + 0.25, z, g); mesh(cyl(0.14, 0.14, 0.24, 18), clay(0x2a2731, { r: 0.2, m: 0.4 }), x, y + 0.25, z + 0.24, g).rotation.x = Math.PI / 2; mesh(cyl(0.1, 0.1, 0.02, 18), clay(0x6a8ad0, { r: 0.05, m: 0.6 }), x, y + 0.25, z + 0.37, g).rotation.x = Math.PI / 2; });
      vit(cx + 4.6, z1 - 1.6, (x, y, z) => floatIsland(g, x, y + 0.75, z, 0.32));
      // 螺旋梯（通往夢想的上層）
      for (let i = 0; i < 14; i++) { const a = i * 0.45, st = mesh(rbox(1.3, 0.12, 0.45, 0.04), marble, 0, 0, 0, g); st.position.set(x1 - 2.2 + Math.cos(a) * 0.9, 0.3 + i * 0.32, z0 + 2.1 + Math.sin(a) * 0.9); st.rotation.y = -a; }
      mesh(cyl(0.18, 0.18, 4.9, 12), gold, x1 - 2.2, 2.5, z0 + 2.1, g);
      makePlant(g, x0 + 1.0, z1 - 0.7, 1.3); makePlant(g, x1 - 0.8, z1 - 0.7, 1.2);
      break; }

    case 'dollhouse': {   // 腦內模型屋：木頭底座上的剖面模型屋，裡面是交易台、K 棒森林、晶圓、浮島與高鐵
      const hx = cx - 0.2, hz = cz - 0.4, W = 10, D = 6.4;
      mesh(rbox(W + 0.8, 0.55, D + 0.8, 0.12), clay(C.wood, { r: 0.6 }), hx, 0.38, hz, g); mesh(rbox(W + 0.9, 0.08, D + 0.9, 0.03), clay(C.wood2), hx, 0.68, hz, g);
      const by = 0.72, hgt = 5.0, wallM = clay(0xf1e4cc, { r: 0.85 });
      floorPatch(g, W, D, hx, by, hz, TEX.wood);
      mesh(rbox(W, hgt, 0.22, 0.05), wallM, hx, by + hgt / 2, hz - D / 2, g); mesh(rbox(0.22, hgt, D, 0.05), wallM, hx - W / 2, by + hgt / 2, hz, g);
      mesh(rbox(W + 0.3, 0.25, 0.4, 0.06), clay(0x4a4652), hx, by + hgt, hz - D / 2, g); mesh(rbox(0.4, 0.25, D + 0.3, 0.06), clay(0x4a4652), hx - W / 2, by + hgt, hz, g);
      mesh(rbox(0.35, hgt + 0.2, 0.35, 0.06), clay(0x4a4652), hx + W / 2, by + hgt / 2, hz - D / 2, g); mesh(rbox(0.35, hgt + 0.2, 0.35, 0.06), clay(0x4a4652), hx - W / 2, by + hgt / 2, hz + D / 2, g);
      // 大窗（黃昏城市）與圓窗
      texBox(g, 3.6, 2.8, 0.1, TEX.cCity, hx + 2.6, by + 2.6, hz - D / 2 + 0.16, 0x4a4652, 0.7);
      const rw = mesh(new T.TorusGeometry(0.65, 0.09, 10, 32), clay(0x4a4652), hx - 1.0, by + 4.0, hz - D / 2 + 0.16, g);
      mesh(new T.CircleGeometry(0.62, 32), clay(0xffc89a, { e: 0xff9a7a, ei: 0.8 }), hx - 1.0, by + 4.0, hz - D / 2 + 0.13, g).castShadow = false;
      [[TEX.cIsland, hx - 4.88, by + 2.8, hz + 1.2], [TEX.cIsland, hx - 4.88, by + 1.4, hz - 1.6]].forEach(([t, x, y, z]) => { const p = texBox(g, 1.5, 1.1, 0.06, t, x, y, z, C.gold, 0.2); p.rotation.y = Math.PI / 2; });
      // 夾層與欄杆、樓梯
      const mz = by + 2.5; mesh(rbox(4.2, 0.22, 2.8, 0.05), clay(C.wood, { r: 0.6 }), hx - W / 2 + 2.1, mz, hz - D / 2 + 1.4, g);
      for (let i = 0; i <= 8; i++) mesh(cyl(0.02, 0.02, 0.5, 6), clay(C.black), hx - W / 2 + 0.3 + i * 0.48, mz + 0.35, hz - D / 2 + 2.75, g);
      mesh(rbox(4.0, 0.05, 0.05, 0.02), clay(C.black), hx - W / 2 + 2.2, mz + 0.6, hz - D / 2 + 2.75, g);
      for (let i = 0; i < 9; i++) mesh(rbox(0.9, 0.12, 0.42, 0.03), clay(C.wood2), hx - W / 2 + 0.6, by + 0.1 + i * 0.27, hz + D / 2 - 0.4 - i * 0.36, g);
      // 夾層：小交易桌
      mesh(rbox(2.4, 0.08, 0.8, 0.03), clay(C.wood2), hx - W / 2 + 2.0, mz + 0.6, hz - D / 2 + 0.6, g);
      [-0.75, 0, 0.75].forEach(dx => texBox(g, 0.68, 0.42, 0.04, TEX.cKline, hx - W / 2 + 2.0 + dx, mz + 0.95, hz - D / 2 + 0.4, C.black, 0.9));
      miniChair(g, hx - W / 2 + 2.0, hz - D / 2 + 1.3, Math.PI, C.black);
      // 一樓：K 棒森林
      [[0.4, 1.4, 1], [0.9, 2.2, 0], [1.4, 1.8, 1], [1.9, 3.0, 0], [2.4, 2.4, 1], [2.9, 3.4, 0], [3.4, 2.0, 1]].forEach(([dx, hh, up], i) => candle(hx - 1.6 + dx, hz - D / 2 + 1.0 + (i % 2) * 0.5, hh, up, 0.32, by));
      // 全息地圖桌
      mesh(cyl(1.0, 1.1, 0.5, 32), clay(C.black, { r: 0.35 }), hx + 0.6, by + 0.25, hz + 0.8, g);
      const holo = mesh(new T.CircleGeometry(0.95, 40), new T.MeshStandardMaterial({ map: TEX.cMap, emissive: 0xffffff, emissiveMap: TEX.cMap, emissiveIntensity: 0.9 }), hx + 0.6, by + 0.52, hz + 0.8, g); holo.rotation.x = -Math.PI / 2; holo.castShadow = false;
      anim(mesh(new T.TorusGeometry(1.05, 0.03, 8, 48), glow(0x3ff0d0, 1.6), hx + 0.6, by + 0.75, hz + 0.8, g), (o, t) => { o.rotation.x = Math.PI / 2; o.rotation.z = t * 0.6; o.position.y = o.userData.y + Math.sin(t * 1.5) * 0.05; }).userData.y = by + 0.75;
      // 晶圓立架
      const wf = texBox(g, 1.9, 1.9, 0.06, TEX.cWafer, hx + 3.6, by + 1.6, hz + 0.3, C.silver, 0.35); wf.rotation.y = -0.5;
      mesh(cyl(0.06, 0.1, 0.7, 8), clay(C.silver, { m: 0.5, r: 0.3 }), hx + 3.6, by + 0.35, hz + 0.3, g);
      // 架上小浮島、懶骨頭與貓、高鐵
      mesh(rbox(1.8, 0.1, 0.8, 0.03), clay(C.wood2), hx + 3.2, by + 3.2, hz - D / 2 + 0.5, g); anim(floatIsland(g, hx + 3.2, by + 3.75, hz - D / 2 + 0.6, 0.35), (o, t) => { o.position.y = by + 3.75 + Math.sin(t * 1.1) * 0.06; });
      const bean = mesh(lumpy(sph(0.7, 16, 12), 0.08, 5), fuzz(0x2a2731, 0x9a7bd6), hx - 3.0, by + 0.4, hz + 0.6, g); bean.scale.set(1.2, 0.6, 1);
      const cat = mesh(lumpy(sph(0.32, 14, 10), 0.06, 6), fuzz(0xf3d9b0, C.white), hx - 2.9, by + 0.85, hz + 0.6, g); cat.scale.set(1.3, 0.75, 1); [-1, 1].forEach(s => mesh(new T.ConeGeometry(0.08, 0.16, 6), fuzz(0xf3d9b0, C.white), hx - 2.6, by + 1.05, hz + 0.6 + s * 0.12, g));
      const train = new T.Group(); train.position.set(hx - W / 2 - 0.1, 0.72, hz + D / 2 + 0.25); g.add(train);
      for (let k = 0; k < 3; k++) { mesh(rbox(1.0, 0.3, 0.28, 0.1), clay(C.white, { r: 0.4 }), 0.6 + k * 1.05, 0.16, 0, train); mesh(rbox(1.0, 0.04, 0.3, 0.01), clay(0xe8a040), 0.6 + k * 1.05, 0.12, 0, train); }
      lamp(g, hx + W / 2 - 0.6, by + 0.1, hz + D / 2 - 0.6);
      makePlant(g, x1 - 0.8, inZ, 1.0); makePlant(g, x0 + 0.9, inZ, 0.9);
      break; }

    case 'myroom': {   // 用你對我的了解填滿這個房間：誇張比例
      // 巨大 K 棒＋均線
      const bars = [[2.0, 1], [3.1, 0], [2.6, 1], [4.2, 0], [3.6, 0], [5.2, 1], [4.4, 0], [5.8, 1]];
      const bz = inZ + 0.6, pts = [];
      bars.forEach(([hh, up], i) => { const x = x0 + 2.0 + i * 1.5; candle(x, bz + (i % 2) * 0.4, hh, up, 0.75); pts.push(new T.Vector3(x, hh + 0.6 + Math.sin(i) * 0.3, bz + 0.2)); });
      mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 64, 0.07, 8), glow(0xffd23f, 1.2), 0, 0, 0, g).castShadow = false;
      mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p, i) => new T.Vector3(p.x, p.y * 0.8 + 0.4, p.z + 0.3))), 64, 0.06, 8), glow(0x46d9c0, 1.2), 0, 0, 0, g).castShadow = false;
      // 多螢幕交易台（靠左牆）
      const dx = x0 + 1.1; mesh(rbox(1.4, 0.12, 5.2, 0.05), clay(C.white, { r: 0.5 }), dx, 1.0, cz + 1.2, g); [-1, 1].forEach(s => mesh(rbox(1.2, 0.95, 0.1, 0.03), clay(C.black), dx, 0.5, cz + 1.2 + s * 2.4, g));
      [[-1.5, 1.85], [0, 1.85], [1.5, 1.85], [-0.75, 2.85], [0.75, 2.85]].forEach(([dz, y]) => { const m = texBox(g, 1.45, 0.92, 0.08, TEX.cKline, dx - 0.35, y, cz + 1.2 + dz, C.black, 0.95); m.rotation.y = Math.PI / 2; });
      const ch = new T.Group(); ch.position.set(dx + 1.4, 0.1, cz + 1.2); ch.rotation.y = -Math.PI / 2; g.add(ch);
      mesh(rbox(0.9, 0.18, 0.85, 0.08), clay(C.white, { r: 0.5 }), 0, 0.7, 0, ch); mesh(rbox(0.85, 1.4, 0.18, 0.1), clay(C.white, { r: 0.5 }), 0, 1.45, -0.38, ch); mesh(rbox(0.5, 1.0, 0.2, 0.08), clay(C.black), 0, 1.5, -0.3, ch); mesh(cyl(0.06, 0.06, 0.6, 8), clay(C.black), 0, 0.35, 0, ch); mesh(cyl(0.4, 0.4, 0.06, 5), clay(C.black), 0, 0.06, 0, ch);
      // 巨大絨毛 Q 版吉祥物（奶油白＋紫）
      const mx = cx + 1.0, mzz = cz + 1.6;
      mesh(lumpy(sph(1.25, 32, 24), 0.03, 4), fuzz(0xfbf3e2, C.lav), mx, 1.35, mzz, g);
      [-1, 1].forEach(s => { mesh(lumpy(sph(0.42, 16, 12), 0.05, 5, s), fuzz(C.purple, C.lav), mx + s * 0.95, 2.45, mzz - 0.1, g); const e = mesh(sph(0.2, 16, 12), clay(0x3a2a5c, { r: 0.2 }), mx + s * 0.42, 1.5, mzz + 1.1, g); e.scale.set(0.8, 1.15, 0.5); mesh(sph(0.06, 8, 6), glow(0xffffff, 1), e.position.x - 0.06, 1.62, e.position.z + 0.1, g); mesh(sph(0.12, 10, 8), clay(C.pink, { op: 0.7, t: true }), mx + s * 0.62, 1.22, mzz + 1.0, g).scale.set(1, 0.5, 0.4); });
      
      // 漂浮的小浮島
      anim(floatIsland(g, cx - 2.6, 4.6, cz, 0.9), (o, t) => { o.position.y = 4.6 + Math.sin(t * 0.8) * 0.2; o.rotation.y = t * 0.15; });
      // 長笛、樂譜架、漂浮音符
      const fl = mesh(cyl(0.08, 0.08, 5.0, 16), clay(C.silver, { m: 0.8, r: 0.2 }), x1 - 1.4, 2.55, inZ + 0.5, g); fl.rotation.set(0, 0, 0.22);
      for (let i = 0; i < 6; i++) { const k = mesh(cyl(0.11, 0.11, 0.05, 12), gold, 0, 0, 0, fl); k.position.y = -1.6 + i * 0.5; }
      const sh = texBox(g, 1.4, 0.95, 0.04, TEX.cSheet, x1 - 3.6, 1.6, outZ - 0.2, C.black, 0.2); sh.rotation.x = -0.25; mesh(cyl(0.03, 0.03, 1.2, 6), clay(C.black), x1 - 3.6, 0.6, outZ - 0.1, g);
      for (let i = 0; i < 5; i++) { const sp = new T.Sprite(new T.SpriteMaterial({ map: TEX.note, transparent: true, depthWrite: false })); sp.scale.setScalar(0.7); sp.position.set(x1 - 4 + i * 0.6, 2.4 + i * 0.3, outZ - 1.2); g.add(sp); anim(sp, (o, t) => { o.position.y = o.userData.y + Math.sin(t * 1.3 + o.userData.i) * 0.25; }); sp.userData.y = sp.position.y; sp.userData.i = i; }
      // 書塔（匯通寶典）、相機、咖啡、啞鈴、籃球
      ['#9a7bd6', '#e8c36a', '#2a2731', '#46d9c0', '#f3a6c4', '#fbf3e2'].forEach((c, i) => { const b = mesh(rbox(1.5 - i * 0.06, 0.32, 1.1, 0.05), clay(new T.Color(c).getHex()), x0 + 2.4, 0.26 + i * 0.33, outZ - 0.9, g); b.rotation.y = (i % 2 ? 0.12 : -0.08); });
      const cam = new T.Group(); cam.position.set(cx - 1.4, 0.1, outZ - 1.2); cam.rotation.y = 0.5; g.add(cam); mesh(rbox(1.3, 0.85, 0.6, 0.12), clay(C.black, { r: 0.4 }), 0, 0.45, 0, cam); const ln = mesh(cyl(0.34, 0.36, 0.55, 24), clay(0x2a2731, { m: 0.4, r: 0.3 }), 0, 0.45, 0.5, cam); ln.rotation.x = Math.PI / 2; mesh(cyl(0.25, 0.25, 0.02, 24), clay(0x6a8ad0, { r: 0.05, m: 0.6 }), 0, 0.45, 0.78, cam).rotation.x = Math.PI / 2;
      mesh(cyl(0.35, 0.28, 0.85, 20), clay(0xfbf8f2), cx + 3.4, 0.55, outZ - 0.8, g); mesh(cyl(0.36, 0.36, 0.1, 20), clay(0x6e4b3b), cx + 3.4, 1.0, outZ - 0.8, g);
      [0, 1].forEach(i => { const z = outZ - 2.6 + i * 0.7; mesh(cyl(0.06, 0.06, 1.1, 8), clay(C.silver, { m: 0.6 }), cx + 4.2, 0.35, z, g).rotation.z = Math.PI / 2; [-1, 1].forEach(s => mesh(cyl(0.3, 0.3, 0.2, 18), clay(C.black), cx + 4.2 + s * 0.45, 0.35, z, g).rotation.z = Math.PI / 2); });
      mesh(sph(0.45, 24, 16), clay(0xe8803a, { r: 0.6 }), cx + 5.6, 0.55, outZ - 1.2, g);
      mesh(cyl(Math.min(r.w, r.d) * 0.38, Math.min(r.w, r.d) * 0.38, 0.04, 36), fuzz(0x3a3150, C.lav), cx + 0.5, 0.12, cz + 0.6, g).castShadow = false;
      makePlant(g, x1 - 0.8, inZ, 1.3);
      break; }

    case 'gallery': {   // 概念圖展廊：三張提示詞的概念畫＋中央旋轉的浮島模型
      const easel = (tex, x, z, ry, w = 2.6, hh = 1.9) => { const e = new T.Group(); e.position.set(x, 0.1, z); e.rotation.y = ry; g.add(e); [-1, 1].forEach(s => { const l = mesh(cyl(0.05, 0.05, 2.6, 8), clay(C.wood2), s * 0.7, 1.25, 0, e); l.rotation.z = s * 0.12; }); const b = mesh(cyl(0.05, 0.05, 2.5, 8), clay(C.wood2), 0, 1.2, -0.45, e); b.rotation.x = -0.25; const p = texBox(e, w, hh, 0.1, tex, 0, 1.75, 0.08, C.cream, 0.3); mesh(rbox(w + 0.2, 0.1, 0.25, 0.03), clay(C.wood2), 0, 1.75 - hh / 2 - 0.08, 0.12, e); return p; };
      easel(TEX.cIsland, x0 + 2.4, inZ + 0.8, 0.25); easel(TEX.cCity, cx - 0.4, inZ + 0.6, 0); easel(TEX.cQgirl, x1 - 2.6, inZ + 0.8, -0.3, 1.7, 2.3);
      mesh(cyl(1.2, 1.3, 0.9, 32), clay(C.white, { r: 0.4 }), cx, 0.55, cz + 1.0, g); mesh(new T.TorusGeometry(1.25, 0.05, 8, 40), gold, cx, 1.02, cz + 1.0, g).rotation.x = Math.PI / 2;
      anim(floatIsland(g, cx, 2.3, cz + 1.0, 0.75), (o, t) => { o.rotation.y = t * 0.35; o.position.y = 2.3 + Math.sin(t) * 0.12; });
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; mesh(sph(0.07, 10, 8), glow(0xffd98a, 1.8), cx + Math.cos(a) * 1.6, 0.18, cz + 1.0 + Math.sin(a) * 1.6, g); }
      sofa(g, cx - 3.2, outZ - 0.6, Math.PI, C.purple); sofa(g, cx + 3.4, outZ - 0.6, Math.PI, C.purple);
      const ww = texBox(g, 2.2, 2.2, 0.08, TEX.cWafer, x1 - 0.5, 1.9, cz + 1.4, C.silver, 0.3); ww.rotation.y = Math.PI / 2;
      makePlant(g, x0 + 0.9, outZ, 1.2); makePlant(g, x1 - 0.8, outZ, 1.1);
      break; }
  }

  function floorPatch(gr, w, d, x, y, z, tex) { const t = tex.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(w / 3, d / 3); const m = mesh(new T.BoxGeometry(w, 0.05, d), new T.MeshStandardMaterial({ map: t, roughness: 0.9 }), x, y, z, gr); m.castShadow = false; return m; }
  function cap(rr, l) { return new T.CapsuleGeometry(rr, l, 6, 14); }
}

function tick(t) { for (const a of ANIM) a.fn(a.o, t); }

window.OFFICE_EXT = { floors, textures, decorate, tick };
})();
