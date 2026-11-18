/* 螢幕畫面：用畫布畫，貼在 3D 螢幕上。
 * 漂價廳的畫面直接讀操盤室的官方資料（data/trading-room.js，證交所收盤資料），和 trading-room.html 同一份。
 * 只做研究整理，不是買賣建議（畫面上會寫）。
 */
import * as THREE from 'three';

const TR = () => window.TRADING_ROOM || null;
const UP = '#ff5a5f', DN = '#2fc98a', INK = '#0b1016', GRID = 'rgba(160,190,210,.14)', TXT = '#d9e4ec', MUTE = '#7f93a3', GOLD = '#e2bf72';
const FONT = '"Noto Sans TC","PingFang TC","Microsoft JhengHei",system-ui,sans-serif';
const fmt = (n, d = 2) => n == null ? '—' : Number(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const sgn = n => (n > 0 ? '+' : '') + fmt(n);
const col = n => n > 0 ? UP : n < 0 ? DN : MUTE;   // 台股慣例：紅漲綠跌

function base(x, w, h, title, sub) {
  x.fillStyle = INK; x.fillRect(0, 0, w, h);
  x.fillStyle = '#121a22'; x.fillRect(0, 0, w, 44);
  x.fillStyle = GOLD; x.font = `bold 22px ${FONT}`; x.textBaseline = 'middle'; x.fillText(title, 16, 23);
  if (sub) { x.fillStyle = MUTE; x.font = `15px ${FONT}`; x.textAlign = 'right'; x.fillText(sub, w - 14, 23); x.textAlign = 'left'; }
}
function disclaimer(x, w, h) {
  x.fillStyle = 'rgba(226,191,114,.12)'; x.fillRect(0, h - 26, w, 26);
  x.fillStyle = GOLD; x.font = `13px ${FONT}`; x.textBaseline = 'middle'; x.fillText('研究整理・不構成買賣建議・資料：證交所收盤行情', 12, h - 13);
}

/* ---- 漂價廳：加權指數 K 線＋均線 ---- */
function taiex(x, w, h) {
  const D = TR(); base(x, w, h, '加權指數・日 K', D ? D.date + ' 收盤' : '');
  if (!D) return noData(x, w, h);
  const t = D.taiex, H = D.taiexHist || [];
  x.font = `bold 40px ${FONT}`; x.fillStyle = col(t.change); x.fillText(fmt(t.close), 16, 80); const tw = x.measureText(fmt(t.close)).width;
  x.font = `22px ${FONT}`; x.fillText(`${sgn(t.change)}（${sgn(t.pct)}%）`, 16 + tw + 14, 82);
  const top = 110, bot = h - 120, left = 16, right = w - 70;
  const lo = Math.min(...H.map(d => d.l)), hi = Math.max(...H.map(d => d.h)), Y = v => bot - (v - lo) / (hi - lo) * (bot - top);
  x.strokeStyle = GRID; x.lineWidth = 1; x.fillStyle = MUTE; x.font = `13px ${FONT}`;
  for (let i = 0; i <= 4; i++) { const v = lo + (hi - lo) * i / 4, y = Y(v); x.beginPath(); x.moveTo(left, y); x.lineTo(right, y); x.stroke(); x.fillText(fmt(v, 0), right + 6, y); }
  const bw = (right - left) / H.length;
  H.forEach((d, i) => { const cx = left + bw * (i + 0.5), c = d.c >= d.o ? UP : DN; x.strokeStyle = x.fillStyle = c;
    x.beginPath(); x.moveTo(cx, Y(d.h)); x.lineTo(cx, Y(d.l)); x.stroke();
    const y1 = Y(Math.max(d.o, d.c)), y2 = Y(Math.min(d.o, d.c)); x.fillRect(cx - bw * 0.35, y1, bw * 0.7, Math.max(1.5, y2 - y1)); });
  [['ma5', '#f4d35e'], ['ma20', '#b48cff'], ['ma60', '#5ec8f4']].forEach(([k, c]) => { x.strokeStyle = c; x.lineWidth = 2; x.beginPath(); let on = false;
    H.forEach((d, i) => { if (d[k] == null) return; const px = left + bw * (i + 0.5); on ? x.lineTo(px, Y(d[k])) : x.moveTo(px, Y(d[k])); on = true; }); x.stroke(); });
  // 量
  const vmax = Math.max(...H.map(d => d.v)), vb = h - 34, vt = bot + 12;
  H.forEach((d, i) => { x.fillStyle = d.c >= d.o ? 'rgba(255,90,95,.55)' : 'rgba(47,201,138,.55)'; const vh = d.v / vmax * (vb - vt); x.fillRect(left + bw * i + bw * 0.15, vb - vh, bw * 0.7, vh); });
  x.font = `13px ${FONT}`; [['MA5', '#f4d35e'], ['MA20', '#b48cff'], ['MA60', '#5ec8f4']].forEach(([n, c], i) => { x.fillStyle = c; x.fillText(n, right - 170 + i * 60, top - 8); });
  disclaimer(x, w, h);
}
/* ---- 漂價廳：類股熱力圖 ---- */
function sectors(x, w, h) {
  const D = TR(); base(x, w, h, '類股漲跌熱力圖', D ? D.date : '');
  if (!D) return noData(x, w, h);
  const S = (D.sectors || []).slice().sort((a, b) => b.pct - a.pct);
  const cols = 6, rows = Math.ceil(S.length / cols), cw = (w - 20) / cols, ch = (h - 44 - 36) / rows;
  S.forEach((s, i) => { const cx = 10 + (i % cols) * cw, cy = 50 + Math.floor(i / cols) * ch, k = Math.min(1, Math.abs(s.pct) / 6);
    x.fillStyle = s.pct >= 0 ? `rgba(229,72,77,${0.15 + k * 0.75})` : `rgba(31,157,107,${0.15 + k * 0.75})`; x.fillRect(cx + 2, cy + 2, cw - 4, ch - 4);
    x.fillStyle = '#fff'; x.font = `bold 15px ${FONT}`; x.fillText(s.name, cx + 8, cy + ch * 0.38); x.font = `14px ${FONT}`; x.fillText(sgn(s.pct) + '%', cx + 8, cy + ch * 0.72); });
  disclaimer(x, w, h);
}
/* ---- 漂價廳：市場寬度＋法人＋摘要 ---- */
function breadth(x, w, h) {
  const D = TR(); base(x, w, h, '市場寬度・三大法人', D ? D.date : '');
  if (!D) return noData(x, w, h);
  const b = D.breadth, tot = b.up + b.down + b.flat, y0 = 70;
  x.font = `17px ${FONT}`; x.fillStyle = TXT; x.fillText(`上漲 ${b.up}　下跌 ${b.down}　平盤 ${b.flat}`, 16, y0);
  x.fillStyle = UP; x.fillRect(16, y0 + 18, (w - 32) * b.up / tot, 22); x.fillStyle = MUTE; x.fillRect(16 + (w - 32) * b.up / tot, y0 + 18, (w - 32) * b.flat / tot, 22); x.fillStyle = DN; x.fillRect(16 + (w - 32) * (b.up + b.flat) / tot, y0 + 18, (w - 32) * b.down / tot, 22);
  x.fillStyle = TXT; x.fillText(`漲停 ${b.limitUp}　跌停 ${b.limitDown}　成交 ${fmt(D.turnover.total / 1e8, 0)} 億`, 16, y0 + 66);
  const I = D.inst, items = [['外資', I.foreign], ['投信', I.trust], ['自營商', I.dealer], ['合計', I.total]], mx = Math.max(...items.map(i => Math.abs(i[1])));
  items.forEach(([n, v], i) => { const yy = y0 + 110 + i * 40, mid = w / 2 + 40, len = v / mx * (w / 2 - 80);
    x.fillStyle = TXT; x.fillText(n, 16, yy + 12); x.fillStyle = col(v); x.fillRect(Math.min(mid, mid + len), yy, Math.abs(len), 22);
    x.fillStyle = TXT; x.fillText(sgn(v) + ' 億', 100, yy + 12); });
  x.strokeStyle = GRID; x.beginPath(); x.moveTo(w / 2 + 40, y0 + 100); x.lineTo(w / 2 + 40, y0 + 270); x.stroke();
  wrap(x, D.summary || '', 16, y0 + 300, w - 32, 22, `15px ${FONT}`, MUTE, 5);
  disclaimer(x, w, h);
}
/* ---- 漂價廳：研究候選／風險名單／漲幅 ---- */
function list(kind) {
  return (x, w, h) => {
    const D = TR(); const T = { cards: '研究候選（非建議）', risks: '風險名單', gainers: '成交前段漲幅', news: '重大訊息' }[kind];
    base(x, w, h, T, D ? D.date : ''); if (!D) return noData(x, w, h);
    const rows = kind === 'gainers' ? (D.movers && D.movers.gainers) || [] : kind === 'news' ? D.news || [] : D[kind] || [];
    x.font = `16px ${FONT}`;
    rows.slice(0, Math.floor((h - 90) / 34)).forEach((r, i) => { const y = 66 + i * 34;
      x.fillStyle = i % 2 ? 'rgba(255,255,255,.03)' : 'transparent'; x.fillRect(8, y - 16, w - 16, 32);
      if (kind === 'news') { x.fillStyle = GOLD; x.fillText(`${r.code} ${r.name}`, 14, y); x.fillStyle = TXT; x.fillText(String(r.title).slice(0, Math.floor((w - 150) / 16)), 140, y); return; }
      x.fillStyle = MUTE; x.fillText(r.code, 14, y); x.fillStyle = TXT; x.fillText(r.name, 78, y);
      x.fillStyle = col(r.pct); x.textAlign = 'right'; x.fillText(fmt(r.close), w * 0.62, y); x.fillText(sgn(r.pct) + '%', w * 0.8, y); x.textAlign = 'left';
      x.fillStyle = MUTE; x.font = `13px ${FONT}`; x.fillText((r.tags || []).slice(0, 2).join('・'), w * 0.82, y); x.font = `16px ${FONT}`; });
    disclaimer(x, w, h);
  };
}
function noData(x, w, h) { x.fillStyle = MUTE; x.font = `18px ${FONT}`; x.fillText('等待今日收盤資料', 16, h / 2); }
function wrap(x, text, px, py, mw, lh, font, color, maxL = 99) {
  x.font = font; x.fillStyle = color; let line = '', n = 0;
  for (const ch of text) { if (x.measureText(line + ch).width > mw) { x.fillText(line, px, py + n * lh); line = ch; if (++n >= maxL) return; } else line += ch; }
  x.fillText(line, px, py + n * lh);
}

/* ---- 其他館的畫面 ---- */
function code(seed) {
  return (x, w, h) => {
    x.fillStyle = '#0d1117'; x.fillRect(0, 0, w, h); x.fillStyle = '#161b22'; x.fillRect(0, 0, w, 30); x.fillRect(0, 30, 120, h);
    ['src', ' world', '  main.js', '  people.js', ' tools', ' tests'].forEach((t, i) => { x.fillStyle = i === 2 ? '#e6edf3' : '#7d8590'; x.font = `13px monospace`; x.fillText(t, 10, 52 + i * 20); });
    let s = seed * 997; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const C = ['#ff7b72', '#79c0ff', '#d2a8ff', '#a5d6ff', '#7ee787', '#e6edf3', '#ffa657'];
    for (let i = 0; i < Math.floor((h - 40) / 18); i++) { let px = 160 + Math.floor(r() * 4) * 18; x.fillStyle = '#6e7681'; x.font = '12px monospace'; x.fillText(String(i + 1), 128, 48 + i * 18);
      const n = 1 + Math.floor(r() * 5); for (let k = 0; k < n; k++) { const len = 20 + r() * 110; x.fillStyle = C[Math.floor(r() * C.length)]; x.fillRect(px, 40 + i * 18, len, 8); px += len + 8; if (px > w - 20) break; } }
  };
}
function design(seed) {
  return (x, w, h) => {
    x.fillStyle = '#1e1e1e'; x.fillRect(0, 0, w, h); x.fillStyle = '#2c2c2c'; x.fillRect(0, 0, w, 32); x.fillRect(0, 32, 54, h); x.fillRect(w - 150, 32, 150, h);
    const g = x.createLinearGradient(80, 60, w - 180, h - 40); g.addColorStop(0, seed % 2 ? '#2b6b8a' : '#7a3b5c'); g.addColorStop(1, '#f1d9a0');
    x.fillStyle = '#f6f0e4'; x.fillRect(80, 56, w - 250, h - 90); x.fillStyle = g; x.beginPath(); x.arc(80 + (w - 250) * 0.45, 56 + (h - 90) * 0.5, (h - 90) * 0.32, 0, 7); x.fill();
    x.fillStyle = '#1d1a24'; x.font = `bold 28px ${FONT}`; x.fillText(seed % 2 ? '萬錨行' : '漂域', 100, 100);
    ['#7b5bc4', '#e2bf72', '#2fc98a', '#ff5a5f', '#5ec8f4', '#1d1a24'].forEach((c, i) => { x.fillStyle = c; x.fillRect(w - 138 + (i % 3) * 42, 50 + Math.floor(i / 3) * 42, 36, 36); });
  };
}
function audit() {
  return (x, w, h) => {
    x.fillStyle = '#f4f1ea'; x.fillRect(0, 0, w, h); x.fillStyle = '#d8d2c4'; x.fillRect(w / 2 - 1, 0, 2, h);
    for (let i = 0; i < Math.floor(h / 22); i++) { const y = 10 + i * 22; const t = i % 7; if (t === 2) { x.fillStyle = 'rgba(229,72,77,.18)'; x.fillRect(0, y - 4, w / 2, 20); } if (t === 2 || t === 5) { x.fillStyle = 'rgba(47,201,138,.2)'; x.fillRect(w / 2, y - 4, w / 2, 20); }
      x.fillStyle = '#8a8496'; x.fillRect(16, y + 2, 40 + (i * 37) % 160, 8); x.fillRect(w / 2 + 16, y + 2, 40 + (i * 53) % 170, 8); }
    x.fillStyle = '#d0505a'; x.font = `bold 20px ${FONT}`; x.fillText('驗圖 ✓ 3　✗ 1', w - 170, h - 18);
  };
}
function contract() {
  return (x, w, h) => {
    x.fillStyle = '#ece6da'; x.fillRect(0, 0, w, h); x.fillStyle = '#fffdf8'; x.fillRect(w * 0.18, 14, w * 0.64, h - 28);
    x.fillStyle = '#1d1a24'; x.font = `bold 20px ${FONT}`; x.fillText('錨契・第 7 條', w * 0.22, 46);
    for (let i = 0; i < 12; i++) { x.fillStyle = i === 4 ? 'rgba(226,191,114,.6)' : '#b9b2a4'; x.fillRect(w * 0.22, 66 + i * 18, w * (0.4 + ((i * 13) % 17) / 80), 7); }
    x.strokeStyle = '#c4302b'; x.lineWidth = 3; x.beginPath(); x.arc(w * 0.7, h - 54, 26, 0, 7); x.stroke(); x.fillStyle = '#c4302b'; x.font = `bold 16px ${FONT}`; x.fillText('錨', w * 0.7 - 8, h - 48);
  };
}
function kanban() {
  return (x, w, h) => {
    x.fillStyle = '#10161d'; x.fillRect(0, 0, w, h); const cols = ['待辦', '進行中', '審查', '完成'], cw = (w - 20) / 4;
    cols.forEach((c, i) => { x.fillStyle = '#1a232d'; x.fillRect(10 + i * cw + 4, 10, cw - 8, h - 20); x.fillStyle = GOLD; x.font = `bold 18px ${FONT}`; x.fillText(c, 22 + i * cw, 36);
      for (let k = 0; k < 4 - (i % 2); k++) { x.fillStyle = ['#2b6b8a', '#7b5bc4', '#b8893e', '#2f8f6a'][(i + k) % 4]; x.fillRect(18 + i * cw, 52 + k * 58, cw - 24, 48); x.fillStyle = 'rgba(255,255,255,.75)'; x.fillRect(26 + i * cw, 64 + k * 58, (cw - 50) * (0.5 + ((i + k) % 3) / 6), 8); } });
  };
}
export const PAINT = { taiex, sectors, breadth, cards: list('cards'), risks: list('risks'), gainers: list('gainers'), news: list('news'), code, design, audit: audit(), contract: contract(), kanban: kanban() };
export const ANIM = [];   // 每幀要動的東西（跑馬燈）：fn(dt)

/* 畫一次就快取成貼圖（同一個畫面多台螢幕共用） */
const cache = {};
export function screenTex(key, painter, w = 1024, h = 640) {
  if (cache[key]) return cache[key];
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.textBaseline = 'middle';
  painter(x, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return (cache[key] = t);
}
const screenMats = {};
export function screenMat(key, painter, w, h) {
  if (screenMats[key]) return screenMats[key];
  const t = screenTex(key, painter, w, h);
  return (screenMats[key] = new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.85, roughness: 0.25, metalness: 0 }));
}
