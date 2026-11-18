/* 夜航・外景旅程（停靠與下車走走）
 * 停靠：列車開到站上自己減速，停在月台。停十分鐘，開車前一分鐘拉汽笛；人還在外面走，車會等你回來。
 * 下車：哪裡能走、地面多高，全部照該站 GPT 平面圖的區塊算（每 0.5 公尺一格）：
 *   走道、橋、棧板能走；水面、建築、鐵道禁入不能走；天橋的樓梯要從樓梯口一階一階爬，從旁邊踩不上去。
 *   走近有事可做的地方（放紙燈、坐下看戲、買茶），畫面下方會浮出一個按鈕。
 * 操作：WASD 或方向鍵走、Shift 跑、E 互動；手機用左下角搖桿；點一下地面也會走過去；拖曳轉鏡頭、滾輪或兩指拉遠拉近。
 */
(function () {
'use strict';
const JY = window.JY; if (!JY || JY.failed) return;
const T = JY.T, Q = JY.Q, st = JY.state, Zt = JY.Zt, mod = JY.mod, L = JY.L, clamp = JY.clamp, mix = JY.mix, G = JY.G, clock = JY.clock;
const $ = id => document.getElementById(id);
const CELL = .5, STEP = .62;
const W = JY.walk = { active: false, sn: null, x: 0, y: 0, h: 0, hs: 0, cam: { yaw: 2.5, pitch: .34, dist: 9 }, seat: null, goal: null, view: null };
const PER_KEY = ['early_morning', 'morning', 'noon', 'afternoon', 'evening', 'late_night'], SE_KEY = ['spring', 'summer', 'autumn', 'winter'];

/* ===================== 格子：照平面圖算哪裡能走、多高 ===================== */
let grid = null, dirty = true;
W.dirty = () => { dirty = true; };
function build(sn) {
  const P = sn.plan, nx = Math.round(P.size[0] / CELL), ny = Math.round(P.size[1] / CELL), ok = new Uint8Array(nx * ny), hh = new Float32Array(nx * ny);
  const zs = P.zones.filter(z => z.kind !== 'prop' && (!sn.active || sn.active(z)));
  if (sn.cell) { for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const h = sn.cell((i + .5) * CELL, (j + .5) * CELL), k = j * nx + i; ok[k] = h == null ? 0 : 1; hh[k] = h == null ? -9 : h; } }   // 有高低層的站自己算每一格
  else for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const x = (i + .5) * CELL, y = (j + .5) * CELL; let walk = null, wh = -1e9, block = false, pit = false;
    for (const z of zs) { if (x < z.x || x > z.x + z.w || y < z.y || y > z.y + z.h) continue;
      if (z.kind === 'walk') { const h = sn.height(z.id, x, y); if (h > wh) { wh = h; walk = z; } }
      else if (z.kind === 'building' || z.kind === 'hero') block = true; else if (z.kind === 'pit') pit = true; }
    const k = j * nx + i; hh[k] = walk ? wh : -9; ok[k] = walk && !block && !(pit && !(sn.over && sn.over[walk.id])) ? 1 : 0; }
  grid = { nx, ny, ok, h: hh, sn }; dirty = false; drawMini(sn);
}
const cellAt = (x, y) => { if (!grid) return -1; const i = Math.floor(x / CELL), j = Math.floor(y / CELL); return (i < 0 || j < 0 || i >= grid.nx || j >= grid.ny) ? -1 : j * grid.nx + i; };
const hAt = (x, y) => { const k = cellAt(x, y); return k >= 0 ? grid.h[k] : -9; };
const okAt = (x, y, h) => { const k = cellAt(x, y); return k >= 0 && grid.ok[k] === 1 && Math.abs(grid.h[k] - h) <= STEP; };
W.hAt = (x, y) => hAt(x, y);
W.canStand = (x, y) => { const k = cellAt(x, y); return k >= 0 && grid.ok[k] === 1; };

/* 圖上的點 → 鏡頭用的相對座標（x 是在車頭前方幾公尺，z 是離軌道中心多遠） */
const relX = px => mod(W.sn.U0 + px - st.S + L / 2, L) - L / 2;
const latZ = py => W.sn.TY - py;

/* ===================== 自己：Q 版黏土小人，戴毛線帽、圍紅圍巾，手上提一盞小燈 ===================== */
const CR = JY.craft, av = new T.Group(); av.visible = false; JY.scene.add(av);
const avStand = CR.crowd(CR.figure(2, 0, 0xb5483a, true), 1), avSit = CR.crowd(CR.figure(2, 1, 0xb5483a, true), 1), AVC = new T.Color(0x34506a);
[avStand, avSit].forEach(c => { c.put(0, 0, 0, 0, 1, AVC, 0, 0); c.commit(); av.add(c.group); }); avSit.group.visible = false;
const avAni = [avStand, avSit].map(c => c.group.children[0].geometry.attributes.aAni);
/* 手上那盞小燈：一根短竿挑著 */
const lantMat = new T.MeshBasicMaterial({ color: 0xffffff }); lantMat.color.setRGB(2.4, 1.2, .45);
const lantern = new T.Group(); { const pole = new T.Mesh(G.cyl(.012, .012, .5, 4, 0x2a1a10, 0, 0, 0, 1.1), CR.mWall), l = new T.Mesh(new T.BoxGeometry(.15, .2, .15), lantMat), cap = new T.Mesh(G.merge([G.box(.18, .03, .18, 0x20160e, 0, .115, 0), G.box(.18, .03, .18, 0x20160e, 0, -.115, 0)]), CR.mWall);
  pole.position.set(.3, .72, .26); l.position.set(.3, .5, .5); cap.position.copy(l.position); lantern.add(pole, l, cap); av.add(lantern); }
const lantGlow = G.glows([.3, .5, .5], 2.2, 1.1, .4, 1.5); av.add(lantGlow);
/* 點地面時的小圈 */
const ring = new T.Mesh(new T.RingGeometry(.35, .5, 24).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xe9c27a, transparent: true, opacity: .8, depthWrite: false })); ring.visible = false; JY.scene.add(ring);

/* ===================== 介面 ===================== */
const UI = { walk: $('walk'), act: $('bAct'), back: $('bBack'), say: $('say'), info: $('walkInfo'), mini: $('mini'), dot: $('miniDot'), joy: $('joy') };
let sayT = 0, infoT = 0, near = null;
W.say = text => { if (!UI.say) return; UI.say.textContent = text; UI.say.classList.add('show'); sayT = 6 + text.length * .06; };
function drawMini(sn) {
  const c = UI.mini; if (!c) return; const g = c.getContext('2d'), P = sn.plan, sx = c.width / P.size[0], sy = c.height / P.size[1];
  g.fillStyle = '#efe4cc'; g.fillRect(0, 0, c.width, c.height);
  const COL = { water: '#9cc6d6', walk: '#f7efdc', building: '#e9b8b4', hero: '#e9c27a', pit: '#c9bfae', prop: null };
  if (sn.cell && grid && grid.sn === sn) { const lo = sn.levels ? Math.min(...sn.levels) : -1, hi = sn.levels ? Math.max(...sn.levels) : 0, cw = c.width / grid.nx, ch = c.height / grid.ny;
    g.fillStyle = '#c9bfae'; g.fillRect(0, 0, c.width, c.height);
    for (let j = 0; j < grid.ny; j++) for (let i = 0; i < grid.nx; i++) { const k = j * grid.nx + i; if (!grid.ok[k]) continue; const f = clamp((grid.h[k] - lo) / Math.max(1, hi - lo), 0, 1); g.fillStyle = 'hsl(' + (200 - 165 * f) + ',' + (30 + 30 * f) + '%,' + (62 + 30 * f) + '%)'; g.fillRect(i * cw, c.height - (j + 1) * ch, cw + .5, ch + .5); } }
  else   ['water', 'pit', 'walk', 'building', 'hero'].forEach(k => P.zones.forEach(z => { if (z.kind !== k || (sn.active && !sn.active(z))) return; g.fillStyle = COL[k]; g.fillRect(z.x * sx, c.height - (z.y + z.h) * sy, z.w * sx, z.h * sy); }));
  g.strokeStyle = '#6b5a44'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, c.height - P.track.y * sy); g.lineTo(c.width, c.height - P.track.y * sy); g.stroke();
  g.fillStyle = '#b5392a'; sn.spots.forEach(s => { g.beginPath(); g.arc(s.x * sx, c.height - s.y * sy, 3, 0, 6.3); g.fill(); });
  g.fillStyle = '#3a2a1a'; g.font = '600 15px "Noto Sans TC",sans-serif'; g.fillText(sn.name, 8, 18);
}
function info(sn) {
  if (!UI.info) return; const v = sn.plan.variation || {}, se = clock.season, pe = clock.period;
  UI.info.querySelector('.ck').textContent = clock.label(); UI.info.querySelector('.nm').textContent = sn.name;
  UI.info.querySelector('.v1').textContent = (v[PER_KEY[pe]] || '').replace(/^「[^」]*」時/, '');
  UI.info.querySelector('.v2').textContent = clock.seasons[se] + '：' + (v[SE_KEY[se]] || '');
  UI.info.classList.remove('show'); void UI.info.offsetWidth; UI.info.classList.add('show'); infoT = 0;
}

/* ===================== 上下車 ===================== */
W.enter = sn => {
  if (!sn || W.active) return; if (dirty || !grid || grid.sn !== sn) build(sn);
  W.sn = sn; W.active = true; W.x = sn.plan.arrival[0]; W.y = sn.plan.arrival[1]; W.h = W.hs = hAt(W.x, W.y); W.seat = null; W.goal = null; W.cam.yaw = 2.5; W.cam.pitch = .34; W.cam.dist = 9; face = 2.5;
  if (W.onEnter) W.onEnter(sn); if (W.gate) W.gate.enter(sn);
  av.visible = true; if (UI.walk) UI.walk.hidden = false; document.body.classList.add('walking'); info(sn);
  W.say(sn.hello || '從月台的星號下車，四處走走。');
  if (JY.sfx) JY.sfx.note(659.25, .04, .8);
};
W.leave = quiet => {
  if (!W.active) return; if (!quiet && W.gate && !W.gate.board(W.sn)) return; W.active = false; av.visible = false; ring.visible = false; if (UI.walk) UI.walk.hidden = true; document.body.classList.remove('walking'); keys.clear(); joy.x = joy.y = 0;
  if (!quiet && JY.stop) JY.stop.boarded();
};

/* ===================== 操作 ===================== */
const keys = new Set(), MOVE = new Set(['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright']);
addEventListener('keydown', e => { if (!W.active) return; const k = e.key.toLowerCase(); if (MOVE.has(k)) { keys.add(k); e.preventDefault(); } else if (k === 'e' || k === 'enter') { e.preventDefault(); act(); } else if (k === 'escape') W.leave(); });
addEventListener('keyup', e => keys.delete(e.key.toLowerCase())); addEventListener('blur', () => keys.clear());
const joy = { x: 0, y: 0, id: null };
if (UI.joy) { const knob = UI.joy.querySelector('i'), R = 46;
  const mv = e => { const r = UI.joy.getBoundingClientRect(); let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2); const l = Math.hypot(dx, dy); if (l > R) { dx *= R / l; dy *= R / l; } joy.x = dx / R; joy.y = -dy / R; knob.style.transform = `translate(${dx}px,${dy}px)`; };
  UI.joy.addEventListener('pointerdown', e => { e.stopPropagation(); joy.id = e.pointerId; try { UI.joy.setPointerCapture(e.pointerId); } catch (_) {} mv(e); });
  UI.joy.addEventListener('pointermove', e => { if (e.pointerId === joy.id) mv(e); });
  const up = e => { if (e.pointerId !== joy.id) return; joy.id = null; joy.x = joy.y = 0; knob.style.transform = ''; }; UI.joy.addEventListener('pointerup', up); UI.joy.addEventListener('pointercancel', up); }
W.drag = (dx, dy) => { W.cam.yaw -= dx * .0062; W.cam.pitch = clamp(W.cam.pitch + dy * .0045, .04, 1.3); };
W.zoom = k => { W.cam.dist = clamp(W.cam.dist * k, 3.2, 40); };
const ray = new T.Raycaster(), ndc = new T.Vector2(), plane = new T.Plane(new T.Vector3(0, 1, 0), 0), hit = new T.Vector3();
W.tap = (cx, cy) => { if (!W.active) return; const r = JY.renderer.domElement.getBoundingClientRect(); ndc.set((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, JY.camera);
  for (const lv of [W.hs].concat(W.sn.levels || [-1, -.55, -.85])) { plane.constant = -lv; if (!ray.ray.intersectPlane(plane, hit)) continue; const px = hit.x - relX(0), py = W.sn.TY - (hit.z - Zt(W.sn.U0 + px));
    if (W.canStand(px, py) && Math.abs(hAt(px, py) - lv) < .3) { W.goal = { x: px, y: py, t: 0 }; W.seat = null; ring.visible = true; ring.position.set(relX(px), hAt(px, py) + .05, hit.z); return; } } };
UI.act && UI.act.addEventListener('click', e => { e.stopPropagation(); act(); });
UI.back && UI.back.addEventListener('click', e => { e.stopPropagation(); W.leave(); });
function act() { if (near && W.active) near.act(W); }
W.sit = o => { W.seat = o; W.goal = null; W.x = o.x; W.y = o.y; W.h = hAt(o.x, o.y); };

/* ===================== 每格 ===================== */
let face = 0, phase = 0, still = 0, camD = 9;
W.update = dt => {
  if (!W.active || !(dt > 0)) return; const sn = W.sn; if (dirty) build(sn);
  let ix = joy.x, iz = joy.y; if (keys.has('w') || keys.has('arrowup')) iz += 1; if (keys.has('s') || keys.has('arrowdown')) iz -= 1; if (keys.has('a') || keys.has('arrowleft')) ix -= 1; if (keys.has('d') || keys.has('arrowright')) ix += 1;
  const yaw = W.cam.yaw, fx = -Math.sin(yaw), fz = -Math.cos(yaw);
  let mx = fx * iz - fz * ix, mz = fz * iz + fx * ix;
  if (ix || iz) { W.goal = null; W.seat = null; ring.visible = false; }
  if (W.goal) { const dx = W.goal.x - W.x, dy = W.goal.y - W.y, d = Math.hypot(dx, dy); if (d < .35) { W.goal = null; ring.visible = false; } else { mx = dx / d; mz = -dy / d; } }
  const len = Math.hypot(mx, mz); if (len > 1) { mx /= len; mz /= len; }
  const run = keys.has('shift') || Math.hypot(joy.x, joy.y) > .92 || (W.goal && Math.hypot(W.goal.x - W.x, W.goal.y - W.y) > 14), sp = (run ? 6.2 : 3.3) * Math.min(1, len);
  let moved = 0;
  if (sp > .01) { const dx = mx * sp * dt, dy = -mz * sp * dt, x0 = W.x, y0 = W.y;
    const go = (x, y) => { if (!okAt(x, y, W.h)) return false; const l = Math.hypot(x - W.x, y - W.y) || 1, h2 = hAt(x, y); if (!okAt(x + (x - W.x) / l * .3, y + (y - W.y) / l * .3, h2)) return false; W.x = x; W.y = y; W.h = h2; return true; };
    if (!go(W.x + dx, W.y + dy)) { if (Math.abs(dx) > Math.abs(dy) ? !go(W.x + dx, W.y) && !go(W.x, W.y + dy) : !go(W.x, W.y + dy) && !go(W.x + dx, W.y)) {} }
    moved = Math.hypot(W.x - x0, W.y - y0) / dt; const want = Math.atan2(mx, mz); let df = mod(want - face + Math.PI, Math.PI * 2) - Math.PI; face += df * Math.min(1, dt * 12); }
  if (W.goal) { W.goal.t += dt; still = moved < .2 ? still + dt : 0; if (still > .5 || W.goal.t > 30) { W.goal = null; ring.visible = false; } }
  W.hs += (W.h - W.hs) * Math.min(1, dt * 14);
  /* 小人：走路擺手擺腳，坐下就把腳伸直 */
  const wk = clamp(moved / 3.3, 0, 1.6); phase += dt * (3 + moved * 2.4);
  const sit = !!W.seat; avStand.group.visible = !sit; avSit.group.visible = sit; lantern.visible = !sit;
  avAni.forEach(at => { at.setXYZ(0, phase, sit ? 0 : Math.min(1.25, wk), 0); at.needsUpdate = true; });
  const bob = sit ? 0 : Math.abs(Math.sin(phase)) * .03 * Math.min(1, wk);
  av.position.set(relX(W.x), W.hs + bob, Zt(sn.U0 + W.x) + latZ(W.y)); av.rotation.y = face; av.rotation.x = 0;
  if (sit) av.rotation.y = Math.atan2(relX(W.seat.tx) - relX(W.x), -(W.seat.ty - W.y));
  const nk = clamp(1 - clock.day + .15, .15, 1); lantMat.color.setRGB(2.4 * nk + .5, 1.2 * nk + .3, .45 * nk + .15); lantGlow.material.color.setRGB(2.2 * nk, 1.1 * nk, .4 * nk); lantGlow.visible = !sit;
  if (ring.visible) ring.material.opacity = .5 + .3 * Math.sin(st.time * 6);
  /* 鏡頭：跟在後面，可以轉、可以拉；坐下時改成看戲的角度 */
  const c = W.cam, cp = Math.cos(c.pitch), ax = relX(W.x), az = latZ(W.y), ay = W.hs + 1.15;
  if (sit) { const s = W.seat; W.view = [relX(s.x) + (s.cx == null ? -1.2 : s.cx), W.hs + s.h + (s.ch || 1.1), latZ(s.y) + (s.cz == null ? 2.6 : s.cz), relX(s.tx), s.th, latZ(s.ty), s.fov || 50]; }
  else { /* 鏡頭不穿過屋頂、牆、長幕：從人往鏡頭那邊一段一段看，碰到站上標的實心方塊就拉近 */
    let d = c.dist; const ox = Math.sin(c.yaw) * cp, oy = Math.sin(c.pitch), oz = Math.cos(c.yaw) * cp;
    if (sn.solid) for (let i = 1; i <= 24; i++) { const t = c.dist * i / 24, px = W.x + ox * t, py = W.y - oz * t, h = ay + oy * t;
      if (sn.solid.some(b => px > b[0] && px < b[1] && py > b[2] && py < b[3] && h > b[4] && h < b[5]) || (sn.floor && h < sn.floor(px, py) + .4)) { d = Math.max(1.6, t - c.dist / 24 - .3); break; } }
    camD += (d - camD) * Math.min(1, dt * (d < camD ? 20 : 3));
    W.view = [ax + ox * camD, Math.max(ay + oy * camD, W.hs + .6), az + oz * camD, ax, ay, az, 46]; }
  /* 附近有沒有事可做 */
  let best = null, bd = 1e9; for (const s of sn.spots) { if (s.when && !s.when()) continue; const d = Math.hypot(s.x - W.x, s.y - W.y); if (d < s.r && Math.abs((s.lv == null ? W.h : s.lv) - W.h) < 2 && d < bd) { bd = d; best = s; } }
  if (best !== near) { near = best; if (UI.act) { UI.act.hidden = !near; if (near) UI.act.querySelector('i').textContent = near.label + '　E'; } }
  if (UI.say && sayT > 0) { sayT -= dt; if (sayT <= 0) UI.say.classList.remove('show'); }
  if (UI.dot && UI.mini) { const r = UI.mini.getBoundingClientRect(); UI.dot.style.left = (r.left + W.x / sn.plan.size[0] * r.width) + 'px'; UI.dot.style.top = (r.top + (1 - W.y / sn.plan.size[1]) * r.height) + 'px'; }
};

/* ===================== 停靠 ===================== */
const $s = { bar: $('stopBar'), nm: $('stopNm'), t: $('stopT'), off: $('bOff'), go: $('bGo') };
const STOP = JY.stop = { state: 'run', i: -1, left: 0, dwell: Q.has('dwell') ? Math.max(5, +Q.get('dwell')) : 600, served: [], whistled: false, wait: false };
const fmt = s => { s = Math.max(0, Math.ceil(s)); return (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0'); };
function arrive(i, sn) { STOP.state = 'stopped'; STOP.i = i; STOP.left = STOP.dwellFor ? STOP.dwellFor(i) : STOP.dwell; STOP.whistled = false; STOP.wait = false; st.S = sn.stop; st.v = 0;
  if ($s.bar) { $s.bar.hidden = false; $s.nm.textContent = sn.name; } if (JY.sfx) { JY.sfx.scratch(.05, .9); JY.sfx.note(392, .05, 1.2); } }
function depart() { STOP.served[STOP.i] = true; STOP.state = 'run'; STOP.wait = false; if ($s.bar) $s.bar.hidden = true; if (JY.horn) JY.horn(); }
STOP.boarded = () => { if (STOP.state !== 'stopped') return; if (STOP.left <= 0 || STOP.wait) { STOP.left = 4; STOP.whistled = true; STOP.wait = false; } };
STOP.go = () => { if (STOP.state !== 'stopped') return; if (W.active) W.leave(true); STOP.left = 3; STOP.whistled = true; if (JY.horn) JY.horn(); };
STOP.info = () => { const sn = (JY.stations || [])[STOP.i]; if (STOP.state !== 'stopped' || !sn) return '列車不在站上。';
  return STOP.wait ? '列車在等你。回到月台的星號，按「回到車上」就開車。' : '列車停在' + sn.name + '，再 ' + fmt(STOP.left) + ' 開車；開車前一分鐘會拉汽笛。'; };
/* 給導演用：這一格列車最快能多快（要進站就慢慢煞車，停好就是 0） */
STOP.limit = (S, v, dt) => {
  const list = JY.stations || [];
  if (STOP.state === 'stopped') { const sn = list[STOP.i]; if (!sn || Math.abs(mod(sn.stop - S + L / 2, L) - L / 2) > 3) { STOP.state = 'run'; if ($s.bar) $s.bar.hidden = true; if (W.active) W.leave(true); return v; }
    STOP.left -= dt; if (STOP.left < 60 && !STOP.whistled) { STOP.whistled = true; if (JY.horn) JY.horn(); }
    if (STOP.left <= 0) { if (W.active) STOP.wait = true; else depart(); }
    return 0; }
  for (let i = 0; i < list.length; i++) { const sn = list[i]; if (!sn || sn.stop == null) continue; const d = mod(sn.stop - S + L / 2, L) - L / 2;
    if (Math.abs(d) > 700) STOP.served[i] = false;
    if (STOP.served[i] || d < -2 || d > 460 || st.vTarget < .5) continue;
    if (d < .3 && v < 1.4) { arrive(i, sn); return 0; }
    return Math.min(v, Math.sqrt(2 * .5 * Math.max(0, d)) + (d > 1.5 ? .4 : .15)); }
  return v;
};
let tUI = 0;
STOP.ui = dt => { if (STOP.state !== 'stopped' || !$s.bar) return; tUI -= dt; if (tUI > 0) return; tUI = .25;
  $s.t.textContent = STOP.wait ? '列車在等你' : W.active ? '停靠中　' + fmt(STOP.left) + ' 後開車' : '停靠中　' + fmt(STOP.left);
  $s.off.hidden = W.active; $s.go.hidden = W.active; };
$s.off && $s.off.addEventListener('click', e => { e.stopPropagation(); const sn = (JY.stations || [])[STOP.i]; if (STOP.state === 'stopped' && sn) W.enter(sn); });
$s.go && $s.go.addEventListener('click', e => { e.stopPropagation(); STOP.go(); });
})();
