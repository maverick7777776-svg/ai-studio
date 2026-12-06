/* 整棟外觀時，小人不畫即時陰影（2026-11-30 晚，每日排程・效能優化，框架第 5 節第 2 項「整棟視角室內小道具不投影」）
 *
 * 看整棟外觀時小人只有幾像素高，腳下本來就有圓形接地影（blob），陰影圖裡再畫一次每個人的頭、身體、手腳、道具，
 * 每次重算陰影要多約 210 次繪製。做法：外觀模式、沒點樓層時，小人身上的網格暫時不投影；拉近看樓層、切剖面就恢復原樣。
 * 每個網格原本投不投影記在 userData.cs0，恢復時照原值，不會把本來不投影的東西改成投影。
 * 2026-12-01 晚加：整棟外觀時看得到的 1F 大廳裡，半徑 0.6 m 以下的小道具（盆栽、杯子、標示牌之類）也一起不投影，
 * 結構、櫃台、大家具照常投影。
 */
(function () {
  'use strict';
  const R = window.OFFICE_REALISM; if (!R) return;
  let acc = 1, off = false;
  R.dollShadow = { off: false };
  const each = (C, fn) => C.dolls.forEach(d => d.body && d.body.traverse(o => { if (o.isMesh) fn(o); }));
  const V = window.THREE && new window.THREE.Vector3();
  let small = null;   // 1F 小道具：第一次進外觀時找一次（合併後的網格不會再變）
  function smallProps(C) {
    if (small) return small; small = [];
    const g = C.floorGroups && C.floorGroups.find(x => x.visible); if (!g || !V) return small;
    const bodies = new Set(C.dolls.map(d => d.body));
    const inDoll = o => { for (let q = o; q; q = q.parent) if (bodies.has(q)) return true; return false; };
    g.traverse(o => { if (!o.isMesh || !o.castShadow || inDoll(o)) return; if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
      const s = o.getWorldScale(V), rad = o.geometry.boundingSphere.radius * Math.max(s.x, s.y, s.z); if (rad < 0.6) small.push(o); });
    R.dollShadow.props = small.length; return small;
  }
  R.zone({
    id: 'ext-doll-shadow',
    tick(t, dt, focus) {
      const C = R.ctx; if (!C || !C.dolls) return;
      acc += dt; if (acc < 0.3) return; acc = 0;
      const O = window.__office, want = !!(O && O.LAYOUT && O.LAYOUT.mode === 'ext' && focus == null);
      const offF = o => { if (o.userData.cs0 == null) o.userData.cs0 = o.castShadow; o.castShadow = false; }, onF = o => { if (o.userData.cs0 != null) { o.castShadow = o.userData.cs0; o.userData.cs0 = null; } };
      if (want) { each(C, offF); smallProps(C).forEach(offF); }   // 每次都掃：新拿出來的道具也一起關
      else if (off) { each(C, onF); (small || []).forEach(onF); }
      off = want; R.dollShadow.off = want;
    },
  });
})();
