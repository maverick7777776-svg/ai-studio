/* 夜航・外景旅程（工作室的人上站）
 * 工作室名冊上的每一位角色，都站在燈籠渡口的某個角落：主事的在月台、專案的在北岸步道、研發的守著投影大燈、
 * 品質關的在夜市街、設計的在水上看台與河階、情報分析的在渡口屋前、金融研究的沿著河岸。
 * 下車走到他旁邊會轉頭看你，按「找〈名字〉」就翻開他的那一頁：座右銘、專屬能力與代價、職責、專長、工具、作品集。
 * 這些內容全部來自 roles/*.json 與 memory/works/（node tools/studio.mjs dashboard 產生 dashboard/crew.js），是名冊資料，不是即時狀態。
 * 每個人的樣子都不一樣：髮型、圍巾、衣服深淺、身高由他的 id 算出來，固定不變；腳邊一盞部門顏色的小燈。
 */
(function () {
'use strict';
const JY = window.JY, DATA = window.__CREW__; if (!JY || JY.failed || !DATA || !JY.stations || !JY.stations[0] || !JY.craft) return;
const T = JY.T, G = JY.G, CR = JY.craft, world = JY.world, clock = JY.clock, mix = JY.mix, clamp = JY.clamp, TIER = JY.TIER;
const sn = JY.stations[0], grp = world.biomes[0], F = world.ferry, W = JY.walk;
const $ = id => document.getElementById(id);
const pu = x => F.U0 + x, pz = y => F.Z0 + F.TY - y;

/* ---------- 部門：名字、顏色、站在哪裡、平常看哪邊 ---------- */
const DEPT = {
  direct:  { nm: '主事',     at: '月台',           col: 0xc98a3c, look: [38, 43],  pts: [[25, 52.9], [47, 52.9], [54, 52.6]] },
  project: { nm: '專案',     at: '北岸步道西段',   col: 0x4f6a8a, look: [50, 70],  pts: [[20, 59], [44, 59.5], [66, 59], [84, 59.5]] },
  rnd:     { nm: '研發',     at: '投影大燈旁',     col: 0x5d7a62, look: [100, 17], pts: [[93.4, 12.8], [106.6, 12.8], [93.4, 21.2], [106.6, 21.2]] },
  quality: { nm: '品質關',   at: '夜市街',         col: 0x8a4a40, look: [46, 22],  pts: [[21, 25.2], [30, 19.1], [38, 25.2], [52, 19.1], [58, 25.2], [70, 19.1], [74, 25.2]] },
  design:  { nm: '設計',     at: '水上看台與河階', col: 0x7a5a9a, look: [100, 93], pts: [[70, 73], [86, 76], [112, 76], [128, 73], [153, 60.5], [163, 60.5]] },
  intel:   { nm: '情報分析', at: '渡口屋前與碼頭', col: 0x3f7a80, look: [176, 70], pts: [[176, 52], [179.5, 57.5], [170, 74]] },
  fin:     { nm: '金融研究', at: '河岸步道',       col: 0xd3c6a8, look: [110, 70], pts: [[100, 59.5], [112, 58.8], [124, 59.5], [142, 59], [168, 59], [188, 59]] }
};
const ORDER = ['direct', 'project', 'rnd', 'quality', 'design', 'intel', 'fin'];

/* ---------- 照平面圖找站得住的地方（跟下車走走用同一套規則） ---------- */
function stand(x, y) {
  let h = null;
  for (const z of sn.plan.zones) { if (x < z.x || x > z.x + z.w || y < z.y || y > z.y + z.h) continue;
    if (z.kind === 'building' || z.kind === 'hero' || z.kind === 'pit') return null;
    if (z.kind !== 'walk' || z.id === 'summer_seating' || x < z.x + .4 || x > z.x + z.w - .4 || y < z.y + .4 || y > z.y + z.h - .4) continue;
    const zh = sn.height(z.id, x, y); if (h == null || zh > h) h = zh; }
  if (h == null) return null;
  if (sn.solid && sn.solid.some(b => x > b[0] - .4 && x < b[1] + .4 && y > b[2] - .4 && y < b[3] + .4 && h + 1 > b[4] && h + 1 < b[5])) return null;
  return h;
}
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const CREW = [], byId = {};
ORDER.forEach(d => { const D = DEPT[d]; let k = 0;
  DATA.filter(p => p.dept === d).sort((a, b) => b.lead - a.lead || (a.id < b.id ? -1 : 1)).forEach(p => {
    const a = D.pts[k % D.pts.length], lap = k / D.pts.length | 0; k++; let pos = null;
    for (let r = lap * 1.8; r < 8 && !pos; r += .6) for (let i = 0; i < (r ? 10 : 1) && !pos; i++) { const x = a[0] + Math.cos(i * .63 + lap) * r, y = a[1] + Math.sin(i * .63 + lap) * r, h = stand(x, y);
      if (h != null && !CREW.some(c => Math.hypot(c.x - x, c.y - y) < 1.8) && !sn.spots.some(s => Math.hypot(s.x - x, s.y - y) < 1.6)) pos = { x, y, h }; }
    if (!pos) return;
    const hs = hash(p.id), home = Math.atan2(D.look[0] - pos.x, -(D.look[1] - pos.y)) + ((hs >>> 9) % 100 / 100 - .5) * .9;
    const c = { p, d, D, x: pos.x, y: pos.y, h: pos.h, hair: p.lead && d === 'direct' ? 3 : hs % 4, scarf: (hs >>> 3) % 5, s: (p.lead ? 1.02 : .9) + ((hs >>> 6) % 100) / 100 * .12, home, ry: home, ph: (hs % 628) / 100 };
    CREW.push(c); byId[p.id] = c; }); });
if (!CREW.length) return;

/* ---------- 小人：同款髮型與圍巾的共用一組實例；衣服是部門色，每個人深淺不同 ---------- */
const crowds = {}, cg = new T.Group(); grp.add(cg);
CREW.forEach(c => { const key = c.hair + '_' + c.scarf; (crowds[key] = crowds[key] || { hair: c.hair, scarf: c.scarf, list: [] }).list.push(c); });
Object.values(crowds).forEach(o => { o.c = CR.crowd(CR.figure(o.hair, 0, o.scarf < 4 ? CR.SCARF[o.scarf] : 0), o.list.length); cg.add(o.c.group);
  o.list.forEach(c => { const col = new T.Color(c.D.col), hs = hash(c.p.id + 'c'); col.offsetHSL(((hs % 9) - 4) * .004, 0, ((hs >>> 4) % 9 - 4) * .018);
    c.crowd = o.c; c.i = o.c.put(pu(c.x), c.h, pz(c.y), c.ry, c.s, col, c.ph, 0); }); o.c.commit(); });

/* 腳邊的小燈：部門顏色，晚上亮、白天只是一盞紙燈 */
const lampG = new T.BoxGeometry(.16, .22, .16), lampM = new T.MeshBasicMaterial({ color: 0xffffff }), lamps = new T.InstancedMesh(lampG, lampM, CREW.length); lamps.frustumCulled = false;
const capM = new T.InstancedMesh(G.merge([G.box(.2, .03, .2, 0x20160e, 0, .125, 0), G.box(.2, .03, .2, 0x20160e, 0, -.125, 0)]), CR.mWall, CREW.length); capM.frustumCulled = false;
{ const m = new T.Matrix4(), col = new T.Color();
  CREW.forEach((c, i) => { const a = c.home + 1.1, x = pu(c.x) + Math.sin(a) * .42, z = pz(c.y) + Math.cos(a) * .42; m.makeTranslation(x, c.h + .14, z); lamps.setMatrixAt(i, m); capM.setMatrixAt(i, m);
    col.set(c.D.col).lerp(new T.Color(0xffd9a0), .45); lamps.setColorAt(i, col); c.lamp = [x, c.h + .14, z]; });
  cg.add(lamps, capM); }
const glow = G.glows ? G.glows(CREW.reduce((a, c) => a.concat(c.lamp), []), 1.6, .9, .45, .9) : null; if (glow) cg.add(glow);

/* 頭上的名牌：走近了才浮出來 */
function tagTex(c) {
  const cv = document.createElement('canvas'); cv.width = 320; cv.height = 112; const g = cv.getContext('2d'), col = '#' + new T.Color(c.D.col).getHexString();
  g.fillStyle = 'rgba(16,14,20,.82)'; const r = 22; g.beginPath(); g.moveTo(r, 4); g.arcTo(316, 4, 316, 108, r); g.arcTo(316, 108, 4, 108, r); g.arcTo(4, 108, 4, 4, r); g.arcTo(4, 4, 316, 4, r); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(247,238,219,.5)'; g.lineWidth = 2; g.stroke(); g.fillStyle = col; g.fillRect(22, 20, 6, 72);
  g.fillStyle = '#f7eedb'; g.font = '600 44px "Noto Serif TC","Songti TC","PMingLiU",serif'; g.textBaseline = 'middle'; g.fillText(c.p.name, 42, 42, 262);
  g.fillStyle = 'rgba(247,238,219,.72)'; g.font = '24px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif'; g.fillText(c.p.post, 42, 84, 262);
  const t = new T.CanvasTexture(cv); if ('colorSpace' in t) t.colorSpace = T.SRGBColorSpace || t.colorSpace; return t;
}
const tags = new T.Group(); cg.add(tags);
CREW.forEach(c => { const sp = new T.Sprite(new T.SpriteMaterial({ map: null, transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false })); sp.scale.set(1.5, .525, 1); sp.position.set(pu(c.x), c.h + 1.9 * c.s + .25, pz(c.y)); sp.visible = false; sp.renderOrder = 5; tags.add(sp); c.tag = sp; });

/* ---------- 每格：走近的人轉頭看你、名牌淡入 ---------- */
let seen = {}; try { seen = JSON.parse(localStorage.getItem('yehang.crew') || '{}'); } catch (e) {}
world.tick.push(dt => {
  if (!grp.visible) return;
  const nk = clamp(1 - clock.day + .12, .12, 1); lampM.color.setRGB(.55 + 1.9 * nk, .5 + 1.1 * nk, .42 + .5 * nk); if (glow) { glow.material.color.setRGB(1.5 * nk, .8 * nk, .4 * nk); glow.visible = nk > .2; }
  const on = W && W.active && W.sn === sn; tags.visible = on; if (!on) { cg.userData.t = 0; return; }
  const touched = new Set();
  for (const c of CREW) { const dx = W.x - c.x, dy = W.y - c.y, d = Math.hypot(dx, dy), nearK = d < 5.5 ? 1 : 0;
    const want = nearK ? Math.atan2(dx, -dy) : c.home; let df = ((want - c.ry + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
    if (Math.abs(df) > .01) { c.ry += df * Math.min(1, dt * 5); c.crowd.move(c.i, pu(c.x), c.h, pz(c.y), c.ry, c.s); touched.add(c.crowd); }
    const op = clamp((15 - d) / 4, 0, 1) * (Math.abs(W.hs - c.h) < 3 ? 1 : 0), m = c.tag.material;
    if (op > 0 && !m.map) { m.map = tagTex(c); m.needsUpdate = true; }
    m.opacity += (op - m.opacity) * Math.min(1, dt * 6); c.tag.visible = m.opacity > .02; }
  touched.forEach(c => c.touch());
});

/* ---------- 名冊面板 ---------- */
const UI = { box: $('crew'), body: $('crewBody'), ttl: $('crewTtl'), x: $('crewX'), list: $('crewList'), prev: $('crewPrev'), next: $('crewNext'), go: $('crewGo') };
const C = JY.crew = { list: CREW, byId, open: null, cur: null };
if (!UI.box) return;
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
const hex = c => '#' + new T.Color(c.D.col).getHexString();
const supName = id => { const s = DATA.find(p => p.id === id); return s ? s.name : ''; };
function showList() {
  C.cur = null; UI.ttl.textContent = '工作室名冊　' + CREW.length + ' 位'; UI.prev.hidden = UI.next.hidden = UI.go.hidden = UI.list.hidden = true;
  const met = CREW.filter(c => seen[c.p.id]).length;
  UI.body.innerHTML = '<p class="cw-note">每個人都站在燈籠渡口的某個角落。列車停靠時下車，走到他旁邊就能找他。已經見過 ' + met + ' 位。</p>' + ORDER.map(d => { const l = CREW.filter(c => c.d === d); if (!l.length) return '';
    return '<section><h4><i style="background:' + hex(l[0]) + '"></i>' + DEPT[d].nm + '<small>在' + DEPT[d].at + '</small></h4><div class="cw-grid">' + l.map(c => '<button data-id="' + c.p.id + '"' + (seen[c.p.id] ? ' class="met"' : '') + '><b>' + esc(c.p.name) + '</b><span>' + esc(c.p.post) + '</span></button>').join('') + '</div></section>'; }).join('')
    + '<p class="cw-foot">內容來自工作室的角色設定與作品集，是名冊資料，不是即時狀態。</p>';
  UI.body.scrollTop = 0;
}
function showOne(c) {
  C.cur = c; const p = c.p; UI.ttl.textContent = DEPT[c.d].nm + '　' + (CREW.indexOf(c) + 1) + '／' + CREW.length; UI.prev.hidden = UI.next.hidden = UI.list.hidden = false;
  UI.go.hidden = !(W && W.active && W.sn === sn);
  const li = a => a.map(x => '<li>' + esc(x) + '</li>').join('');
  UI.body.innerHTML = '<header class="cw-head" style="--dc:' + hex(c) + '"><div><h3 class="serif">' + esc(p.name) + '</h3><p>' + esc(p.post) + '　·　' + DEPT[c.d].nm + (p.sup ? '　·　向' + esc(supName(p.sup)) + '報告' : '') + '</p></div><span>在' + DEPT[c.d].at + '</span></header>'
    + (p.motto ? '<blockquote class="serif">' + esc(p.motto) + '</blockquote>' : '')
    + (p.ability ? '<section><h4>專屬能力</h4><p><b>' + esc(p.ability.name) + '</b>　' + esc(p.ability.desc) + '</p>' + (p.ability.cost ? '<p class="cw-dim">代價：' + esc(p.ability.cost) + '</p>' : '') + '</section>' : '')
    + (p.mind || p.tone ? '<section><h4>個性</h4><p>' + esc(p.mind) + (p.tone ? '<span class="cw-dim">　口頭上：' + esc(p.tone) + '</span>' : '') + '</p></section>' : '')
    + (p.duties.length ? '<section><h4>負責</h4><ul>' + li(p.duties) + '</ul></section>' : '')
    + (p.skills.length ? '<section><h4>專長</h4><ul>' + li(p.skills) + '</ul></section>' : '')
    + (p.tools.length ? '<section><h4>手上的工具</h4><div class="cw-chips">' + p.tools.map(t => '<i>' + esc(t.length > 26 ? t.slice(0, 25) + '…' : t) + '</i>').join('') + '</div></section>' : '')
    + '<section><h4>作品集</h4>' + (p.works.length ? '<ul class="cw-works">' + p.works.map(w => '<li><time>' + esc(w.date) + '</time><b>' + esc(w.kind) + '</b>' + esc(w.name) + (w.note ? '<small>' + esc(w.note) + '</small>' : '') + '</li>').join('') + '</ul>' : '<p class="cw-dim">還沒有登記作品。</p>') + '</section>';
  UI.body.scrollTop = 0;
}
function showBoard() {
  C.cur = null; UI.ttl.textContent = '便利站公告欄　工作室最近的作品'; UI.prev.hidden = UI.next.hidden = UI.go.hidden = true; UI.list.hidden = false;
  const all = []; CREW.forEach(c => c.p.works.forEach(w => all.push({ c, w }))); all.sort((m, n) => (m.w.date < n.w.date ? 1 : m.w.date > n.w.date ? -1 : 0));
  UI.body.innerHTML = '<p class="cw-note">店員每天半夜把大家交出來的東西釘上來。共 ' + all.length + ' 件，最新的在最上面；點名字可以看那個人。</p>'
    + (all.length ? '<ul class="cw-works cw-board">' + all.slice(0, 60).map(o => '<li><time>' + esc(o.w.date) + '</time><b>' + esc(o.w.kind) + '</b>' + esc(o.w.name) + '<small><button data-id="' + o.c.p.id + '"><i style="background:' + hex(o.c) + '"></i>' + esc(o.c.p.name) + '　' + esc(o.c.p.post) + '</button>' + (o.w.note ? '　' + esc(o.w.note) : '') + '</small></li>').join('') + '</ul>' : '<p class="cw-dim">公告欄還是空的。</p>')
    + '<p class="cw-foot">內容來自工作室的作品紀錄（memory/works），不是即時狀態。</p>';
  UI.body.scrollTop = 0;
}
C.board = () => { UI.box.hidden = false; document.body.classList.add('crew-open'); showBoard(); };
C.open = id => { const c = id && byId[id]; UI.box.hidden = false; document.body.classList.add('crew-open'); if (c) { if (!seen[id] && W && W.active) { seen[id] = 1; try { localStorage.setItem('yehang.crew', JSON.stringify(seen)); } catch (e) {} } showOne(c); } else showList(); };
C.close = () => { UI.box.hidden = true; document.body.classList.remove('crew-open'); };
/* 走到他旁邊：站到他面前一步半的地方，鏡頭轉過去看他 */
C.goto = c => { if (!(W && W.active && W.sn === sn)) return false;
  for (let k = 0; k < 16; k++) { const a = c.home + (k % 2 ? -1 : 1) * Math.ceil(k / 2) * .4, x = c.x + Math.sin(a) * 1.7, y = c.y - Math.cos(a) * 1.7;
    if (W.canStand(x, y) && Math.abs(W.hAt(x, y) - c.h) < .4) { W.seat = null; W.goal = null; W.x = x; W.y = y; W.h = W.hs = W.hAt(x, y); W.cam.yaw = Math.atan2(x - c.x, -(y - c.y)) + .75; W.cam.pitch = .16; W.cam.dist = 4.6; if (JY.sfx) JY.sfx.note(587.33, .04, .6); return true; } }
  return false; };
const stop = e => e.stopPropagation();
['pointerdown', 'pointermove', 'pointerup', 'click', 'wheel', 'touchstart', 'touchmove'].forEach(t => UI.box.addEventListener(t, stop, { passive: true }));
UI.body.addEventListener('click', e => { const b = e.target.closest('button[data-id]'); if (b) C.open(b.dataset.id); });
UI.x.addEventListener('click', C.close); UI.list.addEventListener('click', () => showList());
const stepTo = n => { if (!C.cur) return; const i = (CREW.indexOf(C.cur) + n + CREW.length) % CREW.length; showOne(CREW[i]); };
UI.prev.addEventListener('click', () => stepTo(-1)); UI.next.addEventListener('click', () => stepTo(1));
UI.go.addEventListener('click', () => { const c = C.cur; if (!c) return; if (C.goto(c)) { C.close(); W.say(c.p.name + '在這裡。' + (c.p.motto || '')); } });
[$('bCrew'), $('bCrewW')].forEach(b => b && b.addEventListener('click', e => { e.stopPropagation(); UI.box.hidden ? C.open() : C.close(); }));
addEventListener('keydown', e => { if (UI.box.hidden) return; if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); C.close(); } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { if (C.cur) { e.stopImmediatePropagation(); stepTo(e.key === 'ArrowLeft' ? -1 : 1); } } }, true);

/* 站上的互動點：走近就浮出「找〈名字〉」 */
CREW.forEach(c => sn.spots.push({ x: c.x, y: c.y, r: 2.3, label: '找' + c.p.name, act: () => C.open(c.p.id) }));
})();
