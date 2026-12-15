/* 9F 廚房不鏽鋼（2026-12-15 早，每日排程）
 *
 * 現實依據（商業廚房 304 不鏽鋼實際樣子）：
 * - 工作檯、水槽、層架、排油煙罩是 No.4 拉絲面：細長的研磨紋沿著板子長邊走，反光被拉成一條條，不是一面鏡子也不是一片灰。
 * - 每天收工用中性清潔劑順著紋路擦、再擦乾；擦拭方向留下一道道比較亮的擦痕帶，手常碰的前緣、把手附近留下霧霧的手印和油膜。
 * - 水槽與洗滌區常有乾掉的水痕（鈣斑），檯面中段因為砧板與鍋具來回推，有細小的橫向刮痕。
 * 做法：9F 蓋完後，把整層「淺灰金屬、沒有貼圖」的材質換成同一個不鏽鋼材質（拉絲貼圖＋粗糙度貼圖：擦痕、手印、水痕、刮痕）。
 * 效能：原本好幾種灰金屬材質合成一種，mergeStatic 能把更多檯面併成一次繪製（§5）；貼圖兩張 512×512 全層共用。
 */
(function () {
  'use strict';
  const R = window.OFFICE_REALISM; if (!R) return;
  const ST = R.steel9f = { swapped: 0, mats: 0 };
  let MAT = null, G = null, last = 0;
  const seen = new Set();
  function sweep() { G.traverse(o => { if (!o.isMesh || o.userData.doll || Array.isArray(o.material)) return; if (isSteel(o.material)) { seen.add(o.material.uuid); o.material = MAT; ST.swapped++; } }); ST.mats = seen.size; }
  function rnd(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function canvas(draw) { const c = document.createElement('canvas'); c.width = c.height = 512; draw(c.getContext('2d')); return c; }
  function build(T) {
    // 顏色：拉絲研磨紋（沿 U 方向）＋擦拭造成的大片明暗＋少量斜向細刮痕
    const r1 = rnd(915), colC = canvas(x => {
      x.fillStyle = '#cfcfce'; x.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 6; i++) { const g = x.createRadialGradient(r1() * 512, r1() * 512, 0, r1() * 512, r1() * 512, 120 + r1() * 160); g.addColorStop(0, `rgba(${r1() < .5 ? '255,255,255' : '150,155,162'},.12)`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 512, 512); }
      for (let i = 0; i < 2600; i++) { const v = 170 + (r1() * 80 | 0), len = 40 + r1() * 400; x.fillStyle = `rgba(${v},${v + 2},${v + 5},${.12 + r1() * .25})`; x.fillRect(r1() * 512 - 40, r1() * 512, len, .6 + r1() * .9); }
      x.strokeStyle = 'rgba(120,124,130,.22)'; x.lineWidth = .7; for (let i = 0; i < 40; i++) { const sx = r1() * 512, sy = 140 + r1() * 240, a = (r1() - .5) * .25, l = 20 + r1() * 70; x.beginPath(); x.moveTo(sx, sy); x.lineTo(sx + Math.cos(a) * l, sy + Math.sin(a) * l); x.stroke(); }
    });
    // 粗糙度（綠色通道）：底 0.38；順紋擦痕帶較亮滑 0.2；手印、油膜、乾水痕較霧 0.5–0.65
    const r2 = rnd(77), rouC = canvas(x => {
      x.fillStyle = 'rgb(96,96,96)'; x.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 1800; i++) { const v = 62 + (r2() * 34 | 0); x.fillStyle = `rgba(${v},${v},${v},.5)`; x.fillRect(r2() * 512 - 60, r2() * 512, 60 + r2() * 420, .7 + r2()); }
      for (let i = 0; i < 9; i++) { const y = r2() * 512, h = 14 + r2() * 40, g = x.createLinearGradient(0, y - h, 0, y + h); g.addColorStop(0, 'rgba(50,50,50,0)'); g.addColorStop(.5, 'rgba(50,50,50,.55)'); g.addColorStop(1, 'rgba(50,50,50,0)'); x.fillStyle = g; x.fillRect(0, y - h, 512, h * 2); }   // 順紋擦痕帶
      const blot = (cx, cy, rx, ry, v, a) => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, Math.max(rx, ry)); g.addColorStop(0, `rgba(${v},${v},${v},${a})`); g.addColorStop(1, `rgba(${v},${v},${v},0)`); x.save(); x.translate(cx, cy); x.scale(rx / Math.max(rx, ry), ry / Math.max(rx, ry)); x.translate(-cx, -cy); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, Math.max(rx, ry), 0, 7); x.fill(); x.restore(); };
      for (let i = 0; i < 16; i++) blot(r2() * 512, 380 + r2() * 132, 30 + r2() * 60, 12 + r2() * 26, 130, .45);   // 前緣：手常碰的油膜
      for (let i = 0; i < 26; i++) { const cx = r2() * 512, cy = 360 + r2() * 150; x.strokeStyle = 'rgba(165,165,165,.5)'; x.lineWidth = .8; for (let k = 1; k < 6; k++) { x.beginPath(); x.ellipse(cx, cy, k * 1.6, k * 2.1, r2() * 3, 0, 6.3); x.stroke(); } }   // 指紋
      for (let i = 0; i < 14; i++) { const cx = r2() * 512, cy = r2() * 512, rr = 6 + r2() * 16; x.strokeStyle = 'rgba(150,150,150,.4)'; x.lineWidth = 1.2; x.beginPath(); x.arc(cx, cy, rr, 0, 6.3); x.stroke(); blot(cx, cy, rr, rr, 120, .18); }   // 乾掉的水痕
    });
    const tex = (c, srgb) => { const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = T.SRGBColorSpace; return t; };
    MAT = new T.MeshStandardMaterial({ color: 0xf6f6f4, map: tex(colC, true), roughnessMap: tex(rouC, false), roughness: 1, metalness: 0.8, envMapIntensity: 0.95 });   // 室內廚房：環境圖是戶外天空，反射壓低、不偏藍
    MAT.name = '9F 拉絲不鏽鋼';
  }
  // 淺灰、不偏色、有金屬感、沒有貼圖：視為廚房不鏽鋼（深色爐具、黃銅、彩色把手不動）
  function isSteel(m) {
    if (!m || m === MAT || !m.isMeshStandardMaterial || m.isMeshPhysicalMaterial || m.transparent || !(m.metalness >= 0.45)) return false;
    if (m.map) return (m.color.getHex() === 0xe4e7ec || m.color.getHex() === 0xc9ccd2) && m.metalness >= 0.85;   // 舊的兩種拉絲鋼（kitchen-safety、realify）也統一
    if (m.emissive && m.emissive.getHex() !== 0 && m.emissiveIntensity > 0) return false;
    const c = m.color, mx = Math.max(c.r, c.g, c.b), mn = Math.min(c.r, c.g, c.b);
    return mn > 0.45 && mx - mn < 0.08;
  }
  R.zone({
    id: '9f-steel', floor_tag: '9F',
    floor(fl, fi, g, H) {
      if (!MAT) build(H.T);
      G = g; sweep();
    },
    // 角色的工作檯、爐台、備料檯是小人上班時才擺上去的（樓層蓋完之後），每 5 秒補掃一次新出現的不鏽鋼
    tick() { if (!G || !MAT) return; const now = performance.now(); if (now - last < 5000) return; last = now; sweep(); },
  });
})();
