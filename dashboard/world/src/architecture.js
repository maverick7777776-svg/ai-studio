// 建築：主屋、七個辦公館、茶室、健身房、泳池、客房湯屋
import * as THREE from 'three';
import { M, box, place, hipRoof, worldUV } from './kit.js';
import { LV } from './island.js';

export const HALLS = [];      // { id, name, sub, dept, center, size, roof, floorY, seats:[{x,y,z,r}], rest:[...], cam }
const lights = [];            // 室內暖光（夜晚打開）
export const NIGHT = { glow: [], lights };

/* 一座亭館：石台基、緣側、柱、玻璃或障子、天花、屋頂 */
function pavilion(parent, o) {
  const { x, z, y, w, d, h = 4.4, plinth = 0.9, floor = M.hinoki, walls = 'glass', roof = 'hip', overhang = 2.4, roofH = null, wallMat = null, rotY = 0 } = o;
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rotY; parent.add(g);
  const fy = plinth + 0.2;
  box(w + 3.2, plinth, d + 3.2, M.granite, 0, plinth / 2, 0, g);                    // 台基
  box(w + 2.6, 0.18, d + 2.6, M.hinoki, 0, plinth + 0.05, 0, g);                    // 緣側
  box(w, 0.2, d, floor, 0, plinth + 0.1, 0, g);                                     // 室內地板
  // 柱
  const nx = Math.max(2, Math.round(w / 3.6)), nz = Math.max(2, Math.round(d / 3.6));
  const posts = [];
  for (let i = 0; i <= nx; i++) for (const sz of [-1, 1]) posts.push([-w / 2 + w * i / nx, sz * d / 2]);
  for (let j = 1; j < nz; j++) for (const sx of [-1, 1]) posts.push([sx * w / 2, -d / 2 + d * j / nz]);
  posts.forEach(([px, pz]) => box(0.34, h, 0.34, M.post, px, fy + h / 2, pz, g));
  // 梁
  box(w + 0.4, 0.45, 0.4, M.post, 0, fy + h - 0.2, d / 2, g); box(w + 0.4, 0.45, 0.4, M.post, 0, fy + h - 0.2, -d / 2, g);
  box(0.4, 0.45, d + 0.4, M.post, w / 2, fy + h - 0.2, 0, g); box(0.4, 0.45, d + 0.4, M.post, -w / 2, fy + h - 0.2, 0, g);
  // 天花（從室內看得到的檜木板）＋暖光燈帶
  const ceil = box(w, 0.15, d, M.hinoki, 0, fy + h + 0.05, 0, g);
  const strip = box(w * 0.7, 0.06, 0.25, M.warmGlow, 0, fy + h - 0.06, 0, g); NIGHT.glow.push(strip);
  { const l = new THREE.PointLight(0xffc98a, 0, Math.max(w, d) * 1.4, 2); l.position.set(0, fy + h - 1, 0); l.userData.on = Math.max(w, d) * 18; g.add(l); lights.push(l); }
  // 牆：每一格依類型
  const sides = [];
  const wall = (len, alongX, px, pz) => {
    const mat = walls === 'glass' ? M.glass : walls === 'shoji' ? M.shoji : (wallMat || M.charred);
    const t = walls === 'glass' ? 0.05 : 0.18;
    const m = alongX ? box(len, h - 0.45, t, mat, px, fy + (h - 0.45) / 2, pz, g) : box(t, h - 0.45, len, mat, px, fy + (h - 0.45) / 2, pz, g);
    if (walls === 'glass') { m.castShadow = false; m.renderOrder = 3; box(alongX ? len : 0.08, 0.08, alongX ? 0.08 : len, M.blackMetal, px, fy + 2.5, pz, g); }
    if (walls === 'shoji') NIGHT.glow.push(m);
    sides.push({ m, ox: alongX ? 0 : Math.sign(px), oz: alongX ? Math.sign(pz) : 0, trim: walls === 'glass' ? g.children[g.children.length - 1] : null });
    return m;
  };
  for (let i = 0; i < nx; i++) { const cx = -w / 2 + w * (i + 0.5) / nx; wall(w / nx - 0.34, true, cx, d / 2); wall(w / nx - 0.34, true, cx, -d / 2); }
  for (let j = 0; j < nz; j++) { const cz = -d / 2 + d * (j + 0.5) / nz; wall(d / nz - 0.34, false, w / 2, cz); wall(d / nz - 0.34, false, -w / 2, cz); }
  // 屋頂
  let roofObj = null;
  const eaveY = fy + h + 0.25;
  if (roof === 'hip') roofObj = hipRoof({ w, d, overhang, h: roofH, eaveY });
  else if (roof === 'thatch') roofObj = hipRoof({ w, d, overhang: 1.6, h: roofH ?? Math.max(w, d) * 0.7, eaveY, mat: M.thatch, sag: 0.05, lift: 0.2 });
  else if (roof === 'flat') { roofObj = new THREE.Group(); box(w + overhang * 2, 0.7, d + overhang * 2, M.charred, 0, eaveY + 0.35, 0, roofObj); box(w + overhang * 2 - 0.3, 0.1, d + overhang * 2 - 0.3, M.gravel, 0, eaveY + 0.75, 0, roofObj); }
  else if (roof === 'glass') {
    roofObj = new THREE.Group();
    const gl = box(w + 1.2, 0.08, d + 1.2, M.glass, 0, eaveY + 0.2, 0, roofObj); gl.castShadow = false;
    for (let i = 0; i <= Math.round(w / 1.2); i++) box(0.12, 0.3, d + 1.2, M.cedar, -w / 2 - 0.6 + (w + 1.2) * i / Math.round(w / 1.2), eaveY + 0.05, 0, roofObj);
  }
  if (roofObj) { g.add(roofObj); }
  return { group: g, roof: roofObj, ceil, sides, floorY: y + fy, w, d, x, z, h };
}

/* 室內：在館裡排座位（桌＋椅），回傳每個座位的世界座標 */
async function desks(g, p, n, { cols = 3, deskModel = 'metal_office_desk', chair = 'modern_arm_chair_01', margin = 3, face = 0, lamp = true, screens = false } = {}) {
  const seats = [], rows = Math.ceil(n / cols);
  const iw = p.w - margin * 2, id = p.d - margin * 2;
  for (let k = 0; k < n; k++) {
    const c = k % cols, r = Math.floor(k / cols);
    const lx = -iw / 2 + iw * (cols === 1 ? 0.5 : c / (cols - 1));
    const lz = -id / 2 + id * (rows === 1 ? 0.5 : r / (rows - 1));
    const fy = p.floorY - p.group.position.y;
    place(g, deskModel, { pos: [lx, fy, lz], width: 1.9, rotY: face });
    if (lamp) place(g, 'desk_lamp_arm_01', { pos: [lx - 0.6, fy + 0.76, lz - 0.2], height: 0.55 });
    if (screens) { const s = box(0.9, 0.55, 0.05, M.screenGlow, lx, fy + 1.15, lz - 0.35, g); NIGHT.glow.push(s); }
    seats.push({ x: p.x + lx, y: p.floorY, z: p.z + lz + 0.95, r: Math.PI });
  }
  return seats;
}
function warmLight(parent, x, y, z, intensity = 40, dist = 18) {
  const l = new THREE.PointLight(0xffc98a, 0, dist, 2); l.position.set(x, y, z); l.userData.on = intensity * 8; parent.add(l); lights.push(l); return l;
}
function restSpots(p, n, inset = 3) {
  const out = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; out.push({ x: p.x + Math.cos(a) * (p.w / 2 - inset) * 0.6, y: p.floorY, z: p.z + Math.sin(a) * (p.d / 2 - inset) * 0.6, r: a + Math.PI }); } return out;
}

export async function buildArchitecture(scene) {
  const root = new THREE.Group(); scene.add(root);
  const T3 = LV.l3, T2 = LV.l2;

  // ── 主屋：書房（西）＋客廳餐廳（東），雙層挑高、大屋頂
  const main = pavilion(root, { x: 22, z: -60, y: T3, w: 78, d: 28, h: 7.5, plinth: 1.4, overhang: 4, roofH: 13, floor: M.marble });
  // 中間隔牆
  box(0.4, 7.2, 26, M.cedar, 8, main.floorY + 3.6, -60, root);
  // 書房
  const fyS = main.floorY;
  box(8, 0.95, 3.4, M.marble, -4, fyS + 0.48, -65, root);          // 黑大理石長桌
  const map = box(7, 0.9, 4.4, M.darkwood, -4, fyS + 0.45, -55, root); // 沙盤桌
  const sand = box(6.4, 0.1, 3.8, M.screenGlow, -4, fyS + 0.95, -55, root); NIGHT.glow.push(sand);
  for (let i = 0; i < 5; i++) place(root, 'wooden_bookshelf_worn', { pos: [-14 + i * 4.2, fyS, -72.6], height: 3.4 });
  place(root, 'vintage_grandfather_clock_01', { pos: [6, fyS, -72.6], height: 2.4 });
  place(root, 'seadogs_compass', { pos: [-6.5, fyS + 0.96, -65], height: 0.35 });
  place(root, 'chinese_armchair', { pos: [-4, fyS, -67.4], height: 1.25 });
  place(root, 'potted_plant_02', { pos: [-14, fyS, -49], height: 1.6 });
  warmLight(root, -4, fyS + 6, -60, 60, 26);
  // 客廳＋餐廳
  for (const [sx, sz, r] of [[24, -54.5, Math.PI], [24, -65.5, 0], [17, -60, Math.PI / 2], [31, -60, -Math.PI / 2]]) place(root, 'sofa_03', { pos: [sx, fyS, sz], width: 3.6, rotY: r });
  place(root, 'modern_coffee_table_01', { pos: [24, fyS, -60], width: 2.2, rotY: Math.PI / 2 });
  place(root, 'Chandelier_02', { pos: [24, fyS + 4.2, -60], height: 2.6 });
  place(root, 'dining_table', { pos: [45, fyS, -60], width: 6.5, rotY: Math.PI / 2 });
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) place(root, 'dining_chair_02', { pos: [43.6 + s * 1.9 + 1.4, fyS, -62.5 + i * 1.0], height: 1.0, rotY: s > 0 ? -Math.PI / 2 : Math.PI / 2 });
  place(root, 'Chandelier_02', { pos: [45, fyS + 4.5, -60], height: 2 });
  place(root, 'stone_fire_pit', { pos: [24, fyS, -71], width: 2.6 });
  warmLight(root, 24, fyS + 6, -60, 70, 30); warmLight(root, 45, fyS + 6, -60, 50, 22);
  HALLS.push({ id: 'study', name: '書房', sub: '行主陽台', dept: 'direct', p: main, center: [-4, fyS, -60], view: [-4, fyS + 26, -33],
    seats: [{ x: -4, y: fyS, z: -67.2, r: 0 }, { x: 1, y: fyS, z: -55, r: -Math.PI / 2 }, { x: -9, y: fyS, z: -55, r: Math.PI / 2 }] });
  HALLS.push({ id: 'living', name: '客廳・餐廳', sub: '主屋', p: main, center: [34, fyS, -60], view: [34, fyS + 28, -32],
    rest: [[20, -56.5], [28, -56.5], [20, -63.5], [28, -63.5], [43, -62], [47, -62], [43, -58], [47, -58], [43, -60]].map(([x, z]) => ({ x, y: fyS, z, r: 0 })) });

  // ── 漂價廳：玻璃穹頂
  const dc = [-118, -58], dr = 12, dy = T3 + 0.4;
  box(dr * 2 + 4, 0.8, dr * 2 + 4, M.granite, dc[0], T3 + 0.4, dc[1], root);
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(dr, dr, 1.6, 48, 1, true), M.charred); ring.position.set(dc[0], dy + 1.2, dc[1]); ring.castShadow = true; root.add(ring);
  const ico = new THREE.IcosahedronGeometry(dr, 3);
  const skin = new THREE.Mesh(ico, M.glass); skin.position.set(dc[0], dy + 2, dc[1]); skin.renderOrder = 3; root.add(skin);
  const edges = new THREE.EdgesGeometry(ico), ep = edges.attributes.position, ribs = [];
  for (let i = 0; i < ep.count; i += 2) { const a = new THREE.Vector3().fromBufferAttribute(ep, i), b = new THREE.Vector3().fromBufferAttribute(ep, i + 1); if (a.y > -0.2 && b.y > -0.2) ribs.push([a, b]); }
  const rib = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.07, 0.07, 1, 5), M.bronze, ribs.length);
  const mm = new THREE.Matrix4(), up = new THREE.Vector3(0, 1, 0);
  ribs.forEach(([a, b], i) => { const mid = a.clone().add(b).multiplyScalar(0.5); const dir = b.clone().sub(a); const q = new THREE.Quaternion().setFromUnitVectors(up, dir.clone().normalize()); mm.compose(mid.add(new THREE.Vector3(dc[0], dy + 2, dc[1])), q, new THREE.Vector3(1, dir.length(), 1)); rib.setMatrixAt(i, mm); });
  rib.castShadow = true; root.add(rib);
  // 用裁切平面把下半球切掉
  const cut = new THREE.Plane(new THREE.Vector3(0, 1, 0), -(dy + 2));
  skin.material = M.glass.clone(); skin.material.clippingPlanes = [cut];
  const df = box(dr * 2 - 0.4, 0.2, dr * 2 - 0.4, M.marble, dc[0], dy + 0.5, dc[1], root);
  const deskR = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.55, 8, 40, Math.PI * 1.3), M.marble); deskR.rotation.x = Math.PI / 2; deskR.rotation.z = Math.PI * 0.85; deskR.position.set(dc[0], dy + 1.4, dc[1]); deskR.castShadow = true; root.add(deskR);
  for (let i = 0; i < 9; i++) { const a = Math.PI * (0.85 + i * 0.16); const s = box(1.1, 0.65, 0.06, M.screenGlow, dc[0] + Math.cos(a) * 3.7, dy + 2.2, dc[1] + Math.sin(a) * 3.7, root); s.lookAt(dc[0], dy + 2.2, dc[1]); NIGHT.glow.push(s); }
  place(root, 'seadogs_compass', { pos: [dc[0] + 7, dy + 0.6, dc[1] - 5], height: 1.4 });
  warmLight(root, dc[0], dy + 7, dc[1], 40, 20);
  const fpDrift = { group: { position: new THREE.Vector3(dc[0], dy, dc[1]) }, x: dc[0], z: dc[1], w: dr * 2, d: dr * 2, floorY: dy + 0.6, roof: null };
  const dSeats = []; for (let i = 0; i < 6; i++) { const a = Math.PI * (0.95 + i * 0.22); dSeats.push({ x: dc[0] + Math.cos(a) * 5.4, y: dy + 0.6, z: dc[1] + Math.sin(a) * 5.4, r: -a - Math.PI / 2 }); }
  HALLS.push({ id: 'drift', name: '漂價廳', sub: '操盤研究室', dept: 'fin', p: fpDrift, center: [dc[0], dy, dc[1]], view: [dc[0] + 4, dy + 15, dc[1] + 20], seats: dSeats, skin });

  // ── 左翼辦公館
  const atelier = pavilion(root, { x: -84, z: -62, y: T3, w: 26, d: 16, h: 5.2, roof: 'glass', floor: M.granite });
  ['potted_plant_02', 'potted_plant_04', 'potted_plant_02'].forEach((m, i) => place(root, m, { pos: [-94 + i * 9, atelier.floorY, -56], height: 1.8 }));
  HALLS.push({ id: 'atelier', name: '繪籤館', sub: '繪籤房', dept: 'design', p: atelier, center: [-84, atelier.floorY, -62], view: [-84, atelier.floorY + 13, -38], seats: await desks(atelier.group, atelier, 6, { cols: 3 }) });

  const forge = pavilion(root, { x: -48, z: -62, y: T3, w: 24, d: 16, h: 4.8, walls: 'solid', wallMat: M.charred, roofH: 5.5 });
  // 正面整片玻璃（把南面的實牆換成玻璃）
  forge.group.children.filter(c => c.isMesh && Math.abs(c.position.z - 8) < 0.01 && c.material === M.charred).forEach(c => { c.material = M.glass; c.castShadow = false; });
  HALLS.push({ id: 'forge', name: '墨工館', sub: '墨工房', dept: 'rnd', p: forge, center: [-48, forge.floorY, -62], view: [-48, forge.floorY + 13, -38], seats: await desks(forge.group, forge, 4, { cols: 2, screens: true }) });

  const pilot = pavilion(root, { x: -84, z: -30, y: T3, w: 30, d: 12, h: 4.4, roofH: 5 });
  const tbl = box(8, 0.9, 2.6, M.cedar, -84, pilot.floorY + 0.45, -30, root);
  const tsc = box(6.6, 0.05, 1.8, M.screenGlow, -84, pilot.floorY + 0.93, -30, root); NIGHT.glow.push(tsc);
  place(root, 'Sofa_01', { pos: [-96, pilot.floorY, -30], width: 3, rotY: Math.PI / 2 });
  HALLS.push({ id: 'pilot', name: '引航館', sub: '引航室', dept: 'project', p: pilot, center: [-84, pilot.floorY, -30], view: [-84, pilot.floorY + 12, -8],
    seats: [[-87, -28], [-81, -28], [-87, -32], [-81, -32]].map(([x, z]) => ({ x, y: pilot.floorY, z, r: z > -30 ? Math.PI : 0 })) });

  // ── 契檯館：前院西側
  const contract = pavilion(root, { x: -38, z: 22, y: T2, w: 22, d: 14, h: 5, walls: 'solid', wallMat: M.plaster, roofH: 6 });
  contract.group.children.filter(c => c.isMesh && Math.abs(c.position.z - 7) < 0.01 && c.material === M.plaster).forEach(c => { c.material = M.glass; c.castShadow = false; });
  const scale = new THREE.Group(); scale.position.set(-38, contract.floorY, 22); root.add(scale);
  box(0.25, 3.4, 0.25, M.bronze, 0, 1.7, 0, scale); box(3.2, 0.12, 0.12, M.bronze, 0, 3.3, 0, scale);
  [-1.5, 1.5].forEach(sx => { const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.4, 0.12, 24), M.bronze); pan.position.set(sx, 2.2, 0); pan.castShadow = true; scale.add(pan); });
  box(1.4, 1.4, 1.4, M.marble, 0, 0.7, 0, scale);
  HALLS.push({ id: 'contract', name: '契檯館', sub: '契檯', dept: 'intel', p: contract, center: [-38, contract.floorY, 22], view: [-38, contract.floorY + 12, 44], seats: await desks(contract.group, contract, 3, { cols: 3, margin: 3.5 }) });

  // ── 驗圖館：石垣上的城樓（兩層屋頂）
  const audit = pavilion(root, { x: -48, z: 52, y: T2, w: 18, d: 14, h: 5.5, walls: 'solid', wallMat: M.plaster, roofH: 4.2, overhang: 2 });
  audit.group.children.filter(c => c.isMesh && Math.abs(c.position.z - 7) < 0.01 && c.material === M.plaster).forEach(c => { c.material = M.glass; c.castShadow = false; });
  const up2 = pavilion(root, { x: -48, z: 52, y: T2 + 7.4, w: 11, d: 9, h: 3.4, walls: 'solid', wallMat: M.plaster, plinth: 0.3, roofH: 4.5, overhang: 1.8 });
  const auditSeats = await desks(audit.group, audit, 7, { cols: 4, margin: 2.4 });
  HALLS.push({ id: 'audit', name: '驗圖館', sub: '驗圖檯', dept: 'quality', p: audit, extraRoof: up2, center: [-48, audit.floorY, 52], view: [-48, audit.floorY + 13, 74], seats: auditSeats });

  // ── 茶室：錦鯉池上的茅草亭
  const pond = box(30, 0.5, 20, M.koi, 46, T2 + 0.05, 6, root); pond.receiveShadow = true;
  const tea = pavilion(root, { x: 46, z: 6, y: T2, w: 7, d: 7, h: 3, walls: 'shoji', roof: 'thatch', plinth: 0.8, floor: M.tatami, overhang: 1.6 });
  place(root, 'tea_set_01', { pos: [46, tea.floorY + 0.02, 6], width: 0.9 });
  box(2.4, 0.18, 1.6, M.hinoki, 33, T2 + 0.6, 6, root);   // 橋
  HALLS.push({ id: 'tea', name: '茶室', sub: '錦鯉池上', p: tea, center: [46, tea.floorY, 6], view: [46, tea.floorY + 9, 20], rest: [[44.6, 6], [47.4, 6], [46, 4.6], [46, 7.4]].map(([x, z]) => ({ x, y: tea.floorY, z, r: Math.atan2(46 - x, 6 - z) })) });

  // ── 健身房：玻璃盒＋平屋頂
  const gym = pavilion(root, { x: 102, z: 2, y: T2, w: 26, d: 14, h: 4.6, roof: 'flat', floor: M.darkwood, overhang: 2.5 });
  for (let i = 0; i < 4; i++) box(0.6, 2.2, 1.6, M.blackMetal, 92 + i * 4.5, gym.floorY + 1.1, -3, root);
  for (let i = 0; i < 3; i++) box(2.2, 0.5, 0.7, M.blackMetal, 96 + i * 5, gym.floorY + 0.4, 4, root);
  HALLS.push({ id: 'gym', name: '健身房', sub: '懸崖玻璃屋', p: gym, center: [102, gym.floorY, 2], view: [102, gym.floorY + 11, 24], rest: [[92, 0], [97, 3], [104, 0], [110, 4]].map(([x, z]) => ({ x, y: gym.floorY, z, r: 0 })) });

  // ── 無邊際泳池
  const pool = new THREE.Group(); pool.position.set(108, T2, 40); root.add(pool);
  box(48, 1.4, 16, M.whiteMarble, 0, -0.5, 0, pool);
  const pw = box(44, 0.2, 11, M.pool, 0, 0.05, 0.6, pool); pw.receiveShadow = true; pw.castShadow = false;
  box(48, 6, 1, M.whiteMarble, 0, -3.5, 8, pool);   // 懸挑出去的池壁
  for (let i = 0; i < 5; i++) place(root, 'outdoor_table_chair_set_01', { pos: [90 + i * 8, T2 + 0.2, 31], width: 2.2 });
  HALLS.push({ id: 'pool', name: '泳池露台', sub: '無邊際泳池', p: { x: 108, z: 40, w: 48, d: 16, floorY: T2 + 0.2, group: pool, roof: null }, center: [108, T2, 40], view: [108, T2 + 12, 66], rest: [[90, 31], [98, 31], [106, 31], [114, 31], [122, 31]].map(([x, z]) => ({ x, y: T2 + 0.2, z: z - 1.5, r: Math.PI })) });

  // ── 客房＋湯屋
  const guest = pavilion(root, { x: 106, z: -64, y: T3, w: 32, d: 16, h: 4.2, walls: 'shoji', floor: M.tatami, roofH: 6 });
  for (let i = 0; i < 3; i++) place(root, 'ArmChair_01', { pos: [96 + i * 10, guest.floorY, -60], height: 1 });
  const onsen = new THREE.Group(); onsen.position.set(128, T3, -34); root.add(onsen);
  const ob = new THREE.Mesh(new THREE.CylinderGeometry(6, 6.4, 1.2, 28), M.rock); ob.position.y = 0.3; ob.receiveShadow = true; onsen.add(ob);
  const ow = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.2, 0.2, 28), M.pool); ow.position.y = 0.85; onsen.add(ow);
  HALLS.push({ id: 'guest', name: '客房・湯屋', sub: '右翼', p: guest, center: [106, guest.floorY, -64], view: [112, guest.floorY + 14, -34], rest: [[96, -62], [106, -62], [116, -62], [126, -36], [130, -32]].map(([x, z]) => ({ x, y: z > -40 ? T3 + 0.9 : guest.floorY, z, r: 0 })) });

  // ── 前院銅門
  [-6, 6].forEach(sx => box(1.6, 7, 1.6, M.bronze, sx, T2 + 3.5, 38, root));
  box(14, 1, 1.4, M.bronze, 0, T2 + 7.2, 38, root);

  return { root, halls: HALLS };
}

/* 燈籠與路燈：沿著道路 */
export async function lanterns(scene, spots) {
  for (const [x, y, z] of spots) {
    await place(scene, 'wooden_lantern_01', { pos: [x, y, z], height: 1.6 });
    const glow = box(0.32, 0.32, 0.32, M.warmGlow, x, y + 1.05, z, scene); glow.castShadow = false; NIGHT.glow.push(glow);
  }
}
