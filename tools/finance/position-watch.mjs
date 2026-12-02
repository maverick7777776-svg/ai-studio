#!/usr/bin/env node
// 持倉盤中監看（漂價廳）：09:00–13:30 每 30 秒抓證交所即時報價（整股＋盤中零股），條件接近或達到就印出警示並結束，
// 讓呼叫的工作階段被喚醒去回報；回報完再重新啟動接著盯。
// 用法：node tools/finance/position-watch.mjs [--positions 檔案] [--until 13:31] [--interval 30] [--max-minutes 110] [--once] [--seed]
//   --once：只看一次（測試用）；--seed：這一輪只記下目前狀態、不報（重啟時避免重報已報過的條件）
// 持倉檔（不進 repo）預設 /mnt/project-files/ai-studio/finance/持倉/positions.json：
//   [{ "code": "1326", "ex": "tse|otc", "shares": 19, "cost": 75, "stop": 63.7, "defense": 65.7, "takeProfit": null }]
// 手續費設定（可選）同資料夾 fees.json：{ "discount": 0.28, "minFeeOdd": 1, "minFeeLot": 20 }；沒有就用牌價 0.1425%、零股最低 1 元、整股最低 20 元。
//
// Quan 2026-12-02 要求：
// 1. 延遲要算進去：報價延遲＋輪詢間隔、通知送達、他看到後下單、盤中零股每分鐘撮合一次。
//    → 價格「接近」條件就先預警：距離小於「這段延遲時間內的正常波動（ATR×√(分鐘/270)）」時先報，不是碰到才報。
// 2. 買多少賣多少要講清楚 → 每則警示附 1/3、1/2、全部的股數試算（用零股買賣價、含手續費與證交稅），由他決定。
// 3. 盤中要看量、加權指數、量價、外資投信自營商等大資金，特別注意假訊號，報出去的都要經過層層篩選
//    → intraday-filter.mjs 八道檢查（幅度、量能步調、內外盤、大單、五檔、大盤、昨天法人、時段）；
//      一般關卡碰到後要站穩 1 分鐘且篩選過才報，退回去的記成假突破（收盤報告列出）；停損、防守、跌停照樣立刻報並附篩選。
//      盤中法人買賣官方不公布 → 用大單與內外盤推估，並標明「推估」。
// 紅線：只報條件與試算，不是買賣建議，不下單。
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { buildSectors, rankSectors, sectorLine, leaders, sectorStage, sectorChips, rotationOk, topStocks, topLine } from './sector-rotation.mjs';
import { volPace, newFlow, updateFlow, flowStats, bookRatio, screen, screenText, judgePending } from './intraday-filter.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const argv = process.argv.slice(2); const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const POS = opt('--positions', '/mnt/project-files/ai-studio/finance/持倉/positions.json');
const UNTIL = opt('--until', '13:31'); const INTERVAL = Number(opt('--interval', 30)) * 1000; const MAXMIN = Number(opt('--max-minutes', 110));
const ONCE = argv.includes('--once'); let SEED = argv.includes('--seed');
const T0 = Date.now();
// --replay 檔案.jsonl：離線重播（每行 {"hm":"09:31:00","q":[整股 msgArray],"o":[零股 msgArray]}），測試篩選用，不連即時報價
const REPLAY = opt('--replay', null); const RP = REPLAY ? fs.readFileSync(REPLAY, 'utf8').trim().split('\n').map(l => JSON.parse(l)) : null; let VCLOCK = null;
const tw = () => VCLOCK ? new Date(`${new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10)}T${VCLOCK}Z`) : new Date(Date.now() + 8 * 3600e3); const hm = () => tw().toISOString().slice(11, 16); const hms = () => tw().toISOString().slice(11, 19); const today = () => tw().toISOString().slice(0, 10);
const sleep = ms => REPLAY ? null : Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const n = s => { if (s == null || s === '-' || s === '') return null; const v = Number(String(s).replace(/,/g, '')); return Number.isFinite(v) ? v : null; };
const curl = url => { try { return execFileSync('curl', ['-sS', '-m', '20', '-A', 'Mozilla/5.0', url], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 << 20 }); } catch { return null; } };
const json = url => { const t = curl(url); try { return t ? JSON.parse(t) : null; } catch { return null; } };
const f2 = v => v == null ? '—' : Number(v).toFixed(2);
const money = v => `${v < 0 ? '-' : ''}${Math.abs(Math.round(v)).toLocaleString()} 元`;
const first = s => n(String(s || '').split('_')[0]);

const positions = JSON.parse(fs.readFileSync(POS, 'utf8'));
// 雙帳戶條件單（雙帳戶選股那串維護，同資料夾 pending-orders.json）：盤中限價到價、收盤條件 13:20 預告＋收盤確認、到價提醒
const ORDERS_FILE = path.join(path.dirname(POS), 'pending-orders.json');
const ORDERS_DOC = (() => { try { return JSON.parse(fs.readFileSync(ORDERS_FILE, 'utf8')); } catch { return {}; } })();
const ORDERS = ORDERS_DOC.orders || [];
// 盤前摘要（morningUpdate）點名的備選族群，輪動檢查時一併報它們的狀態
const ALIAS = { '22': /生技|醫療/, '27': /電信|通信/, '17': /金融/, '24': /半導體/, '15': /航運/, '23': /油電|公用/, '38': /居家|民生/, '02': /食品/ };
const PREFER = Object.entries(ALIAS).filter(([, re]) => re.test(String(ORDERS_DOC.morningUpdate || '') + String(ORDERS_DOC.preferSectors || ''))).map(([k]) => k);
const DIR = path.dirname(POS);
const FEES = { discount: 1, minFeeOdd: 1, minFeeLot: 20, ...(fs.existsSync(path.join(DIR, 'fees.json')) ? JSON.parse(fs.readFileSync(path.join(DIR, 'fees.json'), 'utf8')) : {}) };
const STATE = path.join(DIR, `watch-state-v2-${today()}.json`);
const state = fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, 'utf8')) : {};
const save = () => fs.writeFileSync(STATE, JSON.stringify(state, null, 1));

// ---------- 準備：日線（上市 STOCK_DAY、上櫃 tradingStock）→ ATR(14)、20 日均量（張）；一天算一次 ----------
function daily(p) {
  const out = []; const d = tw();
  for (const back of [1, 0]) { const dt = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - back, 1)); const ym = dt.toISOString().slice(0, 7);
    const j = p.ex === 'otc' ? json(`https://www.tpex.org.tw/www/zh-tw/afterTrading/tradingStock?code=${p.code}&date=${ym.replace('-', '/')}/01&response=json`) : json(`https://www.twse.com.tw/rwd/zh/afterTrading/STOCK_DAY?date=${ym.replace('-', '')}01&stockNo=${p.code}&response=json`);
    const data = p.ex === 'otc' ? j?.tables?.[0]?.data : j?.data;
    for (const r of data || []) { const h = n(r[4]), l = n(r[5]), c = n(r[6]); if (c == null || h == null) continue; out.push({ h, l, c, v: p.ex === 'otc' ? n(r[1]) : n(r[1]) / 1000 }); }
    sleep(1500); }
  if (out.length < 15) return { note: '日線不足，ATR 與均量用預設' };
  const tr = out.map((x, k) => k ? Math.max(x.h - x.l, Math.abs(x.h - out[k - 1].c), Math.abs(x.l - out[k - 1].c)) : x.h - x.l);
  return { atr: tr.slice(-14).reduce((a, b) => a + b, 0) / 14, av: out.slice(-20).reduce((a, b) => a + b.v, 0) / Math.min(20, out.length) };
}
// 昨天（最近一個交易日）三大法人買賣超（張）：上市 T86、上櫃櫃買 insti/dailyTrade
function instPrev(p) {
  const d = tw(); for (let back = 1; back <= 6; back++) { const x = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - back)); if ([0, 6].includes(x.getUTCDay())) continue;
    const ymd = x.toISOString().slice(0, 10);
    const j = p.ex === 'otc' ? json(`https://www.tpex.org.tw/www/zh-tw/insti/dailyTrade?type=Daily&sect=EW&date=${ymd.replace(/-/g, '/')}&response=json`) : json(`https://www.twse.com.tw/rwd/zh/fund/T86?date=${ymd.replace(/-/g, '')}&selectType=ALLBUT0999&response=json`);
    const rows = p.ex === 'otc' ? j?.tables?.[0]?.data : j?.data; sleep(1500); if (!rows?.length) continue;
    const r = rows.find(z => String(z[0]).trim() === p.code); if (!r) return { date: ymd, net: 0 };
    const k = s => Math.round(n(s) / 1000);
    return p.ex === 'otc' ? { date: ymd, f: k(r[10]), t: k(r[13]), dl: k(r[22]), net: k(r[23]) } : { date: ymd, f: k(r[4]) + k(r[7]), t: k(r[10]), dl: k(r[11]), net: k(r[18]) }; }
  return null;
}
function levelsOf(code) { try { const d = path.join(ROOT, '.cache', 'levels', 'out'); const f = fs.readdirSync(d).find(x => x.startsWith(code + '-') && x.endsWith('.json')); return f ? JSON.parse(fs.readFileSync(path.join(d, f), 'utf8')).levels : {}; } catch { return {}; } }
const META = {};
for (const p of positions) { const k = 'meta:' + p.code; if (!state[k]?.atr) state[k] = daily(p); if (state[k] && !('inst' in state[k])) state[k].inst = instPrev(p); META[p.code] = { ...state[k], L: levelsOf(p.code) }; }
save();

// ---------- 延遲預算（分鐘） ----------
const LAG = { 報價與輪詢: INTERVAL / 60e3 + 0.1, 通知送達: 1.5, 你下單: 2, 零股撮合: 1 }; const LAG_MIN = Object.values(LAG).reduce((a, b) => a + b, 0);
const nearBand = (code, price) => { const atr = META[code]?.atr; return Math.max(atr ? atr * Math.sqrt(LAG_MIN / 270) : price * 0.01, price * 0.004); };

// ---------- 手續費、證交稅、股數試算 ----------
const fee = (price, qty) => Math.max(Math.floor(price * qty * 0.001425 * FEES.discount), qty % 1000 === 0 ? FEES.minFeeLot : FEES.minFeeOdd);
const tax = (code, price, qty) => Math.floor(price * qty * (/^00/.test(code) ? 0.001 : 0.003));
// 整張持股（1000 股以上）用整張報價、以「張」為單位四捨到整張；零股持股用盤中零股報價
function sizing(p, bid, ask, lotBid, lotAsk) {
  if (!p.shares) return ['股數還沒登記，算不出股數試算'];
  const lots = p.shares >= 1000; const unit = lots ? 1000 : 1;
  const qty = f => lots ? Math.max(1, Math.floor(p.shares / 1000 * f)) * 1000 : Math.floor(p.shares * f);
  const parts = [['1/3', qty(1 / 3)], ['1/2', qty(1 / 2)], ['全部', p.shares]].filter(([, q], i, a) => q > 0 && a.findIndex(x => x[1] === q) === i);
  const label = q => lots ? `${q / 1000} 張（${q.toLocaleString()} 股）` : `${q} 股`;
  if (lots) { bid = lotBid ?? bid; ask = lotAsk ?? ask; }
  const lines = []; const kind = lots ? '整股' : '零股';
  if (bid) lines.push(`賣出試算（${kind}買價 ${bid}${FEES.discount === 1 ? '，手續費用牌價，你的券商折扣還沒設定' : `，手續費 ${FEES.discount} 折`}）：` + parts.map(([k, q]) => { const net = bid * q - fee(bid, q) - tax(p.code, bid, q); const pl = p.cost ? net - (p.cost * q + fee(p.cost, q)) : null; return `${k}＝${label(q)}，實拿 ${money(net)}${pl != null ? `，這部分損益 ${money(pl)}` : ''}`; }).join('；'));
  if (ask) lines.push(`加買試算（${kind}賣價 ${ask}）：` + parts.map(([k, q]) => { const c = ask * q + fee(ask, q); const avg = p.cost ? (p.cost * p.shares + ask * q) / (p.shares + q) : null; return `加 ${label(q)}（持股的 ${k}），要 ${money(c)}${avg ? `，平均成本變 ${f2(avg)}` : ''}`; }).join('；'));
  return lines;
}

// ---------- 條件判斷：far → near（預警，報一次）→ hit（達到，報一次）；碰過後要離開兩倍預警距離才重置 ----------
function cond(key, dist, band, hitNow) {
  const was = state[key] || 'far'; let now = hitNow ? 'hit' : dist <= band ? 'near' : 'far';
  if (was === 'hit' && now !== 'hit' && Math.abs(dist) <= band * 2) now = 'hit';
  state[key] = now; return now !== was && now !== 'far' ? now : null;
}
const minOpen = () => { const [h, m] = hm().split(':').map(Number); return (h - 9) * 60 + m; };
function check(p, q, odd, MK) {
  const z = n(q.z) ?? n(odd?.z) ?? first(q.b); if (z == null) return null;
  const y = n(q.y), hi = n(q.h), lo = n(q.l), vol = n(q.v), up = n(q.u), dn = n(q.w), chg = y ? (z / y - 1) * 100 : null;
  const bid = first(odd?.b) ?? first(q.b), ask = first(odd?.a) ?? first(q.a);
  const band = nearBand(p.code, z); const lines = []; const K = s => `${p.code}:${s}`;
  // 層層篩選要用的盤中背景：量能步調、內外盤與大單（推估大資金）、五檔、大盤、昨天法人、時段
  const av = META[p.code]?.av, min = minOpen();
  const F = updateFlow(state['flow:' + p.code] ||= newFlow(), q, av, INTERVAL / 1000);
  const idx = MK[p.ex === 'otc' ? 'o00' : 't00'] || {};
  const ctx = { z, band, pace: volPace(vol, av, min), flow: flowStats(F), book: bookRatio(q), idxChg: idx.chg, idxMove5: idx.move5, stockChg: chg, instPrev: META[p.code]?.inst?.net ?? null, min };
  const scr = (dir, level) => screen(dir, { ...ctx, level });
  const near = (name, price, gap, dir) => { const s = scr(dir, price); return `⏳ 預警：離${name} ${price} 只剩 ${f2(Math.abs(gap))} 元（${f2(Math.abs(gap) / z * 100)}%），照近期波動，約 ${(p.shares >= 1000 ? LAG_MIN - LAG.零股撮合 : LAG_MIN).toFixed(0)} 分鐘內（你收到通知到${p.shares >= 1000 ? '整股' : '零股'}成交的時間）可能碰到｜動能檢查 ${Math.round((s.momentum ?? 0) * 100)}% 同向（${s.others.join('、') || '資料不足'}）`; };
  // risk＝你設的停損／防守：碰到立刻報（附篩選）；一般關卡：先放進待確認，站穩且篩選過才報
  const hitLine = (name, price, dir, risk) => {
    const key = K(name + '@' + price), s = scr(dir, price);
    if (risk) return lines.push(`🔔 達到：已${dir > 0 ? '漲到' : '跌到'}${name} ${price}（現價 ${z}）｜${s.confirmed ? '✅ 篩選多數同向' : '⚠️ 篩選多數不同向，可能是假跌破，但這是你設的風險價位所以照報'}｜${screenText(s)}`);
    state['pend:' + key] = { name, level: price, dir, held: 0, at: hms() };
  };
  const below = (name, price, risk = false) => { const r = cond(K(name + '@' + price), z - price, band, z <= price); if (r === 'near' && (risk || scr(-1, price).momentum >= 0.5)) lines.push(near(name, price, z - price, -1)); if (r === 'hit') hitLine(name, price, -1, risk); };
  const above = (name, price, risk = false) => { const r = cond(K(name + '@' + price), price - z, band, z >= price); if (r === 'near' && (risk || scr(1, price).momentum >= 0.5)) lines.push(near(name, price, price - z, 1)); if (r === 'hit') hitLine(name, price, 1, risk); };
  if (p.stop != null) below('你設的停損', p.stop, true);
  if (p.defense != null) below('你設的防守', p.defense, true);
  if (p.takeProfit != null) above('你設的停利', p.takeProfit);
  if (p.cost != null) above('你的成本價', p.cost);
  if (p.addOn != null) above('你設的加碼價', p.addOn);
  for (const lv of Object.values(META[p.code]?.L || {})) {
    if (!lv?.lo) continue; if (/防守|停損/.test(lv.key) && (p.defense != null || p.stop != null)) continue; // 已用你設的價位
    if (y != null && lv.lo > y) above(`關卡「${lv.key}」`, lv.lo); else below(`關卡「${lv.key}」`, lv.hi ?? lv.lo, /防守|停損/.test(lv.key));
  }
  // 待確認的關卡：站穩＋篩選過→報；退回→記成假訊號；站穩但篩選一直不過→報「條件不足」
  for (const k of Object.keys(state).filter(k => k.startsWith('pend:' + p.code + ':'))) {
    const pd = state[k], s = scr(pd.dir, pd.level), v = judgePending(pd, pd.dir, z, s).verdict;
    if (v === 'wait') continue; delete state[k];
    if (v === 'fake') { (state.fakes ||= []).push({ code: p.code, name: pd.name, level: pd.level, dir: pd.dir, at: pd.at, back: hms(), why: s.bad.join('、') }); state[k.slice(5)] = 'near'; continue; }
    lines.push(`${v === 'confirmed' ? '✅ 確認' : '⚠️ 站上但篩選不足（可能是假訊號）'}：${pd.dir > 0 ? '站上' : '跌破'}${pd.name} ${pd.level} 已 ${pd.held} 輪（${pd.at} 起，現價 ${z}）｜${screenText(s)}`);
  }
  if (chg != null) { const k = K('move' + (chg > 0 ? '+' : '-')); const lvl = Math.floor(Math.abs(chg) / 3) * 3; if (lvl >= 3 && (state[k] || 0) < lvl) { state[k] = lvl; const s = scr(Math.sign(chg), z); lines.push(`單日${chg > 0 ? '漲' : '跌'}幅超過 ${lvl}%（現在 ${f2(chg)}%，昨收 ${y}；同時間${p.ex === 'otc' ? '櫃買' : '加權'} ${idx.chg == null ? '—' : (idx.chg >= 0 ? '+' : '') + f2(idx.chg) + '%'}）｜動能檢查 ${Math.round((s.momentum ?? 0) * 100)}% 同向：${s.others.join('、')}`); } }
  if (up) { const r = cond(K('limitUp'), up - z, band, hi >= up); if (r) lines.push(r === 'hit' ? `🔔 觸及漲停 ${up}${z < up ? `（又打開，現價 ${z}）` : ''}` : `⏳ 接近漲停 ${up}`); }
  if (dn) { const r = cond(K('limitDn'), z - dn, band, lo <= dn); if (r) lines.push(r === 'hit' ? `🔔 觸及跌停 ${dn}（鎖跌停時賣單可能排不到）` : `⏳ 接近跌停 ${dn}（鎖跌停時賣單可能排不到）`); }
  // 量：用「這個時間點通常成交多少」比（開盤尾盤量本來就大），不是拿全天均量線性外推
  if (ctx.pace != null) { const lvl = ctx.pace >= 3 ? 3 : ctx.pace >= 2 ? 2 : 0; if (lvl && min >= 10 && (state[K('pace')] || 0) < lvl) { state[K('pace')] = lvl;
    const pv = chg > 0.5 ? '價漲量增' : chg < -0.5 ? '價跌量增' : '量增價平（換手或有人在出貨／吃貨，要看內外盤）'; const fs2 = ctx.flow;
    lines.push(`量能：到 ${hm()} 已成交 ${vol.toLocaleString()} 張，是平常這個時間的 ${f2(ctx.pace)} 倍（全天 20 日均量 ${Math.round(av).toLocaleString()} 張）；${pv}；今天外盤占 ${fs2.dayOuterShare == null ? '—' : Math.round(fs2.dayOuterShare * 100) + '%'}、大單淨${fs2.dayBigNet >= 0 ? '買' : '賣'} ${Math.abs(fs2.dayBigNet).toLocaleString()} 張（推估）`); } }
  if (!lines.length) return null;
  const I = META[p.code]?.inst; const fs3 = ctx.flow;
  lines.push(`背景：昨天（${I?.date || '—'}）三大法人 ${I ? `外資 ${I.f ?? '—'}、投信 ${I.t ?? '—'}、自營 ${I.dl ?? '—'}，合計 ${I.net} 張` : '查不到'}；盤中法人買賣官方 15:00 後才公布，今天大資金方向用推估：外盤 ${fs3.dayOuterShare == null ? '—' : Math.round(fs3.dayOuterShare * 100) + '%'}、大單淨${fs3.dayBigNet >= 0 ? '買' : '賣'} ${Math.abs(fs3.dayBigNet).toLocaleString()} 張；量能步調 ${ctx.pace == null ? '—' : f2(ctx.pace) + ' 倍'}`);
  return { p, name: q.n, z, chg, bid, ask, t: q.t || q['%'], lotBid: first(q.b), lotAsk: first(q.a), lines, sizing: sizing(p, bid, ask, first(q.b), first(q.a)) };
}

// ---------- 族群輪動（短期帳戶條件單用）----------
const SHORT = () => ORDERS.filter(o => /短期/.test(o.account));
function sectorsData() {
  if (state.sectors) return state.sectors;
  const b = buildSectors({ profileL: json('https://openapi.twse.com.tw/v1/opendata/t187ap03_L') || [], profileO: json('https://www.tpex.org.tw/openapi/v1/mopsfin_t187ap03_O') || [], dayL: json('https://openapi.twse.com.tw/v1/exchangeReport/STOCK_DAY_ALL') || [], dayO: json('https://www.tpex.org.tw/openapi/v1/tpex_mainboard_quotes') || [] });
  state.sectors = { sectors: b.sectors, ind: Object.fromEntries(ORDERS.map(o => [o.code, b.industryOf[o.code]])), mid: {}, chips: {} };
  // 短期條件單所屬族群：中期階段（代表股等權重對加權的 5／20 日相對強弱）＋昨天族群法人與融資
  const ks = [...new Set(SHORT().map(o => state.sectors.ind[o.code]).filter(Boolean))];
  if (ks.length && !RP) {
    const months = [2, 1, 0].map(b => { const d = tw(); return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - b, 1)).toISOString().slice(0, 7); });
    const taiex = months.flatMap(ym => { const j = json(`https://www.twse.com.tw/rwd/zh/afterTrading/FMTQIK?date=${ym.replace('-', '')}01&response=json`); sleep(3000); return (j?.data || []).map(r => { const [y, m, d] = r[0].split('/'); return { d: `${+y + 1911}-${m}-${d}`, c: n(r[4]) }; }); });
    const lastDay = taiex.at(-1)?.d?.replace(/-/g, '');
    const t86 = lastDay ? json(`https://www.twse.com.tw/rwd/zh/fund/T86?date=${lastDay}&selectType=ALLBUT0999&response=json`) : null; sleep(3000);
    const otcI = lastDay ? json(`https://www.tpex.org.tw/www/zh-tw/insti/dailyTrade?type=Daily&sect=EW&date=${lastDay.slice(0, 4)}/${lastDay.slice(4, 6)}/${lastDay.slice(6)}&response=json`) : null;
    const mm = lastDay ? json(`https://www.twse.com.tw/rwd/zh/marginTrading/MI_MARGN?date=${lastDay}&selectType=ALL&response=json`) : null; sleep(3000);
    const om = json('https://www.tpex.org.tw/openapi/v1/tpex_mainboard_margin_balance') || [];
    const inst = {}, margin = {};
    for (const r of t86?.data || []) inst[String(r[0]).trim()] = Math.round(n(r[18]) / 1000);
    for (const r of otcI?.tables?.[0]?.data || []) inst[String(r[0]).trim()] = Math.round(n(r[23]) / 1000);
    for (const r of (mm?.tables || []).flatMap(t => t.data || [])) { const c = String(r[0]).trim(); if (/^\d{4}$/.test(c) && n(r[6]) != null && n(r[5]) != null) margin[c] = n(r[6]) - n(r[5]); }
    for (const x of om) { const c = String(x.SecuritiesCompanyCode).trim(); if (n(x.MarginPurchaseBalance) != null) margin[c] = n(x.MarginPurchaseBalance) - n(x.MarginPurchaseBalancePreviousDay); }
    for (const k of ks) { const list = b.sectors[k] || []; const series = {};
      for (const m of list) { series[m.code] = months.flatMap(ym => { const j = m.ex === 'otc' ? json(`https://www.tpex.org.tw/www/zh-tw/afterTrading/tradingStock?code=${m.code}&date=${ym.replace('-', '/')}/01&response=json`) : json(`https://www.twse.com.tw/rwd/zh/afterTrading/STOCK_DAY?date=${ym.replace('-', '')}01&stockNo=${m.code}&response=json`); sleep(m.ex === 'otc' ? 800 : 3000);
        return ((m.ex === 'otc' ? j?.tables?.[0]?.data : j?.data) || []).map(r => { const [y, mo, d] = r[0].split('/'); return { d: `${+y + 1911}-${mo}-${d}`, c: n(r[6]) }; }).filter(x => x.c != null); }); }
      state.sectors.mid[k] = sectorStage(series, taiex.filter(x => x.c != null)); state.sectors.chips[k] = sectorChips(list, inst, margin); }
  }
  save(); return state.sectors;
}
const midOf = code => { const sd = sectorsData(); const k = sd.ind[code]; return [sd.mid?.[k] || null, sd.chips?.[k] || null]; };
let ROT = null; // { at, ranked }
function scanRotation(MK, force = false) {
  if (!force && ROT && Date.now() - ROT.at < 5 * 60e3) return ROT.ranked;
  const { sectors } = sectorsData(); const codes = Object.values(sectors).flat(); const quotes = {};
  for (let i = 0; i < codes.length; i += 50) {
    const chunk = codes.slice(i, i + 50); const ex = encodeURIComponent(chunk.map(c => `${c.ex}_${c.code}.tw`).join('|'));
    const j = RP ? null : json(`https://mis.twse.com.tw/stock/api/getStockInfo.jsp?ex_ch=${ex}&json=1&delay=0&_=${Date.now()}`);
    for (const q of j?.msgArray || []) quotes[q.c] = { z: n(q.z) ?? first(q.b), y: n(q.y), v: n(q.v), n: q.n };
    sleep(1500);
  }
  if (RP && state.rpRotation) Object.assign(quotes, state.rpRotation); // 重播測試用
  ROT = { at: Date.now(), ranked: rankSectors(sectors, quotes, MK.t00?.chg), quotes }; return ROT.ranked;
}
const ownSector = (code, ranked) => ranked.find(r => r.k === sectorsData().ind[code]) || null;
function rotationCheck(MK) {
  const cps = ['09:15', '10:30', '12:00']; const cp = cps.filter(c => hm() >= c).at(-1);
  if (!cp || !SHORT().length || state['rot:' + cp] || hm() > '13:25') return [];
  state['rot:' + cp] = 1; const ranked = scanRotation(MK, true); const out = [];
  for (const od of SHORT()) { if (/暫停/.test(od.status || '') && state[`ord:${od.code}:paused`] === undefined) state[`ord:${od.code}:paused`] = 1;
    const r = ownSector(od.code, ranked); const [mid, ch] = midOf(od.code); const ok = rotationOk(r, mid); const K = `ord:${od.code}:paused`; const lines = [`${cp} 族群輪動檢查｜${sectorLine(r, mid, ch)}`];
    if (r && !ok) { if (!state[K]) lines.push(`⏸ 暫停：${od.code} ${od.name} 的條件單先不掛／先刪（族群沒輪到）`); state[K] = 1; const ld = leaders(ranked); lines.push(ld.length ? `今天資金在：${ld.join('、')}，可依這些族群重篩短線標的` : '今天沒有明顯的強勢族群（相對大盤 +0.5% 且量比 ≥ 1），短線先觀望'); lines.push('單次不成立不代表整天，下一個檢查點會重算'); }
    else if (r && ok && state[K]) { state[K] = 0; lines.push(`▶ 恢復：${od.code} ${od.name} 的族群輪到了，條件單恢復有效`); }
    // 輪動成立的族群列最強前 3 檔（雙帳戶那串判斷短線標的：突破前日高或開盤區間上緣＋量比）
    for (const g of ranked.filter(x => x.ok).slice(0, 3)) { const t = topStocks(sectorsData().sectors[g.k] || [], ROT.quotes, MK.t00?.chg, minOpen()); if (t.length) lines.push(`${g.name} 最強：${t.map(topLine).join('；')}`); }
    const pref = PREFER.map(k => ranked.find(x => x.k === k)).filter(Boolean);
    if (pref.length) lines.push(`盤前點名的備選族群：${pref.map(x => `${x.name} ${x.rel >= 0 ? '+' : ''}${x.rel.toFixed(2)}%、量比 ${x.volRatio?.toFixed(2) ?? '—'}${x.ok ? '（成立）' : x.weak ? '（價漲量縮）' : ''}`).join('；')}`);
    out.push({ p: { code: od.code, name: od.name }, name: `${od.name}【${od.account}】`, z: null, lines, sizing: [] }); }
  return out;
}

// ---------- 條件單 ----------
const numsIn = t => (String(t).match(/\d+(?:\.\d+)?/g) || []).map(Number);
// 收盤條件文字 → 用現價（或收盤價）判斷是否成立；看不懂的回 null
function closeCond(text, z, lo, y, o) {
  const [a, b] = numsIn(text);
  if (/回測\s*\d/.test(text)) return lo >= a && lo <= (b ?? a) + 0.5 && z >= a && o != null && z > o; // 回測區間不破且收紅
  if (/回到\s*\d/.test(text)) return z >= a && z <= (b ?? a) && (!/不破\s*(\d+)/.test(text) || z >= numsIn(text.match(/不破\s*(\d+(?:\.\d+)?)/)[1])[0]);
  if (/守住/.test(text)) return z >= a;
  if (/站上/.test(text)) return z >= numsIn(text.match(/站上\s*(\d+(?:\.\d+)?)/)[1])[0];
  if (/跌破/.test(text)) return z < a;
  return null;
}
const lotTxt = sh => sh == null ? '張數到價後重算' : sh % 1000 === 0 ? `${sh / 1000} 張（${sh.toLocaleString()} 股）` : `${sh} 股`;
const riskLine = od => `風險：${od.stopClose != null ? `收盤跌破 ${od.stopClose} 停損` : '停損見持股設定'}${od.maxLoss ? `，最大虧損 ${od.maxLoss}` : ''}${od.timeStop ? `；${od.timeStop}` : ''}`;
const actTxt = (od, leg) => leg.action ? `${leg.action}` : /觀察/.test(od.account) ? '到價提醒（重算張數）' : '買進';
function checkOrder(od, q, MK) {
  const z = n(q.z) ?? first(q.b); if (z == null) return null;
  const y = n(q.y), lo = n(q.l), hi = n(q.h), o = n(q.o); const K = s => `ord:${od.code}:${s}`; const lines = [];
  const head = `【${od.account}】${od.code} ${od.name}`;
  if (/盤中限價/.test(od.type)) {
    if (state[K('void')]) return null;
    // 暫停中（例如族群輪動轉弱）：等 09:15／10:30／12:00 輪動檢查成立恢復後才報到價；暫停期間只在跌破失效價時報取消
    const paused = /暫停/.test(od.status || '') ? state[K('paused')] !== 0 : state[K('paused')] === 1;
    if (paused) { if (od.stopClose != null && lo != null && lo <= od.stopClose && !state[K('void')]) { state[K('void')] = 1; return { p: { code: od.code, name: od.name }, name: `${od.name}【${od.account}】`, z, chg: y ? (z / y - 1) * 100 : null, lines: [`❌ 暫停中的條件單已失效：先跌破 ${od.stopClose}，這筆取消`], sizing: [] }; } return null; }
    const filled = od.legs.some(l => state[K('leg' + l.price)] === 'hit');
    const cancelLo = od.stopClose, cancelHi = od.targets?.[0];
    if (!filled && cancelLo != null && lo != null && lo <= cancelLo) { state[K('void')] = 1; lines.push(`❌ 條件失效：限價還沒成交就先跌破 ${cancelLo}（${od.invalidIf}），這筆取消，不要再掛`); }
    else if (!filled && cancelHi != null && hi != null && hi >= cancelHi) { state[K('void')] = 1; lines.push(`❌ 條件失效：先突破 ${cancelHi}，不追，這筆取消（掛著的限價單記得刪）`); }
    else {
      if (od.warnAt != null && z <= od.warnAt && !state[K('warn')]) { state[K('warn')] = 1; if (/短期/.test(od.account)) lines.push(sectorLine(ownSector(od.code, scanRotation(MK)), ...midOf(od.code))); lines.push(`⏳ 預警：已回到 ${z}（預警價 ${od.warnAt}），接近限價區；要掛的單：${od.legs.map(l => `${l.price} 買 ${lotTxt(l.shares)}`).join('、')}`); }
      const band = nearBand(od.code, z);
      for (const l of od.legs) { const r = cond(K('leg' + l.price), z - l.price, band, (lo ?? z) <= l.price);
        if (r === 'near' && !state[K('warn')]) lines.push(`⏳ 預警：離限價 ${l.price} 只剩 ${f2(z - l.price)} 元，約 ${(LAG_MIN - LAG.零股撮合).toFixed(0)} 分鐘內可能到；買 ${lotTxt(l.shares)}`);
        if (r === 'hit' && /短期/.test(od.account)) { const rs = ownSector(od.code, scanRotation(MK)); const [mid, ch] = midOf(od.code); if (!rotationOk(rs, mid)) { state[K('paused')] = 1; lines.push(`⏸ 到價 ${l.price}（現價 ${z}）但族群沒輪到 → 先不買 ${lotTxt(l.shares)}（條件單暫停）`, sectorLine(rs, mid, ch)); const ld = leaders(scanRotation(MK)); if (ld.length) lines.push(`今天資金在：${ld.join('、')}`); continue; } lines.push(sectorLine(rs, mid, ch)); }
        if (r === 'hit') { const s = screen(-1, { z, level: l.price, band, pace: null, flow: flowStats(state['flow:' + od.code] ||= newFlow()), book: bookRatio(q), idxChg: MK[od.ex === 'otc' ? 'o00' : 't00']?.chg, idxMove5: MK[od.ex === 'otc' ? 'o00' : 't00']?.move5, stockChg: y ? (z / y - 1) * 100 : null, instPrev: null, min: minOpen() });
          lines.push(`🔔 到價：${l.price} 買 ${lotTxt(l.shares)}（現價 ${z}，今低 ${lo}）｜賣壓檢查：${s.confirmed ? '⚠️ 跌勢帶量、內盤多，接刀風險高，成交後盯緊停損' : '跌勢沒有帶量，屬一般回檔'}（${s.others.join('、')}）`); }
      }
    }
  } else {
    // 到價提醒（區間）：盤中碰到區間就先提醒一次
    for (const [i, l] of od.legs.entries()) {
      if (/回到\s*\d/.test(l.cond)) { const [a, b] = numsIn(l.cond); if (z >= a && z <= (b ?? a) && !state[K('touch' + i)]) { state[K('touch' + i)] = 1; lines.push(`🔔 到價：回到 ${a}–${b ?? a} 區間（現價 ${z}），條件是「${l.cond}」→ 這是收盤條件，現在先不動；13:15 預告、13:20 最終提醒才是${actTxt(od, l)}的時點`); } }
    }
    // 起始倉（Quan 12/03：長期不能只等拉回，要有起始倉）：starter＝{ maxPrice, floor, shares, times:['09:20','10:30'] }，盤中即時、每個時點報一次，買到一次後不再報
    if (od.starter && !state[K('starterDone')]) { const st0 = od.starter; const ct = String(st0.cond || '');
      const st = { ...st0, maxPrice: st0.maxPrice ?? (ct.match(/[≤<]=?\s*(\d+(?:\.\d+)?)/) ? +ct.match(/[≤<]=?\s*(\d+(?:\.\d+)?)/)[1] : null), floor: st0.floor ?? (ct.match(/跌?破\s*(\d+(?:\.\d+)?)/) ? +ct.match(/跌?破\s*(\d+(?:\.\d+)?)/)[1] : null) };
      const times = st.times || (String(st0.when || '').match(/\d{1,2}:\d{2}/g) || ['09:20', '10:30']).map(t => t.padStart(5, '0')); const t0 = times.filter(t => hm() >= t).at(-1);
      if (t0 && !state[K('starter' + t0)] && hm() < '13:15') { state[K('starter' + t0)] = 1;
        const okP = st.maxPrice == null || z <= st.maxPrice, okF = st.floor == null || (lo ?? z) > st.floor;
        if (okP && okF) { state[K('starterDone')] = 1; lines.push(`🟢 ${t0} 起始倉：買進 ${od.code} ${od.name} ${lotTxt(st.shares)}，現價 ${z}（條件：≤ ${st.maxPrice} 且沒破 ${st.floor}，成立）`); }
        else lines.push(`— ${t0} 起始倉不成立：${!okP ? `現價 ${z} 高於 ${st.maxPrice}` : `今天已跌破 ${st.floor}（今低 ${lo}）`} → 不動${t0 === times.at(-1) ? '，今天不再報' : `，${times[times.indexOf(t0) + 1]} 再看`}`); } }
    // 收盤條件（Quan 12/03：不能等 13:30，收盤前 5 分鐘就要明確提醒；13:25 後試撮不能撤單）
    // 13:15 預告（離條件多遠）；13:20 最終提醒（扣掉送達＋下單約 3.5 分鐘，13:25 前來得及掛）；13:31 收盤確認
    const t = hm(); const stage = t >= '13:20' && t < '13:31' ? 'final' : t >= '13:15' && t < '13:20' ? 'pre' : null;
    if (stage && !state[K(stage)]) { state[K(stage)] = 1; if (stage === 'final') state[K('pre')] = 1;
      for (const l of od.legs) { const ok = closeCond(l.cond, z, lo, y, o); if (ok == null) continue;
        const lv = numsIn(l.cond)[/站上/.test(l.cond) ? numsIn(l.cond.slice(0, l.cond.indexOf('站上'))).length : 0];
        const gap = lv != null ? `（離 ${lv} ${z >= lv ? '+' : ''}${f2(z - lv)} 元）` : '';
        const act = `${actTxt(od, l)} ${od.code} ${od.name} ${lotTxt(l.shares)}${l.batch ? `（第 ${l.batch} 批）` : ''}`;
        if (stage === 'pre') lines.push(`⏰ 13:15 預告：「${l.cond}」現價 ${z}${gap}，目前${ok ? '成立' : '未成立'}；13:20 給最終提醒`);
        else lines.push(ok ? `🔔 13:20 最終提醒：「${l.cond}」成立（現價 ${z}${gap}）→ ${act}，13:25 前掛單（收盤集合競價），或收盤後用盤後定價 14:00–14:30` : `— 13:20 最終提醒：「${l.cond}」未成立（現價 ${z}${gap}）→ 不動`); } }
  }
  if (!lines.length) return null;
  lines.push(riskLine(od));
  return { p: { code: od.code, name: od.name, ex: od.ex }, name: `${od.name} ${head.slice(0, head.indexOf('】') + 1)}`, z, chg: y ? (z / y - 1) * 100 : null, t: q.t, lines, sizing: [] };
}
function closeConfirm(arr) {
  const out = [];
  for (const od of ORDERS) { if (/盤中限價/.test(od.type)) continue; const q = arr.find(x => x.c === od.code); const z = n(q?.z); if (z == null) continue;
    const lines = od.legs.map(l => { const ok = closeCond(l.cond, z, n(q.l), n(q.y), n(q.o)); return ok == null ? null : `${ok ? '✅ 收盤成立' : '— 收盤未成立'}：「${l.cond}」（收 ${z}）${ok ? ` → ${actTxt(od, l)} ${lotTxt(l.shares)}${l.batch ? `（第 ${l.batch} 批）` : ''}，可用盤後定價（14:00–14:30，以收盤價成交）` : ''}`; }).filter(Boolean);
    if (lines.some(x => x.startsWith('✅'))) out.push({ p: { code: od.code, name: od.name }, name: `${od.name}【${od.account}】`, z, chg: null, lines: [...lines.filter(x => x.startsWith('✅')), riskLine(od)], sizing: [] }); }
  return out;
}

function newsAndFlags() {
  const out = []; const a = json('https://openapi.twse.com.tw/v1/opendata/t187ap04_L') || [], b = json('https://www.tpex.org.tw/openapi/v1/mopsfin_t187ap04_O') || [];
  const pun = [...(json('https://openapi.twse.com.tw/v1/announcement/punish') || []).map(x => x.Code), ...(json('https://www.tpex.org.tw/openapi/v1/tpex_disposal_information') || []).map(x => x.SecuritiesCompanyCode)];
  const noti = [...(json('https://openapi.twse.com.tw/v1/announcement/notice') || []).map(x => x.Code), ...(json('https://www.tpex.org.tw/openapi/v1/tpex_trading_warning_information') || []).map(x => x.SecuritiesCompanyCode)];
  for (const p of positions) {
    const news = [...a.filter(x => String(x['公司代號']).trim() === p.code).map(x => String(x['主旨 '] ?? x['主旨'] ?? '').trim()), ...b.filter(x => x.SecuritiesCompanyCode === p.code).map(x => String(x['主旨'] || '').trim())];
    const lines = [];
    for (const t of news) if (!state['news:' + t]) { state['news:' + t] = 1; lines.push(`📰 重大訊息：${t}`); }
    if (pun.includes(p.code) && !state['punish:' + p.code]) { state['punish:' + p.code] = 1; lines.push('⚠️ 被列為處置股（改分盤集合競價，掛單成交會變慢）'); }
    if (noti.includes(p.code) && !state['notice:' + p.code]) { state['notice:' + p.code] = 1; lines.push('⚠️ 被列為注意股'); }
    if (lines.length) out.push({ p, name: p.name, lines, sizing: [] });
  }
  return out;
}

function print(alerts) {
  console.log(`ALERT ${hms()}｜延遲預算約 ${LAG_MIN.toFixed(1)} 分鐘（${Object.entries(LAG).map(([k, v]) => `${k} ${v.toFixed(1)}`).join('、')}）`);
  const mk = (k, nm) => MKT[k] ? `${nm} ${MKT[k].z.toLocaleString()}（${MKT[k].chg >= 0 ? '+' : ''}${f2(MKT[k].chg)}%，近 5 分鐘${MKT[k].move5 > 0 ? '往上' : MKT[k].move5 < 0 ? '往下' : '持平'}）` : `${nm} —`;
  console.log(`大盤：${mk('t00', '加權')}、${mk('o00', '櫃買')}`);
  if (state.fakes?.length) console.log(`今天已濾掉的假突破／假跌破 ${state.fakes.length} 則（收盤報告列出）`);
  for (const a of alerts) {
    const pl = a.p.cost && a.z && a.p.shares ? `；帳面 ${money((a.z - a.p.cost) * a.p.shares)}（${f2((a.z / a.p.cost - 1) * 100)}%）` : '';
    console.log(`■ ${a.p.code} ${a.name || a.p.name || ''}${a.z ? ` 現價 ${a.z}${a.chg != null ? `（${a.chg >= 0 ? '+' : ''}${f2(a.chg)}%${a.t ? `，報價時間 ${a.t}` : ''}）` : ''}${(a.bid ?? a.lotBid) != null ? `；${a.p.shares >= 1000 ? '整股' : '零股'}買 ${a.p.shares >= 1000 ? (a.lotBid ?? '—') : (a.bid ?? '—')}／賣 ${a.p.shares >= 1000 ? (a.lotAsk ?? '—') : (a.ask ?? '—')}` : ''}` : ''}${pl}`);
    for (const l of a.lines) console.log('  - ' + l);
    for (const l of a.sizing) console.log('  · ' + l);
  }
}

let tick = 0, blockedSince = null, MKT = {};
while (!ONCE && !RP && hm() < '09:00') { if ((Date.now() - T0) / 60e3 > MAXMIN) { console.log(`CONTINUE ${hm()} 還沒開盤，重新啟動`); process.exit(0); } sleep(30e3); }
while (ONCE || RP || hm() <= UNTIL) {
  if (!ONCE && (Date.now() - T0) / 60e3 > MAXMIN) { console.log(`CONTINUE ${hm()} 已監看 ${MAXMIN} 分鐘，重新啟動接續`); process.exit(0); }
  const ex = encodeURIComponent([...new Set([...positions, ...ORDERS].map(p => `${p.ex || 'tse'}_${p.code}.tw`)), 'tse_t00.tw', 'otc_o00.tw'].join('|'));
  let j, o;
  if (RP) { const fr = RP[tick]; if (!fr) { console.log(`DONE 重播結束｜假突破／假跌破 ${state.fakes?.length || 0} 則：${(state.fakes || []).map(f => `${f.code} ${f.name} ${f.level}（${f.at}→${f.back} 退回）`).join('；')}`); process.exit(0); } VCLOCK = fr.hm; j = { msgArray: fr.q }; o = { msgArray: fr.o || [] }; }
  else { j = json(`https://mis.twse.com.tw/stock/api/getStockInfo.jsp?ex_ch=${ex}&json=1&delay=0&_=${Date.now()}`); o = json(`https://mis.twse.com.tw/stock/api/getOddInfo.jsp?ex_ch=${ex}&json=1&delay=0&_=${Date.now()}`); }
  const alerts = [];
  if (!j) { blockedSince ??= Date.now(); if (Date.now() - blockedSince > 5 * 60e3 && !state.blockedNote) { state.blockedNote = hm(); save(); console.log(`ALERT ${hms()}｜即時報價連續 5 分鐘抓不到（證交所擋查詢），監看暫時失明，會繼續重試`); process.exit(0); } }
  else { blockedSince = null; if (state.blockedNote) { state.blockedNote = null; alerts.push({ p: { code: '—' }, name: '監看', lines: ['即時報價恢復'], sizing: [] }); } }
  // 大盤：加權（t00）、櫃買（o00）今天漲跌與近 10 輪（約 5 分鐘）方向
  const MK = {}; for (const q of (j?.msgArray || []).filter(q => ['t00', 'o00'].includes(q.c))) { const z = n(q.z), y = n(q.y); if (z == null) continue; const h = (state['idx:' + q.c] ||= []); h.push(z); if (h.length > 11) h.shift(); MK[q.c] = { z, chg: y ? (z / y - 1) * 100 : null, move5: h.length > 1 ? z - h[0] : null }; }
  MKT = MK;
  for (const q of (j?.msgArray || []).filter(q => !['t00', 'o00'].includes(q.c))) { const p = positions.find(x => x.code === q.c); const odd = (o?.msgArray || []).find(x => x.c === q.c); if (p) { const a = check(p, q, odd, MK); if (a) alerts.push(a); } for (const od of ORDERS.filter(x => x.code === q.c)) { const a = checkOrder(od, q, MK); if (a) alerts.push(a); } }
  if (hm() >= '13:31' && !state.closeDone) { state.closeDone = 1; const c = closeConfirm(j?.msgArray || []); save(); print([...alerts, ...c]); console.log(`收盤確認完成｜已濾掉的假突破／假跌破 ${state.fakes?.length || 0} 則：${(state.fakes || []).map(f => `${f.code} ${f.name} ${f.level}（${f.at}→${f.back} 退回）`).join('；') || '無'}`); process.exit(0); }
  if (tick % 20 === 0 && !RP) alerts.push(...newsAndFlags());
  alerts.push(...rotationCheck(MK));
  save();
  if (SEED) { console.error(`[seed] ${hms()} 已記下目前狀態 ${alerts.length} 則不報`); SEED = false; tick++; sleep(INTERVAL); continue; }
  if (alerts.length) { print(alerts); if (!RP) process.exit(0); }
  if (ONCE && !j) { console.log(`BLOCKED ${hms()} 即時報價抓不到（證交所擋查詢），這次沒檢查價位條件`); process.exit(0); }
  if (ONCE) { console.log(`OK ${hms()} 沒有條件接近或達到`); for (const q of j?.msgArray || []) console.log(`  ${q.c} ${q.n} ${q.z}（昨收 ${q.y}）`); process.exit(0); }
  tick++; sleep(INTERVAL);
}
console.log(`DONE ${hm()} 收盤，今天沒有新的警示｜已濾掉的假突破／假跌破 ${state.fakes?.length || 0} 則：${(state.fakes || []).map(f => `${f.code} ${f.name} ${f.level}（${f.at}→${f.back} 退回；${f.why || '—'}）`).join('；') || '無'}`);
