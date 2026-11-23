/* 屋頂花園 HD-2D 視角：鏡頭來到屋頂層（或點「屋頂花園」房名）時，淡入一層全螢幕的 HD-2D 像素場景（hd2d/roof.html）。
 * 沒有常駐按鈕：輕點畫面、按 Esc 或切到別層就淡出。場景本身依台灣時間自動換晝夜；下雨跟著辦公室的天氣。
 * 場景不在畫面上時，iframe 暫停繪製（不耗電）。壞掉只關這一區。 */
(function () {
  'use strict';
  const R = window.OFFICE_REALISM; if (!R) return;
  let box = null, fr = null, shown = false, ready = false, dwell = 0, lastFocus = undefined, dismissed = false, rfIdx = -1, acc = 0;
  const SRC = 'hd2d/roof.html?embed=1';
  function build() {
    if (box) return;
    box = document.createElement('div');
    box.style.cssText = 'position:fixed;inset:0;z-index:30;background:#0b0f14;opacity:0;pointer-events:none;transition:opacity .9s ease;touch-action:manipulation';
    fr = document.createElement('iframe');
    fr.src = SRC; fr.title = '屋頂花園 HD-2D';
    fr.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;display:block;pointer-events:none';
    box.appendChild(fr); document.body.appendChild(box);
    box.addEventListener('click', () => hide(true));
    addEventListener('keydown', e => { if (shown && e.key === 'Escape') hide(true); });
    addEventListener('message', e => { if (e.data && e.data.type === 'hd2d-roof-ready') { ready = true; push(); } });
  }
  // 雨量：優先用辦公室的高雄即時天氣系統（window.WEATHER，dashboard/weather.js）；沒有它時讀同目錄 weather.json（氣象署資料），規則與 weather.js 相同
  let wj = null, wjAt = -1e9;
  function fromData(d) {
    const now = d.weather || '', mm = d.rainMm || 0; let rain = 0;
    if (/雨|雷/.test(now) || mm > 0) rain = Math.min(1, 0.35 + mm / 15);
    if (/大雨|豪雨|雷/.test(now) || mm >= 10) rain = 1;
    if ((!now || now === '-') && d.forecast && /雨/.test(d.forecast.wx || '')) rain = 0.4;
    if (d.typhoon) rain = Math.max(rain, 0.9);
    return rain;
  }
  function loadWj() {
    const t = Date.now(); if (t - wjAt < 600000) return; wjAt = t;
    fetch('weather.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(j => { if (j) wj = j; }).catch(() => {});
  }
  function rainNow() {
    try { const W = window.WEATHER; if (W && W.data && typeof W.rain === 'number') return W.rain; } catch (e) {}
    loadWj(); return wj ? fromData(wj) : null;
  }
  function push() {
    if (!fr || !fr.contentWindow) return;
    const rn = rainNow(), m = { type: 'hd2d-roof', t: 'auto', paused: !shown };
    if (rn != null) m.liveRain = Math.max(0, Math.min(1, rn));
    fr.contentWindow.postMessage(m, '*');
  }
  function show() { build(); if (shown) return; shown = true; dismissed = false; push(); box.style.pointerEvents = 'auto'; requestAnimationFrame(() => { box.style.opacity = '1'; }); }
  function hide(byUser) {
    if (!shown) return; shown = false; if (byUser) dismissed = true;
    box.style.opacity = '0'; box.style.pointerEvents = 'none';
    setTimeout(() => { if (!shown) push(); }, 950);   // 淡出完才暫停
  }
  R.zone({
    id: 'roof-hd2d',
    pick(r, fi) { if (r && r.id === 'garden') { rfIdx = fi; dismissed = false; dwell = 1.0; lastFocus = fi; } },
    tick(t, dt, focus) {
      if (rfIdx < 0) rfIdx = R.ctx.FLOORS.findIndex(f => f.tag === 'RF');
      if (focus !== lastFocus) { lastFocus = focus; dwell = 0; dismissed = false; if (focus !== rfIdx) hide(false); }
      if (focus === rfIdx && !shown && !dismissed) { dwell += dt; if (dwell > 1.6) show(); }
      acc += dt; if (shown && acc > 3) { acc = 0; push(); }
    },
  });
  R.roofHd2d = { show, hide: () => hide(true) };   // 測試用
})();
