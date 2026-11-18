/* 夜航・外景旅程（第三站：回聲礦坑）
 * 照 GPT 畫的平面圖蓋（reference/journey/plans/mine.json，資料在 plans.js）：圖上 1 格就是 1 公尺，x 沿鐵軌、y 往北。
 * 一座四層的階梯露天礦坑：坑緣 → 第一層 −8m → 第二層 −16m → 第三層 −24m → 坑底 −32m。星光鐵軌從坑口上空橫過去。
 * 坑裡每一層都長著水晶，水晶裡封著聲音：這裡封的是工作室每個人說過的話（座右銘、口頭禪，資料來自 roles/*.json）。
 * 下車可以走：坑緣月台 → 西側步道 → 銅喇叭陣、礦工小屋（進得去）、試音台 → 之字形木梯一層一層往下 → 坑底主晶觀景環
 *   → 東側升降籠一層一層搭回坑緣 → 坑緣環形步道 → 滲水池；鐵軌西段有平交道可以走到南側坑緣。
 * 能做的事：在試音台朝礦坑喊一聲，回聲一層一層傳下去，經過的水晶依序亮起來；走到水晶旁邊聽它封著誰的話（會記住你聽過幾位）；
 *   打開小屋裡的收聲瓶；早上去聽銅喇叭採聲；夏天在茶攤喝茶；搭升降籠上下。
 * 跟著台灣時間變（照圖上的標註）：早晨水晶凝露；早上銅喇叭採聲；中午茶攤展棚；下午試音台的聲波自己會跑；晚上夜燈亮；
 *   深夜坑底主晶慢慢發光。春天坑緣花樹開、秋天北側樹轉紅、冬天欄杆積雪、滲水池結冰。
 */
(function () {
'use strict';
const JY = window.JY; if (!JY || JY.failed || !JY.PLANS || !JY.craft) return;
const T = JY.T, G = JY.G, TIER = JY.TIER, SEG = JY.SEG, L = JY.L, Zt = JY.Zt, mix = JY.mix, clamp = JY.clamp, sstep = JY.sstep, mod = JY.mod, vn = JY.vn, U = JY.SKYU, st = JY.state, world = JY.world, kit = world.kit, clock = JY.clock;
const CR = JY.craft, I = 2, BASE = I * SEG, grp = world.biomes[I], R = JY.rng(3300), C = kit.C, QN = TIER === 2 ? 1 : TIER === 1 ? .6 : .3;
const PL = JY.PLANS.mine, U0 = 700, TY = PL.track.y, Z0 = Zt(BASE + U0 + 100);
const pu = x => U0 + x, pz = y => Z0 + TY - y;
const M = world.mine = { U0, TY, Z0 };

/* ================= 坑的形狀：坑緣與坑底是兩個橢圓，中間按比例 t 內插（t=0 坑底邊、t=1 坑緣） ================= */
const RIM = { cx: 115.5, cy: 63, rx: 66.5, ry: 53 }, BOT = { cx: 113, cy: 40.5, rx: 40, ry: 21.5 };
const RIMH = -1, PLT = -.5, DECK = -.7, HUT = -.75;
const LV = [-33, -25, -17, -9, RIMH];                           // 坑底、第三層、第二層、第一層、坑緣
const BAND = [[-9, 0, -33], [.055, .28, -25], [.35, .57, -17], [.67, .89, -9], [1, 9, RIMH]];   // 每層平台佔的 t 範圍
function tAt(x, y) { let lo = -.8, hi = 3.2; for (let k = 0; k < 20; k++) { const t = (lo + hi) / 2, cx = mix(BOT.cx, RIM.cx, t), cy = mix(BOT.cy, RIM.cy, t), rx = mix(BOT.rx, RIM.rx, t), ry = mix(BOT.ry, RIM.ry, t);
  if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 > 1) lo = t; else hi = t; } return (lo + hi) / 2; }
/* 看得到的地面高度：平台是平的，平台之間是岩壁（照 t 平滑過去，再加一點岩石起伏） */
function pitH(x, y, t) { if (t == null) t = tAt(x, y);
  for (let i = 0; i < 4; i++) { const a = BAND[i], b = BAND[i + 1]; if (t <= a[1]) return a[2]; if (t < b[0]) { const f = (t - a[1]) / (b[0] - a[1]); const s = f * f * (3 - 2 * f); return mix(a[2], b[2], s) + Math.sin(f * 3.1416) * (vn(x * .35, y * .35) - .5) * 1.6; } }
  return RIMH; }
const levelOf = t => t < 0 ? 0 : t < .3 ? 1 : t < .6 ? 2 : t < .95 ? 3 : 4;

/* 世界地形：站的範圍裡讓出位置（坑裡挖深、坑緣壓平），細節由下面的高解析度坑面負責 */
world.carve.push((x, z) => { const u = mod(x - BASE - U0 + L / 2, L) - L / 2, py = TY - z;
  const dx = Math.max(-u, u - 200, 0), dy = Math.max(-py, py - 120, 0), d = Math.hypot(dx, dy); if (d > 30) return null;
  const k = 1 - sstep(4, 30, d), t = tAt(clamp(u, 0, 200), clamp(py, 0, 120)); return [k, t < 1.06 ? -42 : -1.6]; });
grp.add(kit.buildTerrain(I)); kit.buildTrack(I);

/* ================= 零件清單與小工具 ================= */
const P3 = [], EM = [], EW = [], B = [], HALO_W = [], POLES = [], CRY = [], JAR = [];
const STEEL = 0x2b2a30, BRASS = 0xb8893e, WOOD = [0x6f5138, 0x7a5a3e, 0x644832], ROPE = 0x8a7350;
const WARMC = [255, 176, 96], CRYC = [150, 120, 255];
const LM = CR.lightmap(-10, -10, 210, 130, TIER === 2 ? 4 : 2.5);
const box = (list, x0, y0, w, h, yb, yt, hex) => list.push(G.box(w, yt - yb, h, hex, pu(x0 + w / 2), (yb + yt) / 2, pz(y0 + h / 2)));
const pbox = (x0, y0, w, h, yb, yt, hex) => box(P3, x0, y0, w, h, yb, yt, hex);
const post = (x, y, yb, yt, r, hex) => P3.push(G.cyl(r, r, yt - yb, 7, hex == null ? STEEL : hex, pu(x), (yb + yt) / 2, pz(y)));
const DK = C(0x2a221c);
const bar = (x0, y0, h0, x1, y1, h1, w, hh, hex) => kit.beam(B, pu(x0), h0, pz(y0), pu(x1), h1, pz(y1), w, hh, hex == null ? DK : C(hex));
/* 欄杆：兩端各給高度，一路立柱、上下兩根橫木 */
function rail(x0, y0, b0, x1, y1, b1, step) { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / (step || 2)));
  for (let k = 0; k <= n; k++) { const f = k / n, b = mix(b0, b1, f); bar(mix(x0, x1, f), mix(y0, y1, f), b, mix(x0, x1, f), mix(y0, y1, f), b + 1.05, .08, .08); }
  bar(x0, y0, b0 + 1.05, x1, y1, b1 + 1.05, .09, .11); bar(x0, y0, b0 + .55, x1, y1, b1 + .55, .05, .05); }
/* 木板平台：一條一條木板，底下木樁 */
function deck(x0, y0, w, h, top, pile, pileTo) { const along = w >= h, n = Math.max(1, Math.round((along ? h : w) / .6));
  for (let k = 0; k < n; k++) { const c = WOOD[(k * 7 + (x0 | 0)) % 3]; if (along) pbox(x0, y0 + k * h / n + .02, w, h / n - .04, top - .12, top, c); else pbox(x0 + k * w / n + .02, y0, w / n - .04, h, top - .12, top, c); }
  pbox(x0, y0, w, h, top - .4, top - .12, 0x3e2e22);
  if (pile) for (let x = x0 + .4; x <= x0 + w - .3; x += pile) for (const y of [y0 + .35, y0 + h - .35]) { const b = pileTo != null ? pileTo : pitH(x, y) - .3; if (b < top - .5) post(x, y, b, top - .4, .13, 0x4a3424); } }
const lamp = (x, y, base, warm) => { POLES.push({ x: pu(x), y: base, z: pz(y), ry: R() * 6 }); const p = [pu(x), base + 4.22, pz(y) + .7]; HALO_W.push(p[0], p[1], p[2]); EW.push(G.sph(.17, 0xffffff, p[0], p[1], p[2])); if (base > -2) LM.add(x, y - .7, 11, .95, warm || WARMC); };
/* 招牌 */
const SIGNS = [], NRM = { s: [0, 1], n: [0, -1], e: [1, 0], w: [-1, 0] };
const sign = (text, x, y, top, w, face, opt) => SIGNS.push({ text, x, y, top, w, face, o: opt || {} });
function buildSigns() {
  const cols = 2, rows = Math.ceil(SIGNS.length / cols), CW = 512, CH = 128;
  const tex = G.ctex(CW * cols, CH * rows, g => SIGNS.forEach((s, i) => { const x0 = (i % cols) * CW, y0 = (i / cols | 0) * CH, o = s.o;
    g.fillStyle = o.bg || '#2a1f18'; g.fillRect(x0, y0, CW, CH); g.strokeStyle = o.rim || '#d9a95a'; g.lineWidth = 6; g.strokeRect(x0 + 8, y0 + 8, CW - 16, CH - 16);
    const n = [...s.text].length, fs = Math.min(78, (CW - 70) / n); g.fillStyle = o.ink || '#f3e6c8'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '700 ' + fs + 'px "Noto Serif TC","Noto Sans TC","PingFang TC","Microsoft JhengHei",serif'; if ('letterSpacing' in g) g.letterSpacing = (n <= 4 ? fs * .25 : fs * .06) + 'px'; g.fillText(s.text, x0 + CW / 2, y0 + CH / 2 + 3); }));
  const P = [];
  SIGNS.forEach((s, i) => { const h = s.w / 4, gm = new T.PlaneGeometry(s.w, h), uv = gm.attributes.uv, cx = (i % cols) / cols, cy = 1 - ((i / cols | 0) + 1) / rows;
    for (let k = 0; k < uv.count; k++) uv.setXY(k, cx + uv.getX(k) / cols, cy + uv.getY(k) / rows);
    const ry = { s: 0, n: Math.PI, e: Math.PI / 2, w: -Math.PI / 2 }[s.face], nv = NRM[s.face];
    G.tf(gm, pu(s.x) + nv[0] * .07, s.top, pz(s.y) + nv[1] * .07, 0, ry, 0); P.push(gm);
    P3.push(G.box(nv[0] ? .1 : s.w + .2, h + .2, nv[0] ? s.w + .2 : .1, 0x1a1410, pu(s.x), s.top, pz(s.y))); });
  const mat = new T.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: .7, roughness: .6, metalness: 0, envMapIntensity: .4 });
  const m = new T.Mesh(G.merge(P), mat); m.frustumCulled = false; grp.add(m); return mat;
}

/* ================= 坑面：整張圖一片高解析度地面（坑緣、四層平台、岩壁、坑底），四季換色 ================= */
const GS = TIER === 2 ? .8 : TIER === 1 ? 1 : 1.6, GX = Math.round(200 / GS), GY = Math.round(120 / GS);
const gT = new Float32Array((GX + 1) * (GY + 1));
const pitGeo = (() => { const P = new Float32Array((GX + 1) * (GY + 1) * 3), Ix = [];
  for (let j = 0; j <= GY; j++) for (let i = 0; i <= GX; i++) { const x = i * GS, y = j * GS, k = j * (GX + 1) + i, t = tAt(x, y); gT[k] = t; let h = pitH(x, y, t);
    if (t >= 1) h += (vn(x * .09 + 3, y * .09) - .5) * .25 * sstep(1.3, 2.2, t);      // 坑緣外的地面一點點起伏
    P[k * 3] = pu(x); P[k * 3 + 1] = h; P[k * 3 + 2] = pz(y); }
  for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) { const a = j * (GX + 1) + i, b = a + 1, c = a + GX + 1, d = c + 1; Ix.push(a, b, c, b, d, c); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(P.length), 3)); g.setIndex(Ix); g.computeVertexNormals(); return g; })();
const pitMat = CR.surface(new T.MeshStandardMaterial({ vertexColors: true, roughness: .93, metalness: 0, envMapIntensity: .5 }), 'ground');
const pitMesh = new T.Mesh(pitGeo, pitMat); pitMesh.receiveShadow = true; pitMesh.frustumCulled = false; grp.add(pitMesh);
/* 每層的顏色（照圖：粉橘、淡黃、淡紫，到藍綠坑底），夜裡交給燈光去暗；岩壁是梅子色的斜紋岩層 */
const LCOL = [0x3f6d6a, 0x6e5c86, 0xa08d62, 0x9b6f5c].map(h => new T.Color(h)), WALL = new T.Color(0x2a1c33), WALL2 = new T.Color(0x463152);
const RIMC = [0x3a2c40, 0x332f3c, 0x41302f, 0xd9dde2].map(h => new T.Color(h)), PATH = new T.Color(0x9c8a7a), SNOW = new T.Color(0xeef2f5), DUST = new T.Color(0x2b2138);
function paintPit(se) { const col = pitGeo.attributes.color, pos = pitGeo.attributes.position, c = new T.Color(), nrm = pitGeo.attributes.normal;
  for (let j = 0; j <= GY; j++) for (let i = 0; i <= GX; i++) { const k = j * (GX + 1) + i, t = gT[k], x = i * GS, y = j * GS, n = vn(x * .23, y * .23), up = nrm.getY(k);
    if (t >= 1) { c.copy(RIMC[se]); const ring = sstep(1.0, 1.04, t) * (1 - sstep(1.3, 1.36, t)); c.lerp(PATH, ring * .8); if (x < 56 && y > 46 && y < 90) c.lerp(PATH, .55); }
    else { const lv = levelOf(t); c.copy(LCOL[Math.min(3, lv)]); if (lv === 4) c.copy(LCOL[3]); }
    if (up < .8) { c.copy(WALL).lerp(WALL2, .5 + .5 * Math.sin(pos.getY(k) * 2.3 + n * 3)); }      // 岩壁：一層一層的斜紋
    c.multiplyScalar(.86 + .28 * n); if (se === 3 && up > .8) c.lerp(SNOW, t >= 1 ? .85 : .45);
    const edge = Math.min(x, 200 - x, y, 120 - y); if (t >= 1) c.lerp(DUST, 1 - sstep(0, 14, edge));       // 圖的四邊慢慢融回礦坑原野的顏色
    col.setXYZ(k, c.r, c.g, c.b); }
  col.needsUpdate = true; }

/* ================= 坑緣月台（★下車點 31,41）與平交道 ================= */
{ deck(10, 36.6, 44.5, 11.2, PLT, 0, RIMH - .4); pbox(10, 36.4, 44.5, .3, RIMH, PLT - .02, 0x5a4a3a);
  rail(10, 47.6, PLT, 54.5, 47.6, PLT, 2.2);
  [[12, 46.6], [52.5, 46.6]].forEach(p => lamp(p[0], p[1], PLT));
  post(28, 46.8, PLT, PLT + 3.2, .07); post(34, 46.8, PLT, PLT + 3.2, .07); sign('回聲礦坑', 31, 46.75, PLT + 2.9, 4.2, 's'); sign('往空白站　→', 31, 46.75, PLT + 2.0, 2.6, 's', { bg: '#1c1622', ink: '#d9c8ff', rim: '#8f7cd8' });
  for (const x of [17, 41]) { pbox(x, 45.6, 3, .45, PLT + .42, PLT + .5, 0x8a6a48); [x + .3, x + 2.7].forEach(xx => pbox(xx - .06, 45.65, .12, .35, PLT, PLT + .42, 0x2a2420)); }
  /* 平交道：鐵軌西段鋪木板，走到南邊的坑緣步道 */
  for (let y = 30.4; y < 36.4; y += .55) if (Math.abs(y - 34.75) > .2 && Math.abs(y - 33.25) > .2) pbox(44.6, y, 4.8, .5, -.2, -.06, WOOD[(y * 3 | 0) % 3]);
  [[44, 29.6], [50, 29.6]].forEach(p => { post(p[0], p[1], RIMH, RIMH + 2.4, .06, 0xe8e2d6); pbox(p[0] - .5, p[1] - .05, 1, .1, RIMH + 2.0, RIMH + 2.3, 0xb5392a); }); }

/* ================= 礦工小屋（x 6–35、y 89–110），門在南牆中央，進得去 ================= */
const H = { x0: 6, x1: 35, y0: 89, y1: 110, top: 3.4 };
M.roof = null;
{ const { x0, x1, y0, y1 } = H, D0 = 20.4, D1 = 23.6, F = HUT;
  deck(x0, y0, x1 - x0, y1 - y0, F, 0); pbox(x0 - .3, y0 - .3, x1 - x0 + .6, y1 - y0 + .6, RIMH - .2, F - .4, 0x4a3e34);
  const wall = (a, b, c, d) => { pbox(a, b, c, d, F, F + 1.1, 0x5a4636); pbox(a, b, c, d, F + 1.1, H.top, 0x8a6e52); };
  wall(x0, y0, .4, y1 - y0); wall(x1 - .4, y0, .4, y1 - y0); wall(x0, y1 - .4, x1 - x0, .4); wall(x0, y0, D0 - x0, .4); wall(D1, y0, x1 - D1, .4);
  pbox(D0, y0, D1 - D0, .4, H.top - .5, H.top, 0x8a6e52); pbox(D0 - .15, y0 - .05, .15, .5, F, H.top - .5, 0x4a3424); pbox(D1, y0 - .05, .15, .5, F, H.top - .5, 0x4a3424);
  /* 窗：西、東牆各兩扇，裡面的燈從窗透出來 */
  [[x0 - .02, 95], [x0 - .02, 104], [x1 - .38, 95], [x1 - .38, 104]].forEach(p => box(EW, p[0], p[1], .42, 2.2, F + 1.4, F + 2.5, 0xffffff));
  /* 屋頂：兩坡的木瓦，走進屋裡就掀開 */
  const rf = [], W2 = (y1 - y0) / 2 + .9, pitch = .42;
  for (const s of [-1, 1]) rf.push(G.box(x1 - x0 + 1.6, .22, W2 / Math.cos(pitch), 0x5b3e30, pu((x0 + x1) / 2), H.top + W2 * Math.tan(pitch) / 2 - .05, pz((y0 + y1) / 2) + s * W2 / 2, s * pitch, 0, 0));
  rf.push(G.box(x1 - x0 + 1.8, .3, .4, 0x3e2a20, pu((x0 + x1) / 2), H.top + W2 * Math.tan(pitch) + .05, pz((y0 + y1) / 2)));
  rf.push(G.box(1.1, 2.6, 1.1, 0x5a5048, pu(12), H.top + 1.8, pz(104)));     // 煙囪
  M.roofSnow = new T.Mesh(G.merge([-1, 1].map(s => G.box(x1 - x0 + 1.4, .14, W2 / Math.cos(pitch) - .3, 0xf2f5f6, pu((x0 + x1) / 2), H.top + W2 * Math.tan(pitch) / 2 + .1, pz((y0 + y1) / 2) + s * W2 / 2, s * pitch, 0, 0))), CR.mWall);
  M.roof = new T.Mesh(G.merge(rf), CR.mRoof); M.roof.castShadow = true; M.roof.frustumCulled = false; grp.add(M.roof, M.roofSnow);
  /* 屋裡：兩張床、工作桌、收聲瓶架、爐子 */
  [[7, 97], [7, 103.4]].forEach(p => { pbox(p[0], p[1], 4.4, 2.2, F, F + .5, 0x5a3e2c); pbox(p[0] + .1, p[1] + .1, 4.2, 2.0, F + .5, F + .72, 0xd8cbb0); pbox(p[0] + .1, p[1] + .1, 1.0, 2.0, F + .72, F + .9, 0xeee6d4); pbox(p[0] + 2, p[1] + .05, 2.3, 2.1, F + .72, F + .82, 0x6f5c86); });
  pbox(16, 101, 7, 2.4, F + .9, F + 1.0, 0x7a5a3e); [[16.2, 101.2], [22.6, 101.2], [16.2, 103.2], [22.6, 103.2]].forEach(p => pbox(p[0], p[1], .2, .2, F, F + .9, 0x4a3424));
  for (let k = 0; k < 7; k++) JAR.push([17 + k * .85, 102.2, F + 1.0, .22 + R() * .08, .5 + R() * .25]);
  pbox(25, 108.8, 9.5, .9, F, F + .12, 0x4a3424); for (let r = 0; r < 4; r++) pbox(25, 108.8, 9.5, .9, F + .55 + r * .62, F + .6 + r * .62, 0x7a5a3e);
  for (let r = 0; r < 4; r++) for (let x = 25.5; x < 34.2; x += .62) if (R() < .85) JAR.push([x, 109.25, F + .6 + r * .62, .18 + R() * .06, .3 + R() * .2]);
  pbox(10, 108.2, 2.2, 1.4, F, F + 1.2, 0x2a2624); box(EW, 10.6, 108.15, 1.0, .06, F + .2, F + .7, 0xffffff);
  sign('礦工小屋', 22, y0 - .25, H.top + .6, 3.0, 's');
  lamp(19.2, 88.2, RIMH); box(EW, D0 + .2, y0 + .45, D1 - D0 - .4, .05, F + .1, F + 2.8, 0xffffff); }

/* ================= 銅喇叭陣（x 6–38、y 59–80）：六座銅喇叭，銅管把回聲接進收聲瓶與木箱 ================= */
const HORNS = [[11, 74.5], [19, 76.5], [27, 74.5], [11, 64.5], [19, 62.5], [27, 64.5]];
M.horns = new T.Group(); grp.add(M.horns);
{ const hp = [];
  HORNS.forEach((p, i) => { const x = pu(p[0]), z = pz(p[1]), yb = RIMH;
    post(p[0], p[1], yb, yb + 2.4, .12, 0x3a2e26); pbox(p[0] - 1.1, p[1] - 1.1, 2.2, 2.2, yb, yb + .25, 0x6f6458);
    const bell = G.merge([G.cyl(1.25, .16, 2.6, 18, BRASS, 0, 1.3, 0), G.cyl(1.32, 1.32, .12, 18, 0xd6a95a, 0, 2.6, 0), G.cyl(.16, .16, 1.2, 8, BRASS, 0, -.6, 0)]);
    G.tf(bell, x, yb + 3.0, z, 0, (i < 3 ? .35 : -.35), -1.1); hp.push(bell);
    /* 銅管接到後面的木箱，箱上一排收聲瓶 */
    bar(p[0] - 1, p[1], yb + 2.6, p[0] - 2.4, p[1], yb + .9, .14, .14, 0x9a7034); pbox(p[0] - 3.6, p[1] - .8, 1.6, 1.6, yb, yb + .9, 0x6a4c34);
    for (let k = 0; k < 3; k++) JAR.push([p[0] - 3.3 + k * .5, p[1], yb + .9, .17, .32]); });
  const hm = new T.Mesh(G.merge(hp), new T.MeshStandardMaterial({ vertexColors: true, roughness: .32, metalness: .85, envMapIntensity: 1.4 })); hm.castShadow = true; hm.frustumCulled = false; M.horns.add(hm);
  sign('銅喇叭陣　早上採聲', 19, 58.6, RIMH + 2.2, 4.4, 's'); post(17, 58.7, RIMH, RIMH + 2.5, .06); post(21, 58.7, RIMH, RIMH + 2.5, .06);
  lamp(8, 69.5, RIMH); lamp(34, 69.5, RIMH); }

/* ================= 試音台（x 39–59、y 62–80）：坑緣伸出去的木平台，朝東喊話 ================= */
{ deck(39, 62.5, 20, 17, DECK, 2.6); rail(39, 79.5, DECK, 59, 79.5, DECK); rail(59, 62.5, DECK, 59, 79.5, DECK); rail(41.5, 62.5, DECK, 59, 62.5, DECK);
  pbox(55.6, 70.2, 1.2, 1.2, DECK, DECK + 1.1, 0x5a4636); EM.push(G.cyl(.24, .24, .06, 12, 0xffffff, pu(56.2), DECK + 1.14, pz(70.8)));     // 喊話的台子
  sign('試音台　朝礦坑喊一聲', 49, 79.35, DECK + 2.3, 4.4, 's'); post(46.8, 79.4, DECK, DECK + 2.6, .06); post(51.2, 79.4, DECK, DECK + 2.6, .06);
  lamp(40.2, 63.4, DECK); }

/* ================= 夏攤（x 42–56、y 87–100）：條紋布棚、茶車、折椅；中午展棚 ================= */
const summer = new T.Group(); grp.add(summer);
{ const sp = []; sp.push(G.box(3.4, .9, 1.4, 0x7a5a3e, pu(49), RIMH + .75, pz(97.5)), G.box(3.6, .08, 1.6, 0xd8c8a8, pu(49), RIMH + 1.24, pz(97.5)));
  [[47.6, 97], [50.4, 97]].forEach(p => sp.push(G.cyl(.32, .32, .08, 10, 0x2a2420, pu(p[0]), RIMH + .3, pz(p[1]), Math.PI / 2, 0, 0)));
  sp.push(G.cyl(.2, .24, .5, 10, 0xc9b48a, pu(48.2), RIMH + 1.5, pz(97.6)), G.cyl(.16, .2, .34, 10, 0x8f5f52, pu(49.6), RIMH + 1.45, pz(97.4)));
  [[45, 92], [49, 91], [53, 92], [47, 89], [51, 89]].forEach(p => { sp.push(G.cyl(.55, .55, .05, 14, 0xe8dcc0, pu(p[0]), RIMH + .72, pz(p[1])), G.cyl(.05, .05, .7, 6, 0x2a2420, pu(p[0]), RIMH + .36, pz(p[1])));
    [-.9, .9].forEach(d => sp.push(G.box(.42, .05, .42, 0x8fb4a8, pu(p[0] + d), RIMH + .44, pz(p[1])), G.box(.42, .45, .04, 0x8fb4a8, pu(p[0] + d), RIMH + .66, pz(p[1]) + .2))); });
  const sm = new T.Mesh(G.merge(sp), CR.mWall); sm.castShadow = true; sm.frustumCulled = false; summer.add(sm);
  const aw = []; for (let k = 0; k < 8; k++) aw.push(G.box(1.75, .05, 6.4, k % 2 ? 0xe8dcc0 : 0x6f5c86, pu(43 + k * 1.75), RIMH + 2.85, pz(93.5), .16, 0, 0));
  [[43, 90.4], [57, 90.4], [43, 96.6], [57, 96.6]].forEach(p => aw.push(G.cyl(.05, .05, 2.9, 6, 0x2a2420, pu(p[0]), RIMH + 1.45, pz(p[1]))));
  M.awn = new T.Mesh(G.merge(aw), CR.mWall); M.awn.castShadow = true; M.awn.frustumCulled = false; summer.add(M.awn); }

/* ================= 之字形木梯：坑緣 → 第一層 → 第二層 → 第三層 → 坑底（照圖上的折返路線） ================= */
const STAIRS = [[54.5, 85, RIMH, 71, 91.5, -9], [73, 89.5, -9, 88, 86, -17], [78, 80, -17, 88, 71, -25], [82, 66, -25, 90, 56, -33]];
function stairAt(x, y) { for (const s of STAIRS) { const dx = s[3] - s[0], dy = s[4] - s[1], l2 = dx * dx + dy * dy, f = ((x - s[0]) * dx + (y - s[1]) * dy) / l2; if (f < -.04 || f > 1.04) continue;
    const ex = x - (s[0] + dx * f), ey = y - (s[1] + dy * f); if (ex * ex + ey * ey < .9 * .9) return mix(s[2], s[5], clamp(f, 0, 1)); } return null; }
{ STAIRS.forEach(s => { const dx = s[3] - s[0], dy = s[4] - s[1], len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len, n = Math.round(Math.abs(s[5] - s[2]) / .28);
    for (let k = 0; k < n; k++) { const f = (k + .5) / n, x = s[0] + dx * f, y = s[1] + dy * f, h = mix(s[2], s[5], f) + .02;
      bar(x - nx * .85, y - ny * .85, h, x + nx * .85, y + ny * .85, h, len / n * .9, .08, WOOD[k % 3]); }
    for (const sd of [-1, 1]) { bar(s[0] + nx * .9 * sd, s[1] + ny * .9 * sd, s[2] - .25, s[3] + nx * .9 * sd, s[4] + ny * .9 * sd, s[5] - .25, .12, .32, 0x4a3424);
      rail(s[0] + nx * .95 * sd, s[1] + ny * .95 * sd, s[2], s[3] + nx * .95 * sd, s[4] + ny * .95 * sd, s[5], 2.4); }
    for (let f = .2; f < .95; f += .25) { const x = s[0] + dx * f, y = s[1] + dy * f, h = mix(s[2], s[5], f), g = pitH(x, y); if (g < h - .6) for (const sd of [-1, 1]) post(x + nx * .9 * sd, y + ny * .9 * sd, g - .3, h - .3, .1, 0x4a3424); }
    lamp(s[3] + nx * 1.4, s[4] + ny * 1.4, s[5]); }); }

/* ================= 升降籠：東側一條斜軌，停坑底、第三層、第二層、第一層、坑緣五站 ================= */
const LIFT = [[150.3, 45.6, -33], [153.6, 54.8, -25], [158.7, 69.3, -17], [164.2, 85, -9], [168.6, 97.5, RIMH]];
const LDIR = [.331, .944], LN = [-.944, .331];                 // 斜軌方向、往西的那一側（下籠的地方）
const landing = i => [LIFT[i][0] + LN[0] * 2.3, LIFT[i][1] + LN[1] * 2.3, LIFT[i][2]];
const liftPos = f => { const n = LIFT.length - 1, i = Math.min(n - 1, Math.floor(f * n)), g = f * n - i, a = LIFT[i], b = LIFT[i + 1], s = g * g * (3 - 2 * g); return [mix(a[0], b[0], g), mix(a[1], b[1], g), mix(a[2], b[2], s)]; };
{ for (let i = 0; i < LIFT.length - 1; i++) { const a = LIFT[i], b = LIFT[i + 1];
    for (const sd of [-.7, .7]) bar(a[0] + LN[0] * sd, a[1] + LN[1] * sd, a[2] + .05, b[0] + LN[0] * sd, b[1] + LN[1] * sd, b[2] + .05, .12, .14, 0x5a5048);
    for (let f = 0; f < 1; f += .2) { const x = mix(a[0], b[0], f), y = mix(a[1], b[1], f), h = mix(a[2], b[2], f * f * (3 - 2 * f)), g = pitH(x, y); if (g < h - .4) post(x, y, g - .3, h, .14, 0x3a3230); } }
  LIFT.forEach((p, i) => { const l = landing(i); deck(l[0] - 1.5, l[1] - 1.5, 3, 3, p[2] + .05, 1.4); lamp(l[0] - 1.2, l[1] + 1.4, p[2]);
    post(p[0] + LN[0] * 1.6 + LDIR[0] * 1.6, p[1] + LN[1] * 1.6 + LDIR[1] * 1.6, p[2], p[2] + 3.4, .1, 0x5a5048);
    sign(['坑底 −32m', '第三層 −24m', '第二層 −16m', '第一層 −8m', '坑緣'][i], p[0] + LN[0] * 1.6 + LDIR[0] * 1.6, p[1] + LN[1] * 1.6 + LDIR[1] * 1.6 - .12, p[2] + 2.9, 2.2, 's'); });
  /* 籠子：木框、銅頂、一盞燈 */
  const cg = [G.box(1.8, .12, 1.8, 0x4a3424, 0, .06, 0), G.box(1.9, .14, 1.9, 0xb8893e, 0, 2.4, 0)];
  [[-.85, -.85], [.85, -.85], [-.85, .85], [.85, .85]].forEach(q => cg.push(G.box(.1, 2.3, .1, 0x5a3e2c, q[0], 1.2, q[1])));
  for (const s of [-1, 1]) cg.push(G.box(1.8, .06, .06, 0x5a3e2c, 0, 1.0, s * .87), G.box(.06, .06, 1.8, 0x5a3e2c, s * .87, 1.0, 0));
  M.cage = new T.Group(); const cm = new T.Mesh(G.merge(cg), CR.mWall); cm.castShadow = true; M.cage.add(cm); const cl = G.glows([0, 2.2, 0], 2.4, 1.3, .5, 1.6); M.cage.add(cl); grp.add(M.cage);
  M.lift = { f: 0, from: 0, to: 0, t: 0, dur: 0, rider: false }; }

/* ================= 坑底：主晶與觀景環，環上夜燈；鐵軌在頭頂上空橫過 ================= */
const CORE = { x: 120, y: 47, rx: 8.5, ry: 7 };
{ const N = 72, r0 = 1.6, r1 = 4.6;
  for (let k = 0; k < N; k++) { const a0 = k / N * 6.2832, a1 = (k + 1) / N * 6.2832, rm = (r0 + r1) / 2;
    const xa = CORE.x + (CORE.rx + rm) * Math.cos(a0 - .012), ya = CORE.y + (CORE.ry + rm) * Math.sin(a0 - .012), xb = CORE.x + (CORE.rx + rm) * Math.cos(a1 + .012), yb = CORE.y + (CORE.ry + rm) * Math.sin(a1 + .012);
    bar(xa, ya, -32.78, xb, yb, -32.78, r1 - r0, .1, WOOD[k % 3]);
    const xi = CORE.x + (CORE.rx + r0) * Math.cos(a0), yi = CORE.y + (CORE.ry + r0) * Math.sin(a0), xj = CORE.x + (CORE.rx + r0) * Math.cos(a1), yj = CORE.y + (CORE.ry + r0) * Math.sin(a1);
    if (k % 2 === 0) bar(xi, yi, -32.7, xi, yi, -31.7, .07, .07); bar(xi, yi, -31.7, xj, yj, -31.7, .08, .09);
    if (k % 8 === 3) lamp(CORE.x + (CORE.rx + r1 + .3) * Math.cos(a0), CORE.y + (CORE.ry + r1 + .3) * Math.sin(a0), -33); }
  /* 觀景環東邊接一條棧道到升降籠 */
  deck(132, 45.2, 17.5, 2.2, -32.7, 2.5, -33.2); sign('主晶觀景環', 128.5, 41.2, -30.9, 2.8, 's'); post(127.4, 41.3, -33, -30.6, .06); post(129.6, 41.3, -33, -30.6, .06); }

/* ================= 水晶：圖上標的封聲水晶叢，加上岩壁上零星的小晶 ================= */
const CLUSTERS = [
  { x: 80, y: 104.5, lv: -9, s: 1.1, n: 9, nm: '第一層・西' }, { x: 89, y: 106.5, lv: -9, s: .9, n: 7, nm: '第一層・西' },
  { x: 131, y: 103.5, lv: -9, s: 1.0, n: 8, nm: '第一層・東' }, { x: 145, y: 99, lv: -9, s: .9, n: 7, nm: '第一層・東' },
  { x: 93.5, y: 88, lv: -17, s: 1.0, n: 8, nm: '第二層・西' }, { x: 131.5, y: 86, lv: -17, s: 1.1, n: 9, nm: '第二層・東' },
  { x: 94, y: 72, lv: -25, s: 1.0, n: 8, nm: '第三層・西' }, { x: 132, y: 70.5, lv: -25, s: 1.1, n: 9, nm: '第三層・東' },
  { x: 91, y: 57.5, lv: -33, s: 1.3, n: 10, nm: '坑底・西北' }, { x: 136.5, y: 57, lv: -33, s: 1.5, n: 11, nm: '坑底・東北' },
  { x: 83.5, y: 42, lv: -33, s: 1.3, n: 10, nm: '坑底・西南' }, { x: 144, y: 42, lv: -33, s: 1.2, n: 9, nm: '坑底・東南' }];
const HUE = [0x8f7cff, 0x6fd6ff, 0xb48cff, 0x7fffe0, 0xd9b8ff, 0x9fb8ff];
function prism(r, h, hex, x, y, z, rx, ry, rz) { const tip = r * 1.5;
  const g = G.merge([G.paint(G.tf(new T.CylinderGeometry(r, r * 1.05, h, 6), 0, h / 2, 0), hex), G.paint(G.tf(new T.ConeGeometry(r, tip, 6), 0, h + tip / 2, 0), hex)]);
  return G.tf(g, x, y, z, rx, ry, rz); }
function cluster(cx, cy, base, s, n, seed) { const RC = JY.rng(seed);
  for (let k = 0; k < n; k++) { const a = RC() * 6.28, d = k ? (.4 + RC() * 1.1) * s : 0, big = k === 0 ? 1.5 : 1;
    CRY.push(prism((.2 + RC() * .22) * s * big, (1.1 + RC() * 2.2) * s * big, HUE[(seed + k) % HUE.length], pu(cx + Math.cos(a) * d), base - .1, pz(cy + Math.sin(a) * d), (RC() - .5) * .9 * (k ? 1 : .2), RC() * 6, (RC() - .5) * .9 * (k ? 1 : .2))); } }
CLUSTERS.forEach((c, i) => cluster(c.x, c.y, c.lv, c.s, Math.round(c.n * (.6 + .4 * QN)), 11 + i * 7));
/* 主晶：一顆很大的多面水晶，四周幾根斜出去的小晶 */
{ const RC = JY.rng(77); CRY.push(prism(3.1, 9.5, 0x7fe6e0, pu(CORE.x), -33.2, pz(CORE.y), .05, .3, -.04));
  for (let k = 0; k < 9; k++) { const a = k / 9 * 6.28 + RC() * .3; CRY.push(prism(1.0 + RC() * 1.1, 3.5 + RC() * 4, HUE[k % HUE.length], pu(CORE.x + Math.cos(a) * 3.6), -33.3, pz(CORE.y + Math.sin(a) * 3.0), Math.sin(a) * .55, RC() * 6, -Math.cos(a) * .55)); } }
/* 岩壁上的小晶：沿著每一道岩壁零星長出來 */
{ const RC = JY.rng(91), n = Math.round(160 * QN);
  for (let k = 0; k < n; k++) { const a = RC() * 6.2832, w = [.03, .31, .62, .94][k % 4], cx = mix(BOT.cx, RIM.cx, w), cy = mix(BOT.cy, RIM.cy, w), rx = mix(BOT.rx, RIM.rx, w), ry = mix(BOT.ry, RIM.ry, w);
    const x = cx + rx * Math.cos(a), y = cy + ry * Math.sin(a); if (y < 40 && y > 28) continue; const h = pitH(x, y);
    CRY.push(prism(.1 + RC() * .14, .4 + RC() * .9, HUE[k % HUE.length], pu(x), h - .1, pz(y), (RC() - .5) * 1.2, RC() * 6, (RC() - .5) * 1.2)); } }
/* 水晶的材質：自己會慢慢呼吸地亮；有人喊話時，一道光環從試音台往外推，經過的水晶依序亮起來 */
M.cu = { uT: U.uTime, uWave: { value: new T.Vector4(0, 0, -100, 0) }, uGlow: { value: .5 }, uCore: { value: new T.Vector4(pu(CORE.x), pz(CORE.y), 0, 0) } };
const mCry = new T.MeshStandardMaterial({ vertexColors: true, roughness: .12, metalness: .05, envMapIntensity: 1.8, emissive: 0x000000 });
mCry.onBeforeCompile = sh => { Object.assign(sh.uniforms, M.cu);
  sh.vertexShader = 'varying vec3 vLp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvLp=position;');
  sh.fragmentShader = 'uniform float uT,uGlow; uniform vec4 uWave,uCore; varying vec3 vLp;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  { float d=length(vLp.xz-uWave.xy), age=uT-uWave.z, front=age*34.;
    float band=exp(-pow((d-front)/5.5,2.))*uWave.w*step(0.,age)*exp(-age*.22);
    float pulse=.55+.45*sin(uT*1.1+vLp.x*.23+vLp.z*.19);
    float core=uCore.z*(1.-smoothstep(4.,16.,length(vLp.xz-uCore.xy)))*(.7+.3*sin(uT*.8));
    float tipk=.6+.4*smoothstep(-33.,-1.,vLp.y);
    totalEmissiveRadiance+=diffuseColor.rgb*(uGlow*pulse*tipk+band*3.2+core*2.2)+vec3(.9,.95,1.)*band*.6; }`); };
mCry.customProgramCacheKey = () => 'mine-crystal';
/* 收聲瓶：小小的玻璃瓶，裡面一點光 */
JAR.forEach(j => { EM.push(G.cyl(j[3], j[3] * 1.1, j[4], 10, 0xffffff, pu(j[0]), j[2] + j[4] / 2, pz(j[1]))); P3.push(G.cyl(j[3] * .55, j[3] * .55, .08, 8, 0x5a3e2c, pu(j[0]), j[2] + j[4] + .04, pz(j[1]))); });

/* ================= 坑緣：護欄沿著坑口一圈、夜燈、外環步道 ================= */
{ const N = 150, ptsR = []; for (let k = 0; k <= N; k++) { const a = k / N * 6.2832, x = RIM.cx + RIM.rx * 1.008 * Math.cos(a), y = RIM.cy + RIM.ry * 1.008 * Math.sin(a); ptsR.push([x, y]); }
  for (let k = 0; k < N; k++) { const p = ptsR[k], q = ptsR[k + 1]; if ((p[1] < 39.5 && p[1] > 29) || (p[0] > 38 && p[0] < 59.6 && p[1] > 61.5 && p[1] < 80.5) || (p[0] > 50 && p[0] < 58 && p[1] > 82 && p[1] < 90)) continue;
    if (Math.hypot(p[0] - LIFT[4][0], p[1] - LIFT[4][1]) < 3.5) continue;
    bar(p[0], p[1], RIMH, p[0], p[1], RIMH + 1.05, .08, .08); bar(p[0], p[1], RIMH + 1.05, q[0], q[1], RIMH + 1.05, .09, .1); bar(p[0], p[1], RIMH + .55, q[0], q[1], RIMH + .55, .05, .05);
    if (k % 9 === 4) { const a = k / N * 6.2832; lamp(RIM.cx + RIM.rx * 1.1 * Math.cos(a), RIM.cy + RIM.ry * 1.1 * Math.sin(a), RIMH); } }
  M.railSnow = new T.Mesh(G.merge(ptsR.slice(0, N).map((p, k) => { const q = ptsR[k + 1]; return G.box(Math.hypot(q[0] - p[0], q[1] - p[1]) + .05, .07, .14, 0xf4f7f8, pu((p[0] + q[0]) / 2), RIMH + 1.13, pz((p[1] + q[1]) / 2), 0, Math.atan2(q[1] - p[1], q[0] - p[0]), 0); })), CR.mWall);
  M.railSnow.frustumCulled = false; grp.add(M.railSnow); }

/* ================= 滲水池（東南坑外），冬天結冰；石頭與草叢 ================= */
const POOL = { x: 183.5, y: 14.5, rx: 10.5, ry: 7.5 };
{ const sh = new T.Shape(); for (let k = 0; k <= 40; k++) { const a = k / 40 * 6.2832, r = 1 + .08 * Math.sin(3 * a + 1); const x = POOL.rx * r * Math.cos(a), y = POOL.ry * r * Math.sin(a); k ? sh.lineTo(x, y) : sh.moveTo(x, y); }
  const g = new T.ShapeGeometry(sh, 24); g.rotateX(-Math.PI / 2); G.tf(g, pu(POOL.x), RIMH - .35, pz(POOL.y));
  M.poolMat = new T.MeshStandardMaterial({ color: 0x0e2a33, roughness: .06, metalness: .4, envMapIntensity: 1.6 }); const pm = new T.Mesh(g, M.poolMat); pm.frustumCulled = false; grp.add(pm);
  const rocks = []; for (let k = 0; k < 30; k++) { const a = k / 30 * 6.28 + R() * .2, r = 1.06 + R() * .1; rocks.push({ x: pu(POOL.x + POOL.rx * r * Math.cos(a)), y: RIMH - .1, z: pz(POOL.y + POOL.ry * r * Math.sin(a)), s: .3 + R() * .5, sy: .2 + R() * .3, ry: R() * 6, c: C([0x5a5560, 0x46424c, 0x6a6470][k % 3]) }); }
  grp.add(kit.inst(kit.protoRock, kit.mProp, rocks, true)); }

/* ================= 樹：西北春花、北到東北秋葉，其餘零星（四季換色、冬天積雪） ================= */
const TREES = [], BUSH = [];
for (let x = 3; x < 62; x += 6 + R() * 2.5) TREES.push([x, 113 + R() * 5, .85 + R() * .3, 0]);
for (let x = 128; x < 186; x += 6.5 + R() * 2.5) TREES.push([x, 113.5 + R() * 5, .9 + R() * .3, 2]);
[[192, 70, 1, 1], [195, 50, .9, 1], [4, 30, .9, 1], [6, 52, .8, 1], [192, 100, 1, 2], [38, 104, .8, 0], [40, 112, .9, 0]].forEach(t => TREES.push(t));
for (let x = 2; x < 62; x += 2.6 + R() * 2) BUSH.push([x, 111 + R() * 1.4, .45 + R() * .25, 0]);
for (let k = 0; k < 26; k++) { const a = k / 26 * 6.28, r = 1.16 + R() * .1; BUSH.push([POOL.x + POOL.rx * r * 1.1 * Math.cos(a), POOL.y + POOL.ry * r * 1.1 * Math.sin(a), .35 + R() * .3, 1]); }
const trunkL = [], blobL = [], treeIdx = [];
TREES.forEach(t => { const x = pu(t[0]), z = pz(t[1]), s = t[2] * 1.1; trunkL.push({ x, y: RIMH, z, sx: s, sy: s, sz: s, ry: R() * 6, c: C(0x3f3028) });
  [[0, 3.9, 0, 2.0], [1.35, 3.3, .5, 1.5], [-1.25, 3.4, -.4, 1.6], [.2, 4.9, -.3, 1.5], [-.5, 3.2, 1.15, 1.3], [.6, 3.5, -1.25, 1.3]].forEach(b => { treeIdx.push(t[3]); blobL.push({ x: x + b[0] * s, y: RIMH + b[1] * s, z: z + b[2] * s, s: b[3] * s, ry: R() * 6, c: C(0xffffff) }); }); });
BUSH.forEach(b => { treeIdx.push(b[3]); blobL.push({ x: pu(b[0]), y: RIMH + b[2] * .6, z: pz(b[1]), s: b[2] * 1.4, sy: b[2], ry: R() * 6, c: C(0xffffff) }); });
grp.add(kit.inst(CR.trunk(), CR.mWall, trunkL, true));
const blobM = kit.inst(CR.canopy(), CR.mLeaf, blobL, true); grp.add(blobM);
const SEASON_TREE = [[0xe8a9c0, 0x7c9f62, 0xc9a24a], [0x3f6e3c, 0x4c7d44, 0x3d6a38], [0xd1a24a, 0x8e7a3c, 0xb8482c], [0xe2e8ea, 0xdfe6e8, 0xd4dde0]];
function paintTrees(se) { const p = SEASON_TREE[se], c = new T.Color(); blobL.forEach((b, i) => { c.set(p[treeIdx[i]]); c.multiplyScalar(.86 + ((i * 37) % 11) / 45); blobM.setColorAt(i, c); }); blobM.instanceColor.needsUpdate = true; }

/* ================= 人：礦工在喇叭陣、試音台、主晶旁、小屋門口；夏天茶攤有人 ================= */
const PEOPLE = [], CL = CR.CLOTH;
const who = (x, y, h, ry, seat) => PEOPLE.push({ x: pu(x), y: h, z: pz(y), ry, seat: seat ? 1 : 0, s: .92 + R() * .14, c: CL[R() * CL.length | 0], ph: R() * 6 });
who(15, 70, RIMH, Math.PI / 2); who(23.5, 71, RIMH, -Math.PI / 2); who(54, 74, DECK, -Math.PI / 2); who(22, 87.3, RIMH, 0); who(108, 50, -32.8, Math.PI / 2); who(131, 41.5, -32.8, -Math.PI / 2.4);
who(90, 104, -9, 0); who(150, 51, -33, 0); who(9.5, 99.2, HUT + .72, 0, 1); who(26, 45, PLT, 0);
const crowdS = [0, 1, 2, 3].map(k => CR.crowd(CR.figure(k, 0, CR.SCARF[k]), 6)), crowdT = CR.crowd(CR.figure(1, 1, CR.SCARF[2]), 6);
crowdS.concat([crowdT]).forEach(c => grp.add(c.group));
{ let n = 0; PEOPLE.forEach(o => { const c = o.seat ? crowdT : crowdS[n++ % 4]; c.put(o.x, o.y, o.z, o.ry, o.s, o.c, o.ph, 0); });
  crowdS.concat([crowdT]).forEach(c => c.commit()); }

/* ================= 合併 ================= */
M.signMat = buildSigns();
LM.done();
{ const m = new T.Mesh(G.merge(P3), CR.mWall); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; grp.add(m); grp.add(kit.beams(B, CR.mWall));
  M.cry = new T.Mesh(G.merge(CRY), mCry); M.cry.castShadow = true; M.cry.frustumCulled = false; grp.add(M.cry);
  M.em = new T.MeshBasicMaterial({ vertexColors: true }); const e = new T.Mesh(G.merge(EM), M.em); e.frustumCulled = false; grp.add(e);
  M.ew = new T.MeshBasicMaterial({ vertexColors: true }); const w = new T.Mesh(G.merge(EW), M.ew); w.frustumCulled = false; grp.add(w);
  grp.add(kit.inst(kit.protoLamp, kit.mProp, POLES, false));
  M.haloW = G.glows(HALO_W, 1.5, .8, .35, 2.6); grp.add(M.haloW);
  /* 晨露：水晶尖上一點一點冷色的光 */
  const d = []; CRY.forEach((g, i) => { if (i % 3) return; g.computeBoundingBox(); const b = g.boundingBox; d.push((b.min.x + b.max.x) / 2, b.max.y - .1, (b.min.z + b.max.z) / 2); }); M.dew = G.glows(d, .55, .85, 1.0, .45); grp.add(M.dew); }

/* ================= 回聲：喊一聲，從試音台往外推一道光環；三次回聲越來越遠 ================= */
let crew_ = null; const crew = () => crew_ && crew_.length ? crew_ : (crew_ = (window.__CREW__ || []).filter(p => p && p.name));   // 名冊比這支檔晚載入，用到時才讀
const heard = (() => { try { return JSON.parse(localStorage.getItem('yehang.echoes') || '{}'); } catch (e) { return {}; } })();
const saveHeard = () => { try { localStorage.setItem('yehang.echoes', JSON.stringify(heard)); } catch (e) {} };
const stamp = k => { try { const s = JSON.parse(localStorage.getItem('yehang.stamps') || '{}'); if (s[k]) return false; s[k] = Date.now(); localStorage.setItem('yehang.stamps', JSON.stringify(s)); return true; } catch (e) { return false; } };
const pick = a => a[Math.random() * a.length | 0];
function shout(x, y, v) { M.cu.uWave.value.set(pu(x), pz(y), U.uTime.value, v == null ? 1 : v); const s = JY.sfx; if (!s) return;
  s.note(392, .05, .5); [[.7, 392, .05], [1.6, 349.23, .035], [2.8, 293.66, .022], [4.2, 261.63, .014]].forEach(e => s.echo(e[0], e[1], e[2])); }
/* 每一叢水晶封著一位同事的話（照名冊順序分給各叢；主晶收著全部） */
const voiceOf = i => crew().length ? crew()[(i * 5 + 3) % crew().length] : null;
function listen(i, W) { const c = CLUSTERS[i], p = voiceOf(i + Math.floor(clock.h / 24 * 3) * CLUSTERS.length);
  if (JY.sfx) { const f = [523.25, 587.33, 659.25, 783.99, 880][i % 5]; JY.sfx.note(f, .05, 1.6); JY.sfx.echo(.5, f, .025); }
  M.cu.uWave.value.set(pu(c.x), pz(c.y), U.uTime.value, .45);
  if (!p) { W.say('水晶裡封著一段很輕的聲音，聽不清楚。'); return; }
  const fresh = !heard[p.id]; heard[p.id] = 1; saveHeard(); const n = Object.keys(heard).length;
  W.say('〈' + c.nm + '〉的水晶封著' + p.name + '（' + p.post + '）的聲音，貼近聽是一段：「' + (p.motto || p.tone || '……') + '」' + (fresh ? '　已經聽過 ' + n + '／' + crew().length + ' 位。' : '')); }

/* ================= 每格：時段、季節、升降籠、主晶 ================= */
const LAMPK = [.45, .3, .2, .35, 1, .55];
let lastSe = -1, lastPer = -1, lk = 0, lastT = 0, autoT = 0;
world.tick.push((dt, t) => {
  const r = mod(BASE + pu(100) - st.S + L / 2, L) - L / 2;
  if (!grp.visible || Math.abs(r) > 1150) { LM.off(); return; }
  const se = clock.season, per = clock.period, sdt = clamp(t - lastT, 0, .1) || .05, snap = JY.SHOT ? 1 : 0; lastT = t;
  if (se !== lastSe) { lastSe = se; paintPit(se); paintTrees(se); summer.visible = se === 1; M.railSnow.visible = M.roofSnow.visible = se === 3;
    M.poolMat.color.set(se === 3 ? 0xbcd6e0 : 0x0e2a33); M.poolMat.roughness = se === 3 ? .35 : .06; if (JY.walk && JY.walk.dirty) JY.walk.dirty(); }
  if (per !== lastPer) { lastPer = per; M.awn.visible = per === 2; M.dew.visible = per === 0; }
  lk += (LAMPK[per] - lk) * Math.max(snap, Math.min(1, sdt * 1.5));
  if (Math.abs(r) < 800) LM.use(grp.position.x + U0, Z0 + TY, mix(.5, 1, lk), RIMH, 0); else LM.off();
  M.ew.color.setRGB(2.6 * mix(.35, 1, lk), 1.5 * mix(.35, 1, lk), .7 * mix(.35, 1, lk)); M.haloW.material.color.setRGB(1.5 * lk, .8 * lk, .35 * lk);
  M.em.color.setRGB(.62, .86, 1.15); M.signMat.emissiveIntensity = .35 + .5 * lk;
  M.cu.uGlow.value = per === 5 ? .75 : per >= 4 ? .6 : .38; M.cu.uCore.value.z += ((per === 5 ? 1 : .35) - M.cu.uCore.value.z) * Math.max(snap, Math.min(1, sdt));
  /* 下午試音：每隔一陣子就有人在試音台試一聲 */
  autoT -= sdt; if (per === 3 && autoT < 0) { autoT = 14 + Math.random() * 10; shout(56.2, 70.8, .7); }
  /* 進小屋就掀屋頂 */
  const W = JY.walk, on = W && W.active && W.sn === SN; const inHut = on && W.x > H.x0 && W.x < H.x1 && W.y > H.y0 - .3 && W.y < H.y1; M.roof.visible = !inHut; M.roofSnow.visible = !inHut && se === 3;
  /* 升降籠：沿斜軌慢慢上下，人坐在籠裡跟著走 */
  const lf = M.lift; if (lf.dur) { lf.t += sdt; const k = clamp(lf.t / lf.dur, 0, 1), f = mix(lf.from, lf.to, k * k * (3 - 2 * k)); lf.f = f;
    if (lf.rider && on) { const p = liftPos(f); W.x = p[0]; W.y = p[1]; W.h = W.hs = p[2] + .1; W.goal = null; }
    if (k >= 1) { lf.dur = 0; if (lf.rider && on) { const i = Math.round(lf.to * 4), l = landing(i); W.x = l[0]; W.y = l[1]; W.h = W.hs = l[2]; W.say('到了：' + ['坑底，往西就是主晶觀景環。', '第三層 −24 公尺。', '第二層 −16 公尺。', '第一層 −8 公尺。', '坑緣，順著環形步道可以走回月台。'][i]); } lf.rider = false; } }
  const cp = liftPos(lf.f); M.cage.position.set(pu(cp[0]), cp[2] + .06, pz(cp[1])); M.cage.rotation.y = -Math.atan2(LDIR[1], LDIR[0]) + Math.PI / 2;
  /* 主晶的光：借列車那盞點光，照亮坑底 */
  if (Math.abs(r) < 600) { const k = sstep(600, 300, Math.abs(r)); world.lamp.color.setRGB(.55, .95, 1); world.lamp.intensity = (260 + 260 * M.cu.uCore.value.z) * k; world.lamp.position.set(clamp(grp.position.x + pu(CORE.x), -120, 60), -24, pz(CORE.y)); }
});
function ride(i, dir) { const lf = M.lift, j = clamp(i + dir, 0, LIFT.length - 1); if (j === i || lf.dur) return; lf.from = i / 4; lf.to = j / 4; lf.t = 0; lf.dur = 3.5 * Math.abs(j - i) + 1; lf.rider = true; lf.f = lf.from;
  if (JY.sfx) { JY.sfx.note(220, .04, .8); JY.sfx.scratch(.02, lf.dur); } JY.walk.say(dir > 0 ? '升降籠嘎吱嘎吱地往上爬。' : '升降籠慢慢往坑裡降。'); }

/* ================= 下車走走：每一格自己算能不能走、多高 ================= */
const inE = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1;
const HORN_BLOCK = HORNS.map(p => [p[0] - 3.8, p[0] + 1.2, p[1] - 1.2, p[1] + 1.2]);
function cell(x, y) {
  const sh = stairAt(x, y); if (sh != null) return sh;
  if (x > 39 && x < 59 && y > 62.5 && y < 79.5) return (x > 55.4 && x < 57 && y > 70 && y < 71.6) ? null : DECK;               // 試音台
  if (x > 10 && x < 54.5 && y > 36.6 && y < 47.6) { if ((x > 17 && x < 20 && y > 45.4) || (x > 41 && x < 44 && y > 45.4)) return null; return PLT; }   // 月台（長椅擋著）
  if (x > 44.6 && x < 49.4 && y > 29.6 && y < 36.8) return PLT;                                                                    // 平交道
  for (let i = 0; i < LIFT.length; i++) { const l = landing(i); if (Math.abs(x - l[0]) < 1.5 && Math.abs(y - l[1]) < 1.5) return LIFT[i][2] + .05; }
  if (x > 132 && x < 149.5 && y > 45.2 && y < 47.4) return -32.7;                                                                    // 觀景環到升降籠的棧道
  /* 升降籠的斜軌兩側不能走 */
  { const dx = x - LIFT[0][0], dy = y - LIFT[0][1], f = dx * LDIR[0] + dy * LDIR[1], e = dx * LN[0] + dy * LN[1]; if (f > -1 && f < 56 && Math.abs(e) < 1.1) return null; }
  /* 小屋：牆擋著、門口進出、屋裡家具 */
  if (x > H.x0 - .2 && x < H.x1 + .2 && y > H.y0 - .2 && y < H.y1 + .2) {
    if (x < H.x0 + .5 || x > H.x1 - .5 || y > H.y1 - .5) return null; if (y < H.y0 + .5) return (x > 20.5 && x < 23.5) ? HUT : null;
    if ((x < 11.6 && (y > 96.8 && y < 99.4 || y > 103.2 && y < 105.8)) || (x > 15.8 && x < 23.2 && y > 100.8 && y < 103.6) || (y > 108.5 && x > 24.8) || (x > 9.8 && x < 12.4 && y > 107.9)) return null; return HUT; }
  if (HORN_BLOCK.some(b => x > b[0] && x < b[1] && y > b[2] && y < b[3])) return null;
  if (clock.season === 1 && x > 46.6 && x < 51.4 && y > 96.4 && y < 98.7) return null;                                        // 夏天的茶車
  if (inE(x, y, POOL.x, POOL.y, POOL.rx * 1.08, POOL.ry * 1.08)) return null;
  const t = tAt(x, y);
  if (t >= 1.04) { if (y > 29.6 && y < 39.6) return null; if (x < 1 || x > 199 || y < 1 || y > 119) return null; return RIMH; }
  if (inE(x, y, CORE.x, CORE.y, CORE.rx + 1.4, CORE.ry + 1.4)) return null;                                                      // 主晶
  for (const c of CLUSTERS) if (Math.hypot(x - c.x, y - c.y) < 1.7 * c.s) return null;                                           // 水晶叢
  if (t < -.01) { const ring = inE(x, y, CORE.x, CORE.y, CORE.rx + 4.7, CORE.ry + 4.7); return ring ? -32.7 : -33; }
  for (const b of BAND.slice(1, 4)) if (t > b[0] + .02 && t < b[1] - .015) return b[2];
  return null;
}
const SPOTS = [
  { x: 31, y: 41, r: 3.2, lv: PLT, label: '回到車上', act: W => W.leave() },
  { x: 56.2, y: 69.4, r: 2.6, lv: DECK, label: '朝礦坑喊一聲', act: W => { shout(56.2, 70.8, 1); const p = voiceOf(Math.random() * 99 | 0);
    W.say('你朝礦坑喊了一聲。第一層的水晶先亮，接著是第二層、第三層，最後坑底的主晶把聲音還給你' + (p ? '，裡面混著' + p.name + '的一段：「' + (p.motto || p.tone) + '」' : '。') + (stamp('mine') ? '這是回聲礦坑的紀念：你的第一聲回聲。' : '')); } },
  { x: 19, y: 69.5, r: 4.2, lv: RIMH, label: '聽銅喇叭', act: W => { if (JY.sfx) [0, .25, .5].forEach((d, k) => JY.sfx.echo(d, [196, 246.94, 293.66][k], .03));
    W.say(clock.period === 1 ? '早上是採聲的時間：六座喇叭朝著坑口，把夜裡留下來的回聲接進木箱上的瓶子。' : '喇叭現在休息。早上（台灣時間）它們會朝坑口採聲，把回聲收進瓶子裡。'); } },
  { x: 19.5, y: 101, r: 2.4, lv: HUT, label: '打開一瓶收聲瓶', act: W => { const p = pick(crew()); if (JY.sfx) JY.sfx.echo(0, 659.25, .03);
    W.say(p ? '瓶塞一拔，跑出來的是' + p.name + '的聲音。瓶上的標籤寫著：「' + (p.tone || p.motto) + '」聲音跑完，瓶子又安靜了。' : '瓶子是空的。'); } },
  { x: 29.5, y: 107.6, r: 2.6, lv: HUT, label: '看收聲瓶架', act: W => { const n = Object.keys(heard).length; W.say('架上一排一排的收聲瓶，標籤是礦工寫的日期。你已經在坑裡聽過 ' + n + '／' + (crew().length || 33) + ' 位同事的聲音。'); } },
  { x: 49, y: 94, r: 3.4, lv: RIMH, when: () => clock.season === 1, label: '在茶攤喝茶', act: W => W.say(pick(['冰的青草茶，礦工說喝了耳朵比較靈。', '老闆說：夏天才擺，中午會把布棚撐開。', '烏龍茶，杯底壓著一顆小小的紫水晶碎片。'])) },
  { x: CORE.x, y: CORE.y + CORE.ry + 3, r: 3, lv: -32.7, label: '把手放在主晶上', act: W => { const n = Object.keys(heard).length; M.cu.uWave.value.set(pu(CORE.x), pz(CORE.y), U.uTime.value, 1.2); if (JY.sfx) [523.25, 659.25, 783.99, 1046.5].forEach((f, k) => JY.sfx.echo(k * .3, f, .03));
    W.say(n >= (crew().length || 33) ? '主晶整顆亮了起來。工作室每一個人的聲音你都聽過了。' : '主晶微微發熱。它收著工作室所有人的聲音；你已經在各層水晶聽過 ' + n + ' 位，還有 ' + ((crew().length || 33) - n) + ' 位在別的水晶裡（每八小時，各層水晶封的人會換一輪）。'); } },
  { x: 182, y: 24.4, r: 3, lv: RIMH, label: '看滲水池', act: W => W.say(clock.season === 3 ? '池面結了一層冰，看得到底下封著的氣泡。冰上不能走。' : '坑壁滲出來的水在這裡積成一池，水很冷，映著星光鐵軌。') },
  { x: 115, y: 7.5, r: 4, lv: RIMH, label: '坑緣看星軌', act: W => W.say(clock.period === 5 ? '深夜的星軌最亮：金色的枕木一顆一顆連成一條光，從坑口上空橫過去。' : '鐵軌從坑口上空橫過去，深夜（台灣時間）會最亮。') }
];
CLUSTERS.forEach((c, i) => { const a = Math.atan2(c.y - CORE.y, c.x - CORE.x), off = 2.4 * c.s; let x = c.x - Math.cos(a) * off, y = c.y - Math.sin(a) * off; SPOTS.push({ x, y, r: 2.4, lv: c.lv, label: '聽水晶', act: W => listen(i, W) }); });
LIFT.forEach((p, i) => { const l = landing(i); if (i < LIFT.length - 1) SPOTS.push({ x: l[0] + LDIR[0] * .9, y: l[1] + LDIR[1] * .9, r: 1.6, lv: p[2], label: '搭升降籠往上', act: () => ride(i, 1) });
  if (i > 0) SPOTS.push({ x: l[0] - LDIR[0] * .9, y: l[1] - LDIR[1] * .9, r: 1.6, lv: p[2], label: '搭升降籠往下', act: () => ride(i, -1) }); });

JY.stations = JY.stations || [];
const SN = JY.stations[2] = { id: 'mine', name: '回聲礦坑', plan: PL, U0: BASE + U0, TY, stop: BASE + pu(85),
  hello: '月台在坑緣上。往北是銅喇叭陣與礦工小屋，往東的試音台可以朝礦坑喊一聲；之字形木梯一層一層通到坑底。',
  levels: LV.concat([PLT, DECK, HUT, -32.7]),
  solid: [[H.x0 - .8, H.x1 + .8, H.y0 - 1, H.y1 + 1, H.top - .2, H.top + 6], [H.x0, H.x1, H.y0, H.y0 + .45, -1, H.top], [H.x0, H.x1, H.y1 - .45, H.y1, -1, H.top], [H.x0, H.x0 + .45, H.y0, H.y1, -1, H.top], [H.x1 - .45, H.x1, H.y0, H.y1, -1, H.top]],
  floor: (x, y) => (x < 0 || x > 200 || y < 0 || y > 120) ? -40 : pitH(x, y),
  cell, height: () => RIMH, spots: SPOTS };
})();
