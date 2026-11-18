/* 餘裕之境・開場動畫（約 28 秒，全自動）
 * 分鏡：深夜書桌 → 吉祥物「餘餘」從筆電螢幕跳出來 → 上工點名（各部門打勾）→ 跳回螢幕、鏡頭穿進去
 *      → 雲海上的餘裕之境大樓一層一層亮燈、餘餘繞著大樓飛 → 小方塊拼出「餘裕之境」→ 選單，8 秒後自動走進大樓
 * 原創：向一支吉祥物開場短片學「節奏與轉場」（物件→角色登場→檢查→進入世界→粒子標題→選單），角色、場景、配色都是餘裕之境自己的。
 * 網址參數：?t=12 從第 12 秒開始；?still 停在那一秒（截圖用）；?noauto 不自動進大樓。
 * 輕點：第一次輕點開聲音；之後輕點直接跳到標題。
 */
(() => {
const T = THREE, QS = new URLSearchParams(location.search);
const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ease = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const easeOut = x => 1 - Math.pow(1 - x, 3);
const back = x => { const c = 1.6; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const lerp = (a, b, k) => a + (b - a) * k;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const C = { cream: 0xfbf4e6, ink: 0x1d1b22, purple: 0x9a7bd6, lav: 0xc9b5f3, amber: 0xe8b45a, oak: 0xc9a06a };

/* ---------- 台灣時間（問候語跟著時段換） ---------- */
function taipei() { const z = new Date(Date.now() + 8 * 3600e3); return { h: z.getUTCHours(), m: z.getUTCMinutes() }; }
const TP = taipei(), HHMM = `${String(TP.h).padStart(2, '0')}:${String(TP.m).padStart(2, '0')}`;
const GREET = TP.h < 5 ? '這麼晚了，還在忙嗎' : TP.h < 11 ? '早安' : TP.h < 14 ? '午安' : TP.h < 18 ? '午後好' : TP.h < 22 ? '晚上好' : '夜深了，還沒睡呀';
const STAFF = Array.isArray(window.__ROSTER__) ? window.__ROSTER__.length : 34;

/* ---------- 渲染器 ---------- */
const stage = document.getElementById('stage');
const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
stage.appendChild(renderer.domElement);
const camera = new T.PerspectiveCamera(38, 1, 0.02, 200);
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h); camera.aspect = w / h; camera.fov = w / h < 0.8 ? 52 : 38; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

const cvs = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
const std = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: o.r ?? 0.6, metalness: o.m ?? 0, emissive: o.e ?? 0x000000, emissiveIntensity: o.ei ?? 1, map: o.map || null, transparent: !!o.t, opacity: o.op ?? 1, side: o.side ?? T.FrontSide });
const add = (geo, mat, x, y, z, p) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
const glowTex = cvs(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, 'rgba(255,230,190,1)'); g.addColorStop(0.4, 'rgba(255,200,140,.45)'); g.addColorStop(1, 'rgba(255,190,120,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
const starTex = cvs(64, 64, (x) => { x.translate(32, 32); x.fillStyle = '#fff'; x.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 9 : 30, a = i / 10 * TAU - Math.PI / 2; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.fill(); });

/* ---------- 吉祥物「餘餘」：一朵奶油白的小雲，頭上別一顆琥珀星星 ---------- */
function starShape(r1, r2) { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? r2 : r1, a = i / 10 * TAU + Math.PI / 2; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } return s; }
function makeYuyu() {
  const g = new T.Group(), body = new T.Group(); g.add(body);
  const clay = std(C.cream, { r: 0.55, e: 0xfff1dc, ei: 0.22 });   // 微微自發光，暖燈下也看得出是奶油白
  [[0, 0, 0, 0.5], [-0.36, -0.08, 0.02, 0.33], [0.36, -0.08, 0.02, 0.33], [-0.18, 0.3, -0.02, 0.32], [0.2, 0.32, -0.04, 0.3], [0, -0.2, 0.1, 0.36]].forEach(([x, y, z, r]) => add(new T.SphereGeometry(r, 32, 22), clay, x, y, z, body));
  const ink = std(C.ink, { r: 0.25 }), white = std(0xffffff, { r: 0.2, e: 0xffffff, ei: 0.4 });
  [-1, 1].forEach(s => {
    const e = add(new T.SphereGeometry(0.075, 20, 14), ink, s * 0.17, 0.04, 0.47, body); e.scale.set(1, 1.25, 0.5);
    add(new T.SphereGeometry(0.025, 10, 8), white, s * 0.17 - 0.025, 0.09, 0.505, body);
    const b = add(new T.SphereGeometry(0.075, 16, 10), std(0xd7b8f2, { r: 0.7 }), s * 0.31, -0.07, 0.42, body); b.scale.set(1, 0.6, 0.35);
  });
  const mouth = add(new T.TorusGeometry(0.05, 0.013, 8, 16, Math.PI), ink, 0, -0.06, 0.49, body); mouth.rotation.z = Math.PI;
  const star = add(new T.ExtrudeGeometry(starShape(0.14, 0.065), { depth: 0.05, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 }), std(C.amber, { r: 0.35, m: 0.2, e: 0xffb84a, ei: 0.55 }), 0.28, 0.5, 0.06, body);
  star.rotation.z = -0.35;
  const arms = [-1, 1].map(s => { const a = new T.Group(); a.position.set(s * 0.5, -0.12, 0.06); body.add(a); add(new T.SphereGeometry(0.12, 16, 12), clay, s * 0.06, -0.02, 0, a).scale.set(1, 0.8, 0.8); return a; });
  const halo = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: 0xffd9a0, transparent: true, opacity: 0.35, depthWrite: false, blending: T.AdditiveBlending })); halo.scale.set(2.2, 2.2, 1); halo.position.z = -0.1; g.add(halo);
  g.userData = { body, arms, star, halo };
  return g;
}
function animYuyu(y, t, o = {}) {   // o.wave：揮手 0–1；o.squash：落地壓扁 0–1
  const { body, arms, star } = y.userData, sq = o.squash || 0;
  body.scale.set(1 + sq * 0.25, 1 - sq * 0.3, 1 + sq * 0.25); body.position.y = -sq * 0.12 + Math.sin(t * 3.1) * 0.025;
  arms[0].rotation.z = 0.3 + Math.sin(t * 3) * 0.08;
  arms[1].rotation.z = -0.3 - (o.wave || 0) * (1.6 + Math.sin(t * 14) * 0.45);
  star.rotation.y = Math.sin(t * 1.7) * 0.4;
}

/* ===================== 場景一：深夜書桌 ===================== */
const desk = new T.Scene(); desk.background = new T.Color(0x2b1e18); desk.fog = new T.Fog(0x2b1e18, 3.5, 7);
{
  const wallTex = cvs(512, 320, (x, w, h) => { const g = x.createRadialGradient(150, 120, 10, 200, 160, 380); g.addColorStop(0, '#c48b57'); g.addColorStop(0.45, '#7d5338'); g.addColorStop(1, '#2f2119'); x.fillStyle = g; x.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { x.fillStyle = `rgba(0,0,0,${Math.random() * 0.05})`; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); } });
  add(new T.PlaneGeometry(9, 5.6), new T.MeshBasicMaterial({ map: wallTex }), 0, 1.9, -1.4, desk).castShadow = false;
  const woodTex = cvs(1024, 512, (x, w, h) => { x.fillStyle = '#9a6a42'; x.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { const y = Math.random() * h; x.strokeStyle = `rgba(${60 + Math.random() * 40},${35 + Math.random() * 25},20,${0.12 + Math.random() * 0.18})`; x.lineWidth = 1 + Math.random() * 3; x.beginPath(); x.moveTo(0, y); for (let k = 0; k <= 8; k++) x.lineTo(k * w / 8, y + Math.sin(k * 1.3 + i) * 6); x.stroke(); } });
  const top = add(new T.BoxGeometry(4.4, 0.06, 3.4), std(0xffffff, { r: 0.45, map: woodTex }), 0, 0.72, 0.95, desk);   // 桌面做深一點，直式手機往下看也是桌面
  add(new T.BoxGeometry(4.4, 0.7, 0.05), std(0x6e4a30, { r: 0.7 }), 0, 0.36, 2.65, desk);
  // 檯燈
  const lx = -0.9, lz = -0.35;
  add(new T.CylinderGeometry(0.11, 0.13, 0.03, 28), std(0x2a2731, { r: 0.4, m: 0.4 }), lx, 0.765, lz, desk);
  add(new T.CylinderGeometry(0.012, 0.012, 0.62, 10), std(0x2a2731, { r: 0.4, m: 0.4 }), lx, 1.08, lz, desk);
  add(new T.ConeGeometry(0.22, 0.2, 32, 1, true), std(0xf2d27a, { r: 0.5, e: 0xffd27a, ei: 0.35, side: T.DoubleSide }), lx, 1.42, lz, desk).castShadow = false;
  add(new T.SphereGeometry(0.05, 12, 10), new T.MeshBasicMaterial({ color: 0xfff1c8 }), lx, 1.35, lz, desk);
  const spot = new T.SpotLight(0xffc77a, 9, 4, 0.95, 0.55, 1.6); spot.position.set(lx, 1.36, lz); spot.target.position.set(lx + 0.35, 0.72, lz + 0.25); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -0.0008; desk.add(spot, spot.target);
  const halo = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: 0xffcf8a, transparent: true, opacity: 0.55, depthWrite: false, blending: T.AdditiveBlending })); halo.scale.set(1.6, 1.6, 1); halo.position.set(lx, 1.4, lz - 0.3); desk.add(halo);
  desk.add(new T.HemisphereLight(0xffd7a8, 0x2a1a12, 0.55));
  // 植物、書、馬克杯
  add(new T.CylinderGeometry(0.1, 0.08, 0.16, 20), std(0x2a2731, { r: 0.5 }), 0.95, 0.83, -0.4, desk);
  const leaf = std(0x6c9a55, { r: 0.75 });
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; add(new T.SphereGeometry(0.09 + (i % 3) * 0.015, 14, 10), leaf, 0.95 + Math.cos(a) * 0.08, 1.0 + (i % 3) * 0.06, -0.4 + Math.sin(a) * 0.08, desk); }
  [[0x3a3a52, 0.05], [0x9a7bd6, 0.1], [0xe8dcc2, 0.145]].forEach(([c, y], i) => add(new T.BoxGeometry(0.42, 0.045, 0.3), std(c, { r: 0.7 }), -1.25, 0.75 + y - 0.02, 0.15 + i * 0.01, desk).rotation.y = 0.1 - i * 0.08);
  add(new T.CylinderGeometry(0.055, 0.05, 0.12, 20), std(0x2a2731, { r: 0.35 }), 0.8, 0.81, 0.3, desk);
  add(new T.TorusGeometry(0.03, 0.01, 8, 16), std(0x2a2731, { r: 0.35 }), 0.86, 0.81, 0.3, desk);
}
// 筆電：螢幕畫面用 canvas 畫，依分鏡換
const scrCanvas = document.createElement('canvas'); scrCanvas.width = 1024; scrCanvas.height = 640;
const scrCtx = scrCanvas.getContext('2d'), scrTex = new T.CanvasTexture(scrCanvas); scrTex.colorSpace = T.SRGBColorSpace; scrTex.anisotropy = 4;
const laptop = new T.Group(); laptop.position.set(0, 0.75, 0); desk.add(laptop);
add(new T.BoxGeometry(0.92, 0.025, 0.62), std(0xb9bcc6, { r: 0.35, m: 0.6 }), 0, 0.0125, 0, laptop);
const keyTex = cvs(512, 256, (x, w, h) => { x.fillStyle = '#9da1ab'; x.fillRect(0, 0, w, h); x.fillStyle = '#2b2d33'; for (let r = 0; r < 5; r++) for (let c = 0; c < 14; c++) x.fillRect(10 + c * 35.5, 12 + r * 46, 30, 38); x.fillRect(120, 12 + 5 * 46 - 4, 250, 20); });
add(new T.PlaneGeometry(0.78, 0.3), std(0xffffff, { r: 0.6, map: keyTex }), 0, 0.026, -0.08, laptop).rotation.x = -Math.PI / 2;
add(new T.PlaneGeometry(0.3, 0.17), std(0xa4a8b2, { r: 0.4, m: 0.4 }), 0, 0.026, 0.19, laptop).rotation.x = -Math.PI / 2;
const lid = new T.Group(); lid.position.set(0, 0.025, -0.3); lid.rotation.x = -0.22; laptop.add(lid);
add(new T.BoxGeometry(0.92, 0.6, 0.018), std(0x2b2d33, { r: 0.3, m: 0.4 }), 0, 0.3, 0, lid);
const screen = add(new T.PlaneGeometry(0.86, 0.538), new T.MeshBasicMaterial({ map: scrTex, toneMapped: false }), 0, 0.31, 0.0095, lid); screen.castShadow = false;
const scrLight = new T.PointLight(0xdfe8ff, 1.2, 2.2, 1.5); scrLight.position.set(0, 0.35, 0.35); lid.add(scrLight);
desk.updateMatrixWorld(true);
const SCR = screen.getWorldPosition(new T.Vector3()), SCR_N = new T.Vector3(0, 0, 1).applyQuaternion(screen.getWorldQuaternion(new T.Quaternion()));

function cloudIcon(x, cx, cy, s, fill) { x.fillStyle = fill; [[0, 0, 1], [-0.75, 0.15, 0.68], [0.75, 0.15, 0.68], [-0.35, -0.55, 0.62], [0.4, -0.5, 0.58]].forEach(([dx, dy, r]) => { x.beginPath(); x.arc(cx + dx * s, cy + dy * s, r * s, 0, TAU); x.fill(); }); }
let scrKey = '';
function drawScreen(mode, k) {
  const key = mode + ':' + (mode === 'call' ? Math.floor(k * 100) : mode === 'portal' ? Math.floor(k * 30) : '');
  if (key === scrKey) return; scrKey = key;
  const x = scrCtx, w = 1024, h = 640;
  if (mode === 'logo') {
    x.fillStyle = '#f6efe2'; x.fillRect(0, 0, w, h);
    cloudIcon(x, w / 2, 250, 62, '#e7dcc6'); cloudIcon(x, w / 2, 244, 58, '#fffaf0');
    x.fillStyle = '#1d1b22'; [-1, 1].forEach(s => { x.beginPath(); x.ellipse(w / 2 + s * 22, 240, 7, 9, 0, 0, TAU); x.fill(); });
    x.fillStyle = '#e8b45a'; x.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 9 : 21, a = i / 10 * TAU - Math.PI / 2; x.lineTo(w / 2 + 52 + Math.cos(a) * r, 196 + Math.sin(a) * r); } x.fill();
    x.textAlign = 'center'; x.fillStyle = '#1d1b22'; x.font = '900 96px "Noto Sans TC","PingFang TC",sans-serif'; x.fillText('餘裕之境', w / 2, 430);
    x.fillStyle = '#7a6a8e'; x.font = '500 32px "Noto Sans TC",sans-serif'; x.fillText('漂域・萬錨行 工作室', w / 2, 488);
    x.fillStyle = '#9a8f80'; x.font = '500 26px "Noto Sans TC",sans-serif'; x.textAlign = 'right'; x.fillText(`台北 ${HHMM}`, w - 36, 52);
  } else if (mode === 'call') {   // 上工點名：每個部門打勾
    const depts = ['引航室', '行主陽台', '墨工房', '驗圖檯', '繪籤房', '契檯', '金融辦公室', '9F 廚房'];
    x.fillStyle = '#1d1b22'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#e8b45a'; x.font = '700 34px "Noto Sans TC",sans-serif'; x.textAlign = 'left'; x.fillText('上工點名', 60, 80);
    x.fillStyle = '#8f86a3'; x.font = '500 26px "Noto Sans TC",sans-serif'; x.textAlign = 'right'; x.fillText(`${Math.min(depts.length, Math.floor(k * depts.length + 0.001))} / ${depts.length}`, w - 60, 80);
    depts.forEach((d, i) => {
      const col = i % 2, row = Math.floor(i / 2), bx = 70 + col * 470, by = 140 + row * 98, done = k * depts.length >= i + 1;
      x.strokeStyle = done ? '#9a7bd6' : '#4a4556'; x.lineWidth = 5; x.fillStyle = done ? '#9a7bd6' : 'transparent';
      x.beginPath(); x.roundRect(bx, by, 58, 58, 12); x.fill(); x.stroke();
      if (done) { x.strokeStyle = '#fbf4e6'; x.lineWidth = 7; x.beginPath(); x.moveTo(bx + 14, by + 30); x.lineTo(bx + 26, by + 42); x.lineTo(bx + 45, by + 17); x.stroke(); }
      x.fillStyle = done ? '#fbf4e6' : '#6e6880'; x.font = '600 38px "Noto Sans TC",sans-serif'; x.textAlign = 'left'; x.fillText(d, bx + 84, by + 44);
    });
    if (k >= 1) { x.fillStyle = '#e8b45a'; x.font = '700 32px "Noto Sans TC",sans-serif'; x.textAlign = 'center'; x.fillText(`${STAFF} 位同事・全員到齊`, w / 2, 600); }
  } else {   // 傳送門：紫色漩渦
    const g = x.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, 620); g.addColorStop(0, '#fff6e4'); g.addColorStop(0.25 + k * 0.1, '#c9b5f3'); g.addColorStop(0.7, '#5b3f8f'); g.addColorStop(1, '#1d1b22');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.save(); x.translate(w / 2, h / 2); x.rotate(k * 3);
    for (let i = 0; i < 26; i++) { x.rotate(TAU / 26); x.fillStyle = i % 2 ? 'rgba(255,240,210,.18)' : 'rgba(232,180,90,.16)'; x.beginPath(); x.moveTo(0, 0); x.lineTo(700, -30); x.lineTo(700, 30); x.fill(); }
    x.restore();
  }
  scrTex.needsUpdate = true;
}
const YS = 0.13, yDesk = makeYuyu(); yDesk.scale.setScalar(YS); desk.add(yDesk); yDesk.traverse(o => { if (o.isMesh) o.castShadow = true; });
// 打勾時冒出的小星星（位置由時間算，跳著看也正確）
const CHECK_T0 = 9.2, CHECK_DT = 0.42, NCHK = 8, SP = 16;
const spGeo = new T.BufferGeometry(); spGeo.setAttribute('position', new T.BufferAttribute(new Float32Array(NCHK * SP * 3), 3)); spGeo.setAttribute('color', new T.BufferAttribute(new Float32Array(NCHK * SP * 3), 3));
const sparks = new T.Points(spGeo, new T.PointsMaterial({ size: 0.05, map: starTex, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); desk.add(sparks);
const spDir = []; for (let i = 0; i < NCHK * SP; i++) { const a = rnd() * TAU, u = rnd() * 0.8 + 0.2; spDir.push([Math.cos(a) * u, 0.8 + rnd() * 0.9, Math.sin(a) * u * 0.6]); }

/* ===================== 場景二：雲海上的餘裕之境 ===================== */
const sky = new T.Scene(); sky.fog = new T.FogExp2(0x2a2244, 0.022);
{
  const dome = new T.Mesh(new T.SphereGeometry(80, 32, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new T.Color(0x14112a) }, mid: { value: new T.Color(0x4a3a78) }, low: { value: new T.Color(0xe39a6a) } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 mid; uniform vec3 low; varying vec3 vP; void main(){ float y = vP.y; vec3 c = y > 0.05 ? mix(mid, top, smoothstep(0.05, 0.6, y)) : mix(low, mid, smoothstep(-0.25, 0.05, y)); gl_FragColor = vec4(c, 1.0); }' }));
  sky.add(dome);
  const n = 1100, p = new Float32Array(n * 3), c = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const th = rnd() * TAU, ph = Math.acos(rnd() * 0.95), r = 60; p.set([Math.sin(ph) * Math.cos(th) * r, Math.cos(ph) * r * 0.9 + 4, Math.sin(ph) * Math.sin(th) * r], i * 3); const k = rnd(); c.set(k < 0.2 ? [1, 0.82, 0.55] : k < 0.35 ? [0.8, 0.72, 1] : [1, 0.97, 0.9], i * 3); }
  const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(p, 3)); sg.setAttribute('color', new T.BufferAttribute(c, 3));
  sky.add(new T.Points(sg, new T.PointsMaterial({ size: 0.55, map: starTex, vertexColors: true, transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending })));
  sky.add(new T.HemisphereLight(0xb9a8e6, 0x3a2a4a, 0.75));
  const moon = new T.DirectionalLight(0xcfd8ff, 1.15); moon.position.set(-6, 10, 6); moon.castShadow = true; moon.shadow.mapSize.set(1024, 1024); Object.assign(moon.shadow.camera, { left: -4, right: 4, top: 6, bottom: -2 }); sky.add(moon);
  const warm = new T.DirectionalLight(0xffb37a, 0.6); warm.position.set(8, 1.5, -4); sky.add(warm);
}
// 雲海：一大片圓滾滾的雲
const cloudSea = new T.Group(); sky.add(cloudSea);
{
  const N = 320, im = new T.InstancedMesh(new T.SphereGeometry(1, 18, 12), std(0xece3f4, { r: 0.95 }), N), m = new T.Matrix4(), q = new T.Quaternion(), col = new T.Color();
  for (let i = 0; i < N; i++) { const a = rnd() * TAU, r = 3.2 + Math.pow(rnd(), 0.7) * 26, s = 0.8 + rnd() * 1.8; m.compose(new T.Vector3(Math.cos(a) * r, -1.6 - rnd() * 1.2 + (r > 14 ? -0.6 : 0), Math.sin(a) * r), q, new T.Vector3(s * 1.4, s * 0.55, s)); im.setMatrixAt(i, m); im.setColorAt(i, col.setHSL(0.74, 0.3, 0.86 + rnd() * 0.08)); }
  im.receiveShadow = true; cloudSea.add(im);
}
// 浮在雲上的大樓（1F–9F＋屋頂花園，等比縮小）
const tower = new T.Group(); sky.add(tower);
const floorMats = [];
{
  const isl = std(C.cream, { r: 0.9 });
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, r = 1.25 + (i % 3) * 0.3; add(new T.SphereGeometry(0.55 + (i % 4) * 0.12, 18, 12), isl, Math.cos(a) * r, -0.35 - (i % 2) * 0.15, Math.sin(a) * r * 0.85, tower).scale.y = 0.55; }
  add(new T.CylinderGeometry(1.45, 1.1, 0.35, 40), isl, 0, -0.2, 0, tower);
  add(new T.BoxGeometry(2.4, 0.06, 1.9), std(0xd9d2c4, { r: 0.8 }), 0, 0.0, 0, tower);   // 廣場
  const W = 1.6, D = 1.15, H = 0.3, NF = 9;
  const winTex = cvs(256, 64, (x, w, h) => { x.fillStyle = '#2a2230'; x.fillRect(0, 0, w, h); for (let i = 0; i < 12; i++) { const g = x.createLinearGradient(0, 8, 0, 58); g.addColorStop(0, '#ffe3b4'); g.addColorStop(1, '#f2a75c'); x.fillStyle = g; x.fillRect(4 + i * 21, 8, 17, 50); x.fillStyle = 'rgba(40,30,40,.55)'; x.fillRect(4 + i * 21 + 4 + (i * 7) % 9, 34, 5, 24); } });
  const slab = std(0x4a4652, { r: 0.6 }), stone = std(0xe4ddd0, { r: 0.75 }), oak = std(C.oak, { r: 0.55 });
  for (let f = 0; f < NF; f++) {
    const y = 0.03 + f * H, m = new T.MeshStandardMaterial({ color: 0x3a3038, map: winTex, emissive: 0xffffff, emissiveMap: winTex, emissiveIntensity: 0, roughness: 0.2, metalness: 0.1 }); floorMats.push(m);
    add(new T.BoxGeometry(W, H - 0.05, D), m, 0, y + H / 2, 0, tower);
    add(new T.BoxGeometry(W + 0.12, 0.04, D + 0.12), slab, 0, y + H - 0.02, 0, tower);
    if (f === 4) add(new T.BoxGeometry(W + 0.13, 0.03, D + 0.13), std(C.purple, { r: 0.5 }), 0, y + H - 0.05, 0, tower);
  }
  const top = 0.03 + NF * H;
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => add(new T.BoxGeometry(0.14, top + 0.08, 0.14), stone, sx * (W / 2 + 0.02), (top + 0.08) / 2, sz * (D / 2 + 0.02), tower));
  for (let i = 1; i < 12; i++) add(new T.BoxGeometry(0.025, top - 0.35, 0.05), oak, -W / 2 + i * W / 12, (top + 0.3) / 2, D / 2 + 0.07, tower);
  for (let i = 1; i < 9; i++) add(new T.BoxGeometry(0.05, top - 0.35, 0.025), oak, W / 2 + 0.07, (top + 0.3) / 2, -D / 2 + i * D / 9, tower);
  add(new T.BoxGeometry(W + 0.2, 0.08, D + 0.2), stone, 0, top + 0.04, 0, tower);
  for (let i = 0; i < 4; i++) { const p = add(new T.BoxGeometry(0.32, 0.02, 0.36), std(0x2b4f9e, { r: 0.25, m: 0.4 }), -0.55 + i * 0.36, top + 0.14, -0.2, tower); p.rotation.x = -0.4; }
  for (let i = 0; i < 9; i++) add(new T.SphereGeometry(0.07 + (i % 3) * 0.02, 12, 8), std(0x6c9a55, { r: 0.8 }), -0.7 + (i % 5) * 0.35, top + 0.13, 0.42 + Math.floor(i / 5) * -0.1, tower);
  add(new T.BoxGeometry(0.22, 0.18, 0.22), std(0xc9ccd6, { r: 0.4, m: 0.5 }), 0.58, top + 0.17, -0.3, tower);   // 9F 廚房排煙
  add(new T.BoxGeometry(0.7, 0.24, 0.06), std(0x1d1b22, { r: 0.4 }), 0, 0.2, D / 2 + 0.11, tower);   // 大門雨遮
  tower.userData.top = top;
}
const towerGlow = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: 0xffc88a, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending })); towerGlow.scale.set(6, 6, 1); towerGlow.position.set(0, 1.5, -0.6); sky.add(towerGlow);
const ySky = makeYuyu(); ySky.scale.setScalar(0.32); sky.add(ySky);
// 餘餘飛過留下的星星尾巴
const TRAIL = 70, trGeo = new T.BufferGeometry(); trGeo.setAttribute('position', new T.BufferAttribute(new Float32Array(TRAIL * 3), 3)); trGeo.setAttribute('color', new T.BufferAttribute(new Float32Array(TRAIL * 3), 3));
const trail = new T.Points(trGeo, new T.PointsMaterial({ size: 0.16, map: starTex, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); sky.add(trail);
function skyPath(t) {   // 16–21.5 秒：從雲下螺旋繞上樓頂；之後停在標題旁
  const u = seg(t, 15.6, 21.4), e = ease(u), a = -0.6 + e * TAU * 1.35, r = lerp(2.1, 1.5, e);
  const p = new T.Vector3(Math.cos(a) * r, lerp(-0.9, 3.4, e) + Math.sin(t * 2) * 0.05, Math.sin(a) * r);
  const k = ease(seg(t, 21.4, 23.2)), rest = new T.Vector3(1.72, 5.42 + Math.sin(t * 2) * 0.05, 0.12);   // 坐在「境」字上
  return p.lerp(rest, k);
}

/* ---------- 標題：小方塊從四面八方飛來拼成「餘裕之境」 ---------- */
const title = new T.Group(); title.position.set(0, 4.55, 0); sky.add(title);
const TITLE_T0 = 21.4;
const pts = (() => {
  const c = document.createElement('canvas'); c.width = 320; c.height = 96; const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.font = '900 82px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('餘裕之境', 160, 50);
  const d = x.getImageData(0, 0, 320, 96).data, out = [], st = 3;
  for (let py = 0; py < 96; py += st) for (let px = 0; px < 320; px += st) if (d[(py * 320 + px) * 4 + 3] > 140) out.push([(px - 160) * 0.0135, (48 - py) * 0.0135]);
  return out;
})();
const NT = pts.length, tIm = new T.InstancedMesh(new T.BoxGeometry(0.037, 0.037, 0.037), std(0xffffff, { r: 0.45, e: 0xffd9a0, ei: 0.22 }), NT);
const tData = pts.map(([x, y], i) => { const a = rnd() * TAU, b = (rnd() - 0.3) * 1.2, R = 5 + rnd() * 6;
  return { to: new T.Vector3(x, y, 0), from: new T.Vector3(Math.cos(a) * Math.cos(b) * R, Math.sin(b) * R - 1, Math.sin(a) * Math.cos(b) * R), d: (x + 2.2) * 0.32 + rnd() * 0.7, spin: new T.Vector3(rnd() * 9, rnd() * 9, rnd() * 9) }; });
{ const col = new T.Color(); for (let i = 0; i < NT; i++) tIm.setColorAt(i, col.set(rnd() < 0.12 ? C.amber : rnd() < 0.08 ? C.lav : C.cream)); }
tIm.castShadow = true; title.add(tIm);
const tm = new T.Matrix4(), tq = new T.Quaternion(), te = new T.Euler(), tv = new T.Vector3(), ts = new T.Vector3();
function updateTitle(t) {
  for (let i = 0; i < NT; i++) {
    const o = tData[i], u = seg(t, TITLE_T0 + o.d, TITLE_T0 + o.d + 1.5), k = back(u);
    tv.copy(o.from).lerp(o.to, k);
    const r = (1 - easeOut(u)); te.set(o.spin.x * r, o.spin.y * r, o.spin.z * r); tq.setFromEuler(te);
    ts.setScalar(u <= 0 ? 0.001 : 0.3 + 0.7 * easeOut(u) + (u >= 1 ? Math.max(0, Math.sin((t - TITLE_T0 - o.d) * 2.4 - o.to.x * 1.5)) * 0.18 : 0));
    tm.compose(tv, tq, ts); tIm.setMatrixAt(i, tm);
  }
  tIm.instanceMatrix.needsUpdate = true;
}

/* ===================== 時間軸 ===================== */
const CAPS = [[0.8, 4.3, `${HHMM}　台北・${GREET}`], [6.4, 8.6, '嗨，我是餘餘'], [9.0, 12.9, '上工點名'], [16.0, 20.6, '歡迎來到'], [25.2, 1e9, '漂域・萬錨行 工作室']];
const capEl = document.getElementById('cap'), flashEl = document.getElementById('flash'), menuEl = document.getElementById('menu'), ringEl = document.getElementById('ring');
let capNow = null;
function setCap(t) { const c = CAPS.find(([a, b]) => t >= a && t < b); const s = c ? c[2] : ''; if (s !== capNow) { capNow = s; if (s) capEl.textContent = s; capEl.style.opacity = s ? 1 : 0; } }
const look = new T.Vector3(), camP = new T.Vector3();
const FIT = () => Math.max(1, Math.pow(1.25 / camera.aspect, 0.85));
const MENU_T = 27.4, AUTO_GO = 8;
let menuTouched = QS.has('noauto') || QS.has('still');
menuEl.addEventListener('pointerdown', () => { menuTouched = true; ringEl.style.strokeDashoffset = 56.5; }, { passive: true });

function frame(t) {
  const inSky = t >= 15;
  if (!inSky) {
    // ---- 書桌 ----
    drawScreen(t < 8.6 ? 'logo' : t < 13.1 ? 'call' : 'portal', t < 13.1 ? seg(t, CHECK_T0 - 0.2, CHECK_T0 + CHECK_DT * NCHK) : seg(t, 13.1, 15));
    // 鏡頭：慢慢推近 → 帶到螢幕＋餘餘 → 穿進螢幕
    const k1 = ease(seg(t, 0, 6)), k2 = ease(seg(t, 8.3, 9.6)), k3 = ease(seg(t, 13.2, 15));
    camP.set(lerp(0.55, 0.32, k1), lerp(1.42, 1.2, k1), lerp(2.35, 1.6, k1)); look.set(lerp(-0.05, 0.05, k1), lerp(0.95, 0.98, k1), -0.15);
    camP.lerp(new T.Vector3(0.42, 1.12, 1.28), k2); look.lerp(new T.Vector3(0.1, 1.0, -0.2), k2);
    camP.sub(look).multiplyScalar(FIT()).add(look);   // 直式手機拉遠一點，筆電和餘餘都在畫面裡
    camP.y += (FIT() - 1) * 0.55; look.y -= (FIT() - 1) * 0.12;   // 直式時從高一點往下看，下半部是桌面不是桌腳
    camP.lerp(SCR.clone().addScaledVector(SCR_N, 0.08), k3); look.lerp(SCR, k3);
    camera.position.copy(camP); camera.lookAt(look);
    // 餘餘：從螢幕跳出 → 落在鍵盤右前方 → 揮手 → 轉頭看點名 → 跳回螢幕
    const land = new T.Vector3(0.3, 0.75 + 0.115, 0.36);
    const ju = seg(t, 4.6, 6.9), jo = seg(t, 13.0, 14.3);
    let p, s = YS, squash = 0;
    if (t < 4.6) { p = SCR.clone(); s = 0.001; }
    else if (ju < 1) { p = SCR.clone().lerp(land, ease(ju)); p.y += Math.sin(ju * Math.PI) * 0.35; p.addScaledVector(SCR_N, Math.sin(ju * Math.PI) * 0.15); s = YS * back(seg(ju, 0, 0.4)); }
    else if (jo <= 0) { p = land.clone(); const hop = t >= CHECK_T0 && t < CHECK_T0 + CHECK_DT * NCHK ? Math.abs(Math.sin((t - CHECK_T0) / CHECK_DT * Math.PI)) * 0.06 : 0; p.y += hop; squash = Math.max(0, 1 - (t - 6.9) * 5) * 0.8; }
    else { p = land.clone().lerp(SCR, ease(jo)); p.y += Math.sin(jo * Math.PI) * 0.4; s = YS * (1 - ease(seg(jo, 0.55, 1))) + 0.001; }
    yDesk.position.copy(p); yDesk.scale.setScalar(Math.max(0.001, s));
    const face = t < 8.6 ? -0.25 : t < 13 ? -0.25 - 2.5 * ease(seg(t, 8.6, 9.1)) : Math.PI - 0.5;
    yDesk.rotation.y = face; yDesk.visible = s > 0.002;
    animYuyu(yDesk, t, { wave: seg(t, 7.0, 7.3) * (1 - seg(t, 8.4, 8.7)), squash });
    // 打勾冒星星
    const pa = spGeo.attributes.position.array, ca = spGeo.attributes.color.array, head = yDesk.position.clone(); head.y += 0.1;
    for (let c = 0; c < NCHK; c++) { const tc = CHECK_T0 + (c + 1) * CHECK_DT, dt = t - tc, on = dt > 0 && dt < 0.9;
      for (let j = 0; j < SP; j++) { const i = c * SP + j, d = spDir[i], a = on ? 1 - dt / 0.9 : 0;
        pa[i * 3] = head.x + d[0] * dt * 0.35; pa[i * 3 + 1] = head.y + d[1] * dt * 0.35 - dt * dt * 0.35; pa[i * 3 + 2] = head.z + d[2] * dt * 0.35;
        const amb = j % 3 === 0; ca[i * 3] = a; ca[i * 3 + 1] = a * (amb ? 0.75 : 0.9); ca[i * 3 + 2] = a * (amb ? 0.4 : 1); } }
    spGeo.attributes.position.needsUpdate = spGeo.attributes.color.needsUpdate = true;
    flashEl.style.opacity = seg(t, 14.3, 15).toFixed(3);
    renderer.render(desk, camera);
  } else {
    // ---- 雲海與大樓 ----
    flashEl.style.opacity = (1 - seg(t, 15, 15.9)).toFixed(3);
    cloudSea.rotation.y = t * 0.012;
    floorMats.forEach((m, f) => { m.emissiveIntensity = 1.15 * easeOut(seg(t, 16 + f * 0.48, 16.5 + f * 0.48)) * (0.92 + Math.sin(t * 1.3 + f) * 0.05); });
    towerGlow.material.opacity = 0.55 * seg(t, 16, 20.5);
    // 鏡頭：繞著大樓往上 → 拉遠看標題
    const kA = ease(seg(t, 15, 21.5)), kB = ease(seg(t, 21, 25.5));
    const az = lerp(-1.25, 0.35, kA) + lerp(0, -0.25, kB) + Math.max(0, t - 25.5) * 0.03;
    const rad = lerp(lerp(5.6, 7.0, kA), 9.4, kB) * FIT(), cy = lerp(lerp(0.6, 2.6, kA), 3.6, kB);
    look.set(0, lerp(lerp(0.9, 2.0, kA), 3.25, kB), 0);
    camera.position.set(Math.sin(az) * rad, cy, Math.cos(az) * rad); camera.lookAt(look);
    title.rotation.y = az; title.position.y = 4.55 + Math.sin(t * 0.9) * 0.03;
    // 餘餘＋尾巴
    const p = skyPath(t); ySky.position.copy(p); const p2 = skyPath(t + 0.05);
    ySky.rotation.y = t < 21.4 ? Math.atan2(p2.x - p.x, p2.z - p.z) : lerp(Math.atan2(p2.x - p.x, p2.z - p.z), az - 0.3, ease(seg(t, 21.4, 22.4)));
    animYuyu(ySky, t, { wave: seg(t, 23.2, 23.6) * (1 - seg(t, 25.6, 26)) });
    const ta = trGeo.attributes.position.array, tc = trGeo.attributes.color.array;
    for (let i = 0; i < TRAIL; i++) { const q = skyPath(t - i * 0.035), a = (1 - i / TRAIL) * seg(t, 15.7, 16.2) * (1 - seg(t, 22, 23.5)); ta.set([q.x + Math.sin(i * 1.7) * 0.04, q.y - 0.05 + Math.cos(i * 2.3) * 0.04, q.z], i * 3); tc.set(i % 4 ? [a, a * 0.82, a * 0.5] : [a * 0.85, a * 0.75, a], i * 3); }
    trGeo.attributes.position.needsUpdate = trGeo.attributes.color.needsUpdate = true;
    updateTitle(t);
    renderer.render(sky, camera);
  }
  setCap(t);
  // 選單＋倒數自動進大樓
  menuEl.classList.toggle('on', t >= MENU_T);
  if (t >= MENU_T && !menuTouched) { const u = seg(t, MENU_T, MENU_T + AUTO_GO); ringEl.style.strokeDashoffset = (56.5 * (1 - u)).toFixed(1); if (u >= 1) { menuTouched = true; location.href = 'office3d.html'; } }
}

/* ---------- 聲音：音樂盒版月光，第一次輕點才開（手機規定） ---------- */
const music = new Audio('audio/source/night-all-clair-de-lune-music-box.mp3'); music.loop = true; music.volume = 0;
let soundOn = false, AC = null;
function chime(f, when = 0, v = 0.12) { if (!AC) return; const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, AC.currentTime + when); g.gain.linearRampToValueAtTime(v, AC.currentTime + when + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, AC.currentTime + when + 0.9); o.connect(g); g.connect(AC.destination); o.start(AC.currentTime + when); o.stop(AC.currentTime + when + 1); }
function startSound() {
  if (soundOn) return; soundOn = true;
  try { const Ctx = window.AudioContext || window.webkitAudioContext; AC = new Ctx(); } catch (e) { /* 沒有 WebAudio 也沒關係 */ }
  music.play().catch(() => { soundOn = false; });
}
const CHIMES = []; for (let c = 0; c < NCHK; c++) CHIMES.push([CHECK_T0 + (c + 1) * CHECK_DT, [523, 587, 659, 698, 784, 880, 988, 1047][c]]);
CHIMES.push([6.9, 392], [14.2, 1319], [TITLE_T0 + 1.6, 784], [TITLE_T0 + 1.75, 988], [TITLE_T0 + 1.9, 1175]);
let lastT = -1;
function sound(t) {
  if (!soundOn) return;
  music.volume = clamp(music.volume + 0.01, 0, 0.55);
  CHIMES.forEach(([at, f]) => { if (lastT < at && t >= at) chime(f); });
}

/* ---------- 主迴圈：輕點第一次開聲音，之後輕點跳到標題 ---------- */
let offset = +(QS.get('t') || 0) || 0, start = performance.now(), frozen = QS.has('still');
addEventListener('pointerdown', e => {
  if (menuEl.contains(e.target)) { startSound(); return; }
  if (!soundOn) { startSound(); return; }
  const t = now(); if (t < TITLE_T0 + 3) { offset += TITLE_T0 + 3 - t; }
}, { passive: true });
addEventListener('keydown', e => { if (e.key === 'Enter') location.href = 'office3d.html'; });
const now = () => frozen ? offset : (performance.now() - start) / 1000 + offset;
function loop() { const t = now(); frame(t); sound(t); lastT = t; requestAnimationFrame(loop); }
document.fonts && document.fonts.ready ? document.fonts.ready.then(() => { scrKey = ''; }) : 0;
loop();
window.__intro = { frame, camera, now };
})();
