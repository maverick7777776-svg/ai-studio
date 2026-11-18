/* 自製家具：書桌、螢幕、整面書牆（書用 InstancedMesh 一次畫完）、掛畫、長餐桌、工作檯
 * 都是簡單幾何，蓋完後由 mergeStatic() 依材質合併，不會增加繪製次數。
 */
import * as THREE from 'three';
import { M, box } from './kit.js';
import { NIGHT } from './architecture.js';
import { screenMat } from './screens.js';

export const F = {};   // 家具專用材質
export function furnMaterials() {
  Object.assign(F, {
    walnut: M.darkwood.clone(), leather: new THREE.MeshStandardMaterial({ color: 0x3a2418, roughness: 0.55 }),
    green: new THREE.MeshStandardMaterial({ color: 0x1f3a2c, roughness: 0.7 }), bezel: new THREE.MeshStandardMaterial({ color: 0x0c0d10, roughness: 0.35, metalness: 0.6 }),
    oak: M.hinoki.clone(), linen: new THREE.MeshStandardMaterial({ color: 0xe8e0d0, roughness: 1 }), felt: new THREE.MeshStandardMaterial({ color: 0x24303a, roughness: 1 }),
  });
  F.walnut.color.set(0x5a3b28); F.walnut.roughness = 0.45; F.oak.color.set(0xd9b98c);
}
const g0 = (parent, x, y, z, r) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = r; parent.add(g); return g; };

/* 書桌：木頭桌面＋黑鐵腳（現代）或兩側抽屜櫃（行主的大桌） */
export function desk(parent, x, y, z, r = 0, { w = 1.8, d = 0.8, top = F.walnut, legs = M.blackMetal, pedestal = false } = {}) {
  const g = g0(parent, x, y, z, r), h = 0.76;
  box(w, 0.05, d, top, 0, h - 0.025, 0, g);
  if (pedestal) { for (const s of [-1, 1]) { box(0.5, h - 0.05, d - 0.06, top, s * (w / 2 - 0.27), (h - 0.05) / 2, 0, g); for (let k = 0; k < 3; k++) box(0.36, 0.015, 0.02, M.bronze, s * (w / 2 - 0.27), 0.16 + k * 0.2, d / 2 - 0.02, g); }
    box(w - 1.1, 0.4, 0.03, top, 0, h - 0.25, -d / 2 + 0.04, g); box(w * 0.5, 0.006, d * 0.55, F.leather, 0, h + 0.003, 0.02, g); }
  else { for (const sx of [-1, 1]) { box(0.04, h - 0.05, 0.04, legs, sx * (w / 2 - 0.08), (h - 0.05) / 2, d / 2 - 0.08, g); box(0.04, h - 0.05, 0.04, legs, sx * (w / 2 - 0.08), (h - 0.05) / 2, -d / 2 + 0.08, g); box(0.04, 0.04, d - 0.16, legs, sx * (w / 2 - 0.08), 0.12, 0, g); }
    box(w - 0.2, 0.06, 0.03, legs, 0, h - 0.09, -d / 2 + 0.1, g); }
  return g;
}
/* 螢幕：黑邊框、背殼、支架、底座，畫面是畫布貼圖（會自己發光） */
export function monitor(parent, x, y, z, r, key, painter, { w = 0.62, h = 0.38, arm = 0.2 } = {}) {
  const g = g0(parent, x, y, z, r);
  box(0.22, 0.015, 0.16, F.bezel, 0, 0.008, 0, g); box(0.04, arm + h / 2, 0.03, F.bezel, 0, (arm + h / 2) / 2, -0.03, g);
  box(w + 0.03, h + 0.03, 0.03, F.bezel, 0, arm + h / 2, 0, g);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(w, h), screenMat(key, painter)); s.position.set(0, arm + h / 2, 0.016); g.add(s); s.userData.screen = 1;
  return g;
}
/* 筆電：底座＋打開的螢幕 */
export function laptop(parent, x, y, z, r, key, painter) {
  const g = g0(parent, x, y, z, r);
  box(0.34, 0.016, 0.23, F.bezel, 0, 0.008, 0, g);
  const lid = new THREE.Group(); lid.position.set(0, 0.016, -0.115); lid.rotation.x = -0.28; g.add(lid);
  box(0.34, 0.22, 0.01, F.bezel, 0, 0.11, 0, lid);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(0.31, 0.19), screenMat(key, painter, 640, 400)); s.position.set(0, 0.112, 0.006); lid.add(s);
  return g;
}

/* 書：全島的書收集起來，最後一個 InstancedMesh 畫完（每本有自己的顏色） */
const BOOKS = [];
const BOOK_C = [0x5b1f1f, 0x1f3a5b, 0x2c4a2a, 0x6b4a1f, 0x3a2a4a, 0x8a6a3a, 0xd8cdb4, 0x1c1c1c, 0x7a2f2a, 0x31505a, 0x9a7b4f, 0x4a3a2a];
let bs = 7;
const br = () => (bs = (bs * 16807) % 2147483647) / 2147483647;
/* 書櫃：w 寬、h 高、n 層，放滿書（偶爾留空擺小東西） */
export function bookcase(parent, x, y, z, r, { w = 3, h = 3.2, d = 0.42, n = 6, frame = F.walnut, fill = 0.9 } = {}) {
  const g = g0(parent, x, y, z, r); parent.updateMatrixWorld(true); g.updateMatrixWorld(true);
  box(w, h, 0.03, frame, 0, h / 2, -d / 2 + 0.015, g);                       // 背板
  for (const s of [-1, 1]) box(0.04, h, d, frame, s * (w / 2 - 0.02), h / 2, 0, g);
  const bays = Math.max(1, Math.round(w / 0.9)), bw = (w - 0.04) / bays;
  for (let i = 1; i < bays; i++) box(0.03, h, d, frame, -w / 2 + 0.02 + i * bw, h / 2, 0, g);
  const sh = (h - 0.1) / n;
  for (let k = 0; k <= n; k++) box(w, 0.035, d, frame, 0, 0.05 + k * sh, 0, g);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), p = new THREE.Vector3();
  for (let k = 0; k < n; k++) for (let b = 0; b < bays; b++) {
    if (br() > fill) continue;
    let px = -w / 2 + 0.04 + b * bw + 0.02; const end = px + bw - 0.06, y0 = 0.07 + k * sh;
    while (px < end) {
      const t = 0.025 + br() * 0.035, bh = Math.min(sh - 0.06, 0.2 + br() * 0.14), dd = d - 0.06 - br() * 0.06;
      if (px + t > end) break;
      const lean = br() < 0.05 ? 0.25 : 0;
      p.set(px + t / 2, y0 + bh / 2, 0.01); q.setFromAxisAngle(new THREE.Vector3(0, 0, 1), lean); sc.set(t, bh, dd);
      m.compose(p, q, sc).premultiply(g.matrixWorld); BOOKS.push([m.clone(), BOOK_C[Math.floor(br() * BOOK_C.length)]]);
      px += t + (br() < 0.08 ? 0.12 : 0.002);
    }
  }
  return g;
}
export function flushBooks(scene) {
  if (!BOOKS.length) return;
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.75 }), im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat, BOOKS.length), c = new THREE.Color();
  BOOKS.forEach(([m, col], i) => { im.setMatrixAt(i, m); im.setColorAt(i, c.set(col).offsetHSL(0, 0, (br() - 0.5) * 0.08)); });
  im.castShadow = false; im.receiveShadow = true; im.computeBoundingSphere(); im.name = 'books'; scene.add(im); BOOKS.length = 0;
}

/* 掛畫：畫布畫一幅水墨海島或抽象畫，加金框 */
const paintings = {};
function paintTex(kind) {
  if (paintings[kind]) return paintings[kind];
  const c = document.createElement('canvas'); c.width = 1024; c.height = 640; const x = c.getContext('2d');
  if (kind === 'ink') {   // 水墨：遠山、霧、海、一艘小船
    x.fillStyle = '#efe6d2'; x.fillRect(0, 0, 1024, 640);
    for (let l = 0; l < 4; l++) { x.fillStyle = `rgba(30,32,36,${0.18 + l * 0.17})`; x.beginPath(); x.moveTo(0, 640); let y = 250 + l * 70;
      for (let i = 0; i <= 1024; i += 16) { y += Math.sin(i * 0.013 + l * 2) * 6 + Math.sin(i * 0.051 + l) * 4 - (l === 3 ? 0 : 0); x.lineTo(i, y - Math.max(0, 120 - Math.abs(i - 300 - l * 140) * 0.5) * (l < 2 ? 1 : 0.4)); }
      x.lineTo(1024, 640); x.fill(); x.fillStyle = 'rgba(239,230,210,.55)'; x.fillRect(0, 300 + l * 70, 1024, 22); }
    x.fillStyle = '#c4302b'; x.fillRect(900, 60, 46, 46); x.fillStyle = '#efe6d2'; x.font = 'bold 30px serif'; x.fillText('錨', 908, 94);
    x.fillStyle = '#222'; x.font = '44px "Noto Serif TC",serif'; ['萬', '錨', '定', '霧'].forEach((t, i) => x.fillText(t, 960, 170 + i * 52));
  } else if (kind === 'gold') {   // 金箔抽象：深底、金色弧線
    x.fillStyle = '#16181c'; x.fillRect(0, 0, 1024, 640);
    for (let i = 0; i < 9; i++) { x.strokeStyle = `rgba(226,191,114,${0.25 + i * 0.07})`; x.lineWidth = 2 + i; x.beginPath(); x.arc(520 + i * 12, 760, 260 + i * 46, Math.PI * 1.1, Math.PI * 1.85); x.stroke(); }
    x.fillStyle = '#e2bf72'; x.beginPath(); x.arc(760, 200, 60, 0, 7); x.fill();
  } else {   // 海圖
    x.fillStyle = '#e9dfc6'; x.fillRect(0, 0, 1024, 640); x.strokeStyle = 'rgba(80,60,40,.35)';
    for (let i = 0; i < 1024; i += 64) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 640); x.stroke(); } for (let j = 0; j < 640; j += 64) { x.beginPath(); x.moveTo(0, j); x.lineTo(1024, j); x.stroke(); }
    x.fillStyle = '#b9a27a'; x.beginPath(); x.ellipse(520, 330, 220, 120, 0.2, 0, 7); x.fill(); x.strokeStyle = '#6b4a2a'; x.lineWidth = 3; x.stroke();
    x.strokeStyle = '#7a2f2a'; x.lineWidth = 2; for (let a = 0; a < 16; a++) { x.beginPath(); x.moveTo(160, 480); x.lineTo(160 + Math.cos(a / 16 * 6.283) * 110, 480 + Math.sin(a / 16 * 6.283) * 110); x.stroke(); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return (paintings[kind] = new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 }));
}
export function painting(parent, x, y, z, r, kind = 'ink', w = 2.4, h = 1.5) {
  const g = g0(parent, x, y, z, r);
  box(w + 0.16, h + 0.16, 0.05, M.bronze, 0, 0, 0, g);
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), paintTex(kind)); p.position.z = 0.03; g.add(p);
  return g;
}
/* 長餐桌：黑大理石面、胡桃木腳 */
export function diningTable(parent, x, y, z, r, { w = 4.2, d = 1.3 } = {}) {
  const g = g0(parent, x, y, z, r);
  box(w, 0.06, d, M.marble, 0, 0.75, 0, g); box(w - 0.1, 0.06, d - 0.1, F.walnut, 0, 0.69, 0, g);
  for (const s of [-1, 1]) { box(0.12, 0.66, d * 0.7, F.walnut, s * (w / 2 - 0.5), 0.33, 0, g); box(0.5, 0.05, d * 0.8, F.walnut, s * (w / 2 - 0.5), 0.025, 0, g); }
  box(w - 1.2, 0.08, 0.08, F.walnut, 0, 0.25, 0, g);
  return g;
}
/* 工作檯：厚木台面、下層架子 */
export function workbench(parent, x, y, z, r, { w = 2.2, d = 0.8, h = 0.9 } = {}) {
  const g = g0(parent, x, y, z, r);
  box(w, 0.07, d, F.oak, 0, h - 0.035, 0, g); box(w - 0.1, 0.03, d - 0.1, F.oak, 0, 0.18, 0, g);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.06, h - 0.07, 0.06, M.blackMetal, sx * (w / 2 - 0.06), (h - 0.07) / 2, sz * (d / 2 - 0.06), g);
  return g;
}
/* 繪圖桌：傾斜的檯面 */
export function draftingTable(parent, x, y, z, r) {
  const g = g0(parent, x, y, z, r);
  for (const sx of [-1, 1]) { box(0.05, 0.9, 0.05, F.oak, sx * 0.55, 0.45, 0.25, g); box(0.05, 0.9, 0.05, F.oak, sx * 0.55, 0.45, -0.25, g); }
  const top = new THREE.Group(); top.position.set(0, 0.95, 0); top.rotation.x = 0.35; g.add(top);
  box(1.3, 0.04, 0.85, F.oak, 0, 0, 0, top); box(0.9, 0.005, 0.6, F.linen, 0, 0.025, 0, top);
  return g;
}
/* 天花燈：吊線＋燈罩（夜裡發光） */
export function pendant(parent, x, y, z, drop = 1.2) {
  const g = g0(parent, x, y, z, 0);
  box(0.012, drop, 0.012, M.blackMetal, 0, -drop / 2, 0, g);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.24, 18, 1, true), M.blackMetal); shade.position.y = -drop - 0.1; g.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), M.warmGlow); bulb.position.y = -drop - 0.17; g.add(bulb); NIGHT.glow.push(bulb);
  return g;
}

/* 靜態合併：把不會動、不會被隱藏的方塊依材質併成一個網格（上千個方塊 → 幾十次繪製） */
export function mergeStatic(root, keep) {
  root.updateMatrixWorld(true);
  const skip = new Set(); keep.forEach(o => o && o.traverse(c => skip.add(c)));
  const groups = new Map(), victims = [];
  root.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || skip.has(o) || o.userData.screen) return;
    const m = o.material; if (Array.isArray(m) || !m.isMeshStandardMaterial || m.transparent || o.material.clippingPlanes) return;
    const g = o.geometry; if (g.morphAttributes && Object.keys(g.morphAttributes).length) return;
    const attrs = Object.keys(g.attributes).sort().join(','); if (!g.attributes.normal) return;
    const key = m.uuid + '|' + attrs + '|' + o.castShadow + o.receiveShadow + '|' + !!g.index;
    if (!groups.has(key)) groups.set(key, { m, cast: o.castShadow, recv: o.receiveShadow, list: [] });
    groups.get(key).list.push(o); victims.push(o);
  });
  let merged = 0;
  for (const { m, cast, recv, list } of groups.values()) {
    if (list.length < 2) continue;
    const geos = list.map(o => { const g = o.geometry.clone(); g.applyMatrix4(o.matrixWorld); return g; });
    const mg = mergeGeos(geos); if (!mg) continue;
    const mesh = new THREE.Mesh(mg, m); mesh.castShadow = cast; mesh.receiveShadow = recv; root.add(mesh);
    list.forEach(o => o.parent && o.parent.remove(o)); merged += list.length;
  }
  return merged;
}
function mergeGeos(geos) {
  const names = Object.keys(geos[0].attributes), indexed = !!geos[0].index;
  const out = new THREE.BufferGeometry(); let vCount = 0, iCount = 0;
  geos.forEach(g => { vCount += g.attributes.position.count; if (indexed) iCount += g.index.count; });
  for (const n of names) { const s = geos[0].attributes[n].itemSize; const arr = new Float32Array(vCount * s); let off = 0;
    for (const g of geos) { const a = g.attributes[n]; if (!a || a.itemSize !== s) return null; for (let i = 0; i < a.count; i++) for (let k = 0; k < s; k++) arr[off++] = a.getComponent(i, k); }
    out.setAttribute(n, new THREE.BufferAttribute(arr, s)); }
  if (indexed) { const idx = new Uint32Array(iCount); let off = 0, base = 0; for (const g of geos) { for (let i = 0; i < g.index.count; i++) idx[off++] = g.index.getX(i) + base; base += g.attributes.position.count; } out.setIndex(new THREE.BufferAttribute(idx, 1)); }
  out.computeBoundingSphere(); out.computeBoundingBox();
  return out;
}
