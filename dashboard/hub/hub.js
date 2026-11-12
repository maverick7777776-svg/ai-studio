/* 「指南」抽屜：功能地圖、用途搜尋、任務看板、角色卡、作品庫、設定與備份；外加電影導覽與效能檢查。
 * 預設關閉，不擋畫面。所有資料來自 hub/data.js（repo 的真實紀錄）、hub/layout.js（座標表與功能卡）、hub/store.js（你的資料）。
 */
(function () {
'use strict';
const HUB = window.HUB, L = window.HUB_LAYOUT, DATA = window.__HUB_DATA__ || { roles: {}, works: [], proposals: [], runs: [], chronicle: [], projects: [] };
if (!HUB || !L) return;
let O, H, FLOORS;
const $ = (s, r = document) => r.querySelector(s);
const e = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const stChip = k => { const s = L.STATUS[k] || L.STATUS.scene; return `<span class="st" style="--c:${s.c}">${e(s.n.split('（')[0])}</span>`; };
const batchTxt = z => z.batch && z.st === 'build' ? `第 ${z.batch} 批升級` : '';
const rname = id => (DATA.roles[id] && DATA.roles[id].name) || id;
const reduced = () => { const m = HUB.get('settings.motion', 'auto'); return m === 'low' || (m === 'auto' && matchMedia('(prefers-reduced-motion: reduce)').matches); };
function toast(msg, ms = 2600) { let t = $('#hubToast'); if (!t) { t = document.createElement('div'); t.id = 'hubToast'; t.setAttribute('role', 'status'); document.body.appendChild(t); } t.textContent = msg; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => (t.hidden = true), ms); }

/* ============ 抽屜骨架 ============ */
const TABS = [['map', '地圖'], ['tasks', '任務'], ['roles', '角色'], ['works', '作品'], ['settings', '設定']];
const ui = { tab: 'map', room: null, role: null, seg: 'board', q: '', worksFav: false, roleQ: '' };
let root, body, btn, search;
function build() {
  btn = document.createElement('button'); btn.id = 'hubBtn'; btn.textContent = '指南'; btn.title = '功能地圖、搜尋、任務、角色、作品、設定（按 G）'; btn.setAttribute('aria-expanded', 'false');
  btn.onclick = () => toggle();
  $('.hud').appendChild(btn);
  root = document.createElement('section'); root.id = 'hub'; root.hidden = true; root.setAttribute('aria-label', '指南');
  root.innerHTML = `<div class="hd"><input id="hubQ" type="search" placeholder="想做什麼？例如：我想看今天菜單" aria-label="搜尋功能、房間、角色" autocomplete="off"><button class="btn x" data-act="close" aria-label="關閉指南">✕</button></div>
    <div class="tabs" role="tablist">${TABS.map(([k, n]) => `<button role="tab" data-tab="${k}">${n}</button>`).join('')}</div><div class="bd" id="hubBd"></div>`;
  document.body.appendChild(root);
  body = $('#hubBd'); search = $('#hubQ');
  search.addEventListener('input', () => { ui.q = search.value.trim(); render(); });
  root.addEventListener('click', onClick);
  root.addEventListener('change', onChange);
  root.addEventListener('submit', ev => { ev.preventDefault(); onSubmit(ev.target); });
  addEventListener('keydown', ev => {
    if (/INPUT|TEXTAREA|SELECT/.test(ev.target.tagName)) { if (ev.key === 'Escape') ev.target.blur(); return; }
    if (ev.key === 'g' || ev.key === 'G') toggle();
    if (ev.key === 'Escape' && !root.hidden) toggle(false);
  });
  ['tasks', 'mem', 'feedback', 'proposals', 'settings'].forEach(k => HUB.on('store:' + k, () => { if (!root.hidden && !typing()) render(); }));
  HUB.on('cloud', () => { if (!root.hidden && ui.tab === 'settings') render(); });
}
const typing = () => { const a = document.activeElement; return a && root.contains(a) && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && a !== search; };
function toggle(on) {
  on = on == null ? root.hidden : on; root.hidden = !on; document.body.classList.toggle('hub-open', on); btn.classList.toggle('on', on); btn.setAttribute('aria-expanded', String(on));
  if (on) { hideTip(); render(); }
}
function go(tab, extra) { Object.assign(ui, { tab, q: '' }, extra || {}); search.value = ''; if (root.hidden) toggle(true); else render(); }
function render() {
  root.querySelectorAll('.tabs button').forEach(b => { const on = !ui.q && b.dataset.tab === ui.tab; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); });
  const keep = body.scrollTop, sig = ui.q + '|' + ui.tab + '|' + ui.room + '|' + ui.role + '|' + ui.seg;
  body.innerHTML = ui.q ? vSearch() : ({ map: vMap, tasks: vTasks, roles: vRoles, works: vWorks, settings: vSettings }[ui.tab])();
  body.scrollTop = render.sig === sig ? keep : 0; render.sig = sig;
}

/* ============ 地圖 ============ */
const fiOf = tag => FLOORS.findIndex(f => f.tag === tag);
function roomById(id) { for (let fi = 0; fi < FLOORS.length; fi++) { const r = FLOORS[fi].rooms.find(x => x.id === id); if (r) return { r, fi, f: FLOORS[fi] }; } return null; }
function vMap() {
  if (ui.room) return vRoom(ui.room);
  const used = new Set(FLOORS.flatMap(f => f.rooms.map(r => (L.ZONES[r.id] || {}).st || 'scene')));
  let h = `<div class="row" style="margin-bottom:8px"><button class="btn pri" data-act="tour">▶ 電影導覽</button><button class="btn" data-act="whole">看整棟</button><button class="btn" data-act="cut">${O.LAYOUT.mode === 'ext' ? '剖面' : '外觀'}</button></div>
    <div class="legend">${[...used].map(k => `<span style="--c:${L.STATUS[k].c}"><i></i>${e(L.STATUS[k].n.split('（')[0])}</span>`).join('')}</div>`;
  for (let fi = FLOORS.length - 1; fi >= 0; fi--) {
    const f = FLOORS[fi];
    h += `<div class="fl-row"><button class="fl-tag" data-act="floor" data-fi="${fi}" title="前往 ${e(f.tag)}">${e(f.tag)}</button><div><div class="fl-name">${e(f.name)}</div><div class="rooms">${f.rooms.map(r => { const z = L.ZONES[r.id] || {}; return `<button class="rm" data-act="room" data-id="${e(r.id)}" style="--c:${(L.STATUS[z.st] || L.STATUS.scene).c}"><i></i>${e(r.name)}</button>`; }).join('')}</div></div></div>`;
  }
  h += `<h4>園區預定地</h4><p class="mu">主樓旁邊預定加蓋的建築。位置與尺寸已定在座標表，外觀要等設計圖給你看過才蓋。</p>`;
  h += L.CAMPUS.map(c => `<div class="it"><div class="row"><b>${e(c.name)}</b>${stChip(c.status)}<span class="mu">第 ${c.batch} 批</span></div><div class="mu">${e(c.use)}</div><div class="mu">${c.floors ? c.floors + ' 層・' : ''}${c.w}×${c.d} 公尺・${e(c.link)}</div></div>`).join('');
  h += `<h4>動線</h4><p class="mu">${e(L.MAIN.flow)}。${e(L.MAIN.core.elevator.note)}。</p>`;
  return h;
}
function vRoom(id) {
  const x = roomById(id); if (!x) { ui.room = null; return vMap(); }
  const z = L.ZONES[id] || { cat: '空間', use: '', how: '', st: 'scene' }, r = x.r;
  const people = (O.dolls || []).filter(d => d.home && d.home.fi === x.fi && r.roles && r.roles.includes(d.role.id));
  const here = (O.dolls || []).filter(d => !d.hidden && d.fi === x.fi && d.body.position.x >= r.x0 && d.body.position.x <= r.x1 && d.body.position.z >= r.z0 && d.body.position.z <= r.z1);
  const entry = `${x.f.tag} 走廊${r.row === 'back' ? '北側' : '南側'}，房門朝走廊；搭東側電梯到 ${x.f.tag}`;
  return `<button class="btn sm" data-act="back">← 回地圖</button>
    <h3 style="margin-top:8px">${e(r.name)}</h3><div class="row"><span class="chip">${e(x.f.tag)} ${e(x.f.name)}</span><span class="chip t">${e(z.cat)}</span>${stChip(z.st)}${batchTxt(z) ? `<span class="mu">${batchTxt(z)}</span>` : ''}</div>
    <dl class="kv"><dt>用途</dt><dd>${e(z.use)}</dd><dt>怎麼用</dt><dd>${e(z.how)}</dd>${z.quick ? `<dt>快速開始</dt><dd>${e(z.quick)}</dd>` : ''}${z.in ? `<dt>輸入</dt><dd>${e(z.in)}</dd>` : ''}${z.out ? `<dt>輸出</dt><dd>${e(z.out)}</dd>` : ''}
    <dt>入口</dt><dd>${e(entry)}</dd><dt>大小</dt><dd>${r.w.toFixed(1)}×${r.d.toFixed(1)} 公尺</dd>${z.depts ? `<dt>聯動部門</dt><dd>${z.depts.map(e).join('、')}</dd>` : ''}
    <dt>連接狀態</dt><dd>${e((L.STATUS[z.st] || L.STATUS.scene).n)}</dd></dl>
    <div class="row"><button class="btn pri" data-act="goroom" data-id="${e(id)}">前往這裡</button>${z.href ? `<a class="btn" href="${e(z.href)}">${e(z.quick || '開啟')}</a>` : ''}</div>
    ${people.length ? `<h4>座位在這裡</h4><div class="row">${people.map(d => `<button class="btn sm" data-act="role" data-id="${e(d.role.id)}">${e(d.role.name)}・${e(d.role.post)}</button>`).join('')}</div>` : ''}
    <h4>現在在這裡的人</h4>${here.length ? `<div class="row">${here.map(d => `<button class="btn sm" data-act="role" data-id="${e(d.role.id)}">${e(d.role.name)}</button>`).join('')}</div>` : '<p class="mu">現在沒有人。</p>'}`;
}

/* ============ 搜尋：說出想做的事，直接帶你去 ============ */
const STOP = /我想要|我想|我要|想要|請問|請|幫我|如何|怎麼|怎樣|哪裡|在哪|可以|能不能|一下|看看|有沒有|的|嗎|呢|去|看|找|做|用/g;
function score(q, hay) {
  hay = hay.toLowerCase(); q = q.toLowerCase(); let s = 0;
  if (hay.includes(q)) s += 12;
  const core = q.replace(STOP, '').trim() || q;
  if (core.length >= 2 && hay.includes(core)) s += 10;
  for (const w of core.split(/\s+/)) { if (w.length >= 2 && hay.includes(w)) s += 5; for (let i = 0; i < w.length - 1; i++) if (/[^\x00-\x7f]/.test(w[i]) && hay.includes(w.slice(i, i + 2))) s += 2.5; }
  return s;
}
function searchAll(q) {
  const out = [];
  FLOORS.forEach((f, fi) => f.rooms.forEach(r => { const z = L.ZONES[r.id] || {}; const s = score(q, [r.name, z.cat, z.use, z.how, z.kw, f.name, f.tag].join(' ')) + (score(q, r.name + ' ' + (z.kw || '')) > 0 ? 2 : 0); if (s >= 4.5) out.push({ s, kind: '房間', title: `${f.tag} ${r.name}`, sub: z.use, st: z.st || 'scene', batch: z, act: 'room', id: r.id }); }));
  L.FEATURES.forEach(x => { const s = score(q, [x.name, x.use, x.kw].join(' ')) * 1.15; if (s >= 4.5) out.push({ s, kind: '功能', title: x.name, sub: x.use + (x.note ? `（${x.note}）` : ''), st: x.st, batch: x, act: 'feat', id: x.id }); });
  L.CAMPUS.forEach(c => { const s = score(q, c.name + ' ' + c.use); if (s >= 4.5) out.push({ s, kind: '園區', title: c.name, sub: c.use, st: c.status, batch: c, act: 'tabmap' }); });
  Object.entries(DATA.roles).forEach(([id, r]) => { const s = score(q, [r.name, r.post, (r.competencies || []).join(' '), (r.duties || []).join(' '), r.ability ? r.ability.name : ''].join(' ')); if (s >= 5) out.push({ s: s * 0.9, kind: '角色', title: `${r.name}・${r.post}`, sub: (r.duties || [])[0] || r.motto, act: 'role', id }); });
  DATA.works.forEach((w, i) => { const s = score(q, w.title + ' ' + w.note); if (s >= 5) out.push({ s: s * 0.8, kind: '作品', title: w.title, sub: `${rname(w.role)}・${w.date}`, act: 'tabworks' }); });
  HUB.tasks.list().forEach(t => { const s = score(q, t.title + ' ' + t.detail); if (s >= 5) out.push({ s: s * 0.9, kind: '任務', title: t.title, sub: HUB.tasks.ST[t.status], act: 'tabtasks' }); });
  return out.sort((a, b) => b.s - a.s).slice(0, 14);
}
function vSearch() {
  const rs = searchAll(ui.q);
  if (!rs.length) return `<div class="empty">找不到「${e(ui.q)}」。<br>試試：今天菜單、製作角色、音量、任務、備份、簡報、金融。</div>`;
  return `<p class="mu">找到 ${rs.length} 個地方。點一下直接過去。</p>` + rs.map(r => `<button class="it click" data-act="hit" data-kind="${r.act}" data-id="${e(r.id || '')}"><div class="row"><span class="chip t">${r.kind}</span><b>${e(r.title)}</b>${r.st ? stChip(r.st) : ''}${r.batch && batchTxt(r.batch.st ? r.batch : { st: r.batch.status, batch: r.batch.batch }) ? `<span class="mu">${batchTxt(r.batch.st ? r.batch : { st: r.batch.status, batch: r.batch.batch })}</span>` : ''}</div><div class="mu">${e(r.sub || '')}</div></button>`).join('');
}

/* ============ 任務 ============ */
function roleOptions(sel, blank) { const by = {}; Object.entries(DATA.roles).forEach(([id, r]) => (by[r.dept] = by[r.dept] || []).push([id, r])); const dn = id => (H.DEPTS.find(d => d.id === id) || {}).name || id;
  return (blank ? `<option value="">${blank}</option>` : '') + Object.entries(by).map(([d, a]) => `<optgroup label="${e(dn(d))}">${a.map(([id, r]) => `<option value="${e(id)}"${id === sel ? ' selected' : ''}>${e(r.name)}・${e(r.post)}</option>`).join('')}</optgroup>`).join(''); }
function vTasks() {
  const seg = [['board', '看板'], ['proposals', '提案'], ['runs', '工作室紀錄'], ['story', '編年史']];
  let h = `<div class="seg">${seg.map(([k, n]) => `<button data-act="seg" data-k="${k}" class="${ui.seg === k ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  if (ui.seg === 'proposals') return h + vProposals();
  if (ui.seg === 'runs') return h + vRuns();
  if (ui.seg === 'story') return h + vStory();
  const T = HUB.tasks, all = T.list();
  h += `<details class="it"${all.length ? '' : ' open'}><summary><span class="ti">＋ 建立任務</span></summary><form class="f" data-form="newtask">
      <input name="title" placeholder="要做什麼？" required maxlength="80" aria-label="任務名稱"><textarea name="detail" placeholder="說明、要求、交付格式（可不填）" aria-label="任務說明"></textarea>
      <select name="assignee" aria-label="負責角色">${roleOptions('', '負責角色（先不指定）')}</select><select name="helper" aria-label="協作角色">${roleOptions('', '協作角色（可不選）')}</select>
      <button class="btn pri">建立</button></form></details>`;
  if (!all.length) return h + `<div class="empty">還沒有任務。建立一個並派給角色，他會在大樓裡一步一步做給你看。</div>`;
  const lv = HUB.get('settings.autonomy', 'normal');
  if (lv === 'quiet' && all.some(t => t.status === 'doing')) h += `<div class="note">角色主動程度是「安靜待命」，進行中的任務先不會有動作。到「設定」可以調整。</div>`;
  for (const k of ['doing', 'review', 'todo', 'failed', 'done']) {
    const ts = all.filter(t => t.status === k); if (!ts.length) continue;
    h += `<h4>${T.ST[k]}（${ts.length}）</h4>` + ts.map(vTask).join('');
  }
  return h + `<div class="note">角色在大樓裡的行動與台詞是依角色設定產生的模擬（標「模擬」），不會自己生出成果。真正的成果由你或 Claude 做完後按「交付成果」。</div>`;
}
function vTask(t) {
  const T = HUB.tasks, p = T.progress(t), ph = t.status === 'doing' ? T.PHASE_NAME[T.PHASES[Math.min(Math.floor(t.phase), T.PHASES.length - 1)]] : '';
  const open = ui.openTask === t.id ? ' open' : '';
  return `<details class="it" data-task="${t.id}"${open}><summary><span class="ti">${e(t.title)}</span>${ph ? `<span class="chip sim">${ph}</span>` : ''}<span class="mu">${p}%</span></summary>
    <div class="bar"><i style="width:${p}%"></i></div>
    <div class="mu">${t.assignee ? `負責：<button class="btn sm" data-act="role" data-id="${e(t.assignee)}">${e(rname(t.assignee))}</button>` : '還沒派人'}${t.helpers.length ? `　協作：${t.helpers.map(x => `<button class="btn sm" data-act="role" data-id="${e(x)}">${e(rname(x))}</button>`).join(' ')}` : ''}${t.retries ? `　已重試 ${t.retries} 次` : ''}</div>
    ${t.detail ? `<p>${e(t.detail)}</p>` : ''}${t.failWhy ? `<p style="color:var(--red)">失敗原因：${e(t.failWhy)}</p>` : ''}${t.result ? `<p><b>成果：</b>${e(t.result)}</p>` : ''}
    ${t.subs.map(s => `<label class="sub"><input type="checkbox" data-act="sub" data-id="${t.id}" data-sid="${s.id}"${s.done ? ' checked' : ''}${t.status === 'done' ? ' disabled' : ''}><span>${e(s.text)}</span></label>`).join('')}
    ${t.status !== 'done' ? `<form class="f" data-form="sub" data-id="${t.id}"><input name="text" placeholder="拆出一個步驟，按 Enter" maxlength="80" aria-label="新增步驟"></form>
    ${!t.assignee || t.status === 'todo' ? `<form class="f" data-form="assign" data-id="${t.id}"><select name="assignee" aria-label="負責角色">${roleOptions(t.assignee, '負責角色')}</select><select name="helper" aria-label="協作角色">${roleOptions(t.helpers[0] || '', '協作角色（可不選）')}</select><button class="btn sm">指派</button></form>` : ''}` : ''}
    <div class="row" style="margin-top:6px">
      ${t.status === 'todo' ? `<button class="btn pri sm" data-act="tstart" data-id="${t.id}"${t.assignee ? '' : ' disabled title="先指派負責角色"'}>開始</button>` : ''}
      ${t.status === 'doing' ? `<button class="btn sm" data-act="tpause" data-id="${t.id}">暫停</button>` : ''}
      ${t.status === 'doing' || t.status === 'review' ? `<button class="btn pri sm" data-act="tdeliver" data-id="${t.id}">交付成果</button><button class="btn warn sm" data-act="tfail" data-id="${t.id}">標記失敗</button>` : ''}
      ${t.status === 'failed' ? `<button class="btn pri sm" data-act="tretry" data-id="${t.id}">重試</button>` : ''}
      <button class="btn sm" data-act="tbrief" data-id="${t.id}" title="複製一段文字，貼給 Claude 就能真的去做">複製派工文字</button>
      <button class="btn warn sm" data-act="tdel" data-id="${t.id}">刪除</button></div>
    ${ui.form && ui.form.id === t.id ? `<form class="f" data-form="${ui.form.kind}" data-id="${t.id}"><textarea name="text" required placeholder="${ui.form.kind === 'deliver' ? '成果是什麼？貼上內容、檔案位置或連結' : '為什麼失敗？'}" aria-label="${ui.form.kind === 'deliver' ? '成果' : '失敗原因'}"></textarea><div class="row"><button class="btn pri sm">${ui.form.kind === 'deliver' ? '確認交付' : '確認失敗'}</button><button type="button" class="btn sm" data-act="formx">取消</button></div></form>` : ''}
    <ul class="log">${t.log.slice(0, 30).map(l => `<li><time>${e(l.at.slice(5))}</time>${l.sim ? '<span class="chip sim">模擬</span> ' : ''}<b>${e(l.who)}</b>　${e(l.text)}</li>`).join('')}</ul></details>`;
}
function vProposals() {
  const mine = HUB.get('proposals', []);
  return `<p class="mu">提案信箱：角色寫進 memory/proposals 的真實提案，加上你自己投的點子。</p>
    <details class="it"><summary><span class="ti">＋ 投一個點子</span></summary><form class="f" data-form="prop"><input name="title" required maxlength="80" placeholder="點子是什麼？" aria-label="點子"><textarea name="idea" placeholder="想解決什麼問題？（可不填）" aria-label="說明"></textarea><button class="btn pri">投進信箱</button></form></details>
    ${mine.map(p => `<div class="it"><div class="row"><b>${e(p.title)}</b><span class="chip">你</span><span class="mu">${e(p.at)}</span></div>${p.idea ? `<div class="mu">${e(p.idea)}</div>` : ''}<div class="row" style="margin-top:4px"><button class="btn sm" data-act="prop2task" data-id="${p.id}">變成任務</button><button class="btn warn sm" data-act="propdel" data-id="${p.id}">刪除</button></div></div>`).join('')}
    ${DATA.proposals.map((p, i) => `<details class="it"><summary><span class="ti">${e(p.title)}</span><span class="mu">${e(rname(p.author))}・${e(p.date.slice(5))}</span></summary><dl class="kv"><dt>看到的問題</dt><dd>${e(p.problem)}</dd><dt>想法</dt><dd>${e(p.idea)}</dd><dt>第一步</dt><dd>${e(p.first)}</dd><dt>來源</dt><dd class="mu">memory/proposals/${e(p.file)}</dd></dl><button class="btn sm" data-act="rprop2task" data-i="${i}">變成任務</button></details>`).join('') || ''}`;
}
function vRuns() {
  if (!DATA.runs.length) return `<div class="empty">還沒有紀錄。</div>`;
  return `<p class="mu">工作室真的跑過的流程（memory/ledger/runs.json）。資料時間：${e((DATA.builtAt || '').slice(0, 10))}。</p>` + DATA.runs.map(r => `<details class="it"><summary><span class="ti">${e(r.workflow)}・${e(r.project || '')}</span><span class="chip${r.status === 'done' ? ' t' : ''}">${e(r.status)}</span><span class="mu">${e((r.at || '').slice(5, 10))}</span></summary><ul class="log" style="max-height:none">${r.steps.map(s => `<li><b>${e(rname(s.role))}</b>　${e(s.message || s.action)}${s.stance && s.stance !== 'agree' ? ` <span class="chip">異議</span>` : ''}</li>`).join('')}</ul></details>`).join('');
}
function vStory() {
  const mine = HUB.get('log', []).map(x => ({ at: x.at, kind: x.kind === 'task' ? '任務' : x.kind === 'backup' ? '備份' : '事件', title: x.text, src: '這台裝置的系統事件' }));
  const co = DATA.chronicle.map(c => ({ at: c.date + ' ' + c.time, kind: c.kind, title: c.title, src: c.source }));
  const all = [...mine, ...co].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 80);
  if (!all.length) return `<div class="empty">還沒有事件。</div>`;
  return `<p class="mu">公司編年史只記真的發生過的事：公司決策日誌，加上你在這裡的操作。沒有虛構劇情。</p>` + all.map(x => `<div class="it"><div class="row"><span class="chip t">${e(x.kind)}</span><span class="mu">${e(x.at)}</span></div><div>${e(x.title)}</div><div class="mu">來源：${e(x.src)}</div></div>`).join('');
}

/* ============ 角色 ============ */
function vRoles() {
  if (ui.role) return vRole(ui.role);
  const by = {}; (O.dolls || []).forEach(d => (by[d.role.dept] = by[d.role.dept] || []).push(d));
  const doing = {}; HUB.tasks.list().filter(t => t.status === 'doing').forEach(t => [t.assignee, ...t.helpers].forEach(r => (doing[r] = t)));
  return `<p class="mu">${(O.dolls || []).length} 位同事。點一位看角色卡與記憶。</p>` + H.DEPTS.filter(d => by[d.id]).map(d => `<h4><span style="width:8px;height:8px;border-radius:50%;background:${d.css}"></span>${e(d.name)}</h4><div class="rooms">${by[d.id].map(x => `<button class="rm" data-act="role" data-id="${e(x.role.id)}" style="--c:${doing[x.role.id] ? '#3ff0d0' : x.hidden ? '#5b6a8f' : '#9fd36b'}" title="${doing[x.role.id] ? '任務中' : x.hidden ? '不在公司' : '在公司'}"><i></i>${e(x.role.name)}<span class="mu">${e(x.role.post)}</span></button>`).join('')}</div>`).join('');
}
function vRole(id) {
  const c = DATA.roles[id], d = H.byId(id); if (!c) { ui.role = null; return vRoles(); }
  const T = HUB.tasks, mine = T.list().filter(t => t.assignee === id || t.helpers.includes(id)), cur = mine.find(t => t.status === 'doing');
  const stage = c.growth && c.growth.length ? c.growth : [], si = Math.max(0, stage.indexOf(c.name)), nextStage = stage[si + 1];
  const mem = T.mem.of(id), rel = [...(c.sup ? [`上級：${rname(c.sup)}`] : []), ...Object.entries(DATA.roles).filter(([, r]) => r.sup === id).slice(0, 6).map(([i]) => `下屬：${rname(i)}`), ...(c.argues || []).map(a => `常爭論：${rname(a)}`)];
  const SRC = { sim: ['模擬', 'sim'], fact: ['真實事件', 't'], user: ['你寫的', ''] };
  return `<button class="btn sm" data-act="backroles">← 全部角色</button>
    <h3 style="margin-top:8px">${e(c.name)}</h3><div class="row"><span class="chip">${e(c.post)}</span><span class="chip t">${e((H.DEPTS.find(x => x.id === c.dept) || {}).name || c.dept)}</span>${d ? `<span class="mu">${e(O.whereOf(d))}</span>` : ''}</div>
    ${c.motto ? `<p style="color:#d9ccff">${e(c.motto)}</p>` : ''}
    <div class="row">${d ? `<button class="btn pri sm" data-act="find" data-id="${e(id)}">看他在哪</button>` : ''}<button class="btn sm" data-act="newfor" data-id="${e(id)}">派任務給他</button></div>
    <dl class="kv"><dt>個性</dt><dd>${e(c.personality)}</dd><dt>說話方式</dt><dd>${e(c.tone)}</dd><dt>做決定時</dt><dd>${e(c.decision)}</dd><dt>價值觀</dt><dd>${e(c.values)}${c.saysNo ? `；${e(c.saysNo)}時會說不` : ''}</dd>
    ${c.ability ? `<dt>招牌能力</dt><dd><b>${e(c.ability.name)}</b>：${e(c.ability.desc)}${c.ability.cost ? `<div class="mu">代價：${e(c.ability.cost)}</div>` : ''}</dd>` : ''}<dt>弱點</dt><dd>${e(c.weakness)}</dd>
    <dt>關係</dt><dd>${rel.map(e).join('、') || '—'}</dd><dt>短期目標</dt><dd>${cur ? `完成任務「${e(cur.title)}」` : e((c.duties || [])[0] || '待命')}</dd><dt>長期目標</dt><dd>${nextStage ? `從${e(c.name)}成長為${e(nextStage)}` : '把現在的位置做到最好'}</dd>
    <dt>職責</dt><dd>${(c.duties || []).map(e).join('；')}</dd><dt>專長</dt><dd>${(c.competencies || []).map(x => `<span class="chip">${e(x)}</span>`).join(' ')}</dd></dl>
    ${c.needsQuan && c.needsQuan.length ? `<h4>缺的工具（要你處理）</h4>${c.needsQuan.map(n => `<div class="it"><b>${e(n.what)}</b> <span class="chip">${e(n.kind)}</span><div class="mu">${e(n.why)}</div></div>`).join('')}` : ''}
    <h4>任務（${mine.length}）</h4>${mine.length ? mine.slice(0, 6).map(t => `<button class="it click" data-act="opentask" data-id="${t.id}"><div class="row"><b>${e(t.title)}</b><span class="chip t">${T.ST[t.status]}</span></div></button>`).join('') : '<p class="mu">還沒有任務。</p>'}
    <h4>記憶（${mem.length}）</h4><p class="mu">他記得的事。你可以改、可以刪，也可以直接告訴他一件事。</p>
    <form class="f" data-form="mem" data-id="${e(id)}"><input name="text" maxlength="160" placeholder="告訴${e(c.name)}一件要記住的事，按 Enter" aria-label="新增記憶"></form>
    ${mem.map(m => ui.editMem === m.id ? `<form class="it f" data-form="memedit" data-id="${e(id)}" data-mid="${m.id}"><textarea name="text" required aria-label="修改記憶">${e(m.text)}</textarea><div class="row"><button class="btn pri sm">存</button><button type="button" class="btn sm" data-act="memx">取消</button></div></form>`
      : `<div class="it"><div class="row"><span class="chip t">${e(m.kind)}</span><span class="chip ${(SRC[m.src] || SRC.sim)[1]}">${(SRC[m.src] || SRC.sim)[0]}</span><span class="mu">${e(m.at.slice(5))}${m.edited ? '・改過' : ''}</span></div><div>${e(m.text)}</div><div class="row" style="margin-top:4px"><button class="btn sm" data-act="memedit" data-mid="${m.id}">修改</button><button class="btn warn sm" data-act="memdel" data-id="${e(id)}" data-mid="${m.id}">刪除</button></div></div>`).join('')}
    ${mem.length ? `<button class="btn warn sm" data-act="memclear" data-id="${e(id)}">清空他的記憶</button>` : ''}
    <div class="note">角色的想法與行動是依角色設定與狀態機產生的模擬，不是真人意識。即時 AI 對話待串接（需要 Claude API 金鑰與後端）。</div>`;
}

/* ============ 作品 ============ */
const wkey = w => (w.role + '|' + w.date + '|' + w.title).slice(0, 120);
function vWorks() {
  const fb = HUB.get('feedback', {}); let ws = DATA.works; if (ui.worksFav) ws = ws.filter(w => (fb[wkey(w)] || {}).fav);
  return `<div class="seg"><button data-act="wfav" data-v="0" class="${ui.worksFav ? '' : 'on'}">全部（${DATA.works.length}）</button><button data-act="wfav" data-v="1" class="${ui.worksFav ? 'on' : ''}">收藏</button></div>
    <p class="mu">角色登記在 memory/works 的方案、作品、想法。可以收藏、評分、留回饋。</p>` + (ws.length ? ws.map(w => { const k = wkey(w), f = fb[k] || {};
    return `<div class="it"><div class="row"><span class="chip t">${e(w.kind)}</span>${w.first ? '<span class="chip">初作</span>' : ''}<span class="mu">${e(rname(w.role))}・${e(w.date)}</span><button class="star${f.fav ? ' on' : ''}" data-act="fav" data-k="${e(k)}" aria-label="${f.fav ? '取消收藏' : '收藏'}" aria-pressed="${!!f.fav}">${f.fav ? '♥' : '♡'}</button></div>
      <b>${e(w.title.replace(/🎖\s*/, ''))}</b><div class="mu">${e(w.note)}</div>${w.ref ? `<div class="mu">檔案：${e(w.ref)}</div>` : ''}
      <div class="row" role="group" aria-label="評分">${[1, 2, 3, 4, 5].map(n => `<button class="star${(f.stars || 0) >= n ? ' on' : ''}" data-act="rate" data-k="${e(k)}" data-n="${n}" aria-label="${n} 星">★</button>`).join('')}</div>
      <form class="f" data-form="fb" data-k="${e(k)}"><input name="note" maxlength="200" value="${e(f.note || '')}" placeholder="給作者的回饋，按 Enter 存" aria-label="回饋"></form></div>`; }).join('') : '<div class="empty">還沒有收藏。</div>');
}

/* ============ 設定、備份、效能 ============ */
function vSettings() {
  const lv = HUB.get('settings.autonomy', 'normal'), mo = HUB.get('settings.motion', 'auto'), perf = HUB.get('settings.perf', false), snaps = HUB.backup.snapshots();
  const seg = (name, cur, opts) => `<div class="seg" role="group">${opts.map(([v, n]) => `<button data-act="set" data-k="${name}" data-v="${v}" class="${cur === v ? 'on' : ''}" aria-pressed="${cur === v}">${n}</button>`).join('')}</div>`;
  const cs = HUB.cloud.state, bad = Object.entries(HUB.modules).filter(([, m]) => !m.ok);
  return `<h4>角色主動程度</h4>${seg('autonomy', lv, [['quiet', '安靜待命'], ['normal', '適度主動'], ['active', '積極協作']])}<p class="mu">安靜待命：任務不會有動作。積極協作：任務推進比較快。日常走動不受影響。</p>
    <h4>動態</h4>${seg('motion', mo, [['auto', '跟系統設定'], ['full', '完整'], ['low', '減少動態']])}<p class="mu">減少動態時，導覽改成切換畫面，不做鏡頭移動。</p>
    <h4>導覽</h4><div class="row"><button class="btn" data-act="tour">▶ 播放電影導覽</button></div>
    <h4>效能檢查</h4>${seg('perf', String(perf), [['false', '關'], ['true', '開']])}<p class="mu">打開後左下角顯示每秒幀數、解析度倍率、繪製次數。畫質固定高；真的太卡時只會在背景微調解析度。</p>
    <h4>資料存在哪裡</h4><p>${cs === 'synced' ? '這台裝置＋你的個人雲端資料（手機和電腦會同步）。' : cs === 'error' ? '這台裝置。雲端同步剛剛失敗，稍後會再試。' : '只存在這台裝置的瀏覽器。清除瀏覽資料或換裝置就看不到，請用下面的備份。'}${HUB.persisted ? '' : ' <b style="color:var(--red)">這個視窗無法寫入儲存空間（可能是無痕模式），關掉就會不見。</b>'}</p>
    <h4>備份與還原</h4><p class="mu">匯出的檔案有任務、角色記憶、設定、收藏與評分。不含任何金鑰或密碼。</p>
    <div class="row"><button class="btn pri" data-act="export">匯出備份</button><label class="btn" tabindex="0">匯入備份<input type="file" accept="application/json,.json" data-act="import" hidden></label></div>
    ${snaps.length ? `<h4>還原點（最近 ${snaps.length} 份）</h4>${snaps.map((s, i) => `<div class="it"><div class="row"><b>${e(s.at)}</b><span class="mu">${e(s.why)}・${(s.data.tasks || []).length} 個任務</span><button class="btn sm" data-act="restore" data-i="${i}">還原到這版</button></div></div>`).join('')}` : ''}
    <h4>模組狀態</h4>${bad.length ? bad.map(([n, m]) => `<div class="it"><b>${e(n)}</b> ${stChip('block')}<div class="mu">${e(m.error)}</div></div>`).join('') : '<p class="mu">全部正常。</p>'}
    <p class="mu">資料版本 ${HUB.VERSION}・真實紀錄更新於 ${e((DATA.builtAt || '').slice(0, 10))}</p>`;
}
function download(name, text) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
let perfBox = null, perfRaf = 0;
function perfSync() {
  const on = !!HUB.get('settings.perf', false);
  if (on && !perfBox) { perfBox = document.createElement('div'); perfBox.id = 'hubPerf'; document.body.appendChild(perfBox); let n = 0, t0 = performance.now(), worst = 0, last = t0;
    const loop = now => { n++; worst = Math.max(worst, now - last); last = now; if (now - t0 >= 1000) { const i = O.renderer.info.render; perfBox.textContent = `${Math.round(n * 1000 / (now - t0))} fps　最慢一格 ${Math.round(worst)} ms\n解析度 ×${O.dpr.toFixed(2)}　繪製 ${i.calls} 次　${(i.triangles / 1000).toFixed(0)}k 三角形`; n = 0; t0 = now; worst = 0; } perfRaf = requestAnimationFrame(loop); };
    perfRaf = requestAnimationFrame(loop); }
  if (!on && perfBox) { cancelAnimationFrame(perfRaf); perfBox.remove(); perfBox = null; }
}

/* ============ 操作 ============ */
function gotoRoom(id) { const x = roomById(id); if (!x) return; O.setFocus(x.fi, x.r); }
function onClick(ev) {
  const b = ev.target.closest('[data-act],[data-tab]'); if (!b || b.tagName === 'INPUT') return;
  if (b.dataset.tab) return go(b.dataset.tab, { room: null, role: null });
  const a = b.dataset.act, id = b.dataset.id, T = HUB.tasks;
  const acts = {
    close: () => toggle(false), tour: () => tour.start(), whole: () => O.setFocus(null),
    cut: () => { if (O.focus != null) O.setFocus(null); O.setLayout(O.LAYOUT.mode === 'ext' ? 'cut' : 'ext'); render(); },
    floor: () => O.setFocus(+b.dataset.fi), room: () => { ui.room = id; gotoRoom(id); render(); }, goroom: () => gotoRoom(id), back: () => { ui.room = null; render(); },
    hit: () => ({ room: () => { go('map', { room: id }); gotoRoom(id); }, role: () => go('roles', { role: id }), tabmap: () => go('map', { room: null }), tabworks: () => go('works'), tabtasks: () => go('tasks', { seg: 'board' }),
      feat: () => { const f = L.FEATURES.find(x => x.id === id), act = f.act; if (act === 'tour') tour.start(); else if (act.startsWith('tab:')) go(act.slice(4), { room: null, role: null }); else if (act.startsWith('room:')) { go('map', { room: act.slice(5) }); gotoRoom(act.slice(5)); } else toast(`${f.name}：${L.STATUS[f.st].n}${f.batch ? `（第 ${f.batch} 批）` : ''}`); } }[b.dataset.kind] || (() => {}))(),
    seg: () => { ui.seg = b.dataset.k; render(); },
    role: () => go('roles', { role: id }), backroles: () => { ui.role = null; render(); },
    find: () => { const d = H.byId(id); if (d) { if (d.hidden) toast(`${d.role.name}現在不在公司`); else { O.setFocus(d.fi); O.select(d); } } },
    newfor: () => { const t = T.create({ title: `交給${rname(id)}的任務`, assignee: id }); ui.openTask = t.id; go('tasks', { seg: 'board' }); toast('已建立，點開可以改名稱與說明'); },
    opentask: () => { ui.openTask = id; go('tasks', { seg: 'board' }); },
    tstart: () => { if (T.start(id)) { ui.openTask = id; toast('開始了，去大樓裡看他怎麼做'); } }, tpause: () => T.pause(id), tretry: () => { T.retry(id); ui.openTask = id; },
    tdeliver: () => { ui.form = { id, kind: 'deliver' }; ui.openTask = id; render(); }, tfail: () => { ui.form = { id, kind: 'fail' }; ui.openTask = id; render(); }, formx: () => { ui.form = null; render(); },
    tdel: () => { if (confirm('刪除這個任務？')) T.remove(id); },
    tbrief: () => { const s = T.brief(id); (navigator.clipboard ? navigator.clipboard.writeText(s) : Promise.reject()).then(() => toast('已複製，貼給 Claude 就能真的去做'), () => prompt('複製這段文字：', s)); },
    prop2task: () => { const p = HUB.get('proposals', []).find(x => x.id === id); if (p) { const t = T.create({ title: p.title, detail: p.idea, source: 'proposal' }); ui.openTask = t.id; go('tasks', { seg: 'board' }); } },
    rprop2task: () => { const p = DATA.proposals[+b.dataset.i]; if (p) { const t = T.create({ title: p.title, detail: `${p.idea}\n第一步：${p.first}`, assignee: DATA.roles[p.author] ? p.author : '', source: 'proposal' }); ui.openTask = t.id; go('tasks', { seg: 'board' }); } },
    propdel: () => HUB.set('proposals', HUB.get('proposals', []).filter(x => x.id !== id)),
    memedit: () => { ui.editMem = b.dataset.mid; render(); }, memx: () => { ui.editMem = null; render(); },
    memdel: () => T.mem.remove(id, b.dataset.mid), memclear: () => { if (confirm('清空這位角色的全部記憶？')) T.mem.clear(id); },
    wfav: () => { ui.worksFav = b.dataset.v === '1'; render(); },
    fav: () => HUB.update('feedback', f => { f = Object.assign({}, f); const k = b.dataset.k; f[k] = Object.assign({}, f[k], { fav: !(f[k] || {}).fav }); return f; }),
    rate: () => HUB.update('feedback', f => { f = Object.assign({}, f); const k = b.dataset.k, n = +b.dataset.n; f[k] = Object.assign({}, f[k], { stars: (f[k] || {}).stars === n ? 0 : n }); return f; }),
    set: () => { const k = b.dataset.k, v = b.dataset.v; HUB.set('settings.' + k, k === 'perf' ? v === 'true' : v); if (k === 'perf') perfSync(); render(); },
    export: () => { download(`餘裕之境備份-${HUB.taipeiNow().date}.json`, HUB.backup.export()); HUB.log('backup', '匯出備份'); toast('已匯出備份檔'); },
    restore: () => { if (confirm('還原到這一版？現在的資料會先存成另一個還原點。')) { HUB.backup.restore(+b.dataset.i); toast('已還原'); render(); } },
  };
  if (acts[a]) acts[a]();
}
function onChange(ev) {
  const b = ev.target;
  if (b.dataset.act === 'sub') return HUB.tasks.toggleSub(b.dataset.id, b.dataset.sid);
  if (b.dataset.act === 'import' && b.files[0]) { const r = new FileReader(); r.onload = () => { const res = HUB.backup.import(String(r.result)); toast(res.ok ? `已匯入：${res.tasks} 個任務、${res.roles} 位角色的記憶` : '匯入失敗：' + res.why, 4000); render(); }; r.readAsText(b.files[0]); b.value = ''; }
}
function onSubmit(f) {
  const v = n => (f.elements[n] ? f.elements[n].value : ''), T = HUB.tasks, id = f.dataset.id;
  const kinds = {
    newtask: () => { const t = T.create({ title: v('title'), detail: v('detail'), assignee: v('assignee'), helpers: [v('helper')] }); if (t) { ui.openTask = t.id; toast(t.assignee ? '已建立。按「開始」他就會動起來' : '已建立。先指派負責角色'); } },
    sub: () => T.addSub(id, v('text')), assign: () => T.assign(id, v('assignee'), [v('helper')]),
    deliver: () => { if (T.deliver(id, v('text'))) { ui.form = null; toast('任務完成'); } }, fail: () => { T.fail(id, v('text')); ui.form = null; },
    prop: () => { if (v('title').trim()) HUB.update('proposals', a => [{ id: HUB.uid('p'), title: v('title').trim(), idea: v('idea').trim(), at: HUB.taipeiNow().stamp }, ...(a || [])]); },
    mem: () => { if (v('text').trim()) T.mem.add(id, '交代', v('text').trim(), '', 'user'); }, memedit: () => { T.mem.edit(id, f.dataset.mid, v('text')); ui.editMem = null; },
    fb: () => { HUB.update('feedback', x => { x = Object.assign({}, x); x[f.dataset.k] = Object.assign({}, x[f.dataset.k], { note: v('note').trim() }); return x; }); toast('回饋已存'); },
  };
  if (kinds[f.dataset.form]) { kinds[f.dataset.form](); if (document.activeElement) document.activeElement.blur(); render(); }
}

/* ============ 電影導覽 ============ */
const tour = {
  on: false, i: 0, timer: 0, bar: null, muted: false, volBefore: null,
  ui() {
    if (this.bar) return; const b = this.bar = document.createElement('div'); b.id = 'tourBar'; b.hidden = true; b.setAttribute('role', 'region'); b.setAttribute('aria-label', '導覽');
    b.innerHTML = `<b id="tourT"></b><p id="tourL" aria-live="polite"></p><div class="row"><div class="dots" id="tourD"></div><button data-t="mute" aria-pressed="false">靜音</button><button data-t="replay">重播</button><button data-t="skip">跳過</button></div>`;
    document.body.appendChild(b);
    b.addEventListener('click', ev => { const k = ev.target.dataset.t; if (k === 'skip') this.stop(); if (k === 'replay') this.start(); if (k === 'mute') this.mute(!this.muted); });
    O.renderer.domElement.addEventListener('pointerdown', () => { if (this.on) this.stop(true); });   // 自己動手就交還控制
    addEventListener('keydown', ev => { if (this.on && ev.key === 'Escape') this.stop(); });
  },
  mute(m) { this.muted = m; const vol = $('#vol'); if (m) { this.volBefore = H.VOL; H.setVolume(0); } else if (this.volBefore != null) { H.setVolume(this.volBefore); this.volBefore = null; } if (vol) vol.value = Math.round(H.VOL * 100); const mb = this.bar.querySelector('[data-t=mute]'); mb.textContent = m ? '開聲音' : '靜音'; mb.setAttribute('aria-pressed', String(m)); },
  start() { this.ui(); clearTimeout(this.timer); this.on = true; this.i = 0; this.wasOpen = !root.hidden; this.mode0 = O.LAYOUT.mode; document.body.classList.add('touring'); this.bar.hidden = false; O.select(null);
    $('#tourD').innerHTML = L.TOUR.map(() => '<i></i>').join(''); this.shot(); },
  shot() {
    const s = L.TOUR[this.i]; if (!s || !this.on) return this.stop();
    $('#tourT').textContent = s.title; $('#tourL').textContent = s.line; [...$('#tourD').children].forEach((d, k) => d.classList.toggle('on', k <= this.i));
    const fi = s.fi == null ? null : fiOf(s.fi), x = s.room ? roomById(s.room) : null, c = O.controls;
    if (fi == null && O.LAYOUT.mode !== 'ext') O.setLayout('ext');
    O.setFocus(fi); H.stopTween();
    const base = H.viewFor(fi), tgt = base.target.clone(); if (x) tgt.set(x.r.cx, H.floorY(fi) + 1, x.r.cz);
    const at = (v, k) => ({ target: tgt.clone().add(new H.T.Vector3((v.dx || 0) * k, 0, (v.dz || 0) * k)), zoom: base.zoom * v.zoom, az: v.az, pol: v.pol });
    const A = at(s.from, 1), B = at(s.to, 0), low = reduced();
    const put = v => { c.target.copy(v.target); c.zoom = v.zoom; c.az = v.az; c.pol = v.pol; };
    if (low) put(B); else { put(A); O.goTo(B, s.sec); }
    this.timer = setTimeout(() => { this.i++; this.shot(); }, (low ? Math.max(3.5, s.sec * 0.6) : s.sec + 0.6) * 1000);
  },
  stop(byHand) {
    if (!this.on) return; this.on = false; clearTimeout(this.timer); document.body.classList.remove('touring'); this.bar.hidden = true; if (this.muted) this.mute(false);
    if (!byHand) { H.stopTween(); if (O.LAYOUT.mode !== this.mode0) O.setLayout(this.mode0); O.setFocus(null); O.resetView(); }
    HUB.set('settings.toured', true); if (this.wasOpen) toggle(true);
  },
};

/* 第一次來的小提示（只出現一次，可以關掉） */
function hideTip() { const t = $('#hubTip'); if (t) { t.remove(); HUB.set('settings.tipSeen', true); } }
function tip() {
  if (HUB.get('settings.tipSeen', false) || /[?&]notip\b/.test(location.search)) return;
  const t = document.createElement('div'); t.id = 'hubTip'; t.innerHTML = `<span>第一次來？</span><button data-k="tour" class="on">看導覽</button><button data-k="open">打開指南</button><button data-k="x" aria-label="關閉提示">✕</button>`;
  t.addEventListener('click', ev => { const k = ev.target.dataset.k; if (!k) return; hideTip(); if (k === 'tour') tour.start(); if (k === 'open') toggle(true); });
  document.body.appendChild(t);
}

function boot() {
  O = window.__office; H = window.__hub; FLOORS = O.FLOORS;
  HUB.guard('指南', build); HUB.guard('效能檢查', perfSync); HUB.guard('新手提示', tip);
  HUB.ui = { toggle, go, tour, searchAll, render };
  const m = location.search.match(/[?&]hub=(\w+)/); if (m) go(m[1]);
}
if (window.__hub) boot(); else addEventListener('office-ready', boot);
})();
