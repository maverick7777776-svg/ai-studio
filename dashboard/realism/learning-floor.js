/* 每日寫實升級：2F 學習層（教室桌椅、投影、黑板光、課表、會議室視訊）
 *
 * 參考的真實做法（2026-11-24 查：企業訓練教室與會議室的常見配置）：
 *  - 教室桌：培訓桌高約 74 cm，橡木桌板＋深色封邊、T 字鐵腳、前擋板（沖孔鐵板），桌面嵌掀蓋式電源／USB 插座盒。
 *  - 教室椅：可堆疊的 PP 一體成型椅殼＋四支鍍鉻腳，腳底有防刮腳套。
 *  - 投影：天花板吊掛雷射投影機（吊桿），對面是 16:10 電動布幕，上課放下、沒課捲回。投影距離約布幕寬的 1.2 倍。
 *  - 白板燈：白板要的垂直照度比桌面高（約 500 lx），所以白板前方約 0.7 m 的天花板裝一支非對稱的洗牆燈，只照白板不刺眼。
 *  - 上課節奏：一節 50 分鐘、下課 10 分鐘；實作課一段約 80–90 分鐘，中間休息。門口貼今日課表。
 *  - 會議室：長桌盡頭的牆上掛大螢幕，下方是視訊鏡頭＋喇叭的視訊條，桌面中央有掀蓋式訊號／電源孔。螢幕跟著預約系統顯示「會議中」或「可使用」。
 * 課表、主題都是依日期算出來的模擬值，同一天重開結果一樣。
 */
(function () {
  'use strict';
  if (!window.OFFICE_REALISM) return;
  const R = window.OFFICE_REALISM;
  let T = null, H = null;
  const Y0 = 0.125, PI = Math.PI;
  const O = () => window.__office;
  const tpMs = () => { const o = O(); return (o && o.WCLK ? o.WCLK.ms : Date.now()) + 8 * 3600e3; };
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; if (draw) draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData = { c }; return t; };
  const font = (x, px, wt = 800) => { x.font = `${wt} ${px}px "Noto Sans TC",sans-serif`; };
  const fmt = h => String(Math.floor(h + 1e-6)).padStart(2, '0') + ':' + String(Math.round((h % 1) * 60) % 60).padStart(2, '0');
  const MATS = new Map();
  const std = o => { const plain = !o.map && !o.transparent && !o.emissiveMap; const k = plain ? JSON.stringify(o) : null;
    if (k && MATS.has(k)) return MATS.get(k); const m = new T.MeshStandardMaterial(Object.assign({ roughness: 0.6, metalness: 0 }, o)); if (k) MATS.set(k, m); return m; };
  function box(g, w, h, d, m, x, y, z, cast = true) { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; g.add(o); return o; }
  function cyl(g, r1, r2, h, m, x, y, z, seg = 12) { const o = new T.Mesh(new T.CylinderGeometry(r1, r2, h, seg), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; g.add(o); return o; }
  function plane(g, w, h, m, x, y, z, ry = 0) { const o = new T.Mesh(new T.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = false; g.add(o); return o; }

  /* ---------- 共用材質 ---------- */
  let M = null;
  function mats() {
    if (M) return M;
    const oakT = canvasTex(512, 128, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#caa477'); gr.addColorStop(1, '#bf9768'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 70; i++) { x.strokeStyle = `rgba(${120 + Math.random() * 40 | 0},${80 + Math.random() * 30 | 0},${45 + Math.random() * 20 | 0},${0.12 + Math.random() * 0.2})`; x.lineWidth = 0.6 + Math.random() * 1.4; x.beginPath(); const y = Math.random() * h; x.moveTo(0, y); for (let k = 1; k <= 8; k++) x.lineTo(k * w / 8, y + Math.sin(k * 0.9 + i) * 3 + (Math.random() - 0.5) * 2); x.stroke(); } });
    const perf = canvasTex(256, 64, (x, w, h) => { x.fillStyle = '#3b3f45'; x.fillRect(0, 0, w, h); x.fillStyle = '#16181b'; for (let j = 6; j < h; j += 9) for (let i = (j / 9 % 2) * 4.5 + 4; i < w; i += 9) { x.beginPath(); x.arc(i, j, 2.2, 0, 6.28); x.fill(); } });
    const code = canvasTex(256, 160, (x, w, h) => { x.fillStyle = '#1b1e26'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a2f3a'; x.fillRect(0, 0, 54, h); x.fillRect(0, 0, w, 12);
      const cols = ['#7fb7ff', '#e8c46a', '#9be08a', '#d58cf0', '#c9d1db']; for (let j = 0; j < 13; j++) { let cx = 62 + (j % 4 === 0 ? 0 : 10 + (j % 3) * 8); const n = 2 + (j * 7 % 4); for (let k = 0; k < n; k++) { const ww = 12 + (j * 13 + k * 29) % 34; x.fillStyle = cols[(j + k) % 5]; x.fillRect(cx, 18 + j * 10.5, ww, 5); cx += ww + 5; } }
      x.fillStyle = '#58606e'; for (let j = 0; j < 9; j++) x.fillRect(8, 18 + j * 15, 30 + (j * 11) % 12, 5); x.fillStyle = '#3ad67a'; x.fillRect(62, h - 14, 90, 6); });
    M = {
      oak: std({ map: oakT, roughness: 0.48 }),
      edge: std({ color: 0x3a3330, roughness: 0.5 }),
      steel: std({ color: 0x2a2c30, metalness: 0.7, roughness: 0.38 }),
      chrome: std({ color: 0xd9dde2, metalness: 1, roughness: 0.16 }),
      glide: std({ color: 0x1a1a1a, roughness: 0.8 }),
      perf: std({ map: perf, metalness: 0.5, roughness: 0.5 }),
      alu: std({ color: 0xb9bec4, metalness: 0.9, roughness: 0.28 }),
      black: std({ color: 0x141518, roughness: 0.45 }),
      lapBase: std({ color: 0x9aa0a8, metalness: 0.85, roughness: 0.3 }),
      keys: std({ color: 0x24262b, roughness: 0.7 }),
      white: std({ color: 0xf2f1ec, roughness: 0.5 }),
      walnut: std({ color: 0x5b3c27, roughness: 0.5 }),
      marble: std({ color: 0xeeece6, roughness: 0.2, metalness: 0.05 }),
      paper: std({ color: 0xfbf8f2, roughness: 0.9 }),
      screenOn: new T.MeshStandardMaterial({ color: 0x000000, map: code, emissive: 0xffffff, emissiveMap: code, emissiveIntensity: 0.0, roughness: 0.25 }),
      shells: {},
    };
    M.screenOn.userData.keepColor = true;
    return M;
  }
  const shell = col => { const m = mats(); return m.shells[col] || (m.shells[col] = std({ color: col, roughness: 0.42 })); };

  /* 可堆疊 PP 椅：一體椅殼（坐面＋微彎椅背）＋四支鍍鉻腳＋腳套。椅子正面朝 local +z */
  function chair(g, x, z, ry, col) {
    const m = mats(), sh = shell(col), c = new T.Group(); c.position.set(x, Y0, z); c.rotation.y = ry; g.add(c);
    box(c, 0.46, 0.03, 0.42, sh, 0, 0.45, 0.02); const lip = box(c, 0.46, 0.05, 0.03, sh, 0, 0.43, 0.23); lip.rotation.x = 0.5;   // 前緣下彎（瀑布邊）
    const bk = box(c, 0.44, 0.34, 0.025, sh, 0, 0.71, -0.2); bk.rotation.x = -0.14; box(c, 0.44, 0.08, 0.025, sh, 0, 0.5, -0.19).rotation.x = -0.5;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, k]) => { const l = cyl(c, 0.011, 0.011, 0.44, m.chrome, a * 0.19, 0.22, k * 0.17, 8); l.rotation.set(k * 0.07, 0, -a * 0.05); l.castShadow = false; cyl(c, 0.016, 0.016, 0.02, m.glide, a * 0.2, 0.01, k * 0.185, 8).castShadow = false; });
  }
  /* 培訓桌：長邊沿 local x，學生坐在 local +z 側（面向 -z） */
  function desk(g, x, z, ry, opt) {
    const m = mats(), d = new T.Group(); d.position.set(x, Y0, z); d.rotation.y = ry; g.add(d);
    const L = 1.8, D = 0.6, top = 0.74;
    box(d, L, 0.025, D, m.oak, 0, top, 0); [-1, 1].forEach(s => box(d, L, 0.027, 0.006, m.edge, 0, top, s * (D / 2 + 0.003), false)); [-1, 1].forEach(s => box(d, 0.006, 0.027, D, m.edge, s * (L / 2 + 0.003), top, 0, false));
    [-1, 1].forEach(s => { box(d, 0.05, top - 0.04, 0.05, m.steel, s * (L / 2 - 0.1), top / 2 - 0.01, -0.05); box(d, 0.06, 0.03, D - 0.06, m.steel, s * (L / 2 - 0.1), 0.015, 0); box(d, 0.05, 0.04, D - 0.1, m.steel, s * (L / 2 - 0.1), top - 0.035, 0, false); });
    box(d, L - 0.3, 0.3, 0.008, m.perf, 0, top - 0.2, -D / 2 + 0.04, false);   // 前擋板（沖孔鐵板）
    box(d, 0.24, 0.006, 0.08, m.alu, 0, top + 0.015, -0.2, false); box(d, 0.2, 0.002, 0.05, m.black, 0, top + 0.019, -0.2, false);   // 掀蓋插座盒
    [-0.42, 0.42].forEach(dx => {
      // 筆電：底座＋鍵盤＋螢幕蓋（開著，螢幕朝學生）
      box(d, 0.32, 0.012, 0.22, m.lapBase, dx, top + 0.019, 0.02, false); box(d, 0.28, 0.002, 0.1, m.keys, dx, top + 0.026, 0.0, false);
      const lid = new T.Group(); lid.position.set(dx, top + 0.025, -0.09); lid.rotation.x = -0.32; d.add(lid);
      box(lid, 0.32, 0.21, 0.007, m.lapBase, 0, 0.105, 0, false); const sc = plane(lid, 0.29, 0.18, m.screenOn, 0, 0.108, 0.0045); sc.receiveShadow = false;
      if (opt.notes) { box(d, 0.15, 0.003, 0.21, m.paper, dx + 0.27, top + 0.015, 0.08, false); const pen = cyl(d, 0.004, 0.004, 0.13, m.black, dx + 0.27, top + 0.02, 0.08, 6); pen.rotation.x = PI / 2; pen.castShadow = false; }
      chair(d, dx, 0.62, PI, opt.col);
    });
  }

  /* ---------- 白板（陶瓷鋼板）＋手寫內容 ---------- */
  function boardTex(kind) {
    return canvasTex(1024, 512, (x, w, h) => {
      x.fillStyle = '#f8f8f5'; x.fillRect(0, 0, w, h); const g2 = x.createLinearGradient(0, 0, w, h); g2.addColorStop(0, 'rgba(255,255,255,0)'); g2.addColorStop(0.5, 'rgba(210,214,220,.25)'); g2.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g2; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 6; i++) { x.fillStyle = 'rgba(120,130,150,.06)'; x.beginPath(); x.ellipse(100 + i * 160, 300 + (i % 2) * 90, 120, 30, 0.2, 0, 6.28); x.fill(); }   // 擦過的淡痕
      x.lineCap = 'round'; x.lineJoin = 'round';
      const hand = (s, px, py, col, sz = 40) => { x.fillStyle = col; x.font = `600 ${sz}px "Noto Sans TC",sans-serif`; x.save(); x.translate(px, py); x.rotate(-0.015); x.fillText(s, 0, 0); x.restore(); };
      const rbx = (bx, by, bw, bh, col) => { x.strokeStyle = col; x.lineWidth = 5; x.beginPath(); x.moveTo(bx + 4, by); x.lineTo(bx + bw, by + 3); x.lineTo(bx + bw - 3, by + bh); x.lineTo(bx, by + bh - 2); x.closePath(); x.stroke(); };
      const arrow = (ax, ay, bx2, by2, col) => { x.strokeStyle = col; x.lineWidth = 5; x.beginPath(); x.moveTo(ax, ay); x.quadraticCurveTo((ax + bx2) / 2, (ay + by2) / 2 - 18, bx2, by2); x.stroke(); const a = Math.atan2(by2 - ay, bx2 - ax); x.beginPath(); x.moveTo(bx2, by2); x.lineTo(bx2 - 22 * Math.cos(a - 0.45), by2 - 22 * Math.sin(a - 0.45)); x.moveTo(bx2, by2); x.lineTo(bx2 - 22 * Math.cos(a + 0.45), by2 - 22 * Math.sin(a + 0.45)); x.stroke(); };
      if (kind === 'lecture') {
        hand('今天：檢索增強（RAG）', 40, 64, '#1d3f8f', 46);
        rbx(40, 120, 180, 90, '#222'); hand('問題', 82, 178, '#222'); arrow(225, 165, 330, 165, '#222');
        rbx(335, 120, 210, 90, '#1d3f8f'); hand('找資料', 370, 178, '#1d3f8f'); arrow(550, 165, 650, 165, '#222');
        rbx(655, 120, 200, 90, '#b8322a'); hand('模型回答', 675, 178, '#b8322a');
        arrow(440, 215, 440, 300, '#1d3f8f'); x.strokeStyle = '#1d3f8f'; x.lineWidth = 5; x.beginPath(); x.ellipse(440, 350, 110, 40, 0, 0, 6.28); x.stroke(); hand('向量資料庫', 360, 362, '#1d3f8f', 34);
        hand('① 切段 ② 轉向量 ③ 找最像的 k 段', 40, 450, '#222', 34); hand('※ 一定要附出處', 640, 300, '#b8322a', 34);
      } else {
        hand('實作步驟', 40, 64, '#1d3f8f', 46); ['1. 申請金鑰（放 .env，別進 git）', '2. 呼叫 API、印出結果', '3. 寫測試：錯誤時要重試', '4. 推分支、發 PR'].forEach((s, i) => hand(s, 50, 140 + i * 70, i === 2 ? '#b8322a' : '#222', 36));
        x.strokeStyle = '#2b8a4b'; x.lineWidth = 6; x.beginPath(); x.moveTo(720, 150); x.lineTo(745, 180); x.lineTo(800, 110); x.stroke(); hand('卡住舉手', 690, 300, '#2b8a4b', 40);
      }
    });
  }
  function whiteboard(g, x, y, z, ry, w, h, kind) {
    const m = mats(), b = new T.Group(); b.position.set(x, y, z); b.rotation.y = ry; g.add(b);
    box(b, w + 0.06, h + 0.06, 0.03, m.alu, 0, 0, 0);   // 鋁框
    const face = new T.MeshPhysicalMaterial({ map: boardTex(kind), roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.06 }); face.userData.real = true;
    plane(b, w, h, face, 0, 0, 0.017);
    box(b, w * 0.8, 0.035, 0.09, m.alu, 0, -h / 2 - 0.03, 0.05); [0x1a1a1a, 0x1d3f8f, 0xb8322a, 0x2b8a4b].forEach((c, k) => { const p = cyl(b, 0.011, 0.011, 0.13, std({ color: c, roughness: 0.5 }), -0.3 + k * 0.12, -h / 2 - 0.005, 0.06, 8); p.rotation.z = PI / 2; p.castShadow = false; });
    box(b, 0.12, 0.06, 0.05, std({ color: 0x2b2f36, roughness: 0.8 }), w * 0.32, -h / 2 - 0.0, 0.06, false);   // 板擦
    return b;
  }
  /* 白板燈：白板前約 0.7 m 的天花板吊一支非對稱洗牆燈；開燈時白板上方亮、往下漸暗 */
  function boardLight(g, x, z, k, axis, w, boardY, boardH, wallZ) {
    const m = mats(), lg = new T.Group(); g.add(lg);
    const along = axis === 'x', px = along ? x : wallZ + k * 0.7, pz = along ? wallZ + k * 0.7 : z, yL = 3.05;
    box(lg, along ? w : 0.11, 0.06, along ? 0.11 : w, m.alu, px, yL, pz, false);
    [-1, 1].forEach(s => cyl(lg, 0.004, 0.004, 0.45, m.steel, px + (along ? s * w * 0.4 : 0), yL + 0.25, pz + (along ? 0 : s * w * 0.4), 4).castShadow = false);
    const lens = new T.MeshStandardMaterial({ color: 0xf6f3ea, emissive: 0xfff2d8, emissiveIntensity: 0.1, roughness: 0.3 });
    const lm = plane(lg, along ? w - 0.06 : 0.07, along ? 0.07 : w - 0.06, lens, px, yL - 0.031, pz); lm.rotation.x = PI / 2; lm.userData.keep = true;
    const washT = canvasTex(64, 256, (c, ww, hh) => { const gr = c.createLinearGradient(0, 0, 0, hh); gr.addColorStop(0, 'rgba(255,246,226,.75)'); gr.addColorStop(0.35, 'rgba(255,246,226,.35)'); gr.addColorStop(1, 'rgba(255,246,226,0)'); c.fillStyle = gr; c.fillRect(0, 0, ww, hh); });
    const wash = new T.Mesh(new T.PlaneGeometry(w + 0.3, boardH + 0.5), new T.MeshBasicMaterial({ map: washT, transparent: true, opacity: 0.0, blending: T.AdditiveBlending, depthWrite: false }));
    wash.position.set(along ? x : wallZ + k * 0.045, boardY + 0.15, along ? wallZ + k * 0.045 : z); wash.rotation.y = along ? (k > 0 ? 0 : PI) : (k > 0 ? PI / 2 : -PI / 2); wash.userData.keep = true; wash.userData.outline = true; wash.renderOrder = 3; lg.add(wash);
    return { lens, wash };
  }

  /* ---------- 投影：吊掛雷射投影機＋16:10 電動布幕＋光束 ---------- */
  function projection(g, sx, sz, ry, lensP) {
    const m = mats(), W = 3.6, Hh = W / 1.6, topY = 3.25;
    const sg = new T.Group(); sg.position.set(sx, 0, sz); sg.rotation.y = ry; g.add(sg);
    box(sg, W + 0.3, 0.12, 0.14, m.white, 0, topY + 0.06, 0.02); [-1, 1].forEach(s => box(sg, 0.06, 0.14, 0.15, m.black, s * (W / 2 + 0.15), topY + 0.06, 0.02, false));
    const roll = new T.Group(); roll.position.set(0, topY, 0.06); sg.add(roll);
    const slide = canvasTex(1024, 640, null);
    const fab = new T.MeshStandardMaterial({ map: slide, emissive: 0xffffff, emissiveMap: slide, emissiveIntensity: 0, roughness: 0.92 });
    const cloth = plane(roll, W, Hh + 0.3, fab, 0, -(Hh + 0.3) / 2, 0); cloth.userData.keep = true;   // 上面 0.3 m 是黑色延長布
    const bar = box(roll, W + 0.04, 0.03, 0.03, m.black, 0, -(Hh + 0.3), 0.005, false); bar.userData.keep = true;
    // 投影機：白色機身、黑色鏡頭、吊桿到天花板
    const lp = lensP, pj = new T.Group(); pj.position.copy(lp); g.add(pj); pj.lookAt(new T.Vector3(sx, lp.y, sz));
    box(pj, 0.42, 0.14, 0.36, m.white, 0, 0, -0.18); box(pj, 0.38, 0.02, 0.3, std({ color: 0xc9ccd1, roughness: 0.5 }), 0, -0.075, -0.18, false);
    const lensM = new T.MeshStandardMaterial({ color: 0x0c0d10, emissive: 0xfff4dc, emissiveIntensity: 0, roughness: 0.15, metalness: 0.4 });
    const ln = cyl(pj, 0.045, 0.05, 0.05, lensM, 0.1, 0, 0.01, 16); ln.rotation.x = PI / 2; ln.userData.keep = true;
    cyl(pj, 0.02, 0.02, 0.48, m.steel, 0, 0.31, -0.18, 8); box(pj, 0.16, 0.012, 0.16, m.steel, 0, 0.55, -0.18, false); box(pj, 0.2, 0.02, 0.2, m.steel, 0, 0.09, -0.18, false);
    // 光束：鏡頭到布幕四角，加亮、極淡；不擋路（不算進走路格子）
    const sgM = new T.Matrix4().makeRotationY(ry).setPosition(sx, 0, sz);
    const corners = [[-W / 2, topY - 0.3], [W / 2, topY - 0.3], [W / 2, topY - 0.3 - Hh], [-W / 2, topY - 0.3 - Hh]].map(([a, b]) => new T.Vector3(a, b, 0.07).applyMatrix4(sgM));
    const lensW = new T.Vector3(0.1, 0, 0.04).applyMatrix4(new T.Matrix4().copy(pj.matrix.compose(pj.position, pj.quaternion, pj.scale)));
    const pos = []; for (let i = 0; i < 4; i++) { const a = corners[i], b = corners[(i + 1) % 4]; pos.push(lensW.x, lensW.y, lensW.z, a.x, a.y, a.z, b.x, b.y, b.z); }
    const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); bg.setAttribute('color', new T.Float32BufferAttribute(Array.from({ length: 12 }, (_, i) => i % 3 === 0 ? [1, 0.97, 0.9] : [0.25, 0.24, 0.22]).flat(), 3));
    const beam = new T.Mesh(bg, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.11, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
    beam.userData.keep = true; beam.userData.outline = true; beam.visible = false; beam.renderOrder = 4; beam.castShadow = false; g.add(beam);
    return { roll, fab, slide, lensM, beam, drop: 0, Hh, W };
  }

  /* ---------- 時鐘（照台灣時間走） ---------- */
  function clock(g, x, y, z, ry) {
    const c = new T.Group(); c.position.set(x, y, z); c.rotation.y = ry; g.add(c);
    const face = canvasTex(256, 256, (cx, w) => { cx.fillStyle = '#fbfaf6'; cx.beginPath(); cx.arc(128, 128, 126, 0, 6.28); cx.fill(); cx.fillStyle = '#222'; for (let i = 0; i < 60; i++) { cx.save(); cx.translate(128, 128); cx.rotate(i * PI / 30); cx.fillRect(-(i % 5 ? 1 : 3), -118, i % 5 ? 2 : 6, i % 5 ? 8 : 18); cx.restore(); } font(cx, 26, 700); cx.textAlign = 'center'; cx.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) cx.fillText(String(i), 128 + Math.sin(i * PI / 6) * 84, 128 - Math.cos(i * PI / 6) * 84); });
    const rim = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.04, 32), mats().black); rim.rotation.x = PI / 2; c.add(rim);
    const f = new T.Mesh(new T.CircleGeometry(0.185, 32), std({ map: face, roughness: 0.4 })); f.position.z = 0.021; c.add(f);
    const hand = (len, wd, z2) => { const p = new T.Group(); p.position.z = z2; c.add(p); const b = new T.Mesh(new T.BoxGeometry(wd, len, 0.004), mats().black); b.position.y = len / 2 - 0.02; p.add(b); p.userData.keep = true; b.userData.keep = true; return p; };
    const hh = hand(0.1, 0.014, 0.026), mm = hand(0.15, 0.009, 0.03);
    [c, rim, f].forEach(o => { o.userData.keep = true; });
    return { hh, mm };
  }

  /* ---------- 門口課表 ---------- */
  function doorSign(g, r, title) {
    const zc = r.row === 'back' ? r.z1 + 0.13 : r.z0 - 0.13, t = canvasTex(512, 300, null);
    const p = plane(g, 1.35, 0.79, new T.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.55, roughness: 0.6 }), r.cx + 2.4, 1.55, zc, r.row === 'back' ? 0 : PI);
    p.userData.keep = true; return { t, title };
  }

  /* ---------- 課表模擬 ---------- */
  const PLAN = {
    classroom: { title: 'AI 學習教室', per: [[9 + 10 / 60, 10], [10 + 10 / 60, 11], [11 + 10 / 60, 12], [13.5, 14 + 20 / 60], [14.5, 15 + 20 / 60], [15.5, 16 + 20 / 60]], skip: 0.1,
      topics: ['提示詞的結構', '檢索增強（RAG）', '模型評估怎麼做', 'AI 資安與個資', '資料清理實務', '多代理分工', '向量與嵌入', '幻覺與查證', '成本與延遲', '寫好規格書'] },
    workshop: { title: 'AI 實作教室', per: [[9.5, 10 + 50 / 60], [11, 12], [13.5, 15], [15 + 10 / 60, 16.5]], skip: 0.2,
      topics: ['動手做：串接模型 API', '動手做：做一個客服小幫手', '動手做：自動整理報表', '動手做：寫測試抓錯', '動手做：把模型接上資料庫', '動手做：做一個排程機器人'] },
  };
  function lessonAt(id, ms) {
    const p = PLAN[id], z = new Date(ms), wd = z.getUTCDay(), h = z.getUTCHours() + z.getUTCMinutes() / 60 + z.getUTCSeconds() / 3600, day = z.toISOString().slice(0, 10);
    if (wd === 0 || wd === 6 || hash(day + id + 'skip') < p.skip) return { mode: 'none', h, day, list: [] };
    const list = p.per.map(([a, b], i) => ({ a, b, topic: p.topics[Math.floor(hash(day + id + (id === 'workshop' ? (i < 2 ? 'am' : 'pm') : i)) * p.topics.length)] }));
    const cur = list.findIndex(s => h >= s.a && h < s.b), first = list[0].a - 0.25, last = list[list.length - 1].b + 0.1;
    if (cur >= 0) return { mode: 'class', s: list[cur], i: cur, h, day, list };
    if (h < first || h >= last) return { mode: 'off', h, day, list };
    const nx = list.find(s => s.a > h);
    if (h >= 12 && h < 13.4) return { mode: 'lunch', next: nx, h, day, list };
    return { mode: 'break', next: nx, h, day, list };
  }

  function drawSlide(P, L, id) {
    const x = P.slide.userData.c.getContext('2d'), W = 1024, Hh = 640, top = Math.round(640 * 0.3 / (P.Hh + 0.3));
    x.fillStyle = '#0d0d0f'; x.fillRect(0, 0, W, Hh);   // 黑色延長布
    const y0 = top, h = Hh - top;
    if (L.mode === 'class') {
      x.fillStyle = '#fbfbf9'; x.fillRect(0, y0, W, h); x.fillStyle = id === 'workshop' ? '#21734f' : '#1f4f9a'; x.fillRect(0, y0, W, 70);
      const page = Math.min(30, 1 + Math.floor((L.h - L.s.a) * 60 / 3)), n = Math.round((L.s.b - L.s.a) * 20);
      x.fillStyle = '#fff'; font(x, 38); x.fillText(L.s.topic, 30, y0 + 49); font(x, 22, 600); x.textAlign = 'right'; x.fillText(`${page} / ${n}`, W - 26, y0 + 46); x.textAlign = 'left';
      const seed = hash(L.day + id + L.i + page);
      if (id === 'workshop' && page % 3 !== 1) {   // 實作：程式碼畫面
        x.fillStyle = '#1b1e26'; x.fillRect(30, y0 + 95, W - 60, h - 125); const cols = ['#7fb7ff', '#e8c46a', '#9be08a', '#d58cf0', '#c9d1db'];
        for (let j = 0; j < 12; j++) { let cx = 60 + ((j * 3 + page) % 4) * 26; for (let k = 0; k < 3 + (j % 3); k++) { const ww = 40 + Math.floor(hash(L.day + j + k + page) * 120); x.fillStyle = cols[(j + k + page) % 5]; x.fillRect(cx, y0 + 118 + j * 30, ww, 13); cx += ww + 14; } }
      } else {
        for (let k = 0; k < 4; k++) { x.fillStyle = '#1f4f9a'; x.beginPath(); x.arc(52, y0 + 135 + k * 70, 7, 0, 6.28); x.fill(); x.fillStyle = '#d2d6dc'; x.fillRect(72, y0 + 124 + k * 70, 220 + Math.floor(hash(seed + 'b' + k) * 260), 20); }
        const bx = 640, by = y0 + 110, bw = 340, bh = h - 150; x.strokeStyle = '#9aa3ad'; x.lineWidth = 3; x.strokeRect(bx, by, bw, bh);
        for (let k = 0; k < 6; k++) { const v = 0.25 + hash(seed + 'v' + k) * 0.7; x.fillStyle = k === 3 ? '#e0a03a' : '#5f8fd6'; x.fillRect(bx + 20 + k * 52, by + bh - v * (bh - 20), 34, v * (bh - 20)); }
      }
      x.fillStyle = '#9aa3ad'; font(x, 18, 500); x.fillText(`${PLAN[id].title}　${fmt(L.s.a)}–${fmt(L.s.b)}`, 30, Hh - 14);
    } else if (L.mode === 'break') {
      x.fillStyle = '#f4f1ea'; x.fillRect(0, y0, W, h); x.fillStyle = '#2b2b2b'; font(x, 64); x.textAlign = 'center'; x.fillText('下課休息', W / 2, y0 + h / 2 - 20);
      font(x, 32, 600); x.fillStyle = '#5b636e'; if (L.next) x.fillText(`下一節 ${fmt(L.next.a)}　${L.next.topic}`, W / 2, y0 + h / 2 + 50); x.textAlign = 'left';
    } else { x.fillStyle = '#e9e8e3'; x.fillRect(0, y0, W, h); }
    P.slide.needsUpdate = true;
  }
  function drawSign(S, L) {
    const x = S.t.userData.c.getContext('2d'), W = 512, H2 = 300;
    x.fillStyle = '#1d1b22'; x.fillRect(0, 0, W, H2); x.fillStyle = '#f4ecdc'; font(x, 30); x.fillText(`${S.title}・今日課表`, 18, 42);
    if (!L.list.length) { font(x, 28, 600); x.fillStyle = '#9aa3ad'; x.fillText('今天沒有排課', 18, 120); }
    L.list.forEach((s, i) => { const y = 82 + i * (L.list.length > 4 ? 35 : 50), now = L.mode === 'class' && L.i === i, done = L.h >= s.b;
      if (now) { x.fillStyle = '#e35d6a'; x.fillRect(10, y - 25, W - 20, 32); }
      x.fillStyle = now ? '#fff' : done ? '#6b6f78' : '#e8e2d4'; font(x, 22, now ? 800 : 600); x.fillText(`${fmt(s.a)}–${fmt(s.b)}　${s.topic}`, 20, y); });
    S.t.needsUpdate = true;
  }

  /* ---------- 會議室：大螢幕＋視訊條＋桌面訊號孔 ---------- */
  function meetingAV(r, g) {
    const m = mats(), L = Math.min(8, r.w * 0.5), dx = r.x1 - 0.22, y = 1.55, cz = r.cz;
    box(g, 0.06, 1.0, 1.72, m.black, dx, y, cz);
    const t = canvasTex(768, 432, null); const scr = plane(g, 1.64, 0.92, new T.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.8, roughness: 0.3 }), dx - 0.032, y, cz, -PI / 2); scr.userData.keep = true;
    box(g, 0.08, 0.07, 0.9, std({ color: 0x2a2c31, roughness: 0.6 }), dx - 0.02, y - 0.58, cz); const cam = cyl(g, 0.022, 0.022, 0.01, std({ color: 0x050507, roughness: 0.1, metalness: 0.5 }), dx - 0.065, y - 0.58, cz, 16); cam.rotation.z = PI / 2;
    const led = cyl(g, 0.006, 0.006, 0.01, new T.MeshBasicMaterial({ color: 0x3ad67a }), dx - 0.065, y - 0.58, cz + 0.06, 6); led.rotation.z = PI / 2; led.userData.keep = true;
    box(g, 0.5, 0.55, 1.9, m.walnut, r.x1 - 0.5, Y0 + 0.3, cz); box(g, 0.52, 0.02, 1.92, m.marble, r.x1 - 0.5, Y0 + 0.585, cz, false);   // 矮櫃
    [-L * 0.22, L * 0.22].forEach(ox => { box(g, 0.34, 0.008, 0.14, m.alu, r.cx + ox, Y0 + 0.745, cz, false); box(g, 0.3, 0.002, 0.1, m.black, r.cx + ox, Y0 + 0.75, cz, false); });   // 跟 2f-meeting.js 的桌面（74 cm）齊平
    return { t, led, room: r };
  }
  function drawMeet(D) {
    const o = O(), B = o && o.BOOK, x = D.t.userData.c.getContext('2d'), W = 768, Hh = 432, r = D.room;
    const z = new Date(tpMs()), h = z.getUTCHours() + z.getUTCMinutes() / 60;
    const cur = B && B.list.find(b => b.room === r.id && b.state === 'in-use'), nx = B && B.list.find(b => b.room === r.id && b.state === 'booked');
    const gr = x.createLinearGradient(0, 0, W, Hh); gr.addColorStop(0, cur ? '#1c2b45' : '#18241f'); gr.addColorStop(1, '#0c0e12'); x.fillStyle = gr; x.fillRect(0, 0, W, Hh);
    x.fillStyle = '#f4ecdc'; font(x, 34); x.fillText(r.name, 36, 62); font(x, 30, 600); x.textAlign = 'right'; x.fillText(fmt(h), W - 36, 62); x.textAlign = 'left';
    if (cur) { x.fillStyle = '#e35d6a'; font(x, 56); x.fillText('會議中', 36, 170); x.fillStyle = '#fff'; font(x, 40, 700); x.fillText(`「${cur.topic}」`, 30, 240); font(x, 28, 600); x.fillStyle = '#c9d1db'; x.fillText(`主持：${cur.host.role.name}`, 36, 300); x.fillText(`剩 ${Math.max(0, Math.round((cur.end - h) * 60))} 分鐘`, 36, 350); }
    else { x.fillStyle = '#46b98a'; font(x, 56); x.fillText('可使用', 36, 170); x.fillStyle = '#c9d1db'; font(x, 30, 600); x.fillText(nx ? `下一場 ${fmt(nx.start)}　${nx.host.role.name}「${nx.topic}」` : '今天沒有預約了', 36, 240); x.fillText('投影：插 HDMI 或無線投放', 36, 330); }
    D.t.needsUpdate = true; D.led.material.color.setHex(cur ? 0xe35d6a : 0x3ad67a);
  }

  /* ---------- 教室整間重蓋 ---------- */
  const ROOMS = [];
  function buildClassroom(r, g) {
    const lect = r.id !== 'workshop';
    const room = { id: lect ? 'classroom' : 'workshop', r };
    if (lect) {   // 後排：講台在外牆那側（離鏡頭遠），學生面向外牆
      const k = r.sgn, F = r.outZ - k * 0.05, ry = k > 0 ? 0 : PI, cx = r.cx;
      room.P = projection(g, cx, F, ry, new T.Vector3(cx, 2.98, F + k * 4.3));
      const wx = cx - 4.6; whiteboard(g, wx, 1.75, F + k * 0.02, ry, 3.0, 1.25, 'lecture');
      room.BL = boardLight(g, wx, F, k, 'x', 3.0, 1.75, 1.25, F);
      // 講台：胡桃木＋大理石＋實物投影機＋觸控面板
      const lx = cx + 3.4, lz = F + k * 1.3; box(g, 1.1, 0.98, 0.6, mats().walnut, lx, Y0 + 0.49, lz); box(g, 1.16, 0.035, 0.66, mats().marble, lx, Y0 + 1.0, lz);
      const dc = cyl(g, 0.008, 0.008, 0.35, mats().steel, lx - 0.3, Y0 + 1.19, lz, 6); dc.rotation.z = 0.35; box(g, 0.08, 0.05, 0.1, mats().black, lx - 0.24, Y0 + 1.37, lz); box(g, 0.24, 0.01, 0.18, mats().black, lx + 0.25, Y0 + 1.03, lz - k * 0.05);
      const tp = box(g, 0.2, 0.004, 0.14, new T.MeshBasicMaterial({ color: 0x2f78c8 }), lx + 0.25, Y0 + 1.037, lz - k * 0.05, false); tp.userData.keep = true; room.touch = tp;
      room.C = clock(g, cx + 3.4, 2.7, F + k * 0.03, ry);
      for (let row = 0; row < 3; row++) for (let i = 0; i < 4; i++) desk(g, cx + (i - 1.5) * 2.9, F + k * (2.6 + row * 1.8), ry, { col: 0x33435a, notes: true });
      H.makePlant(g, r.x0 + 0.8, F + k * 0.3, 1.0); H.makePlant(g, r.x1 - 0.8, F + k * 0.3, 1.0);
    } else {   // 前排：前排外牆離鏡頭近，講台改在西側短牆，學生面向西
      const F = r.x0 + 0.45, ry = PI / 2, cz = r.cz;
      room.P = projection(g, F, cz, ry, new T.Vector3(F + 4.4, 2.98, cz));
      // 活動白板（腳輪，實作教室常見）
      const mb = whiteboard(g, F + 1.2, 1.35, r.z1 - 1.25, ry + 0.5, 1.8, 1.1, 'lab'); [-1, 1].forEach(s => { const leg = box(mb, 0.04, 1.3, 0.04, mats().alu, s * 0.92, -0.62, -0.04); leg.castShadow = false; box(mb, 0.05, 0.04, 0.5, mats().steel, s * 0.92, -1.27, -0.04); });
      const tx = F + 1.0, tz = r.z0 + 1.35; box(g, 0.7, 0.025, 1.6, mats().oak, tx, Y0 + 0.74, tz); [-1, 1].forEach(s => box(g, 0.6, 0.72, 0.04, mats().steel, tx, Y0 + 0.37, tz + s * 0.75));   // 講師桌
      box(g, 0.32, 0.012, 0.22, mats().lapBase, tx, Y0 + 0.76, tz);
      room.C = clock(g, F - 0.4, 2.65, r.z1 - 0.6, ry);
      const rows = [r.z0 + 2.05, r.z0 + 3.95, r.z0 + 6.55];
      const sp = r.spot ? [r.cx + r.spot[0], r.cz + r.spot[1] - 0.3] : null;   // 助教的座位（名冊 pin＋spot）那格不放課桌
      for (let c = 0; c < 6; c++) for (const z of rows) { const x = F + 2.85 + c * 2.3; if (sp && Math.abs(x - sp[0]) < 1.6 && Math.abs(z - sp[1]) < 1.5) continue; desk(g, x, z, ry, { col: 0x4a6b5d, notes: false }); }
      H.makePlant(g, r.x1 - 0.7, r.z1 - 0.8, 1.0);
    }
    room.S = doorSign(g, r, PLAN[room.id].title);
    room.key = ''; ROOMS.push(room);
    return true;
  }

  /* ---------- 每幀：布幕升降、投影開關、白板燈、時鐘、課表 ---------- */
  const MEETS = [];
  let lastMin = '';
  function tick(t, dt) {
    if (!ROOMS.length && !MEETS.length) return;
    const ms = tpMs(), z = new Date(ms), hr = z.getUTCHours(), mn = z.getUTCMinutes() + z.getUTCSeconds() / 60;
    const d = Math.min(0.1, dt || 0.016);
    let anyOn = false;
    ROOMS.forEach(rm => {
      const L = lessonAt(rm.id, ms), P = rm.P, want = L.mode === 'class' || L.mode === 'break' || L.mode === 'lunch' ? 1 : 0;
      if (!rm.init) { rm.init = 1; P.drop = want; }
      P.drop += Math.sign(want - P.drop) * Math.min(Math.abs(want - P.drop), d / 9);   // 電動布幕約 9 秒放下
      rm.P.roll.scale.y = Math.max(0.02, P.drop);
      const on = (L.mode === 'class' || L.mode === 'break') && P.drop > 0.98; if (on) anyOn = true;
      P.beam.visible = on; P.lensM.emissiveIntensity = on ? 2.2 : 0; P.fab.emissiveIntensity = on ? 0.85 : 0; P.fab.color.setHex(on ? 0x5a5a5a : 0xffffff);
      if (rm.BL) { const bl = L.mode === 'class'; rm.BL.lens.emissiveIntensity = bl ? 2.4 : 0.05; rm.BL.wash.material.opacity = bl ? 0.42 : 0; }
      if (rm.touch) rm.touch.material.color.setHex(L.mode === 'class' ? 0x2f78c8 : 0x15161a);
      rm.C.hh.rotation.z = -((hr % 12) + mn / 60) * PI / 6; rm.C.mm.rotation.z = -mn * PI / 30;
      const key = L.mode + (L.s ? L.s.a : '') + (L.mode === 'class' ? Math.floor((L.h - L.s.a) * 20) : '') + (L.next ? L.next.a : '') + L.day;
      if (key !== rm.key) { rm.key = key; drawSlide(P, L, rm.id); drawSign(rm.S, L); }
    });
    if (mats().screenOn) { const m = mats().screenOn; m.emissiveIntensity = anyOn ? 0.75 : 0.0; m.color.setHex(anyOn ? 0x000000 : 0x15161a); }
    const mk = hr + ':' + Math.floor(mn); if (mk !== lastMin) { lastMin = mk; MEETS.forEach(drawMeet); }
  }

  R.deco = R.deco || {};
  const prevClass = R.deco.classroom;
  R.deco.classroom = (r, g, h) => { if (!/^(classroom|workshop)$/.test(r.id)) return prevClass ? prevClass(r, g, h) : false; T = h.T; H = h; return buildClassroom(r, g); };
  R.zone({
    id: 'learning-floor',
    room(r, g, fl, fi, h) { if (fl.tag !== '2F') return; T = h.T; H = h; if (r.id === 'meet' || r.id === 'meet2') MEETS.push(meetingAV(r, g)); },
    tick,
  });
  R.learn = { lessonAt, ROOMS, MEETS, PLAN };
})();
