/* 每日寫實升級：掌杓人的進貨、驗收、盤點（照真實餐廳流程）
 *
 * 流程依據（2026-11-19 查的）：
 *  - 衛福部／食藥署餐飲業者驗收原則：冷藏 7°C 以下、冷凍 −18°C 以下且送到時仍凍結（箱底有冰晶、血水＝退過冰，拒收）。
 *  - 驗收單對著採購單逐項點：品名、數量（秤重的再秤一次）、單價、溫度（探針）、外觀與異物、效期；短少與退貨寫在送貨單上，
 *    司機簽名、請供應商補送。驗收後生鮮 10–20 分鐘內入庫，貼進貨日標籤，先進先出（舊貨往前、新貨放後面），離地離牆。
 *  - 每天開伙前先盤點，冷藏冷凍溫度一天記兩次；生鮮照當天菜單和用餐人數叫貨，乾貨用安全庫存量（低於下限才補）。
 *
 * 一天的樣子（台灣時間）：
 *  07:00 掌杓人到冷藏庫、乾貨庫盤點 → 07:03 寫今日菜單（看當季、看庫存、避開昨天吃過的）→ 07:06 開採購單、打電話叫貨
 *  07:12 冷鏈貨車從 B1 坡道開進卸貨區、拉起後門 → 掌杓人在群組喊人；每個人自己決定要不要來幫（看手上忙不忙、熱不熱心）
 *  逐項驗收（對單、量溫、秤重、看外觀；有問題就退或記短少）→ 簽收、貨車開走 → 一箱箱搬上平板車
 *  推車進電梯上 9F → 冷藏庫門口再點一次數 → 入庫（冷藏的進冷藏庫，乾貨上層架、新貨放後排）→ 寫驗收記錄 → 推車推回 B1 歸位
 *  13:40 有短少就等供應商補送；14:30 乾貨低於安全量才叫的米糧行貨車
 */
(function () {
  'use strict';
  if (!window.OFFICE_REALISM) return;
  let T = null, C = null, KM = null, B1 = -1, F9 = -1, PKR = null, inited = false;
  const QS = new URLSearchParams(location.search), PACE = QS.has('kfast') ? 0.25 : 1;
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967295; };
  const tpMs = () => { const O = window.__office; return (O && O.WCLK ? O.WCLK.ms : Date.now()) + 8 * 3600e3; };
  const dayKey = () => new Date(tpMs()).toISOString().slice(0, 10);
  const hourNow = () => { const z = new Date(tpMs()); return z.getUTCHours() + z.getUTCMinutes() / 60 + z.getUTCSeconds() / 3600; };
  const md = k => `${+k.slice(5, 7)}/${+k.slice(8, 10)}`;
  const pick = (a, r = Math.random()) => a[Math.floor(r * a.length) % a.length];
  const later = (sec, fn) => C.after(sec * PACE, () => { try { fn(); } catch (e) { console.warn('進貨流程', e); } });

  /* ---------- 品項：供應商、包裝、驗收標準 ---------- */
  const SUP = { fresh: '鮮途冷鏈', dry: '禾田米糧' };
  const CAT = {
    高麗菜: { pack: 12000, unit: '籃', note: '6 顆', qc: ['葉片翠綠、結球紮實、外葉沒有黃爛', '外葉腐爛出水'] },
    番茄: { pack: 10000, unit: '箱', qc: ['果皮光亮、蒂頭青綠、沒有裂果', '有好幾顆壓傷出汁'] },
    白蘿蔔: { pack: 10000, unit: '籃', keep: 1, qc: ['表皮光滑、拿起來沉、不空心', '表皮裂開'] },
    南瓜: { pack: 8000, unit: '籃', keep: 1, qc: ['蒂頭乾、敲起來聲音實', '表皮有軟爛斑'] },
    苦瓜: { pack: 6000, unit: '籃', qc: ['瘤粒飽滿、白亮不發黃', '尾端發黃變軟'] },
    絲瓜: { pack: 6000, unit: '籃', qc: ['外皮青綠、有重量、按下去不軟', '頭尾變軟'] },
    洋蔥: { pack: 10000, unit: '籃', keep: 1, qc: ['外皮乾燥、沒有發芽', '有幾顆發芽'] },
    蒜: { pack: 3000, unit: '籃', keep: 1, qc: ['蒜球結實、沒有發芽發霉', '有發霉'] },
    薑: { pack: 3000, unit: '籃', keep: 1, qc: ['表皮完整、沒有發霉', '有發霉'] },
    老薑: { pack: 3000, unit: '籃', keep: 1, qc: ['外皮乾、辛香味足', '有發霉'] },
    青蔥: { pack: 2000, unit: '籃', note: '4 把', qc: ['蔥白潔白、蔥綠挺直不黃', '尾端黃掉'] },
    空心菜: { pack: 3000, unit: '籃', note: '10 把', qc: ['莖脆、葉片沒有黃斑', '葉片發黃'] },
    菠菜: { pack: 3000, unit: '籃', note: '10 把', qc: ['葉片厚實、根部紅潤', '葉子爛掉出水'] },
    雞蛋: { pack: 3600, unit: '箱', note: '60 粒', cold: 1, qc: ['蛋殼乾淨、沒有破裂', '破了 2 顆'] },
    鹹蛋: { pack: 2100, unit: '箱', note: '30 粒', cold: 1, keep: 1, qc: ['外殼完整', '有裂殼'] },
    嫩豆腐: { pack: 3600, unit: '籃', note: '12 盒', cold: 1, qc: ['包裝完整、盒子沒有脹氣、效期內', '有一盒脹氣'] },
    去骨雞腿: { pack: 2000, unit: '包', per: 3, cold: 1, weigh: 1, qc: ['肉色粉嫩、沒有異味、真空沒漏氣', '一包真空漏氣'] },
    排骨: { pack: 2000, unit: '包', per: 3, cold: 1, weigh: 1, qc: ['肉色鮮紅、脂肪潔白、沒有異味', '有一包顏色發暗'] },
    蛤蜊: { pack: 3000, unit: '袋', cold: 1, weigh: 1, qc: ['殼緊閉、敲了會閉合、沒有臭味', '有幾顆開口不閉（死掉了）'] },
    白米: { pack: 25000, unit: '袋', dry: 1, par: 75000 }, 油: { pack: 16500, unit: '桶', dry: 1, par: 33000 }, 米酒: { pack: 7200, unit: '箱', dry: 1, par: 7200 },
    黑麻油: { pack: 12000, unit: '箱', dry: 1, par: 12000 }, 番茄醬: { pack: 13200, unit: '箱', dry: 1, par: 13200 }, 味噌: { pack: 6000, unit: '箱', dry: 1, par: 6000 },
    糖: { pack: 3000, unit: '袋', dry: 1, par: 6000 }, 鹽: { pack: 4000, unit: '箱', dry: 1, par: 4000 }, 柴魚片: { pack: 500, unit: '袋', dry: 1, par: 1000 }, 麵線: { pack: 2400, unit: '箱', dry: 1, par: 2400 },
  };
  const RACKED = ['洋蔥', '蒜', '薑', '老薑', '南瓜'];   // 常溫陰涼放層架的根莖類；其他生鮮都進冷藏庫
  Object.keys(CAT).forEach(k => { CAT[k].walkin = !CAT[k].dry && !RACKED.includes(k); CAT[k].qc = CAT[k].qc || ['包裝完整、效期內、外箱沒有破', '外箱壓破']; });
  const kg = g => g >= 1000 ? (g / 1000).toFixed(g % 1000 ? 1 : 0) + ' 公斤' : Math.round(g) + ' 公克';

  /* ---------- 掌杓人今天怎麼想：人數、菜單、庫存、採購單 ---------- */
  function heads(key) { return Math.round(C.dolls.length * (0.86 + hash(key + '人數') * 0.12)) + (hash(key + '訪客') < 0.3 ? 3 : 0); }
  function season(name, m) { const s = window.KITCHEN_DATA && KITCHEN_DATA.seasonal && KITCHEN_DATA.seasonal[name]; return s && s.months && s.months.includes(m) ? 1 : 0; }
  function leftover(key, name) { const c = CAT[name]; if (!c || c.dry || !c.keep) return 0; return Math.round(c.pack * hash(key + name + '剩') * 0.5 / 100) * 100; }
  function dryStock(key, name) { const c = CAT[name]; return Math.round(c.par * (0.2 + hash(key + name + '庫存') * 0.95) / 100) * 100; }
  function menuFor(key, depth = 0) {
    const R = (KITCHEN_DATA && KITCHEN_DATA.recipes) || [], m = +key.slice(5, 7);
    const prev = depth < 1 ? menuFor(new Date(Date.parse(key) - 864e5).toISOString().slice(0, 10), depth + 1) : null;
    const pickKind = kind => R.filter(r => r.kind === kind).map(r => {
      const sea = r.ingredients.reduce((a, i) => a + season(i.name, m), 0), left = r.ingredients.reduce((a, i) => a + (i.grams >= 100 && leftover(key, i.name) > 0 ? 1 : 0), 0);   // 主要食材有剩才算
      const rep = prev && prev.ids.includes(r.id) ? 2 : 0;   // 昨天吃過的不要連著吃
      return { r, s: sea * 0.8 + left * 0.45 + hash(key + r.id + '想吃') * 0.9 - rep, why: [sea ? '當季' : '', left ? '用掉庫存' : ''].filter(Boolean) };
    }).sort((a, b) => b.s - a.s)[0];
    const parts = ['main', 'side', 'soup'].map(pickKind).filter(Boolean);
    return { ids: parts.map(p => p.r.id), parts };
  }
  function planDay(key) {
    const n = heads(key), menu = menuFor(key), need = {};
    menu.parts.forEach(({ r }) => r.ingredients.forEach(i => { if (i.name === '水') return; const nm = i.name === '白飯' ? '白米' : i.name, g = (i.name === '白飯' ? i.grams / 2.2 : i.grams) / r.servings * n; need[nm] = (need[nm] || 0) + g; }));
    if (!menu.parts.some(p => p.r.ingredients.some(i => i.name === '白飯'))) need.白米 = (need.白米 || 0) + 200 / 2.2 * n;   // 員工餐一定有白飯
    const lines = [], count = [];
    Object.keys(CAT).forEach(nm => { const c = CAT[nm], want = (need[nm] || 0) * 1.05;   // 多 5% 當損耗
      if (c.dry) { const st = dryStock(key, nm); count.push({ nm, st, par: c.par }); if (st - want < c.par * 0.45) { const packs = Math.max(1, Math.ceil((c.par - st + want) / c.pack)); lines.push({ nm, packs, need: want, stock: st, dry: 1 }); } return; }
      const st = leftover(key, nm); if (st) count.push({ nm, st });
      if (want > st) lines.push({ nm, packs: Math.ceil((want - st) / c.pack), need: want, stock: st });
    });
    // 驗收會遇到的問題（每天不一樣）：溫度、外觀、短少
    const fresh = lines.filter(l => !l.dry);
    fresh.forEach(l => { const c = CAT[l.nm]; l.temp = c.cold ? +(1.8 + hash(key + l.nm + '溫') * 4.4).toFixed(1) : null; l.got = l.packs; l.ok = true; });
    const h1 = hash(key + '出包'), bad = fresh.length ? fresh[Math.floor(hash(key + '哪項') * fresh.length)] : null;
    if (bad && h1 < 0.6) {
      const c = CAT[bad.nm], kind = h1 < 0.18 && c.cold ? 'temp' : h1 < 0.38 && bad.packs > 1 ? 'short' : 'qc';
      if (kind === 'temp') { bad.temp = +(7.6 + hash(key + '高溫') * 2).toFixed(1); bad.ok = false; bad.issue = `探針 ${bad.temp}°C，超過 7°C，整批退回`; bad.got = 0; }
      else if (kind === 'short') { bad.got = bad.packs - 1; bad.issue = `訂 ${bad.packs} ${c.unit}只送來 ${bad.got} ${c.unit}，短少 1 ${c.unit}`; }
      else { bad.issue = c.qc[1] + '，那一' + c.unit + '退回換貨'; bad.got = bad.packs - 1; bad.ok = bad.got > 0; if (!bad.got) bad.issue = c.qc[1] + '，整批退回'; }
    }
    return { key, n, menu, lines, fresh, dry: lines.filter(l => l.dry), count, need };
  }

  /* ---------- 9F 的看板：今日菜單、進貨驗收記錄 ---------- */
  let menuBoard = null, logBoard = null;
  function boardTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
  function drawMenu(P) {
    if (!menuBoard) return;
    const t = boardTex(512, 768, (x, w, h) => {
      x.fillStyle = '#23302a'; x.fillRect(0, 0, w, h); const r = KM.rng('chalk'); for (let i = 0; i < 3000; i++) { x.fillStyle = `rgba(255,255,255,${r() * 0.04})`; x.fillRect(r() * w, r() * h, 2, 2); }
      x.strokeStyle = '#8a6a44'; x.lineWidth = 18; x.strokeRect(9, 9, w - 18, h - 18);
      x.textAlign = 'center'; x.fillStyle = '#f6f1e2'; x.font = '900 52px "Noto Sans TC",sans-serif'; x.fillText('今日午餐', w / 2, 92);
      x.font = '600 26px "Noto Sans TC",sans-serif'; x.fillStyle = '#e8d9a8'; x.fillText(`${md(P.key)}　約 ${P.n} 人份`, w / 2, 136);
      const lab = { main: '主菜', side: '配菜', soup: '湯' }, col = { main: '#f2b8a0', side: '#b8e0a0', soup: '#a8d4f0' };
      P.menu.parts.forEach((p, i) => { const y = 220 + i * 130; x.fillStyle = col[p.r.kind]; x.font = '700 28px "Noto Sans TC",sans-serif'; x.fillText(lab[p.r.kind], w / 2, y - 34); x.fillStyle = '#ffffff'; x.font = '900 46px "Noto Sans TC",sans-serif'; x.fillText(p.r.name, w / 2, y + 16);
        if (p.why.length) { x.fillStyle = '#e8d9a8'; x.font = '500 22px "Noto Sans TC",sans-serif'; x.fillText('（' + p.why.join('・') + '）', w / 2, y + 48); } });
      x.fillStyle = '#ffffff'; x.font = '700 30px "Noto Sans TC",sans-serif'; x.fillText('＋ 白飯（可續）', w / 2, 610);
      x.fillStyle = '#e8d9a8'; x.font = '500 22px "Noto Sans TC",sans-serif'; x.fillText('食材今早進貨驗收、當天現煮', w / 2, 670); x.fillText('— 掌杓人', w / 2, 708);
    });
    menuBoard.material.map && menuBoard.material.map.dispose(); menuBoard.material.map = t; menuBoard.material.needsUpdate = true;
  }
  function drawLog(P, rec) {
    if (!logBoard) return;
    const t = boardTex(1024, 640, (x, w, h) => {
      x.fillStyle = '#f7f7f2'; x.fillRect(0, 0, w, h); x.strokeStyle = '#9aa0a6'; x.lineWidth = 10; x.strokeRect(5, 5, w - 10, h - 10);
      x.fillStyle = '#1d2a3a'; x.font = '900 40px "Noto Sans TC",sans-serif'; x.textAlign = 'left'; x.fillText('進貨驗收記錄', 28, 56);
      x.font = '600 22px "Noto Sans TC",sans-serif'; x.fillStyle = '#556'; x.fillText(`${P.key}　冷藏≤7°C　冷凍≤−18°C　先進先出`, 330, 54);
      const cols = [28, 210, 330, 450, 1000], hd = ['品名', '訂／收', '溫度', '外觀・結果'];
      x.fillStyle = '#2b3a4a'; x.font = '700 22px "Noto Sans TC",sans-serif'; hd.forEach((s, i) => x.fillText(s, cols[i], 98)); x.fillRect(24, 106, w - 48, 2);
      const rows = rec && rec.length ? rec : [{ nm: '（今天還沒到貨）', s: '' }];
      rows.slice(0, 15).forEach((l, i) => { const y = 136 + i * 28; x.fillStyle = l.bad ? '#c0302a' : '#222'; x.font = '600 21px "Noto Sans TC",sans-serif';
        x.fillText(l.nm, cols[0], y); x.fillText(l.q || '', cols[1], y); x.fillText(l.t || '—', cols[2], y); x.fillText((l.s || '').slice(0, 26), cols[3], y);
        x.strokeStyle = 'rgba(0,0,0,.08)'; x.lineWidth = 1; x.beginPath(); x.moveTo(24, y + 8); x.lineTo(w - 24, y + 8); x.stroke(); });
      const H = K.hyg, chk = ['車廂' + (H && H.truckT != null ? ` ${H.truckT}°C` : '') + '・乾淨無蟲', '全程離地', '生熟分車', '探針每次消毒', '外箱不入庫', H && H.coldMin ? `離冷 ${H.coldMin} 分` : '洗手髮帽手套'];
      x.fillStyle = '#1d6a3a'; x.font = '700 19px "Noto Sans TC",sans-serif'; x.fillText((rec && rec.length ? '☑ ' : '☐ ') + chk.join('　☑ '), 28, h - 54);
      x.fillStyle = '#556'; x.font = '600 20px "Noto Sans TC",sans-serif'; x.fillText(rec && rec.sign ? rec.sign : '驗收人：掌杓人', 28, h - 22);
    });
    logBoard.material.map && logBoard.material.map.dispose(); logBoard.material.map = t; logBoard.material.needsUpdate = true;
  }
  function boards() {
    const fg = C.floorGroups[F9];
    const a = new T.Group(); a.position.set(3.0, 0, 1.45); a.rotation.y = Math.PI; fg.add(a);   // 員工餐廳門口、走廊上的立式黑板（面向走廊）
    const leg = KM.std({ color: 0x8a6a44, roughness: 0.6 });
    [-1, 1].forEach(s => { const l = new T.Mesh(new T.BoxGeometry(0.05, 1.5, 0.05), leg); l.position.set(s * 0.36, 0.75, 0.1); l.rotation.x = -0.12; a.add(l); const l2 = l.clone(); l2.position.z = -0.1; l2.rotation.x = 0.12; a.add(l2); });
    menuBoard = new T.Mesh(new T.PlaneGeometry(0.66, 0.99), KM.std({ color: 0xffffff, roughness: 0.9 })); menuBoard.position.set(0, 1.0, 0.13); menuBoard.rotation.x = -0.12; menuBoard.userData.keep = true; a.add(menuBoard);
    const b = new T.Group(); b.position.set(6.4, 0, -1.76); fg.add(b);   // 冷藏庫外牆（面向走廊）的白板
    const fr = new T.Mesh(new T.BoxGeometry(1.66, 1.06, 0.03), KM.std({ color: 0xb8bcc2, metalness: 0.6, roughness: 0.35 })); fr.position.set(0, 1.45, 0); b.add(fr);
    logBoard = new T.Mesh(new T.PlaneGeometry(1.6, 1.0), KM.std({ color: 0xffffff, roughness: 0.5 })); logBoard.position.set(0, 1.45, 0.017); logBoard.userData.keep = true; b.add(logBoard);
    const pen = new T.Mesh(new T.BoxGeometry(0.9, 0.03, 0.06), KM.std({ color: 0x9aa0a6, metalness: 0.6 })); pen.position.set(0, 0.9, 0.04); b.add(pen);
    [a, b].forEach(o => o.traverse(m => { m.userData.keep = true; m.castShadow = true; }));
  }

  /* ---------- 乾貨庫層架（看得到的庫存）＋平板推車 ---------- */
  let rack = null; const RACK = { slots: [], used: [] };
  function buildRack() {
    const fg = C.floorGroups[F9], f = C.findRoom('dry'); if (!f) return; const r = f.room;
    rack = new T.Group(); rack.position.set(r.cx + 0.6, 0, -7.3); fg.add(rack);
    const steel = KM.std({ color: 0xc9ccd0, metalness: 0.75, roughness: 0.32 }), L = 3.0, D = 0.62;
    [0.15, 0.62, 1.09, 1.56].forEach(y => { const s = new T.Mesh(new T.BoxGeometry(L, 0.03, D), steel); s.position.y = y; s.receiveShadow = true; rack.add(s);
      for (let i = 0; i < 4; i++) { const w = new T.Mesh(new T.BoxGeometry(L, 0.008, 0.01), steel); w.position.set(0, y + 0.02, -D / 2 + 0.08 + i * 0.15); rack.add(w); } });
    [-1, 1].forEach(a => [-1, 1].forEach(b => { const p = new T.Mesh(new T.CylinderGeometry(0.016, 0.016, 1.8, 8), steel); p.position.set(a * L / 2, 0.9, b * D / 2); rack.add(p); }));
    const tag = new T.Mesh(new T.PlaneGeometry(0.5, 0.12), KM.std({ map: boardTex(256, 64, (x, w, h) => { x.fillStyle = '#1d4f8a'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = '800 30px "Noto Sans TC",sans-serif'; x.textAlign = 'center'; x.fillText('離地 15 公分・先進先出', w / 2, 42); }) }));
    tag.position.set(0, 1.75, D / 2 + 0.01); rack.add(tag);
    // 層架格位：前排（舊貨）與後排（新貨）
    [0.165, 0.635, 1.105].forEach((y, li) => { for (let i = 0; i < 5; i++) ['back', 'front'].forEach(row => RACK.slots.push({ x: -L / 2 + 0.3 + i * 0.6, y: y + 0.02, z: row === 'back' ? -0.15 : 0.16, row, li })); });
    rack.traverse(o => { o.userData.keep = true; });
  }
  function stockRack(items, day, old) {   // 新貨放後排、昨天的往前推
    if (!rack) return;
    if (!old) RACK.used.forEach(u => { if (u.slot.row === 'back') { const fr = RACK.slots.find(s => s.row === 'front' && s.li === u.slot.li && Math.abs(s.x - u.slot.x) < 0.01); if (fr && !RACK.used.some(v => v.slot === fr)) { u.slot = fr; u.obj.position.set(fr.x, fr.y, fr.z); } } });
    items.forEach(o => { const slot = RACK.slots.find(s => s.row === (old ? 'front' : 'back') && !RACK.used.some(u => u.slot === s)) || RACK.slots.find(s => !RACK.used.some(u => u.slot === s)); if (!slot) { o.parent && o.parent.remove(o); return; }
      rack.attach(o); o.position.set(slot.x, slot.y, slot.z); o.rotation.set(0, (Math.random() - 0.5) * 0.06, 0); RACK.used.push({ slot, obj: o });
      const st = KM.stickerMesh(md(old ? old : day)); st.position.set(0, Math.min(0.2, (o.userData.dims ? o.userData.dims.H : 0.2) * 0.6), (o.userData.dims ? o.userData.dims.W : 0.36) / 2 + 0.005); o.add(st); });
  }
  const CARTS = [];
  function cart(i) {
    const g = new T.Group(), deck = KM.std({ color: 0x3a6fb0, roughness: 0.5 }), steel = KM.std({ color: 0xb8bcc2, metalness: 0.8, roughness: 0.3 }), rub = KM.std({ color: 0x222222, roughness: 0.9 });
    const dk = new T.Mesh(new T.BoxGeometry(0.62, 0.04, 0.92), deck); dk.position.set(0, 0.17, 0.5); dk.castShadow = true; dk.receiveShadow = true; g.add(dk);
    const mat = new T.Mesh(new T.BoxGeometry(0.6, 0.006, 0.9), KM.std({ color: 0x2a2a2a, roughness: 0.95 })); mat.position.set(0, 0.193, 0.5); g.add(mat);
    [[-0.26, 0.1], [0.26, 0.1], [-0.26, 0.9], [0.26, 0.9]].forEach(([x, z]) => { const w = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 0.04, 14), rub); w.rotation.z = Math.PI / 2; w.position.set(x, 0.06, z); g.add(w); const f = new T.Mesh(new T.BoxGeometry(0.05, 0.07, 0.05), steel); f.position.set(x, 0.12, z); g.add(f); });
    [-0.28, 0.28].forEach(x => { const p = new T.Mesh(new T.CylinderGeometry(0.014, 0.014, 0.72, 8), steel); p.position.set(x, 0.53, 0.06); g.add(p); });
    const hb = new T.Mesh(new T.CylinderGeometry(0.016, 0.016, 0.58, 8), steel); hb.rotation.z = Math.PI / 2; hb.position.set(0, 0.88, 0.06); g.add(hb);
    const grip = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 0.3, 10), rub); grip.rotation.z = Math.PI / 2; grip.position.set(0, 0.88, 0.06); g.add(grip);
    const tag = new T.Mesh(new T.PlaneGeometry(0.5, 0.16), KM.std({ color: 0xffffff, roughness: 0.6, side: T.DoubleSide })); tag.position.set(0, 0.7, 0.07); g.add(tag);   // 分類牌：掛在推把下
    g.traverse(o => { o.userData.keep = true; });
    const c = { i, g, tag, load: [], home: null, d: null, busy: false }; CARTS.push(c); tagCart(c, null); return c;
  }
  const CLS = { raw: ['#b8282a', '生肉・海鮮・蛋　專用'], cold: ['#2f7d4a', '蔬果・豆腐　冷藏'], room: ['#2a5f9a', '常溫・乾貨'] };
  const TAGTX = {};
  function tagCart(c, k) {   // 生熟分車：每台車掛上它今天載什麼
    const key = k || 'none'; TAGTX[key] = TAGTX[key] || boardTex(256, 80, (x, w, h) => { const [col, txt] = CLS[k] || ['#6a6e74', '清潔推車・待用']; x.fillStyle = col; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = '800 26px "Noto Sans TC",sans-serif'; x.textAlign = 'center'; x.fillText(txt, w / 2, 50); });
    c.tag.material.map = TAGTX[key]; c.tag.material.needsUpdate = true; c.cls = k;
  }
  function cartHome(c) {   // B1 電梯口旁的推車停放區
    const fg = C.floorGroups[B1]; fg.attach(c.g); c.d = null; c.home = C.P(11.4 + c.i * 0.75, -2.75); c.g.position.set(c.home.x, 0, c.home.z); c.g.rotation.set(0, Math.PI, 0); c.g.visible = true;
  }
  function loadCart(c, items) {   // 一層兩箱、往上疊
    items.forEach((o, k) => { c.g.attach(o); const lay = Math.floor(k / 2), z = 0.3 + (k % 2) * 0.4; const y = 0.196 + c.load.slice(0, lay * 2).filter((_, j) => j % 2 === k % 2).reduce((a, q) => a + (q.userData.dims ? q.userData.dims.H : 0.26), 0);
      o.position.set(0, y, z); o.rotation.set(0, Math.PI / 2 + (Math.random() - 0.5) * 0.08, 0); c.load.push(o); });
  }
  function attachCart(c, d) { c.d = d; d.body.add(c.g); c.g.position.set(0, -0.08, 0.3); c.g.rotation.set(0, 0, 0); }
  function detachCart(c, fi, x, z, ry) { const fg = C.floorGroups[fi]; fg.attach(c.g); c.g.position.set(x, 0, z); c.g.rotation.set(0, ry, 0); c.d = null; }

  /* ---------- 冷鏈貨車（自創的配送行，非真實品牌） ---------- */
  function truck(kind) {
    const g = new T.Group(), cold = kind === 'fresh', white = KM.phys({ color: 0xf2f3f0, roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.1 }), dark = KM.std({ color: 0x1b1d20, roughness: 0.7 });
    const glass = KM.phys({ color: 0x1a2430, roughness: 0.05, metalness: 0.2, clearcoat: 1 }), chrome = KM.std({ color: 0xc8ccd2, metalness: 1, roughness: 0.25 });
    const add = (geo, m, x, y, z, p = g) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; p.add(o); return o; };
    add(new T.BoxGeometry(4.3, 0.16, 1.3), dark, -0.1, 0.48, 0);
    [[1.55, 0], [-1.05, 0]].forEach(([x]) => [-0.78, 0.78].forEach(z => { const t = add(new T.CylinderGeometry(0.34, 0.34, 0.24, 22), KM.std({ color: 0x18181a, roughness: 0.9 }), x, 0.34, z); t.rotation.x = Math.PI / 2; const h = add(new T.CylinderGeometry(0.2, 0.2, 0.25, 16), chrome, x, 0.34, z); h.rotation.x = Math.PI / 2; }));
    // 車頭（平頭）
    const cab = add(new T.BoxGeometry(1.15, 1.45, 1.74), white, 1.72, 1.32, 0);
    add(new T.BoxGeometry(0.02, 0.62, 1.5), glass, 2.3, 1.62, 0).rotation.z = 0.08;
    [-0.875, 0.875].forEach(z => { add(new T.BoxGeometry(0.62, 0.5, 0.02), glass, 1.85, 1.68, z); const arm = add(new T.BoxGeometry(0.04, 0.04, 0.22), dark, 2.25, 1.75, z * 1.12); void arm; add(new T.BoxGeometry(0.05, 0.26, 0.12), dark, 2.26, 1.7, z * 1.26); });
    add(new T.BoxGeometry(0.03, 0.3, 1.2), dark, 2.31, 0.95, 0); add(new T.BoxGeometry(0.12, 0.18, 1.8), KM.std({ color: 0x8a8e94, roughness: 0.5, metalness: 0.4 }), 2.33, 0.62, 0);
    [-0.66, 0.66].forEach(z => add(new T.BoxGeometry(0.03, 0.14, 0.26), KM.std({ color: 0xf6f8ff, emissive: 0xdfe8ff, emissiveIntensity: 0.7 }), 2.32, 0.88, z));
    add(new T.BoxGeometry(0.4, 0.04, 1.6), white, 1.6, 2.06, 0);   // 車頂導流
    // 貨箱：五面＋開口的後門
    const BL = 3.35, BH = 1.95, BW = 1.84, bx = -0.55, by = 0.62 + BH / 2;
    const side = KM.std({ map: boardTex(1024, 512, (x, w, h) => { x.fillStyle = '#f4f5f2'; x.fillRect(0, 0, w, h); x.fillStyle = cold ? '#1f7a4a' : '#9a6a2a'; x.beginPath(); x.moveTo(0, h * 0.72); x.bezierCurveTo(w * 0.3, h * 0.55, w * 0.6, h * 0.95, w, h * 0.7); x.lineTo(w, h); x.lineTo(0, h); x.fill();
      x.fillStyle = cold ? '#1f7a4a' : '#7a4a14'; x.font = '900 120px "Noto Sans TC",sans-serif'; x.textAlign = 'left'; x.fillText(cold ? '鮮途冷鏈' : '禾田米糧', 70, 200); x.font = '700 46px "Noto Sans TC",sans-serif'; x.fillStyle = '#334';
      x.fillText(cold ? '蔬果・肉品・水產・豆蛋　每日配送' : '白米・油品・南北貨　訂貨配送', 74, 280); if (cold) { x.fillStyle = '#1d4f8a'; x.font = '800 44px sans-serif'; x.fillText('冷藏 0~7°C', 74, 350); } }), roughness: 0.4 });
    const panel = KM.std({ color: 0xeef0ee, roughness: 0.45 }), inner = KM.std({ color: 0xb8bfc4, roughness: 0.35, metalness: 0.4, side: T.DoubleSide });
    [-1, 1].forEach(s => { const p = add(new T.PlaneGeometry(BL, BH), side, bx, by, s * BW / 2); p.rotation.y = s < 0 ? Math.PI : 0; const ip = add(new T.PlaneGeometry(BL, BH), inner, bx, by, s * (BW / 2 - 0.02)); ip.rotation.y = s < 0 ? 0 : Math.PI; });
    add(new T.BoxGeometry(BL, 0.05, BW), panel, bx, 0.62 + BH, 0); add(new T.BoxGeometry(BL, 0.06, BW), inner, bx, 0.64, 0); add(new T.BoxGeometry(0.05, BH, BW), panel, bx + BL / 2, by, 0);
    for (let i = 0; i < 8; i++) add(new T.BoxGeometry(BL - 0.1, 0.012, 0.03), chrome, bx, 0.68, -0.7 + i * 0.2);   // 地板止滑條
    // 車廂裡的塑膠棧板：貨不直接放車廂地板（棧板高 12 公分、有排水縫）
    const plt = KM.std({ map: boardTex(256, 128, (x, w, h) => { x.fillStyle = '#2f5d8a'; x.fillRect(0, 0, w, h); x.fillStyle = '#1d3d5c'; for (let i = 8; i < w; i += 24) x.fillRect(i, 0, 8, h); }), roughness: 0.6 });
    [-0.45, 0.45].forEach(z => [0.75, -0.55].forEach(px => { const pl = add(new T.BoxGeometry(1.2, 0.12, 0.85), plt, bx + px, 0.73, z); void pl; }));
    [-1, 1].forEach(s => add(new T.BoxGeometry(0.06, BH + 0.04, 0.06), chrome, bx - BL / 2, by, s * BW / 2));   // 後門框
    add(new T.BoxGeometry(0.06, 0.06, BW), chrome, bx - BL / 2, 0.62 + BH, 0);
    if (cold) { const u = add(new T.BoxGeometry(0.32, 0.62, 1.4), KM.std({ color: 0xdfe1e0, roughness: 0.45 }), bx + BL / 2 + 0.16, 2.2, 0); void u;
      add(new T.PlaneGeometry(0.5, 1.2), KM.std({ map: boardTex(128, 256, (x, w, h) => { x.fillStyle = '#2a2c30'; x.fillRect(0, 0, w, h); x.fillStyle = '#4a4e54'; for (let i = 0; i < h; i += 10) x.fillRect(0, i, w, 5); }) }), bx + BL / 2 + 0.33, 2.2, 0).rotation.y = Math.PI / 2;
      const disp = add(new T.PlaneGeometry(0.3, 0.12), KM.std({ map: boardTex(128, 48, (x, w, h) => { x.fillStyle = '#101418'; x.fillRect(0, 0, w, h); x.fillStyle = '#5cff9a'; x.font = '700 30px monospace'; x.fillText(' 3.6°C', 4, 34); }), emissive: 0xffffff, emissiveIntensity: 0.25 }), bx + 0.6, 1.0, BW / 2 + 0.005); void disp; }
    // 後門：捲門（一片片鋁條），開門時往上捲
    const shutter = new T.Group(); shutter.position.set(bx - BL / 2 - 0.035, 0.62 + BH, 0); g.add(shutter);
    const sm = KM.std({ map: boardTex(64, 256, (x, w, h) => { x.fillStyle = '#e6e8e6'; x.fillRect(0, 0, w, h); for (let i = 0; i < h; i += 16) { x.fillStyle = '#b0b4b6'; x.fillRect(0, i, w, 2); x.fillStyle = '#f8f8f6'; x.fillRect(0, i + 3, w, 2); } }), roughness: 0.35, metalness: 0.3 });
    const sp = new T.Mesh(new T.PlaneGeometry(BW - 0.1, BH), sm); sp.rotation.y = -Math.PI / 2; sp.position.y = -BH / 2; shutter.add(sp);
    const hd = new T.Mesh(new T.BoxGeometry(0.04, 0.06, 0.5), dark); hd.position.set(-0.02, -BH + 0.15, 0); shutter.add(hd);
    // 後保桿、尾燈、車牌、踏階
    add(new T.BoxGeometry(0.1, 0.12, 1.8), KM.std({ color: 0x2a2c30, roughness: 0.5 }), bx - BL / 2 - 0.05, 0.5, 0);
    add(new T.BoxGeometry(0.3, 0.04, 0.6), chrome, bx - BL / 2 - 0.15, 0.36, 0);
    [-0.78, 0.78].forEach(z => add(new T.BoxGeometry(0.04, 0.2, 0.12), KM.std({ color: 0x9a1020, emissive: 0xff2a3a, emissiveIntensity: 0.4 }), bx - BL / 2 - 0.08, 0.72, z));
    const plate = add(new T.PlaneGeometry(0.5, 0.13), KM.std({ map: boardTex(256, 64, (x, w, h) => { x.fillStyle = '#f4f4f0'; x.fillRect(0, 0, w, h); x.strokeStyle = '#222'; x.lineWidth = 4; x.strokeRect(3, 3, w - 6, h - 6); x.fillStyle = '#111'; x.font = '900 40px sans-serif'; x.textAlign = 'center'; x.fillText(cold ? 'KLB-7301' : 'RAD-2286', w / 2, 46); }) }), bx - BL / 2 - 0.11, 0.6, 0); plate.rotation.y = -Math.PI / 2;
    // 司機（坐在駕駛座的剪影，風格化不做真人）
    add(new T.SphereGeometry(0.13, 12, 10), KM.std({ color: 0x2a2c30, roughness: 0.8 }), 1.72, 1.72, 0.42);
    const shadow = new T.Mesh(new T.PlaneGeometry(5.0, 2.3), new T.MeshBasicMaterial({ map: boardTex(128, 64, (x, w, h) => { const gr = x.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(0,0,0,.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.04; g.add(shadow);
    g.traverse(o => { o.userData.keep = true; });
    return { g, shutter, open: 0, want: 0, cargo: { x0: bx - BL / 2 + 0.35, x1: bx + BL / 2 - 0.3, y: 0.8, w: BW - 0.2 }, kind, anim: null };
  }
  const TRUCKS = {};
  const V = (x, z) => new T.Vector3(x, 0.115, z);
  function dock() { const r = PKR, hx0 = r.x0 + 1 + 6 * 4.3 + 0.2, hx1 = r.x1 - 0.45, lz = OFFICE_REALISM.bays && PKR ? (r.outZ + 1.8 + 2.2 + (r.z1 - 1.3)) / 2 : -4.3; return { HX: (hx0 + hx1) / 2, BZ: r.outZ + 1.8 + 0.05, lz, bz1: r.outZ + 1.8 + 2.2, x0: r.x0 }; }
  function truckRoute(dir) { const D = dock(), { HX, BZ, lz, bz1, x0 } = D;
    if (dir === 'in') return [{ c: new T.CatmullRomCurve3([V(x0 - 0.6, lz + 0.6), V(x0 + 3, lz + 0.6), V(HX - 4.6, lz + 0.62), V(HX - 1.8, lz + 0.25), V(HX - 0.15, bz1 - 0.9), V(HX, BZ)]), rev: false }];
    return [{ c: new T.CatmullRomCurve3([V(HX, BZ), V(HX, bz1 - 0.6), V(HX + 0.35, lz + 0.25), V(HX + 0.6, lz - 0.2)]), rev: true },
      { c: new T.CatmullRomCurve3([V(HX + 0.6, lz - 0.2), V(HX - 2.2, lz - 0.6), V(x0 + 3, lz - 0.6), V(x0 - 0.6, lz - 0.6)]), rev: false }]; }
  function driveTruck(tr, dir, cb) { tr.g.visible = true; tr.anim = { segs: truckRoute(dir), i: 0, s: 0, dir, cb }; }
  function stepTruck(tr, dt) {
    const a = tr.anim; if (!a) return; const seg = a.segs[a.i], L = seg.c.getLength(), left = L - a.s;
    const v = seg.rev ? 1.0 : Math.min(3.6, 0.9 + left * 0.7, 0.9 + a.s * 1.2); a.s = Math.min(L, a.s + v * dt);
    const u = a.s / L, p = seg.c.getPointAt(u), t = seg.c.getTangentAt(u), dx = seg.rev ? -t.x : t.x, dz = seg.rev ? -t.z : t.z;
    tr.g.position.set(p.x, 0.0, p.z); tr.g.rotation.y = Math.atan2(-dz, dx);
    if (a.s >= L) { a.i++; a.s = 0; if (a.i >= a.segs.length) { tr.anim = null; if (a.dir === 'out') tr.g.visible = false; a.cb && a.cb(); } }
  }
  OFFICE_REALISM.gateNear = x => Object.values(TRUCKS).some(tr => tr.anim && Math.abs(tr.g.position.x - x) < 4);

  /* ---------- 小人：自訂狀態、走到、等到齊 ---------- */
  function addStates() {
    const S = (k, o) => Object.assign({ k, b: 'working', kind: '互動', seat: 'stand', face: 'calm', fx: [], say: '', extra: 1 }, o);
    [S('k-count', { pose: 'stand-holding-paper', hold: 'tablet', n: '開伙前盤點庫存', d: '拿平板逐項點冷藏庫和乾貨庫還剩多少', face: 'think' }),
      S('k-menu', { pose: 'whiteboard', hold: 'pen', n: '寫今日菜單', d: '看當季、看庫存、看人數，把今天的午餐寫上黑板' }),
      S('k-order', { pose: 'phone-scroll', hold: 'phone', n: '打電話叫貨', d: '照採購單打給供應商，一項項報數量' }),
      S('k-receive', { pose: 'stand-holding-paper', hold: 'doc', n: '對單驗收', d: '拿採購單對送貨單，逐項點數、量溫、秤重、看外觀', face: 'think' }),
      S('k-help', { pose: 'packing-box', hold: 'box', n: '幫忙搬貨', d: '下 B1 幫掌杓人卸貨、搬上推車' }),
      S('k-push', { pose: 'queue-ticket', n: '推貨車', d: '推著滿載的平板車進電梯上 9F', face: 'calm' }),
      S('k-putaway', { pose: 'packing-box', hold: 'box', n: '入庫上架', d: '冷藏的進冷藏庫、乾貨上層架，新貨放後排、舊貨往前（先進先出）' }),
      S('k-wash', { pose: 'packing-box', n: '洗手、戴髮帽手套', d: '碰食材前在洗手台洗手 20 秒，戴上拋棄式髮帽和手套', face: 'calm' }),
      S('k-log', { pose: 'stand-holding-paper', hold: 'pen', n: '寫驗收記錄', d: '把今天每一項的數量、溫度、外觀與退貨寫進驗收記錄' }),
    ].forEach(s => { if (!C.SBY[s.k]) { C.STATES.push(s); C.SBY[s.k] = s; } });
  }
  function go(d, key, dest, note, cb, opt = {}) {
    const tok = {}; d._kTok = tok;
    C.setState(d, key, { dest, say: '', note });
    if (opt.slow) d.speed = opt.slow;
    const fire = () => { if (d._kTok !== tok) return; d._kTok = null; cb && cb(); };
    d.onArrive = fire;
    later(160, () => { if (d._kTok === tok) { C.setState(d, key, { dest, instant: true, quiet: true }); fire(); } });   // 卡住太久：直接到位
  }
  function allArrive(list, fn) { let n = 0; return () => { if (++n === list) fn(); }; }
  const say = (d, s) => { if (window.__office && d) { d.say.textContent = s; d.say.className = 'say'; d.say.dataset.empty = s ? '' : '1'; d.sayUntil = C.now() + Math.min(5.5, 2.4 + s.length * 0.12); d.arrived = true; C.logDiary(d, `說：「${s}」`); } };
  const chef = () => C.dolls.find(d => d.role && d.role.id === 'chef');

  /* ---------- 搬貨用的小動畫 ---------- */
  const TW = [];
  function moveTo(o, parent, pos, dur, cb) { parent.attach(o); TW.push({ o, a: o.position.clone(), b: pos.clone(), t: 0, dur: dur * PACE, cb }); }
  function stepTw(dt) { for (let i = TW.length - 1; i >= 0; i--) { const w = TW[i]; w.t += dt; const k = Math.min(1, w.t / w.dur), e = k * k * (3 - 2 * k); w.o.position.lerpVectors(w.a, w.b, e); w.o.position.y += Math.sin(k * Math.PI) * 0.25; if (k >= 1) { TW.splice(i, 1); w.cb && w.cb(); } } }

  /* ---------- 今天的狀態 ---------- */
  const K = { key: null, P: null, am: 'idle', pm: 'idle', pm2: 'idle', rec: [], ev: null, team: [] };
  OFFICE_REALISM.kitchen = K;
  function newDay(key) {
    K.key = key; K.P = planDay(key); K.am = K.pm = K.pm2 = 'idle'; K.rec = []; K.rec.sign = '';
    drawMenu(K.P); drawLog(K.P, null); K.hyg = null;
    if (RET) { RET.g.children.filter(o => o.userData.dims).forEach(o => RET.g.remove(o)); RET.crate = RET.flat = 0; }   // 昨天的空籃已經還給供應商
    // 昨天留下來的乾貨：放前排
    RACK.used.forEach(u => u.obj.parent && u.obj.parent.remove(u.obj)); RACK.used.length = 0;
    const yday = new Date(Date.parse(key) - 864e5).toISOString().slice(0, 10);
    stockRack(K.P.count.filter(c => CAT[c.nm].dry && c.st >= CAT[c.nm].pack * 0.5).slice(0, 8).map(c => KM.build(c.nm, c.nm + yday)), key, yday);
  }
  function chefLog(text) { const c = chef(); if (c) C.logDiary(c, text); }
  // 生成這一趟的貨件
  function manifest(lines, tag) {
    const out = [];
    lines.forEach(l => { const c = CAT[l.nm], n = Math.max(1, Math.ceil((l.dry ? l.packs : l.packs) / (c.per || 1))); for (let i = 0; i < n; i++) { const o = KM.build(l.nm, l.nm + K.key + tag + i); o.userData.line = l; o.userData.idx = i; out.push(o); } });
    return out;
  }
  function loadTruck(tr, items) {
    const cg = tr.cargo; let x = cg.x1, z = -cg.w / 2 + 0.2, y = cg.y, rowH = 0;
    items.forEach(o => { const dm = o.userData.dims || { L: 0.56, W: 0.37, H: 0.28 };
      if (z + dm.W > cg.w / 2) { z = -cg.w / 2 + 0.2; y += rowH; rowH = 0; } if (y > cg.y + 1.2) { y = cg.y; x -= 0.62; }
      tr.g.add(o); o.position.set(x - dm.L / 2, y, z + dm.W / 2 - 0.18); o.rotation.set(0, 0, 0); z += dm.W + 0.02; rowH = Math.max(rowH, dm.H + 0.01); o.visible = true; });
  }

  /* ---------- 早上：盤點 → 菜單 → 叫貨 ---------- */
  function morningPlan(done) {
    const d = chef(), P = K.P; if (!d) return done();
    K.ev = C.joinEvent([d], 'kitchen', 1e6);
    const wi = C.findRoom('walkin'), dr = C.findRoom('dry');
    const cnt = P.count.filter(c => !CAT[c.nm].dry), dry = P.count.filter(c => CAT[c.nm].dry);
    go(d, 'k-count', { fi: F9, pt: C.P(wi.room.x0 + 1.6, -8.1), heading: Math.PI }, '一早先點冷藏庫', () => {
      say(d, cnt.length ? '還剩：' + cnt.slice(0, 3).map(c => c.nm + kg(c.st)).join('、') + '……' : '冷藏庫昨天都用完了，很好。');
      C.logDiary(d, '盤點冷藏庫與常溫蔬果：' + (cnt.length ? cnt.map(c => `${c.nm} 剩 ${kg(c.st)}`).join('、') : '生鮮昨天用完，沒有剩') + '；冷藏 3.2°C、冷凍 −19°C，記在溫度表上');
      later(9, () => go(d, 'k-count', { fi: F9, pt: C.P(dr.room.cx + 0.6, -6.4), heading: Math.PI }, '再點乾貨庫', () => {
        const low = dry.filter(c => c.st < CAT[c.nm].par * 0.45 + (P.need[c.nm] || 0));
        say(d, low.length ? `乾貨：${low.slice(0, 2).map(c => c.nm).join('、')}低於安全量，要補。` : '乾貨都還在安全量以上。');
        C.logDiary(d, '盤點乾貨庫：' + dry.map(c => `${c.nm} ${kg(c.st)}／安全量 ${kg(CAT[c.nm].par)}`).join('、'));
        later(8, () => go(d, 'k-menu', { fi: F9, pt: C.P(3.0, 0.55), heading: 0 }, '看完庫存', () => {
          const names = P.menu.parts.map(p => p.r.name); say(d, `今天中午：${names.join('、')}，${P.n} 人份。`);
          drawMenu(P); C.feed(`掌杓人寫好今日菜單：${names.join('、')}（約 ${P.n} 人份）`, d);
          C.logDiary(d, '排今日菜單：' + P.menu.parts.map(p => `${p.r.name}${p.why.length ? '（' + p.why.join('、') + '）' : ''}`).join('、') + `；看出勤估 ${P.n} 人`);
          later(7, () => go(d, 'k-order', { fi: F9, pt: C.P(-2.0, -4.2), heading: 0 }, '開好採購單', () => {
            const po = P.fresh.map(l => `${l.nm} ${l.packs} ${CAT[l.nm].unit}（要用 ${kg(l.need)}、庫存 ${kg(l.stock)}）`);
            say(d, `喂，鮮途嗎？今天要 ${P.fresh.length} 項，我唸一下……`);
            C.logDiary(d, `採購單（${SUP.fresh}）：` + po.join('、'));
            if (P.dry.length) { C.logDiary(d, `採購單（${SUP.dry}，下午送）：` + P.dry.map(l => `${l.nm} ${l.packs} ${CAT[l.nm].unit}`).join('、')); }
            C.feed(`掌杓人向${SUP.fresh}叫貨 ${P.fresh.length} 項${P.dry.length ? `，乾貨 ${P.dry.length} 項請${SUP.dry}下午送` : ''}`, d);
            later(6, () => { say(d, '好，早市過來十分鐘，等你們。'); C.endEvent(K.ev); K.ev = null; done(); });
          }));
        }));
      }));
    });
  }

  /* ---------- 貨到：叫人、驗收、搬上推車、上樓、入庫 ---------- */
  function recruit(d) {
    const key = K.key, cand = C.dolls.filter(x => x !== d && C.isFree(x));
    const votes = cand.map(x => { const id = x.role.id; let s = hash(id + '熱心') * 0.6 + (hash(id + key + '今天') - 0.5) * 0.4;
      if (id === 'inventory') s += 0.45; if (x.role.dept === 'quality') s += 0.15; if (x.fi === B1 || x.fi === F9) s += 0.1; if (x.state && x.state.b === 'working') s -= 0.15;
      return { x, s }; }).sort((a, b) => b.s - a.s);
    const yes = votes.filter(v => v.s > 0.42).slice(0, 2).map(v => v.x), no = votes.filter(v => !yes.includes(v.x)).slice(0, 2);
    C.feed('貨到了！掌杓人在群組問：誰有空下 B1 幫忙搬？', d);
    yes.forEach(x => { C.feed(`${x.role.name}：我來！`, x); C.logDiary(x, '看到掌杓人在群組喊人，手邊剛好告一段落，下去幫忙搬貨'); });
    no.forEach(v => { const why = v.x.state && v.x.state.b === 'working' ? pick(['手上的東西正在收尾，走不開', '在等測試跑完，先不下去', '這段寫到一半，下次再幫']) : pick(['剛好要去開會', '腰有點痠，這次先不搬', '在等回覆，先待命']);
      C.logDiary(v.x, `掌杓人在群組喊人搬貨：${why}`); });
    return yes;
  }
  /* ---------- 衛生：食材全程離地（2026-11-19 晚 Quan 指正後重做） ----------
   * 依據：食品良好衛生規範準則（原材料、半成品與成品應分別存放，置於棧板或貨架上，不得直接放在地面）；
   *       美國 FDA Food Code 3-305.11（食物存放至少離地 15 公分，或放在可移動推車／棧板上）；
   *       驗收實務：在驗收台上逐項檢查、探針每次用酒精棉擦拭、生肉海鮮與蔬果分車、供應商的籃子紙箱保麗龍不進冷藏庫。
   * 動線：車廂（塑膠棧板）→ 不鏽鋼驗收台（檢查）→ 分類推車（生肉海鮮蛋／蔬果豆腐／常溫乾貨各一台）→ 9F；沒有一件碰到地面。 */
  const RAW = ['去骨雞腿', '排骨', '蛤蜊', '雞蛋'];
  const clsOf = nm => RAW.includes(nm) ? 'raw' : CAT[nm].walkin ? 'cold' : 'room';
  let ST = null, RET = null;
  const SLOTS = () => { const D = dock(); return [{ x: D.HX - 1.05, z: D.bz1 + 1.55, ry: Math.PI, c: null }, { x: D.HX + 0.98, z: D.bz1 + 1.55, ry: Math.PI, c: null }]; };
  let slots = null;
  function steelM() { return KM.std({ color: 0xcfd3d6, metalness: 0.85, roughness: 0.28 }); }
  function buildStation() {   // B1 卸貨區：不鏽鋼驗收台＋洗手台
    const D = dock(), fg = C.floorGroups[B1], st = steelM(), g = new T.Group(); g.position.set(D.HX, 0, D.bz1 + 0.78); fg.add(g);
    const add = (geo, m, x, y, z, p = g) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; p.add(o); return o; };
    add(new T.BoxGeometry(1.3, 0.03, 0.8), st, 0, 0.86, 0); add(new T.BoxGeometry(1.3, 0.06, 0.02), st, 0, 0.9, -0.4);   // 檯面＋後擋水邊
    add(new T.BoxGeometry(1.24, 0.02, 0.74), st, 0, 0.22, 0);   // 下層架（離地 22 公分）
    [-0.62, 0.62].forEach(x => [-0.37, 0.37].forEach(z => { add(new T.CylinderGeometry(0.02, 0.02, 0.86, 10), st, x, 0.43, z); add(new T.CylinderGeometry(0.03, 0.02, 0.03, 10), st, x, 0.015, z); }));
    // 檯上：探針溫度計、酒精棉罐、驗收單夾板
    add(new T.CylinderGeometry(0.004, 0.004, 0.16, 6), st, 0.52, 0.885, 0.28).rotation.z = Math.PI / 2;
    add(new T.BoxGeometry(0.06, 0.02, 0.035), KM.std({ color: 0x1d5fa8, roughness: 0.4 }), 0.41, 0.885, 0.28);
    add(new T.CylinderGeometry(0.04, 0.04, 0.13, 16), KM.std({ color: 0xf2f4f5, roughness: 0.35 }), 0.56, 0.94, 0.15);
    add(new T.CylinderGeometry(0.041, 0.041, 0.02, 16), KM.std({ color: 0x2a9a5a, roughness: 0.4 }), 0.56, 1.01, 0.15);
    const sign = add(new T.PlaneGeometry(0.62, 0.2), KM.std({ map: boardTex(320, 104, (x, w, h) => { x.fillStyle = '#f5f6f2'; x.fillRect(0, 0, w, h); x.fillStyle = '#1d4f8a'; x.fillRect(0, 0, w, 30); x.fillStyle = '#fff'; x.font = '800 20px "Noto Sans TC",sans-serif'; x.textAlign = 'center'; x.fillText('驗收台', w / 2, 22);
      x.fillStyle = '#c0302a'; x.font = '900 30px "Noto Sans TC",sans-serif'; x.fillText('食材不落地', w / 2, 66); x.fillStyle = '#334'; x.font = '600 16px "Noto Sans TC",sans-serif'; x.fillText('生熟分車・探針每次消毒', w / 2, 92); }), roughness: 0.5 }), 0, 1.06, -0.405);
    void sign;
    // 洗手台（壁掛、感應龍頭、洗手乳、擦手紙）
    const sk = new T.Group(); sk.position.set(13.42, 0, D.bz1 + 0.35); sk.rotation.y = -Math.PI / 2; fg.add(sk);
    add(new T.BoxGeometry(0.46, 0.16, 0.36), st, 0, 0.84, 0.18, sk); add(new T.BoxGeometry(0.4, 0.02, 0.3), KM.std({ color: 0x9aa0a4, metalness: 0.9, roughness: 0.2 }), 0, 0.925, 0.18, sk);
    add(new T.CylinderGeometry(0.015, 0.015, 0.2, 8), st, 0, 1.02, 0.05, sk).rotation.x = 0.9;
    add(new T.BoxGeometry(0.1, 0.16, 0.07), KM.std({ color: 0xf2f2ee, roughness: 0.4 }), 0.18, 1.18, 0.04, sk);
    add(new T.BoxGeometry(0.28, 0.32, 0.1), KM.std({ color: 0xe9ebec, roughness: 0.4 }), -0.05, 1.42, 0.05, sk);
    add(new T.PlaneGeometry(0.34, 0.12), KM.std({ map: boardTex(256, 90, (x, w, h) => { x.fillStyle = '#2a7a4a'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = '800 30px "Noto Sans TC",sans-serif'; x.textAlign = 'center'; x.fillText('碰食材前先洗手', w / 2, 40); x.font = '600 22px "Noto Sans TC",sans-serif'; x.fillText('濕・搓・沖・捧・擦　20 秒', w / 2, 74); }) }), -0.05, 1.68, 0.002, sk);
    [g, sk].forEach(o => o.traverse(m => { m.userData.keep = true; }));
    ST = { g, D };
    // 9F 冷藏庫門外：拆箱台（籃子、紙箱、保麗龍拆下來不進冷藏庫，放回收台車）
    const wi = C.findRoom('walkin'); if (wi) { const f9 = C.floorGroups[F9], r = new T.Group(); r.position.set(wi.room.x0 + 0.55, 0, -7.75); f9.add(r);
      add(new T.BoxGeometry(0.62, 0.05, 0.9), KM.std({ color: 0x5a5f66, roughness: 0.6 }), 0, 0.15, 0, r);
      [[-0.26, -0.38], [0.26, -0.38], [-0.26, 0.38], [0.26, 0.38]].forEach(([x, z]) => add(new T.CylinderGeometry(0.05, 0.05, 0.035, 12), KM.std({ color: 0x222222, roughness: 0.9 }), x, 0.06, z, r).rotation.z = Math.PI / 2);
      add(new T.PlaneGeometry(0.5, 0.12), KM.std({ map: boardTex(256, 64, (x, w, h) => { x.fillStyle = '#6a6e74'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = '800 24px "Noto Sans TC",sans-serif'; x.textAlign = 'center'; x.fillText('外箱・空籃 回收（不入庫）', w / 2, 42); }), side: T.DoubleSide }), 0, 0.3, 0.46, r);
      r.traverse(m => { m.userData.keep = true; }); RET = { g: r, crate: 0, flat: 0 }; }
  }
  // 驗收台上的位置：前排兩格是檢查位，其他是暫放（下層架先、後排再疊）
  const tableInspect = i => new T.Vector3((i % 2 ? 0.3 : -0.3), 0.875, 0.19);
  const tableStage = k => k < 4 ? new T.Vector3(k % 2 ? 0.3 : -0.3, 0.235, k < 2 ? -0.18 : 0.18) : new T.Vector3((k % 2 ? 0.3 : -0.3), 0.875 + Math.floor((k - 4) / 2) * 0.28, -0.19);
  function cartPos(c, k) { const z = 0.3 + (k % 2) * 0.4, y = 0.196 + c.load.slice(0, k).filter((_, j) => j % 2 === k % 2).reduce((a, q) => a + (q.userData.dims ? q.userData.dims.H : 0.26), 0); return new T.Vector3(0, y, z); }
  function capOn(d) { if (!d.head || d.head.getObjectByName('k-cap') || (d.role && d.role.id === 'chef')) return;   // 掌杓人本來就戴頭巾
    const cap = new T.Mesh(new T.SphereGeometry(0.49, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), KM.std({ color: 0xf7f8fa, roughness: 0.95 }));
    const p = cap.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + Math.sin(p.getX(i) * 40) * Math.cos(p.getZ(i) * 38) * 0.025; p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k); } cap.geometry.computeVertexNormals();
    cap.name = "k-cap"; cap.position.set(0, 0.16, -0.03); cap.scale.set(1, 0.62, 1); d.head.add(cap); }
  function capOff(d) { const c = d.head && d.head.getObjectByName('k-cap'); if (c) { c.parent.remove(c); c.geometry.dispose(); } }
  function stripToReturn(o) {   // 冷藏庫門口拆箱：食材換進自家消毒過的有蓋收納盒，外包裝留在門外回收台車
    if (!RET) return; const box = o.children.find(ch => ch.userData && ch.userData.dims); if (!box) return;
    const kraft = PACK_OF(o) === 'carton'; RET.g.attach(box);
    const pos = kraft ? new T.Vector3(0.0, 0.18 + RET.flat * 0.012, 0.0) : new T.Vector3(0, 0.18 + RET.crate * 0.05, 0);
    if (kraft) { box.scale.set(1.05, 0.04, 1.4); RET.flat++; pos.x = 0.12; } else { RET.crate++; pos.x = -0.02; pos.z = -0.18; }
    box.rotation.set(0, Math.PI / 2, 0); TW.push({ o: box, a: box.position.clone(), b: pos, t: 0, dur: 0.8 * PACE });
  }
  const PACK_OF = o => { const nm = o.userData.line && o.userData.line.nm; return nm && KM.PACK[nm] ? KM.PACK[nm][0] : 'crate'; };

  function delivery(kind, lines, tag, done) {
    const d = chef(); if (!d || !lines.length) return done();
    const tr = TRUCKS[kind] || (TRUCKS[kind] = truck(kind)); C.floorGroups[B1].add(tr.g); tr.g.visible = false;
    TW.length = 0; tr.g.children.filter(o => o.userData.line).forEach(o => tr.g.remove(o));
    const items = manifest(lines, tag); loadTruck(tr, items);
    C.feed(`${SUP[kind]}的貨車開進 B1`, null);
    driveTruck(tr, 'in', () => { tr.want = 1;
      const team = [d, ...recruit(d)]; K.ev = C.joinEvent(team, 'kitchen', 1e6); K.team = team;
      const D = dock(), S = SLOTS(), spots = [[D.HX, D.bz1 + 1.42, Math.PI], [S[0].x, S[0].z + 0.95, Math.PI], [S[1].x, S[1].z + 0.95, Math.PI]];
      const ready = allArrive(team.length, () => receive(tr, items, lines, team, kind, done));
      team.forEach((x, i) => {   // 先洗手、戴髮帽和手套，才走到自己的位置
        go(x, 'k-wash', { fi: B1, pt: C.P(13.05, D.bz1 + 0.35 + (i - 1) * 0.12), heading: Math.PI / 2, exact: true }, i ? '下 B1 幫忙搬貨，先到洗手台洗手' : `${SUP[kind]}的車到了，先洗手`, () => {
          C.logDiary(x, x === d ? '洗手 20 秒（濕、搓、沖、捧、擦），換一雙新的拋棄式手套；頭巾、圍裙都穿好了' : '照掌杓人的規矩：洗手 20 秒、戴拋棄式髮帽、換手套，才碰貨');
          later(2.2, () => { capOn(x); go(x, i ? 'k-help' : 'k-receive', { fi: B1, pt: C.P(spots[i][0], spots[i][1]), heading: spots[i][2], exact: true }, i ? '到推車旁邊等著接貨' : `到驗收台驗收${SUP[kind]}的貨`, ready); });
        });
      });
    });
  }
  function receive(tr, items, lines, team, kind, done) {
    const d = team[0]; let k = 0, stage = 0, insp = 0;
    const groups = lines.map(l => ({ l, objs: items.filter(o => o.userData.line === l) }));
    // 先排好每一件要上哪台車：生肉海鮮蛋一台、蔬果豆腐一台、常溫乾貨一台；同一類超過 8 件再開一台
    const kept = []; groups.forEach(({ l, objs }) => objs.slice(0, l.got ?? l.packs).forEach(o => kept.push(o)));
    const loads = []; ['raw', 'cold', 'room'].forEach(cl => { const a = kept.filter(o => clsOf(o.userData.line.nm) === cl); for (let i = 0; i < a.length; i += 8) loads.push({ cls: cl, items: a.slice(i, i + 8), cart: null, slot: null }); });
    slots = SLOTS();
    while (CARTS.length < 3) cartHome(cart(CARTS.length));
    loads.slice(0, 2).forEach((q, i) => { const c = CARTS.find(c => !c.busy && !c.d); if (!c) return; c.busy = true; c.load.length = 0; q.cart = c; q.slot = slots[i]; slots[i].c = c; detachCart(c, B1, slots[i].x, slots[i].z, slots[i].ry); tagCart(c, q.cls); });
    kept.forEach(o => { o.userData.load = loads.find(q => q.items.includes(o)); });
    K.hyg = { truckT: kind === 'fresh' ? +(2.4 + hash(K.key + kind + '車溫') * 1.6).toFixed(1) : null, coldStart: null, coldMin: null, kind };
    const place = (o, delay) => {   // 檢查完：放上它那台車；車還沒來就先放驗收台下層／後排（都離地）
      const q = o.userData.load; later(delay, () => {
        if (q && q.cart && q.slot) { const kk = q.cart.load.length; q.cart.load.push(o); moveTo(o, q.cart.g, cartPos(q.cart, kk), 0.8); o.rotation.set(0, Math.PI / 2, 0); }
        else { moveTo(o, ST.g, tableStage(stage++), 0.8); o.rotation.set(0, 0, 0); }
      });
    };
    const next = () => {
      if (k >= groups.length) return sign();
      const { l, objs } = groups[k++], c = CAT[l.nm];
      const got = l.got ?? l.packs, bits = [];
      bits.push(`${l.nm}${got === l.packs ? ` ${l.packs} ${c.unit}，數量對` : `訂 ${l.packs} ${c.unit}只到 ${got}`}`);
      if (l.temp != null) { bits.push(`探針 ${l.temp}°C${l.temp <= 7 ? '' : '，太高'}`); if (K.hyg.coldStart == null) K.hyg.coldStart = hourNow(); }
      if (c.weigh && l.ok !== false) bits.push(`秤 ${(l.packs * c.pack / 1000 * (0.99 + hash(K.key + l.nm + '秤') * 0.03)).toFixed(2)} 公斤`);
      bits.push(l.issue && !/短少/.test(l.issue) ? c.qc[1] : c.qc[0]);
      say(d, bits.join('，') + (l.issue ? '……' : '。'));
      if (l.temp != null) C.logDiary(d, `量 ${l.nm} 中心溫度前，探針先用 75% 酒精棉擦過；量完再擦一次才換下一項（生肉和蔬菜不共用沒消毒的探針）`);
      const keep = objs.slice(0, got), back = objs.slice(got);
      K.rec.push({ nm: l.nm, q: `${l.packs}／${got} ${c.unit}`, t: l.temp != null ? l.temp + '°C' : '', s: l.issue || c.qc[0] + '　合格', bad: !!l.issue });
      if (l.issue) { C.logDiary(d, `驗收 ${l.nm}：${l.issue}，請司機在送貨單上註記、簽名，要${SUP[kind]}補送`); later(2.5, () => say(d, l.issue + '，單子上幫我註記，下午補。')); }
      // 從車廂棧板拿到驗收台上檢查（不合格的放回車上退貨），檢查完放上分類推車
      const helper = team[1 + (k % Math.max(1, team.length - 1))] || null; if (helper && helper !== d) C.setState(helper, 'k-help', { dest: { stay: true }, say: '', quiet: true });
      keep.forEach((o, i) => { later(0.3 + i * 0.6, () => { moveTo(o, ST.g, tableInspect(insp++), 0.9); o.rotation.set(0, 0, 0); }); place(o, 2.0 + i * 0.6); });
      if (back.length) C.logDiary(d, `${l.nm} 退回的 ${back.length} ${c.unit}留在車上的棧板，沒卸下來`);
      later(l.issue ? 6.5 : 4.4, next);
    };
    const sign = () => {
      say(d, '都點完了，簽收。短少跟退貨都寫在單上。'); C.setState(d, 'k-log', { dest: { stay: true }, say: '', quiet: true });
      const bad = lines.filter(l => l.issue);
      C.logDiary(d, `簽收${SUP[kind]}送貨單：收 ${lines.length - bad.filter(l => !l.got).length} 項${bad.length ? '，' + bad.map(l => `${l.nm}${l.got ? '短少／換貨' : '退回'}`).join('、') + '已註記待補' : '，全部合格'}`);
      later(3, () => { tr.want = 0; later(2.2, () => driveTruck(tr, 'out', () => { tr.g.children.filter(o => o.userData.line).forEach(o => tr.g.remove(o)); })); });
      later(4, () => dispatch(loads, team, kind, done));
    };
    later(1.5, () => {
      const T0 = K.hyg.truckT;
      say(d, T0 != null ? `我是餘裕之境的掌杓人。先看車廂：溫度顯示 ${T0}°C，車廂乾淨、沒有異味和蟲鼠痕跡，貨都在棧板上。` : '我是餘裕之境的掌杓人。先看車廂：乾淨乾燥、沒有蟲鼠痕跡，貨都在棧板上。');
      C.logDiary(d, `檢查${SUP[kind]}貨車：${T0 != null ? `冷藏車廂 ${T0}°C（7°C 以下）、` : ''}車廂乾淨、沒有異味和蟲鼠痕跡、貨放在棧板上沒有碰車廂地板；合格才開始卸貨`);
      later(4, () => { say(d, '照採購單一項項點。每一件都拿上驗收台看，看完直接上推車，不落地。'); later(3, next); });
    });
  }
  function dispatch(loads, team, kind, done) {
    // 冷的先走（生鮮離開冷藏越短越好），常溫乾貨最後
    const queue = loads.slice();
    let left = queue.length; const finish = () => { if (--left > 0) return; afterPutaway(team, kind, done); };
    if (!left) return afterPutaway(team, kind, done);
    const workers = team.slice(0, Math.max(1, Math.min(team.length, queue.length)));
    const take = (w) => { const q = queue.shift(); if (!q) return goHome(w); const run = () => trip(w, q, () => { finish(); take(w); }); if (q.cart) run(); else fetchCart(w, q, run); };
    workers.forEach((w, i) => later(1 + i * 1.5, () => take(w)));
    team.slice(workers.length).forEach(x => later(4, () => { capOff(x); C.endEvent({ list: [x], done: false }); x.event = null; x.nextThink = C.now() + 2; }));
  }
  const approach = (x, z, ry, dist = 0.85) => ({ x: x - dist * Math.sin(ry), z: z - dist * Math.cos(ry), h: ry });
  function fetchCart(w, q, cb) {   // 去停放區推一台乾淨的空車到卸貨區，把驗收台上暫放的貨搬上去
    const c = CARTS.find(c => !c.busy && !c.d); if (!c) { later(3, () => fetchCart(w, q, cb)); return; }
    c.busy = true; c.load.length = 0; q.cart = c; tagCart(c, q.cls);
    const sl = slots.find(s => !s.c) || slots[0]; sl.c = c; q.slot = sl;
    const a = approach(c.g.position.x, c.g.position.z, c.g.rotation.y);
    go(w, 'k-push', { fi: B1, pt: C.P(a.x, a.z), heading: a.h }, '去推一台乾淨的空推車', () => {
      attachCart(c, w); const b = approach(sl.x, sl.z, sl.ry);
      go(w, 'k-push', { fi: B1, pt: C.P(b.x, b.z), heading: b.h }, '推到驗收台旁邊', () => {
        detachCart(c, B1, sl.x, sl.z, sl.ry); C.setState(w, 'k-help', { dest: { stay: true }, say: '', quiet: true });
        q.items.forEach((o, i) => later(0.4 + i * 0.5, () => { const kk = c.load.length; c.load.push(o); moveTo(o, c.g, cartPos(c, kk), 0.7); o.rotation.set(0, Math.PI / 2, 0); }));
        C.logDiary(w, `把驗收台上暫放的${CLS[q.cls][1].replace('　', '')}搬上推車（${q.items.length} 件）`);
        later(1.4 + q.items.length * 0.5, cb);
      });
    });
  }
  function trip(w, q, cb) {
    const c = q.cart, a = approach(c.g.position.x, c.g.position.z, c.g.rotation.y);
    go(w, 'k-push', { fi: B1, pt: C.P(a.x, a.z), heading: a.h }, '驗收完', () => {
      attachCart(c, w); if (q.slot) { q.slot.c = null; q.slot = null; }
      const cold = q.cls !== 'room', raw = q.cls === 'raw';
      const wi = C.findRoom('walkin'), dr = C.findRoom('dry');
      const dest = cold ? { fi: F9, pt: C.P(wi.room.x0 + 1.6, -7.1), heading: Math.PI } : { fi: F9, pt: C.P(dr.room.cx + 0.6, -5.6), heading: Math.PI };
      go(w, 'k-push', dest, raw ? '推生肉海鮮車上 9F 冷藏庫（專用車，不跟蔬菜混）' : cold ? '推蔬果冷藏車上 9F 冷藏庫' : '推乾貨和根莖類上 9F 乾貨庫', () => {
        const items = c.load.slice(); c.load.length = 0;
        const byName = {}; items.forEach(o => { const n = o.userData.line.nm; byName[n] = (byName[n] || 0) + 1; });
        say(w, '點一下：' + Object.entries(byName).slice(0, 4).map(([n, k]) => `${n}${k}`).join('、') + (Object.keys(byName).length > 4 ? '……' : '') + '，對，沒少。');
        C.logDiary(w, '推上 9F 再點一次數：' + Object.entries(byName).map(([n, k]) => `${n} ${k} 件`).join('、') + '，跟驗收單一樣');
        detachCart(c, F9, dest.pt.x, dest.pt.z - 0.9, Math.PI);
        C.setState(w, 'k-putaway', { dest: { stay: true }, say: '', quiet: true });
        const fg = C.floorGroups[F9];
        items.forEach((o, i) => later(1.2 + i * 1.1, () => {
          if (cold) { const door = new T.Vector3(wi.room.x0 + 1.6 + (i % 2 - 0.5) * 0.3, raw ? 0.35 : 0.9, -9.0); moveTo(o, fg, door, 0.9, () => { stripToReturn(o); o.parent && o.parent.remove(o); }); }
          else stockRack([o], K.key);
        }));
        later(1.6 + items.length * 1.1, () => {
          if (cold && K.hyg && K.hyg.coldStart != null) { const m = Math.max(1, Math.round((hourNow() - K.hyg.coldStart) * 60)); K.hyg.coldMin = Math.max(K.hyg.coldMin || 0, m); }
          C.logDiary(w, raw ? `生肉、海鮮、蛋進冷藏庫最下層（雞肉放最底），保麗龍和紙箱在門口拆掉不進去，改裝自家消毒過的有蓋盒、貼品名／進貨日／使用期限；從卸貨到入庫 ${K.hyg && K.hyg.coldMin || '—'} 分鐘`
            : cold ? `蔬果豆腐在冷藏庫門口換進自家洗淨消毒的有蓋食品級收納盒，貼品名、進貨日、使用期限，放上層（在生肉上面）；供應商的籃子疊回回收台車，明天還給${SUP.fresh}`
            : '乾貨和洋蔥蒜薑上層架：外箱先看有沒有受潮蟲蛀，離地 15 公分以上、離牆，新貨放後排、昨天的往前排');
          // 空車推回 B1 歸位（之後消毒擦拭）
          attachCart(c, w); const h = approach(c.home.x, c.home.z, Math.PI);
          go(w, 'k-push', { fi: B1, pt: C.P(h.x, h.z), heading: h.h }, '把空推車推回 B1 停放區', () => { cartHome(c); c.busy = false; tagCart(c, null); C.logDiary(w, '推車檯面用食品級消毒液擦過才停回去'); cb(); });
        });
      }, { slow: 1.5 });
      if (w.speed) w.speed = 1.5;
    });
  }
  function goHome(w) { capOff(w); if (w.event) { w.event = null; } w.onArrive = null; w.nextThink = C.now() + 2; C.setState(w, 'stretch', { dest: { stay: true }, say: '', note: '搬完了，伸個懶腰回去做事' }); }
  function afterPutaway(team, kind, done) {
    const d = team[0]; K.rec.sign = `驗收人：掌杓人　送貨：${SUP[kind]}　幫忙：${team.slice(1).map(x => x.role.name).join('、') || '（自己來）'}`;
    drawLog(K.P, K.rec);
    C.logDiary(d, `寫完進貨驗收記錄（${K.rec.length} 項），冷藏庫溫度 3.4°C 記上去${K.hyg && K.hyg.coldMin ? `；冷藏品從卸貨到入庫 ${K.hyg.coldMin} 分鐘（自訂上限 20 分）` : ''}；全程沒有一件貨碰到地面`);
    C.feed(`進貨驗收完成：${K.rec.length} 項${K.rec.some(r => r.bad) ? '，' + K.rec.filter(r => r.bad).map(r => r.nm).join('、') + '有問題已請供應商處理' : '，全部合格入庫'}`, d);
    team.forEach(x => { capOff(x); if (x.event === K.ev) x.event = null; x.nextThink = C.now() + 3; });
    if (K.ev) { K.ev.done = true; K.ev = null; }
    done();
  }
  // 頁面打開時已經過了進貨時間：直接是做完的樣子
  function settle(which) {
    const P = K.P, lines = which === 'am' ? P.fresh : which === 'pm2' ? P.dry : P.fresh.filter(l => l.issue && l.got < l.packs).map(l => Object.assign({}, l, { packs: l.packs - l.got, got: l.packs - l.got, issue: null, temp: l.temp != null ? 3.1 : null }));
    lines.forEach(l => { const c = CAT[l.nm]; K.rec.push({ nm: l.nm + (which === 'pm' ? '（補）' : ''), q: `${l.packs}／${l.got ?? l.packs} ${c.unit}`, t: l.temp != null ? l.temp + '°C' : '', s: l.issue || c.qc[0] + '　合格', bad: !!l.issue }); });
    K.rec.sign = '驗收人：掌杓人　送貨：' + (which === 'pm2' ? SUP.dry : SUP.fresh);
    const room = []; lines.forEach(l => { if (!CAT[l.nm].walkin) { const n = Math.ceil(l.packs / (CAT[l.nm].per || 1)); for (let i = 0; i < Math.min(n, 2); i++) room.push(KM.build(l.nm, l.nm + K.key + which + i)); } });
    stockRack(room, K.key); drawLog(P, K.rec);
  }

  /* ---------- 掌杓人的班：06:30 到 20:00（排班表，跟其他人的作息不一樣） ---------- */
  let chefOwl = null;
  function shift(h) { const d = chef(); if (!d) return; if (chefOwl == null) chefOwl = d.owl; const on = h >= 6.5 && h < 20; d.owl = on ? 0 : 1.2;
    if (on && !d.hidden && !d.event && d.state && ['go-home', 'box', 'off-work'].includes(d.state.k)) C.setState(d, 'focus', { note: '還在班上，回廚房備料' }); }

  function init() {
    T = window.THREE; KM = window.KITCHEN_MODELS; C = OFFICE_REALISM.ctx; if (!T || !KM || !C) return false;
    KM.init(T); B1 = C.FLOORS.findIndex(f => f.tag === 'B1'); F9 = C.FLOORS.findIndex(f => f.tag === '9F'); if (B1 < 0 || F9 < 0) return false;
    PKR = C.findRoom('parking').room; addStates(); boards(); buildRack(); buildStation(); cartHome(cart(0)); cartHome(cart(1));
    inited = true; return true;
  }
  let acc = 0;
  OFFICE_REALISM.zone({
    id: 'kitchen-supply',
    tick(t, dt) {
      if (!inited) { if (!OFFICE_REALISM.ctx || !init()) return; }
      Object.values(TRUCKS).forEach(tr => { stepTruck(tr, dt); tr.open += (tr.want - tr.open) * Math.min(1, dt * 1.6); tr.shutter.scale.y = Math.max(0.06, 1 - tr.open); });
      stepTw(dt);
      CARTS.forEach(c => { if (c.d) c.g.visible = c.d.root.visible && !c.d.hidden; });
      if ((acc += dt) < 1) return; acc = 0;
      const key = dayKey(), h = hourNow(); shift(h);
      if (K.key !== key) newDay(key);
      const d = chef(), ready = d && !d.hidden && !d.event && !d.riding;
      // 早上
      if (K.am === 'idle') { if (h >= 9.2) { K.am = 'done'; settle('am'); } else if (h >= 7 && ready) { K.am = 'plan'; morningPlan(() => { K.am = 'wait'; later(h < 7.4 ? 300 : 30, () => { K.am = 'truck'; }); }); } }
      if (K.am === 'truck' && ready) { K.am = 'recv'; delivery('fresh', K.P.fresh, 'am', () => { K.am = 'done'; }); }
      // 下午補送（早上有短少或退貨才會來）
      const short = K.P.fresh.filter(l => l.issue && (l.got ?? l.packs) < l.packs);
      if (K.pm === 'idle' && K.am === 'done') { if (!short.length) K.pm = 'none'; else if (h >= 15) { K.pm = 'done'; settle('pm'); } else if (h >= 13.66 && ready) { K.pm = 'recv'; delivery('fresh', short.map(l => Object.assign({}, l, { packs: l.packs - l.got, got: l.packs - l.got, issue: null, ok: true, temp: l.temp != null ? +(2.6 + hash(K.key + '補溫') * 2).toFixed(1) : null })), 'pm', () => { K.pm = 'done'; }); } }
      // 下午乾貨（低於安全量才叫）
      if (K.pm2 === 'idle' && K.am === 'done' && K.pm !== 'recv') { if (!K.P.dry.length) K.pm2 = 'none'; else if (h >= 16) { K.pm2 = 'done'; settle('pm2'); } else if (h >= 14.5 && ready) { K.pm2 = 'recv'; delivery('dry', K.P.dry, 'pm2', () => { K.pm2 = 'done'; }); } }
    },
  });
  // 測試用：OFFICE_REALISM.kitchen.run('am') 立刻從頭跑早上的流程
  K.run = (w = 'am') => { if (!inited) init(); if (w === 'am') { K.am = 'plan'; morningPlan(() => { K.am = 'truck'; }); } else if (w === 'truck') K.am = 'truck'; };
})();
