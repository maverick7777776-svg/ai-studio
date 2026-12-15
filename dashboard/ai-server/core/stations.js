/* AI 伺服器助理工作區・站點核心（純函式，瀏覽器與 node 測試共用）
 * 2026-12-14 第一批（AI-1）：3F 總台＋4F 第 1、7、8 站。
 * 2026-12-14 晚 第 2–5 批：2F 第 2–6 站、B2／RF 第 9–12 站、4F 實驗室第 13–14 站、2F 會議白板、3F 量化證據桌、第二季電力四站。
 *
 * 資料只有三份來源：
 *   分區   dashboard/world/zoning.js（站在哪一層哪一間、站的位置）
 *   內容   dashboard/ai-server/teardown-1-14.json（每集研究、拆解層、106 家分段計數）
 *   電力   dashboard/ai-server/power-s2.json（第二季電力四站研究卡；原作卡關，改用公開資料逐條附出處）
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
      return { ep: e.ep, id: 'ai-ep' + String(e.ep).padStart(2, '0'), title: e.title, floor: z.floor || '', room: z.room || '', district: z.district, zone: z.zone,
        kind: z.kind || '', batch: num(z.batch, 99), anchor: z.anchor || null, stand: z.stand || null,
        guide: (e.guide && e.guide.name) || '', skill: (e.guide && e.guide.skill) || '' };
    });
  }
  // 這一批之前（含）蓋好的站：有實體工作台
  const built = (st, batch) => st.batch <= batch && !!st.anchor && !!st.stand;

  /* ---------- 分區驗收：一集一站、都在既有房間、不擠、一個功能一個家 ---------- */
  function validateZoning(zoning, teardown, rooms) {
    const issues = [], ai = (zoning && zoning.aiServer) || {}, st = ai.stations || [];
    const has = (f, r) => !rooms || /^district-/.test(r || '') || rooms.some(x => x.floor === f && x.room === r);   // 開放世界分區（district-xxx）不在大樓房間表裡
    const eps = ((teardown && teardown.episodes) || []).map(e => e.ep);
    if (eps.length !== 14) issues.push(`內容不是 14 集（${eps.length}）`);
    eps.forEach(ep => { const n = st.filter(s => s.ep === ep).length; if (n !== 1) issues.push(`第 ${ep} 集有 ${n} 個站`); });
    st.forEach(s => { if (!eps.includes(s.ep)) issues.push(`分區多了第 ${s.ep} 集`); if (!(zoning.floors || []).includes(s.floor)) issues.push(`第 ${s.ep} 集樓層 ${s.floor} 不在主樓`); if (!has(s.floor, s.room)) issues.push(`第 ${s.ep} 集房間 ${s.floor}/${s.room} 不存在`); });
    // 每層（或每個園區分塊）最多 5 站；搬進園區（Z3）後按分塊算，不再要求分散到 4 個樓層
    const per = {}; st.forEach(s => { const k = s.district ? `${s.district}/${s.zone || ''}` : s.floor; per[k] = (per[k] || 0) + 1; });
    Object.entries(per).forEach(([f, n]) => { if (n > 5) issues.push(`${f} 擠了 ${n} 站（上限 5）`); });
    if (!st.some(s => s.district) && Object.keys(per).length < 4) issues.push('站點沒有分散到至少 4 個樓層');
    if (st.some(s => s.district) && !st.every(s => s.district === st[0].district)) issues.push('AI 伺服器站散在不同分區');
    if (!ai.hub || !has(ai.hub.floor, ai.hub.room)) issues.push('總台不在既有房間');
    const seen = new Set(); (zoning.homes || []).forEach(h => { if (seen.has(h.feature)) issues.push(`功能「${h.feature}」有兩個家`); seen.add(h.feature); if (!has(h.floor, h.room)) issues.push(`功能「${h.feature}」的房間 ${h.floor}/${h.room} 不存在`); });
    // 第二季電力：四個主題各一站、至少分三個樓層／區域、每站都在既有房間或大樓戶外基地
    const pw = (zoning.power && zoning.power.stations) || [];
    if (zoning.power) {
      ['發電', '輸配電', '機房旁儲能', '燃料電池'].forEach(t => { const n = pw.filter(s => s.topic === t).length; if (n !== 1) issues.push(`電力「${t}」有 ${n} 站`); });
      pw.forEach(s => { if (s.outdoor ? s.floor !== '1F' : !has(s.floor, s.room)) issues.push(`電力「${s.topic}」位置 ${s.floor}/${s.room} 不對`); });
      if (pw.length && pw.every(s => s.district)) {   // 開放世界 Z2（老闆 12/15 批准 #136）：四站一起搬進電力公園，改成「同一園區、彼此相隔 12 m 以上」
        if (new Set(pw.map(s => s.district)).size !== 1) issues.push('電力站散在不同分區');
        pw.forEach((a, i) => pw.slice(i + 1).forEach(b => { if (Math.hypot(a.anchor.x - b.anchor.x, a.anchor.z - b.anchor.z) < 12) issues.push(`電力「${a.topic}」和「${b.topic}」太擠`); }));
      } else {
        if (new Set(pw.map(s => s.floor + '/' + s.room)).size !== pw.length) issues.push('電力站擠在同一區');
        if (new Set(pw.map(s => s.floor)).size < 3) issues.push('電力站沒有分到至少 3 個樓層');
      }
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
      layers, explode: lv, controls: (e.interactive && e.interactive.controls) || [], mechanism: mechanism(r.mechanism, { title: `第 ${e.ep} 集「${e.title}」` }) };
  }
  /* ---------- 機制四步（skills/ai-server/mechanism-explain）：零件→動作→改變了什麼→下一個卡點 ---------- */
  // 哪一步空白或只有空話，就不算懂：標出缺哪一步、給查證題，不硬講
  const MECH_STEPS = [{ k: 'part', n: 1, name: '零件' }, { k: 'action', n: 2, name: '動作' }, { k: 'change', n: 3, name: '改變了什麼' }, { k: 'next', n: 4, name: '下一個卡點' }];
  const VAGUE = /^(各種|很多|相關|某些|等等|之類|影響很大|很重要|負責.{0,4}|提升效能|效能變好|有影響|待補|不明|\?|？)$/;
  function concrete(t) { const v = String(t || '').trim(); return v.length >= 4 && !VAGUE.test(v) && !/^(很多|相關|各種)/.test(v); }
  function mechanism(m, { title = '' } = {}) {
    const src = (m && typeof m === 'object') ? m : {};
    const steps = MECH_STEPS.map(s => ({ ...s, text: String(src[s.k] || '').trim(), ok: concrete(src[s.k]) }));
    const missing = steps.filter(s => !s.ok);
    const complete = missing.length === 0;
    return { steps, complete, missing: missing.map(s => `第 ${s.n} 步 ${s.name}`), src: src.src || '',
      verdict: complete ? '四步齊全：可以照「零件→動作→改變→卡點」講' : `還沒懂：缺${missing.map(s => `第 ${s.n} 步（${s.name}）`).join('、')}，先查證再講`,
      verify: complete ? '' : `查證「${title}」的機制：補上${missing.map(s => `第 ${s.n} 步${s.name}`).join('、')}，每一步寫出處（原集、研究書或公開資料），不用猜的補` };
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
  function emptyState() { return { tasks: [], evidence: [], visited: [], pvisited: [], meetings: [] }; }
  function addTask(state, teardown, ep, { question = '', now = '', by = '老闆' } = {}) {
    const c = stationCard(teardown, ep); if (!c) return state;
    const s = clone(state), id = `T${String(c.ep).padStart(2, '0')}-${(s.tasks.length + 1).toString().padStart(3, '0')}`;
    s.tasks.push({ id, ep: c.ep, title: c.title, by, at: now,
      question: question || `第 ${c.ep} 集「${c.title}」卡在哪、錢流向誰？`,
      steps: [
        { step: '查資料', where: '3F 投資研究圖書館', out: `翻《${c.original.catalogTitle}》第 ${c.ep} 集＋研究書` },
        { step: '分析', where: 'AI 伺服器園區總台', out: `瓶頸：${c.bottleneck}；錢流：${c.moneyFlow}` },
        { step: '開會', where: '2F 會議室', out: `${c.guide.name || '導覽角色'}（${c.guide.skill || '相應技能'}）主持` },
        { step: '派工', where: 'AI 伺服器園區總台', out: '主責、期限、驗收證據' },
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
  function clone(s) { const b = s && typeof s === 'object' ? s : emptyState(); return { tasks: (b.tasks || []).slice(), evidence: (b.evidence || []).slice(), visited: (b.visited || []).slice(), pvisited: (b.pvisited || []).slice(), meetings: (b.meetings || []).slice(-20) }; }
  // LC＝LIFE_CORE（有就用它的版本＋校驗碼＋去敏存檔；node 測試也傳進來）
  function pack(LC, state, now) { return JSON.stringify(LC ? LC.makeSave(state, { now }) : { version: 1, data: state }); }
  function unpack(LC, raw, backups = []) {
    if (!raw) return { ok: false, data: emptyState() };
    if (LC) { const r = LC.parseSave(raw, backups); return r && r.ok ? { ok: true, data: clone(r.data), recovered: !!r.recoveredFromBackup } : { ok: false, data: emptyState() }; }
    try { return { ok: true, data: clone(JSON.parse(raw).data) }; } catch (e) { return { ok: false, data: emptyState() }; }
  }


  /* ---------- 第二季電力四站 ---------- */
  function powerPlan(zoning, pd) {
    const zs = (zoning && zoning.power && zoning.power.stations) || [], ts = (pd && pd.topics) || [];
    return zs.map(z => { const t = ts.find(x => x.id === z.id) || {}; return { id: z.id, key: 'p-' + z.id, topic: z.topic, title: t.title || z.topic, floor: z.floor, room: z.room, district: z.district,
      outdoor: !!z.outdoor, kind: z.kind, model: z.model, batch: num(z.batch, 99), anchor: z.anchor || null, stand: z.stand || null, why: z.why || '', hasCard: !!t.id }; });
  }
  function powerCard(pd, id, explode = 0.5) {
    const ts = (pd && pd.topics) || [], i = ts.findIndex(t => t.id === id); if (i < 0) return null;
    const t = ts[i], lv = clamp(explode, 0, 1), src = t.sources || [];
    const layers = (t.layers || []).map((name, k, a) => ({ name, i: k, open: ease(clamp((lv * a.length - k * 0.6) / 1.2, 0, 1)) }));
    return { id: t.id, key: 'p-' + t.id, topic: t.topic, title: t.title, guide: t.guide || {}, summary: t.summary || '', how: t.how || '',
      facts: (t.facts || []).map(f => ({ text: f.text, check: f.check || '', source: src[f.src] ? src[f.src].name : '來源缺', url: src[f.src] ? src[f.src].url : '' })),
      bottleneck: t.bottleneck || '', moneyFlow: t.moneyFlow || '', sources: src.slice(),
      evidence: { use: (t.quantEvidence && t.quantEvidence.use) || '', signal: false, rule: '只當量化證據層與研究排序，不單獨當買賣訊號；不接真實下單' },
      prevId: i > 0 ? ts[i - 1].id : null, nextId: i < ts.length - 1 ? ts[i + 1].id : null,
      source: (pd && pd.source) || {}, method: (pd && pd.method) || '', layers, explode: lv, mechanism: mechanism(t.mechanism, { title: `電力「${t.topic}」` }) };
  }
  function addPowerTask(state, pd, id, { now = '', by = '老闆', question = '' } = {}) {
    const c = powerCard(pd, id); if (!c) return state;
    const s = clone(state), tid = `P-${c.id}-${(s.tasks.length + 1).toString().padStart(3, '0')}`;
    s.tasks.push({ id: tid, power: c.id, title: c.title, by, at: now, question: question || `「${c.topic}」卡在哪、錢流向誰、哪些數字還待核對？`,
      steps: [
        { step: '查資料', where: '研究卡出處＋3F 投資研究圖書館', out: c.sources.map(x => x.name).join('；') },
        { step: '分析', where: '電力站研究卡', out: `瓶頸：${c.bottleneck}；錢流：${c.moneyFlow}` },
        { step: '開會', where: '2F 會議室白板', out: `${c.guide.name || '導覽角色'}（${c.guide.skill || '相應技能'}）主持` },
        { step: '派工', where: 'AI 伺服器園區總台', out: '主責、期限、待核對數字逐條補出處' },
        { step: '量化證據', where: '3F 金融辦公室量化證據桌', out: c.evidence.use, signal: false },
      ], status: 'open' });
    return s;
  }
  function addPowerEvidence(state, pd, id, { now = '' } = {}) {
    const c = powerCard(pd, id); if (!c) return state;
    const s = clone(state); if (s.evidence.some(e => e.key === c.key)) return s;
    s.evidence.push({ key: c.key, power: c.id, title: c.title, bottleneck: c.bottleneck, moneyFlow: c.moneyFlow, use: c.evidence.use, signal: false, at: now,
      pending: c.facts.filter(f => f.check).length });
    return s;
  }
  function markPowerVisited(state, id) { const s = clone(state); if (!s.pvisited.includes(id)) s.pvisited.push(id); return s; }

  /* ---------- 2F 會議白板：導覽角色主持，上下游的導覽角色一起討論一集，會後出派工單 ---------- */
  function meetingFor(teardown, ep, { now = '' } = {}) {
    const c = stationCard(teardown, ep); if (!c) return null;
    const eps = (teardown && teardown.episodes) || [], E = n => eps.find(e => e.ep === n);
    const me = E(c.ep), up = E(c.prevEp), down = E(c.nextEp), tour = E(1), R = e => (e && e.research) || {};
    // 每個人從自己的位置講：本集主持、上游、下游、總導覽（同一個人只出席一次）
    const seats = [
      me && { e: me, role: '主持', say: `用「${me.guide.skill}」拆本集：${R(me).summary}` },
      up && { e: up, role: '上游', say: `上游第 ${up.ep} 集「${up.title}」卡在「${R(up).bottleneck}」，會不會傳到這一段？先對交期` },
      down && { e: down, role: '下游', say: `下游第 ${down.ep} 集「${down.title}」要的是「${R(down).bottleneck}」，這一段的產能接不接得上？` },
      tour && tour !== me && { e: tour, role: '總導覽', say: `放回整座機櫃看：這一段的錢流是「${c.moneyFlow}」，占整櫃多少要有數字` },
    ].filter(Boolean);
    const ppl = []; seats.forEach(x => { if (x.e.guide && !ppl.some(p => p.by === x.e.guide.name)) ppl.push({ by: x.e.guide.name, skill: x.e.guide.skill, role: x.role, proposal: x.say }); });
    const chair = ppl[0] ? ppl[0].by : '', last = ppl[ppl.length - 1];
    const dissent = last && last !== ppl[0] ? { by: last.by, text: '數字沒有出處之前不進證據桌；量化只當證據層，不當買賣訊號' } : null;
    const topic = `第 ${c.ep} 集「${c.title}」：瓶頸 ${c.bottleneck}`;
    const actions = [
      { owner: chair, task: `查「${c.bottleneck}」的產能、交期、供應集中度三個數字，逐條附出處`, acceptance: '缺出處標待核對' },
      ppl[1] && { owner: ppl[1].by, task: `${ppl[1].role}對齊：${ppl[1].proposal}`, acceptance: '寫進研究書成對頁' },
      { owner: '3F 量化證據桌', task: `收本集證據卡：${c.evidence.use}`, acceptance: '證據不是訊號' },
    ].filter(Boolean);
    const date = String(now).slice(0, 10) || '2026-12-14';
    return { ep: c.ep, title: c.title, topic, at: now, chair, attendees: ppl.map(p => p.by),
      board: [`瓶頸：${c.bottleneck}`, `錢流：${c.moneyFlow}`, `證據：${c.evidence.use}`],
      proposals: ppl, dissent, decision: `主責 ${chair}：先把「${c.bottleneck}」三個數字補齊出處，一週後回 2F 白板覆盤`, actions,
      minutes: `【會議紀錄 ${date}】主題：${topic}。出席：${ppl.map(p => p.by).join('、')}。決策：${chair} 主責補齊數字與出處。${dissent ? `保留意見（${dissent.by}）：${dissent.text}。` : ''}`, signal: false };
  }
  function addMeeting(state, mt) { if (!mt) return state; const s = clone(state); s.meetings.push(mt); s.meetings = s.meetings.slice(-20); return s; }

  /* ---------- 3F 量化證據桌：整理證據卡（證據不是訊號） ---------- */
  function evidenceDesk(state) {
    const ev = clone(state).evidence;
    const rows = ev.map(e => ({ key: e.key || ('ep' + e.ep), label: e.ep ? `第 ${e.ep} 集・${e.title}` : `電力・${e.title}`, kind: e.ep ? 'ai' : 'power',
      bottleneck: e.bottleneck, moneyFlow: e.moneyFlow, use: e.use, pending: e.pending || 0, signal: false, at: e.at }));
    return { count: rows.length, ai: rows.filter(r => r.kind === 'ai').length, power: rows.filter(r => r.kind === 'power').length, rows,
      anySignal: rows.some(r => r.signal), rule: '證據不是訊號：只當量化證據層與研究排序；進場仍看策略篩選、費後 R、價格關卡與風控；不接真實下單' };
  }

  const API = { SAVE_KEY, MECH_STEPS, mechanism, powerPlan, powerCard, addPowerTask, addPowerEvidence, markPowerVisited, meetingFor, addMeeting, evidenceDesk, stationPlan, built, validateZoning, legHow, tourLegs, stationCard, flowIds, flowsOverview, supplierMapView, emptyState, addTask, addEvidence, markVisited, pack, unpack };
  if (typeof module === 'object' && module.exports) module.exports = API;
  root.AI_SERVER_CORE = API;
})(typeof window !== 'undefined' ? window : globalThis);
