/* 屋頂花園（HD-2D 像素精靈版）：取代舊的屋頂花園佈置，直接蓋在大樓 RF 層的「屋頂花園」房間裡。
 *
 * 做法：像素精靈（最近鄰取樣、全場一致的像素密度）立在真 3D 場景裡，吃大樓自己的光、影、晝夜、天氣；
 *       精靈每格轉向鏡頭（只繞垂直軸），所以旋轉大樓時有真視差。像素畫程式取自 projects/hd2d-lab/office/roof.html（原創）。
 * 住戶「小餘」是園丁，有自己的腦袋：口渴與體力會變、每個花床有自己的乾濕（隨氣溫與下雨變）、落葉會累積、
 *       貓會餓、會看天氣（下雨不澆水、撐傘去躲）、午休坐長椅、日落下班、隔天早上回來。每次決定都有理由，寫進 R.garden.log。
 * 現實依據（2026-11-24 查）：屋頂花園澆水最好在清晨與傍晚（正午高溫澆水易灼傷、水分蒸發快）；下雨天不澆水；
 *       落葉要掃以免堵排水孔；午休約 12:00–13:00。
 * 壞掉只關這一區（zone 機制）；整間換掉佈置，失敗時回到舊佈置。
 */
(function () {
  'use strict';
  const R0 = window.OFFICE_REALISM; if (!R0) return;
    /* —— 以下像素畫程式取自 projects/hd2d-lab/office/roof.html（原創），走路／坐姿為新增 —— */
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
let R = rng(20261122);
const rr = (a, b) => a + (b - a) * R();
const ri = (a, b) => Math.floor(rr(a, b + 1));
const pick = (arr) => arr[Math.floor(R() * arr.length)];
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

function hex2rgb(h) { return [(h >> 16) & 255, (h >> 8) & 255, h & 255]; }
function rgb2hex(r, g, b) { return (clamp(r | 0, 0, 255) << 16) | (clamp(g | 0, 0, 255) << 8) | clamp(b | 0, 0, 255); }
function shade(h, f) { const [r, g, b] = hex2rgb(h); return rgb2hex(r * f, g * f, b * f); }
function mixc(a, b, t) { const A = hex2rgb(a), B = hex2rgb(b); return rgb2hex(lerp(A[0], B[0], t), lerp(A[1], B[1], t), lerp(A[2], B[2], t)); }
const css = (h, a = 1) => { const [r, g, b] = hex2rgb(h); return `rgba(${r},${g},${b},${a})`; };
class Pix {
  constructor(w, h) { this.w = w; this.h = h; this.c = document.createElement('canvas'); this.c.width = w; this.c.height = h; this.g = this.c.getContext('2d', { willReadFrequently: true }); this.img = this.g.createImageData(w, h); this.d = this.img.data; }
  px(x, y, col, a = 255) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = (y * this.w + x) * 4; const [r, g, b] = hex2rgb(col); this.d[i] = r; this.d[i + 1] = g; this.d[i + 2] = b; this.d[i + 3] = a; }
  get(x, y) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return null; const i = (y * this.w + x) * 4; return this.d[i + 3] ? rgb2hex(this.d[i], this.d[i + 1], this.d[i + 2]) : null; }
  alpha(x, y) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return 0; return this.d[(y * this.w + x) * 4 + 3]; }
  rect(x, y, w, h, col, a = 255) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, col, a); }
  fill(fn) { for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { const c = fn(x, y); if (c != null) this.px(x, y, c); } }
  mul(x, y, f) { const c = this.get(x, y); if (c != null) this.px(x, y, shade(c, f), this.alpha(x, y)); }
  line(x0, y0, x1, y1, col) { x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0; const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy; for (;;) { this.px(x0, y0, col); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } }
  ellipse(cx, cy, rx, ry, col, rot = 0) { const c = Math.cos(rot), s = Math.sin(rot); const m = Math.ceil(Math.max(rx, ry)) + 1; for (let y = -m; y <= m; y++) for (let x = -m; x <= m; x++) { const u = (x * c + y * s) / rx, v = (-x * s + y * c) / ry; if (u * u + v * v <= 1) this.px(cx + x, cy + y, col); } }
  sprite(rows, pal, ox = 0, oy = 0) { rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) { const ch = r[x]; if (pal[ch] != null) this.px(ox + x, oy + y, pal[ch]); } }); }
  outline(col, diag = false) { const add = []; for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { if (this.alpha(x, y)) continue; let n = this.alpha(x - 1, y) || this.alpha(x + 1, y) || this.alpha(x, y - 1) || this.alpha(x, y + 1); if (diag) n = n || this.alpha(x - 1, y - 1) || this.alpha(x + 1, y + 1) || this.alpha(x + 1, y - 1) || this.alpha(x - 1, y + 1); if (n) add.push([x, y]); } add.forEach(([x, y]) => this.px(x, y, col)); }
  done() { this.g.putImageData(this.img, 0, 0); return this.c; }
}
function potSprite(kind, seed) { const p = new Pix(20, 24); const r = rng(seed);
  const pc = { terra: [0x8a5a48, 0xa06a54, 0x6a4236], teal: [0x2e6a70, 0x3e8a8e, 0x22505a], white: [0xc8c4ba, 0xdedad0, 0x9a968e], blue: [0x3a5aa0, 0x5070b8, 0x2a4078] }[pick(['terra', 'teal', 'white', 'terra', 'blue'])];
  for (let y = 15; y < 24; y++) { const half = 5.5 - (y - 15) * .32; for (let x = Math.round(10 - half); x <= Math.round(10 + half); x++) p.px(x, y, y === 15 ? pc[1] : x < 8 ? pc[2] : pc[0]); }
  if (kind === 'aloe') for (let k = 0; k < 9; k++) { const a = -Math.PI / 2 + (k - 4) * .28; let x = 10, y = 15; for (let s = 0; s < 9 + r() * 4; s++) { p.px(x, y, s % 3 === 1 ? 0x9ac0a0 : 0x5a8a64); x += Math.cos(a) * .9; y += Math.sin(a) * .9; } }
  if (kind === 'snake') for (let k = 0; k < 6; k++) { const x0 = 6 + k * 1.6, h = 8 + r() * 6; for (let s = 0; s < h; s++) { p.px(x0, 15 - s, s > h - 2 ? 0xc8c060 : (s + k) % 4 ? 0x3a5a2a : 0x5a7a3a); p.px(x0 + 1, 15 - s, 0x4a6a34); } }
  if (kind === 'succ') { for (let k = 0; k < 14; k++) p.ellipse(10 + (r() - .5) * 8, 12 + r() * 3, 2, 1.4, pick([0x7aa088, 0x8ab898, 0x6a9078]), r() * 3); p.px(8, 10, 0xd08a9a); p.px(12, 11, 0xd08a9a); }
  if (kind === 'herb') { for (let k = 0; k < 22; k++) p.ellipse(10 + (r() - .5) * 10, 8 + r() * 7, 1.6, 1.1, pick([0x3e6a32, 0x5a8a3c, 0x78a448]), r() * 3); for (let k = 0; k < 5; k++) p.px(6 + r() * 9, 5 + r() * 5, 0xf4f0e8); }
  if (kind === 'pepper') { for (let k = 0; k < 18; k++) p.ellipse(10 + (r() - .5) * 9, 7 + r() * 8, 1.6, 1.1, pick([0x3a6430, 0x55823a]), r() * 3); for (let k = 0; k < 4; k++) { const x = 6 + r() * 8, y = 8 + r() * 6; p.px(x, y, 0xb8302a); p.px(x, y + 1, 0xc8402e); } }
  if (kind === 'flower') { for (let k = 0; k < 16; k++) p.ellipse(10 + (r() - .5) * 9, 9 + r() * 6, 1.6, 1.1, pick([0x3a6430, 0x55823a]), r() * 3); for (let k = 0; k < 6; k++) { const x = 5 + r() * 10, y = 4 + r() * 7; const c = pick([0xf4e070, 0xf4f0e8, 0xe8a0c0]); p.px(x, y, c); p.px(x + 1, y, c); p.px(x, y + 1, shade(c, .85)); } }
  p.outline(0x22201e); return p; }
function canSprite() { const p = new Pix(14, 10); p.rect(3, 3, 6, 6, 0x3a9a8a); p.rect(3, 3, 6, 1, 0x6ac0b0); p.rect(3, 8, 6, 1, 0x2a6a64); p.line(9, 6, 13, 2, 0x3a9a8a); p.px(13, 1, 0x8ad0c0); p.line(4, 2, 6, 0, 0x2a6a64); p.line(6, 0, 8, 2, 0x2a6a64); p.outline(0x1e2a2a); return p; }
function stoolSprite() { const p = new Pix(14, 12); p.rect(1, 1, 12, 2, 0x3a7ab8); p.rect(1, 1, 12, 1, 0x5a9ad0); for (const x of [2, 10]) { p.line(x, 3, x - 1, 11, 0x2e5a90); p.line(x + 1, 3, x + 2, 11, 0x2e5a90); } p.rect(3, 7, 8, 1, 0x2e5a90); p.outline(0x1a2230); return p; }
function bucketSprite() { const p = new Pix(12, 12); for (let y = 2; y < 12; y++) { const h = 5 - (y - 2) * .15; p.rect(Math.round(6 - h), y, Math.round(h * 2), 1, y === 2 ? 0x8ac8e8 : 0x4a8ac0); } p.line(1, 2, 6, -1, 0x2a2a2a); p.line(6, -1, 11, 2, 0x2a2a2a); p.outline(0x1a2230); return p; }
function broomSprite() { const p = new Pix(10, 36); p.line(5, 0, 5, 26, 0xb89a6a); for (let x = 1; x < 10; x++) p.line(5, 26, x, 35, x % 2 ? 0xc8b070 : 0xa08850); p.outline(0x2a2218); return p; }
function hoseSprite() { const p = new Pix(22, 18); for (let k = 0; k < 4; k++) p.ellipse(11, 10, 8 - k * 1.4, 6 - k * 1.1, k % 2 ? 0x2e8a5a : 0x3aa06a); p.ellipse(11, 10, 2.5, 2, 0x5a5a5e); p.rect(3, 15, 16, 2, 0x4a4a50); p.outline(0x1a2a22); return p; }
function workerSprite(f = 0, pose = 'pour') {
  const p = new Pix(40, 56); const O = 10, b = f ? -1 : 0; // O：上方留給雨傘；b：呼吸時上半身抬 1px
  const SK = 0xf0c4a0, SKd = 0xd09c7c, HA = 0x2a2432, HAh = 0x4a4462, SH = 0xf2f0ea, SHd = 0xb8bccc, AP = 0x3a6e5a, APd = 0x2a5246, TR = 0x5a6680, TRd = 0x444e66, SO = 0xf4f2ec, SOd = 0x9a9aa4, LY = 0x34a8b8, CN = 0x3a9a8a, CNh = 0x72c4b4, CNd = 0x26665e;
  // 腿與鞋
  if (pose === 'sit') { for (const [x0, dy] of [[13, 1], [16, 0]]) { p.rect(x0, O + 35 + dy, 9, 3, TR); p.rect(x0, O + 35 + dy, 9, 1, TRd); p.rect(x0 + 7, O + 37 + dy, 3, 5, TR); p.rect(x0 + 6, O + 42 + dy, 5, 2, SO); p.rect(x0 + 6, O + 44 + dy, 5, 1, SOd); } } // 坐姿：大腿往前、小腿垂下
  else for (const x0 of (pose === 'walk' ? (f ? [11, 21] : [15, 17]) : [13, 19])) { p.rect(x0, O + 36, 4, 6, TR); p.rect(x0, O + 36, 1, 6, TRd); p.rect(x0 - (x0 < 16 ? 1 : 0), O + 42, 5, 2, SO); p.rect(x0 - (x0 < 16 ? 1 : 0), O + 44, 5, 1, SOd); } // 走路：兩腳前後交錯
  // 身體：襯衫＋圍裙＋掛繩識別證
  for (let y = 21; y < 37; y++) { const half = y < 24 ? 5 + (y - 21) : 7; for (let x = 17 - half; x <= 17 + half; x++) p.px(x, O + y + (y < 33 ? b : 0), x < 13 ? SHd : SH); }
  for (let y = 25; y < 37; y++) for (let x = 12; x <= 22; x++) p.px(x, O + y + (y < 33 ? b : 0), x < 14 ? APd : AP);
  p.rect(12, O + 25 + b, 11, 1, APd); p.line(14, O + 21 + b, 16, O + 27 + b, LY); p.line(21, O + 21 + b, 19, O + 27 + b, LY); p.rect(16, O + 27 + b, 3, 4, 0xf8f8f4); p.rect(16, O + 27 + b, 3, 1, 0x3a7ab8);
  // 後手（垂下）
  p.rect(8, O + 22 + b, 3, 4, SHd); p.rect(8, O + 26 + b, 2, 5, SKd); p.px(8, O + 31 + b, SKd);
  // 頭：大頭（2 頭身）、頭髮、呆毛、眼鏡、腮紅
  p.ellipse(17, O + 12 + b, 9, 9, SK);
  for (let y = 0; y < 22; y++) for (let x = 6; x < 29; x++) { const dx = (x - 17) / 9.6, dy = (y - 10.5) / 8.6; if (dx * dx + dy * dy > 1) continue; const fringe = 9 + (x > 18 ? (x - 18) * .2 : 0) + (x % 3 === 0 ? 1 : 0); if (y < fringe || x < 12 || (x < 14 && y < 16)) p.px(x, O + y + b, (y < 5 && x > 13 && x < 22) ? HAh : HA); }
  p.px(19, O + 1 + b, HA); p.px(20, O + 0 + b, HA); p.px(21, O + 0 + b, HAh);
  p.px(11, O + 14 + b, SKd); p.px(11, O + 15 + b, SKd);
  for (const ex of [19, 24]) { p.px(ex, O + 14 + b, 0x2a2030); p.px(ex, O + 15 + b, 0x2a2030); p.px(ex + 1, O + 13 + b, 0xc8e0f0); }
  p.line(17, O + 13 + b, 26, O + 13 + b, 0x6a5a7a); p.px(22, O + 14 + b, 0x6a5a7a);
  p.px(18, O + 17 + b, 0xf0948a); p.px(25, O + 17 + b, 0xf0948a); p.px(22, O + 18 + b, 0xb05a50); p.px(23, O + 18 + b, 0xb05a50);
  p.rect(15, O + 20 + b, 5, 1, SKd);
  if (pose === 'umb') { // 透明便利商店傘：右手舉傘柄
    p.rect(23, O + 22 + b, 3, 3, SH); p.rect(24, O + 25 + b, 2, 3, SK); p.line(25, O + 24 + b, 25, 0, 0x8a8a90);
    for (let y = 0; y < 11; y++) { const half = Math.sqrt(Math.max(0, 1 - Math.pow((10 - y) / 11, 2))) * 17; for (let x = Math.round(25 - half); x <= Math.round(25 + half); x++) { const rib = Math.abs(x - 25) % 6 === 0; p.px(x - 6, y, y === 10 ? 0xf4f6f8 : rib ? 0xe8eef2 : 0xc8d8e4, y === 10 || rib ? 255 : 170); } }
  } else { // 前手提壺；pour：壺口朝下灑水
    p.rect(23, O + 22 + b, 3, 3, SH); p.line(25, O + 25 + b, 27, O + 27 + b, SK); p.px(26, O + 25 + b, SK); p.rect(27, O + 27 + b, 2, 2, SK);
    const t = pose === 'pour' ? 2 : 0; const cx = 28, cy = O + 27 + b;
    for (let y = 0; y < 6; y++) for (let x = 0; x < 7; x++) p.px(cx + x, cy + y + Math.round(x * t / 7), y === 0 ? CNh : y === 5 ? CNd : CN);
    p.line(cx, cy - 1, cx + 3, cy - 3, CNd); p.line(cx + 3, cy - 3, cx + 6, cy - 1 + t, CNd);
    if (pose === 'pour') { p.line(cx + 6, cy + 3, cx + 10, cy + 7, CN); p.rect(cx + 9, cy + 7, 2, 2, CNh); }
    else { p.line(cx + 6, cy + 2, cx + 10, cy - 1, CN); p.rect(cx + 9, cy - 2, 2, 2, CNh); }
  }
  p.outline(0x241a22); return p;
}
const CATL = [
  "...k...k.........",
  "...kk.kkk........",
  "..kkkkkkk........",
  "..kckkkck........",
  "..kkwwwkkkkkkk...",
  ".kkkwpwkkkkkkkkk.",
  ".kkwwwwwkkkkkkkkk",
  ".kwwwwwwkkkkkkkkt",
  "kkwwwwwwwkkkkkktt",
  ".kkkkkkkkkkkkkt..",
];
const CATL2 = CATL.slice(); CATL2[0] = "...k....k........"; CATL2[1] = "...kk.kk.........."; CATL2[7] = ".kwwwwwwkkkkkkkkk"; CATL2[8] = "kkwwwwwwwkkkkkkkt"; CATL2[9] = ".kkkkkkkkkkkkkttt";
function catSprite(f) { const p = new Pix(19, 12); p.sprite(f ? CATL2 : CATL, { k: 0x24222a, w: 0xf2eee6, c: 0x8a8a92, p: 0xe89aa0, t: 0x24222a }, 1, 1); p.outline(0x141218); return p; }
function sparrowSprite(f) { const p = new Pix(8, 7); p.sprite(f ? ["...bb..", "..bBbbk", ".bbBBb.", "bbbbb..", "..y.y.."] : ["..bb...", ".bBbbk.", "bbBBb..", ".bbbb..", "..y.y.."], { b: 0x7a5a3a, B: 0xb08a5a, k: 0x2a2420, y: 0x6a5040 }, 0, 1); p.px(3, 3, 0x2a2420); return p; }
function butterflySprite(f, col) { const p = new Pix(8, 7); const rows = f ? ["........", ".aa..aa.", ".aAkkAa.", "..akka..", ".aAkkAa.", ".aa..aa.", "........"] : ["........", "........", "...kk...", ".aAkkAa.", "...kk...", "........", "........"]; p.sprite(rows, { a: col, A: shade(col, 1.3), k: 0x2a2020 }); return p; }
  const TDG = 24;                       // 像素密度：每公尺 24 個 texel（小餘 56px ≈ 2.3 m 含傘位、身體約 1.9 m）
  const Y0 = 0.125;
  let T = null, H = null, G = null, ROOM = null, built = false;
  const sprites = [];                   // 需要每格轉向鏡頭的精靈
  const OBST = [];                      // 不能走進去的圓或矩形
  const ctxOf = () => R0.ctx || {};
  const tpMs = () => { const O = window.__office; return (O && O.WCLK ? O.WCLK.ms : Date.now()) + 8 * 3600e3; };
  const hourNow = () => { const z = new Date(tpMs()); return z.getUTCHours() + z.getUTCMinutes() / 60 + z.getUTCSeconds() / 3600; };
  const dayKey = () => new Date(tpMs()).toISOString().slice(0, 10);
  const hashS = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h ^ (h >>> 15)) >>> 0; };
  const wx = () => { const W = window.WEATHER; return W && W.data ? { rain: W.rain || 0, temp: W.tempC == null ? 26 : W.tempC, wind: W.wind || 0, typhoon: !!W.typhoon, cond: W.cond } : { rain: 0, temp: 26, wind: 0.2, typhoon: false, cond: 'clear' }; };

  function texOf(canvas, repeat) { const t = new T.CanvasTexture(canvas); t.magFilter = T.NearestFilter; t.minFilter = T.NearestFilter; t.generateMipmaps = false; t.colorSpace = T.SRGBColorSpace; if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping; return t; }
  const MATS = new Map();
  const std = o => { const k = o.map ? null : JSON.stringify(o); if (k && MATS.has(k)) return MATS.get(k); const m = new T.MeshStandardMaterial(Object.assign({ roughness: 0.8, metalness: 0 }, o)); if (k) MATS.set(k, m); return m; };
  function box(w, h, d, m, x, y, z, cast = true) { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; G.add(o); return o; }
  function cylm(r1, r2, h, m, x, y, z, seg = 14) { const o = new T.Mesh(new T.CylinderGeometry(r1, r2, h, seg), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; G.add(o); return o; }
  const blobTex = (() => { let t = null; return () => { if (t) return t; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const g = x.createRadialGradient(32, 32, 2, 32, 32, 30); g.addColorStop(0, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); t = new T.CanvasTexture(c); return t; }; })();
  function blob(x, z, r) { const o = new T.Mesh(new T.PlaneGeometry(r * 2, r * 2), new T.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false })); o.rotation.x = -Math.PI / 2; o.position.set(x, Y0 + 0.012, z); o.renderOrder = 1; G.add(o); return o; }

  /* 精靈：底邊在 y，繞垂直軸轉向鏡頭 */
  function spr(pix, { x, y = Y0, z, w, h, cast = true, mat = {} }) {
    const cv = pix.done ? pix.done() : pix, tx = texOf(cv), pw = cv.width / TDG, ph = cv.height / TDG;
    const geo = new T.PlaneGeometry(w || pw, h || ph); geo.translate(0, (h || ph) / 2, 0);
    const m = new T.MeshStandardMaterial(Object.assign({ map: tx, alphaTest: 0.5, side: T.DoubleSide, roughness: 0.9, metalness: 0 }, mat));
    const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = false; o.userData.keep = true; o.userData.hd2d = true; G.add(o); sprites.push(o); return o;
  }

  /* ---------- 樹、鋪面、花床的像素畫 ---------- */
  const SEASON = () => { const e = ctxOf().ENV; return e && e.season || '秋'; };
  function treeSprite(seed, season) {
    const r = rng(seed), p = new Pix(52, 76);
    const pal = { 春: [0x6aa05a, 0x8cc070, 0xf0b8c8], 夏: [0x3e7a46, 0x5a9a56, 0x86bc6a], 秋: [0x8a5a2a, 0xc0762e, 0xe0a040], 冬: [0x5a6a4a, 0x70804e, 0x8a9a62] }[season] || [0x3e7a46, 0x5a9a56, 0x86bc6a];
    for (let y = 40; y < 76; y++) { const half = y > 68 ? 4 + (y - 68) * .5 : 3; p.rect(Math.round(26 - half), y, Math.round(half * 2), 1, y < 70 ? 0x6a4a34 : 0x5a3e2c); } p.rect(24, 44, 2, 24, 0x7c5a42);
    p.line(26, 56, 14, 40, 0x6a4a34); p.line(26, 52, 40, 36, 0x6a4a34);
    const blobs = []; for (let k = 0; k < 9; k++) blobs.push([26 + (r() - .5) * 30, 22 + (r() - .5) * 22 + (k > 5 ? 6 : 0), 8 + r() * 6]);
    blobs.forEach(([bx, by, br]) => p.ellipse(bx, by, br, br * .85, pal[0]));
    blobs.forEach(([bx, by, br]) => p.ellipse(bx - br * .25, by - br * .3, br * .75, br * .6, pal[1]));
    for (let k = 0; k < 70; k++) { const bx = 26 + (r() - .5) * 38, by = 22 + (r() - .5) * 28; if (p.alpha(bx, by)) p.rect(bx, by, 2, 1, r() < .5 ? pal[2] : pal[1]); }
    p.outline(0x22201e); return p;
  }
  function cropSprite(kind, seed) { const p = potSprite(kind, seed); for (let y = 16; y < p.h; y++) for (let x = 0; x < p.w; x++) p.d[(y * p.w + x) * 4 + 3] = 0; p.outline(0x22201e); return p; }
  function paverTex() { const p = new Pix(32, 32), r = rng(77); const base = [0xb9b2a6, 0xc4bdb0, 0xaea79b, 0xbdb6a9];
    for (let by = 0; by < 2; by++) for (let bx = 0; bx < 2; bx++) { const c = base[(bx + by * 2) % 4]; for (let y = 0; y < 15; y++) for (let x = 0; x < 15; x++) p.px(bx * 16 + x, by * 16 + y, shade(c, .94 + r() * .1)); }
    for (let i = 0; i < 32; i++) for (let j = 0; j < 32; j++) { if (i % 16 === 15 || j % 16 === 15) p.px(i, j, 0x9a948a); }
    return p.done(); }
  function soilTex() { const p = new Pix(32, 32), r = rng(5); p.fill((x, y) => shade(0x5a4034, .8 + r() * .35)); for (let k = 0; k < 22; k++) p.px(r() * 32, r() * 32, 0x7a5a46); return p.done(); }
  function woodTex() { const p = new Pix(32, 16), r = rng(9); p.fill((x, y) => shade(y % 8 === 7 ? 0x6a4a32 : 0x9a7048, .92 + r() * .12)); return p.done(); }
  function stripeTex() { const p = new Pix(32, 8); p.fill((x, y) => (x >> 2) % 2 ? 0xf2efe6 : 0x3a7a9a); return p.done(); }
  function lilyTex() { const p = new Pix(16, 16); p.ellipse(8, 8, 6, 6, 0x4a8a50); p.ellipse(8, 8, 3, 3, 0x5aa060); p.px(11, 4, 0xf0a0c0); p.px(12, 4, 0xf8c8d8); p.line(8, 8, 14, 5, 0x1a1a1a); return p.done(); }
  function bubbleSprite(text) { const c = document.createElement('canvas'); c.width = 256; c.height = 56; const x = c.getContext('2d'); x.font = '700 22px "Noto Sans TC",sans-serif'; const w = Math.min(246, x.measureText(text).width + 22);
    x.fillStyle = 'rgba(255,252,244,.94)'; x.strokeStyle = 'rgba(40,36,48,.9)'; x.lineWidth = 2; const bx = (256 - w) / 2; x.beginPath(); x.roundRect(bx, 4, w, 34, 10); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(120, 38); x.lineTo(128, 50); x.lineTo(136, 38); x.fill(); x.fillStyle = '#2a2430'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 128, 22, 240); return c; }

  /* ---------- 蓋房間 ---------- */
  const BEDS = [];                       // 花床：{x,z,w,moist,name,plants}
  const SPOT = {};                       // 地點
  const A = { cat: null, birds: [], bfs: [], bath: null, water: null, bubble: null, bubbleTx: null };
  let WORKER = null;

  function build(r, g, h) {
    T = h.T; H = h; G = new T.Group(); G.name = 'roof-garden'; g.add(G); ROOM = r; built = true; sprites.length = 0; OBST.length = 0; BEDS.length = 0; A.birds = []; A.bfs = []; GRID = null;
    const { x0, x1, cx, cz, outZ, inZ, sgn } = r; const season = SEASON();
    const zBack = Math.min(inZ, outZ) + 0.9, zFront = Math.max(inZ, outZ) - 0.2;       // 後排（遠離鏡頭）、前緣
    SPOT.back = zBack; SPOT.front = zFront;
    // 鋪面
    const pv = texOf(paverTex(), true); pv.repeat.set((r.w - 0.6) / 1.33, (r.d - 0.6) / 1.33);
    const floor = new T.Mesh(new T.PlaneGeometry(r.w - 0.6, r.d - 0.6), new T.MeshStandardMaterial({ map: pv, color: 0xd9cfbf, roughness: 0.9 })); floor.rotation.x = -Math.PI / 2; floor.position.set(cx, Y0 - 0.004, cz); floor.receiveShadow = true; G.add(floor);
    // 花床（後排三個）：木框＋土面＋作物精靈
    const wd = texOf(woodTex(), true), sl = texOf(soilTex(), true); sl.repeat.set(3, 1);
    const kinds = [['herb', 'flower', 'pepper', 'herb', 'flower'], ['pepper', 'herb', 'aloe', 'flower', 'herb'], ['flower', 'herb', 'herb', 'pepper', 'succ']];
    const bedDef = [[x0 + 5.2, 5.6, '香草花床'], [cx - 1.8, 5.6, '辣椒花床'], [x1 - 6.2, 5.6, '花草花床']];
    bedDef.forEach(([bx, bw, nm], i) => {
      const bz = zBack + 0.2, bh = 0.5, bd = 1.3;
      box(bw, bh, bd, new T.MeshStandardMaterial({ map: wd, roughness: 0.9 }), bx, Y0 + bh / 2, bz);
      const soil = new T.Mesh(new T.PlaneGeometry(bw - 0.2, bd - 0.2), new T.MeshStandardMaterial({ map: sl, roughness: 1 })); soil.rotation.x = -Math.PI / 2; soil.position.set(bx, Y0 + bh + 0.004, bz); soil.receiveShadow = true; G.add(soil);
      const plants = []; for (let k = 0; k < 5; k++) { const kind = kinds[i][k]; const s = spr(cropSprite(kind, 40 + i * 9 + k), { x: bx - bw / 2 + 0.55 + k * ((bw - 1.1) / 4), y: Y0 + bh - 0.06, z: bz + (k % 2 ? 0.16 : -0.12), w: 0.95, h: 1.15 }); plants.push(s); }
      BEDS.push({ x: bx, z: bz, w: bw, name: nm, moist: 0.55 - i * 0.12, plants, stand: [bx - 0.9 + i * 0.6, bz + bd / 2 + 0.75] });
      OBST.push({ t: 'r', x0: bx - bw / 2 - 0.15, x1: bx + bw / 2 + 0.15, z0: bz - bd / 2 - 0.2, z1: bz + bd / 2 + 0.15 });
    });
    // 樹：後排兩棵、靠近長椅一棵（高的放後面，不擋前面鏡頭）
    [[x0 + 1.4, zBack + 0.3, 101], [x1 - 1.6, zBack + 0.4, 102]].forEach(([x, z, sd]) => { spr(treeSprite(sd, season), { x, z, y: Y0 - 0.02 }); blob(x, z + 0.1, 1.3); OBST.push({ t: 'c', x, z, r: 0.9 }); });
    cylm(0.5, 0.55, 0.3, std({ color: 0x8a5a48 }), x0 + 1.4, Y0 + 0.15, zBack + 0.3, 12); cylm(0.5, 0.55, 0.3, std({ color: 0x8a5a48 }), x1 - 1.6, Y0 + 0.15, zBack + 0.4, 12);
    // 池塘：像素藍水＋睡蓮
    const pondX = cx - 6.5, pondZ = cz + 0.9;
    const wmat = new T.MeshStandardMaterial({ color: 0x3f8ab8, roughness: 0.12, metalness: 0.2, transparent: true, opacity: 0.92 });
    const pond = new T.Mesh(new T.CircleGeometry(1.9, 28), wmat); pond.rotation.x = -Math.PI / 2; pond.scale.y = 0.62; pond.position.set(pondX, Y0 + 0.02, pondZ); pond.receiveShadow = true; G.add(pond);
    const rim = new T.Mesh(new T.RingGeometry(1.9, 2.1, 28), std({ color: 0x8a867c })); rim.rotation.x = -Math.PI / 2; rim.scale.y = 0.62; rim.position.set(pondX, Y0 + 0.04, pondZ); G.add(rim);
    const ly = texOf(lilyTex()); [[-.7, .1], [.5, -.2], [.1, .45]].forEach(([dx, dz]) => { const o = new T.Mesh(new T.PlaneGeometry(0.5, 0.5), new T.MeshBasicMaterial({ map: ly, transparent: true, alphaTest: .5 })); o.rotation.x = -Math.PI / 2; o.position.set(pondX + dx, Y0 + 0.05, pondZ + dz); G.add(o); });
    A.pond = { x: pondX, z: pondZ }; OBST.push({ t: 'c', x: pondX, z: pondZ, r: 2.15, sz: 0.65 });
    // 長椅（面向前方）
    const benchX = cx + 3.2, benchZ = cz - 0.4; SPOT.bench = { x: benchX, z: benchZ };
    const bm = new T.MeshStandardMaterial({ map: wd, roughness: 0.85 });
    box(2.2, 0.1, 0.6, bm, benchX, Y0 + 0.5, benchZ); box(2.2, 0.5, 0.08, bm, benchX, Y0 + 0.85, benchZ - 0.28); [-0.9, 0.9].forEach(dx => box(0.1, 0.5, 0.5, std({ color: 0x2a2a30 }), benchX + dx, Y0 + 0.25, benchZ));
    OBST.push({ t: 'r', x0: benchX - 1.25, x1: benchX + 1.25, z0: benchZ - 0.45, z1: benchZ + 0.35 });
    // 傘桌（右前）
    const tx = x1 - 4.2, tz = zFront - 1.8; SPOT.table = { x: tx, z: tz };
    cylm(0.05, 0.05, 2.3, std({ color: 0x4a4a52, metalness: 0.5 }), tx, Y0 + 1.15, tz, 8);
    const canopy = new T.Mesh(new T.ConeGeometry(1.7, 0.55, 12, 1, true), new T.MeshStandardMaterial({ map: texOf(stripeTex(), true), side: T.DoubleSide, roughness: 0.8 })); canopy.material.map.repeat.set(3, 1); canopy.position.set(tx, Y0 + 2.45, tz); canopy.castShadow = true; G.add(canopy);
    cylm(0.8, 0.8, 0.07, std({ color: 0xe8e2d4 }), tx, Y0 + 0.75, tz, 18); cylm(0.07, 0.07, 0.75, std({ color: 0x4a4a52 }), tx, Y0 + 0.37, tz, 8);
    [[-1.0, 0.1], [1.0, 0.2]].forEach(([dx, dz], i) => { const s = spr(stoolSprite(), { x: tx + dx, z: tz + dz }); s.scale.setScalar(1.35); blob(tx + dx, tz + dz, 0.4); });
    OBST.push({ t: 'c', x: tx, z: tz, r: 1.0 });
    // 水龍頭＋水桶＋掃把＋水管（右後角落改放在左前）
    const wsx = x0 + 2.2, wsz = zFront - 1.0; SPOT.tap = { x: wsx, z: wsz };
    cylm(0.08, 0.08, 0.7, std({ color: 0x9aa0a8, metalness: 0.7, roughness: 0.3 }), wsx, Y0 + 0.35, wsz - 0.35, 8);
    spr(bucketSprite(), { x: wsx + 0.5, z: wsz - 0.2, w: 0.5, h: 0.5 }); spr(hoseSprite(), { x: wsx - 0.6, z: wsz - 0.15, w: 0.9, h: 0.7 }); A.broom = spr(broomSprite(), { x: wsx + 1.2, z: wsz - 0.35, w: 0.45, h: 1.5 }); A.broomHome = [wsx + 1.2, wsz - 0.35];
    blob(wsx, wsz - 0.3, 0.8); OBST.push({ t: 'r', x0: wsx - 0.9, x1: wsx + 1.5, z0: wsz - 0.6, z1: wsz - 0.1 });
    // 鳥浴盆＋麻雀
    const bx = cx + 0.3, bz = cz + 1.9; SPOT.bath = { x: bx, z: bz };
    cylm(0.12, 0.18, 0.8, std({ color: 0x9a9aa0 }), bx, Y0 + 0.4, bz, 10); cylm(0.5, 0.38, 0.14, std({ color: 0xaaaab0 }), bx, Y0 + 0.86, bz, 14);
    cylm(0.42, 0.42, 0.02, new T.MeshStandardMaterial({ color: 0x4a9ac8, roughness: 0.1 }), bx, Y0 + 0.93, bz, 14);
    OBST.push({ t: 'c', x: bx, z: bz, r: 0.6 });
    const bt = [0, 1].map(f => texOf(sparrowSprite(f).done())); A.birdT = bt;
    [[bx + 0.55, Y0 + 0.9, bz + 0.1], [x0 + 6.0, Y0, zFront - 0.3], [cx + 8, Y0, zFront - 0.6]].forEach(([x, y, z], i) => { const s = spr(sparrowSprite(i % 2), { x, y, z, w: 0.34, h: 0.3, cast: false }); s.userData.b = { i, y0: y, ph: i * 1.7, home: [x, z] }; A.birds.push(s); });
    // 貓窩＋貓（舊佈置的貓窩在 cx+6.4）
    const cbx = cx + 6.4, cbz = cz + 0.2; SPOT.cat = { x: cbx, z: cbz };
    const bed = new T.Mesh(new T.SphereGeometry(0.62, 14, 8), new T.MeshStandardMaterial({ color: 0xb8a4d8, roughness: 1 })); bed.scale.set(1, 0.32, 1); bed.position.set(cbx, Y0 + 0.16, cbz); bed.castShadow = true; G.add(bed);
    A.catT = [0, 1].map(f => texOf(catSprite(f).done())); A.cat = spr(catSprite(0), { x: cbx, y: Y0 + 0.2, z: cbz + 0.05, w: 0.95, h: 0.6 }); A.cat.userData.cat = { hunger: 0.3, f: 0 };
    A.bowl = new T.Mesh(new T.CylinderGeometry(0.16, 0.12, 0.08, 10), std({ color: 0xd8d2c4 })); A.bowl.position.set(cbx - 1.0, Y0 + 0.04, cbz + 0.8); G.add(A.bowl);
    // 路燈（兩盞）
    [x0 + 1.5, x1 - 1.5].forEach(x => { cylm(0.05, 0.05, 2.4, std({ color: 0x1d1d22 }), x, Y0 + 1.2, cz + 0.2, 8); const b = new T.Mesh(new T.SphereGeometry(0.2, 12, 8), new T.MeshStandardMaterial({ color: 0xfff1c2, emissive: 0xffd98a, emissiveIntensity: 1.5 })); b.position.set(x, Y0 + 2.5, cz + 0.2); G.add(b); });
    // 前緣小盆栽
    [[x0 + 5, 'flower'], [cx - 3.2, 'herb'], [cx + 5.2, 'succ'], [x1 - 1.2, 'aloe']].forEach(([x, k], i) => { spr(potSprite(k, 200 + i), { x, z: zFront + 0.05, w: 0.7, h: 0.84 }); blob(x, zFront + 0.1, 0.4); });
    // 蝴蝶（白天、不下雨才出來）
    const bc = [0xf2e070, 0xf8f4ec, 0xe89048];
    bc.forEach((col, i) => { const t2 = [0, 1].map(f => texOf(butterflySprite(f, col).done())); const s = spr(butterflySprite(0, col), { x: cx, y: 1.2, z: cz, w: 0.3, h: 0.26, cast: false, mat: { emissive: col, emissiveIntensity: 0.15 } }); s.userData.bf = { t2, i, c: [cx - 4 + i * 4.5, cz] }; A.bfs.push(s); });
    // 小餘
    makeWorker(); initMind();
    // 提示氣泡
    const bs = new T.Sprite(new T.SpriteMaterial({ transparent: true, depthWrite: false, depthTest: false })); bs.scale.set(2.6, 0.6, 1); bs.visible = false; bs.renderOrder = 10; G.add(bs); A.bubble = bs;
    // 水珠
    const N = 28, geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 3), 3));
    A.waterN = N; A.water = new T.Points(geo, new T.PointsMaterial({ color: 0xc8e4f4, size: 2.6, sizeAttenuation: false })); A.water.frustumCulled = false; G.add(A.water);
    G.traverse(o => { if (o.isMesh || o.isPoints || o.isSprite) o.userData.keep = true; });   // 不給大樓合併，才能整組藏起來
    return true;
  }

  /* ---------- 小餘：外觀與行走動畫 ---------- */
  function makeWorker() {
    const poses = ['pour', 'hold', 'umb', 'walk', 'sit'], WT = {};
    poses.forEach(pz => { WT[pz] = [0, 1].map(f => texOf(workerSprite(f, pz).done())); });
    const w = spr(workerSprite(0, 'hold'), { x: ROOM.x1 - 1.0, z: SPOT.back + 1.6, w: 40 / TDG, h: 56 / TDG, cast: true });
    w.userData.WT = WT; WORKER = w; w.visible = false;
    w.userData.blob = blob(w.position.x, w.position.z, 0.6);
  }
  function setPose(pose, f) { const m = WORKER.material; const t = WORKER.userData.WT[pose][f & 1]; if (m.map !== t) m.map = t; }

  /* ---------- 路徑：粗格 A* ---------- */
  const CELL = 0.4; let GRID = null;
  function blocked(x, z) { for (const o of OBST) { if (o.t === 'c') { const dz = (z - o.z) / (o.sz || 1); if ((x - o.x) ** 2 + dz * dz < o.r * o.r) return true; } else if (x > o.x0 && x < o.x1 && z > o.z0 && z < o.z1) return true; } return false; }
  function makeGrid() {
    const xa = ROOM.x0 + 0.6, xb = ROOM.x1 - 0.6, za = Math.min(ROOM.inZ, ROOM.outZ) + 0.2, zb = Math.max(ROOM.inZ, ROOM.outZ) + 0.9;
    const nx = Math.floor((xb - xa) / CELL), nz = Math.floor((zb - za) / CELL); const cells = new Uint8Array(nx * nz);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) cells[j * nx + i] = blocked(xa + (i + .5) * CELL, za + (j + .5) * CELL) ? 1 : 0;
    GRID = { xa, za, nx, nz, cells };
  }
  const toCell = (x, z) => [Math.max(0, Math.min(GRID.nx - 1, Math.floor((x - GRID.xa) / CELL))), Math.max(0, Math.min(GRID.nz - 1, Math.floor((z - GRID.za) / CELL)))];
  function nearestFree(i, j) { if (!GRID.cells[j * GRID.nx + i]) return [i, j]; for (let r = 1; r < 8; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) { const a = i + di, b = j + dj; if (a >= 0 && b >= 0 && a < GRID.nx && b < GRID.nz && !GRID.cells[b * GRID.nx + a]) return [a, b]; } return [i, j]; }
  function findPath(fx, fz, tx, tz) {
    if (!GRID) makeGrid();
    const [si, sj] = nearestFree(...toCell(fx, fz)), [ei, ej] = nearestFree(...toCell(tx, tz)); const { nx, nz, cells } = GRID;
    const key = (i, j) => j * nx + i, g = new Float32Array(nx * nz).fill(1e9), prev = new Int32Array(nx * nz).fill(-1), open = [[0, si, sj]]; g[key(si, sj)] = 0; const done = new Uint8Array(nx * nz);
    while (open.length) { open.sort((a, b) => a[0] - b[0]); const [, i, j] = open.shift(); if (done[key(i, j)]) continue; done[key(i, j)] = 1; if (i === ei && j === ej) break;
      for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) { if (!di && !dj) continue; const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= nx || b >= nz || cells[key(a, b)]) continue; if (di && dj && (cells[key(i + di, j)] || cells[key(i, j + dj)])) continue;
        const ng = g[key(i, j)] + (di && dj ? 1.414 : 1); if (ng < g[key(a, b)]) { g[key(a, b)] = ng; prev[key(a, b)] = key(i, j); open.push([ng + Math.hypot(ei - a, ej - b), a, b]); } } }
    const pts = []; let k = key(ei, ej); if (prev[k] < 0 && !(si === ei && sj === ej)) return [[tx, tz]];
    while (k >= 0) { const i = k % nx, j = (k / nx) | 0; pts.push([GRID.xa + (i + .5) * CELL, GRID.za + (j + .5) * CELL]); k = prev[k]; } pts.reverse(); pts.push([tx, tz]);
    // 簡化：拿掉共線點
    const out = [pts[0]]; for (let a = 1; a < pts.length - 1; a++) { const p0 = out[out.length - 1], p1 = pts[a], p2 = pts[a + 1]; if (Math.abs((p1[0] - p0[0]) * (p2[1] - p1[1]) - (p1[1] - p0[1]) * (p2[0] - p1[0])) > 1e-3) out.push(p1); } out.push(pts[pts.length - 1]); return out;
  }

  /* ---------- 小餘的腦袋 ---------- */
  const MIND = { act: 'away', until: 0, path: [], pi: 0, energy: 0.9, thirst: 0.8, mood: 0.6, litter: 0.2, curiosity: 0.5, thought: '', log: [], present: false, lastDecide: 0, stage: 0, pose: 'hold', day: '', seed: 0, dil: 0.7, target: null, pendingBed: -1, recent: [], shown: 0, ft: 0 };
  function say(text, why) { const L = MIND.log; L.push({ hm: new Date(tpMs()).toISOString().slice(11, 16), text, why }); if (L.length > 80) L.shift(); MIND.thought = text; showBubble(text); }
  function showBubble(text) { if (!A.bubble) return; const c = bubbleSprite(text); if (A.bubbleTx) A.bubbleTx.dispose(); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; A.bubbleTx = t; A.bubble.material.map = t; A.bubble.material.needsUpdate = true; MIND.shown = 4.5; A.bubble.visible = true; }
  function initMind() {
    MIND.seed = hashS('小餘'); MIND.dil = 0.55 + (MIND.seed % 40) / 100; MIND.curiosity = 0.3 + ((MIND.seed >> 7) % 50) / 100; makeGrid();
    const hr = hourNow(); if (hr >= 7.5 && hr < 17.5) { arrive(true); }
  }
  const doorPt = () => [ROOM.x1 - 0.9, SPOT.back + 1.7];
  function arrive(silent) { MIND.present = true; WORKER.visible = true; const d = doorPt(); WORKER.position.x = d[0]; WORKER.position.z = d[1]; MIND.act = 'idle'; MIND.until = 0; if (!silent) say('早安，今天的花園怎麼樣呢', '上班了，先看看花床'); }
  function leave() { MIND.act = 'leaving'; const d = doorPt(); startPath(d[0], d[1]); MIND.pose = 'walk'; say('今天先到這裡，明天見', '下班時間到了'); }
  function startPath(tx, tz) { MIND.path = findPath(WORKER.position.x, WORKER.position.z, tx, tz); MIND.pi = 0; }
  function walkTo(tx, tz, then) { MIND.act = 'walking'; MIND.after = then; startPath(tx, tz); }

  function decide(hr, w) {
    const day = dayKey(); if (MIND.day !== day) { MIND.day = day; MIND.thirst = 0.7; MIND.energy = 0.95; MIND.litter += 0.15; BEDS.forEach(b => { b.moist = Math.max(0.15, b.moist - 0.15); }); }
    const rainy = w.rain > 0.25, hot = w.temp >= 31, lunch = hr >= 12 && hr < 13, early = hr < 10.2, evening = hr >= 15.5;
    const cand = [];
    BEDS.forEach((b, i) => { const need = 1 - b.moist; let u = need * 1.5 * MIND.dil + 0.05; if (rainy) u = -1; else if (!(early || evening) && need < 0.8) u -= 0.5; if (hot && !early && !evening) u -= 0.4; if (lunch) u -= 0.8; if (MIND.thirst < 0.2) u -= 0.4; cand.push({ k: 'water', i, u, why: b.name + (rainy ? '' : need > 0.6 ? '很乾了' : '有點乾') }); });
    cand.push({ k: 'sweep', u: MIND.litter * 1.3 * MIND.dil - (rainy ? 0.7 : 0) - (lunch ? 0.5 : 0), why: '落葉積了一些' });
    cand.push({ k: 'drink', u: (1 - MIND.thirst) * 1.4 - 0.15, why: '口渴了' });
    cand.push({ k: 'rest', u: (1 - MIND.energy) * 1.5 + (lunch ? 1.1 : 0) - 0.1, why: lunch ? '午休時間' : '有點累' });
    const cat = A.cat.userData.cat; cand.push({ k: 'cat', u: cat.hunger * 1.2 - 0.2 + (rainy ? -0.2 : 0), why: '貓看起來餓了' });
    cand.push({ k: 'look', u: MIND.curiosity * 0.6 * (1 - MIND.energy * 0.3) + (w.cond === 'clear' ? 0.15 : 0) - 0.1, why: '想看看天空與遠方' });
    cand.push({ k: 'birds', u: MIND.curiosity * 0.5 - 0.15, why: '麻雀在洗澡' });
    cand.push({ k: 'check', u: 0.25 * MIND.dil, why: '巡一下有沒有病蟲害' });
    if (rainy) cand.push({ k: 'shelter', u: 1.6, why: '下雨了，水分夠，先去躲雨' });
    if (w.typhoon) cand.push({ k: 'leave', u: 3, why: '颱風，花園收工' });
    cand.forEach(c => { const rc = MIND.recent.filter(k => k === c.k + (c.i == null ? '' : c.i)).length; c.u -= rc * 0.35; c.u += (((MIND.seed >> 3) ^ (c.i || 0) * 977 ^ (c.k.length * 131) ^ Math.floor(tpMs() / 60000)) % 100) / 900; });
    cand.sort((a, b) => b.u - a.u); return cand[0];
  }

  function begin(c, w) {
    const T0 = MIND; T0.cur = c; T0.recent.push(c.k + (c.i == null ? '' : c.i)); if (T0.recent.length > 4) T0.recent.shift(); const rnd = (a, b) => a + Math.random() * (b - a);
    switch (c.k) {
      case 'water': { const b = BEDS[c.i]; say('去澆' + b.name, c.why); T0.fill = T0.can || 0; walkTo(...(T0.can > 0.5 ? b.stand : [SPOT.tap.x + 0.7, SPOT.tap.z + 0.5]), T0.can > 0.5 ? { k: 'pourBed', i: c.i } : { k: 'fill', i: c.i }); break; }
      case 'drink': say('去水龍頭喝口水', c.why); walkTo(SPOT.tap.x + 0.2, SPOT.tap.z + 0.7, { k: 'drink' }); break;
      case 'sweep': say('把落葉掃一掃', c.why); walkTo(SPOT.tap.x + 2.6, SPOT.tap.z - 0.3, { k: 'sweep' }); break;
      case 'rest': say(c.why + '，去長椅坐坐', c.why); walkTo(SPOT.bench.x, SPOT.bench.z + 0.7, { k: 'sit' }); break;
      case 'cat': say('貓咪該吃東西了', c.why); walkTo(A.bowl.position.x + 0.3, A.bowl.position.z + 0.7, { k: 'feed' }); break;
      case 'look': say('去前面看看遠方', c.why); walkTo(WORKER.position.x * 0 + (ROOM.cx + (Math.random() - .5) * 10), SPOT.front - 0.1, { k: 'gaze' }); break;
      case 'birds': say('麻雀來洗澡了', c.why); walkTo(SPOT.bath.x - 1.4, SPOT.bath.z + 0.7, { k: 'gaze2' }); break;
      case 'check': { const b = BEDS[Math.floor(Math.random() * BEDS.length)]; say('看看' + b.name + '的葉子', c.why); walkTo(b.stand[0], b.stand[1], { k: 'inspect' }); break; }
      case 'shelter': say('撐傘到傘桌躲雨', c.why); walkTo(SPOT.table.x, SPOT.table.z + 0.9, { k: 'umb' }); break;
      case 'leave': leave(); break;
    }
  }
  function arrived(a, hr) {
    const T0 = MIND;
    switch (a.k) {
      case 'fill': T0.act = 'fill'; T0.until = 3.0; T0.pose = 'hold'; T0.next = { k: 'goBed', i: a.i }; break;
      case 'pourBed': T0.act = 'pour'; T0.until = 6; T0.bi = a.i; break;
      case 'drink': T0.act = 'drink'; T0.until = 3.5; T0.pose = 'hold'; break;
      case 'sweep': T0.act = 'sweep'; T0.until = 9; break;
      case 'sit': T0.act = 'sit'; T0.until = 16 + Math.random() * 10; WORKER.position.x = SPOT.bench.x; WORKER.position.z = SPOT.bench.z + 0.08; break;
      case 'feed': T0.act = 'feed'; T0.until = 4; break;
      case 'gaze': case 'gaze2': T0.act = 'gaze'; T0.until = 7 + Math.random() * 5; break;
      case 'inspect': T0.act = 'inspect'; T0.until = 5; break;
      case 'umb': T0.act = 'umb'; T0.until = 18 + Math.random() * 12; break;
    }
  }
  function finish() {
    const T0 = MIND, a = T0.act;
    if (a === 'fill') { T0.can = 1; const i = T0.next.i; say('水裝滿了，去' + BEDS[i].name, '壺裡有水了'); walkTo(...BEDS[i].stand, { k: 'pourBed', i }); return; }
    if (a === 'pour') { BEDS[T0.bi].moist = Math.min(1, BEDS[T0.bi].moist + 0.55); T0.can = Math.max(0, (T0.can || 1) - 0.6); T0.energy -= 0.06; T0.mood += 0.03; }
    if (a === 'drink') { T0.thirst = 1; }
    if (a === 'sweep') { T0.litter = Math.max(0, T0.litter - 0.7); T0.energy -= 0.08; }
    if (a === 'sit') { T0.energy = Math.min(1, T0.energy + 0.5); T0.thirst -= 0.05; }
    if (a === 'feed') { A.cat.userData.cat.hunger = 0; say('吃飽了喔', '餵過貓了'); T0.mood += 0.05; }
    if (a === 'gaze') { T0.curiosity = Math.max(0.2, T0.curiosity - 0.2); T0.mood += 0.04; }
    if (a === 'inspect') { T0.curiosity += 0.02; }
    T0.act = 'idle'; T0.until = 0; T0.pose = 'hold'; T0.idleAt = tpMs();
  }

  function stepMind(dt) {
    const hr = hourNow(), w = wx(), M = MIND;
    // 自然變化：口渴、體力、花床乾、落葉、貓餓
    const tk = dt * (M.fast || 1);
    M.thirst = Math.max(0, M.thirst - tk * 0.0016 * (w.temp > 29 ? 1.5 : 1)); if (M.present && M.act !== 'sit') M.energy = Math.max(0, M.energy - tk * 0.0009);
    BEDS.forEach(b => { b.moist = Math.max(0, b.moist - tk * 0.00045 * (0.6 + Math.max(0, w.temp - 20) / 14) * (1 + w.wind * 0.4)); if (w.rain > 0.2) b.moist = Math.min(1, b.moist + tk * 0.004 * w.rain); });
    M.litter = Math.min(1, M.litter + tk * 0.00018 * (1 + w.wind * 2) * (SEASON() === '秋' ? 1.6 : 1));
    const cat = A.cat.userData.cat; cat.hunger = Math.min(1, cat.hunger + tk * 0.00035);
    // 上下班
    if (!M.present) { if (hr >= 7.5 && hr < 17.3 && !w.typhoon) arrive(false); return; }
    if (M.act === 'leaving') { if (M.pi >= M.path.length) { M.present = false; WORKER.visible = false; M.act = 'away'; if (WORKER.userData.blob) WORKER.userData.blob.visible = false; } }
    else if (hr >= 17.5 || hr < 7) leave();
    // 行為
    if (M.act === 'idle') { M.lastDecide += dt; if (M.lastDecide > 1.2 + Math.random() * 2) { M.lastDecide = 0; const c = decide(hr, w); if (c && c.u > 0.12) begin(c, w); else { M.until = 3; M.act = 'wait'; M.pose = 'hold'; } } }
    else if (M.act === 'wait') { M.until -= dt; if (M.until <= 0) { M.act = 'idle'; M.lastDecide = 9; } }
    else if (M.act === 'walking' || M.act === 'leaving') walkStep(dt);
    else if (M.until > 0) { M.until -= dt; if (M.until <= 0) finish(); }
    if (M.shown > 0) { M.shown -= dt; if (M.shown <= 0 && A.bubble) A.bubble.visible = false; }
  }
  function walkStep(dt) {
    const M = MIND, P = M.path; if (M.pi >= P.length) { if (M.act === 'walking') arrived(M.after, hourNow()); M.pose = 'hold'; return; }
    const tgt = P[M.pi], dx = tgt[0] - WORKER.position.x, dz = tgt[1] - WORKER.position.z, d = Math.hypot(dx, dz), sp = 1.35 * dt;
    if (d <= sp) { WORKER.position.x = tgt[0]; WORKER.position.z = tgt[1]; M.pi++; }
    else { WORKER.position.x += dx / d * sp; WORKER.position.z += dz / d * sp; M.dirx = dx / d; M.dirz = dz / d; }
    M.pose = 'walk';
  }

  /* ---------- 每格 ---------- */
  let acc = 0, animT = 0;
  function visible() { let o = G; while (o) { if (o.visible === false) return false; o = o.parent; } return true; }
  function tick(t, dt, focus) {
    if (!built || !G) return; if (dt > 0.25) dt = 0.25;
    if (R0.roofInset && R0.roofInset.on) { if (G.visible) G.visible = false; return; }   // 原版 HD-2D 屋頂在畫時，這個備用花園整個藏起來
    if (!G.visible) G.visible = true;
    if (!visible()) { acc = 0; return; }
    animT += dt; const O = window.__office, az = O && O.controls ? O.controls.az : Math.PI / 4;
    const camRx = Math.cos(az), camRz = -Math.sin(az);
    sprites.forEach(s => { s.rotation.y = az; });
    stepMind(dt);
    animateAll(dt, az, camRx, camRz);
  }
  function animateAll(dt, az, rx, rz) {
    const M = MIND, w = wx();
    if (WORKER.visible) {
      let pose = M.pose, f = Math.floor(animT * (pose === 'walk' ? 4.2 : 1.6)) & 1, lift = 0, scx = WORKER.userData.face || 1;
      if (M.act === 'walking' || M.act === 'leaving') { pose = 'walk'; lift = Math.abs(Math.sin(animT * 8.4)) * 0.05; if (M.dirx != null) { scx = (M.dirx * rx + M.dirz * rz) >= 0 ? 1 : -1; WORKER.userData.face = scx; } }
      else if (M.act === 'pour') { pose = 'pour'; }
      else if (M.act === 'sit') { pose = 'sit'; lift = -0.42; }
      else if (M.act === 'umb') { pose = 'umb'; }
      else if (M.act === 'sweep') { pose = 'hold'; f = Math.floor(animT * 3) & 1; }
      else if (M.act === 'gaze') { pose = 'hold'; scx = (Math.sin(animT * 0.25) > 0 ? 1 : -1); }
      else pose = 'hold';
      setPose(pose, f);
      WORKER.scale.x = scx; WORKER.position.y = Y0 + lift;
      const b = WORKER.userData.blob; if (b) { b.visible = true; b.position.x = WORKER.position.x; b.position.z = WORKER.position.z; }
      if (A.bubble) A.bubble.position.set(WORKER.position.x, Y0 + 2.9, WORKER.position.z);
      // 澆水：水珠沿拋物線落進花床
      const pouring = M.act === 'pour' || M.act === 'fill'; const pos = A.water.geometry.attributes.position.array;
      for (let i = 0; i < A.waterN; i++) { const ph = ((animT * 1.6 + i / A.waterN) % 1);
        if (pouring) { const dir = scx * 0.28 * rx, dirz = scx * 0.28 * rz, sx = WORKER.position.x + (rx * scx) * 0.55, sz = WORKER.position.z + rz * scx * 0.55; pos[i * 3] = sx + (rx * scx) * ph * 0.7 + (Math.random() - .5) * .06; pos[i * 3 + 1] = Y0 + 1.15 + ph * 0.1 - ph * ph * 1.0; pos[i * 3 + 2] = sz + rz * scx * ph * 0.7 - ph * 0.0; if (pos[i * 3 + 1] < Y0 + 0.3) pos[i * 3 + 1] = Y0 + 0.3 + Math.random() * 0.05; }
        else pos[i * 3 + 1] = -50; }
      A.water.geometry.attributes.position.needsUpdate = true;
      if (M.act === 'pour' && M.bi != null) { const b = BEDS[M.bi]; b.plants.forEach(p => { p.position.y += (Y0 + 0.44 - p.position.y) * 0.1; }); }
    }
    // 掃把：掃地時跟著小餘揮，其餘時間靠在水龍頭旁
    if (A.broom) { if (M.act === 'sweep' && WORKER.visible) { const sw = Math.sin(animT * 3.2); A.broom.position.set(WORKER.position.x + rx * (WORKER.userData.face || 1) * (0.55 + sw * 0.25), Y0, WORKER.position.z + rz * (WORKER.userData.face || 1) * (0.55 + sw * 0.25)); A.broom.rotation.z = 0.5 * (WORKER.userData.face || 1); } else { A.broom.position.set(A.broomHome[0], Y0, A.broomHome[1]); A.broom.rotation.z = 0; } }
    // 貓：睡著，偶爾翻身
    { const c = A.cat; const f = (Math.floor(animT * 1.2) % 7 === 0) ? 1 : 0; if (c.material.map !== A.catT[f]) c.material.map = A.catT[f]; c.scale.x = 1; }
    // 麻雀：跳一下、往右往左
    A.birds.forEach((b, i) => { const d = b.userData.b, ph = (animT * 0.35 + d.ph) % 1; b.position.y = d.y0 + (ph < 0.06 ? Math.sin(ph / 0.06 * Math.PI) * 0.18 : 0); b.visible = w.rain < 0.6; b.material.map = A.birdT[Math.floor(animT * 0.5 + i) % 2]; });
    // 蝴蝶
    const day = (() => { const e = ctxOf().ENV; return e ? !e.night : true; })();
    A.bfs.forEach((b, i) => { const d = b.userData.bf, tt = animT * 0.6 + i * 2.1; const fly = 0.5 + 0.5 * Math.sin(animT * 0.45 + i * 2); b.visible = day && w.rain < 0.3; b.position.set(d.c[0] + (Math.sin(tt * 1.3) * 1.6 + Math.sin(tt * 3.1) * 0.3) * fly, Y0 + 0.9 + Math.sin(tt * 2.3) * 0.3 + Math.abs(Math.sin(tt * 9)) * 0.1, d.c[1] + Math.cos(tt * 1.1) * 0.9 * fly); b.material.map = d.t2[Math.floor(animT * (fly > 0.5 ? 9 : 1.5) + i) % 2]; });
  }

  R0.deco = R0.deco || {};
  R0.deco.garden = (r, g, h) => { try { return build(r, g, h); } catch (e) { console.warn('屋頂花園 HD-2D 蓋失敗，改用舊佈置', e); G = null; built = false; return false; } };
  R0.zone({ id: 'roof-garden', tick });
  R0.garden = {
    MIND, BEDS, SPOT, log: MIND.log,
    // 測試用：快轉小餘的世界（只推進腦袋與動作，不畫面）
    step(sec, fast = 1) { MIND.fast = fast; for (let k = 0; k < sec / 0.1; k++) { animT += 0.1; stepMind(0.1); } MIND.fast = 1; },
    force(k, i) { if (!MIND.present) arrive(true); MIND.act = 'idle'; begin({ k, i, u: 1, why: '測試' }, wx()); },
    arriveNow() { if (!MIND.present) arrive(true); },
  };
})();
