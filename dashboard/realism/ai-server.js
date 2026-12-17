/* AI 伺服器 1–14 集助理工作區＋第二季電力四站（2026-12-14，老闆確認分區表後開工；18:40 老闆要求一路蓋完第 2–5 批）
 *
 * 第 1 批：3F 分析區東牆「AI 伺服器總台」看板、4F AI 開發區第 1 站（整座機櫃爆炸拆解）、第 7 站（網路）、第 8 站（自研晶片）工作台。
 * 第 2 批：2F AI 實作教室第 2–6 站（晶圓、TSV、HBM 堆疊、CoWoS、載板）。第 3 批：B2 第 9–11 站（冷板、熱交換、電源架）、RF 第 12 站（電塔）。
 * 第 4 批：4F 測試實驗室第 13–14 站（燒機、主機板）、2F 會議室白板（開會→紀錄→派工）、3F 金融辦公室量化證據桌。
 * 第 5 批：第二季電力四站：RF 機電區發電、1F 戶外東北角輸配電、B1 停車層儲能、1F 戶外北側燃料電池（研究卡 dashboard/ai-server/power-s2.json）。
 * 開放世界 Z3（2026-12-15）：總台與 14 站原樣搬進「AI 伺服器園區」（zoning.js aiServer district='ai'），蓋法同 Z2。
 * 開放世界 Z2（2026-12-15）：四站原樣搬進「電力公園」（zoning.js power.stations[].district='power'），掛在 1F 群組下的 district-power 子群組，由 realism/districts.js 依距離顯示。
 * 位置與分站都讀 dashboard/world/zoning.js；每集內容讀 dashboard/ai-server/teardown-1-14.json；規則在 dashboard/ai-server/core/stations.js。
 * 這是助理工作區，不是展覽：每站都能查資料（翻原集與研究書）、看分析（研究卡）、開派工單、把證據送 3F 金融辦公室證據桌；
 * 量化只當證據層，不是買賣訊號、不接下單；106 家只畫來源有的分段計數與具名 4 家，其餘標待補，不編造。
 * 開放世界（openworld.js）走近站點會出現互動提示，按 E／點一下開面板；面板裡「上一站／下一站／總台點一站」老闆會自己走過去。
 */
(function () {
  'use strict';
  const R = window.OFFICE_REALISM; if (!R) return;
  const ZN = window.YUYU_ZONING, K = window.AI_SERVER_CORE; if (!ZN || !K) return;
  const PI = Math.PI, Y0 = 0.125, BATCH = 5;
  let T = null, DATA = null, PLAN = [], PDATA = null, PPLAN = [];
  const S = { hub: null, rack: null, kiosks: {}, benches: {}, board: null, desk: null, explode: 0, explodeGoal: 0, spin: 0, spinGoal: 0, glow: { key: '', until: 0 }, state: K.emptyState(), loaded: false, open: null };
  const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LC = () => window.LIFE_CORE || null;
  const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nowIso = () => new Date(Date.now() + 8 * 3600e3).toISOString().replace('Z', '+08:00');
  const ROOM_NAME = { rnd: 'AI 開發區', lab: '測試實驗室', workshop: 'AI 實作教室', pumps: '加壓機房', tanks: '水箱室', elec: '電氣室', solar: '太陽能板', intel: '分析區',
    mech: '機電區', parking: '停車層', 'site-east': '戶外東北角', 'site-north': '戶外北側', meet: '會議室', fin: '金融辦公室' };
  const HUB_WHERE = ZN.aiServer.hub && ZN.aiServer.hub.district ? 'AI 伺服器園區入口' : '3F 分析區';
  const where = s => { if (s.district && window.YUYU_DISTRICTS) { const d = window.YUYU_DISTRICTS.DISTRICTS.find(q => q.id === s.district); if (d) return `${d.name}${s.zone && d.zones ? '・' + ((d.zones.find(q => q.id === s.zone) || {}).name || '').split('・')[0] : ''}（${d.id === 'power' ? '主大樓東北側' : d.id === 'ai' ? '主大樓北側' : '主大樓外'}，沿環園大道）`; } return `${s.floor} ${ROOM_NAME[s.room] || s.room}`; };

  /* ---------- 資料：teardown 用 fetch（不改原檔），存檔用 localStorage（壞檔退備份） ---------- */
  function load() {
    try { const raw = localStorage.getItem(K.SAVE_KEY), bak = localStorage.getItem(K.SAVE_KEY + '.bak'); S.state = K.unpack(LC(), raw, bak ? [bak] : []).data; } catch (e) { S.state = K.emptyState(); }
    const url = new URL('ai-server/teardown-1-14.json', document.baseURI).href;
    fetch(url).then(r => (r.ok ? r.json() : Promise.reject(r.status))).then(j => { DATA = j; PLAN = K.stationPlan(ZN, DATA); S.loaded = true; drawAll(); })
      .catch(e => { console.warn('AI 伺服器資料讀不到', e); S.loadErr = String(e); drawAll(); });
    PPLAN = K.powerPlan(ZN, null);
    fetch(new URL('ai-server/power-s2.json', document.baseURI).href).then(r => (r.ok ? r.json() : Promise.reject(r.status))).then(j => { PDATA = j; PPLAN = K.powerPlan(ZN, PDATA); drawAll(); })
      .catch(e => { console.warn('電力研究卡讀不到', e); S.powerErr = String(e); });
  }
  function save() {
    try { const prev = localStorage.getItem(K.SAVE_KEY); if (prev) localStorage.setItem(K.SAVE_KEY + '.bak', prev); localStorage.setItem(K.SAVE_KEY, K.pack(LC(), S.state, nowIso())); } catch (e) { /* 無痕模式存不了：只留在這次 */ }
    // 讀回驗證：寫進去的和讀出來的要一樣，不一樣就提示
    try { const back = K.unpack(LC(), localStorage.getItem(K.SAVE_KEY)).data; S.readBack = back.tasks.length === S.state.tasks.length && back.evidence.length === S.state.evidence.length; } catch (e) { S.readBack = false; }
    drawAll();
  }

  /* ---------- 小工具 ---------- */
  const std = (o) => new T.MeshStandardMaterial(o);
  // 手機（GFX.lite）：把一個會整組移動的小群組（例如機櫃的一個托盤）裡的零件合成 ≤2 個網格（一般材質＋自發光材質），外觀用頂點色保留各零件顏色
  function compactGroup(grp, skip) {
    const parts = grp.children.filter(o => o.isMesh && !o.material.map && !o.material.transparent && !(skip && skip.has(o))); if (parts.length < 3) return 0;
    const buckets = new Map(), c = new T.Color(), v = new T.Vector3(), nm = new T.Matrix3();
    parts.forEach(o => { const basic = !!o.material.isMeshBasicMaterial, b = buckets.get(basic) || { pos: [], nor: [], col: [], idx: [], rough: 0, metal: 0, n: 0 }; buckets.set(basic, b);
      o.updateMatrix(); const g0 = o.geometry, P = g0.attributes.position, N = g0.attributes.normal, base = b.pos.length / 3; c.copy(o.material.color); nm.getNormalMatrix(o.matrix);
      for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrix); b.pos.push(v.x, v.y, v.z); v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); b.nor.push(v.x, v.y, v.z); b.col.push(c.r, c.g, c.b); }
      if (g0.index) for (let i = 0; i < g0.index.count; i++) b.idx.push(base + g0.index.getX(i)); else for (let i = 0; i < P.count; i++) b.idx.push(base + i);
      if (!basic) { b.rough += o.material.roughness; b.metal += o.material.metalness; b.n++; } grp.remove(o); });
    buckets.forEach((b, basic) => { const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(b.pos, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(b.nor, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(b.col, 3)); geo.setIndex(b.idx);
      const m = basic ? new T.MeshBasicMaterial({ vertexColors: true }) : std({ vertexColors: true, roughness: b.rough / b.n, metalness: b.metal / b.n }); const o = new T.Mesh(geo, m); o.name = 'compact'; grp.add(o); });
    return parts.length - buckets.size;
  }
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
    if (H.freestanding) {   // 立在入口廣場：背板加兩根柱子＋底座（原本掛在 3F 東牆）
      const post = std({ color: 0x2b2e33, roughness: 0.4, metalness: 0.6 });
      [-1, 1].forEach(s => box(g, 0.12, cy + Hh / 2, 0.12, post, cx + 0.1, (cy + Hh / 2) / 2, cz + s * (W / 2 - 0.2)));
      box(g, 0.6, 0.08, W + 0.3, post, cx + 0.1, 0.04, cz);
    }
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
  function drawAll() { drawHub(); Object.keys(S.kiosks).forEach(ep => drawKiosk(+ep)); Object.keys(S.benches).forEach(drawBench); drawBoard(); drawDesk(); updateRackLabels(); }

  /* ---------- 第 2–5 批：通用工作台（桌上縮小模型可爆炸拆解＋背後螢幕），戶外與大型設備落地放 ----------
   * 每個模型由 3–4 層組成，每層有拆開方向 dir（公尺）與層內展開 spread（第 k 個零件多移 spread×k），拆解滑桿 0→1。
   * 本體靜止那一層照常擋路（走位格會繞開），會動的層標 keep＋noNav，不併進靜態網格。 */
  let MT = null;
  function mats() {
    if (MT) return MT;
    const m = o => std(o);
    MT = { steel: m({ color: 0x2a2d33, roughness: 0.42, metalness: 0.75 }), alu: m({ color: 0xa7adb5, roughness: 0.3, metalness: 0.85 }), si: m({ color: 0x1f2a3a, roughness: 0.18, metalness: 0.65 }),
      siTop: m({ color: 0x46607e, roughness: 0.15, metalness: 0.7 }), cu: m({ color: 0xc9773a, roughness: 0.3, metalness: 0.95 }), gold: m({ color: 0xd4ac4f, roughness: 0.3, metalness: 0.95 }),
      pcb: m({ color: 0x1f5a3a, roughness: 0.6 }), abf: m({ color: 0xb8b86a, roughness: 0.55 }), ceramic: m({ color: 0xe8e4da, roughness: 0.35 }), dark: m({ color: 0x15171b, roughness: 0.5, metalness: 0.3 }),
      paint: m({ color: 0x8d9aa5, roughness: 0.55, metalness: 0.35 }), green: m({ color: 0x5e7d64, roughness: 0.6, metalness: 0.2 }), white: m({ color: 0xe6e8ea, roughness: 0.45, metalness: 0.2 }),
      concrete: m({ color: 0xa8a49c, roughness: 0.92 }), yellow: m({ color: 0xf2c21a, roughness: 0.5 }), wood: m({ color: 0x8a6a4a, roughness: 0.7 }), top: m({ color: 0xd9d4c8, roughness: 0.6 }),
      hot: m({ color: 0xd0453a, roughness: 0.4, metalness: 0.5 }), cold: m({ color: 0x3a7bd0, roughness: 0.4, metalness: 0.5 }),
      glass: new T.MeshStandardMaterial({ color: 0x9fc4e8, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.35, depthWrite: false }),
      beam: new T.MeshBasicMaterial({ color: 0x9a6bff, transparent: true, opacity: 0.5, depthWrite: false }) };
    const wt = canvasTex(256, 256), wx = wt.userData.c.getContext('2d'); wx.fillStyle = '#1b2433'; wx.fillRect(0, 0, 256, 256);
    for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const cx = i * 16 + 8 - 128, cz = j * 16 + 8 - 128; if (cx * cx + cz * cz > 118 * 118) continue; wx.fillStyle = (i + j) % 5 ? '#3b5878' : '#5a7da3'; wx.fillRect(i * 16 + 1, j * 16 + 1, 14, 14); }
    wt.needsUpdate = true; MT.wafer = std({ map: wt, roughness: 0.12, metalness: 0.7 });
    return MT;
  }
  function cyl(g, r, h, m, x, y, z, rx = 0, rz = 0, seg = 20) { const o = new T.Mesh(new T.CylinderGeometry(r, r, h, seg), m); o.position.set(x, y, z); o.rotation.x = rx; o.rotation.z = rz; o.castShadow = true; o.receiveShadow = true; g.add(o); return o; }
  // 每個模型：{ big：落地大型設備（不放桌上）, size：[寬, 高, 深]（擋路與螢幕位置）, build(L) }；L(dir, spread) 開一層
  const MODELS = {
    wafer: { size: [0.5, 0.3, 0.4], build(L, M) {
      const a = L([0, 0, 0]); cyl(a, 0.07, 0.03, M.alu, 0, 0.015, 0); cyl(a, 0.17, 0.008, M.wafer, 0, 0.034, 0, 0, 0, 48);
      const b = L([0, 0.1, 0], [0.03, 0, 0]); [-0.04, 0.04].forEach(x => { box(b, 0.07, 0.006, 0.09, M.si, x, 0.045, 0, false); box(b, 0.05, 0.003, 0.07, M.siTop, x, 0.05, 0, false); });
      const c = L([0, 0.2, 0]); box(c, 0.16, 0.004, 0.16, M.glass, 0, 0.11, 0, false); const bm = cyl(c, 0.012, 0.16, M.beam, 0, 0.19, 0); bm.castShadow = false;
      const d = L([0, 0.12, 0.06]); box(d, 0.22, 0.05, 0.08, M.dark, 0, 0.29, 0.1, false); } },
    tsv: { size: [0.5, 0.3, 0.4], build(L, M) {
      const a = L([0, 0, 0]); box(a, 0.32, 0.03, 0.2, M.si, 0, 0.015, 0);
      const b = L([0, 0.06, 0], [0, 0.004, 0]); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) cyl(b, 0.008, 0.05, M.cu, -0.105 + i * 0.07, 0.04, -0.06 + j * 0.06, 0, 0, 10);
      const c = L([0, 0.14, 0]); box(c, 0.32, 0.02, 0.2, M.glass, 0, 0.07, 0, false);
      const d = L([0, 0.22, 0]); const bit = new T.Mesh(new T.ConeGeometry(0.02, 0.08, 16), M.alu); bit.position.set(0, 0.14, 0); bit.rotation.x = PI; d.add(bit); cyl(d, 0.01, 0.1, M.steel, 0, 0.23, 0); } },
    hbm: { size: [0.5, 0.32, 0.4], build(L, M) {
      const a = L([0, 0, 0]); box(a, 0.24, 0.012, 0.18, M.pcb, 0, 0.006, 0); box(a, 0.16, 0.012, 0.12, M.siTop, 0, 0.018, 0);
      const b = L([0, 0.03, 0], [0, 0.022, 0]); for (let k = 0; k < 8; k++) { const d = box(b, 0.15, 0.008, 0.11, k % 2 ? M.si : M.siTop, 0, 0.03 + k * 0.009, 0, false); d.userData.k = k; }
      const c = L([0, 0.1, 0], [0.012, 0, 0]); for (let k = 0; k < 6; k++) cyl(c, 0.004, 0.08, M.cu, -0.06 + k * 0.024, 0.07, 0, 0, 0, 8);
      const d = L([0, 0.28, 0]); box(d, 0.17, 0.01, 0.13, M.alu, 0, 0.11, 0, false); } },
    cowos: { size: [0.55, 0.32, 0.42], build(L, M) {
      const a = L([0, 0, 0]); box(a, 0.36, 0.02, 0.26, M.pcb, 0, 0.01, 0); for (let i = 0; i < 10; i++) for (let j = 0; j < 7; j++) box(a, 0.012, 0.004, 0.012, M.gold, -0.162 + i * 0.036, 0.022, -0.108 + j * 0.036, false);
      const b = L([0, 0.06, 0]); box(b, 0.28, 0.008, 0.18, M.si, 0, 0.028, 0, false);
      const c = L([0, 0.13, 0], [0, 0, 0]); [-0.035, 0.035].forEach(x => box(c, 0.065, 0.012, 0.12, M.siTop, x, 0.04, 0, false));
      [[-0.105, -0.05], [-0.105, 0.05], [0.105, -0.05], [0.105, 0.05]].forEach(([x, z]) => box(c, 0.045, 0.03, 0.05, M.si, x, 0.05, z, false));
      const d = L([0, 0.26, 0]); box(d, 0.3, 0.012, 0.2, M.alu, 0, 0.08, 0, false); } },
    substrate: { size: [0.5, 0.3, 0.4], build(L, M) {
      const a = L([0, 0, 0]); for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) { const s = new T.Mesh(new T.SphereGeometry(0.008, 8, 6), M.gold); s.position.set(-0.13 + i * 0.037, 0.008, -0.09 + j * 0.036); a.add(s); }
      const b = L([0, 0.02, 0], [0, 0.03, 0]); for (let k = 0; k < 6; k++) box(b, 0.34, 0.006, 0.24, k % 2 ? M.cu : M.abf, 0, 0.02 + k * 0.007, 0, false);
      const c = L([0, 0.2, 0]); box(c, 0.2, 0.012, 0.14, M.si, 0, 0.07, 0, false); } },
    coldplate: { size: [0.55, 0.32, 0.42], build(L, M) {
      const a = L([0, 0, 0]); box(a, 0.4, 0.016, 0.28, M.pcb, 0, 0.008, 0); [-0.08, 0.08].forEach(x => box(a, 0.1, 0.01, 0.1, M.si, x, 0.021, 0, false));
      const b = L([0, 0.08, 0], [0, 0, 0]); [-0.08, 0.08].forEach(x => { box(b, 0.13, 0.02, 0.13, M.cu, x, 0.04, 0, false); for (let f = 0; f < 6; f++) box(b, 0.11, 0.02, 0.004, M.cu, x, 0.06, -0.05 + f * 0.02, false); });
      const c = L([0, 0.16, 0]); cyl(c, 0.012, 0.3, M.cold, 0, 0.1, -0.06, 0, PI / 2, 12); cyl(c, 0.012, 0.3, M.hot, 0, 0.1, 0.06, 0, PI / 2, 12);
      const d = L([0.14, 0.1, 0]); box(d, 0.08, 0.14, 0.18, M.white, 0.2, 0.08, 0, false); } },
    heatx: { size: [0.6, 0.42, 0.42], build(L, M) {
      const a = L([0, 0, 0]); box(a, 0.44, 0.02, 0.26, M.steel, 0, 0.01, 0); [-0.21, 0.21].forEach(x => box(a, 0.02, 0.22, 0.26, M.steel, x, 0.12, 0));
      const b = L([0, 0, 0], [0.012, 0, 0]); for (let k = 0; k < 14; k++) box(b, 0.006, 0.18, 0.22, M.alu, -0.17 + k * 0.026, 0.12, 0, false);
      const c = L([0, 0, 0.12]); cyl(c, 0.016, 0.42, M.hot, 0, 0.2, 0.14, 0, PI / 2, 12); cyl(c, 0.016, 0.42, M.cold, 0, 0.06, 0.14, 0, PI / 2, 12);
      const d = L([0, 0.16, 0]); cyl(d, 0.1, 0.02, M.dark, 0, 0.25, 0, 0, 0, 24); box(d, 0.44, 0.02, 0.26, M.paint, 0, 0.235, 0, false); } },
    psu: { size: [0.6, 0.3, 0.42], build(L, M) {
      const a = L([0, 0, 0]); box(a, 0.48, 0.012, 0.3, M.steel, 0, 0.006, 0); box(a, 0.48, 0.012, 0.3, M.steel, 0, 0.11, 0); [-0.24, 0.24].forEach(x => box(a, 0.012, 0.11, 0.3, M.steel, x, 0.058, 0));
      const b = L([0, 0, -0.18], [0, 0, -0.012]); for (let k = 0; k < 6; k++) { box(b, 0.07, 0.09, 0.27, M.paint, -0.19 + k * 0.076, 0.058, 0, false); box(b, 0.05, 0.02, 0.004, new T.MeshBasicMaterial({ color: 0x3ad67a }), -0.19 + k * 0.076, 0.09, -0.137, false); }
      const c = L([0, 0, 0.14]); box(c, 0.46, 0.04, 0.012, M.cu, 0, 0.06, 0.16, false); box(c, 0.46, 0.02, 0.012, M.cu, 0, 0.1, 0.16, false);
      const d = L([0, 0.16, 0]); box(d, 0.14, 0.06, 0.1, M.yellow, 0, 0.16, 0, false); } },
    pylon: { size: [0.5, 0.62, 0.42], build(L, M) {
      const a = L([0, 0, 0]); box(a, 0.3, 0.02, 0.3, M.concrete, 0, 0.01, 0);
      for (let k = 0; k < 4; k++) { const sx = k % 2 ? 1 : -1, sz = k < 2 ? 1 : -1, leg = box(a, 0.012, 0.5, 0.012, M.alu, sx * 0.06, 0.26, sz * 0.06, false); leg.rotation.z = -sx * 0.12; leg.rotation.x = sz * 0.12; }
      for (let y = 0.1; y < 0.5; y += 0.09) { const w = 0.24 - y * 0.32; box(a, w, 0.006, 0.006, M.alu, 0, y, w / 2, false); box(a, w, 0.006, 0.006, M.alu, 0, y, -w / 2, false); box(a, 0.006, 0.006, w, M.alu, w / 2, y, 0, false); box(a, 0.006, 0.006, w, M.alu, -w / 2, y, 0, false); }
      const b = L([0, 0.12, 0], [0, 0.03, 0]); [0.44, 0.52].forEach(y => { box(b, 0.36, 0.012, 0.012, M.alu, 0, y, 0, false); [-0.16, 0.16].forEach(x => cyl(b, 0.008, 0.05, M.ceramic, x, y - 0.03, 0, 0, 0, 8)); });
      const c = L([0, 0.12, 0.14]); [-0.16, 0.16].forEach(x => cyl(c, 0.003, 0.4, M.dark, x, 0.4, 0, PI / 2, 0, 6)); } },
    burnin: { size: [0.6, 0.42, 0.42], build(L, M) {
      const a = L([0, 0, 0]); box(a, 0.5, 0.3, 0.02, M.white, 0, 0.15, 0.17); box(a, 0.5, 0.02, 0.36, M.white, 0, 0.01, 0); box(a, 0.5, 0.02, 0.36, M.white, 0, 0.3, 0); [-0.25, 0.25].forEach(x => box(a, 0.02, 0.3, 0.36, M.white, x, 0.15, 0));
      const b = L([0, 0, -0.26]); box(b, 0.48, 0.28, 0.015, M.glass, 0, 0.15, -0.185, false); box(b, 0.04, 0.015, 0.03, M.steel, 0.18, 0.15, -0.2, false);
      const c = L([0, 0, -0.18], [0, 0, 0]); box(c, 0.44, 0.012, 0.3, M.pcb, 0, 0.12, 0, false); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) box(c, 0.05, 0.015, 0.05, M.dark, -0.15 + i * 0.1, 0.133, -0.08 + j * 0.08, false);
      const d = L([0, 0.22, -0.18], [0, 0.01, 0]); for (let i = 0; i < 4; i++) box(d, 0.03, 0.004, 0.03, M.si, -0.15 + i * 0.1, 0.145, 0, false); } },
    pcb: { size: [0.6, 0.3, 0.42], build(L, M) {
      const a = L([0, 0, 0]); box(a, 0.44, 0.006, 0.3, M.pcb, 0, 0.003, 0);
      const b = L([0, 0.02, 0], [0, 0.018, 0]); for (let k = 0; k < 4; k++) box(b, 0.44, 0.003, 0.3, k % 2 ? M.cu : M.pcb, 0, 0.01 + k * 0.005, 0, false);
      const c = L([0, 0.1, 0], [0.01, 0, 0]); [[-0.14, 0.05, 0.06, 0.06], [-0.04, -0.06, 0.04, 0.04], [0.06, 0.05, 0.05, 0.05], [0.15, -0.07, 0.03, 0.05]].forEach(([x, z, w, d]) => box(c, w, 0.012, d, M.dark, x, 0.04, z, false));
      const d = L([0, 0, 0.12]); box(d, 0.3, 0.03, 0.03, M.dark, 0, 0.03, 0.15, false); box(d, 0.3, 0.008, 0.02, M.gold, 0, 0.05, 0.15, false); } },
    turbine: { size: [0.7, 0.42, 0.42], build(L, M) {
      const a = L([0, 0, 0]); box(a, 0.56, 0.03, 0.26, M.steel, 0, 0.015, 0); box(a, 0.16, 0.16, 0.18, M.green, 0.2, 0.11, 0);
      const b = L([0, 0.05, 0], [0.02, 0, 0]); cyl(b, 0.012, 0.5, M.alu, -0.02, 0.13, 0, 0, PI / 2, 12); for (let k = 0; k < 6; k++) cyl(b, 0.045 + k * 0.009, 0.012, M.alu, -0.2 + k * 0.03, 0.13, 0, 0, PI / 2, 18);
      const c = L([0, 0.2, 0]); const half = new T.Mesh(new T.CylinderGeometry(0.11, 0.11, 0.3, 24, 1, true, 0, PI), M.paint); half.rotation.z = PI / 2; half.rotation.y = PI / 2; half.position.set(-0.08, 0.13, 0); half.material.side = T.DoubleSide; c.add(half);
      const d = L([0, 0.1, 0.12]); box(d, 0.12, 0.1, 0.012, M.yellow, 0.2, 0.25, 0.1, false); } },
    // ---- 落地大型設備（第二季電力）----
    transformer: { big: true, size: [1.5, 1.35, 1.0], build(L, M) {
      const a = L([0, 0, 0]); box(a, 1.6, 0.12, 1.1, M.concrete, 0, 0.0, 0); box(a, 0.9, 1.0, 0.6, M.green, 0, 0.6, 0); box(a, 0.94, 0.04, 0.64, M.green, 0, 1.11, 0);
      const b = L([0, 0, 0], [0.05, 0, 0]); [-1, 1].forEach(s => { for (let k = 0; k < 5; k++) box(b, 0.025, 0.8, 0.5, M.green, s * (0.5 + k * 0.045), 0.55, 0, false); });
      const c = L([0, 0.35, 0], [0.012, 0, 0]); [-0.28, 0, 0.28].forEach(x => { cyl(c, 0.05, 0.28, M.ceramic, x, 1.27, 0.08, 0, 0, 14); for (let r = 0; r < 4; r++) cyl(c, 0.075, 0.02, M.ceramic, x, 1.17 + r * 0.06, 0.08, 0, 0, 14); });
      const d = L([0, 0.25, -0.2]); [-0.28, 0, 0.28].forEach(x => cyl(d, 0.012, 0.6, M.dark, x, 1.5, 0.08 - 0.3, PI / 2.6, 0, 6)); box(d, 0.4, 0.3, 0.02, M.yellow, 0, 0.75, -0.31, false); } },
    battery: { big: true, size: [1.4, 1.5, 0.7], build(L, M) {
      const a = L([0, 0, 0]); box(a, 1.3, 0.06, 0.6, M.concrete, 0, 0.03, 0); box(a, 1.12, 1.34, 0.4, M.steel, 0, 0.74, 0.05); box(a, 1.2, 1.4, 0.04, M.white, 0, 0.76, 0.28); [-0.6, 0.6].forEach(x => box(a, 0.04, 1.4, 0.6, M.white, x, 0.76, 0)); box(a, 1.2, 0.04, 0.6, M.white, 0, 1.46, 0);
      const b = L([0, 0, -0.5], [0.0, 0, 0]); box(b, 0.58, 1.36, 0.02, M.white, -0.3, 0.76, -0.3, false); box(b, 0.58, 1.36, 0.02, M.white, 0.3, 0.76, -0.3, false);
      const c = L([0, 0, -0.32], [0, 0, -0.03]); for (let k = 0; k < 6; k++) { box(c, 1.08, 0.16, 0.5, M.dark, 0, 0.2 + k * 0.21, 0, false); box(c, 0.1, 0.03, 0.004, new T.MeshBasicMaterial({ color: 0x3ad67a }), 0.42, 0.24 + k * 0.21, -0.253, false); }
      const d = L([0.5, 0, 0]); box(d, 0.3, 0.8, 0.5, M.paint, 0.88, 0.46, 0, false); } },
    fuelcell: { big: true, size: [1.5, 1.5, 0.9], build(L, M) {
      const a = L([0, 0, 0]); box(a, 1.6, 0.12, 1.0, M.concrete, 0, 0.0, 0); box(a, 1.3, 0.1, 0.8, M.white, 0, 0.11, 0); [-0.65, 0.65].forEach(x => box(a, 0.04, 1.2, 0.8, M.white, x, 0.76, 0)); box(a, 1.3, 1.2, 0.04, M.white, 0, 0.76, 0.38);
      const b = L([0, 0.45, 0], [0, 0, 0]); box(b, 1.34, 0.05, 0.84, M.white, 0, 1.38, 0, false); box(b, 1.26, 1.1, 0.03, M.white, 0, 0.76, -0.385, false);
      const c = L([0, 0, -0.2], [0, 0.03, 0]); for (let k = 0; k < 12; k++) box(c, 0.5, 0.05, 0.5, k % 2 ? M.ceramic : M.dark, -0.25, 0.25 + k * 0.08, 0, false); for (let k = 0; k < 12; k++) box(c, 0.5, 0.05, 0.5, k % 2 ? M.ceramic : M.dark, 0.3, 0.25 + k * 0.08, 0, false);
      const d = L([0, 0, 0.3]); cyl(d, 0.04, 1.0, M.yellow, -0.55, 0.3, 0.5, PI / 2, 0, 12); cyl(d, 0.04, 0.3, M.yellow, -0.55, 0.16, 0.5, 0, 0, 12); } },
  };
  // 蓋一個工作台：key＝'ep2'／'p-gen'；info＝{ anchor, stand, model }
  function buildBench(key, info, g) {
    const md = MODELS[info.model]; if (!md) return;
    const M = mats(), A = info.anchor, root = new T.Group(); root.position.set(A.x, Y0, A.z); root.rotation.y = info.stand ? info.stand.h : 0; root.name = 'ai-bench-' + key; g.add(root);
    const [W, Hm, D] = md.size, base = md.big ? 0 : 0.86;
    if (!md.big) {   // 實驗桌：不鏽鋼腳＋淺色桌面，前緣黃色安全邊
      box(root, W + 0.5, 0.04, D + 0.18, M.top, 0, 0.84, 0); [-1, 1].forEach(sx => [-1, 1].forEach(sz => box(root, 0.04, 0.82, 0.04, M.alu, sx * (W / 2 + 0.2), 0.41, sz * (D / 2 + 0.04))));
      box(root, W + 0.5, 0.012, 0.012, M.yellow, 0, 0.86, -(D + 0.18) / 2 - 0.004, false); box(root, W + 0.4, 0.03, D, M.alu, 0, 0.12, 0);
    }
    const SC = md.big ? 1 : 1.35, mg = new T.Group(); mg.position.set(0, base, md.big ? 0 : -0.02); mg.scale.setScalar(SC); root.add(mg);   // 桌上模型放大 1.35 倍，站著看得清楚
    const layers = [];
    const L = (dir, spread) => { const lg = new T.Group(); mg.add(lg); const isStatic = !layers.length; layers.push({ g: lg, dir, spread: spread || [0, 0, 0], kids: null, static: isStatic }); return lg; };
    md.build(L, M);
    layers.forEach(l => { l.kids = l.g.children.map((c, k) => ({ o: c, base: c.position.clone(), k })); if (!l.static) dyn(l.g); });
    // 螢幕：桌上的立在模型後方；落地設備的掛在設備正面上方
    const tex = canvasTex(1024, 640), sc = new T.Group(); sc.position.set(0, md.big ? Hm + 0.42 : base + Hm * SC + 0.36, md.big ? -D / 2 - 0.06 : D / 2 + 0.02); sc.rotation.x = md.big ? 0.12 : -0.08; root.add(sc);
    box(sc, 0.86, 0.56, 0.035, M.dark, 0, 0, 0.02); screen(sc, tex, 0.82, 0.5125, 0, 0, 0, PI, 0.9);
    if (md.big) { [-0.36, 0.36].forEach(x => box(root, 0.04, Hm + 0.2, 0.04, M.alu, x, (Hm + 0.2) / 2, -D / 2 - 0.08)); } else box(root, 0.05, Hm * SC + 0.1, 0.05, M.alu, 0, base + (Hm * SC + 0.1) / 2, D / 2 + 0.05);
    S.benches[key] = { key, tex, info, layers, explode: 0.35, goal: 0.35, root };
    benchPose(S.benches[key]); drawBench(key);
  }
  function benchPose(b) {
    const n = b.layers.length, lv = b.explode;
    b.layers.forEach((l, i) => { const o = ease01(Math.min(1, Math.max(0, (lv * n - i * 0.6) / 1.2)));
      l.g.position.set(l.dir[0] * o, l.dir[1] * o, l.dir[2] * o);
      if (l.spread[0] || l.spread[1] || l.spread[2]) l.kids.forEach(c => c.o.position.set(c.base.x + l.spread[0] * c.k * o - l.spread[0] * (l.kids.length - 1) * o / 2, c.base.y + l.spread[1] * c.k * o, c.base.z + l.spread[2] * c.k * o)); });
  }
  const ease01 = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  function benchTick(dt) {
    const k = reduce() ? 1 : Math.min(1, dt * 3.2);
    Object.values(S.benches).forEach(b => { if (Math.abs(b.goal - b.explode) < 1e-3) { if (b.explode !== b.goal) { b.explode = b.goal; benchPose(b); } return; } b.explode += (b.goal - b.explode) * k; benchPose(b); });
  }
  const benchCard = (key, lv) => key.startsWith('p-') ? (PDATA ? K.powerCard(PDATA, key.slice(2), lv) : null) : (DATA ? K.stationCard(DATA, +key.slice(2), lv) : null);
  function drawBench(key) {
    const b = S.benches[key]; if (!b) return; const t = b.tex, x = t.userData.c.getContext('2d'), W = 1024, H = 640, pw = key.startsWith('p-');
    x.fillStyle = '#0b1017'; x.fillRect(0, 0, W, H); x.fillStyle = pw ? '#f2c21a' : '#4fb3ff'; x.fillRect(0, 0, W, 6);
    const c = benchCard(key, b.goal);
    x.fillStyle = '#f2ead8'; font(x, 42); x.fillText(clip(x, c ? (pw ? `電力・${c.title}` : `第 ${c.ep} 集・${c.title}`) : '讀取中……', 960), 28, 62);
    if (!c) { t.needsUpdate = true; return; }
    x.fillStyle = '#9aa5b4'; font(x, 20, 600); x.fillText(clip(x, `${c.guide.name || ''}（${c.guide.skill || ''}）・按 E 開研究卡`, 960), 28, 98);
    c.layers.forEach((l, i) => { const y = 130 + i * (60 + l.open * 18), w = 500 - i * 36, xx = 28 + l.open * i * 22;
      x.fillStyle = (pw ? ['#f2c21a', '#e8c36a', '#ff8a6a', '#7cc4ff'] : ['#4fb3ff', '#7cc4ff', '#e8c36a', '#ff8a6a'])[i % 4]; x.globalAlpha = 0.3 + 0.7 * (0.4 + 0.6 * l.open); x.fillRect(xx, y, w, 46); x.globalAlpha = 1;
      x.fillStyle = '#0b1017'; font(x, 22, 800); x.fillText(clip(x, l.name, w - 24), xx + 12, y + 31); });
    const R2 = 590; x.fillStyle = '#c9d1db'; font(x, 22); x.fillText('瓶頸', R2, 150); x.fillStyle = '#ffd2d2'; font(x, 22, 700); wrap(x, c.bottleneck, 400, 3).forEach((l, k) => x.fillText(l, R2, 182 + k * 30));
    x.fillStyle = '#c9d1db'; font(x, 22); x.fillText('錢流', R2, 300); x.fillStyle = '#d8f0e0'; font(x, 22, 700); wrap(x, c.moneyFlow, 400, 3).forEach((l, k) => x.fillText(l, R2, 332 + k * 30));
    if (pw) { const pend = c.facts.filter(f => f.check).length; x.fillStyle = '#c9d1db'; font(x, 22); x.fillText('出處', R2, 450); x.fillStyle = '#e8c36a'; font(x, 20, 700); x.fillText(clip(x, `${c.sources.length} 個出處・${pend} 條待核對`, 400), R2, 480); x.fillText(clip(x, `原作：${c.source.status || ''}（${c.source.reason || ''}）`, 400), R2, 510); }
    else { x.fillStyle = '#c9d1db'; font(x, 22); x.fillText('流向', R2, 450); x.fillStyle = '#7cc4ff'; font(x, 22, 700); x.fillText(clip(x, c.flow, 400), R2, 482); }
    x.fillStyle = '#5b6573'; font(x, 16, 600); x.fillText(pw ? '量化只當證據層，不是買賣訊號｜數字附出處，沒核對標待核對' : '量化只當證據層，不是買賣訊號｜原集鎖定，研究另寫成對', 28, H - 20);
    t.needsUpdate = true;
  }

  /* ---------- 2F 會議白板、3F 量化證據桌 ---------- */
  function buildBoard(w, g) {
    const M = mats(), A = w.anchor, root = new T.Group(); root.position.set(A.x, Y0, A.z); root.rotation.y = w.stand.h; root.name = 'ai-meet-board'; g.add(root);
    [-0.85, 0.85].forEach(x => { box(root, 0.04, 1.9, 0.04, M.alu, x, 0.95, 0); box(root, 0.04, 0.03, 0.5, M.alu, x, 0.03, 0); });
    box(root, 1.66, 1.04, 0.03, M.white, 0, 1.36, 0.02); box(root, 1.5, 0.03, 0.08, M.alu, 0, 0.82, -0.03);
    const tex = canvasTex(1280, 800); screen(root, tex, 1.6, 1.0, 0, 1.36, 0.0, PI, 0.35).material.emissiveIntensity = 0.35;
    S.board = { tex }; drawBoard();
  }
  function drawBoard() {
    if (!S.board) return; const t = S.board.tex, x = t.userData.c.getContext('2d'), W = 1280, H = 800, m = lastQuad();
    x.fillStyle = '#f7f7f2'; x.fillRect(0, 0, W, H); x.fillStyle = '#1f3c6e'; font(x, 44); x.fillText('四方會議白板：A 建模 → B 反證 → C 稽核 → H 決策', 40, 66);
    if (!m) { x.fillStyle = '#555'; font(x, 30, 600); x.fillText('還沒開過會：站在白板前按 E，選一集或一個電力站開會。', 40, 150); x.fillText('A、B、C 三席自動跑完，H（老闆）按決定；每一步都留紀錄鏈。', 40, 200); t.needsUpdate = true; return; }
    x.fillStyle = '#b3261e'; font(x, 32); x.fillText(clip(x, `${m.id}｜${m.title}`, W - 80), 40, 122);
    const col = { A: '#1f3c6e', B: '#8a5a00', C: '#0b6b3a', H: '#6b1f6e' };
    let y = 170; m.stages.forEach(st => { x.fillStyle = col[st.key]; x.fillRect(40, y - 26, 8, 70); font(x, 26, 800); x.fillText(`${st.key} ${st.name}｜${st.by}`, 60, y);
      x.fillStyle = '#222'; font(x, 22, 600); const extra = st.key === 'A' ? `驅動：${(st.drivers || []).join('、')}` : st.key === 'B' ? (st.counters || []).join('；') : st.key === 'C' ? (st.checks || []).map(c => (c.pass ? '✓' : '✗') + c.item).join('　') : (st.note || '');
      wrap(x, `${st.output}　${extra}`, W - 340, 2).forEach((l, k) => x.fillText(l, 330, y + k * 28)); x.fillStyle = '#999'; font(x, 16, 600); x.fillText(`#${st.hash}`, 60, y + 30); y += 112; });
    if (m.stages.length < 4) { x.fillStyle = '#6b1f6e'; font(x, 26, 800); x.fillText('H 決策：等老闆按「採納／暫緩／否決」' + (m.allowed.includes('adopt') ? '' : '（稽核不通過，不能採納）'), 40, y + 4); }
    x.fillStyle = '#777'; font(x, 18, 600); x.fillText('會議只出研究派工與決策紀錄；量化只當證據層，不是買賣訊號', 40, H - 24); t.needsUpdate = true;
  }
  function buildDesk(w, g) {
    const M = mats(), A = w.anchor, root = new T.Group(); root.position.set(A.x, Y0, A.z); root.rotation.y = w.stand.h; root.name = 'ai-evidence-desk'; g.add(root);
    box(root, 1.5, 0.05, 0.7, M.wood, 0, 0.75, 0); [-1, 1].forEach(sx => [-1, 1].forEach(sz => box(root, 0.05, 0.73, 0.05, M.steel, sx * 0.7, 0.365, sz * 0.3)));
    box(root, 1.4, 0.5, 0.02, M.steel, 0, 0.45, 0.3);
    const tex = canvasTex(1280, 720), sc = new T.Group(); sc.position.set(0, 1.25, 0.22); root.add(sc); box(sc, 1.22, 0.7, 0.04, M.dark, 0, 0, 0.025); screen(sc, tex, 1.18, 0.66375, 0, 0, 0, PI, 0.9);
    box(root, 0.06, 0.42, 0.06, M.steel, 0, 0.96, 0.27);
    const paper = std({ color: 0xf3efe4, roughness: 0.9 }); for (let k = 0; k < 5; k++) { const p = box(root, 0.2, 0.004, 0.28, paper, -0.5 + k * 0.25, 0.778 + (k % 2) * 0.002, -0.12, false); p.rotation.y = (k - 2) * 0.06; }
    S.desk = { tex }; drawDesk();
  }
  function drawDesk() {
    if (!S.desk) return; const t = S.desk.tex, x = t.userData.c.getContext('2d'), W = 1280, H = 720, D = K.evidenceDesk(S.state);
    x.fillStyle = '#0d1410'; x.fillRect(0, 0, W, H); x.fillStyle = '#5fc39a'; x.fillRect(0, 0, W, 6);
    x.fillStyle = '#f2ead8'; font(x, 44); x.fillText('量化證據桌', 36, 64); x.fillStyle = '#9fd8b8'; font(x, 24, 700); x.fillText(`證據卡 ${D.count} 張（AI 伺服器 ${D.ai}・電力 ${D.power}）`, 330, 62);
    if (!D.count) { x.fillStyle = '#c9d1db'; font(x, 26, 600); x.fillText('還沒有證據卡：到任一站或電力站按「送證據桌」。', 36, 140); }
    D.rows.slice(-8).reverse().forEach((r, i) => { const y = 110 + i * 68; x.fillStyle = r.kind === 'power' ? '#f2c21a' : '#4fb3ff'; x.fillRect(36, y, 8, 54);
      x.fillStyle = '#f2ead8'; font(x, 24, 800); x.fillText(clip(x, r.label, 520), 56, y + 24); x.fillStyle = '#c9d1db'; font(x, 19, 600); x.fillText(clip(x, `瓶頸：${r.bottleneck}`, 620), 600, y + 24);
      x.fillStyle = '#9aa5b4'; x.fillText(clip(x, `用途：${r.use}${r.pending ? `｜${r.pending} 條待核對` : ''}`, 1150), 56, y + 50); });
    x.fillStyle = '#e8c36a'; font(x, 20, 700); x.fillText(clip(x, D.rule, W - 72), 36, H - 24); t.needsUpdate = true;
  }


  /* ---------- 開放世界：靠近提示、開面板 ---------- */
  const FLI = tag => { const O = window.__office; return O && O.FLOORS ? O.FLOORS.findIndex(f => f.tag === tag) : -1; };
  function near(fi, x, z) {
    const H = ZN.aiServer.hub;
    const dH = Math.hypot(x - H.stand.x, z - H.stand.z); if (fi === FLI(H.floor) && dH < 1.4) return { id: 'hub', dist: dH, label: '看 AI 伺服器總台（14 站、四條流、106 家）' };
    for (const s of ZN.aiServer.stations) {
      if (s.batch > BATCH || !s.stand || fi !== FLI(s.floor)) continue;
      const d = Math.hypot(x - s.stand.x, z - s.stand.z); if (d < 1.25) { const p = PLAN.find(q => q.ep === s.ep); return { id: 'ep' + s.ep, dist: d, label: `第 ${s.ep} 集${p ? '・' + p.title : ''}：研究卡、拆解、派工` }; }
    }
    for (const w of ZN.aiServer.work) {
      if (!w.stand || w.batch > BATCH || fi !== FLI(w.floor)) continue;
      const d = Math.hypot(x - w.stand.x, z - w.stand.z); if (d < 1.25) return { id: w.id, dist: d, label: w.id === 'meet' ? '四方會議白板：A 建模→B 反證→C 稽核→H 決策' : '量化證據桌：整理證據卡（證據不是訊號）' };
    }
    for (const s of ZN.power.stations) {
      if (s.batch > BATCH || !s.stand || fi !== FLI(s.floor)) continue;
      const d = Math.hypot(x - s.stand.x, z - s.stand.z); if (d < 1.35) return { id: 'p-' + s.id, dist: d, label: `電力・${s.topic}：研究卡、出處、派工` };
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
  function walkPower(id) {
    const s = ZN.power.stations.find(q => q.id === id), ow = OW(); if (!s || !ow) return;
    ow.goTo(FLI(s.floor), s.stand.x, s.stand.z, s.stand.h, () => open('p-' + id));
  }
  function walkWork(id) { const w = ZN.aiServer.work.find(q => q.id === id), ow = OW(); if (w && w.stand && ow) ow.goTo(FLI(w.floor), w.stand.x, w.stand.z, w.stand.h, () => open(id)); }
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

  const explodeOf = ep => (S.benches['ep' + ep] ? S.benches['ep' + ep].goal : (S.kiosks[ep] || { explode: 0.5 }).explode);
  function setExplode(key, v) {
    if (key === 'ep1') { S.explodeGoal = v; return; }
    const b = S.benches[key]; if (b) { b.goal = v; drawBench(key); return; }
    const ep = +key.slice(2); if (S.kiosks[ep]) { S.kiosks[ep].explode = v; drawKiosk(ep); }
  }
  // 機制四步（skills/ai-server/mechanism-explain）：零件→動作→改變了什麼→下一個卡點；缺一步就標「還沒懂」
  function mechHtml(m) {
    if (!m) return '';
    const li = m.steps.map(st => `<li style="margin:2px 0">${st.ok ? '' : '<b style="color:#ff8a7a">✗ 缺</b> '}<b>${st.n} ${esc(st.name)}</b>：${st.ok ? esc(st.text) : '<span style="color:#ff8a7a">待查證（不用猜的補）</span>'}</li>`).join('');
    return `<h5>機制四步</h5><ol style="margin:4px 0 0 18px;padding:0;font-size:13px;list-style:none">${li}</ol><p class="note" style="color:${m.complete ? '#8fe0a8' : '#ff8a7a'}">${esc(m.verdict)}${m.src ? `｜出處：${esc(m.src)}` : ''}</p>`;
  }
  function mechVerify(c, isPower) {
    if (!c.mechanism || c.mechanism.complete) return null;
    return { label: '補查缺的步驟', sub: c.mechanism.missing.join('、'), fn: () => {
      S.state = isPower ? K.addPowerTask(S.state, PDATA, c.id, { now: nowIso(), question: c.mechanism.verify }) : K.addTask(S.state, DATA, c.ep, { now: nowIso(), question: c.mechanism.verify });
      save(); OW().toast('查證單已存檔', `${S.state.tasks[S.state.tasks.length - 1].id}・${c.mechanism.missing.join('、')}`); } };
  }
  function cardHtml(c, rack) {
    const chips = c.flows.map(f => `<span class="chip" style="background:${FLOWC[f]}">${FLOWN[f]}</span>`).join('');
    return `<p style="margin:0 0 6px;font-size:13px;color:#cfe3ff">${esc(c.guide.name || '')}：${esc(c.guide.line || '')}</p>
${mechHtml(c.mechanism)}
<dl><dt>一句話</dt><dd>${esc(c.summary)}</dd><dt>零件</dt><dd>${esc(c.parts)}</dd><dt>流向</dt><dd>${chips}${esc(c.flow)}</dd>
<dt>瓶頸</dt><dd>${esc(c.bottleneck)}</dd><dt>錢流</dt><dd>${esc(c.moneyFlow)}</dd><dt>量化證據</dt><dd>${esc(c.evidence.use)}<br><small style="color:#d8c49a">${esc(c.evidence.rule)}</small></dd></dl>
<div class="row"><label for="aisEx">拆解</label><input id="aisEx" type="range" min="0" max="100" value="${Math.round((rack ? S.explodeGoal : explodeOf(c.ep)) * 100)}" aria-label="拆解程度"></div>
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
    { const mv = mechVerify(c, false); if (mv) o.push(mv); }
    o.push({ label: '翻原集', sub: '圖書館・原集登記卡', fn: () => openBook('original') });
    o.push({ label: '翻研究', sub: '圖書館・成對研究', fn: () => openBook('research') });
    o.push({ label: '開派工單', sub: '查→析→會→派→證據', fn: () => { S.state = K.addTask(S.state, DATA, c.ep, { now: nowIso() }); save(); OW().toast('派工單已存檔', `${S.state.tasks[S.state.tasks.length - 1].id}・總台看得到`); } });
    o.push({ label: '送證據桌', sub: '3F 金融辦公室', fn: () => { const n = S.state.evidence.length; S.state = K.addEvidence(S.state, DATA, c.ep, { now: nowIso() }); save(); OW().toast(S.state.evidence.length > n ? '已送量化證據桌' : '這一集已經送過了', '只當證據，不是買賣訊號'); } });
    o.push({ label: '回總台', sub: HUB_WHERE, fn: () => walkHub() });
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
    if (id === 'meet') return openMeeting();
    if (id === 'quant') return openDesk();
    if (String(id).startsWith('p-')) return openPower(id.slice(2));
    if (!DATA) { ow.toast('AI 伺服器資料讀取中', S.loadErr || '稍等一下再按'); return; }
    if (id === 'hub') return openHub();
    const ep = +String(id).replace('ep', ''), c = K.stationCard(DATA, ep, ep === 1 ? S.explodeGoal : explodeOf(ep));
    if (!c) return;
    S.state = K.markVisited(S.state, ep); save();
    const el = ow.sheet(`第 ${c.ep} 集・${c.title}`, stationOpts(c), cardHtml(c, ep === 1), 'ais');
    const ex = el.querySelector('#aisEx'), sp = el.querySelector('#aisSpin');
    if (ex) ex.oninput = () => setExplode('ep' + ep, ex.value / 100);
    if (sp) sp.oninput = () => { S.spinGoal = sp.value * PI / 180; };
    el.querySelectorAll('[data-part]').forEach(b => (b.onclick = () => { S.glow = { key: b.dataset.part, until: performance.now() + 3000 }; const p = el.querySelector('#aisPart'); if (p) p.textContent = PART[b.dataset.part]; if (S.explodeGoal < 0.6) { S.explodeGoal = 0.75; if (ex) ex.value = 75; } }));
  }
  /* 電力站：研究卡（每條數字附出處、待核對）、拆解、派工、送證據 */
  function openPower(id) {
    const ow = OW(); if (!PDATA) { ow.toast('電力研究卡讀取中', S.powerErr || '稍等一下再按'); return; }
    const key = 'p-' + id, b = S.benches[key], c = K.powerCard(PDATA, id, b ? b.goal : 0.5); if (!c) return;
    S.state = K.markPowerVisited(S.state, id); save();
    const zs = ZN.power.stations.find(q => q.id === id) || {};
    const facts = c.facts.map(f => `<li>${esc(f.text)}<small style="color:#9fb4cc">｜${f.url ? `<a href="${esc(f.url)}" target="_blank" rel="noopener noreferrer" style="color:#9fd0ff">${esc(f.source)}</a>` : esc(f.source)}${f.check ? `・<b style="color:#e8c36a">${esc(f.check)}</b>` : ''}</small></li>`).join('');
    const srcs = c.sources.map(x => `<li><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer" style="color:#9fd0ff">${esc(x.name)}</a>${x.check ? `<small style="color:#e8c36a">・${esc(x.check)}</small>` : ''}</li>`).join('');
    const html = `<p style="margin:0 0 6px;font-size:13px;color:#cfe3ff">${esc(c.guide.name || '')}（${esc(c.guide.skill || '')}）・${esc(where(zs))}</p>
${mechHtml(c.mechanism)}
<dl><dt>一句話</dt><dd>${esc(c.summary)}</dd><dt>怎麼運作</dt><dd>${esc(c.how)}</dd><dt>瓶頸</dt><dd>${esc(c.bottleneck)}</dd><dt>錢流</dt><dd>${esc(c.moneyFlow)}</dd>
<dt>量化證據</dt><dd>${esc(c.evidence.use)}<br><small style="color:#d8c49a">${esc(c.evidence.rule)}</small></dd></dl>
<div class="row"><label for="aisEx">拆解</label><input id="aisEx" type="range" min="0" max="100" value="${Math.round((b ? b.goal : 0.5) * 100)}" aria-label="拆解程度"></div>
<p class="note">拆解層：${c.layers.map(l => esc(l.name)).join(' → ')}</p>
<h5>查資料・數字與出處</h5><ul style="margin:4px 0 0 18px;padding:0;font-size:13px">${facts}</ul>
<h5>出處清單</h5><ul style="margin:4px 0 0 18px;padding:0;font-size:12.5px">${srcs}</ul>
<p class="note">原作「${esc(c.source.from || '')}」：<b>${esc(c.source.status || '')}</b>（${esc(c.source.reason || '')}）；付費內容${esc(c.source.paid || '跳過')}。${esc(c.source.rule || '')}</p>`;
    const o = [];
    if (c.prevId) { const p = PPLAN.find(q => q.id === c.prevId); o.push({ label: '← 上一站', sub: p ? p.topic : '', fn: () => walkPower(c.prevId) }); }
    if (c.nextId) { const p = PPLAN.find(q => q.id === c.nextId); o.push({ label: '下一站 →', sub: p ? p.topic : '', fn: () => walkPower(c.nextId) }); }
    { const mv = mechVerify(c, true); if (mv) o.push(mv); }
    o.push({ label: '開派工單', sub: '查→析→會→派→證據', fn: () => { S.state = K.addPowerTask(S.state, PDATA, id, { now: nowIso() }); save(); ow.toast('派工單已存檔', `${S.state.tasks[S.state.tasks.length - 1].id}・總台看得到`); } });
    o.push({ label: '送證據桌', sub: '3F 金融辦公室', fn: () => { const n = S.state.evidence.length; S.state = K.addPowerEvidence(S.state, PDATA, id, { now: nowIso() }); save(); ow.toast(S.state.evidence.length > n ? '已送量化證據桌' : '這一站已經送過了', '只當證據，不是買賣訊號'); } });
    o.push({ label: '回總台', sub: HUB_WHERE, fn: () => walkHub() });
    const el = ow.sheet(`電力・${c.title}`, o, html, 'ais');
    const ex = el.querySelector('#aisEx'); if (ex) ex.oninput = () => setExplode(key, ex.value / 100);
  }
  /* 2F 會議白板：選一集 → 上下游導覽角色依位置發言 → 白板紀錄 → 一鍵出派工單 */
  /* 2F 會議白板・四方會議：選題（14 集或電力四站）→ A 建模、B 反證、C 稽核自動跑 → H 老闆決定 → 紀錄鏈＋派工單 */
  const QC = () => window.STUDIO_OPS_CORE;
  function lastQuad() { const L = S.state.meetings.filter(m => m && m.stages); return L[L.length - 1] || null; }
  function quadTopic(ref) {
    const Q = QC(); if (!Q) return null;
    if (String(ref).startsWith('p-')) return PDATA ? Q.topicFromPower(K.powerCard(PDATA, ref.slice(2))) : null;
    return DATA ? Q.topicFromEpisode(K.stationCard(DATA, +String(ref).replace('ep', '')), DATA.episodes) : null;
  }
  function quadHtml(m) {
    if (!m) return '<p class="note">還沒開過會。</p>';
    const Q = QC(), ch = Q ? Q.verifyChain(m) : { ok: false };
    const body = st => st.key === 'A' ? `${esc(st.output)}<br><small>驅動數字：${esc((st.drivers || []).join('、'))}｜假設：${esc((st.assumptions || []).join('；'))}</small>${st.mechanism ? `<br><small>機制四步：${esc(st.mechanism.join('｜'))}</small>` : ''}`
      : st.key === 'B' ? `${esc(st.output)}<ul style="margin:2px 0 0 16px;padding:0">${(st.counters || []).map(c => `<li>${esc(c)}</li>`).join('')}</ul>`
      : st.key === 'C' ? `${esc(st.output)}<ul style="margin:2px 0 0 16px;padding:0">${(st.checks || []).map(c => `<li>${c.pass ? '✓' : '✗'} ${esc(c.item)}<small style="color:#d8c49a">（${esc(c.note)}）</small></li>`).join('')}</ul>`
      : `${esc(st.output)}${st.note ? `<br><small>${esc(st.note)}</small>` : ''}`;
    return `<h5>${esc(m.id)}・${esc(m.title)}・${esc(m.status)}</h5>${m.stages.map(st => `<div style="margin:6px 0;font-size:13px"><b>${st.key} ${esc(st.name)}｜${esc(st.by)}（${esc(st.post)}）</b> <small style="color:#9fb4cc">#${esc(st.hash)}←${esc(st.prev)}</small><br>${body(st)}</div>`).join('')}
<p class="note">紀錄鏈：${ch.ok ? `完整（${ch.length} 步）` : `第 ${ch.broken + 1} 步對不上`}。${m.stages.length < 4 ? (m.allowed.includes('adopt') ? '輪到 H：請按下方「H 採納／暫緩／否決」。' : 'C 稽核不通過：H 只能暫緩或否決。') : ''}</p>`;
  }
  function openMeeting() {
    const ow = OW(), Q = QC(); if (!DATA || !Q) { ow.toast('會議資料讀取中', '稍等一下再按'); return; }
    const last = lastQuad();
    const opts = PLAN.map(p => `<option value="ep${p.ep}"${last && last.ref === 'ep' + p.ep ? ' selected' : ''}>第 ${p.ep} 集・${esc(p.title)}</option>`).join('')
      + PPLAN.map(p => `<option value="p-${p.id}"${last && last.ref === 'p-' + p.id ? ' selected' : ''}>電力・${esc(p.topic)}</option>`).join('');
    const seats = Q.SEATS.map(s => `${s.key} ${s.name}：${s.by}（${s.post}）`).join('｜');
    const html = `<p style="margin:0 0 4px;font-size:12.5px;color:#cfe3ff">${esc(seats)}</p><div class="row"><label for="aisMeetEp">議題</label><select id="aisMeetEp" style="flex:1;min-height:36px">${opts}</select></div><div id="aisMeetOut">${quadHtml(last)}</div>
<p class="note">四方會議的原始貼文讀不到（卡關），只照老闆交代的四席與順序做；流程細節是工作室自己設計的。</p>`;
    const replace = rec => { const i = S.state.meetings.findIndex(x => x && x.id === rec.id); if (i >= 0) S.state.meetings[i] = rec; else S.state = K.addMeeting(S.state, rec); save(); };
    const decideBtn = (choice, label) => ({ label: `H ${label}`, sub: Q.DECISIONS[choice].split('：')[1], fn: () => { const m = lastQuad(); if (!m) { ow.toast('先開會', '選議題按「開會」'); return; }
      const r = Q.decide(m, choice, { now: nowIso(), note: '老闆在 2F 白板前決定' }); if (!r.ok) { ow.toast('不能這樣決定', r.why); return; } replace(r.rec); refresh(); ow.toast(`H 決策：${label}`, `${r.rec.id} 紀錄鏈 ${Q.verifyChain(r.rec).length} 步`); } });
    const o = [
      { label: '開會', sub: 'A 建模→B 反證→C 稽核', fn: () => run() },
      decideBtn('adopt', '採納'), decideBtn('hold', '暫緩'), decideBtn('reject', '否決'),
      { label: '會後開派工單', sub: '用最近一場會議', fn: () => { const m = lastQuad(); if (!m) { ow.toast('先開會', '選議題按「開會」'); return; }
        if (m.ref.startsWith('p-')) S.state = K.addPowerTask(S.state, PDATA, m.ref.slice(2), { now: nowIso() }); else S.state = K.addTask(S.state, DATA, +m.ref.slice(2), { now: nowIso(), question: `${m.id}：${m.stages[0].output}` });
        save(); ow.toast('派工單已存檔', S.state.tasks[S.state.tasks.length - 1].id); } },
      { label: '回總台', sub: HUB_WHERE, fn: () => walkHub() },
    ];
    const el = ow.sheet('2F 四方會議白板', o, html, 'ais');
    function refresh() { const out = el.querySelector('#aisMeetOut'); if (out) out.innerHTML = quadHtml(lastQuad()); drawBoard(); }
    function run() { const sel = el.querySelector('#aisMeetEp'), ref = sel ? sel.value : 'ep1', m = Q.quadMeeting(quadTopic(ref), { now: nowIso(), id: 'QM-' + String(S.state.meetings.length + 1).padStart(3, '0') + '-' + Q.fnv(ref + nowIso()).slice(0, 4) });
      if (!m) { ow.toast('議題資料還沒讀到', '稍等一下'); return; } S.state = K.addMeeting(S.state, m); save(); refresh(); ow.toast('A、B、C 已跑完', `${m.stages[2].output}；輪到 H`); }
  }
  /* 3F 量化證據桌：證據卡清單（AI 伺服器＋電力），證據不是訊號 */
  function openDesk() {
    const ow = OW(), D = K.evidenceDesk(S.state);
    const rows = D.rows.map(r => `<li><b>${esc(r.label)}</b><br><small>瓶頸：${esc(r.bottleneck)}｜錢流：${esc(r.moneyFlow)}｜用途：${esc(r.use)}${r.pending ? `｜<b style="color:#e8c36a">${r.pending} 條待核對</b>` : ''}</small></li>`).join('') || '<li>還沒有證據卡：到任一站按「送證據桌」。</li>';
    const html = `<p style="margin:0;font-size:13px;color:#cfe3ff">證據卡 ${D.count} 張（AI 伺服器 ${D.ai}・電力 ${D.power}）</p><ul style="margin:6px 0 0 18px;padding:0;font-size:13px">${rows}</ul><p class="note">${esc(D.rule)}</p>`;
    ow.sheet('量化證據桌', [{ label: '回總台', sub: HUB_WHERE, fn: () => walkHub() }], html, 'ais');
  }
  function openHub() {
    const ow = OW(), M = K.supplierMapView(DATA), flows = K.flowsOverview(ZN, DATA), st = S.state;
    const list = PLAN.map(s => `<button type="button" data-ep="${s.ep}">${s.ep}・${esc(s.title)}<small>${esc(where(s))}・${K.built(s, BATCH) ? (st.visited.includes(s.ep) ? '✓ 去過' : '可巡') : `第 ${s.batch} 批`}</small></button>`).join('');
    const fl = flows.map(f => `<div style="margin:3px 0"><span class="chip" style="background:${f.color}">${esc(f.name)}</span>${esc(f.where)}</div>`).join('');
    const seg = M.segments.map(s => `<div style="margin:3px 0">${esc(s.name)} <b>${s.count}</b> 家：${esc(s.categories.join('、'))}</div>`).join('');
    const tasks = st.tasks.slice(-5).reverse().map(t => `<div style="margin:3px 0;font-size:12.5px">${esc(t.id)}・${esc(t.question)}</div>`).join('') || '<div style="font-size:12.5px;color:#d8c49a">還沒有派工單：到任一站按「開派工單」。</div>';
    const html = `<p style="margin:0;font-size:12.5px;color:#cfe3ff">${esc(ZN.aiServer.rule)}</p>
<h5>14 站（點選查看設備與研究卡）</h5><div class="st">${list}</div>
<h5>四條流</h5>${fl}
<h5>供應商地圖 ${M.total} 家（${esc(M.asOf)}）</h5>${seg}<p class="note">${esc(M.note)}。具名：${esc(M.named.join('、'))}。${esc(M.rule)}</p>
<h5>第二季電力四站</h5><div class="st">${PPLAN.map(p => `<button type="button" data-pw="${p.id}">電力・${esc(p.topic)}<small>${esc(where(p))}・${(st.pvisited || []).includes(p.id) ? '✓ 去過' : '可巡'}</small></button>`).join('')}</div>
<p class="note">第二季原作在 Instagram 讀不到全文：標「卡關」。研究卡用公開資料自行整理，每條附出處，沒核對的標待核對。</p>
<h5>助理工作</h5><div class="st"><button type="button" data-work="meet">2F 四方會議白板<small>開會 ${(st.meetings || []).length} 次</small></button><button type="button" data-work="quant">3F 量化證據桌<small>證據卡 ${st.evidence.length} 張</small></button></div>
<h5>派工單 ${st.tasks.length} 張・證據卡 ${st.evidence.length} 張</h5>${tasks}${S.readBack === false ? '<p class="note" style="color:#ff9a9a">存檔讀回不一致</p>' : ''}`;
    const el = ow.sheet('AI 伺服器總台', [], html, 'ais');
    el.querySelectorAll('[data-ep]').forEach(b => (b.onclick = () => walkTo(+b.dataset.ep)));
    el.querySelectorAll('[data-pw]').forEach(b => (b.onclick = () => walkPower(b.dataset.pw)));
    el.querySelectorAll('[data-work]').forEach(b => (b.onclick = () => walkWork(b.dataset.work)));
  }
  window.AI_SERVER = { near, open, walkTo, walkHub, walkPower, walkWork, S, get plan() { return PLAN; }, get data() { return DATA; }, get power() { return PDATA; }, get powerPlan() { return PPLAN; }, BATCH };

  /* 戶外兩站（1F 東北角輸配電、北側燃料電池）：戶外走位格是外觀檔的 site.block 算的，把設備範圍加進去，老闆和同事會繞開 */
  // 設備佔地（走路繞開）：實驗桌比模型大一圈；機櫃 2.4×2.0 不旋轉；查詢台 0.78×0.5；總台立牌 3.1 寬（立在入口廣場時）
  function footprint(s, kind) {
    let w, d; const h = s.stand && s.stand.h || 0;
    if (kind === 'rack') { const A = s.anchor; return [A.x - 1.3, A.x + 1.3, A.z - 1.1, A.z + 1.1]; }
    if (kind === 'hub') { const A = s.anchor; return [A.x - 0.35, A.x + 0.35, A.z - 1.65, A.z + 1.65]; }
    if (kind === 'kiosk') { w = 0.78; d = 0.5; } else { const md = MODELS[s.model] || { size: [1.5, 1, 1] }; w = md.big ? md.size[0] : md.size[0] + 0.5; d = md.big ? md.size[2] : md.size[2] + 0.18; }
    const hw = w / 2 + 0.1, hd = d / 2 + 0.12, ex = Math.abs(Math.cos(h)) * hw + Math.abs(Math.sin(h)) * hd, ez = Math.abs(Math.sin(h)) * hw + Math.abs(Math.cos(h)) * hd;
    return [s.anchor.x - ex, s.anchor.x + ex, s.anchor.z - ez, s.anchor.z + ez];
  }
  const outdoorBlocks = (inDistrict = false) => ZN.power.stations.filter(s => s.outdoor && s.batch <= BATCH && !!s.district === inDistrict).map(s => footprint(s, 'bench'));
  // 搬進各區的所有設備（電力四站、AI 總台與 14 站）
  const districtItems = () => [
    ...ZN.power.stations.filter(s => s.district && s.batch <= BATCH).map(s => ({ s, kind: 'bench', key: 'p-' + s.id })),
    ...(ZN.aiServer.hub && ZN.aiServer.hub.district ? [{ s: ZN.aiServer.hub, kind: 'hub', key: 'hub' }] : []),
    ...ZN.aiServer.stations.filter(s => s.district && s.batch <= BATCH && s.anchor).map(s => ({ s, kind: s.kind, key: 'ep' + s.ep })),
  ];
  if (window.OFFICE_FACADE && !window.OFFICE_FACADE.__aisPatched) {
    const F = window.OFFICE_FACADE, b0 = F.build;
    F.build = function () { const r = b0.apply(this, arguments); try { if (r && r.site && r.site.block) r.site.block.push(...outdoorBlocks()); } catch (e) { /* 外觀檔改了格式就不加 */ } return r; };
    F.__aisPatched = true;
  }
  // The streamed renderer leases exactly one articulated teaching model.
  // No cached Three objects may keep a previous room alive.
  window.AI_SERVER.releaseModel = () => {
    S.rack = null; S.kiosks = {}; S.benches = {}; S.glow = {key:"",until:0};
    S.explode = S.explodeGoal = S.spin = S.spinGoal = 0;
  };
  window.AI_SERVER.mountModel = (key, group) => {
    T = window.THREE;
    window.AI_SERVER.releaseModel();
    const ref = districtItems().find(d => d.key === key);
    if (!ref) return;
    const s = { ...ref.s, anchor: {x:0,z:0}, stand: {h:PI} };
    const host = new T.Group(); group.add(host); host.position.y = -Y0;
    if (ref.kind === 'rack') {
      host.rotation.y = -PI/2; buildRack(s,host);
      S.rack.trays.forEach(t=>compactGroup(t.o)); compactGroup(S.rack.root);
    } else if(ref.kind === 'kiosk') buildKiosk(s,host);
    else {
      buildBench(key,s,host);
      const b = S.benches[key];
      if (b) {
        compactGroup(b.root);
        for(const layer of b.layers) if(layer.spread.every(n=>!n) && compactGroup(layer.g))
          layer.kids=layer.g.children.map((o,k)=>({o,base:o.position.clone(),k}));
      }
    }
    drawAll();
  };
  window.AI_SERVER.outdoorBlocks = outdoorBlocks;
  // Z2：搬進電力公園的站在大樓基地外，佔地登記給分區走路規則（老闆繞開設備）
  if (window.YUYU_DISTRICTS) { const DW = window.YUYU_DISTRICTS; DW.unblock('ai-server'); districtItems().forEach(it => DW.block(footprint(it.s, it.kind), 'ai-server')); }
  window.AI_SERVER.footprint = footprint; window.AI_SERVER.districtItems = districtItems;

  /* ---------- 掛進大樓 ---------- */
  load();
  R.zone({
    id: 'ai-server',
    room(r, g, fl, fi, h) {
      T = (h && h.T) || window.THREE;
      const H = ZN.aiServer.hub;
      if (!H.district && fl.tag === H.floor && r.id === H.room) buildHub(r, g);
      ZN.aiServer.stations.forEach(s => { if (s.district || s.batch > BATCH || fl.tag !== s.floor || r.id !== s.room || !s.anchor) return; const st = PLAN.find(p => p.ep === s.ep) || s;
        if (s.kind === 'rack') buildRack(st, g); else if (s.kind === 'kiosk') buildKiosk(st, g); else buildBench('ep' + s.ep, s, g); });
      ZN.aiServer.work.forEach(w => { if (!w.anchor || w.batch > BATCH || fl.tag !== w.floor || r.id !== w.room) return; if (w.id === 'meet') buildBoard(w, g); else if (w.id === 'quant') buildDesk(w, g); });
      ZN.power.stations.forEach(s => { if (s.outdoor || s.batch > BATCH || fl.tag !== s.floor || r.id !== s.room) return; buildBench('p-' + s.id, s, g); });
      if (DATA) drawAll();
    },
    floor(fl, fi, g, h) {   // 戶外設備掛在 1F 樓層群組（人在戶外時 1F 照常顯示）
      T = (h && h.T) || window.THREE; const LITE = !!(h && h.GFX && (h.GFX.lite || h.GFX.lvl !== 'high'));   // 手機（lvl mid／low；#135 合併後也認 GFX.lite）
      const dg = {}, hostOf = id => { let h2 = dg[id]; if (!h2) { h2 = dg[id] = new T.Group(); h2.name = 'district-' + id; h2.userData.district = id; h2.visible = false; g.add(h2); } return h2; };
      // 還在大樓基地裡的戶外站照舊掛 1F；搬進分區的站放進各區自己的群組：分區載入管顯示（走近才畫），人在遠區時不跟著 1F 室內一起藏
      ZN.power.stations.forEach(s => { if (!s.outdoor || s.district || s.batch > BATCH || fl.tag !== s.floor) return; buildBench('p-' + s.id, s, g); });
      districtItems().forEach(({ s, kind, key }) => { if (fl.tag !== s.floor) return; const host = hostOf(s.district);
        if (kind === 'hub') buildHub(null, host); else if (kind === 'rack') { buildRack(s.ep ? (PLAN.find(p => p.ep === s.ep) || s) : s, host); if (LITE && S.rack) { S.rack.trays.forEach(t => compactGroup(t.o)); compactGroup(S.rack.rack, new Set(S.rack.shell.map(q => q.o))); compactGroup(S.rack.root); } } else if (kind === 'kiosk') buildKiosk(PLAN.find(p => p.ep === s.ep) || s, host); else { buildBench(key, s, host); const b = S.benches[key];
          if (LITE && b) { compactGroup(b.root); b.layers.forEach(l => { if (!l.spread[0] && !l.spread[1] && !l.spread[2] && compactGroup(l.g)) l.kids = l.g.children.map((c, k) => ({ o: c, base: c.position.clone(), k })); }); } } });
      if (DATA) drawAll();
    },
    tick(t, dt) { const d = Math.min(0.1, dt || 0.016); rackTick(d); benchTick(d); },
  });
})();
