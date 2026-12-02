/* B1 停車層細部寫實（2026-12-02 早，每日排程）：清水混凝土柱、柱上一氧化碳偵測器與速限牌、誘導式送風機、
 *   坡道底截水溝與坡道側緣、車位地面的長年停車污痕、柱腳接觸陰影
 *
 * 現實依據（2026-12-02 查）：
 * - 台灣地下停車場常用「誘導式送風機」（Jet fan / induction fan）：吊在車道上方的圓筒小風機，
 *   沿車道一台接一台把廢氣推向排風口，取代整片風管；平常低速、CO 濃度高時加速。
 * - 建築技術規則要求地下停車空間設 CO 偵測與通風連動；偵測器多裝在柱上離地約 1.5 m。
 * - 車道坡道底端（往下坡的盡頭）設截水溝＋鑄鐵格柵，擋住雨天從坡道流下來的水；坡道側緣漆黃黑斜紋。
 * - 柱子是清水混凝土（模板拼縫、繫結螺栓孔、輕微水漬），柱腳 1 m 內包防撞護角或漆黃黑帶。
 * - 長期停車的車位中間會有一塊較深的輪胎與滴油污痕。
 * 做法：大部分是一般網格交給 mergeStatic 合併；只有風機葉片要轉（keep）。不加即時光源。
 * 只掛在 B1 停車場房間（r.deco === 'parking'），在 b1-parking.js 之後跑。
 */
(function () {
  'use strict';
  const RZ = window.OFFICE_REALISM; if (!RZ) return;
  let T = null; const fans = []; const S = RZ.b1Detail = { built: false, fans: 0, speed: 0 };
  function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
  function rng(seed) { return () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function tex(c, H, srgb = true) { const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = (H.GFX && H.GFX.aniso) || 8; return t; }

  // 清水混凝土：一張 0.6×1.2 m 模板（貼圖 1 m 見方重複），拼縫、四個繫結孔、色差、水漬
  function concreteTex(H) {
    const [c, x] = canvas(512, 512), r = rng(41), W = 512;
    x.fillStyle = '#b3b1aa'; x.fillRect(0, 0, W, W);
    for (let i = 0; i < 14000; i++) { const v = 150 + r() * 60 | 0; x.fillStyle = `rgba(${v},${v - 2},${v - 6},.35)`; x.fillRect(r() * W, r() * W, 1.6, 1.6); }
    for (let i = 0; i < 40; i++) { const cx = r() * W, cy = r() * W, g = x.createRadialGradient(cx, cy, 2, cx, cy, 30 + r() * 70); g.addColorStop(0, `rgba(${r() < .5 ? '130,128,122' : '205,203,196'},.1)`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, W); }
    // 模板拼縫：每 0.6 m 一條直縫、每 1.2 m 一條橫縫（貼圖 1 m → 0.6 m ≈ 307 px）
    const pw = W * 0.6, ph = W * 1.2;
    x.strokeStyle = 'rgba(90,88,82,.55)'; x.lineWidth = 2;
    for (let px = 0; px <= W + pw; px += pw) { x.beginPath(); x.moveTo(px % W, 0); x.lineTo(px % W, W); x.stroke(); }
    for (let py = 0; py <= W; py += ph) { x.beginPath(); x.moveTo(0, py); x.lineTo(W, py); x.stroke(); }
    // 繫結螺栓孔（填砂漿的小圓點）
    for (let px = pw * 0.25; px < W; px += pw * 0.5) for (let py = ph * 0.2; py < W; py += ph * 0.3) { x.fillStyle = 'rgba(120,118,110,.9)'; x.beginPath(); x.arc(px, py, 5, 0, 7); x.fill(); x.fillStyle = 'rgba(200,198,190,.7)'; x.beginPath(); x.arc(px - 1, py - 1, 3, 0, 7); x.fill(); }
    // 由上往下的水漬
    for (let i = 0; i < 10; i++) { const sx = r() * W, g = x.createLinearGradient(0, 0, 0, W); g.addColorStop(0, 'rgba(105,102,96,.12)'); g.addColorStop(1, 'rgba(95,92,86,0)'); x.fillStyle = g; x.fillRect(sx, 0, 2 + r() * 6, W * (0.3 + r() * 0.6)); }
    const t = tex(c, H); t.wrapS = t.wrapT = T.RepeatWrapping; return t;
  }
  // 黃黑斜紋（坡道側緣、柱腳護角）
  function hazardTex(H) {
    const [c, x] = canvas(256, 64);
    for (let i = -2; i < 10; i++) { x.fillStyle = i % 2 ? '#f0c419' : '#1d1d1f'; x.beginPath(); x.moveTo(i * 32, 64); x.lineTo(i * 32 + 32, 64); x.lineTo(i * 32 + 64, 0); x.lineTo(i * 32 + 32, 0); x.closePath(); x.fill(); }
    x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(0, 0, 256, 6);
    const t = tex(c, H); t.wrapS = t.wrapT = T.RepeatWrapping; return t;
  }
  // 圓形軟陰影（柱腳、車位污痕都用這張，染色不同）
  function blobTex(H) {
    const [c, x] = canvas(128, 128), g = x.createRadialGradient(64, 64, 6, 64, 64, 62);
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.55, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128); return tex(c, H, false);
  }
  // 車位污痕：輪胎壓過的兩條帶＋中間滴油
  function stainTex(H) {
    const [c, x] = canvas(256, 256), r = rng(7);
    const band = (x0) => { const g = x.createLinearGradient(x0 - 22, 0, x0 + 22, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.5, 'rgba(20,18,16,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(x0 - 22, 20, 44, 216); };
    band(70); band(186);
    for (let i = 0; i < 9; i++) { const cx = 100 + r() * 56, cy = 60 + r() * 120, rr = 6 + r() * 20, g = x.createRadialGradient(cx, cy, 1, cx, cy, rr); g.addColorStop(0, 'rgba(15,14,12,.75)'); g.addColorStop(1, 'rgba(15,14,12,0)'); x.fillStyle = g; x.fillRect(cx - rr, cy - rr, rr * 2, rr * 2); }
    const fade = x.createLinearGradient(0, 0, 0, 256); fade.addColorStop(0, 'rgba(255,255,255,0)'); fade.addColorStop(.12, 'rgba(255,255,255,1)'); fade.addColorStop(.88, 'rgba(255,255,255,1)'); fade.addColorStop(1, 'rgba(255,255,255,0)');
    x.globalCompositeOperation = 'destination-in'; x.fillStyle = fade; x.fillRect(0, 0, 256, 256);
    return tex(c, H, false);
  }
  function signTex(H, draw) { const [c, x] = canvas(256, 256); draw(x); return tex(c, H); }

  function build(r, g, H) {
    T = H.T;
    const std = o => new T.MeshStandardMaterial(Object.assign({ roughness: 0.8, metalness: 0 }, o));
    const add = (geo, mat, x, y, z, shadow = false) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = true; m.raycast = () => {}; g.add(m); return m; };
    const concM = std({ map: concreteTex(H), roughness: 0.92 });
    const hazM = std({ map: hazardTex(H), roughness: 0.55 });
    const galv = std({ color: 0xbfc4c6, roughness: 0.38, metalness: 0.6 });
    const dark = std({ color: 0x2a2d30, roughness: 0.55, metalness: 0.4 });
    const blobM = new T.MeshBasicMaterial({ map: blobTex(H), color: 0x000000, transparent: true, opacity: 0.32, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    const stainM = new T.MeshBasicMaterial({ map: stainTex(H), transparent: true, opacity: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    const flat = (w, d, mat, x, z, y = 0.112) => { const m = add(new T.PlaneGeometry(w, d), mat, x, y, z); m.rotation.x = -Math.PI / 2; return m; };
    const sgn = r.sgn || 1, bzc = r.outZ + sgn * 1.8, bz1 = bzc + 2.2 * sgn, laneZ = (bz1 + (r.z1 - 1.3)) / 2;

    // 1) 柱：清水混凝土外殼（蓋在原本的奶油色圓角柱上，黃黑帶以上）、柱腳接觸陰影、CO 偵測器
    [-6, 6].forEach((dx, i) => {
      const x = r.cx + dx, z = r.inZ, h = 3.05 - 0.75;
      const geo = new T.BoxGeometry(0.72, h, 0.72), uv = geo.attributes.uv;
      for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * 0.72 + i * 0.37, uv.getY(k) * h);   // 貼圖 1 m 見方，照實際尺寸
      add(geo, concM, x, 0.75 + h / 2, z, true);
      flat(1.6, 1.6, blobM, x, z, 0.113);
      // CO 偵測器：白色小盒＋綠燈，朝車道那面
      const cz = z + 0.39 * (laneZ > z ? 1 : -1);
      add(new T.BoxGeometry(0.16, 0.2, 0.06), std({ color: 0xf2f1ec, roughness: 0.4 }), x + 0.18, 1.5, cz);
      add(new T.BoxGeometry(0.03, 0.03, 0.02), std({ color: 0x2aff8a, emissive: 0x2aff8a, emissiveIntensity: 1.4 }), x + 0.22, 1.56, cz + 0.035 * Math.sign(cz - z));
      add(new T.BoxGeometry(0.16, 0.06, 0.015), std({ map: signTex(H, x2 => { x2.fillStyle = '#f2f1ec'; x2.fillRect(0, 0, 256, 256); x2.fillStyle = '#333'; x2.font = 'bold 120px sans-serif'; x2.textAlign = 'center'; x2.fillText('CO', 128, 170); }) }), x + 0.18, 1.32, cz);
      // 速限 10（入口那根柱，朝車道）
      if (i === 1) {
        const sp = add(new T.CircleGeometry(0.24, 32), std({ map: signTex(H, x2 => { x2.fillStyle = '#ffffff'; x2.beginPath(); x2.arc(128, 128, 124, 0, 7); x2.fill(); x2.strokeStyle = '#d4232c'; x2.lineWidth = 26; x2.beginPath(); x2.arc(128, 128, 108, 0, 7); x2.stroke(); x2.fillStyle = '#111'; x2.font = 'bold 120px sans-serif'; x2.textAlign = 'center'; x2.fillText('10', 128, 170); }), roughness: 0.4 }), x, 2.5, cz + 0.01 * Math.sign(cz - z));
        if (cz < z) sp.rotation.y = Math.PI;
      }
    });

    // 2) 誘導式送風機：吊在車道上方，三台沿車道把廢氣往出口推（朝 -X，出入口在西端）
    const Y = 2.92, housing = std({ color: 0xd9dcdc, roughness: 0.45, metalness: 0.5 });
    const bladeM = std({ color: 0x3a3e42, roughness: 0.5, metalness: 0.4, side: T.DoubleSide });
    [0.22, 0.5, 0.78].forEach((u, i) => {
      const x = r.x0 + r.w * u, z = laneZ - 0.35;
      const hz = add(new T.CylinderGeometry(0.3, 0.3, 1.15, 24, 1, true), housing, x, Y, z); hz.rotation.z = Math.PI / 2; hz.material.side = T.DoubleSide;
      [-0.6, 0.6].forEach(dx => { const lip = add(new T.TorusGeometry(0.3, 0.025, 6, 24), galv, x + dx, Y, z); lip.rotation.y = Math.PI / 2; });
      // 進出風口格柵（同心圓＋十字）
      [-0.58, 0.58].forEach(dx => { [0.1, 0.2, 0.28].forEach(rr => { const ring = add(new T.TorusGeometry(rr, 0.008, 4, 20), dark, x + dx, Y, z); ring.rotation.y = Math.PI / 2; });
        add(new T.BoxGeometry(0.01, 0.58, 0.012), dark, x + dx, Y, z); add(new T.BoxGeometry(0.01, 0.012, 0.58), dark, x + dx, Y, z); });
      // 馬達＋葉片（會轉）
      add(new T.CylinderGeometry(0.1, 0.1, 0.3, 14), dark, x + 0.15, Y, z).rotation.z = Math.PI / 2;
      const rot = new T.Group(); rot.position.set(x - 0.1, Y, z); rot.userData.keep = true; g.add(rot);
      for (let b = 0; b < 6; b++) { const bl = new T.Mesh(new T.PlaneGeometry(0.22, 0.1), bladeM); bl.position.set(0, Math.cos(b / 6 * Math.PI * 2) * 0.15, Math.sin(b / 6 * Math.PI * 2) * 0.15); bl.rotation.set(b / 6 * Math.PI * 2 + 0.5, Math.PI / 2, 0); bl.userData.keep = true; rot.add(bl); }
      fans.push(rot);
      // 吊架：兩支螺桿＋防震座
      [-0.35, 0.35].forEach(dx => { add(new T.CylinderGeometry(0.012, 0.012, 0.3, 6), galv, x + dx, Y + 0.42, z); add(new T.BoxGeometry(0.16, 0.04, 0.5), galv, x + dx, Y + 0.3, z); });
      void i;
    });

    // 3) 坡道：底端截水溝＋格柵（橫跨車道），坡道兩側黃黑斜紋側緣
    const rx = r.x0 + 1.95;
    add(new T.BoxGeometry(0.32, 0.03, 3.3), std({ color: 0x1a1b1c, roughness: 0.9 }), rx, 0.105, laneZ);
    const grate = std({ map: signTex(H, x2 => { x2.fillStyle = '#3d3a36'; x2.fillRect(0, 0, 256, 256); x2.fillStyle = '#0b0b0b'; for (let i = 10; i < 256; i += 18) x2.fillRect(i, 14, 9, 228); }), roughness: 0.5, metalness: 0.5 });
    grate.map.wrapT = T.RepeatWrapping; grate.map.repeat.set(1, 8);
    flat(0.3, 3.2, grate, rx, laneZ, 0.123);
    [-1, 1].forEach(s => { const cb = add(new T.BoxGeometry(1.8, 0.12, 0.12), hazM, r.x0 + 0.95, 0.24, laneZ + s * 1.62, true); cb.rotation.z = -0.18; });

    // 4) 車位地面：長年停車的輪胎帶與滴油（每格中間）
    for (let k = 0; k < 6; k++) { const x = r.x0 + 1 + k * 4.3 + 2.15; const m = flat(2.6, 3.8, stainM, x, bzc, 0.1125); m.rotation.z = Math.PI / 2 * 0; m.material.opacity = 0.42 + (k % 3) * 0.06; }
    S.built = true; S.fans = fans.length;
  }

  RZ.zone({
    id: 'b1-detail', floor_tag: 'B1',
    room(r, g, fl, fi, H) { if (r.deco === 'parking' && !S.built) build(r, g, H); },
    tick(t, dt, focus) {
      if (!fans.length) return;
      // 平常低速；早上 8–10 點、傍晚 17:30–19:30 車子進出多（CO 偏高）時高速
      const O = window.__office, ms = O && O.WCLK ? O.WCLK.ms : Date.now(), hr = ((ms / 3600e3 + 8) % 24 + 24) % 24;
      const busy = (hr > 8 && hr < 10) || (hr > 17.5 && hr < 19.5);
      const C = RZ.ctx, B1 = C && C.FLOORS ? C.FLOORS.findIndex(f => f.tag === 'B1') : -1;
      if (focus !== B1) return;   // 看不到 B1 就不轉，省 CPU
      S.speed = busy ? 14 : 6;
      fans.forEach((f, i) => { f.rotation.x += dt * S.speed * (1 + i * 0.03); });
    },
  });
})();
