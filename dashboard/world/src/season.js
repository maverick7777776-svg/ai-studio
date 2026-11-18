/* 四季 × 六時段：天空、太陽、霧、樹葉顏色、飄落物（春櫻、夏螢、秋葉、冬雪）
 * 天空是同一地點一天七張 HDR，季節再疊上色調與粒子。
 */
import * as THREE from 'three';

/* 每個時段的光（太陽方向、顏色、強度、曝光、霧） */
export const SLOTS = [
  { k: 'midnight', from: 0, to: 5, sky: 'sky_midnight', sun: [0.3, 0.6, -0.5], sunC: 0x8fa6dc, sunI: 0.3, exp: 1.0, bgI: 0.55, fog: 0x121826, fogD: 0.0011, hemi: 0.07, night: 1 },
  { k: 'sunrise', from: 5, to: 7, sky: 'sky_sunrise', sun: [0.85, 0.16, 0.25], sunC: 0xffb07a, sunI: 2.4, exp: 0.95, bgI: 1.0, fog: 0xd7b8a6, fogD: 0.0009, hemi: 0.18, night: 0.45 },
  { k: 'morning', from: 7, to: 11, sky: 'sky_morning', sun: [0.6, 0.55, 0.45], sunC: 0xfff0d8, sunI: 3.0, exp: 1.0, bgI: 1.0, fog: 0xcad8e2, fogD: 0.0009, hemi: 0.32, night: 0 },
  { k: 'noon', from: 11, to: 13, sky: 'sky_noon', sun: [0.15, 0.95, 0.25], sunC: 0xfffaf0, sunI: 3.4, exp: 0.92, bgI: 1.0, fog: 0xd2dde6, fogD: 0.0008, hemi: 0.38, night: 0 },
  { k: 'afternoon', from: 13, to: 17, sky: 'sky_afternoon', sun: [-0.55, 0.5, 0.45], sunC: 0xffe2b8, sunI: 3.1, exp: 0.98, bgI: 1.0, fog: 0xd0d4d2, fogD: 0.0009, hemi: 0.3, night: 0 },
  { k: 'dusk', from: 17, to: 19, sky: 'sky_dusk', sun: [-0.8, 0.14, 0.3], sunC: 0xff9a5c, sunI: 2.6, exp: 0.95, bgI: 1.0, fog: 0xb8957f, fogD: 0.0007, hemi: 0.16, night: 0.6 },
  { k: 'night', from: 19, to: 24, sky: 'sky_night', sun: [-0.4, 0.5, -0.4], sunC: 0xa9b8e6, sunI: 0.45, exp: 1.0, bgI: 0.7, fog: 0x18202f, fogD: 0.001, hemi: 0.09, night: 1 },
];
export const slotOf = h => SLOTS.find(s => h >= s.from && h < s.to) || SLOTS[0];
export const phaseOf = h => { const k = slotOf(h).k; return k === 'midnight' || k === 'night' ? 'night' : k === 'sunrise' || k === 'dusk' ? 'dusk' : 'day'; };

/* 季節：光的色調、強度、霧、樹葉和草的顏色 */
export const SEASONS = {
  春: { sunMul: 0xfff0f2, sunK: 0.95, fogMul: 0xf6e8ee, leaf: 0xc9e3a8, leafB: 0xf0b8c8, grass: 0xbfd99a, fall: 'petal' },
  夏: { sunMul: 0xffffff, sunK: 1.12, fogMul: 0xffffff, leaf: 0x9fc27c, leafB: 0x8db06a, grass: 0xa6c47e, fall: 'firefly' },
  秋: { sunMul: 0xffe6c4, sunK: 1.0, fogMul: 0xf2e2cc, leaf: 0xe0903e, leafB: 0xc25a2c, grass: 0xc8b67a, fall: 'leaf' },
  冬: { sunMul: 0xdfe8ff, sunK: 0.82, fogMul: 0xe6edf6, leaf: 0x8fa392, leafB: 0xdfe6ea, grass: 0xd9dfe0, fall: 'snow' },
};

/* 收集場景裡的樹葉材質（島樹、灌木、造型松），記住原色 */
let foliage = null;
function collect(scene, M) {
  foliage = []; const seen = new Set();
  scene.traverse(o => { const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
    ms.forEach(m => { if (seen.has(m) || !m.color) return; if (/leaves|shrub|niwaki_leaf|niwaki_foliage/i.test(m.name)) { seen.add(m); foliage.push({ m, base: m.color.clone(), alt: /shrub|foliage/i.test(m.name) }); } }); });
  if (M.grass) foliage.push({ m: M.grass, base: M.grass.color.clone(), grass: true });
}
export function applySeason(scene, M, season) {
  if (!foliage) collect(scene, M);
  const S = SEASONS[season]; const c = new THREE.Color();
  foliage.forEach(f => { c.set(f.grass ? S.grass : f.alt ? S.leaf : S.leafB); f.m.color.copy(f.base).multiply(c).multiplyScalar(f.grass ? 1.15 : 1.35); });
}

/* 飄落物：一團粒子繞著鏡頭目標，春櫻花瓣、夏夜螢火蟲、秋天落葉、冬天雪 */
export class Weather {
  constructor(scene) {
    this.n = 900; const geo = new THREE.BufferGeometry(); this.pos = new Float32Array(this.n * 3); this.vel = new Float32Array(this.n * 3); this.ph = new Float32Array(this.n);
    for (let i = 0; i < this.n; i++) { this.ph[i] = Math.random() * 100; this.reset(i, true); }
    geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    this.mat = new THREE.PointsMaterial({ size: 0.35, transparent: true, depthWrite: false, sizeAttenuation: true, map: this.sprite() });
    this.pts = new THREE.Points(geo, this.mat); this.pts.frustumCulled = false; this.pts.raycast = () => {}; this.pts.userData.screen = 1; scene.add(this.pts);
    this.center = new THREE.Vector3(); this.kind = null;
  }
  sprite() { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); return t; }
  reset(i, any) { const R = 60; this.pos[i * 3] = (Math.random() - 0.5) * R * 2; this.pos[i * 3 + 1] = any ? Math.random() * 30 : 30; this.pos[i * 3 + 2] = (Math.random() - 0.5) * R * 2; }
  set(kind, night) {
    this.kind = kind; this.night = night;
    const on = kind === 'firefly' ? night > 0.5 : kind !== null;
    this.pts.visible = on;
    const C = { petal: [0xffc4d6, 0.32, 0.9], leaf: [0xd9772e, 0.38, 0.95], snow: [0xffffff, 0.26, 0.85], firefly: [0xd8ff7a, 0.3, 1] }[kind] || [0xffffff, 0.3, 0.8];
    this.mat.color.set(C[0]); this.mat.size = C[1]; this.mat.opacity = C[2];
    this.mat.blending = kind === 'firefly' ? THREE.AdditiveBlending : THREE.NormalBlending;
    this.pts.geometry.setDrawRange(0, kind === 'firefly' ? 260 : kind === 'snow' ? this.n : 520);
  }
  update(dt, target, t) {
    if (!this.pts.visible) return;
    this.pts.position.set(target.x, Math.max(0, target.y - 6), target.z);
    const k = this.kind, P = this.pos;
    for (let i = 0; i < this.n; i++) { const j = i * 3, ph = this.ph[i];
      if (k === 'firefly') { P[j] += Math.sin(t * 0.7 + ph) * dt * 0.8; P[j + 1] = 1.5 + (ph % 6) + Math.sin(t * 0.9 + ph * 2) * 0.8; P[j + 2] += Math.cos(t * 0.6 + ph) * dt * 0.8; continue; }
      const fall = k === 'snow' ? 1.1 : k === 'leaf' ? 1.6 : 0.9, sway = k === 'snow' ? 0.4 : 1.4;
      P[j] += (Math.sin(t * 0.8 + ph) * sway + 0.6) * dt; P[j + 1] -= fall * dt * (0.7 + (ph % 1) * 0.6); P[j + 2] += Math.cos(t * 0.6 + ph * 1.3) * sway * dt;
      if (P[j + 1] < -2 || Math.abs(P[j]) > 70 || Math.abs(P[j + 2]) > 70) this.reset(i, false); }
    this.pts.geometry.attributes.position.needsUpdate = true;
    if (k === 'firefly') this.mat.opacity = 0.7 + Math.sin(t * 3) * 0.3;
  }
}
