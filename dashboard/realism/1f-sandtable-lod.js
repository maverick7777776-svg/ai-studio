/* 1F 夜航沙盤遠景省略（2026-11-30 每日排程・效能優化，框架第 5 節第 3 項「整棟視角窗後的室內不畫真家具」）
 *
 * 看整棟外觀時，沙盤在 1F 大廳正中央、隔著落地玻璃，螢幕上只有幾個像素，卻要畫約 790 次（佔整棟視角一半）。
 * 做法：外觀模式、沒有點樓層時，每 0.3 秒量一次沙盤在螢幕上的大小；半徑小於 36 像素就先不畫，拉近或點 1F 立刻畫回來。
 * 沙盤的火車、站燈等動畫照常跑（只是不畫），畫回來時狀態是連續的。壞掉時（找不到沙盤）什麼都不做。
 */
(function () {
  'use strict';
  const R = window.OFFICE_REALISM; if (!R) return;
  const T = window.THREE;
  let st = null, acc = 1, sphere = null;
  const v = new T.Vector3(), c = new T.Vector3();
  R.sandLod = { hidden: false, px: 0 };
  R.zone({
    id: '1f-sandtable-lod',
    tick(t, dt, focus) {
      const C = R.ctx; if (!C || !C.camera) return;
      if (!st) { C.floorGroups.forEach(g => g.traverse(o => { if (!st && o.name === 'sandtable') st = o; })); if (!st) return; }
      acc += dt; if (acc < 0.3) return; acc = 0;
      const O = window.__office, ext = O && O.LAYOUT && O.LAYOUT.mode === 'ext' && focus == null;
      let hide = false;
      if (ext) {
        if (!sphere) { st.visible = true; const b = new T.Box3().setFromObject(st); sphere = b.getBoundingSphere(new T.Sphere()); sphere.center.applyMatrix4(new T.Matrix4().copy(st.matrixWorld).invert()); }
        const cam = C.camera; st.updateMatrixWorld(); c.copy(sphere.center).applyMatrix4(st.matrixWorld);
        v.set(1, 0, 0).applyQuaternion(cam.quaternion).multiplyScalar(sphere.radius).add(c);
        const a = c.clone().project(cam), b = v.project(cam);
        R.sandLod.px = Math.hypot((b.x - a.x) * innerWidth / 2, (b.y - a.y) * innerHeight / 2);
        hide = R.sandLod.px < 36;
      }
      if (hide !== R.sandLod.hidden) { R.sandLod.hidden = hide; st.visible = !hide; }
    },
  });
})();
