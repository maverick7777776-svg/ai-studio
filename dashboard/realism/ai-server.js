/* AI 伺服器 1–14 集助理工作區・第一批（2026-12-14，老闆確認分區表後開工）
 *
 * 這批蓋的：3F 分析區東牆「AI 伺服器總台」看板、4F AI 開發區第 1 站（整座機櫃爆炸拆解）、第 7 站（網路）、第 8 站（自研晶片）工作台。
 * 位置與分站都讀 dashboard/world/zoning.js；每集內容讀 dashboard/ai-server/teardown-1-14.json；規則在 dashboard/ai-server/core/stations.js。
 * 這是助理工作區，不是展覽：每站都能查資料（翻原集與研究書）、看分析（研究卡）、開派工單、把證據送 3F 金融辦公室證據桌；
 * 量化只當證據層，不是買賣訊號、不接下單；106 家只畫來源有的分段計數與具名 4 家，其餘標待補，不編造。
 * 開放世界（openworld.js）走近站點會出現互動提示，按 E／點一下開面板；面板裡「上一站／下一站／總台點一站」老闆會自己走過去。
 */
(function () {
  'use strict';
  const R = window.OFFICE_REALISM; if (!R) return;
  const ZN = window.YUYU_ZONING, K = window.AI_SERVER_CORE; if (!ZN || !K) return;
  const PI = Math.PI, Y0 = 0.125, BATCH = 1;
  let T = null, DATA = null, PLAN = [];
  const S = { hub: null, rack: null, kiosks: {}, explode: 0, explodeGoal: 0, spin: 0, spinGoal: 0, glow: { key: '', until: 0 }, state: K.emptyState(), loaded: false, open: null };
  const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LC = () => window.LIFE_CORE || null;
  const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nowIso = () => new Date(Date.now() + 8 * 3600e3).toISOString().replace('Z', '+08:00');
  const FLOOR_NAME = { '2F': '2F AI 實作教室', '3F': '3F', '4F': '4F', B2: 'B2 機房層', RF: 'RF 屋頂' };
  const ROOM_NAME = { rnd: 'AI 開發區', lab: '測試實驗室', workshop: 'AI 實作教室', pumps: '加壓機房', tanks: '水箱室', elec: '電氣室', solar: '太陽能板', intel: '分析區' };
  const where = s => `${s.floor} ${ROOM_NAME[s.room] || s.room}`;

  /* ---------- 資料：teardown 用 fetch（不改原檔），存檔用 localStorage（壞檔退備份） ---------- */
  function load() {
    try { const raw = localStorage.getItem(K.SAVE_KEY), bak = localStorage.getItem(K.SAVE_KEY + '.bak'); S.state = K.unpack(LC(), raw, bak ? [bak] : []).data; } catch (e) { S.state = K.emptyState(); }
    const url = new URL('ai-server/teardown-1-14.json', document.baseURI).href;
    fetch(url).then(r => (r.ok ? r.json() : Promise.reject(r.status))).then(j => { DATA = j; PLAN = K.stationPlan(ZN, DATA); S.loaded = true; drawAll(); })
      .catch(e => { console.warn('AI 伺服器資料讀不到', e); S.loadErr = String(e); drawAll(); });
  }
  function save() {
    try { const prev = localStorage.getItem(K.SAVE_KEY); if (prev) localStorage.setItem(K.SAVE_KEY + '.bak', prev); localStorage.setItem(K.SAVE_KEY, K.pack(LC(), S.state, nowIso())); } catch (e) { /* 無痕模式存不了：只留在這次 */ }
    // 讀回驗證：寫進去的和讀出來的要一樣，不一樣就提示
    try { const back = K.unpack(LC(), localStorage.getItem(K.SAVE_KEY)).data; S.readBack = back.tasks.length === S.state.tasks.length && back.evidence.length === S.state.evidence.length; } catch (e) { S.readBack = false; }
    drawAll();
  }

  /* ---------- 小工具 ---------- */
  const std = (o) => new T.MeshStandardMaterial(o);
  function box(g, w, h, d, m, x, y, z, cast = true) { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; g.add(o); return o; }
  function canvasTex(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData = { c }; return t; }
  const font = (x, px, wt = 800) => { x.font = `${wt} ${px}px "Noto Sans TC","WenQuanYi Zen Hei",sans-serif`; };
  function clip(x, s, w) { s = String(s || ''); if (x.measureText(s).width <= w) return s; while (s.length > 1 && x.measureText(s + '…').width > w) s = s.slice(0, -1); return s + '…'; }
  function wrap(x, s, w, maxLines) { const out = []; let line = ''; for (const ch of String(s || '')) { if (x.measureText(line + ch).width > w) { out.push(line); line = ch; if (out.length === maxLines) break; } else line += ch; } if (out.length < maxLines && line) out.push(line); if (out.length === maxLines && line && out[maxLines - 1] !== line) out[maxLines - 1] = clip(x, out[maxLines - 1] + '…', w); return out; }
  const dyn = o => { o.userData.keep = true; o.userData.noNav = true; o.traverse && o.traverse(c => { c.userData.keep = true; c.userData.noNav = true; }); return o; };
  function screen(g, tex, w, h, x, y, z, ry, intensity = 0.85) {
    const m = new T.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: intensity, roughness: 0.3 }); m.userData.keep = true;
    const p = new T.Mesh(new T.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.rotation.y = ry; p.userData.keep = true; p.castShadow = false; g.add(p); return p;
  }

  /* ---------- 3F 總台看板（分析區東牆，面向西） ---------- */
  function buildHub(r, g) {
    const H = ZN.aiServer.hub, W = 3.0, Hh = W * 9 / 16, cx = H.anchor.x, cz = H.anchor.z, cy = Y0 + 1.72;
    const dark = std({ color: 0x111418, roughness: 0.5, metalness: 0.4 });
    box(g, 0.06, Hh + 0.08, W + 0.08, dark, cx + 0.02, cy, cz);
    S.hub = { tex: canvasTex(1600, 900) };
    screen(g, S.hub.tex, W, Hh, cx - 0.015, cy, cz, -PI / 2, 0.9).name = 'ai-server-hub';
    const tg = canvasTex(640, 72), x = tg.userData.c.getContext('2d'); x.fillStyle = '#1d1b22'; x.fillRect(0, 0, 640, 72); x.fillStyle = '#7cc4ff'; font(x, 32); x.fillText('AI 伺服器 1–14 集・總台', 18, 48); tg.needsUpdate = true;
    const nm = new T.Mesh(new T.PlaneGeometry(1.6, 0.18), std({ map: tg, roughness: 0.5 })); nm.rotation.y = -PI / 2; nm.position.set(cx - 0.03, cy - Hh / 2 - 0.17, cz); nm.userData.keep = true; g.add(nm);
    drawHub();
  }
  function drawHub() {
    if (!S.hub) return; const t = S.hub.tex, x = t.userData.c.getContext('2d'), W = 1600, H = 900;
    x.fillStyle = '#0b1017'; x.fillRect(0, 0, W, H); x.fillStyle = '#4fb3ff'; x.fillRect(0, 0, W, 6);
    x.fillStyle = '#f2ead8'; font(x, 44); x.fillText('AI 伺服器 1–14 集・助理工作區總台', 36, 66);
    x.fillStyle = '#8b96a5'; font(x, 22, 600); x.fillText('查資料・做分析・開會・支援量化｜原集鎖定不改順序｜不是展覽', 36, 102);
    if (!DATA) { x.fillStyle = '#e8c36a'; font(x, 30); x.fillText(S.loadErr ? '資料讀不到：' + S.loadErr : '讀取 14 集資料中……', 36, 180); t.needsUpdate = true; return; }
    // 左：14 站（兩欄）
    x.fillStyle = '#c9d1db'; font(x, 26); x.fillText('14 站（依原集順序）', 36, 152);
    PLAN.forEach((s, i) => {
      const col = i < 7 ? 0 : 1, row = i % 7, X = 36 + col * 400, Y = 176 + row * 70, ok = K.built(s, BATCH), seen = S.state.visited.includes(s.ep);
      x.fillStyle = ok ? 'rgba(79,179,255,.14)' : 'rgba(255,255,255,.04)'; x.fillRect(X, Y, 384, 60);
      x.fillStyle = ok ? '#4fb3ff' : '#5b6573'; font(x, 30); x.fillText(String(s.ep), X + 12, Y + 41);
      x.fillStyle = '#f2ead8'; font(x, 24); x.fillText(clip(x, s.title, 170), X + 60, Y + 28);
      x.fillStyle = '#9aa5b4'; font(x, 18, 600); x.fillText(clip(x, where(s), 190), X + 60, Y + 52);
      x.fillStyle = ok ? (seen ? '#5fc39a' : '#7cc4ff') : '#6b7684'; font(x, 18, 700); x.textAlign = 'right'; x.fillText(ok ? (seen ? '✓ 去過' : '可巡') : `第 ${s.batch} 批`, X + 372, Y + 28); x.textAlign = 'left';
    });
    // 中：四條流
    const fx = 860; x.fillStyle = '#c9d1db'; font(x, 26); x.fillText('四條流', fx, 152);
    K.flowsOverview(ZN, DATA).forEach((f, i) => {
      const Y = 176 + i * 96; x.fillStyle = f.color; x.fillRect(fx, Y + 6, 10, 72);
      x.fillStyle = '#f2ead8'; font(x, 24); x.fillText(f.name, fx + 24, Y + 30);
      x.fillStyle = '#9aa5b4'; font(x, 17, 600); x.fillText(clip(x, f.where, 300), fx + 24, Y + 56);
      x.fillStyle = '#c9d1db'; font(x, 16, 600); x.fillText(clip(x, f.id === 'money' ? '每一集都有錢流 → 106 家地圖' : '第 ' + f.stations.map(s => s.ep).join('、') + ' 集', 300), fx + 24, Y + 78);
    });
    // 右：106 家地圖
    const mx = 1200, M = K.supplierMapView(DATA); x.fillStyle = '#c9d1db'; font(x, 26); x.fillText(`供應商地圖 ${M.total} 家`, mx, 152);
    const maxC = Math.max(...M.segments.map(s => s.count), 1);
    M.segments.forEach((s, i) => {
      const Y = 176 + i * 92, w = 340 * s.count / maxC;
      x.fillStyle = ['#7cc4ff', '#e8c36a', '#ff8a6a'][i % 3]; x.fillRect(mx, Y + 34, w, 18);
      x.fillStyle = '#f2ead8'; font(x, 22); x.fillText(`${s.name} ${s.count} 家`, mx, Y + 24);
      x.fillStyle = '#9aa5b4'; font(x, 15, 600); x.fillText(clip(x, s.categories.join('、'), 360), mx, Y + 74);
    });
    x.fillStyle = '#e8c36a'; font(x, 17, 700); wrap(x, `具名 ${M.named.length} 家：${M.named.join('、')}`, 360, 2).forEach((l, k) => x.fillText(l, mx, 470 + k * 24));
    x.fillStyle = '#9aa5b4'; font(x, 16, 600); wrap(x, `其餘 ${M.pending} 家待補來源，不編造｜${M.asOf}`, 360, 2).forEach((l, k) => x.fillText(l, mx, 524 + k * 22));
    // 下：派工、證據、存檔
    const st = S.state; x.fillStyle = 'rgba(255,255,255,.05)'; x.fillRect(36, 690, W - 72, 150);
    x.fillStyle = '#c9d1db'; font(x, 24); x.fillText(`派工單 ${st.tasks.length} 張｜送證據桌 ${st.evidence.length} 張｜去過 ${st.visited.length}/14 站`, 56, 732);
    const last = st.tasks.slice(-2).reverse(); x.fillStyle = '#9aa5b4'; font(x, 18, 600);
    last.forEach((tk, i) => x.fillText(clip(x, `${tk.id}　${tk.question}`, W - 140), 56, 770 + i * 28));
    if (!last.length) x.fillText('還沒有派工單：到任一站按「開派工單」', 56, 770);
    x.fillStyle = S.readBack === false ? '#e35d6a' : '#5fc39a'; font(x, 16, 700); x.textAlign = 'right';
    x.fillText(S.readBack === false ? '存檔讀回不一致，請重開' : (st.tasks.length || st.evidence.length ? '已存檔・讀回核對 OK' : ''), W - 56, 732); x.textAlign = 'left';
    x.fillStyle = '#5b6573'; font(x, 16, 600); x.fillText('量化只當證據層，不是買賣訊號、不接下單、不放私人庫存｜不構成投資建議', 36, H - 22);
    t.needsUpdate = true;
  }

  /* ---------- 4F 第 1 站：整座機櫃（爆炸拆解，正面朝東） ---------- */
  function buildRack(st, g) {
    const A = st.anchor, root = new T.Group(); root.position.set(A.x, Y0, A.z); root.name = 'ai-ep01-rack'; g.add(root);
    const steel = std({ color: 0x1b1d21, roughness: 0.42, metalness: 0.75 }), alu = std({ color: 0x9aa0a8, roughness: 0.32, metalness: 0.85 });
    const epoxy = std({ color: 0x3a3f46, roughness: 0.85 }), yellow = std({ color: 0xf2c21a, roughness: 0.5 });
    // 底座（環氧地坪＋黃色警示邊）＋圍欄（站在外面看，欄杆高 0.95 m）
    box(root, 2.4, 0.04, 2.0, epoxy, 0, 0.02, 0, false).receiveShadow = true;
    [[-1.2, 0, 0.04, 2.0], [1.2, 0, 0.04, 2.0], [0, -1.0, 2.4, 0.04], [0, 1.0, 2.4, 0.04]].forEach(([x, z, w, d]) => box(root, w, 0.012, d, yellow, x, 0.046, z, false));
    const post = std({ color: 0x2b2e33, roughness: 0.4, metalness: 0.6 }), belt = std({ color: 0x3a6fb0, roughness: 0.6 });
    const P = [[-1.15, -0.95], [1.15, -0.95], [1.15, 0.95], [-1.15, 0.95]];
    P.forEach(([x, z]) => { box(root, 0.06, 0.95, 0.06, post, x, 0.5, z); box(root, 0.22, 0.03, 0.22, post, x, 0.03, z); });
    P.forEach(([x, z], i) => { const [x2, z2] = P[(i + 1) % 4], L = Math.hypot(x2 - x, z2 - z); const b = box(root, L, 0.05, 0.012, belt, (x + x2) / 2, 0.9, (z + z2) / 2, false); b.rotation.y = -Math.atan2(z2 - z, x2 - x); });
    // 機櫃本體（框）：0.6 寬 × 1.2 深 × 2.3 高
    const rack = new T.Group(); root.add(rack); S.rack = { root, rack, parts: {}, layers: [[], [], [], []] };
    [[-0.6, -0.3], [-0.6, 0.3], [0.6, -0.3], [0.6, 0.3]].forEach(([x, z]) => box(rack, 0.045, 2.3, 0.045, steel, x, 1.17, z));
    [0.06, 2.3].forEach(y => { box(rack, 1.24, 0.05, 0.62, steel, 0, y, 0); });
    // 外殼與支架（第 2 層）：側板、前門、後門
    const side = std({ color: 0x23262b, roughness: 0.5, metalness: 0.6 });
    const perf = canvasTex(128, 256), px = perf.userData.c.getContext('2d'); px.fillStyle = '#16181b'; px.fillRect(0, 0, 128, 256); px.fillStyle = '#3a3e44'; for (let j = 3; j < 256; j += 6) for (let i = 3 + (j % 12 ? 3 : 0); i < 128; i += 6) px.fillRect(i, j, 2.4, 2.4); perf.needsUpdate = true; perf.wrapS = perf.wrapT = T.RepeatWrapping; perf.repeat.set(2, 4);
    const doorM = std({ map: perf, roughness: 0.45, metalness: 0.6 });
    const sideL = dyn(box(rack, 1.2, 2.2, 0.02, side, 0, 1.17, -0.32)), sideR = dyn(box(rack, 1.2, 2.2, 0.02, side, 0, 1.17, 0.32));
    const front = dyn(box(rack, 0.02, 2.2, 0.6, doorM, 0.62, 1.17, 0)), back = dyn(box(rack, 0.02, 2.2, 0.6, doorM, -0.62, 1.17, 0));
    S.rack.shell = [{ o: sideL, base: sideL.position.clone(), dir: [0, 1.0, -0.12] }, { o: sideR, base: sideR.position.clone(), dir: [0, 1.0, 0.12] }, { o: front, base: front.position.clone(), dir: [0.12, 0, 0.66] }, { o: back, base: back.position.clone(), dir: [-0.12, 0, -0.66] }];
    // 72 GPU：18 個運算盤（每盤 4 顆 GPU＋2 顆 CPU）、9 個 NVLink 交換盤、上下電源架
    const trayC = std({ color: 0x2a2d33, roughness: 0.4, metalness: 0.7 }), trayS = std({ color: 0x262a31, roughness: 0.4, metalness: 0.7 }), gpuM = std({ color: 0x0f1012, roughness: 0.3, metalness: 0.3 }), goldM = std({ color: 0xc9a14a, roughness: 0.35, metalness: 0.9 });
    const ledG = new T.MeshBasicMaterial({ color: 0x3ad67a }), ledB = new T.MeshBasicMaterial({ color: 0x4fb3ff }), psuM = std({ color: 0x3c4048, roughness: 0.5, metalness: 0.5 });
    const trays = []; let y = 0.16;
    const add = (kind, n, h, gap) => { for (let k = 0; k < n; k++) { const tg = new T.Group(); tg.position.set(0, y, 0); rack.add(tg); trays.push({ o: tg, kind, base: tg.position.clone(), k: trays.length }); y += h + gap;
      box(tg, 1.08, h, 0.54, kind === 'psu' ? psuM : kind === 'switch' ? trayS : trayC, 0, 0, 0, false);
      box(tg, 0.012, h * 0.7, 0.5, kind === 'switch' ? std({ color: 0x1d2a3a, roughness: 0.5 }) : std({ color: 0x101114, roughness: 0.6 }), 0.545, 0, 0, false);
      if (kind === 'compute') { for (let q = 0; q < 4; q++) { box(tg, 0.16, 0.012, 0.16, gpuM, 0.18 - (q % 2) * 0.26, h / 2 + 0.006, q < 2 ? -0.13 : 0.13, false); box(tg, 0.08, 0.014, 0.08, goldM, 0.18 - (q % 2) * 0.26, h / 2 + 0.012, q < 2 ? -0.13 : 0.13, false); } box(tg, 0.012, 0.01, 0.06, ledG, 0.552, 0, 0.2, false); }
      if (kind === 'switch') { for (let q = 0; q < 8; q++) box(tg, 0.012, h * 0.4, 0.035, ledB, 0.552, 0, -0.2 + q * 0.055, false); }
      if (kind === 'psu') { for (let q = 0; q < 6; q++) box(tg, 0.012, h * 0.55, 0.07, std({ color: 0x55595f, roughness: 0.4 }), 0.552, 0, -0.21 + q * 0.084, false); }
      dyn(tg); } };
    add('psu', 3, 0.075, 0.012); y += 0.02; add('compute', 8, 0.05, 0.012); y += 0.02; add('switch', 9, 0.044, 0.008); y += 0.02; add('compute', 10, 0.05, 0.012); y += 0.02; add('psu', 3, 0.075, 0.012);
    S.rack.trays = trays; S.rack.parts = { gpu: trays.filter(t => t.kind === 'compute'), nvlink: trays.filter(t => t.kind === 'switch'), psu: trays.filter(t => t.kind === 'psu') };
    // CDU（液冷分配單元）在機櫃北側
    const cdu = new T.Group(); cdu.position.set(0, 0, -0.72); root.add(cdu); const cduM = std({ color: 0xdfe3e6, roughness: 0.45, metalness: 0.3 });
    box(cdu, 0.8, 1.7, 0.42, cduM, 0, 0.9, 0);
    box(cdu, 0.012, 0.36, 0.3, new T.MeshBasicMaterial({ color: 0x1c3550 }), 0.406, 1.3, 0, false);
    [-0.1, 0.1].forEach((z, i) => { const p = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 0.6, 12), std({ color: i ? 0xd0453a : 0x3a7bd0, roughness: 0.4, metalness: 0.5 })); p.position.set(-0.3, 1.95, z); cdu.add(p); });
    dyn(cdu); S.rack.parts.cdu = [{ o: cdu }];
    // 屋頂冷卻（縮小模型，拆開時浮在機櫃上方，提醒熱最後要從屋頂排出去）
    const roof = new T.Group(); roof.position.set(0, 2.55, 0); root.add(roof); roof.visible = false;
    box(roof, 0.9, 0.18, 0.5, std({ color: 0xc8ccd0, roughness: 0.5, metalness: 0.4 }), 0, 0, 0, false);
    [-0.22, 0.22].forEach(x => { const f = new T.Mesh(new T.CylinderGeometry(0.17, 0.17, 0.02, 24), std({ color: 0x2a2d33, roughness: 0.6 })); f.position.set(x, 0.1, 0); roof.add(f); });
    dyn(roof); S.rack.roof = roof; S.rack.parts.roof = [{ o: roof }];
    // 資料／電／熱流線（第 3 層）：資料藍（交換盤↔運算盤）、電黃（後方匯流排）、熱紅藍（液冷歧管→CDU）
    const line = (color, pts) => { const m = new T.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false }); const geo = new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), 40, 0.016, 6); const o = new T.Mesh(geo, m); o.userData.keep = true; o.userData.noNav = true; root.add(o); return o; };
    S.rack.flows = [
      line(0x4fb3ff, [[0.66, 0.45, 0.22], [0.8, 0.9, 0.24], [0.8, 1.45, 0.24], [0.66, 1.85, 0.22]]),
      line(0x4fb3ff, [[0.66, 0.6, -0.22], [0.78, 1.0, -0.24], [0.78, 1.3, -0.24], [0.66, 1.7, -0.22]]),
      line(0xf2c21a, [[-0.66, 0.2, 0.0], [-0.72, 0.8, 0.0], [-0.72, 1.6, 0.0], [-0.66, 2.15, 0.0]]),
      line(0xff6a4d, [[-0.62, 1.9, -0.18], [-0.5, 2.15, -0.5], [-0.3, 1.95, -0.72]]),
      line(0x3a7bd0, [[-0.62, 0.5, -0.18], [-0.5, 0.4, -0.5], [-0.3, 0.5, -0.72]]),
      line(0xff6a4d, [[-0.3, 2.0, -0.72], [-0.1, 2.35, -0.4], [0, 2.5, 0]]),
    ];
    // 供應商與瓶頸標籤（第 4 層）：面向東（站的人那一側）
    S.rack.labels = [];
    const label = (txt, sub, color, x, y, z) => { const t = canvasTex(512, 128), c = t.userData.c.getContext('2d'); c.fillStyle = 'rgba(12,16,22,.86)'; c.fillRect(0, 0, 512, 128); c.fillStyle = color; c.fillRect(0, 0, 8, 128); c.fillStyle = '#f2ead8'; font(c, 40); c.fillText(clip(c, txt, 480), 22, 54); c.fillStyle = '#aab4c2'; font(c, 28, 600); c.fillText(clip(c, sub, 480), 22, 100); t.needsUpdate = true;
      const m = new T.MeshBasicMaterial({ map: t, transparent: true, opacity: 0, depthWrite: false }); const o = new T.Mesh(new T.PlaneGeometry(0.84, 0.21), m); o.rotation.y = PI / 2; o.position.set(x, y, z); o.userData.keep = true; o.userData.noNav = true; root.add(o); S.rack.labels.push(o); return o; };
    label('GPU 運算盤 ×18', '72 顆 GPU｜上游：晶片、HBM、封裝、載板', '#4fb3ff', 1.16, 1.7, 0.52);
    label('NVLink 交換盤 ×9', '櫃內資料流｜中游：網路', '#7cc4ff', 1.16, 1.2, 0.52);
    label('電源架', '電從這裡進｜下游：供電', '#f2c21a', 1.16, 0.5, 0.52);
    label('CDU 液冷分配', '熱由液冷帶走｜下游：水冷', '#ff6a4d', 1.16, 1.1, -0.62);
    S.rack.bottleneck = label('瓶頸', '讀取中', '#e35d6a', 1.16, 2.32, 0.0);
  }
  function updateRackLabels() {
    if (!S.rack || !DATA) return; const c = K.stationCard(DATA, 1); if (!c) return;
    const t = S.rack.bottleneck.material.map, x = t.userData.c.getContext('2d'); x.clearRect(0, 0, 512, 128); x.fillStyle = 'rgba(40,12,16,.88)'; x.fillRect(0, 0, 512, 128); x.fillStyle = '#e35d6a'; x.fillRect(0, 0, 8, 128);
    x.fillStyle = '#f2ead8'; font(x, 36); x.fillText('瓶頸', 22, 50); x.fillStyle = '#ffd2d2'; font(x, 28, 700); x.fillText(clip(x, c.bottleneck, 480), 22, 100); t.needsUpdate = true;
  }
  function rackTick(dt) {
    const Rk = S.rack; if (!Rk) return;
    const k = reduce() ? 1 : Math.min(1, dt * 3.2);
    S.explode += (S.explodeGoal - S.explode) * k; S.spin += (S.spinGoal - S.spin) * k;
    if (Math.abs(S.explode - S.explodeGoal) < 1e-3) S.explode = S.explodeGoal;
    Rk.rack.rotation.y = S.spin;
    const c = DATA ? K.stationCard(DATA, 1, S.explode) : null, L = c ? c.layers.map(l => l.open) : [S.explode, S.explode, S.explode, S.explode];
    const [core, shell, flows, labels] = [L[0] || 0, L[1] || 0, L[2] || 0, L[3] || 0];
    // 外殼先開（第 2 層），運算盤再拉出（第 1 層）
    Rk.shell.forEach(s => s.o.position.set(s.base.x + s.dir[0] * shell, s.base.y + s.dir[1] * shell, s.base.z + s.dir[2] * shell));
    const n = Rk.trays.length, mid = (n - 1) / 2;
    Rk.trays.forEach(t => { const f = t.k / (n - 1); t.o.position.set(t.base.x + core * (0.3 + 0.25 * Math.abs(f - 0.5) * 2), t.base.y + core * (t.k - mid) * 0.02, t.base.z); });
    Rk.roof.visible = core > 0.02; Rk.roof.position.y = 2.55 + core * 0.35;
    Rk.flows.forEach((o, i) => { o.material.opacity = Math.min(1, flows * 1.1) * (0.85 + 0.15 * Math.sin(performance.now() / 300 + i)); o.visible = flows > 0.01; });
    Rk.labels.forEach(o => { o.material.opacity = labels; o.visible = labels > 0.01; });
    // 點零件：亮 3 秒（狀態變了才改材質）
    const g = S.glow, on = g.until > performance.now(), gk = on ? g.key : '';
    if (gk === Rk.glowKey) return; Rk.glowKey = gk;
    Object.entries(Rk.parts).forEach(([key, list]) => list.forEach(p => p.o.traverse(m => { if (!m.isMesh || !m.material || !m.material.emissive) return; if (!m.userData.e0) m.userData.e0 = m.material.emissive.getHex(); m.material.emissive.setHex(key === gk ? 0x2a5a8a : m.userData.e0); })));
  }

  /* ---------- 4F 第 7、8 站：工作台（AI 開發區東端靠牆，螢幕朝站的人） ---------- */
  function buildKiosk(st, g) {
    const A = st.anchor, k = new T.Group(); k.position.set(A.x, Y0, A.z); k.rotation.y = st.stand ? st.stand.h : 0; g.add(k);
    const body = std({ color: 0x2b2f36, roughness: 0.45, metalness: 0.5 }), top = std({ color: 0xd9d4c8, roughness: 0.6 });
    box(k, 0.72, 0.92, 0.42, body, 0, 0.46, 0); box(k, 0.78, 0.04, 0.5, top, 0, 0.94, -0.02);
    const tex = canvasTex(1024, 640), sc = new T.Group(); sc.position.set(0, 1.32, -0.05); sc.rotation.x = -0.32; k.add(sc);
    box(sc, 0.74, 0.48, 0.035, std({ color: 0x111418, roughness: 0.4, metalness: 0.4 }), 0, 0, 0.02);
    screen(sc, tex, 0.7, 0.4375, 0, 0, -0.0, PI, 0.9);
    box(k, 0.06, 0.4, 0.06, body, 0, 1.1, 0.06);
    S.kiosks[st.ep] = { tex, st, explode: 0.5 }; drawKiosk(st.ep);
  }
  function drawKiosk(ep) {
    const K2 = S.kiosks[ep]; if (!K2) return; const t = K2.tex, x = t.userData.c.getContext('2d'), W = 1024, H = 640;
    x.fillStyle = '#0b1017'; x.fillRect(0, 0, W, H); x.fillStyle = '#4fb3ff'; x.fillRect(0, 0, W, 6);
    const c = DATA ? K.stationCard(DATA, ep, K2.explode) : null;
    x.fillStyle = '#f2ead8'; font(x, 44); x.fillText(c ? `第 ${c.ep} 集・${c.title}` : `第 ${ep} 集`, 28, 64);
    if (!c) { x.fillStyle = '#e8c36a'; font(x, 26); x.fillText('讀取中……', 28, 120); t.needsUpdate = true; return; }
    x.fillStyle = '#9aa5b4'; font(x, 20, 600); x.fillText(clip(x, `${c.guide.name}（${c.guide.skill}）・按 E 開研究卡`, 960), 28, 100);
    // 拆解圖：每一層一條，拆得越開間距越大
    c.layers.forEach((l, i) => { const y = 140 + i * (58 + l.open * 22), w = 520 - i * 40, xx = 28 + l.open * i * 26;
      x.fillStyle = ['#4fb3ff', '#7cc4ff', '#e8c36a', '#ff8a6a'][i % 4]; x.globalAlpha = 0.25 + 0.75 * (0.4 + 0.6 * l.open); x.fillRect(xx, y, w, 44); x.globalAlpha = 1;
      x.fillStyle = '#0b1017'; font(x, 22, 800); x.fillText(clip(x, l.name, w - 24), xx + 12, y + 30); });
    const R2 = 600; x.fillStyle = '#c9d1db'; font(x, 22); x.fillText('瓶頸', R2, 160); x.fillStyle = '#ffd2d2'; font(x, 22, 700); wrap(x, c.bottleneck, 390, 3).forEach((l, k) => x.fillText(l, R2, 192 + k * 30));
    x.fillStyle = '#c9d1db'; font(x, 22); x.fillText('錢流', R2, 310); x.fillStyle = '#d8f0e0'; font(x, 22, 700); wrap(x, c.moneyFlow, 390, 3).forEach((l, k) => x.fillText(l, R2, 342 + k * 30));
    x.fillStyle = '#c9d1db'; font(x, 22); x.fillText('流向', R2, 460); x.fillStyle = '#7cc4ff'; font(x, 22, 700); x.fillText(clip(x, c.flow, 390), R2, 492);
    x.fillStyle = '#5b6573'; font(x, 16, 600); x.fillText('量化只當證據層，不是買賣訊號｜原集鎖定，研究另寫成對', 28, H - 20);
    t.needsUpdate = true;
  }
  function drawAll() { drawHub(); Object.keys(S.kiosks).forEach(ep => drawKiosk(+ep)); updateRackLabels(); }

  /* ---------- 開放世界：靠近提示、開面板 ---------- */
  const FLI = tag => { const O = window.__office; return O && O.FLOORS ? O.FLOORS.findIndex(f => f.tag === tag) : -1; };
  function near(fi, x, z) {
    const H = ZN.aiServer.hub;
    if (fi === FLI(H.floor) && Math.hypot(x - H.stand.x, z - H.stand.z) < 1.4) return { id: 'hub', label: '看 AI 伺服器總台（14 站、四條流、106 家）' };
    for (const s of ZN.aiServer.stations) {
      if (s.batch > BATCH || !s.stand || fi !== FLI(s.floor)) continue;
      if (Math.hypot(x - s.stand.x, z - s.stand.z) < 1.25) { const p = PLAN.find(q => q.ep === s.ep); return { id: 'ep' + s.ep, label: `第 ${s.ep} 集${p ? '・' + p.title : ''}：研究卡、拆解、派工` }; }
    }
    return null;
  }
  const OW = () => window.OPENWORLD;
  // 走到某一站：蓋好的站走到站位；還沒蓋的站走到那個房間中間（面板照樣能看研究卡）
  function walkTo(ep) {
    const s = ZN.aiServer.stations.find(q => q.ep === ep), O = window.__office, ow = OW(); if (!s || !O || !ow) return;
    const fi = FLI(s.floor); if (fi < 0) return;
    const done = () => { if (s.batch <= BATCH) open('ep' + ep); else { ow.toast(`第 ${ep} 集・${(PLAN.find(q => q.ep === ep) || {}).title || ''}`, `${where(s)}的實體工作台在第 ${s.batch} 批；研究卡已能看`); openCard(ep); } };
    if (s.stand) ow.goTo(fi, s.stand.x, s.stand.z, s.stand.h, done);
    else { const r = O.FLOORS[fi].rooms.find(q => q.id === s.room); ow.goTo(fi, r ? r.cx : 0, r ? r.cz : 0, null, done); }
  }
  function walkHub() { const H = ZN.aiServer.hub, ow = OW(); if (ow) ow.goTo(FLI(H.floor), H.stand.x, H.stand.z, H.stand.h, () => open('hub')); }

  const CSS = `#owSheet.ais{width:min(600px,calc(100vw - 20px));max-height:min(64vh,620px);overflow:auto;overscroll-behavior:contain}
#owSheet.ais .row{display:flex;gap:10px;align-items:center;margin:6px 0}#owSheet.ais .row label{flex:0 0 64px;font-size:12.5px;color:#d8c49a}#owSheet.ais input[type=range]{flex:1;accent-color:#7cc4ff;min-height:32px}
#owSheet.ais dl{margin:6px 0 0;display:grid;grid-template-columns:64px 1fr;gap:4px 10px;font-size:13.5px}#owSheet.ais dt{color:#d8c49a}#owSheet.ais dd{margin:0}
#owSheet.ais .chip{display:inline-block;padding:2px 8px;border-radius:999px;font-size:12px;margin-right:4px;color:#111}
#owSheet.ais .parts{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}#owSheet.ais .parts button{min-height:36px;padding:6px 10px;background:#2c3a4a;color:#dfe9f5}
#owSheet.ais .note{font-size:12px;color:#d8c49a;margin-top:8px}#owSheet.ais .st{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:6px;margin:6px 0}
#owSheet.ais .st button{text-align:left}#owSheet.ais h5{margin:10px 0 4px;font-size:12.5px;color:#e8cf95;letter-spacing:.12em}`;
  function css() { if (document.getElementById('aisCss')) return; const st = document.createElement('style'); st.id = 'aisCss'; st.textContent = CSS; document.head.appendChild(st); }
  const FLOWC = { data: '#4fb3ff', power: '#f2c21a', heat: '#ff6a4d' }, FLOWN = { data: '資料', power: '電', heat: '熱' };

  function cardHtml(c, rack) {
    const chips = c.flows.map(f => `<span class="chip" style="background:${FLOWC[f]}">${FLOWN[f]}</span>`).join('');
    return `<p style="margin:0 0 6px;font-size:13px;color:#cfe3ff">${esc(c.guide.name || '')}：${esc(c.guide.line || '')}</p>
<dl><dt>一句話</dt><dd>${esc(c.summary)}</dd><dt>零件</dt><dd>${esc(c.parts)}</dd><dt>流向</dt><dd>${chips}${esc(c.flow)}</dd>
<dt>瓶頸</dt><dd>${esc(c.bottleneck)}</dd><dt>錢流</dt><dd>${esc(c.moneyFlow)}</dd><dt>量化證據</dt><dd>${esc(c.evidence.use)}<br><small style="color:#d8c49a">${esc(c.evidence.rule)}</small></dd></dl>
<div class="row"><label for="aisEx">拆解</label><input id="aisEx" type="range" min="0" max="100" value="${Math.round((rack ? S.explodeGoal : (S.kiosks[c.ep] || { explode: 0.5 }).explode) * 100)}" aria-label="拆解程度"></div>
${rack ? `<div class="row"><label for="aisSpin">轉向</label><input id="aisSpin" type="range" min="-180" max="180" value="${Math.round(S.spinGoal * 180 / PI)}" aria-label="機櫃轉向（度）"></div>
<div class="parts" role="group" aria-label="點零件看說明">${[['gpu', 'GPU 運算盤'], ['nvlink', 'NVLink 交換盤'], ['psu', '電源架'], ['cdu', 'CDU 液冷'], ['roof', '屋頂冷卻']].map(([k, n]) => `<button type="button" data-part="${k}">${n}</button>`).join('')}</div><p class="note" id="aisPart">拆解拉到底：外殼打開、運算盤拉出、流線與供應商標籤出現。</p>` : ''}
<p class="note">拆解層：${c.layers.map(l => esc(l.name)).join(' → ')}</p>`;
  }
  const PART = {
    gpu: '運算盤：一櫃 18 盤、每盤 4 顆 GPU＋2 顆 CPU，共 72 顆 GPU。上游錢流：晶片製造、HBM、封裝、載板（2F 第 2–6 集）。',
    nvlink: 'NVLink 交換盤：9 盤，把 72 顆 GPU 連成像一顆大晶片，櫃內資料流在這裡。中游：網路（第 7 集）。',
    psu: '電源架：上下各一組，把機房電轉成機櫃用電，背後匯流排送到每一盤。下游：供電（B2 第 11 集）。',
    cdu: 'CDU 液冷分配單元：冷液送進每一盤、熱液帶回來交換。下游：水冷（B2 第 9 集）。',
    roof: '屋頂冷卻：熱最後要從屋頂排出去（縮小模型）。下游：散熱（B2 第 10 集）、電網（RF 第 12 集）。',
  };
  function stationOpts(c) {
    const o = [];
    if (c.prevEp) { const p = PLAN.find(q => q.ep === c.prevEp); o.push({ label: '← 上一站', sub: `${c.prevEp} ${p ? p.title : ''}`, fn: () => walkTo(c.prevEp) }); }
    if (c.nextEp) { const p = PLAN.find(q => q.ep === c.nextEp); o.push({ label: '下一站 →', sub: `${c.nextEp} ${p ? p.title : ''}`, fn: () => walkTo(c.nextEp) }); }
    o.push({ label: '翻原集', sub: '圖書館・鎖定原文', fn: () => openBook('original') });
    o.push({ label: '翻研究', sub: '圖書館・成對研究', fn: () => openBook('research') });
    o.push({ label: '開派工單', sub: '查→析→會→派→證據', fn: () => { S.state = K.addTask(S.state, DATA, c.ep, { now: nowIso() }); save(); OW().toast('派工單已存檔', `${S.state.tasks[S.state.tasks.length - 1].id}・總台看得到`); } });
    o.push({ label: '送證據桌', sub: '3F 金融辦公室', fn: () => { const n = S.state.evidence.length; S.state = K.addEvidence(S.state, DATA, c.ep, { now: nowIso() }); save(); OW().toast(S.state.evidence.length > n ? '已送量化證據桌' : '這一集已經送過了', '只當證據，不是買賣訊號'); } });
    o.push({ label: '回總台', sub: '3F 分析區', fn: () => walkHub() });
    return o;
  }
  function openBook(layer) {
    const L = window.YUYU_LIBRARY, cat = (window.__LIBRARY__ && window.__LIBRARY__.books) || [];
    const b = cat.find(x => x.layer === layer && (layer === 'original' ? x.title === 'AI 伺服器 1–14 集' : x.title === 'AI 伺服器 1–14 集研究'));
    if (!L || !b) { OW().toast('圖書館還沒開', '3F 投資研究圖書館'); return; }
    OW().closeSheet(); L.openBook(b.id);
  }
  function openCard(ep) {   // 只看研究卡（沒有實體工作台的站，從總台或路過時看）
    const c = DATA && K.stationCard(DATA, ep, 0.5); const ow = OW(); if (!c || !ow) return;
    css(); ow.sheet(`第 ${c.ep} 集・${c.title}`, stationOpts(c), cardHtml(c, false).replace(/<div class="row">[\s\S]*?<\/div>/, ''), 'ais');
  }
  function open(id) {
    const ow = OW(); if (!ow) return; css();
    if (!DATA) { ow.toast('AI 伺服器資料讀取中', S.loadErr || '稍等一下再按'); return; }
    if (id === 'hub') return openHub();
    const ep = +String(id).replace('ep', ''), c = K.stationCard(DATA, ep, ep === 1 ? S.explodeGoal : (S.kiosks[ep] || {}).explode);
    if (!c) return;
    S.state = K.markVisited(S.state, ep); save();
    const el = ow.sheet(`第 ${c.ep} 集・${c.title}`, stationOpts(c), cardHtml(c, ep === 1), 'ais');
    const ex = el.querySelector('#aisEx'), sp = el.querySelector('#aisSpin');
    if (ex) ex.oninput = () => { const v = ex.value / 100; if (ep === 1) S.explodeGoal = v; else if (S.kiosks[ep]) { S.kiosks[ep].explode = v; drawKiosk(ep); } };
    if (sp) sp.oninput = () => { S.spinGoal = sp.value * PI / 180; };
    el.querySelectorAll('[data-part]').forEach(b => (b.onclick = () => { S.glow = { key: b.dataset.part, until: performance.now() + 3000 }; const p = el.querySelector('#aisPart'); if (p) p.textContent = PART[b.dataset.part]; if (S.explodeGoal < 0.6) { S.explodeGoal = 0.75; if (ex) ex.value = 75; } }));
  }
  function openHub() {
    const ow = OW(), M = K.supplierMapView(DATA), flows = K.flowsOverview(ZN, DATA), st = S.state;
    const list = PLAN.map(s => `<button type="button" data-ep="${s.ep}">${s.ep}・${esc(s.title)}<small>${esc(where(s))}・${K.built(s, BATCH) ? (st.visited.includes(s.ep) ? '✓ 去過' : '可巡') : `第 ${s.batch} 批`}</small></button>`).join('');
    const fl = flows.map(f => `<div style="margin:3px 0"><span class="chip" style="background:${f.color}">${esc(f.name)}</span>${esc(f.where)}</div>`).join('');
    const seg = M.segments.map(s => `<div style="margin:3px 0">${esc(s.name)} <b>${s.count}</b> 家：${esc(s.categories.join('、'))}</div>`).join('');
    const tasks = st.tasks.slice(-5).reverse().map(t => `<div style="margin:3px 0;font-size:12.5px">${esc(t.id)}・${esc(t.question)}</div>`).join('') || '<div style="font-size:12.5px;color:#d8c49a">還沒有派工單：到任一站按「開派工單」。</div>';
    const html = `<p style="margin:0;font-size:12.5px;color:#cfe3ff">${esc(ZN.aiServer.rule)}</p>
<h5>14 站（點一站，老闆自己走過去）</h5><div class="st">${list}</div>
<h5>四條流</h5>${fl}
<h5>供應商地圖 ${M.total} 家（${esc(M.asOf)}）</h5>${seg}<p class="note">${esc(M.note)}。具名：${esc(M.named.join('、'))}。${esc(M.rule)}</p>
<h5>派工單 ${st.tasks.length} 張・證據卡 ${st.evidence.length} 張</h5>${tasks}${S.readBack === false ? '<p class="note" style="color:#ff9a9a">存檔讀回不一致</p>' : ''}`;
    const el = ow.sheet('AI 伺服器總台', [], html, 'ais');
    el.querySelectorAll('[data-ep]').forEach(b => (b.onclick = () => walkTo(+b.dataset.ep)));
  }
  window.AI_SERVER = { near, open, walkTo, walkHub, S, get plan() { return PLAN; }, get data() { return DATA; }, BATCH };

  /* ---------- 掛進大樓 ---------- */
  load();
  R.zone({
    id: 'ai-server',
    room(r, g, fl, fi, h) {
      T = (h && h.T) || window.THREE;
      const H = ZN.aiServer.hub;
      if (fl.tag === H.floor && r.id === H.room) buildHub(r, g);
      ZN.aiServer.stations.forEach(s => { if (s.batch > BATCH || fl.tag !== s.floor || r.id !== s.room || !s.anchor) return; const st = PLAN.find(p => p.ep === s.ep) || s; if (s.kind === 'rack') buildRack(st, g); else buildKiosk(st, g); });
      if (DATA) drawAll();
    },
    tick(t, dt) { rackTick(Math.min(0.1, dt || 0.016)); },
  });
})();
