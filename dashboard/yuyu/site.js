/* 餘裕之境・園區（可以走的 3D）
 * 照 Quan 核准的定調圖 v3/19（reference/art/v3/19-yuyu-site-aerial.png）重做：開場鏡頭就是那張圖的角度。
 * 從北邊山坡往南看：前景是苔石與蕨、左上一枝樹枝；近處一條空軌道進右邊的石造車庫，月台上旅客拉行李往南走；
 * 深色夜航停在月台後側的長雨棚下，車頭朝右；彎曲石板路穿過雨水花園到中間 U 字型的總部（五層、奶油石材、木格柵、暖窗、屋頂花園與太陽能板）；
 * 右邊是飯店，左邊前後兩棟宿舍；遠處公路、河、晨霧與一層一層的山。
 * 座標：圖上 (x 往東, y 往北)，1 格 1 公尺。光線跟著台灣時間走（四季、六個時段）；?h=6.2 指定幾點、?m=4 指定月份、?shot 截圖模式。
 */
(function () {
'use strict';
const T = THREE, Q = new URLSearchParams(location.search), $ = id => document.getElementById(id);
/* 圖上 (x, y) → 世界 (x, z)，北是 −z。月台和總部之間那片草坡在畫面上壓短（像定調圖那樣把總部拉近月台），走路時仍照圖上距離算 */
const F = y => y <= 112 ? y : y <= 142 ? 112 + (y - 112) * .4 : y - 18;
const wx = x => x - 95, wz = y => 110 - F(y);
const mix = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const HI = Q.has('hi'), SHOT = Q.has('shot');
const hsh = (i, j) => { let n = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
const vn = (x, z) => { const i = Math.floor(x), j = Math.floor(z); let fx = x - i, fz = z - j; fx = fx * fx * (3 - 2 * fx); fz = fz * fz * (3 - 2 * fz); return mix(mix(hsh(i, j), hsh(i + 1, j), fx), mix(hsh(i, j + 1), hsh(i + 1, j + 1), fx), fz); };
const fbm = (x, z, o) => { let a = .5, s = 0; for (let k = 0; k < (o || 4); k++) { s += a * vn(x, z); x = x * 2.03 + 17.1; z = z * 2.03 + 9.2; a *= .5; } return s; };

/* ---------------- 版面（照定調圖排） ---------------- */
const L = {
  hq: { x: 63, y: 40, w: 64, d: 40, parts: [[63, 40, 64, 20], [63, 60, 22, 20], [105, 60, 22, 20]], floors: 5 },
  hotel: [-14, 74, 50, 18], dormA: [140, 82, 42, 16], dormB: [150, 46, 46, 16],
  platform: [70, 151.5, 150, 12], trackB: 149.5, trackA: 165.5, trainX: 97,
  shed: [44, 157, 26, 18],
  pond: [[62, 90], [70, 86.5], [81, 88], [86.5, 95], [84, 102.5], [75, 106], [65, 103.5], [59.5, 97]],
  paths: [
    { w: 5, p: [[90, 151], [90, 141], [93, 128], [99, 114], [97, 100], [95, 88], [95, 61]] },
    { w: 3.6, p: [[94, 126], [80, 121], [60, 117], [42, 107], [27, 94]] },
    { w: 3.6, p: [[98, 108], [118, 108], [137, 104], [154, 100], [161, 98.5]] },
    { w: 3, p: [[137, 104], [134, 88], [146, 72], [168, 66], [172, 63]] },
    { w: 2.2, p: [[97, 100], [89, 108], [72, 111], [57, 104], [56, 92], [66, 83], [84, 83], [95, 88]], loop: false },
    { w: 3, p: [[95, 40], [95, 26], [70, 14], [20, 10], [-30, 8]] }
  ]
};
const PH = .9;

/* ---------------- 畫面 ---------------- */
const view = $('view'), R = new T.WebGLRenderer({ canvas: view, antialias: true, preserveDrawingBuffer: SHOT });
R.setPixelRatio(Math.min(devicePixelRatio || 1, HI ? 2 : 1.5)); R.outputColorSpace = T.SRGBColorSpace; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(44, 1, .3, 4000);
const resize = () => { const w = innerWidth, h = innerHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h < 1 ? 62 : 44; cam.updateProjectionMatrix(); }; addEventListener('resize', resize); resize();
const ctex = (w, h, draw, srgb) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); if (srgb !== false) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const std = (o) => new T.MeshStandardMaterial(Object.assign({ roughness: .85, metalness: 0 }, o));
const MAT = {}; const mat = (hex, o) => { const k = hex + JSON.stringify(o || {}); return MAT[k] || (MAT[k] = std(Object.assign({ color: hex }, o))); };
function box(w, h, d, m, x, y, z, ry) { const b = new T.Mesh(new T.BoxGeometry(w, h, d), typeof m === 'number' ? mat(m) : m); b.position.set(x, y, z); if (ry) b.rotation.y = ry; b.castShadow = b.receiveShadow = true; scene.add(b); return b; }
/* 圖上的矩形（左下角 x, y、寬 w 沿 x、深 d 沿 y）蓋成方塊，從高度 y0 到 y1 */
const pbox = (x, y, w, d, y0, y1, m) => box(w, y1 - y0, Math.max(.01, F(y + d) - F(y)), m, wx(x + w / 2), (y0 + y1) / 2, 110 - (F(y) + F(y + d)) / 2);
const GLOW = [], LAMPS = [];

/* ---------------- 台灣時間：季節、時段、太陽 ---------------- */
const clock = { periods: ['早晨', '早上', '中午', '下午', '晚上', '深夜'], seasons: ['春', '夏', '秋', '冬'] };
const SR = [5.6, 5.15, 5.8, 6.55], SS = [18.2, 18.75, 17.5, 17.2], NOON = [.86, .98, .8, .62];
function readClock() {
  const d = new Date(Date.now() + 8 * 3600e3); let h = d.getUTCHours() + d.getUTCMinutes() / 60, m = d.getUTCMonth() + 1;
  if (Q.has('h')) h = +Q.get('h'); if (Q.has('m')) m = clamp(+Q.get('m') | 0, 1, 12);
  const se = m >= 3 && m <= 5 ? 0 : m >= 6 && m <= 8 ? 1 : m >= 9 && m <= 11 ? 2 : 3, t = (h - SR[se]) / (SS[se] - SR[se]);
  Object.assign(clock, { h, m, se, per: h < 5 ? 5 : h < 8 ? 0 : h < 11 ? 1 : h < 14 ? 2 : h < 18 ? 3 : h < 23 ? 4 : 5, t });
  clock.el = t > 0 && t < 1 ? Math.sin(t * Math.PI) * NOON[se] : -.35 * Math.sin(clamp(t < 0 ? -t : t - 1, 0, 1) * Math.PI * 2.5);
  clock.day = sstep(-.12, .22, clock.el); clock.gold = sstep(-.12, .05, clock.el) * (1 - sstep(.12, .42, clock.el)); clock.night = 1 - sstep(-.2, .05, clock.el);
}
readClock();

/* ---------------- 天空：薰衣草藍到桃金色的地平線，細長的粉紫雲 ---------------- */
const skyU = { uTop: { value: new T.Color() }, uMid: { value: new T.Color() }, uHor: { value: new T.Color() }, uSun: { value: new T.Vector3() }, uSunC: { value: new T.Color() }, uCl: { value: new T.Color() }, uStar: { value: 0 } };
const sky = new T.Mesh(new T.SphereGeometry(3000, 32, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: `varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 uTop,uMid,uHor,uSun,uSunC,uCl; uniform float uStar; varying vec3 vD;
float h(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,45.164)))*43758.5453); }
float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); float a=fract(sin(dot(i,vec2(127.1,311.7)))*43758.5), b=fract(sin(dot(i+vec2(1,0),vec2(127.1,311.7)))*43758.5), c=fract(sin(dot(i+vec2(0,1),vec2(127.1,311.7)))*43758.5), d=fract(sin(dot(i+vec2(1,1),vec2(127.1,311.7)))*43758.5); return mix(mix(a,b,f.x),mix(c,d,f.x),f.y); }
float fb(vec2 p){ float s=0., a=.5; for(int i=0;i<5;i++){ s+=a*n2(p); p=p*2.1+3.7; a*=.5; } return s; }
void main(){ float y=max(vD.y,0.); vec3 c=mix(uHor,uMid,smoothstep(0.,.18,y)); c=mix(c,uTop,smoothstep(.12,.7,y));
  float s=max(dot(vD,normalize(uSun)),0.); c+=uSunC*(pow(s,900.)*8.+pow(s,14.)*.5+pow(s,3.)*.22*(1.-y));
  vec2 q=vD.xz/(y+.12); float cl=fb(q*vec2(.9,3.2)+vec2(0.,1.)); cl=smoothstep(.52,.78,cl)*smoothstep(.05,.2,y)*(1.-smoothstep(.45,.75,y));
  c=mix(c,uCl+uSunC*pow(s,4.)*.5,cl*.75);
  vec3 qq=floor(vD*420.); float st=step(.9975,h(qq))*uStar*smoothstep(.05,.3,y); gl_FragColor=vec4(c+st,1.); }` }));
scene.add(sky);
const hemi = new T.HemisphereLight(0xffffff, 0x6b5a48, 1); scene.add(hemi);
const sun = new T.DirectionalLight(0xffffff, 2); sun.castShadow = true; sun.shadow.mapSize.set(HI ? 4096 : 2048, HI ? 4096 : 2048);
Object.assign(sun.shadow.camera, { left: -150, right: 150, top: 130, bottom: -130, near: 10, far: 800 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .4; scene.add(sun, sun.target);
sun.target.position.set(wx(95), 0, wz(100));
scene.fog = new T.Fog(0xffffff, 140, 1100);
const C = h => new T.Color(h);
const MTN = [];                                                                 // 山的材質，跟著天色換
function setSky() {
  const k = clock, gold = k.gold, day = k.day, night = k.night, se = k.se;
  /* 太陽從東（+x，畫面左邊）升起、繞過南邊、西沉 */
  const dir = new T.Vector3(Math.cos(Math.PI * clamp(k.t, -.1, 1.1)), Math.max(Math.sin(Math.PI * clamp(k.t, 0, 1)) * NOON[se], .05), .45).normalize();
  skyU.uSun.value.copy(dir);
  const top = C(0x1a2a5a).lerp(C(0x4f86c8), day).lerp(C(0x6672b4), gold * .8), mid = C(0x232a50).lerp(C(0x9cc0e0), day).lerp(C(0xc4b4da), gold * .85), hor = C(0x2a2d48).lerp(C(0xdce8ef), day).lerp(C(0xfad4ac), gold * .9);
  if (night > .5) { top.lerp(C(0x070a18), night); mid.lerp(C(0x0d1228), night); hor.lerp(C(0x161a2e), night); }
  skyU.uTop.value.copy(top); skyU.uMid.value.copy(mid); skyU.uHor.value.copy(hor); skyU.uSunC.value.copy(C(0xfff1d6).lerp(C(0xffa868), gold)).multiplyScalar(1 - night * .9); skyU.uStar.value = night;
  skyU.uCl.value.copy(C(0xf4f4fa).lerp(C(0xcfa6c8), gold * .8)).lerp(C(0x2a2c40), night * .9);
  scene.fog.color.copy(hor).lerp(mid, .35).lerp(C(0xd8d2c8), day * .2); scene.fog.near = mix(90, 170, day); scene.fog.far = mix(800, 1500, day);
  sun.position.copy(dir).multiplyScalar(420).add(sun.target.position); sun.color.copy(C(0xfff4e2).lerp(C(0xffb57a), gold)); sun.intensity = mix(.25, 3.0, day) * (1 - night * .8) + gold * 1.1;
  if (night > .5) { sun.position.set(-150, 260, 120); sun.color.set(0x9fb4ff); sun.intensity = .45; }
  hemi.color.copy(mid).lerp(C(0xffffff), .35).lerp(C(0xffd6b8), gold * .5); hemi.groundColor.copy(C(0x5a4a3a)).lerp(C(0x1a1820), night); hemi.intensity = mix(.4, 1.1, day) + gold * .8;   // 黃昏時外牆被晚霞照亮（照原畫）
  MTN.forEach((m, i) => { const far = (i + 1) / (MTN.length + 1); m.color.copy(C([0x2f4a3c, 0x3e5670, 0x58688e, 0x7680a6][i])).lerp(scene.fog.color, far * .3).multiplyScalar(mix(.35, 1, Math.max(day, gold))); });
  R.toneMappingExposure = mix(1.15, 1.0, day);
  return { night, gold, day };
}

/* ---------------- 遠景：山谷、田、河、層層山稜、晨霧 ---------------- */
{ const vt = ctex(1024, 1024, (g, W, H) => { const gr = ['#6d8f55', '#5f8249', '#83a062', '#9aa86a', '#4f7040'];
    g.fillStyle = '#668a50'; g.fillRect(0, 0, W, H); for (let i = 0; i < 1400; i++) { g.fillStyle = gr[rnd() * gr.length | 0]; g.save(); g.translate(rnd() * W, rnd() * H); g.rotate(rnd() * .5 - .25); g.fillRect(0, 0, 12 + rnd() * 40, 8 + rnd() * 24); g.restore(); }
    for (let i = 0; i < 3000; i++) { g.fillStyle = 'rgba(40,70,40,.55)'; g.beginPath(); g.arc(rnd() * W, rnd() * H, 2 + rnd() * 5, 0, 6.3); g.fill(); }
    g.strokeStyle = '#a9c1cf'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 820); g.bezierCurveTo(200, 700, 260, 760, 380, 640); g.bezierCurveTo(470, 560, 420, 520, 520, 470); g.stroke(); });
  vt.wrapS = vt.wrapT = T.RepeatWrapping;
  const v = new T.Mesh(new T.PlaneGeometry(4000, 4000).rotateX(-Math.PI / 2), std({ map: vt, roughness: 1 })); v.position.set(0, -.4, 0); v.receiveShadow = true; scene.add(v); }
{ for (let ring = 0; ring < 4; ring++) {
    const tx = ctex(2048, 256, (g, W, H) => { g.clearRect(0, 0, W, H); const sd = ring * 31.7; g.beginPath(); g.moveTo(0, H);
      for (let x = 0; x <= W; x += 4) { const a = x / W * 6.2832, R2 = 2.6 + ring * .8, cx2 = Math.cos(a) * R2 + sd, cz2 = Math.sin(a) * R2 + sd, rid = 1 - Math.abs(fbm(cx2 * 1.7, cz2 * 1.7, 3) * 2 - 1); const yy = .16 + .6 * (1 - (fbm(cx2, cz2, 5) * .75 + rid * .3)); g.lineTo(x, yy * H); }
      g.lineTo(W, H); g.closePath(); const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.75, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(255,255,255,.2)'); g.fillStyle = gr; g.fill();
      g.globalCompositeOperation = 'source-atop'; const sh = g.createLinearGradient(0, 0, 0, H); sh.addColorStop(0, 'rgba(255,255,255,.0)'); sh.addColorStop(.5, 'rgba(0,0,0,.18)'); sh.addColorStop(1, 'rgba(255,255,255,.35)'); g.fillStyle = sh; g.fillRect(0, 0, W, H); });
    tx.wrapS = T.RepeatWrapping; const m = new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, fog: false, side: T.DoubleSide, color: 0xffffff }); MTN.push(m);
    const r = [420, 640, 900, 1300][ring], h = [70, 120, 170, 240][ring], cyl = new T.Mesh(new T.CylinderGeometry(r, r, h, 96, 1, true), m); cyl.position.set(0, h / 2 - 12, 0); cyl.renderOrder = -10 + -ring; scene.add(cyl); }
  const mistT = ctex(256, 64, g => { const gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.6, 'rgba(255,255,255,.38)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 64); });
  var mistM = new T.MeshBasicMaterial({ map: mistT, transparent: true, depthWrite: false, fog: false, side: T.DoubleSide, color: 0xffffff });
  [330, 560, 800].forEach((r, i) => { const m = new T.Mesh(new T.CylinderGeometry(r, r, 16 + i * 8, 72, 1, true), mistM); m.position.y = 2 + i * 5; m.renderOrder = -9 - i; scene.add(m); }); }

/* ---------------- 地面：草、野花、彎曲石板路、碎石軌道床 ---------------- */
const GX0 = -70, GY0 = -50, GW = 330, GD = 300, PPM = HI ? 7 : 5;
const GDW = F(GY0 + GD) - F(GY0), groundTex = ctex(GW * PPM, Math.round(GDW * PPM), (g, W, H) => {
  const X = x => (x - GX0) * PPM, Y = y => (F(GY0 + GD) - F(y)) * PPM;
  const gr = [['#7fa65e', '#6a9450', '#97b874'], ['#6aa452', '#5a9446', '#82b462'], ['#a8a462', '#958a4c', '#c0b274'], ['#9eaa8e', '#8e9a80', '#b4bca4']][clock.se];
  g.fillStyle = gr[0]; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 9000; i++) { const x = rnd() * W, y = rnd() * H, n = fbm(x / 90, y / 90, 3); g.fillStyle = n > .55 ? gr[2] : n < .42 ? gr[1] : 'rgba(255,255,240,.06)'; g.globalAlpha = .35; g.beginPath(); g.arc(x, y, 4 + rnd() * 14, 0, 6.3); g.fill(); }
  g.globalAlpha = 1; for (let i = 0; i < W * H / 50; i++) { g.fillStyle = rnd() < .5 ? 'rgba(40,70,30,.18)' : 'rgba(255,255,230,.10)'; g.fillRect(rnd() * W, rnd() * H, 1.5, 2 + rnd() * 4); }
  /* 軌道碎石床 */ [[L.trackB, 94], [L.trackA, -70]].forEach(t => { g.fillStyle = '#8a8274'; g.fillRect(X(t[1]), Y(t[0] + 2.6), (260 - t[1]) * PPM, 5.2 * PPM); for (let i = 0; i < 4000; i++) { g.fillStyle = rnd() < .5 ? '#6f685c' : '#a59c8b'; g.fillRect(X(t[1] + rnd() * (260 - t[1])), Y(t[0] - 2.6 + rnd() * 5.2), 2, 2); } });
  /* 建築周圍的石材鋪面 */ const pave = (x, y, w, d) => { g.fillStyle = '#d8cdb8'; g.fillRect(X(x), Y(y + d), w * PPM, d * PPM); };
  L.hq.parts.forEach(p => pave(p[0] - 2.5, p[1] - 2.5, p[2] + 5, p[3] + 5)); [L.hotel, L.dormA, L.dormB].forEach(p => pave(p[0] - 2.5, p[1] - 2.5, p[2] + 5, p[3] + 5)); pave(85, 60, 20, 22);
  /* 彎曲石板路：一塊一塊的石板，邊上一圈薰衣草和白花 */
  const FL = [['#b9a3e3', '#f7f2ff', '#f6b8cf'], ['#9f86d6', '#ffffff', '#f2d36b'], ['#c98a4a', '#e7c26a', '#a95a3a'], ['#d8dccf', '#ffffff', '#c9cfc0']][clock.se];
  L.paths.forEach(pa => { const cv = new T.CatmullRomCurve3(pa.p.map(q => new T.Vector3(q[0], 0, q[1])), false, 'centripetal', .5), len = cv.getLength(), n = Math.ceil(len / .5);
    for (let i = 0; i <= n; i++) { const t = i / n, p = cv.getPointAt(t), tg = cv.getTangentAt(t), nx = -tg.z, ny = tg.x;
      for (let s = -1; s <= 1; s += 2) for (let k = 0; k < 3; k++) { const off = pa.w / 2 + .5 + rnd() * 2.2; g.fillStyle = FL[rnd() * 3 | 0]; g.globalAlpha = .9; g.beginPath(); g.arc(X(p.x + nx * off * s + (rnd() - .5)), Y(p.z + ny * off * s + (rnd() - .5)), (.1 + rnd() * .16) * PPM, 0, 6.3); g.fill(); } }
    g.globalAlpha = 1; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#b9ad94'; g.lineWidth = (pa.w + .5) * PPM; g.beginPath(); for (let i = 0; i <= n; i++) { const p = cv.getPointAt(i / n); i ? g.lineTo(X(p.x), Y(p.z)) : g.moveTo(X(p.x), Y(p.z)); } g.stroke();
    g.strokeStyle = '#e4d9c3'; g.lineWidth = pa.w * PPM; g.stroke();
    const sn = Math.ceil(len / .75); for (let i = 0; i <= sn; i++) { const t = i / sn, p = cv.getPointAt(t), tg = cv.getTangentAt(t), a = Math.atan2(-tg.z, tg.x), cols = Math.max(2, Math.round(pa.w / .8));
      for (let c = 0; c < cols; c++) { const o = (c + .5 - cols / 2) * pa.w / cols + (i % 2) * .2, x = p.x - tg.z * o, y = p.z + tg.x * o; g.save(); g.translate(X(x), Y(y)); g.rotate(a); const sh = 225 + rnd() * 20 | 0; g.fillStyle = `rgb(${sh},${sh - 8},${sh - 24})`; g.fillRect(-.33 * PPM, -pa.w / cols * .44 * PPM, .66 * PPM, pa.w / cols * .88 * PPM); g.restore(); } } });
});
{ const gm = new T.Mesh(new T.PlaneGeometry(GW, GDW).rotateX(-Math.PI / 2), std({ map: groundTex, roughness: .95 })); gm.position.set(wx(GX0 + GW / 2), .01, 110 - (F(GY0) + F(GY0 + GD)) / 2); gm.receiveShadow = true; scene.add(gm);
  /* 圖外接到山谷的草地，邊緣羽化 */ const ft = ctex(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 60, 128, 128, 128); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
  const fm = new T.Mesh(new T.CircleGeometry(520, 48).rotateX(-Math.PI / 2), std({ color: +('0x' + ['6f9e50', '5a9446', '958a4c', '8e9a80'][clock.se]), alphaMap: ft, transparent: true, roughness: 1 })); fm.position.set(wx(95), -.2, wz(90)); fm.receiveShadow = true; scene.add(fm); }

/* ---------------- 立面貼圖：奶油色石材分割、深色窗框、木格柵、暖光窗裡有在上班的人 ---------------- */
function facade(kind) {
  const W = 1024, H = 1024, bays = 4, floors = 4, bw = W / bays, fh = H / floors;
  const wall = { hq: '#e8dfcf', hotel: '#ebe2d2', dorm: '#e4dccd', lobby: '#e8dfcf' }[kind];
  const draw = (g, em) => { g.fillStyle = em ? '#000' : wall; g.fillRect(0, 0, W, H);
    if (!em) { g.strokeStyle = 'rgba(120,100,70,.22)'; g.lineWidth = 2; for (let y = 0; y < H; y += fh / 3) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } for (let x = 0; x < W; x += bw / 2) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
      for (let i = 0; i < 2500; i++) { g.fillStyle = rnd() < .5 ? 'rgba(0,0,0,.03)' : 'rgba(255,255,255,.04)'; g.fillRect(rnd() * W, rnd() * H, 3, 3 + rnd() * 8); } }
    for (let f = 0; f < floors; f++) for (let b = 0; b < bays; b++) { const x0 = b * bw, y0 = f * fh, lit = hsh(b * 7 + f, kind.length) > .3;
      const wood = kind === 'hq' && b % 2 === 1, glassW = kind === 'lobby' ? bw - 12 : kind === 'dorm' ? bw * .56 : bw * .7, gx = x0 + (bw - glassW) / 2, gy = y0 + (kind === 'lobby' ? 6 : fh * .14), gh = kind === 'lobby' ? fh - 12 : fh * .68;
      if (em) { if (lit) { const gr = g.createLinearGradient(0, gy, 0, gy + gh); gr.addColorStop(0, '#ffe2a8'); gr.addColorStop(.5, '#ffc070'); gr.addColorStop(1, '#e88a40'); g.fillStyle = gr; g.fillRect(gx, gy, glassW, gh);
          g.fillStyle = 'rgba(255,245,220,.9)'; g.fillRect(gx + 8, gy + 6, glassW - 16, 5);                                                   // 天花板燈帶
          g.fillStyle = 'rgba(70,40,18,.6)'; const np = kind === 'lobby' ? 3 : 2; for (let p = 0; p < np; p++) { const px = gx + glassW * (.2 + .6 * hsh(b + p * 3, f + 9)); g.beginPath(); g.arc(px, gy + gh * .55, 10, 0, 6.3); g.fill(); g.fillRect(px - 12, gy + gh * .55 + 8, 24, gh * .45 - 8); }
          g.fillStyle = 'rgba(80,50,25,.55)'; g.fillRect(gx, gy + gh * .78, glassW, 6); for (let p = 0; p < 3; p++) { g.fillStyle = 'rgba(50,90,40,.6)'; g.beginPath(); g.arc(gx + 14 + p * glassW * .4, gy + gh * .72, 9, 0, 6.3); g.fill(); } }
        if (wood) { g.fillStyle = '#000'; for (let k = 0; k < 9; k++) g.fillRect(gx + k * glassW / 9, gy, glassW / 18, gh); } continue; }
      /* 窗洞的陰影（立面有厚度） */ g.fillStyle = 'rgba(60,45,30,.35)'; g.fillRect(gx - 6, gy - 8, glassW + 12, gh + 14);
      const gr = g.createLinearGradient(0, gy, 0, gy + gh); gr.addColorStop(0, '#46505c'); gr.addColorStop(1, '#6e6a60'); g.fillStyle = gr; g.fillRect(gx, gy, glassW, gh);
      g.fillStyle = 'rgba(220,230,255,.14)'; g.beginPath(); g.moveTo(gx, gy + gh * .8); g.lineTo(gx + glassW * .55, gy); g.lineTo(gx + glassW * .75, gy); g.lineTo(gx, gy + gh); g.fill();
      g.strokeStyle = '#3a342e'; g.lineWidth = 7; g.strokeRect(gx, gy, glassW, gh); g.lineWidth = 4; g.beginPath(); const mu = kind === 'lobby' ? 3 : 2; for (let k = 1; k < mu; k++) { g.moveTo(gx + glassW * k / mu, gy); g.lineTo(gx + glassW * k / mu, gy + gh); } g.stroke();
      if (wood) { for (let k = 0; k < 9; k++) { g.fillStyle = k % 2 ? '#9a6436' : '#b07a46'; g.fillRect(gx + k * glassW / 9, gy - 8, glassW / 18, gh + 16); } }
      if (kind === 'hq') { g.fillStyle = '#a06a3a'; g.fillRect(x0 + 4, y0, 10, fh); g.fillRect(x0 + bw - 14, y0, 10, fh); }
      if (kind === 'hotel' || kind === 'dorm') { /* 陽台欄杆 */ g.fillStyle = '#2e2a28'; g.fillRect(x0, gy + gh * .62, bw, 5); for (let k = 0; k < 16; k++) g.fillRect(x0 + k * bw / 16, gy + gh * .62, 3, gh * .38); g.fillStyle = 'rgba(40,30,20,.25)'; g.fillRect(x0, gy + gh, bw, 10);
        if (kind === 'hotel') { g.fillStyle = '#9a6a40'; for (let k = 0; k < 5; k++) g.fillRect(x0 + 2 + k * 5, y0, 3, fh); } }
      /* 樓板帶 */ g.fillStyle = 'rgba(255,250,240,.5)'; g.fillRect(x0, y0 + fh - 14, bw, 6); g.fillStyle = 'rgba(80,60,40,.25)'; g.fillRect(x0, y0 + fh - 8, bw, 8); } };
  const map = ctex(W, H, g => draw(g, 0)), em = ctex(W, H, g => draw(g, 1)); [map, em].forEach(t => { t.wrapS = t.wrapT = T.RepeatWrapping; });
  return std({ map, emissiveMap: em, emissive: 0xffffff, emissiveIntensity: 0, roughness: .8 });
}
const FAC = { hq: facade('hq'), hotel: facade('hotel'), dorm: facade('dorm'), lobby: facade('lobby') };
/* 一面牆：從 (x0,y0) 到 (x1,y1)（圖上座標），高 h，開間寬 bw、層高 fh；法線朝外（離 cx,cy 遠的那邊） */
function wall(x0, y0, x1, y1, base, h, m, bw, fh, cx, cy) {
  const len = Math.hypot(x1 - x0, y1 - y0), g = new T.PlaneGeometry(len, h), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * len / (bw * 4), uv.getY(i) * h / (fh * 4));
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2; let nx = y1 - y0, ny = -(x1 - x0); if (nx * (mx - cx) + ny * (my - cy) < 0) { nx = -nx; ny = -ny; }
  const m3 = new T.Mesh(g, m); m3.position.set(wx(mx), base + h / 2, wz(my)); m3.rotation.y = Math.atan2(nx, -ny); m3.castShadow = m3.receiveShadow = true; scene.add(m3); return m3;
}
const ring4 = (x, y, w, d) => [[x, y, x + w, y], [x + w, y, x + w, y + d], [x + w, y + d, x, y + d], [x, y + d, x, y]];
const CREAM = mat(0xe3d9c6), SLAB = mat(0xf0e8da), DARK = mat(0x2c2a2a), WOOD = mat(0x8a5a34), ROOF = mat(0x4a4e57, { roughness: .5, metalness: .35 });
/* 一棟樓：一樓（可指定玻璃大廳）＋上面幾層；每層樓板外凸一圈，看得出厚度 */
function building(x, y, w, d, floors, fh, kind, gf) {
  const cx = x + w / 2, cy = y + d / 2, bw = kind === 'dorm' ? 3.4 : 3.8; let top = 0;
  ring4(x, y, w, d).forEach(s => wall(s[0], s[1], s[2], s[3], 0, gf, FAC[kind === 'hq' ? 'lobby' : kind], bw, gf, cx, cy)); top = gf;
  ring4(x, y, w, d).forEach(s => wall(s[0], s[1], s[2], s[3], top, (floors - 1) * fh, FAC[kind], bw, fh, cx, cy));
  pbox(x + .05, y + .05, w - .1, d - .1, 0, gf + (floors - 1) * fh - .05, mat(0x5a5248));
  for (let f = 0; f < floors; f++) { const yy = f === 0 ? gf : gf + f * fh; pbox(x - .35, y - .35, w + .7, d + .7, yy - .28, yy + (f === floors - 1 ? .35 : 0), f === floors - 1 ? CREAM : SLAB); }
  return gf + (floors - 1) * fh + .35;
}
function hipRoof(w, d, hh, eave) { const g = new T.BufferGeometry(), a = w / 2, b = d / 2, r = Math.max(0, a - b);
  const v = [-a, 0, -b, a, 0, -b, a, 0, b, -a, 0, b, -r, hh, 0, r, hh, 0]; const idx = [0, 5, 4, 0, 1, 5, 1, 2, 5, 2, 4, 5, 2, 3, 4, 3, 0, 4];
  g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(idx); const ng = g.toNonIndexed(); ng.computeVertexNormals(); return ng; }
const roofTex = ctex(256, 256, (g, W, H) => { g.fillStyle = '#6a707c'; g.fillRect(0, 0, W, H); for (let x = 0; x < W; x += 16) { g.fillStyle = '#3e424a'; g.fillRect(x, 0, 3, H); g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(x + 3, 0, 2, H); } });
roofTex.wrapS = roofTex.wrapT = T.RepeatWrapping;
function pitched(x, y, w, d, base, hh, col) { const g = hipRoof(w + 2.4, d + 2.4, hh), p = g.attributes.position, uv = []; for (let i = 0; i < p.count; i++) uv.push(p.getX(i) / 4, p.getZ(i) / 4 + p.getY(i) / 4); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  const m = new T.Mesh(g, std({ map: roofTex, color: col || 0xffffff, roughness: .55, metalness: .1, side: T.DoubleSide })); m.position.set(wx(x + w / 2), base, wz(y + d / 2)); m.castShadow = true; m.receiveShadow = true; scene.add(m);
  pbox(x - 1.2, y - 1.2, w + 2.4, d + 2.4, base - .35, base, DARK); }

/* ---------------- 總部：U 字型五層，開口朝月台；一樓整面玻璃大廳；屋頂花園、櫻花、太陽能板 ---------------- */
const HQ = L.hq, HQF = 3.9, HQG = 4.6; let hqTop = 0;
HQ.parts.forEach((p, i) => { hqTop = building(p[0], p[1], p[2], p[3], HQ.floors, HQF, 'hq', HQG);
  /* 屋頂：女兒牆玻璃欄杆、草皮、灌木、小樹，主棟排太陽能板 */
  const x0 = p[0] + .8, y0 = p[1] + .8, w = p[2] - 1.6, d = p[3] - 1.6; pbox(x0, y0, w, d, hqTop, hqTop + .3, mat(0x7da862));
  ring4(p[0] - .3, p[1] - .3, p[2] + .6, p[3] + .6).forEach(s => { const l = Math.hypot(s[2] - s[0], s[3] - s[1]); box(s[0] === s[2] ? .08 : l, 1.1, s[0] === s[2] ? l : .08, std({ color: 0xbcd0d8, transparent: true, opacity: .35, roughness: .1 }), wx((s[0] + s[2]) / 2), hqTop + .9, wz((s[1] + s[3]) / 2)); });
  for (let k = 0; k < w * d / 22; k++) { const bx = x0 + 1 + rnd() * (w - 2), by = y0 + 1 + rnd() * (d - 2); if (i === 0 && by < y0 + d * .55 && bx > x0 + 8 && bx < x0 + w - 8) continue; const s = .5 + rnd() * .9; const b = new T.Mesh(new T.IcosahedronGeometry(s, 1), mat([0x5f8f4a, 0x7aa65a, 0x9ab86a, 0xb8a0d8][rnd() * 4 | 0], { flatShading: true })); b.position.set(wx(bx), hqTop + .3 + s * .6, wz(by)); b.castShadow = true; scene.add(b); }
  const panels = i === 0 ? [[p[0] + 10, p[1] + 3, 4, 3], [p[0] + 38, p[1] + 3, 4, 3]] : [[p[0] + 5, p[1] + 6, 3, 2]];
  panels.forEach(a => { for (let r = 0; r < a[3]; r++) for (let c = 0; c < a[2]; c++) { const pn = box(3.2, .1, 2, mat(0x1e2c48, { roughness: .2, metalness: .7 }), wx(a[0] + c * 3.5), hqTop + 1.1, wz(a[1] + r * 2.6)); pn.rotation.x = .3; pbox(a[0] + c * 3.5 - .1, a[1] + r * 2.6 - .1, .2, .2, hqTop + .3, hqTop + 1, DARK); } }); });
/* 屋頂上的樹（櫻花與綠樹），像圖上一樣從屋頂冒出來 */ const ROOFTREES = [[70, 74, 1], [80, 66, 0], [112, 76, 0], [120, 66, 1], [72, 46, 0], [86, 52, 1], [118, 50, 0]];
/* 大門：主棟北面正中，玻璃門、深色雨庇、兩盞燈；庭院裡一圈長凳 */
pbox(87, 60.1, 16, 4.2, HQG + .2, HQG + .55, DARK); [[87.4, 63.9], [102.3, 63.9]].forEach(q => pbox(q[0], q[1], .3, .3, 0, HQG + .2, DARK)); GLOW.push([wx(91), HQG - .4, wz(63)], [wx(99), HQG - .4, wz(63)]);
/* 立面上的雲朵標誌：左翼（東翼）北面上方 */
{ const cl = ctex(512, 256, g => { g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(0, 0, 512, 256); g.strokeStyle = '#b8aa8c'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(90, 190); g.lineTo(420, 190); g.arc(400, 150, 42, Math.PI * .5, -Math.PI * .5, true); g.arc(310, 110, 70, 0, -Math.PI, true); g.arc(190, 140, 52, -Math.PI * .2, -Math.PI * 1.1, true); g.arc(110, 160, 32, -Math.PI * .5, Math.PI * .5, true); g.stroke(); });
  const m = new T.Mesh(new T.PlaneGeometry(6, 3), new T.MeshStandardMaterial({ map: cl, transparent: true, roughness: .9 })); m.position.set(wx(116), HQG + 3 * HQF + 1.6, wz(80) - .08); m.rotation.y = Math.PI; scene.add(m); }

/* ---------------- 飯店（右）：長條三層、連續陽台、深色低斜屋頂、入口雨庇 ---------------- */
{ const h = L.hotel, top = building(h[0], h[1], h[2], h[3], 3, 3.6, 'hotel', 3.8); pitched(h[0], h[1], h[2], h[3], top, 3.4, 0xe8ecf4);
  pbox(19, 91.6, 12, 3.6, 3.6, 3.95, DARK); pitched(19.2, 92, 11.6, 3.2, 3.95, .8); [[19.4, 95.2], [30.3, 95.2]].forEach(q => pbox(q[0], q[1], .3, .3, 0, 3.6, WOOD)); GLOW.push([wx(22), 3.2, wz(94)], [wx(28), 3.2, wz(94)]); }
/* ---------------- 宿舍（左前、左後）：四層、陽台、深色斜屋頂 ---------------- */
[L.dormA, L.dormB].forEach((d, k) => { const top = building(d[0], d[1], d[2], d[3], 4, 3.3, 'dorm', 3.6); pitched(d[0], d[1], d[2], d[3], top, 3.6, 0xeef0f6);
  const ex = d[0] + d[2] * .62; pbox(ex - 3, d[1] + d[3] - .2, 6, 2.8, 3.2, 3.5, DARK); GLOW.push([wx(ex), 2.9, wz(d[1] + d[3] + 1.2)]); });

/* ---------------- 月台、雨棚、軌道 ---------------- */
const PF = L.platform;
{ const pt = ctex(1024, 128, (g, W, H) => { g.fillStyle = '#d9cfbd'; g.fillRect(0, 0, W, H); for (let x = 0; x < W; x += 16) for (let y = 0; y < H; y += 16) { const s = 205 + rnd() * 30 | 0; g.fillStyle = `rgb(${s},${s - 8},${s - 22})`; g.fillRect(x + 1, y + 1, 14, 14); } g.fillStyle = '#e8c24a'; g.fillRect(0, 6, W, 6); g.fillRect(0, H - 12, W, 6); });
  pt.wrapS = T.RepeatWrapping; pt.repeat.set(PF[2] / 12, 1); const top = new T.Mesh(new T.BoxGeometry(PF[2], PH, PF[3]), [CREAM, CREAM, std({ map: pt, roughness: .7 }), CREAM, mat(0xbcb09a), mat(0xbcb09a)]); top.position.set(wx(PF[0] + PF[2] / 2), PH / 2, wz(PF[1] + PF[3] / 2)); top.receiveShadow = top.castShadow = true; scene.add(top);
  /* 南邊下到步道的緩坡 */ const rp = new T.Mesh(new T.BoxGeometry(8, .2, 4.4), CREAM); rp.position.set(wx(90), PH / 2, wz(149.6)); rp.rotation.x = -Math.atan2(PH, 4); scene.add(rp); pbox(84.6, 147.3, 1.2, 4.2, 0, PH, CREAM); pbox(94.2, 147.3, .1, 4.2, 0, PH, CREAM);
  /* 長凳、燈柱、站名牌 */ for (let x = PF[0] + 12; x < PF[0] + PF[2] - 6; x += 22) { pbox(x, 158.5, 2.6, .6, PH, PH + .45, WOOD); pbox(x, 159, 2.6, .1, PH + .45, PH + 1, WOOD); }
  for (let x = PF[0] + 4; x < PF[0] + PF[2]; x += 14) { pbox(x - .1, 161.8, .2, .2, PH, PH + 3.6, DARK); LAMPS.push([wx(x), PH + 3.7, wz(161.9)]); }
  const sg = ctex(512, 128, (g, W, H) => { g.fillStyle = '#2c2a2a'; g.fillRect(0, 0, W, H); g.fillStyle = '#f2e6cc'; g.font = '600 64px "Noto Serif TC","Noto Sans TC",serif'; g.textAlign = 'center'; g.fillText('餘 裕 之 境', W / 2, 86); });
  const sgn = new T.Mesh(new T.PlaneGeometry(4.2, 1.05), std({ map: sg, emissive: 0x332a1a, roughness: .6 })); sgn.position.set(wx(78), PH + 2.6, wz(160.5)); sgn.rotation.y = Math.PI; scene.add(sgn); pbox(75.9, 160.3, .15, .15, PH, PH + 3.2, DARK); pbox(80, 160.3, .15, .15, PH, PH + 3.2, DARK); }
/* 雨棚：蓋在夜航那條軌道上，木柱木樑、深色金屬屋面、屋簷下一排暖燈 */
{ const x0 = 95, x1 = 236, yS = 139.2, yN = 147.6, rh = 6.4; for (let x = x0; x <= x1; x += 9) { pbox(x - .2, yS - .2, .4, .4, 0, rh, WOOD); pbox(x - .2, yN - .2, .4, .4, 0, rh + .35, WOOD); pbox(x - .12, yS, .24, yN - yS, rh - .1, rh + .25, WOOD); LAMPS.push([wx(x + 4.5), rh - .5, wz(yN - .4)]); }
  const rf = box(x1 - x0 + 4, .25, yN - yS + 3, std({ map: roofTex, roughness: .5, metalness: .35 }), wx((x0 + x1) / 2), rh + .55, wz((yS + yN) / 2)); rf.rotation.x = .08; rf.material.map = roofTex.clone(); rf.material.map.repeat.set(10, 1); rf.material.map.needsUpdate = true;
  pbox(x0 - 2, yN + 1.2, x1 - x0 + 4, .35, rh + .2, rh + .9, WOOD); }
/* 軌道：枕木＋兩條鋼軌；近的那條進右邊車庫，遠的那條在車頭前收尾（車擋） */
{ const sl = []; [[95, 260, L.trackB], [-70, 260, L.trackA]].forEach(t => { for (let x = t[0]; x < t[1]; x += .65) sl.push([wx(x), .1, wz(t[2])]); });
  const im = new T.InstancedMesh(new T.BoxGeometry(.25, .16, 2.6), mat(0x4a3a2c), sl.length), m4 = new T.Matrix4(); sl.forEach((p, i) => im.setMatrixAt(i, m4.makeTranslation(p[0], p[1], p[2]))); im.receiveShadow = true; scene.add(im);
  [[95, 260, L.trackB], [-70, 260, L.trackA]].forEach(t => [-.72, .72].forEach(o => box(t[1] - t[0], .14, .1, mat(0x9a9590, { metalness: .85, roughness: .3 }), wx((t[0] + t[1]) / 2), .25, wz(t[2]) + o)));
  pbox(94, L.trackB - 1.2, .8, 2.4, 0, 1.2, mat(0x6a2a24)); }

/* ---------------- 夜航：深炭灰車身、紫紅腰帶、圓弧車頂、整排暖窗；車頭朝右（西） ---------------- */
{ const body = std({ color: 0x6a6472, roughness: .32, metalness: .15, emissive: 0x1a1620 }), roofM = std({ color: 0x77727e, roughness: .45, metalness: .1 }), stripe = std({ color: 0x9a3a86, roughness: .4, metalness: .3, emissive: 0x2a0a22 }), winM = std({ color: 0x2a2a30, emissive: 0xffbd70, emissiveIntensity: 0, roughness: .15 }); FAC.win = winM;
  const zc = wz(L.trackB), X0 = L.trainX;
  for (let c = 0; c < 7; c++) { const x0 = X0 + 2 + c * 20.6, xm = x0 + 10; box(20, 2.9, 3, body, wx(xm), 2.35, zc);
    const rf = new T.Mesh(new T.CylinderGeometry(1.5, 1.5, 20, 20, 1, false, 0, Math.PI), roofM); rf.rotation.z = Math.PI / 2; rf.position.set(wx(xm), 3.8, zc); rf.scale.set(1, 1, .4); rf.castShadow = true; scene.add(rf);
    box(20.05, .18, 3.04, stripe, wx(xm), 1.55, zc); box(20.05, .07, 3.04, stripe, wx(xm), 3.45, zc);
    for (let k = 0; k < 6; k++) [-1, 1].forEach(s => box(2.2, 1.15, .06, winM, wx(x0 + 2.4 + k * 3.1), 2.6, zc + s * 1.51));
    [-1, 1].forEach(s => box(.9, 2.1, .06, mat(0x1e1c22), wx(x0 + .9), 2.1, zc + s * 1.51));
    box(2.4, .5, 1.6, mat(0x55535a, { metalness: .5, roughness: .4 }), wx(xm - 5), 4.35, zc); box(2.4, .5, 1.6, mat(0x55535a, { metalness: .5, roughness: .4 }), wx(xm + 5), 4.35, zc);
    [3, 17].forEach(dx => { box(2.6, .7, 2.4, mat(0x161616), wx(x0 + dx), .75, zc); [-1, 1].forEach(s => [-.7, .7].forEach(o => { const w = new T.Mesh(new T.CylinderGeometry(.45, .45, .12, 14), mat(0x2a2a2a, { metalness: .6 })); w.rotation.x = Math.PI / 2; w.position.set(wx(x0 + dx + o), .55, zc + s * 1.2); scene.add(w); })); });
    if (c) box(.7, 2.4, 2.4, mat(0x18181a), wx(x0 - .3), 2.2, zc);
    if (c === 0) { /* 車頭：往右收成圓弧，大片擋風玻璃、兩盞頭燈 */
      const nose = new T.Mesh(new T.SphereGeometry(1.5, 20, 14, 0, Math.PI, 0, Math.PI), body); nose.rotation.y = -Math.PI / 2; nose.scale.set(1.6, 1.15, 1); nose.position.set(wx(x0), 2.45, zc); nose.castShadow = true; scene.add(nose);
      const ws = new T.Mesh(new T.SphereGeometry(1.52, 20, 10, -Math.PI * .32, Math.PI * .64, Math.PI * .18, Math.PI * .25), std({ color: 0x141820, roughness: .05, metalness: .8, emissive: 0x3a2a18, emissiveIntensity: .6 })); ws.rotation.y = -Math.PI / 2; ws.scale.set(1.62, 1.17, 1.01); ws.position.set(wx(x0), 2.45, zc); scene.add(ws);
      [-.8, .8].forEach(o => { const hl = new T.Mesh(new T.SphereGeometry(.16, 10, 8), new T.MeshBasicMaterial({ color: 0xfff1d0 })); hl.position.set(wx(x0 - 2.2), 1.75, zc + o); scene.add(hl); GLOW.push([wx(x0 - 2.3), 1.75, zc + o]); }); } } }

/* ---------------- 車庫（右前）：石牆、木板上牆、深色雙坡屋頂與天窗，東面大門敞開，裡面亮著工作燈 ---------------- */
{ const s = L.shed, x0 = s[0], y0 = s[1], w = s[2], d = s[3], H = 6.8;
  const st = ctex(512, 256, (g, W, H2) => { g.fillStyle = '#d6ccb8'; g.fillRect(0, 0, W, H2); for (let y = 0; y < H2; y += 24) for (let x = (y / 24 % 2) * 30; x < W; x += 60) { const c = 190 + rnd() * 40 | 0; g.fillStyle = `rgb(${c},${c - 8},${c - 22})`; g.fillRect(x + 2, y + 2, 56, 20); } g.fillStyle = '#7a5a3c'; g.fillRect(0, 0, W, H2 * .45); for (let x = 0; x < W; x += 14) { g.fillStyle = x % 28 ? '#6a4a30' : '#86603e'; g.fillRect(x, 0, 12, H2 * .45); } });
  const sm = std({ map: st, roughness: .85, color: 0xd8d4cc }); [[x0, y0, x0 + w, y0], [x0, y0 + d, x0 + w, y0 + d], [x0, y0, x0, y0 + d]].forEach(q => wall(q[0], q[1], q[2], q[3], 0, H, sm, 10, H / 4, x0 + w / 2, y0 + d / 2));
  /* 東面山牆與大門框 */ pbox(x0 + w - .5, y0, .5, 2, 0, H, CREAM); pbox(x0 + w - .5, y0 + d - 2, .5, 2, 0, H, CREAM); pbox(x0 + w - .5, y0, .5, d, H - 1, H, mat(0x4e3e30));
  { const g = new T.BufferGeometry(), v = [x0 + w, H, y0 - 1, x0 + w, H, y0 + d + 1, x0 + w, H + 4.2, y0 + d / 2]; g.setAttribute('position', new T.Float32BufferAttribute(v.map((q, i) => i % 3 === 0 ? wx(q) : i % 3 === 2 ? wz(q) : q), 3)); g.computeVertexNormals(); const gm = new T.Mesh(g, std({ color: 0x4e3e30, side: T.DoubleSide })); scene.add(gm); }
  { const g = new T.BufferGeometry(), v = [x0, H, y0 - 1, x0, H, y0 + d + 1, x0, H + 4.2, y0 + d / 2]; g.setAttribute('position', new T.Float32BufferAttribute(v.map((q, i) => i % 3 === 0 ? wx(q) : i % 3 === 2 ? wz(q) : q), 3)); g.computeVertexNormals(); scene.add(new T.Mesh(g, std({ color: 0xd6ccb8, side: T.DoubleSide }))); }
  const a = Math.atan2(4.2, d / 2 + 1), sl = Math.hypot(4.2, d / 2 + 1); [-1, 1].forEach(sg => { const r = new T.Mesh(new T.BoxGeometry(w + 2, .25, sl + .4), std({ map: roofTex, roughness: .45, metalness: .35 })); r.position.set(wx(x0 + w / 2), H + 2.1, wz(y0 + d / 2 + sg * (d / 4 + .5))); r.rotation.x = -sg * a; r.castShadow = true; scene.add(r);
    for (let k = 0; k < 3; k++) { const sk = new T.Mesh(new T.BoxGeometry(2.6, .1, 1.8), std({ color: 0xb8d0e0, roughness: .1, metalness: .4, emissive: 0x332211 })); sk.position.set(wx(x0 + 8 + k * 11), H + 2.25, wz(y0 + d / 2 + sg * (d / 4 + .5))); sk.rotation.x = -sg * a; scene.add(sk); } });
  /* 裡面：工作台、暖燈 */ pbox(x0 + 4, y0 + 2, 10, 1.2, 0, 1, WOOD); pbox(x0 + 1, y0 + .6, w - 2, .2, 0, H - .5, std({ color: 0x3a2a1e, emissive: 0xffa050, emissiveIntensity: .25 }));
  GLOW.push([wx(x0 + w - .2), H - 1.6, wz(y0 + 1.5)], [wx(x0 + w - .2), H - 1.6, wz(y0 + d - 1.5)], [wx(x0 + w / 2), H - .8, wz(y0 + d / 2)]); }

/* ---------------- 雨水花園：不規則的池、石頭、蘆葦、薰衣草、踏石 ---------------- */
let WATER;
{ const sh = new T.Shape(L.pond.map(p => new T.Vector2(wx(p[0]), -wz(p[1])))); const wg = new T.ShapeGeometry(sh, 24).rotateX(-Math.PI / 2);
  WATER = std({ color: 0x4f6f7a, roughness: .04, metalness: .55 }); const w = new T.Mesh(wg, WATER); w.position.y = .08; scene.add(w);
  const cx = 73, cy = 96, rk = []; L.pond.forEach((p, i) => { const q = L.pond[(i + 1) % L.pond.length]; for (let t = 0; t < 1; t += .2) rk.push([mix(p[0], q[0], t), mix(p[1], q[1], t)]); });
  rk.forEach(p => { const s = .5 + rnd() * 1.1, st = new T.Mesh(new T.DodecahedronGeometry(s, 1), mat([0x9a948a, 0x8a857c, 0xa8a196][rnd() * 3 | 0], { flatShading: true })); st.scale.y = .6; st.position.set(wx(p[0] + (p[0] - cx) * .04), s * .25, wz(p[1] + (p[1] - cy) * .04)); st.rotation.y = rnd() * 6; st.castShadow = st.receiveShadow = true; scene.add(st); });
  const RE = [], LV = []; for (let i = 0; i < 1600; i++) { const a = rnd() * 6.283, r = 7 + rnd() * 9, x = cx + Math.cos(a) * r * 1.35, y = cy + Math.sin(a) * r; (rnd() < .55 ? RE : LV).push([x, y]); }
  const m4 = new T.Matrix4(), sc = new T.Vector3(), qq = new T.Quaternion(), pp = new T.Vector3();
  const reeds = new T.InstancedMesh(new T.ConeGeometry(.05, 1.5, 3).translate(0, .75, 0), mat(0x8fae62), RE.length); RE.forEach((p, i) => reeds.setMatrixAt(i, m4.compose(pp.set(wx(p[0]), 0, wz(p[1])), qq.setFromEuler(new T.Euler((rnd() - .5) * .3, rnd() * 6, (rnd() - .5) * .3)), sc.set(1, .6 + rnd() * .9, 1)))); scene.add(reeds);
  const lav = new T.InstancedMesh(new T.IcosahedronGeometry(.22, 0), mat([0x9a82d0, 0x8a76c4, 0xc49a4a, 0xbfc4b8][clock.se]), LV.length); LV.forEach((p, i) => lav.setMatrixAt(i, m4.compose(pp.set(wx(p[0]), .3 + rnd() * .3, wz(p[1])), qq.identity(), sc.set(1, 1.6, 1)))); scene.add(lav);
  [[78, 104], [80, 100], [79, 96]].forEach(p => { const s = new T.Mesh(new T.CylinderGeometry(.6, .65, .2, 10), mat(0xcfc6b4)); s.position.set(wx(p[0]), .14, wz(p[1])); scene.add(s); }); }

/* ---------------- 路燈：步道兩旁的木柱矮燈 ---------------- */
L.paths.slice(0, 5).forEach(pa => { const cv = new T.CatmullRomCurve3(pa.p.map(q => new T.Vector3(q[0], 0, q[1])), false, 'centripetal', .5), len = cv.getLength();
  for (let d = 4, k = 0; d < len - 2; d += 9, k++) { const t = d / len, p = cv.getPointAt(t), tg = cv.getTangentAt(t), s = k % 2 ? 1 : -1, o = pa.w / 2 + .6, x = p.x - tg.z * o * s, y = p.z + tg.x * o * s;
    pbox(x - .1, y - .1, .2, .2, 0, 1.1, mat(0x3a2a20)); LAMPS.push([wx(x), 1.15, wz(y)]); } });

/* ---------------- 樹：主幹、分枝、一團一團的樹冠（亮面朝東邊的太陽），櫻花；遠處的松林 ---------------- */
const SOLID = [];                                                               // 走路時擋人的方塊（圖上 x0, y0, x1, y1）
HQ.parts.forEach(p => SOLID.push([p[0], p[1], p[0] + p[2], p[1] + p[3]])); [L.hotel, L.dormA, L.dormB, L.shed].forEach(p => SOLID.push([p[0], p[1], p[0] + p[2], p[1] + p[3]]));
const NOTREE = SOLID.map(r => [r[0] - 4, r[1] - 4, r[2] + 4, r[3] + 4]).concat([[56, 82, 90, 108], [-70, 140, 260, 172], [30, 140, 170, 230], [84, 56, 106, 84]]);
const inR = (x, y, r) => x > r[0] && x < r[2] && y > r[1] && y < r[3];
const pathD = (() => { const pts = []; L.paths.forEach(pa => { const cv = new T.CatmullRomCurve3(pa.p.map(q => new T.Vector3(q[0], 0, q[1])), false, 'centripetal', .5); cv.getSpacedPoints(Math.ceil(cv.getLength() / 2)).forEach(p => pts.push([p.x, p.z, pa.w])); }); return (x, y) => pts.reduce((m, p) => Math.min(m, Math.hypot(p[0] - x, p[1] - y) - p[2] / 2), 1e9); })();
const TREES = [];
for (let i = 0; i < 4000 && TREES.length < 210; i++) { const x = -60 + rnd() * 310, y = -40 + rnd() * 222; if (NOTREE.some(r => inR(x, y, r)) || pathD(x, y) < 2.5) continue; if (x > 30 && x < 200 && y > 60 && y < 140 && rnd() < .5) continue; TREES.push([x, y, .85 + rnd() * .55, rnd() < .12 ? 1 : 0]); }
[[52, 125, 1.1, 0], [104, 120, 1.05, 0], [110, 98, 1, 0], [84, 116, 1.1, 0], [44, 96, 1.1, 0], [140, 110, 1.1, 0], [190, 104, 1.25, 1], [128, 92, 1, 0], [58, 72, 1.1, 0], [36, 120, 1.2, 0], [150, 128, 1.15, 0], [178, 120, 1, 0]].forEach(t => TREES.push(t));
const roofTrees = ROOFTREES.map(t => [t[0], t[1], .55, t[2], hqTop + .3]);
{ const all = TREES.map(t => [t[0], t[1], t[2], t[3], 0]).concat(roofTrees), m4 = new T.Matrix4(), q = new T.Quaternion(), s = new T.Vector3(), p = new T.Vector3(), c = new T.Color();
  const trunkG = new T.CylinderGeometry(.16, .32, 5, 7).translate(0, 2.5, 0), crownG = new T.SphereGeometry(1, 14, 10); { const pa = crownG.attributes.position; for (let i = 0; i < pa.count; i++) { const v = new T.Vector3().fromBufferAttribute(pa, i), n = .8 + .4 * vn(v.x * 2.3 + 5, v.y * 2.3 + v.z * 1.7); v.multiplyScalar(n); pa.setXYZ(i, v.x, v.y, v.z); } crownG.computeVertexNormals(); }
  const CL = 9, trunk = new T.InstancedMesh(trunkG, mat(0x5e4430), all.length * 3), crown = new T.InstancedMesh(crownG, std({ roughness: .9 }), all.length * CL);
  const TC = [[0x8fbf62, 0xf3bccd], [0x5f8a44, 0x7da35a], [0x6f9a4a, 0xc98a4a], [0x76925e, 0xf0c8d4]][clock.se];   // 台灣的秋冬樹多半還是綠的：秋天只點綴少數暖色、冬末有早開的櫻
  let ti = 0; all.forEach((t, i) => { const k = t[2], bx = wx(t[0]), bz = wz(t[1]), by = t[4], H = 5.5 * k * (.9 + rnd() * .3);
    trunk.setMatrixAt(ti++, m4.compose(p.set(bx, by, bz), q.identity(), s.set(k, H / 5, k)));
    for (let b = 0; b < 2; b++) { const a = rnd() * 6.28; trunk.setMatrixAt(ti++, m4.compose(p.set(bx, by + H * .55, bz), q.setFromEuler(new T.Euler(Math.cos(a) * .7, 0, Math.sin(a) * .7)), s.set(k * .5, k * .55, k * .5))); }
    for (let j = 0; j < CL; j++) { const a = j / CL * 6.28 + rnd(), r = j === 0 ? 0 : (1 + rnd() * 1.4) * k, yy = H + (j === 0 ? 1.4 * k : (rnd() - .3) * 2.2 * k), sz = (j === 0 ? 2.3 : 1.2 + rnd() * .9) * k;
      crown.setMatrixAt(i * CL + j, m4.compose(p.set(bx + Math.cos(a) * r, by + yy, bz + Math.sin(a) * r), q.setFromEuler(new T.Euler(rnd(), rnd() * 6, 0)), s.set(sz, sz * .82, sz)));
      crown.setColorAt(i * CL + j, c.set(TC[t[3]]).multiplyScalar(.8 + rnd() * .3).lerp(C(0xfff2c0), (yy / (H + 2 * k) - .5) * .15)); } });
  trunk.count = ti; trunk.castShadow = crown.castShadow = true; crown.receiveShadow = true; scene.add(trunk, crown);
  /* 遠處的松林：一圈深綠的錐形樹，把園區包起來 */ const PN = []; for (let i = 0; i < 1500; i++) { const a = rnd() * 6.283, r = 190 + rnd() * 200, x = 95 + Math.cos(a) * r * 1.2, y = 80 + Math.sin(a) * r; if (y > 175 && Math.abs(x - 95) < 160) continue; PN.push([x, y, 1 + rnd()]); }
  const pg = new T.ConeGeometry(2.4, 9, 7).translate(0, 5.5, 0), pine = new T.InstancedMesh(pg, std({ roughness: .9 }), PN.length); PN.forEach((t, i) => { pine.setMatrixAt(i, m4.compose(p.set(wx(t[0]), 0, wz(t[1])), q.identity(), s.set(t[2], t[2] * (1 + rnd() * .5), t[2]))); pine.setColorAt(i, c.set(rnd() < .5 ? 0x2f5236 : 0x3f6a44).multiplyScalar(.85 + rnd() * .3)); }); scene.add(pine); }

let FRAME_TREE = null;
/* 灌木叢：沿步道、樓腳、池邊一團一團 */
{ const SH = []; for (let i = 0; i < 6000 && SH.length < 520; i++) { const x = -40 + rnd() * 260, y = -20 + rnd() * 160, d = pathD(x, y); if (NOTREE.slice(0, 6).some(r => inR(x, y, [r[0] + 2.5, r[1] + 2.5, r[2] - 2.5, r[3] - 2.5])) || d < .8 || d > 4.5 && !SOLID.some(r => inR(x, y, [r[0] - 4, r[1] - 4, r[2] + 4, r[3] + 4]))) continue; if (SOLID.some(r => inR(x, y, [r[0] - 1, r[1] - 1, r[2] + 1, r[3] + 1]))) continue; SH.push([x, y]); }
  const m4 = new T.Matrix4(), q = new T.Quaternion(), sc = new T.Vector3(), pp = new T.Vector3(), c = new T.Color(), sm = new T.InstancedMesh(new T.SphereGeometry(1, 10, 8), std({ roughness: .9 }), SH.length * 3); let n = 0;
  SH.forEach(p => { for (let j = 0; j < 3; j++) { const s2 = .5 + rnd() * .6; sm.setMatrixAt(n, m4.compose(pp.set(wx(p[0] + (rnd() - .5) * 1.4), s2 * .5, wz(p[1] + (rnd() - .5) * 1.4)), q, sc.set(s2 * 1.2, s2 * .8, s2 * 1.2))); sm.setColorAt(n++, c.set([0x5f8a40, 0x739a4a, 0x8aa858, 0x9a86c8, 0xe8d8e0][rnd() < .82 ? rnd() * 3 | 0 : 3 + (rnd() * 2 | 0)]).multiplyScalar(.85 + rnd() * .3)); } });
  sm.castShadow = true; sm.receiveShadow = true; scene.add(sm); }
/* ---------------- 前景（鏡頭腳邊）：苔石、蕨、白色小花、左上探進畫面的樹枝 ---------------- */
{ const moss = (s) => { const g = new T.DodecahedronGeometry(s, 2), pa = g.attributes.position, col = []; for (let i = 0; i < pa.count; i++) { const v = new T.Vector3().fromBufferAttribute(pa, i); v.multiplyScalar(.85 + .3 * vn(v.x * .8 + 3, v.z * .8 + v.y)); pa.setXYZ(i, v.x, v.y * .62, v.z); const m = sstep(.1, .6, v.y / s); col.push(mix(.55, .42, m), mix(.52, .55, m), mix(.46, .3, m)); } g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g; };
  [[121, 171.5, 4.2], [113, 172.5, 2.4], [130, 174, 3.6], [69, 171, 3.8], [77, 172.5, 2.2], [60, 174, 3.4], [96, 178, 1.8]].forEach(r => { const m = new T.Mesh(moss(r[2]), std({ vertexColors: true, roughness: .95 })); m.position.set(wx(r[0]), r[2] * .25, wz(r[1])); m.rotation.y = rnd() * 6; m.castShadow = m.receiveShadow = true; scene.add(m); });
  const FN = []; for (let i = 0; i < 420; i++) { const x = 50 + rnd() * 90, y = 168.6 + rnd() * 16; if (rnd() < .4 && Math.abs(x - 95) < 22 && y < 176) continue; FN.push([x, y]); }
  const fg = new T.PlaneGeometry(.5, 1.8).translate(0, .9, 0), m4 = new T.Matrix4(), q = new T.Quaternion(), s = new T.Vector3(), p = new T.Vector3(), c = new T.Color();
  const fern = new T.InstancedMesh(fg, std({ side: T.DoubleSide, roughness: .9 }), FN.length * 5); FN.forEach((f, i) => { for (let j = 0; j < 5; j++) { fern.setMatrixAt(i * 5 + j, m4.compose(p.set(wx(f[0]), 0, wz(f[1])), q.setFromEuler(new T.Euler(.7 + rnd() * .5, j / 5 * 6.28 + rnd(), 0, 'YXZ')), s.setScalar(.45 + rnd() * .5))); fern.setColorAt(i * 5 + j, c.set(rnd() < .5 ? 0x5a8a3c : 0x76a24e)); } }); scene.add(fern);
  const WF = new T.InstancedMesh(new T.SphereGeometry(.09, 6, 4), new T.MeshBasicMaterial({ color: 0xfaf6ee }), 700); for (let i = 0; i < 700; i++) WF.setMatrixAt(i, m4.makeTranslation(wx(50 + rnd() * 90), .4 + rnd() * .6, wz(168.6 + rnd() * 16))); scene.add(WF);
  /* 鏡頭左上的樹：樹幹貼著畫面左緣，一根枝條橫過畫面上緣，葉子背光、邊緣透著晨光（照開場鏡頭的位置擺） */
  FRAME_TREE = () => { const hc = new T.PerspectiveCamera(44, 16 / 9, .3, 100); hc.position.set(...HERO.p); hc.lookAt(...HERO.t); hc.updateMatrixWorld();
    const at = (sx, sy, d) => new T.Vector3(sx, sy, .5).unproject(hc).sub(hc.position).normalize().multiplyScalar(d).add(hc.position);
    const bk = mat(0x4a3628, { roughness: 1 }), leaf = new T.InstancedMesh(new T.SphereGeometry(1, 8, 6), std({ roughness: .8 }), 330), m4 = new T.Matrix4(), q = new T.Quaternion(), sc = new T.Vector3(), c = new T.Color(); let n = 0;
    const base = at(-1.02, -1.2, 9), top = at(-.95, 1.3, 9), tr = new T.Mesh(new T.CylinderGeometry(.22, .34, base.distanceTo(top), 10), bk); tr.position.copy(base).add(top).multiplyScalar(.5); tr.lookAt(top); tr.rotateX(Math.PI / 2); scene.add(tr);
    [[[-.99, .5], [-.75, .74], [-.45, .88], [-.15, 1.02]], [[-.98, .25], [-.82, .38], [-.68, .42]], [[-.99, .78], [-.86, .98], [-.7, 1.08]]].forEach(br => { const pts = br.map(q2 => at(q2[0], q2[1], 9 - (q2[0] + 1) * 1.5)), cv = new T.CatmullRomCurve3(pts);
      const tb = new T.Mesh(new T.TubeGeometry(cv, 16, .08, 6), bk); scene.add(tb);
      for (let k = 0; k < 110 && n < 330; k++) { const t = .15 + rnd() * .85, p = cv.getPointAt(t), s = .05 + rnd() * .07; p.x += (rnd() - .5) * .7; p.y += (rnd() - .5) * .5; p.z += (rnd() - .5) * .7; leaf.setMatrixAt(n, m4.compose(p, q.setFromEuler(new T.Euler(rnd(), rnd(), rnd())), sc.set(s, s * .55, s * .9))); leaf.setColorAt(n++, c.set(rnd() < .6 ? 0x5f8a34 : 0x86a848).multiplyScalar(.8 + rnd() * .4)); } });
    leaf.count = n; scene.add(leaf); }; }
/* ---------------- 遠處：公路（大貨車、小車）、河 ---------------- */
{ const rd = new T.Mesh(new T.PlaneGeometry(9, 520).rotateX(-Math.PI / 2), mat(0x5c5a56, { roughness: .9 })); rd.position.set(wx(-60), .05, wz(10)); rd.rotation.y = .62; scene.add(rd);
  const tk = new T.Group(); tk.add(box(2.6, 3, 9, mat(0xe8e4dc), 0, 2, 0), box(2.6, 2.4, 2.4, mat(0x3a3a3a), 0, 1.7, -5.8)); scene.remove(...tk.children.filter(o => o.parent === scene)); tk.position.set(wx(-95), 0, wz(-30)); tk.rotation.y = .62; scene.add(tk);
  const car = box(2, 1.6, 4, mat(0xd8d4c8), wx(-35), .9, wz(38)); car.rotation.y = .62; }

/* ---------------- 發光：窗、燈、光暈 ---------------- */
const glowTex = ctex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,224,170,1)'); gr.addColorStop(.25, 'rgba(255,184,110,.55)'); gr.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
const glowPts = (list, size) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(list.flat(), 3)); const m = new T.PointsMaterial({ map: glowTex, size, transparent: true, depthWrite: false, blending: T.AdditiveBlending, color: 0xffffff }); const p = new T.Points(g, m); scene.add(p); return m; };
const lampHalo = glowPts(LAMPS, 2.2), bigHalo = glowPts(GLOW, 4.5);
const bulbM = new T.MeshBasicMaterial({ color: 0xffd9a0 }); { const bulb = new T.InstancedMesh(new T.SphereGeometry(.14, 8, 6), bulbM, LAMPS.length), m4 = new T.Matrix4(); LAMPS.forEach((p, i) => bulb.setMatrixAt(i, m4.makeTranslation(p[0], p[1], p[2]))); scene.add(bulb); }

/* ---------------- 人：黏土小人，毛帽、圍巾、拉行李 ---------------- */
const PEOPLE = [], PC = [0xc9b8a0, 0x7a8a6a, 0xe0d4bc, 0x8a6a5a, 0x6a7a8a, 0xb8a888, 0x9a7a9a, 0xd8c8a8];
function figure(col, bag) { const g = new T.Group(), skin = mat(0xf3d9bc), c = mat(col, { roughness: .8 });
  const body = new T.Mesh(new T.CylinderGeometry(.24, .42, .85, 12), c); body.position.y = .62; const head = new T.Mesh(new T.SphereGeometry(.36, 16, 12), skin); head.position.y = 1.36;
  const hat = new T.Mesh(new T.SphereGeometry(.38, 16, 10, 0, Math.PI * 2, 0, Math.PI * .5), mat([0xe8e0d0, 0x5a4a3a, 0x9a3a5a, 0x3a4a5a][rnd() * 4 | 0], { roughness: .95 })); hat.position.y = 1.42;
  const scarf = new T.Mesh(new T.TorusGeometry(.24, .08, 8, 16), mat([0x9a2a6a, 0xd8c8b0, 0x6a3a2a][rnd() * 3 | 0])); scarf.rotation.x = Math.PI / 2; scarf.position.y = 1.06;
  [-1, 1].forEach(s => { const e = new T.Mesh(new T.SphereGeometry(.045, 8, 6), mat(0x1a1210)); e.position.set(s * .12, 1.36, .33); g.add(e); const l = new T.Mesh(new T.CylinderGeometry(.09, .09, .3, 8), mat(0x3a3028)); l.position.set(s * .14, .15, 0); g.add(l); }); g.add(body, head, hat, scarf);
  if (bag) { const b = new T.Mesh(new T.BoxGeometry(.4, .58, .24), mat([0x6a6470, 0x8a3a6a, 0x5a5a62, 0xd8d0c4][rnd() * 4 | 0], { roughness: .5 })); b.position.set(.42, .38, -.5); const h = new T.Mesh(new T.BoxGeometry(.03, .5, .03), mat(0x222222)); h.position.set(.42, .82, -.38); h.rotation.x = .5; g.add(b, h); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.scale.setScalar(1.15); scene.add(g); return g; }
const ROUTES = [[[132, 158], [92, 157], [90, 152], [90, 141], [93, 128], [99, 114], [97, 100], [95, 88], [95, 64]], [[150, 157], [92, 157], [90, 152], [90, 141], [94, 126], [80, 121], [60, 117], [42, 107], [27, 95]], [[90, 141], [94, 126], [99, 114], [98, 108], [118, 108], [137, 104], [154, 100], [161, 99]]];
const plen = pts => { let l = 0; for (let i = 1; i < pts.length; i++) l += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return l; };
const along = (pts, d) => { for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= l) return [a[0] + (b[0] - a[0]) * d / l, a[1] + (b[1] - a[1]) * d / l, Math.atan2(b[0] - a[0], -(b[1] - a[1]))]; d -= l; } const z = pts[pts.length - 1]; return [z[0], z[1], 0]; };
for (let k = 0; k < 16; k++) { const r = ROUTES[k % 3], l = plen(r); PEOPLE.push({ g: figure(PC[k % PC.length], k % 4 !== 3), r, L: l, d: rnd() * l, v: .9 + rnd() * .5, side: (rnd() - .5) * 1.6 }); }
/* 定調圖上那一群：月台上拉行李往步道走的五個人 */ [[96, 158.5], [100, 157], [103, 159], [106, 156.6], [93, 154.5]].forEach((p, k) => PEOPLE.push({ g: figure(PC[(k + 2) % PC.length], true), r: [[p[0] + 30, p[1]], [92, 157], [90, 152], [90, 141], [93, 128], [99, 114], [97, 100], [95, 88], [95, 64]], L: 0, d: 30 - (p[0] - 92), v: .8 + rnd() * .2, side: (p[1] - 157) * .6 }));
PEOPLE.forEach(o => { if (!o.L) o.L = plen(o.r); });
for (let k = 0; k < 6; k++) { const g = figure(PC[(k + 3) % PC.length], false); g.position.set(wx(70 + rnd() * 130), PH, wz(160 + rnd() * 2.5)); g.rotation.y = rnd() * 6; }
for (let k = 0; k < 6; k++) { const g = figure(PC[(k + 5) % PC.length], false); g.position.set(wx(88 + rnd() * 14), 0, wz(66 + rnd() * 14)); g.rotation.y = rnd() * 6; }

/* ---------------- 走路：玩家、碰撞、小地圖、互動點 ---------------- */
const onPlatform = (x, y) => x > PF[0] && x < PF[0] + PF[2] && y > PF[1] && y < PF[1] + PF[3];
const BLOCK = SOLID.concat([[94, 147.4, 262, 151.4], [70, 147.4, 84.6, 151.4], [94.3, 147.4, 262, 151.4], [56, 84, 88, 106]]);
const free = (x, y) => x > -60 && x < 245 && y > -40 && y < 163.2 && !BLOCK.some(r => x > r[0] - .4 && x < r[2] + .4 && y > r[1] - .4 && y < r[3] + .4) && !(y > 151.4 && y < 163.6 && (x < PF[0] || x > PF[0] + PF[2]));
const SPOTS = [
  { x: 100, y: 157, r: 7, label: '夜航月台', say: () => clock.day > .5 ? '夜航白天停在這裡整備，傍晚出發。旅客下車後，沿石板路往南就是總部。' : '夜航靠站中。雨棚下的燈一路亮到車頭。' },
  { x: 95, y: 86, r: 5, label: '總部庭院', say: () => '總部的庭院朝月台打開。左右兩翼是辦公室，正前方玻璃大廳就是接待。' },
  { x: 95, y: 64, r: 4, label: '接待大廳', say: () => clock.per >= 1 && clock.per <= 3 ? '接待：「歡迎來到餘裕之境。出差、談合作請到接待台，面試請在大廳稍坐，人資會來帶你。」' : '大廳現在只留夜間值班。要住宿的話，飯店在右手邊。' },
  { x: 72, y: 108, r: 7, label: '雨水花園', say: () => ['雨水從屋頂流下來，先存在這裡，再慢慢滲回地下。', '池邊的蘆葦隨季節換色。', '踏石走過去，就是往飯店的石板路。'][Math.random() * 3 | 0] },
  { x: 27, y: 95, r: 5, label: '飯店大廳', say: () => '飯店櫃台：「訂房的大名？房卡在這裡。早餐七點開始，在一樓。」' },
  { x: 161, y: 99, r: 5, label: '員工宿舍', say: () => '員工宿舍：一樓交誼廳，二樓以上是房間。後面那棟是打工者宿舍。' }
];
const MX0 = -40, MY0 = 30, MW = 260, MD = 150;
const mapc = $('mapc'), mg = mapc.getContext('2d'), MS = mapc.width / MW, mapBase = document.createElement('canvas'); mapBase.width = mapc.width; mapBase.height = mapc.height;
const MX = x => (x - MX0) * MS, MY = y => (MY0 + MD - y) * MS;
{ const g = mapBase.getContext('2d'); g.fillStyle = '#2c3a2c'; g.fillRect(0, 0, mapBase.width, mapBase.height);
  const rect = (r, c) => { g.fillStyle = c; g.fillRect(MX(r[0]), MY(r[1] + r[3]), r[2] * MS, r[3] * MS); };
  g.fillStyle = '#6a6458'; g.fillRect(MX(95), MY(L.trackB + 1.5), 170 * MS, 3 * MS); g.fillRect(MX(-60), MY(L.trackA + 1.5), 330 * MS, 3 * MS); rect(PF, '#d8cdb6');
  g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#e6dcc6'; L.paths.forEach(pa => { g.lineWidth = pa.w * MS; g.beginPath(); pa.p.forEach((q, i) => i ? g.lineTo(MX(q[0]), MY(q[1])) : g.moveTo(MX(q[0]), MY(q[1]))); g.stroke(); });
  g.fillStyle = '#6f8f96'; g.beginPath(); L.pond.forEach((q, i) => i ? g.lineTo(MX(q[0]), MY(q[1])) : g.moveTo(MX(q[0]), MY(q[1]))); g.fill();
  HQ.parts.forEach(p => rect(p, '#efe6d6')); [L.hotel, L.dormA, L.dormB].forEach(p => rect(p, '#efe6d6')); rect(L.shed, '#8a7a66');
  g.fillStyle = '#3a3036'; g.font = '600 11px "Noto Sans TC",sans-serif'; g.textAlign = 'center'; [['總部', 95, 48], ['飯店', 11, 81], ['宿舍', 161, 88], ['宿舍', 173, 52], ['月台', 140, 156], ['車庫', 28, 164]].forEach(t => g.fillText(t[0], MX(t[1]), MY(t[2]) + 4)); }
const me = { x: 112, y: 157, h: PH, face: -Math.PI / 2, g: figure(0xf2b65a, true) }, camS = { yaw: -Math.PI / 2 - Math.PI, pitch: .34, dist: 12 };
function drawMap() { mg.drawImage(mapBase, 0, 0); const x = MX(me.x), y = MY(me.y); mg.save(); mg.translate(x, y); mg.rotate(me.face); mg.fillStyle = '#f2b65a'; mg.strokeStyle = '#2a1a10'; mg.lineWidth = 2; mg.beginPath(); mg.moveTo(0, -9); mg.lineTo(6, 6); mg.lineTo(0, 3); mg.lineTo(-6, 6); mg.closePath(); mg.fill(); mg.stroke(); mg.restore();
  mg.strokeStyle = 'rgba(242,182,90,.5)'; mg.lineWidth = 1.5; mg.beginPath(); mg.arc(x, y, 14, 0, 6.3); mg.stroke(); }
let sayT = 0; const say = s => { const e = $('say'); e.textContent = s; e.classList.add('show'); sayT = 5; };
const keys = new Set(), joy = { x: 0, y: 0, id: null }; let near = null, moved = SHOT;
addEventListener('keydown', e => { if (window.PAUSE3D) return; const k = e.key.toLowerCase(); if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) { keys.add(k); takeOver(); e.preventDefault(); } else if ((k === 'e' || k === 'enter') && near) say(near.say()); });
addEventListener('keyup', e => keys.delete(e.key.toLowerCase())); addEventListener('blur', () => keys.clear());
{ const J = $('joy'), knob = J.querySelector('i'), RR = 40; const mv = e => { const r = J.getBoundingClientRect(); let dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2; const l = Math.hypot(dx, dy); if (l > RR) { dx *= RR / l; dy *= RR / l; } joy.x = dx / RR; joy.y = -dy / RR; knob.style.transform = `translate(${dx}px,${dy}px)`; takeOver(); showUI(); };
  J.addEventListener('pointerdown', e => { e.stopPropagation(); joy.id = e.pointerId; J.setPointerCapture(e.pointerId); mv(e); }); J.addEventListener('pointermove', e => { if (e.pointerId === joy.id) mv(e); });
  const up = e => { if (e.pointerId !== joy.id) return; joy.id = null; joy.x = joy.y = 0; knob.style.transform = ''; }; J.addEventListener('pointerup', up); J.addEventListener('pointercancel', up); }
$('act').addEventListener('click', () => { if (near) say(near.say()); });
{ let drag = null, down = null; view.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; down = [e.clientX, e.clientY, performance.now()]; view.setPointerCapture(e.pointerId); });
  view.addEventListener('pointermove', e => { if (!drag) return; if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 8) return; camS.yaw -= (e.clientX - drag[0]) * .006; camS.pitch = clamp(camS.pitch + (e.clientY - drag[1]) * .004, .08, 1.35); drag = [e.clientX, e.clientY]; takeOver(); });
  view.addEventListener('pointerup', e => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 8 && performance.now() - down[2] < 350) toggleUI(); drag = down = null; });
  view.addEventListener('wheel', e => { camS.dist = clamp(camS.dist * (e.deltaY > 0 ? 1.1 : .9), 4, 90); takeOver(); }, { passive: true }); }
/* 畫面只留場景：控制預設收起，輕點畫面叫出來，6 秒沒碰就自動收 */
let uiT = 0; function showUI() { document.body.classList.add('ui'); uiT = 6; } function toggleUI() { if (document.body.classList.contains('ui')) { document.body.classList.remove('ui'); uiT = 0; } else showUI(); }
['joy', 'act', 'map'].forEach(id => $(id).addEventListener('pointerdown', () => showUI()));
/* 開場：定調圖的鏡頭（北邊山坡往南看）停一會兒、慢慢推近；接著自動導覽：月台 → 總部大廳 → 宿舍 → 雨水花園 → 飯店 → 回月台。手動一動就交給你，停手 15 秒後自己接回來 */
const TOUR = [[112, 157, 2], [92, 157], [90, 152], [90, 141], [93, 128], [99, 114], [97, 100], [95, 88], [95, 64, 6], [95, 88], [97, 100], [98, 108], [118, 108], [137, 104], [154, 100], [161, 99, 4], [137, 104], [118, 108], [98, 108], [89, 108], [72, 111, 3], [60, 117], [42, 107], [27, 95, 6], [42, 107], [60, 117], [80, 121], [94, 126], [90, 141], [90, 152], [92, 157]];
const HERO = { p: [wx(93), 23, wz(206)], t: [wx(94), 3, wz(96)] };
/* 原畫的遠景（天空、群山、山谷霧）貼回 3D：從原畫的相機位置把那一張圖投回一片遠方的弧面，
 * 從畫走進來時天際線與原畫一致；顏色跟著台灣時間的天色微調。 */
const BACKDROP = (() => {
  if (Q.has('nobackdrop')) return null;
  const cam0 = new T.PerspectiveCamera(46, 1672 / 941, 1, 2000); cam0.position.set(...HERO.p); cam0.lookAt(...HERO.t); cam0.updateMatrixWorld();
  const GX = 72, GY = 20, V1 = .3, Rb = 380, tv = Math.tan(23 * Math.PI / 180), th = tv * 1672 / 941;
  const pos = [], uv = [], idx = [], d = new T.Vector3();
  for (let j = 0; j <= GY; j++) for (let i = 0; i <= GX; i++) {
    const u = -.04 + 1.08 * i / GX, v = V1 * j / GY;
    d.set((2 * u - 1) * th, (1 - 2 * v) * tv, -1).applyQuaternion(cam0.quaternion).normalize();
    pos.push(cam0.position.x + d.x * Rb, cam0.position.y + d.y * Rb, cam0.position.z + d.z * Rb); uv.push(u, 1 - v);
  }
  for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) { const a = j * (GX + 1) + i; idx.push(a, a + GX + 1, a + 1, a + 1, a + GX + 1, a + GX + 2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const tx = new T.TextureLoader().load('painted/yuyu/L0.webp'); tx.colorSpace = T.SRGBColorSpace; tx.wrapS = tx.wrapT = T.ClampToEdgeWrapping;
  const U = { map: { value: tx }, tint: { value: new T.Color(1, 1, 1) }, a: { value: 1 } };
  const m = new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, fog: false, toneMapped: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform sampler2D map; uniform vec3 tint; uniform float a; varying vec2 vUv;
      void main(){ vec4 c = texture2D(map, clamp(vUv, vec2(0.), vec2(1.)));
        float v = 1. - vUv.y, e = smoothstep(-.04, .03, vUv.x) * smoothstep(1.04, .97, vUv.x) * smoothstep(${V1.toFixed(3)}, ${(V1 - .07).toFixed(3)}, v);
        gl_FragColor = vec4(c.rgb * tint, e * a);
#include <colorspace_fragment>
      }` });
  const mesh = new T.Mesh(g, m); mesh.renderOrder = -5; mesh.frustumCulled = false; scene.add(mesh);
  const DUSK = new T.Color(0xf6cdb0);                      // 原畫地平線附近的顏色
  return { mesh, U, update(k) { const h = skyU.uHor.value; U.tint.value.setRGB(Math.min(1.3, h.r / DUSK.r), Math.min(1.3, h.g / DUSK.g), Math.min(1.3, h.b / DUSK.b)).lerp(new T.Color(1, 1, 1), k.gold); U.a.value = 1 - k.night * .35; } };
})();
FRAME_TREE();
const auto = { on: !SHOT, i: 1, wait: 0, idle: 0, intro: SHOT ? 0 : 12, said: null };
function takeOver() { moved = true; auto.on = false; auto.idle = 0; auto.intro = 0; }

/* ---------------- 每格 ---------------- */
let last = performance.now(), tAll = 0, lastMin = -1;
function frame(dt) {
  tAll += dt; const mNow = Math.floor(Date.now() / 60000); if (mNow !== lastMin) { lastMin = mNow; readClock(); const Lt = setSky(); if (BACKDROP) BACKDROP.update(clock);
    const lit = clamp(Lt.night + Lt.gold * .8 + (1 - Lt.day) * .3, 0, 1); FAC.hq.emissiveIntensity = FAC.lobby.emissiveIntensity = FAC.hotel.emissiveIntensity = FAC.dorm.emissiveIntensity = 1.05 * lit + .12; FAC.win.emissiveIntensity = 2 * lit + .2;
    lampHalo.opacity = bigHalo.opacity = lit; bulbM.color.setScalar(mix(.7, 1.4, lit)); WATER.color.copy(skyU.uMid.value).lerp(C(0x3a5560), .55);
    $('clock').innerHTML = `台灣時間 <span>${String(Math.floor(clock.h)).padStart(2, '0')}:${String(Math.floor(clock.h % 1 * 60)).padStart(2, '0')}</span><br>${clock.seasons[clock.se]}・${clock.periods[clock.per]}`; }
  /* 旅客沿路線走，走到底再從月台重來 */
  PEOPLE.forEach(o => { o.d += o.v * dt; if (o.d > o.L) o.d = 0; const p = along(o.r, o.d), x = p[0] + o.side * Math.cos(p[2]), y = p[1] + o.side * Math.sin(p[2]); o.g.position.set(wx(x), onPlatform(x, y) ? PH : (x > 84 && x < 95 && y > 147 && y < 151.5 ? PH * (y - 147.4) / 4 : 0), wz(y)); o.g.rotation.y = p[2]; o.g.position.y += Math.abs(Math.sin(o.d * 3)) * .06; });
  /* 玩家 */
  let ix = joy.x + ((keys.has('d') || keys.has('arrowright')) ? 1 : 0) - ((keys.has('a') || keys.has('arrowleft')) ? 1 : 0), iy = joy.y + ((keys.has('w') || keys.has('arrowup')) ? 1 : 0) - ((keys.has('s') || keys.has('arrowdown')) ? 1 : 0);
  let il = Math.hypot(ix, iy);
  if (il > .05) auto.idle = 0; else if (!auto.on && !SHOT && joy.id === null) { auto.idle += dt; if (auto.idle > 15) { auto.on = true; let b = 0, bd = 1e9; TOUR.forEach((p, i) => { const d = Math.hypot(p[0] - me.x, p[1] - me.y); if (d < bd) { bd = d; b = i; } }); auto.i = b; auto.wait = 0; } }
  if (auto.on && auto.intro <= 0) { const p = TOUR[auto.i], dx = p[0] - me.x, dy = p[1] - me.y, d = Math.hypot(dx, dy);
    if (auto.wait > 0) auto.wait -= dt;
    else if (d < .15) { if (p[2]) auto.wait = p[2]; auto.i = (auto.i + 1) % TOUR.length; }
    else { const sp = Math.min(d, 3.2 * dt); me.x += dx / d * sp; me.y += dy / d * sp; const f = Math.atan2(dx, dy); let df = f - me.face; df = Math.atan2(Math.sin(df), Math.cos(df)); me.face += df * Math.min(1, dt * 6); il = 1; }
    const ty = me.face - Math.PI; let dy2 = ty - camS.yaw; dy2 = Math.atan2(Math.sin(dy2), Math.cos(dy2)); camS.yaw += dy2 * Math.min(1, dt * .9); camS.pitch += (.34 - camS.pitch) * Math.min(1, dt); camS.dist += (11 - camS.dist) * Math.min(1, dt); ix = iy = 0; }
  if (auto.intro > 0) { auto.intro -= dt; if (auto.intro <= 0) moved = true; }
  if (Math.hypot(ix, iy) > .05) { ix /= Math.max(1, il); iy /= Math.max(1, il); const sp = 6 * dt, fx = -Math.sin(camS.yaw), fy = -Math.cos(camS.yaw), rx = -Math.cos(camS.yaw), ry = Math.sin(camS.yaw);
    const dx = (fx * iy + rx * ix) * sp, dy = (fy * iy + ry * ix) * sp; if (free(me.x + dx, me.y)) me.x += dx; if (free(me.x, me.y + dy)) me.y += dy; me.face = Math.atan2(dx, dy); }
  const th = onPlatform(me.x, me.y) ? PH : (me.x > 84.6 && me.x < 95 && me.y > 147.4 && me.y < 151.6) ? PH * (me.y - 147.4) / 4.1 : 0; me.h += (th - me.h) * Math.min(1, dt * 10);
  me.g.position.set(wx(me.x), me.h + (il > .05 ? Math.abs(Math.sin(tAll * 9)) * .08 : 0), wz(me.y)); me.g.rotation.y = Math.PI - me.face;
  near = SPOTS.find(s => Math.hypot(s.x - me.x, s.y - me.y) < s.r) || null; const act = $('act'); act.textContent = near ? near.label : ''; act.classList.toggle('show', !!near);
  if (near !== auto.said) { auto.said = near; if (near && auto.on && auto.intro <= 0) say(near.say()); }
  if (sayT > 0) { sayT -= dt; if (sayT <= 0) $('say').classList.remove('show'); }
  if (uiT > 0) { if (joy.id !== null) uiT = 6; uiT -= dt; if (uiT <= 0) document.body.classList.remove('ui'); }
  /* 鏡頭：開場是定調圖的角度（慢慢推近），之後跟在人背後 */
  const tx = wx(me.x), tz = wz(me.y), ty = me.h + 1.6;
  if (!moved) { const k = 1 - clamp(auto.intro / 12, 0, 1), push = SHOT ? 0 : k * 6; cam.position.set(HERO.p[0] + Math.sin(tAll * .05) * .8, HERO.p[1] - push * .3, HERO.p[2] + push); cam.lookAt(HERO.t[0], HERO.t[1], HERO.t[2]); }
  else { const cx = tx + Math.sin(camS.yaw) * Math.cos(camS.pitch) * camS.dist, cz = tz - Math.cos(camS.yaw) * Math.cos(camS.pitch) * camS.dist, cy = ty + Math.sin(camS.pitch) * camS.dist; cam.position.lerp(new T.Vector3(cx, Math.max(cy, .6), cz), SHOT ? 1 : Math.min(1, dt * (auto.on ? 1.2 : 6))); cam.lookAt(tx, ty, tz); }
  drawMap(); R.render(scene, cam);
}
function loop(now) { const dt = Math.min(.05, (now - last) / 1000); last = now; if (!window.PAUSE3D) frame(dt); requestAnimationFrame(loop); }
window.YY = { me, camS, frame, HERO, auto, restart() { moved = false; keys.clear(); Object.assign(auto, { on: true, i: 1, wait: 0, idle: 0, intro: 12 }); }, shot: (o) => { if (o) { Object.assign(me, o.me || {}); Object.assign(camS, o.cam || {}); moved = o.walk !== false; } for (let i = 0; i < (o && o.n || 30); i++) frame(1 / 30); return view.toDataURL('image/jpeg', .9); },
  setCam: (p, t, fov) => { moved = true; auto.on = false; if (fov) { cam.fov = fov; cam.updateProjectionMatrix(); } cam.position.set(...p); cam.lookAt(...t); R.render(scene, cam); return view.toDataURL('image/jpeg', .9); },
  hero: () => { moved = false; auto.intro = 0; frame(1 / 30); return view.toDataURL('image/jpeg', .9); } };
$('veil').classList.add('gone');
if (!SHOT) requestAnimationFrame(loop); else frame(1 / 30);
})();
