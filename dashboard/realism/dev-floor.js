/* 每日寫實升級：4F 開發層（AI 開發區的機房角落＋驗證品管區）
 *
 * 參考的真實做法（2026-11-23 查：小型機房與軟體測試實驗室的常見配置）：
 *  - 機櫃上方走線架：銅線走黑色梯架，光纖走黃色專用線槽（避免被壓到彎折），從機櫃頂的進線孔垂直下到機櫃側邊的理線槽。
 *  - 冷熱通道：機櫃前門吸冷風、後面排熱；排間放列間空調（in-row cooling），牆上有溫濕度監控（ASHRAE 建議進風 18–27°C）。
 *  - 機房不能用水滅火，用潔淨氣體（FM-200 類）鋼瓶＋天花板噴頭，門口貼「放射前撤離」；旁邊有 KVM 維修推車，現場接螢幕鍵盤除錯。
 *  - 軟體品管：實機測試牆（一格一台手機／平板，接 USB 集線器長時間充電）、持續整合的建置狀態燈（綠＝全過、黃＝建置中、紅＝有測試失敗）
 *    與牆上的建置看板；紅燈時先停下合併、找人修。
 * 建置結果與機房溫度是依時間算出來的模擬值，同一時間重開結果一樣。
 */
(function () {
  'use strict';
  if (!window.OFFICE_REALISM) return;
  const R = window.OFFICE_REALISM;
  let T = null;
  const Y0 = 0.125;
  const tpMs = () => { const O = window.__office; return (O && O.WCLK ? O.WCLK.ms : Date.now()) + 8 * 3600e3; };
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; if (draw) draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData = { c }; return t; };
  const font = (x, px, wt = 800) => { x.font = `${wt} ${px}px "Noto Sans TC",sans-serif`; };
  const MATS = new Map();
  const std = o => { const plain = !o.map && !o.transparent && !o.emissiveMap; const k = plain ? JSON.stringify(o) : null;
    if (k && MATS.has(k)) return MATS.get(k); const m = new T.MeshStandardMaterial(Object.assign({ roughness: 0.6, metalness: 0 }, o)); if (k) MATS.set(k, m); return m; };
  const BG = new Map(), bgeo = (w, h, d) => { const k = w + ',' + h + ',' + d; if (!BG.has(k)) BG.set(k, new T.BoxGeometry(w, h, d)); return BG.get(k); };   // §5：同尺寸方塊共用幾何
  function box(g, w, h, d, m, x, y, z, cast = true) { const o = new T.Mesh(bgeo(w, h, d), m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; g.add(o); return o; }
  function cyl(g, r1, r2, h, m, x, y, z, seg = 16) { const o = new T.Mesh(new T.CylinderGeometry(r1, r2, h, seg), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; g.add(o); return o; }
  function plane(g, w, h, m, x, y, z, ry) { const o = new T.Mesh(new T.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.y = ry; g.add(o); return o; }
  const DYN = { env: null, ci: null, lamp: null, key: '' };

  /* ---------- AI 開發區：機櫃上方走線、列間空調、溫濕度監控、氣體滅火、KVM 推車 ---------- */
  function rnd(r, g) {
    const { x0, outZ, sgn } = r, ry = sgn > 0 ? 0 : Math.PI, front = outZ + sgn * 0.5;
    const blk = std({ color: 0x1d1e21, roughness: 0.5, metalness: 0.5 }), ylw = std({ color: 0xf2c21a, roughness: 0.45 }), gal = std({ color: 0xa9adb2, roughness: 0.35, metalness: 0.8 });
    const xs = [x0 + 1.6, x0 + 3.1, x0 + 4.6], xa = x0 + 0.9, xb = x0 + 5.4;
    // 梯架（黑）＋光纖線槽（黃），吊桿掛在天花板
    const ladder = new T.Group(); g.add(ladder);
    [-0.16, 0.16].forEach(o => box(ladder, xb - xa, 0.05, 0.025, blk, (xa + xb) / 2, 3.25, outZ + o));
    for (let x = xa + 0.1; x < xb; x += 0.3) box(ladder, 0.025, 0.02, 0.32, blk, x, 3.23, outZ, false);
    box(g, xb - xa, 0.1, 0.12, ylw, (xa + xb) / 2, 3.45, outZ - sgn * 0.3);
    [xa + 0.05, (xa + xb) / 2, xb - 0.05].forEach(x => { cyl(g, 0.008, 0.008, 0.6, gal, x, 3.55, outZ, 6); });
    // 銅線束鋪在梯架上，從每座機櫃頂垂直下去；光纖從黃槽用下降管進櫃
    const bundle = [std({ color: 0x2f78c8, roughness: 0.7 }), std({ color: 0x9aa0a6, roughness: 0.7 }), std({ color: 0xd14b4b, roughness: 0.7 })];
    bundle.forEach((m, i) => box(g, xb - xa - 0.2, 0.05, 0.05, m, (xa + xb) / 2, 3.3, outZ - 0.08 + i * 0.07, false));
    xs.forEach((x, k) => {
      bundle.forEach((m, i) => box(g, 0.05, 0.45, 0.05, m, x - 0.3 + i * 0.06, 3.02, outZ - 0.05, false));
      cyl(g, 0.035, 0.035, 0.55, ylw, x + 0.3, 3.12, outZ - sgn * 0.3, 10);
    });
    // 機櫃之間的直立理線器：黑色線槽，正面看得到一束束跳線往下走
    [xs[0] - 0.75, xs[0] + 0.75, xs[1] + 0.75].forEach((x, k) => {
      box(g, 0.36, 2.6, 0.95, blk, x, 1.42, outZ - sgn * 0.02);
      bundle.forEach((m, i) => box(g, 0.06, 2.3, 0.04, m, x - 0.09 + i * 0.09, 1.4, outZ + sgn * 0.47, false));
      for (let y = 0.4; y < 2.6; y += 0.3) box(g, 0.34, 0.025, 0.03, blk, x, y, outZ + sgn * 0.5, false);   // 理線環
    });
    // 機櫃編號牌
    const lab = canvasTex(384, 64, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#111'; font(x, 34); ['R01', 'R02', 'R03'].forEach((s, i) => x.fillText(s, 20 + i * 128, 44)); });
    xs.forEach((x, i) => { const geo = new T.PlaneGeometry(0.3, 0.1), uv = geo.attributes.uv; [[i / 3, 1], [(i + 1) / 3, 1], [i / 3, 0], [(i + 1) / 3, 0]].forEach(([u, v], k) => uv.setXY(k, u, v)); const o = new T.Mesh(geo, std({ map: lab, roughness: 0.5 })); o.position.set(x, 2.68, front + sgn * 0.012); o.rotation.y = ry; g.add(o); });
    // 列間空調
    const cx = x0 + 5.7, steel = std({ color: 0x2a2c30, roughness: 0.45, metalness: 0.4 });
    box(g, 0.6, 2.7, 1.0, steel, cx, 1.45, outZ - sgn * 0.02);
    const grille = canvasTex(64, 256, (x, w, h) => { x.fillStyle = '#26282c'; x.fillRect(0, 0, w, h); x.fillStyle = '#4a4e54'; for (let j = 4; j < h; j += 6) x.fillRect(4, j, w - 8, 2); });
    plane(g, 0.5, 2.0, std({ map: grille, roughness: 0.5, metalness: 0.4 }), cx, 1.3, outZ + sgn * 0.485, ry);
    const panel = canvasTex(128, 96, null); DYN.crac = panel;
    plane(g, 0.24, 0.18, new T.MeshStandardMaterial({ map: panel, emissive: 0xffffff, emissiveMap: panel, emissiveIntensity: 0.7 }), cx, 2.45, outZ + sgn * 0.486, ry).userData.keep = true;
    // 溫濕度監控（牆上）＋氣體滅火鋼瓶與噴頭＋警示牌
    const wallZ = outZ - sgn * 0.9;
    const env = canvasTex(320, 200, null); DYN.env = env;
    box(g, 0.66, 0.44, 0.04, std({ color: 0x1b1c1f, roughness: 0.4 }), x0 + 7.0, 1.8, wallZ + sgn * 0.03);
    plane(g, 0.6, 0.38, new T.MeshStandardMaterial({ map: env, emissive: 0xffffff, emissiveMap: env, emissiveIntensity: 0.65 }), x0 + 7.0, 1.8, wallZ + sgn * 0.052, ry).userData.keep = true;
    const red = std({ color: 0xc0262d, roughness: 0.35, metalness: 0.3 });
    cyl(g, 0.17, 0.17, 1.3, red, x0 + 6.4, Y0 + 0.65, wallZ + sgn * 0.25, 20); cyl(g, 0.06, 0.06, 0.12, gal, x0 + 6.4, Y0 + 1.36, wallZ + sgn * 0.25, 10);
    cyl(g, 0.012, 0.012, 2.0, gal, x0 + 6.4, 2.45, wallZ + sgn * 0.25, 6); box(g, 4.0, 0.03, 0.03, gal, x0 + 4.4, 3.42, wallZ + sgn * 0.25, false);
    [x0 + 2.4, x0 + 4.0].forEach(x => cyl(g, 0.04, 0.025, 0.08, gal, x, 3.36, outZ + sgn * 1.0, 10));
    const warn = canvasTex(512, 256, (x, w, h) => { x.fillStyle = '#c0262d'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; font(x, 52); x.fillText('氣體滅火區', 28, 78); font(x, 32, 700); x.fillText('警報響起 30 秒內撤離', 28, 140); x.fillText('放射中禁止進入', 28, 190); x.fillRect(28, 212, w - 56, 6); });
    plane(g, 0.5, 0.25, std({ map: warn, roughness: 0.5 }), x0 + 6.4, 1.75, wallZ + sgn * 0.02, ry);
    // KVM 維修推車：螢幕、鍵盤、捲好的網路線
    const kx = x0 + 3.1, kz = outZ + sgn * 1.55, cart = new T.Group(); cart.position.set(kx, Y0, kz); cart.rotation.y = ry + 0.35; g.add(cart);
    box(cart, 0.6, 0.03, 0.45, gal, 0, 0.9, 0); box(cart, 0.6, 0.03, 0.45, gal, 0, 0.35, 0);
    [[-0.28, -0.2], [0.28, -0.2], [-0.28, 0.2], [0.28, 0.2]].forEach(([a, b]) => { box(cart, 0.025, 0.9, 0.025, gal, a, 0.47, b); cyl(cart, 0.04, 0.04, 0.03, blk, a, 0.03, b, 10).rotation.z = Math.PI / 2; });
    box(cart, 0.46, 0.3, 0.03, blk, 0, 1.12, -0.12); const ks = new T.Mesh(new T.PlaneGeometry(0.43, 0.26), std({ color: 0x0f2a1d, emissive: 0x1f8f5a, emissiveIntensity: 0.6 })); ks.position.set(0, 1.12, -0.103); cart.add(ks);
    box(cart, 0.42, 0.015, 0.14, std({ color: 0x2b2d31, roughness: 0.6 }), 0, 0.92, 0.1, false);
    const coil = new T.Mesh(new T.TorusGeometry(0.1, 0.012, 6, 20), bundle[0]); coil.rotation.x = Math.PI / 2; coil.position.set(0.15, 0.38, 0); cart.add(coil);
  }

  /* ---------- 驗證品管區：地毯、實機測試牆、建置狀態燈、建置看板 ---------- */
  function quality(r, g) {
    const { x0, x1, cx, cz, outZ, sgn } = r, ry = sgn > 0 ? 0 : Math.PI, wallZ = outZ - sgn * 0.9;
    const w = r.w - 0.3, d = r.d - 0.3;
    const ct = canvasTex(512, 512, (x, W, H) => { const n = 4, s = W / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = (i + j) % 2 ? '#5a5466' : '#554f61'; x.fillRect(i * s, j * s, s, s); x.strokeStyle = 'rgba(255,255,255,.05)'; x.lineWidth = 2; for (let k = 4; k < s; k += 7) { x.beginPath(); if ((i + j) % 2) { x.moveTo(i * s + k, j * s); x.lineTo(i * s + k, j * s + s); } else { x.moveTo(i * s, j * s + k); x.lineTo(i * s + s, j * s + k); } x.stroke(); } x.strokeStyle = 'rgba(0,0,0,.25)'; x.strokeRect(i * s + 0.5, j * s + 0.5, s - 1, s - 1); } for (let i = 0; i < 14000; i++) { x.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '0,0,0'},${Math.random() * 0.08})`; x.fillRect(Math.random() * W, Math.random() * H, 1.4, 1.4); } });
    ct.wrapS = ct.wrapT = T.RepeatWrapping; ct.repeat.set(w / 2, d / 2);
    const cp = box(g, w, 0.012, d, new T.MeshStandardMaterial({ map: ct, roughness: 1 }), cx, 0.12, cz, false); cp.userData.keep = true;
    // 實機測試牆：4 層 × 8 格，手機與平板直立充電，螢幕亮著跑自動化測試
    const f = -sgn, ryF = f > 0 ? 0 : Math.PI, tx = x0 + 7.5, tz = r.inZ + sgn * 0.55, shelf = std({ color: 0xe9e9e6, roughness: 0.5 }), frame = std({ color: 0x2b2d31, roughness: 0.4, metalness: 0.5 });
    box(g, 3.6, 2.0, 0.06, frame, tx, Y0 + 1.25, tz - f * 0.2);
    for (let k = 0; k < 4; k++) box(g, 3.5, 0.025, 0.34, shelf, tx, Y0 + 0.4 + k * 0.45, tz);
    const dev = [], scr = [];
    for (let k = 0; k < 4; k++) for (let i = 0; i < 8; i++) {
      const tab = (i + k) % 5 === 0, W2 = tab ? 0.22 : 0.08, H2 = tab ? 0.3 : 0.16, x = tx - 1.55 + i * 0.44, y = Y0 + 0.42 + k * 0.45 + H2 / 2 + 0.02;
      dev.push([x, y, tz + f * 0.05, W2, H2]); scr.push([x, y, tz + f * 0.056, W2 * 0.88, H2 * 0.86, (i * 7 + k * 3) % 4]);
    }
    const devIm = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), std({ color: 0x18191b, roughness: 0.3, metalness: 0.4 }), dev.length), m4 = new T.Matrix4(), q = new T.Quaternion().setFromEuler(new T.Euler(-0.12, ryF, 0)), sc = new T.Vector3();
    dev.forEach(([x, y, z, W2, H2], i) => devIm.setMatrixAt(i, m4.compose(new T.Vector3(x, y, z), q, sc.set(W2, H2, 0.012))));
    devIm.userData.keep = true; devIm.castShadow = true; g.add(devIm);
    const appTex = canvasTex(256, 64, (x, W) => { const cols = ['#2f78c8', '#3a9d5d', '#e0a526', '#c8202a']; for (let i = 0; i < 4; i++) { x.fillStyle = '#f4f5f6'; x.fillRect(i * 64, 0, 64, 64); x.fillStyle = cols[i]; x.fillRect(i * 64, 0, 64, 12); x.fillStyle = '#9aa3ad'; for (let j = 0; j < 4; j++) x.fillRect(i * 64 + 8, 20 + j * 10, 40 - (j % 2) * 14, 5); } });
    const scrIm = new T.InstancedMesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: appTex, toneMapped: false }), scr.length);
    const uvOff = new Float32Array(scr.length); scr.forEach(([x, y, z, W2, H2, a], i) => { scrIm.setMatrixAt(i, m4.compose(new T.Vector3(x, y, z), q, sc.set(W2, H2, 1))); uvOff[i] = a; });
    scrIm.geometry.setAttribute('aOff', new T.InstancedBufferAttribute(uvOff, 1));
    scrIm.material.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aOff;').replace('#include <uv_vertex>', '#include <uv_vertex>\n#ifdef USE_MAP\nvMapUv.x = (vMapUv.x + aOff) / 4.0;\n#endif'); };
    scrIm.userData.keep = true; scrIm.frustumCulled = false; g.add(scrIm);
    const hub = std({ color: 0x2b2d31, roughness: 0.5 }), cable = std({ color: 0xf0f0ee, roughness: 0.6 });
    for (let k = 0; k < 4; k++) { box(g, 3.2, 0.04, 0.05, hub, tx, Y0 + 0.43 + k * 0.45, tz - f * 0.14, false); box(g, 3.2, 0.012, 0.012, cable, tx, Y0 + 0.45 + k * 0.45, tz - f * 0.08, false); }
    const tag = canvasTex(768, 96, (x, W, H) => { x.fillStyle = '#2b2d31'; x.fillRect(0, 0, W, H); x.fillStyle = '#fff'; font(x, 44); x.fillText('實機測試牆　32 台', 24, 64); font(x, 26, 600); x.fillStyle = '#c7cbd0'; x.fillText('長時間接電：每週檢查電池鼓脹', 420, 62); });
    plane(g, 3.2, 0.4, std({ map: tag, roughness: 0.5 }), tx, Y0 + 2.42, tz + f * 0.14, ryF);
    // 建置狀態燈（三色塔燈）＋建置看板
    const lx = x0 + 5.6, lz = r.inZ + sgn * 0.2;
    cyl(g, 0.02, 0.02, 1.6, frame, lx, Y0 + 0.8, lz, 8); box(g, 0.3, 0.03, 0.3, frame, lx, Y0 + 0.015, lz);
    const lamp = { r: std({ color: 0x5a1a1c, roughness: 0.3 }), y: std({ color: 0x5a4a12, roughness: 0.3 }), g: std({ color: 0x184d2c, roughness: 0.3 }) };
    const lampOn = { r: new T.MeshStandardMaterial({ color: 0xff4a4a, emissive: 0xff2a2a, emissiveIntensity: 2.2 }), y: new T.MeshStandardMaterial({ color: 0xffc94a, emissive: 0xffb020, emissiveIntensity: 2.2 }), g: new T.MeshStandardMaterial({ color: 0x4aff8a, emissive: 0x20e060, emissiveIntensity: 2.2 }) };
    const seg = {}; ['g', 'y', 'r'].forEach((k, i) => { seg[k] = cyl(g, 0.065, 0.065, 0.12, lamp[k], lx, Y0 + 1.66 + i * 0.125, lz, 18); seg[k].userData.keep = true; });
    cyl(g, 0.07, 0.07, 0.03, frame, lx, Y0 + 2.04, lz, 18);
    DYN.lamp = { seg, lamp, lampOn };
    const ci = canvasTex(640, 360, null); DYN.ci = ci;
    const bx = x0 + 3.4, bz = r.inZ + sgn * 0.45; [-0.6, 0.6].forEach(o => box(g, 0.05, 1.5, 0.05, frame, bx + o, Y0 + 0.75, bz)); box(g, 1.4, 0.04, 0.45, frame, bx, Y0 + 0.02, bz); box(g, 1.7, 0.98, 0.05, std({ color: 0x111214, roughness: 0.3 }), bx, 1.9, bz);
    plane(g, 1.62, 0.91, new T.MeshStandardMaterial({ map: ci, emissive: 0xffffff, emissiveMap: ci, emissiveIntensity: 0.7 }), bx, 1.9, bz + f * 0.027, ryF).userData.keep = true;
  }

  /* ---------- 模擬：建置結果、機房溫溼度 ---------- */
  const PIPES = ['studio-core', 'office3d', 'realism', 'roles', 'verify', 'tools'];
  function buildState(ms) {   // 每 20 分鐘一批建置；上班時間偶爾有測試失敗，修好前看板保持紅
    const slot = Math.floor(ms / 1200e3), z = new Date(ms), h = z.getUTCHours() + z.getUTCMinutes() / 60, wd = z.getUTCDay(), work = wd > 0 && wd < 6 && h >= 9 && h < 19;
    const res = PIPES.map((p, i) => { const f = work && hash(p + slot) < 0.07; return { p, ok: !f, ms: 40 + Math.floor(hash(p + 'd' + slot) * 200), cov: 78 + Math.floor(hash(p + 'c' + Math.floor(slot / 18)) * 14) }; });
    const running = work && (ms / 1000 % 1200) < 240;   // 每批開頭 4 分鐘在跑
    return { res, running, fail: res.some(x => !x.ok), slot };
  }
  function drawCI(st, ms) {
    const x = DYN.ci.userData.c.getContext('2d'), W = 640, H = 360, z = new Date(ms);
    x.fillStyle = '#0f1115'; x.fillRect(0, 0, W, H);
    x.fillStyle = st.fail ? '#c8202a' : st.running ? '#d79b13' : '#1f8f5a'; x.fillRect(0, 0, W, 58);
    x.fillStyle = '#fff'; font(x, 30); x.fillText(st.fail ? '建置失敗：先停合併，找人修' : st.running ? '建置中…' : '全部通過', 20, 40);
    st.res.forEach((r, i) => { const y = 92 + i * 42; x.fillStyle = r.ok ? '#3ad67a' : '#ff5a5a'; x.beginPath(); x.arc(32, y - 7, 9, 0, 6.28); x.fill();
      x.fillStyle = '#e8eaed'; font(x, 22, 700); x.fillText(r.p, 54, y); x.fillStyle = '#9aa3ad'; font(x, 18, 500); x.fillText(r.ok ? `通過　${r.ms}s` : '失敗　看日誌', 280, y);
      x.fillStyle = '#2a2e35'; x.fillRect(440, y - 16, 170, 12); x.fillStyle = r.cov >= 85 ? '#3ad67a' : '#d79b13'; x.fillRect(440, y - 16, 170 * r.cov / 100, 12); x.fillStyle = '#9aa3ad'; font(x, 14, 500); x.fillText(`覆蓋率 ${r.cov}%`, 520, y + 10); });
    DYN.ci.needsUpdate = true;
  }
  function drawEnv(ms) {
    const z = new Date(ms), h = z.getUTCHours() + z.getUTCMinutes() / 60, load = 0.5 + 0.5 * Math.max(0, Math.sin((h - 8) / 12 * Math.PI));
    const tIn = 21.6 + load * 1.6 + (hash('t' + Math.floor(ms / 600e3)) - 0.5) * 0.4, tOut = tIn + 9 + load * 4, rh = 45 + (hash('h' + Math.floor(ms / 600e3)) - 0.5) * 6;
    const x = DYN.env.userData.c.getContext('2d'), W = 320, H = 200;
    x.fillStyle = '#101215'; x.fillRect(0, 0, W, H); x.fillStyle = '#9aa3ad'; font(x, 18, 600); x.fillText('機房環境監控', 14, 28);
    x.fillStyle = '#3ad67a'; font(x, 44); x.fillText(`${tIn.toFixed(1)}°C`, 14, 86); x.fillStyle = '#9aa3ad'; font(x, 16, 500); x.fillText('冷通道進風（建議 18–27）', 14, 108);
    x.fillStyle = '#ffb340'; font(x, 30); x.fillText(`${tOut.toFixed(1)}°C`, 14, 150); x.fillStyle = '#9aa3ad'; font(x, 16, 500); x.fillText('熱通道排風', 150, 146);
    x.fillStyle = '#7cc0ff'; font(x, 26); x.fillText(`${rh.toFixed(0)}%RH`, 14, 186); x.fillStyle = '#9aa3ad'; font(x, 16, 500); x.fillText(`負載 ${Math.round(load * 100)}%`, 150, 184);
    DYN.env.needsUpdate = true;
    const p = DYN.crac.userData.c.getContext('2d'); p.fillStyle = '#0d1f14'; p.fillRect(0, 0, 128, 96); p.fillStyle = '#5dff9a'; font(p, 30); p.fillText(`${(tIn - 0.4).toFixed(1)}`, 10, 44); font(p, 14, 600); p.fillText(`送風 ${Math.round(55 + load * 35)}%`, 10, 76); DYN.crac.needsUpdate = true;
  }

  R.zone({
    id: 'dev-floor',
    room(r, g, fl, fi, h) { if (fl.tag !== '4F') return; T = h.T; if (r.id === 'rnd') rnd(r, g); else if (r.id === 'quality') quality(r, g); },
    tick(t, dt) {
      if (!DYN.ci || !DYN.env) return;
      const ms = tpMs(), st = buildState(ms), key = st.slot + (st.running ? 'r' : '') + Math.floor(ms / 600e3);
      if (key === DYN.key) return; DYN.key = key;
      drawCI(st, ms); drawEnv(ms);
      const L = DYN.lamp, on = st.fail ? 'r' : st.running ? 'y' : 'g';
      ['r', 'y', 'g'].forEach(k => { L.seg[k].material = k === on ? L.lampOn[k] : L.lamp[k]; });
    },
  });
  R.dev = { buildState };   // 測試用
})();
