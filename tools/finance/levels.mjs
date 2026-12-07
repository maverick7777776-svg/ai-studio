#!/usr/bin/env node
// 個股技術關卡圖（刻線師）
// 用法：node tools/finance/levels.mjs 1326 6152 [--out 資料夾] [--months 9] [--show 60]
//       部位（選填，只在本機）：--pos 1326:75:19,6152:20.9:20   （代號:成本均價:股數）
//       或寫在 studio.local.json → { "positions": { "1326": { "cost": 75, "shares": 19 } } }（已 gitignore）
// 產出：<代號>-關卡圖.svg／.png、<代號>-關卡.md、<代號>-關卡.json
//
// 紅線（投信投顧法第 4 條）：只做技術研究。每個價位都由公開、可重算的方法得出並寫明依據；
// 關卡名稱只是價位類型（停利只在成本以上；成本以下的突破叫攤平），不是叫人買賣，不自動下單、不給目標價。
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const codes = argv.filter((a, i) => /^\d{4,6}[A-Z]?$/.test(a) && !String(argv[i - 1] || '').startsWith('--'));
const OUT = path.resolve(opt('--out', path.join(ROOT, '.cache', 'levels', 'out')));
const MONTHS = Number(opt('--months', 9));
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
      if (t.startsWith('{') || t.startsWith('[')) return JSON.parse(t);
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
const floorT = p => { const t = tick(p); return r2(Math.floor(p / t + 1e-9) * t); };
const ceilT = p => { const t = tick(p); return r2(Math.ceil(p / t - 1e-9) * t); };
// 漲跌停價：以參考價（通常是前一天收盤）±10%，漲停往下取到升降單位、跌停往上取（不能用四捨五入，會超過 10%）
const limits = ref => ({ up: floorT(ref * 1.1), dn: ceilT(ref * 0.9) });
const fmt = p => { const t = tick(p); return p.toFixed(t >= 1 ? 0 : t >= 0.1 ? 1 : 2); };
const pct = (a, b) => (a / b - 1) * 100;
const sp = n => (n >= 0 ? '+' : '') + n.toFixed(1) + '%';
const md = s => s.slice(5).replace('-', '/');

// ---------- 資料：證交所 STOCK_DAY（上市）；查不到再試櫃買 ----------
function monthsBack(n) {
  const tw = new Date(Date.now() + 8 * 3600e3); const out = [];
  for (let i = n - 1; i >= 0; i--) { const d = new Date(Date.UTC(tw.getUTCFullYear(), tw.getUTCMonth() - i, 1)); out.push(d.toISOString().slice(0, 10).replace(/-/g, '')); }
  return out;
}
let DATASRC = '臺灣證券交易所 STOCK_DAY 日成交資訊', DATASRC_SHORT = '證交所 STOCK_DAY';
function loadDaily(code) {
  const rows = []; let name = code; const src = [];
  const thisMonth = monthsBack(1)[0];
  let miss = 0; // 最近兩個月都「沒有符合」＝不是上市股，直接改查櫃買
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
      rows.push({ d: roc(r[0]), v: Math.round(num(r[1]) / 1000), o, h, l, c, ex: /^X/.test(String(r[7] || '').trim()) }); // 漲跌價差開頭 X＝除權息日
    }
  }
  if (!rows.length) return loadDailyTpex(code);
  rows.sort((a, b) => a.d < b.d ? -1 : 1); src.reverse();
  DATASRC = '臺灣證券交易所 STOCK_DAY 日成交資訊'; DATASRC_SHORT = '證交所 STOCK_DAY';
  const adj = adjustExRights(code, rows);
  if (adj.some(a => a.factor)) src.push('https://www.twse.com.tw/rwd/zh/exRight/TWT49U（除權除息計算結果表）');
  return { name, rows, src, adj };
}

// 上櫃：櫃買中心「個股日成交資訊」tradingStock（張數、仟元；欄位：日期、張數、仟元、開、高、低、收、漲跌、筆數）
// 上櫃除權息還原還沒接（TWT49U 只有上市），報告會註明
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
      rows.push({ d: roc(r[0]), v: Math.round(num(r[1])), o, h, l, c, ex: false });
    }
  }
  if (!rows.length) throw new Error(`${code} 證交所與櫃買中心都查無日成交資料`);
  DATASRC = '櫃買中心 tradingStock 個股日成交資訊（上櫃；除權息未還原）'; DATASRC_SHORT = '櫃買中心 tradingStock';
  return { name, rows, src, adj: [], ex: 'otc' };
}

// 除權息還原：證交所日成交是「未還原」價格，除權息那天會出現假缺口，轉折點、斐波那契、均線都會偏掉。
// 用 TWT49U 的「除權息前收盤價」與「除權息參考價」算還原係數，把除權息日之前的開高低收都乘上去（向後還原，現價不動）。
function adjustExRights(code, rows) {
  const out = [];
  for (let k = rows.length - 1; k > 0; k--) {
    if (!rows[k].ex) continue;
    // 整個月查一次（單日查詢容易被證交所擋），同月份的其他股票也能共用快取
    const [Y, M] = rows[k].d.split('-').map(Number); const ym = `${Y}${String(M).padStart(2, '0')}`; const end = new Date(Date.UTC(Y, M, 0)).getUTCDate();
    const f = path.join(CACHE, `twt49u-${ym}.json`);
    let j = null; if (fs.existsSync(f)) { try { j = JSON.parse(fs.readFileSync(f, 'utf8')); } catch {} }
    if (!j) { j = get(`https://www.twse.com.tw/rwd/zh/exRight/TWT49U?startDate=${ym}01&endDate=${ym}${end}&response=json`); if (j && j.stat === 'OK') fs.writeFileSync(f, JSON.stringify(j)); }
    const day = `${Y - 1911}年${String(M).padStart(2, '0')}月${rows[k].d.slice(8)}日`;
    const r = (j?.data || []).find(x => String(x[1]).trim() === code && String(x[0]).trim() === day);
    const pre = r && num(r[3]), ref = r && num(r[4]);
    if (!pre || !ref) { out.push({ d: rows[k].d, factor: null, note: `${rows[k].d} 除權息，查不到參考價，之前的價格沒有還原（缺口與轉折可能失真）` }); continue; }
    const factor = ref / pre;
    for (let i = 0; i < k; i++) { const x = rows[i]; x.o *= factor; x.h *= factor; x.l *= factor; x.c *= factor; }
    out.push({ d: rows[k].d, factor, pre, ref, kind: String(r[6] || '').trim(), note: `${rows[k].d} 除${String(r[6] || '權息').trim()}：前收 ${pre}、參考價 ${ref}，之前的價格已乘 ${factor.toFixed(4)} 還原` });
  }
  return out.reverse();
}

// ---------- 候選價位 ----------

// ======================= 指標 =======================
const S = (a, n, i, f = x => x.c) => i + 1 < n ? null : a.slice(i + 1 - n, i + 1).reduce((s, x) => s + f(x), 0) / n;
function emaArr(vals, n) { const k = 2 / (n + 1); const out = []; let e = null; vals.forEach((v, i) => { e = e == null ? v : v * k + e * (1 - k); out.push(e); }); return out; }
function wilder(vals, n) { const out = []; let s = null; vals.forEach((v, i) => { if (i < n - 1) { out.push(null); return; } if (s == null) s = vals.slice(0, n).reduce((a, b) => a + b, 0) / n; else s = (s * (n - 1) + v) / n; out.push(s); }); return out; }

function indicators(rows) {
  const N = rows.length, c = rows.map(x => x.c);
  const tr = rows.map((x, i) => i ? Math.max(x.h - x.l, Math.abs(x.h - rows[i - 1].c), Math.abs(x.l - rows[i - 1].c)) : x.h - x.l);
  const atr = wilder(tr, 14);
  // MACD 12/26/9
  const e12 = emaArr(c, 12), e26 = emaArr(c, 26), dif = c.map((_, i) => e12[i] - e26[i]), dea = emaArr(dif, 9);
  // RSI 14
  const up = c.map((v, i) => i ? Math.max(0, v - c[i - 1]) : 0), dn = c.map((v, i) => i ? Math.max(0, c[i - 1] - v) : 0);
  const au = wilder(up, 14), ad = wilder(dn, 14); const rsi = au.map((u, i) => u == null ? null : ad[i] === 0 ? 100 : 100 - 100 / (1 + u / ad[i]));
  // DMI/ADX 14
  const pdm = rows.map((x, i) => { if (!i) return 0; const u = x.h - rows[i - 1].h, d = rows[i - 1].l - x.l; return u > d && u > 0 ? u : 0; });
  const ndm = rows.map((x, i) => { if (!i) return 0; const u = x.h - rows[i - 1].h, d = rows[i - 1].l - x.l; return d > u && d > 0 ? d : 0; });
  const sp_ = wilder(pdm, 14), sn = wilder(ndm, 14), st = wilder(tr, 14);
  const pdi = sp_.map((v, i) => v == null ? null : 100 * v / st[i]), ndi = sn.map((v, i) => v == null ? null : 100 * v / st[i]);
  const dx = pdi.map((p, i) => p == null ? null : 100 * Math.abs(p - ndi[i]) / (p + ndi[i] || 1));
  const dxv = dx.filter(v => v != null); const adxS = wilder(dxv, 14); const adx = [...Array(N - dxv.length).fill(null), ...adxS];
  // KD 9,3,3（台股算法）
  let K = 50, D = 50; const kd = rows.map((x, i) => { const w = rows.slice(Math.max(0, i - 8), i + 1); const hh = Math.max(...w.map(y => y.h)), ll = Math.min(...w.map(y => y.l)); const rsv = hh === ll ? 50 : (x.c - ll) / (hh - ll) * 100; K = K * 2 / 3 + rsv / 3; D = D * 2 / 3 + K / 3; return { K, D }; });
  // OBV、MFI 14
  let o = 0; const obv = rows.map((x, i) => (o += i ? Math.sign(x.c - rows[i - 1].c) * x.v : 0));
  const tp = rows.map(x => (x.h + x.l + x.c) / 3);
  const mfi = rows.map((_, i) => { if (i < 14) return null; let p = 0, n = 0; for (let j = i - 13; j <= i; j++) { const f = tp[j] * rows[j].v; if (tp[j] > tp[j - 1]) p += f; else if (tp[j] < tp[j - 1]) n += f; } return n === 0 ? 100 : 100 - 100 / (1 + p / n); });
  // Supertrend 10,3
  const atr10 = wilder(tr, 10); let fu = null, fl = null, dir = 1; const st_ = rows.map((x, i) => { const a = atr10[i]; if (a == null) return null; const m = (x.h + x.l) / 2, bu = m + 3 * a, bl = m - 3 * a; const pc = rows[i - 1]?.c ?? x.c; fu = fu == null || bu < fu || pc > fu ? bu : fu; fl = fl == null || bl > fl || pc < fl ? bl : fl; if (dir === 1 && x.c < fl) dir = -1; else if (dir === -1 && x.c > fu) dir = 1; return { dir, line: dir === 1 ? fl : fu }; });
  const i = N - 1, x = rows[i];
  const hh22 = Math.max(...rows.slice(-22).map(y => y.h));
  return {
    atr: atr[i], ma: n => S(rows, n, i), ema20: emaArr(c, 20)[i],
    bb: (() => { const m = S(rows, 20, i), sd = Math.sqrt(rows.slice(-20).reduce((s, y) => s + (y.c - m) ** 2, 0) / 20); return { mid: m, up: m + 2 * sd, dn: m - 2 * sd }; })(),
    macd: { dif: dif[i], dea: dea[i], hist: dif[i] - dea[i], prevHist: dif[i - 1] - dea[i - 1] },
    rsi: rsi[i], adx: adx[i], pdi: pdi[i], ndi: ndi[i], kd: kd[i], kdPrev: kd[i - 1],
    bias20: (x.c / S(rows, 20, i) - 1) * 100,
    obv: obv[i], obvMa: obv.slice(-20).reduce((s, v) => s + v, 0) / 20, mfi: mfi[i],
    volRatio: (() => { const a = rows.slice(-6, -1).reduce((s, y) => s + y.v, 0) / 5; return a > 0 ? x.v / a : null; })(),
    avgVol20: rows.slice(-20).reduce((s, y) => s + y.v, 0) / Math.min(20, N),
    limit: (() => { if (N < 2 || x.ex) return null; const lm = limits(rows[i - 1].c); return x.c >= lm.up ? (x.h === x.l ? 'upLocked' : 'up') : x.c <= lm.dn ? (x.h === x.l ? 'dnLocked' : 'dn') : null; })(),
    st: st_[i], chandelier: hh22 - 3 * atr[i], hh22,
    don20: { hi: Math.max(...rows.slice(-20).map(y => y.h)), lo: Math.min(...rows.slice(-20).map(y => y.l)) },
  };
}

// Volume Profile：每天的量平均攤到當天最高到最低之間
function volumeProfile(seg, C) {
  const step = Math.max(tick(C), C * 0.005); const lo = Math.min(...seg.map(x => x.l)), hi = Math.max(...seg.map(x => x.h));
  const nb = Math.ceil((hi - lo) / step) + 1; const b = new Array(nb).fill(0);
  for (const x of seg) { const a = Math.floor((x.l - lo) / step), z = Math.floor((x.h - lo) / step); for (let k = a; k <= z; k++) b[k] += x.v / (z - a + 1); }
  const tot = b.reduce((s, v) => s + v, 0); const poc = b.indexOf(Math.max(...b));
  let l = poc, r = poc, acc = b[poc]; while (acc < tot * 0.7) { const L = l > 0 ? b[l - 1] : -1, R = r < nb - 1 ? b[r + 1] : -1; if (R >= L) acc += b[++r]; else acc += b[--l]; }
  const price = k => lo + (k + 0.5) * step;
  const nodes = b.map((v, k) => ({ k, v })).filter(({ k, v }) => v > (b[k - 1] ?? 0) && v >= (b[k + 1] ?? 0) && v > tot / nb * 1.3).map(({ k, v }) => ({ p: price(k), share: v / tot }));
  return { step, lo, bins: b, tot, poc: price(poc), vah: price(r) + step / 2, val: price(l) - step / 2, nodes, price };
}
const avwap = (rows, from) => { let pv = 0, v = 0; for (const x of rows.filter(y => y.d >= from)) { pv += (x.h + x.l + x.c) / 3 * x.v; v += x.v; } return v ? pv / v : null; };

// ======================= 候選價位（A 組指標） =======================
function candidates(rows, I) {
  const N = rows.length, i0 = Math.max(0, N - LOOK), C = rows[N - 1].c, out = [];
  const add = (p, kind, why, w = 1) => { if (p != null && Number.isFinite(p)) out.push({ p: r2(p), kind, why, w }); };
  // 分形／轉折點（左右各 3 根）
  for (let i = i0 + 3; i < N - 2; i++) {
    const win = rows.slice(i - 3, Math.min(N, i + 4));
    if (win.every(x => x === rows[i] || x.h <= rows[i].h)) add(rows[i].h, 'swingH', `${md(rows[i].d)} 波段高點（分形）`, 2);
    if (win.every(x => x === rows[i] || x.l >= rows[i].l)) add(rows[i].l, 'swingL', `${md(rows[i].d)} 波段低點（分形）`, 2);
  }
  // 未回補缺口
  for (let i = Math.max(1, i0); i < N; i++) {
    const a = rows[i - 1], b = rows[i], after = rows.slice(i + 1);
    if (b.l > a.h) { const m = after.length ? Math.min(...after.map(x => x.l)) : Infinity; if (m > a.h) { const top = Math.min(b.l, m); add(a.h, 'gapUp', `${md(b.d)} 向上缺口 ${fmt(a.h)}–${fmt(top)} 未回補`, 2); } }
    if (b.h < a.l) { const m = after.length ? Math.max(...after.map(x => x.h)) : -Infinity; if (m < a.l) { const bot = Math.max(b.h, m); add(a.l, 'gapDn', `${md(b.d)} 向下缺口 ${fmt(bot)}–${fmt(a.l)} 未回補（上緣）`, 2); add(bot, 'gapDn', `${md(b.d)} 向下缺口下緣`, 1); } }
  }
  // 均線
  for (const n of [20, 60, 120]) { const v = I.ma(n); if (v != null) add(v, 'ma', `${n} 日均線 SMA ${fmt(v)}`, 1.5); }   // 資料不足 n 天時略過，不讓整張圖失敗
  add(I.ema20, 'ma', `20 日 EMA ${fmt(I.ema20)}`, 0.5);
  // 布林通道
  add(I.bb.up, 'bb', `布林通道上軌 ${fmt(I.bb.up)}`, 0.75); add(I.bb.dn, 'bb', `布林通道下軌 ${fmt(I.bb.dn)}`, 0.75);
  // 斐波那契
  const seg = rows.slice(i0); let hi = seg[0], lo = seg[0];
  for (const x of seg) { if (x.h > hi.h) hi = x; if (x.l < lo.l) lo = x; }
  const up = hi.d > lo.d; const fib = { hi, lo, up };
  for (const r of [0.236, 0.382, 0.5, 0.618, 0.786]) add(up ? hi.h - r * (hi.h - lo.l) : lo.l + r * (hi.h - lo.l), 'fib', `斐波那契 ${(r * 100).toFixed(1)}%（${md(lo.d)} 低 ${fmt(lo.l)} ↔ ${md(hi.d)} 高 ${fmt(hi.h)}）`, r === 0.382 || r === 0.5 || r === 0.618 ? 1.5 : 1);
  // Volume Profile
  const vp = volumeProfile(seg, C);
  add(vp.poc, 'vp', `成交量分佈 POC ${fmt(vp.poc)}（回看 ${seg.length} 日成交最多的價位）`, 2);
  add(vp.vah, 'vp', `成交量分佈價值區上緣 VAH ${fmt(vp.vah)}（70% 成交量的上界）`, 1.5);
  add(vp.val, 'vp', `成交量分佈價值區下緣 VAL ${fmt(vp.val)}`, 1.5);
  for (const n of vp.nodes) if (Math.abs(n.p - vp.poc) > vp.step) add(n.p, 'vp', `成交密集節點 ${fmt(n.p)}（占回看成交量 ${(n.share * 100).toFixed(1)}%）`, 1.5);
  // 錨定 VWAP
  const avHi = avwap(rows, hi.d), avLo = avwap(rows, lo.d);
  add(avHi, 'avwap', `錨定 VWAP（自 ${md(hi.d)} 高點起）${fmt(avHi)}：從那天起買進的人平均成本`, 1.5);
  add(avLo, 'avwap', `錨定 VWAP（自 ${md(lo.d)} 低點起）${fmt(avLo)}`, 1);
  // 月樞紐點（前一個完整月份）
  const thisM = rows[N - 1].d.slice(0, 7); const pm = rows.filter(x => x.d.slice(0, 7) < thisM); const pmK = pm.length ? pm[pm.length - 1].d.slice(0, 7) : null;
  let piv = null;
  if (pmK) { const m = pm.filter(x => x.d.startsWith(pmK)); const H = Math.max(...m.map(x => x.h)), Lw = Math.min(...m.map(x => x.l)), Cl = m[m.length - 1].c; const P = (H + Lw + Cl) / 3; piv = { P, R1: 2 * P - Lw, S1: 2 * P - H, R2: P + H - Lw, S2: P - (H - Lw), month: pmK };
    for (const k of ['P', 'R1', 'R2', 'S1', 'S2']) add(piv[k], 'pivot', `${pmK.slice(5)} 月樞紐點 ${k} ${fmt(piv[k])}`, 1); }
  // 近 10 日整理區低點
  const box = rows.slice(Math.max(0, N - 10), N - 1); const bl = box.reduce((a, x) => x.l < a.l ? x : a, box[0]);
  add(bl.l, 'boxL', `近 10 日整理區最低價（${md(bl.d)}）`, 1.5);
  return { out, fib, vp, avHi, piv };
}

function cluster(cands, C) {
  const tol = C * 0.012; const s = [...cands].sort((a, b) => a.p - b.p); const zones = [];
  for (const c of s) { const z = zones[zones.length - 1]; if (z && c.p - z.lo <= tol) { z.items.push(c); z.hi = c.p; } else zones.push({ lo: c.p, hi: c.p, items: [c] }); }
  for (const z of zones) { z.score = z.items.reduce((s, c) => s + c.w, 0); z.mid = (z.lo + z.hi) / 2; z.kinds = new Set(z.items.map(c => c.kind)); z.nk = z.kinds.size; }
  return zones;
}

// ======================= 選出十種關卡 =======================
function pickLevels(rows, pos) {
  const N = rows.length, last = rows[N - 1], C = last.c;
  const I = indicators(rows);
  const { out, fib, vp, avHi, piv } = candidates(rows, I);
  const zones = cluster(out, C);
  const state = !pos ? 'flat' : C < pos.cost ? 'loss' : 'profit';
  const atr = I.atr;
  const recI = rows.slice(-20).reduce((a, x, k, arr) => x.h >= arr[a].h ? k : a, 0); const rec = rows.slice(-20)[recI];
  const ok = z => z.score >= 2 || z.nk >= 2;
  const above = zones.filter(z => z.lo > C * 1.004 && ok(z)).sort((a, b) => a.lo - b.lo);
  const below = zones.filter(z => z.hi < C * 0.996 && ok(z)).sort((a, b) => b.hi - a.hi);
  const apart = (a, b) => Math.abs(a.mid - b.mid) / C > 0.02;
  const zt = z => z.hi - z.lo >= tick(z.lo) * 2 ? `${fmt(snap(z.lo))}–${fmt(snap(z.hi))}` : fmt(snap(z.mid));
  const mk = (id, key, z, rule, extra = {}) => ({ id, key, lo: snap(z.lo), hi: snap(z.hi), txt: zt(z), rule, basis: z.items.map(c => c.why), ...extra });
  const one = (id, key, p, rule, basis, extra = {}) => ({ id, key, lo: snap(p), hi: snap(p), txt: fmt(snap(p)), rule, basis, ...extra });
  const L = {};
  const near = (p, z) => Math.abs(z.mid - p) / C <= 0.01;

  // 近期高點（唐奇安 20 日上緣）
  L.recentHigh = one('recentHigh', '近期高點', rec.h, '唐奇安通道 20 日上緣＝近 20 個交易日最高價', [`${md(rec.d)} 盤中最高 ${fmt(rec.h)}${rec.c < rec.h ? `，當天收 ${fmt(rec.c)}` : ''}`]);
  // 第一壓力
  const r1 = above.find(z => !near(rec.h, z) || above.length === 1);
  if (r1) L.r1 = mk('r1', '第一壓力', r1, '現價上方最近、至少兩種方法重疊（或分數 ≥ 2）的價位群');
  // 套牢壓力區：現價上方、成交量分佈最重的節點附近
  const heavy = above.filter(z => z !== r1 && [...z.kinds].some(k => k === 'vp' || k === 'avwap') && (!r1 || apart(z, r1)) && (state !== 'loss' || z.lo < pos.cost))
    .map(z => ({ z, vol: vp.bins.reduce((s, v, k) => { const p = vp.price(k); return p >= z.lo - vp.step && p <= z.hi + vp.step ? s + v : s; }, 0) }))
    .sort((a, b) => b.vol - a.vol)[0];
  if (heavy) L.trap = mk('trap', '套牢壓力區', heavy.z, `現價上方、成交量分佈最重的價位群（約占回看成交量 ${(heavy.vol / vp.tot * 100).toFixed(0)}%）：在這裡買進後被套的人多，漲回來容易有解套賣壓`);
  // 解套價（只有套牢時）
  if (state === 'loss') L.breakeven = one('breakeven', '解套價', pos.cost, '你的成本均價：價格回到這裡，這筆才不賺不賠', [`庫存成本均價 ${fmt(pos.cost)}（未含手續費與稅）`]);
  // 停利：只在成本（或現價，若空手）以上
  const base = state === 'loss' ? pos.cost : C;
  const ext = [1.272, 1.618].map(r => { const p = fib.lo.l + r * (fib.hi.h - fib.lo.l); return { lo: p, hi: p, mid: p, score: 1, nk: 1, kinds: new Set(['ext']), items: [{ why: `斐波那契擴展 ${(r * 100).toFixed(1)}%（${md(fib.lo.d)} 低 ${fmt(fib.lo.l)} ↔ ${md(fib.hi.d)} 高 ${fmt(fib.hi.h)}）：上方沒有成交過的價位，只是數學推算` }] }; });
  const recZ = { lo: rec.h, hi: rec.h, mid: rec.h, score: 2, nk: 1, kinds: new Set(['swingH']), items: [{ why: `近期高點 ${fmt(rec.h)}（${md(rec.d)}）` }] };
  const tpPool = [...zones.filter(ok), recZ, ...ext].filter(z => z.lo > base * 1.01 && z !== r1).sort((a, b) => a.lo - b.lo)
    .filter((z, k, arr) => k === 0 || apart(z, arr[k - 1]));
  const tp1 = tpPool[0], tp2 = tpPool.find(z => tp1 && z !== tp1 && apart(z, tp1));
  const tpNote = state === 'loss' ? `你的成本 ${fmt(pos.cost)} 以上` : state === 'profit' ? '現價以上（你已在獲利中）' : '現價以上';
  if (tp1) L.tp1 = mk('tp1', '第一次停利', tp1, `${tpNote}第一個壓力價位群：停利只會出現在成本之上`);
  if (tp2) L.tp2 = mk('tp2', '二次停利', tp2, `第一次停利之上的下一個壓力價位群（分批出場的第二層）`);
  // 保盈利線（只有獲利中）：移動停利，取 Supertrend 與吊燈出場較高者，但不低於成本
  if (state === 'profit') {
    const trail = Math.max(I.chandelier, I.st.dir === 1 ? I.st.line : -Infinity);
    const p = Math.max(pos.cost, Math.min(trail, C - tick(C)));
    L.keep = one('keep', '保盈利線', p, '移動停利：取「吊燈出場（22 日最高價 − 3×ATR）」與 Supertrend(10,3) 較高者，但不低於成本；只會往上移', [`吊燈出場 ${fmt(I.chandelier)}（22 日最高 ${fmt(I.hh22)} − 3×ATR ${I.atr.toFixed(2)}）`, `Supertrend ${I.st.dir === 1 ? '多方' : '空方'} ${fmt(I.st.line)}`, `成本 ${fmt(pos.cost)}`]);
  }
  // 防守、最後防守：支撐價位群下方 0.5×ATR
  const buf = 0.5 * atr;
  const s1 = below[0];
  if (s1) L.def = { ...mk('def', '防守（減碼）', s1, `現價下方第一個支撐價位群，再往下留 0.5×ATR（${(buf).toFixed(2)} 元）緩衝；收盤跌破才算失守`), lo: snap(s1.lo - buf), hi: snap(s1.lo - buf), txt: fmt(snap(s1.lo - buf)), zone: zt(s1) };
  const struct = below.filter(z => z !== s1 && (!s1 || z.hi < s1.lo - buf) && [...z.kinds].some(k => ['swingL', 'boxL', 'gapUp'].includes(k)));
  const s2 = struct[0] || below.find(z => z !== s1 && (!s1 || z.hi < s1.lo - buf));
  if (s2) L.stop = { ...mk('stop', '最後防守（停損）', s2, `防守之下第一個結構價位（波段低點／整理區低點／缺口），再留 0.5×ATR 緩衝；收盤跌破代表這段結構被破壞`), lo: snap(s2.lo - buf), hi: snap(s2.lo - buf), txt: fmt(snap(s2.lo - buf)), zone: zt(s2) };
  // 下方沒有方法重疊的支撐（價格在回看期間的低檔）：改用波動距離，不讓防守／停損空著
  if (!L.def) L.def = one('def', '防守（減碼）', C - 2 * atr, '現價下方沒有兩種方法重疊的支撐（價格在回看期間的低檔），改用波動距離：現價 − 2×ATR；收盤跌破才算', [`ATR(14) ${atr.toFixed(2)} 元`, '沒有結構支撐，這條的可信度比一般防守低']);
  if (!L.stop) { const lowAll = Math.min(...rows.slice(-LOOK).map(x => x.l)); const p = Math.min(lowAll - buf, L.def.lo - atr);
    L.stop = one('stop', '最後防守（停損）', p, '防守之下沒有結構價位，改用「回看期間最低價 − 0.5×ATR」與「防守 − 1×ATR」較低者', [`回看期間最低價 ${fmt(lowAll)}`, `防守 ${L.def.txt} − ATR ${atr.toFixed(2)}`]); }
  // 突破型：收盤站上；在成本以下買進叫攤平
  const brk = [r1 && { p: snap(r1.hi), why: `收盤站上第一壓力上緣 ${fmt(snap(r1.hi))}` }, { p: rec.h, why: `收盤站上近期高點 ${fmt(rec.h)}` }].filter(Boolean).sort((a, b) => a.p - b.p)
    .filter((b, k, arr) => k === 0 || Math.abs(b.p - arr[k - 1].p) / C > 0.01);
  const nameAdd = (p, n) => state === 'loss' && p < pos.cost ? `${n === 1 ? '' : '二次'}攤平（突破型）` : `${n === 1 ? '' : '二次'}加碼`;
  const addRule = (p) => state === 'loss' && p < pos.cost ? `突破確認型關卡，收盤站上才成立。這個價位仍低於你的成本 ${fmt(pos.cost)}，在這裡買進屬於攤平（逆勢），不是加碼` : '突破確認型關卡，收盤站上才成立（盤中碰到不算）；加碼＝已在獲利中順勢加';
  if (brk[0]) L.add1 = one('add1', nameAdd(brk[0].p, 1), brk[0].p, addRule(brk[0].p), [brk[0].why]);
  if (brk[1]) L.add2 = one('add2', nameAdd(brk[1].p, 2), brk[1].p, addRule(brk[1].p), [brk[1].why]);
  return { L, C, last, fib, vp, I, state, piv, avHi };
}

// ======================= 狀態燈（C 組指標） =======================
function lights(I, last) {
  const f1 = n => n.toFixed(1);
  const L = [];
  const macdT = `DIF 在 DEA ${I.macd.hist > 0 ? '之上' : '之下'}、${I.macd.dif >= 0 ? '零軸上' : '零軸下'}，柱狀體${Math.abs(I.macd.hist) > Math.abs(I.macd.prevHist) ? '變長' : '變短'}`;
  L.push({ k: 'MACD', v: `DIF ${I.macd.dif.toFixed(2)}／DEA ${I.macd.dea.toFixed(2)}`, t: macdT, tone: I.macd.hist > 0 ? 1 : -1 });
  L.push({ k: 'ADX／DMI', v: `ADX ${f1(I.adx)}　+DI ${f1(I.pdi)}　−DI ${f1(I.ndi)}`, t: I.adx >= 25 ? `有趨勢（${I.pdi > I.ndi ? '多方' : '空方'}主導）` : I.adx >= 20 ? '趨勢醞釀中' : '沒有明顯趨勢，偏盤整', tone: I.adx >= 25 ? (I.pdi > I.ndi ? 1 : -1) : 0 });
  L.push({ k: 'RSI(14)', v: f1(I.rsi), t: I.rsi >= 70 ? '過熱區' : I.rsi <= 30 ? '超賣區' : I.rsi >= 50 ? '中性偏強' : '中性偏弱', tone: I.rsi >= 70 ? 2 : I.rsi <= 30 ? -2 : I.rsi >= 50 ? 1 : -1 });
  const cross = I.kdPrev.K <= I.kdPrev.D && I.kd.K > I.kd.D ? '，今天黃金交叉' : I.kdPrev.K >= I.kdPrev.D && I.kd.K < I.kd.D ? '，今天死亡交叉' : '';
  L.push({ k: 'KD(9)', v: `K ${f1(I.kd.K)}／D ${f1(I.kd.D)}`, t: (I.kd.K >= 80 ? '高檔' : I.kd.K <= 20 ? '低檔' : '中間') + cross, tone: I.kd.K > I.kd.D ? 1 : -1 });
  L.push({ k: '乖離率 BIAS20', v: `${I.bias20 >= 0 ? '+' : ''}${f1(I.bias20)}%`, t: Math.abs(I.bias20) >= 10 ? '離 20 日線很遠' : Math.abs(I.bias20) >= 5 ? '離 20 日線偏遠' : '貼近 20 日線', tone: Math.abs(I.bias20) >= 10 ? 2 : 0 });
  if (I.volRatio == null) L.push({ k: '量能', v: '前 5 日沒有成交量', t: '無法比較（可能停牌或剛恢復交易）', tone: 0 });
  else L.push({ k: '量能', v: `今日量是 5 日均量的 ${I.volRatio.toFixed(2)} 倍`, t: I.volRatio >= 1.5 ? '明顯放量' : I.volRatio <= 0.7 ? '量縮' : '量平', tone: I.volRatio >= 1.5 ? 1 : I.volRatio <= 0.7 ? -1 : 0 });
  if (I.limit) L.push({ k: '漲跌停', v: { up: '收漲停', upLocked: '漲停鎖死（一價到底）', dn: '收跌停', dnLocked: '跌停鎖死（一價到底）' }[I.limit], t: '當天價量被漲跌停限制，指標與量比失真；隔天常延續跳空，關卡要隔天重算', tone: /up/.test(I.limit) ? 2 : -2 });
  if (I.avgVol20 < 200) L.push({ k: '流動性', v: `近 20 日平均 ${Math.round(I.avgVol20).toLocaleString()} 張`, t: '成交量少：關卡價可能掛不到、滑價大，突破與跌破也較容易是假訊號', tone: -2 });
  L.push({ k: 'OBV', v: I.obv >= I.obvMa ? '在 20 日均值之上' : '在 20 日均值之下', t: I.obv >= I.obvMa ? '資金量能偏流入' : '資金量能偏流出', tone: I.obv >= I.obvMa ? 1 : -1 });
  L.push({ k: 'MFI(14)', v: f1(I.mfi), t: I.mfi >= 80 ? '資金流入過熱' : I.mfi <= 20 ? '資金流出過度' : '中性', tone: I.mfi >= 80 ? 2 : I.mfi <= 20 ? -2 : 0 });
  L.push({ k: 'Supertrend', v: `${fmt(I.st.line)}`, t: I.st.dir === 1 ? '多方（價格在線上）' : '空方（價格在線下）', tone: I.st.dir });
  return L;
}

// ======================= 資料背景（官方開放資料） =======================
// 全市場開放資料一天抓一次就好（快取 6 小時）
function cached(name, url) {
  const f = path.join(CACHE, name + '.json');
  if (fs.existsSync(f) && Date.now() - fs.statSync(f).mtimeMs < 6 * 3600e3) { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch {} }
  const j = get(url); if (j) fs.writeFileSync(f, JSON.stringify(j)); return j;
}
function background(code, lastDate) {
  const bg = { src: [] };
  try {
    const rev = cached('t187ap05_L', 'https://openapi.twse.com.tw/v1/opendata/t187ap05_L'); const r = rev && rev.find(x => x['公司代號'] === code);
    if (r) { bg.rev = { ym: `${Number(r['資料年月'].slice(0, 3)) + 1911}/${r['資料年月'].slice(3)}`, amt: Number(r['營業收入-當月營收']) / 1e5, mom: Number(r['營業收入-上月比較增減(%)']), yoy: Number(r['營業收入-去年同月增減(%)']), cum: Number(r['累計營業收入-前期比較增減(%)']), note: r['備註'] }; bg.src.push('證交所 OpenAPI t187ap05_L（上市公司每月營收）'); }
  } catch {}
  try {
    const v = cached('BWIBBU_ALL', 'https://openapi.twse.com.tw/v1/exchangeReport/BWIBBU_ALL'); const r = v && v.find(x => x.Code === code);
    if (r) { bg.val = { pe: r.PEratio || '—', pb: r.PBratio || '—', dy: r.DividendYield ? r.DividendYield + '%' : '—', date: `${Number(r.Date.slice(0, 3)) + 1911}/${r.Date.slice(3, 5)}/${r.Date.slice(5)}` }; bg.src.push('證交所 OpenAPI BWIBBU_ALL（本益比、殖利率、淨值比）'); }
  } catch {}
  // 三大法人近 10 個交易日
  const days = []; const f = path.join(CACHE, 't86');
  fs.mkdirSync(f, { recursive: true });
  for (const d of lastDate) {
    const ymd = d.replace(/-/g, ''); const cf = path.join(f, ymd + '.json'); let j = null;
    if (fs.existsSync(cf)) { try { j = JSON.parse(fs.readFileSync(cf, 'utf8')); } catch {} }
    if (!j) { j = get(`https://www.twse.com.tw/rwd/zh/fund/T86?date=${ymd}&selectType=ALLBUT0999&response=json`); if (j && j.stat === 'OK') fs.writeFileSync(cf, JSON.stringify(j)); }
    const row = j?.data?.find(r => r[0].trim() === code); if (!row) continue;
    const n = s => Math.round(Number(String(s).replace(/,/g, '')) / 1000);
    days.push({ d, f: n(row[4]), t: n(row[10]), dl: n(row[11]), all: n(row[18]) });
  }
  if (days.length) { bg.inst = days; bg.src.push('證交所 T86（三大法人買賣超日報）'); }
  // 融資融券：最近一天與 10 個交易日前
  const mg = [];
  for (const d of [lastDate[0], lastDate[lastDate.length - 1]]) {
    const ymd = d.replace(/-/g, ''); const cf = path.join(f, 'margin-' + ymd + '.json'); let j = null;
    if (fs.existsSync(cf)) { try { j = JSON.parse(fs.readFileSync(cf, 'utf8')); } catch {} }
    if (!j) { j = get(`https://www.twse.com.tw/rwd/zh/marginTrading/MI_MARGN?date=${ymd}&selectType=ALL&response=json`); if (j && j.stat === 'OK') fs.writeFileSync(cf, JSON.stringify(j)); }
    const row = (j?.tables || []).flatMap(t => t.data || []).find(r => String(r[0]).trim() === code);
    if (row) { const n = x => Number(String(x).replace(/,/g, '')); mg.push({ d, buy: n(row[2]), sell: n(row[3]), bal: n(row[6]), short: n(row[12]), note: String(row[15] || '').trim() }); }
  }
  if (mg.length === 2) { bg.margin = { from: mg[0], to: mg[1] }; bg.src.push('證交所 MI_MARGN（融資融券餘額）'); }
  try {
    const ann = cached('t187ap04_L', 'https://openapi.twse.com.tw/v1/opendata/t187ap04_L');
    const mine = (ann || []).filter(x => x['公司代號'] === code);
    bg.ann = mine.map(x => ({ d: x['發言日期'], t: x['主旨 '] || x['主旨'] || '' })); bg.src.push('證交所 OpenAPI t187ap04_L（上市公司每日重大訊息）');
  } catch {}
  return bg;
}

// ======================= 部位 =======================
function positions() {
  const pos = {};
  try { Object.assign(pos, JSON.parse(fs.readFileSync(path.join(ROOT, 'studio.local.json'), 'utf8')).positions || {}); } catch {}
  const p = opt('--pos'); if (p) for (const s of p.split(',')) { const [c, cost, sh] = s.split(':'); pos[c] = { cost: Number(cost), shares: Number(sh) }; }
  return pos;
}

// ======================= 畫圖 =======================
const COLOR = { recentHigh: '#5b6472', r1: '#b7791f', trap: '#8a6d3b', breakeven: '#2563eb', tp1: '#7c4dbe', tp2: '#9b5de5', keep: '#0e7490', def: '#1f8a70', stop: '#0f5c4a', add1: '#c2410c', add2: '#9a3412' };
const ORDER = ['tp2', 'tp1', 'breakeven', 'trap', 'add2', 'recentHigh', 'r1', 'add1', 'keep', 'def', 'stop'];
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const STATE_TXT = { flat: '空手（沒有帶部位）', loss: '套牢中（現價低於成本）', profit: '獲利中（現價高於成本）' };

function svg(code, name, rows, R, pos, LG) {
  const { L, C, last, I, vp } = R; const show = rows.slice(-SHOW);
  const W = 1280, H = 1030, padL = 64, chartR = 840, top = 150, priceH = 480, volTop = top + priceH + 34, volH = 90, lightTop = volTop + volH + 72;
  const lv = ORDER.map(k => L[k]).filter(Boolean);
  const vals = lv.flatMap(l => [l.lo, l.hi]);
  let pMax = Math.max(...show.map(x => x.h), ...vals), pMin = Math.min(...show.map(x => x.l), ...vals);
  const pad = (pMax - pMin) * 0.06; pMax += pad; pMin -= pad;
  const y = p => top + (pMax - p) / (pMax - pMin) * priceH;
  const bw = (chartR - padL) / show.length; const x = i => padL + bw * (i + 0.5);
  const vMax = Math.max(...show.map(s => s.v)); const g = [];
  g.push(`<rect width="${W}" height="${H}" fill="#fbfaf7"/>`);
  g.push(`<text x="40" y="52" font-size="30" font-weight="700" fill="#1b2430">${code}  ${esc(name)}</text>`);
  g.push(`<text x="40" y="84" font-size="16" fill="#5b6472">日K線與技術關卡｜${show[0].d.replaceAll('-', '/')} 至 ${last.d.replaceAll('-', '/')}｜刻線師</text>`);
  g.push(`<text x="40" y="110" font-size="15" fill="#1b2430">部位狀態：${STATE_TXT[R.state]}${pos ? `｜成本 ${fmt(pos.cost)}、${pos.shares} 股、帳面 ${sp(pct(C, pos.cost))}（${Math.round((C - pos.cost) * pos.shares).toLocaleString()} 元）` : ''}</text>`);
  g.push(`<text x="${W - 40}" y="48" font-size="15" text-anchor="end" fill="#5b6472">${md(last.d)} 收盤</text>`);
  g.push(`<text x="${W - 40}" y="84" font-size="30" font-weight="700" text-anchor="end" fill="${last.c >= rows[rows.length - 2].c ? '#d03838' : '#14895a'}">${fmt(last.c)} 元</text>`);
  const span = pMax - pMin; const st = [0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100].find(s => span / s <= 8);
  for (let p = Math.ceil(pMin / st) * st; p <= pMax; p += st) g.push(`<line x1="${padL}" x2="${chartR}" y1="${y(p)}" y2="${y(p)}" stroke="#e7e3da"/><text x="${padL - 8}" y="${y(p) + 5}" font-size="13" text-anchor="end" fill="#8a8f98">${r2(p)}</text>`);
  // 成交量分佈（右側淡色橫條）
  const bMax = Math.max(...vp.bins);
  vp.bins.forEach((v, k) => { const p0 = vp.lo + k * vp.step, p1 = p0 + vp.step; if (p1 < pMin || p0 > pMax) return; const w = v / bMax * 90; g.push(`<rect x="${chartR - w}" y="${y(p1)}" width="${w}" height="${Math.max(1, y(p0) - y(p1) - 0.5)}" fill="#8a6d3b" opacity="0.12"/>`); });
  // 均線（20、60）
  const maLine = (n, col) => { const pts = show.map((s, i) => { const gi = rows.length - show.length + i; const m = S(rows, n, gi); return m ? `${x(i)},${y(m)}` : null; }).filter(Boolean); g.push(`<polyline points="${pts.join(' ')}" fill="none" stroke="${col}" stroke-width="1.3" opacity="0.7"/>`); };
  maLine(20, '#d97706'); maLine(60, '#6366f1');
  g.push(`<text x="${padL + 4}" y="${top - 8}" font-size="12.5" fill="#d97706">— 20 日線</text><text x="${padL + 80}" y="${top - 8}" font-size="12.5" fill="#6366f1">— 60 日線</text><text x="${padL + 160}" y="${top - 8}" font-size="12.5" fill="#8a6d3b">▮ 成交量分佈</text>`);
  for (const l of lv) { const c = COLOR[l.id];
    if (l.hi > l.lo) g.push(`<rect x="${padL}" y="${y(l.hi)}" width="${chartR - padL}" height="${Math.max(2, y(l.lo) - y(l.hi))}" fill="${c}" opacity="0.13"/>`);
    g.push(`<line x1="${padL}" x2="${chartR}" y1="${y(l.hi)}" y2="${y(l.hi)}" stroke="${c}" stroke-dasharray="${l.id === 'breakeven' ? '' : l.id.startsWith('add') ? '2 4' : '6 4'}" stroke-width="${l.id === 'breakeven' ? 2.2 : 1.4}"/>`); }
  show.forEach((s, i) => { const up = s.c >= s.o; const col = up ? '#d03838' : '#14895a';
    g.push(`<line x1="${x(i)}" x2="${x(i)}" y1="${y(s.h)}" y2="${y(s.l)}" stroke="${col}" stroke-width="1.2"/><rect x="${x(i) - bw * 0.34}" y="${y(Math.max(s.o, s.c))}" width="${bw * 0.68}" height="${Math.max(1.2, Math.abs(y(s.o) - y(s.c)))}" fill="${col}"/>`);
    const vh = s.v / vMax * volH; g.push(`<rect x="${x(i) - bw * 0.34}" y="${volTop + volH - vh}" width="${bw * 0.68}" height="${vh}" fill="${col}" opacity="0.55"/>`); });
  const hiI = show.reduce((a, s, i) => s.h > show[a].h ? i : a, 0), loI = show.reduce((a, s, i) => s.l < show[a].l ? i : a, 0);
  g.push(`<text x="${x(hiI)}" y="${y(show[hiI].h) - 8}" font-size="13" text-anchor="middle" fill="#1b2430">${md(show[hiI].d)} 高 ${fmt(show[hiI].h)}</text><text x="${x(loI)}" y="${y(show[loI].l) + 20}" font-size="13" text-anchor="middle" fill="#1b2430">${md(show[loI].d)} 低 ${fmt(show[loI].l)}</text>`);
  g.push(`<text x="${padL}" y="${volTop - 8}" font-size="13" fill="#8a8f98">成交量（張）最高 ${vMax.toLocaleString()}</text>`);
  [0, Math.floor(show.length / 4), Math.floor(show.length / 2), Math.floor(show.length * 3 / 4), show.length - 1].forEach(i => g.push(`<text x="${x(i)}" y="${volTop + volH + 20}" font-size="13" text-anchor="middle" fill="#8a8f98">${md(show[i].d)}</text>`));
  // 右側標籤：同價合併、依價位排
  let labs = lv.map(l => ({ l, yy: y((l.lo + l.hi) / 2) })).sort((a, b) => a.yy - b.yy);
  for (let i = labs.length - 1; i > 0; i--) if (labs[i - 1].l.txt === labs[i].l.txt) { labs[i - 1].l = { ...labs[i - 1].l, key: labs[i - 1].l.key + '／' + labs[i].l.key }; labs.splice(i, 1); }
  const gap = 42; let prev = top - 34; for (const a of labs) { a.ly = Math.max(a.yy, prev + gap); prev = a.ly; }
  const bottom = volTop + volH; const over = prev - bottom; if (over > 0) { for (const a of labs) a.ly -= over; for (let i = labs.length - 2; i >= 0; i--) labs[i].ly = Math.min(labs[i].ly, labs[i + 1].ly - gap); }
  for (const a of labs) { const l = a.l, c = COLOR[l.id], m = (l.lo + l.hi) / 2;
    g.push(`<line x1="${chartR}" x2="${chartR + 20}" y1="${a.yy}" y2="${a.ly}" stroke="${c}"/><text x="${chartR + 26}" y="${a.ly + 2}" font-size="16.5" font-weight="700" fill="${c}">${esc(l.txt)}  ${esc(l.key)}</text>`);
    let sub = `離現價 ${sp(pct(m, C))}`;
    if (pos && l.id !== 'breakeven') { const pl = Math.round((m - pos.cost) * pos.shares); sub += `｜離成本 ${sp(pct(m, pos.cost))}｜到此 ${pl >= 0 ? '+' : '−'}${Math.abs(pl).toLocaleString()} 元`; }
    g.push(`<text x="${chartR + 26}" y="${a.ly + 20}" font-size="12" fill="#5b6472">${esc(sub)}</text>`); }
  // 狀態燈
  g.push(`<text x="40" y="${lightTop - 14}" font-size="15" font-weight="700" fill="#1b2430">指標狀態（只描述現況，不是買賣訊號）</text>`);
  const tc = t => t >= 2 ? '#b45309' : t <= -2 ? '#0369a1' : t > 0 ? '#d03838' : t < 0 ? '#14895a' : '#8a8f98';
  LG.forEach((it, k) => { const col = k % 3, row = Math.floor(k / 3); const X = 40 + col * 410, Y = lightTop + row * 50;
    g.push(`<circle cx="${X + 7}" cy="${Y + 2}" r="6" fill="${tc(it.tone)}"/><text x="${X + 20}" y="${Y + 7}" font-size="14" font-weight="700" fill="#1b2430">${esc(it.k)}　<tspan font-weight="400" fill="#5b6472">${esc(it.v)}</tspan></text><text x="${X + 20}" y="${Y + 27}" font-size="13" fill="${tc(it.tone)}">${esc(it.t)}</text>`); });
  g.push(`<text x="40" y="${H - 40}" font-size="12" fill="#8a8f98">資料：${DATASRC}（已核對官方資料）。關卡由分形轉折、缺口、均線、布林、斐波那契、成交量分佈、錨定 VWAP、月樞紐點重疊算出；防守留 0.5×ATR 緩衝。算法見同名報告。</text>`);
  g.push(`<text x="40" y="${H - 18}" font-size="13" font-weight="700" fill="#b42318">技術研究，非投資建議。關卡名稱只是價位的類型，不代表建議買進或賣出；損益為未含手續費與稅的試算。</text>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="'Noto Sans TC','Noto Sans CJK TC','Microsoft JhengHei',sans-serif">${g.join('')}</svg>`;
}


// ======================= 關卡劇本：每個關卡的觸發條件、依據、反方、試算 =======================
const FEE = 0.001425, TAX = 0.003; // 手續費（未打折）、證交稅（個股）
const sellNet = (p, cost, sh) => Math.round(p * sh * (1 - FEE - TAX) - cost * sh * (1 + FEE));
function signals(I, BG) {
  const bull = [], bear = [];
  (I.macd.hist > 0 ? bull : bear).push(`MACD 柱狀體${I.macd.hist > 0 ? '在零軸上（DIF 在 DEA 之上）' : '在零軸下（DIF 在 DEA 之下）'}`);
  (I.kd.K > I.kd.D ? bull : bear).push(`KD：K ${I.kd.K.toFixed(1)} ${I.kd.K > I.kd.D ? '>' : '<'} D ${I.kd.D.toFixed(1)}${I.kdPrev.K <= I.kdPrev.D && I.kd.K > I.kd.D ? '（今天黃金交叉）' : I.kdPrev.K >= I.kdPrev.D && I.kd.K < I.kd.D ? '（今天死亡交叉）' : ''}`);
  (I.rsi >= 50 ? bull : bear).push(`RSI ${I.rsi.toFixed(1)}`);
  (I.obv >= I.obvMa ? bull : bear).push(`OBV ${I.obv >= I.obvMa ? '在' : '跌破'} 20 日均值${I.obv >= I.obvMa ? '之上' : ''}`);
  (I.st.dir === 1 ? bull : bear).push(`Supertrend ${I.st.dir === 1 ? '多方' : `空方，壓在 ${fmt(I.st.line)}`}`);
  if (I.adx >= 25) (I.pdi > I.ndi ? bull : bear).push(`ADX ${I.adx.toFixed(1)}，${I.pdi > I.ndi ? '多方' : '空方'}趨勢成形`); else bear.push(`ADX ${I.adx.toFixed(1)} 不到 25，趨勢還不明確，突破容易失敗`);
  if (I.rsi >= 70) bear.push('RSI 進入過熱區'); if (Math.abs(I.bias20) >= 10) bear.push(`乖離率 ${I.bias20.toFixed(1)}%，離 20 日線很遠`);
  if (BG.inst) { const f = BG.inst.reduce((a, d) => a + d.f, 0), t = BG.inst.reduce((a, d) => a + d.t, 0); (f >= 0 ? bull : bear).push(`外資近 ${BG.inst.length} 日${f >= 0 ? '買超' : '賣超'} ${Math.abs(f).toLocaleString()} 張`); if (t) (t > 0 ? bull : bear).push(`投信近 ${BG.inst.length} 日${t > 0 ? '買超' : '賣超'} ${Math.abs(t).toLocaleString()} 張`); }
  if (BG.margin && BG.margin.from.bal) { const ch = (BG.margin.to.bal - BG.margin.from.bal) / BG.margin.from.bal * 100; if (ch >= 15) bear.push(`融資 10 日增加 ${ch.toFixed(0)}%，散戶追價、籌碼變亂，急跌時有斷頭賣壓`); else if (ch <= -10) bull.push(`融資 10 日減少 ${Math.abs(ch).toFixed(0)}%，籌碼沉澱`); }
  return { bull, bear };
}
function playbook(R, pos, BG) {
  const { L, C, I } = R; const o = ['', '## 關卡劇本（每個關卡：觸發條件、依據、反方、試算）', ''];
  o.push('> 下面每一條都是「如果價格走到這裡、出現這些條件，代表什麼」。是否買賣、買賣多少由你決定，這裡只列依據與數字。試算用手續費 0.1425%（未打折）、證交稅 0.3%；零股的最低手續費依券商規定，沒算進去。', '');
  const { bull, bear } = signals(I, BG);
  o.push('**今天的多空依據總表**', '', `- 偏多：${bull.join('；') || '無'}`, `- 偏空：${bear.join('；') || '無'}`, '- 消息面：由投研會議的每日新聞整合補上（公告／報導／傳聞分開標）。', '');
  const sh = pos?.shares, cost = pos?.cost;
  const realBE = cost ? cost * (1 + FEE) / (1 - FEE - TAX) : null;
  const volNeed = `成交量至少是 5 日均量的 1.2 倍`;
  const avgAfter = (p, add) => (cost * sh + p * add) / (sh + add);
  const byKey = id => L[id];
  const blocks = [];
  const tp = (l, n) => { if (!l || !pos) return; const p = (l.lo + l.hi) / 2; const parts = [Math.max(1, Math.round(sh / 3)), Math.round(sh / 2), sh];
    blocks.push([`### ${l.key}：${l.txt}`,
      `- **意思**：${l.rule}`, `- **價位依據**：${l.basis.join('；')}`,
      `- **觸發**：盤中碰到 ${l.txt}。若碰到後收盤又跌回 ${fmt(snap(l.lo))} 以下、留長上影線，代表這層賣壓確認；若收盤站上且量能放大，壓力被消化，往下一層看${n === 1 && L.tp2 ? `（${L.tp2.txt}）` : ''}。`,
      `- **反方**：${bear.slice(0, 3).join('；') || '目前沒有明顯反方訊號'}`,
      `- **賣出試算（${sh} 股、成本 ${fmt(cost)}）**：賣 ${parts[0]} 股 ≈ ${sellNet(p, cost, parts[0]).toLocaleString()} 元；賣 ${parts[1]} 股 ≈ ${sellNet(p, cost, parts[1]).toLocaleString()} 元；全部 ≈ ${sellNet(p, cost, sh).toLocaleString()} 元（含手續費與稅）。`,
      `- **失效**：還沒到這裡就先收盤跌破防守 ${L.def ? L.def.txt : ''}，這條停利就暫時用不到。`].join('\n')); };
  const brk = (l) => { if (!l) return; const p = l.lo; const isAvg = /攤平/.test(l.key);
    const lines = [`### ${l.key}：${l.txt}`, `- **意思**：${l.rule}`, `- **價位依據**：${l.basis.join('；')}`,
      `- **觸發（三個都要）**：① 收盤站上 ${l.txt}；② ${volNeed}；③ 至少一個指標同步轉強：MACD 柱翻紅或變長、KD 黃金交叉、或收盤站上 Supertrend ${fmt(I.st.line)}。`,
      `- **現在支持的理由**：${bull.join('；') || '無'}`, `- **現在反對的理由**：${bear.join('；') || '無'}`,
      `- **假突破判定**：突破後 3 個交易日內收盤跌回 ${l.txt} 以下＝突破失敗。`];
    if (pos) { const a1 = sh, a2 = Math.max(1, Math.round(sh / 2));
      lines.push(`- **${isAvg ? '攤平' : '加碼'}試算**：在 ${l.txt} 買 ${a2} 股 → 均價 ${avgAfter(p, a2).toFixed(2)}、共 ${sh + a2} 股；買 ${a1} 股 → 均價 ${avgAfter(p, a1).toFixed(2)}、共 ${sh + a1} 股、多投入約 ${Math.round(p * a1 * (1 + FEE)).toLocaleString()} 元。`);
      if (isAvg) lines.push(`- **攤平的代價**：均價會降，但總部位變大；若之後跌到最後防守 ${L.stop ? L.stop.txt : ''}，虧損是原本的 ${L.stop ? (((L.stop.lo - avgAfter(p, a1)) * (sh + a1)) / ((L.stop.lo - cost) * sh)).toFixed(1) : '—'} 倍（以買 ${a1} 股計）。這筆加買的出場標準要先定好：收盤跌回突破價下方，或跌破防守 ${L.def ? L.def.txt : ''}。`);
      else lines.push(`- **加碼後的出場標準**：收盤跌回 ${l.txt} 下方（突破失敗），或跌破保盈利線。`); }
    blocks.push(lines.join('\n')); };
  const sup = (l, last) => { if (!l) return; const p = l.lo;
    const lines = [`### ${l.key}：${l.txt}${l.zone ? `（支撐區 ${l.zone}）` : ''}`, `- **意思**：${l.rule}`, `- **價位依據**：${l.basis.join('；')}`,
      `- **觸發**：收盤跌破 ${l.txt}（盤中跌破、收盤站回不算）。下跌時量能放大、外資同步賣超、或 KD／MACD 同時死叉，失守的可信度更高。`,
      `- **為什麼放在這裡**：支撐區下緣再減 0.5×ATR（${(0.5 * I.atr).toFixed(2)} 元），避開一般的盤中波動。`,
      `- **跳空風險**：個股沒有夜盤，利空消息（例如融資斷頭、重大訊息）常讓隔天直接跳空開在 ${l.txt} 之下，實際成交價可能更低。`];
    if (pos) { const half = Math.max(1, Math.round(sh / 2)); lines.push(last ? `- **全部賣出試算**：在 ${l.txt} 賣 ${sh} 股 ≈ ${sellNet(p, cost, sh).toLocaleString()} 元（含手續費與稅）。` : `- **減碼試算**：在 ${l.txt} 賣 ${half} 股 ≈ ${sellNet(p, cost, half).toLocaleString()} 元；剩 ${sh - half} 股看最後防守 ${L.stop ? L.stop.txt : ''}。`); }
    lines.push(`- **失效**：跌破後隔天收盤就站回 ${l.txt} 之上，視為假跌破。`);
    blocks.push(lines.join('\n')); };
  // 由上而下
  tp(byKey('tp2'), 2); tp(byKey('tp1'), 1);
  if (L.breakeven) blocks.push([`### 解套價：${L.breakeven.txt}`, `- **意思**：你的成本。`, `- **含費用的真正打平價**：${realBE.toFixed(2)}（成本 × 買進手續費，再扣賣出手續費與證交稅），比帳面成本高 ${((realBE / cost - 1) * 100).toFixed(2)}%。`, `- **離現價**：還要漲 ${sp(pct(cost, C))}。`].join('\n'));
  if (L.trap) blocks.push([`### 套牢壓力區：${L.trap.txt}`, `- **意思**：${L.trap.rule}`, `- **價位依據**：${L.trap.basis.join('；')}`, `- **怎麼看**：價格進到這區時，若量放大但收黑或留長上影，代表解套賣壓出籠；若量大且收盤站上這區上緣，代表賣壓被消化。`].join('\n'));
  if (L.recentHigh && !(L.tp1 && L.tp1.txt === L.recentHigh.txt)) blocks.push([`### 近期高點：${L.recentHigh.txt}`, `- **意思**：${L.recentHigh.rule}`, `- **依據**：${L.recentHigh.basis.join('；')}`].join('\n'));
  brk(byKey('add2')); if (L.r1) blocks.push([`### 第一壓力：${L.r1.txt}`, `- **意思**：${L.r1.rule}`, `- **價位依據**：${L.r1.basis.join('；')}`, `- **怎麼看**：第一次碰到通常會有賣壓；收盤站上才看下一層（${L.add1 ? L.add1.key + ' ' + L.add1.txt : ''}）。`].join('\n'));
  brk(byKey('add1'));
  if (L.keep) blocks.push([`### 保盈利線：${L.keep.txt}`, `- **意思**：${L.keep.rule}`, `- **依據**：${L.keep.basis.join('；')}`, `- **觸發**：收盤跌破就代表獲利開始回吐。`].join('\n'));
  sup(byKey('def'), false); sup(byKey('stop'), true);
  o.push(blocks.join('\n\n'), '');
  o.push(...scenarios(R, pos, BG));
  return o;
}


// ======================= 往後的情境推演（K 線是落後的，先把可能的路想好） =======================
function scenarios(R, pos, BG) {
  const { L, C, I, last } = R; const atr = I.atr; const o = ['## 往後的情境推演', ''];
  o.push('> K 線、指標都是已經發生的事。這一段先把「接下來可能怎麼走、遇到什麼消息」想好，每種情境走到哪個關卡、帳面變多少都先算出來。這不是預測，三種情境都可能發生。', '');
  const pl = p => pos ? `，帳面 ${Math.round((p - pos.cost) * pos.shares).toLocaleString()} 元` : '';
  const { up, dn } = limits(C);
  o.push('**正常波動範圍（用 ATR 估，不是預測）**', '',
    `- 明天：大約 ${fmt(snap(C - atr))}–${fmt(snap(C + atr))}（±1 ATR）；漲跌停 ${fmt(dn)}–${fmt(up)}`,
    `- 一週（5 天）：大約 ${fmt(snap(C - atr * Math.sqrt(5)))}–${fmt(snap(C + atr * Math.sqrt(5)))}`,
    `- 一個月（20 天）：大約 ${fmt(snap(C - atr * Math.sqrt(20)))}–${fmt(snap(C + atr * Math.sqrt(20)))}`,
    `- 落在這個範圍內的關卡比較可能被測試到：${['r1', 'add1', 'trap', 'def', 'stop', 'breakeven', 'tp1'].map(k => L[k]).filter(l => l && Math.abs(l.lo - C) <= atr * Math.sqrt(5)).map(l => `${l.key} ${l.txt}`).join('、') || '一週內沒有'}`, '');
  const seq = ['add1', 'r1', 'trap', 'breakeven', 'tp1', 'tp2'].map(k => L[k]).filter(l => l && l.lo > C).sort((a, b) => a.lo - b.lo);
  o.push('**情境一：利多（例如月營收或財報優於預期、法人回補、題材發酵）**', '',
    `- 會看到：跳空或長紅站上 ${L.add1 ? L.add1.txt : '第一壓力'}，量放大到 5 日均量 1.5 倍以上，MACD 柱變長、KD 黃金交叉、Supertrend 翻多。`,
    `- 一路會碰到：${seq.map(l => `${l.key} ${l.txt}${pl((l.lo + l.hi) / 2)}`).join(' → ') || '上方沒有關卡'}。`,
    `- 要注意：到套牢壓力區常會被解套賣壓壓回；若利多只是一天的消息、量能接不上，容易變成假突破（3 天內跌回突破價）。`, '');
  o.push('**情境二：盤整（沒有新消息）**', '',
    `- 會看到：在 ${L.def ? L.def.txt : '防守'} 到 ${L.r1 ? L.r1.txt : '第一壓力'} 之間來回，ADX 掉到 20 以下，布林通道變窄，量縮。`,
    `- 意思：多空都在等消息；盤整越久、布林通道越窄，之後出方向時波動通常越大。`, '');
  const gaps = [{ t: '跳空 1 個 ATR', p: snap(C - atr) }, { t: '跳空 2 個 ATR', p: snap(C - 2 * atr) }].filter(g => g.p > dn).concat([{ t: '開盤跌停（−10%）', p: dn }]);
  o.push('**情境三：利空（例如重大訊息不好、融資斷頭、外資大賣、大盤急跌）**', '',
    '- 會看到：隔天直接跳空開低（個股沒有夜盤，晚上的消息都會在開盤一次反映），量大收黑，KD、MACD 同時死叉。',
    '- 如果跳空開低，價位會落在哪：',
    ...gaps.map(g => `  - ${g.t}：開在 ${fmt(g.p)}${pl(g.p)}；${L.stop && g.p < L.stop.lo ? `已經在最後防守 ${L.stop.txt} 之下，停損價成交不到，只能用更低的價格出場` : L.def && g.p < L.def.lo ? `跌破防守 ${L.def.txt}，還在最後防守之上` : '還在防守之上'}`),
    `- 融資斷頭的連鎖：融資買進的人維持率低於 130% 會被追繳，隔天不補就被斷頭賣出，賣壓會集中在開盤。${BG.margin ? `目前融資 ${BG.margin.to.bal.toLocaleString()} 張，10 日前 ${BG.margin.from.bal.toLocaleString()} 張；融資越多，急跌時斷頭賣壓越大。` : ''}`, '');
  o.push('**接下來要盯的事件與消息**', '',
    (() => { const [y, m, d] = last.d.split('-').map(Number); const rm = Number(d) <= 10 ? (m === 1 ? 12 : m - 1) : m; const pm = rm === 1 ? 12 : rm - 1; const due = Number(d) <= 10 ? m : (m === 12 ? 1 : m + 1); return `- ${rm} 月營收：依規定 ${due} 月 10 日前公布（觀測站），和 ${pm} 月比是否延續。`; })(),
    '- 每天盤後：三大法人買賣超（T86）、融資融券餘額（MI_MARGN）、重大訊息（觀測站）。',
    '- 會讓關卡失效的消息：減資、處置股、財報虧損擴大、大股東申報轉讓、主要客戶或報價變化；出現時隔天的關卡要重算。',
    '- 新聞由投研會議每天整合，每則標「公司公告／官方統計／媒體報導／市場傳聞」。', '');
  return o;
}

// ======================= 報告 =======================
function report(code, name, rows, R, pos, src, LG, BG) {
  const { L, C, last, fib, vp, I, piv, avHi } = R;
  const lv = ORDER.map(k => L[k]).filter(Boolean).sort((a, b) => b.hi - a.hi);
  const o = [];
  o.push(`# ${code} ${name}：技術關卡（${last.d}）`, '');
  o.push('> 技術研究，非投資建議。每個價位都是用公開方法從證交所資料算出來的「關卡」，名稱只是價位類型，**不是叫你在那裡買或賣**，也不是目標價。', '');
  o.push(`- 收盤 ${fmt(C)}（${last.d}），高 ${fmt(last.h)}、低 ${fmt(last.l)}、量 ${last.v.toLocaleString()} 張｜**已核對**：${DATASRC_SHORT}`);
  o.push(`- 部位狀態：${STATE_TXT[R.state]}${pos ? `；成本 ${fmt(pos.cost)}、${pos.shares} 股、帳面 ${sp(pct(C, pos.cost))}（約 ${Math.round((C - pos.cost) * pos.shares).toLocaleString()} 元，未含手續費與稅）` : ''}`);
  o.push(`- ATR(14) ${I.atr.toFixed(2)} 元（每天平均波動約 ${(I.atr / C * 100).toFixed(1)}%）`);
  for (const a of R.adj || []) o.push(`- 除權息還原：${a.note}`);
  o.push('', '## 資料背景（臺股研究技能＋證交所開放資料）', '');
  if (BG.rev) o.push(`- 月營收 ${BG.rev.ym}：${BG.rev.amt.toFixed(2)} 億元，月增 ${sp(BG.rev.mom)}、年增 ${sp(BG.rev.yoy)}、累計年增 ${sp(BG.rev.cum)}${BG.rev.note && BG.rev.note !== '-' ? `；公司備註：${BG.rev.note}` : ''}｜已核對`);
  else o.push('- 月營收：未查到');
  if (BG.val) o.push(`- 本益比 ${BG.val.pe}、股價淨值比 ${BG.val.pb}、殖利率 ${BG.val.dy}（${BG.val.date}）｜已核對`);
  if (BG.inst) { const s = k => BG.inst.reduce((a, d) => a + d[k], 0); o.push(`- 三大法人近 ${BG.inst.length} 個交易日（${md(BG.inst[0].d)}–${md(BG.inst[BG.inst.length - 1].d)}）：外資 ${s('f').toLocaleString()} 張、投信 ${s('t').toLocaleString()} 張、自營商 ${s('dl').toLocaleString()} 張，合計 ${s('all').toLocaleString()} 張｜已核對`); }
  if (BG.margin) { const { from: f0, to: t0 } = BG.margin; const ch = t0.bal - f0.bal; o.push(`- 融資餘額 ${t0.bal.toLocaleString()} 張（${md(t0.d)}），比 ${md(f0.d)} 的 ${f0.bal.toLocaleString()} 張${ch >= 0 ? '增加' : '減少'} ${Math.abs(ch).toLocaleString()} 張（${f0.bal ? sp(ch / f0.bal * 100) : '—'}）；融券 ${t0.short.toLocaleString()} 張${t0.note ? `；註記「${t0.note}」待核對（可能是暫停融資或處置）` : ''}${f0.note ? `；${md(f0.d)} 註記「${f0.note}」待核對` : ''}｜已核對`); }
  o.push(BG.ann && BG.ann.length ? `- 今日重大訊息：${BG.ann.map(a => a.t).join('；')}｜已核對` : '- 今日重大訊息：證交所當日清單中沒有這檔');
  o.push('- 公司在做什麼、重大訊息、法說與產業動態：由 tw-stock-research 技能補在這裡（每則標日期與來源，報導與公告分開）。');
  o.push('', '## 十種關卡', '');
  o.push(pos ? '| 關卡 | 價位 | 離現價 | 離成本 | 到此損益試算 |\n|---|---|---|---|---|' : '| 關卡 | 價位 | 離現價 |\n|---|---|---|');
  for (const l of lv) { const m = (l.lo + l.hi) / 2; o.push(pos ? `| ${l.key} | ${l.txt} | ${sp(pct(m, C))} | ${l.id === 'breakeven' ? '—' : sp(pct(m, pos.cost))} | ${Math.round((m - pos.cost) * pos.shares).toLocaleString()} 元 |` : `| ${l.key} | ${l.txt} | ${sp(pct(m, C))} |`); }
  if (R.state === 'loss') o.push('', `目前套牢中，所以「保盈利線」（移動停利）不適用；價格站上成本 ${fmt(pos.cost)} 之後才會出現。成本以下的突破關卡標為「攤平（突破型）」，因為還沒獲利就加買屬於攤平，不是加碼。`);
  o.push(...playbook(R, pos, BG));
  o.push('', '## 每個價位怎麼算的', '');
  for (const l of lv) o.push(`### ${l.key}：${l.txt}${l.zone ? `（支撐區 ${l.zone}）` : ''}`, `- 規則：${l.rule}`, ...l.basis.map(b => `- 依據：${b}`), '');
  o.push('## 指標狀態（只描述現況）', '', '| 指標 | 數值 | 狀態 |', '|---|---|---|', ...LG.map(it => `| ${it.k} | ${it.v} | ${it.t} |`), '');
  o.push('## 名詞', '',
    '- **第一次停利／二次停利**：成本以上的第一、第二層壓力，分批出場時常用的位置。停利只存在於成本之上。',
    '- **保盈利線**：已經獲利後的移動停利線，只往上移、不往下退，跌破代表獲利開始回吐。',
    '- **第一壓力**：現價上方最近的壓力。**近期高點**：近 20 個交易日最高價。',
    '- **套牢壓力區**：過去大量成交、之後跌下來的價位，這裡買的人多半被套，漲回來時容易有解套賣壓。',
    '- **解套價**：自己的成本，回到這裡不賺不賠。',
    '- **加碼／攤平**：加碼是已經獲利時順勢加；還在成本以下買進叫攤平（逆勢），風險性質不同。',
    '- **防守（減碼）／最後防守（停損）**：下方第一個支撐與再往下的結構低點；收盤跌破才算。', '');
  o.push('## 方法與限制', '',
    `- A 組（定價位）：分形轉折（左右各 3 根）、未回補缺口、20／60／120 日 SMA、20 日 EMA、布林通道、斐波那契回調與擴展（${md(fib.lo.d)} 低 ${fmt(fib.lo.l)} ↔ ${md(fib.hi.d)} 高 ${fmt(fib.hi.h)}）、成交量分佈（POC ${fmt(vp.poc)}、價值區 ${fmt(vp.val)}–${fmt(vp.vah)}）、錨定 VWAP（自高點起 ${fmt(avHi)}）${piv ? `、${piv.month.slice(5)} 月樞紐點（P ${fmt(piv.P)}）` : ''}、近 10 日整理區低點、唐奇安 20 日通道。`,
    '- 相距 1.2% 以內的候選合成一個價位群；至少兩種方法重疊（或分數 ≥ 2）才算關卡。',
    '- B 組：防守與最後防守在支撐下方再留 0.5×ATR，避免一般盤中波動就碰到；保盈利線用吊燈出場（22 日最高 − 3×ATR）與 Supertrend(10,3)。',
    '- C 組：MACD、ADX/DMI、RSI、KD、乖離率、量能、OBV、MFI、Supertrend 只描述狀態，不產生價位。',
    '- 個股沒有夜盤，國際盤的變化會在隔天開盤直接跳空；跳空開在關卡外時，關卡價可能根本成交不到。',
    '- 只用價量與公開資料，沒有預測，不能單獨當結論。',
    '', '## 資料來源', '', ...src.map(u => `- ${u}`), ...BG.src.map(s => `- ${s}`));
  return o.join('\n') + '\n';
}

async function png(svgPath, pngPath) {
  try {
    const { createRequire } = await import('node:module'); const req = createRequire(import.meta.url); let pw;
    try { pw = req('playwright'); } catch { pw = req(execFileSync('npm', ['root', '-g'], { encoding: 'utf8' }).trim() + '/playwright'); }
    const b = await pw.chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 1030 }, deviceScaleFactor: 2 });
    await p.goto('file://' + svgPath); await p.screenshot({ path: pngPath }); await b.close(); return true;
  } catch { log('沒有轉 PNG（找不到 playwright），只輸出 SVG'); return false; }
}

if (!codes.length) { console.error('用法：node tools/finance/levels.mjs <代號> [代號…] [--pos 代號:成本:股數] [--out 資料夾] [--no-bg]'); process.exit(1); }
const POS = positions();
for (const code of codes) {
  const { name, rows, src, adj } = loadDaily(code);
  const pos = POS[code] && POS[code].cost ? POS[code] : null;
  const R = pickLevels(rows, pos); R.adj = adj;
  const LG = lights(R.I, R.last);
  const BG = argv.includes('--no-bg') ? { src: [] } : background(code, rows.slice(-10).map(x => x.d));
  const base = path.join(OUT, `${code}-${name}-關卡`);
  fs.writeFileSync(base + '圖.svg', svg(code, name, rows, R, pos, LG));
  fs.writeFileSync(base + '.md', report(code, name, rows, R, pos, src, LG, BG));
  fs.writeFileSync(base + '.json', JSON.stringify({ code, name, date: R.last.d, close: R.C, state: R.state, levels: R.L, lights: LG, background: BG, position: pos, source: src }, null, 2));
  await png(base + '圖.svg', base + '圖.png');
  console.log(`${code} ${name} ${R.last.d} 收 ${R.C}（${STATE_TXT[R.state]}）→ ${base}圖.png`);
  for (const l of ORDER.map(k => R.L[k]).filter(Boolean)) console.log(`  ${l.key.padEnd(12)} ${l.txt}`);
  for (const it of LG) console.log(`  [${it.k}] ${it.v}｜${it.t}`);
}
