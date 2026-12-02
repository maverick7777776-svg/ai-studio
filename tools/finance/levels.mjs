#!/usr/bin/env node
// 個股技術關卡圖（刻線師）
// 用法：node tools/finance/levels.mjs 1326 6152 [--out 資料夾] [--months 7] [--show 60]
//       部位（選填，只在本機）：--pos 1326:75:19,6152:20.9:20   （代號:成本均價:股數）
//       或寫在 studio.local.json → { "positions": { "1326": { "cost": 75, "shares": 19 } } }（已 gitignore）
// 產出：<代號>-關卡圖.svg／.png、<代號>-關卡.md、<代號>-關卡.json
//
// 紅線（投信投顧法第 4 條）：只做技術研究。每個價位都由公開、可重算的方法得出並寫明依據；
// 「停利／防守／加碼」只是關卡類型的名字，不是叫人買賣，不自動下單、不給目標價。
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const codes = argv.filter((a, i) => /^\d{4,6}[A-Z]?$/.test(a) && !String(argv[i - 1] || '').startsWith('--'));
const OUT = path.resolve(opt('--out', path.join(ROOT, '.cache', 'levels', 'out')));
const MONTHS = Number(opt('--months', 7));
const SHOW = Number(opt('--show', 60));
const LOOK = Number(opt('--lookback', 120));
const CACHE = path.join(ROOT, '.cache', 'levels');
fs.mkdirSync(CACHE, { recursive: true });
fs.mkdirSync(OUT, { recursive: true });

const sleep = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const log = (...a) => console.error('[刻線師]', ...a);
let lastTwse = 0;

function get(url, tries = 6) {
  for (let i = 0; i < tries; i++) {
    const w = 3000 - (Date.now() - lastTwse); if (w > 0) sleep(w); lastTwse = Date.now();
    try {
      const t = execFileSync('curl', ['-sS', '--http1.1', '-m', '60', '-A', 'Mozilla/5.0 (ai-studio levels)', url], { encoding: 'utf8', maxBuffer: 32 << 20, stdio: ['ignore', 'pipe', 'pipe'] }).trim();
      if (t.startsWith('{')) return JSON.parse(t);
      throw new Error('不是 JSON（證交所暫時阻擋）');
    } catch (e) {
      log(`重試 ${i + 1}/${tries}（${String(e.message).split('\n')[0].slice(0, 60)}）`);
      sleep(5000 * (i + 1));
    }
  }
  return null;
}

const num = s => { const t = String(s ?? '').replace(/,/g, '').trim(); const n = Number(t); return t && Number.isFinite(n) ? n : null; };
const roc = s => { const [y, m, d] = s.split('/'); return `${Number(y) + 1911}-${m}-${d}`; };
const r2 = n => Math.round(n * 100) / 100;
const tick = p => p < 10 ? 0.01 : p < 50 ? 0.05 : p < 100 ? 0.1 : p < 500 ? 0.5 : p < 1000 ? 1 : 5; // 台股升降單位
const snap = p => { const t = tick(p); return r2(Math.round(p / t) * t); };
const fmt = p => { const t = tick(p); return p.toFixed(t >= 1 ? 0 : t >= 0.1 ? 1 : 2); };
const pct = (a, b) => (a / b - 1) * 100;
const sp = n => (n >= 0 ? '+' : '') + n.toFixed(1) + '%';
const md = s => s.slice(5).replace('-', '/');

// ---------- 資料：證交所 STOCK_DAY（上市）；查不到再試櫃買 ----------
let DATASRC = '臺灣證券交易所「個股日成交資訊」STOCK_DAY', DATASRC_SHORT = '證交所 STOCK_DAY';
function monthsBack(n) {
  const tw = new Date(Date.now() + 8 * 3600e3); const out = [];
  for (let i = n - 1; i >= 0; i--) { const d = new Date(Date.UTC(tw.getUTCFullYear(), tw.getUTCMonth() - i, 1)); out.push(d.toISOString().slice(0, 10).replace(/-/g, '')); }
  return out;
}
function loadDaily(code) {
  const rows = []; let name = code; const src = []; let miss = 0;
  const thisMonth = monthsBack(1)[0];
  for (const m of monthsBack(MONTHS).reverse()) {
    const f = path.join(CACHE, `${code}-${m}.json`);
    let j = null;
    const fresh = fs.existsSync(f) && (m !== thisMonth || Date.now() - fs.statSync(f).mtimeMs < 3600e3);
    if (fresh) { try { j = JSON.parse(fs.readFileSync(f, 'utf8')); } catch { j = null; } }
    const url = `https://www.twse.com.tw/rwd/zh/afterTrading/STOCK_DAY?date=${m}&stockNo=${code}&response=json`;
    if (!j) { j = get(url); if (j) fs.writeFileSync(f, JSON.stringify(j)); }
    if (!j || j.stat !== 'OK') { if (j && /查詢無資料|沒有符合/.test(j.stat || '')) { if (!rows.length && ++miss >= 2) break; continue; } log(`${code} ${m} 抓不到：${j?.stat || '連線失敗'}`); continue; }
    name = (j.title || '').split(' ')[2] || name;
    src.push(url.replace('&response=json', ''));
    for (const r of j.data) {
      const o = num(r[3]), h = num(r[4]), l = num(r[5]), c = num(r[6]);
      if (o == null || c == null) continue; // 停牌
      rows.push({ d: roc(r[0]), v: Math.round(num(r[1]) / 1000), o, h, l, c });
    }
  }
  if (!rows.length) return loadDailyTpex(code);
  rows.sort((a, b) => a.d < b.d ? -1 : 1); src.reverse();
  DATASRC = '臺灣證券交易所「個股日成交資訊」STOCK_DAY'; DATASRC_SHORT = '證交所 STOCK_DAY';
  return { name, rows, src, ex: 'tse' };
}
// 上櫃：櫃買中心「個股日成交資訊」tradingStock（張數、仟元；欄位：日期、張數、仟元、開、高、低、收、漲跌、筆數）
function loadDailyTpex(code) {
  const rows = []; let name = code; const src = [];
  const thisMonth = monthsBack(1)[0];
  for (const m of monthsBack(MONTHS)) {
    const f = path.join(CACHE, `otc-${code}-${m}.json`);
    let j = null;
    const fresh = fs.existsSync(f) && (m !== thisMonth || Date.now() - fs.statSync(f).mtimeMs < 3600e3);
    if (fresh) { try { j = JSON.parse(fs.readFileSync(f, 'utf8')); } catch { j = null; } }
    const url = `https://www.tpex.org.tw/www/zh-tw/afterTrading/tradingStock?code=${code}&date=${m.slice(0, 4)}/${m.slice(4, 6)}/01&response=json`;
    if (!j) { j = get(url); if (j && j.stat === 'ok') fs.writeFileSync(f, JSON.stringify(j)); }
    const data = j?.tables?.[0]?.data;
    if (!j || j.stat !== 'ok' || !data) { log(`${code} ${m} 櫃買抓不到：${j?.stat || '連線失敗'}`); continue; }
    name = j.name || name;
    src.push(url.replace('&response=json', ''));
    for (const r of data) {
      const o = num(r[3]), h = num(r[4]), l = num(r[5]), c = num(r[6]);
      if (o == null || c == null) continue;
      rows.push({ d: roc(r[0]), v: Math.round(num(r[1])), o, h, l, c });
    }
  }
  if (!rows.length) throw new Error(`${code} 證交所與櫃買中心都查無日成交資料`);
  DATASRC = '櫃買中心「個股日成交資訊」tradingStock'; DATASRC_SHORT = '櫃買中心 tradingStock';
  return { name, rows, src, ex: 'otc' };
}

// ---------- 候選價位 ----------
const sma = (a, n, i) => i + 1 < n ? null : a.slice(i + 1 - n, i + 1).reduce((s, x) => s + x.c, 0) / n;

function candidates(rows) {
  const N = rows.length, i0 = Math.max(0, N - LOOK), last = rows[N - 1], C = last.c, out = [];
  const add = (p, kind, why, w = 1, d = null) => out.push({ p: r2(p), kind, why, w, d });
  // 1. 轉折高低點（左右各 3 根K棒都不比它高／低）
  for (let i = i0 + 3; i < N; i++) {
    const win = rows.slice(i - 3, Math.min(N, i + 4));
    const right = Math.min(3, N - 1 - i);
    if (right < 2) continue; // 太新還沒確認
    if (win.every(x => x === rows[i] || x.h <= rows[i].h)) add(rows[i].h, 'swingH', `${md(rows[i].d)} 波段高點`, 2, rows[i].d);
    if (win.every(x => x === rows[i] || x.l >= rows[i].l)) add(rows[i].l, 'swingL', `${md(rows[i].d)} 波段低點`, 2, rows[i].d);
  }
  // 2. 未回補跳空缺口
  for (let i = Math.max(1, i0); i < N; i++) {
    const a = rows[i - 1], b = rows[i];
    if (b.l > a.h) { // 向上跳空：之後最低價若跌進去就縮小
      const after = rows.slice(i + 1); const minL = after.length ? Math.min(...after.map(x => x.l)) : Infinity;
      if (minL > a.h) { const top = Math.min(b.l, minL); add(a.h, 'gapUp', `${md(b.d)} 向上跳空缺口下緣（缺口 ${fmt(a.h)}–${fmt(top)} 未回補）`, 2, b.d); add(top, 'gapUp', `${md(b.d)} 向上跳空缺口上緣`, 1, b.d); }
    }
    if (b.h < a.l) { // 向下跳空
      const after = rows.slice(i + 1); const maxH = after.length ? Math.max(...after.map(x => x.h)) : -Infinity;
      if (maxH < a.l) { const bot = Math.max(b.h, maxH); add(a.l, 'gapDn', `${md(b.d)} 向下跳空缺口上緣（缺口 ${fmt(bot)}–${fmt(a.l)} 未回補）`, 2, b.d); add(bot, 'gapDn', `${md(b.d)} 向下跳空缺口下緣`, 1, b.d); }
    }
  }
  // 3. 均線（20／60／120 日，現值）
  for (const n of [10, 20, 60, 120]) { const m = sma(rows, n, N - 1); if (m) add(m, 'ma', `${n} 日均線 ${fmt(m)}`, n === 10 ? 0.5 : 1.5); }
  // 4. 斐波那契：回看區間內最高與最低之間
  const seg = rows.slice(i0); let hi = seg[0], lo = seg[0];
  for (const x of seg) { if (x.h > hi.h) hi = x; if (x.l < lo.l) lo = x; }
  const up = hi.d > lo.d; // 先低後高＝上漲段，回檔看支撐；先高後低＝下跌段，反彈看壓力
  const fib = { hi, lo, up };
  for (const r of [0.236, 0.382, 0.5, 0.618, 0.786]) {
    const p = up ? hi.h - r * (hi.h - lo.l) : lo.l + r * (hi.h - lo.l);
    add(p, 'fib', `${md(lo.d)} 低 ${fmt(lo.l)} ↔ ${md(hi.d)} 高 ${fmt(hi.h)} 的 ${(r * 100).toFixed(1)}% ${up ? '回檔位' : '反彈位'}`, r === 0.5 || r === 0.618 ? 1.5 : 1);
  }
  // 5. 成交密集區（收盤價分箱、量加權，取量最大的幾箱）
  const step = Math.max(tick(C), C * 0.01); const bins = new Map();
  for (const x of seg) { const k = Math.floor(x.c / step); bins.set(k, (bins.get(k) || 0) + x.v); }
  const tot = [...bins.values()].reduce((s, v) => s + v, 0);
  [...bins.entries()].filter(([k]) => k !== Math.floor(C / step)).sort((a, b) => b[1] - a[1]).slice(0, 4).forEach(([k, v]) => { // 現價所在那一箱不算（價格就在裡面，不是上方或下方的關卡）
    add((k + 0.5) * step, 'vol', `成交密集區 ${fmt(k * step)}–${fmt((k + 1) * step)}（回看 ${seg.length} 日成交量的 ${(v / tot * 100).toFixed(0)}%）`, 1.5);
  });
  // 6. 整理區低點：最近 3 根以外、最近 10 根K棒的最低點（近期箱型下緣）
  const box = rows.slice(Math.max(0, N - 10), N - 1); const bl = box.reduce((a, x) => x.l < a.l ? x : a, box[0]);
  add(bl.l, 'boxL', `近 10 日整理區最低價（${md(bl.d)}）`, 1.5, bl.d);
  return { out, C, fib };
}

function cluster(cands, C) {
  const tol = C * 0.012; const s = [...cands].sort((a, b) => a.p - b.p); const zones = [];
  for (const c of s) {
    const z = zones[zones.length - 1];
    if (z && c.p - z.lo <= tol) { z.items.push(c); z.hi = Math.max(z.hi, c.p); } else zones.push({ lo: c.p, hi: c.p, items: [c] });
  }
  for (const z of zones) { z.score = z.items.reduce((s, c) => s + c.w, 0); z.mid = (z.lo + z.hi) / 2; z.kinds = new Set(z.items.map(c => c.kind)); }
  return zones;
}

function pickLevels(rows) {
  const N = rows.length, last = rows[N - 1], C = last.c;
  const { out, fib } = candidates(rows);
  const zones = cluster(out, C);
  const rec = rows.slice(-20).reduce((a, x) => x.h >= a.h ? x : a, rows[N - 20] || rows[0]);
  const above = zones.filter(z => z.lo > C * 1.004 && z.score >= 1.5).sort((a, b) => a.lo - b.lo);
  const below = zones.filter(z => z.hi < C * 0.996 && z.score >= 1.5).sort((a, b) => b.hi - a.hi);
  const apart = (a, b) => Math.abs(a.mid - b.mid) / C > 0.02;
  const L = {};
  const zoneTxt = z => z.hi - z.lo >= tick(z.lo) * 2 ? `${fmt(snap(z.lo))}–${fmt(snap(z.hi))}` : fmt(snap(z.mid));
  const mk = (key, z, rule) => ({ key, lo: snap(z.lo), hi: snap(z.hi), txt: zoneTxt(z), rule, basis: z.items.map(c => c.why) });

  L.recentHigh = { key: '近期高點', lo: rec.h, hi: rec.h, txt: fmt(rec.h), rule: '近 20 個交易日的最高價', basis: [`${md(rec.d)} 盤中最高 ${fmt(rec.h)}${rec.c < rec.h ? `，當天收 ${fmt(rec.c)}` : ''}`] };
  const r1 = above[0];
  if (r1) L.r1 = mk('第一壓力', r1, '現價以上、最近的一個價位群（2 種以上方法重疊或單一強訊號）');
  const restA = above.filter(z => z !== r1 && (!r1 || apart(z, r1)) && Math.abs(z.mid - rec.h) / C > 0.01);
  const tp1 = restA[0]; if (tp1) L.tp1 = mk('第一次停利（保盈利）', tp1, '第一壓力之上的下一個價位群');
  const restB = restA.filter(z => z !== tp1 && (!tp1 || apart(z, tp1)));
  const tp2 = restB.sort((a, b) => b.score - a.score || a.lo - b.lo)[0];
  const recZ = { lo: rec.h, hi: rec.h, mid: rec.h, score: 2, kinds: new Set(['swingH']), items: [{ why: `${md(rec.d)} 近期高點 ${fmt(rec.h)}（上方沒有其他價位群，以近期高點代替）` }] };
  if (!tp1 && rec.h > C * 1.01) L.tp1 = mk('第一次停利（保盈利）', recZ, '第一壓力之上沒有其他價位群，用近期高點');
  else if (tp1 && !tp2 && rec.h > tp1.hi * 1.01) L.tp2 = mk('二次停利', recZ, '再往上沒有其他價位群，用近期高點');
  if (tp2) { const z = restB.filter(x => x.lo >= tp1.hi).sort((a, b) => b.score - a.score || a.lo - b.lo)[0] || tp2; L.tp2 = mk('二次停利', z, '再往上、方法重疊最多（分數最高）的價位群'); }
  const s1 = below[0]; if (s1) L.def = mk('防守（減碼）', s1, '現價以下、最近的一個價位群');
  const struct = below.filter(z => z !== s1 && (!s1 || apart(z, s1)) && [...z.kinds].some(k => ['swingL', 'boxL', 'gapUp'].includes(k)));
  const s2 = struct[0] || below.find(z => z !== s1 && (!s1 || apart(z, s1)));
  if (s2) L.stop = mk('最後防守（停損）', s2, '防守之下、第一個含「波段低點／整理區低點／缺口」的結構價位（跌破代表這段結構被破壞）');
  // 突破型關卡：收盤站上才算
  const brk = [r1 && { p: snap(r1.hi), why: `收盤站上第一壓力上緣 ${fmt(snap(r1.hi))}` }, { p: rec.h, why: `收盤站上近期高點 ${fmt(rec.h)}` }].filter(Boolean).sort((a, b) => a.p - b.p);
  const uniq = brk.filter((b, i) => i === 0 || Math.abs(b.p - brk[i - 1].p) / C > 0.01);
  if (uniq.length < 2 && tp1) uniq.push({ p: snap(tp1.hi), why: `收盤站上第一次停利區上緣 ${fmt(snap(tp1.hi))}` });
  if (uniq[0]) L.add1 = { key: '加碼', lo: uniq[0].p, hi: uniq[0].p, txt: fmt(uniq[0].p), rule: '突破確認型關卡：收盤價站上才成立（盤中碰到不算）', basis: [uniq[0].why] };
  if (uniq[1]) L.add2 = { key: '二次加碼', lo: uniq[1].p, hi: uniq[1].p, txt: fmt(uniq[1].p), rule: '第二道突破確認：收盤站上更高一層', basis: [uniq[1].why] };
  return { L, C, last, fib, zones };
}

// ---------- 部位 ----------
function positions() {
  const pos = {};
  try { Object.assign(pos, JSON.parse(fs.readFileSync(path.join(ROOT, 'studio.local.json'), 'utf8')).positions || {}); } catch {}
  const p = opt('--pos'); if (p) for (const s of p.split(',')) { const [c, cost, sh] = s.split(':'); pos[c] = { cost: Number(cost), shares: Number(sh) }; }
  return pos;
}

// ---------- 畫圖（SVG） ----------
const COLOR = { '近期高點': '#5b6472', '第一壓力': '#b7791f', '第一次停利（保盈利）': '#7c4dbe', '二次停利': '#9b5de5', '防守（減碼）': '#1f8a70', '最後防守（停損）': '#0f5c4a', '加碼': '#c2410c', '二次加碼': '#9a3412', cost: '#2563eb' };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

function svg(code, name, rows, R, pos) {
  const { L, C, last } = R; const show = rows.slice(-SHOW);
  const W = 1280, H = 860, padL = 64, chartR = 860, top = 120, priceH = 470, volTop = top + priceH + 40, volH = 110;
  const levelVals = Object.values(L).flatMap(l => [l.lo, l.hi]);
  if (pos) levelVals.push(pos.cost);
  let pMax = Math.max(...show.map(x => x.h), ...levelVals), pMin = Math.min(...show.map(x => x.l), ...levelVals);
  const pad = (pMax - pMin) * 0.06; pMax += pad; pMin -= pad;
  const y = p => top + (pMax - p) / (pMax - pMin) * priceH;
  const bw = (chartR - padL) / show.length; const x = i => padL + bw * (i + 0.5);
  const vMax = Math.max(...show.map(s => s.v));
  const g = [];
  g.push(`<rect width="${W}" height="${H}" fill="#fbfaf7"/>`);
  g.push(`<text x="40" y="52" font-size="30" font-weight="700" fill="#1b2430">${code}  ${esc(name)}</text>`);
  g.push(`<text x="40" y="84" font-size="16" fill="#5b6472">日K線與技術關卡｜${show[0].d.replaceAll('-', '/')} 至 ${last.d.replaceAll('-', '/')}｜刻線師</text>`);
  g.push(`<text x="${W - 40}" y="48" font-size="15" text-anchor="end" fill="#5b6472">${md(last.d)} 收盤</text>`);
  g.push(`<text x="${W - 40}" y="84" font-size="30" font-weight="700" text-anchor="end" fill="${last.c >= (rows[rows.length - 2]?.c ?? last.c) ? '#d03838' : '#14895a'}">${fmt(last.c)} 元</text>`);
  // 格線
  const span = pMax - pMin; const st = [0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100].find(s => span / s <= 8);
  for (let p = Math.ceil(pMin / st) * st; p <= pMax; p += st) {
    g.push(`<line x1="${padL}" x2="${chartR}" y1="${y(p)}" y2="${y(p)}" stroke="#e7e3da"/><text x="${padL - 8}" y="${y(p) + 5}" font-size="13" text-anchor="end" fill="#8a8f98">${r2(p)}</text>`);
  }
  // 關卡帶
  const order = ['tp2', 'tp1', 'add2', 'r1', 'add1', 'recentHigh', 'def', 'stop'];
  for (const k of order) { const l = L[k]; if (!l) continue; const c = COLOR[l.key];
    if (l.hi > l.lo) g.push(`<rect x="${padL}" y="${y(l.hi)}" width="${chartR - padL}" height="${Math.max(2, y(l.lo) - y(l.hi))}" fill="${c}" opacity="0.13"/>`);
    g.push(`<line x1="${padL}" x2="${chartR}" y1="${y(l.hi)}" y2="${y(l.hi)}" stroke="${c}" stroke-dasharray="${k.startsWith('add') ? '2 4' : '6 4'}" stroke-width="1.4"/>`);
  }
  if (pos) g.push(`<line x1="${padL}" x2="${chartR}" y1="${y(pos.cost)}" y2="${y(pos.cost)}" stroke="${COLOR.cost}" stroke-width="2"/><text x="${padL + 6}" y="${y(pos.cost) - 6}" font-size="14" font-weight="700" fill="${COLOR.cost}">我的成本 ${fmt(pos.cost)}</text>`);
  // K棒
  show.forEach((s, i) => { const up = s.c >= s.o; const col = up ? '#d03838' : '#14895a';
    g.push(`<line x1="${x(i)}" x2="${x(i)}" y1="${y(s.h)}" y2="${y(s.l)}" stroke="${col}" stroke-width="1.2"/>`);
    g.push(`<rect x="${x(i) - bw * 0.34}" y="${y(Math.max(s.o, s.c))}" width="${bw * 0.68}" height="${Math.max(1.2, Math.abs(y(s.o) - y(s.c)))}" fill="${col}"/>`);
    const vh = s.v / vMax * volH; g.push(`<rect x="${x(i) - bw * 0.34}" y="${volTop + volH - vh}" width="${bw * 0.68}" height="${vh}" fill="${col}" opacity="0.55"/>`);
  });
  // 標註最高、最低
  const hiI = show.reduce((a, s, i) => s.h > show[a].h ? i : a, 0), loI = show.reduce((a, s, i) => s.l < show[a].l ? i : a, 0);
  g.push(`<text x="${x(hiI)}" y="${y(show[hiI].h) - 8}" font-size="13" text-anchor="middle" fill="#1b2430">${md(show[hiI].d)} 高 ${fmt(show[hiI].h)}</text>`);
  g.push(`<text x="${x(loI)}" y="${y(show[loI].l) + 20}" font-size="13" text-anchor="middle" fill="#1b2430">${md(show[loI].d)} 低 ${fmt(show[loI].l)}</text>`);
  // 量軸、日期
  g.push(`<text x="${padL}" y="${volTop - 10}" font-size="13" fill="#8a8f98">成交量（張）最高 ${vMax.toLocaleString()}</text>`);
  [0, Math.floor(show.length / 4), Math.floor(show.length / 2), Math.floor(show.length * 3 / 4), show.length - 1].forEach(i => g.push(`<text x="${x(i)}" y="${volTop + volH + 22}" font-size="13" text-anchor="middle" fill="#8a8f98">${md(show[i].d)}</text>`));
  // 右側標籤（依價位排，避免重疊）
  const labs = order.map(k => L[k]).filter(Boolean).map(l => ({ l, yy: y((l.lo + l.hi) / 2) })).sort((a, b) => a.yy - b.yy);
  if (pos) labs.push({ l: { key: '我的成本', txt: fmt(pos.cost), lo: pos.cost, hi: pos.cost, cost: true }, yy: y(pos.cost) }), labs.sort((a, b) => a.yy - b.yy);
  // 同一價位的關卡合成一個標籤（例：近期高點＝二次加碼）
  for (let i = labs.length - 1; i > 0; i--) { const a = labs[i - 1].l, b = labs[i].l;
    if (!a.cost && !b.cost && a.txt === b.txt) { labs[i - 1].l = { ...a, key: a.key + '／' + b.key, color: COLOR[a.key] }; labs.splice(i, 1); } }
  const gap = 44; let prev = top - 30;
  for (const a of labs) { a.ly = Math.max(a.yy, prev + gap); prev = a.ly; }
  const over = prev - (volTop + volH); if (over > 0) { for (const a of labs) a.ly -= over; for (let i = labs.length - 2; i >= 0; i--) labs[i].ly = Math.min(labs[i].ly, labs[i + 1].ly - gap); }
  for (const a of labs) { const l = a.l; const c = l.cost ? COLOR.cost : (l.color || COLOR[l.key]);
    const dC = pct((l.lo + l.hi) / 2, C);
    g.push(`<line x1="${chartR}" x2="${chartR + 22}" y1="${a.yy}" y2="${a.ly}" stroke="${c}"/>`);
    g.push(`<text x="${chartR + 28}" y="${a.ly + 2}" font-size="17" font-weight="700" fill="${c}">${esc(l.txt)}  ${esc(l.key)}</text>`);
    let sub = `離現價 ${sp(dC)}`;
    if (pos && !l.cost) { const pl = ((l.lo + l.hi) / 2 - pos.cost) * pos.shares; sub += `｜離成本 ${sp(pct((l.lo + l.hi) / 2, pos.cost))}｜到此損益 ${pl >= 0 ? '+' : '−'}${Math.abs(Math.round(pl)).toLocaleString()} 元`; }
    if (l.cost) sub = `${pos.shares} 股｜現價帳面 ${sp(pct(C, pos.cost))}（${Math.round((C - pos.cost) * pos.shares).toLocaleString()} 元）`;
    g.push(`<text x="${chartR + 28}" y="${a.ly + 21}" font-size="12.5" fill="#5b6472">${esc(sub)}</text>`);
  }
  g.push(`<text x="40" y="${H - 44}" font-size="12.5" fill="#8a8f98">資料：${DATASRC}（已核對官方資料）。價位由轉折高低點、未回補缺口、均線、斐波那契、成交密集區等方法重疊算出，算法見同名報告。</text>`);
  g.push(`<text x="40" y="${H - 22}" font-size="13" font-weight="700" fill="#b42318">技術研究，非投資建議。「停利／防守／加碼」只是關卡類型名稱，不代表建議買進或賣出；損益為未含手續費與稅的試算。</text>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="'Noto Sans TC','Noto Sans CJK TC','Microsoft JhengHei',sans-serif">${g.join('')}</svg>`;
}

function report(code, name, rows, R, pos, src) {
  const { L, C, last, fib } = R;
  const order = ['tp2', 'tp1', 'add2', 'r1', 'add1', 'recentHigh', 'def', 'stop'];
  const lv = order.map(k => L[k]).filter(Boolean).sort((a, b) => b.hi - a.hi);
  const out = [];
  out.push(`# ${code} ${name}：技術關卡（${last.d}）`, '');
  out.push(`> 技術研究，非投資建議。以下價位都是用公開方法從證交所日成交資料算出來的「關卡」，名稱沿用常見說法（停利、防守、加碼），**不是叫你在那裡買或賣**，也不是目標價。`, '');
  out.push(`- 收盤 ${fmt(C)}（${last.d}），當日高 ${fmt(last.h)}、低 ${fmt(last.l)}、量 ${last.v.toLocaleString()} 張｜**已核對**：${DATASRC_SHORT}`);
  out.push(`- 回看 ${Math.min(LOOK, rows.length)} 個交易日；大波段：${fib.lo.d} 低 ${fmt(fib.lo.l)}、${fib.hi.d} 高 ${fmt(fib.hi.h)}（${fib.up ? '先低後高，屬上漲段' : '先高後低，屬下跌段'}）`);
  if (pos) out.push(`- 部位：成本均價 ${fmt(pos.cost)}、${pos.shares} 股；現價帳面 ${sp(pct(C, pos.cost))}（約 ${Math.round((C - pos.cost) * pos.shares).toLocaleString()} 元，未含手續費與稅）`);
  out.push('', '## 八種關卡', '');
  const head = pos ? '| 關卡 | 價位 | 離現價 | 離成本 | 到此損益試算 |\n|---|---|---|---|---|' : '| 關卡 | 價位 | 離現價 |\n|---|---|---|';
  out.push(head);
  for (const l of lv) { const m = (l.lo + l.hi) / 2; out.push(pos ? `| ${l.key} | ${l.txt} | ${sp(pct(m, C))} | ${sp(pct(m, pos.cost))} | ${Math.round((m - pos.cost) * pos.shares).toLocaleString()} 元 |` : `| ${l.key} | ${l.txt} | ${sp(pct(m, C))} |`); }
  if (pos) out.push(`| 我的成本 | ${fmt(pos.cost)} | ${sp(pct(pos.cost, C))} | — | 0 |`);
  out.push('', '## 每個價位怎麼算的', '');
  for (const l of lv) { out.push(`### ${l.key}：${l.txt}`, `- 規則：${l.rule}`, ...l.basis.map(b => `- 依據：${b}`), ''); }
  out.push('## 方法與限制', '',
    '- 候選價位：轉折高低點（左右各 3 根K棒）、未回補跳空缺口、10／20／60／120 日均線、回看區間高低點的斐波那契 23.6–78.6%、收盤價量加權成交密集區、近 10 日整理區低點。',
    '- 相距 1.2% 以內的候選合成一個價位群，重疊的方法越多分數越高；單一弱訊號（只有 10 日線）不單獨成關卡。',
    '- 「加碼／二次加碼」是突破確認型關卡，以**收盤**站上為準。',
    '- 個股沒有夜盤，國際盤或期貨夜盤的變化會在隔天開盤一次反映成跳空；跳空開在關卡外時，關卡價可能根本成交不到，這是日線關卡的先天限制。',
    '- 只用價格與成交量，沒有考慮基本面、籌碼與消息面；請搭配個股研究報告看。',
    '', '## 資料來源', '', ...src.map(u => `- ${u}`));
  return out.join('\n') + '\n';
}

async function png(svgPath, pngPath) {
  try {
    const { createRequire } = await import('node:module');
    const req = createRequire(import.meta.url); let pw;
    try { pw = req('playwright'); } catch { pw = req(execFileSync('npm', ['root', '-g'], { encoding: 'utf8' }).trim() + '/playwright'); }
    const b = await pw.chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 860 }, deviceScaleFactor: 2 });
    await p.goto('file://' + svgPath); await p.screenshot({ path: pngPath }); await b.close(); return true;
  } catch (e) { log('沒有轉 PNG（找不到 playwright），只輸出 SVG'); return false; }
}

if (!codes.length) { console.error('用法：node tools/finance/levels.mjs <代號> [代號…] [--pos 代號:成本:股數] [--out 資料夾]'); process.exit(1); }
const POS = positions();
for (const code of codes) {
  const { name, rows, src } = loadDaily(code);
  const R = pickLevels(rows);
  const pos = POS[code] && POS[code].cost ? POS[code] : null;
  const base = path.join(OUT, `${code}-${name}-關卡`);
  fs.writeFileSync(base + '圖.svg', svg(code, name, rows, R, pos));
  fs.writeFileSync(base + '.md', report(code, name, rows, R, pos, src));
  fs.writeFileSync(base + '.json', JSON.stringify({ code, name, date: R.last.d, close: R.C, levels: R.L, position: pos, source: src }, null, 2));
  await png(base + '圖.svg', base + '圖.png');
  console.log(`${code} ${name} ${R.last.d} 收 ${R.C} → ${base}圖.png`);
  for (const l of Object.values(R.L)) console.log(`  ${l.key.padEnd(10)} ${l.txt}`);
}
