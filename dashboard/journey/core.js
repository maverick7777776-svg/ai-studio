/* 夜航・外景旅程（核心）
 * 畫質分級、路線與色彩腳本、天空、水面與倒影、後製。
 * 引擎：three.js r160（MIT，dashboard/vendor/three.min.js）。所有畫面都在瀏覽器裡用程式與著色器算出，沒有外部素材。
 * 座標：x 沿著軌道（列車往 +x 開），y 向上，z 是橫向（+z 在行進方向右手邊），單位公尺。
 * 列車永遠在原點附近，世界往 -x 流動；S 是車頭在路線上的里程（0 到 L，一圈接回起點）。
 */
(function () {
'use strict';
const T = THREE;
const Q = new URLSearchParams(location.search);
const JY = window.JY = { T, Q };

/* ---------- 小工具 ---------- */
const clamp = JY.clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const mix = JY.mix = (a, b, t) => a + (b - a) * t;
const smooth = JY.smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const sstep = JY.sstep = (a, b, x) => smooth((x - a) / (b - a));
const mod = JY.mod = (x, m) => ((x % m) + m) % m;
JY.rng = seed => { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
function hsh(i, j) { let n = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; }
const vn = JY.vn = (x, z) => { const i = Math.floor(x), j = Math.floor(z); let fx = x - i, fz = z - j; fx = fx * fx * (3 - 2 * fx); fz = fz * fz * (3 - 2 * fz);
  return mix(mix(hsh(i, j), hsh(i + 1, j), fx), mix(hsh(i, j + 1), hsh(i + 1, j + 1), fx), fz); };
JY.fbm = (x, z, o) => { let a = .5, s = 0; for (let k = 0; k < (o || 4); k++) { s += a * vn(x, z); x = x * 2.03 + 17.1; z = z * 2.03 + 9.2; a *= .5; } return s; };

/* ---------- 畫質分級 ---------- */
const PHONE = ((('ontouchstart' in window) || navigator.maxTouchPoints > 0) && Math.min(innerWidth, innerHeight) < 820) || Math.min(innerWidth, innerHeight) < 500;
const TIER = JY.TIER = Q.has('low') ? 0 : Q.has('hi') ? 2 : PHONE ? 1 : 2;
JY.PHONE = PHONE;
JY.SHOT = Q.has('shot');            // 截圖模式：不自己跑動畫，由外部呼叫 JY.step()

const canvas = document.getElementById('view');
let renderer;
try { renderer = new T.WebGLRenderer({ canvas, antialias: TIER === 0, powerPreference: 'high-performance', alpha: false }); }
catch (e) { JY.failed = true; const f = document.getElementById('fail'); if (f) f.style.display = 'grid'; return; }
JY.renderer = renderer;
renderer.shadowMap.enabled = TIER > 0; renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.toneMapping = T.NoToneMapping;       // 色調映射在後製最後一步自己做
renderer.localClippingEnabled = false;
const scene = JY.scene = new T.Scene();
const camera = JY.camera = new T.PerspectiveCamera(35, 1, 0.3, 6000);

/* ---------- 路線 ---------- */
const SEG = JY.SEG = 1600, L = JY.L = SEG * 4;
JY.BIOMES = [
  { id: 'ferry', name: '燈籠渡口', clock: '19:20', line: '皮影戲開演了。今晚幕上多一個角色，是我們自己的影子。' },
  { id: 'midnight', name: '十二點便利站', clock: '00:00', line: '這裡永遠是十二點。販賣機一台一台跟你打招呼。' },
  { id: 'mine', name: '回聲礦坑', clock: '02:40', line: '每顆水晶都封著一段聲音。拉一聲汽笛，聽礦坑怎麼回答。' },
  { id: 'blank', name: '空白站', clock: '04:50', line: '還沒畫完的地方，開過去才有顏色。天亮前回晨庫。' }
];
const K = Math.PI * 2 / L;
const zRaw = x => 70 * Math.sin(K * 2 * x + .6) + 26 * Math.sin(K * 5 * x + 2.1) + 10 * Math.sin(K * 11 * x + 4.0);
/* 每一站的主景前後把彎道拉直（主景都放在各段的第 800 公尺） */
const CEN = JY.CEN = [800, 2400, 4000, 5600], ZC = CEN.map(zRaw);
/* 晨庫（路線起點，車棚到月台、轉車盤一帶）也拉直 */
const DEP = JY.DEP = 130, ZD = zRaw(DEP);
const Zt = JY.Zt = x => { x = mod(x, L); const i = Math.min(3, Math.floor(x / SEG)), m = 1 - sstep(190, 420, Math.abs(x - CEN[i])), md = 1 - sstep(170, 380, Math.abs(mod(x - DEP + L / 2, L) - L / 2)); return mix(mix(zRaw(x), ZC[i], m), ZD, md); };
JY.dZt = x => (Zt(x + .5) - Zt(x - .5));
/* 同一條軌道線，給著色器用 */
JY.ZT_GLSL = `
float zRaw(float x){ return 70.*sin(${(K * 2).toFixed(8)}*x+.6)+26.*sin(${(K * 5).toFixed(8)}*x+2.1)+10.*sin(${(K * 11).toFixed(8)}*x+4.); }
float Zt(float x){ x=mod(x,${L}.); float i=min(3.,floor(x/${SEG}.)); float c=800.+${SEG}.*i; float m=1.-smoothstep(190.,420.,abs(x-c)); float md=1.-smoothstep(170.,380.,abs(mod(x-${DEP}.+${L / 2}.,${L}.)-${L / 2}.)); return mix(mix(zRaw(x),zRaw(c),m),zRaw(${DEP}.),md); }
`;
/* 目前位置落在哪一段、和鄰段混多少 */
const BLEND = 230;
JY.biomeAt = x => { x = mod(x, L); const f = x / SEG, i = Math.floor(f), u = (f - i) * SEG; let j = i, k = 0;
  if (u < BLEND) { j = (i + 3) % 4; k = .5 * smooth(1 - u / BLEND); } else if (u > SEG - BLEND) { j = (i + 1) % 4; k = .5 * smooth((u - (SEG - BLEND)) / BLEND); }
  return { i, j, k, u }; };
/* 四段的權重（地形混合用，交界處各佔一半） */
JY.weights = x => { const b = JY.biomeAt(x), w = [0, 0, 0, 0]; w[b.i] += 1 - b.k; w[b.j] += b.k; return w; };

/* ---------- 色彩腳本：每一段一組光與色 ---------- */
const C = h => new T.Color(h), V = (x, y, z) => new T.Vector3(x, y, z).normalize();
const PAL = JY.PAL = [
  { // 燈籠渡口：墨青的夜，暖色只留給燈與皮影幕
    zen: C(0x070d1c), mid: C(0x10223a), hor: C(0x2a4a5c), sunDir: V(-.35, .42, -.84), sunCol: C(0x9fb8d8), sunDisc: 0, glow: 0,
    cloudLit: C(0x4a6684), cloudShade: C(0x0a1424), cover: .5, stars: .5, aurora: 0, moon: 0, moonDir: V(-.7, .1, .6), mtn: .05, mtnCol: C(0x08131e),
    fog: C(0x14283a), fogDen: .0012, hemiSky: C(0x45688a), hemiGnd: C(0x161a26), hemiInt: .8, key: C(0x86a4cc), keyInt: .75,
    deep: C(0x040c14), ripple: .3, exposure: 1.15, shadowTint: C(0x04141e), highTint: C(0xffc488), win: 2.8, head: .9, rain: 0, snow: 0, dust: .5, dustCol: C(0xffb060), smokeLit: C(0x8e98ac), smokeShade: C(0x182230), paint: .16, sketch: 0, motes: 1
  },
  { // 十二點便利站：石板灰的雨夜，日光燈的薄荷白，加上販賣機的糖果色
    zen: C(0x05060c), mid: C(0x0b0e18), hor: C(0x1b2230), sunDir: V(.25, .5, -.6), sunCol: C(0x8098b0), sunDisc: 0, glow: 0,
    cloudLit: C(0x262e3c), cloudShade: C(0x06080e), cover: .95, stars: 0, aurora: 0, moon: 0, moonDir: V(-.7, .1, .6), mtn: .015, mtnCol: C(0x080a10),
    fog: C(0x101821), fogDen: .0021, hemiSky: C(0x42505e), hemiGnd: C(0x10141a), hemiInt: .8, key: C(0x8098b0), keyInt: .5,
    deep: C(0x05070b), ripple: .5, exposure: 1.2, shadowTint: C(0x04101a), highTint: C(0xd6fff0), win: 3.0, head: 1, rain: 1, snow: 0, dust: 0, dustCol: C(0xffffff), smokeLit: C(0x74828e), smokeShade: C(0x141a22), paint: .2, sketch: 0, motes: 1
  },
  { // 回聲礦坑：梅子黑的岩壁，紫水晶，回聲是金色的
    zen: C(0x05030f), mid: C(0x140c2c), hor: C(0x34224e), sunDir: V(-.4, .55, -.73), sunCol: C(0xc9c2ff), sunDisc: 0, glow: 0,
    cloudLit: C(0x3a2c5a), cloudShade: C(0x0c0818), cover: .1, stars: 1, aurora: 0, moon: 0, moonDir: V(-.7, .1, .6), mtn: .06, mtnCol: C(0x120a22),
    fog: C(0x1a1230), fogDen: .00075, hemiSky: C(0x5a4a92), hemiGnd: C(0x140c20), hemiInt: .75, key: C(0xb0a8ff), keyInt: .8,
    deep: C(0x0a0618), ripple: .2, exposure: 1.25, shadowTint: C(0x10062a), highTint: C(0xffe0a0), win: 3.0, head: 1, rain: 0, snow: 0, dust: .6, dustCol: C(0xcdb8ff), smokeLit: C(0xa49ad0), smokeShade: C(0x1c1438), paint: .3, sketch: 0, motes: 1
  },
  { // 空白站（夜裡）：深藍的紙、白色的粉筆線，顏色只跟著列車來
    zen: C(0x0a1020), mid: C(0x141e36), hor: C(0x283450), sunDir: V(-.5, .5, -.7), sunCol: C(0xb8c8e8), sunDisc: 0, glow: 0,
    cloudLit: C(0x34425e), cloudShade: C(0x0c1222), cover: .3, stars: .8, aurora: 0, moon: 0, moonDir: V(-.7, .1, .6), mtn: .03, mtnCol: C(0x10182a),
    fog: C(0x18223a), fogDen: .0009, hemiSky: C(0x6a80aa), hemiGnd: C(0x1c2030), hemiInt: .8, key: C(0xa8bce0), keyInt: .8,
    deep: C(0x0a1424), ripple: .3, exposure: 1.15, shadowTint: C(0x0a1430), highTint: C(0xe8f0ff), win: 2.6, head: .9, rain: 0, snow: 0, dust: 0, dustCol: C(0xffffff), smokeLit: C(0x9aa8c4), smokeShade: C(0x1a2236), paint: 0, sketch: 1, motes: 1
  }
];
/* 白天的版本：同一站，換成有太陽的光。十二點便利站沒有白天，那裡永遠是半夜十二點 */
const dayOf = (i, o) => { const d = {}; for (const k in PAL[i]) { const v = PAL[i][k]; d[k] = (v && v.clone) ? v.clone() : v; } return Object.assign(d, o); };
const DAY = JY.DAY = [
  dayOf(0, { zen: C(0x4f86c6), mid: C(0x9cc4e2), hor: C(0xdcebea), sunCol: C(0xfff2d8), sunDisc: 1, glow: .5, cloudLit: C(0xffffff), cloudShade: C(0x9fb0c4), cover: .42, stars: 0, mtnCol: C(0x7f98ae),
    fog: C(0xc8d8dc), fogDen: .0009, hemiSky: C(0xdfeaf5), hemiGnd: C(0x8a8f86), hemiInt: 1.9, key: C(0xfff2d8), keyInt: 3.4, deep: C(0x2f6a72), exposure: .9, shadowTint: C(0x3a5a7a), highTint: C(0xfff4e0), win: .3, head: 0, dust: 0, smokeLit: C(0xffffff), smokeShade: C(0x98a0ae), motes: 0 }),
  dayOf(1, {}),
  dayOf(2, { zen: C(0x5a78c0), mid: C(0xb0b6dc), hor: C(0xe6d8e0), sunCol: C(0xfff0e0), sunDisc: 1, glow: .5, cloudLit: C(0xffffff), cloudShade: C(0xa8a4c4), cover: .2, stars: 0, mtnCol: C(0x8c84a8),
    fog: C(0xcfc4d8), fogDen: .0007, hemiSky: C(0xe4e0f6), hemiGnd: C(0x8a7f92), hemiInt: 2.0, key: C(0xfff0e0), keyInt: 3.6, exposure: .9, shadowTint: C(0x4a3a7a), highTint: C(0xfff0d8), win: .3, head: 0, dust: .25, dustCol: C(0xe8dcff), smokeLit: C(0xffffff), smokeShade: C(0xa098b4), motes: 0 }),
  dayOf(3, { // 空白站（白天）：白紙、鉛筆線
    zen: C(0xb2c2da), mid: C(0xdde3ea), hor: C(0xf6ead6), sunDir: V(.8, .07, -.6), sunCol: C(0xfff0d0), sunDisc: .6, glow: .45,
    cloudLit: C(0xffffff), cloudShade: C(0xb6bdd0), cover: .4, stars: 0, aurora: 0, moon: 0, moonDir: V(-.7, .1, .6), mtn: .03, mtnCol: C(0x98a6ba),
    fog: C(0xe8e5de), fogDen: .0009, hemiSky: C(0xf0f4ff), hemiGnd: C(0xb0a898), hemiInt: 1.15, key: C(0xfff0d8), keyInt: 1.6,
    deep: C(0x7f98b4), ripple: .3, exposure: 1.0, shadowTint: C(0x6a7090), highTint: C(0xfff6e8), win: 1.0, head: .3, rain: 0, snow: 0, dust: 0, dustCol: C(0xffffff), smokeLit: C(0xffffff), smokeShade: C(0xa8aebc), paint: 0, sketch: 1, motes: 0
  })
];
const pal = JY.pal = {}; for (const k in PAL[0]) { const v = PAL[0][k]; pal[k] = (v && v.clone) ? v.clone() : v; } pal.sat = 1.1; pal.night = 1;
JY.state = { S: Q.has('s') ? +Q.get('s') : 60, v: 30, vTarget: 30, time: 0, flash: 0, biome: 0, mirrorY: -1.5, mirrorOn: true };

/* ---------- 台灣時間：季節與時段，整個世界的光跟著現在幾點走 ----------
 * 季節照氣象署的分法（春 3–5 月、夏 6–8、秋 9–11、冬 12–2）；時段六個：早晨、早上、中午、下午、晚上、深夜。
 * 日出日落的時間每季不同（取台北的大約值）。測試用：?h=17.5 指定幾點、?m=7 指定月份、加 ?run 讓時間快轉。 */
const clock = JY.clock = { periods: ['早晨', '早上', '中午', '下午', '晚上', '深夜'], seasons: ['春', '夏', '秋', '冬'] };
const SUNRISE = [5.6, 5.15, 5.8, 6.55], SUNSET = [18.2, 18.75, 17.5, 17.2], NOON_EL = [.86, .98, .8, .62];
const EAST = new T.Vector3(.8, 0, -.6), SOUTH = new T.Vector3(.6, 0, .8), sunArc = new T.Vector3();
clock.read = () => {
  const d = new Date(Date.now() + 8 * 3600e3); let h = d.getUTCHours() + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600, m = d.getUTCMonth() + 1;
  if (Q.has('h')) h = mod(+Q.get('h') + (Q.has('run') ? JY.state.time / 5 : 0), 24); if (Q.has('m')) m = clamp(+Q.get('m') | 0, 1, 12);
  const se = clock.season = m >= 3 && m <= 5 ? 0 : m >= 6 && m <= 8 ? 1 : m >= 9 && m <= 11 ? 2 : 3;
  clock.h = h; clock.month = m; clock.period = h < 5 ? 5 : h < 8 ? 0 : h < 11 ? 1 : h < 14 ? 2 : h < 18 ? 3 : h < 23 ? 4 : 5;
  const sr = SUNRISE[se], ss = SUNSET[se], t = (h - sr) / (ss - sr);
  clock.el = (t > 0 && t < 1) ? Math.sin(t * Math.PI) * NOON_EL[se] : -Math.sin((mod(h - ss, 24)) / (24 - ss + sr) * Math.PI) * .7;   // 太陽高度，白天正、晚上負
  clock.day = sstep(-.1, .2, clock.el);                          // 0 夜、1 晝
  clock.tw = 1 - sstep(.03, .4, Math.abs(clock.el - .05));       // 晨昏的那一小段
  const a = clamp(t, -.1, 1.1) * Math.PI; sunArc.copy(EAST).multiplyScalar(Math.cos(a)).addScaledVector(SOUTH, .32 * Math.sin(a)); sunArc.y = Math.max(clock.el, .03); sunArc.normalize();
  return clock;
};
clock.label = () => { const h = clock.h | 0, mi = (clock.h - h) * 60 | 0; return clock.seasons[clock.season] + '・' + clock.periods[clock.period] + '　' + String(h).padStart(2, '0') + ':' + String(mi).padStart(2, '0'); };
clock.read();
/* 每一站「現在」的色盤：夜版和日版依太陽高度混合，晨昏加一點暖色，再套上季節 */
const TWH = C(0xe8b8a0), TWM = C(0xa898bc), TWS = C(0xffc898), TWC = C(0xffdcc4), WIN = C(0xb8c4d0), AUT = C(0xffe0b0), SPR = C(0xf6eef4);
const EFF = PAL.map((p, i) => dayOf(i, {}));
function effective(i) {
  const N = PAL[i], D = DAY[i], o = EFF[i], k = i === 1 ? 0 : clock.day, tw = i === 1 ? 0 : clock.tw, se = clock.season;
  for (const key in N) { const a = N[key], b = D[key]; if (a.isColor) o[key].copy(a).lerp(b, k); else if (a.isVector3) { if (key === 'sunDir') o[key].copy(a).lerp(sunArc, sstep(.15, .6, k)).normalize(); else o[key].copy(a); } else o[key] = mix(a, b, k); }
  o.night = 1 - k; o.sat = 1.1;
  if (tw > 0) { o.hor.lerp(TWH, tw * .62); o.mid.lerp(TWM, tw * .3); o.sunCol.lerp(TWS, tw * .8); o.key.lerp(TWS, tw * .6); o.cloudLit.lerp(TWC, tw * .55); o.highTint.lerp(TWS, tw * .4); o.glow = Math.max(o.glow, .75 * tw * k); o.fog.lerp(TWH, tw * .25 * k); o.win = Math.max(o.win, 1.6 * tw); o.head = Math.max(o.head, .5 * tw); }
  if (i !== 1) {      // 季節：春天柔一點、夏天濃一點雲多一點、秋天偏金、冬天偏灰偏冷霧重一點
    if (se === 0) { o.hemiSky.lerp(SPR, .18 * k); o.cover = Math.min(.9, o.cover + .06); }
    else if (se === 1) { o.keyInt *= 1 + .1 * k; o.cover = Math.min(.9, o.cover + .12 * k); o.sat = 1.17; }
    else if (se === 2) { o.key.lerp(AUT, .35 * k); o.sunCol.lerp(AUT, .3 * k); o.highTint.lerp(AUT, .3 * k); o.cover = Math.max(.05, o.cover - .1 * k); }
    else { o.keyInt *= 1 - .14 * k; o.zen.lerp(WIN, .28 * k); o.mid.lerp(WIN, .3 * k); o.fogDen *= 1.25; o.sat = 1.0; }
  }
  return o;
}

/* ---------- 共用的天空著色器（天空球與水面倒影都用同一份） ---------- */
const U = JY.SKYU = {
  uZen: { value: pal.zen }, uMid: { value: pal.mid }, uHor: { value: pal.hor }, uSunDir: { value: pal.sunDir }, uSunCol: { value: pal.sunCol },
  uCloudLit: { value: pal.cloudLit }, uCloudShade: { value: pal.cloudShade }, uFogCol: { value: pal.fog }, uMoonDir: { value: pal.moonDir }, uMtnCol: { value: pal.mtnCol },
  uSunDisc: { value: 1 }, uGlow: { value: 1 }, uCover: { value: .5 }, uStars: { value: 0 }, uAurora: { value: 0 }, uMoon: { value: 0 }, uMtn: { value: .03 },
  uTime: { value: 0 }, uS: { value: 0 }, uFlash: { value: 0 }, uFogDen: { value: .001 }
};
const OCT = TIER === 2 ? 5 : TIER === 1 ? 4 : 3;
const SKY_GLSL = JY.SKY_GLSL = `
precision highp float;
uniform vec3 uZen,uMid,uHor,uSunDir,uSunCol,uCloudLit,uCloudShade,uFogCol,uMoonDir,uMtnCol;
uniform float uSunDisc,uGlow,uCover,uStars,uAurora,uMoon,uMtn,uTime,uS,uFlash,uFogDen;
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float h31(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float vn2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float vn3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm2(vec2 p){ float a=.5,s=0.; for(int i=0;i<${OCT};i++){ s+=a*vn2(p); p=p*2.03+vec2(17.1,9.2); a*=.5; } return s; }
float fbm2l(vec2 p){ float a=.5,s=0.; for(int i=0;i<3;i++){ s+=a*vn2(p); p=p*2.03+vec2(17.1,9.2); a*=.5; } return s; }
float fbm3(vec3 p){ float a=.5,s=0.; for(int i=0;i<${TIER === 2 ? 4 : 3};i++){ s+=a*vn3(p); p=p*2.02+vec3(11.3,5.7,8.1); a*=.5; } return s; }
vec3 skyColor(vec3 d, float detail){
  float h=d.y; float hp=max(h,0.);
  vec3 col=mix(uHor,uMid,smoothstep(0.,.13,hp)); col=mix(col,uZen,smoothstep(.07,.46,hp));
  float sd=max(dot(d,uSunDir),0.);
  /* 星星 */
  if(uStars>.01 && h>0.){
    vec3 p=d*210.; vec3 ip=floor(p); float r=h31(ip); float s=step(.9915,r);
    float tw=.55+.45*sin(uTime*(1.+r*4.)+r*60.); float dd=length(fract(p)-.5);
    col+=vec3(.85,.9,1.)*s*smoothstep(.3,0.,dd)*tw*uStars*2.2*smoothstep(0.,.15,h);
    vec3 p2=d*70.; vec3 ip2=floor(p2); float r2=h31(ip2+7.); float s2=step(.996,r2); float d2=length(fract(p2)-.5);
    col+=mix(vec3(1.,.85,.7),vec3(.7,.85,1.),r2*40.-floor(r2*40.))*s2*(smoothstep(.16,0.,d2)*3.+smoothstep(.5,0.,d2)*.25)*uStars*smoothstep(0.,.15,h);
    float mw=exp(-pow(dot(d,normalize(vec3(.5,.35,.8)))*3.2,2.));
    col+=vec3(.25,.3,.6)*mw*fbm3(d*5.+2.)*uStars*.55;
  }
  /* 極光：垂掛的光簾，下緣清楚、往上淡出 */
  if(uAurora>.01 && h>.01){
    vec2 q=normalize(d.xz+vec2(1e-4)); vec3 au=vec3(0.);
    for(int i=0;i<3;i++){ float fi=float(i);
      float e0=.1+.09*fi+.11*vn2(q*(2.2+fi)+vec2(uTime*.012,fi*7.3))+.03*sin(q.x*9.+uTime*.2+fi);
      float ray=.3+.7*vn2(vec2(q.x*38.+q.y*21.,fi*3.+uTime*.07)); ray*=.55+.45*vn2(vec2(q.x*140.-q.y*90.,uTime*.3+fi)); ray*=.18+.82*smoothstep(.3,.72,vn2(q*2.1+vec2(fi*5.1,uTime*.02)));
      float band=smoothstep(e0-.01,e0+.018,h)*exp(-(h-e0)*(6.4-fi*1.1));
      float side=smoothstep(-.35,.5,-d.z+.25*vn2(q*3.+fi));
      vec3 c=mix(vec3(.12,1.,.6),vec3(.42,.35,1.),smoothstep(e0,e0+.42,h)+.25*fi);
      au+=c*band*ray*side*(1.-.25*fi);
    }
    col+=au*uAurora*.95;
  }
  /* 太陽與光暈 */
  col+=uSunCol*(smoothstep(.99955,.99985,sd)*3.2*uSunDisc+pow(sd,260.)*.7*uGlow+pow(sd,40.)*.3*uGlow+pow(sd,7.)*.12*uGlow);
  /* 落下的大月亮 */
  if(uMoon>.01){ float md=dot(d,uMoonDir); float R=.99795;
    float m=smoothstep(R,R+.00012,md);
    if(m>0.){ vec3 lp=(d-uMoonDir)*18.; float mare=fbm3(lp*1.4+3.); vec3 mc=mix(vec3(1.,.95,.84),vec3(.7,.64,.72),smoothstep(.4,.6,mare));
      float sink=smoothstep(-.01,.09,h); col=mix(col,mix(col,mc*1.12,.5+.5*sink),m*uMoon); }
    col+=vec3(1.,.95,.9)*pow(max(md,0.),600.)*.25*uMoon;
  }
  /* 雲：頭頂的雲層＋地平線上的積雲 */
  if(h>-.02){
    float y=hp+.09; vec2 uv=d.xz/y*.5+vec2(uTime*.004+uS*.00011,uTime*.0015);
    vec2 w=vec2(fbm2l(uv*1.3+3.1),fbm2l(uv*1.3+7.7))-.5;
    float n=detail>.5?fbm2(uv+w*1.3):fbm2l(uv+w*1.3);
    float thr=mix(.78,.26,uCover);
    float cov=smoothstep(thr,thr+.13,n)*smoothstep(0.,.07,h);
    float dens=smoothstep(thr,thr+.42,n);
    vec2 sdir=normalize(uSunDir.xz+vec2(1e-4));
    float n2=fbm2l(uv+w*1.3+sdir*.26);
    float lit=clamp(.5+(n-n2)*4.6,0.,1.);
    float prox=pow(sd,3.);
    vec3 litC=mix(uCloudLit,uSunCol*1.25,prox*.7);
    vec3 midC=mix(uCloudShade,uCloudLit,.5)*vec3(1.12,.86,.96);
    vec3 cc=mix(uCloudShade,midC,smoothstep(0.,.55,lit)); cc=mix(cc,litC,smoothstep(.45,1.,lit));
    cc=mix(cc,uCloudShade*.72,dens*prox*.55);                       /* 逆光的雲心比較暗 */
    cc+=uSunCol*(1.-dens)*(pow(sd,10.)*1.5+pow(sd,3.)*.25);         /* 薄邊透光：金邊 */
    cc+=uFlash*vec3(.55,.7,1.)*(.4+n);
    cc=mix(mix(uHor,cc,.6),cc,smoothstep(0.,.22,h));
    col=mix(col,cc,cov*(.95-.2*(1.-uCover)));
    /* 高空的絲雲 */
    float ci=fbm2l(uv*vec2(.3,1.5)+11.); col=mix(col,mix(uCloudLit,uSunCol,.3),smoothstep(.55,.85,ci)*.22*(1.-.85*uStars)*smoothstep(.05,.4,h)*(1.-cov));
    /* 地平線的積雲塔（手機上，水面倒影不算這一層，倒影本來就被波紋打散了） */
    if(detail>${TIER === 2 ? '-1.' : '.5'}){
    vec3 p3=vec3(d.x,d.y*2.6,d.z)*3.1+vec3(uS*.00006+uTime*.002,0.,0.);
    float t3=fbm3(p3+fbm3(p3*.7)*.6);
    float tw=smoothstep(.5,.62,t3-h*1.55+uCover*.14-.02)*smoothstep(-.01,.03,h);
    float t3b=fbm3(p3+uSunDir*.16); float l3=clamp(.5+(t3-t3b)*6.,0.,1.);
    vec3 tc=mix(uCloudShade,mix(uCloudShade,uCloudLit,.5)*vec3(1.12,.86,.96),smoothstep(0.,.5,l3)); tc=mix(tc,mix(uCloudLit,uSunCol*1.2,pow(sd,3.)*.6),smoothstep(.45,1.,l3));
    tc+=uSunCol*pow(sd,12.)*.6*(1.-smoothstep(.5,.75,t3-h*1.55+uCover*.14-.02))+uFlash*vec3(.5,.65,1.)*.6;
    tc=mix(uHor,tc,.35+.65*smoothstep(0.,.22,h));
    col=mix(col,tc,tw*.92); }
  }
  /* 遠山剪影：兩層，越遠越淡 */
  { vec2 q=normalize(d.xz+vec2(1e-4));
    float r1=uMtn*(.35+1.3*fbm2l(q*2.3+vec2(uS*.00004,3.)));
    float r2=uMtn*.55*(.3+1.4*fbm2l(q*5.1+vec2(uS*.0001,9.)));
    col=mix(col,mix(uHor,uMtnCol,.38),smoothstep(r1+.004,r1-.002,h));
    col=mix(col,mix(uFogCol,uMtnCol,.72),smoothstep(r2+.003,r2-.002,h));
  }
  /* 地平線的霧 */
  col=mix(col,uFogCol,exp(-max(h,0.)*30.)*.42);
  if(h<0.) col=mix(col,uFogCol,smoothstep(0.,-.05,h));
  col+=uFlash*vec3(.2,.26,.4)*.5;
  return col;
}`;

/* 天空球 */
const skyMat = new T.ShaderMaterial({
  uniforms: U, side: T.BackSide, depthWrite: false, depthTest: false, fog: false,
  vertexShader: `varying vec3 vDir; void main(){ vDir=position; vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position*100.,1.); gl_Position=p.xyww; }`,
  fragmentShader: SKY_GLSL + `varying vec3 vDir; void main(){ gl_FragColor=vec4(skyColor(normalize(vDir),1.),1.); }`
});
const sky = JY.sky = new T.Mesh(new T.SphereGeometry(1, 48, 24), skyMat); sky.frustumCulled = false; sky.renderOrder = -1000; scene.add(sky);

/* ---------- 燈光 ---------- */
const hemi = JY.hemi = new T.HemisphereLight(0xffffff, 0x444444, 1); scene.add(hemi);
const sun = JY.sun = new T.DirectionalLight(0xffffff, 1); scene.add(sun); scene.add(sun.target);
if (TIER > 0) { sun.castShadow = true; const sz = TIER === 2 ? 2048 : 1024; sun.shadow.mapSize.set(sz, sz);
  const sc = sun.shadow.camera; sc.left = -170; sc.right = 170; sc.top = 60; sc.bottom = -60; sc.near = 10; sc.far = 900; sun.shadow.bias = -.0006; sun.shadow.normalBias = .4; }
scene.fog = new T.FogExp2(0xffffff, .001);

/* ---------- 依里程混出目前的光與色 ---------- */
const _v = new T.Vector3();
JY.updatePalette = S => {
  clock.read(); const b = JY.biomeAt(S), A = effective(b.i), B = b.j === b.i ? A : effective(b.j), k = b.k;
  for (const key in A) { const a = A[key], c = B[key];
    if (a.isColor) pal[key].copy(a).lerp(c, k);
    else if (a.isVector3) pal[key].copy(a).lerp(c, k).normalize();
    else pal[key] = mix(a, c, k); }
  pal.sat = mix(A.sat, B.sat, k); pal.night = mix(A.night, B.night, k);
  /* 鉛筆稿只屬於空白站：過了空白站往晨庫，線條在交界前慢慢收掉，晨庫是有顏色的家 */
  if (b.i === 0 && b.j === 3) pal.sketch = 0; else if (b.i === 3 && b.j === 0) pal.sketch = A.sketch * (1 - 2 * k);
  JY.state.biome = b.i; JY.state.blend = b;
  /* 交界處的霧牆：把換景藏在霧裡 */
  const wall = 1 + 2.4 * Math.pow(k * 2, 2);
  U.uSunDisc.value = pal.sunDisc; U.uGlow.value = pal.glow; U.uCover.value = pal.cover; U.uStars.value = pal.stars; U.uAurora.value = pal.aurora; U.uMoon.value = pal.moon; U.uMtn.value = pal.mtn;
  U.uS.value = S; U.uTime.value = JY.state.time; U.uFlash.value = JY.state.flash; U.uFogDen.value = pal.fogDen * wall;
  scene.fog.color.copy(pal.fog); scene.fog.density = pal.fogDen * wall;
  hemi.color.copy(pal.hemiSky); hemi.groundColor.copy(pal.hemiGnd); hemi.intensity = pal.hemiInt + JY.state.flash * 1.6;
  sun.color.copy(pal.key); sun.intensity = pal.keyInt + JY.state.flash * 3;
  _v.copy(pal.sunDir); if (_v.y < .12) { _v.y = .12; _v.normalize(); }       // 影子用的光不要低到貼地
  sun.target.position.set(-105, 0, Zt(S - 105)); sun.position.copy(sun.target.position).addScaledVector(_v, 420);
};

/* ---------- 環境反射：把天空烤成小貼圖，車身的烤漆與黃銅才會映出天色 ---------- */
const pmrem = new T.PMREMGenerator(renderer); const envScene = new T.Scene(); const envSky = new T.Mesh(sky.geometry, skyMat); envSky.frustumCulled = false; envScene.add(envSky);
let envRT = null, envKey = '';
JY.updateEnv = force => {
  const b = JY.state.blend || { i: 0, j: 0, k: 0 }; const key = b.i + ':' + b.j + ':' + Math.round(b.k * 12) + ':' + (JY.state.flash > .3 ? 1 : 0) + ':' + Math.round(clock.h * 6);
  if (!force && key === envKey) return; envKey = key;
  const rt = pmrem.fromScene(envScene, 0, .1, 500); scene.environment = rt.texture; if (envRT) envRT.dispose(); envRT = rt;
};

/* ---------- 水面：解析式的天空倒影＋實景鏡射貼圖＋波紋；積水模式是雨夜的濕地面 ---------- */
const mirror = JY.mirror = { rt: null, cam: new T.PerspectiveCamera(), mat: new T.Matrix4(), plane: new T.Plane(new T.Vector3(0, 1, 0), 0), on: TIER > 0 && !Q.has('nomirror') };
const WU = JY.WATERU = { uRefl: { value: null }, uReflMat: { value: mirror.mat } };
JY.makeWater = (w, d, opt) => {
  opt = opt || {};
  const u = Object.assign({}, U, WU, { uDeep: { value: opt.deep || new T.Color(0x203050) }, uRipple: { value: opt.ripple != null ? opt.ripple : .3 }, uPuddle: { value: opt.puddle ? 1 : 0 }, uReflOn: { value: 0 }, uAlpha: { value: 1 } });
  const m = new T.ShaderMaterial({ uniforms: u, fog: false, transparent: false,
    vertexShader: `varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: SKY_GLSL + `
uniform sampler2D uRefl; uniform mat4 uReflMat; uniform vec3 uDeep; uniform float uRipple,uPuddle,uReflOn; varying vec3 vW;
float ring(vec2 p){ vec2 c=floor(p),f=fract(p)-.5; float h=h21(c); float t=fract(uTime*(.7+h*.6)+h*7.); f+=(vec2(h21(c+3.1),h21(c+5.7))-.5)*.5; float d=length(f); return smoothstep(.035,0.,abs(d-t*.42))*(1.-t)*step(.35,h); }
float wav(vec2 p){ return fbm2l(p*vec2(.4,1.0)+uTime*vec2(.07,.04))*.7+.22*vn2(p*vec2(2.1,4.6)-uTime*vec2(.2,.12)); }
void main(){
  vec3 Vd=cameraPosition-vW; float dist=length(Vd); vec3 V=Vd/dist;
  vec2 p=vW.xz+vec2(uS,0.);
  float att=1./(1.+dist*.012); float e=.22;
  float calm=mix(.18,1.,smoothstep(.38,.62,fbm2l(p*.011+vec2(uTime*.004,3.))));
  float hc=wav(p),hx=wav(p+vec2(e,0.)),hz=wav(p+vec2(0.,e));
  float amp=uRipple*att*calm*1.25; vec3 n=normalize(vec3(-(hx-hc)/e*amp,1.,-(hz-hc)/e*amp));
  vec3 R=reflect(-V,n); R.y=abs(R.y)+.002; R=normalize(R);
  vec3 skyc=skyColor(R,0.);
  vec4 rc=uReflMat*vec4(vW,1.); vec2 ruv=rc.xy/rc.w+n.xz*vec2(.03,.11);
  vec4 rf=texture2D(uRefl,clamp(ruv,.001,.999)); skyc=mix(skyc,rf.rgb,clamp(rf.a,0.,1.)*uReflOn);
  float fr=pow(1.-max(dot(V,n),0.),4.); fr=mix(.3,1.,fr);
  vec3 col=mix(uDeep,skyc,fr);
  float sdr=max(dot(R,uSunDir),0.); float sp=pow(sdr,420.); col+=uSunCol*sp*6.*uSunDisc*(.5+hc);
  col+=uSunCol*pow(sdr,36.)*uSunDisc*smoothstep(.62,.92,vn2(p*vec2(1.6,3.4)+uTime*vec2(.7,.45)))*1.6*calm;
  if(uPuddle>.5){
    /* 雨夜的地面：一灘一灘的積水照出燈，沒積水的地方是濕柏油，倒影被拉成長長的一條 */
    float pm=smoothstep(.4,.58,fbm2l(p*.045+vec2(3.,9.)));
    float rg=(ring(p*1.3)+ring(p*.7+11.))*att*2.;
    vec2 ru2=rc.xy/rc.w+n.xz*vec2(.02,.05);
    vec4 sm=texture2D(uRefl,clamp(ru2+vec2(0.,.012),.001,.999))+texture2D(uRefl,clamp(ru2+vec2(.002,.034),.001,.999))+texture2D(uRefl,clamp(ru2+vec2(-.002,.07),.001,.999))+texture2D(uRefl,clamp(ru2+vec2(0.,.12),.001,.999));
    vec3 streak=sm.rgb*.25*uReflOn;
    vec3 asph=uDeep*(.8+.5*vn2(p*2.7))+vec3(.006,.008,.011)*vn2(p*9.)+streak*(.34+.3*vn2(p*vec2(7.,1.5)))*mix(.35,1.,fr);
    col=mix(asph,col+skyc*rg*.5+vec3(.05,.07,.08)*rg,pm);
  }
  float f=1.-exp(-dist*dist*uFogDen*uFogDen); col=mix(col,uFogCol,f);
  gl_FragColor=vec4(col,1.);
}` });
  const mesh = new T.Mesh(new T.PlaneGeometry(w, d, 1, 1).rotateX(-Math.PI / 2), m); mesh.userData.water = true; mesh.frustumCulled = false; return mesh;
};
const _p = new T.Vector3(), _t = new T.Vector3(), _up = new T.Vector3(), _bias = new T.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1);
JY.renderMirror = (y, hide) => {
  if (!mirror.on) return;
  const sz = renderer.getDrawingBufferSize(new T.Vector2()); const k = TIER === 2 ? .6 : .36; const w = Math.max(64, sz.x * k | 0), h = Math.max(64, sz.y * k | 0);
  if (!mirror.rt || mirror.rt.width !== w || mirror.rt.height !== h) { if (mirror.rt) mirror.rt.dispose(); mirror.rt = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, samples: TIER === 2 ? 4 : 0 }); WU.uRefl.value = mirror.rt.texture; }
  const c = mirror.cam; camera.getWorldPosition(_p); camera.getWorldDirection(_t); _t.add(_p);
  _p.y = 2 * y - _p.y; _t.y = 2 * y - _t.y; _up.set(0, 1, 0).applyQuaternion(camera.quaternion); _up.y = -_up.y;
  c.position.copy(_p); c.up.copy(_up); c.lookAt(_t); c.projectionMatrix.copy(camera.projectionMatrix); c.projectionMatrixInverse.copy(camera.projectionMatrixInverse); c.updateMatrixWorld(); c.matrixWorldInverse.copy(c.matrixWorld).invert();
  mirror.mat.copy(_bias).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
  mirror.plane.constant = -(y + .03);
  hide.forEach(o => { o._v = o.visible; o.visible = false; });
  const pc = renderer.clippingPlanes, sa = renderer.shadowMap.autoUpdate, cc = new T.Color(); renderer.getClearColor(cc); const ca = renderer.getClearAlpha();
  renderer.clippingPlanes = [mirror.plane]; renderer.shadowMap.autoUpdate = false; renderer.setClearColor(0x000000, 0);
  renderer.setRenderTarget(mirror.rt); renderer.clear(); renderer.render(scene, c); renderer.setRenderTarget(null);
  renderer.clippingPlanes = pc; renderer.shadowMap.autoUpdate = sa; renderer.setClearColor(cc, ca);
  hide.forEach(o => { o.visible = o._v; });
};

/* ---------- 後製：柔光、色調映射、分色調色、暗角、顆粒，最後一道「油畫筆觸」把 3D 收成一張畫 ---------- */
const post = JY.post = { on: !Q.has('nofx'), paint: TIER === 2 && !Q.has('nopaint') ? .62 : 0 };
const fsCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new T.BufferGeometry();
fsGeo.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); fsGeo.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
const fsMesh = new T.Mesh(fsGeo, null); fsMesh.frustumCulled = false; const fsScene = new T.Scene(); fsScene.add(fsMesh);
const FSV = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
const pass = (frag, uniforms) => new T.ShaderMaterial({ uniforms, vertexShader: FSV, fragmentShader: 'precision highp float; varying vec2 vUv;' + frag, depthTest: false, depthWrite: false, fog: false });
const mDown = pass(`uniform sampler2D t; uniform vec2 px; uniform float thr;
void main(){ vec3 c=texture2D(t,vUv).rgb*.5; c+=texture2D(t,vUv+px*vec2(-1.,-1.)).rgb*.125; c+=texture2D(t,vUv+px*vec2(1.,-1.)).rgb*.125; c+=texture2D(t,vUv+px*vec2(-1.,1.)).rgb*.125; c+=texture2D(t,vUv+px*vec2(1.,1.)).rgb*.125;
  if(thr>0.){ float l=max(c.r,max(c.g,c.b)); float s=clamp(l-thr+.35,0.,.7); float w=max(l-thr,s*s/1.4)/max(l,1e-4); c*=w; c=min(c,vec3(24.)); }
  gl_FragColor=vec4(c,1.); }`, { t: { value: null }, px: { value: new T.Vector2() }, thr: { value: 0 } });
const mUp = pass(`uniform sampler2D t,b; uniform vec2 px; uniform float k;
void main(){ vec3 c=texture2D(t,vUv).rgb*4.; c+=texture2D(t,vUv+px*vec2(1.,0.)).rgb*2.; c+=texture2D(t,vUv+px*vec2(-1.,0.)).rgb*2.; c+=texture2D(t,vUv+px*vec2(0.,1.)).rgb*2.; c+=texture2D(t,vUv+px*vec2(0.,-1.)).rgb*2.;
  c+=texture2D(t,vUv+px).rgb; c+=texture2D(t,vUv-px).rgb; c+=texture2D(t,vUv+px*vec2(1.,-1.)).rgb; c+=texture2D(t,vUv+px*vec2(-1.,1.)).rgb;
  gl_FragColor=vec4(c/16.*k+texture2D(b,vUv).rgb,1.); }`, { t: { value: null }, b: { value: null }, px: { value: new T.Vector2() }, k: { value: 1 } });
const mComp = pass(`uniform sampler2D t,bloom; uniform vec3 shTint,hiTint; uniform float expo,bloomK,time,fade,sat,con; uniform vec2 sunUV; uniform float rays;
/* 中性色調映射：亮部以下照原色出，只把過亮的地方收進來，顏色不會被洗白 */
vec3 tm(vec3 x){ float m=min(x.r,min(x.g,x.b)); float off=m<.08?m-6.25*m*m:.04; x-=off; float pk=max(x.r,max(x.g,x.b)); if(pk<.76) return x;
  float d=.24; float np=1.-d*d/(pk+d-.76); x*=np/pk; float g=1.-1./(.15*(pk-np)+1.); return mix(x,vec3(np),g); }
float hh(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
void main(){
  vec3 c=texture2D(t,vUv).rgb; vec3 b=texture2D(bloom,vUv).rgb;
  /* 從太陽位置拉出來的光束 */
  if(rays>.01){ vec2 dlt=(sunUV-vUv)/18.; vec2 uv=vUv; vec3 acc=vec3(0.); float w=1.;
    for(int i=0;i<18;i++){ uv+=dlt; acc+=texture2D(bloom,uv).rgb*w; w*=.93; } b+=acc*rays*.022; }
  c=c+b*bloomK; c*=expo;
  c=tm(c);
  float l=dot(c,vec3(.299,.587,.114));
  c=mix(c,c*mix(vec3(1.),shTint*2.2+.35,.5),(1.-smoothstep(0.,.45,l))*.34);
  c=mix(c,c*hiTint*1.08,smoothstep(.5,1.,l)*.3);
  c=pow(max(c,0.),vec3(1./2.2));
  float l2=dot(c,vec3(.299,.587,.114)); c=mix(vec3(l2),c,sat); c=clamp(c,0.,1.); c=mix(c,c*c*(3.-2.*c),con);
  vec2 q=vUv-.5; c*=1.-dot(q,q)*.55;
  c+=(hh(vUv*vec2(1920.,1080.)+fract(time)*61.)-.5)*.022;
  c*=fade;
  gl_FragColor=vec4(c,1.); }`, { t: { value: null }, bloom: { value: null }, shTint: { value: new T.Color() }, hiTint: { value: new T.Color() }, expo: { value: 1 }, bloomK: { value: .9 }, time: { value: 0 }, fade: { value: 1 }, sat: { value: 1.1 }, con: { value: .3 }, sunUV: { value: new T.Vector2(.5, .5) }, rays: { value: 0 } });
/* 油畫筆觸（Kuwahara）：每個像素取四個方向裡顏色最一致的那一塊，邊緣留住、面塗平，再疊畫布紋 */
const mPaint = pass(`uniform sampler2D t; uniform vec2 px; uniform float amt,time,rad;
float hh(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y); }
void main(){
  vec3 o=texture2D(t,vUv).rgb; vec3 best=o; float bv=1e9;
  for(int k=0;k<4;k++){ vec2 s=vec2(k==0||k==2?-1.:1.,k<2?-1.:1.); vec3 m=vec3(0.),q=vec3(0.);
    for(int j=0;j<3;j++) for(int i=0;i<3;i++){ vec3 c=texture2D(t,vUv+s*vec2(float(i),float(j))*px*rad).rgb; m+=c; q+=c*c; }
    m/=9.; q=abs(q/9.-m*m); float v=q.r+q.g+q.b; if(v<bv){ bv=v; best=m; } }
  vec3 c=mix(o,best,amt);
  vec2 g=gl_FragCoord.xy; float canvas=(vn(g*vec2(.9,.18))+vn(g*vec2(.18,.9)))*.5-.5; float tooth=vn(g*.5)-.5;
  c*=1.+canvas*.07*amt+tooth*.035*amt;
  gl_FragColor=vec4(c,1.); }`, { t: { value: null }, px: { value: new T.Vector2() }, amt: { value: .6 }, time: { value: 0 }, rad: { value: 1.3 } });
/* 鉛筆線（空白站）：把畫面收成白紙上的鉛筆稿。列車開過的地方才上色，顏色像水彩一樣往外暈開 */
const mSketch = pass(JY.ZT_GLSL + `uniform sampler2D t,tD; uniform mat4 uInvVP; uniform vec2 px; uniform float amt,time,uS,uTL,uPrev,uNear,uFar,uRes,uNight; uniform sampler2D tRev; uniform vec3 uBk;
float hh(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y); }
float lum(vec3 c){ return dot(c,vec3(.299,.587,.114)); }
float lin(float d){ float z=d*2.-1.; return 2.*uNear*uFar/(uFar+uNear-z*(uFar-uNear)); }
float hatch(vec2 g,float ang,float sp,float seed){ float c=cos(ang),s=sin(ang); vec2 q=vec2(c*g.x+s*g.y,-s*g.x+c*g.y); q.y+=(vn(vec2(q.x*.02,floor(q.y/sp)+seed))-.5)*sp*.7;
  float l=abs(fract(q.y/sp)-.5)*sp; float brk=smoothstep(.25,.5,vn(vec2(q.x*.035+seed,floor(q.y/sp)*3.1))); return smoothstep(1.15,.3,l)*brk; }
void main(){
  vec3 o=texture2D(t,vUv).rgb; if(amt<.01){ gl_FragColor=vec4(o,1.); return; }
  vec2 g=vUv/px*uRes;                                    /* 以 1080p 為準的像素座標，線的粗細不隨解析度變 */
  float tq=floor(time*7.)*1.37;                          /* 手繪線會輕輕抖動，一秒七格 */
  vec2 wob=(vec2(vn(g/34.+tq),vn(g/34.+7.3+tq))-.5)*3.2*px/uRes;
  vec2 uv=vUv+wob; vec2 e=px*1.25/uRes;
  float d0=texture2D(tD,vUv).r; float z0=lin(texture2D(tD,uv).r);
  float zr=lin(texture2D(tD,uv+vec2(e.x,0.)).r),zl=lin(texture2D(tD,uv-vec2(e.x,0.)).r),zu=lin(texture2D(tD,uv+vec2(0.,e.y)).r),zd=lin(texture2D(tD,uv-vec2(0.,e.y)).r);
  float de=(abs(zr-zl)+abs(zu-zd))/max(min(min(zr,zl),min(zu,zd)),.5)-abs(zr+zl-2.*z0)/max(z0,.5)*0.;
  float eD=smoothstep(.035,.11,de)*step(z0,3500.);
  vec3 s0=texture2D(t,uv).rgb; float l0=lum(s0);
  float lr=lum(texture2D(t,uv+vec2(e.x,0.)).rgb),ll=lum(texture2D(t,uv-vec2(e.x,0.)).rgb),lu=lum(texture2D(t,uv+vec2(0.,e.y)).rgb),ld=lum(texture2D(t,uv-vec2(0.,e.y)).rgb);
  float eC=smoothstep(.045,.16,abs(lr-ll)+abs(lu-ld));
  /* 第二筆：同一條線再描一次，位置差一點點，才像手畫的 */
  vec2 uv2=vUv-wob*.8+px*.9/uRes; float zr2=lin(texture2D(tD,uv2+vec2(e.x,0.)).r),zu2=lin(texture2D(tD,uv2+vec2(0.,e.y)).r),z2=lin(texture2D(tD,uv2).r);
  float eD2=smoothstep(.04,.12,(abs(zr2-z2)+abs(zu2-z2))*2./max(z2,.5))*step(z2,3500.);
  float grain=vn(g*.9)*.55+vn(g*2.3)*.45;
  float line=clamp(max(eD,eC*.62)+eD2*.4,0.,1.)*(.5+.6*grain);
  float dark=1.-l0;
  float h1=hatch(g,.62,7.,1.)*smoothstep(.46,.64,dark), h2=hatch(g,-.5,8.,5.)*smoothstep(.62,.78,dark), h3=hatch(g,1.3,6.,9.)*smoothstep(.78,.9,dark);
  float sky=step(.99999,d0);
  float shade=clamp(h1*.6+h2*.55+h3*.6,0.,1.)*(.45+.75*grain)*(1.-.55*sky);
  /* 這個像素在世界的哪裡 */
  vec4 hp=uInvVP*vec4(vUv*2.-1.,d0*2.-1.,1.); vec3 wp=hp.xyz/hp.w; float dist=lin(d0);
  float xr=wp.x+uS, zt=abs(wp.z-Zt(xr));
  /* 鉛筆打的格線：只畫在地面上 */
  vec3 nrm=normalize(cross(dFdx(wp),dFdy(wp))); vec2 gq=vec2(xr,wp.z)/24.; vec2 gw=fwidth(gq)*1.2+1e-5; vec2 gl=smoothstep(gw,vec2(0.),abs(fract(gq-.5)-.5));
  float grid=max(gl.x,gl.y)*step(.75,abs(nrm.y))*(1.-sky)*exp(-dist/520.)*(.5+.5*grain);
  vec3 paper=mix(vec3(.957,.943,.905),vec3(.07,.092,.16),uNight)*(1.-.05*vn(g*.35)-.035*vn(g*1.7));
  /* 白天是白紙上的鉛筆，夜裡是深藍紙上的粉筆 */
  float ink=clamp(line*.95+shade*.5,0.,1.); vec3 sk=mix(paper*(1.-vec3(.82,.8,.74)*ink),mix(paper,vec3(.86,.89,.97),ink*.85),uNight); sk=mix(sk,mix(sk*vec3(.62,.78,.95),sk+vec3(.05,.1,.2),uNight),grid*.42);
  /* 上色的範圍：車身周圍、車尾後面越暈越寬，再加上以前跑過留下的 */
  float wn=(vn(vec2(xr,wp.z)*.045)-.5)*18.+(vn(vec2(xr,wp.z)*.18)-.5)*5.;
  float W=uPrev+smoothstep(52.,4.,wp.x)*(15.+34.*smoothstep(-20.,-uTL-520.,wp.x))+wn*smoothstep(60.,20.,wp.x);
  float m=smoothstep(W+3.5,W-3.5,zt)*(1.-sky)*step(dist,3000.);
  /* 空白站：旅客自己走過、碰過的地方（站上的上色地圖，世界座標對到圖上） */
  vec2 bq=vec2(wp.x-uBk.x,uBk.y-wp.z)/vec2(200.,120.); float bin=step(0.,bq.x)*step(bq.x,1.)*step(0.,bq.y)*step(bq.y,1.);
  float bm=uBk.z*bin*texture2D(tRev,clamp(bq,0.,1.)).r; bm+=(vn(vec2(xr,wp.z)*.6)-.5)*.25*bm; m=max(m,smoothstep(.12,.6,bm)*(1.-sky));
  float rim=smoothstep(0.,.5,m)*smoothstep(1.,.5,m);
  vec3 wc=mix(vec3(l0),s0,1.14); wc=mix(paper,mix(wc*paper*1.06,wc*1.12,uNight),.94); wc*=1.-line*.42*(1.-uNight); wc+=vec3(.5,.56,.7)*line*.35*uNight; wc*=1.-rim*.2; wc=mix(wc,wc*paper,rim*.5);
  vec3 c=mix(sk,wc,m);
  gl_FragColor=vec4(mix(o,c,amt),1.); }`, { t: { value: null }, tD: { value: null }, uInvVP: { value: new T.Matrix4() }, px: { value: new T.Vector2() }, amt: { value: 0 }, time: { value: 0 }, uS: { value: 0 }, uTL: { value: 230 }, uPrev: { value: 0 }, uNear: { value: .3 }, uFar: { value: 6000 }, uRes: { value: 1 }, uNight: { value: 0 }, tRev: { value: null }, uBk: { value: new T.Vector3() } });
post.sketchPrev = 0; post.blank = null;
const _noRev = new T.DataTexture(new Uint8Array(4), 1, 1); _noRev.needsUpdate = true;
let rtMain, rtLdr, rtLdr2, mips = [], ups = [];
const LV = TIER === 2 ? 6 : TIER === 1 ? 4 : 0;          // 省電檔不做柔光，只做色調與調色
post.resize = (w, h) => {
  [rtMain, rtLdr, rtLdr2].concat(mips, ups).forEach(r => r && r.dispose()); if (rtMain && rtMain.depthTexture) rtMain.depthTexture.dispose(); mips = []; ups = [];
  if (!post.on) return;
  rtMain = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples: TIER === 2 ? 4 : TIER === 1 ? 2 : 0, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: true });
  rtMain.depthTexture = new T.DepthTexture(w, h); rtMain.depthTexture.type = T.UnsignedIntType; rtMain.depthTexture.minFilter = rtMain.depthTexture.magFilter = T.NearestFilter;
  rtLdr = new T.WebGLRenderTarget(w, h, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false });
  rtLdr2 = new T.WebGLRenderTarget(w, h, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false });
  let cw = w >> 1, ch = h >> 1; const o = { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false };
  for (let i = 0; i < LV; i++) { cw = Math.max(2, cw); ch = Math.max(2, ch); mips.push(new T.WebGLRenderTarget(cw, ch, o)); ups.push(new T.WebGLRenderTarget(cw, ch, o)); cw >>= 1; ch >>= 1; }
};
const blit = (mat, target) => { fsMesh.material = mat; renderer.setRenderTarget(target); renderer.render(fsScene, fsCam); };
const _sv = new T.Vector3();
post.render = () => {
  if (!post.on) { renderer.setRenderTarget(null); renderer.render(scene, camera); return; }
  renderer.setRenderTarget(rtMain); renderer.clear(); renderer.render(scene, camera);
  let src = rtMain.texture;
  for (let i = 0; i < LV; i++) { mDown.uniforms.t.value = src; mDown.uniforms.px.value.set(1 / mips[i].width, 1 / mips[i].height); mDown.uniforms.thr.value = i === 0 ? 1.0 : 0; blit(mDown, mips[i]); src = mips[i].texture; }
  let acc = LV ? mips[LV - 1].texture : null;
  for (let i = LV - 2; i >= 0; i--) { mUp.uniforms.t.value = acc; mUp.uniforms.b.value = mips[i].texture; mUp.uniforms.px.value.set(1 / mips[i + 1].width, 1 / mips[i + 1].height); mUp.uniforms.k.value = 1.05; blit(mUp, ups[i]); acc = ups[i].texture; }
  const u = mComp.uniforms; u.t.value = rtMain.texture; u.bloom.value = acc || rtMain.texture; u.expo.value = pal.exposure; u.shTint.value.copy(pal.shadowTint); u.hiTint.value.copy(pal.highTint); u.time.value = JY.state.time; u.bloomK.value = acc ? .16 : 0; u.fade.value = post.fade != null ? post.fade : 1; u.sat.value = pal.sat;
  _sv.copy(camera.position).addScaledVector(pal.sunDir, 1000).project(camera);
  const vis = (_sv.z < 1 && Math.abs(_sv.x) < 1.5 && Math.abs(_sv.y) < 1.5) ? 1 : 0; u.sunUV.value.set(_sv.x * .5 + .5, _sv.y * .5 + .5); u.rays.value = acc ? vis * pal.sunDisc * pal.glow : 0;
  const doSketch = pal.sketch > .01 && !Q.has('nosketch'), doPaint = post.paint > 0 && pal.paint > .02; let cur = null;
  if (!doSketch && !doPaint) { blit(mComp, null); return; }
  blit(mComp, rtLdr); cur = rtLdr;
  if (doSketch) { const k = mSketch.uniforms; k.t.value = cur.texture; k.tD.value = rtMain.depthTexture; k.uInvVP.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse); k.px.value.set(1 / cur.width, 1 / cur.height); k.amt.value = pal.sketch; k.time.value = JY.state.time; k.uS.value = JY.state.S; k.uTL.value = JY.train ? JY.train.length : 230; k.uPrev.value = post.sketchPrev; k.uNear.value = camera.near; k.uFar.value = camera.far; k.uRes.value = clamp(cur.height / 1080, .5, 2); k.uNight.value = sstep(.3, .7, pal.night); const bk = post.blank; k.tRev.value = bk && bk.on ? bk.tex : _noRev; k.uBk.value.set(bk ? bk.x0 : 0, bk ? bk.z0 : 0, bk && bk.on ? 1 : 0);
    blit(mSketch, doPaint ? rtLdr2 : null); cur = rtLdr2; }
  if (doPaint) { mPaint.uniforms.t.value = cur.texture; mPaint.uniforms.px.value.set(1 / cur.width, 1 / cur.height); mPaint.uniforms.amt.value = pal.paint; mPaint.uniforms.rad.value = clamp(cur.height / 1080, .45, 2) * 1.35; mPaint.uniforms.time.value = JY.state.time; blit(mPaint, null); }
};

/* ---------- 尺寸與動態解析度 ---------- */
const DPR0 = Math.min(window.devicePixelRatio || 1, TIER === 2 ? 2 : 1.5); let rs = 1;
JY.resize = () => {
  const w = innerWidth, h = innerHeight; let pr = DPR0 * rs; const maxPx = TIER === 2 ? 3.2e6 : 1.3e6; const px = w * h * pr * pr; if (px > maxPx) pr *= Math.sqrt(maxPx / px);
  if (Q.has('pr')) pr = +Q.get('pr');
  renderer.setPixelRatio(pr); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  const sz = renderer.getDrawingBufferSize(new T.Vector2()); post.resize(sz.x, sz.y);
};
let slow = 0, fast = 0;
JY.adapt = ms => { if (Q.has('fix') || JY.SHOT) return; if (ms > 24) { slow++; fast = 0; } else if (ms < 13) { fast++; slow = 0; } else { slow = fast = 0; }
  if (slow > 45 && rs > .55) { rs = Math.max(.55, rs - .1); slow = 0; JY.resize(); } else if (fast > 240 && rs < 1) { rs = Math.min(1, rs + .1); fast = 0; JY.resize(); } };
JY.renderScale = () => rs;
})();
