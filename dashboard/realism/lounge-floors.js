/* 寫實升級：8F 休憩區（健康服務室）、8F 家庭餐飲、6F 交誼區
 *
 * 參考的真實做法（2026-11-28 查）：
 *  - 職場健康服務室（職業安全衛生法、勞工健康保護規則：僱用達一定人數要有職場護理師與健康服務空間）：
 *    護理師桌＋電子血壓計、身高體重計、急救箱與藥品櫃（上鎖）、AED（壁掛箱，箱上有心形閃電標誌）、
 *    洗手台（給皂機、擦手紙）、診察床加隔簾、休息床；開放時間牌。
 *  - 員工休憩區：躺椅（可後仰）、按摩椅、飲水機（冷熱）、落地燈、遮光窗簾，燈光比辦公區暗、暖。
 *  - 家庭式餐廳：實木長桌 8 人座＋布面餐椅、桌上吊燈三盞（桌面上方約 75 cm）、桌旗；
 *    一字型廚房（高櫃冰箱、水槽、IH 爐、排油煙機）、中島＋吧台椅、電鍋、熱水壺、碗盤櫃。
 *    用餐時段（午 11:45–13:15、晚 17:45–19:30）桌上才擺餐具與菜，其他時間只留桌旗、果盤、花。
 *  - 辦公室交誼區：L 型沙發＋茶几＋單椅、電視櫃與書牆、桌遊櫃、手足球台、高腳桌、懶骨頭、弧形落地燈；
 *    午休時段電視放影片，其他時間關著。
 * 前排房間的外牆在鏡頭近側，高的東西靠走廊側（遠側）放，近側只放矮傢俱，才不會擋畫面。
 */
(function () {
  'use strict';
  if (!window.OFFICE_REALISM) return;
  const R = window.OFFICE_REALISM;
  let T = null, H = null;
  const Y0 = 0.125, PI = Math.PI;
  const O = () => window.__office;
  const nowMs = () => { const o = O(); return o && o.WCLK ? o.WCLK.ms : Date.now(); };
  const tpHour = () => { const d = new Date(nowMs() + 8 * 3600e3); return d.getUTCHours() + d.getUTCMinutes() / 60; };
  const tpDay = () => new Date(nowMs() + 8 * 3600e3).getUTCDay();
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
  const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; if (draw) draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData = { c }; return t; };
  const font = (x, px, wt = 800) => { x.font = `${wt} ${px}px "Noto Sans TC",sans-serif`; };
  const MATS = new Map();
  const std = o => { const plain = !o.map && !o.transparent && !o.emissiveMap; const k = plain ? JSON.stringify(o) : null;
    if (k && MATS.has(k)) return MATS.get(k); const m = new T.MeshStandardMaterial(Object.assign({ roughness: 0.6, metalness: 0 }, o)); if (k) MATS.set(k, m); return m; };
  function box(g, w, h, d, m, x, y, z, cast = true) { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; g.add(o); return o; }
  function cyl(g, r1, r2, h, m, x, y, z, seg = 14) { const o = new T.Mesh(new T.CylinderGeometry(r1, r2, h, seg), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; g.add(o); return o; }
  function plane(g, w, h, m, x, y, z, ry = 0) { const o = new T.Mesh(new T.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = false; g.add(o); return o; }
  function grp(g, x, z, ry = 0, y = Y0) { const o = new T.Group(); o.position.set(x, y, z); o.rotation.y = ry; g.add(o); return o; }

  /* ---------- 材質：木紋、布料（sheen）、石英石、不鏽鋼 ---------- */
  const WOODTEX = {};
  function woodTex(base, dark) {
    const k = base + dark; if (WOODTEX[k]) return WOODTEX[k];
    const t = canvasTex(512, 512, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 140; i++) { const y = hash('w' + k + i) * h, a = 0.04 + hash('a' + i) * 0.1; x.strokeStyle = dark; x.globalAlpha = a; x.lineWidth = 0.6 + hash('l' + i) * 2.2; x.beginPath(); x.moveTo(0, y);
        for (let s = 0; s <= 8; s++) x.lineTo(s * w / 8, y + Math.sin(s * 0.9 + i) * 3 + (hash('j' + i + s) - 0.5) * 3); x.stroke(); }
      x.globalAlpha = 0.07; for (let i = 0; i < 9; i++) { x.fillStyle = dark; const cx = hash('k' + i) * w, cy = hash('q' + i) * h; x.beginPath(); x.ellipse(cx, cy, 10 + hash('r' + i) * 14, 3 + hash('s' + i) * 4, 0, 0, 2 * PI); x.fill(); }
      x.globalAlpha = 1; });
    t.wrapS = t.wrapT = T.RepeatWrapping; WOODTEX[k] = t; return t;
  }
  let M = null;
  function mats() {
    if (M) return M;
    const fab = (c, sh = 0xffffff) => new T.MeshPhysicalMaterial({ color: c, roughness: 0.92, sheen: 0.8, sheenRoughness: 0.55, sheenColor: new T.Color(sh) });
    M = {
      oak: new T.MeshStandardMaterial({ map: woodTex('#b98d5c', '#5c3b1e'), roughness: 0.48 }),
      walnut: new T.MeshStandardMaterial({ map: woodTex('#5e3f2a', '#2a170c'), roughness: 0.45 }),
      ash: new T.MeshStandardMaterial({ map: woodTex('#d9c3a0', '#8a6a44'), roughness: 0.5 }),
      linen: fab(0xcfc6b6), sage: fab(0x7d8f78), rust: fab(0xa4583a), navy: fab(0x2f3d55), cream: fab(0xece4d4), charcoal: fab(0x45474d), mustard: fab(0xc99a3b),
      leather: new T.MeshPhysicalMaterial({ color: 0x6b4128, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.4 }),
      quartz: new T.MeshPhysicalMaterial({ color: 0xf1efea, roughness: 0.18, clearcoat: 0.8, clearcoatRoughness: 0.15 }),
      steel: new T.MeshPhysicalMaterial({ color: 0xc9ccd0, metalness: 1, roughness: 0.25 }),
      black: std({ color: 0x1b1c1f, roughness: 0.45, metalness: 0.3 }),
      white: std({ color: 0xf3f2ee, roughness: 0.35 }),
      lacquer: new T.MeshPhysicalMaterial({ color: 0xe9e4da, roughness: 0.3, clearcoat: 0.6 }),
      ceramic: new T.MeshPhysicalMaterial({ color: 0xf7f5ef, roughness: 0.2, clearcoat: 1 }),
      brass: std({ color: 0xc9a24a, metalness: 0.9, roughness: 0.3 }),
      glass: (() => { const g = new T.MeshPhysicalMaterial({ color: 0xdfeef0, transparent: true, opacity: 0.22, roughness: 0.05, depthWrite: false }); g.userData.real = true; return g; })(),
      curtain: new T.MeshPhysicalMaterial({ color: 0xdfe6e0, roughness: 0.95, sheen: 0.6, sheenColor: new T.Color(0xffffff), side: T.DoubleSide, transparent: true, opacity: 0.92 }),
      glow: new T.MeshStandardMaterial({ color: 0xfff4de, emissive: 0xffe2b0, emissiveIntensity: 1.3, roughness: 0.4 }),
    };
    return M;
  }
  const GLOWS = [];   // 會跟著時段開關的燈：{ m: 發光網格, pool: 地上光圈, when(h) }
  function pool(g, x, y, z, r, op) { const p = new T.Mesh(new T.CircleGeometry(r, 28), new T.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false })); p.rotation.x = -PI / 2; p.position.set(x, y, z); p.userData.keep = true; p.userData.outline = true; g.add(p); return p; }
  /* 桌上吊燈：黃銅吊桿＋霧面玻璃燈罩，光圈落在桌面 */
  function pendant(g, x, z, yTop, yLamp, tableY, when) {
    const m = mats(); cyl(g, 0.005, 0.005, yTop - yLamp, m.black, x, yLamp + (yTop - yLamp) / 2, z, 4).castShadow = false; cyl(g, 0.05, 0.05, 0.02, m.brass, x, yTop - 0.01, z, 12).castShadow = false;
    const sh = new T.Mesh(new T.SphereGeometry(0.17, 28, 12, 0, 2 * PI, 0, PI * 0.5), new T.MeshPhysicalMaterial({ color: 0xf4efe6, roughness: 0.35, transmission: 0.2, side: T.DoubleSide })); sh.position.set(x, yLamp + 0.12, z); sh.castShadow = false; g.add(sh);
    const b = new T.Mesh(new T.SphereGeometry(0.06, 12, 8), mats().glow.clone()); b.position.set(x, yLamp + 0.04, z); b.userData.keep = true; g.add(b);
    const p = pool(g, x, tableY + 0.003, z, 0.5, 0.12); GLOWS.push({ m: b, pool: p, op: 0.12, when });
  }
  /* 弧形落地燈 */
  function arcLamp(g, x, z, ry, when) {
    const m = mats(), l = grp(g, x, z, ry); box(l, 0.3, 0.06, 0.3, std({ color: 0xe8e4dc, roughness: 0.3 }), 0, 0.03, 0);
    const arc = new T.Mesh(new T.TorusGeometry(0.9, 0.012, 6, 24, PI * 0.55), m.brass); arc.rotation.z = PI * 0.25; arc.position.set(0.62, 1.15, 0); l.add(arc);
    cyl(l, 0.012, 0.012, 1.3, m.brass, 0, 0.7, 0, 6);
    const sh = new T.Mesh(new T.SphereGeometry(0.2, 24, 10, 0, 2 * PI, 0, PI * 0.5), std({ color: 0xece9e2, roughness: 0.4 })); sh.position.set(0.95, 1.86, 0); sh.material.side = T.DoubleSide; l.add(sh);
    const b = new T.Mesh(new T.SphereGeometry(0.05, 10, 8), mats().glow.clone()); b.position.set(0.95, 1.8, 0); b.userData.keep = true; l.add(b);
    const p = pool(l, 0.95, 0.01, 0, 0.8, 0.09); GLOWS.push({ m: b, pool: p, op: 0.09, when });
    return l;
  }
  function plant(g, x, z, s = 1) { if (H && H.makePlant) H.makePlant(g, x, z, s); }
  function sign(g, x, z, ry, lines, w = 0.9, h = 0.5, y = 1.55) {
    const t = canvasTex(256, Math.round(256 * h / w), (c, W, Hh) => { c.fillStyle = '#23262c'; c.fillRect(0, 0, W, Hh); c.fillStyle = '#f2ead8'; font(c, 26); c.fillText(lines[0], 14, 36); font(c, 18, 600); c.fillStyle = '#c4ccd6'; lines.slice(1).forEach((s, i) => c.fillText(s, 14, 66 + i * 26)); });
    plane(g, w, h, std({ map: t, roughness: 0.5 }), x, y, z, ry).userData.keep = true;
  }

  /* ---------- 傢俱 ---------- */
  // 布面沙發（模組式）：len 長、面向 local +z；靠背矮（0.78 m），鏡頭看得過去
  function sofaRun(g, x, z, ry, len, fab) {
    const m = mats(), s = grp(g, x, z, ry), n = Math.max(1, Math.round(len / 0.8)), cw = len / n;
    box(s, len, 0.2, 0.9, fab, 0, 0.2, 0); box(s, len, 0.44, 0.2, fab, 0, 0.52, -0.36);
    for (let i = 0; i < n; i++) { const cx = -len / 2 + cw * (i + 0.5); const cu = box(s, cw - 0.02, 0.15, 0.68, fab, cx, 0.37, 0.08); cu.scale.y = 1 - hash('cu' + x + i) * 0.08;
      const bk = box(s, cw - 0.04, 0.38, 0.16, fab, cx, 0.62, -0.22); bk.rotation.x = -0.18; }
    [-1, 1].forEach(e => [-1, 1].forEach(f => cyl(s, 0.022, 0.016, 0.1, m.walnut, e * (len / 2 - 0.08), 0.05, f * 0.36, 8)));
    return s;
  }
  function sofaArm(s, len, fab, side) { box(s, 0.16, 0.5, 0.9, fab, side * (len / 2 + 0.08), 0.42, 0); }
  function pillow(s, x, y, z, col, rz = 0.2) { const p = box(s, 0.42, 0.4, 0.12, col, x, y, z, false); p.rotation.set(-0.3, 0, rz); return p; }
  function armchair(g, x, z, ry, fab) {
    const m = mats(), c = grp(g, x, z, ry); box(c, 0.78, 0.18, 0.78, fab, 0, 0.3, 0); box(c, 0.66, 0.12, 0.6, fab, 0, 0.44, 0.05);
    const bk = box(c, 0.78, 0.5, 0.14, fab, 0, 0.64, -0.33); bk.rotation.x = -0.15; [-1, 1].forEach(e => box(c, 0.12, 0.34, 0.74, fab, e * 0.36, 0.5, 0));
    [-1, 1].forEach(e => [-1, 1].forEach(f => { const l = cyl(c, 0.02, 0.014, 0.22, m.walnut, e * 0.32, 0.11, f * 0.3, 8); l.rotation.set(f * 0.12, 0, -e * 0.12); }));
    return c;
  }
  function coffeeTable(g, x, z, w, d) {
    const m = mats(); box(g, w, 0.04, d, m.walnut, x, Y0 + 0.42, z); box(g, w - 0.1, 0.02, d - 0.1, m.walnut, x, Y0 + 0.14, z, false);
    [-1, 1].forEach(e => [-1, 1].forEach(f => box(g, 0.035, 0.42, 0.035, m.black, x + e * (w / 2 - 0.06), Y0 + 0.21, z + f * (d / 2 - 0.06), false)));
  }
  function bookRow(g, x0, x1, y, z, dpt, face, seed) {   // 一排書，face：書背朝 ±z
    const cols = [0x22314f, 0x5a1f24, 0x2f4a33, 0xb59b6e, 0xe9e3d3, 0x1c1c1f, 0x6c6f75, 0xb3832e, 0x3d5d7a, 0x7a3b2e];
    let xx = x0 + 0.02, k = 0;
    while (xx < x1 - 0.05) { const u = hash(seed + k++); if (u < 0.06) { xx += 0.1; continue; } const t = 0.025 + u * 0.035, h = 0.2 + (u * 7 % 1) * 0.1;
      const b = box(g, t, h, dpt, std({ color: cols[Math.floor((u * 13 % 1) * cols.length)], roughness: 0.75 }), xx + t / 2, y + h / 2, z, false); if (k % 23 === 0) b.rotation.z = 0.2; xx += t + 0.003; }
  }
  // 開放書櫃：沿 x 擺，背貼 z=wz，開口朝 dir（±1）
  function shelfUnit(g, x, wz, dir, w, h, levels, seed, fill = 'books') {
    const m = mats(), z = wz + dir * 0.18; box(g, w, h, 0.03, m.walnut, x, Y0 + h / 2, wz + dir * 0.02);
    [-1, 1].forEach(e => box(g, 0.03, h, 0.34, m.walnut, x + e * w / 2, Y0 + h / 2, z));
    for (let i = 0; i <= levels; i++) box(g, w, 0.03, 0.34, m.walnut, x, Y0 + 0.08 + i * (h - 0.1) / levels, z, false);
    for (let i = 0; i < levels; i++) { const y = Y0 + 0.095 + i * (h - 0.1) / levels;
      if (fill === 'games') { let xx = x - w / 2 + 0.05; for (let k = 0; xx < x + w / 2 - 0.3; k++) { const u = hash(seed + i + '|' + k), bw = 0.26 + u * 0.12, bh = 0.06 + (u * 5 % 1) * 0.06;
          for (let s = 0; s < 1 + Math.floor(u * 3); s++) box(g, bw, bh, 0.26, std({ color: [0xc0392b, 0x2e86c1, 0xf1c40f, 0x27ae60, 0x8e44ad, 0xe67e22, 0xecf0f1][Math.floor((u * 17 + s) % 7)], roughness: 0.55 }), xx + bw / 2, y + bh / 2 + s * bh, z, false); xx += bw + 0.04; } }
      else if ((i + Math.floor(hash(seed) * 3)) % 3 === 2) { cyl(g, 0.07, 0.06, 0.16, mats().ceramic, x - w / 4, y + 0.08, z, 16); box(g, 0.2, 0.14, 0.2, std({ color: 0x8a6a44, roughness: 0.8 }), x + w / 5, y + 0.07, z, false); bookRow(g, x + w / 3, x + w / 2 - 0.03, y, z, 0.22, dir, seed + i); }
      else bookRow(g, x - w / 2 + 0.03, x + w / 2 - 0.03, y, z, 0.22, dir, seed + i); }
  }

  /* ---------- 8F 休憩區＋健康服務室 ---------- */
  function buildRest(r, g) {
    const m = mats(), { x0, x1, cx } = r, oz = r.outZ, iz = r.inZ, k = r.sgn, zw = r.row === 'back' ? r.z1 : r.z0;   // zw：走廊側牆
    const at = v => oz + k * v;   // v：從外牆往走廊量的深度
    if (H.floorPatch && H.TEX) H.floorPatch(g, 4.4, 3.4, x0 + 2.6, 0.13, at(1.8), H.TEX.carpet, new T.Color(0xb8ad9c), 1.0);   // 躺椅區鋪一塊羊毛地毯
    // 躺椅三張，面向窗（外牆），可後仰；每張旁邊小邊几
    for (let i = 0; i < 3; i++) { const x = x0 + 1.1 + i * 1.3, c = grp(g, x, at(2.1), k > 0 ? PI : 0);
      box(c, 0.72, 0.22, 0.95, m.linen, 0, 0.3, 0.05); const bk = box(c, 0.66, 0.7, 0.14, m.linen, 0, 0.66, -0.42); bk.rotation.x = -0.55; const ft = box(c, 0.66, 0.1, 0.42, m.linen, 0, 0.3, 0.68); ft.rotation.x = 0.25;
      [-1, 1].forEach(e => box(c, 0.08, 0.26, 0.9, m.oak, e * 0.38, 0.4, 0.02)); box(c, 0.5, 0.05, 0.5, m.black, 0, 0.06, 0, false);
      pillow(c, 0, 0.93, -0.5, m.cream, 0);
      if (i < 2) { cyl(g, 0.17, 0.17, 0.03, m.oak, x + 0.65, Y0 + 0.5, at(2.0), 20); cyl(g, 0.02, 0.02, 0.48, m.black, x + 0.65, Y0 + 0.25, at(2.0), 8); cyl(g, 0.035, 0.03, 0.09, m.ceramic, x + 0.65, Y0 + 0.565, at(2.0), 12).castShadow = false; } }
    arcLamp(g, x0 + 0.45, at(3.2), k > 0 ? 0.6 : -0.6, h => h >= 17 || h < 7);
    // 按摩椅（靠走廊側，休息床西邊）
    const mc = grp(g, x0 + 4.6, at(3.6), k > 0 ? PI : 0);
    box(mc, 0.8, 0.5, 1.0, m.charcoal, 0, 0.35, 0); const mb = box(mc, 0.74, 0.95, 0.3, m.charcoal, 0, 0.95, -0.42); mb.rotation.x = -0.35; [-1, 1].forEach(e => box(mc, 0.14, 0.42, 0.85, std({ color: 0x2a2b2f, roughness: 0.35 }), e * 0.42, 0.68, 0.02));
    const leg = box(mc, 0.6, 0.45, 0.28, m.charcoal, 0, 0.26, 0.62); leg.rotation.x = 0.45; box(mc, 0.14, 0.04, 0.09, std({ color: 0x4aa3ff, emissive: 0x2a7ad8, emissiveIntensity: 0.8 }), 0.42, 0.9, 0.3, false);
    // 休息床（加隔簾）：靠走廊側牆，門缺口西邊
    const bx = x0 + 2.85, bz = zw - k * 0.6;
    box(g, 1.95, 0.42, 0.85, m.walnut, bx, Y0 + 0.21, bz); box(g, 1.9, 0.14, 0.82, m.cream, bx, Y0 + 0.49, bz); box(g, 0.46, 0.12, 0.6, std({ color: 0xffffff, roughness: 0.9 }), bx - 0.68, Y0 + 0.62, bz, false); box(g, 1.1, 0.04, 0.84, m.sage, bx + 0.35, Y0 + 0.57, bz, false);
    box(g, 2.3, 0.03, 0.03, m.steel, bx, Y0 + 2.2, bz - k * 0.55, false); const cu = new T.Mesh(new T.PlaneGeometry(1.2, 1.95, 12, 1), m.curtain); const pa = cu.geometry.attributes.position; for (let i = 0; i < pa.count; i++) pa.setZ(i, Math.sin(pa.getX(i) * 18) * 0.03); cu.geometry.computeVertexNormals();
    cu.position.set(bx + 0.5, Y0 + 1.2, bz - k * 0.55); g.add(cu);   // 隔簾拉一半
    // 飲水機（冷熱，門邊）
    const wx = cx - 1.8, wz = zw - k * 0.3; box(g, 0.34, 1.05, 0.34, m.white, wx, Y0 + 0.53, wz); box(g, 0.3, 0.3, 0.04, std({ color: 0x2b2e33, roughness: 0.3 }), wx, Y0 + 0.92, wz - k * 0.17, false);
    [[-0.07, 0xd8483a], [0.07, 0x3a8ad8]].forEach(([o, c]) => box(g, 0.05, 0.05, 0.03, std({ color: c, emissive: c, emissiveIntensity: 0.5 }), wx + o, Y0 + 1.0, wz - k * 0.19, false)); cyl(g, 0.12, 0.12, 0.3, std({ color: 0xbfe3f0, transparent: true, opacity: 0.6, roughness: 0.1 }), wx, Y0 + 1.22, wz, 18);
    cyl(g, 0.08, 0.08, 0.05, std({ color: 0xffffff, roughness: 0.6 }), wx + 0.3, Y0 + 0.3, wz, 12);   // 紙杯架

    // ---- 健康服務室（東半） ----
    const hx = cx + 0.9;
    box(g, 0.08, 1.05, 3.2, m.lacquer, hx, Y0 + 0.53, at(3.5)); box(g, 0.1, 0.04, 3.2, m.walnut, hx, Y0 + 1.07, at(3.5), false);   // 矮隔屏分出健康服務室
    // 護理師桌（護理師站在 spot，桌在她南邊）
    const sp = r.spot || [2, -0.6], dx = cx + sp[0], dz = r.cz + sp[1] - k * 0.85;
    box(g, 1.4, 0.04, 0.7, m.oak, dx, Y0 + 0.74, dz); [-1, 1].forEach(e => box(g, 0.04, 0.72, 0.62, m.white, dx + e * 0.66, Y0 + 0.36, dz, false));
    const mon = grp(g, dx - 0.3, dz - k * 0.15, k > 0 ? 0 : PI, Y0 + 0.76); box(mon, 0.5, 0.32, 0.03, m.black, 0, 0.3, 0, false); cyl(mon, 0.015, 0.015, 0.18, m.black, 0, 0.09, -0.02, 6);
    const scr = canvasTex(256, 160, (c, W, Hh) => { c.fillStyle = '#f3f6f8'; c.fillRect(0, 0, W, Hh); c.fillStyle = '#2f8f6b'; c.fillRect(0, 0, W, 20); c.fillStyle = '#fff'; font(c, 13); c.fillText('健康服務紀錄', 8, 15); c.fillStyle = '#9aa6b2'; for (let j = 0; j < 7; j++) c.fillRect(10, 32 + j * 17, 70 + (j * 41 % 110), 7); });
    plane(mon, 0.47, 0.29, new T.MeshStandardMaterial({ map: scr, emissive: 0xffffff, emissiveMap: scr, emissiveIntensity: 0.6 }), 0, 0.3, 0.016).userData.keep = true;
    // 電子血壓計（壓脈帶＋主機）
    const bp = grp(g, dx + 0.35, dz, 0, Y0 + 0.76); box(bp, 0.16, 0.07, 0.12, m.white, 0, 0.035, 0, false); box(bp, 0.1, 0.05, 0.005, std({ color: 0x9fd6c6, emissive: 0x4fb59a, emissiveIntensity: 0.4 }), 0, 0.05, 0.062, false);
    const cuff = new T.Mesh(new T.TorusGeometry(0.06, 0.025, 8, 16), std({ color: 0x2f4a6e, roughness: 0.8 })); cuff.position.set(0.17, 0.03, 0.02); cuff.rotation.x = PI / 2; bp.add(cuff);
    const ch = grp(g, dx + 0.1, dz - k * 0.75, k > 0 ? 0 : PI); box(ch, 0.46, 0.06, 0.44, m.sage, 0, 0.45, 0); box(ch, 0.44, 0.4, 0.05, m.sage, 0, 0.7, -0.21); [-1, 1].forEach(e => [-1, 1].forEach(f => box(ch, 0.03, 0.42, 0.03, m.black, e * 0.2, 0.21, f * 0.19, false)));
    // 診察床（東牆邊，長邊沿 z）＋隔簾軌道
    const ex = x1 - 0.55, ez = at(1.6);
    box(g, 0.68, 0.06, 1.85, std({ color: 0x5c7f8f, roughness: 0.45 }), ex, Y0 + 0.62, ez); box(g, 0.6, 0.55, 1.75, m.white, ex, Y0 + 0.3, ez); const hd = box(g, 0.66, 0.06, 0.5, std({ color: 0x5c7f8f, roughness: 0.45 }), ex, Y0 + 0.73, ez - k * 0.72); hd.rotation.x = k * 0.35;
    box(g, 0.6, 0.002, 1.5, std({ color: 0xf4f6f6, roughness: 0.9 }), ex, Y0 + 0.652, ez + k * 0.1, false);   // 診察床鋪紙
    box(g, 0.03, 0.03, 2.2, m.steel, ex - 0.6, Y0 + 2.2, ez, false); const cu2 = new T.Mesh(new T.PlaneGeometry(0.9, 1.9, 10, 1), m.curtain); const pb = cu2.geometry.attributes.position; for (let i = 0; i < pb.count; i++) pb.setZ(i, Math.sin(pb.getX(i) * 20) * 0.03); cu2.geometry.computeVertexNormals(); cu2.rotation.y = PI / 2; cu2.position.set(ex - 0.6, Y0 + 1.2, ez + k * 0.6); g.add(cu2);
    // 身高體重計
    const sx = x1 - 0.45, sz = at(3.6); box(g, 0.36, 0.06, 0.4, m.white, sx, Y0 + 0.03, sz); cyl(g, 0.02, 0.02, 2.0, m.steel, sx + 0.14, Y0 + 1.0, sz - k * 0.15, 8); box(g, 0.24, 0.02, 0.06, m.steel, sx, Y0 + 1.7, sz - k * 0.1, false); box(g, 0.12, 0.16, 0.04, m.black, sx + 0.14, Y0 + 1.15, sz - k * 0.12, false);
    // 走廊側牆：AED 壁掛箱、上鎖藥品櫃＋急救箱、洗手台
    const wz2 = zw - k * 0.12, fr = k > 0 ? PI : 0;
    const ax = cx + 1.9; box(g, 0.42, 0.5, 0.18, std({ color: 0xf6f7f5, roughness: 0.3 }), ax, Y0 + 1.25, wz2 - k * 0.05);
    const aedT = canvasTex(128, 152, (c, W, Hh) => { c.fillStyle = '#1e9b5a'; c.fillRect(0, 0, W, Hh); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(64, 112); c.bezierCurveTo(10, 72, 22, 30, 64, 52); c.bezierCurveTo(106, 30, 118, 72, 64, 112); c.fill(); c.strokeStyle = '#1e9b5a'; c.lineWidth = 8; c.beginPath(); c.moveTo(70, 50); c.lineTo(56, 78); c.lineTo(72, 78); c.lineTo(58, 104); c.stroke(); c.fillStyle = '#fff'; font(c, 22); c.textAlign = 'center'; c.fillText('AED', 64, 142); });
    plane(g, 0.36, 0.43, std({ map: aedT, roughness: 0.35 }), ax, Y0 + 1.25, wz2 - k * 0.141, fr).userData.keep = true;
    const mx = cx + 3.3; box(g, 0.9, 0.9, 0.32, m.white, mx, Y0 + 1.45, wz2 - k * 0.1); box(g, 0.88, 0.86, 0.01, m.glass, mx, Y0 + 1.45, wz2 - k * 0.265, false);
    for (let i = 0; i < 3; i++) { box(g, 0.84, 0.015, 0.28, m.white, mx, Y0 + 1.1 + i * 0.28, wz2 - k * 0.1, false); for (let j = 0; j < 6; j++) { const u = hash('med' + i + j); box(g, 0.08 + u * 0.06, 0.1 + u * 0.08, 0.08, std({ color: [0xffffff, 0xe9eef2, 0x9fc6e8, 0xf2c14e, 0xe86a5a][Math.floor(u * 5)], roughness: 0.5 }), mx - 0.34 + j * 0.13, Y0 + 1.16 + i * 0.28 + u * 0.03, wz2 - k * 0.1, false); } }
    box(g, 0.05, 0.08, 0.03, m.brass, mx + 0.4, Y0 + 1.45, wz2 - k * 0.28, false);   // 鎖
    const fa = canvasTex(128, 96, (c, W, Hh) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, Hh); c.fillStyle = '#1e9b5a'; c.fillRect(52, 14, 24, 64); c.fillRect(30, 34, 68, 24); c.fillStyle = '#333'; font(c, 14); c.textAlign = 'center'; c.fillText('急救箱', 64, 92); });
    box(g, 0.42, 0.3, 0.16, std({ map: fa, roughness: 0.4 }), mx, Y0 + 0.75, wz2 - k * 0.1);
    const kx = cx + 4.5; box(g, 0.55, 0.16, 0.42, m.ceramic, kx, Y0 + 0.86, wz2 - k * 0.2); box(g, 0.08, 0.7, 0.1, m.ceramic, kx, Y0 + 0.4, wz2 - k * 0.08); const tp = cyl(g, 0.012, 0.012, 0.22, m.steel, kx, Y0 + 1.04, wz2 - k * 0.05, 8); tp.rotation.x = -k * 0.9;
    box(g, 0.24, 0.3, 0.1, m.white, kx + 0.45, Y0 + 1.3, wz2 - k * 0.06); box(g, 0.08, 0.16, 0.08, std({ color: 0xf1f1f1, roughness: 0.3 }), kx - 0.4, Y0 + 1.2, wz2 - k * 0.05);   // 擦手紙＋給皂機
    const st = canvasTex(256, 200, (c, W, Hh) => { c.fillStyle = '#fbfaf6'; c.fillRect(0, 0, W, Hh); c.fillStyle = '#1e9b5a'; font(c, 20); c.fillText('正確洗手五步驟', 14, 30); c.fillStyle = '#4a5560'; font(c, 17, 600); ['濕：沖濕雙手', '搓：抹肥皂搓 20 秒', '沖：清水沖淨', '捧：捧水沖水龍頭', '擦：擦手紙擦乾'].forEach((s, i) => c.fillText(s, 18, 62 + i * 27)); });
    plane(g, 0.36, 0.28, std({ map: st, roughness: 0.6 }), kx, Y0 + 1.55, wz2 - k * 0.015, fr).userData.keep = true;
    sign(g, cx - 2.8, zw - k * 0.13, k > 0 ? PI : 0, ['健康服務室・休憩區', '護理師 08:30–17:30', '身體不適隨時找護理師'], 1.0, 0.5, 1.75);
    plant(g, x0 + 0.5, at(0.5), 1.1); plant(g, hx - 0.6, at(0.45), 0.9);
    return true;
  }

  /* ---------- 8F 家庭餐飲 ---------- */
  const MEAL = { set: [], idle: [] };
  function buildDining(r, g) {
    const m = mats(), { x0, x1, cx } = r, oz = r.outZ, k = r.sgn, zw = r.row === 'back' ? r.z1 : r.z0, at = v => oz + k * v, wz = zw - k * 0.33;
    // 一字型廚房靠走廊側牆（門缺口西邊）：高櫃冰箱＋電器高櫃、下櫃、石英石檯面、水槽、IH 爐、排油煙機、吊櫃
    const kx0 = x0 + 0.3, kx1 = cx - 1.5;
    box(g, 0.92, 2.25, 0.66, m.lacquer, kx0 + 0.46, Y0 + 1.13, wz); box(g, 0.02, 2.1, 0.01, m.black, kx0 + 0.46, Y0 + 1.1, wz - k * 0.335, false); box(g, 0.03, 0.5, 0.03, m.steel, kx0 + 0.42, Y0 + 1.2, wz - k * 0.35, false); box(g, 0.03, 0.5, 0.03, m.steel, kx0 + 0.5, Y0 + 1.2, wz - k * 0.35, false);   // 雙門冰箱
    box(g, 0.62, 2.25, 0.62, m.lacquer, kx0 + 1.25, Y0 + 1.13, wz); box(g, 0.56, 0.36, 0.02, m.black, kx0 + 1.25, Y0 + 1.3, wz - k * 0.315, false); box(g, 0.56, 0.38, 0.02, std({ color: 0x24262a, roughness: 0.2, metalness: 0.4 }), kx0 + 1.25, Y0 + 0.85, wz - k * 0.315, false);   // 電器高櫃：蒸烤爐＋微波
    const bL = kx1 - (kx0 + 1.6), bc = (kx0 + 1.6 + kx1) / 2;
    box(g, bL, 0.8, 0.6, m.ash, bc, Y0 + 0.4 + 0.05, wz); box(g, bL, 0.1, 0.54, m.black, bc, Y0 + 0.05, wz + k * 0.02, false); box(g, bL + 0.02, 0.04, 0.64, m.quartz, bc, Y0 + 0.87, wz);
    for (let i = 1; i < Math.round(bL / 0.6); i++) box(g, 0.006, 0.74, 0.01, m.walnut, kx0 + 1.6 + i * bL / Math.round(bL / 0.6), Y0 + 0.47, wz - k * 0.301, false);
    box(g, bL, 0.62, 0.36, m.ash, bc, Y0 + 2.0, wz + k * 0.12); box(g, bL, 0.02, 0.3, m.glow, bc, Y0 + 1.68, wz + k * 0.1, false);   // 吊櫃＋櫃下燈
    box(g, bL, 0.7, 0.02, std({ color: 0xe7e3dc, roughness: 0.25 }), bc, Y0 + 1.24, wz + k * 0.29, false);   // 烤漆玻璃背牆
    const sx = bc - bL * 0.22; box(g, 0.6, 0.02, 0.4, m.steel, sx, Y0 + 0.891, wz); const fau = new T.Mesh(new T.TorusGeometry(0.11, 0.012, 8, 16, PI), m.steel); fau.position.set(sx, Y0 + 1.1, wz + k * 0.18); fau.rotation.y = PI / 2; g.add(fau); cyl(g, 0.012, 0.012, 0.22, m.steel, sx, Y0 + 1.0, wz + k * 0.26, 8);
    const ix = bc + bL * 0.25; box(g, 0.6, 0.008, 0.5, std({ color: 0x0f1012, roughness: 0.1, metalness: 0.2 }), ix, Y0 + 0.894, wz);
    [[-0.14, -0.1], [0.14, -0.1], [0, 0.12]].forEach(([a, b]) => { const ring = new T.Mesh(new T.RingGeometry(0.06, 0.07, 24), std({ color: 0x5a5d63 })); ring.rotation.x = -PI / 2; ring.position.set(ix + a, Y0 + 0.9, wz + k * b); g.add(ring); });
    box(g, 0.75, 0.12, 0.5, m.steel, ix, Y0 + 1.66, wz + k * 0.05); const hood = new T.Mesh(new T.CylinderGeometry(0.12, 0.16, 0.5, 4), m.steel); hood.rotation.y = PI / 4; hood.position.set(ix, Y0 + 1.97, wz + k * 0.15); g.add(hood);   // 排油煙機
    const rc = grp(g, ix - 0.62, wz, 0, Y0 + 0.89); cyl(rc, 0.13, 0.12, 0.2, std({ color: 0xf2ede2, roughness: 0.35 }), 0, 0.1, 0, 20); cyl(rc, 0.13, 0.13, 0.03, std({ color: 0xe6dfd2, roughness: 0.3 }), 0, 0.215, 0, 20); box(rc, 0.04, 0.02, 0.06, m.black, 0, 0.24, 0, false);   // 電鍋
    const ke = grp(g, sx + 0.55, wz, 0, Y0 + 0.89); cyl(ke, 0.08, 0.09, 0.2, m.steel, 0, 0.1, 0, 16); box(ke, 0.03, 0.12, 0.08, m.black, 0.09, 0.12, 0, false);   // 熱水壺
    const dr = grp(g, sx - 0.55, wz, 0, Y0 + 0.89); box(dr, 0.4, 0.02, 0.3, m.steel, 0, 0.01, 0, false); for (let i = 0; i < 5; i++) { const pl = cyl(dr, 0.1, 0.1, 0.012, m.ceramic, -0.14 + i * 0.07, 0.12, 0, 20); pl.rotation.z = PI / 2; pl.castShadow = false; }   // 碗盤瀝水架
    // 中島＋吧台椅
    const isx = kx0 + 2.4, isz = at(4.0); box(g, 2.2, 0.86, 0.85, m.walnut, isx, Y0 + 0.43, isz); box(g, 2.3, 0.05, 0.95, m.quartz, isx, Y0 + 0.885, isz - k * 0.05);
    for (let i = 0; i < 3; i++) { const st = grp(g, isx - 0.7 + i * 0.7, isz - k * 0.75); cyl(st, 0.2, 0.2, 0.06, m.leather, 0, 0.66, 0, 20); cyl(st, 0.018, 0.018, 0.64, m.black, 0, 0.32, 0, 8); const rr = new T.Mesh(new T.TorusGeometry(0.15, 0.01, 6, 20), m.black); rr.rotation.x = PI / 2; rr.position.y = 0.3; st.add(rr); cyl(st, 0.18, 0.2, 0.02, m.black, 0, 0.01, 0, 20); }
    const fb = grp(g, isx + 0.3, isz, 0, Y0 + 0.91); cyl(fb, 0.18, 0.12, 0.08, m.ceramic, 0, 0.04, 0, 24); [[0.05, 0.02, 0xd9442b], [-0.06, 0.03, 0xe9a23b], [0.0, -0.06, 0xb9c94a], [-0.02, 0.07, 0xe9a23b]].forEach(([a, b, c]) => { const f = new T.Mesh(new T.SphereGeometry(0.045, 12, 8), std({ color: c, roughness: 0.45 })); f.position.set(a, 0.1, b); fb.add(f); });
    // 實木長餐桌 8 人座：桌在管家站位西邊
    const sp = r.spot || [2, -0.6], hx = cx + sp[0], tx = hx - 3.3, tz = at(3.0), TL = 2.6;
    box(g, TL, 0.06, 1.0, m.oak, tx, Y0 + 0.74, tz); [-1, 1].forEach(e => { box(g, 0.08, 0.7, 0.08, m.oak, tx + e * (TL / 2 - 0.18), Y0 + 0.36, tz - 0.38); box(g, 0.08, 0.7, 0.08, m.oak, tx + e * (TL / 2 - 0.18), Y0 + 0.36, tz + 0.38); }); box(g, TL - 0.4, 0.08, 0.04, m.oak, tx, Y0 + 0.66, tz - 0.38, false); box(g, TL - 0.4, 0.08, 0.04, m.oak, tx, Y0 + 0.66, tz + 0.38, false);
    const runner = box(g, TL - 0.5, 0.004, 0.34, std({ color: 0x8a9a7a, roughness: 0.95 }), tx, Y0 + 0.772, tz, false); MEAL.idle.push(runner);
    const seats = []; for (let i = 0; i < 3; i++) { const x = tx - 0.85 + i * 0.85; seats.push([x, tz - 0.72, 0], [x, tz + 0.72, PI]); } seats.push([tx - TL / 2 - 0.45, tz, PI / 2], [tx + TL / 2 + 0.45, tz, -PI / 2]);
    seats.forEach(([x, z, ry], i) => { const c = grp(g, x, z, ry); box(c, 0.46, 0.07, 0.46, i % 2 ? m.linen : m.cream, 0, 0.47, 0); const bk = box(c, 0.44, 0.46, 0.05, i % 2 ? m.linen : m.cream, 0, 0.75, -0.21); bk.rotation.x = -0.08;
      [-1, 1].forEach(e => [-1, 1].forEach(f => box(c, 0.035, 0.44, 0.035, m.walnut, e * 0.19, 0.22, f * 0.19, false)));
      // 餐具（用餐時段才出現）：餐墊、飯碗、湯碗、筷子筷架、水杯
      const px = x + Math.sin(ry) * 0.3, pz = z + Math.cos(ry) * 0.3, set = new T.Group(); set.position.set(px, Y0 + 0.772, pz); set.rotation.y = ry; g.add(set);
      box(set, 0.42, 0.004, 0.3, std({ color: 0xd8cbb4, roughness: 0.95 }), 0, 0.002, 0, false); cyl(set, 0.06, 0.04, 0.06, m.ceramic, -0.07, 0.035, 0.02, 18).castShadow = false; cyl(set, 0.065, 0.045, 0.05, std({ color: 0x3e5872, roughness: 0.25 }), 0.08, 0.03, 0.03, 18).castShadow = false;
      box(set, 0.012, 0.012, 0.23, m.walnut, 0.17, 0.008, 0.0, false); box(set, 0.012, 0.012, 0.23, m.walnut, 0.185, 0.008, 0.0, false); cyl(set, 0.028, 0.025, 0.1, m.glass, -0.17, 0.05, -0.08, 12).castShadow = false; MEAL.set.push(set); });
    const dishes = new T.Group(); dishes.position.set(tx, Y0 + 0.772, tz); g.add(dishes); MEAL.set.push(dishes);   // 桌中間的菜：三菜一湯＋一鍋飯
    [[-0.75, 0xc9752e], [-0.25, 0x5f9a3a], [0.25, 0xd9b23a], [0.75, 0xe8e1cf]].forEach(([o, c], i) => { cyl(dishes, i === 3 ? 0.14 : 0.16, 0.11, i === 3 ? 0.12 : 0.04, m.ceramic, o, i === 3 ? 0.06 : 0.02, 0, 24); const f = cyl(dishes, i === 3 ? 0.12 : 0.13, i === 3 ? 0.12 : 0.1, 0.03, std({ color: c, roughness: 0.55 }), o, i === 3 ? 0.11 : 0.045, 0, 20); f.castShadow = false; });
    const vase = grp(g, tx + 0.5, tz, 0, Y0 + 0.772); cyl(vase, 0.05, 0.07, 0.22, m.ceramic, 0, 0.11, 0, 16); for (let i = 0; i < 5; i++) { const s = cyl(vase, 0.004, 0.004, 0.3, std({ color: 0x5b7a3e }), (hash('v' + i) - 0.5) * 0.06, 0.32, (hash('u' + i) - 0.5) * 0.06, 4); s.rotation.z = (hash('z' + i) - 0.5) * 0.5; const fl = new T.Mesh(new T.SphereGeometry(0.03, 8, 6), std({ color: [0xf4f0e6, 0xe9b4b4, 0xf2d27a][i % 3], roughness: 0.6 })); fl.position.set(s.position.x + Math.sin(-s.rotation.z) * 0.15, 0.47, s.position.z); vase.add(fl); } MEAL.idle.push(vase);
    for (let i = 0; i < 3; i++) pendant(g, tx - 0.85 + i * 0.85, tz, 3.05, Y0 + 1.5, Y0 + 0.772, h => (h >= 6.5 && h < 9) || (h >= 11.5 && h < 13.5) || (h >= 17.3 && h < 21.5));
    // 管家站位旁：碗盤餐具櫃（矮，靠近外牆，鏡頭看得過去）＋上菜推車
    const sbx = hx - 0.4, sbz = at(0.55); box(g, 2.0, 0.78, 0.45, m.walnut, sbx, Y0 + 0.39, sbz); box(g, 2.02, 0.03, 0.47, m.quartz, sbx, Y0 + 0.795, sbz); for (let i = 1; i < 4; i++) box(g, 0.006, 0.7, 0.01, m.black, sbx - 1 + i * 0.5, Y0 + 0.4, sbz + k * 0.226, false);
    for (let i = 0; i < 6; i++) cyl(g, 0.11, 0.11, 0.012, m.ceramic, sbx - 0.6, Y0 + 0.82 + i * 0.013, sbz, 22).castShadow = false; cyl(g, 0.09, 0.09, 0.3, std({ color: 0x6e8aa0, roughness: 0.3 }), sbx + 0.6, Y0 + 0.96, sbz, 18);   // 一疊盤子、茶壺罐
    const cart = grp(g, hx + 0.9, at(2.5), PI / 2); [0.3, 0.72].forEach(y => box(cart, 0.7, 0.025, 0.42, m.steel, 0, y, 0)); [-1, 1].forEach(a => [-1, 1].forEach(b => cyl(cart, 0.012, 0.012, 0.75, m.steel, a * 0.33, 0.38, b * 0.19, 6))); [-1, 1].forEach(a => [-1, 1].forEach(b => cyl(cart, 0.035, 0.035, 0.03, m.black, a * 0.3, 0.03, b * 0.17, 10)));
    // 走廊側牆（門缺口東邊）：玻璃門碗盤展示櫃
    const vx = cx + 3.3, vz = zw - k * 0.25; box(g, 1.6, 2.0, 0.42, m.walnut, vx, Y0 + 1.0, vz); box(g, 1.5, 1.2, 0.01, m.glass, vx, Y0 + 1.35, vz - k * 0.212, false);
    for (let i = 0; i < 3; i++) { box(g, 1.5, 0.02, 0.36, m.walnut, vx, Y0 + 0.82 + i * 0.4, vz, false); for (let j = 0; j < 7; j++) { const u = hash('dish' + i + j); if (u < 0.5) { const p = cyl(g, 0.1, 0.1, 0.012, j % 3 ? m.ceramic : std({ color: 0x3e5872, roughness: 0.25 }), vx - 0.6 + j * 0.2, Y0 + 0.95 + i * 0.4, vz + k * 0.04, 20); p.rotation.x = PI / 2 - 0.15; p.castShadow = false; } else cyl(g, 0.045, 0.035, 0.08 + u * 0.05, m.ceramic, vx - 0.6 + j * 0.2, Y0 + 0.88 + i * 0.4, vz, 14).castShadow = false; } }
    sign(g, cx + 2.0, zw - k * 0.13, k > 0 ? PI : 0, ['家庭餐飲', '早 07:00・午 12:00・晚 18:00', '餐後碗盤放水槽即可'], 1.0, 0.5, 1.75);
    plant(g, x0 + 0.5, at(0.5), 1.1); plant(g, x1 - 0.5, at(0.5), 1.0);
    return true;
  }

  /* ---------- 6F 交誼區 ---------- */
  const TV = { mat: null, t: null, on: null };
  function buildLounge(r, g) {
    const m = mats(), { x0, x1, cx } = r, oz = r.outZ, k = r.sgn, zw = r.row === 'back' ? r.z1 : r.z0, at = v => oz + k * v, fr = k > 0 ? PI : 0;
    // 媒體牆（走廊側，門缺口西邊）：電視櫃＋65 吋電視＋兩側書櫃
    const mx = x0 + 3.2, mz = zw - k * 0.25;
    box(g, 2.4, 0.5, 0.45, m.walnut, mx, Y0 + 0.25, mz); for (let i = 1; i < 4; i++) box(g, 0.006, 0.42, 0.01, m.black, mx - 1.2 + i * 0.6, Y0 + 0.26, mz - k * 0.226, false);
    box(g, 1.45, 0.84, 0.05, m.black, mx, Y0 + 1.42, zw - k * 0.13);
    TV.t = canvasTex(512, 288, null); TV.mat = new T.MeshStandardMaterial({ map: TV.t, emissive: 0xffffff, emissiveMap: TV.t, emissiveIntensity: 0.8, roughness: 0.15 });
    plane(g, 1.41, 0.8, TV.mat, mx, Y0 + 1.42, zw - k * 0.157, fr).userData.keep = true;
    shelfUnit(g, mx - 2.0, zw - k * 0.08, -k, 1.2, 2.1, 5, 'L1'); shelfUnit(g, mx + 2.0, zw - k * 0.08, -k, 1.2, 2.1, 5, 'L2');
    box(g, 0.3, 0.08, 0.2, std({ color: 0x2b2e33, roughness: 0.3 }), mx + 0.5, Y0 + 0.54, mz, false);   // 遊戲主機
    // L 型沙發面向電視，靠背矮（鏡頭在外牆那側看得過去）
    const sz = at(3.4), sx = mx + 0.1;
    const s1 = sofaRun(g, sx, sz, k > 0 ? 0 : PI, 2.6, m.sage); sofaArm(s1, 2.6, m.sage, 1); pillow(s1, -0.9, 0.72, -0.2, m.mustard, 0.25); pillow(s1, 0.5, 0.72, -0.2, m.cream, -0.2);
    const s2 = sofaRun(g, sx - 1.75, sz + k * 1.25, PI / 2, 1.6, m.sage); sofaArm(s2, 1.6, m.sage, -k); pillow(s2, 0.3, 0.72, -0.2, m.rust, 0.2);
    box(g, 0.9, 0.36, 0.9, m.sage, sx - 1.75, Y0 + 0.25, sz); box(g, 0.9, 0.44, 0.2, m.sage, sx - 1.75, Y0 + 0.52, sz - k * 0.36); box(g, 0.2, 0.44, 0.9, m.sage, sx - 2.11, Y0 + 0.52, sz);   // 轉角座
    coffeeTable(g, sx, sz + k * 1.25, 1.2, 0.6);
    const ct = sz + k * 1.25; box(g, 0.3, 0.02, 0.22, std({ color: 0xd8483a, roughness: 0.6 }), sx - 0.3, Y0 + 0.45, ct, false); box(g, 0.28, 0.02, 0.21, std({ color: 0x2e86c1, roughness: 0.6 }), sx - 0.28, Y0 + 0.47, ct + 0.02, false).rotation.y = 0.3; cyl(g, 0.04, 0.035, 0.09, m.ceramic, sx + 0.35, Y0 + 0.485, ct, 12).castShadow = false;
    const pl = grp(g, sx + 0.05, ct, 0, Y0 + 0.44); cyl(pl, 0.06, 0.05, 0.1, std({ color: 0xb05a3a, roughness: 0.7 }), 0, 0.05, 0, 12); for (let i = 0; i < 6; i++) { const l = new T.Mesh(new T.SphereGeometry(0.05, 8, 6), std({ color: 0x4f7a3a, roughness: 0.6 })); l.scale.set(1, 0.4, 0.6); l.position.set(Math.cos(i) * 0.05, 0.12 + (i % 2) * 0.03, Math.sin(i) * 0.05); pl.add(l); }
    armchair(g, sx + 1.75, sz + k * 1.25, -PI / 2 + k * 0.3, m.rust);
    if (H.floorPatch && H.TEX) H.floorPatch(g, 4.4, 3.2, sx - 0.2, 0.13, sz + k * 1.0, H.TEX.carpet, new T.Color(0xc9bfae), 1.0);
    arcLamp(g, sx + 2.4, sz + k * 0.5, PI, h => h >= 17 || h < 7.5);
    // 桌球桌（標準 2.74×1.525 m、桌面 76 cm、深藍桌面白邊線、中網）
    const px = cx + 0.7, pz = at(3.0), pt = grp(g, px, pz, 0);
    box(pt, 2.74, 0.03, 1.525, std({ color: 0x1f3b63, roughness: 0.35 }), 0, 0.745, 0); box(pt, 2.74, 0.004, 0.02, m.white, 0, 0.762, 0, false);
    [[0, 0.752], [0, -0.752]].forEach(([a, b]) => box(pt, 2.74, 0.004, 0.02, m.white, a, 0.762, b, false)); [-1.36, 1.36].forEach(a => box(pt, 0.02, 0.004, 1.525, m.white, a, 0.762, 0, false));
    const net = box(pt, 0.01, 0.15, 1.7, new T.MeshStandardMaterial({ color: 0x222428, transparent: true, opacity: 0.55, roughness: 0.9 }), 0, 0.835, 0, false); net.userData.keep = true; box(pt, 0.02, 0.02, 1.72, m.white, 0, 0.91, 0, false);
    [-0.9, 0.9].forEach(a => { box(pt, 0.06, 0.7, 1.2, m.black, a, 0.37, 0, false); box(pt, 0.06, 0.06, 1.3, m.black, a, 0.05, 0, false); });
    [[-0.95, 0.35, 0xc0392b], [1.0, -0.4, 0x1f1f1f]].forEach(([a, b, c]) => { const pd = cyl(pt, 0.075, 0.075, 0.012, std({ color: c, roughness: 0.6 }), a, 0.77, b, 18); pd.castShadow = false; box(pt, 0.03, 0.012, 0.1, m.oak, a, 0.77, b + 0.12, false); });
    const ball = new T.Mesh(new T.SphereGeometry(0.02, 10, 8), std({ color: 0xffffff, roughness: 0.4 })); ball.position.set(0.3, 0.78, 0.2); pt.add(ball);
    // 遊戲區：手足球台、桌遊櫃（走廊側牆）、高腳桌、懶骨頭
    const fx = cx + 4.2, fz = at(4.9), ft = grp(g, fx, fz, 0);
    box(ft, 1.4, 0.2, 0.76, m.walnut, 0, 0.82, 0); box(ft, 1.3, 0.02, 0.66, std({ color: 0x2f7a3a, roughness: 0.7 }), 0, 0.82, 0, false); [-1, 1].forEach(e => [-1, 1].forEach(f => box(ft, 0.08, 0.74, 0.08, m.walnut, e * 0.6, 0.37, f * 0.3)));
    for (let i = 0; i < 8; i++) { const rx = -0.6 + i * 0.17, rod = cyl(ft, 0.008, 0.008, 1.2, m.steel, rx, 0.9, 0, 6); rod.rotation.x = PI / 2; rod.castShadow = false; for (let p = 0; p < 2 + (i % 3); p++) { const fig = box(ft, 0.03, 0.09, 0.025, std({ color: i % 2 ? 0xd8483a : 0x2e6fd8, roughness: 0.4 }), rx, 0.87, -0.2 + p * 0.4 / Math.max(1, 1 + (i % 3)), false); fig.castShadow = false; }
      const hd = cyl(ft, 0.022, 0.022, 0.08, m.black, rx, 0.9, (i % 2 ? 1 : -1) * 0.62, 8); hd.rotation.x = PI / 2; }
    shelfUnit(g, cx + 4.6, zw - k * 0.08, -k, 2.0, 1.6, 4, 'G1', 'games');
    const hx = x1 - 2.2, hz = at(2.2); cyl(g, 0.4, 0.4, 0.04, m.oak, hx, Y0 + 1.04, hz, 32); cyl(g, 0.035, 0.035, 1.0, m.black, hx, Y0 + 0.52, hz, 10); cyl(g, 0.25, 0.28, 0.03, m.black, hx, Y0 + 0.015, hz, 24);
    for (let i = 0; i < 3; i++) { const a = i * 2 * PI / 3 + 0.4, st = grp(g, hx + Math.cos(a) * 0.62, hz + Math.sin(a) * 0.62); cyl(st, 0.17, 0.17, 0.05, m.leather, 0, 0.72, 0, 18); cyl(st, 0.016, 0.016, 0.7, m.black, 0, 0.35, 0, 6); const rr = new T.Mesh(new T.TorusGeometry(0.13, 0.009, 6, 18), m.black); rr.rotation.x = PI / 2; rr.position.y = 0.28; st.add(rr); }
    [[x1 - 0.9, at(4.4), m.mustard], [x1 - 1.6, at(5.2), m.navy]].forEach(([x, z, c]) => { const bb = new T.Mesh(new T.SphereGeometry(0.42, 20, 14), c); bb.scale.set(1, 0.55, 1); bb.position.set(x, Y0 + 0.23, z); bb.castShadow = true; g.add(bb); const dent = new T.Mesh(new T.SphereGeometry(0.3, 16, 10), c); dent.scale.set(1, 0.35, 1); dent.position.set(x, Y0 + 0.36, z + k * 0.08); g.add(dent); });
    // 雜誌架（靠外牆矮櫃）
    const rx = cx - 1.5, rz = at(0.4); box(g, 1.6, 0.55, 0.36, m.oak, rx, Y0 + 0.28, rz); for (let i = 0; i < 5; i++) { const mg = plane(g, 0.24, 0.3, std({ color: [0xe9d9b4, 0x2f6b9a, 0xb8322a, 0xf1efe8, 0x1f3b2c][i], roughness: 0.55 }), rx - 0.6 + i * 0.3, Y0 + 0.62, rz - k * 0.05, fr + PI); mg.rotation.x = k * 0.3; }
    sign(g, cx, zw - k * 0.13, k > 0 ? PI : 0, ['交誼區', '午休 12:00–13:30 放影片', '桌遊用完請放回櫃子'], 1.0, 0.5, 1.75);
    plant(g, x0 + 0.5, at(0.5), 1.2); plant(g, x1 - 0.5, at(0.5), 1.0); plant(g, cx + 1.2, zw - k * 0.45, 0.9);
    return true;
  }
  function drawTV(on, h) {
    const x = TV.t.userData.c.getContext('2d'), W = 512, Hh = 288;
    if (!on) { const gr = x.createLinearGradient(0, 0, W, Hh); gr.addColorStop(0, '#15171b'); gr.addColorStop(0.55, '#0a0b0d'); gr.addColorStop(1, '#1d2026'); x.fillStyle = gr; x.fillRect(0, 0, W, Hh); x.fillStyle = 'rgba(255,255,255,.04)'; x.beginPath(); x.moveTo(40, 0); x.lineTo(180, 0); x.lineTo(60, Hh); x.lineTo(0, Hh); x.fill(); TV.mat.emissiveIntensity = 0.15; TV.t.needsUpdate = true; return; }
    const sky = x.createLinearGradient(0, 0, 0, Hh); sky.addColorStop(0, '#f3b46a'); sky.addColorStop(0.5, '#e4785a'); sky.addColorStop(1, '#2f3f66'); x.fillStyle = sky; x.fillRect(0, 0, W, Hh);   // 午間影片：原創風景短片（海邊夕陽）
    x.fillStyle = '#ffe2a8'; x.beginPath(); x.arc(320, 170, 36, 0, 2 * PI); x.fill(); x.fillStyle = '#24365a'; x.fillRect(0, 186, W, Hh - 186);
    x.strokeStyle = 'rgba(255,226,168,.5)'; x.lineWidth = 2; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(300 - i * 4 + (h * 60 % 6), 196 + i * 9); x.lineTo(340 + i * 4, 196 + i * 9); x.stroke(); }
    x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(0, Hh - 26, W, 26); x.fillStyle = '#fff'; font(x, 15, 700); x.fillText('午間放映・海邊的傍晚', 12, Hh - 8); x.fillStyle = '#e8c36a'; x.fillRect(220, Hh - 16, 270 * ((h % 1) || 0.01), 4);
    TV.mat.emissiveIntensity = 0.85; TV.t.needsUpdate = true;
  }

  let lastKey = '';
  function tick() {
    const h = tpHour(), wd = tpDay(), key = Math.floor(h * 12);   // 每 5 分鐘才重算
    if (key + '|' + wd === lastKey) return; lastKey = key + '|' + wd;
    GLOWS.forEach(L => { const on = L.when(h); L.m.material.emissiveIntensity = on ? 1.5 : 0; L.pool.material.opacity = on ? L.op : 0; });
    const meal = (h >= 11.75 && h < 13.25) || (h >= 17.75 && h < 19.5);
    MEAL.set.forEach(o => { o.visible = meal; }); MEAL.idle.forEach(o => { o.visible = !meal; });
    if (TV.t) drawTV(wd > 0 && wd < 6 && h >= 12 && h < 13.5, h);
  }

  R.norug = R.norug || new Set(); ['rest', 'dining', 'lounge6'].forEach(id => R.norug.add(id));
  R.deco = R.deco || {};
  const prevL = R.deco.lounge, prevD = R.deco.dining;
  R.deco.lounge = (r, g, h) => { T = h.T; H = h; if (r.id === 'rest') return buildRest(r, g); if (r.id === 'lounge6') return buildLounge(r, g); return prevL ? prevL(r, g, h) : false; };
  R.deco.dining = (r, g, h) => { if (r.id !== 'dining') return prevD ? prevD(r, g, h) : false; T = h.T; H = h; return buildDining(r, g); };
  R.zone({ id: 'lounge-floors', tick });
  R.lounge = { MEAL, GLOWS, TV };
})();
