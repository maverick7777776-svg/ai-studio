// 萬錨莊園 3D 世界：主程式
import { modernRoster, modernTalk, modernize } from './modern.js';
import { setFixer } from './mind.js';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { SMAAPass } from 'three/examples/jsm/postprocessing/SMAAPass.js';
import { Sound } from './audio.js';
import { furnMaterials, flushBooks, mergeStatic } from './furn.js';
import { ANIM } from './screens.js';
import { A, M, buildMaterials, setAniso, place, flushPlacements, settle, PACKED, loadBytes, PLACED } from './kit.js';
import { buildIsland, instanceModel, scatter, inPoly, groundY, LV, P1, P2, P3 } from './island.js';
import { buildArchitecture, lanterns, NIGHT } from './architecture.js';
import { People, buildNav, buildNavTower, DEPT, periodOf } from './people.js';
import { buildTower, floorY } from './tower.js';
import { mountUI } from '../../office/ui/office-ui.js';
import { seasonOf, diaryLoad } from './mind.js';
import { slotOf, phaseOf, SEASONS, applySeason, Weather } from './season.js';
import { plantNiwaki } from './niwaki.js';

const Q = new URLSearchParams(location.search);
const FORCE_H = /^\d{1,2}$/.test(Q.get('h') || '') && +Q.get('h') < 24 ? +Q.get('h') : null;   // 只收 0–23
const SHOT = Q.has('shot');   // 截圖用：不跑動畫迴圈，由外部呼叫 __world.step()
// 畫質：low／mid／high。預設手機 low、電腦 mid；選過的會記住
const savedQ = (() => { try { return localStorage.getItem('wm-quality'); } catch (e) { return null; } })();
const QUALITY = ['low', 'mid', 'high'].includes(Q.get('q')) ? Q.get('q') : 'high';   // 固定高畫質（?q= 只給測試用）
const QS = {
  low:  { pr: 1, floor: 0.8, shadow: 1024, soft: false, bloom: false, smaa: false, gtao: false, lights: 2, trees: 0.6 },
  mid:  { pr: 1.5, floor: 1, shadow: 2048, soft: false, bloom: true,  smaa: true,  gtao: false, lights: 4, trees: 1 },
  high: { pr: 2, floor: 1.5, shadow: 4096, soft: true,  bloom: true,  smaa: true,  gtao: true,  lights: 6, trees: 1 },
}[QUALITY];
const TOWER = !Q.has('island');   // 預設是辦公大樓；加 ?island 看莊園版
const ROSTER = (window.__ROSTER__ || []).slice();
// 畫師的初作「雲朵女孩」也來上班（只在虛擬世界裡，還沒有正式職位檔）
if (!ROSTER.some(r => r.id === 'cloud')) ROSTER.push({ id: 'cloud', name: '小雲', post: '見習畫師', dept: 'design', sup: 'ux', skills: ['柔光插畫', 'Q 版角色'], tools: [] });
// 名字、職稱、對話都換成現代說法（modern.js）
ROSTER.splice(0, ROSTER.length, ...modernRoster(ROSTER));
const TALK = modernTalk(window.__TALK__ || { talks: [] }, ROSTER);
setFixer(t => modernize(t, ROSTER));
const $ = s => document.querySelector(s);
const status = t => { const el = $('#load b'); if (el) el.textContent = t; };

/* ---------- 渲染器、場景、鏡頭 ---------- */
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
const basePR = Math.min(devicePixelRatio, QS.pr), minPR = Math.min(basePR, QS.floor); let curPR = basePR;
renderer.setPixelRatio(curPR);
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.9;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = QS.soft ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
renderer.shadowMap.autoUpdate = false;   // 陰影不必每幀重算，見 frame()
renderer.localClippingEnabled = true;
$('#app').appendChild(renderer.domElement);
setAniso(renderer.capabilities.getMaxAnisotropy());

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, innerWidth / innerHeight, 0.3, 9000);
camera.position.set(...(TOWER ? (innerWidth / innerHeight < 1 ? [-104, 56, 160] : [-60, 32, 92]) : [-125, 115, 185]));
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(...(TOWER ? [0, 9, 0] : [-5, 14, -25])); controls.enableDamping = true; controls.dampingFactor = 0.07;
controls.maxPolarAngle = Math.PI * 0.47; controls.minDistance = 1.5; controls.maxDistance = 900;
controls.screenSpacePanning = false;

/* ---------- 時間與光 ---------- */
const SEASON_Q = { spring: '春', summer: '夏', autumn: '秋', fall: '秋', winter: '冬', 春: '春', 夏: '夏', 秋: '秋', 冬: '冬' }[Q.get('season') || ''] || null;
function twNow() { const d = new Date(Date.now() + 8 * 3600e3); return { h: FORCE_H ?? d.getUTCHours(), m: FORCE_H === null ? d.getUTCMinutes() : 0, date: d.toISOString().slice(0, 10), season: SEASON_Q || seasonOf(d.getUTCMonth() + 1) }; }
let ENV = { ...twNow() }; ENV.period = periodOf(ENV.h);
const PHASE = phaseOf;

const sun = new THREE.DirectionalLight(0xffffff, 3);
sun.castShadow = true; sun.shadow.mapSize.set(QS.shadow, QS.shadow);
Object.assign(sun.shadow.camera, { left: -200, right: 200, top: 160, bottom: -160, near: 10, far: 900 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
scene.add(sun, sun.target);
const hemi = new THREE.HemisphereLight(0xbfd6ff, 0x3a3226, 0.3); scene.add(hemi);
const env = { sunDir: new THREE.Vector3(0.5, 0.6, 0.4).normalize(), waterRes: QUALITY === 'high' ? 1024 : 512 };

const pmrem = new THREE.PMREMGenerator(renderer);
const hdrCache = {};
function loadSky(name) {
  const url = A + 'hdri/' + name + '.hdr';
  const tex = hdrCache[name] ? null : PACKED ? loadBytes(url).then(buf => {
    const d = new RGBELoader().parse(buf);
    const t = new THREE.DataTexture(d.data, d.width, d.height, THREE.RGBAFormat, d.type);
    t.colorSpace = THREE.LinearSRGBColorSpace; t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.flipY = true; t.needsUpdate = true; return t;
  }) : new RGBELoader().loadAsync(url);
  if (!hdrCache[name]) hdrCache[name] = tex.then(t => { t.mapping = THREE.EquirectangularReflectionMapping; return { bg: t, env: pmrem.fromEquirectangular(t).texture }; });
  return hdrCache[name];
}
let isle;
async function applyTime() {
  const L = slotOf(ENV.h), S = SEASONS[ENV.season];
  const sky = await loadSky(L.sky);
  scene.background = sky.bg; scene.environment = sky.env; scene.backgroundIntensity = L.bgI;
  scene.fog = new THREE.FogExp2(new THREE.Color(L.fog).multiply(new THREE.Color(S.fogMul)), L.fogD * (ENV.season === '冬' ? 1.5 : ENV.season === '春' ? 1.2 : 1) * (TOWER ? 0.35 : 1));
  env.sunDir.set(...L.sun).normalize(); if (ENV.season === '冬') { env.sunDir.y *= 0.75; env.sunDir.normalize(); } if (ENV.season === '夏') { env.sunDir.y *= 1.15; env.sunDir.normalize(); }
  sun.color.set(L.sunC).multiply(new THREE.Color(S.sunMul)); sun.intensity = L.sunI * S.sunK; hemi.intensity = L.hemi; renderer.toneMappingExposure = L.exp;
  if (built) applySeason(scene, M, ENV.season);
  if (weather) weather.set(S.fall, L.night);
  if (isle) isle.water.material.uniforms.sunDirection.value.copy(env.sunDir);
  if (isle) isle.clouds.forEach(c => c.material.color.set(L.night > 0.9 ? 0x6b7790 : L.night > 0.3 ? 0xf3d2bd : 0xf4f2ec));
  // 夜燈
  NIGHT.glow.forEach(m => { if (m.material.emissive) { if (!m.userData.own) { m.userData.screen = m.material === M.screenGlow; m.material = m.material.clone(); m.userData.own = 1; } m.material.emissiveIntensity = m.userData.screen ? 1.2 : 0.03 + L.night * 2.6; } });
  nightK = L.night; lightT = 0;
  M.glass.emissive.set(0xffb066); M.glass.emissiveIntensity = L.night * 0.55;   // 夜裡玻璃屋透出暖光
  $('#clock').innerHTML = clockText();
}
const clockText = () => `<b>${String(ENV.h).padStart(2, '0')}:${String(ENV.m).padStart(2, '0')}</b>台灣時間・${ENV.season}・${ENV.period}`;
let built = false, weather = null;
/* 室內暖光：只用固定幾盞 PointLight，輪流照離鏡頭最近的位置（燈數不變，材質不必重新編譯） */
let nightK = 0, lightT = 0;
const lightPool = Array.from({ length: QS.lights }, () => { const l = new THREE.PointLight(0xffc98a, 0, 20, 2); scene.add(l); return l; });
function updateLights(dt) {
  lightT -= dt; if (lightT > 0) return; lightT = 0.5;
  if (!NIGHT.lights.length) return;
  if (!NIGHT.lights[0].world) NIGHT.lights.forEach(d => { d.parent.updateMatrixWorld(true); d.world = d.at.clone().applyMatrix4(d.parent.matrixWorld); });
  const t = controls.target, ranked = nightK > 0 ? NIGHT.lights.slice().sort((a, b) => a.world.distanceToSquared(t) - b.world.distanceToSquared(t)) : [];
  lightPool.forEach((l, i) => { const d = ranked[i]; if (d) { l.position.copy(d.world); l.distance = d.dist; l.intensity = d.on * nightK; } else l.intensity = 0; });
}
function placeSun() {   // 陰影跟著鏡頭目標走，近處陰影比較清楚
  const t = controls.target; sun.target.position.copy(t); sun.position.copy(t).addScaledVector(env.sunDir, 400);
  const span = Math.min(200, Math.max(40, camera.position.distanceTo(t) * 0.9));
  Object.assign(sun.shadow.camera, { left: -span, right: span, top: span, bottom: -span }); sun.shadow.camera.updateProjectionMatrix();
}

/* ---------- 後製 ---------- */
// 高畫質：場景先用 4 倍多重取樣畫（邊緣不鋸齒），再加 SMAA
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(innerWidth * curPR, innerHeight * curPR, { type: THREE.HalfFloatType, samples: QUALITY === 'high' ? 4 : QUALITY === 'mid' ? 2 : 0 }));
composer.addPass(new RenderPass(scene, camera));
let gtao = null;
if (QS.gtao) { gtao = new GTAOPass(scene, camera, innerWidth, innerHeight); gtao.output = GTAOPass.OUTPUT.Default; gtao.blendIntensity = 0.85; composer.addPass(gtao); }
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth / 2, innerHeight / 2), 0.35, 0.6, 0.9); bloom.enabled = QS.bloom; composer.addPass(bloom);
composer.addPass(new OutputPass());
const smaa = new SMAAPass(innerWidth * renderer.getPixelRatio(), innerHeight * renderer.getPixelRatio()); smaa.enabled = QS.smaa; composer.addPass(smaa);

/* ---------- 建構世界 ---------- */
let people, halls = [], focus = null, officeUI = null;
async function build() {
  status('準備材質'); buildMaterials(); furnMaterials();
  await applyTime();
  if (TOWER) { status('蓋大樓'); const arch = await buildTower(scene); halls = arch.halls; halls.nav = arch.halls.nav; halls.floors = arch.halls.floors; await applyTime(); } else {
  status('蓋島'); isle = buildIsland(scene, env); await applyTime();
  status('蓋建築'); const arch = await buildArchitecture(scene); halls = arch.halls;
  // 佔地，樹不要種在建築或路上
  const fp = halls.map(h => h.p).filter(p => p && p.w).map(p => [p.x - p.w / 2 - 5, p.z - p.d / 2 - 5, p.x + p.w / 2 + 5, p.z + p.d / 2 + 5]);
  fp.push([-112, 21, -78, 39], [-112, -55, -88, -25], [58, -51, 92, -29], [-129, -1, -111, 21]);
  fp.push([-12, -16, 12, 44], [-26, 10, 26, 40], [30, -6, 62, 18], [82, 26, 134, 50], [116, -46, 140, -24]);
  const onRoad = (x, z) => isle.road.some(([x1, z1, x2, z2]) => { const L = Math.hypot(x2 - x1, z2 - z1), t = Math.max(0, Math.min(1, ((x - x1) * (x2 - x1) + (z - z1) * (z2 - z1)) / (L * L))); return Math.hypot(x - (x1 + t * (x2 - x1)), z - (z1 + t * (z2 - z1))) < 7; });
  const blocked = (x, z) => fp.some(([a, b, c, d]) => x > a && x < c && z > b && z < d) || onRoad(x, z) || !inPoly(x, z, P1) || (inPoly(x, z, P3) && z > -24 && z < -14) || Math.abs(z + 20) < 4 && inPoly(x, z, P3);
  const nearEdge = (x, z, poly) => inPoly(x, z, poly) && (!inPoly(x + 9, z, poly) || !inPoly(x - 9, z, poly) || !inPoly(x, z + 9, poly) || !inPoly(x, z - 9, poly));
  status('種樹');
  const pines = scatter(Math.round((QUALITY === 'high' ? 110 : 80) * QS.trees), [-190, -130, 185, 95], (x, z) => blocked(x, z) || (inPoly(x, z, P2) && !nearEdge(x, z, P2) && Math.random() < 0.55), 7, 7);
  const big = scatter(34, [-190, -130, 185, 95], (x, z) => blocked(x, z) || inPoly(x, z, P3), 13, 12);
  const shrubs = scatter(Math.round(420 * QS.trees), [-190, -130, 185, 95], blocked, 23, 2.6);
  const rocks = []; P1.forEach(([x, z], i) => { const [x2, z2] = P1[(i + 1) % P1.length]; for (let t = 0; t < 1; t += 0.12) rocks.push([x + (x2 - x) * t, -1, z + (z2 - z) * t, 1 + Math.random(), Math.random() * 6]); });
  await Promise.all([
    instanceModel(scene, 'island_tree_01', big.slice(0, 10), { height: 11 }),
    instanceModel(scene, 'island_tree_02', big.slice(10, QUALITY === 'high' ? 26 : 18), { height: 9 }),
    instanceModel(scene, 'shrub_02', shrubs.filter((_, i) => i % 3 === 0), { height: 1.4, shadow: false }),
    instanceModel(scene, 'shrub_04', shrubs.filter((_, i) => i % 3 === 1), { height: 1.0, shadow: false }),
    instanceModel(scene, 'rock_moss_set_01', shrubs.filter((_, i) => i % 3 === 2).slice(0, 30), { height: 1.2 }),
    instanceModel(scene, 'boulder_01', rocks, { height: 9 }),
    instanceModel(scene, 'boulder_01', [[-100, LV.l2, 28, 0.25], [-90, LV.l2, 33, 0.18], [-104, LV.l2, -44, 0.22], [72, LV.l2, -38, 0.25], [80, LV.l2, -44, 0.16], [-122, LV.l2, 12, 0.2]], { height: 9 }),
  ]);
  plantNiwaki(scene, pines, 8);   // 原本四分之一用 pine_a 模型，但那棵樹葉被抽稀後看起來像枯樹，全部改成造型松
  plantNiwaki(scene, scatter(60, [-150, -100, 150, 60], (x, z) => blocked(x, z) || !(inPoly(x, z, P2) && !inPoly(x, z, P3)), 41, 6), 5.5);
  plantNiwaki(scene, scatter(45, [-140, -102, 150, -14], (x, z) => blocked(x, z) || !inPoly(x, z, P3), 59, 5), 5);
  status('點燈籠');
  await lanterns(scene, [[-150, LV.l1, 100], [-130, LV.l1, 98], [-110, LV.l1, 95], [-88, LV.l1 + 3, 84], [-74, LV.l2, 66], [-50, LV.l2, 46], [-26, LV.l2, 44], [8, LV.l2, 44], [-8, LV.l2, 44], [24, LV.l2, 44], [-8, LV.l3, -17], [8, LV.l3, -17], [40, LV.l2, 18], [60, LV.l2, 18]]);
  for (const [x, z] of [[-60, -18], [-30, -18], [30, -18], [60, -18], [90, -18], [120, -18]]) place(scene, 'street_lamp_02', { pos: [x, LV.l3, z], height: 4.2 });
  }
  status('擺家具'); await flushPlacements(scene); flushBooks(scene);
  // 不會動、不會被藏起來的方塊依材質合併，繪製次數少一個數量級
  const keep = [...NIGHT.glow]; scene.traverse(o => { if (o.userData.keep) keep.push(o); }); halls.forEach(h => { const p = h.p || {}; keep.push(p.roof, p.ceil, h.skin, h.extraRoof && h.extraRoof.group, h.extraRoof && h.extraRoof.roof, h.extraRoof && h.extraRoof.ceil); (p.sides || []).forEach(s => keep.push(s.m, s.trim)); (h.extraRoof && h.extraRoof.sides || []).forEach(s => keep.push(s.m, s.trim)); });
  mergeStatic(scene, keep.filter(Boolean));
  settle(scene);   // 家具落地：貼齊桌面和地板
  // 海面倒影要把整個場景再畫一次：室內家具、書、螢幕在倒影裡看不到，畫倒影時先藏起來；畫質中低時隔幾幀才更新一次
  if (!Q.has('rawwater') && isle) { const hide = new Set(); PLACED.forEach(r => r.ims.forEach(im => hide.add(im))); scene.traverse(o => { if (o.name === 'books' || o.userData.screen) hide.add(o); });
    const w = isle.water, orig = w.onBeforeRender, every = QUALITY === 'high' ? 1 : QUALITY === 'mid' ? 2 : 4; let k = 0;
    const lp = new THREE.Vector3(), lq = new THREE.Quaternion();
    w.onBeforeRender = function (...a) { const cam = a[2]; const still = cam && lp.distanceToSquared(cam.position) < 1e-6 && Math.abs(lq.dot(cam.quaternion)) > 0.999999; if (still && k++ % every) return; if (cam) { lp.copy(cam.position); lq.copy(cam.quaternion); } const vis = []; hide.forEach(o => { vis.push(o.visible); o.visible = false; }); orig.apply(this, a); let i = 0; hide.forEach(o => { o.visible = vis[i++]; }); }; }
  weather = new Weather(scene); built = true;
  await applyTime();

  status('叫大家來上班');
  if (TOWER) buildNavTower(halls); else buildNav(halls);
  people = new People(scene, halls, ROSTER, TALK, $('#labels'));
  await people.init(ENV);
  buildDock();
  if (TOWER) {
    document.body.classList.add('office');
    const depts = Object.fromEntries(Object.entries(DEPT).map(([k, v]) => [k, { n: v.n, c: v.c }]));
    const hallName = p => { const h = halls.find(x => x.id === (p.where === 'work' ? p.home : p.where)); return h ? h.name : ''; };
    const api = {
      roster: ROSTER, depts,
      people: () => people.list.map(p => { const lv = people.live[p.r.id] || {};
        const st = ['working', 'waiting', 'done', 'error'].includes(lv.status) ? lv.status : (p.where === 'work' ? 'working' : 'done');
        return { id: p.r.id, where: p.away ? '' : hallName(p) || '大樓', doing: p.mind.doing, mood: p.mind.mood, needs: p.mind.need, thought: p.mind.thought,
          diary: (diaryLoad(ENV.date)[p.r.id] || p.log).slice(-40), live: { status: st, message: lv.message || '' } }; }),
      clock: () => ({ text: `${String(ENV.h).padStart(2, '0')}:${String(ENV.m).padStart(2, '0')}`, period: ENV.period, season: ENV.season }),
      onSelect: id => { const p = people.list.find(x => x.r.id === id); if (p && !p.away) { enterHall(hallOf(p)); follow = p; const t = p.o.position.clone(); flyTo(t.clone().add(new THREE.Vector3(4, 3.2, 5)), t.clone().setY(t.y + 1), 1.2); } },
      onClose: () => { follow = null; },
      onDept: d => { const hid = DEPT[d] && DEPT[d].hall; if (hid) go(hid); },
    };
    officeUI = mountUI($('#ui'), api); setInterval(() => officeUI.update(), 1000);
  }
  if (location.hash.length > 1) go(location.hash.slice(1));
  // 自動檢查用：從 (x,y,z) 往下找最近的表面（略過同名家具本身）
  window.__gap = (x, y, z, name) => { const rc = new THREE.Raycaster(new THREE.Vector3(x, y, z), new THREE.Vector3(0, -1, 0), 0, 6); const h = rc.intersectObjects(scene.children, true).find(i => i.object.name !== name && i.object.visible && !(i.object.material && i.object.material.transparent)); return h ? h.distance - 0.03 : 9; };
  $('#load').classList.add('done');
  window.__world = { follow: () => follow && follow.r.id, focus: () => focus && focus.id, placed: PLACED, scene, camera, controls, people, halls, go, renderer, step: (n = 1, fixed = 0.1) => { for (let i = 0; i < n; i++) { clock.getDelta(); stepDt = fixed; frame(); } stepDt = 0; } };
}

/* ---------- 鏡頭飛行、點館、跟隨 ---------- */
let fly = null, follow = null;
function flyTo(pos, target, dur = 1.6) {
  fly = { t: 0, dur, p0: camera.position.clone(), t0: controls.target.clone(), p1: new THREE.Vector3(...pos), t1: new THREE.Vector3(...target) };
}
const OVERVIEW = TOWER ? { get pos() { return innerWidth / innerHeight < 1 ? [-104, 56, 160] : [-60, 32, 92]; }, get target() { return innerWidth / innerHeight < 1 ? [0, 9, 0] : [0, 9, 0]; } } : { pos: [-125, 115, 185], target: [-5, 12, -25] };
function setRoofs(hideFor) {
  halls.forEach(h => {
    const show = !hideFor || h.p !== hideFor.p;
    if (h.p && h.p.roof) h.p.roof.visible = show;
    if (h.p && h.p.ceil) h.p.ceil.visible = show;
    if (h.extraRoof) { h.extraRoof.group.visible = show; }
    if (h.skin) h.skin.visible = show;
    // 聚焦時把朝鏡頭那一面牆拿掉，像剖面模型
    if (h.p && h.p.sides) h.p.sides.forEach(s => {
      let v = true;
      if (!show && s.slats) v = false; else if (!show && h.view) { const dx = h.view[0] - h.p.x, dz = h.view[2] - h.p.z; v = !(s.ox * dx + s.oz * dz > 0); }
      s.m.visible = v; if (s.trim) s.trim.visible = v;
    });
  });
}
function go(id, instant = false) {
  follow = null; closeCard();
  const h = halls.find(x => x.id === id);
  if (!h) { focus = null; setRoofs(null); flyTo(OVERVIEW.pos, OVERVIEW.target, instant ? 0.01 : 1.6); $('#crumb').textContent = ''; document.body.classList.remove('focus', 'drift'); history.replaceState(null, '', location.pathname + location.search); markDock(); return; }
  focus = h; setRoofs(h); flyTo(h.view, h.center, instant ? 0.01 : 1.6); document.body.classList.toggle('drift', h.id === 'drift');
  $('#crumb').textContent = `${h.name}・${h.sub}`; document.body.classList.add('focus');
  history.replaceState(null, '', '#' + id); markDock();
}
/* 一個人現在所在的館；大樓裡同一欄的館 x/z 一樣，要看樓層高度 */
function hallOf(p) { return halls.find(x => x.id === (p.where === 'work' ? p.home : p.where)) || hallAt(p.o.position); }
function hallAt(pt) {
  return halls.filter(h => h.p && h.p.w).find(h => Math.abs(pt.x - h.p.x) < h.p.w / 2 + 4 && Math.abs(pt.z - h.p.z) < h.p.d / 2 + 4
    && (h.p.floorY == null || (pt.y > h.p.floorY - 0.8 && pt.y < h.p.floorY + (halls.floors && halls.floors.length > 1 ? halls.floors[1] - halls.floors[0] : 5.6) - 0.8)));
}
/* 只換聚焦的館（拿掉天花板、更新麵包屑），鏡頭不飛 */
function enterHall(h) {
  if (!h || h === focus) return;
  focus = h; setRoofs(h); document.body.classList.toggle('drift', h.id === 'drift'); document.body.classList.add('focus');
  $('#crumb').textContent = `${h.name}・${h.sub}`; history.replaceState(null, '', '#' + h.id); markDock();
}
/* 漂價廳裡打開完整的操盤室（同一份資料，trading-room.html） */
function openTrading() { const o = $('#trading'); if (!o) return; const f = o.querySelector('iframe'); if (!f.src) f.src = 'trading-room.html'; o.classList.add('on'); }
{ const o = $('#trading'); if (o) o.querySelector('.x').onclick = () => o.classList.remove('on'); const b = $('#openTR'); if (b) b.onclick = openTrading; }
function buildDock() {
  $('#dock').innerHTML = `<button data-id="">全島</button>` + halls.map(h => `<button data-id="${h.id}" style="${h.dept ? `--c:${DEPT[h.dept].c}` : ''}">${h.name}</button>`).join('');
  $('#dock').querySelectorAll('button').forEach(b => b.onclick = () => go(b.dataset.id));
  markDock();
}
function markDock() { $('#dock').querySelectorAll('button').forEach(b => b.classList.toggle('cur', (focus ? focus.id : '') === b.dataset.id)); }

const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
let downAt = null;
renderer.domElement.addEventListener('pointerdown', e => { downAt = [e.clientX, e.clientY]; });
renderer.domElement.addEventListener('pointerup', e => {
  if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 6) return;
  ndc.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera);
  const p = people && people.pick(ray);
  if (p) { if (TOWER) enterHall(hallOf(p)); follow = p; if (officeUI) officeUI.select(p.r.id); else openCard(p); return; }
  // 大樓裡已經在某一層：先看射線打到這一層地板的哪裡（上一層的屋簷、欄杆擋在前面也不會跳到別層）
  if (TOWER && focus && focus.p && focus.p.floorY != null) {
    const fp = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -focus.p.floorY), new THREE.Vector3());
    if (fp && Math.abs(fp.x - focus.p.x) < focus.p.w / 2 && Math.abs(fp.z - focus.p.z) < focus.p.d / 2) {
      follow = null; const to = fp.setY(controls.target.y), d = to.clone().sub(controls.target);
      flyTo(camera.position.clone().add(d).toArray(), to.toArray(), 0.9); return;
    }
  }
  const hit = ray.intersectObjects(scene.children, true).find(x => x.object.visible);
  if (!hit) return;
  if (hit.object.userData.open === 'trading' && focus && focus.id === 'drift') { openTrading(); return; }
  const pt = hit.point;
  const h = hallAt(pt);
  if (h && h !== focus && !(TOWER && focus)) go(h.id);
  else if (focus) {   // 在部門裡：點地板＝走過去，可以在整棟裡自由逛（大樓裡走到別間就順便換聚焦，不重新飛）
    if (TOWER && !h) return;   // 點到大樓外面（天空、地面）不要飛走
    follow = null; const other = h && h !== focus; if (other) enterHall(h);
    const to = pt.clone().setY(other && h.center ? h.center[1] : controls.target.y), H = h || focus;
    if (H.p && H.p.w) { to.x = Math.max(H.p.x - H.p.w / 2 + 1, Math.min(H.p.x + H.p.w / 2 - 1, to.x)); to.z = Math.max(H.p.z - H.p.d / 2 + 1, Math.min(H.p.z + H.p.d / 2 - 1, to.z)); }   // 不要走出牆外
    const d = to.clone().sub(controls.target);
    flyTo(camera.position.clone().add(d).toArray(), to.toArray(), 0.9);
  }
});
addEventListener('keydown', e => { if (e.key === 'Escape' && !e.defaultPrevented) { if ($('#card').classList.contains('on')) closeCard(); else go(null); } });
const keys = {}; addEventListener('keydown', e => keys[e.key.toLowerCase()] = true); addEventListener('keyup', e => keys[e.key.toLowerCase()] = false);
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });   // 切到別的視窗時放開，鏡頭才不會一直滑

/* ---------- 人物卡 ---------- */
function openCard(p) {
  const r = p.r, d = p.d; const sup = ROSTER.find(x => x.id === r.sup);
  const lines = []; Object.values(TALK.meetings || {}).forEach(m => (m.items || []).forEach(([w, t]) => { if (w === r.id) lines.push(t); }));
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const lv = people.live[r.id] || {};
  const hall = halls.find(h => h.id === (p.where === 'work' ? p.home : p.where));
  const where = p.away ? '已經下班回家' : `${hall ? hall.name : '島上'}${p.target ? '（走動中）' : p.talking ? '（聊天中）' : ''}`;
  const mind = p.mind, [moodN, moodE] = mind.mood, nd = mind.need;
  const today = (diaryLoad(ENV.date)[r.id] || p.log).slice(-40).reverse();
  const log = today.map(e => `<li class="${e.kind === 'think' ? 'th' : ''}"><time>${e.t}</time>${e.kind === 'think' ? '想：' : ''}${esc(e.text)}${e.mood ? `<small>心情：${esc(e.mood)}</small>` : ''}</li>`).join('');
  const jr = []; (lv.journal || []).slice().reverse().forEach(l => { let m;
    if ((m = l.match(/^## (\d{4}-\d{2}-\d{2})/))) jr.push(`<li class="day">${m[1]}</li>`);
    else if ((m = l.match(/^- (\d{2}:\d{2})｜(.*)$/))) { const [what, mood, next] = m[2].split('｜'); jr.push(`<li><time>${m[1]}</time>${esc(what)}${mood ? `<small>心情：${esc(mood)}${next ? '　下一步：' + esc(next) : ''}</small>` : ''}</li>`); }
    else if ((m = l.match(/^### (.*)$/))) jr.push(`<li>決策｜${esc(m[1])}</li>`); });
  const keepScroll = $('#card').classList.contains('on') && follow === p ? $('#card').scrollTop : 0;
  $('#card').style.setProperty('--c', d.c);
  $('#cardBody').innerHTML = `<div class="hd"><img src="estate/p/${r.id}.jpg" alt=""><div><h3>${esc(r.name)}</h3><div class="post">${d.n}・${esc(r.post)}${r.lead ? '・主管' : ''}</div><div class="post">${sup ? '向 ' + esc(sup.name) + ' 回報' : ''}</div></div></div>
    <div class="where">現在在：${where}・${esc(p.away ? '下班' : mind.doing)}　${moodE} ${moodN}</div>
    ${mind.thought ? `<div class="think">${esc(mind.thought)}</div>` : ''}
    <div class="need"><b>體力</b><span style="--v:${Math.round(nd.energy * 100)}%"></span><b>專注</b><span style="--v:${Math.round(nd.focus * 100)}%"></span><b>想聊天</b><span style="--v:${Math.round(nd.social * 100)}%"></span><b>餓</b><span style="--v:${Math.round(nd.hunger * 100)}%"></span></div>
    <div class="msg">${esc(lv.message || lines[0] || '在座位上忙。')}</div>
    ${(r.skills || []).length ? `<span class="lbl">專業</span><div class="chips">${r.skills.map(x => `<span>${esc(x)}</span>`).join('')}</div>` : ''}
    ${(r.tools || []).length ? `<span class="lbl">技能與工具</span><div class="chips">${r.tools.map(x => `<span class="t">${esc(x)}</span>`).join('')}</div>` : ''}
    <span class="lbl">今日日記（自己寫的，存在這台裝置）</span>${log ? `<ol>${log}</ol>` : '<div class="where">還沒有紀錄</div>'}
    <span class="lbl">工作日記</span>${jr.length ? `<ol>${jr.slice(0, 30).join('')}</ol>` : `<div class="where">${location.protocol.startsWith('http') && !PACKED ? '這個月還沒有日記' : '用 npm run serve 開啟時，這裡會顯示 memory/journals 的工作日記與決策'}</div>`}
    <div class="tip">鏡頭會跟著他走；按 Esc 或「全島」離開。</div>`;
  $('#card').classList.add('on'); $('#card').scrollTop = keepScroll;
}
function closeCard() { $('#card').classList.remove('on'); follow = null; }
/* 行員動態：33 人的所在、在做什麼、心情、想法；點一列就跟著他並打開日記 */
let rosterF = 'all', rosterT = 0;
function renderRoster() {
  if (!people || !$('#roster').classList.contains('on')) return;
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const F = $('#roster .flt');
  if (!F.children.length) { F.innerHTML = [['all', '全部'], ...Object.entries(DEPT).map(([k, d]) => [k, d.n])].map(([k, n]) => `<button data-k="${k}">${n}</button>`).join('');
    F.onclick = e => { const b = e.target.closest('button'); if (b) { rosterF = b.dataset.k; renderRoster(); } }; }
  F.querySelectorAll('button').forEach(b => b.classList.toggle('cur', b.dataset.k === rosterF));
  const list = people.list.filter(p => rosterF === 'all' || p.r.dept === rosterF).sort((a, b) => (a.away - b.away) || a.r.dept.localeCompare(b.r.dept));
  $('#roster .list').innerHTML = list.map(p => { const h = halls.find(x => x.id === (p.where === 'work' ? p.home : p.where)), m = p.mind;
    return `<div class="r${p.away ? ' away' : ''}" data-id="${p.r.id}" style="--c:${p.d.c}"><i></i><b>${esc(p.r.name)}</b><em>${p.away ? '下班了' : (h ? h.name : '') + '・' + esc(m.doing)} ${m.mood[1]}</em>${m.thought && !p.away ? `<small>💭 ${esc(m.thought)}</small>` : ''}</div>`; }).join('');
}
$('#roster').addEventListener('click', e => { const row = e.target.closest('.r'); if (!row) return; const p = people.list.find(x => x.r.id === row.dataset.id); if (!p) return;
  if (!p.away) { follow = p; const t = p.o.position.clone(); flyTo(t.clone().add(new THREE.Vector3(5, 5, 7)), t.clone().setY(t.y + 1), 1.2); } openCard(p); });
$('#rosterBtn').onclick = () => { $('#roster').classList.toggle('on'); renderRoster(); };
$('#card .x').onclick = closeCard;

/* ---------- 看板即時資料（npm run serve 才有） ---------- */
async function loadLive() {
  if (!/^https?:/.test(location.protocol) || !people) return;
  try {
    const r = await fetch('/data.json', { cache: 'no-store' }); if (!r.ok) return; const data = await r.json();
    (data.roles || []).forEach(x => { if (x && x.id) people.live[x.id] = { status: x.state && x.state.status, message: x.state && x.state.message, journal: Array.isArray(x.journal) ? x.journal : [] }; });
  } catch (e) { /* 沒有資料就照時間表 */ }
}

/* ---------- 聲音：第一次點擊或按鍵後開始 ---------- */
const sound = new Sound();
if (!SHOT) { const go1 = () => { sound.start(); removeEventListener('pointerdown', go1); removeEventListener('keydown', go1); }; addEventListener('pointerdown', go1); addEventListener('keydown', go1); }

/* ---------- 主迴圈 ---------- */
const clock = new THREE.Clock(); let stepT = 0, errandT = 8, minuteT = 0, stepDt = 0;
function frame() {
  const dt = stepDt || Math.min(clock.getDelta(), 0.1);
  if (fly) {
    fly.t += dt / fly.dur; const k = fly.t >= 1 ? 1 : 1 - Math.pow(1 - fly.t, 3);
    camera.position.lerpVectors(fly.p0, fly.p1, k); controls.target.lerpVectors(fly.t0, fly.t1, k); if (fly.t >= 1) fly = null;
  } else if (follow) {
    if (TOWER) enterHall(hallOf(follow));   // 他走到別層，天花板跟著換
    const t = follow.o.position.clone(); t.y += 1.2; const d = t.clone().sub(controls.target); controls.target.add(d.multiplyScalar(Math.min(1, dt * 3))); camera.position.add(d);
  }
  // WASD 平移
  const mv = new THREE.Vector3(); const fwd = new THREE.Vector3().subVectors(controls.target, camera.position).setY(0).normalize(), right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0));
  if (keys.w || keys.arrowup) mv.add(fwd); if (keys.s || keys.arrowdown) mv.sub(fwd); if (keys.d || keys.arrowright) mv.add(right); if (keys.a || keys.arrowleft) mv.sub(right);
  if (mv.lengthSq()) { mv.normalize().multiplyScalar(dt * Math.max(8, camera.position.distanceTo(controls.target) * 0.8)); camera.position.add(mv); controls.target.add(mv); fly = null; }
  controls.update();
  if (isle) { isle.water.material.uniforms.time.value += dt * 0.4; isle.clouds.forEach((c, i) => { c.material.map.offset.x += dt * 0.0012 * (i + 1); }); }
  placeSun(); updateLights(dt);
  // 陰影：鏡頭動了才重算，否則每秒 12 次就夠（人走路的影子）
  shadowT -= dt; const moved = !camera.position.equals(lastCam) || !controls.target.equals(lastTgt);
  if (moved || shadowT <= 0) { renderer.shadowMap.needsUpdate = true; shadowT = 1 / 12; lastCam.copy(camera.position); lastTgt.copy(controls.target); }
  if (people) {
    people.update(dt, camera, innerWidth, innerHeight, focus);
    errandT -= dt; if (errandT <= 0) { people.errand(); errandT = 14 + Math.random() * 16; }
    rosterT -= dt; if (rosterT <= 0) { rosterT = 2; renderRoster(); if (follow && $('#card').classList.contains('on') && Math.random() < 0.3) openCard(follow); }
  }
  minuteT -= dt; if (minuteT <= 0) { minuteT = 60; const n = twNow(); const per = periodOf(n.h); const changed = per !== ENV.period || slotOf(n.h) !== slotOf(ENV.h) || n.season !== ENV.season; const rp = per !== ENV.period; ENV = { ...n, period: per }; if (changed) { applyTime(); if (rp && people) people.replan(ENV); } else $('#clock').innerHTML = clockText(); }
  sound.update(dt, camera.position, ENV, PHASE(ENV.h), focus);
  ANIM.forEach(f => f(dt)); if (weather) weather.update(dt, controls.target, clock.elapsedTime + (stepT += dt));
  composer.render();
  if (!SHOT) { adapt(dt); requestAnimationFrame(frame); }
}
/* 掉幀時自動降低解析度，順了再慢慢調回來 */
let fpsAcc = 0, fpsN = 0, fpsT = 0, slow = 0, fast = 0;
function adapt(dt) {
  if (!people || document.hidden) return;
  fpsAcc += dt; fpsN++; fpsT += dt; if (fpsT < 2) return;
  const fps = fpsN / fpsAcc; fpsAcc = fpsN = fpsT = 0;
  if (fps < 28) { slow++; fast = 0; } else if (fps > 52) { fast++; slow = 0; } else { slow = fast = 0; }
  // 掉幀時先關最貴的效果（環境遮蔽、光暈），最後才降解析度，而且不低於這個畫質的下限（不再糊成一片）
  if (slow >= 1 && gtao && gtao.enabled) { gtao.enabled = false; slow = 0; }
  else if (slow >= 2 && bloom.enabled) { bloom.enabled = false; slow = 0; }
  else if (slow >= 2 && curPR > minPR) { curPR = Math.max(minPR, curPR - 0.25); resizeAll(); slow = 0; }
  else if (fast >= 3 && curPR < basePR) { curPR = Math.min(basePR, curPR + 0.25); resizeAll(); fast = 0; }
}
function resizeAll() {
  renderer.setPixelRatio(curPR); renderer.setSize(innerWidth, innerHeight); composer.setPixelRatio(curPR); composer.setSize(innerWidth, innerHeight);
  if (gtao) gtao.setSize(innerWidth, innerHeight);
}
const lastCam = new THREE.Vector3(), lastTgt = new THREE.Vector3(); let shadowT = 0;
/* 畫質切換按鈕 */
{ const b = $('#quality'); if (b) { const N = { low: '低', mid: '中', high: '高' }; b.textContent = '畫質：' + N[QUALITY];
  b.onclick = () => { const nx = { low: 'mid', mid: 'high', high: 'low' }[QUALITY]; try { localStorage.setItem('wm-quality', nx); } catch (e) {} const u = new URL(location.href); u.searchParams.set('q', nx); location.href = u.toString(); }; } }
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); resizeAll(); });
build().catch(e => { console.error(e); status('載入失敗：' + e.message); });
loadLive(); setInterval(loadLive, 15000);
if (!SHOT) requestAnimationFrame(frame);
