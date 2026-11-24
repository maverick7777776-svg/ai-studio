/* 每日寫實升級：區塊模組的掛勾（排程每天挑一區升級，程式都放在 dashboard/realism/，主程式只呼叫這三個入口）
 *   OFFICE_REALISM.room(r, g, fl, fi, H)   每個房間蓋完擺設後
 *   OFFICE_REALISM.floor(fl, fi, g, H)     每層房間都蓋完後
 *   OFFICE_REALISM.tick(t, dt, focus)      每格
 * 區塊模組用 OFFICE_REALISM.zone({ id, floor: 'B1', room(), floor(), tick() }) 註冊；壞掉只關掉那一區，不影響整棟。
 */
(function () {
  'use strict';
  const zones = [];
  const safe = (z, k, fn) => { try { fn(); } catch (e) { console.warn('寫實升級「' + z.id + '」' + k + ' 失敗，先跳過', e); z.off = 1; } };
  window.OFFICE_REALISM = {
    zones,
    zone(z) { zones.push(z); },
    room(r, g, fl, fi, H) { zones.forEach(z => { if (!z.off && z.room && (!z.floor_tag || z.floor_tag === fl.tag)) safe(z, 'room', () => z.room(r, g, fl, fi, H)); }); },
    floor(fl, fi, g, H) { zones.forEach(z => { if (!z.off && z.floor && (!z.floor_tag || z.floor_tag === fl.tag)) safe(z, 'floor', () => z.floor(fl, fi, g, H)); }); },
    pick(r, fi) { zones.forEach(z => { if (!z.off && z.pick) safe(z, 'pick', () => z.pick(r, fi)); }); },
    tick(t, dt, focus) { zones.forEach(z => { if (!z.off && z.tick) safe(z, 'tick', () => z.tick(t, dt, focus)); }); },
  };
})();
