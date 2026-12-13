/* 7F 健身房（原「擴充預留區」，2026-12-08 Quan：做成健身房）
 *
 * 參考的真實企業健身房做法：
 *  - 分區：有氧（靠窗，面向窗外）、自由重量（靠鏡牆）、舉重（深蹲架配橡膠舉重台）、器械、功能訓練（人工草皮）、伸展；人流從入口進來先過櫃台與飲水區，再分流。
 *  - 器材間距：側向 ≥ 0.6–1.0 m；走道 ≥ 1.2 m；跑步機後方留 ≥ 1.0 m 緩衝；舉重區前後留保護者站位；全部不擋逃生動線。
 *  - 地面：15 mm 橡膠地墊（有氧、器械）、舉重台是木板包橡膠（落槓不傷地）、草皮道給衝刺與雪橇；更衣淋浴區用防滑磚＋排水。
 *  - 整面鏡牆在自由重量與伸展區（看動作姿勢）；空調＋新風（全熱交換機）＋吊扇；溫濕度顯示牌。
 *  - 安全：AED（有清楚標示與距離每個角落 ≤ 60 秒步行）、急救箱、緊急按鈕、器材使用說明牌、消毒噴瓶與擦拭紙（用完擦器材）、粉筆盆、保險槓。
 *  - 更衣室男女分開：置物櫃（密碼鎖）、長凳、洗手台＋鏡子、吹風機、淋浴隔間（霧面玻璃門、壁掛沐浴乳洗髮精）、毛巾回收車。
 * 角色何時運動、練什麼，由每個人自己的作息、疲勞、喜好決定（見底下 R.gym.choose），不是排好的行程。
 */
(function () {
  'use strict';
  if (!window.OFFICE_REALISM) return;
  const R = window.OFFICE_REALISM;
  let T = null;
  const Y0 = 0.125;
  const GYM = R.gym = { items: [], spots: [], mats: null, floorIdx: -1, built: false };

  const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
  const font = (x, px, wt = 800) => { x.font = `${wt} ${px}px "Noto Sans TC",sans-serif`; };
  const MATS = new Map();
  const std = o => { const plain = !o.map && !o.transparent; const k = plain ? JSON.stringify(o) : null; if (k && MATS.has(k)) return MATS.get(k); const m = new T.MeshStandardMaterial(Object.assign({ roughness: 0.6, metalness: 0 }, o)); if (k) MATS.set(k, m); return m; };

  /* 底面為 y 的方塊：Bx(組, 寬, 高, 深, 材質, x, 底 y, z) */
  function Bx(g, w, h, d, m, x, y, z, cast = true) { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y + h / 2, z); o.castShadow = cast; o.receiveShadow = true; g.add(o); return o; }
  function Cy(g, r1, r2, h, m, x, y, z, seg = 14, rx = 0, rz = 0) { const o = new T.Mesh(new T.CylinderGeometry(r1, r2, h, seg), m); o.position.set(x, y, z); o.rotation.set(rx, 0, rz); o.castShadow = true; o.receiveShadow = true; g.add(o); return o; }
  const item = (id, kind, x, z, w, d, extra) => { const it = Object.assign({ id, kind, x, z, w, d }, extra || {}); GYM.items.push(it); return it; };

  function mats() {
    if (GYM.mats) return GYM.mats;
    const rubber = canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#2f3134'; x.fillRect(0, 0, w, h); for (let i = 0; i < 14000; i++) { const g = 40 + Math.random() * 70 | 0; x.fillStyle = `rgba(${g},${g},${g + 3},${0.35 + Math.random() * 0.4})`; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); } for (let i = 0; i < 700; i++) { x.fillStyle = Math.random() < 0.5 ? '#5b6a7c' : '#7a5d3a'; x.fillRect(Math.random() * w, Math.random() * h, 3, 3); } x.strokeStyle = 'rgba(0,0,0,.45)'; x.lineWidth = 2; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * w / 4, 0); x.lineTo(i * w / 4, h); x.moveTo(0, i * h / 4); x.lineTo(w, i * h / 4); x.stroke(); } });
    rubber.wrapS = rubber.wrapT = T.RepeatWrapping;
    const turf = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#2f7d3b'; x.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(${30 + Math.random() * 40 | 0},${110 + Math.random() * 60 | 0},${40 + Math.random() * 30 | 0},.7)`; x.fillRect(Math.random() * w, Math.random() * h, 1.5, 3); } x.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 5; i++) x.fillRect(0, 20 + i * 52, w, 3); });
    turf.wrapS = turf.wrapT = T.RepeatWrapping;
    const tile = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#e3e6e8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#b9bfc4'; x.lineWidth = 3; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * w / 4, 0); x.lineTo(i * w / 4, h); x.moveTo(0, i * h / 4); x.lineTo(w, i * h / 4); x.stroke(); } for (let i = 0; i < 800; i++) { x.fillStyle = 'rgba(120,130,140,.08)'; x.fillRect(Math.random() * w, Math.random() * h, 3, 3); } });
    tile.wrapS = tile.wrapT = T.RepeatWrapping;
    const wood = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#b4895a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 28; i++) { x.fillStyle = `rgba(${90 + Math.random() * 40 | 0},${60 + Math.random() * 30 | 0},30,.28)`; x.fillRect(0, i * 9 + Math.random() * 4, w, 1 + Math.random() * 2); } });
    wood.wrapS = wood.wrapT = T.RepeatWrapping;
    GYM.mats = {
      rubber: new T.MeshStandardMaterial({ map: rubber, roughness: 0.82 }), turf: new T.MeshStandardMaterial({ map: turf, roughness: 0.95 }), tile: new T.MeshStandardMaterial({ map: tile, roughness: 0.4 }), wood: new T.MeshStandardMaterial({ map: wood, roughness: 0.7 }),
      steel: std({ color: 0x2b2d31, roughness: 0.38, metalness: 0.65 }), chrome: std({ color: 0xd4d8dd, roughness: 0.16, metalness: 0.95 }), black: std({ color: 0x17181a, roughness: 0.45 }), dark: std({ color: 0x3a3d42, roughness: 0.5, metalness: 0.3 }),
      pad: std({ color: 0x23262b, roughness: 0.55 }), padRed: std({ color: 0xb3342e, roughness: 0.55 }), padBlue: std({ color: 0x2c4d86, roughness: 0.55 }), rubberBlack: std({ color: 0x1c1d1f, roughness: 0.9 }),
      iron: std({ color: 0x4a4d52, roughness: 0.5, metalness: 0.7 }), plate: std({ color: 0x1e1f22, roughness: 0.45, metalness: 0.5 }), plateRed: std({ color: 0xc23b30, roughness: 0.45 }), plateBlue: std({ color: 0x2f62b8, roughness: 0.45 }), plateYel: std({ color: 0xe4b92c, roughness: 0.45 }), plateGrn: std({ color: 0x2f9a58, roughness: 0.45 }),
      screen: std({ color: 0x0b1736, emissive: 0x2f6bd6, emissiveIntensity: 0.9, roughness: 0.3 }), screenGrn: std({ color: 0x103018, emissive: 0x28c76f, emissiveIntensity: 0.8, roughness: 0.3 }),
      mirror: new T.MeshPhysicalMaterial({ color: 0xdfe9f0, metalness: 1, roughness: 0.04, clearcoat: 1, envMapIntensity: 1.4 }), glass: new T.MeshPhysicalMaterial({ color: 0xcfe6ee, roughness: 0.1, transmission: 0.55, transparent: true, opacity: 0.35, side: T.DoubleSide, depthWrite: false }),
      frosted: new T.MeshPhysicalMaterial({ color: 0xe6eef2, roughness: 0.55, transmission: 0.25, transparent: true, opacity: 0.6, side: T.DoubleSide, depthWrite: false }),
      wall: std({ color: 0xf1ede4, roughness: 0.85 }), locker: std({ color: 0x4b7a8c, roughness: 0.45, metalness: 0.35 }), lockerDoor: std({ color: 0x6d9aab, roughness: 0.4, metalness: 0.3 }), white: std({ color: 0xf5f5f2, roughness: 0.5 }),
      counter: std({ color: 0xe8e2d6, roughness: 0.35 }), counterWood: std({ color: 0x9c7250, roughness: 0.6 }), warm: std({ color: 0xfff1c9, emissive: 0xffe4a8, emissiveIntensity: 1.1, roughness: 0.5 }),
      red: std({ color: 0xd1342b, roughness: 0.5 }), green: std({ color: 0x2a9d5c, roughness: 0.5 }), yellow: std({ color: 0xf2c21a, roughness: 0.5 }), blueMat: std({ color: 0x3b6fb6, roughness: 0.6 }), purpleMat: std({ color: 0x7b62b8, roughness: 0.6 }), towel: std({ color: 0xf2f0ea, roughness: 0.95 }),
      chalk: std({ color: 0xe9e7e0, roughness: 0.9 }),
    };
    return GYM.mats;
  }

  /* ---------- 器材 ---------- */
  function weightStack(g, m, x, z, h, plateMat) {   // 配重塊：一疊薄片＋兩根導桿＋選重銷
    const n = Math.floor(h / 0.045);
    for (let i = 0; i < n; i++) Bx(g, 0.34, 0.04, 0.2, i % 5 === 2 ? m.plateRed : plateMat || m.plate, x, 0.14 + i * 0.045, z);
    [-0.14, 0.14].forEach(dx => Cy(g, 0.012, 0.012, h + 0.15, m.chrome, x + dx, 0.14 + (h + 0.15) / 2, z - 0.01, 8));
    Bx(g, 0.4, h + 0.2, 0.03, m.steel, x, 0.12, z - 0.13); Bx(g, 0.36, 0.05, 0.24, m.black, x, 0.14 + h, z);
  }
  function treadmill(g, m, x, z) {
    const t = new T.Group(); t.position.set(x, 0, z); g.add(t);
    Bx(t, 0.86, 0.14, 1.85, m.steel, 0, Y0, -0.02); Bx(t, 0.72, 0.03, 1.55, m.rubberBlack, 0, Y0 + 0.14, -0.08);
    [-0.4, 0.4].forEach(s => { Bx(t, 0.06, 0.09, 1.75, m.dark, s, Y0 + 0.14, -0.02); Bx(t, 0.05, 1.05, 0.05, m.steel, s, Y0 + 0.14, 0.78); Cy(t, 0.018, 0.018, 0.8, m.black, s * 0.98, Y0 + 1.02, 0.55, 8, Math.PI / 2, 0); });
    Bx(t, 0.78, 0.22, 0.12, m.black, 0, Y0 + 1.12, 0.78).rotation.x = -0.35; Bx(t, 0.5, 0.14, 0.01, m.screen, 0, Y0 + 1.14, 0.725).rotation.x = -0.35;
    Cy(t, 0.018, 0.018, 0.78, m.black, 0, Y0 + 0.98, 0.7, 8, 0, Math.PI / 2);
    item('tm', 'treadmill', x, z, 0.92, 1.9);
  }
  function spinBike(g, m, x, z) {
    const t = new T.Group(); t.position.set(x, 0, z); g.add(t);
    Bx(t, 0.08, 0.06, 1.1, m.steel, 0, Y0, 0); Bx(t, 0.5, 0.05, 0.07, m.steel, 0, Y0, 0.5); Bx(t, 0.5, 0.05, 0.07, m.steel, 0, Y0, -0.5);
    Cy(t, 0.3, 0.3, 0.07, m.padRed, 0, Y0 + 0.42, 0.34, 20, 0, Math.PI / 2);
    Cy(t, 0.02, 0.02, 0.75, m.chrome, 0, Y0 + 0.55, -0.22, 8); Bx(t, 0.24, 0.05, 0.3, m.pad, 0, Y0 + 0.93, -0.28);
    Cy(t, 0.02, 0.02, 0.62, m.chrome, 0, Y0 + 0.62, 0.38, 8).rotation.x = 0.3; Cy(t, 0.018, 0.018, 0.42, m.black, 0, Y0 + 0.97, 0.43, 8, 0, Math.PI / 2);
    [-0.2, 0.2].forEach(s => Bx(t, 0.1, 0.02, 0.2, m.black, s, Y0 + 0.2 + (s > 0 ? 0.06 : -0.02), 0.35));
    Cy(t, 0.022, 0.022, 0.4, m.red, 0.12, Y0 + 1.06, 0.4, 8, 0, 0);
    item('bike', 'bike', x, z, 0.55, 1.15);
  }
  function elliptical(g, m, x, z) {
    const t = new T.Group(); t.position.set(x, 0, z); g.add(t);
    Bx(t, 0.62, 0.12, 1.7, m.steel, 0, Y0, 0); Cy(t, 0.2, 0.2, 0.62, m.dark, 0, Y0 + 0.22, 0.6, 18, 0, Math.PI / 2);
    [-0.25, 0.25].forEach(s => { Bx(t, 0.1, 0.03, 0.34, m.rubberBlack, s, Y0 + 0.28, -0.25); Bx(t, 0.04, 1.2, 0.04, m.dark, s * 1.15, Y0 + 0.3, 0.7).rotation.z = -s * 0.1; });
    Bx(t, 0.06, 1.1, 0.06, m.steel, 0, Y0 + 0.1, 0.82); Bx(t, 0.55, 0.2, 0.1, m.black, 0, Y0 + 1.15, 0.82); Bx(t, 0.4, 0.12, 0.01, m.screenGrn, 0, Y0 + 1.17, 0.77);
    item('ell', 'elliptical', x, z, 0.66, 1.75);
  }
  function rower(g, m, x, z) {
    const t = new T.Group(); t.position.set(x, 0, z); g.add(t);
    Bx(t, 0.07, 0.06, 2.0, m.steel, 0, Y0 + 0.22, 0); Bx(t, 0.5, 0.04, 0.06, m.black, 0, Y0, 0.9); Bx(t, 0.5, 0.04, 0.06, m.black, 0, Y0, -0.9);
    Cy(t, 0.22, 0.22, 0.1, m.black, 0, Y0 + 0.4, 0.9, 20, 0, Math.PI / 2); Cy(t, 0.19, 0.19, 0.11, m.dark, 0, Y0 + 0.4, 0.9, 20, 0, Math.PI / 2);
    Bx(t, 0.3, 0.07, 0.3, m.pad, 0, Y0 + 0.27, -0.1); Bx(t, 0.5, 0.03, 0.14, m.black, 0, Y0 + 0.08, 0.62).rotation.x = 0.25;
    Cy(t, 0.015, 0.015, 0.5, m.chrome, 0, Y0 + 0.5, 0.95, 8, 0, Math.PI / 2); Bx(t, 0.2, 0.12, 0.02, m.screen, 0, Y0 + 0.66, 0.86);
    item('row', 'rower', x, z, 0.55, 2.05);
  }
  function airBike(g, m, x, z) {
    const t = new T.Group(); t.position.set(x, 0, z); g.add(t);
    Bx(t, 0.62, 0.06, 0.07, m.steel, 0, Y0, 0.55); Bx(t, 0.62, 0.06, 0.07, m.steel, 0, Y0, -0.55); Bx(t, 0.07, 0.06, 1.2, m.steel, 0, Y0, 0);
    Cy(t, 0.34, 0.34, 0.1, m.dark, 0, Y0 + 0.55, 0.5, 24, 0, Math.PI / 2); Cy(t, 0.36, 0.36, 0.03, m.steel, 0, Y0 + 0.55, 0.5, 24, 0, Math.PI / 2);
    Bx(t, 0.28, 0.06, 0.3, m.pad, 0, Y0 + 0.82, -0.3); Cy(t, 0.02, 0.02, 0.62, m.chrome, 0, Y0 + 0.5, -0.32, 8); [-0.34, 0.34].forEach(s => Cy(t, 0.02, 0.02, 0.85, m.black, s, Y0 + 0.95, 0.4, 8, 0.2, 0));
    item('air', 'airbike', x, z, 0.8, 1.3);
  }
  function bench(g, m, x, z, ry = 0) {
    const t = new T.Group(); t.position.set(x, 0, z); t.rotation.y = ry; g.add(t);
    Bx(t, 0.3, 0.46, 0.05, m.steel, 0, Y0, 0.55); Bx(t, 0.3, 0.46, 0.05, m.steel, 0, Y0, -0.55); Bx(t, 0.06, 0.06, 1.2, m.steel, 0, Y0 + 0.2, 0);
    Bx(t, 0.3, 0.09, 0.75, m.pad, 0, Y0 + 0.43, -0.12); const b = Bx(t, 0.3, 0.09, 0.45, m.pad, 0, Y0 + 0.62, 0.42); b.rotation.x = -0.45;
    item('bench', 'bench', x, z, ry ? 1.3 : 0.5, ry ? 0.5 : 1.3);
  }
  function plateSet(t, m, side, x0, y, z, sizes) { let ox = x0; sizes.forEach(([r, w, mat]) => { Cy(t, r, r, w, mat, ox, y, z, 20, 0, Math.PI / 2); ox += side * (w + 0.004); }); }
  function squatRack(g, m, x, z) {
    const t = new T.Group(); t.position.set(x, 0, z); g.add(t);
    Bx(t, 2.1, 0.03, 2.5, m.rubber, 0, Y0, 0).userData.keep = true; Bx(t, 1.7, 0.03, 1.5, m.wood, 0, Y0 + 0.03, 0).userData.keep = true;
    [[-0.62, -0.55], [0.62, -0.55], [-0.62, 0.55], [0.62, 0.55]].forEach(([px, pz]) => { Bx(t, 0.08, 2.35, 0.08, m.steel, px, Y0 + 0.06, pz); });
    [-0.62, 0.62].forEach(px => { Bx(t, 0.06, 0.06, 1.18, m.steel, px, Y0 + 0.06, 0); Bx(t, 0.06, 0.06, 1.18, m.steel, px, Y0 + 2.3, 0); Bx(t, 0.1, 0.06, 0.14, m.red, px, Y0 + 1.42, -0.5); });
    Bx(t, 1.3, 0.06, 0.06, m.steel, 0, Y0 + 2.3, -0.55); Bx(t, 1.3, 0.06, 0.06, m.steel, 0, Y0 + 2.3, 0.55);
    Cy(t, 0.016, 0.016, 2.2, m.chrome, 0, Y0 + 1.5, -0.46, 10, 0, Math.PI / 2); plateSet(t, m, 1, 0.5, Y0 + 1.5, -0.46, [[0.22, 0.03, m.plate], [0.2, 0.04, m.plateRed]]); plateSet(t, m, -1, -0.5, Y0 + 1.5, -0.46, [[0.22, 0.03, m.plate], [0.2, 0.04, m.plateRed]]);
    [-0.62, 0.62].forEach(px => Bx(t, 0.06, 0.05, 1.1, m.yellow, px * 0.9, Y0 + 0.75, 0));   // 安全槓
    item('rack', 'rack', x, z, 2.1, 2.5);
  }
  function plateTree(g, m, x, z) {
    const t = new T.Group(); t.position.set(x, 0, z); g.add(t);
    Bx(t, 0.5, 0.05, 0.5, m.steel, 0, Y0, 0); Cy(t, 0.035, 0.035, 1.3, m.steel, 0, Y0 + 0.65, 0, 10);
    [0.2, 0.55, 0.9].forEach((y, i) => { [-1, 1].forEach(s => Cy(t, 0.016, 0.016, 0.22, m.chrome, s * 0.1, Y0 + y, s * 0.0, 8, 0, Math.PI / 2 + s * 0.25)); for (let k = 0; k < 3; k++) Cy(t, 0.19 - k * 0.025, 0.19 - k * 0.025, 0.03, [m.plate, m.plateRed, m.plateBlue][(i + k) % 3], 0.22 + k * 0.035, Y0 + y + 0.04, 0, 18, 0, Math.PI / 2); for (let k = 0; k < 3; k++) Cy(t, 0.19 - k * 0.025, 0.19 - k * 0.025, 0.03, [m.plate, m.plateYel, m.plateGrn][(i + k) % 3], -0.22 - k * 0.035, Y0 + y + 0.04, 0, 18, 0, Math.PI / 2); });
    item('tree', 'platetree', x, z, 0.7, 0.55);
  }
  function dumbbellRack(g, m, x, z, len = 2.4) {
    const t = new T.Group(); t.position.set(x, 0, z); g.add(t);
    Bx(t, len, 0.05, 0.55, m.steel, 0, Y0 + 0.62, 0); Bx(t, len, 0.05, 0.55, m.steel, 0, Y0 + 0.98, 0).rotation.x = 0.0;
    [-len / 2 + 0.06, 0, len / 2 - 0.06].forEach(px => Bx(t, 0.06, 1.0, 0.5, m.steel, px, Y0, 0));
    const n = Math.floor(len / 0.2);
    for (let i = 0; i < n; i++) for (let row = 0; row < 2; row++) { const px = -len / 2 + 0.16 + i * 0.2, y = Y0 + (row ? 0.98 : 0.62) + 0.075, s = 0.045 + (i % 6) * 0.007;
      Cy(t, 0.016, 0.016, 0.34, m.chrome, px, y, 0, 8, Math.PI / 2, 0).castShadow = false; [-0.12, 0.12].forEach(dz => Cy(t, s + 0.035, s + 0.035, 0.07, i % 2 ? m.plate : m.dark, px, y, dz, 6, Math.PI / 2, 0)); }
    item('db', 'dumbbells', x, z, len + 0.1, 0.6);
  }
  function kettlebellRack(g, m, x, z) {
    const t = new T.Group(); t.position.set(x, 0, z); g.add(t);
    [0.28, 0.62].forEach(y => Bx(t, 1.3, 0.04, 0.5, m.steel, 0, Y0 + y, 0)); [-0.62, 0.62].forEach(px => Bx(t, 0.05, 0.8, 0.5, m.steel, px, Y0, 0));
    [0.28, 0.62].forEach((y, r) => { for (let i = 0; i < 5; i++) { const px = -0.5 + i * 0.25, s = 0.07 + i * 0.012; const b = new T.Mesh(new T.SphereGeometry(s + 0.02, 14, 10), r ? m.plateBlue : m.plate); b.position.set(px, Y0 + y + 0.02 + s + 0.02, 0); b.castShadow = true; t.add(b); const hd = new T.Mesh(new T.TorusGeometry(s * 0.6, 0.012, 6, 14, Math.PI), m.plate); hd.position.set(px, Y0 + y + s * 2 + 0.03, 0); t.add(hd); } });
    item('kb', 'kettlebells', x, z, 1.3, 0.55);
  }
  /* 器械：型態不同，共同的零件（配重、坐墊、靠背、握把） */
  function machine(g, m, x, z, type, ry = 0) {
    const t = new T.Group(); t.position.set(x, 0, z); t.rotation.y = ry; g.add(t);
    Bx(t, 1.0, 0.06, 1.7, m.steel, 0, Y0, 0.05);
    if (type === 'cable') {   // 雙滑輪拉力站
      [-1, 1].forEach(s => { Bx(t, 0.08, 2.3, 0.08, m.steel, s * 1.05, Y0 + 0.05, 0); weightStack(t, m, s * 1.05, -0.2, 1.1, m.plate); Cy(t, 0.07, 0.07, 0.03, m.chrome, s * 0.98, Y0 + 1.9, 0.08, 14, Math.PI / 2, 0); Cy(t, 0.012, 0.012, 0.6, m.black, s * 0.9, Y0 + 1.2, 0.1, 6); });
      Bx(t, 2.2, 0.08, 0.08, m.steel, 0, Y0 + 2.28, 0); item('cable', 'cable', x, z, 2.3, 0.9, { ry }); return;
    }
    weightStack(t, m, 0, -0.62, 0.9, m.plate);
    if (type === 'legpress') { const sl = Bx(t, 0.7, 0.08, 1.2, m.steel, 0, Y0 + 0.5, 0.3); sl.rotation.x = 0.5; const sp = Bx(t, 0.62, 0.35, 0.08, m.steel, 0, Y0 + 0.82, 0.62); sp.rotation.x = 0.5; Bx(t, 0.5, 0.08, 0.5, m.pad, 0, Y0 + 0.42, -0.25).rotation.x = -0.3; Bx(t, 0.5, 0.45, 0.08, m.pad, 0, Y0 + 0.6, -0.5).rotation.x = -0.5; }
    else if (type === 'row') { Bx(t, 0.5, 0.08, 0.5, m.pad, 0, Y0 + 0.42, 0.1); Bx(t, 0.4, 0.4, 0.08, m.pad, 0, Y0 + 0.8, 0.52); Bx(t, 0.5, 0.04, 0.5, m.steel, 0, Y0 + 0.2, -0.15); Cy(t, 0.02, 0.02, 0.5, m.chrome, 0, Y0 + 0.95, -0.4, 8, 0, Math.PI / 2); }
    else if (type === 'chest') { Bx(t, 0.5, 0.08, 0.5, m.padBlue, 0, Y0 + 0.45, 0.1); Bx(t, 0.5, 0.6, 0.08, m.padBlue, 0, Y0 + 0.85, -0.2); [-1, 1].forEach(s => { const a = Bx(t, 0.05, 0.05, 0.7, m.chrome, s * 0.5, Y0 + 1.08, -0.05); a.rotation.y = s * 0.3; Cy(t, 0.02, 0.02, 0.22, m.black, s * 0.62, Y0 + 1.08, 0.3, 8, 0, Math.PI / 2); }); }
    else if (type === 'legext') { Bx(t, 0.5, 0.08, 0.5, m.padRed, 0, Y0 + 0.45, -0.1); Bx(t, 0.5, 0.55, 0.08, m.padRed, 0, Y0 + 0.78, -0.35).rotation.x = -0.15; Cy(t, 0.06, 0.06, 0.55, m.pad, 0, Y0 + 0.28, 0.5, 12, 0, Math.PI / 2); Bx(t, 0.05, 0.05, 0.55, m.chrome, 0.22, Y0 + 0.38, 0.28).rotation.x = -0.3; }
    else if (type === 'assist') { Bx(t, 0.08, 2.1, 0.08, m.steel, -0.45, Y0 + 0.05, 0.4); Bx(t, 0.08, 2.1, 0.08, m.steel, 0.45, Y0 + 0.05, 0.4); Bx(t, 1.0, 0.07, 0.07, m.steel, 0, Y0 + 2.12, 0.4); [-0.4, 0.4].forEach(s => Cy(t, 0.02, 0.02, 0.2, m.black, s, Y0 + 2.1, 0.62, 8, Math.PI / 2, 0)); Bx(t, 0.45, 0.07, 0.45, m.pad, 0, Y0 + 0.62, 0.45); Cy(t, 0.02, 0.02, 0.34, m.black, 0, Y0 + 1.05, 0.4, 8, 0, Math.PI / 2); }
    else if (type === 'lat') { Bx(t, 0.08, 2.1, 0.08, m.steel, -0.42, Y0 + 0.05, 0.1); Bx(t, 0.08, 2.1, 0.08, m.steel, 0.42, Y0 + 0.05, 0.1); Bx(t, 0.95, 0.07, 0.4, m.steel, 0, Y0 + 2.1, 0.0); Cy(t, 0.016, 0.016, 1.0, m.chrome, 0, Y0 + 2.0, 0.45, 8, 0, Math.PI / 2); Bx(t, 0.45, 0.08, 0.5, m.pad, 0, Y0 + 0.45, 0.45); Cy(t, 0.05, 0.05, 0.5, m.pad, 0, Y0 + 0.72, 0.08, 10, 0, Math.PI / 2); }
    item(type, type, x, z, type === 'legpress' ? 1.05 : 1.0, 1.75, { ry });
  }
  const rotated = (it) => { if (it.ry && Math.abs(Math.sin(it.ry)) > 0.7) { const w = it.w; it.w = it.d; it.d = w; } };

  /* ---------- 整體 ---------- */
  function buildGym(r, g, h) {
    T = h.T; const m = mats(), { x0, x1, cx, cz } = r;   // 房間 x −16.5…13.5，z 1.8…10.4（z 大的一邊是落地窗）
    GYM.items.length = 0; GYM.spots.length = 0; GYM.room = r;
    const W = r.w - 0.2, D = r.d - 0.2;
    // 地：橡膠地墊（有氧、器械、自由重量）＋更衣淋浴防滑磚
    m.rubber.map.repeat.set(W / 2.2, D / 2.2);
    const floor = Bx(g, W, 0.012, D, m.rubber, cx, 0.116, cz, false); floor.userData.keep = true; floor.receiveShadow = true;
    const lockW = 4.6;   // 2026-12-13 視覺大改：更衣室收窄 0.7 m，健身區更寬不擠 const lx1 = x0 + lockW;   // 更衣室東牆
    m.tile.map.repeat.set(lockW / 1.2, D / 1.2);
    Bx(g, lockW, 0.014, D, m.tile, x0 + lockW / 2, 0.119, cz, false).userData.keep = true;
    // 草皮道、舉重台地板
    m.turf.map.repeat.set(2.4, 1.8); Bx(g, 5.6, 0.016, 3.4, m.turf, 10.6, 0.122, 5.7, false).userData.keep = true;
    // 地面標線：走道（黃）、器材安全區（白）
    const tape = (w, d, c, x, z) => Bx(g, w, 0.003, d, std({ color: c, roughness: 0.6 }), x, 0.1295, z, false).userData.keep = true;
    tape(0.06, 6.5, 0xf2c21a, -11.0, 7.0); tape(23, 0.05, 0xf2c21a, 1.2, 8.12); tape(0.05, 4.8, 0xf2c21a, 8.0, 5.0);

    /* ----- 鏡牆（自由重量區後方，貼走廊那側牆）與落地窗有氧區 ----- */
    const mirrorLen = 7.6, mx = -11.0 + 0.4 + mirrorLen / 2;   // 鏡牆止於入口走道（x −2.8…−0.2）之前
    for (let i = 0; i < 6; i++) { const w = mirrorLen / 6; const p = Bx(g, w - 0.03, 2.3, 0.03, m.mirror, -10.6 + w / 2 + i * w, 0.2, 1.88, false); p.userData.keep = true; }
    Bx(g, mirrorLen, 0.1, 0.05, m.steel, mx, 0.15, 1.87, false); Bx(g, mirrorLen, 0.06, 0.05, m.steel, mx, 2.5, 1.87, false);
    // 右側伸展區的第二片鏡牆（貼東牆）
    for (let i = 0; i < 3; i++) Bx(g, 0.03, 2.3, 1.05, m.mirror, 13.43, 0.2, 7.9 + i * 1.07, false).userData.keep = true;

    /* ----- 更衣室（男：z 1.8–6.1；女：z 6.1–10.4）----- */
    const lockerRoom = (zA, zB, womens) => {
      const zWall = womens ? zA : zB;   // 兩間共用的分隔牆那一側
      const lockerZ = womens ? zB - 0.2 : zA + 0.2, dir = womens ? -1 : 1;
      // 置物櫃：靠外側牆一整排，12 格上下兩層
      for (let i = 0; i < 9; i++) { const lxp = x0 + 0.9 + i * 0.4; Bx(g, 0.38, 1.9, 0.5, m.locker, lxp, 0.13, lockerZ, true); Bx(g, 0.33, 0.8, 0.012, m.lockerDoor, lxp, 0.18, lockerZ + dir * 0.256, false); Bx(g, 0.33, 0.9, 0.012, m.lockerDoor, lxp, 1.05, lockerZ + dir * 0.256, false); Bx(g, 0.04, 0.05, 0.02, m.chrome, lxp + 0.1, 0.7, lockerZ + dir * 0.268, false); Bx(g, 0.05, 0.03, 0.02, m.black, lxp + 0.1, 1.55, lockerZ + dir * 0.268, false); }
      item('lockers', 'lockers', x0 + 2.6, lockerZ, 3.65, 0.52);
      // 長凳
      Bx(g, 3.0, 0.05, 0.38, m.wood, x0 + 2.6, 0.5, lockerZ + dir * 1.1); [-1.3, 0, 1.3].forEach(dx => Bx(g, 0.05, 0.37, 0.3, m.steel, x0 + 2.6 + dx, 0.13, lockerZ + dir * 1.1)); item('bench-l', 'lockerbench', x0 + 2.6, lockerZ + dir * 1.1, 3.0, 0.4);
      // 淋浴：沿分隔牆 3 間，霧面玻璃門、壁掛沐浴乳洗髮精、蓮蓬頭
      const sz = womens ? zWall + 0.55 : zWall - 0.55;
      for (let i = 0; i < 3; i++) { const sx = x0 + 0.65 + i * 1.12;
        Bx(g, 0.03, 2.1, 1.0, m.frosted, sx - 0.55, 0.13, sz, false); Bx(g, 1.08, 2.1, 0.03, m.frosted, sx, 0.13, sz + (womens ? 0.5 : -0.5) * -1 * -1 * (womens ? -1 : 1) * -1, false);
        Cy(g, 0.012, 0.012, 0.8, m.chrome, sx, 1.7, sz + (womens ? -0.45 : 0.45) * -1, 8); Cy(g, 0.06, 0.07, 0.025, m.chrome, sx, 2.05, sz + (womens ? 0.2 : -0.2) * 0, 14); Bx(g, 0.08, 0.2, 0.08, m.white, sx + 0.3, 1.2, sz + 0.0, false); Bx(g, 0.08, 0.2, 0.08, m.green, sx + 0.4, 1.2, sz + 0.0, false); Bx(g, 0.9, 0.012, 0.9, std({ color: 0xc8cdd1, roughness: 0.5 }), sx, 0.125, sz, false); }
      item('showers', 'showers', x0 + 2.2, sz, 3.4, 1.1);
      // 洗手台＋鏡子＋吹風機（靠西牆）
      const wz = womens ? zWall + 2.8 : zWall - 2.8;
      Bx(g, 0.55, 0.06, 1.6, m.counter, x0 + 0.4, 0.82, wz); Bx(g, 0.5, 0.8, 1.55, m.counterWood, x0 + 0.4, 0.1, wz); [-0.4, 0.4].forEach(dz => Cy(g, 0.14, 0.12, 0.05, m.white, x0 + 0.45, 0.88, wz + dz, 16)); Bx(g, 0.02, 1.1, 1.5, m.mirror, x0 + 0.1, 1.0, wz, false).userData.keep = true; Bx(g, 0.1, 0.2, 0.1, m.dark, x0 + 0.36, 1.3, wz + 0.0, false);
      item('vanity', 'vanity', x0 + 0.42, wz, 0.6, 1.7);
      // 隔間牆：東牆開一個門（1.2 m）、分隔牆開一個窗口式毛巾回收口
      const gapC = womens ? zA + 2.0 : zB - 2.0, gap = 1.3;
      const seg = (za, zb) => { if (zb - za > 0.05) { Bx(g, 0.1, 2.9, zb - za, m.wall, lx1, 0.13, (za + zb) / 2); } };
      seg(zA, gapC - gap / 2); seg(gapC + gap / 2, zB);
      Bx(g, 0.1, 0.4, gap, m.wall, lx1, 2.63, gapC);
      Bx(g, lockW, 2.9, 0.1, m.wall, x0 + lockW / 2, 0.13, womens ? zA : zB);
      // 門牌
      const sign = canvasTex(256, 96, (x, w, hh) => { x.fillStyle = '#2b2d31'; x.fillRect(0, 0, w, hh); x.fillStyle = womens ? '#f3a6c4' : '#9cc7f0'; font(x, 44); x.textAlign = 'center'; x.fillText(womens ? '女更衣室' : '男更衣室', w / 2, 62); });
      const sp = new T.Mesh(new T.PlaneGeometry(0.7, 0.26), std({ map: sign, roughness: 0.5 })); sp.position.set(lx1 + 0.06, 2.35, gapC); sp.rotation.y = Math.PI / 2; g.add(sp);
      // 毛巾回收車（門外）
      const cart = new T.Group(); cart.position.set(lx1 + 0.7, 0, gapC + (womens ? 1.2 : -1.2)); g.add(cart); Bx(cart, 0.6, 0.06, 0.5, m.steel, 0, 0.18, 0); Bx(cart, 0.6, 0.55, 0.5, m.towel, 0, 0.24, 0); [-0.27, 0.27].forEach(dx => [-0.2, 0.2].forEach(dz => Cy(cart, 0.04, 0.04, 0.05, m.black, dx, 0.15, dz, 8))); item('towelcart', 'towelcart', cart.position.x, cart.position.z, 0.7, 0.6);
      GYM.spots.push({ id: womens ? 'locker-w' : 'locker-m', type: 'locker', x: x0 + 2.6, z: lockerZ + dir * 0.7, h: womens ? Math.PI : 0, dur: [40, 90] });
      GYM.spots.push({ id: womens ? 'shower-w' : 'shower-m', type: 'shower', x: x0 + 1.9, z: sz + dir * 0.0, h: womens ? Math.PI : 0, dur: [60, 120], exact: true });
    };
    lockerRoom(1.8, 6.1, false); lockerRoom(6.1, 10.4, true);

    /* ----- 有氧區（靠窗，使用者面向 +z 看窗外）----- */
    [-9.6, -7.9, -6.2].forEach((x, i) => { treadmill(g, m, x, 9.2); GYM.spots.push({ id: 'tm' + i, type: 'treadmill', x, z: 8.65, h: 0, dur: [60, 160], exact: true }); });
    [-4.2, -2.6].forEach((x, i) => { elliptical(g, m, x, 9.3); GYM.spots.push({ id: 'ell' + i, type: 'elliptical', x, z: 8.9, h: 0, dur: [60, 150], exact: true }); });
    [-0.9, 0.5, 1.9].forEach((x, i) => { spinBike(g, m, x, 9.35); GYM.spots.push({ id: 'bike' + i, type: 'bike', x, z: 9.2, h: 0, dur: [60, 150], exact: true }); });
    [3.6, 5.0].forEach((x, i) => { rower(g, m, x, 9.1); GYM.spots.push({ id: 'row' + i, type: 'rower', x, z: 8.7, h: Math.PI, dur: [45, 110], exact: true }); });
    airBike(g, m, 6.7, 9.4); GYM.spots.push({ id: 'air0', type: 'airbike', x: 6.7, z: 9.15, h: 0, dur: [30, 80], exact: true });

    /* ----- 自由重量區（鏡牆前）----- */
    dumbbellRack(g, m, -8.6, 2.55); dumbbellRack(g, m, -5.6, 2.55, 1.8); kettlebellRack(g, m, 3.4, 2.5); plateTree(g, m, 0.9, 2.5); plateTree(g, m, 1.7, 2.5);   // 入口走道 x −2.8…−0.2 留空
    [-9.4, -7.6].forEach((x, i) => { bench(g, m, x, 4.6, 0); GYM.spots.push({ id: 'bench' + i, type: 'bench', x, z: 4.6, h: 0, dur: [40, 100], exact: true }); });
    // 啞鈴取放點、彎舉站（面向鏡子：面向 −z）
    [-9.4, -7.2, -5.0].forEach((x, i) => GYM.spots.push({ id: 'curl' + i, type: 'curl', x, z: 3.6, h: Math.PI, dur: [30, 90] }));
    // 舉重區：兩組深蹲架
    squatRack(g, m, -8.6, 7.0); squatRack(g, m, -5.0, 7.0);
    GYM.spots.push({ id: 'sq0', type: 'squat', x: -8.6, z: 6.5, h: Math.PI, dur: [40, 100], exact: true }, { id: 'sq1', type: 'squat', x: -5.0, z: 6.5, h: Math.PI, dur: [40, 100], exact: true });
    // 粉筆盆
    Cy(g, 0.15, 0.13, 0.22, m.black, -6.8, 0.13 + 0.11, 5.7, 14); Cy(g, 0.13, 0.13, 0.02, m.chalk, -6.8, 0.36, 5.7, 14); item('chalk', 'chalk', -6.8, 5.7, 0.32, 0.32);

    /* ----- 器械區 ----- */
    const row1 = 4.2, row2 = 6.7;
    machine(g, m, -1.2, row1 + 0.2, 'cable'); GYM.spots.push({ id: 'cable0', type: 'cable', x: -1.2, z: row1 + 0.95, h: Math.PI, dur: [40, 100] });
    machine(g, m, 1.6, row1, 'legpress'); GYM.spots.push({ id: 'lp0', type: 'legpress', x: 1.6, z: row1 + 0.15, h: Math.PI, dur: [40, 100], exact: true });
    machine(g, m, 4.2, row1, 'row'); GYM.spots.push({ id: 'srow0', type: 'seatedrow', x: 4.2, z: row1 + 0.1, h: Math.PI, dur: [40, 100], exact: true });
    machine(g, m, 6.8, row1, 'chest'); GYM.spots.push({ id: 'cp0', type: 'chestpress', x: 6.8, z: row1 + 0.1, h: Math.PI, dur: [40, 100], exact: true });
    machine(g, m, -1.2, row2, 'legext', Math.PI); GYM.spots.push({ id: 'le0', type: 'legext', x: -1.2, z: row2 + 0.15, h: 0, dur: [40, 100], exact: true });
    machine(g, m, 1.4, row2, 'lat', Math.PI); GYM.spots.push({ id: 'lat0', type: 'lat', x: 1.4, z: row2 + 0.45, h: 0, dur: [40, 100], exact: true });
    machine(g, m, 4.0, row2, 'assist', Math.PI); GYM.spots.push({ id: 'ap0', type: 'assist', x: 4.0, z: row2 - 0.1, h: 0, dur: [30, 80], exact: true });
    GYM.items.forEach(it => rotated(it));

    /* ----- 功能訓練區（草皮道：衝刺、雪橇、戰繩、跳箱、TRX）與伸展區 ----- */
    Bx(g, 0.5, 0.18, 1.0, m.steel, 12.3, 0.14, 5.9).rotation.y = 0;   // 雪橇
    [0, 1].forEach(k => Cy(g, 0.12, 0.12, 0.04, m.plate, 12.2 + k * 0.18, 0.4, 5.9, 14, 0, Math.PI / 2)); Cy(g, 0.016, 0.016, 0.7, m.chrome, 12.3, 0.38, 5.9, 8, Math.PI / 2, 0);
    item('sled', 'sled', 12.3, 5.9, 0.6, 1.1);
    [[0.5, 0.4], [0.6, 0.5], [0.75, 0.6]].forEach(([hh, w], i) => { Bx(g, w, hh, w, m.wood, 9.3 + i * 0.85, 0.13, 7.7); item('plyo' + i, 'plyo', 9.3 + i * 0.85, 7.7, w, w); });
    // 戰繩（錨點＋兩條粗繩躺在地上）
    Cy(g, 0.12, 0.12, 0.3, m.steel, 13.3, 0.28, 5.3, 12); [-0.12, 0.12].forEach((dz, i) => { const rp = new T.Mesh(new T.CylinderGeometry(0.025, 0.025, 4.2, 8), std({ color: i ? 0xe4b92c : 0x2f62b8, roughness: 0.9 })); rp.rotation.z = Math.PI / 2; rp.position.set(11.0, 0.17, 5.3 + dz); rp.castShadow = false; g.add(rp); });
    item('rope', 'rope-anchor', 13.3, 5.3, 0.3, 0.3); GYM.spots.push({ id: 'rope0', type: 'rope', x: 9.0, z: 5.3, h: Math.PI / 2, dur: [25, 60] }, { id: 'sprint0', type: 'sprint', x: 10.7, z: 4.6, h: 0, dur: [30, 70] });
    // TRX 懸吊（兩根立柱＋橫樑＋兩條帶子）
    [-1, 1].forEach(s => Bx(g, 0.08, 2.5, 0.08, m.steel, 10.0 + s * 1.0, 0.13, 8.7)); Bx(g, 2.1, 0.08, 0.08, m.steel, 10.0, 2.63, 8.7); [-0.12, 0.12].forEach(dx => { Bx(g, 0.03, 1.2, 0.012, m.yellow, 10.0 + dx, 1.5, 8.7, false); Cy(g, 0.016, 0.016, 0.14, m.black, 10.0 + dx, 1.45, 8.7, 8, 0, Math.PI / 2); });
    item('trx', 'trx', 10.0, 8.7, 2.1, 0.12, { thin: 1 }); GYM.spots.push({ id: 'trx0', type: 'trx', x: 10.0, z: 8.2, h: Math.PI, dur: [30, 80] });
    // 藥球架、彈力帶掛架
    const mb = new T.Group(); mb.position.set(12.5, 0, 7.4); g.add(mb); Bx(mb, 0.9, 0.04, 0.4, m.steel, 0, 0.3, 0); Bx(mb, 0.9, 0.04, 0.4, m.steel, 0, 0.62, 0); [-0.42, 0.42].forEach(px => Bx(mb, 0.04, 0.7, 0.4, m.steel, px, 0.13, 0));
    [0.3, 0.62].forEach((y, r) => [-0.27, 0, 0.27].forEach((px, i) => { const b = new T.Mesh(new T.SphereGeometry(0.11, 14, 10), r ? m.plateRed : m.blueMat); b.position.set(px, 0.125 + y + 0.14, 0); b.castShadow = true; mb.add(b); })); item('mball', 'medballs', 12.5, 7.4, 0.95, 0.45);
    // 伸展：墊子、滾筒、肋木
    [[8.9, 9.7, 0], [10.15, 9.7, 0], [11.4, 9.7, 0], [12.65, 9.7, 0]].forEach(([x, z], i) => { const mt = Bx(g, 0.62, 0.02, 1.7, [m.purpleMat, m.green, m.blueMat, m.red][i % 4], x, 0.128, z, false); mt.userData.keep = true; GYM.spots.push({ id: 'mat' + i, type: 'mat', x, z, h: Math.PI / 2, dur: [60, 180], exact: true }); });
    [0, 1].forEach(i => Cy(g, 0.07, 0.07, 0.9, m.padBlue, 13.0, 0.2, 8.6 + i * 0.3, 14, 0, Math.PI / 2)); item('rollers', 'rollers', 13.0, 8.75, 0.9, 0.7);
    for (let i = 0; i < 12; i++) Cy(g, 0.014, 0.014, 0.95, m.wood, 13.35, 0.4 + i * 0.19, 6.9, 8, 0, Math.PI / 2); [-0.47, 0.47].forEach(dz => Bx(g, 0.07, 2.5, 0.06, m.wood, 13.4, 0.13, 6.9 + dz)); item('ladder', 'wallbars', 13.4, 6.9, 0.2, 1.0, { thin: 1 });

    /* ----- 入口與櫃台、補給吧台、飲水機、體組成、AED ----- */
    // 櫃台（東北角，靠入口）
    Bx(g, 2.0, 1.05, 0.6, m.counterWood, 12.4, 0.13, 2.6); Bx(g, 2.1, 0.05, 0.7, m.counter, 12.4, 1.18, 2.6); Bx(g, 0.5, 0.35, 0.03, m.black, 12.7, 1.23, 2.75).rotation.x = -0.3; Bx(g, 0.46, 0.28, 0.01, m.screen, 12.7, 1.25, 2.73).rotation.x = -0.3;
    item('desk', 'reception', 12.4, 2.6, 2.1, 0.7);
    GYM.spots.push({ id: 'desk0', type: 'desk', x: 12.4, z: 3.3, h: Math.PI, dur: [30, 90] });
    // 補給吧台（蛋白飲、電解質水、水果）
    Bx(g, 2.0, 1.0, 0.55, m.counterWood, 7.4, 0.13, 2.12); Bx(g, 2.1, 0.05, 0.62, m.counter, 7.4, 1.13, 2.12); [-0.6, 0, 0.6].forEach((dx, i) => { Cy(g, 0.045, 0.04, 0.2, [m.white, m.green, m.blueMat][i], 7.4 + dx, 1.28, 2.1, 12); }); Bx(g, 0.32, 0.4, 0.28, m.white, 6.7, 1.18, 2.22); item('bar', 'snackbar', 7.4, 2.12, 2.1, 0.65);
    GYM.spots.push({ id: 'bar0', type: 'snack', x: 7.4, z: 2.9, h: Math.PI, dur: [40, 100] });
    // 飲水機（冰／溫／熱）＋水壺架
    const wc = new T.Group(); wc.position.set(9.0, 0, 2.2); g.add(wc); Bx(wc, 0.4, 1.05, 0.35, m.white, 0, 0.13, 0); Bx(wc, 0.3, 0.1, 0.02, m.blueMat, 0, 0.9, 0.18, false); Bx(wc, 0.08, 0.06, 0.06, m.red, -0.08, 0.78, 0.19, false); Bx(wc, 0.08, 0.06, 0.06, m.blueMat, 0.08, 0.78, 0.19, false); Bx(wc, 0.3, 0.02, 0.2, m.steel, 0, 0.62, 0.2, false); item('water', 'water', 9.0, 2.2, 0.5, 0.45);
    GYM.spots.push({ id: 'water0', type: 'water', x: 9.0, z: 2.95, h: Math.PI, dur: [10, 25] });
    // 體組成分析儀＋血壓計
    const bc = new T.Group(); bc.position.set(13.0, 0, 4.0); g.add(bc); Bx(bc, 0.6, 0.05, 0.6, m.white, 0, 0.13, 0); Bx(bc, 0.08, 1.1, 0.08, m.steel, 0, 0.18, 0.28); Bx(bc, 0.5, 0.3, 0.08, m.black, 0, 1.15, 0.28); Bx(bc, 0.42, 0.22, 0.01, m.screenGrn, 0, 1.19, 0.235); [-0.28, 0.28].forEach(dx => Cy(bc, 0.018, 0.018, 0.5, m.black, dx, 0.95, 0.28, 8, 0.35, 0)); item('inbody', 'inbody', 13.0, 4.1, 0.7, 0.7);
    GYM.spots.push({ id: 'body0', type: 'bodyscan', x: 13.0, z: 3.95, h: 0, dur: [20, 40], exact: true });
    // 當日課表白板＋器材使用規則＋緊急出口＋時鐘＋溫濕度（貼牆，薄）
    const board = canvasTex(1024, 640, (x, w, hh) => {
      x.fillStyle = '#fbfaf6'; x.fillRect(0, 0, w, hh); x.fillStyle = '#2b4a6a'; x.fillRect(0, 0, w, 96); x.fillStyle = '#fff'; font(x, 56); x.fillText('7F 健身房・今日課表', 36, 70);
      x.fillStyle = '#23262b'; font(x, 36, 700); [['07:30', '晨間伸展（15 分）'], ['12:20', '午休 HIIT（20 分）'], ['17:40', '核心訓練（20 分）'], ['18:30', '自由訓練・教練在場'], ['20:00', '放鬆伸展與滾筒（15 分）']].forEach(([t, s], i) => { x.fillStyle = '#c23b30'; x.fillText(t, 40, 170 + i * 66); x.fillStyle = '#23262b'; x.fillText(s, 200, 170 + i * 66); });
      x.fillStyle = '#6a6e74'; font(x, 26, 600); x.fillText('用完器材請擦拭　重量放回原位　落槓請放輕', 36, 560); x.fillText('身體不適請立刻停止並告知教練　AED 在入口右側', 36, 600); });
    const bd = new T.Mesh(new T.PlaneGeometry(1.5, 0.94), std({ map: board, roughness: 0.4 })); bd.position.set(5.2, 1.7, 1.93); g.add(bd); Bx(g, 1.56, 0.05, 0.03, m.steel, 5.2, 2.2, 1.92, false); Bx(g, 1.56, 0.05, 0.03, m.steel, 5.2, 1.19, 1.92, false);
    const rule = canvasTex(512, 640, (x, w, hh) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, hh); x.fillStyle = '#d1342b'; x.fillRect(0, 0, w, 90); x.fillStyle = '#fff'; font(x, 46); x.fillText('器材使用須知', 24, 64); x.fillStyle = '#23262b'; font(x, 30, 700); ['1. 先熱身 5 分鐘', '2. 初次使用請教練示範', '3. 重訓請有人保護', '4. 器材用完擦拭歸位', '5. 不舒服立刻停止', '6. 禁止赤腳、須穿運動鞋'].forEach((s, i) => x.fillText(s, 28, 160 + i * 70)); });
    const rp = new T.Mesh(new T.PlaneGeometry(0.62, 0.78), std({ map: rule, roughness: 0.5 })); rp.position.set(3.4, 1.6, 1.93); g.add(rp);
    // AED 櫃（紅色壁掛箱＋綠色標示）＋急救箱＋緊急按鈕
    Bx(g, 0.4, 0.4, 0.14, m.red, 13.42, 1.2, 3.0).rotation.y = 0; Bx(g, 0.34, 0.02, 0.01, m.white, 13.34, 1.42, 3.0, false); const aed = canvasTex(128, 128, (x, w, hh) => { x.fillStyle = '#2a9d5c'; x.fillRect(0, 0, w, hh); x.fillStyle = '#fff'; font(x, 34); x.textAlign = 'center'; x.fillText('AED', w / 2, 62); x.fillText('♥', w / 2, 104); }); const ap = new T.Mesh(new T.PlaneGeometry(0.34, 0.34), std({ map: aed, roughness: 0.5 })); ap.position.set(13.34, 1.75, 3.0); ap.rotation.y = -Math.PI / 2; g.add(ap);
    Bx(g, 0.3, 0.22, 0.1, m.white, 13.44, 1.2, 3.45).userData.keep = true; Bx(g, 0.12, 0.04, 0.02, m.red, 13.38, 1.3, 3.45, false); Cy(g, 0.05, 0.05, 0.03, m.red, 13.44, 1.1, 3.75, 12, 0, Math.PI / 2);
    // 時鐘＋溫濕度牌
    const clk = canvasTex(256, 256, (x, w, hh) => { x.fillStyle = '#f7f6f2'; x.beginPath(); x.arc(128, 128, 120, 0, 6.28); x.fill(); x.strokeStyle = '#23262b'; x.lineWidth = 8; x.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; x.beginPath(); x.moveTo(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100); x.lineTo(128 + Math.sin(a) * 112, 128 - Math.cos(a) * 112); x.stroke(); } x.lineWidth = 9; x.beginPath(); x.moveTo(128, 128); x.lineTo(128, 60); x.stroke(); x.lineWidth = 6; x.beginPath(); x.moveTo(128, 128); x.lineTo(180, 150); x.stroke(); });
    const cp = new T.Mesh(new T.CircleGeometry(0.26, 28), std({ map: clk, roughness: 0.4 })); cp.position.set(-11.6 + 0.0, 2.55, 1.93); g.add(cp);
    const th = canvasTex(256, 96, (x, w, hh) => { x.fillStyle = '#0b1736'; x.fillRect(0, 0, w, hh); x.fillStyle = '#6ee7a8'; font(x, 36, 700); x.fillText('24.0°C  52%RH', 14, 46); font(x, 22, 500); x.fillStyle = '#9fb3bf'; x.fillText('空調運轉中・新風 ON', 14, 80); });
    const tp = new T.Mesh(new T.PlaneGeometry(0.5, 0.19), new T.MeshStandardMaterial({ map: th, emissive: 0xffffff, emissiveMap: th, emissiveIntensity: 0.7, roughness: 0.4 })); tp.position.set(2.4, 1.9, 1.93); g.add(tp);
    // 消毒噴瓶＋擦拭紙架（器材區三處）
    [[-4.2, 5.2], [3.4, 5.5], [-1.0, 8.2]].forEach(([x, z]) => { const st = new T.Group(); st.position.set(x, 0, z); g.add(st); Cy(st, 0.03, 0.03, 1.0, m.steel, 0, 0.65, 0, 8); Cy(st, 0.14, 0.14, 0.03, m.steel, 0, 0.14, 0, 14); Bx(st, 0.18, 0.2, 0.1, m.white, 0.0, 1.15, 0, false); Cy(st, 0.04, 0.04, 0.2, m.blueMat, 0.12, 1.15, 0, 10); item('sani', 'sanitize', x, z, 0.3, 0.3, { post: 1 }); });
    // 計時器牆＋失物招領箱
    Bx(g, 0.9, 0.3, 0.05, m.black, -9.3, 2.0, 1.93, false); const tm = canvasTex(256, 64, (x, w, hh) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, hh); x.fillStyle = '#ff3b30'; font(x, 52, 700); x.fillText('00:45', 70, 50); }); const tmp = new T.Mesh(new T.PlaneGeometry(0.8, 0.2), new T.MeshStandardMaterial({ map: tm, emissive: 0xff3b30, emissiveMap: tm, emissiveIntensity: 0.5 })); tmp.position.set(-9.3, 2.0, 1.96); g.add(tmp);
    Bx(g, 0.5, 0.3, 0.4, m.counterWood, 10.2, 0.13, 2.3); Bx(g, 0.44, 0.02, 0.34, m.black, 10.2, 0.43, 2.3, false); item('lost', 'lostfound', 10.2, 2.3, 0.55, 0.45);

    /* ----- 教練評估區（2026-12-13 翻新新增）：照企業健身房「先評估再開處方」——站立評估桌、受評者凳、體態格線板、FMS 評估組 -----
     * 位置：器械區與功能訓練區之間的空地（x 4.9…7.7、z 6.0…7.8），南邊離胸推機 1.4 m、北邊離有氧區器材 1.0 m，走道都 ≥ 0.9 m。 */
    {
      const ax = 6.3, az = 6.9;
      tape(2.8, 0.04, 0xf5f5f2, ax, 6.0); tape(2.8, 0.04, 0xf5f5f2, ax, 7.8); tape(0.04, 1.8, 0xf5f5f2, ax - 1.4, 6.9); tape(0.04, 1.8, 0xf5f5f2, ax + 1.4, 6.9);
      Bx(g, 1.1, 0.77, 0.5, m.counterWood, ax - 0.4, 0.13, az); Bx(g, 1.2, 0.05, 0.6, m.counter, ax - 0.4, 0.9, az);   // 站立評估桌（桌面 0.95 m）
      const tab = canvasTex(256, 180, (x, w, hh) => { x.fillStyle = '#0b1736'; x.fillRect(0, 0, w, hh); x.fillStyle = '#6ee7a8'; font(x, 22, 700); x.fillText('動作評估 FMS', 14, 34); x.fillStyle = '#cfe0ea'; font(x, 17, 500); ['深蹲　□', '跨欄步　□', '直線弓步　□', '肩部活動度　□', '主動直膝抬腿　□'].forEach((t, i) => x.fillText(t, 18, 66 + i * 23)); });
      Bx(g, 0.3, 0.015, 0.22, m.black, ax - 0.7, 0.95, az); const tp2 = new T.Mesh(new T.PlaneGeometry(0.27, 0.19), new T.MeshStandardMaterial({ map: tab, emissive: 0xffffff, emissiveMap: tab, emissiveIntensity: 0.55, roughness: 0.3 })); tp2.rotation.x = -Math.PI / 2; tp2.position.set(ax - 0.7, 0.967, az); g.add(tp2);
      Bx(g, 0.22, 0.03, 0.3, m.white, ax - 0.15, 0.95, az, false);   // 評估表夾板
      item('assessdesk', 'assessdesk', ax - 0.4, az, 1.2, 0.6);
      Cy(g, 0.18, 0.16, 0.05, m.padBlue, ax - 0.4, 0.62, az - 0.62, 18); Cy(g, 0.025, 0.025, 0.5, m.chrome, ax - 0.4, 0.37, az - 0.62, 8); Cy(g, 0.17, 0.17, 0.02, m.steel, ax - 0.4, 0.135, az - 0.62, 16);   // 受評者凳
      item('assessstool', 'stool', ax - 0.4, az - 0.62, 0.36, 0.36);
      // 體態格線板：立式，面向評估區（−x），5 cm 格線＋中央鉛垂線
      const grid = canvasTex(256, 512, (x, w, hh) => { x.fillStyle = '#f7f8f6'; x.fillRect(0, 0, w, hh); x.strokeStyle = 'rgba(40,70,110,.45)'; x.lineWidth = 1.5; for (let i = 0; i <= w; i += 16) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, hh); x.stroke(); } for (let j = 0; j <= hh; j += 16) { x.beginPath(); x.moveTo(0, j); x.lineTo(w, j); x.stroke(); } x.strokeStyle = '#d1342b'; x.lineWidth = 3; x.beginPath(); x.moveTo(w / 2, 0); x.lineTo(w / 2, hh); x.stroke(); x.fillStyle = '#2b4a6a'; font(x, 22, 800); x.fillText('體態評估', 10, 28); });
      Bx(g, 0.05, 2.0, 1.0, m.steel, ax + 1.25, 0.13, az); const gp = new T.Mesh(new T.PlaneGeometry(0.94, 1.9), std({ map: grid, roughness: 0.5 })); gp.position.set(ax + 1.22, 1.13, az); gp.rotation.y = -Math.PI / 2; g.add(gp);
      [-0.45, 0.45].forEach(dz => Bx(g, 0.4, 0.04, 0.06, m.steel, ax + 1.25, 0.13, az + dz));   // 底座
      item('posture', 'posturegrid', ax + 1.25, az, 0.12, 1.0, { thin: 1 });
      // FMS 評估組（地上：長盒當踏板、兩根欄架、一根木棍），低矮不擋路
      Bx(g, 0.6, 0.05, 0.15, m.wood, ax + 0.5, 0.13, az + 0.55); [-0.25, 0.25].forEach(dx => Cy(g, 0.012, 0.012, 0.45, m.wood, ax + 0.5 + dx, 0.36, az + 0.55, 8)); Cy(g, 0.012, 0.012, 1.2, m.wood, ax + 0.5, 0.17, az + 0.72, 8, 0, Math.PI / 2);
      // 吊牌
      const sg = canvasTex(512, 128, (x, w, hh) => { x.fillStyle = '#2b4a6a'; x.fillRect(0, 0, w, hh); x.fillStyle = '#fff'; font(x, 50); x.textAlign = 'center'; x.fillText('教練評估區', w / 2, 62); font(x, 26, 600); x.fillText('先評估・再開處方', w / 2, 106); });
      const sgm = new T.Mesh(new T.PlaneGeometry(1.1, 0.28), std({ map: sg, roughness: 0.5, side: T.DoubleSide })); sgm.position.set(ax, 2.75, az); g.add(sgm); [-0.5, 0.5].forEach(dx => Cy(g, 0.004, 0.004, 0.8, m.steel, ax + dx, 3.3, az, 6));
      GYM.spots.push({ id: 'assess0', type: 'assess', x: ax - 0.4, z: az + 0.62, h: Math.PI, dur: [40, 90] });
      GYM.assess = { x: ax - 0.4, z: az - 0.62 };   // 受評者（老闆）站的位置
    }
    /* ----- 補給吧台升級：檯面冷藏飲品櫃＋今日補給板（菜色來自 9F 掌杓人的真實菜譜；健身房不開伙） ----- */
    {
      Bx(g, 0.46, 0.5, 0.4, m.white, 8.1, 1.18, 2.12); const gl = new T.Mesh(new T.PlaneGeometry(0.38, 0.42), m.glass); gl.position.set(8.1, 1.43, 2.33); g.add(gl);
      [0, 1].forEach(r => [-0.12, 0, 0.12].forEach((dx, i) => Cy(g, 0.03, 0.03, 0.16, [m.green, m.blueMat, m.white][i], 8.1 + dx, 1.3 + r * 0.2, 2.18, 10)));
      const K = window.KITCHEN_DATA && Array.isArray(window.KITCHEN_DATA.recipes) ? window.KITCHEN_DATA.recipes : [];
      const protein = /雞|蛋|豆腐|排骨|蛤蜊|魚|牛|豬/;
      const picks = K.filter(r => r.kind === 'main' && r.ingredients.some(i => protein.test(i.name))).slice(0, 3).map(r => r.name);
      const menu = canvasTex(768, 336, (x, w, hh) => {
        x.fillStyle = '#1f2a24'; x.fillRect(0, 0, w, hh); x.strokeStyle = '#c9a86a'; x.lineWidth = 6; x.strokeRect(8, 8, w - 16, hh - 16);
        x.fillStyle = '#f3dfb4'; font(x, 44); x.fillText('今日補給', 34, 66); x.fillStyle = '#9fb8a8'; font(x, 24, 600); x.fillText('運動後 1 小時內補充蛋白質與水分', 230, 62);
        x.fillStyle = '#ffffff'; font(x, 30, 700); ['溫豆漿・無糖', '電解質水', '香蕉・當季水果'].forEach((t, i) => x.fillText('・' + t, 40, 124 + i * 44));
        x.fillStyle = '#f3dfb4'; font(x, 26, 700); x.fillText('9F 員工餐廳今天的高蛋白餐：', 400, 124); x.fillStyle = '#ffffff'; font(x, 26, 600); (picks.length ? picks : ['（看 9F 菜單）']).forEach((t, i) => x.fillText('・' + t, 410, 166 + i * 40));
        x.fillStyle = '#8a9a90'; font(x, 20, 500); x.fillText('餐點由 9F 掌杓人準備，健身房不開伙；過敏或飲食限制請告訴營養師', 34, hh - 30); });
      const mp = new T.Mesh(new T.PlaneGeometry(1.6, 0.7), std({ map: menu, roughness: 0.45 })); mp.position.set(7.4, 1.98, 1.935); g.add(mp);
    }


    /* ----- 2026-12-13 視覺大改（老闆：一眼看出不同、健身房太擠）-----
     * 學影片方法不抄場景：仙俠浮島紅橋白鶴、駕駛黃昏光柱霧層濕路反射、廢棄泳池光柱塵埃水窪反射、
     * 水晶宮玻璃採光。十區各自地板色塊＋吊牌，一眼分區；器材間距拉開（有氧 1.4–1.7 m、器械 2.6 m）。
     * 全部是裝飾層：不進 GYM.items、不擋 nav、不遮文字數字；減動效時塵埃不動（tick 端檢查）。 */
    {
      const ZONES = [
        ['有氧區', -4.5, 9.3, 15.5, 1.9, 0x2f7d9a], ['自由重量', -7.2, 3.9, 7.6, 3.4, 0xb3342e],
        ['器械區', 2.8, 5.45, 10.6, 4.3, 0x2c4d86], ['功能訓練', 10.6, 5.7, 5.6, 3.4, 0x2f9a58],
        ['伸展恢復', 10.8, 9.55, 5.2, 1.7, 0x7b62b8], ['教練評估', 6.3, 6.9, 2.8, 1.8, 0xe4b92c],
        ['補給吧台', 7.4, 2.5, 3.4, 1.3, 0xd97b2b], ['更衣淋浴', -14.2, 6.1, 4.6, 8.6, 0x4b7a8c],
        ['體組成', 12.6, 3.6, 2.2, 2.2, 0x28c76f], ['休息櫃台', 11.4, 2.5, 4.2, 1.3, 0xc9a86a],
      ];
      GYM.zones = ZONES.map(([name, x, z, w, d, c]) => ({ name, x, z, w, d }));
      const inlay = (w, d, c, x, z, op) => { const o = Bx(g, w, 0.004, d, new T.MeshStandardMaterial({ color: c, transparent: true, opacity: op, roughness: 0.35, metalness: 0.1, depthWrite: false }), x, 0.131, z, false); o.userData.keep = true; o.raycast = () => {}; return o; };
      ZONES.forEach(([name, x, z, w, d, c]) => {
        inlay(w, d, c, x, z, 0.16);
        inlay(w, 0.05, 0xffffff, x, z - d / 2, 0.5); inlay(w, 0.05, 0xffffff, x, z + d / 2, 0.5);
        const tex = canvasTex(512, 128, (cx2, w2, h2) => { cx2.fillStyle = '#14201c'; cx2.fillRect(0, 0, w2, h2); cx2.strokeStyle = '#c9a86a'; cx2.lineWidth = 6; cx2.strokeRect(6, 6, w2 - 12, h2 - 12); cx2.fillStyle = '#f3dfb4'; font(cx2, 58); cx2.textAlign = 'center'; cx2.fillText(name, w2 / 2, 84); });
        const sign = new T.Mesh(new T.PlaneGeometry(1.5, 0.375), std({ map: tex, roughness: 0.45, side: T.DoubleSide }));
        sign.position.set(x, 3.15, z); sign.raycast = () => {}; g.add(sign);
        [-0.65, 0.65].forEach(dx => Cy(g, 0.004, 0.004, 0.55, m.steel, x + dx, 3.6, z, 6));
        const ring = new T.Mesh(new T.TorusGeometry(0.85, 0.035, 10, 40), std({ color: 0xfff3dd, emissive: c, emissiveIntensity: 0.85, roughness: 0.4 }));
        ring.rotation.x = Math.PI / 2; ring.position.set(x, 3.55, z); ring.raycast = () => {}; g.add(ring);
      });
      // 松綠木格柵背牆＋朱紅藏書印式主招牌（深夜書房手帳風，健身房版）
      for (let i = 0; i < 26; i++) Bx(g, 0.09, 3.1, 0.05, std({ color: i % 2 ? 0x1e3a32 : 0x8a6844, roughness: 0.7 }), -10.4 + i * 0.92, 0.13, 1.84, false).userData.keep = true;
      const main = canvasTex(1024, 256, (cx2, w2, h2) => { cx2.fillStyle = '#14201c'; cx2.fillRect(0, 0, w2, h2); cx2.fillStyle = '#f3dfb4'; font(cx2, 104); cx2.textAlign = 'center'; cx2.fillText('餘裕健身・十區', w2 / 2 - 60, 158); cx2.fillStyle = '#c0392b'; cx2.fillRect(w2 - 190, 48, 130, 130); cx2.fillStyle = '#fff'; font(cx2, 62); cx2.fillText('健', w2 - 125, 140); });
      const mp2 = new T.Mesh(new T.PlaneGeometry(4.6, 1.15), std({ map: main, roughness: 0.45 })); mp2.position.set(0.8, 2.75, 1.9); mp2.raycast = () => {}; g.add(mp2);
      // 入口紅橋拱門（仙俠紅橋意象，學方法不抄）
      const redWood = std({ color: 0xa93226, roughness: 0.55 });
      [-2.75, -0.25].forEach(x => Bx(g, 0.18, 3.0, 0.18, redWood, x, 0.13, 2.15));
      Bx(g, 3.1, 0.22, 0.24, redWood, -1.5, 3.05, 2.15); Bx(g, 2.7, 0.14, 0.18, redWood, -1.5, 2.62, 2.15);
      // 落地窗光柱＋塵埃＋濕亮反射帶（黃昏/泳池光柱方法）
      const shaftM = new T.MeshBasicMaterial({ color: 0xffe0b0, transparent: true, opacity: 0.10, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
      for (let i = 0; i < 6; i++) { const sh = new T.Mesh(new T.PlaneGeometry(1.7, 5.2), shaftM); sh.position.set(-9 + i * 3.6, 1.9, 8.6); sh.rotation.set(0.62, 0, 0.12); sh.raycast = () => {}; g.add(sh); }
      inlay(24, 1.1, 0x9fd4e8, 1.0, 9.85, 0.20);   // 窗前濕亮反射帶
      const dn = 260, dpos = new Float32Array(dn * 3);
      for (let i = 0; i < dn; i++) { dpos[i * 3] = -11 + Math.random() * 24; dpos[i * 3 + 1] = 0.4 + Math.random() * 3; dpos[i * 3 + 2] = 6.5 + Math.random() * 3.6; }
      const dgeo = new T.BufferGeometry(); dgeo.setAttribute('position', new T.BufferAttribute(dpos, 3));
      const dust = new T.Points(dgeo, new T.PointsMaterial({ color: 0xffe8c0, size: 0.035, transparent: true, opacity: 0.55, depthWrite: false }));
      dust.raycast = () => {}; g.add(dust); GYM.dust = dust;
      // 窗邊綠植列＋浮島露台（窗外：岩座、紅橋、白鶴剪影、松樹）——一眼不同
      for (let i = 0; i < 7; i++) { const x = -10 + i * 3.4; Cy(g, 0.22, 0.17, 0.4, m.terracotta || m.counterWood, x, 0.33, 10.05, 12); const leaf = new T.Mesh(new T.SphereGeometry(0.42, 12, 9), std({ color: 0x2e6b46, roughness: 0.9 })); leaf.position.set(x, 0.95, 10.05); leaf.scale.y = 1.25; leaf.castShadow = true; g.add(leaf); }
      const deck = Bx(g, 16, 0.25, 3.2, m.wood, 0, -0.12, 12.3, false); deck.userData.keep = true;
      const rock = new T.Mesh(new T.ConeGeometry(6.5, 4.5, 7), std({ color: 0x6b6259, roughness: 0.95, flatShading: true }));
      rock.rotation.x = Math.PI; rock.position.set(0, -2.6, 12.3); rock.raycast = () => {}; g.add(rock);
      for (let i = 0; i < 9; i++) Bx(g, 0.5, 0.06, 0.9, redWood, -6 + i * 1.5, 0.16 + Math.sin(i / 8 * Math.PI) * 0.35, 13.6, false);
      [[-5.5, 2.6, 14.5], [4.8, 3.1, 15.0]].forEach(([x, y, z]) => { const crane = new T.Group(); crane.position.set(x, y, z); const wm = std({ color: 0xf7f4ec, roughness: 0.8 }); const body = new T.Mesh(new T.SphereGeometry(0.32, 12, 9), wm); body.scale.set(1.5, 0.8, 0.8); crane.add(body); [-1, 1].forEach(s2 => { const wing = Bx(crane, 1.15, 0.03, 0.42, wm, s2 * 0.75, 0.18, 0, false); wing.rotation.z = s2 * 0.5; }); Cy(crane, 0.035, 0.05, 0.55, wm, 0.55, 0.22, 0, 8, 0, -0.7); crane.raycast = () => {}; g.add(crane); });
      // 天花木格柵＋金色線燈（取代平板白燈感）
      for (let i = 0; i < 12; i++) Bx(g, 27, 0.05, 0.14, std({ color: 0x8a6844, roughness: 0.65 }), 0.5, 3.86, 2.4 + i * 0.68, false).userData.keep = true;
    }

    /* ----- 空調、新風、吊扇、燈 ----- */
    const ceilY = 3.9;
    for (let i = 0; i < 5; i++) { const ax = -8 + i * 5.2; Bx(g, 0.9, 0.2, 0.9, m.white, ax, ceilY - 0.2, 4.0, false).userData.keep = true; Bx(g, 0.7, 0.02, 0.7, m.dark, ax, ceilY - 0.2, 4.0, false); Bx(g, 0.9, 0.2, 0.9, m.white, ax, ceilY - 0.2, 8.0, false).userData.keep = true; Bx(g, 0.7, 0.02, 0.7, m.dark, ax, ceilY - 0.2, 8.0, false); }
    Bx(g, 28, 0.32, 0.4, m.white, 0.5, ceilY - 0.12, 6.0, false); [-10, -3, 4, 11].forEach(ax => Cy(g, 0.12, 0.12, 0.08, m.dark, ax, ceilY - 0.28, 6.0, 12, 0, 0));
    const lights = std({ color: 0xffffff, emissive: 0xfff3dd, emissiveIntensity: 0.95, roughness: 0.4 }); for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) Bx(g, 2.2, 0.04, 0.3, lights, -9.5 + i * 2.9, ceilY - 0.1, 3.4 + j * 3.6, false);
    GYM.built = true; GYM.audit = auditLayout; return true;
  }

  /* 版面自檢：器材外框重疊、走道寬度（給驗證與 Quan 看）*/
  function auditLayout() {
    const it = GYM.items.filter(i => !i.thin && !i.post), bad = [];
    const box = i => { const w = Math.abs(i.ry) > 1 && Math.abs(Math.sin(i.ry || 0)) > 0.7 ? i.d : i.w, d = Math.abs(i.ry) > 1 && Math.abs(Math.sin(i.ry || 0)) > 0.7 ? i.w : i.d; return [i.x - w / 2, i.x + w / 2, i.z - d / 2, i.z + d / 2]; };
    for (let a = 0; a < it.length; a++) for (let b = a + 1; b < it.length; b++) { const A = box(it[a]), B = box(it[b]); if (A[0] < B[1] - 0.02 && A[1] > B[0] + 0.02 && A[2] < B[3] - 0.02 && A[3] > B[2] + 0.02) bad.push([it[a].id, it[b].id]); }
    return { items: it.length, overlaps: bad };
  }


  /* ---------- 誰、何時、練什麼：每個人自己決定 ----------
   * 不是排好的行程。每次「想一想」（約每 10–20 秒一次）時，每個角色用自己的條件算「想動一動」的程度：
   *   個人喜好（每人固定、不同）× 一天的時段（早晨、午休、下班後比較想去）× 距離上次運動多久（越久越想）× 壓力（個性怪癖：愛熬夜、完美主義、熱血的人更需要；愛摸魚的人比較不想）
   * 超過自己的門檻才去；去了練什麼，也看自己對各項目的偏好、剛練過什麼、現在哪台有空。
   * 練完會自己擦器材、喝水，晚上才沖澡。教練不運動，是巡場、示範、擦器材、補水。
   */
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; return (h >>> 0) / 4294967295; };
  const KIND_TYPES = { treadmill: ['treadmill'], bike: ['bike'], elliptical: ['elliptical'], rower: ['rower'], airbike: ['airbike'], curl: ['curl'], bench: ['bench'], squat: ['squat'], machine: ['cable', 'legpress', 'seatedrow', 'chestpress', 'legext', 'lat', 'assist'], rope: ['rope'], sprint: ['sprint'], trx: ['trx'], mat: ['mat'], water: ['water'], snack: ['snack'], locker: ['locker'], shower: ['shower'], coach: ['bench', 'curl', 'squat', 'cable', 'trx', 'mat'], assess: ['assess'] };
  const MAIN = ['gym-run', 'gym-bike', 'gym-elliptical', 'gym-row', 'gym-air', 'gym-curl', 'gym-bench', 'gym-squat', 'gym-machine', 'gym-rope', 'gym-sprint', 'gym-trx'];
  const KIND_OF = k => { const st = window.__office && window.__office.STATES ? window.__office.STATES.find(x => x.k === k) : null; return st && st.gym; };
  const free = (sp, d) => !sp.occ || sp.occ === d || sp.occ.hidden || !sp.occ.state || !sp.occ.state.gym;
  const freeSpots = (kind, d) => GYM.spots.filter(sp => (KIND_TYPES[kind] || []).includes(sp.type) && free(sp, d));
  const stress = d => d.quirks.reduce((a, q) => a + (['overworked', 'caffeine-addict', 'doom-sayer', 'perfectionist', 'hot-blooded', 'meeting-forever'].includes(q.id) ? 0.3 : q.id === 'slacker-pro' || q.id === 'deadpan' ? -0.15 : 0), 0);
  const slotFactor = h => (h >= 7 && h < 9.3) ? 0.9 : (h >= 12 && h < 13.6) ? 1.0 : (h >= 17.3 && h < 20.5) ? 1.25 : (h >= 9.3 && h < 12) || (h >= 13.6 && h < 17.3) ? 0.28 : 0.04;
  const sim = () => (R.ctx && R.ctx.now ? R.ctx.now() * 1000 : Date.now());   // 世界模擬時間（毫秒）

  GYM.urge = (d, h) => {
    const pref = 0.25 + hash(d.role.id + '健') * 0.9, since = d.gymLast ? (sim() - d.gymLast) / 3.6e6 : 20 + hash(d.role.id + '久') * 20;
    return pref * slotFactor(h) * (0.5 + Math.min(since, 48) / 24) * (1 + stress(d));
  };
  GYM.choose = (d, ENV) => {
    const id = d.role.id, h = ENV.h;
    // 離開前先把自己佔的位子讓出來
    GYM.spots.forEach(sp => { if (sp.occ === d && !(d.state && d.state.gym)) sp.occ = null; });
    const cur = d.state && d.state.gym;
    if (id === 'coach') { if (Math.random() > 0.8) return null; const pool = ['gym-coach', 'gym-coach', 'gym-assess', 'gym-assess', 'gym-wipe', 'gym-water', 'gym-stretch']; return pool[Math.floor(Math.random() * pool.length)]; }
    if (d.hidden) return null;
    // 練完的收尾：擦器材 → 喝水 → （傍晚以後）補給或沖澡 → 回去工作
    if (cur && d.gymChain && d.gymChain.length) { const nx = d.gymChain.shift(); if (freeSpots(KIND_OF(nx), d).length || nx === 'gym-wipe') return nx; }
    if (cur) { return null; }   // 收尾結束，回到一般狀態
    if (h >= 22 || h < 5) return null;
    const p = Math.min(0.34, GYM.urge(d, h) * 0.12);
    if (Math.random() > p) return null;
    // 挑項目：每人對各項目的偏好不同；剛運動過 3 小時內只想拉筋或補水；沒位子的項目不選
    const since = d.gymLast ? (sim() - d.gymLast) / 3.6e6 : 99;
    let cand = since < 3 ? ['gym-stretch', 'gym-water'] : MAIN.concat(['gym-stretch']);
    cand = cand.filter(k => freeSpots(KIND_OF(k), d).length);
    if (!cand.length) return null;
    const w = cand.map(k => 0.2 + hash(id + k) * 1.6 + (k === 'gym-stretch' && h >= 17 ? 0.5 : 0));
    let r = Math.random() * w.reduce((a, b) => a + b, 0), pick = cand[0]; for (let i = 0; i < cand.length; i++) { r -= w[i]; if (r <= 0) { pick = cand[i]; break; } }
    d.gymChain = ['gym-wipe', 'gym-water'];
    if (h >= 17.3 && hash(id + '澡') > 0.4) d.gymChain.push('gym-shower'); else if (hash(id + '餐') > 0.5) d.gymChain.push('gym-snack');
    if (pick === 'gym-stretch') d.gymChain = ['gym-water'];
    d.gymLast = sim();
    return pick;
  };
  const prevErrand = R.errand;
  R.errand = (d, st, pl) => {
    if (pl === 'gym' && st.gym) {
      const O = window.__office, ctx = R.ctx; if (!ctx || !GYM.built) return null;
      const fi = ctx.FLOORS.findIndex(f => f.tag === '7F'); if (fi < 0) return null;
      GYM.spots.forEach(sp => { if (sp.occ === d) sp.occ = null; });
      let kind = st.gym, sp = null;
      if (kind === 'wipe') { const it = GYM.items.filter(i => i.kind === 'sanitize'); const q = it[Math.floor(Math.random() * it.length)]; if (q) sp = { x: q.x, z: q.z + 0.5, h: Math.PI }; }
      else { const list = freeSpots(kind, d); sp = list[Math.floor(Math.random() * list.length)]; }
      if (!sp) return null;
      if (sp.id) sp.occ = d;
      d.gymDur = sp.dur ? sp.dur[0] + Math.random() * (sp.dur[1] - sp.dur[0]) : 15 + Math.random() * 15;
      return { fi, pt: ctx.P(sp.x, sp.z), heading: sp.h, exact: !!sp.exact };
    }
    return prevErrand ? prevErrand(d, st, pl) : null;
  };

  R.deco = R.deco || {};
  R.deco.gym = (r, g, h) => buildGym(r, g, h);
})();
