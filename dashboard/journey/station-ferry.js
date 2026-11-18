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
const I = 0, grp = world.biomes[I], R = JY.rng(1907), C = kit.C, TL = kit.TL, QN = TIER === 2 ? 1 : TIER === 1 ? .6 : .3;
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

/* 佈景：夜航自己的戲。墨色剪影刻在牛皮上，光從鏤空的地方透過來。
 * 底下一條地平線（鐵軌與枕木）、左邊一座小站房（有鐘）、中段一座石拱高架橋（上面跑一列小火車）、右邊幾棵松、天上一彎月和幾縷雲。 */
const GND_Y = 1.2;
piece(PU.half * 2, PU.H, PU.half, -PU.y0, TIER === 0 ? 5 : 13.65, g => {
  /* 地平線：鐵軌、枕木、碎石 */
  sh(g, ['M', -152, -1.2, 'L', 152, -1.2, 'L', 152, GND_Y, 'L', -152, GND_Y, 'Z'], INK);
  hole(g, () => { for (let x = -150; x < 150; x += 2.6) { g.fillRect(x, -.5, 1.5, .5); } g.fillRect(-152, .45, 304, .18); });
  const FAR = '#6b4e36';                                                          // 遠的佈景離幕遠一點，影子淡一些
  /* 高架橋：中段橫跨，石拱一孔一孔 */
  const VY = 16.2, VX0 = -96, VX1 = 128;
  sh(g, ['M', VX0, GND_Y, 'L', VX0, VY + 1.6, 'L', VX1, VY + 1.6, 'L', VX1, GND_Y, 'Z'], FAR);
  hole(g, () => { for (let x = VX0 + 3; x < VX1 - 14; x += 16) { g.beginPath(); g.moveTo(x, GND_Y - .1); g.lineTo(x, VY - 7); g.arc(x + 6.5, VY - 7, 6.5, Math.PI, 0, true); g.lineTo(x + 13, GND_Y - .1); g.closePath(); g.fill(); }
    for (let x = VX0 + 1; x < VX1 - 1; x += 2) { g.fillRect(x, VY - .2, 1.1, .7); } for (let x = VX0 + 4; x < VX1 - 4; x += 4) { g.beginPath(); g.arc(x, VY + .9, .32, 0, 6.3); g.fill(); } });
  for (let x = VX0; x <= VX1; x += 4) sh(g, ['M', x - .12, VY + 1.6, 'L', x + .12, VY + 1.6, 'L', x + .12, VY + 3.2, 'L', x - .12, VY + 3.2, 'Z'], FAR);
  sh(g, ['M', VX0, VY + 3.0, 'L', VX1, VY + 3.0, 'L', VX1, VY + 3.3, 'L', VX0, VY + 3.3, 'Z'], FAR);
  /* 站房：斜屋頂、山牆上一個圓鐘、門口一盞燈 */
  const sx = -124; sh(g, ['M', sx - 15, GND_Y, 'L', sx - 15, 11, 'L', sx + 15, 11, 'L', sx + 15, GND_Y, 'Z'], FAR);
  sh(g, ['M', sx - 18.5, 10.4, 'L', sx, 19.5, 'L', sx + 18.5, 10.4, 'L', sx + 17, 10.4, 'L', sx, 17.6, 'L', sx - 17, 10.4, 'Z'], FAR);
  sh(g, ['M', sx - 2, 18.8, 'L', sx - 2, 23, 'L', sx + 2, 23, 'L', sx + 2, 18.8, 'Z'], FAR); sh(g, ['M', sx - 3, 23, 'L', sx, 25.4, 'L', sx + 3, 23, 'Z'], FAR);
  hole(g, () => { circ(g, sx, 14.4, 2.2, '#000'); [-10, -5, 5, 10].forEach(x => { g.fillRect(sx + x - 1.4, 4.2, 2.8, 4.2); }); g.beginPath(); g.moveTo(sx - 2.4, GND_Y); g.lineTo(sx - 2.4, 6.6); g.arc(sx, 6.6, 2.4, Math.PI, 0, true); g.lineTo(sx + 2.4, GND_Y); g.fill();
    for (let k = 0; k < 18; k++) { const a = k * .349; g.fillRect(sx - 16.6 + k * 1.95, 10.7, .9, .55); } });
  sh(g, ['M', sx, 14.4, 'L', sx, 15.9], null, FAR, .3); sh(g, ['M', sx, 14.4, 'L', sx + 1.2, 14.4], null, FAR, .3);
  [-8, 8].forEach(x => sh(g, ['M', sx + x - .3, 6.3, 'L', sx + x + .3, 6.3, 'L', sx + x + .3, 8.6, 'L', sx + x - .3, 8.6, 'Z'], FAR));
  /* 路燈：地上一排，燈罩鏤空 */
  [-88, -36, 18, 70].forEach(x => { sh(g, ['M', x - .3, GND_Y, 'L', x + .3, GND_Y, 'L', x + .22, 12.4, 'L', x - .22, 12.4, 'Z'], FAR); sh(g, ['M', x - 1.6, 12.2, 'L', x + 1.6, 12.2, 'L', x + 1.1, 15.4, 'L', x - 1.1, 15.4, 'Z'], FAR);
    sh(g, ['M', x - 1.9, 15.3, 'L', x, 16.9, 'L', x + 1.9, 15.3, 'Z'], FAR); sh(g, ['M', x - .6, GND_Y, 'L', x + .6, GND_Y, 'L', x + .4, 2.6, 'L', x - .4, 2.6, 'Z'], FAR); hole(g, () => { g.fillRect(x - .95, 12.8, 1.9, 2.1); }); });
  /* 松樹：右邊三棵，枝一層一層 */
  [[132, 1.15], [141, .85], [124, .7]].forEach(t => { const x = t[0], s = t[1]; sh(g, ['M', x - .5 * s, GND_Y, 'L', x + .5 * s, GND_Y, 'L', x + .3 * s, 6 * s, 'L', x - .3 * s, 6 * s, 'Z'], FAR);
    for (let k = 0; k < 5; k++) { const y = 4 * s + k * 3.4 * s, w = (7 - k * 1.25) * s; sh(g, ['M', x - w, y, 'Q', x, y + 1.2 * s, x + w, y, 'L', x, y + 4.2 * s, 'Z'], FAR); } hole(g, () => { for (let k = 0; k < 5; k++) { const y = 4.4 * s + k * 3.4 * s; g.beginPath(); g.arc(x + (k % 2 ? 1.5 : -1.5) * s, y + 1.2 * s, .5 * s, 0, 6.3); g.fill(); } }); });
  /* 月亮與雲：只用線勾 */
  circ(g, 104, 33.5, 3.4, FAR); hole(g, () => circ(g, 105.6, 34.4, 3.0, '#000'));
  [[-60, 33, 1], [-4, 36.5, .8], [52, 32.5, .9], [138, 35, .7]].forEach(c => { const s = c[2] * 2.2; [[0, 0, 1.5], [1.9, .4, 1.2], [-1.9, .2, 1.1], [3.5, -.2, .8]].forEach(b => { g.beginPath(); g.arc(c[0] + b[0] * s, c[1] + b[1] * s, b[2] * s, Math.PI * 1.05, Math.PI * 1.95); g.strokeStyle = FAR; g.lineWidth = .32; g.stroke(); });
    sh(g, ['M', c[0] - 4.2 * s, c[1] - .3 * s, 'L', c[0] + 6.4 * s, c[1] - .3 * s], null, FAR, .32); });
  /* 星點：幕上刺的小洞會透出比較亮的光（畫成很淡的金色小點） */
  for (let k = 0; k < 40; k++) { const x = -146 + (k * 73.7) % 292, y = 24 + (k * 37.3) % 15; circ(g, x, y, .18 + (k % 3) * .06, 'rgba(26,18,16,.55)'); }
});

/* ---------- 戲偶：一片一片，關節可以動。全部是墨色剪影，鏤空的地方透光 ---------- */
/* 高架橋上的小火車：車頭、兩節車廂、輪子會轉，煙一團一團往後飄 */
const VY = 16.2, TS = .62;                                                       // 高架橋面、火車縮小
const ptrain = { cars: [], wheels: [], puffs: [] };
ptrain.loco = piece(34 * TS, 16 * TS, 17 * TS, 1.6 * TS, PX, g => { g.scale(TS, TS);
  sh(g, ['M', -15, 1, 'L', 8, 1, 'L', 8, 4.6, 'Q', 8, 7.6, 5, 7.6, 'L', -6, 7.6, 'L', -6, 9.6, 'L', -15, 9.6, 'Z'], INK);         // 鍋爐與駕駛室
  sh(g, ['M', -16, 9.4, 'L', -5, 9.4, 'L', -5, 10.3, 'L', -16, 10.3, 'Z'], INK);                                                // 駕駛室頂
  sh(g, ['M', 3.4, 7.4, 'L', 5.6, 7.4, 'L', 6.2, 12.6, 'L', 2.8, 12.6, 'Z'], INK); sh(g, ['M', 2.4, 12.4, 'L', 6.6, 12.4, 'L', 6.6, 13.3, 'L', 2.4, 13.3, 'Z'], INK);   // 煙囪
  sh(g, ['M', -2.4, 7.4, 'Q', -1, 9.6, .4, 7.4, 'Z'], INK);                                                                       // 汽包
  sh(g, ['M', 8, 1, 'L', 11.6, .2, 'L', 8, 3.4, 'Z'], INK);                                                                       // 排障器
  hole(g, () => { g.fillRect(-13.4, 5, 2.6, 2.8); g.fillRect(-9.6, 5, 2.6, 2.8); circ(g, 7.2, 4.6, .9, '#000'); for (let x = -3; x < 6; x += 1.8) g.fillRect(x, 3.2, .9, .35); }); });
const mkCar = () => piece(26 * TS, 12 * TS, 13 * TS, 1.6 * TS, PX, g => { g.scale(TS, TS);
  sh(g, ['M', -11.5, 1, 'L', 11.5, 1, 'L', 11.5, 8.2, 'Q', 0, 10, -11.5, 8.2, 'Z'], INK); sh(g, ['M', 11.5, 3, 'L', 13.2, 3, 'L', 13.2, 3.6, 'L', 11.5, 3.6, 'Z'], INK);
  hole(g, () => { for (let x = -9.6; x < 9; x += 3.6) g.fillRect(x, 4.2, 2.4, 2.6); g.fillRect(-11, 2.2, 22, .3); }); });
ptrain.cars = [mkCar()]; ptrain.cars.push(again(ptrain.cars[0]));
const mkWheel = r => piece(r * 2.2 * TS, r * 2.2 * TS, r * 1.1 * TS, r * 1.1 * TS, PX, g => { g.scale(TS, TS); circ(g, 0, 0, r, INK); hole(g, () => { for (let k = 0; k < 6; k++) { g.save(); g.rotate(k * 1.047); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r * .72, .2, .85); g.closePath(); g.fill(); g.restore(); } circ(g, 0, 0, r * .16, '#000'); }); circ(g, 0, 0, r * .14, INK); });
const wBig = mkWheel(2.1), wSmall = mkWheel(1.3);
ptrain.wheels = [[wBig, -11.6, 2.1], [again(wBig), -6.6, 2.1], [wSmall, 1.4, 1.3], [again(wSmall), 5, 1.3]];
for (let c = 0; c < 2; c++) [-7.6, -4.4, 4.4, 7.6].forEach(x => ptrain.wheels.push([again(wSmall), x, 1.3, c]));
for (let k = 0; k < 6; k++) ptrain.puffs.push(piece(9, 7, 4.5, 3.5, PX, g => { [[0, 0, 2.2], [2.1, .7, 1.7], [-2, .4, 1.6], [.6, 1.9, 1.5]].forEach(b => circ(g, b[0], b[1], b[2], INK)); hole(g, () => { [[0, 0, 1.2], [2.1, .7, .8]].forEach(b => { g.beginPath(); g.arc(b[0], b[1], b[2], .6, 4); g.lineWidth = .3; g.stroke(); }); }); }));
ptrain.puffs.forEach(p => { p.material.opacity = 0; p.userData.t = 0; });

/* 旅人：腿兩片會走，身體一片會微微上下。每人帶一樣東西（皮箱、傘、燈籠、手杖、大背包、地圖） */
const LEG = 5.4;
const mkLeg2 = () => piece(2.4, 6.4, 1.0, 6.0, PX, g => sh(g, ['M', -.42, .2, 'L', .42, .2, 'L', .3, -LEG + .5, 'L', 1.15, -LEG + .3, 'L', 1.15, -LEG, 'L', -.45, -LEG, 'Z'], INK));
const leg = mkLeg2();
const lapel = (g, x, y) => hole(g, () => { g.beginPath(); g.moveTo(x - .5, y); g.lineTo(x, y - 1.4); g.lineTo(x + .5, y); g.lineWidth = .18; g.stroke(); for (let k = 0; k < 3; k++) circ(g, x, y - 1.8 - k * .9, .14, '#000'); });
const head = (g, x, y, r) => { circ(g, x, y, r, INK); sh(g, ['M', x + r * .9, y - .1, 'L', x + r * 1.25, y - .3, 'L', x + r * .85, y - .5, 'Z'], INK); hole(g, () => circ(g, x + r * .45, y + .15, r * .15, '#000')); };
const KIT = {
  case: g => { sh(g, ['M', -1.3, 0, 'L', -1.05, 4.7, 'Q', 0, 5.1, 1.05, 4.7, 'L', 1.4, 0, 'L', .7, -.9, 'L', -.9, -.9, 'Z'], INK); head(g, .1, 6, .95);
    sh(g, ['M', -1.5, 6.6, 'L', 1.6, 6.6, 'L', 1.6, 7, 'L', -1.5, 7, 'Z'], INK); sh(g, ['M', -.85, 6.9, 'L', .95, 6.9, 'L', .85, 9, 'L', -.75, 9, 'Z'], INK);
    sh(g, ['M', .5, 4.3, 'L', 1.6, 1.9], null, INK, .6); sh(g, ['M', .5, -.2, 'L', 3, -.2, 'L', 3, 1.9, 'L', .5, 1.9, 'Z'], INK); sh(g, ['M', 1.2, 1.9, 'Q', 1.75, 2.6, 2.3, 1.9], null, INK, .22);
    hole(g, () => { g.fillRect(.8, .8, 1.9, .16); g.fillRect(1.6, .1, .22, 1.5); }); lapel(g, 0, 4.4); },
  brolly: g => { sh(g, ['M', -1.1, 2.2, 'L', -.9, 4.6, 'Q', 0, 5, .9, 4.6, 'L', 1.1, 2.2, 'Z'], INK); sh(g, ['M', -1.1, 2.4, 'L', 1.1, 2.4, 'L', 2.4, -2.2, 'L', -2.4, -2.2, 'Z'], INK); head(g, .1, 5.9, .9);
    sh(g, ['M', -1, 6.2, 'Q', -.2, 7.5, 1, 6.4], null, INK, .5); sh(g, ['M', .6, 4.2, 'L', 1.4, 5.4, 'L', 1.6, 9.8], null, INK, .28);
    sh(g, ['M', -2.3, 9.6, 'Q', 1.6, 13.8, 5.5, 9.6, 'Q', 4.6, 10.3, 3.6, 9.7, 'Q', 2.6, 10.4, 1.6, 9.7, 'Q', .6, 10.4, -.4, 9.7, 'Q', -1.4, 10.3, -2.3, 9.6, 'Z'], INK);
    hole(g, () => { for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(-1.4 + k * 2.1, 9.95, .45, Math.PI, 0); g.lineWidth = .15; g.stroke(); } for (let k = 0; k < 7; k++) circ(g, -1.9 + k * .7, -1.2, .16, '#000'); }); },
  lantern: g => { sh(g, ['M', -1.2, 0, 'L', -1, 4.2, 'Q', 0, 4.6, 1, 4.2, 'L', 1.2, 0, 'Z'], INK); head(g, .1, 5.4, 1.15); circ(g, -.8, 6.4, .55, INK); circ(g, .95, 6.4, .55, INK);
    sh(g, ['M', .6, 3.8, 'L', 2.2, 5.4, 'L', 4.6, 7.2], null, INK, .3); sh(g, ['M', 4.6, 7.2, 'L', 4.6, 6.2], null, INK, .14);
    g.beginPath(); g.ellipse(4.6, 5.1, 1.1, 1.25, 0, 0, 6.2832); g.fillStyle = INK; g.fill(); sh(g, ['M', 3.9, 6.2, 'L', 5.3, 6.2, 'L', 5.3, 6.5, 'L', 3.9, 6.5, 'Z'], INK);
    hole(g, () => { g.beginPath(); g.ellipse(4.6, 5.1, .75, .9, 0, 0, 6.2832); g.fill(); }); sh(g, ['M', 4.6, 4.2, 'L', 4.6, 6], null, INK, .14); },
  cane: g => { g.rotate(-.08); sh(g, ['M', -1.3, 0, 'L', -1.2, 4.2, 'Q', -.2, 5.2, .9, 4.4, 'L', 1.3, 0, 'Z'], INK); head(g, .5, 5.6, .9);
    sh(g, ['M', -.6, 6.1, 'Q', .5, 7.3, 1.6, 6.1, 'Z'], INK); sh(g, ['M', -.9, 6.1, 'L', 1.9, 6.1], null, INK, .3); sh(g, ['M', 1.7, 5.1, 'Q', 2.1, 4.2, 1.3, 3.4], null, INK, .35);
    sh(g, ['M', .9, 3.6, 'L', 2.6, 2.4], null, INK, .5); sh(g, ['M', 2.6, 2.4, 'L', 3.3, -LEG + .1], null, INK, .3); sh(g, ['M', 2.3, 2.6, 'Q', 2.6, 3.2, 3, 2.6], null, INK, .3); lapel(g, .1, 3.9); },
  pack: g => { sh(g, ['M', -1.2, 0, 'L', -1, 4.5, 'Q', 0, 4.9, 1, 4.5, 'L', 1.2, 0, 'Z'], INK); head(g, .3, 5.8, .9); sh(g, ['M', -.8, 6.3, 'Q', .3, 7.5, 1.4, 6.3, 'L', 1.9, 6.1, 'L', -.8, 6.1, 'Z'], INK);
    sh(g, ['M', -4.2, .8, 'L', -1, .8, 'L', -.9, 7.6, 'Q', -2.6, 8.4, -4.3, 7.4, 'Z'], INK); sh(g, ['M', -4.6, 7.6, 'L', -.6, 7.6, 'L', -.6, 8.4, 'L', -4.6, 8.4, 'Z'], INK);
    hole(g, () => { g.fillRect(-3.8, 4, 2.4, .2); g.fillRect(-3.8, 2.2, 2.4, .2); circ(g, -2.6, 6, .4, '#000'); }); sh(g, ['M', .6, 4.2, 'L', 1.4, 2], null, INK, .55); },
  map: g => { sh(g, ['M', -1.1, 0, 'L', -1, 4.5, 'Q', 0, 4.9, 1, 4.5, 'L', 1.1, 0, 'Z'], INK); head(g, .2, 5.8, .9); sh(g, ['M', -.9, 6.4, 'Q', .2, 7.4, 1.3, 6.4, 'L', 2, 6.2, 'L', -.9, 6.2, 'Z'], INK);
    sh(g, ['M', .6, 4.2, 'L', 1.8, 3.6], null, INK, .55); sh(g, ['M', 1.4, 2.6, 'L', 4.2, 3.2, 'L', 4.4, 6, 'L', 1.6, 5.4, 'Z'], INK); hole(g, () => { sh(g, ['M', 2, 3.5, 'Q', 2.8, 4.8, 3.9, 4.2], null, '#000', .16); circ(g, 3.2, 4.8, .2, '#000'); g.fillRect(2.9, 3.1, .12, 2.6); }); lapel(g, 0, 4.2); }
};
const TRAV = [['case', 1, .9], ['brolly', 1, .7], ['lantern', .66, 1.1], ['cane', .95, .45], ['pack', 1.05, .8], ['map', 1, .6]].map((d, i) => {
  const s = d[1] * 1.35, L1 = again(leg), L2 = again(leg); const b = piece(14 * s, 18 * s, 6 * s, 4 * s, PX, g => { g.scale(s, s); KIT[d[0]](g); });
  [L1, L2].forEach(m => m.scale.setScalar(s)); return { b, L: [L1, L2], s, v: d[2], x: -110 + i * 38, ph: i * 1.3, kid: d[0] === 'lantern' };
});
ps.remove(leg);
/* 燕子：幾隻在月亮附近飛 */
const crb = piece(9, 7, 4.5, 3.5, PX, g => { sh(g, ['M', -1.4, 0, 'L', -4.4, 1.1, 'L', -3.2, 0, 'L', -4.4, -1.1, 'Z'], INK);
  sh(g, ['M', -2.2, .2, 'C', -.8, .9, 1.2, .8, 2.2, .3, 'L', 3.1, .4, 'L', 2.3, -.3, 'C', 1, -.7, -1, -.6, -2.2, .2, 'Z'], INK);
  sh(g, ['M', -.2, .4, 'C', -1.6, 1.8, -3.2, 2.6, -4.2, 3.1, 'C', -2.2, 3.2, -.2, 2.2, 1, .6, 'Z'], INK); sh(g, ['M', -.2, .1, 'C', -1.2, -1.2, -2.6, -2.2, -3.6, -2.7, 'C', -1.8, -2.9, .2, -1.6, 1, -.1, 'Z'], INK); });
const cranes = [0, 1, 2, 3].map(k => ({ b: k ? again(crb) : crb, x0: k * 74 + R() * 20, y0: 28 + R() * 7, ph: R() * 6 }));
/* 隧道口的山：蓋在小火車前面，車從山洞鑽出來 */
piece(40, 30, 20, 0, TIER === 0 ? 6 : 12, g => {
  sh(g, ['M', -20, GND_Y + 1, 'L', -20, 22, 'Q', -14, 29, -4, 27.4, 'Q', 4, 26, 9, 21.5, 'Q', 13, 19.6, 16, 19.2, 'L', 16, GND_Y + 1, 'Z'], '#6b4e36');
  hole(g, () => { for (let k = 0; k < 9; k++) { g.beginPath(); g.arc(-15 + k * 3.3, 22 + Math.sin(k * 1.7) * 2, .45, 0, 6.3); g.fill(); } g.beginPath(); g.arc(-6, 13, 3.4, Math.PI * 1.1, Math.PI * 1.9); g.lineWidth = .3; g.stroke(); });
  sh(g, ['M', 10.5, VY + 1.6, 'L', 10.5, VY + 7.4, 'Q', 13.3, VY + 10.6, 16.1, VY + 7.4, 'L', 16.1, VY + 1.6], null, '#6b4e36', .9); }).position.x = -96 - 16;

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
    a*=.2; wn*=.2; float k=a*(1.-.9*wn)*uGlow; col*=mix(vec3(1.),vec3(.075,.068,.07),k*.95); col+=lamp*wn*.3*uGlow; }
  float dist=length(cameraPosition-vW); col=mix(col,uFogCol,1.-exp(-dist*dist*uFogDen*uFogDen));
  gl_FragColor=vec4(col,1.); }` });
{ const m = new T.Mesh(new T.PlaneGeometry(F.half * 2, F.H, 150, 6), scrMat); m.position.set(F.u, F.y0 + F.H / 2, ZS); m.frustumCulled = false; grp.add(m); }

/* ================= 共用：木作、石作、扶手、燈籠、招牌 ================= */
const P3 = [], B = [], DK = C(0x3a2618), WOOD = [0x8a5f3c, 0x9a6b44, 0x7d5434];
const LAN = [], HALO = [];
const WARM = [hdr(2.2, .62, .2), hdr(2.3, .34, .12), hdr(2.1, .95, .38)];
const lan = (x, y, z, s, k, halo) => { LAN.push({ x, y, z, sx: s, sy: s * 1.2, sz: s, c: WARM[k == null ? (R() * 3 | 0) : k] }); if (halo) HALO.push(x, y, z); };
/* 圖上的一個方塊：左下角 (x0, y0)、寬 w（沿 x）、深 h（沿 y），從高度 yb 到 yt */
const pbox = (x0, y0, w, h, yb, yt, hex) => P3.push(G.box(w, yt - yb, h, hex, pu(x0 + w / 2), (yb + yt) / 2, pz(y0 + h / 2)));
/* 木棧板：一條一條的板子，下面打木樁 */
function deck(x0, y0, w, h, top, pile) {
  const along = w >= h, n = Math.max(1, Math.round((along ? h : w) / .62));
  for (let k = 0; k < n; k++) { const c = WOOD[(k * 7 + (x0 | 0)) % 3]; if (along) pbox(x0, y0 + k * h / n + .02, w, h / n - .04, top - .16, top, c); else pbox(x0 + k * w / n + .02, y0, w / n - .04, h, top - .16, top, c); }
  if (along) [y0 + .3, y0 + h - .3].forEach(y => pbox(x0, y - .15, w, .3, top - .45, top - .16, 0x4a3424)); else [x0 + .3, x0 + w - .3].forEach(x => pbox(x - .15, y0, .3, h, top - .45, top - .16, 0x4a3424));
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
const NRM = { s: [0, 1], n: [0, -1], e: [1, 0], w: [-1, 0] };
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
    const bw = nv[0] ? .1 : s.w + .24, bd = nv[0] ? s.w + .24 : .1; P3.push(G.box(bw, h + .24, bd, 0x2a1a10, pu(s.x), s.top, pz(s.y))); });
  const mat = new T.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: .2, roughness: .75, metalness: 0, envMapIntensity: .5 });
  const m = new T.Mesh(G.merge(P), mat); m.frustumCulled = false; grp.add(m); return mat;
}

/* ================= 地面：照平面圖畫在一張大貼圖上（只畫陸地，y 0–66） ================= */
const GY1 = 66, PPM = TIER === 2 ? 12 : TIER === 1 ? 8 : 5;
const gcv = document.createElement('canvas'); gcv.width = 200 * PPM; gcv.height = GY1 * PPM;
const RPM = 2, rcv = document.createElement('canvas'); rcv.width = 200 * RPM; rcv.height = GY1 * RPM; const rtex = new T.CanvasTexture(rcv);
const gtex = new T.CanvasTexture(gcv); gtex.colorSpace = T.SRGBColorSpace; gtex.anisotropy = Math.min(8, JY.renderer.capabilities.getMaxAnisotropy());
const PAVED = ['north_promenade', 'south_promenade', 'platform_north_link', 'platform_west_link', 'south_bridge_stairs', 'north_bridge_stairs', 'market_street', 'market_lamp_link', 'dock_shore_link', 'ferry_house_forecourt', 'bridge_south_link', 'lamp_platform'];
const ZN = {}; PL.zones.forEach(z => { ZN[z.id] = z; });
function paintGround(se) {
  const g = gcv.getContext('2d'), W = gcv.width, Hh = gcv.height, X = x => x * PPM, Y = y => (GY1 - y) * PPM, R2 = JY.rng(77), snow = se === 3;
  const GR = ['#93c172', '#6aa356', '#b5aa66', '#e9eef0'][se], GR2 = ['#7fb062', '#5a9149', '#a28a52', '#d3dde2'][se], GR3 = ['#f6c6d6', '#7fb85e', '#d98a3a', '#ffffff'][se];
  g.fillStyle = GR; g.fillRect(0, 0, W, Hh);
  for (let i = 0; i < 26000 * (PPM / 8) * (PPM / 8); i++) { const r = R2(); g.fillStyle = r < .55 ? GR2 : r < .9 ? 'rgba(255,255,255,.07)' : GR3; const s = (.6 + R2() * 1.8) * PPM / 8; g.fillRect(R2() * W, R2() * Hh, s, s * (1 + R2())); }
  /* 夜市底下是踩實的土 */
  g.fillStyle = snow ? '#e8e9e6' : '#d6c39c'; g.beginPath(); g.roundRect ? g.roundRect(X(13), Y(38), X(66), 33 * PPM, 3 * PPM) : g.rect(X(13), Y(38), X(66), 33 * PPM); g.fill();
  /* 步道：石板，一排一排錯開 */
  const base = snow ? '#f1f2f0' : '#e8dcc2', line = snow ? '#c9cdcf' : '#cdbb98', edge = snow ? '#b9c0c4' : '#b39d78';
  PAVED.forEach(id => { const z = ZN[id]; if (!z || z.y >= GY1) return; const y1 = Math.min(z.y + z.h, GY1), x0 = X(z.x), w = z.w * PPM, top = Y(y1), hh = (y1 - z.y) * PPM;
    g.fillStyle = edge; g.fillRect(x0 - .25 * PPM, top - .25 * PPM, w + .5 * PPM, hh + .5 * PPM); g.fillStyle = base; g.fillRect(x0, top, w, hh);
    g.strokeStyle = line; g.lineWidth = Math.max(1, PPM * .07); const along = z.w >= z.h, tl = 1.2 * PPM, tw = .9 * PPM;
    g.save(); g.beginPath(); g.rect(x0, top, w, hh); g.clip(); g.beginPath();
    if (along) { for (let y = top, r = 0; y < top + hh; y += tw, r++) { g.moveTo(x0, y); g.lineTo(x0 + w, y); for (let x = x0 + (r % 2) * tl / 2; x < x0 + w; x += tl) { g.moveTo(x, y); g.lineTo(x, y + tw); } } }
    else { for (let x = x0, r = 0; x < x0 + w; x += tw, r++) { g.moveTo(x, top); g.lineTo(x, top + hh); for (let y = top + (r % 2) * tl / 2; y < top + hh; y += tl) { g.moveTo(x, y); g.lineTo(x + tw, y); } } }
    g.stroke(); for (let i = 0; i < w * hh / (PPM * PPM) * .6; i++) { g.fillStyle = R2() < .5 ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.08)'; g.fillRect(x0 + R2() * w, top + R2() * hh, tl * (.3 + R2() * .7), tw * .8); } g.restore(); });
  /* 西岸花壇：春花／秋葉 */
  const fz = ZN.west_seasonal_garden; if (fz) { g.fillStyle = snow ? '#dfe3e2' : '#6e4f33'; g.fillRect(X(fz.x), Y(fz.y + fz.h), fz.w * PPM, fz.h * PPM);
    const FC = [['#f7b9cf', '#ffffff', '#f48fb1'], ['#8fb3e8', '#c69ce6', '#f4f0a8'], ['#e5762c', '#d8a531', '#b9452a'], ['#ffffff', '#e8eef2', '#c9d6dc']][se];
    for (let i = 0; i < 900; i++) { g.fillStyle = FC[R2() * 3 | 0]; const r = (.12 + R2() * .18) * PPM; g.beginPath(); g.arc(X(fz.x + .3 + R2() * (fz.w - .6)), Y(fz.y + .3 + R2() * (fz.h - .6)), r, 0, 6.3); g.fill(); } }
  /* 河岸：石頭砌的邊 */
  g.fillStyle = snow ? '#d9dee0' : '#a89c86'; g.fillRect(0, Y(GY1), W, 1.4 * PPM); for (let x = 0; x < 200; x += 1.1) { g.fillStyle = R2() < .5 ? (snow ? '#c7ced2' : '#8e826e') : (snow ? '#eef1f2' : '#b8ad97'); g.fillRect(X(x), Y(GY1) + R2() * .5 * PPM, .9 * PPM, .7 * PPM); }
  gtex.needsUpdate = true;
  /* 濕地：石板路在晚上會反光，草地不會（粗糙度貼圖：亮＝粗、暗＝滑） */
  const r = rcv.getContext('2d'), RX = x => x * RPM, RY = y => (GY1 - y) * RPM; r.fillStyle = '#ffffff'; r.fillRect(0, 0, rcv.width, rcv.height);
  PAVED.forEach(id => { const z = ZN[id]; if (!z || z.y >= GY1) return; const y1 = Math.min(z.y + z.h, GY1); r.fillStyle = '#6a6a6a'; r.fillRect(RX(z.x), RY(y1), z.w * RPM, (y1 - z.y) * RPM);
    for (let i = 0; i < z.w * z.h * .08; i++) { r.fillStyle = R2() < .5 ? '#3c3c3c' : '#8a8a8a'; r.beginPath(); r.ellipse(RX(z.x + R2() * z.w), RY(z.y + R2() * (y1 - z.y)), (.6 + R2() * 1.6) * RPM, (.3 + R2() * .7) * RPM, 0, 0, 6.3); r.fill(); } });
  r.fillStyle = '#5a5a5a'; r.fillRect(0, RY(GY1), rcv.width, 1.4 * RPM); rtex.needsUpdate = true;
}
paintGround(clock.read().season);
{ const m = new T.Mesh(new T.PlaneGeometry(200, GY1).rotateX(-Math.PI / 2), F.gmat = new T.MeshStandardMaterial({ map: gtex, roughnessMap: rtex, roughness: 1, metalness: 0, envMapIntensity: .35, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  m.position.set(pu(100), GND + .03, pz(GY1 / 2)); m.receiveShadow = true; m.frustumCulled = false; grp.add(m); }

/* ================= 月台（x 16–58、y 46–54）與站名 ================= */
{ pbox(16, 46, 42, 8, GND, -.55, 0xe2d8c0); pbox(16, 46.05, 42, .5, -.55, -.53, 0xf2c94c); pbox(16, 45.9, 42, .2, GND - .1, -.5, 0xcfc2a2);
  for (let x = 17; x < 58; x += 1.5) pbox(x, 46.7, 1.4, 7.2, -.55, -.54, (x | 0) % 2 ? 0xe8dfca : 0xdcd1b6);
  /* 雨棚：木柱、青瓦屋頂，屋簷下掛燈籠 */
  [24, 34, 44, 54].forEach(x => { P3.push(G.cyl(.16, .18, 3.6, 8, 0x6b3a26, pu(x), -.55 + 1.8, pz(51.5))); lan(pu(x), 2.55, pz(49.4), .26, 1, true); });
  const rf = kit.roofGeo(7.4, 1.5, 34, 0x2f5a52); rf.rotateY(Math.PI / 2); P3.push(G.tf(rf, pu(39), 3.05, pz(50.6))); pbox(22, 47, 34, 7.2, 2.9, 3.08, 0x6b3a26);
  [[29, 52.4], [47, 52.4]].forEach(p => { pbox(p[0] - 1.4, p[1] - .25, 2.8, .5, -.55 + .38, -.55 + .48, 0x9a6b44); pbox(p[0] - 1.4, p[1] + .2, 2.8, .1, -.55 + .45, -.55 + 1.0, 0x8a5f3c); [-1.2, 1.2].forEach(d => pbox(p[0] + d - .06, p[1] - .2, .12, .4, -.55, -.55 + .4, 0x3a2618)); });
  sign('燈籠渡口', 38, 47.2, 1.65, 4.2, 's', { bg: '#1f3a35', rim: '#e9c27a' }); [36, 40].forEach(x => P3.push(G.cyl(.07, .07, 2.4, 6, 0x2a1a10, pu(x), -.55 + 1.2, pz(47.25))));
  sign('夜航　往空白站', 52, 53.2, 2.4, 3.6, 's', { bg: '#2a1a10' });
}

/* ================= 跨軌天橋（x 6–12、y 30–58）：南北兩頭樓梯，中間跨過鐵軌 ================= */
const FB = { top: 6.0, a0: 30.5, a1: 37.5, b0: 48.5, b1: 55.5 };
const fbH = y => y < FB.a0 ? GND : y < FB.a1 ? GND + (y - FB.a0) / (FB.a1 - FB.a0) * (FB.top - GND) : y <= FB.b0 ? FB.top : y < FB.b1 ? FB.top - (y - FB.b0) / (FB.b1 - FB.b0) * (FB.top - GND) : GND;
{ const n = 14, run = (FB.a1 - FB.a0) / n;
  for (let k = 0; k < n; k++) { const top = GND + (k + 1) * (FB.top - GND) / n; pbox(6.3, FB.a0 + k * run, 5.4, run, GND, top, WOOD[k % 3]); pbox(6.3, FB.b1 - (k + 1) * run, 5.4, run, GND, top, WOOD[(k + 1) % 3]); }
  pbox(6.1, FB.a1, 5.8, FB.b0 - FB.a1, FB.top - .35, FB.top, 0x8a5f3c); pbox(6.1, FB.a1, 5.8, FB.b0 - FB.a1, FB.top - .7, FB.top - .35, 0x4a3424);
  [[6.3, FB.a1], [11.7, FB.a1], [6.3, FB.b0], [11.7, FB.b0]].forEach(p => P3.push(G.box(.5, FB.top - .7 - GND, .5, 0x4a3424, pu(p[0]), (FB.top - .7 + GND) / 2, pz(p[1]))));
  [6.25, 11.75].forEach(x => { rail(x, FB.a0, GND, x, FB.a1, FB.top, 1.05, 1); rail(x, FB.a1, FB.top, x, FB.b0, FB.top, 1.05, 1.5); rail(x, FB.b0, FB.top, x, FB.b1, GND, 1.05, 1); });
  /* 橋上加一個小屋頂，雨天也能過 */
  [[6.4, FB.a1 + .3], [11.6, FB.a1 + .3], [6.4, FB.b0 - .3], [11.6, FB.b0 - .3]].forEach(p => P3.push(G.cyl(.1, .1, 2.6, 6, 0x3a2618, pu(p[0]), FB.top + 1.3, pz(p[1]))));
  P3.push(G.tf(kit.roofGeo(7, 1.3, 12.2, 0x2f5a52), pu(9), FB.top + 2.55, pz(43))); lan(pu(9), FB.top + 2.1, pz(40), .3, 0, true); lan(pu(9), FB.top + 2.1, pz(46), .3, 0, true);
  sign('跨軌天橋', 9, FB.a0 - .2, 1.2, 2.6, 's');
}

/* ================= 夜市：北排三攤（茶攤、紙燈攤、熱食攤），南排六攤；中間是夜市街 ================= */
const PINK = [0xf3c4c4, 0xf6d2b4, 0xeec0cf], AWN = [[0xe48a96, 0xfaeedd], [0xe9a25a, 0xfaeedd], [0xd96a6a, 0xf8e8d0], [0x5aa0d8, 0xffffff]];
const GOODS = [];
function stall(x0, x1, yb, yf, k, name, awn, bare) {
  /* 一個攤位拆成幾間小鋪，各有各的屋頂和布篷，招牌掛在中間那間 */
  const n = Math.max(1, Math.round((x1 - x0) / 6)), bw = (x1 - x0) / n;
  for (let b = 0; b < n; b++) booth(x0 + b * bw + (b ? .15 : 0), x0 + (b + 1) * bw - (b < n - 1 ? .15 : 0), yb, yf, k + b, awn, bare, b === (n >> 1) ? name : null);
}
const ROOFC = [0xc8665a, 0xd9886a, 0xb85a5a, 0xc97a52];
function booth(x0, x1, yb, yf, k, awn, bare, name) {
  const s = Math.sign(yf - yb), d = Math.abs(yf - yb), w = x1 - x0, cx = (x0 + x1) / 2, at = f => yb + s * f, wall = PINK[k % 3], A = awn || AWN[k % 3];
  P3.push(G.box(w, .3, d, 0xb08a64, pu(cx), GND + .15, pz(at(d / 2))));
  P3.push(G.box(w, 3.2, .3, wall, pu(cx), GND + 1.6, pz(at(.15))));
  [x0 + .15, x1 - .15].forEach(x => P3.push(G.box(.3, 3.2, d * .6, wall, pu(x), GND + 1.6, pz(at(d * .3)))));
  P3.push(G.box(w - .7, 1.05, .7, 0x9a6a44, pu(cx), GND + .55, pz(at(d - 1.2))), G.box(w - .5, .1, .95, 0xc79a68, pu(cx), GND + 1.12, pz(at(d - 1.2))));
  [x0 + .25, x1 - .25].forEach(x => P3.push(G.cyl(.12, .14, 3.1, 6, 0x6b4a2a, pu(x), GND + 1.55, pz(at(d - .3)))));
  /* 屋頂：兩坡瓦頂，屋脊沿著街；前面再伸出一截條紋布篷 */
  const rf = kit.roofGeo(d + .9, 1.5, w + .5, ROOFC[k % 4]); rf.rotateY(Math.PI / 2); P3.push(G.tf(rf, pu(cx), GND + 3.2, pz(at(d / 2))));
  P3.push(G.box(w + .5, .2, d + .9, 0x5a3426, pu(cx), GND + 3.15, pz(at(d / 2))));
  const m = Math.max(3, Math.round(w / 1.05)); for (let i = 0; i < m; i++) P3.push(G.box(w / m + .01, .08, 1.7, A[i % 2], pu(x0 + (i + .5) * w / m), GND + 2.75, pz(at(d + .55)), -s * .36, 0, 0));
  if (bare) return;
  for (let x = x0 + 1.2; x < x1 - .6; x += 2.3) lan(pu(x), GND + 2.3, pz(at(d + 1.15)), .19, null, true);
  /* 櫃台上的貨：一盒一盒、一盞一盞 */
  for (let x = x0 + .8; x < x1 - .7; x += .55 + R() * .4) GOODS.push({ x: pu(x), y: GND + 1.3, z: pz(at(d - 1.2 + (R() - .5) * .5)), s: .16 + R() * .14, c: C([0xe94f3d, 0xf2c14e, 0x6cb2a8, 0xf6efe0, 0x9b6fc4][R() * 5 | 0]) });
  if (name) sign(name, cx, at(d + .02), GND + 3.55, Math.min(3.6, w * .7), s > 0 ? 'n' : 's');
}
[[17, 35, '茶攤'], [37, 55, '紙燈攤'], [57, 75, '熱食攤']].forEach((p, k) => stall(p[0], p[1], 35.6, 28.4, k, p[2]));
['糖畫', '燈謎', '豆花', '竹編', '戲偶小舖', '煎餅'].forEach((nm, k) => stall(16.5 + k * 10, 25.5 + k * 10, 8.4, 15.6, k + 1, nm));
/* 夜市街的燈籠串：兩排攤子之間拉線 */
const WIRE = [];
{ const sag = (a, b, n, drop, k) => { for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, f = t => -drop * 4 * t * (1 - t); WIRE.push(mix(a[0], b[0], t0), mix(a[1], b[1], t0) + f(t0), mix(a[2], b[2], t0), mix(a[0], b[0], t1), mix(a[1], b[1], t1) + f(t1), mix(a[2], b[2], t1)); if (i) lan(mix(a[0], b[0], t0), mix(a[1], b[1], t0) + f(t0) - .28, mix(a[2], b[2], t0), .17, k); } };
  for (let x = 20; x <= 72; x += 8) sag([pu(x), GND + 4.4, pz(27.6)], [pu(x + 4), GND + 4.4, pz(16.4)], 7, .9, (x / 8 | 0) % 3);
  sag([pu(17), GND + 4.6, pz(22)], [pu(75), GND + 4.6, pz(22)], 26, 1.4, 1); }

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
  /* 光束：從燈口張成一支柔和的光錐打到長幕上。正對著看是一片薄霧，從側面看才看得到邊；人站在光裡也不會變成一面牆 */
  F.beam = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { uK: { value: 0 }, uTime: U.uTime },
    vertexShader: `attribute float t; varying float vT; varying vec3 vP,vN,vV; void main(){ vT=t; vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; vN=normalize(mat3(modelMatrix)*normal); vV=normalize(cameraPosition-w.xyz); gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform float uK,uTime; varying float vT; varying vec3 vP,vN,vV; float h(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453); }
float vn(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
void main(){ float face=pow(abs(dot(normalize(vN),normalize(vV))),1.8); float dust=.55+.45*vn(vP*.35+vec3(uTime*.15,uTime*.05,0.));
  float a=uK*.06*face*smoothstep(0.,.06,vT)*(1.-.6*vT)*dust; gl_FragColor=vec4(vec3(1.,.74,.42)*a,1.); }` });
  F.cones = [];
  F.cone = (from, to, r0, rx, ry) => { const g = new T.CylinderGeometry(1, 1, 1, 40, 10, true), p = g.attributes.position, t = new Float32Array(p.count);
    const d = to.clone().sub(from), len = d.length(); d.normalize(); const side = new T.Vector3(0, 1, 0).cross(d).normalize(), up = d.clone().cross(side).normalize(), v = new T.Vector3();
    for (let i = 0; i < p.count; i++) { const k = .5 - p.getY(i); t[i] = k; v.copy(from).addScaledVector(d, k * len).addScaledVector(side, p.getX(i) * mix(r0, rx, k)).addScaledVector(up, p.getZ(i) * mix(r0, ry, k)); p.setXYZ(i, v.x, v.y, v.z); }
    g.setAttribute('t', new T.BufferAttribute(t, 1)); g.computeVertexNormals(); const m = new T.Mesh(g, F.beam); m.frustumCulled = false; m.renderOrder = 3; grp.add(m); world.hideInMirror.push(m); F.cones.push(m); return m; };
  F.cone(new T.Vector3(lx, F.lampY, lz - 1.9), new T.Vector3(F.u, F.y0 + F.H * .48, ZS + .4), 1.3, F.half * .98, F.H * .52); }

/* ================= 探照燈塔：看台兩端的岸邊各一座木格子塔，頂上一盞燈斜打長幕 ================= */
{ const Pt = [];
  [[34, 91, 62], [166, 91.5, 138]].forEach(o => { const x = pu(o[0]), z = pz(o[1]), top = 17.5, hw = 1.2;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(c => kit.beam(B, x + c[0] * hw * 1.4, GND, z + c[1] * hw * 1.4, x + c[0] * hw, top, z + c[1] * hw, .2, .2, DK));
    for (let y = GND + 1.6; y < top; y += 1.8) { const f = (y - GND) / (top - GND), w = mix(hw * 1.4, hw, f), w2 = mix(hw * 1.4, hw, Math.min(1, (y + 1.8 - GND) / (top - GND)));
      [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]].forEach(e => { kit.beam(B, x + e[0] * w, y, z + e[1] * w, x + e[2] * w, y, z + e[3] * w, .09, .09, DK); kit.beam(B, x + e[0] * w, y, z + e[1] * w, x + e[2] * w2, Math.min(top, y + 1.8), z + e[3] * w2, .06, .06, DK); }); }
    Pt.push(G.box(2.6, .18, 2.6, 0x6b4a2a, x, top, z));
    const aim = new T.Vector3(pu(o[2]), 7.5, ZS), head = new T.Vector3(x, top + .9, z), dir = aim.clone().sub(head).normalize();
    const lampG = G.merge([G.cyl(.62, .5, 1.3, 16, 0x2a2420, 0, 0, 0), G.cyl(.66, .66, .12, 16, 0xc49a42, 0, .66, 0)]); lampG.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), dir)); lampG.translate(head.x, head.y, head.z); Pt.push(lampG);
    Pt.push(G.box(.12, .9, .12, 0x2a2420, x, top + .45, z));
    const lens = new T.Mesh(new T.CircleGeometry(.56, 20), F.lens); lens.position.copy(head).addScaledVector(dir, .7); lens.lookAt(head.clone().addScaledVector(dir, 3)); grp.add(lens);
    HALO.push(lens.position.x, lens.position.y, lens.position.z);
    F.cone(head.clone().addScaledVector(dir, .7), aim, .55, 13, 5.5); });
  const m = new T.Mesh(G.merge(Pt), kit.mSteel); m.castShadow = true; grp.add(m); }


/* ================= 長幕的架子、後台走道、兩側上下通道、偶具房 ================= */
{ const top = F.y0 + F.H;
  for (let x = 40; x <= 160.1; x += 12) { kit.beam(B, pu(x), -7, ZS - .45, pu(x), top + 1.6, ZS - .45, .42, .42, DK); kit.beam(B, pu(x), top - 6, ZS - .6, pu(x), -.85, pz(101.5), .3, .3, DK); }
  kit.beam(B, pu(39), top + .1, ZS - .45, pu(161), top + .1, ZS - .45, .5, .5, DK); kit.beam(B, pu(39), F.y0 - .1, ZS - .45, pu(161), F.y0 - .1, ZS - .45, .4, .4, DK); kit.beam(B, pu(39), top - 6, ZS - .6, pu(161), top - 6, ZS - .6, .26, .26, DK);
  const rf = kit.roofGeo(3.6, 1.5, F.half * 2 + 5, 0x0f2c33); rf.rotateY(Math.PI / 2); P3.push(G.tf(rf, F.u, top + .5, ZS)); P3.push(G.box(F.half * 2 + 5, .18, .18, 0xcfa24a, F.u, top + 2.06, ZS));
  for (let x = 46; x < 160; x += 12) lan(pu(x), top - 1.4, ZS + 1.1, .42, 1, true);
  deck(36, 98, 128, 5, -.85); deck(36, 90, 4, 8, -.85); deck(160, 90, 4, 8, -.85); deck(22, 100, 14, 5, -.85);
  rail(36, 102.85, -.85, 164, 102.85, -.85, 1, 3);
  /* 偶具房：架在水上的小屋，門朝東接後台 */
  deck(8, 100, 14, 12, -.75, 4);
  pbox(9, 101, 12, 10, -.75, 3.1, 0xf0c9b8); pbox(8.7, 100.7, 12.6, 10.6, 3.1, 3.35, 0x6b3a26);
  const rf2 = kit.roofGeo(11.4, 2.6, 12.8, 0x2f5a52); rf2.rotateY(Math.PI / 2); P3.push(G.tf(rf2, pu(15), 3.35, pz(106)));
  pbox(20.9, 101.6, .25, 2.8, -.75, 1.6, 0x4a2a1a); sign('偶具房', 21.15, 108.6, 2.0, 2.4, 'e', { bg: '#5a1f1a' }); lan(pu(21.6), 1.9, pz(103.8), .3, 1, true);
  HALO.push(pu(15), 1.3, pz(100.9), pu(11), 1.3, pz(100.9)); sign('皮影長幕', 36.1, 94.5, .6, 2.6, 'w'); }

/* ================= 燈籠橋（x 23–31、y 62–103）：石砌拱橋，中間拱起讓看戲船從底下過；兩側一路掛燈籠，晚上亮 ================= */
const BR0 = 64, BR1 = 102, brH = y => y <= BR0 || y >= BR1 ? -.75 : -.75 + 3.4 * Math.sin(Math.PI * (y - BR0) / (BR1 - BR0));
{ /* 橋身：側面是一片石牆，挖出三個拱，再擠出 8 公尺寬 */
  const s = new T.Shape(); s.moveTo(62, WY - 1.4); for (let y = 62; y <= 103.01; y += .5) s.lineTo(y, brH(y) - .22); s.lineTo(103, WY - 1.4); s.closePath();
  [[83, 6.4, 3.1], [70.2, 3.4, 1.55], [95.8, 3.4, 1.55]].forEach(a => { const h = new T.Path(); h.absellipse(a[0], WY - .2, a[1], a[2] + .2, 0, Math.PI, false); h.lineTo(a[0] - a[1], WY - 1.6); h.lineTo(a[0] + a[1], WY - 1.6); h.closePath(); s.holes.push(h); });
  const g = new T.ExtrudeGeometry(s, { depth: 8, bevelEnabled: false, curveSegments: 20 }); g.applyMatrix4(new T.Matrix4().set(0, 0, 1, pu(23), 0, 1, 0, 0, -1, 0, 0, Z0 + TY, 0, 0, 0, 1));
  const tex = G.ctex(512, 512, (c, W, Hh) => { c.fillStyle = '#9d9383'; c.fillRect(0, 0, W, Hh); const r = JY.rng(31); for (let y = 0; y < Hh; y += 32) for (let x = (y / 32 % 2) * 40 - 40; x < W; x += 80) { const v = 140 + r() * 40 | 0; c.fillStyle = `rgb(${v + 10},${v + 4},${v - 10})`; c.fillRect(x + 2, y + 2, 76, 28); } });
  tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(.18, .3);
  const m = new T.Mesh(g, new T.MeshStandardMaterial({ map: tex, roughness: .82, metalness: 0, envMapIntensity: .5 })); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; grp.add(m);
  /* 橋面石板，一段一段跟著拱起 */
  for (let y = 62; y < 103; y += .5) { const h = brH(y + .25); pbox(23, y + .02, 8, .46, h - .2, h, (y * 2 | 0) % 2 ? 0xc9bfa8 : 0xbfb49c); }
  /* 石欄杆與燈柱 */
  [23.2, 30.8].forEach(x => { for (let y = 62; y < 103; y += 2) rail(x, y, brH(y), x, y + 2, brH(y + 2), .95, 2);
    for (let y = 64; y < 103; y += 4) { const b = brH(y); P3.push(G.box(.42, 1.25, .42, 0x8f8676, pu(x), b + .62, pz(y))); kit.beam(B, pu(x), b + 1.2, pz(y), pu(x), b + 2.7, pz(y), .14, .14, DK); kit.beam(B, pu(x), b + 2.7, pz(y), pu(x + (x < 27 ? .8 : -.8)), b + 2.7, pz(y), .08, .08, DK); lan(pu(x + (x < 27 ? .8 : -.8)), b + 2.25, pz(y), .26, 1, true); } });
  /* 兩排燈柱之間再拉一串小燈籠 */
  for (let y = 66; y < 102; y += 4) { const b = brH(y); for (let k = 1; k < 4; k++) { const f = k / 4; lan(pu(mix(23.8, 30.2, f)), b + 2.55 - Math.sin(f * Math.PI) * .45, pz(y), .16, k % 3, false); } }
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
{ pbox(181, 48, 13, 10, GND, 2.9, 0xf3dcc0); pbox(180.7, 47.7, 13.6, 10.6, 2.9, 3.15, 0x6b3a26); const rf = kit.roofGeo(14, 2.4, 11, 0x8c3a2e); P3.push(G.tf(rf, pu(187.5), 3.15, pz(53)));
  pbox(180.85, 51.8, .25, 2.4, GND, 1.3, 0x4a2a1a); sign('渡口屋', 180.8, 55.6, 1.9, 2.2, 'w', { bg: '#5a1f1a' }); lan(pu(180.3), 1.7, pz(50.9), .3, 1, true); lan(pu(180.3), 1.7, pz(57), .3, 1, true);
  HALO.push(pu(181), 1.1, pz(49.5), pu(181), 1.1, pz(56.5)); }

/* ================= 放紙燈河階（x 150–166、y 59–68）：一階一階走到水邊 ================= */
const stepH = y => y < 61 ? GND : y < 66 ? GND - (y - 61) / 5 * .42 : GND - .47;
{ for (let y = 61; y < 66; y += 1) pbox(150, y, 16, 1, GND - 1.4, stepH(y + .5), 0xc8bca4); pbox(150, 66, 16, 2, GND - 1.4, GND - .5, 0x7d7a70);
  [150.2, 165.8].forEach(x => rail(x, 61, GND, x, 68, GND - .47, .9, 1.4));
  /* 紙燈架：一層一層擺著還沒放的紙燈 */
  pbox(151, 59.4, 3, .6, GND, GND + 1.6, 0x6b4a2a); for (let k = 0; k < 4; k++) for (let j = 0; j < 2; j++) lan(pu(151.5 + k * .66), GND + .55 + j * .62, pz(59.1), .2, (k + j) % 3, false);
  [[148.9, 60.4], [167.1, 60.4]].forEach(p => { P3.push(G.box(.9, .7, .9, 0x8f8676, pu(p[0]), GND + .35, pz(p[1])), G.box(.7, .12, .7, 0x6f675b, pu(p[0]), GND + .76, pz(p[1])));
    kit.beam(B, pu(p[0]), GND + .8, pz(p[1]), pu(p[0]), GND + 3.6, pz(p[1]), .2, .2, DK); kit.beam(B, pu(p[0]), GND + 3.5, pz(p[1]), pu(p[0]), GND + 3.5, pz(p[1] + 1.1), .1, .1, DK);
    P3.push(G.paint(G.tf(new T.ConeGeometry(.62, .4, 6), pu(p[0]), GND + 3.32, pz(p[1] + 1.1)), 0x2a1a10)); lan(pu(p[0]), GND + 2.8, pz(p[1] + 1.1), .4, 0, true); });
  sign('放紙燈', 158, 58.8, GND + 2.0, 2.4, 's'); [156.6, 159.4].forEach(x => P3.push(G.cyl(.07, .07, 2.2, 6, 0x2a1a10, pu(x), GND + 1.1, pz(58.85)))); }

/* ================= 路燈：北岸步道沿河一排、南側步道一排 ================= */
const POLES = [];
{ for (let x = 14; x < 196; x += 12) { if ((x > 21 && x < 33) || (x > 56 && x < 64) || (x > 134 && x < 142) || (x > 148 && x < 168) || (x > 171 && x < 181)) continue; POLES.push({ x: pu(x), y: GND, z: pz(62.3), ry: 0 }); lan(pu(x), GND + 4.12, pz(62.3) + .7, .16, 0, true); }
  for (let x = 16; x < 196; x += 14) { if (x > 90 && x < 112) continue; POLES.push({ x: pu(x), y: GND, z: pz(4.6), ry: Math.PI }); lan(pu(x), GND + 4.12, pz(4.6) - .7, .16, 0, true); } }

/* ================= 夏季涼席與冰攤（只有夏天擺出來） ================= */
const summer = new T.Group(); grp.add(summer);
{ const S = [];
  [[136, 25, 0xe8574a], [150, 26, 0xf2c14e], [164, 25, 0x5aa0d8], [142, 16, 0xf2c14e], [156, 17, 0xe8574a], [168, 15.5, 0x6cb2a8]].forEach(p => {
    S.push(G.cyl(.06, .06, 2.6, 6, 0xf6efe0, pu(p[0]), GND + 1.3, pz(p[1])), G.paint(G.tf(new T.ConeGeometry(1.9, .7, 12), pu(p[0]), GND + 2.6, pz(p[1])), p[2]));
    S.push(G.box(.8, .25, 2, 0xf6efe0, pu(p[0] + 1.6), GND + .3, pz(p[1] - .3)), G.box(.8, .5, .3, 0xf6efe0, pu(p[0] + 1.6), GND + .55, pz(p[1] + .7), .5, 0, 0)); });
  [[133, 20], [147, 20.5], [161, 20]].forEach(p => S.push(G.box(5, .05, 3.2, 0xd9c08a, pu(p[0] + 2.5), GND + .05, pz(p[1]))));
  const s0 = P3.length; stall(176, 190, 23, 12, 0, null, AWN[3], true); for (const g of P3.splice(s0)) S.push(g);
  const it = G.ctex(256, 256, g => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#5aa0d8'; g.lineWidth = 14; g.strokeRect(10, 10, 236, 236); g.fillStyle = '#d0342c'; g.font = '900 170px "Noto Serif TC","Noto Serif CJK TC",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('冰', 128, 140); });
  const ic = new T.Mesh(new T.PlaneGeometry(1.6, 1.6), new T.MeshStandardMaterial({ map: it, emissiveMap: it, emissive: 0xffffff, emissiveIntensity: .25, roughness: .7 })); ic.position.set(pu(183), GND + 2.3, pz(11.95)); summer.add(ic);
  const m = new T.Mesh(G.merge(S), kit.mProp); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; summer.add(m); }

/* ================= 樹：位置照圖，避開步道與光束中軸；顏色跟著季節 ================= */
const TREES = [[4, 60.5, 1, 1], [9.5, 62.5, .9, 1], [14.5, 60, .8, 1], [2.5, 55, 1.1, 1], [3, 24, 1.3, 0], [3.5, 13, 1.2, 0], [2.6, 33, 1, 0],
  [80, 31, 1, 0], [86, 35, .9, 0], [114, 31, 1.1, 0], [124, 35, 1, 0], [138, 34, 1.15, 0], [152, 33.5, 1, 0], [166, 34.5, 1.2, 0], [182, 33, 1, 0], [195, 30, 1.3, 0], [197, 17, 1.1, 0], [196, 3, 1, 0], [120, 2, .9, 0], [70, 2.2, 1, 0],
  [186, 63.5, 1.1, 2], [191.5, 64, 1, 2], [196.5, 62.5, 1.15, 2], [198.5, 58, 1, 2]];
const BUSH = []; for (let x = 34; x < 190; x += 3.1 + R() * 2.2) { if ((x > 55 && x < 64) || (x > 95 && x < 105) || (x > 133 && x < 142) || (x > 148 && x < 168) || (x > 171 && x < 181)) continue; BUSH.push([x, 63.2 + R() * 1.8, .45 + R() * .3]); }
const trunkL = [], blobL = [], treeIdx = [];
TREES.forEach(t => { const x = pu(t[0]), z = pz(t[1]), s = t[2]; trunkL.push({ x, y: GND + 1.1 * s, z, sx: s, sy: s, sz: s, c: C(0x6b4a32) });
  [[0, 3.4, 0, 2.1], [1.1, 2.9, .5, 1.5], [-1, 3.0, -.4, 1.6], [.2, 4.3, -.3, 1.4]].forEach(b => { treeIdx.push(t[3]); blobL.push({ x: x + b[0] * s, y: GND + b[1] * s, z: z + b[2] * s, s: b[3] * s, ry: R() * 6, c: C(0xffffff) }); }); });
BUSH.forEach(b => { treeIdx.push(3); blobL.push({ x: pu(b[0]), y: GND + b[2] * .6, z: pz(b[1]), s: b[2] * 1.4, sy: b[2], ry: R() * 6, c: C(0xffffff) }); });
const trunkM = kit.inst(G.cyl(.18, .26, 2.2, 7, 0xffffff), kit.mProp, trunkL, true); grp.add(trunkM);
const mBlob = new T.MeshStandardMaterial({ roughness: .78, metalness: 0, flatShading: true, envMapIntensity: .5 });
const blobM = kit.inst(new T.IcosahedronGeometry(1, 1), mBlob, blobL, true); grp.add(blobM);
const SEASON_TREE = [[0x8cc46a, 0xf4b6c8, 0x95c870, 0x7fb85c], [0x4f8f48, 0x5e9a4c, 0x3f7e44, 0x4a8a42], [0xe0902e, 0xc8452c, 0xd9a83a, 0xb88a3a], [0xeef3f5, 0xf4f6f7, 0xe6edf0, 0xdfe7ea]];
function paintTrees(se) { const pal4 = SEASON_TREE[se], c = new T.Color(); blobL.forEach((b, i) => { c.set(pal4[treeIdx[i]]); c.multiplyScalar(.88 + ((i * 37) % 11) / 45); blobM.setColorAt(i, c); }); blobM.instanceColor.needsUpdate = true; }

/* ================= 人：Q 版黏土小人。誰在場跟著時段（早上備貨、下午排練、晚上看戲） ================= */
const PEOPLE = [], PCOL = [0xd96a4a, 0x3a8a8a, 0xe9c27a, 0x8a6aa8, 0x6a9a5a, 0xc9c2b0, 0x4a6fa8, 0xe58f9a];
const who = (x, y, h, when, seat) => PEOPLE.push({ x: pu(x), y: h, z: pz(y), when, s: .85 + R() * .3, seat, c: C(PCOL[R() * PCOL.length | 0]), ry: R() * 6.28 });
const DAYP = [1, 2, 3, 4], EVE = [4], BACK = [3, 4], DAWN = [5, 0];
[[26, 33], [46, 33], [66, 33], [21, 11], [31, 11], [41, 11], [51, 11], [61, 11], [71, 11]].forEach(p => who(p[0] + (R() - .5) * 3, p[1] - (p[1] > 20 ? 0 : 0), GND + .3, DAYP));   // 攤主
for (let k = 0; k < 14; k++) who(18 + R() * 56, 19 + R() * 6, GND, EVE);                                                // 逛夜市的人
for (let k = 0; k < 8; k++) who(14 + R() * 175, 57 + R() * 4, GND, DAYP);                                               // 岸邊散步
BENCH.forEach(b => { if (R() < .55) PEOPLE.push({ x: b.x + (R() - .5) * 1.6, y: -.85 + .32, z: b.z + .1, when: EVE, s: .8 + R() * .25, seat: 1, c: C(PCOL[R() * PCOL.length | 0]), ry: Math.PI }); });   // 看台上的觀眾
BOATS.slice(0, 6).forEach(b => { for (let k = 0; k < 3; k++) PEOPLE.push({ x: b.x + (R() - .5) * 1.2, y: WY + .45, z: b.z + (k - 1) * 1.4, when: EVE, s: .8, seat: 1, c: C(PCOL[R() * PCOL.length | 0]), ry: Math.PI }); });
for (let k = 0; k < 6; k++) who(44 + k * 20 + R() * 6, 100.5, -.85, BACK);                                             // 後台的操偶人
for (let k = 0; k < 3; k++) who(20 + R() * 160, 57 + R() * 4, GND, DAWN);                                               // 早晨與深夜，零星幾個
const bodyG = G.merge([G.cyl(.26, .4, .78, 10, 0xffffff, 0, .39, 0), G.sph(.27, 0xffffff, 0, .8, 0)]), headG = G.merge([G.sph(.34, 0xf3d9bc, 0, 0, 0), G.sph(.355, 0x3a2a22, 0, .12, -.1, 1, .78, .92), G.sph(.04, 0x1a1210, -.11, .02, .31), G.sph(.04, 0x1a1210, .11, .02, .31), G.sph(.05, 0xf2a0a0, -.19, -.06, .26, 1, .6, .5), G.sph(.05, 0xf2a0a0, .19, -.06, .26, 1, .6, .5)]);
const bodyM = new T.InstancedMesh(bodyG, kit.mProp, PEOPLE.length), headM = new T.InstancedMesh(headG, kit.mProp, PEOPLE.length); bodyM.frustumCulled = headM.frustumCulled = false; bodyM.castShadow = true; grp.add(bodyM, headM);
function placePeople(per) { const m = new T.Matrix4(), q = new T.Quaternion(), p = new T.Vector3(), s = new T.Vector3(), e = new T.Euler(); let n = 0;
  PEOPLE.forEach(o => { if (!o.when.includes(per)) return; e.set(0, o.ry, 0); q.setFromEuler(e); const sy = o.seat ? .78 : 1; m.compose(p.set(o.x, o.y, o.z), q, s.set(o.s, o.s * sy, o.s)); bodyM.setMatrixAt(n, m); bodyM.setColorAt(n, o.c);
    m.compose(p.set(o.x, o.y + (o.seat ? 1.0 : 1.22) * o.s, o.z), q, s.set(o.s, o.s, o.s)); headM.setMatrixAt(n, m); n++; });
  bodyM.count = headM.count = n; bodyM.instanceMatrix.needsUpdate = headM.instanceMatrix.needsUpdate = true; if (bodyM.instanceColor) bodyM.instanceColor.needsUpdate = true; }

/* ================= 圖外：河的兩岸照舊延伸（南岸人家、北岸遠山燈火、河上的船） ================= */
{ const boxes = [], roofs = [], win = [], RC = [0x2f5a52, 0x8c3a2e, 0x3a4a6a, 0xa8573e], WC = [0xe9d6b8, 0xf0c9b8, 0xd8cdb4, 0xe3c7a0];
  const house = (u, zl, w, d, hh, far) => { const y = H(u, zl) - .6, z = Zt(u) + zl, wc = C(WC[R() * 4 | 0]); boxes.push({ x: u, y: y + hh / 2, z, sx: w, sy: hh, sz: d, c: wc });
    roofs.push({ x: u, y: y + hh, z, sx: w * 1.16, sy: 1.6 + R() * 1.6, sz: d * 1.12, c: C(RC[R() * 4 | 0]) });
    const n = far ? 1 : 1 + (R() * 3 | 0); for (let k = 0; k < n; k++) win.push(u + (R() - .5) * w * .7, y + 1.6 + (R() * (hh - 2.4)), z + (zl > 0 ? -d / 2 - .1 : d / 2 + .1)); };
  [[52, 13], [66, 15], [84, 17], [106, 21], [136, 26], [172, 34]].forEach((row, k) => { for (let u = 300 + R() * 10; u < 1340; u += row[1] * (1 + R() * .5) / (QN > .5 ? 1 : 1.7)) house(u, row[0] + (R() - .5) * 6, 7 + R() * 5, 7 + R() * 4, 5.5 + R() * 6 + (R() < .12 ? 5 : 0), k > 3); });
  [[-392, 17], [-416, 22], [-448, 28]].forEach(row => { for (let u = 260 + R() * 10; u < 1360; u += row[1] * (1 + R() * .6) / (QN > .5 ? 1 : 1.7)) house(u, row[0] + (R() - .5) * 8, 7 + R() * 5, 7 + R() * 4, 5 + R() * 5, true); });
  grp.add(kit.inst(kit.unitBox, kit.mProp, boxes, false)); grp.add(kit.inst(kit.roofGeo(1, 1, 1, 0xffffff), kit.mProp, roofs, false));
  F.win = G.glows(win, 2.3, 1.25, .5, 3.4); grp.add(F.win);
  /* 圖外的河岸夜市：沿岸一路排過去，接到圖裡的夜市 */
  const st0 = [G.box(2.6, 1, 1.1, 0x4a3424, 0, .5, 0), G.box(2.7, .08, 1.3, 0x6b4a2a, 0, 1.04, 0)]; [[-1.4, -.9], [1.4, -.9], [-1.4, .9], [1.4, .9]].forEach(p => st0.push(G.cyl(.05, .05, 2.5, 5, 0x2a2018, p[0], 1.25, p[1])));
  for (let k = 0; k < 5; k++) st0.push(G.box(.62, .07, 2.3, k % 2 ? 0xe9dcc0 : 0xb5392a, -1.24 + k * .62, 2.62, 0, .16, 0, 0));
  const stalls = [];
  for (let u = 420; u < 1250; u += 9.5 / (QN > .5 ? 1 : 1.6)) { if (u > 684 && u < 916) continue; [[21.5, Math.PI], [34, 0]].forEach(rw => { if (R() < .22) return; const uu = u + (R() - .5) * 3; stalls.push({ x: uu, y: H(uu, rw[0]), z: Zt(uu) + rw[0], ry: rw[1] }); lan(uu + 1.1, H(uu, rw[0]) + 2.25, Zt(uu) + rw[0] + (rw[1] ? -1.25 : 1.25), .26, null, R() < .5); }); }
  grp.add(kit.inst(G.merge(st0), kit.mProp, stalls, false));
  /* 河上的船：避開圖裡的長幕、看台與碼頭 */
  const list = []; for (let a = 0; a < 21; a++) for (let b = 0; b < 7; b++) { if (R() > .62 * QN + .1) continue; const u = 660 + a * 14 + (R() - .5) * 8, zl = -(70 + b * 15 + (R() - .5) * 8); if (u > 690 && u < 910 && zl > -118) continue; BOATS.push({ x: u, y: WY - .22, z: Z0 + zl, ry: (R() - .5) * .9 + (R() < .5 ? 0 : Math.PI), s: .9 + R() * .35, c: C(0xffffff).multiplyScalar(.75 + R() * .5) }); }
  const farL = []; for (let k = 0; k < 150 * QN; k++) { const u = 200 + R() * 1200, zl = -(470 + R() * 260); farL.push(u, H(u, zl) + 1 + R() * 3, Zt(u) + zl); } F.far = G.glows(farL, 1.9, 1.1, .5, 4.5); grp.add(F.far); }
{ const s = new T.Shape(); s.moveTo(-3.3, 0); s.quadraticCurveTo(0, 1.35, 3.3, 0); s.quadraticCurveTo(0, -1.35, -3.3, 0);
  const hull = G.paint(new T.ExtrudeGeometry(s, { depth: .75, bevelEnabled: false, curveSegments: 8 }).rotateX(-Math.PI / 2), 0x3a271c);
  const inner = G.paint(G.tf(new T.ExtrudeGeometry(s, { depth: .1, bevelEnabled: false, curveSegments: 8 }).rotateX(-Math.PI / 2), 0, .68, 0, 0, 0, 0, .86, 1, .8), 0x5a4030);
  const can = G.paint(G.tf(new T.CylinderGeometry(.95, .95, 2.3, 10, 1, true, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2), -1.0, .7, 0), 0x7a3a22);
  const pole = G.cyl(.05, .05, 2.6, 5, 0x2a2018, 2.6, 2.0, 0);
  const m = kit.inst(G.merge([hull, inner, can, pole]), kit.mProp, BOATS, false); grp.add(m);
  BOATS.forEach(b => lan(b.x + Math.cos(b.ry) * 2.6, WY + 2.9, b.z - Math.sin(b.ry) * 2.6, .3, null, true)); }

/* ================= 河上的紙燈：沿岸那條水道，加上幕後的寬河面 ================= */
const FLOAT = { N: Math.round(700 * QN) };
{ const N = FLOAT.N, g = new T.InstancedBufferGeometry(), b = new T.BoxGeometry(.56, .5, .56); g.index = b.index; g.setAttribute('position', b.attributes.position); g.setAttribute('normal', b.attributes.normal); g.setAttribute('uv', b.attributes.uv);
  const o = new Float32Array(N * 4), c = new Float32Array(N * 3), PC = [[2.6, .95, .3], [2.8, .45, .16], [2.4, 1.5, .8], [1.2, 2.0, 1.7]];
  for (let i = 0; i < N; i++) { const ch = R() < .55, u = ch ? 640 + R() * 320 : 300 + R() * 1000, zl = ch ? -(23.6 + Math.pow(R(), 1.6) * 4.2) : -(108 + Math.pow(R(), 1.3) * 220); o[i * 4] = u; o[i * 4 + 1] = Z0 + zl; o[i * 4 + 2] = R(); o[i * 4 + 3] = .55 + R() * .45; const k = PC[R() < .08 ? 3 : R() * 3 | 0]; c[i * 3] = k[0]; c[i * 3 + 1] = k[1]; c[i * 3 + 2] = k[2]; }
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

/* ================= 照定調圖 v3/15 補上的：長幕後面的高架車站、河岸攤棚、有頂的燈籠橋 =================
 * 圖上看得到的東西：長幕背後是一道石砌高堤，堤上有月台雨棚、整排亮窗的列車、木骨架的兩層站房和塔樓、有頂天橋接樓梯下到後台；
 * 左岸沿河一排瓦頂木攤，掛滿燈籠；遠處的石拱橋上蓋了一條有頂的廊。 */
const HIWIN = [];
{ const TOP = 16.6, zf = pz(106);                                                // 高堤頂、堤的南面
  /* 石堤：一層一層的石砌，前面一排扶壁，頂上一道矮牆 */
  P3.push(G.box(222, TOP - WY + 1.5, 13, 0x9a9080, pu(139), (TOP + WY - 1.5) / 2, pz(112.5)));
  for (let y = WY + .8, k = 0; y < TOP; y += 1.25, k++) P3.push(G.box(222.2, .1, 13.1, k % 2 ? 0x7a7262 : 0x847b6a, pu(139), y, pz(112.5)));
  for (let x = 30; x <= 248; x += 11) P3.push(G.box(1.5, TOP - WY, 1.1, 0x625b4e, pu(x), (TOP + WY) / 2, zf + .5));
  P3.push(G.box(222, 1, .5, 0x8a8272, pu(139), TOP + .5, zf - .2));
  /* 堤上的月台雨棚：木柱一排，屋簷下一盞一盞燈 */
  for (let x = 34; x <= 120; x += 6.5) { P3.push(G.cyl(.15, .17, 4.4, 6, 0x3a2a1e, pu(x), TOP + 2.2, pz(107.6))); if (x < 150) lan(pu(x + 3.2), TOP + 3.7, pz(107.8), .28, 1, true); }
  { const rf = kit.roofGeo(5.6, 1.3, 90, 0x37424a); rf.rotateY(Math.PI / 2); P3.push(G.tf(rf, pu(77), TOP + 4.4, pz(109.6))); P3.push(G.box(90, .25, 5.8, 0x4a3424, pu(77), TOP + 4.3, pz(109.6))); }
  /* 列車：六節，深藍灰車身、金色腰線，整排亮窗朝著河 */
  for (let c = 0; c < 6; c++) { const x0 = 30 + c * 21.4, cx = x0 + 10.2, zc = pz(113.5);
    P3.push(G.box(20.4, 3, 3.1, 0x2c3a44, pu(cx), TOP + 2.1, zc), G.box(20.5, .16, 3.15, 0xc9a24a, pu(cx), TOP + 1.25, zc), G.box(20.2, .5, 2.6, 0x3a4650, pu(cx), TOP + 3.85, zc), G.box(20.6, .7, 2.6, 0x1a1a1a, pu(cx), TOP + .45, zc));
    for (let k = 0; k < 8; k++) HIWIN.push(G.box(1.5, 1.05, .06, 0xffd08a, pu(x0 + 1.6 + k * 2.4), TOP + 2.45, zc + 1.57)); }
  { const x0 = 30 + 6 * 21.4, zc = pz(113.5); P3.push(G.box(9, 3.6, 3.1, 0x22303a, pu(x0 + 4.6), TOP + 2.4, zc), G.cyl(1.3, 1.3, 6, 16, 0x22303a, pu(x0 + 8.5), TOP + 2.5, zc, 0, 0, Math.PI / 2), G.cyl(.4, .5, 1.6, 10, 0x1a1a1a, pu(x0 + 10.2), TOP + 4.4, zc)); HIWIN.push(G.box(1.2, .9, .06, 0xffd08a, pu(x0 + 3), TOP + 3, zc + 1.57)); HALO.push(pu(x0 + 11.6), TOP + 2.2, zc); }
  /* 站房：兩層、奶油白牆、深色木骨架，中間一座塔樓，屋頂掛小旗 */
  const hall = (x0, x1, y0, y1, fl, rh) => { const w = x1 - x0, d = y1 - y0, cx = (x0 + x1) / 2, cz = pz((y0 + y1) / 2), hh = fl * 3.4, zF = pz(y0) + .06;
    P3.push(G.box(w, hh, d, 0xeadfc6, pu(cx), TOP + hh / 2, cz));
    for (let x = x0; x <= x1 + .01; x += 2.2) P3.push(G.box(.22, hh, .2, 0x3a2618, pu(x), TOP + hh / 2, zF));
    for (let f = 0; f <= fl; f++) P3.push(G.box(w + .2, .26, .24, 0x3a2618, pu(cx), TOP + f * 3.4, zF));
    for (let x = x0 + 1.1, k = 0; x < x1 - .5; x += 2.2, k++) for (let f = 0; f < fl; f++) { if ((k + f) % 3 === 2) P3.push(G.box(2.3, .16, .2, 0x3a2618, pu(x), TOP + f * 3.4 + 1.7, zF, 0, 0, (k % 2 ? 1 : -1) * .95)); else HIWIN.push(G.box(1.3, 1.7, .08, 0xffcf86, pu(x), TOP + f * 3.4 + 1.8, zF + .04)); }
    const rf = kit.roofGeo(d + 2, rh, w + 1.6, 0x3a4048); rf.rotateY(Math.PI / 2); P3.push(G.tf(rf, pu(cx), TOP + hh, cz)); return TOP + hh; };
  hall(128, 168, 107, 118, 2, 3.2); const tt = hall(142, 154, 106.4, 116, 3, 3.6);
  [[130, 0x8a6aa8], [166, 0x8a6aa8]].forEach(f => { P3.push(G.cyl(.06, .06, 4, 5, 0x2a2018, pu(f[0]), TOP + 8.8, pz(112))); P3.push(G.box(1.6, .9, .05, f[1], pu(f[0] + .8), TOP + 10.2, pz(112))); });
  P3.push(G.cyl(.06, .06, 3.6, 5, 0x2a2018, pu(148), tt + 4.6, pz(111))); P3.push(G.box(1.5, .85, .05, 0x8a6aa8, pu(148.8), tt + 6, pz(111)));
  /* 有頂天橋：堤上往西伸出去，一排亮窗，西頭一道樓梯下到後台 */
  const BY = TOP + 5.2; P3.push(G.box(46, 3.2, 4, 0xe6d8bc, pu(116), BY + 1.6, pz(104)), G.box(46.4, .3, 4.4, 0x3a2618, pu(116), BY, pz(104)));
  for (let x = 94; x <= 138; x += 2.2) P3.push(G.box(.2, 3.2, .2, 0x3a2618, pu(x), BY + 1.6, pz(104) + 2.05));
  for (let x = 95.1; x < 138; x += 2.2) HIWIN.push(G.box(1.4, 1.3, .06, 0xffd59a, pu(x), BY + 1.9, pz(104) + 2.06));
  { const rf = kit.roofGeo(5.2, 1.2, 47, 0x37424a); rf.rotateY(Math.PI / 2); P3.push(G.tf(rf, pu(116), BY + 3.2, pz(104))); }
  for (let x = 96; x <= 136; x += 8) { kit.beam(B, pu(x), TOP, pz(102.6), pu(x), BY, pz(102.6), .3, .3, DK); kit.beam(B, pu(x), TOP, pz(105.4), pu(x + 4), BY, pz(102.6), .14, .14, DK); }
  /* 樓梯：西頭從天橋斜斜下到後台走道，兩邊扶手 */
  { const n = 26, x0 = 93, x1 = 74, y0 = BY, y1 = -.85; for (let i = 0; i < n; i++) { const f = i / n, x = mix(x0, x1, f), h = mix(y0, y1, f); P3.push(G.box(.8, .18, 3, 0x6b4a2a, pu(x), h, pz(101))); }
    kit.beam(B, pu(x0), y0 + 1, pz(99.4), pu(x1), y1 + 1, pz(99.4), .1, .1, DK); kit.beam(B, pu(x0), y0 + 1, pz(102.6), pu(x1), y1 + 1, pz(102.6), .1, .1, DK);
    for (let k = 1; k < 5; k++) { const x = mix(x0, x1, k / 5), h = mix(y0, y1, k / 5); kit.beam(B, pu(x), -.85, pz(101), pu(x), h, pz(101), .3, .3, DK); } }
  for (let x = 40; x <= 168; x += 16) lan(pu(x), TOP + 1.6, zf + .9, .32, 0, true);
  for (let x = 170; x <= 248; x += 9) { lan(pu(x), TOP - 3, zf + .7, .34, 0, true); lan(pu(x + 4.5), 4, zf + .7, .3, 1, true); }
  /* 長幕前面一排高木柱，頂上拉一條繩、掛小燈籠，像圖上把布幕撐起來那樣 */
  const st = F.y0 + F.H; for (let x = 40; x <= 160.1; x += 10) { kit.beam(B, pu(x), WY - .4, pz(89.5), pu(x), st + 2.2, pz(89.5), .38, .38, DK); lan(pu(x), st + 2.5, pz(89.5), .3, 1, true); }
  kit.beam(B, pu(40), st + 1.8, pz(89.5), pu(160), st + 1.8, pz(89.5), .08, .08, DK); }
/* 左岸沿河的瓦頂木攤（北岸步道靠南那一邊），每攤掛燈籠 */
[[64, 76, '河燈'], [77, 89, '紅豆餅'], [90, 102, '米糕'], [103, 115, '風車'], [116, 128, '糖葫蘆'], [129, 141, '甘蔗汁']].forEach((p, k) => stall(p[0], p[1], 49.4, 55.6, k + 2, p[2]));
/* 燈籠橋的有頂廊：沿著拱一段一段蓋上屋頂 */
for (let y = BR0 + 1; y < BR1; y += 4.2) { const h = brH(y + 2.1); [23.6, 30.4].forEach(x => { P3.push(G.cyl(.13, .15, 3.2, 6, 0x5a2a1a, pu(x), h + 1.6, pz(y))); }); P3.push(G.tf(kit.roofGeo(8.6, 1.5, 4.4, 0x2f3a40), pu(27), h + 3.2, pz(y + 2.1))); P3.push(G.box(8, .2, 4.4, 0x5a2a1a, pu(27), h + 3.15, pz(y + 2.1))); lan(pu(23.8), h + 2.6, pz(y + 2.1), .3, 0, true); lan(pu(30.2), h + 2.6, pz(y + 2.1), .3, 0, true); }
{ const m = new T.Mesh(G.merge(HIWIN), F.hiWin = new T.MeshBasicMaterial({ vertexColors: true })); m.frustumCulled = false; grp.add(m); }

/* ================= 發光的東西合成兩批（燈籠、光暈）；樹、桿、貨、凳子、船 ================= */
F.signMat = buildSigns();
const lanG = G.merge([G.sph(1, 0xffffff, 0, 0, 0, 1, .86, 1), G.cyl(.55, .62, .2, 10, 0x0c0806, 0, .86, 0), G.cyl(.62, .55, .2, 10, 0x0c0806, 0, -.86, 0), G.cyl(.04, .04, .7, 4, 0x0c0806, 0, -1.25, 0)].concat([0, 1, 2, 3].map(k => G.paint(G.tf(new T.TorusGeometry(1.005, .025, 4, 20), 0, 0, 0, 0, k * Math.PI / 4, 0, 1, .86, 1), 0x8a3a20))));
const lanM = new T.InstancedMesh(lanG, new T.MeshBasicMaterial({ vertexColors: true }), LAN.length);
{ const mm = new T.Matrix4(), q = new T.Quaternion(), p = new T.Vector3(), s = new T.Vector3(); LAN.forEach((o, i) => { mm.compose(p.set(o.x, o.y, o.z), q, s.set(o.sx, o.sy, o.sz)); lanM.setMatrixAt(i, mm); lanM.setColorAt(i, o.c); }); lanM.frustumCulled = false; grp.add(lanM); }
F.halos = G.glows(HALO, 1.3, .5, .2, 3.6); grp.add(F.halos);
grp.add(kit.inst(kit.protoLamp, kit.mProp, POLES, false));
grp.add(kit.inst(G.merge([G.box(3, .12, .5, 0x9a6b44, 0, .45, 0), G.box(3, .5, .08, 0x8a5f3c, 0, .75, .3), G.box(.1, .45, .4, 0x3a2618, -1.3, .22, 0), G.box(.1, .45, .4, 0x3a2618, 1.3, .22, 0)]), kit.mProp, BENCH, false));
grp.add(kit.inst(new T.SphereGeometry(1, 8, 6), kit.mProp, GOODS, false));
{ const wg = new T.BufferGeometry(); wg.setAttribute('position', new T.Float32BufferAttribute(WIRE, 3)); const wl = new T.LineSegments(wg, new T.LineBasicMaterial({ color: 0x0a0a0c, transparent: true, opacity: .7 })); wl.frustumCulled = false; grp.add(wl); }
{ const m = new T.Mesh(G.merge(P3), kit.mProp); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; grp.add(m); const b = kit.beams(B, kit.mProp); grp.add(b); }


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
const K = PU.half / F.half;                                       // 幕上 1 公尺 = 戲偶座標幾個單位
const LIGHT = [.45, .05, 0, .05, 1, .3];                           // 早晨、早上、中午、下午、晚上、深夜：燈籠亮幾分（照圖上的時段標註）
let wFollow = 0, lastT = 0, lastSe = -1, lastPer = -1, lk = 0, show = 0;
const _m4 = new T.Matrix4(), _q4 = new T.Quaternion(), _p4 = new T.Vector3(), _s4 = new T.Vector3(), _e4 = new T.Euler(), _c4 = new T.Color();
world.tick.push((dt, t) => {
  const r = mod(F.u - st.S + L / 2, L) - L / 2;                 // 大燈在列車前方幾公尺
  if (!grp.visible || Math.abs(r) > 1150) return;
  const se = clock.season, per = clock.period, sdt = clamp(t - lastT, 0, .1) || .05; lastT = t;
  if (se !== lastSe) { lastSe = se; paintGround(se); paintTrees(se); summer.visible = se === 1; if (JY.walk && JY.walk.dirty) JY.walk.dirty(); }
  if (per !== lastPer) { lastPer = per; placePeople(per); FLOAT.g.instanceCount = Math.round(FLOAT.N * [.15, 0, 0, 0, 1, .35][per]); }
  /* 燈：晚上全亮，深夜與早晨只留引路的燈；白天燈籠只是紙的顏色 */
  const snap = JY.SHOT ? 1 : 0; lk += (LIGHT[per] * mix(1, .4, clock.day) - lk) * Math.max(snap, Math.min(1, sdt * 1.5)); show += ((per === 4 ? 1 : 0) - show) * Math.max(snap, Math.min(1, sdt * .8));
  lanM.material.color.setScalar(mix(.3, 1, lk)); F.halos.material.color.setRGB(1.3 * lk, .5 * lk, .2 * lk);
  const nightK = clamp(1 - clock.day + .1, 0, 1); F.win.material.color.setRGB(2.3 * nightK, 1.25 * nightK, .5 * nightK); F.far.material.color.setRGB(1.9 * nightK, 1.1 * nightK, .5 * nightK); if (F.hiWin) F.hiWin.color.setScalar(.35 + .9 * nightK);
  F.signMat.emissiveIntensity = .06 + .32 * lk;
  F.gmat.roughness = mix(.62, 1.7, clock.day); F.gmat.envMapIntensity = mix(1.1, .35, clock.day);
  F.lens.color.setRGB(mix(.22, 4.2, show), mix(.2, 2.6, show), mix(.16, 1.1, show)); F.halo.material.color.setRGB(1.8 * show, 1.0 * show, .4 * show); F.beam.uniforms.uK.value = show; F.show = show;
  if (show > .01 && Math.abs(r) < 900) { world.lamp.color.setRGB(1, .66, .32); world.lamp.intensity = 420 * sstep(900, 600, Math.abs(r)) * show; world.lamp.position.set(grp.position.x + F.lampPos.x, F.lampPos.y, F.lampPos.z); }
  { const a = pal.hemiInt * .32, b = pal.keyInt * .09, hs = pal.hemiSky, ky = pal.key; scrU.uAmb.value.setRGB(hs.r * a + ky.r * b, hs.g * a + ky.g * b, hs.b * a + ky.b * b); }
  /* 影子在幕上的位置（幕中央是 0），換成戲偶的單位 */
  const hu = -F.M * r * K, tailU = hu - F.M * TL * K;
  const onScr = hu > -PU.half - 12 && tailU < PU.half + 12, hot = onScr && show > .05;
  const want = (show > .5 && hu > -PU.half - 30 && hu < PU.half + 150) ? 1 : 0; wFollow += (want - wFollow) * Math.min(1, sdt * 1.6); const w = JY.smooth(wFollow);
  /* 高架橋上的小火車：從左邊山洞鑽出來，一路往右開出幕外，再繞回來 */
  { const span = 420, px = mod(t * 7, span) - 190, bob = Math.sin(t * 10) * .05, ry = VY + 1.6 + bob;
    ptrain.loco.position.set(px, ry, 0); const c0 = px - 28.2 * TS, c1 = c0 - 24.9 * TS; ptrain.cars[0].position.set(c0, ry, 0); ptrain.cars[1].position.set(c1, ry, 0);
    ptrain.wheels.forEach(wl => { const base = wl[3] == null ? px : wl[3] ? c1 : c0; wl[0].position.set(base + wl[1] * TS, ry + wl[2] * TS - bob, 0); wl[0].rotation.z = -(t * 7) / (wl[2] * TS); });
    ptrain.puffs.forEach((p, i) => { const age = mod(t * 1.1 - i / ptrain.puffs.length * 6.6, 6.6) / 6.6, x0 = px + 4.5 * TS - age * 22, y0 = ry + 13.4 * TS + age * 9;
      p.position.set(x0, y0, 0); p.scale.setScalar(.35 + age * 1.3); p.material.opacity = (px > -100 ? 1 : 0) * sstep(0, .08, age) * (1 - sstep(.45, 1, age)) * .92; }); }
  /* 旅人：沿地平線往右走；我們的影子一上幕，靠近車頭的人就停下來、跳兩下跟車打招呼 */
  TRAV.forEach(o => { const near = hot ? 1 - sstep(14, 42, Math.abs(hu - 6 - o.x)) : 0; o.stop = (o.stop || 0) + (near - (o.stop || 0)) * Math.min(1, sdt * 3);
    o.x += o.v * 5 * sdt * (1 - o.stop); if (o.x > PU.half + 14) o.x -= PU.half * 2 + 28; o.ph += o.v * 5 * sdt * (1 - o.stop) / (2.1 * o.s);
    const sw = Math.sin(o.ph) * .5 * (1 - o.stop), bob = Math.abs(Math.cos(o.ph)) * .22 * o.s * (1 - o.stop), jump = Math.abs(Math.sin(t * 5.4 + o.x)) * 1.6 * o.stop, hip = GND_Y + (LEG - .2) * o.s;
    o.L[0].position.set(o.x - .15 * o.s, hip + jump, 0); o.L[1].position.set(o.x + .15 * o.s, hip + jump, 0); o.L[0].rotation.z = sw; o.L[1].rotation.z = -sw;
    o.b.position.set(o.x, hip + bob + jump, 0); o.b.rotation.z = .04 * Math.sin(o.ph * 2) + .1 * o.stop * Math.sin(t * 9 + o.x); });
  cranes.forEach(c => { const x = mod(c.x0 + t * (5 + 5 * w), 330) - 165, y = c.y0 + 1.6 * Math.sin(t * .8 + c.ph); c.b.position.set(x, y, 0); c.b.scale.y = .35 + .65 * Math.abs(Math.sin(t * 5.2 + c.ph)); c.b.rotation.z = .12 * Math.sin(t * .8 + c.ph); });
  scrU.uLamp.value.set(r, F.lampY); scrU.uOn.value = hot ? 1 : 0; scrU.uGlow.value = show; F.hot = hot;
  renderLayers(hot);
  /* 自己放的紙燈 */
  MINE.list = MINE.list.filter(o => st.time - o.t < 240); const pa = MINE.pts.geometry.attributes.position; let n = 0;
  MINE.list.forEach(o => { const a = st.time - o.t, px = o.x - a * .3 - Math.sin(a * .2 + o.ph) * .4, py = Math.min(o.y + a * .06, 69.6), x = pu(px), z = pz(py), y = WY + .3 + Math.sin(a * 1.4 + o.ph) * .05;
    _e4.set(0, a * .1 + o.ph, 0); _q4.setFromEuler(_e4); _m4.compose(_p4.set(x, y, z), _q4, _s4.setScalar(Math.min(1, a * 2))); MINE.m.setMatrixAt(n, _m4); _c4.copy(o.c).multiplyScalar(mix(.5, 1, Math.max(lk, .3))); MINE.m.setColorAt(n, _c4); pa.setXYZ(n, x, y + .2, z); n++; });
  MINE.m.count = n; MINE.m.instanceMatrix.needsUpdate = true; if (MINE.m.instanceColor) MINE.m.instanceColor.needsUpdate = true; pa.needsUpdate = true; MINE.pts.geometry.setDrawRange(0, n); MINE.pts.material.opacity = mix(.25, 1, Math.max(lk, 1 - clock.day));
});

/* ================= 下車走走：照平面圖哪裡能走、多高、哪裡有事可做 ================= */
const HT = { platform: -.55, lamp_platform: -.75, backstage: -.85, backstage_west_link: -.85, screen_west_access: -.85, screen_east_access: -.85, viewing_deck: -.85, viewing_deck_west_pier: -.85, viewing_deck_east_pier: -.85, viewing_boat_gangways: -.9, dock: -.85, dock_pier: -.85 };
const stamp = k => { try { const s = JSON.parse(localStorage.getItem('yehang.stamps') || '{}'); if (s[k]) return false; s[k] = Date.now(); localStorage.setItem('yehang.stamps', JSON.stringify(s)); return true; } catch (e) { return false; } };
const open = () => clock.period >= 1 && clock.period <= 4, closed = () => clock.period === 0 ? '天才剛亮，攤子還沒開張。' : '這麼晚了，攤子收了。明天晚上再來。';
const pick = a => a[Math.random() * a.length | 0];
JY.stations = JY.stations || [];
JY.stations[0] = { id: 'ferry', name: '燈籠渡口', plan: PL, U0, TY, stop: pu(92), over: { rail_footbridge: 1 },
  active: z => z.id !== 'summer_ice_stall' || clock.season === 1,
  /* 鏡頭不能穿過的實心東西（圖上 x0, x1, y0, y1, 底, 頂） */
  solid: [[22, 56, 46.8, 54.4, 2.8, 4.8], [5.4, 12.6, 36.8, 49.2, FB.top + 2.2, FB.top + 4.2], [16, 76, 27, 36.6, -1, 4.9], [16, 76, 7.4, 17, -1, 4.9], [180.6, 194.4, 47.6, 58.4, -1, 5.8],
    [8.6, 21.4, 100.6, 111.4, -1, 6.2], [39, 161, 93, 95.2, -2, 17.6], [95.5, 104.5, 12.5, 21.5, -1, 4.6]],
  height: (id, x, y) => id === 'rail_footbridge' ? fbH(y) : id === 'lantern_bridge' ? brH(y) : id === 'lantern_steps' ? stepH(y) : (HT[id] != null ? HT[id] : GND),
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
    { x: 23.5, y: 102.6, r: 3.2, label: '偶具房', act: W => W.say('偶具房裡收著今晚上台的戲偶：六個趕車的旅人（皮箱、傘、燈籠、手杖、大背包、地圖）、一列跑在高架橋上的小火車、四隻燕子。全是牛皮刻的，鏤空的地方會透光。') }
  ]
};
})();
