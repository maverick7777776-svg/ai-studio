/* 夜航・外景旅程（晨庫：夜航列車的家，路線的起點也是終點）
 * 照 GPT 畫的平面圖蓋（reference/journey/plans/depot.json，資料在 plans.js）：圖上 1 格就是 1 公尺，x 沿鐵軌、y 往北。
 * 圖放在路線 u = 50…250（車棚東端的庫門在 u = 140），鐵軌在圖上 y = 42；車棚往西一直延伸到 u = −150，整列車停得進去。
 * 下車可以走：月台 → 北側聯絡道 → 中央、西、東三條步道 →
 *   鐵骨玻璃大車棚（北牆側門進得去，裡面是維修走道）、轉車盤觀景棧台（推得動轉車盤）、水塔（底下的泵房進得去）、
 *   煤台工作台、號誌樓（樓梯上二樓扳號誌）、員工宿舍・茶水間（喝茶、翻值班日誌）；
 *   人行平交道 → 南側步道 → 站務小屋（售票口、站章簿）、菜園與晾衣場（澆菜）、雨水池木棧橋。
 * 出車準備：加水、加煤、轉車盤、扳號誌，四件做完號誌轉綠，蓋晨庫的站章（每天台灣時間重算，存在 yehang.depot）。
 * 菜園：每天來澆一次，菜會一天一天長大（存在 yehang.garden）。
 * 跟著台灣時間變（照圖上的標註）：早晨接車燈還亮、雨水池映著夜色；早上澆菜、晾衣服；中午影子短；下午收衣服、準備出車；
 *   晚上步道燈與月台燈逐盞亮起；深夜只留號誌樓的值班燈。春雨嫩芽、盛夏綠蔭、秋天枯葉、冬天濕冷。
 * 這支要在燈籠渡口之前載入：地形在那邊蓋，這裡先把站的範圍壓平、挖出雨水池與轉車盤的坑。舊的簡易車棚、水塔、號誌在載入後換掉。
 */
(function () {
'use strict';
const JY = window.JY; if (!JY || JY.failed || !JY.PLANS || !JY.craft) return;
const T = JY.T, G = JY.G, TIER = JY.TIER, L = JY.L, Zt = JY.Zt, mix = JY.mix, clamp = JY.clamp, sstep = JY.sstep, mod = JY.mod, U = JY.SKYU, st = JY.state, world = JY.world, kit = world.kit, clock = JY.clock;
const CR = JY.craft, I = 0, grp = world.biomes[I], R = JY.rng(5500), C = kit.C;
const PL = JY.PLANS.depot, U0 = 50, TY = PL.track.y, Z0 = Zt(U0 + 100);
const pu = x => U0 + x, pz = y => Z0 + TY - y;
const M = world.depot = { U0, TY, Z0 };
const GND = -1, PLT = -.45, FLR = -.85, DECK = -.7, CDECK = -.45, PIER = -.75, UP = 2.3;
const W_ = 200, H_ = 120;

/* ================= 地形：站的範圍壓平；雨水池、轉車盤的坑挖下去 ================= */
const POND = { x: 28, y: 14, rx: 17.5, ry: 9 }, PIT = { x: 127.5, y: 94, r: 18 };
const inPond = (x, y) => ((x - POND.x) / POND.rx) ** 2 + ((y - POND.y) / POND.ry) ** 2 < 1;
world.carve.push((x, z) => { const u = mod(x - U0 + L / 2, L) - L / 2, py = TY - z;
  if (Math.hypot(u - PIT.x, py - PIT.y) < PIT.r + .4) return [1, -3.2];
  if (((u - POND.x) / (POND.rx + .5)) ** 2 + ((py - POND.y) / (POND.ry + .5)) ** 2 < 1) return [1, -2.6];
  const d = Math.hypot(Math.max(-u, u - W_, 0), Math.max(-py, py - H_, 0)); return d > 26 ? null : [1 - sstep(3, 26, d), -1.3]; });

/* ================= 零件清單與小工具 ================= */
const P3 = [], RF = [], EW = [], B = [], HALO = [], POLES = [], GLASS = [];
const BRICK = 0x7a4434, BRICK2 = 0x6a3a2e, STONE = 0x9a9488, IRON = 0x1c2a2c, CREAM = 0xe6dcc2, GREEN = 0x2f4a3e, WOOD = [0x6f5138, 0x7a5a3e, 0x644832];
const WARMC = [255, 176, 96];
const LM = CR.lightmap(-10, -10, 210, 130, TIER === 2 ? 4 : 2.5);
const box = (list, x0, y0, w, h, yb, yt, hex) => list.push(G.box(w, yt - yb, h, hex, pu(x0 + w / 2), (yb + yt) / 2, pz(y0 + h / 2)));
const pbox = (x0, y0, w, h, yb, yt, hex) => box(P3, x0, y0, w, h, yb, yt, hex);
const post = (x, y, yb, yt, r, hex) => P3.push(G.cyl(r, r, yt - yb, 8, hex == null ? IRON : hex, pu(x), (yb + yt) / 2, pz(y)));
const DK = C(0x2a221c);
const bar = (x0, y0, h0, x1, y1, h1, w, hh, hex) => kit.beam(B, pu(x0), h0, pz(y0), pu(x1), h1, pz(y1), w, hh, hex == null ? DK : C(hex));
function rail(x0, y0, b0, x1, y1, b1, step) { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / (step || 2)));
  for (let k = 0; k <= n; k++) { const f = k / n, b = mix(b0, b1, f); bar(mix(x0, x1, f), mix(y0, y1, f), b, mix(x0, x1, f), mix(y0, y1, f), b + 1.05, .08, .08); }
  bar(x0, y0, b0 + 1.05, x1, y1, b1 + 1.05, .09, .11); bar(x0, y0, b0 + .55, x1, y1, b1 + .55, .05, .05); }
function deck(x0, y0, w, h, top, under) { const along = w >= h, n = Math.max(1, Math.round((along ? h : w) / .6));
  for (let k = 0; k < n; k++) { const c = WOOD[(k * 7 + (x0 | 0)) % 3]; if (along) pbox(x0, y0 + k * h / n + .02, w, h / n - .04, top - .12, top, c); else pbox(x0 + k * w / n + .02, y0, w / n - .04, h, top - .12, top, c); }
  pbox(x0, y0, w, h, under == null ? GND - .2 : under, top - .12, 0x3e2e22); }
const lamp = (x, y, base) => { POLES.push({ x: pu(x), y: base, z: pz(y), ry: R() * 6 }); const p = [pu(x), base + 4.22, pz(y) + .7]; HALO.push(p[0], p[1], p[2]); EW.push(G.sph(.17, 0xffffff, p[0], p[1], p[2])); LM.add(x, y - .7, 11, .95, WARMC); };
const win = (x0, y0, w, h, yb, yt) => box(EW, x0, y0, w, h, yb, yt, 0xffffff);
/* 招牌（同一張貼圖切格子） */
const SIGNS = [], NRM = { s: [0, 1], n: [0, -1], e: [1, 0], w: [-1, 0] };
const sign = (text, x, y, top, w, face, opt) => SIGNS.push({ text, x, y, top, w, face, o: opt || {} });
function buildSigns() {
  const cols = 2, rows = Math.ceil(SIGNS.length / cols), CW = 512, CH = 128;
  const tex = G.ctex(CW * cols, CH * rows, g => SIGNS.forEach((s, i) => { const x0 = (i % cols) * CW, y0 = (i / cols | 0) * CH, o = s.o;
    g.fillStyle = o.bg || '#12302a'; g.fillRect(x0, y0, CW, CH); g.strokeStyle = o.rim || '#d9b46a'; g.lineWidth = 6; g.strokeRect(x0 + 8, y0 + 8, CW - 16, CH - 16);
    const n = [...s.text].length, fs = Math.min(78, (CW - 70) / n); g.fillStyle = o.ink || '#f0cf8a'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '700 ' + fs + 'px "Noto Serif TC","Noto Sans TC","PingFang TC","Microsoft JhengHei",serif'; if ('letterSpacing' in g) g.letterSpacing = (n <= 4 ? fs * .25 : fs * .06) + 'px'; g.fillText(s.text, x0 + CW / 2, y0 + CH / 2 + 3); }));
  const P = [];
  SIGNS.forEach((s, i) => { const h = s.w / 4, gm = new T.PlaneGeometry(s.w, h), uv = gm.attributes.uv, cx = (i % cols) / cols, cy = 1 - ((i / cols | 0) + 1) / rows;
    for (let k = 0; k < uv.count; k++) uv.setXY(k, cx + uv.getX(k) / cols, cy + uv.getY(k) / rows);
    const ry = { s: 0, n: Math.PI, e: Math.PI / 2, w: -Math.PI / 2 }[s.face], nv = NRM[s.face];
    G.tf(gm, pu(s.x) + nv[0] * .07, s.top, pz(s.y) - nv[1] * -.07, 0, ry, 0); P.push(gm);
    P3.push(G.box(nv[0] ? .1 : s.w + .2, h + .2, nv[0] ? s.w + .2 : .1, 0x1a1410, pu(s.x), s.top, pz(s.y))); });
  const mat = new T.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: .5, roughness: .6, metalness: 0, envMapIntensity: .4 });
  const m = new T.Mesh(G.merge(P), mat); m.frustumCulled = false; m.userData.depot = 1; grp.add(m); return mat;
}
const own = o => { o.userData.depot = 1; grp.add(o); return o; };

/* ================= 地面：一張畫出來的圖（碎石場、石板步道、草地、菜畦），雨水池與轉車盤的坑挖空 ================= */
const PPM = TIER === 2 ? 6 : TIER === 1 ? 4 : 3;
const segs = []; { const p = PL.paths; for (let i = 0; i + 1 < p.length; i++) segs.push([p[i][0], p[i][1], p[i + 1][0], p[i + 1][1]]); }
const segD = (x, y, s) => { const dx = s[2] - s[0], dy = s[3] - s[1], l2 = dx * dx + dy * dy || 1, f = clamp(((x - s[0]) * dx + (y - s[1]) * dy) / l2, 0, 1); return Math.hypot(x - s[0] - dx * f, y - s[1] - dy * f); };
const WALKZ = PL.zones.filter(z => z.kind === 'walk');
const GRASS = ['#6f8a4e', '#4d6e3a', '#8a8448', '#8d9282'];
function drawGround(g, se) {
  const Wp = W_ * PPM, Hp = H_ * PPM, X = x => x * PPM, Y = y => (H_ - y) * PPM, rr = JY.rng(77);
  g.clearRect(0, 0, Wp, Hp); g.fillStyle = GRASS[se]; g.fillRect(0, 0, Wp, Hp);
  for (let k = 0; k < 2600; k++) { g.fillStyle = 'rgba(' + (40 + rr() * 60 | 0) + ',' + (60 + rr() * 50 | 0) + ',' + (30 + rr() * 30 | 0) + ',' + (.15 + rr() * .2) + ')'; g.fillRect(rr() * Wp, rr() * Hp, 1 + rr() * 3, 1 + rr() * 3); }
  /* 碎石場：鐵軌兩側、車棚、月台、平交道一帶 */
  const gravel = (x0, y0, x1, y1) => { g.fillStyle = '#7d7468'; g.fillRect(X(x0), Y(y1), X(x1 - x0), (y1 - y0) * PPM); for (let k = 0; k < (x1 - x0) * (y1 - y0) * .9; k++) { const v = 90 + rr() * 70 | 0; g.fillStyle = 'rgba(' + v + ',' + (v - 6) + ',' + (v - 14) + ',.55)'; g.fillRect(X(x0 + rr() * (x1 - x0)), Y(y0 + rr() * (y1 - y0)), 1 + rr() * 2, 1 + rr() * 2); } };
  gravel(0, 25, 200, 72); gravel(44, 76, 82, 108); gravel(98, 70, 150, 118);
  /* 步道：平面圖的走道區與路線 */
  g.fillStyle = '#b3a58c'; WALKZ.forEach(z => { if (/platform|deck|pier|crossing/.test(z.id)) return; g.fillRect(X(z.x), Y(z.y + z.h), z.w * PPM, z.h * PPM); });
  g.strokeStyle = '#b3a58c'; g.lineWidth = 3.2 * PPM; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); PL.paths.forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); g.stroke();
  /* 石板縫 */
  g.strokeStyle = 'rgba(70,60,48,.28)'; g.lineWidth = 1; for (let x = 0; x < W_; x += 1.2) { g.beginPath(); g.moveTo(X(x), 0); g.lineTo(X(x), Hp); g.stroke(); }
  g.globalCompositeOperation = 'destination-in'; g.fillStyle = '#000'; g.fillRect(0, 0, Wp, Hp); g.globalCompositeOperation = 'source-over';
  WALKZ.forEach(z => { if (/platform|deck|pier|crossing/.test(z.id)) return; });
  /* 菜畦：深色的土，一畦一畦 */
  for (let r = 0; r < 6; r++) { g.fillStyle = se === 3 ? '#5a4c40' : '#4a3626'; g.fillRect(X(158.5), Y(8 + r * 2.1 + 1.3), 17 * PPM, 1.3 * PPM); }
  /* 落葉、積雪 */
  if (se === 2) for (let k = 0; k < 900; k++) { g.fillStyle = ['#c98a3c', '#a8582c', '#d9b04a'][k % 3]; g.fillRect(rr() * Wp, rr() * Hp, 2, 2); }
  if (se === 3) { g.fillStyle = 'rgba(240,244,246,.28)'; g.fillRect(0, 0, Wp, Hp); }
  /* 挖空：雨水池、轉車盤 */
  g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.ellipse(X(POND.x), Y(POND.y), POND.rx * PPM, POND.ry * PPM, 0, 0, 6.3); g.fill();
  g.beginPath(); g.arc(X(PIT.x), Y(PIT.y), PIT.r * PPM, 0, 6.3); g.fill(); g.globalCompositeOperation = 'source-over';
}
const gCv = document.createElement('canvas'); gCv.width = W_ * PPM; gCv.height = H_ * PPM;
const gTex = new T.CanvasTexture(gCv); gTex.colorSpace = T.SRGBColorSpace; gTex.anisotropy = 8;
const gMat = CR.surface(new T.MeshStandardMaterial({ map: gTex, alphaTest: .5, roughness: .9, metalness: 0, envMapIntensity: .5 }), 'ground');
{ const g = new T.PlaneGeometry(W_, H_); g.rotateX(-Math.PI / 2); const m = new T.Mesh(g, gMat); m.position.set(pu(W_ / 2), GND, pz(H_ / 2)); m.receiveShadow = true; m.frustumCulled = false; own(m); }

/* ================= 鐵骨玻璃大車棚（x 12–90、y 31–69；往西延伸到 u = −150，整列車停得進去） ================= */
const BENCH = [16, 28, 40, 64, 76];                                                        // 北牆工作台（側門前空出來）
const SH = { x0: -200, x1: 90, y0: 31, y1: 69, wall: 4, top: 16, door: [55.5, 58.5] };
{ const yc = (SH.y0 + SH.y1) / 2, hw = (SH.y1 - SH.y0) / 2, rise = SH.top - SH.wall, u0 = pu(SH.x0), u1 = pu(SH.x1), N = TIER === 2 ? 18 : 12;
  const arch = f => { const a = Math.PI * f; return [TY - (yc + hw * Math.cos(a)), GND + SH.wall + rise * Math.sin(a)]; };   // [z 相對軌道, 高度]
  /* 玻璃拱頂 */
  const prof = []; for (let i = 0; i <= N; i++) prof.push(arch(i / N)); const inner = prof.map(p => [p[0], p[1] - .06]).reverse();
  M.glass = new T.MeshStandardMaterial({ color: 0xbfd8d8, transparent: true, opacity: .22, roughness: .08, metalness: .2, envMapIntensity: 1.6, emissive: 0xffa24a, emissiveIntensity: .3, side: T.DoubleSide, depthWrite: false });
  const gl = new T.Mesh(kit.ribbon(0, u0, u1, 8, prof.concat(inner)), M.glass); gl.frustumCulled = false; gl.renderOrder = 2; own(gl);
  /* 鐵骨：每 8 公尺一道拱，拱間三條縱樑；拱腳落在磚牆上 */
  for (let u = u0; u <= u1 + .1; u += 8) { const zt = Zt(u); for (let i = 0; i < N; i++) { const a = arch(i / N), b = arch((i + 1) / N); kit.beam(B, u, a[1], zt + a[0], u, b[1], zt + b[0], .28, .36, C(IRON)); }
    const a = arch(0), b = arch(1); kit.beam(B, u, a[1] - .4, zt + a[0], u, a[1] + 2.2, zt + a[0] - 1.6, .2, .2, C(IRON)); kit.beam(B, u, b[1] - .4, zt + b[0], u, b[1] + 2.2, zt + b[0] + 1.6, .2, .2, C(IRON)); }
  const rb = []; [.5, .3, .7, .14, .86].forEach(f => { const a = arch(f); rb.push(kit.ribbon(0, u0, u1, 8, kit.rect(a[0], a[1] - .14, a[1] + .14, .26), () => IRON)); });
  /* 兩側磚牆，北牆在 x 55.5–58.5 留一道側門 */
  const wallZ = [TY - SH.y0, TY - SH.y1];
  rb.push(kit.ribbon(0, u0, u1, 8, kit.rect(wallZ[0], GND - .2, GND + SH.wall, .6), (u, j) => j < 2 ? 0x8a8478 : BRICK));
  rb.push(kit.ribbon(0, u0, pu(SH.door[0]), 8, kit.rect(wallZ[1], GND - .2, GND + SH.wall, .6), (u, j) => j < 2 ? 0x8a8478 : BRICK));
  rb.push(kit.ribbon(0, pu(SH.door[1]), u1, 8, kit.rect(wallZ[1], GND - .2, GND + SH.wall, .6), (u, j) => j < 2 ? 0x8a8478 : BRICK));
  rb.push(kit.ribbon(0, pu(SH.door[0]), pu(SH.door[1]), 3, kit.rect(wallZ[1], GND + 3.1, GND + SH.wall, .6), () => BRICK2));
  const rm = new T.Mesh(G.merge(rb), CR.mWall); rm.receiveShadow = true; rm.castShadow = true; rm.frustumCulled = false; own(rm);
  /* 牆上一排拱窗，夜裡透出暖光 */
  for (let x = SH.x0 + 6; x < SH.x1 - 3; x += 8) for (const y of [SH.y0 - .32, SH.y1 + .32]) { if (Math.abs(x - 57) < 3) continue; const u = pu(x), z = Zt(u) + TY - y; EW.push(G.box(2.2, 1.8, .06, 0xffffff, u, GND + 2.2, z)); }
  /* 山牆：扇形的玻璃窗，東端下方開出列車進出的庫門，門楣上掛「晨庫」 */
  const Wd = SH.y1 - SH.y0, Hh = SH.top + .4, door = [(36.5 - SH.y0) / Wd, (47.5 - SH.y0) / Wd], dh = 8.2 / Hh;
  const mk = withDoor => G.ctex(1024, Math.round(1024 * Hh / Wd), (g, Wc, Hc) => { const sy = Hc / Hh, wallY = Hc - SH.wall * sy;
    g.save(); g.beginPath(); g.moveTo(0, Hc); g.lineTo(0, wallY); g.ellipse(Wc / 2, wallY, Wc / 2, rise * sy, 0, Math.PI, 0); g.lineTo(Wc, Hc); g.closePath(); g.clip();
    const gr = g.createRadialGradient(Wc / 2, wallY, 20, Wc / 2, wallY, Wc / 2); gr.addColorStop(0, '#fff2c8'); gr.addColorStop(.55, '#ffc56a'); gr.addColorStop(1, '#d9772c'); g.fillStyle = gr; g.fillRect(0, 0, Wc, Hc);
    g.strokeStyle = '#16211f'; g.lineWidth = 8; for (let k = 1; k < 16; k++) { const a = Math.PI * k / 16; g.beginPath(); g.moveTo(Wc / 2, wallY); g.lineTo(Wc / 2 - Math.cos(a) * Wc, wallY - Math.sin(a) * rise * sy * 2); g.stroke(); }
    [.4, .7].forEach(f => { g.beginPath(); g.ellipse(Wc / 2, wallY, Wc / 2 * f, rise * sy * f, 0, Math.PI, 0); g.stroke(); }); g.lineWidth = 16; g.beginPath(); g.ellipse(Wc / 2, wallY, Wc / 2 - 8, rise * sy - 8, 0, Math.PI, 0); g.stroke();
    g.fillStyle = '#7a4434'; g.fillRect(0, wallY, Wc, Hc - wallY); g.strokeStyle = 'rgba(40,20,14,.5)'; g.lineWidth = 2; for (let y = wallY; y < Hc; y += 10) { g.beginPath(); g.moveTo(0, y); g.lineTo(Wc, y); g.stroke(); }
    g.fillStyle = '#2a1a14'; g.fillRect(0, wallY - 6, Wc, 10);
    if (withDoor) { const dx0 = door[0] * Wc, dx1 = door[1] * Wc, top = Hc - dh * Hc; g.fillStyle = '#16211f'; g.fillRect(dx0 - 14, top - 14, dx1 - dx0 + 28, Hc - top + 14);
      g.fillStyle = '#12302a'; g.fillRect(dx0 + 10, top - 92, dx1 - dx0 - 20, 66); g.strokeStyle = '#d9b46a'; g.lineWidth = 4; g.strokeRect(dx0 + 10, top - 92, dx1 - dx0 - 20, 66);
      g.fillStyle = '#f0cf8a'; g.font = '700 48px "Noto Serif TC","Noto Serif CJK TC","Songti TC",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('晨　庫', (dx0 + dx1) / 2, top - 58);
      g.globalCompositeOperation = 'destination-out'; g.fillRect(dx0, top, dx1 - dx0, Hc - top + 2); }
    g.restore(); });
  const gm = (t) => new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .5, side: T.DoubleSide, color: new T.Color().setRGB(1.3, 1.3, 1.3) });
  M.gableMats = [gm(mk(true)), gm(mk(false))];
  [[SH.x1, 0], [SH.x0, 1]].forEach(([x, k]) => { const u = pu(x), m = new T.Mesh(new T.PlaneGeometry(Wd, Hh), M.gableMats[k]); m.position.set(u, GND + Hh / 2, Zt(u) + TY - yc); m.rotation.y = k ? -Math.PI / 2 : Math.PI / 2; if (k) m.scale.x = -1; m.frustumCulled = false; own(m); });
  /* 棚裡吊燈：沿著軌道與維修走道 */
  for (let x = SH.x0 + 8; x < SH.x1; x += 16) for (const y of [42, 57]) { const u = pu(x), z = Zt(u) + TY - y; HALO.push(u, GND + 9, z); EW.push(G.cyl(.5, .7, .4, 10, 0xffffff, u, GND + 9.2, z)); kit.beam(B, u, GND + 9.4, z, u, GND + SH.wall + rise * .96, z, .04, .04, C(IRON)); }
  for (let x = 14; x < 90; x += 16) { LM.add(x, 42, 12, .7, WARMC); LM.add(x, 57, 12, .8, WARMC); }
  /* 棚裡（圖上 x 12–90）：北邊的維修走道，工作檯、備用輪組、零件架、手搖車 */
  for (const x of BENCH) { pbox(x, 66.6, 4.2, 1.6, GND, GND + .9, 0x6a5a48); pbox(x, 66.6, 4.2, 1.6, GND + .9, GND + 1.0, 0x8a7a62); P3.push(G.box(.5, .4, .3, 0x3a3f4a, pu(x + 1), GND + 1.2, pz(67.4))); }
  [[24, 52], [36, 52], [70, 52]].forEach(p => { for (const s of [-1, 1]) P3.push(G.cyl(.9, .9, .14, 18, 0x2a2a30, pu(p[0]), GND + .9, pz(p[1]) + s * .75, Math.PI / 2)); P3.push(G.cyl(.08, .08, 1.7, 8, 0x5a5a60, pu(p[0]), GND + .9, pz(p[1]), Math.PI / 2)); pbox(p[0] - 1.3, p[1] - 1.2, 2.6, 2.4, GND, GND + .06, 0x4a4036); });
  for (let k = 0; k < 3; k++) { pbox(44 + k * 3.2, 63.5, 2.6, 1.2, GND, GND + 2.4, 0x3a3f4a); for (let r = 0; r < 4; r++) pbox(44.2 + k * 3.2, 63.6, 2.2, 1.0, GND + .4 + r * .55, GND + .5 + r * .55, [0x8a6a48, 0x5a6a72, 0xb5392a][(k + r) % 3]); }
  pbox(78, 54, 3.6, 2, GND + .3, GND + .7, 0x3e4a44); [[78.6, 54.4], [80.8, 54.4], [78.6, 55.6], [80.8, 55.6]].forEach(p => P3.push(G.cyl(.35, .35, .12, 12, 0x2a2a30, pu(p[0]), GND + .35, pz(p[1]), Math.PI / 2)));
  P3.push(G.box(.12, 1.1, .12, 0x2a2a30, pu(79.8), GND + 1.2, pz(55)), G.box(1.8, .1, .1, 0x2a2a30, pu(79.8), GND + 1.75, pz(55), 0, 0, .3));
  sign('晨庫・維修走道', 57, SH.y1 - .35, GND + 3.5, 3.2, 'n');
  /* 檢修坑：軌道正下方一道長坑，邊上黃線 */
  pbox(14, 41.3, 74, .14, GND + .01, GND + .03, 0xd9b04a); pbox(14, 42.56, 74, .14, GND + .01, GND + .03, 0xd9b04a); }

/* ================= 月台（x 103–153、y 45–59）：石砌月台、半截雨棚、站名牌、時鐘、長椅、四盞燈 ================= */
{ pbox(103, 45, 50, 14, GND - .1, PLT - .06, STONE); pbox(103, 45, 50, 14, PLT - .06, PLT, 0xb8b0a0); pbox(103, 45, 50, .45, PLT, PLT + .02, 0xe8e2d6);
  for (let x = 103.5; x < 153; x += 1.2) P3.push(G.box(.04, .02, 13.8, 0x8a8478, pu(x), PLT + .005, pz(52)));
  /* 雨棚：鑄鐵柱、木樑、鋅板頂，朝軌道那邊略低 */
  for (let x = 112; x <= 140; x += 7) { post(x, 55.5, PLT, PLT + 3.4, .1, GREEN); P3.push(G.box(.18, .18, 7.4, GREEN, pu(x), PLT + 3.5, pz(53.5), .08, 0, 0)); }
  RF.push(G.box(30, .16, 8.2, 0x5a6670, pu(126), PLT + 3.75, pz(53.6), .08, 0, 0)); P3.push(G.box(30, .3, .14, 0xe6dcc2, pu(126), PLT + 3.45, pz(49.6)));
  [[108, 56.8], [147, 56.8], [117, 50], [135, 50]].forEach(p => lamp(p[0], p[1], PLT));
  for (const x of [114, 131, 144]) { pbox(x, 57.1, 3, .5, PLT + .42, PLT + .5, 0x8a6a48); pbox(x, 57.5, 3, .1, PLT + .5, PLT + 1.0, 0x7a5a3e); [x + .3, x + 2.7].forEach(xx => pbox(xx - .06, 57.15, .12, .4, PLT, PLT + .42, 0x2a2420)); }
  post(122, 57.6, PLT, PLT + 2.9, .06); post(127, 57.6, PLT, PLT + 2.9, .06); sign('晨庫', 124.5, 57.55, PLT + 2.6, 4.4, 's'); sign('← 往燈籠渡口', 124.5, 57.55, PLT + 1.7, 2.6, 's', { bg: '#1c1622', ink: '#f3e6c8', rim: '#8a7350' });
  /* 時刻表看板 */
  pbox(120.2, 58.3, 4, .1, PLT + .6, PLT + 2.0, 0x16211f); post(120.4, 58.4, PLT, PLT + 2.0, .05); post(124, 58.4, PLT, PLT + 2.0, .05); win(120.5, 58.25, 3.4, .05, PLT + .7, PLT + 1.9);
  /* 時鐘：雙面的站鐘 */
  post(138, 50.3, PLT, PLT + 3.3, .07, GREEN); M.clockPos = [pu(138), PLT + 3.6, pz(50.3)];
  /* 水鶴：月台西端外，鐵軌北側；手臂可以轉到軌道上方 */
  { const p = [G.cyl(.32, .4, 3.6, 12, 0x2a3a3a, 0, 1.8, 0), G.cyl(.42, .42, .3, 12, 0x1c2626, 0, .15, 0), G.sph(.36, 0x2a3a3a, 0, 3.7, 0)]; const crane = new T.Mesh(G.merge(p), CR.mWall); crane.position.set(pu(100), GND, pz(45.6)); crane.castShadow = true; own(crane);
    const arm = new T.Mesh(G.merge([G.cyl(.16, .16, 3.4, 8, 0x2a3a3a, 1.7, 0, 0, 0, 0, Math.PI / 2), G.cyl(.2, .14, 1.2, 8, 0x2a3a3a, 3.4, -.6, 0), G.sph(.3, 0x8a3a2a, 0, 0, 0)]), CR.mWall); arm.position.set(pu(100), GND + 3.6, pz(45.6)); arm.rotation.y = Math.PI / 2; own(arm); M.craneArm = arm; } }

/* ================= 人行平交道（x 124–132、y 28–47）：木板鋪過鐵軌，兩頭有閃光燈 ================= */
{ for (let y = 36.2; y < 45; y += .55) if (Math.abs(y - 42.75) > .2 && Math.abs(y - 41.25) > .2) pbox(124.6, y, 6.8, .5, -.2, -.06, WOOD[(y * 3 | 0) % 3]);
  pbox(124.6, 28.4, 6.8, 7.8, GND - .05, GND + .02, 0x9a8a74);
  M.xing = []; [[123.4, 33.6], [132.6, 33.6]].forEach(p => { post(p[0], p[1], GND, GND + 3, .07, 0xe8e2d6); P3.push(G.box(.9, .9, .1, 0xe8e2d6, pu(p[0]), GND + 2.7, pz(p[1]) + .1, 0, 0, Math.PI / 4)); [-.28, .28].forEach(dx => M.xing.push([pu(p[0] + dx), GND + 2.1, pz(p[1]) + .12])); });
  sign('平交道　停看聽', 128, 28.2, GND + 2.4, 2.6, 's', { bg: '#e8e2d6', ink: '#2a1f18', rim: '#b5392a' }); post(126.8, 28.3, GND, GND + 2.2, .05); post(129.2, 28.3, GND, GND + 2.2, .05); }

/* ================= 站務小屋（x 114–144、y 5–22）：售票口、站章簿；門在北牆 x 127.5–130.5 ================= */
const OFF = { x0: 114, x1: 144, y0: 5, y1: 22, top: 3.6, door: [127.5, 130.5] };
/* 一間可以走進去的屋子：牆、門、窗、兩坡屋頂；回傳屋頂網格（走進去就掀開） */
function house(H, doorSide, col, roofCol) { const { x0, x1, y0, y1 } = H, d = H.door, F = FLR;
  pbox(x0, y0, x1 - x0, y1 - y0, GND - .1, F, 0x8a8070); pbox(x0 + .4, y0 + .4, x1 - x0 - .8, y1 - y0 - .8, F, F + .04, 0x7a5a3e);
  const wall = (a, b, c, e) => { pbox(a, b, c, e, F, F + 1.0, BRICK2); pbox(a, b, c, e, F + 1.0, H.top, col); };
  if (doorSide !== 'w') wall(x0, y0, .4, y1 - y0); if (doorSide !== 'e') wall(x1 - .4, y0, .4, y1 - y0);
  if (doorSide !== 'n') wall(x0, y1 - .4, x1 - x0, .4); if (doorSide !== 's') wall(x0, y0, x1 - x0, .4);
  if (doorSide === 'n' || doorSide === 's') { const y = doorSide === 'n' ? y1 - .4 : y0; wall(x0, y, d[0] - x0, .4); wall(d[1], y, x1 - d[1], .4); pbox(d[0], y, d[1] - d[0], .4, F + 2.6, H.top, col); }
  else { const x = doorSide === 'w' ? x0 : x1 - .4; wall(x, y0, .4, d[0] - y0); wall(x, d[1], .4, y1 - d[1]); pbox(x, d[0], .4, d[1] - d[0], F + 2.6, H.top, col); }
  /* 窗：長邊每 4 公尺一扇，夜裡亮 */
  for (let x = x0 + 2.5; x < x1 - 2; x += 4) for (const y of [y0 - .03, y1 - .38]) if (!(Math.abs(x - (d[0] + d[1]) / 2) < 2.4 && ((doorSide === 's' && y < y0 + 1) || (doorSide === 'n' && y > y1 - 1)))) win(x - .8, y, 1.6, .41, F + 1.2, F + 2.4);
  const rf = [], W2 = (y1 - y0) / 2 + .8, pitch = .5;
  for (const s of [-1, 1]) rf.push(G.box(x1 - x0 + 1.4, .22, W2 / Math.cos(pitch), roofCol, pu((x0 + x1) / 2), H.top + W2 * Math.tan(pitch) / 2 - .05, pz((y0 + y1) / 2) + s * W2 / 2, s * pitch, 0, 0));
  rf.push(G.box(x1 - x0 + 1.6, .3, .4, 0x2a2420, pu((x0 + x1) / 2), H.top + W2 * Math.tan(pitch) + .05, pz((y0 + y1) / 2)));
  const roof = new T.Mesh(G.merge(rf), CR.mRoof); roof.castShadow = true; roof.frustumCulled = false; own(roof); return roof; }
M.offRoof = house(OFF, 'n', CREAM, 0x5a3a30);
{ const F = FLR;
  /* 售票口：櫃檯隔開，玻璃窗上有一個半圓的小洞 */
  pbox(114.4, 11.6, 13.6, .6, F, F + 1.1, 0x5a3e2c); pbox(114.4, 11.5, 13.6, .8, F + 1.1, F + 1.18, 0x8a6a48); pbox(114.4, 11.85, 13.6, .06, F + 1.18, F + 2.6, 0xbcd0d0); sign('售票', 121, 11.8, F + 2.9, 2.0, 'n');
  pbox(116, 6, 3, 1.4, F, F + .8, 0x6a4a34); pbox(122, 6, 3, 1.4, F, F + .8, 0x6a4a34); for (let k = 0; k < 6; k++) pbox(116.2 + k * 1.4, 5.5, 1.1, .5, F + 1.2, F + 2.6, [0x8a6a48, 0x5a6a72][k % 2]);
  /* 站章桌：一本厚厚的站章簿、一顆紅印台 */
  pbox(136.5, 16.5, 3, 1.8, F + .78, F + .86, 0x7a5a3e); [[136.7, 16.7], [139.3, 16.7], [136.7, 18.1], [139.3, 18.1]].forEach(p => pbox(p[0], p[1], .14, .14, F, F + .78, 0x4a3424));
  pbox(137.1, 17, 1.2, .9, F + .86, F + .96, 0x8c2622); P3.push(G.cyl(.16, .16, .08, 12, 0xb5392a, pu(138.9), F + .9, pz(17.4)));
  for (const x of [130, 134]) { pbox(x, 20.4, 3, .6, F + .42, F + .5, 0x8a6a48); }
  sign('站務室', 129, OFF.y1 + .25, OFF.top + .5, 2.6, 'n'); lamp(126, 23.4, GND); }

/* ================= 員工宿舍・茶水間（x 158–193、y 85–111）：門在南牆 x 173.5–176.5 ================= */
const DORM = { x0: 158, x1: 193, y0: 85, y1: 111, top: 3.4, door: [173.5, 176.5] };
M.dormRoof = house(DORM, 's', 0xd8cbb0, 0x3f4a52);
{ const F = FLR;
  /* 茶水間：圓桌、爐子與熱水壺、碗櫃；隔間後面是上下舖 */
  P3.push(G.cyl(1.5, 1.5, .08, 24, 0x7a5a3e, pu(172), F + .78, pz(92)), G.cyl(.18, .3, .78, 10, 0x4a3424, pu(172), F + .39, pz(92)));
  for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283 + .3, x = 172 + Math.cos(a) * 2.2, y = 92 + Math.sin(a) * 2.2; P3.push(G.cyl(.28, .28, .06, 12, 0x8a6a48, pu(x), F + .46, pz(y)), G.cyl(.04, .04, .46, 5, 0x3a2a1c, pu(x), F + .23, pz(y))); }
  for (let k = 0; k < 4; k++) P3.push(G.cyl(.06, .05, .09, 8, 0xefe6d4, pu(171.4 + k * .4), F + .87, pz(92.2 + (k % 2) * .4)));
  pbox(188, 86, 4.4, 1.6, F, F + .9, 0x2a2624); win(188.6, 85.95, 1.2, .06, F + .2, F + .6); P3.push(G.cyl(.25, .3, .4, 12, 0xb8893e, pu(189.2), F + 1.1, pz(86.8)));
  M.steam = []; M.steam.push([pu(189.2), F + 1.5, pz(86.8)]);
  pbox(158.6, 86, 1.2, 8, F, F + 2.2, 0x6a4a34); for (let r = 0; r < 3; r++) pbox(158.7, 86.2, 1.0, 7.6, F + .6 + r * .55, F + .66 + r * .55, 0x8a6a48);
  /* 值班日誌桌 */
  pbox(184.6, 95, 3, 1.6, F + .78, F + .86, 0x7a5a3e); pbox(185.4, 95.3, 1.3, .9, F + .86, F + .92, 0xe8dcc0); P3.push(G.sph(.22, 0xffffff, pu(187.6), F + 1.2, pz(95.5)));
  [[184.8, 95.2], [187.4, 95.2], [184.8, 96.4], [187.4, 96.4]].forEach(p => pbox(p[0], p[1], .14, .14, F, F + .78, 0x4a3424));
  /* 隔間牆（門在 x 165–167）與上下舖 */
  pbox(158.4, 98.8, 6.6, .3, F, DORM.top, 0xd8cbb0); pbox(167, 98.8, 25.6, .3, F, DORM.top, 0xd8cbb0);
  for (let x = 159; x < 192; x += 4.4) { pbox(x, 106.6, 2.2, 4, F, F + .5, 0x5a3e2c); pbox(x + .1, 106.7, 2, 3.8, F + .5, F + .7, 0xe8e2d6); pbox(x, 106.6, 2.2, 4, F + 1.6, F + 1.75, 0x5a3e2c); pbox(x + .1, 106.7, 2, 3.8, F + 1.75, F + 1.9, [0x6f5c86, 0x3f5068, 0xc98a3c][(x | 0) % 3]); }
  sign('宿舍・茶水間', 175, DORM.y0 - .25, DORM.top + .5, 3.2, 's'); lamp(178.5, 83.6, GND); }

/* ================= 號誌樓（x 163–185、y 50–71）：一樓門廳、樓梯，二樓是槓桿室；門在西牆 y 57.5–60.5 ================= */
const SIG = { x0: 163, x1: 185, y0: 50, y1: 71, mid: UP, top: UP + 3.2, door: [57.5, 60.5] };
{ const { x0, x1, y0, y1 } = SIG, F = FLR;
  pbox(x0, y0, x1 - x0, y1 - y0, GND - .1, F, 0x8a8070);
  /* 一樓：磚牆 */
  const w1 = (a, b, c, e) => pbox(a, b, c, e, F, UP, BRICK);
  w1(x0, y0, .45, SIG.door[0] - y0); w1(x0, SIG.door[1], .45, y1 - SIG.door[1]); pbox(x0, SIG.door[0], .45, SIG.door[1] - SIG.door[0], F + 2.5, UP, BRICK);
  w1(x1 - .45, y0, .45, y1 - y0); w1(x0, y0, x1 - x0, .45); w1(x0, y1 - .45, x1 - x0, .45);
  /* 二樓樓板（門廳上方挑空） */
  pbox(166.5, 53.7, x1 - 166.95, y1 - 54.15, UP - .25, UP, 0x6a5a48); pbox(181, y0 + .45, x1 - 181.45, 3.3, UP - .25, UP, 0x6a5a48);
  rail(166.6, 54, UP, 166.6, 70.5, UP, 2); rail(166.6, 54, UP, 181, 54, UP, 2.4);
  /* 樓梯：沿南牆往東爬 */
  const n = 22; for (let k = 0; k < n; k++) { const f = (k + .5) / n, x = mix(166.5, 181, k / n), h = mix(F, UP, f); pbox(x, y0 + .5, 14.5 / n + .02, 3, F, h, WOOD[k % 3]); }
  /* 二樓：木牆、一圈大窗，夜裡透出值班燈 */
  const w2 = (a, b, c, e) => { pbox(a, b, c, e, UP, UP + 1.0, 0x6f5138); pbox(a, b, c, e, UP + 2.6, SIG.top, 0x6f5138); };
  w2(x0, y0, .3, y1 - y0); w2(x1 - .3, y0, .3, y1 - y0); w2(x0, y0, x1 - x0, .3); w2(x0, y1 - .3, x1 - x0, .3);
  for (let x = x0 + .3; x < x1 - .3; x += 2.2) for (const y of [y0, y1 - .3]) { pbox(x, y, .12, .3, UP + 1.0, UP + 2.6, 0x3e2e22); win(x + .12, y + (y === y0 ? -.02 : .28), 2.08, .04, UP + 1.0, UP + 2.6); }
  for (let y = y0 + .3; y < y1 - .3; y += 2.2) for (const x of [x0, x1 - .3]) { pbox(x, y, .3, .12, UP + 1.0, UP + 2.6, 0x3e2e22); win(x + (x === x0 ? -.02 : .28), y + .12, .04, 2.08, UP + 1.0, UP + 2.6); }
  /* 槓桿架：十二支槓桿，紅、黑、藍 */
  pbox(168, 66.5, 14, 1.6, UP, UP + .5, 0x2a2420); M.levers = [];
  for (let k = 0; k < 12; k++) { const x = 168.6 + k * 1.15; M.levers.push(x); }
  const roof = []; const W2 = (y1 - y0) / 2 + 1.2; for (const s of [-1, 1]) roof.push(G.box(x1 - x0 + 2, .24, W2 / Math.cos(.35), 0x3f4a52, pu((x0 + x1) / 2), SIG.top + W2 * Math.tan(.35) / 2 - .05, pz((y0 + y1) / 2) + s * W2 / 2, s * .35, 0, 0));
  M.sigRoof = new T.Mesh(G.merge(roof), CR.mRoof); M.sigRoof.castShadow = true; M.sigRoof.frustumCulled = false; own(M.sigRoof);
  sign('號誌樓', 174, y0 - .2, UP + .5, 2.6, 's'); lamp(160.5, 58.5, GND); }
/* 號誌機（x 187–191、y 51–65）：高柱、兩支臂板、紅綠燈 */
{ const x = 189, y = 58; post(x, y, GND, GND + 9.5, .14, 0x2a2a30); P3.push(G.box(.8, .2, .8, 0x2a2a30, pu(x), GND + 9.6, pz(y)), G.box(.08, 8.4, .08, 0x5a5a60, pu(x - .5), GND + 4.5, pz(y)));
  for (let k = 0; k < 9; k++) P3.push(G.box(.6, .05, .05, 0x5a5a60, pu(x - .5), GND + .6 + k * .95, pz(y)));
  const arm = () => { const a = new T.Mesh(G.merge([G.box(.2, .55, 3, 0xb5392a, 0, 0, -1.5), G.box(.22, .1, .5, 0xe8e2d6, 0, 0, -2.4), G.box(.3, .9, .3, 0x1c1c22, 0, 0, .25)]), CR.mWall); a.castShadow = true; return a; };
  M.arms = [arm(), arm()]; M.arms.forEach((a, i) => { a.position.set(pu(x) + .2, GND + 8.8 - i * 2.6, pz(y)); own(a); });
  M.sigLamp = new T.MeshBasicMaterial({ color: 0xffffff }); const lm = new T.Mesh(G.merge([G.sph(.16, 0xffffff, pu(x) + .4, GND + 8.8, pz(y) + .25), G.sph(.16, 0xffffff, pu(x) + .4, GND + 6.2, pz(y) + .25)]), M.sigLamp); own(lm);
  M.sigGlow = G.glows([pu(x) + .45, GND + 8.8, pz(y) + .3, pu(x) + .45, GND + 6.2, pz(y) + .3], 1.6, .2, .1, 1.6); own(M.sigGlow); }

/* ================= 水塔（x 20–40、y 81–111）：磚砌底座裡是泵房（門在南牆），上面一座鐵皮水櫃 ================= */
const WT = { x0: 21, x1: 39, y0: 84, y1: 108, top: 7, cx: 30, cy: 96, door: [28.5, 31.5] };
{ const { x0, x1, y0, y1 } = WT, F = FLR;
  pbox(x0, y0, x1 - x0, y1 - y0, GND - .1, F, 0x8a8070);
  const w = (a, b, c, e) => { pbox(a, b, c, e, F, F + 1.2, BRICK2); pbox(a, b, c, e, F + 1.2, WT.top, BRICK); };
  w(x0, y0, .5, y1 - y0); w(x1 - .5, y0, .5, y1 - y0); w(x0, y1 - .5, x1 - x0, .5); w(x0, y0, WT.door[0] - x0, .5); w(WT.door[1], y0, x1 - WT.door[1], .5); pbox(WT.door[0], y0, 3, .5, F + 2.7, WT.top, BRICK);
  for (const y of [y0 - .03, y1 - .47]) for (const x of [24, 35]) win(x - .7, y, 1.4, .5, F + 1.6, F + 3.6);
  pbox(x0 - .3, y0 - .3, x1 - x0 + .6, y1 - y0 + .6, WT.top, WT.top + .4, 0x5a5048);
  /* 水櫃：鉚釘鐵皮，圓錐頂；一圈走道與欄杆 */
  const tk = [G.cyl(8.6, 8.6, 6.2, 32, 0x4a5a5c, pu(WT.cx), WT.top + .4 + 3.1, pz(WT.cy)), G.cyl(1, 9.2, 2.6, 32, 0x2a3436, pu(WT.cx), WT.top + 6.6 + 1.3, pz(WT.cy)), G.cyl(.6, .6, .8, 10, 0x2a3436, pu(WT.cx), WT.top + 9.4, pz(WT.cy))];
  for (let k = 0; k < 5; k++) tk.push(G.cyl(8.68, 8.68, .12, 32, 0x2a3436, pu(WT.cx), WT.top + .9 + k * 1.3, pz(WT.cy)));
  const tm = new T.Mesh(G.merge(tk), CR.mWall); tm.castShadow = true; tm.frustumCulled = false; own(tm);
  /* 水位表：南面一條刻度，浮標跟著水位上下 */
  pbox(29.4, 84.0 - .5, 1.2, .1, F + 1.2, F + 5.8, 0xe8e2d6); for (let k = 0; k <= 8; k++) pbox(29.4, 83.4, .5, .1, F + 1.3 + k * .55, F + 1.36 + k * .55, 0x2a2420);
  M.float = new T.Mesh(new T.BoxGeometry(.9, .22, .12), new T.MeshStandardMaterial({ color: 0xb5392a, roughness: .5 })); M.float.position.set(pu(30), F + 3, pz(83.35)); own(M.float);
  /* 泵房裡：蒸汽水泵、管子、壓力錶 */
  pbox(27, 98, 6, 4, F, F + 1.4, 0x2a3a3a); P3.push(G.cyl(.9, .9, 2.4, 14, 0x3a4a4a, pu(30), F + 2.4, pz(100)), G.cyl(.2, .2, WT.top - F, 8, 0x5a5a60, pu(32.6), (F + WT.top) / 2, pz(101.5)));
  P3.push(G.cyl(.35, .35, .1, 16, 0xe8e2d6, pu(28.4), F + 2.0, pz(97.9), Math.PI / 2)); M.pumpWheel = new T.Mesh(G.paint(new T.TorusGeometry(.8, .08, 6, 20), 0x8a3a2a), CR.mWall); M.pumpWheel.position.set(pu(33.4), F + 1.9, pz(99)); M.pumpWheel.rotation.y = Math.PI / 2; own(M.pumpWheel);
  sign('水塔・泵房', 30, y0 - .3, F + 3.4, 2.8, 's'); lamp(33.5, 82.2, GND); }

/* ================= 煤台（x 46–80、y 87–105）與工作台（y 78–87）：四格煤倉、煤車小軌、台階 ================= */
{ for (const x of [46, 54.5, 63, 71.5, 80]) pbox(x - .3, 87, .6, 18, GND, GND + 2.6, 0x8a8478); pbox(46, 104.6, 34, .6, GND, GND + 3.2, 0x8a8478);
  const coal = []; for (let b = 0; b < 4; b++) { const cx = 50.25 + b * 8.5, h = [1.6, 2.2, 1.2, 2.0][b]; for (let k = 0; k < (TIER === 2 ? 26 : 14); k++) { const x = cx + (R() - .5) * 6.4, y = 89 + R() * 14.5, s = .6 + R() * 1.2; coal.push(G.paint(G.tf(new T.IcosahedronGeometry(s, 0), pu(x), GND + Math.max(.1, h * (1 - Math.abs(x - cx) / 4.2) - s * .3), pz(y), R(), R(), R(), 1, .6 + R() * .3, 1), 0x15151a)); } }
  const cm = new T.Mesh(G.merge(coal), new T.MeshStandardMaterial({ vertexColors: true, roughness: .35, metalness: .1, envMapIntensity: 1.2 })); cm.castShadow = true; cm.frustumCulled = false; own(cm);
  deck(46, 78, 34, 9, CDECK); rail(46, 78.05, CDECK, 55.8, 78.05, CDECK, 2); rail(60.2, 78.05, CDECK, 80, 78.05, CDECK, 2);
  for (let k = 0; k < 4; k++) { const f = (k + .5) / 4; pbox(56, 77 + k * .5, 4, .5, GND, mix(GND, CDECK, f), WOOD[k % 3]); }
  /* 小軌與煤車 */
  for (const y of [84.6, 85.4]) pbox(46.4, y - .04, 33.2, .08, CDECK, CDECK + .1, 0x5a5a60);
  M.tubs = []; [52, 66, 74].forEach((x, i) => { const g = G.merge([G.box(1.8, .9, 1.3, 0x3a3f4a, 0, .65, 0), G.cyl(.22, .22, .1, 10, 0x1c1c22, -.6, .22, .66, Math.PI / 2), G.cyl(.22, .22, .1, 10, 0x1c1c22, .6, .22, .66, Math.PI / 2), G.cyl(.22, .22, .1, 10, 0x1c1c22, -.6, .22, -.66, Math.PI / 2), G.cyl(.22, .22, .1, 10, 0x1c1c22, .6, .22, -.66, Math.PI / 2)]);
    const t = new T.Mesh(g, CR.mWall); t.position.set(pu(x), CDECK, pz(85)); t.castShadow = true; own(t); const heap = new T.Mesh(G.paint(new T.SphereGeometry(.75, 10, 6, 0, 6.3, 0, 1.4), 0x15151a), CR.mWall); heap.position.set(pu(x), CDECK + .9, pz(85)); heap.scale.set(1.1, i === 0 ? .2 : .9, .8); own(heap); M.tubs.push(heap); });
  P3.push(G.box(.06, 1.3, .06, 0x6a4a34, pu(61.2), CDECK + .65, pz(86.4), .2, 0, .1), G.box(.3, .04, .4, 0x2a2a30, pu(61.3), CDECK + .05, pz(86.5)));
  sign('煤台', 63, 77.8, CDECK + 2.2, 2.0, 's'); post(61.8, 77.9, CDECK, CDECK + 2.2, .05); post(64.2, 77.9, CDECK, CDECK + 2.2, .05); lamp(47, 76, GND); lamp(79, 76, GND); }

/* ================= 轉車盤（坑 x 109–146、y 72–116）與觀景維修棧台（x 100–111、y 81–102） ================= */
{ const cx = pu(PIT.x), cz = pz(PIT.y), r = PIT.r, bot = -2.6;
  const wall = new T.Mesh(G.paint(new T.CylinderGeometry(r, r, GND - bot + .3, 64, 1, true), 0x7a7266), CR.mWall); wall.material = CR.mWall; wall.geometry = G.paint(new T.CylinderGeometry(r, r, GND - bot + .3, 64, 1, true).scale(-1, 1, 1), 0x7a7266); wall.position.set(cx, (GND + bot) / 2 - .1, cz); wall.receiveShadow = true; own(wall);
  const fl = new T.Mesh(G.paint(new T.CircleGeometry(r, 64).rotateX(-Math.PI / 2), 0x5a544a), CR.mWall); fl.position.set(cx, bot, cz); fl.receiveShadow = true; own(fl);
  P3.push(G.paint(G.tf(new T.TorusGeometry(r - .5, .1, 4, 96), cx, bot + .3, cz, Math.PI / 2), 0x6a6a70), G.paint(G.tf(new T.TorusGeometry(r + .25, .3, 4, 96), cx, GND + .02, cz, Math.PI / 2), 0xb8b0a0));
  P3.push(G.cyl(1.4, 1.8, 1.2, 16, 0x3a3a40, cx, bot + .6, cz));
  /* 橋：一座鉚接鋼樑，上面一段鐵軌和一台小調車機「晨星」 */
  const br = []; br.push(G.box(2 * r - .6, .9, .5, 0x2a2a30, 0, -.65, -1.4), G.box(2 * r - .6, .9, .5, 0x2a2a30, 0, -.65, 1.4), G.box(2 * r - .6, .12, 3.4, 0x5a4636, 0, -.15, 0));
  for (let x = -r + 1; x < r - .5; x += .6) br.push(G.box(.25, .12, 2.6, 0x4a3424, x, -.06, 0)); for (const z of [-.75, .75]) br.push(G.box(2 * r - .6, .14, .08, 0x8a8a90, 0, .07, z));
  for (const s of [-1, 1]) br.push(G.cyl(.4, .4, .3, 12, 0x1c1c22, s * (r - .9), bot - GND + .9, 0, Math.PI / 2));
  br.push(G.box(2.4, 2.4, 2.2, 0x6f5138, r - 2.4, 1.1, 2.6), G.box(2.8, .2, 2.6, 0x3e2e22, r - 2.4, 2.4, 2.6));
  /* 小調車機：鍋爐、煙囪、駕駛室、三對車輪 */
  const lo = []; lo.push(G.cyl(.85, .85, 4.2, 16, 0x143a30, .4, 1.55, 0, 0, 0, Math.PI / 2), G.box(2, 2.4, 2.4, 0x143a30, -2.6, 1.9, 0), G.box(2.3, .14, 2.7, 0x0e2a23, -2.6, 3.15, 0), G.cyl(.25, .32, 1, 10, 0x14161b, 2, 2.8, 0), G.sph(.4, 0xd9b46a, .4, 2.5, 0), G.box(6.4, .4, 2.2, 0x14161b, -.4, .55, 0), G.box(.2, .5, 2.4, 0x8c2622, 2.6, .55, 0));
  for (const x of [-1.6, -.2, 1.2]) for (const z of [-.95, .95]) lo.push(G.cyl(.5, .5, .14, 14, 0x8c2622, x, .5, z, Math.PI / 2));
  lo.push(G.box(.8, .5, .06, 0xd9b46a, -2.6, 2.1, 1.22));
  const gB = new T.Group(); gB.position.set(cx, GND, cz); const mb = new T.Mesh(G.merge(br), CR.mWall), ml = new T.Mesh(G.merge(lo), CR.mWall); mb.castShadow = ml.castShadow = true; ml.position.x = -4; gB.add(mb, ml); own(gB); M.bridge = gB; M.bridgeAng = 0; M.bridgeTo = 0;
  /* 觀景棧台 */
  deck(100, 81, 11, 21, DECK); rail(111, 81, DECK, 111, 102, DECK, 2); rail(100, 81, DECK, 111, 81, DECK, 2.4); rail(100, 102, DECK, 111, 102, DECK, 2.4);
  sign('轉車盤', 105.5, 101.8, DECK + 2.3, 2.2, 's'); post(104.3, 101.9, DECK, DECK + 2.3, .05); post(106.7, 101.9, DECK, DECK + 2.3, .05); lamp(101, 99, DECK); lamp(146, 75, GND); }

/* ================= 菜園與晾衣場（x 156–195、y 4–22） ================= */
const GARDEN = (() => { const d = (() => { try { return JSON.parse(localStorage.getItem('yehang.garden') || '{}'); } catch (e) { return {}; } })(); return { n: d.n || 0, last: d.last || '' }; })();
{ for (let r = 0; r < 6; r++) pbox(158.5, 8 + r * 2.1, 17, 1.3, GND, GND + .18, 0x4a3626);
  pbox(156.2, 4.2, .2, 17.6, GND, GND + .9, 0x8a7a62); pbox(156.2, 4.2, 22, .2, GND, GND + .9, 0x8a7a62);
  /* 晾衣竿：兩根柱子，三條繩 */
  for (const x of [180, 194]) for (const y of [8, 12, 16]) post(x, y, GND, GND + 2.2, .05, 0x6a4a34);
  P3.push(G.cyl(.25, .3, .5, 10, 0x5a6a72, pu(176.6), GND + .25, pz(21.2)), G.box(.4, .06, .1, 0x5a6a72, pu(176.9), GND + .5, pz(21.2)));
  lamp(178, 22.6, GND); }
const crops = (() => { const L_ = []; for (let r = 0; r < 6; r++) for (let x = 159.3; x < 175.3; x += .9) L_.push({ x: pu(x + (R() - .5) * .2), y: GND + .18, z: pz(8.65 + r * 2.1), s: .3, ry: R() * 6, c: C(0x6f9a4a) });
  const g = G.paint(new T.IcosahedronGeometry(1, 1), 0xffffff); g.translate(0, .6, 0); const m = kit.inst(g, CR.mLeaf, L_, true); own(m); return { m, L: L_ }; })();
function growCrops(se) { const stage = Math.min(7, GARDEN.n), s = .12 + stage * .07, _m = new T.Matrix4(), q = new T.Quaternion(), p = new T.Vector3(), sc = new T.Vector3(), c = new T.Color(), e = new T.Euler();
  crops.L.forEach((o, i) => { e.set(0, o.ry, 0); q.setFromEuler(e); const k = s * (.8 + ((i * 37) % 9) / 20); _m.compose(p.set(o.x, o.y, o.z), q, sc.set(k, k * (se === 3 ? .6 : 1), k)); crops.m.setMatrixAt(i, _m);
    c.set([0x7fb55a, 0x4f8a3c, 0x8a9a4a, 0x6a8a6a][se]).multiplyScalar(.8 + ((i * 13) % 7) / 20); crops.m.setColorAt(i, c); });
  crops.m.instanceMatrix.needsUpdate = true; crops.m.instanceColor.needsUpdate = true; }
/* 衣服：一件一件掛在繩上，風吹會晃；下午收、晚上不在 */
const clothes = (() => { const L_ = [], cols = [0xe8e2d6, 0x5a6a72, 0xc98a3c, 0x6f5c86, 0xb5392a, 0x9ab0a0]; for (const y of [8, 12, 16]) for (let x = 181; x < 193.5; x += 1.25 + R() * .3) L_.push({ x: pu(x), y: GND + 1.55, z: pz(y), sx: .8 + R() * .4, sy: .8 + R() * .5, sz: 1, ry: 0, c: C(cols[L_.length % 6]) });
  const g = new T.PlaneGeometry(1, 1); g.translate(0, -.5, 0); const m = kit.inst(G.paint(g, 0xffffff), new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .9 }), L_, true); own(m); return { m, L: L_ }; })();

/* ================= 雨水池（x 9–47、y 4–24）與木棧橋（x 34–45、y 15–22） ================= */
{ const sh = new T.Shape(); sh.absellipse(0, 0, POND.rx + .3, POND.ry + .3, 0, 6.2832); const g = new T.ShapeGeometry(sh, 48); g.rotateX(-Math.PI / 2);
  M.pondMat = new T.MeshStandardMaterial({ color: 0x23383c, roughness: .06, metalness: .3, envMapIntensity: 1.6 }); const pm = new T.Mesh(g, M.pondMat); pm.position.set(pu(POND.x), GND - .28, pz(POND.y)); pm.receiveShadow = true; own(pm);
  const st_ = []; for (let k = 0; k < 54; k++) { const a = k / 54 * 6.283, x = POND.x + (POND.rx + .6) * Math.cos(a), y = POND.y + (POND.ry + .6) * Math.sin(a); if (x > 33 && x < 46 && y > 17) continue; st_.push(G.paint(G.tf(new T.IcosahedronGeometry(.4 + R() * .4, 0), pu(x), GND + .05, pz(y), R(), R(), R()), 0x8a857c));
    if (k % 3 === 0) for (let j = 0; j < 4; j++) st_.push(G.paint(G.tf(new T.ConeGeometry(.05, 1.3 + R() * .7, 3), pu(x + (R() - .5)), GND + .7, pz(y + (R() - .5)), (R() - .5) * .3, 0, (R() - .5) * .3), 0x6a7a4a)); }
  const sm = new T.Mesh(G.merge(st_), CR.mWall); sm.castShadow = true; own(sm);
  deck(34, 15, 11, 7, PIER, GND - .6); for (const x of [34.3, 39.5, 44.7]) for (const y of [15.3, 21.7]) post(x, y, GND - .6, PIER, .12, 0x4a3424); rail(34, 15.1, PIER, 45, 15.1, PIER, 2.2); rail(34, 15.1, PIER, 34, 22, PIER, 2.3);
  lamp(44, 23.6, GND); }

/* ================= 樹叢：沿著站的邊緣 ================= */
const TREES = [];
[[3, 34], [4, 48], [3, 62], [5, 74], [10, 116], [24, 117], [44, 116], [60, 113], [86, 116], [96, 112], [150, 117], [196, 116], [197, 98], [197, 80], [196, 30], [196, 46], [52, 8], [62, 18], [72, 6], [86, 14], [100, 8], [150, 6], [4, 6], [42, 112], [92, 104], [152, 104], [154, 84]].forEach(t => TREES.push([t[0], t[1], .9 + R() * .3]));
const trunkL = [], blobL = [];
TREES.forEach(t => { const x = pu(t[0]), z = pz(t[1]), s = t[2] * 1.15; trunkL.push({ x, y: GND, z, sx: s, sy: s, sz: s, ry: R() * 6, c: C(0x3f3028) });
  [[0, 3.9, 0, 2.0], [1.35, 3.3, .5, 1.5], [-1.25, 3.4, -.4, 1.6], [.2, 4.9, -.3, 1.5], [-.5, 3.2, 1.15, 1.3], [.6, 3.5, -1.25, 1.3]].forEach(b => blobL.push({ x: x + b[0] * s, y: GND + b[1] * s, z: z + b[2] * s, s: b[3] * s, ry: R() * 6, c: C(0xffffff) })); });
own(kit.inst(CR.trunk(), CR.mWall, trunkL, true)); const blobM = own(kit.inst(CR.canopy(), CR.mLeaf, blobL, true));
const SEASON_TREE = [[0x8cbf62, 0xa8d07a], [0x2f5e30, 0x3d6e38], [0x7a8a44, 0xc98a3c], [0x5a6e58, 0x6a7a66]];
function paintTrees(se) { const p = SEASON_TREE[se], c = new T.Color(); blobL.forEach((b, i) => { c.set(p[i % 7 === 0 ? 1 : 0]).multiplyScalar(.82 + ((i * 37) % 11) / 45); blobM.setColorAt(i, c); }); blobM.instanceColor.needsUpdate = true; }

/* ================= 步道燈 ================= */
[[20, 78], [40, 72], [88, 72], [110, 76], [128, 70.5], [160, 72], [188, 78], [60, 25], [100, 25], [150, 25], [186, 25], [129, 60.5]].forEach(p => lamp(p[0], p[1], GND));

/* ================= 人：月台站長、號誌員、煤台工人、轉車盤司機、茶水間一位；早上菜園一位、晾衣一位 ================= */
const CL = CR.CLOTH, crowdS = [0, 1, 3].map(k => CR.crowd(CR.figure(k, 0, CR.SCARF[k]), 6)), crowdT = CR.crowd(CR.figure(1, 1, CR.SCARF[2]), 3);
crowdS.concat([crowdT]).forEach(c => own(c.group));
{ let n = 0; const who = (x, y, h, ry, seat) => { const c = seat ? crowdT : crowdS[n++ % 3]; c.put(pu(x), h, pz(y), ry, .95 + R() * .1, CL[R() * CL.length | 0], R() * 6, 0); };
  who(133, 51.5, PLT, -Math.PI / 2); who(176, 64.6, UP, Math.PI); who(63, 85.8, CDECK, Math.PI); who(70.5, 83, CDECK, -Math.PI / 2); who(103, 90, DECK, Math.PI / 2); who(170, 93.6, FLR + .2, -Math.PI / 2.4, 1); who(118, 9, FLR, Math.PI);
  crowdS.concat([crowdT]).forEach(c => c.commit()); }
const morning = CR.crowd(CR.figure(2, 2, CR.SCARF[1]), 2); own(morning.group); morning.put(pu(166), GND + .1, pz(13.2), 0, .95, CL[4], 1, 0); morning.put(pu(186), GND, pz(10), Math.PI, .95, CL[2], 2, 0); morning.commit();

/* ================= 合併 ================= */
M.signMat = buildSigns();
LM.done();
{ const m = new T.Mesh(G.merge(P3), CR.mWall); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; own(m); own(kit.beams(B, CR.mWall));
  const r = new T.Mesh(G.merge(RF), CR.mRoof); r.castShadow = true; r.frustumCulled = false; own(r);
  M.ew = new T.MeshBasicMaterial({ vertexColors: true }); const w = new T.Mesh(G.merge(EW), M.ew); w.frustumCulled = false; own(w);
  own(kit.inst(kit.protoLamp, kit.mProp, POLES, false));
  M.halo = G.glows(HALO, 1.5, .8, .35, 2.6); own(M.halo);
  M.xingGlow = G.glows(M.xing.flat(), 2, .2, .1, 1.1); own(M.xingGlow);
  M.steamGlow = G.glows(M.steam.flat(), .5, .5, .5, 1.4); own(M.steamGlow);
  /* 站鐘：兩面，指針真的照台灣時間走 */
  const face = G.ctex(256, 256, (g, w) => { g.fillStyle = '#f3ecdc'; g.beginPath(); g.arc(w / 2, w / 2, w / 2 - 4, 0, 6.3); g.fill(); g.lineWidth = 10; g.strokeStyle = '#16211f'; g.stroke(); g.fillStyle = '#16211f'; for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; g.fillRect(w / 2 + Math.sin(a) * 100 - 4, w / 2 - Math.cos(a) * 100 - 10, 8, 20); } });
  M.clock = new T.Group(); M.clock.position.set(M.clockPos[0], M.clockPos[1], M.clockPos[2]); own(M.clock);
  M.hands = []; [1, -1].forEach(s => { const f = new T.Mesh(new T.CircleGeometry(.5, 32), new T.MeshBasicMaterial({ map: face, color: new T.Color().setRGB(1.1, 1.05, 1) })); f.rotation.y = s > 0 ? 0 : Math.PI; f.position.z = s * .06; M.clock.add(f);
    const hm = new T.Mesh(new T.BoxGeometry(.05, .28, .02), new T.MeshBasicMaterial({ color: 0x16211f })), mm = new T.Mesh(new T.BoxGeometry(.035, .42, .02), new T.MeshBasicMaterial({ color: 0x16211f }));
    [hm, mm].forEach((h, k) => { h.geometry.translate(0, k ? .19 : .12, 0); h.position.z = s * .08; M.clock.add(h); }); M.hands.push([hm, mm, s]); });
  M.clock.add(new T.Mesh(new T.CylinderGeometry(.55, .55, .1, 32).rotateX(Math.PI / 2), new T.MeshStandardMaterial({ color: 0x143a30, roughness: .5 }))); }

/* ================= 出車準備：加水、加煤、轉車盤、扳號誌（每天台灣時間重算） ================= */
const twDay = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
const PREP = (() => { let d = {}; try { d = JSON.parse(localStorage.getItem('yehang.depot') || '{}'); } catch (e) {} if (d.day !== twDay()) d = { day: twDay(), done: {} }; return d; })();
const PREP_N = { water: '加水（水塔泵房）', coal: '加煤（煤台）', turn: '轉車盤轉向', signal: '扳號誌（號誌樓二樓）' };
const savePrep = () => { try { localStorage.setItem('yehang.depot', JSON.stringify(PREP)); } catch (e) {} };
const left = () => Object.keys(PREP_N).filter(k => k !== 'signal' && !PREP.done[k]);
const markDone = k => { if (PREP.day !== twDay()) { PREP.day = twDay(); PREP.done = {}; } PREP.done[k] = 1; savePrep(); };
const stamp = k => { try { const s = JSON.parse(localStorage.getItem('yehang.stamps') || '{}'); if (s[k]) return false; s[k] = Date.now(); localStorage.setItem('yehang.stamps', JSON.stringify(s)); return true; } catch (e) { return false; } };
const lsj = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (e) { return d; } };
let water = .45, waterTo = .45, armTo = 0, armK = 0, craneTo = Math.PI / 2;

/* ================= 每格 ================= */
const LAMPK = [.75, .12, 0, .1, 1, .5];
let lastSe = -1, lastPer = -1, lk = 0, lastT = 0, removed = false;
const SN = {};
function tick(dt, t) {
  const r = mod(pu(100) - st.S + L / 2, L) - L / 2;
  if (!removed) { removed = true; removeOld(); }
  if (!grp.visible || Math.abs(r) > 1150) { LM.off(); return; }
  const se = clock.season, per = clock.period, sdt = clamp(t - lastT, 0, .1) || .05, snap = JY.SHOT ? 1 : 0; lastT = t;
  if (se !== lastSe) { lastSe = se; drawGround(gCv.getContext('2d'), se); gTex.needsUpdate = true; paintTrees(se); growCrops(se); M.pondMat.color.set(se === 3 ? 0x2c4248 : 0x23383c); }
  if (per !== lastPer) { lastPer = per; clothes.m.visible = per === 1 || per === 2 || per === 3; morning.group.visible = per === 1; }
  lk += (LAMPK[per] - lk) * Math.max(snap, Math.min(1, sdt * 1.5));
  if (Math.abs(r) < 330) LM.use(grp.position.x + U0, Z0 + TY, mix(.45, 1, lk), GND, se === 0 || se === 3 ? .6 : .3);
  const nk = clamp(1 - clock.day + .1, 0, 1), wk = Math.max(lk, nk * .5);
  M.ew.color.setRGB(2.4 * mix(.3, 1, wk), 1.4 * mix(.3, 1, wk), .65 * mix(.3, 1, wk)); M.halo.material.color.setRGB(1.5 * lk, .8 * lk, .35 * lk);
  M.glass.emissiveIntensity = .05 + .45 * wk; M.gableMats.forEach(m => m.color.setRGB(mix(.75, 1.6, wk), mix(.75, 1.45, wk), mix(.75, 1.2, wk))); M.signMat.emissiveIntensity = .25 + .5 * lk;
  /* 平交道：列車在附近開著，紅燈一左一右閃 */
  const near = Math.abs(mod(pu(128) - st.S + L / 2, L) - L / 2) < 260 && st.v > .5 || Math.abs(mod(pu(128) - (st.S - (JY.train ? JY.train.length : 230)) + L / 2, L) - L / 2) < 40; const bl = near ? (Math.sin(t * 7) > 0 ? 1 : 0) : 0;
  M.xingGlow.material.color.setRGB(2 * (near ? 1 : 0), .2 * (near ? 1 : 0), .1 * (near ? 1 : 0)); M.xingGlow.material.opacity = near ? .3 + .7 * bl : 0;
  /* 號誌：臂板放下＝可以出車（綠），平舉＝停（紅） */
  armK += (armTo - armK) * Math.min(1, sdt * 2.5); M.arms.forEach(a => { a.rotation.x = -armK * .7; }); const g = armK > .5; M.sigLamp.color.setRGB(g ? .3 : 2.2, g ? 2.2 : .3, g ? 1 : .2); M.sigGlow.material.color.setRGB(g ? .2 : 1.6, g ? 1.6 : .2, g ? .6 : .1);
  /* 轉車盤 */
  M.bridgeAng += (M.bridgeTo - M.bridgeAng) * Math.min(1, sdt * .35); M.bridge.rotation.y = M.bridgeAng;
  /* 水位、水鶴、泵 */
  water += (waterTo - water) * Math.min(1, sdt * .4); M.float.position.y = FLR + 1.4 + water * 4.2; M.pumpWheel.rotation.x += sdt * (Math.abs(waterTo - water) > .01 ? 6 : 0);
  M.craneArm.rotation.y += (craneTo - M.craneArm.rotation.y) * Math.min(1, sdt * 1.2);
  /* 茶壺的熱氣 */
  M.steamGlow.material.opacity = .35 + .25 * Math.sin(t * 2); M.steamGlow.position.y = .2 * Math.sin(t * 1.3);
  /* 衣服在風裡晃 */
  if (clothes.m.visible) { const _m = new T.Matrix4(), q = new T.Quaternion(), p = new T.Vector3(), sc = new T.Vector3(), e = new T.Euler(); clothes.L.forEach((o, i) => { e.set(Math.sin(t * 1.7 + i) * .25, o.ry, 0); q.setFromEuler(e); _m.compose(p.set(o.x, o.y, o.z), q, sc.set(o.sx, o.sy, 1)); clothes.m.setMatrixAt(i, _m); }); clothes.m.instanceMatrix.needsUpdate = true; }
  /* 站鐘 */
  { const d = new Date(Date.now() + 8 * 3600e3), h = d.getUTCHours() % 12 + d.getUTCMinutes() / 60, m = d.getUTCMinutes() + d.getUTCSeconds() / 60; M.hands.forEach(([hm, mm, s]) => { hm.rotation.z = -s * h / 12 * 6.283; mm.rotation.z = -s * m / 60 * 6.283; }); }
  /* 走進屋裡就掀屋頂 */
  const W = JY.walk, on = W && W.active && W.sn === SN, inside = (B_) => on && W.x > B_.x0 && W.x < B_.x1 && W.y > B_.y0 - .3 && W.y < B_.y1 + .3;
  M.offRoof.visible = !inside(OFF); M.dormRoof.visible = !inside(DORM); M.sigRoof.visible = !inside(SIG);
  if (Math.abs(r) < 330 && lk > .05) { world.lamp.color.setRGB(1, .72, .42); world.lamp.intensity = 160 * lk * sstep(330, 200, Math.abs(r)); world.lamp.position.set(clamp(grp.position.x + pu(60), -120, 60), 9, pz(50)); }
}
/* 舊的簡易晨庫（燈籠渡口那支檔裡的車棚、水塔、號誌）換成這一套：只拿掉 u = −170…200 之內、不是這裡蓋的單一網格 */
function removeOld() { const out = []; grp.children.forEach(o => { if (o.userData.depot || o.isInstancedMesh || o.isGroup || !(o.isMesh || o.isPoints) || !o.geometry) return; o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; if (!b) return;
  const x0 = b.min.x + o.position.x, x1 = b.max.x + o.position.x; if (x0 >= -175 && x1 <= 200 && (x1 - x0) < 400) out.push(o); }); out.forEach(o => grp.remove(o)); M.removed = out.length; }

/* ================= 下車走走：每一格自己算 ================= */
const inB = (x, y, x0, x1, y0, y1) => x > x0 && x < x1 && y > y0 && y < y1;
function room(x, y, B_, side, extra) { if (!inB(x, y, B_.x0 - .1, B_.x1 + .1, B_.y0 - .1, B_.y1 + .1)) return undefined;
  const d = B_.door, dIn = side === 'n' ? (y > B_.y1 - .55 && x > d[0] && x < d[1]) : side === 's' ? (y < B_.y0 + .55 && x > d[0] && x < d[1]) : (x < B_.x0 + .55 && y > d[0] && y < d[1]);
  if (dIn) return FLR; if (x < B_.x0 + .5 || x > B_.x1 - .5 || y < B_.y0 + .5 || y > B_.y1 - .5) return null; return extra ? extra(x, y) : FLR; }
function cell(x, y) {
  /* 屋子 */
  let v = room(x, y, OFF, 'n', (x, y) => (y < 12.6 && x < 128.4) || inB(x, y, 115.6, 125.4, 5, 7.8) || inB(x, y, 136.2, 139.8, 16.2, 18.6) ? null : FLR); if (v !== undefined) return v;
  v = room(x, y, DORM, 's', (x, y) => (Math.hypot(x - 172, y - 92) < 1.9) || inB(x, y, 187.6, 192.6, 85.6, 87.9) || inB(x, y, 158.4, 160, 85.6, 94.4) || inB(x, y, 184.3, 187.9, 94.7, 96.9) || (Math.abs(y - 98.95) < .55 && !(x > 165 && x < 167)) || y > 106.2 ? null : FLR); if (v !== undefined) return v;
  if (inB(x, y, 27.6, 32.4, 80, 84)) return GND;                                                            // 水塔門口
  v = room(x, y, WT, 's', (x, y) => inB(x, y, 26.6, 34.6, 97.6, 102.4) ? null : FLR); if (v !== undefined) return v;
  if (inB(x, y, SIG.x0 - .1, SIG.x1 + .1, SIG.y0 - .1, SIG.y1 + .1)) {
    if (x < SIG.x0 + .55 && y > SIG.door[0] && y < SIG.door[1]) return FLR; if (x < SIG.x0 + .5 || x > SIG.x1 - .5 || y < SIG.y0 + .5 || y > SIG.y1 - .5) return null;
    if (x < 166.5) return FLR;                                                                                 // 門廳
    if (y < 53.6 && x < 181) return mix(FLR, UP, clamp((x - 166.5) / 14.5, 0, 1));                            // 樓梯
    if (inB(x, y, 167.6, 182.4, 66.2, 68.4)) return null;                                                      // 槓桿架
    return UP; }
  /* 車棚：北牆側門進去，裡面是維修走道（軌道那一側不能走） */
  if (inB(x, y, SH.x0, SH.x1 + .6, SH.y0 - .6, SH.y1 + .6)) {
    if (x > 55.5 && x < 58.5 && y > 68) return GND; if (x < 12 || x > 89.4 || y < 47 || y > 68.3) return null;
    if (y > 66.4 && BENCH.some(b => x > b - .4 && x < b + 4.6) || inB(x, y, 43.8, 53.6, 63.3, 64.9) || inB(x, y, 77.8, 81.8, 53.8, 56.2)) return null;
    for (const p of [[24, 52], [36, 52], [70, 52]]) if (inB(x, y, p[0] - 1.3, p[0] + 1.3, p[1] - 1.3, p[1] + 1.3)) return null; return GND; }
  /* 月台與平交道 */
  if (inB(x, y, 103, 153, 45, 59)) { if (inB(x, y, 113.8, 117.2, 56.9, 57.8) || inB(x, y, 130.8, 134.2, 56.9, 57.8) || inB(x, y, 143.8, 147.2, 56.9, 57.8) || inB(x, y, 120, 124.4, 58.1, 59)) return null; return PLT; }
  if (inB(x, y, 126, 130, 59, 63)) return mix(PLT, GND, (y - 59) / 4);
  if (inB(x, y, 124.6, 131.4, 35.6, 45)) return PLT;
  if (inB(x, y, 124.6, 131.4, 28, 35.6)) return mix(GND, PLT, (y - 28) / 7.6);
  if (y > 33 && y < 50) return null;                                                                          // 鐵軌兩側的碎石與軌道
  /* 轉車盤與棧台、煤台、水鶴 */
  if (inB(x, y, 100, 111, 81, 102)) return DECK;
  if (inB(x, y, 97, 100.2, 87.4, 90.6)) return mix(GND, DECK, (x - 97) / 3.2);
  if (Math.hypot(x - PIT.x, y - PIT.y) < PIT.r + .8) return null;
  if (inB(x, y, 46, 80, 78, 87)) return (Math.abs(y - 85) < 1 && !(x > 60 && x < 62)) ? null : CDECK;
  if (inB(x, y, 56, 60, 76.9, 78)) return mix(GND, CDECK, (y - 76.9) / 1.1);
  if (inB(x, y, 45.4, 80.6, 86.4, 106)) return null;
  /* 菜園、雨水池 */
  if (inB(x, y, 158.5, 175.5, 8, 20.6) && ((y - 8) % 2.1) < 1.35) return null;
  if (inB(x, y, 34, 45, 15, 22)) return PIER;
  if (((x - POND.x) / (POND.rx + .8)) ** 2 + ((y - POND.y) / (POND.ry + .8)) ** 2 < 1) return null;
  for (const t of TREES) if (Math.hypot(x - t[0], y - t[1]) < .6 * t[2]) return null;
  /* 其餘：照平面圖的走道區與路線 */
  if (x < .5 || x > 199.5 || y < .5 || y > 119.5) return null;
  for (const z of WALKZ) if (inB(x, y, z.x, z.x + z.w, z.y, z.y + z.h)) return GND;
  for (const s of segs) if (segD(x, y, s) < 1.6) return GND;
  return null;
}

/* ================= 互動點 ================= */
const say = (W, s) => W.say(s);
const SPOTS = [
  { x: 121, y: 53, r: 3.2, lv: PLT, label: '回到車上', act: W => W.leave() },
  { x: 122.2, y: 57.2, r: 2, lv: PLT, label: '看今晚班次', act: W => { const B_ = JY.BIOMES || [], sp = JY.stop; say(W, '今晚的夜航：晨庫出車，' + B_.map(b => b.name + ' ' + b.clock).join('、') + '，天亮前回晨庫。每站停一分鐘；車票到哪一站，那一站停十分鐘讓你下車。' + (sp && sp.info ? '　' + sp.info() : '')); } },
  { x: 104.2, y: 47.2, r: 2.2, lv: PLT, label: '轉水鶴', act: W => { craneTo = craneTo > 1 ? 0 : Math.PI / 2; if (JY.sfx) JY.sfx.scratch(.04, .8); say(W, craneTo < 1 ? '水鶴的手臂轉到軌道上方，蒸汽機就停在這裡加水。' : '水鶴轉回去了，貼著軌道邊站好。'); } },
  { x: 121, y: 15.4, r: 2.2, lv: FLR, label: '售票口買票', act: W => { if (JY.ticket) JY.ticket.open(); say(W, '售票口的站務員抬頭：「去哪一站？」票是硬紙板的，打上日期與車次。'); } },
  { x: 138, y: 15.4, r: 2, lv: FLR, label: '翻站章簿', act: W => { const s = lsj('yehang.stamps', {}), N = { ferry: '燈籠渡口', midnight: '十二點便利站', mine: '回聲礦坑', blank: '空白站', depot: '晨庫' }, got = Object.keys(N).filter(k => s[k]);
    say(W, '站章簿上蓋了 ' + got.length + '／5 個章' + (got.length ? '：' + got.map(k => N[k]).join('、') : '') + '。' + (got.length < 5 ? '還沒蓋的：' + Object.keys(N).filter(k => !s[k]).map(k => N[k]).join('、') + '。' : '整本蓋滿了。')); } },
  { x: 104.6, y: 92, r: 2.6, lv: DECK, label: '推轉車盤', act: W => { M.bridgeTo += Math.PI; markDone('turn'); if (JY.sfx) { JY.sfx.scratch(.05, 3); JY.sfx.note(146.83, .04, 2); } say(W, '你和司機一起推著橋的長柄，轉車盤嘎吱嘎吱地轉了半圈，小調車機「晨星」換了個方向。' + prepMsg()); } },
  { x: 30, y: 93.2, r: 2.4, lv: FLR, label: '打水上塔', act: W => { waterTo = Math.min(1, Math.max(water, waterTo) + .35); markDone('water'); if (JY.sfx) JY.sfx.scratch(.03, 2.2); say(W, '泵開始轉，水管轟轟作響，外面的浮標一格一格往上爬。' + (waterTo >= 1 ? '水櫃滿了。' : '') + prepMsg()); } },
  { x: 63, y: 82.6, r: 2.6, lv: CDECK, label: '鏟煤', act: W => { const t = M.tubs.find(h => h.scale.y < .85); if (t) t.scale.y = .9; markDone('coal'); if (JY.sfx) JY.sfx.scratch(.06, .5); say(W, '一鏟一鏟把煤倒進煤車，黑亮的煤塊在燈下閃。' + prepMsg()); } },
  { x: 175, y: 64.2, r: 2.6, lv: UP, label: '扳號誌', act: W => { const l = left(); if (JY.sfx) JY.sfx.scratch(.05, .6);
    if (l.length) { armTo = armTo > .5 ? 0 : 1; say(W, '你扳了一下槓桿，號誌機的臂板' + (armTo > .5 ? '放下，亮綠燈。' : '平舉，亮紅燈。') + '號誌員說：出車前還要' + l.map(k => PREP_N[k]).join('、') + '，做完再來確認一次。'); }
    else { armTo = 1; markDone('signal'); say(W, '出車準備都做完了：加水、加煤、轉車盤。你扳下槓桿，號誌轉綠，號誌員在日誌上寫下今天的日期。' + (stamp('depot') ? '這是晨庫的站章：一起準備出車的那一天。' : '')); } } },
  { x: 170.6, y: 95, r: 2.2, lv: FLR, label: '喝杯熱茶', act: W => { W.sit({ x: 170.6, y: 95, h: .3, cx: -1.2, cz: 2.4, ch: 1.4, tx: 172, ty: 92, th: .2, fov: 52 }); say(W, ['熱的烏龍茶。值夜班的人說，天亮前的這杯最好喝。', '茶水間的窗外是轉車盤，水壺在爐子上咕嘟咕嘟。', '桌上有人留了半盒鳳梨酥。'][Math.random() * 3 | 0]); } },
  { x: 186, y: 93.6, r: 2.2, lv: FLR, label: '翻值班日誌', act: W => { const laps = +(localStorage.getItem('yehang.laps') || 0), s = Object.keys(lsj('yehang.stamps', {})).length, tk = lsj('yehang.tickets', []).filter(t => t.state === 'used').length, crew = Object.keys(lsj('yehang.crew', {})).length, ec = Object.keys(lsj('yehang.echoes', {})).length, bp = JY.blank && JY.blank.painted ? Math.round(JY.blank.painted() * 100) : 0;
    say(W, '值班日誌最後一頁是你的：跟著夜航繞了 ' + laps + ' 圈，剪過 ' + tk + ' 張車票，蓋了 ' + s + '／5 個站章；在燈籠渡口見過 ' + crew + ' 位同事，在礦坑聽過 ' + ec + ' 位的聲音，空白站上了 ' + bp + '% 的色。今天的出車準備：' + (left().length ? '還差' + left().map(k => PREP_N[k]).join('、') : '都做完了') + '。'); } },
  { x: 167, y: 21.2, r: 2.6, label: '澆菜', act: W => { const d = twDay(); if (GARDEN.last === d) { say(W, '今天已經澆過了。菜長到第 ' + Math.min(7, GARDEN.n) + ' 天的樣子，明天（台灣時間）再來。'); return; }
    GARDEN.n++; GARDEN.last = d; try { localStorage.setItem('yehang.garden', JSON.stringify(GARDEN)); } catch (e) {} growCrops(clock.season); if (JY.sfx) JY.sfx.note(523.25, .03, .8);
    say(W, '你提起澆水壺，一畦一畦澆過去。' + (GARDEN.n >= 7 ? '菜長好了，夠宿舍的人吃一頓。' : '這是第 ' + GARDEN.n + ' 天，菜又長大了一點；每天來澆一次，七天就長好。')); } },
  { x: 186, y: 19, r: 2.6, label: '看晾衣場', act: W => say(W, [ '天還沒亮，繩子上空空的。', '早上剛洗好的衣服一件一件掛上去。', '中午的太陽曬得衣服冒熱氣。', '下午開始收衣服，準備晚上出車。', '晚上衣服都收進宿舍了。', '深夜晾衣場只剩繩子在風裡晃。'][clock.period]) },
  { x: 40, y: 18.4, r: 2.2, lv: PIER, label: '在棧橋坐下', act: W => { W.sit({ x: 40, y: 18.4, h: .3, cx: 2.4, cz: -2, ch: 1.3, tx: 24, ty: 12, th: -.6, fov: 54 }); say(W, clock.period === 0 ? '雨水池還映著沒退的夜色，車棚的玻璃透出接車的暖光。' : '雨水池的水很靜，映著水塔和車棚的玻璃拱頂。'); } },
  { x: 57, y: 64.6, r: 2.6, label: '看車棚', act: W => say(W, '玻璃拱頂底下，鐵骨一道一道排過去。夜航就停在這裡過白天；天黑時軌道從星光浮出來，列車從東邊的庫門開出去。') }
];
const prepMsg = () => { const l = left(); return l.length ? '　還差：' + l.map(k => PREP_N[k]).join('、') + '。' : '　加水、加煤、轉車盤都好了，去號誌樓二樓扳號誌。'; };

JY.stations = JY.stations || [];
Object.assign(SN, { id: 'depot', name: '晨庫', plan: PL, U0: U0, TY, stop: pu(150),
  hello: '晨庫是夜航列車的家。往北是車棚側門、水塔、煤台、轉車盤和號誌樓；走平交道到南邊是站務小屋（售票口）、菜園和雨水池。出車準備做完，號誌就會轉綠。',
  levels: [GND, PLT, FLR, DECK, CDECK, PIER, UP],
  solid: [[OFF.x0 - .8, OFF.x1 + .8, OFF.y0 - 1, OFF.y1 + 1, OFF.top - .2, OFF.top + 8], [DORM.x0 - .8, DORM.x1 + .8, DORM.y0 - 1, DORM.y1 + 1, DORM.top - .2, DORM.top + 8], [SIG.x0 - 1, SIG.x1 + 1, SIG.y0 - 1, SIG.y1 + 1, SIG.top - .2, SIG.top + 9],
    [WT.x0, WT.x1, WT.y0, WT.y1, WT.top - .3, WT.top + 12], [SH.x0, SH.x1, SH.y0 - .4, SH.y0 + .4, GND, GND + 4], [SH.x0, SH.x1, SH.y1 - .4, SH.y1 + .4, GND, GND + 4], [SH.x1 - .3, SH.x1 + .3, SH.y0, SH.y1, GND, SH.top],
    [OFF.x0, OFF.x1, OFF.y0, OFF.y0 + .45, -1, OFF.top], [OFF.x0, OFF.x1, OFF.y1 - .45, OFF.y1, -1, OFF.top], [OFF.x0, OFF.x0 + .45, OFF.y0, OFF.y1, -1, OFF.top], [OFF.x1 - .45, OFF.x1, OFF.y0, OFF.y1, -1, OFF.top],
    [DORM.x0, DORM.x1, DORM.y0, DORM.y0 + .45, -1, DORM.top], [DORM.x0, DORM.x1, DORM.y1 - .45, DORM.y1, -1, DORM.top], [DORM.x0, DORM.x0 + .45, DORM.y0, DORM.y1, -1, DORM.top], [DORM.x1 - .45, DORM.x1, DORM.y0, DORM.y1, -1, DORM.top],
    [SIG.x0, SIG.x1, SIG.y0, SIG.y0 + .45, -1, SIG.top], [SIG.x0, SIG.x1, SIG.y1 - .45, SIG.y1, -1, SIG.top], [SIG.x0, SIG.x0 + .45, SIG.y0, SIG.y1, -1, SIG.top], [SIG.x1 - .45, SIG.x1, SIG.y0, SIG.y1, -1, SIG.top],
    [WT.x0, WT.x1, WT.y0, WT.y0 + .5, -1, WT.top], [WT.x0, WT.x1, WT.y1 - .5, WT.y1, -1, WT.top], [WT.x0, WT.x0 + .5, WT.y0, WT.y1, -1, WT.top], [WT.x1 - .5, WT.x1, WT.y0, WT.y1, -1, WT.top]],
  floor: (x, y) => Math.hypot(x - PIT.x, y - PIT.y) < PIT.r ? -2.6 : inPond(x, y) ? -1.3 : GND,
  cell, height: () => GND, spots: SPOTS });
JY.stations[4] = SN;

/* 地形在燈籠渡口那支檔裡蓋；每格的更新要排在它後面（燈光圖由這裡接手） */
addEventListener('DOMContentLoaded', () => { world.tick.push(tick);
  /* 一開場列車就從晨庫出車：這一圈的晨庫月台先不停，繞一圈回來才停 */
  if (JY.stop) JY.stop.served[4] = mod(SN.stop - st.S, L) < 460; });
})();
