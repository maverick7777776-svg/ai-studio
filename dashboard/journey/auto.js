/* 夜航・外景旅程（全自動）
 * 進來只看場景：按鈕、字卡、提示全部收起來；列車自己開、導演自己切鏡頭、聲音第一次碰畫面就開。
 *   ・輕點畫面一下：叫出按鈕，約六秒沒動就自己收起來（再點一下也會收）。
 *   ・車票自動：像電子票證，上車自動買到下一站，到站自動剪票下車。
 *   ・站上自動導覽：人物自己沿著走得到的路，一個一個去看站上的東西，看完走回月台上車，列車就開。
 *   ・自己動手（拖曳、搖桿、鍵盤、點地面）時，自動導覽先停十二秒讓你走。
 * 網址加 ?ui 回到舊的「按鈕一直在」版本，加 ?manual 連車票與導覽也改回手動。
 */
(function () {
'use strict';
const JY = window.JY; if (!JY || JY.failed || !JY.stop || !JY.walk) return;
const Q = new URLSearchParams(location.search), B = document.body;
const W = JY.walk, STOP = JY.stop, st = JY.state, L = JY.L, mod = JY.mod;
const CLEAN = !Q.has('ui'), AUTO = !Q.has('manual') && !Q.has('shot');
const A = JY.auto = { clean: CLEAN, auto: AUTO, peek: false, tour: null };

/* ---------- 乾淨畫面＋輕點叫出 ---------- */
let peekT = 0;                                       // 收起來的時刻（真實時間，不跟畫面幀數）
const nowMs = () => performance.now();
function peek(on) { A.peek = on; B.classList.toggle('peek', on); peekT = on ? nowMs() + 6000 : 0; }
A.show = () => peek(true);
if (CLEAN) {
  B.classList.add('clean');
  const view = document.getElementById('view'); const down = new Map();
  if (view) {
    view.addEventListener('pointerdown', e => down.set(e.pointerId, { x: e.clientX, y: e.clientY, t: performance.now() }));
    const up = e => { const d = down.get(e.pointerId); down.delete(e.pointerId); if (!d || e.type !== 'pointerup' || down.size) return;
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 10 && performance.now() - d.t < 400) peek(!A.peek); };
    view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
  }
  /* 叫出來之後在按鈕上操作，就延長顯示 */
  ['ui', 'walk', 'stopBar'].forEach(id => { const el = document.getElementById(id); if (el) el.addEventListener('pointerdown', () => { if (A.peek) peekT = nowMs() + 6000; }); });
  addEventListener('keydown', e => { if (e.key === 'Tab' || e.key === 'h' || e.key === 'H') peek(!A.peek); });
}

/* ---------- 有人自己動手：記下時間，自動導覽讓開 ---------- */
let userT = -99, clock = 0;
const touched = () => { userT = clock; };
addEventListener('keydown', e => { if (/^(w|a|s|d|arrow\w+|e|enter|escape|shift)$/i.test(e.key)) touched(); });
const joyEl = document.getElementById('joy'); if (joyEl) joyEl.addEventListener('pointerdown', touched);
const viewEl = document.getElementById('view'); if (viewEl) viewEl.addEventListener('pointerdown', () => { if (W.active) touched(); });

/* ---------- 走得到的路：在站的格子上找路（廣度優先，半公尺一格） ---------- */
const C = .5;
function path(sn, from, goalFn) {
  const nx = Math.ceil(sn.plan.size[0] / C), ny = Math.ceil(sn.plan.size[1] / C), N = nx * ny, prev = new Int32Array(N).fill(-1), q = new Int32Array(N);
  const cx = x => Math.floor(x / C), at = (i, j) => [(i + .5) * C, (j + .5) * C];
  const i0 = Math.min(nx - 1, Math.max(0, cx(from[0]))), j0 = Math.min(ny - 1, Math.max(0, cx(from[1]))), s0 = j0 * nx + i0;
  let h0 = 0, t = 0; q[t++] = s0; prev[s0] = s0; let found = -1;
  for (let k = 0; k < t && k < N; k++) { const c = q[k], i = c % nx, j = (c / nx) | 0, p = at(i, j), h = W.hAt(p[0], p[1]); if (k === 0) h0 = h;
    if (goalFn(p[0], p[1], h)) { found = c; break; }
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const i2 = i + di, j2 = j + dj; if (i2 < 0 || j2 < 0 || i2 >= nx || j2 >= ny) continue; const c2 = j2 * nx + i2; if (prev[c2] >= 0) continue;
      const p2 = at(i2, j2); if (!W.canStand(p2[0], p2[1]) || Math.abs(W.hAt(p2[0], p2[1]) - h) > .62) continue; prev[c2] = c; q[t++] = c2; } }
  if (found < 0) return null;
  const pts = []; for (let c = found; ; c = prev[c]) { pts.push(at(c % nx, (c / nx) | 0)); if (c === s0) break; } pts.reverse();
  /* 直線段合併：只留轉彎點，最多每四公尺一個 */
  const out = []; let ref = pts[0];
  for (let k = 1; k < pts.length; k++) { const p = pts[k], n = pts[k + 1], o = pts[k - 1];
    const turn = n && ((n[0] - p[0]) * (p[1] - o[1]) !== (n[1] - p[1]) * (p[0] - o[0]));
    if (!n || turn || Math.hypot(p[0] - ref[0], p[1] - ref[1]) > 4) { out.push(p); ref = p; } }
  return out;
}

/* ---------- 站上自動導覽 ---------- */
const SKIP = /回到車上|買票|售票/;
function plan(sn) {
  const seen = new Set(), sp = (sn.spots || []).filter(s => { if (SKIP.test(s.label) || seen.has(s.label)) return false; seen.add(s.label); return true; });   /* 同一種東西只看一次 */
  const left = sp.slice(), order = []; let x = W.x, y = W.y;
  while (left.length && order.length < 6) { left.sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y)); const s = left.shift(); order.push(s); x = s.x; y = s.y; }
  return { sn, order, k: 0, way: null, wait: 2.5, phase: 'think' };
}
function goTo(T, target) {
  const s = target, lv = s.lv;
  const p = path(T.sn, [W.x, W.y], (x, y, h) => Math.hypot(x - s.x, y - s.y) < Math.max(.8, (s.r || 2) - .6) && (lv == null || Math.abs(h - lv) < .5));
  T.way = p; T.wp = 0; T.stuck = 0;
  return !!p;
}
function stepWay(T, dt) {
  if (!T.way) return true;
  if (T.wp >= T.way.length) return true;
  const p = T.way[T.wp];
  if (!W.goal || Math.abs(W.goal.x - p[0]) > .01 || Math.abs(W.goal.y - p[1]) > .01) W.goal = { x: p[0], y: p[1], t: 0 };
  if (Math.hypot(W.x - p[0], W.y - p[1]) < .6) { T.wp++; T.stuck = 0; if (T.wp >= T.way.length) { W.goal = null; return true; } }
  else { T.stuck += dt; if (T.stuck > 6) { W.x = p[0]; W.y = p[1]; W.h = W.hs = W.hAt(p[0], p[1]); T.stuck = 0; } }   // 卡住就輕輕放過去
  return false;
}
function tourTick(dt) {
  const T = A.tour; if (!T || !W.active || W.sn !== T.sn) return;
  if (clock - userT < 12) { if (T.phase === 'walk') { T.phase = 'think'; T.wait = 1; } return; }
  if (T.phase === 'think') { T.wait -= dt; if (T.wait > 0) return;
    const late = STOP.state === 'stopped' && STOP.left < 75;
    if (T.k < T.order.length && !late) { if (goTo(T, T.order[T.k])) T.phase = 'walk'; else T.k++; return; }
    const a = T.sn.plan.arrival; T.target = { x: a[0], y: a[1], r: 2.2, lv: W.hAt(a[0], a[1]) }; if (goTo(T, T.target)) T.phase = 'home'; else { T.phase = 'board'; } return; }
  if (T.phase === 'walk') { if (!stepWay(T, dt)) return; W.seat = null; const s = T.order[T.k++]; try { s.act(W); } catch (e) {} T.phase = 'look'; T.wait = W.seat ? 10 : 7.5; return; }
  if (T.phase === 'look') { T.wait -= dt; if (T.wait > 0) return; W.seat = null; T.phase = 'think'; T.wait = .6; return; }
  if (T.phase === 'home') { if (!stepWay(T, dt)) return; T.phase = 'board'; T.wait = 1.2; return; }
  if (T.phase === 'board') { T.wait -= dt; if (T.wait > 0) return; ensureTicket(); W.leave(); if (!W.active) { A.tour = null; if (STOP.state === 'stopped') { STOP.left = Math.min(STOP.left, 6); STOP.whistled = true; if (JY.horn) JY.horn(); } } }
}

/* ---------- 車票自動：沒有票就買到下一站 ---------- */
function ensureTicket() { const TK = JY.ticket; if (!TK) return;
  if (TK.has()) { const t = TK.cur, sn = JY.stations[t.to]; if (!(sn && STOP.state === 'run' && STOP.served[t.to] && mod(sn.stop - st.S, L) < 500 && !W.active)) return; }   /* 票的終點這一圈不停：換到下一站 */ const o = TK.options().filter(x => !(STOP.served[x.i] && x.m < 500)); if (o.length) TK.buy(o[0].i); }   // 這一圈已經不停的站（開場的晨庫）跳過

/* ---------- 到站自動下車 ---------- */
let stopT = 0, alighted = -1, sawPaint = false;
JY.world.tick.push(dt => {
  clock += dt;
  if (A.peek) { if (nowMs() > peekT && !B.classList.contains('tk-open') && !B.classList.contains('crew-open')) peek(false); }
  if (!AUTO) return;
  ensureTicket();
  /* 原畫場景（painted/journey-hook.js）：停站先看原畫，收起來之後才下車走 3D 站 */
  const PT = JY.painted, pOn = !!(PT && PT.on); if (pOn) sawPaint = true;
  if (STOP.state === 'stopped') { stopT += dt; const TK = JY.ticket;
    const ready = !pOn && (!PT || sawPaint || stopT > 12);
    if (!W.active && alighted !== STOP.i && stopT > 4.5 && ready && TK && TK.canAlight(STOP.i)) { const sn = JY.stations[STOP.i]; alighted = STOP.i; W.enter(sn); if (W.active) { A.tour = plan(sn); userT = -99; } } }
  else { stopT = 0; alighted = -1; sawPaint = false; }
  if (!pOn) tourTick(dt);
});
})();
