/* 夜航・外景旅程（第四站：空白站）
 * 照 GPT 畫的平面圖蓋（reference/journey/plans/blank.json，資料在 plans.js）：圖上 1 格就是 1 公尺，x 沿鐵軌、y 往北。
 * 這一站還沒畫完：地面、房子、樹、田都只有鉛筆線。你走過的地方才會上色——腳下一圈一圈染開，走近的東西整個亮起顏色。
 * 上過的顏色會記住（存在這台裝置上）；爬上巨大的橡皮擦可以把整站擦回鉛筆稿，重新畫一次。
 * 下車可以走：輪廓月台 → 走過才上色的小路 → 站房（進得去）→ 巨鉛筆、橡皮擦、巨尺、削鉛筆機（都有木梯可以爬上去）
 *   → 田地、樹林、池塘木棧橋、風車、小屋（進得去）、夏季座位。鐵軌以南是未繪原野，不能走。
 * 跟著台灣時間變（照圖上的標註）：早晨田邊有露珠；早上林緣花開；中午影子短；下午風起、風車轉快；晚上亮燈、深夜燈轉微光。
 *   春天花、夏天濃蔭與夏季座位、秋天落葉、冬天薄雪與池面薄冰（冰上不能走）。
 */
(function () {
'use strict';
const JY = window.JY; if (!JY || JY.failed || !JY.PLANS || !JY.craft) return;
const T = JY.T, G = JY.G, TIER = JY.TIER, SEG = JY.SEG, L = JY.L, Zt = JY.Zt, mix = JY.mix, clamp = JY.clamp, sstep = JY.sstep, mod = JY.mod, U = JY.SKYU, st = JY.state, world = JY.world, kit = world.kit, clock = JY.clock;
const CR = JY.craft, I = 3, BASE = I * SEG, grp = world.biomes[I], R = JY.rng(4400), C = kit.C;
const PL = JY.PLANS.blank, U0 = 700, TY = PL.track.y, Z0 = Zt(BASE + U0 + 100);
const pu = x => U0 + x, pz = y => Z0 + TY - y;
const M = world.blank = { U0, TY, Z0 };
const GND = -1, PLT = -.5, FLR = -.85, PIER = -.75;

/* 世界地形：站的範圍壓平，地面由下面那張紙負責 */
world.carve.push((x, z) => { const u = mod(x - BASE - U0 + L / 2, L) - L / 2, py = TY - z;
  const d = Math.hypot(Math.max(-u, u - 200, 0), Math.max(-py, py - 120, 0)); return d > 30 ? null : [1 - sstep(4, 30, d), -1.35]; });
grp.add(kit.buildTerrain(I)); kit.buildTrack(I);

/* ================= 會上色的東西：每一樣自己一個材質，沒走過是鉛筆稿的紙色，走過就慢慢染上真顏色 ================= */
const OBJ = [], OBJ_BY = {};
const paintMat = () => { const u = { uPaint: { value: 0 } }, m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .82, metalness: 0, envMapIntensity: .6 });
  m.onBeforeCompile = sh => { sh.uniforms.uPaint = u.uPaint; sh.fragmentShader = 'uniform float uPaint;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
  { float l=dot(diffuseColor.rgb,vec3(.3,.59,.11)); vec3 paper=vec3(.93,.91,.87)*(.78+.3*l); diffuseColor.rgb=mix(paper,diffuseColor.rgb,uPaint); }`); };
  m.customProgramCacheKey = () => 'blank-paint'; m.userData.u = u; return m; };
/* 一樣東西：名字、中心、多近算走到、零件清單 */
function obj(id, name, x, y, r, parts, extra) { const m = paintMat(), mesh = new T.Mesh(G.merge(parts), m); mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false; grp.add(mesh);
  const o = Object.assign({ id, name, x, y, r, mesh, mat: m, p: 0, want: 0 }, extra || {}); OBJ.push(o); OBJ_BY[id] = o; return o; }
const bx = (w, h, d, hex, x, y, z, rx, ry, rz) => G.box(w, h, d, hex, pu(x), y, pz(z), rx, ry, rz);       // 圖上的中心 (x, z=圖 y)、高度 y
const cy = (rt, rb, h, seg, hex, x, y, z, rx, ry, rz) => G.cyl(rt, rb, h, seg, hex, pu(x), y, pz(z), rx, ry, rz);
const WOOD = [0x8a6a48, 0x9a7650, 0x7a5c3e];

/* ================= 月台（粉色規劃色的輪廓月台）、站牌、站房 ================= */
{ const p = []; p.push(bx(43, .5, 12.6, 0xe3b5b0, 88.5, PLT - .25, 29.7)); for (let x = 67.5; x < 110; x += 1.2) p.push(bx(1.1, .04, 12.4, (x | 0) % 2 ? 0xe8c2bb : 0xdcaaa4, x + .55, PLT + .02, 29.7));
  p.push(bx(43, .06, .5, 0xe9c46a, 88.5, PLT + .04, 23.8));
  obj('platform', '月台', 93.5, 29.5, 9, p); }
{ const p = []; [73.5, 80.5].forEach(x => p.push(cy(.09, .09, 3.2, 8, 0x3a3e46, x, PLT + 1.6, 31)));
  obj('sign', '站牌', 77, 31, 4, p); }
const SIGN = (() => { const tex = G.ctex(512, 160, g => { g.fillStyle = '#f4efe4'; g.fillRect(0, 0, 512, 160); g.strokeStyle = '#4a4a50'; g.lineWidth = 5; for (let k = 0; k < 3; k++) { g.beginPath(); g.rect(10 + k * 1.5, 10 + k, 492 - k * 2, 140 - k * 2); g.stroke(); }
    g.fillStyle = '#2e2e34'; g.font = '700 82px "Noto Serif TC","Noto Sans TC",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; if ('letterSpacing' in g) g.letterSpacing = '24px'; g.fillText('空白站', 268, 72);
    g.font = '500 24px "Noto Sans TC",sans-serif'; if ('letterSpacing' in g) g.letterSpacing = '6px'; g.fillText('BLANK　·　走過才上色', 256, 132); });
  const m = new T.Mesh(new T.PlaneGeometry(7.6, 2.4), new T.MeshStandardMaterial({ map: tex, roughness: .8, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: .25, side: T.DoubleSide })); m.position.set(pu(77), PLT + 2.9, pz(31)); grp.add(m); return m; })();
/* 站房：x 59–80、y 35–51，門在南牆 (70,36)，屋頂走進去就掀開 */
const STN = { x0: 59, x1: 80, y0: 35, y1: 51, h: 3.6 };
{ const { x0, x1, y0, y1, h } = STN, p = [], wall = (a, b, w, d) => { p.push(bx(w, h, d, 0xe9dcc4, a + w / 2, GND + h / 2, b + d / 2)); p.push(bx(w + .02, .5, d + .02, 0x6f8fb0, a + w / 2, GND + .25, b + d / 2)); };
  p.push(bx(x1 - x0, .15, y1 - y0, 0xc9b28c, (x0 + x1) / 2, FLR - .075, (y0 + y1) / 2));
  wall(x0, y0, 9.5, .4); wall(71.5, y0, x1 - 71.5, .4); wall(x0, y1 - .4, x1 - x0, .4); wall(x0, y0, .4, y1 - y0); wall(x1 - .4, y0, .4, y1 - y0);
  p.push(bx(3, .6, .4, 0xe9dcc4, 70, GND + h - .3, y0 + .2));
  [[62, y0 + .02], [76, y0 + .02], [x0 + .02, 44], [x1 - .02, 44]].forEach((q, k) => p.push(bx(k < 2 ? 2.6 : .06, 1.4, k < 2 ? .06 : 2.6, 0xbfe0f0, q[0], GND + 2, q[1])));
  /* 屋裡：木長椅、售票窗口、一張空白的時刻表 */
  p.push(bx(6, .45, 1.2, 0x9a7650, 64, FLR + .45, 48.6), bx(4, 1.1, 1.4, 0x7a5c3e, 74, FLR + .55, 49.2), bx(3.4, 2, .1, 0xf8f4ea, 69.5, FLR + 1.8, 50.55));
  obj('station', '站房', 69.5, 43, 9, p);
  const rf = [], W2 = (y1 - y0) / 2 + .8, pitch = .5;
  for (const s of [-1, 1]) rf.push(G.box(x1 - x0 + 1.4, .2, W2 / Math.cos(pitch), 0xa8524a, pu((x0 + x1) / 2), GND + h + W2 * Math.tan(pitch) / 2, pz((y0 + y1) / 2) + s * W2 / 2, s * pitch, 0, 0));
  M.stnRoof = obj('stnroof', '站房屋頂', 69.5, 43, 9, rf).mesh; }

/* ================= 巨大文具（都可以爬上去） ================= */
const PEN = { r: 3.4, y: 53, x0: 15, x1: 54 }, PTOP = GND + 1.732 * PEN.r;
{ const p = [], c = GND + .866 * PEN.r, lay = (g, x) => G.tf(g, pu(x), c, pz(PEN.y), 0, 0, Math.PI / 2);
  p.push(G.paint(lay(new T.CylinderGeometry(PEN.r, PEN.r, 24, 6), 31), 0xf2c230));                                // 筆桿（黃）
  for (let k = 0; k < 6; k++) { const a = k / 6 * 6.2832; p.push(G.paint(G.tf(new T.BoxGeometry(24.04, .06, .3), pu(31), c + Math.cos(a) * PEN.r * .866, pz(PEN.y) + Math.sin(a) * PEN.r * .866, a, 0, 0), 0xd9a520)); }
  p.push(G.paint(lay(new T.CylinderGeometry(PEN.r * 1.02, PEN.r * 1.02, 2.2, 16), 18), 0xc9ccd2), G.paint(lay(new T.CylinderGeometry(PEN.r * .98, PEN.r * .98, 2.8, 16), 15.6), 0xe58f9e));   // 金屬圈、橡皮頭
  p.push(G.paint(G.tf(new T.CylinderGeometry(PEN.r * .35, PEN.r, 8, 6), pu(47), c, pz(PEN.y), 0, 0, -Math.PI / 2), 0xe7c49a));                   // 削好的木頭
  p.push(G.paint(G.tf(new T.ConeGeometry(PEN.r * .35, 3, 6), pu(52.5), c, pz(PEN.y), 0, 0, -Math.PI / 2), 0x34343c));                           // 筆芯
  /* 木梯：南側，從 (27.5,44) 爬到筆桿頂 */
  for (let k = 0; k < 15; k++) { const f = (k + .5) / 15; p.push(bx(1.8, .07, .28, WOOD[k % 3], 27.5, mix(GND, PTOP, f), mix(44, 50.6, f))); }
  for (const sx of [-.95, .95]) { const g = new T.BoxGeometry(.12, .12, Math.hypot(6.6, PTOP - GND) + .4); G.tf(g, pu(27.5 + sx), (GND + PTOP) / 2, pz(47.3), Math.atan2(PTOP - GND, 6.6), 0, 0); p.push(G.paint(g, 0x6a4c34)); }
  obj('pencil', '巨鉛筆', 32, 53, 9, p); }
const ERA = { x0: 38, x1: 61, y0: 66, y1: 78.5, h: 4.5 }, ETOP = GND + ERA.h;
{ const p = [], cx = (ERA.x0 + ERA.x1) / 2, cyy = (ERA.y0 + ERA.y1) / 2, w = ERA.x1 - ERA.x0, d = ERA.y1 - ERA.y0;
  const sh = new T.Shape(), rr = 1.6; sh.moveTo(-w / 2 + rr, -d / 2); sh.lineTo(w / 2 - rr, -d / 2); sh.quadraticCurveTo(w / 2, -d / 2, w / 2, -d / 2 + rr); sh.lineTo(w / 2, d / 2 - rr); sh.quadraticCurveTo(w / 2, d / 2, w / 2 - rr, d / 2); sh.lineTo(-w / 2 + rr, d / 2); sh.quadraticCurveTo(-w / 2, d / 2, -w / 2, d / 2 - rr); sh.lineTo(-w / 2, -d / 2 + rr); sh.quadraticCurveTo(-w / 2, -d / 2, -w / 2 + rr, -d / 2);
  const g = new T.ExtrudeGeometry(sh, { depth: ERA.h, bevelEnabled: true, bevelThickness: .4, bevelSize: .4, bevelSegments: 3, curveSegments: 6 }); g.rotateX(-Math.PI / 2); G.tf(g, pu(cx), GND, pz(cyy)); p.push(G.paint(g, 0xf4f1ea));
  p.push(bx(9, ERA.h + .9, d + .9, 0x3f78c8, cx + 4, GND + ERA.h / 2 + .2, cyy));                                                         // 紙套
  for (let k = 0; k < 12; k++) { const f = (k + .5) / 12; p.push(bx(1.8, .07, .28, WOOD[k % 3], 46, mix(GND, ETOP, f), mix(60.4, 65.9, f))); }
  obj('eraser', '橡皮擦', 49.5, 72, 9, p); }
const RUL = { x0: 75, x1: 117, y0: 59, y1: 69, h: 1.6 }, RTOP = GND + RUL.h;
M.rulerTex = G.ctex(1024, 256, g => { g.fillStyle = '#f2e6c4'; g.fillRect(0, 0, 1024, 256); g.strokeStyle = '#3a3a40'; g.fillStyle = '#3a3a40'; g.font = '600 20px sans-serif'; g.textAlign = 'center';
  for (let k = 0; k <= 420; k++) { const x = 12 + k * 1000 / 420, l = k % 10 === 0 ? 46 : k % 5 === 0 ? 30 : 16; g.lineWidth = k % 10 === 0 ? 2.4 : 1.2; g.beginPath(); g.moveTo(x, 256); g.lineTo(x, 256 - l); g.stroke(); if (k % 10 === 0) g.fillText(String(k / 10), x, 256 - 56); } });
{ const p = [], cx = (RUL.x0 + RUL.x1) / 2, cyy = (RUL.y0 + RUL.y1) / 2; p.push(bx(RUL.x1 - RUL.x0, RUL.h, RUL.y1 - RUL.y0, 0xf2e6c4, cx, GND + RUL.h / 2, cyy));
  for (let k = 0; k < 14; k++) { const f = (k + .5) / 14; p.push(bx(1.8, .07, .3, WOOD[k % 3], 92.6, mix(GND, RTOP, f), mix(50.6, 58.6, f))); }
  obj('ruler', '巨尺', 96, 64, 11, p);
  const top = new T.Mesh(new T.PlaneGeometry(RUL.x1 - RUL.x0, RUL.y1 - RUL.y0), new T.MeshStandardMaterial({ map: M.rulerTex, roughness: .7, transparent: true, opacity: 1 })); top.rotation.x = -Math.PI / 2; top.position.set(pu(cx), RTOP + .02, pz(cyy)); grp.add(top); M.rulerTop = top; }
const SHL = [138.6, 45.6, 0, 133.2, 49.5];
const SHP = { x0: 124, x1: 149, y0: 49.5, y1: 75, h: 6.5, hx: 129.5, hy: 62, hr: 4.5 }, STOP_ = GND + SHP.h;
{ const p = [], cx = (SHP.x0 + SHP.x1) / 2, cyy = (SHP.y0 + SHP.y1) / 2; p.push(bx(SHP.x1 - SHP.x0, SHP.h, SHP.y1 - SHP.y0, 0xc0392b, cx, GND + SHP.h / 2, cyy));
  p.push(bx(SHP.x1 - SHP.x0 + .2, .3, SHP.y1 - SHP.y0 + .2, 0xd7dbe0, cx, STOP_ - .1, cyy));
  p.push(cy(SHP.hr, SHP.hr, .4, 24, 0x1c1c22, SHP.hx, STOP_ + .02, SHP.hy), cy(SHP.hr + .35, SHP.hr + .35, .3, 24, 0xb8bcc4, SHP.hx, STOP_ + .05, SHP.hy));        // 削筆孔
  p.push(G.paint(G.tf(new T.BoxGeometry(16, .25, 5), pu(133), STOP_ + .25, pz(54.5), 0, 0, .06), 0xe8ecf0));                                                     // 刀口
  for (let k = 0; k < 8; k++) p.push(bx(.12, .02, 4.6, 0x1c1c22, 125.6 + k * 2, STOP_ + .4, 54.5));
  p.push(cy(.5, .5, 3, 12, 0x9aa0a8, 150.5, GND + 4, 62, 0, 0, Math.PI / 2), bx(.6, 6, .6, 0x9aa0a8, 152, GND + 3.6, 62), cy(.8, .8, 1.6, 12, 0x2a2a30, 152, GND + .8, 62, 0, 0, Math.PI / 2));   // 把手
  { const L = SHL, ry = Math.atan2(-(L[4] - L[1]), -(L[3] - L[0])) + Math.PI / 2; for (let k = 0; k < 18; k++) { const f = (k + .5) / 18; p.push(G.paint(G.tf(new T.BoxGeometry(1.8, .07, .3), pu(mix(L[0], L[3], f)), mix(GND, STOP_, f), pz(mix(L[1], L[4], f)), 0, ry, 0), WOOD[k % 3])); } }
  obj('sharpener', '削鉛筆機', 136, 62, 12, p); }

/* ================= 田地（x 3–40、y 80–103）：低圍籬、田畦，南側 (22,81) 留入口 ================= */
{ const p = [], fx0 = 3.5, fx1 = 39.5, fy0 = 80.5, fy1 = 102.5;
  const fence = (x0, y0, x1, y1) => { const n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 2); for (let k = 0; k <= n; k++) p.push(cy(.07, .08, 1.1, 5, 0x8a6a48, mix(x0, x1, k / n), GND + .55, mix(y0, y1, k / n)));
    p.push(G.paint(G.tf(new T.BoxGeometry(Math.hypot(x1 - x0, y1 - y0), .08, .08), pu((x0 + x1) / 2), GND + .9, pz((y0 + y1) / 2), 0, -Math.atan2(y1 - y0, x1 - x0), 0), 0x9a7650)); };
  fence(fx0, fy0, 20.6, fy0); fence(23.4, fy0, fx1, fy0); fence(fx0, fy1, fx1, fy1); fence(fx0, fy0, fx0, fy1); fence(fx1, fy0, fx1, fy1);
  for (let y = 83; y < 102; y += 2.2) { [[5, 20.4], [23.6, 38]].forEach(s => { p.push(bx(s[1] - s[0], .35, 1.1, 0x6b4f36, (s[0] + s[1]) / 2, GND + .17, y));
    for (let x = s[0] + .5; x < s[1]; x += .9) p.push(G.paint(G.tf(new T.ConeGeometry(.28, .7 + R() * .3, 5), pu(x), GND + .65, pz(y)), [0x6fa04a, 0x84b25a, 0x5d8f3e][(x * 3 | 0) % 3])); }); }
  /* 稻草人 */
  p.push(cy(.08, .08, 2.6, 5, 0x7a5c3e, 30, GND + 1.3, 92), bx(2.2, .1, .1, 0x7a5c3e, 30, GND + 2.1, 92), G.sph(.38, 0xe8d8a8, pu(30), GND + 2.7, pz(92)), cy(.6, .2, .3, 10, 0xc0392b, 30, GND + 3.05, 92));
  obj('field', '田地', 21.5, 91, 12, p); }

/* ================= 站房前到巨鉛筆、巨尺之間的路燈；月台燈、路口燈、小屋門外燈 ================= */
const LAMPS = [[84.5, 27.5, PLT], [106, 39, GND], [178.5, 96.5, GND], [62, 63, GND], [116.5, 78, GND]], HALO = [];
{ const P = LAMPS.map(l => ({ x: pu(l[0]), y: l[2], z: pz(l[1]), ry: R() * 6 })); grp.add(kit.inst(kit.protoLamp, kit.mProp, P, true)); LAMPS.forEach(l => HALO.push(pu(l[0]), l[2] + 4.22, pz(l[1]) + .7));
  M.halo = G.glows(HALO, 1.5, .85, .4, 2.6); grp.add(M.halo); M.bulbs = new T.Mesh(G.merge(LAMPS.map(l => G.sph(.17, 0xffffff, pu(l[0]), l[2] + 4.22, pz(l[1]) + .7))), new T.MeshBasicMaterial({ color: 0xffffff })); grp.add(M.bulbs); }

/* ================= 池塘（x 99–142、y 85–111）與南岸木棧橋 ================= */
const POND = { x: 120.5, y: 98, rx: 20.5, ry: 12.2 };
const pondR = a => 1 + .1 * Math.sin(3 * a + .7) + .05 * Math.sin(5 * a + 2);
const inPond = (x, y) => { const dx = (x - POND.x) / POND.rx, dy = (y - POND.y) / POND.ry, a = Math.atan2(dy, dx); return Math.hypot(dx, dy) < pondR(a); };
{ const sh = new T.Shape(); for (let k = 0; k <= 60; k++) { const a = k / 60 * 6.2832, r = pondR(a); const x = POND.rx * r * Math.cos(a), y = POND.ry * r * Math.sin(a); k ? sh.lineTo(x, -y) : sh.moveTo(x, -y); }
  const g = new T.ShapeGeometry(sh, 32); g.rotateX(-Math.PI / 2); G.tf(g, pu(POND.x), GND + .03, pz(POND.y));
  M.pondMat = new T.MeshStandardMaterial({ color: 0x9cc4d8, roughness: .08, metalness: .25, envMapIntensity: 1.5 }); const pm = new T.Mesh(g, M.pondMat); pm.frustumCulled = false; pm.receiveShadow = true; grp.add(pm);
  const p = []; for (let k = 0; k < 46; k++) { const a = k / 46 * 6.2832 + R() * .1, r = pondR(a) * (1.02 + R() * .05), x = POND.x + POND.rx * r * Math.cos(a), y = POND.y + POND.ry * r * Math.sin(a);
    if (Math.abs(x - 116.5) < 3 && y < POND.y) continue; p.push(G.paint(G.tf(new T.IcosahedronGeometry(.35 + R() * .45, 0), pu(x), GND + .05, pz(y), R(), R(), R()), 0x9a958c));
    if (k % 2) for (let j = 0; j < 4; j++) p.push(G.paint(G.tf(new T.ConeGeometry(.05, 1.4 + R() * .8, 3), pu(x + (R() - .5) * 1.2), GND + .8, pz(y + (R() - .5) * 1.2), (R() - .5) * .3, 0, (R() - .5) * .3), 0x8a9a5a)); }
  for (let y = 80.2; y < 88.8; y += .62) p.push(bx(4, .12, .55, WOOD[(y * 3 | 0) % 3], 116.5, PIER, y + .3));
  for (const x of [114.6, 118.4]) { for (let y = 80.5; y <= 88.6; y += 2.7) p.push(cy(.12, .14, 1.6, 6, 0x5a3e2c, x, PIER - .2, y)); p.push(bx(.08, .08, 8.4, 0x5a3e2c, x, PIER + 1, 84.6)); }
  obj('pond', '池塘', 116.5, 86, 8, p); }

/* ================= 小屋（x 155–174、y 94–112），門在南 (162,94)，進得去 ================= */
const COT = { x0: 155, x1: 174, y0: 94, y1: 112, h: 3.2 };
{ const { x0, x1, y0, y1, h } = COT, p = [], wall = (a, b, w, d) => p.push(bx(w, h, d, 0xf0e2c8, a + w / 2, GND + h / 2, b + d / 2));
  p.push(bx(x1 - x0, .15, y1 - y0, 0xb08a5a, (x0 + x1) / 2, FLR - .075, (y0 + y1) / 2));
  wall(x0, y0, 5.5, .4); wall(163.5, y0, x1 - 163.5, .4); wall(x0, y1 - .4, x1 - x0, .4); wall(x0, y0, .4, y1 - y0); wall(x1 - .4, y0, .4, y1 - y0); p.push(bx(3, .5, .4, 0xf0e2c8, 162, GND + h - .25, y0 + .2));
  [[157.5, y0 + .02], [169, y0 + .02], [x0 + .02, 104], [x1 - .02, 104]].forEach((q, k) => p.push(bx(k < 2 ? 2.2 : .06, 1.3, k < 2 ? .06 : 2.2, 0xfff1c8, q[0], GND + 1.9, q[1])));
  p.push(bx(4.2, .55, 2.2, 0x8a6a48, 158, FLR + .5, 109.5), bx(4, .2, 2, 0xd8e4ee, 158, FLR + .85, 109.5), bx(2.4, .08, 1.6, 0x9a7650, 168, FLR + .8, 103), bx(1.2, 1.6, 1.2, 0x5a5048, 171.8, FLR + .8, 110.6));
  obj('cottage', '小屋', 164.5, 100, 9, p);
  const rf = [], W2 = (y1 - y0) / 2 + .8, pitch = .55; for (const s of [-1, 1]) rf.push(G.box(x1 - x0 + 1.4, .2, W2 / Math.cos(pitch), 0x5a7a9a, pu((x0 + x1) / 2), GND + h + W2 * Math.tan(pitch) / 2, pz((y0 + y1) / 2) + s * W2 / 2, s * pitch, 0, 0));
  rf.push(G.box(1, 2.2, 1, 0x8a7a6a, pu(170), GND + h + 3.2, pz(108)));
  M.cotRoof = obj('cotroof', '小屋屋頂', 164.5, 100, 9, rf).mesh; }

/* ================= 夏季座位（x 165–182、y 81–92）：棚架、圓桌、椅子 ================= */
const summer = new T.Group(); grp.add(summer);
{ const p = []; [[166, 82], [181, 82], [166, 91], [181, 91]].forEach(q => p.push(cy(.09, .09, 2.8, 6, 0xf4f1ea, q[0], GND + 1.4, q[1])));
  for (let x = 166; x <= 181; x += 1.5) p.push(bx(.12, .12, 9.4, 0xf4f1ea, x, GND + 2.85, 86.5)); p.push(bx(15.4, .14, .14, 0xf4f1ea, 173.5, GND + 2.9, 82), bx(15.4, .14, .14, 0xf4f1ea, 173.5, GND + 2.9, 91));
  [[169, 85], [174, 88], [178.5, 84.5]].forEach(q => { p.push(cy(.8, .8, .06, 16, 0xf2d8a8, q[0], GND + .75, q[1]), cy(.06, .06, .75, 6, 0x5a5048, q[0], GND + .37, q[1]));
    for (let k = 0; k < 3; k++) { const a = k / 3 * 6.28; p.push(cy(.28, .28, .45, 10, 0xe58f9e, q[0] + Math.cos(a) * 1.3, GND + .23, q[1] + Math.sin(a) * 1.3)); } });
  const o = obj('summer', '夏季座位', 173.5, 86.5, 7, p); summer.add(o.mesh); }

/* ================= 風車（x 158–181、y 49–77）：圓石座、木塔、四片葉子；下午風起轉得快 ================= */
const MILL = { x: 170, y: 63, r: 6 };
{ const p = []; p.push(cy(MILL.r, MILL.r + .4, 5, 20, 0xd8d0c0, MILL.x, GND + 2.5, MILL.y), cy(MILL.r * .62, MILL.r * .8, 9, 12, 0xf2ead8, MILL.x, GND + 9.5, MILL.y), G.paint(G.tf(new T.ConeGeometry(MILL.r * .75, 3.4, 12), pu(MILL.x), GND + 15.7, pz(MILL.y)), 0x8a4a3a));
  p.push(bx(2.2, 3, .3, 0x7a5c3e, 165.8, GND + 1.5, 58.4, 0, -.79, 0)); obj('mill', '風車', 166, 57, 9, p);
  const bl = []; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; const g = G.merge([G.box(.3, 10.5, .2, 0x7a5c3e, 0, 5.4, 0), G.box(2.2, 8.5, .08, 0xf4f1ea, 1.2, 6.2, 0)]); G.tf(g, 0, 0, 0, 0, 0, a); bl.push(g); }
  bl.push(G.cyl(.55, .55, .8, 10, 0x5a3e2c, 0, 0, 0, Math.PI / 2, 0, 0));
  const o = obj('blades', '風車葉', 166, 57, 9, bl); const piv = new T.Group(); grp.remove(o.mesh); piv.add(o.mesh); piv.position.set(pu(MILL.x - 3.2), GND + 13.4, pz(MILL.y - 3.2)); piv.rotation.y = -Math.PI / 4; grp.add(piv); M.blades = o.mesh; }

/* ================= 樹林（x 45–91、y 87–119）＋零星的樹；走到附近才上色 ================= */
const TREES = [];
for (let k = 0; k < 26; k++) { const x = 47 + R() * 42, y = 89 + R() * 28; if (Math.hypot(x - 66, y - 90) < 4.5) continue; TREES.push([x, y, .85 + R() * .4]); }
[[4, 70, 1], [8, 60, .9], [186, 102, 1], [194, 84, .9], [150, 112, 1.1], [196, 60, 1], [100, 115, .9], [143, 116, 1]].forEach(t => TREES.push(t));
const trunkL = [], blobL = [], blobT = [];
TREES.forEach((t, i) => { const x = pu(t[0]), z = pz(t[1]), s = t[2]; trunkL.push({ x, y: GND, z, sx: s, sy: s, sz: s, ry: R() * 6, c: C(0xffffff) });
  [[0, 3.9, 0, 2.0], [1.35, 3.3, .5, 1.5], [-1.25, 3.4, -.4, 1.6], [.2, 4.9, -.3, 1.5], [-.5, 3.2, 1.15, 1.3], [.6, 3.5, -1.25, 1.3]].forEach(b => { blobT.push(i); blobL.push({ x: x + b[0] * s, y: GND + b[1] * s, z: z + b[2] * s, s: b[3] * s, ry: R() * 6, c: C(0xffffff) }); }); });
const trunkM = kit.inst(CR.trunk(), CR.mWall, trunkL, true), blobM = kit.inst(CR.canopy(), CR.mLeaf, blobL, true); grp.add(trunkM, blobM);
const treeP = TREES.map(() => 0), treeW = TREES.map(() => 0);
const SEASON_TREE = [[0x9cc77a, 0xf0b7c9], [0x3f7a3c, 0x4c8a44], [0xd99a3a, 0xb8482c], [0xe8eef2, 0xdfe6ea]], PAPER = new T.Color(.9, .89, .86), _c = new T.Color(), _c2 = new T.Color();
function paintTrees() { const se = clock.season, p = SEASON_TREE[se];
  blobL.forEach((b, i) => { const ti = blobT[i]; _c.set(p[(i % 6 === 0 && se === 0) ? 1 : (i * 7 % 3 === 0 ? 1 : 0)]).multiplyScalar(.86 + ((i * 37) % 11) / 45); _c2.copy(PAPER).lerp(_c, treeP[ti]); blobM.setColorAt(i, _c2); });
  trunkL.forEach((b, i) => { _c.set(0x4a3426); _c2.copy(PAPER).multiplyScalar(.75).lerp(_c, treeP[i]); trunkM.setColorAt(i, _c2); });
  blobM.instanceColor.needsUpdate = true; trunkM.instanceColor.needsUpdate = true; }

/* ================= 地面：一張紙。鉛筆稿一層、上色一層，中間用「走過了沒」那張遮罩混 ================= */
const PPM = TIER === 2 ? 10 : TIER === 1 ? 7 : 5, MW = 400, MH = 240;      // 遮罩每公尺兩格
const pathSegs = []; for (let k = 0; k < PL.paths.length - 1; k++) { const a = PL.paths[k], b = PL.paths[k + 1]; if (a[0] !== b[0] || a[1] !== b[1]) pathSegs.push([a[0], a[1], b[0], b[1]]); }
const segD = (x, y, s) => { const dx = s[2] - s[0], dy = s[3] - s[1], l2 = dx * dx + dy * dy || 1, f = clamp(((x - s[0]) * dx + (y - s[1]) * dy) / l2, 0, 1); return Math.hypot(x - s[0] - dx * f, y - s[1] - dy * f); };
function drawGround(g, mode, se) { const W = 200 * PPM, H = 120 * PPM, X = x => x * PPM, Y = y => (120 - y) * PPM, col = mode === 'color', RG = JY.rng(8);
  const PEN = 'rgba(70,68,74,.85)', grass = ['#b9d79a', '#93c27a', '#c9b46a', '#eef2f4'][se], grass2 = ['#a6ca86', '#7fb366', '#b8a058', '#dfe6ea'][se];
  g.fillStyle = col ? grass : '#f3efe6'; g.fillRect(0, 0, W, H);
  if (col) for (let i = 0; i < 9000 * (PPM / 7) ** 2; i++) { g.fillStyle = R2(RG) < .5 ? grass2 : 'rgba(255,255,255,.12)'; const s = (.5 + RG() * 1.3) * PPM / 6; g.fillRect(RG() * W, RG() * H, s, s * 1.6); }
  else { g.strokeStyle = 'rgba(90,88,96,.13)'; g.lineWidth = 1; for (let i = 0; i < 900; i++) { const x = RG() * W, y = RG() * H, l = (4 + RG() * 10) * PPM / 6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y - l * .6); g.stroke(); } }
  /* 未繪原野（鐵軌以南）：斜線留白 */
  g.save(); g.beginPath(); g.rect(0, Y(15.5), W, 15.5 * PPM); g.clip(); g.fillStyle = '#f3efe6'; g.fillRect(0, Y(15.5), W, 15.5 * PPM); g.strokeStyle = 'rgba(70,68,74,.35)'; g.lineWidth = 1.2;
  for (let x = -H; x < W; x += 1.6 * PPM) { g.beginPath(); g.moveTo(x, H); g.lineTo(x + 16 * PPM, Y(15.5) - 0); g.stroke(); } g.restore();
  /* 小路：雙線步道 */
  const pw = 3.0; g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = col ? (se === 3 ? '#e6e2da' : '#dcc9a2') : '#f8f5ee'; g.lineWidth = pw * PPM; g.beginPath(); pathSegs.forEach(s => { g.moveTo(X(s[0]), Y(s[1])); g.lineTo(X(s[2]), Y(s[3])); }); g.stroke();
  if (col) { g.fillStyle = 'rgba(120,96,60,.25)'; pathSegs.forEach(s => { const n = Math.round(Math.hypot(s[2] - s[0], s[3] - s[1]) / .9); for (let k = 0; k < n; k++) { const f = k / n; g.beginPath(); g.arc(X(mix(s[0], s[2], f) + (RG() - .5) * 1.6), Y(mix(s[1], s[3], f) + (RG() - .5) * 1.6), (.1 + RG() * .14) * PPM, 0, 6.3); g.fill(); } }); }
  g.strokeStyle = PEN; g.lineWidth = Math.max(1, .1 * PPM);
  pathSegs.forEach(s => { const dx = s[2] - s[0], dy = s[3] - s[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * pw / 2, ny = dx / l * pw / 2; [1, -1].forEach(sd => { g.beginPath(); g.moveTo(X(s[0] + nx * sd + (RG() - .5) * .2), Y(s[1] + ny * sd)); g.lineTo(X(s[2] + nx * sd), Y(s[3] + ny * sd + (RG() - .5) * .2)); g.stroke(); }); });
  /* 樹林地面、田、池塘外圈、各樣東西的影子輪廓 */
  g.strokeStyle = PEN; g.lineWidth = Math.max(1, .08 * PPM); g.setLineDash([.8 * PPM, .5 * PPM]); g.strokeRect(X(165), Y(92), 17 * PPM, 11 * PPM); g.setLineDash([]);
  if (col) { g.fillStyle = se === 3 ? '#e8ecee' : '#6b4f36'; g.fillRect(X(3.5), Y(102.5), 36 * PPM, 22 * PPM); }
  g.strokeRect(X(3.5), Y(102.5), 36 * PPM, 22 * PPM);
  [[STN.x0, STN.y0, STN.x1, STN.y1], [COT.x0, COT.y0, COT.x1, COT.y1], [ERA.x0, ERA.y0, ERA.x1, ERA.y1], [RUL.x0, RUL.y0, RUL.x1, RUL.y1], [SHP.x0, SHP.y0, SHP.x1, SHP.y1], [15, 49.6, 54, 56.4]].forEach(b => { g.fillStyle = 'rgba(60,58,66,.16)'; g.fillRect(X(b[0]) + .6 * PPM, Y(b[3]) + .6 * PPM, (b[2] - b[0]) * PPM, (b[3] - b[1]) * PPM); });
  g.beginPath(); g.arc(X(MILL.x), Y(MILL.y), (MILL.r + 1.5) * PPM, 0, 6.3); g.stroke();
  /* 池塘的岸 */
  g.beginPath(); for (let k = 0; k <= 60; k++) { const a = k / 60 * 6.2832, r = pondR(a) * 1.04; const x = X(POND.x + POND.rx * r * Math.cos(a)), y = Y(POND.y + POND.ry * r * Math.sin(a)); k ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); g.fillStyle = col ? '#b9a98a' : '#ece6da'; g.fill(); g.stroke();
  /* 月台前緣、鐵軌兩側 */
  g.fillStyle = col ? '#9a8f84' : '#ece6da'; g.fillRect(0, Y(23.4), W, 7.9 * PPM); g.strokeRect(0, Y(23.4), W, 7.9 * PPM);
}
function R2(r) { return r(); }
const pencilCv = document.createElement('canvas'), colorCv = document.createElement('canvas'); [pencilCv, colorCv].forEach(c => { c.width = 200 * PPM; c.height = 120 * PPM; });
const pencilTex = new T.CanvasTexture(pencilCv), colorTex = new T.CanvasTexture(colorCv); [pencilTex, colorTex].forEach(t => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = Math.min(8, JY.renderer.capabilities.getMaxAnisotropy()); });
const mask = new Uint8Array(MW * MH), maskTex = new T.DataTexture(mask, MW, MH, T.RedFormat, T.UnsignedByteType); maskTex.magFilter = maskTex.minFilter = T.LinearFilter; maskTex.needsUpdate = true;
M.gu = { tColor: { value: colorTex }, tMask: { value: maskTex }, uT: U.uTime };
const groundMat = new T.MeshStandardMaterial({ map: pencilTex, roughness: .95, metalness: 0, envMapIntensity: .4 });
groundMat.onBeforeCompile = sh => { Object.assign(sh.uniforms, M.gu);
  sh.fragmentShader = 'uniform sampler2D tColor,tMask; uniform float uT;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
  { float m=texture2D(tMask,vMapUv).r; float n=fract(sin(dot(floor(vMapUv*vec2(800.,480.)),vec2(12.9898,78.233)))*43758.5453);
    float k=smoothstep(.25+.25*n,.75+.2*n,m); vec4 cc=texture2D(tColor,vMapUv); diffuseColor.rgb=mix(diffuseColor.rgb,cc.rgb,k); }`); };
groundMat.customProgramCacheKey = () => 'blank-ground';
{ const g = new T.PlaneGeometry(200, 120, 40, 24); g.rotateX(-Math.PI / 2); const P = g.attributes.position, UV = g.attributes.uv;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i) + 100, y = 60 - P.getZ(i); P.setXYZ(i, pu(x), GND, pz(y)); UV.setXY(i, x / 200, y / 120); }
  g.computeVertexNormals(); const m = new T.Mesh(g, groundMat); m.receiveShadow = true; m.frustumCulled = false; grp.add(m); }

/* ================= 走過的紀錄：遮罩（每公尺兩格）與走到過的東西，存在這台裝置 ================= */
const KEY = 'yehang.blank';
function save() { try { let s = ''; for (let j = 0; j < 120; j++) for (let i = 0; i < 200; i++) s += String.fromCharCode(mask[(j * 2) * MW + i * 2] >> 2 & 63 | 64);
  localStorage.setItem(KEY, JSON.stringify({ m: s, o: OBJ.filter(o => o.want).map(o => o.id), t: TREES.map((t, i) => treeW[i] ? 1 : 0).join('') })); } catch (e) {} }
function load() { try { const d = JSON.parse(localStorage.getItem(KEY) || 'null'); if (!d) return;
  if (d.m && d.m.length === 24000) for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) { const v = (d.m.charCodeAt((j >> 1) * 200 + (i >> 1)) & 63) << 2; mask[j * MW + i] = v >= 250 ? 255 : v; }
  (d.o || []).forEach(id => { const o = OBJ_BY[id]; if (o) { o.want = 1; o.p = 1; } }); if (d.t) [...d.t].forEach((c, i) => { if (c === '1' && i < TREES.length) { treeW[i] = 1; treeP[i] = 1; } }); maskTex.needsUpdate = true; } catch (e) {} }
/* 給後製鉛筆稿看的「已上色地圖」：腳印遮罩，加上每樣已上色東西的佔地（跟著它上色的進度一起淡入） */
const rev = new Uint8Array(MW * MH), revTex = new T.DataTexture(rev, MW, MH, T.RedFormat, T.UnsignedByteType); revTex.magFilter = revTex.minFilter = T.LinearFilter;
let revDirty = true;
function footOf(o) { if (o.foot) return o.foot; if (o.id === 'blades') return (o.foot = [MILL.x - 10.5, MILL.x + 4, MILL.y - 10.5, MILL.y + 4]);
  const b = new T.Box3().setFromBufferAttribute(o.mesh.geometry.attributes.position); return (o.foot = [b.min.x - U0, b.max.x - U0, Z0 + TY - b.max.z, Z0 + TY - b.min.z]); }
function buildRev() { rev.set(mask);
  const fill = (x0, x1, y0, y1, v, circ) => { const i0 = Math.max(0, Math.floor(x0 * 2)), i1 = Math.min(MW - 1, Math.ceil(x1 * 2)), j0 = Math.max(0, Math.floor(y0 * 2)), j1 = Math.min(MH - 1, Math.ceil(y1 * 2)), cx = (x0 + x1) / 2, cy_ = (y0 + y1) / 2, rr = (x1 - x0) / 2;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { if (circ && Math.hypot(i / 2 - cx, j / 2 - cy_) > rr) continue; const k = j * MW + i; if (v > rev[k]) rev[k] = v; } };
  OBJ.forEach(o => { if (o.p < .01) return; const f = footOf(o); fill(f[0] - .3, f[1] + .3, f[2] - .3, f[3] + .3, Math.round(255 * o.p)); });
  TREES.forEach((t, i) => { if (treeP[i] < .01) return; const r = 2.6 * t[2]; fill(t[0] - r, t[0] + r, t[1] - r, t[1] + r, Math.round(255 * treeP[i]), true); });
  revTex.needsUpdate = true; revDirty = false; }
const brush = (x, y, r) => { const i0 = Math.max(0, Math.floor((x - r) * 2)), i1 = Math.min(MW - 1, Math.ceil((x + r) * 2)), j0 = Math.max(0, Math.floor((y - r) * 2)), j1 = Math.min(MH - 1, Math.ceil((y + r) * 2));
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = Math.hypot(i / 2 - x, j / 2 - y) / r; if (d >= 1) continue; const k = j * MW + i, v = Math.round(255 * Math.min(1, (1 - d) * 1.8)); if (v > mask[k]) mask[k] = v; } maskTex.needsUpdate = true; revDirty = true; };
const painted = () => { let n = 0, a = 0; for (let j = 0; j < MH; j += 2) for (let i = 0; i < MW; i += 2) { if (j < 32) continue; a++; if (mask[j * MW + i] > 128) n++; } return n / a; };
function eraseAll() { mask.fill(0); maskTex.needsUpdate = true; revDirty = true; OBJ.forEach(o => { o.want = 0; }); treeW.fill(0); save(); }

/* ================= 人：月台上一位拿畫筆的、棧橋上釣魚的、小屋門口一位 ================= */
{ const CL = CR.CLOTH, cs = CR.crowd(CR.figure(1, 0, CR.SCARF[0]), 4), ct = CR.crowd(CR.figure(3, 1, CR.SCARF[1]), 3);
  cs.put(pu(102), PLT, pz(31), -Math.PI / 2, 1, CL[2], 0, 0); cs.put(pu(162), GND, pz(92.6), 0, .96, CL[4], 1, 0); cs.put(pu(40), PTOP, pz(53), Math.PI / 2, .95, CL[3], 2, 0);
  ct.put(pu(116.5), PIER + .2, pz(88.2), Math.PI, 1, CL[6], 0, 0); ct.put(pu(64), FLR + .45, pz(48.3), Math.PI, 1, CL[0], 1, 0);
  [cs, ct].forEach(c => { c.commit(); grp.add(c.group); }); }

/* ================= 每格 ================= */
const LAMPK = [.4, .15, 0, .1, 1, .45];
let lastSe = -1, lastPer = -1, lk = 0, lastT = 0, lastX = -99, lastY = -99, saveT = 0, treeDirty = true, lp = 0, rvT = 0;
load();
world.tick.push((dt, t) => {
  const r = mod(BASE + pu(100) - st.S + L / 2, L) - L / 2;
  if (!grp.visible || Math.abs(r) > 1150) { if (JY.post.blank) JY.post.blank.on = false; return; }
  const se = clock.season, per = clock.period, sdt = clamp(t - lastT, 0, .1) || .05, snap = JY.SHOT ? 1 : 0; lastT = t;
  if (se !== lastSe) { lastSe = se; drawGround(pencilCv.getContext('2d'), 'pencil', se); drawGround(colorCv.getContext('2d'), 'color', se); pencilTex.needsUpdate = colorTex.needsUpdate = true; summer.visible = se === 1; treeDirty = true;
    M.pondMat.color.set(se === 3 ? 0xdde9f0 : 0x9cc4d8); M.pondMat.roughness = se === 3 ? .4 : .08; if (JY.walk && JY.walk.dirty) JY.walk.dirty(); }
  if (per !== lastPer) lastPer = per;
  lk += (LAMPK[per] - lk) * Math.max(snap, Math.min(1, sdt * 1.5)); M.halo.material.color.setRGB(1.5 * lk, .85 * lk, .4 * lk); M.bulbs.material.color.setRGB(.6 + 2 * lk, .6 + 1.1 * lk, .6 + .4 * lk);
  M.blades.rotation.z += sdt * (per === 3 ? 1.6 : .45);
  const W = JY.walk, on = W && W.active && W.sn === SN;
  if (on) {
    /* 腳下上色；走近的東西整個亮起來 */
    if (Math.hypot(W.x - lastX, W.y - lastY) > .5) { lastX = W.x; lastY = W.y; brush(W.x, W.y, 3.4); saveT = 2; }
    OBJ.forEach(o => { if (!o.want && Math.hypot(W.x - o.x, W.y - o.y) < o.r) { o.want = 1; saveT = .5; if (JY.sfx) JY.sfx.note([523.25, 659.25, 783.99][OBJ.indexOf(o) % 3], .035, .9); } });
    TREES.forEach((tr, i) => { if (!treeW[i] && Math.hypot(W.x - tr[0], W.y - tr[1]) < 7) { treeW[i] = 1; saveT = .5; } });
    if (saveT > 0) { saveT -= sdt; if (saveT <= 0) save(); }
    const inS = W.x > STN.x0 && W.x < STN.x1 && W.y > STN.y0 - .3 && W.y < STN.y1, inC = W.x > COT.x0 && W.x < COT.x1 && W.y > COT.y0 - .3 && W.y < COT.y1; M.stnRoof.visible = !inS; M.cotRoof.visible = !inC;
  } else { M.stnRoof.visible = M.cotRoof.visible = true; }
  /* 屋頂跟著屋子一起上色 */
  OBJ_BY.stnroof.want = OBJ_BY.station.want; OBJ_BY.cotroof.want = OBJ_BY.cottage.want; OBJ_BY.blades.want = OBJ_BY.mill.want;
  OBJ.forEach(o => { const p = o.p + (o.want - o.p) * Math.min(1, sdt * (o.want ? .9 : 3)); if (Math.abs(p - o.p) > .003) revDirty = true; o.p = p; o.mat.userData.u.uPaint.value = o.p; });
  let td = false; TREES.forEach((tr, i) => { const p = treeP[i] + (treeW[i] - treeP[i]) * Math.min(1, sdt * (treeW[i] ? .9 : 3)); if (Math.abs(p - treeP[i]) > .002) { treeP[i] = p; td = true; } });
  lp -= sdt; if ((td && lp < 0) || treeDirty) { lp = .1; treeDirty = false; paintTrees(); revDirty = true; }
  rvT -= sdt; if (revDirty && (rvT < 0 || snap)) { rvT = .12; buildRev(); }
  JY.post.blank = { on: Math.abs(r) < 900, tex: revTex, x0: grp.position.x + U0, z0: Z0 + TY };
  if (Math.abs(r) < 600 && lk > .05) { world.lamp.color.setRGB(1, .72, .42); world.lamp.intensity = 140 * lk * sstep(600, 300, Math.abs(r)); world.lamp.position.set(clamp(grp.position.x + pu(90), -120, 60), 5, pz(32)); }
});

/* ================= 下車走走：每一格自己算 ================= */
const LADDERS = [[27.5, 44, GND, 27.5, 50.8, PTOP], [46, 60.4, GND, 46, 66.2, ETOP], [92.6, 50.6, GND, 92.6, 58.8, RTOP], [SHL[0], SHL[1], GND, SHL[3], SHL[4], STOP_]];
function ladderAt(x, y) { for (const s of LADDERS) { const dx = s[3] - s[0], dy = s[4] - s[1], l2 = dx * dx + dy * dy, f = ((x - s[0]) * dx + (y - s[1]) * dy) / l2; if (f < -.03 || f > 1.03) continue;
    if (Math.hypot(x - s[0] - dx * f, y - s[1] - dy * f) < .85) return mix(s[2], s[5], clamp(f, 0, 1)); } return null; }
const inB = (x, y, x0, x1, y0, y1) => x > x0 && x < x1 && y > y0 && y < y1;
function room(x, y, B, d0, d1) { if (!inB(x, y, B.x0 - .1, B.x1 + .1, B.y0 - .1, B.y1 + .1)) return undefined;
  if (x < B.x0 + .45 || x > B.x1 - .45 || y > B.y1 - .45) return null; if (y < B.y0 + .45) return (x > d0 && x < d1) ? FLR : null; return FLR; }
function cell(x, y) {
  const ld = ladderAt(x, y); if (ld != null) return ld;
  /* 爬上去的頂面 */
  if (inB(x, y, 16, 42.5, 50.6, 54.6)) return PTOP;
  if (inB(x, y, 38.6, 60.4, 66.6, 77.9)) return ETOP;
  if (inB(x, y, 75.4, 116.6, 59.2, 68.8)) return RTOP;
  if (inB(x, y, 124.4, 148.6, 49.3, 74.6)) { if (Math.hypot(x - SHP.hx, y - SHP.hy) < SHP.hr + .6) return null; if (inB(x, y, 124, 141.3, 51.6, 57.4)) return null; return STOP_; }
  /* 實心的東西不能穿 */
  if (inB(x, y, 14.5, 54.5, 49.4, 56.6) || inB(x, y, 37.4, 61.6, 65.4, 79.1) || inB(x, y, 74.6, 117.4, 58.6, 69.4) || inB(x, y, 123.6, 153.4, 49.2, 75.4)) return null;
  if (Math.hypot(x - MILL.x, y - MILL.y) < MILL.r + .6) return null;
  if (inB(x, y, 114.4, 118.6, 80, 89)) return PIER;
  if (inPond(x, y)) return null;
  const rs = room(x, y, STN, 68.5, 71.5); if (rs !== undefined) return (rs != null && (inB(x, y, 60.8, 67.2, 47.8, 49.4) || inB(x, y, 71.8, 76.2, 48.3, 50.6))) ? null : rs;
  const rc = room(x, y, COT, 160.5, 163.5); if (rc !== undefined) return (rc != null && (inB(x, y, 155.6, 160.4, 108.2, 110.8) || inB(x, y, 171, 172.6, 109.8, 111.6))) ? null : rc;
  if (inB(x, y, 66.5, 110.5, 23.4, 36.2)) return (inB(x, y, 73.2, 73.8, 30.7, 31.3) || inB(x, y, 80.2, 80.8, 30.7, 31.3)) ? null : PLT;       // 月台（站牌兩根柱子）
  if (y < 23.4) return null;                                                                                                              // 鐵軌與未繪原野
  if (inB(x, y, 3.5, 39.5, 80.5, 102.5)) return (Math.abs(x - 22) < 1.3 && y < 86) ? GND : null;                                          // 田：只有中間那條田埂進得去
  for (const tr of TREES) if (Math.hypot(x - tr[0], y - tr[1]) < .5 * tr[2]) return null;
  if (inB(x, y, 45, 91, 87, 119)) return GND;                                                                                             // 樹林裡（樹幹之間）
  if (inB(x, y, 165, 182, 81, 92)) return GND;
  for (const s of pathSegs) if (segD(x, y, s) < 1.6) return GND;
  return null;
}
const pick = a => a[Math.random() * a.length | 0];
const stamp = k => { try { const s = JSON.parse(localStorage.getItem('yehang.stamps') || '{}'); if (s[k]) return false; s[k] = Date.now(); localStorage.setItem('yehang.stamps', JSON.stringify(s)); return true; } catch (e) { return false; } };
const SPOTS = [
  { x: 93.5, y: 29.5, r: 3.2, lv: PLT, label: '回到車上', act: W => W.leave() },
  { x: 77, y: 29.6, r: 2.6, lv: PLT, label: '看站牌', act: W => W.say('站牌上寫著「空白站」，底下一行小字：走過才上色。地上已經有一圈顏色跟著你的腳步。') },
  { x: 95, y: 63.6, r: 3.2, lv: RTOP, label: '量一量', act: W => { const n = OBJ.filter(o => o.want && !/roof|blades/.test(o.id)).length, m = OBJ.filter(o => !/roof|blades/.test(o.id)).length, tr = treeW.filter(Boolean).length;
    W.say('巨尺量出來：空白站有 ' + Math.round(painted() * 100) + '% 的地面上了色，' + n + '／' + m + ' 樣東西、' + tr + '／' + TREES.length + ' 棵樹已經畫好。' + ((painted() > .15 || n >= 8) && stamp('blank') ? '這是空白站的紀念：一張你自己上色的地圖。' : '')); } },
  { x: 50, y: 72, r: 4, lv: ETOP, label: '用橡皮擦擦掉重畫', act: W => { eraseAll(); if (JY.sfx) JY.sfx.scratch(.05, 1.2); W.say('整站擦回鉛筆稿了。從這裡開始，再畫一次。'); } },
  { x: 30, y: 53, r: 3.4, lv: PTOP, label: '在鉛筆上坐一下', act: W => { W.sit({ x: 30, y: 53, h: .3, cx: -3, cz: 4, ch: 1.6, tx: 60, ty: 80, th: 2, fov: 52 }); W.say('從筆桿上看出去，沒走過的地方都還是線稿。'); } },
  { x: 143, y: 60, r: 3.4, lv: STOP_, label: '轉一下把手', act: W => { if (JY.sfx) JY.sfx.scratch(.06, 1.6); const near = OBJ.filter(o => !o.want && !/roof|blades/.test(o.id)); if (near.length) { const o = pick(near); o.want = 1; save(); W.say('喀啦喀啦——削鉛筆機削出一截彩色的筆屑，飛過去落在「' + o.name + '」上，那裡亮起了顏色。'); } else W.say('喀啦喀啦。整站都上好色了，削出來的是一截金色的筆屑。'); } },
  { x: 22, y: 84, r: 2.6, label: '看田', act: W => W.say(clock.period === 0 ? '早晨的田畦上一顆一顆露珠，菜葉還帶著鉛筆的邊線。' : '低圍籬圍著的田，一畦一畦。' + (OBJ_BY.field.want ? '已經上了顏色。' : '還只是線稿。')) },
  { x: 66, y: 92, r: 3, label: '走進樹林', act: W => W.say(['春天林緣開著小花。', '夏天樹蔭很濃，林間比外面涼。', '秋天走過的樹會轉成暖黃與橘褐。', '冬天樹冠上一層薄雪，沒走過的地方是鉛筆留白。'][clock.season]) },
  { x: 116.5, y: 87.6, r: 2.2, lv: PIER, label: '在棧橋盡頭坐下', act: W => { W.sit({ x: 116.5, y: 87.8, h: .3, cx: 2.4, cz: -3, ch: 1.4, tx: 120, ty: 104, th: -.5, fov: 54 }); W.say(clock.season === 3 ? '池面結了一層薄冰，不能走上去。' : '池水是極淡的藍，倒映著還沒畫完的天空。'); } },
  { x: 162.5, y: 55, r: 3, label: '推一下風車', act: W => { M.blades.rotation.z += .8; if (JY.sfx) JY.sfx.note(196, .04, 1.2); W.say(clock.period === 3 ? '下午起風了，風車轉得很快，影子拉得很長。' : '葉片慢慢轉。下午（台灣時間）風會比較大。'); } },
  { x: 164.5, y: 103, r: 2.6, lv: FLR, label: '在小屋點燈', act: W => { W.say('桌上有一盞油燈和一張紙條：「畫不完沒關係，明天還有。」'); if (JY.sfx) JY.sfx.note(659.25, .04, .8); } },
  { x: 173.5, y: 86.5, r: 3.4, when: () => clock.season === 1, label: '坐在夏季座位', act: W => W.say('棚架底下有風。桌上的紙杯還沒上色。') },
  { x: 69.5, y: 46, r: 2.6, lv: FLR, label: '看時刻表', act: W => W.say('時刻表是空白的。旁邊有人用鉛筆寫：「列車來的時候就是班次。」') }
];

JY.stations = JY.stations || [];
JY.blank = { OBJ, painted, eraseAll, brush };
const SN = JY.stations[3] = { id: 'blank', name: '空白站', plan: PL, U0: BASE + U0, TY, stop: BASE + pu(147.5),
  hello: '這一站還沒畫完。你走過的地方會上色，走近的東西也會亮起顏色。鉛筆、橡皮擦、尺、削鉛筆機都有木梯可以爬。',
  levels: [GND, PLT, FLR, PIER, PTOP, ETOP, RTOP, STOP_],
  solid: [[STN.x0, STN.x1, STN.y0, STN.y1, GND + STN.h, GND + STN.h + 7], [COT.x0, COT.x1, COT.y0, COT.y1, GND + COT.h, GND + COT.h + 7], [14.5, 54.5, 49.4, 56.6, GND, PTOP - .1], [37.4, 61.6, 65.4, 79.1, GND, ETOP - .1], [123.6, 149.4, 49.2, 75.4, GND, STOP_ - .1]],
  cell, height: () => GND, spots: SPOTS };
})();
