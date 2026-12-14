/* 每日寫實升級：B2 機房（電氣室、加壓機房、水池區）＋駐守的機電值班工程師「巡脈人」
 *
 * 參考的真實做法（2026-11-19 查）：
 *  - 大樓機電值班：交接班看交接簿 → 每 2 小時巡一輪抄表（受電電壓、變壓器溫度、功率因數、泵浦壓力、水池水位、
 *    發電機油位與電瓶、污水坑液位）→ 讀數偏了先複查、再照應變卡處理 → 寫進巡檢表與交接簿。每週發電機無載試車、每月消防泵試車。
 *  - 機房配置：泵浦放在混凝土基座＋防震墊上；管線依用途上色並標流向（消防紅、給水藍、污水黑）；每台泵進出口有閘閥、逆止閥、壓力錶；
 *    配電盤前鋪絕緣橡膠墊；上方走電纜架；牆上有緊急照明、出口標示、滅火器；污水坑加蓋格柵、浮球控制雙泵輪替。
 * 巡檢點與門檻與 tools/realism/plant-log.mjs 共用 dashboard/realism/plant-data.js。讀數是模擬機房的值。
 */
(function () {
  'use strict';
  if (!window.OFFICE_REALISM) return;
  const R = window.OFFICE_REALISM;
  const QS = new URLSearchParams(location.search), PACE = QS.has('pfast') ? 0.25 : 1;
  let T = null, H = null, C = null, PD = null, B2 = -1, inited = false;
  const tpMs = () => { const O = window.__office; return (O && O.WCLK ? O.WCLK.ms : Date.now()) + 8 * 3600e3; };
  const dayKey = () => new Date(tpMs()).toISOString().slice(0, 10);
  const hourNow = () => { const z = new Date(tpMs()); return z.getUTCHours() + z.getUTCMinutes() / 60; };
  const later = (sec, fn) => C.after(sec * PACE, () => { try { fn(); } catch (e) { console.warn('機房巡檢', e); } });

  /* ---------- 共用小工具 ---------- */
  const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  // 同色同參數的材質共用一份（材質數少、繪製批次才合得起來）；有貼圖或要個別改的才各自 new
  const MATS = new Map();
  const std = o => { const plain = !o.map && !o.transparent && !o.side; const k = plain ? JSON.stringify(o) : null;
    if (k && MATS.has(k)) return MATS.get(k); const m = new T.MeshStandardMaterial(Object.assign({ roughness: 0.6, metalness: 0 }, o)); if (k) MATS.set(k, m); return m; };
  const keep = o => { o.traverse(m => { m.userData.keep = true; }); return o; };
  function box(g, w, h, d, m, x, y, z) { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; g.add(o); return o; }
  function cylY(g, r, h, m, x, y, z, seg = 18) { const o = new T.Mesh(new T.CylinderGeometry(r, r, h, seg), m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; g.add(o); return o; }
  function pipe(g, a, b, r, m) {   // 兩點之間的直管
    const A = new T.Vector3(...a), B = new T.Vector3(...b), L = A.distanceTo(B), o = new T.Mesh(new T.CylinderGeometry(r, r, L, 14), m);
    o.position.copy(A).add(B).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.clone().sub(A).normalize()); o.castShadow = true; g.add(o); return o;
  }
  function flange(g, p, dir, r, m) { const o = new T.Mesh(new T.CylinderGeometry(r * 1.45, r * 1.45, 0.035, 16), m); o.position.set(...p); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(...dir).normalize()); g.add(o); return o; }
  function sign(g, w, h, draw, x, y, z, ry = 0) { const o = new T.Mesh(new T.PlaneGeometry(w, h), std({ map: canvasTex(Math.round(w * 400), Math.round(h * 400), draw), roughness: 0.5 })); o.position.set(x, y, z); o.rotation.y = ry; g.add(o); return o; }
  const font = (x, px, wt = 800) => { x.font = `${wt} ${px}px "Noto Sans TC",sans-serif`; };

  /* ---------- 色碼管線＋會動的流向箭頭 ---------- */
  const FLOW = [];
  const PIPE = { fire: { col: 0xc8202a, txt: '消防', ink: '#fff' }, water: { col: 0x2f78c8, txt: '給水', ink: '#fff' }, sewage: { col: 0x2a2b2e, txt: '污水', ink: '#f0c419' }, vent: { col: 0x9aa0a6, txt: '通氣', ink: '#222' } };
  const pipeMat = k => std({ color: PIPE[k].col, roughness: 0.42, metalness: 0.25 });
  function flowSleeve(g, a, b, r, kind) {   // 管外一圈半透明的流向箭頭帶，tick 時往前捲動
    const t = canvasTex(256, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = PIPE[kind].ink; x.globalAlpha = 0.95; for (let i = 0; i < 2; i++) { const y0 = i * 64; x.beginPath(); x.moveTo(w * 0.35, y0 + 10); x.lineTo(w * 0.65, y0 + 10); x.lineTo(w * 0.65, y0 + 30); x.lineTo(w * 0.8, y0 + 30); x.lineTo(w * 0.5, y0 + 58); x.lineTo(w * 0.2, y0 + 30); x.lineTo(w * 0.35, y0 + 30); x.closePath(); x.fill(); } });
    t.wrapS = t.wrapT = T.RepeatWrapping; const A = new T.Vector3(...a), B = new T.Vector3(...b), L = A.distanceTo(B); t.repeat.set(3, L / 0.9);
    const m = new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, opacity: 0.9 });
    const o = new T.Mesh(new T.CylinderGeometry(r * 1.03, r * 1.03, L, 14, 1, true), m); o.position.copy(A).add(B).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), B.clone().sub(A).normalize()); o.userData.keep = true; g.add(o);
    FLOW.push({ t, kind }); return o;
  }
  function pipeRun(g, pts, r, kind, opt = {}) {   // 多段管＋彎頭＋法蘭＋流向；pts 照流的方向排
    const m = pipeMat(kind);
    for (let i = 0; i < pts.length - 1; i++) { pipe(g, pts[i], pts[i + 1], r, m); if (!opt.noFlow && new T.Vector3(...pts[i]).distanceTo(new T.Vector3(...pts[i + 1])) > 1.2) flowSleeve(g, pts[i], pts[i + 1], r, kind); }
    for (let i = 1; i < pts.length - 1; i++) { const s = new T.Mesh(new T.SphereGeometry(r * 1.08, 14, 10), m); s.position.set(...pts[i]); g.add(s); }
    if (opt.label) { const [a, b] = [pts[opt.label[0]], pts[opt.label[0] + 1]]; const mid = a.map((v, k) => (v + b[k]) / 2);   // 管上的用途標籤
      const t = canvasTex(256, 64, (x, w, h) => { x.fillStyle = '#' + PIPE[kind].col.toString(16).padStart(6, '0'); x.fillRect(0, 0, w, h); x.fillStyle = PIPE[kind].ink; font(x, 34); x.textAlign = 'center'; x.fillText(`${PIPE[kind].txt}　${opt.label[1] || ''}`, w / 2, 44); });
      const lb = new T.Mesh(new T.CylinderGeometry(r * 1.06, r * 1.06, 0.34, 18, 1, true), std({ map: t, roughness: 0.5 })); lb.position.set(...mid); lb.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(...b).sub(new T.Vector3(...a)).normalize()); g.add(lb); }
  }
  function valve(g, p, axis, r, kind, gate = true) {   // 閘閥（手輪）或逆止閥
    const body = std({ color: kind === 'fire' ? 0xa81c24 : 0x3a4048, roughness: 0.45, metalness: 0.5 }), v = new T.Group(); v.position.set(...p); g.add(v);
    const bd = new T.Mesh(new T.CylinderGeometry(r * 1.5, r * 1.5, r * 3.2, 14), body); if (axis === 'x') bd.rotation.z = Math.PI / 2; else if (axis === 'z') bd.rotation.x = Math.PI / 2; v.add(bd);
    if (gate) { const st = new T.Mesh(new T.CylinderGeometry(0.018, 0.018, r * 4, 8), std({ color: 0xc0c4c8, metalness: 0.9, roughness: 0.25 })); st.position.y = r * 2.4; v.add(st);
      const wh = new T.Mesh(new T.TorusGeometry(r * 1.7, 0.016, 8, 20), std({ color: kind === 'fire' ? 0xd02a2a : 0x2f78c8, roughness: 0.5 })); wh.rotation.x = Math.PI / 2; wh.position.y = r * 4.3; v.add(wh);
      [0, 1].forEach(k => { const sp = new T.Mesh(new T.BoxGeometry(r * 3.3, 0.012, 0.012), wh.material); sp.position.y = r * 4.3; sp.rotation.y = k * Math.PI / 2; v.add(sp); }); }
    else { const cap = new T.Mesh(new T.BoxGeometry(r * 2.2, r * 1.4, r * 2.2), body); cap.position.y = r * 1.6; v.add(cap); }
    return v;
  }

  /* ---------- 壓力錶／溫度錶：真的有指針，讀數照巡檢資料 ---------- */
  const GAUGES = {};
  function gaugeDraw(x, w, h, p, v) {
    x.fillStyle = '#c9ccd0'; x.beginPath(); x.arc(w / 2, h / 2, w / 2 - 2, 0, 7); x.fill();
    x.fillStyle = '#fbfbf7'; x.beginPath(); x.arc(w / 2, h / 2, w / 2 - 14, 0, 7); x.fill();
    const max = p.hi * 1.4 || 10, a0 = Math.PI * 0.75, a1 = Math.PI * 2.25, ang = q => a0 + (a1 - a0) * Math.min(1, Math.max(0, q / max));
    x.lineWidth = 12; x.strokeStyle = '#3aa35a'; x.beginPath(); x.arc(w / 2, h / 2, w / 2 - 26, ang(p.lo), ang(p.hi)); x.stroke();
    x.strokeStyle = '#d23a2a'; x.beginPath(); x.arc(w / 2, h / 2, w / 2 - 26, ang(p.hi), a1); x.stroke();
    x.strokeStyle = '#222'; x.lineWidth = 3; for (let i = 0; i <= 10; i++) { const a = a0 + (a1 - a0) * i / 10; x.beginPath(); x.moveTo(w / 2 + Math.cos(a) * (w / 2 - 20), h / 2 + Math.sin(a) * (w / 2 - 20)); x.lineTo(w / 2 + Math.cos(a) * (w / 2 - 36), h / 2 + Math.sin(a) * (w / 2 - 36)); x.stroke(); }
    x.fillStyle = '#222'; font(x, 18, 700); x.textAlign = 'center'; x.fillText(p.unit, w / 2, h * 0.7); x.fillText(String(Math.round(max)), w / 2 + 52, h / 2 + 62);
    const a = ang(v); x.strokeStyle = '#c02020'; x.lineWidth = 5; x.beginPath(); x.moveTo(w / 2, h / 2); x.lineTo(w / 2 + Math.cos(a) * (w / 2 - 34), h / 2 + Math.sin(a) * (w / 2 - 34)); x.stroke();
    x.fillStyle = '#333'; x.beginPath(); x.arc(w / 2, h / 2, 9, 0, 7); x.fill();
  }
  function gauge(g, id, x, y, z, ry = 0, size = 0.16) {
    const p = PD.POINTS.find(q => q.id === id); if (!p) return;
    const t = canvasTex(256, 256, (c, w, h) => gaugeDraw(c, w, h, p, p.base)), m = std({ map: t, roughness: 0.25 });
    const grp = new T.Group(); grp.position.set(x, y, z); grp.rotation.y = ry; g.add(grp);
    const rim = new T.Mesh(new T.CylinderGeometry(size / 2 + 0.012, size / 2 + 0.012, 0.04, 24), std({ color: 0xb8bcc0, metalness: 0.9, roughness: 0.25 })); rim.rotation.x = Math.PI / 2; grp.add(rim);
    const face = new T.Mesh(new T.CircleGeometry(size / 2, 32), m); face.position.z = 0.021; grp.add(face);
    const gl = new T.Mesh(new T.CircleGeometry(size / 2, 32), new T.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.12, roughness: 0.02, clearcoat: 1 })); gl.position.z = 0.024; grp.add(gl);
    (GAUGES[id] = GAUGES[id] || []).push({ t, p });
  }
  function setGauge(id, v) { (GAUGES[id] || []).forEach(G => { const c = G.t.image, x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); gaugeDraw(x, c.width, c.height, G.p, v); G.t.needsUpdate = true; }); }

  /* ---------- 地坪：環氧樹脂（機房）＋走道線 ---------- */
  function epoxy(r, g, col, opt = {}) {
    const w = r.w - 0.3, d = r.d - 0.3, ppm = 40;
    const t = canvasTex(Math.round(w * ppm), Math.round(d * ppm), (x, W, Hh) => {
      x.fillStyle = col; x.fillRect(0, 0, W, Hh);
      const rr = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
      for (let i = 0; i < W * Hh / 60; i++) { x.fillStyle = `rgba(${rr() < 0.5 ? '255,255,255' : '0,0,0'},${rr() * 0.05})`; x.fillRect(rr() * W, rr() * Hh, 2, 2); }
      for (let i = 0; i < 18; i++) { const gx = rr() * W, gy = rr() * Hh, gr = x.createRadialGradient(gx, gy, 0, gx, gy, 60 + rr() * 120); gr.addColorStop(0, 'rgba(0,0,0,.06)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(gx - 200, gy - 200, 400, 400); }   // 使用痕跡
      if (opt.walk) { const z = (opt.walk - r.z0 - 0.15) * ppm; x.fillStyle = '#e9c23a'; x.fillRect(0, z - 0.6 * ppm, W, 4); x.fillRect(0, z + 0.6 * ppm, W, 4); }   // 黃色巡檢走道
    });
    const m = new T.MeshPhysicalMaterial({ map: t, roughness: 0.32, clearcoat: 0.85, clearcoatRoughness: 0.12 });
    const f = new T.Mesh(new T.BoxGeometry(w, 0.012, d), m); f.position.set(r.cx, 0.12, r.cz); f.receiveShadow = true; f.userData.keep = true; g.add(f);
  }

  /* ---------- 加壓機房：整間重做 ---------- */
  const SPOT = {};   // 巡檢時站的位置與面向
  function buildPumps(r, g) {
    const { x0, x1, cz, outZ, sgn } = r;   // 後排房間：outZ 是外牆，sgn 指向房內
    epoxy(r, g, '#6f8f7d', { walk: r.inZ - sgn * 0.0 });
    const conc = std({ color: 0xb9b6ae, roughness: 0.9 }), pad = (x, z, w, d) => { box(g, w, 0.16, d, conc, x, 0.2, z); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => cylY(g, 0.05, 0.05, std({ color: 0x222222, roughness: 0.9 }), x + a * (w / 2 - 0.15), 0.3, z + b * (d / 2 - 0.12), 10)); };
    // 1) 給水加壓泵組：三台立式多段泵（兩用一備）＋吸入／吐出集管＋隔膜壓力罐
    const wx0 = x0 + 2.2, wz = outZ + sgn * 2.2, water = pipeMat('water');
    pad(wx0 + 1.6, wz, 4.4, 1.4);
    for (let i = 0; i < 3; i++) { const x = wx0 + 0.3 + i * 1.3, pg = new T.Group(); pg.position.set(x, 0.33, wz); g.add(pg);
      const st = std({ color: 0x2f6fb0, roughness: 0.35, metalness: 0.3 }), steel = std({ color: 0xc9cdd1, metalness: 0.85, roughness: 0.25 });
      cylY(pg, 0.16, 0.12, std({ color: 0x3a3f46, metalness: 0.4, roughness: 0.5 }), 0, 0.06, 0);   // 底座
      cylY(pg, 0.11, 0.62, steel, 0, 0.43, 0);                                                    // 不鏽鋼泵殼（多段）
      for (let k = 0; k < 5; k++) cylY(pg, 0.115, 0.02, std({ color: 0x9aa0a6, metalness: 0.8, roughness: 0.3 }), 0, 0.2 + k * 0.11, 0);
      cylY(pg, 0.16, 0.08, std({ color: 0x5a6068, metalness: 0.5, roughness: 0.4 }), 0, 0.78, 0);   // 馬達座
      cylY(pg, 0.17, 0.42, st, 0, 1.03, 0); for (let k = 0; k < 10; k++) { const fin = box(pg, 0.02, 0.36, 0.06, st, Math.cos(k / 10 * Math.PI * 2) * 0.17, 1.03, Math.sin(k / 10 * Math.PI * 2) * 0.17); fin.rotation.y = -k / 10 * Math.PI * 2; }   // 馬達散熱鰭片
      cylY(pg, 0.14, 0.06, std({ color: 0x1e1f22, roughness: 0.6 }), 0, 1.27, 0);
      box(pg, 0.12, 0.1, 0.08, std({ color: 0x2a2c30 }), 0.17, 1.05, 0);   // 接線盒
      pipe(g, [x, 0.45, wz - sgn * 0.05], [x, 0.45, wz + sgn * 0.55], 0.05, water);   // 吸入
      pipe(g, [x, 0.62, wz - sgn * 0.0], [x, 0.62, wz - sgn * 0.5], 0.045, water); valve(g, [x, 0.62, wz - sgn * 0.32], 'z', 0.045, 'water', false);   // 逆止閥
      pipe(g, [x, 0.62, wz - sgn * 0.5], [x, 1.55, wz - sgn * 0.5], 0.045, water); valve(g, [x, 1.0, wz - sgn * 0.5], 'y', 0.045, 'water', true);
      gauge(g, 'wp', x + 0.1, 1.25, wz - sgn * 0.44, sgn > 0 ? 0 : Math.PI, 0.12);
      valve(g, [x, 0.45, wz + sgn * 0.38], 'z', 0.05, 'water', true); }
    pipeRun(g, [[x0 + 0.5, 0.45, wz + sgn * 0.55], [wx0 + 3.4, 0.45, wz + sgn * 0.55]], 0.08, 'water', { label: [0, '吸入'] });   // 吸入集管（從水池來）
    pipeRun(g, [[wx0 - 0.1, 1.55, wz - sgn * 0.5], [wx0 + 3.6, 1.55, wz - sgn * 0.5], [wx0 + 3.6, 3.2, wz - sgn * 0.5], [x1 - 0.4, 3.2, wz - sgn * 0.5]], 0.08, 'water', { label: [2, '往各樓層'] });
    const tank = cylY(g, 0.32, 0.9, std({ color: 0x2f6fb0, roughness: 0.3, metalness: 0.2 }), wx0 + 3.6, 0.78, wz + sgn * 0.35); void tank;   // 隔膜壓力罐
    const dome = new T.Mesh(new T.SphereGeometry(0.32, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), tank.material); dome.position.set(wx0 + 3.6, 1.23, wz + sgn * 0.35); g.add(dome);
    SPOT.wp = { x: wx0 + 1.6, z: wz + sgn * 1.35, h: sgn > 0 ? Math.PI : 0 };
    sign(g, 0.9, 0.3, (x, w, h) => { x.fillStyle = '#2f78c8'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; font(x, 52); x.textAlign = 'center'; x.fillText('給水加壓泵組', w / 2, 66); font(x, 30, 600); x.fillText('兩用一備・自動輪替', w / 2, 106); }, wx0 + 1.6, 2.0, outZ + sgn * 0.06, sgn > 0 ? 0 : Math.PI);

    // 2) 消防泵（臥式端吸）＋補壓泵＋消防泵控制盤
    const fx = wx0 + 6.4, fz = outZ + sgn * 2.3, red = std({ color: 0xc8202a, roughness: 0.38, metalness: 0.25 });
    pad(fx, fz, 2.6, 1.2);
    const fg = new T.Group(); fg.position.set(fx, 0.33, fz); g.add(fg);
    box(fg, 2.3, 0.08, 0.7, std({ color: 0x3a3f46, metalness: 0.5, roughness: 0.45 }), 0, 0.04, 0);
    const mot = new T.Mesh(new T.CylinderGeometry(0.28, 0.28, 0.9, 22), red); mot.rotation.z = Math.PI / 2; mot.position.set(0.55, 0.42, 0); fg.add(mot);
    for (let k = 0; k < 12; k++) { const fin = box(fg, 0.8, 0.02, 0.05, red, 0.55, 0.42 + Math.cos(k / 12 * Math.PI * 2) * 0.28, Math.sin(k / 12 * Math.PI * 2) * 0.28); fin.rotation.x = k / 12 * Math.PI * 2; }
    box(fg, 0.25, 0.2, 0.2, red, 0.55, 0.78, 0);
    const cpl = new T.Mesh(new T.CylinderGeometry(0.14, 0.14, 0.22, 16), std({ color: 0xf0c419, roughness: 0.5 })); cpl.rotation.z = Math.PI / 2; cpl.position.set(-0.04, 0.42, 0); fg.add(cpl);   // 聯軸器護罩
    const vol = new T.Mesh(new T.CylinderGeometry(0.3, 0.3, 0.26, 22), red); vol.rotation.z = Math.PI / 2; vol.position.set(-0.45, 0.42, 0); fg.add(vol);   // 蝸殼
    pipeRun(g, [[fx - 1.4, 0.75, fz], [fx - 0.75, 0.75, fz]], 0.1, 'fire', { noFlow: true });
    pipeRun(g, [[fx - 0.45, 0.95, fz], [fx - 0.45, 3.0, fz], [x1 - 0.4, 3.0, fz]], 0.1, 'fire', { label: [1, '往撒水送水'] });
    valve(g, [fx - 0.45, 1.6, fz], 'y', 0.1, 'fire', true); valve(g, [fx - 0.45, 1.2, fz], 'y', 0.1, 'fire', false);
    gauge(g, 'fp', fx - 0.45, 1.9, fz + sgn * 0.12, sgn > 0 ? 0 : Math.PI, 0.16);
    pipeRun(g, [[x0 + 0.5, 0.75, fz - sgn * 0.0], [fx - 1.4, 0.75, fz]], 0.1, 'fire', { label: [0, '吸入'] });
    // 補壓泵（小立式）
    const jx = fx + 1.8; pad(jx, fz + sgn * 0.1, 0.6, 0.6); cylY(g, 0.07, 0.5, std({ color: 0xc9cdd1, metalness: 0.85, roughness: 0.25 }), jx, 0.58, fz + sgn * 0.1); cylY(g, 0.1, 0.3, red, jx, 0.98, fz + sgn * 0.1);
    pipeRun(g, [[jx, 1.15, fz + sgn * 0.1], [jx, 2.6, fz + sgn * 0.1], [fx - 0.45, 2.6, fz + sgn * 0.1]], 0.04, 'fire', { noFlow: true });
    gauge(g, 'jp', jx, 1.5, fz + sgn * 0.16, sgn > 0 ? 0 : Math.PI, 0.1);
    // 消防泵控制盤（紅色，貼在牆上）
    const cp = new T.Group(); cp.position.set(fx + 0.2, 0, outZ + sgn * 0.3); g.add(cp);
    box(cp, 0.8, 1.5, 0.3, red, 0, 1.2, 0); box(cp, 0.62, 0.8, 0.01, std({ color: 0xeeeeee, roughness: 0.3 }), 0, 1.4, sgn * 0.16);
    ['#3c3', '#3c3', '#e33'].forEach((c, i) => { const l = new T.Mesh(new T.SphereGeometry(0.025, 10, 8), std({ color: c, emissive: c, emissiveIntensity: i === 2 ? 0.1 : 1.2 })); l.position.set(-0.15 + i * 0.15, 0.9, sgn * 0.17); cp.add(l); });
    sign(cp, 0.6, 0.14, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = '#c8202a'; font(x, 36); x.textAlign = 'center'; x.fillText('消防幫浦控制盤', w / 2, 42); }, 0, 1.75, sgn * 0.161, sgn > 0 ? 0 : Math.PI);
    SPOT.fp = { x: fx - 0.3, z: fz + sgn * 1.25, h: sgn > 0 ? Math.PI : 0 }; SPOT.jp = { x: jx, z: fz + sgn * 1.0, h: sgn > 0 ? Math.PI : 0 };

    // 3) 污水坑：格柵蓋、黃黑邊、兩台沉水泵的出水管、浮球控制箱
    const sx = x1 - 1.4, sz = r.inZ - sgn * 1.4;
    box(g, 1.6, 0.04, 1.4, std({ color: 0x1d1f22, roughness: 0.9 }), sx, 0.1, sz);
    const grate = canvasTex(256, 224, (x, w, h) => { x.fillStyle = '#2a2c2f'; x.fillRect(0, 0, w, h); x.fillStyle = '#8a8f96'; for (let i = 0; i < w; i += 14) x.fillRect(i, 0, 5, h); for (let j = 0; j < h; j += 56) x.fillRect(0, j, w, 6); });
    box(g, 1.4, 0.03, 1.2, std({ map: grate, metalness: 0.7, roughness: 0.45 }), sx, 0.135, sz);
    const stripe = canvasTex(256, 32, (x, w, h) => { for (let i = -2; i < 20; i++) { x.fillStyle = i % 2 ? '#f0c419' : '#1d1f22'; x.beginPath(); x.moveTo(i * 16, h); x.lineTo(i * 16 + 16, 0); x.lineTo(i * 16 + 32, 0); x.lineTo(i * 16 + 16, h); x.fill(); } });
    [[0, 0.68, 1.6, 0.12], [0, -0.68, 1.6, 0.12], [0.78, 0, 0.12, 1.4], [-0.78, 0, 0.12, 1.4]].forEach(([dx, dz, w, d]) => box(g, w, 0.02, d, std({ map: stripe, roughness: 0.6 }), sx + dx, 0.14, sz + dz));
    [-0.3, 0.3].forEach(dx => { pipeRun(g, [[sx + dx, 0.15, sz], [sx + dx, 2.4, sz], [sx + dx, 2.4, r.inZ - sgn * 0.3]], 0.05, 'sewage', { noFlow: true }); valve(g, [sx + dx, 0.9, sz], 'y', 0.05, 'sewage', false); });
    pipeRun(g, [[sx - 0.3, 2.4, r.inZ - sgn * 0.3], [x0 + 0.5, 2.4, r.inZ - sgn * 0.3]], 0.07, 'sewage', { label: [0, '往化糞池'] });
    const fb = new T.Group(); fb.position.set(sx + 0.95, 0, sz); g.add(fb); box(fb, 0.08, 1.6, 0.08, std({ color: 0x9aa0a6, metalness: 0.7 }), 0, 0.8, 0); box(fb, 0.36, 0.46, 0.18, std({ color: 0xd9dcde, roughness: 0.4 }), 0, 1.3, 0);
    [0x33cc55, 0xf0c419].forEach((c, i) => { const l = new T.Mesh(new T.SphereGeometry(0.02, 8, 6), std({ color: c, emissive: c, emissiveIntensity: 1 })); l.position.set(-0.08 + i * 0.16, 1.42, 0.1); fb.add(l); });
    sign(g, 0.7, 0.2, (x, w, h) => { x.fillStyle = '#1d1f22'; x.fillRect(0, 0, w, h); x.fillStyle = '#f0c419'; font(x, 44); x.textAlign = 'center'; x.fillText('污水坑　注意開口', w / 2, 58); }, sx, 1.6, sz - 0.0 + sgn * 0.0 - 0.01, 0).visible = false;
    SPOT.sp = { x: sx - 1.1, z: sz, h: Math.PI / 2 };
    // 4) 牆上：機房規定、緊急照明、滅火器
    rules(g, x1 - 2.8, outZ + sgn * 0.06, sgn > 0 ? 0 : Math.PI, '加壓機房');
    emLight(g, x0 + 1.2, 2.6, outZ + sgn * 0.08, sgn > 0 ? 0 : Math.PI); emLight(g, x1 - 1.2, 2.6, outZ + sgn * 0.08, sgn > 0 ? 0 : Math.PI);
    extinguisher(g, x1 - 0.6, outZ + sgn * 0.35, false);
    // 頂上排水溝蓋線（沿外牆）
    box(g, r.w - 0.6, 0.02, 0.2, std({ map: grate, metalness: 0.7, roughness: 0.45 }), r.cx, 0.13, outZ + sgn * 0.3);
    return true;   // 舊的三台卡通泵浦不畫了
  }
  function rules(g, x, z, ry, room) {
    sign(g, 0.62, 0.86, (c, w, h) => { c.fillStyle = '#fdfcf7'; c.fillRect(0, 0, w, h); c.fillStyle = '#1d4f8a'; c.fillRect(0, 0, w, 70); c.fillStyle = '#fff'; font(c, 40); c.textAlign = 'center'; c.fillText(room + '管理規定', w / 2, 50);
      c.fillStyle = '#222'; font(c, 22, 600); c.textAlign = 'left'; ['一、非值班人員未經許可不得進入', '二、操作盤體前先斷電、掛牌、上鎖', '三、巡檢每 2 小時一次並登錄', '四、機房內禁止堆放雜物、禁菸', '五、異常立即通報值班工程師', '六、地面保持乾燥，物品一律上架'].forEach((s, i) => c.fillText(s, 20, 118 + i * 40));
      c.fillStyle = '#c02020'; font(c, 22, 800); c.fillText('值班分機：#2201　巡脈人', 20, 370); }, x, 1.6, z, ry);
  }
  function emLight(g, x, y, z, ry) {   // 緊急照明（雙頭）
    const e = new T.Group(); e.position.set(x, y, z); e.rotation.y = ry; g.add(e);
    box(e, 0.34, 0.12, 0.08, std({ color: 0xf2f2ee, roughness: 0.4 }), 0, 0, 0.04);
    [-0.12, 0.12].forEach(dx => { const l = new T.Mesh(new T.SphereGeometry(0.045, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), std({ color: 0xffffff, emissive: 0xfff6d8, emissiveIntensity: 0.25 })); l.rotation.x = Math.PI; l.position.set(dx, -0.06, 0.06); e.add(l); });
    const led = new T.Mesh(new T.SphereGeometry(0.01, 6, 4), std({ color: 0x33dd55, emissive: 0x33dd55, emissiveIntensity: 1.5 })); led.position.set(0, 0.02, 0.085); e.add(led);
  }
  function extinguisher(g, x, z, co2) {
    const red = std({ color: 0xc8202a, roughness: 0.3, metalness: 0.2 }); cylY(g, 0.09, 0.5, red, x, 0.41, z); const tp = new T.Mesh(new T.SphereGeometry(0.09, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), red); tp.position.set(x, 0.66, z); g.add(tp);
    box(g, 0.05, 0.08, 0.05, std({ color: 0x222222 }), x, 0.73, z); if (co2) { cylY(g, 0.02, 0.4, std({ color: 0x222222 }), x + 0.1, 0.5, z); }
    box(g, 0.3, 0.06, 0.3, std({ color: 0x2a2c30 }), x, 0.15, z);   // 底座（不放地上）
  }

  /* ---------- 水池區：在原本的不鏽鋼水箱上加液位計、標示、管線色碼 ---------- */
  function addTanks(r, g) {
    const { cx, outZ, sgn } = r;
    epoxy(r, g, '#7d8f9a', {});
    [[-1, 'tk', '筏基蓄水池（生活用水）', '#2f78c8'], [1, 'ft', '消防水池（專用）', '#c8202a']].forEach(([s2, id, name, col]) => {
      const x = cx + s2 * 3.6, zf = outZ + sgn * 1.0 + sgn * 1.52;   // 水箱正面
      const lvl = new T.Group(); lvl.position.set(x + 1.6, 0, zf + sgn * 0.06); g.add(lvl);
      cylY(lvl, 0.035, 2.3, new T.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, roughness: 0.05 }), 0, 1.4, 0);
      const water = cylY(lvl, 0.028, 1, std({ color: id === 'ft' ? 0x6fa8dc : 0x6fa8dc, transparent: true, opacity: 0.85 }), 0, 0.3, 0); water.userData.lvl = id; LEVELS.push({ id, mesh: water });
      [0.25, 2.55].forEach(y => cylY(lvl, 0.05, 0.06, std({ color: 0x9aa0a6, metalness: 0.8 }), 0, y, 0));
      for (let k = 0; k <= 10; k++) box(lvl, k % 5 ? 0.04 : 0.08, 0.008, 0.01, std({ color: 0x222222 }), 0.07, 0.3 + k * 0.22, 0);
      sign(g, 1.6, 0.28, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; font(c, 54); c.textAlign = 'center'; c.fillText(name, w / 2, 76); }, x, 2.3, zf + sgn * 0.02, sgn > 0 ? 0 : Math.PI);
      sign(g, 0.6, 0.2, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#1d4f8a'; font(c, 30, 700); c.textAlign = 'center'; c.fillText('每半年清洗・水質檢驗', w / 2, 50); }, x - 1.2, 1.0, zf + sgn * 0.02, sgn > 0 ? 0 : Math.PI);
      SPOT[id] = { x: x + 1.6, z: zf + sgn * 0.85, h: sgn > 0 ? Math.PI : 0 };
      // 出水管（從水箱底部往加壓機房），依用途上色
      const kind = id === 'ft' ? 'fire' : 'water', py = id === 'ft' ? 0.75 : 0.45;
      pipeRun(g, [[x + 1.9, 0.3, zf - sgn * 0.05], [x + 1.9, py, zf + sgn * 0.3], [r.x1 + 0.4, py, zf + sgn * 0.3]], id === 'ft' ? 0.1 : 0.08, kind, { label: [1, '出水'] });
      valve(g, [x + 2.6, py, zf + sgn * 0.3], 'x', id === 'ft' ? 0.1 : 0.08, kind, true);
    });
    rules(g, r.x0 + 1.0, outZ + sgn * 0.06, sgn > 0 ? 0 : Math.PI, '水池區');
    emLight(g, r.x0 + 2.4, 2.6, outZ + sgn * 0.08, sgn > 0 ? 0 : Math.PI);
  }
  const LEVELS = [];

  /* ---------- 電氣室：絕緣墊、電纜架、乾式變壓器、緊急發電機、值班台、巡檢紀錄板 ---------- */
  function addElec(r, g) {
    const { x0, x1, outZ, inZ, sgn, cx } = r;   // 前排房間：outZ 是外牆（z>0），sgn 指向房內（負）
    epoxy(r, g, '#8a8f86', { walk: inZ - sgn * 0.0 + sgn * 1.2 });
    // 配電盤前的絕緣橡膠墊（黑色條紋）＋盤面名牌
    const mat = canvasTex(512, 64, (x, w, h) => { x.fillStyle = '#18191b'; x.fillRect(0, 0, w, h); x.fillStyle = '#26282b'; for (let i = 0; i < h; i += 8) x.fillRect(0, i, w, 3); x.fillStyle = '#f0c419'; font(x, 28); x.fillText('絕緣墊　高壓 25kV', 14, 42); });
    const mw = 9 * 1.5; box(g, mw, 0.012, 1.0, std({ map: mat, roughness: 0.95 }), x0 + 2 + 4 * 1.5, 0.135, outZ + sgn * 0.95);
    for (let i = 0; i < 9; i++) { const x = x0 + 2 + i * 1.5, hv = i < 3;
      sign(g, 0.5, 0.11, (c, w, h) => { c.fillStyle = hv ? '#c02020' : '#1d4f8a'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; font(c, 26); c.textAlign = 'center'; c.fillText(hv ? `高壓盤 HV-${i + 1}` : `低壓盤 LV-${i - 2}`, w / 2, 32); }, x, 2.2, outZ + sgn * 0.405, sgn > 0 ? 0 : Math.PI);
      if (i === 0 || i === 4) { const mtr = sign(g, 0.3, 0.16, (c, w, h) => { c.fillStyle = '#101418'; c.fillRect(0, 0, w, h); c.fillStyle = '#5cff9a'; font(c, 36, 700); c.fillText(i ? '382 V' : '22.6kV', 10, 44); }, x - 0.25, 1.55, outZ + sgn * 0.405, sgn > 0 ? 0 : Math.PI); METERS.push({ id: i ? 'lv' : 'hv', mesh: mtr }); } }
    const toWall = sgn > 0 ? Math.PI : 0; SPOT.hv = { x: x0 + 3.5, z: outZ + sgn * 1.7, h: toWall }; SPOT.lv = { x: x0 + 8.0, z: outZ + sgn * 1.7, h: toWall }; SPOT.pf = { x: x0 + 10.5, z: outZ + sgn * 1.7, h: toWall };
    sign(g, 0.5, 0.36, (c, w, h) => { c.fillStyle = '#f0c419'; c.fillRect(0, 0, w, h); c.fillStyle = '#111'; c.beginPath(); c.moveTo(w / 2, 14); c.lineTo(w - 30, h - 50); c.lineTo(30, h - 50); c.closePath(); c.lineWidth = 8; c.stroke(); font(c, 60, 900); c.textAlign = 'center'; c.fillText('⚡', w / 2, h - 66); font(c, 34); c.fillText('高壓危險', w / 2, h - 12); }, x0 + 2.75, 2.75, outZ + sgn * 0.06, sgn > 0 ? 0 : Math.PI);
    // 電纜架（梯型）沿配電盤上方，裡面一束束電纜
    const tray = std({ color: 0xa8adb2, metalness: 0.8, roughness: 0.35 }), ty = 3.15, tz = outZ + sgn * 0.6;
    [-0.2, 0.2].forEach(dz => box(g, r.w - 1.4, 0.08, 0.02, tray, cx, ty, tz + dz)); for (let x = x0 + 0.8; x < x1 - 0.6; x += 0.4) box(g, 0.03, 0.02, 0.4, tray, x, ty - 0.04, tz);
    const cab = [0x1d1f22, 0x2a2c30, 0x3a3020, 0x1d1f22]; cab.forEach((c, i) => { const cbl = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, r.w - 1.6, 8), std({ color: c, roughness: 0.6 })); cbl.rotation.z = Math.PI / 2; cbl.position.set(cx, ty + 0.0, tz - 0.12 + i * 0.075); g.add(cbl); });
    for (let x = x0 + 1.5; x < x1 - 1; x += 3) box(g, 0.04, 0.6, 0.04, tray, x, ty + 0.33, tz);   // 吊桿
    // 乾式模鑄變壓器（外加防護網）
    const tx = x0 + 17.6, tzz = outZ + sgn * 1.0, tg = new T.Group(); tg.position.set(tx, 0, tzz); g.add(tg);
    box(tg, 1.9, 0.1, 1.1, std({ color: 0x3a3f46, metalness: 0.5 }), 0, 0.17, 0);
    [-0.55, 0, 0.55].forEach(dx => { cylY(tg, 0.2, 1.1, std({ color: 0x5a6a3a, roughness: 0.35, metalness: 0.1 }), dx, 0.85, 0); cylY(tg, 0.13, 1.12, std({ color: 0x8a7a40, roughness: 0.45, metalness: 0.4 }), dx, 0.85, 0); });
    box(tg, 1.8, 0.14, 0.24, std({ color: 0x2a2c30, metalness: 0.5 }), 0, 1.48, 0); box(tg, 1.8, 0.14, 0.24, std({ color: 0x2a2c30, metalness: 0.5 }), 0, 0.3, 0);
    const mesh = canvasTex(128, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = '#c9cdd1'; x.lineWidth = 3; for (let i = 0; i < w; i += 12) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); } });
    mesh.wrapS = mesh.wrapT = T.RepeatWrapping; mesh.repeat.set(5, 5);
    const cage = new T.Mesh(new T.BoxGeometry(2.2, 2.0, 1.4), new T.MeshStandardMaterial({ map: mesh, transparent: true, alphaTest: 0.3, metalness: 0.7, roughness: 0.4, side: T.DoubleSide })); cage.position.set(0, 1.1, 0); tg.add(cage);
    sign(tg, 0.6, 0.16, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#c02020'; font(c, 32); c.textAlign = 'center'; c.fillText('乾式變壓器 1000kVA', w / 2, 44); }, 0, 1.75, -sgn * 0 + sgn * 0.71, sgn > 0 ? 0 : Math.PI);
    const tmp = sign(tg, 0.24, 0.12, (c, w, h) => { c.fillStyle = '#101418'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffb347'; font(c, 34, 700); c.fillText('62°C', 10, 36); }, 0.75, 1.3, sgn * 0.71, sgn > 0 ? 0 : Math.PI); METERS.push({ id: 'tr', mesh: tmp });
    SPOT.tr = { x: tx, z: tzz + sgn * 1.5, h: toWall };
    // 緊急發電機（柴油、開放式機座）＋日用油箱＋電瓶＋排氣管
    const gx = x0 + 4.0, gz = inZ - sgn * 1.6, gg = new T.Group(); gg.position.set(gx, 0, gz); g.add(gg);
    box(gg, 3.2, 0.16, 1.2, std({ color: 0xb9b6ae, roughness: 0.9 }), 0, 0.2, 0);   // 基座
    box(gg, 3.0, 0.12, 1.0, std({ color: 0x2a2c30, metalness: 0.5 }), 0, 0.34, 0);
    const eng = std({ color: 0x2f7d4a, roughness: 0.4, metalness: 0.3 });
    box(gg, 1.4, 0.8, 0.8, eng, -0.2, 0.8, 0); box(gg, 1.2, 0.18, 0.6, std({ color: 0x3a3f46, metalness: 0.6 }), -0.2, 1.29, 0);   // 引擎＋汽門蓋
    const alt = new T.Mesh(new T.CylinderGeometry(0.38, 0.38, 0.9, 22), std({ color: 0x3a4048, metalness: 0.6, roughness: 0.4 })); alt.rotation.z = Math.PI / 2; alt.position.set(0.95, 0.8, 0); gg.add(alt);   // 發電機
    box(gg, 0.2, 1.2, 1.0, std({ color: 0x1d1f22, metalness: 0.4 }), -1.25, 0.95, 0);   // 散熱水箱
    const rad = canvasTex(64, 64, (x, w, h) => { x.fillStyle = '#2a2c30'; x.fillRect(0, 0, w, h); x.fillStyle = '#5a5f66'; for (let i = 0; i < h; i += 4) x.fillRect(0, i, w, 1); });
    box(gg, 0.02, 1.0, 0.85, std({ map: rad, metalness: 0.6 }), -1.36, 0.95, 0);
    const ex = std({ color: 0xcfcac0, roughness: 0.8 }); pipe(gg, [-0.2, 1.4, 0], [-0.2, 3.3, 0], 0.09, ex); pipe(gg, [-0.2, 3.3, 0], [-0.2, 3.3, -sgn * 2.0], 0.09, ex);   // 排氣管（包保溫）
    box(gg, 0.5, 0.42, 0.34, std({ color: 0x2a2c30 }), 1.4, 0.58, 0.25);   // 電瓶箱
    box(gg, 0.6, 0.7, 0.4, std({ color: 0xd9c24a, roughness: 0.4 }), 1.75, 0.55, -0.6);   // 日用油箱
    const ctl = new T.Group(); ctl.position.set(1.0, 0, 0.62 * Math.sign(-sgn)); gg.add(ctl); box(ctl, 0.5, 0.5, 0.1, std({ color: 0xd9dcde }), 0, 1.3, 0);
    const scr = sign(ctl, 0.3, 0.16, (c, w, h) => { c.fillStyle = '#101418'; c.fillRect(0, 0, w, h); c.fillStyle = '#5cff9a'; font(c, 28, 700); c.fillText('AUTO 待機', 8, 40); }, 0, 1.38, 0.051 * Math.sign(-sgn), sgn > 0 ? Math.PI : 0); void scr;
    sign(gg, 0.9, 0.18, (c, w, h) => { c.fillStyle = '#2f7d4a'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; font(c, 36); c.textAlign = 'center'; c.fillText('緊急發電機 500kW', w / 2, 50); }, -0.2, 1.75, 0.0, sgn > 0 ? Math.PI : 0);
    SPOT.gen = { x: gx + 1.0, z: gz - sgn * 1.25, h: Math.PI - toWall }; SPOT.bat = { x: gx + 1.8, z: gz - sgn * 1.25, h: Math.PI - toWall };
    // CO2 滅火器（電氣火災用）、緊急照明、出口標示
    extinguisher(g, x0 + 15.6, outZ + sgn * 0.4, true); extinguisher(g, x0 + 15.9, outZ + sgn * 0.4, true);
    for (let x = x0 + 2; x < x1; x += 7) emLight(g, x, 2.65, outZ + sgn * 0.08, sgn > 0 ? 0 : Math.PI);
    // 值班台旁的巡檢紀錄板（每輪抄完更新）
    const lb = new T.Group(); lb.position.set(cx + 10.6, 0, inZ - sgn * 0.35); lb.rotation.y = sgn > 0 ? Math.PI : 0; g.add(lb);
    [-0.62, 0.62].forEach(dx => box(lb, 0.05, 1.8, 0.05, std({ color: 0x9aa0a6, metalness: 0.7 }), dx, 0.9, 0));
    BOARD = new T.Mesh(new T.PlaneGeometry(1.2, 0.84), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 })); BOARD.position.set(0, 1.35, 0.03); BOARD.userData.keep = true; lb.add(BOARD);
    box(lb, 1.26, 0.9, 0.03, std({ color: 0xb8bcc2, metalness: 0.6 }), 0, 1.35, 0.0);
    SPOT.desk = { x: cx + 10.6, z: inZ - sgn * 1.2, h: Math.PI - toWall };
  }
  const METERS = []; let BOARD = null;
  function setMeter(id, v, unit) { METERS.filter(m => m.id === id).forEach(m => { const t = m.mesh.material.map, c = t.image, x = c.getContext('2d'); x.fillStyle = '#101418'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = id === 'tr' ? (v > 95 ? '#ff4040' : '#ffb347') : '#5cff9a'; font(x, id === 'tr' ? 34 : 36, 700); x.fillText(`${v}${unit}`, 10, id === 'tr' ? 36 : 44); t.needsUpdate = true; }); }
  function drawBoard(rows) {
    if (!BOARD) return; const t = canvasTex(1024, 720, (x, w, h) => {
      x.fillStyle = '#f7f7f2'; x.fillRect(0, 0, w, h); x.fillStyle = '#1d2a3a'; font(x, 40, 900); x.fillText('B2 機房巡檢紀錄', 24, 52);
      font(x, 22, 600); x.fillStyle = '#556'; x.fillText(`${dayKey()}　值班：巡脈人　（模擬機房讀數）`, 400, 50);
      const pts = PD.POINTS, cw = (w - 210) / Math.max(1, rows.length);
      font(x, 19, 700); x.fillStyle = '#2b3a4a'; rows.forEach((r, i) => x.fillText(`${String(r.h).padStart(2, '0')}:00`, 210 + i * cw, 92)); x.fillRect(20, 100, w - 40, 2);
      pts.forEach((p, k) => { const y = 132 + k * 44; x.fillStyle = '#222'; font(x, 18, 600); x.fillText(p.name.replace(/（.*）/, '').slice(0, 10), 24, y);
        rows.forEach((r, i) => { const v = r.v[p.id]; if (!v) return; x.fillStyle = v.ok ? '#222' : '#c0302a'; font(x, 20, v.ok ? 600 : 900); x.fillText(String(v.v), 210 + i * cw, y); });
        x.strokeStyle = 'rgba(0,0,0,.08)'; x.beginPath(); x.moveTo(20, y + 12); x.lineTo(w - 20, y + 12); x.stroke(); });
      x.fillStyle = '#1d6a3a'; font(x, 20, 700); x.fillText(S.note || '交接：無待辦異常', 24, h - 22);
    });
    BOARD.material.map && BOARD.material.map.dispose(); BOARD.material.map = t; BOARD.material.needsUpdate = true;
  }

  /* ---------- 巡脈人的樣子：安全帽上的頭燈、反光背心 ---------- */
  function dressUp(d) {
    if (!d || d._plantDressed) return; d._plantDressed = true;
    const lamp = new T.Group(); lamp.position.set(0, 0.42, 0.42); d.head.add(lamp);
    const bd = new T.Mesh(new T.BoxGeometry(0.16, 0.1, 0.08), std({ color: 0x1d1f22, roughness: 0.5 })); lamp.add(bd);
    const lens = new T.Mesh(new T.CircleGeometry(0.04, 16), std({ color: 0xffffff, emissive: 0xfff2c8, emissiveIntensity: 1.6 })); lens.position.z = 0.041; lamp.add(lens);
    const strap = new T.Mesh(new T.TorusGeometry(0.47, 0.02, 6, 30), std({ color: 0x2a2c30 })); strap.rotation.x = Math.PI / 2; strap.position.y = 0.32; d.head.add(strap);
    // 反光背心：在軀幹外包一層螢光黃綠，加兩條銀色反光條
    const bb = new T.Box3().setFromObject(d.torso), inv = new T.Matrix4().copy(d.torso.matrixWorld).invert(), sz = new T.Vector3(); bb.getSize(sz);
    const s = d.torso.getWorldScale(new T.Vector3()), rr = Math.max(sz.x, sz.z) / 2 / Math.max(1e-3, s.x);
    const vest = new T.Mesh(new T.CylinderGeometry(rr * 1.03, rr * 1.08, 0.5 / Math.max(1e-3, s.y), 24, 1, true), std({ color: 0xc6e600, roughness: 0.6, side: T.DoubleSide }));
    const c = bb.getCenter(new T.Vector3()).applyMatrix4(inv); vest.position.set(0, c.y, 0); d.torso.add(vest);
    [0.08, -0.1].forEach(dy => { const band = new T.Mesh(new T.CylinderGeometry(rr * 1.045, rr * 1.06, 0.05 / Math.max(1e-3, s.y), 24, 1, true), std({ color: 0xe8ecf0, metalness: 0.9, roughness: 0.15, emissive: 0x666a70, emissiveIntensity: 0.4 })); band.position.set(0, c.y + dy / Math.max(1e-3, s.y), 0); d.torso.add(band); });
  }

  /* ---------- 值班：交接、每 2 小時巡一輪、異常處理 ---------- */
  const S = { key: null, rows: [], done: {}, note: '', ev: null, busy: false, shift: false };
  function addStates() {
    const st = (k, o) => Object.assign({ k, b: 'working', kind: '互動', seat: 'stand', face: 'calm', fx: [], say: '', extra: 1 }, o);
    [st('p-handover', { pose: 'stand-holding-paper', hold: 'doc', n: '交接班', d: '看上一班的交接簿，問清楚還沒處理完的事' }),
      st('p-read', { pose: 'stand-holding-paper', hold: 'pen', n: '巡檢抄表', d: '敲一下錶面確認指針沒卡，抄下讀數，跟門檻和上一輪比', face: 'think' }),
      st('p-fix', { pose: 'packing-box', hold: 'box', n: '處理異常', d: '先保安全、再止損、最後找原因，每一步寫時間', face: 'think' }),
      st('p-log', { pose: 'whiteboard', hold: 'pen', n: '寫巡檢紀錄', d: '把這一輪的讀數寫上紀錄板和交接簿' }),
    ].forEach(s => { if (!C.SBY[s.k]) { C.STATES.push(s); C.SBY[s.k] = s; } });
  }
  const me = () => C.dolls.find(d => d.role && d.role.id === 'facility');
  const say = (d, s) => { d.say.textContent = s; d.say.className = 'say'; d.say.dataset.empty = s ? '' : '1'; d.sayUntil = C.now() + Math.min(6, 2.4 + s.length * 0.12); d.arrived = true; C.logDiary(d, `說：「${s}」`); };
  function go(d, key, sp, note, cb) {
    const tok = {}; d._pTok = tok; const pt = C.P(sp.x, sp.z);
    C.setState(d, key, { dest: { fi: B2, pt: C.P(pt.x, pt.z), heading: sp.h }, say: '', note });
    const fire = () => { if (d._pTok !== tok) return; d._pTok = null; cb && cb(); }; d.onArrive = fire;
    later(120, () => { if (d._pTok === tok) { C.setState(d, key, { dest: { fi: B2, pt: C.P(pt.x, pt.z), heading: sp.h }, instant: true, quiet: true }); fire(); } });
  }
  const ctxOf = key => { const m = +key.slice(5, 7); return { hot: m >= 6 && m <= 9, rain: PD.hash(key + '雨') < (m >= 5 && m <= 9 ? 0.45 : 0.2), event: PD.dayEvent(key) }; };
  const fmt = (p, v) => `${v.v}${p.unit === '%' ? '%' : p.unit ? ' ' + p.unit : ''}`;
  const ROUTE = ['hv', 'lv', 'pf', 'tr', 'gen', 'bat', 'wp', 'fp', 'jp', 'sp', 'tk', 'ft'];
  function round(r, done) {
    const d = me(), key = S.key, cx = ctxOf(key), row = { h: PD.ROUNDS[r], v: {} }; S.busy = true;
    S.ev = C.joinEvent([d], 'plant', 1e6);
    let i = 0;
    const next = () => {
      if (i >= ROUTE.length) return finish();
      const id = ROUTE[i++], p = PD.POINTS.find(q => q.id === id), sp = SPOT[id]; if (!p || !sp) return next();
      go(d, 'p-read', sp, `巡檢：${p.name}`, () => {
        const v = PD.reading(p, key, r, cx); row.v[id] = v; showReading(id, v.v);
        if (v.ok) { say(d, `${String(row.h).padStart(2, '0')}:00，${p.name} ${fmt(p, v)}，正常。`); later(4.5, next); return; }
        say(d, `${p.name} ${fmt(p, v)}？先敲一下錶……複查一次，還是 ${v.v}。`);
        const ev = cx.event && cx.event.id === id ? cx.event : null;
        later(5, () => { C.setState(d, 'p-fix', { dest: { stay: true }, say: '', quiet: true });
          C.logDiary(d, `${String(row.h).padStart(2, '0')}:00 異常：${ev ? ev.why : p.name + ' ' + fmt(p, v)}。照應變卡：先確認不影響人身安全，再止損，最後找原因`);
          C.feed(`巡脈人：B2 ${ev ? ev.why : p.name + '讀數偏高'}，正在處理`, d);
          later(14, () => { const fix = ev ? ev.fix : '再觀察一輪，寫進交接簿'; say(d, ev ? '找到原因了，處理好，數值回來了。' : '再觀察一輪。'); C.logDiary(d, `處理完：${fix}`); S.note = `交接：${ev ? ev.why.replace(/\d.*$/, '') : p.name}已處理，下一班第一輪先看這一項`; C.feed(`巡脈人：${fix}`, d); showReading(id, p.base); later(5, next); }); });
      });
    };
    const finish = () => go(d, 'p-log', SPOT.desk, '回值班台寫紀錄', () => {
      S.rows.push(row); drawBoard(S.rows);
      const bad = Object.entries(row.v).filter(([, v]) => !v.ok).length;
      C.logDiary(d, `${String(row.h).padStart(2, '0')}:00 這輪巡完 12 個點：${bad ? bad + ' 個偏離，已處理並寫進交接簿' : '全部在範圍內'}；${cx.rain ? '今天有雨，集水坑多看了一眼' : '集水坑正常'}`);
      say(d, bad ? '紀錄寫好了，交接簿也註記了。' : '這輪都正常，錶上寫的才算。');
      later(4, () => { C.endEvent(S.ev); S.ev = null; S.busy = false; d.nextThink = C.now() + 3; done && done(); });
    });
    later(1, next);
  }
  function showReading(id, v) {
    const p = PD.POINTS.find(q => q.id === id); if (!p) return;
    if (GAUGES[id]) setGauge(id, v);
    if (id === 'hv') setMeter('hv', v, 'kV'); if (id === 'lv') setMeter('lv', v, ' V'); if (id === 'tr') setMeter('tr', v, '°C');
    LEVELS.filter(l => l.id === id).forEach(l => { const k = Math.max(0.05, Math.min(1, v / 100)); l.mesh.scale.y = k * 2.2; l.mesh.position.y = 0.3 + k * 1.1; });
  }
  function handover(d, inOut) {
    S.ev = C.joinEvent([d], 'plant', 1e6);
    go(d, 'p-handover', SPOT.desk, inOut ? '接班' : '交班', () => {
      if (inOut) { const y = new Date(Date.parse(S.key) - 864e5).toISOString().slice(0, 10), ye = PD.dayEvent(y);
        say(d, ye ? `夜班說昨天${ye.why.replace(/\d.*$/, '')}處理過了，我第一輪先看那裡。` : '交接簿看過了，夜班沒有留待辦。早班開始。');
        C.logDiary(d, `08:00 接班：看夜班交接簿${ye ? '，昨天的「' + ye.why + '」已處理，今天第一輪複查' : '，沒有待辦異常'}；鑰匙、對講機、測電筆點交`); }
      else { say(d, '交給夜班：' + (S.note || '今天沒有待辦異常') + '。'); C.logDiary(d, `20:00 交班給夜班：${S.note || '無待辦異常'}；巡檢紀錄 ${S.rows.length} 輪寫在板上`); }
      later(6, () => { C.endEvent(S.ev); S.ev = null; d.nextThink = C.now() + 3; });
    });
  }
  function settle(h) {   // 打開頁面時已經過了的巡檢：直接把紀錄補上
    const cx = ctxOf(S.key); PD.ROUNDS.forEach((rh, r) => { if (rh < 8 || rh > h - 0.34 || S.done[r]) return; S.done[r] = 1; const row = { h: rh, v: {} }; PD.POINTS.forEach(p => { row.v[p.id] = PD.reading(p, S.key, r, cx); showReading(p.id, row.v[p.id].v); }); S.rows.push(row); });
    if (cx.event && PD.ROUNDS[cx.event.round] < h) S.note = `交接：${cx.event.why.replace(/\d.*$/, '')}已處理，下一班第一輪先看這一項`;
    drawBoard(S.rows);
  }
  function shift(h) { const d = me(); if (!d) return; const on = h >= 7.9 && h < 20.1; d.owl = on ? 0 : 1.2;
    if (on && !d.hidden && !d.event && d.state && ['go-home', 'box', 'off-work'].includes(d.state.k)) C.setState(d, 'focus', { note: '值班中，不能離開機房' }); }

  function init() {
    T = window.THREE; C = R.ctx; PD = window.PLANT_DATA; if (!T || !C || !PD) return false;
    B2 = C.FLOORS.findIndex(f => f.tag === 'B2'); if (B2 < 0) return false;
    addStates(); dressUp(me()); inited = true; return true;
  }
  R.deco = R.deco || {};
  R.deco.pumps = (r, g, h) => { H = h; T = h.T; PD = window.PLANT_DATA; if (!PD) return false; const n0 = g.children.length, ok = buildPumps(r, g); g.children.slice(n0).forEach(keep); return ok; };   // 只標自己加的；原本 keep(g) 會把整層（含水箱室與牆面）都標成不合併（2026-12-14 §5）
  let acc = 0;
  R.zone({
    id: 'b2-plant',
    room(r, g, fl, fi, h) { if (fl.tag !== 'B2') return; H = h; T = h.T; PD = window.PLANT_DATA; if (!PD) return;
      const n0 = g.children.length; if (r.id === 'tanks') addTanks(r, g); if (r.id === 'elec') addElec(r, g); g.children.slice(n0).forEach(keep); },
    tick(t, dt) {
      if (!inited) { if (!R.ctx || !init()) return; }
      FLOW.forEach(f => { f.t.offset.y -= dt * (f.kind === 'fire' ? 0.15 : 0.35); });
      if ((acc += dt) < 1) return; acc = 0;
      const key = dayKey(), h = hourNow(); shift(h);
      if (S.key !== key) { Object.assign(S, { key, rows: [], done: {}, note: '', busy: false }); S.shift = false; S.out = false; settle(h); }
      const d = me(); if (!d || d.hidden || d.riding || d.event || S.busy) return;
      if (d.fi !== B2) return;   // 還沒到機房（剛上班、或去吃飯）
      if (!S.shift && h >= 8 && h < 8.5) { S.shift = true; return handover(d, true); }
      if (!S.out && h >= 19.9 && h < 20.1) { S.out = true; return handover(d, false); }
      const r = PD.ROUNDS.findIndex((rh, i) => rh >= 8 && rh <= 18 && !S.done[i] && h >= rh && h < rh + 0.5);
      if (r >= 0) { S.done[r] = 1; round(r, null); }
    },
  });
  R.plant = { S, run: (r = 1) => { if (!inited) init(); S.done[r] = 1; round(r, null); }, SPOT };
})();
