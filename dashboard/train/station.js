/* 夜航 第一站：燈籠渡口。雪夜的河港小鎮，可以整個走進去玩。
 * 範圍：月台、主街、橫巷、茶寮、燈籠舖、客棧、倉庫、廣場老松、石橋、燈塔、碼頭棧橋、結冰的河灣。
 * 玩法：點亮七盞石燈、冰釣、堆雪人、找紙鶴、摸貓、敲鐘；茶寮接今日菜單、佈告欄接委託板、郵筒接信箱、棧橋放水燈、月台蓋戳章。
 * 所有貼圖都在瀏覽器裡用程式算出來（雪、石板、木板、冰、瓦），草、松樹、石頭、冰柱、燈籠用實例化一次畫完。
 */
window.TRAIN_STATION = function (K) {
'use strict';
const T = K.T, M = K.M, TIER = K.TIER, box = K.box, cyl = K.cyl, col = K.col, C = K.C, std = K.std, rng = K.rng, PI = Math.PI;
const add = (g, m, p, r, s) => K.B.add(g, m, p, r, s);
const SAVE = 'train.port.v1';
let S = { lit: [], cranes: [], fish: {}, snowman: 0, pets: 0, done: false, bell: 0 };
try { Object.assign(S, JSON.parse(localStorage.getItem(SAVE) || '{}')); } catch (e) { }
const save = () => { try { localStorage.setItem(SAVE, JSON.stringify(S)); } catch (e) { } };
const WY = -.75, ICEY = -.62, QZ = 20.4;

/* ---------- 雜訊與程式貼圖 ---------- */
function noise2(seed) { const R = rng(seed), P = 64, g = new Float32Array(P * P); for (let i = 0; i < g.length; i++) g[i] = R();
  return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); const x0 = xi & 63, x1 = (xi + 1) & 63, y0 = yi & 63, y1 = (yi + 1) & 63; const a = g[y0 * P + x0], b = g[y0 * P + x1], c = g[y1 * P + x0], d = g[y1 * P + x1]; return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; }; }
function fbm(n, x, y, o) { let a = .5, s = 0; for (let i = 0; i < o; i++) { s += a * n(x, y); x *= 2; y *= 2; a *= .5; } return s; }
const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const n1 = noise2(3), n2 = noise2(17), n3 = noise2(29);
const TS = TIER > 1 ? 1024 : 512;
function texSet(N, fn, nStr) {
  const H = new Float32Array(N * N), mk = () => { const c = document.createElement('canvas'); c.width = c.height = N; return c; }, cm = mk(), cn = mk(), cr = mk();
  const gm = cm.getContext('2d'), gn = cn.getContext('2d'), gr = cr.getContext('2d'), im = gm.createImageData(N, N), inn = gn.createImageData(N, N), ir = gr.createImageData(N, N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const o = fn(x / N, y / N), i = y * N + x, k = i * 4; H[i] = o[0]; im.data[k] = o[1] * 255; im.data[k + 1] = o[2] * 255; im.data[k + 2] = o[3] * 255; im.data[k + 3] = 255; ir.data[k] = 0; ir.data[k + 1] = o[4] * 255; ir.data[k + 2] = 0; ir.data[k + 3] = 255; }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const xa = (x + 1) % N, xb = (x + N - 1) % N, ya = (y + 1) % N, yb = (y + N - 1) % N; let dx = (H[y * N + xa] - H[y * N + xb]) * nStr, dy = (H[ya * N + x] - H[yb * N + x]) * nStr; const l = 1 / Math.hypot(dx, dy, 1), k = (y * N + x) * 4; inn.data[k] = (-dx * l * .5 + .5) * 255; inn.data[k + 1] = (dy * l * .5 + .5) * 255; inn.data[k + 2] = (l * .5 + .5) * 255; inn.data[k + 3] = 255; }
  gm.putImageData(im, 0, 0); gn.putImageData(inn, 0, 0); gr.putImageData(ir, 0, 0);
  const tx = (c, srgb) => { const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; t.anisotropy = Math.min(8, K.renderer.capabilities.getMaxAnisotropy()); return t; };
  return { map: tx(cm, true), normalMap: tx(cn), roughnessMap: tx(cr) };
}
const matOf = (set, o) => new T.MeshStandardMaterial(Object.assign({ map: set.map, normalMap: set.normalMap, roughnessMap: set.roughnessMap, roughness: 1, metalness: 0, envMapIntensity: .35 }, o || {}));
const MAT = {};
function makeMaterials() {
  // 雪：柔和起伏加細顆粒
  MAT.snow = matOf(texSet(TS, (u, v) => { const h = fbm(n1, u * 8, v * 8, 5), g = n2(u * 64, v * 64), k = .86 + .16 * h + .04 * g; return [h + g * .06, .78 * k, .84 * k, .97 * k, .88 - .1 * g]; }, 5), { envMapIntensity: .2 });
  // 濕石板：不規則石塊，縫裡積雪
  { const G = 8, R = rng(5), cx = [], cy = [], tn = []; for (let i = 0; i < G * G; i++) { cx.push(.2 + R() * .6); cy.push(.2 + R() * .6); tn.push(R()); }
    MAT.cobble = matOf(texSet(TS, (u, v) => { const x = u * G, y = v * G, xi = Math.floor(x), yi = Math.floor(y); let d1 = 9, d2 = 9, id = 0;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const gx = xi + i, gy = yi + j, k = ((gy + G) % G) * G + ((gx + G) % G), dx = gx + cx[k] - x, dy = gy + cy[k] - y, d = Math.hypot(dx, dy); if (d < d1) { d2 = d1; d1 = d; id = k; } else if (d < d2) d2 = d; }
      const e = d2 - d1, st = sm(.03, .22, e), sn = sm(.58, .7, fbm(n3, u * 4, v * 4, 5)) * sm(.0, .1, e + .06), dk = .35 + .65 * sm(0, .09, e), t = .55 + .7 * tn[id], w = fbm(n1, u * 32, v * 32, 2);
      const r = (.15 * t + .05 * w) * dk, g = (.17 * t + .05 * w) * dk, b = (.24 * t + .06 * w) * dk; return [st * (.6 + .3 * tn[id]) + sn * .25, r + (.8 - r) * sn, g + (.86 - g) * sn, b + (.97 - b) * sn, .22 + .68 * sn + .1 * w]; }, 6), { envMapIntensity: .9 }); }
  // 木棧板：長條木板，邊角結霜
  MAT.plank = matOf(texSet(TS, (u, v) => { const P = 6, y = v * P, id = Math.floor(y), fy = y - id, off = (id * .37) % 1, ux = (u + off) % 1, gap = Math.min(sm(0, .05, fy), sm(1, .95, fy)) * (Math.abs(ux - .5) > .492 ? 0 : 1);
    const gr = fbm(n2, u * 4 + id * 5.3, v * 64, 4), fr = sm(.6, .82, fbm(n1, u * 4, v * 4, 5) + .12 * gr) * .8, t = (.7 + .5 * gr) * (.85 + .3 * ((id * 7) % 5) / 5) * (.35 + .65 * gap);
    const r = .30 * t, g = .19 * t, b = .13 * t; return [gap * .7 + gr * .15 + fr * .2, r + (.8 - r) * fr, g + (.85 - g) * fr, b + (.95 - b) * fr, .5 + .4 * fr]; }, 5), { envMapIntensity: .7 });
  // 冰：裂紋與積雪斑塊
  MAT.ice = matOf(texSet(TS, (u, v) => { const a = fbm(n1, u * 4, v * 4, 5), b2 = fbm(n3, u * 8 + 9, v * 8, 4), cr = Math.max(1 - sm(0, .012, Math.abs(a - .5)), (1 - sm(0, .008, Math.abs(b2 - .47))) * .7), sn = sm(.55, .66, fbm(n2, u * 8, v * 8, 5)), d = .8 + .4 * fbm(n2, u * 16, v * 16, 3);
    const r = (.22 + .5 * cr) * d, g = (.36 + .45 * cr) * d, b = (.52 + .4 * cr) * d; return [sn * .8 + cr * .1, r + (.82 - r) * sn, g + (.88 - g) * sn, Math.min(1, b + (.98 - b) * sn), .1 + .1 * cr + .78 * sn]; }, 4), { envMapIntensity: 1.3, metalness: .1 });
  // 屋瓦
  MAT.tile = matOf(texSet(512, (u, v) => { const row = v * 8, fr = row - Math.floor(row), cx2 = Math.abs(Math.sin((u * 10 + (Math.floor(row) % 2) * .5) * PI)), h = Math.pow(cx2, .6) * .7 + (1 - fr) * .3, w = .7 + .5 * fbm(n1, u * 16, v * 16, 3) * h; return [h, .10 * w, .13 * w, .18 * w, .42]; }, 7), { envMapIntensity: .8 });
  // 砌石
  { MAT.stone = matOf(texSet(512, (u, v) => { const row = v * 6, ri = Math.floor(row), fy = row - ri, x = u * 4 + (ri % 2) * .5, fx = x - Math.floor(x), m = Math.min(sm(0, .08, fx), sm(1, .92, fx), sm(0, .1, fy), sm(1, .9, fy)), w = fbm(n2, u * 16, v * 16, 4), t = (.6 + .6 * w) * (.4 + .6 * m), sn = sm(.6, .72, fbm(n1, u * 4, v * 4, 3) + fy * .15) * m;
      const r = .2 * t, g = .21 * t, b = .26 * t; return [m + w * .3, r + (.8 - r) * sn, g + (.85 - g) * sn, b + (.95 - b) * sn, .75]; }, 5)); }
  MAT.plaster = std(0xb9ad92, { map: K.TEX.plaster, roughness: .95, envMapIntensity: .3 });
  MAT.timber = std(0x4a3528, { map: K.TEX.wood, roughness: .7, envMapIntensity: .4 });
  MAT.board = std(0x6a4a36, { map: K.TEX.wood, roughness: .75, envMapIntensity: .4 });
  MAT.woodD = std(0x8a6a56, { map: K.TEX.wood, roughness: .6, side: T.DoubleSide });
  MAT.iron = std(0x1b1e24, { metalness: .7, roughness: .5 });
  MAT.snowP = std(0xdfe8fb, { roughness: .9, envMapIntensity: .2 });     // 物件上的積雪（不需要貼圖）
  MAT.cloth = std(0x7a1f24, { roughness: .9 }); MAT.cloth2 = std(0x1f3a5a, { roughness: .9 }); MAT.sack = std(0x9a8662, { roughness: 1 });
  MAT.dark = std(0x0d1016, { roughness: .9 }); MAT.glassDark = std(0x0e1626, { roughness: .15, metalness: .4, envMapIntensity: 1.4 });
  MAT.paperR = new T.MeshBasicMaterial({ color: new T.Color(2.2, .62, .2) }); MAT.paperY = new T.MeshBasicMaterial({ color: new T.Color(2.2, 1.35, .55) }); MAT.paperOff = std(0x5a2a22, { roughness: .8 });
  MAT.vc = new T.MeshStandardMaterial({ vertexColors: true, roughness: .9, envMapIntensity: .25 });
  MAT.vcFlat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .88, envMapIntensity: .25, flatShading: true });
  // 亮著的紙窗（三種）
  MAT.win = [0, 1, 2].map(k => new T.MeshBasicMaterial({ color: new T.Color(1.7, 1.45, 1.1), map: K.ctex(128, 160, (g, w, h) => { const R = rng(40 + k), gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffcf86'); gr.addColorStop(1, '#f39a4a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(255,240,200,${R() * .12})`; g.fillRect(R() * w, R() * h, 3, 3); }
    g.fillStyle = 'rgba(70,35,20,.35)'; if (k === 1) { g.beginPath(); g.ellipse(w * .3, h * .95, 26, 50, 0, 0, 7); g.fill(); g.beginPath(); g.arc(w * .3, h * .52, 17, 0, 7); g.fill(); } if (k === 2) { g.fillRect(w * .58, h * .55, 30, 80); for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(w * .7 + (i - 2) * 9, h * .5 - R() * 14, 6, 16, (i - 2) * .3, 0, 7); g.fill(); } }
    g.strokeStyle = '#3a2416'; g.lineWidth = 5; g.strokeRect(2, 2, w - 4, h - 4); g.lineWidth = 3; for (let i = 1; i < 3; i++) { g.beginPath(); g.moveTo(w * i / 3, 0); g.lineTo(w * i / 3, h); g.stroke(); } for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(0, h * i / 4); g.lineTo(w, h * i / 4); g.stroke(); } }, { clamp: true }) }));
}

/* ---------- 幾何小工具 ---------- */
function xf(g, p, r, s) { const m = new T.Matrix4().compose(new T.Vector3(...(p || [0, 0, 0])), new T.Quaternion().setFromEuler(new T.Euler(...(r || [0, 0, 0]))), new T.Vector3(...(s || [1, 1, 1]))); const n = g.index ? g.toNonIndexed() : g.clone(); n.applyMatrix4(m); return n; }
function merge(list, colors) {
  let n = 0; list.forEach(g => n += g.attributes.position.count); const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), cl = colors ? new Float32Array(n * 3) : null; let o = 0;
  list.forEach((g, i) => { const c = g.attributes.position.count; pos.set(g.attributes.position.array, o * 3); if (g.attributes.normal) nor.set(g.attributes.normal.array, o * 3); if (g.attributes.uv) uv.set(g.attributes.uv.array, o * 2);
    if (cl) { const k = g.attributes.color; for (let j = 0; j < c; j++) { if (k) { cl[(o + j) * 3] = k.getX(j); cl[(o + j) * 3 + 1] = k.getY(j); cl[(o + j) * 3 + 2] = k.getZ(j); } else cl.set(colors[i], (o + j) * 3); } } o += c; });
  const b = new T.BufferGeometry(); b.setAttribute('position', new T.BufferAttribute(pos, 3)); b.setAttribute('normal', new T.BufferAttribute(nor, 3)); b.setAttribute('uv', new T.BufferAttribute(uv, 2)); if (cl) b.setAttribute('color', new T.BufferAttribute(cl, 3)); return b;
}
// 平地：UV 直接用世界座標，相鄰的地塊紋路會接起來
function flat(mat, x0, x1, z0, z1, y, tile) { const g = new T.PlaneGeometry(x1 - x0, z1 - z0, 1, 1); g.rotateX(-PI / 2); g.translate((x0 + x1) / 2, y, (z0 + z1) / 2); const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / tile, -p.getZ(i) / tile); add(g, mat); }
function shapeFlat(mat, pts, y, tile) { const sh = new T.Shape(pts.map(p => new T.Vector2(p[0], -p[1]))); const g = new T.ShapeGeometry(sh); g.rotateX(-PI / 2); g.translate(0, y, 0); const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / tile, -p.getZ(i) / tile); add(g, mat); }

const icicles = [], glows = [], pools = [], lans = [], cords = [], smokes = [], rects = [];   // rects：草不要長進去的範圍
const glow = (x, y, z, s, c) => glows.push([x, y, z, s, c || 0]);
const pool = (x, z, r, k) => pools.push([x, z, r, k == null ? 1 : k]);

/* ---------- 房子：在自己的座標裡蓋（屋脊沿 X），再整棟轉 0 或 90 度擺進鎮上 ---------- */
function house(o) {
  const rot = o.rot || 0, cs = Math.cos(rot), sn = Math.sin(rot), cx = o.x, cz = o.z, w = o.w, d = o.d, h = o.h || 3.0, wall = o.wall || MAT.plaster, R = rng(o.seed || 1);
  const W = (lx, ly, lz) => [cx + lx * cs + lz * sn, ly, cz - lx * sn + lz * cs];
  const L = (geo, mat, p, rx) => add(geo, mat, W(p[0], p[1], p[2]), [rx || 0, rot, 0, 'YXZ']);
  const bx = (mat, a, b, c, lx, ly, lz, tm, rx) => { const g = new T.BoxGeometry(a, b, c); if (tm) { const uv = g.attributes.uv, dm = [[c, b], [c, b], [a, c], [a, c], [a, b], [a, b]]; for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) { const i = f * 4 + v; uv.setXY(i, uv.getX(i) * dm[f][0] / tm, uv.getY(i) * dm[f][1] / tm); } } L(g, mat, [lx, ly, lz], rx); };
  bx(MAT.stone, w + .24, .5, d + .24, 0, .25, 0, 1.6); bx(wall, w, h - .45, d, 0, .45 + (h - .45) / 2, 0, 1.2);
  // 木構架
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(a => bx(MAT.timber, .2, h - .4, .2, a[0] * (w / 2 - .06), .4 + (h - .4) / 2, a[1] * (d / 2 - .06), .6));
  [-1, 1].forEach(sg => { bx(MAT.timber, w + .06, .18, .08, 0, h - .1, sg * (d / 2 + .01), .6); bx(MAT.timber, w + .06, .14, .07, 0, .56, sg * (d / 2 + .01), .6); bx(MAT.timber, .08, .18, d + .06, sg * (w / 2 + .01), h - .1, 0, .6); bx(MAT.timber, .07, .14, d + .06, sg * (w / 2 + .01), .56, 0, .6);
    for (let x = -w / 2 + 1.5; x < w / 2 - 1; x += 1.6) bx(MAT.timber, .12, h - .7, .06, x, .5 + (h - .7) / 2, sg * (d / 2 + .012), .6);
    for (let z = -d / 2 + 1.5; z < d / 2 - 1; z += 1.6) bx(MAT.timber, .06, h - .7, .12, sg * (w / 2 + .012), .5 + (h - .7) / 2, z, .6); });
  // 屋頂、積雪、屋脊、簷口冰柱
  const ov = o.ov || .6, span = d / 2 + ov, rise = o.rise || span * .62, a = Math.atan2(rise, span), Ls = Math.hypot(span, rise) + .12, rw = w + 1.0;
  [-1, 1].forEach(sg => { const t = sg * a, ny = Math.cos(a), nz = sg * Math.sin(a);
    bx(MAT.tile, rw, .12, Ls, 0, h + rise / 2 + .05, sg * span / 2, 2, t);
    bx(MAT.snowP, rw - .08, .16, Ls * .9, 0, h + rise / 2 + .05 + ny * .13 + .03, sg * span / 2 * .94 + nz * .13, null, t);
    L(new T.CylinderGeometry(.11, .11, rw - .1, 10).rotateZ(PI / 2), MAT.snowP, [0, h + .1, sg * (span - .08)]);
    for (let x = -rw / 2 + .15; x < rw / 2 - .1; x += .16 + R() * .3) if (R() < .75) { const p = W(x, h - .02, sg * (span + .02)); icicles.push([p[0], p[1], p[2], .1 + R() * R() * .55]); } });
  L(new T.CylinderGeometry(.17, .17, rw, 10).rotateZ(PI / 2), MAT.snowP, [0, h + rise + .12, 0]);
  { const e = rise * (1 - (d / 2) / span), sh = new T.Shape([new T.Vector2(-d / 2, 0), new T.Vector2(d / 2, 0), new T.Vector2(d / 2, e), new T.Vector2(0, rise), new T.Vector2(-d / 2, e)]); const g = new T.ExtrudeGeometry(sh, { depth: w - .02, bevelEnabled: false }); g.rotateY(PI / 2); g.translate(-w / 2 + .01, h, 0); L(g, wall, [0, 0, 0]);
    [-1, 1].forEach(sg => { bx(MAT.timber, .08, .14, Ls, sg * (w / 2 + .01), h + rise / 2 - .06, -span / 2, .6, -a); bx(MAT.timber, .08, .14, Ls, sg * (w / 2 + .01), h + rise / 2 - .06, span / 2, .6, a); bx(MAT.timber, .08, e + rise * .5, .12, sg * (w / 2 + .012), h + (e + rise * .5) / 2, 0, .6); }); }
  // 窗：face 0=+z 1=-z 2=+x 3=-x；u 是沿牆的位置
  const face = (f, u, y, out) => f === 0 ? [u, y, d / 2 + out] : f === 1 ? [u, y, -d / 2 - out] : f === 2 ? [w / 2 + out, y, u] : [-w / 2 - out, y, u];
  const fr = f => f < 2 ? 0 : PI / 2, nrm = f => f === 0 ? [0, 1] : f === 1 ? [0, -1] : f === 2 ? [1, 0] : [-1, 0];
  const pl = (mat, ww, hh, f, u, y, out) => { const g = new T.PlaneGeometry(ww, hh); g.rotateY([0, PI, PI / 2, -PI / 2][f]); L(g, mat, face(f, u, y, out)); };
  const fb = (mat, a2, b2, c2, f, u, y, out, tm) => { const p = face(f, u, y, out); f < 2 ? bx(mat, a2, b2, c2, p[0], p[1], p[2], tm) : bx(mat, c2, b2, a2, p[0], p[1], p[2], tm); };
  (o.wins || []).forEach((q, i) => { const f = q[0], u = q[1], y = q[2] || 1.6, ww = q[3] || .9, hh = q[4] || 1.1, lit = q[5] !== 0;
    fb(MAT.timber, ww + .16, hh + .16, .06, f, u, y, .03, .6); pl(lit ? MAT.win[(i + (o.seed || 0)) % 3] : MAT.glassDark, ww, hh, f, u, y, .065); fb(MAT.timber, ww + .3, .06, .16, f, u, y - hh / 2 - .08, .08, .6); fb(MAT.snowP, ww + .26, .07, .14, f, u, y - hh / 2 - .02, .09);
    if (lit) { const p = face(f, u, y, .3), n = nrm(f), wp = W(p[0], p[1], p[2]), g2 = W(p[0] + n[0] * 1.3, 0, p[2] + n[1] * 1.3); glow(wp[0], wp[1], wp[2], 2.2, 1); pool(g2[0], g2[2], 2.6, .55); } });
  (o.doors || []).forEach(q => { const f = q[0], u = q[1]; fb(MAT.timber, 1.2, 2.2, .08, f, u, 1.5, .03, .6); fb(MAT.board, 1.0, 2.0, .06, f, u, 1.45, .06, .5); fb(M.brass, .06, .14, .05, f, u + .36, 1.4, .1); fb(MAT.stone, 1.5, .2, .6, f, u, .1, .3, 1.6); fb(MAT.snowP, 1.4, .05, .5, f, u, .21, .32);
    const p = face(f, u + (q[2] || -.85), 2.25, .32), wp = W(p[0], p[1], p[2]); lans.push([wp[0], wp[1], wp[2], 0, 1.15]); const b = face(f, u + (q[2] || -.85), 2.5, .2); fb(MAT.iron, .04, .04, .36, f, u + (q[2] || -.85), 2.52, .2); glow(wp[0], wp[1], wp[2], 3.0, 0); const n = nrm(f), g2 = W(p[0] + n[0] * .9, 0, p[2] + n[1] * .9); pool(g2[0], g2[2], 3.4, .9); });
  if (o.chim) { const q = o.chim; bx(MAT.stone, .6, 1.5, .6, q[0], h + rise * .55 + .5, q[1], 1.2); bx(MAT.snowP, .7, .12, .7, q[0], h + rise * .55 + 1.3, q[1]); const p = W(q[0], h + rise * .55 + 1.4, q[1]); smokes.push(p); }
  if (o.sign) { const q = o.sign, f = q[0]; fb(MAT.timber, q[3] || 2.2, .62, .08, f, q[1], q[2] || 2.75, .12, .6); pl(new T.MeshBasicMaterial({ map: K.signTex(q[4], 768, 200, q[5] || '#2a1a14'), color: new T.Color(1.25, 1.2, 1.1) }), (q[3] || 2.2) - .14, .5, f, q[1], q[2] || 2.75, .165); fb(MAT.snowP, (q[3] || 2.2) + .04, .07, .14, f, q[1], (q[2] || 2.75) + .34, .12); }
  const hw = rot ? d / 2 : w / 2, hd = rot ? w / 2 : d / 2; col(cx - hw - .12, cx + hw + .12, cz - hd - .12, cz + hd + .12); def.camBlocks.push([cx - hw - .5, cx + hw + .5, cz - hd - .5, cz + hd + .5, h + rise + .3]); rects.push([cx - hw - .5, cx + hw + .5, cz - hd - .5, cz + hd + .5]);
  return { W, L, bx, h, rise, span };
}

/* ---------- 小道具 ---------- */
let G_BARREL = null;
function barrelGeo() { if (G_BARREL) return G_BARREL; const pts = [[0, 0], [.25, 0], [.3, .22], [.325, .45], [.3, .68], [.25, .9], [0, .9]].map(p => new T.Vector2(p[0], p[1])); const hoops = [.13, .45, .77].map(y => xf(new T.TorusGeometry(y === .45 ? .33 : .295, .016, 6, 20), [0, y, 0], [PI / 2, 0, 0]));
  G_BARREL = { wood: xf(new T.LatheGeometry(pts, 18)), open: xf(new T.LatheGeometry(pts.slice(1, 6), 18, 0, 4.3)), iron: merge(hoops), snow: xf(new T.SphereGeometry(.25, 12, 8), [0, .91, 0], null, [1, .3, 1]) }; return G_BARREL; }
function barrel(x, z, o) { o = o || {}; const g = barrelGeo(), y = o.y || 0, r = o.r || [0, (x * 7 + z * 3) % 6, 0], s = o.s || 1, ss = [s, s, s]; add(o.open ? g.open : g.wood, o.open ? MAT.woodD : M.wood, [x, y, z], r, ss); add(g.iron, MAT.iron, [x, y, z], r, ss); if (!o.r && !o.open && !o.nosnow) add(g.snow, MAT.snowP, [x, y, z], r, ss); if (!o.nocol) col(x - .3, x + .3, z - .3, z + .3); }
function crate(x, y, z, s, ry, snow) { const g = new T.BoxGeometry(s, s, s); add(g, MAT.board, [x, y + s / 2, z], [0, ry || 0, 0]); [[1, 0], [0, 1]].forEach((a, i) => { add(new T.BoxGeometry(s + .03, .07, s + .03), MAT.timber, [x, y + (i ? .08 : s - .08), z], [0, ry || 0, 0]); }); [-1, 1].forEach(k => add(new T.BoxGeometry(.07, s, s + .03), MAT.timber, [x + Math.cos(ry || 0) * k * (s / 2 - .04), y + s / 2, z - Math.sin(ry || 0) * k * (s / 2 - .04)], [0, ry || 0, 0])); if (snow !== 0) add(new T.BoxGeometry(s * .96, .07, s * .96), MAT.snowP, [x, y + s + .03, z], [0, ry || 0, 0]); }
function sack(x, y, z, ry) { add(new T.SphereGeometry(.3, 12, 9), MAT.sack, [x, y + .2, z], [0, ry || 0, 0], [1.2, .7, .85]); add(new T.SphereGeometry(.07, 8, 6), MAT.sack, [x + Math.cos(ry || 0) * .36, y + .3, z - Math.sin(ry || 0) * .36]); }
function lampPost(x, z, sideX, sideZ) { cyl(MAT.iron, .05, .07, 3.0, x, 1.5, z, 8); cyl(MAT.stone, .16, .2, .3, x, .15, z, 8); add(new T.SphereGeometry(.2, 10, 6), MAT.snowP, [x, .3, z], null, [1, .35, 1]); const lx = x + (sideX || 0) * .5, lz = z + (sideZ || 0) * .5; add(new T.BoxGeometry(Math.abs(sideX || 0) * .5 + .05, .05, Math.abs(sideZ || 0) * .5 + .05), MAT.iron, [(x + lx) / 2, 2.95, (z + lz) / 2]); lans.push([lx, 2.62, lz, 1, 1.25]); glow(lx, 2.62, lz, 3.4, 0); pool(lx, lz, 4.2, 1); add(new T.ConeGeometry(.26, .14, 8), MAT.iron, [lx, 2.9, lz]); add(new T.SphereGeometry(.2, 8, 6), MAT.snowP, [lx, 2.98, lz], null, [1, .4, 1]); col(x - .1, x + .1, z - .1, z + .1); }
function fence(x0, z0, x1, z1) { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / 1.6)); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; cyl(MAT.timber, .06, .07, 1.0, x, .5, z, 6); add(new T.SphereGeometry(.1, 8, 6), MAT.snowP, [x, 1.02, z], null, [1, .6, 1]); } const a = Math.atan2(-(z1 - z0), x1 - x0), l = Math.hypot(x1 - x0, z1 - z0);[.45, .8].forEach(y => add(new T.BoxGeometry(l, .06, .05), MAT.timber, [(x0 + x1) / 2, y, (z0 + z1) / 2], [0, a, 0])); add(new T.BoxGeometry(l, .04, .07), MAT.snowP, [(x0 + x1) / 2, .85, (z0 + z1) / 2], [0, a, 0]); col(Math.min(x0, x1) - .06, Math.max(x0, x1) + .06, Math.min(z0, z1) - .06, Math.max(z0, z1) + .06); }
function strand(a, b, n, sag, pal, grp) { let px = null; for (let i = 0; i <= n * 3; i++) { const t = i / (n * 3), x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t - Math.sin(t * PI) * sag, z = a[2] + (b[2] - a[2]) * t; if (px) cords.push(px[0], px[1], px[2], x, y, z); px = [x, y, z]; if (i % 3 === 1 && (i - 1) / 3 < n) lans.push([x, y - .17, z, pal[((i - 1) / 3) % pal.length], .78, grp || 0]); } }

/* ---------- 車站本體 ---------- */
const def = { name: '燈籠渡口', outdoor: true, light: 0xffb468, hemi: 0x6f7fd0, bounds: [-7, 46, -2.15, 29.4], camY: 9, spawn: [1.6, -1.1, PI / 2], fog: .021, bloom: 1.05,
  note: '雪夜的河港小鎮。整個鎮都能走：主街、茶寮、廣場、石橋、燈塔、棧橋，還能走下結冰的河灣。先去找火盆旁的站務員。' };
def.groundY = (x, z) => { if (z > QZ && x > 2.6 && x < 5.4 && z < 22.0) return Math.max(ICEY, -(z - QZ) / 1.6 * .62); if (z > QZ + .1 && x < 9.9) return ICEY; if (x > 31.4 && x < 36.6 && z > 9.7 && z < 12.9) return Math.sin((x - 31.4) / 5.2 * PI) * .75; return 0; };
def.surface = (x, z) => { if (z < 2.6 && x > -.2 && x < 26.2) return 'wood'; if (z > QZ) return x > 10.9 && x < 14.1 ? 'wood' : x < 9.9 && z > 22 ? 'ice' : 'stone'; if ((x > 11.2 && x < 14.8) || (z > 9.8 && z < 12.8)) return 'stone'; return 'snow'; };
def.camBlocks = [[39.4, 43.6, 13.5, 17.7, 11], [5.2, 8.0, 14.6, 17.4, 9], [20.1, 22.9, -2.1, .4, 3.4]];
def.camMax = (x, z) => (z < 3 && x > -1 && x < 27) ? 3.15 : 9;

def.build = function () {
  const ex = []; this.extra = ex; const self = this; makeMaterials();
  const R = rng(2024), tickers = [];
  /* 地面：一路鋪到地平線，鐵道在月台後方低一階 */
  flat(MAT.snow, -260, 32.5, -2.45, QZ, 0, 6); flat(MAT.snow, 35.5, 300, -2.45, QZ, 0, 6); flat(MAT.snow, -260, 300, -260, -2.45, -.95, 6);
  box(MAT.stone, 560, 1.1, .4, 20, -.5, -2.5, 1.6); box(MAT.snowP, 560, .06, .46, 20, .04, -2.52);
  // 鐵軌與枕木
  flat(std(0x1c1f2a, { roughness: 1 }), -260, 300, -5.8, -2.7, -.93, 1);[-3.48, -4.92].forEach(z => box(std(0x8a93a8, { metalness: .8, roughness: .3 }), 560, .08, .07, 20, -.86, z)); { const g = []; for (let x = -60; x < 100; x += .8) g.push(xf(new T.BoxGeometry(.22, .09, 2.3), [x, -.9, -4.2])); add(merge(g), std(0x2b1d14, { roughness: 1 })); }
  // 主街、橫巷石板路
  flat(MAT.cobble, 11.3, 14.7, 2.6, QZ, .012, 2.4); flat(MAT.cobble, -7.5, 31.6, 9.9, 12.7, .014, 2.4); flat(MAT.cobble, 36.4, 46.5, 9.9, 12.7, .014, 2.4); flat(MAT.cobble, -7.5, 46.5, 19.3, QZ, .016, 2.4);
  rects.push([11.0, 15.0, 2.4, QZ], [-8, 47, 9.6, 13.0], [-8, 47, 19.0, QZ + 1], [-.4, 26.4, -3, 2.8], [32.2, 35.8, 2, 21]);
  // 月台
  flat(MAT.plank, -.2, 26.2, -2.3, 2.6, .02, 1.6); box(MAT.stone, 26.4, .5, .3, 13, -.24, 2.6, 1.6); box(M.brassDull, 26.4, .03, .08, 13, .035, -2.28);
  [[0, 26.2, 2.45, 2.7]].forEach(a => { for (let x = a[0]; x < a[1]; x += 1.1 + R()) add(new T.SphereGeometry(.5, 10, 6), MAT.snowP, [x, 0, 2.75 + R() * .2], null, [1 + R(), .22 + R() * .15, .6]); });

  /* 停靠的列車（外觀）：四節車，深綠車身、亮窗、黃銅腰線、積雪的弧頂 */
  const green = std(0x1c3a2e, { roughness: .35, envMapIntensity: 1.2 }), under = C(0x14171c), roofM = C(0x15241e);
  for (let k = 0; k < 4; k++) { const x0 = -34.4 + k * 18.2, len = 17.6, xc = x0 + len / 2;
    box(green, len, 2.7, 3.0, xc, 1.75, -4.2); box(under, len - .6, .55, 2.6, xc, .15, -4.2); box(M.brass, len, .05, .04, xc, 1.25, -2.69); box(M.brass, len, .05, .04, xc, 2.55, -2.69); box(under, .5, 2.2, 2.2, x0 - .3, 1.6, -4.2);
    add(new T.CylinderGeometry(1.5, 1.5, len, 20, 1, false, 0, PI), roofM, [xc, 3.08, -4.2], [0, 0, PI / 2], [.42, 1, 1]); add(new T.CylinderGeometry(1.53, 1.53, len - .1, 16, 1, true, .5, PI - 1), MAT.snowP, [xc, 3.1, -4.2], [0, 0, PI / 2], [.46, 1, 1]);
    for (let x = x0 + 1.3; x < x0 + len - 1.6; x += 2.2) { if (k === 2 && Math.abs(x + .65 - 1.2) < 1.2) continue; add(new T.PlaneGeometry(1.3, 1.0), MAT.win[Math.abs(x | 0) % 3], [x + .65, 1.95, -2.69]); box(M.brass, 1.4, .05, .05, x + .65, 2.47, -2.68); box(M.brass, 1.4, .05, .05, x + .65, 1.43, -2.68); box(M.velvet, .2, 1.0, .03, x + .1, 1.95, -2.685); box(MAT.snowP, 1.36, .05, .08, x + .65, 1.47, -2.66); if (x > -3 && x < 28) pool(x + .65, -1.4, 2.4, .5); }
    for (let x = x0 + 1.6; x < x0 + len; x += 4.8) [0, 1.3].forEach(dx => cyl(under, .42, .42, 3.0, x + dx, -.42, -4.2, 16, [PI / 2, 0, 0])); }
  box(C(0x2a1a14), 1.0, 2.0, .06, 1.2, 1.25, -2.68, .6); box(M.brass, 1.1, .05, .08, 1.2, 2.27, -2.67); add(new T.PlaneGeometry(.5, .5), MAT.win[0], [1.2, 1.8, -2.64]); box(M.brassDull, 1.2, .12, .5, 1.2, .14, -2.45); lans.push([.4, 2.3, -2.55, 1, .9]); glow(.4, 2.3, -2.5, 2.4, 0);
  col(-40, 60, -3.4, -2.42);
  /* 木造雨棚：柱、斜撐、橫樑、瓦頂積雪、冰柱、一整排紙燈籠 */
  for (let x = 1; x <= 25; x += 4) { box(MAT.timber, .24, 3.3, .24, x, 1.65, 2.2, .6); box(MAT.stone, .44, .3, .44, x, .15, 2.2, 1.2); col(x - .16, x + .16, 2.04, 2.36); box(MAT.timber, .16, .18, 4.7, x, 3.2, .05, .6); box(MAT.timber, .12, 1.0, .12, x, 2.85, 1.72, .6, [.75, 0, 0]);[-.5, .5].forEach(dx => box(MAT.timber, .1, .8, .1, x + dx * .9, 2.95, 2.2, .6, [0, 0, dx > 0 ? .9 : -.9])); }
  box(MAT.timber, 25.4, .2, .2, 13, 3.32, 2.2, .8); box(MAT.timber, 25.4, .2, .2, 13, 3.32, -2.1, .8); box(MAT.tile, 26.6, .1, 5.9, 13, 3.66, .1, 2, [.1, 0, 0]); box(MAT.snowP, 26.4, .16, 5.5, 13, 3.8, .1, null, [.1, 0, 0]); add(new T.CylinderGeometry(.12, .12, 26.4, 8).rotateZ(PI / 2), MAT.snowP, [13, 3.5, 2.98]);
  for (let x = -.2; x < 26.2; x += .14 + R() * .3) if (R() < .8) icicles.push([x, 3.36, 3.04, .12 + R() * R() * .6]);
  for (let x = 2; x <= 24; x += 2) { const y = 2.72 + Math.sin(x * 1.3) * .08; cords.push(x, y + .6, 1.2, x, y + .2, 1.2); lans.push([x, y, 1.2, x % 4 ? 0 : 1, 1.25]); if (x % 4 === 0) glow(x, y, 1.2, 3.2, 0); pool(x, 1.2, 3.2, .7); }
  // 站名牌、長椅、行李、戳章台、售票亭
  box(MAT.timber, 2.6, .9, .12, 13, 2.2, -2.2, .6); add(new T.PlaneGeometry(2.4, .72), new T.MeshBasicMaterial({ map: K.signTex(['燈籠渡口', '夜航 第一站'], 1024, 308, '#1f2a26'), color: new T.Color(1.2, 1.15, 1.05) }), [13, 2.2, -2.13]);[11.62, 14.38].forEach(x => box(MAT.timber, .12, 2.2, .12, x, 1.1, -2.2));
  [[5, -1.75], [17.5, -1.75]].forEach(([x, z]) => { box(M.wood, 1.8, .07, .5, x, .45, z, .6); box(M.wood, 1.8, .5, .06, x, .8, z - .24, .6, [-.12, 0, 0]);[[-.8, 0], [.8, 0]].forEach(a => box(MAT.iron, .06, .45, .46, x + a[0], .225, z)); col(x - .9, x + .9, z - .3, z + .28); });
  for (let i = 0; i < 4; i++) { box(i % 2 ? M.bagA : M.bagB, .6, .36, .4, 8.2 + (i % 2) * .2, .2 + ((i / 2) | 0) * .36, -1.7 + (i % 2) * .1, .5); box(M.brass, .04, .37, .41, 8.2 + (i % 2) * .2, .2 + ((i / 2) | 0) * .36, -1.7 + (i % 2) * .1); } col(7.8, 8.8, -2.0, -1.4);
  box(MAT.timber, .9, .9, .6, 6.8, .45, 1.5, .6); box(M.wood, 1.0, .05, .7, 6.8, .92, 1.5, .6); box(M.cream, .34, .012, .24, 6.65, .952, 1.5, null, [0, .2, 0]); cyl(C(0x8a2a2a), .05, .06, .12, 7.05, 1.0, 1.45, 10); cyl(M.wood, .03, .03, .1, 7.05, 1.1, 1.45, 8); col(6.35, 7.25, 1.2, 1.8);
  box(M.wood, 2.6, 2.4, 2.0, 21.5, 1.2, -1.0, .8); box(MAT.timber, 2.8, .12, 2.2, 21.5, 2.45, -1.0); add(new T.ConeGeometry(2.2, 1.0, 4), MAT.tile, [21.5, 3.0, -1.0], [0, PI / 4, 0]); add(new T.PlaneGeometry(1.3, .8), MAT.win[1], [21.5, 1.55, .012]); box(M.brass, 1.5, .06, .1, 21.5, 1.1, .04); box(M.brass, 1.5, .06, .1, 21.5, 2.0, .04); box(MAT.timber, 1.7, .08, .4, 21.5, 1.05, .15); add(new T.PlaneGeometry(1.4, .36), K.boardMat(['渡船票', '尚未開賣'], '#3a1f1a'), [21.5, 2.24, .02]); col(20.2, 22.8, -2.0, .3);

  /* 鎮上的房子 */
  const tea = house({ x: 7.2, z: 6.4, w: 6.4, d: 4.8, h: 3.1, seed: 1, wins: [[1, -1.8, 1.7], [1, 1.2, 1.7], [0, -1.6, 1.7], [0, 1.6, 1.7], [3, 0, 1.7, 1.2, 1.1]], doors: [[0, 0, .9]], chim: [-1.6, -.6], sign: [2, 0, 3.0, 2.6, ['茶寮 一盞暖'], '#3a1a14'] });
  // 茶寮面向主街的外帶窗口：櫃台、紅布棚、茶釜
  box(MAT.timber, .5, 1.0, 3.0, 10.75, .5, 6.4, .6); box(M.wood, .7, .06, 3.2, 10.8, 1.03, 6.4, .6); add(new T.PlaneGeometry(2.6, 1.3), MAT.win[2], [10.41, 1.95, 6.4], [0, PI / 2, 0]); box(MAT.cloth, 1.3, .05, 3.6, 10.95, 2.75, 6.4, null, [0, 0, -.32]); box(MAT.snowP, 1.2, .08, 3.5, 10.95, 2.82, 6.4, null, [0, 0, -.32]);[4.75, 8.05].forEach(z => cyl(MAT.timber, .04, .04, 2.6, 11.4, 1.3, z, 6));
  cyl(MAT.iron, .16, .13, .22, 10.85, 1.17, 5.5, 12); cyl(MAT.iron, .03, .03, .1, 10.85, 1.32, 5.5, 6);[6.1, 6.5, 6.9].forEach(z => cyl(M.ceramic, .05, .04, .07, 10.9, 1.1, z, 10)); smokes.push([10.85, 1.4, 5.5, .35]); col(10.4, 11.15, 4.9, 7.9); pool(12, 6.4, 5, 1); glow(10.6, 2.0, 6.4, 3.2, 1);
  const shop = house({ x: 19.0, z: 6.4, w: 6.6, d: 4.8, h: 3.1, seed: 2, wall: MAT.board, wins: [[1, -1.8, 1.7], [1, 1.5, 1.7], [0, 1.8, 1.7], [3, -1.2, 1.7, 1.3, 1.2], [3, 1.3, 1.7, 1.3, 1.2]], doors: [[0, -.6, 1.0]], sign: [3, 0, 3.0, 2.4, ['燈籠舖'], '#1f2a26'] });
  // 燈籠舖門口掛滿燈籠的架子
  box(MAT.timber, .1, 2.4, .1, 15.2, 1.2, 4.6, .6); box(MAT.timber, .1, 2.4, .1, 15.2, 1.2, 8.2, .6); box(MAT.timber, .1, .1, 3.8, 15.2, 2.4, 6.4, .6); box(MAT.snowP, .16, .05, 3.8, 15.2, 2.47, 6.4); for (let i = 0; i < 6; i++) { lans.push([15.2, 2.05 - (i % 2) * .42, 4.95 + i * .58, i % 3 === 0 ? 1 : i % 3 === 1 ? 0 : 2, .95]); } glow(15.2, 1.9, 6.4, 4.2, 0); pool(14.4, 6.4, 4.6, 1); col(15.1, 15.3, 4.5, 4.7); col(15.1, 15.3, 8.1, 8.3);
  house({ x: 27.4, z: 6.3, w: 6.0, d: 5.2, h: 3.4, seed: 3, rot: PI / 2, wall: MAT.board, wins: [[2, 0, 1.9, 1.0, 1.0, 0], [0, -1.5, 1.9], [1, 1.2, 1.9, .9, 1.0, 0]], doors: [[0, .8, -.9]], sign: [0, -1.2, 3.0, 1.8, ['倉庫'], '#2a2420'] });
  house({ x: -2.6, z: 6.2, w: 5.4, d: 4.6, h: 2.9, seed: 4, wins: [[1, -1.2, 1.6], [1, 1.2, 1.6, .9, 1.1, 0], [0, 0, 1.6], [2, 0, 1.6]], doors: [[0, -1.6, .9]], chim: [1.4, .4] });
  const inn = house({ x: 19.6, z: 16.2, w: 7.2, d: 5.2, h: 3.6, rise: 2.6, seed: 5, wins: [[1, -2.4, 1.7], [1, 0, 1.7], [1, 2.4, 1.7], [3, -1.4, 1.7], [3, 1.4, 1.7], [0, -2, 1.7], [0, 2, 1.7, .9, 1.1, 0], [2, 0, 1.7]], doors: [[1, 1.2, -.95]], chim: [2.2, .5], sign: [1, -1.4, 3.1, 2.6, ['渡口客棧'], '#3a1a14'] });
  house({ x: 28.0, z: 16.3, w: 5.6, d: 5.0, h: 3.0, seed: 6, wall: MAT.board, wins: [[1, -1.2, 1.7, 1, 1.1, 0], [1, 1.3, 1.7], [3, 0, 1.7]], doors: [[1, 0, .95]] });
  house({ x: -3.2, z: 16.2, w: 5.6, d: 4.8, h: 3.0, seed: 7, rot: PI / 2, wins: [[2, -1.2, 1.7], [2, 1.2, 1.7], [0, 0, 1.7], [1, 0, 1.7, .9, 1.1, 0]], doors: [[2, 0, .9]], chim: [-1.2, .4] });
  house({ x: 41.5, z: 5.6, w: 5.0, d: 4.4, h: 2.8, seed: 8, wins: [[0, -1.2, 1.6], [0, 1.2, 1.6], [3, 0, 1.6]], doors: [[0, 0, .9]], chim: [1.2, -.4] });

  /* 橫跨主街與橫巷的燈籠串 */
  strand([10.6, 3.6, 4.4], [15.6, 3.6, 4.6], 7, .5, [0, 1, 0, 2]); strand([10.6, 3.6, 8.6], [15.6, 3.6, 8.4], 7, .5, [1, 0, 2, 0]); strand([11.0, 3.5, 13.6], [16.0, 3.9, 13.8], 7, .55, [0, 1]); strand([11.2, 3.4, 18.6], [16.0, 3.9, 18.6], 7, .5, [2, 0, 1]);
  strand([4.2, 3.3, 9.0], [4.4, 3.6, 13.9], 6, .5, [0, 2]); strand([22.2, 3.3, 8.9], [22.6, 3.8, 13.7], 6, .5, [1, 0]); strand([-.4, 3.1, 8.6], [-.6, 3.2, 13.6], 6, .45, [0, 1, 2]);
  [[4.3, 11.3, 6, .9], [22.4, 11.3, 6, .9], [13, 4.5, 6, .8], [13, 8.5, 6, .8], [13.5, 13.7, 6, .9], [13.6, 18.6, 6, .9], [-.5, 11.2, 5, .8]].forEach(a => pool(a[0], a[1], a[2], a[3]));
  // 路燈
  lampPost(11.0, 2.9, 1, 0); lampPost(15.0, 19.0, -1, 0); lampPost(1.2, 12.95, 0, -1); lampPost(8.2, 9.65, 0, 1); lampPost(18.4, 12.95, 0, -1); lampPost(26.0, 9.65, 0, 1); lampPost(30.6, 12.95, 0, -1); lampPost(37.4, 9.65, 0, 1); lampPost(44.0, 12.95, 0, -1); lampPost(-5.4, 9.65, 0, 1); lampPost(7.0, 19.1, 0, 1); lampPost(24.6, 19.1, 0, 1); lampPost(40.5, 19.1, 0, 1);

  /* 廣場：老松（任務完成後整棵亮起）、水井、佈告欄、火盆 */
  const TREE = [6.6, 16.0];
  cyl(MAT.stone, 1.5, 1.6, .4, TREE[0], .2, TREE[1], 16); add(new T.TorusGeometry(1.45, .12, 6, 20), MAT.snowP, [TREE[0], .42, TREE[1]], [PI / 2, 0, 0]); col(TREE[0] - 1.3, TREE[0] + 1.3, TREE[1] - 1.3, TREE[1] + 1.3); rects.push([TREE[0] - 1.8, TREE[0] + 1.8, TREE[1] - 1.8, TREE[1] + 1.8]);
  for (let k = 0; k < 4; k++) { let prev = null; for (let i = 0; i <= 26; i++) { const t = i / 26, a = t * PI * 3.2 + k * PI / 2, r = 3.3 * (1 - t) + .35, y = 2.5 + t * 7.2, p = [TREE[0] + Math.cos(a) * r, y, TREE[1] + Math.sin(a) * r]; if (prev) cords.push(prev[0], prev[1], prev[2], p[0], p[1], p[2]); prev = p; if (i % 2 === 1) lans.push([p[0], p[1] - .14, p[2], (i + k) % 3, .62, 1]); } }
  // 水井
  { const x = 2.2, z = 14.6; add(new T.CylinderGeometry(.8, .85, .8, 14, 1, true), MAT.stone, [x, .4, z]); add(new T.TorusGeometry(.8, .1, 6, 16), MAT.snowP, [x, .82, z], [PI / 2, 0, 0]); add(new T.CircleGeometry(.72, 14), MAT.dark, [x, .5, z], [-PI / 2, 0, 0]);[-.75, .75].forEach(d => box(MAT.timber, .12, 2.0, .12, x + d, 1.0, z, .6)); box(MAT.tile, 2.0, .08, 1.2, x, 2.15, z - .3, 2, [-.5, 0, 0]); box(MAT.tile, 2.0, .08, 1.2, x, 2.15, z + .3, 2, [.5, 0, 0]); box(MAT.snowP, 1.9, .1, 1.0, x, 2.26, z - .3, null, [-.5, 0, 0]); box(MAT.snowP, 1.9, .1, 1.0, x, 2.26, z + .3, null, [.5, 0, 0]); cyl(MAT.timber, .05, .05, 1.6, x, 1.7, z, 8, [0, 0, PI / 2]); add(barrelGeo().wood, M.wood, [x + .2, .84, z], null, [.4, .4, .4]); col(x - .9, x + .9, z - .9, z + .9); rects.push([x - 1.3, x + 1.3, z - 1.3, z + 1.3]); }
  // 佈告欄（接委託板）
  { const x = 9.6, z = 13.25; box(MAT.timber, .12, 2.2, .12, x - .95, 1.1, z, .6); box(MAT.timber, .12, 2.2, .12, x + .95, 1.1, z, .6); box(MAT.board, 1.9, 1.2, .08, x, 1.5, z, .8); add(new T.PlaneGeometry(1.7, 1.0), K.boardMat(['鎮上佈告', '委託與例行事項'], '#2a2420'), [x, 1.5, z - .05], [0, PI, 0]); box(MAT.tile, 2.3, .07, .6, x, 2.28, z, 2, [.25, 0, 0]); box(MAT.snowP, 2.2, .1, .5, x, 2.36, z, null, [.25, 0, 0]);[[-.5, 1.7], [.3, 1.4], [.55, 1.75], [-.2, 1.25]].forEach((a, i) => add(new T.PlaneGeometry(.26, .32), i % 2 ? M.cream : M.paper, [x + a[0], a[1], z + .045], [0, 0, (i - 1.5) * .08])); col(x - 1.05, x + 1.05, z - .12, z + .12); }
  // 火盆
  const FIRE = [10.3, 0, 14.6];
  { const x = FIRE[0], z = FIRE[2]; cyl(MAT.iron, .5, .32, .3, x, .62, z, 14); add(new T.TorusGeometry(.5, .04, 6, 18), MAT.iron, [x, .77, z], [PI / 2, 0, 0]); for (let i = 0; i < 3; i++) { const a = i * PI * 2 / 3; cyl(MAT.iron, .03, .03, .7, x + Math.cos(a) * .32, .3, z + Math.sin(a) * .32, 6, [Math.sin(a) * .25, 0, -Math.cos(a) * .25]); cyl(MAT.timber, .06, .06, .6, x + Math.cos(a + 1) * .1, .82, z + Math.sin(a + 1) * .1, 7, [PI / 2 - .4, a, 0]); } add(new T.CircleGeometry(.4, 12), new T.MeshBasicMaterial({ color: new T.Color(3, .9, .2) }), [x, .76, z], [-PI / 2, 0, 0]); col(x - .45, x + .45, z - .45, z + .45); rects.push([x - 1.2, x + 1.2, z - 1.2, z + 1.2]); }
  // 路標
  { const x = 14.9, z = 13.2; cyl(MAT.timber, .06, .07, 2.6, x, 1.3, z, 8); add(new T.SphereGeometry(.1, 8, 6), MAT.snowP, [x, 2.62, z], null, [1, .6, 1]);[['碼頭 ↓', 2.3, 0], ['← 茶寮', 1.95, .25], ['燈塔 →', 1.6, -.2], ['← 冰灣', 1.25, .1]].forEach(a => { box(MAT.board, 1.0, .26, .05, x + .1, a[1], z, .8, [0, a[2], 0]); add(new T.PlaneGeometry(.92, .22), new T.MeshBasicMaterial({ map: K.signTex([a[0]], 256, 64, '#3a2a20'), color: new T.Color(1.2, 1.2, 1.1) }), [x + .1 - Math.sin(a[2]) * .03, a[1], z - .03 * Math.cos(a[2])], [0, PI + a[2], 0]); }); col(x - .1, x + .1, z - .1, z + .1); }
  // 郵筒（接信箱）
  { const x = 16.3, z = 12.95; cyl(C(0x8a1f1f), .22, .22, .95, x, .6, z, 14); add(new T.SphereGeometry(.22, 14, 8, 0, PI * 2, 0, PI / 2), C(0x8a1f1f), [x, 1.07, z]); cyl(MAT.iron, .26, .28, .14, x, .07, z, 14); box(MAT.dark, .2, .03, .02, x, .92, z - .215); add(new T.SphereGeometry(.2, 10, 6), MAT.snowP, [x, 1.25, z], null, [1, .45, 1]); col(x - .24, x + .24, z - .24, z + .24); }

  /* 貨物：木桶（含破的）、木箱、麻袋、柴堆、板車 */
  [[24.2, 9.2], [24.9, 9.3], [24.55, 8.75], [30.9, 4.2], [31.3, 4.9], [1.0, 8.9], [9.9, 9.4], [23.6, 19.0], [31.4, 18.4], [31.6, 19.1], [-5.6, 13.6], [16.6, 19.2]].forEach(a => barrel(a[0], a[1]));
  barrel(24.5, 9.1, { y: .9, s: .9, nocol: 1 }); barrel(25.9, 9.1, { open: 1, r: [0, 2.4, 0] }); barrel(30.6, 5.8, { r: [PI / 2 - .05, 0, .5], y: .3, nosnow: 1 }); add(new T.SphereGeometry(.34, 10, 6), MAT.snowP, [30.4, .56, 6.1], null, [1.3, .25, .8]);
  [[26.5, 9.0, .3], [26.8, 9.5, 1.1], [26.3, 9.5, -.6]].forEach(a => add(new T.BoxGeometry(.07, .03, .85), M.wood, [a[0], .03, a[1]], [0, a[2], .05])); add(new T.TorusGeometry(.3, .016, 6, 18), MAT.iron, [26.55, .12, 9.35], [1.2, .4, 0]);
  crate(29.6, 0, 9.2, .8, .2); crate(30.4, 0, 9.3, .7, -.15); crate(29.9, .8, 9.25, .6, .5); crate(22.9, 0, 19.3, .7, .3); crate(32.0, 0, 13.6, .8, .1); crate(-5.8, 0, 8.9, .7, .4); crate(.2, 0, 9.0, .6, -.2); col(29.2, 30.8, 8.8, 9.7); col(22.5, 23.3, 18.9, 19.7); col(31.6, 32.4, 13.2, 14.0); col(-6.2, -5.4, 8.5, 9.3); col(-.1, .5, 8.7, 9.3);
  sack(28.6, 0, 9.3, .4); sack(28.3, 0, 8.9, 1.6); sack(28.5, .32, 9.1, 2.6); sack(23.9, 0, 13.4, .8); sack(.9, 0, 19.0, 0); col(28.0, 28.9, 8.7, 9.6);
  { const g = [], sn = []; for (let r = 0; r < 4; r++) for (let i = 0; i < 6 - r; i++) g.push(xf(new T.CylinderGeometry(.11, .11, .8, 7), [4.4 + i * .23 + r * .115, .12 + r * .2, 9.25], [PI / 2, 0, 0])); add(merge(g), MAT.timber); add(new T.BoxGeometry(1.2, .1, .8), MAT.snowP, [4.95, .86, 9.25]); col(4.2, 5.8, 8.85, 9.65); }
  { const x = 21.5, z = 13.6; box(MAT.board, 1.9, .1, 1.0, x, .62, z, .8); box(MAT.board, 1.9, .34, .06, x, .82, z - .5, .8); box(MAT.board, 1.9, .34, .06, x, .82, z + .5, .8); box(MAT.board, .06, .34, 1.0, x - .95, .82, z, .8);[-.56, .56].forEach(d => { add(new T.TorusGeometry(.42, .05, 6, 18), MAT.timber, [x - .2, .45, z + d]); for (let i = 0; i < 4; i++) add(new T.BoxGeometry(.8, .04, .04), MAT.timber, [x - .2, .45, z + d], [0, 0, i * PI / 4]); }); box(MAT.timber, 1.3, .06, .06, x + 1.5, .5, z - .4, .6, [0, 0, -.25]); box(MAT.timber, 1.3, .06, .06, x + 1.5, .5, z + .4, .6, [0, 0, -.25]); box(MAT.snowP, 1.7, .08, .9, x, .7, z); sack(x - .3, .68, z, 1); barrel(x + .45, z, { y: .68, s: .7, nocol: 1 }); col(x - 1, x + 1.1, z - .62, z + .62); rects.push([x - 1.4, x + 2.4, z - 1, z + 1]); }

  fence(-7.2, 3.0, -7.2, 9.4); fence(-7.2, 13.2, -7.2, 19.0); fence(46.2, 13.2, 46.2, 19.0); fence(36.2, 3.0, 38.4, 3.0); fence(44.4, 3.0, 46.2, 3.0); fence(46.2, 3.0, 46.2, 9.4); fence(27, 2.9, 32, 2.9);
  /* 石橋與小水道 */
  flat(MAT.ice, 32.6, 35.4, 2.6, QZ + .4, -.5, 5);[32.5, 35.5].forEach(x => { box(MAT.stone, .3, .9, QZ - 2.4, x, -.3, (QZ + 2.6) / 2, 1.6); box(MAT.snowP, .46, .08, QZ - 2.4, x, .03, (QZ + 2.6) / 2); });
  for (let i = 0; i < 13; i++) { const t = (i + .5) / 13, x = 31.4 + t * 5.2, y = Math.sin(t * PI) * .75, an = Math.atan(Math.cos(t * PI) * .75 * PI / 5.2); box(MAT.cobble, .46, .34, 2.9, x, y - .16, 11.3, 2.4, [0, 0, an]);[9.9, 12.7].forEach(z => { box(MAT.stone, .46, .62, .26, x, y + .28, z, 1.6, [0, 0, an]); box(MAT.snowP, .46, .08, .32, x, y + .62, z, null, [0, 0, an]); }); }
  [31.5, 36.5].forEach(x => { box(MAT.stone, 1.0, 1.0, 3.2, x, -.42, 11.3, 1.6);[9.9, 12.7].forEach(z => { cyl(MAT.stone, .2, .22, 1.0, x, .5, z, 8); lans.push([x, 1.2, z, 1, .85]); glow(x, 1.2, z, 2.4, 0); }); });
  col(32.38, 35.62, 2.6, 9.86); col(32.38, 35.62, 12.74, QZ + .4); col(31.2, 36.8, 9.72, 9.86); col(31.2, 36.8, 12.74, 12.88);

  /* 燈塔與鐘 */
  const LH = [41.5, 15.6];
  cyl(MAT.stone, 2.0, 2.3, 1.0, LH[0], .5, LH[1], 16); cyl(std(0xd8d4cc, { roughness: .8 }), 1.15, 1.6, 7.5, LH[0], 4.6, LH[1], 16); cyl(C(0x8a1f1f), 1.36, 1.48, 1.4, LH[0], 3.4, LH[1], 16); cyl(MAT.iron, 1.5, 1.5, .12, LH[0], 8.4, LH[1], 16); add(new T.TorusGeometry(1.5, .03, 6, 20), MAT.iron, [LH[0], 9.0, LH[1]], [PI / 2, 0, 0]); cyl(new T.MeshBasicMaterial({ color: new T.Color(2.6, 2.2, 1.4) }), .7, .7, 1.1, LH[0], 9.0, LH[1], 12); add(new T.ConeGeometry(1.1, 1.0, 12), C(0x8a1f1f), [LH[0], 10.05, LH[1]]); add(new T.SphereGeometry(1.0, 12, 6), MAT.snowP, [LH[0], 10.2, LH[1]], null, [1, .35, 1]); add(new T.TorusGeometry(2.1, .14, 6, 20), MAT.snowP, [LH[0], 1.02, LH[1]], [PI / 2, 0, 0]); box(MAT.board, .9, 1.8, .1, LH[0], 1.9, LH[1] - 1.5, .6); add(new T.PlaneGeometry(.5, .6), MAT.win[0], [LH[0], 5.4, LH[1] - 1.33], [0, PI, 0]);
  col(LH[0] - 2, LH[0] + 2, LH[1] - 2, LH[1] + 2); rects.push([LH[0] - 2.6, LH[0] + 2.6, LH[1] - 2.6, LH[1] + 2.6]); glow(LH[0], 9.0, LH[1], 9, 1);
  const BELL = [38.6, 15.4]; { const x = BELL[0], z = BELL[1];[-.7, .7].forEach(d => box(MAT.timber, .16, 2.6, .16, x + d, 1.3, z, .6)); box(MAT.timber, 1.9, .16, .2, x, 2.6, z, .6); box(MAT.snowP, 1.9, .08, .26, x, 2.72, z); col(x - .8, x + .8, z - .15, z + .15); }
  const bell = new T.Group(); bell.position.set(BELL[0], 2.5, BELL[1]); { const b = new T.Mesh(new T.CylinderGeometry(.16, .34, .5, 14, 1, true), M.brass); b.position.y = -.5; b.material = M.brass.clone(); b.material.side = T.DoubleSide; const c = new T.Mesh(new T.SphereGeometry(.16, 12, 8, 0, PI * 2, 0, PI / 2), M.brass); c.position.y = -.25; const k = new T.Mesh(new T.SphereGeometry(.06, 8, 6), MAT.iron); k.position.y = -.74; const r = new T.Mesh(new T.CylinderGeometry(.012, .012, .7, 5), MAT.timber); r.position.y = -1.1; bell.add(b, c, k, r); } ex.push(bell); let bellT = 0;

  /* 河岸：護岸石、繫船柱、下冰面的石階、棧橋、船 */
  box(MAT.stone, 300, 1.1, .5, -117.6, -.5, QZ + .1, 1.6); box(MAT.stone, 300, 1.1, .5, 185.4, -.5, QZ + .1, 1.6);
  for (let x = -6; x < 46; x += 4.1) { if ((x > 1.5 && x < 6.5) || (x > 9.5 && x < 15.5) || (x > 31 && x < 37)) continue; cyl(MAT.iron, .14, .17, .55, x, .27, QZ - .25, 10); add(new T.SphereGeometry(.17, 8, 6), MAT.snowP, [x, .58, QZ - .25], null, [1, .5, 1]); col(x - .16, x + .16, QZ - .41, QZ - .09); }
  for (let i = 0; i < 5; i++) { box(MAT.stone, 2.6, .9, .33, 4, -(i + 1) * .124 - .45 + .0, QZ + .35 + (i + .5) * .32, 1.6); } box(MAT.snowP, .2, .06, 1.7, 2.7, -.2, QZ + 1.1, null, [.37, 0, 0]); box(MAT.snowP, .2, .06, 1.7, 5.3, -.2, QZ + 1.1, null, [.37, 0, 0]);
  col(-8, 2.7, QZ + .02, QZ + .3); col(5.3, 10.95, QZ + .02, QZ + .3); col(14.05, 47, QZ + .02, QZ + .3); col(-8, -5.2, QZ, 30); col(-8, 10, 27.9, 28.3); col(9.9, 10.95, QZ + .3, 30);
  // 棧橋
  flat(MAT.plank, 11, 14, QZ - .05, 29.6, .02, 1.6); box(MAT.timber, 3.1, .18, 9.3, 12.5, -.09, 25.0, .8);
  for (let z = QZ + .8; z <= 29.7; z += 1.46) [11, 14].forEach(x => { cyl(MAT.timber, .11, .13, 2.4, x, -.2, z, 8); add(new T.SphereGeometry(.13, 8, 6), MAT.snowP, [x, 1.02, z], null, [1, .5, 1]); if (Math.round((z - QZ) / 1.46) % 2 === 0) { lans.push([x, 1.32, z, 0, .9]); glow(x, 1.32, z, 2.6, 0); pool(x < 12 ? 11.6 : 13.4, z, 2.4, .7); } });
  [11, 14].forEach(x => { for (const y of [.5, .85]) box(M.wood, .05, .05, 8.8, x, y, 25.2, .6); box(MAT.snowP, .09, .03, 8.8, x, .89, 25.2); });
  col(10.6, 11.02, QZ + .4, 29.7); col(13.98, 14.4, QZ + .4, 29.7); col(11, 14, 29.5, 29.9);
  // 浮冰與冰面
  shapeFlat(MAT.ice, [[-5.4, QZ + .3], [10.2, QZ + .3], [10.4, 23.5], [9.6, 26.2], [7.8, 28.4], [3.0, 29.0], [-2.2, 28.6], [-5.0, 27.4], [-6.2, 24.0]], ICEY, 7);
  [[-12, 22.5, 3.2], [-9, 25, 2], [17, 22, 2.4], [20.5, 23.6, 1.6], [24, 21.8, 2.8], [29, 22.6, 2.0], [38, 22.2, 3], [43, 23.6, 1.8], [7, 31, 2.2], [1, 31.6, 1.5], [17.5, 27, 1.4], [-3, 31, 1.8], [22, 28, 1.2]].forEach((a, i) => { const pts = []; const n = 7; for (let k = 0; k < n; k++) { const an = k / n * PI * 2, r = a[2] * (.7 + R() * .5); pts.push([a[0] + Math.cos(an) * r * 1.3, a[1] + Math.sin(an) * r * .8]); } shapeFlat(MAT.ice, pts, WY + .04 + (i % 3) * .01, 7); });
  // 冰釣洞、小板凳、釣竿
  const HOLE = [1.6, 24.6]; add(new T.CircleGeometry(.42, 18), std(0x04101e, { roughness: .08, metalness: .6, envMapIntensity: 1.5 }), [HOLE[0], ICEY + .012, HOLE[1]], [-PI / 2, 0, 0]); add(new T.TorusGeometry(.46, .07, 6, 18), MAT.snowP, [HOLE[0], ICEY + .02, HOLE[1]], [PI / 2, 0, 0]); box(MAT.board, .4, .05, .3, HOLE[0] - .8, ICEY + .3, HOLE[1] + .2, .5);[-.15, .15].forEach(d => box(MAT.timber, .04, .3, .26, HOLE[0] - .8 + d, ICEY + .15, HOLE[1] + .2)); add(barrelGeo().wood, M.wood, [HOLE[0] - .4, ICEY, HOLE[1] - .9], null, [.6, .5, .6]); col(HOLE[0] - .4, HOLE[0] + .4, HOLE[1] - .4, HOLE[1] + .4);
  const rod = new T.Group(); rod.position.set(HOLE[0] - .7, ICEY + .5, HOLE[1] + .1); { const r = new T.Mesh(new T.CylinderGeometry(.008, .016, 1.2, 5), MAT.timber); r.rotation.z = -1.0; r.position.set(.42, .28, 0); rod.add(r); } ex.push(rod);
  const bob = new T.Mesh(new T.SphereGeometry(.06, 10, 8), new T.MeshBasicMaterial({ color: new T.Color(2.4, .5, .3) })); bob.position.set(HOLE[0], ICEY + .04, HOLE[1]); bob.visible = false; ex.push(bob);
  const lineG = new T.BufferGeometry(); lineG.setAttribute('position', new T.BufferAttribute(new Float32Array([HOLE[0] + .22, ICEY + 1.1, HOLE[1] + .1, HOLE[0], ICEY + .05, HOLE[1]]), 3)); const fline = new T.Line(lineG, new T.LineBasicMaterial({ color: 0xcfd8ee, transparent: true, opacity: .6 })); fline.visible = false; ex.push(fline);
  { const x = HOLE[0] + 1.6, z = HOLE[1] - .6; cyl(MAT.timber, .05, .05, 1.3, x, ICEY + .65, z, 6); box(MAT.board, .9, .6, .05, x, ICEY + 1.2, z, .8); add(new T.PlaneGeometry(.8, .5), K.boardMat(['冰釣處', '按 E 下竿'], '#22303a'), [x, ICEY + 1.2, z - .03], [0, PI, 0]); col(x - .1, x + .1, z - .1, z + .1); }
  // 困在冰裡的小船
  [[-2.8, 22.4, .5], [7.2, 22.0, -.3]].forEach(a => { const g = new T.CylinderGeometry(.55, .55, 2.6, 10, 1, false, PI / 2, PI); add(g, MAT.woodD, [a[0], ICEY + .32, a[1]], [0, a[2], PI / 2], [.6, 1, 1]); add(new T.BoxGeometry(2.3, .1, .9), MAT.snowP, [a[0], ICEY + .3, a[1]], [0, a[2], 0]); add(new T.BoxGeometry(.9, .05, .2), MAT.board, [a[0], ICEY + .36, a[1]], [0, a[2] + PI / 2, 0]); col(a[0] - 1.2, a[0] + 1.2, a[1] - .6, a[1] + .6); });
  // 渡船（繫在棧橋東側，隨水輕晃）
  const boat = new T.Group(); boat.position.set(16.3, -.55, 25.6); { const hull = new T.Mesh(new T.SphereGeometry(1, 20, 10, 0, PI * 2, PI / 2, PI / 2), MAT.woodD); hull.scale.set(2.7, .75, 1.0); hull.position.y = .05; boat.add(hull); const rim = new T.Mesh(new T.TorusGeometry(1, .04, 6, 28), MAT.timber); rim.rotation.x = PI / 2; rim.scale.set(2.7, 1.0, 1); rim.position.y = .06; boat.add(rim);
    const deck = new T.Mesh(new T.BoxGeometry(4.4, .06, 1.5), M.wood); deck.position.y = .0; boat.add(deck); const cab = new T.Mesh(new T.BoxGeometry(1.7, 1.0, 1.2), MAT.board); cab.position.set(-.5, .55, 0); boat.add(cab); const rf = new T.Mesh(new T.BoxGeometry(2.1, .08, 1.5), MAT.tile); rf.position.set(-.5, 1.1, 0); boat.add(rf); const rs = new T.Mesh(new T.BoxGeometry(2.0, .1, 1.4), MAT.snowP); rs.position.set(-.5, 1.19, 0); boat.add(rs); const w = new T.Mesh(new T.PlaneGeometry(.7, .5), MAT.win[1]); w.position.set(-.5, .62, .61); boat.add(w);
    const bl = new T.Mesh(new T.SphereGeometry(.17, 12, 10), MAT.paperR); bl.position.set(1.6, 1.15, 0); bl.scale.y = 1.25; boat.add(bl); const pole = new T.Mesh(new T.CylinderGeometry(.02, .02, 1.4, 6), MAT.timber); pole.position.set(1.6, .7, 0); boat.add(pole); const sp = new T.Sprite(K.glowMat); sp.scale.set(1.6, 1.6, 1); sp.position.set(1.6, 1.15, 0); boat.add(sp); } ex.push(boat); cords.push(14, .9, 24.2, 15.2, -.3, 24.8, 14, .9, 27.2, 15.2, -.3, 26.6);

  /* 七盞石燈（任務）與雪人、紙鶴 */
  const TORO = [[-3.6, 11.3 + 2.0], [2.0, 19.0], [9.4, 18.5], [24.0, 13.3], [30.6, 19.0], [39.0, 8.6], [-3.6, 25.6]];
  const toro = TORO.map((p, i) => { const x = p[0], z = p[1], y = def.groundY(x, z) < -.3 ? ICEY : 0; cyl(MAT.stone, .26, .32, .28, x, y + .14, z, 8); cyl(MAT.stone, .11, .13, .62, x, y + .58, z, 8); box(MAT.stone, .46, .08, .46, x, y + .93, z, 1.2); box(MAT.dark, .3, .3, .3, x, y + 1.12, z); add(new T.ConeGeometry(.44, .3, 4), MAT.stone, [x, y + 1.42, z], [0, PI / 4, 0]); add(new T.ConeGeometry(.4, .14, 4), MAT.snowP, [x, y + 1.55, z], [0, PI / 4, 0]); col(x - .27, x + .27, z - .27, z + .27); rects.push([x - .6, x + .6, z - .6, z + .6]);
    const lit = new T.Mesh(new T.BoxGeometry(.31, .26, .31), MAT.paperY); lit.position.set(x, y + 1.12, z); const sp = new T.Sprite(K.glowMat.clone()); sp.scale.set(2.6, 2.6, 1); sp.position.set(x, y + 1.12, z); const pl = new T.Mesh(new T.PlaneGeometry(5, 5), POOLM()); pl.rotation.x = -PI / 2; pl.position.set(x, y + .03, z); const on = S.lit.indexOf(i) >= 0; lit.visible = sp.visible = pl.visible = on; ex.push(lit, sp, pl); return { x, z, lit, sp, pl, on, t: 0 }; });
  function POOLM() { return new T.MeshBasicMaterial({ map: K.TEX.glow, color: new T.Color(1.0, .55, .2), transparent: true, opacity: .6, blending: T.AdditiveBlending, depthWrite: false, fog: false }); }
  const SNOWMAN = [0.4, 17.4]; const sman = new T.Group(); sman.position.set(SNOWMAN[0], 0, SNOWMAN[1]); { const sm0 = MAT.snowP, a = new T.Mesh(new T.SphereGeometry(.42, 16, 12), sm0); a.position.y = .36; a.scale.y = .9; const b = new T.Mesh(new T.SphereGeometry(.3, 16, 12), sm0); b.position.y = .95; const h = new T.Group(); h.position.y = 1.4; const hd = new T.Mesh(new T.SphereGeometry(.22, 16, 12), sm0); h.add(hd);[-1, 1].forEach(s => { const e = new T.Mesh(new T.SphereGeometry(.025, 6, 6), MAT.dark); e.position.set(s * .08, .05, .2); h.add(e); }); const nose = new T.Mesh(new T.ConeGeometry(.03, .16, 8), C(0xd86a2a)); nose.rotation.x = PI / 2; nose.position.set(0, -.01, .27); h.add(nose); const sc = new T.Mesh(new T.TorusGeometry(.19, .05, 8, 16), MAT.cloth); sc.rotation.x = PI / 2; sc.position.y = -.2; h.add(sc); const hat = new T.Mesh(new T.CylinderGeometry(.13, .15, .2, 12), MAT.iron); hat.position.y = .27; const brim = new T.Mesh(new T.CylinderGeometry(.22, .22, .02, 14), MAT.iron); brim.position.y = .18; h.add(hat, brim);[-1, 1].forEach(s => { const arm = new T.Mesh(new T.CylinderGeometry(.012, .016, .5, 5), MAT.timber); arm.position.set(s * .4, 1.02, 0); arm.rotation.z = s * -1.0; b.parent || 0; sman.add(arm); arm.userData.st = 2; }); a.userData.st = 1; b.userData.st = 2; h.userData.st = 3; sman.add(a, b, h); } sman.rotation.y = -2.3; ex.push(sman);
  const showSnowman = () => sman.children.forEach(c => c.visible = S.snowman >= c.userData.st); showSnowman(); add(new T.SphereGeometry(.5, 10, 6), MAT.snowP, [SNOWMAN[0] - .9, 0, SNOWMAN[1] + .5], null, [1.2, .3, 1]);
  const CRANE = [[1.4, 3.5], [44.0, 18.4], [13.6, 28.6], [31.2, 14.6], [8.6, 26.6]];
  const cranes = CRANE.map((p, i) => { const g = new T.Group(), y = def.groundY(p[0], p[1]) < -.3 ? ICEY : 0; const m = new T.MeshBasicMaterial({ color: new T.Color(1.6, 1.9, 2.6), side: T.DoubleSide }); const tri = (a, b, c) => { const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.BufferAttribute(new Float32Array([...a, ...b, ...c]), 3)); return new T.Mesh(ge, m); };
    g.add(tri([-.12, 0, 0], [.12, 0, 0], [0, .08, 0]), tri([0, .02, 0], [0, .1, .16], [0, .02, .02]), tri([0, .02, 0], [0, .1, -.16], [0, .02, -.02]), tri([.1, 0, 0], [.2, .1, 0], [.12, .02, 0]), tri([-.1, 0, 0], [-.22, .12, 0], [-.12, .03, 0])); g.position.set(p[0], y + .35, p[1]); g.visible = S.cranes.indexOf(i) < 0; const sp = new T.Sprite(K.glowMat.clone()); sp.material.color.setRGB(.5, .7, 1.2); sp.scale.set(.9, .9, 1); g.add(sp); ex.push(g); return g; });

  /* 人物：站務員、船夫、茶寮老闆；還有一隻貓 */
  const mkNpc = (o, x, z, ry) => { const n = K.chibi(o); n.position.set(x, def.groundY(x, z), z); n.rotation.y = ry; n.traverse(m => { if (m.isMesh) m.castShadow = true; }); ex.push(n); col(x - .2, x + .2, z - .2, z + .2); return n; };
  const keeper = mkNpc({ coat: 0x2a3f5a, scarf: 0xd8b36a, hair: 0x2a2a30, cap: true }, 9.5, 15.2, 2.2), ferry = mkNpc({ coat: 0x4a3a2a, scarf: 0x3a6a5a, hair: 0x8a8a8a, skin: 0xe8c09a }, 13.3, 23.4, -1.9), teaM = mkNpc({ coat: 0x8a3a2a, scarf: 0xf0e6d0, hair: 0x3a2314, skin: 0xf3cfb0 }, 10.1, 6.6, PI / 2);
  const cat = new T.Group(); { const fur = new T.MeshStandardMaterial({ color: 0xe8e2d4, roughness: .9 }), spot = new T.MeshStandardMaterial({ color: 0xc8772e, roughness: .9 }); const b = new T.Mesh(new T.SphereGeometry(.16, 14, 10), fur); b.scale.set(1, .95, 1.3); b.position.y = .15; const hd = new T.Mesh(new T.SphereGeometry(.12, 14, 10), fur); hd.position.set(0, .34, .14);[-1, 1].forEach(s => { const e = new T.Mesh(new T.ConeGeometry(.045, .08, 4), spot); e.position.set(s * .07, .45, .13); cat.add(e); const ey = new T.Mesh(new T.SphereGeometry(.016, 6, 6), MAT.dark); ey.position.set(s * .045, .36, .245); cat.add(ey); }); const sp = new T.Mesh(new T.SphereGeometry(.09, 10, 8), spot); sp.position.set(.05, .24, -.08); sp.scale.set(1.2, .6, 1.2); const tail = new T.Group(); tail.position.set(0, .1, -.2); for (let i = 0; i < 5; i++) { const t = new T.Mesh(new T.SphereGeometry(.035, 8, 6), i > 2 ? spot : fur); t.position.set(Math.sin(i * .5) * .08, .02 + i * .012, -i * .05); tail.add(t); } cat.add(b, hd, sp, tail); cat.userData.tail = tail; cat.userData.head = hd; }
  const CAT = [9.9, 9.4]; cat.position.set(CAT[0], .98, CAT[1]); cat.rotation.y = .9; ex.push(cat); const heart = new T.Sprite(new T.SpriteMaterial({ map: K.ctex(64, 64, (g) => { g.fillStyle = '#ff7a8a'; g.font = '52px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('♥', 32, 36); }, { clamp: true }), transparent: true, depthWrite: false })); heart.scale.set(.3, .3, 1); heart.visible = false; ex.push(heart); let heartT = 0;

  /* 樹林、石頭、草叢、蘆葦：全部實例化 */
  const dummy = new T.Object3D(), inRect = (x, z, pad) => rects.some(r => x > r[0] - (pad || 0) && x < r[1] + (pad || 0) && z > r[2] - (pad || 0) && z < r[3] + (pad || 0));
  { const gs = [], cs = [], gr = [.07, .17, .13], sn = [.86, .91, .98]; gs.push(xf(new T.CylinderGeometry(.14, .2, 1.4, 6), [0, .7, 0])); cs.push([.16, .1, .07]);
    for (let i = 0; i < 5; i++) { const r = 1.55 - i * .27, y = 1.2 + i * .82, hh = 1.35 - i * .08; gs.push(xf(new T.ConeGeometry(r, hh, 9), [0, y + hh / 2, 0])); cs.push(gr); gs.push(xf(new T.ConeGeometry(r * .82, hh * .8, 9), [0, y + hh / 2 + .16, 0])); cs.push(sn); }
    const geo = merge(gs, cs), spots = []; const Rp = rng(99);
    const tryAdd = (x, z, s, y) => { if (!inRect(x, z, 1) && !(z > -7 && z < -2) && z < QZ - 1) spots.push([x, y, z, s]); };
    for (let i = 0; i < 500; i++) { const x = -90 + Rp() * 220, z = -75 + Rp() * 66; tryAdd(x, z, .9 + Rp() * 1.3, -.95); }
    for (let i = 0; i < 230; i++) { const w = Rp() < .5, x = w ? -90 + Rp() * 80 : 48 + Rp() * 82, z = -2 + Rp() * 21; tryAdd(x, z, .9 + Rp() * 1.2, 0); }
    [[-6.5, 3.6, 1.2], [33.5, -1.2, 1.0], [30.6, 2.9, .9], [38.2, 3.4, 1.3], [45.2, 8.4, 1.1], [45.6, 17.8, 1.2], [36.6, 17.6, .8], [-6.4, 19.0, .9], [2.4, 3.4, .7], [16.0, 9.5, .55], [24.2, 16.5, .7]].forEach(a => { spots.push([a[0], 0, a[1], a[2]]); col(a[0] - .25, a[0] + .25, a[1] - .25, a[1] + .25); rects.push([a[0] - .6, a[0] + .6, a[1] - .6, a[1] + .6]); });
    const im = new T.InstancedMesh(geo, MAT.vc, spots.length + 1); spots.forEach((p, i) => { dummy.position.set(p[0], p[1], p[2]); dummy.rotation.set(0, Rp() * 6, 0); dummy.scale.set(p[3], p[3] * (.9 + Rp() * .3), p[3]); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); });
    dummy.position.set(TREE[0], .3, TREE[1]); dummy.rotation.set(0, 1, 0); dummy.scale.set(2.0, 1.75, 2.0); dummy.updateMatrix(); im.setMatrixAt(spots.length, dummy.matrix); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; ex.push(im); }
  { const g = new T.IcosahedronGeometry(1, 1), p = g.attributes.position, Rr = rng(8), hs = {}; for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(3)).join(','); if (hs[k] == null) hs[k] = .75 + Rr() * .5; const s = hs[k]; p.setXYZ(i, p.getX(i) * s, p.getY(i) * s * .7, p.getZ(i) * s); } g.computeVertexNormals(); const n = g.attributes.normal, cl = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const t = sm(.3, .62, n.getY(i)), v = .8 + Rr() * .2; cl[i * 3] = (.2 + (.86 - .2) * t) * v; cl[i * 3 + 1] = (.22 + (.91 - .22) * t) * v; cl[i * 3 + 2] = (.29 + (.99 - .29) * t) * v; } g.setAttribute('color', new T.BufferAttribute(cl, 3));
    const spots = [[15.4, 3.2, .5], [10.6, 9.6, .3], [-1, 19.3, .45], [8.6, 19.5, .4], [17.6, 9.6, .35], [36.2, 13.6, .6], [37, 14.3, .35], [44.5, 19.4, .7], [31.6, 8.6, .5], [-6.2, 12.9, .5], [23.2, 3.3, .45], [28.6, 12.95, .3], [36.4, 3.2, .7], [45.2, 13.4, .5], [3.2, 12.95, .3]];
    spots.forEach(a => { col(a[0] - a[2] * .7, a[0] + a[2] * .7, a[1] - a[2] * .7, a[1] + a[2] * .7); rects.push([a[0] - a[2], a[0] + a[2], a[1] - a[2], a[1] + a[2]]); });
    const ice = [[-4.4, 23, .5, ICEY], [8.8, 24.4, .4, ICEY], [4.6, 27.6, .6, ICEY], [-1.4, 27.2, .35, ICEY], [34, 6, .35, -.5], [33.4, 15, .3, -.5], [34.6, 17.6, .4, -.5]]; ice.forEach(a => col(a[0] - a[2] * .7, a[0] + a[2] * .7, a[1] - a[2] * .7, a[1] + a[2] * .7));
    for (let i = 0; i < 60; i++) { const x = -40 + Rr() * 130, z = Rr() < .5 ? -8 - Rr() * 30 : -2 + Rr() * 20; if (x > -8 && x < 47 && z > -2) continue; spots.push([x, z, .4 + Rr() * 1.2, z < -2.4 ? -.95 : 0]); }
    const all = spots.map(a => [a[0], a[3] || 0, a[1], a[2]]).concat(ice.map(a => [a[0], a[3], a[1], a[2]])); const im = new T.InstancedMesh(g, MAT.vcFlat, all.length); all.forEach((a, i) => { dummy.position.set(a[0], a[1] + a[3] * .15, a[2]); dummy.rotation.set(Rr() * .4, Rr() * 6, Rr() * .4); dummy.scale.setScalar(a[3]); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); }); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; ex.push(im); }
  // 草叢與蘆葦：每一叢六片葉，根部深紫、葉尖結霜，會隨風擺動
  const windU = { value: 0 };
  { const bl = [], Rg = rng(31), pos = [], colr = [], uvs = [], nor = [];
    for (let b = 0; b < 7; b++) { const a = Rg() * 6.28, lean = .15 + Rg() * .5, hh = .22 + Rg() * .22, w = .016 + Rg() * .012, ox = (Rg() - .5) * .1, oz = (Rg() - .5) * .1, dx = Math.cos(a), dz = Math.sin(a), px = -dz, pz = dx, seg = 3; const P = t => { const k = t * t * lean; return [ox + dx * k * hh, t * hh, oz + dz * k * hh]; }; const Cc = t => [.07 + .45 * t * t * t, .06 + .5 * t * t * t, .16 + .62 * t * t * t];
      for (let s = 0; s < seg; s++) { const t0 = s / seg, t1 = (s + 1) / seg, a0 = P(t0), a1 = P(t1), w0 = w * (1 - t0 * .85), w1 = w * (1 - t1 * .85); const q = [[a0[0] - px * w0, a0[1], a0[2] - pz * w0, t0], [a0[0] + px * w0, a0[1], a0[2] + pz * w0, t0], [a1[0] + px * w1, a1[1], a1[2] + pz * w1, t1], [a1[0] - px * w1, a1[1], a1[2] - pz * w1, t1]];[0, 1, 2, 0, 2, 3].forEach(i => { pos.push(q[i][0], q[i][1], q[i][2]); const c = Cc(q[i][3]); colr.push(c[0], c[1], c[2]); uvs.push(0, q[i][3]); nor.push(0, 1, 0); }); } }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(colr, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2)); geo.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
    const mat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }); mat.onBeforeCompile = sh => { sh.uniforms.uWind = windU; sh.vertexShader = 'uniform float uWind;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\n float ph=instanceMatrix[3].x*.9+instanceMatrix[3].z*1.3; float k=uv.y*uv.y; transformed.x+=(sin(uWind*1.6+ph)+sin(uWind*3.1+ph*1.7)*.4)*.07*k; transformed.z+=cos(uWind*1.3+ph*.8)*.05*k;\n#endif'); sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_maps>', 'normal = normalize(vNormal);\n#include <normal_fragment_maps>'); };
    const N = TIER > 1 ? 15000 : TIER > 0 ? 8000 : 3000, im = new T.InstancedMesh(geo, mat, N), cc = new T.Color(); let n = 0, guard = 0;
    while (n < N && guard++ < N * 12) { const mode = Rg(); let x, y = 0, z, s, reed = false;
      if (mode < .62) { x = -10 + Rg() * 60; z = 2.7 + Rg() * 17.5; if (inRect(x, z, .05)) continue; const d = fbm(n1, x * .35 + 9, z * .35, 3), edge = rects.some(r => x > r[0] - .9 && x < r[1] + .9 && z > r[2] - .9 && z < r[3] + .9); if (d < (edge ? .36 : .54) && Rg() > .08) continue; s = .7 + Rg() * 1.0; }
      else if (mode < .68) { x = -10 + Rg() * 60; z = QZ + .45 + Rg() * 1.1; if ((x > 2.3 && x < 5.7) || (x > 10.5 && x < 14.5) || (x > 32 && x < 36)) continue; y = x < 10 ? ICEY : WY + .03; s = 1.2 + Rg() * 1.3; reed = true; }
      else if (mode < .73) { x = -5.6 + Rg() * 15.6; z = QZ + 1.6 + Rg() * 7; const e = Math.hypot((x - 2.2) / 7.6, (z - 24.2) / 4.2); if (e < .86 || e > 1.06 || (x > 2 && x < 6 && z < 23)) continue; y = ICEY; s = 1.2 + Rg() * 1.2; reed = true; }
      else if (mode < .78) { x = (Rg() < .5 ? 32.75 : 35.25) + (Rg() - .5) * .3; z = 2.8 + Rg() * 17.4; if (z > 9.5 && z < 13) continue; y = -.5; s = 1.5 + Rg() * 1.5; reed = true; }
      else { x = -30 + Rg() * 100; z = -2.3 + Rg() * 4.6; if (x > -.6 && x < 26.6) continue; if (z < -2.4) continue; s = .6 + Rg() * .7; if (inRect(x, z, 0)) continue; }
      dummy.position.set(x, y, z); dummy.rotation.set(0, Rg() * 6.28, 0); dummy.scale.set(s, s * (.8 + Rg() * .5), s); dummy.updateMatrix(); im.setMatrixAt(n, dummy.matrix); const v = .75 + Rg() * .5; reed ? cc.setRGB(1.0 * v, .85 * v, .7 * v) : cc.setRGB(v * (.9 + Rg() * .3), v, v * (1 + Rg() * .25)); im.setColorAt(n, cc); n++; }
    im.count = n; im.receiveShadow = true; im.frustumCulled = false; ex.push(im); def._grass = n; def._gim = im; }
  // 冰柱
  { const g = new T.ConeGeometry(.035, 1, 5); g.translate(0, -.5, 0); const im = new T.InstancedMesh(g, new T.MeshStandardMaterial({ color: 0xcfe2ff, roughness: .08, metalness: .2, transparent: true, opacity: .8, envMapIntensity: 2 }), icicles.length); icicles.forEach((a, i) => { dummy.position.set(a[0], a[1], a[2]); dummy.rotation.set(0, 0, 0); dummy.scale.set(1 + a[3], a[3], 1 + a[3]); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); }); im.frustumCulled = false; ex.push(im); }
  // 燈籠：三種顏色，一次畫完；老松上的那一批任務完成才亮
  const PAL = [[1.9, .5, .16], [1.9, 1.15, .45], [1.8, .7, .45]], OFF = [.1, .035, .03];
  const lanIM = new T.InstancedMesh(new T.SphereGeometry(.16, 12, 9), new T.MeshBasicMaterial({ color: 0xffffff }), lans.length), capIM = new T.InstancedMesh(new T.CylinderGeometry(.08, .08, .4, 8), MAT.dark, lans.length), treeIdx = [];
  { const cc = new T.Color(); lans.forEach((a, i) => { const s = a[4] || 1; dummy.position.set(a[0], a[1], a[2]); dummy.rotation.set(0, 0, 0); dummy.scale.set(s, s * 1.22, s); dummy.updateMatrix(); lanIM.setMatrixAt(i, dummy.matrix); dummy.scale.set(s, s * 1.02, s); dummy.updateMatrix(); capIM.setMatrixAt(i, dummy.matrix); const p = a[5] === 1 && !S.done ? OFF : PAL[a[3] || 0]; cc.setRGB(p[0], p[1], p[2]); lanIM.setColorAt(i, cc); if (a[5] === 1) treeIdx.push(i); }); lanIM.frustumCulled = capIM.frustumCulled = false; ex.push(lanIM, capIM); }
  { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(cords, 3)); const l = new T.LineSegments(g, new T.LineBasicMaterial({ color: 0x1a1410 })); l.frustumCulled = false; ex.push(l); }
  // 地上的暖光（假的光池，省下幾十盞真燈）
  { const g = new T.PlaneGeometry(1, 1); g.rotateX(-PI / 2); const im = new T.InstancedMesh(g, new T.MeshBasicMaterial({ map: K.TEX.glow, color: new T.Color(1.0, .55, .24), transparent: true, opacity: .34, blending: T.AdditiveBlending, depthWrite: false, fog: false }), pools.length); const cc = new T.Color(); pools.forEach((a, i) => { dummy.position.set(a[0], def.groundY(a[0], a[1]) + .035 + (i % 5) * .002, a[1]); dummy.rotation.set(0, 0, 0); dummy.scale.set(a[2], 1, a[2]); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); cc.setScalar(a[3]); im.setColorAt(i, cc); }); im.frustumCulled = false; im.renderOrder = 1; ex.push(im); }
  // 光暈點：一次畫完
  const ptsMat = (tex, blend) => new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: blend, uniforms: { map: { value: tex }, uS: { value: 600 } },
    vertexShader: 'attribute float aS; attribute vec4 aC; varying vec4 vC; uniform float uS; void main(){ vC=aC; vec4 mv=modelViewMatrix*vec4(position,1.0); gl_Position=projectionMatrix*mv; gl_PointSize=min(aS*uS/max(0.3,-mv.z),420.0); }',
    fragmentShader: 'uniform sampler2D map; varying vec4 vC; void main(){ vec4 t=texture2D(map,gl_PointCoord); gl_FragColor=vec4(vC.rgb*t.rgb,t.a*vC.a); }' });
  const glowMatP = ptsMat(K.TEX.glow, T.AdditiveBlending);
  { const n = glows.length, p = new Float32Array(n * 3), s = new Float32Array(n), c = new Float32Array(n * 4); glows.forEach((a, i) => { p.set([a[0], a[1], a[2]], i * 3); s[i] = a[3] * .5; c.set(a[4] ? [1.0, .78, .45, .5] : [1.0, .5, .2, .55], i * 4); }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('aS', new T.BufferAttribute(s, 1)); g.setAttribute('aC', new T.BufferAttribute(c, 4)); const m = new T.Points(g, glowMatP); m.frustumCulled = false; m.renderOrder = 3; ex.push(m); }

  /* 河面：真的鏡射倒影加漣漪；精簡畫質改用天色 */
  const mirror = K.FX.mirror, waterU = { tR: { value: mirror ? mirror.rt.texture : null }, uVP: { value: mirror ? mirror.vp : new T.Matrix4() }, uHas: { value: mirror ? 1 : 0 }, uTime: windU, uCam: { value: new T.Vector3() }, uDeep: { value: new T.Color(0x030a18) }, uSky: { value: new T.Color(0x16224a) }, uFogC: { value: new T.Color() }, uFogD: { value: .02 },
    tN: { value: K.ctex(256, 256, (g, w, h) => { const im = g.createImageData(w, h), Hh = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) Hh[y * w + x] = fbm(n2, x / w * 16, y / h * 16, 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = (Hh[y * w + (x + 1) % w] - Hh[y * w + (x + w - 1) % w]) * 9, dy = (Hh[((y + 1) % h) * w + x] - Hh[((y + h - 1) % h) * w + x]) * 9, l = 1 / Math.hypot(dx, dy, 1), k = (y * w + x) * 4; im.data[k] = (dx * l * .5 + .5) * 255; im.data[k + 1] = (dy * l * .5 + .5) * 255; im.data[k + 2] = (l * .5 + .5) * 255; im.data[k + 3] = 255; } g.putImageData(im, 0, 0); }, { linear: true }) } };
  const water = new T.Mesh(new T.PlaneGeometry(900, 520).rotateX(-PI / 2), new T.ShaderMaterial({ uniforms: waterU,
    vertexShader: 'uniform mat4 uVP; varying vec4 vR; varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.0); vW=w.xyz; vR=uVP*w; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: `uniform sampler2D tR,tN; uniform float uTime,uHas,uFogD; uniform vec3 uCam,uDeep,uSky,uFogC; varying vec4 vR; varying vec3 vW;
      void main(){ vec2 p=vW.xz; vec2 a=texture2D(tN,p*0.09+vec2(uTime*0.010,uTime*0.016)).xy*2.0-1.0; vec2 b=texture2D(tN,p*0.31-vec2(uTime*0.018,uTime*0.007)).xy*2.0-1.0; vec2 dn=a+b*0.55;
        vec3 V=uCam-vW; float dist=length(V); V/=dist; vec3 N=normalize(vec3(dn.x*0.22,1.0,dn.y*0.22)); float fr=0.05+0.95*pow(1.0-max(dot(N,V),0.0),3.0);
        vec3 refl=uSky; if(uHas>0.5){ vec2 uv=vR.xy/vR.w*0.5+0.5; uv+=dn*vec2(0.012,0.05)*clamp(10.0/dist,0.25,1.0); refl=texture2D(tR,clamp(uv,0.002,0.998)).rgb; }
        vec3 c=mix(uDeep,refl,clamp(fr+0.22,0.0,1.0)); c+=refl*refl*0.25;
        float f=1.0-exp(-uFogD*uFogD*dist*dist); c=mix(c,uFogC,f*0.85); gl_FragColor=vec4(c,1.0); }` }));
  water.position.set(20, WY, QZ + 259.8); water.frustumCulled = false; ex.push(water);

  /* 飄雪：兩萬以內的雪片全在顯示卡上動，靠近燈火會染成暖色 */
  const LPOS = [[6, 2.6, .6], [20, 2.6, .6], [13, 3.2, 6.6], [FIRE[0], 1.3, FIRE[2]], [TREE[0], 4.2, TREE[1]], [14.6, 3.2, 16.2], [12.5, 2, 24.5], [36, 2.6, 11.3]];
  const snowU = { uTime: windU, uCam: { value: new T.Vector3() }, uS: { value: 1 }, uL: { value: LPOS.map(a => new T.Vector3(a[0], a[1], a[2])) } };
  { const N = TIER > 1 ? 9000 : TIER > 0 ? 4500 : 1800, p = new Float32Array(N * 3), s = new Float32Array(N), Rs = rng(123); for (let i = 0; i < N; i++) { p[i * 3] = Rs(); p[i * 3 + 1] = Rs(); p[i * 3 + 2] = Rs(); s[i] = .5 + Rs() * Rs() * 1.6; } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('aS', new T.BufferAttribute(s, 1));
    const m = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: snowU,
      vertexShader: `attribute float aS; uniform float uTime,uS; uniform vec3 uCam; uniform vec3 uL[8]; varying float vA; varying float vW;
        void main(){ vec3 bx=vec3(44.0,20.0,44.0); vec3 p=position*bx; p.y-=uTime*(0.9+aS*0.5); p.x+=uTime*0.7+sin(uTime*0.6+position.z*40.0)*0.5; p.z+=sin(uTime*0.45+position.x*30.0)*0.4+uTime*0.15;
          p=mod(p-uCam+bx*0.5,bx)-bx*0.5+uCam; float w=0.0; for(int i=0;i<8;i++){ vec3 d=p-uL[i]; w+=1.0/(1.0+dot(d,d)*0.22); } vW=clamp(w*0.9,0.0,1.0);
          vec4 mv=viewMatrix*vec4(p,1.0); gl_Position=projectionMatrix*mv; float dz=-mv.z; gl_PointSize=clamp(uS*aS*26.0/max(dz,0.4),1.0,46.0);
          vA=smoothstep(0.3,1.2,dz)*(1.0-smoothstep(16.0,22.0,dz))*(0.5+0.5*vW); if(p.x>-0.4&&p.x<26.4&&p.z>-2.6&&p.z<3.0&&p.y<3.7) vA=0.0; if(p.y<-0.7) vA=0.0; }`,
      fragmentShader: 'varying float vA; varying float vW; void main(){ float d=length(gl_PointCoord-0.5); float a=smoothstep(0.5,0.08,d)*vA; vec3 c=mix(vec3(0.72,0.8,1.0),vec3(2.2,1.3,0.6),vW); gl_FragColor=vec4(c,a*0.85); }' }));
    m.frustumCulled = false; m.renderOrder = 4; ex.push(m); }

  /* 煙、蒸汽、火星、霧 */
  smokes.push([-3, .3, -2.9, .6, 1], [15, .3, -2.9, .6, 1], [33, .3, -2.9, .6, 1]);
  const PN = 110, pp = new Float32Array(PN * 3), ps = new Float32Array(PN), pc = new Float32Array(PN * 4), part = []; for (let i = 0; i < PN; i++) part.push({ life: 0, age: 9, v: [0, 0, 0], kind: 0 });
  const puffTex = K.ctex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(.5, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }, { clamp: true });
  const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pp, 3)); pg.setAttribute('aS', new T.BufferAttribute(ps, 1)); pg.setAttribute('aC', new T.BufferAttribute(pc, 4)); const puffMat = ptsMat(puffTex, T.NormalBlending); { const m = new T.Points(pg, puffMat); m.frustumCulled = false; m.renderOrder = 3; ex.push(m); }
  const EN = 40, ep = new Float32Array(EN * 3), es = new Float32Array(EN), ec = new Float32Array(EN * 4), emb = []; for (let i = 0; i < EN; i++) emb.push({ age: R() * 2, life: 1 + R() * 1.5, x: 0, y: 0, z: 0, vx: 0, vz: 0 }); const eg = new T.BufferGeometry(); eg.setAttribute('position', new T.BufferAttribute(ep, 3)); eg.setAttribute('aS', new T.BufferAttribute(es, 1)); eg.setAttribute('aC', new T.BufferAttribute(ec, 4)); { const m = new T.Points(eg, glowMatP); m.frustumCulled = false; m.renderOrder = 3; ex.push(m); }
  const flames = [0, 1, 2].map(i => { const s = new T.Sprite(K.glowMat.clone()); s.material.color.setRGB(1.6, .7 - i * .15, .2); s.position.set(FIRE[0], .95 + i * .16, FIRE[2]); ex.push(s); return s; });
  const mists = []; { const mm = new T.SpriteMaterial({ map: puffTex, color: 0x8ea2e0, transparent: true, opacity: .1, depthWrite: false }); for (let i = 0; i < (TIER > 0 ? 16 : 8); i++) { const s = new T.Sprite(mm); const onRiver = i % 4 !== 0; s.position.set(-30 + R() * 100, onRiver ? .6 : 1.0, onRiver ? 26 + R() * 40 : -9 - R() * 14); s.scale.set(22 + R() * 16, 3 + R() * 3, 1); s.userData.v = .15 + R() * .3; ex.push(s); mists.push(s); } }
  // 燈塔光束
  const beam = new T.Group(); beam.position.set(LH[0], 9.0, LH[1]); { const bt = K.ctex(8, 128, (g) => { const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.25, 'rgba(255,255,255,.25)'); gr.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = gr; g.fillRect(0, 0, 8, 128); }, { clamp: true }); [0, PI].forEach(a => { const m = new T.Mesh(new T.CylinderGeometry(.35, 5.5, 60, 20, 1, true).translate(0, -30, 0), new T.MeshBasicMaterial({ map: bt, color: new T.Color(1.0, .9, .65), transparent: true, opacity: .05, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false })); m.rotation.z = PI / 2 + .04; m.rotation.y = a; const h = new T.Group(); h.rotation.y = a; m.rotation.y = 0; h.add(m); beam.add(h); }); } ex.push(beam);
  // 腳印
  const FPN = 90, fp = new T.InstancedMesh(new T.PlaneGeometry(.13, .24).rotateX(-PI / 2), new T.MeshBasicMaterial({ map: K.TEX.blob, color: 0x3a4a78, transparent: true, opacity: .55, depthWrite: false }), FPN); let fpi = 0, fside = 1; for (let i = 0; i < FPN; i++) { dummy.position.set(0, -50, 0); dummy.scale.setScalar(1); dummy.updateMatrix(); fp.setMatrixAt(i, dummy.matrix); } fp.frustumCulled = false; fp.renderOrder = 1; ex.push(fp);
  def.onStep = (x, z, face) => { if (def.surface(x, z) !== 'snow') return; fside = -fside; dummy.position.set(x + Math.cos(face) * .09 * fside, .02, z - Math.sin(face) * .09 * fside); dummy.rotation.set(0, face, 0); dummy.scale.setScalar(1); dummy.updateMatrix(); fp.setMatrixAt(fpi, dummy.matrix); fpi = (fpi + 1) % FPN; fp.instanceMatrix.needsUpdate = true; };

  /* 光源：月光投影加八盞暖燈 */
  const moon = new T.DirectionalLight(0x9db6ff, TIER > 0 ? 1.0 : .7); moon.position.set(19 - 30, 42, 10 + 34); moon.target.position.set(19, 0, 10); if (TIER > 0) { moon.castShadow = true; const sc = moon.shadow.camera; sc.left = -38; sc.right = 38; sc.top = 30; sc.bottom = -30; sc.near = 5; sc.far = 130; moon.shadow.mapSize.set(2048, 2048); moon.shadow.bias = -.0006; moon.shadow.normalBias = .05; } ex.push(moon, moon.target);
  const PL = LPOS.slice(0, TIER > 0 ? 8 : 5).map((a, i) => { const l = new T.PointLight(0xffb070, [11, 11, 14, 13, S.done ? 18 : 3, 11, 9, 7][i], [13, 13, 15, 12, 16, 13, 12, 11][i], 1.5); l.position.set(a[0], a[1], a[2]); ex.push(l); return l; });

  /* 每一格更新 */
  let fish = { st: 0, t: 0 }, shT = 0;
  this.tick = (dt, sim) => {
    windU.value = sim; const pl = K.player.position;
    boat.position.y = -.55 + Math.sin(sim * .9) * .03; boat.rotation.x = Math.sin(sim * .7) * .025; boat.rotation.z = Math.sin(sim * .5 + 1) * .012; beam.rotation.y = sim * .35;
    // 火
    const fl = .8 + .25 * Math.sin(sim * 11) * Math.sin(sim * 7.3) + .1 * Math.sin(sim * 23); PL[3].intensity = 13 * fl; flames.forEach((s, i) => { const k = (1.1 - i * .25) * (.8 + .3 * Math.sin(sim * (9 + i * 3) + i)); s.scale.set(k, k * 1.5, 1); s.position.x = FIRE[0] + Math.sin(sim * 6 + i) * .04; });
    K.SND.setFire(Math.hypot(pl.x - FIRE[0], pl.z - FIRE[2]));
    emb.forEach((e, i) => { e.age += dt; if (e.age > e.life) { e.age = 0; e.life = 1 + Math.random() * 1.6; e.x = FIRE[0] + (Math.random() - .5) * .4; e.y = .9; e.z = FIRE[2] + (Math.random() - .5) * .4; e.vx = (Math.random() - .3) * .5; e.vz = (Math.random() - .5) * .4; } e.x += e.vx * dt; e.z += e.vz * dt; e.y += dt * (1.1 + Math.sin(e.age * 5 + i) * .3); const k = 1 - e.age / e.life; ep.set([e.x + Math.sin(e.age * 4 + i) * .08, e.y, e.z], i * 3); es[i] = .05; ec.set([2.4, .9, .25, k], i * 4); }); eg.attributes.position.needsUpdate = eg.attributes.aC.needsUpdate = eg.attributes.aS.needsUpdate = true;
    // 煙與蒸汽
    part.forEach((p, i) => { p.age += dt; if (p.age > p.life) { const e = smokes[i % smokes.length]; if (e[4] && Math.sin(sim * .5 + i) < .2) { pc[i * 4 + 3] = 0; return; } p.age = 0; p.life = 2.5 + Math.random() * 3; p.kind = e[4] || 0; p.s0 = (e[3] || 1) * (.5 + Math.random() * .5); pp.set([e[0] + (Math.random() - .5) * .2, e[1], e[2] + (Math.random() - .5) * .2], i * 3); p.v = p.kind ? [(Math.random() - .5) * .5, .5 + Math.random() * .5, .5 + Math.random() * .6] : [.35 + Math.random() * .3, .7 + Math.random() * .4, (Math.random() - .5) * .2]; }
      const k = p.age / p.life; pp[i * 3] += p.v[0] * dt; pp[i * 3 + 1] += p.v[1] * dt * (1 - k * .5); pp[i * 3 + 2] += p.v[2] * dt; ps[i] = p.s0 * (.5 + k * 2.2); const a = Math.sin(Math.min(1, k * 4) * PI / 2) * (1 - k) * (p.kind ? .28 : .34); pc.set(p.kind ? [.8, .85, 1, a] : [.55, .58, .7, a], i * 4); }); pg.attributes.position.needsUpdate = pg.attributes.aS.needsUpdate = pg.attributes.aC.needsUpdate = true;
    mists.forEach(s => { s.position.x += s.userData.v * dt; if (s.position.x > 80) s.position.x = -40; });
    // 人物、貓、鐘
    [keeper, ferry, teaM].forEach((n, i) => { const u = n.userData, dx = pl.x - n.position.x, dz = pl.z - n.position.z, d = Math.hypot(dx, dz); if (d < 3.5) { let t = Math.atan2(dx, dz) - n.rotation.y; t = Math.atan2(Math.sin(t), Math.cos(t)); n.rotation.y += t * Math.min(1, dt * 5); } u.head.position.y = .93 + Math.sin(sim * 1.6 + i) * .006; if (i === 0) { u.armL.rotation.x = -1.1 + Math.sin(sim * 2) * .06; u.armR.rotation.x = -1.1 + Math.sin(sim * 2 + 1) * .06; } });
    cat.userData.tail.rotation.y = Math.sin(sim * 1.7) * .5; cat.userData.head.rotation.z = Math.sin(sim * .6) * .12; if (heartT > 0) { heartT -= dt; heart.visible = true; heart.position.set(CAT[0], 1.6 + (1.2 - heartT) * .5, CAT[1]); heart.material.opacity = Math.min(1, heartT * 2); } else heart.visible = false;
    if (bellT > 0) { bellT -= dt; bell.rotation.z = Math.sin(bellT * 9) * .35 * Math.min(1, bellT); } else bell.rotation.z = 0;
    cranes.forEach((c, i) => { if (c.visible) { c.rotation.y = sim * .8 + i; c.position.y += Math.sin(sim * 2 + i) * .0012; } });
    toro.forEach(t => { if (t.on) { const k = .9 + .1 * Math.sin(sim * 6 + t.x); t.sp.material.opacity = .85 * k; if (t.t < 1) { t.t = Math.min(1, t.t + dt * 2); t.sp.scale.setScalar(2.6 * (1 + (1 - t.t) * 1.5)); } } });
    // 冰釣
    if (fish.st) { const d = Math.hypot(pl.x - HOLE[0], pl.z - HOLE[1]); if (d > 3) { fish.st = 0; K.say('走遠了，竿子先收起來。', 2200); } fish.t -= dt; bob.visible = fline.visible = fish.st > 0;
      if (fish.st === 1) { bob.position.y = ICEY + .04 + Math.sin(sim * 3) * .012; if (fish.t <= 0) { fish.st = 2; fish.t = 1.1; K.SND.ui('bob'); K.say('浮標沉了！快按 E 收竿！', 1100); } }
      else if (fish.st === 2) { bob.position.y = ICEY - .03 + Math.sin(sim * 30) * .02; if (fish.t <= 0) { fish.st = 0; K.SND.ui('miss'); K.say('慢了一步，魚跑了。再按 E 下竿。', 2600); } } } else bob.visible = fline.visible = false;
    if (TIER === 1) { shT += dt; if (shT > .1) { shT = 0; K.renderer.shadowMap.needsUpdate = true; } }
  };
  this.pre = () => { K.layers.forEach(L => { if (L.kind === 1) L.m.material.color.setRGB(.2, .24, .4); else if (L.kind === 0) L.m.material.color.setRGB(.34, .4, .62); }); waterU.uCam.value.copy(K.camera.position); snowU.uCam.value.copy(K.camera.position); snowU.uS.value = K.renderer.getPixelRatio() * (innerHeight / 900); glowMatP.uniforms.uS.value = puffMat.uniforms.uS.value = K.renderer.getPixelRatio() * innerHeight * .85; waterU.uFogC.value.copy(K.fog.color); waterU.uFogD.value = K.fog.density; if (mirror) mirror.update(K.scene, K.camera, WY, [water, fp, def._gim]); };

  /* 互動 */
  const FISH = [['小公魚', 30], ['銀鱗鯽', 24], ['冰紋鱒', 16], ['雪蝦', 12], ['燈火鯉', 8], ['舊皮靴', 7], ['月光魚', 3]];
  const litN = () => S.lit.length, near = (a, b) => Math.hypot(K.player.position.x - a, K.player.position.z - b);
  function lightTree() { const cc = new T.Color(); treeIdx.forEach((i, k) => setTimeout(() => { const p = PAL[lans[i][3] || 0]; cc.setRGB(p[0], p[1], p[2]); lanIM.setColorAt(i, cc); lanIM.instanceColor.needsUpdate = true; }, k * 45)); let t = 0; const iv = setInterval(() => { t += .05; PL[4].intensity = 3 + 15 * Math.min(1, t); if (t >= 1) clearInterval(iv); }, 60); }
  const acts = [
    { x: 1.2, z: -1.9, r: 1.3, tip: '按 E：回列車（守車）', fn: () => K.goCar(K.cur() - 1, true) },
    { x: 6.8, z: .9, r: 1.2, tip: '按 E：蓋到站戳章', fn: () => K.life('stamp', '戳章台：模組沒有載入。') },
    { x: 21.5, z: .9, r: 1.2, tip: '按 E：看售票亭', fn: () => K.say('售票亭：渡船票還沒開賣。對岸的鎮子在之後的批次才能去。', 4200) },
    { x: 12.5, z: 28.6, r: 1.6, tip: '按 E：放一盞水燈', fn: () => K.life('lantern', '水燈：模組沒有載入。') },
    { x: 11.6, z: 6.4, r: 1.5, tip: '按 E：茶寮，看今天的菜單', fn: () => { K.SND.ui('pick'); K.life('menu', '茶寮老闆：「今天有熱茶。」'); } },
    { x: 14.5, z: 6.4, r: 1.2, tip: '按 E：看燈籠舖', fn: () => K.say(S.done ? '燈籠舖：「老松亮了，整個渡口都看得見。謝謝你。」' : `燈籠舖：「鎮上七盞石燈被風雪吹熄了，幫忙點起來吧。」（${litN()} / 7）`, 4600) },
    { x: 9.6, z: 12.6, r: 1.3, tip: '按 E：看佈告欄（委託板）', fn: () => K.life('board', '佈告欄：模組沒有載入。') },
    { x: 16.3, z: 12.3, r: 1.1, tip: '按 E：開郵筒（信箱）', fn: () => K.life('mail', '郵筒：模組沒有載入。') },
    { get x() { return keeper.position.x; }, get z() { return keeper.position.z; }, r: 1.4, tip: '按 E：和站務員說話', fn: () => { const c = S.cranes.length, f = Object.keys(S.fish).length; K.say(S.done ? `站務員：「七盞都亮了，老松也亮了。紙鶴找到 ${c} / 5，魚釣過 ${f} / 7 種。」` : `站務員：「歡迎來燈籠渡口。石燈點了 ${litN()} / 7，都點亮的話廣場老松會有驚喜。往西下石階可以冰釣。」`, 6000); } },
    { get x() { return ferry.position.x; }, get z() { return ferry.position.z; }, r: 1.3, tip: '按 E：和船夫說話', fn: () => K.say('船夫：「河還沒全凍，船過得去，只是票還沒開賣。棧橋尾可以放水燈。」', 4800) },
    { x: CAT[0], z: CAT[1], r: 1.3, tip: '按 E：摸摸貓', fn: () => { S.pets++; save(); heartT = 1.2; K.SND.ui('purr'); K.say(S.pets % 5 === 0 ? `貓翻了個身。（摸了 ${S.pets} 次）` : '呼嚕呼嚕。', 2200); } },
    { x: BELL[0], z: BELL[1] - .6, r: 1.3, tip: '按 E：敲鐘', fn: () => { bellT = 2.2; K.SND.ui('bell'); S.bell++; save(); K.say('噹——鐘聲傳過河面。', 2600); } },
    { x: LH[0], z: LH[1] - 2.3, r: 1.3, tip: '按 E：看燈塔', fn: () => K.say('燈塔的門鎖著。光束每十八秒掃過河面一圈，替夜裡的渡船指路。', 4200) },
    { x: SNOWMAN[0], z: SNOWMAN[1], r: 1.5, get tip() { return S.snowman >= 3 ? '按 E：看雪人' : '按 E：堆雪人（' + S.snowman + ' / 3）'; }, fn: () => { if (S.snowman >= 3) return K.say('雪人戴著帽子和紅圍巾，面向河面站崗。', 3000); S.snowman++; save(); showSnowman(); K.SND.ui('pat'); K.say(['滾了一顆大雪球當底座。', '疊上第二顆，插上樹枝手臂。', '放上頭，戴好帽子和圍巾。雪人完成了！'][S.snowman - 1], 3000); if (S.snowman === 3) { K.SND.ui('ok'); if (K.LIFE && K.LIFE._save) K.LIFE._save('在燈籠渡口堆了一個雪人'); } } },
    { x: HOLE[0], z: HOLE[1] + .9, r: 1.4, get tip() { return fish.st === 2 ? '按 E：收竿！' : fish.st === 1 ? '等浮標沉下去…' : '按 E：冰釣下竿'; }, fn: () => {
      if (fish.st === 0) { fish.st = 1; fish.t = 2 + Math.random() * 4.5; K.SND.ui('splash'); K.say('下竿了。盯著浮標，沉下去的瞬間按 E。', 2600); }
      else if (fish.st === 1) { fish.st = 0; K.SND.ui('miss'); K.say('太早收竿，什麼都沒有。', 2200); }
      else { fish.st = 0; K.SND.ui('reel'); let r = Math.random() * 100, name = FISH[0][0]; for (const f of FISH) { if (r < f[1]) { name = f[0]; break; } r -= f[1]; } const first = !S.fish[name]; S.fish[name] = (S.fish[name] || 0) + 1; save(); setTimeout(() => K.SND.ui(name === '月光魚' ? 'big' : 'ok'), 320); K.say(`釣到「${name}」！${first ? '新的種類，' : ''}圖鑑 ${Object.keys(S.fish).length} / 7。`, 3600); if (first && K.LIFE && K.LIFE._save) K.LIFE._save('冰釣釣到：' + name); } } },
    { x: HOLE[0] + 1.6, z: HOLE[1] - .6, r: 1.0, tip: '按 E：看漁獲板', fn: () => { const k = Object.keys(S.fish); K.say(k.length ? '漁獲：' + k.map(n => n + ' ×' + S.fish[n]).join('、') : '漁獲板還是空的。', 5200); } },
  ];
  toro.forEach((t, i) => acts.push({ x: t.x, z: t.z, r: 1.25, get tip() { return t.on ? '這盞石燈亮著' : '按 E：點亮石燈'; }, fn: () => { if (t.on) return K.say(`石燈亮著。（${litN()} / 7）`, 1800); t.on = true; t.t = 0; t.lit.visible = t.sp.visible = t.pl.visible = true; S.lit.push(i); save(); K.SND.ui('light');
    if (litN() >= 7 && !S.done) { S.done = true; save(); setTimeout(() => { K.SND.ui('big'); lightTree(); K.say('七盞石燈都亮了。廣場的老松一盞一盞亮了起來！', 6000); if (K.LIFE && K.LIFE._save) K.LIFE._save('點亮了燈籠渡口的七盞石燈'); }, 700); } else K.say(`點亮了。（${litN()} / 7）`, 2200); } }));
  CRANE.forEach((p, i) => acts.push({ x: p[0], z: p[1], get r() { return cranes[i].visible ? 1.1 : 0; }, tip: '按 E：撿起紙鶴', fn: () => { cranes[i].visible = false; S.cranes.push(i); save(); K.SND.ui('pick'); K.say(S.cranes.length >= 5 ? '五隻紙鶴都找到了！每一隻翅膀上都寫著「一路平安」。' : `撿到一隻紙鶴。（${S.cranes.length} / 5）`, 3600); if (S.cranes.length >= 5) { K.SND.ui('big'); if (K.LIFE && K.LIFE._save) K.LIFE._save('在燈籠渡口找齊了五隻紙鶴'); } } }));
  this.acts = acts; def._fish = () => fish; def._state = () => S; def._toro = TORO; def._crane = CRANE;
};

/* 進站與離站：換霧、天光、遠景，離開時還原 */
let saved = null;
def.onShow = function () {
  const p = this.parts && this.parts[0]; if (p && !this._sh) { this._sh = true; p.g.traverse(m => { if (m.isMesh && !m.isInstancedMesh && m.material && m.material.isMeshStandardMaterial && !m.material.transparent) { m.castShadow = true; m.receiveShadow = true; } }); K.player.traverse(m => { if (m.isMesh) m.castShadow = true; }); }
  saved = { hi: K.hemi.intensity, g: K.hemi.groundColor.getHex(), lay: K.layers.map(L => ({ v: L.m.visible, z: L.m.position.z, y: L.m.position.y, s: L.m.scale.x, c: L.m.material.color.getHex() })) };
  K.hemi.intensity = .5; K.hemi.groundColor.setHex(0x3a4470); K.FX.grade.set(.97, 1.0, 1.06); K.FX.vig = 1.0;
  K.layers.forEach(L => { if (L.kind === 1 && L.sg > 0) { L.m.visible = true; L.m.position.z = 150; L.m.scale.setScalar(3.4); L.m.position.y = 26; L.m.material.color.setRGB(.2, .24, .4); } else if (L.kind === 0) { L.m.material.color.setRGB(.5, .56, .8); } else L.m.visible = false; });
  if (TIER > 0) K.renderer.shadowMap.autoUpdate = TIER > 1; K.renderer.shadowMap.needsUpdate = true;
};
def.onHide = function () { if (!saved) return; K.hemi.intensity = saved.hi; K.hemi.groundColor.setHex(saved.g); K.FX.grade.set(1, 1, 1); K.FX.vig = .9; K.layers.forEach((L, i) => { const s = saved.lay[i]; L.m.visible = s.v; L.m.position.z = s.z; L.m.position.y = s.y; L.m.scale.setScalar(s.s); L.m.material.color.setHex(s.c); }); K.renderer.shadowMap.autoUpdate = TIER > 1; saved = null; };
return def;
};
