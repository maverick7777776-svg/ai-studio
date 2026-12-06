/* 6F 共享層：開放座位（熱座位）與共享工作區（專案看板）照實際做法重做（2026-12-06 補跑，每日排程）
 *
 * 現實依據（2026-12-06 查）：
 * - 熱座位最常見的是「長條共用桌（bench）」，一排 2–8 人，每席約 140 cm 寬（最少 120 cm）；
 *   桌面中間有走線脊、每席一組插座、對坐之間一片矮隔屏；公用螢幕掛在螢幕臂上，誰坐誰用（Steelcase、共享辦公家具採購指南）。
 * - 沒有固定座位，所以要有「置物櫃區」：開放格＋上鎖格，刷卡開鎖；每人一個提籃（tote），上班拿去座位、下班連東西一起收回（清桌）。
 * - 靠窗放高吧台（perch）配高腳椅，給短暫停留、換姿勢的人。
 * - 社群經營：軟木公布欄（活動海報、新成員介紹、失物招領）、入口報到平板。
 * - 專案團隊：可移動的雙面磁性白板做實體看板（待辦／進行中／審查／完成，進行中有在製品上限），
 *   每天早上站立會議看燃盡圖；兩週一個衝刺，衝刺越後面完成欄越多。
 * 做法：桌、椅、櫃全部交給 mergeStatic 合併；個人物品（筆電、杯子、提籃）、便利貼用實例化，依日期與時間決定誰來、放在哪。
 */
(function () {
  'use strict';
  const R = window.OFFICE_REALISM; if (!R) return;
  let T = null, H = null, G = null;
  const S = R.cowork6 = { built: false, seats: 0, notes: 0 };
  const Y0 = 0.125, PI = Math.PI;
  const tpMs = () => { const O = window.__office; return (O && O.WCLK ? O.WCLK.ms : Date.now()) + 8 * 3600e3; };
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
  const MS = new Map(); const std = o => { const k = JSON.stringify(o); if (!MS.has(k)) MS.set(k, new T.MeshStandardMaterial(Object.assign({ roughness: 0.6, metalness: 0 }, o))); return MS.get(k); };
  const GC = new Map(); const bg = (w, h, d) => { const k = w + ',' + h + ',' + d; if (!GC.has(k)) GC.set(k, new T.BoxGeometry(w, h, d)); return GC.get(k); };   // §5：同尺寸方塊共用幾何
  const box = (w, h, d, m, x, y, z, cast = true, par = G) => { const o = new T.Mesh(bg(w, h, d), m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; par.add(o); return o; };
  const cyl = (r1, r2, h, m, x, y, z, seg = 12, par = G) => { const o = new T.Mesh(new T.CylinderGeometry(r1, r2, h, seg), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; par.add(o); return o; };
  function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; if (draw) draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; t.userData = { c }; return t; }
  const font = (x, px, wt = 800) => { x.font = `${wt} ${px}px "Noto Sans TC",sans-serif`; };
  const panel = (w, h, tex, x, y, z, ry, emi = 0) => { const m = new T.MeshStandardMaterial({ map: tex, roughness: 0.7 }); if (emi) { m.emissive = new T.Color(0xffffff); m.emissiveMap = tex; m.emissiveIntensity = emi; } const o = new T.Mesh(new T.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.y = ry; G.add(o); return o; };
  const im = (geo, mat, n) => { const o = new T.InstancedMesh(geo, mat, n); o.userData.keep = true; o.castShadow = false; o.receiveShadow = true; o.raycast = () => {}; G.add(o); return o; };
  let M4, Q, V, SC; const vecs = () => { if (!M4) { M4 = new T.Matrix4(); Q = new T.Quaternion(); V = new T.Vector3(); SC = new T.Vector3(); } };

  /* ---------------- 開放座位 ---------------- */
  const SEAT = { list: [], lap: null, scr: null, mug: null, tote: null, key: '' };
  function taskChair(x, z, ry, fab) {
    const c = new T.Group(); c.position.set(x, Y0, z); c.rotation.y = ry; G.add(c);
    const blk = std({ color: 0x24262a, roughness: 0.5, metalness: 0.4 });
    box(0.48, 0.07, 0.46, fab, 0, 0.47, 0, true, c); const b = box(0.44, 0.5, 0.05, fab, 0, 0.78, -0.22, true, c); b.rotation.x = -0.1;
    cyl(0.022, 0.022, 0.36, blk, 0, 0.26, 0, 8, c); cyl(0.3, 0.3, 0.025, blk, 0, 0.06, 0, 5, c);
    return c;
  }
  function buildCowork(r, g) {
    G = g; const { x0, x1, cx, cz, z0, z1 } = r, k = r.sgn, out = r.outZ;
    const top = std({ color: 0xf1f0ec, roughness: 0.45 }), edge = std({ color: 0x8a6a48, roughness: 0.55 }), white = std({ color: 0xe9eaec, roughness: 0.4, metalness: 0.5 }),
      blk = std({ color: 0x1f2124, roughness: 0.45, metalness: 0.4 }), screen = new T.MeshPhysicalMaterial({ color: 0xdfe6e4, roughness: 0.35, transparent: true, opacity: 0.55, transmission: 0 }),
      fabA = std({ color: 0x4f6b78, roughness: 0.9 }), fabB = std({ color: 0x6f7f5e, roughness: 0.9 }), felt = std({ color: 0x5c6670, roughness: 0.95 });
    const ty = Y0 + 0.74, runs = [cx - 3.4, cx + 3.4], rz = cz + k * 1.2, W1 = 1.4, N = 4, L = W1 * N;
    runs.forEach((RX, ri) => {
      [-1, 1].forEach(side => {
        box(L, 0.025, 0.7, top, RX, ty, rz + side * 0.375);                                        // 桌板（霧面白美耐板）
        box(L, 0.028, 0.012, edge, RX, ty, rz + side * 0.726, false);                               // 橡木封邊
      });
      box(L, 0.1, 0.06, blk, RX, ty - 0.07, rz, false);                                              // 走線脊
      box(L - 0.1, 0.36, 0.012, screen, RX, ty + 0.19, rz, false).castShadow = false;                // 對坐之間的矮隔屏
      [-L / 2 + 0.06, 0, L / 2 - 0.06].forEach(o => { box(0.06, 0.72, 0.06, white, RX + o, Y0 + 0.36, rz, true); box(0.06, 0.04, 1.35, white, RX + o, Y0 + 0.02, rz, true); });   // T 字腳
      for (let i = 0; i < N; i++) [-1, 1].forEach(side => {
        const sx = RX - L / 2 + W1 * (i + 0.5), sz = rz + side * 0.36, face = side > 0 ? PI : 0;   // 人坐在 rz+side*1.05，面向脊
        box(0.16, 0.035, 0.06, blk, sx + 0.35, ty + 0.03, rz + side * 0.06, false);                  // 掀蓋插座
        cyl(0.012, 0.012, 0.42, white, sx, ty + 0.21, rz + side * 0.07, 6);                           // 螢幕臂立柱
        const mon = box(0.6, 0.36, 0.025, blk, sx, ty + 0.42, sz - side * 0.18); mon.rotation.y = face;   // 公用 24 吋螢幕
        const cz2 = rz + side * 1.02; taskChair(sx, cz2, face + (hash('c' + ri + i + side) - 0.5) * 0.5, ri ? fabB : fabA);
        SEAT.list.push({ x: sx, z: sz + side * 0.06, side, face, id: `${ri}-${i}-${side}`, cz: cz2 });
      });
      // 毛氈線型吊燈（每排一支，下緣發光）
      box(L - 0.6, 0.12, 0.24, felt, RX, 2.95, rz, false);
      const strip = box(L - 0.7, 0.01, 0.1, new T.MeshStandardMaterial({ color: 0xfff8ec, emissive: 0xfff1d8, emissiveIntensity: 1.3 }), RX, 2.885, rz, false); strip.userData.keep = true; SEAT.lamps = (SEAT.lamps || []).concat(strip);
      [-1, 1].forEach(s => cyl(0.003, 0.003, 0.5, blk, RX + s * (L / 2 - 0.6), 3.26, rz, 4));
    });
    S.seats = SEAT.list.length;
    // 個人物品：筆電（底＋螢幕）、杯子、地上的提籃。實例化，沒人坐的位置縮成 0
    const n = SEAT.list.length;
    SEAT.lap = im(new T.BoxGeometry(0.32, 0.015, 0.22), std({ color: 0xb9bcc0, roughness: 0.3, metalness: 0.7 }), n);
    SEAT.scr = im(new T.BoxGeometry(0.32, 0.21, 0.008), std({ color: 0x2a2d31, roughness: 0.3, metalness: 0.5 }), n);
    SEAT.mug = im(new T.CylinderGeometry(0.04, 0.035, 0.1, 12), std({ color: 0xffffff, roughness: 0.4 }), n);
    SEAT.tote = im(new T.BoxGeometry(0.4, 0.26, 0.26), std({ color: 0xffffff, roughness: 0.95 }), n);
    const tc = [0x3d5a6c, 0xb5523b, 0xd9b45a, 0x6b7a4c, 0x8c6c9a, 0x30343a], mc = [0xf2efe8, 0x2f6fb0, 0xc7472f, 0x4b8b63, 0xe6c44a];
    SEAT.list.forEach((s, i) => { SEAT.tote.setColorAt(i, new T.Color(tc[i % tc.length])); SEAT.mug.setColorAt(i, new T.Color(mc[(i * 3) % mc.length])); });

    // 靠窗高吧台（perch）＋高腳椅
    const bx0 = x0 + 0.9, bL = 5.4, bz = out + k * 0.15;
    box(bL, 0.04, 0.5, top, bx0 + bL / 2, Y0 + 1.05, bz); box(bL, 0.042, 0.012, edge, bx0 + bL / 2, Y0 + 1.05, bz + k * 0.256, false);
    [0.1, bL / 2, bL - 0.1].forEach(o => box(0.05, 1.04, 0.05, blk, bx0 + o, Y0 + 0.52, bz));
    box(bL - 0.2, 0.02, 0.02, blk, bx0 + bL / 2, Y0 + 0.25, bz + k * 0.2, false);                     // 踏腳管
    for (let i = 0; i < 5; i++) { const sx = bx0 + 0.6 + i * 1.05; cyl(0.19, 0.19, 0.05, fabA, sx, Y0 + 0.76, bz + k * 0.55, 16); cyl(0.02, 0.02, 0.72, blk, sx, Y0 + 0.38, bz + k * 0.55, 8); const ring = new T.Mesh(new T.TorusGeometry(0.17, 0.01, 6, 20), blk); ring.rotation.x = PI / 2; ring.position.set(sx, Y0 + 0.28, bz + k * 0.55); G.add(ring); cyl(0.22, 0.24, 0.02, blk, sx, Y0 + 0.01, bz + k * 0.55, 16); }

    // 置物櫃區：5 欄 × 4 層，上兩層刷卡上鎖、下兩層開放格放提籃
    const lx = x1 - 2.0, lz = out + k * 0.05, LW = 2.25, LH = 1.86, cw = LW / 5, ch = LH / 4;
    const carc = std({ color: 0xdedbd4, roughness: 0.55 }), door = std({ color: 0xc9c5bc, roughness: 0.5 }), oak = std({ color: 0xb08a5e, roughness: 0.6 });
    box(LW + 0.04, LH + 0.04, 0.48, carc, lx, Y0 + 0.08 + LH / 2, lz); box(LW + 0.04, 0.08, 0.44, blk, lx, Y0 + 0.04, lz, false);
    for (let c = 0; c < 5; c++) for (let rw = 0; rw < 4; rw++) {
      const x = lx - LW / 2 + cw * (c + 0.5), y = Y0 + 0.1 + ch * (rw + 0.5), zf = lz + k * 0.245;
      if (rw >= 2) { box(cw - 0.02, ch - 0.02, 0.012, door, x, y, zf, false); box(0.035, 0.05, 0.01, blk, x + cw * 0.3, y, zf + k * 0.008, false); }   // 上鎖門＋讀卡鎖
      else box(cw - 0.02, ch - 0.02, 0.012, oak, x, y, zf - k * 0.44, false);                          // 開放格背板（看得到裡面）
    }
    SEAT.cub = []; for (let c = 0; c < 5; c++) for (let rw = 0; rw < 2; rw++) SEAT.cub.push([lx - LW / 2 + cw * (c + 0.5), Y0 + 0.1 + ch * rw + 0.15, lz + k * 0.03]);
    // 讀卡機與說明牌
    box(0.08, 0.12, 0.02, blk, lx + LW / 2 + 0.12, Y0 + 1.2, lz + k * 0.2, false);
    panel(1.0, 0.22, canvasTex(500, 110, (x, w, h) => { x.fillStyle = '#2a2c30'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; font(x, 38); x.fillText('置物櫃・提籃', 16, 48); font(x, 22, 600); x.fillStyle = '#c9cdd2'; x.fillText('刷卡開鎖｜下班把提籃收回、清桌', 16, 88); }), lx, Y0 + LH + 0.28, lz + k * 0.245, k > 0 ? 0 : PI);

    // 社群公布欄（軟木）＋報到平板
    const ct = canvasTex(640, 400, (x, w, h) => {
      x.fillStyle = '#b98b55'; x.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(${Math.random() < 0.5 ? '90,55,25' : '230,200,150'},${Math.random() * 0.25})`; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
      x.strokeStyle = '#6d5236'; x.lineWidth = 14; x.strokeRect(0, 0, w, h);
      const card = (cx, cy, cw, chh, rot, bgc, lines) => { x.save(); x.translate(cx, cy); x.rotate(rot); x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(-cw / 2 + 4, -chh / 2 + 5, cw, chh); x.fillStyle = bgc; x.fillRect(-cw / 2, -chh / 2, cw, chh);
        x.fillStyle = '#c0392b'; x.beginPath(); x.arc(0, -chh / 2 + 10, 6, 0, 7); x.fill(); x.fillStyle = '#222'; lines.forEach(([t, px, wt], j) => { font(x, px, wt); x.fillText(t, -cw / 2 + 12, -chh / 2 + 34 + j * (px + 8)); }); x.restore(); };
      card(150, 110, 230, 150, -0.04, '#fff7d6', [['週三午餐分享會', 24, 800], ['12:10　6F 交誼區', 18, 600], ['主題：AI 工具實戰', 18, 600]]);
      card(410, 100, 200, 130, 0.05, '#ffffff', [['新成員', 24, 800], ['歡迎 4F 新同事', 18, 600], ['報到請找理座人', 18, 600]]);
      card(560, 270, 130, 150, -0.06, '#dff1ff', [['失物招領', 20, 800], ['藍色保溫瓶', 16, 600], ['充電線 ×2', 16, 600]]);
      card(170, 300, 250, 120, 0.03, '#e6f5df', [['清桌提醒', 22, 800], ['離開超過 2 小時', 16, 600], ['請把位子讓出來', 16, 600]]);
      card(390, 290, 150, 120, -0.02, '#ffe0e6', [['讀書會', 22, 800], ['週五 18:30', 16, 600]]);
    });
    const bdx = x0 + 7.8; box(1.64, 1.04, 0.03, std({ color: 0x6d5236, roughness: 0.6 }), bdx, Y0 + 1.5, z0 + k * 0.05, false);
    panel(1.6, 1.0, ct, bdx, Y0 + 1.5, z0 + k * 0.067, k > 0 ? 0 : PI);
    const kx = x1 - 0.8, kz = z1 - k * 0.7; cyl(0.025, 0.025, 1.05, white, kx, Y0 + 0.53, kz, 8); cyl(0.16, 0.16, 0.02, white, kx, Y0 + 0.01, kz, 16);
    const tab = box(0.26, 0.18, 0.02, blk, kx, Y0 + 1.12, kz); tab.rotation.x = k * 0.5; tab.rotation.y = k > 0 ? PI : 0;
    const kt = canvasTex(260, 180, (x, w, h) => { x.fillStyle = '#f4f6f8'; x.fillRect(0, 0, w, h); x.fillStyle = '#2f6fb0'; x.fillRect(0, 0, w, 36); x.fillStyle = '#fff'; font(x, 22); x.fillText('開放座位報到', 12, 26); x.fillStyle = '#333'; font(x, 18, 600); x.fillText('刷卡或掃 QR', 12, 70); x.fillStyle = '#4b8b63'; font(x, 30); x.fillText('空位 —', 12, 120); });
    const kp = panel(0.24, 0.16, kt, kx, Y0 + 1.12, kz - k * 0.012, k > 0 ? PI : 0, 0.6); kp.rotation.x = k * 0.5; kp.userData.keep = true; SEAT.kiosk = kt;
    [[x0 + 0.6, z1 - k * 0.6, 1.0], [x1 - 0.6, out + k * 0.7, 1.1]].forEach(([px, pz, s]) => H.makePlant(g, px, pz, s));
    S.built = true; return true;
  }
  function updSeats(ms) {
    const d = new Date(ms), h = d.getUTCHours() + d.getUTCMinutes() / 60, wd = d.getUTCDay(), day = Math.floor(ms / 864e5);
    const work = wd > 0 && wd < 6, peak = work ? Math.max(0, Math.sin((h - 8.5) / 9.5 * PI)) : 0;   // 08:30 進場、18:00 散場，中午最滿
    const key = day + ':' + Math.floor(h * 4); if (key === SEAT.key) return; SEAT.key = key;
    let used = 0; const tote = new Set();
    SEAT.list.forEach((s, i) => {
      const arrive = 8.3 + hash(s.id + day + 'a') * 2.2, leave = 16.8 + hash(s.id + day + 'l') * 3, comes = hash(s.id + day) < 0.78;
      const here = work && comes && h > arrive && h < leave && (h < 12 || h > 13.2 || hash(s.id + day + 'm') < 0.6);
      const sc = here ? 1 : 0; if (here) { used++; tote.add(i); }
      const ry = s.face, q = Q.setFromEuler(new T.Euler(0, ry + (hash(s.id + 'r') - 0.5) * 0.3, 0)), lx = s.x + (hash(s.id + 'x') - 0.5) * 0.2, side = s.side;
      SEAT.lap.setMatrixAt(i, M4.compose(V.set(lx, Y0 + 0.762, s.z + side * 0.12), q, SC.setScalar(sc)));
      const qs = new T.Quaternion().setFromEuler(new T.Euler(side * -0.35, ry, 0)); SEAT.scr.setMatrixAt(i, M4.compose(V.set(lx, Y0 + 0.86, s.z + side * 0.03), qs, SC.setScalar(sc)));
      SEAT.mug.setMatrixAt(i, M4.compose(V.set(s.x + 0.42, Y0 + 0.805, s.z + side * 0.15), Q.identity(), SC.setScalar(sc && hash(s.id + day + 'g') < 0.7 ? 1 : 0)));
      SEAT.tote.setMatrixAt(i, M4.compose(V.set(s.x - 0.35, Y0 + 0.13, s.cz - side * 0.05), Q.setFromEuler(new T.Euler(0, 0.3, 0)), SC.setScalar(sc)));
    });
    // 沒來的人，提籃留在置物櫃開放格
    let c = 0; SEAT.list.forEach((s, i) => { if (tote.has(i)) return; if (c < SEAT.cub.length) { const p = SEAT.cub[c++]; SEAT.tote.setMatrixAt(i, M4.compose(V.set(p[0], p[1], p[2]), Q.identity(), SC.set(0.85, 0.85, 0.85))); } });
    [SEAT.lap, SEAT.scr, SEAT.mug, SEAT.tote].forEach(o => { o.instanceMatrix.needsUpdate = true; if (o.instanceColor) o.instanceColor.needsUpdate = true; o.computeBoundingSphere && o.computeBoundingSphere(); });
    const on = h >= 7.5 && h < 21.5; (SEAT.lamps || []).forEach(m => { m.material.emissiveIntensity = on ? 1.3 : 0.02; });
    const x = SEAT.kiosk.userData.c.getContext('2d'); x.fillStyle = '#f4f6f8'; x.fillRect(0, 60, 260, 120); x.fillStyle = '#333'; font(x, 18, 600); x.fillText('刷卡或掃 QR', 12, 70 + 8);
    x.fillStyle = used > 13 ? '#c7472f' : '#4b8b63'; font(x, 30); x.fillText(`空位 ${SEAT.list.length - used}／${SEAT.list.length}`, 12, 128); SEAT.kiosk.needsUpdate = true;
  }

  /* ---------------- 共享工作區：實體看板＋燃盡圖 ---------------- */
  const KB = { notes: null, n: 22, cols: [], key: '', tv: null };
  function buildKanban(r, g) {
    G = g; const { x0, x1, cx } = r, k = r.sgn, out = r.outZ, face = k > 0 ? 0 : PI;
    const alu = std({ color: 0xc9ccd0, roughness: 0.3, metalness: 0.85 }), blk = std({ color: 0x1f2124, roughness: 0.45, metalness: 0.4 });
    const bw = 3.6, bh = 1.5, by = Y0 + 1.35, bz = out + k * 0.35;
    // 可移動雙面白板：鋁框、腳架、四個煞車輪
    box(bw + 0.06, bh + 0.06, 0.04, alu, cx, by, bz);
    [-1, 1].forEach(s => { box(0.04, by - bh / 2 + 0.06, 0.04, alu, cx + s * (bw / 2 - 0.2), (by - bh / 2) / 2 + 0.02, bz); box(0.05, 0.04, 0.6, alu, cx + s * (bw / 2 - 0.2), Y0 + 0.08, bz); [-1, 1].forEach(t => cyl(0.04, 0.04, 0.03, blk, cx + s * (bw / 2 - 0.2), Y0 + 0.04, bz + t * 0.27, 10).rotation.z = PI / 2); });
    const COLS = [['待辦', '#8cc3ee'], ['進行中　上限 3', '#e8c36a'], ['審查', '#d6a6e8'], ['完成', '#9fd36b']];
    const wt = canvasTex(1024, 430, (x, w, h) => { x.fillStyle = '#fbfcfc'; x.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { x.fillStyle = `rgba(120,130,140,${Math.random() * 0.05})`; x.fillRect(Math.random() * w, Math.random() * h, 30 + Math.random() * 60, 2); }
      COLS.forEach(([t, c], i) => { const cx2 = i * 256; x.fillStyle = c; x.fillRect(cx2 + 8, 8, 240, 44); x.fillStyle = '#222'; font(x, 28); x.fillText(t, cx2 + 18, 41); if (i) { x.strokeStyle = '#1c3d6e'; x.lineWidth = 3; x.beginPath(); x.moveTo(cx2 + 2, 60); x.lineTo(cx2 + 2, h - 10); x.stroke(); } });
      x.strokeStyle = '#c0392b'; x.setLineDash([12, 8]); x.lineWidth = 3; x.beginPath(); x.moveTo(8, 250); x.lineTo(w - 8, 250); x.stroke(); x.setLineDash([]); x.fillStyle = '#c0392b'; font(x, 20, 700); x.fillText('急件泳道', 14, 276); });
    panel(bw, bh, wt, cx, by, bz + k * 0.022, face);
    KB.cols = COLS.map((_, i) => cx - bw / 2 + bw * (i + 0.5) / 4);
    KB.geo = { by, bh, bw, z: bz + k * 0.03, face, k };
    KB.notes = im(new T.BoxGeometry(0.17, 0.15, 0.004), std({ color: 0xffffff, roughness: 0.85 }), KB.n);
    const nc = [0xfff3a0, 0xffc7da, 0xc9f0d8, 0xd9ccff, 0xffd8a8];
    for (let i = 0; i < KB.n; i++) KB.notes.setColorAt(i, new T.Color(nc[(i * 7) % nc.length]));
    KB.mag = im(new T.CylinderGeometry(0.025, 0.025, 0.02, 12), std({ color: 0xffffff, roughness: 0.4 }), KB.n);
    const avc = [0xc7472f, 0x2f6fb0, 0x4b8b63, 0x8c6c9a, 0xd9a03a]; for (let i = 0; i < KB.n; i++) KB.mag.setColorAt(i, new T.Color(avc[i % avc.length]));
    S.notes = KB.n;
    // 燃盡圖螢幕（牆上）＋站會計時器
    const tx = x0 + 2.6; box(1.3, 0.76, 0.05, blk, tx, Y0 + 1.75, r.z0 + k * 0.06, false);
    KB.tv = canvasTex(520, 300, null); panel(1.24, 0.7, KB.tv, tx, Y0 + 1.75, r.z0 + k * 0.088, face, 0.75).userData.keep = true;
    box(0.3, 0.12, 0.04, blk, tx + 1.0, Y0 + 1.95, r.z0 + k * 0.05, false);
    H.makePlant(g, x1 - 0.8, r.inZ, 0.9); H.makePlant(g, x0 + 0.8, out, 1.0);
    return true;
  }
  function sprint(ms) {   // 兩週一個衝刺（從週一開始，10 個工作天）
    const day = Math.floor(ms / 864e5), mon = day - ((new Date(ms).getUTCDay() + 6) % 7), wk = Math.floor((mon + 3) / 7), start = mon - (wk % 2) * 7;
    let wd = 0; for (let d = start; d < day; d++) { const w = (new Date(d * 864e5).getUTCDay()); if (w > 0 && w < 6) wd++; }
    const h = new Date(ms).getUTCHours(); return { n: wk - (wk % 2), d: Math.min(10, wd + (h >= 18 ? 1 : 0)) };
  }
  function updKanban(ms) {
    const sp = sprint(ms), key = sp.n + ':' + sp.d; if (key === KB.key) return; KB.key = key;
    const N = KB.n, done = Math.round(N * 0.85 * sp.d / 10), review = Math.min(2, N - done), doing = Math.min(3, N - done - review), todo = N - done - review - doing;
    const g = KB.geo, slot = [0, 0, 0, 0];
    for (let i = 0; i < N; i++) {
      const col = i < todo ? 0 : i < todo + doing ? 1 : i < todo + doing + review ? 2 : 3, s = slot[col]++;
      const urgent = hash('u' + sp.n + i) < 0.12, row = urgent ? 6 + (s % 2) : s % 6, c2 = Math.floor(s / 6) % 2;
      const x = KB.cols[col] - 0.2 + c2 * 0.21 + (row >= 6 ? 0.1 : 0) - (col === 3 ? 0.02 : 0), y = g.by + g.bh / 2 - 0.27 - (row % 6) * (row >= 6 ? 0 : 0.155) - (row >= 6 ? 0.78 + (row - 6) * 0.17 : 0);
      const q = Q.setFromEuler(new T.Euler(0, g.face, (hash(sp.n + 'r' + i) - 0.5) * 0.12)), sc = col === 3 && s >= 12 ? 0 : 1;   // 完成欄太多就收到旁邊的歸檔夾
      KB.notes.setMatrixAt(i, M4.compose(V.set(x, y, g.z), q, SC.setScalar(sc)));
      KB.mag.setMatrixAt(i, M4.compose(V.set(x + 0.06, y + 0.05, g.z + g.k * 0.012), Q.setFromEuler(new T.Euler(PI / 2, 0, 0)), SC.setScalar(col === 1 || col === 2 ? sc : 0)));
    }
    [KB.notes, KB.mag].forEach(o => { o.instanceMatrix.needsUpdate = true; o.instanceColor.needsUpdate = true; o.computeBoundingSphere(); });
    const x = KB.tv.userData.c.getContext('2d'), W = 520, Hh = 300; x.fillStyle = '#121418'; x.fillRect(0, 0, W, Hh);
    x.fillStyle = '#e8eaed'; font(x, 22); x.fillText(`衝刺燃盡圖　第 ${sp.d}／10 天`, 18, 32); x.fillStyle = '#9aa3ad'; font(x, 15, 500); x.fillText(`剩餘 ${N - done} 張卡`, 380, 32);
    const px = d => 50 + d * 44, py = v => 270 - v / N * 210; x.strokeStyle = '#3a3f47'; x.lineWidth = 1; for (let i = 0; i <= 10; i++) { x.beginPath(); x.moveTo(px(i), 60); x.lineTo(px(i), 270); x.stroke(); }
    x.strokeStyle = '#6b7380'; x.setLineDash([6, 6]); x.lineWidth = 2; x.beginPath(); x.moveTo(px(0), py(N)); x.lineTo(px(10), py(0)); x.stroke(); x.setLineDash([]);
    x.strokeStyle = '#f0a030'; x.lineWidth = 3; x.beginPath(); for (let d = 0; d <= sp.d; d++) { const v = N - Math.round(N * 0.85 * d / 10) + (d > 2 && d < 6 ? 1 : 0); d ? x.lineTo(px(d), py(v)) : x.moveTo(px(d), py(v)); } x.stroke();
    KB.tv.needsUpdate = true;
  }

  R.norug = R.norug || new Set(); R.norug.add('cowork');
  R.deco = R.deco || {};
  const prevC = R.deco.cowork, prevK = R.deco.kanban;
  R.deco.cowork = (r, g, h) => { if (r.id !== 'cowork') return prevC ? prevC(r, g, h) : false; T = h.T; H = h; vecs(); return buildCowork(r, g); };
  R.deco.kanban = (r, g, h) => { if (r.id !== 'project') return prevK ? prevK(r, g, h) : false; T = h.T; H = h; vecs(); return buildKanban(r, g); };
  R.zone({ id: 'cowork-6f', tick() { if (!S.built) return; const ms = tpMs(); updSeats(ms); if (KB.notes) updKanban(ms); } });
})();
