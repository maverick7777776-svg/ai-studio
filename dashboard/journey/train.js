/* 夜航・外景旅程（列車）
 * 蒸汽車頭、煤水車、九節車廂（和車內走的那一列同一個編組）、煙、頭燈光束、窗光灑地。
 * 車身是擠出成形的圓頂斷面，不是方盒；兩側的窗帶、金字、鉚釘、窗內的燈與人影都是程式畫的貼圖。
 */
(function () {
'use strict';
const JY = window.JY; if (!JY || JY.failed) return;
const T = JY.T, TIER = JY.TIER, Zt = JY.Zt, pal = JY.pal, R0 = JY.rng(7);

/* ---------- 幾何小工具：上色、擺放、合併成一個網格（省繪製次數） ---------- */
const G = JY.G = {};
const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _s = new T.Vector3(), _p = new T.Vector3();
G.paint = (g, hex) => { const c = new T.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; };
G.tf = (g, x, y, z, rx, ry, rz, sx, sy, sz) => { _e.set(rx || 0, ry || 0, rz || 0); _q.setFromEuler(_e); _m.compose(_p.set(x || 0, y || 0, z || 0), _q, _s.set(sx || 1, sy || sx || 1, sz || sx || 1)); g.applyMatrix4(_m); return g; };
G.merge = geos => { const list = geos.map(g => g.index ? g.toNonIndexed() : g); let n = 0; list.forEach(g => n += g.attributes.position.count);
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), Cc = new Float32Array(n * 3).fill(1), UV = new Float32Array(n * 2); let o = 0;
  list.forEach(g => { const c = g.attributes.position.count; P.set(g.attributes.position.array, o * 3); if (g.attributes.normal) N.set(g.attributes.normal.array, o * 3); if (g.attributes.color) Cc.set(g.attributes.color.array, o * 3); if (g.attributes.uv) UV.set(g.attributes.uv.array, o * 2); o += c; });
  const out = new T.BufferGeometry(); out.setAttribute('position', new T.BufferAttribute(P, 3)); out.setAttribute('normal', new T.BufferAttribute(N, 3)); out.setAttribute('color', new T.BufferAttribute(Cc, 3)); out.setAttribute('uv', new T.BufferAttribute(UV, 2)); return out; };
G.box = (w, h, d, hex, x, y, z, rx, ry, rz) => G.paint(G.tf(new T.BoxGeometry(w, h, d), x, y, z, rx, ry, rz), hex);
G.cyl = (rt, rb, h, seg, hex, x, y, z, rx, ry, rz) => G.paint(G.tf(new T.CylinderGeometry(rt, rb, h, seg), x, y, z, rx, ry, rz), hex);
G.sph = (r, hex, x, y, z, sx, sy, sz) => G.paint(G.tf(new T.SphereGeometry(r, 16, 10), x, y, z, 0, 0, 0, sx, sy, sz), hex);
G.ctex = (w, h, fn, srgb) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = srgb === false ? T.NoColorSpace : T.SRGBColorSpace; t.anisotropy = Math.min(8, JY.renderer.capabilities.getMaxAnisotropy()); return t; };
/* 柔光點貼圖 */
G.softTex = G.ctex(128, 128, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); [[0, 1], [.05, .64], [.1, .41], [.15, .26], [.2, .165], [.3, .067], [.4, .027], [.5, .011], [.65, .003], [.85, 0]].forEach(k => r.addColorStop(k[0], 'rgba(255,255,255,' + k[1] + ')')); g.fillStyle = r; g.fillRect(0, 0, w, w); });
/* 一群發光點（燈、窗、遠處人家）：加亮混合，會被霧吃掉，亮度可超過 1 交給柔光 */
G.glows = (pts, r, gcol, b, size) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
  const m = new T.PointsMaterial({ map: G.softTex, size: size, sizeAttenuation: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: true }); m.color.setRGB(r, gcol, b);
  const p = new T.Points(g, m); p.frustumCulled = false; return p; };

const COL = { green: 0x143a30, greenD: 0x0e2a23, cream: 0xefe2c0, brass: 0xd9b46a, roof: 0x2b313d, roofL: 0x3a4250, dark: 0x14161b, steel: 0x8a8f9a, red: 0x8c2622, coal: 0x0c0c10 };
const matBody = new T.MeshStandardMaterial({ vertexColors: true, roughness: .38, metalness: .08, envMapIntensity: 1.0 });
const matBrass = new T.MeshStandardMaterial({ color: COL.brass, roughness: .28, metalness: 1, envMapIntensity: 1.4 });
JY.trainMats = { win: [], lamp: [] };

/* ---------- 車廂側面貼圖 ---------- */
const FONT = '"Noto Serif TC","Noto Serif CJK TC","Songti TC","PMingLiU","MingLiU",serif';
function skin(spec) {
  const W = 2048, H = 256, R = JY.rng(100 + spec.no * 13), wins = [];
  const n = spec.wins, ww = spec.ww || 150, gap = W / n;
  for (let i = 0; i < n; i++) { const x = i * gap + (gap - ww) / 2; wins.push({ x, lit: spec.kind === 'sleeper' ? R() > .45 : R() > .08, lamp: R() > .35, who: R() > .62, tone: R() }); }
  const door = spec.kind === 'mail';
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r); g.lineTo(x + w, y + h); g.closePath(); };
  const map = G.ctex(W, H, g => {
    let gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#18473a'); gr.addColorStop(.18, '#123a2f'); gr.addColorStop(1, '#0d2c24'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    gr = g.createLinearGradient(0, 46, 0, 160); gr.addColorStop(0, '#f4e8c8'); gr.addColorStop(1, '#e2d3ac'); g.fillStyle = gr; g.fillRect(0, 46, W, 114);
    g.fillStyle = '#d9b46a'; g.fillRect(0, 40, W, 4); g.fillRect(0, 160, W, 4); g.fillRect(0, 176, W, 2); g.fillRect(0, 240, W, 3);
    g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, 44, W, 3); g.fillRect(0, 164, W, 3);
    for (let x = 0; x < W; x += 128) { g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x, 166, 2, 90); g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(x + 2, 166, 1, 90); }
    g.fillStyle = 'rgba(217,180,106,.55)'; for (let x = 12; x < W; x += 32) { g.beginPath(); g.arc(x, 250, 1.6, 0, 7); g.fill(); g.beginPath(); g.arc(x, 170, 1.3, 0, 7); g.fill(); }
    wins.forEach(w => { g.fillStyle = '#b8935a'; rr(g, w.x - 6, 56, ww + 12, 96, 18); g.fill(); g.fillStyle = '#5a3d22'; rr(g, w.x - 2, 60, ww + 4, 90, 15); g.fill(); g.fillStyle = '#1a1210'; rr(g, w.x, 62, ww, 86, 14); g.fill(); g.fillStyle = '#c9a35a'; g.fillRect(w.x - 8, 148, ww + 16, 5); });
    if (door) { g.fillStyle = '#0f3027'; g.fillRect(W / 2 - 150, 50, 300, 196); g.strokeStyle = '#d9b46a'; g.lineWidth = 3; g.strokeRect(W / 2 - 150, 50, 300, 196); g.strokeRect(W / 2 - 60, 110, 120, 76); g.beginPath(); g.moveTo(W / 2 - 60, 110); g.lineTo(W / 2, 152); g.lineTo(W / 2 + 60, 110); g.stroke(); }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#0c241d'; g.fillRect(W / 2 - 150, 6, 300, 30); g.strokeStyle = '#d9b46a'; g.lineWidth = 2; g.strokeRect(W / 2 - 150, 6, 300, 30);
    g.fillStyle = '#e9c886'; g.font = '600 22px ' + FONT; g.fillText(spec.name.split('').join(' '), W / 2, 22);
    if (!door) { g.font = '700 46px ' + FONT; g.fillStyle = '#e3bf78'; g.fillText('夜　航', W / 2, 209); g.fillStyle = 'rgba(255,240,200,.35)'; g.fillText('夜　航', W / 2 - 1, 208); }
    g.font = '600 20px ' + FONT; g.fillStyle = '#d9b46a'; g.fillText('No. ' + spec.no, 110, 210); g.fillText('No. ' + spec.no, W - 110, 210);
    gr = g.createLinearGradient(0, 200, 0, H); gr.addColorStop(0, 'rgba(40,30,20,0)'); gr.addColorStop(1, 'rgba(40,30,20,.35)'); g.fillStyle = gr; g.fillRect(0, 200, W, 56);
  });
  const emis = G.ctex(W, H, g => {
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    wins.forEach(w => { g.save(); rr(g, w.x, 62, ww, 86, 14); g.clip();
      if (!w.lit) { g.fillStyle = '#1b1410'; g.fillRect(w.x, 62, ww, 86); g.restore(); return; }
      const gr = g.createLinearGradient(0, 62, 0, 148); const warm = w.tone > .5; gr.addColorStop(0, warm ? '#ffe2a8' : '#ffd08a'); gr.addColorStop(.55, warm ? '#ffb45e' : '#ff9c4c'); gr.addColorStop(1, '#c8642a'); g.fillStyle = gr; g.fillRect(w.x, 62, ww, 86);
      if (spec.kind === 'library') { for (let k = 0; k < 9; k++) { g.fillStyle = ['#7a2a1c', '#2a4a3a', '#8a6a2a', '#3a2a4a'][k % 4]; g.fillRect(w.x + 22 + k * 12, 70, 10, 26); } g.fillStyle = '#4a2c14'; g.fillRect(w.x, 96, ww, 4); }
      if (w.who) { const hx = w.x + ww * (.3 + .4 * w.tone); g.fillStyle = '#3a1c10'; g.beginPath(); g.arc(hx, 112, 11, 0, 7); g.fill(); g.beginPath(); g.ellipse(hx, 146, 20, 26, 0, 0, 7); g.fill(); }
      if (w.lamp) { const lx = w.x + ww * (w.who ? .78 : .5); const rg = g.createRadialGradient(lx, 124, 0, lx, 124, 30); rg.addColorStop(0, '#ffffff'); rg.addColorStop(.25, '#fff0c0'); rg.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = rg; g.fillRect(lx - 30, 94, 60, 60); g.fillStyle = '#5a3418'; g.fillRect(lx - 2, 132, 4, 16); }
      g.fillStyle = '#6a1814'; g.beginPath(); g.moveTo(w.x, 62); g.lineTo(w.x + 30, 62); g.quadraticCurveTo(w.x + 22, 110, w.x + 8, 148); g.lineTo(w.x, 148); g.fill();
      g.beginPath(); g.moveTo(w.x + ww, 62); g.lineTo(w.x + ww - 30, 62); g.quadraticCurveTo(w.x + ww - 22, 110, w.x + ww - 8, 148); g.lineTo(w.x + ww, 148); g.fill();
      g.fillStyle = '#4a100e'; g.fillRect(w.x, 62, ww, 9);
      g.restore(); });
    if (door) { g.fillStyle = '#ffb060'; g.fillRect(W / 2 - 58, 112, 116, 72); g.fillStyle = '#7a3a18'; g.beginPath(); g.moveTo(W / 2 - 58, 112); g.lineTo(W / 2, 152); g.lineTo(W / 2 + 58, 112); g.lineTo(W / 2 + 58, 118); g.lineTo(W / 2, 158); g.lineTo(W / 2 - 58, 118); g.fill(); }
  });
  return { map, emis, wins, ww, gap };
}
const profile = (w, y0, y1, y2) => { const s = new T.Shape(), h = w / 2; s.moveTo(-h, y0); s.lineTo(h, y0); s.lineTo(h, y1 - .12); s.quadraticCurveTo(h, y1 + .1, h - .45, y1 + (y2 - y1) * .72); s.quadraticCurveTo(h * .45, y2, 0, y2); s.quadraticCurveTo(-h * .45, y2, -h + .45, y1 + (y2 - y1) * .72); s.quadraticCurveTo(-h, y1 + .1, -h, y1 - .12); s.closePath(); return s; };
function shell(len, w, y0, y1, y2, bodyHex, roofHex) {
  const g = new T.ExtrudeGeometry(profile(w, y0, y1, y2), { depth: len, bevelEnabled: false, curveSegments: 8 }); g.rotateY(Math.PI / 2); g.translate(-len / 2, 0, 0);
  const n = g.attributes.position.count, a = new Float32Array(n * 3), cb = new T.Color(bodyHex), cr = new T.Color(roofHex), P = g.attributes.position;
  for (let i = 0; i < n; i++) { const c = P.getY(i) > y1 - .05 ? cr : cb; a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute('color', new T.BufferAttribute(a, 3)); return g;
}
function bogie(x) { const p = [G.box(3.3, .28, 2.1, COL.dark, x, .58, 0), G.box(2.6, .2, 2.5, COL.dark, x, .72, 0)];
  [-.95, .95].forEach(dx => [-.76, .76].forEach(dz => { p.push(G.cyl(.46, .46, .13, 18, 0x23262d, x + dx, .46, dz, Math.PI / 2), G.cyl(.2, .2, .2, 10, COL.steel, x + dx, .46, dz * 1.16, Math.PI / 2)); })); return p; }
/* 窗光灑在地上的暖色光斑 */
const spillTex = G.ctex(512, 64, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { const x = (i + .5) * w / 9; const r = g.createRadialGradient(x, 0, 0, x, 0, 46); r.addColorStop(0, 'rgba(255,190,110,.9)'); r.addColorStop(.5, 'rgba(255,150,70,.3)'); r.addColorStop(1, 'rgba(255,140,60,0)'); g.fillStyle = r; g.fillRect(x - 46, 0, 92, h); } });
const matSpill = new T.MeshBasicMaterial({ map: spillTex, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: true, color: 0xffffff });
JY.trainMats.spill = matSpill;

function buildCar(spec) {
  const len = spec.len, grp = new T.Group(), parts = [];
  parts.push(shell(len, 2.9, 1.15, 3.5, 4.2, COL.green, COL.roof));
  parts.push(G.box(len - 1.4, .15, .95, COL.roofL, 0, 4.22, 0), G.box(len - .5, .34, 2.5, COL.dark, 0, .98, 0));
  for (let i = 0; i < 5; i++) parts.push(G.box(.5, .16, .4, COL.roofL, -len / 2 + 2.2 + i * (len - 4.4) / 4, 4.34, 0));
  [-1, 1].forEach(s => { parts.push(G.box(1.8, .5, .6, 0x1b1e25, -1.2 + s * 2.4, .62, s * .95), G.box(1.1, .42, .5, 0x22262e, s * 4.6, .64, -s * .95)); });
  bogie(len / 2 - 3.3).concat(bogie(-len / 2 + 3.3)).forEach(p => parts.push(p));
  parts.push(G.box(1.15, 2.1, 1.9, 0x0c0d11, -len / 2 - .55, 2.25, 0));
  if (spec.kind === 'caboose') {
    parts.push(G.box(3.2, .9, 2.0, COL.green, 1.2, 4.55, 0), G.box(3.5, .14, 2.3, COL.roof, 1.2, 5.06, 0));
    parts.push(G.box(2.2, .14, 2.9, COL.dark, -len / 2 - 1.1, 1.18, 0));
    [-1.35, 1.35].forEach(z => { parts.push(G.box(2.2, .06, .06, COL.brass, -len / 2 - 1.1, 2.2, z), G.box(2.2, .05, .05, COL.brass, -len / 2 - 1.1, 1.75, z)); for (let k = 0; k < 4; k++) parts.push(G.box(.05, 1.0, .05, COL.brass, -len / 2 - .2 - k * .6, 1.7, z)); });
    parts.push(G.box(.06, .06, 2.7, COL.brass, -len / 2 - 2.18, 2.2, 0), G.box(2.4, .1, 3.0, COL.roof, -len / 2 - 1.1, 3.45, 0));
  }
  const body = new T.Mesh(G.merge(parts), matBody); body.castShadow = true; body.receiveShadow = true; grp.add(body);
  const sk = skin(spec);
  const ms = new T.MeshStandardMaterial({ map: sk.map, emissiveMap: sk.emis, emissive: 0xffffff, emissiveIntensity: 1, roughness: .34, metalness: .05, envMapIntensity: 1.1 }); JY.trainMats.win.push(ms);
  [1, -1].forEach(s => { const p = new T.Mesh(new T.PlaneGeometry(len - .06, 2.35), ms); p.position.set(0, 2.325, s * 1.456); if (s < 0) p.rotation.y = Math.PI; grp.add(p);
    const sp = new T.Mesh(new T.PlaneGeometry(len, 3.2), matSpill); sp.rotation.x = -Math.PI / 2; sp.rotation.z = s > 0 ? 0 : Math.PI; sp.position.set(0, -.4, s * 3.05); sp.userData.spill = true; grp.add(sp); });
  if (spec.kind === 'dome') {
    const dg = new T.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2); dg.scale(4.6, 1.15, 1.22);
    const dm = new T.MeshStandardMaterial({ color: 0xbfe0e8, transparent: true, opacity: .3, roughness: .06, metalness: .2, envMapIntensity: 2.2, emissive: 0xffb060, emissiveIntensity: .25, side: T.DoubleSide, depthWrite: false }); JY.trainMats.dome = dm;
    const d = new T.Mesh(dg, dm); d.position.set(0, 4.02, 0); grp.add(d);
    const ribs = []; for (let i = -4; i <= 4; i++) { const k = Math.sqrt(Math.max(0, 1 - (i / 4.6) * (i / 4.6))); ribs.push(G.tf(new T.TorusGeometry(1.22 * k, .028, 5, 18, Math.PI), i, 4.02, 0, 0, Math.PI / 2, 0, 1, 1.15 / 1.22, 1)); }
    ribs.push(G.tf(new T.TorusGeometry(1, .035, 5, 40), 0, 4.03, 0, Math.PI / 2, 0, 0, 4.6, 1.22, 1));
    const rb = new T.Mesh(G.merge(ribs), matBrass); grp.add(rb);
    const gl = G.glows([-2.4, 4.5, 0, 0, 4.6, 0, 2.4, 4.5, 0], 2.2, 1.3, .6, 3.2); grp.add(gl); JY.trainMats.lamp.push(gl.material);
  }
  if (spec.kind === 'caboose') { const tl = G.glows([-len / 2 - 2.22, 2.5, 1.1, -len / 2 - 2.22, 2.5, -1.1], 3.2, .25, .15, 2.4); grp.add(tl); const ln = G.glows([-len / 2 - 1.1, 3.1, 0], 2.4, 1.5, .7, 3.4); grp.add(ln); JY.trainMats.lamp.push(ln.material); }
  grp.userData = { len, wb: len - 6.6 }; return grp;
}

/* ---------- 車頭 ---------- */
const wheelTex = G.ctex(256, 256, (g, w) => { const c = w / 2; g.fillStyle = '#9aa0aa'; g.beginPath(); g.arc(c, c, c, 0, 7); g.fill(); g.fillStyle = '#23262d'; g.beginPath(); g.arc(c, c, c * .9, 0, 7); g.fill(); g.fillStyle = '#8c2622'; g.beginPath(); g.arc(c, c, c * .84, 0, 7); g.fill();
  g.fillStyle = '#16181d'; g.beginPath(); g.arc(c, c, c * .72, 0, 7); g.fill(); g.strokeStyle = '#a0302a'; g.lineWidth = 11; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.beginPath(); g.moveTo(c, c); g.lineTo(c + Math.cos(a) * c * .8, c + Math.sin(a) * c * .8); g.stroke(); }
  g.fillStyle = '#8c2622'; g.beginPath(); g.arc(c, c, c * .74, .5, 2.2); g.arc(c, c, c * .4, 2.0, .7, true); g.fill(); g.fillStyle = '#c9a35a'; g.beginPath(); g.arc(c, c, c * .2, 0, 7); g.fill(); g.fillStyle = '#5a5f6a'; g.beginPath(); g.arc(c + c * .42, c, c * .1, 0, 7); g.fill(); });
function buildLoco() {
  const grp = new T.Group(), P = [], B = [];
  P.push(G.box(13, .5, 2.1, COL.dark, 0, 1.25, 0));
  P.push(G.cyl(1.22, 1.22, 7.4, 28, COL.green, 2.0, 2.85, 0, 0, 0, Math.PI / 2), G.cyl(1.27, 1.27, 1.5, 28, 0x15171c, 5.6, 2.85, 0, 0, 0, Math.PI / 2), G.cyl(1.05, 1.27, .28, 28, 0x101216, 6.47, 2.85, 0, 0, 0, Math.PI / 2));
  P.push(G.cyl(.36, .27, 1.05, 16, 0x15171c, 5.55, 4.5, 0), G.cyl(.45, .37, .2, 16, 0x1c1f26, 5.55, 5.05, 0));
  P.push(G.box(7.6, .1, .55, COL.dark, 2.2, 1.72, 1.32), G.box(7.6, .1, .55, COL.dark, 2.2, 1.72, -1.32));
  [-1, 1].forEach(s => { P.push(G.cyl(.4, .4, 1.4, 16, COL.greenD, 5.0, 1.0, s * 1.28, 0, 0, Math.PI / 2), G.box(1.2, .9, .5, COL.greenD, 5.0, 1.5, s * 1.2)); P.push(G.cyl(.09, .09, 1.7, 8, COL.steel, 3.6, 1.0, s * 1.28, 0, 0, Math.PI / 2)); });
  /* 駕駛室 */
  const cab = shell(4.4, 2.9, 1.5, 3.8, 4.4, COL.green, COL.roof); G.tf(cab, -4.1, 0, 0); P.push(cab);
  P.push(G.box(4.9, .12, 3.1, COL.roof, -4.2, 4.38, 0), G.box(2.2, 1.6, 2.4, COL.greenD, -1.2, 2.3, 0));
  /* 排障器與緩衝樑 */
  const wedge = new T.Shape(); wedge.moveTo(0, 0); wedge.lineTo(1.25, 0); wedge.lineTo(0, .82); wedge.closePath();
  const wg = new T.ExtrudeGeometry(wedge, { depth: 2.2, bevelEnabled: false }); G.tf(wg, 6.55, .16, -1.1); P.push(G.paint(wg, 0x1a1c22));
  for (let k = -4; k <= 4; k++) P.push(G.box(1.52, .05, .07, 0x6a1f1c, 7.17, .59, k * .25, 0, 0, -.58));
  P.push(G.box(.3, .5, 2.7, COL.red, 6.45, 1.35, 0), G.box(.5, .32, .32, COL.steel, 6.8, 1.35, .85), G.box(.5, .32, .32, COL.steel, 6.8, 1.35, -.85));
  /* 頭燈座 */
  P.push(G.cyl(.3, .3, .45, 16, 0x15171c, 6.25, 4.25, 0, 0, 0, Math.PI / 2), G.box(.2, .35, .2, 0x15171c, 6.25, 3.98, 0));
  /* 前導輪與從輪 */
  [5.2, 6.0].forEach(x => [-1, 1].forEach(s => P.push(G.cyl(.44, .44, .13, 18, 0x23262d, x, .44, s * .76, Math.PI / 2))));
  [-1, 1].forEach(s => P.push(G.cyl(.56, .56, .13, 18, 0x23262d, -4.0, .56, s * .76, Math.PI / 2)));
  const body = new T.Mesh(G.merge(P), matBody); body.castShadow = true; grp.add(body);
  /* 黃銅：鍋爐箍、汽包、砂箱、煙囪口、汽笛、扶手 */
  for (let i = 0; i < 6; i++) B.push(G.tf(new T.TorusGeometry(1.232, .035, 6, 28), -1.3 + i * 1.3, 2.85, 0, 0, Math.PI / 2));
  B.push(G.tf(new T.SphereGeometry(.52, 18, 12), 3.3, 4.0, 0, 0, 0, 0, 1, 1.15, 1), G.tf(new T.SphereGeometry(.46, 18, 12), 1.3, 3.98, 0, 0, 0, 0, 1.25, 1, 1));
  B.push(G.tf(new T.TorusGeometry(.42, .05, 8, 20), 5.55, 5.15, 0, Math.PI / 2), G.tf(new T.CylinderGeometry(.07, .09, .5, 10), -.4, 4.3, .3), G.tf(new T.TorusGeometry(.31, .035, 6, 18), 6.48, 4.25, 0, 0, Math.PI / 2));
  [-1, 1].forEach(s => { B.push(G.tf(new T.CylinderGeometry(.025, .025, 7.2, 6), 2.2, 2.25, s * 1.33, 0, 0, Math.PI / 2)); B.push(G.tf(new T.TorusGeometry(.41, .03, 6, 18), 5.72, 1.0, s * 1.28, 0, Math.PI / 2)); B.push(G.tf(new T.BoxGeometry(4.2, .05, .03), -4.1, 2.35, s * 1.47)); });
  B.push(G.tf(new T.BoxGeometry(.05, .5, 1.4), 6.62, 1.35, 0));
  const br = new T.Mesh(G.merge(B), matBrass); br.castShadow = true; grp.add(br);
  /* 駕駛室窗（發光）與爐火 */
  const cabGlow = new T.MeshBasicMaterial({ color: 0xffffff }); cabGlow.color.setRGB(2.6, 1.3, .55); JY.trainMats.cab = cabGlow;
  [1, -1].forEach(s => { const w = new T.Mesh(new T.PlaneGeometry(1.5, .85), cabGlow); w.position.set(-4.5, 3.0, s * 1.462); if (s < 0) w.rotation.y = Math.PI; grp.add(w); });
  const fw = new T.Mesh(new T.PlaneGeometry(.7, .6), cabGlow); fw.position.set(-1.89, 3.3, .85); fw.rotation.y = Math.PI / 2; grp.add(fw); const fw2 = fw.clone(); fw2.position.z = -.85; grp.add(fw2);
  /* 動輪與連桿 */
  const mw = [new T.MeshStandardMaterial({ color: 0x8a8f9a, roughness: .35, metalness: .8 }), new T.MeshStandardMaterial({ map: wheelTex, roughness: .5, metalness: .2 }), new T.MeshStandardMaterial({ map: wheelTex, roughness: .5, metalness: .2 })];
  const wg2 = new T.CylinderGeometry(.95, .95, .16, 32); wg2.rotateX(Math.PI / 2);
  const wheels = [], rods = [], XS = [-.7, 1.4, 3.5];
  [1, -1].forEach(s => { XS.forEach(x => { const w = new T.Mesh(wg2, mw); w.position.set(x, .95, s * .78); w.castShadow = true; grp.add(w); wheels.push(w); });
    const rod = new T.Mesh(new T.BoxGeometry(4.5, .13, .06), mw[0]); rod.userData = { s, ph: s > 0 ? 0 : Math.PI / 2 }; grp.add(rod); rods.push(rod);
    const main = new T.Mesh(new T.BoxGeometry(1, .11, .05), mw[0]); main.userData = { s, ph: s > 0 ? 0 : Math.PI / 2, main: true }; grp.add(main); rods.push(main); });
  /* 頭燈：燈面、光暈、光束 */
  const lampM = new T.MeshBasicMaterial({ color: 0xffffff }); lampM.color.setRGB(6, 5, 3.6); const lamp = new T.Mesh(new T.CircleGeometry(.26, 20), lampM); lamp.position.set(6.49, 4.25, 0); lamp.rotation.y = Math.PI / 2; grp.add(lamp);
  const halo = G.glows([6.6, 4.25, 0], 3, 2.6, 1.9, 9); grp.add(halo); JY.trainMats.halo = halo.material;
  const beamG = new T.CylinderGeometry(.3, 11, 95, 24, 1, true); beamG.rotateZ(Math.PI / 2); beamG.translate(47.5, 0, 0);
  const beamM = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false, uniforms: { k: { value: 1 }, col: { value: new T.Color(0xffe8c0) } },
    vertexShader: `varying vec3 vN,vV; varying float vX; void main(){ vX=position.x/95.; vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform float k; uniform vec3 col; varying vec3 vN,vV; varying float vX; void main(){ float f=pow(abs(dot(normalize(vN),normalize(vV))),2.2); float a=f*(1.-vX)*(1.-vX)*.5*k; gl_FragColor=vec4(col*a,a); }` });
  const beam = new T.Mesh(beamG, beamM); beam.position.set(6.5, 4.25, 0); beam.rotation.z = -.035; grp.add(beam); JY.trainMats.beam = beamM;
  const spot = new T.SpotLight(0xffe2b8, 0, 160, .34, .7, 1.2); spot.position.set(6.6, 4.25, 0); spot.target.position.set(60, 0, 0); grp.add(spot); grp.add(spot.target); JY.trainMats.spot = spot;
  grp.userData = { len: 13.4, wb: 7.5, wheels, rods, XS, stack: new T.Vector3(5.55, 5.2, 0) }; return grp;
}
function buildTender() {
  const grp = new T.Group(), P = [];
  const sh = shell(7.2, 2.9, 1.15, 3.1, 3.45, COL.green, COL.green); P.push(sh);
  P.push(G.box(6.9, .34, 2.5, COL.dark, 0, .98, 0), G.tf(G.paint(new T.IcosahedronGeometry(1.25, 1), COL.coal), .9, 3.25, 0, 0, 0, 0, 2.3, .62, .92));
  bogie(2.1).concat(bogie(-2.1)).forEach(p => P.push(p)); P.push(G.box(1.1, 1.6, 1.8, 0x0c0d11, -4.1, 2.0, 0), G.box(1.3, .3, 1.2, COL.dark, 4.2, 1.2, 0));
  const body = new T.Mesh(G.merge(P), matBody); body.castShadow = true; grp.add(body);
  const tex = G.ctex(1024, 256, (g, W, H) => { let gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#18473a'); gr.addColorStop(1, '#0d2c24'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#d9b46a'; g.lineWidth = 4; g.strokeRect(22, 22, W - 44, H - 44); g.lineWidth = 1.5; g.strokeRect(32, 32, W - 64, H - 64);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 118px ' + FONT; g.fillStyle = '#e3bf78'; g.fillText('夜　航', W / 2, H / 2 - 6); g.font = '500 22px ' + FONT; g.fillStyle = '#c9a35a'; g.fillText('N I G H T   L I N E', W / 2, H - 52);
    g.fillStyle = 'rgba(217,180,106,.5)'; for (let x = 40; x < W; x += 30) { g.beginPath(); g.arc(x, 12, 1.8, 0, 7); g.fill(); g.beginPath(); g.arc(x, H - 12, 1.8, 0, 7); g.fill(); } });
  const mt = new T.MeshStandardMaterial({ map: tex, roughness: .32, metalness: .05, envMapIntensity: 1.2 });
  [1, -1].forEach(s => { const p = new T.Mesh(new T.PlaneGeometry(7.1, 1.82), mt); p.position.set(0, 2.08, s * 1.456); if (s < 0) p.rotation.y = Math.PI; grp.add(p); });
  grp.userData = { len: 7.2, wb: 4.2 }; return grp;
}

/* ---------- 編組 ---------- */
const train = JY.train = { group: new T.Group(), units: [] }; JY.scene.add(train.group);
const SPEC = [
  { kind: 'dome', name: '觀景圓頂車', no: 1, wins: 7, ww: 170, len: 21 }, { kind: 'library', name: '圖書車', no: 2, wins: 8, ww: 160, len: 21 }, { kind: 'dining', name: '餐車', no: 3, wins: 7, ww: 200, len: 21 },
  { kind: 'coach', name: '工作車', no: 4, wins: 8, ww: 160, len: 21 }, { kind: 'mail', name: '郵務車', no: 5, wins: 4, ww: 120, len: 21 }, { kind: 'sleeper', name: '臥鋪車', no: 6, wins: 11, ww: 110, len: 21 },
  { kind: 'coach', name: '唱片車', no: 7, wins: 8, ww: 160, len: 21 }, { kind: 'coach', name: '檢修車', no: 8, wins: 6, ww: 150, len: 21 }, { kind: 'caboose', name: '守車', no: 9, wins: 4, ww: 130, len: 13 }
];
let off = 0; const GAP = 1.1;
const add = u => { const len = u.userData.len; u.userData.off = off + len / 2; off += len + GAP; train.group.add(u); train.units.push(u); return u; };
const loco = train.loco = add(buildLoco()); add(buildTender()); SPEC.forEach(s => add(buildCar(s)));
train.length = off; train.mid = off / 2;
train.group.traverse(o => { if (o.isMesh && o.material === matBody) o.receiveShadow = true; });

/* ---------- 煙 ---------- */
const NS = TIER === 0 ? 70 : 170, sm = { p: [], acc: 0, i: 0 };
for (let i = 0; i < NS; i++) sm.p.push({ x: 0, y: -999, z: 0, vy: 0, vz: 0, age: 9, life: 1, seed: R0() });
const sgeo = new T.InstancedBufferGeometry(); sgeo.setAttribute('position', new T.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); sgeo.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); sgeo.setIndex([0, 1, 2, 0, 2, 3]);
const aPos = new T.InstancedBufferAttribute(new Float32Array(NS * 3), 3), aDat = new T.InstancedBufferAttribute(new Float32Array(NS * 4), 4); aPos.setUsage(T.DynamicDrawUsage); aDat.setUsage(T.DynamicDrawUsage); sgeo.setAttribute('iPos', aPos); sgeo.setAttribute('iDat', aDat); sgeo.instanceCount = NS;
const smokeMat = new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: false,
  uniforms: { uLit: { value: pal.smokeLit }, uShade: { value: pal.smokeShade }, uFogCol: JY.SKYU.uFogCol, uFogDen: JY.SKYU.uFogDen, uL: { value: new T.Vector2(0, 1) }, uFire: { value: new T.Color(0xff7a2a) }, uFireK: { value: 0 }, uBack: { value: 0 } },
  vertexShader: `attribute vec3 iPos; attribute vec4 iDat; varying vec2 vUv; varying vec4 vD; varying float vF; varying vec2 vR;
void main(){ vUv=uv; vD=iDat; vec4 mv=viewMatrix*vec4(iPos,1.); float a=iDat.z*6.283+iDat.w*1.2; float c=cos(a),s=sin(a); vR=vec2(c,s); mv.xy+=mat2(c,-s,s,c)*position.xy*iDat.x; float d=length(mv.xyz); vF=1.-exp(-d*d*uFogDen*uFogDen); gl_Position=projectionMatrix*mv; }`.replace('void main', 'uniform float uFogDen; void main'),
  fragmentShader: `precision highp float; uniform vec3 uLit,uShade,uFogCol,uFire; uniform vec2 uL; uniform float uFireK,uBack; varying vec2 vUv; varying vec4 vD; varying float vF; varying vec2 vR;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){ vec2 q=vUv-.5; float d=length(q)*2.; float n=vn(vUv*3.2+vD.z*31.)*.6+vn(vUv*7.+vD.z*11.)*.3; float a=smoothstep(1.,.2,d+(n-.45)*.7)*vD.y; if(a<.004) discard;
  vec2 w=vec2(vR.x*q.x-vR.y*q.y,vR.y*q.x+vR.x*q.y); float lit=clamp(.5+dot(normalize(w+1e-4),uL)*d*.75+(n-.45)*.5,0.,1.);
  vec3 c=mix(uShade,uLit,lit); c=mix(c,uLit*1.12,uBack*(.3+.7*smoothstep(.15,.95,d+(n-.45)*.5))); c+=uFire*uFireK*(1.-smoothstep(0.,.03,vD.w))*.5; c=mix(c,uFogCol,vF*.85); gl_FragColor=vec4(c,a); }` });
const smoke = new T.Mesh(sgeo, smokeMat); smoke.frustumCulled = false; smoke.renderOrder = 5; JY.scene.add(smoke); train.smoke = smoke;
const _sv = new T.Vector3(), _lv = new T.Vector3();
function updSmoke(dt, v) {
  const st = _sv.copy(loco.userData.stack).applyMatrix4(loco.matrixWorld); const k = JY.clamp(v / 30, .25, 1.6);
  const idle = v < 1; sm.acc += dt * (TIER === 0 ? 9 : 22) * (idle ? .28 : .5 + .5 * k);   // 停站時只冒一點點，慢慢被風吹散
  while (sm.acc >= 1) { sm.acc -= 1; const p = sm.p[sm.i]; sm.i = (sm.i + 1) % NS; const back = R0() * v * .045;
    p.x = st.x - back + (R0() - .5) * .3; p.y = st.y + R0() * .3; p.z = st.z + (R0() - .5) * .3; p.vy = 4.2 + R0() * 2.2; p.vz = (R0() - .5) * 1.2 - .5; p.age = 0; p.life = 5.5 + R0() * 3.5; p.seed = R0(); }
  for (let i = 0; i < NS; i++) { const p = sm.p[i]; p.age += dt; if (p.age > p.life) { aDat.array[i * 4 + 1] = 0; continue; }
    p.x -= (v * .985 + (idle ? .7 : 0)) * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vy *= 1 - Math.min(1, dt * .55); p.vz *= 1 - Math.min(1, dt * .3);
    const t = p.age / p.life; aPos.array[i * 3] = p.x; aPos.array[i * 3 + 1] = p.y; aPos.array[i * 3 + 2] = p.z;
    aDat.array[i * 4] = 1.3 + p.age * 3.0 + p.seed * 1.5; aDat.array[i * 4 + 1] = Math.min(1, p.age * 5) * Math.pow(1 - t, 1.25) * .72; aDat.array[i * 4 + 2] = p.seed; aDat.array[i * 4 + 3] = t; }
  aPos.needsUpdate = true; aDat.needsUpdate = true;
  _lv.copy(pal.sunDir).transformDirection(JY.camera.matrixWorldInverse); smokeMat.uniforms.uL.value.set(_lv.x, _lv.y).normalize();
  smokeMat.uniforms.uFireK.value = JY.clamp((pal.win - 1.2) / 2, 0, 1);
  _lv.set(st.x - 30, st.y + 6, st.z).sub(JY.camera.position).normalize(); smokeMat.uniforms.uBack.value = JY.clamp(_lv.dot(pal.sunDir) * 1.3 - .15, 0, 1) * pal.sunDisc;
}

/* ---------- 每格更新：沿彎道擺放每一節、動輪與連桿、燈的強弱 ---------- */
train.update = (S, dt) => {
  const v = JY.state.v;
  train.units.forEach(u => { const d = u.userData, s = S - d.off, zf = Zt(s + d.wb / 2), zr = Zt(s - d.wb / 2);
    u.position.set(-d.off, 0, (zf + zr) / 2); u.rotation.y = -Math.atan2(zf - zr, d.wb); u.rotation.x = Math.sin(JY.state.time * 1.7 + d.off * .3) * .0035 * Math.min(1, v / 20); });
  const a = -S / .95, L = loco.userData;
  L.wheels.forEach(w => { w.rotation.z = a; });
  L.rods.forEach(r => { const u = r.userData, th = a + u.ph, cx = Math.cos(th) * .42, cy = Math.sin(th) * .42, z = u.s * .9;
    if (!u.main) r.position.set(L.XS[1] + cx, .95 + cy, z);
    else { const px = L.XS[1] + cx, py = .95 + cy, hx = 4.1, hy = 1.0, dx = px - hx, dy = py - hy; r.position.set((px + hx) / 2, (py + hy) / 2, z + u.s * .07); r.rotation.z = Math.atan2(dy, dx); r.scale.x = Math.hypot(dx, dy); } });
  train.group.updateMatrixWorld(true);
  updSmoke(dt, v);
  const M = JY.trainMats; M.win.forEach(m => { m.emissiveIntensity = pal.win; });
  M.spill.color.setScalar(JY.clamp((pal.win - .8) / 2.4, 0, 1) * .55); M.beam.uniforms.k.value = pal.head; M.spot.intensity = pal.head * 420; M.halo.opacity = .35 + .65 * pal.head;
  if (M.dome) M.dome.emissiveIntensity = .12 * pal.win; M.cab.color.setRGB(.9 * pal.win, .45 * pal.win, .19 * pal.win);
  M.lamp.forEach(m => { m.opacity = JY.clamp(pal.win / 3, .25, 1); });
};
})();
