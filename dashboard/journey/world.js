/* 夜航・外景旅程（世界）
 * 一圈 6.4 公里、四段風景，每段有自己的主景與一個只有這個世界才有的東西：
 *   鹽田暮色：一格格收日光的鹽田、發光的鹽堆、慢慢轉的風車
 *   雨夜峽橋：跨過深谷的鋼拱橋、崖壁上亮著燈的人家、掃過雨幕的燈塔光
 *   雪原極光：結冰的湖、冰層下游過的光鯨、雪林與小站
 *   黎明海線：伸進海裡的棧橋、沉到海平線的大月亮、帆船與燈塔
 * 地形是一個連續的高度函式，交界處兩段各佔一半，換景藏在霧牆裡。
 */
(function () {
'use strict';
const JY = window.JY; if (!JY || JY.failed) return;
const T = JY.T, G = JY.G, TIER = JY.TIER, SEG = JY.SEG, L = JY.L, Zt = JY.Zt, mix = JY.mix, sstep = JY.sstep, smooth = JY.smooth, mod = JY.mod, clamp = JY.clamp, vn = JY.vn, fbm = JY.fbm, pal = JY.pal;
const world = JY.world = { root: new T.Group(), biomes: [], hideInMirror: [], tick: [] }; JY.scene.add(world.root);
const BED = -.55, WATER = [-1.5, -112, -1.5, -3.2];
world.WATER = WATER;

/* ---------- 地形高度 ---------- */
const far = (z, a, b) => sstep(a, b, Math.abs(z));
const UC = z => 800 + 55 * Math.sin(z * .0065) + .1 * z, HALF = z => 168 + 34 * vn(z * .01, 5.5);      // 峽谷中線與半寬
const ISLE = [[520, -170, 58, 31], [820, 215, 72, 33], [1160, -265, 62, 26], [660, 96, 26, 17], [1010, 60, 20, 15.5], [360, 240, 44, 22]];
const hB = [
  (u, z) => -2.0 + far(z, 430, 800) * (16 + 34 * fbm(u * .004 + 3, z * .004, 3)),
  (u, z) => { const t = Math.abs(u - UC(z)) / HALF(z), depth = 118 * (1 - sstep(.3, 1.0, t));
    const rough = (fbm(u * .045, z * .045, 3) - .5) * 16 * sstep(.22, .55, t) * (1 - sstep(.95, 1.25, t));
    const mtn = far(z, 130, 640) * (36 + 230 * Math.pow(fbm(u * .0035 + 7, z * .0035, 4), 1.5) * 1.5);
    return -1.3 + 3.2 * fbm(u * .02, z * .02, 3) * sstep(8, 40, Math.abs(z)) + mtn - depth + rough; },
  (u, z) => { const base = -1.0 + 6.5 * fbm(u * .006 + 20, z * .006, 3) * sstep(6, 60, Math.abs(z)) + far(z, 180, 700) * (18 + 64 * fbm(u * .003 + 40, z * .003, 3));
    return mix(base, -2.3, world.lake(u, z)); },
  (u, z) => { const edge = Math.max(1 - sstep(90, 300, u), sstep(SEG - 300, SEG - 90, u)); let s = -15.5;
    for (const k of ISLE) { const dx = u - k[0], dz = z - k[1]; s += k[3] * Math.exp(-(dx * dx + dz * dz) / (k[2] * k[2])) * (.82 + .36 * vn(u * .06, z * .06)); }
    return mix(s, -1.0 + 2 * fbm(u * .01 + 60, z * .01, 2), edge); }
];
world.lake = (u, z) => sstep(250, 420, u) * (1 - sstep(1180, 1350, u)) * sstep(35, 110, z) * (1 - sstep(520, 640, z));
const local = (x, i) => mod(x - i * SEG + L / 2, L) - L / 2;
const nat = (x, z) => { const w = JY.weights(x); let h = 0; for (let i = 0; i < 4; i++) if (w[i] > 0) h += w[i] * hB[i](local(x, i), z); return h; };
const bedF = x => sstep(-4.2, -2.4, nat(x, 0));
const H = world.H = (x, z) => { const n = nat(x, z), bf = bedF(x); if (bf <= 0) return n; return mix(n, mix(BED, n, sstep(3.3, 7.8, Math.abs(z))), bf); };
/* 給鏡頭用：世界座標（列車在原點）某一點的地面或水面高度 */
world.ground = (rx, rz) => { const x = JY.state.S + rx, zl = rz - Zt(x); const b = JY.biomeAt(x); return Math.max(H(x, zl), WATER[b.i] > -50 || Math.abs(local(x, 1) - UC(zl)) < HALF(zl) ? WATER[b.i] : -999); };

/* ---------- 共用材質與零件 ---------- */
const mTerr = new T.MeshStandardMaterial({ vertexColors: true, roughness: .95, metalness: 0, envMapIntensity: .55 });
const mProp = new T.MeshStandardMaterial({ vertexColors: true, roughness: .8, metalness: 0, envMapIntensity: .6 });
const mSteel = new T.MeshStandardMaterial({ vertexColors: true, roughness: .42, metalness: .55, envMapIntensity: 1.0 });
const mRail = new T.MeshStandardMaterial({ color: 0xc4c8d4, roughness: .2, metalness: 1, envMapIntensity: 1.6 });
const mSnowT = new T.MeshStandardMaterial({ vertexColors: true, roughness: .9, metalness: 0, envMapIntensity: .8 });
const unitBox = new T.BoxGeometry(1, 1, 1);
const _m = new T.Matrix4(), _q = new T.Quaternion(), _p = new T.Vector3(), _s = new T.Vector3(), _e = new T.Euler(), _a = new T.Vector3(), _b = new T.Vector3(), X1 = new T.Vector3(1, 0, 0);
/* 一批相同零件：只佔一次繪製 */
function inst(geo, mat, list, shadow) { const m = new T.InstancedMesh(geo, mat, list.length); list.forEach((o, i) => { _e.set(o.rx || 0, o.ry || 0, o.rz || 0); _q.setFromEuler(_e); _m.compose(_p.set(o.x, o.y, o.z), _q, _s.set(o.sx || o.s || 1, o.sy || o.s || 1, o.sz || o.s || 1)); m.setMatrixAt(i, _m); if (o.c) m.setColorAt(i, o.c); });
  m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.frustumCulled = false; m.castShadow = !!shadow; return m; }
/* 兩點之間的一根樑 */
const beam = (list, x1, y1, z1, x2, y2, z2, w, h, c) => { _a.set(x1, y1, z1); _b.set(x2, y2, z2); const len = _a.distanceTo(_b); _b.sub(_a).normalize(); _q.setFromUnitVectors(X1, _b); list.push({ m: new T.Matrix4().compose(_p.set((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2), _q, _s.set(len, h, w)), c }); };
function beams(list, mat) { const m = new T.InstancedMesh(unitBox, mat, list.length); list.forEach((o, i) => { m.setMatrixAt(i, o.m); if (o.c) m.setColorAt(i, o.c); }); m.frustumCulled = false; m.castShadow = true; return m; }
/* 沿著軌道掃出一條帶狀物（路基、鋼軌、橋面） */
function ribbon(base, u0, u1, step, prof, colFn) {
  const n = Math.ceil((u1 - u0) / step) + 1, k = prof.length, P = [], Cc = [], I = [], c = new T.Color();
  for (let i = 0; i < n; i++) { const u = Math.min(u1, u0 + i * step), zt = Zt(base + u); for (let j = 0; j < k; j++) { P.push(u, prof[j][1], zt + prof[j][0]); c.set(colFn ? colFn(u, j) : 0x808080); Cc.push(c.r, c.g, c.b); } }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < k; j++) { const a = i * k + j, b = i * k + (j + 1) % k, d = a + k, e = b + k; I.push(a, d, b, b, d, e); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(Cc, 3)); g.setIndex(I); const ng = g.toNonIndexed(); ng.computeVertexNormals(); return ng;
}
const rect = (z, y0, y1, w) => [[z - w / 2, y1], [z + w / 2, y1], [z + w / 2, y0], [z - w / 2, y0]];
const C = h => new T.Color(h);
const lerpC = (a, b, t) => a.clone().lerp(b, t);

/* 零件原型 */
const protoPole = (snow) => G.merge([G.cyl(.09, .13, 7.6, 6, snow ? 0x3a3f52 : 0x3a2c26, 0, 3.8, 0), G.box(.1, .1, 1.9, snow ? 0x3a3f52 : 0x3a2c26, 0, 7.0, 0), G.box(.1, .1, 1.3, 0x3a2c26, 0, 6.3, 0)].concat([-.8, 0, .8].map(z => G.cyl(.05, .05, .16, 5, 0x9fb7b0, 0, 7.12, z))).concat(snow ? [G.box(.18, .08, 2.0, 0xf2f5ff, 0, 7.09, 0)] : []));
const protoTuft = (() => { const p = []; const R = JY.rng(5); for (let i = 0; i < 6; i++) { const a = R() * 6.28, t = .25 + R() * .3, h = .8 + R() * .9; const g = new T.ConeGeometry(.035, h, 3); G.tf(g, Math.cos(a) * .12 + Math.sin(a) * t * h * .5, h * .5 * Math.cos(t), Math.sin(a) * .12 - Math.cos(a) * t * h * .5 * 0, Math.sin(a) * t, 0, -Math.cos(a) * t); p.push(G.paint(g, i % 2 ? 0x8a6f4a : 0x6f5a3e)); } return G.merge(p); })();
const protoConifer = (() => { const p = [G.cyl(.14, .2, 1.2, 5, 0x2a2228, 0, .6, 0)]; [[1.15, 1.9, 1.5], [.9, 1.7, 2.6], [.6, 1.5, 3.6]].forEach(k => { const g = new T.ConeGeometry(k[0], k[1], 8); const n = g.attributes.position.count, a = new Float32Array(n * 3), lo = new T.Color(0x16323a), hi = new T.Color(0xf4f7ff);
    for (let i = 0; i < n; i++) { const y = g.attributes.position.getY(i) / k[1] + .5, ang = Math.atan2(g.attributes.position.getZ(i), g.attributes.position.getX(i)); const t = smooth(clamp(y * 1.5 - .25 + .25 * Math.sin(ang * 3 + k[2]), 0, 1)); const c = lo.clone().lerp(hi, t); a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
    g.setAttribute('color', new T.BufferAttribute(a, 3)); G.tf(g, 0, k[2], 0); p.push(g); }); return G.merge(p); })();
const protoPine = G.merge([G.cyl(.14, .2, 1.4, 5, 0x1c1a1e, 0, .7, 0), G.paint(G.tf(new T.ConeGeometry(1.1, 2.2, 7), 0, 1.9, 0), 0x12282a), G.paint(G.tf(new T.ConeGeometry(.8, 1.9, 7), 0, 3.0, 0), 0x163034), G.paint(G.tf(new T.ConeGeometry(.5, 1.6, 7), 0, 4.0, 0), 0x1a383a)]);
const protoRock = G.paint(new T.IcosahedronGeometry(1, 1), 0xffffff);
const roofGeo = (w, h, d, hex) => { const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return G.paint(g, hex); };
const protoHut = stilt => { const p = [G.box(5, 2.6, 3.6, 0x4a3a36, 0, 1.3, 0), G.tf(roofGeo(4.4, 1.7, 5.6, 0x2c2630), 0, 2.6, 0, 0, Math.PI / 2), G.box(.5, 1.6, .5, 0x2c2630, 1.4, 3.6, .8)];
  if (stilt) [-2, 2].forEach(x => [-1.4, 1.4].forEach(z => p.push(G.cyl(.1, .1, stilt, 5, 0x2a2224, x, -stilt / 2, z)))); return G.merge(p); };
const protoCabin = G.merge([G.box(6, 2.8, 4.4, 0x3a2a26, 0, 1.4, 0), G.tf(roofGeo(5.4, 2.0, 6.8, 0xeef2ff), 0, 2.8, 0, 0, Math.PI / 2), G.box(.6, 1.8, .6, 0x2a2024, 1.6, 4.0, 1.0), G.box(.7, .2, .7, 0xf2f5ff, 1.6, 4.95, 1.0), G.box(6.6, .25, 5, 0xf2f5ff, 0, .05, 0)]);
const protoLamp = G.merge([G.cyl(.05, .07, 4.4, 6, 0x1c1f26, 0, 2.2, 0), G.box(.06, .06, .8, 0x1c1f26, 0, 4.35, .35), G.cyl(.16, .1, .28, 8, 0x1c1f26, 0, 4.22, .7)]);

/* ---------- 每一段的容器 ---------- */
for (let i = 0; i < 4; i++) { const g = new T.Group(); g.userData = { base: i * SEG, i }; world.root.add(g); world.biomes.push(g); }
const R = JY.rng(2026);

/* 地形網格 */
const ROWS = [0, 2.2, 3.4, 5, 7.9, 12, 18, 26, 38, 54, 76, 105, 145, 200, 270, 360, 470, 600, 760, 950, 1200];
const ROWS_G = [0, 2.2, 3.4, 5, 7.9, 12, 18, 26, 36, 48, 62, 78, 96, 116, 138, 162, 188, 216, 246, 280, 318, 360, 410, 470, 540, 620, 720, 840, 1000, 1200];
const TC = { mud: C(0x5d5566), stone: C(0x8f7d6c), hill: C(0x6d6480), rock: C(0x232b36), moss: C(0x24392f), gravel: C(0x2c333c), snow: C(0xe9eefb), snowSh: C(0x8c95b8), seabed: C(0x27355a), isle: C(0x6d6474), grass: C(0x74976e), beach: C(0xcdb48a) };
function terrColor(i, u, z, h, slope, out) {
  const az = Math.abs(z);
  if (i === 0) out.copy(TC.mud).lerp(TC.stone, 1 - sstep(4, 9, az)).lerp(TC.hill, far(z, 420, 700));
  else if (i === 1) out.copy(TC.moss).lerp(TC.rock, sstep(.35, .9, slope)).lerp(TC.gravel, 1 - sstep(4, 10, az));
  else if (i === 2) out.copy(TC.snow).lerp(TC.snowSh, sstep(.3, 1.0, slope) * .8 + .12 * vn(u * .05, z * .05));
  else { out.copy(TC.seabed); if (h > -3.6) out.lerp(TC.beach, sstep(-3.6, -3.0, h)).lerp(TC.isle, sstep(-2.6, -1.2, h)).lerp(TC.grass, sstep(2, 7, h) * (1 - sstep(.5, 1.1, slope))); }
  return out;
}
function buildTerrain(i) {
  const base = i * SEG, rows = i === 1 ? ROWS_G : ROWS, zs = rows.slice(1).reverse().map(v => -v).concat(rows), nz = zs.length, step = 8, nx = SEG / step + 1;
  const P = new Float32Array(nx * nz * 3), Cc = new Float32Array(nx * nz * 3), I = [], c = new T.Color(), c2 = new T.Color();
  for (let a = 0; a < nx; a++) { const u = a * step, x = base + u, zt = Zt(x), w = JY.weights(x);
    for (let b = 0; b < nz; b++) { const z = zs[b], h = H(x, z), k = (a * nz + b) * 3; P[k] = u; P[k + 1] = h; P[k + 2] = zt + z;
      const d = Math.max(1.5, Math.abs(z) * .04), slope = Math.hypot(H(x + d, z) - h, H(x, z + d) - h) / d;
      c.setRGB(0, 0, 0); for (let j = 0; j < 4; j++) if (w[j] > 0) { terrColor(j, local(x, j), z, h, slope, c2); c.r += c2.r * w[j]; c.g += c2.g * w[j]; c.b += c2.b * w[j]; }
      const v = .9 + .2 * vn(u * .11 + i * 9, z * .11); Cc[k] = c.r * v; Cc[k + 1] = c.g * v; Cc[k + 2] = c.b * v; } }
  for (let a = 0; a < nx - 1; a++) for (let b = 0; b < nz - 1; b++) { const p = a * nz + b; I.push(p, p + 1, p + nz, p + 1, p + nz + 1, p + nz); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('color', new T.BufferAttribute(Cc, 3)); g.setIndex(I); g.computeVertexNormals();
  const m = new T.Mesh(g, i === 2 ? mSnowT : mTerr); m.receiveShadow = true; m.frustumCulled = false; return m;
}
/* 軌道：道碴、枕木、鋼軌；架在空中的區段回傳出來給橋用 */
function buildTrack(i) {
  const base = i * SEG, grp = world.biomes[i], spans = []; let open = null;
  for (let u = 0; u <= SEG; u += 4) { const b = bedF(base + u) < .5; if (b && open == null) open = u; if (!b && open != null) { spans.push([open, u]); open = null; } } if (open != null) spans.push([open, SEG]);
  const bal = [C(0x6f645c), C(0x2b3038), C(0xdfe6f8), C(0x6a5a4a)];
  const col = (u) => { const w = JY.weights(base + u), c = new T.Color(0, 0, 0); for (let j = 0; j < 4; j++) if (w[j] > 0) { c.r += bal[j].r * w[j]; c.g += bal[j].g * w[j]; c.b += bal[j].b * w[j]; } return c.multiplyScalar(.85 + .3 * vn(u * .7, i * 3.3)); };
  grp.add(new T.Mesh(ribbon(base, 0, SEG, 4, [[-3.4, BED - .08], [-2.5, -.16], [2.5, -.16], [3.4, BED - .08], [3.4, BED - 1.2], [-3.4, BED - 1.2]], col), mProp));
  grp.children[grp.children.length - 1].receiveShadow = true;
  const rl = G.merge([ribbon(base, 0, SEG, 3, rect(-.75, -.15, 0, .075)), ribbon(base, 0, SEG, 3, rect(.75, -.15, 0, .075))]); const rm = new T.Mesh(rl, mRail); rm.frustumCulled = false; grp.add(rm);
  const sl = []; const wood = [C(0x3a2c26), C(0x1c1a1e), C(0x5a5560), C(0x4a3a30)][i];
  for (let u = 0; u < SEG; u += .74) { const zt = Zt(base + u); sl.push({ x: u, y: -.2, z: zt, ry: -Math.atan(JY.dZt(base + u)), sx: .24, sy: .13, sz: 2.5, c: wood }); }
  const sm = inst(unitBox, mProp, sl); grp.add(sm);
  return spans;
}
/* 電線桿與電線 */
function buildPoles(i, u0, u1, snow) {
  const base = i * SEG, grp = world.biomes[i], list = [], W = [];
  for (let u = u0; u <= u1; u += 48) { const zt = Zt(base + u) - 6.3; list.push({ x: u, y: H(base + u, -6.3), z: zt, ry: -Math.atan(JY.dZt(base + u)) }); }
  grp.add(inst(protoPole(snow), mProp, list));
  for (let k = 0; k < list.length - 1; k++) { const a = list[k], b = list[k + 1]; [-.8, 0, .8].forEach(dz => { for (let s = 0; s < 8; s++) { const t0 = s / 8, t1 = (s + 1) / 8, sag = t => -1.1 * 4 * t * (1 - t);
    W.push(mix(a.x, b.x, t0), mix(a.y, b.y, t0) + 7.15 + sag(t0), mix(a.z, b.z, t0) + dz, mix(a.x, b.x, t1), mix(a.y, b.y, t1) + 7.15 + sag(t1), mix(a.z, b.z, t1) + dz); } }); }
  const wg = new T.BufferGeometry(); wg.setAttribute('position', new T.Float32BufferAttribute(W, 3)); const wl = new T.LineSegments(wg, new T.LineBasicMaterial({ color: snow ? 0x556090 : 0x2a2028, transparent: true, opacity: .8 })); wl.frustumCulled = false; grp.add(wl);
}
/* 鳥群：小小的翅膀在著色器裡拍 */
function birds(n, color) {
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, -1, 0, .25, -.35, 0, -.25, 0, 0, 0, 1, 0, .25, .35, 0, -.25], 3)); const o = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { o[i * 4] = (R() - .5) * 90; o[i * 4 + 1] = (R() - .5) * 16; o[i * 4 + 2] = (R() - .5) * 60; o[i * 4 + 3] = R() * 6.28; }
  g.setAttribute('iOff', new T.InstancedBufferAttribute(o, 4)); g.instanceCount = n;
  const m = new T.ShaderMaterial({ side: T.DoubleSide, fog: false, uniforms: { uTime: JY.SKYU.uTime, uCol: { value: C(color) }, uFogCol: JY.SKYU.uFogCol, uFogDen: JY.SKYU.uFogDen },
    vertexShader: `attribute vec4 iOff; uniform float uTime,uFogDen; varying float vF; void main(){ vec3 p=position*1.1; float t=uTime*(5.+fract(iOff.w)*3.)+iOff.w; p.y+=abs(p.x)*sin(t)*.7; p.xz=p.zx*vec2(1.,-1.);
  vec3 o=iOff.xyz+vec3(sin(uTime*.31+iOff.w)*6.,sin(uTime*.5+iOff.w*2.)*2.,cos(uTime*.27+iOff.w)*5.); vec4 mv=modelViewMatrix*vec4(p+o,1.); float d=length(mv.xyz); vF=1.-exp(-d*d*uFogDen*uFogDen); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 uCol,uFogCol; varying float vF; void main(){ gl_FragColor=vec4(mix(uCol,uFogCol,vF),1.); }` });
  const mesh = new T.Mesh(g, m); mesh.frustumCulled = false; return mesh;
}
/* 旋轉的燈塔光束 */
function lightBeam(len, r, col) { const g = new T.CylinderGeometry(.6, r, len, 20, 1, true); g.rotateZ(Math.PI / 2); g.translate(len / 2, 0, 0);
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false, uniforms: { k: { value: 1 }, col: { value: C(col) }, len: { value: len } },
    vertexShader: `uniform float len; varying vec3 vN,vV; varying float vX; void main(){ vX=position.x/len; vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform float k; uniform vec3 col; varying vec3 vN,vV; varying float vX; void main(){ float f=pow(abs(dot(normalize(vN),normalize(vV))),1.8); float a=f*pow(1.-vX,1.6)*.55*k; gl_FragColor=vec4(col*a,a); }` });
  const grp = new T.Group(); const a = new T.Mesh(g, m), b = new T.Mesh(g, m); b.rotation.y = Math.PI; grp.add(a, b); grp.userData.mat = m; return grp; }
/* 霧帶：一層一層把遠近隔開 */
const mistMat = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, fog: false, uniforms: { uFogCol: JY.SKYU.uFogCol, uTime: JY.SKYU.uTime, uK: { value: 1 } },
  vertexShader: `varying vec2 vUv; varying vec3 vW; void main(){ vUv=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `precision highp float; uniform vec3 uFogCol; uniform float uTime,uK; varying vec2 vUv; varying vec3 vW;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){ float n=vn(vUv*vec2(9.,1.6)+vec2(uTime*.01,0.))*.6+vn(vUv*vec2(23.,3.)-vec2(uTime*.016,0.))*.4; float a=smoothstep(.3,.75,n)*smoothstep(0.,.35,vUv.y)*smoothstep(1.,.45,vUv.y)*smoothstep(0.,.08,vUv.x)*smoothstep(1.,.92,vUv.x);
  float d=length(cameraPosition-vW); a*=smoothstep(20.,90.,d)*uK; gl_FragColor=vec4(uFogCol*1.06,a*.5); }` });
function mist(i, list) { list.forEach(o => { const m = new T.Mesh(new T.PlaneGeometry(o.w, o.h), mistMat); m.position.set(o.u, o.y, Zt(i * SEG + o.u) + o.z); m.frustumCulled = false; m.renderOrder = 3; world.biomes[i].add(m); world.hideInMirror.push(m); }); }

/* ===================== 一、鹽田暮色 ===================== */
(function salt() {
  const i = 0, base = 0, grp = world.biomes[i];
  grp.add(buildTerrain(i)); buildTrack(i); buildPoles(i, 0, SEG, false);
  const w = JY.makeWater(SEG + 500, 2600, { deep: pal.deep, ripple: .2 }); w.position.set(SEG / 2, WATER[0], 0); grp.add(w); grp.userData.water = w;
  /* 田埂：一格一格的鏡子 */
  const dk = [], dc = C(0x6b5b62);
  for (let z = -520; z <= 520; z += 46) for (let u = 0; u < SEG; u += 64) { const zt = Zt(base + u + 32); if (Math.abs(z - zt) < 11) continue; dk.push({ x: u + 32, y: -1.52, z: z + 8 * Math.sin(u * .01 + z), sx: 64.5, sy: .55, sz: 1.5, c: dc }); }
  for (let u = 20; u < SEG; u += 64) for (let z = -520; z < 520; z += 46) { const zt = Zt(base + u); if (Math.abs(z + 23 - zt) < 30) continue; dk.push({ x: u, y: -1.52, z: z + 23, sx: 1.5, sy: .55, sz: 46.5, c: dc }); }
  grp.add(inst(unitBox, mProp, dk));
  /* 鹽堆：白色的錐，底部透出暖光 */
  const cones = [], pads = [], gl = [], mc = new T.MeshStandardMaterial({ color: 0xf6f1e8, roughness: .85, emissive: 0xffa860, emissiveIntensity: .16, envMapIntensity: .9 });
  for (let k = 0; k < 34; k++) { const u = 40 + R() * (SEG - 80), side = R() < .5 ? -1 : 1, zl = side * (22 + Math.pow(R(), 1.6) * 300), zt = Zt(base + u) + zl; const n = 3 + (R() * 4 | 0);
    pads.push({ x: u, y: -1.42, z: zt, sx: 11 + n, sy: .4, sz: 9 + n, c: C(0x7a6a6a) });
    for (let j = 0; j < n; j++) { const r = 2.2 + R() * 2.6, h = r * (1.25 + R() * .4), a = R() * 6.28, d = R() * (4 + n); const x = u + Math.cos(a) * d, z = zt + Math.sin(a) * d * .7; cones.push({ x, y: -1.25 + h / 2, z, sx: r, sy: h, sz: r, ry: R() * 6 }); gl.push(x, -1.0, z); } }
  grp.add(inst(unitBox, mProp, pads)); const cm = inst(new T.ConeGeometry(1, 1, 14), mc, cones, true); grp.add(cm);
  const cg = G.glows(gl, 1.5, .8, .32, 15); grp.add(cg); grp.userData.coneMat = mc; grp.userData.coneGlow = cg.material;
  /* 風車 */
  const tower = G.merge([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(k => G.box(.14, 9.4, .14, 0x3a2e2c, k[0] * .9, 4.6, k[1] * .9, k[1] * .1, 0, -k[0] * .1)).concat([G.box(1.4, .14, 1.4, 0x3a2e2c, 0, 6, 0), G.box(.8, .14, .8, 0x3a2e2c, 0, 9.2, 0), G.box(2.2, .5, .06, 0x8c2622, -1.5, 9.5, 0)]));
  const rotor = G.merge([0, 1, 2, 3, 4, 5].map(k => G.tf(G.box(.5, 3.3, .04, k % 2 ? 0xe8dcc0 : 0xd9b46a, 0, 2.1, 0), 0, 0, 0, .18, 0, k * Math.PI / 3)).concat([G.cyl(.25, .25, .3, 8, 0x3a2e2c, 0, 0, 0, Math.PI / 2)]));
  const mills = [], rot = [];
  for (let k = 0; k < 10; k++) { const u = 80 + k * 150 + R() * 60, side = k % 2 ? -1 : 1, zl = side * (34 + R() * 190), z = Zt(base + u) + zl; mills.push({ x: u, y: -1.4, z, ry: R() * .6 });
    const r = new T.Mesh(rotor, mProp); r.position.set(u + .5 * Math.sin(mills[k].ry), 8.1, z + .5 * Math.cos(mills[k].ry)); r.rotation.y = mills[k].ry; r.userData.w = .5 + R() * .5; grp.add(r); rot.push(r); }
  grp.add(inst(tower, mProp, mills, true)); world.tick.push(dt => rot.forEach(r => r.rotateZ(dt * r.userData.w)));
  /* 高腳工寮 */
  const huts = [], hg = [];
  for (let k = 0; k < 8; k++) { const u = 120 + k * 185 + R() * 80, side = k % 2 ? 1 : -1, zl = side * (30 + R() * 150), z = Zt(base + u) + zl, ry = R() * 3; huts.push({ x: u, y: 1.1, z, ry }); hg.push(u + Math.sin(ry) * 1.85, 2.5, z + Math.cos(ry) * 1.85, u - Math.sin(ry) * 1.85, 2.5, z - Math.cos(ry) * 1.85); }
  grp.add(inst(protoHut(2.8), mProp, huts, true)); const hgl = G.glows(hg, 2.6, 1.4, .5, 4.5); grp.add(hgl); grp.userData.hutGlow = hgl.material;
  /* 堤邊的蘆葦 */
  const tf = []; for (let u = 0; u < SEG; u += 1.3) { if (vn(u * .05, 1.5) < .35) continue; [-1, 1].forEach(s => { if (R() < .45) return; const zl = s * (7.4 + R() * 2.6); tf.push({ x: u + R(), y: H(base + u, zl) - .1, z: Zt(base + u) + zl, ry: R() * 6, s: .9 + R() * 1.3 }); }); }
  grp.add(inst(protoTuft, mProp, tf));
  const bd = birds(34, 0x2a2030); bd.position.set(700, 26, -90); grp.add(bd); world.tick.push((dt, t) => { bd.position.set(700 + 260 * Math.sin(t * .03), 24 + 6 * Math.sin(t * .11), Zt(700) - 60 + 90 * Math.sin(t * .021)); });
  mist(i, [{ u: 400, y: 9, z: -330, w: 900, h: 26 }, { u: 1200, y: 8, z: -420, w: 900, h: 24 }, { u: 800, y: 8, z: 380, w: 1100, h: 22 }]);
})();

/* ===================== 二、雨夜峽橋 ===================== */
(function gorge() {
  const i = 1, base = SEG, grp = world.biomes[i];
  grp.add(buildTerrain(i)); const spans = buildTrack(i); const sp = spans.sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]))[0] || [640, 960]; const ua = sp[0] - 14, ub = sp[1] + 14, um = UC(0), zt = Zt(base + um);
  world.bridge = { ua, ub, um };
  const w = JY.makeWater(760, 2800, { deep: pal.deep, ripple: 1.0 }); w.position.set(um, WATER[1], 0); grp.add(w); grp.userData.water = w;
  /* 橋面與欄杆 */
  const steel = 0x24343c, sc = C(steel);
  const deck = new T.Mesh(ribbon(base, ua, ub, 6, [[-4.9, BED - .12], [4.9, BED - .12], [4.9, BED - .5], [3.7, BED - 1.7], [-3.7, BED - 1.7], [-4.9, BED - .5]], () => steel), mSteel); deck.castShadow = true; deck.receiveShadow = true; grp.add(deck);
  const rails = G.merge([-4.8, 4.8].map(z => ribbon(base, ua, ub, 6, rect(z, BED + .98, BED + 1.06, .09), () => 0x3a4a52)).concat([-4.8, 4.8].map(z => ribbon(base, ua, ub, 6, rect(z, BED + .5, BED + .56, .06), () => 0x3a4a52)))); grp.add(new T.Mesh(rails, mSteel));
  const B = [], posts = [], lamps = [], lg = [];
  for (let u = ua; u <= ub; u += 3) [-4.8, 4.8].forEach(z => posts.push({ x: u, y: BED + .45, z: zt + z, sx: .08, sy: 1.15, sz: .08, c: C(0x3a4a52) }));
  grp.add(inst(unitBox, mSteel, posts));
  /* 鋼拱：兩道拋物線肋，立柱撐起橋面 */
  const HS = 104, yc = BED - 3.2, ys = -80, ay = u => yc - (yc - ys) * Math.pow((u - um) / HS, 2), N = 30;
  for (let k = 0; k < N; k++) { const u0 = um - HS + k * 2 * HS / N, u1 = u0 + 2 * HS / N; [-3.5, 3.5].forEach(z => beam(B, u0, ay(u0), zt + z, u1, ay(u1), zt + z, 1.0, 1.5, sc));
    beam(B, u0, ay(u0), zt - 3.5, u0, ay(u0), zt + 3.5, .4, .4, sc); if (k % 2 === 0) beam(B, u0, ay(u0), zt - 3.5, u1, ay(u1), zt + 3.5, .3, .3, sc); else beam(B, u0, ay(u0), zt + 3.5, u1, ay(u1), zt - 3.5, .3, .3, sc); }
  for (let u = ua + 6; u < ub; u += 13) { const inside = Math.abs(u - um) < HS - 2, y0 = inside ? ay(u) : Math.min(BED - 2, H(base + u, 0) - 1); if (BED - 1.7 - y0 < 1.5) continue;
    [-3.5, 3.5].forEach(z => beam(B, u, y0, zt + z, u, BED - 1.7, zt + z, inside ? .55 : 1.5, inside ? .55 : 1.8, inside ? sc : C(0x2c3036))); if (BED - 1.7 - y0 > 12) beam(B, u, (y0 + BED - 1.7) / 2, zt - 3.5, u, (y0 + BED - 1.7) / 2, zt + 3.5, .35, .35, sc); }
  grp.add(beams(B, mSteel));
  /* 橋燈：一整排暖色的點，倒映在濕橋面與河面 */
  for (let u = ua + 8, k = 0; u < ub; u += 24, k++) { const z = (k % 2 ? -4.6 : 4.6); lamps.push({ x: u, y: BED, z: zt + z, ry: z > 0 ? Math.PI : 0 }); lg.push(u, BED + 4.2, zt + z * .86); }
  grp.add(inst(protoLamp, mSteel, lamps)); grp.add(G.glows(lg, 3.0, 1.7, .7, 7));
  const lp = new T.Mesh(new T.PlaneGeometry(ub - ua, 9.4), new T.MeshBasicMaterial({ transparent: true, blending: T.AdditiveBlending, depthWrite: false, color: 0x3a2410, map: G.ctex(1024, 64, (g, W, Hh) => { g.fillStyle = '#000'; g.fillRect(0, 0, W, Hh); for (let k = 0; k < 15; k++) { const x = (k + .35) * W / 14, y = k % 2 ? 10 : Hh - 10; const r = g.createRadialGradient(x, y, 0, x, y, 42); r.addColorStop(0, 'rgba(255,200,130,1)'); r.addColorStop(1, 'rgba(255,170,90,0)'); g.fillStyle = r; g.fillRect(x - 42, 0, 84, Hh); } }) })); lp.rotation.x = -Math.PI / 2; lp.position.set((ua + ub) / 2, BED - .1, zt); grp.add(lp);
  /* 崖壁上的人家：屋子嵌在岩壁裡，窗子亮著 */
  const houses = [], warm = [], cool = [];
  for (let k = 0; k < 1700 && warm.length < (TIER === 0 ? 700 : 2400); k++) { const zl = (R() - .5) * 900; if (Math.abs(zl) < 16) continue; const side = R() < .5 ? -1 : 1, t = .42 + R() * .5, u = UC(zl) + side * t * HALF(zl); if (vn(u * .025 + side * 9, zl * .025) < .42) continue;
    const y = H(base + u, zl), z = zt + zl, s = 2.6 + R() * 2.4; houses.push({ x: u, y: y + s * .3, z, sx: s, sy: s * (1 + R() * .6), sz: s, ry: (side > 0 ? 0 : Math.PI) + (R() - .5) * .5, c: C(R() < .5 ? 0x2a3442 : 0x384454) });
    const tgt = R() < .9 ? warm : cool; tgt.push(u - side * s * .52, y + s * .5 + R() * s * .4, z + (R() - .5) * s * .5); if (R() < .5) tgt.push(u - side * s * .52, y + s * .9, z + (R() - .5) * s * .6); }
  const protoCliff = G.merge([G.box(1, .62, 1, 0xffffff, 0, .31, 0), G.tf(roofGeo(1.24, .42, 1.2, 0x9aa4b4), 0, .62, 0), G.box(.07, 1.7, .07, 0x8a909c, .42, -.85, .42), G.box(.07, 1.7, .07, 0x8a909c, -.42, -.85, .42), G.box(.07, 1.7, .07, 0x8a909c, .42, -.85, -.42), G.box(.07, 1.7, .07, 0x8a909c, -.42, -.85, -.42), G.box(1.3, .05, 1.3, 0x8a909c, 0, 0, 0)]);
  grp.add(inst(protoCliff, mProp, houses)); grp.add(G.glows(warm, 5.2, 2.7, .9, 8)); grp.add(G.glows(cool, .8, 2.2, 3.2, 7));
  /* 人家聚在一起的地方，霧裡透出一團暖光 */
  { const hz = []; for (let k = 0; k < warm.length; k += 3 * 46) hz.push(warm[k], warm[k + 1] + 4, warm[k + 2]); grp.add(G.glows(hz, .5, .25, .08, 150)); }
  /* 崖頂的燈塔 */
  const tu = um - HALF(-170) - 34, tz = -170, ty = H(base + tu, tz);
  grp.add(new T.Mesh(G.merge([G.cyl(3.0, 5.4, 64, 12, 0x232c38, tu, ty + 32, zt + tz), G.cyl(4.2, 4.2, 1.0, 12, 0x1b222c, tu, ty + 64.5, zt + tz), G.cyl(2.2, 2.2, 4.2, 10, 0x12161c, tu, ty + 67, zt + tz), G.paint(G.tf(new T.ConeGeometry(3.2, 4, 10), tu, ty + 71.2, zt + tz), 0x1b222c)]), mProp));
  const tg = []; for (let k = 0; k < 9; k++) tg.push(tu + 4.2 * Math.cos(k * 2.4), ty + 8 + k * 6, zt + tz + 4.2 * Math.sin(k * 2.4)); grp.add(G.glows(tg, 2.6, 1.4, .5, 3.4)); grp.add(G.glows([tu, ty + 67, zt + tz], 3.4, 3.0, 2.2, 26));
  const bm = lightBeam(520, 30, 0xcfe4ff); bm.position.set(tu, ty + 67, zt + tz); grp.add(bm); world.hideInMirror.push(bm); world.tick.push((dt, t) => { bm.rotation.y = t * .42; bm.rotation.z = -.07; });
  /* 瀑布 */
  const fu = um - HALF(-120) * .62, fz = -120, fy = H(base + fu, fz);
  const fall = new T.Mesh(new T.PlaneGeometry(18, fy - WATER[1] + 4), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, fog: false, uniforms: { uTime: JY.SKYU.uTime, uFogCol: JY.SKYU.uFogCol, uFlash: JY.SKYU.uFlash },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `precision highp float; uniform float uTime,uFlash; uniform vec3 uFogCol; varying vec2 vUv; float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){ float n=vn(vec2(vUv.x*22.,vUv.y*5.+uTime*2.6))*.6+vn(vec2(vUv.x*60.,vUv.y*11.+uTime*4.2))*.4; float e=smoothstep(0.,.25,vUv.x)*smoothstep(1.,.75,vUv.x); float a=smoothstep(.25,.8,n)*e*(.55+.45*smoothstep(1.,.6,vUv.y));
  vec3 c=mix(uFogCol*2.2,vec3(.5,.7,.8),.5)*(1.+uFlash*2.)+vec3(.05,.09,.11); gl_FragColor=vec4(c,a*.85); }` }));
  fall.position.set(fu + 2, (fy + WATER[1]) / 2, zt + fz); fall.rotation.y = Math.PI / 2; grp.add(fall);
  mist(i, [{ u: um, y: WATER[1] + 16, z: -140, w: 300, h: 40 }, { u: um, y: -50, z: 150, w: 330, h: 60 }, { u: um, y: -30, z: -330, w: 360, h: 80 }, { u: um - 260, y: 26, z: -300, w: 700, h: 60 }, { u: um + 300, y: 30, z: 320, w: 700, h: 60 }]);
  /* 松樹與岩石 */
  const pines = [], rocks = [];
  for (let k = 0; k < 2600 && pines.length < (TIER === 0 ? 350 : 900); k++) { const u = R() * SEG, zl = (R() < .5 ? -1 : 1) * (9 + R() * 520), x = base + u; if (Math.abs(u - UC(zl)) < HALF(zl) * 1.02) continue; if (vn(u * .012 + 3, zl * .012) < .4) continue; const h = H(x, zl); if (h > 150) continue; pines.push({ x: u, y: h - .3, z: Zt(x) + zl, ry: R() * 6, s: 1.6 + R() * 2.6 }); }
  grp.add(inst(protoPine, mProp, pines));
  for (let k = 0; k < 260; k++) { const u = R() * SEG, zl = (R() < .5 ? -1 : 1) * (8 + R() * 260), x = base + u, s = .8 + R() * 3.4; rocks.push({ x: u, y: H(x, zl) + s * .2, z: Zt(x) + zl, ry: R() * 6, rx: R(), sx: s * (1 + R()), sy: s * .8, sz: s * (1 + R() * .6), c: C(0x1b222b) }); }
  grp.add(inst(protoRock, mProp, rocks));
  /* 閃電 */
  const bolt = new T.LineSegments(new T.BufferGeometry(), new T.LineBasicMaterial({ color: 0xffffff, fog: false })); bolt.material.color.setRGB(9, 11, 16); bolt.frustumCulled = false; bolt.visible = false; grp.add(bolt); world.hideInMirror.push(bolt);
  let next = 3, env = 0, seq = 0;
  world.tick.push((dt, t) => { const wgt = JY.weights(JY.state.S)[1]; next -= dt;
    if (next < 0 && wgt > .6) { next = 4 + R() * 7; seq = .55; const P = []; let x = um + (R() - .5) * 900, y = 520, z = zt - 500 - R() * 700; while (y > 40) { const nx = x + (R() - .5) * 70, ny = y - 30 - R() * 40, nz = z + (R() - .5) * 50; P.push(x, y, z, nx, ny, nz); if (R() < .25) P.push(nx, ny, nz, nx + (R() - .5) * 120, ny - 60, nz); x = nx; y = ny; z = nz; }
      bolt.geometry.dispose(); bolt.geometry = new T.BufferGeometry(); bolt.geometry.setAttribute('position', new T.Float32BufferAttribute(P, 3)); if (JY.sound) JY.sound.thunder(); }
    if (seq > 0) { seq -= dt; const k = seq / .55; env = (k > .82 ? 1 : k > .7 ? .15 : k > .55 ? .9 : k / .55 * .6); bolt.visible = k > .55; } else { env = 0; bolt.visible = false; }
    JY.state.flash = env * wgt; });
})();

/* ===================== 三、雪原極光 ===================== */
(function snow() {
  const i = 2, base = SEG * 2, grp = world.biomes[i];
  grp.add(buildTerrain(i)); buildTrack(i); buildPoles(i, 0, SEG, true);
  const zc = Zt(base + 800);
  const ice = JY.makeWater(1260, 760, { deep: pal.deep, ripple: .05, ice: true }); ice.position.set(800, WATER[2], zc + 345); grp.add(ice); grp.userData.water = ice;
  /* 冰層下的光鯨：沿著湖慢慢游 */
  const wh = JY.WATERU.uWhale.value;
  world.tick.push((dt, t) => { for (let k = 0; k < 4; k++) { const ph = t * (.016 + k * .004) + k * 1.7, cx = base + 800 + Math.cos(ph) * (300 - k * 50), cz = zc + 300 + Math.sin(ph * 1.3 + k) * (150 - k * 18) + k * 20;
    const dx = -Math.sin(ph) * (300 - k * 50), dz = Math.cos(ph * 1.3 + k) * 1.3 * (150 - k * 18); wh[k].set(cx, cz, Math.atan2(dz, dx), k * 1.9); } });
  /* 雪林 */
  const trees = [];
  for (let k = 0; k < 9000 && trees.length < (TIER === 0 ? 500 : TIER === 1 ? 1000 : 1700); k++) { const u = R() * SEG, zl = (R() < .62 ? -1 : 1) * (10 + Math.pow(R(), 1.3) * 640), x = base + u; if (world.lake(u, zl) > .02) continue; if (vn(u * .009 + 11, zl * .009) < .43 && R() > .08) continue; trees.push({ x: u, y: H(x, zl) - .2, z: Zt(x) + zl, ry: R() * 6, sx: 1.4 + R() * 1.6, sy: 1.6 + R() * 2.4, sz: 1.4 + R() * 1.6 }); }
  grp.add(inst(protoConifer, mProp, trees, TIER === 2));
  /* 湖邊的小屋 */
  const cab = [], cg = [], sp = [];
  [[330, 22], [470, -48], [760, -64], [1010, -40], [1240, 24], [1390, 70], [620, 660], [900, 700]].forEach(k => { const x = base + k[0], zl = k[1], y = H(x, zl), z = Zt(x) + zl, ry = R() * 3; if (world.lake(k[0], zl) > .1) return; cab.push({ x: k[0], y, z, ry }); cg.push(k[0] + Math.sin(ry) * 2.3, y + 1.5, z + Math.cos(ry) * 2.3, k[0] - Math.sin(ry) * 2.3, y + 1.5, z - Math.cos(ry) * 2.3); sp.push({ x: k[0], y: y + .32, z, ry }); });
  grp.add(inst(protoCabin, mProp, cab, true)); grp.add(G.glows(cg, 3.4, 1.8, .6, 5));
  const poolTex = G.ctex(128, 128, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(255,170,90,.75)'); r.addColorStop(1, 'rgba(255,150,70,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
  const pm = new T.MeshBasicMaterial({ map: poolTex, transparent: true, blending: T.AdditiveBlending, depthWrite: false, color: 0x7a5030 }); sp.forEach(o => { const p = new T.Mesh(new T.PlaneGeometry(22, 22), pm); p.rotation.x = -Math.PI / 2; p.position.set(o.x, o.y, o.z); grp.add(p); });
  /* 雪原信號所：月台、候車亭、綠燈 */
  const su = 830, sx = base + su, sz = Zt(sx) - 6.2, sy = BED + .1;
  grp.add(new T.Mesh(G.merge([G.box(46, .7, 4.2, 0x3a3f52, su, sy, sz), G.box(46.4, .16, 4.5, 0xf2f5ff, su, sy + .42, sz), G.box(7, 2.6, 2.8, 0x3a2a26, su - 6, sy + 1.7, sz - .4), G.tf(roofGeo(3.6, 1.1, 8.4, 0xeef2ff), su - 6, sy + 3.0, sz - .4, 0, Math.PI / 2), G.box(.12, 3.2, .12, 0x1c1f26, su + 12, sy + 2, sz + 1.2), G.box(2.6, .7, .1, 0x143a30, su + 12, sy + 3.3, sz + 1.2), G.cyl(.08, .1, 6.5, 6, 0x1c1f26, su + 20, sy + 3.2, sz + 1.6), G.box(.5, 1.2, .3, 0x1c1f26, su + 20, sy + 6.2, sz + 1.6)]), mProp));
  grp.add(inst(protoLamp, mSteel, [{ x: su - 14, y: sy + .4, z: sz - 1.4 }, { x: su + 4, y: sy + .4, z: sz - 1.4 }, { x: su + 17, y: sy + .4, z: sz - 1.4 }]));
  grp.add(G.glows([su - 14, sy + 4.6, sz - .7, su + 4, sy + 4.6, sz - .7, su + 17, sy + 4.6, sz - .7, su - 6, sy + 1.9, sz + 1.05], 3.2, 1.8, .7, 6)); grp.add(G.glows([su + 20, sy + 6.4, sz + 1.8], .3, 3.0, 1.2, 4.5));
  const pp = new T.Mesh(new T.PlaneGeometry(50, 12), new T.MeshBasicMaterial({ map: poolTex, transparent: true, blending: T.AdditiveBlending, depthWrite: false, color: 0x6a4424 })); pp.rotation.x = -Math.PI / 2; pp.position.set(su, sy + .52, sz); grp.add(pp);
  /* 雪堆裡露出來的石頭 */
  const rk = []; for (let k = 0; k < 160; k++) { const u = R() * SEG, zl = (R() < .5 ? -1 : 1) * (8 + R() * 300); if (world.lake(u, zl) > .02) continue; const s = .6 + R() * 2.2; rk.push({ x: u, y: H(base + u, zl) + s * .1, z: Zt(base + u) + zl, ry: R() * 6, sx: s * 1.5, sy: s * .7, sz: s * 1.2, c: C(R() < .6 ? 0xdfe6fa : 0x4a5274) }); }
  grp.add(inst(protoRock, mProp, rk));
  mist(i, [{ u: 800, y: 3, z: 560, w: 1300, h: 16 }, { u: 500, y: 12, z: -380, w: 900, h: 34 }, { u: 1200, y: 12, z: -460, w: 900, h: 36 }]);
})();

/* ===================== 四、黎明海線 ===================== */
(function sea() {
  const i = 3, base = SEG * 3, grp = world.biomes[i];
  grp.add(buildTerrain(i)); const spans = buildTrack(i); const sp = spans.sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]))[0] || [250, 1350]; const ua = sp[0] - 10, ub = sp[1] + 10;
  const w = JY.makeWater(SEG + 700, 3000, { deep: pal.deep, ripple: .5 }); w.position.set(SEG / 2, WATER[3], 0); grp.add(w); grp.userData.water = w;
  /* 木棧橋：一排排斜撐的樁，一路彎進海裡 */
  const wood = 0x5a4a44, wc = C(wood), B = [];
  const deck = new T.Mesh(ribbon(base, ua, ub, 5, [[-4.6, BED - .1], [4.6, BED - .1], [4.6, BED - .55], [-4.6, BED - .55]], (u) => (Math.floor(u / 5) % 2 ? 0x64534b : 0x58483f)), mProp); deck.castShadow = true; deck.receiveShadow = true; grp.add(deck);
  grp.add(new T.Mesh(G.merge([-4.5, 4.5].map(z => ribbon(base, ua, ub, 5, rect(z, BED - .1, BED + .22, .3), () => 0x4a3c36))), mProp));
  for (let u = ua + 4; u < ub; u += 9) { const x = base + u, z = Zt(x), bot = Math.min(-6, H(x, 0)) - .5, ang = Math.atan(JY.dZt(x)), cx = Math.sin(ang), cz = Math.cos(ang);
    [-1, 1].forEach(s => { beam(B, u - cx * 3.4 * s, BED - .55, z + cz * 3.4 * s, u - cx * 5.0 * s, bot, z + cz * 5.0 * s, .42, .42, wc); });
    beam(B, u + cx * 5, BED - .78, z - cz * 5, u - cx * 5, BED - .78, z + cz * 5, .5, .45, wc);
    beam(B, u + cx * 3.5, BED - 1.2, z - cz * 3.5, u - cx * 4.4, WATER[3] + .6, z + cz * 4.4, .22, .22, wc); beam(B, u - cx * 3.5, BED - 1.2, z + cz * 3.5, u + cx * 4.4, WATER[3] + .6, z - cz * 4.4, .22, .22, wc); }
  grp.add(beams(B, mProp));
  const lamps = [], lg = []; for (let u = ua + 20; u < ub; u += 45) { const x = base + u, z = Zt(x) - 4.4; lamps.push({ x: u, y: BED, z, ry: 0 }); lg.push(u, BED + 4.2, z + .7); }
  grp.add(inst(protoLamp, mSteel, lamps)); const lgl = G.glows(lg, 2.4, 1.6, .9, 4.2); grp.add(lgl); grp.userData.lampGlow = lgl.material;
  /* 燈塔 */
  const lu = ISLE[1][0], lz = ISLE[1][1], lx = base + lu, ly = H(lx, lz), zz = Zt(lx) + lz;
  grp.add(new T.Mesh(G.merge([G.cyl(2.6, 3.6, 9, 14, 0xf4efe8, lu, ly + 4.5, zz), G.cyl(2.2, 2.6, 6, 14, 0xb2443c, lu, ly + 12, zz), G.cyl(1.9, 2.2, 7, 14, 0xf4efe8, lu, ly + 18.5, zz), G.cyl(2.8, 2.8, .5, 14, 0x2a2c36, lu, ly + 22.2, zz), G.cyl(1.4, 1.4, 2.6, 10, 0x1c1f26, lu, ly + 23.7, zz), G.paint(G.tf(new T.ConeGeometry(2, 2.2, 10), lu, ly + 26.1, zz), 0xb2443c), G.box(5, 3, 4, 0xf0e8dc, lu + 5, ly + 1.5, zz + 2), G.tf(roofGeo(4.6, 1.6, 5.6, 0xb2443c), lu + 5, ly + 3, zz + 2, 0, Math.PI / 2)]), mProp));
  const lh = G.glows([lu, ly + 23.7, zz], 3.2, 2.6, 1.8, 16); grp.add(lh); const lb = lightBeam(360, 18, 0xffe6c8); lb.position.set(lu, ly + 23.7, zz); grp.add(lb); world.hideInMirror.push(lb); world.tick.push((dt, t) => { lb.rotation.y = -t * .5; lb.userData.mat.uniforms.k.value = .5; });
  /* 帆船 */
  const sail = new T.Shape(); sail.moveTo(0, 0); sail.lineTo(3.4, .2); sail.lineTo(.1, 8); sail.closePath(); const jib = new T.Shape(); jib.moveTo(-.2, .4); jib.lineTo(-2.6, .4); jib.lineTo(-.2, 6.4); jib.closePath();
  const boat = G.merge([G.tf(G.paint(new T.SphereGeometry(1, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), 0x4a3a36), 0, .9, 0, 0, 0, 0, 3.6, 1.2, 1.1), G.box(6.6, .1, 1.9, 0x8a7a66, 0, .86, 0), G.cyl(.06, .08, 9, 6, 0x3a2c26, 0, 5.2, 0), G.tf(G.paint(new T.ShapeGeometry(sail), 0xfaf0dc), .15, 1.6, 0), G.tf(G.paint(new T.ShapeGeometry(jib), 0xf2e2c4), 0, 1.4, 0)]);
  const boats = []; [[380, 150], [560, -330], [760, -120], [930, 420], [1100, 170], [1260, -420], [700, 540], [470, -560], [1380, 260]].forEach(k => { const x = base + k[0]; boats.push({ x: k[0], y: WATER[3] - .35, z: Zt(x) + k[1], ry: R() * 6, s: 1 + R() * .7 }); });
  const bmat = mProp.clone(); bmat.side = T.DoubleSide; grp.add(inst(boat, bmat, boats, true));
  /* 岸邊的高腳屋與礁石 */
  const huts = [], hg = []; [[130, -46], [190, 60], [250, -90], [1420, 54], [1480, -60], [1370, -110]].forEach(k => { const x = base + k[0], y = Math.max(H(x, k[1]), WATER[3]) + 3, z = Zt(x) + k[1], ry = R() * 3; huts.push({ x: k[0], y, z, ry }); hg.push(k[0] + Math.sin(ry) * 1.85, y + 1.4, z + Math.cos(ry) * 1.85); });
  grp.add(inst(protoHut(5), mProp, huts, true)); const hgl = G.glows(hg, 2.6, 1.5, .6, 4); grp.add(hgl); grp.userData.hutGlow = hgl.material;
  const rk = []; for (let k = 0; k < 240; k++) { const is = ISLE[(R() * ISLE.length) | 0], a = R() * 6.28, d = is[2] * (.3 + R() * 1.0), u = is[0] + Math.cos(a) * d, zl = is[1] + Math.sin(a) * d, h = H(base + u, zl); if (h < -6) continue; const s = .8 + R() * 3; rk.push({ x: u, y: h, z: Zt(base + u) + zl, ry: R() * 6, rx: R(), sx: s * 1.4, sy: s, sz: s * 1.2, c: C(R() < .5 ? 0x5a5468 : 0x6d6474) }); }
  grp.add(inst(protoRock, mProp, rk));
  const bd = birds(30, 0x3a3450); grp.add(bd); world.tick.push((dt, t) => { bd.position.set(800 + 300 * Math.sin(t * .027 + 1), 20 + 7 * Math.sin(t * .09), Zt(base + 800) + 70 + 120 * Math.sin(t * .019)); });
  mist(i, [{ u: 500, y: 6, z: -520, w: 1200, h: 30 }, { u: 1100, y: 5, z: 560, w: 1200, h: 26 }, { u: 800, y: 4, z: -900, w: 1500, h: 34 }, { u: 800, y: 4, z: 900, w: 1500, h: 30 }]);
})();

/* ---------- 天氣粒子：雨絲、雪、金色的塵 ---------- */
const NP = TIER === 2 ? 5200 : TIER === 1 ? 2400 : 900;
const pg = new T.InstancedBufferGeometry(); pg.setAttribute('position', new T.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); pg.setIndex([0, 1, 2, 0, 2, 3]);
{ const s = new Float32Array(NP * 4); for (let i = 0; i < NP * 4; i++) s[i] = R(); pg.setAttribute('iSeed', new T.InstancedBufferAttribute(s, 4)); pg.instanceCount = NP; }
const pmat = new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, blending: T.NormalBlending, side: T.DoubleSide,
  uniforms: { uTime: JY.SKYU.uTime, uS: JY.SKYU.uS, uVel: { value: new T.Vector3() }, uRel: { value: new T.Vector3() }, uSize: { value: new T.Vector2(.02, 1.4) }, uCol: { value: new T.Color() }, uAlpha: { value: 0 }, uFrac: { value: 1 }, uSway: { value: 0 }, uRound: { value: 0 }, uCamP: { value: new T.Vector3() } },
  vertexShader: `attribute vec4 iSeed; uniform float uTime,uS,uFrac,uSway; uniform vec3 uVel,uRel,uCamP; uniform vec2 uSize; varying vec2 vP; varying float vA;
void main(){ vec3 box=vec3(76.,46.,76.); vec3 p=iSeed.xyz*box+uVel*uTime+vec3(-uS,0.,0.); p.xz+=uSway*vec2(sin(uTime*.9+iSeed.w*40.),cos(uTime*.7+iSeed.w*31.));
  p=mod(p-uCamP+box*.5,box)-box*.5+uCamP; vec4 mv=viewMatrix*vec4(p,1.); vec2 dir=(viewMatrix*vec4(uRel,0.)).xy; float l=length(dir); dir=l>1e-4?dir/l:vec2(0.,1.);
  vec2 off=dir*position.y*uSize.y+vec2(-dir.y,dir.x)*position.x*uSize.x; mv.xy+=off*(.6+.8*iSeed.w); vP=position.xy;
  float d=-mv.z; vA=smoothstep(1.2,7.,d)*(1.-smoothstep(22.,40.,d))*step(iSeed.w,uFrac); gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform vec3 uCol; uniform float uAlpha,uRound; varying vec2 vP; varying float vA; void main(){ float sq=(1.-smoothstep(0.,.5,abs(vP.x)))*(1.-smoothstep(.2,.5,abs(vP.y))); float rd=1.-smoothstep(.12,.5,length(vP)); float a=mix(sq,rd,uRound)*vA*uAlpha; if(a<.003) discard; gl_FragColor=vec4(uCol,a); }` });
const parts = new T.Mesh(pg, pmat); parts.frustumCulled = false; parts.renderOrder = 8; JY.scene.add(parts); world.hideInMirror.push(parts);
const KIND = { rain: { vel: [-4, -40, 3], size: [.03, 1.7], col: [.66, .8, .96], a: .4, frac: 1, sway: 0, round: 0 }, snow: { vel: [-1.4, -2.3, .9], size: [.11, .11], col: [1, 1, 1], a: .9, frac: .7, sway: .6, round: 1 }, dust: { vel: [.4, .16, .3], size: [.07, .07], col: [1, .85, .6], a: .6, frac: .22, sway: .4, round: 1 } };

/* ---------- 每格更新 ---------- */
const _c = new T.Color();
world.update = (S, dt) => {
  const t = JY.state.time;
  world.biomes.forEach(g => { const base = g.userData.base; let d = base - S; d = mod(d + L / 2 + SEG / 2, L) - L / 2 - SEG / 2;   // 讓這一段落在離列車最近的那一圈
    g.position.x = d; g.visible = d < 1750 && d + SEG > -1250; });
  world.tick.forEach(f => f(dt, t));
  const b = JY.state.blend, i = b.i; JY.state.mirrorY = WATER[i];
  world.biomes.forEach((g, k) => { const w = g.userData.water; if (!w) return; w.material.uniforms.uReflOn.value = (k === i && JY.mirror.on) ? 1 : 0; w.material.uniforms.uDeep.value = pal.deep; w.material.uniforms.uRipple.value = k === 2 ? .05 : JY.PAL[k].ripple; });
  /* 發光的東西跟著天色亮起來 */
  const night = clamp((pal.win - .8) / 2.2, 0, 1), g0 = world.biomes[0].userData, g3 = world.biomes[3].userData;
  g0.coneMat.emissiveIntensity = .14 + .5 * night; g0.coneGlow.opacity = .35 + .65 * night; g0.hutGlow.opacity = .5 + .5 * night; g3.hutGlow.opacity = .35 + .65 * night; g3.lampGlow.opacity = .3 + .7 * night;
  mistMat.uniforms.uK.value = 1;
  /* 天氣 */
  const kd = pal.rain > .5 ? 'rain' : pal.snow > .5 ? 'snow' : 'dust', K = KIND[kd], wv = kd === 'rain' ? pal.rain : kd === 'snow' ? pal.snow : pal.dust, u = pmat.uniforms;
  u.uVel.value.set(K.vel[0], K.vel[1], K.vel[2]); u.uRel.value.set(K.vel[0] - (kd === 'dust' ? 0 : JY.state.v * .55), K.vel[1], K.vel[2]); u.uSize.value.set(K.size[0], K.size[1]); u.uCol.value.setRGB(K.col[0], K.col[1], K.col[2]);
  if (kd === 'dust') u.uCol.value.copy(pal.sunCol); u.uAlpha.value = K.a * sstep(.5, .95, wv); u.uFrac.value = K.frac; u.uSway.value = K.sway; u.uRound.value = K.round; u.uCamP.value.copy(JY.camera.position);
};
world.waterMeshes = () => world.biomes.map(g => g.userData.water).filter(Boolean);
})();
