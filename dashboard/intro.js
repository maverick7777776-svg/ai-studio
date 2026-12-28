/* 餘裕之境・開場（第四版，約 62 秒＋鳥瞰，全自動）
 * 拍 Quan 核准的原畫（DT01 外觀＋每層室內）：原畫先用 AI 放大四倍細節（Real-ESRGAN），再用深度模型（Depth Anything V2）
 * 變成有深度的 3D 面，用運鏡庫 lib/cammoves.js 推、移、搖、升，後製 lib/filmpost.js。
 *
 * 第四版學的是全世界點閱最高的運鏡剪輯（研究紀錄在 docs/CAMERA-MOVES.md「熱門剪輯手法」）：
 *   1. 踩拍剪接：配樂〈A New Life〉129 BPM，第 24.68 秒鼓點進來那一拍，剛好從大門穿進大廳；室內每層 6 拍一刀。
 *      畫面時間跟著配樂走（不是各走各的），所以每一刀都在拍子上。
 *   2. 甩鏡匹配轉場：上一顆鏡頭最後 0.2 秒加速甩出去、下一顆接著同方向甩進來再煞住（左右、上下、穿越變焦）。
 *   3. 穿樓層：大廳往下甩到 B1、B2，再一路往上甩過每一層到屋頂，像一鏡到底的穿越機。
 *   4. 變速：每顆鏡頭慢慢移，剪點前才加速。
 *   5. 聲音設計：真錄音效（Mixkit 免費授權）。戶外鳥鳴／蟲鳴＋微風、街口車流；每層有自己的聲音（機房低鳴、
 *      停車場發動車子、圖書館翻書、開發區打字、攝影棚快門、咖啡吧杯子、廚房煎鍋）；剪點有風切聲，
 *      鼓點進來前有上升音，進門那一拍有低沉撞擊。
 * 不再用溶接疊影、拿掉大部分景深（Quan：會模糊掉）。
 *
 * 網址參數：?t=12 從第 12 秒開始；?still 停在那一秒；?noauto 不自動進大樓；?shots 顯示鏡頭名稱；?h=21 假裝台北幾點；?sd 不載高畫質原畫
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
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 3));   // 手機多半是 3 倍螢幕；卡在 2 會被瀏覽器再放大 1.5 倍，整個畫面變糊（Quan 11-24） renderer.setSize(innerWidth, innerHeight);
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

// 景深起伏只留三成：AI 估的深度在邊緣有雜訊，起伏開滿的話鏡頭一動，柱子會扭成波浪、燈桿被拉成糊糊一條（Quan 11-24：還是會糊掉）
const RELIEF = +(QS.get('relief') ?? 0.3), MID = 0.45;
function buildPlate(img, depthImg, o) {
  const A = img.width / img.height, near = o.near || 6, far = o.far || 90;
  const cv = document.createElement('canvas'); cv.width = depthImg.width; cv.height = depthImg.height;
  const cx = cv.getContext('2d'); cx.drawImage(depthImg, 0, 0); const dd = cx.getImageData(0, 0, cv.width, cv.height).data;
  const px = (x, y) => dd[(Math.min(cv.height - 1, y) * cv.width + Math.min(cv.width - 1, x)) * 4] / 255;
  const sample = (u, v) => { const fx = u * (cv.width - 1), fy = (1 - v) * (cv.height - 1), x = Math.floor(fx), y = Math.floor(fy), a = fx - x, b = fy - y;   // 雙線性取樣：最近點取樣會讓直線（柱子、燈桿）變成鋸齒波浪
    return (px(x, y) * (1 - a) + px(x + 1, y) * a) * (1 - b) + (px(x, y + 1) * (1 - a) + px(x + 1, y + 1) * a) * b; };
  const NX = Math.round(Math.min(320, cv.width)), NY = Math.round(NX / A);
  const g = new T.PlaneGeometry(1, 1, NX, NY), P = g.attributes.position, UV = g.attributes.uv, disp = new Float32Array(P.count);
  const ty = Math.tan(FI / 2), tx = ty * A;
  for (let i = 0; i < P.count; i++) {
    const u = UV.getX(i), v = UV.getY(i), d = sample(u, v), z = 1 / lerp(1 / far, 1 / near, lerp(MID, d, RELIEF));
    disp[i] = d; P.setXYZ(i, (u * 2 - 1) * tx * z, (v * 2 - 1) * ty * z, -z);
  }
  g.setAttribute('disp', new T.BufferAttribute(disp, 1)); g.computeBoundingSphere();
  const tex = new T.Texture(img); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8; tex.generateMipmaps = true; tex.minFilter = T.LinearMipmapLinearFilter; tex.needsUpdate = true;
  const m = new T.Mesh(g, plateMat(tex, near, far)); m.frustumCulled = false; m.visible = false; scene.add(m);
  if (o.indoor) m.material.uniforms.night.value = 0;   // 室內原畫本身就是開燈的樣子，不再疊紫色夜色（會讓畫面發灰、變糊）
  if (o.nightArt) m.material.uniforms.night.value = 0;   // 已經是畫好的夜景，不再用程式壓暗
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
  () => CM.pedestal({ pos: [0, -0.5, 0], look: [0, -0.7, -20], rise: 0.8, ease: 'inOut' }),
  () => CM.orbit({ center: [0, -0.2, -12], radius: 12, height: 0.2, a0: 0.06, a1: -0.06, ease: 'inOut' }),
];
const BEAT = 60 / 129.2, DROP = 24.68;   // 配樂的拍子：129.2 BPM，鼓點在 24.68 秒進來
const FLOOR_SHOTS = FLOOR_ART.map((f, i) => ({ img: 'f-' + f[0], tag: f[0], src: `intro/floors/${f[0]}`, name: f[0] + ' ' + f[1], dur: BEAT * 6, tr: f[0] === '1F' ? 'in' : f[0].startsWith('B') ? 'down' : 'up', near: 3.5, far: 45, ap: 0.18, cap: fcap(f), floor: true, indoor: f[0] !== 'RF', move: FLOOR_MOVES[i % FLOOR_MOVES.length]() }));
const SH = [
  { img: 'tree', name: '上搖', dur: 3.6, near: 5, far: 70, ap: 0.25, move: CM.tilt({ pos: [0, 0, 0], look: [0, -4.2, -20], angle: 0.42, ease: 'inOut' }) },
  { img: 'street', name: '推鏡', tr: 'up', dur: 3.6, near: 5, far: 80, ap: 0.12, move: CM.dollyIn({ pos: [0, -0.2, 0], look: [0, -0.4, -30], dist: 1.6, ease: 'out' }) },
  { img: 'garden', name: '橫移', tr: 'right', dur: 3.8, near: 4.5, far: 80, ap: 0.3, fx: -0.2, move: CM.truck({ pos: [-1.1, 0, 0], look: [-1.1, 0.2, -25], dist: 2.2, ease: 'inOut' }) },
  { img: 'bench', name: '變焦轉移', tr: 'right', dur: 3.6, near: 4, far: 70, fx: 0.1, move: CM.rackFocus({ pos: [0, 0, 0], look: [0.3, -0.4, -20], near: [0.5, -1.6, -7], far: [0.8, 2.5, -48], fov: 37, aperture: 0.45 }) },
  { img: 'lamps', name: '橫搖', tr: 'left', dur: 3.2, near: 4.5, far: 70, ap: 0.2, move: CM.pan({ pos: [0, 0, 0], look: [-2.2, 0, -20], angle: -0.2, ease: 'inOut' }) },
  { img: 'corner', name: '環繞', tr: 'left', dur: 3.0, near: 6, far: 70, ap: 0.18, move: CM.orbit({ center: [0, 0, -15], radius: 15, height: 0, a0: -0.07, a1: 0.07, ease: 'inOut' }) },
  { img: 'entrance', name: '推拉變焦', tr: 'in', dur: DROP - 20.8, near: 6, far: 60, ap: 0.25, fx: 0.15, move: (u, t) => { const k = CM.ease.inOut(u), z = lerp(-2.6, 0, k), f = 2 * Math.atan(Math.tan(20 * D2R) * (16 + z) / 16) / D2R; return { pos: new T.Vector3(0, 0, z), look: new T.Vector3(0, -0.2, z - 20), fov: f, roll: 0, focus: 16 + z }; } },
  // —— 走進室內 ——
  ...(FLOOR_SHOTS.length ? FLOOR_SHOTS.slice(0, 1) : []),
  { img: 'lobby', indoor: true, tr: 'right', name: '推鏡＋變焦轉移', cap: '<b>1F　大廳</b><small>夜航沙盤上的小火車，照真的班表在繞</small>', dur: BEAT * 8, near: 3.5, far: 40, move: (u, t) => { const k = CM.ease.out(u); return { pos: new T.Vector3(0.2 * k, -0.25 * k, -1.8 * k), look: new T.Vector3(0.6 * k, -1.2, -20), fov: 40, roll: 0, focus: lerp(7.5, 10, CM.ease.inOut(u)), aperture: 0.1 }; } },
  ...(FLOOR_SHOTS.length ? FLOOR_SHOTS.slice(1) : []),
  ...(FLOOR_SHOTS.length ? [] : [{ img: 'cutaway', name: '升降（剖面逐層）', dur: 10, near: 18, far: 22, ap: 0, move: (u, t) => ({ pos: new T.Vector3(0, 0, 0), look: new T.Vector3(0, 0, -20), fov: camera.aspect < 1 ? 24 : 40, roll: 0, pitchN: lerp(-1, 1, CM.ease.inOut(clamp(u * 1.08 - 0.04))) }) }]),
  ...(FLOOR_TAGS.includes('RF') ? [] : [{ img: 'roof', name: '升降臂上拉', dur: 3.6, near: 6, far: 80, ap: 0.15, move: CM.craneUp({ pos: [0, -0.9, 0], look: [0, -1.6, -20], rise: 1.8, back: 0.6, lookRise: 1.0, ease: 'inOut' }) }]),
  { img: 'aerial', name: '拉鏡＋空拍', tr: 'up', dur: 40, near: 9, far: 70, ap: 0.08, fy: -0.1, move: (u, t) => { const k = CM.ease.out(clamp(u * 40 / 7)), a = Math.sin(t * 0.12) * 0.02;
      return { pos: new T.Vector3(Math.sin(a) * 3, lerp(-0.6, 0, k), lerp(-3.2, 0, k)), look: new T.Vector3(Math.sin(a) * 3, lerp(-1.6, -0.4, k), -30), fov: 40, roll: 0 }; } },
];
SH.forEach(s => { s.cut = true; });
const DIR = CM.Director(SH, { blend: 0 });
const LAST = DIR.shots[SH.length - 1].start, TITLE_T = LAST + BEAT * 2, MENU_T = LAST + 4.2, AUTO_GO = 8;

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
function setCap(t) { const c = CAPS.find(([a, b]) => t >= a && t < b), s = c ? (typeof c[2] === 'function' ? c[2](t) : c[2]) : ''; if (s !== capNow) { capNow = s; if (s) capEl.innerHTML = s; capEl.style.opacity = s ? 1 : 0; } }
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
// 顯卡記憶體：二十幾張高畫質原畫全放上去，手機會畫不出來。只留這一顆和下一顆的貼圖（硬切不再溶接，上一顆用不到），其他先收掉
let texShot = -1;
function manageTex(i, force) {
  if (i === texShot && !force) return; texShot = i;
  const keep = new Set([i, i + 1].filter(k => k >= 0 && k < DIR.shots.length).map(k => DIR.shots[k].img));
  for (const k in plates) { const P = plates[k], tex = P.mesh.material.uniforms.map.value;
    if (keep.has(k)) { if (P.hd && tex.image !== P.hd) { tex.image = P.hd; tex.needsUpdate = true; P.up = false; } if (!P.up) { renderer.initTexture(tex); P.up = true; } }
    else if (P.up) { tex.dispose(); P.up = false; } }
}
/* 甩鏡匹配轉場：上一顆最後 EXIT 秒往 tr 方向加速甩出去，下一顆前 ENTER 秒接著同方向甩進來再煞住；甩的時候加方向拖影。
 * tr：right／left 左右甩、up／down 上下甩（穿樓層）、in 穿越變焦（往前衝進去） */
const EXIT = 0.2, ENTER = 0.32, SWING = 0.2;
function transition(t, i, sh, s) {
  const nx = DIR.shots[i + 1], left = sh.start + sh.dur - t, since = t - sh.start, fx = { blur: 0, vblur: 0, zblur: 0 };
  const push = (tr, k, sign) => {   // sign +1 甩出去，-1 從反方向甩進來
    const d = tmpV.copy(s.look).sub(s.pos), L = d.length(), a = SWING * k * L;
    if (tr === 'right') { s.look.x += a * sign; fx.blur = k * 1.2; } else if (tr === 'left') { s.look.x -= a * sign; fx.blur = k * 1.2; }
    else if (tr === 'up') { s.look.y += a * sign; fx.vblur = k * 0.6; } else if (tr === 'down') { s.look.y -= a * sign; fx.vblur = k * 0.6; }
    else if (tr === 'in') { if (sign > 0) s.fov *= 1 - 0.3 * k; fx.zblur = k * 0.7; }
  };
  if (nx && nx.tr && left < EXIT) push(nx.tr, (1 - left / EXIT) ** 2, 1);
  if (sh.tr && since < ENTER) push(sh.tr, (1 - since / ENTER) ** 2, -1);
  return fx;
}
function frame(t) {
  const i = DIR.index(t), sh = DIR.shots[i], P = plates[sh.img];
  manageTex(i);
  const raw = DIR.at(t), fx = transition(t, i, sh, raw), s = fit(raw, sh, P.A);
  CM.apply(camera, s);
  for (const k in plates) plates[k].mesh.visible = false;
  P.mesh.visible = true; P.mesh.material.uniforms.opacity.value = 1;   // 硬切：不再溶接疊影（會糊）
  // 浮塵貼著相機
  for (let k = 0; k < NP; k++) { const q = seeds[k], z = q[2], w = Math.tan(s.fov / 2 * D2R) * z;
    pp.set([q[0] * w * camera.aspect + Math.sin(t * 0.4 + q[3]) * 0.3, q[1] * w + Math.sin(t * 0.25 + q[3] * 2) * 0.4 + ((t * 0.08 + q[3]) % 1) * 0.3, -z], k * 3); }
  pg.attributes.position.needsUpdate = true; motes.position.copy(camera.position); motes.quaternion.copy(camera.quaternion);
  motes.material.opacity = (NIGHT > 0.5 ? 0.5 + 0.4 * Math.sin(t * 3) : 0.45);
  // 景深只留在「變焦轉移」那幾顆（長椅、大廳），其他全清楚；銳化讓放大後的原畫邊緣利落
  const focus = s.focus ?? 14, ap = 0;   // 不做景深模糊：Quan 要每一格都清楚
  post.render(scene, camera, { focus, aperture: ap, blur: fx.blur, vblur: fx.vblur, zblur: fx.zblur, sharp: 0.35, tone: 0, grade: 0.3, bloom: 0.05 + NIGHT * 0.07, threshold: 0.88, vignette: 0.36, grain: 0.012, exposure: 1.0 });
  setCap(t);
  titleEl.classList.toggle('on', t >= TITLE_T);
  if (shotEl) shotEl.textContent = `${t.toFixed(1)}s　${sh.name}`;
  menuEl.classList.toggle('on', t >= MENU_T);
  if (t >= MENU_T && !menuTouched) { const u = seg(t, MENU_T, MENU_T + AUTO_GO); ringEl.style.strokeDashoffset = (56.5 * (1 - u)).toFixed(1); if (u >= 1) { menuTouched = true; location.href = 'office3d.html'; } }
}

/* ---------- 聲音：電影配樂＋真錄音效 ----------
 * 配樂〈A New Life〉（Mixkit 免費授權）：前 24 秒慢慢長出來，24.68 秒鼓點進來 → 畫面同一拍穿進大廳。
 * 畫面的時間跟著配樂走（now() 會對齊 music.currentTime），所以剪點永遠在拍子上。
 * 瀏覽器規定：沒有輕點過，網頁不能自己出聲。一打開先試著播；被擋下就在右上角放「輕點開聲音」，
 * 輕點畫面任何地方都會開（第一下只開聲音，不會跳過影片），而且從畫面現在的秒數接上去。 */
const music = new Audio('audio/intro/music.mp3');
music.preload = 'auto'; music.volume = 0.9;
const soundEl = document.getElementById('sound');
let soundOn = false, AC = null, bus = null, amb = null;
const SFX = {}, RAW = {};
const SFX_NAMES = ['amb-day', 'amb-night', 'amb-city', 'amb-breeze', 'room-lobby', 'w1', 'w2', 'w3', 'w4', 'w5', 'riser', 'impact', 'bell', 'sparkle',
  ...FLOOR_SHOTS.map(f => 'f-' + f.tag), 'f-6Fb', 'f-9Fb'].filter(n => n !== 'f-1F');
SFX_NAMES.forEach(n => { RAW[n] = fetch(`audio/intro/${n}.mp3`).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null); });
function decodeAll() { SFX_NAMES.forEach(n => RAW[n].then(b => b && AC.decodeAudioData(b.slice(0)).then(buf => { SFX[n] = buf; if (n.startsWith('amb') || n === 'room-lobby') startLoop(n); }).catch(() => {}))); }
function play(n, gain = 0.5, rate = 1, dest) { const b = SFX[n]; if (!AC || !b) return; const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = gain; s.connect(g); g.connect(dest || bus); s.start(); }
// 環境音：一直在背後循環，依鏡頭調大小（戶外鳥鳴或蟲鳴＋微風，街口有車流，進室內壓低、大廳有人聲）
const LOOPS = {};
function startLoop(n) { const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = SFX[n]; s.loop = true; g.gain.value = 0; s.connect(g); g.connect(amb); s.start(); LOOPS[n] = g; }
function loopLevels(sh) {
  const out = !(sh.indoor || (sh.floor && sh.tag !== 'RF')), day = 1 - NIGHT;
  return { 'amb-day': out ? 0.95 * Math.max(day, 0.25) : 0.05, 'amb-night': out ? 1.0 * NIGHT : 0.04 * NIGHT, 'amb-breeze': out ? 0.5 : 0,
    'amb-city': ['street', 'garden'].includes(sh.img) ? 0.55 : sh.img === 'tree' || sh.img === 'entrance' ? 0.2 : 0,
    'room-lobby': sh.img === 'lobby' || sh.tag === '1F' ? 0.6 : 0 };
}
// 事件表：每一刀的風切聲（峰值對準剪點）、鼓點前的上升音、進門那一拍的撞擊、每層自己的聲音、片名的鈴聲
const PEAK = { w1: 1.1, w2: 0.72, w3: 0.26, w4: 0.4, w5: 0.34 };
const EVENTS = [];
DIR.shots.forEach((sh, k) => {
  if (k > 0 && sh.tr) {
    const floorCut = sh.floor && sh.tag !== '1F', w = sh.tr === 'in' ? 'w2' : sh.tr === 'left' || sh.tr === 'right' ? (k % 2 ? 'w1' : 'w5') : ['w3', 'w4', 'w5'][k % 3];
    if (sh.img !== DIR.shots.find(x => x.tag === '1F')?.img) EVENTS.push({ at: sh.start - PEAK[w], n: w, g: floorCut ? 0.3 : 0.45, r: 0.94 + (k * 37 % 13) / 100 });
  }
  if (sh.floor && sh.tag !== '1F') { EVENTS.push({ at: sh.start + 0.08, n: 'f-' + sh.tag, g: sh.tag === 'B2' ? 0.6 : 0.9 }); if (sh.tag === '6F' || sh.tag === '9F') EVENTS.push({ at: sh.start + 0.9, n: 'f-' + sh.tag + 'b', g: 0.7 }); }
});
EVENTS.push({ at: DROP - 2.5, n: 'riser', g: 0.5 }, { at: DROP - 0.3, n: 'impact', g: 0.75 }, { at: TITLE_T - 0.84, n: 'sparkle', g: 0.35 }, { at: TITLE_T, n: 'bell', g: 0.4 });
EVENTS.sort((a, b) => a.at - b.at);
let evPrev = -1;
function startSound() {
  if (soundOn) return;
  try { if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)(); bus = AC.createGain(); bus.gain.value = 0.9; const lim = AC.createDynamicsCompressor(); lim.threshold.value = -6; lim.knee.value = 4; lim.ratio.value = 12; lim.attack.value = 0.003; lim.release.value = 0.25; bus.connect(lim); lim.connect(AC.destination); /* 防爆音：撞擊聲疊在鼓點上不會破 */ amb = AC.createGain(); amb.gain.value = 1; amb.connect(bus); decodeAll(); } if (AC.state === 'suspended') AC.resume(); } catch (e) { /* 沒有也沒關係，至少有配樂 */ }
  if (nowT < music.duration - 0.5 || !isFinite(music.duration)) try { music.currentTime = nowT; } catch (e) {}
  music.play().then(() => { soundOn = true; evPrev = nowT; soundEl.classList.remove('on'); try { sessionStorage.setItem('yuyu-sound', '1'); } catch (e) {} }).catch(() => { soundEl.classList.add('on'); });
}
let nowT = 0;
function sound(t) {
  if (!soundOn || !AC) return;
  const sh = DIR.shots[DIR.index(t)], lv = loopLevels(sh);
  for (const n in LOOPS) LOOPS[n].gain.setTargetAtTime(lv[n] ?? 0, AC.currentTime, 0.35);
  if (t < evPrev - 0.05 || t > evPrev + 1) evPrev = t;   // 跳過或倒回：不補放跳過的聲音
  for (const e of EVENTS) if (e.at > evPrev && e.at <= t) play(e.n, e.g, e.r || 1);
  evPrev = t;
}
setTimeout(() => { startSound(); }, 300);   // 有的瀏覽器允許直接播（例如之前在這個網站點過），先試一次
addEventListener('pointerdown', () => { if (!soundOn) startSound(); }, { passive: true, capture: true });

/* ---------- 載入原畫，再開拍；開拍後在背景換上 AI 放大的高畫質原畫（依出場順序） ---------- */
const loadImg = src => new Promise((ok, no) => { const im = new Image(); im.decoding = 'async'; im.onload = () => ok(im); im.onerror = no; im.src = src; });
const names = [...new Set(SH.map(s => s.img))], srcOf = n => (SH.find(s => s.img === n).src || `intro/${n}`), hdOf = n => srcOf(n).replace(/^intro\//, 'intro/hd/');
// 夜裡（台北時間）外觀改用 GPT 畫的真夜景 intro/night/<名稱>；沒有那張就退回白天原畫＋程式壓暗
const NIGHT_ART = ['tree', 'street', 'garden', 'bench', 'lamps', 'corner', 'entrance'];
const loadPair = async n => {
  const sh = SH.find(s => s.img === n);
  if (NIGHT >= 0.45 && NIGHT_ART.includes(n) && !QS.has('day')) {
    try { const pair = await Promise.all([loadImg(`intro/night/${n}.jpg`), loadImg(`intro/night/${n}.d.png`)]); SH.filter(s => s.img === n).forEach(s => { s.src = `intro/night/${n}`; s.nightArt = true; }); return pair; } catch (e) { /* 沒有夜景就用白天 */ }
  }
  return Promise.all([loadImg(`${srcOf(n)}.jpg`), loadImg(`${srcOf(n)}.d.png`)]);
};
Promise.all(names.map(loadPair)).then(async list => {
  list.forEach(([im, dm], k) => { const sh = SH.find(s => s.img === names[k]); plates[names[k]] = buildPlate(im, dm, sh); });
  renderer.compile(scene, camera);   // 只編譯著色器；貼圖等輪到前一顆鏡頭才上顯卡（manageTex）
  // 開頭兩顆鏡頭等高畫質版到了才開拍（最多等 8 秒），不然一開場就是放大的低解析圖
  if (!QS.has('sd')) await Promise.race([Promise.all(names.slice(0, 2).map(n => loadImg(`${hdOf(n)}.jpg`).then(im => { plates[n].hd = im; }).catch(() => {}))), new Promise(r => setTimeout(r, 8000))]);
  loadEl.style.opacity = 0; const soundWasOn = soundOn;
  if (!QS.has('sd')) { let q = 0; const worker = async () => { while (q < names.length) { const n = names[q++]; if (plates[n].hd) continue; try { plates[n].hd = await loadImg(`${hdOf(n)}.jpg`); if (texShot >= 0 && DIR.shots.slice(texShot, texShot + 2).some(x => x.img === n)) manageTex(texShot, true); } catch (e) { /* 沒有高畫質版就用原本的 */ } } };
    [worker(), worker(), worker()]; }   // 三條線同時抓，依出場順序
  // 時鐘：有聲音時跟著配樂走（剪點才會在拍子上），沒聲音時用系統時間
  let offset = +(QS.get('t') || 0) || 0; const start = performance.now(), frozen = QS.has('still');
  const now = () => {
    if (frozen) return offset;
    let t = (performance.now() - start) / 1000 + offset;
    if (soundOn && !music.paused && !music.ended && music.currentTime > 0) { const d = music.currentTime - t; if (Math.abs(d) > 0.25) offset += d; else if (Math.abs(d) > 0.03) offset += d * 0.08; t = (performance.now() - start) / 1000 + offset; }
    return t;
  };
  let taps = 0;   // 第一下只開聲音；之後的輕點才跳到最後的鳥瞰
  addEventListener('pointerdown', e => { if (menuEl.contains(e.target) || soundEl.contains(e.target)) return; if (++taps < 2 && !soundWasOn) return; const t = now(); if (t < LAST - 0.5) { offset += LAST - t; if (soundOn) try { music.currentTime = LAST; } catch (e) {} } }, { passive: true });
  addEventListener('keydown', e => { if (e.key === 'Enter') location.href = 'office3d.html'; });
  (function loop() { const t = now(); nowT = t; frame(t); sound(t); requestAnimationFrame(loop); })();
  window.__intro = { frame, camera, now, DIR, plates, EVENTS, ready: true };
}).catch(e => { loadEl.textContent = '原畫載入失敗，直接進辦公大樓'; setTimeout(() => { location.href = 'office3d.html'; }, 1500); console.error(e); });
})();
