/* 3F 金融辦公室：量序作業看板＋角色依真實紀錄上工（2026-12-14，Quan「以最新的虛擬辦公樓版本做」）
 *
 * 資料：window.QUANT_OPS（dashboard/data/quant-ops.js，由 tools/finance/qd-office-export.mjs 從
 *       memory/finance-office/量序作業紀錄/*.jsonl 匯出）。每一筆都是角色經量序作業台（qd-role.mjs）真的呼叫量序留下的紀錄，
 *       不是模擬。私人班只列次數，不帶代號、價位、成本。
 * 畫面：走廊側牆（晨會室外、共用資料終端旁）掛一面「量序作業看板」：量序版本、今天值班表（誰主責、誰組員、做完打勾）、
 *       最近的量序呼叫（時間、誰、做什麼、一句話結果）。
 * 行為：接上量序的角色有空時，會自己走到看板前，照「他最近一次真實呼叫」講出結果、寫進日記與動態；
 *       排程時段（值班表）前後 40 分鐘，優先叫那一班的主責與組員。老闆（開放世界）走近跟他們說話，也會聽到這筆真實紀錄。
 * 角色不會在大樓裡下單，也不給買賣建議；看板標「研究紀錄・不構成投資建議」。
 */
(function () {
  'use strict';
  const R = window.OFFICE_REALISM; if (!R) return;
  const Q = () => window.QUANT_OPS || null;
  const PI = Math.PI, Y0 = 0.125;
  const CMD = { version: '版本核對', pack: '資料包', levels: '技術關卡', scan: '全面量化', structure: '結構型態', patterns: 'K 線型態', vp: '量價口訣', risk: '風險試算', rules: '規則手冊', fund: '財務體質篩', verify: '自我檢查' };
  const tpMs = () => { const O = window.__office; return (O && O.WCLK ? O.WCLK.ms : Date.now()) + 8 * 3600e3; };
  const hourNow = () => { const z = new Date(tpMs()); return z.getUTCHours() + z.getUTCMinutes() / 60; };
  const md = s => (s ? `${s.slice(5, 7)}/${s.slice(8, 10)}` : '');
  let T = null, C = null, F3 = -1, inited = false;
  const S = R.quantdesk3f = { built: false, board: null, spot: null, mk: -1, busy: false, nextAt: 0, served: {}, said: 0 };

  /* ---------- 查詢真實紀錄 ---------- */
  const roster = () => (Q() && Q().roster) || [];
  const connected = id => roster().some(r => r.id === id);
  const lastCall = id => { const c = ((Q() && Q().calls) || []).filter(x => x.role === id && x.ok); return c[c.length - 1] || null; };
  function lineOf(c) {   // 角色自己講：功能、代號、結果、出處
    if (!c) return '';
    const what = `${CMD[c.cmd] || c.cmd}${c.args && c.args !== '私人班' ? ' ' + c.args : ''}`;
    if (c.args === '私人班') return `${md(c.date)} ${c.tw} 用量序做了${CMD[c.cmd] || c.cmd}（私人班，細節在私人庫）。`;
    return `量序${what}：${c.gist || '跑完了'}（${md(c.date)} ${c.tw}，量序 ${c.qd || '版本待核'}）`;
  }
  function slotNow(h) {   // 現在是哪一班（排程時間後 40 分鐘內）
    const sc = (Q() && Q().schedule) || [], wd = new Date(tpMs()).getUTCDay();
    return sc.find(s => { const m = /(\d{1,2}):(\d{2})/.exec(s.time || ''); if (!m) return false; const t = +m[1] + m[2] / 60;
      const okDay = /週六/.test(`${s.days}${s.time}`) ? wd === 6 : /每天/.test(s.days || '') ? true : wd >= 1 && wd <= 5;
      return okDay && h >= t - 0.05 && h < t + 0.67; }) || null;
  }
  R.quantTalk = id => (connected(id) ? lineOf(lastCall(id)) : '');
  window.QUANT_DESK_3F = { talk: R.quantTalk, lastCall, slotNow: () => slotNow(hourNow()), S };

  /* ---------- 看板 ---------- */
  function canvasTex(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData = { c }; return t; }
  const font = (x, px, wt = 800) => { x.font = `${wt} ${px}px "Noto Sans TC",sans-serif`; };
  function clip(x, s, w) { s = String(s || ''); if (x.measureText(s).width <= w) return s; while (s.length > 1 && x.measureText(s + '…').width > w) s = s.slice(0, -1); return s + '…'; }
  function drawBoard() {
    const t = S.board; if (!t) return; const x = t.userData.c.getContext('2d'), W = 1280, H = 720, q = Q(), h = hourNow();
    x.fillStyle = '#0c1118'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#5fc39a'; x.fillRect(0, 0, W, 6);
    x.fillStyle = '#f2ead8'; font(x, 40); x.fillText('量序作業看板', 32, 60);
    x.fillStyle = '#5fc39a'; font(x, 22, 700); x.fillText('真實紀錄', 300, 58);
    x.fillStyle = '#8b96a5'; font(x, 20, 600); x.textAlign = 'right';
    x.fillText(q ? `量序 ${q.qd || '版本待核'}｜匯出 ${q.generated}` : '尚未匯出紀錄（qd-office-export.mjs）', W - 28, 58); x.textAlign = 'left';
    if (!q) { s(); return; }
    // 左：值班表
    const sc = q.schedule || [], cur = slotNow(h), today = new Date(tpMs()).toISOString().slice(0, 10);
    x.fillStyle = '#c9d1db'; font(x, 24, 800); x.fillText('今天的值班', 32, 112);
    const nm = id => (roster().find(r => r.id === id) || { name: id }).name;
    sc.slice(0, 12).forEach((s2, i) => {
      const y = 140 + i * 44, done = (q.shifts || []).find(e => e.date === today && e.slot === s2.id), on = cur && cur.id === s2.id;
      if (on) { x.fillStyle = 'rgba(95,195,154,.18)'; x.fillRect(24, y - 4, 560, 40); }
      x.fillStyle = on ? '#5fc39a' : '#8b96a5'; font(x, 20, 700); x.fillText(String(s2.time || '').replace('週六 ', '六'), 34, y + 24);
      x.fillStyle = '#e8e2d2'; font(x, 20, 700); x.fillText(clip(x, s2.title, 200), 104, y + 24);
      x.fillStyle = '#aab4c2'; font(x, 18, 600); x.fillText(clip(x, `${nm(s2.lead)}主責${(s2.team || []).length ? '＋' + s2.team.map(nm).join('、') : ''}`, 220), 316, y + 24);
      x.fillStyle = done ? (done.allCalled ? '#5fc39a' : '#e8c36a') : '#3c4656'; font(x, 22, 800); x.fillText(done ? (done.allCalled ? '✓' : '△') : '・', 548, y + 25);
    });
    // 右：最近呼叫
    const calls = (q.calls || []).slice(-12).reverse();
    x.fillStyle = '#c9d1db'; font(x, 24, 800); x.fillText('最近的量序呼叫', 620, 112);
    calls.forEach((c, i) => {
      const y = 140 + i * 44;
      x.fillStyle = '#8b96a5'; font(x, 18, 600); x.fillText(`${md(c.date)} ${c.tw}`, 620, y + 24);
      x.fillStyle = c.ok ? '#f2ead8' : '#e35d6a'; font(x, 20, 800); x.fillText(c.name, 744, y + 24);
      x.fillStyle = '#e8c36a'; font(x, 18, 700); x.fillText(clip(x, `${CMD[c.cmd] || c.cmd} ${c.args || ''}`, 130), 830, y + 24);
      x.fillStyle = '#aab4c2'; font(x, 17, 600); x.fillText(clip(x, c.gist || '', 290), 966, y + 24);
    });
    x.fillStyle = '#5b6573'; font(x, 16, 600);
    x.fillText(`每筆由角色經量序作業台呼叫時自動寫入（memory/finance-office/量序作業紀錄）｜私人班只列次數｜研究紀錄・不構成投資建議・不下單`, 32, H - 22);
    s();
    function s() { t.needsUpdate = true; }
  }
  function buildBoard(r, g) {
    // 走廊側牆、晨會室東邊、共用資料終端（x0+7.3）的西北方；面向房內（+z），和行情牆同一面，不擋鏡頭。
    const x0 = r.x0, cx = x0 + 4.1, z = r.z0 + 0.3, W = 3.0, Hh = W * 9 / 16, cy = Y0 + 1.75;
    const dark = new T.MeshStandardMaterial({ color: 0x111418, roughness: 0.5, metalness: 0.4 });
    const fr = new T.Mesh(new T.BoxGeometry(W + 0.08, Hh + 0.08, 0.06), dark); fr.position.set(cx, cy, z + 0.03); fr.castShadow = true; g.add(fr);
    S.board = canvasTex(1280, 720);
    const scr = new T.Mesh(new T.PlaneGeometry(W, Hh), new T.MeshStandardMaterial({ map: S.board, emissive: 0xffffff, emissiveMap: S.board, emissiveIntensity: 0.85, roughness: 0.35 }));
    scr.position.set(cx, cy, z + 0.062); scr.userData.keep = true; scr.name = 'quantdesk-board'; g.add(scr);
    // 名牌
    const tg = canvasTex(512, 64), x = tg.userData.c.getContext('2d'); x.fillStyle = '#1d1b22'; x.fillRect(0, 0, 512, 64); x.fillStyle = '#5fc39a'; font(x, 30); x.fillText('量序 QuantDesk・作業看板', 16, 43); tg.needsUpdate = true;
    const nm = new T.Mesh(new T.PlaneGeometry(1.4, 0.175), new T.MeshStandardMaterial({ map: tg, roughness: 0.5 })); nm.position.set(cx, cy - Hh / 2 - 0.16, z + 0.035); nm.userData.keep = true; g.add(nm);
    S.spot = { x: cx, z: r.z0 + 1.55, h: PI };   // 站在看板前 1.2 m，面向看板（-z）
    S.built = true; drawBoard();
  }

  /* ---------- 角色上工 ---------- */
  function addStates() {
    const st = (k, o) => Object.assign({ k, b: 'working', kind: '互動', seat: 'stand', face: 'think', fx: [], say: '', extra: 1 }, o);
    [st('qd-read', { pose: 'stand-holding-paper', hold: 'doc', n: '看量序看板', d: '走到量序作業看板前，核對自己剛跑的結果和資料日期' }),
      st('qd-say', { pose: 'stand-holding-paper', hold: 'pen', n: '講量序結果', d: '把量序跑出來的結果講給大家聽，附功能名、資料日期與量序版本', face: 'calm' }),
    ].forEach(s => { if (!C.SBY[s.k]) { C.STATES.push(s); C.SBY[s.k] = s; } });
  }
  const later = (sec, fn) => C.after(sec, () => { try { fn(); } catch (e) { console.warn('量序看板', e); } });
  const speak = (d, s) => { d.say.textContent = s; d.say.className = 'say'; d.say.dataset.empty = s ? '' : '1'; d.sayUntil = C.now() + Math.min(9, 3 + s.length * 0.1); d.arrived = true; };
  function pick(h) {
    const cur = slotNow(h), crew = cur ? [cur.lead, ...(cur.team || [])] : [];
    const ok = d => d && d.role && connected(d.role.id) && lastCall(d.role.id) && C.isFree(d) && !(S.served[d.role.id] > C.now() - 600);
    const pool = C.dolls.filter(ok);
    const pri = pool.filter(d => crew.includes(d.role.id));
    const list = pri.length ? pri : pool; if (!list.length) return null;
    return { d: list[Math.floor(Math.random() * list.length)], slot: pri.length ? cur : null };
  }
  function go(d, slot) {
    const c = lastCall(d.role.id), sp = S.spot; S.busy = true; S.served[d.role.id] = C.now();
    const off = ((S.said++ % 3) - 1) * 0.7, grid = C.navGrids && C.navGrids[F3];
    let pt = C.P(sp.x + off, sp.z); if (grid && C.nearestFree && !C.navFree(grid, pt)) pt = C.nearestFree(grid, pt) || pt;
    const ev = C.joinEvent([d], 'quantdesk', 1e6), tok = {}; d._qTok = tok;
    const done = () => { if (d._qTok !== tok) return; d._qTok = null;
      C.setState(d, 'qd-say', { dest: { stay: true }, say: '', quiet: true });
      const line = lineOf(c); speak(d, line);
      C.logDiary(d, `到 3F 量序作業看板報告：${line}`);
      C.feed(`${d.role.name}：${slot ? slot.title + '，' : ''}${line}`, d);
      later(10, () => { C.endEvent(ev); S.busy = false; S.nextAt = C.now() + 40 + Math.random() * 50; });
    };
    C.setState(d, 'qd-read', { dest: { fi: F3, pt, heading: sp.h }, say: '', note: slot ? `${slot.title}：去量序看板對結果` : '去量序看板對自己的量序結果' });
    d.onArrive = done;
    later(150, () => { if (d._qTok === tok) { C.setState(d, 'qd-read', { dest: { fi: F3, pt, heading: sp.h }, instant: true, quiet: true }); done(); } });
  }
  function init() {
    T = window.THREE; C = R.ctx; if (!T || !C || !C.FLOORS) return false;
    F3 = C.FLOORS.findIndex(f => f.tag === '3F'); if (F3 < 0) return false;
    addStates(); inited = true; S.nextAt = C.now() + 20; return true;
  }
  const QS = new URLSearchParams(location.search);
  let acc = 0;
  R.zone({
    id: 'quantdesk-3f', floor_tag: '3F',
    room(r, g, fl, fi, h) { if (fl.tag !== '3F' || r.id !== 'fin') return; T = h.T || window.THREE; buildBoard(r, g); },
    tick(t, dt, focus) {
      if (!S.built) return;
      if (!inited) { if (!R.ctx || !init()) return; }
      if ((acc += dt) < 1) return; acc = 0;
      const mk = Math.floor(tpMs() / 60e3); if (mk !== S.mk && (focus === undefined || focus === -1 || focus === F3 || S.mk < 0)) { S.mk = mk; drawBoard(); }
      if (S.busy || QS.has('shot') || C.now() < S.nextAt || !Q()) return;
      const h = hourNow(); if (h < 6.5 || h > 22.5) return;   // 夜裡沒人上工（值班表最早 06:43、最晚 21:37）
      const p = pick(h); if (p) go(p.d, p.slot); else S.nextAt = C.now() + 30;
    },
  });
})();
