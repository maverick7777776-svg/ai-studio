/* 屋頂 HD-2D（2026-11-24 重做）：大樓的屋頂直接用 HD-2D 原版場景（hd2d/roof.html?inset=1）畫，不再另外拼一個。
 *
 * 做法：原版場景開在一個透明、不吃滑鼠的 iframe，疊在大樓畫布上。每格把大樓的鏡頭換算成屋頂座標傳進去，
 *       由這裡同步呼叫它畫一格，所以兩邊同一格出圖、位置完全對齊；屋頂範圍外是透明的，看得到大樓與天空。
 *       光影、體積光、景深、倒影、後製都是原版那一套；轉鏡頭、縮放都有真視差。
 * 什麼時候畫：看整棟外觀時（屋頂一直在畫面裡）、或 RF 層在畫面上；看別層時不畫，不耗電。
 * 比例：原版屋頂 100×58 單位 → 大樓頂面 34 m 寬，1 單位 = 0.34 m；原版中心 (0, 12) 對齊大樓中心。
 * 天氣：雨量與氣溫用大樓的高雄即時天氣（weather.js）。小餘的自主行動寫在 roof.html 的 MIND。
 * 失敗時（例如不支援 WebGL2）自動關掉，屋頂退回 roof-garden.js 的像素花園。
 */
(function () {
  'use strict';
  const R = window.OFFICE_REALISM; if (!R) return;
  const S = 0.34, RZ = 12;
  let fr = null, win = null, rfIdx = -1, last = 0, fails = 0, cam = null, shown = false;
  const st = R.roofInset = { on: false, dead: false };
  function build() {
    const stage = document.getElementById('stage'); if (!stage) return;
    fr = document.createElement('iframe'); fr.src = 'hd2d/roof.html?inset=1'; fr.title = '屋頂花園'; fr.setAttribute('aria-hidden', 'true'); fr.tabIndex = -1;
    fr.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;pointer-events:none;background:transparent;visibility:hidden;color-scheme:normal';
    stage.appendChild(fr);
    fr.addEventListener('load', () => { try { win = fr.contentWindow; } catch (e) { st.dead = true; } });
  }
  function hide() { if (fr && shown) { fr.style.visibility = 'hidden'; shown = false; } st.on = false; }
  R.zone({
    id: 'roof-hd2d',
    tick(t, dt, focus) {
      if (st.dead) return hide();
      if (!fr) build(); if (!win || !win.__inset) return;
      const O = window.__office, C = R.ctx, T = window.THREE; if (!O || !C || !T) return;
      if (rfIdx < 0) rfIdx = C.FLOORS.findIndex(f => f.tag === 'RF');
      const g = C.floorGroups[rfIdx]; if (!g) return;
      const on = (O.LAYOUT.mode === 'ext' && focus == null) || g.visible;
      if (!on) return hide();
      // 大樓鏡頭（照 office3d.js updateCamera 的算法重建）
      const c = O.controls; if (!cam) cam = new T.PerspectiveCamera(30, 1, 1, 1000);
      const dist = c.dist, sp = Math.sin(c.pol);
      cam.position.set(c.target.x + dist * sp * Math.sin(c.az), c.target.y + dist * Math.cos(c.pol), c.target.z + dist * sp * Math.cos(c.az));
      cam.lookAt(c.target); cam.aspect = innerWidth / innerHeight; cam.updateMatrixWorld();
      g.updateMatrixWorld(); const Y = g.matrixWorld.elements[13] + 0.1;
      // 屋頂在螢幕上多寬（決定像素格大小）
      cam.updateProjectionMatrix(); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const v = new T.Vector3();
      for (const [x, z] of [[-17, -11], [17, -11], [-17, 11], [17, 11]]) { v.set(x, Y, z).project(cam); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
      if (x1 < -1.2 || x0 > 1.2 || y1 < -1.2 || y0 > 1.2) return hide();
      const dpr = Math.min(devicePixelRatio || 1, 2), roofPx = Math.min(x1 - x0, 2.4) / 2 * innerWidth * dpr;
      const W = window.WEATHER, wd = W && W.data;
      const now = performance.now(), rdt = last ? (now - last) / 1000 : 1 / 60; last = now;
      try {
        win.__inset.frame(rdt, {
          pos: [cam.position.x / S, (cam.position.y - Y) / S, cam.position.z / S + RZ], quat: cam.quaternion.toArray(),
          fov: 30, aspect: cam.aspect, near: Math.max(0.5, dist * 0.04) / S, far: Math.min(6000, (dist + 420) / S),
          focus: dist / S, roofPx, hour: ((O.WCLK ? O.WCLK.ms : Date.now()) / 3600e3 + 8) % 24, rain: wd ? (W.rain || 0) : null, temp: wd && W.tempC != null ? W.tempC : null,
        });
        fails = 0;
      } catch (e) { if (++fails > 5) { console.warn('屋頂 HD-2D 嵌入失敗，退回像素花園', e); st.dead = true; } return hide(); }
      if (!shown) { fr.style.visibility = 'visible'; shown = true; }
      st.on = true;
    },
  });
})();
