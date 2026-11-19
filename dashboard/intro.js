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
 * 輕點：第一次輕點開聲音；之後輕點跳到最後的鳥瞰。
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
  return { mesh: m, A };
}

/* ---------- 分鏡：每顆鏡頭都在自己原畫的座標裡（相機原點＝原畫的拍攝點，-z 往前） ---------- */
// fov 40 ＝剛好塞滿畫面，越小越近；fx／fy 是直式手機時要把畫面中心偏到哪（-1 左 … 1 右）
const SH = [
  { img: 'tree', name: '上搖', dur: 3.6, near: 5, far: 70, ap: 0.25, move: CM.tilt({ pos: [0, 0, 0], look: [0, -4.2, -20], angle: 0.42, ease: 'inOut' }) },
  { img: 'street', name: '推鏡', dur: 3.6, near: 5, far: 80, ap: 0.12, move: CM.dollyIn({ pos: [0, -0.2, 0], look: [0, -0.4, -30], dist: 1.6, ease: 'out' }) },
  { img: 'garden', name: '橫移', dur: 3.8, near: 4.5, far: 80, ap: 0.3, fx: -0.2, move: CM.truck({ pos: [-1.1, 0, 0], look: [-1.1, 0.2, -25], dist: 2.2, ease: 'inOut' }) },
  { img: 'bench', name: '變焦轉移', dur: 3.6, near: 4, far: 70, fx: 0.1, move: CM.rackFocus({ pos: [0, 0, 0], look: [0.3, -0.4, -20], near: [0.5, -1.6, -7], far: [0.8, 2.5, -48], fov: 37, aperture: 1.1 }) },
  { img: 'lamps', name: '橫搖', dur: 3.2, near: 4.5, far: 70, ap: 0.2, move: CM.pan({ pos: [0, 0, 0], look: [-2.2, 0, -20], angle: -0.2, ease: 'inOut' }) },
  { img: 'entrance', name: '推拉變焦', dur: 3.8, near: 6, far: 60, ap: 0.25, fx: 0.15, move: (u, t) => { const k = CM.ease.inOut(u), z = lerp(-2.6, 0, k), f = 2 * Math.atan(Math.tan(20 * D2R) * (16 + z) / 16) / D2R; return { pos: new T.Vector3(0, 0, z), look: new T.Vector3(0, -0.2, z - 20), fov: f, roll: 0, focus: 16 + z }; } },
  { img: 'corner', name: '環繞', dur: 3.4, near: 6, far: 70, ap: 0.18, move: CM.orbit({ center: [0, 0, -15], radius: 15, height: 0, a0: -0.07, a1: 0.07, ease: 'inOut' }) },
  { img: 'roof', name: '升降臂上拉', dur: 3.6, near: 6, far: 80, ap: 0.15, move: CM.craneUp({ pos: [0, -0.9, 0], look: [0, -1.6, -20], rise: 1.8, back: 0.6, lookRise: 1.0, ease: 'inOut' }) },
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
const CAPS = [[0.5, 3.4, `${HHMM}　台北・${GREET}`], [DIR.shots[1].start + 0.5, DIR.shots[2].start - 0.2, '餘裕之境'], [DIR.shots[5].start + 0.5, DIR.shots[6].start - 0.2, '大門開著，等你回來']];
let capNow = null;
function setCap(t) { const c = CAPS.find(([a, b]) => t >= a && t < b), s = c ? c[2] : ''; if (s !== capNow) { capNow = s; if (s) capEl.textContent = s; capEl.style.opacity = s ? 1 : 0; } }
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
  yaw = clamp(yaw, -rangeY, rangeY); pitch = clamp(pitch, -rangeP, rangeP);
  s.look.copy(s.pos).add(new T.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(20));
  s.fov = halfV * 2 / D2R;
  return s;
}
function frame(t) {
  const i = DIR.index(t), sh = DIR.shots[i], P = plates[sh.img];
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

/* ---------- 聲音 ---------- */
const music = new Audio('audio/source/' + (NIGHT > 0.5 ? 'night-all-clair-de-lune-music-box.mp3' : NIGHT > 0.1 ? 'evening-all-golden-whisper.mp3' : 'morning-all-calm-morning.mp3')); music.loop = true; music.volume = 0;
let soundOn = false;
function startSound() { if (soundOn) return; soundOn = true; music.play().catch(() => { soundOn = false; }); }

/* ---------- 載入原畫，再開拍 ---------- */
const loadImg = src => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = src; });
const names = [...new Set(SH.map(s => s.img))];
Promise.all(names.map(n => Promise.all([loadImg(`intro/${n}.jpg`), loadImg(`intro/${n}.d.png`)]))).then(list => {
  list.forEach(([im, dm], k) => { const sh = SH.find(s => s.img === names[k]); plates[names[k]] = buildPlate(im, dm, sh); });
  // 先把每張原畫都畫一次，讓貼圖上到顯卡，開拍時不卡
  for (const k in plates) { plates[k].mesh.visible = true; renderer.compile(scene, camera); }
  loadEl.style.opacity = 0;
  let offset = +(QS.get('t') || 0) || 0; const start = performance.now(), frozen = QS.has('still');
  const now = () => frozen ? offset : (performance.now() - start) / 1000 + offset;
  addEventListener('pointerdown', e => { if (menuEl.contains(e.target)) { startSound(); return; } if (!soundOn) { startSound(); return; } const t = now(); if (t < LAST) offset += LAST - t; }, { passive: true });
  addEventListener('keydown', e => { if (e.key === 'Enter') location.href = 'office3d.html'; });
  (function loop() { const t = now(); frame(t); if (soundOn) music.volume = clamp(music.volume + 0.008, 0, 0.5); requestAnimationFrame(loop); })();
  window.__intro = { frame, camera, now, DIR, ready: true };
}).catch(e => { loadEl.textContent = '原畫載入失敗，直接進辦公大樓'; setTimeout(() => { location.href = 'office3d.html'; }, 1500); console.error(e); });
})();
