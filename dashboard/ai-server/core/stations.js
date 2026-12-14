/* AI 伺服器助理工作區・站點核心（純函式，瀏覽器與 node 測試共用）
 * 2026-12-14 第一批（AI-1）：3F 總台＋4F 第 1、7、8 站。
 *
 * 資料只有兩份來源：
 *   分區   dashboard/world/zoning.js（站在哪一層哪一間、站的位置）
 *   內容   dashboard/ai-server/teardown-1-14.json（每集研究、拆解層、106 家分段計數）
 * 這裡只做組合與規則，不寫死任何一集的內容，也不編造供應商名單。
 */
(function (root) {
  'use strict';
  const num = (v, d = 0) => (Number.isFinite(+v) ? +v : d);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, num(v, a)));
  const FLOW_KEYS = { data: /資料|網路|光纖|訊號/, power: /電/, heat: /熱|冷/ };

  /* ---------- 站點：分區＋內容合併 ---------- */
  function stationPlan(zoning, teardown) {
    const eps = (teardown && teardown.episodes) || [];
    const ai = (zoning && zoning.aiServer) || { stations: [] };
    return eps.map(e => {
      const z = ai.stations.find(s => s.ep === e.ep) || {};
      return { ep: e.ep, id: 'ai-ep' + String(e.ep).padStart(2, '0'), title: e.title, floor: z.floor || '', room: z.room || '',
        kind: z.kind || '', batch: num(z.batch, 99), anchor: z.anchor || null, stand: z.stand || null,
        guide: (e.guide && e.guide.name) || '', skill: (e.guide && e.guide.skill) || '' };
    });
  }
  // 這一批之前（含）蓋好的站：有實體工作台
  const built = (st, batch) => st.batch <= batch && !!st.anchor && !!st.stand;

  /* ---------- 分區驗收：一集一站、都在既有房間、不擠、一個功能一個家 ---------- */
  function validateZoning(zoning, teardown, rooms) {
    const issues = [], ai = (zoning && zoning.aiServer) || {}, st = ai.stations || [];
    const has = (f, r) => !rooms || rooms.some(x => x.floor === f && x.room === r);
    const eps = ((teardown && teardown.episodes) || []).map(e => e.ep);
    if (eps.length !== 14) issues.push(`內容不是 14 集（${eps.length}）`);
    eps.forEach(ep => { const n = st.filter(s => s.ep === ep).length; if (n !== 1) issues.push(`第 ${ep} 集有 ${n} 個站`); });
    st.forEach(s => { if (!eps.includes(s.ep)) issues.push(`分區多了第 ${s.ep} 集`); if (!(zoning.floors || []).includes(s.floor)) issues.push(`第 ${s.ep} 集樓層 ${s.floor} 不在主樓`); if (!has(s.floor, s.room)) issues.push(`第 ${s.ep} 集房間 ${s.floor}/${s.room} 不存在`); });
    const per = {}; st.forEach(s => { per[s.floor] = (per[s.floor] || 0) + 1; });
    Object.entries(per).forEach(([f, n]) => { if (n > 5) issues.push(`${f} 擠了 ${n} 站（上限 5）`); });
    if (Object.keys(per).length < 4) issues.push('站點沒有分散到至少 4 個樓層');
    if (!ai.hub || !has(ai.hub.floor, ai.hub.room)) issues.push('總台不在既有房間');
    const seen = new Set(); (zoning.homes || []).forEach(h => { if (seen.has(h.feature)) issues.push(`功能「${h.feature}」有兩個家`); seen.add(h.feature); if (!has(h.floor, h.room)) issues.push(`功能「${h.feature}」的房間 ${h.floor}/${h.room} 不存在`); });
    // 第二季電力：四個主題各一站、至少分三個樓層／區域、每站都在既有房間或大樓戶外基地
    const pw = (zoning.power && zoning.power.stations) || [];
    if (zoning.power) {
      ['發電', '輸配電', '機房旁儲能', '燃料電池'].forEach(t => { const n = pw.filter(s => s.topic === t).length; if (n !== 1) issues.push(`電力「${t}」有 ${n} 站`); });
      pw.forEach(s => { if (s.outdoor ? s.floor !== '1F' : !has(s.floor, s.room)) issues.push(`電力「${s.topic}」位置 ${s.floor}/${s.room} 不對`); });
      if (new Set(pw.map(s => s.floor + '/' + s.room)).size !== pw.length) issues.push('電力站擠在同一區');
      if (new Set(pw.map(s => s.floor)).size < 3) issues.push('電力站沒有分到至少 3 個樓層');
      if (zoning.power.source && zoning.power.source.status !== '卡關' && zoning.power.source.status !== '已讀完') issues.push('電力來源狀態不明');
    }
    Object.entries(zoning.planZones || {}).forEach(([id, z]) => { if (!has(z.floor, z.room)) issues.push(`plan.json 的 ${id} 對不到主樓房間`); });
    return { pass: issues.length === 0, issues, perFloor: per };
  }

  /* ---------- 動線：同層走路、差一兩層走樓梯、跨三層以上搭電梯（屋頂沒有樓梯間，一律電梯） ---------- */
  function legHow(floors, a, b) {
    const i = floors.indexOf(a), j = floors.indexOf(b);
    if (i < 0 || j < 0) return 'unknown';
    const d = Math.abs(i - j); return d === 0 ? 'walk' : d <= 2 && a !== 'RF' && b !== 'RF' ? 'stairs' : 'lift';
  }
  function tourLegs(zoning, plan, startFloor) {
    const fl = zoning.floors, out = []; let cur = startFloor || (zoning.aiServer.hub && zoning.aiServer.hub.floor);
    plan.slice().sort((a, b) => a.ep - b.ep).forEach(s => { out.push({ ep: s.ep, from: cur, to: s.floor, how: legHow(fl, cur, s.floor) }); cur = s.floor; });
    return out;
  }

  /* ---------- 研究卡（一站的面板內容） ---------- */
  function stationCard(teardown, ep, explode = 0.5) {
    const eps = (teardown && teardown.episodes) || [];
    const e = eps.find(x => x.ep === num(ep)); if (!e) return null;
    const r = e.research || {}, lv = clamp(explode, 0, 1);
    const layers = ((e.interactive && e.interactive.explodeLayers) || []).map((name, i, a) => ({ name, i,
      // 第 i 層在拆解程度 lv 時拉開多少（0～1）：外層先開、內層後開，緩動
      open: ease(clamp((lv * a.length - i * 0.6) / 1.2, 0, 1)) }));
    return { ep: e.ep, title: e.title, total: eps.length,
      prevEp: e.ep > 1 ? e.ep - 1 : null, nextEp: e.ep < eps.length ? e.ep + 1 : null,
      guide: e.guide || {}, summary: r.summary || '', parts: r.parts || '', flow: r.flow || '', flows: flowIds(r.flow),
      bottleneck: r.bottleneck || '', moneyFlow: r.moneyFlow || '',
      evidence: { use: (r.quantEvidence && r.quantEvidence.use) || '', signal: false,
        rule: '只當量化證據層與研究排序，不單獨當買賣訊號；不接真實下單' },
      original: { catalogTitle: 'AI 伺服器 1–14 集', researchTitle: 'AI 伺服器 1–14 集研究', order: e.original && e.original.order, locked: true },
      layers, explode: lv, controls: (e.interactive && e.interactive.controls) || [] };
  }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function flowIds(text) { const s = String(text || ''); return Object.keys(FLOW_KEYS).filter(k => FLOW_KEYS[k].test(s)); }

  /* ---------- 四條流總覽 ---------- */
  function flowsOverview(zoning, teardown) {
    const plan = stationPlan(zoning, teardown);
    return (zoning.aiServer.flows || []).map(f => ({ id: f.id, name: f.name, where: f.where, color: f.color,
      stations: f.eps.map(ep => { const s = plan.find(p => p.ep === ep) || {}; return { ep, title: s.title, floor: s.floor }; }) }));
  }

  /* ---------- 106 家地圖：只用來源有的分段計數與已具名公司，其餘是待補格，不編造 ---------- */
  function supplierMapView(teardown) {
    const m = (teardown && teardown.supplierMap) || { segments: [], namedInSource: [] };
    const segs = (m.segments || []).map(s => ({ id: s.id, name: s.name, count: num(s.count), categories: s.categories || [] }));
    const total = segs.reduce((a, s) => a + s.count, 0), named = m.namedInSource || [];
    return { total, declared: num(m.total), segments: segs, named, pending: Math.max(0, total - named.length),
      asOf: m.asOf || '', fields: m.fields || [], invented: 0,
      note: `來源只具名 ${named.length} 家；其餘 ${Math.max(0, total - named.length)} 家待補來源，不編造名單`,
      rule: '量化只作證據層，不單獨當買賣訊號；不構成投資建議' };
  }

  /* ---------- 派工單、證據卡：存檔＋讀回（壞檔退備份、私人欄位去掉） ---------- */
  const SAVE_KEY = 'yuyu.aiServer.v1';
  function emptyState() { return { tasks: [], evidence: [], visited: [] }; }
  function addTask(state, teardown, ep, { question = '', now = '', by = '老闆' } = {}) {
    const c = stationCard(teardown, ep); if (!c) return state;
    const s = clone(state), id = `T${String(c.ep).padStart(2, '0')}-${(s.tasks.length + 1).toString().padStart(3, '0')}`;
    s.tasks.push({ id, ep: c.ep, title: c.title, by, at: now,
      question: question || `第 ${c.ep} 集「${c.title}」卡在哪、錢流向誰？`,
      steps: [
        { step: '查資料', where: '3F 投資研究圖書館', out: `翻《${c.original.catalogTitle}》第 ${c.ep} 集＋研究書` },
        { step: '分析', where: '3F AI 伺服器總台', out: `瓶頸：${c.bottleneck}；錢流：${c.moneyFlow}` },
        { step: '開會', where: '2F 會議室', out: `${c.guide.name || '導覽角色'}（${c.guide.skill || '相應技能'}）主持` },
        { step: '派工', where: '3F 總台', out: '主責、期限、驗收證據' },
        { step: '量化證據', where: '3F 金融辦公室量化證據桌', out: c.evidence.use, signal: false },
      ], status: 'open' });
    return s;
  }
  function addEvidence(state, teardown, ep, { now = '' } = {}) {
    const c = stationCard(teardown, ep); if (!c) return state;
    const s = clone(state); if (s.evidence.some(e => e.ep === c.ep)) return s;   // 同一集只送一張，不重複堆
    s.evidence.push({ ep: c.ep, title: c.title, bottleneck: c.bottleneck, moneyFlow: c.moneyFlow, use: c.evidence.use, signal: false, at: now });
    return s;
  }
  function markVisited(state, ep) { const s = clone(state); if (!s.visited.includes(ep)) s.visited.push(ep); s.visited.sort((a, b) => a - b); return s; }
  function clone(s) { const b = s && typeof s === 'object' ? s : emptyState(); return { tasks: (b.tasks || []).slice(), evidence: (b.evidence || []).slice(), visited: (b.visited || []).slice() }; }
  // LC＝LIFE_CORE（有就用它的版本＋校驗碼＋去敏存檔；node 測試也傳進來）
  function pack(LC, state, now) { return JSON.stringify(LC ? LC.makeSave(state, { now }) : { version: 1, data: state }); }
  function unpack(LC, raw, backups = []) {
    if (!raw) return { ok: false, data: emptyState() };
    if (LC) { const r = LC.parseSave(raw, backups); return r && r.ok ? { ok: true, data: clone(r.data), recovered: !!r.recoveredFromBackup } : { ok: false, data: emptyState() }; }
    try { return { ok: true, data: clone(JSON.parse(raw).data) }; } catch (e) { return { ok: false, data: emptyState() }; }
  }

  const API = { SAVE_KEY, stationPlan, built, validateZoning, legHow, tourLegs, stationCard, flowIds, flowsOverview, supplierMapView, emptyState, addTask, addEvidence, markVisited, pack, unpack };
  if (typeof module === 'object' && module.exports) module.exports = API;
  root.AI_SERVER_CORE = API;
})(typeof window !== 'undefined' ? window : globalThis);
