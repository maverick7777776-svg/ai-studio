/* 每日寫實升級：7F 擴充層（彈性辦公區＋擴充預留區）
 *
 * 參考的真實做法（2026-11-23 查：共享辦公／hot desking 的常見配置）：
 *  - 不固定座位：每天用預約系統訂位，桌邊的小燈標狀態（綠＝空位、黃＝已預約未報到、紅＝使用中）；
 *    預約後超過報到時間沒來，系統自動釋出（no-show auto-release），所以空位會在上午中段變多。
 *  - 清桌政策（clean desk）：個人物品不留在桌上，下班收進置物櫃；桌上只留公用的螢幕、擴充座、鍵盤滑鼠，離座前用消毒濕巾擦桌面。
 *  - 桌子是電動升降桌（兩節升降柱＋控制面板），桌下走線槽、桌面出線盒；對坐的桌子中間有吸音隔板。
 *  - 置物櫃是智慧櫃（號碼＋感應鎖＋狀態燈），通常一個座位配一格；角落有單人電話亭講電話不吵人；印表機旁分類回收。
 *  - 擴充預留區：還沒進駐的空間先鋪高架地板（600 mm 方塊），地板下走電源與網路線；施工時掀開幾塊、圍三角錐，桌椅成箱包膜待組裝。
 * 預約、報到、離開時間是依日期算出來的模擬值，同一天重開頁面結果一樣。
 */
(function () {
  'use strict';
  if (!window.OFFICE_REALISM) return;
  const R = window.OFFICE_REALISM;
  let T = null;
  const Y0 = 0.125;   // 樓板面
  const DESKS = [], LOCKERS = [];
  let kiosk = null;

  const tpMs = () => { const O = window.__office; return (O && O.WCLK ? O.WCLK.ms : Date.now()) + 8 * 3600e3; };
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  const font = (x, px, wt = 800) => { x.font = `${wt} ${px}px "Noto Sans TC",sans-serif`; };

  // 同參數材質共用（mergeStatic 依材質合併，材質越少繪製次數越少）
  const MATS = new Map();
  const std = o => { const plain = !o.map && !o.transparent && !o.emissiveMap; const k = plain ? JSON.stringify(o) : null;
    if (k && MATS.has(k)) return MATS.get(k); const m = new T.MeshStandardMaterial(Object.assign({ roughness: 0.6, metalness: 0 }, o)); if (k) MATS.set(k, m); return m; };
  function box(g, w, h, d, m, x, y, z, cast = true) { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; g.add(o); return o; }
  function cyl(g, r1, r2, h, m, x, y, z, seg = 14) { const o = new T.Mesh(new T.CylinderGeometry(r1, r2, h, seg), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; g.add(o); return o; }

  /* 號碼牌貼圖集：一張圖放很多格，每塊牌子只換 UV，全部共用同一個材質 */
  function atlas(labels, cell, draw) {
    const cols = 8, rows = Math.ceil(labels.length / cols);
    const tex = canvasTex(cols * cell[0], rows * cell[1], (x) => labels.forEach((s, i) => { x.save(); x.translate((i % cols) * cell[0], Math.floor(i / cols) * cell[1]); draw(x, s, cell[0], cell[1]); x.restore(); }));
    const mat = std({ map: tex, roughness: 0.5 });
    return { mat, plane(g, i, w, h, x, y, z, ry = 0) {
      const geo = new T.PlaneGeometry(w, h), uv = geo.attributes.uv, c = i % cols, r = Math.floor(i / cols);
      const u0 = c / cols, u1 = (c + 1) / cols, v1 = 1 - r / rows, v0 = 1 - (r + 1) / rows;
      [[u0, v1], [u1, v1], [u0, v0], [u1, v0]].forEach(([u, v], k) => uv.setXY(k, u, v)); uv.needsUpdate = true;
      const o = new T.Mesh(geo, mat); o.position.set(x, y, z); o.rotation.y = ry; g.add(o); return o; } };
  }

  let M = null;
  function mats() {
    if (M) return M;
    const felt = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#6d8582'; x.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '0,0,0'},${Math.random() * 0.07})`; x.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5); } });
    felt.wrapS = felt.wrapT = T.RepeatWrapping;
    const wall = canvasTex(512, 288, (x, w, h) => {   // 公用螢幕的登入畫面（使用中才亮）
      const gr = x.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#1d3b4f'); gr.addColorStop(1, '#3b6d6a'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
      x.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 7; i++) { x.beginPath(); x.arc(w * (0.2 + i * 0.13), h * 0.8, 60 + i * 14, 0, 6.28); x.fill(); }
      x.fillStyle = 'rgba(255,255,255,.85)'; x.fillRect(0, 0, w, 16); x.fillStyle = '#e8edf0'; x.fillRect(20, 40, 210, 150); x.fillRect(250, 40, 240, 70); x.fillRect(250, 120, 240, 70);
      x.fillStyle = '#9fb3bf'; for (let i = 0; i < 6; i++) x.fillRect(32, 56 + i * 20, 160 - (i % 3) * 30, 8);
      x.fillStyle = '#3b6d6a'; x.fillRect(262, 56, 120, 10); x.fillRect(262, 136, 90, 10);
    });
    M = {
      top: std({ color: 0xf1efe9, roughness: 0.42 }), edge: std({ color: 0xcfcbc2, roughness: 0.5 }),
      steel: std({ color: 0x2b2d31, roughness: 0.38, metalness: 0.65 }), col: std({ color: 0x45484e, roughness: 0.35, metalness: 0.6 }),
      alu: std({ color: 0xbfc3c8, roughness: 0.3, metalness: 0.85 }), black: std({ color: 0x17181a, roughness: 0.4 }),
      felt: new T.MeshStandardMaterial({ map: felt, roughness: 1 }), screenOff: std({ color: 0x0b0c0e, roughness: 0.12, metalness: 0.3 }),
      screenOn: new T.MeshStandardMaterial({ map: wall, emissive: 0xffffff, emissiveMap: wall, emissiveIntensity: 0.75, roughness: 0.2 }),
      key: std({ color: 0xdedcd6, roughness: 0.55 }), mesh: std({ color: 0x2e3236, roughness: 0.8 }), fabric: std({ color: 0x3c4a55, roughness: 0.95 }),
      ledFree: std({ color: 0x2bd46a, emissive: 0x2bd46a, emissiveIntensity: 1.6 }), ledHeld: std({ color: 0xf5a524, emissive: 0xf5a524, emissiveIntensity: 1.6 }), ledBusy: std({ color: 0xe5484d, emissive: 0xe5484d, emissiveIntensity: 1.6 }),
      locker: std({ color: 0xd9dcdf, roughness: 0.45, metalness: 0.35 }), lockerBody: std({ color: 0xb9bdc2, roughness: 0.5, metalness: 0.4 }),
      glass: new T.MeshPhysicalMaterial({ color: 0xdfeeee, roughness: 0.05, transmission: 0.85, transparent: true, opacity: 0.35, depthWrite: false }),
      warm: std({ color: 0xfff4dc, emissive: 0xfff1d0, emissiveIntensity: 1.2 }), white: std({ color: 0xf4f4f2, roughness: 0.6 }),
    };
    return M;
  }

  /* ---------- 地毯方塊：50 cm 一塊、相鄰塊轉 90 度鋪（quarter turn），看得到紋路方向交錯 ---------- */
  function carpet(r, g) {
    const w = r.w - 0.3, d = r.d - 0.3;
    const t = canvasTex(512, 512, (x, W, H) => {
      const n = 4, s = W / n;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        x.fillStyle = (i + j) % 2 ? '#5d6268' : '#585d63'; x.fillRect(i * s, j * s, s, s);
        x.strokeStyle = 'rgba(255,255,255,.05)'; x.lineWidth = 2;
        for (let k = 4; k < s; k += 7) { x.beginPath(); if ((i + j) % 2) { x.moveTo(i * s + k, j * s); x.lineTo(i * s + k, j * s + s); } else { x.moveTo(i * s, j * s + k); x.lineTo(i * s + s, j * s + k); } x.stroke(); }
        x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = 1.5; x.strokeRect(i * s + 0.5, j * s + 0.5, s - 1, s - 1);
      }
      for (let i = 0; i < 14000; i++) { x.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '0,0,0'},${Math.random() * 0.08})`; x.fillRect(Math.random() * W, Math.random() * H, 1.4, 1.4); }
    });
    t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(w / 2, d / 2);
    const f = box(g, w, 0.012, d, new T.MeshStandardMaterial({ map: t, roughness: 1 }), r.cx, 0.12, r.cz, false); f.userData.keep = true;
  }

  /* ---------- 一張升降桌（含公用設備、個人物品、狀態燈） ---------- */
  function desk(g, x, z, face, idx, tags) {
    const m = mats(), top = Y0 + 0.75;
    box(g, 1.6, 0.025, 0.8, m.top, x, top - 0.0125, z); box(g, 1.6, 0.012, 0.8, m.edge, x, top - 0.031, z, false);
    [-0.68, 0.68].forEach(dx => {
      box(g, 0.08, 0.36, 0.06, m.col, x + dx, Y0 + 0.2, z); box(g, 0.065, 0.32, 0.048, m.alu, x + dx, Y0 + 0.53, z);   // 兩節升降柱
      box(g, 0.07, 0.04, 0.7, m.steel, x + dx, Y0 + 0.02, z); box(g, 0.06, 0.03, 0.68, m.steel, x + dx, top - 0.05, z);
    });
    box(g, 1.3, 0.05, 0.05, m.steel, x, top - 0.07, z - face * 0.1);                                   // 橫樑（內有馬達）
    box(g, 1.1, 0.09, 0.18, m.mesh, x, top - 0.12, z - face * 0.26, false);                              // 桌下走線槽
    box(g, 0.3, 0.014, 0.1, m.black, x + 0.45, top + 0.004, z - face * 0.32, false);                     // 桌面出線盒
    box(g, 0.1, 0.022, 0.05, m.black, x + 0.66, top - 0.04, z + face * 0.38, false);                     // 升降控制面板
    // 公用：螢幕臂＋27 吋螢幕、擴充座、鍵盤滑鼠
    cyl(g, 0.018, 0.018, 0.42, m.alu, x, top + 0.21, z - face * 0.35); box(g, 0.04, 0.03, 0.2, m.alu, x, top + 0.38, z - face * 0.26);
    box(g, 0.62, 0.37, 0.035, m.black, x, top + 0.38, z - face * 0.17);
    const scr = new T.Mesh(new T.PlaneGeometry(0.595, 0.335), m.screenOff); scr.position.set(x, top + 0.385, z - face * 0.17 + face * 0.0185); scr.rotation.y = face > 0 ? 0 : Math.PI; g.add(scr); const scrOff = scr.clone(); scrOff.position.z -= face * 0.001; g.add(scrOff);
    box(g, 0.13, 0.03, 0.08, m.black, x - 0.5, top + 0.015, z - face * 0.28);
    box(g, 0.43, 0.016, 0.13, m.key, x - 0.02, top + 0.008, z + face * 0.18, false); box(g, 0.06, 0.02, 0.1, m.key, x + 0.3, top + 0.01, z + face * 0.2, false);
    tags.plane(g, idx, 0.14, 0.05, x - 0.62, top - 0.03, z + face * 0.403, face > 0 ? 0 : Math.PI);
    const led = box(g, 0.03, 0.012, 0.03, m.ledFree, x - 0.74, top + 0.006, z + face * 0.36, false); 
    // 個人物品：使用中才出現（清桌政策，下班收回置物櫃）
    const it = new T.Group(); it.visible = false; g.add(it);
    const s = hash('desk' + idx);
    const lap = new T.Group(); lap.position.set(x + 0.38, top, z + face * 0.08); lap.rotation.y = (face > 0 ? 0 : Math.PI) + (s - 0.5) * 0.5; it.add(lap);
    box(lap, 0.32, 0.014, 0.22, m.alu, 0, 0.007, 0, false); const sc = box(lap, 0.32, 0.21, 0.008, m.alu, 0, 0.11, -0.11, false); sc.rotation.x = -0.22;
    const ls = new T.Mesh(new T.PlaneGeometry(0.29, 0.18), m.screenOn); ls.position.set(0, 0.112, -0.104); ls.rotation.x = -0.22; lap.add(ls);
    const mugC = [0xf2efe8, 0x2f5d7c, 0xc4553f, 0x3f6b4a, 0xe8c36a][Math.floor(s * 5)];
    cyl(it, 0.04, 0.036, 0.1, std({ color: mugC, roughness: 0.35 }), x - 0.3, top + 0.05, z + face * 0.25);
    box(it, 0.15, 0.014, 0.21, std({ color: [0x2a2d34, 0x8a3b2e, 0x2f4f6f][Math.floor(s * 3)], roughness: 0.7 }), x - 0.12, top + 0.007, z - face * 0.05, false);
    if (s > 0.5) cyl(it, 0.032, 0.032, 0.22, std({ color: 0x8fb8c8, roughness: 0.25, metalness: 0.6 }), x + 0.68, top + 0.11, z - face * 0.1);   // 保溫瓶
    it.traverse(o => { o.userData.keep = true; });
    chair(g, x + (s - 0.5) * 0.2, z + face * 0.74, face);
    DESKS.push({ idx, led, scr, it, st: '' });
  }
  function chair(g, x, z, face) {   // 人體工學椅：五爪腳、氣壓棒、網背、扶手
    const m = mats(), c = new T.Group(); c.position.set(x, Y0, z); c.rotation.y = face > 0 ? 0 : Math.PI; g.add(c);
    for (let k = 0; k < 5; k++) { const a = k * 1.2566, l = box(c, 0.035, 0.03, 0.3, m.steel, Math.sin(a) * 0.15, 0.07, Math.cos(a) * 0.15); l.rotation.y = a; cyl(c, 0.025, 0.025, 0.04, m.black, Math.sin(a) * 0.3, 0.025, Math.cos(a) * 0.3, 8); }
    cyl(c, 0.025, 0.03, 0.34, m.alu, 0, 0.25, 0, 10);
    box(c, 0.48, 0.07, 0.46, m.fabric, 0, 0.46, 0); box(c, 0.44, 0.5, 0.035, m.mesh, 0, 0.8, 0.25).rotation.x = -0.12;
    [-1, 1].forEach(sd => { box(c, 0.03, 0.2, 0.03, m.steel, sd * 0.25, 0.58, 0.05); box(c, 0.07, 0.025, 0.24, m.black, sd * 0.25, 0.69, 0.02); });
  }

  /* ---------- 彈性辦公區 ---------- */
  function buildFlex(r, g) {
    const m = mats(), { x0, x1, cx, cz, sgn } = r, wallZ = r.outZ - sgn * 0.9, ry = sgn > 0 ? 0 : Math.PI;
    carpet(r, g);
    const tags = atlas(Array.from({ length: 16 }, (_, i) => `7F-${String(i + 1).padStart(2, '0')}`), [128, 48], (x, s, w, h) => { x.fillStyle = '#2b2d31'; x.fillRect(0, 0, w, h); x.fillStyle = '#f1efe9'; font(x, 26); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, w / 2, h / 2 + 1); });
    // 三組四人桌：兩兩對坐、中間吸音隔板
    let idx = 0;
    [-4.6, 0, 4.6].forEach(dx => {
      const X = cx + dx;
      [-0.8, 0.8].forEach(ox => { desk(g, X + ox, cz - 0.41, -1, idx++, tags); desk(g, X + ox, cz + 0.41, 1, idx++, tags); });
      box(g, 3.2, 0.45, 0.03, m.felt, X, Y0 + 0.75 + 0.225, cz);
    });
    // 智慧置物櫃：兩排 8 格，一格配一個座位
    const lx0 = x0 + 0.6, lz = wallZ + sgn * 0.3, nums = atlas(Array.from({ length: 16 }, (_, i) => String(i + 1).padStart(2, '0')), [64, 40], (x, s, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#2b2d31'; font(x, 24); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, w / 2, h / 2 + 1); });
    box(g, 8 * 0.45 + 0.06, 1.9, 0.5, m.lockerBody, lx0 + 4 * 0.45, Y0 + 0.95, lz);
    for (let i = 0; i < 16; i++) {
      const c = i % 8, rw = Math.floor(i / 8), x = lx0 + 0.225 + c * 0.45, y = Y0 + 1.42 - rw * 0.9, fz = lz + sgn * 0.255;
      box(g, 0.43, 0.86, 0.02, m.locker, x, y, fz, false);
      nums.plane(g, i, 0.09, 0.056, x - 0.12, y + 0.3, fz + sgn * 0.011, ry);
      box(g, 0.06, 0.09, 0.012, m.black, x + 0.15, y + 0.05, fz + sgn * 0.016, false);                     // 感應鎖
      const led = box(g, 0.018, 0.018, 0.01, m.ledFree, x + 0.15, y + 0.11, fz + sgn * 0.02, false); LOCKERS.push(led);
    }
    const head = canvasTex(1024, 128, (x, w, h) => { x.fillStyle = '#2b2d31'; x.fillRect(0, 0, w, h); x.fillStyle = '#f1efe9'; font(x, 44); x.fillText('置物櫃・清桌政策', 28, 58); font(x, 26, 600); x.fillStyle = '#c7cbd0'; x.fillText('離座帶走個人物品　下班收進置物櫃　離開前用濕巾擦桌面', 28, 104); });
    const hp = new T.Mesh(new T.PlaneGeometry(3.66, 0.46), std({ map: head, roughness: 0.5 })); hp.position.set(lx0 + 1.8, Y0 + 2.16, lz + sgn * 0.25); hp.rotation.y = ry; g.add(hp);
    // 消毒濕巾＋分類回收＋事務機
    const sx = lx0 + 4.4;
    box(g, 0.9, 0.75, 0.55, m.white, sx, Y0 + 0.375, lz); cyl(g, 0.06, 0.06, 0.2, std({ color: 0x3a8fc1, roughness: 0.4 }), sx - 0.25, Y0 + 0.85, lz);
    box(g, 0.62, 0.42, 0.5, std({ color: 0xe6e6e3, roughness: 0.5 }), sx + 0.12, Y0 + 0.96, lz); box(g, 0.5, 0.02, 0.32, m.black, sx + 0.12, Y0 + 1.18, lz);
    [[0x2f6fb0, '紙'], [0x6a6e74, '一般'], [0xe0a526, '塑膠']].forEach(([c], i) => box(g, 0.32, 0.62, 0.36, std({ color: c, roughness: 0.6 }), sx + 0.75 + i * 0.36, Y0 + 0.31, lz));
    // 單人電話亭
    const bx = x1 - 0.85, bz = wallZ + sgn * 0.65, bt = new T.Group(); bt.position.set(bx, Y0, bz); bt.rotation.y = ry; g.add(bt);
    box(bt, 1.0, 2.2, 0.06, m.felt, 0, 1.1, -0.47); [-1, 1].forEach(sd => box(bt, 0.06, 2.2, 1.0, m.felt, sd * 0.47, 1.1, 0)); box(bt, 1.0, 0.08, 1.0, m.steel, 0, 2.24, 0);
    const gl = new T.Mesh(new T.PlaneGeometry(0.88, 2.05), m.glass); gl.position.set(0, 1.08, 0.48); gl.userData.keep = true; bt.add(gl);
    box(bt, 0.5, 0.03, 0.3, m.top, 0, 1.05, -0.3); cyl(bt, 0.18, 0.18, 0.05, m.fabric, 0, 0.62, 0.05); cyl(bt, 0.03, 0.03, 0.55, m.alu, 0, 0.32, 0.05, 8);
    box(bt, 0.6, 0.02, 0.6, m.warm, 0, 2.19, 0, false);
    // 訂位機：立式平板，顯示今天的座位圖（隨狀態重畫）
    const kx = x0 + 0.9 + 0.0, kz = r.inZ - sgn * 0.3;
    cyl(g, 0.03, 0.03, 1.1, m.alu, kx, Y0 + 0.55, kz, 10); box(g, 0.3, 0.02, 0.3, m.steel, kx, Y0 + 0.01, kz);
    const kc = document.createElement('canvas'); kc.width = 320; kc.height = 220; const kt = new T.CanvasTexture(kc); kt.colorSpace = T.SRGBColorSpace;
    box(g, 0.36, 0.26, 0.025, m.black, kx, Y0 + 1.22, kz);
    const kp = new T.Mesh(new T.PlaneGeometry(0.33, 0.227), new T.MeshStandardMaterial({ map: kt, emissive: 0xffffff, emissiveMap: kt, emissiveIntensity: 0.6, roughness: 0.3 }));
    kp.position.set(kx, Y0 + 1.22, kz + sgn * 0.014); kp.rotation.y = ry; kp.userData.keep = true; g.add(kp);
    kiosk = { c: kc, t: kt, key: '' };
    // 狀態燈與亮著的螢幕改成實例化：幾十個小東西各算一次繪製太浪費，合成三批
    const toInst = (list, mat) => { const im = new T.InstancedMesh(list[0].geometry, mat, list.length); im.userData.keep = true; im.frustumCulled = false;
      list.forEach((o, i) => { o.updateMatrix(); im.setMatrixAt(i, o.matrix); o.parent.remove(o); o.userData.im = im; o.userData.i = i; o.userData.m0 = o.matrix.clone(); });
      g.add(im); return im; };
    const deskLeds = DESKS.map(d => d.led), ledMat = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
    [toInst(deskLeds, ledMat), toInst(LOCKERS, ledMat)].forEach(im => { for (let i = 0; i < im.count; i++) im.setColorAt(i, COL.free); im.instanceColor.needsUpdate = true; });
    toInst(DESKS.map(d => d.scr), m.screenOn); DESKS.forEach(d => setOn(d.scr, false));
    return true;
  }

  /* ---------- 擴充預留區：高架地板、掀開的地板、成箱包膜的家具、施工圍欄 ---------- */
  function buildReserve(r, g, h) {
    const m = mats(), { x0, x1, cx, cz, sgn } = r, wallZ = r.outZ - sgn * 0.9, ry = sgn > 0 ? 0 : Math.PI;
    const raised = canvasTex(256, 256, (x, w, hh) => { const n = 4, s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = (i * 7 + j * 3) % 5 ? '#c9ccd0' : '#c3c6ca'; x.fillRect(i * s, j * s, s, s); } for (let i = 0; i < 6000; i++) { x.fillStyle = `rgba(0,0,0,${Math.random() * 0.05})`; x.fillRect(Math.random() * w, Math.random() * hh, 1.3, 1.3); } x.fillStyle = '#6a6e74'; for (let i = 0; i <= n; i++) { x.fillRect(i * s - 1, 0, 2, hh); x.fillRect(0, i * s - 1, w, 2); } });
    raised.wrapS = raised.wrapT = T.RepeatWrapping; const w = r.w - 0.3, d = r.d - 0.3; raised.repeat.set(w / 2.4, d / 2.4);
    const fl = box(g, w, 0.012, d, new T.MeshStandardMaterial({ map: raised, roughness: 0.7 }), cx, 0.12, cz, false); fl.userData.keep = true;
    // 掀開的兩塊地板：底下的黑色空腔、黃色電源線、灰色網路線，旁邊立著吸盤搬板器
    const holes = [[x0 + 6.3, cz + 0.3], [x0 + 6.9, cz + 0.3]];
    const cavity = std({ color: 0x1b1c1f, roughness: 1 });
    holes.forEach(([hx, hz]) => box(g, 0.6, 0.014, 0.6, cavity, hx, 0.128, hz, false));
    [[0xe8c23a, -0.1], [0x8b9096, 0.08], [0x3c7fc0, 0.18]].forEach(([c, oz]) => box(g, 1.25, 0.03, 0.03, std({ color: c, roughness: 0.6 }), x0 + 6.6, 0.15, cz + 0.3 + oz, false));
    const lifted = box(g, 0.6, 0.035, 0.6, std({ color: 0xc9ccd0, roughness: 0.7 }), x0 + 7.7, 0.45, cz + 0.65); lifted.rotation.x = 1.25;
    box(g, 0.12, 0.05, 0.08, m.black, x0 + 7.4, 0.16, cz - 0.3);
    // 三角錐＋圍欄帶
    const cone = std({ color: 0xf26b1f, roughness: 0.6 }), band = std({ color: 0xf4f4f2, roughness: 0.6 });
    const cones = [[x0 + 5.7, cz - 0.35], [x0 + 7.6, cz - 0.35], [x0 + 7.6, cz + 1.05], [x0 + 5.7, cz + 1.05]];
    cones.forEach(([px, pz]) => { box(g, 0.3, 0.03, 0.3, m.black, px, Y0 + 0.015, pz); const c = new T.Mesh(new T.ConeGeometry(0.12, 0.5, 14), cone); c.position.set(px, Y0 + 0.27, pz); c.castShadow = true; g.add(c); cyl(g, 0.088, 0.1, 0.07, band, px, Y0 + 0.28, pz); });
    const tape = canvasTex(256, 32, (x, W, H) => { for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#1c1c1c' : '#f2c21a'; x.beginPath(); x.moveTo(i * 16, 0); x.lineTo(i * 16 + 16, 0); x.lineTo(i * 16, H); x.lineTo(i * 16 - 16, H); x.fill(); } });
    tape.wrapS = T.RepeatWrapping; const tm = new T.MeshStandardMaterial({ map: tape, roughness: 0.6, side: T.DoubleSide });
    cones.forEach((a, i) => { const b = cones[(i + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]), t2 = new T.Mesh(new T.PlaneGeometry(L, 0.05), tm); t2.position.set((a[0] + b[0]) / 2, Y0 + 0.48, (a[1] + b[1]) / 2); t2.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]); g.add(t2); });
    // 成箱的桌板與包膜的椅子（棧板墊高，不直接放地上）
    const ply = std({ color: 0xb48a58, roughness: 0.85 }), card = std({ color: 0xc8a272, roughness: 0.9 }), wrap = new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.25, transmission: 0.5, transparent: true, opacity: 0.55, depthWrite: false });
    const px0 = x0 + 10.5, pz = wallZ + sgn * 1.0;
    [0, 1].forEach(k => { const X = px0 + k * 1.6; box(g, 1.2, 0.14, 1.0, ply, X, Y0 + 0.07, pz); for (let s = 0; s < 5; s++) box(g, 1.65, 0.11, 0.85, card, X, Y0 + 0.2 + s * 0.115, pz).rotation.y = Math.PI / 2 * 0 + (s % 2) * 0.02; });
    for (let i = 0; i < 6; i++) { const X = px0 + 3.4 + (i % 3) * 0.7, Z = pz + Math.floor(i / 3) * 0.8 * sgn; chair(g, X, Z, -sgn); const wb = new T.Mesh(new T.BoxGeometry(0.62, 1.05, 0.62), wrap); wb.position.set(X, Y0 + 0.55, Z); wb.userData.keep = true; g.add(wb); }
    // 第二期座位組裝到一半：東半邊先立好升降桌腳，前排已裝桌板（還貼著保護膜），每個座位地上有開好的出線地板盒
    const film = new T.MeshPhysicalMaterial({ color: 0xf6f6f4, roughness: 0.3, transmission: 0.3, transparent: true, opacity: 0.85 });
    const fbox = std({ color: 0x2b2d31, roughness: 0.6 }), ylw = std({ color: 0xe8c23a, roughness: 0.6 });
    for (let row = 0; row < 2; row++) for (let i = 0; i < 6; i++) {
      const X = x0 + 15.2 + i * 1.75, Z = cz + (row ? 1.0 : -1.0);
      [-0.68, 0.68].forEach(dx => { box(g, 0.08, 0.36, 0.06, m.col, X + dx, Y0 + 0.2, Z); box(g, 0.065, 0.3, 0.048, m.alu, X + dx, Y0 + 0.52, Z); box(g, 0.07, 0.04, 0.7, m.steel, X + dx, Y0 + 0.02, Z); box(g, 0.06, 0.03, 0.68, m.steel, X + dx, Y0 + 0.69, Z); });
      box(g, 1.3, 0.05, 0.05, m.steel, X, Y0 + 0.68, Z);
      if (row === 0 && i < 4) { const tp = new T.Mesh(new T.BoxGeometry(1.6, 0.03, 0.8), film); tp.position.set(X, Y0 + 0.72, Z); tp.castShadow = true; tp.userData.keep = true; g.add(tp); }
      box(g, 0.2, 0.012, 0.2, fbox, X, 0.13, Z + (row ? 0.55 : -0.55), false); box(g, 0.03, 0.05, 0.03, ylw, X + 0.04, 0.15, Z + (row ? 0.55 : -0.55), false);
    }
    // 線盤、A 字梯、工作燈
    const reel = std({ color: 0x8a5a2b, roughness: 0.85 });
    [0, 1].forEach(k => { const c = new T.Mesh(new T.CylinderGeometry(0.32, 0.32, 0.05, 20), reel); c.rotation.z = Math.PI / 2; c.position.set(x0 + 3.2 + k * 0.34, Y0 + 0.32, pz); g.add(c); });
    box(g, 0.29, 0.24, 0.24, std({ color: 0x2f6fb0, roughness: 0.5 }), x0 + 3.37, Y0 + 0.32, pz);
    const lad = new T.Group(); lad.position.set(x0 + 9.2, Y0, cz + 1.6 * sgn); g.add(lad);
    [-1, 1].forEach(sd => { const a = box(lad, 0.04, 1.7, 0.06, m.alu, -0.22, 0.83, sd * 0.25); a.rotation.z = -0.22; const b = box(lad, 0.04, 1.7, 0.06, m.alu, 0.22, 0.83, sd * 0.25); b.rotation.z = 0.22; });
    for (let s = 0; s < 4; s++) box(lad, 0.06, 0.03, 0.5, m.alu, -0.36 + s * 0.08, 0.3 + s * 0.38, 0);
    // 施工公告＋第二期平面圖
    const note = canvasTex(768, 512, (x, W, H) => {
      x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); x.fillStyle = '#f2c21a'; x.fillRect(0, 0, W, 90); x.fillStyle = '#1c1c1c'; font(x, 52); x.fillText('擴充預留區・施工中', 30, 64);
      font(x, 30, 600); x.fillText('第二期：24 席彈性座位＋2 間電話亭', 30, 150); x.fillText('作業：高架地板下配電源與網路線', 30, 200); x.fillText('非施工人員請勿進入圍欄區', 30, 250);
      x.strokeStyle = '#3a3d42'; x.lineWidth = 3; x.strokeRect(30, 290, 708, 190); for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) x.strokeRect(60 + i * 110, 320 + j * 80, 80, 50);
      font(x, 22, 600); x.fillStyle = '#6a6e74'; x.fillText('預計完工：2027 第一季　負責：總務', 420, 470);
    });
    const easel = new T.Group(); easel.position.set(x0 + 2.0, Y0, r.inZ - sgn * 0.5); easel.rotation.y = ry; g.add(easel);
    [-0.4, 0.4].forEach(ox => box(easel, 0.04, 1.6, 0.04, m.steel, ox, 0.8, 0));
    const np = new T.Mesh(new T.PlaneGeometry(0.96, 0.64), std({ map: note, roughness: 0.6 })); np.position.set(0, 1.2, 0.03); easel.add(np);
    // 工作燈（三腳架＋LED 投光燈）
    const wl = new T.Group(); wl.position.set(x0 + 8.2, Y0, cz - 0.9 * sgn); g.add(wl);
    for (let k = 0; k < 3; k++) { const l = box(wl, 0.025, 1.4, 0.025, m.steel, Math.sin(k * 2.09) * 0.2, 0.68, Math.cos(k * 2.09) * 0.2); l.rotation.set(Math.cos(k * 2.09) * 0.28, 0, -Math.sin(k * 2.09) * 0.28); }
    box(wl, 0.3, 0.22, 0.08, std({ color: 0xe0a526, roughness: 0.5 }), 0, 1.45, 0); box(wl, 0.26, 0.18, 0.01, m.warm, 0, 1.45, -0.045, false);
    if (h && h.makePlant) h.makePlant(g, x1 - 0.8, r.inZ, 0.9);
    return true;
  }

  R.deco = R.deco || {};
  R.deco.flexdesks = (r, g, h) => { T = h.T; initCol(); return r.id === 'flex2' ? buildReserve(r, g, h) : buildFlex(r, g); };

  const COL = {}; let Z0 = null;
  function initCol() { if (COL.free) return; COL.free = new T.Color(0x2bd46a); COL.held = new T.Color(0xf5a524); COL.busy = new T.Color(0xe5484d); Z0 = new T.Matrix4().makeScale(0, 0, 0); }
  function setCol(o, s) { o.userData.im.setColorAt(o.userData.i, COL[s]); o.userData.im.instanceColor.needsUpdate = true; }
  function setOn(o, on) { o.userData.im.setMatrixAt(o.userData.i, on ? o.userData.m0 : Z0); o.userData.im.instanceMatrix.needsUpdate = true; }

  /* ---------- 每天的預約、報到、自動釋出 ---------- */
  function deskState(i, day, wd, hr) {
    if (wd === 0 || wd === 6) return 'free';
    const k = day + '#' + i;
    if (hash(k + 'b') > 0.64) return 'free';                         // 今天沒人訂
    const arrive = 8.4 + hash(k + 'a') * 1.7, leave = 17 + hash(k + 'l') * 2.4, noShow = hash(k + 'n') < 0.12;
    if (hr < 7.5 || hr >= leave) return 'free';
    if (noShow) return hr < 10.5 ? 'held' : 'free';                  // 10:30 還沒報到 → 自動釋出
    return hr < arrive ? 'held' : 'busy';
  }
  function drawKiosk(states, hr) {
    const x = kiosk.c.getContext('2d'), W = 320, H = 220;
    x.fillStyle = '#f4f5f6'; x.fillRect(0, 0, W, H); x.fillStyle = '#2b2d31'; x.fillRect(0, 0, W, 34);
    x.fillStyle = '#ffffff'; font(x, 18); x.fillText('7F 彈性座位　今日', 12, 23);
    const col = { free: '#2bd46a', held: '#f5a524', busy: '#e5484d' };
    states.forEach((s, i) => { const g = Math.floor(i / 4), k = i % 4, X = 20 + g * 100 + (k % 2) * 40, Y = 52 + Math.floor(k / 2) * 46; x.fillStyle = col[s]; x.fillRect(X, Y, 34, 38); x.fillStyle = '#ffffff'; font(x, 13); x.fillText(String(i + 1).padStart(2, '0'), X + 8, Y + 24); });
    const n = s => states.filter(v => v === s).length; x.fillStyle = '#2b2d31'; font(x, 16, 700);
    x.fillText(`空位 ${n('free')}　已預約 ${n('held')}　使用中 ${n('busy')}`, 12, 178);
    font(x, 12, 500); x.fillStyle = '#6a6e74'; x.fillText(hr < 10.5 ? '10:30 前未報到的預約會自動釋出' : '請刷識別證報到', 12, 204);
    kiosk.t.needsUpdate = true;
  }
  let acc = 1e9;
  R.zone({
    id: 'flex-office',
    tick(t, dt) {
      if (!DESKS.length || !T) return;
      acc += dt; if (acc < 1.5) return; acc = 0;
      const z = new Date(tpMs()), day = z.toISOString().slice(0, 10), wd = z.getUTCDay(), hr = z.getUTCHours() + z.getUTCMinutes() / 60, m = mats();
      const states = DESKS.map(d => deskState(d.idx, day, wd, hr));
      DESKS.forEach((d, i) => { const s = states[i]; if (s === d.st) return; d.st = s;
        setCol(d.led, s); setOn(d.scr, s === 'busy'); d.it.visible = s === 'busy';
        if (LOCKERS[d.idx]) setCol(LOCKERS[d.idx], s === 'busy' ? 'busy' : 'free'); });
      const key = states.join(','); if (kiosk && key !== kiosk.key) { kiosk.key = key; drawKiosk(states, hr); }
    },
  });
  R.flex = { DESKS, deskState };   // 測試用
})();
