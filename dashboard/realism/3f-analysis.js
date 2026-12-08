/* 3F 分析區：照真實資料分析團隊的工作室做法重做（2026-12-08 晚，每日排程）
 *
 * 現實依據：
 * - 分析團隊常見「資料牆」：2×2 或 3×2 拼接窄邊框螢幕（每片 55 吋約 1.22×0.69 m，拼縫 < 2 mm），
 *   掛在壁掛支架上，底緣約 1.1 m；顯示 KPI 看板、走勢圖、資料管線狀態，夜間關閉或只留狀態頁。
 * - 「假設牆」：整面可寫玻璃白板或白板漆牆，貼便利貼做分析拆解（問題 → 假設 → 要驗的資料）。
 * - 站立討論桌（高 105 cm、Ø 80 cm）配兩張高腳椅，給 10 分鐘快速對齊；
 *   印表機複合機獨立放在入口附近（噪音、熱氣、碳粉離座位遠），旁邊是紙箱與回收桶。
 * - 研究報告、資料字典放開放式檔案櫃；桌面照度 500 lux，用與桌列平行的線型吊燈。
 * 畫面上所有數字都是依日期時間算出來的模擬值，標「模擬」，不是真實資料。
 * 做法：舊的望遠鏡、金幣堆、水晶球拿掉；固定物件交給 mergeStatic，螢幕材質設 keep；接觸陰影一個實例。
 */
(function () {
  'use strict';
  const R = window.OFFICE_REALISM; if (!R) return;
  let T = null, G = null;
  const S = R.intel3f = { built: false, blobs: 0, on: -1 };
  const Y0 = 0.125, PI = Math.PI;
  const tpMs = () => { const O = window.__office; return (O && O.WCLK ? O.WCLK.ms : Date.now()) + 8 * 3600e3; };
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
  const MS = new Map(); const std = o => { const k = JSON.stringify(o); if (!MS.has(k)) MS.set(k, new T.MeshStandardMaterial(Object.assign({ roughness: 0.6, metalness: 0 }, o))); return MS.get(k); };
  const GC = new Map(); const bg = (w, h, d) => { const k = w + ',' + h + ',' + d; if (!GC.has(k)) GC.set(k, new T.BoxGeometry(w, h, d)); return GC.get(k); };
  const box = (w, h, d, m, x, y, z, cast = true, par = G) => { const o = new T.Mesh(bg(w, h, d), m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; par.add(o); return o; };
  const cyl = (r1, r2, h, m, x, y, z, seg = 14, par = G) => { const o = new T.Mesh(new T.CylinderGeometry(r1, r2, h, seg), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; par.add(o); return o; };
  function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; if (draw) draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData = { c }; return t; }
  const font = (x, px, wt = 800) => { x.font = `${wt} ${px}px "Noto Sans TC",sans-serif`; };
  const radial = (stops) => canvasTex(128, 128, (x) => { const gr = x.createRadialGradient(64, 64, 1, 64, 64, 63); stops.forEach(([o, s]) => gr.addColorStop(o, s)); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); });
  const glowMats = [], poolMats = [], BLOBS = [];
  const blob = (x, z, sx, sz) => BLOBS.push([x, z, sx, sz]);
  const lit = k => { const m = new T.MeshStandardMaterial({ color: 0xfff8ee, emissive: 0xfff3e0, emissiveIntensity: k, roughness: 0.4 }); m.userData.keep = true; glowMats.push([m, k]); return m; };
  let poolTex = null;
  function pool(x, z, sx, sz, k) {
    if (!poolTex) poolTex = radial([[0, 'rgba(255,255,255,1)'], [0.5, 'rgba(255,255,255,.4)'], [1, 'rgba(255,255,255,0)']]);
    const m = new T.MeshBasicMaterial({ map: poolTex, color: 0xfff1dc, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, toneMapped: false });
    poolMats.push([m, k]); const o = new T.Mesh(new T.PlaneGeometry(sx, sz), m); o.rotation.x = -PI / 2; o.position.set(x, Y0 + 0.01, z); o.userData.keep = true; o.renderOrder = 2; o.castShadow = false; G.add(o);
  }

  /* ---------- 資料牆畫面（模擬） ---------- */
  const SCR = [];
  function drawPanel(s, ms, on) {
    const x = s.t.userData.c.getContext('2d'), W = 512, Hh = 288, d = new Date(ms), day = Math.floor(ms / 864e5), hr = d.getUTCHours() + d.getUTCMinutes() / 60;
    x.fillStyle = '#0d1219'; x.fillRect(0, 0, W, Hh);
    if (!on) { x.fillStyle = '#1b2533'; font(x, 22, 600); x.fillText('夜間：只顯示管線狀態', 24, 40); s.t.needsUpdate = true; return; }
    x.fillStyle = '#8b96a5'; font(x, 15, 600); x.textAlign = 'right'; x.fillText('模擬資料', W - 14, 24); x.textAlign = 'left';
    const k = s.k, seed = day + ':' + k;
    if (k === 0) {   // KPI 卡
      x.fillStyle = '#e9e4d8'; font(x, 22); x.fillText('本週指標', 18, 34);
      ['活躍專案', '完成工單', '平均交期（天）', '回饋滿意度'].forEach((n, i) => { const v = [12, 148, 4.2, 4.6][i] * (0.9 + hash(seed + i) * 0.2), up = hash(seed + 'u' + i) > 0.4;
        const cx = 18 + (i % 2) * 246, cy = 60 + Math.floor(i / 2) * 110; x.fillStyle = '#151d28'; x.fillRect(cx, cy, 230, 98); x.fillStyle = '#8b96a5'; font(x, 15, 600); x.fillText(n, cx + 12, cy + 24);
        x.fillStyle = '#f4ecdc'; font(x, 34); x.fillText(i === 2 || i === 3 ? v.toFixed(1) : Math.round(v), cx + 12, cy + 68); x.fillStyle = up ? '#46b98a' : '#e35d6a'; font(x, 16, 700); x.fillText(up ? '▲ 較上週' : '▼ 較上週', cx + 130, cy + 66); });
    } else if (k === 1) {   // 走勢（到現在為止）
      x.fillStyle = '#e9e4d8'; font(x, 22); x.fillText('今日流量（每 10 分）', 18, 34);
      x.strokeStyle = '#263041'; x.lineWidth = 1; for (let i = 1; i < 5; i++) { x.beginPath(); x.moveTo(30, 50 + i * 45); x.lineTo(W - 14, 50 + i * 45); x.stroke(); }
      const n = Math.max(2, Math.floor(hr * 6)); x.strokeStyle = '#4fa3e0'; x.lineWidth = 3; x.beginPath();
      for (let i = 0; i <= n; i++) { const t = i / 6, base = Math.exp(-((t - 10.5) ** 2) / 8) + 0.7 * Math.exp(-((t - 15) ** 2) / 6), v = 0.08 + base * 0.8 + hash(seed + 'p' + i) * 0.08, X = 30 + i / 144 * (W - 44), Y = 270 - v * 200; i ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.stroke();
      x.fillStyle = '#5b6573'; font(x, 13, 500); ['00', '06', '12', '18', '24'].forEach((s2, i) => x.fillText(s2, 24 + i * (W - 44) / 4, 284));
    } else if (k === 2) {   // 長條：各部門
      x.fillStyle = '#e9e4d8'; font(x, 22); x.fillText('各組工單（本月）', 18, 34);
      ['引航', '墨工', '驗圖', '繪籤', '契檯', '漂價'].forEach((n, i) => { const v = 0.25 + hash(seed + 'b' + i) * 0.7, y = 58 + i * 36; x.fillStyle = '#8b96a5'; font(x, 16, 600); x.fillText(n, 18, y + 18); x.fillStyle = ['#4fa3e0', '#e8c36a', '#46b98a', '#c88ae0', '#e3895d', '#5fc2c2'][i]; x.fillRect(80, y + 4, v * (W - 130), 20); x.fillStyle = '#c9d1db'; font(x, 14, 600); x.fillText(Math.round(v * 120), 86 + v * (W - 130), y + 20); });
    } else {   // 資料管線狀態
      x.fillStyle = '#e9e4d8'; font(x, 22); x.fillText('資料管線', 18, 34);
      ['氣象署天氣', '證交所收盤', '工單匯出', '作品集索引', '日記彙整', '預覽同步'].forEach((n, i) => { const late = hash(seed + 'l' + i + Math.floor(hr)) < 0.12, y = 62 + i * 36;
        x.fillStyle = late ? '#e8c36a' : '#46b98a'; x.beginPath(); x.arc(28, y + 12, 7, 0, PI * 2); x.fill(); x.fillStyle = '#c9d1db'; font(x, 17, 600); x.fillText(n, 46, y + 18); x.fillStyle = '#8b96a5'; font(x, 15, 500); x.fillText(late ? '延遲，重試中' : `正常　${String(Math.floor(hr)).padStart(2, '0')}:${String(Math.floor((hr % 1) * 60 / 10) * 10).padStart(2, '0')} 更新`, 250, y + 18); });
    }
    s.t.needsUpdate = true;
  }
  function hypoTex() {   // 假設牆：問題 → 假設 → 要驗的資料，便利貼
    return canvasTex(1024, 512, (x, w, h) => {
      x.clearRect(0, 0, w, h); x.lineCap = 'round';
      x.fillStyle = '#1f4fa3'; font(x, 40, 700); x.fillText('問題：交期為什麼變長？', 40, 64); x.strokeStyle = '#1f4fa3'; x.lineWidth = 4; x.beginPath(); x.moveTo(40, 78); x.lineTo(500, 78); x.stroke();
      const cols = [['假設', 60], ['要看的資料', 400], ['結論', 740]]; font(x, 30, 700); x.fillStyle = '#2b2b2b'; cols.forEach(([t, cx]) => x.fillText(t, cx, 138));
      x.strokeStyle = '#2b2b2b'; x.lineWidth = 2; [370, 710].forEach(cx => { x.beginPath(); x.moveTo(cx, 110); x.lineTo(cx, 480); x.stroke(); });
      const note = (cx, cy, c, txt, rot) => { x.save(); x.translate(cx, cy); x.rotate(rot); x.fillStyle = c; x.fillRect(0, 0, 150, 110); x.fillStyle = 'rgba(0,0,0,.08)'; x.fillRect(0, 100, 150, 10); x.fillStyle = '#2b2b2b'; font(x, 20, 600); txt.split('\n').forEach((l, i) => x.fillText(l, 12, 34 + i * 28)); x.restore(); };
      note(60, 170, '#ffe27a', '審查排隊\n變長', -0.03); note(220, 190, '#ffb4b4', '需求中途\n改太多次', 0.04); note(80, 320, '#b8e7ff', '外包回件\n慢', 0.02);
      note(400, 175, '#c9f2c0', '每單等待\n時間分布', 0.03); note(560, 200, '#ffe27a', '需求變更\n次數', -0.04); note(420, 330, '#b8e7ff', '外包\n回件天數', -0.02);
      note(760, 190, '#ffd59a', '待驗證…', 0.05);
      x.strokeStyle = '#c0392b'; x.lineWidth = 4; x.beginPath(); x.moveTo(372, 240); x.lineTo(400, 240); x.moveTo(390, 230); x.lineTo(400, 240); x.lineTo(390, 250); x.stroke();
    });
  }

  function build(r, g) {
    G = g; S.built = true;
    const { x0, x1, cx, z0, z1 } = r, wall = z0 + 0.12;
    const blk = std({ color: 0x1b1d20, roughness: 0.4, metalness: 0.5 }), alu = std({ color: 0xb9bdc2, roughness: 0.32, metalness: 0.85 }), white = std({ color: 0xf2f1ed, roughness: 0.45 }),
      grey = std({ color: 0xd6d8db, roughness: 0.5 }), oak = std({ color: 0xb58a5c, roughness: 0.55 }), glassWB = new T.MeshPhysicalMaterial({ color: 0xf7f9f9, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.03 });
    // 2×2 資料牆（55 吋窄邊框，底緣 1.1 m），在分析師座位後方的外牆
    const wx = 6.0, pw = 1.22, ph = 0.69, gap = 0.004, base = Y0 + 1.1;
    box(2 * pw + 0.2, 2 * ph + 0.16, 0.06, blk, wx, base + ph, wall + 0.03, false);   // 壁掛支架框
    for (let i = 0; i < 4; i++) { const px = wx + (i % 2 ? 1 : -1) * (pw / 2 + gap / 2), py = base + (i < 2 ? ph * 1.5 + gap : ph / 2);
      const t = canvasTex(512, 288), m = new T.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.85, roughness: 0.25 }); m.userData.keep = true;
      box(pw, ph, 0.03, blk, px, py, wall + 0.075, false); const p = new T.Mesh(new T.PlaneGeometry(pw - 0.012, ph - 0.012), m); p.position.set(px, py, wall + 0.0905); p.userData.keep = true; G.add(p); SCR.push({ t, m, k: i }); }
    box(0.9, 0.06, 0.08, blk, wx, base - 0.08, wall + 0.06, false);   // 聲霸／感測器條
    // 假設牆（西側長牆：玻璃白板 3.4 m）
    const hx = x0 + 0.17, hz = (z0 + z1) / 2 - 0.4, hw = 3.4;
    const wb = box(0.012, 1.3, hw, glassWB, hx, Y0 + 1.45, hz, false);
    const ink = new T.Mesh(new T.PlaneGeometry(hw * 0.96, 1.22), new T.MeshBasicMaterial({ map: hypoTex(), transparent: true, depthWrite: false })); ink.rotation.y = PI / 2; ink.position.set(hx + 0.009, Y0 + 1.45, hz); ink.castShadow = false; G.add(ink);
    box(0.06, 0.03, hw * 0.5, alu, hx + 0.03, Y0 + 0.78, hz, false);
    // 站立討論桌（Ø0.8、高 1.05）＋兩張高腳椅，在入口內側
    const sx = x0 + 1.6, sz = z1 - 1.5;
    cyl(0.4, 0.4, 0.03, oak, sx, Y0 + 1.05, sz, 28); cyl(0.035, 0.035, 1.02, blk, sx, Y0 + 0.52, sz, 10); cyl(0.26, 0.28, 0.025, blk, sx, Y0 + 0.012, sz, 24); blob(sx, sz, 0.9, 0.9);
    [-1, 1].forEach(s => { const px = sx + s * 0.62, pz = sz + 0.15; cyl(0.18, 0.18, 0.05, std({ color: 0x4f6b78, roughness: 0.9 }), px, Y0 + 0.76, pz, 18); cyl(0.02, 0.02, 0.72, blk, px, Y0 + 0.38, pz, 8); const rg = new T.Mesh(new T.TorusGeometry(0.16, 0.01, 6, 20), blk); rg.rotation.x = PI / 2; rg.position.set(px, Y0 + 0.3, pz); G.add(rg); cyl(0.2, 0.22, 0.02, blk, px, Y0 + 0.01, pz, 18); blob(px, pz, 0.5, 0.5); });
    // 印表機複合機（入口旁，離座位遠）＋紙箱＋回收桶
    const mx = x1 - 1.0, mz = z1 - 1.0;
    box(0.62, 0.62, 0.6, grey, mx, Y0 + 0.31, mz); box(0.62, 0.42, 0.56, white, mx, Y0 + 0.83, mz); box(0.5, 0.05, 0.36, grey, mx, Y0 + 1.06, mz + 0.05); box(0.22, 0.12, 0.012, blk, mx - 0.12, Y0 + 0.98, mz + 0.31, false).rotation.x = -0.5;
    const led = box(0.02, 0.012, 0.01, (() => { const m = new T.MeshBasicMaterial({ color: 0x3ad67a }); m.userData.keep = true; return m; })(), mx + 0.18, Y0 + 0.98, mz + 0.3, false); led.userData.keep = true;
    box(0.43, 0.29, 0.3, std({ color: 0xc9a77c, roughness: 0.9 }), mx - 0.75, Y0 + 0.145, mz + 0.05); box(0.43, 0.29, 0.3, std({ color: 0xc9a77c, roughness: 0.9 }), mx - 0.75, Y0 + 0.435, mz + 0.05);
    cyl(0.17, 0.15, 0.55, std({ color: 0x2f6fb0, roughness: 0.5 }), mx - 0.1, Y0 + 0.275, mz - 0.75, 18); blob(mx, mz, 0.85, 0.8); blob(mx - 0.75, mz + 0.05, 0.55, 0.45); blob(mx - 0.1, mz - 0.75, 0.45, 0.45);
    // 開放式檔案櫃（研究報告、資料字典），外牆東段
    const fx = x1 - 1.4, fw = 1.8;
    box(fw, 1.85, 0.4, white, fx, Y0 + 0.925, wall + 0.2); for (let k = 1; k < 5; k++) box(fw - 0.04, 0.02, 0.38, grey, fx, Y0 + k * 0.37, wall + 0.21, false);
    for (let k = 0; k < 4; k++) for (let i = 0; i < 9; i++) { if (hash('f' + k + i) < 0.15) continue; const bw = 0.06 + hash('w' + k + i) * 0.03; box(bw, 0.3, 0.3, std({ color: [0x2f4a6b, 0x7b2d2a, 0x3e5b45, 0xd8b26a, 0x51606b][Math.floor(hash('c' + k + i) * 5)], roughness: 0.7 }), fx - fw / 2 + 0.12 + i * 0.19, Y0 + 0.02 + k * 0.37 + 0.17, wall + 0.24, false); }
    blob(fx, wall + 0.2, fw + 0.1, 0.55);
    // 座位列：線型吊燈＋燈下光暈；座位桌下接觸陰影
    const deskZ = -5.85; box(9.0, 0.04, 0.07, white, 5.8, 2.95, deskZ - 0.2, false); box(8.94, 0.006, 0.05, lit(1.25), 5.8, 2.925, deskZ - 0.2, false).userData.keep = true; pool(5.8, deskZ - 0.3, 10.5, 2.4, 0.13);
    [2.08, 5.83, 9.43].forEach(x => blob(x, deskZ, 1.5, 0.85));
    if (S.H && S.H.makePlant) { S.H.makePlant(G, x0 + 0.7, wall + 0.5, 1.2); S.H.makePlant(G, 8.6, wall + 0.45, 1.1); blob(x0 + 0.7, wall + 0.5, 0.6, 0.6); blob(8.6, wall + 0.45, 0.6, 0.6); }
    flushBlobs(); return true;
  }
  function flushBlobs() {
    const tex = radial([[0, 'rgba(0,0,0,1)'], [0.55, 'rgba(0,0,0,.55)'], [1, 'rgba(0,0,0,0)']]);
    const m = new T.MeshBasicMaterial({ map: tex, color: 0x000000, transparent: true, opacity: 0.36, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    const o = new T.InstancedMesh(new T.PlaneGeometry(1, 1), m, BLOBS.length), M4 = new T.Matrix4(), Q = new T.Quaternion().setFromEuler(new T.Euler(-PI / 2, 0, 0)), V = new T.Vector3(), SC = new T.Vector3();
    BLOBS.forEach(([x, z, sx, sz], i) => o.setMatrixAt(i, M4.compose(V.set(x, Y0 + 0.006, z), Q, SC.set(sx * 1.25, sz * 1.25, 1))));
    o.userData.keep = true; o.castShadow = false; o.raycast = () => {}; o.renderOrder = 1; G.add(o); o.computeBoundingSphere(); S.blobs = BLOBS.length;
  }

  R.deco = R.deco || {};
  const prev = R.deco.datawall;
  R.deco.datawall = (r, g, h) => { if (r.id !== 'intel') return prev ? prev(r, g, h) : false; T = h.T; S.H = h; return build(r, g); };
  let F3 = -1;
  R.zone({ id: 'analysis-3f', floor_tag: '3F', tick(t, dt, focus) {
    if (!S.built) return;
    if (F3 < 0 && R.ctx && R.ctx.FLOORS) F3 = R.ctx.FLOORS.findIndex(f => f.tag === '3F');
    const ms = tpMs(), d = new Date(ms), hr = d.getUTCHours() + d.getUTCMinutes() / 60, on = hr >= 7.5 && hr < 21.5 ? 1 : 0;
    if (on !== S.on) { S.on = on; glowMats.forEach(([m, k]) => { m.emissiveIntensity = on ? k : 0.02; }); poolMats.forEach(([m, k]) => { m.opacity = on ? k : 0; }); SCR.forEach(s => { s.m.emissiveIntensity = on ? 0.85 : 0.25; }); S.mk = -1; }
    const mk = Math.floor(ms / 60e3); if (mk === S.mk || (S.mk > 0 && focus !== undefined && focus !== F3)) return; S.mk = mk;
    SCR.forEach(s => drawPanel(s, ms, on || s.k === 3));
  } });
})();
