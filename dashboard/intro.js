/* 餘裕之境・開場（第二版，約 30 秒，全自動）
 * 不再是「書桌筆電」那套：直接拍真的餘裕之境大樓（office3d-facade.js 的外觀模型），照台灣時間是白天或夜裡。
 * 用運鏡庫 lib/cammoves.js 排鏡頭、lib/filmpost.js 做景深、光暈、甩鏡模糊、膠片顆粒。
 *
 *  鏡 1  小星球       整個園區捲成一顆小星球，慢慢轉（開場吸睛）＋台北時間問候
 *  鏡 2  俯衝         從高空急速往下衝到大樓前
 *  鏡 3  跟拍＋手持   跟著吉祥物「餘餘」從人行道飄向大門
 *  鏡 4  上搖         在門口往上仰看，大樓一層一層亮燈
 *  鏡 5  推拉變焦     餘餘大小不變、背後的大樓逼過來
 *  鏡 6  閃電繞行     一瞬間繞到側面，餘餘舉起頭上的星星
 *  鏡 7  爆衝變焦     一口氣衝到餘餘臉上
 *  鏡 8  甩鏡         甩向天空
 *  鏡 9  升降臂上拉   往高處拉、帶出整棟和天上的「餘裕之境」
 *  鏡 10 變焦轉移     對焦從前景的餘餘轉到遠方的標題
 *  鏡 11 空拍         慢慢繞，選單出現，8 秒後自動走進辦公大樓
 *
 * 網址參數：?t=12 從第 12 秒開始；?still 停在那一秒（截圖用）；?noauto 不自動進大樓；?shots 左下角顯示鏡頭名稱；?h=21 假裝台北幾點
 * 輕點：第一次輕點開聲音；之後輕點跳到標題。
 */
(() => {
const T = THREE, QS = new URLSearchParams(location.search), CM = CamMoves;
const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a)), lerp = (a, b, k) => a + (b - a) * k;
const ease = CM.ease.inOut, easeOut = CM.ease.out;
const C = { cream: 0xfbf4e6, ink: 0x1d1b22, purple: 0x9a7bd6, amber: 0xe8b45a };

/* ---------- 台灣時間：白天、黃昏、夜裡 ---------- */
const TPd = new Date(Date.now() + 8 * 3600e3), TH = QS.has('h') ? +QS.get('h') : TPd.getUTCHours() + TPd.getUTCMinutes() / 60;
const HHMM = `${String(Math.floor(TH)).padStart(2, '0')}:${String(Math.floor((TH % 1) * 60)).padStart(2, '0')}`;
const NIGHT = TH < 5 || TH >= 19.5 ? 1 : TH < 6.5 ? 1 - (TH - 5) / 1.5 : TH > 17 ? (TH - 17) / 2.5 : 0;
const GREET = TH < 5 ? '這麼晚了，還在忙嗎' : TH < 11 ? '早安' : TH < 14 ? '午安' : TH < 18 ? '午後好' : TH < 22 ? '晚上好' : '夜深了，還沒睡呀';

/* ---------- 渲染器＋後製 ---------- */
const stage = document.getElementById('stage');
const renderer = new T.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.NoToneMapping;   // 色調映射在 FilmPost 裡做
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
stage.appendChild(renderer.domElement);
const post = FilmPost(renderer);
const camera = new T.PerspectiveCamera(40, innerWidth / innerHeight, 0.3, 1600);
const PORTRAIT = () => camera.aspect < 0.8;
addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); });

const scene = new T.Scene();
const cvs = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const std = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: o.r ?? 0.6, metalness: o.m ?? 0, emissive: o.e ?? 0x000000, emissiveIntensity: o.ei ?? 1 });
const add = (geo, mat, x, y, z, p) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; };

/* ---------- 天空（依時段換色）＋星星＋月亮 ---------- */
const SKY = NIGHT > 0.5
  ? { top: 0x0d0b22, mid: 0x3a2d63, low: 0xd98d5e, gnd: 0x0f0d16, fog: 0x2a2240, sun: 0xb8c4ff, sunI: 0.9, hemiS: 0x8c7cc0, hemiG: 0x2a2030, hemiI: 0.55 }
  : NIGHT > 0.05 ? { top: 0x2c3a78, mid: 0xc98a8a, low: 0xffc48a, gnd: 0x3a3038, fog: 0xc6a6a0, sun: 0xffb27a, sunI: 2.2, hemiS: 0xffd2b0, hemiG: 0x50404a, hemiI: 0.7 }
  : { top: 0x5e93d6, mid: 0xb9d4ee, low: 0xf6e8d2, gnd: 0x6a6b68, fog: 0xcfdcea, sun: 0xfff1da, sunI: 2.8, hemiS: 0xdfeaff, hemiG: 0x7d8379, hemiI: 0.85 };
scene.fog = new T.FogExp2(SKY.fog, 0.0028);
const skyMat = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: new T.Color(SKY.top) }, mid: { value: new T.Color(SKY.mid) }, low: { value: new T.Color(SKY.low) }, gnd: { value: new T.Color(SKY.gnd) } },
  vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: 'uniform vec3 top; uniform vec3 mid; uniform vec3 low; uniform vec3 gnd; varying vec3 vP; void main(){ float y = vP.y; vec3 c = y > 0.04 ? mix(mid, top, smoothstep(0.04, 0.55, y)) : y > -0.01 ? mix(low, mid, smoothstep(-0.01, 0.04, y)) : mix(gnd, low, smoothstep(-0.12, -0.01, y) * 0.55); gl_FragColor = vec4(c, 1.0); }' });
scene.add(new T.Mesh(new T.SphereGeometry(1200, 48, 24), skyMat));
const starTex = cvs(64, 64, x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,245,225,.6)'); g.addColorStop(1, 'rgba(255,240,220,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); });
if (NIGHT > 0.3) {
  const n = 1400, p = new Float32Array(n * 3), c = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const th = Math.random() * TAU, ph = Math.acos(Math.random() * 0.92 + 0.06), r = 1100; p.set([Math.sin(ph) * Math.cos(th) * r, Math.cos(ph) * r, Math.sin(ph) * Math.sin(th) * r], i * 3); const k = Math.random(), a = NIGHT * (0.5 + Math.random() * 0.8); c.set(k < 0.18 ? [a, a * 0.8, a * 0.55] : [a, a * 0.97, a * 0.92], i * 3); }
  const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(p, 3)); sg.setAttribute('color', new T.BufferAttribute(c, 3));
  scene.add(new T.Points(sg, new T.PointsMaterial({ size: 9, map: starTex, vertexColors: true, transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending })));
  const moon = new T.Sprite(new T.SpriteMaterial({ map: starTex, color: 0xfff4dc, fog: false, depthWrite: false })); moon.position.set(-420, 520, -700); moon.scale.set(110, 110, 1); moon.material.color.multiplyScalar(2.2); scene.add(moon);
}
const sun = new T.DirectionalLight(SKY.sun, SKY.sunI); sun.position.set(-60, 90, 70); sun.castShadow = true;
sun.shadow.mapSize.set(post.lowGPU ? 1024 : 2048, post.lowGPU ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -60, right: 60, top: 70, bottom: -40, near: 1, far: 300 }); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.05;
scene.add(sun, new T.HemisphereLight(SKY.hemiS, SKY.hemiG, SKY.hemiI));
// 環境反射：用這個時段的天空做，地面、玻璃、金屬才反得到天色
{ const s = new T.Scene(); s.add(new T.Mesh(new T.SphereGeometry(50, 32, 16), skyMat.clone())); const pm = new T.PMREMGenerator(renderer); scene.environment = pm.fromScene(s, 0.02).texture; pm.dispose(); }

/* ---------- 餘裕之境大樓：直接用辦公大樓那套外觀模型 ---------- */
const FAC = OFFICE_FACADE.build({ THREE: T, W: 34, D: 22, renderer, name: '餘裕之境' });
scene.add(FAC.group);
const NF = OFFICE_FACADE.LEVELS.length - 1, RFH = OFFICE_FACADE.LEVELS[NF] * OFFICE_FACADE.SV;
FAC.group.traverse(o => {   // 夜裡地面像剛下過雨：低矮、有貼圖的地面材質調亮反光
  if (!o.isMesh) return; const m = o.material; if (!m || Array.isArray(m) || !m.isMeshStandardMaterial || m.envMap || !m.map) return;
  if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox;
  if (bb.max.y < 1.2 && bb.max.y - bb.min.y < 0.6) { m.roughness = lerp(m.roughness, 0.3, NIGHT * 0.8); m.envMapIntensity = 1 + NIGHT * 0.8; }
});
FAC.setNight(NIGHT);

/* ---------- 周圍街區：一圈遠近不一的大樓＋大地，讓餘裕之境站在真的城市裡（遠處靠霧化開） ---------- */
{
  // 地面：比園區的馬路（-0.144）再低一點，免得蓋掉斑馬線
  const noise = (base, n, a) => cvs(512, 512, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { const v = Math.random() * 255 | 0; x.fillStyle = `rgba(${v},${v},${v},${Math.random() * a})`; x.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2); } });
  const plane = (w, d, mat, x, y, z, rx = 1, ry = 1) => { const m = new T.Mesh(new T.PlaneGeometry(w, d), mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; if (mat.map) { mat.map = mat.map.clone(); mat.map.wrapS = mat.map.wrapT = T.RepeatWrapping; mat.map.repeat.set(rx, ry); mat.map.needsUpdate = true; } scene.add(m); return m; };
  const gTex = noise('#8a8790', 9000, 0.35), aTex = noise('#6f6e74', 14000, 0.45);
  plane(2000, 2000, new T.MeshStandardMaterial({ color: NIGHT > 0.5 ? 0x3a3542 : 0x8a8680, map: gTex, roughness: 0.92 }), 0, -0.22, 0, 160, 160);
  const ZR0 = 18.3, ZR1 = 29.3, XS = 34.2;   // 園區前那條馬路的位置（BD01 座標換算），往兩邊延伸到城裡
  const roadMat = () => new T.MeshStandardMaterial({ color: NIGHT > 0.5 ? 0x2a2830 : 0x6c6c70, map: aTex, roughness: lerp(0.9, 0.32, NIGHT), envMapIntensity: 1 + NIGHT });
  [-1, 1].forEach(k => { plane(600, ZR1 - ZR0, roadMat(), k * (XS + 300), -0.15, (ZR0 + ZR1) / 2, 120, 2); plane(600, 0.25, new T.MeshBasicMaterial({ color: 0x8c8676 }), k * (XS + 300), -0.14, (ZR0 + ZR1) / 2); });
  plane(16, 380, new T.MeshStandardMaterial({ color: NIGHT > 0.5 ? 0x5a5260 : 0xb0a898, map: gTex, roughness: 0.5 }), 0, -0.12, ZR1 + 190, 4, 90);   // 正前方的步道
  // 路燈：桿子用實例化，燈頭用發光點（不點真的燈，手機也跑得動）
  const lamps = [];
  for (let x = 44; x < 420; x += 26) [-1, 1].forEach(k => { lamps.push([k * x, ZR0 - 1.2]); lamps.push([k * x + 13 * k, ZR1 + 1.2]); });
  for (let z = ZR1 + 8; z < 300; z += 15) lamps.push([-8.6, z], [8.6, z]);
  const pole = new T.InstancedMesh(new T.CylinderGeometry(0.09, 0.13, 6, 8), std(0x2b2a30, { r: 0.5, m: 0.6 }), lamps.length), M4 = new T.Matrix4();
  lamps.forEach(([x, z], i) => pole.setMatrixAt(i, M4.makeTranslation(x, 2.85, z))); scene.add(pole);
  const lp = new Float32Array(lamps.length * 3); lamps.forEach(([x, z], i) => lp.set([x, 5.9, z], i * 3));
  const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.BufferAttribute(lp, 3));
  scene.add(new T.Points(lg, new T.PointsMaterial({ size: 2.2, map: starTex, color: new T.Color(0xffc98a).multiplyScalar(0.4 + NIGHT * 1.8), transparent: true, depthWrite: false, blending: T.AdditiveBlending })));
  const pool = cvs(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,200,140,.55)'); g.addColorStop(1, 'rgba(255,200,140,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
  if (NIGHT > 0.3) { const pm = new T.InstancedMesh(new T.PlaneGeometry(9, 9).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: pool, transparent: true, depthWrite: false, opacity: NIGHT, blending: T.AdditiveBlending }), lamps.length); lamps.forEach(([x, z], i) => pm.setMatrixAt(i, M4.makeTranslation(x, -0.08, z))); scene.add(pm); }
  const N = 16, CW = 3.2, CH = 3.6, rnd = (() => { let a = 7; return () => (a = (a * 16807) % 2147483647) / 2147483647; })();
  const wallTex = cvs(512, 512, (x, w, h) => { x.fillStyle = '#3b3842'; x.fillRect(0, 0, w, h); const c = w / N; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { x.fillStyle = (i + j * 3) % 5 ? '#23283a' : '#2c2f3c'; x.fillRect(i * c + c * 0.18, j * c + c * 0.22, c * 0.64, c * 0.56); } x.fillStyle = '#3b3842'; x.fillRect(0, 0, 2, 2); });
  const litTex = cvs(512, 512, (x, w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); const c = w / N; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const r = rnd(); if (r < 0.42) continue; x.fillStyle = r < 0.82 ? `hsl(${32 + rnd() * 10},${70 + rnd() * 20}%,${48 + rnd() * 18}%)` : `hsl(${205 + rnd() * 20},35%,${55 + rnd() * 15}%)`; x.globalAlpha = 0.55 + rnd() * 0.45; x.fillRect(i * c + c * 0.18, j * c + c * 0.22, c * 0.64, c * 0.56); } x.globalAlpha = 1; });
  [wallTex, litTex].forEach(t => { t.wrapS = t.wrapT = T.RepeatWrapping; });
  const P = [], Nn = [], U = [];
  for (let k = 0; k < 260; k++) {
    const a = rnd() * TAU, r = 78 + Math.pow(rnd(), 0.7) * 330, x = Math.sin(a) * r, z = Math.cos(a) * r;
    if (z > 0 && Math.abs(x) < 26) continue;   // 大樓正前方的大道留空
    const w = 10 + rnd() * 16, d = 10 + rnd() * 16, h = 8 + Math.pow(rnd(), 1.6) * (r < 160 ? 60 : 95);
    const g = new T.BoxGeometry(w, h, d).toNonIndexed(); g.rotateY(Math.round(rnd() * 3) * 0.15 - 0.15); g.translate(x, h / 2 - 0.05, z);
    const uv = g.attributes.uv, nm = g.attributes.normal, ox = Math.floor(rnd() * N) / N, oy = Math.floor(rnd() * N) / N;
    for (let i = 0; i < uv.count; i++) { const side = Math.abs(nm.getY(i)) < 0.5, fw = Math.abs(nm.getX(i)) > 0.5 ? d : w; uv.setXY(i, side ? ox + uv.getX(i) * fw / (CW * N) : 0, side ? oy + uv.getY(i) * h / (CH * N) : 0); }
    P.push(...g.attributes.position.array); Nn.push(...nm.array); U.push(...uv.array);
  }
  const cg = new T.BufferGeometry(); cg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); cg.setAttribute('normal', new T.Float32BufferAttribute(Nn, 3)); cg.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
  const cm = new T.MeshStandardMaterial({ map: wallTex, emissiveMap: litTex, emissive: 0xffffff, emissiveIntensity: 0.04 + NIGHT * 1.5, roughness: 0.55, metalness: 0.1, envMapIntensity: 0.6 });
  const city = new T.Mesh(cg, cm); city.receiveShadow = false; scene.add(city);
}
const floorK = new Array(NF).fill(0);
const glowFloors = k => { for (let i = 0; i < NF; i++) FAC.setFloorGlow(i, lerp(0.12, 1, k[i])); FAC.setNight(NIGHT); };

/* ---------- 吉祥物「餘餘」：奶油白的小雲，頭上別一顆琥珀星星（只有角色風格化） ---------- */
function starShape(r1, r2) { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? r2 : r1, a = i / 10 * TAU + Math.PI / 2; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } return s; }
const yuyu = new T.Group(); scene.add(yuyu);
const Y = (() => {
  const body = new T.Group(); yuyu.add(body);
  const clay = new T.MeshPhysicalMaterial({ color: C.cream, roughness: 0.55, sheen: 0.6, sheenRoughness: 0.5, sheenColor: new T.Color(0xffe9d0), emissive: 0xfff1dc, emissiveIntensity: 0.12 + NIGHT * 0.1, clearcoat: 0.15, clearcoatRoughness: 0.6 });
  [[0, 0, 0, 0.5], [-0.36, -0.08, 0.02, 0.33], [0.36, -0.08, 0.02, 0.33], [-0.18, 0.3, -0.02, 0.32], [0.2, 0.32, -0.04, 0.3], [0, -0.2, 0.1, 0.36]].forEach(([x, y, z, r]) => add(new T.SphereGeometry(r, 40, 28), clay, x, y, z, body));
  const ink = std(C.ink, { r: 0.2 }), white = new T.MeshBasicMaterial({ color: 0xffffff }), eyes = [];
  [-1, 1].forEach(s => {
    const e = add(new T.SphereGeometry(0.075, 24, 16), ink, s * 0.17, 0.04, 0.47, body); e.scale.set(1, 1.25, 0.5); eyes.push(e);
    add(new T.SphereGeometry(0.024, 10, 8), white, s * 0.17 - 0.025, 0.09, 0.505, body);
    const b = add(new T.SphereGeometry(0.075, 16, 10), std(0xd7b8f2, { r: 0.7 }), s * 0.31, -0.07, 0.42, body); b.scale.set(1, 0.6, 0.35);
  });
  const mouth = add(new T.TorusGeometry(0.05, 0.013, 8, 16, Math.PI), ink, 0, -0.06, 0.49, body); mouth.rotation.z = Math.PI;
  const starMat = std(C.amber, { r: 0.3, m: 0.3, e: 0xffb84a, ei: 0.6 });
  const star = add(new T.ExtrudeGeometry(starShape(0.14, 0.065), { depth: 0.05, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 3 }), starMat, 0.28, 0.5, 0.06, body); star.rotation.z = -0.35;
  const arms = [-1, 1].map(s => { const a = new T.Group(); a.position.set(s * 0.5, -0.12, 0.06); body.add(a); add(new T.SphereGeometry(0.12, 20, 14), clay, s * 0.06, -0.02, 0, a).scale.set(1, 0.8, 0.8); return a; });
  const glow = new T.Sprite(new T.SpriteMaterial({ map: starTex, color: 0xffd9a0, transparent: true, opacity: 0.05 + NIGHT * 0.08, depthWrite: false, blending: T.AdditiveBlending })); glow.scale.set(2.6, 2.6, 1); glow.position.z = -0.2; yuyu.add(glow);
  const pl = new T.PointLight(0xffd9a8, 1 + NIGHT * 2.5, 5, 2); pl.position.set(0, -0.9, 0.3);   // 打在腳下的地面，不打自己
  const fill = new T.PointLight(0xfff0dc, 0.6 + NIGHT * 1.2, 4, 2); fill.position.set(0.3, 0.6, 1.7); yuyu.add(fill);   // 正面柔光，奶油白才看得出來 yuyu.add(pl);
  return { body, arms, star, starMat, eyes };
})();
yuyu.scale.setScalar(1.15);
function poseYuyu(t, o = {}) {
  Y.body.position.y = Math.sin(t * 2.6) * 0.06; Y.body.rotation.z = Math.sin(t * 1.3) * 0.05;
  Y.arms[0].rotation.z = 0.3 + Math.sin(t * 3) * 0.1;
  Y.arms[1].rotation.z = -0.3 - (o.raise || 0) * 2.3 - (o.wave || 0) * (1.6 + Math.sin(t * 14) * 0.45);
  Y.star.rotation.y = Math.sin(t * 1.7) * 0.4 + (o.raise || 0) * t * 3;
  Y.starMat.emissiveIntensity = 0.6 + (o.flare || 0) * 9;
  const blink = (t % 3.7) < 0.12 ? 0.12 : 1; Y.eyes.forEach((e, i) => { e.scale.y = 1.25 * (i === 1 && o.wink ? 0.12 : blink); });
}

/* ===================== 分鏡（全部用運鏡庫） ===================== */
// 餘餘走位：人行道 → 大門前 → 跟著升降臂飛到高處（前景）
const PATH = new T.CatmullRomCurve3([[1.5, 1.6, 30], [0.8, 1.7, 24], [-0.4, 1.6, 19], [0, 1.55, 15.6]].map(a => new T.Vector3(...a)));
const CRANE = CM.craneUp({ pos: [7, 2.2, 34], look: [0, 6, 11], rise: RFH + 14, back: 34, lookRise: RFH + 14, fov: 44, ease: 'inOut' });
const D = { planet: 4.4, dive: 3.0, track: 4.6, tilt: 3.4, dzoom: 2.8, bolt: 1.8, crash: 1.4, whip: 0.9, crane: 5.4, rack: 2.6 };
const ST = {}; { let a = 0; Object.entries(D).forEach(([k, v]) => { ST[k] = a; a += v; }); ST.aerial = a; }
const CRANE_END = CRANE(1, 0);
function yPos(t) {
  if (t < ST.track) return PATH.getPointAt(0);
  if (t < ST.tilt + 0.4) return PATH.getPointAt(ease(seg(t, ST.track, ST.tilt + 0.4)));
  const base = PATH.getPointAt(1);
  if (t < ST.crane) return base.clone();
  const cam = CRANE(ease(seg(t, ST.crane, ST.rack)), t);   // 跟著升降臂往上，最後停在鏡頭右前方
  const fwd = cam.look.clone().sub(cam.pos).normalize(), right = new T.Vector3().crossVectors(fwd, new T.Vector3(0, 1, 0)).normalize();
  const target = cam.pos.clone().addScaledVector(fwd, 5.5).addScaledVector(right, 1.7).add(new T.Vector3(0, -1.0, 0));
  return base.clone().lerp(target, ease(seg(t, ST.crane, ST.rack - 0.6)));
}
const yAt = t => yPos(t).clone();
const BOLT_A1 = 2.75, BASE = PATH.getPointAt(1);
const BOLT_END = new T.Vector3(BASE.x + Math.sin(BOLT_A1) * 3.1, BASE.y + 0.25, BASE.z + Math.cos(BOLT_A1) * 3.1);
const TITLE_POS = new T.Vector3(0, RFH + 26, -6);
const A0 = Math.atan2(CRANE_END.pos.x, CRANE_END.pos.z);
const SHOTS = [
  { name: '小星球', dur: D.planet, move: CM.tinyPlanet({ pos: [0, 7, 21], zoom0: 0.75, zoom1: 1.25, spin: 0.9 }) },
  { name: '俯衝', dur: D.dive, cut: true, move: CM.dive({ from: [46, 120, 96], to: [5, 4.5, 38], look: [0, 10, 11], fov0: 50, fov1: 44, ease: 'in' }) },
  { name: '跟拍＋手持', dur: D.track, move: CM.handheld(CM.tracking({ subject: yAt, offset: [1.4, 1.1, -5.2], lookAhead: 4, fov: 44 }), 0.06, 3) },
  { name: '上搖', dur: D.tilt, move: CM.tilt({ pos: [2.2, 1.0, 19.4], look: [0, 2.6, 11], angle: 0.92, fov: 50, ease: 'inOut' }) },
  { name: '推拉變焦', dur: D.dzoom, move: CM.dollyZoom({ subject: yAt, dir: [0.12, 0.06, 1], d0: 8, d1: 2.3, width: 2.6, height: 0.05 }) },
  { name: '閃電繞行', dur: D.bolt, move: CM.boltCam({ center: yAt, radius: 3.1, height: 0.25, a0: 0.12, a1: BOLT_A1, fov: 38 }) },
  { name: '爆衝變焦', dur: D.crash, move: CM.crashZoom({ pos: BOLT_END, look: t => yAt(t).add(new T.Vector3(0, 0.05, 0)), fov0: 38, fov1: 19, at: 0.3 }) },
  { name: '甩鏡', dur: D.whip, cut: true, move: CM.whipPan({ pos: BOLT_END, lookA: BASE, lookB: BOLT_END.clone().add(new T.Vector3(-9, 18, -12)), fov: 42, blur: 1 }) },
  { name: '升降臂上拉', dur: D.crane, cut: true, move: CRANE },
  { name: '變焦轉移', dur: D.rack, move: CM.rackFocus({ pos: CRANE_END.pos, look: CRANE_END.look, near: yAt, far: TITLE_POS, fov: 44, aperture: 1.1 }) },
  { name: '空拍', dur: 30, move: CM.aerial({ center: [0, RFH * 0.7, 0], radius: Math.hypot(CRANE_END.pos.x, CRANE_END.pos.z), height: CRANE_END.pos.y - RFH * 0.7, a0: A0, a1: A0 + 0.55, fov: 44, ease: 'linear' }) },
];
const DIR = CM.Director(SHOTS, { blend: 0.55 });
const TITLE_T0 = ST.crane + 2.4, MENU_T = ST.aerial - 0.4, AUTO_GO = 8;

/* ---------- 標題：天上浮現的「餘裕之境」（由左往右顯影） ---------- */
const titleTex = cvs(2048, 640, (x, w) => {
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.shadowColor = 'rgba(255,200,140,.55)'; x.shadowBlur = 40; x.fillStyle = '#fff6e6';
  x.font = '700 300px "Noto Serif TC","Noto Serif CJK TC","Source Han Serif TC","Songti TC","PMingLiU",serif'; x.fillText('餘 裕 之 境', w / 2, 270);
  x.shadowBlur = 16; x.fillStyle = 'rgba(246,239,226,.85)'; x.font = '500 72px "Noto Sans TC","Noto Sans CJK TC","PingFang TC",sans-serif'; x.fillText('漂 域 ・ 萬 錨 行 　 工 作 室', w / 2, 520);
});
const titleMat = new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: { map: { value: titleTex }, prog: { value: 0 }, gain: { value: 1.6 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: 'uniform sampler2D map; uniform float prog; uniform float gain; varying vec2 vUv; void main(){ vec4 c = texture2D(map, vUv); float m = smoothstep(vUv.x - 0.08, vUv.x + 0.02, prog * 1.12 - 0.06); float sub = vUv.y < 0.3 ? smoothstep(0.75, 1.0, prog) : 1.0; gl_FragColor = vec4(c.rgb * gain, c.a * m * sub); }' });
const title = new T.Mesh(new T.PlaneGeometry(40, 12.5), titleMat); title.position.copy(TITLE_POS); scene.add(title);
const DUST = 160, dGeo = new T.BufferGeometry(), dPos = new Float32Array(DUST * 3), dSeed = [];
for (let i = 0; i < DUST; i++) dSeed.push([Math.random() * 44 - 22, Math.random() * 16 - 8, Math.random() * 6 - 3, Math.random() * TAU]);
dGeo.setAttribute('position', new T.BufferAttribute(dPos, 3));
const dust = new T.Points(dGeo, new T.PointsMaterial({ size: 0.5, map: starTex, color: 0xffe2b0, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending })); dust.position.copy(TITLE_POS); scene.add(dust);

/* ===================== 每一格 ===================== */
const capEl = document.getElementById('cap'), flashEl = document.getElementById('flash'), menuEl = document.getElementById('menu'), ringEl = document.getElementById('ring');
const shotEl = QS.has('shots') ? Object.assign(document.body.appendChild(document.createElement('div')), { style: 'position:fixed;left:12px;bottom:10px;font:12px sans-serif;color:#fff8;letter-spacing:.1em' }) : null;
const CAPS = [[0.6, 4.1, `${HHMM}　台北・${GREET}`], [ST.track + 0.6, ST.tilt + 0.2, '餘餘回來上班了']];
let capNow = null;
function setCap(t) { const c = CAPS.find(([a, b]) => t >= a && t < b); const s = c ? c[2] : ''; if (s !== capNow) { capNow = s; if (s) capEl.textContent = s; capEl.style.opacity = s ? 1 : 0; } }
let menuTouched = QS.has('noauto') || QS.has('still'), lastGlow = '';
menuEl.addEventListener('pointerdown', () => { menuTouched = true; ringEl.style.strokeDashoffset = 56.5; }, { passive: true });

function frame(t) {
  const s = DIR.at(t);
  if (PORTRAIT() && !s.planet) { const k = Math.min(1.8, 0.95 / camera.aspect); s.pos.sub(s.look).multiplyScalar(lerp(1, k, 0.8)).add(s.look); }   // 直式手機往後退一點
  CM.apply(camera, s);
  // 餘餘
  yuyu.position.copy(yPos(t));
  if (t >= ST.aerial) {   // 空拍時餘餘跟在鏡頭右前方一起飛，不會被甩出畫面
    const fwd = s.look.clone().sub(camera.position).normalize(), right = new T.Vector3().crossVectors(fwd, camera.up).normalize();
    const side = PORTRAIT() ? 0.2 : 2.3 * clamp(camera.aspect / 1.6, 0.25, 1), rel = camera.position.clone().addScaledVector(fwd, 5.5).addScaledVector(right, side).add(new T.Vector3(0, PORTRAIT() ? 1.25 : 0.15, 0));   // 選單在下方，餘餘放右上
    yuyu.position.lerp(rel, ease(seg(t, ST.aerial, ST.aerial + 1.2)));
  }
  const toCam = camera.position.clone().sub(yuyu.position), faceCam = Math.atan2(toCam.x, toCam.z);
  yuyu.rotation.y = t >= ST.track && t < ST.tilt ? lerp(Math.PI, faceCam, seg(t, ST.tilt - 0.8, ST.tilt)) : faceCam;
  const raise = seg(t, ST.bolt + 0.2, ST.bolt + 0.9) * (1 - seg(t, ST.whip, ST.whip + 0.6));
  poseYuyu(t, { raise, flare: raise * (0.6 + 0.4 * Math.sin(t * 20)), wave: seg(t, ST.aerial + 0.6, ST.aerial + 1) * (1 - seg(t, ST.aerial + 3, ST.aerial + 3.4)), wink: t > ST.crash + 0.6 && t < ST.crash + 1.2 });
  // 大樓一層一層亮
  for (let i = 0; i < NF; i++) floorK[i] = easeOut(seg(t, ST.tilt + 0.3 + i * 0.32, ST.tilt + 0.8 + i * 0.32));
  const gk = floorK.map(v => v.toFixed(2)).join(); if (gk !== lastGlow) { glowFloors(floorK); lastGlow = gk; }
  if (FAC.tick) FAC.tick(t, 0.016);
  // 標題
  titleMat.uniforms.prog.value = easeOut(seg(t, TITLE_T0, TITLE_T0 + 2.6));
  title.lookAt(camera.position.x, title.position.y, camera.position.z);
  title.scale.setScalar(PORTRAIT() ? clamp(camera.aspect * 1.35, 0.5, 1) : 1); dust.scale.copy(title.scale);
  dust.material.opacity = 0.8 * seg(t, TITLE_T0 + 0.5, TITLE_T0 + 2);
  for (let i = 0; i < DUST; i++) { const d = dSeed[i]; dPos.set([d[0] + Math.sin(t * 0.3 + d[3]) * 0.8, d[1] + ((t * 0.35 + d[3]) % 4) - 2, d[2]], i * 3); } dGeo.attributes.position.needsUpdate = true;
  dust.quaternion.copy(title.quaternion);
  // 硬切時白閃一下
  const cuts = DIR.shots.filter(x => x.cut && t >= x.start).map(x => t - x.start), sinceCut = cuts.length ? Math.min(...cuts) : 9;
  flashEl.style.opacity = Math.min(1, Math.max(0, 1 - sinceCut / 0.35) * 0.55 + seg(t, ST.dive - 0.35, ST.dive) * (t < ST.dive ? 0.7 : 0)).toFixed(3);
  const ap = s.aperture ?? ({ '推拉變焦': 0.5, '跟拍＋手持': 0.35, '閃電繞行': 0.45, '爆衝變焦': 0.4 }[s.name] ?? 0.1);
  post.render(scene, camera, { focus: s.focus ?? (t >= ST.track && t < ST.whip ? camera.position.distanceTo(yuyu.position) : camera.position.distanceTo(s.look)), aperture: ap, blur: s.blur || 0,
    planet: s.planet, punch: s.punch || 0, bloom: 0.55 + NIGHT * 0.5, threshold: 1.15, vignette: 0.36, grain: 0.03, exposure: NIGHT > 0.5 ? 1.15 : 1.0 });
  setCap(t);
  if (shotEl) shotEl.textContent = `${t.toFixed(1)}s　${SHOTS[DIR.index(t)].name}`;
  menuEl.classList.toggle('on', t >= MENU_T);
  if (t >= MENU_T && !menuTouched) { const u = seg(t, MENU_T, MENU_T + AUTO_GO); ringEl.style.strokeDashoffset = (56.5 * (1 - u)).toFixed(1); if (u >= 1) { menuTouched = true; location.href = 'office3d.html'; } }
}

/* ---------- 聲音：夜裡音樂盒版月光、白天晨間曲；第一次輕點才開（手機規定）＋關鍵鏡頭的叮聲與風聲 ---------- */
const music = new Audio('audio/source/' + (NIGHT > 0.5 ? 'night-all-clair-de-lune-music-box.mp3' : 'morning-all-calm-morning.mp3')); music.loop = true; music.volume = 0;
let soundOn = false, AC = null;
function chime(f, v = 0.1) { if (!AC) return; const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, AC.currentTime); g.gain.linearRampToValueAtTime(v, AC.currentTime + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, AC.currentTime + 1.2); o.connect(g); g.connect(AC.destination); o.start(); o.stop(AC.currentTime + 1.3); }
function whoosh(dur = 0.6, v = 0.12) { if (!AC) return; const n = Math.floor(AC.sampleRate * dur), b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / n); const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); f.type = 'bandpass'; f.frequency.setValueAtTime(400, AC.currentTime); f.frequency.exponentialRampToValueAtTime(2400, AC.currentTime + dur); g.gain.value = v; s.buffer = b; s.connect(f); f.connect(g); g.connect(AC.destination); s.start(); }
function startSound() { if (soundOn) return; soundOn = true; try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { /* 沒有也沒關係 */ } music.play().catch(() => { soundOn = false; }); }
const CUES = [[ST.dive, () => whoosh(1.2, 0.1)], [ST.bolt, () => whoosh(0.5, 0.12)], [ST.bolt + 0.9, () => chime(1319)], [ST.crash + 0.4, () => chime(988, 0.08)], [ST.whip, () => whoosh(0.4, 0.14)],
  [TITLE_T0 + 0.3, () => { chime(784); setTimeout(() => chime(988), 140); setTimeout(() => chime(1175), 280); }]];
for (let i = 0; i < NF; i++) CUES.push([ST.tilt + 0.3 + i * 0.32, () => chime(523 * Math.pow(2, i / 6), 0.05)]);
let lastT = -1;
function sound(t) { if (!soundOn) return; music.volume = clamp(music.volume + 0.008, 0, 0.5); CUES.forEach(([at, f]) => { if (lastT < at && t >= at) f(); }); }

/* ---------- 主迴圈 ---------- */
let offset = +(QS.get('t') || 0) || 0; const start = performance.now(), frozen = QS.has('still');
const now = () => frozen ? offset : (performance.now() - start) / 1000 + offset;
addEventListener('pointerdown', e => { if (menuEl.contains(e.target)) { startSound(); return; } if (!soundOn) { startSound(); return; } const t = now(); if (t < TITLE_T0) offset += TITLE_T0 - t; }, { passive: true });
addEventListener('keydown', e => { if (e.key === 'Enter') location.href = 'office3d.html'; });
function loop() { const t = now(); frame(t); sound(t); lastT = t; requestAnimationFrame(loop); }
loop();
window.__intro = { frame, camera, now, DIR, ST };
})();
