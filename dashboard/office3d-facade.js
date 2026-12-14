/* 餘裕之境：大樓外觀＋基地環境（照 Quan 2026-11-10 給的 BD01「完整外觀建模圖」重做）
 *
 * BD01 的規則：概念圖定風格，尺寸圖定幾何、層數、方向和物件位置。
 * 2026-11-10 晚 Quan 看過說「和全方位外觀對照圖不一樣、顏色結構細節密點」，所以外觀風格改照 R01 全方位外觀對照圖：
 * 淺灰石材轉角寬柱與頂帶、成束銅木鰭（南面 5 片一束、東面成對密排）、每層深色樓板帶當陽台＋玻璃欄杆＋花台、
 * 窗後是暖光室內（天花線燈、桌椅、盆栽）、屋頂西側斜光電＋東側大百葉設備屋、牆腳花帶。大小、層高、位置仍照 BD01。
 * 座標直接用 BD01 的公尺數字：X 東、Y 北、Z 上，原點在大樓西南角，大樓 32×24，屋頂 +34.20。
 * 最後整組轉成辦公室場景座標：x = (X−16)·W/32、y = Z·SV、z = −(Y−12)·D/24
 * （南面朝 +z、東面朝 +x，鏡頭從東南方看）。垂直放大 SV 倍讓 Q 版室內放得下；
 * 樹、座椅、路燈這些圓的或有比例的東西另外補償，保持等比例（PS 倍）。
 *
 * 介面：window.OFFICE_FACADE.build(ctx) → { group, env, building, site, setFloorGlow(i,k), setNight(n), tick(t,dt) }
 *   site＝戶外走位資料（可走範圍、障礙、長椅座位、散步點、上下班出入點），場景座標
 *   ctx = { THREE, W, D, renderer }（有 renderer 才做環境反射）
 */
(function () {
'use strict';
const SV = 1.2;                                            // 垂直放大倍率
const LEVELS = [0, 4.8, 9, 13.2, 17.4, 21.6, 25.8, 30, 34.2, 38.4];   // B07 地上八層對齊標高＋9F 廚房層（2026-11 加蓋，同樣 4.2 m 樓高）
const NF = LEVELS.length - 1;   // 地上樓層數
window.YUYU_LEVELS = LEVELS.map(z => z * SV);              // 給 office3d.js 排樓層
const RF = LEVELS[NF];

/* ---------- BD01 數字（括號是圖號） ---------- */
const BD = {
  pvX: [2, 5.5, 9, 12.5], pvY: [2, 6, 10, 14, 18], pvW: 3.1, pvD: 3.4, pvTop: RF + 0.45,   // B06
  mech: { x0: 18.5, x1: 29.5, y0: 4, y1: 20, top: RF + 3.0, fans: [[21, 8.5], [24, 8.5], [27, 8.5], [21, 15.5], [24, 15.5], [27, 15.5]] },   // R01：東半部大百葉設備屋
  // R03 基地平面 T01–T10＋R01 四向圖裡的小喬木、粉花樹：[X, Y, 種類, 種在花槽裡]
  //   big＝大喬木 H7.2／冠 4.4（R03 ①）、young＝前庭小喬木 H6.0／冠 3.2、bloom＝粉花樹 H4.8／冠 3.2
  trees: [
    [24.5, -3.1, 'young', 1], [44, -1, 'big'], [44, 8, 'big'], [44, 17, 'big'], [-10.2, 5.5, 'big'], [-10.2, 15.5, 'big'],   // T01–T06
    [-6.4, 30.6, 'big'], [4, 30.5, 'big', 1], [20.5, 30.5, 'big', 1], [37.2, 31.2, 'big'],                                // T07–T10
    [2, -3.1, 'young', 1], [7, -3.1, 'young', 1], [29.5, -3.1, 'young', 1],                                                 // 前庭花槽
    [-13.2, 1, 'bloom'], [-12.8, 10.5, 'bloom'], [-13.2, 20.5, 'bloom'], [-11.6, 27.6, 'bloom'], [45.2, 25.5, 'bloom'], [12.2, 30.6, 'bloom', 1], [-13.4, 31, 'big'],
  ],
  benches: [[-5, 5, 90], [8, 27.5, 180], [24, 27.5, 180], [8, -1, 0], [26, -1, 0]],
  lamps: [[-2, -4.5], [31, -4.5], [-9.0, 8.5], [-7.2, 24], [7.5, 31], [28.5, 31]],
  pathLights: [[-1, -4.8], [5, -4.8], [10, -4.8], [22, -4.8], [27, -4.8], [33, -4.8], [-5.2, -4.8], [41, 1], [41, 9], [41, 17], [41, 24]],
  bollards: [[12, -5.25], [20, -5.25]],
  bins: [[-6.5, 2, '回收'], [-5.6, 2, '一般']], bike: [-5, 10], art: [-8.2, -1.4], wayfind: [10, -4.5],
  plaza: { x: -8.2, y: -1.4, r: 2.4 },                                                   // R03：雕塑在西南角的圓形小廣場
  gardenPath: [[-8.2, 1], [-8.1, 5], [-7.7, 10], [-7.6, 15], [-6.8, 19.6]],             // 西側花園彎曲步道
};

/* 固定亂數：每次開都長得一樣 */
function rng(seed) { return () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

function build(ctx) {
  const T = ctx.THREE, W = ctx.W || 34, D = ctx.D || 22, R = ctx.renderer || null;
  const sx = W / 32, sz = D / 24, PS = 1.1;
  const ANI = R ? Math.min(8, R.capabilities.getMaxAnisotropy()) : 4;

  /* ===================== 貼圖（全部用程式畫，不靠外部檔） ===================== */
  function ctex(w, h, draw, rep) {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
    const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = ANI;
    if (rep) t.repeat.set(1 / rep, 1 / rep);
    return t;
  }
  const speck = (x, w, h, r, n, lo, hi, a0, a1, sz2 = 1) => { for (let i = 0; i < n; i++) { const v = lo + r() * (hi - lo) | 0; x.fillStyle = `rgba(${v},${v},${v},${a0 + r() * (a1 - a0)})`; const s = r() < 0.08 ? sz2 + 1 : sz2; x.fillRect(r() * w, r() * h, s, s); } };
  const pavingTex = (seed, n, grout, rep, warm) => ctex(512, 512, (x, w, h) => {
    const r = rng(seed); x.fillStyle = '#f2f0ea'; x.fillRect(0, 0, w, h);
    const s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = 228 + r() * 24 | 0; x.fillStyle = `rgb(${v},${v - 2},${v - (warm ? 10 : 5)})`; x.fillRect(i * s, j * s, s, s); }
    speck(x, w, h, r, 9000, 150, 255, 0.05, 0.22);
    x.fillStyle = grout; for (let i = 0; i <= n; i++) { x.fillRect(i * s - 1.5, 0, 3, h); x.fillRect(0, i * s - 1.5, w, 3); }
  }, rep);
  // 葉叢紋理（2026-11-19）：一團團葉簇不再是光滑的球，表面是幾百片交疊的小葉子（亮面、暗縫、葉脈），凹凸跟著走
  const foliageTex = (bump) => ctex(256, 256, (x, w, h) => {
    const r = rng(bump ? 71 : 70); x.fillStyle = bump ? '#202020' : '#7c7c7c'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 520; i++) {
      const cx = r() * w, cy = r() * h, L = 9 + r() * 9, a = r() * 6.28, v = bump ? 120 + r() * 135 | 0 : 150 + r() * 105 | 0;
      for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) {
        x.save(); x.translate(cx + ox, cy + oy); x.rotate(a);
        x.fillStyle = `rgb(${v},${v},${v})`; x.beginPath(); x.ellipse(0, 0, L, L * 0.42, 0, 0, 6.283); x.fill();
        x.strokeStyle = `rgba(0,0,0,${bump ? 0.5 : 0.22})`; x.lineWidth = 1.2; x.stroke();
        x.strokeStyle = `rgba(255,255,255,${bump ? 0 : 0.18})`; x.lineWidth = 0.8; x.beginPath(); x.moveTo(-L * 0.8, 0); x.lineTo(L * 0.8, 0); x.stroke();
        x.restore();
      }
    }
  }, 1);
  const FOL = { map: foliageTex(false), bump: foliageTex(true) };
  const TX = {
    paving: pavingTex(11, 4, 'rgba(120,114,100,.42)', 2.4),           // 0.6 m 方磚
    path: pavingTex(12, 8, 'rgba(130,112,86,.38)', 2.4, true),        // 0.3 m 暖色步道磚
    walk: pavingTex(13, 6, 'rgba(110,108,100,.45)', 2.4),             // 人行道 0.4 m 磚
    deck: pavingTex(14, 3, 'rgba(110,112,104,.35)', 3),               // 屋頂防水層分格
    asphalt: ctex(512, 512, (x, w, h) => { const r = rng(5); x.fillStyle = '#c4c4c4'; x.fillRect(0, 0, w, h); speck(x, w, h, r, 16000, 110, 255, 0.25, 0.6, 1); }, 5),
    lawn: ctex(512, 512, (x, w, h) => {
      const r = rng(9); x.fillStyle = '#e4eedb'; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? 'rgba(255,255,255,.12)' : 'rgba(20,60,10,.07)'; x.fillRect(0, i * h / 4, w, h / 4); }   // 割草條紋
      for (let i = 0; i < 16000; i++) { const g = 130 + r() * 110 | 0; x.fillStyle = `rgba(${g * 0.62 | 0},${g},${g * 0.45 | 0},${0.18 + r() * 0.3})`; x.fillRect(r() * w, r() * h, 1, 2 + r() * 3); }
    }, 8),
    stone: ctex(512, 512, (x, w, h) => {
      const r = rng(3); x.fillStyle = '#ececec'; x.fillRect(0, 0, w, h); speck(x, w, h, r, 26000, 150, 255, 0.25, 0.65, 1);
      x.strokeStyle = 'rgba(255,255,255,.22)'; x.lineWidth = 1.5; for (let i = 0; i < 7; i++) { x.beginPath(); let px = r() * w, py = r() * h; x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (r() - 0.5) * 120; py += (r() - 0.5) * 120; x.lineTo(px, py); } x.stroke(); }
    }, 2),
    brushed: ctex(256, 256, (x, w, h) => { const r = rng(7); x.fillStyle = '#dadada'; x.fillRect(0, 0, w, h); for (let i = 0; i < 520; i++) { const v = 175 + r() * 80 | 0; x.fillStyle = `rgba(${v},${v},${v},${0.2 + r() * 0.4})`; x.fillRect(r() * w, 0, 1 + r() * 1.6, h); } }, 1),
    wood: ctex(512, 128, (x, w, h) => {
      const r = rng(21); x.fillStyle = '#e8d2b4'; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 70; i++) { const y = r() * h, a = 0.08 + r() * 0.2; x.strokeStyle = `rgba(120,80,40,${a})`; x.lineWidth = 0.6 + r() * 1.8; x.beginPath(); x.moveTo(0, y); for (let k = 1; k <= 8; k++) x.lineTo(k * w / 8, y + Math.sin(k * 1.3 + i) * 2.5); x.stroke(); }
    }),
    pv: ctex(256, 256, (x, w, h) => {
      const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#2f5a94'); g.addColorStop(0.45, '#1a335f'); g.addColorStop(1, '#284c82'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.fillStyle = 'rgba(190,210,240,.5)'; for (let i = 0; i <= 12; i++) x.fillRect(i * w / 12 - 0.5, 0, 1, h); for (let j = 0; j <= 16; j++) x.fillRect(0, j * h / 16 - 0.5, w, 1);
      x.fillStyle = '#c9cfd6'; x.fillRect(w / 2 - 2, 0, 4, h); x.fillRect(0, h / 2 - 2, w, 4);
    }),
    // 室內：16 m 一張，天花兩排線燈、暖色牆、桌椅螢幕、盆栽（從外面看玻璃後面亮著，R01 的暖光室內）
    interior: ctex(1024, 256, (x, w, h) => {
      const r = rng(61), cl = h * 0.24;
      let g = x.createLinearGradient(0, 0, 0, cl); g.addColorStop(0, '#fff4e2'); g.addColorStop(1, '#f3dfbf'); x.fillStyle = g; x.fillRect(0, 0, w, cl);
      x.fillStyle = 'rgba(255,253,246,1)';
      for (let row = 0; row < 2; row++) for (let i = 0; i < 18; i++) { const cx = i * 58 + r() * 12, y0 = h * (row ? 0.13 : 0.045), y1 = y0 + h * 0.03, k = row ? 10 : 6; x.beginPath(); x.moveTo(cx, y0); x.lineTo(cx + 40, y0); x.lineTo(cx + 40 - k, y1); x.lineTo(cx - k, y1); x.fill(); }
      g = x.createLinearGradient(0, cl, 0, h); g.addColorStop(0, '#f6dfb6'); g.addColorStop(0.45, '#e7c08a'); g.addColorStop(1, '#a87d50'); x.fillStyle = g; x.fillRect(0, cl, w, h - cl);
      x.fillStyle = 'rgba(120,78,36,.35)'; x.fillRect(0, cl, w, 4);
      for (let i = 0; i < 5; i++) { const px = i * 205 + 60 + r() * 60; x.fillStyle = 'rgba(160,104,52,.28)'; x.fillRect(px, cl, 16, h - cl); }   // 室內柱
      for (let i = 0; i < 9; i++) { const px = r() * w, pw = 60 + r() * 90; x.fillStyle = 'rgba(176,118,62,.22)'; for (let k = 0; k < pw; k += 7) x.fillRect(px + k, cl + 8, 3, h * 0.36); }   // 木格柵牆
      for (let i = 0; i < 26; i++) {
        const dx = r() * w, dw = 52 + r() * 70, ty = h * (0.62 + r() * 0.05);
        if (r() < 0.75) { x.fillStyle = 'rgba(38,38,44,.92)'; x.fillRect(dx + dw * 0.25, ty - 21, 24, 17); x.fillRect(dx + dw * 0.25 + 10, ty - 5, 4, 5); }   // 螢幕
        x.fillStyle = 'rgba(92,66,46,.92)'; x.fillRect(dx, ty, dw, 5); x.fillRect(dx + 4, ty + 5, 3, h - ty); x.fillRect(dx + dw - 7, ty + 5, 3, h - ty);   // 桌
        x.fillStyle = 'rgba(52,48,50,.93)'; x.beginPath(); x.ellipse(dx + dw * (0.3 + r() * 0.4), ty + 20, 12, 19, 0, 0, Math.PI * 2); x.fill();   // 椅背
      }
      for (let i = 0; i < 7; i++) {   // 室內盆栽
        const px = r() * w, py = h * 0.78; x.fillStyle = 'rgba(120,96,70,.95)'; x.fillRect(px - 9, py, 18, h - py);
        for (let k = 0; k < 7; k++) { x.fillStyle = k % 2 ? 'rgba(84,128,62,.95)' : 'rgba(112,156,80,.95)'; x.beginPath(); x.arc(px + (r() - 0.5) * 26, py - 8 - r() * 34, 9 + r() * 7, 0, Math.PI * 2); x.fill(); }
      }
    }),
    // 銅木鰭：直向木紋＋金屬拉絲
    finWood: ctex(256, 256, (x, w, h) => {
      const r = rng(23); x.fillStyle = '#f4e1c2'; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 160; i++) { const px = r() * w, a = 0.06 + r() * 0.22, lw = 1 + r() * 3.5; x.fillStyle = r() < 0.75 ? `rgba(140,86,34,${a})` : `rgba(255,246,222,${a + 0.1})`; x.fillRect(px, 0, lw, h); }
    }, 1),
    // 石材外框板：1.2 m 一塊，留細縫
    stoneP: ctex(512, 512, (x, w, h) => {
      const r = rng(4); x.fillStyle = '#efeeea'; x.fillRect(0, 0, w, h); speck(x, w, h, r, 24000, 150, 255, 0.18, 0.5, 1);
      x.fillStyle = 'rgba(50,50,48,.42)'; x.fillRect(0, 0, w, 4); x.fillRect(0, 0, 4, h);
    }, 1.2),
    // 地下剖面用：土層（表土→黏土→砂礫→岩盤，水平分層、石塊、根）、混凝土、警示斑馬帶、紙箱
    earth: ctex(512, 1024, (x, w, h) => {
      const r = rng(17), bands = [[0, '#5b4634'], [0.06, '#7a5b3f'], [0.22, '#8d6c4b'], [0.45, '#a38867'], [0.62, '#8f8274'], [0.8, '#6f6a64'], [1, '#5f5b57']];
      const g = x.createLinearGradient(0, 0, 0, h); bands.forEach(([k, c]) => g.addColorStop(k, c)); x.fillStyle = g; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 40; i++) { const y = r() * h, a = 0.05 + r() * 0.1; x.strokeStyle = `rgba(40,28,18,${a})`; x.lineWidth = 2 + r() * 6; x.beginPath(); x.moveTo(0, y); for (let k = 1; k <= 8; k++) x.lineTo(k * w / 8, y + (r() - 0.5) * 14); x.stroke(); }
      speck(x, w, h, r, 30000, 40, 200, 0.12, 0.4, 1);
      for (let i = 0; i < 260; i++) { const y = h * (0.4 + r() * 0.6), rr = 2 + r() * (y / h) * 9; { const v = 120 + r() * 70 | 0; x.fillStyle = `rgba(${v},${v - 6},${v - 14},.8)`; } x.beginPath(); x.ellipse(r() * w, y, rr * 1.4, rr, r() * 3, 0, 7); x.fill(); }
      x.strokeStyle = 'rgba(60,40,24,.5)'; for (let i = 0; i < 40; i++) { let px = r() * w, py = 0; x.lineWidth = 0.6 + r() * 1.4; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (r() - 0.5) * 18; py += 8 + r() * 22; x.lineTo(px, py); } x.stroke(); }
    }),
    conc: ctex(512, 512, (x, w, h) => {
      const r = rng(29); x.fillStyle = '#c9c6bf'; x.fillRect(0, 0, w, h); speck(x, w, h, r, 26000, 120, 240, 0.08, 0.3, 1);
      for (let i = 0; i < 18; i++) { const g = x.createRadialGradient(r() * w, r() * h, 2, r() * w, r() * h, 60 + r() * 90); g.addColorStop(0, 'rgba(90,86,80,.10)'); g.addColorStop(1, 'rgba(90,86,80,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }
      x.fillStyle = 'rgba(80,78,72,.35)'; [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]].forEach(([a, b]) => { x.beginPath(); x.arc(a * w, b * h, 5, 0, 7); x.fill(); });   // 模板螺栓孔
    }, 2.4),
    hazard: ctex(256, 256, (x, w, h) => { x.fillStyle = '#f0c232'; x.fillRect(0, 0, w, h); x.fillStyle = '#26262a'; for (let i = -4; i < 8; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64 + 32, 0); x.lineTo(i * 64 + 32 + h, h); x.lineTo(i * 64 + h, h); x.fill(); } }, 0.5),
    carton: ctex(256, 256, (x, w, h) => { const r = rng(37); x.fillStyle = '#c99d66'; x.fillRect(0, 0, w, h); speck(x, w, h, r, 4000, 90, 200, 0.08, 0.2, 1); x.fillStyle = 'rgba(214,190,140,.9)'; x.fillRect(0, h * 0.46, w, h * 0.08); x.fillStyle = 'rgba(70,50,30,.35)'; x.fillRect(w * 0.1, h * 0.7, w * 0.3, 6); x.fillRect(w * 0.1, h * 0.76, w * 0.22, 6); }, 0.6),
    glow: ctex(128, 128, (x, w, h) => { const g = x.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }),
  };
  TX.earth.repeat.set(1 / 12, 1 / 10.4); TX.earth.offset.set(0, 1); TX.pv.wrapS = TX.pv.wrapT = T.ClampToEdgeWrapping; TX.glow.wrapS = TX.glow.wrapT = T.ClampToEdgeWrapping;
  TX.wood.repeat.set(1, 1); TX.interior.wrapT = T.ClampToEdgeWrapping; TX.interior.repeat.set(1, 1);

  /* ===================== 環境反射：一個簡單的天空球，給玻璃和金屬反射 ===================== */
  let envTex = null;
  if (R && T.PMREMGenerator) {
    try {
      const s = new T.Scene(), g = new T.SphereGeometry(50, 48, 24), p = g.attributes.position, col = [];
      const top = new T.Color(0x6f9ed8), hor = new T.Color(0xf6e8d2), gnd = new T.Color(0x7d8379), c = new T.Color();
      for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 50; if (y > 0) c.copy(hor).lerp(top, Math.pow(y, 0.55)); else c.copy(hor).lerp(gnd, Math.min(1, -y * 5)); col.push(c.r, c.g, c.b); }
      g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
      s.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide })));
      const sun = new T.Mesh(new T.SphereGeometry(5, 16, 8), new T.MeshBasicMaterial({ color: 0xfff0d6 })); sun.position.set(-28, 30, 22); s.add(sun);
      const pm = new T.PMREMGenerator(R); envTex = pm.fromScene(s, 0.03).texture; pm.dispose(); g.dispose();
    } catch (e) { envTex = null; }
  }

  /* ===================== 材質（B13 色號、粗糙度、金屬度） ===================== */
  const MS = (o, refl) => new T.MeshStandardMaterial(Object.assign(refl && envTex ? { envMap: envTex, envMapIntensity: refl } : {}, o));
  const M = {
    frame: MS({ color: 0x38423f, roughness: 0.48, metalness: 0.65 }, 1),                 // 框架：黑灰霧面金屬
    fin: MS({ color: 0xd6a566, roughness: 0.38, metalness: 0.22, map: TX.finWood }, 0.7),  // 銅木鰭：暖金木色（R01 Bronze Fins）
    stoneF: MS({ color: 0xaeaca5, roughness: 0.84, map: TX.stoneP }, 0.15),               // 石材外框：轉角柱、頂帶、招牌牆
    slab: MS({ color: 0x4b504f, roughness: 0.55, metalness: 0.35 }, 0.6),                // 樓板外緣帶、雨棚
    mull: MS({ color: 0x343939, roughness: 0.45, metalness: 0.5 }, 0.6),                 // 窗框、扶手、立柱
    balGlass: new T.MeshStandardMaterial({ color: 0xe2efea, transparent: true, opacity: 0.26, roughness: 0.08, metalness: 0.1, envMap: envTex, envMapIntensity: 1.2, depthWrite: false, side: T.DoubleSide }),
    bronze: MS({ color: 0xa8824f, roughness: 0.36, metalness: 0.7, map: TX.brushed }, 1), // 雨棚、女兒牆蓋、門把
    bronze2: MS({ color: 0xb08a50, roughness: 0.3, metalness: 0.75, side: T.DoubleSide }, 1),   // 雕塑
    charcoal: MS({ color: 0x4a514d, roughness: 0.8, metalness: 0.05, map: TX.stone }, 0.25),   // 轉角石柱、基座、女兒牆、擋牆
    stone: MS({ color: 0x929a8d, roughness: 0.9, map: TX.stone }),                       // 招牌牆、雕塑底座
    deck: MS({ color: 0xbfc2b9, roughness: 0.95, map: TX.deck }),
    planter: MS({ color: 0x555c58, roughness: 0.85, map: TX.stone }),
    pv: MS({ color: 0xffffff, roughness: 0.22, metalness: 0.4, map: TX.pv }, 1),
    alu: MS({ color: 0xc8cdce, roughness: 0.32, metalness: 0.85 }, 1),
    louver: MS({ color: 0x6e7673, roughness: 0.5, metalness: 0.5 }, 0.8),
    dark: MS({ color: 0x23282a, roughness: 0.7, metalness: 0.3 }, 0.4),
    wood: MS({ color: 0xb28a58, roughness: 0.8, map: TX.wood }),
    soffit: MS({ color: 0xe0ac6a, roughness: 0.7, map: TX.wood, emissive: 0xffb466, emissiveIntensity: 0.15 }),   // 雨棚底暖木
    metal: MS({ color: 0x3a4840, roughness: 0.5, metalness: 0.55 }, 0.8),
    door: MS({ color: 0x5a645f, roughness: 0.55, metalness: 0.35 }, 0.6),
    paving: MS({ color: 0xdedbd2, roughness: 0.92, map: TX.paving }),
    path: MS({ color: 0xe6dbc6, roughness: 0.9, map: TX.path }),
    walk: MS({ color: 0xd2cfc5, roughness: 0.92, map: TX.walk }),
    curb: MS({ color: 0xb4b6ae, roughness: 0.9, map: TX.stone }),
    asphalt: MS({ color: 0x7a8380, roughness: 0.96, map: TX.asphalt }),
    paint: MS({ color: 0xf0efe8, roughness: 0.7 }),
    tactile: MS({ color: 0xe2b43c, roughness: 0.7 }),
    lawn: MS({ color: 0x9cc477, roughness: 1, map: TX.lawn }),
    soil: MS({ color: 0x6e5a48, roughness: 1, map: TX.stone }),
    pebble: MS({ color: 0xa4aaa8, roughness: 0.85, map: TX.stone }),
    plinth: MS({ color: 0x5c625e, roughness: 0.9, map: TX.stone }),
    trunk: MS({ color: 0x6e5440, roughness: 0.9 }),
    leafD: MS({ color: 0x4a7330, roughness: 0.85 }),                                      // 植栽：深中淺三層綠（R03 是新綠帶黃，比之前鮮）
    leafM: MS({ color: 0x6c9638, roughness: 0.85 }),
    leafL: MS({ color: 0xa3c457, roughness: 0.85 }),
    leafT: MS({ color: 0x86b23e, roughness: 0.82 }), leafS: MS({ color: 0x3d6328, roughness: 0.9 }),   // 樹冠受光面、內側陰影
    bloomA: MS({ color: 0xf2b4c8, roughness: 0.8 }), bloomB: MS({ color: 0xe48aac, roughness: 0.8 }), bloomC: MS({ color: 0xf9d9e3, roughness: 0.8 }),   // 粉花樹
    binG: MS({ color: 0x5f8c3c, roughness: 0.7 }), binK: MS({ color: 0x4a4d4b, roughness: 0.7 }),   // 分類桶前板：回收綠、一般灰（R03 ⑥）
    leafV: MS({ color: 0x4f8f3a, roughness: 0.8 }), leafW: MS({ color: 0x7db552, roughness: 0.8 }),   // 陽台、屋頂綠帶：比基地樹鮮一點
    fPink: MS({ color: 0xec9bb8, roughness: 0.8 }), fLav: MS({ color: 0xa88fda, roughness: 0.8 }),
    fWhite: MS({ color: 0xf5f1e6, roughness: 0.8 }), fYel: MS({ color: 0xf1c75b, roughness: 0.8 }),
    lamp: MS({ color: 0xfff4de, emissive: 0xffc489, emissiveIntensity: 0.2, roughness: 0.4 }),     // 路燈 3500K
    pathLamp: MS({ color: 0xfff0d8, emissive: 0xffb46b, emissiveIntensity: 0.2, roughness: 0.4 }), // 步道燈 3000K
    strip: MS({ color: 0xfff4de, emissive: 0xffc489, emissiveIntensity: 0.3, roughness: 0.4 }),    // 雨棚線性燈
  };
  FOL.map.repeat.set(2, 2); FOL.bump.repeat.set(2, 2); FOL.bump.colorSpace = T.NoColorSpace;
  ['leafD', 'leafM', 'leafL', 'leafT', 'leafS', 'leafV', 'leafW', 'bloomA', 'bloomB', 'bloomC'].forEach(k => { const m = M[k]; m.map = FOL.map; m.bumpMap = FOL.bump; m.bumpScale = 4; m.roughness = 0.72; m.color.multiplyScalar(1.18); m.needsUpdate = true; });
  M.finB = MS({ color: 0xc08a50, roughness: 0.42, metalness: 0.18, map: TX.finWood }, 0.6);
  M.finC = MS({ color: 0xe2b77c, roughness: 0.36, metalness: 0.2, map: TX.finWood }, 0.7);
  // 外層玻璃：低鐵 Low-E 玻璃的天空反射，上亮下暗的漸層，蓋在暖光室內圖外面
  TX.sheen = ctex(64, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(150,150,150,1)'); g.addColorStop(1, 'rgba(60,60,60,1)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
  M.sheen = new T.MeshStandardMaterial({ color: 0x9fb2c0, alphaMap: TX.sheen, transparent: true, opacity: 0.32, roughness: 0.04, metalness: 1, envMap: envTex, envMapIntensity: 1.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 });
  Object.assign(M, {
    // 地下剖面（照圖紙 B1／B2）：土層、結構斷面、清水模、環氧樹脂地坪、車、管線、設備
    earth: MS({ color: 0xffffff, roughness: 1, map: TX.earth }),
    cutC: MS({ color: 0xa9a59c, roughness: 0.95, map: TX.conc }),
    conc: MS({ color: 0xd4d1ca, roughness: 0.9, map: TX.conc }),
    concW: MS({ color: 0xc4c0b7, roughness: 0.9, map: TX.conc, emissive: 0xffe8c8, emissiveIntensity: 0.03, emissiveMap: TX.conc }),
    concI: MS({ color: 0xa9a69f, roughness: 0.9, map: TX.conc, emissive: 0xffe8c8, emissiveIntensity: 0.02 }),
    concF: MS({ color: 0xb9b6ae, roughness: 0.55, map: TX.conc }, 0.3),
    epoxy: MS({ color: 0x8d9a92, roughness: 0.35, metalness: 0.05 }, 0.5),           // 停車場環氧樹脂地坪：灰綠、半光
    epoxyG: MS({ color: 0x9aa79e, roughness: 0.35 }, 0.5),
    ledI: MS({ color: 0xffffff, emissive: 0xfff3e0, emissiveIntensity: 1.6, roughness: 0.4 }),
    hazard: MS({ color: 0xffffff, roughness: 0.6, map: TX.hazard }),
    carW: MS({ color: 0xf2f2ef, roughness: 0.22, metalness: 0.35 }, 1.4), carS: MS({ color: 0xa9aeb2, roughness: 0.25, metalness: 0.8 }, 1.4), carK: MS({ color: 0x3a3f46, roughness: 0.25, metalness: 0.6 }, 1.4),
    carGlass: MS({ color: 0x1d252c, roughness: 0.05, metalness: 0.9 }, 1.6),
    tire: MS({ color: 0x1f1f21, roughness: 0.85 }),
    lampW: MS({ color: 0xffffff, emissive: 0xfff6e8, emissiveIntensity: 0.8 }), lampR: MS({ color: 0xc0262e, emissive: 0xd0202a, emissiveIntensity: 0.7 }),
    rack: MS({ color: 0x3f6f9a, roughness: 0.45, metalness: 0.6 }, 0.6), rackS: MS({ color: 0xe08a2c, roughness: 0.5, metalness: 0.5 }, 0.5),
    box: MS({ color: 0xffffff, roughness: 0.85, map: TX.carton }), box2: MS({ color: 0xe8dccb, roughness: 0.85, map: TX.carton }),
    pipeC: MS({ color: 0x2fb9c9, roughness: 0.35, metalness: 0.4 }, 0.8), pipeO: MS({ color: 0xe2963a, roughness: 0.4, metalness: 0.4 }, 0.6),
    steel: MS({ color: 0xd8dcdf, roughness: 0.18, metalness: 0.95, map: TX.brushed }, 1.5), steelB: MS({ color: 0xb6bbbf, roughness: 0.25, metalness: 0.9 }, 1.2),
    pumpB: MS({ color: 0x2257b8, roughness: 0.3, metalness: 0.4 }, 0.8), motor: MS({ color: 0x1a3e86, roughness: 0.4, metalness: 0.5 }, 0.6),
    valve: MS({ color: 0x9a1f24, roughness: 0.4, metalness: 0.3 }), valveR: MS({ color: 0xc8302f, roughness: 0.4, metalness: 0.3 }),
    cab: MS({ color: 0xc9ccc8, roughness: 0.45, metalness: 0.4 }, 0.6), cabP: MS({ color: 0x2b3135, roughness: 0.2, metalness: 0.2, emissive: 0x3a8fd0, emissiveIntensity: 0.4 }),
    ledG: MS({ color: 0x40ff80, emissive: 0x30ff70, emissiveIntensity: 1.5 }), ledR: MS({ color: 0xff4040, emissive: 0xff3030, emissiveIntensity: 1.5 }),
  });
  const REFL = ['frame', 'fin', 'finB', 'finC', 'bronze', 'bronze2', 'pv', 'alu', 'louver', 'metal', 'door', 'slab', 'mull', 'stoneF'];
  // 窗：每層一個材質，貼暖光室內圖並自己發光；晚上、有人的樓層更亮（不透明，全棟只看外觀）
  const glassMats = LEVELS.slice(0, NF).map(() => new T.MeshStandardMaterial({
    color: 0x5a524a, map: TX.interior, emissive: 0xffdcb0, emissiveMap: TX.interior, emissiveIntensity: 0.6, roughness: 0.14, metalness: 0.1, envMap: envTex, envMapIntensity: 0.45,
  }));
  glassMats.forEach(m => (m.userData.k = 0.3));
  const poolMat = new T.MeshBasicMaterial({ map: TX.glow, color: 0xffd3a0, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending });

  /* ===================== 幾何累加器：同材質合併成一個網格 ===================== */
  const acc = new Map(); let TG = 'b';   // b＝大樓、e＝基地環境
  const bucket = m => { const k = TG + '|' + m; let o = acc.get(k); if (!o) acc.set(k, o = { p: [], n: [], u: [] }); return o; };
  const _a = new T.Vector3(), _b = new T.Vector3(), _c = new T.Vector3();
  // 四邊形：a→b→c→d 從外面看是逆時針；貼圖座標照公尺投影（地面用 XY，牆面用水平＋高度）
  function quad(m, a, b, c, d, uvs) {
    _a.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); _b.set(c[0] - a[0], c[1] - a[1], c[2] - a[2]); _c.crossVectors(_a, _b).normalize();
    const nx = _c.x, ny = _c.y, nz = _c.z, ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz);
    const uv = q => az >= ax && az >= ay ? [q[0], q[1]] : ay >= ax ? [ny < 0 ? q[0] : -q[0], q[2]] : [nx > 0 ? q[1] : -q[1], q[2]];
    const o = bucket(m), pts = [a, b, c, a, c, d], U = uvs ? [uvs[0], uvs[1], uvs[2], uvs[0], uvs[2], uvs[3]] : null;
    pts.forEach((q, i) => { o.p.push(q[0], q[1], q[2]); o.n.push(nx, ny, nz); const t = U ? U[i] : uv(q); o.u.push(t[0], t[1]); });
  }
  function box(m, x0, x1, y0, y1, z0, z1, skip = '') {
    if (!skip.includes('t')) quad(m, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]);
    if (!skip.includes('b')) quad(m, [x0, y1, z0], [x1, y1, z0], [x1, y0, z0], [x0, y0, z0]);
    if (!skip.includes('s')) quad(m, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]);
    if (!skip.includes('n')) quad(m, [x1, y1, z0], [x0, y1, z0], [x0, y1, z1], [x1, y1, z1]);
    if (!skip.includes('e')) quad(m, [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]);
    if (!skip.includes('w')) quad(m, [x0, y1, z0], [x0, y0, z0], [x0, y0, z1], [x0, y1, z1]);
  }
  const flat = (m, x0, x1, y0, y1, z) => quad(m, [x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]);
  function addGeo(m, geo, mtx) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone(); if (mtx) g.applyMatrix4(mtx);
    const o = bucket(m), P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv;
    for (let i = 0; i < P.count; i++) { o.p.push(P.getX(i), P.getY(i), P.getZ(i)); o.n.push(N.getX(i), N.getY(i), N.getZ(i)); if (U) o.u.push(U.getX(i), U.getY(i)); else o.u.push(0, 0); }
    g.dispose();
  }
  // 物件矩陣：底部中心在 (X,Y,Z)、繞 Z 軸轉 deg 度；抵銷整組的不等比縮放，物件本身等比放大 PS 倍
  const I4 = new T.Matrix4();
  const PM = (X, Y, Z = 0, deg = 0) => new T.Matrix4().makeTranslation(X, Y, Z).multiply(new T.Matrix4().makeScale(PS / sx, PS / sz, PS / SV)).multiply(new T.Matrix4().makeRotationZ(deg * Math.PI / 180));
  const L4 = (x, y, z) => new T.Matrix4().makeTranslation(x, y, z);
  const pbox = (m, Mx, cx, cy, z0, dx, dy, dz) => addGeo(m, new T.BoxGeometry(dx, dy, dz), Mx.clone().multiply(L4(cx, cy, z0 + dz / 2)));
  function pcyl(m, Mx, cx, cy, z0, r0, r1, h, seg = 14, open = false) { const g = new T.CylinderGeometry(r1, r0, h, seg, 1, open); g.rotateX(Math.PI / 2); g.translate(cx, cy, z0 + h / 2); addGeo(m, g, Mx); g.dispose(); }
  const _up = new T.Vector3(0, 1, 0);
  function pseg(m, Mx, p0, p1, r0, r1, seg = 7) {   // 兩點之間的圓柱（樹幹、分枝）
    const d = new T.Vector3().subVectors(p1, p0), L = d.length(); const g = new T.CylinderGeometry(r1, r0, L, seg);
    g.translate(0, L / 2, 0); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(_up, d.normalize())); g.translate(p0.x, p0.y, p0.z); addGeo(m, g, Mx); g.dispose();
  }
  // 一團葉子：凹凸的二十面體，法線朝外讓邊緣柔和
  function lump(r, seed, det = 1, squash = 0.9) {
    if (ctx.lite && det >= 1 && r < 0.35) det = 0;   // 手機 lite（LOD）：小團地被、灌木、花用 20 面，大樹冠照舊 80 面
    const g = new T.IcosahedronGeometry(r, det), p = g.attributes.position, n = g.attributes.normal, rr = rng(seed), cache = new Map();
    for (let i = 0; i < p.count; i++) {
      const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), key = Math.round(X * 997) + ',' + Math.round(Y * 997) + ',' + Math.round(Z * 997);
      let k = cache.get(key); if (k == null) { k = 0.84 + rr() * 0.3; cache.set(key, k); }
      p.setXYZ(i, X * k, Y * k, Z * k * squash); const l = Math.hypot(X, Y, Z) || 1; n.setXYZ(i, X / l, Y / l, Z / l);
    }
    return g;
  }
  const lumpAt = (m, Mx, x, y, z, r, seed, det = 1, squash = 0.9) => { const g = lump(r, seed, det, squash); g.translate(x, y, z); addGeo(m, g, Mx); g.dispose(); };

  const group = new T.Group(), building = new T.Group(), env = new T.Group();
  group.name = 'yuyu-facade'; group.add(env, building);
  // BD01 座標 → 場景座標
  group.rotation.x = -Math.PI / 2; group.scale.set(sx, sz, SV); group.position.set(-16 * sx, 0, 12 * sz);

  /* ===================== 大樓（照 R01 全方位外觀對照圖：石材外框、成束銅木鰭、每層陽台花台、暖光室內） ===================== */
  TG = 'b';
  const Lv = LEVELS, OUT = 0.8, CW = 1.2, PAR = RF + 1.0;   // 陽台外突、轉角石柱每面寬、女兒牆頂
  // 四個立面共用「沿面 t、往外 o、高度 z」：從外面看 t 由左往右
  const FACES = {
    S: { L: 32, P: (t, o, z) => [t, -o, z], A: (t0, t1, o0, o1) => [t0, t1, -o1, -o0], in: 'n', ends: 'ew' },
    E: { L: 24, P: (t, o, z) => [32 + o, t, z], A: (t0, t1, o0, o1) => [32 + o0, 32 + o1, t0, t1], in: 'w', ends: 'sn' },
    N: { L: 32, P: (t, o, z) => [32 - t, 24 + o, z], A: (t0, t1, o0, o1) => [32 - t1, 32 - t0, 24 + o0, 24 + o1], in: 's', ends: 'ew' },
    W: { L: 24, P: (t, o, z) => [-o, 24 - t, z], A: (t0, t1, o0, o1) => [-o1, -o0, 24 - t1, 24 - t0], in: 'e', ends: 'sn' },
  };
  const fbox = (m, F, t0, t1, o0, o1, z0, z1, skip = '') => { const [x0, x1, y0, y1] = F.A(t0, t1, o0, o1); box(m, x0, x1, y0, y1, z0, z1, skip.replace('i', F.in).replace('a', F.ends)); };
  const fquad = (m, F, t0, t1, o, z0, z1, uv) => quad(m, F.P(t0, o, z0), F.P(t1, o, z0), F.P(t1, o, z1), F.P(t0, o, z1), uv);
  // 銅木鰭束 [沿面位置, 片數, 0＝落地／1＝二樓起]；南面主立面 5 片一束，北、西 3 片，東面成對密排（R01 四向圖）
  // 2026-11-18 照圖紙：鰭改成「木格柵屏」，細木條密排（每條寬 0.08、間距 0.19），南面一屏 9 條、北面 5 條、東西 3 條
  const SPEC = {
    S: [[4.5, 9, 0], [12.4, 9, 1], [19.6, 9, 1], [24.8, 7, 1], [28.4, 9, 0]],
    E: [2.6, 5.4, 8.2, 11, 13.8, 16.6, 19.4, 22.2].map(t => [t, 3, 0]),
    N: [[3.6, 5, 0], [8, 5, 0], [16, 5, 0], [21.5, 5, 0], [27.4, 5, 0]],
    W: [2, 6, 10, 14, 18, 22].map(t => [t, 3, 0]),
  };
  // 西面（R01 SW 圖）：每 4 m 一根石材壁柱突出到陽台外緣，柱和柱中間一對銅鰭，整面是深格子
  const PIL = { W: [4, 8, 12, 16, 20] }, PW = 0.27;
  const FG = 0.19, finSpan = ([tc, n]) => [tc - (n - 1) * FG / 2 - 0.1, tc + (n - 1) * FG / 2 + 0.1];
  // ---- 玻璃：貼暖光室內圖（天花線燈、桌椅、盆栽），從外面看得到裡面亮著；1F 主入口、北面實牆處切開 ----
  for (const [k, F] of Object.entries(FACES)) {
    for (let f = 0; f < NF; f++) {
      // 貼圖橫向週期：辦公樓層 7 m 三組座位、1F 大廳 24 m（鏡射一組）
      const m = 'glass' + f, z0 = f ? Lv[f] + 0.25 : 0.12, z1 = Lv[f + 1] - 0.25, v = z => (z - z0) / (z1 - z0), U = f ? 7 : 24;
      const gq = (a, b, za, zb) => { fquad(m, F, a, b, 0, za, zb, [[a / U, v(za)], [b / U, v(za)], [b / U, v(zb)], [a / U, v(zb)]]); fquad('sheen', F, a, b, 0.02, za, zb, [[a / 9, za / 30], [b / 9, za / 30], [b / 9, zb / 30], [a / 9, zb / 30]]); };   // 外層反光玻璃
      if (f === 0 && k === 'S') { gq(0, 15, z0, z1); gq(17, 32, z0, z1); gq(15, 17, 3.28, z1); gq(15, 17, 0.12, 3.2); }
      else if (f === 0 && k === 'N') { gq(0, 9, z0, z1); gq(15, 32, z0, z1); }
      else gq(0, F.L, z0, z1);
      // 直框每 1 m、橫框在窗高 3/4；北面 1F 實牆後面不做
      for (let t = 1; t < F.L; t += 1) {
        if (t < CW || t > F.L - CW) continue;
        if (f === 0 && k === 'N' && t > 8.9 && t < 15.1) continue;
        if (f === 0 && k === 'S' && t > 14.8 && t < 17.2) continue;
        fbox('mull', F, t - 0.03, t + 0.03, 0, 0.07, z0, z1, 'tb');
      }
      const zt = f ? z0 + (z1 - z0) * 0.74 : 3.36;
      fbox('mull', F, CW, F.L - CW, 0, 0.06, zt, zt + 0.06, 'a');
    }
  }
  // ---- 每層樓板外緣帶（深灰，外突 0.8 當陽台）＋玻璃欄板、扶手、立柱 ----
  const ring = (m, z0, z1, out, inn) => {
    box(m, -out, 32 + out, -out, inn, z0, z1); box(m, -out, 32 + out, 24 - inn, 24 + out, z0, z1);
    box(m, -out, inn, inn, 24 - inn, z0, z1, 'sn'); box(m, 32 - inn, 32 + out, inn, 24 - inn, z0, z1, 'sn');
  };
  for (let f = 1; f < NF; f++) ring('slab', Lv[f] - 0.25, Lv[f] + 0.25, OUT, 0.3);
  for (const [k, F] of Object.entries(FACES)) {
    for (let f = 1; f < NF; f++) {
      const zb = Lv[f] + 0.25, zr = zb + 1.0;
      fbox('mull', F, CW, F.L - CW, OUT - 0.09, OUT - 0.02, zr, zr + 0.06, 'a');            // 扶手
      fquad('balGlass', F, CW, F.L - CW, OUT - 0.055, zb, zr);                              // 玻璃欄板
      for (let t = CW + 1; t < F.L - CW; t += 1) fbox('mull', F, t - 0.018, t + 0.018, OUT - 0.08, OUT - 0.03, zb, zr, 'tb');   // 立柱
    }
  }
  // ---- 陽台花台：寬窗前面放長花槽，灌木高過扶手一點（R01 每層窗前都有綠） ----
  {
    const rp = rng(77), LEAF = ['leafV', 'leafW', 'leafV', 'leafM'];
    for (const [k, F] of Object.entries(FACES)) {
      const spans = [...SPEC[k].map(finSpan), ...(PIL[k] || []).map(t => [t - PW - 0.1, t + PW + 0.1])];
      for (let f = 1; f < NF; f++) {
        for (let t = CW + 0.9; t < F.L - CW - 0.7; t += 1.3 + rp() * 0.8) {
          if (spans.some(([a, b]) => t > a - 0.75 && t < b + 0.75)) continue;
          if (rp() < 0.18) continue;
          const z = Lv[f] + 0.25, o = 0.42, w = 0.4 + rp() * 0.25;
          fbox('planter', F, t - w, t + w, o - 0.18, o + 0.18, z, z + 0.3, 'b');
          const [x, y] = F.P(t, o, 0), [x2, y2] = F.P(t + w * 0.55, o, 0), [x3, y3] = F.P(t - w * 0.5, o, 0);
          lumpAt(LEAF[rp() * 4 | 0], I4, x, y, z + 0.72, 0.4 + rp() * 0.12, 3000 + f * 131 + t * 17 + k.charCodeAt(0), 1, 1.15);
          lumpAt(LEAF[rp() * 4 | 0], I4, x2, y2, z + 0.55, 0.3 + rp() * 0.06, 5000 + f * 37 + t * 13, 0, 1.1);
          lumpAt(LEAF[rp() * 4 | 0], I4, x3, y3, z + 0.52, 0.28 + rp() * 0.06, 7000 + f * 41 + t * 11, 0, 1.1);
        }
      }
    }
  }
  // ---- 石材外框：轉角寬柱（每面 1.2）、頂部石帶（女兒牆）、銅蓋、基座 ----
  [[0, 0], [32, 0], [0, 24], [32, 24]].forEach(([cx, cy]) => {
    const xa = cx ? 32 - CW : -OUT - 0.05, xb = cx ? 32 + OUT + 0.05 : CW, ya = cy ? 24 - CW : -OUT - 0.05, yb = cy ? 24 + OUT + 0.05 : CW;
    box('stoneF', xa, xb, ya, yb, 0, PAR);
  });
  ring('stoneF', Lv[NF] - 0.25, PAR, OUT, 0.3);
  ring('bronze', PAR, PAR + 0.06, OUT + 0.04, 0.34);
  ring('charcoal', 0, 0.12, 0.12, 0.3);
  // ---- 銅木鰭：每片厚 0.10、深 0.36、間距 0.36，掛在陽台外緣前面（片和片之間看得到縫），從地面（或二樓）一路到女兒牆頂，束和束之間是寬窗 ----
  for (const [k, F] of Object.entries(FACES)) SPEC[k].forEach(([tc, n, sf]) => {
    const z0 = sf ? Lv[1] - 0.2 : 0, z1 = PAR - 0.1;
    for (let i = 0; i < n; i++) { const t = tc + (i - (n - 1) / 2) * FG; fbox(['fin', 'finB', 'finC'][(i * 7 + Math.round(tc * 3)) % 3], F, t - 0.04, t + 0.04, OUT - 0.04, OUT + 0.34, z0, z1); }   // 木條三種色階，看起來像真的實木
    for (let f = 1; f < NF; f++) fbox('bronze', F, tc - (n - 1) * FG / 2 - 0.04, tc + (n - 1) * FG / 2 + 0.04, OUT + 0.1, OUT + 0.16, Lv[f] - 0.12, Lv[f] - 0.04);   // 每層一道橫向固定鐵件
    if (n <= 3) for (let f = 1; f < NF; f++) fbox('bronze', F, tc - (n - 1) * FG / 2, tc + (n - 1) * FG / 2, OUT - 0.3, OUT - 0.06, Lv[f] + 0.25, Lv[f] + 0.33);   // 鰭掛在樓板邊的托架
  });
  for (const [k, ts] of Object.entries(PIL)) ts.forEach(t => fbox('stoneF', FACES[k], t - PW, t + PW, 0, OUT + 0.22, 0, PAR, 'i'));
  // ---- 主入口（B09）：中心 (16,0)，雙扇玻璃門淨寬 2、高 3.2，門把 1.00–1.65 ----
  box('bronze', 14.84, 15.0, -0.12, 0.08, 0, 3.32); box('bronze', 17.0, 17.16, -0.12, 0.08, 0, 3.32); box('bronze', 14.84, 17.16, -0.12, 0.08, 3.2, 3.32);   // 銅色門框（R02）
  box('frame', 15.97, 16.03, -0.05, 0.05, 0, 3.2);
  [15.88, 16.12].forEach(x => { box('bronze', x - 0.02, x + 0.02, -0.14, -0.1, 1.0, 1.65); [1.08, 1.55].forEach(z => box('bronze', x - 0.01, x + 0.01, -0.1, -0.02, z, z + 0.03)); });
  box('dark', 14.6, 17.4, -1.6, -0.1, 0, 0.012, 'b');           // 入口地墊
  // 雨棚 10×2.4、厚 0.25：深色外框、底部暖木格柵、兩條線性暖光
  box('slab', 11, 21, -2.4, 0.0, 4.1, 4.38);
  box('bronze', 11, 21, -2.43, -2.4, 4.12, 4.36, 'n');
  for (let k = 0; k < 9; k++) { const y = -2.25 + k * 0.25; box('soffit', 11.1, 20.9, y - 0.05, y + 0.05, 4.04, 4.1, 't'); }
  box('strip', 11.2, 20.8, -1.75, -1.68, 4.02, 4.05, 't'); box('strip', 11.2, 20.8, -0.75, -0.68, 4.02, 4.05, 't');
  // 招牌牆：寬 3、厚 0.5、高 3.8，深色石材＋金色字（R03）
  box('charcoal', 21, 24, -0.5, 0, 0, 3.8, 'n');
  // ---- 北側後勤（B09 ③）：1F 中段是石材實牆，門在 (20,24) 寬 1.8、高 2.7，深灰齊平門片、讀卡器、小雨遮、壁燈 ----
  { const F = FACES.N; fbox('stoneF', F, 9, 11, 0, 0.35, 0, Lv[1] - 0.2, 'b'); fbox('stoneF', F, 13, 15, 0, 0.35, 0, Lv[1] - 0.2, 'b'); fbox('stoneF', F, 11, 13, 0, 0.35, 2.76, Lv[1] - 0.2); }
  box('frame', 19.0, 19.1, 23.92, 24.36, 0, 2.76); box('frame', 20.9, 21.0, 23.92, 24.36, 0, 2.76); box('frame', 19.0, 21.0, 23.92, 24.36, 2.7, 2.76);
  box('door', 19.1, 20.9, 23.96, 24.04, 0, 2.7, 'tb'); box('dark', 19.993, 20.007, 24.04, 24.046, 0.02, 2.68, 'tb');
  box('dark', 18.6, 18.74, 24.35, 24.39, 1.15, 1.38);           // 讀卡器（從外面看在右手邊）
  box('slab', 19.2, 20.8, 24.35, 25.0, 2.97, 3.05);             // 小雨遮
  box('pathLamp', 19.86, 20.14, 24.35, 24.43, 3.14, 3.22);       // 壁燈
  // ---- 屋頂：防水層、女兒牆內綠帶（灌木冒出牆頂）、西側斜光電 20 片、東側百葉設備屋 ----
  box('deck', 0.3, 31.7, 0.3, 23.7, RF - 0.25, RF, 'bsnew');
  {
    const a = 0.3, b = 1.35, top = RF + 0.72;
    box('planter', a, 32 - a, a, b, RF, top, 'b'); box('planter', a, 32 - a, 24 - b, 24 - a, RF, top, 'b');
    box('planter', a, b, b, 24 - b, RF, top, 'bsn'); box('planter', 32 - b, 32 - a, b, 24 - b, RF, top, 'bsn');
    const r = rng(31), keys = ['leafV', 'leafW', 'leafM', 'leafV'], c = 0.82;
    const row = (x0, y0, x1, y1) => { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.round(L / 0.7); for (let i = 0; i <= n; i++) { const t = i / n; lumpAt(keys[r() * 4 | 0], I4, x0 + (x1 - x0) * t + (r() - 0.5) * 0.12, y0 + (y1 - y0) * t + (r() - 0.5) * 0.12, top + 0.12, 0.38 + r() * 0.14, 900 + i + x0 * 7 + y0 * 3, 1, 0.8); } };
    row(c, c, 32 - c, c); row(c, 24 - c, 32 - c, 24 - c); row(c, c + 0.7, c, 24 - c - 0.7); row(32 - c, c + 0.7, 32 - c, 24 - c - 0.7);
    [[1.3, 1.3], [30.7, 1.3], [1.3, 22.7], [30.7, 22.7], [16, 1.0], [9, 23]].forEach(([x, y], i) => { lumpAt('leafM', I4, x, y, top + 0.55, 0.75, 1200 + i, 1, 0.85); lumpAt('leafL', I4, x + 0.25, y - 0.2, top + 0.95, 0.45, 1300 + i, 1, 0.85); });
  }
  // 光電：4 列×5 排，單片 3.10×3.40，朝南傾 15°，前緣 +0.8；鋁支架＋配重塊
  {
    const tilt = 15 * Math.PI / 180, rx = new T.Matrix4().makeRotationX(tilt), lift = 0.8;
    BD.pvX.forEach(x0 => BD.pvY.forEach(y0 => {
      const w = BD.pvW, d = BD.pvD, cx = x0 + w / 2, cy = y0 + d / 2, zc = RF + lift + d / 2 * Math.sin(tilt), x1 = x0 + w, y1 = y0 + d;
      const Mx = L4(cx, cy, zc).multiply(rx);
      addGeo('pv', new T.BoxGeometry(w - 0.06, d * Math.cos(0) - 0.06, 0.05), Mx);
      addGeo('alu', new T.BoxGeometry(w, d, 0.05), Mx.clone().multiply(L4(0, 0, -0.05)));
      [[y0 + 0.4, RF + lift + 0.4 * Math.sin(tilt)], [y1 - 0.4, RF + lift + (d - 0.4) * Math.sin(tilt)]].forEach(([y, zt]) => [x0 + 0.4, x1 - 0.4].forEach(x => {
        box('alu', x - 0.04, x + 0.04, y - 0.04, y + 0.04, RF + 0.14, zt - 0.06, 'b'); box('curb', x - 0.2, x + 0.2, y - 0.14, y + 0.14, RF, RF + 0.14, 'b');
      }));
    }));
  }
  // 設備屋：東側 X18.5–29.5、Y4–20、高 3（頂 +37.20），四面橫百葉、立柱每 2 m，頂上 6 台風機會轉
  const fans = [];
  {
    const { x0, x1, y0, y1, top } = BD.mech;
    box('dark', x0, x1, y0, y1, RF, RF + 0.2, 'b');
    box('slab', x0 + 0.18, x1 - 0.18, y0 + 0.18, y1 - 0.18, RF + 0.2, top - 0.2, 'b');
    const posts = [];
    for (let x = x0; x <= x1 + 0.01; x += (x1 - x0) / Math.round((x1 - x0) / 2)) posts.push([x, y0], [x, y1]);
    for (let y = y0 + 2; y < y1 - 0.01; y += (y1 - y0) / Math.round((y1 - y0) / 2)) posts.push([x0, y], [x1, y]);
    posts.forEach(([x, y]) => box('louver', x - 0.07, x + 0.07, y - 0.07, y + 0.07, RF + 0.2, top));
    for (let z = RF + 0.32; z + 0.12 <= top - 0.08; z += 0.22) {
      box('louver', x0, x1, y0 - 0.06, y0 + 0.04, z, z + 0.12, 'ew'); box('louver', x0, x1, y1 - 0.04, y1 + 0.06, z, z + 0.12, 'ew');
      box('louver', x0 - 0.06, x0 + 0.04, y0, y1, z, z + 0.12, 'sn'); box('louver', x1 - 0.04, x1 + 0.06, y0, y1, z, z + 0.12, 'sn');
    }
    box('louver', x0 - 0.08, x1 + 0.08, y0 - 0.08, y0 + 0.08, top - 0.08, top + 0.04); box('louver', x0 - 0.08, x1 + 0.08, y1 - 0.08, y1 + 0.08, top - 0.08, top + 0.04);
    box('louver', x0 - 0.08, x0 + 0.08, y0 + 0.08, y1 - 0.08, top - 0.08, top + 0.04, 'sn'); box('louver', x1 - 0.08, x1 + 0.08, y0 + 0.08, y1 - 0.08, top - 0.08, top + 0.04, 'sn');
    for (let y = y0 + 0.6; y < y1 - 0.3; y += 0.45) box('louver', x0 + 0.2, x1 - 0.2, y - 0.04, y + 0.04, top - 0.22, top - 0.16, 'ew');   // 頂部格柵
    BD.mech.fans.forEach(([fx, fy]) => {
      const zb = top - 0.2;
      pcyl('alu', I4, fx, fy, zb, 1.0, 1.0, 0.42, 28, true);
      pcyl('dark', I4, fx, fy, zb + 0.06, 0.98, 0.98, 0.02, 28);
      pcyl('dark', I4, fx, fy, zb + 0.08, 0.13, 0.13, 0.24, 12);
      const fan = new T.Group(); fan.position.set(fx, fy, zb + 0.3);
      for (let i = 0; i < 5; i++) { const bl = new T.Mesh(new T.BoxGeometry(0.8, 0.2, 0.02), M.louver); bl.position.set(0.47 * Math.cos(i * 1.2566), 0.47 * Math.sin(i * 1.2566), 0); bl.rotation.set(0.35, 0, i * 1.2566); fan.add(bl); }
      building.add(fan); fans.push(fan);
    });
  }

  // 屋頂補件（照圖紙 RF）：設備屋外一排冷氣室外機、屋頂小樹、維修走道與排水溝
  {
    for (let i = 0; i < 5; i++) {   // 室外機：鋁殼、黑色圓形風扇格柵、銅管接到設備屋
      const x = 19.4 + i * 2.1, y = 21.6, Mx = PM(x, y, RF, 0);
      pbox('alu', Mx, 0, 0, 0.22, 1.5, 0.7, 1.05); pbox('dark', Mx, 0, 0, 0, 1.6, 0.8, 0.22);
      [-0.36, 0.36].forEach(fx => { const g = new T.CylinderGeometry(0.28, 0.28, 0.03, 24); g.rotateX(Math.PI / 2); g.rotateX(Math.PI / 2); addGeo('dark', g, Mx.clone().multiply(L4(fx, -0.36, 0.8)).multiply(new T.Matrix4().makeRotationX(Math.PI / 2))); g.dispose(); });
      pcyl('bronze', Mx, 0.6, 0.36, 0.3, 0.03, 0.03, 0.7, 8);
    }
    box('deck', 18.0, 30.0, 20.8, 22.4, RF, RF + 0.03, 'b');
    flat('dark', 0.6, 31.4, 1.38, 1.5, RF + 0.005); flat('dark', 0.6, 31.4, 22.5, 22.62, RF + 0.005);   // 排水溝
    { const cx = 16.95, cy = 21.2; box('planter', cx - 1.2, cx + 1.2, cy - 1.0, cy + 1.0, RF, RF + 0.6); flat('soil', cx - 1.1, cx + 1.1, cy - 0.9, cy + 0.9, RF + 0.55);
      const Mx = PM(cx, cy, RF + 0.55, 0); pseg('trunk', Mx, new T.Vector3(0, 0, 0), new T.Vector3(0.1, 0.05, 1.6), 0.12, 0.08); pseg('trunk', Mx, new T.Vector3(0.05, 0.02, 1.0), new T.Vector3(-0.5, 0.2, 1.9), 0.07, 0.04);
      [[0, 0, 2.3, 0.95, 'leafM'], [-0.55, 0.2, 2.1, 0.7, 'leafT'], [0.5, -0.2, 2.0, 0.7, 'leafD'], [0.1, 0.3, 2.75, 0.6, 'leafL']].forEach(([x, y, z, r, m], i) => lumpAt(m, Mx, x, y, z, r, 4400 + i, 1, 0.85)); }
  }

  /* ===================== 基地環境 ===================== */
  TG = 'e';
  const Z0 = -10.4;   // 模型底座：挖到 B2 底板下面（照圖紙：地面下看得到 B1 停車場、B2 水箱泵浦）
  // 底座側面＝土層剖面（表土、黏土、砂礫層、岩盤），南面在大樓正下方開一個剖切窗
  const CUT = { x0: -0.6, x1: 32.6, z0: -9.8, z1: -0.75, y: -20, back: -8 };
  quad('earth', [48, 34, Z0], [-16, 34, Z0], [-16, 34, 0], [48, 34, 0]);
  quad('earth', [-16, -8, Z0], [-16, -20, Z0], [-16, -20, -0.12], [-16, -8, -0.12]); quad('earth', [-16, 34, Z0], [-16, -8, Z0], [-16, -8, 0], [-16, 34, 0]);
  quad('earth', [48, -20, Z0], [48, -8, Z0], [48, -8, -0.12], [48, -20, -0.12]); quad('earth', [48, -8, Z0], [48, 34, Z0], [48, 34, 0], [48, -8, 0]);
  {
    const Y = CUT.y, S = (x0, x1, z0, z1, m = 'earth') => quad(m, [x0, Y, z0], [x1, Y, z0], [x1, Y, z1], [x0, Y, z1]);
    S(-16, CUT.x0 - 0.4, Z0, -0.12); S(CUT.x1 + 0.4, 48, Z0, -0.12);
    // 剖切面：結構體切開的斷面（混凝土灰），路面版、B1/B2 樓板、底板、兩側擋土牆
    S(CUT.x0 - 0.4, CUT.x1 + 0.4, CUT.z1, -0.12, 'cutC'); S(CUT.x0 - 0.4, CUT.x1 + 0.4, -5.1, -4.6, 'cutC'); S(CUT.x0 - 0.4, CUT.x1 + 0.4, Z0, CUT.z0, 'cutC');
    S(CUT.x0 - 0.4, CUT.x0, CUT.z0, CUT.z1, 'cutC'); S(CUT.x1, CUT.x1 + 0.4, CUT.z0, CUT.z1, 'cutC');
    // 底下的方塊：剖切面往北看進去的室內殼（後牆、地板、天花、側牆）
    const B = CUT.back, x0 = CUT.x0, x1 = CUT.x1;
    [[-4.6, CUT.z1, 'epoxy'], [CUT.z0, -5.1, 'concF']].forEach(([zb, zt, fm]) => {
      flat(fm, x0, x1, Y, B, zb);                                                   // 地板
      quad('concI', [x0, B, zt], [x1, B, zt], [x1, Y, zt], [x0, Y, zt]);             // 天花（朝下）
      quad('concW', [x0, B, zb], [x1, B, zb], [x1, B, zt], [x0, B, zt]);             // 後牆（朝南）
      quad('concW', [x0, Y, zb], [x0, B, zb], [x0, B, zt], [x0, Y, zt]);             // 西牆（朝東）
      quad('concW', [x1, B, zb], [x1, Y, zb], [x1, Y, zt], [x1, B, zt]);             // 東牆（朝西）
      for (let x = x0 + 4; x < x1; x += 4) box('concI', x - 0.03, x + 0.03, B - 0.05, B, zb, zt, 'tb');   // 後牆模板縫
      for (let x = 2; x < 32; x += 3) { box('ledI', x, x + 1.6, -13.05, -12.95, zt - 0.08, zt - 0.03, 't'); box('ledI', x, x + 1.6, -17.05, -16.95, zt - 0.08, zt - 0.03, 't'); }   // 線型燈
    });
    // ---------- B1 停車場（Z −4.6 → −0.75）：柱、車格、四台車、行車道箭頭、物流貨架、天花管線 ----------
    const zB1 = -4.6, zC1 = CUT.z1;
    [8, 16, 24].forEach(x => { box('conc', x - 0.35, x + 0.35, -13.35, -12.65, zB1, zC1, 'tb'); box('hazard', x - 0.37, x + 0.37, -13.37, -12.63, zB1, zB1 + 1.0, 'tb'); });
    for (let x = 0.4; x <= 21.2; x += 2.6) flat('paint', x - 0.06, x + 0.06, -14.6, -8.2, zB1 + 0.01);   // 車格線
    flat('paint', 0.4, 21.2, -14.66, -14.54, zB1 + 0.01);
    const cars = [[1.7, 'carW'], [4.3, 'carS'], [6.9, 'carW'], [12.1, 'carK'], [17.3, 'carS']];
    cars.forEach(([x, paint], i) => {   // 車頭朝北停進車格：長 4.6、寬 1.85、高 1.45
      const Mx = PM(x, -11.3, zB1, 0);
      pbox(paint, Mx, 0, 0, 0.3, 1.82, 4.5, 0.55); pbox(paint, Mx, 0, 0.25, 0.85, 1.6, 2.3, 0.06);
      const cab = new T.BoxGeometry(1.56, 2.2, 0.52); const pp = cab.attributes.position; for (let k = 0; k < pp.count; k++) if (pp.getZ(k) > 0) pp.setY(k, pp.getY(k) * 0.8 + (pp.getY(k) > 0 ? -0.15 : 0.1)); cab.computeVertexNormals();
      addGeo('carGlass', cab, Mx.clone().multiply(L4(0, 0.15, 1.17)));
      pbox(paint, Mx, 0, 0.1, 1.43, 1.3, 1.25, 0.03);
      [[-0.82, 1.45], [0.82, 1.45], [-0.82, -1.4], [0.82, -1.4]].forEach(([wx, wy]) => { const g = new T.CylinderGeometry(0.34, 0.34, 0.24, 18); g.rotateZ(Math.PI / 2); addGeo('tire', g, Mx.clone().multiply(L4(wx, wy, 0.34))); g.dispose(); });
      pbox('lampW', Mx, -0.6, 2.26, 0.62, 0.36, 0.04, 0.1); pbox('lampW', Mx, 0.6, 2.26, 0.62, 0.36, 0.04, 0.1);
      pbox('lampR', Mx, -0.62, -2.26, 0.66, 0.32, 0.04, 0.09); pbox('lampR', Mx, 0.62, -2.26, 0.66, 0.32, 0.04, 0.09);
    });
    [3, 13].forEach(x => { flat('paint', x, x + 2.2, -18.4, -18.24, zB1 + 0.01); quad('paint', [x + 2.2, -18.75, zB1 + 0.01], [x + 3.0, -18.32, zB1 + 0.01], [x + 3.0, -18.32, zB1 + 0.01], [x + 2.2, -17.89, zB1 + 0.01]); });   // 行車道箭頭往東
    flat('tactile', x0 + 0.1, x1 - 0.1, -19.9, -19.78, zB1 + 0.01);
    // 物流備品：鋼架三層、紙箱、棧板
    for (let i = 0; i < 3; i++) {
      const sx0 = 23.2 + i * 3.0, sy = -8.65;
      [[sx0, sy - 0.45], [sx0 + 2.6, sy - 0.45], [sx0, sy + 0.45], [sx0 + 2.6, sy + 0.45]].forEach(([px, py]) => box('rack', px - 0.04, px + 0.04, py - 0.04, py + 0.04, zB1, zB1 + 2.6, 'b'));
      [0.15, 0.95, 1.75, 2.5].forEach((h, j) => {
        box('rackS', sx0, sx0 + 2.6, sy - 0.45, sy + 0.45, zB1 + h, zB1 + h + 0.05);
        if (j < 3) for (let b = 0; b < 3; b++) { const bw = 0.6 + ((i * 7 + j * 3 + b) % 3) * 0.12, bh = 0.4 + ((i + j + b) % 3) * 0.12; box(b % 2 ? 'box2' : 'box', sx0 + 0.15 + b * 0.85, sx0 + 0.15 + b * 0.85 + bw, sy - 0.38, sy + 0.32, zB1 + h + 0.05, zB1 + h + 0.05 + bh); }
      });
    }
    [[25.5, -12.2], [28.8, -12.6]].forEach(([px, py], i) => { box('wood', px - 0.6, px + 0.6, py - 0.5, py + 0.5, zB1, zB1 + 0.14); [[0, 0, 0.55], [0.6, 0.1, 0.45], [0.2, 0.5, 0.4]].slice(0, 3 - i).forEach(([a, b, h], k) => box(k % 2 ? 'box' : 'box2', px - 0.55 + a * 0.9, px - 0.05 + a * 0.9, py - 0.45 + b * 0.8, py + 0.05 + b * 0.8, zB1 + 0.14 + (k > 1 ? 0.5 : 0), zB1 + 0.14 + (k > 1 ? 0.5 : 0) + h)); });
    // 天花管線（MEP）：消防水管青色、給水橘色、電纜線槽，沿東西向
    const pipeX = (m, y, z, r) => { const g = new T.CylinderGeometry(r, r, x1 - x0 - 0.1, 12); g.rotateZ(Math.PI / 2); g.translate((x0 + x1) / 2, y, z); addGeo(m, g, null); g.dispose(); };
    const pipeZ = (m, x, y, za, zb, r) => { const g = new T.CylinderGeometry(r, r, zb - za, 12); g.rotateX(Math.PI / 2); g.translate(x, y, (za + zb) / 2); addGeo(m, g, null); g.dispose(); };
    pipeX('pipeC', -9.0, zC1 - 0.3, 0.11); pipeX('pipeC', -10.6, zC1 - 0.28, 0.08); pipeX('pipeO', -9.5, zC1 - 0.55, 0.07);
    box('rack', x0 + 0.1, x1 - 0.1, -15.8, -15.2, zC1 - 0.42, zC1 - 0.38); for (let x = 1; x < 32; x += 2.5) box('rack', x, x + 0.04, -15.8, -15.2, zC1 - 0.38, zC1, 'tb');
    [4, 12, 20, 28].forEach(x => pipeZ('pipeC', x, -8.25, zB1, zC1, 0.07));
    // ---------- B2 機房（Z −9.8 → −5.1）：不鏽鋼水箱兩座、加壓泵三組、電氣盤一排、管線 ----------
    const zB2 = CUT.z0, zC2 = -5.1;
    box('epoxyG', x0, x1, Y, B, zB2, zB2 + 0.005, 'bsnew');
    [[3.2, -11.6], [7.0, -11.6]].forEach(([tx, ty]) => {
      const Mx = PM(tx, ty, zB2, 0), R0 = 1.45 / PS;
      pcyl('conc', Mx, 0, 0, 0, R0 + 0.15, R0 + 0.15, 0.25, 36);
      pcyl('steel', Mx, 0, 0, 0.25, R0, R0, 3.2 / PS, 40);
      const top = 0.25 + 3.2 / PS; const dome = new T.SphereGeometry(R0, 36, 10, 0, Math.PI * 2, 0, Math.PI * 0.32); dome.rotateX(Math.PI / 2); dome.translate(0, 0, top - R0 * Math.cos(Math.PI * 0.32)); addGeo('steel', dome, Mx); dome.dispose();
      for (let k = 1; k < 4; k++) pcyl('steelB', Mx, 0, 0, 0.25 + k * 0.78, R0 + 0.025, R0 + 0.025, 0.05, 40);   // 補強環
      pcyl('steelB', Mx, 0, 0, top + 0.08, 0.25, 0.25, 0.12, 20);   // 人孔
    });
    [11.2, 13.8, 16.4].forEach((px, i) => {   // 加壓泵：混凝土基座＋藍色泵體＋馬達
      const py = -11.2, zb = zB2 + 0.25;
      box('conc', px - 0.9, px + 0.9, py - 0.7, py + 0.7, zB2, zb);
      const Mx = PM(px, py, zb, 0);
      pbox('pumpB', Mx, 0, 0, 0, 1.1, 0.5, 0.12);
      const g1 = new T.CylinderGeometry(0.3, 0.3, 0.55, 22); g1.rotateZ(Math.PI / 2); addGeo('pumpB', g1, Mx.clone().multiply(L4(-0.25, 0, 0.45))); g1.dispose();
      const g2 = new T.CylinderGeometry(0.24, 0.24, 0.6, 22); g2.rotateZ(Math.PI / 2); addGeo('motor', g2, Mx.clone().multiply(L4(0.33, 0, 0.42))); g2.dispose();
      pcyl('pumpB', Mx, -0.25, 0, 0.7, 0.12, 0.12, 0.5, 14);
      pipeZ('pipeC', px - 0.25, py, zb + 0.9, zC2 - 0.35, 0.09); pipeZ('pipeC', px - 0.25, py + 0.7, zB2 + 0.3, zC2 - 0.7, 0.08);
      pcyl('valve', I4, px - 0.25, py, zb + 1.6, 0.13, 0.13, 0.14, 14); pcyl('valveR', I4, px - 0.25, py, zb + 1.76, 0.18, 0.18, 0.03, 16);
    });
    { const g = new T.CylinderGeometry(0.14, 0.14, 11.5, 14); g.rotateZ(Math.PI / 2); g.translate(11.7, -11.2, zC2 - 0.35); addGeo('pipeC', g, null); g.dispose(); }   // 出水集管
    { const g = new T.CylinderGeometry(0.12, 0.12, 10.5, 14); g.rotateZ(Math.PI / 2); g.translate(9.0, -10.5, zC2 - 0.7); addGeo('pipeC', g, null); g.dispose(); }    // 吸水管接水箱
    pipeZ('pipeC', 17.0, -11.2, zC2 - 0.4, zC2, 0.14);   // 立管穿樓板上去
    pipeX('pipeO', -8.7, zC2 - 0.3, 0.08); pipeX('pipeC', -9.2, zC2 - 0.5, 0.06);
    box('rack', x0 + 0.1, x1 - 0.1, -16.4, -15.8, zC2 - 0.4, zC2 - 0.36);
    for (let i = 0; i < 9; i++) {   // 電氣盤：灰色盤體、門縫、指示燈
      const ex = 20.4 + i * 1.3, ey = -8.4;
      box('cab', ex, ex + 1.22, ey - 0.65, ey, zB2, zB2 + 2.2, 'n');
      box('dark', ex + 0.6, ex + 0.62, ey - 0.66, ey - 0.65, zB2 + 0.1, zB2 + 2.1, 'tbn');
      box(i % 3 ? 'ledG' : 'ledR', ex + 0.2, ex + 0.28, ey - 0.68, ey - 0.65, zB2 + 1.85, zB2 + 1.93, 'n'); box('ledG', ex + 0.34, ex + 0.42, ey - 0.68, ey - 0.65, zB2 + 1.85, zB2 + 1.93, 'n');
      box('cabP', ex + 0.15, ex + 0.5, ey - 0.67, ey - 0.65, zB2 + 1.2, zB2 + 1.6, 'n');
    }
    box('rack', 20.4, 32.1, -8.9, -8.2, zB2 + 2.35, zB2 + 2.4); flat('tactile', 20.2, 32.3, -9.35, -9.25, zB2 + 0.01);   // 電纜架、警戒線
  }
  // ---- 南側道路 12 m（路面 Z −0.12）＋人行道 3 m（B10） ----
  flat('asphalt', -16, 48, -20, -8, -0.12);
  for (let x = -16; x < 48; x += 5) { if (x + 2.5 > 12 && x < 20) continue; flat('paint', x, Math.min(48, x + 2.5), -14.06, -13.94, -0.112); }   // 中心虛線，不畫進斑馬線
  for (let k = 0; k < 12; k++) { const y = -8.5 - k; flat('paint', 13, 19, y - 0.225, y + 0.225, -0.112); }                                          // 斑馬線帶寬 6 m，每條 0.45、週期 1 m
  // 路緣石＋入口軸線 X13–19 的無障礙坡口與黃色觸覺磚
  [[-16, 13], [19, 33.75], [40.25, 48]].forEach(([a, b]) => box('curb', a, b, -8, -7.8, -0.12, 0.03, 'b'));
  [[-16, 13], [19, 33.75], [40.25, 48]].forEach(([a, b]) => flat('walk', a, b, -7.8, -5, 0));
  quad('walk', [13, -8, -0.12], [19, -8, -0.12], [19, -7, 0], [13, -7, 0]); flat('walk', 13, 19, -7, -5, 0);
  flat('tactile', 13.2, 18.8, -6.95, -6.35, 0.012);
  // ---- 東側服務車道（R03 SERVICE DRIVE (EAST)）：X34–40、寬 6、跟地面同高，從南側道路往北開，北端圓弧轉向大樓東北角的後勤口；
  //      兩側黃邊線、往北白箭頭、路緣石；東側一排步道燈和 T02–T04 ----
  const DRV = { x0: 34, x1: 40, yEnd: 23, rad: 5.2 };
  flat('asphalt', DRV.x0, DRV.x1, -8, DRV.yEnd, 0.004);
  quad('asphalt', [DRV.x0, -8.4, -0.12], [DRV.x1, -8.4, -0.12], [DRV.x1, -8, 0.004], [DRV.x0, -8, 0.004]);
  {
    const cx = DRV.x1 - DRV.rad, cy = DRV.yEnd, N = 16;   // 北端：東北角圓弧，西側接後勤口
    flat('asphalt', DRV.x0, cx, DRV.yEnd, DRV.yEnd + DRV.rad, 0.004);
    for (let i = 0; i < N; i++) {
      const a0 = i / N * Math.PI / 2, a1 = (i + 1) / N * Math.PI / 2;
      quad('asphalt', [cx, cy, 0.004], [cx + DRV.rad * Math.cos(a0), cy + DRV.rad * Math.sin(a0), 0.004], [cx + DRV.rad * Math.cos(a1), cy + DRV.rad * Math.sin(a1), 0.004], [cx + DRV.rad * Math.cos(a1), cy + DRV.rad * Math.sin(a1), 0.004]);
      const ro = DRV.rad + 0.22, A = [cx + DRV.rad * Math.cos(a0), cy + DRV.rad * Math.sin(a0)], B = [cx + DRV.rad * Math.cos(a1), cy + DRV.rad * Math.sin(a1)], C = [cx + ro * Math.cos(a1), cy + ro * Math.sin(a1)], D = [cx + ro * Math.cos(a0), cy + ro * Math.sin(a0)];
      quad('curb', [A[0], A[1], 0.15], [D[0], D[1], 0.15], [C[0], C[1], 0.15], [B[0], B[1], 0.15]);
      quad('curb', [D[0], D[1], 0], [C[0], C[1], 0], [C[0], C[1], 0.15], [D[0], D[1], 0.15]);
      const ri = DRV.rad - 0.45, P = a => [cx + ri * Math.cos(a), cy + ri * Math.sin(a)], p0 = P(a0), p1 = P(a1), q0 = [cx + (ri - 0.12) * Math.cos(a0), cy + (ri - 0.12) * Math.sin(a0)], q1 = [cx + (ri - 0.12) * Math.cos(a1), cy + (ri - 0.12) * Math.sin(a1)];
      quad('tactile', [q0[0], q0[1], 0.014], [p0[0], p0[1], 0.014], [p1[0], p1[1], 0.014], [q1[0], q1[1], 0.014]);   // 外側黃線跟著轉
    }
    box('curb', DRV.x1, DRV.x1 + 0.22, -5, DRV.yEnd, 0, 0.15, 'b');                           // 東側路緣石
    box('curb', DRV.x0 - 0.25, DRV.x0, -5, 24.6, 0, 0.15, 'b');                               // 西側路緣石（北端留給後勤口）
    box('curb', 31.6, cx, DRV.yEnd + DRV.rad, DRV.yEnd + DRV.rad + 0.22, 0, 0.15, 'b');        // 北緣
  }
  [[34.45, 34.57], [39.43, 39.55]].forEach(([a, b]) => flat('tactile', a, b, -7.6, DRV.yEnd, 0.014));   // 黃邊線
  [[37, -2], [37, 11]].forEach(([x, y]) => {   // 往北的白箭頭（長 3.2）
    flat('paint', x - 0.12, x + 0.12, y, y + 2.2, 0.014);
    quad('paint', [x - 0.6, y + 2.2, 0.014], [x + 0.6, y + 2.2, 0.014], [x, y + 3.2, 0.014], [x, y + 3.2, 0.014]);
  });
  // 後勤口地坪：車道西北角接大樓北面步道；圓弧外角補草地
  flat('lawn', DRV.x0 + 0.8, DRV.x1, DRV.yEnd, DRV.yEnd + DRV.rad + 0.3, 0);
  flat('paving', 31.6, DRV.x0, 24.6, DRV.yEnd + DRV.rad, 0.002);
  // ---- 基地鋪面（大樓底下不鋪，免得進一樓時跟地板打架） ----
  flat('paving', -3.5, 33.75, -5, 0, 0); flat('paving', -3.5, 0, 0, 24, 0); flat('paving', 32, 33.75, 0, 24, 0); flat('paving', -3.5, 33.75, 24, 27.1, 0);
  flat('path', -3.5, -1.5, -5, 27.1, 0.006); flat('path', -1.5, 33.75, 25.2, 27.1, 0.006); flat('path', 32.3, 33.75, -5, 25.2, 0.006); flat('path', 14.5, 17.5, -5, -0.02, 0.006);   // 主動線：環繞步道＋入口軸線
  flat('lawn', -16, -3.5, -5, 34, 0); flat('lawn', -3.5, 31.6, 27.1, 34, 0); flat('lawn', 31.6, 48, 28.2, 34, 0); flat('lawn', 40, 48, -5, 28.2, 0); flat('lawn', 33.75, 34, -5, 24.6, 0);

  // ---- 花槽：前景地被 0.15 → 花草 0.45 → 灌木 0.80（B13），back＝灌木那一側 ----
  const FL = ['fPink', 'fLav', 'fWhite', 'fYel'];
  function bed(cx, cy, w, d, back, seed) {
    const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - d / 2, y1 = cy + d / 2, e = 0.12, r = rng(seed);
    box('curb', x0, x1, y0, y0 + e, 0, 0.2, 'b'); box('curb', x0, x1, y1 - e, y1, 0, 0.2, 'b');
    box('curb', x0, x0 + e, y0 + e, y1 - e, 0, 0.2, 'bsn'); box('curb', x1 - e, x1, y0 + e, y1 - e, 0, 0.2, 'bsn');
    flat('soil', x0 + e, x1 - e, y0 + e, y1 - e, 0.15);
    const yA = f => back > 0 ? y0 + e + f * (d - 2 * e) : y1 - e - f * (d - 2 * e);
    for (let x = x0 + 0.3; x < x1 - 0.2; x += 0.42) lumpAt(r() < 0.5 ? 'leafM' : 'leafL', I4, x + (r() - 0.5) * 0.15, yA(0.12 + r() * 0.12), 0.2, 0.2 + r() * 0.05, seed * 31 + x * 7, 1, 0.5);   // 地被
    for (let x = x0 + 0.35; x < x1 - 0.3; x += 0.32) {   // 花草：一叢綠底、上面幾朵花
      const y = yA(0.38 + r() * 0.22); lumpAt('leafM', I4, x, y, 0.27, 0.16, seed * 17 + x * 13, 0, 0.8);
      const c = FL[r() * 4 | 0]; for (let k = 0; k < 4; k++) lumpAt(c, I4, x + (r() - 0.5) * 0.24, y + (r() - 0.5) * 0.2, 0.36 + r() * 0.1, 0.055 + r() * 0.03, seed * 7 + x * 19 + k, 0, 0.9);
    }
    for (let x = x0 + 0.45; x < x1 - 0.35; x += 0.7) lumpAt(r() < 0.6 ? 'leafD' : 'leafM', I4, x + (r() - 0.5) * 0.2, yA(0.82), 0.5, 0.4 + r() * 0.06, seed * 13 + x * 11, 1, 0.82);   // 灌木 0.8
  }
  bed(4.5, -3.1, 9, 2.4, +1, 1); bed(27, -3.1, 10, 2.4, +1, 2); bed(16, 30.5, 32, 2, +1, 3);
  // 牆腳花帶（R01 四向圖大樓腳下都有一圈花草灌木）：沿面 t、離牆 o0–o1，灌木靠牆、花草在中間、地被在外緣
  function faceBed(F, t0, t1, o0, o1, seed) {
    const r = rng(seed), e = 0.1, d = o1 - o0, at = (t, f) => F.P(t, o1 - e - f * (d - e), 0);
    fbox('curb', F, t0, t1, o1 - e, o1, 0, 0.2, 'b'); fbox('curb', F, t0, t0 + e, o0, o1 - e, 0, 0.2, 'b'); fbox('curb', F, t1 - e, t1, o0, o1 - e, 0, 0.2, 'b');
    quad('soil', F.P(t0 + e, o1 - e, 0.15), F.P(t1 - e, o1 - e, 0.15), F.P(t1 - e, o0, 0.15), F.P(t0 + e, o0, 0.15));
    for (let t = t0 + 0.3; t < t1 - 0.2; t += 0.45) { const [x, y] = at(t + (r() - 0.5) * 0.15, 0.08 + r() * 0.1); lumpAt(r() < 0.5 ? 'leafM' : 'leafL', I4, x, y, 0.2, 0.2 + r() * 0.05, seed * 31 + t * 7, 1, 0.5); }
    for (let t = t0 + 0.35; t < t1 - 0.3; t += 0.42) {
      const [x, y] = at(t, 0.38 + r() * 0.2); lumpAt('leafM', I4, x, y, 0.27, 0.16, seed * 17 + t * 13, 0, 0.8);
      const c = FL[r() * 4 | 0]; for (let k = 0; k < 3; k++) lumpAt(c, I4, x + (r() - 0.5) * 0.24, y + (r() - 0.5) * 0.2, 0.36 + r() * 0.1, 0.06 + r() * 0.03, seed * 7 + t * 19 + k, 0, 0.9);
    }
    for (let t = t0 + 0.45; t < t1 - 0.35; t += 0.72) { const [x, y] = at(t + (r() - 0.5) * 0.2, 0.84); lumpAt(r() < 0.6 ? 'leafD' : 'leafV', I4, x, y, 0.5, 0.4 + r() * 0.08, seed * 13 + t * 11, 1, 0.85); }
  }
  const BASE_BEDS = [['S', 1.3, 10.6, 0.15, 0.62], ['S', 24.3, 30.7, 0.15, 0.62], ['W', 1.3, 22.7, 0.15, 1.4], ['N', 1.3, 10.4, 0.4, 1.15], ['N', 13.6, 30.7, 0.4, 1.15]];
  BASE_BEDS.forEach(([k, t0, t1, o0, o1], i) => faceBed(FACES[k], t0, t1, o0, o1, 50 + i));
  // 雨水花園 RAIN-W：下凹的卵石床＋水生草叢
  {
    const x0 = -7.5, x1 = -4.5, y0 = 20.5, y1 = 25.5, r = rng(41);
    box('curb', x0, x1, y0, y0 + 0.1, 0, 0.12, 'b'); box('curb', x0, x1, y1 - 0.1, y1, 0, 0.12, 'b'); box('curb', x0, x0 + 0.1, y0 + 0.1, y1 - 0.1, 0, 0.12, 'bsn'); box('curb', x1 - 0.1, x1, y0 + 0.1, y1 - 0.1, 0, 0.12, 'bsn');
    flat('pebble', x0 + 0.1, x1 - 0.1, y0 + 0.1, y1 - 0.1, 0.02);
    for (let i = 0; i < 26; i++) { const x = x0 + 0.35 + r() * 2.3, y = y0 + 0.35 + r() * 4.3; if (Math.hypot(x + 7.2, y - 24) < 0.4) continue; lumpAt(r() < 0.5 ? 'leafL' : 'leafM', I4, x, y, 0.2, 0.18 + r() * 0.08, 600 + i, 0, 1.6); }
    for (let i = 0; i < 9; i++) lumpAt('pebble', I4, x0 + 0.3 + r() * 2.4, y0 + 0.3 + r() * 4.4, 0.06, 0.1 + r() * 0.08, 700 + i, 0, 0.6);
  }

  // ---- 西南角雕塑圓廣場（R03）：直徑 4.8 的圓形鋪面、低石緣，西半圈花帶；南接人行道、東接西側步道 ----
  {
    const { x: cx, y: cy, r: R } = BD.plaza, N = 40, rr = rng(81);
    for (let i = 0; i < N; i++) { const a0 = i / N * Math.PI * 2, a1 = (i + 1) / N * Math.PI * 2; quad('paving', [cx, cy, 0.008], [cx + R * Math.cos(a0), cy + R * Math.sin(a0), 0.008], [cx + R * Math.cos(a1), cy + R * Math.sin(a1), 0.008], [cx + R * Math.cos(a1), cy + R * Math.sin(a1), 0.008]); }
    for (let i = 0; i < N; i++) {   // 石緣 0.18 寬、高 0.06
      const a0 = i / N * Math.PI * 2, a1 = (i + 1) / N * Math.PI * 2, o = R + 0.18, A = [cx + R * Math.cos(a0), cy + R * Math.sin(a0)], B = [cx + R * Math.cos(a1), cy + R * Math.sin(a1)], C = [cx + o * Math.cos(a1), cy + o * Math.sin(a1)], D = [cx + o * Math.cos(a0), cy + o * Math.sin(a0)];
      quad('curb', [A[0], A[1], 0.06], [D[0], D[1], 0.06], [C[0], C[1], 0.06], [B[0], B[1], 0.06]); quad('curb', [D[0], D[1], 0], [C[0], C[1], 0], [C[0], C[1], 0.06], [D[0], D[1], 0.06]);
    }
    for (let a = Math.PI * 0.55; a < Math.PI * 1.45; a += 0.13) {   // 西半圈花帶：灌木在外、花在內
      const d1 = R + 0.75, d2 = R + 0.42, x1 = cx + d1 * Math.cos(a), y1 = cy + d1 * Math.sin(a), x2 = cx + d2 * Math.cos(a + 0.06), y2 = cy + d2 * Math.sin(a + 0.06);
      lumpAt(rr() < 0.5 ? 'leafD' : 'leafM', I4, x1, y1, 0.42, 0.42 + rr() * 0.1, 820 + a * 31, 1, 0.85);
      lumpAt('leafM', I4, x2, y2, 0.2, 0.2, 860 + a * 17, 0, 0.8);
      for (let k = 0; k < 3; k++) lumpAt(['fPink', 'fLav', 'fPink', 'fWhite'][rr() * 4 | 0], I4, x2 + (rr() - 0.5) * 0.3, y2 + (rr() - 0.5) * 0.3, 0.32 + rr() * 0.08, 0.07, 900 + a * 13 + k, 0, 0.9);
    }
    flat('path', cx - 0.8, cx + 0.8, -5, cy - R + 0.05, 0.006);   // 南接人行道
    flat('path', cx + R - 0.05, -3.5, cy - 0.8, cy + 0.8, 0.006); // 東接西側步道
  }
  // ---- 西側花園彎曲步道（R03）：從雕塑廣場往北繞過 T05、T06 到雨水花園，寬 1.3 ----
  {
    const C = new T.CatmullRomCurve3(BD.gardenPath.map(([x, y]) => new T.Vector3(x, y, 0))), N = 60, w = 0.65, L = [], Rt = [];
    for (let i = 0; i <= N; i++) { const p = C.getPoint(i / N), tg = C.getTangent(i / N); L.push([p.x - tg.y * w, p.y + tg.x * w]); Rt.push([p.x + tg.y * w, p.y - tg.x * w]); }
    for (let i = 0; i < N; i++) quad('path', [Rt[i][0], Rt[i][1], 0.007], [Rt[i + 1][0], Rt[i + 1][1], 0.007], [L[i + 1][0], L[i + 1][1], 0.007], [L[i][0], L[i][1], 0.007]);
  }
  // ---- 四周綠籬（R03 基地平面整圈都是綠）：灌木帶＋零星花叢；車道東側一條矮灌木帶 ----
  function hedge(x0, y0, x1, y1, seed, h = 0.8, gap = null) {
    const r = rng(seed), Ln = Math.hypot(x1 - x0, y1 - y0), n = Math.round(Ln / 0.62);
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = x0 + (x1 - x0) * t + (r() - 0.5) * 0.2, y = y0 + (y1 - y0) * t + (r() - 0.5) * 0.2;
      if (gap && gap(x, y)) continue;
      const k = r(); lumpAt(k < 0.4 ? 'leafD' : k < 0.8 ? 'leafM' : 'leafT', I4, x, y, h * 0.55, h * (0.55 + r() * 0.15), seed * 37 + i, 1, 0.82);
      if (r() < 0.22) for (let j = 0; j < 4; j++) lumpAt(['fPink', 'fLav', 'fYel', 'fWhite'][r() * 4 | 0], I4, x + (r() - 0.5) * 0.5, y - 0.35 + (r() - 0.5) * 0.3, h * 0.75 + r() * 0.2, 0.08, seed * 53 + i * 5 + j, 0, 0.9);
    }
  }
  hedge(-15.4, -4.6, -15.4, 33.5, 61, 0.95);
  hedge(-15.2, 33.4, 47.6, 33.4, 62, 0.95, (x) => Math.abs(x - 37.2) < 1.2 || Math.abs(x + 13.4) < 1.2);
  hedge(47.4, -4.6, 47.4, 33.2, 63, 0.95);
  hedge(40.75, -4.4, 40.75, 22.6, 64, 0.6, (x, y) => BD.pathLights.some(([px, py]) => Math.abs(px - 41) < 0.1 && Math.abs(py - y) < 0.7) || [-1, 8, 17].some(ty => Math.abs(ty - y) < 1.5));
  // 西側花園：幾叢開花灌木（粉、紫）
  [[-12.4, 7.8], [-12.6, 13.4], [-5.4, 12.8], [-12.2, 25.2], [-4.6, 28.8]].forEach(([x, y], i) => {
    const r = rng(970 + i);
    for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28 + r(), d = 0.55 + r() * 0.3; lumpAt(r() < 0.6 ? 'leafM' : 'leafD', I4, x + Math.cos(a) * d, y + Math.sin(a) * d, 0.3, 0.36 + r() * 0.1, 980 + i * 10 + k, 1, 0.85); }
    for (let k = 0; k < 10; k++) lumpAt(i % 2 ? 'fLav' : 'fPink', I4, x + (r() - 0.5) * 1.5, y + (r() - 0.5) * 1.5, 0.55 + r() * 0.2, 0.1 + r() * 0.04, 1100 + i * 20 + k, 0, 0.9);
  });

  // ---- 基地樹（R03 ① 與 T01–T10）：主幹在 2.4–2.8 m 分叉成四、五根主枝，再分到二十多團葉簇，樹冠是蓬鬆的圓頂；
  //      新綠帶黃、受光面淺、裡面深；草地上的樹有一圈石緣樹穴，種薰衣草、粉花、黃花和地被 ----
  const TREE = {
    big: { h: 7.2, cr: 2.2, fork: 2.7, n: 42, lr: [0.42, 0.66], keys: ['leafT', 'leafM', 'leafL', 'leafD', 'leafT'], ring: 1.35 },
    young: { h: 6.0, cr: 1.6, fork: 2.5, n: 28, lr: [0.34, 0.52], keys: ['leafT', 'leafL', 'leafM', 'leafT'], ring: 0 },
    bloom: { h: 4.8, cr: 1.6, fork: 1.6, n: 30, lr: [0.32, 0.5], keys: ['bloomA', 'bloomB', 'bloomA', 'bloomC', 'leafL'], ring: 1.1 },
  };
  function flowerRing(Mx, R, seed) {   // 樹穴：石緣＋土＋一圈花（薰衣草細長、粉花、黃花、白花）＋地被
    const r = rng(seed);
    pcyl('curb', Mx, 0, 0, 0, R, R, 0.16, 32, true); addGeo('curb', new T.RingGeometry(R - 0.12, R, 32), Mx.clone().multiply(L4(0, 0, 0.16)));
    pcyl('soil', Mx, 0, 0, 0, R - 0.12, R - 0.12, 0.13, 32);
    const n = Math.round(R * 14);
    for (let k = 0; k < n; k++) {
      const a = k / n * Math.PI * 2 + r() * 0.2, rr = R * (0.55 + r() * 0.3), x = Math.cos(a) * rr, y = Math.sin(a) * rr, c = r();
      if (c < 0.3) { for (let j = 0; j < 3; j++) lumpAt('fLav', Mx, x + (r() - 0.5) * 0.18, y + (r() - 0.5) * 0.18, 0.32 + r() * 0.08, 0.06, seed * 9 + k * 5 + j, 0, 2.6); }
      else if (c < 0.75) { lumpAt('leafM', Mx, x, y, 0.2, 0.17, seed * 7 + k, 0, 0.8); for (let j = 0; j < 3; j++) lumpAt(['fPink', 'fYel', 'fWhite', 'fPink'][r() * 4 | 0], Mx, x + (r() - 0.5) * 0.2, y + (r() - 0.5) * 0.2, 0.3 + r() * 0.06, 0.06, seed * 11 + k * 3 + j, 0, 0.9); }
      else lumpAt(r() < 0.5 ? 'leafL' : 'leafD', Mx, x, y, 0.2, 0.2 + r() * 0.06, seed * 13 + k, 0, 0.75);
    }
  }
  const _v = (x, y, z) => new T.Vector3(x, y, z);
  BD.trees.forEach(([X, Y, kind, inBed], ti) => {
    const S = TREE[kind], r = rng(100 + ti * 7), Mx = PM(X, Y, 0, r() * 360), s = 0.94 + r() * 0.1;
    const zc = S.fork + (S.h - S.fork) * 0.55, rz = (S.h - S.fork) * 0.5;       // 樹冠中心與上下半徑
    if (!inBed && S.ring) flowerRing(Mx, S.ring, 400 + ti * 3);
    // 主幹：根部略粗，往上收
    pseg('trunk', Mx, _v(0, 0, 0), _v(0, 0, 0.3), kind === 'big' ? 0.22 : 0.16, kind === 'big' ? 0.16 : 0.11, 9);
    const top = _v((r() - 0.5) * 0.15, (r() - 0.5) * 0.15, S.fork);
    pseg('trunk', Mx, _v(0, 0, 0.28), top, kind === 'big' ? 0.16 : 0.11, kind === 'big' ? 0.12 : 0.085, 9);
    // 葉簇位置：圓頂殼上平均撒，下半部少、外側多
    const pts = [];
    for (let i = 0; i < S.n; i++) {
      const u = (i + 0.5) / S.n, el = -0.35 + u * 1.75 * (0.85 + r() * 0.15), az = i * 2.39996 + r() * 0.4;   // 黃金角繞一圈
      const e = Math.min(1.35, el), cr = Math.cos(e), rad = 0.66 + r() * 0.36;
      pts.push([Math.cos(az) * cr * S.cr * rad * s, Math.sin(az) * cr * S.cr * rad * s, zc + Math.sin(e) * rz * rad * s]);
    }
    // 主枝：四、五根從分叉點斜伸到外圈葉簇，每根再分一枝
    const nb = kind === 'big' ? 5 : 4;
    for (let b = 0; b < nb; b++) {
      const az = b / nb * Math.PI * 2 + r() * 0.5, L = S.cr * (0.62 + r() * 0.15);
      const end = _v(Math.cos(az) * L, Math.sin(az) * L, zc - rz * 0.1 + r() * rz * 0.5);
      pseg('trunk', Mx, top, end, kind === 'big' ? 0.085 : 0.06, 0.035, 6);
      const mid = top.clone().lerp(end, 0.55), az2 = az + (r() < 0.5 ? -0.7 : 0.7);
      pseg('trunk', Mx, mid, _v(Math.cos(az2) * L * 0.8, Math.sin(az2) * L * 0.8, end.z + 0.5), 0.04, 0.02, 5);
    }
    // 葉簇：外層受光淺綠、上面最亮；內側補幾團深色讓樹冠有厚度
    pts.forEach(([x, y, z], i) => {
      const up = (z - zc) / rz, k = up > 0.55 && kind !== 'bloom' ? (r() < 0.6 ? 'leafL' : 'leafT') : S.keys[r() * S.keys.length | 0];
      lumpAt(k, Mx, x, y, z, (S.lr[0] + r() * (S.lr[1] - S.lr[0])) * s, ti * 97 + i * 7, 1, 0.82);
    });
    for (let i = 0; i < 4; i++) { const a = r() * 6.28, d = S.cr * 0.35; lumpAt(kind === 'bloom' ? 'bloomB' : 'leafS', Mx, Math.cos(a) * d, Math.sin(a) * d, zc - rz * 0.15 + r() * rz * 0.4, S.lr[1] * 1.15 * s, ti * 131 + i, 1, 0.85); }
  });

  // ---- 座椅 ×5（B11）：1.80×0.65、座高 0.45、背高 1.00；木條間留 0.02 細縫；0° 面向南 ----
  BD.benches.forEach(([X, Y, deg]) => {
    const Mx = PM(X, Y, 0, deg);
    [-0.78, 0.78].forEach(x => { pbox('metal', Mx, x, 0.01, 0, 0.08, 0.6, 0.42); pbox('metal', Mx, x, 0.28, 0.42, 0.06, 0.07, 0.56); });   // R03 ②：深色金屬實心側板＋椅背立柱
    [-0.24, -0.1, 0.04, 0.18].forEach(y => pbox('wood', Mx, 0, y, 0.42, 1.8, 0.12, 0.035));
    [0.62, 0.76, 0.9].forEach(z => pbox('wood', Mx, 0, 0.31, z, 1.8, 0.03, 0.1));
  });
  // ---- 路燈 ×6：4.5 m、桿徑 0.13、圓盤燈頭 0.80、下方暖白發光面；桿底法蘭 ----
  const pools = [], halos = [];   // 地上光暈、燈頭光暈（晚上才亮）
  BD.lamps.forEach(([X, Y]) => {
    const Mx = PM(X, Y, 0);
    pcyl('metal', Mx, 0, 0, 0, 0.17, 0.17, 0.05, 16); pcyl('metal', Mx, 0, 0, 0.05, 0.065, 0.065, 4.33, 12);
    pcyl('bronze', Mx, 0, 0, 4.38, 0.4, 0.4, 0.12, 28); pcyl('lamp', Mx, 0, 0, 4.36, 0.36, 0.36, 0.02, 28);
    pools.push([X, Y, 3.6]); halos.push([X, Y, 4.3, 2.2]);
  });
  // ---- 步道燈 ×4：0.65 m、柱身 0.16、頂蓋 0.20、燈罩發光 0.10 ----
  BD.pathLights.forEach(([X, Y]) => { const Mx = PM(X, Y, 0); pbox('metal', Mx, 0, 0, 0, 0.16, 0.16, 0.5); pbox('pathLamp', Mx, 0, 0, 0.5, 0.14, 0.14, 0.1); pbox('metal', Mx, 0, 0, 0.6, 0.2, 0.2, 0.05); pools.push([X, Y, 1.3]); halos.push([X, Y, 0.55, 0.75]); });
  BD.bollards.forEach(([X, Y]) => { const Mx = PM(X, Y, 0); pcyl('metal', Mx, 0, 0, 0, 0.1, 0.09, 0.85, 14); pcyl('bronze', Mx, 0, 0, 0.7, 0.101, 0.101, 0.05, 14); });
  pools.push([16, -1.3, 4.5, 2.2]);   // 雨棚下
  pools.push([20, 25.1, 1.6]);        // 後勤門口
  halos.push([20, 24.42, 3.18, 0.7, 1]);
  // ---- 分類桶 ×2（R03 ⑥）：0.65×0.50×0.95，木色桶身、前板回收綠／一般灰、金屬頂蓋和投入口 ----
  BD.bins.forEach(([X, Y], i) => { const Mx = PM(X, Y, 0); pbox('wood', Mx, 0, 0, 0, 0.65, 0.5, 0.95); pbox(i ? 'binK' : 'binG', Mx, 0, -0.255, 0.1, 0.53, 0.02, 0.74); pbox('metal', Mx, 0, 0, 0.95, 0.67, 0.52, 0.03); pbox('dark', Mx, 0, 0, 0.98, 0.42, 0.28, 0.006); });
  // ---- 自行車架 4 格（B12）：整組寬 3.0、U 型環高 0.85、管徑 0.07、底座固定板 ----
  {
    const Mx = PM(BD.bike[0], BD.bike[1], 0); pbox('metal', Mx, 0, 0, 0, 3.1, 0.3, 0.03);
    [-1.125, -0.375, 0.375, 1.125].forEach(x => {
      [-0.24, 0.24].forEach(dx => pcyl('alu', Mx, x + dx, 0, 0.03, 0.035, 0.035, 0.58, 10));
      const tor = new T.TorusGeometry(0.24, 0.035, 8, 16, Math.PI); tor.rotateX(Math.PI / 2); tor.translate(x, 0, 0.61); addGeo('alu', tor, Mx); tor.dispose();
    });
  }
  // ---- 導引牌 WAYFIND-01（R03 ⑦）：0.80×1.30×0.12，深灰石牌身、左側木紋邊條、腳下一叢花 ----
  { const Mx = PM(BD.wayfind[0], BD.wayfind[1], 0), r = rng(95); pbox('charcoal', Mx, 0.03, 0, 0, 0.74, 0.12, 1.3); pbox('wood', Mx, -0.37, 0, 0, 0.07, 0.13, 1.3);
    for (let k = 0; k < 8; k++) { const x = -0.5 + k * 0.14 + (r() - 0.5) * 0.06, y = -0.18 + (r() - 0.5) * 0.08; lumpAt('leafM', Mx, x, y, 0.1, 0.13, 1600 + k, 0, 0.8); lumpAt(k % 2 ? 'fPink' : 'fWhite', Mx, x, y, 0.2, 0.05, 1650 + k, 0, 0.9); } }
  // ---- 原創帶狀雕塑 ART-01：寬 1.5、總高 2.2、石材基座；正面是 8 字形、側面扭轉 ----
  {
    const Mx = PM(BD.art[0], BD.art[1], 0, 20), rr = rng(88);
    pcyl('stone', Mx, 0, 0, 0, 0.88, 0.88, 0.3, 40); pcyl('curb', Mx, 0, 0, 0.3, 0.9, 0.9, 0.03, 40);   // R03 ⑧：圓形石座
    for (let k = 0; k < 22; k++) { const a = k / 22 * 6.28 + rr() * 0.2, d = 1.05 + rr() * 0.2; lumpAt(k % 3 ? 'leafM' : 'leafD', Mx, Math.cos(a) * d, Math.sin(a) * d, 0.16, 0.2 + rr() * 0.06, 1500 + k, 0, 0.8); lumpAt(['fPink', 'fWhite', 'fPink', 'fLav'][rr() * 4 | 0], Mx, Math.cos(a) * d, Math.sin(a) * d, 0.32, 0.075, 1550 + k, 0, 0.9); }
    const N = 160, pos = [], P = t => new T.Vector3(0.5 * Math.sin(2 * t), 0.2 * Math.sin(t), 0.3 + (1 - Math.cos(t)) * 0.95);
    const Y0 = new T.Vector3(0, 1, 0), prev = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N * Math.PI * 2, p = P(t), tg = P(t + 0.01).sub(P(t - 0.01)).normalize();
      const b0 = Y0.clone().sub(tg.clone().multiplyScalar(Y0.dot(tg))).normalize(), w0 = new T.Vector3().crossVectors(tg, b0);
      const ph = 0.9 * Math.sin(t), wv = w0.multiplyScalar(Math.cos(ph)).add(b0.multiplyScalar(Math.sin(ph))).multiplyScalar(0.09);
      const a = p.clone().add(wv), b = p.clone().sub(wv);
      if (prev.length) pos.push(...prev[0].toArray(), ...prev[1].toArray(), ...b.toArray(), ...prev[0].toArray(), ...b.toArray(), ...a.toArray());
      prev[0] = a; prev[1] = b;
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); addGeo('bronze2', g, Mx); g.dispose();
  }

  // ---- 夜間燈光落在地上的光暈（加法混色，一個網格） ----
  {
    const p = [], u = [];
    const pq = (X, Y, rx, ry, z) => { const a = [X - rx, Y - ry, z], b = [X + rx, Y - ry, z], c = [X + rx, Y + ry, z], d = [X - rx, Y + ry, z]; p.push(...a, ...b, ...c, ...a, ...c, ...d); u.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1); };
    pools.forEach(([X, Y, rx, ry]) => { ry = ry || rx; pq(X, Y, rx, ry, 0.025); pq(X, Y, rx * 0.45, ry * 0.45, 0.03); });   // 外圈柔光＋中心亮點
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2));
    var poolMesh = new T.Mesh(g, poolMat); poolMesh.renderOrder = 3; poolMesh.visible = false; poolMesh.raycast = () => {}; env.add(poolMesh);
  }
  // 燈頭光暈：從上往下看也看得出燈亮著（精靈圖在整組的不等比縮放裡，尺寸要除回去）
  const haloMat = new T.SpriteMaterial({ map: TX.glow, color: 0xffd6a0, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending });
  const haloG = new T.Group(); haloG.visible = false; env.add(haloG);
  halos.forEach(([X, Y, Z, k, raw]) => { const sp = new T.Sprite(haloMat); sp.position.set(X, Y, raw ? Z : Z * PS / SV); sp.scale.set(k / sx, k / sz, 1); sp.raycast = () => {}; haloG.add(sp); });

  /* ===================== 文字：入口招牌、導引牌、分類桶 ===================== */
  const textMesh = (w, h, cw, ch, draw, mtx, parent, mat) => {
    const tex = ctex(cw, ch, draw); tex.wrapS = tex.wrapT = T.ClampToEdgeWrapping;
    const m = mat || new T.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.6 }); if (mat) { m.map = tex; if (m.emissiveMap !== undefined && m.emissive) m.emissiveMap = tex; }
    const g = new T.PlaneGeometry(w, h); g.rotateX(Math.PI / 2); g.applyMatrix4(mtx);
    const me = new T.Mesh(g, m); me.raycast = () => {}; parent.add(me); return me;
  };
  // 招牌字「餘裕之境」：字高 0.36、字厚 0.015，貼在招牌牆南面
  const signMat = new T.MeshStandardMaterial({ transparent: true, roughness: 0.35, metalness: 0.6, color: 0xffffff, emissive: 0xffd9a0, emissiveIntensity: 0.06, envMap: envTex, envMapIntensity: 1 });
  textMesh(2.4, 0.6, 1024, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 152px "Noto Serif TC","Songti TC","PMingLiU","MingLiU",serif'; x.fillStyle = 'rgba(20,18,14,.6)'; x.fillText('餘裕之境', w / 2 + 3, h / 2 + 9); x.fillStyle = '#e8c27e'; x.fillText('餘裕之境', w / 2, h / 2 + 6); },
    new T.Matrix4().makeTranslation(22.5, -0.515, 2.75).multiply(new T.Matrix4().makeScale(PS / sx, 1, PS / SV)), building, signMat);
  textMesh(0.62, 1.0, 256, 412, (x, w, h) => {
    x.clearRect(0, 0, w, h); x.textBaseline = 'middle';
    x.fillStyle = '#e2bd7c'; x.textAlign = 'center'; x.font = '700 58px "Noto Serif TC","Songti TC","PMingLiU",serif'; x.fillText('餘裕之境', w / 2, 62);
    x.fillStyle = '#c9a56d'; x.fillRect(w * 0.12, 112, w * 0.76, 3);
    x.fillStyle = '#eef0ea'; x.textAlign = 'left'; x.font = '600 38px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
    ['→ 主入口', '→ 辦公樓層', '→ 後勤服務'].forEach((t, i) => x.fillText(t, 34, 180 + i * 66));
  }, PM(BD.wayfind[0], BD.wayfind[1], 0).multiply(L4(0.03, -0.062, 0.72)), env);
  BD.bins.forEach(([X, Y, label]) => textMesh(0.4, 0.2, 256, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#f4f1e8'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 70px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif'; x.fillText(label, w / 2, h / 2 + 4); },
    PM(X, Y, 0).multiply(L4(0, -0.267, 0.42)), env));

  /* ===================== 合併成網格 ===================== */
  const NO_CAST = new Set(['earth', 'cutC', 'concI', 'concW', 'epoxy', 'epoxyG', 'concF', 'ledI', 'sheen', 'balGlass', 'paving', 'path', 'walk', 'asphalt', 'paint', 'tactile', 'lawn', 'soil', 'pebble', 'plinth', 'deck', 'strip', 'lamp', 'pathLamp']);
  for (const [k, o] of acc) {
    const [tg, m] = k.split('|');
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(o.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(o.n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(o.u, 2));
    g.computeBoundingSphere();
    const glass = m.startsWith('glass'), mat = glass ? glassMats[+m.slice(5)] : M[m];
    const me = new T.Mesh(g, mat); me.name = 'yuyu-' + m;
    me.castShadow = !NO_CAST.has(m); me.receiveShadow = m !== 'balGlass';
    if (m === 'balGlass') me.renderOrder = 4; if (m === 'sheen') me.renderOrder = 2;
    me.raycast = () => {};   // 點選只找娃娃，外牆不參加，滑鼠移動才不會卡
    (tg === 'b' ? building : env).add(me);
  }
  fans.forEach(f => f.children.forEach(b => { b.castShadow = true; b.raycast = () => {}; }));
  // 地下兩層的照明：每層三盞點光（不投影），讓剖面裡的車、水箱、泵浦有立體感
  const ugLights = [];
  [[-2.7, 0xfff1dc], [-7.4, 0xf2f6ff]].forEach(([z, c]) => [5, 16, 27].forEach(x => { const L = new T.PointLight(c, 12, 14, 1.6); L.position.set(x, -15.5, z); env.add(L); ugLights.push(L); }));

  /* ===================== GPT（Quan 電腦上的 Codex）畫的貼圖：載到就換上，載不到留程式畫的 =====================
   * 原圖在 yuyu/tex/*.png（1536×1024），這裡用的是裁成可平鋪、調淡、縮小過的 jpg（做法見 yuyu/tex/make-tex.py） */
  {
    const TL = new T.TextureLoader(), base = ctx.texBase || 'yuyu/tex/';
    const load = (n, fn) => TL.load(base + n, t => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = ANI; t.wrapS = t.wrapT = T.RepeatWrapping; fn(t); }, undefined, () => {});
    const setMap = (m, t, emis) => { m.map = t; if (emis) m.emissiveMap = t; m.needsUpdate = true; };
    load('office.jpg', t => { t.wrapT = T.ClampToEdgeWrapping; glassMats.slice(1).forEach(m => { m.userData.gpt = true; setMap(m, t, true); applyGlass(m, lastN); }); });
    load('lobby.jpg', t => { t.wrapT = T.ClampToEdgeWrapping; setMap(glassMats[0], t, true); });
    load('fin.jpg', t => { t.repeat.set(2, 1); M.fin.color.set(0xf4e2c6); setMap(M.fin, t); M.finB.color.set(0xd9b58a); setMap(M.finB, t); M.finC.color.set(0xffeacb); setMap(M.finC, t); });
    load('stone.jpg', t => { t.repeat.set(1 / 1.2, 1 / 1.2); M.stoneF.color.set(0xc9c5bf); setMap(M.stoneF, t); });
  }

  /* ===================== 戶外走位資料：給 office3d.js 的 1F 格子地圖用（全部換成場景座標） ===================== */
  const W2 = (X, Y) => ({ x: (X - 16) * sx, z: -(Y - 12) * sz });
  const RW = ([x0, x1, y0, y1]) => { const a = W2(x0, y1), b = W2(x1, y0); return [a.x, b.x, a.z, b.z]; };   // → [xmin, xmax, zmin, zmax]
  const site = {
    // 可以走的地：環繞大樓的鋪面、西側草地花園、北側草地、人行道、坡口、斑馬線
    walk: [[-3.5, 33.75, -5, 27.1], [-8.9, -3.5, -5, 32], [-10.4, -3.5, -3.6, 0.8], [-3.5, 33.75, 27.1, 29.4], [-16, 33.6, -7.8, -5], [13, 19, -8, -7.8], [13.3, 18.7, -20, -8]].map(RW),
    // 走不過去的：大樓牆腳一圈（花帶、落地銅鰭、石柱，主入口前那段空出來）、花槽、雨水花園、車道、座椅、分類桶、車架、雕塑、導引牌
    block: [[-1.6, 11, -1.25, 0.2], [21, 33.4, -1.25, 0.2], [-1.6, 0.2, -1.25, 25.3], [-1.6, 33.4, 23.8, 25.3], [31.8, 33.4, -1.25, 25.3],
      [0, 9, -4.3, -1.9], [22, 32, -4.3, -1.9], [0, 32, 29.5, 31.5], [-7.5, -4.5, 20.5, 25.5], [33.6, 40.4, -8, 28.4],
      [-6.86, -5.24, 1.72, 2.28], [-6.7, -3.3, 9.83, 10.17], [9.56, 10.44, -4.57, -4.43], [-6.6, -4.2, 11.6, 14], [-5.8, -3.5, 27.8, 29.8],
      ...BD.benches.map(([X, Y, deg]) => { const a = deg * Math.PI / 180, hw = 0.95 * PS, hd = 0.36 * PS, ex = Math.abs(Math.cos(a)) * hw + Math.abs(Math.sin(a)) * hd, ey = Math.abs(Math.sin(a)) * hw + Math.abs(Math.cos(a)) * hd; return [X - ex, X + ex, Y - ey, Y + ey]; })].map(RW),
    // 圓形障礙 [x, z, 半徑]：草地上的樹連樹穴花圈、路燈、步道燈、車阻
    posts: [...BD.trees.filter(t => !t[3]).map(([X, Y, k]) => [X, Y, k === 'big' ? 1.45 : 1.2]), [BD.art[0], BD.art[1], 1.35], ...BD.lamps.map(([X, Y]) => [X, Y, 0.2]), ...BD.pathLights.map(([X, Y]) => [X, Y, 0.18]), ...BD.bollards.map(([X, Y]) => [X, Y, 0.15])]
      .map(([X, Y, r]) => { const w = W2(X, Y); return [w.x, w.z, r * (sx + sz) / 2]; }),
    // 長椅座位（花園那三張，前庭兩張貼著花槽只當擺設）：每張兩個位子，面向椅子前方；lift＝座面比辦公椅高多少
    seats: BD.benches.slice(0, 3).flatMap(([X, Y, deg], bi) => { const a = deg * Math.PI / 180; return [-0.45, 0.45].map(lx => { const ly = 0.02, w = W2(X + PS * (lx * Math.cos(a) - ly * Math.sin(a)), Y + PS * (lx * Math.sin(a) + ly * Math.cos(a))); return { x: w.x, z: w.z, h: Math.atan2(Math.sin(a) * sx, Math.cos(a) * sz), lift: 0.455 * PS - 0.38, id: bi * 2 + (lx > 0) }; }); }),
    art: Object.assign(W2(BD.art[0] + 1.75, BD.art[1] - 0.4), { h: -Math.PI / 2 }),   // 站在廣場東側往西看雕塑
    // 散步、聊天的好地方
    spots: [[-2.5, 5], [-2.5, 13], [-2.5, 21], [-7.9, 7.4], [-7.4, 17.4], [-6.6, 26.8], [-8.2, -3.3], [-6.6, 0.2], [3, 26.2], [10, 26.2], [16, 26.2], [24, 26.2], [12.5, -3], [19.5, -3], [16, -4.2], [-2.6, -3.2], [11, 28.4], [26, 28.3]].map(([X, Y]) => W2(X, Y)),
    // 上下班從哪裡出現、消失：斑馬線對面、人行道兩頭
    spawns: [[16, -19.4], [-15.4, -6.4], [33.2, -6.4]].map(([X, Y]) => W2(X, Y)),
    door: W2(16, 0),
    nameAt(x, z) { const X = x / sx + 16, Y = 12 - z / sz; return Y < -7.8 ? '斑馬線' : Y < -5 ? '人行道' : X < -3.5 ? '西側花園' : Y > 27.1 ? '北側草地' : Y > 24 ? '北側步道' : X < 0 ? '西側步道' : X > 32 ? '東側步道' : '前庭廣場'; },
  };

  let lastN = 0;
  const EM_DAY = new T.Color(0xfff2e2), EM_NIGHT = new T.Color(0xffc890);
  const applyGlass = (m, n) => {
    const k = m.userData.k ?? 0.3;
    if (m.userData.gpt) { m.emissive.lerpColors(EM_DAY, EM_NIGHT, n); m.emissiveIntensity = 0.5 + k * 0.25 + n * (k * 0.3 - 0.05); }   // GPT 室內圖本身就亮，夜裡只加一點、轉暖黃
    else m.emissiveIntensity = 0.5 + k * 0.25 + n * (0.25 + k * 0.45);
    m.envMapIntensity = 0.45 - n * 0.35;
  };
  // 雨夜倒影用的光點（BD 座標 X,Y、燈高 h 公尺、亮度 k）：學雨夜街角影片，濕路面會把燈拉成一條長倒影；1F 大廳落地窗的暖光也算
  const lightSpots = [
    ...BD.lamps.map(([X, Y]) => ({ X, Y, h: 4.4, k: 1, w: 0.55 })),
    ...BD.pathLights.map(([X, Y]) => ({ X, Y, h: 0.6, k: 0.6, w: 0.3 })),
    { X: 16, Y: -1.3, h: 3.0, k: 1, w: 1.4, lobby: 1 },
    ...[14.6, 17.4].map(X => ({ X, Y: -1.7, h: 2.4, k: 0.8, w: 1.1, lobby: 1 })),   // 大廳門口兩側（花槽前的鋪面，倒影不會落進花槽）
    { X: 20, Y: 24.42, h: 3.18, k: 0.5, w: 0.35 },
  ];
  return {
    group, env, building, site, lightSpots, ugLights,
    setFloorGlow(i, k) { const m = glassMats[i]; if (m) { m.userData.k = k; applyGlass(m, lastN); } },
    setNight(n) {
      lastN = n;
      glassMats.forEach(m => applyGlass(m, n));
      M.lamp.emissiveIntensity = 0.15 + n * 2.8; M.pathLamp.emissiveIntensity = 0.12 + n * 2.4; M.strip.emissiveIntensity = 0.8 + n * 2.2; M.soffit.emissiveIntensity = 0.15 + n * 0.45;
      signMat.emissiveIntensity = 0.04 + n * 1.2; M.sheen.opacity = 0.32 - n * 0.22;
      poolMat.opacity = n * 0.85; poolMesh.visible = n > 0.03; haloMat.opacity = n * 0.9; haloG.visible = n > 0.03;
      if (envTex) REFL.forEach(k => { const m = M[k]; if (m.userData.e0 == null) m.userData.e0 = m.envMapIntensity; m.envMapIntensity = m.userData.e0 * (1 - n * 0.7); });
    },
    setSeason(se) {   // 高雄常綠樹多：四季差在綠的深淺與色溫；粉花樹只在春天開花，其他季節是綠葉
      const LEAF = ['leafD', 'leafM', 'leafL', 'leafT', 'leafS', 'leafV', 'leafW'], BLOOM = ['bloomA', 'bloomB', 'bloomC'];
      [...LEAF, ...BLOOM].forEach(k => { if (!M[k].userData.c0) M[k].userData.c0 = M[k].color.clone(); });
      const to = { 春: [0xb8d860, 0.12], 夏: [0x2f6a2a, 0.18], 秋: [0xc9a24a, 0.28], 冬: [0x7a8466, 0.24] }[se] || [0xffffff, 0];
      const tint = new T.Color(to[0]);
      LEAF.forEach(k => M[k].color.copy(M[k].userData.c0).lerp(tint, to[1]));
      BLOOM.forEach((k, i) => { const c = M[k].userData.c0.clone(); if (se !== '春') c.copy(M[['leafM', 'leafT', 'leafL'][i]].color); M[k].color.copy(c); });
    },
    tick(t, dt) { const d = Math.min(0.1, dt || 0.016) * 7; fans.forEach((f, i) => (f.rotation.z += d * (i ? 0.92 : 1))); },
  };
}
window.OFFICE_FACADE = { build, SV, LEVELS, BD };
})();
