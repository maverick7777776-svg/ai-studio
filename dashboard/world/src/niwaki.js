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
function variant(seed) {
  const rnd = (() => { let s = seed * 9301 + 49297; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const trunks = [], pads = [];
  const lean = (rnd() - 0.5) * 0.7, H = 5 + rnd() * 2.5;
  const pts = []; for (let i = 0; i <= 6; i++) { const t = i / 6; pts.push(new THREE.Vector3(Math.sin(t * 2.4 + seed) * 0.9 + lean * t * 3, t * H, Math.cos(t * 1.7 + seed) * 0.5)); }
  const curve = new THREE.CatmullRomCurve3(pts);
  trunks.push(new THREE.TubeGeometry(curve, 16, 0.32, 7, false));
  const nb = 4 + Math.floor(rnd() * 3);
  for (let b = 0; b < nb; b++) {
    const t = 0.35 + b / nb * 0.65, base = curve.getPoint(t), a = rnd() * Math.PI * 2, L = 1.6 + rnd() * 2.2 * (1 - t * 0.5);
    const tip = base.clone().add(new THREE.Vector3(Math.cos(a) * L, 0.4 + rnd() * 0.6, Math.sin(a) * L));
    trunks.push(new THREE.TubeGeometry(new THREE.LineCurve3(base, tip), 2, 0.14, 5, false));
    const pg = pad(1.3 + rnd() * 0.9 * (1.1 - t * 0.4), 0.42, seed * 7 + b); pg.translate(tip.x, tip.y + 0.25, tip.z); pads.push(pg);
  }
  const top = pad(1.4 + rnd() * 0.5, 0.5, seed * 11); const tp = curve.getPoint(1); top.translate(tp.x, tp.y + 0.3, tp.z); pads.push(top);
  return { trunk: mergeGeometries(trunks), foliage: mergeGeometries(pads.map(g => g.toNonIndexed ? g : g)) };
}

export function plantNiwaki(scene, list, height = 7) {
  const foliageMat = pbr('leafy_grass', { size: 0.9, color: 0x3d5a34, normalScale: 2.2 });
  foliageMat.roughness = 0.95;
  const barkMat = pbr('rock_face', { size: 1.2, color: 0x5a4a3e });
  const V = [variant(1), variant(2), variant(3)];
  V.forEach((v, k) => {
    const mine = list.filter((_, i) => i % V.length === k); if (!mine.length) return;
    const tm = new THREE.InstancedMesh(v.trunk, barkMat, mine.length), fm = new THREE.InstancedMesh(v.foliage, foliageMat, mine.length);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3();
    mine.forEach(([x, y, z, sc = 1, r = 0], i) => { q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r); s.setScalar(sc * height / 7); m.compose(new THREE.Vector3(x, y, z), q, s); tm.setMatrixAt(i, m); fm.setMatrixAt(i, m); });
    [tm, fm].forEach(o => { o.castShadow = true; o.receiveShadow = true; o.computeBoundingSphere(); scene.add(o); });
  });
}
