/* 夜航外景 × 原畫場景
 * 列車停靠時，車門一開先看到那一站核准的原畫（2.5D 分層視差＋動態），像真的站在那裡看；
 * 停一會兒（或自己往前走到底、輕點「走進站裡」）就淡出，接回可以自由走動的 3D 站。列車要開時一定收起。
 * 用法：journey.html 在 director.js 之後加一行 <script src="painted/journey-hook.js"></script>
 * 網址加 ?nopainted 關掉；?painted=ferry 一開場就直接看那一站的原畫（測試用）。 */
(function () {
  'use strict';
  const JY = window.JY; if (!JY || JY.failed) return;
  const Q = new URLSearchParams(location.search); if (Q.has('nopainted')) return;
  const BASE = (document.currentScript && document.currentScript.src.replace(/journey-hook\.js.*$/, '')) || 'painted/';
  const HAS = { ferry: 1, midnight: 1, mine: 1, blank: 1 };
  const STAY = +Q.get('paintedStay') || 30;           // 原畫停留秒數，之後自動走進 3D
  const js = {}; const load = src => js[src] || (js[src] = new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error(src)); document.head.appendChild(s); }));
  const css = document.createElement('style');
  css.textContent = `#p2d{position:fixed;inset:0;z-index:60;opacity:0;pointer-events:none;transition:opacity 1.2s ease;background:#000}
#p2d.on{opacity:1;pointer-events:auto}#p2d canvas{position:absolute;inset:0;width:100%;height:100%;display:none}#p2d canvas.cur{display:block}
#p2dGo{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(22px + env(safe-area-inset-bottom));font:13px "Noto Sans TC","PingFang TC",system-ui,sans-serif;color:#2a1d10;background:#f3dfb4;border:0;border-radius:999px;padding:9px 18px;opacity:0;transition:opacity .4s;pointer-events:none}
#p2d.ui #p2dGo{opacity:1;pointer-events:auto}`;
  document.head.appendChild(css);
  const box = document.createElement('div'); box.id = 'p2d'; box.innerHTML = '<button id="p2dGo">走進站裡</button>'; document.body.appendChild(box);
  const go = box.querySelector('#p2dGo');

  const ctl = {}; let cur = null, curKey = null, openT = 0, hold = false, uiT = 0;
  /* 原畫完全蓋住時，3D 不必畫（省電）；外景的時間、列車、導覽照常走 */
  const post = JY.post; if (post && post.render) { const r = post.render.bind(post); post.render = function () { if (!hold) return r.apply(this, arguments); }; }

  async function get(key) {
    if (ctl[key]) return ctl[key];
    await load(BASE + 'painted.js'); await load(BASE + 'fx.js'); await load(BASE + 'scene-' + key + '.js');
    const S = window.SCENES[key], c = document.createElement('canvas'); box.insertBefore(c, go);
    const P = await Painted.create(c, BASE + S.dir, Object.assign({}, S));
    P.canvasEl = c; P.onFar = () => close(); P.onUser = () => { box.classList.add('ui'); uiT = 5; openT = Math.min(openT, STAY * .5); };   // 有人在看、在動：多留一會兒
    let down = null;
    c.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY, performance.now()]; });
    c.addEventListener('pointerup', e => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 8 && performance.now() - down[2] < 350) { box.classList.toggle('ui'); uiT = 5; } down = null; });
    return (ctl[key] = P);
  }
  async function open(key) {
    if (!HAS[key] || curKey === key) return;
    curKey = key; let P;
    try { P = await get(key); } catch (e) { console.warn('原畫場景載入失敗', key, e); curKey = null; return; }
    if (curKey !== key) return;
    cur = P; for (const k in ctl) ctl[k].canvasEl.classList.toggle('cur', k === key);
    P.reset(); P.fit(); P.start(); openT = 0; box.classList.add('on'); box.classList.remove('ui');
    setTimeout(() => { if (cur === P) hold = true; }, 1300);
  }
  function close() {
    if (!cur) return; const P = cur; cur = null; curKey = null; hold = false; box.classList.remove('on', 'ui');
    setTimeout(() => { if (cur !== P) P.stop(); }, 1300);
  }
  go.addEventListener('click', e => { e.stopPropagation(); close(); });
  JY.painted = { open, close, get on() { return !!cur; } };

  const STOP = JY.stop; let shownFor = -1, prev = STOP && STOP.state;
  JY.world.tick.push(dt => {
    if (cur) { openT += dt; if (openT > STAY) close(); if (uiT > 0 && (uiT -= dt) <= 0) box.classList.remove('ui'); }
    if (!STOP) return;
    if (STOP.state === 'stopped') {
      if (shownFor !== STOP.i) { shownFor = STOP.i; const sn = JY.stations && JY.stations[STOP.i]; if (sn && HAS[sn.id]) open(sn.id); }
      if (cur && STOP.left < 20) close();                    // 快開車了：一定回到 3D，看得到上車
    } else if (prev === 'stopped') { shownFor = -1; close(); } // 列車開走：收起
    prev = STOP.state;
  });
  if (Q.get('painted') && HAS[Q.get('painted')]) open(Q.get('painted'));
})();
