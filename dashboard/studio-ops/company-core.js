/* AI 員工公司・監控室規則（純函式，瀏覽器與 node 測試共用）
 * 2026-12-14 Quan 交代：把阿班 202 篇深讀報告裡「AI 員工公司」與「監控室」的做法併進工作室。
 * 只學方法、不抄原文與程式；方法層讀的是 paperclipai/paperclip 公開 README（MIT），其餘來源見 SOURCES。
 *
 * 這裡管的是「真的在做事的 AI 員工」（Claude、GPT Astra、Muse、Duet）與真人（Quan），不是大樓裡的虛擬角色。
 * 七件事：
 *   1. 目標對齊：每張工作單一定接到公司目標（直接或經上層單），接不到就不准開。
 *   2. 領單上鎖：一張單同時只有一位員工在做；前置單沒完成、或員工被暫停，都領不到。
 *   3. 心跳：做事時定時回報；領著單卻太久沒回報 → 監控室標「可能卡住」。
 *   4. 額度：每位 AI 每天有額度上限（台北日期換日）；用到八成黃燈、用滿自動暫停，只有真人能解除。
 *   5. 完成標準三關：自測（測試全過＋附證據）→ AI 互審（不能自己審自己）→ 人工品管（只有真人能核准）。
 *   6. 紅線攔截：被 .claude 守衛擋下的破壞性動作（強推、刪分支、rm -rf…）記進活動紀錄，監控室看得到。
 *   7. 活動紀錄：每一筆改動都進雜湊鏈，改過一筆就對不上。
 */
(function (root) {
  'use strict';
  const str = v => String(v == null ? '' : v);
  function fnv(s) { let h = 0x811c9dc5; for (const ch of str(s)) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); }

  /* ---------- 來源（誠實標示） ---------- */
  const SOURCES = [
    { id: 'aban-202', name: '阿班（your.engineer.ben）202 篇深讀報告', status: '已讀報告', note: '報告本身只列分流與開源庫查證（星數、授權），不含各篇做法細節；星數、觀看、成效宣稱未逐項查證，不引用；付費課程跳過', used: '本檔七件事的選題' },
    { id: 'paperclip', name: 'paperclipai/paperclip（MIT）', status: '公開說明已讀', note: '只讀 README 方法層：組織層級、任務接目標、心跳喚醒、預算門檻與硬停、審核關卡、單據上鎖與前置相依、活動紀錄；未抄程式與文案', used: '目標對齊、領單上鎖、心跳、額度、完成關卡、活動紀錄' },
    { id: 'agent-monitor', name: 'whatsmyagentdoing、/myoffice、OpenJarvis、Duet 清待辦', status: '只讀到報告摘要', note: '原貼文與庫內容未逐一讀；只取「看得到每個代理正在做什麼、卡住要被發現」這一層，細節由工作室自行設計', used: '心跳與卡住偵測' },
    { id: 'aban-guard', name: 'hooks 防刪、完成標準三條、Codex 互審（報告摘要）', status: '只讀到報告摘要', note: '工作室早已有 tools/hooks/guard.mjs 紅線守衛；三條完成標準與互審改寫成本工作室版本（自測→AI 互審→人工品管）', used: '完成標準三關、紅線攔截' },
  ];

  /* ---------- 公司目標與員工 ---------- */
  const GOALS = [
    { id: 'G1', name: '手機玩起來順、手感不降級' },
    { id: 'G2', name: 'AI 伺服器工作區真的能用（查資料、分析、量化證據）' },
    { id: 'G3', name: '開放世界分區清楚、動線好走' },
    { id: 'G4', name: '量化研究只當證據層、每一步可追溯' },
    { id: 'G5', name: '原創作品（音樂、影片、海報），只學方法不抄' },
  ];
  // 分工照 2026-12-14 四方派工：Muse 協調巡檢、GPT Astra 前端視覺、Claude 深度實作與審閱、Duet 獨立驗收；Quan 決策與品管
  const STAFF = [
    { id: 'quan', name: 'Quan', kind: 'human', post: '決策・品管・行銷', reportsTo: null },
    { id: 'muse', name: 'Muse', kind: 'ai', post: '協調巡檢', reportsTo: 'quan' },
    { id: 'claude', name: 'Claude', kind: 'ai', post: '深度實作・審閱挑漏洞', reportsTo: 'muse' },
    { id: 'astra', name: 'GPT Astra', kind: 'ai', post: '前沿程式・前端視覺', reportsTo: 'muse' },
    { id: 'duet', name: 'Duet', kind: 'ai', post: '獨立驗收（不寫程式）', reportsTo: 'muse' },
  ];
  // 每日額度：單位是「額度點」，這裡是預設上限，Quan 可以在面板改；不是實際帳單數字
  const BUDGET = { claude: 100, astra: 100, muse: 60, duet: 40 };
  const WARN = 0.8, QUIET_MIN = 45;
  const STEPS = ['自測', 'AI 互審', '人工品管'];

  const staff = id => STAFF.find(s => s.id === id) || null;
  const isAi = id => (staff(id) || {}).kind === 'ai';
  const isHuman = id => (staff(id) || {}).kind === 'human';
  const tpeDay = now => { const t = Date.parse(now); return Number.isFinite(t) ? new Date(t + 8 * 3600e3).toISOString().slice(0, 10) : ''; };

  function emptyCompany() { return { tickets: [], beats: {}, spend: [], paused: {}, budget: { ...BUDGET }, log: [] }; }
  function clone(s) {
    const b = s && typeof s === 'object' ? s : emptyCompany();
    return { tickets: (b.tickets || []).map(t => ({ ...t, checks: (t.checks || []).slice(), blockers: (t.blockers || []).slice(), evidence: (t.evidence || []).slice() })),
      beats: { ...(b.beats || {}) }, spend: (b.spend || []).slice(-500), paused: { ...(b.paused || {}) }, budget: { ...BUDGET, ...(b.budget || {}) }, log: (b.log || []).slice(-400) };
  }
  function addLog(s, who, kind, text, now) { const prev = s.log.length ? s.log[s.log.length - 1].hash : '00000000'; const e = { who, kind, text: str(text).slice(0, 160), at: now, prev }; e.hash = fnv([prev, who, kind, e.text, now].join('|')); s.log.push(e); }
  function verifyLog(state) {
    const L = (state && state.log) || [];
    for (let i = 0; i < L.length; i++) { const e = L[i], prev = i ? L[i - 1].hash : '00000000'; if (e.prev !== prev || e.hash !== fnv([e.prev, e.who, e.kind, e.text, e.at].join('|'))) return { ok: false, broken: i }; }
    return { ok: true, broken: -1, length: L.length };
  }
  const fail = (state, why) => ({ ok: false, state, why });

  /* ---------- 1. 開單：一定要接到公司目標 ---------- */
  function goalOf(state, t, seen = new Set()) {
    if (!t || seen.has(t.id)) return null; seen.add(t.id);
    if (t.goal && GOALS.some(g => g.id === t.goal)) return t.goal;
    return t.parent ? goalOf(state, state.tickets.find(x => x.id === t.parent), seen) : null;
  }
  function openTicket(state, { title = '', goal = '', parent = '', blockers = [], owner = '', ref = '' } = {}, { now = '', by = 'quan' } = {}) {
    const s = clone(state), ti = str(title).trim(); if (!ti) return fail(state, '工作單要有標題');
    const id = 'T-' + String(s.tickets.length + 1).padStart(3, '0');
    const t = { id, title: ti.slice(0, 120), goal: str(goal), parent: str(parent), blockers: (blockers || []).map(str), owner: str(owner), ref: str(ref), status: '待領', lock: '', checks: [], evidence: [], at: now };
    if (t.parent && !s.tickets.some(x => x.id === t.parent)) return fail(state, `上層單 ${t.parent} 不存在`);
    if (t.blockers.some(b => !s.tickets.some(x => x.id === b))) return fail(state, '前置單不存在');
    s.tickets.push(t);
    if (!goalOf(s, t)) return fail(state, '沒對到公司目標：每張單都要接到 G1–G5（直接或經上層單）');
    addLog(s, by, '開單', `${id} ${t.title}（${goalOf(s, t)}）`, now); return { ok: true, state: s, ticket: t };
  }

  /* ---------- 2. 領單上鎖 ---------- */
  function checkout(state, id, who, { now = '' } = {}) {
    const s = clone(state), t = s.tickets.find(x => x.id === id); if (!t) return fail(state, '找不到這張單');
    if (!isAi(who)) return fail(state, '只有 AI 員工領實作單；真人負責品管與決策');
    if (s.paused[who]) return fail(state, `${staff(who).name} 已暫停：${s.paused[who].why}`);
    if (t.lock && t.lock !== who) return fail(state, `${staff(t.lock).name} 正在做，不能同時領`);
    if (t.status === '完成') return fail(state, '這張單已完成');
    const open = t.blockers.filter(b => (s.tickets.find(x => x.id === b) || {}).status !== '完成');
    if (open.length) return fail(state, `前置單還沒完成：${open.join('、')}`);
    t.lock = who; t.owner = who; t.status = '進行中'; s.beats[who] = { at: now, ticket: id, note: '領單' };
    addLog(s, who, '領單', id, now); return { ok: true, state: s };
  }
  function release(state, id, who, { now = '', next = '' } = {}) {
    const s = clone(state), t = s.tickets.find(x => x.id === id); if (!t || t.lock !== who) return fail(state, '只有領單的人能放單');
    if (!str(next).trim()) return fail(state, '放單要寫下一步，給接手的人');
    t.lock = ''; t.status = '待領'; t.handoff = str(next); addLog(s, who, '放單', `${id}；下一步 ${next}`, now); return { ok: true, state: s };
  }

  /* ---------- 3. 心跳與卡住偵測 ---------- */
  function beat(state, who, { now = '', ticket = '', note = '' } = {}) {
    if (!staff(who)) return fail(state, '不是公司員工');
    const s = clone(state); s.beats[who] = { at: now, ticket: str(ticket), note: str(note).slice(0, 80) }; return { ok: true, state: s };
  }
  function quiet(state, now, { quietMin = QUIET_MIN } = {}) {
    const s = clone(state), t = Date.parse(now); if (!Number.isFinite(t)) return [];
    return s.tickets.filter(x => x.lock && x.status === '進行中').map(x => { const b = s.beats[x.lock], last = b ? Date.parse(b.at) : NaN; return { id: x.id, who: x.lock, mins: Number.isFinite(last) ? Math.round((t - last) / 60e3) : Infinity }; })
      .filter(x => x.mins > quietMin).sort((a, b) => b.mins - a.mins);
  }

  /* ---------- 4. 每日額度：八成黃燈、用滿暫停 ---------- */
  function used(state, who, now) { const d = tpeDay(now); return clone(state).spend.filter(x => x.who === who && tpeDay(x.at) === d).reduce((a, x) => a + x.units, 0); }
  function charge(state, who, units, { now = '', ticket = '' } = {}) {
    if (!isAi(who)) return fail(state, '只記 AI 員工的額度');
    const u = Number(units); if (!(u > 0)) return fail(state, '額度點要大於 0');
    const s = clone(state); if (s.paused[who]) return fail(state, `${staff(who).name} 已暫停，不能再用額度`);
    s.spend.push({ who, units: u, at: now, ticket: str(ticket) });
    const cap = s.budget[who] || 0, tot = used(s, who, now);
    if (cap && tot >= cap) { s.paused[who] = { at: now, why: `今日額度用滿（${tot}/${cap}）`, day: tpeDay(now) }; s.tickets.forEach(t => { if (t.lock === who) { t.lock = ''; t.status = '待領'; t.handoff = '額度用滿自動放單'; } }); addLog(s, 'system', '暫停', `${who} 額度用滿 ${tot}/${cap}`, now); }
    return { ok: true, state: s, used: tot, cap, level: !cap ? '綠' : tot >= cap ? '紅' : tot >= cap * WARN ? '黃' : '綠' };
  }
  function resume(state, who, { by = '', now = '', cap = 0 } = {}) {
    if (!isHuman(by)) return fail(state, '只有真人能解除暫停');
    const s = clone(state); if (!s.paused[who]) return fail(state, '沒有被暫停');
    delete s.paused[who]; if (cap > 0) s.budget[who] = Math.round(cap); addLog(s, by, '解除暫停', `${who}${cap > 0 ? `，上限改 ${Math.round(cap)}` : ''}`, now); return { ok: true, state: s };
  }

  /* ---------- 5. 完成標準三關 ---------- */
  function submit(state, id, who, { now = '', pass = 0, failN = 0, skipped = 0, evidence = [] } = {}) {
    const s = clone(state), t = s.tickets.find(x => x.id === id); if (!t) return fail(state, '找不到這張單');
    if (t.lock !== who) return fail(state, '只有領單的人能送審');
    const ev = (evidence || []).map(str).filter(Boolean);
    if (!(pass > 0)) return fail(state, '自測：沒有跑測試，不能送審');
    if (failN > 0) return fail(state, `自測：還有 ${failN} 項失敗`);
    if (!ev.length) return fail(state, '自測：要附證據（測試輸出、截圖、PR 連結）');
    t.evidence = ev; t.checks = [{ step: '自測', by: who, ok: true, note: `${pass} 過、0 失敗${skipped ? `、${skipped} 略過` : ''}`, at: now }]; t.status = '等互審'; t.lock = '';
    addLog(s, who, '送審', `${id} 自測過（${pass}）`, now); return { ok: true, state: s };
  }
  function review(state, id, who, { now = '', ok = false, note = '' } = {}) {
    const s = clone(state), t = s.tickets.find(x => x.id === id); if (!t) return fail(state, '找不到這張單');
    if (t.status !== '等互審') return fail(state, '這張單還沒送審或已審過');
    if (!isAi(who)) return fail(state, '互審由另一位 AI 做；真人在下一關品管');
    if (who === t.owner) return fail(state, '不能自己審自己');
    if (!ok && !str(note).trim()) return fail(state, '退件要寫原因');
    t.checks.push({ step: 'AI 互審', by: who, ok: !!ok, note: str(note), at: now }); t.status = ok ? '等品管' : '退回';
    addLog(s, who, ok ? '互審通過' : '互審退件', `${id}${note ? '：' + note : ''}`, now); return { ok: true, state: s };
  }
  function approve(state, id, who, { now = '', ok = true, note = '' } = {}) {
    const s = clone(state), t = s.tickets.find(x => x.id === id); if (!t) return fail(state, '找不到這張單');
    if (!isHuman(who)) return fail(state, '人工品管只有真人能核准');
    if (t.status !== '等品管') return fail(state, '要先過自測與 AI 互審');
    t.checks.push({ step: '人工品管', by: who, ok: !!ok, note: str(note), at: now }); t.status = ok ? '完成' : '退回'; if (ok) t.doneAt = now;
    addLog(s, who, ok ? '品管核准' : '品管退件', id, now); return { ok: true, state: s };
  }
  function gateOf(t) { return STEPS.map(step => { const c = (t.checks || []).filter(x => x.step === step).pop(); return { step, ok: !!(c && c.ok), by: c ? c.by : '' }; }); }

  /* ---------- 6. 紅線攔截紀錄 ---------- */
  // 例子要和 tools/hooks/guard.mjs 實際擋的一致（測試會拿這些去跑守衛）
  const GUARD_EXAMPLES = ['git push --force origin claude/x', 'git push origin main', 'git branch -D claude/x', 'rm -rf /opt/ai-studio/dashboard', 'git reset --hard origin/main'];
  function blocked(state, who, cmd, why, { now = '' } = {}) { const s = clone(state); addLog(s, who, '紅線攔截', `${str(cmd).slice(0, 60)}｜${str(why).slice(0, 80)}`, now); return { ok: true, state: s }; }

  /* ---------- 7. 監控室總表 ---------- */
  function monitor(state, now) {
    const s = clone(state), q = quiet(s, now), chain = verifyLog(s), alerts = [];
    const people = STAFF.map(p => {
      const tk = s.tickets.find(t => t.lock === p.id), b = s.beats[p.id], cap = s.budget[p.id] || 0, u = p.kind === 'ai' ? used(s, p.id, now) : 0;
      const qs = q.find(x => x.who === p.id), pend = p.kind === 'human' ? s.tickets.filter(t => t.status === '等品管').length : 0;
      const status = s.paused[p.id] ? '暫停' : qs ? '可能卡住' : tk ? '工作中' : pend ? `待品管 ${pend}` : '待命';
      return { id: p.id, name: p.name, kind: p.kind, post: p.post, reportsTo: p.reportsTo, status, ticket: tk ? tk.id : '', lastBeat: b ? b.at : '', note: b ? b.note : '', used: u, cap, pct: cap ? Math.round(u / cap * 100) : 0 };
    });
    people.forEach(p => { if (p.status === '暫停') alerts.push({ level: '紅', text: `${p.name} 已暫停：${s.paused[p.id].why}（等真人解除）` }); else if (p.cap && p.pct >= WARN * 100) alerts.push({ level: '黃', text: `${p.name} 今日額度 ${p.pct}%` }); });
    q.forEach(x => alerts.push({ level: x.mins > QUIET_MIN * 3 ? '紅' : '黃', text: `${x.id} ${staff(x.who).name} ${Number.isFinite(x.mins) ? x.mins + ' 分鐘' : '一直'}沒回報，可能卡住` }));
    s.tickets.filter(t => t.status === '退回').forEach(t => alerts.push({ level: '黃', text: `${t.id} 被退回：${(t.checks[t.checks.length - 1] || {}).note || ''}` }));
    s.tickets.filter(t => t.status === '等品管').forEach(t => alerts.push({ level: '黃', text: `${t.id} 等 Quan 品管：${t.title}` }));
    const cut = s.log.filter(e => e.kind === '紅線攔截'); if (cut.length) alerts.push({ level: '黃', text: `紅線攔截 ${cut.length} 次（最近：${cut[cut.length - 1].text}）` });
    if (!chain.ok) alerts.push({ level: '紅', text: `活動紀錄第 ${chain.broken + 1} 筆對不上（被改過）` });
    const bad = s.tickets.filter(t => t.status === '完成' && !gateOf(t).every(g => g.ok)); bad.forEach(t => alerts.push({ level: '紅', text: `${t.id} 沒過完三關卻標完成` }));
    const goals = GOALS.map(g => { const L = s.tickets.filter(t => goalOf(s, t) === g.id); return { ...g, total: L.length, done: L.filter(t => t.status === '完成').length, open: L.filter(t => t.status !== '完成').length }; });
    const gates = [
      { name: '每張單接目標', ok: s.tickets.every(t => !!goalOf(s, t)) },
      { name: '一單一人', ok: new Set(s.tickets.filter(t => t.lock).map(t => t.id)).size === s.tickets.filter(t => t.lock).length },
      { name: '完成過三關', ok: !bad.length },
      { name: '活動紀錄鏈', ok: chain.ok },
    ];
    return { at: now, people, goals, gates, alerts, steps: STEPS.slice(), counts: { tickets: s.tickets.length, done: s.tickets.filter(t => t.status === '完成').length, review: s.tickets.filter(t => /等/.test(t.status)).length, blocked: cut.length },
      health: alerts.some(a => a.level === '紅') ? '紅' : alerts.length ? '黃' : '綠' };
  }

  // 範例：用工作室 12/14–12/15 真的在跑的事開單（PR 都還在等 Quan，所以停在「等品管」或「等決定」）
  function seed(now) {
    let s = emptyCompany(); const N = (title, goal, extra = {}) => { const r = openTicket(s, { title, goal, ...extra }, { now }); s = r.state; return r.ticket.id; };
    const run = (id, who, pass, ev) => { s = checkout(s, id, who, { now }).state; s = submit(s, id, who, { now, pass, evidence: ev }).state; };
    const a = N('手機效能自動降級（PR #135）', 'G1', { ref: 'PR #135' }); run(a, 'claude', 286, ['npm test 289 項 286 過 0 失敗 3 略過', '改前改後對照 實拍-1215']);
    const z = N('開放世界分區圖（PR #136，等 Quan 選）', 'G3', { ref: 'PR #136' });
    N('依分區搬移 Z1–Z5', '', { parent: z, blockers: [z] });
    N('總經簡報分頁＋股溜 73 篇對照（PR #137，等 Quan 選）', 'G4', { ref: 'PR #137' });
    const r = N('角色分工與行銷開案即配置（PR #138）', 'G2', { ref: 'PR #138' }); run(r, 'claude', 6, ['tests/division.test.mjs 6 項全過', 'studio validate 通過']);
    return s;
  }

  const SAVE_KEY = 'yuyu.studioCompany.v1';
  const API = { SOURCES, GOALS, STAFF, BUDGET, STEPS, WARN, QUIET_MIN, GUARD_EXAMPLES, SAVE_KEY, fnv, tpeDay, emptyCompany, goalOf, openTicket, checkout, release, beat, quiet, used, charge, resume,
    submit, review, approve, gateOf, blocked, verifyLog, monitor, seed };
  if (typeof module === 'object' && module.exports) module.exports = API;
  root.STUDIO_COMPANY_CORE = API;
})(typeof window !== 'undefined' ? window : globalThis);
