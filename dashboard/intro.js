/* 餘裕之境・開場（第三版，約 32 秒，全自動）
 * 第二版用程式方塊蓋城市，質感差太多（Quan：「太爛了」）。這一版直接拍 Quan 核准的圖紙原畫（DT01）：
 *   每張原畫先用深度模型（Depth Anything V2）算出前後景，變成一張有深度的 3D 面，
 *   再用運鏡庫 lib/cammoves.js 去推、移、搖、升，近景移得快、遠景移得慢，看起來像真的攝影機在現場。
 *   後製 lib/filmpost.js 做景深、光暈、暗角、顆粒；原畫的色不洗掉（tone 0）。
 *   依台北時間：白天照原畫；黃昏、夜裡把天空壓暗、只留窗光與燈（同一張圖算出來，不另外畫）。
 *
 *  鏡 1  上搖       大樹樹幹往上搖到樹冠，台北時間問候
 *  鏡 2  推鏡       站在斑馬線前，慢慢推向大樓正面
 *  鏡 3  橫移       庭園：大樹與雕塑從前景滑過，大樓在後
 *  鏡 4  變焦轉移   步道長椅 → 對焦轉到遠處的大樓
 *  鏡 5  橫搖       入口旁的燈具植栽
 *  鏡 6  推拉變焦   雨棚與大門：門口不動、背景逼近
 *  鏡 7  環繞       帷幕與銅木鰭的轉角
 *  鏡 8  升降臂上拉 屋頂光電板與綠屋頂
 *  鏡 9  拉鏡＋空拍 整座園區鳥瞰，「餘裕之境」浮現，選單出現，8 秒後自動走進辦公大樓
 *
 * 網址參數：?t=12 從第 12 秒開始；?still 停在那一秒；?noauto 不自動進大樓；?shots 顯示鏡頭名稱；?h=21 假裝台北幾點
 * 輕點：第一次輕點開聲音（右上角有小提示）；之後輕點跳到最後的鳥瞰。
 */
(() => {
const T = THREE, QS = new URLSearchParams(location.search), CM = CamMoves;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), seg = (t, a, b) => clamp((t - a) / (b - a)), lerp = (a, b, k) => a + (b - a) * k;
const D2R = Math.PI / 180;

/* ---------- 台灣時間 ---------- */
const TPd = new Date(Date.now() + 8 * 3600e3), TH = QS.has('h') ? +QS.get('h') : TPd.getUTCHours() + TPd.getUTCMinutes() / 60;
const HHMM = `${String(Math.floor(TH)).padStart(2, '0')}:${String(Math.floor((TH % 1) * 60)).padStart(2, '0')}`;
const NIGHT = TH < 5 || TH >= 19.5 ? 1 : TH < 6.5 ? 1 - (TH - 5) / 1.5 : TH > 17 ? (TH - 17) / 2.5 : 0;   // 0 白天、1 深夜
const GREET = TH < 5 ? '這麼晚了，還在忙嗎' : TH < 11 ? '早安' : TH < 14 ? '午安' : TH < 18 ? '午後好' : TH < 22 ? '晚上好' : '夜深了，還沒睡呀';

/* ---------- 渲染器＋後製 ---------- */
const stage = document.getElementById('stage');
const renderer = new T.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.NoToneMapping;
stage.appendChild(renderer.domElement);
const post = FilmPost(renderer);
const camera = new T.PerspectiveCamera(40, innerWidth / innerHeight, 0.2, 400);
addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); });
const scene = new T.Scene(); scene.background = new T.Color(0x120f1c);

/* ---------- 原畫 → 有深度的 3D 面 ---------- */
const FI = 46 * D2R;   // 假設原畫是用垂直 46° 的鏡頭拍的
const plateMat = (tex, near, far) => new T.ShaderMaterial({
  transparent: true, depthWrite: true,
  uniforms: { map: { value: tex }, night: { value: NIGHT }, opacity: { value: 1 } },
  vertexShader: 'attribute float disp; varying vec2 vUv; varying float vD; void main(){ vUv = uv; vD = disp; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D map; uniform float night; uniform float opacity; varying vec2 vUv; varying float vD;
    void main(){
      vec3 c = texture2D(map, vUv).rgb;
      float l = dot(c, vec3(0.2126, 0.7152, 0.0722)), sat = max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b));
      // 窗光與燈：亮、偏暖、夠飽和的地方；天空：最遠又偏藍
      float lamp = smoothstep(0.32, 0.75, l) * smoothstep(0.08, 0.3, c.r - c.b) * smoothstep(0.15, 0.4, sat);
      float sky = smoothstep(0.1, 0.02, vD) * smoothstep(-0.02, 0.06, c.b - c.r * 0.85);
      vec3 dusk = c * vec3(0.55, 0.42, 0.62) + lamp * c * 0.9;
      vec3 deep = c * vec3(0.07, 0.08, 0.16) + lamp * c * vec3(2.0, 1.7, 1.2);
      vec3 skyD = mix(vec3(0.42, 0.22, 0.32), vec3(0.08, 0.06, 0.2), vUv.y), skyN = mix(vec3(0.03, 0.025, 0.07), vec3(0.004, 0.004, 0.02), vUv.y);
      dusk = mix(dusk, skyD, sky); deep = mix(deep, skyN, sky);
      vec3 o = night < 0.5 ? mix(c, dusk, night * 2.0) : mix(dusk, deep, night * 2.0 - 1.0);
      gl_FragColor = vec4(o, opacity); }` });

function buildPlate(img, depthImg, o) {
  const A = img.width / img.height, near = o.near || 6, far = o.far || 90;
  const cv = document.createElement('canvas'); cv.width = depthImg.width; cv.height = depthImg.height;
  const cx = cv.getContext('2d'); cx.drawImage(depthImg, 0, 0); const dd = cx.getImageData(0, 0, cv.width, cv.height).data;
  const sample = (u, v) => { const x = Math.min(cv.width - 1, Math.round(u * (cv.width - 1))), y = Math.min(cv.height - 1, Math.round((1 - v) * (cv.height - 1))); return dd[(y * cv.width + x) * 4] / 255; };
  const NX = Math.round(Math.min(320, cv.width)), NY = Math.round(NX / A);
  const g = new T.PlaneGeometry(1, 1, NX, NY), P = g.attributes.position, UV = g.attributes.uv, disp = new Float32Array(P.count);
  const ty = Math.tan(FI / 2), tx = ty * A;
  for (let i = 0; i < P.count; i++) {
    const u = UV.getX(i), v = UV.getY(i), d = sample(u, v), z = 1 / lerp(1 / far, 1 / near, d);
    disp[i] = d; P.setXYZ(i, (u * 2 - 1) * tx * z, (v * 2 - 1) * ty * z, -z);
  }
  g.setAttribute('disp', new T.BufferAttribute(disp, 1)); g.computeBoundingSphere();
  const tex = new T.Texture(img); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8; tex.generateMipmaps = true; tex.minFilter = T.LinearMipmapLinearFilter; tex.needsUpdate = true;
  const m = new T.Mesh(g, plateMat(tex, near, far)); m.frustumCulled = false; m.visible = false; scene.add(m);
  if (o.indoor) m.material.uniforms.night.value = NIGHT * 0.3;   // 室內晚上燈還開著，只壓暗窗外
  return { mesh: m, A };
}

// 剖面由下往上，每層在做什麼（跟辦公大樓 office3d.js 的 FLOORS 一致；9F 廚房層是新加的，剖面圖上沒有，跟屋頂一起講）
const FLOORS = [['B2', '機房層', '水箱・加壓機房・電氣室'], ['B1', '停車層', '停車場・物流備品'], ['1F', '大廳', '接待・靜音洽談包廂・活動舞台・夜航沙盤'], ['2F', '學習層', 'AI 學習教室・會議室'],
  ['3F', '研究層', '投資研究圖書館・分析區・金融辦公室'], ['4F', '開發層', 'AI 開發區・測試實驗室・品管區'], ['5F', '創作層', '綠幕工作室・後製剪輯・繪畫室・錄音室'], ['6F', '共享層', '開放座位・咖啡吧'],
  ['7F', '擴充層', '彈性擴充辦公・點靈室'], ['8F', '靜修層', '老闆辦公室・靜修書房・休憩區'], ['9F・RF', '廚房層・屋頂層', '掌杓人的專業廚房與員工餐廳・太陽能板與屋頂花園']];
const FLOOR_TAGS = ['1F', 'B1', 'B2', '2F', '3F', '4F', '5F', '6F', '7F', '8F', '9F', 'RF'];   // 走的順序：進門的 1F → 往下 B1、B2 → 再一路往上到屋頂
// 每層室內原畫（GPT 依剖面配置畫，放 intro/floors/<樓層>.jpg）；有幾張就走幾層，一張都沒有就退回剖面圖
const FLOOR_ART = [['B2', '機房層', '水箱・加壓泵浦・電氣室'], ['B1', '停車層', '停車場・物流備品・收發室'], ['1F', '大廳', '接待櫃台・靜音洽談包廂・作品展示牆・活動舞台'], ['2F', '學習層', 'AI 學習教室・實作教室・會議室'],
  ['3F', '研究層', '投資研究圖書館・分析區・金融辦公室'], ['4F', '開發層', 'AI 開發區・測試實驗室・驗證品管區'], ['5F', '創作層', '綠幕攝影棚・後製剪輯・繪畫室・錄音室'], ['6F', '共享層', '共享工作區・開放座位・咖啡吧・交誼區'],
  ['7F', '擴充層', '彈性辦公區・點靈室'], ['8F', '靜修層', '老闆辦公室・個人靜修書房・家庭餐飲・休憩區'], ['9F', '廚房層', '掌杓人的熱廚區・冷藏庫・備料・洗滌・員工餐廳'], ['RF', '屋頂層', '屋頂花園・太陽能板・機電設備']]
  .filter(f => FLOOR_TAGS.includes(f[0])).sort((a, b) => FLOOR_TAGS.indexOf(a[0]) - FLOOR_TAGS.indexOf(b[0]));
/* ---------- 分鏡：每顆鏡頭都在自己原畫的座標裡（相機原點＝原畫的拍攝點，-z 往前） ---------- */
// fov 40 ＝剛好塞滿畫面，越小越近；fx／fy 是直式手機時要把畫面中心偏到哪（-1 左 … 1 右）
const fcap = f => `<b>${f[0]}　${f[1]}</b><small>${f[2]}</small>`;
const FLOOR_MOVES = [
  () => CM.dollyIn({ pos: [0, 0, 0], look: [0, -0.4, -20], dist: 1.5, ease: 'out' }),
  () => CM.truck({ pos: [-0.8, 0, 0], look: [-0.8, -0.3, -20], dist: 1.6, ease: 'inOut' }),
  () => CM.pan({ pos: [0, 0, 0], look: [-1.6, -0.3, -20], angle: -0.16, ease: 'inOut' }),
  () => CM.rackFocus({ pos: [0, 0, 0], look: [0, -0.5, -20], near: [0, -1, -6], far: [0, 0, -18], fov: 37, aperture: 0.6 }),
  () => CM.orbit({ center: [0, -0.2, -12], radius: 12, height: 0.2, a0: 0.06, a1: -0.06, ease: 'inOut' }),
];
const FLOOR_SHOTS = FLOOR_ART.map((f, i) => ({ img: 'f-' + f[0], src: `intro/floors/${f[0]}`, name: f[0] + ' ' + f[1], dur: 2.8, near: 3.5, far: 45, ap: 0.18, cap: fcap(f), floor: true, indoor: f[0] !== 'RF', move: FLOOR_MOVES[i % FLOOR_MOVES.length]() }));
const SH = [
  { img: 'tree', name: '上搖', dur: 3.6, near: 5, far: 70, ap: 0.25, move: CM.tilt({ pos: [0, 0, 0], look: [0, -4.2, -20], angle: 0.42, ease: 'inOut' }) },
  { img: 'street', name: '推鏡', dur: 3.6, near: 5, far: 80, ap: 0.12, move: CM.dollyIn({ pos: [0, -0.2, 0], look: [0, -0.4, -30], dist: 1.6, ease: 'out' }) },
  { img: 'garden', name: '橫移', dur: 3.8, near: 4.5, far: 80, ap: 0.3, fx: -0.2, move: CM.truck({ pos: [-1.1, 0, 0], look: [-1.1, 0.2, -25], dist: 2.2, ease: 'inOut' }) },
  { img: 'bench', name: '變焦轉移', dur: 3.6, near: 4, far: 70, fx: 0.1, move: CM.rackFocus({ pos: [0, 0, 0], look: [0.3, -0.4, -20], near: [0.5, -1.6, -7], far: [0.8, 2.5, -48], fov: 37, aperture: 1.1 }) },
  { img: 'lamps', name: '橫搖', dur: 3.2, near: 4.5, far: 70, ap: 0.2, move: CM.pan({ pos: [0, 0, 0], look: [-2.2, 0, -20], angle: -0.2, ease: 'inOut' }) },
  { img: 'corner', name: '環繞', dur: 3.0, near: 6, far: 70, ap: 0.18, move: CM.orbit({ center: [0, 0, -15], radius: 15, height: 0, a0: -0.07, a1: 0.07, ease: 'inOut' }) },
  { img: 'entrance', name: '推拉變焦', dur: 3.8, near: 6, far: 60, ap: 0.25, fx: 0.15, move: (u, t) => { const k = CM.ease.inOut(u), z = lerp(-2.6, 0, k), f = 2 * Math.atan(Math.tan(20 * D2R) * (16 + z) / 16) / D2R; return { pos: new T.Vector3(0, 0, z), look: new T.Vector3(0, -0.2, z - 20), fov: f, roll: 0, focus: 16 + z }; } },
  // —— 走進室內 ——
  ...(FLOOR_SHOTS.length ? FLOOR_SHOTS.slice(0, 1) : []),
  { img: 'lobby', indoor: true, name: '推鏡＋變焦轉移', cap: '<b>1F　大廳</b><small>夜航沙盤上的小火車，照真的班表在繞</small>', dur: 4.4, near: 3.5, far: 40, move: (u, t) => { const k = CM.ease.out(u); return { pos: new T.Vector3(0.2 * k, -0.25 * k, -1.8 * k), look: new T.Vector3(0.6 * k, -1.2, -20), fov: 40, roll: 0, focus: lerp(7.5, 10, CM.ease.inOut(u)), aperture: 0.3 }; } },
  ...(FLOOR_SHOTS.length ? FLOOR_SHOTS.slice(1) : []),
  ...(FLOOR_SHOTS.length ? [] : [{ img: 'cutaway', name: '升降（剖面逐層）', dur: 10, near: 18, far: 22, ap: 0, move: (u, t) => ({ pos: new T.Vector3(0, 0, 0), look: new T.Vector3(0, 0, -20), fov: camera.aspect < 1 ? 24 : 40, roll: 0, pitchN: lerp(-1, 1, CM.ease.inOut(clamp(u * 1.08 - 0.04))) }) }]),
  ...(FLOOR_TAGS.includes('RF') ? [] : [{ img: 'roof', name: '升降臂上拉', dur: 3.6, near: 6, far: 80, ap: 0.15, move: CM.craneUp({ pos: [0, -0.9, 0], look: [0, -1.6, -20], rise: 1.8, back: 0.6, lookRise: 1.0, ease: 'inOut' }) }]),
  { img: 'aerial', name: '拉鏡＋空拍', dur: 40, near: 9, far: 70, ap: 0.08, fy: -0.1, move: (u, t) => { const k = CM.ease.out(clamp(u * 40 / 7)), a = Math.sin(t * 0.12) * 0.02;
      return { pos: new T.Vector3(Math.sin(a) * 3, lerp(-0.6, 0, k), lerp(-3.2, 0, k)), look: new T.Vector3(Math.sin(a) * 3, lerp(-1.6, -0.4, k), -30), fov: 40, roll: 0 }; } },
];
SH.forEach(s => { s.cut = true; });
const DIR = CM.Director(SH, { blend: 0 });
const LAST = DIR.shots[SH.length - 1].start, TITLE_T = LAST + 1.2, MENU_T = LAST + 4.2, AUTO_GO = 8, XF = 0.7;   // XF：溶接秒數

/* ---------- 浮塵／螢火：在相機前面飄，白天是陽光裡的塵，夜裡是螢火 ---------- */
const NP = 70, pg = new T.BufferGeometry(), pp = new Float32Array(NP * 3), seeds = [];
for (let i = 0; i < NP; i++) seeds.push([Math.random() * 2 - 1, Math.random() * 2 - 1, 3 + Math.random() * 9, Math.random() * 6.28]);
pg.setAttribute('position', new T.BufferAttribute(pp, 3));
const dotTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,240,210,.5)'); g.addColorStop(1, 'rgba(255,240,210,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })();
const motes = new T.Points(pg, new T.PointsMaterial({ size: NIGHT > 0.5 ? 0.09 : 0.05, map: dotTex, color: NIGHT > 0.5 ? 0xd8ff9a : 0xffe6b8, transparent: true, opacity: 0.55, depthWrite: false, blending: T.AdditiveBlending }));
motes.frustumCulled = false; scene.add(motes);

/* ---------- 文字 ---------- */
const capEl = document.getElementById('cap'), menuEl = document.getElementById('menu'), ringEl = document.getElementById('ring'), titleEl = document.getElementById('title'), loadEl = document.getElementById('load');
const shotEl = QS.has('shots') ? Object.assign(document.body.appendChild(document.createElement('div')), { style: 'position:fixed;left:12px;bottom:10px;font:12px sans-serif;color:#fff8;letter-spacing:.1em;z-index:9' }) : null;
const SI = n => DIR.shots.findIndex(x => x.img === n), SS = n => DIR.shots[SI(n)];
const cutCap = t => { const s = DIR.at(t), f = FLOORS[clamp(Math.round((s.pitchN + 1) / 2 * (FLOORS.length - 1)), 0, FLOORS.length - 1)]; return `<b>${f[0]}　${f[1]}</b><small>${f[2]}</small>`; };
const CAPS = [[0.5, 3.4, `${HHMM}　台北・${GREET}`], [SS('street').start + 0.5, SS('garden').start - 0.2, '餘裕之境'], [SS('entrance').start + 0.5, SS('entrance').start + SS('entrance').dur - 0.2, '大門開著，等你回來'],
  ...DIR.shots.filter(x => x.cap).map(x => [x.start + 0.4, x.start + x.dur - 0.15, x.cap])];
if (SI('cutaway') >= 0) CAPS.push([SS('cutaway').start + 0.4, SS('cutaway').start + SS('cutaway').dur - 0.3, cutCap]);
let capNow = null;
function setCap(t) { const c = CAPS.find(([a, b]) => t >= a && t < b), s = c ? (typeof c[2] === 'function' ? c[2](t) : c[2]) : ''; if (s !== capNow) { if (s && capNow) onFloor(); capNow = s; if (s) capEl.innerHTML = s; capEl.style.opacity = s ? 1 : 0; } }
let menuTouched = QS.has('noauto') || QS.has('still');
menuEl.addEventListener('pointerdown', () => { menuTouched = true; ringEl.style.strokeDashoffset = 56.5; }, { passive: true });

/* ---------- 每一格 ---------- */
const plates = {};
const tmpV = new T.Vector3();
function fit(s, sh, A) {
  // 依原畫比例與螢幕比例算最大可用視角，再把鏡頭方向夾在原畫範圍內（不會看到原畫外面）
  const asp = camera.aspect, tI = Math.tan(FI / 2), tc = tI * Math.min(1, A / asp) * 0.88 * Math.tan(s.fov / 2 * D2R) / Math.tan(20 * D2R);
  const halfV = Math.atan(tc), halfH = Math.atan(tc * asp), imgH = Math.atan(tI * A), imgV = FI / 2;
  const rangeY = Math.max(0, imgH - halfH) * 0.92, rangeP = Math.max(0, imgV - halfV) * 0.92;
  const d = tmpV.copy(s.look).sub(s.pos).normalize();
  let yaw = Math.atan2(d.x, -d.z), pitch = Math.asin(clamp(d.y, -1, 1));
  if (asp < A) yaw += (sh.fx || 0) * rangeY; if (asp > A) pitch += (sh.fy || 0) * rangeP;
  if (s.pitchN != null) pitch = s.pitchN * rangeP;
  yaw = clamp(yaw, -rangeY, rangeY); pitch = clamp(pitch, -rangeP, rangeP);
  s.look.copy(s.pos).add(new T.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(20));
  s.fov = halfV * 2 / D2R;
  return s;
}
// 顯卡記憶體：二十幾張原畫全放上去，手機會畫不出來。只留上一顆、這一顆、下一顆的貼圖，其他的先收掉（圖還在，要用時再上）
let texShot = -1;
function manageTex(i) {
  if (i === texShot) return; texShot = i;
  const keep = new Set([i - 1, i, i + 1, i + 2].filter(k => k >= 0 && k < DIR.shots.length).map(k => DIR.shots[k].img));
  for (const k in plates) { const tex = plates[k].mesh.material.uniforms.map.value; if (keep.has(k)) { if (!plates[k].up) { renderer.initTexture(tex); plates[k].up = true; } } else if (plates[k].up) { tex.dispose(); plates[k].up = false; } }
}
function frame(t) {
  const i = DIR.index(t), sh = DIR.shots[i], P = plates[sh.img];
  manageTex(i);
  const s = fit(DIR.at(t), sh, P.A);
  CM.apply(camera, s);
  for (const k in plates) plates[k].mesh.visible = false;
  P.mesh.visible = true; P.mesh.material.uniforms.opacity.value = 1; P.mesh.renderOrder = 0; P.mesh.material.depthTest = true;
  // 溶接：上一張原畫在新鏡頭前面慢慢淡掉
  const since = t - sh.start;
  if (i > 0 && since < XF) { const Q = plates[DIR.shots[i - 1].img]; Q.mesh.visible = true; Q.mesh.renderOrder = 1; Q.mesh.material.depthTest = false; Q.mesh.material.uniforms.opacity.value = 1 - CM.ease.inOut(since / XF); }
  // 浮塵貼著相機
  for (let k = 0; k < NP; k++) { const q = seeds[k], z = q[2], w = Math.tan(s.fov / 2 * D2R) * z;
    pp.set([q[0] * w * camera.aspect + Math.sin(t * 0.4 + q[3]) * 0.3, q[1] * w + Math.sin(t * 0.25 + q[3] * 2) * 0.4 + ((t * 0.08 + q[3]) % 1) * 0.3, -z], k * 3); }
  pg.attributes.position.needsUpdate = true; motes.position.copy(camera.position); motes.quaternion.copy(camera.quaternion);
  motes.material.opacity = (NIGHT > 0.5 ? 0.5 + 0.4 * Math.sin(t * 3) : 0.45);
  const focus = s.focus ?? (sh.focusD || 14), ap = s.aperture ?? (sh.ap ?? 0.15);
  post.render(scene, camera, { focus, aperture: ap, blur: 0, tone: 0, grade: 0.35, bloom: 0.3 + NIGHT * 0.3, threshold: NIGHT > 0.5 ? 0.6 : 0.85, vignette: 0.42, grain: 0.028, exposure: 1.0 });
  setCap(t);
  titleEl.classList.toggle('on', t >= TITLE_T);
  if (shotEl) shotEl.textContent = `${t.toFixed(1)}s　${sh.name}`;
  menuEl.classList.toggle('on', t >= MENU_T);
  if (t >= MENU_T && !menuTouched) { const u = seg(t, MENU_T, MENU_T + AUTO_GO); ringEl.style.strokeDashoffset = (56.5 * (1 - u)).toFixed(1); if (u >= 1) { menuTouched = true; location.href = 'office3d.html'; } }
}

/* ---------- 聲音：配樂＋環境音（白天鳥鳴與風、夜裡蟲鳴）＋轉場與逐層的叮聲 ----------
 * 瀏覽器規定：沒有輕點過，網頁不能自己出聲。所以一打開就先試著播；被擋下就在右上角放一個小小的「輕點開聲音」，
 * 輕點畫面任何地方都會開（第一下只開聲音，不會跳過影片）。開過聲音會記住，進辦公大樓那頁也會提醒。 */
const music = new Audio('audio/source/' + (NIGHT > 0.5 ? 'night-all-clair-de-lune-music-box.mp3' : NIGHT > 0.1 ? 'evening-all-golden-whisper.mp3' : 'morning-all-calm-morning.mp3'));
music.loop = true; music.volume = 0; music.preload = 'auto';
const soundEl = document.getElementById('sound');
let soundOn = false, AC = null, bus = null, amb = null, indoor = 0;
function noiseBuf(sec) { const n = AC.sampleRate * sec, b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0); let last = 0; for (let i = 0; i < n; i++) { last = last * 0.97 + (Math.random() * 2 - 1) * 0.03; d[i] = last * 6; } return b; }
function env(g, at, a, peak, rel) { g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(peak, at + a); g.gain.exponentialRampToValueAtTime(0.0001, at + a + rel); }
function chime(f, v = 0.05, at = 0) { if (!AC) return; const t0 = AC.currentTime + at; [1, 2.76, 5.4].forEach((m, k) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = f * m; env(g, t0, 0.005, v / (1 + k * 2.5), 1.6 / (1 + k)); o.connect(g); g.connect(bus); o.start(t0); o.stop(t0 + 2); }); }
function whoosh(v = 0.05, dur = 0.9) { if (!AC) return; const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(), t0 = AC.currentTime; s.buffer = noiseBuf(dur); f.type = 'bandpass'; f.Q.value = 0.8; f.frequency.setValueAtTime(300, t0); f.frequency.exponentialRampToValueAtTime(1800, t0 + dur * 0.6); env(g, t0, dur * 0.45, v, dur * 0.55); s.connect(f); f.connect(g); g.connect(bus); s.start(t0); }
function bird() { if (!AC || indoor > 0.5) return; const t0 = AC.currentTime, base = 2600 + Math.random() * 1600, n = 2 + (Math.random() * 3 | 0);
  for (let i = 0; i < n; i++) { const o = AC.createOscillator(), g = AC.createGain(), a = t0 + i * (0.09 + Math.random() * 0.05); o.type = 'sine'; o.frequency.setValueAtTime(base, a); o.frequency.exponentialRampToValueAtTime(base * (1.3 + Math.random() * 0.4), a + 0.06); env(g, a, 0.01, 0.018, 0.07); o.connect(g); g.connect(amb); o.start(a); o.stop(a + 0.12); } }
function startAmbience() {
  amb = AC.createGain(); amb.gain.value = 1; amb.connect(bus);
  const wind = AC.createBufferSource(), wf = AC.createBiquadFilter(), wg = AC.createGain(); wind.buffer = noiseBuf(4); wind.loop = true; wf.type = 'lowpass'; wf.frequency.value = 520; wg.gain.value = 0.05; wind.connect(wf); wf.connect(wg); wg.connect(amb); wind.start();
  if (NIGHT > 0.5) {   // 蟲鳴：高頻正弦，被快速開關
    const o = AC.createOscillator(), am = AC.createOscillator(), amG = AC.createGain(), g = AC.createGain(); o.frequency.value = 4300; am.type = 'square'; am.frequency.value = 28; amG.gain.value = 0.006; g.gain.value = 0.006;
    am.connect(amG); amG.connect(g.gain); o.connect(g); g.connect(amb); o.start(); am.start();
  } else (function loopBird() { bird(); setTimeout(loopBird, 1400 + Math.random() * 3200); })();
}
function startSound() {
  if (soundOn) return;
  try { if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)(); bus = AC.createGain(); bus.gain.value = 1; bus.connect(AC.destination); startAmbience(); } if (AC.state === 'suspended') AC.resume(); } catch (e) { /* 沒有也沒關係，至少有配樂 */ }
  music.play().then(() => { soundOn = true; soundEl.classList.remove('on'); try { sessionStorage.setItem('yuyu-sound', '1'); } catch (e) {} }).catch(() => { soundEl.classList.add('on'); });
}
function onFloor() { if (!AC || !soundOn) return; const sh = DIR.shots[DIR.index(nowT)]; if (sh.img === 'cutaway' || sh.floor) { floorN++; chime([523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760, 2093][Math.min(10, floorN)], 0.035); } }
let nowT = 0, floorN = -1, lastShot = -1, titled = false;
function sound(t) {
  if (!soundOn) return;
  music.volume = clamp(music.volume + 0.006, 0, 0.42);
  const i = DIR.index(t), sh = DIR.shots[i];
  if (i !== lastShot) { if (lastShot >= 0) whoosh(0.035, 1.1); if (sh.img === 'entrance') floorN = -1; lastShot = i; }
  indoor = sh.img === 'lobby' || sh.img === 'cutaway' || (sh.floor && sh.img !== 'f-RF') ? 1 : 0;
  if (amb) amb.gain.setTargetAtTime(indoor ? 0.15 : 1, AC.currentTime, 0.4);
  if (!titled && t >= TITLE_T) { titled = true; chime(784, 0.05); chime(988, 0.05, 0.16); chime(1175, 0.05, 0.32); }
}
setTimeout(() => { startSound(); }, 300);   // 有的瀏覽器允許直接播（例如之前在這個網站點過），先試一次
addEventListener('pointerdown', () => { if (!soundOn) startSound(); }, { passive: true, capture: true });

/* ---------- 載入原畫，再開拍 ---------- */
const loadImg = src => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = src; });
const names = [...new Set(SH.map(s => s.img))], srcOf = n => (SH.find(s => s.img === n).src || `intro/${n}`);
Promise.all(names.map(n => Promise.all([loadImg(`${srcOf(n)}.jpg`), loadImg(`${srcOf(n)}.d.png`)]))).then(list => {
  list.forEach(([im, dm], k) => { const sh = SH.find(s => s.img === names[k]); plates[names[k]] = buildPlate(im, dm, sh); });
  // 先把每張原畫都畫一次，讓貼圖上到顯卡，開拍時不卡
  renderer.compile(scene, camera);   // 只編譯著色器；貼圖等輪到前一顆鏡頭才上顯卡（manageTex）
  loadEl.style.opacity = 0; const soundWasOn = soundOn;
  let offset = +(QS.get('t') || 0) || 0; const start = performance.now(), frozen = QS.has('still');
  const now = () => frozen ? offset : (performance.now() - start) / 1000 + offset;
  let taps = 0;   // 第一下只開聲音；之後的輕點才跳到最後的鳥瞰
  addEventListener('pointerdown', e => { if (menuEl.contains(e.target) || soundEl.contains(e.target)) return; if (++taps < 2 && !soundWasOn) return; const t = now(); if (t < LAST - 0.5) offset += LAST - t; }, { passive: true });
  addEventListener('keydown', e => { if (e.key === 'Enter') location.href = 'office3d.html'; });
  (function loop() { const t = now(); nowT = t; frame(t); sound(t); requestAnimationFrame(loop); })();
  window.__intro = { frame, camera, now, DIR, plates, ready: true };
}).catch(e => { loadEl.textContent = '原畫載入失敗，直接進辦公大樓'; setTimeout(() => { location.href = 'office3d.html'; }, 1500); console.error(e); });
})();
