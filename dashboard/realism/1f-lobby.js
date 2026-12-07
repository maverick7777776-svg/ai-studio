/* 1F 接待大廳：照真實企業大廳做法補齊（2026-12-07 晚，每日排程）
 *
 * 現實依據：
 * - 商辦大廳地面多用大板磁磚或水磨石（120×60 cm、細縫 2–3 mm、拋光或半拋），耐磨又能映出燈光；木地板留給洽談區。
 * - 入口內側一定有「刮泥墊」：嵌入式鋁格柵＋刷毛條，長度 1.5–3 m，雨天把水和砂擋在門口。
 *   台灣大樓雨天會在門內擺「雨傘套機」和傘架，地面濕滑時立黃色「小心地滑」警示牌。
 * - 訪客流程：自助報到機（掃 QR 或刷證件、印臨時訪客證）、櫃台後方是接待人員的螢幕（訪客名單），
 *   靠電梯方向立「樓層索引」看板；等候區靠牆設座椅，常與植栽槽結合。
 * - 挑高大廳的主燈常用大型環形 LED 吊燈（直徑 2.5–4 m，三點鋼索懸吊），抛光地面會映出一圈光。
 * 時間與天氣：吊燈與櫃台燈依時段調亮；window.WEATHER 下雨時才擺出警示牌、傘架插滿傘。
 * 做法：固定物件交給 mergeStatic 合併；會開關的（警示牌、傘、螢幕）設 keep；接觸陰影用一個實例。
 */
(function () {
  'use strict';
  const R = window.OFFICE_REALISM; if (!R) return;
  let T = null, G = null;
  const S = R.lobby1 = { built: false, wet: -1, on: -1 };
  const Y0 = 0.125, PI = Math.PI;
  const tpMs = () => { const O = window.__office; return (O && O.WCLK ? O.WCLK.ms : Date.now()) + 8 * 3600e3; };
  const MS = new Map(); const std = o => { const k = JSON.stringify(o); if (!MS.has(k)) MS.set(k, new T.MeshStandardMaterial(Object.assign({ roughness: 0.6, metalness: 0 }, o))); return MS.get(k); };
  const GC = new Map(); const bg = (w, h, d) => { const k = w + ',' + h + ',' + d; if (!GC.has(k)) GC.set(k, new T.BoxGeometry(w, h, d)); return GC.get(k); };
  const box = (w, h, d, m, x, y, z, cast = true, par = G) => { const o = new T.Mesh(bg(w, h, d), m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; par.add(o); return o; };
  const cyl = (r1, r2, h, m, x, y, z, seg = 14, par = G) => { const o = new T.Mesh(new T.CylinderGeometry(r1, r2, h, seg), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; par.add(o); return o; };
  const grp = (x, z, ry = 0, y = Y0) => { const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; G.add(g); return g; };
  function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; if (draw) draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData = { c }; return t; }
  const font = (x, px, wt = 800) => { x.font = `${wt} ${px}px "Noto Sans TC",sans-serif`; };
  const plane = (w, h, mat, x, y, z, ry = 0, par = G) => { const o = new T.Mesh(new T.PlaneGeometry(w, h), mat); o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = false; par.add(o); return o; };
  const glowMats = [], poolMats = [];
  const glow = (col, k) => { const m = new T.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: k, roughness: 0.4 }); m.userData.keep = true; glowMats.push([m, k]); return m; };
  const BLOBS = []; const blob = (x, z, sx, sz) => BLOBS.push([x, z, sx, sz]);
  const radial = (stops, n = 128) => canvasTex(n, n, (x) => { const gr = x.createRadialGradient(n / 2, n / 2, 1, n / 2, n / 2, n / 2 - 1); stops.forEach(([o, s]) => gr.addColorStop(o, s)); x.fillStyle = gr; x.fillRect(0, 0, n, n); });

  /* 大板磁磚地面（120×60 cm 錯縫、淡灰白帶細紋，半拋光：會映出環境與燈） */
  function stoneFloor(r) {
    const W = 1024, Hh = 512, ppm = 128;   // 一張貼圖 = 8 m × 4 m
    const t = canvasTex(W, Hh, (x) => {
      x.fillStyle = '#d3cdc2'; x.fillRect(0, 0, W, Hh);
      for (let row = 0; row < Hh / (0.6 * ppm); row++) for (let col = -1; col < W / (1.2 * ppm) + 1; col++) {
        const x0 = col * 1.2 * ppm + (row % 2) * 0.6 * ppm, y0 = row * 0.6 * ppm, tint = 212 + ((row * 7 + col * 13) % 11) - 5;
        x.fillStyle = `rgb(${tint},${tint - 3},${tint - 9})`; x.fillRect(x0 + 1, y0 + 1, 1.2 * ppm - 2, 0.6 * ppm - 2);
        for (let k = 0; k < 3; k++) { x.strokeStyle = `rgba(150,145,138,${0.05 + Math.random() * 0.07})`; x.lineWidth = 0.6 + Math.random(); x.beginPath(); let px = x0 + Math.random() * 1.2 * ppm, py = y0 + Math.random() * 0.6 * ppm; x.moveTo(px, py); for (let s = 0; s < 6; s++) { px += (Math.random() - 0.3) * 30; py += (Math.random() - 0.5) * 14; x.lineTo(px, py); } x.stroke(); }
      }
      x.fillStyle = 'rgba(160,155,148,.9)'; for (let row = 0; row <= Hh / (0.6 * ppm); row++) x.fillRect(0, row * 0.6 * ppm - 1, W, 2);
      for (let row = 0; row < Hh / (0.6 * ppm); row++) for (let col = -1; col < W / (1.2 * ppm) + 1; col++) x.fillRect(col * 1.2 * ppm + (row % 2) * 0.6 * ppm - 1, row * 0.6 * ppm, 2, 0.6 * ppm);
    });
    t.wrapS = t.wrapT = T.RepeatWrapping; const w = r.w - 0.3, d = r.d - 0.3; t.repeat.set(w / 8, d / 4);
    const m = new T.MeshPhysicalMaterial({ map: t, color: 0xe8e4dc, roughness: 0.14, metalness: 0, clearcoat: 0.7, clearcoatRoughness: 0.06, envMapIntensity: 1.3 }); m.userData.real = true;
    const o = new T.Mesh(new T.PlaneGeometry(w, d), m); o.rotation.x = -PI / 2; o.position.set(r.cx, 0.1165, r.cz); o.receiveShadow = true; o.castShadow = false; G.add(o);
  }

  function build(r, g) {
    G = g; S.built = true;
    const { x0, x1, z0, z1, cx, cz } = r, outZ = r.outZ, sgn = r.sgn;   // 前排：sgn=-1，外牆（正門）在 z1
    const blk = std({ color: 0x1d1e21, roughness: 0.4, metalness: 0.6 }), steel = std({ color: 0xa7acb2, roughness: 0.3, metalness: 0.85 }), alu = std({ color: 0x8e9399, roughness: 0.45, metalness: 0.8 }),
      oak = std({ color: 0xb58a5c, roughness: 0.55 }), white = std({ color: 0xf2f1ed, roughness: 0.45 }), yellow = std({ color: 0xf2c21b, roughness: 0.5 }), soil = std({ color: 0x3a2e24, roughness: 1 }),
      leafA = std({ color: 0x4d6e3f, roughness: 0.8 }), leafB = std({ color: 0x6f8f4e, roughness: 0.8 });
    stoneFloor(r);
    const doorX = 0, wallZ = z1 - 0.1;
    // 入口刮泥墊：鋁格柵＋刷毛條（嵌入地面，跟地磚齊平）
    { const mw = 2.2, md = 1.7, mz = wallZ - md / 2 - 0.05;
      const mt = canvasTex(256, 200, (x, w, h) => { x.fillStyle = '#2d2f31'; x.fillRect(0, 0, w, h); for (let i = 0; i < w; i += 9) { x.fillStyle = '#8e9399'; x.fillRect(i, 0, 3, h); x.fillStyle = i % 18 ? '#3b3f44' : '#4a3f35'; x.fillRect(i + 3, 0, 6, h); } });
      const mm = new T.MeshStandardMaterial({ map: mt, roughness: 0.9, metalness: 0.2 }); const o = plane(mw, md, mm, doorX, 0.118, mz); o.rotation.x = -PI / 2; o.receiveShadow = true;
      box(mw + 0.04, 0.004, 0.03, alu, doorX, 0.118, mz - md / 2, false); box(mw + 0.04, 0.004, 0.03, alu, doorX, 0.118, mz + md / 2, false); }
    // 雨傘套機＋傘架（門內左側）
    const ux = doorX - 1.85, uz = wallZ - 0.45;
    { const c = grp(ux, uz, PI); box(0.34, 0.95, 0.3, std({ color: 0x2f5f8f, roughness: 0.4, metalness: 0.3 }), 0, 0.475, 0, true, c); box(0.22, 0.08, 0.06, blk, 0, 0.85, 0.16, false, c); box(0.28, 0.14, 0.012, white, 0, 0.62, 0.156, false, c); blob(ux, uz, 0.45, 0.4); }
    const stand = grp(ux + 0.55, uz); cyl(0.17, 0.17, 0.55, steel, 0, 0.275, 0, 20, stand); blob(ux + 0.55, uz, 0.42, 0.42);
    S.umb = []; const uc = [0x1f2a44, 0x7b2d2a, 0x2f2f33, 0x3e5b45, 0xd8b26a, 0x51606b];
    for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2, u = new T.Group(); u.position.set(Math.cos(a) * 0.08, 0, Math.sin(a) * 0.08); u.rotation.set(Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12); const sh = cyl(0.006, 0.006, 0.85, blk, 0, 0.5, 0, 6, u); const cl = cyl(0.035, 0.012, 0.45, std({ color: uc[i], roughness: 0.6 }), 0, 0.82, 0, 10, u); const hd = new T.Mesh(new T.TorusGeometry(0.035, 0.008, 6, 12, PI), blk); hd.position.y = 1.08; u.add(hd); u.userData.keep = true; [sh, cl].forEach(m => { m.userData.keep = true; }); stand.add(u); S.umb.push(u); }
    // 小心地滑警示牌（只在下雨時出現）
    { const c = grp(doorX - 2.15, wallZ - 1.55, 0.5); const st = canvasTex(128, 200, (x, w, h) => { x.fillStyle = '#f2c21b'; x.fillRect(0, 0, w, h); x.fillStyle = '#1d1e21'; font(x, 26); x.textAlign = 'center'; x.fillText('小心地滑', w / 2, 46); x.beginPath(); x.moveTo(w / 2, 70); x.lineTo(w / 2 + 40, 140); x.lineTo(w / 2 - 40, 140); x.closePath(); x.lineWidth = 6; x.stroke(); font(x, 18, 600); x.fillText('CAUTION', w / 2, 180); });
      const sm = new T.MeshStandardMaterial({ map: st, roughness: 0.5 }); sm.userData.keep = true;
      [-1, 1].forEach(s => { const p = new T.Mesh(new T.PlaneGeometry(0.3, 0.62), [sm][0]); p.position.set(0, 0.31, s * 0.1); p.rotation.x = s * 0.17; if (s < 0) p.rotation.y = PI; p.material.side = T.DoubleSide; c.add(p); });
      c.userData.keep = true; c.traverse(o => { o.userData.keep = true; }); S.wetSign = c; }
    // 自助報到機（門內左側往裡）：立柱＋斜螢幕＋證件感應區＋出證口
    { const kx = doorX - 2.1, kz = wallZ - 2.9, c = grp(kx, kz, PI * 0.88);
      box(0.42, 0.04, 0.36, blk, 0, 0.02, 0, true, c); box(0.16, 1.0, 0.12, white, 0, 0.52, 0, true, c); const hd = box(0.46, 0.34, 0.07, white, 0, 1.15, 0.03, true, c); hd.rotation.x = -0.35;
      const kt = canvasTex(256, 180, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#20324a'); gr.addColorStop(1, '#0f1824'); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.fillStyle = '#f4ecdc'; font(x, 22); x.fillText('訪客報到', 16, 36); font(x, 14, 500); x.fillStyle = '#b9c6d6'; x.fillText('掃描邀請 QR 或出示證件', 16, 62); x.fillStyle = '#fff'; x.fillRect(16, 78, 78, 78); x.fillStyle = '#111'; for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) if ((i * 7 + j * 3 + i * j) % 3 === 0 || (i < 3 && j < 3) || (i > 5 && j < 3) || (i < 3 && j > 5)) x.fillRect(19 + i * 8, 81 + j * 8, 8, 8); x.fillStyle = '#8fd3a8'; font(x, 14, 600); x.fillText('臨時訪客證由下方取出', 108, 120); });
      const km = new T.MeshStandardMaterial({ map: kt, emissive: 0xffffff, emissiveMap: kt, emissiveIntensity: 0.75, roughness: 0.25 }); km.userData.keep = true; glowMats.push([km, 0.75]);
      const sc = plane(0.4, 0.28, km, 0, 1.15, 0.068, 0, c); sc.rotation.x = -0.35; box(0.14, 0.012, 0.1, blk, 0, 0.96, 0.08, false, c); box(0.16, 0.01, 0.01, blk, 0, 0.78, 0.065, false, c); blob(kx, kz, 0.5, 0.45); }
    // 櫃台後：接待人員雙螢幕（面向櫃台內側＝外牆方向）、訪客證印表機、簽到平板
    const kz2 = outZ + sgn * 1.4, kx2 = cx - 1.5, topY = 1.2;
    S.scr = [];
    [-1.0, 1.4].forEach((o, i) => { const c = grp(kx2 + o, kz2 - sgn * 0.25, PI, topY); box(0.16, 0.012, 0.12, blk, 0, 0.006, 0, false, c); box(0.025, 0.25, 0.025, blk, 0, 0.13, -0.03, false, c); box(0.54, 0.32, 0.02, blk, 0, 0.36, 0, false, c);
      const t = canvasTex(256, 150), m = new T.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.8, roughness: 0.3 }); m.userData.keep = true; plane(0.51, 0.29, m, 0, 0.36, 0.011, 0, c); S.scr.push({ t, i }); });
    box(0.3, 0.14, 0.26, white, kx2 + 0.25, topY + 0.07, kz2 - sgn * 0.3); box(0.22, 0.01, 0.16, blk, kx2 + 0.25, topY + 0.145, kz2 - sgn * 0.3, false);
    { const tb = grp(kx2 - 2.4, kz2 + sgn * 0.35, 0.25, topY); box(0.06, 0.08, 0.06, steel, 0, 0.04, 0, false, tb); const sc = box(0.26, 0.18, 0.012, blk, 0, 0.17, 0, false, tb); sc.rotation.x = -0.5; }
    blob(kx2, kz2, 6.8, 1.4);
    // 樓層索引看板（靠電梯側，往內走就看得到）
    { const dx = x0 + 0.55, dz = z0 + 1.6, c = grp(dx, dz, PI / 2);
      box(0.7, 1.9, 0.08, std({ color: 0x23262b, roughness: 0.35, metalness: 0.5 }), 0, 0.95, 0, true, c); box(0.74, 0.06, 0.3, blk, 0, 0.03, 0, true, c);
      const t = canvasTex(256, 640); const m = new T.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.55, roughness: 0.35 }); m.userData.keep = true; glowMats.push([m, 0.55]); plane(0.62, 1.55, m, 0, 1.05, 0.041, 0, c); S.dir = t; blob(dx, dz, 0.45, 0.85); }
    // 等候區：西牆的木座椅＋植栽槽（座高 45 cm、植栽槽高 60 cm）
    { const bx = x0 + 0.5, bz0 = z0 + 3.2, L = 3.0;
      box(0.5, 0.05, L, oak, bx, Y0 + 0.43, bz0 + L / 2); for (let i = 0; i < 12; i++) box(0.5, 0.012, 0.02, std({ color: 0x8c6a46, roughness: 0.6 }), bx, Y0 + 0.456, bz0 + 0.15 + i * 0.245, false);
      [0.2, L / 2, L - 0.2].forEach(o => box(0.44, 0.41, 0.06, blk, bx, Y0 + 0.205, bz0 + o));
      const px = bx, pz = bz0 + L + 0.55; box(0.6, 0.6, 1.0, std({ color: 0x3a3c3f, roughness: 0.6, metalness: 0.2 }), px, Y0 + 0.3, pz); box(0.52, 0.02, 0.92, soil, px, Y0 + 0.6, pz, false);
      for (let k = 0; k < 18; k++) { const b = new T.Mesh(new T.ConeGeometry(0.05, 0.5 + (k % 4) * 0.12, 5), k % 2 ? leafA : leafB); b.position.set(px - 0.2 + (k % 3) * 0.2, Y0 + 0.85 + (k % 4) * 0.05, pz - 0.38 + Math.floor(k / 3) * 0.15); b.rotation.set((k % 3 - 1) * 0.25, 0, (k % 2 - 0.5) * 0.3); b.castShadow = true; G.add(b); }
      blob(bx, bz0 + L / 2, 0.75, L + 0.2); blob(px, pz, 0.8, 1.2); }
    // 主燈：雙環 LED 吊燈（Ø3.2 m＋Ø2.0 m），三點鋼索吊在沙盤上方；拋光地面映出一圈光
    { const sx = 4.4, sz = 4.6, ring = (rad, y, k) => { const m = new T.Mesh(new T.TorusGeometry(rad, 0.035, 10, 96), glow(0xfff4e2, k)); m.rotation.x = PI / 2; m.position.set(sx, y, sz); m.castShadow = false; m.userData.keep = true; G.add(m);
        const rim = new T.Mesh(new T.TorusGeometry(rad, 0.022, 8, 96), std({ color: 0xd9d6cf, roughness: 0.35, metalness: 0.6 })); rim.rotation.x = PI / 2; rim.position.set(sx, y + 0.04, sz); rim.castShadow = false; G.add(rim); };
      ring(1.6, 3.15, 1.6); ring(1.0, 2.9, 1.3);
      [0, 1, 2].forEach(i => { const a = i / 3 * PI * 2 + 0.3; cyl(0.003, 0.003, 1.2, blk, sx + Math.cos(a) * 1.6, 3.8, sz + Math.sin(a) * 1.6, 4).castShadow = false; cyl(0.003, 0.003, 0.3, blk, sx + Math.cos(a) * 1.0, 3.05, sz + Math.sin(a) * 1.0, 4).castShadow = false; });
      const rt = radial([[0, 'rgba(255,255,255,0)'], [0.62, 'rgba(255,255,255,0)'], [0.78, 'rgba(255,255,255,.9)'], [0.86, 'rgba(255,255,255,.25)'], [1, 'rgba(255,255,255,0)']], 256);
      const rm = new T.MeshBasicMaterial({ map: rt, color: 0xffe6c4, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, toneMapped: false }); poolMats.push([rm, 0.3]);
      [[1.6, 0.3], [1.0, 0.22]].forEach(([rad]) => { const o = plane(rad * 2.4, rad * 2.4, rm, sx, 0.119, sz); o.rotation.x = -PI / 2; o.userData.keep = true; o.renderOrder = 2; });
      const pt = radial([[0, 'rgba(255,255,255,.9)'], [0.5, 'rgba(255,255,255,.35)'], [1, 'rgba(255,255,255,0)']]);
      const pm = new T.MeshBasicMaterial({ map: pt, color: 0xffd9a8, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, toneMapped: false }); poolMats.push([pm, 0.2]);
      const p2 = plane(7.4, 2.6, pm, kx2, 0.119, kz2 - sgn * 0.9); p2.rotation.x = -PI / 2; p2.userData.keep = true; p2.renderOrder = 2; }   // 櫃台前的燈光
    // 接觸陰影：既有家具（沙盤桌、沙發、茶几）也補上
    blob(4.4, 4.6, 3.4, 2.4); const sfx = cx + 5.3; blob(sfx, cz - 1.6, 2.4, 1.0); blob(sfx, cz + 1.6, 2.4, 1.0); blob(sfx, cz, 1.8, 1.0);
    flushBlobs();
  }
  function flushBlobs() {
    const tex = radial([[0, 'rgba(0,0,0,1)'], [0.55, 'rgba(0,0,0,.55)'], [1, 'rgba(0,0,0,0)']]);
    const m = new T.MeshBasicMaterial({ map: tex, color: 0x000000, transparent: true, opacity: 0.38, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    const o = new T.InstancedMesh(new T.PlaneGeometry(1, 1), m, BLOBS.length), M4 = new T.Matrix4(), Q = new T.Quaternion().setFromEuler(new T.Euler(-PI / 2, 0, 0)), V = new T.Vector3(), SC = new T.Vector3();
    BLOBS.forEach(([x, z, sx, sz], i) => o.setMatrixAt(i, M4.compose(V.set(x, 0.1185, z), Q, SC.set(sx * 1.25, sz * 1.25, 1))));
    o.userData.keep = true; o.castShadow = false; o.raycast = () => {}; o.renderOrder = 1; G.add(o); o.computeBoundingSphere(); S.blobs = BLOBS.length;
  }

  /* ---------- 畫面 ---------- */
  function drawDir() {
    const F = R.ctx && R.ctx.FLOORS; if (!F || !S.dir) return false;
    const x = S.dir.userData.c.getContext('2d'), W = 256, Hh = 640; x.fillStyle = '#16191e'; x.fillRect(0, 0, W, Hh);
    x.fillStyle = '#e8c36a'; font(x, 26); x.fillText('樓層索引', 20, 44); x.fillStyle = '#5b6573'; font(x, 13, 500); x.fillText('FLOOR DIRECTORY', 20, 66);
    const list = F.slice().reverse(); const rowH = (Hh - 90) / list.length;
    list.forEach((f, i) => { const y = 92 + i * rowH; x.fillStyle = i % 2 ? '#1b1f25' : '#16191e'; x.fillRect(0, y, W, rowH); x.fillStyle = '#e9e4d8'; font(x, 20); x.fillText(f.tag || '', 18, y + rowH * 0.62); x.fillStyle = '#b9c2cc'; font(x, 15, 600); x.fillText(String(f.name || '').slice(0, 9), 78, y + rowH * 0.62); });
    S.dir.needsUpdate = true; return true;
  }
  function drawScr(s, ms) {
    const x = s.t.userData.c.getContext('2d'), W = 256, Hh = 150, d = new Date(ms), h = d.getUTCHours(), mi = d.getUTCMinutes();
    x.fillStyle = '#f4f6f8'; x.fillRect(0, 0, W, Hh); x.fillStyle = '#2f4a6b'; x.fillRect(0, 0, W, 24); x.fillStyle = '#fff'; font(x, 13); x.fillText(s.i ? '門禁與電梯' : '今日訪客', 8, 17); x.textAlign = 'right'; x.fillText(String(h).padStart(2, '0') + ':' + String(mi).padStart(2, '0'), W - 8, 17); x.textAlign = 'left';
    font(x, 12, 600);
    if (!s.i) { const day = Math.floor(ms / 864e5), names = ['送貨・冷鏈', '面試', '客戶簡報', '維修廠商', '快遞', '合作夥伴', '稽核', '講座來賓']; for (let k = 0; k < 5; k++) { const t0 = 9 + ((day * 7 + k * 5) % 8) + k * 0.1, done = h + mi / 60 > t0 + 0.5; x.fillStyle = done ? '#8a939e' : '#1d2733'; x.fillText(`${String(Math.floor(t0)).padStart(2, '0')}:${k % 2 ? '30' : '00'}  ${names[(day + k * 3) % names.length]}  ${done ? '已離開' : h + mi / 60 > t0 ? '已報到' : '預約'}`, 8, 44 + k * 21); } }
    else { const O = window.__office, L = O && O.LIFT; x.fillStyle = '#1d2733'; x.fillText('閘門：正常　讀卡機：12/12 在線', 8, 46); x.fillText(`電梯：${L && L.car ? '運轉中' : '待命'}`, 8, 68); x.fillText(`天氣：${(window.WEATHER && window.WEATHER.rain > 0.05) ? '下雨，已放傘套機' : '無雨'}`, 8, 90); x.fillText('消防：無異常', 8, 112); }
    s.t.needsUpdate = true;
  }

  R.zone({
    id: 'lobby-1f', floor_tag: '1F',
    room(r, g, fl, fi, H) { if (r.id !== 'lobby' || S.built) return; T = H.T; build(r, g); },
    tick(t, dt, focus) {
      if (!S.built) return;
      if (!S.dirDone) S.dirDone = drawDir();
      const W = window.WEATHER, wet = W && (W.rain > 0.05 || /rain|storm|typhoon|雨/.test(String(W.cond || ''))) ? 1 : 0;
      if (wet !== S.wet) { S.wet = wet; if (S.wetSign) S.wetSign.visible = !!wet; (S.umb || []).forEach((u, i) => { u.visible = wet ? true : i < 2; }); }
      const ms = tpMs(), d = new Date(ms), hr = d.getUTCHours() + d.getUTCMinutes() / 60, mk = Math.floor(ms / 60e3);
      const on = hr >= 6.5 && hr < 23 ? (hr >= 17 || hr < 7.5 ? 1 : 0.6) : 0.25;   // 大廳夜間保全時段留低照度
      if (on !== S.on) { S.on = on; glowMats.forEach(([m, k]) => { m.emissiveIntensity = k * (0.5 + on * 0.5); }); poolMats.forEach(([m, k]) => { m.opacity = k * on; }); }
      if (mk !== S.mk) { S.mk = mk; (S.scr || []).forEach(s => drawScr(s, ms)); }
    },
  });
})();
