/* 2F 學習層：會議室照真實會議室做法重做＋教室天花燈具與接觸陰影（2026-12-08 早，每日排程）
 *
 * 現實依據：
 * - 會議桌：10 人會議室常用「船型桌」（中段寬、兩端收窄），桌面高 74 cm、寬 120–140 cm，
 *   每人桌緣約 70–75 cm；桌下兩座金屬桶狀腳兼走線，桌面中間一排掀蓋訊號孔（電源／HDMI／USB-C）。
 * - 椅子：網背會議椅（五爪腳輪、扶手），比辦公椅低背；主持人坐在對著螢幕的另一端。
 * - 會議中央放全向麥克風喇叭（視訊用）、水壺與杯子托盤；靠牆是玻璃白板（磁性、不留殘影）。
 * - 照明：會議室桌面 500 lux、臉部要有均勻光（視訊才不會陰影重），常用沿桌長方向的線型吊燈（低眩光、間接＋直接）；
 *   吸音以牆面布板為主（天花吊板會擋住本作的俯視剖面鏡頭，所以不做）。
 * - 教室：CNS 與教育部照度建議桌面 500 lux，常見做法是與黑板平行的成排線型 LED，講台另配白板燈（已有）。
 * 時間：吊燈在有人的時段（07:30–21:30）開；會議進行中（__office.BOOK 該室 in-use）桌燈調亮、毛氈板下的光暈更明顯。
 * 做法：桌、椅、板交給 mergeStatic 合併；燈光材質設 keep；兩層 2F 的接觸陰影合成一個實例。
 */
(function () {
  'use strict';
  const R = window.OFFICE_REALISM; if (!R) return;
  let T = null, G = null;
  const S = R.meet2f = { built: 0, blobs: 0, on: -1 };
  const Y0 = 0.125, PI = Math.PI, TOP = Y0 + 0.74;
  const tpMs = () => { const O = window.__office; return (O && O.WCLK ? O.WCLK.ms : Date.now()) + 8 * 3600e3; };
  const MS = new Map(); const std = o => { const k = JSON.stringify(o); if (!MS.has(k)) MS.set(k, new T.MeshStandardMaterial(Object.assign({ roughness: 0.6, metalness: 0 }, o))); return MS.get(k); };
  const GC = new Map(); const bg = (w, h, d) => { const k = w + ',' + h + ',' + d; if (!GC.has(k)) GC.set(k, new T.BoxGeometry(w, h, d)); return GC.get(k); };
  const CC = new Map(); const cg = (a, b, h, s) => { const k = [a, b, h, s].join(); if (!CC.has(k)) CC.set(k, new T.CylinderGeometry(a, b, h, s)); return CC.get(k); };
  const box = (w, h, d, m, x, y, z, cast = true, par = G) => { const o = new T.Mesh(bg(w, h, d), m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; par.add(o); return o; };
  const cyl = (r1, r2, h, m, x, y, z, seg = 14, par = G) => { const o = new T.Mesh(cg(r1, r2, h, seg), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; par.add(o); return o; };
  const grp = (x, z, ry = 0, y = Y0) => { const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; G.add(g); return g; };
  function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; if (draw) draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
  const radial = (stops) => canvasTex(128, 128, (x) => { const gr = x.createRadialGradient(64, 64, 1, 64, 64, 63); stops.forEach(([o, s]) => gr.addColorStop(o, s)); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); });
  const glowMats = [], poolMats = [], meetGlow = [];
  let poolTex = null, blobTex = null;
  const BL = new Map();   // 樓層群組 → 接觸陰影清單
  const blob = (x, z, sx, sz, ry = 0) => { if (!BL.has(G)) BL.set(G, []); BL.get(G).push([x, z, sx, sz, ry]); };
  function pool(x, z, sx, sz, k, ry = 0) {
    if (!poolTex) poolTex = radial([[0, 'rgba(255,255,255,1)'], [0.5, 'rgba(255,255,255,.4)'], [1, 'rgba(255,255,255,0)']]);
    const m = new T.MeshBasicMaterial({ map: poolTex, color: 0xfff1dc, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, toneMapped: false });
    poolMats.push([m, k]); const o = new T.Mesh(new T.PlaneGeometry(sx, sz), m); o.rotation.set(-PI / 2, 0, ry); o.position.set(x, Y0 + 0.01, z); o.userData.keep = true; o.renderOrder = 2; o.castShadow = false; G.add(o); return m;
  }
  function lit(k) { const m = new T.MeshStandardMaterial({ color: 0xfff8ee, emissive: 0xfff3e0, emissiveIntensity: k, roughness: 0.4 }); m.userData.keep = true; glowMats.push([m, k]); return m; }

  /* ---------- 材質 ---------- */
  let M = null;
  function mats() {
    if (M) return M;
    const veneer = canvasTex(1024, 256, (x, w, h) => {   // 橡木薄片（直紋、拼板接縫）
      x.fillStyle = '#b48a5e'; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 340; i++) { const y = Math.random() * h; x.strokeStyle = `rgba(${Math.random() < 0.5 ? '96,64,38' : '214,180,140'},${0.05 + Math.random() * 0.1})`; x.lineWidth = 0.5 + Math.random() * 1.4; x.beginPath(); x.moveTo(0, y); for (let k = 0; k <= 10; k++) x.lineTo(k * w / 10, y + Math.sin(k * 0.7 + i) * 2.5); x.stroke(); }
      x.fillStyle = 'rgba(70,48,30,.35)'; [h / 3, h * 2 / 3].forEach(y => x.fillRect(0, y, w, 1.5));
    });
    veneer.wrapS = veneer.wrapT = T.RepeatWrapping;
    M = {
      veneer: new T.MeshPhysicalMaterial({ map: veneer, roughness: 0.38, clearcoat: 0.35, clearcoatRoughness: 0.25 }),
      edge: std({ color: 0x6b4a2e, roughness: 0.5 }), blk: std({ color: 0x1e2023, roughness: 0.4, metalness: 0.6 }), alu: std({ color: 0xb9bdc2, roughness: 0.32, metalness: 0.85 }),
      mesh: std({ color: 0x2b2d31, roughness: 0.75 }), seat: std({ color: 0x3e4651, roughness: 0.9 }), felt: std({ color: 0x55606a, roughness: 0.98 }), felt2: std({ color: 0x8f8574, roughness: 0.98 }),
      glassWB: new T.MeshPhysicalMaterial({ color: 0xf6f8f8, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.03 }), white: std({ color: 0xf3f2ee, roughness: 0.4 }),
      water: new T.MeshPhysicalMaterial({ color: 0xdff1ff, roughness: 0.05, transparent: true, opacity: 0.45, depthWrite: false }), ceramic: std({ color: 0xf1eee6, roughness: 0.3 }),
    };
    M.veneer.userData.real = true;
    return M;
  }

  /* ---------- 會議室 ---------- */
  function boatTop(L, Wm, We) {   // 船型桌面：中段寬 Wm、兩端寬 We，四角圓
    const s = new T.Shape(), h = L / 2, r = 0.12;
    s.moveTo(-h + r, -We / 2); s.quadraticCurveTo(0, -Wm / 2 - (Wm - We) / 2, h - r, -We / 2); s.quadraticCurveTo(h, -We / 2, h, -We / 2 + r);
    s.lineTo(h, We / 2 - r); s.quadraticCurveTo(h, We / 2, h - r, We / 2); s.quadraticCurveTo(0, Wm / 2 + (Wm - We) / 2, -h + r, We / 2);
    s.quadraticCurveTo(-h, We / 2, -h, We / 2 - r); s.lineTo(-h, -We / 2 + r); s.quadraticCurveTo(-h, -We / 2, -h + r, -We / 2);
    const geo = new T.ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2, curveSegments: 18 });
    geo.rotateX(PI / 2); const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 4, uv.getY(i) / 1.4); return geo;
  }
  function meshChair(x, z, ry, host) {
    const m = mats(), c = grp(x, z, ry);
    box(0.5, 0.07, 0.48, m.seat, 0, 0.47, 0.02, true, c);
    const back = box(0.46, host ? 0.62 : 0.5, 0.03, m.mesh, 0, host ? 0.86 : 0.8, -0.23, true, c); back.rotation.x = -0.12;
    box(0.48, 0.03, 0.03, m.blk, 0, host ? 1.17 : 1.05, -0.26, false, c);
    [-1, 1].forEach(s => { box(0.04, 0.2, 0.04, m.blk, s * 0.27, 0.56, 0.0, false, c); box(0.06, 0.025, 0.32, m.blk, s * 0.27, 0.67, 0.03, false, c); });
    cyl(0.025, 0.025, 0.34, m.alu, 0, 0.26, 0, 8, c);
    for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2, l = box(0.3, 0.025, 0.04, m.alu, Math.cos(a) * 0.15, 0.07, Math.sin(a) * 0.15, false, c); l.rotation.y = -a; cyl(0.025, 0.025, 0.04, m.blk, Math.cos(a) * 0.29, 0.03, Math.sin(a) * 0.29, 8, c).rotation.x = PI / 2; }
    blob(x, z, 0.75, 0.75);
  }
  function wbTex(big) {
    return canvasTex(768, 384, (x, w, h) => {
      x.fillStyle = 'rgba(255,255,255,0)'; x.clearRect(0, 0, w, h); x.lineCap = 'round'; x.lineJoin = 'round';
      const pen = (c, lw) => { x.strokeStyle = c; x.fillStyle = c; x.lineWidth = lw; };
      pen('#1f4fa3', 4); x.font = '600 34px "Noto Sans TC",sans-serif'; x.fillText(big ? '本週目標' : '待決事項', 34, 56); x.beginPath(); x.moveTo(34, 66); x.lineTo(big ? 190 : 190, 66); x.stroke();
      pen('#2b2b2b', 3); x.font = '500 26px "Noto Sans TC",sans-serif';
      (big ? ['1. 上線前檢查清單', '2. 客戶回饋分三類', '3. 週五前定版'] : ['・預算再估一次', '・誰負責驗收？', '・下次 9:30']).forEach((s, i) => x.fillText(s, 40, 112 + i * 44));
      pen('#c0392b', 4); const bx = 440, by = 80; [[0, 0, 120, 60], [190, 0, 120, 60], [95, 140, 120, 60]].forEach(([a, b, ww, hh]) => x.strokeRect(bx + a, by + b, ww, hh));
      x.beginPath(); x.moveTo(bx + 120, by + 30); x.lineTo(bx + 190, by + 30); x.moveTo(bx + 60, by + 60); x.lineTo(bx + 140, by + 140); x.moveTo(bx + 250, by + 60); x.lineTo(bx + 180, by + 140); x.stroke();
      pen('#2a7a4b', 3); x.font = '500 22px "Noto Sans TC",sans-serif'; x.fillText('需求', bx + 32, by + 38); x.fillText('設計', bx + 222, by + 38); x.fillText('驗收', bx + 127, by + 178);
    });
  }
  function buildMeeting(r, g) {
    G = g; const m = mats(), { x0, x1, cx, cz } = r, sgn = r.sgn, L = Math.min(8, r.w * 0.5), wallOut = r.outZ - sgn * 0.0;
    // 船型桌（長 L、寬 1.35／1.05）＋兩座桶狀腳＋中央訊號孔
    const top = new T.Mesh(boatTop(L, 1.35, 1.05), m.veneer); top.position.set(cx, TOP, cz); top.castShadow = true; top.receiveShadow = true; G.add(top);
    [-1, 1].forEach(s => { const px = cx + s * L * 0.3; box(0.5, TOP - Y0 - 0.06, 0.3, m.blk, px, Y0 + (TOP - Y0) / 2 - 0.02, cz); box(0.8, 0.02, 0.6, m.blk, px, Y0 + 0.01, cz); box(0.42, 0.04, 0.22, m.blk, px, TOP - 0.06, cz, false); });
    box(L * 0.55, 0.08, 0.12, m.blk, cx, TOP - 0.1, cz, false);   // 走線槽
    blob(cx, cz, L + 0.3, 1.6);
    // 椅子：位置對齊預約開會時小人站的位置（兩側各 4、主持人在西端）
    for (let i = 0; i < 4; i++) { const x = cx - L * 0.38 + i * L * 0.25; meshChair(x, cz - 1.12, 0, false); meshChair(x, cz + 1.12, PI, false); }
    meshChair(cx - L / 2 - 0.55, cz, PI / 2, true); meshChair(cx + L / 2 + 0.45, cz - 0.6, -PI / 2 - 0.4, false);
    // 桌面：全向麥克風喇叭、水壺托盤
    const mic = cyl(0.13, 0.15, 0.04, std({ color: 0x2a2c30, roughness: 0.5 }), cx, TOP + 0.04, cz, 24); mic.castShadow = false;
    const ring = cyl(0.135, 0.135, 0.004, (() => { const mm = new T.MeshStandardMaterial({ color: 0x3fb0ff, emissive: 0x3fb0ff, emissiveIntensity: 0.0 }); mm.userData.keep = true; meetGlow.push([mm, r.id]); return mm; })(), cx, TOP + 0.062, cz, 24); ring.castShadow = false; ring.userData.keep = true;
    const tx = cx - L * 0.12; box(0.42, 0.015, 0.28, m.edge, tx, TOP + 0.03, cz + 0.2, false); cyl(0.05, 0.045, 0.24, m.water, tx - 0.1, TOP + 0.16, cz + 0.2, 16).castShadow = false;
    [[0.03, 0.12], [0.13, 0.12], [0.03, 0.28], [0.13, 0.28]].forEach(([ox, oz]) => cyl(0.032, 0.028, 0.09, m.water, tx + ox, TOP + 0.085, cz + oz, 12).castShadow = false);
    // 線型吊燈（直接＋間接，沿桌長）；吸音改貼牆面（天花吊板會擋住俯視鏡頭）
    const lampY = 2.55, len = L - 1.2;
    box(len, 0.05, 0.12, m.blk, cx, lampY, cz, false); box(len - 0.06, 0.008, 0.09, lit(1.4), cx, lampY - 0.03, cz, false).userData.keep = true;
    box(len - 0.06, 0.006, 0.09, lit(0.6), cx, lampY + 0.029, cz, false).userData.keep = true;
    [-1, 1].forEach(s => cyl(0.002, 0.002, 0.8, m.blk, cx + s * len * 0.42, lampY + 0.42, cz, 4).castShadow = false);
    S.meetPools = S.meetPools || []; S.meetPools.push([pool(cx, cz, L + 1.4, 2.6, 0.24), r.id]);
    // 牆：玻璃白板（外牆側長牆）＋吸音布板（玻璃白板兩側）
    const wbW = Math.min(3.2, L * 0.55), wz = wallOut + sgn * 0.05, ry = sgn > 0 ? 0 : PI;
    const wb = box(wbW, 1.2, 0.012, m.glassWB, cx - L * 0.12, Y0 + 1.5, wz, false); wb.rotation.y = ry;
    const ink = new T.MeshBasicMaterial({ map: wbTex(r.id === 'meet'), transparent: true, depthWrite: false }); const pl = new T.Mesh(new T.PlaneGeometry(wbW * 0.95, 1.12), ink); pl.position.set(cx - L * 0.12, Y0 + 1.5, wz + sgn * 0.008); pl.rotation.y = ry; pl.castShadow = false; G.add(pl);
    box(wbW * 0.5, 0.03, 0.06, m.alu, cx - L * 0.12, Y0 + 0.88, wz + sgn * 0.03, false);   // 筆槽
    [[-0.04, 0x1f4fa3], [0.03, 0x2b2b2b], [0.1, 0xc0392b]].forEach(([o, c]) => { const p = cyl(0.009, 0.009, 0.12, std({ color: c, roughness: 0.5 }), cx - L * 0.12 + o, Y0 + 0.91, wz + sgn * 0.03, 6); p.rotation.z = PI / 2; p.castShadow = false; });
    [-1, 1].forEach(s => { const px = cx - L * 0.12 + s * (wbW / 2 + 0.75); if (px < x0 + 0.6 || px > x1 - 1.3) return; box(1.1, 1.4, 0.04, s > 0 ? m.felt : m.felt2, px, Y0 + 1.55, wz, false); });
    // 角落植栽
    if (window.OFFICE_EXT || true) { const H = S.H; if (H && H.makePlant) H.makePlant(G, x0 + 0.7, wallOut - sgn * 0.5, 1.2); blob(x0 + 0.7, wallOut - sgn * 0.5, 0.6, 0.6); }
    S.built |= r.id === 'meet' ? 1 : 2;
    return true;
  }

  /* ---------- 教室：成排線型 LED＋課桌接觸陰影 ---------- */
  function classLights(r, g) {
    G = g; const m = mats();
    if (r.id === 'classroom') {
      const k = r.sgn, F = r.outZ - k * 0.05, cx = r.cx;
      for (let row = 0; row < 3; row++) for (let i = 0; i < 4; i++) blob(cx + (i - 1.5) * 2.9, F + k * (2.6 + row * 1.8), 1.9, 0.7);
      [2.9, 4.7, 6.5].forEach((dz, i) => { const z = F + k * dz; [-1, 1].forEach(s => { const x = cx + s * 3.2; box(4.2, 0.04, 0.07, m.white, x, 2.95, z, false); box(4.14, 0.006, 0.05, lit(1.25), x, 2.925, z, false).userData.keep = true; }); pool(cx, z, 13.5, 1.8, 0.11); });
    } else {
      const Fx = r.x0 + 0.45, rows = [r.z0 + 2.05, r.z0 + 3.95, r.z0 + 6.55], sp = r.spot ? [r.cx + r.spot[0], r.cz + r.spot[1] - 0.3] : null;
      for (let c = 0; c < 6; c++) for (const z of rows) { const x = Fx + 2.85 + c * 2.3; if (sp && Math.abs(x - sp[0]) < 1.6 && Math.abs(z - sp[1]) < 1.5) continue; blob(x, z, 0.7, 1.9); }
      [Fx + 3.95, Fx + 8.55, Fx + 13.15].forEach(x => { if (x > r.x1 - 0.8) return; box(0.07, 0.04, r.d - 2.2, m.white, x, 2.95, r.cz, false); box(0.05, 0.006, r.d - 2.26, lit(1.25), x, 2.925, r.cz, false).userData.keep = true; pool(x, r.cz, 2.0, r.d - 1.6, 0.11); });
    }
  }

  function flushBlobs() {
    if (!blobTex) blobTex = radial([[0, 'rgba(0,0,0,1)'], [0.55, 'rgba(0,0,0,.55)'], [1, 'rgba(0,0,0,0)']]);
    const M4 = new T.Matrix4(), V = new T.Vector3(), SC = new T.Vector3(), Q = new T.Quaternion(), E = new T.Euler();
    BL.forEach((list, g) => {
      const mat = new T.MeshBasicMaterial({ map: blobTex, color: 0x000000, transparent: true, opacity: 0.36, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
      const o = new T.InstancedMesh(new T.PlaneGeometry(1, 1), mat, list.length);
      list.forEach(([x, z, sx, sz, ry], i) => o.setMatrixAt(i, M4.compose(V.set(x, Y0 + 0.006, z), Q.setFromEuler(E.set(-PI / 2, 0, ry)), SC.set(sx * 1.25, sz * 1.25, 1))));
      o.userData.keep = true; o.castShadow = false; o.raycast = () => {}; o.renderOrder = 1; g.add(o); o.computeBoundingSphere(); S.blobs += list.length;
    });
    BL.clear();
  }

  R.deco = R.deco || {};
  const prevMeet = R.deco.meeting;
  R.deco.meeting = (r, g, h) => { if (r.id !== 'meet' && r.id !== 'meet2') return prevMeet ? prevMeet(r, g, h) : false; T = h.T; S.H = h; return buildMeeting(r, g); };
  R.zone({
    id: 'meeting-2f', floor_tag: '2F',
    room(r, g, fl, fi, h) { if (r.id === 'classroom' || r.id === 'workshop') { T = h.T; classLights(r, g); S.built |= r.id === 'classroom' ? 4 : 8; } },
    floor(fl, fi, g, h) { T = h.T; flushBlobs(); },
    tick() {
      if (!S.built) return;
      const ms = tpMs(), d = new Date(ms), hr = d.getUTCHours() + d.getUTCMinutes() / 60, on = hr >= 7.5 && hr < 21.5 ? 1 : 0;
      const O = window.__office, B = O && O.BOOK, busy = {}; if (B) B.list.forEach(b => { if (b.state === 'in-use') busy[b.room] = 1; });
      const key = on + ':' + Object.keys(busy).join(); if (key === S.key) return; S.key = key;
      glowMats.forEach(([m, k]) => { m.emissiveIntensity = on ? k : 0.02; });
      poolMats.forEach(([m, k]) => { m.opacity = on ? k : 0; });
      (S.meetPools || []).forEach(([m, id]) => { m.opacity = on ? (busy[id] ? 0.34 : 0.16) : 0; });
      meetGlow.forEach(([m, id]) => { m.emissiveIntensity = busy[id] ? 1.4 : 0; });
    },
  });
})();
