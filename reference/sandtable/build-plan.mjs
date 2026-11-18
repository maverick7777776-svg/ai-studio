// 夜航沙盤平面圖：算出座標 → 寫 sandtable-plan.json 與 sandtable-plan.svg（再用 Edge 截成 PNG）。
// 用法：node reference/sandtable/build-plan.mjs
// 座標：公尺，原點在桌面中心，x 向右（東）、y 向上（北，平面圖上方）。桌面 3.6 × 2.4。
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const r2 = (v) => Math.round(v * 1000) / 1000;

// ── 桌面、木框、走道 ──
const table = { w: 3.6, h: 2.4 };
const frameW = 0.1;      // 木框寬（在桌面外圈）
const walkW = 0.9;       // 觀賞走道寬（從木框外緣算）

// ── 軌道：圓角矩形環線，逆時針（底邊往東 → 右邊往北 → 頂邊往西 → 左邊往南）──
const TX = 1.45, TY = 0.88, TR = 0.45;   // 半寬、半高、轉角半徑
const straightX = 2 * (TX - TR), straightY = 2 * (TY - TR);
const perimeter = 2 * straightX + 2 * straightY + 2 * Math.PI * TR;
const START = { x: -0.6, y: -TY };       // 起點＝晨庫

// 沿線距離 s（從底邊中點 (0,-TY) 起算，逆時針）→ 座標
function at(s) {
  s = ((s % perimeter) + perimeter) % perimeter;
  const segs = [
    [straightX / 2, (t) => [t, -TY]],
    [Math.PI * TR / 2, (t) => { const a = -Math.PI / 2 + t / TR; return [TX - TR + TR * Math.cos(a), -TY + TR + TR * Math.sin(a)]; }],
    [straightY, (t) => [TX, -TY + TR + t]],
    [Math.PI * TR / 2, (t) => { const a = t / TR; return [TX - TR + TR * Math.cos(a), TY - TR + TR * Math.sin(a)]; }],
    [straightX, (t) => [TX - TR - t, TY]],
    [Math.PI * TR / 2, (t) => { const a = Math.PI / 2 + t / TR; return [-TX + TR + TR * Math.cos(a), TY - TR + TR * Math.sin(a)]; }],
    [straightY, (t) => [-TX, TY - TR - t]],
    [Math.PI * TR / 2, (t) => { const a = Math.PI + t / TR; return [-TX + TR + TR * Math.cos(a), -TY + TR + TR * Math.sin(a)]; }],
    [straightX / 2, (t) => [-TX + TR + t, -TY]],
  ];
  for (const [len, f] of segs) { if (s <= len + 1e-9) return f(s); s -= len; }
  return [0, -TY];
}
const s0 = perimeter - (0 - START.x);    // 晨庫在底邊中點西邊 0.6 m
const track = [];
for (let d = 0; d < perimeter - 1e-9; d += 0.1) { const [x, y] = at(s0 + d); track.push([r2(x), r2(y)]); }
const sOf = (x, y) => { // 找最接近的軌道點，回傳沿線距離（從晨庫起算）
  let best = 0, bd = Infinity;
  for (let d = 0; d < perimeter; d += 0.005) { const [px, py] = at(s0 + d); const dd = (px - x) ** 2 + (py - y) ** 2; if (dd < bd) { bd = dd; best = d; } }
  return r2(best);
};

// ── 五站（x,y 是站區中心，w,h 是站區大小；stop 是火車停靠點，在軌道上）──
const stations = [
  { id: 'dawn-depot', name: '晨庫', note: '車庫基地，起終點；轉車盤直徑 0.24 m', x: -0.6, y: -0.6, w: 0.72, h: 0.36, stop: [-0.6, -TY], turntable: { x: -0.82, y: -0.6, d: 0.24 } },
  { id: 'lantern-ferry', name: '燈籠渡口', note: '河、燈籠橋（軌道過河處）、皮影幕', x: 1.12, y: -0.08, w: 0.4, h: 0.5, stop: [TX, -0.08] },
  { id: 'midnight-mart', name: '十二點便利站', note: '雨夜、販賣機、便利店', x: 0.55, y: 0.62, w: 0.6, h: 0.34, stop: [0.55, TY] },
  { id: 'echo-mine', name: '回聲礦坑', note: '山腳月台、水晶洞口；西側軌道穿隧道', x: -0.62, y: 0.6, w: 0.56, h: 0.3, stop: [-0.62, TY] },
  { id: 'blank-stop', name: '空白站', note: '像還沒畫完的鉛筆白紙地', x: -1.12, y: -0.12, w: 0.4, h: 0.6, stop: [-TX, -0.12] },
].map((st) => ({ ...st, trackS: sOf(...st.stop) }));

// ── 河：從桌緣東側流進來，在燈籠橋穿過軌道，流到中央小池 ──
const river = [[1.8, -0.5], [1.62, -0.46], [1.45, -0.42], [1.25, -0.4], [1.05, -0.36], [0.85, -0.26], [0.68, -0.16], [0.52, -0.1], [0.4, -0.08]];
const riverWidth = 0.1;
const pond = { x: 0.3, y: -0.06, rx: 0.16, ry: 0.1 };
const bridge = { x: TX, y: -0.42, len: 0.22, note: '燈籠橋：軌道過河' };

// ── 山：西北角山體，軌道在 y=0.88 穿隧道 ──
const mountain = [[-1.8, 0.5], [-1.6, 0.56], [-1.42, 0.58], [-1.2, 0.66], [-1.0, 0.76], [-0.92, 0.92], [-0.7, 0.96], [-0.45, 0.98], [-0.3, 1.08], [-0.28, 1.2], [-1.8, 1.2]];
const mountainPeaks = [[-1.45, 0.98, 0.26], [-1.05, 1.04, 0.3], [-0.6, 1.1, 0.22]]; // x, y, 高(m)
const tunnel = { from: [-0.94, TY], to: [-1.42, 0.59], note: '隧道：回聲礦坑西側，軌道進山轉彎再出山', s: [sOf(-0.94, TY), sOf(-1.42, 0.59)] };
const crystalCave = { x: -0.62, y: 1.04, w: 0.16 };

const data = {
  title: '夜航沙盤平面圖（放在餘裕之境辦公大樓 1F 接待大廳）',
  units: 'm', origin: '桌面中心', axes: 'x 向東（右）、y 向北（上）',
  table: { w: table.w, h: table.h, frame: frameW, walkway: walkW,
    frameOuter: { w: r2(table.w + 2 * frameW), h: r2(table.h + 2 * frameW) },
    walkwayOuter: { w: r2(table.w + 2 * (frameW + walkW)), h: r2(table.h + 2 * (frameW + walkW)) } },
  track: { closed: true, direction: '逆時針（俯視）', spacing: 0.1, length: r2(perimeter), gauge: 0.03, shape: { halfW: TX, halfH: TY, cornerR: TR }, start: 'dawn-depot' },
  stations, track_points: undefined,
};
const out = {
  ...data,
  stations,
  track,
  river, riverWidth, pond, bridge,
  mountain, mountainPeaks, tunnel, crystalCave,
};
delete out.track_points;
out.trackInfo = data.track; out.track = track;
writeFileSync(join(here, 'sandtable-plan.json'), JSON.stringify(out, null, 2) + '\n');

// ── 畫 SVG ──
const S = 240, W = 1900, H = 1250, CX = 730, CY = 650;
const X = (x) => r2(CX + x * S), Y = (y) => r2(CY - y * S), L = (v) => r2(v * S);
const pts = (a) => a.map(([x, y]) => `${X(x)},${Y(y)}`).join(' ');
const C = { paper: '#f5f0e6', ink: '#1d1b1a', wood: '#c9a66b', woodDark: '#8a6a3c', walk: '#e4ded2', grid: '#d9d1c2', felt: '#efe7d6', river: '#7f97a8', mountain: '#b8ad9c', purple: '#7a5c99', amber: '#d8902f' };
const fw = table.w / 2 + frameW, fh = table.h / 2 + frameW, ww = fw + walkW, wh = fh + walkW;
const colors = { 'dawn-depot': C.amber, 'lantern-ferry': '#c4562d', 'midnight-mart': '#4d6a8a', 'echo-mine': C.purple, 'blank-stop': '#8c8c8c' };
let g = [];
g.push(`<rect width="${W}" height="${H}" fill="${C.paper}"/>`);
g.push(`<text x="60" y="62" font-size="34" font-weight="700" fill="${C.ink}">夜航沙盤・平面圖</text>`);
g.push(`<text x="60" y="96" font-size="18" fill="#5a544c">餘裕之境辦公大樓 1F 接待大廳｜桌面 3.6 × 2.4 m｜單位：公尺，原點在桌面中心，上方為北</text>`);
// 走道
g.push(`<rect x="${X(-ww)}" y="${Y(wh)}" width="${L(2 * ww)}" height="${L(2 * wh)}" fill="${C.walk}" stroke="#bdb4a4" stroke-width="2" stroke-dasharray="10 6"/>`);
g.push(`<text x="${X(0)}" y="${Y(wh) + 30}" font-size="18" text-anchor="middle" fill="#6b6357">觀賞走道 0.9 m</text>`);
g.push(`<text x="${X(0)}" y="${Y(-wh) - 14}" font-size="18" text-anchor="middle" fill="#6b6357">觀賞走道 0.9 m</text>`);
g.push(`<text x="${X(-ww) + 30}" y="${Y(0)}" font-size="18" text-anchor="middle" fill="#6b6357" transform="rotate(-90 ${X(-ww) + 30} ${Y(0)})">觀賞走道 0.9 m</text>`);
g.push(`<text x="${X(ww) - 30}" y="${Y(0)}" font-size="18" text-anchor="middle" fill="#6b6357" transform="rotate(90 ${X(ww) - 30} ${Y(0)})">觀賞走道 0.9 m</text>`);
// 木框與桌面
g.push(`<rect x="${X(-fw)}" y="${Y(fh)}" width="${L(2 * fw)}" height="${L(2 * fh)}" fill="${C.wood}" stroke="${C.woodDark}" stroke-width="3"/>`);
g.push(`<rect x="${X(-table.w / 2)}" y="${Y(table.h / 2)}" width="${L(table.w)}" height="${L(table.h)}" fill="${C.felt}" stroke="${C.woodDark}" stroke-width="1.5"/>`);
// 0.2 m 格線
for (let x = -1.8; x <= 1.8001; x += 0.2) g.push(`<line x1="${X(x)}" y1="${Y(1.2)}" x2="${X(x)}" y2="${Y(-1.2)}" stroke="${C.grid}" stroke-width="${Math.abs(x) < 1e-6 ? 2 : 1}"/>`);
for (let y = -1.2; y <= 1.2001; y += 0.2) g.push(`<line x1="${X(-1.8)}" y1="${Y(y)}" x2="${X(1.8)}" y2="${Y(y)}" stroke="${C.grid}" stroke-width="${Math.abs(y) < 1e-6 ? 2 : 1}"/>`);
// 山
g.push(`<polygon points="${pts(mountain)}" fill="${C.mountain}" stroke="#7d7263" stroke-width="2"/>`);
for (const [x, y, h] of mountainPeaks) g.push(`<polygon points="${X(x - 0.2)},${Y(y - 0.1)} ${X(x)},${Y(y + 0.1)} ${X(x + 0.2)},${Y(y - 0.1)}" fill="#a3977f" stroke="#7d7263" stroke-width="1.5"/>`);
g.push(`<text x="${X(-1.74)}" y="${Y(1.08)}" font-size="20" font-weight="700" fill="#4e463b">山體</text><text x="${X(-1.74)}" y="${Y(1.08) + 20}" font-size="13" fill="#4e463b">高 0.22–0.3 m</text>`);
// 河與池
g.push(`<polyline points="${pts(river)}" fill="none" stroke="${C.river}" stroke-width="${L(riverWidth)}" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/>`);
g.push(`<ellipse cx="${X(pond.x)}" cy="${Y(pond.y)}" rx="${L(pond.rx)}" ry="${L(pond.ry)}" fill="${C.river}" opacity="0.85"/>`);
g.push(`<text x="${X(0.12)}" y="${Y(-0.3)}" font-size="16" fill="#3d5566">河道（寬 ${riverWidth} m）</text>`);
// 站區
for (const st of stations) {
  const c = colors[st.id];
  g.push(`<rect x="${X(st.x - st.w / 2)}" y="${Y(st.y + st.h / 2)}" width="${L(st.w)}" height="${L(st.h)}" rx="8" fill="${c}" fill-opacity="0.16" stroke="${c}" stroke-width="2.5"/>`);
}
// 隧道段（虛線）、軌道
const tStart = Math.round(tunnel.s[0] / 0.1), tEnd = Math.round(tunnel.s[1] / 0.1);
const loop = [...track, track[0]];
g.push(`<polyline points="${pts(loop)}" fill="none" stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"/>`);
g.push(`<polyline points="${pts(loop)}" fill="none" stroke="${C.felt}" stroke-width="2.5" stroke-dasharray="3 9"/>`);
g.push(`<polyline points="${pts(track.slice(tStart, tEnd + 1))}" fill="none" stroke="${C.mountain}" stroke-width="9"/>`);
g.push(`<polyline points="${pts(track.slice(tStart, tEnd + 1))}" fill="none" stroke="${C.ink}" stroke-width="3" stroke-dasharray="10 7"/>`);
g.push(`<text x="${X(-1.18)}" y="${Y(TY) - 14}" font-size="15" text-anchor="middle" fill="#3a332a">隧道</text>`);
// 中心線點（每 0.1 m）
for (const [x, y] of track) g.push(`<circle cx="${X(x)}" cy="${Y(y)}" r="2.6" fill="${C.amber}"/>`);
// 方向箭頭
for (const s of [1.2, 3.3, 5.4, 7.4]) { const [x1, y1] = at(s0 + s), [x2, y2] = at(s0 + s + 0.06); const a = Math.atan2(-(y2 - y1), x2 - x1) * 180 / Math.PI; g.push(`<polygon points="-11,-8 9,0 -11,8" fill="${C.ink}" transform="translate(${X(x1)} ${Y(y1)}) rotate(${r2(a)})"/>`); }
// 燈籠橋
g.push(`<rect x="${X(bridge.x) - 16}" y="${Y(bridge.y + bridge.len / 2)}" width="32" height="${L(bridge.len)}" fill="none" stroke="#c4562d" stroke-width="3"/>`);
for (const dy of [-0.08, 0, 0.08]) g.push(`<circle cx="${X(bridge.x) + 22}" cy="${Y(bridge.y + dy)}" r="5" fill="${C.amber}" stroke="#c4562d"/>`);
g.push(`<text x="${X(bridge.x) + 34}" y="${Y(bridge.y) + 5}" font-size="15" fill="#7a3519">燈籠橋</text>`);
// 轉車盤、水晶洞口
const tt = stations[0].turntable;
g.push(`<circle cx="${X(tt.x)}" cy="${Y(tt.y)}" r="${L(tt.d / 2)}" fill="none" stroke="${C.ink}" stroke-width="2.5"/><line x1="${X(tt.x - tt.d / 2)}" y1="${Y(tt.y)}" x2="${X(tt.x + tt.d / 2)}" y2="${Y(tt.y)}" stroke="${C.ink}" stroke-width="4"/><line x1="${X(tt.x)}" y1="${Y(tt.y - tt.d / 2)}" x2="${X(tt.x)}" y2="${Y(-TY)}" stroke="${C.ink}" stroke-width="3"/>`);
g.push(`<polygon points="${X(crystalCave.x - 0.08)},${Y(crystalCave.y - 0.04)} ${X(crystalCave.x)},${Y(crystalCave.y + 0.06)} ${X(crystalCave.x + 0.08)},${Y(crystalCave.y - 0.04)}" fill="${C.purple}"/>`);
// 站名與停靠點
const labelPos = { 'dawn-depot': [0.12, -0.03], 'lantern-ferry': [0, -0.03], 'midnight-mart': [0, -0.03], 'echo-mine': [0, -0.03], 'blank-stop': [0, -0.03] };
stations.forEach((st, i) => {
  const c = colors[st.id], [ox, oy] = labelPos[st.id];
  g.push(`<circle cx="${X(st.stop[0])}" cy="${Y(st.stop[1])}" r="12" fill="${c}" stroke="#fff" stroke-width="3"/><text x="${X(st.stop[0])}" y="${Y(st.stop[1]) + 6}" font-size="15" font-weight="700" text-anchor="middle" fill="#fff">${i + 1}</text>`);
  g.push(`<text x="${X(st.x + ox)}" y="${Y(st.y + oy)}" font-size="21" font-weight="700" text-anchor="middle" fill="${C.ink}">${st.name}</text>`);
});
g.push(`<text x="${X(0)}" y="${Y(0.22)}" font-size="16" text-anchor="middle" fill="#8a8170">＋ 原點 (0, 0)</text>`);
// 尺寸標註
g.push(`<line x1="${X(-1.8)}" y1="${Y(-wh) + 40}" x2="${X(1.8)}" y2="${Y(-wh) + 40}" stroke="${C.ink}" stroke-width="1.5"/><text x="${X(0)}" y="${Y(-wh) + 34}" font-size="15" text-anchor="middle" fill="${C.ink}">桌面 3.6 m（木框外 3.8 m、含走道 5.6 m）</text>`);
// 圖例
const lx = 1430; let ly = 150;
g.push(`<rect x="${lx - 20}" y="${ly - 40}" width="450" height="1010" rx="12" fill="#fffdf8" stroke="#d6cdbd"/>`);
g.push(`<text x="${lx}" y="${ly}" font-size="22" font-weight="700" fill="${C.ink}">沿線五站（逆時針）</text>`); ly += 40;
stations.forEach((st, i) => {
  g.push(`<circle cx="${lx + 12}" cy="${ly - 6}" r="12" fill="${colors[st.id]}"/><text x="${lx + 12}" y="${ly}" font-size="15" font-weight="700" text-anchor="middle" fill="#fff">${i + 1}</text>`);
  g.push(`<text x="${lx + 34}" y="${ly}" font-size="19" font-weight="700" fill="${C.ink}">${st.name}</text><text x="${lx + 34}" y="${ly + 22}" font-size="14" fill="#5a544c">${st.note}</text><text x="${lx + 34}" y="${ly + 42}" font-size="13" fill="#7a7266">站區中心 (${st.x}, ${st.y})・大小 ${st.w} × ${st.h} m</text><text x="${lx + 34}" y="${ly + 61}" font-size="13" fill="#7a7266">停靠點 (${st.stop.join(', ')})・距晨庫 ${st.trackS} m</text>`);
  ly += 96;
});
ly += 10;
g.push(`<text x="${lx}" y="${ly}" font-size="22" font-weight="700" fill="${C.ink}">圖例</text>`); ly += 34;
const leg = [
  [(ly) => `<line x1="${lx}" y1="${ly - 6}" x2="${lx + 26}" y2="${ly - 6}" stroke="${C.ink}" stroke-width="7"/><circle cx="${lx + 13}" cy="${ly - 6}" r="2.6" fill="${C.amber}"/>`, `軌道中心線，每 0.1 m 一點（共 ${track.length} 點，全長 ${r2(perimeter)} m）`],
  [(ly) => `<line x1="${lx}" y1="${ly - 6}" x2="${lx + 26}" y2="${ly - 6}" stroke="${C.ink}" stroke-width="3" stroke-dasharray="6 4"/>`, '隧道段（穿過山體）'],
  [(ly) => `<line x1="${lx}" y1="${ly - 6}" x2="${lx + 26}" y2="${ly - 6}" stroke="${C.river}" stroke-width="10"/>`, '河道，東側桌緣流入中央小池'],
  [(ly) => `<rect x="${lx}" y="${ly - 16}" width="26" height="18" fill="${C.mountain}" stroke="#7d7263"/>`, '山的範圍（西北角）'],
  [(ly) => `<rect x="${lx}" y="${ly - 16}" width="26" height="18" fill="${C.wood}" stroke="${C.woodDark}"/>`, '桌緣木框，寬 0.1 m'],
  [(ly) => `<rect x="${lx}" y="${ly - 16}" width="26" height="18" fill="${C.walk}" stroke="#bdb4a4" stroke-dasharray="4 3"/>`, '觀賞走道，四周 0.9 m'],
  [(ly) => `<rect x="${lx}" y="${ly - 16}" width="26" height="18" fill="#999" fill-opacity="0.16" stroke="#777"/>`, '站區範圍（中心 x,y ＋ 寬×高）'],
];
for (const [icon, txt] of leg) { g.push(icon(ly)); g.push(`<text x="${lx + 38}" y="${ly}" font-size="15" fill="${C.ink}">${txt}</text>`); ly += 30; }
ly += 14;
g.push(`<text x="${lx}" y="${ly}" font-size="14" fill="#5a544c">格線每 0.2 m；粗線是 x=0、y=0。</text>`); ly += 22;
g.push(`<text x="${lx}" y="${ly}" font-size="14" fill="#5a544c">座標檔：sandtable-plan.json（同資料夾）</text>`);

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Microsoft JhengHei, Noto Sans TC, sans-serif">\n${g.join('\n')}\n</svg>\n`;
writeFileSync(join(here, 'sandtable-plan.svg'), svg);
console.log(`track ${track.length} pts, length ${r2(perimeter)} m; stations ${stations.map((s) => `${s.name}@${s.trackS}`).join(', ')}`);
