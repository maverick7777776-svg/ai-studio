/* ---------- 聲音：海浪、風、海鷗、白天鳥鳴、夜裡蟲鳴，加上背景音樂 ----------
 * 環境音素材是 OpenGameArt 的 CC0 錄音（來源見 world/assets/sfx/SOURCES.md）。
 * 音樂沿用舊辦公大樓的曲庫 audio/source/（Pixabay，來源見 audio/source/SOURCES.md），
 * 清單在 audio/playlist.js。總覽依時段＋季節選曲，點進館時換那館的曲子。
 * 瀏覽器規定要先有一次點擊或按鍵才能出聲，所以第一次互動時才開始。
 */
import { A } from './kit.js';
const S = A + 'sfx/';

// 每館的曲子：依那館在做什麼挑風格（比對檔名關鍵字）
const HALL_MUSIC = {
  study:    ['calm-morning', 'golden-whisper', 'chopin-nocturne'],            // 書房：行主陽台，安靜的鋼琴
  living:   ['jazz-cafe-morning', 'chillhop-jazz-coffee-shop', 'sundowners', 'bossa-nova-summer'],  // 客廳餐廳：爵士咖啡館
  pilot:    ['rue-de-printemps', 'bossa-nova-summer', 'calm-morning'],        // 引航館：輕快 bossa nova
  forge:    ['lo-fi-chillhop', 'are-you-still-in-bed', 'golden-whisper'],     // 墨工館：寫程式的 lo-fi
  audit:    ['piano-nocturne-lofi', 'autumn-autumn.mp3', 'golden-whisper'],   // 驗圖館：安靜審圖
  atelier:  ['evening-all-piano-music', 'clair-de-lune-music-box', 'snowmallow'], // 繪籤館：鋼琴與音樂盒
  drift:    ['morning-garden', 'morning-spring-spring', 'winter-morning', 'warm-summer-evening', 'summer-night'], // 漂價廳：木吉他與古典
  contract: ['autumn-piano-music', 'chopin-nocturne', 'holy-night'],          // 契檯館：翻契約，鋼琴
  tea:      ['morning-garden', 'clair-de-lune-music-box', 'spring'],          // 茶室
  gym:      ['lo-fi-chillhop', 'chillhop-jazz-coffee-shop', 'sundowners'],    // 健身房
  pool:     ['bossa-nova-summer', 'sundowners', 'warm-summer-evening'],       // 泳池
  guest:    ['piano-nocturne-lofi', 'summer-night', 'clair-de-lune-music-box'], // 客房湯屋
};
const SEASON_EN = m => m >= 3 && m <= 5 ? 'spring' : m >= 6 && m <= 8 ? 'summer' : m >= 9 && m <= 11 ? 'autumn' : 'winter';
const slotOf = h => h < 5 ? 'night' : h < 11 ? 'morning' : h < 17 ? 'afternoon' : h < 22 ? 'evening' : 'night';
const PLAYLIST = (window.OFFICE_PLAYLIST || []).map(x => { const f = x.f || x, [slot, season] = f.split('-'); return { f, slot, season, g: x.g || 0.6 }; });
const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];

export class Sound {
  constructor() { this.ctx = null; this.buf = {}; this.started = false; this.music = {}; this.cur = null; this.ch = ''; this.played = {}; this.curBy = {}; }
  // 第一次互動時呼叫
  async start() {
    if (this.started) return; this.started = true;
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    const ctx = this.ctx = new C();
    this.master = ctx.createGain(); this.master.gain.value = 0.9;
    // 進館時環境聲隔著牆：低通＋變小聲
    this.lp = ctx.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 18000;
    this.amb = ctx.createGain(); this.amb.connect(this.lp); this.lp.connect(this.master); this.master.connect(ctx.destination);
    const names = ['wave1', 'wave2', 'wave3', 'wave4', 'gull1', 'gull2', 'gull3', 'gull4', 'wind', 'birds', 'crickets'];
    await Promise.all(names.map(n => this.load(n)));
    this.loops = {};
    for (const n of ['wind', 'birds', 'crickets']) {
      if (!this.buf[n]) continue;
      const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = this.buf[n]; s.loop = true; g.gain.value = 0;
      s.connect(g); g.connect(this.amb); s.start(0, Math.random() * this.buf[n].duration); this.loops[n] = g;
    }
    this.waveT = 0.2; this.gullT = rnd(4, 10);
    document.addEventListener('visibilitychange', () => { if (document.hidden) ctx.suspend(); else ctx.resume(); });
  }
  async load(n) {
    try { const r = await fetch(S + n + '.mp3'); this.buf[n] = await this.ctx.decodeAudioData(await r.arrayBuffer()); } catch (e) { /* 少一個音不影響 */ }
  }
  one(n, vol, pan = 0, rate = 1) {
    const b = this.buf[n]; if (!b) return;
    const ctx = this.ctx, s = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    s.buffer = b; s.playbackRate.value = rate; g.gain.value = vol;
    if (p) { p.pan.value = pan; s.connect(g); g.connect(p); p.connect(this.amb); } else { s.connect(g); g.connect(this.amb); }
    s.start();
  }
  // 每幀：cam 是鏡頭位置；phase 是 day／dusk／night；focus 是目前進入的館
  update(dt, cam, env, phase, focus) {
    if (!this.ctx || !this.loops) { return; }
    const t = this.ctx.currentTime, inside = !!focus;
    const height = Math.max(0, cam.y), far = Math.hypot(cam.x, cam.z);
    // 鏡頭越高風越大；越靠近島邊緣浪越大
    const nearSea = Math.min(1, Math.max(0.25, (far - 60) / 160 + (height < 40 ? 0.25 : 0)));
    const windV = Math.min(0.55, 0.12 + height / 500) * (inside ? 0.35 : 1);
    const dayV = phase === 'day' ? 1 : phase === 'dusk' ? 0.45 : 0, nightV = phase === 'night' ? 1 : phase === 'dusk' ? 0.25 : 0;
    const set = (g, v) => g && g.gain.setTargetAtTime(v, t, 0.8);
    set(this.loops.wind, windV);
    set(this.loops.birds, 0.35 * dayV * (inside ? 0.4 : 1) * (height < 120 ? 1 : 0.5));
    set(this.loops.crickets, 0.3 * nightV * (inside ? 0.5 : 1));
    this.lp.frequency.setTargetAtTime(inside ? 1400 : 18000, t, 0.4);
    this.amb.gain.setTargetAtTime(inside ? 0.6 : 1, t, 0.4);
    // 浪一波一波打上岸：隨機間隔、左右位置、音高
    this.waveT -= dt;
    if (this.waveT <= 0) { this.waveT = rnd(1.4, 3.6); this.one(pick(['wave1', 'wave2', 'wave3', 'wave4']), 0.55 * nearSea, rnd(-0.8, 0.8), rnd(0.85, 1.05)); }
    // 白天偶爾有海鷗
    this.gullT -= dt;
    if (this.gullT <= 0) { this.gullT = rnd(9, 26); if (phase !== 'night' && !inside) this.one(pick(['gull1', 'gull2', 'gull3', 'gull4']), 0.28, rnd(-0.9, 0.9), rnd(0.92, 1.08)); }
    this.musicFrame(env, focus);
  }
  pool(ch, env) {
    const se = SEASON_EN(+env.date.slice(5, 7));
    if (HALL_MUSIC[ch]) {
      const all = PLAYLIST.filter(x => HALL_MUSIC[ch].some(k => x.f.includes(k))), fit = all.filter(x => x.season === 'all' || x.season === se);
      return fit.length >= 2 ? fit : all;
    }
    const p = PLAYLIST.filter(x => x.slot === ch && (x.season === 'all' || x.season === se));
    return p.length ? p : PLAYLIST.filter(x => x.slot === ch);
  }
  next(ch, env) {
    const pool = this.pool(ch, env); if (!pool.length) return null;
    let played = this.played[ch] || [];
    const fresh = pool.filter(x => !played.includes(x.f));
    const s = pick(fresh.length ? fresh : pool).f;
    played.push(s); if (played.length >= pool.length) played = [s];
    this.played[ch] = played; this.curBy[ch] = s; return s;
  }
  player(f) {
    if (!this.music[f]) {
      const a = new Audio('audio/source/' + encodeURIComponent(f)); a.preload = 'auto'; a.volume = 0; a.g = (PLAYLIST.find(x => x.f === f) || {}).g || 0.6;
      a.addEventListener('ended', () => { a.currentTime = 0; a.done = true; });
      this.music[f] = a;
    }
    return this.music[f];
  }
  musicFrame(env, focus) {
    if (!PLAYLIST.length) return;
    const ch = focus ? focus.id : slotOf(env.h);
    if (ch !== this.ch || !this.cur) { this.ch = ch; this.cur = this.curBy[ch] || this.next(ch, env); }
    const cur = this.cur && this.player(this.cur);
    if (cur && (cur.done || (cur.duration && cur.duration - cur.currentTime < 3))) { cur.done = false; this.cur = this.next(this.ch, env); }
    const hidden = document.hidden;
    for (const [f, a] of Object.entries(this.music)) {
      const target = !hidden && f === this.cur ? 0.55 * a.g : 0;
      a.volume = Math.max(0, Math.min(1, a.volume + Math.sign(target - a.volume) * Math.min(Math.abs(target - a.volume), 0.01)));
      if (target > 0 && a.paused) a.play().catch(() => {});
      if (target === 0 && a.volume === 0 && !a.paused) a.pause();
    }
  }
}
