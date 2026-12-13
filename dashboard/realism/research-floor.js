/* 每日寫實升級：3F 研究層（投資研究圖書館、金融辦公室）
 *
 * 參考的真實做法（2026-11-25 查：大學／企業研究圖書館與證券研究部門的常見配置）：
 *  - 書庫：雙面鋼製書架（高約 2.1 m、6 層），兩端木質端板，端板上貼「排架標示」（類別＋分類號範圍）。
 *    書背朝外、高低厚薄不一，書背下緣貼索書號標籤；年報與財報多用寬背的資料夾。書架之間走道約 0.9–1.2 m，走道上方有線形燈。
 *  - 閱覽區：長桌＋綠色燈罩的閱讀檯燈（桌面照度約 500 lx），旁邊是期刊斜架與報紙夾架、資料庫查詢電腦、還書推車、踏凳。
 *  - 研究部門：地毯方塊（吸音）、牆面拼接螢幕看行情與新聞、跑馬燈、多時區時鐘（台北、東京、香港、倫敦、紐約）；
 *    合規角落：機密文件碎紙機、上鎖文件櫃、「研究不構成投資建議、禁止內線交易」公告。
 * 螢幕上的行情全部是依日期時間算出來的模擬值，畫面上標「模擬」，不是真實報價、也不給買賣建議。
 */
(function () {
  'use strict';
  if (!window.OFFICE_REALISM) return;
  const R = window.OFFICE_REALISM;
  let T = null, H = null;
  const Y0 = 0.125, PI = Math.PI;
  const O = () => window.__office;
  const nowMs = () => { const o = O(); return o && o.WCLK ? o.WCLK.ms : Date.now(); };
  const tpMs = () => nowMs() + 8 * 3600e3;
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; if (draw) draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData = { c }; return t; };
  const font = (x, px, wt = 800) => { x.font = `${wt} ${px}px "Noto Sans TC",sans-serif`; };
  const MATS = new Map();
  const std = o => { const plain = !o.map && !o.transparent && !o.emissiveMap; const k = plain ? JSON.stringify(o) : null;
    if (k && MATS.has(k)) return MATS.get(k); const m = new T.MeshStandardMaterial(Object.assign({ roughness: 0.6, metalness: 0 }, o)); if (k) MATS.set(k, m); return m; };
  function box(g, w, h, d, m, x, y, z, cast = true) { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; g.add(o); return o; }
  function cyl(g, r1, r2, h, m, x, y, z, seg = 12) { const o = new T.Mesh(new T.CylinderGeometry(r1, r2, h, seg), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; g.add(o); return o; }
  function plane(g, w, h, m, x, y, z, ry = 0) { const o = new T.Mesh(new T.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = false; g.add(o); return o; }
  function carpet(g, r, a, b) {
    const w = r.w - 0.3, d = r.d - 0.3;
    const ct = canvasTex(512, 512, (x, W) => { const n = 4, s = W / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = (i + j) % 2 ? a : b; x.fillRect(i * s, j * s, s, s);
      x.strokeStyle = 'rgba(255,255,255,.05)'; x.lineWidth = 2; for (let k = 4; k < s; k += 7) { x.beginPath(); if ((i + j) % 2) { x.moveTo(i * s + k, j * s); x.lineTo(i * s + k, j * s + s); } else { x.moveTo(i * s, j * s + k); x.lineTo(i * s + s, j * s + k); } x.stroke(); }
      x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = 2; x.strokeRect(i * s + 1, j * s + 1, s - 2, s - 2); } });
    ct.wrapS = ct.wrapT = T.RepeatWrapping; ct.repeat.set(w / 2, d / 2);
    const cp = box(g, w, 0.012, d, new T.MeshStandardMaterial({ map: ct, roughness: 1 }), r.cx, 0.12, r.cz, false); cp.userData.keep = true;
  }
  let M = null;
  function mats() {
    if (M) return M;
    M = {
      steel: std({ color: 0xd9d7d0, metalness: 0.35, roughness: 0.45 }),   // 書架烤漆鋼板（米灰）
      dark: std({ color: 0x2a2c30, metalness: 0.6, roughness: 0.4 }),
      oak: std({ color: 0xb88b5a, roughness: 0.5 }),
      walnut: std({ color: 0x5b3c27, roughness: 0.5 }),
      brass: std({ color: 0xc9a24a, metalness: 0.9, roughness: 0.3 }),
      black: std({ color: 0x141518, roughness: 0.45 }),
      fabric: std({ color: 0x3f4a5c, roughness: 0.9 }),
      paper: std({ color: 0xf4f0e6, roughness: 0.9 }),
      glow: new T.MeshStandardMaterial({ color: 0xf8f4ea, emissive: 0xfff1d6, emissiveIntensity: 1.6, roughness: 0.4 }),
    };
    return M;
  }

  /* ---------- 書：一個 InstancedMesh 放整間圖書館的書，另一個放書背下緣的索書號標籤 ---------- */
  const BIND = [0x22314f, 0x5a1f24, 0x2f4a33, 0xb59b6e, 0xe9e3d3, 0x1c1c1f, 0x6c6f75, 0xb3832e, 0x3d5d7a, 0x7a3b2e, 0x8b7f6a, 0x4b3f5e];
  function bookSet(n) {
    const geo = new T.BoxGeometry(1, 1, 1);
    const im = new T.InstancedMesh(geo, std({ color: 0xffffff, roughness: 0.75 }), n); im.castShadow = false; im.receiveShadow = true; im.frustumCulled = false; im.userData.keep = true;
    const lab = new T.InstancedMesh(geo, std({ color: 0xf7f5ef, roughness: 0.8 }), n); lab.castShadow = false; lab.frustumCulled = false; lab.userData.keep = true;
    return { im, lab, i: 0, n };
  }
  function addBook(S, x, y, z, dx, h, t, col, lean, face) {
    if (S.i >= S.n) return;
    const m = new T.Matrix4(), q = new T.Quaternion().setFromEuler(new T.Euler(lean, 0, 0)), p = new T.Vector3(x, y + h / 2, z);
    if (lean) p.z += Math.sin(lean) * h / 2 * -1;
    m.compose(p, q, new T.Vector3(dx, h, t)); S.im.setMatrixAt(S.i, m); S.im.setColorAt(S.i, new T.Color(col));
    const lm = new T.Matrix4().compose(new T.Vector3(x + face * (dx / 2 + 0.001), y + 0.035, p.z), q, new T.Vector3(0.002, 0.026, t * 0.75)); S.lab.setMatrixAt(S.i, lm);
    S.i++;
  }
  /* 雙面書架：長邊沿 z，兩面各 6 層 */
  function range(g, S, x, z0, z1, kind, seed, sign) {
    const m = mats(), L = z1 - z0, zc = (z0 + z1) / 2, Ht = 2.1, D = 0.6;
    box(g, D, 0.1, L, m.dark, x, Y0 + 0.05, zc); box(g, D + 0.04, 0.03, L + 0.04, m.steel, x, Y0 + Ht, zc); box(g, 0.02, Ht - 0.1, L, m.steel, x, Y0 + 0.05 + Ht / 2, zc, false);
    [z0, z1].forEach(ez => box(g, D + 0.06, Ht + 0.02, 0.04, m.oak, x, Y0 + Ht / 2, ez + (ez === z0 ? -0.02 : 0.02)));
    const nS = Math.max(2, Math.round(L / 1.0)); for (let k = 1; k < nS; k++) box(g, D, Ht - 0.1, 0.02, m.steel, x, Y0 + 0.05 + Ht / 2, z0 + k * L / nS, false);   // 每 1 m 一個隔板
    for (let lv = 0; lv < 6; lv++) {
      const sy = Y0 + 0.12 + lv * 0.33; box(g, D, 0.02, L, m.steel, x, sy, zc, false);
      [-1, 1].forEach(face => {
        let zz = z0 + 0.03, k = 0; const r0 = hash(seed + lv + face);
        while (zz < z1 - 0.05) {
          const u = hash(seed + '|' + lv + '|' + face + '|' + k++);
          if (u < 0.035) { zz += 0.06 + u * 3; continue; }   // 借出去的空位
          let t, h, dx, col;
          if (kind === 'binder') { t = 0.055 + (u * 7 % 1) * 0.02; h = 0.29; dx = 0.25; col = (u * 13 % 1) < 0.7 ? 0xf1efe8 : 0x2b4a7a; }
          else if (kind === 'journal') { t = 0.012 + (u * 5 % 1) * 0.012; h = 0.27 + (u * 3 % 1) * 0.02; dx = 0.21; col = BIND[Math.floor(r0 * 4 + (u * 11 % 1) * 2) % BIND.length]; }
          else { t = 0.018 + (u * 7 % 1) * 0.04; h = 0.19 + (u * 3 % 1) * 0.1; dx = 0.14 + (u * 17 % 1) * 0.1; col = BIND[Math.floor((u * 29 % 1) * BIND.length)]; }
          if (zz + t > z1 - 0.04) break;
          const lean = (k % 37 === 0 && u > 0.5) ? 0.22 : 0;
          addBook(S, x + face * (D / 2 - 0.02 - dx / 2), sy + 0.01, zz + t / 2, dx, h, t, col, lean, face);
          zz += t + 0.002 + (lean ? 0.06 : 0);
        }
      });
    }
    return { x, z1 };
  }
  function rangeSign(g, x, z, ry, title, nums) {
    const t = canvasTex(256, 160, (c, w, h) => { c.fillStyle = '#23324a'; c.fillRect(0, 0, w, h); c.fillStyle = '#f4ecdc'; font(c, 34); c.textAlign = 'center'; c.fillText(title, w / 2, 62); font(c, 26, 600); c.fillStyle = '#c9d1db'; c.fillText(nums, w / 2, 112); c.fillStyle = '#e8c36a'; c.fillRect(30, 130, w - 60, 4); });
    plane(g, 0.42, 0.26, std({ map: t, roughness: 0.5 }), x, 1.75, z, ry);
  }

  /* 綠色燈罩閱讀燈（銅座） */
  const LAMPS = [];
  function bankerLamp(g, x, y, z, ry) {
    const m = mats(), l = new T.Group(); l.position.set(x, y, z); l.rotation.y = ry; g.add(l);
    cyl(l, 0.07, 0.08, 0.025, m.brass, 0, 0.012, 0, 16); cyl(l, 0.008, 0.008, 0.3, m.brass, 0, 0.17, 0.04, 8);
    const shade = new T.Mesh(new T.CylinderGeometry(0.05, 0.06, 0.26, 16, 1, true, 0, PI), new T.MeshPhysicalMaterial({ color: 0x1f6b3a, roughness: 0.15, clearcoat: 1, side: T.DoubleSide, emissive: 0x0e3a1d, emissiveIntensity: 0.3 }));
    shade.rotation.set(0, 0, PI / 2); shade.rotation.order = 'ZYX'; shade.position.set(0, 0.32, 0.04); l.add(shade);
    const bulb = new T.Mesh(new T.BoxGeometry(0.22, 0.02, 0.06), new T.MeshStandardMaterial({ color: 0xfff5dc, emissive: 0xffe7b0, emissiveIntensity: 1.4 })); bulb.position.set(0, 0.3, 0.02); bulb.userData.keep = true; l.add(bulb);
    const pool = new T.Mesh(new T.CircleGeometry(0.26, 24), new T.MeshBasicMaterial({ color: 0xffe2a8, transparent: true, opacity: 0.1, blending: T.AdditiveBlending, depthWrite: false }));
    pool.rotation.x = -PI / 2; pool.position.set(0, 0.004, 0.08); pool.userData.keep = true; pool.userData.outline = true; l.add(pool);
    LAMPS.push({ bulb, pool, shade }); return l;
  }
  function chair(g, x, z, ry) {
    const m = mats(), c = new T.Group(); c.position.set(x, Y0, z); c.rotation.y = ry; g.add(c);
    box(c, 0.46, 0.05, 0.44, m.fabric, 0, 0.46, 0.02); box(c, 0.46, 0.04, 0.46, m.oak, 0, 0.42, 0.02, false);
    box(c, 0.46, 0.44, 0.04, m.oak, 0, 0.72, -0.21); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, k]) => box(c, 0.04, 0.42, 0.04, m.oak, a * 0.2, 0.21, k * 0.19, false));
  }

  /* ---------- 投資研究圖書館（整間重蓋） ---------- */
  function buildLibrary(r, g) {
    const m = mats(), { x0, x1, sgn } = r, k = sgn, F = r.outZ - k * 0.1;   // 後排：外牆在 F
    carpet(g, r, '#4b5560', '#46505b');
    const S = bookSet(7000); g.add(S.im); g.add(S.lab);
    const zA = F + k * 0.25, zB = F + k * 4.3, z0 = Math.min(zA, zB), z1 = Math.max(zA, zB), zEnd = k > 0 ? z1 : z0;
    const cats = [['總體經濟', '550–559', 'book'], ['產業研究', '480–489', 'book'], ['公司財報・年報', '依股票代號', 'binder'], ['期刊合訂本', '2015–2026', 'journal'], ['投資理論', '563', 'book']];
    cats.forEach(([title, nums, kind], i) => {
      const x = x0 + 1.25 + i * 1.75;
      range(g, S, x, z0, z1, kind, 'R' + i, k);
      rangeSign(g, x, zEnd + k * 0.045, k > 0 ? 0 : PI, title, nums);
      if (i < cats.length - 1) { const ax = x + 0.875; box(g, 0.09, 0.03, z1 - z0 - 0.4, m.dark, ax, 3.0, (z0 + z1) / 2, false); const lt = plane(g, 0.06, z1 - z0 - 0.5, m.glow, ax, 2.983, (z0 + z1) / 2); lt.rotation.x = PI / 2; [-1, 1].forEach(s => cyl(g, 0.004, 0.004, 0.4, m.dark, ax, 3.22, (z0 + z1) / 2 + s * (z1 - z0) * 0.35, 4).castShadow = false); }   // 走道線形燈
    });
    S.im.count = S.i; S.lab.count = S.i; S.im.instanceMatrix.needsUpdate = true; if (S.im.instanceColor) S.im.instanceColor.needsUpdate = true; S.lab.instanceMatrix.needsUpdate = true;
    // 還書推車（兩層斜板）＋踏凳
    const cx2 = x0 + 2.1, cz2 = zEnd + k * 1.1, cart = new T.Group(); cart.position.set(cx2, Y0, cz2); cart.rotation.y = 0.3; g.add(cart);
    box(cart, 0.9, 0.03, 0.4, m.walnut, 0, 0.35, 0); box(cart, 0.9, 0.03, 0.4, m.walnut, 0, 0.78, 0); [-1, 1].forEach(s => box(cart, 0.03, 0.82, 0.4, m.walnut, s * 0.45, 0.43, 0, false)); [-1, 1].forEach(a => [-1, 1].forEach(b => cyl(cart, 0.03, 0.03, 0.03, m.black, a * 0.4, 0.03, b * 0.15, 10)));
    for (let q = 0; q < 12; q++) { const u = hash('cart' + q), b = box(cart, 0.035, 0.2 + u * 0.06, 0.16, std({ color: BIND[q % BIND.length], roughness: 0.75 }), -0.38 + q * 0.065, 0.48 + (q > 5 ? 0.43 : 0) + 0.03 * u, 0, false); b.rotation.z = 0.12; }
    const st = cyl(g, 0.2, 0.23, 0.38, std({ color: 0x8a8f96, roughness: 0.5 }), x0 + 1.25 + 1.75 * 2 + 0.875, Y0 + 0.19, (z0 + z1) / 2 + 0.6, 20);   // 圓形踏凳（kick step）
    st.castShadow = true;
    // 閱覽長桌＋綠罩檯燈＋椅子
    const tx = x1 - 2.9, tz = F + k * 3.2, TL = 3.4;   // 館員座位（spot）在桌子西邊
    box(g, TL, 0.05, 1.0, m.oak, tx, Y0 + 0.74, tz); [-1, 1].forEach(s => { box(g, 0.08, 0.7, 0.8, m.walnut, tx + s * (TL / 2 - 0.25), Y0 + 0.37, tz); }); box(g, TL - 0.6, 0.12, 0.03, m.walnut, tx, Y0 + 0.62, tz, false);
    for (let i = 0; i < 3; i++) { const lx = tx - TL / 3 + i * TL / 3; bankerLamp(g, lx, Y0 + 0.765, tz, 0); bankerLamp(g, lx, Y0 + 0.765, tz, PI); [-1, 1].forEach(s => chair(g, lx, tz + s * 0.85, s > 0 ? PI : 0)); }
    for (let i = 0; i < 3; i++) { const u = hash('open' + i); const ob = box(g, 0.32, 0.02, 0.22, m.paper, tx - 1.1 + i * 1.2 + u * 0.2, Y0 + 0.775, tz + (i % 2 ? 0.25 : -0.25), false); ob.rotation.y = u - 0.5; }
    // 期刊斜架（貼外牆）＋報紙夾架
    const px = x1 - 3.2, pz = F + k * 0.25; box(g, 2.4, 1.6, 0.36, m.walnut, px, Y0 + 0.8, pz);
    for (let t2 = 0; t2 < 3; t2++) for (let q = 0; q < 6; q++) { const mg = plane(g, 0.3, 0.4, std({ color: [0xe9d9b4, 0x2f6b9a, 0xb8322a, 0xf1efe8, 0x1f3b2c, 0xe0b04a][(q + t2) % 6], roughness: 0.55 }), px - 0.95 + q * 0.38, Y0 + 0.4 + t2 * 0.5, pz + k * 0.2, k > 0 ? 0 : PI); mg.rotation.x = -k * 0.25; }
    const nx = x1 - 0.9, nz = F + k * 1.2, nr = new T.Group(); nr.position.set(nx, Y0, nz); nr.rotation.y = -PI / 2; g.add(nr);
    [-1, 1].forEach(s => box(nr, 0.04, 1.5, 0.5, m.walnut, s * 0.45, 0.75, 0)); const newsT = canvasTex(128, 256, (c, w, h) => { c.fillStyle = '#efece4'; c.fillRect(0, 0, w, h); c.fillStyle = '#222'; font(c, 18); c.fillText('經濟日報', 10, 26); c.fillStyle = '#888'; for (let j = 0; j < 22; j++) c.fillRect(10 + (j % 2) * 58, 40 + Math.floor(j / 2) * 19, 50, 6); });
    for (let q = 0; q < 4; q++) { const rod = cyl(nr, 0.012, 0.012, 0.9, m.walnut, 0, 1.4 - q * 0.0, -0.18 + q * 0.12, 8); rod.rotation.z = PI / 2; const np = plane(nr, 0.6, 0.5, std({ map: newsT, roughness: 0.9, side: T.DoubleSide }), 0, 1.13, -0.18 + q * 0.12, 0); np.material.side = T.DoubleSide; }
    // 資料庫查詢電腦（靠東牆）
    const qx = x1 - 0.55, qz = F + k * 5.2; box(g, 0.7, 0.04, 1.3, m.oak, qx, Y0 + 0.74, qz); box(g, 0.6, 0.7, 0.04, m.dark, qx, Y0 + 0.37, qz - 0.6, false); box(g, 0.6, 0.7, 0.04, m.dark, qx, Y0 + 0.37, qz + 0.6, false);
    const qs = canvasTex(256, 160, (c, w, h) => { c.fillStyle = '#0f1a2a'; c.fillRect(0, 0, w, h); c.fillStyle = '#2f78c8'; c.fillRect(0, 0, w, 22); c.fillStyle = '#fff'; font(c, 14); c.fillText('館藏查詢・資料庫', 8, 16); c.fillStyle = '#e8eaed'; c.fillRect(12, 34, w - 24, 18); c.fillStyle = '#9aa3ad'; for (let j = 0; j < 6; j++) c.fillRect(12, 64 + j * 14, 100 + (j * 37 % 100), 6); });
    [-0.28, 0.28].forEach(o => { box(g, 0.03, 0.34, 0.55, m.black, qx + 0.05, Y0 + 1.06, qz + o, false); const sc = plane(g, 0.5, 0.3, new T.MeshStandardMaterial({ map: qs, emissive: 0xffffff, emissiveMap: qs, emissiveIntensity: 0.7 }), qx + 0.03, Y0 + 1.06, qz + o, -PI / 2); sc.userData.keep = true; });
    chair(g, qx - 0.75, qz, PI / 2);
    // 門口：開放時間＋安靜
    const sg = canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#1d1b22'; c.fillRect(0, 0, w, h); c.fillStyle = '#f4ecdc'; font(c, 26); c.fillText('研究圖書館', 14, 38); font(c, 20, 600); c.fillStyle = '#c9d1db'; c.fillText('開放 08:00–21:00', 14, 74); c.fillText('請保持安靜・手機靜音', 14, 106); });
    plane(g, 0.9, 0.45, std({ map: sg, roughness: 0.5 }), r.cx + 2.2, 1.55, r.z1 + 0.13, 0).userData.keep = true;
    H.makePlant(g, x1 - 0.6, F + k * 0.4, 1.0);
    return true;
  }

  /* ---------- 金融辦公室：地毯、行情牆、跑馬燈、世界時鐘、合規角 ---------- */
  const FIN = { walls: [], tick: null, clock: null, key: '' };
  const ZONES = [['台北', 'Asia/Taipei'], ['東京', 'Asia/Tokyo'], ['香港', 'Asia/Hong_Kong'], ['倫敦', 'Europe/London'], ['紐約', 'America/New_York']];
  function hm(ms, tz) { try { return new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(ms)); } catch (e) { return '--:--'; } }
  function series(day, n, base, vol, seed) { const out = [base]; for (let i = 1; i < n; i++) out.push(out[i - 1] * (1 + (hash(day + seed + i) - 0.5) * vol)); return out; }
  function marketState(ms) {
    const z = new Date(ms + 8 * 3600e3), wd = z.getUTCDay(), h = z.getUTCHours() + z.getUTCMinutes() / 60, day = z.toISOString().slice(0, 10);
    const open = wd > 0 && wd < 6 && h >= 9 && h < 13.5, pre = wd > 0 && wd < 6 && h < 9;
    const prog = open ? (h - 9) / 4.5 : pre ? 0 : 1;
    return { day, open, pre, prog, wd, h };
  }
  function drawPanel(P, st) {
    const x = P.t.userData.c.getContext('2d'), W = 512, Hh = 288;
    x.fillStyle = '#0b0f17'; x.fillRect(0, 0, W, Hh);
    const tag = () => { x.fillStyle = '#e0a03a'; font(x, 14, 700); x.textAlign = 'right'; x.fillText('模擬資料・僅供研究', W - 10, Hh - 10); x.textAlign = 'left'; };
    const N = 55, n = Math.max(2, Math.round(st.prog * (N - 1)) + 1);
    if (P.kind === 'index') {
      const s = series(st.day, N, 100, 0.006, 'idx'), v = s.slice(0, n), lo = Math.min(...s) * 0.998, hi = Math.max(...s) * 1.002, chg = (v[n - 1] / s[0] - 1) * 100, up = chg >= 0;
      x.fillStyle = '#e8eaed'; font(x, 24); x.fillText('大盤指數（模擬）', 14, 34); x.fillStyle = up ? '#ff5a5a' : '#3ad67a'; font(x, 30); x.fillText(`${up ? '▲' : '▼'} ${Math.abs(chg).toFixed(2)}%`, 300, 36);   // 台灣慣例：紅漲綠跌
      x.strokeStyle = '#2a3140'; x.lineWidth = 1; for (let j = 0; j < 4; j++) { x.beginPath(); x.moveTo(14, 70 + j * 50); x.lineTo(W - 14, 70 + j * 50); x.stroke(); }
      x.strokeStyle = up ? '#ff5a5a' : '#3ad67a'; x.lineWidth = 3; x.beginPath(); v.forEach((p, i) => { const px = 14 + i * (W - 28) / (N - 1), py = 230 - (p - lo) / (hi - lo) * 160; i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.stroke();
      for (let i = 0; i < n; i++) { const hgt = 6 + hash(st.day + 'vol' + i) * 24; x.fillStyle = 'rgba(120,140,170,.5)'; x.fillRect(14 + i * (W - 28) / (N - 1) - 2, 262 - hgt, 4, hgt); }
      x.fillStyle = '#9aa3ad'; font(x, 15, 600); x.fillText(st.open ? '交易中 09:00–13:30' : st.pre ? '尚未開盤' : '已收盤', 14, Hh - 10);
    } else if (P.kind === 'heat') {
      x.fillStyle = '#e8eaed'; font(x, 22); x.fillText('類股漲跌（模擬）', 14, 30);
      const sec = ['半導體', '電子零組件', '金融', '航運', '鋼鐵', '生技', '食品', '營建', '觀光', '電機', '塑化', '紡織'];
      sec.forEach((s, i) => { const v = (hash(st.day + s) - 0.5) * 6 * Math.max(0.15, st.prog), c = i % 4, rr = Math.floor(i / 4), cw = (W - 28) / 4, ch = 70;
        const a = Math.min(1, Math.abs(v) / 3); x.fillStyle = v >= 0 ? `rgba(220,60,60,${0.25 + a * 0.7})` : `rgba(40,170,90,${0.25 + a * 0.7})`; x.fillRect(14 + c * cw + 2, 44 + rr * ch + 2, cw - 4, ch - 4);
        x.fillStyle = '#fff'; font(x, 18, 700); x.fillText(s, 22 + c * cw, 72 + rr * ch); font(x, 16, 600); x.fillText(`${v >= 0 ? '+' : ''}${v.toFixed(2)}%`, 22 + c * cw, 96 + rr * ch); });
    } else if (P.kind === 'news') {
      x.fillStyle = '#e8eaed'; font(x, 22); x.fillText('研究行事曆', 14, 30);
      const items = ['09:00 開盤', '10:30 產業週報截稿', '13:30 收盤', '14:00 晨會紀錄歸檔', '15:00 法說會摘要', '16:00 估值模型更新', '17:30 隔日關注清單'];
      items.forEach((s, i) => { const t2 = parseFloat(s.slice(0, 2)) + parseFloat(s.slice(3, 5)) / 60, done = st.h >= t2 && st.wd > 0 && st.wd < 6; x.fillStyle = done ? '#6b6f78' : '#e8e2d4'; font(x, 19, 600); x.fillText((done ? '✓ ' : '・ ') + s, 18, 64 + i * 31); });
    } else {
      x.fillStyle = '#e8eaed'; font(x, 22); x.fillText('匯率與利率（模擬）', 14, 30);
      [['美元／台幣', 32.1, 0.004], ['日圓／台幣', 0.212, 0.005], ['歐元／台幣', 34.6, 0.004], ['美國 10 年期公債', 4.2, 0.01], ['台灣 10 年期公債', 1.6, 0.01]].forEach(([nm, b, vv], i) => {
        const s = series(st.day, N, b, vv, nm), v = s[Math.max(0, n - 1)], d = v - s[0]; x.fillStyle = '#c9d1db'; font(x, 19, 600); x.fillText(nm, 18, 70 + i * 42);
        x.fillStyle = '#fff'; font(x, 22, 700); x.fillText(v.toFixed(b < 1 ? 4 : b < 10 ? 2 : 2) + (nm.includes('公債') ? '%' : ''), 250, 70 + i * 42); x.fillStyle = d >= 0 ? '#ff5a5a' : '#3ad67a'; font(x, 18, 600); x.fillText(`${d >= 0 ? '+' : ''}${d.toFixed(b < 1 ? 4 : 3)}`, 390, 70 + i * 42); });
    }
    tag(); P.t.needsUpdate = true;
  }
  function videoWall(g, cx, z, kinds) {
    const m = mats(), pw = 1.1, ph = 0.62, wall = new T.Group(); wall.position.set(cx, 0, z); g.add(wall);
    box(wall, pw * 3 + 0.12, 0.1, 0.35, m.dark, 0, Y0 + 0.05, 0.1); [-1, 1].forEach(s => box(wall, 0.06, 2.0, 0.08, m.dark, s * (pw * 1.5 + 0.03), Y0 + 1.0, -0.02));   // 落地支架
    box(wall, pw * 3 + 0.06, ph * 2 + 0.06, 0.06, m.black, 0, Y0 + 1.0 + ph, -0.02);
    kinds.forEach((kind, i) => { const c = i % 3, rr = Math.floor(i / 3), t = canvasTex(512, 288, null);
      const p = plane(wall, pw - 0.012, ph - 0.012, new T.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.85, roughness: 0.25 }), (c - 1) * pw, Y0 + 1.0 + ph * 1.5 - rr * ph, 0.012); p.userData.keep = true; FIN.walls.push({ t, kind }); });
    return wall;
  }

  /* ---------- 研究部門的家具：工作站、網椅、晨會室、資料終端、印表機、報告櫃 ---------- */
  let SCR = null;
  function screenMat() {
    if (SCR) return SCR;
    const t = canvasTex(256, 160, (x, w, h) => { x.fillStyle = '#0d1118'; x.fillRect(0, 0, w, h); x.strokeStyle = '#2a3140'; for (let j = 0; j < 4; j++) { x.beginPath(); x.moveTo(8, 30 + j * 30); x.lineTo(w - 8, 30 + j * 30); x.stroke(); }
      x.strokeStyle = '#ff5a5a'; x.lineWidth = 2; x.beginPath(); for (let i = 0; i < 60; i++) { const y = 90 - Math.sin(i * 0.21) * 22 - i * 0.5 + (hash('s' + i) - 0.5) * 10; i ? x.lineTo(8 + i * 4, y) : x.moveTo(8, y); } x.stroke();
      for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(120,140,170,.5)'; const hh = 4 + hash('v' + i) * 14; x.fillRect(8 + i * 6, 150 - hh, 3, hh); } x.fillStyle = '#e0a03a'; x.fillRect(8, 6, 60, 8); x.fillStyle = '#c9d1db'; x.fillRect(180, 6, 66, 8); });
    const t2 = canvasTex(256, 160, (x, w, h) => { x.fillStyle = '#f4f5f7'; x.fillRect(0, 0, w, h); x.fillStyle = '#1f4f9a'; x.fillRect(0, 0, w, 14); x.fillStyle = '#c9ced6'; for (let j = 0; j < 12; j++) for (let c = 0; c < 5; c++) x.fillRect(8 + c * 49, 22 + j * 11, 44, 7); x.fillStyle = '#3ad67a'; x.fillRect(8 + 3 * 49, 22 + 5 * 11, 44, 7); });
    SCR = [new T.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.75, roughness: 0.3 }), new T.MeshStandardMaterial({ map: t2, emissive: 0xffffff, emissiveMap: t2, emissiveIntensity: 0.6, roughness: 0.3 })];
    return SCR;
  }
  function taskChair(g, x, z, ry) {
    const m = mats(), c = new T.Group(); c.position.set(x, Y0, z); c.rotation.y = ry; g.add(c);
    const mesh = std({ color: 0x2b2e33, roughness: 0.85 });
    for (let i = 0; i < 5; i++) { const a = i * 2 * PI / 5, leg = box(c, 0.03, 0.03, 0.3, m.dark, Math.sin(a) * 0.14, 0.06, Math.cos(a) * 0.14, false); leg.rotation.y = a; cyl(c, 0.025, 0.025, 0.04, m.black, Math.sin(a) * 0.28, 0.025, Math.cos(a) * 0.28, 8).castShadow = false; }
    cyl(c, 0.025, 0.025, 0.32, m.dark, 0, 0.24, 0, 8); box(c, 0.48, 0.07, 0.46, mesh, 0, 0.45, 0); const bk = box(c, 0.46, 0.52, 0.04, mesh, 0, 0.8, -0.23); bk.rotation.x = -0.1;
    [-1, 1].forEach(s => box(c, 0.04, 0.03, 0.26, m.dark, s * 0.26, 0.64, -0.02, false));
  }
  /* 研究員工作站：桌板＋螢幕臂雙螢幕＋鍵盤＋電話＋網椅；坐在 local +z 面向 -z */
  function workstation(g, x, z, ry, k) {
    const m = mats(), d = new T.Group(); d.position.set(x, Y0, z); d.rotation.y = ry; g.add(d); const S = screenMat();
    box(d, 1.6, 0.03, 0.75, m.oak, 0, 0.73, 0); [-1, 1].forEach(s => box(d, 0.05, 0.71, 0.65, m.dark, s * 0.75, 0.36, 0, false)); box(d, 1.5, 0.35, 0.02, std({ color: 0x5c6670, roughness: 0.9 }), 0, 0.98, -0.37);   // 隔屏布板
    cyl(d, 0.015, 0.015, 0.35, m.dark, 0, 0.92, -0.25, 8); box(d, 0.6, 0.03, 0.03, m.dark, 0, 1.08, -0.22, false);
    [-0.29, 0.29].forEach((o, i) => { const mon = new T.Group(); mon.position.set(o, 1.12, -0.2); mon.rotation.y = -o * 0.5; d.add(mon); box(mon, 0.56, 0.34, 0.025, m.black, 0, 0, 0, false); plane(mon, 0.53, 0.31, S[(i + k) % 2], 0, 0, 0.0135); });
    box(d, 0.44, 0.015, 0.14, m.black, 0, 0.75, 0.12, false); box(d, 0.07, 0.012, 0.1, m.black, 0.32, 0.745, 0.13, false);
    box(d, 0.18, 0.05, 0.2, std({ color: 0x2b2e33, roughness: 0.5 }), -0.6, 0.77, 0.0, false);   // 桌上電話
    if (k % 3 === 0) { box(d, 0.21, 0.02, 0.3, m.paper, 0.55, 0.75, 0.1, false); const cup = cyl(d, 0.035, 0.03, 0.09, std({ color: 0xf2f1ec, roughness: 0.4 }), -0.4, 0.79, 0.2, 12); cup.castShadow = false; }
    box(d, 0.42, 0.6, 0.5, std({ color: 0x8a9099, metalness: 0.4, roughness: 0.45 }), 0.5, 0.32, -0.08, false);   // 活動櫃
    taskChair(d, 0, 0.62, PI);
  }
  /* 晨會室：玻璃隔間＋會議桌＋大螢幕（研究部每天 08:00 晨會） */
  function morningRoom(g, xa, xb, za, zb) {
    const m = mats(), cx = (xa + xb) / 2, cz = (za + zb) / 2, w = xb - xa, d = zb - za;
    const glass = new T.MeshPhysicalMaterial({ color: 0xdfeef0, transparent: true, opacity: 0.18, roughness: 0.05, metalness: 0, depthWrite: false }); glass.userData.real = true;
    const frame = std({ color: 0x2a2c30, metalness: 0.6, roughness: 0.4 });
    const wallX = (x, za2, zb2) => { const gl = box(g, 0.02, 2.4, zb2 - za2, glass, x, Y0 + 1.2, (za2 + zb2) / 2, false); gl.userData.keep = true; box(g, 0.05, 0.05, zb2 - za2, frame, x, Y0 + 2.42, (za2 + zb2) / 2, false); box(g, 0.05, 0.05, zb2 - za2, frame, x, Y0 + 0.03, (za2 + zb2) / 2, false); };
    const wallZ = (z, xa2, xb2) => { const gl = box(g, xb2 - xa2, 2.4, 0.02, glass, (xa2 + xb2) / 2, Y0 + 1.2, z, false); gl.userData.keep = true; box(g, xb2 - xa2, 0.05, 0.05, frame, (xa2 + xb2) / 2, Y0 + 2.42, z, false); box(g, xb2 - xa2, 0.05, 0.05, frame, (xa2 + xb2) / 2, Y0 + 0.03, z, false); };
    wallX(xb, za, zb - 1.1);   // 東面留門
    wallZ(za, xa, xb);
    const frost = canvasTex(256, 32, (x, W2, H2) => { x.fillStyle = 'rgba(255,255,255,.75)'; x.fillRect(0, 0, W2, H2); x.fillStyle = 'rgba(40,40,50,.6)'; font(x, 18, 700); x.fillText('晨會室 08:00', 8, 23); });
    plane(g, 1.4, 0.18, std({ map: frost, roughness: 0.5, transparent: true }), xb - 1.2, Y0 + 1.45, za - 0.012, PI).userData.keep = true;
    const tl = w - 1.6; box(g, tl, 0.05, 1.1, m.walnut, cx - 0.2, Y0 + 0.74, cz); [-1, 1].forEach(s => box(g, 0.1, 0.7, 0.7, m.dark, cx - 0.2 + s * (tl / 2 - 0.4), Y0 + 0.36, cz, false));
    const n = Math.max(2, Math.floor(tl / 0.9)); for (let i = 0; i < n; i++) { const x = cx - 0.2 - tl / 2 + 0.45 + i * (tl - 0.9) / Math.max(1, n - 1); taskChair(g, x, cz - 0.85, 0); taskChair(g, x, cz + 0.85, PI); }
    const tvT = canvasTex(512, 288, (x, W2, H2) => { x.fillStyle = '#0b0f17'; x.fillRect(0, 0, W2, H2); x.fillStyle = '#e8eaed'; font(x, 30); x.fillText('今日晨會', 20, 46); font(x, 22, 600); x.fillStyle = '#c9d1db'; ['1. 昨日盤勢回顧（模擬）', '2. 重大訊息與法說會', '3. 產業週報進度', '4. 今日關注與分工'].forEach((s2, i) => x.fillText(s2, 24, 100 + i * 42)); x.fillStyle = '#e0a03a'; font(x, 16, 700); x.fillText('內部研究用・不構成投資建議', 24, H2 - 16); });
    box(g, 0.06, 0.9, 1.6, m.black, xa + 0.06, Y0 + 1.5, cz); plane(g, 1.54, 0.84, new T.MeshStandardMaterial({ map: tvT, emissive: 0xffffff, emissiveMap: tvT, emissiveIntensity: 0.8 }), xa + 0.095, Y0 + 1.5, cz, PI / 2).userData.keep = true;
    taskChair(g, xb - 0.6, cz, -PI / 2);
  }
  function terminalDesk(g, x, z) {
    const m = mats(), S = screenMat(); box(g, 1.9, 0.03, 0.85, m.walnut, x, Y0 + 0.73, z); [-1, 1].forEach(s => box(g, 0.05, 0.71, 0.75, m.dark, x + s * 0.9, Y0 + 0.36, z, false));
    for (let r2 = 0; r2 < 2; r2++) for (let c = 0; c < 2; c++) { const mon = new T.Group(); mon.position.set(x - 0.3 + c * 0.6, Y0 + 1.06 + r2 * 0.36, z - 0.22); mon.rotation.y = (c ? -1 : 1) * 0.15; g.add(mon); box(mon, 0.58, 0.35, 0.025, m.black, 0, 0, 0, false); plane(mon, 0.55, 0.32, S[(r2 + c) % 2], 0, 0, 0.0135); }
    cyl(g, 0.02, 0.02, 0.75, m.dark, x, Y0 + 1.1, z - 0.32, 8); box(g, 0.5, 0.015, 0.16, std({ color: 0x1c1c1f, roughness: 0.6 }), x, Y0 + 0.755, z + 0.1, false); box(g, 0.12, 0.012, 0.16, std({ color: 0xe8b04a, roughness: 0.6 }), x + 0.35, Y0 + 0.755, z + 0.1, false);   // 專用鍵盤（色鍵）
    const tg = canvasTex(256, 48, (c2, w2, h2) => { c2.fillStyle = '#1d1b22'; c2.fillRect(0, 0, w2, h2); c2.fillStyle = '#e8c36a'; font(c2, 24); c2.fillText('資料終端（共用）', 10, 33); }); plane(g, 0.6, 0.11, std({ map: tg, roughness: 0.5 }), x, Y0 + 0.66, z + 0.43);
    taskChair(g, x, z + 0.75, PI);
  }
  function printerStation(g, x, z, ry) {
    const m = mats(), p = new T.Group(); p.position.set(x, Y0, z); p.rotation.y = ry; g.add(p);
    box(p, 0.62, 0.95, 0.66, std({ color: 0xe9e9e6, roughness: 0.5 }), 0, 0.48, 0); box(p, 0.62, 0.18, 0.66, std({ color: 0xd2d3d0, roughness: 0.5 }), 0, 1.04, 0); box(p, 0.3, 0.02, 0.2, m.black, 0.1, 1.0, 0.25, false); box(p, 0.22, 0.003, 0.28, m.paper, -0.1, 0.96, 0.1, false);
    box(p, 0.16, 0.08, 0.02, new T.MeshBasicMaterial({ color: 0x5aa7e8 }), 0.2, 1.08, 0.335, false);
    box(p, 0.4, 0.7, 0.4, std({ color: 0x2f5f8a, roughness: 0.6 }), 0.62, 0.35, 0.05); box(p, 0.3, 0.02, 0.04, m.black, 0.62, 0.71, 0.1, false);   // 機密文件回收箱（上鎖投入口）
  }
  function reportShelf(g, x, z, len, ry) {
    const m = mats(), s = new T.Group(); s.position.set(x, Y0, z); s.rotation.y = ry; g.add(s);
    box(s, len, 1.1, 0.4, m.walnut, 0, 0.55, 0); box(s, len + 0.04, 0.03, 0.44, m.oak, 0, 1.11, 0);
    const cols = [0xf1efe8, 0x2b4a7a, 0xf1efe8, 0x8a2b2b, 0xf1efe8, 0x2f4a33];
    for (let lv = 0; lv < 2; lv++) { let px = -len / 2 + 0.08; let q = 0; while (px < len / 2 - 0.1) { const t = 0.06; box(s, t, 0.3, 0.26, std({ color: cols[q % cols.length], roughness: 0.6 }), px + t / 2, 0.22 + lv * 0.48, 0.05, false); px += t + 0.004; q++; } }
    for (let q = 0; q < 3; q++) box(s, 0.22, 0.02, 0.3, m.paper, -len / 2 + 0.4 + q * 0.5, 1.13 + q * 0.02, 0, false);
  }
  function buildFin(r, g) {
    const m = mats(), { x0, x1, sgn } = r, zW = r.z0 + 0.3;   // 前排：行情牆放走廊側，面向房內（不擋鏡頭）
    carpet(g, r, '#3a4348', '#353e43');
    videoWall(g, -8.2, zW, ['index', 'heat', 'fx', 'news', 'index', 'heat']);
    videoWall(g, 5.6, zW, ['heat', 'index', 'news', 'fx', 'heat', 'index']);
    // 跑馬燈
    const tk = canvasTex(2048, 64, null); tk.wrapS = T.RepeatWrapping; FIN.tick = tk;
    [-8.2, 5.6].forEach(cx => { const p = plane(g, 3.4, 0.16, new T.MeshBasicMaterial({ map: tk }), cx, Y0 + 2.42, zW - 0.01); p.userData.keep = true; box(g, 3.46, 0.2, 0.05, m.black, cx, Y0 + 2.42, zW - 0.045, false); });
    // 世界時鐘（走廊側牆上方，門口右邊）
    const ck = canvasTex(1024, 96, null); FIN.clock = ck; box(g, 3.2, 0.32, 0.05, m.black, 1.4, Y0 + 2.55, zW - 0.04, false);
    plane(g, 3.12, 0.28, new T.MeshBasicMaterial({ map: ck }), 1.4, Y0 + 2.55, zW - 0.01).userData.keep = true;
    // 合規角：碎紙機、上鎖文件櫃、公告（西牆）
    const cx2 = x0 + 0.45, cz2 = r.z0 + 3.4;
    box(g, 0.5, 1.3, 0.9, std({ color: 0x5d636b, metalness: 0.5, roughness: 0.4 }), cx2, Y0 + 0.65, cz2); for (let q = 0; q < 4; q++) box(g, 0.02, 0.02, 0.18, m.brass, cx2 + 0.26, Y0 + 0.25 + q * 0.3, cz2, false);
    const lk = cyl(g, 0.018, 0.018, 0.02, m.brass, cx2 + 0.26, Y0 + 1.2, cz2 + 0.3, 10); lk.rotation.z = PI / 2;
    box(g, 0.4, 0.62, 0.5, m.black, cx2 + 0.05, Y0 + 0.31, cz2 + 0.9); box(g, 0.3, 0.01, 0.03, std({ color: 0x050505 }), cx2 + 0.05, Y0 + 0.625, cz2 + 0.9, false);
    const nt = canvasTex(256, 330, (c, w, h) => { c.fillStyle = '#fbf8f1'; c.fillRect(0, 0, w, h); c.fillStyle = '#b8322a'; c.fillRect(0, 0, w, 48); c.fillStyle = '#fff'; font(c, 26); c.fillText('合規提醒', 14, 34); c.fillStyle = '#222'; font(c, 19, 600);
      ['本室報告僅供內部研究，', '不構成投資建議。', '禁止內線交易，', '未公開資訊不得外傳。', '機密文件用完請碎紙，', '下班請鎖櫃。'].forEach((s, i) => c.fillText(s, 14, 86 + i * 38)); });
    plane(g, 0.5, 0.64, std({ map: nt, roughness: 0.6 }), x0 + 0.21, 1.6, cz2 - 0.85, PI / 2);
    // 走廊側角落放一座地球儀（銅子午圈）
    const gx = x1 - 0.9, gz = r.z0 + 0.95; cyl(g, 0.22, 0.28, 0.7, m.walnut, gx, Y0 + 0.35, gz, 16);
    const globe = new T.Mesh(new T.SphereGeometry(0.32, 28, 20), new T.MeshStandardMaterial({ map: canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#c9d8c4'; c.fillRect(0, 0, w, h); c.fillStyle = '#a88f5f'; for (let i = 0; i < 26; i++) { c.beginPath(); c.ellipse(hash('g' + i) * w, 20 + hash('h' + i) * 90, 8 + hash('s' + i) * 26, 5 + hash('t' + i) * 16, hash('r' + i) * 3, 0, 6.28); c.fill(); } }), roughness: 0.5 }));
    globe.position.set(gx, Y0 + 1.06, gz); globe.rotation.z = 0.41; g.add(globe); const mer = new T.Mesh(new T.TorusGeometry(0.35, 0.012, 6, 32), m.brass); mer.position.copy(globe.position); mer.rotation.y = PI / 2; g.add(mer);
    // 西側：晨會室＋共用資料終端＋兩張研究員工作站（新人／支援座位）
    morningRoom(g, x0 + 0.35, x0 + 5.6, r.z0 + 5.3, r.z1 - 0.35);
    terminalDesk(g, x0 + 7.3, r.z0 + 4.2);
    [0, 1].forEach(i => workstation(g, x0 + 6.9 + i * 1.75, r.z0 + 6.6, 0, i));
    printerStation(g, -3.6, r.z0 + 0.85, 0);
    // 東側：兩排研究員工作站（面對面）、報告櫃、討論區
    for (let i = 0; i < 4; i++) { const wx = 5.0 + i * 1.75; workstation(g, wx, 5.0, PI, i + 1); workstation(g, wx, 6.0, 0, i + 2); }
    // 靠窗：一排低儲物櫃＋長條花槽（研究部常見的窗邊收納，也把大空間分出走道）
    { const L = 8.4, ccx = -1.6, ccz = r.z1 - 0.55; box(g, L, 0.72, 0.5, mats().walnut, ccx, Y0 + 0.36, ccz); box(g, L + 0.04, 0.03, 0.54, mats().oak, ccx, Y0 + 0.735, ccz);
      for (let q = 0; q < 8; q++) box(g, 0.004, 0.6, 0.01, mats().dark, ccx - L / 2 + (q + 1) * L / 9, Y0 + 0.38, ccz - 0.255, false);
      const pl = std({ color: 0x3b4046, roughness: 0.6 }); box(g, L - 0.6, 0.22, 0.3, pl, ccx, Y0 + 0.86, ccz); const leaf = std({ color: 0x3e6b3a, roughness: 0.8 });
      for (let q = 0; q < 26; q++) { const u = hash('pl' + q), b = new T.Mesh(new T.SphereGeometry(0.12 + u * 0.07, 10, 8), leaf); b.position.set(ccx - L / 2 + 0.45 + q * (L - 0.9) / 25, Y0 + 1.02 + u * 0.08, ccz + (u - 0.5) * 0.12); b.scale.y = 0.8; b.castShadow = true; g.add(b); }
      for (let q = 0; q < 3; q++) box(g, 0.24, 0.02 + q * 0.01, 0.32, mats().paper, ccx + 2.6 + q * 0.05, Y0 + 0.76 + q * 0.02, ccz, false); }
    reportShelf(g, x1 - 0.3, 6.2, 3.2, -PI / 2); reportShelf(g, 9.4, r.z1 - 0.4, 3.0, PI);
    [[4.8, 8.8], [7.2, 8.8]].forEach(([tx, tz]) => { cyl(g, 0.45, 0.45, 0.03, mats().oak, tx, Y0 + 0.73, tz, 24); cyl(g, 0.04, 0.04, 0.7, mats().dark, tx, Y0 + 0.37, tz, 8); cyl(g, 0.25, 0.25, 0.02, mats().dark, tx, Y0 + 0.01, tz, 16); [0, 1, 2].forEach(q => { const a = q * 2.1 + 0.4; taskChair(g, tx + Math.cos(a) * 0.85, tz + Math.sin(a) * 0.85, -a - PI / 2); }); });
    [[x1 - 0.6, r.z1 - 0.6], [2.9, r.z0 + 0.8]].forEach(([px, pz]) => H.makePlant(g, px, pz, 1.1));
    H.makePlant(g, x0 + 0.8, r.z0 + 1.2, 0.9);
    return true;
  }
  function drawTicker(ms) {
    const st = marketState(ms), x = FIN.tick.userData.c.getContext('2d'), W = 2048;
    x.fillStyle = '#050608'; x.fillRect(0, 0, W, 64); font(x, 34, 800);
    const items = ['大盤（模擬）', '電子類', '金融類', '航運類', '傳產類', '櫃買（模擬）', '美元/台幣', '日圓', '黃金', '原油'];
    let px = 16; items.forEach(s => { const v = (hash(st.day + s) - 0.5) * 4 * Math.max(0.15, st.prog), up = v >= 0; x.fillStyle = '#e8c36a'; x.fillText(s, px, 46); px += x.measureText(s).width + 12; x.fillStyle = up ? '#ff5a5a' : '#3ad67a'; const t = `${up ? '▲' : '▼'}${Math.abs(v).toFixed(2)}%`; x.fillText(t, px, 46); px += x.measureText(t).width + 40; });
    x.fillStyle = '#8a8f96'; font(x, 26, 600); x.fillText('・模擬資料，僅供研究，不構成投資建議', px, 44);
    FIN.tick.needsUpdate = true;
  }
  function drawClock(ms) {
    const x = FIN.clock.userData.c.getContext('2d'), W = 1024; x.fillStyle = '#050608'; x.fillRect(0, 0, W, 96);
    ZONES.forEach(([n, tz], i) => { const cx = 18 + i * 202; x.fillStyle = '#9aa3ad'; font(x, 24, 700); x.fillText(n, cx, 38); x.fillStyle = '#ff9a3a'; font(x, 44, 800); x.fillText(hm(ms, tz), cx, 86); });
    FIN.clock.needsUpdate = true;
  }

  let lastT = 0;
  function tick(t, dt) {
    const ms = nowMs(), tp = new Date(ms + 8 * 3600e3), hr = tp.getUTCHours() + tp.getUTCMinutes() / 60;
    const on = hr >= 8 && hr < 21;   // 圖書館開放時間才開燈
    LAMPS.forEach(L => { L.bulb.material.emissiveIntensity = on ? 1.4 : 0; L.pool.material.opacity = on ? 0.1 : 0; });
    if (FIN.tick) {
      FIN.tick.offset.x = (FIN.tick.offset.x + (dt || 0.016) * 0.035) % 1;
      const key = Math.floor(ms / 60000); if (key !== FIN.key) { FIN.key = key; const st = marketState(ms); FIN.walls.forEach(P => drawPanel(P, st)); drawTicker(ms); drawClock(ms); }
    }
  }

  R.deco = R.deco || {};
  const prevA = R.deco.archive, prevT = R.deco.tradewall;
  R.deco.archive = (r, g, h) => {
    if (r.id !== 'archive') return prevA ? prevA(r, g, h) : false;
    T = h.T; H = h;
    // 2026-12-13 翻新（PR #115）：3F 圖書館＝藏經閣，改用真館藏（dashboard/library/：一套書目，每本標原文／研究，14 集鎖定只登記）。
    // 館藏沒載入（或網址加 ?oldlib）才用舊的示意書架。
    const LIB = window.YUYU_LIBRARY;
    if (LIB && LIB.build && window.__LIBRARY__ && !/[?&]oldlib/.test(location.search)) {
      try { LIB.build(h.T, { x0: r.x0, x1: r.x1, z0: r.z0, z1: r.z1, sgn: r.sgn }, g, { Y0, doorX: r.cx }); return true; }
      catch (e) { console.warn('真館藏圖書館建置失敗，改用示意書架', e); }
    }
    return buildLibrary(r, g);
  };
  R.deco.tradewall = (r, g, h) => { if (r.id !== 'fin') return prevT ? prevT(r, g, h) : false; T = h.T; H = h; return buildFin(r, g); };
  R.zone({ id: 'research-floor', tick });
  R.research = { FIN, LAMPS, marketState };
})();
