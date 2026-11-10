/* 任務協調＋角色心智循環
 * 任務是真的紀錄（存在共用資料層）：建立 → 拆解 → 分派 → 進行 → 等成果 → 完成／失敗 → 重試。
 * 大樓裡角色的工作狀態跟著任務走：被派到任務的人會照「觀察 → 目標 → 計畫 → 行動 → 結果 → 記憶」一步一步做給你看，
 * 找協作者討論（意見不同會說出來）、把東西交給上級。
 * 誠實邊界：角色在畫面裡的行動與台詞是依角色設定與狀態機產生的「模擬」，不是真人意識，也不會自己生出成果檔。
 * 真正的成果由你或 Claude 做完後按「交付成果」填進來，所以模擬最多只會走到「等成果」，不會自己把任務標成完成。
 */
(function () {
'use strict';
const HUB = window.HUB; if (!HUB) return;
const DATA = window.__HUB_DATA__ || { roles: {} };
const ST = { todo: '待辦', doing: '進行中', review: '等成果', done: '完成', failed: '失敗' };
const PHASES = ['observe', 'goal', 'plan', 'work', 'consult', 'refine', 'handover'];
const PHASE_NAME = { observe: '觀察', goal: '目標', plan: '計畫', work: '行動', consult: '協作', refine: '修改', handover: '交件' };

const list = () => HUB.get('tasks', []);
const find = id => list().find(t => t.id === id);
function save(t, ev = 'task:changed') { t.updatedAt = HUB.taipeiNow().stamp; HUB.set('tasks', list()); HUB.emit(ev, t); }
function addLog(t, who, text, sim) { t.log.unshift({ at: HUB.taipeiNow().stamp, who, text, sim: !!sim }); if (t.log.length > 80) t.log.length = 80; }
const roleName = id => (DATA.roles[id] && DATA.roles[id].name) || id || '未指派';

function create(o) {
  const title = String(o.title || '').trim(); if (!title) return null;
  const t = { id: HUB.uid('t'), title, detail: String(o.detail || '').trim(), status: 'todo', assignee: o.assignee || '', helpers: (o.helpers || []).filter(h => h && h !== o.assignee),
    subs: [], phase: 0, result: '', failWhy: '', retries: 0, log: [], createdAt: HUB.taipeiNow().stamp, updatedAt: '', source: o.source || 'user' };
  addLog(t, '你', '建立任務' + (t.assignee ? `，派給${roleName(t.assignee)}` : ''));
  list().unshift(t); save(t, 'task:created'); HUB.log('task', `建立任務「${t.title}」`, { task: t.id });
  return t;
}
function progress(t) {
  if (t.status === 'done') return 100;
  const sub = t.subs.length ? t.subs.filter(s => s.done).length / t.subs.length : null;
  const sim = Math.min(t.phase, PHASES.length) / PHASES.length;
  return Math.round((sub == null ? sim : (sub * 0.6 + sim * 0.4)) * 90);   // 沒交付成果前最多 90%
}
const api = {
  ST, PHASES, PHASE_NAME, list, find, create, progress, roleName,
  assign(id, role, helpers) { const t = find(id); if (!t) return; t.assignee = role || ''; if (helpers) t.helpers = helpers.filter(h => h && h !== role); addLog(t, '你', `派給${roleName(role)}` + (t.helpers.length ? `，協作：${t.helpers.map(roleName).join('、')}` : '')); save(t); },
  start(id) { const t = find(id); if (!t || !t.assignee) return false; t.status = 'doing'; addLog(t, '你', '開始'); save(t); HUB.log('task', `「${t.title}」開始，負責：${roleName(t.assignee)}`, { task: t.id }); rt.delete(t.id); return true; },
  pause(id) { const t = find(id); if (!t) return; t.status = 'todo'; addLog(t, '你', '暫停'); save(t); },
  addSub(id, text) { const t = find(id); text = String(text || '').trim(); if (!t || !text) return; t.subs.push({ id: HUB.uid('s'), text, done: false }); addLog(t, '你', `拆出步驟：${text}`); save(t); },
  toggleSub(id, sid) { const t = find(id); const s = t && t.subs.find(x => x.id === sid); if (!s) return; s.done = !s.done; addLog(t, '你', `${s.done ? '完成' : '重開'}步驟：${s.text}`); save(t); },
  deliver(id, result) { const t = find(id); result = String(result || '').trim(); if (!t || !result) return false; t.result = result; t.status = 'done'; addLog(t, '你', '交付成果，任務完成'); save(t); HUB.log('task', `「${t.title}」完成`, { task: t.id });
    [t.assignee, ...t.helpers].filter(Boolean).forEach(r => mem.add(r, '結果', `「${t.title}」完成了。成果：${result.slice(0, 60)}`, t.id)); celebrate(t); return true; },
  fail(id, why) { const t = find(id); if (!t) return; t.status = 'failed'; t.failWhy = String(why || '').trim() || '沒有寫原因'; addLog(t, '你', `標記失敗：${t.failWhy}`); save(t); HUB.log('task', `「${t.title}」失敗：${t.failWhy}`, { task: t.id });
    if (t.assignee) mem.add(t.assignee, '結果', `「${t.title}」沒成功：${t.failWhy}。下次先避開這個坑。`, t.id); },
  retry(id) { const t = find(id); if (!t) return; t.retries++; t.status = t.assignee ? 'doing' : 'todo'; t.phase = 0; addLog(t, '你', `第 ${t.retries} 次重試（上次失敗原因：${t.failWhy}）`); t.failWhy = ''; save(t); rt.delete(t.id); },
  remove(id) { const i = list().findIndex(t => t.id === id); if (i < 0) return; const [t] = list().splice(i, 1); HUB.set('tasks', list()); HUB.emit('task:removed', t); },
  brief(id) {   // 給 Claude 的派工文字：把看板上的任務帶去對話裡真的做
    const t = find(id); if (!t) return '';
    return [`請幫我完成這個任務（來自餘裕之境任務看板）：`, `任務：${t.title}`, t.detail ? `說明：${t.detail}` : '', t.assignee ? `負責角色：${roleName(t.assignee)}` : '', t.helpers.length ? `協作角色：${t.helpers.map(roleName).join('、')}` : '',
      t.subs.length ? '步驟：\n' + t.subs.map(s => `- [${s.done ? 'x' : ' '}] ${s.text}` ).join('\n') : '', t.failWhy ? `上次失敗原因：${t.failWhy}` : '', '做完請給我可以貼回看板「交付成果」的一段結果（含檔案或連結）。'].filter(Boolean).join('\n');
  },
};

/* 角色記憶：可以看、改、刪。來源分清楚：sim＝大樓裡模擬出來的；user＝你寫的；fact＝真實事件（交付、失敗） */
const mem = {
  of: id => HUB.get('mem.' + id, []),
  add(id, kind, text, task, src) { if (!id) return; const a = mem.of(id).slice(); a.unshift({ id: HUB.uid('m'), at: HUB.taipeiNow().stamp, kind, text, task: task || '', src: src || (kind === '結果' ? 'fact' : 'sim') }); if (a.length > 80) a.length = 80; HUB.set('mem.' + id, a); },
  edit(id, mid, text) { const a = mem.of(id).slice(); const m = a.find(x => x.id === mid); if (!m) return; m.text = String(text).trim(); m.edited = HUB.taipeiNow().stamp; HUB.set('mem.' + id, a); },
  remove(id, mid) { HUB.set('mem.' + id, mem.of(id).filter(x => x.id !== mid)); },
  clear(id) { HUB.set('mem.' + id, []); },
};
api.mem = mem;

/* ===== 大樓裡的可見行動 ===== */
const rt = new Map();   // 任務在這次開啟期間的暫時狀態（下一步時間、提醒過沒）
let O = null, H = null;
const doll = id => H && H.byId(id);
const card = id => DATA.roles[id] || {};
const pick = a => a[Math.floor(Math.random() * a.length)];
function gap() { const lv = HUB.get('settings.autonomy', 'normal'); return lv === 'active' ? 8 + Math.random() * 8 : 20 + Math.random() * 18; }

function step(t) {
  const lv = HUB.get('settings.autonomy', 'normal'); if (lv === 'quiet') return;
  const a = doll(t.assignee); if (!a) return;
  const r = rt.get(t.id) || { next: 0 }; rt.set(t.id, r);
  const tn = H.now(); if (tn < r.next) return;
  if (a.hidden || !H.onDuty(a)) { if (!r.offNoted) { r.offNoted = true; addLog(t, a.role.name, '下班了，上班時間再繼續', true); save(t); } r.next = tn + 30; return; }
  if (!H.isFree(a)) { r.next = tn + 4; return; }
  r.offNoted = false;
  const ph = PHASES[t.phase], c = card(t.assignee), nm = a.role.name, where = O.whereOf(a);
  const note = (kind, text) => { addLog(t, nm, `〔${kind}〕${text}`, true); mem.add(t.assignee, kind, text, t.id); };
  const next = () => { t.phase++; save(t); r.next = H.now() + gap(); };
  if (ph === 'observe') {
    const near = O.dolls.filter(d => d !== a && !d.hidden && d.fi === a.fi).length;
    O.setState(a, 'x-think', { dest: { stay: true }, say: '', note: `接到任務「${t.title}」` });
    H.speak(a, c.asks ? `${c.asks}` : '先看清楚要做什麼。', 'think');
    note('觀察', `${H.hm()} 在${where}接到「${t.title}」。這層還有 ${near} 位同事，${H.ENV.period}。`);
    H.feed(`【任務】${nm}接到「${t.title}」`, a);
    return next();
  }
  if (ph === 'goal') {
    const g = t.subs.find(s => !s.done);
    H.speak(a, g ? `先做「${g.text.slice(0, 14)}」。` : `目標：把「${t.title.slice(0, 12)}」做出來。`);
    note('目標', g ? `先完成步驟「${g.text}」` : `把「${t.title}」做出第一版${c.values ? `，守住${c.values}` : ''}`);
    return next();
  }
  if (ph === 'plan') {
    O.setState(a, 'whiteboard', { say: '', note: `規劃「${t.title}」` });
    const steps = t.subs.length ? t.subs.map(s => s.text).join(' → ') : `自己先做 → ${t.helpers.length ? '找' + t.helpers.map(roleName).join('、') + '對一下 → ' : ''}交給${roleName(c.sup) === c.sup || !c.sup ? '你' : roleName(c.sup)}看`;
    a.onArrive = () => H.speak(a, c.ability ? `該用「${c.ability.name}」了。` : '照這個順序來。');
    note('計畫', steps);
    return next();
  }
  if (ph === 'work' || ph === 'refine') {
    O.setState(a, ph === 'work' ? 'focus' : pick(['focus', 'x-idea']), { say: '', note: `${ph === 'work' ? '做' : '修改'}任務「${t.title}」` });
    note('行動', ph === 'work' ? `回座位動手做「${t.title}」` : `照討論的意見修改`);
    return next();
  }
  if (ph === 'consult') {
    const hs = t.helpers.map(doll).filter(b => b && H.isFree(b));
    if (!t.helpers.length) return next();
    if (!hs.length) { if ((r.waited = (r.waited || 0) + 1) > 6) { note('行動', `想找${t.helpers.map(roleName).join('、')}討論，但對方都在忙，先自己往下做`); r.waited = 0; return next(); } r.next = tn + 6; return; }
    const b = hs[0], cb = card(b.role.id), ev = H.joinEvent([a, b], 'talk', 60);
    b.plan = []; b.moving = false;
    const sp = b.body.position, front = H.P(sp.x + Math.sin(b.heading) * 1.25, sp.z + Math.cos(b.heading) * 1.25);
    O.setState(a, 'x-think', { dest: { fi: b.fi, pt: front, heading: b.heading + Math.PI }, say: '', note: `找${b.role.name}討論「${t.title}」` });
    const dissent = (cb.argues || []).includes(t.assignee) || (c.argues || []).includes(b.role.id) || (cb.canDissent && Math.random() < 0.35);
    a.onArrive = () => {
      if (ev.done) return;
      O.setState(b, 'x-idea', { dest: { stay: true }, say: '', note: `${nm}來討論「${t.title}」` });
      const lines = [[a, `「${t.title.slice(0, 12)}」想聽你的看法。`]];
      if (dissent) { lines.push([b, `我有不同看法。${cb.values ? cb.values + '比較重要。' : '這樣會出問題。'}`, 'shout']); lines.push([a, c.values ? `我在意的是${c.values}。` : '那我們各退一步。']); lines.push([b, cb.saysNo ? `只要不是${cb.saysNo.slice(0, 14)}就行。` : '好，折衷。']); }
      else { lines.push([b, cb.asks ? `先問一句：${cb.asks}` : '可以，我補一點。']); lines.push([a, '有道理，我加進去。']); }
      lines.forEach(([d, s, bb], i) => H.after(i * 3.2, () => { if (!ev.done) H.speak(d, s, bb || ''); }));
      H.after(lines.length * 3.2 + 1, () => {
        H.endEvent(ev);
        const what = dissent ? `${b.role.name}提出異議（${cb.values || '有不同判斷'}），兩人折衷` : `${b.role.name}補充了意見`;
        addLog(t, `${nm}＋${b.role.name}`, `〔協作〕${what}`, true);
        mem.add(t.assignee, '協作', `為「${t.title}」找${b.role.name}討論：${what}`, t.id);
        mem.add(b.role.id, '協作', `${nm}為「${t.title}」來找我，${dissent ? '我提了異議' : '我補了意見'}`, t.id);
        H.feed(`【協作】${nm}和${b.role.name}討論「${t.title}」${dissent ? '（有異議）' : ''}`, a);
        t.collab = (t.collab || 0) + 1; save(t);
      });
    };
    t.phase++; save(t); r.next = H.now() + 26 + gap(); return;
  }
  if (ph === 'handover') {
    const sup = c.sup && doll(c.sup);
    const done = withSup => {
      t.status = 'review'; t.phase = PHASES.length;
      addLog(t, nm, `〔結果〕${withSup ? `交給${withSup}看過了。` : ''}大樓裡的流程走完，等真正的成果交付`, true);
      mem.add(t.assignee, '結果', `「${t.title}」我這邊的流程走完了，等成果交付`, t.id, 'sim');
      H.feed(`【任務】「${t.title}」等成果`, a); save(t);
    };
    if (!sup || !H.isFree(sup)) { O.setState(a, 'stretch', { note: `「${t.title}」做完一輪` }); return done(''); }
    const ev = H.joinEvent([a, sup], 'handover', 40); sup.plan = []; sup.moving = false;
    const sp = sup.body.position, front = H.P(sp.x + Math.sin(sup.heading) * 1.25, sp.z + Math.cos(sup.heading) * 1.25);
    O.setState(a, 'hand-over', { dest: { fi: sup.fi, pt: front, heading: sup.heading + Math.PI }, say: '', note: `把「${t.title}」交給${sup.role.name}` });
    a.onArrive = () => { if (ev.done) return; H.speak(a, `「${t.title.slice(0, 10)}」第一版，請過目。`); H.after(2.8, () => { if (!ev.done) H.speak(sup, '收到，等正式成果一起看。'); }); H.after(5.5, () => { H.endEvent(ev); done(sup.role.name); }); };
    t.phase = PHASES.length - 1 + 0.5; r.next = H.now() + 60; save(t); return;
  }
}
function celebrate(t) { const a = doll(t.assignee); if (a && H.isFree(a)) { O.setState(a, pick(['highest-praise', 'sparkle', 'stamp-fist']), { dest: { stay: true }, note: `「${t.title}」完成！` }); H.feed(`【任務】「${t.title}」完成`, a); } }

function boot() {
  O = window.__office; H = window.__hub; if (!O || !H) return;
  setInterval(() => { try { list().filter(t => t.status === 'doing' && Number.isInteger(t.phase) && t.phase < PHASES.length).forEach(step); } catch (e) { console.error('[hub] 任務循環', e); } }, 1500);
  /* 卡在交件途中（事件被打斷）超過時間：退回交件這一步重來 */
  setInterval(() => list().forEach(t => { if (t.status === 'doing' && !Number.isInteger(t.phase)) { const r = rt.get(t.id); if (!r || H.now() > r.next) { t.phase = PHASES.length - 1; save(t); } } }), 5000);
}
if (window.__hub) boot(); else addEventListener('office-ready', boot);
HUB.tasks = api;
})();
