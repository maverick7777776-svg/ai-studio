/* 夜航・外景旅程（導演、操作、聲音）
 * 導演：每一站有自己的主鏡頭（皮影幕、販賣機長龍、礦坑俯瞰、上色的那條線…），加上一組通用鏡頭輪流切。
 * 操作：拖曳可以自己繞著列車看，滾輪或兩指縮放；放手幾秒後導演接回去。
 * 聲音：全部用 WebAudio 現場合成（鐵軌接縫、鍋爐排汽、風、雨、汽笛、皮影戲的鑼鼓、販賣機的音階、礦坑的回聲、鉛筆的沙沙聲），沒有音檔。
 */
(function () {
'use strict';
const JY = window.JY; if (!JY || JY.failed) return;
const T = JY.T, Q = JY.Q, st = JY.state, cam = JY.camera, Zt = JY.Zt, clamp = JY.clamp, mix = JY.mix, smooth = JY.smooth, sstep = JY.sstep, mod = JY.mod, SEG = JY.SEG, L = JY.L, world = JY.world, train = JY.train, pal = JY.pal;
const TL = train.length, $ = id => document.getElementById(id);
const rel = x => mod(x - st.S + L / 2, L) - L / 2;          // 路線上的某一點，現在在列車前方幾公尺

/* ===================== 鏡頭 ===================== */
const P = new T.Vector3(), G = new T.Vector3(); let FOV = 35;
const set = (px, py, pz, lx, ly, lz, fov) => { P.set(px, py, pz); G.set(lx, ly, lz); FOV = fov; };
const inSeg = (i, a, b) => { const u = mod(st.S - i * SEG, L); return u > a && u < b; };
const at = (i, u) => rel(i * SEG + u);                      // 第 i 段的第 u 公尺，現在在列車前方幾公尺
const F = world.ferry || { M: 2.5, zs: 24, half: 150 }, PIT = world.PIT;
const C = {
  depot: () => { const r = rel(0); return r > -330 && r < 150 && !(JY.stop && JY.stop.state === 'stopped'); },
  dplat: () => !!(JY.stop && JY.stop.state === 'stopped' && JY.stop.i === 4),                       // 正在出晨庫
  ferry: () => inSeg(0, 420, 1300),
  shadow: () => { const r = at(0, 800); return (F.show == null || F.show > .5) && r < F.half / F.M + 6 && r > -(F.half / F.M + TL * .62); },   // 皮影幕上有我們的影子（大燈要亮著）
  plat: () => !!(JY.stop && JY.stop.state === 'stopped' && JY.stop.i === 0), mplat: () => !!(JY.stop && JY.stop.state === 'stopped' && st.biome === 1),
  row: () => inSeg(1, 300, 1330), store: () => inSeg(1, 640, 1010),
  pit: () => inSeg(2, 400, 1420), over: () => inSeg(2, 930, 1440), mine: () => inSeg(2, 560, 1000), kplat: () => !!(JY.stop && JY.stop.state === 'stopped' && st.biome === 2),
  blank: () => inSeg(3, 120, 1500), halt: () => inSeg(3, 640, 1100), pencil: () => inSeg(3, 560, 980), bplat: () => !!(JY.stop && JY.stop.state === 'stopped' && st.biome === 3)
};
const SHOTS = {
  /* 通用 */
  side: { name: '側拍', dur: 9, f: (t, k, s) => { const x = -150 + 62 * k; set(x, 2.3 + .5 * k, s * (60 - 9 * k), x + 16, 3.4, 0, 30); } },
  pass: { name: '通過', dur: 8, fixed: 1, f: (t, k, s, d) => { const x = 16 + st.v * 3.2 - d; set(x, 1.5, s * 12.5, clamp(x - 30, -TL + 20, -4), 3.1, 0, 44); } },
  aerial: { name: '空拍', dur: 11, f: (t, k, s) => set(-300 + 46 * k, 80 - 12 * k, s * (74 - 22 * k), 36, 0, 0, 38) },
  prow: { name: '車頭', dur: 7, f: (t, k, s) => set(21 - 4 * k, 1.9 + .7 * k, s * (6.2 + 2.2 * k), -3.2, 3.3, 0, 36) },
  wheels: { name: '動輪', dur: 6, f: (t, k, s) => set(.5 - 4 * k, 1.5, s * 7.2, -5.2, 1.7, 0, 30) },
  window: { name: '車窗', dur: 9, f: (t, k, s) => { const x = -30 - 74 * k; set(x, 3.0, s * 7.6, x - 17, 2.7, 0, 40); } },
  roof: { name: '車頂', dur: 8, f: (t, k, s) => set(-60 + 3 * k, 5.9, s * .5, 44, 4.4, 0, 58) },
  chase: { name: '車尾', dur: 8, f: (t, k, s) => set(-TL - 34 + 12 * k, 8.5 - 2.5 * k, s * (12 - 4 * k), -TL + 70, 3, 0, 36) },
  lay: { name: '鋪軌', dur: 9, f: (t, k, s) => set(74 - 16 * k, 1.0 + .5 * k, s * (2.6 + 1.4 * k), 4, 2.6, 0, 33) },
  /* 晨庫 */
  depot: { name: '晨庫', dur: 12, side: 1, cond: C.depot, f: (t, k) => set(rel(0) + 196 - 22 * k, 2.0 + 1.6 * k, 13 - 4 * k, rel(0) + 60, 5.2, 0, 40) },
  /* 燈籠渡口 */
  /* 燈籠渡口：位置照平面圖（圖上 x 公尺 = 路線 700 + x；離軌道的距離 = 43 − 圖上 y） */
  stage: { name: '皮影', dur: 12, side: 1, cond: C.ferry, f: (t, k) => { const x = at(0, 762 + 76 * k); set(x, 1.3 + 1.6 * k, F.zs + 23, mix(x, at(0, 800), .55), 6.8, F.zs, 42); } },
  shadow: { name: '影子', dur: 11, side: 1, cond: C.shadow, f: (t, k) => { const r = at(0, 800), x = clamp(r * (1 - F.M) - 10, r - F.half + 16, r + F.half - 16); set(x - 4 + 8 * k, 1.6, F.zs + 29, x - 6, 6.2, F.zs, 46); } },
  quay: { name: '夜市', dur: 10, side: 1, cond: C.ferry, f: (t, k) => set(at(0, 718 + 26 * k), 1.75, 21, at(0, 770 + 26 * k), 2.6, 21.6, 46) },
  dplat: { name: '晨庫月台', dur: 16, side: -1, cond: C.dplat, f: (t, k) => set(at(0, 214) - 6 * k, 1.0, -9.5, at(0, 150), 1.6, -2.5, 44) },   // 停在晨庫：月台上往庫門看
  plat: { name: '月台', dur: 14, side: 1, cond: C.plat, f: (t, k) => set(at(0, 721 + 12 * k), .95, -6.2, at(0, 790), 2.6, -1.2, 44) },
  /* 十二點便利站 */
  row: { name: '長龍', dur: 10, side: -1, cond: C.row, f: (t, k) => set(34 - 16 * k, 1.75, -9.6 - .8 * k, -40, 2.5, -8.5, 44) },
  chorus: { name: '合唱', dur: 11, side: 1, cond: C.row, f: (t, k) => set(-96 + 44 * k, 44 - 8 * k, 46 - 8 * k, -52 + 30 * k, 0, -10, 36) },
  face: { name: '招呼', dur: 8, side: -1, cond: C.row, f: (t, k) => set(9 - 5 * k, 1.5, -9.2, 1 - 5 * k, 1.55, -16, 40) },
  store: { name: '便利店', dur: 10, side: -1, cond: C.store, f: (t, k) => set(at(1, 846) - 12 * k, 1.7 + .3 * k, -32.5, at(1, 797), 2.4, -50, 42) },          // 站在主步道上，看不打烊的店
  mplat: { name: '月台', dur: 14, side: -1, cond: C.mplat, f: (t, k) => set(at(1, 824) - 10 * k, 1.05, -8.6, at(1, 764), 2.0, -14.5, 44) },                       // 停靠時：月台上，左手邊是列車，右手邊是販賣機長龍
  /* 回聲礦坑 */
  pit: { name: '礦坑', dur: 12, side: 1, cond: C.pit, f: (t, k) => set(at(2, PIT.u) - 130 + 60 * k, 300 - 40 * k, 300 - 30 * k, at(2, PIT.u) * .6 - 30, -70, 0, 40) },
  floor: { name: '坑底', dur: 10, side: 1, cond: C.over, f: (t, k) => set(at(2, PIT.u) + 30 - 20 * k, -PIT.BH * PIT.N + 3.2, 36 - 8 * k, clamp(-60, at(2, PIT.u) - 200, at(2, PIT.u) + 200), -8, 0, 48) },
  rim: { name: '回聲', dur: 10, side: 1, cond: C.over, f: (t, k) => set(at(2, PIT.u) - 60 + 50 * k, -PIT.BH * 2 + 3, 196 - 6 * k, -70, -6, 0, 34) },
  kplat: { name: '坑緣月台', dur: 14, side: -1, cond: C.kplat, f: (t, k) => set(at(2, 712) + 8 * k, 1.0, -9.5, at(2, 790), -6, -26, 44) },
  echo: { name: '封聲水晶', dur: 11, side: -1, cond: C.mine, f: (t, k) => set(at(2, 756) + 14 * k, -6 - 4 * k, -66 + 6 * k, at(2, 820), -30, -14, 46) },
  /* 空白站 */
  colour: { name: '上色', dur: 11, side: 1, cond: C.blank, f: (t, k) => set(-TL - 120 + 60 * k, 78 - 16 * k, 76 - 20 * k, -70, 0, 0, 38) },
  pencil: { name: '鉛筆', dur: 10, side: -1, cond: C.pencil, f: (t, k) => set(at(3, 766) - 12 * k, 4.5 + 2.5 * k, -41 + 2 * k, at(3, 730), 2, -34, 46) },              // 從橡皮擦旁望巨鉛筆
  bplat: { name: '空白站月台', dur: 14, side: -1, cond: C.bplat, f: (t, k) => set(at(3, 806) - 8 * k, 1.0, -11, at(3, 770), 1.4, -6, 44) },
  halt: { name: '空白站', dur: 10, side: 1, cond: C.halt, f: (t, k) => set(at(3, 836) - 8 * k, 2.2, 13.5, at(3, 792), 2.8, 5, 46) }
};
const SEQ = [
  ['stage', 'plat', 'dplat', 'window', 'shadow', 'quay', 'aerial', 'prow', 'side', 'pass', 'roof', 'chase'],
  ['row', 'mplat', 'chorus', 'window', 'face', 'store', 'pass', 'prow', 'side', 'roof', 'chase'],
  ['kplat', 'echo', 'pit', 'roof', 'rim', 'floor', 'lay', 'window', 'aerial', 'pass', 'side', 'chase'],
  ['bplat', 'colour', 'prow', 'pencil', 'side', 'halt', 'window', 'aerial', 'pass', 'roof']
];
const PRIO = [['dplat', 0], ['depot', 0], ['plat', 0], ['mplat', 0], ['kplat', 0], ['shadow', 0], ['store', 0], ['floor', 0], ['bplat', 0], ['halt', 0]];   // 主角一出現就切過去
const SIDE = [1, -1, 1, 1];                                  // 每一段預設站在風景比較好看的那一側
const dir = JY.director = { mode: 'auto', id: 'lay', t: 0, side: 1, s0: st.S, idx: [-1, -1, -1, -1], cut: 1, lap: 0, idle: 0,
  free: { yaw: 1.2, pitch: .16, dist: 46, tx: -44, y: 3 } };
const usable = id => { const s = SHOTS[id]; return s && (!s.cond || s.cond()); };
dir.go = (id, soft) => { const s = SHOTS[id]; if (!s) return; dir.id = id; dir.t = 0; dir.s0 = st.S; dir.flip = !dir.flip; dir.side = s.side || SIDE[st.biome] * (dir.flip && !s.cond ? -1 : 1); dir.cut = soft ? .6 : 0; showShot(s.name); };
dir.next = () => { const b = st.biome, seq = SEQ[b]; for (let n = 0; n < seq.length; n++) { dir.idx[b] = (dir.idx[b] + 1) % seq.length; const id = seq[dir.idx[b]]; if (id !== dir.id && usable(id)) return dir.go(id); } dir.go('side'); };
let lastBiome = -1;
dir.update = dt => {
  const fr = dir.free, wk = JY.walk;
  if (wk && wk.active && wk.view) { const v = wk.view; set(v[0], v[1], v[2], v[3], v[4], v[5], v[6]); dir.cut = Math.min(1, dir.cut + dt / .42); JY.post.fade = Math.min(dir.veil != null ? dir.veil : 1, .12 + .88 * smooth(dir.cut)); place(); return; }
  if (dir.mode === 'auto') {
    if (st.biome !== lastBiome) { if (lastBiome >= 0) dir.idx[st.biome] = -1; lastBiome = st.biome; }
    const s = SHOTS[dir.id]; dir.t += dt;
    if (dir.t > s.dur || (s.cond && !s.cond())) dir.next();
    if (!jumping) for (const p of PRIO) { if (!SHOTS[p[0]].cond()) { p[1] = 0; continue; } if (!p[1]) { p[1] = 1; if (dir.id !== p[0]) dir.go(p[0]); } }
    const sh = SHOTS[dir.id], k = clamp(dir.t / sh.dur, 0, 1);
    sh.f(dir.t, k, dir.side, mod(st.S - dir.s0 + L / 2, L) - L / 2);
    /* 自由視角接著目前的位置開始，不會跳 */
    fr.tx = clamp(G.x, -TL, 10); fr.y = 3; const dx = P.x - fr.tx, dy = P.y - 3, dz = P.z; fr.dist = clamp(Math.hypot(dx, dy, dz), 7, 420); fr.yaw = Math.atan2(dz, dx); fr.pitch = Math.asin(clamp(dy / fr.dist, -.2, 1.2));
  } else {
    dir.idle += dt; const cp = Math.cos(fr.pitch);
    set(fr.tx + fr.dist * cp * Math.cos(fr.yaw), fr.y + fr.dist * Math.sin(fr.pitch), fr.dist * cp * Math.sin(fr.yaw), fr.tx, fr.y, 0, 40);
  }
  dir.cut = Math.min(1, dir.cut + dt / .42); JY.post.fade = Math.min(dir.veil != null ? dir.veil : 1, .12 + .88 * smooth(dir.cut));
  place();
};
/* 把相對位置換成世界座標，鏡頭不鑽進地裡，直式螢幕把視角收窄一點讓列車不會變太小 */
const _t = new T.Vector3();
function place() {
  const S = st.S, t = st.time, px = P.x, pz = P.z + Zt(S + P.x); let py = P.y; const g = world.ground(px, pz); if (py < g + .55) py = g + .55;
  cam.position.set(px + Math.sin(t * .7) * .035, py + Math.sin(t * 1.13 + 1) * .03, pz + Math.cos(t * .83) * .035);
  const a = cam.aspect, hf = 2 * Math.atan(Math.tan(FOV * Math.PI / 360) * 1.78) * mix(.52, 1, sstep(.45, 1.7, a));
  cam.fov = clamp(2 * Math.atan(Math.tan(hf / 2) / a) * 180 / Math.PI, 8, 96); cam.updateProjectionMatrix();
  _t.set(G.x, G.y + Math.sin(t * .9) * .04, G.z + Zt(S + G.x)); cam.lookAt(_t); cam.updateMatrixWorld();
}

/* ===================== 操作 ===================== */
const view = $('view'); let ptr = new Map(), pinch = 0, lastUI = 0;
const toFree = () => { if (dir.mode !== 'free') { dir.mode = 'free'; setAuto(false); } dir.idle = 0; };
function setAuto(on) { dir.mode = on ? 'auto' : 'free'; const b = $('bAuto'); if (b) { b.classList.toggle('on', on); b.querySelector('i').textContent = on ? '導演' : '自由'; } if (on) dir.next(); }
if (view) {
  view.addEventListener('pointerdown', e => { ptr.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY }); try { view.setPointerCapture(e.pointerId); } catch (_) {} wake(); firstSound(); });
  view.addEventListener('pointermove', e => { wake(); const p = ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    const wk = JY.walk; if (wk && wk.active) { if (ptr.size === 1) { if (Math.hypot(e.clientX - p.x0, e.clientY - p.y0) > 6) { p.drag = 1; wk.drag(dx, dy); } } else if (ptr.size === 2) { const a = [...ptr.values()], d = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y); if (pinch) wk.zoom(pinch / d); pinch = d; } return; }
    if (ptr.size === 1) { if (dir.mode !== 'free' && Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < 8) return; toFree(); const fr = dir.free;
      if (e.shiftKey) fr.tx = clamp(fr.tx - dx * fr.dist * .0022, -TL, 10); else { fr.yaw += dx * .0052; fr.pitch = clamp(fr.pitch + dy * .0042, -.06, 1.35); } }
    else if (ptr.size === 2) { const a = [...ptr.values()], d = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y); if (pinch) { toFree(); dir.free.dist = clamp(dir.free.dist * pinch / d, 7, 420); dir.free.tx = clamp(dir.free.tx - dx * dir.free.dist * .0012, -TL, 10); } pinch = d; } });
  const up = e => { const p = ptr.get(e.pointerId), wk = JY.walk; if (p && wk && wk.active && !p.drag && e.type === 'pointerup' && ptr.size === 1) wk.tap(e.clientX, e.clientY); ptr.delete(e.pointerId); pinch = 0; }; view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
  view.addEventListener('wheel', e => { e.preventDefault(); if (JY.walk && JY.walk.active) { JY.walk.zoom(Math.exp(e.deltaY * .0011)); return; } toFree(); dir.free.dist = clamp(dir.free.dist * Math.exp(e.deltaY * .0011), 7, 420); wake(); }, { passive: false });
}
addEventListener('keydown', e => { if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return; const k = e.key.toLowerCase();
  if (JY.walk && JY.walk.active && /^(w|a|s|d|e|c|enter|escape|shift|arrowup|arrowdown|arrowleft|arrowright|[1-4])$/.test(k)) return;
  if (k === 'c') { setAuto(true); } else if (k === ' ') { e.preventDefault(); tried = true; audioOn(true); horn(); } else if (k === 'f') { hud.on = !hud.on; $('hud').style.display = hud.on ? 'block' : 'none'; }
  else if (k === 'm') audioOn(!snd.on) ; else if (k === 'a') setAuto(dir.mode !== 'auto'); else if (k === 'p') photo = true;
  else if (k === 'arrowup') setSpeed(st.vTarget + 4); else if (k === 'arrowdown') setSpeed(st.vTarget - 4); wake(); });

/* 介面：平常收起來，不擋畫面；滑鼠動一下或點一下才浮出來 */
const ui = $('ui'); function wake() { lastUI = performance.now(); if (ui) ui.classList.remove('hide'); }
function setSpeed(v) { st.vTarget = clamp(v, 0, 62); const r = $('spd'); if (r) r.value = st.vTarget; const o = $('spdv'); if (o) o.textContent = Math.round(st.vTarget * 3.6); }
let jumping = 0, jumpTo = -1;
function jump(i) { if (jumping) return; if (JY.walk && JY.walk.active) JY.walk.leave(true); jumping = 1; jumpTo = i; }
const HERO = [505, 380, 430, 180];                           // 跳到每一段時，從主景前面一點開始
let photo = false;
function bind() {
  const on = (id, fn) => { const e = $(id); if (e) e.addEventListener('click', ev => { ev.stopPropagation(); wake(); if (id !== 'bSnd') firstSound(); fn(e); }); };
  on('bCam', () => { if (dir.mode !== 'auto') setAuto(true); else dir.next(); });
  on('bAuto', () => setAuto(dir.mode !== 'auto'));
  on('bHorn', () => { tried = true; audioOn(true); horn(); });
  on('bShot', () => { photo = true; });
  on('bSnd', () => { tried = true; audioOn(!snd.on); });
  on('bFs', () => { const d = document; if (d.fullscreenElement) d.exitFullscreen(); else if (d.documentElement.requestFullscreen) d.documentElement.requestFullscreen().catch(() => {}); });
  const r = $('spd'); if (r) r.addEventListener('input', () => { setSpeed(+r.value); wake(); });
  /* 路線上的站名不再直接跳站：改成買票（ticket.js） */
  const hint = $('sndHint'); if (hint) hint.addEventListener('click', () => { tried = true; audioOn(true); });
  /* 車內那一版如果也在，就給一個上車的門 */
  const door = $('door'); if (door && location.protocol.startsWith('http')) fetch('train.html', { method: 'HEAD' }).then(r => { if (r.ok) door.style.display = ''; }).catch(() => {});
}
/* 段落字卡與鏡頭名 */
let capBiome = -1, capT = 0, nowT = 0;
function caption(i) { const b = JY.BIOMES[i], c = $('cap'); if (!c) return; c.querySelector('.nm').textContent = b.name; c.querySelector('.ck').textContent = i === 1 ? '00:00　這裡永遠是十二點' : JY.clock.label(); c.querySelector('.ln').textContent = b.line; c.classList.remove('show'); void c.offsetWidth; c.classList.add('show'); capT = 0;
  document.querySelectorAll('#route button').forEach((x, k) => x.classList.toggle('on', k === i)); }
let shotEl = null, shotT = 9; function showShot(n) { shotEl = shotEl || $('shotName'); if (!shotEl) return; shotEl.textContent = n; shotEl.classList.add('show'); shotT = 0; }
const hud = { on: Q.has('hud'), n: 0, acc: 0, fps: 0 };
{ const h = $('hud'), br = $('brand'); if (h && hud.on) h.style.display = 'block'; if (br) { br.style.pointerEvents = 'auto'; br.addEventListener('click', () => { hud.on = !hud.on; h.style.display = hud.on ? 'block' : 'none'; }); } }   // 手機沒有鍵盤：點左上角的「夜航」看幀率

/* ===================== 聲音 ===================== */
const snd = JY.sound = { on: false, ctx: null, whistle() {} };
/* 各站用的音效：聲音還沒開之前都是空的，站上的機關照樣會動 */
const sfx = JY.sfx = { note() {}, gong() {}, drum() {}, clap() {}, echo() {}, scratch() {} };
JY.onWhistle = JY.onWhistle || [];
function horn() { JY.onWhistle.forEach(f => f()); snd.whistle(); }
let A = null, tried = false;
function firstSound() { if (tried) return; tried = true; audioOn(true); }   // 第一次碰畫面就開聲音（瀏覽器規定要有人點過才能出聲）
function audioOn(want) {
  if (want === undefined) return; if (want && !A) initAudio(); if (!A) return;
  snd.on = !!want; if (want && A.ctx.state === 'suspended') A.ctx.resume();
  A.master.gain.cancelScheduledValues(A.ctx.currentTime); A.master.gain.setTargetAtTime(want ? .9 : 0, A.ctx.currentTime, .25);
  const b = $('bSnd'); if (b) { b.classList.toggle('on', snd.on); b.querySelector('i').textContent = snd.on ? '聲音開' : '聲音關'; } const h = $('sndHint'); if (h) h.classList.add('gone');
}
function initAudio() {
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; let ctx; try { ctx = new AC(); } catch (e) { return; }
  const sr = ctx.sampleRate, now = () => ctx.currentTime;
  const master = ctx.createGain(); master.gain.value = 0; const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3.5; master.connect(comp); comp.connect(ctx.destination);
  /* 殘響：一段自己算出來的衰減噪音，讓汽笛和鈴音有空間 */
  const conv = ctx.createConvolver(), rl = sr * 3.6 | 0, ib = ctx.createBuffer(2, rl, sr); for (let c = 0; c < 2; c++) { const d = ib.getChannelData(c); for (let i = 0; i < rl; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / rl, 2.8) * (i < 400 ? i / 400 : 1); } conv.buffer = ib;
  const wet = ctx.createGain(); wet.gain.value = .55; conv.connect(wet); wet.connect(master);
  const white = ctx.createBuffer(1, sr * 3, sr), brown = ctx.createBuffer(1, sr * 3, sr); { const w = white.getChannelData(0), b = brown.getChannelData(0); let l = 0; for (let i = 0; i < w.length; i++) { const x = Math.random() * 2 - 1; w[i] = x; l = (l + .02 * x) / 1.02; b[i] = l * 3.5; } }
  const loop = buf => { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.start(); return s; };
  const filt = (type, f, q) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; if (q) n.Q.value = q; return n; };
  const gain = (v, to) => { const g = ctx.createGain(); g.gain.value = v; g.connect(to); return g; };
  const trainBus = gain(1, master); const trainWet = gain(.18, conv); trainBus.connect(trainWet);
  /* 低頻的滾動、風、鍋爐排汽 */
  const gR = gain(0, trainBus); loop(brown).connect(filt('lowpass', 130)).connect(gR);
  const gW = gain(0, master); const wf = filt('bandpass', 620, .5); loop(white).connect(wf).connect(gW);
  const gC = gain(0, trainBus), gCm = ctx.createGain(); gCm.gain.value = 0; const cf = filt('bandpass', 480, .8); loop(white).connect(cf).connect(gCm); gCm.connect(gC);
  const lfo = ctx.createOscillator(); lfo.type = 'sawtooth'; lfo.frequency.value = 4; const lfoG = ctx.createGain(); lfoG.gain.value = .5; lfo.connect(lfoG); lfoG.connect(gCm.gain); lfo.start(); const cBase = ctx.createConstantSource ? ctx.createConstantSource() : null; if (cBase) { cBase.offset.value = .5; cBase.connect(gCm.gain); cBase.start(); }
  /* 雨 */
  const gRain = gain(0, master); const rf = filt('highpass', 2600); loop(white).connect(rf).connect(filt('lowpass', 9000)).connect(gRain);
  /* 每一站的和聲與鈴音 */
  const CH = [[146.83, 220, 293.66, 349.23], [73.42, 110, 164.81, 220], [65.41, 98, 155.56, 233.08], [196, 293.66, 392, 493.88]];
  const BELL = [[587.33, 698.46, 783.99, 880, 1046.5], [329.63, 392, 440], [1244.5, 1396.9, 1568, 1864.7], [783.99, 880, 987.77, 1174.7, 1318.5]];
  const pads = CH.map(ch => { const g = gain(0, master); const gw = gain(.6, conv); g.connect(gw); ch.forEach((f, k) => { const o = ctx.createOscillator(); o.type = k < 2 ? 'sine' : 'triangle'; o.frequency.value = f; o.detune.value = (k % 2 ? 6 : -5); const og = ctx.createGain(); og.gain.value = [.5, .34, .2, .13][k]; const l2 = ctx.createOscillator(); l2.frequency.value = .05 + k * .023; const lg = ctx.createGain(); lg.gain.value = og.gain.value * .45; l2.connect(lg); lg.connect(og.gain); l2.start(); o.connect(og); og.connect(g); o.start(); }); return g; });
  const bellBus = gain(.5, master); const bellWet = gain(.9, conv); bellBus.connect(bellWet);
  const bell = (f, v, dec) => { const t = now(), o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f; o2.frequency.value = f * 2.01; const g2 = ctx.createGain(); g2.gain.value = .22; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + dec); o.connect(g); o2.connect(g2); g2.connect(g); g.connect(bellBus); o.start(t); o2.start(t); o.stop(t + dec + .1); o2.stop(t + dec + .1); };
  /* 十二點便利站的日光燈：很小聲的嗡嗡聲 */
  const gHum = gain(0, master), humLP = filt('lowpass', 500); humLP.connect(gHum); [100, 200, 300].forEach((f, k) => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; const og = ctx.createGain(); og.gain.value = [.5, .25, .1][k]; o.connect(og); og.connect(humLP); o.start(); });
  /* 各站的音效 */
  const stageBus = gain(0, master), stageWet = gain(.5, conv); stageBus.connect(stageWet);
  const tone = (bus, f, v, dec, type, t0, bend) => { const t = t0 || now(), o = ctx.createOscillator(), g = ctx.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (bend) o.frequency.exponentialRampToValueAtTime(f * bend, t + dec); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0006, t + dec); o.connect(g); g.connect(bus); o.start(t); o.stop(t + dec + .05); };
  const burst = (bus, type, f, q, v, dec, t0) => { const t = t0 || now(), s = ctx.createBufferSource(); s.buffer = white; const fl = filt(type, f, q), g = ctx.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0006, t + dec); s.connect(fl).connect(g); g.connect(bus); s.start(t, Math.random() * 2, dec + .05); };
  const blipLP = filt('lowpass', 2600); blipLP.connect(bellBus);
  sfx.note = (f, v, dec, type) => { if (snd.on) tone(type === 'square' ? blipLP : bellBus, f, v, dec || .5, type || 'triangle'); };
  sfx.drum = v => { if (!snd.on) return; tone(stageBus, 150, v, .2, 'sine', 0, .45); burst(stageBus, 'lowpass', 700, .7, v * .5, .09); };
  sfx.clap = v => { if (!snd.on) return; burst(stageBus, 'bandpass', 2400, 4, v, .05); tone(stageBus, 1150, v * .6, .05, 'triangle'); };
  sfx.gong = v => { if (!snd.on) return; [1, 1.48, 2.02, 2.71, 3.42].forEach((m, k) => tone(stageBus, 233 * m, v * [.5, .3, .22, .14, .1][k], 2.6 - k * .35, 'sine', 0, k === 0 ? .94 : 1)); burst(stageBus, 'bandpass', 3200, 1, v * .3, .5); };
  sfx.echo = (delay, f, v) => { if (!snd.on) return; const t = now() + delay; [1, 2.76, 5.4].forEach((m, k) => tone(bellBus, f * m, v * [1, .32, .12][k], 3.4 - k, 'sine', t)); };
  sfx.scratch = (v, len) => { if (!snd.on) return; const t = now(), s = ctx.createBufferSource(); s.buffer = white; const f = filt('bandpass', 3400 + Math.random() * 2200, 1.4), g = ctx.createGain(); g.gain.setValueAtTime(0, t); for (let k = 0; k < 6; k++) g.gain.linearRampToValueAtTime(v * (.4 + Math.random() * .6), t + len * (k + .5) / 6); g.gain.linearRampToValueAtTime(0, t + len); s.connect(f).connect(g); g.connect(master); s.start(t, Math.random() * 2, len + .05); };
  /* 接縫聲：一小段帶通噪音加一個低頻的敲擊 */
  const click = (t, v) => { const s = ctx.createBufferSource(); s.buffer = white; const f = filt('bandpass', 1500 + Math.random() * 700, 3.2), g = ctx.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .05); s.connect(f).connect(g); g.connect(trainBus); s.start(t, Math.random() * 2, .07);
    const o = ctx.createOscillator(), og = ctx.createGain(); o.frequency.setValueAtTime(96, t); o.frequency.exponentialRampToValueAtTime(52, t + .08); og.gain.setValueAtTime(v * 1.5, t); og.gain.exponentialRampToValueAtTime(.001, t + .1); o.connect(og); og.connect(trainBus); o.start(t); o.stop(t + .12); };
  /* 汽笛：三個音疊成的和聲，起音往上滑一點，尾巴掉下來，送進殘響 */
  snd.whistle = (short) => { if (!snd.on) return; const t = now() + .02, len = short ? .55 : 1.9; const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.2, t + .09); g.gain.setValueAtTime(.2, t + len); g.gain.exponentialRampToValueAtTime(.001, t + len + .7); const lp = filt('lowpass', 2300); lp.connect(g); g.connect(master); const gw = ctx.createGain(); gw.gain.value = 1.4; g.connect(gw); gw.connect(conv);
    [311.13, 369.99, 466.16].forEach((f, k) => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * .93, t); o.frequency.exponentialRampToValueAtTime(f, t + .22); o.frequency.setValueAtTime(f, t + len); o.frequency.exponentialRampToValueAtTime(f * .96, t + len + .6); o.detune.value = k * 4 - 4; const og = ctx.createGain(); og.gain.value = [.5, .36, .3][k]; o.connect(og); og.connect(lp); o.start(t); o.stop(t + len + .8); });
    const s = ctx.createBufferSource(); s.buffer = white; s.loop = true; const nf = filt('bandpass', 1900, 1.2), ng = ctx.createGain(); ng.gain.value = .22; s.connect(nf).connect(ng); ng.connect(lp); s.start(t); s.stop(t + len + .7);
    if (!short) setTimeout(() => snd.whistle(true), (len + .28) * 1000); };
  let clk = 0, bellT = 2, beat = 0, step = 0, scrT = 1;
  /* 皮影戲的鑼鼓：十六格一輪，我們的影子上幕之後打得更急 */
  const DRUM = [1, 0, 0, .6, 0, 0, .8, 0, 1, 0, 0, .6, 0, .5, .8, 0], CLAP = [0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1];
  A = { ctx, master, update(dt) {
    const v = st.v, k = clamp(v / 30, 0, 2), t = now(), d = cam.position.distanceTo(_t.set(-20, 3, Zt(st.S - 20))), near = clamp(1.3 - d / 150, .2, 1), w = JY.weights(st.S);
    const tgt = (p, x, tc) => p.setTargetAtTime(x, t, tc || .25);
    tgt(trainBus.gain, near); tgt(gR.gain, .5 * Math.min(1.4, k)); tgt(gW.gain, .05 * k * k + .012 + (1 - near) * .03); wf.frequency.setTargetAtTime(420 + 420 * k, t, .5);
    const cps = v / 5.97 * 4; lfo.frequency.setTargetAtTime(clamp(cps, .2, 15), t, .2); tgt(gC.gain, (v < .5 ? 0 : .16 + .12 * Math.min(1, k)) * (1 - .45 * sstep(9, 16, cps))); lfoG.gain.setTargetAtTime(.5 * (1 - sstep(8, 15, cps)), t, .3);
    tgt(gRain.gain, .13 * sstep(.4, 1, pal.rain), .6);
    pads.forEach((g, i) => tgt(g.gain, .05 * w[i] * [1, .8, 1, .45][i], 1.6)); tgt(gHum.gain, .016 * w[1] * (C.row() ? 1 : .3), .8);
    /* 皮影幕附近才聽得到鑼鼓 */
    const sx = at(0, 800), sd = cam.position.distanceTo(_t.set(sx, 12, Zt(st.S + sx) + F.zs)), on = w[0] > .6 && C.ferry() && (F.show == null || F.show > .3); tgt(stageBus.gain, on ? clamp(1.25 - sd / 520, .12, 1) * .55 : 0, .5);
    if (on) { const hot = C.shadow(); beat -= dt; if (beat < 0) { beat += 60 / (hot ? 138 : 104) / 2; const k = step % 16; if (DRUM[k]) sfx.drum(.5 * DRUM[k]); if (CLAP[k] && (hot || k % 4 === 2)) sfx.clap(.3); if (k === 0 && (hot || step % 32 === 0)) sfx.gong(.34); step++; } }
    /* 空白站：鉛筆在紙上的沙沙聲 */
    if (w[3] > .6) { scrT -= dt; if (scrT < 0) { scrT = .35 + Math.random() * 1.1; sfx.scratch(.02 + Math.random() * .025, .12 + Math.random() * .3); } }
    clk += v * dt; if (clk > 12.6) { clk -= 12.6; const gap = clamp(2.5 / Math.max(v, 4), .04, .3); click(t + .01, .16 * Math.min(1, k + .3)); click(t + .01 + gap, .13 * Math.min(1, k + .3)); }
    bellT -= dt; if (bellT < 0) { const i = st.biome, sc = BELL[i]; bellT = (i === 1 ? 6 : i === 3 ? 4 : 2.6) + Math.random() * 4; bell(sc[Math.random() * sc.length | 0], i === 1 ? .04 : i === 2 ? .045 : .07, i === 2 ? 4.2 : 3.2); if (Math.random() < .35) setTimeout(() => A && snd.on && bell(sc[Math.random() * sc.length | 0] * (Math.random() < .5 ? 1 : .5), .045, 3), 380 + Math.random() * 500); }
  } };
  snd.ctx = ctx;
}
/* 出庫、進站、開進礦坑之前自己拉一聲汽笛 */
const HORN_AT = [70, 1600 + 250, 3200 + 590, 3200 + 840, 4800 + 560, 6400 - 330]; let hornK = -1;
/* 慢行區：主角出現的地方自己放慢，看得清楚 */
const SLOW = [[0, 170, 330, .5], [915, 230, 420, .52], [1600 + 800, 150, 330, .66], [3200 + 900, 300, 470, .62], [4800 + 820, 130, 300, .5]];
const slowK = S => { let k = 1; for (const z of SLOW) { const d = Math.abs(mod(S - z[0] + L / 2, L) - L / 2); k = Math.min(k, mix(z[3], 1, sstep(z[1], z[2], d))); } return k; };
/* 跑完幾圈：存在這台裝置上，空白站會記得你來過幾次 */
let laps = 0; try { laps = Math.max(0, parseInt(localStorage.getItem('yehang.laps') || '0', 10) || 0); } catch (e) {}
const setLaps = n => { laps = n; JY.post.sketchPrev = 9 * Math.min(laps, 6); st.laps = laps; }; setLaps(laps);

/* ===================== 主迴圈 ===================== */
const hide = world.hideInMirror.concat(world.waterMeshes(), [JY.sky]);
st.dist = 0;
function advance(dt) {
  st.time += dt; st.v += (st.vTarget * slowK(st.S) - st.v) * Math.min(1, dt * .7); if (JY.stop && !jumping) st.v = JY.stop.limit(st.S, st.v, dt); const s1 = st.S + st.v * dt; if (s1 >= L && !jumping) { setLaps(laps + 1); try { localStorage.setItem('yehang.laps', String(laps)); } catch (e) {} } st.S = mod(s1, L); st.dist += st.v * dt;
  JY.updatePalette(st.S);
  if (jumping) { if (jumping === 1) { dir.veil = Math.max(0, (dir.veil == null ? 1 : dir.veil) - dt / .45); if (dir.veil <= 0) { st.S = jumpTo * SEG + HERO[jumpTo]; JY.updatePalette(st.S); lastBiome = -1; dir.idx[jumpTo] = -1; if (dir.mode === 'auto') dir.next(); for (let i = 0; i < 40; i++) train.update(st.S, .12); jumping = 2; } } else { dir.veil += dt / .7; if (dir.veil >= 1) { dir.veil = null; jumping = 0; } } }
  if (JY.walk) JY.walk.update(dt);
  dir.update(dt);
  world.update(st.S, dt); train.update(st.S, dt); JY.updateEnv();
  if (st.mirrorOn) JY.renderMirror(st.mirrorY, hide);
}
function frameUI(dt, ms) {
  if (st.biome !== capBiome && (st.blend ? st.blend.k < .3 : true)) { capBiome = st.biome; caption(capBiome); }
  capT += dt; shotT += dt; if (shotEl && shotT > 2.4) shotEl.classList.remove('show');
  if (ui && performance.now() - lastUI > 4200 && !ptr.size) ui.classList.add('hide');
  const dot = $('dot'); if (dot) dot.style.left = (st.S / L * 100).toFixed(2) + '%';
  nowT -= dt; if (nowT < 0) { nowT = 5; const n = $('now'); if (n) n.textContent = JY.clock.label(); }
  if (dir.mode === 'free' && dir.idle > 14 && !ptr.size && !(JY.walk && JY.walk.active)) setAuto(true);
  if (JY.stop) JY.stop.ui(dt);
  const HK = HORN_AT.findIndex(x => Math.abs(mod(st.S - x + L / 2, L) - L / 2) < 20); if (HK >= 0 && HK !== hornK) { hornK = HK; horn(); } else if (HK < 0) hornK = -1;
  hud.n++; hud.acc += ms; if (hud.acc > 500) { hud.fps = hud.n * 1000 / hud.acc; hud.n = 0; hud.acc = 0; if (hud.on) { const i = JY.renderer.info.render; $('hud').textContent = hud.fps.toFixed(0) + ' fps　畫質 ' + ['省電', '手機', '最高'][JY.TIER] + '　解析度 ' + Math.round(JY.renderScale() * 100) + '%　繪製 ' + i.calls + ' 次　三角形 ' + (i.triangles / 1000 | 0) + 'k　里程 ' + (st.S | 0) + ' m　鏡頭 ' + dir.id; } }
}
/* 拍照：把這一格存成圖。有些環境不准網頁自己下載檔案，所以拍完先把圖攤開，長按或右鍵都能存 */
let photoUrl = null;
function savePhoto() { photo = false; try { view.toBlob(b => { if (!b) return; if (photoUrl) URL.revokeObjectURL(photoUrl); photoUrl = URL.createObjectURL(b);
  const f = $('flash'); if (f) { f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); }
  const box = $('photo'), img = $('photoImg'), dl = $('photoDl'); if (!box || !img) return; img.src = photoUrl; if (dl) { dl.href = photoUrl; dl.download = '夜航-' + JY.BIOMES[st.biome].name + '.png'; } box.hidden = false; }, 'image/png'); } catch (e) {} }
{ const x = $('photoX'), box = $('photo'); if (x && box) { x.addEventListener('click', () => { box.hidden = true; }); box.addEventListener('click', e => { if (e.target === box) box.hidden = true; }); } }
let last = 0, started = false;
function loop(now) {
  requestAnimationFrame(loop); const ms = last ? now - last : 16.7; last = now; const dt = Math.min(.05, ms / 1000);
  advance(dt); JY.post.render(); if (photo) savePhoto();
  if (A && snd.on) A.update(dt); frameUI(dt, ms); JY.adapt(ms);
  if (!started) { started = true; const v = $('veil'); if (v) v.classList.add('gone'); document.body.classList.add('ready'); }
}
JY.resize(); addEventListener('resize', JY.resize); bind(); setSpeed(st.vTarget);
if (Q.has('s')) st.S = mod(+Q.get('s'), L); else st.S = 46;
JY.updatePalette(st.S); for (let i = 0; i < 40; i++) train.update(st.S, .12);
if (Q.has('cam') && SHOTS[Q.get('cam')]) { dir.go(Q.get('cam')); SHOTS[dir.id].dur = 1e9; } else dir.go(Q.has('s') ? SEQ[st.biome][0] : 'lay');
dir.cut = 1; wake();
/* 截圖模式：外部指定里程、鏡頭與鏡頭內的時間，算一格回傳 */
JY.step = (S, id, t, side) => { st.S = mod(S, L); st.time += .5; st.v = st.vTarget * slowK(st.S); JY.updatePalette(st.S); const sh = SHOTS[id] || SHOTS.side; dir.id = id; dir.mode = 'auto'; dir.side = side || sh.side || SIDE[st.biome]; const d = sh.fixed ? st.v * t : 0; sh.f(t, clamp(t / sh.dur, 0, 1), dir.side, d); JY.post.fade = 1; place();
  world.update(st.S, .05); for (let i = 0; i < 50; i++) train.update(st.S, .1); world.update(st.S, .05); JY.updateEnv();
  if (st.mirrorOn) JY.renderMirror(st.mirrorY, hide);
  JY.post.render(); return view.toDataURL('image/jpeg', .92); };
/* 截圖模式：照正常流程往前算 n 格（停靠、下車走走都會跑到），算完畫一格回傳 */
JY.tick = (dt, n, noImg) => { for (let i = 0; i < (n || 1); i++) advance(dt); if (noImg) return null; JY.post.render(); return view.toDataURL('image/jpeg', .9); };
JY.shots = SHOTS; JY.horn = horn; JY.laps = setLaps;
if (!JY.SHOT) requestAnimationFrame(loop); else { const v = $('veil'); if (v) v.classList.add('gone'); document.body.classList.add('ready'); }
})();
