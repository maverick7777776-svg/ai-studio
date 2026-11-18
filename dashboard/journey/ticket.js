/* 夜航・外景旅程（車票）
 * 跟現實一樣：要去哪一站，先買票，再搭列車到站。不能直接跳站。
 *   ・在站上：月台的售票機買「從這一站出發」的票；晨庫還有站務小屋的售票口。
 *   ・在車上：還沒有票（例如剛從晨庫出車），可以向列車長「車上補票」，從列車現在的位置算起。
 *   ・列車每站都停：沒人下車的站停一分鐘；車票到這一站，就停十分鐘讓你下車走走。
 *   ・下車要剪票：只有車票的終點是這一站才能下車，剪過的票收進票夾當紀念。
 *   ・上車要有票：在站上走完，要先買下一段的票才回得了車上（列車會等你）。
 *   ・過站：車票到這一站卻沒下車，列車一開，票就失效，要再補票。
 * 票價是示意，不收錢；票存在這台裝置上（localStorage：yehang.ticket、yehang.tickets）。
 */
(function () {
'use strict';
const JY = window.JY; if (!JY || JY.failed || !JY.stop) return;
const L = JY.L, mod = JY.mod, st = JY.state, STOP = JY.stop, W = JY.walk, clock = JY.clock;
const $ = id => document.getElementById(id);
const K_NOW = 'yehang.ticket', K_ALL = 'yehang.tickets';
const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

/* 站：照列車實際經過的順序（晨庫 → 燈籠渡口 → 十二點便利站 → 回聲礦坑 → 空白站 → 回晨庫） */
const list = () => (JY.stations || []).map((s, i) => s && s.stop != null ? { i, s } : null).filter(Boolean);
const nameOf = i => { const s = (JY.stations || [])[i]; return s ? s.name : '列車上'; };
const ahead = (from, to) => mod(to - from, L) || L;                       // 沿著行車方向還要走幾公尺
const fareOf = m => Math.round((15 + m / 1000 * 6) / 5) * 5;              // 示意票價：起程 15 元，每公里 6 元
const twDate = () => { const d = new Date(Date.now() + 8 * 3600e3); return d.toISOString().slice(0, 10).replace(/-/g, '.'); };
const twTime = () => { const d = new Date(Date.now() + 8 * 3600e3); return d.toISOString().slice(11, 16); };

const TK = JY.ticket = { cur: load(K_NOW, null), all: load(K_ALL, []) };
if (TK.cur && TK.cur.state !== 'valid') TK.cur = null;
const keep = () => { save(K_NOW, TK.cur); save(K_ALL, TK.all.slice(-30)); refresh(); };

/* 現在人在哪：站上（走走中）就是那一站；車上就是列車的位置 */
const where = () => (W && W.active && W.sn) ? { at: (JY.stations || []).indexOf(W.sn), S: W.sn.stop } : { at: -1, S: st.S, here: STOP.state === 'stopped' ? STOP.i : -1 };
TK.has = () => !!(TK.cur && TK.cur.state === 'valid');
TK.canAlight = i => TK.has() && TK.cur.to === i;
TK.canBoard = i => TK.has() && TK.cur.from === i;
/* 可以買到哪幾站：前方的每一站（人在哪一站，就不能買到那一站） */
TK.options = () => { const w = where(); return list().filter(o => o.i !== w.at && o.i !== w.here).map(o => { const m = ahead(w.S, o.s.stop); return { i: o.i, name: o.s.name, m, fare: fareOf(m) }; }).filter(o => !(w.at < 0 && STOP.state === 'run' && STOP.served[o.i] && o.m < 500)).sort((a, b) => a.m - b.m); };
/* 車上補票：起站寫列車剛經過的那一站 */
const prevName = () => { const o = list().sort((a, b) => ahead(a.s.stop, st.S) - ahead(b.s.stop, st.S))[0]; return o ? o.s.name : '列車上'; };
TK.buy = to => { const w = where(), o = TK.options().find(x => x.i === to); if (!o) return null;
  const n = TK.all.length + 1, t = { no: String(1000 + n).padStart(5, '0'), from: w.at, fromName: w.at >= 0 ? nameOf(w.at) : prevName(), to, toName: o.name, m: Math.round(o.m), fare: o.fare, date: twDate(), time: twTime(), lap: (st.laps || 0) + 1, car: 1 + (n * 7) % 5, seat: 1 + (n * 13) % 40, state: 'valid', kind: w.at >= 0 ? 'window' : 'onboard' };
  if (TK.cur) TK.cur.state = 'void'; TK.cur = t; TK.all.push(t); keep();
  if (JY.sfx) { JY.sfx.scratch(.04, .4); JY.sfx.note(783.99, .04, .5); }
  /* 買到前方的票，這一站如果還停著、自己還在車上，就照新的票重新算停多久 */
  return t; };
/* 下車剪票 */
TK.punch = i => { if (!TK.canAlight(i)) return false; TK.cur.state = 'used'; TK.cur.punched = twTime(); const t = TK.cur; TK.cur = null; keep(); if (JY.sfx) JY.sfx.scratch(.05, .25); return t; };

/* ---------- 停多久：車票到這一站停十分鐘，其他站停一分鐘 ---------- */
const SHORT = 60;
STOP.dwellFor = i => TK.canAlight(i) ? STOP.dwell : Math.min(SHORT, STOP.dwell);
/* 過站：車票終點的那一站，列車開走時人還在車上，票就失效 */
let lastState = STOP.state, lastI = STOP.i;
function watch() {
  if (STOP.state !== lastState) {
    if (lastState === 'stopped' && STOP.state === 'run' && TK.has() && TK.cur.to === lastI && !(W && W.active)) { TK.cur.state = 'expired'; TK.cur = null; keep(); toast('過站了：車票只到' + nameOf(lastI) + '，列車已經開走。要繼續坐，請按「車票」補票。'); }
    if (STOP.state === 'stopped') { if (TK.canAlight(STOP.i)) toast('到站了：' + nameOf(STOP.i) + '。按「下車走走」剪票下車。'); else if (!TK.has()) toast('停靠' + nameOf(STOP.i) + '一分鐘。沒有車票不能下車；按「車票」買票。'); else toast('停靠' + nameOf(STOP.i) + '一分鐘。你的票到' + TK.cur.toName + '，還沒到。'); }
    lastState = STOP.state; lastI = STOP.i; refresh(); }
}

/* ---------- 介面 ---------- */
const UI = { box: $('tk'), body: $('tkBody'), ttl: $('tkTtl'), x: $('tkX'), btn: $('bTicket'), btnW: $('bTicketW'), toast: $('tkToast'), route: document.querySelectorAll('#route button') };
let toastT = 0, pick = -1;
function toast(s) { if (!UI.toast) return; UI.toast.textContent = s; UI.toast.classList.add('show'); toastT = 5 + s.length * .05; }
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
const km = m => (m / 1000).toFixed(1) + ' 公里';
const mins = m => { const v = Math.max(st.vTarget || 0, 8); return Math.max(1, Math.round(m / v / 60)) + ' 分'; };
function card(t, small) {
  return '<div class="tk-card' + (small ? ' sm' : '') + (t.state !== 'valid' ? ' ' + t.state : '') + '"><div class="tk-top"><span>夜航　第 ' + t.lap + ' 班</span><span>No. ' + esc(t.no) + '</span></div>'
    + '<div class="tk-route serif"><b>' + esc(t.fromName) + '</b><i>→</i><b>' + esc(t.toName) + '</b></div>'
    + '<div class="tk-meta"><span>' + esc(t.date) + '　' + esc(t.time) + '</span><span>' + t.car + ' 車 ' + t.seat + ' 號</span><span>' + km(t.m) + '</span><span>' + t.fare + ' 元（示意）</span></div>'
    + (t.kind === 'onboard' ? '<div class="tk-tag">車上補票</div>' : '') + (t.state === 'used' ? '<div class="tk-hole" title="已剪票"></div><div class="tk-tag">已剪票 ' + esc(t.punched || '') + '</div>' : t.state === 'expired' ? '<div class="tk-tag">過站失效</div>' : t.state === 'void' ? '<div class="tk-tag">已換票</div>' : '') + '</div>';
}
function show() {
  if (!UI.body) return; const w = where(), opts = TK.options();
  UI.ttl.textContent = w.at >= 0 ? nameOf(w.at) + '　售票機' : '車上補票　列車長';
  let h = '';
  if (TK.has()) h += '<h4>手上的車票</h4>' + card(TK.cur) + '<p class="cw-dim">' + (TK.cur.to === w.here ? '列車停在終點站了，按「下車走走」剪票下車。' : w.at >= 0 ? '回到月台的星號，按「回到車上」就能搭車。' : '到' + esc(TK.cur.toName) + '時列車會停十分鐘，下車要剪票。') + '</p>';
  h += '<h4>' + (TK.has() ? '換一張票' : '買票') + '<small>' + (w.at >= 0 ? '從' + esc(nameOf(w.at)) + '出發' : '從列車現在的位置算起') + '</small></h4>';
  h += opts.length ? '<div class="tk-opts">' + opts.map(o => '<button data-to="' + o.i + '"' + (o.i === pick ? ' class="pick"' : '') + '><b>' + esc(o.name) + '</b><span>' + km(o.m) + '　約 ' + mins(o.m) + '　' + o.fare + ' 元</span></button>').join('') + '</div>' : '<p class="cw-dim">前方沒有可以買的站。</p>';
  h += '<p class="cw-foot">跟現實一樣：先買票，再搭車到站；下車要剪票，上車要有票。票價是示意，不收錢。</p>';
  const used = TK.all.filter(t => t.state === 'used').slice(-8).reverse();
  if (used.length) h += '<h4>票夾<small>剪過的票，留作紀念</small></h4><div class="tk-wallet">' + used.map(t => card(t, true)).join('') + '</div>';
  UI.body.innerHTML = h;
}
TK.open = to => { if (!UI.box) return; pick = to == null ? -1 : to; UI.box.hidden = false; document.body.classList.add('tk-open'); show(); };
TK.close = () => { if (UI.box) UI.box.hidden = true; document.body.classList.remove('tk-open'); };
function refresh() {
  const t = TK.has() ? TK.cur : null, lab = t ? '車票：到' + t.toName : '車票';
  [UI.btn, UI.btnW].forEach(b => { if (!b) return; b.querySelector('i').textContent = lab; b.classList.toggle('on', !!t); });
  UI.route.forEach((b, i) => b.classList.toggle('dest', !!(t && t.to === i)));
  const off = $('bOff'); if (off) { const can = STOP.state === 'stopped' && TK.canAlight(STOP.i); off.querySelector('i').textContent = can ? '剪票下車' : '下車（要有票）'; off.classList.toggle('dim', !can); }
  if (UI.box && !UI.box.hidden) show();
}
if (UI.box) {
  const stop = e => e.stopPropagation(); ['pointerdown', 'pointermove', 'pointerup', 'click', 'wheel', 'touchstart', 'touchmove'].forEach(t => UI.box.addEventListener(t, stop, { passive: true }));
  UI.body.addEventListener('click', e => { const b = e.target.closest('button[data-to]'); if (!b) return; const t = TK.buy(+b.dataset.to); if (t) { pick = t.to; toast('買好了：' + t.fromName + ' → ' + t.toName + '。'); } });
  UI.x.addEventListener('click', TK.close);
  [UI.btn, UI.btnW].forEach(b => b && b.addEventListener('click', e => { e.stopPropagation(); UI.box.hidden ? TK.open() : TK.close(); }));
  /* 路線上的站名：不再直接跳過去，改成買到那一站的票 */
  UI.route.forEach((b, i) => b.addEventListener('click', e => { e.stopPropagation(); TK.open(i); }));
  addEventListener('keydown', e => { const k = e.key.toLowerCase(); if (!UI.box.hidden && k === 'escape') { e.stopImmediatePropagation(); e.preventDefault(); TK.close(); } else if (k === 't' && !e.repeat) { UI.box.hidden ? TK.open() : TK.close(); } else if (k >= '1' && k <= '4') { e.stopImmediatePropagation(); TK.open(+k - 1); } }, true);
}

/* ---------- 下車剪票、上車查票 ---------- */
const offB = $('bOff');
if (offB) offB.addEventListener('click', e => { if (STOP.state !== 'stopped') return; if (TK.canAlight(STOP.i)) return; e.stopImmediatePropagation(); e.preventDefault();
  toast(TK.has() ? '你的票到' + TK.cur.toName + '，這一站不能下車。要在這裡下，請先換票。' : '沒有車票不能下車。先買到這一站之後的票，或下次搭到這一站。'); TK.open(); }, true);
W.gate = {
  /* 走走開始：剪票 */
  enter(sn) { const i = (JY.stations || []).indexOf(sn); const t = TK.punch(i); if (t) setTimeout(() => toast('剪票了：' + t.fromName + ' → ' + t.toName + '，這張票收進票夾。'), 50); },
  /* 想回車上：要有從這一站出發的票 */
  board(sn) { const i = (JY.stations || []).indexOf(sn); if (TK.canBoard(i)) return true; W.say(TK.has() ? '手上的票不是從這一站出發的。先在售票機換一張。' : '要先買票才能上車。月台上有售票機（按「車票」也可以）。列車會等你。'); TK.open(); return false; }
};

/* ---------- 每一站的月台上放一台售票機 ---------- */
const T = JY.T, G = JY.G;
const mMach = new T.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: .3, envMapIntensity: .8 });
const mScr = new T.MeshBasicMaterial({ color: 0xffffff }); mScr.color.setRGB(1.6, 1.25, .7);
function machineFor(sn) {
  if (sn.machine) return sn.machine; const a = sn.plan.arrival, near = (x, y) => (sn.spots || []).some(s => Math.hypot(s.x - x, s.y - y) < 2.4);
  let best = null; for (let r = 3; r <= 7 && !best; r += .5) for (let k = 0; k < 16 && !best; k++) { const ang = k / 16 * 6.283, x = a[0] + Math.cos(ang) * r, y = a[1] + Math.sin(ang) * r; if (y < sn.TY + 2.4) continue;
    if (W.canStand(x, y) && Math.abs(W.hAt(x, y) - W.hAt(a[0], a[1])) < .2 && !near(x, y)) best = [x, y]; }
  if (!best) best = [a[0] + 2, a[1] + 2];
  const h = W.hAt(best[0], best[1]), sp = { x: best[0], y: best[1], r: 2.2, lv: h, label: '買票（售票機）', act: () => TK.open() };
  sn.spots.push(sp);
  /* 機器本體：放在站點旁邊半公尺，螢幕朝下車點 */
  const grp = JY.world.biomes[Math.floor(mod(sn.U0, L) / JY.SEG)], face = Math.atan2(a[0] - best[0], -(a[1] - best[1]));
  const body = G.merge([G.box(.9, 1.7, .6, 0x2f4a52, 0, .85, 0), G.box(.96, .12, .66, 0xc98a3c, 0, 1.76, 0), G.box(.5, .06, .1, 0x111111, 0, .95, .31), G.box(.3, .2, .08, 0x1a1a1a, .2, .6, .31)]);
  const m = new T.Mesh(body, mMach), s = new T.Mesh(new T.PlaneGeometry(.62, .44), mScr); s.position.set(0, 1.32, .305); const g = new T.Group(); g.add(m, s);
  const lx = mod(sn.U0 - Math.floor(mod(sn.U0, L) / JY.SEG) * JY.SEG + best[0] + L / 2, L) - L / 2;
  g.position.set(lx - .9 * Math.sin(face), h, JY.Zt(sn.U0 + 100) + sn.TY - best[1] - .9 * Math.cos(face)); g.rotation.y = face; m.castShadow = true; grp.add(g);
  return (sn.machine = sp);
}
W.onEnter = sn => { machineFor(sn); };

let t0 = 0, hinted = false;
JY.world.tick.push(dt => { watch(); if (toastT > 0) { toastT -= dt; if (toastT <= 0 && UI.toast) UI.toast.classList.remove('show'); }
  t0 += dt; if (!hinted && t0 > 4) { hinted = true; if (!TK.has() && !(W && W.active)) toast('列車從晨庫出發了。想在哪一站下車？先按「車票」補票。'); } });
refresh();
})();
