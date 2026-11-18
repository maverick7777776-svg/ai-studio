/* 夜航・外景旅程（第二站：十二點便利站）
 * 照 GPT 畫的平面圖蓋（reference/journey/plans/midnight.json，資料在 plans.js）：圖上 1 格就是 1 公尺。
 * 圖的 x 是沿著鐵軌的方向，圖的 y 往北。列車由西往東開，月台、販賣機長龍、便利商店都在左手邊（北）。
 * 主角是月台上那一排四十八台會打招呼的販賣機：列車開過、或是你走近，螢幕上的臉就醒過來，跑馬燈說「晚安」「你好」。
 * 這一站沒有白天，永遠是下雨的半夜十二點；地面是整片濕柏油，燈全照在地上。
 * 下車可以走：月台 → 繞過販賣機兩端 → 雨夜主步道 → 時鐘立牌 → 不打烊便利商店（進得去：貨架、冷藏櫃、櫃台、座位、公告欄）
 *   → 商店東側樓梯上屋頂露臺 → 觀雨棧橋 → 回收桶與長椅 → 公車亭、電話亭、停車場。
 * 跟著台灣時間變（照圖上的標註）：深夜販賣機全亮；晚上步道燈最亮；下午店裡的座位燈是暖的；中午公車亭的遮雨棚放下來；
 *   早晨葉子上有露珠；夏天擺冰飲攤與摺疊桌；樹跟著四季換色；冬天屋簷積雪、窪地結薄冰。
 */
(function () {
'use strict';
const JY = window.JY; if (!JY || JY.failed || !JY.PLANS || !JY.craft) return;
const T = JY.T, G = JY.G, TIER = JY.TIER, SEG = JY.SEG, L = JY.L, Zt = JY.Zt, mix = JY.mix, clamp = JY.clamp, sstep = JY.sstep, mod = JY.mod, U = JY.SKYU, st = JY.state, world = JY.world, kit = world.kit, clock = JY.clock;
const CR = JY.craft, I = 1, BASE = I * SEG, grp = world.biomes[I], R = JY.rng(2400), C = kit.C, TL = kit.TL, QN = TIER === 2 ? 1 : TIER === 1 ? .6 : .3;
const PL = JY.PLANS.midnight, U0 = 700, TY = PL.track.y, Z0 = Zt(BASE + U0 + 100);
const pu = x => U0 + x, pz = y => Z0 + TY - y;
const WY = world.WATER[I], GND = -.56, FL = -.48, TOP = 4.0, JET = -.38;
const hdr = (r, g, b) => new T.Color().setRGB(r, g, b), ang = u => -Math.atan(JY.dZt(BASE + u));
const M = world.midnight = { U0, TY, Z0 };

grp.add(kit.buildTerrain(I)); kit.buildTrack(I);
const water = JY.makeWater(2400, 2400, { deep: JY.PAL[I].deep, ripple: JY.PAL[I].ripple, puddle: true }); water.position.set(800, WY, 0); grp.add(water); grp.userData.water = water;

/* ================= 零件清單 ================= */
const NRM = { s: [0, 1], n: [0, -1], e: [1, 0], w: [-1, 0] };
const P3 = [], RF = [], EM = [], EW = [], GLS = [], B = [], HALO_C = [], HALO_W = [], POLES = [], BUSH = [], WIRE = [], IN = [];
const DK = C(0x23282e), STEEL = 0x2a2f36, CONC = 0xb9b4a8, PANEL = 0xe6e4dc, TILE = 0x4a5258, WOOD = [0x6f5138, 0x7a5a3e, 0x644832];
const MINT = [200, 255, 235], COOL = [225, 238, 255], WARMC = [255, 176, 96];
const LM = CR.lightmap(-20, 20, 220, 130, TIER === 2 ? 5 : 3);
/* 圖上的一個方塊：左下角 (x0, y0)、寬 w（沿 x）、深 h（沿 y），從高度 yb 到 yt */
const box = (list, x0, y0, w, h, yb, yt, hex) => list.push(G.box(w, yt - yb, h, hex, pu(x0 + w / 2), (yb + yt) / 2, pz(y0 + h / 2)));
const pbox = (x0, y0, w, h, yb, yt, hex) => box(P3, x0, y0, w, h, yb, yt, hex);
const post = (x, y, yb, yt, r, hex) => P3.push(G.cyl(r, r, yt - yb, 8, hex == null ? STEEL : hex, pu(x), (yb + yt) / 2, pz(y)));
/* 日光燈管：一條發亮的細管，順便在燈光圖上畫一條光 */
const tube = (x0, y0, x1, y1, h, r, k, col) => { const along = Math.abs(x1 - x0) >= Math.abs(y1 - y0); box(EM, Math.min(x0, x1) - (along ? 0 : .05), Math.min(y0, y1) - (along ? .05 : 0), along ? Math.abs(x1 - x0) : .1, along ? .1 : Math.abs(y1 - y0), h - .05, h + .05, 0xffffff); LM.bar(x0, y0, x1, y1, r || 6, k || .7, col || MINT); };
/* 暖色的路燈：一根桿子、一顆燈 */
const lamp = (x, y, face) => { const dz = face === 'n' ? -.7 : .7; POLES.push({ x: pu(x), y: GND, z: pz(y), ry: face === 'n' ? Math.PI : 0 }); HALO_W.push(pu(x), GND + 4.12, pz(y) + dz); EW.push(G.sph(.17, 0xffffff, pu(x), GND + 4.14, pz(y) + dz)); LM.add(x, y - dz, 10, .5, WARMC); };
function rail(x0, y0, b0, x1, y1, b1, hgt, step) { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / (step || 2)));
  for (let k = 0; k <= n; k++) { const f = k / n, b = mix(b0, b1, f); kit.beam(B, pu(mix(x0, x1, f)), b, pz(mix(y0, y1, f)), pu(mix(x0, x1, f)), b + hgt, pz(mix(y0, y1, f)), .07, .07, DK); }
  kit.beam(B, pu(x0), b0 + hgt, pz(y0), pu(x1), b1 + hgt, pz(y1), .08, .1, DK); kit.beam(B, pu(x0), b0 + hgt * .5, pz(y0), pu(x1), b1 + hgt * .5, pz(y1), .05, .05, DK); }
function deck(x0, y0, w, h, top, pile) { const along = w >= h, n = Math.max(1, Math.round((along ? h : w) / .62));
  for (let k = 0; k < n; k++) { const c = WOOD[(k * 7 + (x0 | 0)) % 3]; if (along) pbox(x0, y0 + k * h / n + .02, w, h / n - .04, top - .14, top, c); else pbox(x0 + k * w / n + .02, y0, w / n - .04, h, top - .14, top, c); }
  if (pile) for (let x = x0 + .4; x <= x0 + w - .3; x += pile) for (const y of [y0 + .35, y0 + h - .35]) P3.push(G.cyl(.14, .16, top - WY + 1.2, 6, 0x4a3424, pu(x), (top + WY - 1.2) / 2, pz(y))); }
/* 招牌：全部字寫在同一張圖上，最後一次合併 */
const SIGNS = [];
const sign = (text, x, y, top, w, face, opt) => SIGNS.push({ text, x, y, top, w, face, o: opt || {} });
function buildSigns() {
  const cols = 2, rows = Math.ceil(SIGNS.length / cols), CW = 512, CH = 128;
  const tex = G.ctex(CW * cols, CH * rows, g => SIGNS.forEach((s, i) => { const x0 = (i % cols) * CW, y0 = (i / cols | 0) * CH, o = s.o;
    g.fillStyle = o.bg || '#10161c'; g.fillRect(x0, y0, CW, CH); g.strokeStyle = o.rim || '#bfe8dc'; g.lineWidth = 6; g.strokeRect(x0 + 8, y0 + 8, CW - 16, CH - 16);
    const n = [...s.text].length, fs = Math.min(78, (CW - 70) / n); g.fillStyle = o.ink || '#eafff6'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '700 ' + fs + 'px "Noto Sans TC","Noto Sans CJK TC","PingFang TC","Microsoft JhengHei",sans-serif'; if ('letterSpacing' in g) g.letterSpacing = (n <= 3 ? fs * .3 : fs * .08) + 'px'; g.fillText(s.text, x0 + CW / 2, y0 + CH / 2 + 3); }));
  const P = [];
  SIGNS.forEach((s, i) => { const h = s.w / 4, gm = new T.PlaneGeometry(s.w, h), uv = gm.attributes.uv, cx = (i % cols) / cols, cy = 1 - ((i / cols | 0) + 1) / rows;
    for (let k = 0; k < uv.count; k++) uv.setXY(k, cx + uv.getX(k) / cols, cy + uv.getY(k) / rows);
    const ry = { s: 0, n: Math.PI, e: Math.PI / 2, w: -Math.PI / 2 }[s.face], nv = NRM[s.face];
    G.tf(gm, pu(s.x) + nv[0] * .07, s.top, pz(s.y) + nv[1] * .07, 0, ry, 0); P.push(gm);
    const bw = nv[0] ? .1 : s.w + .2, bd = nv[0] ? s.w + .2 : .1; P3.push(G.box(bw, h + .2, bd, 0x1a1f24, pu(s.x), s.top, pz(s.y))); });
  const mat = new T.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: .9, roughness: .5, metalness: 0, envMapIntensity: .4 });
  const m = new T.Mesh(G.merge(P), mat); m.frustumCulled = false; grp.add(m); return mat;
}

/* ================= 地面：照平面圖畫在一張大貼圖上（y 38–120）。沒畫的地方透出底下那片濕柏油 ================= */
const GY0 = 38, GY1 = 120, PPM = TIER === 2 ? 12 : TIER === 1 ? 8 : 5;
const gcv = document.createElement('canvas'); gcv.width = 200 * PPM; gcv.height = (GY1 - GY0) * PPM;
const gtex = new T.CanvasTexture(gcv); gtex.colorSpace = T.SRGBColorSpace; gtex.anisotropy = Math.min(8, JY.renderer.capabilities.getMaxAnisotropy());
/* 走得到的鋪面（圖上的 walk 區塊，加上圖上兩區之間沒畫到的那幾小段接道） */
const LINKS = [['stairs_link', 129, 69, 9, 5], ['west_store_link', 70, 69, 6, 13.5], ['sidewalk_link', 63, 79.5, 13, 2.5], ['bus_shelter_floor', 12, 69.5, 20, 10.5], ['phone_link', 39, 69.5, 4, 3.6],
  ['puddle_south_path', 160, 81.5, 39, 3], ['puddle_east_path', 196.2, 82, 2.8, 32], ['puddle_north_path', 157, 111.6, 42, 2.8], ['puddle_west_path', 156.6, 95.5, 3.2, 17], ['cart_floor', 47, 70, 23, 9.5]];
const SLAB = ['main_promenade', 'store_approach', 'west_platform_exit', 'east_platform_exit', 'parking_sidewalk', 'rain_garden_approach', 'recycling_bench_corner'];
const ZN = {}; PL.zones.forEach(z => { ZN[z.id] = z; }); LINKS.forEach(l => { ZN[l[0]] = { id: l[0], kind: 'walk', x: l[1], y: l[2], w: l[3], h: l[4] }; });
/* 積水窪地的水岸：一個不規則的圈（圖上是手畫的曲線） */
const BLOB = []; for (let k = 0; k < 40; k++) { const a = k / 40 * 6.2832, r = 1 + .12 * Math.sin(3 * a + 1) + .07 * Math.sin(5 * a); BLOB.push([179 + 16 * r * Math.cos(a), 98.5 + 12.2 * r * Math.sin(a)]); }
function paintGround(se) {
  const g = gcv.getContext('2d'), W = gcv.width, Hh = gcv.height, X = x => x * PPM, Y = y => (GY1 - y) * PPM, R2 = JY.rng(91), snow = se === 3;
  g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, Hh);
  /* 草地：主步道以北全是草，四季換色 */
  const GR = ['#3f5a3a', '#2f5234', '#5a5236', '#c9d2d6'][se], GR2 = ['#4c6a44', '#3a6140', '#6a5c3a', '#dfe6ea'][se], GR3 = ['#d9a9b8', '#4f7a4c', '#a8702e', '#ffffff'][se];
  g.fillStyle = GR; g.fillRect(0, Y(GY1), W, (GY1 - 62) * PPM);
  for (let i = 0; i < 22000 * (PPM / 8) * (PPM / 8); i++) { const r = R2(); g.fillStyle = r < .6 ? GR2 : r < .93 ? 'rgba(255,255,255,.05)' : GR3; const s = (.6 + R2() * 1.6) * PPM / 8; g.fillRect(R2() * W, Y(GY1) + R2() * (GY1 - 62) * PPM, s, s * (1 + R2())); }
  /* 停車場與窪地：挖掉，露出底下的濕柏油與積水 */
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; const pk = ZN.parking; g.fillRect(X(pk.x), Y(pk.y + pk.h), pk.w * PPM, pk.h * PPM);
  g.beginPath(); BLOB.forEach((p, k) => k ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); g.closePath(); g.fill();
  g.globalCompositeOperation = 'source-over';
  /* 窪地的石頭邊 */
  g.strokeStyle = snow ? '#c6cdd2' : '#6f6c66'; g.lineWidth = .9 * PPM; g.lineJoin = 'round'; g.beginPath(); BLOB.forEach((p, k) => k ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); g.closePath(); g.stroke();
  for (let k = 0; k < 150; k++) { const p = BLOB[k % 40], q = BLOB[(k + 1) % 40], f = R2(); g.fillStyle = R2() < .5 ? (snow ? '#e4e9ec' : '#8a877f') : (snow ? '#b3bbc0' : '#57554f'); g.beginPath(); g.arc(X(mix(p[0], q[0], f) + (R2() - .5) * .5), Y(mix(p[1], q[1], f) + (R2() - .5) * .5), (.18 + R2() * .22) * PPM, 0, 6.3); g.fill(); }
  /* 停車格的白線 */
  g.strokeStyle = snow ? '#ffffff' : '#d8d6cf'; g.lineWidth = Math.max(1.5, .14 * PPM); g.beginPath();
  for (let x = pk.x + 2.2; x <= pk.x + pk.w - 2; x += 2.75) { g.moveTo(X(x), Y(pk.y + pk.h - .6)); g.lineTo(X(x), Y(pk.y + pk.h - 6)); g.moveTo(X(x), Y(pk.y + .8)); g.lineTo(X(x), Y(pk.y + 6.2)); }
  g.moveTo(X(pk.x + 2.2), Y(pk.y + pk.h - .6)); g.lineTo(X(pk.x + pk.w - 2.25), Y(pk.y + pk.h - .6)); g.stroke();
  g.setLineDash([1.2 * PPM, 1.2 * PPM]); g.beginPath(); g.moveTo(X(pk.x + 2), Y(pk.y + pk.h / 2 + .2)); g.lineTo(X(pk.x + pk.w - 2), Y(pk.y + pk.h / 2 + .2)); g.stroke(); g.setLineDash([]);
  /* 月台：一格一格的磨石子地磚，南緣一條黃色的導盲磚 */
  const pl = ZN.platform, py0 = 38.2, tile = (c0, c1) => { for (let x = pl.x; x < pl.x + pl.w; x += 1.2) for (let y = py0; y < pl.y + pl.h; y += 1.2) { const q = R2(); g.fillStyle = q < .5 ? c0 : c1; g.fillRect(X(x) + 1, Y(y + 1.2) + 1, 1.2 * PPM - 1, 1.2 * PPM - 1); } };
  g.fillStyle = snow ? '#b9c0c4' : '#7d7a72'; g.fillRect(X(pl.x), Y(pl.y + pl.h), pl.w * PPM, (pl.y + pl.h - py0) * PPM); tile(snow ? '#e3e7e8' : '#bdb7a8', snow ? '#d6dbdd' : '#b3ad9e');
  g.fillStyle = '#d6ad3c'; g.fillRect(X(pl.x), Y(40.1), pl.w * PPM, .6 * PPM); g.fillStyle = 'rgba(90,60,10,.35)'; for (let x = pl.x; x < pl.x + pl.w; x += .3) g.fillRect(X(x), Y(40.1), .1 * PPM, .6 * PPM);
  g.fillStyle = '#efece2'; g.fillRect(X(pl.x), Y(39.3), pl.w * PPM, .14 * PPM);
  /* 步道：石板，一排一排錯開，每塊深淺不同 */
  const base = snow ? '#dfe3e4' : '#a39c8e', line = snow ? '#b0b7bb' : '#69645a', edge = snow ? '#a5adb1' : '#6c675d';
  SLAB.concat(LINKS.map(l => l[0])).forEach(id => { const z = ZN[id]; if (!z) return; const x0 = X(z.x), w = z.w * PPM, top = Y(z.y + z.h), hh = z.h * PPM;
    g.fillStyle = edge; g.fillRect(x0 - .2 * PPM, top - .2 * PPM, w + .4 * PPM, hh + .4 * PPM); g.fillStyle = base; g.fillRect(x0, top, w, hh);
    const along = z.w >= z.h, tl = .9 * PPM, tw = .6 * PPM, RT = JY.rng(z.x * 31 + z.y * 7 | 0); g.save(); g.beginPath(); g.rect(x0, top, w, hh); g.clip();
    if (along) { for (let y = top, r = 0; y < top + hh; y += tw, r++) for (let x = x0 + (r % 2) * tl / 2 - tl; x < x0 + w; x += tl) { const q = RT(); g.fillStyle = q < .5 ? 'rgba(40,40,44,' + (q * .2).toFixed(3) + ')' : 'rgba(255,252,244,' + ((q - .5) * .2).toFixed(3) + ')'; g.fillRect(x, y, tl, tw); } }
    else { for (let x = x0, r = 0; x < x0 + w; x += tw, r++) for (let y = top + (r % 2) * tl / 2 - tl; y < top + hh; y += tl) { const q = RT(); g.fillStyle = q < .5 ? 'rgba(40,40,44,' + (q * .2).toFixed(3) + ')' : 'rgba(255,252,244,' + ((q - .5) * .2).toFixed(3) + ')'; g.fillRect(x, y, tw, tl); } }
    g.strokeStyle = line; g.lineWidth = Math.max(1, PPM * .06); g.beginPath();
    if (along) { for (let y = top, r = 0; y < top + hh; y += tw, r++) { g.moveTo(x0, y); g.lineTo(x0 + w, y); for (let x = x0 + (r % 2) * tl / 2; x < x0 + w; x += tl) { g.moveTo(x, y); g.lineTo(x, y + tw); } } }
    else { for (let x = x0, r = 0; x < x0 + w; x += tw, r++) { g.moveTo(x, top); g.lineTo(x, top + hh); for (let y = top + (r % 2) * tl / 2; y < top + hh; y += tl) { g.moveTo(x, y); g.lineTo(x + tw, y); } } }
    g.stroke(); g.restore(); });
  /* 花圃：步道邊一小塊一小塊，春天開花、秋天落葉 */
  const FC = [['#f0b7c9', '#ffffff', '#e59ab4'], ['#8fa9d8', '#b59ad6', '#e8e4a8'], ['#c9702c', '#c99a31', '#a3452a'], ['#ffffff', '#e8eef2', '#c9d6dc']][se];
  BEDS.forEach(b => { g.fillStyle = snow ? '#d5dbde' : '#3a2e24'; g.fillRect(X(b[0]), Y(b[1] + b[3]), b[2] * PPM, b[3] * PPM); for (let i = 0; i < b[2] * b[3] * 14; i++) { g.fillStyle = FC[R2() * 3 | 0]; g.beginPath(); g.arc(X(b[0] + .15 + R2() * (b[2] - .3)), Y(b[1] + .15 + R2() * (b[3] - .3)), (.09 + R2() * .14) * PPM, 0, 6.3); g.fill(); } });
  gtex.needsUpdate = true;
}
const BEDS = [[104, 71.5, 4, 9], [91, 71.5, 4.5, 9], [142, 71, 6, 9], [150.2, 97, 5, 12], [34, 70.6, 3.6, 5], [45, 81, 9, 4], [2, 63, 5, 6], [193, 63.5, 5.5, 6]];
paintGround(clock.read().season);
{ const m = new T.Mesh(new T.PlaneGeometry(200, GY1 - GY0).rotateX(-Math.PI / 2), CR.surface(new T.MeshStandardMaterial({ map: gtex, alphaTest: .5, roughness: .62, metalness: 0, envMapIntensity: .9, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), 'ground'));
  m.position.set(pu(100), GND, pz((GY0 + GY1) / 2)); m.receiveShadow = true; m.frustumCulled = false; grp.add(m);
  pbox(5, 37.95, 189, .3, -1.2, GND + .01, 0x8f8a7e); }

/* ================= 販賣機長龍（x 15–183、y 50.5–56）：四十八台，臉朝南對著列車 ================= */
const MACH = [], MCOL = [0xa8d6c6, 0xe89a88, 0xefe4c6, 0xa9c8e4], SAY = ['晚安', '你好', '辛苦了', '慢慢走'];
const NM = 48, mx = k => 17 + k * 3.5, MY = 51.9;
for (let k = 0; k < NM; k++) MACH.push({ x: pu(mx(k)), y: GND, z: pz(MY), ry: 0, c: C(MCOL[k % 4]), say: k % 4, seed: R(), aw: R() });
/* 圖外：販賣機沿著鐵軌一路排出去，排到看不見 */
for (let u = 250; u < 1360; u += 22) { if (u > 676 && u < 924) continue; const k = MACH.length; MACH.push({ x: u + (R() - .5) * 3, y: WY + .02, z: Zt(BASE + u) - 8.6 - R() * 1.2, ry: ang(u), c: C(MCOL[k % 4]), say: k % 4, seed: R(), aw: R() }); }
{ const body = G.merge([G.box(1.3, .1, .86, 0x1c1f24, 0, .05, 0), G.box(1.25, 1.9, .8, 0xffffff, 0, 1.05, 0), G.box(1.02, .62, .05, 0x15181c, 0, 1.58, .4), G.box(1.02, .76, .05, 0x15181c, 0, .9, .4), G.box(.72, .17, .05, 0x101214, 0, .32, .4),
    G.box(1.02, .16, .05, 0x15181c, 0, 1.96, .4), G.box(1.3, .06, .9, 0xdedede, 0, 2.03, 0), G.box(.1, .26, .03, 0x202428, .5, 1.2, .41)]);
  const bm = kit.inst(body, CR.mWall, MACH, true); bm.receiveShadow = true; grp.add(bm);
  /* 螢幕：臉、跑馬燈、商品櫥窗畫在同一片材質上。uv.y 0–1 是臉，1–2 是櫥窗，2–3 是跑馬燈 */
  const pl = (w, h, y, k) => { const g = new T.PlaneGeometry(w, h); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) + k); return G.tf(g, 0, y, .431); };
  const sg = G.merge([pl(.92, .52, 1.58, 0), pl(.92, .66, .9, 1), pl(.92, .11, 1.96, 2)]);
  const seed = new Float32Array(MACH.length * 4), tint = new Float32Array(MACH.length * 3);
  MACH.forEach((m, i) => { seed[i * 4] = m.seed * 40; seed[i * 4 + 1] = m.say; seed[i * 4 + 2] = m.aw; seed[i * 4 + 3] = i < NM ? 1 : 0; const c = m.c; tint[i * 3] = c.r; tint[i * 3 + 1] = c.g; tint[i * 3 + 2] = c.b; });
  sg.setAttribute('iSeed', new T.InstancedBufferAttribute(seed, 4)); sg.setAttribute('iTint', new T.InstancedBufferAttribute(tint, 3));
  const sayTex = G.ctex(1024, 64, g => { g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 64); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 44px "Noto Sans TC","Noto Sans CJK TC","PingFang TC","Microsoft JhengHei",sans-serif'; SAY.forEach((s, i) => { if ('letterSpacing' in g) g.letterSpacing = '10px'; g.fillText(s, i * 256 + 128, 35); }); });
  M.scr = { uTime: U.uTime, uFogCol: U.uFogCol, uFogDen: U.uFogDen, uTL: { value: TL }, uAll: { value: 0 }, uP: { value: new T.Vector3(0, 0, 1e5) }, tSay: { value: sayTex } };
  const mat = new T.ShaderMaterial({ fog: false, uniforms: M.scr,
    vertexShader: `attribute vec4 iSeed; attribute vec3 iTint; uniform float uTime,uTL,uAll,uFogDen; uniform vec3 uP; varying vec2 vUv; varying vec3 vT; varying float vAw,vF,vPh,vSay;
void main(){ vUv=uv; vT=iTint; vPh=iSeed.x; vSay=iSeed.y;
  vec4 o=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
  float nT=1.-smoothstep(3.,30.,max(max(o.x,-uTL-o.x),0.));                 /* 列車就在旁邊 */
  float nP=1.-smoothstep(2.4,6.5,length(o.xz-uP.xz));                      /* 有人走近 */
  vAw=clamp(max(max(uAll,step(.74,iSeed.z)),max(nT,nP)),0.,1.);
  vec4 mv=viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.); float d=length(mv.xyz); vF=1.-exp(-d*d*uFogDen*uFogDen); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `precision highp float; uniform sampler2D tSay; uniform vec3 uFogCol; uniform float uTime; varying vec2 vUv; varying vec3 vT; varying float vAw,vF,vPh,vSay;
float h1(float x){ return fract(sin(x*12.9898)*43758.5453); }
void main(){ vec3 col; vec3 ink=mix(vT,vec3(1.),.4);
  if(vUv.y<1.){ vec2 q=vUv*2.-1.; q.x*=1.77;
    float bl=step(.95,fract(uTime*.21+vPh)); float open=vAw*(1.-bl);
    vec2 e=vec2(abs(q.x)-.66,q.y-.14);
    float eyeO=smoothstep(.23,.17,length(e)), eyeC=smoothstep(.06,.02,abs(e.y))*step(abs(e.x),.22);
    float eye=mix(eyeC,eyeO,open);
    float rr=length(vec2(q.x,q.y+.02)); float smile=smoothstep(.08,.03,abs(rr-.52))*step(q.y,-.3)*step(abs(q.x),.46);
    float flat_=smoothstep(.045,.015,abs(q.y+.46))*step(abs(q.x),.15);
    float g=max(eye,mix(flat_,smile,vAw));
    float ck=smoothstep(.2,.06,length(vec2(abs(q.x)-1.16,q.y+.26)))*vAw;
    float scan=.9+.1*sin(vUv.y*150.);
    col=(vec3(.012,.024,.028)+vT*.05*(.4+vAw)+ink*g*(.4+2.1*vAw)+vec3(1.,.42,.38)*ck*.7)*scan;
  } else if(vUv.y<2.){ vec2 u=vec2(vUv.x,vUv.y-1.); vec2 c=floor(u*vec2(7.,3.)), f=fract(u*vec2(7.,3.));
    float can=smoothstep(.44,.36,abs(f.x-.5))*step(.1,f.y)*step(f.y,.84);
    vec3 cc=.5+.5*cos(6.2832*(h1(c.x*7.+c.y*13.+floor(vPh))+vec3(0.,.33,.67))); cc=mix(vec3(.82,.8,.74),cc,.5);
    float band=step(.36,f.y)*step(f.y,.56);
    col=mix(vec3(.3,.4,.38),mix(cc,vec3(.95),band*.6)*(.7+.3*f.y),can); col=mix(col,vec3(.05),step(f.y,.1)); col*=.3+.75*vAw;
  } else { vec2 u=vec2(vUv.x,vUv.y-2.); float sc=fract(u.x*.25+uTime*.06+vPh);
    float t=texture2D(tSay,vec2((vSay+clamp(u.x*1.6-.3,0.,1.))/4.,u.y)).r; col=vec3(.01,.015,.015)+ink*t*2.4*vAw*(.75+.25*sin(uTime*3.+vPh)); col+=ink*.04*sc; }
  gl_FragColor=vec4(mix(col,uFogCol,vF),1.); }` });
  const im = new T.InstancedMesh(sg, mat, MACH.length); const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _p = new T.Vector3(), _s = new T.Vector3(1, 1, 1);
  MACH.forEach((m, i) => { _e.set(0, m.ry, 0); _q.setFromEuler(_e); _m.compose(_p.set(m.x, m.y, m.z), _q, _s); im.setMatrixAt(i, _m); }); im.frustumCulled = false; grp.add(im);
  MACH.forEach((m, i) => { if (i >= NM) HALO_C.push(m.x, m.y + 1.4, m.z + .7); });
  /* 長龍上面一道遮雨棚：鋼柱、平頂，前緣一整條日光燈；背後是一道矮牆和花台 */
  pbox(15, 50.3, 168, 5.7, 2.78, 2.92, 0xd9d7cf); pbox(15, 50.25, 168, .12, 2.5, 2.92, STEEL); pbox(15, 55.9, 168, .12, 2.6, 2.92, STEEL);
  for (let x = 15.25; x <= 183; x += 7) { post(x, 50.5, GND, 2.8, .08); post(x, 55.7, GND, 2.8, .08); }
  tube(15.6, 50.75, 182.4, 50.75, 2.7, 7, 1.0, MINT);
  pbox(15, 52.6, 168, .18, GND, 2.2, CONC); pbox(15, 53.4, 168, 2.0, GND, GND + .45, 0x6d6a62);
  for (let x = 17; x < 182; x += 2.4 + R() * 1.2) BUSH.push([x, 54.4 + (R() - .5) * .6, .5 + R() * .25, 1]);
  sign('十二點便利站', 98, 50.2, 3.42, 5.2, 's'); sign('夜航　往回聲礦坑', 60, 50.2, 3.3, 4.0, 's', { bg: '#182026' }); sign('永遠　００：００', 136, 50.2, 3.3, 4.0, 's', { bg: '#182026', ink: '#ffd76a', rim: '#ffd76a' });
  [58, 62, 96, 100, 134, 138].forEach(x => post(x, 50.2, 2.9, 3.1, .04));
}

/* ================= 時鐘立牌（x 98、y 66.3）：黑底黃字，永遠 12:00 ================= */
{ const cx = 98, cy = 66.3; post(cx, cy, GND, GND + 3.0, .09); P3.push(G.cyl(.5, .6, .3, 12, 0x3a3f46, pu(cx), GND + .15, pz(cy)), G.box(2.3, 1.1, .34, 0x15181c, pu(cx), GND + 3.5, pz(cy)));
  const ct = G.ctex(512, 256, g => { g.fillStyle = '#07090b'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#ffd24a'; g.font = '700 178px "DIN Alternate","Roboto Mono","Noto Sans TC",monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('12:00', 256, 136); g.strokeStyle = '#3a3f46'; g.lineWidth = 10; g.strokeRect(5, 5, 502, 246); });
  M.clockMat = new T.MeshBasicMaterial({ map: ct }); M.clockMat.color.setRGB(1.9, 1.9, 1.9);
  [0, Math.PI].forEach(ry => { const m = new T.Mesh(new T.PlaneGeometry(2.1, .95), M.clockMat); m.position.set(pu(cx), GND + 3.5, pz(cy) + (ry ? -.18 : .18)); m.rotation.y = ry; grp.add(m); });
  LM.add(cx, cy - 1.2, 6, .5, [255, 214, 110]); LM.add(cx, cy + 1.2, 6, .5, [255, 214, 110]); }

/* ================= 不打烊便利商店（x 65–128、y 82–110），門朝南，進得去 ================= */
const GOODS = [], GCOL = [0xd9c9a4, 0xb8cdbf, 0xc79a8e, 0x9fb3c8, 0xcfc4d8, 0xe2d7b0, 0x8fa39a, 0xb98a55];
const S = { x0: 65, x1: 128, y0: 82, y1: 110, H: 4.2 };
{ const { x0, x1, y0, y1, H } = S, w = x1 - x0, obox = (a, b, c, d, e, f, g) => box(P3, a, b, c, d, e, f, g);
  // 店裡的東西另外一批：整間店自己是亮的（日光燈開一整夜），不靠外面的燈
  const pbox = (x0, y0, w, h, yb, yt, hex) => box(IN, x0, y0, w, h, yb, yt, hex);
  pbox(x0, y0, w, y1 - y0, GND - .3, FL, 0xe9e7df);
  /* 地磚的分隔線 */
  for (let x = x0 + 3; x < x1; x += 3) pbox(x - .02, y0 + .5, .04, y1 - y0 - 1, FL, FL + .004, 0xb4b8b3);
  /* 三面實牆：下面一圈深色磁磚 */
  [[x0, y0, .44, y1 - y0], [x1 - .44, y0, .44, y1 - y0], [x0, y1 - .44, w, .44]].forEach(q => { obox(q[0], q[1], q[2], q[3], GND - .2, GND + 1.0, TILE); obox(q[0], q[1], q[2], q[3], GND + 1.0, H, 0xcfcdc5); });
  [[x0 + .44, y0, .06, y1 - y0 - .44], [x1 - .5, y0, .06, y1 - y0 - .44], [x0 + .44, y1 - .5, w - .88, .06]].forEach(q => { pbox(q[0], q[1], q[2], q[3], FL, FL + 1.0, 0x6f7c80); pbox(q[0], q[1], q[2], q[3], FL + 1.0, H, 0xf1efe6); });
  /* 南面整片玻璃：窗框、玻璃，中間留門 */
  const D0 = 96.5, D1 = 102.5;
  [[x0 + .5, D0], [D1, x1 - .5]].forEach(q => { for (let x = q[0]; x <= q[1] + .01; x += (q[1] - q[0]) / Math.round((q[1] - q[0]) / 3)) pbox(x - .06, y0 + .1, .12, .14, FL, 3.3, STEEL);
    pbox(q[0], y0 + .1, q[1] - q[0], .14, FL, FL + .35, STEEL); pbox(q[0], y0 + .1, q[1] - q[0], .14, 2.5, 2.62, STEEL); box(GLS, q[0], y0 + .14, q[1] - q[0], .05, FL + .35, 3.3, 0xffffff); });
  [D0, D1].forEach(x => pbox(x - .1, y0 + .05, .2, .25, FL, 3.3, STEEL)); pbox(D0, y0 + .05, D1 - D0, .25, 2.7, 3.3, STEEL);
  [[D0 - 1.6, D0 - .1], [D1 + .1, D1 + 1.6]].forEach(q => box(GLS, q[0], y0 + .22, q[1] - q[0], .05, FL, 2.7, 0xffffff));        // 滑開的自動門
  obox(D0 + .3, y0 - 1.2, D1 - D0 - .6, 1.5, GND, GND + .03, 0x3a4046);                                                         // 門口的腳踏墊
  /* 招牌帶與門前的雨遮 */
  obox(x0 - .3, y0 - .5, w + .6, .6, 3.3, 4.6, 0xeceae2); box(EM, x0 - .3, y0 - .56, w + .6, .08, 3.46, 3.6, 0xffffff); box(EW, x0 - .3, y0 - .56, w + .6, .08, 4.28, 4.36, 0xffffff);
  sign('２４Ｈ　不打烊', 99.5, y0 - .52, 3.95, 4.4, 's', { bg: '#f4f2ea', ink: '#1c3a34', rim: '#3d7a6c' }); sign('便利商店', 76, y0 - .52, 3.95, 2.8, 's', { bg: '#f4f2ea', ink: '#1c3a34', rim: '#3d7a6c' }); sign('熱飲　便當　影印', 121, y0 - .52, 3.95, 3.6, 's', { bg: '#f4f2ea', ink: '#1c3a34', rim: '#3d7a6c' });
  obox(x0 - .3, y0 - 2.6, w + .6, 2.2, 3.12, 3.3, 0xd9d7cf); for (let x = x0 + 1; x < x1; x += 8.7) post(x, y0 - 2.4, GND, 3.12, .07);
  tube(x0 + 1, y0 - 1.5, x1 - 1, y0 - 1.5, 3.06, 7, .8, MINT);
  /* 天花板的日光燈：一排一排 */
  [85, 90.6, 97, 103.4, 108.2].forEach(y => { for (let x = x0 + 3; x < x1 - 4; x += 6.2) box(EM, x, y - .08, 4.4, .16, 3.82, 3.9, 0xffffff); LM.bar(x0 + 3, y, x1 - 3, y, 7.5, 1.3, [236, 255, 244]); });
  /* 屋頂（走進店裡時掀開，照平面圖的畫法）：樓板、女兒牆、冷氣機、冬天的積雪 */
  box(RF, x0 - .3, y0 - .1, w + .6, y1 - y0 + .4, H, H + .28, 0x8f8f8a);
  [[x0 - .3, y0 - .1, w + .6, .3], [x0 - .3, y1 + 0, w + .6, .3], [x0 - .3, y0 - .1, .3, y1 - y0 + .4], [x1, y0 - .1, .3, y1 - y0 + .4]].forEach(q => box(RF, q[0], q[1], q[2], q[3], H + .28, H + .85, 0xd4d2ca));
  [[74, 100], [80, 100], [92, 104], [110, 96]].forEach(p => { box(RF, p[0], p[1], 2.2, 1.4, H + .28, H + 1.4, 0xb9bcc0); box(RF, p[0] + .2, p[1] - .04, 1.8, .06, H + .5, H + 1.2, 0x30353a); });
  /* 冷藏櫃：西牆一整排，玻璃門裡是亮的 */
  pbox(x0 + .5, 84, 1.0, 24, FL, FL + 2.5, 0x2a2f36); box(EM, x0 + 1.5, 84.2, .04, 23.6, FL + .35, FL + 2.3, 0xcfe9e4);
  for (let y = 84.2; y <= 107.9; y += 1.18) pbox(x0 + 1.5, y - .04, .1, .08, FL + .3, FL + 2.35, 0x1c2024);
  for (let y = 84.5; y < 107.6; y += .42) for (let k = 0; k < 4; k++) if (R() < .8 * QN + .1) GOODS.push({ x: pu(x0 + 1.36), y: FL + .55 + k * .46, z: pz(y), sx: .12, sy: .26, sz: .12, c: C(GCOL[R() * GCOL.length | 0]) });
  LM.bar(x0 + 2.6, 85, x0 + 2.6, 107, 5, .7, COOL);
  /* 三列貨架：底座、立柱、四層層板，兩面擺滿東西 */
  [87, 94, 100].forEach(yc => { pbox(76, yc - .55, 28, 1.1, FL, FL + .16, 0x3a4046); pbox(76, yc - .03, 28, .06, FL, FL + 1.75, 0xbfc3c6);
    for (let k = 0; k < 4; k++) pbox(76, yc - .5, 28, 1.0, FL + .34 + k * .42, FL + .37 + k * .42, 0xe2e4e2);
    [76, 83, 90, 97, 103.9].forEach(x => pbox(x, yc - .52, .1, 1.04, FL, FL + 1.78, 0x8a9096));
    const stepX = TIER === 2 ? .34 : TIER === 1 ? .5 : .9;
    for (let x = 76.3; x < 103.8; x += stepX) for (let k = 0; k < 4; k++) [-1, 1].forEach(sd => { if (R() < .1) return; const hh = .14 + R() * .2, ww = stepX * (.6 + R() * .3); GOODS.push({ x: pu(x + (R() - .5) * .05), y: FL + .37 + k * .42 + hh / 2, z: pz(yc + sd * .28), sx: ww, sy: hh, sz: .3, c: C(GCOL[R() * GCOL.length | 0]) }); }); });
  /* 櫃台（東南角）：L 形，收銀機，後面一面菸酒櫃 */
  pbox(111, 86.6, 12, 1.0, FL, FL + 1.02, 0x4a5258); pbox(110.9, 86.5, 12.2, 1.2, FL + 1.02, FL + 1.08, 0xe9e6dc); pbox(122, 83.2, 1.0, 3.4, FL, FL + 1.02, 0x4a5258); pbox(121.9, 83.1, 1.2, 3.6, FL + 1.02, FL + 1.08, 0xe9e6dc);
  [113.5, 118].forEach(x => { pbox(x, 86.9, .7, .5, FL + 1.08, FL + 1.42, 0x23282e); box(EM, x + .08, 87.38, .54, .03, FL + 1.14, FL + 1.38, 0xcfe9e4); });
  pbox(111, 82.75, 10.5, .5, FL + 1.0, FL + 2.7, 0x6b5a4a); for (let x = 111.2; x < 121.3; x += .3) for (let k = 0; k < 4; k++) GOODS.push({ x: pu(x), y: FL + 1.25 + k * .38, z: pz(83.32), sx: .24, sy: .3, sz: .1, c: C(GCOL[R() * GCOL.length | 0]) });
  /* 熱食櫃與咖啡機（北牆）、雜誌架（門邊） */
  pbox(84, 108.4, 14, 1.0, FL, FL + .95, 0x4a5258); pbox(83.9, 108.3, 14.2, 1.2, FL + .95, FL + 1.0, 0xe9e6dc); [85.5, 88.5, 94].forEach(x => { pbox(x, 108.6, 1.5, .7, FL + 1.0, FL + 1.7, 0x2a2f36); box(EW, x + .1, 108.56, 1.3, .03, FL + 1.1, FL + 1.6, 0xffffff); });
  LM.bar(85, 107.4, 96, 107.4, 4, .5, WARMC);
  pbox(90, 83.1, 5, .5, FL, FL + 1.3, 0x6b5a4a); for (let x = 90.2; x < 94.9; x += .34) for (let k = 0; k < 3; k++) GOODS.push({ x: pu(x), y: FL + .32 + k * .4, z: pz(83.5), sx: .28, sy: .34, sz: .05, c: C(GCOL[R() * GCOL.length | 0]), rx: -.2 });
  /* 公告欄（門的東側，朝北）：工作室最近的作品貼在這裡 */
  pbox(103.6, 82.72, 3.4, .1, FL + 1.0, FL + 2.5, 0x8a6a48); for (let k = 0; k < 9; k++) pbox(103.8 + (k % 3) * 1.06, 82.82, .9, .02, FL + 1.12 + (k / 3 | 0) * .45, FL + 1.5 + (k / 3 | 0) * .45, [0xf3ead2, 0xe8dcc0, 0xd9e6dc][k % 3]);
  sign('公告欄', 105.3, 82.84, FL + 2.72, 1.5, 'n', { bg: '#3a2c20', ink: '#f3ead2', rim: '#c9a15a' });
  /* 座位區（東北角）：兩張圓桌、椅子，上面兩盞吊燈（下午是暖的） */
  [[113.5, 101.2], [121, 104.6]].forEach(p => { P3.push(G.cyl(.95, .95, .06, 20, 0xe9e2d0, pu(p[0]), FL + .76, pz(p[1])), G.cyl(.08, .3, .74, 10, 0x30353a, pu(p[0]), FL + .37, pz(p[1])));
    for (let a = 0; a < 4; a++) { const cx = p[0] + Math.cos(a * 1.571 + .4) * 1.45, cy = p[1] + Math.sin(a * 1.571 + .4) * 1.45; P3.push(G.cyl(.24, .24, .05, 12, 0x7a5a3e, pu(cx), FL + .46, pz(cy)), G.cyl(.04, .14, .44, 8, 0x30353a, pu(cx), FL + .22, pz(cy))); }
    P3.push(G.cyl(.012, .012, 1.1, 4, 0x15181c, pu(p[0]), 3.3, pz(p[1])), G.cyl(.1, .42, .3, 14, 0x3a4046, pu(p[0]), 2.62, pz(p[1]))); EW.push(G.sph(.13, 0xffffff, pu(p[0]), 2.5, pz(p[1]))); LM.add(p[0], p[1], 5, .55, WARMC); });
  box(GLS, x1 - .32, 97, .05, 11, FL + 1.0, 3.2, 0xffffff); pbox(x1 - .5, 96.9, .5, .12, FL + 1.0, 3.2, STEEL);
}

/* ================= 上屋頂的樓梯（x 129–138、y 73–93）與屋頂露臺（x 129–149、y 91–111） ================= */
const SY0 = 74.5, SY1 = 91;
const stH = y => y < SY0 ? GND : y < SY1 ? GND + (y - SY0) / (SY1 - SY0) * (TOP - GND) : TOP;
{ const n = 26, run = (SY1 - SY0) / n;
  for (let k = 0; k < n; k++) { const top = GND + (k + 1) * (TOP - GND) / n; pbox(129.4, SY0 + k * run - .03, 8.2, run + .06, top - .1, top, k % 2 ? 0xb9b4a8 : 0xaea99d); }
  [129.5, 133.5, 137.5].forEach(x => kit.beam(B, pu(x), GND - .1, pz(SY0 - .2), pu(x), TOP - .25, pz(SY1), .22, .36, DK));
  [129.6, 137.4].forEach(x => { [80, 85.5].forEach(y => post(x, y, GND, stH(y) - .2, .09)); rail(x, SY0, GND, x, SY1, TOP, 1.05, 1.1); });
  sign('屋頂露臺', 133.5, 73.6, GND + 2.5, 2.6, 's', { bg: '#182026' }); [132.3, 134.7].forEach(x => post(x, 73.6, GND, GND + 2.3, .04));
  /* 露臺底下的附屬量體：倉庫，西面一道鐵捲門 */
  pbox(129, 91, 20, 20, GND, TOP - .16, 0xcfcdc5); pbox(129, 91, 20, 20, GND, GND + .9, TILE); pbox(140, 90.94, 5, .08, GND, GND + 2.6, 0x8a9096); for (let k = 0; k < 9; k++) pbox(140, 90.9, 5, .05, GND + .25 + k * .27, GND + .29 + k * .27, 0x6b7076);
  deck(128.8, 90.8, 20.4, 20.4, TOP, 0);
  /* 欄杆、盆栽、長椅、燈串 */
  rail(138, 90.9, TOP, 149.1, 90.9, TOP, 1.05, 1.6); rail(149.1, 90.9, TOP, 149.1, 111.1, TOP, 1.05, 1.6); rail(149.1, 111.1, TOP, 128.9, 111.1, TOP, 1.05, 1.6); rail(128.9, 111.1, TOP, 128.9, 93, TOP, 1.05, 1.6);
  [[147.6, 93], [147.6, 109.4], [130.6, 109.4], [140, 109.6], [147.8, 101]].forEach(p => { P3.push(G.cyl(.55, .42, .7, 12, 0x8a6a52, pu(p[0]), TOP + .35, pz(p[1]))); BUSH.push([p[0], p[1], .62, 2, TOP + .7]); });
  [[139, 97.2], [144.5, 104]].forEach(p => { pbox(p[0] - 1.3, p[1] - .25, 2.6, .5, TOP + .4, TOP + .48, 0x9a6b44); pbox(p[0] - 1.3, p[1] + .22, 2.6, .08, TOP + .46, TOP + .95, 0x8a5f3c); [-1.1, 1.1].forEach(d => pbox(p[0] + d - .05, p[1] - .2, .1, .4, TOP, TOP + .4, 0x30353a)); });
  const str = (a, b, n2) => { for (let i = 0; i < n2; i++) { const t0 = i / n2, t1 = (i + 1) / n2, f = t => -.55 * 4 * t * (1 - t); WIRE.push(pu(mix(a[0], b[0], t0)), a[2] + f(t0), pz(mix(a[1], b[1], t0)), pu(mix(a[0], b[0], t1)), a[2] + f(t1), pz(mix(a[1], b[1], t1)));
      if (i) { const x = mix(a[0], b[0], t0), y = mix(a[1], b[1], t0); EW.push(G.sph(.07, 0xffffff, pu(x), a[2] + f(t0) - .08, pz(y))); HALO_W.push(pu(x), a[2] + f(t0) - .08, pz(y)); } } LM.bar(a[0], a[1], b[0], b[1], 5, .5, WARMC); };
  [[130, 92], [148, 92], [148, 110], [130, 110]].forEach(p => post(p[0], p[1], TOP, TOP + 3.0, .05));
  str([130, 92, TOP + 3], [148, 110, TOP + 3], 12); str([148, 92, TOP + 3], [130, 110, TOP + 3], 12); str([130, 92, TOP + 3], [148, 92, TOP + 3], 9);
}

/* ================= 公車亭（x 12–32、y 71–84）、電話亭（x 38–44、y 72–79） ================= */
{ [[13, 72.4], [31, 72.4], [13, 79.4], [31, 79.4]].forEach(p => post(p[0], p[1], GND, 2.75, .08)); pbox(12, 71.6, 20, 8.6, 2.75, 2.9, 0x3a4046); pbox(12, 71.5, 20, .12, 2.55, 2.9, STEEL);
  box(GLS, 13, 79.4, 18, .05, GND + .3, 2.5, 0xffffff); pbox(13, 79.36, 18, .12, GND, GND + .3, STEEL); pbox(13, 79.36, 18, .12, 2.5, 2.6, STEEL);
  pbox(16, 78.2, 12, .5, GND + .42, GND + .5, 0x9a6b44); [16.4, 22, 27.6].forEach(x => pbox(x - .06, 78.25, .12, .4, GND, GND + .42, 0x30353a));
  tube(14, 76, 30, 76, 2.68, 6, .6, COOL);
  post(33.4, 71.2, GND, GND + 2.9, .05); sign('公車　每班 00:00', 33.4, 71.2, GND + 2.5, 2.4, 's', { bg: '#1c3a34', ink: '#eafff6' });
  /* 路線圖：亭子後牆上一片亮的看板 */
  pbox(19.9, 79.26, 4.2, .08, GND + .95, GND + 2.25, STEEL); sign('全線　每班 00:00 發車', 22, 79.24, GND + 1.85, 3.8, 's', { bg: '#dfeee9', ink: '#1c3a34' }); sign('下一班　00:00', 22, 79.24, GND + 1.3, 3.0, 's', { bg: '#1c3a34', ink: '#ffd76a' });
  /* 中午的遮雨棚：前緣放下來的一片布 */
  const aw = [G.box(20, .05, 2.4, 0xcdbf9f, pu(22), 2.36, pz(70.5), -.42, 0, 0)]; for (let k = 0; k < 10; k++) aw.push(G.box(1.96, .3, .03, k % 2 ? 0xcdbf9f : 0x8f5f52, pu(13 + k * 2), 1.78, pz(69.42)));
  M.awn = new T.Mesh(G.merge(aw), CR.mWall); M.awn.castShadow = true; M.awn.frustumCulled = false; grp.add(M.awn);
  /* 電話亭：紅色小亭，門朝南 */
  const bx = 41, by = 74.6, RED = 0x8f2f2a; [[-.62, -.62], [.62, -.62], [-.62, .62], [.62, .62]].forEach(p => pbox(bx + p[0] - .05, by + p[1] - .05, .1, .1, GND, GND + 2.45, RED));
  pbox(bx - .72, by - .72, 1.44, 1.44, GND + 2.45, GND + 2.7, RED); pbox(bx - .68, by - .68, 1.36, 1.36, GND, GND + .08, 0x3a4046); pbox(bx - .67, by + .58, 1.34, .08, GND, GND + 2.45, RED);
  box(GLS, bx - .66, by - .6, .04, 1.2, GND + .5, GND + 2.4, 0xffffff); box(GLS, bx + .62, by - .6, .04, 1.2, GND + .5, GND + 2.4, 0xffffff);
  pbox(bx - .25, by + .38, .5, .2, GND + 1.0, GND + 1.6, 0x23282e); box(EW, bx - .3, by - .3, .6, .6, GND + 2.4, GND + 2.44, 0xffffff); LM.add(bx, by - .8, 5, .55, [255, 230, 200]);
  sign('電話', bx, by - .74, GND + 2.58, .9, 's', { bg: '#8f2f2a', ink: '#fff2e0', rim: '#fff2e0' }); }

/* ================= 夏季限定：冰飲攤與摺疊桌椅（x 47–71、y 71–81） ================= */
const summer = new T.Group(); grp.add(summer);
{ const Sg = [], SE = [];
  Sg.push(G.box(3.2, 1.0, 1.6, 0xe9e6dc, pu(51), GND + .75, pz(75)), G.cyl(.3, .3, .1, 14, 0x23282e, pu(49.9), GND + .3, pz(74.2), Math.PI / 2), G.cyl(.3, .3, .1, 14, 0x23282e, pu(52.1), GND + .3, pz(74.2), Math.PI / 2));
  [[49.5, 74.3], [52.5, 74.3], [49.5, 75.7], [52.5, 75.7]].forEach(p => Sg.push(G.cyl(.03, .03, 1.3, 5, 0x8a9096, pu(p[0]), GND + 1.9, pz(p[1]))));
  for (let k = 0; k < 8; k++) Sg.push(G.box(.46, .05, 2.3, k % 2 ? 0xf4f2ea : 0x6f9fc4, pu(49.4 + k * .46), GND + 2.6, pz(75), 0, 0, 0));
  [[58, 75.5], [63, 73.6], [67.5, 76.4]].forEach(p => { Sg.push(G.box(1.2, .05, .8, 0xe9e2d0, pu(p[0]), GND + .72, pz(p[1])), G.box(.05, .7, .7, 0x8a9096, pu(p[0]), GND + .36, pz(p[1]))); [-.95, .95].forEach(d => Sg.push(G.box(.4, .05, .4, 0x6f9fc4, pu(p[0] + d), GND + .44, pz(p[1])), G.box(.04, .44, .36, 0x8a9096, pu(p[0] + d), GND + .22, pz(p[1])))); });
  SE.push(G.box(1.2, .5, .04, 0xffffff, pu(51), GND + 1.75, pz(74.15)));
  const m = new T.Mesh(G.merge(Sg), CR.mWall); m.castShadow = true; m.frustumCulled = false; summer.add(m); M.cartLight = new T.MeshBasicMaterial({ vertexColors: true }); const e = new T.Mesh(G.merge(SE), M.cartLight); e.frustumCulled = false; summer.add(e); }

/* ================= 停車場（x 10–56、y 86–110）：兩部小車、兩盞高燈 ================= */
const CARS = [[18.6, 106.6, 0xd9d2c0, 0], [37.5, 89.2, 0x6a6480, Math.PI]];
{ CARS.forEach(c => { const g = G.merge([G.box(1.9, .62, 4.3, c[2], 0, .62, 0), G.box(1.7, .6, 2.3, c[2], 0, 1.2, -.2), G.box(1.72, .42, 2.0, 0x15181c, 0, 1.22, -.2), G.box(1.5, .46, 2.34, 0x15181c, 0, 1.2, -.2)].concat([[-.9, 1.35], [.9, 1.35], [-.9, -1.35], [.9, -1.35]].map(p => G.cyl(.33, .33, .24, 14, 0x15181c, p[0], .33, p[1], 0, 0, Math.PI / 2))));
    P3.push(G.tf(g, pu(c[0]), GND, pz(c[1]), 0, c[3], 0)); });
  [[11.5, 98], [54.5, 98]].forEach(p => { post(p[0], p[1], GND, 6.2, .1); pbox(p[0] - .5, p[1] - .15, 1.0, .3, 6.1, 6.25, STEEL); EM.push(G.box(.8, .05, .22, 0xffffff, pu(p[0]), 6.07, pz(p[1]))); HALO_C.push(pu(p[0]), 6.0, pz(p[1])); LM.add(p[0] + (p[0] < 30 ? 6 : -6), p[1], 22, .75, COOL); });
  for (let x = 12.2 + 1.37; x < 54; x += 2.75) { pbox(x - .8, 108.6, 1.6, .18, GND, GND + .12, 0x8a8a84); pbox(x - .8, 87.2, 1.6, .18, GND, GND + .12, 0x8a8a84); }
  sign('停車場', 55.5, 85.8, GND + 2.3, 2.0, 's', { bg: '#182026' }); post(55.5, 85.8, GND, GND + 2.1, .04); }

/* ================= 觀雨棧橋（x 159–176、y 94–101）、回收桶與長椅（x 155–197、y 71–83） ================= */
{ deck(159, 94, 17, 7, JET, 3.4); rail(160, 100.9, JET, 176, 100.9, JET, 1.0, 1.6); rail(160, 94.1, JET, 176, 94.1, JET, 1.0, 1.6); rail(175.9, 94.1, JET, 175.9, 100.9, JET, 1.0, 1.7);
  pbox(171.3, 96.9, 2.4, .5, JET + .4, JET + .48, 0x9a6b44); [-1.0, 1.0].forEach(d => pbox(172.5 + d - .05, 96.95, .1, .4, JET, JET + .4, 0x30353a));
  [[160.4, 94.3], [160.4, 100.7], [175.6, 94.3], [175.6, 100.7]].forEach(p => { post(p[0], p[1], JET, JET + 2.2, .05); EW.push(G.sph(.14, 0xffffff, pu(p[0]), JET + 2.3, pz(p[1]))); HALO_W.push(pu(p[0]), JET + 2.3, pz(p[1])); LM.add(p[0], p[1], 7, .5, WARMC); });
  sign('觀雨棧橋', 158.6, 97.5, GND + 2.3, 2.4, 'w', { bg: '#182026' }); post(158.6, 96.4, GND, GND + 2.1, .04); post(158.6, 98.6, GND, GND + 2.1, .04);
  [[161.5, 0x6f9a7a], [165, 0x6f8fb4], [168.5, 0xc9909a]].forEach(b => { P3.push(G.box(1.1, 1.15, .9, b[1], pu(b[0]), GND + .58, pz(74.6)), G.box(1.16, .1, .96, 0x30353a, pu(b[0]), GND + 1.2, pz(74.6)), G.box(.6, .12, .04, 0x15181c, pu(b[0]), GND + .95, pz(74.13))); });
  [179.5, 189].forEach(x => { pbox(x - 1.6, 75.4, 3.2, .5, GND + .42, GND + .5, 0x9a6b44); pbox(x - 1.6, 75.86, 3.2, .08, GND + .48, GND + 1.0, 0x8a5f3c); [-1.4, 1.4].forEach(d => pbox(x + d - .05, 75.45, .1, .4, GND, GND + .42, 0x30353a)); });
  sign('回收', 165, 75.2, GND + 1.9, 1.3, 's', { bg: '#1c3a34' }); post(165, 75.2, GND, GND + 1.75, .04); }
/* 冬天的薄冰：蓋在窪地上的一層霧白 */
{ const sh = new T.Shape(); BLOB.forEach((p, k) => k ? sh.lineTo(p[0] - 179, p[1] - 98.5) : sh.moveTo(p[0] - 179, p[1] - 98.5));
  M.ice = new T.Mesh(new T.ShapeGeometry(sh).rotateX(-Math.PI / 2).scale(.97, 1, -.97), new T.MeshStandardMaterial({ color: 0xcfe2ea, transparent: true, opacity: .55, roughness: .25, metalness: 0, envMapIntensity: 1.4, depthWrite: false }));
  M.ice.position.set(pu(179), WY + .03, pz(98.5)); M.ice.frustumCulled = false; M.ice.renderOrder = 2; grp.add(M.ice); }

/* ================= 步道燈：主步道北緣一排、通往棧橋與停車場的路上 ================= */
{ for (let x = 14; x < 192; x += 13) { if ((x > 92 && x < 106) || (x > 126 && x < 140) || (x > 44 && x < 72 && false)) continue; lamp(x, 70.4, 's'); }
  [[150.4, 78], [150.4, 90], [58.6, 92], [58.6, 104], [186, 83.2], [172, 83.2]].forEach(p => lamp(p[0], p[1], 's'));
  for (let x = 20; x < 190; x += 26) lamp(x, 61.2, 'n'); }

/* ================= 樹與灌木：北界一整排（圖上標四季）、鐵軌南側的緩衝帶 ================= */
const TREES = [];
for (let x = 5; x < 198; x += 8.2 + R() * 2.4) { if (x > 150 && x < 162 && false) continue; TREES.push([x, 113.6 + R() * 3.4, .9 + R() * .35, x < 50 ? 0 : x < 110 ? 1 : x < 152 ? 2 : 3]); }
[[3, 82, 1, 0], [3.5, 96, 1.1, 0], [61, 112, .9, 1], [152, 76, .8, 2], [198, 78, 1, 3]].forEach(t => TREES.push(t));
for (let x = 6; x < 196; x += 4.5 + R() * 3) BUSH.push([x, 25.2 + R() * 2.6, .5 + R() * .3, (x / 50 | 0) % 4, GND]);
for (let x = 3; x < 198; x += 3 + R() * 2.6) BUSH.push([x, 110.8 + R() * 1.2, .5 + R() * .3, x < 50 ? 0 : x < 110 ? 1 : x < 152 ? 2 : 3]);
const trunkL = [], blobL = [], treeIdx = [];
TREES.forEach(t => { const x = pu(t[0]), z = pz(t[1]), s = t[2] * 1.1; trunkL.push({ x, y: GND, z, sx: s, sy: s, sz: s, ry: R() * 6, c: C(0x3f3028) });
  [[0, 3.9, 0, 2.0], [1.35, 3.3, .5, 1.5], [-1.25, 3.4, -.4, 1.6], [.2, 4.9, -.3, 1.5], [-.5, 3.2, 1.15, 1.3], [.6, 3.5, -1.25, 1.3]].forEach(b => { treeIdx.push(t[3]); blobL.push({ x: x + b[0] * s, y: GND + b[1] * s, z: z + b[2] * s, s: b[3] * s, ry: R() * 6, c: C(0xffffff) }); }); });
BUSH.forEach(b => { treeIdx.push(b[3] == null ? 1 : b[3]); blobL.push({ x: pu(b[0]), y: (b[4] == null ? GND : b[4]) + b[2] * .6, z: pz(b[1]), s: b[2] * 1.4, sy: b[2], ry: R() * 6, c: C(0xffffff) }); });
const trunkM = kit.inst(CR.trunk(), CR.mWall, trunkL, true); grp.add(trunkM);
const blobM = kit.inst(CR.canopy(), CR.mLeaf, blobL, true); grp.add(blobM);
const SEASON_TREE = [[0xe2aebc, 0x86ad6a, 0x90b674, 0x78a45e], [0x47793f, 0x548546, 0x3b6c3e, 0x43743c], [0xc49a40, 0x957538, 0xc0762c, 0xa5452b], [0xdfe6e8, 0xe8ecee, 0xd6dfe2, 0xcfd8dc]];
function paintTrees(se) { const p4 = SEASON_TREE[se], c = new T.Color(); blobL.forEach((b, i) => { c.set(p4[treeIdx[i]]); c.multiplyScalar(.86 + ((i * 37) % 11) / 45); blobM.setColorAt(i, c); }); blobM.instanceColor.needsUpdate = true; }
/* 早晨的露珠：葉子上一點一點冷色的光 */
{ const d = []; blobL.forEach((b, i) => { if (i % 2) return; d.push(b.x + (R() - .5) * b.s, b.y + R() * b.s * .6, b.z + (R() - .5) * b.s); }); M.dew = G.glows(d, .5, .8, 1.0, .5); grp.add(M.dew); }

/* ================= 人：半夜的人不多。店員、逛貨架的、等公車的、屋頂看雨的；步道上有人撐傘走過 ================= */
const CL = CR.CLOTH, PEOPLE = [];
const who = (x, y, h, ry, seat, s) => PEOPLE.push({ x: pu(x), y: h, z: pz(y), ry, seat: seat ? 1 : 0, s: s || (.92 + R() * .14), c: CL[R() * CL.length | 0], ph: R() * 6 });
who(116.5, 85.4, FL, Math.PI); who(88, 90.6, FL, Math.PI); who(99, 97.2, FL, 0); who(68.6, 96, FL, -Math.PI / 2); who(114.9, 101.6, FL + .18, -Math.PI / 2, 1);
who(20, 78.3, GND + .2, 0, 1); who(141, 93, TOP, 0); who(190.4, 75.5, GND + .2, 0, 1); who(30, 46.5, GND, 0); who(150, 45.5, GND, 0);
const FIGS = [CR.figure(0, 0, CR.SCARF[0]), CR.figure(1, 0, CR.SCARF[2]), CR.figure(3, 0, 0), CR.figure(2, 0, CR.SCARF[1])], crowdS = FIGS.map(f => CR.crowd(f, 12)), crowdT = CR.crowd(CR.figure(0, 1, CR.SCARF[3]), 6);
crowdS.concat([crowdT]).forEach(c => grp.add(c.group));
const ROUTES = [[[14, 66.2], [188, 66.2]], [[188, 64.2], [16, 64.2]], [[20, 44.6], [180, 44.6]], [[99.5, 70], [99.5, 80.5]], [[153, 71], [153, 93]]];
const NW = TIER === 2 ? 7 : 5, WALK = [], UCOL = [0xe8dcc0, 0xc98a3c, 0x6f5c86, 0x2a2f36, 0x8fb4a8];
const umb = new T.InstancedMesh(G.merge([G.paint(G.tf(new T.ConeGeometry(.66, .24, 12, 1, true), 0, 1.92, 0), 0xffffff), G.cyl(.012, .012, 1.0, 4, 0x15181c, .14, 1.42, .1)]), new T.MeshStandardMaterial({ vertexColors: true, roughness: .5, side: T.DoubleSide, envMapIntensity: .5 }), NW); umb.frustumCulled = false; umb.castShadow = true; grp.add(umb);
{ let n = 0; PEOPLE.forEach(o => { const c = o.seat ? crowdT : crowdS[n++ % 4]; c.put(o.x, o.y, o.z, o.ry, o.s, o.c, o.ph, 0); });
  const RW = JY.rng(57); for (let k = 0; k < NW; k++) { const r = ROUTES[k % ROUTES.length], len = Math.hypot(r[1][0] - r[0][0], r[1][1] - r[0][1]), c = crowdS[k % 4], s = .92 + RW() * .14, sp = .8 + RW() * .4;
    const i = c.put(0, GND, 0, 0, s, CL[RW() * CL.length | 0], RW() * 6, sp * 6.4 / s); if (i >= 0) { WALK.push({ c, i, r, len, s, sp, off: RW() * len * 2, lat: (RW() - .5) * .8 }); umb.setColorAt(WALK.length - 1, C(UCOL[k % UCOL.length])); } }
  crowdS.concat([crowdT]).forEach(c => c.commit()); umb.count = WALK.length; if (umb.instanceColor) umb.instanceColor.needsUpdate = true; }

/* ================= 合併：牆、屋頂、玻璃、會亮的東西、電線 ================= */
M.signMat = buildSigns();
LM.done();
{ const m = new T.Mesh(G.merge(P3), CR.mWall); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; grp.add(m); grp.add(kit.beams(B, CR.mWall));
  M.roof = new T.Mesh(G.merge(RF), CR.mWall); M.roof.castShadow = true; M.roof.frustumCulled = false; grp.add(M.roof);
  M.snow = new T.Mesh(G.merge([G.box(S.x1 - S.x0 + 1.2, .22, 1.2, 0xf2f5f6, pu((S.x0 + S.x1) / 2), 4.72, pz(S.y0 - .3)), G.box(S.x1 - S.x0 + 1.2, .2, 3.0, 0xf2f5f6, pu((S.x0 + S.x1) / 2), 3.42, pz(S.y0 - 1.5)), G.box(168.4, .16, 6, 0xf2f5f6, pu(99), 3.0, pz(53.15)), G.box(20.4, .16, 9, 0xf2f5f6, pu(22), 2.98, pz(75.9))]), CR.mWall); M.snow.frustumCulled = false; grp.add(M.snow);
  M.em = new T.MeshBasicMaterial({ vertexColors: true }); const e = new T.Mesh(G.merge(EM), M.em); e.frustumCulled = false; grp.add(e);
  M.ew = new T.MeshBasicMaterial({ vertexColors: true }); const w = new T.Mesh(G.merge(EW), M.ew); w.frustumCulled = false; grp.add(w);
  M.glass = new T.MeshStandardMaterial({ color: 0xcfe9e2, transparent: true, opacity: .14, roughness: .04, metalness: 0, envMapIntensity: 1.6, depthWrite: false, side: T.DoubleSide }); const gm = new T.Mesh(G.merge(GLS), M.glass); gm.frustumCulled = false; gm.renderOrder = 3; grp.add(gm); world.hideInMirror.push(gm);
  /* 店裡那一批：自己帶一層光，像真的便利商店那樣整間白亮 */
  M.inMat = CR.surface(new T.MeshStandardMaterial({ vertexColors: true, roughness: .62, metalness: 0, envMapIntensity: .7 }), 'prop');
  { const b0 = M.inMat.onBeforeCompile; M.inMat.onBeforeCompile = (sh, r) => { b0(sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance+=diffuseColor.rgb*vec3(.3,.315,.3);'); }; M.inMat.customProgramCacheKey = () => 'midnight-store'; }
  const im = new T.Mesh(G.merge(IN), M.inMat); im.receiveShadow = true; im.frustumCulled = false; grp.add(im);
  grp.add(kit.inst(G.paint(new T.BoxGeometry(1, 1, 1), 0xffffff), M.inMat, GOODS, false));
  grp.add(kit.inst(kit.protoLamp, kit.mProp, POLES, false));
  M.haloC = G.glows(HALO_C, .7, 1.25, 1.1, 3.2); grp.add(M.haloC); M.haloW = G.glows(HALO_W, 1.5, .8, .35, 2.6); grp.add(M.haloW);
  const wg = new T.BufferGeometry(); wg.setAttribute('position', new T.Float32BufferAttribute(WIRE, 3)); const wl = new T.LineSegments(wg, new T.LineBasicMaterial({ color: 0x0a0a0c, transparent: true, opacity: .7 })); wl.frustumCulled = false; grp.add(wl); }

/* ================= 每格：燈跟著時段、販賣機誰醒著、撐傘的人、進店掀屋頂 ================= */
const LAMPK = [.6, .55, .55, .6, 1, .8];                            // 早晨、早上、中午、下午、晚上、深夜：步道燈亮幾分
let lastSe = -1, lastPer = -1, lk = 0, warm = 0, lastT = 0;
const _m4 = new T.Matrix4(), _q4 = new T.Quaternion(), _p4 = new T.Vector3(), _s4 = new T.Vector3(1, 1, 1);
world.tick.push((dt, t) => {
  const r = mod(BASE + pu(100) - st.S + L / 2, L) - L / 2;          // 站的中央在列車前方幾公尺
  if (!grp.visible || Math.abs(r) > 1150) { LM.off(); return; }
  const se = clock.season, per = clock.period, sdt = clamp(t - lastT, 0, .1) || .05, snap = JY.SHOT ? 1 : 0; lastT = t;
  if (se !== lastSe) { lastSe = se; paintGround(se); paintTrees(se); summer.visible = se === 1; M.snow.visible = se === 3; M.ice.visible = se === 3; if (JY.walk && JY.walk.dirty) JY.walk.dirty(); }
  if (per !== lastPer) { lastPer = per; M.awn.visible = per === 2; M.dew.visible = per === 0; }
  lk += (LAMPK[per] - lk) * Math.max(snap, Math.min(1, sdt * 1.5)); warm += ((per === 3 ? 1 : .45) - warm) * Math.max(snap, Math.min(1, sdt * 1.5));
  if (Math.abs(r) < 800) LM.use(grp.position.x + U0, Z0 + TY, mix(.78, 1, lk), GND, se === 3 ? .5 : .95); else LM.off();
  M.em.color.setRGB(1.7, 2.2, 2.05); M.ew.color.setRGB(2.6 * mix(.5, 1, Math.max(lk, warm)), 1.5 * mix(.5, 1, Math.max(lk, warm)), .7 * mix(.5, 1, Math.max(lk, warm))); if (M.cartLight) M.cartLight.color.copy(M.ew.color);
  M.haloW.material.color.setRGB(1.5 * lk, .8 * lk, .35 * lk); M.signMat.emissiveIntensity = .75;
  /* 販賣機：深夜全亮；其他時候只有幾台醒著，列車開過或有人走近才醒 */
  const W = JY.walk, on = W && W.active && W.sn === SN; M.scr.uAll.value += ((per === 5 ? 1 : 0) - M.scr.uAll.value) * Math.max(snap, Math.min(1, sdt));
  if (on) M.scr.uP.value.set(grp.position.x + pu(W.x), 0, pz(W.y)); else M.scr.uP.value.set(0, 0, 1e5);
  /* 走進店裡就把屋頂掀開（平面圖就是掀頂畫的） */
  const inside = on && W.x > S.x0 - 1 && W.x < S.x1 + 1 && W.y > S.y0 - .5 && W.y < S.y1 + 1 && W.h < 2; M.roof.visible = !inside; if (inside) M.snow.visible = false; else M.snow.visible = se === 3;
  /* 屋簷下不下雨：商店、月台遮雨棚、公車亭 */
  { const gx = grp.position.x; world.dry.push([gx + pu(S.x0 - .3), gx + pu(S.x1 + .3), pz(S.y1 + .3), pz(S.y0 - 2.6), 5.2], [gx + pu(14.6), gx + pu(183.4), pz(56.2), pz(50.1), 3.9], [gx + pu(12), gx + pu(32), pz(80.2), pz(71.5), 3.6]); }
  /* 撐傘走路的人 */
  WALK.forEach((w, k) => { let d = (w.off + t * w.sp) % (w.len * 2); const back = d > w.len; if (back) d = w.len * 2 - d; const f = d / w.len, a = w.r[0], b = w.r[1], dx = (b[0] - a[0]) * (back ? -1 : 1), dy = (b[1] - a[1]) * (back ? -1 : 1);
    const x = pu(mix(a[0], b[0], f) + (dx ? 0 : w.lat + (back ? .8 : 0))), z = pz(mix(a[1], b[1], f) + (dx ? w.lat + (back ? .8 : 0) : 0)); w.c.move(w.i, x, GND, z, Math.atan2(dx, -dy), w.s); w.c.touch();
    _m4.compose(_p4.set(x, GND + Math.abs(Math.sin(t * w.sp * 3.2 + k)) * .02, z), _q4, _s4); umb.setMatrixAt(k, _m4); }); umb.instanceMatrix.needsUpdate = true;
  /* 列車旁邊那一片日光燈的光：照在車身朝北的那一面 */
  if (Math.abs(r) < 700) { world.lamp.color.setRGB(.78, 1, .92); world.lamp.intensity = 150 * sstep(700, 420, Math.abs(r)); world.lamp.position.set(clamp(grp.position.x + pu(100), -90, 30), 7.5, pz(47)); }
});

/* ================= 下車走走：照平面圖哪裡能走、多高、哪裡有事可做 ================= */
const ZONES = PL.zones.filter(z => !['convenience_store', 'puddle_perimeter_path', 'bus_shelter', 'telephone_booth', 'store_seating'].includes(z.id)).concat(LINKS.map(l => ZN[l[0]]), [
  { id: 'store_floor', kind: 'walk', x: S.x0 + .5, y: S.y0, w: S.x1 - S.x0 - 1, h: S.y1 - S.y0 - .5 },
  { id: 'store_wall_w', kind: 'building', x: S.x0, y: S.y0, w: .5, h: 28 }, { id: 'store_wall_e', kind: 'building', x: S.x1 - .5, y: S.y0, w: .5, h: 28 }, { id: 'store_wall_n', kind: 'building', x: S.x0, y: S.y1 - .5, w: 63, h: .5 },
  { id: 'store_front_w', kind: 'building', x: S.x0, y: S.y0, w: 31.5, h: .5 }, { id: 'store_front_e', kind: 'building', x: 102.5, y: S.y0, w: 25.5, h: .5 },
  { id: 'fridge', kind: 'building', x: S.x0 + .5, y: 84, w: 1.1, h: 24 }, { id: 'shelf_1', kind: 'building', x: 76, y: 86.4, w: 28, h: 1.2 }, { id: 'shelf_2', kind: 'building', x: 76, y: 93.4, w: 28, h: 1.2 }, { id: 'shelf_3', kind: 'building', x: 76, y: 99.4, w: 28, h: 1.2 },
  { id: 'counter', kind: 'building', x: 111, y: 86.5, w: 12, h: 1.2 }, { id: 'counter_side', kind: 'building', x: 122, y: 83, w: 1, h: 3.5 }, { id: 'hot_counter', kind: 'building', x: 84, y: 108.3, w: 14, h: 1.2 }, { id: 'magazines', kind: 'building', x: 90, y: 82.5, w: 5, h: 1.1 },
  { id: 'table_1', kind: 'building', x: 112.7, y: 100.4, w: 1.6, h: 1.6 }, { id: 'table_2', kind: 'building', x: 120.2, y: 103.8, w: 1.6, h: 1.6 },
  { id: 'clock_base', kind: 'building', x: 97.3, y: 65.6, w: 1.4, h: 1.4 }, { id: 'phone_box', kind: 'building', x: 40.2, y: 73.8, w: 1.6, h: 1.6 }, { id: 'bus_bench', kind: 'building', x: 16, y: 78, w: 12, h: 1.5 },
  { id: 'car_1', kind: 'building', x: 17.5, y: 104.3, w: 2.2, h: 4.6 }, { id: 'car_2', kind: 'building', x: 36.4, y: 86.9, w: 2.2, h: 4.6 }, { id: 'bins', kind: 'building', x: 160.8, y: 74.1, w: 8.4, h: 1 }, { id: 'jetty_bench', kind: 'building', x: 171.3, y: 96.8, w: 2.4, h: .7 }
]);
const stamp = k => { try { const s = JSON.parse(localStorage.getItem('yehang.stamps') || '{}'); if (s[k]) return false; s[k] = Date.now(); localStorage.setItem('yehang.stamps', JSON.stringify(s)); return true; } catch (e) { return false; } };
const pick = a => a[Math.random() * a.length | 0];
const bag = { get n() { try { return +localStorage.getItem('yehang.cans') || 0; } catch (e) { return bag._n || 0; } }, set n(v) { bag._n = v; try { localStorage.setItem('yehang.cans', String(v)); } catch (e) {} } };
const DRINKS = ['熱可可，罐子燙手。', '麥茶，沒有糖。', '玉米濃湯，記得先搖一搖。', '熱奶茶，溫溫的剛好。', '檸檬蘇打，冰的，雨夜裡還是有人點。', '紅豆湯，底下沉著幾顆紅豆。'];
const twTime = () => { const h = clock.h | 0, mi = (clock.h - h) * 60 | 0; return (h < 12 ? '上午' : '下午') + ' ' + (h % 12 || 12) + ' 點 ' + String(mi).padStart(2, '0') + ' 分'; };
const SPOTS = [
  { x: 98, y: 46, r: 3.2, label: '回到車上', act: W => W.leave() },
  { x: 98, y: 63.4, r: 3, label: '看時鐘', act: W => W.say('時鐘停在 12:00，這一站永遠是半夜十二點。真正的台灣時間是' + twTime() + '（' + clock.seasons[clock.season] + '）。') },
  { x: 117.5, y: 88.9, r: 2.6, label: '跟店員結帳', act: W => { JY.sfx.note(987.77, .04, .25, 'square'); W.say(pick(['店員：「歡迎光臨。現在十二點。」', '店員說，這裡每一班都是大夜班。', '發票上的時間印著 00:00。', '店員幫你把便當微波了，剛好十二秒。'])); } },
  { x: 105.3, y: 84.6, r: 2.4, label: '看公告欄', act: W => { if (JY.crew && JY.crew.board) JY.crew.board(); else W.say('公告欄上貼著工作室最近的作品。'); } },
  { x: 115.2, y: 103.2, r: 2.2, label: '在店裡坐一下', act: W => { W.sit({ x: 115.2, y: 103, h: .2, cx: 3.4, cz: 5, ch: 2.2, tx: 108, ty: 104, th: .4, fov: 56 }); W.say('桌上有人留了一張字條：「慢慢來，車會等你。」'); } },
  { x: 139, y: 96.3, r: 2.6, lv: TOP, label: '坐在屋頂看雨', act: W => { W.sit({ x: 139, y: 96.4, h: .3, cx: 1.6, cz: -3.4, ch: 1.5, tx: 112, ty: 50, th: -2.4, fov: 58 }); W.say('從這裡看得到整排販賣機，還有停在月台的夜航。'); } },
  { x: 172.5, y: 97.9, r: 2.6, label: '坐下來看水窪', act: W => { W.sit({ x: 172.5, y: 98, h: .22, cx: -2.6, cz: 1.4, ch: 1.3, tx: 188, ty: 101, th: -1.6, fov: 54 }); W.say(clock.season === 3 ? '水面結了一層薄冰，雨打在上面是另一種聲音。' : '雨一圈一圈落在水上，燈的倒影被拉得很長。'); } },
  { x: 22, y: 75, r: 3.2, label: '看站牌', act: W => W.say('站牌上每一班車都寫 00:00。亭子裡的長椅是乾的。') },
  { x: 41, y: 72.9, r: 1.9, label: '拿起話筒', act: W => { JY.sfx.note(440, .04, .5); setTimeout(() => JY.sfx.note(440, .04, .5), 420); W.say('話筒裡是報時台：「現在時刻，' + twTime() + '。」外面的鐘還是 12:00。'); } },
  { x: 165, y: 73.2, r: 2.8, label: '回收空罐', act: W => { const n = bag.n; if (!n) { W.say('手上沒有空罐。先去販賣機買一罐。'); return; } bag.n = 0; JY.sfx.note(196, .06, .3); W.say('把 ' + n + ' 個空罐分好丟進去。' + (stamp('midnight-bin') ? '回收桶吐出一張小貼紙：「謝謝你，晚安。」' : '回收桶說：「謝謝。」')); } },
  { x: 53.5, y: 73.2, r: 3, when: () => clock.season === 1, label: '冰飲攤', act: W => W.say(pick(['檸檬冰茶，杯子外面全是水珠。', '老闆說：夏天才出來擺，下雨也擺。', '仙草凍，加一點糖水。'])) },
  { x: 37.5, y: 92.6, r: 2.4, label: '看車窗', act: W => W.say('車窗上起了霧，有人用手指畫了一張笑臉。') }
];
for (let k = 0; k < NM; k++) SPOTS.push({ x: mx(k), y: 50.1, r: 1.85, label: '跟販賣機買一罐', act: W => { const n = bag.n + 1; bag.n = n; JY.sfx.note([523.25, 587.33, 659.25, 783.99][k % 4], .05, .4, 'square'); setTimeout(() => JY.sfx.note(98, .08, .22), 380);
  W.say('販賣機說「' + SAY[k % 4] + '」。' + pick(DRINKS) + (stamp('midnight') ? '這是十二點便利站的紀念：一罐熱飲。' : n > 1 ? '手上有 ' + n + ' 個罐子了，喝完記得拿去東邊的回收桶。' : '')); } });

JY.stations = JY.stations || [];
const SN = JY.stations[1] = { id: 'midnight', name: '十二點便利站', plan: Object.assign({}, PL, { zones: ZONES }), U0: BASE + U0, TY, stop: BASE + pu(152),
  hello: '月台上有四十八台販賣機，走近它會醒過來。從兩端繞過去，北邊是不打烊的便利商店。',
  /* 鏡頭不能穿過的實心東西（圖上 x0, x1, y0, y1, 底, 頂） */
  solid: [[15, 183, 50.2, 56, 2.4, 3.2], [15, 183, 52.4, 52.9, -1, 2.3], [S.x0 - .3, S.x1 + .3, S.y0 - 2.6, S.y0, 3.0, 4.7], [S.x0, S.x0 + .5, S.y0, S.y1, -1, 4.3], [S.x1 - .5, S.x1, S.y0, S.y1, -1, 4.3], [S.x0, S.x1, S.y1 - .5, S.y1, -1, 4.3],
    [129, 149, 91, 111, -1, TOP - .1], [12, 32, 71.5, 80.2, 2.5, 3.0]],
  height: (id, x, y) => id === 'roof_stairs' ? stH(y) : id === 'accessible_roof' ? TOP : id === 'rain_jetty' ? JET : id === 'store_floor' ? FL : GND,
  spots: SPOTS };
})();
