#!/usr/bin/env node
// 萬錨行・漂價廳（金融操盤研究室）資料腳本
// 抓證交所、櫃買中心的免費官方資料，整理成操盤室看板資料，並把當日數字自動歸檔到股市複盤。
// 只做研究整理與提醒：不下單、不給買賣建議（投信投顧法第 4 條）。
//
// 用法：
//   node tools/finance/trading-room.mjs              抓最近一個交易日
//   node tools/finance/trading-room.mjs --date 2026-11-03
//   node tools/finance/trading-room.mjs --days 20 --no-archive
//
// 產出：
//   dashboard/data/trading-room.js                  看板資料（file:// 也打得開）
//   memory/finance-office/操盤室/YYYY-MM/YYYY-MM-DD.json   當日快照（留底核對）
//   memory/finance-office/股市複盤/YYYY-MM/YYYY-MM-DD-台股復盤.md   若當天還沒有復盤，先建一份官方數字草稿
//   .cache/trading-room/                            逐日行情快取（不進 git）

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const DAYS = Number(opt('--days', 20));
const ARCHIVE = !args.includes('--no-archive');
const CACHE = path.join(ROOT, '.cache', 'trading-room');
fs.mkdirSync(CACHE, { recursive: true });

const sleep = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const log = (...a) => console.error('[操盤室]', ...a);
const SOURCES = [];
let lastTwse = 0;

// 用 curl 抓（雲端走 proxy、Windows 10 以上內建 curl.exe）；證交所會擋太密的請求，所以間隔 2.5 秒、失敗退避重試
function get(url, { twse = false, tries = 5 } = {}) {
  for (let i = 0; i < tries; i++) {
    if (twse) { const w = 2500 - (Date.now() - lastTwse); if (w > 0) sleep(w); lastTwse = Date.now(); }
    try {
      const out = execFileSync('curl', ['-sS', '--http1.1', '-m', '60', '-A', 'Mozilla/5.0 (ai-studio trading-room)', url], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });
      const t = out.trim();
      if (t.startsWith('{') || t.startsWith('[')) return JSON.parse(t);
      throw new Error('不是 JSON（可能被暫時阻擋）');
    } catch (e) {
      log(`重試 ${i + 1}/${tries}：${url.replace(/\?.*/, '')}（${String(e.message).split('\n')[0].slice(0, 80)}）`);
      sleep(3000 * (i + 1));
    }
  }
  return null;
}
const src = (name, url, note = '') => { if (!SOURCES.some(s => s.url === url)) SOURCES.push({ name, url: url.replace(/&?response=json/, ''), note }); };

const num = s => { if (s == null) return null; const t = String(s).replace(/<[^>]*>/g, '').replace(/,/g, '').trim(); if (t === '' || t === '--' || t === '---') return null; const n = Number(t); return Number.isFinite(n) ? n : null; };
const sign = s => /green|-/.test(String(s)) ? -1 : 1;
const ymd = d => d.toISOString().slice(0, 10).replace(/-/g, '');
const iso = s => `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;
const roc = s => { const [y, m, d] = s.split('/'); return `${Number(y) + 1911}-${m}-${d}`; };
const rocCompact = s => `${Number(s.slice(0, s.length - 4)) + 1911}-${s.slice(-4, -2)}-${s.slice(-2)}`;
const round = (n, d = 2) => n == null ? null : Math.round(n * 10 ** d) / 10 ** d;
const twNow = () => new Date(Date.now() + 8 * 3600e3);

/* ---------- 逐日全市場行情（MI_INDEX），有快取 ---------- */
function dayQuotes(date) {
  const f = path.join(CACHE, `mi-${date}.json`);
  if (fs.existsSync(f)) return JSON.parse(fs.readFileSync(f, 'utf8'));
  const url = `https://www.twse.com.tw/rwd/zh/afterTrading/MI_INDEX?date=${date}&type=ALLBUT0999&response=json`;
  const j = get(url, { twse: true });
  if (!j) return undefined;                     // 抓不到（網路）
  if (j.stat !== 'OK' || !j.tables) { const r = { date, closed: true }; if (date < ymd(twNow())) fs.writeFileSync(f, JSON.stringify(r)); return r; }
  const tb = t => j.tables.find(x => (x.fields || []).includes(t) || (x.title || '').includes(t));
  const q = tb('證券代號'), br = tb('漲跌證券數合計'), stat = tb('大盤統計資訊'), idx = j.tables[0];
  const stocks = {};
  for (const r of q.data) {
    const code = r[0].trim(); const close = num(r[8]); if (close == null) continue;
    const chg = num(r[10]) * sign(r[9]);
    stocks[code] = [r[1].trim(), close, round(chg), num(r[5]), num(r[6]), num(r[7]), num(r[4]), num(r[2]), num(r[15])];  // 名稱,收,漲跌,開,高,低,成交金額,成交股數,本益比
  }
  const pick = name => (br.data.find(x => x[0].startsWith(name)) || [])[2] || '';
  const pr = s => { const m = String(s).replace(/,/g, '').match(/(\d+)(?:\((\d+)\))?/); return m ? [Number(m[1]), Number(m[2] || 0)] : [null, null]; };
  const [up, limitUp] = pr(pick('上漲')), [down, limitDown] = pr(pick('下跌')), [flat] = pr(pick('持平'));
  const indices = {};
  for (const t of j.tables.slice(0, 3)) for (const r of t.data || []) indices[r[0]] = [num(r[1]), round(num(r[3]) * sign(r[2])), round(num(r[4]) * (num(r[4]) > 0 ? sign(r[2]) : 1))];
  const totalRow = stat && stat.data.find(x => x[0].startsWith('總計')), normalRow = stat && stat.data.find(x => x[0].startsWith('1.一般股票'));
  const r = { date, stocks, breadth: { up, down, flat, limitUp, limitDown }, indices, turnover: { total: num(totalRow?.[1]), stocks: num(normalRow?.[1]) } };
  fs.writeFileSync(f, JSON.stringify(r));
  return r;
}

/* ---------- 找交易日 ---------- */
let target = opt('--date') ? opt('--date').replace(/-/g, '') : null;
const days = [];
{
  const d = target ? new Date(`${iso(target)}T12:00:00Z`) : twNow();
  // 台灣時間 14:30 前，今天的收盤資料還沒出來
  if (!target && (d.getUTCHours() < 14 || (d.getUTCHours() === 14 && d.getUTCMinutes() < 30))) d.setUTCDate(d.getUTCDate() - 1);
  for (let k = 0; k < 60 && days.length < DAYS + 1; k++) {
    const s = ymd(d); d.setUTCDate(d.getUTCDate() - 1);
    const wd = new Date(`${iso(s)}T12:00:00Z`).getUTCDay(); if (wd === 0 || wd === 6) continue;
    const r = dayQuotes(s);
    if (r === undefined) { log(`${s} 抓不到，略過`); continue; }
    if (r.closed) continue;
    days.push(r); log(`${iso(s)} 行情 ${Object.keys(r.stocks).length} 檔`);
  }
}
if (!days.length) { log('一個交易日都抓不到，請稍後再試（證交所可能暫時阻擋）。'); process.exit(1); }
const D = days[0]; target = D.date;
src('證交所 每日收盤行情 MI_INDEX（個股、漲跌家數、各類指數）', `https://www.twse.com.tw/rwd/zh/afterTrading/MI_INDEX?date=${target}&type=ALLBUT0999`, `近 ${days.length} 個交易日`);

/* ---------- 加權指數歷史（開高低收、成交金額） ---------- */
const months = []; { const d = new Date(`${iso(target)}T12:00:00Z`); for (let i = 0; i < 4; i++) { months.push(ymd(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - i, 1, 12)))); } }
const ohlc = {}, turn = {};
for (const m of months.reverse()) {
  const cacheF = path.join(CACHE, `taiex-${m.slice(0, 6)}.json`), fresh = m.slice(0, 6) === target.slice(0, 6);
  let pack = !fresh && fs.existsSync(cacheF) ? JSON.parse(fs.readFileSync(cacheF, 'utf8')) : null;
  if (!pack) {
    const a = get(`https://www.twse.com.tw/rwd/zh/TAIEX/MI_5MINS_HIST?date=${m}&response=json`, { twse: true });
    const b = get(`https://www.twse.com.tw/rwd/zh/afterTrading/FMTQIK?date=${m}&response=json`, { twse: true });
    pack = { a: a?.data || [], b: b?.data || [] };
    if (!fresh && pack.a.length) fs.writeFileSync(cacheF, JSON.stringify(pack));
  }
  for (const r of pack.a) ohlc[roc(r[0])] = [num(r[1]), num(r[2]), num(r[3]), num(r[4])];
  for (const r of pack.b) turn[roc(r[0])] = { value: num(r[2]), close: num(r[4]), chg: num(r[5]) };
}
src('證交所 加權指數歷史 MI_5MINS_HIST（開高低收）', `https://www.twse.com.tw/rwd/zh/TAIEX/MI_5MINS_HIST?date=${target}`);
src('證交所 市場成交資訊 FMTQIK（成交金額、加權收盤）', `https://www.twse.com.tw/rwd/zh/afterTrading/FMTQIK?date=${target}`);
const taiexHist = Object.keys(ohlc).sort().filter(d => d <= iso(target)).map(d => ({ d, o: ohlc[d][0], h: ohlc[d][1], l: ohlc[d][2], c: ohlc[d][3], v: turn[d]?.value ?? null }));
const ma = (arr, n, i) => i + 1 < n ? null : round(arr.slice(i + 1 - n, i + 1).reduce((s, x) => s + x, 0) / n);
const closes = taiexHist.map(x => x.c);
taiexHist.forEach((x, i) => { x.ma5 = ma(closes, 5, i); x.ma20 = ma(closes, 20, i); x.ma60 = ma(closes, 60, i); });
const T0 = taiexHist.at(-1) || {}, T1 = taiexHist.at(-2) || {};
const taiexIdx = D.indices['發行量加權股價指數'] || [];
const taiex = { close: taiexIdx[0] ?? T0.c, change: taiexIdx[1] ?? round(T0.c - T1.c), pct: taiexIdx[2] ?? round((T0.c / T1.c - 1) * 100), open: T0.o, high: T0.h, low: T0.l, ma5: T0.ma5, ma20: T0.ma20, ma60: T0.ma60, value: turn[iso(target)]?.value ?? D.turnover.total, prevValue: T1.v };
const rets = closes.slice(-21).map((c, i, a) => i ? Math.log(c / a[i - 1]) : null).filter(x => x != null);
const vol20 = rets.length > 2 ? round(Math.sqrt(rets.reduce((s, x) => s + x * x, 0) / rets.length - (rets.reduce((s, x) => s + x, 0) / rets.length) ** 2) * 100, 2) : null;
const atrArr = taiexHist.slice(-15).map((x, i, a) => i ? Math.max(x.h - x.l, Math.abs(x.h - a[i - 1].c), Math.abs(x.l - a[i - 1].c)) : null).filter(x => x != null);
taiex.atr14 = atrArr.length ? round(atrArr.reduce((s, x) => s + x, 0) / atrArr.length) : null;
taiex.vol20 = vol20;

/* ---------- 櫃買 ---------- */
const tpexIdx = get('https://www.tpex.org.tw/openapi/v1/tpex_index');
src('櫃買中心 櫃買指數 tpex_index', 'https://www.tpex.org.tw/openapi/v1/tpex_index');
let otc = null;
if (Array.isArray(tpexIdx) && tpexIdx.length) {
  const rows = tpexIdx.filter(r => r.Date <= target).sort((a, b) => a.Date.localeCompare(b.Date)); const r = rows.at(-1);
  if (r) { const prev = num(r.Close) - num(r.Change); otc = { date: iso(r.Date), close: num(r.Close), change: num(r.Change), pct: round(num(r.Change) / prev * 100), open: num(r.Open), high: num(r.High), low: num(r.Low), stale: r.Date !== target }; }
}
const tpexQ = get('https://www.tpex.org.tw/openapi/v1/tpex_mainboard_daily_close_quotes');
src('櫃買中心 上櫃股票收盤行情 tpex_mainboard_daily_close_quotes', 'https://www.tpex.org.tw/openapi/v1/tpex_mainboard_daily_close_quotes');
let otcMovers = [];
if (Array.isArray(tpexQ)) {
  otcMovers = tpexQ.filter(r => /^\d{4}$/.test(r.SecuritiesCompanyCode) && rocCompact(r.Date) === iso(target)).map(r => { const c = num(r.Close), ch = num(r.Change); return { code: r.SecuritiesCompanyCode, name: r.CompanyName.trim(), close: c, chg: ch, pct: c != null && ch != null ? round(ch / (c - ch) * 100) : null, value: num(r.TransactionAmount) }; }).filter(x => x.close && x.pct != null);
}

/* ---------- 三大法人 ---------- */
const bfi = get(`https://www.twse.com.tw/rwd/zh/fund/BFI82U?type=day&dayDate=${target}&response=json`, { twse: true });
src('證交所 三大法人買賣金額 BFI82U', `https://www.twse.com.tw/rwd/zh/fund/BFI82U?type=day&dayDate=${target}`);
let inst = null;
if (bfi?.data) {
  const v = k => bfi.data.filter(r => r[0].startsWith(k)).reduce((s, r) => s + num(r[3]), 0) / 1e8;
  inst = { foreign: round(v('外資')), trust: round(v('投信')), dealer: round(v('自營商')), total: round(v('合計')) };
}
const t86 = get(`https://www.twse.com.tw/rwd/zh/fund/T86?date=${target}&selectType=ALLBUT0999&response=json`, { twse: true });
src('證交所 三大法人個股買賣超 T86', `https://www.twse.com.tw/rwd/zh/fund/T86?date=${target}&selectType=ALLBUT0999`);
const instBy = {};
for (const r of t86?.data || []) instBy[r[0].trim()] = { f: num(r[4]) + (num(r[7]) || 0), t: num(r[10]), d: num(r[11]), all: num(r[18]) };

/* ---------- 重大訊息（新聞看板的官方來源） ---------- */
const news = get('https://openapi.twse.com.tw/v1/opendata/t187ap04_L');
src('證交所 上市公司每日重大訊息 t187ap04_L', 'https://openapi.twse.com.tw/v1/opendata/t187ap04_L');

/* ---------- 計算：個股訊號 ---------- */
const S = D.stocks;
const isStock = c => /^[1-9]\d{3}$/.test(c);
const hist = code => days.map(d => d.stocks[code]).filter(Boolean).reverse(); // 舊→新
const rows = [];
for (const code of Object.keys(S)) {
  const [name, close, chg, open, high, low, value, shares, pe] = S[code];
  const prev = close - chg, pct = prev > 0 ? round(chg / prev * 100) : 0;
  const h = hist(code); const n = h.length;
  const avgValue = n > 1 ? h.slice(0, -1).reduce((s, x) => s + (x[6] || 0), 0) / (n - 1) : value;
  const cl = h.map(x => x[1]);
  const ma5 = n >= 5 ? round(cl.slice(-5).reduce((s, x) => s + x, 0) / 5) : null;
  const ma20 = n >= 20 ? round(cl.slice(-20).reduce((s, x) => s + x, 0) / 20) : null;
  const ma20prev = n >= 21 ? round(cl.slice(-21, -1).reduce((s, x) => s + x, 0) / 20) : null;
  const ma20ago = n >= 21 ? round(cl.slice(-21, -1).reduce((s, x) => s + x, 0) / 20) : null;
  const hi20 = n >= 10 ? Math.max(...h.slice(0, -1).map(x => x[4] ?? x[1])) : null;
  const lo20 = n >= 10 ? Math.min(...h.slice(0, -1).map(x => x[5] ?? x[1])) : null;
  const volx = avgValue > 0 ? round(value / avgValue, 1) : null;
  rows.push({ code, name, close, chg, pct, open, high, low, value, volx, ma5, ma20, ma20prev, ma20ago, hi20, lo20, pe, prevClose: cl.at(-2), inst: instBy[code] || null, etf: !isStock(code), avgValue });
}
const liquid = rows.filter(r => !r.etf && r.avgValue >= 2e8);
const tags = r => {
  const t = [];
  if (r.pct >= 9.5) t.push(['漲停', 'up']); if (r.pct <= -9.5) t.push(['跌停', 'down']);
  if (r.hi20 && r.close > r.hi20) t.push(['突破 20 日高', 'up']);
  if (r.lo20 && r.close < r.lo20) t.push(['跌破 20 日低', 'down']);
  if (r.volx >= 2) t.push([`量增 ${r.volx} 倍`, r.pct >= 0 ? 'up' : 'down']);
  if (r.ma20 && r.ma20prev && r.prevClose < r.ma20prev && r.close > r.ma20) t.push(['站回月線', 'up']);
  if (r.ma20 && r.ma20prev && r.prevClose > r.ma20prev && r.close < r.ma20) t.push(['跌破月線', 'down']);
  if (r.ma20 && r.ma20ago && r.ma20 > r.ma20ago && r.low <= r.ma20 * 1.01 && r.close >= r.ma20) t.push(['回測月線守住', 'up']);
  if (r.inst?.t > 0 && r.inst.t * r.close >= 5e7) t.push(['投信買超', 'up']);
  if (r.inst?.f > 0 && r.inst.f * r.close >= 3e8) t.push(['外資買超', 'up']);
  if (r.inst?.f < 0 && -r.inst.f * r.close >= 3e8) t.push(['外資賣超', 'down']);
  return t;
};
liquid.forEach(r => { r.tags = tags(r); r.score = r.tags.reduce((s, [, k]) => s + (k === 'up' ? 1 : -1), 0); });
const slim = r => ({ code: r.code, name: r.name, close: r.close, chg: r.chg, pct: r.pct, value: round(r.value / 1e8, 1), volx: r.volx, ma5: r.ma5, ma20: r.ma20, hi20: r.hi20, lo20: r.lo20, high: r.high, low: r.low, open: r.open, tags: (r.tags || tags(r)).map(x => x[0]), tagKinds: (r.tags || tags(r)).map(x => x[1]), instF: r.inst ? round(r.inst.f / 1000) : null, instT: r.inst ? round(r.inst.t / 1000) : null, pe: r.pe });
const by = (k, dir = -1) => (a, b) => dir * ((a[k] ?? -1e18) - (b[k] ?? -1e18));
const nonEtf = rows.filter(r => !r.etf);

const movers = {
  gainers: nonEtf.filter(r => r.value >= 5e7).sort(by('pct')).slice(0, 10).map(slim),
  losers: nonEtf.filter(r => r.value >= 5e7).sort(by('pct', 1)).slice(0, 10).map(slim),
  value: nonEtf.sort(by('value')).slice(0, 12).map(slim),
  volume: liquid.filter(r => r.volx >= 2).sort(by('volx')).slice(0, 10).map(slim),
  limitUp: nonEtf.filter(r => r.pct >= 9.5).sort(by('value')).slice(0, 12).map(slim),
  limitDown: nonEtf.filter(r => r.pct <= -9.5).sort(by('value')).slice(0, 12).map(slim),
  instBuy: nonEtf.filter(r => r.inst).sort((a, b) => b.inst.f * b.close - a.inst.f * a.close).slice(0, 8).map(slim),
  instSell: nonEtf.filter(r => r.inst).sort((a, b) => a.inst.f * a.close - b.inst.f * b.close).slice(0, 8).map(slim),
  trustBuy: nonEtf.filter(r => r.inst).sort((a, b) => b.inst.t * b.close - a.inst.t * a.close).slice(0, 8).map(slim),
};
const otcTop = { gainers: otcMovers.filter(r => r.value >= 3e7).sort(by('pct')).slice(0, 8), losers: otcMovers.filter(r => r.value >= 3e7).sort(by('pct', 1)).slice(0, 8), value: [...otcMovers].sort(by('value')).slice(0, 8) };
otcTop.value.forEach(r => r.value = round(r.value / 1e8, 1)); otcTop.gainers.forEach(r => r.value = round(r.value / 1e8, 1)); otcTop.losers.forEach(r => r.value = round(r.value / 1e8, 1));

// 機會掃描：多個偏多訊號同時成立的研究候選（不是買賣建議），以及風險名單
const cards = liquid.filter(r => r.score >= 2).sort((a, b) => b.score - a.score || b.value - a.value).slice(0, 9).map(r => ({ ...slim(r), score: r.score }));
const risks = liquid.filter(r => r.score <= -2).sort((a, b) => a.score - b.score || b.value - a.value).slice(0, 9).map(r => ({ ...slim(r), score: r.score }));
const scanCount = { breakout: liquid.filter(r => r.hi20 && r.close > r.hi20).length, breakdown: liquid.filter(r => r.lo20 && r.close < r.lo20).length, aboveMa20: liquid.filter(r => r.ma20 && r.close > r.ma20).length, withMa20: liquid.filter(r => r.ma20).length, volSpike: liquid.filter(r => r.volx >= 2).length, liquid: liquid.length };

/* ---------- 重大訊息分類 ---------- */
const watch = new Set([...movers.value, ...cards, ...risks, ...movers.limitUp, ...movers.limitDown].map(x => x.code));
const CATS = [['業績', /營收|財報|財務報告|自結|損益|盈餘|EPS/], ['股利', /股利|配息|除息|除權|配股/], ['法說會', /法說|說明會|業績發表/], ['資本動作', /取得|處分|轉投資|增資|減資|合併|收購|私募|公司債|可轉換|資金貸與|背書保證/], ['澄清', /澄清|媒體|報導/], ['庫藏股', /庫藏股|買回/], ['治理', /董事|股東會|經理人|獨立董事|會計師|稽核/]];
const newsList = (Array.isArray(news) ? news : []).map(x => {
  const title = String(x['主旨 '] ?? x['主旨'] ?? '').replace(/\s+/g, ' ').trim();
  const cat = (CATS.find(([, re]) => re.test(title)) || ['其他'])[0];
  const code = String(x['公司代號']).trim();
  const imp = watch.has(code) ? 3 : ['資本動作', '澄清', '庫藏股', '業績', '法說會'].includes(cat) ? 2 : 1;
  const t = String(x['發言時間']).padStart(6, '0');
  return { date: rocCompact(String(x['發言日期'])), time: `${t.slice(0, 2)}:${t.slice(2, 4)}`, code, name: String(x['公司名稱']).trim(), title: title.slice(0, 120), cat, imp, close: S[code]?.[1] ?? null, pct: rows.find(r => r.code === code)?.pct ?? null };
}).sort((a, b) => b.imp - a.imp || (b.date + b.time).localeCompare(a.date + a.time)).slice(0, 40);
const newsCats = {}; newsList.forEach(n => newsCats[n.cat] = (newsCats[n.cat] || 0) + 1);

/* ---------- 角色交流（由數字寫出，不是隨機台詞） ---------- */
const fmt = (n, d = 2) => n == null ? '—' : Number(n).toLocaleString('zh-TW', { minimumFractionDigits: d, maximumFractionDigits: d });
const sgn = (n, d = 2) => n == null ? '—' : (n > 0 ? '+' : '') + fmt(n, d);
const br = D.breadth;
const trendTxt = taiex.ma20 ? (taiex.close > taiex.ma20 ? `收在月線（${fmt(taiex.ma20)}）之上` : `收在月線（${fmt(taiex.ma20)}）之下 ${fmt((1 - taiex.close / taiex.ma20) * 100)}%`) : '均線資料不足';
const maOrder = taiex.ma5 && taiex.ma20 && taiex.ma60 ? (taiex.ma5 > taiex.ma20 && taiex.ma20 > taiex.ma60 ? '短中長均線多頭排列' : taiex.ma5 < taiex.ma20 && taiex.ma20 < taiex.ma60 ? '短中長均線空頭排列' : '均線糾結、方向未定') : '';
const mood = taiex.pct <= -2 ? '重挫' : taiex.pct <= -0.8 ? '偏弱' : taiex.pct < 0.8 ? '震盪' : taiex.pct < 2 ? '偏強' : '大漲';
const talk = [
  { who: 'fin-watch', text: `加權 ${sgn(taiex.change)} 點（${sgn(taiex.pct)}%），${mood}。上市漲 ${br.up}／跌 ${br.down}，漲停 ${br.limitUp}、跌停 ${br.limitDown}。量增兩倍以上的有 ${scanCount.volSpike} 檔。` },
  { who: 'fin-chart', text: `加權${trendTxt}${maOrder ? '，' + maOrder : ''}。20 日波動 ${fmt(vol20)}%、ATR ${fmt(taiex.atr14, 0)} 點。流動性足夠的 ${scanCount.liquid} 檔裡，站上月線 ${scanCount.aboveMa20}／${scanCount.withMa20}、突破 20 日高 ${scanCount.breakout}、跌破 20 日低 ${scanCount.breakdown}。` },
  { who: 'fin-news', text: `今天收到 ${newsList.length} 則重大訊息，${Object.entries(newsCats).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => `${k} ${v}`).join('、')}。和盤面熱門股有關的 ${newsList.filter(n => n.imp === 3).length} 則已標成重要。` },
  { who: 'fin-research', text: cards.length ? `掃出 ${cards.length} 檔「多個訊號同時成立」的研究候選，第一順位 ${cards[0].name}（${cards[0].code}）：${cards[0].tags.join('、')}。只是候選，要再看基本面才算數。` : '今天沒有同時符合兩個以上偏多訊號的標的，研究候選從缺，我先整理風險名單。' },
  { who: 'fin-model', text: inst ? `法人合計 ${sgn(inst.total)} 億（外資 ${sgn(inst.foreign)}、投信 ${sgn(inst.trust)}、自營 ${sgn(inst.dealer)}）。以大盤 ATR 換算，一天的正常擺幅約 ${fmt(taiex.atr14 / taiex.close * 100)}%，部位大小請先用風險計算機算過。` : '法人資料還沒出來，風險估算先用波動度。' },
];
const debate = [];
if (taiex.pct < -1 && cards.length) debate.push({ who: 'fin-chart', text: `大盤${mood}還有人突破，我會先看是不是只有一天的量。` }, { who: 'fin-research', text: `同意，候選先放觀察，等月營收與法說資料對過再說。` });
if (inst && inst.trust > 0 && inst.foreign < 0) debate.push({ who: 'fin-model', text: `外資賣、投信買，方向不一致，研究卷宗要把兩邊理由都寫。` });
if (br.limitDown >= 10) debate.push({ who: 'fin-watch', text: `跌停 ${br.limitDown} 家，明天開盤先看這些股票有沒有打開。` });
const summary = `${iso(target)} 加權收 ${fmt(taiex.close)}（${sgn(taiex.pct)}%），櫃買 ${otc ? fmt(otc.close) + '（' + sgn(otc.pct) + '%）' : '—'}，成交 ${fmt(taiex.value / 1e8, 0)} 億。${inst ? `外資 ${sgn(inst.foreign)} 億、投信 ${sgn(inst.trust)} 億。` : ''}${trendTxt}。研究候選 ${cards.length} 檔、風險名單 ${risks.length} 檔、重大訊息 ${newsList.length} 則。`;
talk.push({ who: 'fin-chief', text: `整理好了：${summary}以上只作研究與提醒，最後決定在 Quan 手上。` });

/* ---------- 輸出 ---------- */
const out = {
  version: 1, date: iso(target), generatedAt: new Date().toISOString(), tradingDays: days.length,
  disclaimer: '系統只作研究整理與提醒，不會自動下單，也不構成買賣建議（投信投顧法第 4 條）。',
  taiex, taiexHist: taiexHist.slice(-90), otc, breadth: br, turnover: D.turnover, inst,
  sectors: Object.entries(D.indices).filter(([k]) => /類指數$/.test(k) && !/報酬|兩倍|反向/.test(k)).map(([k, v]) => ({ name: k.replace(/類指數$/, ''), close: v[0], chg: v[1], pct: v[2] })).sort((a, b) => b.pct - a.pct),
  movers, otcTop, cards, risks, scanCount, news: newsList, newsCats, talk, debate, summary,
  sources: SOURCES.map(s => ({ ...s, checkedAt: new Date().toISOString() })),
};
const dataDir = path.join(ROOT, 'dashboard', 'data'); fs.mkdirSync(dataDir, { recursive: true });
fs.writeFileSync(path.join(dataDir, 'trading-room.js'), `// 由 tools/finance/trading-room.mjs 產生，請勿手改\nwindow.TRADING_ROOM = ${JSON.stringify(out)};\n`);
const snapDir = path.join(ROOT, 'memory', 'finance-office', '操盤室', iso(target).slice(0, 7)); fs.mkdirSync(snapDir, { recursive: true });
fs.writeFileSync(path.join(snapDir, `${iso(target)}.json`), JSON.stringify(out, null, 1));
log(`寫好 dashboard/data/trading-room.js 與 memory/finance-office/操盤室/${iso(target).slice(0, 7)}/${iso(target)}.json`);

/* ---------- 自動復盤：當天沒有復盤稿時，先建官方數字草稿並加進索引 ---------- */
if (ARCHIVE) {
  const dir = path.join(ROOT, 'memory', 'finance-office', '股市複盤', iso(target).slice(0, 7));
  const file = path.join(dir, `${iso(target)}-台股復盤.md`);
  if (fs.existsSync(file)) log(`復盤稿已存在，不覆蓋：${path.relative(ROOT, file)}`);
  else {
    fs.mkdirSync(dir, { recursive: true });
    const wd = '日一二三四五六'[new Date(`${iso(target)}T12:00:00Z`).getUTCDay()];
    const li = (a, f) => a.map(f).join('\n') || '（無）';
    const md = `# 台股復盤｜${iso(target)}（${wd}）

> 記錄：觀漂令（金融辦公室）　資料整理：操盤研究室自動歸檔　狀態：**草稿（官方數字已自動帶入，盤勢與筆記待補）**
>
> 本紀錄只做資料與研究整理，供工作室內部留存，**不是買賣建議，不對外發佈**（投信投顧法第 4 條）。

## 一、官方數字（自動帶入，出處見表）

| 項目 | 數字 | 出處 |
|---|---|---|
| 加權指數 開／高／低／收 | ${fmt(taiex.open)}／${fmt(taiex.high)}／${fmt(taiex.low)}／**${fmt(taiex.close)}** | 證交所 MI_5MINS_HIST |
| 漲跌 | **${sgn(taiex.change)} 點（${sgn(taiex.pct)}%）** | 證交所 MI_INDEX |
| 成交金額 | 一般股票 ${fmt(D.turnover.stocks / 1e8)} 億；含零股、盤後、鉅額合計 ${fmt(taiex.value / 1e8)} 億 | 證交所 MI_INDEX、FMTQIK |
| 上市股票漲跌家數 | 漲 ${br.up}（漲停 ${br.limitUp}）、跌 ${br.down}（跌停 ${br.limitDown}）、平 ${br.flat} | 證交所 MI_INDEX |
| 櫃買指數 | ${otc ? `開 ${fmt(otc.open)}、高 ${fmt(otc.high)}、低 ${fmt(otc.low)}、收 **${fmt(otc.close)}（${sgn(otc.change)}，${sgn(otc.pct)}%）**` : '待核對（櫃買資料未取得）'} | 櫃買中心 openapi tpex_index |
| 均線 | MA5 ${fmt(taiex.ma5)}／MA20 ${fmt(taiex.ma20)}／MA60 ${fmt(taiex.ma60)}；${trendTxt} | 由 MI_5MINS_HIST 收盤計算 |

**三大法人（證交所 BFI82U，單位億元）**

| 法人 | 買賣超 |
|---|---|
| 外資及陸資 | ${sgn(inst?.foreign)} |
| 投信 | ${sgn(inst?.trust)} |
| 自營商 | ${sgn(inst?.dealer)} |
| **合計** | **${sgn(inst?.total)}** |

**成交金額前五（證交所 MI_INDEX）**

${li(movers.value.slice(0, 5), r => `- ${r.name} ${r.code}：收 ${fmt(r.close)}（${sgn(r.pct)}%），成交 ${fmt(r.value, 1)} 億`)}

**類股漲跌（證交所 MI_INDEX 類指數）**：最強 ${out.sectors.slice(0, 3).map(s => `${s.name} ${sgn(s.pct)}%`).join('、')}；最弱 ${out.sectors.slice(-3).reverse().map(s => `${s.name} ${sgn(s.pct)}%`).join('、')}。

## 二、待核對
- （觀漂令補：口述或截圖裡、還沒對上官方資料的數字）

## 三、盤勢紀錄（操盤研究室各席位摘要）
${talk.map(t => `- ${t.text}`).join('\n')}

**研究候選（多個偏多訊號同時成立，非建議）**：${cards.length ? cards.map(c => `${c.name} ${c.code}（${c.tags.join('、')}）`).join('；') : '無'}

**風險名單（多個偏空訊號同時成立）**：${risks.length ? risks.map(c => `${c.name} ${c.code}（${c.tags.join('、')}）`).join('；') : '無'}

## 四、Quan 的筆記
- （待補，只當個人筆記）

## 五、市場動向
${li(newsList.filter(n => n.imp >= 2).slice(0, 8), n => `- ${n.name} ${n.code}［${n.cat}］${n.title}（重大訊息 ${n.date} ${n.time}）`)}

## 六、附件
- 操盤室當日快照：\`memory/finance-office/操盤室/${iso(target).slice(0, 7)}/${iso(target)}.json\`
`;
    fs.writeFileSync(file, md);
    const readme = path.join(ROOT, 'memory', 'finance-office', '股市複盤', 'README.md');
    if (fs.existsSync(readme)) {
      let r = fs.readFileSync(readme, 'utf8');
      const head = '|---|---|---|---|---|\n';
      const row = `| ${iso(target)} | ${fmt(taiex.close)} | ${sgn(taiex.change)}（${sgn(taiex.pct)}%） | 自動草稿：${mood}，法人 ${sgn(inst?.total)} 億 | [${iso(target)}-台股復盤.md](${iso(target).slice(0, 7)}/${iso(target)}-台股復盤.md) |\n`;
      if (r.includes(head) && !r.includes(`| ${iso(target)} |`)) { r = r.replace(head, head + row); fs.writeFileSync(readme, r); }
    }
    log(`已建復盤草稿：${path.relative(ROOT, file)}`);
  }
}
console.log(summary);
