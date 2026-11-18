/* 夜航・外景旅程（世界的底：地形、軌道、星光鋪軌、天氣）
 * 一圈 6.4 公里，就是夜航的一個晚上：從晨庫出車，沿路四站，天亮前回到晨庫。
 * 四站都出自夜航方案，各有一個只有這站才有的主角，分別寫在 station-*.js：
 *   燈籠渡口：河邊的皮影戲幕，列車開過去，自己的影子也上了戲
 *   十二點便利站：雨夜裡排到看不見的販賣機，一台一台跟列車打招呼
 *   回聲礦坑：嵌滿水晶的階梯礦坑，拉一聲汽笛它會回話
 *   空白站：只有鉛筆線的世界，列車開過的地方才上色
 * 全程共用夜航的設定：軌道只在天暗時從星光裡浮現。車頭前方的軌道由星光排成，車尾後面再散成光點。
 * 地形是一個連續的高度函式，交界處兩段各佔一半，換景藏在霧牆裡。
 */
(function () {
'use strict';
const JY = window.JY; if (!JY || JY.failed) return;
const T = JY.T, G = JY.G, TIER = JY.TIER, SEG = JY.SEG, L = JY.L, Zt = JY.Zt, mix = JY.mix, sstep = JY.sstep, smooth = JY.smooth, mod = JY.mod, clamp = JY.clamp, vn = JY.vn, fbm = JY.fbm, pal = JY.pal, U = JY.SKYU;
const world = JY.world = { root: new T.Group(), biomes: [], hideInMirror: [], tick: [], dry: [] }; JY.scene.add(world.root);   // dry：這一格哪幾塊屋簷底下不下雨（世界座標 x0, x1, z0, z1, 高度）
const BED = -.55, WATER = world.WATER = [-1.5, -.64, -999, -999], TL = JY.train.length;

/* ---------- 地形高度 ---------- */
const far = (z, a, b) => sstep(a, b, Math.abs(z));
/* 礦坑：一圈一圈往下的階梯。rho 是「折算後的半徑」，讓坑的輪廓不是正圓 */
const PIT = world.PIT = { u: 1170, R: 250, BW: 22, BH: 12, N: 10 };   // 大礦坑在回聲礦坑站的東邊；站自己的四層小坑照平面圖另外挖（station-mine.js）
const pitShape = (dx, dz) => { const r = Math.hypot(dx, dz) || 1e-3; return 1 + .13 * (vn(dx / r * 1.7 + 3, dz / r * 1.7 + 7) * 2 - 1); };
const pitRho = world.pitRho = (u, z) => { const dx = u - PIT.u, dz = z * 1.06; return Math.hypot(dx, dz) / pitShape(dx, dz); };
const pitDepth = world.pitDepth = rho => { const t = (PIT.R - rho) / PIT.BW; if (t <= 0) return 0; const lv = Math.min(PIT.N, Math.floor(t)), f = t - Math.floor(t); return lv * PIT.BH + (lv < PIT.N ? smooth((f - .68) / .32) * PIT.BH : 0); };
const pitSoft = rho => PIT.BH * clamp((PIT.R - rho) / PIT.BW + .5, 0, PIT.N + .6);       // 墊在階梯底下的平滑碗，永遠比階梯低
const plateau = (u, z) => -1 + 4.5 * fbm(u * .008 + 11, z * .008, 3) * sstep(8, 70, Math.abs(z)) + far(z, 430, 900) * (26 + 150 * Math.pow(fbm(u * .003 + 7, z * .003, 3), 1.5));
const hB = [
  (u, z) => { z = -z;   // 燈籠渡口照平面圖：面向列車行進方向，河在左手邊（北），夜市在右手邊（南）
    const riv = sstep(23.05, 23.85, z) * (1 - sstep(300, 372, z)) * sstep(70, 250, u) * (1 - sstep(SEG - 250, SEG - 70, u));
    const land = z < 0 ? -1 + sstep(46, 520, -z) * (22 + 46 * fbm(u * .004 + 3, z * .004, 3)) + sstep(480, 900, -z) * 70 * fbm(u * .003 + 8, z * .003, 3)
      : -1 + sstep(372, 780, z) * (26 + 80 * fbm(u * .0035 + 5, z * .0035, 3));
    return mix(land, -6.5, riv); },
  (u, z) => -1.0 + .8 * fbm(u * .02 + 2, z * .02, 3) * sstep(44, 150, Math.abs(z)) + far(z, 640, 1150) * (10 + 36 * fbm(u * .003 + 1, z * .003, 3)),
  (u, z) => plateau(u, z) - pitDepth(pitRho(u, z)),
  (u, z) => -1.0 + 6 * fbm(u * .006 + 20, z * .006, 3) * sstep(7, 64, Math.abs(z)) + far(z, 150, 640) * (12 + 62 * fbm(u * .003 + 40, z * .003, 3))
];
const hSoft = [null, null, (u, z) => plateau(u, z) - pitSoft(pitRho(u, z)), null];
const local = world.local = (x, i) => mod(x - i * SEG + L / 2, L) - L / 2;
/* 幾塊要整平的地：晨庫（路線起點）、空白站的月台 */
const PADS = [[0, 175, 260, 36, 76, -1], [3 * SEG + 800, 120, 190, 24, 60, -1], [SEG + 800, 125, 180, 100, 135, -1]];
/* 各站自己挖的地（回聲礦坑的小坑）：回傳 [權重, 高度] 或 null */
const CARVE = world.carve = [];
const nat = (x, z, soft) => { const w = JY.weights(x); let h = 0; for (let i = 0; i < 4; i++) if (w[i] > 0) h += w[i] * ((soft && hSoft[i]) || hB[i])(local(x, i), z);
  for (const p of PADS) { const d = Math.abs(mod(x - p[0] + L / 2, L) - L / 2); if (d < p[2]) h = mix(h, p[5], (1 - sstep(p[1], p[2], d)) * (1 - sstep(p[3], p[4], Math.abs(z)))); }
  for (const f of CARVE) { const r = f(x, z); if (r) h = mix(h, r[1], r[0]); } return h; };
const bedF = x => sstep(-4.2, -2.4, nat(x, 0));
const H = world.H = (x, z, soft) => { const n = nat(x, z, soft), bf = bedF(x); if (bf <= 0) return n; return mix(n, mix(BED, n, sstep(3.3, 7.8, Math.abs(z))), bf); };
/* 給鏡頭用：世界座標（列車在原點）某一點的地面或水面高度 */
world.ground = (rx, rz) => { const x = JY.state.S + rx, zl = rz - Zt(x); return Math.max(H(x, zl), WATER[JY.biomeAt(x).i]); };

/* ---------- 共用材質與零件 ---------- */
const mTerr = new T.MeshStandardMaterial({ vertexColors: true, roughness: .95, metalness: 0, envMapIntensity: .55 });
const mProp = new T.MeshStandardMaterial({ vertexColors: true, roughness: .8, metalness: 0, envMapIntensity: .6 });
const mSteel = new T.MeshStandardMaterial({ vertexColors: true, roughness: .42, metalness: .55, envMapIntensity: 1.0 });
const unitBox = new T.BoxGeometry(1, 1, 1);
const _m = new T.Matrix4(), _q = new T.Quaternion(), _p = new T.Vector3(), _s = new T.Vector3(), _e = new T.Euler(), _a = new T.Vector3(), _b = new T.Vector3(), X1 = new T.Vector3(1, 0, 0);
/* 一批相同零件：只佔一次繪製 */
function inst(geo, mat, list, shadow) { const m = new T.InstancedMesh(geo, mat, Math.max(1, list.length)); m.count = list.length; list.forEach((o, i) => { _e.set(o.rx || 0, o.ry || 0, o.rz || 0); _q.setFromEuler(_e); _m.compose(_p.set(o.x, o.y, o.z), _q, _s.set(o.sx || o.s || 1, o.sy || o.s || 1, o.sz || o.s || 1)); m.setMatrixAt(i, _m); if (o.c) m.setColorAt(i, o.c); });
  m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; m.frustumCulled = false; m.castShadow = !!shadow; return m; }
/* 兩點之間的一根樑 */
const beam = (list, x1, y1, z1, x2, y2, z2, w, h, c) => { _a.set(x1, y1, z1); _b.set(x2, y2, z2); const len = _a.distanceTo(_b); _b.sub(_a).normalize(); _q.setFromUnitVectors(X1, _b); list.push({ m: new T.Matrix4().compose(_p.set((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2), _q, _s.set(len, h, w)), c }); };
function beams(list, mat) { const m = new T.InstancedMesh(unitBox, mat, Math.max(1, list.length)); m.count = list.length; list.forEach((o, i) => { m.setMatrixAt(i, o.m); if (o.c) m.setColorAt(i, o.c); }); m.frustumCulled = false; m.castShadow = true; return m; }
/* 沿著軌道掃出一條帶狀物（路基、鋼軌、月台） */
function ribbon(base, u0, u1, step, prof, colFn) {
  const n = Math.ceil((u1 - u0) / step) + 1, k = prof.length, P = [], Cc = [], I = [], c = new T.Color();
  for (let i = 0; i < n; i++) { const u = Math.min(u1, u0 + i * step), zt = Zt(base + u); for (let j = 0; j < k; j++) { P.push(u, prof[j][1], zt + prof[j][0]); c.set(colFn ? colFn(u, j) : 0x808080); Cc.push(c.r, c.g, c.b); } }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < k; j++) { const a = i * k + j, b = i * k + (j + 1) % k, d = a + k, e = b + k; I.push(a, d, b, b, d, e); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(Cc, 3)); g.setIndex(I); const ng = g.toNonIndexed(); ng.computeVertexNormals(); return ng;
}
const rect = (z, y0, y1, w) => [[z - w / 2, y1], [z + w / 2, y1], [z + w / 2, y0], [z - w / 2, y0]];
const C = h => new T.Color(h);
const roofGeo = (w, h, d, hex) => { const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return G.paint(g, hex); };
const protoPole = dark => G.merge([G.cyl(.09, .13, 7.6, 6, dark, 0, 3.8, 0), G.box(.1, .1, 1.9, dark, 0, 7.0, 0), G.box(.1, .1, 1.3, dark, 0, 6.3, 0)].concat([-.8, 0, .8].map(z => G.cyl(.05, .05, .16, 5, 0x9fb7b0, 0, 7.12, z))));
const protoTuft = (() => { const p = []; const R = JY.rng(5); for (let i = 0; i < 6; i++) { const a = R() * 6.28, t = .25 + R() * .3, h = .8 + R() * .9; const g = new T.ConeGeometry(.035, h, 3); G.tf(g, Math.cos(a) * .12 + Math.sin(a) * t * h * .5, h * .5 * Math.cos(t), Math.sin(a) * .12, Math.sin(a) * t, 0, -Math.cos(a) * t); p.push(G.paint(g, 0xffffff)); } return G.merge(p); })();
const protoRock = G.paint(new T.IcosahedronGeometry(1, 1), 0xffffff);
const protoLamp = G.merge([G.cyl(.05, .07, 4.4, 6, 0x1c1f26, 0, 2.2, 0), G.box(.06, .06, .8, 0x1c1f26, 0, 4.35, .35), G.cyl(.16, .1, .28, 8, 0x1c1f26, 0, 4.22, .7)]);
const R = JY.rng(2026);

/* ---------- 每一段的容器 ---------- */
for (let i = 0; i < 4; i++) { const g = new T.Group(); g.userData = { base: i * SEG, i }; world.root.add(g); world.biomes.push(g); }

/* ---------- 地形網格 ---------- */
const ROWS = [0, 2.2, 3.4, 5, 7.9, 12, 18, 26, 38, 54, 76, 105, 145, 200, 270, 360, 470, 600, 760, 950, 1200];
const ROWS_G = [0, 2.2, 3.4, 5, 7.9, 12, 16, 20, 23, 23.9, 25, 31, 38, 48, 62, 78, 96, 116, 138, 162, 188, 216, 246, 280, 300, 322, 346, 372, 410, 470, 540, 620, 720, 840, 1000, 1200];
const TC = { quay: C(0x8a8274), street: C(0x7f8c66), town: C(0x707c5c), riverbed: C(0x2e4446), bank: C(0x6a8058),   // 燈籠渡口：用白天的真顏色，夜裡交給燈光去暗
  mud: C(0x14181d), turf: C(0x1b2a22), gravel: C(0x23272e),
  dust: C(0x2b2138), crag: C(0x181124), cut: C(0x241a31),
  meadow: C(0xa3c487), field: C(0xdfca90), heath: C(0x9db8ae), path: C(0xd9ceb6), wood: C(0x86ad7c) };
function terrColor(i, u, z, h, slope, out) {
  const az = Math.abs(z);
  if (i === 0) { z = -z; if (z < 0) out.copy(TC.street).lerp(TC.town, sstep(46, 180, -z)); else out.copy(h < -1.6 ? TC.riverbed : TC.street).lerp(TC.bank, sstep(360, 420, z)); out.lerp(TC.quay, 1 - sstep(5, 12, az)); }
  else if (i === 1) out.copy(TC.mud).lerp(TC.turf, sstep(-.72, -.5, h)).lerp(TC.gravel, 1 - sstep(4, 9, az));
  else if (i === 2) out.copy(TC.dust).lerp(TC.crag, sstep(.4, 1.1, slope)).lerp(TC.cut, 1 - sstep(4, 10, az));
  else { const f = vn(u * .011 + 3, z * .011 + 1), s = vn(u * .05, z * .05); out.copy(TC.meadow).lerp(TC.field, sstep(.52, .58, f)).lerp(TC.wood, sstep(.3, .22, f) * .6).lerp(TC.heath, far(z, 170, 520)).lerp(TC.path, 1 - sstep(4, 9, az)); out.multiplyScalar(.94 + .12 * s); }
  return out;
}
function buildTerrain(i) {
  const base = i * SEG, rows = (i === 0 || i === 2) ? ROWS_G : ROWS, zs = rows.slice(1).reverse().map(v => -v).concat(rows), nz = zs.length, step = 8, nx = SEG / step + 1;
  const P = new Float32Array(nx * nz * 3), Cc = new Float32Array(nx * nz * 3), I = [], c = new T.Color(), c2 = new T.Color();
  for (let a = 0; a < nx; a++) { const u = a * step, x = base + u, zt = Zt(x), w = JY.weights(x);
    for (let b = 0; b < nz; b++) { const z = zs[b], h = H(x, z, true), k = (a * nz + b) * 3; P[k] = u; P[k + 1] = h; P[k + 2] = zt + z;
      const d = Math.max(1.5, Math.abs(z) * .04), slope = Math.hypot(H(x + d, z, true) - h, H(x, z + d, true) - h) / d;
      c.setRGB(0, 0, 0); for (let j = 0; j < 4; j++) if (w[j] > 0) { terrColor(j, local(x, j), z, h, slope, c2); c.r += c2.r * w[j]; c.g += c2.g * w[j]; c.b += c2.b * w[j]; }
      const v = .9 + .2 * vn(u * .11 + i * 9, z * .11); Cc[k] = c.r * v; Cc[k + 1] = c.g * v; Cc[k + 2] = c.b * v; } }
  for (let a = 0; a < nx - 1; a++) for (let b = 0; b < nz - 1; b++) { const p = a * nz + b; I.push(p, p + 1, p + nz, p + 1, p + nz + 1, p + nz); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('color', new T.BufferAttribute(Cc, 3)); g.setIndex(I); g.computeVertexNormals();
  const m = new T.Mesh(g, mTerr); m.receiveShadow = true; m.frustumCulled = false; return m;
}

/* ---------- 星光鋪軌 ----------
 * 車頭前方：鋼軌還只是兩條光，越遠越碎成一顆一顆的星；枕木在車頭前幾十公尺才長出來，道碴一粒一粒補上。
 * 車尾後方：倒過來，軌道散回光點。做法是在材質裡用「離列車多遠」決定亮度、大小與要不要畫。 */
const STAR = world.STAR = { uTL: { value: TL }, uS: U.uS, uTime: U.uTime, uStarK: { value: 1 }, uDepot: { value: 0 } };   // uDepot：晨庫現在在列車前方幾公尺。庫裡的軌道是真的鋼軌，出了庫門才是星光
const SV = {
  rail: '', bed: '',
  tie: `float rn_=fract(sin(floor((o_.x+uS)*1.351+.5)*12.9898)*43758.5453); transformed*=mix(1.,max((1.-smoothstep(9.,58.,o_.x+rn_*22.))*smoothstep(-uTL-66.,-uTL-8.,o_.x-rn_*22.),.001),smoothstep(150.,186.,abs(o_.x-uDepot)));`
};
const SD = {
  rail: `float dp_=smoothstep(150.,186.,abs(vTX-uDepot)); float lk_=dp_*max(smoothstep(4.,46.,vTX),1.-smoothstep(-uTL-60.,-uTL-4.,vTX)); float fo_=dp_*max(smoothstep(150.,340.,vTX),1.-smoothstep(-uTL-250.,-uTL-70.,vTX)); if(sh1(floor((vTX+uS)*2.2))<fo_) discard;`,
  tie: `float lk_=smoothstep(150.,186.,abs(vTX-uDepot))*max(smoothstep(6.,34.,vTX),1.-smoothstep(-uTL-40.,-uTL-6.,vTX));`,
  bed: `float n_=sh1(floor((vTX+uS)*3.)*1.7+floor(vTW.z*3.)*5.3+floor(vTW.y*7.)*2.9); float th_=smoothstep(150.,186.,abs(vTX-uDepot))*max(smoothstep(12.,80.,vTX+n_*26.),1.-smoothstep(-uTL-90.,-uTL-14.,vTX-n_*26.)); if(sh1(n_*91.7+3.1)<th_) discard; float lk_=th_*(1.-th_)*2.6;`
};
const SE = {
  rail: `totalEmissiveRadiance+=vec3(.6,.76,1.)*lk_*uStarK*(.35+.9*sh1(floor((vTX+uS)*3.)+floor(uTime*6.)*.37));`,
  tie: `totalEmissiveRadiance+=vec3(.4,.56,1.)*lk_*uStarK*.42;`,
  bed: `totalEmissiveRadiance+=vec3(.42,.56,.95)*lk_*uStarK;`
};
function starPatch(mat, mode) {
  mat.onBeforeCompile = sh => { Object.assign(sh.uniforms, STAR);
    sh.vertexShader = 'uniform float uTL,uS,uDepot; varying float vTX; varying vec3 vTW;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
{ vec4 o_=vec4(0.,0.,0.,1.);
#ifdef USE_INSTANCING
  o_=instanceMatrix*o_;
#endif
  o_=modelMatrix*o_; ${SV[mode]}
  vec4 w_=vec4(transformed,1.);
#ifdef USE_INSTANCING
  w_=instanceMatrix*w_;
#endif
  w_=modelMatrix*w_; vTX=w_.x; vTW=w_.xyz; }`);
    sh.fragmentShader = 'uniform float uTL,uS,uTime,uStarK,uDepot; varying float vTX; varying vec3 vTW;\nfloat sh1(float x){ return fract(sin(x*12.9898)*43758.5453); }\n' + sh.fragmentShader
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n' + SD[mode])
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + SE[mode]); };
  mat.customProgramCacheKey = () => 'star-' + mode; return mat;
}
const mRail = starPatch(new T.MeshStandardMaterial({ color: 0xc4c8d4, roughness: .2, metalness: 1, envMapIntensity: 1.6 }), 'rail');
const mTie = starPatch(new T.MeshStandardMaterial({ vertexColors: true, roughness: .8, metalness: 0, envMapIntensity: .6 }), 'tie');
const mBed = starPatch(new T.MeshStandardMaterial({ vertexColors: true, roughness: .9, metalness: 0, envMapIntensity: .5 }), 'bed');
/* 鋼軌上的那一層光：細細的鋼軌遠看會斷，另外鋪一條柔光帶 */
const mRailGlow = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, uniforms: STAR,
  vertexShader: `attribute vec3 color; varying float vE,vTX; void main(){ vE=color.r; vec4 w=modelMatrix*vec4(position,1.); vTX=w.x; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `uniform float uTL,uS,uTime,uStarK,uDepot; varying float vE,vTX; float sh1(float x){ return fract(sin(x*12.9898)*43758.5453); }
void main(){ float lk=smoothstep(150.,186.,abs(vTX-uDepot))*max(smoothstep(4.,46.,vTX),1.-smoothstep(-uTL-60.,-uTL-4.,vTX)); float fo=1.-max(smoothstep(120.,330.,vTX),1.-smoothstep(-uTL-240.,-uTL-60.,vTX));
  float q=(vTX+uS)*1.9, c=floor(q), r=sh1(c), fx=fract(q)-.5-(sh1(c+7.)-.5)*.5; float tw=.35+.65*sh1(c*1.7+floor(uTime*(3.+r*5.))*.31);
  float star=exp(-fx*fx*46.)*step(.3,r)*tw; float core=pow(vE,6.), halo=vE*vE*.22;
  float a=(core*(.28+1.5*star)+halo*star)*lk*fo*uStarK; gl_FragColor=vec4(vec3(.5,.7,1.)*a,1.); }` });
/* 軌道：道碴（只鋪在有地面的地方）、枕木、鋼軌。回傳懸空的區段 */
const BAL = [C(0x4a4f5a), C(0x2a2e36), C(0x2c2438), C(0xcfc7b4)], TIE = [C(0x3a2c26), C(0x1e1c20), C(0x2a2030), C(0x6a5a4a)];
function buildTrack(i) {
  const base = i * SEG, grp = world.biomes[i], spans = []; let open = null;
  for (let u = 0; u <= SEG; u += 4) { const b = bedF(base + u) < .5; if (b && open == null) open = u; if (!b && open != null) { spans.push([open, u]); open = null; } } if (open != null) spans.push([open, SEG]);
  const wcol = (tab, u) => { const w = JY.weights(base + u), c = new T.Color(0, 0, 0); for (let j = 0; j < 4; j++) if (w[j] > 0) { c.r += tab[j].r * w[j]; c.g += tab[j].g * w[j]; c.b += tab[j].b * w[j]; } return c; };
  const solid = []; let s0 = 0; spans.forEach(sp => { if (sp[0] > s0) solid.push([s0, sp[0]]); s0 = sp[1]; }); if (s0 < SEG) solid.push([s0, SEG]);
  solid.forEach(sg => { const m = new T.Mesh(ribbon(base, sg[0], sg[1], 4, [[-3.4, BED - .08], [-2.5, -.16], [2.5, -.16], [3.4, BED - .08], [3.4, BED - 1.2], [-3.4, BED - 1.2]], u => wcol(BAL, u).multiplyScalar(.85 + .3 * vn(u * .7, i * 3.3))), mBed); m.receiveShadow = true; m.frustumCulled = false; grp.add(m); });
  const rm = new T.Mesh(G.merge([ribbon(base, 0, SEG, 3, rect(-.75, -.15, 0, .075)), ribbon(base, 0, SEG, 3, rect(.75, -.15, 0, .075))]), mRail); rm.frustumCulled = false; grp.add(rm);
  const gp = [[-.3, .03], [0, .03], [.3, .03]], gc = (u, j) => j === 1 ? 0xffffff : 0x000000;
  const gm = new T.Mesh(G.merge([-.75, .75].map(z => ribbon(base, 0, SEG, 3, gp.map(p => [p[0] + z, p[1]]), gc))), mRailGlow); gm.frustumCulled = false; gm.renderOrder = 4; grp.add(gm);
  const sl = []; for (let u = 0; u < SEG; u += .74) { const zt = Zt(base + u); sl.push({ x: u, y: -.2, z: zt, ry: -Math.atan(JY.dZt(base + u)), sx: .24, sy: .13, sz: 2.5, c: wcol(TIE, u) }); }
  grp.add(inst(unitBox, mTie, sl));
  return spans;
}
/* 星塵：車頭前方從四周落下來、收攏成兩條軌道；車尾後方從軌道上升起、散開 */
const NM = TIER === 2 ? 1700 : TIER === 1 ? 900 : 380;
{ const g = new T.BufferGeometry(), sd = new Float32Array(NM * 4); for (let i = 0; i < NM * 4; i++) sd[i] = R(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(NM * 3), 3)); g.setAttribute('aSeed', new T.BufferAttribute(sd, 4));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, uniforms: Object.assign({ uPx: { value: 1 } }, STAR),
    vertexShader: JY.ZT_GLSL + `attribute vec4 aSeed; uniform float uS,uTime,uTL,uPx; varying float vA;
void main(){ float side=aSeed.w<.5?-1.:1.; vec3 p; float a;
  if(fract(aSeed.w*7.31)<.7){ float xw=mod(aSeed.x*330.-uS,330.); float c=1.-smoothstep(6.,300.,xw); float k=pow(1.-c,1.5);
    float ang=aSeed.y*6.283+uTime*.25+xw*.02; float rad=(8.+46.*aSeed.z)*k;
    p=vec3(xw,.06+(2.+44.*aSeed.z)*k+sin(uTime*1.3+aSeed.y*30.)*.25*k,Zt(uS+xw)+side*.75+cos(ang)*rad);
    a=smoothstep(330.,250.,xw)*smoothstep(0.,6.,xw)*(.35+.65*c); }
  else { float d=mod(aSeed.x*300.+uS,300.); float k=d/300.; float ang=aSeed.y*6.283+uTime*.2;
    p=vec3(-uTL-2.-d,.06+(1.+34.*aSeed.z)*pow(k,1.25),Zt(uS-uTL-2.-d)+side*.75+cos(ang)*(4.+30.*aSeed.z)*k);
    a=(1.-k)*(1.-k)*smoothstep(0.,.03,k); }
  vec4 mv=viewMatrix*vec4(p,1.); float tw=.55+.45*sin(uTime*(2.+aSeed.z*5.)+aSeed.y*40.);
  vA=a*tw; gl_PointSize=clamp(uPx*(.5+aSeed.z)*150./max(-mv.z,1.),1.,uPx*22.); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform float uStarK; varying float vA; void main(){ vec2 q=gl_PointCoord-.5; float d=length(q)*2.; float s=exp(-d*d*7.)+.35*exp(-d*2.5); float a=s*vA*uStarK; if(a<.004) discard; gl_FragColor=vec4(vec3(.62,.78,1.)*a*1.6,1.); }` });
  const pts = new T.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 6; JY.scene.add(pts); world.motes = pts; world.hideInMirror.push(pts); }

/* ---------- 給各站用的小零件 ---------- */
/* 鳥群：小小的翅膀在著色器裡拍 */
function birds(n, color) {
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, -1, 0, .25, -.35, 0, -.25, 0, 0, 0, 1, 0, .25, .35, 0, -.25], 3)); const o = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { o[i * 4] = (R() - .5) * 90; o[i * 4 + 1] = (R() - .5) * 16; o[i * 4 + 2] = (R() - .5) * 60; o[i * 4 + 3] = R() * 6.28; }
  g.setAttribute('iOff', new T.InstancedBufferAttribute(o, 4)); g.instanceCount = n;
  const m = new T.ShaderMaterial({ side: T.DoubleSide, fog: false, uniforms: { uTime: U.uTime, uCol: { value: C(color) }, uFogCol: U.uFogCol, uFogDen: U.uFogDen },
    vertexShader: `attribute vec4 iOff; uniform float uTime,uFogDen; varying float vF; void main(){ vec3 p=position*1.1; float t=uTime*(5.+fract(iOff.w)*3.)+iOff.w; p.y+=abs(p.x)*sin(t)*.7; p.xz=p.zx*vec2(1.,-1.);
  vec3 o=iOff.xyz+vec3(sin(uTime*.31+iOff.w)*6.,sin(uTime*.5+iOff.w*2.)*2.,cos(uTime*.27+iOff.w)*5.); vec4 mv=modelViewMatrix*vec4(p+o,1.); float d=length(mv.xyz); vF=1.-exp(-d*d*uFogDen*uFogDen); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 uCol,uFogCol; varying float vF; void main(){ gl_FragColor=vec4(mix(uCol,uFogCol,vF),1.); }` });
  const mesh = new T.Mesh(g, m); mesh.frustumCulled = false; return mesh;
}
/* 霧帶：一層一層把遠近隔開 */
const mistMat = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, fog: false, uniforms: { uFogCol: U.uFogCol, uTime: U.uTime, uK: { value: 1 } },
  vertexShader: `varying vec2 vUv; varying vec3 vW; void main(){ vUv=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `precision highp float; uniform vec3 uFogCol; uniform float uTime,uK; varying vec2 vUv; varying vec3 vW;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){ float n=vn(vUv*vec2(9.,1.6)+vec2(uTime*.01,0.))*.6+vn(vUv*vec2(23.,3.)-vec2(uTime*.016,0.))*.4; float a=smoothstep(.3,.75,n)*smoothstep(0.,.35,vUv.y)*(1.-smoothstep(.45,1.,vUv.y))*smoothstep(0.,.08,vUv.x)*(1.-smoothstep(.92,1.,vUv.x));
  float d=length(cameraPosition-vW); a*=smoothstep(20.,90.,d)*uK; gl_FragColor=vec4(uFogCol*1.06,a*.5); }` });
function mist(i, list) { list.forEach(o => { const m = new T.Mesh(new T.PlaneGeometry(o.w, o.h), mistMat); m.position.set(o.u, o.y, Zt(i * SEG + o.u) + o.z); m.frustumCulled = false; m.renderOrder = 3; world.biomes[i].add(m); world.hideInMirror.push(m); }); }
/* 電線桿與電線 */
function buildPoles(i, u0, u1, zl, dark, wire) {
  const base = i * SEG, grp = world.biomes[i], list = [], W = [];
  for (let u = u0; u <= u1; u += 48) { const zt = Zt(base + u) + zl; list.push({ x: u, y: H(base + u, zl), z: zt, ry: -Math.atan(JY.dZt(base + u)) }); }
  grp.add(inst(protoPole(dark), mProp, list));
  for (let k = 0; k < list.length - 1; k++) { const a = list[k], b = list[k + 1]; [-.8, 0, .8].forEach(dz => { for (let s = 0; s < 8; s++) { const t0 = s / 8, t1 = (s + 1) / 8, sag = t => -1.1 * 4 * t * (1 - t);
    W.push(mix(a.x, b.x, t0), mix(a.y, b.y, t0) + 7.15 + sag(t0), mix(a.z, b.z, t0) + dz, mix(a.x, b.x, t1), mix(a.y, b.y, t1) + 7.15 + sag(t1), mix(a.z, b.z, t1) + dz); } }); }
  const wg = new T.BufferGeometry(); wg.setAttribute('position', new T.Float32BufferAttribute(W, 3)); const wl = new T.LineSegments(wg, new T.LineBasicMaterial({ color: wire, transparent: true, opacity: .8 })); wl.frustumCulled = false; grp.add(wl);
}
/* 一盞可以借用的點光：哪一站是現在這一站，就拿去當自己的主燈（皮影戲的大燈、便利店的日光燈、回聲的金光） */
world.lamp = new T.PointLight(0xffffff, 0, 190, 1.6); JY.scene.add(world.lamp);
[world.lamp, JY.hemi, JY.sun, JY.trainMats.spot].forEach(l => l.layers.enable(1));     // 第 1 層是「只拍列車」的那一層（皮影幕要用），燈也要跟過去
world.kit = { inst, beam, beams, ribbon, rect, roofGeo, birds, mist, buildPoles, buildTerrain, buildTrack, mTerr, mProp, mSteel, unitBox, protoTuft, protoRock, protoLamp, C, R, BED, far, bedF, TL };

/* ---------- 天氣粒子：雨絲，或是飄在空中的光點（渡口的螢火、礦坑的晶塵） ---------- */
const NP = TIER === 2 ? 5200 : TIER === 1 ? 2400 : 900;
const pg = new T.InstancedBufferGeometry(); pg.setAttribute('position', new T.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); pg.setIndex([0, 1, 2, 0, 2, 3]);
{ const s = new Float32Array(NP * 4); for (let i = 0; i < NP * 4; i++) s[i] = R(); pg.setAttribute('iSeed', new T.InstancedBufferAttribute(s, 4)); pg.instanceCount = NP; }
const pmat = new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, blending: T.NormalBlending, side: T.DoubleSide,
  uniforms: { uTime: U.uTime, uS: U.uS, uVel: { value: new T.Vector3() }, uRel: { value: new T.Vector3() }, uSize: { value: new T.Vector2(.02, 1.4) }, uCol: { value: new T.Color() }, uAlpha: { value: 0 }, uFrac: { value: 1 }, uSway: { value: 0 }, uRound: { value: 0 }, uCamP: { value: new T.Vector3() }, uDry: { value: [new T.Vector4(1, 0, 1, 0), new T.Vector4(1, 0, 1, 0), new T.Vector4(1, 0, 1, 0), new T.Vector4(1, 0, 1, 0)] }, uDryY: { value: new T.Vector4(-1e5, -1e5, -1e5, -1e5) } },
  vertexShader: `attribute vec4 iSeed; uniform float uTime,uS,uFrac,uSway; uniform vec3 uVel,uRel,uCamP; uniform vec2 uSize; uniform vec4 uDry[4]; uniform vec4 uDryY; varying vec2 vP; varying float vA;
void main(){ vec3 box=vec3(76.,46.,76.); vec3 p=iSeed.xyz*box+uVel*uTime+vec3(-uS,0.,0.); p.xz+=uSway*vec2(sin(uTime*.9+iSeed.w*40.),cos(uTime*.7+iSeed.w*31.));
  p=mod(p-uCamP+box*.5,box)-box*.5+uCamP; vec4 mv=viewMatrix*vec4(p,1.); vec2 dir=(viewMatrix*vec4(uRel,0.)).xy; float l=length(dir); dir=l>1e-4?dir/l:vec2(0.,1.);
  vec2 off=dir*position.y*uSize.y+vec2(-dir.y,dir.x)*position.x*uSize.x; mv.xy+=off*(.6+.8*iSeed.w); vP=position.xy;
  float d=-mv.z; vA=smoothstep(1.2,7.,d)*(1.-smoothstep(22.,40.,d))*step(iSeed.w,uFrac)*(.6+.4*sin(uTime*(1.+iSeed.w*3.)+iSeed.x*50.)*uSway);
  for(int i=0;i<4;i++){ vec4 b=uDry[i]; vA*=1.-step(b.x,p.x)*step(p.x,b.y)*step(b.z,p.z)*step(p.z,b.w)*step(p.y,uDryY[i]); }   /* 屋簷底下不下雨 */
  gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform vec3 uCol; uniform float uAlpha,uRound; varying vec2 vP; varying float vA; void main(){ float sq=(1.-smoothstep(0.,.5,abs(vP.x)))*(1.-smoothstep(.2,.5,abs(vP.y))); float rd=1.-smoothstep(.12,.5,length(vP)); float a=mix(sq,rd,uRound)*vA*uAlpha; if(a<.003) discard; gl_FragColor=vec4(uCol,a); }` });
const parts = new T.Mesh(pg, pmat); parts.frustumCulled = false; parts.renderOrder = 8; JY.scene.add(parts); world.hideInMirror.push(parts);
const KIND = { rain: { vel: [-4, -40, 3], size: [.03, 1.7], a: .4, frac: 1, sway: 0, round: 0 }, dust: { vel: [.4, .16, .3], size: [.08, .08], a: .75, frac: .2, sway: .5, round: 1 } };
const RAINC = new T.Color().setRGB(.66, .8, .96);

/* ---------- 每格更新 ---------- */
world.update = (S, dt) => {
  const t = JY.state.time;
  world.biomes.forEach(g => { const base = g.userData.base; let d = base - S; d = mod(d + L / 2 + SEG / 2, L) - L / 2 - SEG / 2;   // 讓這一段落在離列車最近的那一圈
    g.position.x = d; g.visible = d < 1750 && d + SEG > -1250; });
  world.dry.length = 0; world.lamp.intensity = 0; STAR.uDepot.value = mod(-S + L / 2, L) - L / 2;
  world.tick.forEach(f => f(dt, t));
  const i = JY.state.blend.i; JY.state.mirrorY = WATER[i]; JY.state.mirrorOn = WATER[i] > -100;
  world.biomes.forEach((g, k) => { const w = g.userData.water; if (!w) return; w.material.uniforms.uReflOn.value = (k === i && JY.mirror.on) ? 1 : 0; w.material.uniforms.uDeep.value = JY.PAL[k].deep; w.material.uniforms.uRipple.value = JY.PAL[k].ripple; });
  STAR.uStarK.value = pal.motes; world.motes.material.uniforms.uPx.value = JY.renderer.getPixelRatio() * (innerHeight / 720);
  mistMat.uniforms.uK.value = 1;
  const kd = pal.rain > .5 ? 'rain' : 'dust', K = KIND[kd], wv = kd === 'rain' ? pal.rain : pal.dust, u = pmat.uniforms;
  u.uVel.value.set(K.vel[0], K.vel[1], K.vel[2]); u.uRel.value.set(K.vel[0] - (kd === 'dust' ? 0 : JY.state.v * .55), K.vel[1], K.vel[2]); u.uSize.value.set(K.size[0], K.size[1]);
  u.uCol.value.copy(kd === 'rain' ? RAINC : pal.dustCol); u.uAlpha.value = K.a * sstep(.25, .6, wv); u.uFrac.value = K.frac; u.uSway.value = K.sway; u.uRound.value = K.round; u.uCamP.value.copy(JY.camera.position);
  for (let k = 0; k < 4; k++) { const b = world.dry[k]; if (b) { u.uDry.value[k].set(b[0], b[1], b[2], b[3]); u.uDryY.value.setComponent(k, b[4]); } else { u.uDry.value[k].set(1, 0, 1, 0); u.uDryY.value.setComponent(k, -1e5); } }
};
world.waterMeshes = () => world.biomes.map(g => g.userData.water).filter(Boolean);
})();
