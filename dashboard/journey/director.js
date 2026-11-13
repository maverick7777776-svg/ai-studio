/* 夜航・外景旅程（導演、操作、聲音）
 * 導演：每一段風景有自己的主鏡頭（鏡田、峽谷仰拍、冰上極光、月下棧橋…），加上一組通用鏡頭輪流切。
 * 操作：拖曳可以自己繞著列車看，滾輪或兩指縮放；放手幾秒後導演接回去。
 * 聲音：全部用 WebAudio 現場合成（鐵軌接縫、鍋爐排汽、風、雨、雷、汽笛、每段風景的和聲與鈴音、冰下的鯨聲），沒有音檔。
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
const C = {
  pans: () => inSeg(0, 240, 1380), bridge: () => st.S > 2290 && st.S < 2610, under: () => st.S > 2330 && st.S < 2790, onBridge: () => st.S > 2230 && st.S < 2800,
  lake: () => inSeg(2, 520, 1190), trestle: () => inSeg(3, 330, 1330)
};
const whale = () => { const W = JY.WATERU.uWhale.value; let best = W[0], bd = 1e9; for (let k = 0; k < 4; k++) { const d = Math.abs(rel(W[k].x) + 90); if (d < bd) { bd = d; best = W[k]; } } return best; };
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
  /* 鹽田暮色 */
  mirror: { name: '鏡田', dur: 11, side: 1, cond: C.pans, f: (t, k) => set(36 - 34 * k, 1.9, 41 - 7 * k, -44, 3.2, 0, 38) },
  sunset: { name: '落日', dur: 10, side: 1, cond: C.pans, f: (t, k) => { const x = -128 + 52 * k; set(x, -.3, 104, x + 49, 3.6, 0, 27); } },
  grid: { name: '鹽田', dur: 10, side: -1, cond: C.pans, f: (t, k) => set(-250 + 60 * k, 64 - 6 * k, -46 + 8 * k, 70, 0, 6, 40) },
  /* 雨夜峽橋 */
  canyon: { name: '峽谷', dur: 9.5, cond: C.bridge, f: (t, k) => set(rel(2296 + 22 * k), -30 + 10 * k, 232 - 14 * k, rel(2412), -7, 0, 40) },
  under: { name: '橋下', dur: 7, cond: C.under, f: (t, k) => set(rel(2356 + 12 * k), -100 + 5 * k, -124 + 10 * k, rel(2402), -20, 0, 54) },
  span: { name: '橋上', dur: 8, cond: C.onBridge, f: (t, k) => set(18 - 14 * k, 6.5 + 2 * k, -36, -44, 2.6, 0, 44) },
  /* 雪原極光 */
  ice: { name: '冰湖', dur: 11, side: 1, cond: C.lake, f: (t, k) => { const x = -168 + 50 * k; set(x, -1.05, 150 - 10 * k, x + 76, 9, 0, 35); } },
  whale: { name: '光鯨', dur: 10, side: 1, cond: C.lake, f: (t, k) => { const w = whale(), x = rel(w.x), zl = w.y - Zt(st.S + x); set(x - 12, 15 - 4 * k, zl + 78 - 14 * k, x + 4, -2.3, zl - 6, 42); } },
  /* 黎明海線 */
  moon: { name: '月落', dur: 11, side: -1, cond: C.trestle, f: (t, k) => { const x = 66 - 24 * k; set(x, 2.4, -122, x - 127, 4.2, 0, 16); } },
  dawn: { name: '日出', dur: 10, side: 1, cond: C.trestle, f: (t, k) => set(-262 + 40 * k, 48 - 10 * k, 96 - 20 * k, 90, 0, -62, 36) },
  piles: { name: '棧橋', dur: 8, fixed: 1, cond: C.trestle, f: (t, k, s, d) => { const x = 12 + st.v * 3 - d; set(x, -1.9, s * 17, clamp(x - 26, -TL + 20, -4), 2.2, 0, 46); } }
};
const SEQ = [
  ['mirror', 'aerial', 'window', 'sunset', 'pass', 'prow', 'grid', 'side', 'wheels', 'roof', 'chase'],
  ['prow', 'side', 'pass', 'roof', 'window', 'span', 'wheels', 'chase'],
  ['ice', 'aerial', 'window', 'whale', 'pass', 'prow', 'side', 'roof', 'chase'],
  ['moon', 'dawn', 'pass', 'window', 'piles', 'prow', 'aerial', 'side', 'roof']
];
const PRIO = [['canyon', 0], ['under', 0]];                  // 上橋就切：先峽谷，再橋下
const SIDE = [1, -1, 1, -1];                                 // 每一段預設站在風景比較好看的那一側
const dir = JY.director = { mode: 'auto', id: 'mirror', t: 0, side: 1, s0: st.S, idx: [-1, -1, -1, -1], cut: 1, lap: 0, idle: 0,
  free: { yaw: 1.2, pitch: .16, dist: 46, tx: -44, y: 3 } };
const usable = id => { const s = SHOTS[id]; return s && (!s.cond || s.cond()); };
dir.go = (id, soft) => { const s = SHOTS[id]; if (!s) return; dir.id = id; dir.t = 0; dir.s0 = st.S; dir.flip = !dir.flip; dir.side = s.side || SIDE[st.biome] * (dir.flip && !s.cond ? -1 : 1); dir.cut = soft ? .6 : 0; showShot(s.name); };
dir.next = () => { const b = st.biome, seq = SEQ[b]; for (let n = 0; n < seq.length; n++) { dir.idx[b] = (dir.idx[b] + 1) % seq.length; const id = seq[dir.idx[b]]; if (id !== dir.id && usable(id)) return dir.go(id); } dir.go('side'); };
let lastBiome = -1;
dir.update = dt => {
  const fr = dir.free;
  if (dir.mode === 'auto') {
    if (st.biome !== lastBiome) { if (lastBiome >= 0) dir.idx[st.biome] = -1; lastBiome = st.biome; }
    const s = SHOTS[dir.id]; dir.t += dt;
    if (dir.t > s.dur || (s.cond && !s.cond())) dir.next();
    for (const p of PRIO) { if (!SHOTS[p[0]].cond()) { p[1] = 0; continue; } if (!p[1] && (p[0] !== 'under' || dir.id !== 'canyon')) { p[1] = 1; dir.go(p[0]); } }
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
    if (ptr.size === 1) { if (dir.mode !== 'free' && Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < 8) return; toFree(); const fr = dir.free;
      if (e.shiftKey) fr.tx = clamp(fr.tx - dx * fr.dist * .0022, -TL, 10); else { fr.yaw += dx * .0052; fr.pitch = clamp(fr.pitch + dy * .0042, -.06, 1.35); } }
    else if (ptr.size === 2) { const a = [...ptr.values()], d = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y); if (pinch) { toFree(); dir.free.dist = clamp(dir.free.dist * pinch / d, 7, 420); dir.free.tx = clamp(dir.free.tx - dx * dir.free.dist * .0012, -TL, 10); } pinch = d; } });
  const up = e => { ptr.delete(e.pointerId); pinch = 0; }; view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
  view.addEventListener('wheel', e => { e.preventDefault(); toFree(); dir.free.dist = clamp(dir.free.dist * Math.exp(e.deltaY * .0011), 7, 420); wake(); }, { passive: false });
}
addEventListener('keydown', e => { if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return; const k = e.key.toLowerCase();
  if (k === 'c') { setAuto(true); } else if (k === ' ') { e.preventDefault(); tried = true; audioOn(true); snd.whistle(); } else if (k === 'f') { hud.on = !hud.on; $('hud').style.display = hud.on ? 'block' : 'none'; }
  else if (k === 'm') audioOn(!snd.on) ; else if (k === 'a') setAuto(dir.mode !== 'auto'); else if (k === 'p') photo = true; else if (k >= '1' && k <= '4') jump(+k - 1);
  else if (k === 'arrowup') setSpeed(st.vTarget + 4); else if (k === 'arrowdown') setSpeed(st.vTarget - 4); wake(); });

/* 介面：平常收起來，不擋畫面；滑鼠動一下或點一下才浮出來 */
const ui = $('ui'); function wake() { lastUI = performance.now(); if (ui) ui.classList.remove('hide'); }
function setSpeed(v) { st.vTarget = clamp(v, 0, 62); const r = $('spd'); if (r) r.value = st.vTarget; const o = $('spdv'); if (o) o.textContent = Math.round(st.vTarget * 3.6); }
let jumping = 0, jumpTo = -1;
function jump(i) { if (jumping) return; jumping = 1; jumpTo = i; }
const HERO = [330, 566, 560, 470];                           // 跳到每一段時，從主景前面一點開始
let photo = false;
function bind() {
  const on = (id, fn) => { const e = $(id); if (e) e.addEventListener('click', ev => { ev.stopPropagation(); wake(); if (id !== 'bSnd') firstSound(); fn(e); }); };
  on('bCam', () => { if (dir.mode !== 'auto') setAuto(true); else dir.next(); });
  on('bAuto', () => setAuto(dir.mode !== 'auto'));
  on('bHorn', () => { tried = true; audioOn(true); snd.whistle(); });
  on('bShot', () => { photo = true; });
  on('bSnd', () => { tried = true; audioOn(!snd.on); });
  on('bFs', () => { const d = document; if (d.fullscreenElement) d.exitFullscreen(); else if (d.documentElement.requestFullscreen) d.documentElement.requestFullscreen().catch(() => {}); });
  const r = $('spd'); if (r) r.addEventListener('input', () => { setSpeed(+r.value); wake(); });
  document.querySelectorAll('#route button').forEach((b, i) => b.addEventListener('click', ev => { ev.stopPropagation(); wake(); jump(i); }));
  const hint = $('sndHint'); if (hint) hint.addEventListener('click', () => { tried = true; audioOn(true); });
  /* 車內那一版如果也在，就給一個上車的門 */
  const door = $('door'); if (door && location.protocol.startsWith('http')) fetch('train.html', { method: 'HEAD' }).then(r => { if (r.ok) door.style.display = ''; }).catch(() => {});
}
/* 段落字卡與鏡頭名 */
let capBiome = -1, capT = 0;
function caption(i) { const b = JY.BIOMES[i], c = $('cap'); if (!c) return; c.querySelector('.nm').textContent = b.name; c.querySelector('.ck').textContent = b.clock; c.querySelector('.ln').textContent = b.line; c.classList.remove('show'); void c.offsetWidth; c.classList.add('show'); capT = 0;
  document.querySelectorAll('#route button').forEach((x, k) => x.classList.toggle('on', k === i)); }
let shotEl = null, shotT = 9; function showShot(n) { shotEl = shotEl || $('shotName'); if (!shotEl) return; shotEl.textContent = n; shotEl.classList.add('show'); shotT = 0; }
const hud = { on: Q.has('hud'), n: 0, acc: 0, fps: 0 };
{ const h = $('hud'), br = $('brand'); if (h && hud.on) h.style.display = 'block'; if (br) { br.style.pointerEvents = 'auto'; br.addEventListener('click', () => { hud.on = !hud.on; h.style.display = hud.on ? 'block' : 'none'; }); } }   // 手機沒有鍵盤：點左上角的「夜航」看幀率

/* ===================== 聲音 ===================== */
const snd = JY.sound = { on: false, ctx: null, thunder() {}, whistle() {} };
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
  /* 每段風景的和聲 */
  const CH = [[146.83, 220, 329.63, 369.99], [73.42, 110, 174.61, 261.63], [174.61, 261.63, 440, 659.25], [98, 146.83, 246.94, 440]];
  const BELL = [[587.33, 659.25, 739.99, 880, 987.77], [293.66, 349.23, 440, 523.25], [1046.5, 1318.5, 1568, 1760, 987.77], [783.99, 880, 987.77, 1174.7, 1318.5]];
  const pads = CH.map(ch => { const g = gain(0, master); const gw = gain(.6, conv); g.connect(gw); ch.forEach((f, k) => { const o = ctx.createOscillator(); o.type = k < 2 ? 'sine' : 'triangle'; o.frequency.value = f; o.detune.value = (k % 2 ? 6 : -5); const og = ctx.createGain(); og.gain.value = [.5, .34, .2, .13][k]; const l2 = ctx.createOscillator(); l2.frequency.value = .05 + k * .023; const lg = ctx.createGain(); lg.gain.value = og.gain.value * .45; l2.connect(lg); lg.connect(og.gain); l2.start(); o.connect(og); og.connect(g); o.start(); }); return g; });
  const bellBus = gain(.5, master); const bellWet = gain(.9, conv); bellBus.connect(bellWet);
  const bell = (f, v, dec) => { const t = now(), o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f; o2.frequency.value = f * 2.01; const g2 = ctx.createGain(); g2.gain.value = .22; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + dec); o.connect(g); o2.connect(g2); g2.connect(g); g.connect(bellBus); o.start(t); o2.start(t); o.stop(t + dec + .1); o2.stop(t + dec + .1); };
  /* 接縫聲：一小段帶通噪音加一個低頻的敲擊 */
  const click = (t, v) => { const s = ctx.createBufferSource(); s.buffer = white; const f = filt('bandpass', 1500 + Math.random() * 700, 3.2), g = ctx.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .05); s.connect(f).connect(g); g.connect(trainBus); s.start(t, Math.random() * 2, .07);
    const o = ctx.createOscillator(), og = ctx.createGain(); o.frequency.setValueAtTime(96, t); o.frequency.exponentialRampToValueAtTime(52, t + .08); og.gain.setValueAtTime(v * 1.5, t); og.gain.exponentialRampToValueAtTime(.001, t + .1); o.connect(og); og.connect(trainBus); o.start(t); o.stop(t + .12); };
  /* 汽笛：三個音疊成的和聲，起音往上滑一點，尾巴掉下來，送進殘響 */
  snd.whistle = (short) => { if (!snd.on) return; const t = now() + .02, len = short ? .55 : 1.9; const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.2, t + .09); g.gain.setValueAtTime(.2, t + len); g.gain.exponentialRampToValueAtTime(.001, t + len + .7); const lp = filt('lowpass', 2300); lp.connect(g); g.connect(master); const gw = ctx.createGain(); gw.gain.value = 1.4; g.connect(gw); gw.connect(conv);
    [311.13, 369.99, 466.16].forEach((f, k) => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * .93, t); o.frequency.exponentialRampToValueAtTime(f, t + .22); o.frequency.setValueAtTime(f, t + len); o.frequency.exponentialRampToValueAtTime(f * .96, t + len + .6); o.detune.value = k * 4 - 4; const og = ctx.createGain(); og.gain.value = [.5, .36, .3][k]; o.connect(og); og.connect(lp); o.start(t); o.stop(t + len + .8); });
    const s = ctx.createBufferSource(); s.buffer = white; s.loop = true; const nf = filt('bandpass', 1900, 1.2), ng = ctx.createGain(); ng.gain.value = .22; s.connect(nf).connect(ng); ng.connect(lp); s.start(t); s.stop(t + len + .7);
    if (!short) setTimeout(() => snd.whistle(true), (len + .28) * 1000); };
  snd.thunder = () => { if (!snd.on) return; const t = now() + .35 + Math.random() * 1.3; const s = ctx.createBufferSource(); s.buffer = brown; const f = filt('lowpass', 210), g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1.5, t + .04); g.gain.exponentialRampToValueAtTime(.25, t + .7); g.gain.linearRampToValueAtTime(.5, t + 1.0); g.gain.exponentialRampToValueAtTime(.001, t + 4.2); s.connect(f).connect(g); g.connect(master); const gw = ctx.createGain(); gw.gain.value = .8; g.connect(gw); gw.connect(conv); s.start(t, Math.random(), 4.4); };
  /* 冰下的鯨聲：一條慢慢滑動的正弦 */
  const whaleCall = () => { const t = now(), o = ctx.createOscillator(), g = ctx.createGain(), f0 = 150 + Math.random() * 90; o.type = 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f0 * 1.9, t + 1.3); o.frequency.exponentialRampToValueAtTime(f0 * 1.25, t + 3.0); const vib = ctx.createOscillator(), vg = ctx.createGain(); vib.frequency.value = 5; vg.gain.value = 5; vib.connect(vg); vg.connect(o.frequency); vib.start(t); vib.stop(t + 3.2);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.09, t + .5); g.gain.linearRampToValueAtTime(.06, t + 2.2); g.gain.exponentialRampToValueAtTime(.0008, t + 3.1); o.connect(g); const gw = ctx.createGain(); gw.gain.value = 2.2; g.connect(gw); gw.connect(conv); g.connect(master); o.start(t); o.stop(t + 3.2); };
  let clk = 0, bellT = 2, whaleT = 6;
  A = { ctx, master, update(dt) {
    const v = st.v, k = clamp(v / 30, 0, 2), t = now(), d = cam.position.distanceTo(_t.set(-20, 3, Zt(st.S - 20))), near = clamp(1.3 - d / 150, .2, 1), w = JY.weights(st.S);
    const tgt = (p, x, tc) => p.setTargetAtTime(x, t, tc || .25);
    tgt(trainBus.gain, near); tgt(gR.gain, .5 * Math.min(1.4, k)); tgt(gW.gain, .05 * k * k + .012 + (1 - near) * .03); wf.frequency.setTargetAtTime(420 + 420 * k, t, .5);
    const cps = v / 5.97 * 4; lfo.frequency.setTargetAtTime(clamp(cps, .2, 15), t, .2); tgt(gC.gain, (v < .5 ? 0 : .16 + .12 * Math.min(1, k)) * (1 - .45 * sstep(9, 16, cps))); lfoG.gain.setTargetAtTime(.5 * (1 - sstep(8, 15, cps)), t, .3);
    tgt(gRain.gain, .13 * sstep(.4, 1, pal.rain), .6);
    pads.forEach((g, i) => tgt(g.gain, .05 * w[i] * (i === 1 ? .8 : 1), 1.6));
    clk += v * dt; if (clk > 12.6) { clk -= 12.6; const gap = clamp(2.5 / Math.max(v, 4), .04, .3); click(t + .01, .16 * Math.min(1, k + .3)); click(t + .01 + gap, .13 * Math.min(1, k + .3)); }
    bellT -= dt; if (bellT < 0) { const i = st.biome, sc = BELL[i]; bellT = (i === 1 ? 5 : 2.2) + Math.random() * 4; bell(sc[Math.random() * sc.length | 0], i === 1 ? .05 : .075, i === 2 ? 4.2 : 3.2); if (Math.random() < .35) setTimeout(() => A && snd.on && bell(sc[Math.random() * sc.length | 0] * (Math.random() < .5 ? 1 : .5), .05, 3), 380 + Math.random() * 500); }
    whaleT -= dt; if (whaleT < 0) { whaleT = 9 + Math.random() * 9; if (w[2] > .7 && C.lake()) whaleCall(); }
  } };
  snd.ctx = ctx;
}
/* 進站、上橋、出海之前自己拉一聲汽笛 */
const HORN_AT = [2150, 3200 + 640, 4800 + 250, 120]; let hornK = -1;

/* ===================== 主迴圈 ===================== */
const hide = world.hideInMirror.concat(world.waterMeshes(), [JY.sky]);
st.dist = 0;
function advance(dt) {
  st.time += dt; st.v += (st.vTarget - st.v) * Math.min(1, dt * .7); st.S = mod(st.S + st.v * dt, L); st.dist += st.v * dt;
  JY.updatePalette(st.S);
  if (jumping) { if (jumping === 1) { dir.veil = Math.max(0, (dir.veil == null ? 1 : dir.veil) - dt / .45); if (dir.veil <= 0) { st.S = jumpTo * SEG + HERO[jumpTo]; JY.updatePalette(st.S); lastBiome = -1; dir.idx[jumpTo] = -1; if (dir.mode === 'auto') dir.next(); for (let i = 0; i < 40; i++) train.update(st.S, .12); jumping = 2; } } else { dir.veil += dt / .7; if (dir.veil >= 1) { dir.veil = null; jumping = 0; } } }
  dir.update(dt);
  world.update(st.S, dt); train.update(st.S, dt); JY.updateEnv();
  const skipMirror = st.biome === 1 && cam.position.y > -25; const wm = world.biomes[st.biome].userData.water;
  if (skipMirror && wm) wm.material.uniforms.uReflOn.value = 0; else JY.renderMirror(st.mirrorY, hide);
}
function frameUI(dt, ms) {
  if (st.biome !== capBiome && (st.blend ? st.blend.k < .3 : true)) { capBiome = st.biome; caption(capBiome); }
  capT += dt; shotT += dt; if (shotEl && shotT > 2.4) shotEl.classList.remove('show');
  if (ui && performance.now() - lastUI > 4200 && !ptr.size) ui.classList.add('hide');
  const dot = $('dot'); if (dot) dot.style.left = (st.S / L * 100).toFixed(2) + '%';
  if (dir.mode === 'free' && dir.idle > 14 && !ptr.size) setAuto(true);
  const HK = HORN_AT.findIndex(x => Math.abs(mod(st.S - x + L / 2, L) - L / 2) < 20); if (HK >= 0 && HK !== hornK) { hornK = HK; snd.whistle(); } else if (HK < 0) hornK = -1;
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
if (Q.has('s')) st.S = mod(+Q.get('s'), L); else st.S = HERO[0];
JY.updatePalette(st.S); for (let i = 0; i < 40; i++) train.update(st.S, .12);
if (Q.has('cam') && SHOTS[Q.get('cam')]) { dir.go(Q.get('cam')); SHOTS[dir.id].dur = 1e9; } else dir.go(SEQ[st.biome][0]), dir.idx[st.biome] = 0;
dir.cut = 1; wake();
/* 截圖模式：外部指定里程、鏡頭與鏡頭內的時間，算一格回傳 */
JY.step = (S, id, t, side) => { st.S = mod(S, L); st.time += .5; st.v = st.vTarget; JY.updatePalette(st.S); world.tick.forEach(f => f(.05, st.time)); const sh = SHOTS[id] || SHOTS.side; dir.id = id; dir.mode = 'auto'; dir.side = side || sh.side || SIDE[st.biome]; const d = sh.fixed ? st.v * t : 0; sh.f(t, clamp(t / sh.dur, 0, 1), dir.side, d); JY.post.fade = 1; place();
  world.update(st.S, .05); for (let i = 0; i < 50; i++) train.update(st.S, .1); world.update(st.S, .05); JY.updateEnv();
  const skip = st.biome === 1 && cam.position.y > -25, wm = world.biomes[st.biome].userData.water; if (skip && wm) wm.material.uniforms.uReflOn.value = 0; else JY.renderMirror(st.mirrorY, hide);
  JY.post.render(); return view.toDataURL('image/jpeg', .92); };
JY.shots = SHOTS;
if (!JY.SHOT) requestAnimationFrame(loop); else { const v = $('veil'); if (v) v.classList.add('gone'); document.body.classList.add('ready'); }
})();
