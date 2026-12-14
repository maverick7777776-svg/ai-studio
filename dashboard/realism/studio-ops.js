/* 工作室營運三個場地（2026-12-14 晚，老闆「把漏掉的重點併進建造候選」）
 *   1F 接待大廳・秘書派工台：交代一件事 → 秘書依內容派到對的樓層與角色 → 到期提醒 → 換人時一定留交接脈絡；可一鍵走去處理。
 *   6F 共享工作區・多角色治理監控室：角色層級與即時狀態、治理關卡、告警、紀錄鏈驗證、來源狀態（讀不到的標卡關）。
 *   5F 繪畫室・AI 創作互動台：自己下標題、選版型（拼貼海報／四格分鏡）、配色與小圖案，畫架上即時生成，存成作品。
 * 四方會議（A 建模→B 反證→C 稽核→H 決策）在 2F 會議室既有白板（dashboard/realism/ai-server.js）。
 * 6F 治理室另接「AI 員工公司」監控（dashboard/studio-ops/company-core.js，阿班 202 篇報告的方法）：真的 AI 員工的單、心跳、額度、完成三關。
 * 位置讀 dashboard/world/zoning.js 的 ops.venues；規則讀 dashboard/studio-ops/core.js。只學方法、不抄來源原文與程式。
 */
(function () {
  'use strict';
  const R = window.OFFICE_REALISM; if (!R) return;
  const ZN = window.YUYU_ZONING, Q = window.STUDIO_OPS_CORE; if (!ZN || !Q || !ZN.ops) return;
  const PI = Math.PI, Y0 = 0.125, BATCH = 7;   // 第 7 批：3F 數據播報牆（畫面在 realism/newswall.js）
  let T = null;
  const C = window.STUDIO_COMPANY_CORE || null;   // AI 員工公司監控（可選，沒載入就不顯示）
  const S = { co: null, state: Q.emptyOps(), sec: null, gov: null, art: null, current: null, readBack: null, lastGov: null };
  const LC = () => window.LIFE_CORE || null;
  const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nowIso = () => new Date(Date.now() + 8 * 3600e3).toISOString().replace('Z', '+08:00');
  const V = id => ZN.ops.venues.find(v => v.id === id);
  const OW = () => window.OPENWORLD;
  const FLI = tag => { const O = window.__office; return O && O.FLOORS ? O.FLOORS.findIndex(f => f.tag === tag) : -1; };

  /* ---------- 存檔（壞檔退備份、寫完讀回核對） ---------- */
  const utc = () => new Date().toISOString();
  function loadCo() { if (!C) return; try { const raw = localStorage.getItem(C.SAVE_KEY); S.co = raw ? JSON.parse(raw) : C.seed(utc()); } catch (e) { S.co = C.seed(utc()); } if (!S.co || !Array.isArray(S.co.tickets)) S.co = C.seed(utc()); }
  function saveCo(next) { if (!C) return; S.co = next; try { localStorage.setItem(C.SAVE_KEY, JSON.stringify(S.co)); S.coBack = JSON.parse(localStorage.getItem(C.SAVE_KEY)).log.length === S.co.log.length; } catch (e) { S.coBack = false; } drawGov(); }
  function load() { try { const raw = localStorage.getItem(Q.SAVE_KEY), bak = localStorage.getItem(Q.SAVE_KEY + '.bak'); S.state = Q.unpack(LC(), raw, bak ? [bak] : []).data; } catch (e) { S.state = Q.emptyOps(); } }
  function save() {
    try { const prev = localStorage.getItem(Q.SAVE_KEY); if (prev) localStorage.setItem(Q.SAVE_KEY + '.bak', prev); localStorage.setItem(Q.SAVE_KEY, Q.pack(LC(), S.state, nowIso())); } catch (e) { /* 無痕模式 */ }
    try { const b = Q.unpack(LC(), localStorage.getItem(Q.SAVE_KEY)).data; S.readBack = b.inbox.length === S.state.inbox.length && b.log.length === S.state.log.length && b.creations.length === S.state.creations.length; } catch (e) { S.readBack = false; }
    drawAll();
  }

  /* ---------- 小工具 ---------- */
  const std = o => new T.MeshStandardMaterial(o);
  function box(g, w, h, d, m, x, y, z, cast = true) { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; g.add(o); return o; }
  function canvasTex(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData = { c }; return t; }
  const font = (x, px, wt = 800) => { x.font = `${wt} ${px}px "Noto Sans TC","WenQuanYi Zen Hei",sans-serif`; };
  function clip(x, s, w) { s = String(s || ''); if (x.measureText(s).width <= w) return s; while (s.length > 1 && x.measureText(s + '…').width > w) s = s.slice(0, -1); return s + '…'; }
  function screen(g, tex, w, h, x, y, z, ry, k = 0.85) { const m = new T.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: k, roughness: 0.3 }); m.userData.keep = true; const p = new T.Mesh(new T.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.rotation.y = ry; p.userData.keep = true; g.add(p); return p; }
  function rootAt(v, g, name) { const r = new T.Group(); r.position.set(v.anchor.x, Y0, v.anchor.z); r.rotation.y = v.stand.h; r.name = name; g.add(r); return r; }

  /* ---------- 1F 秘書派工台 ---------- */
  function buildSecretary(v, g) {
    const root = rootAt(v, g, 'ops-secretary'), wood = std({ color: 0x8a6a4a, roughness: 0.6 }), top = std({ color: 0xe9e4da, roughness: 0.45 }), dark = std({ color: 0x15171b, roughness: 0.45, metalness: 0.4 }), brass = std({ color: 0xc9a14a, roughness: 0.35, metalness: 0.9 });
    box(root, 1.8, 1.0, 0.7, wood, 0, 0.5, 0.05); box(root, 1.9, 0.05, 0.8, top, 0, 1.02, 0.05); box(root, 1.8, 0.08, 0.02, brass, 0, 0.9, -0.31, false);
    const tex = canvasTex(1280, 720), sc = new T.Group(); sc.position.set(0, 1.42, 0.25); sc.rotation.x = -0.1; root.add(sc);
    box(sc, 1.0, 0.6, 0.035, dark, 0, 0, 0.02); screen(sc, tex, 0.96, 0.54, 0, 0, 0, PI, 0.9); box(root, 0.06, 0.4, 0.06, dark, 0, 1.2, 0.27);
    const bell = new T.Mesh(new T.SphereGeometry(0.05, 16, 10, 0, PI * 2, 0, PI / 2), brass); bell.position.set(-0.7, 1.045, -0.15); root.add(bell);
    [[0.55, 0], [0.72, 0.02]].forEach(([x, k]) => box(root, 0.24, 0.03, 0.32, std({ color: 0xf3efe4, roughness: 0.9 }), x, 1.06 + k, -0.05, false));
    S.sec = { tex }; drawSecretary();
  }
  function drawSecretary() {
    if (!S.sec) return; const t = S.sec.tex, x = t.userData.c.getContext('2d'), W = 1280, H = 720, st = S.state, rem = Q.reminders(st, new Date().toISOString());
    x.fillStyle = '#10141b'; x.fillRect(0, 0, W, H); x.fillStyle = '#e8c36a'; x.fillRect(0, 0, W, 6);
    x.fillStyle = '#f2ead8'; font(x, 44); x.fillText('掌屜書記・秘書派工台', 36, 64);
    x.fillStyle = '#9aa5b4'; font(x, 22, 600); x.fillText(`收件 ${st.inbox.length}・未完成 ${st.inbox.filter(t => t.status !== '完成').length}・提醒 ${rem.length}`, 36, 104);
    st.inbox.slice(-7).reverse().forEach((tk, i) => { const y = 150 + i * 70; x.fillStyle = tk.status === '完成' ? '#5fc39a' : tk.status === '已交接' ? '#7cc4ff' : '#e8c36a'; x.fillRect(36, y - 28, 8, 52);
      x.fillStyle = '#f2ead8'; font(x, 24, 800); x.fillText(clip(x, `${tk.id} ${tk.text}`, 760), 56, y); x.fillStyle = '#9fb4cc'; font(x, 19, 600); x.fillText(clip(x, `→ ${tk.owner}｜${tk.venue}｜${tk.status}`, 760), 56, y + 26); });
    if (!st.inbox.length) { x.fillStyle = '#c9d1db'; font(x, 26, 600); x.fillText('站在櫃台前按 E，把要做的事交給秘書。', 56, 170); }
    x.fillStyle = '#ffb4a8'; font(x, 22, 800); x.fillText('提醒', 860, 150); rem.slice(0, 6).forEach((r, i) => { x.fillStyle = r.level === '逾期' ? '#ff8a7a' : '#ffd27a'; font(x, 19, 700); x.fillText(clip(x, `${r.id} ${r.level} ${r.owner}`, 380), 860, 186 + i * 32); });
    x.fillStyle = '#5b6573'; font(x, 16, 600); x.fillText('交接一定要寫下一步｜派工紀錄有雜湊鏈，改過會被 6F 治理室抓到', 36, H - 20); t.needsUpdate = true;
  }

  /* ---------- 6F 多角色治理監控室 ---------- */
  function buildGov(v, g) {
    const root = rootAt(v, g, 'ops-governance'), dark = std({ color: 0x1b1e24, roughness: 0.45, metalness: 0.5 }), top = std({ color: 0x2c3138, roughness: 0.4, metalness: 0.3 }), steel = std({ color: 0x8d949c, roughness: 0.35, metalness: 0.8 });
    box(root, 2.2, 0.72, 0.8, dark, 0, 0.36, 0); box(root, 2.3, 0.05, 0.9, top, 0, 0.745, 0);
    const tex = canvasTex(1600, 900); const wall = new T.Group(); wall.position.set(0, 1.62, 0.36); root.add(wall);
    box(wall, 2.16, 1.24, 0.05, dark, 0, 0, 0.03); screen(wall, tex, 2.08, 1.17, 0, 0, 0, PI, 0.9);
    [-0.9, 0.9].forEach(xx => box(root, 0.06, 1.0, 0.06, steel, xx, 1.05, 0.4));
    const sm = canvasTex(512, 320); [-0.65, 0, 0.65].forEach((xx, i) => { const s = new T.Group(); s.position.set(xx, 0.98, 0.12); s.rotation.x = -0.35; root.add(s); box(s, 0.5, 0.3, 0.02, dark, 0, 0, 0.012); if (i === 1) screen(s, sm, 0.48, 0.28, 0, 0, 0, PI, 0.9); });
    const lampM = new T.MeshStandardMaterial({ color: 0x2a2a2a, emissive: 0x3ad67a, emissiveIntensity: 1.4 }); lampM.userData.keep = true;
    const lamp = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 0.12, 20), lampM); lamp.position.set(1.0, 0.83, -0.2); lamp.userData.keep = true; root.add(lamp);
    S.gov = { tex, sm, lampM }; drawGov();
  }
  function report() { const ai = window.AI_SERVER && window.AI_SERVER.S ? window.AI_SERVER.S.state : null; return Q.governance(ai, S.state, new Date().toISOString()); }
  function drawGov() {
    if (!S.gov) return; const r = report(), t = S.gov.tex, x = t.userData.c.getContext('2d'), W = 1600, H = 900, HC = { 綠: '#3ad67a', 黃: '#f2c21a', 紅: '#ff5a4a' };
    S.gov.lampM.emissive.set(HC[r.health]);
    x.fillStyle = '#0c1016'; x.fillRect(0, 0, W, H); x.fillStyle = HC[r.health]; x.fillRect(0, 0, W, 8);
    x.fillStyle = '#f2ead8'; font(x, 48); x.fillText('多角色治理監控室', 40, 72); x.fillStyle = HC[r.health]; font(x, 30, 800); x.fillText(`健康：${r.health}`, 520, 70);
    x.fillStyle = '#9aa5b4'; font(x, 22, 600); x.fillText(clip(x, r.topology, W - 80), 40, 112);
    // 角色層級（決策層／協調層／執行層）
    const tiers = ['決策層', '協調層', '執行層']; tiers.forEach((tn, i) => { const L = r.roles.filter(q => q.tier === tn), y = 170 + i * 120; x.fillStyle = '#7cc4ff'; font(x, 24, 800); x.fillText(tn, 40, y);
      L.forEach((q, k) => { const xx = 170 + k * 250; x.fillStyle = q.status === '超載' ? '#5a1d1d' : q.status === '工作中' ? '#1d3a5a' : '#22272e'; x.fillRect(xx, y - 34, 236, 92);
        x.fillStyle = '#f2ead8'; font(x, 24, 800); x.fillText(q.name, xx + 12, y - 4); x.fillStyle = '#9fb4cc'; font(x, 18, 600); x.fillText(clip(x, `${q.seat}｜${q.status}（${q.load}）`, 216), xx + 12, y + 26); }); });
    // 關卡
    x.fillStyle = '#e8c36a'; font(x, 24, 800); x.fillText('治理關卡', 40, 560); r.gates.forEach((gt, i) => { x.fillStyle = gt.ok ? '#3ad67a' : '#ff5a4a'; font(x, 22, 700); x.fillText(`${gt.ok ? '✓' : '✗'} ${gt.name}`, 40 + i * 260, 600); });
    // 告警
    x.fillStyle = '#e8c36a'; font(x, 24, 800); x.fillText(`告警 ${r.alerts.length}`, 40, 660); r.alerts.slice(0, 5).forEach((a, i) => { x.fillStyle = HC[a.level]; font(x, 20, 700); x.fillText(clip(x, a.text, 900), 40, 696 + i * 32); });
    x.fillStyle = '#c9d1db'; font(x, 20, 600); const c = r.counts; x.fillText(`派工 ${c.tasks}・未完成 ${c.open}・會議 ${c.meetings}（已決 ${c.decided}）・證據 ${c.evidence}・作品 ${c.creations}`, 1000, 660);
    if (C && S.co) {   // 右半邊：AI 員工公司（真的在做事的 AI 與 Quan）
      const m = C.monitor(S.co, utc()), PX = 980; x.fillStyle = '#141a22'; x.fillRect(PX - 20, 130, 620, 500);
      x.fillStyle = '#7cc4ff'; font(x, 28, 800); x.fillText('AI 員工公司', PX, 172); x.fillStyle = HC[m.health]; font(x, 22, 800); x.fillText(`● ${m.health}`, PX + 190, 170);
      m.people.forEach((p, i) => { const y = 214 + i * 52; x.fillStyle = p.status === '暫停' ? '#ff5a4a' : p.status === '可能卡住' ? '#f2c21a' : p.status === '工作中' ? '#3ad67a' : '#9aa5b4'; x.fillRect(PX, y - 18, 10, 30);
        x.fillStyle = '#f2ead8'; font(x, 22, 800); x.fillText(p.name, PX + 22, y + 4); x.fillStyle = '#9fb4cc'; font(x, 18, 600); x.fillText(clip(x, `${p.status}${p.ticket ? '｜' + p.ticket : ''}`, 220), PX + 170, y + 4);
        if (p.cap) { x.fillStyle = '#2a323c'; x.fillRect(PX + 400, y - 8, 170, 14); x.fillStyle = p.pct >= 100 ? '#ff5a4a' : p.pct >= 80 ? '#f2c21a' : '#3ad67a'; x.fillRect(PX + 400, y - 8, 170 * Math.min(1, p.pct / 100), 14); } });
      x.fillStyle = '#e8c36a'; font(x, 20, 800); x.fillText(`完成三關：${m.steps.join(' → ')}`, PX, 488);
      m.goals.forEach((g, i) => { x.fillStyle = '#c9d1db'; font(x, 17, 600); x.fillText(clip(x, `${g.id} ${g.name}`, 430), PX, 522 + i * 22); x.fillText(`${g.done}/${g.total}`, PX + 470, 522 + i * 22); });
    }
    x.fillStyle = '#5b6573'; font(x, 17, 600); x.fillText('方法參考 Ruflo 公開說明（任務控制台、階層分工、共識關卡、前後檢查）與 Paperclip 公開說明（目標、心跳、額度、審核）；只學方法，不抄程式', 40, H - 22); t.needsUpdate = true;
    const s2 = S.gov.sm, y2 = s2.userData.c.getContext('2d'); y2.fillStyle = '#0c1016'; y2.fillRect(0, 0, 512, 320); y2.fillStyle = HC[r.health]; font(y2, 40); y2.fillText(`健康 ${r.health}`, 24, 70); y2.fillStyle = '#c9d1db'; font(y2, 24, 700);
    r.gates.forEach((gt, i) => y2.fillText(`${gt.ok ? '✓' : '✗'} ${gt.name}`, 24, 120 + i * 44)); s2.needsUpdate = true;
  }

  /* ---------- 5F AI 創作互動台 ---------- */
  function buildArt(v, g) {
    const root = rootAt(v, g, 'ops-create'), wood = std({ color: 0x9a7650, roughness: 0.65 }), table = std({ color: 0xe6dfd2, roughness: 0.6 });
    // 畫架：A 字形木架＋畫布（畫布是可更新的貼圖），旁邊小桌放調色盤
    [-0.42, 0.42].forEach(xx => { const leg = box(root, 0.05, 1.9, 0.05, wood, xx, 0.95, 0.1); leg.rotation.x = 0.08; });
    const back = box(root, 0.05, 1.7, 0.05, wood, 0, 0.85, 0.42); back.rotation.x = -0.25; box(root, 0.95, 0.04, 0.1, wood, 0, 0.72, 0.02);
    const tex = canvasTex(1024, 1024), cv = new T.Group(); cv.position.set(0, 1.26, 0.06); cv.rotation.x = 0.08; root.add(cv);
    box(cv, 0.92, 0.92, 0.03, std({ color: 0xf4efe4, roughness: 0.9 }), 0, 0, 0.02); screen(cv, tex, 0.88, 0.88, 0, 0, 0, PI, 0.55);
    box(root, 0.6, 0.04, 0.45, table, 0.85, 0.74, -0.05); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => box(root, 0.03, 0.72, 0.03, wood, 0.85 + a * 0.27, 0.36, -0.05 + b * 0.19));
    const pal = Object.values(Q.PALETTES)[0]; pal.forEach((c, i) => { const d = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 0.01, 12), std({ color: c, roughness: 0.4 })); d.position.set(0.7 + (i % 3) * 0.1, 0.77, -0.15 + Math.floor(i / 3) * 0.1); root.add(d); });
    S.art = { tex }; drawArt();
  }
  function renderArt(x, art, W, H) {
    if (!art) { x.fillStyle = '#f4efe4'; x.fillRect(0, 0, W, H); x.fillStyle = '#555'; font(x, W * 0.045, 700); x.fillText('站在畫架前按 E 開始創作', W * 0.08, H * 0.5); return; }
    const P = (v, s) => v * s;
    art.shapes.forEach(sh => {
      x.save(); x.fillStyle = sh.fill;
      if (sh.type === 'rect' || sh.type === 'panel') { const cx = P(sh.x + sh.w / 2, W), cy = P(sh.y + sh.h / 2, H); x.translate(cx, cy); x.rotate(sh.rot || 0); x.fillRect(-P(sh.w, W) / 2, -P(sh.h, H) / 2, P(sh.w, W), P(sh.h, H));
        if (sh.tape) { x.fillStyle = 'rgba(255,255,255,.55)'; x.fillRect(-P(0.05, W), -P(sh.h, H) / 2 - 8, P(0.1, W), 16); }
        if (sh.type === 'panel') { x.fillStyle = '#ffffffcc'; font(x, W * 0.028, 800); x.fillText(`${sh.n}｜${sh.cam}`, -P(sh.w, W) / 2 + 10, -P(sh.h, H) / 2 + W * 0.035); } }
      else if (sh.type === 'circle') { x.beginPath(); x.arc(P(sh.x + sh.w / 2, W), P(sh.y + sh.w / 2, H), Math.max(4, P(sh.w / 2, W)), 0, PI * 2); x.fill(); }
      else if (sh.type === 'arrow') { const ax = P(sh.x, W), ay = P(sh.y, H), L = W * 0.12, d = { 推近: [1, -1], 橫移: [1, 0], 仰角: [0, -1], 拉遠: [-1, 1] }[sh.dir] || [1, 0]; x.strokeStyle = sh.fill; x.lineWidth = W * 0.008; x.beginPath(); x.moveTo(ax, ay); x.lineTo(ax + d[0] * L, ay + d[1] * L * 0.6); x.stroke(); }
      else if (sh.type === 'text' || sh.type === 'title') { font(x, W * sh.size, 900); if (sh.stroke) { x.lineWidth = W * 0.012; x.strokeStyle = sh.stroke; x.strokeText(sh.text, P(sh.x, W), P(sh.y, H)); } x.fillText(sh.text, P(sh.x, W), P(sh.y, H)); }
      x.restore(); });
  }
  function drawArt() { if (!S.art) return; const t = S.art.tex, x = t.userData.c.getContext('2d'); renderArt(x, S.current, 1024, 1024); t.needsUpdate = true; }
  function drawAll() { drawSecretary(); drawGov(); drawArt(); }

  /* ---------- 開放世界：靠近提示、開面板 ---------- */
  const LABEL = { secretary: '秘書派工台：交代事情、提醒、交接', gov: '多角色治理監控室：角色狀態、關卡、告警', create: 'AI 創作互動台：自己做海報或分鏡', scan: '數據播報牆：播放、拖曳、看交叉點' };
  function near(fi, x, z) {
    for (const v of ZN.ops.venues) { if (v.batch > BATCH || fi !== FLI(v.floor)) continue; const d = Math.hypot(x - v.stand.x, z - v.stand.z); if (d < 1.3) return { id: v.id, dist: d, label: LABEL[v.id] }; }
    return null;
  }
  function walk(id) { const v = V(id), ow = OW(); if (v && ow) ow.goTo(FLI(v.floor), v.stand.x, v.stand.z, v.stand.h, () => open(id)); }
  // 派工單「走去處理」：依派到的場地自己走過去
  function goVenue(t) {
    const A = window.AI_SERVER, ow = OW(), O = window.__office; if (!ow) return;
    const pw = /儲能|電池/.test(t.text) ? 'storage' : /輸配|變壓|電網/.test(t.text) ? 'grid' : /燃料電池/.test(t.text) ? 'fuelcell' : 'gen';
    const room = (tag, id) => { const fi = FLI(tag), r = O && O.FLOORS[fi] && O.FLOORS[fi].rooms.find(q => q.id === id); if (r) ow.goTo(fi, r.cx, r.cz, null, () => ow.toast(`到了：${r.name}`, t.text)); };
    ({ quant: () => A && A.walkWork('quant'), meet: () => A && A.walkWork('meet'), hub: () => A && A.walkHub(), power: () => A && A.walkPower(pw), create: () => walk('create'), gov: () => walk('gov'), scan: () => walk('scan'),
      quality: () => room('4F', 'quality'), archive: () => room('3F', 'archive') }[t.go] || (() => walk('gov')))();
  }
  const CSS = `#owSheet.ops{width:min(620px,calc(100vw - 20px));max-height:min(66vh,640px);overflow:auto;overscroll-behavior:contain}
#owSheet.ops .row{display:flex;gap:8px;align-items:center;margin:6px 0;flex-wrap:wrap}#owSheet.ops .row label{flex:0 0 56px;font-size:12.5px;color:#d8c49a}
#owSheet.ops input[type=text],#owSheet.ops select{flex:1;min-height:38px;min-width:120px;font-size:15px;border-radius:8px;border:1px solid #4a5563;background:#18202a;color:#f2ead8;padding:4px 8px}
#owSheet.ops .tk{border:1px solid #3a4452;border-radius:10px;padding:6px 8px;margin:6px 0;font-size:13px}#owSheet.ops .tk button,#owSheet.ops .mini{min-height:36px;padding:4px 10px;margin:4px 4px 0 0;background:#2c3a4a;color:#dfe9f5;border-radius:8px;border:0}
#owSheet.ops h5{margin:10px 0 4px;font-size:12.5px;color:#e8cf95;letter-spacing:.1em}#owSheet.ops .note{font-size:12px;color:#d8c49a;margin-top:8px}#owSheet.ops canvas{width:min(300px,70vw);aspect-ratio:1;border-radius:8px;display:block;margin:6px 0}`;
  function css() { if (document.getElementById('opsCss')) return; const st = document.createElement('style'); st.id = 'opsCss'; st.textContent = CSS; document.head.appendChild(st); }
  const NAMES = ['秤島匠', '驗墨師', '對跡師', '巡脈人', '引覽客', '遠鏡客', '彩圖師', '引航令', '掌屜書記', '數漂人'];

  function openSecretary() {
    const ow = OW(), st = S.state, rem = Q.reminders(st, new Date().toISOString());
    const list = st.inbox.slice().reverse().map(t => `<div class="tk" data-id="${esc(t.id)}"><b>${esc(t.id)}</b> ${esc(t.text)}<br><small>→ ${esc(t.owner)}｜${esc(t.venue)}｜${esc(t.status)}${t.due ? `｜到期 ${esc(new Date(t.due).toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit' }))}` : ''}</small>
${(t.handoffs || []).map(h => `<br><small style="color:#9fd0ff">交接 ${esc(h.from)}→${esc(h.to)}：做到「${esc(h.done || '—')}」，下一步「${esc(h.next)}」，卡在「${esc(h.blocker)}」</small>`).join('')}
${t.status !== '完成' ? `<div><button type="button" data-act="go">走去處理</button><button type="button" data-act="hand">交接</button><button type="button" data-act="done">完成</button></div>` : ''}</div>`).join('') || '<p class="note">還沒有收件。</p>';
    const html = `<div class="row"><label for="opsIn">交代</label><input id="opsIn" type="text" maxlength="200" placeholder="例如：幫我查儲能電池的併網容量" aria-label="要交代秘書的事"></div>
<div class="row"><label for="opsDue">期限</label><select id="opsDue"><option value="10">10 分鐘</option><option value="60" selected>1 小時</option><option value="240">4 小時</option><option value="1440">明天</option></select><button type="button" class="mini" id="opsSend">交給秘書</button></div>
<h5>提醒 ${rem.length}</h5>${rem.map(r => `<div style="font-size:13px;color:${r.level === '逾期' ? '#ff9a8a' : '#ffd27a'}">${esc(r.id)} ${esc(r.level)}（${r.minsLeft} 分）${esc(r.owner)}：${esc(r.text)}</div>`).join('') || '<div class="note">沒有快到期的事。</div>'}
<h5>收件與派工 ${st.inbox.length}</h5><div id="opsList">${list}</div>
<p class="note">${esc((Q.SOURCES.find(s => s.id === 'claude-secretary') || {}).note || '')}${S.readBack === false ? '｜存檔讀回不一致' : ''}</p>`;
    const el = ow.sheet('1F 秘書派工台・掌屜書記', [{ label: '去治理監控室', sub: '6F 共享工作區', fn: () => walk('gov') }], html, 'ops');
    el.querySelector('#opsSend').onclick = () => { const v = el.querySelector('#opsIn').value; const r = Q.intake(S.state, v, { now: new Date().toISOString(), dueMin: +el.querySelector('#opsDue').value }); if (!r.task) { ow.toast('先寫要交代的事', ''); return; } S.state = r.state; save(); ow.toast(`已派給 ${r.task.owner}`, r.task.venue); openSecretary(); };
    el.querySelectorAll('.tk[data-id]').forEach(div => div.querySelectorAll('[data-act]').forEach(b => (b.onclick = () => {
      const id = div.dataset.id, t = S.state.inbox.find(q => q.id === id); if (!t) return;
      if (b.dataset.act === 'go') { ow.closeSheet(); goVenue(t); }
      else if (b.dataset.act === 'done') { S.state = Q.complete(S.state, id, { now: new Date().toISOString() }).state; save(); openSecretary(); }
      else { div.insertAdjacentHTML('beforeend', `<div class="row"><label>交給</label><select class="hTo">${NAMES.filter(n => n !== t.owner).map(n => `<option>${n}</option>`).join('')}</select></div>
<div class="row"><label>做到</label><input type="text" class="hDone" placeholder="做到哪"></div><div class="row"><label>下一步</label><input type="text" class="hNext" placeholder="必填"></div><div class="row"><label>卡在</label><input type="text" class="hBlk" placeholder="沒有就留空"></div><button type="button" class="mini hOk">確定交接</button>`);
        b.disabled = true; div.querySelector('.hOk').onclick = () => { const r = Q.handoff(S.state, id, div.querySelector('.hTo').value, { now: new Date().toISOString(), done: div.querySelector('.hDone').value, next: div.querySelector('.hNext').value, blocker: div.querySelector('.hBlk').value });
          if (!r.ok) { ow.toast('不能交接', r.why); return; } S.state = r.state; save(); ow.toast('已交接', '脈絡留在單子上'); openSecretary(); }; }
    })));
  }
  function openGov() {
    const ow = OW(), r = report(), ai = window.AI_SERVER && window.AI_SERVER.S ? window.AI_SERVER.S.state : { meetings: [] };
    const meets = (ai.meetings || []).filter(m => m && m.stages);
    const html = `<p style="margin:0;font-size:13px">健康：<b style="color:${{ 綠: '#3ad67a', 黃: '#f2c21a', 紅: '#ff7a6a' }[r.health]}">${r.health}</b>｜${esc(r.topology)}</p>
<h5>角色與狀態</h5>${r.roles.map(q => `<div style="font-size:13px">${esc(q.tier)}・<b>${esc(q.name)}</b>（${esc(q.post)}，${esc(q.seat)}）：${esc(q.status)}・手上 ${q.load} 件</div>`).join('')}
<h5>治理關卡</h5>${r.gates.map(g => `<div style="font-size:13px">${g.ok ? '✓' : '✗'} ${esc(g.name)}</div>`).join('')}
<h5>告警 ${r.alerts.length}</h5>${r.alerts.map(a => `<div style="font-size:13px;color:${a.level === '紅' ? '#ff9a8a' : '#ffd27a'}">${esc(a.level)}｜${esc(a.text)}</div>`).join('') || '<div class="note">沒有告警。</div>'}
<h5>會議紀錄鏈</h5>${meets.map(m => { const c = Q.verifyChain(m); return `<div style="font-size:13px">${esc(m.id)}・${esc(m.title)}・${esc(m.status)}・${c.ok ? `鏈完整 ${c.length} 步` : `第 ${c.broken + 1} 步對不上`}</div>`; }).join('') || '<div class="note">還沒有四方會議。</div>'}
${companyHtml()}
<h5>規則</h5>${r.rules.map(x => `<div style="font-size:12.5px">・${esc(x)}</div>`).join('')}
<h5>來源狀態</h5>${Q.SOURCES.concat(C ? C.SOURCES : []).map(s => `<div style="font-size:12.5px"><b>${esc(s.status)}</b>｜${esc(s.name)}：${esc(s.note)}</div>`).join('')}
<h5>治理檢查紀錄 ${S.state.gov.length}</h5>${S.state.gov.slice(-4).reverse().map(g => `<div style="font-size:12.5px">${esc(g.at.slice(0, 16).replace('T', ' '))}｜${esc(g.health)}｜告警 ${g.alerts}｜${esc(g.gates)}</div>`).join('')}`;
    const el = ow.sheet('6F 多角色治理監控室', [
      { label: '跑治理檢查', sub: '存一筆檢查紀錄', fn: () => { S.state = Q.addGov(S.state, report()); save(); ow.toast(`治理檢查：${report().health}`, `告警 ${report().alerts.length}`); openGov(); } },
      { label: '去開四方會議', sub: '2F 會議室', fn: () => window.AI_SERVER && window.AI_SERVER.walkWork('meet') },
      { label: '去秘書台', sub: '1F 接待大廳', fn: () => walk('secretary') },
    ], html, 'ops');
    if (el && C) bindCompany(el);
  }
  /* AI 員工公司：以誰的身分操作 → 規則在 company-core 判斷，不合規就說原因 */
  function companyHtml() {
    if (!C || !S.co) return ''; const m = C.monitor(S.co, utc()), HC = { 綠: '#3ad67a', 黃: '#f2c21a', 紅: '#ff7a6a' };
    const who = S.coAs || 'claude', opt = C.STAFF.map(p => `<option value="${p.id}"${p.id === who ? ' selected' : ''}>${esc(p.name)}（${esc(p.post)}）</option>`).join('');
    const tk = S.co.tickets.map(t => { const g = C.gateOf(t).map(x => `${x.ok ? '✓' : '○'}${x.step}`).join(' '), goal = C.goalOf(S.co, t);
      return `<div class="tk" data-co="${t.id}"><b>${esc(t.id)}</b> ${esc(t.title)}<div class="note" style="margin:2px 0">${esc(goal)}｜${esc(t.status)}${t.lock ? '｜' + esc(C.STAFF.find(p => p.id === t.lock).name) + ' 在做' : ''}｜${g}${t.blockers.length ? '｜前置 ' + esc(t.blockers.join('、')) : ''}</div>
<button data-a="take">領單</button><button data-a="beat">回報進度</button><button data-a="submit">送審（測試＋證據）</button><button data-a="ok">互審通過</button><button data-a="no">退件</button><button data-a="qc">品管核准</button></div>`; }).join('');
    return `<h5>AI 員工公司 <span style="color:${HC[m.health]}">● ${m.health}</span>（${m.counts.done}/${m.counts.tickets} 完成，${m.counts.review} 等審）</h5>
${m.people.map(p => `<div style="font-size:13px"><b>${esc(p.name)}</b>（${esc(p.post)}）：${esc(p.status)}${p.ticket ? '・' + esc(p.ticket) : ''}${p.cap ? `・今日額度 ${p.used}/${p.cap}（${p.pct}%）` : ''}${p.lastBeat ? '・最後回報 ' + esc(new Date(Date.parse(p.lastBeat) + 8 * 3600e3).toISOString().slice(5, 16).replace('T', ' ')) : ''}</div>`).join('')}
${m.alerts.map(a => `<div style="font-size:12.5px;color:${a.level === '紅' ? '#ff9a8a' : '#ffd27a'}">${esc(a.level)}｜${esc(a.text)}</div>`).join('')}
<div class="row"><label>身分</label><select id="coAs">${opt}</select><button class="mini" id="coSpend">用 10 額度點</button></div>
<div class="row"><label>送審</label><input type="text" id="coPass" inputmode="numeric" placeholder="測試通過幾項" style="max-width:120px"><input type="text" id="coEv" placeholder="證據或退件原因（測試輸出、截圖、PR 連結）"></div>
<div class="row"><label>新單</label><input type="text" id="coTitle" placeholder="要做的事"><select id="coGoal">${C.GOALS.map(g => `<option value="${g.id}">${g.id} ${esc(g.name)}</option>`).join('')}</select><button class="mini" id="coOpen">開單</button></div>
${tk}<div class="note">每張單都要接公司目標；一張單一次一人；完成要過 ${esc(C.STEPS.join(' → '))}（互審不能自己審，品管只有真人）；額度八成黃燈、用滿自動暫停，只有真人能解除。存檔${S.coBack === false ? '讀回失敗' : '已讀回核對'}。</div>`;
  }
  function bindCompany(el) {
    const ow = OW(), now = utc(), as = () => (el.querySelector('#coAs') || {}).value || 'claude', done = r => { if (!r.ok) { ow.toast('不行', r.why); return; } saveCo(r.state); openGov(); };
    const sel = el.querySelector('#coAs'); if (sel) sel.onchange = () => { S.coAs = sel.value; };
    const sp = el.querySelector('#coSpend'); if (sp) sp.onclick = () => { S.coAs = as(); const r = C.charge(S.co, as(), 10, { now }); if (r.ok) ow.toast(`額度 ${r.used}/${r.cap}`, r.level === '紅' ? '用滿，已暫停並放單' : r.level === '黃' ? '超過八成' : ''); done(r); };
    const op = el.querySelector('#coOpen'); if (op) op.onclick = () => { S.coAs = as(); done(C.openTicket(S.co, { title: el.querySelector('#coTitle').value, goal: el.querySelector('#coGoal').value }, { now, by: as() })); };
    el.querySelectorAll('[data-co] button').forEach(b => b.onclick = () => {
      const id = b.closest('[data-co]').dataset.co, w = as(); S.coAs = w;
      if (b.dataset.a === 'take') done(C.checkout(S.co, id, w, { now }));
      else if (b.dataset.a === 'beat') done(C.beat(S.co, w, { now, ticket: id, note: '回報進度' }));
      else if (b.dataset.a === 'submit') { const pass = Math.max(0, parseInt(el.querySelector('#coPass').value, 10) || 0), ev = el.querySelector('#coEv').value.trim(); done(C.submit(S.co, id, w, { now, pass, evidence: ev ? [ev] : [] })); }
      else if (b.dataset.a === 'ok') done(C.review(S.co, id, w, { now, ok: true, note: '' }));
      else if (b.dataset.a === 'no') done(C.review(S.co, id, w, { now, ok: false, note: el.querySelector('#coEv').value.trim() }));
      else if (b.dataset.a === 'qc') done(C.approve(S.co, id, w, { now, ok: true }));
    });
  }
  function openCreate() {
    const ow = OW(), cur = S.current || {};
    const opt = (obj, sel) => Object.keys(obj).map(k => `<option${k === sel ? ' selected' : ''}>${esc(k)}</option>`).join('');
    const html = `<div class="row"><label for="artT">標題</label><input id="artT" type="text" maxlength="24" value="${esc(cur.title || '')}" placeholder="例如：電從哪裡來"></div>
<div class="row"><label for="artL">版型</label><select id="artL">${opt(Q.LAYOUTS, cur.layout || '拼貼海報')}</select><label for="artP">配色</label><select id="artP">${opt(Q.PALETTES, cur.palette || '晨港')}</select></div>
<div class="row"><label for="artM">小圖案</label><input id="artM" type="text" maxlength="20" value="${esc((cur.motifs || []).join(' '))}" placeholder="用空白分開，例如 ⚡ GPU 電池"></div>
<canvas id="artC" width="600" height="600" aria-label="作品預覽"></canvas>
<h5>我的作品 ${S.state.creations.length}</h5>${S.state.creations.slice().reverse().map(c => `<button type="button" class="mini" data-sig="${esc(c.sig)}">${esc(c.title)}・${esc(c.layout)}</button>`).join('') || '<div class="note">還沒存過作品。</div>'}
<p class="note">${esc((Q.SOURCES.find(s => s.id === 'creative-ig') || {}).note || '')}</p>`;
    const el = ow.sheet('5F AI 創作互動台', [
      { label: '生成', sub: '畫到畫架上', fn: () => gen(0) }, { label: '換一張', sub: '同設定換構圖', fn: () => gen(1) },
      { label: '存作品', sub: '存檔讀回', fn: () => { if (!S.current) gen(0); if (!S.current) return; const n = S.state.creations.length; S.state = Q.saveCreation(S.state, S.current, { now: new Date().toISOString() }); save(); ow.toast(S.state.creations.length > n ? '作品已存' : '這張已經存過', S.current.title); openCreate(); } },
    ], html, 'ops');
    const cv = el.querySelector('#artC'); renderArt(cv.getContext('2d'), S.current, 600, 600);
    function gen(bump) { const title = el.querySelector('#artT').value; const seed = (S.current && bump ? S.current.seed + 1 : (S.current && S.current.title === title.trim() ? S.current.seed : 1));
      const a = Q.compose({ title, palette: el.querySelector('#artP').value, layout: el.querySelector('#artL').value, seed, motifs: el.querySelector('#artM').value.split(/\s+/).filter(Boolean) });
      if (!a) { ow.toast('先寫標題', ''); return; } a.motifs = el.querySelector('#artM').value.split(/\s+/).filter(Boolean); S.current = a; renderArt(cv.getContext('2d'), a, 600, 600); drawArt(); }
    el.querySelectorAll('[data-sig]').forEach(b => (b.onclick = () => { const c = S.state.creations.find(q => q.sig === b.dataset.sig); if (!c) return; S.current = Q.compose({ title: c.title, palette: c.palette, layout: c.layout, seed: c.seed }); renderArt(cv.getContext('2d'), S.current, 600, 600); drawArt(); }));
  }
  function open(id) { const ow = OW(); if (!ow) return; css(); if (id === 'secretary') openSecretary(); else if (id === 'gov') openGov(); else if (id === 'create') openCreate(); else if (id === 'scan' && window.NEWSWALL) window.NEWSWALL.open(); }
  window.STUDIO_OPS = { near, open, walk, S, BATCH, report, renderArt };

  /* ---------- 掛進大樓 ---------- */
  load(); loadCo();
  let acc = 0;
  R.zone({
    id: 'studio-ops',
    room(r, g, fl, fi, h) {
      T = (h && h.T) || window.THREE;
      ZN.ops.venues.forEach(v => { if (v.batch > BATCH || fl.tag !== v.floor || r.id !== v.room) return; ({ secretary: buildSecretary, gov: buildGov, create: buildArt, scan: (v2, g2) => window.NEWSWALL && window.NEWSWALL.build(v2, g2, T) })[v.id](v, g); });
    },
    tick(t, dt) { if (window.NEWSWALL) window.NEWSWALL.tick(); acc += dt || 0.016; if (acc < 5) return; acc = 0; drawSecretary(); drawGov(); },   // 提醒與告警每 5 秒刷新
  });
})();
