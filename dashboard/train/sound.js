/* 夜航：聲音。全部用 WebAudio 在瀏覽器裡合成，沒有外部音檔。
 * 瀏覽器規定要先有一次點擊或按鍵才能出聲，所以第一次互動時才啟動，啟動前畫面上會提示。
 * 內容：列車行駛底噪與鐵軌節奏、車站的風聲水聲火堆聲、腳步、互動音效、輕配樂。
 */
(function () {
'use strict';
let AC = null, master = null, comp = null, rev = null, bus = {}, noise = {}, muted = false, volume = .7, musicOn = true;
let scene = 'train', speed = 1, fireD = 99, started = false, onState = null;
try { const s = JSON.parse(localStorage.getItem('train.audio') || 'null'); if (s) { muted = !!s.muted; volume = s.vol != null ? s.vol : .7; if (s.music != null) musicOn = !!s.music; } } catch (e) { }
function save() { try { localStorage.setItem('train.audio', JSON.stringify({ muted, vol: volume, music: musicOn })); } catch (e) { } }
function applyVol() { if (master) master.gain.setTargetAtTime(muted ? 0 : Math.pow(volume, 1.4) * 1.5, AC.currentTime, .05); }
function mkNoise(kind) {
  const n = AC.sampleRate * 4, b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0); let l = 0, b0 = 0, b1 = 0, b2 = 0;
  for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1;
    if (kind === 'white') d[i] = w;
    else if (kind === 'brown') { l = (l + .02 * w) / 1.02; d[i] = l * 3.5; }
    else { b0 = .99765 * b0 + w * .0990460; b1 = .96300 * b1 + w * .2965164; b2 = .57000 * b2 + w * 1.0526913; d[i] = (b0 + b1 + b2 + w * .1848) * .25; } }
  for (let i = 0; i < 2000; i++) { const k = i / 2000; d[i] = d[i] * k + d[n - 2000 + i] * (1 - k); }   // 接縫淡入
  return b;
}
function loop(kind, type, freq, q, gain, dest) {
  const s = AC.createBufferSource(); s.buffer = noise[kind]; s.loop = true; const f = AC.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = AC.createGain(); g.gain.value = gain;
  s.connect(f); f.connect(g); g.connect(dest || master); s.start(0, Math.random() * 3); return { s, f, g };
}
function init() {
  if (AC) { if (AC.state !== 'running') AC.resume().then(report, () => { }); return; }
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
  try { AC = new C(); } catch (e) { return; }
  comp = AC.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4; comp.attack.value = .01; comp.release.value = .25; comp.connect(AC.destination);
  master = AC.createGain(); master.gain.value = 0; master.connect(comp); applyVol();
  // 殘響：用衰減噪音當脈衝響應
  rev = AC.createConvolver(); { const n = AC.sampleRate * 2.6, b = AC.createBuffer(2, n, AC.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.6); } rev.buffer = b; }
  const rg = AC.createGain(); rg.gain.value = .5; rev.connect(rg); rg.connect(master);
  ['white', 'pink', 'brown'].forEach(k => noise[k] = mkNoise(k));
  // 常駐底噪，各自的音量依場景淡入淡出
  bus.rumble = loop('brown', 'lowpass', 220, .5, 0);       // 列車低鳴
  bus.rail = loop('pink', 'bandpass', 900, .7, 0);          // 車輪摩擦的中頻，手機喇叭也聽得到
  bus.rainW = loop('pink', 'highpass', 2600, .5, 0);        // 雨打車窗
  bus.wind = loop('pink', 'bandpass', 420, 1.4, 0);         // 車站的風
  bus.wind2 = loop('white', 'bandpass', 1600, 3, 0);        // 風的尖梢
  bus.water = loop('brown', 'bandpass', 380, .8, 0);        // 河水
  bus.fire = loop('brown', 'lowpass', 500, .7, 0);          // 火堆的呼呼聲
  bus.music = AC.createGain(); bus.music.gain.value = musicOn ? 1 : 0; bus.music.connect(master); bus.music.connect(rev);
  started = true; AC.onstatechange = report; report();
  setInterval(tick, 120); schedMusic();
}
function report() { if (onState) onState(running()); }
function running() { return !!AC && AC.state === 'running'; }
function env(g, t, a, peak, d) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); }
function burst(kind, type, freq, q, t, a, peak, d, dest) { const s = AC.createBufferSource(); s.buffer = noise[kind]; const f = AC.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = AC.createGain(); env(g, t, a, peak, d); s.connect(f); f.connect(g); g.connect(dest || master); s.start(t, Math.random() * 3); s.stop(t + a + d + .05); }
function osc(type, f0, f1, t, a, peak, d, dest) { const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + a + d); env(g, t, a, peak, d); o.connect(g); g.connect(dest || master); o.start(t); o.stop(t + a + d + .05); return g; }
const ok = () => running() && !muted;

/* 每 120 毫秒調整一次底噪音量與隨機小聲響 */
let ph = 0, clackT = 0, chimeT = 3, crackT = 0, lapT = 0, hissT = 6;
function tick() {
  if (!running()) return; const t = AC.currentTime, dt = .12; ph += dt;
  const tr = scene === 'train' ? 1 : 0, st = scene === 'station' ? 1 : 0, sp = Math.max(0, Math.min(1.2, speed));
  const set = (b, v, tc) => b.g.gain.setTargetAtTime(v, t, tc || .5);
  set(bus.rumble, tr * (.34 + .3 * sp)); set(bus.rail, tr * .05 * sp); set(bus.rainW, tr * .022);
  const gust = .5 + .5 * Math.sin(ph * .23) * Math.sin(ph * .071 + 1);
  set(bus.wind, st * (.1 + .16 * gust), .8); bus.wind.f.frequency.setTargetAtTime(330 + 260 * gust, t, .8);
  set(bus.wind2, st * .012 * gust * gust, .8); bus.wind2.f.frequency.setTargetAtTime(1300 + 900 * gust, t, 1);
  set(bus.water, st * (.07 + .035 * Math.sin(ph * .9)), .4);
  const fk = st * Math.max(0, 1 - fireD / 9); set(bus.fire, fk * fk * (.3 + .12 * Math.sin(ph * 7.3)), .1);
  if (muted) return;
  if (tr && sp > .05) { clackT -= dt * sp; if (clackT <= 0) { clackT = .86; clack(t + .02); clack(t + .21); } }
  if (st) {
    chimeT -= dt; if (chimeT <= 0) { chimeT = 5 + Math.random() * 9; const base = [1046, 1175, 1397, 1568, 1760, 2093]; const n = 2 + (Math.random() * 3 | 0); for (let i = 0; i < n; i++) { const f = base[(Math.random() * base.length) | 0], tt = t + i * (.12 + Math.random() * .25); osc('sine', f, f, tt, .005, .035, 1.8, rev); osc('sine', f * 2.76, f * 2.76, tt, .003, .008, .5, rev); } }
    crackT -= dt; if (crackT <= 0 && fk > .05) { crackT = .05 + Math.random() * .5; burst('white', 'highpass', 2500 + Math.random() * 3000, 1, t + Math.random() * .1, .001, .12 * fk, .02 + Math.random() * .04); }
    lapT -= dt; if (lapT <= 0) { lapT = 2.5 + Math.random() * 3; burst('pink', 'bandpass', 600 + Math.random() * 300, 1.5, t, .5, .035, 1.0); }
    hissT -= dt; if (hissT <= 0) { hissT = 11 + Math.random() * 9; burst('white', 'bandpass', 3200, .8, t, .25, .03, 1.6); }   // 停靠列車洩蒸汽
  }
}
function clack(t) { osc('sine', 105, 58, t, .003, .34, .1); osc('triangle', 240, 150, t, .002, .09, .05); burst('white', 'bandpass', 1900, 1.2, t, .001, .1, .035); }

/* 腳步：木地板、雪地、石板、冰面、地毯 */
function step(surf) {
  if (!ok()) return; const t = AC.currentTime, r = .85 + Math.random() * .3;
  if (surf === 'snow') { burst('white', 'bandpass', 1500 * r, 1.1, t, .012, .13, .09); burst('pink', 'lowpass', 500, .7, t + .03, .02, .12, .1); burst('white', 'bandpass', 2600 * r, 2, t + .06, .01, .05, .06); }
  else if (surf === 'stone') { osc('sine', 150 * r, 90, t, .002, .1, .05); burst('white', 'bandpass', 2400 * r, 1.5, t, .001, .07, .03); }
  else if (surf === 'ice') { burst('white', 'bandpass', 3400 * r, 3, t, .001, .08, .05); osc('sine', 620 * r, 480, t, .002, .03, .08, rev); }
  else if (surf === 'rug') { burst('pink', 'lowpass', 380, .7, t, .008, .1, .08); }
  else { osc('sine', 120 * r, 62, t, .003, .2, .09); burst('pink', 'bandpass', 700 * r, 1, t, .002, .07, .05); osc('triangle', 300 * r, 190, t, .002, .03, .04); }
}
function door() { init(); if (!ok()) return; const t = AC.currentTime; burst('pink', 'bandpass', 500, 1, t, .05, .16, .22); osc('sine', 150, 90, t + .02, .004, .3, .12); osc('sine', 90, 52, t + .2, .004, .4, .2); burst('white', 'bandpass', 2400, 2, t + .2, .001, .1, .04); }
function horn() {
  init(); if (!ok()) return; const t = AC.currentTime, f = AC.createBiquadFilter(), a = AC.createGain(); f.type = 'lowpass'; f.frequency.value = 1100;
  a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(.3, t + .1); a.gain.setValueAtTime(.3, t + 1.1); a.gain.exponentialRampToValueAtTime(.0001, t + 1.9);
  [196, 247, 294, 392.6].forEach((fr, i) => { const o = AC.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(fr * .97, t); o.frequency.linearRampToValueAtTime(fr, t + .15); const g = AC.createGain(); g.gain.value = i < 3 ? .5 : .2; o.connect(g); g.connect(f); o.start(t); o.stop(t + 2); });
  f.connect(a); a.connect(master); a.connect(rev); burst('white', 'bandpass', 3000, .7, t, .08, .05, 1.6);
}
function pluck(f, t, g, d, dest) { osc('triangle', f, f, t, .004, g, d || 1.2, dest || bus.music); osc('sine', f * 2, f * 2, t, .003, g * .35, (d || 1.2) * .5, dest || bus.music); }
function tune() { init(); if (!ok()) return; const t = AC.currentTime, N = [392, 494, 587, 494, 440, 523, 659, 523, 392, 494, 587, 784, 659, 587, 494, 392]; N.forEach((f, i) => { pluck(f, t + i * .26, .16, .7, master); if (i % 4 === 0) osc('sine', f / 2, f / 2, t + i * .26, .01, .14, 1.0); }); }
function chord() { init(); if (!ok()) return; const t = AC.currentTime;[262, 330, 392, 523].forEach((f, i) => pluck(f, t + i * .04, .12, 1.6, master)); }
function ui(kind) {
  if (!ok()) return; const t = AC.currentTime;
  if (kind === 'ok') { pluck(784, t, .12, .5, master); pluck(1175, t + .09, .12, .8, master); }
  else if (kind === 'light') { burst('white', 'bandpass', 2600, 1, t, .01, .12, .3); pluck(659, t + .05, .1, 1.4, rev); pluck(988, t + .16, .1, 1.8, rev); }
  else if (kind === 'big') { [523, 659, 784, 1046, 1318].forEach((f, i) => { pluck(f, t + i * .11, .14, 2.2, master); pluck(f, t + i * .11, .08, 2.6, rev); }); }
  else if (kind === 'splash') { burst('white', 'bandpass', 1200, .8, t, .01, .22, .35); burst('pink', 'lowpass', 500, .7, t + .04, .03, .2, .4); }
  else if (kind === 'bob') { osc('sine', 880, 520, t, .003, .16, .14); }
  else if (kind === 'reel') { for (let i = 0; i < 7; i++) burst('white', 'bandpass', 3000 + i * 150, 4, t + i * .045, .001, .08, .02); }
  else if (kind === 'miss') { osc('sine', 300, 180, t, .01, .12, .3); }
  else if (kind === 'pat') { burst('pink', 'lowpass', 700, .7, t, .01, .2, .12); burst('white', 'bandpass', 1800, 1, t + .01, .005, .08, .08); }
  else if (kind === 'purr') { for (let i = 0; i < 26; i++) osc('sawtooth', 27 + (i % 2) * 2, 25, t + i * .045, .008, .1, .03); osc('sine', 1100, 760, t + .2, .03, .05, .28); osc('sine', 980, 700, t + .75, .03, .04, .3); }
  else if (kind === 'bell') { [523, 1046, 1568, 2637].forEach((f, i) => { osc('sine', f, f, t, .003, .16 / (i + 1), 3 - i * .5); osc('sine', f, f, t, .003, .1 / (i + 1), 3, rev); }); }
  else if (kind === 'pick') { pluck(1318, t, .1, .4, master); pluck(1760, t + .07, .1, .6, rev); }
}

/* 配樂：慢板，四個和弦輪替，鋪底音加零星的音樂盒音符。車站用另一組和弦。 */
const PROG = { train: [[220, 261.6, 329.6, 392], [174.6, 220, 261.6, 329.6], [130.8, 196, 261.6, 329.6], [196, 246.9, 293.7, 392]], station: [[146.8, 220, 293.7, 349.2], [116.5, 174.6, 233.1, 293.7], [174.6, 220, 261.6, 349.2], [130.8, 196, 261.6, 329.6]] };
let bar = 0, nextBar = 0;
function schedMusic() {
  setInterval(() => {
    if (!running()) return; const t = AC.currentTime; if (nextBar < t) nextBar = t + .1; if (nextBar > t + 1.2) return;
    const P = PROG[scene] || PROG.train, ch = P[bar % P.length], L = 6.4, t0 = nextBar; bar++; nextBar += L;
    if (!musicOn || muted) return;
    ch.forEach((f, i) => {   // 鋪底
      const g = AC.createGain(), lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; g.gain.setValueAtTime(.0001, t0); g.gain.linearRampToValueAtTime(.028, t0 + 2.2); g.gain.linearRampToValueAtTime(.02, t0 + L - 1); g.gain.linearRampToValueAtTime(.0001, t0 + L + 1.6);
      [-4, 5].forEach(det => { const o = AC.createOscillator(); o.type = i === 0 ? 'sine' : 'triangle'; o.frequency.value = f; o.detune.value = det; o.connect(lp); o.start(t0); o.stop(t0 + L + 1.8); }); lp.connect(g); g.connect(bus.music);
    });
    const scale = ch.concat(ch.map(f => f * 2)); let tt = t0 + .2;   // 音樂盒
    while (tt < t0 + L - .4) { if (Math.random() < .62) pluck(scale[2 + (Math.random() * 6 | 0)] * 2, tt, .04 + Math.random() * .03, 1.8); tt += [.4, .8, .8, 1.2, 1.6][(Math.random() * 5) | 0]; }
  }, 400);
}
['pointerdown', 'keydown', 'touchend', 'click'].forEach(ev => addEventListener(ev, init, { capture: true, passive: true }));
window.TRAIN_SOUND = {
  init, running, ok, step, door, horn, tune, chord, ui,
  get muted() { return muted; }, get volume() { return volume; }, get music() { return musicOn; },
  setMuted(b) { muted = !!b; applyVol(); save(); }, setVol(v) { volume = Math.max(0, Math.min(1, v)); if (volume > 0) muted = false; applyVol(); save(); },
  setMusic(b) { musicOn = !!b; if (bus.music) bus.music.gain.setTargetAtTime(musicOn ? 1 : 0, AC.currentTime, .3); save(); },
  setScene(k) { scene = k; }, setSpeed(v) { speed = v; }, setFire(d) { fireD = d; }, onState(fn) { onState = fn; }
};
})();
