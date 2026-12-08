#!/usr/bin/env node
// 個股全面檢查（漂價廳）：Quan 2026-12-02 規則——給一支股票，所有層面都要查，每一層寫「已查＋結論」或「查不到＋原因」。
// 用法：node tools/finance/stock-scan.mjs 1326 6152 [--out 資料夾]
// 先判斷股票類型，再列「指標適配表」（哪些指標適用、哪些不適用、為什麼），再逐層檢查 15 層。
// 紅線（投信投顧法）：只描述資料與狀態，不給買賣建議、目標價、進出場點；不自動下單。
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { analyzePatterns } from './patterns.mjs';
import { analyzeRules, NOT_AUTO } from './rulebook.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const codes = argv.filter((a, i) => /^\d{4,6}[A-Z]?$/.test(a) && !String(argv[i - 1] || '').startsWith('--'));
const OUT = path.resolve(opt('--out', path.join(ROOT, '.cache', 'scan', 'out')));
const CACHE = path.join(ROOT, '.cache', 'scan'); const LVC = path.join(ROOT, '.cache', 'levels');
fs.mkdirSync(CACHE, { recursive: true }); fs.mkdirSync(OUT, { recursive: true }); fs.mkdirSync(path.join(LVC, 't86'), { recursive: true });
const log = (...a) => console.error('[全面檢查]', ...a);
const sleep = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const tw = () => new Date(Date.now() + 8 * 3600e3); const TODAY = tw().toISOString().slice(0, 10);

let last = 0;
function fetchText(url, tries = 3, maxTime = 60) {
  for (let i = 0; i < tries; i++) {
    if (/twse\.com\.tw/.test(url)) { const w = 3000 - (Date.now() - last); if (w > 0) sleep(w); last = Date.now(); }
    try { return execFileSync('curl', ['-sS', '--http1.1', '-m', String(maxTime), '-A', 'Mozilla/5.0 (ai-studio scan)', url], { encoding: 'utf8', maxBuffer: 256 << 20, stdio: ['ignore', 'pipe', 'pipe'] }); }
    catch (e) { log(`重試 ${i + 1}/${tries} ${url.slice(0, 70)}`); sleep(3000 * (i + 1)); }
  }
  return null;
}
const json = url => { const t = fetchText(url); if (!t) return null; const s = t.trim(); if (!s.startsWith('{') && !s.startsWith('[')) return null; try { return JSON.parse(s); } catch { return null; } };
// 一天抓一次的全市場清單
// 失敗也記一筆（同一天 6 小時內不再重抓），避免被擋的來源每跑一次都白等好幾分鐘（12/08 巡檢：FRED 雲端被擋，每次多等 5 分半）
const FAIL_TTL = 6 * 3600e3;
function daily(name, url, parse = json) {
  const f = path.join(CACHE, `${name}-${TODAY}.json`), bad = f.replace(/\.json$/, '.fail');
  if (fs.existsSync(f)) { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch {} }
  if (fs.existsSync(bad) && Date.now() - fs.statSync(bad).mtimeMs < FAIL_TTL) return null;
  const j = parse(url); if (j) { fs.writeFileSync(f, JSON.stringify(j)); try { fs.rmSync(bad, { force: true }); } catch {} } else fs.writeFileSync(bad, new Date().toISOString());
  return j;
}
// 期交所外幣匯率：原本回 JSON，12/09 起改回 CSV（欄名中文）→ 兩種都吃，統一成 { Date, 'USD/NTD' }
function fxParse(url) {
  const t = fetchText(url); if (!t) return null; const s = t.replace(/^\uFEFF/, '').trim();
  if (s.startsWith('[')) { try { return JSON.parse(s); } catch { return null; } }
  const rows = s.split(/\r?\n/).map(l => l.split(',')); const h = rows.shift() || [];
  const iD = h.findIndex(x => /日期|Date/.test(x)), iU = h.findIndex(x => /美元_新台幣|USD\/NTD/.test(x));
  if (iD < 0 || iU < 0) return null;
  const out = rows.filter(r => /^\d{8}$/.test(String(r[iD]).trim())).map(r => ({ Date: r[iD].trim(), 'USD/NTD': r[iU].trim() }));
  return out.length ? out : null;
}
const n = s => { const t = String(s ?? '').replace(/[,%]/g, '').trim(); if (!t || t === '-' || t === '--' || t === 'NULL') return null; const v = Number(t); return Number.isFinite(v) ? v : null; };
const r2 = v => v == null ? null : Math.round(v * 100) / 100;
const f1 = v => v == null ? '—' : Number(v).toFixed(1);
const f2 = v => v == null ? '—' : Number(v).toFixed(2);
const sg = v => v == null ? '—' : (v >= 0 ? '+' : '') + Number(v).toFixed(2);
const rocD = s => `${Number(String(s).slice(0, 3)) + 1911}-${String(s).slice(3, 5)}-${String(s).slice(5, 7)}`;
const OA = 'https://openapi.twse.com.tw/v1';
const SRC = new Set(); const src = s => SRC.add(s);

// ---------- 日線（優先用關卡圖的快取，12 個月） ----------
function monthsBack(k) { const d = tw(); const out = []; for (let i = k - 1; i >= 0; i--) out.push(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - i, 1)).toISOString().slice(0, 10).replace(/-/g, '')); return out; }
function rowsOf(code) {
  const rows = []; let name = code;
  for (const m of monthsBack(13)) {
    const f = path.join(LVC, `${code}-${m}.json`); let j = null;
    const fresh = fs.existsSync(f) && (m !== monthsBack(1)[0] || Date.now() - fs.statSync(f).mtimeMs < 3600e3);
    if (fresh) { try { j = JSON.parse(fs.readFileSync(f, 'utf8')); } catch {} }
    if (!j) { j = json(`https://www.twse.com.tw/rwd/zh/afterTrading/STOCK_DAY?date=${m}&stockNo=${code}&response=json`); if (j && j.stat === 'OK') fs.writeFileSync(f, JSON.stringify(j)); }
    if (!j || j.stat !== 'OK') continue;
    name = (j.title || '').split(/\s+/)[2] || name;
    for (const r of j.data) { const o = n(r[3]), h = n(r[4]), l = n(r[5]), c = n(r[6]); if (o == null || c == null) continue; const [y, mm, dd] = r[0].split('/'); rows.push({ d: `${+y + 1911}-${mm}-${dd}`, v: Math.round(n(r[1]) / 1000), val: n(r[2]), o, h, l, c, ex: /^X/.test(String(r[7]).trim()) }); }
  }
  if (rows.length) { src('證交所 STOCK_DAY 個股日成交（未還原；跨除權息的長天期比較要小心）'); return { name, rows, ex: 'tse' }; }
  return rowsOtc(code);
}
// 上櫃：櫃買中心 tradingStock（張、仟元），快取和關卡圖共用 otc-<代號>-<月>.json
function rowsOtc(code) {
  const rows = []; let name = code;
  for (const m of monthsBack(13)) {
    const f = path.join(LVC, `otc-${code}-${m}.json`); let j = null;
    const fresh = fs.existsSync(f) && (m !== monthsBack(1)[0] || Date.now() - fs.statSync(f).mtimeMs < 3600e3);
    if (fresh) { try { j = JSON.parse(fs.readFileSync(f, 'utf8')); } catch {} }
    if (!j) { j = json(`https://www.tpex.org.tw/www/zh-tw/afterTrading/tradingStock?code=${code}&date=${m.slice(0, 4)}/${m.slice(4, 6)}/01&response=json`); if (j && j.stat === 'ok') fs.writeFileSync(f, JSON.stringify(j)); }
    const data = j?.tables?.[0]?.data; if (!data) continue;
    name = j.name || name;
    for (const r of data) { const o = n(r[3]), h = n(r[4]), l = n(r[5]), c = n(r[6]); if (o == null || c == null) continue; const [y, mm, dd] = r[0].split('/'); rows.push({ d: `${+y + 1911}-${mm}-${dd}`, v: Math.round(n(r[1])), val: n(r[2]) * 1000, o, h, l, c, ex: false }); }
  }
  if (rows.length) src('櫃買中心 tradingStock 個股日成交（上櫃；未還原，除權息日未標記）');
  return { name, rows, ex: rows.length ? 'otc' : null };
}

// ---------- 指標 ----------
const sma = (a, k, i = a.length - 1) => i + 1 < k ? null : a.slice(i + 1 - k, i + 1).reduce((s, x) => s + x, 0) / k;
function wilder(v, k) { const out = []; let s = null; v.forEach((x, i) => { if (i < k - 1) return out.push(null); s = s == null ? v.slice(0, k).reduce((a, b) => a + b, 0) / k : (s * (k - 1) + x) / k; out.push(s); }); return out; }
function tech(R) {
  const c = R.map(x => x.c), N = R.length, i = N - 1, x = R[i];
  const ma = k => sma(c, k), maPrev = k => sma(c, k, i - 1);
  const tr = R.map((y, k) => k ? Math.max(y.h - y.l, Math.abs(y.h - R[k - 1].c), Math.abs(y.l - R[k - 1].c)) : y.h - y.l);
  const atr = wilder(tr, 14)[i];
  const pdm = R.map((y, k) => { if (!k) return 0; const u = y.h - R[k - 1].h, d = R[k - 1].l - y.l; return u > d && u > 0 ? u : 0; });
  const ndm = R.map((y, k) => { if (!k) return 0; const u = y.h - R[k - 1].h, d = R[k - 1].l - y.l; return d > u && d > 0 ? d : 0; });
  const st = wilder(tr, 14), pdi = wilder(pdm, 14).map((v, k) => v == null ? null : 100 * v / st[k]), ndi = wilder(ndm, 14).map((v, k) => v == null ? null : 100 * v / st[k]);
  const dx = pdi.map((p, k) => p == null ? null : 100 * Math.abs(p - ndi[k]) / ((p + ndi[k]) || 1)).filter(v => v != null); const adx = wilder(dx, 14).at(-1);
  let K = 50, D = 50, kd = []; R.forEach((y, k) => { const w = R.slice(Math.max(0, k - 8), k + 1); const hh = Math.max(...w.map(z => z.h)), ll = Math.min(...w.map(z => z.l)); const rsv = hh === ll ? 50 : (y.c - ll) / (hh - ll) * 100; K = K * 2 / 3 + rsv / 3; D = D * 2 / 3 + K / 3; kd.push({ K, D }); });
  const tp = R.map(y => (y.h + y.l + y.c) / 3), tpMa = sma(tp, 20), md = tp.slice(-20).reduce((s, v) => s + Math.abs(v - tpMa), 0) / 20;
  const hh14 = Math.max(...R.slice(-14).map(y => y.h)), ll14 = Math.min(...R.slice(-14).map(y => y.l));
  // SAR（0.02／0.2）
  let up = true, sar = R[0].l, ep = R[0].h, af = 0.02;
  for (let k = 1; k < N; k++) { sar = sar + af * (ep - sar); const y = R[k];
    if (up) { sar = Math.min(sar, R[k - 1].l, R[Math.max(0, k - 2)].l); if (y.l < sar) { up = false; sar = ep; ep = y.l; af = 0.02; } else if (y.h > ep) { ep = y.h; af = Math.min(0.2, af + 0.02); } }
    else { sar = Math.max(sar, R[k - 1].h, R[Math.max(0, k - 2)].h); if (y.h > sar) { up = true; sar = ep; ep = y.h; af = 0.02; } else if (y.l < ep) { ep = y.l; af = Math.min(0.2, af + 0.02); } } }
  const yr = R.slice(-240), hi52 = Math.max(...yr.map(y => y.c)), lo52 = Math.min(...yr.map(y => y.c));
  const hi120 = Math.max(...R.slice(-121, -1).map(y => y.h));
  const v5 = sma(R.map(y => y.v), 5, i - 1), v20 = sma(R.map(y => y.v), 20, i - 1);
  const ups12 = c.slice(-12).filter((v, k, a) => k && v > a[k - 1]).length + (c.at(-12) > c.at(-13) ? 1 : 0);
  return {
    close: x.c, date: x.d, days: N, atr, adx, pdi: pdi[i], ndi: ndi[i],
    ma: Object.fromEntries([5, 10, 20, 60, 120, 240].map(k => [k, r2(ma(k))])),
    cross2060: ma(20) && ma(60) && maPrev(20) && maPrev(60) ? (maPrev(20) <= maPrev(60) && ma(20) > ma(60) ? '今天黃金交叉' : maPrev(20) >= maPrev(60) && ma(20) < ma(60) ? '今天死亡交叉' : ma(20) > ma(60) ? '20 日線在 60 日線之上' : '20 日線在 60 日線之下') : '資料不足',
    order: ma(5) && ma(20) && ma(60) ? (ma(5) > ma(20) && ma(20) > ma(60) ? '多頭排列' : ma(5) < ma(20) && ma(20) < ma(60) ? '空頭排列' : '糾結') : '資料不足',
    bias: Object.fromEntries([6, 12, 24].map(k => [k, ma(k) ? r2((x.c / ma(k) - 1) * 100) : null])),
    K: kd[i].K, D: kd[i].D, J: 3 * kd[i].K - 2 * kd[i].D,
    cci: md ? (tp[i] - tpMa) / (0.015 * md) : null,
    wr: hh14 === ll14 ? 50 : (hh14 - x.c) / (hh14 - ll14) * 100,
    roc12: N > 12 ? (x.c / c[i - 12] - 1) * 100 : null, mtm10: N > 10 ? x.c - c[i - 10] : null,
    psy12: N > 13 ? c.slice(-13).filter((v, k, a) => k && v > a[k - 1]).length / 12 * 100 : null,
    sar, sarUp: up, hi52, lo52, span52: yr.length, nearHi120: (hi120 - x.c) / hi120 * 100,
    vr5: v5 ? x.v / v5 : null, vr20: v20 ? x.v / v20 : null, avgVol20: sma(R.map(y => y.v), 20), avgVal20: sma(R.map(y => y.val || 0), 20),
    candles: candles(R.slice(-4)), exInYear: R.filter(y => y.ex).map(y => y.d),
  };
}
// 最近 3 天的 K 線訊號（規則式；只描述形狀，要配位置與量）
function candles(w) {
  const out = []; const b = y => Math.abs(y.c - y.o), rng = y => y.h - y.l || 1e-9;
  for (let k = 1; k < w.length; k++) { const p = w[k - 1], y = w[k]; const lowSh = Math.min(y.o, y.c) - y.l, upSh = y.h - Math.max(y.o, y.c);
    if (lowSh >= 2 * b(y) && upSh <= b(y) && b(y) / rng(y) < 0.35) out.push(`${y.d.slice(5)} 錘子線（長下影）`);
    if (upSh >= 2 * b(y) && lowSh <= b(y) && b(y) / rng(y) < 0.35) out.push(`${y.d.slice(5)} 倒錘／射擊之星（長上影）`);
    if (p.c < p.o && y.c > y.o && y.c >= p.o && y.o <= p.c) out.push(`${y.d.slice(5)} 多頭吞噬`);
    if (p.c > p.o && y.c < y.o && y.o >= p.c && y.c <= p.o) out.push(`${y.d.slice(5)} 空頭吞噬`);
    if (b(y) / rng(y) < 0.1) out.push(`${y.d.slice(5)} 十字線`);
  }
  if (w.length >= 3) { const [a, m, z] = w.slice(-3); if (a.c < a.o && b(m) < b(a) * 0.4 && z.c > z.o && z.c > (a.o + a.c) / 2) out.push(`${z.d.slice(5)} 晨星（三根止跌型）`); if (a.c > a.o && b(m) < b(a) * 0.4 && z.c < z.o && z.c < (a.o + a.c) / 2) out.push(`${z.d.slice(5)} 夜星（三根轉弱型）`); }
  return out;
}

// ---------- 籌碼：近 10 個交易日法人、融資券 ----------
function chips(code, dates, ex = 'tse') {
  if (ex === 'otc') return chipsOtc(code, dates);
  const inst = [];
  for (const d of dates) { const ymd = d.replace(/-/g, ''); const f = path.join(LVC, 't86', ymd + '.json'); let j = null;
    if (fs.existsSync(f)) { try { j = JSON.parse(fs.readFileSync(f, 'utf8')); } catch {} }
    if (!j) { j = json(`https://www.twse.com.tw/rwd/zh/fund/T86?date=${ymd}&selectType=ALLBUT0999&response=json`); if (j && j.stat === 'OK') fs.writeFileSync(f, JSON.stringify(j)); }
    const r = j?.data?.find(x => x[0].trim() === code); if (!r) continue;
    const k = s => Math.round(n(s) / 1000); inst.push({ d, f: k(r[4]) + k(r[7]), t: k(r[10]), dl: k(r[11]), all: k(r[18]) }); }
  if (inst.length) src('證交所 T86 三大法人買賣超（逐日）');
  const streak = key => { let s = 0; const sign = Math.sign(inst.at(-1)?.[key] || 0); if (!sign) return 0; for (let k = inst.length - 1; k >= 0 && Math.sign(inst[k][key]) === sign; k--) s++; return s * sign; };
  const last3 = inst.slice(-3);
  const m = (() => { const ymd = dates.at(-1).replace(/-/g, ''); const f = path.join(LVC, 't86', `margin-${ymd}.json`); let j = null;
    if (fs.existsSync(f)) { try { j = JSON.parse(fs.readFileSync(f, 'utf8')); } catch {} }
    if (!j) { j = json(`https://www.twse.com.tw/rwd/zh/marginTrading/MI_MARGN?date=${ymd}&selectType=ALL&response=json`); if (j && j.stat === 'OK') fs.writeFileSync(f, JSON.stringify(j)); }
    const r = (j?.tables || []).flatMap(t => t.data || []).find(x => String(x[0]).trim() === code); return r ? { bal: n(r[6]), short: n(r[12]), limit: n(r[7]), note: String(r[15] || '').trim() } : null; })();
  if (m) src('證交所 MI_MARGN 融資融券餘額');
  return { inst, fStreak: streak('f'), tStreak: streak('t'), sync: inst.length ? (inst.at(-1).f > 0 && inst.at(-1).t > 0 && inst.at(-1).dl > 0 ? '三大法人同步買超' : inst.at(-1).f < 0 && inst.at(-1).t < 0 && inst.at(-1).dl < 0 ? '三大法人同步賣超' : '方向不一致') : null,
    ftTogether3: last3.length === 3 && last3.some(d => d.f > 0 && d.t > 0), margin: m, shortRatio: m && m.bal ? m.short / m.bal * 100 : null };
}

// 上櫃籌碼：櫃買中心 insti/dailyTrade（逐日）＋ OpenAPI 融資融券餘額（最新一日）
function chipsOtc(code, dates) {
  const inst = [];
  for (const d of dates) { const f = path.join(LVC, 't86', `otc-${d.replace(/-/g, '')}.json`); let j = null;
    if (fs.existsSync(f)) { try { j = JSON.parse(fs.readFileSync(f, 'utf8')); } catch {} }
    if (!j) { j = json(`https://www.tpex.org.tw/www/zh-tw/insti/dailyTrade?type=Daily&sect=EW&date=${d.replace(/-/g, '/')}&response=json`); if (j && j.stat === 'ok') fs.writeFileSync(f, JSON.stringify(j)); }
    const r = j?.tables?.[0]?.data?.find(x => String(x[0]).trim() === code); if (!r) continue;
    const k = s => Math.round(n(s) / 1000); inst.push({ d, f: k(r[10]), t: k(r[13]), dl: k(r[22]), all: k(r[23]) }); }
  if (inst.length) src('櫃買中心 三大法人買賣明細（逐日）');
  const streak = key => { let s = 0; const sign = Math.sign(inst.at(-1)?.[key] || 0); if (!sign) return 0; for (let k = inst.length - 1; k >= 0 && Math.sign(inst[k][key]) === sign; k--) s++; return s * sign; };
  const last3 = inst.slice(-3);
  const mr = (daily('tpex_margin', 'https://www.tpex.org.tw/openapi/v1/tpex_mainboard_margin_balance') || []).find(x => String(x.SecuritiesCompanyCode).trim() === code);
  const m = mr ? { bal: n(mr.MarginPurchaseBalance), short: n(mr.ShortSaleBalance), limit: n(mr.MarginPurchaseQuota), note: String(mr.Note || '').trim(), use: n(mr.MarginPurchaseUtilizationRate) } : null;
  if (m) src('櫃買中心 OpenAPI 融資融券餘額');
  return { inst, fStreak: streak('f'), tStreak: streak('t'), sync: inst.length ? (inst.at(-1).f > 0 && inst.at(-1).t > 0 && inst.at(-1).dl > 0 ? '三大法人同步買超' : inst.at(-1).f < 0 && inst.at(-1).t < 0 && inst.at(-1).dl < 0 ? '三大法人同步賣超' : '方向不一致') : null,
    ftTogether3: last3.length === 3 && last3.some(d => d.f > 0 && d.t > 0), margin: m, shortRatio: m && m.bal ? m.short / m.bal * 100 : null };
}

// ---------- 集保股權分散（每週）：大戶比率 ----------
function holders(code) {
  const f = path.join(CACHE, `tdcc-${TODAY}.csv`); let t = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null;
  if (!t) { t = fetchText('https://opendata.tdcc.com.tw/getOD.ashx?id=1-5'); if (t && t.includes('證券代號')) fs.writeFileSync(f, t); else return null; }
  // 證券代號欄有補空白（例「2801  」），要先去空白再比對，否則會誤配到「人數」欄剛好等於代號的別檔
  const rows = t.split(/\r?\n/).map(l => l.split(',')).filter(r => String(r[1] || '').trim() === code);
  if (!rows.length) return null; src('集保結算所 股權分散表（每週）');
  const lv = k => rows.find(r => Number(r[2]) === k); const pct = k => n(lv(k)?.[5]) || 0;
  const big400 = [12, 13, 14, 15].reduce((s, k) => s + pct(k), 0), big1000 = pct(15), small = [1, 2, 3, 4, 5].reduce((s, k) => s + pct(k), 0);
  const res = { date: rows[0][0], big400: r2(big400), big1000: r2(big1000), small50: r2(small), holders: n(lv(17)?.[3]) };
  // 存歷史，下週才能比「大戶比上週多幾個百分點」
  const hf = path.join(ROOT, 'memory', 'finance-office', '集保大戶', `${code}.json`); fs.mkdirSync(path.dirname(hf), { recursive: true });
  let hist = []; try { hist = JSON.parse(fs.readFileSync(hf, 'utf8')); } catch {}
  if (!hist.some(h => h.date === res.date)) { hist.push(res); fs.writeFileSync(hf, JSON.stringify(hist, null, 1)); }
  const prev = hist.filter(h => h.date < res.date).at(-1); res.prev = prev || null; return res;
}

// ---------- 股票類型判斷＋指標適配 ----------
function classify(T, F, L) {
  const tags = [];
  if (/^00/.test(L.code)) tags.push('ETF');
  if (F.industry && /金融|保險|銀行|證券/.test(F.industry)) tags.push('金融');
  if (F.industry && /塑膠|鋼鐵|航運|水泥|化學|紙|橡膠|玻璃|油電燃氣/.test(F.industry)) tags.push('景氣循環');
  if (F.opMargin != null && F.opMargin < 0) tags.push('本業虧損');
  if (F.eps != null && F.eps <= 0) tags.push('累計虧損');
  if (F.revYoY != null && F.revYoY >= 20) tags.push('營收高成長');
  if (F.dy != null && F.dy >= 5) tags.push('高殖利率');
  if (T.avgVol20 < 500 || (T.avgVal20 || 0) < 5e7) tags.push('低流動性');
  if (L.disposition) tags.push('處置中');
  if (T.adx != null) tags.push(T.adx >= 25 ? '趨勢盤' : T.adx < 20 ? '盤整盤' : '趨勢醞釀');
  const has = t => tags.includes(t); const fit = [];
  const add = (k, ok, why) => fit.push({ k, ok, why });
  add('本益比、本益比位階', !has('累計虧損') && !has('ETF') && !has('本業虧損'), has('累計虧損') ? '累計虧損時本益比算不出來或失真' : has('景氣循環') && has('本業虧損') ? '景氣循環股在谷底時本業虧損，本益比會極高或失真，要反過來讀' : has('本業虧損') ? '本業虧損、獲利靠業外撐，本益比不反映本業，改看淨值比與營收' : has('ETF') ? 'ETF 看折溢價與成分股，不看本益比' : '獲利為正，可用');
  add('股價淨值比、淨值比位階', !has('ETF'), has('景氣循環') || has('金融') ? '景氣循環與金融股的主要估值工具' : has('本業虧損') || has('累計虧損') ? '虧損股主要估值工具（本益比失效時）' : '輔助用');
  add('殖利率', !has('ETF') || true, has('金融') || has('高殖利率') ? '金融、高股息股的主要觀察項' : has('景氣循環') ? '配息隨景氣大起大落，用近 3–5 年平均較穩' : '輔助用');
  add('營收連月成長、營收驚喜、三率三升', !has('ETF'), has('營收高成長') ? '成長型的主要依據' : has('景氣循環') ? '營收受報價牽動大，要拆量與價（看公司備註）' : '可用');
  add('KD、威廉 WR、布林通道', true, has('盤整盤') ? 'ADX 低、盤整盤：這類擺盪指標比較準' : has('趨勢盤') ? '趨勢盤時容易長時間鈍化（高檔或低檔一直不動），參考價值下降' : '可用，留意鈍化');
  add('均線交叉、MACD、SAR、Supertrend', true, has('趨勢盤') ? '趨勢盤：順勢指標比較準' : has('盤整盤') ? '盤整盤時均線交叉與 SAR 常來回翻轉、假訊號多' : '可用');
  add('量比、OBV、成交量分佈', !has('低流動性'), has('低流動性') ? '成交量少，量能指標容易被少數單子扭曲' : '可用');
  add('關卡價（支撐壓力）', !has('處置中') && !has('低流動性'), has('處置中') ? '處置期間改分盤集合競價，盤中關卡價可能成交不到' : has('低流動性') ? '量少，掛單可能成交不到、滑價大' : '可用');
  add('融資券、券資比', !has('ETF'), '一般可用；限空令期間融券行為受限，券資比要打折看');
  return { tags, fit };
}

// ---------- 主程式 ----------
const POLICY = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'finance', 'policy-events.json'), 'utf8')); } catch { return []; } })();
const PEERS = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'finance', 'us-peers.json'), 'utf8')); } catch { return {}; } })();
const POS = (() => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'studio.local.json'), 'utf8')).positions || {}; } catch { return {}; } })();

if (!codes.length) { console.error('用法：node tools/finance/stock-scan.mjs <代號> [代號…]'); process.exit(1); }
const all = {
  profile: daily('t187ap03_L', `${OA}/opendata/t187ap03_L`), rev: daily('t187ap05_L', `${OA}/opendata/t187ap05_L`), eps: daily('t187ap14_L', `${OA}/opendata/t187ap14_L`),
  margin3: daily('t187ap17_L', `${OA}/opendata/t187ap17_L`), val: daily('BWIBBU_ALL', `${OA}/exchangeReport/BWIBBU_ALL`), punish: daily('punish', `${OA}/announcement/punish`),
  notice: daily('notice', `${OA}/announcement/notice`), dt: daily('TWTB4U', `${OA}/exchangeReport/TWTB4U`), exdiv: daily('TWT48U_ALL', `${OA}/exchangeReport/TWT48U_ALL`),
  news: daily('t187ap04_L', `${OA}/opendata/t187ap04_L`), insiders: daily('t187ap11_L', `${OA}/opendata/t187ap11_L`), day: daily('STOCK_DAY_ALL', `${OA}/exchangeReport/STOCK_DAY_ALL`),
  fut: daily('DailyMarketReportFut', 'https://openapi.taifex.com.tw/v1/DailyMarketReportFut'), futInst: daily('futInst', 'https://openapi.taifex.com.tw/v1/MarketDataOfMajorInstitutionalTradersDetailsOfFuturesContractsBytheDate'),
  pcr: daily('PutCallRatio', 'https://openapi.taifex.com.tw/v1/PutCallRatio'), fx: daily('fx', 'https://openapi.taifex.com.tw/v1/DailyForeignExchangeRates', fxParse),
  us: Object.fromEntries(['SP500', 'NASDAQCOM', 'DJIA'].map(s => [s, daily('fred-' + s, `https://fred.stlouisfed.org/graph/fredgraph.csv?id=${s}`, u => { const t = fetchText(u, 1, 20); if (!t || !t.includes(',')) return null; return t.trim().split('\n').slice(1).map(l => l.split(',')).filter(r => n(r[1]) != null).slice(-30).map(r => ({ d: r[0], v: n(r[1]) })); })])),
};
// 上櫃資料集（櫃買 OpenAPI），轉成和上市一樣的欄位名，後面程式共用
let OTCA = null;
function otcAll() {
  if (OTCA) return OTCA; const T = 'https://www.tpex.org.tw/openapi/v1/'; const g = k => daily('tpex-' + k, T + k) || [];
  const cc = x => String(x.SecuritiesCompanyCode ?? '').trim();
  OTCA = {
    profile: g('mopsfin_t187ap03_O').map(x => ({ 公司代號: cc(x), 產業別: x.SecuritiesIndustryCode, 實收資本額: x['Paidin.Capital.NTDollars'] })),
    rev: g('mopsfin_t187ap05_O'),
    eps: g('mopsfin_t187ap14_O').map(x => ({ 公司代號: cc(x), 產業別: x['產業別'], '基本每股盈餘(元)': x['基本每股盈餘'], 年度: x.Year, 季別: x['季別'], 營業外收入及支出: x['營業外收入及支出'], 營業利益: x['營業利益'], 營業收入: x['營業收入'], 稅後淨利: x['稅後淨利'] })),
    val: g('tpex_mainboard_peratio_analysis').map(x => ({ Code: cc(x), PEratio: x.PriceEarningRatio, PBratio: x.PriceBookRatio, DividendYield: x.YieldRatio, Date: x.Date })),
    punish: g('tpex_disposal_information').map(x => ({ Code: cc(x), DispositionPeriod: x.DispositionPeriod, ReasonsOfDisposition: x.DispositionReasons, DispositionMeasures: (String(x.DisposalCondition || '').match(/處置措施：\(1\)([^；;(]+)/) || [, '見櫃買公告'])[1].trim() })),
    notice: g('tpex_trading_warning_information').map(x => ({ Code: cc(x), TradingInfoForAttention: x.TradingInformation })),
    news: g('mopsfin_t187ap04_O').map(x => ({ ...x, 公司代號: cc(x) })),
  };
  for (const [k, v] of Object.entries(OTCA)) if (v.length) src(`櫃買中心 OpenAPI ${k}`);
  return OTCA;
}
const by = (arr, code, k = '公司代號') => (Array.isArray(arr) ? arr : []).filter(x => String(x[k] ?? x.Code).trim() === code);

// 產業熱度：今天各產業平均漲跌與成交金額（上市普通股）
const industryOf = Object.fromEntries((all.profile || []).map(x => [x['公司代號'], x['產業別']]));
const heat = {}; for (const x of all.day || []) { const ind = industryOf[x.Code]; const c = n(x.ClosingPrice), ch = n(x.Change); if (!ind || !c || ch == null) continue; (heat[ind] ||= { n: 0, pct: 0, val: 0, up: 0 }); const h = heat[ind]; h.n++; h.pct += ch / (c - ch) * 100; h.val += n(x.TradeValue) || 0; if (ch > 0) h.up++; }
const heatRank = Object.entries(heat).filter(([, h]) => h.n >= 3).map(([k, h]) => ({ k, pct: h.pct / h.n, val: h.val, upRatio: h.up / h.n })).sort((a, b) => b.pct - a.pct);
const IND_NAME = { '01': '水泥工業', '02': '食品工業', '03': '塑膠工業', '04': '紡織纖維', '05': '電機機械', '06': '電器電纜', '08': '玻璃陶瓷', '09': '造紙工業', '10': '鋼鐵工業', '11': '橡膠工業', '12': '汽車工業', '14': '建材營造', '15': '航運業', '16': '觀光餐旅', '17': '金融保險', '18': '貿易百貨', '20': '其他', '21': '化學工業', '22': '生技醫療', '23': '油電燃氣', '24': '半導體', '25': '電腦及週邊', '26': '光電業', '27': '通信網路', '28': '電子零組件', '29': '電子通路', '30': '資訊服務', '31': '其他電子', '35': '綠能環保', '36': '數位雲端', '37': '運動休閒', '38': '居家生活' };

// 大盤與國際
const tx = (all.fut || []).filter(x => x.Contract === 'TX'); const nearM = tx.map(x => x['ContractMonth(Week)']).filter(m => /^\d{6}$/.test(m)).sort()[0];
const txDay = tx.find(x => x['ContractMonth(Week)'] === nearM && x.TradingSession === '一般'), txNight = tx.find(x => x['ContractMonth(Week)'] === nearM && x.TradingSession === '盤後');
const fInst = (all.futInst || []).find(x => x.ContractCode === '臺股期貨' && /外資/.test(x.Item));
const pcr = (all.pcr || [])[0]; const fx = (all.fx || []).slice(-6);
if (txDay) src('期交所 OpenAPI 期貨每日行情（含夜盤 TradingSession＝盤後）'); if (fInst) src('期交所 OpenAPI 三大法人期貨未平倉'); if (pcr) src('期交所 OpenAPI 買賣權比 PutCallRatio'); if (fx.length) src('期交所 OpenAPI 每日外幣參考匯率');
if (Object.values(all.us).some(Boolean)) src('FRED（美國聖路易聯準銀行）S&P 500、那斯達克、道瓊收盤');
src('證交所 OpenAPI：公司基本資料、月營收、季報 EPS、營益分析、本益比、處置、注意、當沖標的、除權息預告、重大訊息、董監持股與質押、每日收盤');

// 加權指數日線（FMTQIK 每月一次），給相對強度、Beta、法人逆勢買超、CANSLIM 的 M 用
const TAIEX = (() => { const out = [];
  for (const m of monthsBack(8)) { const f = path.join(LVC, `taiex-${m}.json`); let j = null;
    const fresh = fs.existsSync(f) && (m !== monthsBack(1)[0] || Date.now() - fs.statSync(f).mtimeMs < 3600e3);
    if (fresh) { try { j = JSON.parse(fs.readFileSync(f, 'utf8')); } catch {} }
    if (!j) { j = json(`https://www.twse.com.tw/rwd/zh/afterTrading/FMTQIK?date=${m}&response=json`); if (j && j.stat === 'OK') fs.writeFileSync(f, JSON.stringify(j)); }
    for (const r of j?.data || []) { const [y, mm, dd] = r[0].split('/'); out.push({ d: `${+y + 1911}-${mm}-${dd}`, c: n(r[4]) }); } }
  if (out.length) src('證交所 FMTQIK 加權指數每日收盤'); return out; })();
for (const code of codes) {
  const { name, rows, ex: MKT } = rowsOf(code);
  const A = MKT === 'otc' ? { ...all, ...otcAll(), margin3: null, dt: null, exdiv: null, insiders: null } : all;
  const L = { code }; const out = []; const layers = [];
  const layer = (k, status, lines) => layers.push({ k, status, lines });
  if (!rows.length) { log(`${code} 抓不到日成交（證交所與櫃買中心都查不到，或暫時擋查詢）`); }
  const T = rows.length >= 30 ? tech(rows) : null;
  const P = by(A.profile, code)[0], R = by(A.rev, code)[0], E = by(A.eps, code)[0], M3 = by(A.margin3, code)[0], V = by(A.val, code, 'Code')[0];
  const F = { industry: P ? (IND_NAME[P['產業別']] || P['產業別']) : E?.['產業別'], capital: P ? n(P['實收資本額']) : null, eps: E ? n(E['基本每股盈餘(元)']) : null, epsQ: E ? `${E['年度']} 年第 ${E['季別']} 季累計` : null,
    gm: M3 ? n(M3['毛利率(%)(營業毛利)/(營業收入)']) : null, opMargin: M3 ? n(M3['營業利益率(%)(營業利益)/(營業收入)']) : E?.['營業收入'] ? r2(n(E['營業利益']) / n(E['營業收入']) * 100) : null, net: M3 ? n(M3['稅後純益率(%)(稅後純益)/(營業收入)']) : E?.['營業收入'] ? r2(n(E['稅後淨利']) / n(E['營業收入']) * 100) : null,
    nonOp: E ? n(E['營業外收入及支出']) : null, opInc: E ? n(E['營業利益']) : null,
    revYoY: R ? n(R['營業收入-去年同月增減(%)']) : null, revMoM: R ? n(R['營業收入-上月比較增減(%)']) : null, revCum: R ? n(R['累計營業收入-前期比較增減(%)']) : null, revYm: R ? R['資料年月'] : null, revNote: R?.['備註'],
    pe: V ? n(V.PEratio) : null, pb: V ? n(V.PBratio) : null, dy: V ? n(V.DividendYield) : null };
  const pun = by(A.punish, code, 'Code'), noti = by(A.notice, code, 'Code').filter(x => x.Code), dt = by(A.dt, code, 'Code')[0], ex = by(A.exdiv, code, 'Code'), news = by(A.news, code), ins = by(A.insiders, code);
  L.disposition = pun.length > 0;
  const C = T ? chips(code, rows.slice(-10).map(x => x.d), MKT) : null;
  const HD = holders(code);
  const K = T ? classify(T, F, L) : { tags: ['資料不足'], fit: [] };

  out.push(`# ${code} ${name}：全面檢查（${T ? T.date : TODAY}）`, '', '> 只描述資料與狀態，不是買賣建議，也不是目標價。每層寫「已查」或「查不到＋原因」。', '');
  out.push('## 股票類型判斷', '', `- 類型：${K.tags.join('、') || '一般'}`, `- 產業：${F.industry || '未查到'}`, '');
  out.push('## 指標適配表（這支股票哪些指標能用、哪些不能用）', '', '| 指標 | 適用 | 理由 |', '|---|---|---|', ...K.fit.map(x => `| ${x.k} | ${x.ok ? '✅ 適用' : '⚠️ 不適用或打折'} | ${x.why} |`), '');

  // 1 基本面
  layer('基本面', F.eps != null || F.revYoY != null ? '已查' : '查不到', [
    F.revYm ? `月營收 ${F.revYm.slice(0, 3)}/${F.revYm.slice(3)}：月增 ${sg(F.revMoM)}%、年增 ${sg(F.revYoY)}%、累計年增 ${sg(F.revCum)}%${F.revNote && F.revNote !== '-' ? `；公司說明：${F.revNote}` : ''}` : '月營收：查不到',
    F.eps != null ? `${F.epsQ} EPS ${f2(F.eps)} 元；營業利益 ${f1(F.opInc / 1e5)} 億、業外 ${f1(F.nonOp / 1e5)} 億${F.opInc != null && F.nonOp != null && F.opInc + F.nonOp ? `（業外占稅前約 ${f1(F.nonOp / (F.opInc + F.nonOp) * 100)}%）` : ''}` : 'EPS：查不到',
    F.gm != null ? `三率（累計）：毛利率 ${f2(F.gm)}%、營業利益率 ${f2(F.opMargin)}%、稅後純益率 ${f2(F.net)}%` : F.opMargin != null ? `營業利益率 ${f2(F.opMargin)}%、稅後純益率 ${f2(F.net)}%（累計，用綜合損益表自算；上櫃毛利率櫃買 OpenAPI 沒給 → 查不到）` : '三率：查不到',
    '三率三升、營收連月成長、合約負債、ROE：需要逐期歷史，證交所 OpenAPI 只給最新一期 → 查不到（要從觀測站逐期抓，待接）']);
  // 2 估值
  layer('估值', V ? '已查' : '查不到', [V ? `本益比 ${V.PEratio || '—'}、股價淨值比 ${V.PBratio || '—'}、殖利率 ${V.DividendYield || '—'}%（${rocD(V.Date)}）` : '查不到', '本益比／淨值比位階、河流圖：要每天存歷史才能排百分位 → 查不到（從今天開始存）']);
  // 3 技術面
  if (T) layer('技術面', '已查', [
    `收盤 ${T.close}；均線 5/10/20/60/120/240：${[5, 10, 20, 60, 120, 240].map(k => T.ma[k] ?? '—').join(' / ')}（${T.order}；${T.cross2060}）`,
    `乖離率 6/12/24 日：${[6, 12, 24].map(k => sg(T.bias[k]) + '%').join('、')}`,
    `KDJ：K ${f1(T.K)}、D ${f1(T.D)}、J ${f1(T.J)}；威廉 WR ${f1(T.wr)}（越低越接近 14 日高點）；CCI ${f1(T.cci)}`,
    `ROC12 ${sg(T.roc12)}%、MTM10 ${sg(T.mtm10)} 元、PSY12 ${f1(T.psy12)}；SAR ${f2(T.sar)}（${T.sarUp ? '點在價格下方，上升段' : '點在價格上方，下跌段'}）`,
    `ADX ${f1(T.adx)}（+DI ${f1(T.pdi)}／−DI ${f1(T.ndi)}）`,
    `一年（${T.span52} 個交易日、收盤）最高 ${T.hi52}、最低 ${T.lo52}；離 120 日前高 ${f1(T.nearHi120)}%${T.nearHi120 <= 3 ? '（3% 內，接近前高）' : ''}`,
    `量比：對 5 日均量 ${f2(T.vr5)} 倍、對 20 日均量 ${f2(T.vr20)} 倍`,
    `近 3 天 K 線訊號：${T.candles.join('、') || '無明顯型態'}（只描述形狀，要配合位置與量）`,
    '型態與各家法則：見下一層']);
  else layer('技術面', '查不到', ['日成交資料不足（上櫃股或證交所暫時擋查詢）']);
  // 3c 法則總庫（App 條件、均線、趨勢、突破、指標、量價、K 線、相對強度、風險公式、時間季節）
  const ctxR = (() => { if (!T) return null; const idx = Object.fromEntries(TAIEX.map(z => [z.d, z.c])); const pair = rows.filter(z => idx[z.d] != null).map(z => ({ d: z.d, s: z.c, m: idx[z.d] }));
    let rs = null, ret6 = null, mkt6 = null, beta = null, mktUp = null;
    // 加權指數某個月沒抓到（證交所擋或逾時）時，pair 會有洞，at(-121) 會跑到 6 個月以前 → RS／Beta 算錯卻不報錯（12/08 巡檢：2330 RS 50.5 vs 補齊後 54.0）。有洞就寧可查不到。
    const gap = pair.length > 120 && rows.filter(z => z.d >= pair.at(-121).d && z.d <= pair.at(-1).d).length !== 121;
    if (gap) log(`${code} 加權指數日線有缺月，相對強度／Beta 不算（避免算錯）`);
    if (pair.length > 120 && !gap) { const a = pair.at(-1), b = pair.at(-121); ret6 = (a.s / b.s - 1) * 100; mkt6 = (a.m / b.m - 1) * 100; rs = Math.max(0, Math.min(100, 50 + (ret6 - mkt6))); 
      const rr = pair.slice(-121).map((z, k, A) => k ? [Math.log(z.s / A[k - 1].s), Math.log(z.m / A[k - 1].m)] : null).filter(Boolean); const mx = rr.reduce((s2, r) => s2 + r[1], 0) / rr.length, my = rr.reduce((s2, r) => s2 + r[0], 0) / rr.length; beta = rr.reduce((s2, r) => s2 + (r[1] - mx) * (r[0] - my), 0) / rr.reduce((s2, r) => s2 + (r[1] - mx) ** 2, 0); }
    if (TAIEX.length > 60) { const tc = TAIEX.map(z => z.c); mktUp = tc.at(-1) > tc.slice(-60).reduce((a2, b2) => a2 + b2, 0) / 60; }
    return { atr: T.atr, candles: T.candles, rs, ret6, mkt6, beta, mktUp, capital: F.capital, epsYoY: null, instNet: null, idx }; })();
  if (ctxR && C) { ctxR.instNet = C.inst.reduce((a2, d) => a2 + d.all, 0); const tcs = TAIEX; ctxR.contra = C.inst.filter(d => { const k = tcs.findIndex(z => z.d === d.d); return k > 0 && tcs[k].c / tcs[k - 1].c - 1 < -0.005 && d.all > 0; }).map(d => `${d.d.slice(5)} 買 ${d.all.toLocaleString()} 張`); }
  const RB = ctxR ? analyzeRules(rows, ctxR) : null;
  if (RB) { const fams = [...new Set(RB.map(z => z.fam))]; const sigs = RB.filter(z => z.sig).map(z => z.sig);
    layer('法則總庫（指標、系統、理論）', '已查', [...fams.flatMap(f => [`**【${f}】**`, ...RB.filter(z => z.fam === f).map(z => `${z.k}：${z.v}`)]), `**【不自動判讀】**`, ...NOT_AUTO.map(([k, why]) => `${k}：${why}`), `今天成立的訊號（${sigs.length} 個）：${sigs.join('、') || '沒有'}`]); }
  else layer('法則總庫（指標、系統、理論）', '查不到', ['日成交資料不足']);
  // 3b 型態與法則理論訊號
  const PT = T ? analyzePatterns(rows, T.atr) : null;
  if (PT) layer('型態與法則理論', '已查', [...PT.done.map(d => `**${d.k}**：${d.v}`), ...PT.notAuto.map(d => `**${d.k}**：不自動判讀，${d.why}`), `今天成立的訊號：${PT.signals.length ? PT.signals.join('、') : '沒有'}（訊號只描述規則狀態；各訊號的歷史勝率要等回測）`]);
  else layer('型態與法則理論', '查不到', ['日成交資料不足']);
  // 4 籌碼
  if (C) layer('籌碼', '已查', [
    `外資 ${C.fStreak > 0 ? `連 ${C.fStreak} 日買超` : C.fStreak < 0 ? `連 ${-C.fStreak} 日賣超` : '最近一天沒動'}、投信 ${C.tStreak > 0 ? `連 ${C.tStreak} 日買超` : C.tStreak < 0 ? `連 ${-C.tStreak} 日賣超` : '最近一天沒動'}；最近一天：${C.sync}；近 3 天外資投信同一天一起買：${C.ftTogether3 ? '有' : '沒有'}`,
    `近 ${C.inst.length} 日合計（張）：外資 ${C.inst.reduce((s, d) => s + d.f, 0).toLocaleString()}、投信 ${C.inst.reduce((s, d) => s + d.t, 0).toLocaleString()}、自營 ${C.inst.reduce((s, d) => s + d.dl, 0).toLocaleString()}`,
    C.margin ? `融資餘額 ${C.margin.bal?.toLocaleString()} 張、融券 ${C.margin.short?.toLocaleString()} 張、券資比 ${f2(C.shortRatio)}%${C.margin.note ? `；註記「${C.margin.note}」` : ''}` : '融資券：查不到',
    HD ? `集保大戶（${HD.date}）：400 張以上 ${HD.big400}%、1000 張以上 ${HD.big1000}%、50 張以下散戶 ${HD.small50}%、股東 ${HD.holders?.toLocaleString()} 人${HD.prev ? `；400 張以上比上次 ${sg(HD.big400 - HD.prev.big400)} 個百分點` : '；上週資料還沒存，下週起才能比'}` : '集保大戶：查不到',
    `當沖：${MKT === 'otc' ? '上櫃當沖標的清單未接 → 查不到' : dt ? `可現股當沖${dt.Suspension ? `（${dt.Suspension}）` : ''}` : '不在現股當沖標的清單'}；當沖佔比、外資持股比、借券賣出餘額：證交所頁面擋自動查詢 → 查不到`,
    '主力分點、單一分點集中：證交所分點查詢有驗證碼，不能自動抓 → 查不到']);
  else layer('籌碼', '查不到', ['日期資料不足']);
  // 5 波段
  const lvFind = () => { try { const d = path.join(LVC, 'out'); const f = fs.readdirSync(d).find(x => x.startsWith(code + '-') && x.endsWith('.json')); return f ? JSON.parse(fs.readFileSync(path.join(d, f), 'utf8')) : null; } catch { return null; } };
  if (T && (!lvFind() || lvFind().date !== T.date)) { try { execFileSync('node', [path.join(ROOT, 'tools', 'finance', 'levels.mjs'), code], { stdio: ['ignore', 'ignore', 'inherit'], timeout: 600e3 }); } catch (e) { log(`${code} 關卡圖沒跑成：${e.message.split('\n')[0]}`); } }
  const lvj = (() => { try { const d = path.join(LVC, 'out'); const f = fs.readdirSync(d).find(x => x.startsWith(code + '-') && x.endsWith('.json')); return f ? JSON.parse(fs.readFileSync(path.join(d, f), 'utf8')) : null; } catch { return null; } })();
  layer('波段（關卡）', lvj ? '已查' : '查不到', lvj ? [`關卡圖 ${lvj.date}：` + Object.values(lvj.levels).map(l => `${l.key} ${l.txt}`).join('、'), '每種關卡的歷史回測勝率：回測進行中'] : ['先跑 node tools/finance/levels.mjs ' + code]);
  // 6 交易規則
  layer('交易規則', '已查', [
    pun.length ? `⚠️ 處置中：${pun.map(p => `${p.DispositionPeriod}（${p.DispositionMeasures}，${p.ReasonsOfDisposition}）`).join('；')}` : `處置股：不在${MKT === 'otc' ? '櫃買中心' : '證交所'}處置清單`,
    noti.length ? `⚠️ 注意股：${noti.map(x => x.TradingInfoForAttention).join('；')}` : '注意股：今天不在清單',
    T ? `流動性：近 20 日平均 ${Math.round(T.avgVol20).toLocaleString()} 張、約 ${f1(T.avgVal20 / 1e8)} 億元／天${T.avgVol20 < 500 ? '（偏低）' : ''}` : '流動性：查不到',
    T ? `ATR(14) ${f2(T.atr)} 元（每天平均波動約 ${f1(T.atr / T.close * 100)}%）；漲跌停 ±10%` : '',
    '成本：手續費 0.1425%×折扣、捨去到元、整股／零股最低手續費；證交稅 0.3%（ETF 0.1%、現股當沖 0.15%）']);
  // 7 制度與政策
  layer('制度與政策', POLICY.length ? '已查' : '查不到', POLICY.length ? POLICY.filter(p => !p.until || p.until >= TODAY).map(p => `${p.from} 起：${p.what}${p.verified ? '' : '（待核對）'}｜${p.src}`) : ['制度變動清單是空的']);
  // 8 事件
  const nextEx = ex.map(x => ({ d: rocD(x.Date), t: x.Exdividend, cash: x.CashDividend })).filter(x => x.d >= TODAY);
  layer('事件', '已查', [
    nextEx.length ? `除權息預告：${nextEx.map(x => `${x.d} 除${x.t}${x.cash ? `，現金 ${x.cash} 元` : ''}`).join('；')}` : '除權息：證交所預告表裡近期沒有',
    T && T.exInYear.length ? `過去一年除權息日：${T.exInYear.join('、')}（關卡圖已還原）` : '',
    news.length ? `今天重大訊息：${news.map(x => String(x['主旨 '] ?? x['主旨'] ?? '').trim()).join('；')}` : '今天重大訊息：沒有',
    '固定時程：月營收每月 10 日前；季報 Q1 5/15、Q2 8/14、Q3 11/14、年報隔年 3/31 前（法定期限，以主管機關公告為準）',
    '法說會、股東會日期：證交所 OpenAPI 沒有完整清單 → 由投研會議聽風使上觀測站查']);
  // 9 產業與族群
  const myInd = F.industry; const rank = heatRank.findIndex(h => h.k === P?.['產業別']);
  layer('產業與族群', rank >= 0 ? '已查' : '查不到', rank >= 0 ? [`${myInd}：今天產業平均漲跌 ${sg(heatRank[rank].pct)}%，在 ${heatRank.length} 個產業排第 ${rank + 1}；上漲家數比 ${f1(heatRank[rank].upRatio * 100)}%`, `今天最熱前 5 名：${heatRank.slice(0, 5).map(h => `${IND_NAME[h.k] || h.k} ${sg(h.pct)}%`).join('、')}`, '概念族群、輪動軌跡：要自建族群表 → 還沒做'] : ['今天全市場資料沒抓到']);
  // 10 大盤環境
  layer('大盤環境（期貨選擇權）', txDay ? '已查' : '查不到', [
    txDay ? `台指期近月 ${nearM}：日盤收 ${txDay.Last}（${txDay['%']}）、未平倉 ${Number(txDay.OpenInterest).toLocaleString()} 口` : '台指期：查不到',
    txNight ? `台指期夜盤：收 ${txNight.Last}（${txNight['%']}），比日盤收盤 ${sg(n(txNight.Last) - n(txDay?.Last))} 點` : '夜盤：查不到',
    fInst ? `外資台指期未平倉淨額 ${Number(fInst['OpenInterest(Net)'] ?? (n(fInst['OpenInterest(Long)']) - n(fInst['OpenInterest(Short)']))).toLocaleString()} 口（${fInst.Date}）` : '外資期貨未平倉：查不到',
    pcr ? `買賣權比 PCR（未平倉）${pcr['PutCallOIRatio%']}%、（成交量）${pcr['PutCallVolumeRatio%']}%（${pcr.Date}）` : 'PCR：查不到',
    '台指 VIX、大額交易人、履約價分布、Gamma：期交所有資料，還沒接']);
  // 11 總經與國際
  const usLine = Object.entries(all.us).map(([k, v]) => v && v.length >= 2 ? `${{ SP500: 'S&P 500', NASDAQCOM: '那斯達克', DJIA: '道瓊' }[k]} ${v.at(-1).v.toLocaleString()}（${v.at(-1).d}，${sg((v.at(-1).v / v.at(-2).v - 1) * 100)}%）` : null).filter(Boolean);
  const peers = PEERS[code];
  layer('總經、匯率與國際連動', usLine.length || fx.length ? '已查' : '查不到', [
    usLine.length ? `美股指數：${usLine.join('、')}` : '美股指數：查不到',
    fx.length ? `美元兌台幣：${fx.at(-1)['USD/NTD']}（${fx.at(-1).Date}），一週前 ${fx[0]['USD/NTD']}` : '匯率：查不到',
    peers ? `對應美股：${peers.us.join('、')}（${peers.why}）；報價在雲端被擋 → 由投研會議上網查` : '對應美股：還沒建這檔的對照（tools/finance/us-peers.json）',
    '費半、日經、韓股、景氣燈號、CPI、利率：雲端抓不到或還沒接 → 查不到']);
  // 12 消息與情緒
  layer('消息與情緒', news.length ? '已查' : '部分', ['官方公告：見「事件」', '媒體報導與市場傳聞：要上網 → 由投研會議聽風使整理，公告／報導／傳聞分開標']);
  // 13 公司治理
  const pledged = ins.filter(x => n(x['設質股數']) > 0);
  layer('公司治理', ins.length ? '已查' : '查不到', ins.length ? [`董監與大股東 ${ins.length} 人（${ins[0]['資料年月']}）；有設質的 ${pledged.length} 人${pledged.length ? `：${pledged.slice(0, 5).map(x => `${x['職稱']} ${x['設質股數佔持股比例']}`).join('、')}` : ''}`, '裁罰、董監改選、ESG 評等：還沒接'] : ['查不到']);
  // 14 風險與倉位
  const pos = POS[code];
  layer('風險與倉位', pos ? '已查' : '沒有部位', pos && T ? [`持有 ${pos.shares} 股、成本 ${pos.cost}，市值約 ${Math.round(T.close * pos.shares).toLocaleString()} 元、帳面 ${Math.round((T.close - pos.cost) * pos.shares).toLocaleString()} 元`, lvj?.levels?.stop ? `跌到最後防守 ${lvj.levels.stop.txt} 的帳面約 ${Math.round((lvj.levels.stop.lo - pos.cost) * pos.shares).toLocaleString()} 元` : '', '整體資金水位、每筆風險上限：studio.local.json 還沒填總資金 → 算不出占比'] : ['沒有登記部位（studio.local.json 的 positions）']);

  out.push(`## ${layers.length} 層檢查表`, '', '| # | 層面 | 狀態 |', '|---|---|---|', ...layers.map((l, k) => `| ${k + 1} | ${l.k} | ${l.status === '已查' ? '✅ 已查' : l.status === '部分' ? '🟡 部分' : '🔴 ' + l.status} |`), '');
  for (const l of layers) out.push(`## ${l.k}`, '', ...l.lines.filter(Boolean).map(s => `- ${s}`), '');
  out.push('## 資料來源', '', ...[...SRC].map(s => `- ${s}`), '', '> 技術研究，非投資建議。');
  const base = path.join(OUT, `${code}-${name}-全面檢查`);
  fs.writeFileSync(base + '.md', out.join('\n') + '\n');
  fs.writeFileSync(base + '.json', JSON.stringify({ code, name, date: T?.date, type: K, layers, patterns: PT, fundamentals: F, tech: T && { ...T, candles: T.candles }, chips: C, holders: HD }, null, 1));
  console.log(`${code} ${name} → ${base}.md`); console.log(`  類型：${K.tags.join('、')}`); for (const l of layers) console.log(`  [${l.status}] ${l.k}`);
}
