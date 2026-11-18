// 日式造型松（雲片修剪）：程式產生，三種樹形，用 InstancedMesh 大量種
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { M, fbm, pbr } from './kit.js';

function pad(r, flat, seed) {
  const g = new THREE.IcosahedronGeometry(r, 3), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const n = 0.75 + fbm(x * 0.9 + seed, z * 0.9 + y * 0.7 + seed * 3, 4) * 0.55;
    p.setXYZ(i, x * n, y * flat * n * (y < 0 ? 0.55 : 1), z * n);
  }
  g.computeVertexNormals(); return g;
}
/* 松針貼片：畫在畫布上的針叢（透明背景），一片片貼在雲片表面，取代原本光滑的球 */
let needleTex = null;
function needles() {
  if (needleTex) return needleTex;
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 9; k++) {           // 九簇針，每簇從一個點放射
    const cx = 40 + r() * 176, cy = 50 + r() * 160;
    for (let i = 0; i < 46; i++) {
      const a = r() * Math.PI * 2, L = 28 + r() * 34;
      const l = 22 + r() * 22, h = 95 + r() * 25;
      g.strokeStyle = `hsl(${h},${18 + r() * 16}%,${l}%)`; g.lineWidth = 1.4 + r() * 1.4; g.lineCap = 'round';
      g.beginPath(); g.moveTo(cx, cy); g.quadraticCurveTo(cx + Math.cos(a) * L * 0.5, cy + Math.sin(a) * L * 0.5 - 4, cx + Math.cos(a) * L, cy + Math.sin(a) * L); g.stroke();
    }
  }
  needleTex = new THREE.CanvasTexture(c); needleTex.colorSpace = THREE.SRGBColorSpace; needleTex.anisotropy = 4;
  return needleTex;
}
// 在一個扁橢球雲片表面撒交叉貼片
function cards(cx, cy, cz, rx, ry, n, seed) {
  let s = seed * 7919 + 13; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const geos = [];
  for (let i = 0; i < n; i++) {
    // 上半部多一點（陽光面）
    const u = r() * Math.PI * 2, v = Math.acos(1 - 1.6 * r());
    const nx = Math.sin(v) * Math.cos(u), ny = Math.cos(v), nz = Math.sin(v) * Math.sin(u);
    const size = (0.55 + r() * 0.45) * Math.min(rx, 1.3);
    const q = new THREE.PlaneGeometry(size, size * 0.8);
    const m = new THREE.Matrix4().lookAt(new THREE.Vector3(0, 0, 0), new THREE.Vector3(nx, ny * 0.6, nz), new THREE.Vector3(0, 1, 0));
    q.applyMatrix4(new THREE.Matrix4().makeRotationZ(r() * Math.PI * 2));
    q.applyMatrix4(new THREE.Matrix4().makeRotationX((r() - 0.5) * 0.9));
    q.applyMatrix4(m);
    q.translate(cx + nx * rx * 0.85, cy + ny * ry * 0.9, cz + nz * rx * 0.85);
    // 法線朝外（光照像一團樹冠，不像一片片紙）
    const nn = q.attributes.normal; for (let k = 0; k < nn.count; k++) nn.setXYZ(k, nx, ny + 0.35, nz);
    geos.push(q);
  }
  return mergeGeometries(geos);
}
function variant(seed) {
  const rnd = (() => { let s = seed * 9301 + 49297; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const trunks = [], pads = [], leaves = [];
  const lean = (rnd() - 0.5) * 0.7, H = 5 + rnd() * 2.5;
  const pts = []; for (let i = 0; i <= 6; i++) { const t = i / 6; pts.push(new THREE.Vector3(Math.sin(t * 2.4 + seed) * 0.9 + lean * t * 3, t * H, Math.cos(t * 1.7 + seed) * 0.5)); }
  const curve = new THREE.CatmullRomCurve3(pts);
  trunks.push(new THREE.TubeGeometry(curve, 16, 0.32, 7, false));
  const nb = 4 + Math.floor(rnd() * 3);
  for (let b = 0; b < nb; b++) {
    const t = 0.35 + b / nb * 0.65, base = curve.getPoint(t), a = rnd() * Math.PI * 2, L = 1.6 + rnd() * 2.2 * (1 - t * 0.5);
    const tip = base.clone().add(new THREE.Vector3(Math.cos(a) * L, 0.4 + rnd() * 0.6, Math.sin(a) * L));
    trunks.push(new THREE.TubeGeometry(new THREE.LineCurve3(base, tip), 2, 0.14, 5, false));
    const R = 1.3 + rnd() * 0.9 * (1.1 - t * 0.4);
    const pg = pad(R * 0.82, 0.4, seed * 7 + b); pg.translate(tip.x, tip.y + 0.25, tip.z); pads.push(pg);
    leaves.push(cards(tip.x, tip.y + 0.3, tip.z, R, R * 0.42, Math.round(55 * R), seed * 31 + b));
  }
  const TR = 1.4 + rnd() * 0.5, tp = curve.getPoint(1);
  const top = pad(TR * 0.82, 0.5, seed * 11); top.translate(tp.x, tp.y + 0.3, tp.z); pads.push(top);
  leaves.push(cards(tp.x, tp.y + 0.35, tp.z, TR, TR * 0.5, Math.round(60 * TR), seed * 53));
  return { trunk: mergeGeometries(trunks), foliage: mergeGeometries(pads), leaves: mergeGeometries(leaves) };
}

export function plantNiwaki(scene, list, height = 7) {
  // 內層暗色實心團塊擋住縫隙，外層是松針貼片
  const foliageMat = new THREE.MeshStandardMaterial({ color: 0x1c2a19, roughness: 1, name: 'niwaki_foliage' });
  const leafMat = new THREE.MeshStandardMaterial({ map: needles(), alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.85, color: 0x9aa892, name: 'niwaki_leaf' });
  const barkMat = pbr('rock_face', { size: 0.8, color: 0x8a7562 });
  const V = [variant(1), variant(2), variant(3)];
  V.forEach((v, k) => {
    const mine = list.filter((_, i) => i % V.length === k); if (!mine.length) return;
    const tm = new THREE.InstancedMesh(v.trunk, barkMat, mine.length), fm = new THREE.InstancedMesh(v.foliage, foliageMat, mine.length), lm = new THREE.InstancedMesh(v.leaves, leafMat, mine.length);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3();
    mine.forEach(([x, y, z, sc = 1, r = 0], i) => { q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r); s.setScalar(sc * height / 7); m.compose(new THREE.Vector3(x, y, z), q, s); tm.setMatrixAt(i, m); fm.setMatrixAt(i, m); lm.setMatrixAt(i, m); });
    [tm, fm, lm].forEach(o => { o.castShadow = true; o.receiveShadow = true; o.computeBoundingSphere(); scene.add(o); });
  });
}
