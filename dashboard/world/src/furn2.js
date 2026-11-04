/* 自製家具（第二批）：床組、衣櫃、大茶几、專業健身器材、泳池水面、全息霧圖桌
 * 都用簡單幾何拼，蓋完由 mergeStatic() 依材質合併；會動的（全息、水面）標 userData.keep。
 */
import * as THREE from 'three';
import { M, box } from './kit.js';
import { F } from './furn.js';
import { NIGHT } from './architecture.js';
import { screenMat, ANIM } from './screens.js';

export const K = {};
function mats() {
  if (K.ok) return; K.ok = 1;
  const S = (color, rough = 0.8, metal = 0) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
  Object.assign(K, {
    duvet: S(0xf1ece2, 1), sheet: S(0xe6dfd2, 1), throwA: S(0x2e3b55, 0.95), throwB: S(0x6b3b2e, 0.95), throwC: S(0x3d4a35, 0.95),
    boucle: S(0xd9d0c1, 1), velvet: S(0x2b2a3a, 0.75), headboard: S(0x6a5847, 0.9),
    rubber: S(0x18191b, 0.95), rubberGrey: S(0x2a2c30, 0.9), steel: S(0x9aa0a6, 0.3, 1), chrome: S(0xd8dde2, 0.12, 1),
    matte: S(0x1d1f23, 0.5, 0.6), plate: S(0x111214, 0.7, 0.3), plateRed: S(0x8a1f22, 0.6, 0.2), cushion: S(0x26282c, 0.7),
    travertine: S(0xcdbfa6, 0.75), oakFloor: S(0x8a6a4a, 0.6), towel: S(0xf4f1ea, 1), padBlue: S(0x2f4f6f, 0.9),
    lacquer: S(0x151313, 0.25, 0.1), mesh: S(0x0a0a0a, 0.6),
  });
}
const g0 = (parent, x, y, z, r = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = r; parent.add(g); return g; };
export function cyl(rt, rb, h, mat, x, y, z, parent, { rx = 0, rz = 0, seg = 20 } = {}) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
}
/* 軟墊：圓角方塊（枕頭、床墊、坐墊），用球體壓扁拼成，不是硬邦邦的方塊 */
function soft(w, h, d, mat, x, y, z, parent, round = 0.5) {
  const geo = new THREE.BoxGeometry(w, h, d, 6, 3, 6), p = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i);
    const nx = v.x / (w / 2), ny = v.y / (h / 2), nz = v.z / (d / 2);
    const k = 1 - round * 0.35 * (Math.max(0, Math.abs(nx) * Math.abs(nz)) ** 2);
    v.x *= 1 - round * 0.06 * ny * ny; v.z *= 1 - round * 0.06 * ny * ny; v.y *= k * (1 - round * 0.25 * (nx * nx * nz * nz));
    p.setXYZ(i, v.x, v.y, v.z); }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
}

/* ---------- 臥室 ---------- */
/* 床：胡桃木床架＋懸浮底座、繃布高床頭（直條車縫）、床墊、羽絨被、床尾毯、四個枕頭、床尾凳。床頭朝 -z */
export function bed(parent, x, y, z, r = 0, { w = 2.0, l = 2.15, throwMat = null } = {}) {
  mats(); const g = g0(parent, x, y, z, r), T = throwMat || K.throwA;
  box(w - 0.3, 0.16, l - 0.3, K.lacquer, 0, 0.08, 0, g);                      // 內縮底座（看起來浮在地上）
  box(w + 0.1, 0.18, l + 0.05, F.walnut, 0, 0.25, 0, g);                       // 床框
  // 床頭：整片胡桃木背板＋繃布直條
  box(w + 1.6, 1.25, 0.08, F.walnut, 0, 0.62 + 0.4, -l / 2 - 0.08, g);
  const nS = Math.round((w + 0.3) / 0.22);
  for (let i = 0; i < nS; i++) soft(0.2, 0.95, 0.12, K.headboard, -((w + 0.3) / 2) + 0.11 + i * ((w + 0.3) / nS), 1.0, -l / 2 - 0.0, g, 0.6);
  soft(w, 0.26, l - 0.08, K.sheet, 0, 0.47, 0.02, g, 0.4);                     // 床墊
  soft(w + 0.08, 0.1, l * 0.68, K.duvet, 0, 0.62, l * 0.15, g, 0.9);           // 羽絨被
  soft(w + 0.12, 0.05, 0.55, T, 0, 0.69, l / 2 - 0.42, g, 0.9);                // 床尾毯
  for (const s of [-1, 1]) { soft(w * 0.42, 0.18, 0.5, K.duvet, s * w * 0.23, 0.72, -l / 2 + 0.36, g, 1); soft(w * 0.36, 0.15, 0.4, T, s * w * 0.21, 0.8, -l / 2 + 0.6, g, 1); }
  // 床尾凳
  box(w * 0.7, 0.08, 0.42, F.walnut, 0, 0.42, l / 2 + 0.4, g); soft(w * 0.68, 0.1, 0.4, K.boucle, 0, 0.5, l / 2 + 0.4, g, 0.8);
  for (const s of [-1, 1]) box(0.05, 0.4, 0.38, M.bronze, s * w * 0.33, 0.2, l / 2 + 0.4, g);
  return g;
}
/* 床頭櫃（懸浮式）＋桌燈 */
export function nightstand(parent, x, y, z, r = 0) {
  mats(); const g = g0(parent, x, y, z, r);
  box(0.6, 0.42, 0.45, F.walnut, 0, 0.36, 0, g); box(0.5, 0.012, 0.02, M.bronze, 0, 0.42, 0.23, g);
  box(0.06, 0.15, 0.06, M.bronze, 0, 0.64, 0, g);
  cyl(0.06, 0.08, 0.06, K.travertine, 0, 0.6, 0, g);
  const sh = cyl(0.17, 0.2, 0.22, M.paper, 0, 0.82, 0, g, { seg: 24 }); NIGHT.glow.push(sh);
  return g;
}
/* 衣櫃：整面胡桃木，門縫＋黃銅長把手 */
export function wardrobe(parent, x, y, z, r = 0, { w = 2.4, h = 2.6, d = 0.62 } = {}) {
  mats(); const g = g0(parent, x, y, z, r), n = Math.max(2, Math.round(w / 0.6));
  box(w, h, d, F.walnut, 0, h / 2, 0, g);
  for (let i = 1; i < n; i++) box(0.012, h - 0.1, 0.01, K.lacquer, -w / 2 + i * w / n, h / 2, d / 2 + 0.002, g);
  for (let i = 0; i < n; i++) box(0.025, 0.7, 0.03, M.bronze, -w / 2 + (i + (i % 2 ? 0.12 : 0.88)) * w / n, h * 0.52, d / 2 + 0.02, g);
  box(w + 0.04, 0.06, d + 0.04, K.lacquer, 0, 0.03, 0, g);
  return g;
}

/* ---------- 客廳 ---------- */
/* 大茶几：洞石檯面 3.4×1.5，黃銅框，兩個厚實的方墩腳；上面擺書、托盤、花 */
export function bigCoffeeTable(parent, x, y, z, r = 0, { w = 3.4, d = 1.5 } = {}) {
  mats(); const g = g0(parent, x, y, z, r);
  box(w, 0.09, d, K.travertine, 0, 0.4, 0, g); box(w + 0.03, 0.02, d + 0.03, M.bronze, 0, 0.35, 0, g);
  for (const s of [-1, 1]) box(0.7, 0.34, d - 0.3, K.travertine, s * (w / 2 - 0.55), 0.17, 0, g);
  box(w - 1.8, 0.03, d - 0.4, F.walnut, 0, 0.12, 0, g);    // 下層木板放雜誌
  box(0.5, 0.06, 0.36, F.green, -0.7, 0.475, 0.1, g); box(0.46, 0.05, 0.33, F.leather, -0.7, 0.53, 0.1, g);  // 兩本畫冊
  box(0.7, 0.025, 0.4, M.bronze, 0.6, 0.457, -0.1, g);   // 黃銅托盤
  return g;
}
/* 線性壁爐：黑大理石牆面嵌一條火焰（夜裡更亮） */
export function fireplace(parent, x, y, z, r = 0, { w = 4 } = {}) {
  mats(); const g = g0(parent, x, y, z, r);
  box(w + 1.2, 1.4, 0.5, M.marble, 0, 0.7, 0, g);
  box(w, 0.42, 0.06, K.mesh, 0, 0.62, 0.23, g);
  const fire = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.2, 0.32), screenMat('fire', (c, W, H) => {
    const gr = c.createLinearGradient(0, H, 0, 0); gr.addColorStop(0, '#fff2c0'); gr.addColorStop(0.3, '#ffb347'); gr.addColorStop(0.7, '#d2541f'); gr.addColorStop(1, 'rgba(40,10,0,0)');
    c.fillStyle = '#100604'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 70; i++) { const fx = (i / 70) * W, fh = H * (0.45 + 0.5 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6))); c.fillStyle = gr; c.beginPath(); c.moveTo(fx - 12, H); c.quadraticCurveTo(fx, H - fh * 1.2, fx + 12, H); c.fill(); }
  }, 1024, 96));
  fire.position.set(0, 0.6, 0.27); fire.userData.screen = 1; g.add(fire);
  let t = 0; ANIM.push(dt => { t += dt; const map = fire.material.map; if (map) { map.offset.x = Math.sin(t * 2.3) * 0.01; fire.scale.y = 1 + Math.sin(t * 7.1) * 0.06 + Math.sin(t * 13) * 0.03; } });
  box(w + 1.3, 0.06, 0.6, M.bronze, 0, 1.43, 0.02, g);
  return g;
}

/* ---------- 健身房（專業） ---------- */
const PAINT_GYM = (c, W, H) => {
  c.fillStyle = '#05070a'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#e2bf72'; c.font = 'bold 30px sans-serif'; c.fillText('萬錨體能室', 20, 44);
  c.fillStyle = '#7fd3c4'; c.font = '22px sans-serif'; c.fillText('心率 128 bpm　配速 5\'40"　距離 3.2 km', 20, 90);
  c.strokeStyle = '#ff5a5f'; c.lineWidth = 4; c.beginPath(); for (let i = 0; i < W - 40; i += 4) c.lineTo(20 + i, 150 + Math.sin(i * 0.08) * 18 + (i % 60 < 6 ? -30 : 0)); c.stroke();
};
/* 跑步機：底座、跑帶、側板、立柱、扶手、觸控螢幕 */
export function treadmill(parent, x, y, z, r = 0, key = 'tm') {
  mats(); const g = g0(parent, x, y, z, r);
  box(0.86, 0.2, 2.0, K.matte, 0, 0.14, 0, g); box(0.56, 0.02, 1.78, K.rubber, 0, 0.255, 0.04, g);
  for (const s of [-1, 1]) { box(0.13, 0.05, 1.9, K.rubberGrey, s * 0.36, 0.26, 0.02, g);
    const up = box(0.07, 1.2, 0.1, K.matte, s * 0.36, 0.78, -0.82, g); up.rotation.x = 0.18;
    box(0.04, 0.04, 0.55, K.chrome, s * 0.36, 1.08, -0.55, g); }
  box(0.8, 0.07, 0.1, K.matte, 0, 1.36, -0.93, g);
  const con = g0(g, 0, 1.38, -0.9, 0); con.rotation.x = -0.5;
  box(0.62, 0.38, 0.05, K.matte, 0, 0.2, 0, con);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.3), screenMat('gym-tm', PAINT_GYM, 512, 280)); s.position.set(0, 0.2, 0.027); s.userData.screen = 1; con.add(s);
  return g;
}
/* 飛輪車 */
export function spinBike(parent, x, y, z, r = 0) {
  mats(); const g = g0(parent, x, y, z, r);
  box(0.5, 0.06, 0.08, K.matte, 0, 0.03, 0.45, g); box(0.5, 0.06, 0.08, K.matte, 0, 0.03, -0.45, g);
  const a = box(0.08, 0.95, 0.08, K.matte, 0, 0.48, 0.18, g); a.rotation.x = -0.25;
  const b = box(0.08, 1.0, 0.08, K.matte, 0, 0.52, -0.25, g); b.rotation.x = 0.3;
  cyl(0.24, 0.24, 0.05, K.chrome, 0, 0.38, -0.42, g, { rz: Math.PI / 2, seg: 28 }); cyl(0.26, 0.26, 0.03, K.plateRed, 0, 0.38, -0.42, g, { rz: Math.PI / 2, seg: 28 });
  soft(0.16, 0.06, 0.26, K.cushion, 0, 1.0, 0.3, g, 1);
  box(0.45, 0.04, 0.04, K.chrome, 0, 1.08, -0.42, g); box(0.04, 0.04, 0.24, K.chrome, -0.2, 1.1, -0.52, g); box(0.04, 0.04, 0.24, K.chrome, 0.2, 1.1, -0.52, g);
  box(0.16, 0.1, 0.03, K.matte, 0, 1.15, -0.38, g);
  return g;
}
/* 划船機 */
export function rower(parent, x, y, z, r = 0) {
  mats(); const g = g0(parent, x, y, z, r);
  box(0.12, 0.08, 2.3, K.chrome, 0, 0.32, 0.25, g);
  for (const zz of [1.35, -0.75]) box(0.5, 0.05, 0.08, K.matte, 0, 0.03, zz, g);
  box(0.06, 0.3, 0.06, K.matte, 0, 0.17, 1.35, g);
  cyl(0.28, 0.28, 0.2, K.matte, 0, 0.42, -0.9, g, { rz: Math.PI / 2, seg: 28 });
  soft(0.3, 0.06, 0.32, K.cushion, 0, 0.4, 0.6, g, 1);
  for (const s of [-1, 1]) { const f = box(0.14, 0.02, 0.28, K.rubber, s * 0.12, 0.42, -0.45, g); f.rotation.x = -0.9; }
  box(0.4, 0.03, 0.03, K.rubber, 0, 0.52, -0.55, g);
  return g;
}
/* 深蹲架：四柱、頂樑、掛鉤、保護槓、槓鈴與槓片、槓片收納柱、舉重平台 */
export function powerRack(parent, x, y, z, r = 0) {
  mats(); const g = g0(parent, x, y, z, r);
  box(2.6, 0.05, 2.6, F.oak, 0, 0.025, 0, g); for (const s of [-1, 1]) box(0.8, 0.052, 2.6, K.rubber, s * 0.9, 0.027, 0, g);
  const H = 2.3;
  for (const sx of [-0.62, 0.62]) for (const sz of [-0.55, 0.55]) { box(0.075, H, 0.075, K.matte, sx, H / 2, sz, g);
    for (let k = 0; k < 18; k++) box(0.02, 0.025, 0.08, K.steel, sx + (sx > 0 ? -0.04 : 0.04), 0.4 + k * 0.1, sz, g); }
  for (const sz of [-0.55, 0.55]) box(1.32, 0.075, 0.075, K.matte, 0, H, sz, g);
  for (const sx of [-0.62, 0.62]) { box(0.075, 0.075, 1.18, K.matte, sx, H, 0, g); box(0.075, 0.075, 1.18, K.matte, sx, 0.05, 0, g);
    box(0.06, 0.05, 0.75, K.steel, sx, 0.62, 0, g); }  // 保護槓
  box(1.0, 0.04, 0.04, K.chrome, 0, H - 0.2, -0.55, g);   // 引體向上
  // 槓鈴放在掛鉤上
  const by = 1.42, bz = 0.55;
  cyl(0.014, 0.014, 2.2, K.chrome, 0, by, bz, g, { rz: Math.PI / 2 });
  for (const s of [-1, 1]) { cyl(0.025, 0.025, 0.4, K.chrome, s * 0.9, by, bz, g, { rz: Math.PI / 2 });
    cyl(0.225, 0.225, 0.05, K.plateRed, s * 0.77, by, bz, g, { rz: Math.PI / 2, seg: 32 }); cyl(0.225, 0.225, 0.05, K.plate, s * 0.83, by, bz, g, { rz: Math.PI / 2, seg: 32 }); cyl(0.17, 0.17, 0.035, K.plate, s * 0.875, by, bz, g, { rz: Math.PI / 2, seg: 28 }); }
  // 槓片收納
  for (const s of [-1, 1]) { box(0.08, 0.5, 0.08, K.matte, s * 1.1, 0.3, -1.0, g); box(0.5, 0.05, 0.3, K.matte, s * 1.1, 0.05, -1.0, g);
    for (let k = 0; k < 4; k++) cyl(0.12 + k * 0.03, 0.12 + k * 0.03, 0.04, k % 2 ? K.plateRed : K.plate, s * 1.1, 0.25 + (3 - k) * 0.03, -1.0 + 0.06 * (k - 1.5), g, { rx: Math.PI / 2, seg: 28 }); }
  return g;
}
/* 纜繩訓練機：兩座配重塔＋頂樑、滑輪、把手 */
export function cableTower(parent, x, y, z, r = 0, { span = 3.2 } = {}) {
  mats(); const g = g0(parent, x, y, z, r);
  for (const s of [-1, 1]) { const tx = s * span / 2;
    box(0.5, 0.06, 0.6, K.matte, tx, 0.03, 0, g); box(0.08, 2.3, 0.08, K.matte, tx - 0.2, 1.15, 0, g); box(0.08, 2.3, 0.08, K.matte, tx + 0.2, 1.15, 0, g);
    box(0.5, 0.08, 0.15, K.matte, tx, 2.3, 0, g);
    for (let k = 0; k < 14; k++) box(0.32, 0.045, 0.12, k % 5 === 0 ? K.plateRed : K.plate, tx, 0.12 + k * 0.05, 0, g);
    box(0.02, 1.5, 0.02, K.chrome, tx, 1.5, 0, g);
    cyl(0.07, 0.07, 0.04, K.chrome, tx, 2.05, 0.18, g, { rx: Math.PI / 2 }); cyl(0.07, 0.07, 0.04, K.chrome, tx, 0.35, 0.18, g, { rx: Math.PI / 2 });
    box(0.18, 0.03, 0.03, K.rubber, tx, 1.9, 0.3, g);
    // 側面護板與商標
    box(0.02, 1.6, 0.5, K.lacquer, tx + s * 0.27, 1.0, 0, g); }
  box(span + 0.5, 0.1, 0.12, K.matte, 0, 2.38, 0, g);
  box(1.2, 0.04, 0.04, K.chrome, 0, 2.2, 0.05, g);
  return g;
}
/* 啞鈴架：兩層斜架、十對六角啞鈴（由輕到重） */
export function dumbbellRack(parent, x, y, z, r = 0, { n = 10 } = {}) {
  mats(); const g = g0(parent, x, y, z, r), w = n * 0.32 + 0.2;
  for (const s of [-1, 1]) { box(0.07, 0.9, 0.5, K.matte, s * w / 2, 0.45, 0, g); }
  const r1 = box(w, 0.04, 0.24, K.matte, 0, 0.82, -0.1, g); r1.rotation.x = 0.25; const r2 = box(w, 0.04, 0.24, K.matte, 0, 0.5, 0.12, g); r2.rotation.x = 0.25;
  for (let i = 0; i < n; i++) { const xx = -w / 2 + 0.26 + i * 0.32, k = 0.06 + i * 0.006;
    for (const [yy, zz] of [[0.9, -0.1], [0.58, 0.12]]) { cyl(0.014, 0.014, 0.16, K.chrome, xx, yy, zz, g, { rz: Math.PI / 2 }); for (const e of [-1, 1]) cyl(k, k, 0.06 + i * 0.004, K.plate, xx + e * (0.09 + i * 0.002), yy, zz, g, { rz: Math.PI / 2, seg: 6 }); } }
  return g;
}
/* 可調訓練椅 */
export function weightBench(parent, x, y, z, r = 0, incline = 0) {
  mats(); const g = g0(parent, x, y, z, r);
  box(0.12, 0.06, 1.2, K.matte, 0, 0.05, 0, g); box(0.5, 0.05, 0.08, K.matte, 0, 0.03, 0.55, g); box(0.5, 0.05, 0.08, K.matte, 0, 0.03, -0.55, g);
  box(0.08, 0.36, 0.08, K.matte, 0, 0.22, 0.3, g); box(0.08, 0.36, 0.08, K.matte, 0, 0.22, -0.3, g);
  soft(0.3, 0.08, 0.38, K.cushion, 0, 0.44, 0.38, g, 0.7);
  const back = soft(0.3, 0.08, 0.8, K.cushion, 0, 0.44 + Math.sin(incline) * 0.4, -0.2 - (1 - Math.cos(incline)) * 0.4, g, 0.7); back.rotation.x = incline;
  return g;
}
/* 壺鈴一排、藥球、跳箱、戰繩、瑜伽墊、滾筒 */
export function gymAccessories(parent, x, y, z, r = 0) {
  mats(); const g = g0(parent, x, y, z, r);
  for (let i = 0; i < 6; i++) { const s = 0.12 + i * 0.015; const b = new THREE.Mesh(new THREE.SphereGeometry(s, 16, 12), K.plate); b.position.set(i * 0.42, s, 0); b.castShadow = true; g.add(b);
    const h = new THREE.Mesh(new THREE.TorusGeometry(s * 0.6, 0.018, 8, 16, Math.PI), K.plate); h.position.set(i * 0.42, s * 1.8, 0); g.add(h); }
  for (const [px, pz, sz] of [[3.2, 0, 0.6], [3.9, 0, 0.5], [3.55, 0.7, 0.45]]) box(sz, sz, sz * 1.2, F.oak, px, sz / 2, pz, g);
  for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.17, 18, 14), i === 1 ? K.plateRed : K.rubberGrey); b.position.set(4.7 + i * 0.4, 0.17, 0.1); b.castShadow = true; g.add(b); }
  return g;
}
export function yogaMat(parent, x, y, z, r, color) { mats(); const g = g0(parent, x, y, z, r); box(0.62, 0.012, 1.8, new THREE.MeshStandardMaterial({ color, roughness: 1 }), 0, 0.006, 0, g); const rl = cyl(0.07, 0.07, 0.62, K.rubberGrey, 0, 0.07, -1.05, g, { rz: Math.PI / 2 }); return g; }
export function towelShelf(parent, x, y, z, r = 0) {
  mats(); const g = g0(parent, x, y, z, r);
  box(1.6, 1.8, 0.45, F.walnut, 0, 0.9, 0, g);
  for (let k = 0; k < 3; k++) { box(1.5, 0.03, 0.42, F.walnut, 0, 0.35 + k * 0.5, 0.01, g); for (let i = 0; i < 4; i++) soft(0.3, 0.14, 0.34, K.towel, -0.55 + i * 0.36, 0.44 + k * 0.5, 0.02, g, 0.8); }
  return g;
}
/* 躺椅（泳池）：柚木框＋白墊，椅背微抬 */
export function sunLounger(parent, x, y, z, r = 0) {
  mats(); const g = g0(parent, x, y, z, r);
  box(0.7, 0.06, 2.0, F.oak, 0, 0.3, 0, g); for (const sx of [-0.3, 0.3]) for (const sz of [-0.9, 0.9]) box(0.05, 0.3, 0.05, F.oak, sx, 0.15, sz, g);
  soft(0.66, 0.08, 1.3, K.towel, 0, 0.37, 0.32, g, 0.7);
  const b = soft(0.66, 0.08, 0.7, K.towel, 0, 0.55, -0.62, g, 0.7); b.rotation.x = -0.6;
  return g;
}
export function towelStack(parent, x, y, z) { mats(); for (let k = 0; k < 3; k++) soft(0.42, 0.1, 0.3, K.towel, x, y + 0.05 + k * 0.1, z, parent, 0.8); }
export function umbrella(parent, x, y, z) {
  mats(); const g = g0(parent, x, y, z, 0);
  cyl(0.03, 0.03, 2.5, F.oak, 0, 1.25, 0, g); cyl(0.3, 0.35, 0.1, M.granite, 0, 0.05, 0, g);
  const c = new THREE.Mesh(new THREE.ConeGeometry(1.5, 0.45, 8, 1, true), K.duvet); c.position.y = 2.4; c.castShadow = true; c.material.side = THREE.DoubleSide; g.add(c);
  return g;
}

/* ---------- 水面：有起伏的法線貼圖，會流動 ---------- */
let waterNormal = null;
function waterNormalTex() {
  if (waterNormal) return waterNormal;
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), img = x.createImageData(S, S);
  const h = (i, j) => Math.sin(i * 0.19 + Math.sin(j * 0.11) * 2) * 0.5 + Math.sin(j * 0.23 + i * 0.07) * 0.35 + Math.sin((i + j) * 0.31) * 0.15;
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const dx = h(i + 1, j) - h(i - 1, j), dy = h(i, j + 1) - h(i, j - 1); const k = (j * S + i) * 4;
    img.data[k] = 128 + dx * 60; img.data[k + 1] = 128 + dy * 60; img.data[k + 2] = 255; img.data[k + 3] = 255; }
  x.putImageData(img, 0, 0);
  waterNormal = new THREE.CanvasTexture(c); waterNormal.wrapS = waterNormal.wrapT = THREE.RepeatWrapping;
  return waterNormal;
}
export function waterSurface(parent, w, d, x, y, z, { color = 0x2a9fb0, repeat = 3, opacity = 0.82, round = false } = {}) {
  const n = waterNormalTex().clone(); n.needsUpdate = true; n.repeat.set(repeat * w / 10, repeat * d / 10);
  const mat = new THREE.MeshPhysicalMaterial({ color, roughness: 0.04, metalness: 0, transmission: 0, transparent: true, opacity, envMapIntensity: 1.6, clearcoat: 1, clearcoatRoughness: 0.05, normalMap: n, normalScale: new THREE.Vector2(0.35, 0.35), emissive: 0x05242c, emissiveIntensity: 0.1 });
  const geo = round ? new THREE.CircleGeometry(w / 2, 40) : new THREE.PlaneGeometry(w, d); geo.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.receiveShadow = true; m.userData.keep = 1; m.renderOrder = 2; parent.add(m);
  let t = 0; ANIM.push(dt => { t += dt; n.offset.set(t * 0.012, t * 0.007); });
  NIGHT.glow.push(m);
  return m;
}

/* ---------- 漂價廳中央：全息霧圖桌（類股柱狀＋漂島），不是平放的螢幕 ---------- */
export function holoTable(parent, x, y, z) {
  mats(); const D = window.TRADING_ROOM, g = g0(parent, x, y, z, 0);
  // 桌體：黑漆圓台＋黃銅環＋霧玻璃桌面
  cyl(1.75, 1.45, 0.86, K.lacquer, 0, 0.43, 0, g, { seg: 48 });
  cyl(1.82, 1.82, 0.05, M.bronze, 0, 0.87, 0, g, { seg: 48 });
  const glassTop = cyl(1.68, 1.68, 0.02, new THREE.MeshStandardMaterial({ color: 0x0b2a33, emissive: 0x1aa6b8, emissiveIntensity: 0.35, roughness: 0.2, metalness: 0.2 }), 0, 0.9, 0, g, { seg: 48 }); glassTop.userData.screen = 1;
  // 全息：投影光錐＋旋轉的資料層
  const holo = new THREE.Group(); holo.position.y = 0.95; holo.userData.keep = 1; g.add(holo);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.65, 1.5, 48, 1, true), new THREE.MeshBasicMaterial({ color: 0x40d0e0, transparent: true, opacity: 0.05, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
  beam.position.y = 0.75; holo.add(beam);
  const sec = (D && D.sectors ? D.sectors : []).slice(0, 24);
  const glow = c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.78, depthWrite: false, blending: THREE.AdditiveBlending });
  const up = glow(0xff5a5f), dn = glow(0x2fc98a), flat = glow(0x9fb3c0);
  sec.forEach((s, i) => { const a = i / sec.length * Math.PI * 2, rr = 1.25, h = 0.06 + Math.min(1.1, Math.abs(s.pct) * 0.22);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.12, h, 0.12), s.pct > 0 ? up : s.pct < 0 ? dn : flat); bar.position.set(Math.cos(a) * rr, h / 2, Math.sin(a) * rr); holo.add(bar); });
  // 中央漂島（加權指數）＋研究候選的錨釘
  const isle = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.35, 9, 1), new THREE.MeshBasicMaterial({ color: 0x5fe0ef, wireframe: true, transparent: true, opacity: 0.6 })); isle.position.y = 0.45; isle.rotation.x = Math.PI; holo.add(isle);
  const cards = (D && D.cards) || [];
  cards.slice(0, 6).forEach((c, i) => { const a = i / 6 * Math.PI * 2 + 0.3, pin = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.22, 6), glow(0xe2bf72)); pin.position.set(Math.cos(a) * 0.7, 0.75, Math.sin(a) * 0.7); pin.rotation.x = Math.PI; holo.add(pin);
    const iz = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.08, 0.05, 7), glow(0x5fe0ef)); iz.position.set(Math.cos(a) * 0.7, 0.58, Math.sin(a) * 0.7); holo.add(iz); });
  const ringM = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.008, 6, 96), glow(0xe2bf72)); ringM.rotation.x = Math.PI / 2; ringM.position.y = 0.01; holo.add(ringM);
  // 指數標籤（面向四方的小看板）
  const lab = document.createElement('canvas'); lab.width = 512; lab.height = 160; const lx = lab.getContext('2d');
  lx.fillStyle = 'rgba(0,0,0,0)'; lx.clearRect(0, 0, 512, 160); lx.font = 'bold 54px sans-serif'; lx.textAlign = 'center'; lx.fillStyle = '#e2bf72'; lx.fillText('加權 ' + (D ? D.taiex.close.toLocaleString() : '—'), 256, 70);
  lx.font = 'bold 40px sans-serif'; lx.fillStyle = D && D.taiex.pct < 0 ? '#2fc98a' : '#ff5a5f'; lx.fillText(D ? (D.taiex.pct > 0 ? '▲' : '▼') + Math.abs(D.taiex.pct).toFixed(2) + '%' : '', 256, 125);
  const lt = new THREE.CanvasTexture(lab); lt.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.4), new THREE.MeshBasicMaterial({ map: lt, transparent: true, depthWrite: false, side: THREE.DoubleSide })); sp.position.y = 1.25; holo.add(sp);
  holo.traverse(o => { o.raycast = () => {}; });
  let t = 0; ANIM.push(dt => { t += dt; holo.rotation.y += dt * 0.12; isle.position.y = 0.45 + Math.sin(t * 1.3) * 0.03; beam.material.opacity = 0.045 + Math.sin(t * 2) * 0.01; });
  return g;
}
