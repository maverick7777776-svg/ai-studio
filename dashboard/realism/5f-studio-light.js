/* 5F 創作層：天花燈具、接觸陰影、現場細節（2026-12-13 補跑，每日排程）
 *
 * 現實依據（查各類工作室的照明與安全做法）：
 * - 內容創作座位：一般辦公桌面照度約 500 lux，用與桌列平行的懸吊線型 LED（直接＋上照），燈具在桌列正上方、不在人背後，避免螢幕反光。
 * - 攝影棚：拍攝時只用自己的燈（三點佈光），棚內「工作燈（house light）」分開迴路，開拍前關掉，免得污染畫面；
 *   地上的電纜從攝影機拉到監看推車要走「線槽護板（cable ramp，黃黑色）」並用布膠帶固定，人走過不會絆倒。
 * - 剪輯／調色室：環境光要暗而且色溫固定 D65（6500K），亮度約螢幕的一成，不能有光直接打在螢幕上：
 *   做法是牆邊的間接燈槽（cove light）往上打，人後方加調暗的筒燈。
 * - 繪畫室：用高演色（CRI ≥ 95）、5000K 的燈，最好是北向窗光；人工光用軌道燈，燈頭分別打在畫架與靜物台，
 *   另外整室有均勻的線型燈。用油畫溶劑的區域要「局部排氣」：洗筆槽上方裝排氣罩，接風管到外牆。
 * - 錄音室：錄音間不用會嗡嗡響的燈（舊式日光燈安定器），改可調光的暖色筒燈；控制室燈光調暗、暖色，
 *   混音位上方一盞可調吊燈，讓人看得到控台但不刺眼。
 * 燈的開關跟著時段與排程（拍攝、錄音、繪畫室開放）走；排程是 create-floor.js 算出的模擬值。
 * 效能（§5）：同一組燈管共用一個發光材質，交給 mergeStatic 併成一次繪製；接觸陰影整層一個 InstancedMesh。
 */
(function () {
  'use strict';
  const R = window.OFFICE_REALISM; if (!R) return;
  let T = null, G = null, F5 = -1;
  const S = R.studio5f = { built: 0, blobs: 0, key: '' };
  const Y0 = 0.125, PI = Math.PI, CEIL = 2.95;
  const tpMs = () => { const O = window.__office; return (O && O.WCLK ? O.WCLK.ms : Date.now()) + 8 * 3600e3; };
  const MS = new Map(); const std = o => { const k = JSON.stringify(o); if (!MS.has(k)) MS.set(k, new T.MeshStandardMaterial(Object.assign({ roughness: 0.6, metalness: 0 }, o))); return MS.get(k); };
  const GC = new Map(); const bg = (w, h, d) => { const k = w + ',' + h + ',' + d; if (!GC.has(k)) GC.set(k, new T.BoxGeometry(w, h, d)); return GC.get(k); };
  const box = (w, h, d, m, x, y, z, cast = false) => { const o = new T.Mesh(bg(w, h, d), m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; G.add(o); return o; };
  const cyl = (r1, r2, h, m, x, y, z, seg = 14) => { const o = new T.Mesh(new T.CylinderGeometry(r1, r2, h, seg), m); o.position.set(x, y, z); o.castShadow = false; o.receiveShadow = true; G.add(o); return o; };
  const radial = (stops) => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 1, 64, 64, 63); stops.forEach(([o, s]) => gr.addColorStop(o, s)); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };

  /* 燈組：每組一個發光材質＋一個光暈材質，數值由 tick 統一調 */
  const GROUPS = {};
  function grpMat(name, color, emis) {
    if (GROUPS[name]) return GROUPS[name];
    const lit = new T.MeshStandardMaterial({ color: 0xfafaf6, emissive: emis, emissiveIntensity: 0.02, roughness: 0.4 });
    lit.userData.keepColor = true;
    if (!S.poolTex) S.poolTex = radial([[0, 'rgba(255,255,255,1)'], [0.5, 'rgba(255,255,255,.4)'], [1, 'rgba(255,255,255,0)']]);
    const pool = new T.MeshBasicMaterial({ map: S.poolTex, color, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, toneMapped: false });
    return (GROUPS[name] = { lit, pool, k: 1, p: 0.1 });
  }
  function pool(gm, x, z, sx, sz, ry = 0) { const o = new T.Mesh(new T.PlaneGeometry(sx, sz), gm.pool); o.rotation.set(-PI / 2, 0, ry); o.position.set(x, Y0 + 0.012, z); o.renderOrder = 2; o.castShadow = false; o.raycast = () => {}; G.add(o); return o; }
  const BLOBS = []; const blob = (x, z, sx, sz) => BLOBS.push([x, z, sx, sz]);

  /* 懸吊線型燈：鋁殼＋下方發光面＋兩條吊線 */
  function linear(gm, x, z, len, alongX = true, y = CEIL - 0.25) {
    const m = std({ color: 0xe9e9e6, metalness: 0.3, roughness: 0.45 }), wire = std({ color: 0x9a9da2, metalness: 0.6, roughness: 0.4 });
    const w = alongX ? len : 0.07, d = alongX ? 0.07 : len;
    box(w, 0.045, d, m, x, y, z); box(alongX ? len - 0.04 : 0.05, 0.006, alongX ? 0.05 : len - 0.04, gm.lit, x, y - 0.025, z);
    [-1, 1].forEach(s => { const px = alongX ? x + s * len * 0.4 : x, pz = alongX ? z : z + s * len * 0.4; cyl(0.004, 0.004, CEIL - y, wire, px, (CEIL + y) / 2, pz, 4); });
  }
  /* 軌道燈：一支軌道＋數顆可轉向燈頭（頭朝目標） */
  function track(gm, x0, x1, z, heads) {
    const blk = std({ color: 0xe8e8e4, roughness: 0.45 }), y = CEIL - 0.08;   // 白色軌道與燈頭（藝術教室常見，從上看不搶畫面）
    box(x1 - x0, 0.025, 0.03, blk, (x0 + x1) / 2, y, z);
    [x0 + 0.3, x1 - 0.3].forEach(x => cyl(0.004, 0.004, 0.08, blk, x, CEIL - 0.04, z, 4));
    heads.forEach(([hx, tx, tz]) => {
      const g = new T.Group(); g.position.set(hx, y - 0.04, z); G.add(g);
      const dir = new T.Vector3(tx - hx, Y0 + 1.3 - (y - 0.04), tz - z).normalize(); g.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), dir);
      const c = new T.Mesh(new T.CylinderGeometry(0.045, 0.055, 0.16, 12), blk); c.position.y = -0.1; g.add(c);
      const f = new T.Mesh(new T.CircleGeometry(0.045, 12), gm.lit); f.rotation.x = PI / 2; f.position.y = -0.181; g.add(f);
      const st = new T.Mesh(bg(0.02, 0.05, 0.02), blk); st.position.y = -0.01; g.add(st);
    });
  }
  /* 筒燈（嵌在天花，只露出燈圈；從上俯視看得到一個亮點） */
  function downlight(gm, x, z) { const f = new T.Mesh(new T.CircleGeometry(0.06, 16), gm.lit); f.rotation.x = PI / 2; f.position.set(x, CEIL - 0.02, z); f.castShadow = false; f.raycast = () => {}; G.add(f); }   // 只有朝下的發光面：俯視鏡頭看不到浮在空中的燈殼

  /* ========== 內容創作工作室：座位線型燈、棚內工作燈、線槽護板 ========== */
  function buildDesign(r) {
    const seat = grpMat('seat', 0xfff1dc, 0xfff3e0), house = grpMat('house', 0xf3f6ff, 0xf4f7ff);
    // 座位兩排：桌列（z -7.35、-4.35）正上方，沿 x 方向
    [-7.35, -4.35].forEach((z, i) => { const xa = -12.4, xb = i ? -8.4 : -1.6; for (let x = xa; x < xb - 0.5; x += 2.4) linear(seat, x + 1.2, z + 0.1, 2.2); pool(seat, (xa + xb) / 2, z + 0.25, xb - xa + 1.0, 2.2); });
    [[-11.57, -7.35], [-9.27, -7.35], [-6.97, -7.35], [-4.67, -7.35], [-2.37, -7.35], [-11.72, -4.35], [-9.27, -4.35]].forEach(([x, z]) => blob(x + 0.42, z - 0.1, 1.45, 0.85));
    // 攝影棚角：工作燈（白光平板，兩盞），開拍前關
    const cx = r.x0 + 2.3, back = -9.72, talentZ = back + 1.9, camZ = talentZ + 3.0;
    [[cx - 1.1, back + 4.3], [cx + 1.1, back + 4.3]].forEach(([x, z]) => { box(0.6, 0.04, 0.6, std({ color: 0xe9e9e6, roughness: 0.5 }), x, CEIL - 0.02, z); box(0.56, 0.006, 0.56, house.lit, x, CEIL - 0.043, z); });
    pool(house, cx, back + 4.0, 3.6, 3.0);
    // 線槽護板：攝影機 → 監看推車 → 牆邊插座，黃黑相間；接縫用布膠帶
    const yel = std({ color: 0xe8c22a, roughness: 0.6 }), blk = std({ color: 0x1a1a1a, roughness: 0.8 }), tape = std({ color: 0x2a2a2c, roughness: 0.95 });
    const run = (xa, za, xb, zb) => { const L = Math.hypot(xb - xa, zb - za), a = Math.atan2(xb - xa, zb - za), n = Math.max(1, Math.round(L / 0.9));
      for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, x = xa + (xb - xa) * t, z = za + (zb - za) * t; const seg = box(0.26, 0.03, L / n - 0.02, blk, x, Y0 + 0.015, z); seg.rotation.y = a; const lid = box(0.09, 0.032, L / n - 0.04, yel, x, Y0 + 0.017, z); lid.rotation.y = a; } };
    run(cx + 0.15, camZ - 0.2, cx + 1.4, camZ + 0.05);
    { const t = box(0.3, 0.004, 0.05, tape, cx + 1.4, Y0 + 0.033, camZ + 0.05); t.rotation.y = 0.4; }
    { const L = 2.0; for (let i = 0; i < 4; i++) { const tt = box(0.05, 0.003, 0.16, tape, r.x0 + 0.5 + i * L / 3, Y0 + 0.004, camZ + 0.7); tt.rotation.y = 0.1 * i; } const cab = box(L, 0.012, 0.012, blk, r.x0 + 1.5, Y0 + 0.006, camZ + 0.7); cab.castShadow = false; }   // 牆邊備用線以布膠帶貼地
    blob(cx, camZ, 0.75, 0.75); blob(cx + 1.55, camZ + 0.2, 0.8, 0.65); blob(cx, talentZ - 0.35, 0.45, 0.45);
    blob(cx - 1.7, talentZ + 1.6, 0.6, 0.6); blob(cx + 1.7, talentZ + 1.6, 0.6, 0.6); blob(r.x0 + 0.35, -2.4, 0.7, 1.7);
  }
  /* ========== 後製剪輯室：D65 間接燈槽＋調暗筒燈 ========== */
  function buildEdit(r) {
    const cove = grpMat('cove', 0xe6eeff, 0xe8efff), dl = grpMat('editdl', 0xe6eeff, 0xf2f5ff);
    const m = std({ color: 0x55585e, roughness: 0.8 });
    // 窗側牆頂燈槽：L 型擋板＋往上打的燈條（從上看得到一條光）；牆面被洗亮
    box(r.w - 0.8, 0.12, 0.03, m, r.cx, CEIL - 0.35, -9.5); box(r.w - 0.8, 0.02, 0.16, m, r.cx, CEIL - 0.41, -9.58); box(r.w - 0.9, 0.008, 0.06, cove.lit, r.cx, CEIL - 0.395, -9.6);
    { const wash = new T.Mesh(new T.PlaneGeometry(r.w - 0.9, 0.9), cove.pool); wash.position.set(r.cx, CEIL - 0.85, -9.68); wash.renderOrder = 2; wash.raycast = () => {}; G.add(wash); }
    // 筒燈只在走道與剪輯師背後（不在螢幕前方），調到很暗
    [0.4, 2.9, 9.6, 12.1].forEach(x => { downlight(dl, x, -7.3); downlight(dl, x, -3.9); pool(dl, x, -7.3, 1.3, 1.3); pool(dl, x, -3.9, 1.3, 1.3); });
    [0.4, 2.9, 9.6, 12.1].forEach(x => [-8.8, -5.4].forEach(z => blob(x, z + 0.1, 1.85, 0.95)));
    blob(r.cx, -8.7, 2.2, 1.0); blob(r.cx, -7.85, 1.0, 0.6); blob(r.cx + 1.55, -6.15, 0.75, 0.65); blob(r.cx - 1.25, -6.2, 0.85, 0.6); blob(r.x1 - 0.5, -3.2, 1.0, 0.75); blob(r.x1 - 2.0, -2.3, 1.7, 0.45);
  }
  /* ========== 繪畫室：5000K 高演色軌道燈＋均勻線型燈＋洗筆槽排氣罩 ========== */
  function buildPaint(r) {
    const tr = grpMat('track', 0xfff6ea, 0xfff8f0), amb = grpMat('paintamb', 0xfff6ea, 0xfffaf2);
    const sx = -9.6, sz = 6.4, E = [];
    for (let i = 0; i < 7; i++) { const a = PI * (1.1 + i * 0.8 / 6); E.push([sx + Math.cos(a) * 2.8, sz + Math.sin(a) * 2.4]); }
    // 軌道在畫架外圈上方，每座畫架一顆燈頭打畫布；靜物台用原本的落地聚光燈
    track(tr, -13.4, -5.8, 3.9, E.map(([x, z]) => [x, x, z]));
    track(tr, -12.6, -6.6, 8.9, [[-11.4, sx - 0.3, sz], [-7.8, sx + 0.3, sz]]);   // 窗側第二支：兩顆燈頭從另一邊打靜物台，畫架的影子不會都倒向同一邊
    E.forEach(([x, z]) => { pool(tr, x, z, 1.2, 1.2); blob(x, z, 0.85, 0.65); });
    pool(tr, sx, sz, 1.8, 1.6); blob(sx, sz, 1.45, 1.2);
    // 窗側：整室均勻線型燈（垂直窗，讓畫架區照度平均）
    [-14.6, -4.6].forEach(x => { linear(amb, x, 6.2, 2.4, false); pool(amb, x, 6.2, 2.2, 3.2); });
    // 洗筆槽上方局部排氣：不鏽鋼罩＋圓形風管上到天花、往走廊側外牆
    const ss = std({ color: 0xc4c8cc, metalness: 0.75, roughness: 0.32 });
    { const hood = new T.Mesh(new T.CylinderGeometry(0.16, 0.5, 0.35, 4, 1, true), ss); hood.rotation.y = PI / 4; hood.scale.set(1.4, 1, 0.8); hood.position.set(-6.0, Y0 + 1.95, 2.45); hood.castShadow = true; G.add(hood);
      cyl(0.12, 0.12, CEIL - (Y0 + 2.12) - 0.05, ss, -6.0, (CEIL + Y0 + 2.12) / 2 - 0.02, 2.45, 16);
      const dct = cyl(0.12, 0.12, 1.4, ss, -6.0, CEIL - 0.16, 2.45 - 0.7 + 0.06, 16); dct.rotation.x = PI / 2;
      for (let i = 0; i < 3; i++) { const rg = new T.Mesh(new T.TorusGeometry(0.125, 0.008, 6, 20), ss); rg.position.set(-6.0, CEIL - 0.16, 2.45 - 0.2 - i * 0.45); G.add(rg); } }
    // 排氣開關標示（貼在罩邊）
    box(0.14, 0.08, 0.01, std({ color: 0x2b6fb0, roughness: 0.5 }), -5.45, Y0 + 1.5, 2.16);
    [[r.x0 + 1.4, 2.25, 2.3, 0.7], [r.x0 + 3.6, 2.5, 1.4, 1.1], [r.x0 + 5.6, 2.15, 1.6, 0.5], [-6.0, 2.35, 1.3, 0.75], [-3.9, 2.35, 1.0, 0.6], [r.x1 - 0.45, 4.6, 0.7, 1.0], [r.x1 - 2.4, 7.4, 1.9, 1.1], [-3.6, 8.8, 0.6, 0.6]].forEach(([x, z, a, b]) => blob(x, z, a, b));
    [r.x0 + 1.6, r.x0 + 3.2, r.x0 + 4.8, -6.4].forEach(x => blob(x, 8.9, 0.45, 1.2));
  }
  /* ========== 錄音室：可調光暖色筒燈、控台吊燈 ========== */
  function buildRecord(r) {
    const warm = grpMat('recwarm', 0xffd9a8, 0xffcf96), desk = grpMat('recdesk', 0xffe2b8, 0xffe0b0);
    const px = r.x0 + 4.4, lx = (r.x0 + px) / 2, ax = r.cx + 1.0, az = 5.5;
    // 錄音間：四盞暖色筒燈（LED 調光，不用會嗡嗡響的舊安定器）
    [[lx - 1.0, 4.6], [lx + 1.0, 4.6], [lx - 1.0, 7.6], [lx + 1.0, 7.6]].forEach(([x, z]) => { downlight(warm, x, z); pool(warm, x, z, 1.5, 1.5); });
    // 控制室：混音位上方一盞可調吊燈（燈罩朝下，照控台不照螢幕）＋沙發區兩盞暖筒燈
    { const blk = std({ color: 0x24201c, roughness: 0.6 }); cyl(0.004, 0.004, 0.5, std({ color: 0x777777, roughness: 0.5 }), ax, CEIL - 0.25, az + 0.2, 4);
      const sh = new T.Mesh(new T.CylinderGeometry(0.09, 0.26, 0.18, 20, 1, true), std({ color: 0xd9d4cc, roughness: 0.6, side: T.DoubleSide })); sh.position.set(ax, CEIL - 0.59, az + 0.2); G.add(sh);
      cyl(0.24, 0.24, 0.004, desk.lit, ax, CEIL - 0.675, az + 0.2, 20); cyl(0.04, 0.04, 0.05, blk, ax, CEIL - 0.5, az + 0.2, 10); pool(desk, ax, az + 0.1, 2.2, 1.8); }
    [[r.x1 - 3.4, 3.2], [r.x1 - 1.8, 3.2]].forEach(([x, z]) => { downlight(warm, x, z); pool(warm, x, z, 1.4, 1.4); });
    // 接觸陰影：鋼琴、音箱、控台、工作站、機架、沙發、鍵盤、低頻陷阱
    [[lx - 0.6, 2.35, 1.6, 0.75], [r.x0 + 0.6, 8.6, 0.7, 0.4], [ax, az, 1.9, 1.0], [ax - 2.4, az + 0.4, 1.7, 0.85], [ax + 1.8, az + 0.3, 0.7, 0.7], [r.x1 - 2.6, 2.65, 2.3, 1.0], [r.x1 - 1.6, 8.6, 1.4, 0.4],
      [r.x0 + 0.35, 9.4, 0.6, 0.6], [px - 0.35, 9.4, 0.6, 0.6], [px + 0.4, 9.4, 0.6, 0.6], [r.x1 - 0.35, 9.4, 0.6, 0.6], [lx, 6.4, 0.55, 0.55]].forEach(([x, z, a, b]) => blob(x, z, a, b));
  }

  function flushBlobs() {
    if (!BLOBS.length || S.flushed) return; S.flushed = true;
    const tex = radial([[0, 'rgba(0,0,0,1)'], [0.55, 'rgba(0,0,0,.55)'], [1, 'rgba(0,0,0,0)']]);
    const m = new T.MeshBasicMaterial({ map: tex, color: 0x000000, transparent: true, opacity: 0.34, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    const o = new T.InstancedMesh(new T.PlaneGeometry(1, 1), m, BLOBS.length), M4 = new T.Matrix4(), Q = new T.Quaternion().setFromEuler(new T.Euler(-PI / 2, 0, 0)), V = new T.Vector3(), SC = new T.Vector3();
    BLOBS.forEach(([x, z, sx, sz], i) => o.setMatrixAt(i, M4.compose(V.set(x, Y0 + 0.006, z), Q, SC.set(sx * 1.25, sz * 1.25, 1))));
    o.userData.keep = true; o.castShadow = false; o.raycast = () => {}; o.renderOrder = 1; G.add(o); o.computeBoundingSphere(); S.blobs = BLOBS.length;
  }

  const B = { design: buildDesign, edit: buildEdit, paint: buildPaint, record: buildRecord };
  R.zone({
    id: 'studio-5f', floor_tag: '5F',
    room(r, g, fl, fi, H) { const f = B[r.id]; if (!f || S['b' + r.id]) return; T = H.T; G = g; S['b' + r.id] = 1; f(r); S.built++; },
    floor(fl, fi, g, H) { T = H.T; G = g; flushBlobs(); },
    tick() {
      if (!S.built) return;
      if (F5 < 0 && R.ctx && R.ctx.FLOORS) F5 = R.ctx.FLOORS.findIndex(f => f.tag === '5F');
      const ms = tpMs(), d = new Date(ms), h = d.getUTCHours() + d.getUTCMinutes() / 60, dow = d.getUTCDay();
      const C = R.create, sh = C && C.shootAt ? C.shootAt(ms) : {}, rec = C && C.recAt ? C.recAt(ms) : false;
      const work = dow > 0 && dow < 6 ? h >= 8 && h < 20 : dow === 6 && h >= 10 && h < 17;
      const paint = (dow > 0 && h >= 9 && h < 21) || (dow === 0 && h >= 10 && h < 17);
      const key = [work, paint, !!sh.cur, !!sh.prep, rec].join();
      if (key === S.key) return; S.key = key;
      const set = (n, on, k, p) => { const g = GROUPS[n]; if (!g) return; g.lit.emissiveIntensity = on ? k : 0.02; g.pool.opacity = on ? p : 0; };
      set('seat', work, 1.3, 0.12);
      set('house', work && !sh.cur, sh.prep ? 0.5 : 1.2, sh.prep ? 0.04 : 0.1);   // 開拍前半小時調暗，拍攝中關
      set('cove', work, 1.0, 0.09); set('editdl', work, 0.5, 0.035);
      set('track', paint, 1.6, 0.13); set('paintamb', paint, 1.1, 0.07);
      set('recwarm', work || rec, rec ? 0.7 : 1.1, rec ? 0.06 : 0.09); set('recdesk', work || rec, 1.2, 0.1);
    },
  });
})();
