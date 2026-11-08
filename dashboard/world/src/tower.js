// 萬錨行辦公大樓（寫實版）：四層玻璃帷幕大樓，每層三區，七個部門＋大廳、茶水間、健身房、客房
import * as THREE from 'three';
import { M, box, place, worldUV } from './kit.js';
import { F, bookcase, painting, diningTable, pendant, desk, monitor } from './furn.js';
import { PAINT } from './screens.js';
import { K, cyl, bed, nightstand, bigCoffeeTable, treadmill, spinBike, rower, powerRack, dumbbellRack, yogaMat, holoTable } from './furn2.js';
import { NIGHT, desks, planterRow, loungeNook, wallScreen, standBar } from './architecture.js';

export const TW = { W: 48, D: 28, FH: 5.6, Y0: 0.5, cols: [[-24, -8], [-8, 12], [12, 24]] };
export const floorY = i => TW.Y0 + i * TW.FH;
const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xa9c4d0, roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.13, envMapIntensity: 1.2, depthWrite: false, side: THREE.DoubleSide });
const alu = new THREE.MeshStandardMaterial({ color: 0x2c3035, roughness: 0.45, metalness: 0.8 });

/* 每層三區：[左, 中, 右]；id 對應 people.js 的 DEPT.hall 與去處 */
const PLAN = [
  [{ id: 'study', name: '行主陽台', sub: '一樓左', dept: 'direct' }, { id: 'living', name: '接待大廳', sub: '客廳沙發區' }, { id: 'tea', name: '茶水間', sub: '吧檯' }],
  [{ id: 'pilot', name: '引航室', sub: '二樓左', dept: 'project' }, { id: 'atelier', name: '繪籤房', sub: '設計', dept: 'design' }, { id: 'contract', name: '契檯', sub: '情報', dept: 'intel' }],
  [{ id: 'forge', name: '墨工房', sub: '三樓左', dept: 'rnd' }, { id: 'audit', name: '驗圖檯', sub: '品質', dept: 'quality' }, { id: 'meet', name: '會議室', sub: '三樓右' }],
  [{ id: 'guest', name: '客房', sub: '四樓左' }, { id: 'drift', name: '漂價廳', sub: '操盤研究室', dept: 'fin', open: 'trading' }, { id: 'gym', name: '健身房', sub: '四樓右' }],
];

export async function buildTower(scene) {
  const root = new THREE.Group(); scene.add(root);
  const halls = [], { W, D, FH } = TW, nF = PLAN.length;
  const P = (name, x, y, z, o = {}) => place(root, name, { pos: [x, y, z], ...o });
  const rug = (g, w, d, x, z, c) => { const r = box(w, 0.03, d, new THREE.MeshStandardMaterial({ color: c, roughness: 1 }), x, 0.02, z, g); r.castShadow = false; r.receiveShadow = true; };
  const light = (g, x, y, z, on = 48, dist = 22) => NIGHT.lights.push({ parent: g, at: new THREE.Vector3(x, y, z), dist, on: on * 8 });

  // ── 地面：草地、石板廣場、台基
  const lawn = new THREE.Mesh(worldUV(new THREE.CircleGeometry(700, 48).rotateX(-Math.PI / 2)), M.grass); lawn.rotation.x = 0; lawn.position.y = -0.2; lawn.receiveShadow = true; scene.add(lawn);
  box(96, 0.2, 76, M.whiteMarble, 0, -0.1, 4, root); box(W + 4, 0.5, D + 4, M.granite, 0, 0.0, 0, root);
  for (const [x, z] of [[-44, 32], [44, 32], [-44, -30], [44, -30], [-30, 40], [30, 40], [0, -38]]) { box(5, 0.6, 2, M.whiteMarble, x, 0.3, z, root); P('pachira_aquatica_01', x, 0.6, z, { height: 3 }); }
  for (const [x, z] of [[-60, 24], [58, 20], [-62, -22], [60, -26], [-52, 46], [50, 46]]) P('island_tree_01', x, 0, z, { height: 10 });
  for (const x of [-36, -20, 20, 36]) P('street_lamp_02', x, 0.1, 38, { height: 4.2 });
  for (const x of [-22, 22]) { for (let k = 0; k < 4; k++) P('shrub_02', x + (k - 1.5) * 2.2, 0.1, 30, { height: 1.2 }); }

  // ── 樓板：每層三塊，一塊歸一個部門，聚焦那一區時只掀開它上方的那塊板
  const slabs = [];
  for (let i = 0; i <= nF; i++) { slabs[i] = TW.cols.map(([a, b]) => { const mat = i === nF ? M.charred : i === 0 ? M.whiteMarble : M.granite;
    const s = box(b - a, 0.5, D, mat, (a + b) / 2, floorY(i) - 0.25, 0, root); return s; }); }
  // 屋頂：女兒牆、設備與綠化
  for (const s of [-1, 1]) { box(W + 1, 0.6, 0.4, M.whiteMarble, 0, floorY(nF) + 0.3, s * (D / 2 + 0.1), root); }
  for (const s of [-1, 1]) box(0.4, 0.6, D + 0.8, M.whiteMarble, s * (W / 2 + 0.1), floorY(nF) + 0.3, 0, root);

  // ── 帷幕外牆：玻璃＋鋁框直欞，每層樓板邊緣有白色橫帶
  const wallH = FH - 0.5, nB = 16;
  const frontSides = [];
  for (let i = 0; i < nF; i++) {
    const y0 = floorY(i), cy = y0 + wallH / 2;
    // 後牆：整片
    { const gl = box(W, wallH, 0.06, glassMat, 0, cy, -D / 2, root); gl.castShadow = false; gl.renderOrder = 3;
      for (let k = 0; k <= nB; k++) box(0.12, wallH, 0.2, alu, -W / 2 + W * k / nB, cy, -D / 2, root);
      box(W + 0.4, 0.14, 0.24, alu, 0, y0 + 2.7, -D / 2, root); box(W + 0.5, 0.5, 0.5, M.whiteMarble, 0, y0 + wallH + 0.25, -D / 2 - 0.05, root); }
    // 前牆：每區一片，聚焦那一區時掀開
    TW.cols.forEach(([a, b], ci) => { const fg = new THREE.Group(); root.add(fg); const w = b - a, cx = (a + b) / 2, n = Math.round(w / 3);
      const gl = box(w, wallH, 0.06, glassMat, cx, cy, D / 2, fg); gl.castShadow = false; gl.renderOrder = 3;
      for (let k = 0; k <= n; k++) box(0.12, wallH, 0.2, alu, a + w * k / n, cy, D / 2, fg);
      box(w, 0.14, 0.24, alu, cx, y0 + 2.7, D / 2, fg); frontSides[i * 3 + ci] = { m: fg, ox: 0, oz: 1 };
      box(w, 0.5, 0.5, M.whiteMarble, cx, y0 + wallH + 0.25, D / 2 + 0.05, root); });
    for (const s of [-1, 1]) {
      const gl = box(0.06, wallH, D, glassMat, s * W / 2, cy, 0, root); gl.castShadow = false; gl.renderOrder = 3;
      for (let k = 0; k <= 8; k++) box(0.2, wallH, 0.12, alu, s * W / 2, cy, -D / 2 + D * k / 8, root);
      box(0.24, 0.14, D, alu, s * W / 2, y0 + 2.7, 0, root);
      box(0.5, 0.5, D + 0.5, M.whiteMarble, s * (W / 2 + 0.05), y0 + wallH + 0.25, 0, root);
    }
  }
  // 招牌：廣場上的石碑
  { const c = document.createElement('canvas'); c.width = 1024; c.height = 220; const x = c.getContext('2d'); x.fillStyle = '#15171b'; x.fillRect(0, 0, 1024, 220); x.fillStyle = '#e2bf72'; x.font = 'bold 110px "Noto Serif TC","Songti TC",serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('萬　錨　行', 512, 118); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    box(9, 2.4, 0.5, M.whiteMarble, 0, 1.2, D / 2 + 12, root);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 1.8), new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.2, roughness: 0.5 })); m.position.set(0, 1.25, D / 2 + 12.27); m.userData.screen = 1; root.add(m); }
  // 電梯井（玻璃）：每層在前廊中央
  const shaft = box(3.4, nF * FH, 3.4, glassMat, 0, floorY(0) + nF * FH / 2, D / 2 - 1.9, root); shaft.castShadow = false;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.16, nF * FH, 0.16, alu, sx * 1.7, floorY(0) + nF * FH / 2, D / 2 - 1.9 + sz * 1.7, root);
  const cab = box(2.4, 2.6, 2.4, M.bronze, 0, floorY(1) + 1.3, D / 2 - 1.9, root); cab.userData.keep = 1;

  // ── 各區室內
  const zones = [];
  PLAN.forEach((row, fi) => row.forEach((h, ci) => {
    const [a, b] = TW.cols[ci], w = b - a, cx = (a + b) / 2, y = floorY(fi);
    const g = new THREE.Group(); g.position.set(cx, y, 0); root.add(g);
    const p = { group: g, x: cx, z: 0, w, d: D, floorY: y, roof: null, ceil: slabs[fi + 1][ci], sides: [frontSides[fi * 3 + ci]] };
    zones.push({ h, g, p, cx, y, w, fi, ci });
  }));
  const Z = id => zones.find(z => z.h.id === id);
  const wallY = 4.4;
  const backWall = (z, ox, key, paint, w = 4.2, h = 2.3) => wallScreen(z.g, ox, 1.3, -D / 2 + 0.2, 0, key, paint, w, h);
  const pends = (z, xs, zz = -2) => xs.forEach(x => pendant(z.g, x, 5.0, zz, 2.2));

  // 行主陽台：行主大桌、書牆、沙盤式茶几
  { const z = Z('study'), g = z.g, p = z.p;
    z.seats = await desks(g, p, 3, { cols: 3, gapX: 4.6, cz: -4, screen: 'code', two: true, w: 2.0, props: ['ceramic_vase_01', 'binder_notebook'] });
    bookcase(g, -4.2, 0, -D / 2 + 0.4, 0, { w: 3, h: 3.6, n: 6 }); bookcase(g, 0, 0, -D / 2 + 0.4, 0, { w: 3, h: 3.6, n: 6 }); bookcase(g, 4.2, 0, -D / 2 + 0.4, 0, { w: 3, h: 3.6, n: 6 });
    painting(g, 0, 4.2, -D / 2 + 0.25, 0, 'ink', 5, 1.4);
    loungeNook(g, -4, 0, 6.5, 0, 0x3b3430); planterRow(g, 6.2, 0, 11, 3.6, Math.PI / 2);
    P('marble_bust_01', z.cx + 6.6, z.y, -9, { height: 1.2 }); rug(g, 12, 8, 0, -4, 0x2c2420); pends(z, [-4.6, 0, 4.6], -4); light(g, 0, 4.5, -2); }

  // 接待大廳：兩張對坐沙發＋洞石大茶几、前台、植栽、水晶燈
  { const z = Z('living'), g = z.g; const cx = z.cx, y = z.y;
    rug(g, 16, 11, 0, -3, 0x4a3026); rug(g, 11, 7, 0, -3, 0x6b5442);
    P('sofa_03', cx, y, -0.2, { width: 3.8, rotY: Math.PI }); P('sofa_03', cx, y, -7, { width: 3.8, rotY: 0 });
    P('sofa_03', cx - 5.6, y, -3.6, { width: 3.2, rotY: Math.PI / 2 }); P('sofa_03', cx + 5.6, y, -3.6, { width: 3.2, rotY: -Math.PI / 2 });
    bigCoffeeTable(g, 0, 0, -3.6, 0, { w: 3.4, d: 1.5 }); P('Chandelier_02', cx, y + 4.8, -3.6, { height: 2.2 });
    // 前台
    box(6, 1.1, 1.2, M.marble, 0, 0.55, -D / 2 + 3, g); box(6.2, 0.08, 1.4, M.bronze, 0, 1.13, -D / 2 + 3, g); P('classic_laptop', cx - 1, y + 1.2, -D / 2 + 3, { width: 0.35 }); P('tea_set_01', cx + 1.6, y + 1.2, -D / 2 + 3, { width: 0.5 });
    wallScreen(g, 0, 1.4, -D / 2 + 0.2, 0, 'lobby-wall', PAINT.taiex, 7, 3.2);
    for (const s of [-1, 1]) { P('pachira_aquatica_01', cx + s * 8.4, y, -11, { height: 2.4 }); planterRow(g, s * 8.6, 0, 3, 4, Math.PI / 2); P('marble_bust_01', cx + s * 8.5, y, 9, { height: 1.1 }); }
    pends(z, [-5, 5], -2); light(g, 0, 4.5, -3, 60, 26); }

  // 茶水間：吧檯、四張吧椅、咖啡機、小圓桌
  { const z = Z('tea'), g = z.g, y = z.y, cx = z.cx;
    standBar(g, 0, 0, -3, 7, 0, 4); P('wine_barrel_01', cx + 4.8, y, -12.6, { height: 1.1 }); P('tea_set_01', cx - 2.2, y + 1.1, -3, { width: 0.5 }); P('brass_goblets', cx + 1.2, y + 1.1, -3, { width: 0.4 });
    for (const x of [-3.6, 0, 3.6]) bookcase(g, x, 0, -D / 2 + 0.4, 0, { w: 3.2, h: 3, n: 5, fill: 0 });
    for (let k = 1; k < 5; k++) for (const x of [-3.6, 0, 3.6]) P(k % 2 ? 'wine_bottles_01' : 'brass_goblets', cx + x - 0.4, y + 0.1 + k * 0.52, -D / 2 + 0.45, { width: k % 2 ? 0.7 : 0.4 });
    P('round_wooden_table_01', cx, y, 6, { width: 1.5 }); for (const s of [-1, 1]) P('dining_chair_02', cx + s * 1.3, y, 6, { height: 1, rotY: -s * Math.PI / 2 });
    P('pachira_aquatica_01', cx - 4.6, y, 11, { height: 2.2 }); pends(z, [-2.4, 0, 2.4], -3); light(g, 0, 4.5, -2, 36, 16); }

  // 設計、品質、情報、研發、專案：桌區
  const deskZone = async (id, n, o, back) => { const z = Z(id), g = z.g; z.seats = await desks(g, z.p, n, { cz: -3, ...o }); back(z, g); rug(g, Math.min(z.w - 2, 14), 12, 0, -3, 0x2f3a3a); light(g, 0, 4.5, -3); return z; };
  await deskZone('atelier', 6, { cols: 3, gapX: 6, gapZ: 5.2, screen: 'design', props: ['ceramic_vase_01', 'stationery_supplies', 'postcard_set_01'] }, (z, g) => {
    backWall(z, 0, 'atelier-wall', PAINT.design(9), 5, 2.4); bookcase(g, -7.4, 0, -D / 2 + 0.4, 0, { w: 3, h: 3, n: 5 }); bookcase(g, 7.4, 0, -D / 2 + 0.4, 0, { w: 3, h: 3, n: 5 });
    P('standing_chalkboard_01', z.cx - 9, z.y, -9, { height: 2, rotY: Math.PI / 2 }); P('standing_chalkboard_01', z.cx + 9, z.y, -9, { height: 2, rotY: -Math.PI / 2 }); planterRow(g, -5, 0, 12, 4.4); planterRow(g, 5, 0, 12, 4.4); pends(z, [-6, 0, 6]); });
  await deskZone('audit', 7, { cols: 4, gapX: 4.4, gapZ: 5.2, screen: 'audit', two: false, w: 1.7, props: ['magnifying_glass_01', 'vintage_microscope', 'clipboard'] }, (z, g) => {
    backWall(z, -4.6, 'audit-wall', PAINT.audit, 4.2, 2.3); backWall(z, 4.6, 'audit-wall2', PAINT.audit, 4.2, 2.3); bookcase(g, -9, 0, -D / 2 + 0.4, 0, { w: 2.2, h: 3, n: 5 }); bookcase(g, 9, 0, -D / 2 + 0.4, 0, { w: 2.2, h: 3, n: 5 }); planterRow(g, 0, 0, 12, 5); pends(z, [-6, 0, 6]); });
  await deskZone('contract', 3, { cols: 3, gapX: 3.4, screen: 'contract', two: false, w: 1.6, props: ['binder_notebook', 'stationery_supplies', 'magnifying_glass_01'] }, (z, g) => {
    backWall(z, 0, 'contract-wall', PAINT.contract, 4.6, 2.3); bookcase(g, -4.4, 0, -D / 2 + 0.4, 0, { w: 2.2, h: 3, n: 5 }); bookcase(g, 4.4, 0, -D / 2 + 0.4, 0, { w: 2.2, h: 3, n: 5 }); P('chinese_cabinet', z.cx, z.y, 8, { height: 2.2, rotY: Math.PI }); pends(z, [-3.4, 0, 3.4]); });
  await deskZone('forge', 4, { cols: 2, gapX: 5.4, gapZ: 5, screen: 'code', props: ['office_notepads', 'binder_notebook'] }, (z, g) => {
    backWall(z, 0, 'forge-wall', PAINT.code, 5, 2.4); for (const x of [-6.4, 6.4]) { box(1.2, 2.4, 1.0, M.blackMetal, x, 1.2, -D / 2 + 1, g); for (let k = 0; k < 8; k++) box(1.0, 0.1, 0.02, M.screenGlow, x, 0.5 + k * 0.28, -D / 2 + 1.52, g); }
    loungeNook(g, 0, 0, 8, 0, 0x3b3430); pends(z, [-5.4, 0, 5.4]); });
  await deskZone('pilot', 4, { cols: 2, gapX: 5.4, gapZ: 5, screen: 'kanban', props: ['clipboard', 'office_notepads'] }, (z, g) => {
    backWall(z, 0, 'pilot-wall', PAINT.kanban, 5.4, 2.6); P('standing_chalkboard_01', z.cx - 6.4, z.y, -9, { height: 2 }); P('standing_chalkboard_01', z.cx + 6.4, z.y, -9, { height: 2 }); standBar(g, 0, 0, 7.5, 4.6, Math.PI, 3); pends(z, [-5.4, 0, 5.4]); });

  // 漂價廳：六張交易桌、全息霧圖桌、牆面大螢幕與跑馬燈
  { const z = Z('drift'), g = z.g; z.seats = await desks(g, z.p, 6, { cols: 3, gapX: 5.4, gapZ: 5, cz: -1, screen: 'taiex', two: false, w: 2.0 });
    for (let i = 0; i < 3; i++) { const k = ['taiex', 'sectors', 'breadth'][i]; wallScreen(g, (i - 1) * 5.8, 1.1, -D / 2 + 0.2, 0, 'drift-wall-' + k, PAINT[k], 5.2, 3.0); }
    holoTable(g, 0, 0, -9.4); P('seadogs_compass', z.cx + 8.6, z.y, 10, { height: 1.2 }); P('bronze_shark_statue', z.cx - 8.6, z.y, 10, { width: 1.5, rotY: 0.6 }); planterRow(g, 0, 0, 12.4, 6);
    rug(g, 15, 12, 0, -3, 0x1c2a30); pends(z, [-5.4, 0, 5.4], -2); light(g, 0, 4.6, -3, 55, 24); }

  // 會議室：十人長桌
  { const z = Z('meet'), g = z.g, y = z.y, cx = z.cx;
    diningTable(g, 0, 0, -3, 0, { w: 6.4, d: 2 }); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) P('modern_arm_chair_01', cx - 2.4 + i * 1.6, y, -3 + s * 1.7, { height: 0.95, rotY: s > 0 ? Math.PI : 0 });
    wallScreen(g, 0, 1.2, -D / 2 + 0.2, 0, 'meet-wall', PAINT.kanban, 5, 2.6); pends(z, [-2, 2], -3); light(g, 0, 4.5, -3, 36, 16); }

  // 客房：三張床沿後牆、床頭櫃、衣物
  const bedSpots = [];
  { const z = Z('guest'), g = z.g, y = z.y, cx = z.cx;
    [-5, 0, 5].forEach((bx, i) => { bed(g, bx, 0, -D / 2 + 2, 0, { w: 2.0, l: 2.15, throwMat: [K.throwA, K.throwB, K.throwC][i] }); nightstand(g, bx + 1.75, 0, -D / 2 + 1.1, 0); bedSpots.push({ x: cx + bx, z: -D / 2 + 2.9 }); });
    for (const x of [-2.5, 2.5]) box(0.16, 4.8, 9, glassMat, x, 2.4, -D / 2 + 4.6, g);
    P('vintage_suitcase', cx - 6, y, 0, { width: 0.75, rotY: 0.3 }); loungeNook(g, 0, 0, 6, 0, 0x384650); pends(z, [-5, 0, 5], -9); light(g, 0, 4.5, -8, 30, 16); }

  // 健身房：跑步機、飛輪、划船機、重訓架、瑜伽墊
  const gymRun = [];
  { const z = Z('gym'), g = z.g, y = z.y, cx = z.cx;
    for (let i = 0; i < 3; i++) { treadmill(g, -3.6 + i * 2.2, 0, -9, 0, 'tm' + i); gymRun.push({ x: cx - 3.6 + i * 2.2, z: -9.1 }); }
    for (let i = 0; i < 2; i++) spinBike(g, -3 + i * 2, 0, -3.6, 0); for (let i = 0; i < 2; i++) rower(g, 1.6 + i * 1.3, 0, -3.4, 0);
    powerRack(g, 3.6, 0, 3, 0); dumbbellRack(g, -3.6, 0, 11, Math.PI, { n: 8 }); for (let i = 0; i < 4; i++) yogaMat(g, -3.4 + i * 1.1, 0, 5, 0, [0x3b5b6b, 0x6b3b4a, 0x4a5b3b, 0x5a4a6b][i]);
    wallScreen(g, 0, 1.3, -D / 2 + 0.2, 0, 'gym-class', (c, W, H) => { c.fillStyle = '#0b0d10'; c.fillRect(0, 0, W, H); c.fillStyle = '#e2bf72'; c.font = 'bold 54px sans-serif'; c.fillText('晨間課表', 40, 90); c.font = '36px sans-serif'; c.fillStyle = '#d9e4ec'; ['06:30 晨跑 5 公里', '07:00 核心 20 分鐘', '12:10 午間飛輪', '18:30 重訓：深蹲 5×5'].forEach((t, i) => c.fillText(t, 40, 170 + i * 62)); }, 4.4, 2.4); light(g, 0, 4.5, 0, 36, 16); }

  // ── 位置資料給人物用
  const front = 9, hall = (z, extra = {}) => ({ id: z.h.id, name: z.h.name, sub: z.h.sub, dept: z.h.dept, p: z.p, center: [z.cx, z.y + 1, 0], view: [z.cx + (z.cx > 0 ? 4 : -4), z.y + 9, 24], seats: z.seats, open: z.h.open, ...extra });
  const sofaRest = [];   // 沙發座位：座位點＝沙發位置往前 0.3 米，每張 3 人
  const lv = Z('living'); [[lv.cx, -0.2, Math.PI], [lv.cx, -7, 0], [lv.cx - 5.6, -3.6, Math.PI / 2], [lv.cx + 5.6, -3.6, -Math.PI / 2]].forEach(([x, zz, r], k) => { const f = [Math.sin(r), Math.cos(r)], lat = [Math.cos(r), -Math.sin(r)]; for (const o of (k < 2 ? [-1.2, 0, 1.2] : [-0.9, 0.9])) sofaRest.push({ x: x + f[0] * 0.3 + lat[0] * o, y: lv.y, z: zz + f[1] * 0.3 + lat[1] * o, r, act: 'sit', in: 'front' }); });
  const tz = Z('tea'); const teaRest = [0, 1, 2, 3].map(i => ({ x: tz.cx - 2.7 + i * 1.8, y: tz.y, z: -3 + 0.6 - 0.3, r: Math.PI, act: 'sit', in: 'front' }));
  const gz = Z('guest'); const bedRest = bedSpots.map(s => ({ x: s.x, y: gz.y, z: s.z, r: 0, act: 'sleep', via: [s.x, front] }));
  const yz = Z('gym'); const gymRest = [...gymRun.map(s => ({ x: s.x, y: yz.y + 0.26, z: s.z, r: Math.PI, act: 'run', gym: 1 })), { x: yz.cx - 3.4, y: yz.y, z: 5.9, r: Math.PI, act: 'stand', gym: 1 }, { x: yz.cx - 2.3, y: yz.y, z: 5.9, r: Math.PI, act: 'stand', gym: 1 }];
  const order = ['study', 'pilot', 'forge', 'audit', 'atelier', 'contract', 'drift', 'living', 'tea', 'gym', 'guest', 'meet'];
  for (const id of order) { const z = Z(id); const ex = id === 'living' ? { rest: sofaRest } : id === 'tea' ? { rest: teaRest } : id === 'guest' ? { rest: bedRest } : id === 'gym' ? { rest: gymRest } : {}; halls.push(hall(z, ex)); }
  // 人物導航用：每區入口、各層前廊
  halls.nav = zones.map(z => ({ id: z.h.id, x: z.cx, y: z.y, z: front, fi: z.fi }));
  halls.floors = Array.from({ length: nF }, (_, i) => floorY(i));
  return { root, halls };
}
