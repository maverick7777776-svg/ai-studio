/* 萬錨莊園：繪製畫面＋互動。鳥瞰點館 → 縮進室內 → 座位上的人顯示狀態與對話。
   圖片在 dashboard/estate/，頭像在 dashboard/estate/p/<角色 id>.jpg。
   座標都是圖片的百分比（0–100），圖是 1536×1024。 */
(() => {
'use strict';

const ROSTER = Array.isArray(window.__ROSTER__) ? window.__ROSTER__ : [];
const TALK = window.__TALK__ && Array.isArray(window.__TALK__.talks) ? window.__TALK__ : { talks: [], meetings: {} };
const byId = Object.fromEntries(ROSTER.map(r => [r.id, r]));

const DEPT = {
  direct:  { n: '行主陽台', c: '#c7a0e8' },
  project: { n: '引航室',   c: '#7cc4f0' },
  rnd:     { n: '墨工房',   c: '#e08a4a' },
  quality: { n: '驗圖檯',   c: '#d0505a' },
  design:  { n: '繪籤房',   c: '#3fb58a' },
  intel:   { n: '契檯',     c: '#b9bec6' },
  fin:     { n: '漂價廳',   c: '#36a3ad' },
};

/* 每個空間：鳥瞰熱點（x,y）、室內圖、說明、辦公席位或休憩位置 */
const ROOMS = [
  { id: 'study',    name: '書房',     sub: '行主陽台', dept: 'direct',  img: 'study',    at: [54, 12],
    desc: '黑大理石長桌，中間是整座島的沙盤。整面胡桃木抽屜牆收著每一張錨契。',
    seats: { boss: [60, 29], secretary: [85, 37], awakener: [20, 35] } },
  { id: 'pilot',    name: '引航館',   sub: '引航室',   dept: 'project', img: 'pilot',    at: [20, 22.5],
    desc: '原木觸控大桌，外面是緣側和苔庭。客人來談案子就坐在左邊的沙發。',
    seats: { manager: [59, 31], product: [52, 44], support: [74, 29], proposal: [85, 48] } },
  { id: 'forge',    name: '墨工館',   sub: '墨工房',   dept: 'rnd',     img: 'forge',    at: [39, 15],
    desc: '燒杉牆配機房，全息投影上是正在打的錨樁。',
    seats: { architect: [32, 38], builder: [59, 30], devops: [85, 43], frontend: [15, 43] } },
  { id: 'audit',    name: '驗圖館',   sub: '驗圖檯',   dept: 'quality', img: 'audit',    at: [30, 44], below: true,
    desc: '石垣城樓裡的長審桌，每份圖都要在這裡蓋印才能出霧關。',
    seats: { gatekeeper: [26, 38], inventory: [15, 47], legal: [40, 40], reviewer: [69, 39], security: [53, 58], tester: [81, 66], verifier: [91, 40] } },
  { id: 'atelier',  name: '繪籤館',   sub: '繪籤房',   dept: 'design',  img: 'atelier',  at: [27, 12],
    desc: '玻璃溫室，畫架、大提琴、手搖投影燈都在同一個房間。',
    seats: { artist: [24, 35], composer: [66, 39], ux: [50, 30], video: [85, 33], copywriter: [45, 62], growth: [13, 67] } },
  { id: 'contract', name: '契檯館',   sub: '契檯',     dept: 'intel',   img: 'contract', at: [46, 27],
    desc: '銅天秤立在正中，兩側是卷軸架和算盤。',
    seats: { finance: [48, 44], analyst: [62, 42], researcher: [9, 51] } },
  { id: 'drift',    name: '漂價廳',   sub: '操盤研究室', dept: 'fin',   img: 'drift',    at: [10.5, 13],
    desc: '玻璃穹頂下的看盤桌。只做研究，不給買賣建議。',
    seats: { 'fin-chief': [13, 35], 'fin-watch': [51, 26], 'fin-research': [43, 40], 'fin-model': [65, 38], 'fin-news': [78, 40], 'fin-chart': [30, 52] } },
  { id: 'living',   name: '客廳・餐廳', sub: '主屋',  img: 'living',   at: [68, 16],
    desc: '銅板挑高天花、水晶吊燈、十四人長餐桌。午餐和晚上大家會在這裡。掌杓人在廚房中島掌杓。',
    seats: { chef: [12, 56] },
    rest: [[30, 62], [43, 57], [58, 62], [70, 66], [79, 52], [87, 50], [93, 57], [20, 72], [50, 72]] },
  { id: 'tea',      name: '茶室',     sub: '錦鯉池上', img: 'tea',      at: [66, 33],
    desc: '茅草茶屋蓋在錦鯉池上，爐上的鐵壺一直在冒煙。',
    rest: [[24, 44], [34, 50], [58, 38], [86, 60]] },
  { id: 'gym',      name: '健身房',   sub: '懸崖玻璃屋', img: 'gym',    at: [84, 28],
    desc: '玻璃盒子挑出懸崖，旁邊是冷水池和三溫暖。',
    rest: [[27, 37], [60, 56], [76, 48], [45, 70]] },
  { id: 'pool',     name: '泳池露台', sub: '無邊際泳池', img: 'pool',   at: [86, 44], below: true,
    desc: '泳池邊緣直接接上霧海。',
    rest: [[66, 57], [72, 47], [56, 38], [50, 31], [90, 45]] },
  { id: 'guest',    name: '客房・湯屋', sub: '右翼',  img: 'guest',    at: [88, 15],
    desc: '檜木浴缸，戶外石砌溫泉，晚上可以看月亮。',
    rest: [[38, 58], [66, 47], [76, 40]] },
];
const ROOM = Object.fromEntries(ROOMS.map(r => [r.id, r]));
const homeOf = {};
ROOMS.forEach(r => r.seats && Object.keys(r.seats).forEach(id => { homeOf[id] = r.id; }));

/* ---------- 台灣時間、時段、色調 ---------- */
const FORCE_H = (() => { const v = new URLSearchParams(location.search).get('h'); return v !== null && /^\d{1,2}$/.test(v) && +v < 24 ? +v : null; })();   // ?h=14 可以預覽其他時段
function twNow() {
  const d = new Date(Date.now() + 8 * 3600e3);
  return { h: FORCE_H ?? d.getUTCHours(), m: FORCE_H === null ? d.getUTCMinutes() : 0, date: d.toISOString().slice(0, 10) };
}
function periodOf(h) {
  if (h >= 5 && h < 8) return '清晨'; if (h < 12 && h >= 8) return '上午'; if (h >= 12 && h < 13) return '午休';
  if (h >= 13 && h < 18) return '下午'; if (h >= 18 && h < 22) return '晚上'; return '深夜';
}
const GRADE = {
  清晨: { o: 'linear-gradient(180deg,rgba(255,178,110,.35),rgba(255,210,170,.12))', f: 'brightness(1.02) saturate(1.02)' },
  上午: { o: 'linear-gradient(180deg,rgba(255,250,235,.28),rgba(255,255,255,.08))', f: 'brightness(1.1) saturate(1.04)' },
  午休: { o: 'linear-gradient(180deg,rgba(255,248,225,.3),rgba(255,255,255,.1))',  f: 'brightness(1.12) saturate(1.05)' },
  下午: { o: 'linear-gradient(180deg,rgba(255,226,170,.28),rgba(255,240,210,.1))', f: 'brightness(1.06) saturate(1.06)' },
  晚上: { o: 'linear-gradient(180deg,rgba(255,140,70,.22),rgba(40,40,90,.18))',     f: 'brightness(.97) saturate(1.04)' },
  深夜: { o: 'linear-gradient(180deg,rgba(30,50,110,.45),rgba(10,20,50,.35))',      f: 'brightness(.82) saturate(.9) hue-rotate(-6deg)' },
};

/* 每個人今天的位置：上班在自己的館，午休去餐廳，下班後分散到生活區；用 id＋日期決定，整天固定 */
function hash(s) { let h = 2166136261; for (const c of s) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; }
let LIVE = {};   // npm run serve 時從 /data.json 來：{ id: { status, message, mood } }
function whereIs(id, period, date) {
  const live = LIVE[id];
  if (live && live.mood && live.mood.kind === 'suspended') return null;
  if (live && live.status === 'working') return homeOf[id];
  const r = hash(id + date + period);
  switch (period) {
    case '上午': case '下午': return homeOf[id];
    case '午休': return r < 0.7 ? 'living' : r < 0.82 ? 'tea' : homeOf[id];
    case '清晨': return r < 0.25 ? 'gym' : r < 0.4 ? 'pool' : r < 0.5 ? 'tea' : homeOf[id];
    case '晚上': return r < 0.3 ? homeOf[id] : r < 0.55 ? 'living' : r < 0.68 ? 'tea' : r < 0.82 ? 'gym' : 'pool';
    default:     return r < 0.15 ? homeOf[id] : r < 0.3 ? 'guest' : null;   // 深夜：多數回家睡了
  }
}

let ENV, PLACE = {};    // PLACE[roomId] = [{ id, x, y }]
function computePlaces() {
  const t = twNow(); ENV = { ...t, period: periodOf(t.h) };
  PLACE = Object.fromEntries(ROOMS.map(r => [r.id, []]));
  const used = Object.fromEntries(ROOMS.map(r => [r.id, 0]));
  ROSTER.slice().sort((a, b) => hash(a.id + ENV.date) - hash(b.id + ENV.date)).forEach(p => {
    let at = whereIs(p.id, ENV.period, ENV.date); if (!at || !ROOM[at]) return;
    const room = ROOM[at];
    if (room.seats) { const s = room.seats[p.id]; if (s) { PLACE[at].push({ id: p.id, x: s[0], y: s[1] }); return; } }
    const slot = room.rest && room.rest[used[at]];
    if (!slot) { at = homeOf[p.id]; const s = at && ROOM[at].seats[p.id]; if (s) PLACE[at].push({ id: p.id, x: s[0], y: s[1] }); return; }
    used[at]++; PLACE[at].push({ id: p.id, x: slot[0], y: slot[1] });
  });
}
function statusOf(id) {
  if (LIVE[id] && LIVE[id].status) return LIVE[id].status;
  const at = Object.keys(PLACE).find(k => PLACE[k].some(p => p.id === id));
  return at && at === homeOf[id] && ['上午', '下午'].includes(ENV.period) ? 'working' : 'waiting';
}
const STATUS_N = { working: '工作中', waiting: '空檔', done: '剛完成', error: '卡住了' };

/* ---------- DOM ---------- */
const $ = s => document.querySelector(s);
const island = $('#island'), room = $('#room'), spotsEl = $('#spots'), seatsEl = $('#seats');
const card = $('#card'), cardBody = $('#cardBody');
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function applyGrade() {
  const g = GRADE[ENV.period];
  document.querySelectorAll('.scene').forEach(sc => { sc.querySelector('.grade').style.background = g.o; sc.querySelector('img.bg').style.filter = g.f; });
  const hh = String(ENV.h).padStart(2, '0'), mm = String(ENV.m).padStart(2, '0');
  $('#clock').innerHTML = `<b>${hh}:${mm}</b>台灣時間・${ENV.period}`;
}

function renderSpots() {
  spotsEl.innerHTML = ROOMS.map(r => {
    const n = PLACE[r.id].length, d = r.dept ? DEPT[r.dept] : null;
    return `<button class="spot${r.below ? ' below' : ''}" data-id="${r.id}" style="left:${r.at[0]}%;top:${r.at[1]}%" aria-label="${esc(r.name)}，${n} 人">
      <span class="ring"></span><span class="dot"></span>
      <span class="tag"${d ? ` style="border-left:3px solid ${d.c}"` : ''}><b>${esc(r.name)}</b><i>${esc(r.sub)}</i>${n ? `<span class="n">${n}</span>` : ''}</span></button>`;
  }).join('');
  spotsEl.querySelectorAll('.spot').forEach(b => b.onclick = () => go(b.dataset.id));
}

function renderDock() {
  $('#dock').innerHTML = `<button data-id="" class="${cur ? '' : 'cur'}"><img src="estate/island.jpg" alt=""><span>鳥瞰</span></button>` +
    ROOMS.map(r => `<button data-id="${r.id}" class="${cur === r.id ? 'cur' : ''}"><img src="estate/${r.img}.jpg" alt="" loading="lazy"><span>${esc(r.name)}</span></button>`).join('');
  $('#dock').querySelectorAll('button').forEach(b => b.onclick = () => go(b.dataset.id || null));
}

let cur = null, talkTimer = null;
function go(id, { push = true } = {}) {
  if (id && !ROOM[id]) id = null;
  closeCard(); stopTalk();
  if (!id) {
    cur = null; document.body.classList.remove('inroom');
    room.classList.remove('on'); island.classList.remove('away'); island.style.transform = '';
    $('#crumb').textContent = '';
  } else {
    const r = ROOM[id], wasIn = !!cur; cur = id;
    island.style.transformOrigin = `${r.at[0]}% ${r.at[1]}%`;
    const show = () => {
      room.querySelector('img.bg').src = `estate/${r.img}.jpg`;
      room.querySelector('img.bg').alt = r.name;
      $('#roomInfo h2').textContent = r.name;
      $('#roomInfo p').textContent = r.desc;
      renderSeats(r);
      room.classList.add('on');
      startTalk();
    };
    document.body.classList.add('inroom');
    $('#crumb').textContent = `${r.name}・${r.sub}`;
    if (wasIn) { room.classList.remove('on'); setTimeout(show, 450); }
    else { island.style.transform = 'scale(2.4)'; island.classList.add('away'); setTimeout(show, 350); }
  }
  renderDock(); centerOn(id ? 50 : null);
  if (push) history.pushState(null, '', id ? '#' + id : location.pathname + location.search);
}

/* 直式手機時舞台可以左右滑；切換時把重點捲到中間 */
const stage = $('#stage'), frame = $('#frame');
function centerOn(x) {
  if (stage.scrollWidth <= stage.clientWidth + 2) return;
  const target = x === null ? 50 : x;
  stage.scrollTo({ left: frame.clientWidth * target / 100 - stage.clientWidth / 2, behavior: 'smooth' });
}

function renderSeats(r) {
  seatsEl.innerHTML = PLACE[r.id].map((p, i) => {
    const who = byId[p.id], d = DEPT[who.dept] || { c: '#d8b46a' };
    return `<button class="seat" data-id="${p.id}" style="left:${p.x}%;top:${p.y}%;--c:${d.c};animation-delay:${0.25 + i * 0.07}s" aria-label="${esc(who.name)}，${esc(who.post)}">
      <span class="face" style="background-image:url(estate/p/${p.id}.jpg)"><span class="st ${statusOf(p.id)}"></span></span><span class="nm">${esc(who.name)}</span></button>`;
  }).join('') + '<div class="bubble" id="bub"></div>';
  if (!PLACE[r.id].length) seatsEl.insertAdjacentHTML('afterbegin', `<div class="bubble on" style="left:50%;top:55%;transform:translate(-50%,-50%)">${ENV.period === '深夜' ? '夜深了，這裡沒有人。' : '現在沒有人在這裡。'}</div>`);
  seatsEl.querySelectorAll('.seat').forEach(b => b.onclick = e => { e.stopPropagation(); openCard(b.dataset.id); });
}

/* ---------- 對話泡泡 ---------- */
function stopTalk() { clearTimeout(talkTimer); talkTimer = null; }
function say(id, text, think) {
  const p = cur && PLACE[cur].find(x => x.id === id), b = $('#bub'); if (!p || !b) return;
  b.className = 'bubble' + (think ? ' think' : ''); b.style.left = p.x + '%'; b.style.top = p.y + '%'; b.textContent = text;
  requestAnimationFrame(() => b.classList.add('on'));
}
function startTalk() {
  const here = new Set(PLACE[cur].map(p => p.id)); if (!here.size) return;
  const pairs = TALK.talks.filter(t => here.has(t.a) && here.has(t.b));
  let queue = [];
  const next = () => {
    const b = $('#bub'); if (!b || !cur) return;
    if (!queue.length) {
      b.classList.remove('on');
      if (pairs.length && Math.random() < 0.75) {
        const t = pairs[Math.floor(Math.random() * pairs.length)];
        queue = t.lines.map(l => ({ id: l[0] ? t.b : t.a, text: l[1], think: l[2] === 'think' }));
      } else {
        const ids = [...here], id = ids[Math.floor(Math.random() * ids.length)];
        queue = [{ id, text: lineFor(id) }];
      }
      talkTimer = setTimeout(next, 1400); return;
    }
    const l = queue.shift(); b.classList.remove('on');
    setTimeout(() => say(l.id, l.text, l.think), 220);
    talkTimer = setTimeout(next, Math.min(5200, 1900 + l.text.length * 70));
  };
  talkTimer = setTimeout(next, 1200);
}
function lineFor(id) {
  if (LIVE[id] && LIVE[id].message) return LIVE[id].message;
  const mine = [];
  Object.values(TALK.meetings || {}).forEach(m => (m.items || []).forEach(([who, t]) => { if (who === id) mine.push(t); }));
  if (mine.length) return mine[Math.floor(Math.random() * mine.length)];
  const p = byId[id]; return `今天在練「${(p.skills || [])[0] || p.post}」。`;
}

/* ---------- 人物卡 ---------- */
function openCard(id) {
  const p = byId[id]; if (!p) return;
  const d = DEPT[p.dept] || { n: '', c: '#d8b46a' }, st = statusOf(id);
  const sup = p.sup && byId[p.sup] ? byId[p.sup].name : '';
  const msg = (LIVE[id] && LIVE[id].message) || lineFor(id);
  card.style.setProperty('--c', d.c);
  cardBody.innerHTML = `<div class="hd"><img src="estate/p/${id}.jpg" alt=""><div><h3>${esc(p.name)}</h3>
    <div class="post">${esc(d.n)}・${esc(p.post)}${p.lead ? '・館主' : ''}</div><div class="post">${STATUS_N[st] || st}${sup ? `・向 ${esc(sup)} 回報` : ''}</div></div></div>
    <div class="msg">${esc(msg)}</div>
    <div class="lbl">拿手</div><ul>${(p.skills || []).slice(0, 5).map(s => `<li>${esc(s)}</li>`).join('')}</ul>`;
  card.classList.add('on');
  seatsEl.querySelectorAll('.seat').forEach(b => b.classList.toggle('sel', b.dataset.id === id));
}
function closeCard() { card.classList.remove('on'); seatsEl.querySelectorAll('.seat.sel').forEach(b => b.classList.remove('sel')); }
card.querySelector('.x').onclick = closeCard;
room.addEventListener('click', closeCard);

/* ---------- 看板即時資料（npm run serve 才有） ---------- */
async function loadLive() {
  if (!/^https?:/.test(location.protocol)) return;
  try {
    const r = await fetch('/data.json', { cache: 'no-store' }); if (!r.ok) return;
    const data = await r.json(); const roles = data.roles || (data.office && data.office.roles) || [];
    const next = {}; roles.forEach(x => { if (x && x.id) next[x.id] = { status: x.state && x.state.status, message: x.state && x.state.message, mood: x.state && x.state.mood }; });
    LIVE = next; refresh(false);
  } catch (e) { /* 單獨開啟時沒有資料 */ }
}

function refresh(full) {
  const before = ENV && ENV.period; computePlaces(); applyGrade();
  if (full || before !== ENV.period || !cur) renderSpots();
  if (cur && (full || before !== ENV.period)) { renderSeats(ROOM[cur]); stopTalk(); startTalk(); }
  else if (cur) seatsEl.querySelectorAll('.seat').forEach(b => { b.querySelector('.st').className = 'st ' + statusOf(b.dataset.id); });
}

$('#back').onclick = () => go(null);
addEventListener('keydown', e => { if (e.key === 'Escape') { if (card.classList.contains('on')) closeCard(); else if (cur) go(null); } });
addEventListener('popstate', () => go(location.hash.slice(1) || null, { push: false }));

refresh(true);
renderDock();
requestAnimationFrame(() => { if (stage.scrollWidth > stage.clientWidth + 2) stage.scrollLeft = (stage.scrollWidth - stage.clientWidth) / 2; });
if (location.hash.length > 1) go(location.hash.slice(1), { push: false });
setInterval(() => refresh(false), 60e3);
loadLive(); setInterval(loadLive, 15e3);
ROOMS.forEach(r => { const i = new Image(); i.src = `estate/${r.img}.jpg`; });   // 預先載入，切換時不閃
})();
