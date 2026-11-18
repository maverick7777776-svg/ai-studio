// 建築：主屋、七個辦公館、茶室、健身房、泳池、客房湯屋
import * as THREE from 'three';
import { M, box, place, hipRoof, worldUV, fbm } from './kit.js';
import { LV, groundY, inPoly, P1 } from './island.js';
import { F, desk, monitor, laptop, bookcase, painting, diningTable, workbench, draftingTable, pendant } from './furn.js';
import { PAINT, ANIM, screenMat } from './screens.js';
import { K, cyl, bed, nightstand, wardrobe, bigCoffeeTable, fireplace, treadmill, spinBike, rower, powerRack, cableTower, dumbbellRack, weightBench, gymAccessories, yogaMat, towelShelf, sunLounger, umbrella, towelStack, waterSurface, holoTable } from './furn2.js';

export const HALLS = [];      // { id, name, sub, dept, center, size, roof, floorY, seats:[{x,y,z,r}], rest:[...], cam }
const lights = [];            // 室內暖光的位置（夜晚由主程式的燈池照亮）
export const NIGHT = { glow: [], lights };

/* 一座亭館：石台基、緣側、柱、玻璃或障子、天花、屋頂 */
function pavilion(parent, o) {
  const { x, z, y, w, d, h = 4.4, plinth = 0.9, floor = M.hinoki, walls = 'glass', roof = 'hip', overhang = 2.4, roofH = null, wallMat = null, rotY = 0, plaque: plq = null, lanterns: lant = true } = o;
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
  lights.push({ parent: g, at: new THREE.Vector3(0, fy + h - 1, 0), dist: Math.max(w, d) * 1.4, on: Math.max(w, d) * 18 });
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
  // 實牆外面加一層木格柵（日式「格子」），近看才不會是一片平板
  if (walls === 'solid') {
    const sp = 0.32, nX = Math.floor(w / sp), nZ = Math.floor(d / sp), slatH = h - 0.7;
    const slats = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, slatH, 0.07), M.post, (nX + nZ) * 2), mm = new THREE.Matrix4(); let k = 0;
    for (let i = 0; i < nX; i++) for (const sz of [-1, 1]) { mm.makeTranslation(-w / 2 + (i + 0.5) * sp, fy + 0.25 + slatH / 2, sz * (d / 2 + 0.13)); slats.setMatrixAt(k++, mm); }
    for (let j = 0; j < nZ; j++) for (const sx of [-1, 1]) { mm.makeTranslation(sx * (w / 2 + 0.13), fy + 0.25 + slatH / 2, -d / 2 + (j + 0.5) * sp); slats.setMatrixAt(k++, mm); }
    slats.count = k; slats.castShadow = true; g.add(slats); sides.push({ m: slats, ox: 0, oz: 0, slats: true });
  }
  // 緣側欄杆（低矮木欄）
  { const ry = plinth + 0.75, ex = w / 2 + 1.25, ez = d / 2 + 1.25;
    for (const sz of [-1, 1]) box(w + 2.5, 0.08, 0.1, M.darkwood, 0, ry, sz * ez, g);
    for (const sx of [-1, 1]) box(0.1, 0.08, d + 2.5, M.darkwood, sx * ex, ry, 0, g);
    const nP = Math.round(w / 1.8), pm = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 0.62, 0.1), M.darkwood, (nP + 1) * 2 + Math.round(d / 1.8) * 2 + 2), mm = new THREE.Matrix4(); let k = 0;
    for (let i = 0; i <= nP; i++) for (const sz of [-1, 1]) { const px = -ex + 2 * ex * i / nP; if (sz > 0 && Math.abs(px) < 1.6) continue; mm.makeTranslation(px, plinth + 0.45, sz * ez); pm.setMatrixAt(k++, mm); }
    for (let j = 1; j < Math.round(d / 1.8); j++) for (const sx of [-1, 1]) { mm.makeTranslation(sx * ex, plinth + 0.45, -ez + 2 * ez * j / Math.round(d / 1.8)); pm.setMatrixAt(k++, mm); }
    pm.count = k; g.add(pm);
  }
  // 屋簷下的紙燈籠（夜裡會亮）
  if (lant) for (const sx of [-1, 1]) {
    const lx = sx * (w / 2 + 0.6), lz = d / 2 + 0.9, ly = fy + h - 0.7;
    box(0.03, 0.5, 0.03, M.blackMetal, lx, ly + 0.55, lz, g);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.6, 14), M.paper); c.position.set(lx, ly, lz); g.add(c); NIGHT.glow.push(c);
    box(0.4, 0.06, 0.4, M.blackMetal, lx, ly + 0.33, lz, g); box(0.4, 0.06, 0.4, M.blackMetal, lx, ly - 0.33, lz, g);
  }
  // 扁額：門楣上的館名木匾
  if (plq) { const pl = plaque(plq); pl.position.set(o.plaqueX || 0, fy + h + 0.15, d / 2 + 0.32); g.add(pl); }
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

/* 扁額：深色木板、金字館名（畫在畫布上） */
function plaque(text) {
  const c = document.createElement('canvas'); c.width = 128 * Math.max(2, text.length); c.height = 160; const x = c.getContext('2d');
  x.fillStyle = '#2a1c14'; x.fillRect(0, 0, c.width, c.height);
  x.strokeStyle = '#b48a4a'; x.lineWidth = 10; x.strokeRect(8, 8, c.width - 16, c.height - 16);
  x.fillStyle = '#e2bf72'; x.font = 'bold 104px "Noto Serif TC","Songti TC","PMingLiU","Source Han Serif TC",serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(text, c.width / 2, c.height / 2 + 6);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const wdt = 0.55 * Math.max(2, text.length);
  const g = new THREE.Group();
  const face = new THREE.Mesh(new THREE.PlaneGeometry(wdt, 0.7), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, metalness: 0.15 })); face.position.z = 0.06; g.add(face);
  const back = new THREE.Mesh(new THREE.BoxGeometry(wdt + 0.1, 0.8, 0.1), M.charred); g.add(back);
  return g;
}

/* 室內：在館裡排座位（桌＋椅），回傳每個座位的世界座標 */
/* 室內：在館裡排座位（木桌＋真螢幕＋椅子），回傳每個座位的世界座標。人站在桌子 +z 那一側面向桌子 */
export async function desks(g, p, n, { cols = 3, margin = 3, gapX = null, gapZ = null, cx = 0, cz = 0, screen = 'code', two = true, w = 1.8, props = [], chair = 'modern_arm_chair_01' } = {}) {
  const seats = [], rows = Math.ceil(n / cols), fy = p.floorY - p.group.position.y;
  const sx = gapX ?? (cols === 1 ? 0 : Math.min(4.2, (p.w - margin * 2) / (cols - 1))), sz = gapZ ?? (rows === 1 ? 0 : Math.min(4.6, (p.d - margin * 2) / (rows - 1)));
  for (let k = 0; k < n; k++) {
    const c = k % cols, r = Math.floor(k / cols);
    const lx = cx + (c - (cols - 1) / 2) * sx, lz = cz + (r - (rows - 1) / 2) * sz;
    desk(g, lx, fy, lz, 0, { w });
    const P = PAINT[screen], key = s => screen + (k % 3) + s, paint = typeof P === 'function' && P.length === 1 ? P(k + 1) : P;
    if (two) { monitor(g, lx - 0.36, fy + 0.76, lz - 0.2, 0.18, key('a'), paint); monitor(g, lx + 0.36, fy + 0.76, lz - 0.2, -0.18, key('b'), typeof P === 'function' && P.length === 1 ? P(k + 7) : paint); }
    else monitor(g, lx, fy + 0.76, lz - 0.2, 0, key('a'), paint, { w: 0.8, h: 0.46 });
    place(g, 'desk_lamp_arm_01', { pos: [lx - w / 2 + 0.18, fy + 0.76, lz - 0.22], height: 0.5, rotY: 0.6 });
    if (props.length) place(g, props[k % props.length], { pos: [lx + w / 2 - 0.25, fy + 0.76, lz + 0.1], width: 0.28, rotY: k });
    place(g, chair, { pos: [lx, fy, lz + 0.9], height: 0.95, rotY: Math.PI });
    seats.push({ x: p.x + lx, y: p.floorY, z: p.z + lz + 0.85, r: Math.PI });
  }
  return seats;
}
function warmLight(parent, x, y, z, intensity = 40, dist = 18) {
  // 不直接放 PointLight：每多一盞燈，所有材質都要多算一次。這裡只記位置，主程式用固定幾盞燈輪流照最近的地方
  lights.push({ parent, at: new THREE.Vector3(x, y, z), dist, on: intensity * 8 });
}
function restSpots(p, n, inset = 3) {
  const out = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; out.push({ x: p.x + Math.cos(a) * (p.w / 2 - inset) * 0.6, y: p.floorY, z: p.z + Math.sin(a) * (p.d / 2 - inset) * 0.6, r: a + Math.PI }); } return out;
}

/* 室內佈置小件：長花台、休息角、大牆面螢幕、站立吧檯 */
export function planterRow(root, x, y, z, len, r = 0) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = r; root.add(g);
  box(len, 0.55, 0.6, F.walnut, 0, 0.275, 0, g); box(len - 0.1, 0.04, 0.5, M.gravel, 0, 0.56, 0, g);
  const n = Math.max(2, Math.round(len / 1.1)); for (let i = 0; i < n; i++) place(g, i % 2 ? 'calathea_orbifolia_01' : 'anthurium_botany_01', { pos: [-len / 2 + (i + 0.5) * len / n, 0.56, 0], height: 0.9, rotY: i * 1.7 });
  return g;
}
export function loungeNook(root, x, y, z, r = 0, rugC = 0x3a3330) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = r; root.add(g);
  const rg = box(4.4, 0.03, 3.6, new THREE.MeshStandardMaterial({ color: rugC, roughness: 1 }), 0, 0.015, 0, g); rg.castShadow = false;
  place(g, 'sofa_02', { pos: [0, 0, -1.1], width: 2.6 });
  place(g, 'GreenChair_01', { pos: [-1.4, 0, 0.9], height: 0.95, rotY: Math.PI * 0.8 }); place(g, 'GreenChair_01', { pos: [1.4, 0, 0.9], height: 0.95, rotY: -Math.PI * 0.8 });
  place(g, 'coffee_table_round_01', { pos: [0, 0, 0], height: 0.45 }); place(g, 'ceramic_vase_02', { pos: [0.15, 0.45, 0], height: 0.32 });
  place(g, 'potted_plant_02', { pos: [1.9, 0, -1.4], height: 1.4 });
  return g;
}
export function wallScreen(root, x, y, z, r, key, paint, w = 3.6, h = 2.0) { return monitor(root, x, y, z, r, key, paint, { w, h, arm: 0 }); }
export function standBar(root, x, y, z, len, r = 0, stools = 4) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = r; root.add(g);
  box(len, 0.06, 0.6, F.walnut, 0, 1.05, 0, g); for (const s of [-1, 1]) box(0.06, 1.02, 0.5, M.blackMetal, s * (len / 2 - 0.1), 0.51, 0, g);
  for (let i = 0; i < stools; i++) place(g, 'bar_chair_round_01', { pos: [-len / 2 + (i + 0.5) * len / stools, 0, 0.6], height: 1.0, rotY: Math.PI });
  return g;
}

export async function buildArchitecture(scene) {
  const root = new THREE.Group(); scene.add(root);
  const T3 = LV.l3, T2 = LV.l2;

  // ── 主屋：書房（西）＋客廳餐廳（東），雙層挑高、大屋頂
  const main = pavilion(root, { x: 22, z: -60, y: T3, w: 78, d: 28, h: 7.5, plinth: 1.4, overhang: 4, roofH: 13, floor: M.marble, plaque: '萬錨行', plaqueX: 8 });
  // 中間隔牆（檜木）
  box(0.4, 7.2, 26, M.cedar, 8, main.floorY + 3.6, -60, root);
  const fyS = main.floorY, P = (name, x, y, z, o = {}) => place(root, name, { pos: [x, y, z], ...o });
  const rug = (w, d, x, y, z, c) => { const r = box(w, 0.03, d, new THREE.MeshStandardMaterial({ color: c, roughness: 1 }), x, y + 0.02, z, root); r.castShadow = false; r.receiveShadow = true; };
  const plinth = (x, z, w = 1.1, h = 1.1) => box(w, h, w, M.marble, x, fyS + h / 2, z, root);

  /* ===== 書房（行主陽台）：整面到頂的書牆、行主的胡桃木大桌、沙盤、閱讀角、棋角 ===== */
  for (let i = 0; i < 8; i++) bookcase(root, -15.1 + i * 2.95, fyS, -73.4, 0, { w: 2.9, h: 6.6, n: 13, fill: 0.95 });
  // 圖書梯：滑軌＋斜靠的梯子
  box(23.6, 0.05, 0.05, M.bronze, -3.3, fyS + 5.2, -72.95, root);
  { const lad = new THREE.Group(); lad.position.set(-9.5, fyS, -72.4); lad.rotation.x = -0.13; root.add(lad);
    for (const sx of [-0.25, 0.25]) box(0.05, 5.4, 0.05, F.walnut, sx, 2.7, 0, lad); for (let k = 0; k < 16; k++) box(0.5, 0.03, 0.04, F.walnut, 0, 0.3 + k * 0.32, 0, lad); }
  // 行主的大桌（胡桃木＋皮革桌墊＋黃銅把手），人坐在書牆那一側面向全室
  desk(root, -4, fyS, -66.1, Math.PI, { w: 3.2, d: 1.3, pedestal: true });
  P('chinese_armchair', -4, fyS, -67.5, { height: 1.25 });
  monitor(root, -4.6, fyS + 0.76, -65.75, Math.PI + 0.12, 'study-taiex', PAINT.taiex, { w: 0.9, h: 0.52, arm: 0.22 });
  laptop(root, -3.1, fyS + 0.76, -66.25, Math.PI - 0.25, 'study-kanban', PAINT.kanban);
  P('desk_lamp_arm_01', -5.4, fyS + 0.76, -66.4, { height: 0.55, rotY: 2.4 });
  P('seadogs_compass', -2.9, fyS + 0.76, -65.75, { height: 0.12 });
  P('pocket_watch', -3.5, fyS + 0.76, -65.6, { width: 0.08 });
  P('mantel_clock_01', -5.35, fyS + 0.76, -65.65, { height: 0.32, rotY: Math.PI });
  P('binder_notebook', -2.9, fyS + 0.76, -66.6, { width: 0.32, rotY: 0.3 });
  P('chinese_chandelier', -4, fyS + 5.6, -66, { height: 1.5 });
  rug(8, 6, -4, fyS, -65.5, 0x3a2620);
  // 沙盤桌：胡桃木框＋四腳，上面是萬錨島立體地形
  box(7, 0.12, 4.4, F.walnut, -4, fyS + 0.84, -55, root);
  // 外框高出地形一截（原本銅框和海面在同一高度，會一直閃）
  for (const s of [-1, 1]) { box(7.1, 0.16, 0.3, F.walnut, -4, fyS + 0.98, -55 + s * 2.1, root); box(0.3, 0.16, 4.5, F.walnut, -4 + s * 3.4, fyS + 0.98, -55, root); }
  for (const s of [-1, 1]) { box(7.1, 0.02, 0.32, M.bronze, -4, fyS + 1.07, -55 + s * 2.1, root); box(0.32, 0.02, 4.5, M.bronze, -4 + s * 3.4, fyS + 1.07, -55, root); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.16, 0.78, 0.16, F.walnut, -4 + sx * 3.3, fyS + 0.39, -55 + sz * 2.0, root);
  { const geo = new THREE.PlaneGeometry(6.4, 3.8, 96, 56); geo.rotateX(-Math.PI / 2);
    const pp = geo.attributes.position, col = [];
    for (let i = 0; i < pp.count; i++) {
      const x = pp.getX(i), z = pp.getZ(i), ex = (x / 3.2), ez = (z / 1.9);
      const r = Math.hypot(ex * 1.05, ez * 1.25) + (fbm(x * 1.6, z * 1.6, 3) - 0.5) * 0.35;
      const hgt = r < 0.82 ? 0.05 + (r < 0.62 ? 0.08 : 0) + (r < 0.45 && ez < 0.1 ? 0.07 : 0) : 0;
      pp.setY(i, hgt);
      const c = new THREE.Color(r >= 0.82 ? 0x1f5d74 : r > 0.76 ? 0xc9b48a : r < 0.45 && ez < 0.1 ? 0x9a9690 : 0x4f6a3a); col.push(c.r, c.g, c.b);
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
    const terr = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, emissive: 0x0e3442, emissiveIntensity: 0 }));
    terr.position.set(-4, fyS + 0.93, -55); terr.material.polygonOffset = true; terr.material.polygonOffsetFactor = -1; terr.receiveShadow = true; root.add(terr); NIGHT.glow.push(terr);
    for (const [px, pz] of [[-5.2, -55.6], [-3.4, -55.8], [-2.2, -54.6], [-5.8, -54.4]]) box(0.12, 0.14, 0.1, M.bronze, px, fyS + 1.1, pz, root);
  }
  P('lantern_chandelier_01', -4, fyS + 5.4, -55, { height: 1.4 });
  P('vintage_binocular', -1.2, fyS + 0.96, -53.3, { width: 0.3, rotY: 0.6 });
  // 西牆：海圖、帆船模型、鯨魚銅像、太刀架
  painting(root, -16.7, fyS + 3.4, -62, Math.PI / 2, 'chart', 3.6, 2.3);
  P('chinese_console_table', -16.2, fyS, -56, { width: 2.4, rotY: Math.PI / 2 });
  P('dutch_ship_medium', -16.2, fyS + 0.92, -56, { width: 1.4, rotY: Math.PI / 2 });
  plinth(-15, -67.5); P('bronze_whale_statue', -15, fyS + 1.1, -67.5, { width: 1.1, rotY: Math.PI / 2 });
  P('chinese_console_table', -16.2, fyS, -50.5, { width: 2.2, rotY: Math.PI / 2 }); P('katana_stand_01', -16.2, fyS + 0.92, -50.5, { width: 0.9, rotY: Math.PI / 2 });
  // 隔牆書房側：水墨大畫、落地鐘、胸像
  painting(root, 7.75, fyS + 3.6, -60, -Math.PI / 2, 'ink', 5, 3);
  P('vintage_grandfather_clock_01', 7.2, fyS, -68.5, { height: 2.4, rotY: -Math.PI / 2 });
  plinth(6.6, -51.5, 0.9, 1.1); P('marble_bust_01', 6.6, fyS + 1.1, -51.5, { height: 0.75, rotY: -Math.PI / 2 });
  // 閱讀角（西南）：搖椅、高邊桌、油燈、發財樹
  P('Rockingchair_01', -13.5, fyS, -49.5, { height: 1.1, rotY: 0.6 }); P('side_table_tall_01', -12.2, fyS, -48.8, { height: 0.7 });
  P('vintage_oil_lamp', -12.2, fyS + 0.7, -48.8, { height: 0.35 }); P('pachira_aquatica_01', -15.5, fyS, -47.8, { height: 2.2 });
  rug(4, 3, -13.5, fyS, -49.5, 0x5a3a2a);
  // 棋角（東南）
  P('coffee_table_round_01', 3, fyS, -49.5, { height: 0.6 }); P('chess_set', 3, fyS + 0.6, -49.5, { width: 0.48 });
  P('GreenChair_01', 1.6, fyS, -49.5, { height: 0.95, rotY: Math.PI / 2 }); P('GreenChair_01', 4.4, fyS, -49.5, { height: 0.95, rotY: -Math.PI / 2 });
  P('calathea_orbifolia_01', 5.6, fyS, -47.8, { height: 1.1 }); P('anthurium_botany_01', -9, fyS, -47.8, { height: 1.2 });
  // 補滿：西側窗邊會客角、前窗花台、地球儀與古董櫃
  loungeNook(root, -12.2, fyS, -60.5, Math.PI / 2, 0x3a2a24);
  for (const x of [-11, 3]) planterRow(root, x, fyS, -46.9, 5);
  P('vintage_cabinet_01', 6.9, fyS, -58, { height: 1.9, rotY: -Math.PI / 2 }); P('vintage_video_camera', 2.6, fyS, -61.8, { height: 1.4, rotY: -0.6 });
  rug(10, 7, -4, fyS, -55, 0x2c2420);
  warmLight(root, -4, fyS + 6, -62, 60, 26);

  /* ===== 客廳：面向壁爐主牆的 U 型沙發區（主沙發＋兩側沙發＋兩張單椅），中間 3.6 米洞石大茶几 ===== */
  const LX = 22;
  rug(12, 9.5, LX, fyS, -64.5, 0x4a3026); rug(9, 6.6, LX, fyS + 0.01, -64.5, 0x6b5442);
  P('sofa_03', LX, fyS, -60.4, { width: 3.6, rotY: Math.PI });                       // 主沙發，背對落地窗、面向壁爐
  P('sofa_03', LX - 4.6, fyS, -64.6, { width: 3.2, rotY: Math.PI / 2 }); P('sofa_03', LX + 4.6, fyS, -64.6, { width: 3.2, rotY: -Math.PI / 2 });
  for (const s of [-1, 1]) P('mid_century_lounge_chair', LX + s * 2.4, fyS, -68.7, { height: 1, rotY: -s * 0.35 });
  bigCoffeeTable(root, LX, fyS, -64.6, 0, { w: 3.6, d: 1.6 });
  P('ceramic_vase_02', LX + 1.1, fyS + 0.45, -64.8, { height: 0.5 }); P('brass_candleholders', LX - 0.7, fyS + 0.45, -64.3, { height: 0.3 }); P('wooden_bowl_01', LX + 0.4, fyS + 0.45, -64.2, { width: 0.42 });
  P('throw_pillows_01', LX, fyS + 0.5, -60.2, { width: 1.6, rotY: Math.PI });
  for (const [x, z] of [[LX - 4.6, -62], [LX + 4.6, -62], [LX - 4.6, -67.2], [LX + 4.6, -67.2]]) { P('side_table_01', x, fyS, z, { height: 0.55 }); P('vintage_oil_lamp', x, fyS + 0.55, z, { height: 0.38 }); }
  P('Chandelier_02', LX, fyS + 4.6, -64.5, { height: 2.4 });
  // 主牆：檜木牆板＋線性壁爐＋水墨大畫，兩側書櫃放收藏
  box(15, 6.8, 0.25, M.cedar, LX, fyS + 3.4, -73.3, root);
  fireplace(root, LX, fyS, -72.9, 0, { w: 5 });
  painting(root, LX, fyS + 4.1, -73.1, 0, 'ink', 6.4, 2.8);
  for (const s of [-1, 1]) { const x = LX + s * 5.9; bookcase(root, x, fyS, -72.95, 0, { w: 2.6, h: 4.2, n: 6, fill: 0.5 });
    P('ceramic_vase_03', x - 0.5, fyS + 0.77, -72.9, { height: 0.4 }); P('carved_wooden_elephant', x + 0.6, fyS + 1.45, -72.9, { height: 0.3 }); P('brass_vase_01', x, fyS + 2.15, -72.9, { height: 0.35 }); P('ceramic_pot', x + 0.5, fyS + 2.83, -72.9, { height: 0.3 }); }
  for (const s of [-1, 1]) P('calathea_orbifolia_01', LX + s * 3.4, fyS, -72.4, { height: 1.1 });
  // 隔牆客廳側：金箔畫＋大理石邊几
  painting(root, 8.25, fyS + 3.4, -62, Math.PI / 2, 'gold', 4.2, 2.6);
  P('chinese_console_table', 9, fyS, -62, { width: 2.6, rotY: Math.PI / 2 }); P('brass_vase_01', 9, fyS + 0.92, -61.4, { height: 0.45 }); P('mantel_clock_01', 9, fyS + 0.92, -62.6, { height: 0.32, rotY: Math.PI / 2 });
  // 窗邊看海：兩組躺椅＋圓几，一架鋼琴位改放唱機和音響
  for (const [cx] of [[13], [26]]) { for (const s of [-1, 1]) P('mid_century_lounge_chair', cx + s * 2, fyS, -48.4, { height: 1, rotY: Math.PI }); P('modern_coffee_table_02', cx, fyS, -49.6, { width: 1.3 }); rug(9, 4.5, cx, fyS, -50, 0x2e3a3f); }
  P('pachira_aquatica_01', 9.5, fyS, -48, { height: 2.3 }); P('anthurium_botany_01', 9.5, fyS, -71.5, { height: 1.3 }); P('pachira_aquatica_01', 31, fyS, -48, { height: 2.2 });
  // 客廳與吧檯之間：低矮胡桃木矮櫃＋盆栽（不擋視線，中間留走道）
  for (const z of [-66.6, -55.6]) { box(0.55, 1.0, 4.6, F.walnut, 33, fyS + 0.5, z, root); box(0.6, 0.04, 4.7, M.bronze, 33, fyS + 1.02, z, root);
    P('ceramic_vase_01', 33, fyS + 1.04, z - 1.4, { height: 0.42 }); P('brass_candleholders', 33, fyS + 1.04, z + 1.2, { height: 0.3 }); P('book_encyclopedia_set_01', 33, fyS + 1.04, z, { width: 0.5, rotY: Math.PI / 2 }); }

  loungeNook(root, 39.5, fyS, -58.4, -Math.PI / 2, 0x3b3430); plinth(39.5, -52, 1.2, 1.0); P('bronze_whale_statue', 39.5, fyS + 1.0, -52, { width: 1.4, rotY: 0.4 });

  /* ===== 吧檯與酒牆（客廳和餐廳之間，靠北牆） ===== */
  const BX = 38.4;
  box(8, 1.1, 1.2, M.marble, BX, fyS + 0.55, -70.2, root); box(8.3, 0.08, 1.4, M.bronze, BX, fyS + 1.12, -70.2, root);
  for (let i = 0; i < 4; i++) P('bar_chair_round_01', BX - 2.7 + i * 1.8, fyS, -68.9, { height: 1.05, rotY: Math.PI });
  // 酒牆：胡桃木酒櫃，每層放酒瓶和銅杯
  for (const x of [BX - 3.3, BX, BX + 3.3]) { bookcase(root, x, fyS, -73.5, 0, { w: 3.25, h: 2.8, n: 5, fill: 0 });
    for (let k = 1; k < 5; k++) { P(k % 2 ? 'wine_bottles_01' : 'brass_goblets', x - 0.6 + (k % 2) * 0.4, fyS + 0.09 + k * 0.54, -73.45, { width: k % 2 ? 0.75 : 0.45 }); if (k % 2) P('wine_bottles_01', x + 0.7, fyS + 0.09 + k * 0.54, -73.45, { width: 0.75 }); } }
  P('brass_vase_01', BX - 3, fyS + 1.16, -70.2, { height: 0.4 }); P('tea_set_01', BX + 2.6, fyS + 1.16, -70.2, { width: 0.6 }); P('brass_goblets', BX, fyS + 1.16, -70.2, { width: 0.4 }); P('wine_barrel_01', BX + 5.2, fyS, -72.4, { height: 1.1 });
  for (const x of [BX - 2.5, BX, BX + 2.5]) pendant(root, x, fyS + 7.4, -70.2, 4.6);

  /* ===== 餐廳：十四人長桌（7.8 米黑大理石）、兩盞水晶燈、餐邊櫃 ===== */
  const DX = 48;
  diningTable(root, DX, fyS, -60, Math.PI / 2, { w: 7.8, d: 1.8 });
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) P('dining_chair_02', DX + s * 1.3, fyS, -63.1 + i * 1.24, { height: 1.05, rotY: s > 0 ? -Math.PI / 2 : Math.PI / 2 });
  P('dining_chair_02', DX, fyS, -64.5, { height: 1.05 }); P('dining_chair_02', DX, fyS, -55.5, { height: 1.05, rotY: Math.PI });
  for (const z of [-62, -58]) P('Chandelier_02', DX, fyS + 4.9, z, { height: 1.9 });
  for (const z of [-62.5, -60, -57.5]) P('brass_candleholders', DX, fyS + 0.78, z, { height: 0.32 });
  for (const z of [-61.3, -58.7]) P('wooden_bowl_01', DX, fyS + 0.78, z, { width: 0.42 });
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const z = -63.1 + i * 1.24; box(0.32, 0.01, 0.42, F.linen, DX + s * 0.62, fyS + 0.785, z, root); P('brass_goblets', DX + s * 0.5, fyS + 0.79, z + 0.2, { width: 0.12 }); }
  rug(6, 10.5, DX, fyS, -60, 0x2c2a2e);
  P('modern_wooden_cabinet', DX, fyS, -72.8, { width: 3.4 }); painting(root, DX, fyS + 3.4, -73.3, 0, 'gold', 3.4, 2);
  for (const s of [-1, 1]) { P('ceramic_vase_03', DX + s * 1.2, fyS + 0.85, -72.7, { height: 0.5 }); }
  // 東端收藏廊：馬雕、貝殼、鏡子、古董櫃
  plinth(58, -55); P('horse_statue_01', 58, fyS + 1.1, -55, { height: 0.9, rotY: -Math.PI / 2 });
  plinth(58, -65); P('lambis_shell', 58, fyS + 1.1, -65, { width: 0.4 });
  plinth(58, -60, 1, 1.2); P('antique_ceramic_vase_01', 58, fyS + 1.2, -60, { height: 0.7 });
  P('ornate_mirror_01', 60.6, fyS + 1.4, -60, { height: 1.9, rotY: -Math.PI / 2 });
  P('chinese_cabinet', 54, fyS, -72.8, { height: 2.2 }); P('chinese_cabinet', 58, fyS, -72.8, { height: 2.2 });
  for (const [x, z] of [[58, -48], [44, -48]]) P('calathea_orbifolia_01', x, fyS, z, { height: 1.2 });
  P('pachira_aquatica_01', 60, fyS, -71.5, { height: 2.3 });
  for (const s of [-1, 1]) P('mid_century_lounge_chair', 52 + s * 2, fyS, -48.4, { height: 1, rotY: Math.PI });
  P('modern_coffee_table_02', 52, fyS, -49.6, { width: 1.3 }); rug(9, 4.5, 52, fyS, -50, 0x2e3a3f);
  warmLight(root, LX, fyS + 6, -63, 70, 30); warmLight(root, DX, fyS + 6, -60, 50, 22); warmLight(root, BX, fyS + 5, -70, 30, 14);
  HALLS.push({ id: 'study', name: '書房', sub: '行主陽台', dept: 'direct', p: main, center: [-4, fyS, -60], view: [-4, fyS + 26, -33],
    seats: [{ x: -4, y: fyS, z: -67.4, r: 0 }, { x: 0.1, y: fyS, z: -55, r: -Math.PI / 2, act: 'stand' }, { x: -8.1, y: fyS, z: -55, r: Math.PI / 2, act: 'stand' }] });   // 沙盤旁沒有椅子，站著看
  HALLS.push({ id: 'living', name: '客廳・餐廳', sub: '主屋', p: main, center: [34, fyS, -60], view: [34, fyS + 28, -32],
    rest: [[22, -60.7, Math.PI], [20.8, -60.7, Math.PI], [23.2, -60.7, Math.PI], [17.7, -64, Math.PI / 2], [26.3, -64, -Math.PI / 2], [46.7, -61.9, Math.PI / 2], [49.3, -61.9, -Math.PI / 2], [46.7, -59.4, Math.PI / 2], [49.3, -58.2, -Math.PI / 2], [37.5, -68.2, Math.PI, 'stand'], [39.3, -68.2, Math.PI, 'stand']].map(([x, z, r, act]) => ({ x, y: fyS, z, r, act: act || 'sit', in: Math.abs(x - 48) < 2 ? 'side' : 'front' })) });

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
  /* 漂價廳＝操盤研究室：畫面直接讀操盤室（trading-room.html）的同一份證交所收盤資料
   * 北側弧形大螢幕牆（加權 K 線、類股熱力圖、市場寬度、漲幅、重大訊息）、六張交易桌各三台螢幕、
   * 中央圓桌投影類股熱力圖、環形跑馬燈。點螢幕牆可打開完整的操盤室。 */
  const fD = dy + 0.6, inward = a => Math.atan2(-Math.cos(a), -Math.sin(a));
  const wall = [['news', 1.18, 2.4, 1.5], ['sectors', 1.34, 2.9, 1.8], ['taiex', 1.5, 3.8, 2.3], ['breadth', 1.66, 2.9, 1.8], ['gainers', 1.82, 2.4, 1.5]];
  wall.forEach(([k, a, w, h]) => { const A = a * Math.PI, R = 9.6, x = dc[0] + Math.cos(A) * R, z = dc[1] + Math.sin(A) * R;
    const m = monitor(root, x, fD, z, inward(A), 'wall-' + k, PAINT[k], { w, h, arm: 1.0 }); m.traverse(o => { o.userData.open = 'trading'; }); });
  box(13, 0.12, 0.6, F.bezel, dc[0], fD + 0.06, dc[1] - 9.4, root);
  // 交易桌：人坐靠中央那側、面向螢幕牆
  const dSeats = [], desksK = [['cards', 'taiex', 'risks'], ['gainers', 'sectors', 'news'], ['breadth', 'taiex', 'cards'], ['risks', 'sectors', 'gainers'], ['news', 'taiex', 'breadth'], ['cards', 'sectors', 'risks']];
  for (let i = 0; i < 6; i++) {
    const a = Math.PI * (0.95 + i * 0.22), r = inward(a), dx = dc[0] + Math.cos(a) * 6.4, dz = dc[1] + Math.sin(a) * 6.4;
    desk(root, dx, fD, dz, r, { w: 2.2, d: 0.85, top: M.marble });
    const g = new THREE.Group(); g.position.set(dx, fD + 0.76, dz); g.rotation.y = r; root.add(g);
    desksK[i].forEach((k, j) => monitor(g, (j - 1) * 0.66, 0, -0.2, (1 - j) * 0.28, 'desk-' + k, PAINT[k], { w: 0.6, h: 0.36, arm: 0.18 }));
    place(g, 'office_notepads', { pos: [0.75, 0, 0.18], width: 0.25 });
    place(root, 'modern_arm_chair_01', { pos: [dc[0] + Math.cos(a) * 5.45, fD, dc[1] + Math.sin(a) * 5.45], height: 0.95, rotY: r + Math.PI });
    dSeats.push({ x: dc[0] + Math.cos(a) * 5.5, y: fD, z: dc[1] + Math.sin(a) * 5.5, r: r + Math.PI });
  }
  // 中央霧圖桌：全息投影類股漲跌柱＋漂島與研究錨釘（立體、會轉，四面都看得到）
  holoTable(root, dc[0], fD, dc[1]);
  // 環形跑馬燈：每檔代號、收盤、漲跌（研究整理用，不是建議）
  { const D = window.TRADING_ROOM, c = document.createElement('canvas'); c.width = 4096; c.height = 64; const x = c.getContext('2d');
    x.fillStyle = '#05080b'; x.fillRect(0, 0, 4096, 64); x.font = 'bold 34px "Noto Sans TC",sans-serif'; x.textBaseline = 'middle';
    let px = 20; const items = D ? [{ name: '加權', close: D.taiex.close, pct: D.taiex.pct }, { name: '櫃買', close: D.otc.close, pct: D.otc.pct }, ...((D.movers && D.movers.gainers) || []), ...(D.cards || []), ...(D.risks || [])] : [];
    for (let rep = 0; rep < 3 && items.length; rep++) for (const it of items) { if (px > 4000) break; x.fillStyle = '#e2bf72'; x.fillText(it.name, px, 32); px += x.measureText(it.name).width + 12;
      x.fillStyle = it.pct > 0 ? '#ff5a5f' : it.pct < 0 ? '#2fc98a' : '#999'; const tx = `${Number(it.close).toLocaleString()} ${it.pct > 0 ? '▲' : it.pct < 0 ? '▼' : ''}${Math.abs(it.pct).toFixed(2)}%`; x.fillText(tx, px, 32); px += x.measureText(tx).width + 50; }
    if (!items.length) { x.fillStyle = '#e2bf72'; x.fillText('萬錨行・漂價廳　等待今日收盤資料', 20, 32); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.set(2, 1);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(dr - 0.08, dr - 0.08, 0.42, 96, 1, true), new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.9, side: THREE.BackSide }));
    band.position.set(dc[0], dy + 1.75, dc[1]); band.userData.screen = 1; root.add(band); ANIM.push(dt => { t.offset.x = (t.offset.x + dt * 0.012) % 1; }); }
  // 擺設：望遠鏡、羅盤、鯊魚銅像、植物、書櫃（研究報告）
  place(root, 'seadogs_compass', { pos: [dc[0] + 7.4, fD, dc[1] + 6.6], height: 1.2 });
    place(root, 'bronze_shark_statue', { pos: [dc[0] - 7.4, fD, dc[1] + 6.6], width: 1.6, rotY: 0.6 });
  for (const a of [0.08, 0.5, 0.92]) place(root, a === 0.5 ? 'pachira_aquatica_01' : 'calathea_orbifolia_01', { pos: [dc[0] + Math.cos(a * Math.PI) * 10.2, fD, dc[1] + Math.sin(a * Math.PI) * 10.2], height: a === 0.5 ? 2.2 : 1.2 });
  bookcase(root, dc[0] + 3.5, fD, dc[1] + 10, Math.PI, { w: 3, h: 1.8, n: 4 }); bookcase(root, dc[0] - 3.5, fD, dc[1] + 10, Math.PI, { w: 3, h: 1.8, n: 4 });
  warmLight(root, dc[0], dy + 7, dc[1], 40, 20);
  const fpDrift = { group: { position: new THREE.Vector3(dc[0], dy, dc[1]) }, x: dc[0], z: dc[1], w: dr * 2, d: dr * 2, floorY: fD, roof: null };
  HALLS.push({ id: 'drift', name: '漂價廳', sub: '操盤研究室', dept: 'fin', p: fpDrift, center: [dc[0], dy, dc[1]], view: [dc[0] + 2, dy + 13, dc[1] + 17], seats: dSeats, skin, open: 'trading' });

  // ── 左翼辦公館

  /* ===== 繪籤館（設計）：六張設計桌兩排、後牆畫冊書櫃與陶器展示、兩端繪圖桌與畫架 ===== */
  const atelier = pavilion(root, { x: -84, z: -62, y: T3, w: 26, d: 16, h: 5.2, roof: 'glass', floor: M.granite, plaque: '繪籤館' });
  const fA = atelier.floorY;
  const aSeats = await desks(atelier.group, atelier, 6, { cols: 3, gapX: 7, gapZ: 5, cz: -1.5, screen: 'design', props: ['ceramic_vase_01', 'stationery_supplies', 'postcard_set_01'] });
  bookcase(root, -94.5, fA, -69.6, 0, { w: 2.9, h: 2.6, n: 5 }); bookcase(root, -91.6, fA, -69.6, 0, { w: 2.9, h: 2.6, n: 5 });
  // 陶器與樣品展示櫃
  for (const x of [-79.6, -76.4]) { bookcase(root, x, fA, -69.6, 0, { w: 3.1, h: 2.6, n: 4, fill: 0.35 });
    P('ceramic_vase_03', x - 0.7, fA + 0.7, -69.55, { height: 0.42 }); P('brass_vase_01', x + 0.6, fA + 1.33, -69.55, { height: 0.32 }); P('ceramic_vase_01', x, fA + 1.96, -69.55, { height: 0.36 }); P('carved_wooden_elephant', x + 0.8, fA + 0.7, -69.55, { height: 0.25 }); }
  P('drawer_cabinet', -86, fA, -69.4, { height: 1.1 }); P('ceramic_pot', -86, fA + 1.1, -69.4, { height: 0.35 });
  draftingTable(root, -95.4, fA, -57, Math.PI / 2); draftingTable(root, -72.6, fA, -57, -Math.PI / 2);
  P('standing_chalkboard_01', -95.6, fA, -65.5, { height: 2, rotY: Math.PI / 2 }); P('standing_chalkboard_01', -72.4, fA, -65.5, { height: 2, rotY: -Math.PI / 2 });
  // 前排中央：打樣大桌（色票、畫冊、樣品）
  workbench(root, -84, fA, -56.4, 0, { w: 3.6, d: 1.3, h: 0.92 });
  P('postcard_set_01', -84, fA + 0.92, -56.3, { width: 0.6 }); P('ceramic_vase_01', -82.8, fA + 0.92, -56.5, { height: 0.35 }); P('Camera_01', -83.3, fA + 0.92, -56.1, { width: 0.18 }); P('anthurium_botany_01', -96.2, fA, -69, { height: 1.3 }); P('pachira_aquatica_01', -71.8, fA, -69, { height: 2.1 });
  rug(16, 8.5, -84, fA, -62.5, 0x2f3a3a);
  for (const x of [-91, -84, -77]) pendant(root, x, fA + 5.2, -62, 2.2);
  // 補滿：後牆設計大螢幕、窗邊花台、前左休息角、前右審稿區（兩台大螢幕＋高腳椅）、色票牆
  wallScreen(root, -84, fA + 1.3, -69.75, 0, 'atelier-wall', PAINT.design(9), 4.2, 2.3);
  for (const x of [-92, -76]) planterRow(root, x, fA, -54.6, 4.4);
  loungeNook(root, -92.4, fA, -57.6, Math.PI / 2, 0x33403a);
  monitor(root, -77.2, fA, -58.6, -0.25, 'atelier-review1', PAINT.design(12), { w: 1.6, h: 0.95, arm: 1.0 }); monitor(root, -75.2, fA, -58.6, 0.25, 'atelier-review2', PAINT.design(15), { w: 1.6, h: 0.95, arm: 1.0 });
  standBar(root, -76.2, fA, -56.2, 3.2, Math.PI, 3);
  for (let i = 0; i < 12; i++) { const c = new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(i / 12, 0.45, 0.5), roughness: 0.8 }); box(0.32, 0.45, 0.02, c, -96.85, fA + 1.3 + Math.floor(i / 6) * 0.55, -66 + (i % 6) * 0.4, root).rotation.y = Math.PI / 2; }
  P('standing_picture_frame_01', -88.6, fA + 0.92, -56.4, { height: 0.35 });
  HALLS.push({ id: 'atelier', name: '繪籤館', sub: '繪籤房', dept: 'design', p: atelier, center: [-84, fA, -62], view: [-84, fA + 13, -38], seats: aSeats });

  /* ===== 墨工館（工程）：雙螢幕工作站、機櫃牆、電子工作檯、休息角 ===== */
  const forge = pavilion(root, { x: -48, z: -62, y: T3, w: 24, d: 16, h: 4.8, walls: 'solid', wallMat: M.charred, roofH: 5.5, plaque: '墨工館' });
  forge.group.children.filter(c => c.isMesh && Math.abs(c.position.z - 8) < 0.01 && c.material === M.charred).forEach(c => { c.material = M.glass; c.castShadow = false; });
  const fF = forge.floorY;
  const fSeats = await desks(forge.group, forge, 4, { cols: 2, gapX: 6, gapZ: 4.6, cz: -1, screen: 'code', props: ['office_notepads', 'binder_notebook'] });
  // 機櫃：黑色機身＋會亮的指示燈面板
  for (let i = 0; i < 3; i++) { const x = -58.6 + i * 0.75; box(0.7, 2.2, 1, F.bezel, x, fF + 1.1, -69.2, root);
    const s = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 2), screenMat('rack', (c, w, h) => { c.fillStyle = '#07090b'; c.fillRect(0, 0, w, h); for (let r = 0; r < 28; r++) { c.fillStyle = '#1a1f25'; c.fillRect(20, 20 + r * 22, w - 40, 16); for (let k = 0; k < 4; k++) { c.fillStyle = ['#2fc98a', '#5ec8f4', '#e2bf72', '#2fc98a'][(r + k) % 4]; c.fillRect(w - 120 + k * 22, 25 + r * 22, 8, 6); } } }, 256, 640));
    s.position.set(x, fF + 1.1, -68.69); s.userData.screen = 1; root.add(s); }
  workbench(root, -40, fF, -68.6, 0, { w: 3.2 });
  P('circuit_board', -41, fF + 0.9, -68.6, { width: 0.4, rotY: 0.3 }); P('retro_multimeter', -39.8, fF + 0.9, -68.5, { height: 0.18 });
  P('industrial_microscope', -38.9, fF + 0.9, -68.7, { height: 0.45 }); P('vintage_radio_transceiver', -41.3, fF + 0.18, -68.6, { width: 0.6 });
  P('steel_frame_shelves_03', -36.8, fF, -64, { height: 2.4, rotY: -Math.PI / 2 }); P('steel_frame_shelves_03', -36.8, fF, -60.4, { height: 2.4, rotY: -Math.PI / 2 });
  P('standing_chalkboard_01', -59, fF, -58.5, { height: 2, rotY: Math.PI / 2 });
  // 休息角：沙發、圓桌、電視和遊戲機
  P('sofa_02', -55.5, fF, -55.6, { width: 2.4, rotY: Math.PI }); P('coffee_table_round_01', -55.5, fF, -57, { height: 0.45 });
  P('boombox', -57.4, fF, -55.4, { width: 0.4 }); P('small_wooden_table_01', -55.5, fF, -59.4, { height: 0.6 });
  P('television_02', -55.5, fF + 0.6, -59.4, { height: 0.55 }); P('gaming_console', -55.3, fF + 0.45, -56.8, { width: 0.3 });
  P('potted_plant_04', -37.2, fF, -55.4, { height: 1.1 }); P('calathea_orbifolia_01', -59.2, fF, -69, { height: 1.1 });
  rug(10, 7.5, -48, fF, -63, 0x24282e);
  for (const x of [-51, -45]) P('hanging_industrial_lamp', x, fF + 4.3, -63, { height: 1 });
  // 補滿：後牆 CI 看板、靠窗站立吧檯、第二座機櫃、3D 列印檯、窗邊花台
  wallScreen(root, -47, fF + 1.4, -69.75, 0, 'forge-wall', PAINT.code(21), 4.4, 2.3);
  standBar(root, -42, fF, -55.2, 5.2, Math.PI, 4);
  for (let i = 0; i < 2; i++) { const x = -56.4 + i * 0.75; box(0.7, 2.2, 1, F.bezel, x, fF + 1.1, -69.2, root); }
  workbench(root, -37.6, fF, -58.2, -Math.PI / 2, { w: 2.0, d: 0.8 }); box(0.5, 0.5, 0.5, F.bezel, -37.6, fF + 1.15, -58.6, root); box(0.4, 0.02, 0.4, M.bronze, -37.6, fF + 1.41, -58.6, root);
  P('chemistry_set', -37.6, fF + 0.9, -57.6, { width: 0.5, rotY: -Math.PI / 2 });
  planterRow(root, -54.5, fF, -69.4, 3, 0); P('potted_plant_04', -52, fF, -55.2, { height: 1.1 });
  P('Ottoman_01', -53.2, fF, -57, { height: 0.42 }); P('Ottoman_01', -57.8, fF, -57, { height: 0.42 });
  HALLS.push({ id: 'forge', name: '墨工館', sub: '墨工房', dept: 'rnd', p: forge, center: [-48, fF, -62], view: [-48, fF + 13, -38], seats: fSeats });

  /* ===== 引航館（專案）：八人會議長桌、牆面看板大螢幕、計畫白板、會客沙發 ===== */
  const pilot = pavilion(root, { x: -84, z: -30, y: T3, w: 30, d: 12, h: 4.4, roofH: 5, plaque: '引航館' });
  const fP = pilot.floorY;
  diningTable(root, -84, fP, -30, 0, { w: 8, d: 2.4 });
  for (const x of [-87, -84, -81]) { P('modern_arm_chair_01', x, fP, -27.6, { height: 0.95, rotY: Math.PI }); P('modern_arm_chair_01', x, fP, -32.4, { height: 0.95 }); }
  P('modern_arm_chair_01', -88.8, fP, -30, { height: 0.95, rotY: Math.PI / 2 }); P('modern_arm_chair_01', -79.2, fP, -30, { height: 0.95, rotY: -Math.PI / 2 });
  for (const [x, z, r] of [[-87, -29.4, Math.PI], [-81, -29.4, Math.PI], [-87, -30.6, 0], [-81, -30.6, 0]]) laptop(root, x, fP + 0.78, z, r + Math.PI, 'pilot-kanban', PAINT.kanban);
  P('clipboard', -84.6, fP + 0.78, -30.2, { width: 0.3 }); P('office_notepads', -83.2, fP + 0.78, -29.8, { width: 0.3 });
  monitor(root, -98.5, fP, -30, Math.PI / 2, 'pilot-wall', PAINT.kanban, { w: 3.6, h: 2.0, arm: 0.9 });
  P('standing_chalkboard_01', -90, fP, -35.2, { height: 2 }); P('standing_chalkboard_01', -78, fP, -35.2, { height: 2 });
  P('Sofa_01', -70.6, fP, -30, { width: 2.8, rotY: -Math.PI / 2 }); P('modern_coffee_table_01', -72.4, fP, -30, { width: 1.2, rotY: Math.PI / 2 });
  P('potted_plant_01', -70.5, fP, -25.5, { height: 1.6 }); P('anthurium_botany_01', -97.6, fP, -25.4, { height: 1.2 });
  for (const x of [-87, -84, -81]) pendant(root, x, fP + 4.4, -30, 1.9);
  // 補滿：北牆實體看板兩面（便利貼）、南側站立討論桌、東側書櫃、窗邊花台
  for (const x of [-90, -78]) { box(4.6, 2.2, 0.06, M.whiteMarble, x, fP + 1.7, -35.75, root);
    for (let i = 0; i < 24; i++) box(0.22, 0.22, 0.01, new THREE.MeshStandardMaterial({ color: [0xf4d35e, 0xf28482, 0x84c5f4, 0x9be3a0][i % 4], roughness: 1 }), x - 1.9 + (i % 6) * 0.75 + (i % 2) * 0.1, fP + 2.4 - Math.floor(i / 6) * 0.45, -35.7, root); }
  standBar(root, -84, fP, -25.2, 4.6, Math.PI, 0); for (const x of [-86, -84, -82]) laptop(root, x, fP + 1.08, -25.2, Math.PI, 'pilot-kanban', PAINT.kanban);
  bookcase(root, -70, fP, -35.6, 0, { w: 2.6, h: 2.4, n: 5 }); planterRow(root, -95, fP, -24.6, 4);
  HALLS.push({ id: 'pilot', name: '引航館', sub: '引航室', dept: 'project', p: pilot, center: [-84, fP, -30], view: [-84, fP + 12, -8],
    seats: [[-87, -27.7], [-81, -27.7], [-87, -32.3], [-81, -32.3]].map(([x, z]) => ({ x, y: fP, z, r: z > -30 ? Math.PI : 0 })) });

  /* ===== 契檯館（合約情報）：後牆整面法典書牆、三張審約桌、天秤、閱覽桌 ===== */
  const contract = pavilion(root, { x: -38, z: 22, y: T2, w: 22, d: 14, h: 5, walls: 'solid', wallMat: M.plaster, roofH: 6, plaque: '契檯館' });
  contract.group.children.filter(c => c.isMesh && Math.abs(c.position.z - 7) < 0.01 && c.material === M.plaster).forEach(c => { c.material = M.glass; c.castShadow = false; });
  const fC = contract.floorY;
  // 簽約檯：前廳圓桌四人座，雙方對坐用印；兩側玻璃檔案櫃收已簽的錨契
  { const t = cyl(1.0, 0.5, 0.06, M.marble, -38, fC + 0.75, 26.4, root, { seg: 40 }); cyl(0.12, 0.35, 0.72, M.bronze, -38, fC + 0.36, 26.4, root);
    for (const a of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) P('chinese_armchair', -38 + Math.sin(a) * 1.35, fC, 26.4 + Math.cos(a) * 1.35, { height: 1.1, rotY: a + Math.PI });
    P('binder_notebook', -38.2, fC + 0.78, 26.3, { width: 0.32, rotY: 0.4 }); P('wooden_candlestick', -37.6, fC + 0.78, 26.6, { height: 0.25 }); P('magnifying_glass_01', -38.5, fC + 0.78, 26.7, { width: 0.16 }); }
  for (const x of [-32.5, -30]) { bookcase(root, x, fC, 28.4, Math.PI, { w: 2.4, h: 2.2, n: 4, frame: F.walnut, fill: 0.7 }); }
  const cSeats = await desks(contract.group, contract, 3, { cols: 3, gapX: 6, cz: -2, screen: 'contract', two: false, props: ['binder_notebook', 'stationery_supplies', 'magnifying_glass_01'] });
  for (let i = 0; i < 7; i++) bookcase(root, -46.7 + i * 2.9, fC, 15.4, 0, { w: 2.85, h: 4.3, n: 8, fill: 0.97 });
  desk(root, -45, fC, 25.5, 0, { w: 2.2, d: 1.1, top: F.walnut, pedestal: true }); P('chinese_armchair', -45, fC, 26.7, { height: 1.15, rotY: Math.PI });
  P('vintage_oil_lamp', -45.8, fC + 0.76, 25.3, { height: 0.35 }); P('book_encyclopedia_set_01', -44.3, fC + 0.76, 25.3, { width: 0.5 });
  P('potted_plant_02', -48, fC, 28, { height: 1.4 }); P('pachira_aquatica_01', -28, fC, 28, { height: 2 }); P('wall_clock', -27.2, fC + 3, 22, { height: 0.5, rotY: -Math.PI / 2 });
  rug(14, 5, -38, fC, 20.5, 0x3a2e2a);
  for (const x of [-44, -38, -32]) pendant(root, x, fC + 5, 20.5, 2);
  // 補滿：東牆情報大螢幕、窗邊閱讀角、圖書梯、地球儀與海圖
  wallScreen(root, -27.35, fC + 1.5, 21, -Math.PI / 2, 'contract-wall', PAINT.contract, 3.8, 2.1);
  P('chinese_sofa', -30.5, fC, 23.6, { width: 2.2, rotY: -Math.PI / 2 }); P('coffee_table_round_01', -32.2, fC, 23.6, { height: 0.45 }); P('vintage_oil_lamp', -32.2, fC + 0.45, 23.6, { height: 0.3 });
  { const lad = new THREE.Group(); lad.position.set(-41, fC, 16.1); lad.rotation.x = 0.13; root.add(lad); for (const sx of [-0.25, 0.25]) box(0.05, 4.1, 0.05, F.walnut, sx, 2.05, 0, lad); for (let k = 0; k < 12; k++) box(0.5, 0.03, 0.04, F.walnut, 0, 0.3 + k * 0.32, 0, lad); }
  painting(root, -48.8, fC + 2.6, 22, Math.PI / 2, 'chart', 3.2, 2);
  P('seadogs_compass', -47.6, fC, 18, { height: 1.1 });
  HALLS.push({ id: 'contract', name: '契檯館', sub: '契檯', dept: 'intel', p: contract, center: [-38, fC, 22], view: [-38, fC + 12, 44], seats: cSeats });

  /* ===== 驗圖館（品管）：七張審圖桌、燈箱檯、規格書架 ===== */
  const audit = pavilion(root, { x: -48, z: 52, y: T2, w: 18, d: 14, h: 5.5, walls: 'solid', wallMat: M.plaster, roofH: 4.2, overhang: 2, plaque: '驗圖館' });
  audit.group.children.filter(c => c.isMesh && Math.abs(c.position.z - 7) < 0.01 && c.material === M.plaster).forEach(c => { c.material = M.glass; c.castShadow = false; });
  const up2 = pavilion(root, { x: -48, z: 52, y: T2 + 7.4, w: 11, d: 9, h: 3.4, walls: 'solid', wallMat: M.plaster, plinth: 0.3, roofH: 4.5, overhang: 1.8, lanterns: false });
  const fU = audit.floorY;
  const auditSeats = await desks(audit.group, audit, 7, { cols: 4, gapX: 3.9, gapZ: 4.2, cz: -1.6, w: 1.6, screen: 'audit', two: false, props: ['magnifying_glass_01', 'vintage_microscope', 'clipboard'] });
  workbench(root, -48, fU, 56.6, 0, { w: 3.4, d: 1.2 });
  { const lb = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 1), screenMat('lightbox', (c, w, h) => { c.fillStyle = '#f7f3ea'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(208,80,90,.6)'; c.lineWidth = 3; c.strokeRect(w * 0.1, h * 0.2, w * 0.25, h * 0.5); c.strokeRect(w * 0.55, h * 0.15, w * 0.3, h * 0.6); }, 512, 168));
    lb.rotation.x = -Math.PI / 2; lb.position.set(-48, fU + 0.905, 56.6); lb.userData.screen = 1; root.add(lb); }
  P('steel_frame_shelves_03', -55.5, fU, 45.6, { height: 2.4 }); P('steel_frame_shelves_03', -40.5, fU, 45.6, { height: 2.4 });
  bookcase(root, -48, fU, 45.4, 0, { w: 5.6, h: 2.4, n: 5 });
  painting(root, -56.8, fU + 2.6, 52, Math.PI / 2, 'chart', 3, 1.8);
  P('calathea_orbifolia_01', -56.2, fU, 58.2, { height: 1.1 }); P('calathea_orbifolia_01', -39.8, fU, 58.2, { height: 1.1 });
  for (const x of [-52, -44]) pendant(root, x, fU + 5.5, 51, 2.4);
  // 補滿：東牆退件／通過看板、窗邊花台、樣品櫃
  wallScreen(root, -39.35, fU + 1.5, 51, -Math.PI / 2, 'audit-wall', PAINT.audit, 3.2, 1.8);
  planterRow(root, -53.5, fU, 58.4, 3); planterRow(root, -42.5, fU, 58.4, 3);
  bookcase(root, -56.6, fU, 49, Math.PI / 2, { w: 2.8, h: 2.2, n: 4, fill: 0.6 });
  HALLS.push({ id: 'audit', name: '驗圖館', sub: '驗圖檯', dept: 'quality', p: audit, extraRoof: up2, center: [-48, fU, 52], view: [-48, fU + 13, 74], seats: auditSeats });

  /* ===== 茶室：茶几、四張圓凳、床之間掛軸與插花 ===== */
  const pond = box(30, 0.5, 20, M.koi, 46, T2 + 0.05, 6, root); pond.receiveShadow = true;
  const tea = pavilion(root, { x: 46, z: 6, y: T2, w: 7, d: 7, h: 3, walls: 'shoji', roof: 'thatch', plinth: 0.8, floor: M.tatami, overhang: 1.6 });
  const fT = tea.floorY;
  P('chinese_tea_table', 46, fT, 6, { width: 1.3 }); P('tea_set_01', 46, fT + 0.42, 6, { width: 0.55 });
  const TS = [[44.8, 6], [47.2, 6], [46, 4.8], [46, 7.2]];   // 圓凳（原本是坐墊，人坐上去像蹲著，改成凳子）
  for (const [x, z] of TS) P('chinese_stool', x, fT, z, { height: 0.46, rotY: Math.atan2(46 - x, 6 - z) });
  painting(root, 46, fT + 1.7, 2.75, 0, 'ink', 0.9, 1.5); P('ceramic_vase_03', 46, fT, 3.1, { height: 0.55 });
  P('vintage_oil_lamp', 43.2, fT, 8.8, { height: 0.4 }); P('brass_pot_01', 48.7, fT, 3.3, { height: 0.3 }); P('wicker_basket_01', 43.3, fT, 3.3, { height: 0.3 });
  box(2.4, 0.18, 1.6, M.hinoki, 33, T2 + 0.6, 6, root);   // 橋
  HALLS.push({ id: 'tea', name: '茶室', sub: '錦鯉池上', p: tea, center: [46, fT, 6], view: [46, fT + 9, 20], rest: TS.map(([x, z]) => ({ x, y: fT, z, r: Math.atan2(46 - x, 6 - z), act: 'sit', in: 'side' })) });

  /* ===== 健身房（懸崖玻璃屋）：北面鏡牆前一排有氧（跑步機×4、飛輪×2、划船機×2），
   * 東側重訓區（深蹲架＋舉重平台、纜繩訓練機、啞鈴架、兩張訓練椅），西南功能訓練（瑜伽墊、壺鈴、跳箱、藥球），沙袋、毛巾櫃、課程螢幕 ===== */
  const gym = pavilion(root, { x: 102, z: 2, y: T2, w: 26, d: 14, h: 4.6, roof: 'flat', floor: M.darkwood, overhang: 2.5, lanterns: false, plaque: '體能室' });
  const fY = gym.floorY;
  const mirror = new THREE.MeshStandardMaterial({ color: 0xdfe6ea, metalness: 1, roughness: 0.04 });
  box(24, 2.6, 0.06, mirror, 102, fY + 1.6, -4.8, root); box(24.2, 0.08, 0.1, M.bronze, 102, fY + 2.95, -4.78, root);
  { const rb = box(11, 0.03, 13.4, K.rubber, 109.5, fY + 0.015, 2, root); rb.castShadow = false; const rc = box(9.5, 0.025, 2.8, K.rubberGrey, 97.5, fY + 0.013, -2.6, root); rc.castShadow = false; }
  for (let i = 0; i < 4; i++) treadmill(root, 90.8 + i * 1.5, fY, -2.4, 0, 'tm' + i);
  for (let i = 0; i < 2; i++) spinBike(root, 97.4 + i * 1.3, fY, -2.8, 0);
  for (let i = 0; i < 2; i++) rower(root, 100.6 + i * 1.2, fY, -2.2, 0);
  powerRack(root, 109.6, fY, -1.6, 0);
  cableTower(root, 113.6, fY, 2.2, -Math.PI / 2, { span: 3.4 });
  dumbbellRack(root, 108.2, fY, 7.9, Math.PI, { n: 10 });
  weightBench(root, 107, fY, 4.6, Math.PI / 2, 0); weightBench(root, 110, fY, 4.6, Math.PI / 2, 0.6);
  for (let i = 0; i < 4; i++) yogaMat(root, 91.2 + i * 1.1, fY, 5.4, 0, [0x3b5b6b, 0x6b3b4a, 0x4a5b3b, 0x5a4a6b][i]);
  gymAccessories(root, 96.6, fY, 3.6, 0);
  { const bag = cyl(0.24, 0.24, 1.15, F.leather, 104.6, fY + 1.55, 6.6, root, { seg: 18 }); box(0.02, 1.6, 0.02, M.blackMetal, 104.6, fY + 2.9, 6.6, root); }
  towelShelf(root, 89.5, fY, 1.6, Math.PI / 2);
  monitor(root, 89.3, fY + 1.2, 6, Math.PI / 2, 'gym-class', (c, W, H) => { c.fillStyle = '#0b0d10'; c.fillRect(0, 0, W, H); c.fillStyle = '#e2bf72'; c.font = 'bold 54px sans-serif'; c.fillText('晨間課表', 40, 90); c.font = '36px sans-serif'; c.fillStyle = '#d9e4ec';
    ['06:30 晨跑 5 公里', '07:00 核心 20 分鐘', '12:10 午間飛輪', '18:30 重訓：深蹲 5×5', '21:00 伸展與瑜伽'].forEach((t, i) => c.fillText(t, 40, 170 + i * 62)); }, { w: 2.2, h: 1.25, arm: 0 });
  P('boombox', 89.8, fY, 8.2, { width: 0.45 });
  P('potted_plant_01', 114, fY, 7.8, { height: 1.6 }); P('calathea_orbifolia_01', 89.8, fY, -4, { height: 1.1 }); P('wall_clock', 102, fY + 3.55, -4.7, { height: 0.5 });
  for (const x of [94, 102, 110]) P('modern_ceiling_lamp_01', x, fY + 4.4, 2, { height: 0.5 });
  HALLS.push({ id: 'gym', name: '健身房', sub: '懸崖玻璃屋', p: gym, center: [102, fY, 2], view: [102, fY + 11, 24],
    rest: [[90.8, -2.2, Math.PI, 0.26], [92.3, -2.2, Math.PI, 0.26], [93.8, -2.2, Math.PI, 0.26], [95.3, -2.2, Math.PI, 0.26], [109.6, -1.0, Math.PI, 0.05], [91.2, 5.6, Math.PI, 0], [92.3, 5.6, Math.PI, 0], [104.6, 5.8, Math.PI, 0], [112.6, 2.2, Math.PI / 2, 0], [96.6, 4.6, Math.PI, 0]].map(([x, z, r, dy]) => ({ x, y: fY + dy, z, r, act: dy > 0.2 ? 'run' : 'stand', gym: 1 })) });

  // ── 無邊際泳池
  const pool = new THREE.Group(); pool.position.set(108, T2, 40); root.add(pool);
  // 池畔大理石框（中間挖空成池子），池底和池壁貼深色馬賽克，水面低於池畔 8 公分；南側是無邊際溢流邊
  box(48, 1.4, 3.1, M.whiteMarble, 0, -0.5, -6.45, pool); box(2, 1.4, 11, M.whiteMarble, -23, -0.5, 0.6, pool); box(2, 1.4, 11, M.whiteMarble, 23, -0.5, 0.6, pool);
  box(48, 1.25, 1.9, M.whiteMarble, 0, -0.575, 7.05, pool);
  box(44, 0.2, 11, M.poolTile, 0, -1.6, 0.6, pool);
  for (const s of [-1, 1]) { box(44, 1.6, 0.1, M.poolTile, 0, -0.8, 0.6 + s * 5.45, pool); box(0.1, 1.6, 11, M.poolTile, s * 21.95, -0.8, 0.6, pool); }
  for (let i = 0; i < 4; i++) box(3, 0.25, 0.4, M.whiteMarble, -19.5, -0.25 - i * 0.3, -4.7 + i * 0.4, pool);   // 入池階梯
  const pw = waterSurface(pool, 44, 11, 0, 0.1, 0.6, { color: 0x3fb4c4, repeat: 4 });
  for (let i = 0; i < 8; i++) { const l = box(0.5, 0.06, 0.04, M.warmGlow, -18 + i * 5.2, -0.55, -4.84, pool); l.castShadow = false; NIGHT.glow.push(l); }   // 池壁燈
  box(48, 6, 1, M.whiteMarble, 0, -3.5, 8, pool);   // 懸挑出去的池壁
  for (let i = 0; i < 8; i++) sunLounger(root, 89 + i * 2.6 + (i > 3 ? 13 : 0), T2 + 0.2, 33.4, 0);
  for (const x of [93, 117]) umbrella(root, x, T2 + 0.2, 31.2);
  P('stone_fire_pit', 128, T2 + 0.2, 31.6, { width: 1.6 });
  for (const x of [104, 108, 112]) { cyl(0.35, 0.35, 0.5, F.oak, x, T2 + 0.45, 33.6, root); towelStack(root, x, T2 + 0.7, 33.6); }
  P('lifebuoy', 131.4, T2 + 0.2, 34, { height: 0.75, rotY: -Math.PI / 2 });
  HALLS.push({ id: 'pool', name: '泳池露台', sub: '無邊際泳池', p: { x: 108, z: 40, w: 48, d: 16, floorY: T2 + 0.2, group: pool, roof: null }, center: [108, T2, 40], view: [108, T2 + 12, 66], rest: [[96, 39, 0.02, 'swim'], [110, 41.5, 0.02, 'swim'], [120, 38.5, 0.02, 'swim'],
    // 躺椅：側坐在椅邊、腳踩地，面向泳池
    ...[89, 94.2, 115, 117.6].map(x => [x + 0.12, 33.5, 0.2, 'sit']), [128, 30.2, 0.2, 'stand']].map(([x, z, dy, act]) => ({ x, y: T2 + dy, z, r: act === 'swim' ? Math.PI / 2 : act === 'sit' ? Math.PI / 2 : Math.PI, act, in: 'front' })) });

  /* ===== 客房：三間以屏風隔開，各有被褥、矮几、床頭燈、掛軸；前廊會客椅 ===== */
  const guest = pavilion(root, { x: 106, z: -64, y: T3, w: 32, d: 16, h: 4.2, walls: 'shoji', floor: M.tatami, roofH: 6, plaque: '客房' });
  const fG = guest.floorY;
  // 三間套房：各有雙人床（繃布高床頭、羽絨被、床尾凳）、兩側床頭櫃與燈、衣櫃、閱讀椅、書桌；房間之間是實牆，前面是共用起居廊
  const throws = [K.throwA, K.throwB, K.throwC];
  [95.33, 106, 116.67].forEach((cx, i) => {
    rug(4.2, 4.6, cx, fG, -69.6, [0x8a7a66, 0x5d6b73, 0x7a6a5a][i]);
    bed(root, cx, fG, -70.4, 0, { w: 2.0, l: 2.15, throwMat: throws[i] });
    for (const s of [-1, 1]) nightstand(root, cx + s * 1.75, fG, -71.3, 0);
    painting(root, cx, fG + 2.55, -71.85, 0, i === 1 ? 'gold' : 'ink', 2.6, 1.0);
    wardrobe(root, cx - 4.95, fG, -68.2, Math.PI / 2, { w: 2.6, h: 2.6 });
    P('ArmChair_01', cx + 3.6, fG, -66.2, { height: 1, rotY: -Math.PI * 0.8 }); P('side_table_tall_01', cx + 4.4, fG, -67.2, { height: 0.65 }); P('vintage_oil_lamp', cx + 4.4, fG + 0.65, -67.2, { height: 0.32 });
    desk(root, cx - 3.4, fG, -62.2, Math.PI, { w: 1.4, d: 0.6, top: F.walnut }); P('dining_chair_02', cx - 3.4, fG, -63.0, { height: 1.0 }); P('desk_lamp_arm_01', cx - 3.9, fG + 0.76, -62.1, { height: 0.45, rotY: 2.4 });
    P(['potted_plant_04', 'calathea_orbifolia_01', 'anthurium_botany_01'][i], cx + 4.6, fG, -71.2, { height: 1.1 });
    P('vintage_suitcase', cx - 1.4, fG, -66.6, { width: 0.75, rotY: 0.3 });
    pendant(root, cx, fG + 4.2, -66, 1.6);
    loungeNook(root, cx + 2.3, fG, -62.6, Math.PI, [0x4a4038, 0x384650, 0x46403a][i]);
  });
  for (const x of [100.67, 111.33]) box(0.16, 4.2, 11.5, M.cedar, x, fG + 2.1, -66.25, root);
  for (let i = 0; i < 3; i++) P('ArmChair_01', 95.33 + i * 10.67, fG, -58.2, { height: 1, rotY: Math.PI });
  P('wicker_basket_01', 120.5, fG, -58, { height: 0.4 }); P('chinese_sofa', 121, fG, -61, { width: 2.2, rotY: -Math.PI / 2 });
  const onsen = new THREE.Group(); onsen.position.set(128, T3, -34); root.add(onsen);
  const ob = new THREE.Mesh(new THREE.CylinderGeometry(6, 6.4, 1.2, 28), M.rock); ob.position.y = 0.3; ob.receiveShadow = true; onsen.add(ob);
  waterSurface(onsen, 10.6, 10.6, 0, 0.92, 0, { color: 0x6fa9a0, round: true, repeat: 3, opacity: 0.85 });
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; place(onsen, 'rock_moss_set_01', { pos: [Math.cos(a) * 5.9, 0.9, Math.sin(a) * 5.9], height: 0.6, rotY: a }); }
  HALLS.push({ id: 'guest', name: '客房・湯屋', sub: '右翼', p: guest, center: [106, fG, -64], view: [112, fG + 14, -34], rest: [[95.33, -69.5, 0, 'sleep', 95.33], [106, -69.5, 0, 'sleep', 106], [116.67, -69.5, 0, 'sleep', 116.67], [98.93, -66.2, -Math.PI * 0.8, 'sit'], [125.4, -35.2, 0.6, 'soak'], [130, -32.8, 3.4, 'soak']].map(([x, z, r, act, vx]) => ({ x, y: z > -40 ? T3 + 0.92 : fG, z, r, act, in: 'front', via: vx ? [vx, -59] : null })) });   // 湯池：坐在池裡泡

  // ── 前院銅門
  [-6, 6].forEach(sx => box(1.6, 7, 1.6, M.bronze, sx, T2 + 3.5, 38, root));
  box(14, 1, 1.4, M.bronze, 0, T2 + 7.2, 38, root);

  return { root, halls: HALLS };
}

/* 燈籠與路燈：沿著道路 */
export async function lanterns(scene, spots) {
  for (const [x, , z] of spots) {
    // 燈籠放在那一層台地的地面上（原本給的高度和地形對不上，有的浮在半空、有的在海上）
    if (!inPoly(x, z, P1)) continue;
    const y = groundY(x, z);
    await place(scene, 'wooden_lantern_01', { pos: [x, y, z], height: 1.6 });
    const glow = box(0.32, 0.32, 0.32, M.warmGlow, x, y + 1.05, z, scene); glow.castShadow = false; NIGHT.glow.push(glow);
  }
}
