/* 夜航：批次 0 原型。車頭駕駛室加 1 號觀景圓頂車，可步行。
 * 引擎：three.js r160（MIT，dashboard/vendor/three.min.js）。圖像與貼圖全部在瀏覽器裡用程式畫出，沒有外部素材。
 * 座標：x 沿車身（車頭在 -x），z 橫向，y 向上，單位公尺。
 */
(function () {
'use strict';
const T = THREE;
const Q = new URLSearchParams(location.search);
const $ = id => document.getElementById(id);
const LOW = Q.has('low') || (innerWidth < 720 && !Q.has('hi'));
const TOUCH = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
if (TOUCH) document.body.classList.add('touch');

let renderer;
try { renderer = new T.WebGLRenderer({ canvas: $('view'), antialias: !LOW, powerPreference: 'high-performance' }); }
catch (e) { $('fail').style.display = 'grid'; const b = $('boot'); if (b) b.remove(); return; }
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, LOW ? 1.5 : 2));
renderer.outputColorSpace = T.SRGBColorSpace;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;

const scene = new T.Scene();
const camera = new T.PerspectiveCamera(58, 1, 0.05, 700);
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---------- 真實台灣時間 ---------- */
function taipei() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Taipei', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).formatToParts(new Date()).map(x => [x.type, x.value]));
  const h = (+p.hour) % 24, m = +p.minute, s = +p.second;
  return { h, m, s, f: h + m / 60 + s / 3600 };
}
let HOUR_OVERRIDE = Q.has('h') ? parseFloat(Q.get('h')) : null;
const nowHour = () => HOUR_OVERRIDE != null ? HOUR_OVERRIDE : taipei().f;

/* ---------- 程式畫貼圖 ---------- */
function ctex(w, h, fn, opt) {
  opt = opt || {};
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); fn(g, w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = opt.linear ? T.LinearSRGBColorSpace : T.SRGBColorSpace;
  t.wrapS = t.wrapT = opt.clamp ? T.ClampToEdgeWrapping : T.RepeatWrapping;
  t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return t;
}
function noiseDots(g, w, h, n, r, a, cols, R) {
  for (let i = 0; i < n; i++) { g.fillStyle = cols[(R() * cols.length) | 0]; g.globalAlpha = a * (0.4 + R() * 0.6); g.fillRect(R() * w, R() * h, r, r); }
  g.globalAlpha = 1;
}
const TEX = {};
TEX.wood = ctex(256, 512, (g, w, h) => {
  const R = rng(11);
  const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#5b3a22'); gr.addColorStop(.5, '#6a4529'); gr.addColorStop(1, '#53331d');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 320; i++) {
    const x = R() * w, amp = 2 + R() * 6; g.strokeStyle = R() < .5 ? '#24120a' : '#9a6a40'; g.globalAlpha = .06 + R() * .14; g.lineWidth = .5 + R() * 1.6;
    g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + amp, h * .3, x - amp, h * .6, x + amp * .5, h); g.stroke();
  }
  for (let k = 0; k < 3; k++) { const x = R() * w, y = R() * h; g.globalAlpha = .25; g.strokeStyle = '#2a140a'; for (let r = 4; r < 22; r += 4) { g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, r * .7, r * 1.8, 0, 0, 7); g.stroke(); } }
  g.globalAlpha = 1;
});
TEX.leather = ctex(256, 256, (g, w, h) => {
  const R = rng(5); g.fillStyle = '#1c4a3b'; g.fillRect(0, 0, w, h);
  noiseDots(g, w, h, 9000, 1.6, .5, ['#0e2f25', '#2c6a55', '#133c30'], R);
  g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1;
  for (let i = 0; i < 40; i++) { g.beginPath(); const x = R() * w, y = R() * h; g.moveTo(x, y); g.quadraticCurveTo(x + R() * 30 - 15, y + R() * 30 - 15, x + R() * 50 - 25, y + R() * 50 - 25); g.stroke(); }
});
TEX.floor = ctex(512, 512, (g, w, h) => {
  const R = rng(9); const rows = 10, rh = h / rows;
  for (let r = 0; r < rows; r++) {
    let x = -R() * 300;
    while (x < w) {
      const len = 220 + R() * 300; const l = 28 + R() * 14;
      g.fillStyle = `hsl(${22 + R() * 6},${38 + R() * 10}%,${l}%)`; g.fillRect(x, r * rh, len, rh);
      for (let i = 0; i < 14; i++) { g.strokeStyle = R() < .5 ? 'rgba(20,8,0,.18)' : 'rgba(255,200,140,.07)'; g.lineWidth = 1; const yy = r * rh + R() * rh; g.beginPath(); g.moveTo(x, yy); g.lineTo(x + len, yy + R() * 3 - 1.5); g.stroke(); }
      g.fillStyle = 'rgba(10,4,0,.65)'; g.fillRect(x, r * rh, 2, rh);
      x += len;
    }
    g.fillStyle = 'rgba(10,4,0,.65)'; g.fillRect(0, r * rh, w, 2);
  }
});
TEX.rug = ctex(256, 256, (g, w, h) => {
  const R = rng(3); g.fillStyle = '#6e1a28'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#c8a45a'; g.lineWidth = 3;
  for (let i = 0; i < 2; i++) { g.beginPath(); g.moveTo(w / 2, 14 + i * 12); g.lineTo(w - 24 - i * 12, h / 2); g.lineTo(w / 2, h - 14 - i * 12); g.lineTo(24 + i * 12, h / 2); g.closePath(); g.stroke(); }
  g.fillStyle = '#2a4e6a'; g.beginPath(); g.moveTo(w / 2, 64); g.lineTo(w - 70, h / 2); g.lineTo(w / 2, h - 64); g.lineTo(70, h / 2); g.closePath(); g.fill();
  g.fillStyle = '#e6d3a0'; g.beginPath(); g.arc(w / 2, h / 2, 14, 0, 7); g.fill();
  noiseDots(g, w, h, 5000, 1.5, .35, ['#3b0a14', '#8c2a3a', '#d7b46a'], R);
});
TEX.paper = ctex(256, 256, (g, w, h) => {
  const R = rng(21); g.fillStyle = '#e4d3a8'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(120,100,50,.22)'; g.lineWidth = 1.4;
  for (let y = 0; y <= h; y += 64) for (let x = 0; x <= w; x += 64) {
    const ox = (y / 64) % 2 ? 32 : 0; g.beginPath(); g.moveTo(x + ox, y - 26); g.quadraticCurveTo(x + ox + 22, y, x + ox, y + 26); g.quadraticCurveTo(x + ox - 22, y, x + ox, y - 26); g.stroke();
    g.fillStyle = 'rgba(120,100,50,.18)'; g.beginPath(); g.arc(x + ox, y, 3, 0, 7); g.fill();
  }
  noiseDots(g, w, h, 2500, 1.4, .12, ['#8b7440', '#fff3d0'], R);
});
TEX.plaster = ctex(128, 128, (g, w, h) => { const R = rng(2); g.fillStyle = '#cdbd98'; g.fillRect(0, 0, w, h); noiseDots(g, w, h, 1800, 1.5, .18, ['#a8966c', '#efe2bd'], R); });
TEX.drops = ctex(512, 512, (g, w, h) => {
  const R = rng(31); g.clearRect(0, 0, w, h);
  for (let i = 0; i < 150; i++) {
    const x = R() * w, y = R() * h, r = 2 + R() * 6; const gr = g.createRadialGradient(x - r * .3, y - r * .3, 0, x, y, r);
    gr.addColorStop(0, 'rgba(235,245,255,.75)'); gr.addColorStop(.6, 'rgba(160,190,230,.25)'); gr.addColorStop(1, 'rgba(20,30,60,.35)');
    g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, r, r * 1.25, 0, 0, 7); g.fill();
  }
}, { clamp: false });
TEX.streaks = ctex(256, 512, (g, w, h) => {
  const R = rng(41); g.clearRect(0, 0, w, h);
  for (let i = 0; i < 38; i++) {
    const x = R() * w, y = R() * h, l = 40 + R() * 150; const gr = g.createLinearGradient(0, y, 0, y + l);
    gr.addColorStop(0, 'rgba(210,230,255,0)'); gr.addColorStop(.7, 'rgba(210,230,255,.30)'); gr.addColorStop(1, 'rgba(235,245,255,.7)');
    g.strokeStyle = gr; g.lineWidth = 1 + R() * 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + R() * 3 - 1.5, y + l); g.stroke();
  }
});
TEX.glow = ctex(128, 128, (g, w, h) => {
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,225,160,.95)'); gr.addColorStop(.25, 'rgba(255,170,80,.45)'); gr.addColorStop(1, 'rgba(255,140,60,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
}, { clamp: true });
TEX.blob = ctex(128, 128, (g, w, h) => {
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, 'rgba(0,0,0,.62)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
}, { clamp: true });

function dialTex(label, lo, hi, unit, red) {
  return ctex(256, 256, (g, w, h) => {
    const c = w / 2; g.fillStyle = '#17120c'; g.beginPath(); g.arc(c, c, 124, 0, 7); g.fill();
    g.fillStyle = '#efe4c4'; g.beginPath(); g.arc(c, c, 108, 0, 7); g.fill();
    g.strokeStyle = '#2a2116'; g.fillStyle = '#2a2116'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 0; i <= 20; i++) { const a = (-225 + i * 13.5) * Math.PI / 180; const l = i % 5 === 0 ? 18 : 9; g.lineWidth = i % 5 === 0 ? 3 : 1.5; g.beginPath(); g.moveTo(c + Math.cos(a) * (100 - l), c + Math.sin(a) * (100 - l)); g.lineTo(c + Math.cos(a) * 100, c + Math.sin(a) * 100); g.stroke(); }
    if (red) { g.strokeStyle = '#b23a2e'; g.lineWidth = 7; g.beginPath(); g.arc(c, c, 90, (-225 + 16 * 13.5) * Math.PI / 180, (-225 + 20 * 13.5) * Math.PI / 180); g.stroke(); }
    g.font = 'bold 22px sans-serif'; g.fillText(label, c, c + 52); g.font = '15px sans-serif'; g.fillText(unit, c, c + 74);
    g.font = '15px sans-serif'; g.fillText(lo, c - 62, c + 80); g.fillText(hi, c + 62, c + 80);
  });
}
function signTex(lines, w, h, bg, fg) {
  return ctex(w || 512, h || 128, (g, W, H) => {
    g.fillStyle = bg || '#1a2b24'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#d8b36a'; g.lineWidth = 6; g.strokeRect(8, 8, W - 16, H - 16); g.lineWidth = 2; g.strokeRect(18, 18, W - 36, H - 36);
    g.fillStyle = fg || '#f1e4bd'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const n = lines.length; lines.forEach((t, i) => { g.font = (i === 0 ? 'bold ' + (H / (n + 1.2)) : (H / (n + 2.4))) + 'px "PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif'; g.fillText(t, W / 2, H * (i + 1) / (n + 1)); });
  }, { clamp: true });
}
function paintTex(kind) {
  return ctex(256, 320, (g, w, h) => {
    const R = rng(kind * 17 + 3); const gr = g.createLinearGradient(0, 0, 0, h);
    if (kind === 0) { gr.addColorStop(0, '#1a2250'); gr.addColorStop(.6, '#c9764a'); gr.addColorStop(1, '#2a1a1a'); } else if (kind === 1) { gr.addColorStop(0, '#0d1a2c'); gr.addColorStop(1, '#3a2f4f'); } else { gr.addColorStop(0, '#244a4a'); gr.addColorStop(1, '#d6b46a'); }
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    if (kind === 0) { g.fillStyle = '#10142c'; g.beginPath(); g.moveTo(0, 220); for (let x = 0; x <= w; x += 16) g.lineTo(x, 190 + Math.sin(x * .05) * 20 + R() * 12); g.lineTo(w, h); g.lineTo(0, h); g.fill(); }
    if (kind === 1) { for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(255,${180 + R() * 60 | 0},90,${.5 + R() * .5})`; g.beginPath(); g.arc(R() * w, 80 + R() * 200, 3 + R() * 7, 0, 7); g.fill(); } }
    if (kind === 2) { g.strokeStyle = 'rgba(255,240,200,.55)'; g.lineWidth = 2; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(w / 2, h * .75, 30 + i * 28, Math.PI, 0); g.stroke(); } }
    g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 6; g.strokeRect(0, 0, w, h);
  }, { clamp: true });
}

/* ---------- 材質 ---------- */
function std(color, o) { return new T.MeshStandardMaterial(Object.assign({ color, roughness: .7, metalness: 0, envMapIntensity: .8 }, o || {})); }
const M = {};
M.wood = std(0xffffff, { map: TEX.wood, roughness: .5, envMapIntensity: 1.1 });
M.woodDark = std(0x8a6a56, { map: TEX.wood, roughness: .45, envMapIntensity: 1.1 });
M.floor = std(0xffffff, { map: TEX.floor, roughness: .42, envMapIntensity: 1.2 });
M.leather = std(0xffffff, { map: TEX.leather, roughness: .45, envMapIntensity: 1.1 });
M.paper = std(0xcfc3a8, { map: TEX.paper, roughness: .9 });
M.plaster = std(0xffffff, { map: TEX.plaster, roughness: .95 });
M.rug = std(0xffffff, { map: TEX.rug, roughness: .95 });
M.brass = std(0xcfa653, { metalness: 1, roughness: .28, envMapIntensity: 1.5 });
M.brassDull = std(0xa98240, { metalness: 1, roughness: .5, envMapIntensity: 1.2 });
M.iron = std(0x23272e, { metalness: .8, roughness: .45 });
M.velvet = std(0x6c1f2e, { roughness: .95 });
M.cream = std(0xe6dac0, { roughness: .8 });
M.ceramic = std(0xf1ead8, { roughness: .35 });
M.bagA = std(0x6b4630, { roughness: .6 });
M.bagB = std(0x2f3f58, { roughness: .7 });
M.leaf = std(0x2f6b45, { roughness: .7, side: T.DoubleSide });
M.leaf2 = std(0x3f8a52, { roughness: .7, side: T.DoubleSide });
M.pot = std(0x7a3a24, { roughness: .6 });
M.lampOn = new T.MeshBasicMaterial({ color: new T.Color(1.0, .78, .45) });
M.lampOnHot = new T.MeshBasicMaterial({ color: new T.Color(1.2, .9, .5) });
M.glassTint = new T.MeshStandardMaterial({ color: 0xbfd6c8, transparent: true, opacity: .16, roughness: .05, metalness: .1, depthWrite: false, side: T.DoubleSide });
M.drops = new T.MeshBasicMaterial({ map: TEX.drops, transparent: true, depthWrite: false, side: T.DoubleSide, opacity: .95 });
M.streaks = new T.MeshBasicMaterial({ map: TEX.streaks, transparent: true, depthWrite: false, side: T.DoubleSide, opacity: .8 });
M.blob = new T.MeshBasicMaterial({ map: TEX.blob, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
M.arch = std(0xffffff, { map: TEX.plaster, roughness: .95, side: T.DoubleSide });
M.archWood = std(0xffffff, { map: TEX.wood, roughness: .5, side: T.DoubleSide });
M.paperD = std(0xcfc3a8, { map: TEX.paper, roughness: .9, side: T.DoubleSide });

/* 環境反射：一個小小的暖光房間，讓黃銅與皮革有東西可以反射 */
(function () {
  const pm = new T.PMREMGenerator(renderer); const es = new T.Scene();
  const g = new T.SphereGeometry(10, 32, 16); const cols = []; const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 10; const c = new T.Color().setRGB(.06 + .3 * Math.max(0, -y), .08 + .12 * Math.max(0, -y), .2 + .1 * Math.max(0, y)); cols.push(c.r, c.g, c.b); }
  g.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
  es.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
  [[0, 6, 0], [-5, 3, 3], [5, 3, -3], [0, 3, 6], [-6, 2, -2]].forEach(a => { const m = new T.Mesh(new T.BoxGeometry(2.4, .5, 1.4), new T.MeshBasicMaterial({ color: new T.Color(3.2, 2.2, 1.1) })); m.position.set(...a); m.lookAt(0, 0, 0); es.add(m); });
  scene.environment = pm.fromScene(es, 0.03).texture; pm.dispose();
})();

/* ---------- 幾何合併：同一材質的靜態物件合成一個 Mesh，降低繪製次數 ---------- */
class Batch {
  constructor() { this.map = new Map(); }
  add(geo, mat, p, r, s) {
    const m = new T.Matrix4().compose(new T.Vector3(...(p || [0, 0, 0])), new T.Quaternion().setFromEuler(new T.Euler(...(r || [0, 0, 0]))), new T.Vector3(...(s || [1, 1, 1])));
    let e = this.map.get(mat); if (!e) { e = []; this.map.set(mat, e); } e.push([geo, m]);
  }
  build(parent) {
    const out = [];
    for (const [mat, list] of this.map) {
      const gs = list.map(([g, m]) => { const ng = g.index ? g.toNonIndexed() : g.clone(); ng.applyMatrix4(m); return ng; });
      let n = 0; gs.forEach(g => n += g.attributes.position.count);
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2); let o = 0;
      gs.forEach(g => { const c = g.attributes.position.count; pos.set(g.attributes.position.array, o * 3); if (g.attributes.normal) nor.set(g.attributes.normal.array, o * 3); if (g.attributes.uv) uv.set(g.attributes.uv.array, o * 2); o += c; g.dispose(); });
      const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.BufferAttribute(pos, 3)); bg.setAttribute('normal', new T.BufferAttribute(nor, 3)); bg.setAttribute('uv', new T.BufferAttribute(uv, 2));
      const mesh = new T.Mesh(bg, mat); mesh.frustumCulled = false; if (mat.transparent) mesh.renderOrder = 2; parent.add(mesh); out.push(mesh);
    }
    return out;
  }
}
function boxG(w, h, d, tm) {
  const g = new T.BoxGeometry(w, h, d);
  if (tm) { const uv = g.attributes.uv; const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) { const i = f * 4 + v; uv.setXY(i, uv.getX(i) * dims[f][0] / tm, uv.getY(i) * dims[f][1] / tm); } }
  return g;
}
const B = new Batch();
const box = (mat, w, h, d, x, y, z, tm, r) => B.add(boxG(w, h, d, tm), mat, [x, y, z], r);
const cyl = (mat, rt, rb, h, x, y, z, seg, r) => B.add(new T.CylinderGeometry(rt, rb, h, seg || 14), mat, [x, y, z], r);
const sph = (mat, rad, x, y, z, s) => B.add(new T.SphereGeometry(rad, 14, 10), mat, [x, y, z], null, s);
function plane(mat, w, h, x, y, z, rx, ry, rz) { B.add(new T.PlaneGeometry(w, h), mat, [x, y, z], [rx || 0, ry || 0, rz || 0]); }
function blob(x, z, w, d, y) { B.add(new T.PlaneGeometry(w, d), M.blob, [x, y || 0.012, z], [-Math.PI / 2, 0, 0]); }

/* ---------- 車廂外殼尺寸 ---------- */
const HW = 1.6, SPR = 2.35, VH = 0.95, X0 = -4, X1 = 14;
const colliders = [];   // [x0,x1,z0,z1]
const col = (x0, x1, z0, z1) => colliders.push([Math.min(x0, x1), Math.max(x0, x1), Math.min(z0, z1), Math.max(z0, z1)]);

function archGeo(a0, a1, x0, x1, inset, segA, segX, tmU, tmV) {
  const pos = [], nor = [], uv = [], idx = [], R = HW - inset, H = VH - inset;
  for (let i = 0; i <= segA; i++) {
    const a = a0 + (a1 - a0) * i / segA, z = R * Math.cos(a), y = SPR + H * Math.sin(a);
    let nz = -Math.cos(a) / R, ny = -Math.sin(a) / H; const l = Math.hypot(nz, ny); nz /= l; ny /= l;
    for (let j = 0; j <= segX; j++) { const x = x0 + (x1 - x0) * j / segX; pos.push(x, y, z); nor.push(0, ny, nz); uv.push(a * (R + H) / 2 / tmU, (x - x0) / tmV); }
  }
  for (let i = 0; i < segA; i++) for (let j = 0; j < segX; j++) { const p = i * (segX + 1) + j; idx.push(p, p + segX + 1, p + 1, p + 1, p + segX + 1, p + segX + 2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
}
function capGeo(x, inset) {
  const sh = new T.Shape(); const R = HW - (inset || 0), H = VH - (inset || 0);
  sh.absellipse(0, SPR, R, H, 0, Math.PI, false); sh.lineTo(R, SPR);
  const g = new T.ShapeGeometry(sh, 24); g.rotateY(-Math.PI / 2); g.translate(x, 0, 0); return g;
}

/* 側牆（車廂與駕駛室共用）：護壁板、窗間牆、橫梁、窗框、窗玻璃、窗簾 */
const WINDOWS = [];
function sideWall(xa, xb, wins, ww, curtains) {
  [1, -1].forEach(sg => {
    const zc = sg * (HW - .04);
    box(M.wood, xb - xa, 1.0, .08, (xa + xb) / 2, .5, zc, .9);
    // 護壁板的凸起方框
    for (let x = xa + .25; x < xb - .5; x += .62) { box(M.woodDark, .5, .62, .03, x + .25, .5, sg * (HW - .095), .6); }
    box(M.brass, xb - xa, .025, .1, (xa + xb) / 2, 1.0, sg * (HW - .06));              // 窗台黃銅條
    box(M.wood, xb - xa, .05, .12, (xa + xb) / 2, .035, sg * (HW - .1), .6);           // 踢腳板
    box(M.wood, xb - xa, .16, .1, (xa + xb) / 2, 2.27, sg * (HW - .05), .8);            // 窗上橫梁
    box(M.brass, xb - xa, .02, .13, (xa + xb) / 2, 2.19, sg * (HW - .06));
    let prev = xa;
    wins.forEach(xw => {
      const l = xw - ww / 2; if (l > prev) box(M.paper, l - prev, 1.2, .08, (l + prev) / 2, 1.6, zc, .6);
      prev = xw + ww / 2;
      // 窗框
      [[-ww / 2, 0], [ww / 2, 0]].forEach(a => box(M.brass, .03, 1.2, .1, xw + a[0], 1.6, sg * (HW - .06)));
      box(M.brass, .03, 1.2, .08, xw, 1.6, sg * (HW - .06));
      box(M.brass, ww, .03, .08, xw, 2.2, sg * (HW - .06));
      // 玻璃：水滴、水痕
      B.add(new T.PlaneGeometry(ww, 1.16), M.glassTint, [xw, 1.62, sg * (HW - .03)], [0, sg > 0 ? Math.PI : 0, 0]);
      B.add(new T.PlaneGeometry(ww, 1.16), M.drops, [xw, 1.62, sg * (HW - .035)], [0, sg > 0 ? Math.PI : 0, 0]);
      B.add(new T.PlaneGeometry(ww, 1.16), M.streaks, [xw, 1.62, sg * (HW - .04)], [0, sg > 0 ? Math.PI : 0, 0]);
      WINDOWS.push([xw, sg]);
    });
    if (xb > prev) box(M.paper, xb - prev, 1.2, .08, (xb + prev) / 2, 1.6, zc, .6);
    col(xa, xb, sg * (HW - .02), sg * (HW + .3));
    // 窗簾
    (curtains || []).forEach(xw => {
      const g = new T.PlaneGeometry(.5, 1.55, 14, 1); const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { p.setZ(i, Math.sin((p.getX(i) + .25) * 22) * .035); }
      g.computeVertexNormals();
      B.add(g, M.velvet, [xw - ww / 2 + .24, 1.46, sg * (HW - .12)], [0, sg > 0 ? Math.PI : 0, 0]);
      B.add(new T.CylinderGeometry(.018, .018, ww + .3, 8), M.brass, [xw, 2.24, sg * (HW - .12)], [0, 0, Math.PI / 2]);
      sph(M.brass, .03, xw - ww / 2 - .16, 2.24, sg * (HW - .12)); sph(M.brass, .03, xw + ww / 2 + .16, 2.24, sg * (HW - .12));
    });
  });
}

/* ---------- 建車廂 ---------- */
const root = new T.Group(); scene.add(root);
const CAR_WINS = [1.5, 3.7, 5.9, 8.1, 10.3, 12.5];
const CAB_WINS = [-1.2, -2.8];
sideWall(0, X1, CAR_WINS, 1.3, [3.7, 8.1, 12.5]);
sideWall(X0, 0, CAB_WINS, 1.0, [-1.2]);

// 地板
(function () {
  const t = TEX.floor.clone(); t.repeat.set((X1 - X0) / 2, HW * 2 / 2); t.needsUpdate = true;
  const fm = M.floor.clone(); fm.map = t;
  B.add(new T.PlaneGeometry(X1 - X0, HW * 2), fm, [(X0 + X1) / 2, 0, 0], [-Math.PI / 2, 0, 0]);
  const rt = TEX.rug.clone(); rt.repeat.set(11.4, 1); rt.needsUpdate = true; const rm = M.rug.clone(); rm.map = rt;
  B.add(new T.PlaneGeometry(11.4, 1.0), rm, [6.9, .006, 0], [-Math.PI / 2, 0, 0]);
  [.5, -.5].forEach(z => box(M.brass, 11.4, .012, .025, 6.9, .009, z * 1.0 + (z > 0 ? .02 : -.02)));
  const rt2 = TEX.rug.clone(); rt2.repeat.set(1.6, 1.2); rt2.needsUpdate = true; const rm2 = M.rug.clone(); rm2.map = rt2;
  B.add(new T.PlaneGeometry(1.6, 1.2), rm2, [-1.8, .006, 0], [-Math.PI / 2, 0, 0]);
})();

// 拱頂：兩側灰泥、玻璃頂窗（透出夜空）、肋條
(function () {
  const a1 = .66;
  B.add(archGeo(0, a1, X0, X1, 0, 6, 1, 1.2, 1.2), M.arch);
  B.add(archGeo(Math.PI - a1, Math.PI, X0, X1, 0, 6, 1, 1.2, 1.2), M.arch);
  B.add(archGeo(a1, Math.PI - a1, 0, X1, .01, 16, 12, 1, 1), M.glassTint);
  B.add(archGeo(a1, Math.PI - a1, 0, X1, .015, 16, 12, 1, 1), M.drops);
  // 駕駛室天花（封閉、較有安全感）
  B.add(archGeo(0, Math.PI, X0, 0, 0, 22, 1, 1.2, 1.2), M.arch);
  // 肋條
  const ribX = []; for (let x = X0 + .05; x <= X1; x += 1.4) ribX.push(x); ribX.push(X1 - .05);
  ribX.forEach(x => {
    B.add(archGeo(0, Math.PI, x - .07, x + .07, .035, 26, 1, 1, 1), M.archWood);
    const pts = []; for (let i = 0; i <= 28; i++) { const a = Math.PI * i / 28; pts.push(new T.Vector3(x, SPR + (VH - .04) * Math.sin(a), (HW - .04) * Math.cos(a))); }
    B.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 40, .018, 6), M.brass);
  });
  // 頂窗縱向黃銅條
  [a1, Math.PI - a1, Math.PI / 2].forEach(a => { const pts = []; for (let x = 0; x <= X1; x += 1) pts.push(new T.Vector3(x, SPR + (VH - .015) * Math.sin(a), (HW - .015) * Math.cos(a))); B.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 20, .014, 5), M.brass); });
  // 兩端牆上方弧形
  B.add(capGeo(X1 - .02, 0), M.paperD);
  B.add(capGeo(-.02, 0), M.paperD);
  B.add(capGeo(X0 + .02, 0), M.paperD);
})();

// 隔間牆（有門洞）與車尾門
(function () {
  const dw = .6;
  [1, -1].forEach(sg => { box(M.paper, .16, SPR, HW - dw, 0, SPR / 2, sg * (dw + (HW - dw) / 2), .6); col(-.08, .08, sg * dw, sg * HW); });
  box(M.wood, .2, .26, dw * 2 + .1, 0, SPR - .13, 0, .6);
  [1, -1].forEach(sg => { box(M.brass, .22, SPR, .04, 0, SPR / 2, sg * dw); });
  box(M.brass, .22, .04, dw * 2 + .1, 0, SPR - .26, 0);
  // 車尾門
  box(M.wood, .1, SPR, HW * 2, X1 - .05, SPR / 2, 0, .8);
  box(M.woodDark, .06, 2.0, 1.0, X1 - .11, 1.0, 0, .6);
  box(M.brass, .08, .04, 1.1, X1 - .11, 2.02, 0); box(M.brass, .08, 2.0, .04, X1 - .11, 1.0, .53); box(M.brass, .08, 2.0, .04, X1 - .11, 1.0, -.53);
  box(M.brass, .08, .1, .04, X1 - .13, 1.0, .35);
  B.add(new T.PlaneGeometry(.9, .22), signTex(['2 號圖書車', '尚未連結'], 512, 128), [X1 - .15, 2.18, 0], [0, -Math.PI / 2, 0]);
  col(X1 - .1, X1, -HW, HW);
})();

/* ---------- 車廂家具 ---------- */
const SECTIONS = [[1.0, 4.2], [4.8, 8.0], [8.6, 11.8]];
SECTIONS.forEach(([xs, xe]) => {
  const len = xe - xs, xc = (xs + xe) / 2;
  [1, -1].forEach(sg => {
    const zc = sg * 1.29;
    box(M.woodDark, len, .2, .62, xc, .16, zc, .5);                         // 座箱
    box(M.leather, len - .1, .2, .6, xc, .38, zc, .7);                      // 坐墊
    box(M.leather, len - .1, .72, .16, xc, .82, sg * 1.5, .7, [sg * -.12, 0, 0]);   // 靠背
    for (let i = 0; i < 4; i++) for (let k = 0; k < Math.floor((len - .5) / .3); k++) sph(M.brassDull, .014, xs + .35 + k * .3 + (i % 2) * .15, .62 + i * .15, sg * (1.5 - .085 + (3 - i) * .0) - sg * .02, [1, 1, .6]);
    [xs + .02, xe - .02].forEach(x => { box(M.leather, .12, .3, .6, x, .53, zc, .7); cyl(M.leather, .06, .06, .6, x, .7, zc, 12, [Math.PI / 2, 0, 0]); });
    blob(xc, zc, len + .4, 1.1);
    col(xs, xe, sg * .98, sg * HW);
    // 窗下小畫
  });
  // 圓桌：桌面、黃銅桌腳、茶杯、書、小檯燈
  [1, -1].forEach(sg => {
    const tz = sg * .72;
    cyl(M.wood, .3, .3, .05, xc, .72, tz, 24); cyl(M.brass, .025, .025, .68, xc, .36, tz, 8); cyl(M.brass, .16, .18, .03, xc, .015, tz, 20);
    cyl(M.brass, .31, .31, .012, xc, .745, tz, 24);
    cyl(M.ceramic, .042, .032, .06, xc + .1, .78, tz + sg * .06, 12); B.add(new T.TorusGeometry(.028, .007, 6, 10, Math.PI), M.ceramic, [xc + .142, .785, tz + sg * .06], [0, 0, -Math.PI / 2]);
    box(M.bagA, .17, .025, .12, xc - .1, .76, tz - sg * .02, .3, [0, .35, 0]); box(M.cream, .16, .018, .11, xc - .1, .775, tz - sg * .02, .3, [0, .35, 0]);
    cyl(M.brass, .045, .055, .02, xc + sg * .0, .75, tz - sg * .12, 14); cyl(M.brass, .01, .01, .2, xc, .85, tz - sg * .12, 6);
    B.add(new T.ConeGeometry(.08, .1, 16, 1, true), M.lampOn, [xc, .97, tz - sg * .12]);
    blob(xc, tz, .95, .95);
    col(xc - .32, xc + .32, tz - .32, tz + .32);
  });
});

// 座位之間的空隙：植栽
function plant(x, z, s) {
  cyl(M.pot, .13 * s, .1 * s, .22 * s, x, .11 * s, z, 12); cyl(M.brass, .135 * s, .135 * s, .02, x, .22 * s, z, 12);
  const R = rng((x * 13 + z * 7 + 3) | 0);
  for (let i = 0; i < 16; i++) {
    const a = R() * 6.28, l = (.35 + R() * .35) * s; const g = new T.PlaneGeometry(.1 * s, l, 1, 3);
    const p = g.attributes.position; for (let k = 0; k < p.count; k++) { const y = p.getY(k) + l / 2; p.setZ(k, y * y * .6); }
    B.add(g, R() < .5 ? M.leaf : M.leaf2, [x + Math.cos(a) * .03, .22 * s + .02, z + Math.sin(a) * .03], [-.5 - R() * .5, -a + Math.PI / 2, 0]);
  }
  blob(x, z, .5 * s, .5 * s); col(x - .14 * s, x + .14 * s, z - .14 * s, z + .14 * s);
}
plant(4.5, 1.32, 1.5); plant(4.5, -1.32, 1.5); plant(8.3, -1.3, 1.7); plant(12.3, 1.3, 2.0);
// 吊籃藤蔓（掛在肋條上）
[[2.4, 1.35], [6.4, -1.35], [10.4, 1.35]].forEach(([x, z]) => {
  const R = rng(x * 3 | 0);
  for (let i = 0; i < 9; i++) { const l = .25 + R() * .5; B.add(new T.PlaneGeometry(.1, l), R() < .5 ? M.leaf : M.leaf2, [x + R() * .2 - .1, 2.45 - l / 2 + .0, z + R() * .1 - .05], [0, R() * 3, R() * .5 - .25]); }
});

// 車尾角落：置物櫃、衣帽架
box(M.woodDark, 1.2, 1.9, .5, 13.2, .95, -1.32, .8); box(M.paper, 1.0, .9, .02, 13.2, 1.4, -1.07, .5);
B.add(new T.PlaneGeometry(1.0, .9), M.glassTint, [13.2, 1.4, -1.06]);
for (let i = 0; i < 3; i++) { box(M.brass, 1.0, .015, .3, 13.2, 1.05 + i * .3, -1.2); }
for (let i = 0; i < 6; i++) { box(i % 2 ? M.bagB : M.bagA, .14, .2, .12, 12.85 + i * .12, 1.17 + (i % 3) * .3, -1.2); }
col(12.6, 13.9, -1.6, -1.05);
cyl(M.brass, .03, .03, 1.8, 13.55, .9, 1.3, 8); cyl(M.brass, .12, .14, .03, 13.55, .02, 1.3, 14);
for (let i = 0; i < 4; i++) B.add(new T.CylinderGeometry(.012, .012, .18, 5), M.brass, [13.55 + Math.cos(i * 1.57) * .09, 1.78, 1.3 + Math.sin(i * 1.57) * .09], [Math.sin(i * 1.57) * .9, 0, Math.cos(i * 1.57) * -.9]);
B.add(new T.ConeGeometry(.2, .6, 12), M.velvet, [13.55, 1.45, 1.3 + .12], [.15, 0, 0]);
col(13.4, 13.7, 1.15, 1.45);

// 行李架（黃銅欄與皮箱）
[1, -1].forEach(sg => {
  const z = sg * 1.38;
  cyl(M.brass, .015, .015, X1 - .6, 7.0, 2.56, z, 6, [0, 0, Math.PI / 2]); cyl(M.brass, .015, .015, X1 - .6, 7.0, 2.4, z + sg * .1, 6, [0, 0, Math.PI / 2]);
  for (let x = 1; x < X1; x += 1.4) B.add(new T.BoxGeometry(.02, .22, .14), M.brass, [x, 2.48, z + sg * .05]);
  const R = rng(sg + 7);
  for (let x = 1.4; x < 13; x += 1.6 + R() * 1.4) { const w = .35 + R() * .3; box(R() < .5 ? M.bagA : M.bagB, w, .2 + R() * .1, .22, x, 2.7, z + sg * .05, .5); box(M.brass, .03, .22, .23, x, 2.7, z + sg * .05); }
});
// 窗間小畫
[2.6, 4.8, 7.0, 9.2, 11.4].forEach((x, i) => {
  [1, -1].forEach((sg, k) => {
    const m = new T.MeshStandardMaterial({ map: paintTex((i + k) % 3), roughness: .6 });
    box(M.brass, .5, .66, .03, x, 1.6, sg * (HW - .075)); B.add(new T.PlaneGeometry(.42, .58), m, [x, 1.6, sg * (HW - .092)], [0, sg > 0 ? Math.PI : 0, 0]);
  });
});
// 壁燈（只有發光，不加光源）
const SCONCES = [];
[2.6, 4.8, 7.0, 9.2, 11.4].forEach(x => {
  [1, -1].forEach(sg => { const y = 2.0, z = sg * (HW - .12); box(M.brass, .03, .14, .06, x, y - .08, z + sg * .02); B.add(new T.SphereGeometry(.06, 10, 8), M.lampOn, [x, y + .05, z - sg * .02], null, [1, 1.3, 1]); SCONCES.push([x, y + .05, z - sg * .02]); });
});

/* ---------- 駕駛室 ---------- */
(function () {
  // 前牆與擋風玻璃
  box(M.wood, .1, 1.35, HW * 2, X0 + .05, .675, 0, .8);
  box(M.brass, .12, .04, HW * 2, X0 + .06, 1.35, 0);
  [-.62, .62].forEach(z => box(M.woodDark, .14, 1.0, .1, X0 + .07, 1.85, z, .6));
  box(M.wood, .12, .1, HW * 2, X0 + .06, SPR - .05, 0, .6);
  [1, -1].forEach(sg => box(M.paper, .12, 1.0, HW - .62 - .05, X0 + .06, 1.85, sg * ((HW + .67) / 2), .6));
  [[-1.2, 0], [1.2, 0]].forEach(() => { });
  B.add(new T.PlaneGeometry(1.14, 1.0), M.glassTint, [X0 + .1, 1.85, 0], [0, Math.PI / 2, 0]); B.add(new T.PlaneGeometry(1.14, 1.0), M.drops, [X0 + .11, 1.85, 0], [0, Math.PI / 2, 0]);
  col(X0, X0 + .12, -HW, HW);
  // 兩側儀表台
  [1, -1].forEach(sg => {
    const z = sg * .92;
    box(M.woodDark, .95, .9, .95, X0 + .6, .45, z, .8);
    box(M.brass, 1.0, .03, 1.0, X0 + .6, .91, z);
    box(M.iron, .85, .03, .85, X0 + .6, .94, z, null, [0, 0, 0]);
    col(X0 + .1, X0 + 1.1, z - .5, z + .5);
    blob(X0 + .6, z, 1.5, 1.5);
  });
  // 儀表（左台：五個圓表，其中一個是「油表」待串接）
  const dials = [['速度', '0', '60', 'km/h', 0], ['氣壓', '0', '10', 'bar', 1], ['水位', 'E', 'F', '', 0], ['油表', '空', '滿', '待串接', 0], ['溫度', '0', '120', '°C', 1]];
  dials.forEach((d, i) => {
    const z = -.92 + (-.28 + i * .14 - .0) * 1; const zz = -1.28 + i * .22 + .0;
    const mt = new T.MeshStandardMaterial({ map: dialTex(d[0], d[1], d[2], d[3], d[4]), roughness: .3, metalness: .1 });
    B.add(new T.CircleGeometry(.095, 24), mt, [X0 + .6, .955, zz + .0 + .0], [-Math.PI / 2, 0, 0]);
    B.add(new T.TorusGeometry(.1, .012, 8, 24), M.brass, [X0 + .6, .952, zz], [Math.PI / 2, 0, 0]);
  });
  // 右台：喇叭拉桿、真實時間座鐘
  box(M.brass, .04, .02, .3, X0 + .55, .95, .55);
  B.add(new T.SphereGeometry(.03, 10, 8), M.brass, [X0 + .55, .95, .7]);
  // 舵輪立柱與舵輪
  cyl(M.brass, .05, .07, .78, X0 + .75, .39, 0, 12); cyl(M.brass, .14, .16, .04, X0 + .75, .02, 0, 16);
  col(X0 + .6, X0 + .9, -.16, .16);
  // 路線圖桌
  box(M.woodDark, 1.0, .06, .8, -1.8, .86, 0, .5); [[-.4, -.3], [.4, -.3], [-.4, .3], [.4, .3]].forEach(a => cyl(M.brass, .025, .025, .84, -1.8 + a[0], .42, a[1], 8));
  col(-2.3, -1.3, -.42, .42); blob(-1.8, 0, 1.6, 1.3);
  // 桌上檯燈與茶杯
  cyl(M.brass, .06, .07, .03, -1.5, .9, -.25, 12); cyl(M.brass, .012, .012, .3, -1.5, 1.05, -.25, 6); B.add(new T.ConeGeometry(.12, .12, 16, 1, true), M.lampOn, [-1.5, 1.22, -.25]);
  // 牆邊衣帽鉤與座椅
  box(M.leather, .5, .12, .5, -2.9, .45, -1.3, .6); cyl(M.brass, .02, .02, .45, -2.9, .22, -1.3, 6); col(-3.15, -2.65, -1.55, -1.05);
  // 前方橫樑上的號誌燈
  cyl(M.brass, .015, .015, 1.2, X0 + .3, 2.15, 0, 6, [Math.PI / 2, 0, 0]);
  [[-.4, 0xff5a4a], [0, 0xffd36a], [.4, 0x6aff9a]].forEach(([z, c]) => { B.add(new T.SphereGeometry(.04, 10, 8), new T.MeshBasicMaterial({ color: new T.Color(c) }), [X0 + .3, 2.1, z]); });
  // 牆上座鐘座
  cyl(M.brass, .24, .24, .05, -2.0, 1.75, HW - .1, 28, [Math.PI / 2, 0, 0]);
})();

/* 可動件：舵輪、儀表針、拉桿、座鐘、路線圖 */
const dyn = new T.Group(); scene.add(dyn);
const needles = [];
(function () {
  const wheel = new T.Group(); wheel.position.set(X0 + .75, 1.1, 0);
  const tor = new T.Mesh(new T.TorusGeometry(.3, .022, 8, 36), M.brass); tor.rotation.y = Math.PI / 2; wheel.add(tor);
  for (let i = 0; i < 8; i++) { const sp = new T.Mesh(new T.CylinderGeometry(.01, .01, .6, 5), M.brass); sp.rotation.x = i * Math.PI / 8; wheel.add(sp); const k = new T.Mesh(new T.SphereGeometry(.03, 8, 6), M.woodDark); k.position.set(0, Math.cos(i * Math.PI / 4) * .3, Math.sin(i * Math.PI / 4) * .3); wheel.add(k); }
  const hub = new T.Mesh(new T.SphereGeometry(.05, 10, 8), M.brass); wheel.add(hub); wheel.rotation.z = .25; dyn.add(wheel); dyn.userData.wheel = wheel;
  const lever = new T.Group(); lever.position.set(X0 + .55, .97, .55);
  const rod = new T.Mesh(new T.CylinderGeometry(.012, .012, .26, 6), M.brass); rod.position.y = .13; lever.add(rod);
  const knob = new T.Mesh(new T.SphereGeometry(.035, 10, 8), M.velvet); knob.position.y = .27; lever.add(knob); dyn.add(lever); dyn.userData.lever = lever;
  const dialsZ = [-1.28, -1.06, -.84, -.62, -.40];
  dialsZ.forEach((z, i) => { const n = new T.Mesh(new T.BoxGeometry(.006, .003, .075), new T.MeshBasicMaterial({ color: 0x2a1a10 })); const g = new T.Group(); g.position.set(X0 + .6, .962, z); n.position.z = -.03; g.add(n); dyn.add(g); needles.push(g); });
  // 座鐘
  const cc = document.createElement('canvas'); cc.width = cc.height = 256; const cg = cc.getContext('2d'); const ct = new T.CanvasTexture(cc); ct.colorSpace = T.SRGBColorSpace;
  const face = new T.Mesh(new T.CircleGeometry(.21, 32), new T.MeshBasicMaterial({ map: ct })); face.position.set(-2.0, 1.75, HW - .132); face.rotation.y = Math.PI; dyn.add(face);
  dyn.userData.clock = { cg, ct };
  // 路線圖（鉛筆草圖）
  const mapT = ctex(512, 384, (g, w, h) => {
    g.fillStyle = '#e8d8ae'; g.fillRect(0, 0, w, h); const R = rng(77); noiseDots(g, w, h, 2400, 1.5, .12, ['#8b7440'], R);
    g.strokeStyle = '#8a7a58'; g.lineWidth = 1; for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); } for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); }
    const st = [[60, 290, '晨庫', 1], [170, 200, '燈籠渡口', 1], [290, 250, '十二點便利站', 0], [390, 140, '回聲礦坑', 0], [470, 90, '空白站', 0]];
    g.strokeStyle = '#2b2418'; g.lineWidth = 3;
    for (let i = 0; i < st.length - 1; i++) { g.setLineDash(st[i + 1][3] ? [] : [8, 7]); g.beginPath(); g.moveTo(st[i][0], st[i][1]); g.quadraticCurveTo((st[i][0] + st[i + 1][0]) / 2, st[i][1] - 40, st[i + 1][0], st[i + 1][1]); g.stroke(); }
    g.setLineDash([]); g.font = '17px "PingFang TC","Noto Sans TC","Microsoft JhengHei",sans-serif'; g.textAlign = 'center';
    st.forEach(s => { g.fillStyle = s[3] ? '#2b2418' : 'rgba(43,36,24,.45)'; g.beginPath(); g.arc(s[0], s[1], s[3] ? 7 : 5, 0, 7); g.fill(); g.fillText(s[2], s[0], s[1] + 26); });
    g.fillStyle = 'rgba(43,36,24,.5)'; g.font = '14px sans-serif'; g.fillText('今夜路線（草圖）', w / 2, 28);
  }, { clamp: true });
  const mp = new T.Mesh(new T.PlaneGeometry(.8, .6), new T.MeshStandardMaterial({ map: mapT, roughness: .9 })); mp.rotation.x = -Math.PI / 2; mp.position.set(-1.8, .893, 0); mp.rotation.z = .04; dyn.add(mp);
})();
function drawClock() {
  const c = dyn.userData.clock; if (!c) return; const g = c.cg, t = taipei(); const cx = 128, cy = 128;
  g.clearRect(0, 0, 256, 256); g.fillStyle = '#f2e8cb'; g.beginPath(); g.arc(cx, cy, 124, 0, 7); g.fill();
  g.strokeStyle = '#2a2116'; g.fillStyle = '#2a2116'; g.lineWidth = 8; g.beginPath(); g.arc(cx, cy, 120, 0, 7); g.stroke();
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.lineWidth = i % 3 === 0 ? 7 : 3; g.beginPath(); g.moveTo(cx + Math.sin(a) * 96, cy - Math.cos(a) * 96); g.lineTo(cx + Math.sin(a) * 112, cy - Math.cos(a) * 112); g.stroke(); }
  const ha = ((t.h % 12) + t.m / 60) * Math.PI / 6, ma = (t.m + t.s / 60) * Math.PI / 30, sa = t.s * Math.PI / 30;
  g.lineCap = 'round'; g.lineWidth = 9; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(ha) * 60, cy - Math.cos(ha) * 60); g.stroke();
  g.lineWidth = 6; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(ma) * 92, cy - Math.cos(ma) * 92); g.stroke();
  g.strokeStyle = '#b23a2e'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(sa) * 100, cy - Math.cos(sa) * 100); g.stroke();
  c.ct.needsUpdate = true;
}

B.build(root);

/* ---------- 燈光 ---------- */
scene.add(new T.HemisphereLight(0x6a78c8, 0x4a3020, .55));
const lights = [];
function warm(x, y, z, I, D) { const l = new T.PointLight(0xffb468, I, D, 1.6); l.position.set(x, y, z); scene.add(l); lights.push(l); return l; }
(LOW ? [2.6, 7, 11.5] : [1.8, 5.2, 8.6, 12.0]).forEach(x => warm(x, 2.45, 0, 14, 9));
warm(-1.6, 2.3, 0, 5.5, 7); if (!LOW) warm(-3.0, 1.7, 0, 2.5, 5);
const moon = new T.DirectionalLight(0x7f95d8, .35); moon.position.set(-3, 8, 5); scene.add(moon);
// 發光暈（吊燈與壁燈）
const glowMat = new T.SpriteMaterial({ map: TEX.glow, color: 0xffffff, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: .85 });
function glow(x, y, z, s) { const sp = new T.Sprite(glowMat); sp.position.set(x, y, z); sp.scale.set(s, s, 1); scene.add(sp); return sp; }
SCONCES.forEach(s => glow(s[0], s[1], s[2], .55));
// 吊燈
const pendants = [];
[2.0, 5.4, 8.8, 12.0].forEach(x => {
  const g = new T.Group(); g.position.set(x, 3.2, 0);
  const chain = new T.Mesh(new T.CylinderGeometry(.008, .008, .55, 4), M.brass); chain.position.y = -.27; g.add(chain);
  const cap = new T.Mesh(new T.CylinderGeometry(.05, .09, .08, 12), M.brass); cap.position.y = -.58; g.add(cap);
  const shade = new T.Mesh(new T.SphereGeometry(.15, 16, 12), M.lampOnHot); shade.position.y = -.72; shade.scale.set(1, 1.15, 1); g.add(shade);
  const ring = new T.Mesh(new T.TorusGeometry(.15, .01, 6, 20), M.brass); ring.rotation.x = Math.PI / 2; ring.position.y = -.84; g.add(ring);
  const sp = new T.Sprite(glowMat); sp.scale.set(1.5, 1.5, 1); sp.position.y = -.72; g.add(sp);
  scene.add(g); pendants.push(g);
});
{ const g = new T.Group(); g.position.set(-1.6, 2.6, 0); const sh = new T.Mesh(new T.SphereGeometry(.14, 16, 12), M.lampOnHot); sh.position.y = -.4; g.add(sh); const ch = new T.Mesh(new T.CylinderGeometry(.008, .008, .4, 4), M.brass); ch.position.y = -.2; g.add(ch); const sp = new T.Sprite(glowMat); sp.scale.set(1.3, 1.3, 1); sp.position.y = -.4; g.add(sp); scene.add(g); pendants.push(g); }

/* ---------- 窗外的夜 ---------- */
const sky = (function () {
  const mat = new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false,
    uniforms: { uTop: { value: new T.Color(0x070b22) }, uHor: { value: new T.Color(0x1a2350) }, uLow: { value: new T.Color(0x05060f) }, uStars: { value: 1 }, uTime: { value: 0 }, uMoon: { value: new T.Vector3(-.5, .55, .67).normalize() } },
    vertexShader: 'varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: `varying vec3 vD; uniform vec3 uTop,uHor,uLow,uMoon; uniform float uStars,uTime;
      float hash(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,45.164)))*43758.5453); }
      void main(){ vec3 d=normalize(vD); float h=d.y;
        vec3 c=mix(uHor,uTop,smoothstep(0.0,0.75,h)); c=mix(c,uLow,smoothstep(0.0,-0.25,h));
        vec3 q=d*110.0; vec3 id=floor(q); float n=hash(id); float dd=length(fract(q)-0.5);
        float st=step(0.9935,n)*smoothstep(0.30,0.0,dd)*(0.6+0.4*sin(uTime*2.0+n*60.0));
        c+=vec3(0.8,0.85,1.0)*st*uStars*smoothstep(0.02,0.25,h);
        float m=dot(d,normalize(uMoon)); c+=vec3(1.0,0.95,0.8)*smoothstep(0.9993,0.9997,m)*uStars; c+=vec3(.35,.4,.6)*pow(max(m,0.0),90.0)*.25*uStars;
        float band=exp(-pow((d.x*0.6+d.z*0.8)*3.0+h*1.2,2.0))*.07*uStars*smoothstep(0.1,0.5,h); c+=vec3(.5,.55,.9)*band;
        gl_FragColor=vec4(c,1.0); }`
  });
  const m = new T.Mesh(new T.SphereGeometry(400, 32, 20), mat); m.renderOrder = -10; scene.add(m); return m;
})();
function skyPalette(h) {
  // 列車只在黃昏到黎明行駛；白天就用黃昏色當預覽
  const P = { dusk: [0x2b2a73, 0xff9a5c, 0x120f26, .45], night: [0x060a20, 0x1b2a5e, 0x04050c, 1], dawn: [0x2a3a80, 0xff8f9c, 0x120f26, .4] };
  let a, b, t;
  if (h >= 17.5 && h < 19.5) { a = P.dusk; b = P.dusk; t = 0; if (h > 18.7) { a = P.dusk; b = P.night; t = (h - 18.7) / .8; } }
  else if (h >= 19.5 || h < 4.2) { a = b = P.night; t = 0; }
  else if (h >= 4.2 && h < 6.2) { a = P.night; b = P.dawn; t = Math.min(1, (h - 4.2) / 1.2); if (h > 5.4) { a = P.dawn; b = P.dusk; t = (h - 5.4) / .8; } }
  else { a = b = P.dusk; t = 0; }
  const c = i => new T.Color(a[i]).lerp(new T.Color(b[i]), Math.min(1, Math.max(0, t)));
  return { top: c(1 - 1 + 0), hor: c(1), low: c(2), stars: a[3] + (b[3] - a[3]) * Math.min(1, Math.max(0, t)) };
}
const fog = new T.FogExp2(0x0b1230, .006); scene.fog = fog;
function applyTime(h) {
  const p = skyPalette(h); sky.material.uniforms.uTop.value.copy(p.top); sky.material.uniforms.uHor.value.copy(p.hor); sky.material.uniforms.uLow.value.copy(p.low); sky.material.uniforms.uStars.value = p.stars;
  fog.color.copy(p.hor).multiplyScalar(.55);
}

// 遠山、城鎮燈火、近處圍籬：三層會捲動的剪影貼圖，製造視差
function layerTex(kind) {
  const w = 2048, h = 512;
  return ctex(w, h, (g, W, H) => {
    const R = rng(kind * 101 + 7); g.clearRect(0, 0, W, H);
    const wave = (k, amp, ph) => Math.sin((k * 2 * Math.PI * ph) / W);
    if (kind === 0) {
      for (let L = 0; L < 3; L++) { const base = H * (.62 + L * .08), shade = [28, 22, 15][L]; g.fillStyle = `rgb(${shade},${shade + 6},${shade + 30 - L * 8})`; g.beginPath(); g.moveTo(0, H);
        for (let x = 0; x <= W; x += 8) { const y = base - (Math.sin(x * 2 * Math.PI / W * (2 + L)) * 55 + Math.sin(x * 2 * Math.PI / W * (7 + L * 3) + L) * 26 + Math.sin(x * 2 * Math.PI / W * (19 + L * 5)) * 9 + 70 - L * 18); g.lineTo(x, y); }
        g.lineTo(W, H); g.fill(); }
      const gr = g.createLinearGradient(0, H * .5, 0, H); gr.addColorStop(0, 'rgba(120,140,220,0)'); gr.addColorStop(1, 'rgba(120,140,220,.35)'); g.fillStyle = gr; g.fillRect(0, H * .5, W, H * .5);
    } else if (kind === 1) {
      g.fillStyle = '#0c1020'; g.fillRect(0, H * .78, W, H * .22);
      for (let x = 0; x < W; x += 6) { const hh = 30 + (Math.sin(x * 2 * Math.PI / W * 6) + 1) * 18 + R() * 20; g.fillStyle = '#0a0d1c'; g.fillRect(x, H * .78 - hh, 6, hh + 2); }
      let x = 0; while (x < W - 40) { const bw = 30 + R() * 60, bh = 40 + R() * 110; g.fillStyle = '#10152a'; g.fillRect(x, H * .78 - bh, bw, bh);
        if (R() < .5) { g.beginPath(); g.moveTo(x - 4, H * .78 - bh); g.lineTo(x + bw / 2, H * .78 - bh - 26); g.lineTo(x + bw + 4, H * .78 - bh); g.fill(); }
        for (let wy = H * .78 - bh + 10; wy < H * .78 - 8; wy += 14) for (let wx = x + 6; wx < x + bw - 8; wx += 12) if (R() < .35) { g.fillStyle = R() < .7 ? 'rgba(255,200,110,.95)' : 'rgba(255,160,90,.9)'; g.fillRect(wx, wy, 5, 7); }
        x += bw + 6 + R() * 30; }
      for (let i = 0; i < 40; i++) { const lx = R() * W; g.fillStyle = 'rgba(255,190,120,.9)'; g.beginPath(); g.arc(lx, H * .78 - 4, 3, 0, 7); g.fill(); }
    } else {
      g.fillStyle = 'rgba(8,10,20,1)'; g.fillRect(0, H * .86, W, 3); for (let x = 0; x < W; x += 24) g.fillRect(x, H * .78, 3, H * .1);
      g.fillStyle = 'rgba(10,12,24,.95)'; for (let x = 0; x < W; x += 256) { g.fillRect(x + 100, H * .2, 8, H * .68); g.fillRect(x + 76, H * .26, 56, 5); g.fillRect(x + 82, H * .31, 44, 4); g.fillStyle = 'rgba(255,200,120,.95)'; g.beginPath(); g.arc(x + 104, H * .2 - 4, 6, 0, 7); g.fill(); g.fillStyle = 'rgba(10,12,24,.95)'; }
    }
  }, { clamp: false });
}
const layers = [];
[[0, 160, 640, 120, 8, -10], [1, 36, 150, 24, 1, -4], [2, 10, 60, 10, 1, -1.5]].forEach(([kind, dist, W, H, sp, y0]) => {
  [1, -1].forEach(sg => {
    const t = layerTex(kind); t.repeat.set(1, 1);
    const m = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, fog: false }));
    m.position.set(0, y0 + H / 2, sg * dist); m.rotation.y = sg > 0 ? Math.PI : 0; m.renderOrder = -5 + kind; scene.add(m);
    layers.push({ t, sg, speed: sp / W, kind });
  });
});
// 地面、鐵軌、枕木（往車頭方向延伸、朝車身流過來）
const ground = new T.Mesh(new T.PlaneGeometry(600, 600), new T.MeshBasicMaterial({ color: 0x07091a })); ground.rotation.x = -Math.PI / 2; ground.position.y = -1.3; scene.add(ground);
const bed = new T.Mesh(new T.PlaneGeometry(400, 3.6), new T.MeshStandardMaterial({ color: 0x1a1d2c, roughness: 1 })); bed.rotation.x = -Math.PI / 2; bed.position.set(-150, -1.0, 0); scene.add(bed);
[.72, -.72].forEach(z => { const r = new T.Mesh(new T.BoxGeometry(400, .08, .07), new T.MeshStandardMaterial({ color: 0x70788c, metalness: .7, roughness: .35 })); r.position.set(-150, -.93, z); scene.add(r); });
const SLP = 150; const sleepers = new T.InstancedMesh(new T.BoxGeometry(.22, .09, 2.3), new T.MeshStandardMaterial({ color: 0x2b1d14, roughness: 1 }), SLP); scene.add(sleepers);
const dummy = new T.Object3D(); const sleeperX = []; for (let i = 0; i < SLP; i++) sleeperX.push(-i * .8 + 6);
// 路邊電線桿（近景，快速掠過）
const POLES = 22; const poleMesh = new T.InstancedMesh(new T.CylinderGeometry(.06, .08, 6, 6), new T.MeshStandardMaterial({ color: 0x1a1410, roughness: 1 }), POLES * 2); scene.add(poleMesh);
const poleLamp = new T.InstancedMesh(new T.SphereGeometry(.12, 8, 6), new T.MeshBasicMaterial({ color: new T.Color(1.3, .9, .5) }), POLES * 2); scene.add(poleLamp);
const poleX = []; for (let i = 0; i < POLES; i++) poleX.push(-60 + i * 6.2);
// 雨
const RAIN = LOW ? 160 : 320; const rainPos = new Float32Array(RAIN * 6); const rainSeed = []; for (let i = 0; i < RAIN; i++) rainSeed.push([Math.random() * 120 - 70, Math.random() * 12 - 1.5, Math.random() * 26 - 13, .6 + Math.random() * .8]);
const rainGeo = new T.BufferGeometry(); rainGeo.setAttribute('position', new T.BufferAttribute(rainPos, 3));
const rain = new T.LineSegments(rainGeo, new T.LineBasicMaterial({ color: 0x9fb6e8, transparent: true, opacity: .28, fog: false })); rain.frustumCulled = false; scene.add(rain);

/* ---------- Q 版黏土人偶 ---------- */
function chibi(o) {
  const g = new T.Group();
  const clay = c => new T.MeshStandardMaterial({ color: c, roughness: .78, metalness: 0, envMapIntensity: .6 });
  const skin = clay(o.skin || 0xf0c8a4), coat = clay(o.coat), dark = clay(0x1c1c28), hair = clay(o.hair || 0x4a2c1a), scarf = clay(o.scarf), brass = M.brass;
  const body = new T.Mesh(new T.CapsuleGeometry(.15, .22, 6, 14), coat); body.position.y = .5; g.add(body);
  const belt = new T.Mesh(new T.TorusGeometry(.155, .018, 6, 18), dark); belt.rotation.x = Math.PI / 2; belt.position.y = .42; g.add(belt);
  for (let i = 0; i < 3; i++) { const b = new T.Mesh(new T.SphereGeometry(.017, 8, 6), brass); b.position.set(0, .62 - i * .09, .152 - i * .004); g.add(b); }
  const sc = new T.Mesh(new T.TorusGeometry(.115, .035, 8, 18), scarf); sc.rotation.x = Math.PI / 2; sc.position.y = .72; g.add(sc);
  const head = new T.Group(); head.position.y = .93; g.add(head);
  const skull = new T.Mesh(new T.SphereGeometry(.235, 24, 18), skin); skull.scale.set(1, .95, 1); head.add(skull);
  [-1, 1].forEach(s => {
    const e = new T.Mesh(new T.SphereGeometry(.036, 12, 10), dark); e.position.set(s * .088, -.005, .205); e.scale.set(1, 1.25, .6); head.add(e);
    const hl = new T.Mesh(new T.SphereGeometry(.011, 8, 6), new T.MeshBasicMaterial({ color: 0xffffff })); hl.position.set(s * .088 + .01, .012, .222); head.add(hl);
    const bl = new T.Mesh(new T.CircleGeometry(.04, 14), new T.MeshBasicMaterial({ color: 0xf29a9a, transparent: true, opacity: .5 })); bl.position.set(s * .15, -.06, .18); bl.rotation.y = s * .6; head.add(bl);
    const ear = new T.Mesh(new T.SphereGeometry(.04, 8, 6), skin); ear.position.set(s * .23, -.02, 0); head.add(ear);
  });
  const mo = new T.Mesh(new T.TorusGeometry(.022, .005, 4, 8, Math.PI), dark); mo.position.set(0, -.07, .226); mo.rotation.z = Math.PI; head.add(mo);
  const hb = new T.Mesh(new T.SphereGeometry(.245, 20, 14, 0, Math.PI * 2, 0, Math.PI * .55), hair); hb.position.set(0, .01, -.015); hb.rotation.x = -.22; head.add(hb);
  if (o.cap) {
    const cap = new T.Mesh(new T.SphereGeometry(.255, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2.1), coat); cap.position.y = .045; cap.rotation.x = -.12; head.add(cap);
    const brim = new T.Mesh(new T.CylinderGeometry(.2, .22, .025, 20, 1, false, -Math.PI * .55, Math.PI * 1.1), dark); brim.position.set(0, .07, .15); brim.rotation.x = .14; head.add(brim);
    const band = new T.Mesh(new T.TorusGeometry(.248, .014, 6, 24), brass); band.rotation.x = Math.PI / 2 - .12; band.position.y = .07; head.add(band);
  }
  const mkLimb = (x, y, len, r, m) => { const p = new T.Group(); p.position.set(x, y, 0); const l = new T.Mesh(new T.CapsuleGeometry(r, len, 4, 10), m); l.position.y = -len / 2 - r * .5; p.add(l); g.add(p); return p; };
  const armL = mkLimb(-.19, .62, .15, .045, coat), armR = mkLimb(.19, .62, .15, .045, coat);
  const legL = mkLimb(-.075, .3, .12, .055, dark), legR = mkLimb(.075, .3, .12, .055, dark);
  [legL, legR].forEach(l => { const f = new T.Mesh(new T.SphereGeometry(.065, 10, 8), clay(0x3a2a20)); f.scale.set(1, .6, 1.5); f.position.set(0, -.21, .03); l.add(f); });
  [armL, armR].forEach(a => { const h = new T.Mesh(new T.SphereGeometry(.04, 8, 6), skin); h.position.y = -.25; a.add(h); });
  const sh = new T.Mesh(new T.PlaneGeometry(.55, .55), M.blob); sh.rotation.x = -Math.PI / 2; sh.position.y = .014; g.add(sh);
  g.userData = { head, armL, armR, legL, legR, body, phase: 0, t: 0 };
  return g;
}
const player = chibi({ coat: 0x1f2a4a, scarf: 0xb0302e, hair: 0x3a2314, cap: true });
player.position.set(1.0, 0, 0); player.rotation.y = Math.PI / 2; scene.add(player);
const npc = chibi({ coat: 0x7a2432, scarf: 0xe8d9ae, hair: 0x2a1a22, skin: 0xf3cfb0, cap: false });
npc.position.set(8.3, 0, 1.18); scene.add(npc);
{ // 乘務員的提燈
  const lantern = new T.Group(); const b = new T.Mesh(new T.CylinderGeometry(.04, .045, .1, 8), M.brass); const gl = new T.Mesh(new T.SphereGeometry(.05, 10, 8), M.lampOnHot); gl.position.y = .07; lantern.add(b, gl);
  const sp = new T.Sprite(glowMat); sp.scale.set(.6, .6, 1); sp.position.y = .07; lantern.add(sp); lantern.position.set(0, -.26, .08); npc.userData.armR.add(lantern);
}

/* ---------- 控制 ---------- */
const keys = {}; const joy = { x: 0, y: 0 };
addEventListener('keydown', e => { keys[e.code] = true; if (e.code === 'KeyE' || e.code === 'Space') { interact(); e.preventDefault(); } if (e.code === 'KeyF') togglePerf(); if (e.code === 'KeyM') toggleMute(); });
addEventListener('keyup', e => { keys[e.code] = false; });
let camYaw = 0, camPitch = .28, camDist = 3.0, drag = null, lastDrag = 0;
const cv = $('view');
cv.addEventListener('pointerdown', e => { if (e.target !== cv) return; drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); initAudio(); });
cv.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; camYaw += (e.clientX - drag.x) * .0058; camPitch = Math.max(-.1, Math.min(1.1, camPitch + (e.clientY - drag.y) * .0045)); drag.x = e.clientX; drag.y = e.clientY; lastDrag = performance.now(); });
cv.addEventListener('pointerup', e => { drag = null; }); cv.addEventListener('pointercancel', () => { drag = null; });
cv.addEventListener('wheel', e => { camDist = Math.max(1.4, Math.min(5, camDist + e.deltaY * .002)); e.preventDefault(); }, { passive: false });
(function () {
  const st = $('stick'), knob = st.querySelector('i'); let id = null, cx = 0, cy = 0;
  const set = (x, y) => { const R = 44, l = Math.hypot(x, y) || 1, k = Math.min(1, l / R); joy.x = x / l * k; joy.y = y / l * k; if (l < 6) { joy.x = joy.y = 0; } knob.style.transform = `translate(${joy.x * R}px,${joy.y * R}px)`; };
  st.addEventListener('pointerdown', e => { id = e.pointerId; st.setPointerCapture(id); const r = st.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; set(e.clientX - cx, e.clientY - cy); initAudio(); e.stopPropagation(); });
  st.addEventListener('pointermove', e => { if (e.pointerId === id) set(e.clientX - cx, e.clientY - cy); });
  const end = e => { if (e.pointerId === id) { id = null; joy.x = joy.y = 0; knob.style.transform = ''; } }; st.addEventListener('pointerup', end); st.addEventListener('pointercancel', end);
})();
$('bAct').addEventListener('click', () => { initAudio(); interact(); });

/* 碰撞：圓形玩家對 AABB */
const PR = .26;
function collide(x, z) {
  for (let it = 0; it < 2; it++) for (const c of colliders) {
    const nx = Math.max(c[0], Math.min(x, c[1])), nz = Math.max(c[2], Math.min(z, c[3])); let dx = x - nx, dz = z - nz; const d2 = dx * dx + dz * dz;
    if (d2 < PR * PR) { if (d2 > 1e-8) { const d = Math.sqrt(d2), k = (PR - d) / d; x += dx * k; z += dz * k; } else { const l = x - c[0], r = c[1] - x, t = z - c[2], b = c[3] - z, m = Math.min(l, r, t, b); if (m === l) x = c[0] - PR; else if (m === r) x = c[1] + PR; else if (m === t) z = c[2] - PR; else z = c[3] + PR; } }
  }
  x = Math.max(X0 + .25, Math.min(X1 - .3, x)); z = Math.max(-HW + .3, Math.min(HW - .3, z)); return [x, z];
}
// NPC 當作障礙
function npcCollide(x, z) { const dx = x - npc.position.x, dz = z - npc.position.z, d = Math.hypot(dx, dz), R = .5; if (d < R && d > 1e-6) { x = npc.position.x + dx / d * R; z = npc.position.z + dz / d * R; } return [x, z]; }

/* ---------- 互動 ---------- */
const hint = $('hint'); let hintT = 0;
function say(t, ms) { hint.textContent = t; hint.classList.remove('off'); hintT = performance.now() + (ms || 3200); }
const ACTS = [
  { x: X0 + .6, z: .55, r: 1.0, tip: '按 E：拉汽笛', fn: () => { horn(); lever.t = 1; say('嗚——汽笛響了。'); } },
  { x: X0 + .75, z: 0, r: 1.0, tip: '按 E：看舵輪', fn: () => say('舵輪：之後在這裡規劃今晚的路線（批次 3）。') },
  { x: -1.8, z: 0, r: 1.25, tip: '按 E：看路線圖', fn: () => say('路線圖：燈籠渡口已有輪廓，其餘三站還只是鉛筆草圖。', 4200) },
  { x: -2.0, z: HW - .3, r: 1.2, tip: '按 E：看座鐘', fn: () => { const t = taipei(); say(`座鐘走的是真實台灣時間：${String(t.h).padStart(2, '0')}:${String(t.m).padStart(2, '0')}。`); } },
  { x: X0 + .6, z: -.85, r: 1.1, tip: '按 E：看儀表', fn: () => say('儀表：油表是模型用量與預算，批次 5 才會接上，現在是待串接。', 4400) },
  { get x() { return npc.position.x; }, get z() { return npc.position.z; }, r: 1.3, tip: '按 E：和乘務員說話', fn: () => say('乘務員：「車長，今晚的路線還只是草圖呢。」（示意對話，尚未接上角色記憶）', 4800) },
  { x: X1 - .6, z: 0, r: 1.2, tip: '按 E：看車尾門', fn: () => say('前方施工中：2 號圖書車會在批次 1 連上。') },
];
function interact() { initAudio(); const a = nearest(); if (a) a.fn(); }
function nearest() { let best = null, bd = 1e9; for (const a of ACTS) { const d = Math.hypot(player.position.x - a.x, player.position.z - a.z); if (d < a.r && d < bd) { bd = d; best = a; } } return best; }
const lever = { t: 0 };

/* ---------- 聲音：真的音量滑桿、靜音（記憶在瀏覽器）。軌道節奏用短促低音脈衝，不鋪噪音底 ---------- */
let AC = null, master = null, muted = false, volume = 0.6;
try { const s = JSON.parse(localStorage.getItem('train.audio') || 'null'); if (s) { muted = !!s.muted; volume = s.vol != null ? s.vol : .6; } } catch (e) { }
function saveAudio() { try { localStorage.setItem('train.audio', JSON.stringify({ muted, vol: volume })); } catch (e) { } }
function applyVol() { if (master) master.gain.value = muted ? 0 : volume * volume; $('bMute').textContent = muted || volume === 0 ? '🔇' : '🔊'; $('vol').value = Math.round(volume * 100); }
function initAudio() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return; AC = new C(); master = AC.createGain(); master.connect(AC.destination); applyVol();
}
function toggleMute() { initAudio(); muted = !muted; applyVol(); saveAudio(); }
$('bMute').addEventListener('click', toggleMute);
$('vol').addEventListener('input', e => { initAudio(); volume = e.target.value / 100; if (volume > 0) muted = false; applyVol(); saveAudio(); });
applyVol();
function thump(t, f, g, d) { const o = AC.createOscillator(), a = AC.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .55, t + d); a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(a); a.connect(master); o.start(t); o.stop(t + d + .02); }
function clack() {
  if (!AC || AC.state !== 'running' || muted) return; const t = AC.currentTime;
  thump(t, 92, .22, .11); thump(t + .0, 190, .06, .04); thump(t + .17, 84, .15, .1); thump(t + .17, 170, .04, .035);
}
setInterval(clack, 520);
function horn() {
  initAudio(); if (!AC || muted) return; const t = AC.currentTime, o1 = AC.createOscillator(), o2 = AC.createOscillator(), f = AC.createBiquadFilter(), a = AC.createGain();
  o1.type = o2.type = 'sawtooth'; o1.frequency.value = 196; o2.frequency.value = 247; f.type = 'lowpass'; f.frequency.value = 700;
  a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(.35, t + .08); a.gain.setValueAtTime(.35, t + 1.0); a.gain.exponentialRampToValueAtTime(.0001, t + 1.7);
  o1.connect(f); o2.connect(f); f.connect(a); a.connect(master); o1.start(t); o2.start(t); o1.stop(t + 1.8); o2.stop(t + 1.8);
}

/* ---------- 效能表 ---------- */
let perfOn = Q.has('perf'), fpsAcc = 0, fpsN = 0, fpsShow = 0;
function togglePerf() { perfOn = !perfOn; $('perf').textContent = ''; }

/* ---------- 主迴圈 ---------- */
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w / h < .8 ? 70 : 58; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
let tPrev = performance.now(), sim = 0, walkPhase = 0, facing = Math.PI / 2, camPos = new T.Vector3(), clockT = 0, hourT = 0, booted = false;
const camTarget = new T.Vector3(); const speedV = 15;   // 視覺上的列車速度（公尺/秒）

function frame(now) {
  requestAnimationFrame(frame);
  if (document.hidden) { tPrev = now; return; }
  let dt = Math.min(.05, (now - tPrev) / 1000); tPrev = now; sim += dt;
  // 玩家移動（以鏡頭方向為準）
  let mx = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + joy.x;
  let mz = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0) + joy.y;
  const ml = Math.hypot(mx, mz); let moving = false;
  if (ml > .08) {
    if (ml > 1) { mx /= ml; mz /= ml; }
    const fx = Math.cos(camYaw), fz = Math.sin(camYaw), rx = -fz, rz = fx;
    const vx = fx * -mz + rx * mx, vz = fz * -mz + rz * mx; const sp = (keys.ShiftLeft || keys.ShiftRight ? 3.4 : 2.1) * Math.min(1, ml);
    let nx = player.position.x + vx * sp * dt, nz = player.position.z + vz * sp * dt;
    [nx, nz] = collide(nx, nz); [nx, nz] = npcCollide(nx, nz); [nx, nz] = collide(nx, nz);
    player.position.x = nx; player.position.z = nz; facing = Math.atan2(vx, vz); moving = true; walkPhase += dt * sp * 4.6;
  }
  // 面向平滑轉動
  let dr = facing - player.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); player.rotation.y += dr * Math.min(1, dt * 12);
  const u = player.userData, sw = moving ? Math.sin(walkPhase) * .7 : 0;
  u.armL.rotation.x = sw; u.armR.rotation.x = -sw; u.legL.rotation.x = -sw; u.legR.rotation.x = sw; u.head.position.y = .93 + (moving ? Math.abs(Math.sin(walkPhase)) * .025 : Math.sin(sim * 2) * .004); u.body.position.y = .5 + (moving ? Math.abs(Math.sin(walkPhase)) * .015 : 0);
  player.position.y = 0;
  // 乘務員：待機、看向玩家
  { const dx = player.position.x - npc.position.x, dz = player.position.z - npc.position.z, d = Math.hypot(dx, dz); if (d < 3.2) { let t = Math.atan2(dx, dz) - npc.rotation.y; t = Math.atan2(Math.sin(t), Math.cos(t)); npc.rotation.y += t * Math.min(1, dt * 5); }
    npc.userData.head.position.y = .93 + Math.sin(sim * 1.6) * .006; npc.userData.armR.rotation.x = -.35 + Math.sin(sim * 1.3) * .03; }
  // 鏡頭
  const ty = .92; camTarget.set(player.position.x, ty, player.position.z);
  const cp = Math.cos(camPitch), spn = Math.sin(camPitch);
  let cx = camTarget.x - Math.cos(camYaw) * cp * camDist, cy = camTarget.y + spn * camDist + .25, cz = camTarget.z - Math.sin(camYaw) * cp * camDist;
  // 車廂很窄：把鏡頭限制在車廂內部，保持不穿牆
  cx = Math.max(X0 + .12, Math.min(X1 - .12, cx)); cz = Math.max(-HW + .18, Math.min(HW - .18, cz)); cy = Math.max(.3, Math.min(2.7, cy));
  camPos.lerp(new T.Vector3(cx, cy, cz), Math.min(1, dt * 14)); if (camPos.distanceTo(new T.Vector3(cx, cy, cz)) > 3) camPos.set(cx, cy, cz);
  const swayR = Math.sin(sim * .9) * .0035 + Math.sin(sim * 2.3) * .0018, swayP = Math.sin(sim * 1.3 + 1) * .0022;
  camera.position.copy(camPos); camera.position.y += Math.sin(sim * 5.3) * .0012; camera.lookAt(camTarget.x, camTarget.y + .1, camTarget.z); camera.rotation.z += swayR; camera.rotation.x += swayP;
  // 玩家離鏡頭太近時變透明感：直接隱藏
  player.visible = camPos.distanceTo(camTarget) > .55;
  // 場景動畫
  sky.material.uniforms.uTime.value = sim; M.streaks.map.offset.y -= dt * .06; M.drops.map.offset.y -= dt * .004;
  layers.forEach(L => { L.t.offset.x += (L.sg > 0 ? 1 : -1) * L.speed * speedV * dt; });
  for (let i = 0; i < SLP; i++) { sleeperX[i] += speedV * dt; if (sleeperX[i] > 8) sleeperX[i] -= SLP * .8; dummy.position.set(sleeperX[i], -.97, 0); dummy.rotation.set(0, 0, 0); dummy.updateMatrix(); sleepers.setMatrixAt(i, dummy.matrix); }
  sleepers.instanceMatrix.needsUpdate = true;
  for (let i = 0; i < POLES; i++) { poleX[i] += speedV * dt * 1.0; if (poleX[i] > 70) poleX[i] -= POLES * 6.2;
    [1, -1].forEach((sg, k) => { dummy.position.set(poleX[i], 2, sg * 5.6); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); poleMesh.setMatrixAt(i * 2 + k, dummy.matrix); dummy.position.set(poleX[i], 4.9, sg * 5.6); dummy.updateMatrix(); poleLamp.setMatrixAt(i * 2 + k, dummy.matrix); }); }
  poleMesh.instanceMatrix.needsUpdate = true; poleLamp.instanceMatrix.needsUpdate = true;
  // 雨
  for (let i = 0; i < RAIN; i++) { const s = rainSeed[i]; s[1] -= dt * 11 * s[3]; s[0] += dt * speedV * .5; if (s[1] < -1.5) { s[1] = 10; s[0] = Math.random() * 120 - 70; } if (s[0] > 50) s[0] -= 120;
    const o = i * 6; rainPos[o] = s[0]; rainPos[o + 1] = s[1]; rainPos[o + 2] = s[2]; rainPos[o + 3] = s[0] + .22; rainPos[o + 4] = s[1] + .55; rainPos[o + 5] = s[2]; }
  rainGeo.attributes.position.needsUpdate = true;
  // 吊燈輕搖、儀表針、舵輪、拉桿
  pendants.forEach((p, i) => { p.rotation.z = Math.sin(sim * 1.1 + i) * .012; p.rotation.x = Math.sin(sim * .9 + i * 2) * .008; });
  const spdN = .62 + Math.sin(sim * .5) * .03; needles.forEach((n, i) => { const v = [spdN, .55 + Math.sin(sim * .7) * .02, .7, .38, .5 + Math.sin(sim * .3) * .04][i]; n.rotation.y = -(-.785 * 2 + v * Math.PI * 1.5) + 0; });
  dyn.userData.wheel.rotation.x += dt * (moving ? 0 : .0) + 0;
  lever.t = Math.max(0, lever.t - dt * .8); dyn.userData.lever.rotation.z = -lever.t * .9; dyn.userData.lever.rotation.x = 0;
  clockT += dt; if (clockT > .5) { clockT = 0; drawClock(); } hourT += dt; if (hourT > 5) { hourT = 0; applyTime(nowHour()); }
  // 提示
  const a = nearest(); if (a && now > hintT) { hint.textContent = (TOUCH ? a.tip.replace('按 E', '點「互動」') : a.tip); hint.classList.remove('off'); hintT = 0; } else if (!a && now > hintT) hint.classList.add('off');
  renderer.render(scene, camera);
  if (!booted) { booted = true; const b = $('boot'); b.classList.add('off'); setTimeout(() => b.remove(), 800); setTimeout(() => say(TOUCH ? '左下搖桿移動，拖曳畫面轉視角，右下「互動」' : 'WASD 移動，拖曳轉視角，按 E 互動，M 靜音，F 看效能', 6000), 900); }
  if (perfOn) { fpsAcc += dt; fpsN++; if (fpsAcc > .5) { fpsShow = Math.round(fpsN / fpsAcc); fpsAcc = 0; fpsN = 0; const i = renderer.info; $('perf').textContent = `${fpsShow} fps\n${i.render.calls} calls\n${(i.render.triangles / 1000).toFixed(0)}k tris\ndpr ${renderer.getPixelRatio().toFixed(2)}${LOW ? ' 低畫質' : ''}`; } }
}
applyTime(nowHour()); drawClock();
requestAnimationFrame(frame);

// 給測試與之後批次用的小接口
window.__train = { THREE: T, scene, camera, renderer, player, npc, colliders, setView(x, z, yaw, pitch, dist) { player.position.set(x, 0, z); facing = yaw; player.rotation.y = yaw; camYaw = yaw; camPitch = pitch == null ? .28 : pitch; camDist = dist || 3; camPos.set(1e3, 1e3, 1e3); }, setHour(h) { HOUR_OVERRIDE = h; applyTime(h); }, ACTS };
})();
