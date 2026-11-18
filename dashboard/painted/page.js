/* 畫作頁共用：開場由黑轉亮、畫面上不放任何按鈕；輕點才短暫叫出提示與「走進去」，幾秒自動收起。 */
(function () {
  const Q = new URLSearchParams(location.search), S = window.SCENE, $ = id => document.getElementById(id);
  const SHOT = Q.has('shot');
  document.title = S.name;
  $('veil').querySelector('p').textContent = S.name;
  let uiT = 0; const showUI = () => { document.body.classList.add('ui'); uiT = 5; };
  Painted.create($('paint'), S.dir, Object.assign({}, S, { shot: SHOT, grid: SHOT ? [320, 180] : null })).then(P => {
    window.PV = P;
    let leaving = false;
    const go = () => { if (!S.far || leaving) return; leaving = true; fetch(S.far, { method: 'HEAD' }).then(r => { if (!r.ok) throw 0; document.body.classList.add('leave'); setTimeout(() => { location.href = S.far; }, 900); }).catch(() => { leaving = false; }); };
    P.onFar = go; P.onUser = showUI;
    if (S.far) fetch(S.far, { method: 'HEAD' }).then(r => { if (!r.ok) throw 0; }).catch(() => { S.far = null; $('go').remove(); $('hint').textContent = '拖曳轉頭・滾輪或雙指往前走幾步'; });
    $('go').onclick = e => { e.stopPropagation(); go(); };
    if (SHOT) { $('veil').remove(); return; }
    let down = null;
    $('paint').addEventListener('pointerdown', e => { down = [e.clientX, e.clientY, performance.now()]; });
    $('paint').addEventListener('pointerup', e => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 8 && performance.now() - down[2] < 350) { if (document.body.classList.contains('ui')) { document.body.classList.remove('ui'); uiT = 0; } else showUI(); } down = null; });
    setInterval(() => { if (uiT > 0) { uiT -= .25; if (uiT <= 0) document.body.classList.remove('ui'); } }, 250);
    P.start(); requestAnimationFrame(() => $('veil').classList.add('off'));
  }).catch(err => { $('veil').querySelector('p').textContent = '載入失敗：' + err.message; });
})();
