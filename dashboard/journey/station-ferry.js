/* 夜航・外景旅程（第一站：燈籠渡口，以及路線起點的晨庫）
 * 出處：夜航方案「燈籠渡口：水路夜市、皮影戲棚、紙燈漂在河上」。
 * 主角是立在河裡的一面皮影戲幕。岸邊有一盞大燈，列車從燈和幕中間開過去，
 * 車的影子就被放大打在幕上，跟幕上的龍、騎馬的小將、提燈的孩子演同一齣戲。
 * 做法：每一格另外從側面只拍列車（輪子、連桿、煙都在動），當成影子貼到幕上；戲偶是另一層，照樣每格在動。
 * 觀眾坐船在河上看，所以最好的位置在河這一側。
 */
(function () {
'use strict';
const JY = window.JY; if (!JY || JY.failed) return;
const T = JY.T, G = JY.G, TIER = JY.TIER, SEG = JY.SEG, L = JY.L, Zt = JY.Zt, mix = JY.mix, clamp = JY.clamp, sstep = JY.sstep, mod = JY.mod, U = JY.SKYU, st = JY.state, world = JY.world, kit = world.kit, train = JY.train;
const I = 0, grp = world.biomes[I], R = JY.rng(1907), C = kit.C, TL = kit.TL, QN = TIER === 2 ? 1 : TIER === 1 ? .6 : .3;
const F = world.ferry = { M: 2.5, zs: 24, half: 150, y0: -1.0, H: 42, u: 800, lampZ: -16, lampY: .3 };
const Z0 = Zt(F.u), ZS = Z0 + F.zs, H = (u, zl) => world.H(u, zl), ang = u => -Math.atan(JY.dZt(u));
const hdr = (r, g, b) => new T.Color().setRGB(r, g, b);

grp.add(kit.buildTerrain(I)); kit.buildTrack(I);
const water = JY.makeWater(2400, 1500, { deep: JY.PAL[I].deep, ripple: JY.PAL[I].ripple }); water.position.set(800, world.WATER[I], Z0 + 150); grp.add(water); grp.userData.water = water;

/* ================= 戲偶：用畫的，一片一片可以動 ================= */
const INK = '#1a1210', RED = '#c2331f', RED2 = '#8a1c14', GRN = '#1f7a55', TEAL = '#1c6a78', GOLD = '#e2a23a', CREAM = '#f3d9a0';
function sh(g, d, fill, stroke, lw) { g.beginPath(); for (let i = 0; i < d.length;) { const c = d[i++]; if (c === 'M') g.moveTo(d[i++], d[i++]); else if (c === 'L') g.lineTo(d[i++], d[i++]); else if (c === 'C') g.bezierCurveTo(d[i++], d[i++], d[i++], d[i++], d[i++], d[i++]); else if (c === 'Q') g.quadraticCurveTo(d[i++], d[i++], d[i++], d[i++]); else if (c === 'Z') g.closePath(); }
  if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || .22; g.stroke(); } }
const circ = (g, x, y, r, fill, stroke, lw) => { g.beginPath(); g.arc(x, y, r, 0, 6.2832); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || .22; g.stroke(); } };
const hole = (g, fn) => { g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = g.strokeStyle = '#000'; fn(); g.restore(); };
const ps = new T.Scene(), pcam = new T.OrthographicCamera(-F.half, F.half, F.y0 + F.H, F.y0, 0, 10); pcam.position.z = 5;
let order = 0;
/* 一片戲偶：w、h 是公尺，(ax, ay) 是關節（轉動的中心）離左下角多遠 */
function piece(w, h, ax, ay, pxm, draw) {
  const t = G.ctex(Math.round(w * pxm), Math.round(h * pxm), (g, W, Hh) => { g.translate(ax * pxm, Hh - ay * pxm); g.scale(pxm, -pxm); g.lineJoin = g.lineCap = 'round'; draw(g); });
  const geo = new T.PlaneGeometry(w, h); geo.translate(w / 2 - ax, h / 2 - ay, 0);
  return put(geo, new T.MeshBasicMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false }));
}
function put(geo, mat) { const m = new T.Mesh(geo, mat); m.renderOrder = order++; m.frustumCulled = false; ps.add(m); return m; }
const again = m => put(m.geometry, m.material);
const PX = TIER === 0 ? 14 : 26;

/* 佈景：底下的水波、天上的雲、左邊的樓閣、右邊的拱橋，畫在一整張上 */
piece(F.half * 2, F.H, F.half, -F.y0, TIER === 0 ? 5 : 13.65, g => {
  for (let row = 0; row < 3; row++) for (let x = -152 + row * 2.4; x < 152; x += 4.8) { g.beginPath(); g.arc(x, -1.2 + row * 1.25, 2.5, 0, Math.PI); g.closePath(); g.fillStyle = row === 1 ? '#27808c' : TEAL; g.fill(); g.strokeStyle = INK; g.lineWidth = .2; g.stroke(); hole(g, () => { g.beginPath(); g.arc(x, -1.2 + row * 1.25, 1.3, .5, 2.6); g.lineWidth = .25; g.stroke(); }); }
  [[-112, 33, 1], [-64, 37, .8], [-14, 33.5, 1.1], [40, 37.5, .85], [90, 33.5, 1], [131, 37.5, .7]].forEach((c, k) => { const s = c[2] * 2.2, col = k % 2 ? GOLD : '#2a8c98';
    [[0, 0, 1.5], [1.9, .4, 1.2], [-1.9, .2, 1.1], [3.5, -.2, .8], [-3.4, -.3, .75]].forEach(b => circ(g, c[0] + b[0] * s, c[1] + b[1] * s, b[2] * s, col, INK, .2));
    [[0, 0, 1.5], [1.9, .4, 1.2], [-1.9, .2, 1.1]].forEach(b => circ(g, c[0] + b[0] * s, c[1] + b[1] * s, b[2] * s - .12, col));
    hole(g, () => { [[0, 0, .8], [1.9, .4, .6], [-1.9, .2, .55]].forEach(b => { g.beginPath(); g.arc(c[0] + b[0] * s, c[1] + b[1] * s, b[2] * s, 1, 5.4); g.lineWidth = .22; g.stroke(); }); });
    sh(g, ['M', c[0] + 4 * s, c[1] - .4 * s, 'C', c[0] + 6.5 * s, c[1] - 1 * s, c[0] + 7.5 * s, c[1] + .6 * s, c[0] + 6.2 * s, c[1] + .9 * s], null, col, .5); });
  /* 樓閣：兩層，紅柱綠瓦，飛簷往上翹 */
  const px = -127; sh(g, ['M', px - 13, -1, 'L', px + 13, -1, 'L', px + 11.5, 1.6, 'L', px - 11.5, 1.6, 'Z'], '#6b4a2a', INK, .22);
  [-9, -3, 3, 9].forEach(x => sh(g, ['M', px + x - .7, 1.6, 'L', px + x + .7, 1.6, 'L', px + x + .7, 11, 'L', px + x - .7, 11, 'Z'], RED, INK, .2));
  hole(g, () => { [-6, 0, 6].forEach(x => { for (let y = 3; y < 10; y += 1.6) { g.beginPath(); g.arc(px + x, y, .42, 0, 6.3); g.fill(); } }); });
  const roof = (y, w, hgt, col) => sh(g, ['M', px - w - 3, y + 1.6, 'Q', px - w, y - .2, px - w * .55, y, 'L', px + w * .55, y, 'Q', px + w, y - .2, px + w + 3, y + 1.6, 'Q', px + w * .6, y + 1.2, px + w * .35, y + hgt, 'L', px - w * .35, y + hgt, 'Q', px - w * .6, y + 1.2, px - w - 3, y + 1.6, 'Z'], col, INK, .22);
  roof(11, 12, 4.2, GRN); hole(g, () => { for (let x = -9; x <= 9; x += 1.5) { g.beginPath(); g.moveTo(px + x, 11.6); g.lineTo(px + x * .55, 14.4); g.lineWidth = .16; g.stroke(); } });
  [-5, 5].forEach(x => sh(g, ['M', px + x - .6, 15.2, 'L', px + x + .6, 15.2, 'L', px + x + .6, 21, 'L', px + x - .6, 21, 'Z'], RED, INK, .2));
  sh(g, ['M', px - 4.4, 15.6, 'L', px + 4.4, 15.6, 'L', px + 4.4, 20.4, 'L', px - 4.4, 20.4, 'Z'], '#b8862e', INK, .2); hole(g, () => { circ(g, px, 18, 1.5, '#000'); for (let x = -3.2; x <= 3.2; x += 6.4) circ(g, px + x, 18, .6, '#000'); });
  roof(21, 8, 3.6, GRN); sh(g, ['M', px - .5, 24.6, 'L', px + .5, 24.6, 'L', px, 29, 'Z'], GOLD, INK, .18); circ(g, px, 25.6, .8, GOLD, INK, .18);
  /* 拱橋 */
  const bx = 119; sh(g, ['M', bx - 24, -1, 'Q', bx, 16, bx + 24, -1, 'L', bx + 19, -1, 'Q', bx, 10.5, bx - 19, -1, 'Z'], RED2, INK, .22);
  for (let k = -5; k <= 5; k++) { const x = bx + k * 3.6, y = 7.5 - (k * k) * .34; sh(g, ['M', x - .3, y, 'L', x + .3, y, 'L', x + .3, y + 2.4, 'L', x - .3, y + 2.4, 'Z'], RED, INK, .14); circ(g, x, y + 2.7, .42, GOLD, INK, .12); }
  sh(g, ['M', bx - 19, 5.2, 'Q', bx, 13.2, bx + 19, 5.2], null, RED, .4);
});

/* 珠 */
const pearl = piece(6, 6, 3, 3, PX, g => { for (let k = 0; k < 7; k++) { g.save(); g.rotate(k * 6.2832 / 7); sh(g, ['M', 1.1, -.5, 'Q', 2.3, -.4, 2.7, .9, 'Q', 1.9, .5, 1.2, .6, 'Z'], k % 2 ? RED : GOLD, INK, .12); g.restore(); } circ(g, 0, 0, 1.3, GOLD, INK, .18); hole(g, () => { g.beginPath(); g.arc(0, 0, .7, .4, 4.6); g.lineWidth = .2; g.stroke(); }); });
/* 龍：尾、身（紅綠相間）、爪、頭 */
const NSEG = 17, drg = { seg: [], legs: [] };
const mkSeg = col => piece(5, 5.6, 2.5, 2.3, PX, g => { sh(g, ['M', -.9, 1.5, 'L', 0, 3.1, 'L', .9, 1.5, 'Z'], GOLD, INK, .14); circ(g, 0, 0, 1.9, col, INK, .2); sh(g, ['M', -1.7, -.7, 'Q', 0, -2.4, 1.7, -.7, 'Q', 0, -1.5, -1.7, -.7, 'Z'], GOLD, INK, .12);
  hole(g, () => { [[-.7, .5], [.6, .6], [0, -.3]].forEach(p => { g.beginPath(); g.arc(p[0], p[1], .55, 3.5, 5.9); g.lineWidth = .17; g.stroke(); }); }); });
drg.tail = piece(10, 6, 9.4, 3, PX, g => { sh(g, ['M', 0, 1.7, 'C', -3, 1.6, -5.4, .9, -7.4, 0, 'C', -5.4, -.7, -3, -1.5, 0, -1.7, 'Z'], GRN, INK, .2);
  [[-7.2, 0, 0, RED], [-7, .3, .5, GOLD], [-7, -.3, -.5, GOLD]].forEach(f => { g.save(); g.translate(f[0], f[1]); g.rotate(f[2]); sh(g, ['M', 0, .5, 'Q', -1.6, .8, -2.2, -.2, 'Q', -1.2, 0, -.9, -.7, 'Q', -.4, -.2, 0, -.5, 'Z'], f[3], INK, .12); g.restore(); }); });
const segR = mkSeg(RED), segG = mkSeg(GRN);
for (let k = NSEG - 1; k >= 0; k--) drg.seg[k] = k === NSEG - 1 ? (ps.remove(segR), put(segR.geometry, segR.material)) : k === NSEG - 2 ? (ps.remove(segG), put(segG.geometry, segG.material)) : put((k % 2 ? segG : segR).geometry, (k % 2 ? segG : segR).material);
const claw = piece(4, 5, 2, 4.4, PX, g => { sh(g, ['M', -.5, 0, 'L', .5, 0, 'L', .9, -2.2, 'L', .2, -2.4, 'Z'], GRN, INK, .15); [[-.5, -3.8], [.3, -4.1], [1.1, -3.7]].forEach(p => sh(g, ['M', .3, -2.3, 'Q', p[0] * .6, -3.1, p[0], p[1]], null, GOLD, .26)); });
drg.legs = [claw, again(claw)];
drg.head = piece(17, 12, 3.2, 5.6, PX, g => {
  [[-1.4, 1.6, .5], [-1.9, .2, .1], [-1.6, -1.3, -.4]].forEach(m => { g.save(); g.translate(m[0], m[1]); g.rotate(m[2]); sh(g, ['M', .6, .9, 'Q', -1.4, 1.6, -2.6, .3, 'Q', -1.3, .3, -.9, -.6, 'Q', -.2, 0, .6, -.5, 'Z'], GRN, INK, .14); g.restore(); });
  sh(g, ['M', 2.4, 2.9, 'C', 1.2, 4.4, -.4, 5.2, -2.2, 5, 'C', -.6, 4.6, .4, 3.8, 1.2, 2.6, 'Z'], GOLD, INK, .15); sh(g, ['M', 3.6, 3, 'C', 3.2, 4.6, 2, 5.6, .4, 5.9, 'C', 1.6, 5, 2.2, 4, 2.5, 2.8, 'Z'], GOLD, INK, .15);
  sh(g, ['M', -1.5, -1.2, 'C', -1, 2.6, 3, 3.8, 6, 2.6, 'C', 8, 2.2, 10.2, 1.7, 11.3, .7, 'L', 11.1, -.2, 'C', 9.4, -.2, 7.6, -.4, 6.2, -1.0, 'C', 7.6, -1.4, 9.6, -2.0, 10.6, -2.7, 'L', 10.2, -3.4, 'C', 8, -3.7, 5, -3.8, 3, -3.0, 'C', 1, -3.6, -1, -3, -1.5, -1.2, 'Z'], RED, INK, .22);
  for (let k = 0; k < 5; k++) { const x = 7 + k * .85; sh(g, ['M', x, -.72 + k * .11, 'L', x + .32, -1.45 + k * .1, 'L', x + .62, -.62 + k * .11, 'Z'], CREAM, INK, .08); }
  sh(g, ['M', 3.8, 2.6, 'Q', 5.4, 3.5, 6.9, 2.3], null, GOLD, .4);
  hole(g, () => { circ(g, 5.3, 1.3, .85, '#000'); circ(g, 10.3, .55, .22, '#000'); g.beginPath(); g.arc(2.2, .2, 1.3, 3.6, 5.6); g.lineWidth = .2; g.stroke(); g.beginPath(); g.arc(.6, -.9, 1.2, 3.6, 5.6); g.stroke(); });
  circ(g, 5.5, 1.3, .36, INK);
  sh(g, ['M', 10.9, .3, 'C', 12.6, 1.6, 13.2, 3.4, 12.2, 4.6], null, GOLD, .2); sh(g, ['M', 10.7, -.1, 'C', 12.4, -.6, 13.4, -2, 13, -3.4], null, GOLD, .2);
  [[4.6, -3.5, 0], [3, -3.3, .3]].forEach(b => { g.save(); g.translate(b[0], b[1]); g.rotate(b[2]); sh(g, ['M', -.5, .1, 'Q', -.2, -1.5, .8, -2.3, 'Q', .6, -1, .7, .1, 'Z'], GRN, INK, .12); g.restore(); });
});
/* 騎馬的小將：馬腿四片各自擺，背後一面旗 */
const horse = { legs: [] };
const mkLeg = () => piece(2.2, 5.4, 1.1, 5.0, PX, g => { sh(g, ['M', -.55, 0, 'L', .55, 0, 'L', .5, -2.2, 'L', .95, -4.2, 'L', .15, -4.3, 'L', -.3, -2.3, 'Z'], GOLD, INK, .16); sh(g, ['M', .05, -4.2, 'L', 1.05, -4.1, 'L', 1.25, -4.85, 'L', -.05, -4.85, 'Z'], INK); });
const leg0 = mkLeg(); horse.legs = [leg0, again(leg0), again(leg0), again(leg0)];
horse.flag = piece(8, 6, 7.4, 3, PX, g => { sh(g, ['M', 0, 2.2, 'L', -6.6, 1.2, 'L', -4.4, 0, 'L', -6.8, -1.3, 'L', 0, -2.2, 'Z'], RED, INK, .16); sh(g, ['M', -.4, 1.5, 'L', -4.6, .8, 'L', -3, 0, 'L', -4.7, -.9, 'L', -.4, -1.5], null, GOLD, .16); hole(g, () => circ(g, -1.7, 0, .6, '#000')); });
horse.body = piece(16, 15, 7.6, 4.4, PX, g => {
  sh(g, ['M', -3.2, .9, 'C', -5, 1.6, -6.2, .4, -7, -1.4, 'C', -5.8, -.7, -4.8, -.5, -3.2, -.2, 'Z'], GRN, INK, .16); sh(g, ['M', -3.2, .4, 'C', -5.2, .5, -6, -1, -6.2, -2.6], null, INK, .14);
  sh(g, ['M', .9, 3.3, 'L', 2.3, 10.2], null, '#6b4a2a', .22);
  g.beginPath(); g.ellipse(0, 0, 3.5, 1.95, 0, 0, 6.2832); g.fillStyle = GOLD; g.fill(); g.strokeStyle = INK; g.lineWidth = .2; g.stroke();
  sh(g, ['M', 2, 1.2, 'C', 3, 2.6, 3.7, 3.6, 4.2, 4.5, 'L', 5.6, 3.4, 'C', 4.8, 2.3, 4, .9, 3.2, -.4, 'Z'], GOLD, INK, .2);
  sh(g, ['M', 3.9, 4.5, 'C', 4.4, 5.3, 5.4, 5.2, 6.2, 4.4, 'L', 7.5, 3.1, 'C', 7.6, 2.5, 7.1, 2.2, 6.5, 2.5, 'L', 5.3, 3.2, 'Z'], GOLD, INK, .2); sh(g, ['M', 4.3, 5.1, 'L', 4.5, 6.2, 'L', 5.1, 5.2, 'Z'], GOLD, INK, .14);
  hole(g, () => { circ(g, 5.6, 4.2, .26, '#000'); circ(g, 7.1, 2.8, .12, '#000'); });
  [[2.3, 1.9], [2.9, 2.9], [3.5, 3.9]].forEach(p => sh(g, ['M', p[0] + .5, p[1] + .5, 'Q', p[0] - 1.3, p[1] + .9, p[0] - 1.5, p[1] - .7, 'Q', p[0] - .5, p[1] - .1, p[0] + .2, p[1] - .4, 'Z'], GRN, INK, .13));
  sh(g, ['M', -1.9, 1.7, 'L', 1.7, 1.7, 'L', 2.1, -.9, 'L', -2.3, -.9, 'Z'], RED, INK, .16); sh(g, ['M', -1.5, 1.2, 'L', 1.3, 1.2, 'L', 1.6, -.4, 'L', -1.8, -.4, 'Z'], null, GOLD, .14); hole(g, () => { [-1, 0, 1].forEach(x => circ(g, x - .1, .4, .24, '#000')); });
  sh(g, ['M', -1.2, 1.7, 'C', -1.4, 3.4, -.9, 4.8, 0, 5, 'C', .9, 4.8, 1.3, 3.4, 1.1, 1.7, 'Z'], RED, INK, .18); sh(g, ['M', -.9, 2.6, 'L', .9, 2.6], null, GOLD, .2);
  sh(g, ['M', .6, 4.1, 'L', 1.5, 3.6], null, INK, .34);
  circ(g, 0, 6.1, 1.2, CREAM, INK, .18); circ(g, .5, 6.2, .14, INK); sh(g, ['M', .25, 5.6, 'Q', .6, 5.4, .9, 5.7], null, INK, .1);
  sh(g, ['M', -1.3, 6.5, 'C', -1.2, 7.8, 1.2, 7.8, 1.3, 6.5, 'Z'], GRN, INK, .16); circ(g, 0, 7.7, .32, GOLD, INK, .1);
  sh(g, ['M', -.2, 7.9, 'C', -1.6, 10.4, -3.6, 11, -5.4, 10.2], null, RED, .2); sh(g, ['M', .2, 7.9, 'C', -.6, 10.6, -2.4, 12, -4.4, 12], null, GOLD, .2);
});
/* 鶴 */
const mkWing = () => piece(5, 5.4, 2.5, .5, PX, g => { sh(g, ['M', -.9, 0, 'C', -1.9, 2, -1.6, 3.9, -.3, 4.7, 'C', .4, 3.6, 1.6, 2.9, 2.2, 2.1, 'C', 1.5, 1.4, 1.2, .6, .9, 0, 'Z'], '#f3e6c8', INK, .14); sh(g, ['M', -.3, 4.7, 'C', -1.3, 4, -1.7, 3, -1.6, 2.2, 'L', -.9, 2.8, 'Z'], INK); });
const w0 = mkWing(), crb = piece(9, 4, 4.5, 2, PX, g => { sh(g, ['M', -1.6, 0, 'L', -4.2, -.5], null, INK, .1); sh(g, ['M', -1.6, -.2, 'L', -4, -1], null, INK, .1);
  sh(g, ['M', -2.3, .3, 'C', -1, 1.1, 1, 1, 1.9, .3, 'C', 2.8, .4, 3.4, .9, 3.6, 1.3, 'L', 3.9, 1, 'C', 3.5, .2, 2.6, -.3, 1.8, -.4, 'C', .6, -.9, -1.2, -.8, -2.3, .3, 'Z'], '#f3e6c8', INK, .14); sh(g, ['M', -2.3, .3, 'L', -3.2, .7, 'L', -2.9, -.1, 'Z'], INK);
  circ(g, 3.75, 1.3, .3, '#f3e6c8', INK, .1); circ(g, 3.72, 1.55, .15, RED); sh(g, ['M', 4, 1.3, 'L', 4.4, 1.22, 'L', 4, 1.15, 'Z'], GOLD, INK, .06); });
const cranes = [0, 1, 2, 3].map(k => ({ b: k ? again(crb) : crb, w: k ? again(w0) : w0, x0: k * 74 + R() * 20, y0: 30 + R() * 5, ph: R() * 6 }));
/* 提燈的孩子 */
const mkKid = col => piece(6, 9, 2.2, .2, PX, g => { sh(g, ['M', -1.5, 0, 'C', -1.5, 2.4, -.9, 3.3, 0, 3.4, 'C', .9, 3.3, 1.5, 2.4, 1.5, 0, 'Z'], col, INK, .16); sh(g, ['M', -1.2, .7, 'L', 1.2, .7], null, GOLD, .18);
  sh(g, ['M', .6, 2.8, 'L', 2.6, 6.2], null, '#6b4a2a', .16); sh(g, ['M', .5, 2.9, 'L', 1.5, 3.9], null, INK, .3);
  circ(g, -1.05, 5.2, .5, INK); circ(g, 1.05, 5.2, .5, INK); circ(g, 0, 4.4, 1.2, CREAM, INK, .16); circ(g, -.4, 4.5, .12, INK); circ(g, .45, 4.5, .12, INK); sh(g, ['M', -.3, 4, 'Q', .05, 3.7, .4, 4], null, INK, .1);
  sh(g, ['M', 2.6, 6.2, 'L', 2.9, 5.6], null, INK, .08); g.beginPath(); g.ellipse(2.9, 4.7, .8, .95, 0, 0, 6.2832); g.fillStyle = RED; g.fill(); g.strokeStyle = INK; g.lineWidth = .14; g.stroke(); sh(g, ['M', 2.2, 5.1, 'L', 3.6, 5.1], null, GOLD, .12); sh(g, ['M', 2.2, 4.3, 'L', 3.6, 4.3], null, GOLD, .12); sh(g, ['M', 2.9, 3.75, 'L', 2.9, 3], null, GOLD, .12); });
const kids = [[62, TEAL], [71, RED], [80, GRN]].map((k, i) => ({ m: mkKid(k[1]), x: k[0], ph: i * 1.7 }));

/* ================= 兩張即時貼圖：戲偶那一層、列車的影子 ================= */
const PW = TIER === 2 ? 4096 : TIER === 1 ? 2048 : 1024, rtPup = new T.WebGLRenderTarget(PW, Math.round(PW * F.H / (F.half * 2)), { minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false, samples: TIER === 2 ? 4 : 0 });
const SX0 = -TL - 8, SX1 = 12, SY0 = -.7, SY1 = 14, SW = TIER === 2 ? 4096 : TIER === 1 ? 2048 : 1024;
const rtSil = new T.WebGLRenderTarget(SW, SW / 16, { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: true });
const scam = new T.OrthographicCamera(SX0, SX1, SY1, SY0, .1, 90); scam.layers.set(1);
train.group.traverse(o => { if (o.isMesh && o.material && o.material.blending !== T.AdditiveBlending) o.layers.enable(1); }); train.smoke.layers.enable(1);
const _cc = new T.Color();
function renderLayers(hot) {
  const r = JY.renderer, sa = r.shadowMap.autoUpdate, ca = r.getClearAlpha(); r.getClearColor(_cc); r.shadowMap.autoUpdate = false; r.setClearColor(0x000000, 0);
  r.setRenderTarget(rtPup); r.clear(); r.render(ps, pcam);
  if (hot) { scam.position.set(0, 0, Zt(st.S) + 45); scam.updateMatrixWorld(); r.setRenderTarget(rtSil); r.clear(); r.render(JY.scene, scam); }
  r.setRenderTarget(null); r.setClearColor(_cc, ca); r.shadowMap.autoUpdate = sa;
}

/* ================= 皮影幕 ================= */
const scrU = { tSil: { value: rtSil.texture }, tPup: { value: rtPup.texture }, uLamp: { value: new T.Vector2(0, F.lampY) }, uSil: { value: new T.Vector4(SX0, SX1, SY0, SY1) }, uM: { value: F.M }, uOn: { value: 0 }, uTime: U.uTime, uFogCol: U.uFogCol, uFogDen: U.uFogDen, uPx: { value: new T.Vector2(1 / SW, 16 / SW) } };
const scrMat = new T.ShaderMaterial({ side: T.DoubleSide, fog: false, uniforms: scrU,
  vertexShader: `uniform float uTime; varying vec2 vUv; varying vec3 vW; void main(){ vUv=uv; vec3 p=position; float bay=abs(sin(3.14159*p.x/12.)); p.z+=sin(p.x*.21+uTime*1.1)*sin(uv.y*3.14159)*bay*.38+sin(p.x*.07-uTime*.6)*sin(uv.y*3.14159)*.22; vec4 w=modelMatrix*vec4(p,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `precision highp float; uniform sampler2D tSil,tPup; uniform vec2 uLamp,uPx; uniform vec4 uSil; uniform float uM,uOn,uTime,uFogDen; uniform vec3 uFogCol; varying vec2 vUv; varying vec3 vW;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){
  vec2 s=vec2((vUv.x-.5)*${(F.half * 2).toFixed(1)},vUv.y*${F.H.toFixed(1)}+${F.y0.toFixed(1)});
  /* 燈在幕的正中下方：中間最亮，往兩邊和上面慢慢暗下去；燈芯會輕輕晃 */
  vec2 d=vec2(s.x*.5,(s.y-uLamp.y)*1.05)/62.; float fl=.94+.06*vn(vec2(uTime*3.1,2.))+.03*vn(vec2(uTime*9.,7.));
  float light=(1.12/(1.+dot(d,d)*2.1)+.2)*fl;
  vec3 paper=mix(vec3(1.,.5,.17),vec3(1.,.74,.4),clamp(light*.72,0.,1.))*light*1.22;
  float pid=floor(s.x/12.+.5); paper*=.93+.12*h(vec2(pid,3.)); paper*=1.-.3*smoothstep(.22,0.,abs(s.x/12.-pid+.5-step(.5,fract(s.x/12.+.5)))*12.);
  paper*=.9+.1*vn(s*vec2(2.2,.7))+.06*vn(s*vec2(.5,5.));
  paper*=1.-.5*smoothstep(1.2,0.,vUv.y*${F.H.toFixed(1)})-.35*smoothstep(1.,0.,(1.-vUv.y)*${F.H.toFixed(1)});
  /* 戲偶：染過色的皮，光是透過去的 */
  vec4 pp=texture2D(tPup,vUv); vec3 gel=pp.rgb/max(pp.a,.001); vec3 col=mix(paper,paper*(pow(gel,vec3(.82))*1.22+.012),pp.a);
  /* 列車的影子：燈在近處，所以影子比車大；車窗是亮的，影子上也透出光 */
  vec2 tp=uLamp+(vW.xy-uLamp)/uM; vec2 q=(tp-uSil.xz)/(uSil.yw-uSil.xz);
  if(uOn>.5 && q.x>0. && q.x<1. && q.y>0. && q.y<1.){ float a=0.,wn=0.;
    for(int i=0;i<5;i++){ vec2 o=i==0?vec2(0.):i==1?vec2(1.6,0.):i==2?vec2(-1.6,0.):i==3?vec2(0.,1.6):vec2(0.,-1.6); vec4 t=texture2D(tSil,q+o*uPx); a+=t.a; wn+=smoothstep(1.,1.9,dot(t.rgb,vec3(.299,.587,.114)))*t.a; }
    a*=.2; wn*=.2; float k=a*(1.-.9*wn); col=mix(col,vec3(.02,.028,.05)*light,k*.95); col+=paper*wn*.3; }
  float dist=length(cameraPosition-vW); col=mix(col,uFogCol,1.-exp(-dist*dist*uFogDen*uFogDen));
  gl_FragColor=vec4(col,1.); }` });
{ const m = new T.Mesh(new T.PlaneGeometry(F.half * 2, F.H, 150, 6), scrMat); m.position.set(F.u, F.y0 + F.H / 2, ZS); m.frustumCulled = false; grp.add(m); }
/* 幕架：竹篙、上下橫樑、往岸上斜撐，幕頂一排小屋簷 */
{ const B = [], dk = C(0x241812), top = F.y0 + F.H;
  for (let x = -F.half; x <= F.half + .1; x += 12) { kit.beam(B, F.u + x, -7, ZS - .45, F.u + x, top + 1.6, ZS - .45, .42, .42, dk); kit.beam(B, F.u + x, top - 9, ZS - .6, F.u + x, H(F.u + x, 17) + .2, Z0 + 17, .3, .3, dk); }
  kit.beam(B, F.u - F.half - 1, top + .1, ZS - .45, F.u + F.half + 1, top + .1, ZS - .45, .5, .5, dk); kit.beam(B, F.u - F.half - 1, F.y0 - .1, ZS - .45, F.u + F.half + 1, F.y0 - .1, ZS - .45, .4, .4, dk); kit.beam(B, F.u - F.half - 1, top - 9, ZS - .6, F.u + F.half + 1, top - 9, ZS - .6, .26, .26, dk);
  grp.add(kit.beams(B, kit.mProp));
  const rf = kit.roofGeo(3.6, 1.5, F.half * 2 + 5, 0x0f2c33); rf.rotateY(Math.PI / 2); const rm = new T.Mesh(G.merge([rf, G.box(F.half * 2 + 5, .18, .18, 0xcfa24a, 0, 1.56, 0)]), kit.mProp); rm.position.set(F.u, top + .5, ZS); grp.add(rm); }

/* ================= 會發光的小東西：全部收成兩批（燈籠本體、光暈） ================= */
const LAN = [], HALO = [];
const WARM = [hdr(2.7, .95, .3), hdr(2.9, .5, .18), hdr(2.5, 1.3, .55)];
const lan = (x, y, z, s, k, halo) => { LAN.push({ x, y, z, sx: s, sy: s * 1.2, sz: s, c: WARM[k == null ? (R() * 3 | 0) : k] }); if (halo) HALO.push(x, y, z); };
for (let x = -F.half + 6; x < F.half; x += 12) lan(F.u + x, F.y0 + F.H - 1.4, ZS + 1.1, .62, 1, true);

/* 岸上的大燈：皮影戲的光源 */
{ const lu = F.u, lz = Z0 + F.lampZ, P = [G.box(3.4, 1.3, 3.4, 0x3a3f4a, 0, -.45, 0), G.box(2.8, .3, 2.8, 0x4a505c, 0, .3, 0)];
  P.push(G.cyl(1.25, 1.25, 2.3, 20, 0x8a6a2a, 0, 1.7, 0, Math.PI / 2), G.cyl(1.45, 1.25, .5, 20, 0xb08a3a, 0, 1.7, 1.3, Math.PI / 2), G.cyl(.3, .4, .7, 10, 0x8a6a2a, 0, 3.1, -.2), G.box(.3, 1.5, .3, 0x2a2018, -1.3, .9, 0), G.box(.3, 1.5, .3, 0x2a2018, 1.3, .9, 0));
  const m = new T.Mesh(G.merge(P), kit.mSteel); m.position.set(lu, 0, lz); m.castShadow = true; grp.add(m);
  const face = new T.Mesh(new T.CircleGeometry(1.2, 24), new T.MeshBasicMaterial({ color: hdr(7, 4.2, 1.7) })); face.position.set(lu, 1.7, lz + 1.56); grp.add(face);
  const hl = G.glows([lu, 1.7, lz + 1.8], 3, 1.7, .7, 16); grp.add(hl); F.lampPos = new T.Vector3(lu, 2.0, lz + 3); }

/* ================= 河上：看戲的船、漂著的紙燈 ================= */
{ const s = new T.Shape(); s.moveTo(-3.3, 0); s.quadraticCurveTo(0, 1.35, 3.3, 0); s.quadraticCurveTo(0, -1.35, -3.3, 0);
  const hull = G.paint(new T.ExtrudeGeometry(s, { depth: .75, bevelEnabled: false, curveSegments: 8 }).rotateX(-Math.PI / 2), 0x3a271c);
  const inner = G.paint(G.tf(new T.ExtrudeGeometry(s, { depth: .1, bevelEnabled: false, curveSegments: 8 }).rotateX(-Math.PI / 2), 0, .68, 0, 0, 0, 0, .86, 1, .8), 0x5a4030);
  const can = G.paint(G.tf(new T.CylinderGeometry(.95, .95, 2.3, 10, 1, true, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2), -1.0, .7, 0), 0x7a3a22);
  const pole = G.cyl(.05, .05, 2.6, 5, 0x2a2018, 2.6, 2.0, 0);
  const fig = (x, z, col) => [G.cyl(.2, .34, .7, 8, col, x, 1.1, z), G.paint(G.tf(new T.SphereGeometry(.34, 10, 8), x, 1.72, z), 0xf0d9b5)];
  const proto = G.merge([hull, inner, can, pole].concat(fig(.7, .25, 0xd96a4a), fig(1.5, -.3, 0x3a8a8a), fig(.1, -.35, 0xe9c27a)));
  const list = []; for (let a = 0; a < 21; a++) for (let b = 0; b < 7; b++) { if (R() > .62 * QN + .1) continue; const u = F.u - 140 + a * 14 + (R() - .5) * 8, zl = 54 + b * 15 + (R() - .5) * 8, ry = (R() - .5) * .9 + (R() < .5 ? 0 : Math.PI);
    list.push({ x: u, y: world.WATER[I] - .22, z: Z0 + zl, ry, s: .9 + R() * .35, c: C(0xffffff).multiplyScalar(.75 + R() * .5) }); lan(u + Math.cos(ry) * 2.6 * 1, world.WATER[I] + 2.9, Z0 + zl - Math.sin(ry) * 2.6, .32, null, true); }
  const m = kit.inst(proto, kit.mProp, list, false); grp.add(m); }
/* 紙燈：一盞一盞順著水漂 */
{ const N = Math.round(460 * QN), g = new T.InstancedBufferGeometry(), b = new T.BoxGeometry(.56, .5, .56); g.index = b.index; g.setAttribute('position', b.attributes.position); g.setAttribute('normal', b.attributes.normal); g.setAttribute('uv', b.attributes.uv);
  const o = new Float32Array(N * 4), c = new Float32Array(N * 3), PC = [[2.6, .95, .3], [2.8, .45, .16], [2.4, 1.5, .8], [1.2, 2.0, 1.7]];
  for (let i = 0; i < N; i++) { const near = R() < .55, u = near ? F.u + (R() - .5) * 420 : 240 + R() * 1120, zl = near ? 30 + Math.pow(R(), 1.4) * 230 : 30 + R() * 310; o[i * 4] = u; o[i * 4 + 1] = Z0 + zl; o[i * 4 + 2] = R(); o[i * 4 + 3] = .8 + R() * .7; const k = PC[R() < .08 ? 3 : R() * 3 | 0]; c[i * 3] = k[0]; c[i * 3 + 1] = k[1]; c[i * 3 + 2] = k[2]; }
  g.setAttribute('iOff', new T.InstancedBufferAttribute(o, 4)); g.setAttribute('iCol', new T.InstancedBufferAttribute(c, 3)); g.instanceCount = N;
  const m = new T.Mesh(g, new T.ShaderMaterial({ fog: false, uniforms: { uTime: U.uTime, uFogCol: U.uFogCol, uFogDen: U.uFogDen, uY: { value: world.WATER[I] } },
    vertexShader: `attribute vec4 iOff; attribute vec3 iCol; uniform float uTime,uFogDen,uY; varying vec3 vC; varying vec2 vUv; varying float vF,vTop;
void main(){ vUv=uv; vC=iCol; vTop=normal.y; float a=iOff.z*6.283+uTime*.07; vec3 p=position*iOff.w; p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz;
  p+=vec3(iOff.x+sin(uTime*.11+iOff.z*40.)*2.2-uTime*.25*(.5+iOff.z),uY+.2*iOff.w+sin(uTime*1.3+iOff.z*30.)*.05,iOff.y+cos(uTime*.09+iOff.z*25.)*2.);
  vec4 mv=modelViewMatrix*vec4(p,1.); float d=length(mv.xyz); vF=1.-exp(-d*d*uFogDen*uFogDen); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 uFogCol; varying vec3 vC; varying vec2 vUv; varying float vF,vTop; void main(){ float g=smoothstep(0.,.5,vUv.y)*(1.-smoothstep(.75,1.,vUv.y)); float fr=smoothstep(.5,.4,abs(vUv.x-.5)); vec3 c=vC*(.25+.95*g*fr); if(vTop>.5) c=vC*1.25*smoothstep(.5,.1,length(vUv-.5)); gl_FragColor=vec4(mix(c,uFogCol,vF),1.); }` }));
  m.frustumCulled = false; grp.add(m); }

/* ================= 岸上：水路夜市與後面的人家 ================= */
{ const boxes = [], roofs = [], win = [], RC = [0x12343a, 0x173e3c, 0x2a2430, 0x1c2c3c], WC = [0x2a2a30, 0x33302e, 0x262c34, 0x3a302a];
  const house = (u, zl, w, d, hh, far) => { const y = H(u, zl) - .6, ry = ang(u), z = Zt(u) + zl, wc = C(WC[R() * 4 | 0]); boxes.push({ x: u, y: y + hh / 2, z, ry, sx: w, sy: hh, sz: d, c: wc });
    roofs.push({ x: u, y: y + hh, z, ry, sx: w * 1.16, sy: 1.6 + R() * 1.6, sz: d * 1.12, c: C(RC[R() * 4 | 0]) });
    const n = far ? 1 : 1 + (R() * 3 | 0); for (let k = 0; k < n; k++) win.push(u + (R() - .5) * w * .7, y + 1.6 + (R() * (hh - 2.4)), z + (zl < 0 ? d / 2 + .1 : -d / 2 - .1)); };
  [[-47, 13], [-63, 15], [-82, 17], [-106, 21], [-136, 26], [-172, 34]].forEach((row, k) => { for (let u = 300 + R() * 10; u < 1340; u += row[1] * (1 + R() * .5) / (QN > .5 ? 1 : 1.7)) house(u, row[0] + (R() - .5) * 6, 7 + R() * 5, 7 + R() * 4, 5.5 + R() * 6 + (R() < .12 ? 5 : 0), k > 3); });
  [[392, 17], [416, 22], [448, 28]].forEach(row => { for (let u = 260 + R() * 10; u < 1360; u += row[1] * (1 + R() * .6) / (QN > .5 ? 1 : 1.7)) house(u, row[0] + (R() - .5) * 8, 7 + R() * 5, 7 + R() * 4, 5 + R() * 5, true); });
  grp.add(kit.inst(kit.unitBox, kit.mProp, boxes, false)); grp.add(kit.inst(kit.roofGeo(1, 1, 1, 0xffffff), kit.mProp, roofs, false));
  const wg = G.glows(win, 2.3, 1.25, .5, 3.4); grp.add(wg);
  /* 攤子：一個櫃台、四根柱子、紅白相間的棚 */
  const st0 = [G.box(2.6, 1, 1.1, 0x4a3424, 0, .5, 0), G.box(2.7, .08, 1.3, 0x6b4a2a, 0, 1.04, 0)]; [[-1.4, -.9], [1.4, -.9], [-1.4, .9], [1.4, .9]].forEach(p => st0.push(G.cyl(.05, .05, 2.5, 5, 0x2a2018, p[0], 1.25, p[1])));
  for (let k = 0; k < 5; k++) st0.push(G.box(.62, .07, 2.3, k % 2 ? 0xe9dcc0 : 0xb5392a, -1.24 + k * .62, 2.62, 0, .16, 0, 0));
  const stalls = [], people = [], heads = [], PCOL = [0xd96a4a, 0x3a8a8a, 0xe9c27a, 0x8a6aa8, 0x6a9a5a, 0xc9c2b0];
  const person = (u, zl) => { const y = H(u, zl), z = Zt(u) + zl, s = .9 + R() * .3; people.push({ x: u, y, z, s, c: C(PCOL[R() * 6 | 0]) }); heads.push({ x: u, y: y + 1.32 * s, z, s }); };
  for (let u = 420; u < 1250; u += 9.5 / (QN > .5 ? 1 : 1.6)) { if (Math.abs(u - F.u) < 24) continue; [[-21.5, 0], [-34, Math.PI]].forEach(rw => { if (R() < .22) return; const uu = u + (R() - .5) * 3; stalls.push({ x: uu, y: H(uu, rw[0]), z: Zt(uu) + rw[0], ry: ang(uu) + rw[1] });
    lan(uu + 1.1, H(uu, rw[0]) + 2.25, Zt(uu) + rw[0] + (rw[1] ? -1.25 : 1.25), .26, null, R() < .5); if (R() < .8) person(uu + (R() - .5) * 2, rw[0] + (rw[1] ? -2 : 2) + (R() - .5)); if (R() < .5) person(uu + (R() - .5) * 3, -27.5 + (R() - .5) * 3); }); }
  for (let k = 0; k < 9; k++) person(F.u - 9 + k * 2.3 + (R() - .5), F.lampZ - 5 - R() * 3);
  person(F.u + 2.6, F.lampZ + .4);
  grp.add(kit.inst(G.merge(st0), kit.mProp, stalls, false));
  grp.add(kit.inst(G.cyl(.22, .4, 1.1, 8, 0xffffff, 0, .55, 0), kit.mProp, people, false)); grp.add(kit.inst(G.paint(G.tf(new T.SphereGeometry(.4, 10, 8), 0, 0, 0), 0xf0d9b5), kit.mProp, heads, false));
  /* 燈籠串：街的兩邊立竿子，一串橫過街、一串沿著岸 */
  const posts = [], W = []; const sag = (a, b, n, drop, k) => { for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, f = t => -drop * 4 * t * (1 - t); W.push(mix(a[0], b[0], t0), mix(a[1], b[1], t0) + f(t0), mix(a[2], b[2], t0), mix(a[0], b[0], t1), mix(a[1], b[1], t1) + f(t1), mix(a[2], b[2], t1)); if (i) lan(mix(a[0], b[0], t0), mix(a[1], b[1], t0) + f(t0) - .34, mix(a[2], b[2], t0), .24, k); } };
  let prev = null; for (let u = 384; u <= 1290; u += 22 / (QN > .5 ? 1 : 1.5)) { const a = [u, H(u, -13.2) + 6.2, Zt(u) - 13.2], b = [u, H(u, -39) + 6.6, Zt(u) - 39]; posts.push({ x: a[0], y: a[1] - 3.1, z: a[2] }, { x: b[0], y: b[1] - 3.3, z: b[2], sy: 1.06 });
    if (Math.abs(u - F.u) > 20) sag(a, b, 8, 1.5, (u / 22 | 0) % 3); if (prev) sag(prev, a, 6, .9, 0); prev = a; HALO.push(a[0], a[1] - .6, a[2]); }
  grp.add(kit.inst(G.cyl(.07, .1, 6.2, 6, 0x221a14, 0, 0, 0), kit.mProp, posts, false));
  const wg2 = new T.BufferGeometry(); wg2.setAttribute('position', new T.Float32BufferAttribute(W, 3)); const wl = new T.LineSegments(wg2, new T.LineBasicMaterial({ color: 0x0a0a0c, transparent: true, opacity: .7 })); wl.frustumCulled = false; grp.add(wl);
  /* 對岸山上的人家，遠遠的只剩燈 */
  const farL = []; for (let k = 0; k < 150 * QN; k++) { const u = 200 + R() * 1200, zl = 470 + R() * 260; farL.push(u, H(u, zl) + 1 + R() * 3, Zt(u) + zl); } const fg = G.glows(farL, 1.9, 1.1, .5, 4.5); grp.add(fg); }
{ const m = new T.InstancedMesh(new T.SphereGeometry(1, 10, 8), new T.MeshBasicMaterial({ color: 0xffffff }), LAN.length); const mm = new T.Matrix4(), q = new T.Quaternion(), p = new T.Vector3(), s = new T.Vector3();
  LAN.forEach((o, i) => { mm.compose(p.set(o.x, o.y, o.z), q, s.set(o.sx, o.sy, o.sz)); m.setMatrixAt(i, mm); m.setColorAt(i, o.c); }); m.frustumCulled = false; grp.add(m);
  const hg = G.glows(HALO, 1.6, .7, .28, 5.5); grp.add(hg); }

/* ================= 晨庫：鐵骨玻璃的大車棚，路線的起點也是終點 ================= */
{ const u0 = -140, u1 = 140, Wd = 9.6, Hh = 12.4, y0 = 1.0, iron = 0x1c2a2c;
  const arch = (r, hgt, n) => { const o = []; for (let i = 0; i <= n; i++) { const a = Math.PI * i / n; o.push([r * Math.cos(a), y0 + hgt * Math.sin(a)]); } return o; };
  const out = arch(Wd + .12, Hh + .12, 16), inn = arch(Wd, Hh, 16).reverse();
  const glass = new T.Mesh(kit.ribbon(0, u0, u1, 10, out.concat(inn)), new T.MeshStandardMaterial({ color: 0xbfd8d8, transparent: true, opacity: .2, roughness: .1, metalness: .2, envMapIntensity: 1.6, emissive: 0xffa24a, emissiveIntensity: .32, side: T.DoubleSide, depthWrite: false })); glass.frustumCulled = false; glass.renderOrder = 2; grp.add(glass);
  const P = []; for (let u = u0; u <= u1 + .1; u += 10) { const t = new T.TorusGeometry(Wd, .17, 6, 22, Math.PI); t.scale(1, Hh / Wd, 1); t.rotateY(Math.PI / 2); G.tf(t, 0, 0, 0, 0, ang(u), 0); G.tf(t, u, y0, Zt(u)); P.push(G.paint(t, iron));
    [-1, 1].forEach(s => P.push(G.tf(G.box(.5, 2.2, .5, 0x4a3a34, 0, 0, 0), u, y0 - 1.1, Zt(u) + s * Wd))); }
  const steel = new T.Mesh(G.merge(P), kit.mSteel); steel.castShadow = true; steel.frustumCulled = false; grp.add(steel);
  const rb = []; [.5, .28, .72, .12, .88].forEach(f => { const a = Math.PI * f; rb.push(kit.ribbon(0, u0, u1, 10, kit.rect(Wd * Math.cos(a), y0 + Hh * Math.sin(a) - .12, y0 + Hh * Math.sin(a) + .12, .24), () => iron)); });
  [-1, 1].forEach(s => { rb.push(kit.ribbon(0, u0, u1, 10, kit.rect(s * Wd, -1.2, y0 + .15, .5), () => 0x5a4038)); rb.push(kit.ribbon(0, u0 + 4, u1 - 4, 10, kit.rect(s * 5.4, -1.2, .42, 3.6), (u, j) => j < 2 ? 0x8a8478 : 0x4a4640)); });
  const rm = new T.Mesh(G.merge(rb), kit.mProp); rm.receiveShadow = true; rm.frustumCulled = false; grp.add(rm);
  /* 山牆：扇形的玻璃窗，下面留門洞讓列車過，門楣上掛「晨庫」 */
  const gt = G.ctex(1024, 660, (g, W, Hc) => { const cx = W / 2, by = Hc - 4, rx = W / 2 - 6, ry = Hc - 10; g.save(); g.beginPath(); g.ellipse(cx, by, rx, ry, 0, Math.PI, 0); g.closePath(); g.clip();
    const gr = g.createRadialGradient(cx, by, 30, cx, by, rx); gr.addColorStop(0, '#fff2c8'); gr.addColorStop(.5, '#ffc56a'); gr.addColorStop(1, '#d9772c'); g.fillStyle = gr; g.fillRect(0, 0, W, Hc);
    g.strokeStyle = '#16211f'; g.lineWidth = 9; for (let k = 1; k < 12; k++) { const a = Math.PI * k / 12; g.beginPath(); g.moveTo(cx, by); g.lineTo(cx - Math.cos(a) * rx * 1.1, by - Math.sin(a) * ry * 1.1); g.stroke(); }
    [.45, .7].forEach(f => { g.beginPath(); g.ellipse(cx, by, rx * f, ry * f, 0, Math.PI, 0); g.stroke(); }); g.lineWidth = 18; g.beginPath(); g.ellipse(cx, by, rx - 6, ry - 6, 0, Math.PI, 0); g.stroke(); g.restore();
    const pw = 372, ph = 370; g.fillStyle = '#16211f'; g.beginPath(); g.moveTo(cx - pw / 2 - 16, by); g.lineTo(cx - pw / 2 - 16, by - ph + 90); g.quadraticCurveTo(cx - pw / 2 - 16, by - ph - 16, cx, by - ph - 16); g.quadraticCurveTo(cx + pw / 2 + 16, by - ph - 16, cx + pw / 2 + 16, by - ph + 90); g.lineTo(cx + pw / 2 + 16, by); g.fill();
    g.fillStyle = '#12302a'; g.fillRect(cx - 150, by - ph - 96, 300, 74); g.strokeStyle = '#d9b46a'; g.lineWidth = 4; g.strokeRect(cx - 150, by - ph - 96, 300, 74); g.fillStyle = '#f0cf8a'; g.font = '700 54px "Noto Serif TC","Noto Serif CJK TC","Songti TC","PMingLiU",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('晨　庫', cx, by - ph - 57);
    g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(cx - pw / 2, by + 6); g.lineTo(cx - pw / 2, by - ph + 90); g.quadraticCurveTo(cx - pw / 2, by - ph, cx, by - ph); g.quadraticCurveTo(cx + pw / 2, by - ph, cx + pw / 2, by - ph + 90); g.lineTo(cx + pw / 2, by + 6); g.fill(); });
  const gm = new T.MeshBasicMaterial({ map: gt, transparent: true, alphaTest: .5, side: T.DoubleSide, color: hdr(1.5, 1.5, 1.5) });
  [u0, u1].forEach(u => { const m = new T.Mesh(new T.PlaneGeometry(Wd * 2 + .4, Hh + .2), gm); m.position.set(u, y0 + (Hh + .2) / 2 - .1, Zt(u)); m.rotation.y = ang(u) + Math.PI / 2 * (u > 0 ? 1 : -1); m.frustumCulled = false; grp.add(m); });
  const lp = []; for (let u = u0 + 20; u < u1; u += 20) { lp.push(u, 9.4, Zt(u)); } const lg = G.glows(lp, 2.6, 1.6, .7, 7); grp.add(lg);
  /* 庫外：水塔與號誌 */
  const wt = [G.cyl(3.1, 3.1, 4.6, 16, 0x5a3a2a, 0, 11.3, 0), G.cyl(.4, 3.3, 1.5, 16, 0x1c2a2c, 0, 14.3, 0), G.cyl(3.2, 3.2, .25, 16, 0x2a2018, 0, 9.0, 0), G.box(.22, .22, 5.4, 0x2a2018, 3.0, 11.0, 2.7, .5, 0, 0)]; [[-2, -2], [2, -2], [-2, 2], [2, 2]].forEach(p => wt.push(G.box(.3, 10, .3, 0x2a2018, p[0], 4, p[1])));
  wt.push(G.box(4.6, .2, .2, 0x2a2018, 0, 5.2, -2), G.box(4.6, .2, .2, 0x2a2018, 0, 5.2, 2), G.box(.2, .2, 4.6, 0x2a2018, -2, 5.2, 0), G.box(.2, .2, 4.6, 0x2a2018, 2, 5.2, 0));
  const wm = new T.Mesh(G.merge(wt), kit.mProp); wm.position.set(176, -1, Zt(176) - 17); wm.castShadow = true; grp.add(wm);
  const sg = [G.cyl(.09, .12, 7.6, 6, 0x1c1f26, 0, 3.8, 0), G.box(.14, .5, 2.2, 0xb5392a, 0, 7.1, 1.0, .5, 0, 0), G.box(.5, .7, .4, 0x1c1f26, 0, 6.2, .1)]; const sm = new T.Mesh(G.merge(sg), kit.mProp); sm.position.set(158, -1, Zt(158) + 5.2); grp.add(sm);
  const sl = G.glows([158, 5.2, Zt(158) + 5.5], .4, 2.6, 1.2, 2.6); grp.add(sl); }

/* ================= 每格：戲偶怎麼動 ================= */
const lerp2 = (a, b, k, o) => { o[0] = mix(a[0], b[0], k); o[1] = mix(a[1], b[1], k); return o; };
const _a = [0, 0], _b = [0, 0], pos = []; for (let k = 0; k <= NSEG + 3; k++) pos.push([0, 0]);
let wFollow = 0, gallop = 0, hxS = -92, lastT = 0;
world.tick.push((dt, t) => {
  const r = mod(F.u - st.S + L / 2, L) - L / 2;                 // 大燈在列車前方幾公尺
  if (!grp.visible || Math.abs(r) > 1150) return;
  const lampOn = Math.abs(r) < 900; if (lampOn) { world.lamp.color.setRGB(1, .66, .32); world.lamp.intensity = 2600 * sstep(900, 600, Math.abs(r)); world.lamp.position.set(grp.position.x + F.lampPos.x, F.lampPos.y, F.lampPos.z); }
  const hu = -F.M * r, tailU = hu - F.M * TL;                 // 車頭、車尾的影子在幕上的位置（幕中央是 0）
  const onScr = hu > -F.half - 12 && tailU < F.half + 12, hot = onScr;
  const want = (hu > -F.half - 30 && hu < F.half + 150) ? 1 : 0; const sdt = clamp(t - lastT, 0, .1) || .05; lastT = t; wFollow += (want - wFollow) * Math.min(1, sdt * 1.6); const w = JY.smooth(wFollow);
  /* 龍：平常繞著幕中央打轉，我們的影子一上幕，牠就游到車頭上方陪著走 */
  const lead = clamp(hu + 30, -F.half + 34, F.half - 16), tau = t * .32;
  for (let k = 0; k <= NSEG + 2; k++) { const kk = k - 1.6, a = tau - kk * .085;      // k=0 是珠，1 是頭，之後是身體
    _a[0] = 16 + 74 * Math.cos(a); _a[1] = 25.5 + 6.8 * Math.sin(a * 2) + 1.2 * Math.sin(a * 5 + k);
    _b[0] = lead - kk * 3.5; _b[1] = 27 + 3.1 * Math.sin(t * 2.3 - kk * .55) + 1.2 * Math.sin(t * .7 - kk * .2);
    lerp2(_a, _b, w, pos[k]); }
  pearl.position.set(pos[0][0], pos[0][1], 0); pearl.rotation.z = -t * 2.2;
  const aim = (m, k, flipFix) => { const p = pos[k], n = pos[Math.max(0, k - 1)], q = pos[Math.min(NSEG + 2, k + 1)], an = Math.atan2(n[1] - q[1], n[0] - q[0]); m.position.set(p[0], p[1], 0); m.rotation.z = an; m.scale.y = Math.cos(an) < 0 ? -1 : 1; return an; };
  aim(drg.head, 1); for (let k = 0; k < NSEG; k++) aim(drg.seg[k], k + 2); const ta = aim(drg.tail, NSEG + 2); drg.tail.position.x -= Math.cos(ta) * 1.2; drg.tail.position.y -= Math.sin(ta) * 1.2;
  [4, 11].forEach((k, i) => { const m = drg.legs[i], s = drg.seg[k]; m.position.copy(s.position); m.rotation.z = s.rotation.z + .5 * Math.sin(t * 3 + i * 2) * s.scale.y; m.scale.y = s.scale.y; });
  /* 小將：平常在樓閣前面踱步，影子來了就策馬跑在車頭前面帶路 */
  const hxT = mix(-92 + 16 * Math.sin(t * .22), clamp(hu + 20, -F.half + 12, F.half - 12), w); hxS += (hxT - hxS) * Math.min(1, sdt * 2.2); gallop += sdt * mix(2.2, 11, w);
  const bob = Math.abs(Math.sin(gallop)) * mix(.25, .9, w), hy = 6.1 + bob, face = (w < .5 && Math.cos(t * .22) < 0) ? -1 : 1;
  horse.body.position.set(hxS, hy, 0); horse.body.scale.x = face; horse.body.rotation.z = face * Math.sin(gallop * 2) * mix(.02, .07, w);
  [[2.5, -1.3, 0], [1.7, -1.4, 1.6], [-2.0, -1.3, 3.14], [-2.8, -1.2, 4.7]].forEach((lg, i) => { const m = horse.legs[i]; m.position.set(hxS + face * lg[0], hy + lg[1], 0); m.scale.x = face; m.rotation.z = face * Math.sin(gallop + lg[2]) * mix(.28, .85, w); });
  horse.flag.position.set(hxS + face * 2.3, hy + 9.2, 0); horse.flag.scale.x = face; horse.flag.rotation.z = face * (.08 * Math.sin(t * 5) + .12 * w);
  /* 鶴：一直慢慢飛過去 */
  cranes.forEach(c => { const x = mod(c.x0 + t * (5 + 5 * w), 330) - 165, y = c.y0 + 1.6 * Math.sin(t * .8 + c.ph); c.b.position.set(x, y, 0); c.w.position.set(x + .1, y + .5, 0); c.w.scale.y = .25 + .95 * Math.sin(t * 4.2 + c.ph); });
  /* 孩子：影子經過頭上就跳起來舉燈 */
  kids.forEach(k => { const near = 1 - sstep(8, 46, Math.abs(hu - 30 - k.x)); const jump = Math.abs(Math.sin(t * 5.2 + k.ph)) * 1.7 * near * (onScr ? 1 : 0); k.m.position.set(k.x, 1.4 + jump, 0); k.m.rotation.z = .09 * Math.sin(t * 2 + k.ph) + .14 * near * Math.sin(t * 10 + k.ph); });
  scrU.uLamp.value.set(r, F.lampY); scrU.uOn.value = hot ? 1 : 0; F.hot = hot;
  renderLayers(hot);
});
})();
