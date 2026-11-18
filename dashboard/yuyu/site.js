/* 餘裕之境・園區（可以走的 3D）
 * 照 GPT 畫的園區總平面蓋（reference/yuyu/plans/yuyu-hq-site.json → yuyu/plan.js），圖上 1 格就是 1 公尺：
 * 北邊是夜航的月台與白天停車的車庫棚，往南走步道進公司大門，穿過留白庭院到總部大廳；東邊是飯店，再往東兩棟宿舍；最南是服務車道。
 * 美術照 Quan 點頭的定調圖 v3/19（清晨、奶油白石材、木格柵、暖窗、屋頂花園與太陽能板、雨水花園、拉行李的旅客）。
 * 光線跟著台灣時間走（四季、六個時段）；測試用 ?h=6.2 指定幾點、?m=4 指定月份、?shot 截圖模式。
 */
(function () {
'use strict';
const T = THREE, P = window.YUYU_PLAN, Q = new URLSearchParams(location.search), $ = id => document.getElementById(id);
const IT = {}; P.items.forEach(o => { IT[o.id] = o; });
const wx = x => x - 140, wz = y => 90 - y;                                    // 圖上 (x, y) → 世界 (x, z)，北是 −z
const mix = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const HI = Q.has('hi'), SHOT = Q.has('shot');

/* ---------------- 畫面 ---------------- */
const view = $('view'), R = new T.WebGLRenderer({ canvas: view, antialias: true, preserveDrawingBuffer: SHOT });
R.setPixelRatio(Math.min(devicePixelRatio || 1, HI ? 2 : 1.5)); R.outputColorSpace = T.SRGBColorSpace; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(46, 1, .3, 3000);
const resize = () => { const w = innerWidth, h = innerHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }; addEventListener('resize', resize); resize();
const ctex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const std = (o) => new T.MeshStandardMaterial(Object.assign({ roughness: .85, metalness: 0 }, o));
const MAT = {}; const mat = (hex, o) => { const k = hex + JSON.stringify(o || {}); return MAT[k] || (MAT[k] = std(Object.assign({ color: hex }, o))); };
function box(w, h, d, m, x, y, z, ry) { const b = new T.Mesh(new T.BoxGeometry(w, h, d), typeof m === 'number' ? mat(m) : m); b.position.set(x, y, z); if (ry) b.rotation.y = ry; b.castShadow = b.receiveShadow = true; scene.add(b); return b; }
/* 圖上的矩形（左下角 x, y、寬 w 沿 x、深 d 沿 y）蓋成方塊，從高度 y0 到 y1 */
const pbox = (x, y, w, d, y0, y1, m) => box(w, y1 - y0, d, m, wx(x + w / 2), (y0 + y1) / 2, wz(y + d / 2));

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

/* ---------------- 天空、光、霧 ---------------- */
const skyU = { uTop: { value: new T.Color() }, uHor: { value: new T.Color() }, uSun: { value: new T.Vector3() }, uSunC: { value: new T.Color() }, uStar: { value: 0 } };
const sky = new T.Mesh(new T.SphereGeometry(1800, 32, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: `varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 uTop,uHor,uSun,uSunC; uniform float uStar; varying vec3 vD; float h(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,45.164)))*43758.5453); }
void main(){ float y=max(vD.y,0.); vec3 c=mix(uHor,uTop,pow(y,.55)); float s=max(dot(vD,normalize(uSun)),0.); c+=uSunC*(pow(s,700.)*6.+pow(s,10.)*.45+pow(s,2.5)*.12*(1.-y));
  /* 雲：一條一條的高積雲 */ float cl=sin(vD.x*9.+sin(vD.z*7.)*1.4)*sin(vD.z*11.+vD.x*3.)*.5+.5; cl*=smoothstep(.06,.25,y)*(1.-smoothstep(.5,.8,y)); c=mix(c,mix(uHor*1.15,uSunC*.9+uHor*.4,.5),cl*cl*.35);
  vec3 q=floor(vD*420.); float st=step(.9975,h(q))*uStar*smoothstep(.05,.3,y); gl_FragColor=vec4(c+st,1.); }` }));
scene.add(sky);
const hemi = new T.HemisphereLight(0xffffff, 0x6b5a48, 1); scene.add(hemi);
const sun = new T.DirectionalLight(0xffffff, 2); sun.castShadow = true; sun.shadow.mapSize.set(HI ? 4096 : 2048, HI ? 4096 : 2048);
Object.assign(sun.shadow.camera, { left: -170, right: 170, top: 120, bottom: -120, near: 10, far: 700 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .4; scene.add(sun, sun.target);
scene.fog = new T.Fog(0xffffff, 140, 1100);
const C = h => new T.Color(h);
function setSky() {
  const k = clock, gold = k.gold, day = k.day, night = k.night, se = k.se;
  const az = mix(-1.2, 1.2, clamp(k.t, -.2, 1.2)), el = Math.max(k.el, -.15), dir = new T.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el) * .6 + .5).normalize();
  /* 太陽從東（+x）升起、繞南、西沉；晚上換月光 */
  dir.set(Math.cos(Math.PI * clamp(k.t, -.1, 1.1)), Math.max(Math.sin(Math.PI * clamp(k.t, 0, 1)) * NOON[se], .06), .55).normalize();
  skyU.uSun.value.copy(dir);
  const top = C(0x1a2a5a).lerp(C(0x4f86c8), day).lerp(C(0x5a6aa8), gold * .5), hor = C(0x2a2d48).lerp(C(0xcfe2ef), day).lerp(C(0xf3b98a), gold * .85);
  if (night > .5) { top.lerp(C(0x070a18), night); hor.lerp(C(0x161a2e), night); }
  skyU.uTop.value.copy(top); skyU.uHor.value.copy(hor); skyU.uSunC.value.copy(C(0xfff1d6).lerp(C(0xffa060), gold)).multiplyScalar(1 - night * .9); skyU.uStar.value = night;
  scene.fog.color.copy(hor).lerp(C(0xd8d2c8), day * .3); scene.fog.near = mix(80, 160, day); scene.fog.far = mix(700, 1300, day);
  sun.position.copy(dir).multiplyScalar(400); sun.color.copy(C(0xfff4e2).lerp(C(0xffb070), gold)); sun.intensity = mix(.25, 3.0, day) * (1 - night * .8);
  if (night > .5) { sun.position.set(-150, 260, 120); sun.color.set(0x9fb4ff); sun.intensity = .45; }
  hemi.color.copy(top).lerp(C(0xffffff), .35); hemi.groundColor.copy(C(0x5a4a3a)).lerp(C(0x1a1820), night); hemi.intensity = mix(.35, 1.1, day) + gold * .2;
  R.toneMappingExposure = mix(1.15, 1.0, day);
  return { night, gold, day };
}

/* ---------------- 地面：照平面圖畫成一張大貼圖 ---------------- */
const PPM = HI ? 8 : 5, GW = 360, GD = 260;                                    // 圖外各留 40 公尺草地
const SEASON_GRASS = [['#8fbf6a', '#7aae5a'], ['#6aa452', '#5a9446'], ['#b5ae6a', '#a39352'], ['#a8b49a', '#98a48c']];
const groundTex = ctex(GW * PPM, GD * PPM, (g, W, H) => {
  const X = x => (x + 40) * PPM, Y = y => (GD - 40 - y) * PPM, r = (x, y, w, d, c) => { g.fillStyle = c; g.fillRect(X(x), Y(y + d), w * PPM, d * PPM); };
  const gr = SEASON_GRASS[clock.se]; g.fillStyle = gr[0]; g.fillRect(0, 0, W, H);
  for (let i = 0; i < W * H / 60; i++) { g.fillStyle = rnd() < .5 ? gr[1] : 'rgba(255,255,240,.08)'; g.fillRect(rnd() * W, rnd() * H, 2 + rnd() * 3, 2 + rnd() * 5); }
  const stone = (x, y, w, d, base, line) => { r(x - .3, y - .3, w + .6, d + .6, '#b8ab92'); r(x, y, w, d, base); g.strokeStyle = line; g.lineWidth = Math.max(1, PPM * .06); g.beginPath();
    const along = w >= d, tl = 1.2, tw = .8; if (along) for (let yy = y, k = 0; yy < y + d; yy += tw, k++) { g.moveTo(X(x), Y(yy)); g.lineTo(X(x + w), Y(yy)); for (let xx = x + (k % 2) * tl / 2; xx < x + w; xx += tl) { g.moveTo(X(xx), Y(yy)); g.lineTo(X(xx), Y(yy + tw)); } }
    else for (let xx = x, k = 0; xx < x + w; xx += tw, k++) { g.moveTo(X(xx), Y(y)); g.lineTo(X(xx), Y(y + d)); for (let yy = y + (k % 2) * tl / 2; yy < y + d; yy += tl) { g.moveTo(X(xx), Y(yy)); g.lineTo(X(xx + tw), Y(yy)); } }
    g.stroke(); };
  /* 車道：瀝青，中間一條虛線 */ const dv = IT['SITE-DRIVE']; r(dv.x, dv.y, dv.寬, dv.深, '#55534f'); g.fillStyle = '#e8e0c8'; for (let x = dv.x + 2; x < dv.x + dv.寬 - 2; x += 6) g.fillRect(X(x), Y(dv.y + dv.深 / 2 + .08), 3 * PPM, .16 * PPM);
  /* 鐵道碎石帶 */ r(0, 150.5, 280, 6, '#7a7468'); r(14, 168.5, 200, 7, '#7a7468');
  /* 建築四周的鋪面、庭院 */ ['SITE-HQ', 'SITE-HOTEL', 'SITE-DORM-E', 'SITE-DORM-P'].forEach(id => { const o = IT[id]; r(o.x - 3, o.y - 3, o.寬 + 6, o.深 + 6, '#d9cfbb'); });
  ['SITE-COURT-IN', 'SITE-COURT-DORM'].forEach(id => { const o = IT[id]; stone(o.x, o.y, o.寬, o.深, '#e6dcc6', '#cdbf9f'); });
  P.items.filter(o => o.類型 === '走道').forEach(o => stone(o.x, o.y, o.寬, o.深, '#ece3cf', '#cfc09e'));
  /* 花帶：步道兩旁的薰衣草與白花 */ const FL = [['#b9a3e3', '#f7f2ff', '#f6b8cf'], ['#9f86d6', '#ffffff', '#f2d36b'], ['#c98a4a', '#e7c26a', '#a95a3a'], ['#d8dccf', '#ffffff', '#c9cfc0']][clock.se];
  P.items.filter(o => o.類型 === '走道' && o.id.indexOf('HALL') < 0).forEach(o => { const along = o.寬 >= o.深;
    for (let i = 0; i < (along ? o.寬 : o.深) * 14; i++) { const f = rnd(), side = rnd() < .5 ? -1 : 1, off = 1 + rnd() * 2.2; const x = along ? o.x + f * o.寬 : (side < 0 ? o.x - off : o.x + o.寬 + off), y = along ? (side < 0 ? o.y - off : o.y + o.深 + off) : o.y + f * o.深;
      g.fillStyle = FL[rnd() * 3 | 0]; g.beginPath(); g.arc(X(x), Y(y), (.12 + rnd() * .16) * PPM, 0, 6.3); g.fill(); } });
});
const ground = new T.Mesh(new T.PlaneGeometry(GW, GD).rotateX(-Math.PI / 2), std({ map: groundTex, roughness: .95 })); ground.position.set(wx(140), 0, wz(90)); ground.receiveShadow = true; scene.add(ground);
const outer = new T.Mesh(new T.PlaneGeometry(4000, 4000).rotateX(-Math.PI / 2), mat(+('0x' + SEASON_GRASS[clock.se][1].slice(1)))); outer.position.y = -.05; outer.receiveShadow = true; scene.add(outer);

/* ---------------- 立面：一格是一個開間、一層樓；窗裡有暖光和在上班的人 ---------------- */
function facadeTex(kind) {
  const W = 1024, H = 1024, bays = 4, floors = 4, bw = W / bays, fh = H / floors, wall = kind === 'hotel' ? '#efe6d6' : '#ece4d4';
  const draw = (g, emissive) => { g.fillStyle = emissive ? '#000' : wall; g.fillRect(0, 0, W, H);
    for (let f = 0; f < floors; f++) for (let b = 0; b < bays; b++) { const x0 = b * bw, y0 = f * fh, lit = (b * 5 + f * 3 + (kind === 'dorm' ? 1 : 0)) % 7 > 1;
      /* 樓板帶 */ if (!emissive) { g.fillStyle = '#d9cfbc'; g.fillRect(x0, y0 + fh - 26, bw, 26); g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(x0, y0 + fh - 26, bw, 3); }
      const wx0 = x0 + (kind === 'dorm' ? 50 : 40), ww = bw - (kind === 'dorm' ? 100 : 80), wy0 = y0 + 34, wh = fh - 84;
      if (emissive) { if (lit) { const gr = g.createLinearGradient(0, wy0, 0, wy0 + wh); gr.addColorStop(0, '#ffcf8a'); gr.addColorStop(1, '#f39a48'); g.fillStyle = gr; g.fillRect(wx0, wy0, ww, wh);
          g.fillStyle = 'rgba(60,30,10,.55)'; for (let p = 0; p < 2; p++) { const px = wx0 + 30 + p * (ww - 70) * (.4 + .3 * ((b + f) % 2)); g.beginPath(); g.arc(px, wy0 + wh - 52, 11, 0, 6.3); g.fill(); g.fillRect(px - 13, wy0 + wh - 42, 26, 42); } g.fillRect(wx0, wy0 + wh - 22, ww, 6); } }
      else { const gr = g.createLinearGradient(0, wy0, 0, wy0 + wh); gr.addColorStop(0, '#3d4652'); gr.addColorStop(1, '#6a6458'); g.fillStyle = gr; g.fillRect(wx0, wy0, ww, wh);
        g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.moveTo(wx0, wy0 + wh * .7); g.lineTo(wx0 + ww * .5, wy0); g.lineTo(wx0 + ww * .7, wy0); g.lineTo(wx0, wy0 + wh); g.fill();
        g.strokeStyle = '#2a2622'; g.lineWidth = 5; g.strokeRect(wx0, wy0, ww, wh); g.beginPath(); g.moveTo(wx0 + ww / 2, wy0); g.lineTo(wx0 + ww / 2, wy0 + wh); g.stroke();
        if (kind !== 'dorm') { g.fillStyle = '#a9743f'; for (let k = 0; k < 4; k++) g.fillRect(x0 + 2 + k * 5, y0, 3, fh - 26); for (let k = 0; k < 4; k++) g.fillRect(x0 + bw - 22 + k * 5, y0, 3, fh - 26); }
        if (kind === 'hotel') { g.fillStyle = '#3a2a20'; g.fillRect(wx0 - 6, wy0 + wh - 14, ww + 12, 6); for (let k = 0; k < 14; k++) g.fillRect(wx0 - 6 + k * (ww + 12) / 13, wy0 + wh - 46, 3, 34); } } }
    if (!emissive) for (let i = 0; i < 1600; i++) { g.fillStyle = rnd() < .5 ? 'rgba(0,0,0,.025)' : 'rgba(255,255,255,.03)'; g.fillRect(rnd() * W, rnd() * H, 2, 2 + rnd() * 6); } };
  const map = ctex(W, H, g => draw(g, 0)), em = ctex(W, H, g => draw(g, 1)); [map, em].forEach(t => { t.wrapS = t.wrapT = T.RepeatWrapping; });
  return std({ map, emissiveMap: em, emissive: 0xffffff, emissiveIntensity: 0, roughness: .78 });
}
const FAC = { hq: facadeTex('hq'), hotel: facadeTex('hotel'), dorm: facadeTex('dorm') };
/* 一面牆：從 (x0,y0) 到 (x1,y1)（圖上座標），高 h，開間寬 bw、層高 fh；法線朝外（離 cx,cy 遠的那邊） */
function wall(x0, y0, x1, y1, base, h, m, bw, fh, cx, cy) {
  const len = Math.hypot(x1 - x0, y1 - y0), g = new T.PlaneGeometry(len, h), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * len / (bw * 4), uv.getY(i) * h / (fh * 4));
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2; let nx = y1 - y0, ny = -(x1 - x0); if (nx * (mx - cx) + ny * (my - cy) < 0) { nx = -nx; ny = -ny; }
  const m3 = new T.Mesh(g, m); m3.position.set(wx(mx), base + h / 2, wz(my)); m3.rotation.y = Math.atan2(nx, -ny); m3.castShadow = m3.receiveShadow = true; scene.add(m3); return m3;
}
function block(x, y, w, d, base, floors, fh, kind, roof) {
  const h = floors * fh, cx = x + w / 2, cy = y + d / 2, m = FAC[kind], bw = kind === 'dorm' ? 3.6 : 4;
  wall(x, y, x + w, y, base, h, m, bw, fh, cx, cy); wall(x + w, y, x + w, y + d, base, h, m, bw, fh, cx, cy); wall(x + w, y + d, x, y + d, base, h, m, bw, fh, cx, cy); wall(x, y + d, x, y, base, h, m, bw, fh, cx, cy);
  pbox(x + .05, y + .05, w - .1, d - .1, base, base + h - .05, mat(0x6a6050));                                   // 內部實心（擋光、擋陰影）
  pbox(x - .3, y - .3, w + .6, d + .6, base + h, base + h + .5, mat(0xd9cfbc));                                // 屋頂板
  if (roof === 'flat') { [[x - .3, y - .3, w + .6, .4], [x - .3, y + d - .1, w + .6, .4], [x - .3, y - .3, .4, d + .6], [x + w - .1, y - .3, .4, d + .6]].forEach(r => pbox(r[0], r[1], r[2], r[3], base + h + .5, base + h + 1.6, mat(0xe7decd))); }
  else { const rf = new T.Mesh(hipRoof(w + 1.6, d + 1.6, Math.min(w, d) * .32), mat(kind === 'hotel' ? 0x5a5f68 : 0x6a6a70, { roughness: .55, metalness: .25, flatShading: true, side: T.DoubleSide })); rf.position.set(wx(cx), base + h + .5, wz(cy)); rf.castShadow = true; scene.add(rf); }
  return base + h + .5;
}
function hipRoof(w, d, hh) { const g = new T.BufferGeometry(), a = w / 2, b = d / 2, r = Math.max(0, a - b);
  const v = [-a, 0, -b, a, 0, -b, a, 0, b, -a, 0, b, -r, hh, 0, r, hh, 0];
  const idx = [0, 5, 4, 0, 1, 5, 1, 2, 5, 2, 4, 5, 2, 3, 4, 3, 0, 4]; g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; }

/* ---------------- 總部：4F＋RF，三段輪廓（南側主棟＋北側兩翼），中間留白庭院朝月台打開 ---------------- */
const HQ = IT['SITE-HQ'], FH = 4.2, GLOW = [], LAMPS = [];
HQ.輪廓.forEach((r, i) => { const top = block(HQ.x + r.x, HQ.y + r.y, r.寬, r.深, 0, 4, FH, 'hq', 'flat');
  /* 屋頂花園：草皮、灌木、小樹；主棟上排太陽能板 */
  const x0 = HQ.x + r.x + 1.5, y0 = HQ.y + r.y + 1.5, w = r.寬 - 3, d = r.深 - 3; pbox(x0, y0, w, d, top, top + .25, mat(0x7da862));
  for (let k = 0; k < w * d / 40; k++) { const bx = x0 + 1 + rnd() * (w - 2), by = y0 + 1 + rnd() * (d - 2); if (i === 0 && by < y0 + d * .62) continue; const s = .6 + rnd() * .8; const b = new T.Mesh(new T.IcosahedronGeometry(s, 1), mat([0x5f8f4a, 0x7aa65a, 0xb8a0d8, 0xe8b8c8][rnd() * 4 | 0], { flatShading: true })); b.position.set(wx(bx), top + .25 + s * .6, wz(by)); b.castShadow = true; scene.add(b); }
  if (i === 0) for (let row = 0; row < 3; row++) for (let c = 0; c < 9; c++) { const pnl = box(5.2, .12, 2.8, mat(0x22324a, { roughness: .25, metalness: .6 }), wx(x0 + 4 + c * 6.4), top + 1.0, wz(y0 + 2.4 + row * 4.2)); pnl.rotation.x = -.35; }
});
/* 兩端的玻璃樓梯塔：北翼的兩個外角，比樓高出一層，裡面的樓梯燈一階一階亮 */
const glassM = std({ color: 0xa8c0c8, roughness: .08, metalness: .1, transparent: true, opacity: .45, emissive: 0xffb062, emissiveIntensity: 0 });
[[HQ.x - 5, HQ.y + 30], [HQ.x + HQ.寬 - 1, HQ.y + 30]].forEach(p => { pbox(p[0], p[1], 6, 6, 0, 4 * FH + 3.4, glassM); pbox(p[0] - .2, p[1] - .2, 6.4, 6.4, 4 * FH + 3.4, 4 * FH + 3.8, mat(0xd9cfbc));
  for (let f = 0; f < 9; f++) { const s = pbox(p[0] + .6, p[1] + 1 + (f % 2) * 2.4, 4.8, 1.4, f * 2.1 + .9, f * 2.1 + 1.1, mat(0x8a6a4a)); GLOW.push([wx(p[0] + 3), f * 2.1 + 1.6, wz(p[1] + 3)]); }
  [[0, 0], [5.8, 0], [0, 5.8], [5.8, 5.8]].forEach(c => pbox(p[0] + c[0], p[1] + c[1], .2, .2, 0, 4 * FH + 3.4, mat(0x2a2622))); });
/* 立面上的雲朵浮雕（簽名）：西翼北牆 */
{ const cl = ctex(512, 256, g => { g.fillStyle = '#ece4d4'; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#cfc4ad'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.moveTo(90, 190); g.lineTo(420, 190); g.arc(400, 150, 42, Math.PI * .5, -Math.PI * .5, true); g.arc(310, 110, 70, 0, -Math.PI, true); g.arc(190, 140, 52, -Math.PI * .2, -Math.PI * 1.1, true); g.arc(110, 160, 32, -Math.PI * .5, Math.PI * .5, true); g.stroke(); });
  const m = new T.Mesh(new T.PlaneGeometry(8, 4), std({ map: cl, roughness: .9 })); m.position.set(wx(HQ.x + 12), 13.4, wz(HQ.y + HQ.深) - .06); m.rotation.y = Math.PI; scene.add(m); }
/* 大門：庭院南端進大廳的玻璃門與雨庇 */
pbox(73, 80, 6, .3, 0, 3.4, glassM); pbox(71.5, 80.4, 9, 3.2, 3.6, 3.9, mat(0xd9cfbc)); pbox(71.6, 83.3, .25, .25, 0, 3.6, mat(0x2a2622)); pbox(80.15, 83.3, .25, .25, 0, 3.6, mat(0x2a2622)); GLOW.push([wx(76), 3.1, wz(81.5)]);

/* ---------------- 飯店（3F）、員工宿舍與打工者宿舍（3F） ---------------- */
const HT = IT['SITE-HOTEL']; block(HT.x, HT.y, HT.寬, HT.深, 0, 3, 3.8, 'hotel', 'hip');
/* 飯店入口：南面三段布篷，門口兩盞燈 */
[[150, 8], [161, 6], [170, 6]].forEach((a, k) => { const aw = new T.Mesh(new T.CylinderGeometry(1.2, 1.2, a[1], 12, 1, true, 0, Math.PI / 2), mat(k ? 0xefe2c8 : 0xe9dcc0, { side: T.DoubleSide })); aw.rotation.z = Math.PI / 2; aw.position.set(wx(a[0] + a[1] / 2), 3.1, wz(HT.y) + .2); scene.add(aw); });
pbox(155, 71.8, 6, .25, 0, 3, glassM); [[155, 70.6], [161, 70.6]].forEach(p => { pbox(p[0] - .15, p[1] - .15, .3, .3, 0, 2.2, mat(0x2a2622)); GLOW.push([wx(p[0]), 2.4, wz(p[1])]); });
['SITE-DORM-E', 'SITE-DORM-P'].forEach(id => { const o = IT[id]; block(o.x, o.y, o.寬, o.深, 0, 3, 3.3, 'dorm', 'hip'); });

/* ---------------- 月台、軌道、車庫棚 ---------------- */
const PF = IT['SITE-PLATFORM'], PH = .9;
pbox(PF.x, PF.y, PF.寬, PF.深, 0, PH, mat(0xd8cdb6)); pbox(PF.x, PF.y + PF.深 - 1, PF.寬, .25, PH, PH + .01, mat(0xf2c94c)); pbox(PF.x, PF.y + PF.深 - .2, PF.寬, .2, 0, PH + .02, mat(0xbfb39a));
/* 月台雨棚：中段 110 公尺，木樑、深色金屬屋面，屋簷下一排燈 */
{ const x0 = 40, x1 = 168; for (let x = x0; x <= x1; x += 8) { pbox(x - .15, PF.y + 4.2, .3, .3, PH, PH + 3.8, mat(0x5a3e2a)); LAMPS.push([wx(x), PH + 3.4, wz(PF.y + 4.4)]); }
  const rf = box(x1 - x0 + 3, .25, 7.4, mat(0x3a3a40, { roughness: .5, metalness: .4 }), wx((x0 + x1) / 2), PH + 3.95, wz(PF.y + 4.2)); rf.rotation.x = .06;
  pbox(x0 - 1.5, PF.y + 4.05, x1 - x0 + 3, .3, PH + 3.5, PH + 3.8, mat(0x6b4a30));
  for (let x = x0 + 4; x < x1; x += 16) { pbox(x - 1.2, PF.y + 2, 2.4, .5, PH, PH + .45, mat(0x9a6b44)); pbox(x - 1.2, PF.y + 1.8, 2.4, .1, PH + .45, PH + 1, mat(0x8a5f3c)); } }
/* 軌道：枕木＋兩條鋼軌 */
const sleeperG = new T.BoxGeometry(.25, .14, 2.6), sl = []; [[0, 280, 153.5], [14, 214, 172]].forEach(t => { for (let x = t[0]; x < t[1]; x += .65) sl.push([wx(x), .08, wz(t[2])]); });
{ const im = new T.InstancedMesh(sleeperG, mat(0x4a3a2c), sl.length), m4 = new T.Matrix4(); sl.forEach((p, i) => im.setMatrixAt(i, m4.makeTranslation(p[0], p[1], p[2]))); im.receiveShadow = true; scene.add(im);
  [[0, 280, 153.5], [14, 214, 172]].forEach(t => [-.72, .72].forEach(o => box(t[1] - t[0], .14, .1, mat(0x8a8a8a, { metalness: .8, roughness: .35 }), wx((t[0] + t[1]) / 2), .22, wz(t[2]) + o))); }
/* 車庫棚：200 公尺長，鋼柱、深色斜屋頂，側面半開，天窗一格一格 */
{ const S = IT['SITE-SHED']; for (let x = S.x; x <= S.x + S.寬; x += 10) [S.y, S.y + S.深].forEach(y => pbox(x - .2, y - .2, .4, .4, 0, 7, mat(0x2e3236, { metalness: .5, roughness: .5 })));
  [[S.y + S.深 / 2, -1], [S.y + S.深 / 2, 1]].forEach((r, k) => { const p = box(S.寬 + 2, .3, S.深 / 2 + 1.2, mat(0x34383e, { roughness: .55, metalness: .4 }), wx(S.x + S.寬 / 2), 8.1, wz(r[0] + r[1] * (S.深 / 4 + .3))); p.rotation.x = r[1] * -.2; });
  pbox(S.x, S.y + S.深 - .1, S.寬, .2, 2.4, 6.8, mat(0x6a5a48)); for (let x = S.x + 5; x < S.x + S.寬; x += 10) GLOW.push([wx(x), 6.4, wz(S.y + S.深 / 2)]); }

/* ---------------- 夜航：九節車廂停在 C1–C9，車頭在東邊 ---------------- */
{ const body = mat(0x1e1c26, { roughness: .45, metalness: .35 }), stripe = mat(0x6f4aa8, { roughness: .5 }), winM = std({ color: 0x2a2a30, emissive: 0xffb866, emissiveIntensity: 0, roughness: .2 }); FAC.win = winM;
  for (let c = 1; c <= 9; c++) { const o = IT['SITE-BERTH-C' + c], x0 = o.x, zc = wz(153.5);
    if (c < 9) { box(19.4, 3.2, 2.9, body, wx(x0 + 10), 2.3, zc); const rf = new T.Mesh(new T.CylinderGeometry(1.5, 1.5, 19.4, 16, 1, false, 0, Math.PI), body); rf.rotation.z = Math.PI / 2; rf.rotation.x = 0; rf.position.set(wx(x0 + 10), 3.9, zc); rf.scale.set(1, 1, .35); rf.castShadow = true; scene.add(rf);
      box(19.5, .22, 2.95, stripe, wx(x0 + 10), 1.6, zc); for (let k = 0; k < 7; k++) { [-1, 1].forEach(s => box(1.6, 1.1, .05, winM, wx(x0 + 2.2 + k * 2.6), 2.75, zc + s * 1.46)); }
      [3, 17].forEach(dx => box(2.2, .6, 2.4, mat(0x111111), wx(x0 + dx), .65, zc)); }
    else { /* 車頭：鍋爐、駕駛室、煙囪，前燈 */ const bx = wx(x0 + 8); const boiler = new T.Mesh(new T.CylinderGeometry(1.35, 1.35, 11, 20), body); boiler.rotation.z = Math.PI / 2; boiler.position.set(bx + 2, 2.4, zc); boiler.castShadow = true; scene.add(boiler);
      box(5, 3.6, 3, body, wx(x0 + 2.8), 2.6, zc); box(5.4, .3, 3.3, body, wx(x0 + 2.8), 4.5, zc); const ch = new T.Mesh(new T.CylinderGeometry(.45, .35, 1.6, 12), body); ch.position.set(bx + 6, 4.3, zc); scene.add(ch);
      box(11, .22, 2.8, stripe, bx + 2, 1.5, zc); [-1, 1].forEach(s => box(1.2, 1, .05, winM, wx(x0 + 2.8), 3.2, zc + s * 1.52)); GLOW.push([bx + 7.6, 2.6, zc]);
      for (let k = 0; k < 4; k++) [-1, 1].forEach(s => { const w = new T.Mesh(new T.CylinderGeometry(.8, .8, .2, 16), mat(0x2a1a1a, { metalness: .5 })); w.rotation.x = Math.PI / 2; w.position.set(bx - 2 + k * 2.1, .8, zc + s * 1.25); scene.add(w); }); } } }

/* ---------------- 雨水花園、庭院、路燈、樹 ---------------- */
{ const G2 = IT['SITE-GARDEN'], water = new T.Mesh(new T.PlaneGeometry(G2.寬 - 4, G2.深 - 6).rotateX(-Math.PI / 2), std({ color: 0x5d7f86, roughness: .06, metalness: .2 })); water.position.set(wx(G2.x + G2.寬 / 2), .06, wz(G2.y + G2.深 / 2)); scene.add(water); FAC.water = water.material;
  const reeds = new T.InstancedMesh(new T.ConeGeometry(.08, 1.4, 4).translate(0, .7, 0), mat(0x8aa860), 900), m4 = new T.Matrix4();
  for (let i = 0; i < 900; i++) { const edge = rnd(), side = rnd() * 4 | 0; let x = G2.x + 2 + rnd() * (G2.寬 - 4), y = G2.y + 3 + rnd() * (G2.深 - 6); if (side === 0) x = G2.x + .5 + rnd() * 2; if (side === 1) x = G2.x + G2.寬 - 2.5 + rnd() * 2; if (side === 2 && edge < .5) y = G2.y + rnd() * 3;
    m4.makeRotationY(rnd() * 6).setPosition(wx(x), 0, wz(y)); m4.scale(new T.Vector3(1, .6 + rnd() * .8, 1)); reeds.setMatrixAt(i, m4); } scene.add(reeds);
  for (let k = 0; k < 26; k++) { const s = .4 + rnd() * .9, st = new T.Mesh(new T.DodecahedronGeometry(s, 0), mat(0x9a948a, { flatShading: true })); st.position.set(wx(G2.x + 1 + rnd() * (G2.寬 - 2)), s * .4, wz(G2.y + 1 + rnd() * (G2.深 - 2))); st.castShadow = true; scene.add(st); }
  /* 踏石小徑穿過花園 */ for (let y = G2.y + 4; y < G2.y + G2.深 - 3; y += 1.6) { const s = new T.Mesh(new T.CylinderGeometry(.55, .6, .2, 10), mat(0xcfc6b4)); s.position.set(wx(G2.x + G2.寬 / 2 + Math.sin(y * .3) * 3), .12, wz(y)); s.receiveShadow = true; scene.add(s); } }
/* 庭院：一棵大樹、一圈長凳、一個淺水盤 */
{ const o = IT['SITE-COURT-IN']; const basin = new T.Mesh(new T.CylinderGeometry(2.4, 2.6, .5, 24), mat(0xd9cfbc)); basin.position.set(wx(o.x + 4), .25, wz(o.y + 12)); scene.add(basin);
  const wv = new T.Mesh(new T.CircleGeometry(2.1, 24).rotateX(-Math.PI / 2), std({ color: 0x6f8f96, roughness: .05 })); wv.position.set(wx(o.x + 4), .52, wz(o.y + 12)); scene.add(wv);
  pbox(o.x + 11, o.y + 6, 3, .6, 0, .45, mat(0x9a6b44)); pbox(o.x + 11, o.y + 12, 3, .6, 0, .45, mat(0x9a6b44)); }
/* 步道邊的矮燈柱（一路從月台到大門、到飯店） */
P.items.filter(o => o.類型 === '走道' && o.id.indexOf('HALL') < 0).forEach(o => { const along = o.寬 >= o.深, n = Math.floor((along ? o.寬 : o.深) / 7);
  for (let k = 0; k <= n; k++) { const f = n ? k / n : .5; [-1, 1].forEach(s => { const x = along ? o.x + f * o.寬 : (s < 0 ? o.x - .8 : o.x + o.寬 + .8), y = along ? (s < 0 ? o.y - .8 : o.y + o.深 + .8) : o.y + f * o.深; if ((k + (s > 0 ? 1 : 0)) % 2) return;
    pbox(x - .12, y - .12, .24, .24, 0, .9, mat(0x2a2622)); LAMPS.push([wx(x), .95, wz(y)]); }); } });
/* 樹：避開建築、步道、軌道與月台 */
const SOLID = [];                                                               // 走路時擋人的方塊（圖上 x0, y0, x1, y1）
HQ.輪廓.forEach(r => SOLID.push([HQ.x + r.x, HQ.y + r.y, HQ.x + r.x + r.寬, HQ.y + r.y + r.深]));
['SITE-HOTEL', 'SITE-DORM-E', 'SITE-DORM-P'].forEach(id => { const o = IT[id]; SOLID.push([o.x, o.y, o.x + o.寬, o.y + o.深]); });
SOLID.push([HQ.x - 5, HQ.y + 30, HQ.x + 1, HQ.y + 36], [HQ.x + HQ.寬 - 1, HQ.y + 30, HQ.x + HQ.寬 + 5, HQ.y + 36]);
{ const G2 = IT['SITE-GARDEN']; SOLID.push([G2.x + 2, G2.y + 3, G2.x + G2.寬 - 2, G2.y + G2.深 - 3]); }
const NOTREE = SOLID.concat(P.items.filter(o => ['走道', '庭院', '月台', '車道', '車庫棚'].includes(o.類型)).map(o => [o.x - 3, o.y - 3, o.x + o.寬 + 3, o.y + o.深 + 3]), [[-50, 146, 330, 182]]);
const inR = (x, y, r) => x > r[0] && x < r[2] && y > r[1] && y < r[3];
const TREES = []; for (let i = 0; i < 1400 && TREES.length < 260; i++) { const x = -30 + rnd() * 340, y = -24 + rnd() * 196; if (NOTREE.some(r => inR(x, y, r))) continue; if (x > 0 && x < 280 && y > 20 && y < 140 && rnd() < .55) continue; TREES.push([x, y, .8 + rnd() * .7, rnd() < .18 ? 1 : 0]); }
[[96, 130], [52, 130], [100, 108], [48, 108], [128, 110], [172, 110], [196, 100], [200, 64]].forEach(p => TREES.push([p[0], p[1], 1.25, p[0] % 3 === 0 ? 1 : 0]));
const TREE_C = [[0x7fb85c, 0xf4b8cc], [0x4f8f48, 0x6aa452], [0xd9902e, 0xc8452c], [0x9aa69a, 0xe6edf0]][clock.se];
{ const trunk = new T.InstancedMesh(new T.CylinderGeometry(.18, .3, 3, 7).translate(0, 1.5, 0), mat(0x6b4a32), TREES.length), blobs = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), std({ flatShading: true, roughness: .8 }), TREES.length * 4), m4 = new T.Matrix4(), q = new T.Quaternion(), s = new T.Vector3(), p = new T.Vector3(), c = new T.Color();
  TREES.forEach((t, i) => { const k = t[2]; trunk.setMatrixAt(i, m4.compose(p.set(wx(t[0]), 0, wz(t[1])), q, s.set(k, k * 1.2, k)));
    [[0, 4.2, 0, 2.3], [1.3, 3.6, .6, 1.6], [-1.2, 3.7, -.5, 1.7], [.2, 5.2, -.3, 1.5]].forEach((b, j) => { blobs.setMatrixAt(i * 4 + j, m4.compose(p.set(wx(t[0]) + b[0] * k, b[1] * k * 1.1, wz(t[1]) + b[2] * k), q.setFromEuler(new T.Euler(rnd(), rnd() * 6, 0)), s.setScalar(b[3] * k)));
      blobs.setColorAt(i * 4 + j, c.set(TREE_C[t[3]]).multiplyScalar(.85 + rnd() * .25)); }); q.identity(); });
  trunk.castShadow = blobs.castShadow = true; blobs.receiveShadow = true; scene.add(trunk, blobs); }
/* 遠山：一層一層往遠處淡出，近的是林子、遠的是藍灰的稜線；晨霧在山腳 */
{ const MC = [0x4f6f4c, 0x6a8290, 0x8a9ab0, 0xa8b2c4]; for (let ring = 0; ring < 4; ring++) for (let k = 0; k < 34; k++) { const a = k / 34 * Math.PI * 2 + ring * .7, r = 380 + ring * 230 + rnd() * 60, h = 26 + rnd() * 40 + ring * 28;
    const g = new T.SphereGeometry(1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(120 + rnd() * 90, h, 90 + rnd() * 50); const m = new T.Mesh(g, mat(MC[ring], { roughness: 1 })); m.position.set(Math.cos(a) * r, -4, Math.sin(a) * r); m.rotation.y = -a; scene.add(m); }
  const mistT = ctex(256, 64, g => { const gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.6, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 64); });
  FAC.mist = new T.MeshBasicMaterial({ map: mistT, transparent: true, depthWrite: false, fog: false, side: T.DoubleSide, color: 0xffffff });
  [360, 520, 700].forEach((r, i) => { const m = new T.Mesh(new T.CylinderGeometry(r, r, 34 + i * 10, 64, 1, true), FAC.mist); m.position.y = 8 + i * 4; scene.add(m); }); }
/* ---------------- 發光：窗、燈、光暈 ---------------- */
const glowTex = ctex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,220,160,1)'); gr.addColorStop(.25, 'rgba(255,180,100,.55)'); gr.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
const glowPts = (list, size) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(list.flat(), 3)); const m = new T.PointsMaterial({ map: glowTex, size, transparent: true, depthWrite: false, blending: T.AdditiveBlending, color: 0xffffff }); const p = new T.Points(g, m); scene.add(p); return m; };
const lampHalo = glowPts(LAMPS, 2.4), bigHalo = glowPts(GLOW, 5);
{ const bulb = new T.InstancedMesh(new T.SphereGeometry(.16, 8, 6), new T.MeshBasicMaterial({ color: 0xffd9a0 }), LAMPS.length), m4 = new T.Matrix4(); LAMPS.forEach((p, i) => bulb.setMatrixAt(i, m4.makeTranslation(p[0], p[1], p[2]))); scene.add(bulb); FAC.bulb = bulb.material; }

/* ---------------- 人：Q 版黏土小人。訪客拉行李從月台走到大門、到飯店 ---------------- */
const PEOPLE = [], PC = [0xd96a4a, 0x3a8a8a, 0xe9c27a, 0x8a6aa8, 0x6a9a5a, 0xc9c2b0, 0x4a6fa8, 0xe58f9a];
function figure(col, bag) { const g = new T.Group(), skin = mat(0xf3d9bc), c = mat(col, { roughness: .7 });
  const body = new T.Mesh(new T.CylinderGeometry(.26, .4, .8, 12), c); body.position.y = .55; const head = new T.Mesh(new T.SphereGeometry(.34, 16, 12), skin); head.position.y = 1.25; const hair = new T.Mesh(new T.SphereGeometry(.36, 16, 12, 0, Math.PI * 2, 0, Math.PI * .55), mat(0x3a2a22)); hair.position.y = 1.3;
  [-1, 1].forEach(s => { const e = new T.Mesh(new T.SphereGeometry(.045, 8, 6), mat(0x1a1210)); e.position.set(s * .12, 1.27, .31); g.add(e); }); g.add(body, head, hair);
  if (bag) { const b = new T.Mesh(new T.BoxGeometry(.32, .5, .2), mat([0xb8392a, 0x6f4aa8, 0x2a5a6a][rnd() * 3 | 0])); b.position.set(.35, .35, -.45); const h = new T.Mesh(new T.BoxGeometry(.03, .5, .03), mat(0x222222)); h.position.set(.35, .75, -.35); h.rotation.x = .5; g.add(b, h); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.scale.setScalar(1.15); scene.add(g); return g; }
const ROUTES = [IT['SITE-ROUTE-HQ'].點, IT['SITE-ROUTE-HT'] && IT['SITE-ROUTE-HT'].點 ? IT['SITE-ROUTE-HT'].點 : [[164, 146], [164, 104], [136, 104], [136, 66], [158, 66], [158, 72]]];
const plen = pts => { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return L; };
const along = (pts, d) => { for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= l) return [a[0] + (b[0] - a[0]) * d / l, a[1] + (b[1] - a[1]) * d / l, Math.atan2(b[0] - a[0], -(b[1] - a[1]))]; d -= l; } const z = pts[pts.length - 1]; return [z[0], z[1], 0]; };
for (let k = 0; k < 14; k++) { const r = ROUTES[k % 2], L = plen(r); PEOPLE.push({ g: figure(PC[k % PC.length], k % 3 !== 2), r, L, d: rnd() * L, v: 1 + rnd() * .5, side: (rnd() - .5) * 1.2 }); }
for (let k = 0; k < 8; k++) { const g = figure(PC[(k + 3) % PC.length], false), x = 20 + rnd() * 190; g.position.set(wx(x), PH, wz(144 + rnd() * 3)); g.rotation.y = rnd() * 6; }   // 月台上等車、送行的人
for (let k = 0; k < 5; k++) { const g = figure(PC[(k + 5) % PC.length], false), o = IT['SITE-COURT-IN']; g.position.set(wx(o.x + 3 + rnd() * 10), 0, wz(o.y + 3 + rnd() * 12)); g.rotation.y = rnd() * 6; }

/* ---------------- 走路：玩家、碰撞、小地圖、互動點 ---------------- */
const me = { x: 74, y: 146, h: PH, face: Math.PI, g: figure(0xf2b65a, true) }, camS = { yaw: .08, pitch: .42, dist: 13 };
const onPlatform = (x, y) => x > PF.x && x < PF.x + PF.寬 && y > PF.y && y < PF.y + PF.深;
const free = (x, y) => x > -38 && x < 318 && y > -22 && y < 149.4 && !SOLID.some(r => x > r[0] - .4 && x < r[2] + .4 && y > r[1] - .4 && y < r[3] + .4) && !(y > 138.5 && y < 142 && !(x > 71 && x < 79) && !(x > 161 && x < 167) && x > PF.x && x < PF.x + PF.寬);
const SPOTS = [
  { x: 75, y: 117, r: 4, label: '公司大門', say: () => '公司大門。訪客沿著庭院步道往南，接待大廳在主棟一樓西側。' },
  { x: 76, y: 82, r: 4, label: '接待大廳', say: () => clock.per >= 1 && clock.per <= 3 ? '接待：「歡迎來到餘裕之境。出差、談合作請到左手邊接待台，面試請在大廳稍坐，人資會來帶你。」' : '大廳現在只留夜間值班。要住宿的話，飯店在東邊。' },
  { x: 158, y: 70, r: 4, label: '飯店大廳', say: () => '飯店櫃台：「訂房的大名？房卡在這裡。早餐七點開始，在一樓。」' },
  { x: 124, y: 75, r: 6, label: '雨水花園', say: () => ['雨水從屋頂流下來，先存在這裡，再慢慢滲回地下。', '池邊的蘆葦隨季節換色。', '踏石小徑走到底，就是飯店西側步道。'][Math.random() * 3 | 0] },
  { x: 100, y: 145, r: 6, label: '夜航月台', say: () => clock.day > .5 ? '夜航白天停在這裡整備，傍晚出發。九節車廂：圓頂觀景車在最前面。' : '夜航靠站中。旅客下車後，沿步道往南就是公司大門。' }
];
const mapc = $('mapc'), mg = mapc.getContext('2d'), MS = mapc.width / P.w, mapBase = document.createElement('canvas'); mapBase.width = mapc.width; mapBase.height = mapc.height;
{ const g = mapBase.getContext('2d'), X = x => x * MS, Y = y => (P.d - y) * MS; g.fillStyle = '#2c3a2c'; g.fillRect(0, 0, mapBase.width, mapBase.height);
  const col = { 軌道: '#6a6458', 車庫棚: '#4a4e56', 月台: '#d8cdb6', 建築: '#efe6d6', 庭院: '#b9c9a0', 走道: '#e6dcc6', 車道: '#57554f' };
  ['車道', '車庫棚', '軌道', '月台', '庭院', '走道', '建築'].forEach(k => P.items.filter(o => o.類型 === k).forEach(o => { g.fillStyle = col[k];
    if (o.輪廓) o.輪廓.forEach(r => g.fillRect(X(o.x + r.x), Y(o.y + r.y + r.深), r.寬 * MS, r.深 * MS)); else g.fillRect(X(o.x), Y(o.y + Math.max(o.深, 1)), Math.max(o.寬, 1) * MS, Math.max(o.深, 1) * MS); }));
  const G2 = IT['SITE-GARDEN']; g.fillStyle = '#6f8f96'; g.fillRect(X(G2.x + 2), Y(G2.y + G2.深 - 3), (G2.寬 - 4) * MS, (G2.深 - 6) * MS);
  g.fillStyle = '#3a3036'; g.font = '600 11px "Noto Sans TC",sans-serif'; g.textAlign = 'center'; [['總部', 76, 66], ['飯店', 166, 82], ['宿舍', 230, 82], ['宿舍', 230, 52], ['月台', 100, 145]].forEach(t => g.fillText(t[1] && t[0], X(t[1]), Y(t[2]) + 4)); }
function drawMap() { mg.drawImage(mapBase, 0, 0); const x = me.x * MS, y = (P.d - me.y) * MS; mg.save(); mg.translate(x, y); mg.rotate(me.face); mg.fillStyle = '#f2b65a'; mg.strokeStyle = '#2a1a10'; mg.lineWidth = 2; mg.beginPath(); mg.moveTo(0, -9); mg.lineTo(6, 6); mg.lineTo(0, 3); mg.lineTo(-6, 6); mg.closePath(); mg.fill(); mg.stroke(); mg.restore();
  mg.strokeStyle = 'rgba(242,182,90,.5)'; mg.lineWidth = 1.5; mg.beginPath(); mg.arc(x, y, 14, 0, 6.3); mg.stroke(); }
let sayT = 0; const say = s => { const e = $('say'); e.textContent = s; e.classList.add('show'); sayT = 5; };
const keys = new Set(), joy = { x: 0, y: 0, id: null }; let near = null, moved = SHOT;
addEventListener('keydown', e => { const k = e.key.toLowerCase(); if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) { keys.add(k); takeOver(); e.preventDefault(); } else if ((k === 'e' || k === 'enter') && near) say(near.say()); });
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
/* 自動導覽：從月台下車，走到公司大門、接待大廳，再回月台走去飯店，一圈一圈。手動一動就交給你，停手 15 秒後自己接回來 */
const TOUR = [[74, 146, 3], [74, 117], [76, 117], [76, 84, 6], [76, 117], [74, 117], [74, 146], [118, 146, 2], [164, 146], [164, 104], [136, 104], [136, 66], [158, 66], [158, 74, 6], [158, 66], [136, 66], [136, 104], [164, 104], [164, 146], [118, 146]];
const auto = { on: !SHOT, i: 1, wait: 0, idle: 0, intro: SHOT ? 0 : 7, said: null };
function takeOver() { moved = true; auto.on = false; auto.idle = 0; auto.intro = 0; }

/* ---------------- 每格 ---------------- */
let last = performance.now(), tAll = 0, lastMin = -1;
function frame(dt) {
  tAll += dt; const mNow = Math.floor(Date.now() / 60000); if (mNow !== lastMin) { lastMin = mNow; readClock(); const L = setSky();
    const lit = clamp(L.night + L.gold * .55 + (1 - L.day) * .3, 0, 1); FAC.hq.emissiveIntensity = FAC.hotel.emissiveIntensity = FAC.dorm.emissiveIntensity = 1.6 * lit; FAC.win.emissiveIntensity = 2.2 * lit; glassM.emissiveIntensity = .5 * lit;
    lampHalo.opacity = bigHalo.opacity = lit; FAC.mist.opacity = mix(.15, .9, L.gold + (1 - L.day) * .3) * (1 - L.night * .7); FAC.mist.color.copy(scene.fog.color).lerp(C(0xffffff), .3); FAC.bulb.color.setScalar(mix(.6, 1.4, lit));
    $('clock').innerHTML = `台灣時間 <span>${String(Math.floor(clock.h)).padStart(2, '0')}:${String(Math.floor(clock.h % 1 * 60)).padStart(2, '0')}</span><br>${clock.seasons[clock.se]}・${clock.periods[clock.per]}`; }
  /* 訪客沿路線走，走到底再從月台重來 */
  PEOPLE.forEach(o => { o.d += o.v * dt; if (o.d > o.L) o.d = 0; const p = along(o.r, o.d); o.g.position.set(wx(p[0] + o.side * Math.cos(p[2])), onPlatform(p[0], p[1]) ? PH : 0, wz(p[1] + o.side * Math.sin(p[2]))); o.g.rotation.y = p[2]; o.g.position.y += Math.abs(Math.sin(o.d * 3)) * .06; });
  /* 玩家 */
  let ix = joy.x + ((keys.has('d') || keys.has('arrowright')) ? 1 : 0) - ((keys.has('a') || keys.has('arrowleft')) ? 1 : 0), iy = joy.y + ((keys.has('w') || keys.has('arrowup')) ? 1 : 0) - ((keys.has('s') || keys.has('arrowdown')) ? 1 : 0);
  let il = Math.hypot(ix, iy);
  if (il > .05) auto.idle = 0; else if (!auto.on && !SHOT && joy.id === null) { auto.idle += dt; if (auto.idle > 15) { auto.on = true; let b = 0, bd = 1e9; TOUR.forEach((p, i) => { const d = Math.hypot(p[0] - me.x, p[1] - me.y); if (d < bd) { bd = d; b = i; } }); auto.i = b; auto.wait = 0; } }
  if (auto.on && auto.intro <= 0) { const p = TOUR[auto.i], dx = p[0] - me.x, dy = p[1] - me.y, d = Math.hypot(dx, dy);
    if (auto.wait > 0) auto.wait -= dt;
    else if (d < .15) { if (p[2]) auto.wait = p[2]; auto.i = (auto.i + 1) % TOUR.length; }
    else { const sp = Math.min(d, 3.2 * dt); me.x += dx / d * sp; me.y += dy / d * sp; let f = Math.atan2(dx, dy), df = f - me.face; df = Math.atan2(Math.sin(df), Math.cos(df)); me.face += df * Math.min(1, dt * 6); il = 1; }
    let ty = me.face - Math.PI, dy2 = ty - camS.yaw; dy2 = Math.atan2(Math.sin(dy2), Math.cos(dy2)); camS.yaw += dy2 * Math.min(1, dt * .9); camS.pitch += (.34 - camS.pitch) * Math.min(1, dt); camS.dist += (11 - camS.dist) * Math.min(1, dt); ix = iy = 0; }
  if (auto.intro > 0) { auto.intro -= dt; if (auto.intro <= 0) moved = true; }
  if (Math.hypot(ix, iy) > .05) { ix /= Math.max(1, il); iy /= Math.max(1, il); const sp = 6 * dt, fx = -Math.sin(camS.yaw), fy = -Math.cos(camS.yaw), rx = -Math.cos(camS.yaw), ry = Math.sin(camS.yaw);
    const dx = (fx * iy + rx * ix) * sp, dy = (fy * iy + ry * ix) * sp; if (free(me.x + dx, me.y)) me.x += dx; if (free(me.x, me.y + dy)) me.y += dy; me.face = Math.atan2(dx, dy); }
  const th = onPlatform(me.x, me.y) ? PH : (me.x > 71 && me.x < 79 && me.y > 138 && me.y < 142) || (me.x > 161 && me.x < 167 && me.y > 138 && me.y < 142) ? PH * (me.y - 138) / 4 : 0; me.h += (th - me.h) * Math.min(1, dt * 10);
  me.g.position.set(wx(me.x), me.h + (il > .05 ? Math.abs(Math.sin(tAll * 9)) * .08 : 0), wz(me.y)); me.g.rotation.y = Math.PI - me.face;
  near = SPOTS.find(s => Math.hypot(s.x - me.x, s.y - me.y) < s.r) || null; const act = $('act'); act.textContent = near ? near.label : ''; act.classList.toggle('show', !!near);
  if (near !== auto.said) { auto.said = near; if (near && auto.on && auto.intro <= 0) say(near.say()); }
  if (sayT > 0) { sayT -= dt; if (sayT <= 0) $('say').classList.remove('show'); }
  if (uiT > 0) { if (joy.id !== null) uiT = 6; uiT -= dt; if (uiT <= 0) document.body.classList.remove('ui'); }
  /* 鏡頭：一開始是清晨的園區全景（像定調圖），一動就跟到玩家背後 */
  const tx = wx(me.x), tz = wz(me.y), ty = me.h + 1.6;
  if (!moved) { const a = tAll * .02; cam.position.set(wx(60) + Math.sin(a) * 30, 46, wz(205)); cam.lookAt(wx(120), 2, wz(70)); }
  else { const cx = tx + Math.sin(camS.yaw) * Math.cos(camS.pitch) * camS.dist, cz = tz - Math.cos(camS.yaw) * Math.cos(camS.pitch) * camS.dist, cy = ty + Math.sin(camS.pitch) * camS.dist; cam.position.lerp(new T.Vector3(cx, Math.max(cy, .6), cz), SHOT ? 1 : Math.min(1, dt * (auto.on ? 1.6 : 6))); cam.lookAt(tx, ty, tz); }
  drawMap(); R.render(scene, cam);
}
function loop(now) { const dt = Math.min(.05, (now - last) / 1000); last = now; frame(dt); requestAnimationFrame(loop); }
window.YY = { me, camS, frame, shot: (o) => { if (o) { Object.assign(me, o.me || {}); Object.assign(camS, o.cam || {}); moved = o.walk !== false; } for (let i = 0; i < (o && o.n || 30); i++) frame(1 / 30); return view.toDataURL('image/jpeg', .9); }, setCam: (p, t) => { moved = false; cam.position.set(...p); cam.lookAt(...t); R.render(scene, cam); return view.toDataURL('image/jpeg', .9); } };
$('veil').classList.add('gone');
if (!SHOT) requestAnimationFrame(loop); else frame(1 / 30);
})();
