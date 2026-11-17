/* 夜航・外景旅程（第一站：燈籠渡口，以及路線起點的晨庫）
 * 照 GPT 畫的平面圖蓋（reference/journey/plans/ferry.json，資料在 plans.js）：圖上 1 格就是 1 公尺。
 * 圖的 x 是沿著鐵軌的方向，圖的 y 往北。列車由西往東開，所以燈河在左手邊（北），夜市在右手邊（南）。
 * 主角是河裡那面 120 公尺長的皮影長幕：岸上的投影大燈朝北打光，光穿過列車打到幕上，車的影子就跟戲偶同台。
 * 列車在月台停靠，下車可以走：月台 → 跨軌天橋 → 夜市街 → 投影大燈 → 北岸步道 → 燈籠橋 → 後台 → 水上看台 → 放紙燈河階 → 碼頭與渡口屋。
 * 跟著台灣時間變（照圖上的標註）：晚上開演、深夜收攤、早晨起霧、下午操偶人在後台排練；夏天才擺涼席與冰攤；樹跟著四季換色、冬天積雪。
 */
(function () {
'use strict';
const JY = window.JY; if (!JY || JY.failed || !JY.PLANS) return;
const T = JY.T, G = JY.G, TIER = JY.TIER, L = JY.L, Zt = JY.Zt, mix = JY.mix, clamp = JY.clamp, sstep = JY.sstep, mod = JY.mod, U = JY.SKYU, st = JY.state, world = JY.world, kit = world.kit, train = JY.train, clock = JY.clock, pal = JY.pal;
const CR = JY.craft, I = 0, grp = world.biomes[I], R = JY.rng(1907), C = kit.C, TL = kit.TL, QN = TIER === 2 ? 1 : TIER === 1 ? .6 : .3;
/* 圖上的 (x, y) 換成這一段裡的 (u, z)：u 沿著軌道，z 往北是負的 */
const PL = JY.PLANS.ferry, U0 = 700, TY = PL.track.y, Z0 = Zt(U0 + 100);
const pu = x => U0 + x, pz = y => Z0 + TY - y;
const GND = -1, WY = world.WATER[I];
const PU = { half: 150, H: 42, y0: -1 };                                            // 戲偶自己的座標（畫戲偶用的單位）
const F = world.ferry = { u: pu(100), zs: TY - 94, half: 60, H: 16.8, y0: -1.3, lampZ: TY - 17, lampY: 2.1, M: (94 - 17) / (TY - 17), U0, TY, Z0, show: 0 };
const ZS = Z0 + F.zs, H = (u, zl) => world.H(u, zl);
const hdr = (r, g, b) => new T.Color().setRGB(r, g, b), ang = u => -Math.atan(JY.dZt(u));

grp.add(kit.buildTerrain(I)); kit.buildTrack(I);
const water = JY.makeWater(2400, 1500, { deep: JY.PAL[I].deep, ripple: JY.PAL[I].ripple }); water.position.set(800, WY, Z0 - 150); grp.add(water); grp.userData.water = water;

/* ================= 戲偶：用畫的，一片一片可以動 ================= */
const INK = '#1a1210', RED = '#c2331f', RED2 = '#8a1c14', GRN = '#1f7a55', TEAL = '#1c6a78', GOLD = '#e2a23a', CREAM = '#f3d9a0';
function sh(g, d, fill, stroke, lw) { g.beginPath(); for (let i = 0; i < d.length;) { const c = d[i++]; if (c === 'M') g.moveTo(d[i++], d[i++]); else if (c === 'L') g.lineTo(d[i++], d[i++]); else if (c === 'C') g.bezierCurveTo(d[i++], d[i++], d[i++], d[i++], d[i++], d[i++]); else if (c === 'Q') g.quadraticCurveTo(d[i++], d[i++], d[i++], d[i++]); else if (c === 'Z') g.closePath(); }
  if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || .22; g.stroke(); } }
const circ = (g, x, y, r, fill, stroke, lw) => { g.beginPath(); g.arc(x, y, r, 0, 6.2832); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || .22; g.stroke(); } };
const hole = (g, fn) => { g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = g.strokeStyle = '#000'; fn(); g.restore(); };
const ps = new T.Scene(), pcam = new T.OrthographicCamera(-PU.half, PU.half, PU.y0 + PU.H, PU.y0, 0, 10); pcam.position.z = 5;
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
piece(PU.half * 2, PU.H, PU.half, -PU.y0, TIER === 0 ? 5 : 13.65, g => {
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
const PW = TIER === 2 ? 4096 : TIER === 1 ? 2048 : 1024, rtPup = new T.WebGLRenderTarget(PW, Math.round(PW * PU.H / (PU.half * 2)), { minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false, samples: TIER === 2 ? 4 : 0 });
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

/* ================= 皮影長幕（圖上 x 40–160、y 94，長 120 公尺，正面朝南對著大燈與看台） ================= */
const scrU = { tSil: { value: rtSil.texture }, tPup: { value: rtPup.texture }, uLamp: { value: new T.Vector2(0, F.lampY) }, uSil: { value: new T.Vector4(SX0, SX1, SY0, SY1) }, uM: { value: F.M }, uOn: { value: 0 }, uGlow: { value: 0 }, uAmb: { value: new T.Color(.5, .5, .5) },
  uTime: U.uTime, uFogCol: U.uFogCol, uFogDen: U.uFogDen, uPx: { value: new T.Vector2(1 / SW, 16 / SW) } };
const scrMat = new T.ShaderMaterial({ side: T.DoubleSide, fog: false, uniforms: scrU,
  vertexShader: `uniform float uTime; varying vec2 vUv; varying vec3 vW; void main(){ vUv=uv; vec3 p=position; float bay=abs(sin(3.14159*p.x/4.8)); p.z+=sin(p.x*.5+uTime*1.1)*sin(uv.y*3.14159)*bay*.16+sin(p.x*.17-uTime*.6)*sin(uv.y*3.14159)*.1; vec4 w=modelMatrix*vec4(p,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `precision highp float; uniform sampler2D tSil,tPup; uniform vec2 uLamp,uPx; uniform vec4 uSil; uniform float uM,uOn,uGlow,uTime,uFogDen; uniform vec3 uFogCol,uAmb; varying vec2 vUv; varying vec3 vW;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){
  vec2 s=vec2((vUv.x-.5)*${(PU.half * 2).toFixed(1)},vUv.y*${PU.H.toFixed(1)}+${PU.y0.toFixed(1)});
  /* 大燈在幕的正中前方：中間最亮，往兩邊和上面慢慢暗；燈芯會輕輕晃。白天大燈熄了，紙是被天光照亮的 */
  vec2 d=vec2(s.x*.5,(s.y-8.)*1.05)/62.; float fl=.94+.06*vn(vec2(uTime*3.1,2.))+.03*vn(vec2(uTime*9.,7.));
  float light=(1.12/(1.+dot(d,d)*2.1)+.2)*fl;
  vec3 lamp=mix(vec3(1.,.5,.17),vec3(1.,.74,.4),clamp(light*.72,0.,1.))*light*1.22;
  vec3 paper=mix(uAmb*vec3(1.,.95,.84),lamp,uGlow);
  float pid=floor(s.x/12.+.5); paper*=.93+.12*h(vec2(pid,3.)); paper*=1.-.3*smoothstep(.22,0.,abs(s.x/12.-pid+.5-step(.5,fract(s.x/12.+.5)))*12.);
  paper*=.9+.1*vn(s*vec2(2.2,.7))+.06*vn(s*vec2(.5,5.));
  paper*=1.-.5*smoothstep(1.2,0.,vUv.y*${PU.H.toFixed(1)})-.35*smoothstep(1.,0.,(1.-vUv.y)*${PU.H.toFixed(1)});
  /* 戲偶：染過色的皮，光是透過去的 */
  vec4 pp=texture2D(tPup,vUv); vec3 gel=pp.rgb/max(pp.a,.001); vec3 col=mix(paper,paper*(pow(gel,vec3(.82))*1.22+.012),pp.a);
  /* 列車的影子：大燈離車近、離幕遠，所以影子比車大；車窗是亮的，影子上也透出光 */
  vec2 tp=uLamp+(vW.xy-uLamp)/uM; vec2 q=(tp-uSil.xz)/(uSil.yw-uSil.xz);
  if(uOn>.5 && q.x>0. && q.x<1. && q.y>0. && q.y<1.){ float a=0.,wn=0.;
    for(int i=0;i<5;i++){ vec2 o=i==0?vec2(0.):i==1?vec2(1.6,0.):i==2?vec2(-1.6,0.):i==3?vec2(0.,1.6):vec2(0.,-1.6); vec4 t=texture2D(tSil,q+o*uPx); a+=t.a; wn+=smoothstep(1.,1.9,dot(t.rgb,vec3(.299,.587,.114)))*t.a; }
    a*=.2; wn*=.2; float k=a*(1.-.9*wn)*uGlow; col=mix(col,vec3(.02,.028,.05)*light,k*.95); col+=lamp*wn*.3*uGlow; }
  float dist=length(cameraPosition-vW); col=mix(col,uFogCol,1.-exp(-dist*dist*uFogDen*uFogDen));
  gl_FragColor=vec4(col,1.); }` });
{ const m = new T.Mesh(new T.PlaneGeometry(F.half * 2, F.H, 150, 6), scrMat); m.position.set(F.u, F.y0 + F.H / 2, ZS); m.frustumCulled = false; grp.add(m); }

/* ================= 共用：木作、石作、扶手、燈籠、招牌 ================= */
const NRM = { s: [0, 1], n: [0, -1], e: [1, 0], w: [-1, 0] };
const P3 = [], RF3 = [], GL3 = [], B = [], DK = C(0x2e2018), WOOD = [0x6f5138, 0x7a5a3e, 0x644832];
const TIMBER = 0x3d2c20, TIMBER2 = 0x5c4433, PLASTER = [0xe6dcc6, 0xded2b8, 0xd6c9ae], SLATE = [0x4a545e, 0x414b55, 0x555b60, 0x4d4a4c], STONE = 0x8f8778;
const LAN = [], HALO = [];
/* 燈籠的光：琥珀、蜜色、奶油白。不用大紅大粉 */
const WARM = [hdr(2.5, 1.22, .46), hdr(2.3, .92, .3), hdr(2.6, 1.55, .78)];
/* 燈光圖：每盞燈在平面圖上點一圈暖光，地面、牆、人、樹都照這張圖受光 */
const LM = CR.lightmap(-30, -14, 230, 126, TIER === 2 ? 5 : 3);
const lmAt = (wx, wz, r, k, col) => LM.add(wx - U0, Z0 + TY - wz, r, k, col);
const lan = (x, y, z, s, k, halo) => { LAN.push({ x, y, z, sx: s, sy: s * 1.2, sz: s, c: WARM[k == null ? (R() * 3 | 0) : k] }); if (halo) HALO.push(x, y, z);
  lmAt(x, z, 5 + s * 16 + Math.max(0, y - 2), (halo ? .42 : .06) + s * .7); };
/* 屋頂：瓦頂加屋脊和封簷板。w 是跨度、h 是脊高、d 是沿著屋脊的長度；alongX 表示屋脊順著軌道方向 */
function roof(w, h, d, hex, x, y, z, alongX) {
  const g = kit.roofGeo(w, h, d, hex); if (alongX) g.rotateY(Math.PI / 2); RF3.push(G.tf(g, x, y, z));
  const tr = [G.cyl(.12, .12, d + .5, 6, 0x20272d, 0, h + .03, 0, Math.PI / 2), G.box(.16, .16, d + .3, TIMBER, -w / 2 + .08, .0, 0), G.box(.16, .16, d + .3, TIMBER, w / 2 - .08, .0, 0)];
  [-1, 1].forEach(s => tr.push(G.sph(.2, 0x20272d, 0, h + .05, s * (d / 2 + .2), 1, 1.1, 1)));
  const m = G.merge(tr); if (alongX) m.rotateY(Math.PI / 2); P3.push(G.tf(m, x, y, z)); }
/* 紙窗：發亮的窗紙前面一格一格的木條 */
function lattice(xc, yc, zc, w, h, face) { const nv = NRM[face], ax = nv[0] !== 0;
  GL3.push(G.box(ax ? .04 : w, h, ax ? w : .04, 0xffffff, pu(xc), yc, pz(zc)));
  const off = .05, n = Math.max(2, Math.round(w / .42));
  for (let i = 0; i <= n; i++) { const t = -w / 2 + w * i / n; P3.push(G.box(ax ? .05 : .05, h + .08, ax ? .05 : .05, TIMBER, pu(xc) + (ax ? nv[0] * off : t), yc, pz(zc) + (ax ? t : nv[1] * off))); }
  [-.5, 0, .5].forEach(f => P3.push(G.box(ax ? .05 : w + .08, .05, ax ? w + .08 : .05, TIMBER, pu(xc) + (ax ? nv[0] * off : 0), yc + f * h, pz(zc) + (ax ? 0 : nv[1] * off))));
  LM.add(xc + (ax ? nv[0] : 0) * 1.6, zc - (ax ? 0 : nv[1]) * 1.6, 4.5 + w, .38); }
/* 圖上的一個方塊：左下角 (x0, y0)、寬 w（沿 x）、深 h（沿 y），從高度 yb 到 yt */
const pbox = (x0, y0, w, h, yb, yt, hex) => P3.push(G.box(w, yt - yb, h, hex, pu(x0 + w / 2), (yb + yt) / 2, pz(y0 + h / 2)));
/* 木棧板：一條一條的板子，下面打木樁 */
function deck(x0, y0, w, h, top, pile) {
  const along = w >= h, n = Math.max(1, Math.round((along ? h : w) / .62));
  for (let k = 0; k < n; k++) { const c = WOOD[(k * 7 + (x0 | 0)) % 3]; if (along) pbox(x0, y0 + k * h / n + .02, w, h / n - .04, top - .16, top, c); else pbox(x0 + k * w / n + .02, y0, w / n - .04, h, top - .16, top, c); }
  if (along) [y0 + .3, y0 + h - .3].forEach(y => pbox(x0, y - .15, w, .3, top - .45, top - .16, 0x3a2a1e)); else [x0 + .3, x0 + w - .3].forEach(x => pbox(x - .15, y0, .3, h, top - .45, top - .16, 0x3a2a1e));
  if (pile === 0) return; const sp = pile || 4.2;
  for (let x = x0 + .35; x <= x0 + w - .3; x += Math.min(sp, Math.max(1, w - .7))) for (let y = y0 + .35; y <= y0 + h - .3; y += Math.min(sp, Math.max(1, h - .7))) P3.push(G.cyl(.17, .21, top + 6.4, 6, 0x4a3424, pu(x), (top - 6.4) / 2 - .1, pz(y)));
}
/* 扶手：兩端的高度可以不同（樓梯） */
function rail(x0, y0, b0, x1, y1, b1, hgt, step) { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / (step || 2)));
  for (let k = 0; k <= n; k++) { const f = k / n, b = mix(b0, b1, f); kit.beam(B, pu(mix(x0, x1, f)), b, pz(mix(y0, y1, f)), pu(mix(x0, x1, f)), b + hgt, pz(mix(y0, y1, f)), .12, .12, DK); }
  kit.beam(B, pu(x0), b0 + hgt, pz(y0), pu(x1), b1 + hgt, pz(y1), .1, .14, DK); kit.beam(B, pu(x0), b0 + hgt * .5, pz(y0), pu(x1), b1 + hgt * .5, pz(y1), .06, .08, DK); }
/* 招牌：全部字寫在同一張圖上，最後一次合併 */
const SIGNS = [];
const sign = (text, x, y, top, w, face, opt) => SIGNS.push({ text, x, y, top, w, face, o: opt || {} });
function buildSigns() {
  const cols = 2, rows = Math.ceil(SIGNS.length / cols), CW = 512, CH = 128;
  const tex = G.ctex(CW * cols, CH * rows, g => SIGNS.forEach((s, i) => { const x0 = (i % cols) * CW, y0 = (i / cols | 0) * CH, o = s.o;
    g.fillStyle = o.bg || '#3a2516'; g.fillRect(x0, y0, CW, CH); g.strokeStyle = o.rim || '#d9b46a'; g.lineWidth = 7; g.strokeRect(x0 + 8, y0 + 8, CW - 16, CH - 16);
    const n = [...s.text].length, fs = Math.min(80, (CW - 70) / n); g.fillStyle = o.ink || '#f6e3b4'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '700 ' + fs + 'px "Noto Serif TC","Noto Serif CJK TC","Songti TC","PMingLiU",serif'; if ('letterSpacing' in g) g.letterSpacing = (n <= 3 ? fs * .35 : fs * .12) + 'px'; g.fillText(s.text, x0 + CW / 2, y0 + CH / 2 + 3); }));
  const P = [];
  SIGNS.forEach((s, i) => { const h = s.w / 4, gm = new T.PlaneGeometry(s.w, h), uv = gm.attributes.uv, cx = (i % cols) / cols, cy = 1 - ((i / cols | 0) + 1) / rows;
    for (let k = 0; k < uv.count; k++) uv.setXY(k, cx + uv.getX(k) / cols, cy + uv.getY(k) / rows);
    const ry = { s: 0, n: Math.PI, e: Math.PI / 2, w: -Math.PI / 2 }[s.face], nv = NRM[s.face];
    G.tf(gm, pu(s.x) + nv[0] * .06, s.top, pz(s.y) + nv[1] * .06, 0, ry, 0); P.push(gm);
    const bw = nv[0] ? .1 : s.w + .24, bd = nv[0] ? s.w + .24 : .1; P3.push(G.box(bw, h + .24, bd, 0x241810, pu(s.x), s.top, pz(s.y))); });
  const mat = new T.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: .2, roughness: .6, metalness: 0, envMapIntensity: .5 });
  const m = new T.Mesh(G.merge(P), mat); m.frustumCulled = false; grp.add(m); return mat;
}

/* ================= 地面：照平面圖畫在一張大貼圖上（只畫陸地，y 0–66） ================= */
const GY1 = 66, PPM = TIER === 2 ? 12 : TIER === 1 ? 8 : 5;
const gcv = document.createElement('canvas'); gcv.width = 200 * PPM; gcv.height = GY1 * PPM;
const gtex = new T.CanvasTexture(gcv); gtex.colorSpace = T.SRGBColorSpace; gtex.anisotropy = Math.min(8, JY.renderer.capabilities.getMaxAnisotropy());
const PAVED = ['north_promenade', 'south_promenade', 'platform_north_link', 'platform_west_link', 'south_bridge_stairs', 'north_bridge_stairs', 'market_street', 'market_lamp_link', 'dock_shore_link', 'ferry_house_forecourt', 'bridge_south_link', 'lamp_platform'];
const ZN = {}; PL.zones.forEach(z => { ZN[z.id] = z; });
/* 第二張圖：R 是高低（石縫凹下去）、G 是粗糙度（石板光滑、草地粗），讓石板濕的時候會反光 */
const gcv2 = document.createElement('canvas'); gcv2.width = gcv.width; gcv2.height = gcv.height;
const gtex2 = new T.CanvasTexture(gcv2); gtex2.colorSpace = T.NoColorSpace; gtex2.anisotropy = gtex.anisotropy;
function paintGround(se) {
  const g = gcv.getContext('2d'), h2 = gcv2.getContext('2d'), W = gcv.width, Hh = gcv.height, X = x => x * PPM, Y = y => (GY1 - y) * PPM, R2 = JY.rng(77), snow = se === 3;
  const GR = ['#8fae70', '#6c9a58', '#a59c64', '#e4e9ea'][se], GR2 = ['#7c9f62', '#5c8a4b', '#948252', '#d0d9dd'][se], GR3 = ['#e8c2cf', '#7aa85e', '#bf8440', '#ffffff'][se];
  g.fillStyle = GR; g.fillRect(0, 0, W, Hh); h2.fillStyle = 'rgb(128,250,0)'; h2.fillRect(0, 0, W, Hh);
  for (let i = 0; i < 26000 * (PPM / 8) * (PPM / 8); i++) { const r = R2(); g.fillStyle = r < .55 ? GR2 : r < .9 ? 'rgba(255,255,255,.07)' : GR3; const s = (.6 + R2() * 1.8) * PPM / 8; g.fillRect(R2() * W, R2() * Hh, s, s * (1 + R2())); }
  /* 夜市底下是踩實的土 */
  const rr = (c, a, b, w, hh, r) => { c.beginPath(); c.roundRect ? c.roundRect(a, b, w, hh, r) : c.rect(a, b, w, hh); c.fill(); };
  g.fillStyle = snow ? '#dcdedb' : '#a39478'; rr(g, X(13), Y(38), X(66), 33 * PPM, 3 * PPM); h2.fillStyle = 'rgb(120,225,0)'; rr(h2, X(13), Y(38), X(66), 33 * PPM, 3 * PPM);
  /* 步道：石板，一排一排錯開，每塊深淺不同 */
  const base = snow ? '#e2e5e4' : '#b3a995', line = snow ? '#b5bbbe' : '#7a705e', edge = snow ? '#a9b0b4' : '#7c7262';
  PAVED.forEach(id => { const z = ZN[id]; if (!z || z.y >= GY1) return; const y1 = Math.min(z.y + z.h, GY1), x0 = X(z.x), w = z.w * PPM, top = Y(y1), hh = (y1 - z.y) * PPM;
    g.fillStyle = edge; g.fillRect(x0 - .25 * PPM, top - .25 * PPM, w + .5 * PPM, hh + .5 * PPM); g.fillStyle = base; g.fillRect(x0, top, w, hh);
    h2.fillStyle = 'rgb(150,150,0)'; h2.fillRect(x0 - .25 * PPM, top - .25 * PPM, w + .5 * PPM, hh + .5 * PPM); h2.fillStyle = 'rgb(176,' + (snow ? 190 : 112) + ',0)'; h2.fillRect(x0, top, w, hh);
    const along = z.w >= z.h, tl = .82 * PPM, tw = .6 * PPM, lw = Math.max(1, PPM * .07);
    [g, h2].forEach((c, ci) => { c.save(); c.beginPath(); c.rect(x0, top, w, hh); c.clip();
      /* 每一塊石板自己的深淺和光滑度 */
      const RT = JY.rng(z.x * 31 + z.y * 7 | 0);
      if (along) { for (let y = top, r = 0; y < top + hh; y += tw, r++) for (let x = x0 + (r % 2) * tl / 2 - tl; x < x0 + w; x += tl) { const q = RT(); c.fillStyle = ci ? 'rgb(' + (166 + q * 22 | 0) + ',' + ((snow ? 180 : 86) + q * 70 | 0) + ',0)' : (q < .5 ? 'rgba(60,50,40,' + (q * .16).toFixed(3) + ')' : 'rgba(255,250,240,' + ((q - .5) * .2).toFixed(3) + ')'); c.fillRect(x, y, tl, tw); } }
      else { for (let x = x0, r = 0; x < x0 + w; x += tw, r++) for (let y = top + (r % 2) * tl / 2 - tl; y < top + hh; y += tl) { const q = RT(); c.fillStyle = ci ? 'rgb(' + (166 + q * 22 | 0) + ',' + ((snow ? 180 : 86) + q * 70 | 0) + ',0)' : (q < .5 ? 'rgba(60,50,40,' + (q * .16).toFixed(3) + ')' : 'rgba(255,250,240,' + ((q - .5) * .2).toFixed(3) + ')'); c.fillRect(x, y, tw, tl); } }
      c.strokeStyle = ci ? 'rgb(70,235,0)' : line; c.lineWidth = lw; c.beginPath();
      if (along) { for (let y = top, r = 0; y < top + hh; y += tw, r++) { c.moveTo(x0, y); c.lineTo(x0 + w, y); for (let x = x0 + (r % 2) * tl / 2; x < x0 + w; x += tl) { c.moveTo(x, y); c.lineTo(x, y + tw); } } }
      else { for (let x = x0, r = 0; x < x0 + w; x += tw, r++) { c.moveTo(x, top); c.lineTo(x, top + hh); for (let y = top + (r % 2) * tl / 2; y < top + hh; y += tl) { c.moveTo(x, y); c.lineTo(x + tw, y); } } }
      c.stroke(); c.restore(); }); });
  /* 西岸花壇：春花／秋葉 */
  const fz = ZN.west_seasonal_garden; if (fz) { g.fillStyle = snow ? '#dfe3e2' : '#5c4430'; g.fillRect(X(fz.x), Y(fz.y + fz.h), fz.w * PPM, fz.h * PPM);
    const FC = [['#f0b7c9', '#ffffff', '#e59ab4'], ['#8fa9d8', '#b59ad6', '#e8e4a8'], ['#c9702c', '#c99a31', '#a3452a'], ['#ffffff', '#e8eef2', '#c9d6dc']][se];
    for (let i = 0; i < 900; i++) { g.fillStyle = FC[R2() * 3 | 0]; const r = (.12 + R2() * .18) * PPM; g.beginPath(); g.arc(X(fz.x + .3 + R2() * (fz.w - .6)), Y(fz.y + .3 + R2() * (fz.h - .6)), r, 0, 6.3); g.fill(); } }
  /* 河岸：石頭砌的邊 */
  g.fillStyle = snow ? '#d9dee0' : '#8f8778'; g.fillRect(0, Y(GY1), W, 1.4 * PPM); h2.fillStyle = 'rgb(190,140,0)'; h2.fillRect(0, Y(GY1), W, 1.4 * PPM);
  for (let x = 0; x < 200; x += 1.1) { const q = R2(); g.fillStyle = q < .5 ? (snow ? '#c7ced2' : '#7c7466') : (snow ? '#eef1f2' : '#a0988a'); g.fillRect(X(x), Y(GY1) + R2() * .5 * PPM, .9 * PPM, .7 * PPM); h2.fillStyle = 'rgb(60,230,0)'; h2.fillRect(X(x) - 1, Y(GY1), Math.max(1, PPM * .08), 1.4 * PPM); }
  gtex.needsUpdate = true; gtex2.needsUpdate = true;
}
paintGround(clock.read().season);
{ const m = new T.Mesh(new T.PlaneGeometry(200, GY1).rotateX(-Math.PI / 2), CR.surface(new T.MeshStandardMaterial({ map: gtex, roughnessMap: gtex2, bumpMap: gtex2, bumpScale: 1.4, roughness: 1, metalness: 0, envMapIntensity: .9, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), 'ground'));
  m.position.set(pu(100), GND + .03, pz(GY1 / 2)); m.receiveShadow = true; m.frustumCulled = false; grp.add(m); }

/* ================= 月台（x 16–58、y 46–54）與站名 ================= */
{ pbox(16, 46, 42, 8, GND, -.55, 0xcfc5ae); pbox(16, 46.05, 42, .5, -.55, -.53, 0xd9b45a); pbox(16, 45.9, 42, .2, GND - .1, -.5, 0xa89e8a);
  for (let x = 17; x < 58; x += 1.5) pbox(x, 46.7, 1.4, 7.2, -.55, -.54, (x | 0) % 2 ? 0xd6ccb6 : 0xcabfa6);
  /* 雨棚：木柱、青瓦屋頂，屋簷下掛燈籠 */
  [24, 34, 44, 54].forEach(x => { P3.push(G.box(.26, 3.6, .26, TIMBER, pu(x), -.55 + 1.8, pz(51.5)), G.box(.4, .3, .4, STONE, pu(x), -.55 + .15, pz(51.5))); lan(pu(x), 2.55, pz(49.4), .26, 1, true); });
  roof(7.6, 1.5, 34.4, SLATE[0], pu(39), 3.05, pz(50.6), true); pbox(22, 47, 34, 7.2, 2.9, 3.08, TIMBER2); [24, 34, 44, 54].forEach(x => kit.beam(B, pu(x), 2.2, pz(51.5), pu(x), 2.9, pz(49.2), .12, .16, DK));
  [[29, 52.4], [47, 52.4]].forEach(p => { pbox(p[0] - 1.4, p[1] - .25, 2.8, .5, -.55 + .38, -.55 + .48, 0x9a6b44); pbox(p[0] - 1.4, p[1] + .2, 2.8, .1, -.55 + .45, -.55 + 1.0, 0x8a5f3c); [-1.2, 1.2].forEach(d => pbox(p[0] + d - .06, p[1] - .2, .12, .4, -.55, -.55 + .4, 0x3a2618)); });
  sign('燈籠渡口', 38, 47.2, 1.65, 4.2, 's', { bg: '#1c2a30', rim: '#e9c27a' }); [36, 40].forEach(x => P3.push(G.cyl(.07, .07, 2.4, 6, 0x2a1a10, pu(x), -.55 + 1.2, pz(47.25))));
  sign('夜航　往空白站', 52, 53.2, 2.4, 3.6, 's', { bg: '#2a1a10' }); LM.bar(20, 50, 56, 50, 7, .8);
}

/* ================= 跨軌天橋（x 6–12、y 30–58）：南北兩頭樓梯，中間跨過鐵軌 ================= */
const FB = { top: 6.0, a0: 30.5, a1: 37.5, b0: 48.5, b1: 55.5 };
const fbH = y => y < FB.a0 ? GND : y < FB.a1 ? GND + (y - FB.a0) / (FB.a1 - FB.a0) * (FB.top - GND) : y <= FB.b0 ? FB.top : y < FB.b1 ? FB.top - (y - FB.b0) / (FB.b1 - FB.b0) * (FB.top - GND) : GND;
{ const n = 14, run = (FB.a1 - FB.a0) / n;
  for (let k = 0; k < n; k++) { const top = GND + (k + 1) * (FB.top - GND) / n; pbox(6.3, FB.a0 + k * run - .04, 5.4, run + .08, top - .12, top, WOOD[k % 3]); pbox(6.3, FB.b1 - (k + 1) * run - .04, 5.4, run + .08, top - .12, top, WOOD[(k + 1) % 3]); }
  /* 樓梯是鏤空的：兩側斜樑托著踏板，中間幾根柱子 */
  [6.5, 9, 11.5].forEach(x => { kit.beam(B, pu(x), GND - .1, pz(FB.a0 - .2), pu(x), FB.top - .3, pz(FB.a1), .2, .34, DK); kit.beam(B, pu(x), GND - .1, pz(FB.b1 + .2), pu(x), FB.top - .3, pz(FB.b0), .2, .34, DK); });
  [6.5, 11.5].forEach(x => [[FB.a0 + 3.5, .5], [FB.b1 - 3.5, .5]].forEach(q => P3.push(G.box(.3, (FB.top - GND) * q[1], .3, TIMBER, pu(x), GND + (FB.top - GND) * q[1] / 2 - .2, pz(q[0])))));
  pbox(6.1, FB.a1, 5.8, FB.b0 - FB.a1, FB.top - .35, FB.top, WOOD[0]); pbox(6.1, FB.a1, 5.8, FB.b0 - FB.a1, FB.top - .7, FB.top - .35, TIMBER);
  [[6.3, FB.a1], [11.7, FB.a1], [6.3, FB.b0], [11.7, FB.b0]].forEach(p => P3.push(G.box(.5, FB.top - .7 - GND, .5, TIMBER, pu(p[0]), (FB.top - .7 + GND) / 2, pz(p[1]))));
  [6.25, 11.75].forEach(x => { rail(x, FB.a0, GND, x, FB.a1, FB.top, 1.05, 1); rail(x, FB.a1, FB.top, x, FB.b0, FB.top, 1.05, 1.5); rail(x, FB.b0, FB.top, x, FB.b1, GND, 1.05, 1); });
  /* 橋上加一個小屋頂，雨天也能過 */
  [[6.4, FB.a1 + .3], [11.6, FB.a1 + .3], [6.4, FB.b0 - .3], [11.6, FB.b0 - .3]].forEach(p => P3.push(G.cyl(.1, .1, 2.6, 6, 0x3a2618, pu(p[0]), FB.top + 1.3, pz(p[1]))));
  roof(7, 1.3, 12.4, SLATE[1], pu(9), FB.top + 2.55, pz(43), false); lan(pu(9), FB.top + 2.1, pz(40), .3, 0, true); lan(pu(9), FB.top + 2.1, pz(46), .3, 0, true);
  sign('跨軌天橋', 9, FB.a0 - .2, 1.2, 2.6, 's');
}

/* ================= 夜市：北排三攤（茶攤、紙燈攤、熱食攤），南排六攤；中間是夜市街 ================= */
const AWN = [0xcdbf9f, 0x8f5f52, 0x3d4b63, 0x6f5c86];
const GOODS = [], GCOL = [0xc9a15a, 0xe8dcc0, 0x8a5a3c, 0x7a8f86, 0x7a5a9a, 0xb5564a];
function stall(x0, x1, yb, yf, k, name, awn, bare) {
  /* 一個攤位拆成幾間小鋪，各有各的屋頂和布篷，招牌掛在中間那間 */
  const n = Math.max(1, Math.round((x1 - x0) / 6)), bw = (x1 - x0) / n;
  for (let b = 0; b < n; b++) booth(x0 + b * bw + (b ? .15 : 0), x0 + (b + 1) * bw - (b < n - 1 ? .15 : 0), yb, yf, k + b, awn, bare, b === (n >> 1) ? name : null);
}
/* 一間小鋪：石基座、木柱樑、灰泥牆與腰板、紙窗、瓦頂，前面一片帆布篷和短布簾 */
function booth(x0, x1, yb, yf, k, awn, bare, name) {
  const s = Math.sign(yf - yb), d = Math.abs(yf - yb), w = x1 - x0, cx = (x0 + x1) / 2, at = f => yb + s * f, A = awn != null ? awn : AWN[k % 3], wall = PLASTER[k % 3], Y = GND;
  P3.push(G.box(w, .28, d, STONE, pu(cx), Y + .14, pz(at(d / 2))));
  P3.push(G.box(w, 1.0, .22, TIMBER2, pu(cx), Y + .78, pz(at(.14))), G.box(w, 1.9, .16, wall, pu(cx), Y + 2.2, pz(at(.14))), G.box(w + .1, .2, .3, TIMBER, pu(cx), Y + 3.18, pz(at(.14))));
  [x0 + .12, x1 - .12].forEach(x => { P3.push(G.box(.2, 1.0, d * .62, TIMBER2, pu(x), Y + .78, pz(at(d * .31))), G.box(.14, 1.9, d * .3, wall, pu(x), Y + 2.2, pz(at(d * .15))), G.box(.16, .16, d - .3, TIMBER, pu(x), Y + 3.18, pz(at(d / 2))));
    for (let f = .36; f < .62; f += .065) P3.push(G.box(.07, 1.9, .07, TIMBER, pu(x), Y + 2.2, pz(at(d * f)))); });
  [x0 + .16, x1 - .16].forEach(x => [.14, d * .62, d - .3].forEach(f => P3.push(G.box(.2, 3.0, .2, TIMBER, pu(x), Y + 1.78, pz(at(f))))));
  P3.push(G.box(w, .2, .22, TIMBER, pu(cx), Y + 3.18, pz(at(d - .3))));
  lattice(cx, Y + 2.3, at(.27), Math.min(w - 1.6, 3.4), 1.1, s > 0 ? 'n' : 's');
  P3.push(G.box(w - 1.0, .08, .5, TIMBER2, pu(cx), Y + 1.36, pz(at(.5))));
  P3.push(G.box(w - .6, .95, .7, TIMBER2, pu(cx), Y + .75, pz(at(d - 1.2))), G.box(w - .4, .09, .96, 0x6a4c34, pu(cx), Y + 1.27, pz(at(d - 1.2))));
  for (let x = x0 + .7; x < x1 - .6; x += .9) P3.push(G.box(.06, .8, .04, TIMBER, pu(x), Y + .75, pz(at(d - .84))));
  roof(d + 1.3, 1.7, w + .5, SLATE[k % 4], pu(cx), Y + 3.28, pz(at(d / 2)), true);
  P3.push(G.box(w + .1, .06, 1.9, A, pu(cx), Y + 2.86, pz(at(d + .5)), -s * .34, 0, 0));
  const m = Math.max(3, Math.round(w / .9)); for (let i = 0; i < m; i++) P3.push(G.box(w / m - .04, .3 + (i % 2) * .08, .03, A, pu(x0 + (i + .5) * w / m), Y + 2.38 - (i % 2) * .04, pz(at(d + 1.38))));
  [x0 + .1, x1 - .1].forEach(x => kit.beam(B, pu(x), Y + 3.1, pz(at(d - .3)), pu(x), Y + 2.55, pz(at(d + 1.38)), .06, .06, DK));
  if (bare) return;
  for (let x = x0 + 1.2; x < x1 - .6; x += 2.3) lan(pu(x), Y + 2.02, pz(at(d + 1.0)), .19, null, true);
  lan(pu(cx), Y + 2.62, pz(at(d * .42)), .24, 2, true); LM.bar(x0 + 1, at(d - 2.4), x1 - 1, at(d - 2.4), 5.2, .4); LM.bar(x0 + 1, at(1.2), x1 - 1, at(1.2), 4.2, .45);
  /* 櫃台上和架上的貨：一罐一罐、一包一包 */
  for (let x = x0 + .8; x < x1 - .7; x += .55 + R() * .4) GOODS.push({ x: pu(x), y: Y + 1.42, z: pz(at(d - 1.2 + (R() - .5) * .5)), s: .13 + R() * .1, sy: .12 + R() * .16, c: C(GCOL[R() * GCOL.length | 0]) });
  for (let x = x0 + .9; x < x1 - .8; x += .5 + R() * .3) GOODS.push({ x: pu(x), y: Y + 1.5, z: pz(at(.5)), s: .11 + R() * .07, sy: .14 + R() * .12, c: C(GCOL[R() * GCOL.length | 0]) });
  if (name) sign(name, cx, at(d + .02), Y + 3.6, Math.min(3.6, w * .7), s > 0 ? 'n' : 's');
}
[[17, 35, '茶攤'], [37, 55, '紙燈攤'], [57, 75, '熱食攤']].forEach((p, k) => stall(p[0], p[1], 35.6, 28.4, k, p[2]));
['糖畫', '燈謎', '豆花', '竹編', '戲偶小舖', '煎餅'].forEach((nm, k) => stall(16.5 + k * 10, 25.5 + k * 10, 8.4, 15.6, k + 1, nm));
/* 夜市街的燈籠串：兩排攤子之間拉線 */
const WIRE = [];
{ const sag = (a, b, n, drop, k) => { for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, f = t => -drop * 4 * t * (1 - t); WIRE.push(mix(a[0], b[0], t0), mix(a[1], b[1], t0) + f(t0), mix(a[2], b[2], t0), mix(a[0], b[0], t1), mix(a[1], b[1], t1) + f(t1), mix(a[2], b[2], t1)); if (i) lan(mix(a[0], b[0], t0), mix(a[1], b[1], t0) + f(t0) - .28, mix(a[2], b[2], t0), .17, k); } };
  for (let x = 20; x <= 72; x += 8) sag([pu(x), GND + 5.5, pz(27.6)], [pu(x + 4), GND + 5.5, pz(16.4)], 7, .8, (x / 8 | 0) % 3);
  sag([pu(17), GND + 6.2, pz(22)], [pu(75), GND + 6.2, pz(22)], 26, 1.0, 1);
  for (let x = 20; x <= 76; x += 8) [27.6, 16.4].forEach((y, j) => P3.push(G.cyl(.07, .09, 2.4, 6, TIMBER, pu(x + (j ? 4 : 0)), GND + 4.4, pz(y)))); }

/* ================= 投影大燈（中心 x 100、y 17，直徑 8 公尺）與維護小平台 ================= */
{ deck(92, 12, 16, 10, -.75, 0); const lx = pu(100), lz = pz(17), Pp = [];
  Pp.push(G.cyl(4, 4.2, .6, 32, 0xb9ad96, lx, GND + .3, lz), G.cyl(3.3, 3.5, .5, 32, 0x8f8572, lx, GND + .85, lz), G.cyl(2.2, 2.4, .9, 24, 0x5a4a3a, lx, GND + 1.5, lz));
  Pp.push(G.box(.35, 2.4, .5, 0x3a3028, lx - 1.75, GND + 2.8, lz), G.box(.35, 2.4, .5, 0x3a3028, lx + 1.75, GND + 2.8, lz));
  Pp.push(G.cyl(1.45, 1.55, 3.4, 24, 0x8a6a2a, lx, F.lampY, lz + .2, Math.PI / 2), G.cyl(1.7, 1.45, .5, 24, 0xc49a42, lx, F.lampY, lz - 1.55, Math.PI / 2), G.cyl(1.2, 1.45, .5, 24, 0x6a5020, lx, F.lampY, lz + 2.05, Math.PI / 2));
  [-.6, .4, 1.2].forEach(dz => Pp.push(G.cyl(1.5, 1.5, .12, 24, 0xd9b46a, lx, F.lampY, lz + dz, Math.PI / 2)));
  Pp.push(G.cyl(.32, .42, .9, 10, 0x6a5020, lx, F.lampY + 1.85, lz + .6), G.cyl(.45, .3, .2, 10, 0x3a3028, lx, F.lampY + 2.35, lz + .6));
  const m = new T.Mesh(G.merge(Pp), kit.mSteel); m.castShadow = true; m.receiveShadow = true; grp.add(m);
  F.lens = new T.MeshBasicMaterial({ color: hdr(7, 4.2, 1.7) }); const face = new T.Mesh(new T.CircleGeometry(1.32, 28).rotateY(Math.PI), F.lens); face.position.set(lx, F.lampY, lz - 1.82); grp.add(face);
  F.halo = G.glows([lx, F.lampY, lz - 2.1], 3, 1.7, .7, 7); grp.add(F.halo); F.lampPos = new T.Vector3(lx, 2.6, pz(31));   // 照亮列車朝南的那一面，不要把燈旁的人照到過曝
  rail(92.2, 12.2, -.75, 108, 12.2, -.75, .9, 2); sign('投影大燈', 100, 12.0, GND + 1.4, 2.4, 's');
  /* 光束：從燈口張成一把扇子打到長幕上，很淡，看得到灰塵 */
  const ax = lx, ay = F.lampY, az = lz - 1.9, c = [[pu(40), F.y0], [pu(160), F.y0], [pu(160), F.y0 + F.H], [pu(40), F.y0 + F.H]], pos = [], tt = [];
  for (let i = 0; i < 4; i++) { const p = c[i], q = c[(i + 1) % 4]; pos.push(ax, ay, az, p[0], p[1], ZS + .3, q[0], q[1], ZS + .3); tt.push(0, 1, 1); }
  const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); bg.setAttribute('t', new T.Float32BufferAttribute(tt, 1));
  F.beam = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { uK: { value: 0 }, uTime: U.uTime },
    vertexShader: `attribute float t; varying float vT; varying vec3 vP; void main(){ vT=t; vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform float uK,uTime; varying float vT; varying vec3 vP; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){ float dust=.7+.3*h(floor(vP.xz*.8+vec2(uTime*.3,0.))); float a=uK*.034*smoothstep(0.,.3,vT)*(1.-.6*vT)*dust; gl_FragColor=vec4(vec3(1.,.72,.38)*a,1.); }` });
  const bm = new T.Mesh(bg, F.beam); bm.frustumCulled = false; bm.renderOrder = 3; grp.add(bm); world.hideInMirror.push(bm); }

/* ================= 長幕的架子、後台走道、兩側上下通道、偶具房 ================= */
{ const top = F.y0 + F.H;
  for (let x = 40; x <= 160.1; x += 12) { kit.beam(B, pu(x), -7, ZS - .45, pu(x), top + 1.6, ZS - .45, .42, .42, DK); kit.beam(B, pu(x), top - 6, ZS - .6, pu(x), -.85, pz(101.5), .3, .3, DK); }
  kit.beam(B, pu(39), top + .1, ZS - .45, pu(161), top + .1, ZS - .45, .5, .5, DK); kit.beam(B, pu(39), F.y0 - .1, ZS - .45, pu(161), F.y0 - .1, ZS - .45, .4, .4, DK); kit.beam(B, pu(39), top - 6, ZS - .6, pu(161), top - 6, ZS - .6, .26, .26, DK);
  roof(3.6, 1.5, F.half * 2 + 5, SLATE[1], F.u, top + .5, ZS, true); P3.push(G.box(F.half * 2 + 5, .18, .18, 0xcfa24a, F.u, top + 2.06, ZS));
  for (let x = 46; x < 160; x += 12) lan(pu(x), top - 1.4, ZS + 1.1, .42, 1, true);
  deck(36, 98, 128, 5, -.85); deck(36, 90, 4, 8, -.85); deck(160, 90, 4, 8, -.85); deck(22, 100, 14, 5, -.85);
  rail(36, 102.85, -.85, 164, 102.85, -.85, 1, 3);
  /* 偶具房：架在水上的小屋，門朝東接後台 */
  deck(8, 100, 14, 12, -.75, 4);
  pbox(9, 101, 12, 10, -.75, 3.1, PLASTER[1]); pbox(8.95, 100.95, 12.1, 10.1, -.75, .2, TIMBER2); pbox(8.7, 100.7, 12.6, 10.6, 3.1, 3.35, TIMBER); lattice(13, 1.5, 100.93, 2.6, 1.2, 's'); lattice(17.4, 1.5, 100.93, 2.6, 1.2, 's');
  roof(11.6, 2.6, 13, SLATE[0], pu(15), 3.35, pz(106), true);
  pbox(20.9, 101.6, .25, 2.8, -.75, 1.6, 0x4a2a1a); sign('偶具房', 21.15, 108.6, 2.0, 2.4, 'e', { bg: '#5a1f1a' }); lan(pu(21.6), 1.9, pz(103.8), .3, 1, true);
  HALO.push(pu(15), 1.3, pz(100.9), pu(11), 1.3, pz(100.9)); sign('皮影長幕', 36.1, 94.5, .6, 2.6, 'w'); }

/* ================= 燈籠橋（x 23–31、y 62–103）：晚上亮燈 ================= */
{ deck(23, 62, 8, 41, -.75, 5); [23.25, 30.75].forEach(x => { rail(x, 62, -.75, x, 103, -.75, 1, 2);
    for (let y = 64; y < 103; y += 4) { kit.beam(B, pu(x), -.75, pz(y), pu(x), 1.9, pz(y), .16, .16, DK); kit.beam(B, pu(x), 1.9, pz(y), pu(x + (x < 27 ? .7 : -.7)), 1.9, pz(y), .08, .08, DK); lan(pu(x + (x < 27 ? .7 : -.7)), 1.5, pz(y), .22, 1, true); } });
  sign('燈籠橋', 27, 62.3, 2.35, 2.6, 's', { bg: '#5a1f1a' }); [23.4, 30.6].forEach(x => P3.push(G.cyl(.14, .14, 3.4, 6, 0x5a1f1a, pu(x), .9, pz(62.3)))); pbox(23.2, 62.15, 7.6, .3, 2.45, 2.75, 0x5a1f1a); }

/* ================= 水上看台（x 56–142、y 71–80）：低矮的長凳，不擋光；北邊接看戲船 ================= */
const BENCH = [];
{ deck(56, 71, 86, 9, -.85); deck(58, 62, 4, 9, -.85); deck(136, 62, 4, 9, -.85); deck(60, 79.5, 76, 4.5, -.9, 5);
  for (const y of [72.6, 74.6, 76.6, 78.4]) for (let x = 59; x < 140; x += 4) { if (Math.abs(x + 1.5 - 99) < 3) continue; BENCH.push({ x: pu(x + 1.5), y: -.85, z: pz(y) }); }
  rail(56, 71.15, -.85, 58, 71.15, -.85, .8, 2); rail(62, 71.15, -.85, 136, 71.15, -.85, .8, 4); rail(140, 71.15, -.85, 142, 71.15, -.85, .8, 2);
  sign('水上看台', 60, 70.9, .6, 2.4, 's'); }
/* 看戲船、碼頭的渡船：頭朝北 */
const BOATS = [];
{ for (let k = 0; k < 6; k++) BOATS.push({ x: pu(64 + k * 14.4), y: WY - .22, z: pz(86.6), ry: Math.PI / 2, s: 1.05, c: C(0xffffff) });
  deck(164, 71, 26, 7, -.85); deck(173, 62, 6, 9, -.85); [167, 174, 181, 188].forEach(x => BOATS.push({ x: pu(x), y: WY - .22, z: pz(85.6), ry: Math.PI / 2 + (R() - .5) * .2, s: .95, c: C(0xffffff).multiplyScalar(.85) }));
  for (let x = 165; x < 190; x += 3.4) P3.push(G.cyl(.16, .16, 1.4, 6, 0x4a3424, pu(x), -.3, pz(77.7))); sign('碼頭', 177, 71.2, .7, 1.8, 's'); }

/* ================= 渡口屋（x 181–194、y 48–58），門朝西 ================= */
{ pbox(181, 48, 13, 10, GND, 2.9, PLASTER[0]); pbox(180.95, 47.95, 13.1, 10.1, GND, GND + 1.0, TIMBER2); pbox(180.7, 47.7, 13.6, 10.6, 2.9, 3.15, TIMBER); roof(14.2, 2.4, 11.2, SLATE[3], pu(187.5), 3.15, pz(53), false);
  lattice(180.93, GND + 2.0, 49.9, 2.0, 1.2, 'w'); lattice(180.93, GND + 2.0, 56.4, 2.0, 1.2, 'w'); lattice(187.5, GND + 2.0, 47.93, 4.4, 1.2, 's');
  pbox(180.85, 51.8, .25, 2.4, GND, 1.3, 0x4a2a1a); sign('渡口屋', 180.8, 55.6, 1.9, 2.2, 'w', { bg: '#5a1f1a' }); lan(pu(180.3), 1.7, pz(50.9), .3, 1, true); lan(pu(180.3), 1.7, pz(57), .3, 1, true);
  HALO.push(pu(181), 1.1, pz(49.5), pu(181), 1.1, pz(56.5)); }

/* ================= 放紙燈河階（x 150–166、y 59–68）：一階一階走到水邊 ================= */
const stepH = y => y < 61 ? GND : y < 66 ? GND - (y - 61) / 5 * .38 : GND - .4;
{ for (let y = 61; y < 66; y += 1) pbox(150, y, 16, 1, GND - 1.4, stepH(y + .5), 0xc8bca4); pbox(150, 66, 16, 2, GND - 1.6, GND - .4, 0x8a857a);
  [150.2, 165.8].forEach(x => rail(x, 61, GND, x, 68, GND - .4, .9, 1.4));
  /* 紙燈架：一層一層擺著還沒放的紙燈 */
  pbox(151, 59.4, 3, .6, GND, GND + 1.6, 0x6b4a2a); for (let k = 0; k < 4; k++) for (let j = 0; j < 2; j++) lan(pu(151.5 + k * .66), GND + .55 + j * .62, pz(59.1), .2, (k + j) % 3, false);
  sign('放紙燈', 158, 58.8, GND + 2.0, 2.4, 's'); [156.6, 159.4].forEach(x => P3.push(G.cyl(.07, .07, 2.2, 6, 0x2a1a10, pu(x), GND + 1.1, pz(58.85)))); }

/* ================= 路燈：北岸步道沿河一排、南側步道一排 ================= */
const POLES = [];
{ for (let x = 14; x < 196; x += 12) { if ((x > 21 && x < 33) || (x > 56 && x < 64) || (x > 134 && x < 142) || (x > 148 && x < 168) || (x > 171 && x < 181)) continue; POLES.push({ x: pu(x), y: GND, z: pz(62.3), ry: 0 }); lan(pu(x), GND + 4.12, pz(62.3) + .7, .16, 0, true); }
  for (let x = 16; x < 196; x += 14) { if (x > 90 && x < 112) continue; POLES.push({ x: pu(x), y: GND, z: pz(4.6), ry: Math.PI }); lan(pu(x), GND + 4.12, pz(4.6) - .7, .16, 0, true); } }

/* ================= 夏季涼席與冰攤（只有夏天擺出來） ================= */
const summer = new T.Group(); grp.add(summer);
{ const S = [];
  [[136, 25, 0xb5564a], [150, 26, 0xd9b56a], [164, 25, 0x5f7f9a], [142, 16, 0xd9b56a], [156, 17, 0xb5564a], [168, 15.5, 0x7fa39a]].forEach(p => {
    S.push(G.cyl(.06, .06, 2.6, 6, 0xf6efe0, pu(p[0]), GND + 1.3, pz(p[1])), G.paint(G.tf(new T.ConeGeometry(1.9, .7, 12), pu(p[0]), GND + 2.6, pz(p[1])), p[2]));
    S.push(G.box(.8, .25, 2, 0xf6efe0, pu(p[0] + 1.6), GND + .3, pz(p[1] - .3)), G.box(.8, .5, .3, 0xf6efe0, pu(p[0] + 1.6), GND + .55, pz(p[1] + .7), .5, 0, 0)); });
  [[133, 20], [147, 20.5], [161, 20]].forEach(p => S.push(G.box(5, .05, 3.2, 0xd9c08a, pu(p[0] + 2.5), GND + .05, pz(p[1]))));
  const s0 = P3.length, r0 = RF3.length, g0 = GL3.length; stall(176, 190, 23, 12, 0, null, 0x5f7f9a, true); for (const g of P3.splice(s0)) S.push(g);
  { const rm = new T.Mesh(G.merge(RF3.splice(r0)), CR.mRoof); rm.castShadow = true; rm.frustumCulled = false; summer.add(rm); F.paperS = new T.MeshBasicMaterial({ vertexColors: true }); const gm = new T.Mesh(G.merge(GL3.splice(g0)), F.paperS); gm.frustumCulled = false; summer.add(gm); }
  const it = G.ctex(256, 256, g => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#5aa0d8'; g.lineWidth = 14; g.strokeRect(10, 10, 236, 236); g.fillStyle = '#d0342c'; g.font = '900 170px "Noto Serif TC","Noto Serif CJK TC",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('冰', 128, 140); });
  const ic = new T.Mesh(new T.PlaneGeometry(1.6, 1.6), new T.MeshStandardMaterial({ map: it, emissiveMap: it, emissive: 0xffffff, emissiveIntensity: .25, roughness: .7 })); ic.position.set(pu(183), GND + 2.3, pz(11.95)); summer.add(ic);
  const m = new T.Mesh(G.merge(S), CR.mWall); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; summer.add(m); }

/* ================= 樹：位置照圖，避開步道與光束中軸；顏色跟著季節 ================= */
const TREES = [[4, 60.5, 1, 1], [9.5, 62.5, .9, 1], [14.5, 60, .8, 1], [2.5, 55, 1.1, 1], [3, 24, 1.3, 0], [3.5, 13, 1.2, 0], [2.6, 33, 1, 0],
  [80, 31, 1, 0], [86, 35, .9, 0], [114, 31, 1.1, 0], [124, 35, 1, 0], [138, 34, 1.15, 0], [152, 33.5, 1, 0], [166, 34.5, 1.2, 0], [182, 33, 1, 0], [195, 30, 1.3, 0], [197, 17, 1.1, 0], [196, 3, 1, 0], [120, 2, .9, 0], [70, 2.2, 1, 0],
  [186, 63.5, 1.1, 2], [191.5, 64, 1, 2], [196.5, 62.5, 1.15, 2], [198.5, 58, 1, 2]];
const BUSH = []; for (let x = 34; x < 190; x += 3.1 + R() * 2.2) { if ((x > 55 && x < 64) || (x > 95 && x < 105) || (x > 133 && x < 142) || (x > 148 && x < 168) || (x > 171 && x < 181)) continue; BUSH.push([x, 63.2 + R() * 1.8, .45 + R() * .3]); }
const trunkL = [], blobL = [], treeIdx = [];
TREES.forEach(t => { const x = pu(t[0]), z = pz(t[1]), s = t[2] * 1.12; trunkL.push({ x, y: GND, z, sx: s, sy: s, sz: s, ry: R() * 6, c: C(0x4a3626) });
  [[0, 3.9, 0, 2.0], [1.35, 3.3, .5, 1.5], [-1.25, 3.4, -.4, 1.6], [.2, 4.9, -.3, 1.5], [-.5, 3.2, 1.15, 1.3], [.6, 3.5, -1.25, 1.3]].forEach(b => { treeIdx.push(t[3]); blobL.push({ x: x + b[0] * s, y: GND + b[1] * s, z: z + b[2] * s, s: b[3] * s, ry: R() * 6, c: C(0xffffff) }); }); });
BUSH.forEach(b => { treeIdx.push(3); blobL.push({ x: pu(b[0]), y: GND + b[2] * .6, z: pz(b[1]), s: b[2] * 1.4, sy: b[2], ry: R() * 6, c: C(0xffffff) }); });
const trunkM = kit.inst(CR.trunk(), CR.mWall, trunkL, true); grp.add(trunkM);
const blobM = kit.inst(CR.canopy(), CR.mLeaf, blobL, true); grp.add(blobM);
const SEASON_TREE = [[0x86ad6a, 0xe6b2c0, 0x90b674, 0x78a45e], [0x47793f, 0x548546, 0x3b6c3e, 0x43743c], [0xc0822f, 0xa5452b, 0xc49a40, 0x957538], [0xdfe6e8, 0xe8ecee, 0xd6dfe2, 0xcfd8dc]];
function paintTrees(se) { const pal4 = SEASON_TREE[se], c = new T.Color(); blobL.forEach((b, i) => { c.set(pal4[treeIdx[i]]); c.multiplyScalar(.88 + ((i * 37) % 11) / 45); blobM.setColorAt(i, c); }); blobM.instanceColor.needsUpdate = true; }

/* ================= 人：Q 版黏土小人。誰在場跟著時段（早上備貨、下午排練、晚上看戲） ================= */
const PEOPLE = [], CL = CR.CLOTH;
const who = (x, y, h, when, ry, s) => PEOPLE.push({ x: pu(x), y: h, z: pz(y), when, s: s || (.92 + R() * .16), c: CL[R() * CL.length | 0], ry: ry == null ? R() * 6.28 : ry, ph: R() * 6 });
const DAYP = [1, 2, 3, 4], EVE = [4], BACK = [3, 4], DAWN = [5, 0];
[26, 46, 66].forEach(x => who(x + (R() - .5) * 3, 31.2, GND + .28, DAYP, 0));                                           // 北排攤主，面朝街
[21, 31, 41, 51, 61, 71].forEach(x => who(x + (R() - .5) * 2, 12.8, GND + .28, DAYP, Math.PI));                          // 南排攤主
for (let k = 0; k < 12; k++) { const up = R() < .5; who(18 + R() * 56, up ? 26.2 + R() * .8 : 17 + R() * .8, GND, EVE, up ? Math.PI : 0); }   // 站在攤子前面挑東西的人
for (let k = 0; k < 6; k++) who(20 + R() * 170, 63.2 + R() * .8, GND, DAYP, Math.PI + (R() - .5) * .8);                   // 靠著河岸看河的人
BENCH.forEach(b => { if (R() < .55) PEOPLE.push({ x: b.x + (R() - .5) * 1.6, y: -.85 + .17, z: b.z - .12, when: EVE, s: .9 + R() * .14, seat: 1, c: CL[R() * CL.length | 0], ry: Math.PI, ph: R() * 6 }); });   // 看台上的觀眾
BOATS.slice(0, 6).forEach(b => { for (let k = 0; k < 3; k++) PEOPLE.push({ x: b.x + (R() - .5) * 1.0, y: WY + .16, z: b.z + (k - 1) * 1.4, when: EVE, s: .88, seat: 1, c: CL[R() * CL.length | 0], ry: Math.PI, ph: R() * 6 }); });
for (let k = 0; k < 6; k++) who(44 + k * 20 + R() * 6, 100.5, -.85, BACK, 0);                                           // 後台的操偶人
[[156.6, 66.4], [159.3, 66.7]].forEach(p => PEOPLE.push({ x: pu(p[0]), y: GND - .4, z: pz(p[1]), when: EVE, s: .74, crouch: 1, c: CL[R() * CL.length | 0], ry: Math.PI + (R() - .5) * .5, ph: R() * 6 }));   // 蹲在河階放紙燈的孩子
/* 走動的人：沿著夜市街、河岸步道、月台來回走 */
const ROUTES = [[[18, 22.6], [74, 22.6]], [[74, 20.8], [18, 20.8]], [[14, 59.6], [148, 59.6]], [[192, 60.6], [40, 60.6]], [[19, 50.6], [56, 50.6]], [[30, 21.6], [70, 21.6]], [[110, 58.8], [16, 58.8]]];
const WALKN = [1, 3, 3, 5, TIER === 2 ? 14 : 8, 2], WALK = [];
const FIGS = [CR.figure(0, 0, CR.SCARF[0]), CR.figure(1, 0, CR.SCARF[1]), CR.figure(3, 0, 0), CR.figure(2, 0, CR.SCARF[2])], crowdS = FIGS.map(f => CR.crowd(f, 40));
const crowdT = [CR.figure(0, 1, CR.SCARF[0]), CR.figure(1, 1, CR.SCARF[3])].map(f => CR.crowd(f, 48)), crowdC = CR.crowd(CR.figure(1, 2, CR.SCARF[0]), 4);
crowdS.concat(crowdT, [crowdC]).forEach(c => grp.add(c.group));
function placePeople(per) { let n = 0; crowdS.concat(crowdT, [crowdC]).forEach(c => c.clear()); WALK.length = 0;
  PEOPLE.forEach(o => { if (!o.when.includes(per)) return; n++; if (TIER < 2 && o.seat && n % 3 === 0) return; const c = o.crouch ? crowdC : o.seat ? crowdT[n % 2] : crowdS[n % 4]; c.put(o.x, o.y, o.z, o.ry, o.s, o.c, o.ph, 0); });
  const RW = JY.rng(31 + per); for (let k = 0; k < WALKN[per]; k++) { const r = ROUTES[k % ROUTES.length], len = Math.hypot(r[1][0] - r[0][0], r[1][1] - r[0][1]), c = crowdS[k % 4], kid = RW() < .2, s = kid ? .72 : .92 + RW() * .16, sp = (kid ? 1.25 : .85) + RW() * .4, ph = RW() * 6;
    const i = c.put(0, GND, 0, 0, s, CL[RW() * CL.length | 0], ph, sp * 6.4 / s); if (i >= 0) WALK.push({ c, i, r, len, s, sp, off: RW() * len * 2, lat: (RW() - .5) * 1.2 }); }
  crowdS.concat(crowdT, [crowdC]).forEach(c => c.commit()); }

/* ================= 圖外：河的兩岸照舊延伸（南岸人家、北岸遠山燈火、河上的船） ================= */
{ const boxes = [], roofs = [], win = [], RC = SLATE, WC = [0xd9d0bc, 0xcfc4ae, 0xc4bba8, 0xb9b2a2];
  const house = (u, zl, w, d, hh, far) => { const y = H(u, zl) - .6, z = Zt(u) + zl, wc = C(WC[R() * 4 | 0]); boxes.push({ x: u, y: y + hh / 2, z, sx: w, sy: hh, sz: d, c: wc });
    roofs.push({ x: u, y: y + hh, z, sx: w * 1.16, sy: 1.6 + R() * 1.6, sz: d * 1.12, c: C(RC[R() * 4 | 0]) });
    const n = far ? 1 : 1 + (R() * 3 | 0); for (let k = 0; k < n; k++) win.push(u + (R() - .5) * w * .7, y + 1.6 + (R() * (hh - 2.4)), z + (zl > 0 ? -d / 2 - .1 : d / 2 + .1)); };
  [[52, 13], [66, 15], [84, 17], [106, 21], [136, 26], [172, 34]].forEach((row, k) => { for (let u = 300 + R() * 10; u < 1340; u += row[1] * (1 + R() * .5) / (QN > .5 ? 1 : 1.7)) house(u, row[0] + (R() - .5) * 6, 7 + R() * 5, 7 + R() * 4, 5.5 + R() * 6 + (R() < .12 ? 5 : 0), k > 3); });
  [[-392, 17], [-416, 22], [-448, 28]].forEach(row => { for (let u = 260 + R() * 10; u < 1360; u += row[1] * (1 + R() * .6) / (QN > .5 ? 1 : 1.7)) house(u, row[0] + (R() - .5) * 8, 7 + R() * 5, 7 + R() * 4, 5 + R() * 5, true); });
  grp.add(kit.inst(G.paint(new T.BoxGeometry(1, 1, 1), 0xffffff), CR.mWall, boxes, false)); grp.add(kit.inst(kit.roofGeo(1, 1, 1, 0xffffff), CR.mRoof, roofs, false));
  F.win = G.glows(win, 2.3, 1.25, .5, 3.4); grp.add(F.win);
  /* 圖外的河岸夜市：沿岸一路排過去，接到圖裡的夜市 */
  const st0 = [G.box(2.6, 1, 1.1, 0x4a3424, 0, .5, 0), G.box(2.7, .08, 1.3, 0x6b4a2a, 0, 1.04, 0)]; [[-1.4, -.9], [1.4, -.9], [-1.4, .9], [1.4, .9]].forEach(p => st0.push(G.cyl(.05, .05, 2.5, 5, 0x2a2018, p[0], 1.25, p[1])));
  for (let k = 0; k < 5; k++) st0.push(G.box(.62, .07, 2.3, k % 2 ? 0xcdbf9f : 0x8f5f52, -1.24 + k * .62, 2.62, 0, .16, 0, 0));
  const stalls = [];
  for (let u = 420; u < 1250; u += 9.5 / (QN > .5 ? 1 : 1.6)) { if (u > 684 && u < 916) continue; [[21.5, Math.PI], [34, 0]].forEach(rw => { if (R() < .22) return; const uu = u + (R() - .5) * 3; stalls.push({ x: uu, y: H(uu, rw[0]), z: Zt(uu) + rw[0], ry: rw[1] }); lan(uu + 1.1, H(uu, rw[0]) + 2.25, Zt(uu) + rw[0] + (rw[1] ? -1.25 : 1.25), .26, null, R() < .5); }); }
  grp.add(kit.inst(G.merge(st0), CR.mWall, stalls, false));
  /* 河上的船：避開圖裡的長幕、看台與碼頭 */
  const list = []; for (let a = 0; a < 21; a++) for (let b = 0; b < 7; b++) { if (R() > .62 * QN + .1) continue; const u = 660 + a * 14 + (R() - .5) * 8, zl = -(70 + b * 15 + (R() - .5) * 8); if (u > 690 && u < 910 && zl > -118) continue; BOATS.push({ x: u, y: WY - .22, z: Z0 + zl, ry: (R() - .5) * .9 + (R() < .5 ? 0 : Math.PI), s: .9 + R() * .35, c: C(0xffffff).multiplyScalar(.75 + R() * .5) }); }
  const farL = []; for (let k = 0; k < 150 * QN; k++) { const u = 200 + R() * 1200, zl = -(470 + R() * 260); farL.push(u, H(u, zl) + 1 + R() * 3, Zt(u) + zl); } F.far = G.glows(farL, 1.9, 1.1, .5, 4.5); grp.add(F.far); }
{ const s = new T.Shape(); s.moveTo(-3.3, 0); s.quadraticCurveTo(0, 1.35, 3.3, 0); s.quadraticCurveTo(0, -1.35, -3.3, 0);
  const hull = G.paint(new T.ExtrudeGeometry(s, { depth: .75, bevelEnabled: false, curveSegments: 8 }).rotateX(-Math.PI / 2), 0x3a271c);
  const inner = G.paint(G.tf(new T.ExtrudeGeometry(s, { depth: .1, bevelEnabled: false, curveSegments: 8 }).rotateX(-Math.PI / 2), 0, .68, 0, 0, 0, 0, .86, 1, .8), 0x5a4030);
  const can = G.paint(G.tf(new T.CylinderGeometry(.95, .95, 2.3, 10, 1, true, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2), -1.0, .7, 0), 0x6a5a48);
  const pole = G.cyl(.05, .05, 2.6, 5, 0x2a2018, 2.6, 2.0, 0);
  const m = kit.inst(G.merge([hull, inner, can, pole]), CR.mWall, BOATS, false); grp.add(m);
  BOATS.forEach(b => lan(b.x + Math.cos(b.ry) * 2.6, WY + 2.9, b.z - Math.sin(b.ry) * 2.6, .3, null, true)); }

/* ================= 河上的紙燈：沿岸那條水道，加上幕後的寬河面 ================= */
const FLOAT = { N: Math.round(420 * QN) };
{ const N = FLOAT.N, g = new T.InstancedBufferGeometry(), b = new T.BoxGeometry(.56, .5, .56); g.index = b.index; g.setAttribute('position', b.attributes.position); g.setAttribute('normal', b.attributes.normal); g.setAttribute('uv', b.attributes.uv);
  const o = new Float32Array(N * 4), c = new Float32Array(N * 3), PC = [[2.6, 1.25, .45], [2.5, .95, .3], [2.6, 1.6, .85], [2.2, 1.8, 1.3]];
  for (let i = 0; i < N; i++) { const ch = R() < .4, u = ch ? 640 + R() * 320 : 300 + R() * 1000, zl = ch ? -(23.6 + R() * 2.6) : -(108 + Math.pow(R(), 1.3) * 220); o[i * 4] = u; o[i * 4 + 1] = Z0 + zl; o[i * 4 + 2] = R(); o[i * 4 + 3] = .8 + R() * .7; const k = PC[R() < .08 ? 3 : R() * 3 | 0]; c[i * 3] = k[0]; c[i * 3 + 1] = k[1]; c[i * 3 + 2] = k[2]; }
  g.setAttribute('iOff', new T.InstancedBufferAttribute(o, 4)); g.setAttribute('iCol', new T.InstancedBufferAttribute(c, 3)); g.instanceCount = N; FLOAT.g = g;
  const m = new T.Mesh(g, new T.ShaderMaterial({ fog: false, uniforms: { uTime: U.uTime, uFogCol: U.uFogCol, uFogDen: U.uFogDen, uY: { value: WY } },
    vertexShader: `attribute vec4 iOff; attribute vec3 iCol; uniform float uTime,uFogDen,uY; varying vec3 vC; varying vec2 vUv; varying float vF,vTop;
void main(){ vUv=uv; vC=iCol; vTop=normal.y; float a=iOff.z*6.283+uTime*.07; vec3 p=position*iOff.w; p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz;
  float lane=step(-40.,iOff.y-${Z0.toFixed(2)}); float span=mix(1000.,320.,lane), x0=mix(300.,640.,lane);
  float x=x0+mod(iOff.x-x0-uTime*.22*(.5+iOff.z),span);
  p+=vec3(x+sin(uTime*.11+iOff.z*40.)*1.2,uY+.2*iOff.w+sin(uTime*1.3+iOff.z*30.)*.05,iOff.y+cos(uTime*.09+iOff.z*25.)*mix(2.,.5,lane));
  vec4 mv=modelViewMatrix*vec4(p,1.); float d=length(mv.xyz); vF=1.-exp(-d*d*uFogDen*uFogDen); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 uFogCol; varying vec3 vC; varying vec2 vUv; varying float vF,vTop; void main(){ float g=smoothstep(0.,.5,vUv.y)*(1.-smoothstep(.75,1.,vUv.y)); float fr=smoothstep(.5,.4,abs(vUv.x-.5)); vec3 c=vC*(.25+.95*g*fr); if(vTop>.5) c=vC*1.25*smoothstep(.5,.1,length(vUv-.5)); gl_FragColor=vec4(mix(c,uFogCol,vF),1.); }` }));
  m.frustumCulled = false; grp.add(m); FLOAT.m = m; }
/* 自己放的紙燈：從河階放下去，順水往西漂，四分鐘後漂遠 */
const MINE = { n: 0, list: [], max: 24 };
{ const g = new T.BoxGeometry(.6, .55, .6), m = new T.InstancedMesh(g, new T.MeshBasicMaterial({ color: 0xffffff }), MINE.max); m.count = 0; m.frustumCulled = false; grp.add(m); MINE.m = m;
  const gp = new T.BufferGeometry(); gp.setAttribute('position', new T.BufferAttribute(new Float32Array(MINE.max * 3), 3)); gp.setDrawRange(0, 0); const pm = new T.PointsMaterial({ map: G.softTex, size: 4.4, sizeAttenuation: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending });
  pm.color.setRGB(1.7, .8, .3); const pts = new T.Points(gp, pm); pts.frustumCulled = false; grp.add(pts); MINE.pts = pts; }
F.release = () => { const t = st.time, x = 151 + R() * 14; MINE.list.push({ t, x, y: 66.4, ph: R() * 6, c: WARM[R() * 3 | 0] }); if (MINE.list.length > MINE.max) MINE.list.shift(); MINE.n++; };

/* ================= 發光的東西合成兩批（燈籠、光暈）；樹、桿、貨、凳子、船 ================= */
F.signMat = buildSigns();
const lanG = G.merge([G.sph(1, 0xffffff, 0, 0, 0, 1, .86, 1), G.cyl(.55, .62, .2, 10, 0x0c0806, 0, .86, 0), G.cyl(.62, .55, .2, 10, 0x0c0806, 0, -.86, 0), G.cyl(.04, .04, .7, 4, 0x0c0806, 0, -1.25, 0)].concat([0, 1, 2, 3].map(k => G.paint(G.tf(new T.TorusGeometry(1.005, .018, 4, 20), 0, 0, 0, 0, k * Math.PI / 4, 0, 1, .86, 1), 0x6a5238))));
const lanM = new T.InstancedMesh(lanG, new T.MeshBasicMaterial({ vertexColors: true }), LAN.length);
{ const mm = new T.Matrix4(), q = new T.Quaternion(), p = new T.Vector3(), s = new T.Vector3(); LAN.forEach((o, i) => { mm.compose(p.set(o.x, o.y, o.z), q, s.set(o.sx, o.sy, o.sz)); lanM.setMatrixAt(i, mm); lanM.setColorAt(i, o.c); }); lanM.frustumCulled = false; grp.add(lanM); }
F.halos = G.glows(HALO, 1.3, .5, .2, 3.6); grp.add(F.halos);
LM.done();
grp.add(kit.inst(kit.protoLamp, kit.mProp, POLES, false));
grp.add(kit.inst(G.merge([G.box(3, .12, .5, 0x6f5138, 0, .45, 0), G.box(3, .5, .08, 0x644832, 0, .75, .3), G.box(.1, .45, .4, 0x2e2018, -1.3, .22, 0), G.box(.1, .45, .4, 0x2e2018, 1.3, .22, 0)]), CR.mWall, BENCH, false));
grp.add(kit.inst(G.paint(new T.SphereGeometry(1, 8, 6), 0xffffff), CR.mWall, GOODS, false));
{ const wg = new T.BufferGeometry(); wg.setAttribute('position', new T.Float32BufferAttribute(WIRE, 3)); const wl = new T.LineSegments(wg, new T.LineBasicMaterial({ color: 0x0a0a0c, transparent: true, opacity: .7 })); wl.frustumCulled = false; grp.add(wl); }
{ const m = new T.Mesh(G.merge(P3), CR.mWall); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; grp.add(m); const b = kit.beams(B, CR.mWall); grp.add(b);
  const rm = new T.Mesh(G.merge(RF3), CR.mRoof); rm.castShadow = true; rm.receiveShadow = true; rm.frustumCulled = false; grp.add(rm);
  F.paper = new T.MeshBasicMaterial({ vertexColors: true }); const gm = new T.Mesh(G.merge(GL3), F.paper); gm.frustumCulled = false; grp.add(gm); }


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

/* ================= 每格：戲偶怎麼動、燈跟著時段、自己放的紙燈 ================= */
const lerp2 = (a, b, k, o) => { o[0] = mix(a[0], b[0], k); o[1] = mix(a[1], b[1], k); return o; };
const _a = [0, 0], _b = [0, 0], pos = []; for (let k = 0; k <= NSEG + 3; k++) pos.push([0, 0]);
const K = PU.half / F.half;                                       // 幕上 1 公尺 = 戲偶座標幾個單位
const LIGHT = [.45, .05, 0, .05, 1, .3];                           // 早晨、早上、中午、下午、晚上、深夜：燈籠亮幾分（照圖上的時段標註）
let lanK = -1, wFollow = 0, gallop = 0, hxS = -92, lastT = 0, lastSe = -1, lastPer = -1, lk = 0, show = 0;
const _m4 = new T.Matrix4(), _q4 = new T.Quaternion(), _p4 = new T.Vector3(), _s4 = new T.Vector3(), _e4 = new T.Euler(), _c4 = new T.Color();
world.tick.push((dt, t) => {
  const r = mod(F.u - st.S + L / 2, L) - L / 2;                 // 大燈在列車前方幾公尺
  if (!grp.visible || Math.abs(r) > 1150) { LM.off(); return; }
  const se = clock.season, per = clock.period, sdt = clamp(t - lastT, 0, .1) || .05; lastT = t;
  if (se !== lastSe) { lastSe = se; paintGround(se); paintTrees(se); summer.visible = se === 1; if (JY.walk && JY.walk.dirty) JY.walk.dirty(); }
  if (per !== lastPer) { lastPer = per; placePeople(per); FLOAT.g.instanceCount = Math.round(FLOAT.N * [.15, 0, 0, 0, 1, .35][per]); }
  /* 燈：晚上全亮，深夜與早晨只留引路的燈；白天燈籠只是紙的顏色 */
  const snap = JY.SHOT ? 1 : 0; lk += (LIGHT[per] * mix(1, .4, clock.day) - lk) * Math.max(snap, Math.min(1, sdt * 1.5)); show += ((per === 4 ? 1 : 0) - show) * Math.max(snap, Math.min(1, sdt * .8));
  if (Math.abs(lk - lanK) > .015 || lanK < 0) { lanK = lk; LAN.forEach((o, i) => { const dl = mix(.34, .8, clock.day); _c4.setRGB(mix(dl, o.c.r, lk), mix(dl * .93, o.c.g, lk), mix(dl * .78, o.c.b, lk)); lanM.setColorAt(i, _c4); }); lanM.instanceColor.needsUpdate = true; }
  F.halos.material.color.setRGB(1.3 * lk, .62 * lk, .26 * lk);
  const nightK = clamp(1 - clock.day + .1, 0, 1); F.win.material.color.setRGB(2.3 * nightK, 1.25 * nightK, .5 * nightK); F.far.material.color.setRGB(1.9 * nightK, 1.1 * nightK, .5 * nightK);
  F.signMat.emissiveIntensity = .06 + .32 * lk;
  /* 燈光圖跟著這一站走；夜裡石板是濕的，照得出燈 */
  if (Math.abs(r) < 800) LM.use(grp.position.x + U0, Z0 + TY, lk, GND, mix(.3, .92, nightK) * (se === 3 ? .5 : 1)); else LM.off();
  { const pk = Math.max(lk, nightK * .55); F.paper.color.setRGB(mix(.92, 2.5, pk), mix(.86, 1.5, pk), mix(.72, .68, pk)); if (F.paperS) F.paperS.color.copy(F.paper.color); }
  /* 走動的人 */
  for (const w of WALK) { let d = (w.off + t * w.sp) % (w.len * 2); const back = d > w.len; if (back) d = w.len * 2 - d; const f = d / w.len, a = w.r[0], b = w.r[1], dx = (b[0] - a[0]) * (back ? -1 : 1), dy = (b[1] - a[1]) * (back ? -1 : 1);
    w.c.move(w.i, pu(mix(a[0], b[0], f)), GND, pz(mix(a[1], b[1], f) + w.lat + (back ? .9 : 0)), Math.atan2(dx, -dy), w.s); w.c.touch(); }
  F.lens.color.setRGB(mix(.22, 4.2, show), mix(.2, 2.6, show), mix(.16, 1.1, show)); F.halo.material.color.setRGB(1.8 * show, 1.0 * show, .4 * show); F.beam.uniforms.uK.value = show; F.show = show;
  if (show > .01 && Math.abs(r) < 900) { world.lamp.color.setRGB(1, .66, .32); world.lamp.intensity = 420 * sstep(900, 600, Math.abs(r)) * show; world.lamp.position.set(grp.position.x + F.lampPos.x, F.lampPos.y, F.lampPos.z); }
  { const a = pal.hemiInt * .32, b = pal.keyInt * .09, hs = pal.hemiSky, ky = pal.key; scrU.uAmb.value.setRGB(hs.r * a + ky.r * b, hs.g * a + ky.g * b, hs.b * a + ky.b * b); }
  /* 影子在幕上的位置（幕中央是 0），換成戲偶的單位 */
  const hu = -F.M * r * K, tailU = hu - F.M * TL * K;
  const onScr = hu > -PU.half - 12 && tailU < PU.half + 12, hot = onScr && show > .05;
  const want = (show > .5 && hu > -PU.half - 30 && hu < PU.half + 150) ? 1 : 0; wFollow += (want - wFollow) * Math.min(1, sdt * 1.6); const w = JY.smooth(wFollow);
  /* 龍：平常繞著幕中央打轉，我們的影子一上幕，牠就游到車頭上方陪著走 */
  const lead = clamp(hu + 30, -PU.half + 34, PU.half - 16), tau = t * .32;
  for (let k = 0; k <= NSEG + 2; k++) { const kk = k - 1.6, a = tau - kk * .085;
    _a[0] = 16 + 74 * Math.cos(a); _a[1] = 25.5 + 6.8 * Math.sin(a * 2) + 1.2 * Math.sin(a * 5 + k);
    _b[0] = lead - kk * 3.5; _b[1] = 27 + 3.1 * Math.sin(t * 2.3 - kk * .55) + 1.2 * Math.sin(t * .7 - kk * .2);
    lerp2(_a, _b, w, pos[k]); }
  pearl.position.set(pos[0][0], pos[0][1], 0); pearl.rotation.z = -t * 2.2;
  const aim = (m, k) => { const p = pos[k], n = pos[Math.max(0, k - 1)], q = pos[Math.min(NSEG + 2, k + 1)], an = Math.atan2(n[1] - q[1], n[0] - q[0]); m.position.set(p[0], p[1], 0); m.rotation.z = an; m.scale.y = Math.cos(an) < 0 ? -1 : 1; return an; };
  aim(drg.head, 1); for (let k = 0; k < NSEG; k++) aim(drg.seg[k], k + 2); const ta = aim(drg.tail, NSEG + 2); drg.tail.position.x -= Math.cos(ta) * 1.2; drg.tail.position.y -= Math.sin(ta) * 1.2;
  [4, 11].forEach((k, i) => { const m = drg.legs[i], s = drg.seg[k]; m.position.copy(s.position); m.rotation.z = s.rotation.z + .5 * Math.sin(t * 3 + i * 2) * s.scale.y; m.scale.y = s.scale.y; });
  /* 小將：平常在樓閣前面踱步，影子來了就策馬跑在車頭前面帶路 */
  const hxT = mix(-92 + 16 * Math.sin(t * .22), clamp(hu + 20, -PU.half + 12, PU.half - 12), w); hxS += (hxT - hxS) * Math.min(1, sdt * 2.2); gallop += sdt * mix(2.2, 11, w);
  const bob = Math.abs(Math.sin(gallop)) * mix(.25, .9, w), hy = 6.1 + bob, face = (w < .5 && Math.cos(t * .22) < 0) ? -1 : 1;
  horse.body.position.set(hxS, hy, 0); horse.body.scale.x = face; horse.body.rotation.z = face * Math.sin(gallop * 2) * mix(.02, .07, w);
  [[2.5, -1.3, 0], [1.7, -1.4, 1.6], [-2.0, -1.3, 3.14], [-2.8, -1.2, 4.7]].forEach((lg, i) => { const m = horse.legs[i]; m.position.set(hxS + face * lg[0], hy + lg[1], 0); m.scale.x = face; m.rotation.z = face * Math.sin(gallop + lg[2]) * mix(.28, .85, w); });
  horse.flag.position.set(hxS + face * 2.3, hy + 9.2, 0); horse.flag.scale.x = face; horse.flag.rotation.z = face * (.08 * Math.sin(t * 5) + .12 * w);
  cranes.forEach(c => { const x = mod(c.x0 + t * (5 + 5 * w), 330) - 165, y = c.y0 + 1.6 * Math.sin(t * .8 + c.ph); c.b.position.set(x, y, 0); c.w.position.set(x + .1, y + .5, 0); c.w.scale.y = .25 + .95 * Math.sin(t * 4.2 + c.ph); });
  kids.forEach(k => { const near = 1 - sstep(8, 46, Math.abs(hu - 30 - k.x)); const jump = Math.abs(Math.sin(t * 5.2 + k.ph)) * 1.7 * near * (hot ? 1 : 0); k.m.position.set(k.x, 1.4 + jump, 0); k.m.rotation.z = .09 * Math.sin(t * 2 + k.ph) + .14 * near * Math.sin(t * 10 + k.ph); });
  scrU.uLamp.value.set(r, F.lampY); scrU.uOn.value = hot ? 1 : 0; scrU.uGlow.value = show; F.hot = hot;
  renderLayers(hot);
  /* 自己放的紙燈 */
  MINE.list = MINE.list.filter(o => st.time - o.t < 240); const pa = MINE.pts.geometry.attributes.position; let n = 0;
  MINE.list.forEach(o => { const a = st.time - o.t, px = o.x - a * .3 - Math.sin(a * .2 + o.ph) * .4, py = Math.min(o.y + a * .06, 69.6), x = pu(px), z = pz(py), y = WY + .3 + Math.sin(a * 1.4 + o.ph) * .05;
    _e4.set(0, a * .1 + o.ph, 0); _q4.setFromEuler(_e4); _m4.compose(_p4.set(x, y, z), _q4, _s4.setScalar(Math.min(1, a * 2))); MINE.m.setMatrixAt(n, _m4); _c4.copy(o.c).multiplyScalar(mix(.5, 1, Math.max(lk, .3))); MINE.m.setColorAt(n, _c4); pa.setXYZ(n, x, y + .2, z); n++; });
  MINE.m.count = n; MINE.m.instanceMatrix.needsUpdate = true; if (MINE.m.instanceColor) MINE.m.instanceColor.needsUpdate = true; pa.needsUpdate = true; MINE.pts.geometry.setDrawRange(0, n); MINE.pts.material.opacity = mix(.25, 1, Math.max(lk, 1 - clock.day));
});

/* ================= 下車走走：照平面圖哪裡能走、多高、哪裡有事可做 ================= */
const HT = { platform: -.55, lamp_platform: -.75, lantern_bridge: -.75, backstage: -.85, backstage_west_link: -.85, screen_west_access: -.85, screen_east_access: -.85, viewing_deck: -.85, viewing_deck_west_pier: -.85, viewing_deck_east_pier: -.85, viewing_boat_gangways: -.9, dock: -.85, dock_pier: -.85 };
const stamp = k => { try { const s = JSON.parse(localStorage.getItem('yehang.stamps') || '{}'); if (s[k]) return false; s[k] = Date.now(); localStorage.setItem('yehang.stamps', JSON.stringify(s)); return true; } catch (e) { return false; } };
const open = () => clock.period >= 1 && clock.period <= 4, closed = () => clock.period === 0 ? '天才剛亮，攤子還沒開張。' : '這麼晚了，攤子收了。明天晚上再來。';
const pick = a => a[Math.random() * a.length | 0];
JY.stations = JY.stations || [];
JY.stations[0] = { id: 'ferry', name: '燈籠渡口', plan: PL, U0, TY, stop: pu(92), over: { rail_footbridge: 1 },
  hello: '從月台的星號下車。往西走跨軌天橋可以到夜市，往北走是河岸。',
  active: z => z.id !== 'summer_ice_stall' || clock.season === 1,
  /* 鏡頭不能穿過的實心東西（圖上 x0, x1, y0, y1, 底, 頂） */
  solid: [[22, 56, 46.8, 54.4, 2.8, 4.8], [5.4, 12.6, 36.8, 49.2, FB.top + 2.2, FB.top + 4.2], [16, 76, 27, 36.6, -1, 4.9], [16, 76, 7.4, 17, -1, 4.9], [180.6, 194.4, 47.6, 58.4, -1, 5.8],
    [8.6, 21.4, 100.6, 111.4, -1, 6.2], [39, 161, 93, 95.2, -2, 17.6], [95.5, 104.5, 12.5, 21.5, -1, 4.6]],
  height: (id, x, y) => id === 'rail_footbridge' ? fbH(y) : id === 'lantern_steps' ? stepH(y) : (HT[id] != null ? HT[id] : GND),
  spots: [
    { x: 38, y: 50, r: 3.2, label: '回到車上', act: W => W.leave() },
    { x: 158, y: 63.6, r: 4.6, label: '放一盞紙燈', act: W => { F.release(); JY.sfx.note(523.25, .07, 1.6); setTimeout(() => JY.sfx.note(783.99, .05, 2), 260);
      W.say(stamp('ferry') ? '紙燈下水了，順著水往西漂。這是燈籠渡口的紀念：一盞燈。' : pick(['又一盞紙燈漂走了。', '紙燈晃了兩下，跟上前面那一盞。', '水很慢，燈也不急。'])); } },
    { x: 99, y: 75.6, r: 7.5, label: '坐下來看戲', act: W => { W.sit({ x: 99, y: 74.6, h: .35, tx: 100, ty: 94, th: 6.5, fov: 54 }); W.say(F.show > .5 ? '戲開演了。等列車開走的時候，它的影子也會上幕。' : '大燈還沒亮，幕上的戲偶在排練。晚上六點開演。'); } },
    { x: 26, y: 25.6, r: 3.6, label: '跟茶攤買杯茶', act: W => W.say(open() ? pick(['桂花烏龍，燙口，捧著剛好暖手。', '老闆說：「慢慢喝，車會等你。」', '茶杯底下畫了一盞小燈籠。']) : closed()) },
    { x: 46, y: 25.6, r: 3.6, label: '看紙燈攤', act: W => W.say(open() ? pick(['架上的紙燈都是今天糊的，骨架是竹子。', '老闆說：要放燈，去東邊的河階。', '有一盞燈畫的是夜航的車頭。']) : closed()) },
    { x: 66, y: 25.6, r: 3.6, label: '熱食攤', act: W => W.say(open() ? pick(['烤年糕，外面脆、裡面軟。', '一碗熱湯圓，芝麻的。', '鍋子冒的煙跟車頭的煙一樣白。']) : closed()) },
    { x: 100, y: 10.4, r: 4, label: '大燈什麼時候亮', act: W => W.say('投影大燈每天晚上六點到十一點亮（台灣時間），光穿過列車打到長幕上。現在是' + clock.label() + '。') },
    { x: 178, y: 54, r: 3.6, label: '看渡船時刻', act: W => W.say(JY.stop && JY.stop.info ? JY.stop.info() : '列車停在月台上。') },
    { x: 23.5, y: 102.6, r: 3.2, label: '偶具房', act: W => W.say('偶具房裡收著今晚上台的戲偶：一條十七節的龍、騎馬的小將、四隻鶴、三個提燈的孩子。') }
  ]
};
})();
