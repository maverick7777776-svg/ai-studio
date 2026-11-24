/* 每日寫實升級：9F 廚房層（排水、消防、瓦斯安全、衛生設備、不鏽鋼質感）
 *
 * 參考的真實做法（2026-11-24 查：餐飲業衛生與商業廚房安全的常見規範）：
 *  - 地面：防滑磁磚、牆角做圓弧收邊方便沖洗；爐台前與洗滌區前有截水溝（不鏽鋼格柵、可掀開清洗），備料區中央有圓形落水頭。
 *  - 爐台上方的排油煙罩內有濕式化學滅火系統（噴頭對準每個爐具、熔斷連動、手動拉桿），旁邊放 K 類（廚房油類）滅火器與滅火毯；
 *    油鍋起火不能用水。
 *  - 天然氣比空氣輕，偵測器裝在天花板附近；瓦斯管漆黃色，進廚房處有緊急遮斷閥。
 *  - 衛生：備料區免手觸洗手台（膝碰／感應）＋給皂機＋擦手紙＋洗手步驟圖；分色砧板分開放（紅生肉、藍海鮮、黃熟食、綠蔬果、白麵點）；
 *    捕蚊燈用黏蟲板款（電擊款會把蟲屍彈到食物上），裝在入口附近、不在備料檯正上方；拖地時立「小心地滑」牌。
 *  - 溫度紀錄：冷藏 ≤7°C、冷凍 ≤−18°C、熱存 ≥60°C，每 2 小時記一次。
 * 溫度讀數是依時間算出來的模擬值，同一時間重開結果一樣。
 */
(function () {
  'use strict';
  if (!window.OFFICE_REALISM) return;
  const R = window.OFFICE_REALISM;
  let T = null, STEEL = null;
  const Y0 = 0.125, SILVER = 0xc9ccd6;
  const tpMs = () => { const O = window.__office; return (O && O.WCLK ? O.WCLK.ms : Date.now()) + 8 * 3600e3; };
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; if (draw) draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData = { c }; return t; };
  const font = (x, px, wt = 800) => { x.font = `${wt} ${px}px "Noto Sans TC",sans-serif`; };
  const MATS = new Map();
  const std = o => { const plain = !o.map && !o.transparent && !o.emissiveMap; const k = plain ? JSON.stringify(o) : null;
    if (k && MATS.has(k)) return MATS.get(k); const m = new T.MeshStandardMaterial(Object.assign({ roughness: 0.6, metalness: 0 }, o)); if (k) MATS.set(k, m); return m; };
  function box(g, w, h, d, m, x, y, z, cast = true) { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; g.add(o); return o; }
  function cyl(g, r1, r2, h, m, x, y, z, seg = 16) { const o = new T.Mesh(new T.CylinderGeometry(r1, r2, h, seg), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; g.add(o); return o; }
  function plane(g, w, h, m, x, y, z, ry) { const o = new T.Mesh(new T.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.y = ry; g.add(o); return o; }
  function sign(g, w, h, draw, x, y, z, ry) { return plane(g, w, h, std({ map: canvasTex(Math.round(w * 500), Math.round(h * 500), draw), roughness: 0.5 }), x, y, z, ry); }
  const DYN = { log: null, key: '' };

  /* 髮絲紋不鏽鋼：整層廚房的不鏽鋼換成同一個有方向紋路、反射環境的材質 */
  function steel() {
    if (STEEL) return STEEL;
    const t = canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#d9dce1'; x.fillRect(0, 0, w, h); for (let j = 0; j < h; j++) { const v = 200 + Math.random() * 40 | 0; x.fillStyle = `rgba(${v},${v},${v + 4},${0.25 + Math.random() * 0.35})`; x.fillRect(0, j, w, 1); } for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(255,255,255,${Math.random() * 0.25})`; x.fillRect(Math.random() * w, Math.random() * h, 30 + Math.random() * 90, 1); } });
    t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(2, 2);
    STEEL = new T.MeshStandardMaterial({ color: 0xe4e7ec, map: t, metalness: 0.88, roughness: 0.3, envMapIntensity: 1.1 });
    return STEEL;
  }
  function grating(len, wid) {   // 截水溝格柵：細長條縫
    const t = canvasTex(512, 64, (x, w, h) => { x.fillStyle = '#b9bdc3'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a2c30'; for (let i = 6; i < w; i += 12) x.fillRect(i, 8, 6, h - 16); x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(0, 0, w, 3); x.fillRect(0, h - 3, w, 3); });
    t.wrapS = T.RepeatWrapping; t.repeat.set(len / 1.0, 1);
    return new T.MeshStandardMaterial({ map: t, metalness: 0.85, roughness: 0.35 });
  }
  function trench(g, x0, x1, z, along = 'x') {
    const L = x1 - x0, m = grating(L, 0.22);
    const o = box(g, along === 'x' ? L : 0.22, 0.012, along === 'x' ? 0.22 : L, m, along === 'x' ? (x0 + x1) / 2 : z, 0.131, along === 'x' ? z : (x0 + x1) / 2, false);
    if (along !== 'x') { o.material.map.rotation = Math.PI / 2; }
    o.userData.keep = true;
    const lip = std({ color: 0x9aa0a6, metalness: 0.8, roughness: 0.3 });
    [-1, 1].forEach(s => box(g, along === 'x' ? L + 0.04 : 0.02, 0.014, along === 'x' ? 0.02 : L + 0.04, lip, along === 'x' ? (x0 + x1) / 2 : z + s * 0.12, 0.132, along === 'x' ? z + s * 0.12 : (x0 + x1) / 2, false));
  }
  function floorDrain(g, x, z) {
    const t = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#c4c8ce'; c.beginPath(); c.arc(64, 64, 62, 0, 6.28); c.fill(); c.fillStyle = '#2a2c30'; for (let i = 0; i < 8; i++) { c.save(); c.translate(64, 64); c.rotate(i * Math.PI / 4); c.fillRect(-3, 14, 6, 40); c.restore(); } c.beginPath(); c.arc(64, 64, 8, 0, 6.28); c.fill(); });
    const o = new T.Mesh(new T.CylinderGeometry(0.12, 0.12, 0.012, 24), new T.MeshStandardMaterial({ map: t, metalness: 0.85, roughness: 0.3 })); o.position.set(x, 0.131, z); o.userData.keep = true; g.add(o);
  }
  function cove(r, g) {   // 牆腳圓弧收邊（沿外牆），讓沖洗時水不積在牆角
    const m = std({ color: 0xb7b3a8, roughness: 0.55 }), wallZ = r.outZ - r.sgn * 0.9, c = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, r.w - 0.2, 8, 1, false, 0, Math.PI / 2), m);
    c.rotation.z = Math.PI / 2; c.rotation.x = r.sgn > 0 ? Math.PI : -Math.PI / 2; c.position.set(r.cx, 0.13, wallZ + r.sgn * 0.0); c.receiveShadow = true; g.add(c);
  }

  /* ---------- 熱廚區：截水溝、濕式化學滅火、K 類滅火器、滅火毯、瓦斯偵測與遮斷閥 ---------- */
  function hotline(r, g) {
    const { x0, x1, cx, outZ, sgn } = r, ry = sgn > 0 ? 0 : Math.PI, L = r.w - 2.4, lx = cx - 0.2, wz = outZ - sgn * 0.05, wallZ = outZ - sgn * 0.9;
    cove(r, g);
    trench(g, lx - L / 2 + 0.1, lx + L / 2 - 0.1, wz + sgn * 0.82);
    // 濕式化學滅火：罩內管線＋每區噴頭＋熔斷連動線＋藥劑櫃
    const pipeM = std({ color: 0xb9bdc3, metalness: 0.85, roughness: 0.3 }), red = std({ color: 0xc0262d, roughness: 0.4, metalness: 0.2 });
    const pz = wz + sgn * 0.62, pipe = new T.Mesh(new T.CylinderGeometry(0.014, 0.014, L, 8), pipeM); pipe.rotation.z = Math.PI / 2; pipe.position.set(lx, 2.12, pz); g.add(pipe);
    const seg = L / 6; for (let i = 0; i < 6; i++) { const x = lx - L / 2 + seg * (i + 0.5); cyl(g, 0.01, 0.01, 0.1, pipeM, x, 2.06, pz, 6); cyl(g, 0.025, 0.012, 0.04, pipeM, x, 2.0, pz, 10); cyl(g, 0.012, 0.012, 0.03, red, x + 0.25, 2.12, pz - sgn * 0.08, 6); }
    const cx2 = lx + L / 2 + 0.55;
    box(g, 0.42, 0.85, 0.24, red, cx2, 1.75, wallZ + sgn * 0.14);
    sign(g, 0.4, 0.2, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#c0262d'; font(x, 34); x.fillText('廚房滅火系統', 12, 42); font(x, 22, 600); x.fillStyle = '#222'; x.fillText('起火：拉桿 → 關瓦斯 → 撤離', 12, 82); }, cx2, 2.32, wallZ + sgn * 0.02, ry);
    box(g, 0.08, 0.14, 0.05, std({ color: 0xe8c23a, roughness: 0.4 }), cx2, 1.18, wallZ + sgn * 0.28);   // 手動拉桿
    // K 類滅火器（銀色瓶身、黑色噴管）＋滅火毯
    cyl(g, 0.08, 0.08, 0.5, steel(), cx2 - 0.05, Y0 + 0.4, wallZ + sgn * 0.2, 16); cyl(g, 0.03, 0.03, 0.1, std({ color: 0x1b1c1f, roughness: 0.4 }), cx2 - 0.05, Y0 + 0.7, wallZ + sgn * 0.2, 10);
    sign(g, 0.18, 0.1, (x, w, h) => { x.fillStyle = '#1b1c1f'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; font(x, 34); x.fillText('K 類', 14, 36); }, cx2 - 0.05, Y0 + 0.42, wallZ + sgn * 0.282, ry);
    box(g, 0.3, 0.36, 0.08, red, cx2 + 0.3, Y0 + 1.05, wallZ + sgn * 0.06);
    sign(g, 0.26, 0.12, (x, w, h) => { x.fillStyle = '#c0262d'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; font(x, 34); x.fillText('滅火毯', 22, 44); }, cx2 + 0.3, Y0 + 1.12, wallZ + sgn * 0.102, ry);
    // 天然氣：黃色瓦斯管、緊急遮斷閥、天花板附近的偵測器
    const gas = std({ color: 0xe8c23a, roughness: 0.4, metalness: 0.3 }), gx = x0 + 0.35;
    cyl(g, 0.025, 0.025, 3.0, gas, gx, 1.8, wallZ + sgn * 0.12, 10);
    const gp = new T.Mesh(new T.CylinderGeometry(0.025, 0.025, 1.2, 10), gas); gp.rotation.z = Math.PI / 2; gp.position.set(gx + 0.6, 0.9, wallZ + sgn * 0.12); g.add(gp);
    box(g, 0.1, 0.1, 0.1, std({ color: 0x3a3d42, roughness: 0.4, metalness: 0.6 }), gx, 1.3, wallZ + sgn * 0.12); box(g, 0.24, 0.04, 0.04, std({ color: 0xd14b1f, roughness: 0.4 }), gx + 0.1, 1.38, wallZ + sgn * 0.16);
    sign(g, 0.36, 0.16, (x, w, h) => { x.fillStyle = '#e8c23a'; x.fillRect(0, 0, w, h); x.fillStyle = '#111'; font(x, 30); x.fillText('瓦斯緊急遮斷', 10, 50); }, gx + 0.05, 1.62, wallZ + sgn * 0.02, ry);
    box(g, 0.16, 0.12, 0.05, std({ color: 0xf4f4f2, roughness: 0.5 }), gx + 0.9, 3.05, wallZ + sgn * 0.03);
    const led = box(g, 0.02, 0.02, 0.01, std({ color: 0x2bd46a, emissive: 0x2bd46a, emissiveIntensity: 1.5 }), gx + 0.95, 3.07, wallZ + sgn * 0.058, false); led.userData.keep = true;
  }

  /* ---------- 備料區：落水頭、免手觸洗手設備、分色砧板架、捕蚊燈、HACCP 溫度看板 ---------- */
  function prep(r, g) {
    const { x0, x1, cx, cz, outZ, sgn } = r, ry = sgn > 0 ? 0 : Math.PI, wallZ = outZ - sgn * 0.9, f = -sgn, ryF = f > 0 ? 0 : Math.PI;
    cove(r, g); floorDrain(g, cx - 2.0, cz); floorDrain(g, cx + 2.0, cz);
    // 洗手台上方：給皂機、擦手紙、洗手步驟（舊洗手台在 x0+0.8）
    const hx = x0 + 0.8, wz = wallZ + sgn * 0.04;
    box(g, 0.12, 0.2, 0.1, std({ color: 0xf4f4f2, roughness: 0.4 }), hx - 0.28, 1.25, wz + sgn * 0.05);
    box(g, 0.3, 0.32, 0.12, std({ color: 0xf4f4f2, roughness: 0.4 }), hx + 0.32, 1.35, wz + sgn * 0.06);
    box(g, 0.06, 0.06, 0.08, std({ color: 0x2b2d31, roughness: 0.4 }), hx, 0.62, outZ + sgn * 0.3);   // 膝碰開關
    sign(g, 0.42, 0.3, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = '#2f78c8'; x.fillRect(0, 0, w, 34); x.fillStyle = '#fff'; font(x, 24); x.fillText('洗手五步驟', 10, 25); x.fillStyle = '#222'; font(x, 17, 600); ['濕：清水沖濕', '搓：抹皂搓 20 秒', '沖：指縫指尖沖淨', '捧：捧水沖水龍頭', '擦：擦手紙擦乾'].forEach((s, i) => x.fillText(s, 12, 60 + i * 20)); }, hx, 1.75, wallZ + sgn * 0.02, ry);
    // 分色砧板架（直立、板與板分開晾乾）
    const bx = x0 + 2.4, bz = wallZ + sgn * 0.25, rack = std({ color: 0xb9bdc3, metalness: 0.85, roughness: 0.3 });
    box(g, 0.75, 0.04, 0.3, rack, bx, 1.0, bz); [-0.36, 0.36].forEach(o => box(g, 0.02, 0.18, 0.3, rack, bx + o, 1.1, bz));
    [[0xd9443f, '生肉'], [0x2f78c8, '海鮮'], [0xe8c23a, '熟食'], [0x3a9d5d, '蔬果'], [0xf4f4f2, '麵點']].forEach(([c], i) => box(g, 0.02, 0.4, 0.28, std({ color: c, roughness: 0.6 }), bx - 0.26 + i * 0.13, 1.22, bz));
    sign(g, 0.75, 0.12, (x, w, h) => { const cols = ['#d9443f', '#2f78c8', '#e8c23a', '#3a9d5d', '#bbbbbb'], t = ['生肉', '海鮮', '熟食', '蔬果', '麵點']; for (let i = 0; i < 5; i++) { x.fillStyle = cols[i]; x.fillRect(i * w / 5, 0, w / 5, h); x.fillStyle = i === 4 ? '#222' : '#fff'; font(x, 24); x.fillText(t[i], i * w / 5 + 10, 40); } }, bx, 1.55, wallZ + sgn * 0.02, ry);
    // 黏蟲板捕蚊燈：裝在西牆入口附近，不在備料檯上方
    const tx = x0 + 0.08, tz = r.inZ + sgn * 1.2;
    box(g, 0.06, 0.25, 0.55, std({ color: 0xf4f4f2, roughness: 0.4 }), tx, 2.1, tz);
    const uv = box(g, 0.02, 0.06, 0.48, std({ color: 0xb9a8ff, emissive: 0x8a6cff, emissiveIntensity: 1.4 }), tx + 0.04, 2.14, tz, false); uv.userData.keep = true;
    box(g, 0.01, 0.16, 0.46, std({ color: 0xf2e9a0, roughness: 0.8 }), tx + 0.032, 2.06, tz, false);
    // HACCP 溫度看板：立在走廊側、面向房內
    const lx = cx + 3.0, lz = r.inZ + sgn * 0.45;
    [-0.42, 0.42].forEach(o => box(g, 0.04, 1.3, 0.04, std({ color: 0x2b2d31, roughness: 0.4, metalness: 0.5 }), lx + o, Y0 + 0.65, lz));
    box(g, 1.0, 0.62, 0.04, std({ color: 0x1b1c1f, roughness: 0.4 }), lx, 1.6, lz);
    const lt = canvasTex(500, 300, null); DYN.log = lt;
    plane(g, 0.94, 0.56, new T.MeshStandardMaterial({ map: lt, emissive: 0xffffff, emissiveMap: lt, emissiveIntensity: 0.65 }), lx, 1.6, lz + f * 0.022, ryF).userData.keep = true;
  }

  /* ---------- 洗滌區：截水溝、小心地滑牌 ---------- */
  function dishwash(r, g) {
    const { x0, x1, cz, outZ, sgn } = r;
    cove(r, g); trench(g, x0 + 0.6, x1 - 0.6, outZ + sgn * 0.85);
    const ylw = std({ color: 0xf2c21a, roughness: 0.5 }), wx = x0 + 3.0, wz = cz + 0.6, ws = new T.Group(); ws.position.set(wx, Y0, wz); ws.rotation.y = 0.4; g.add(ws);
    [-1, 1].forEach(s => { const p = box(ws, 0.3, 0.62, 0.02, ylw, 0, 0.3, s * 0.1); p.rotation.x = s * 0.17; });
    const st = canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#f2c21a'; x.fillRect(0, 0, w, h); x.fillStyle = '#111'; x.beginPath(); x.moveTo(128, 20); x.lineTo(230, 190); x.lineTo(26, 190); x.closePath(); x.lineWidth = 10; x.strokeStyle = '#111'; x.stroke(); font(x, 90); x.fillText('!', 108, 170); font(x, 38); x.fillText('小心地滑', 52, 240); });
    [-1, 1].forEach(s => { const o = new T.Mesh(new T.PlaneGeometry(0.26, 0.3), std({ map: st, roughness: 0.5 })); o.position.set(0, 0.38, s * 0.115); o.rotation.set(s * 0.17, s > 0 ? 0 : Math.PI, 0); ws.add(o); });
  }

  /* ---------- 模擬：HACCP 溫度紀錄 ---------- */
  function drawLog(ms) {
    const z = new Date(ms), h = z.getUTCHours(), slot = Math.floor(h / 2) * 2, x = DYN.log.userData.c.getContext('2d'), W = 500, H = 300;
    const v = (k, base, sw) => base + (hash(k + slot + z.toISOString().slice(0, 10)) - 0.5) * sw;
    const rows = [['冷藏庫', v('c', 3.2, 1.6), '≤ 7°C', a => a <= 7], ['冷凍庫', v('f', -19.5, 2), '≤ −18°C', a => a <= -18], ['備料冷藏檯', v('p', 4.1, 1.8), '≤ 7°C', a => a <= 7], ['出餐保溫', h >= 10 && h < 14 || h >= 17 && h < 20 ? v('h', 66, 6) : null, '≥ 60°C', a => a >= 60]];
    x.fillStyle = '#101215'; x.fillRect(0, 0, W, H); x.fillStyle = '#2f78c8'; x.fillRect(0, 0, W, 46);
    x.fillStyle = '#fff'; font(x, 26); x.fillText('溫度紀錄（每 2 小時）', 14, 32); font(x, 18, 600); x.fillText(`${String(slot).padStart(2, '0')}:00 已記`, W - 120, 30);
    rows.forEach(([n, a, lim, ok], i) => { const y = 92 + i * 52; x.fillStyle = '#e8eaed'; font(x, 24, 700); x.fillText(n, 16, y);
      if (a == null) { x.fillStyle = '#6a6e74'; font(x, 22, 600); x.fillText('未供餐', 210, y); } else { const good = ok(a); x.fillStyle = good ? '#3ad67a' : '#ff5a5a'; font(x, 30); x.fillText(`${a.toFixed(1)}°C`, 200, y + 2); x.fillStyle = '#9aa3ad'; font(x, 18, 500); x.fillText(lim, 340, y); x.fillStyle = good ? '#3ad67a' : '#ff5a5a'; x.fillText(good ? '✓' : '超標→移出、記錄', 420, y); } });
    x.fillStyle = '#9aa3ad'; font(x, 16, 500); x.fillText('紀錄人：掌杓人　超標時照 SOP 處理並寫原因', 14, H - 14);
    DYN.log.needsUpdate = true;
  }

  R.zone({
    id: 'kitchen-safety',
    room(r, g, fl, fi, h) { if (fl.tag !== '9F') return; T = h.T;
      if (r.id === 'hotline') hotline(r, g); else if (r.id === 'prep') prep(r, g); else if (r.id === 'wash') dishwash(r, g);
      else if (r.id === 'walkin' || r.id === 'dry') cove(r, g); },
    floor(fl, fi, g, h) { if (fl.tag !== '9F') return; T = h.T;   // 整層原本的素色不鏽鋼換成髮絲紋不鏽鋼
      const S = steel(); g.traverse(o => { const m = o.material; if (o.isMesh && m && !Array.isArray(m) && m.color && m.color.getHex() === SILVER && m.metalness >= 0.2 && !m.transparent) o.material = S; }); },
    tick() {
      if (!DYN.log) return; const ms = tpMs(), key = String(Math.floor(ms / 7200e3)); if (key === DYN.key) return; DYN.key = key; drawLog(ms);
    },
  });
})();
