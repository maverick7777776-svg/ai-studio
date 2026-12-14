/* B2 機房層：防潮燈具、管線支架與吊架、接觸陰影、地面禁區標線（2026-12-14 早，每日排程）
 *
 * 現實依據（查大樓機房的施工與管理做法）：
 * - 機房照明：潮濕、有水的機房用「防潮燈」（IP65 密閉燈殼＋乳白擋板），掛在 C 型鋼（立體鋼架）或吊鏈上，
 *   燈排在走道正上方、避開管線，平均照度約 200 lux；燈具平常跟著值班時間開，另有獨立的緊急照明。
 * - 管線支撐：落地的大管每 1.5～3 m 一座「落地管架」（底板以膨脹螺栓固定在地上＋立柱＋管鞍與 U 型螺栓），
 *   高處的管線用「全牙吊桿＋吊環」吊在樓板下；消防管的吊架另外標紅色。
 * - 地面標線：變壓器、消防幫浦控制盤、配電盤前面要留操作空間，用黃黑斜線標「禁止堆放」；
 *   發電機旁放化學品「吸油棉組（spill kit）」，柴油漏了先圍堵再吸附。
 * 效能（§5）：燈具、管架、吊桿都用共用材質交給 mergeStatic 併掉；接觸陰影整層一個 InstancedMesh；
 * 燈下光暈共用一個材質。
 */
(function () {
  'use strict';
  const R = window.OFFICE_REALISM; if (!R) return;
  let T = null, G = null;
  const S = R.b2light = { built: 0, blobs: 0, key: '', fixtures: 0, supports: 0 };
  const PI = Math.PI, SLAB = 3.55;
  const tpMs = () => { const O = window.__office; return (O && O.WCLK ? O.WCLK.ms : Date.now()) + 8 * 3600e3; };
  const MS = new Map(); const std = o => { const k = JSON.stringify(o); if (!MS.has(k)) MS.set(k, new T.MeshStandardMaterial(Object.assign({ roughness: 0.6, metalness: 0 }, o))); return MS.get(k); };
  const GC = new Map(); const bg = (w, h, d) => { const k = w + ',' + h + ',' + d; if (!GC.has(k)) GC.set(k, new T.BoxGeometry(w, h, d)); return GC.get(k); };
  const CG = new Map(); const cg = (r, h, s) => { const k = r + ',' + h + ',' + s; if (!CG.has(k)) CG.set(k, new T.CylinderGeometry(r, r, h, s)); return CG.get(k); };
  const box = (w, h, d, m, x, y, z, cast = false) => { const o = new T.Mesh(bg(w, h, d), m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; G.add(o); return o; };
  const rod = (r, h, m, x, y, z, s = 6) => { const o = new T.Mesh(cg(r, h, s), m); o.position.set(x, y, z); o.castShadow = false; o.receiveShadow = true; G.add(o); return o; };
  const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  const radial = stops => canvasTex(128, 128, x => { const gr = x.createRadialGradient(64, 64, 1, 64, 64, 63); stops.forEach(([o, s]) => gr.addColorStop(o, s)); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); });

  let M = null;
  function mats() {
    if (M) return M;
    const lit = new T.MeshStandardMaterial({ color: 0xf4f6f8, emissive: 0xf2f6ff, emissiveIntensity: 0.05, roughness: 0.35 }); lit.userData.keepColor = true;
    const pool = new T.MeshBasicMaterial({ map: radial([[0, 'rgba(255,255,255,1)'], [0.5, 'rgba(255,255,255,.4)'], [1, 'rgba(255,255,255,0)']]), color: 0xeef3ff, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, toneMapped: false });
    const hatch = canvasTex(256, 128, (x, w, h) => { x.fillStyle = '#1d1f22'; x.fillRect(0, 0, w, h); x.fillStyle = '#f0c419'; for (let i = -h; i < w; i += 32) { x.beginPath(); x.moveTo(i, h); x.lineTo(i + 16, h); x.lineTo(i + 16 + h, 0); x.lineTo(i + h, 0); x.fill(); } x.fillStyle = '#1d1f22'; x.fillRect(64, 40, 128, 48); x.fillStyle = '#f0c419'; x.font = '800 30px "Noto Sans TC",sans-serif'; x.textAlign = 'center'; x.fillText('禁止堆放', 128, 76); });
    M = {
      lit, pool,
      housing: std({ color: 0xe9ebe8, roughness: 0.5 }),                       // 防潮燈燈殼（PC 白）
      strut: std({ color: 0x9ea4aa, metalness: 0.75, roughness: 0.4 }),       // 熱浸鍍鋅 C 型鋼、吊桿
      fireRod: std({ color: 0xc8202a, metalness: 0.3, roughness: 0.45 }),     // 消防管吊架標紅
      plate: std({ color: 0x7d8388, metalness: 0.6, roughness: 0.5 }),
      hatch: new T.MeshStandardMaterial({ map: hatch, roughness: 0.7 }),
      spill: std({ color: 0xf0c419, roughness: 0.45 }), spillLid: std({ color: 0x1d1f22, roughness: 0.6 }),
    };
    M.hatch.userData.keepColor = true;
    return M;
  }
  const BLOBS = []; const blob = (x, z, sx, sz, k = 1) => BLOBS.push([x, z, sx, sz, k]);

  /* 防潮燈：1.25 m 長、乳白擋板朝下，兩條吊鏈到 C 型鋼 */
  function vaporLight(x, z, y = 2.9, alongX = true) {
    const m = mats(), L = 1.25, w = alongX ? L : 0.12, d = alongX ? 0.12 : L;
    box(w, 0.09, d, m.housing, x, y, z);
    box(alongX ? L - 0.06 : 0.1, 0.012, alongX ? 0.1 : L - 0.06, m.lit, x, y - 0.05, z);
    [-1, 1].forEach(s => rod(0.006, SLAB - y, m.strut, alongX ? x + s * 0.5 : x, (SLAB + y) / 2, alongX ? z : z + s * 0.5, 4));
    const p = new T.Mesh(new T.PlaneGeometry(alongX ? 3.2 : 2.2, alongX ? 2.2 : 3.2), m.pool); p.rotation.x = -PI / 2; p.position.set(x, 0.14, z); p.renderOrder = 2; p.raycast = () => {}; G.add(p);
    S.fixtures++;
  }
  /* 落地管架：底板＋膨脹螺栓＋立柱＋管鞍（頂到管底） */
  function stand(x, z, pipeY, r, fire = false, alongX = true) {
    const m = mats(), top = pipeY - r;
    box(0.22, 0.012, 0.22, m.plate, x, 0.136, z);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => rod(0.008, 0.02, m.strut, x + a * 0.08, 0.15, z + b * 0.08, 6));
    box(0.06, top - 0.14, 0.06, fire ? m.fireRod : m.strut, x, (top + 0.14) / 2, z);
    box(alongX ? 0.08 : r * 2 + 0.08, 0.03, alongX ? r * 2 + 0.08 : 0.08, m.plate, x, top - 0.015, z);
    const u = new T.Mesh(new T.TorusGeometry(r + 0.012, 0.006, 4, 12, PI), m.strut); u.position.set(x, pipeY, z); u.rotation.y = alongX ? PI / 2 : 0; G.add(u);
    blob(x, z, 0.32, 0.32, 0.8); S.supports++;
  }
  /* 吊架：全牙吊桿＋吊環，從樓板吊住高處管線 */
  function hanger(x, z, pipeY, r, fire = false) {
    const m = mats(); rod(0.008, SLAB - pipeY - r, fire ? m.fireRod : m.strut, x, (SLAB + pipeY + r) / 2, z, 5);
    const ring = new T.Mesh(new T.TorusGeometry(r + 0.012, 0.007, 4, 14), fire ? m.fireRod : m.strut); ring.position.set(x, pipeY, z); ring.rotation.y = PI / 2; G.add(ring);
    S.supports++;
  }
  function hatch(x, z, w, d) { const o = box(w, 0.006, d, mats().hatch, x, 0.131, z); o.castShadow = false; o.raycast = () => {}; }

  /* ========== 水箱室 ========== */
  function buildTanks(r) {
    const { cx, outZ, sgn, x1 } = r, zf = outZ + sgn * 2.52, pz = zf + sgn * 0.3;
    // 兩條出水管（生活水 0.45 m、消防 0.75 m）落地管架，避開閘閥
    [[-1, 0.45, 0.08, false], [1, 0.75, 0.1, true]].forEach(([s2, py, rr, fire]) => { const x = cx + s2 * 3.6; for (let px = x + 2.25; px < x1 - 0.2; px += 1.8) { if (Math.abs(px - (x + 2.6)) < 0.25) continue; stand(px, pz, py, rr, fire); } });
    // 舊的高處藍色水管（2.3 m）加吊架
    for (let px = r.x0 + 1.6; px < x1 - 1; px += 2.2) hanger(px, r.inZ - sgn * 0.6, 2.3, 0.16);
    [-1, 1].forEach(s2 => blob(cx + s2 * 3.6, outZ + sgn * 1.0, 5.0, 3.4, 1.1));
    // 走道上方兩排防潮燈
    for (let x = r.x0 + 2.2; x < x1 - 1; x += 3.4) vaporLight(x, -5.2);
  }
  /* ========== 加壓機房 ========== */
  function buildPumps(r) {
    const { x0, x1, outZ, sgn } = r, wx0 = x0 + 2.2, wz = outZ + sgn * 2.2, fx = wx0 + 6.4, fz = outZ + sgn * 2.3, jx = fx + 1.8;
    [x0 + 0.7, x0 + 1.8, wx0 + 0.95, wx0 + 2.25].forEach(px => stand(px, wz + sgn * 0.55, 0.45, 0.08));   // 吸入集管：落在三台泵之間，不擋泵的吸入短管
    for (let px = x0 + 0.7; px < fx - 1.5; px += 1.6) stand(px, fz, 0.75, 0.1, true);
    // 高處：往各樓層的給水（3.2 m）、往撒水的消防管（3.0 m）、補壓管（2.6 m）、污水管（2.4 m）
    for (let px = wx0 + 4.4; px < x1 - 0.6; px += 2.0) hanger(px, wz - sgn * 0.5, 3.2, 0.08);
    for (let px = fx + 0.4; px < x1 - 0.6; px += 2.0) hanger(px, fz, 3.0, 0.1, true);
    for (let px = x1 - 2.4; px > x0 + 0.6; px -= 2.2) hanger(px, r.inZ - sgn * 0.3, 2.4, 0.07);
    // 消防幫浦控制盤前的操作空間
    hatch(fx + 0.2, outZ + sgn * 1.0, 1.2, 0.9);
    blob(wx0 + 1.6, wz, 4.8, 1.7, 1.1); blob(fx, fz, 2.9, 1.5, 1.1); blob(jx, fz + sgn * 0.1, 0.8, 0.8); blob(wx0 + 3.6, wz + sgn * 0.35, 0.9, 0.9);
    blob(fx + 0.2, outZ + sgn * 0.3, 1.0, 0.5); blob(x1 - 1.4 + 0.95, r.inZ - sgn * 1.4, 0.5, 0.5); blob(x1 - 0.6, outZ + sgn * 0.35, 0.4, 0.4);
    for (let x = x0 + 1.8; x < x1 - 1; x += 3.4) vaporLight(x, -4.9);
  }
  /* ========== 電氣室 ========== */
  function buildElec(r) {
    const { x0, x1, outZ, inZ, sgn } = r, m = mats();
    // 配電盤列、變壓器、發電機、值班台的接觸陰影
    blob(x0 + 2 + 4 * 1.5, outZ + sgn * 0.25, 14.2, 1.0, 1.1);
    const tx = x0 + 17.6, tzz = outZ + sgn * 1.0; blob(tx, tzz, 2.5, 1.7, 1.1); hatch(tx, tzz + sgn * 1.15, 2.2, 0.8);
    const gx = x0 + 4.0, gz = inZ - sgn * 1.6; blob(gx, gz, 3.6, 1.6, 1.2); blob(gx + 1.75, gz - 0.6, 0.8, 0.6);
    blob(r.cx + 10.6, inZ - sgn * 0.35, 1.5, 0.4); blob(x0 + 15.75, outZ + sgn * 0.4, 0.7, 0.4);
    // 發電機旁：吸油棉組（黃色桶＋黑蓋＋標示）
    { const sx = gx - 2.3, sz = gz; rod(0.24, 0.62, m.spill, sx, 0.44, sz, 18); rod(0.255, 0.05, m.spillLid, sx, 0.78, sz, 18);
      const lb = canvasTex(256, 96, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = '#1d1f22'; x.font = '800 34px "Noto Sans TC",sans-serif'; x.textAlign = 'center'; x.fillText('吸油棉組', w / 2, 42); x.font = '600 22px "Noto Sans TC",sans-serif'; x.fillText('漏油：先圍堵 再吸附', w / 2, 80); });
      const ml = new T.MeshStandardMaterial({ map: lb, roughness: 0.6 }); ml.userData.keepColor = true; const p = new T.Mesh(new T.PlaneGeometry(0.34, 0.13), ml); p.position.set(sx, 0.52, sz + sgn * -0.245); p.rotation.y = sgn > 0 ? PI : 0; G.add(p);
      box(0.6, 0.1, 0.6, m.plate, sx, 0.18, sz); blob(sx, sz, 0.7, 0.7); }
    // 發電機排氣管與電纜架的吊桿
    for (let x = x0 + 1.2; x < x1 - 0.6; x += 2.4) { rod(0.008, SLAB - 3.15, m.strut, x, (SLAB + 3.15) / 2, outZ + sgn * 0.4, 5); rod(0.008, SLAB - 3.15, m.strut, x, (SLAB + 3.15) / 2, outZ + sgn * 0.8, 5); }
    // 兩排防潮燈：配電盤前走道、發電機側走道
    for (let x = x0 + 2.2; x < x1 - 1; x += 3.6) { vaporLight(x, outZ + sgn * 2.5); vaporLight(x + 1.8, inZ - sgn * 1.9); }
  }

  function flushBlobs() {
    if (!BLOBS.length || S.flushed) return; S.flushed = true;
    const tex = radial([[0, 'rgba(0,0,0,1)'], [0.55, 'rgba(0,0,0,.55)'], [1, 'rgba(0,0,0,0)']]);
    const m = new T.MeshBasicMaterial({ map: tex, color: 0x000000, transparent: true, opacity: 0.38, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    const o = new T.InstancedMesh(new T.PlaneGeometry(1, 1), m, BLOBS.length), M4 = new T.Matrix4(), Q = new T.Quaternion().setFromEuler(new T.Euler(-PI / 2, 0, 0)), V = new T.Vector3(), SC = new T.Vector3();
    BLOBS.forEach(([x, z, sx, sz, k], i) => o.setMatrixAt(i, M4.compose(V.set(x, 0.133, z), Q, SC.set(sx * 1.2 * k, sz * 1.2 * k, 1))));
    o.userData.keep = true; o.castShadow = false; o.raycast = () => {}; o.renderOrder = 1; G.add(o); o.computeBoundingSphere(); S.blobs = BLOBS.length;
  }

  const B = { tanks: buildTanks, pumps: buildPumps, elec: buildElec }, PEND = [];
  R.zone({
    id: 'b2-light', floor_tag: 'B2',
    // 等整層房間都蓋完才加：b2-plant.js 的 R.deco.pumps 會把當下整個群組標成 keep（不合併），太早加進去的燈和管架會被一起標到，多出約 80 次繪製
    room(r) { if (B[r.id]) PEND.push(r); },
    floor(fl, fi, g, H) { T = H.T; G = g; PEND.splice(0).forEach(r => { if (S['b' + r.id]) return; S['b' + r.id] = 1; B[r.id](r); S.built++; }); flushBlobs(); },
    tick() {
      if (!S.built || !M) return;
      const ms = tpMs(), d = new Date(ms), h = d.getUTCHours() + d.getUTCMinutes() / 60;
      // 值班時間（08:00–20:00，前後各半小時）全亮；其餘時間關燈，只剩牆上的緊急照明
      const on = h >= 7.5 && h < 20.5, key = on ? 1 : 0;
      if (key === S.key) return; S.key = key;
      M.lit.emissiveIntensity = on ? 1.25 : 0.03; M.pool.opacity = on ? 0.085 : 0;
    },
  });
})();
