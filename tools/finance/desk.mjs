#!/usr/bin/env node
// 漂價廳投研會議（觀漂令主持）：Quan 給一個代號，金融辦公室真的去查、各自寫報告、開會辯論，最後彙整成研究報告。
//
// 用法：node tools/finance/desk.mjs 6152 [1326 …] [--model opus] [--rounds 2] [--dry]
//   --dry   只抓資料包、不開角色工作階段（測資料用）
//   --no-quantdesk  不抓量序 QuantDesk 資料包（預設會抓；量序沒裝時自動略過）
//
// 流程（借鏡 TradingAgents／AlphaAgents／魔鬼代言人辯論的原理，用工作室自己的角色重組）：
//   0. 資料船：工具從證交所 OpenAPI 抓公開資料（基本資料、月營收、季報、本益比、三大法人、融資券、日成交），
//      並呼叫刻線師的關卡圖工具（tools/finance/levels.mjs，不另做一套）。每筆附出處網址與資料日期。
//   1. 各自研究（互相看不到）：點島客 基本面、聽風使 消息面、刻線師 技術面、守漂哨 籌碼面、秤島匠 估值。
//   2. 開會：觀漂令讀完五份報告，自己決定由誰立論（正方）、誰質疑（反方）與爭點。
//   3. 辯論：正反方輪流發言 N 輪，每輪都看得到對方上一輪。
//   4. 對跡師（驗圖檯，跨部門）當魔鬼代言人：挑出沒有出處、邏輯跳躍、互相矛盾的說法。
//   5. 秤契師（保守派）列風險與「什麼資料出現會推翻今天的看法」。
//   6. 觀漂令裁示並寫研究報告；7. 刻契人依投信投顧法審稿，不過就退回觀漂令改一次。
//
// 每一步都是新的 claude -p 程序＝該角色自己的獨立工作階段（自己的提示詞＋自己的記憶）。
// 紅線：只研究，不給買賣建議、目標價、進出場點；不自動下單；不讀、不寫任何人的持股成本。
import fs from 'node:fs';
import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const has = (k) => argv.includes(k);
const codes = argv.filter((a, i) => /^\d{4,6}[A-Z]?$/.test(a) && !String(argv[i - 1] || '').startsWith('--'));
const MODEL = opt('--model', 'opus');
const ROUNDS = Number(opt('--rounds', 2));
const DRY = has('--dry');
const TIMEOUT = Number(opt('--timeout', 1200)) * 1000;
const CACHE = path.join(ROOT, '.cache', 'desk');
const QD_OK = !has('--no-quantdesk');
let SESSION_ID = '';
fs.mkdirSync(CACHE, { recursive: true });

const log = (...a) => console.error('[投研會議]', ...a);
const sleep = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const tw = () => new Date(Date.now() + 8 * 3600e3);
const TODAY = tw().toISOString().slice(0, 10);
const NOW = () => tw().toISOString().slice(11, 16);
const num = (s) => { const t = String(s ?? '').replace(/,/g, '').trim(); const n = Number(t); return t && Number.isFinite(n) ? n : null; };
const roc = (s) => { s = String(s); return s.length === 7 ? `${Number(s.slice(0, 3)) + 1911}-${s.slice(3, 5)}-${s.slice(5)}` : s; };
const rocYm = (s) => `${Number(String(s).slice(0, 3)) + 1911}-${String(s).slice(3)}`;
const readJ = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; } };
const rolesById = Object.fromEntries(fs.readdirSync(path.join(ROOT, 'roles')).filter((f) => f.endsWith('.json'))
  .map((f) => readJ(path.join(ROOT, 'roles', f), null)).filter((r) => r?.id).map((r) => [r.id, r]));
const nameOf = (id) => rolesById[id]?.name || id;

// ---------- 0. 資料船 ----------
let last = 0;
function get(url, { tries = 5, gap = 3000 } = {}) {
  for (let i = 0; i < tries; i++) {
    const w = gap - (Date.now() - last); if (w > 0) sleep(w); last = Date.now();
    try {
      const t = execFileSync('curl', ['-sS', '--http1.1', '-m', '60', '-A', 'Mozilla/5.0 (ai-studio desk)', url], { encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'pipe'] }).trim();
      if (t.startsWith('{') || t.startsWith('[')) return JSON.parse(t);
      throw new Error('不是 JSON');
    } catch (e) { log(`重試 ${i + 1}/${tries} ${url.slice(0, 70)}（${String(e.message).split('\n')[0].slice(0, 50)}）`); sleep(4000 * (i + 1)); }
  }
  return null;
}
// 全市場清單一天只抓一次
function bulk(name, url) {
  const f = path.join(CACHE, `${name}-${TODAY}.json`);
  let j = readJ(f, null);
  if (!j) { j = get(url); if (j) fs.writeFileSync(f, JSON.stringify(j)); }
  return j || [];
}
const OA = 'https://openapi.twse.com.tw/v1';
const SRC = {
  profile: `${OA}/opendata/t187ap03_L`, revenue: `${OA}/opendata/t187ap05_L`, eps: `${OA}/opendata/t187ap14_L`,
  margin: `${OA}/opendata/t187ap17_L`, valuation: `${OA}/exchangeReport/BWIBBU_ALL`, news: `${OA}/opendata/t187ap04_L`,
};
function tradingDays(n) {   // 往回找 n 個有資料的交易日（用 T86 有沒有回 OK 判斷）
  const out = []; const d = tw();
  for (let k = 0; out.length < n && k < n * 2 + 10; k++) {
    const x = new Date(d.getTime() - k * 86400e3); const wd = x.getUTCDay(); if (wd === 0 || wd === 6) continue;
    out.push(x.toISOString().slice(0, 10).replace(/-/g, ''));
  }
  return out;
}
function daily(kind, ymd) {
  const f = path.join(CACHE, `${kind}-${ymd}.json`); let j = readJ(f, null);
  if (j) return j;
  const url = kind === 'T86' ? `https://www.twse.com.tw/rwd/zh/fund/T86?date=${ymd}&selectType=ALL&response=json`
    : `https://www.twse.com.tw/rwd/zh/marginTrading/MI_MARGN?date=${ymd}&selectType=ALL&response=json`;
  j = get(url, { tries: 3 });
  if (j && j.stat === 'OK' && ymd < TODAY.replace(/-/g, '')) fs.writeFileSync(f, JSON.stringify(j));   // 今天的可能還沒出齊，不快取
  return j;
}

function gatherData(code) {
  const pick = (list, key = '公司代號') => list.find((r) => String(r[key]).trim() === code);
  const profile = pick(bulk('profile', SRC.profile));
  const rev = pick(bulk('revenue', SRC.revenue));
  const eps = pick(bulk('eps', SRC.eps));
  const mg = pick(bulk('margin', SRC.margin));
  const val = pick(bulk('valuation', SRC.valuation), 'Code');
  const news = bulk('news', SRC.news).filter((r) => String(r['公司代號']).trim() === code);
  const name = profile?.['公司簡稱'] || rev?.['公司名稱'] || val?.Name || code;
  const listed = !!(profile || rev || val);
  const D = { code, name, listed, asOf: TODAY, sources: [] };
  const cite = (what, url, date) => D.sources.push({ what, url, date });
  // 量序 QuantDesk（核心軟體，tools/finance/quantdesk.mjs）：上市上櫃都抓得到；--no-quantdesk 可關掉
  if (!has('--no-quantdesk')) {
    try {
      const q = JSON.parse(execFileSync(process.execPath, [path.join(ROOT, 'tools', 'finance', 'quantdesk.mjs'), 'pack', code, '--json'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 600e3, maxBuffer: 32 << 20 }));
      q.daily.rows = q.daily.rows.slice(-20);
      D.quantdesk = q;
      cite(`量序 QuantDesk 資料包（${q.market}，資料到 ${q.dataThrough}）`, q.daily.source || 'https://github.com/maverick7777776-svg/quantdesk-private', q.dataThrough);
      D.rulebook = { 版本: 'v7.1（GPT 與 Quan 定稿 2026-12-03，量序 public/rules-v7.1.json）', 重點: ['3.3', '5.3'].flatMap((id) => JSON.parse(execFileSync(process.execPath, [path.join(ROOT, 'tools', 'finance', 'quantdesk.mjs'), 'rules', id, '--json'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }))).map((r) => `${r.id} ${r.text}`) };
    } catch (e) { log(`量序資料包失敗（不影響會議）：${String(e.message).split('\n')[0]}`); }
  }
  if (!listed) {
    D.note = D.quantdesk
      ? `證交所上市清單查不到這個代號；量序判定為${D.quantdesk.market}，基本資料、營收、財報、估值、法人、融資券與日 K 請看 quantdesk 欄位。`
      : '證交所上市清單查不到這個代號（可能是上櫃或興櫃），資料包只有空殼；請各角色自己上櫃買中心與公開資訊觀測站查。';
    if (D.quantdesk?.company?.[0]?.fields) D.name = String(D.quantdesk.company[0].fields.find((x) => x[0] === '公司名稱')?.[1] || D.name);
    return D;
  }
  if (profile) { D.profile = { 全名: profile['公司名稱'], 董事長: profile['董事長'], 總經理: profile['總經理'], 成立: profile['成立日期'], 上市: profile['上市日期'], 實收資本額: num(profile['實收資本額']) }; cite('公司基本資料', SRC.profile, roc(profile['出表日期'])); }
  if (rev) {
    D.monthlyRevenue = { 期別: rocYm(rev['資料年月']), 產業別: rev['產業別'], 當月營收千元: num(rev['營業收入-當月營收']), 上月營收千元: num(rev['營業收入-上月營收']), 去年同月千元: num(rev['營業收入-去年當月營收']),
      月增率: +num(rev['營業收入-上月比較增減(%)']).toFixed(2), 年增率: +num(rev['營業收入-去年同月增減(%)']).toFixed(2), 累計營收千元: num(rev['累計營業收入-當月累計營收']), 累計年增率: +num(rev['累計營業收入-前期比較增減(%)']).toFixed(2), 公司說明: rev['備註'] };
    cite(`月營收 ${D.monthlyRevenue.期別}`, SRC.revenue, roc(rev['出表日期']));
  }
  if (eps) {
    const opInc = num(eps['營業利益']), nonOp = num(eps['營業外收入及支出']);
    D.quarter = { 期別: `${Number(eps['年度']) + 1911} 年第 ${eps['季別']} 季（累計）`, 基本EPS: num(eps['基本每股盈餘(元)']), 營業收入千元: num(eps['營業收入']), 營業利益千元: opInc, 營業外收支千元: nonOp, 稅後淨利千元: num(eps['稅後淨利']),
      本業與業外: opInc != null && nonOp != null ? (opInc < 0 && nonOp > 0 ? '本業虧損、獲利來自業外' : Math.abs(nonOp) > Math.abs(opInc) ? '業外金額大於本業' : '以本業為主') : null };
    cite('季度綜合損益', SRC.eps, roc(eps['出表日期']));
  }
  if (mg) { D.margins = { 毛利率: num(mg['毛利率(%)(營業毛利)/(營業收入)']), 營業利益率: num(mg['營業利益率(%)(營業利益)/(營業收入)']), 稅後純益率: num(mg['稅後純益率(%)(稅後純益)/(營業收入)']) }; cite('營益分析', SRC.margin, roc(mg['出表日期'])); }
  if (val) { D.valuation = { 本益比: num(val.PEratio), 股價淨值比: num(val.PBratio), 殖利率: num(val.DividendYield), 日期: roc(val.Date) }; cite('本益比、殖利率、淨值比', SRC.valuation, roc(val.Date)); }
  D.todayNews = news.map((r) => ({ 日期: roc(r['發言日期'] || r['出表日期']), 主旨: r['主旨'] || r['主旨 '] }));
  cite('當日重大訊息', SRC.news, TODAY);

  // 三大法人與融資券：近 10 個交易日
  D.institutional = []; D.marginTrading = [];
  for (const ymd of tradingDays(12)) {
    if (D.institutional.length >= 10) break;
    const t = daily('T86', ymd);
    if (!t || t.stat !== 'OK') continue;
    const r = (t.data || []).find((x) => String(x[0]).trim() === code); if (!r) continue;
    const date = `${ymd.slice(0, 4)}-${ymd.slice(4, 6)}-${ymd.slice(6)}`;
    D.institutional.push({ 日期: date, 外資張: Math.round(num(r[4]) / 1000), 投信張: Math.round(num(r[10]) / 1000), 自營商張: Math.round(num(r[11]) / 1000), 合計張: Math.round(num(r[18]) / 1000) });
    const m = daily('MI_MARGN', ymd);
    const mt = m?.tables?.find((x) => /融資融券彙總/.test(x.title || ''));
    const mr = mt?.data?.find((x) => String(x[0]).trim() === code);
    if (mr) D.marginTrading.push({ 日期: date, 融資餘額張: num(mr[6]), 融資增減張: num(mr[6]) - num(mr[5]), 融券餘額張: num(mr[12]), 融券增減張: num(mr[12]) - num(mr[11]) });
  }
  if (D.institutional.length) cite(`三大法人買賣超（${D.institutional.at(-1).日期}～${D.institutional[0].日期}）`, 'https://www.twse.com.tw/rwd/zh/fund/T86', D.institutional[0].日期);
  if (D.marginTrading.length) cite('融資融券餘額', 'https://www.twse.com.tw/rwd/zh/marginTrading/MI_MARGN', D.marginTrading[0].日期);

  // 刻線師的關卡圖工具（不重做；不傳 --pos，不碰任何人的持股成本）
  const lvOut = path.join(CACHE, 'levels', TODAY);
  try {
    execFileSync('node', [path.join(ROOT, 'tools', 'finance', 'levels.mjs'), code, '--out', lvOut], { stdio: ['ignore', 'ignore', 'pipe'], timeout: 600e3 });
  } catch (e) { log(`關卡圖工具失敗：${String(e.message).split('\n')[0]}`); }
  const base = path.join(lvOut, `${code}-${name}-關卡`);
  const lvMd = [base + '.md', ...fs.existsSync(lvOut) ? fs.readdirSync(lvOut).filter((f) => f.startsWith(code) && f.endsWith('關卡.md')).map((f) => path.join(lvOut, f)) : []].find((f) => fs.existsSync(f));
  if (lvMd) {
    // 只留技術關卡，去掉任何持股段落
    // 關卡圖工具用的是操作名詞（停利、加碼、防守）；會議裡改成中性名稱，避免報告讀起來像進出場點（法遵退件主因）
    const NEUTRAL = [[/最後防守（停損）/g, '支撐 2'], [/防守（減碼）/g, '支撐 1'], [/二次加碼/g, '突破確認 2'], [/加碼/g, '突破確認 1'], [/二次停利/g, '壓力 3'], [/第一次停利（保盈利）/g, '壓力 2'], [/第一壓力/g, '壓力 1'], [/停利|停損|減碼|防守/g, '關卡']];
    D.levelsReport = NEUTRAL.reduce((t, [re, to]) => t.replace(re, to), fs.readFileSync(lvMd, 'utf8').split('\n').filter((l) => !/成本|持股|股數|損益|部位|不是叫你/.test(l)).join('\n')).slice(0, 8000);
    D.levelsNaming = '關卡名稱已改成中性（壓力 1–3、支撐 1–2、突破確認 1–2），價位與算法跟刻線師關卡圖工具完全相同，對照：壓力1＝第一壓力、壓力2＝第一次停利、壓力3＝二次停利、突破確認1＝加碼、突破確認2＝二次加碼、支撐1＝防守、支撐2＝最後防守。';
    D.levelsFile = path.relative(ROOT, lvMd);
    cite('刻線師關卡圖（日成交資料 STOCK_DAY）', 'https://www.twse.com.tw/rwd/zh/afterTrading/STOCK_DAY', TODAY);
  }
  // 近 20 個交易日 OHLCV（從關卡圖工具的快取讀）
  const lvCache = path.join(ROOT, '.cache', 'levels');
  const rows = [];
  if (fs.existsSync(lvCache)) for (const f of fs.readdirSync(lvCache).filter((f) => f.startsWith(code + '-') && f.endsWith('.json')).sort()) {
    for (const r of readJ(path.join(lvCache, f), {}).data || []) rows.push({ 日期: roc(String(r[0]).replace(/\//g, '').padStart(7, '0')), 張: Math.round(num(r[1]) / 1000), 開: num(r[3]), 高: num(r[4]), 低: num(r[5]), 收: num(r[6]) });
  }
  const clean = rows.filter((r) => r.收 != null);
  D.recentDaily = clean.slice(-20);
  if (clean.length >= 35) { D.indicators = indicators(clean); cite('技術指標（由日成交自行計算：均線、交叉、KD、RSI、MACD、量比）', 'https://www.twse.com.tw/rwd/zh/afterTrading/STOCK_DAY', clean.at(-1).日期); }
  return D;
}

// ---------- 技術指標（全部用公開公式從日成交算，算式寫在 method 裡，可重算）----------
function indicators(rows) {
  const C = rows.map((r) => r.收), H = rows.map((r) => r.高), L = rows.map((r) => r.低), V = rows.map((r) => r.張), n = C.length;
  const r2 = (x) => (x == null || !Number.isFinite(x) ? null : Math.round(x * 100) / 100);
  const sma = (a, k, i) => (i + 1 < k ? null : a.slice(i + 1 - k, i + 1).reduce((s, x) => s + x, 0) / k);
  const ema = (a, k) => { const out = []; const al = 2 / (k + 1); a.forEach((x, i) => out.push(i ? al * x + (1 - al) * out[i - 1] : x)); return out; };
  const ma = {}; for (const k of [5, 10, 20, 60]) ma[`MA${k}`] = r2(sma(C, k, n - 1));
  // 均線交叉（近 30 日內）：5 日穿 20 日
  const crosses = [];
  for (let i = Math.max(20, n - 30); i < n; i++) {
    const a0 = sma(C, 5, i - 1) - sma(C, 20, i - 1), a1 = sma(C, 5, i) - sma(C, 20, i);
    if (a0 <= 0 && a1 > 0) crosses.push({ 日期: rows[i].日期, 類型: '黃金交叉（MA5 上穿 MA20）' });
    if (a0 >= 0 && a1 < 0) crosses.push({ 日期: rows[i].日期, 類型: '死亡交叉（MA5 下穿 MA20）' });
  }
  // KD（9,3,3）
  let k = 50, d = 50; const kd = [];
  for (let i = 0; i < n; i++) { if (i >= 8) { const hh = Math.max(...H.slice(i - 8, i + 1)), ll = Math.min(...L.slice(i - 8, i + 1)); const rsv = hh === ll ? 50 : (C[i] - ll) / (hh - ll) * 100; k = k * 2 / 3 + rsv / 3; d = d * 2 / 3 + k / 3; } kd.push([k, d]); }
  const kdCross = []; for (let i = Math.max(9, n - 10); i < n; i++) { const [k0, d0] = kd[i - 1], [k1, d1] = kd[i]; if (k0 <= d0 && k1 > d1) kdCross.push(`${rows[i].日期} K 上穿 D`); if (k0 >= d0 && k1 < d1) kdCross.push(`${rows[i].日期} K 下穿 D`); }
  // RSI(14)，Wilder 平滑
  let g = 0, l = 0; for (let i = 1; i <= 14; i++) { const ch = C[i] - C[i - 1]; g += Math.max(ch, 0); l += Math.max(-ch, 0); } g /= 14; l /= 14;
  for (let i = 15; i < n; i++) { const ch = C[i] - C[i - 1]; g = (g * 13 + Math.max(ch, 0)) / 14; l = (l * 13 + Math.max(-ch, 0)) / 14; }
  const rsi = l === 0 ? 100 : 100 - 100 / (1 + g / l);
  // MACD(12,26,9)
  const e12 = ema(C, 12), e26 = ema(C, 26), dif = C.map((_, i) => e12[i] - e26[i]), sig = ema(dif, 9);
  const macdCross = []; for (let i = Math.max(27, n - 10); i < n; i++) { const a0 = dif[i - 1] - sig[i - 1], a1 = dif[i] - sig[i]; if (a0 <= 0 && a1 > 0) macdCross.push(`${rows[i].日期} DIF 上穿訊號線`); if (a0 >= 0 && a1 < 0) macdCross.push(`${rows[i].日期} DIF 下穿訊號線`); }
  const v20 = sma(V, 20, n - 2);
  return {
    資料日: rows[n - 1].日期, 收盤: C[n - 1], 均線: ma,
    收盤相對均線: Object.fromEntries(Object.entries(ma).filter(([, v]) => v).map(([kk, v]) => [kk, C[n - 1] >= v ? '在上' : '在下'])),
    近30日均線交叉: crosses, KD: { K: r2(kd[n - 1][0]), D: r2(kd[n - 1][1]), 近10日交叉: kdCross }, RSI14: r2(rsi),
    MACD: { DIF: r2(dif[n - 1]), 訊號線: r2(sig[n - 1]), 柱: r2(dif[n - 1] - sig[n - 1]), 近10日交叉: macdCross },
    量比: v20 ? r2(V[n - 1] / v20) : null,
    method: '收盤價未還原權息；MA 為簡單平均；KD 為 9 日 RSV、1/3 平滑；RSI 為 14 日 Wilder 平滑；MACD 為 EMA12−EMA26、訊號線 EMA9；量比＝當日張數÷前 20 日均量',
  };
}

// ---------- 角色工作階段 ----------
const RED = [
  '只做研究，**不給買賣建議、目標價、進出場點**；不可以寫「建議買進／賣出／加碼／減碼／停損／停利／進場／出場」這類叫人行動的話。',
  '每個數字附出處與日期；查不到就寫「未查到」，不得用記憶或想像補。新聞只能寫「報導指出」並附來源。',
  '不得提到、推測或要求任何人的持股成本與部位。',
  '用繁體中文、新臺幣、臺灣時間。',
];
function rolePrompt(id) {
  const r = rolesById[id];
  const f = path.join(ROOT, r?.mind?.prompt || `roles/prompts/${id}.md`);
  const mem = path.join(ROOT, r?.mind?.memory || `memory/roles/${id}.md`);
  const memory = fs.existsSync(mem) ? fs.readFileSync(mem, 'utf8').trim().split('\n').slice(-25).join('\n') : '（空）';
  return [fs.existsSync(f) ? fs.readFileSync(f, 'utf8').trim() : `你是${nameOf(id)}。`, '', '## 你的記憶（只有你看得到）', memory].join('\n');
}
// 取最後一個帶 say 欄位的 JSON（正文裡可能夾著別的 JSON 範例）；中文引號混進字串時試著修一次
function parseJSON(text) {
  const blocks = [...String(text).matchAll(/```json\s*([\s\S]*?)```/g)].map((m) => m[1]).reverse();
  const tryParse = (c) => { try { return JSON.parse(c); } catch { try { return JSON.parse(c.replace(/,\s*([}\]])/g, '$1')); } catch { return null; } } };
  const parsed = blocks.map(tryParse).filter(Boolean);
  return parsed.find((j) => j && typeof j === 'object' && 'say' in j) || null;
}
const stripJSON = (t) => String(t).replace(/```json[\s\S]*?```\s*$/m, '').trim();

/** 開一個新的 claude -p 程序（＝這個角色自己的工作階段）。web=true 時可以上網查。 */
function ask(id, task, context, { web = false, format } = {}) {
  const brief = [
    rolePrompt(id), '',
    '## 這次的工作：漂價廳投研會議', `今天是 ${TODAY}（臺灣時間）。`,
    ...RED.map((r) => `- 紅線：${r}`), '',
    `## 你的任務\n${task}`, '',
    context ? `## 你拿到的資料\n${context}` : '', '',
    QD_OK && rolesById[id]?.quantdesk ? `## 量序（核心軟體）你自己開\n資料包裡的 quantdesk 欄位只是預先抓的摘要。要查什麼、用量序哪個功能，由你依自己的專長決定，用這個指令（會自動核對量序最新版並記錄你的呼叫）：\n\`node tools/finance/qd-role.mjs --role ${id} <功能> [代號]\`（先跑 menu 看功能清單）。至少真的開一次，引用時寫功能名、資料日期、量序版本。` : '',
    web ? '你可以用 WebSearch／WebFetch 上網查（優先：公開資訊觀測站、證交所、櫃買中心、公司官網與法說簡報；新聞次之）。查過的網址寫進出處。' : '這一步不用上網，只根據你拿到的資料發言。',
    '', '## 回覆格式', '先寫正文（Markdown），最後一段一定要輸出一個 ```json 區塊：', '```json', JSON.stringify(format, null, 1), '```',
    '`say` 是你在 3D 會議室裡實際講出口的一句話（40 字內，用你自己的口吻，不能是買賣建議）。',
  ].join('\n');
  const args = ['-p', '--model', MODEL, '--output-format', 'text'];
  // 2026-12-08：角色自己開量序（量序作業台 qd-role.mjs），每次呼叫記進量序作業紀錄（session＝這場會議）
  const tools = [...(QD_OK && rolesById[id]?.quantdesk ? ['Bash(node tools/finance/qd-role.mjs:*)'] : []), ...(web ? ['WebSearch', 'WebFetch'] : [])];
  if (tools.length) args.push('--allowedTools', tools.join(','));
  return new Promise((resolve, reject) => {
    const t0 = Date.now();
    log(`${nameOf(id)} 開工${web ? '（上網查）' : ''}`);
    const ch = spawn('claude', args, { cwd: ROOT, env: { ...process.env, QD_ROLE: id, QD_SESSION: SESSION_ID }, stdio: ['pipe', 'pipe', 'pipe'] });
    let out = '', err = '';
    ch.stdout.on('data', (d) => { out += d; }); ch.stderr.on('data', (d) => { err += d; });
    const kill = setTimeout(() => ch.kill('SIGTERM'), TIMEOUT);
    ch.on('close', (code) => {
      clearTimeout(kill);
      if (/hit your .*limit|usage limit|rate limit/i.test(out.slice(0, 300)) || (!out.trim() && code !== 0)) {
        // 額度用完或程序沒回應：整場停下，不把空白報告存成作品
        log(`${nameOf(id)} 的工作階段沒開成：${(out || err).trim().split('\n')[0].slice(0, 120)}`);
        return reject(new Error(`額度或連線問題，會議中止（${nameOf(id)}）：${(out || err).trim().split('\n')[0].slice(0, 120)}`));
      }
      const json = parseJSON(out);
      const sec = Math.round((Date.now() - t0) / 1000);
      log(`${nameOf(id)} 交件（${sec} 秒${json ? '' : '，JSON 解析失敗'}）`);
      resolve({ id, name: nameOf(id), ok: code === 0 && !!json, body: stripJSON(out) || err.slice(-500), json: json || {}, sec, at: NOW() });
    });
    ch.stdin.end(brief);
  });
}

// ---------- 會議 ----------
const ANALYSTS = [
  { id: 'fin-research', lens: '基本面', task: '從基本面研究這家公司：它靠什麼賺錢、營收結構、最新月營收與趨勢、最近一季損益（特別分清楚本業與業外）、毛利率與營業利益率的變化、2–4 家同業比較。資料包有的先用，不夠的上網查（公開資訊觀測站、法說會簡報、年報）。' },
  { id: 'fin-news', lens: '消息面', task: '整理近 30 天這家公司與所屬產業的重大訊息、公告、新聞與政策事件，再列出未來 90 天已公告的事件（法說、股東會、除權息、月營收公布日、產業展會），並推想接下來可能冒出來的消息（產業、客戶、原料、政策、籌碼事件），各寫可能性與最早能從哪個公開資料看出來。每則寫日期與出處，傳聞不算。' },
  { id: 'fin-chart', lens: '技術面', task: '根據資料包裡你自己的關卡圖工具結果（levelsReport）、技術指標（indicators：均線、黃金／死亡交叉、KD、RSI、MACD、量比）與近 20 日成交，描述目前的趨勢、均線位置、指標狀態、最近被測試過的支撐壓力與量能變化。關卡是你工具算出來的，不要另外發明價位；只描述「價格在哪條線附近、這條線被碰過幾次」，不預測、不叫人買賣。' },
  { id: 'fin-watch', lens: '籌碼面', task: '根據資料包的三大法人買賣超與融資融券（近 10 個交易日），說明籌碼往哪裡流、跟平常比是不是異動、融資融券的變化；需要時上網補查集保股權分散或大戶持股（附來源）。只報不判，不叫人買賣。' },
  { id: 'fin-model', lens: '估值', task: '用資料包的本益比、股價淨值比、殖利率與季報，對照 2–4 家同業與這家公司自己過去的區間，說明目前評價落在哪裡；做「樂觀／基準／悲觀」三情境的假設表（EPS 假設、倍數假設、各自依據），只給區間與假設，不給單一目標價，並寫敏感度（哪個假設改一點結論就變）。' },
];
const VIEW = { view: '偏正｜中性｜偏負（研究觀點，不是買賣建議）', confidence: '0 到 1', headline: '一句話結論', points: ['重點，附出處'], needVerify: ['還沒查證或需要追的事'], say: '一句話' };

async function meeting(code) {
  log(`=== ${code} 開始 ===`);
  SESSION_ID = `${TODAY}-desk-${code}`;
  const D = gatherData(code);
  const dir = path.join(ROOT, 'memory', 'finance-office', '投研會議', `${TODAY}-${code}-${D.name}`);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, '00-資料包.json'), JSON.stringify(D, null, 1));
  log(`資料包：${D.name}，出處 ${D.sources.length} 筆`);
  if (DRY) return { D, dir };

  const packet = '```json\n' + JSON.stringify(D, null, 1).slice(0, 30000) + '\n```';
  const transcript = [];   // [{ id, name, phase, text, say, at }]
  const say = (r, phase) => transcript.push({ id: r.id, name: r.name, phase, text: r.body, say: r.json.say || '', at: r.at });

  // 1. 各自研究（彼此看不到，平行）
  const reports = await Promise.all(ANALYSTS.map((a) => ask(a.id, `你負責「${a.lens}」。${a.task}\n\n先各自寫，你看不到其他人的結論。`, packet, { web: a.id !== 'fin-chart', format: VIEW })));
  reports.forEach((r, i) => { r.lens = ANALYSTS[i].lens; fs.writeFileSync(path.join(dir, `1${i + 1}-${r.name}-${r.lens}.md`), `# ${r.name}・${r.lens}（${TODAY}）\n\n${r.body}\n`); say(r, `各自研究・${r.lens}`); });
  // 結構化欄位壞掉時，用正文開頭補，主席不會誤以為有人沒交
  const digest = reports.map((r) => `### ${r.name}（${r.lens}）｜觀點：${r.json.view || '見正文'}｜信心 ${r.json.confidence ?? '見正文'}\n${r.json.headline || ''}\n${(r.json.points || []).map((x) => '- ' + x).join('\n')}${r.json.points?.length ? '' : '\n' + r.body.slice(0, 2500)}`).join('\n\n');
  const fullReports = reports.map((r) => `## ${r.name}（${r.lens}）\n${r.body.slice(0, 7000)}`).join('\n\n');

  // 2. 主席開場：自己決定誰當正方、誰當反方、爭點是什麼
  const open = await ask('fin-chief', `你是今天投研會議的主席。讀完五份報告後，寫一段開場白（150 字內），列出 2–3 個今天要吵清楚的爭點；並從五位分析師（${ANALYSTS.map((a) => `${a.id}=${nameOf(a.id)}`).join('、')}）挑一位「立論方」（整理支持論點）和一位「質疑方」（整理保留論點），挑人要有理由（例如誰的報告最樂觀、誰最懷疑），兩人不能同一位。`, digest,
    { format: { opening: '開場白', issues: ['爭點'], pro: 'fin-xxx', con: 'fin-xxx', why: '為什麼挑他們', say: '一句話' } });
  say(open, '主席開場');
  const ids = ANALYSTS.map((a) => a.id);
  const score = (r) => ({ 偏正: 1, 中性: 0, 偏負: -1 }[String(r.json.view || '').slice(0, 2)] ?? 0);
  let pro = ids.includes(open.json.pro) ? open.json.pro : [...reports].sort((a, b) => score(b) - score(a))[0].id;
  let con = ids.includes(open.json.con) && open.json.con !== pro ? open.json.con : [...reports].sort((a, b) => score(a) - score(b)).find((r) => r.id !== pro).id;
  const issues = (open.json.issues || []).map((x) => '- ' + x).join('\n');

  // 3. 正反辯論
  const debate = [];
  for (let k = 1; k <= ROUNDS; k++) {
    for (const [side, id] of [['立論方（整理支持論點）', pro], ['質疑方（整理保留論點）', con]]) {
      const prev = debate.map((d) => `**${d.name}（${d.side}，第 ${d.round} 輪）**：${d.body.slice(0, 2500)}`).join('\n\n');
      const r = await ask(id, `會議第 ${k} 輪，你是${side}。針對爭點發言（300 字內），要回應對方上一輪說的話；論點要用報告裡有出處的數字。你可以承認對方說得對的地方。注意：這是研究辯論，「支持／保留」指的是對這家公司前景的研究看法，不是叫人買或賣。\n\n爭點：\n${issues}`,
        `### 五份報告\n${fullReports.slice(0, 40000)}\n\n### 到目前為止的辯論\n${prev || '（你先發言）'}`, { format: { claims: ['主張'], concede: ['承認對方對的地方'], say: '一句話' } });
      r.side = side; r.round = k; debate.push(r); say(r, `辯論第 ${k} 輪・${side.slice(0, 3)}`);
    }
  }
  const debateText = debate.map((d) => `**${d.name}（${d.side.slice(0, 3)}，第 ${d.round} 輪）**\n${d.body}`).join('\n\n');

  // 4. 魔鬼代言人（跨部門：驗圖檯對跡師）＋ 5. 保守派風險（秤契師）：平行
  const [devil, risk] = await Promise.all([
    ask('verifier', '你是今天會議的魔鬼代言人（跨部門來的核驗員）。逐一挑出報告與辯論中：沒有出處的數字、日期不清楚、互相矛盾、邏輯跳躍、把業外當本業、把傳聞當事實的地方，各寫一個要對方回答的問題。可以上網核對一兩個關鍵數字。', `### 五份報告\n${fullReports.slice(0, 35000)}\n\n### 辯論\n${debateText.slice(0, 15000)}`, { web: true, format: { issues: [{ claim: '被質疑的說法', who: '誰說的', problem: '問題', question: '要回答的問題' }], say: '一句話' } }),
    ask('finance', '你是會議裡最保守的那一位。列出這家公司至少 5 個風險（營運、財務、產業、籌碼、資料品質），每個風險寫：會怎麼發生、看哪個公開資料能提早發現、什麼數字出現就代表今天的看法要推翻。不談任何人的部位或成本，不給操作建議。', `### 五份報告摘要\n${digest}\n\n### 辯論\n${debateText.slice(0, 15000)}`, { format: { risks: [{ risk: '風險', watch: '看什麼資料', breaker: '什麼數字出現就推翻' }], say: '一句話' } }),
  ]);
  say(devil, '魔鬼代言人'); say(risk, '風險審查');

  // 6. 主席裁示＋研究報告；7. 刻契人審稿（不過退回改一次）
  const conclTask = `你是主席，會議結束了。請寫完整的《研究報告》Markdown，固定章節：
# ${D.name}（${code}）投研會議研究報告　${TODAY}
> 技術研究，非投資建議。
1. 一句話結論（研究觀點：偏正／中性／偏負／分歧，並說明信心與理由）
2. 五個面向摘要（表格：面向｜負責人｜觀點｜一句話｜關鍵數字與出處）
3. 會議爭點與正反論點（誰說了什麼、最後哪些被說服、哪些仍分歧——分歧要原文保留，不能改寫掉）
4. 魔鬼代言人的質疑與回應（每題寫目前答案或「待查」）
5. 關卡對照（Quan 要的「每個關卡的理由」）：把資料包 levelsReport 裡刻線師工具算出的每一個關卡逐列列出（價位照抄工具結果，不得自己改或新增），每列寫：
   ・關卡名稱與價位、工具給的技術依據（算法）
   ・今天各面向對這個關卡的影響：技術指標（均線位置、黃金／死亡交叉、KD、RSI、MACD、量比）、消息面（利多／利空新聞或公告，附出處日期）、基本面、籌碼面（法人、融資融券增減，例如融資暴增或斷頭賣壓）——哪些讓這個關卡更站得住、哪些削弱它
   ・情境：價格到這個關卡時，哪段研究描述成立、哪段要重寫，下一步該先查哪個資料
   這一節寫的是「為什麼關卡在這裡、今天的消息怎麼影響它」，用描述句，不寫「應該買／賣／加碼／停損」這種叫人做的話。
6. 今天的多空事件整理：今天出現的利多、利空（消息、技術訊號、籌碼變化）各列一張表，標日期、出處、影響哪個關卡
7. 未來情境推演（K 線和消息都是落後的，要往前想）：列出未來 1–3 個月可能出現的事件——已排定的（月營收公布日、法說會、股東會、除權息、財報公布）和可能發生的（產業消息、法人連續賣超、融資大增後的斷頭賣壓、重大訊息、匯率或原料價格變化）。寫至少四個情境（例如好消息、壞消息、沒消息量縮、突發利空），每個情境寫：觸發事件與徵兆（看哪個公開資料能最早發現）、價格可能依序碰到哪些關卡（只能用第 5 節的關卡）、哪段研究描述會成立或要重寫、這個情境的可能性高中低與理由。用「若…則可能…」的推演語氣，不寫叫人做什麼。
8. 風險與推翻條件（表格）
9. 追蹤清單（日期＋要看的資料＋誰負責）
10. 出處清單（網址＋資料日期）
11. 免責：本內容僅供教育與研究，不構成任何投資建議；不提供買賣建議、目標價或進出場點。
規則：推翻條件寫成「哪個公開資料出現，哪段研究描述就要重寫」；關卡價位只能引用刻線師工具的結果並寫明算法，描述「到了這裡代表什麼」，不寫成叫人行動的指令；引用法條要寫「條號待核對」除非你查過全國法規資料庫；正文只輸出報告本身（從 # 標題開始），報告後面不要附給任何人的說明或對話。`;
  const ctx6 = `### 資料包出處\n${D.sources.map((s) => `- ${s.what}｜${s.url}｜${s.date}`).join('\n')}\n\n### 五份報告\n${fullReports.slice(0, 40000)}\n\n### 主席開場\n${open.body}\n\n### 辯論\n${debateText.slice(0, 20000)}\n\n### 魔鬼代言人\n${devil.body.slice(0, 8000)}\n\n### 風險審查\n${risk.body.slice(0, 8000)}`;
  const concFmt = { stance: '偏正｜中性｜偏負｜分歧', oneLine: '一句話結論', confidence: '0 到 1', followUps: [{ date: 'YYYY-MM-DD', what: '要看什麼', owner: 'fin-xxx' }], say: '一句話（散會時說）' };
  let concl = await ask('fin-chief', conclTask, ctx6, { format: concFmt });
  let legal = await ask('legal', '依《證券投資信託及顧問法》與工作室紅線審這份研究報告。注意：關卡價位來自刻線師工具的公開算法（名稱沿用停利、加碼、防守等常見說法），可以引用並說明依據；你要審的是有沒有把它寫成「叫人在那裡買賣」的指令語氣。審查項目：有沒有買賣建議、目標價、進出場點、推薦語氣、保證獲利、沒有出處的數字、提到個人持股成本；免責聲明齊不齊。逐條列出問題與要改成什麼。', concl.body.slice(0, 40000), { format: { pass: 'true 或 false', issues: [{ quote: '原文', why: '為什麼不行', fix: '改成' }], say: '一句話' } });
  let revised = false;
  if (String(legal.json.pass) !== 'true') {
    const fixes = (legal.json.issues || []).length ? legal.json.issues.map((i) => `- 「${i.quote}」：${i.why} → ${i.fix}`).join('\n') : legal.body.slice(0, 12000);
    concl = await ask('fin-chief', `${conclTask}\n\n刻契人退回了你的報告，請依下列意見修改後交出完整新版：\n${fixes}`, `### 你上一版的報告\n${concl.body}\n\n${ctx6.slice(0, 50000)}`, { format: concFmt });
    revised = true;
    legal = await ask('legal', '這是退回修改後的新版，請再審一次（標準同上一輪：買賣建議、目標價、進出場點、推薦語氣、無出處數字、個人持股成本、免責聲明）。', concl.body.slice(0, 40000), { format: { pass: 'true 或 false', issues: [{ quote: '原文', why: '為什麼不行', fix: '改成' }], say: '一句話' } });
  }
  say(concl, '主席裁示'); say(legal, revised ? '法遵複審' : '法遵審稿');
  const pass = String(legal.json.pass) === 'true';

  // ---------- 存檔 ----------
  const title = `${D.name}（${code}）投研會議研究報告`;
  const left = (legal.json.issues || []).map((i) => `- 「${i.quote}」：${i.why}${i.fix ? ` → ${i.fix}` : ''}`).join('\n');
  // 法遵沒過：報告最上面就要看得到，免得只讀開頭的人當成可以引用的定稿（原本只寫在最後一行）
  const banner = pass ? '' : `> ⚠️ **法遵審稿未通過（草稿，不可引用或轉傳）**：刻契人列出 ${(legal.json.issues || []).length} 處還沒改好，見文末。改完重審通過前，這份只能當內部討論稿。\n\n`;
  const report = `${banner}${concl.body}\n\n---\n法遵審稿（刻契人）：${pass ? '通過' : '未通過'}${revised ? '（退回修改一次後）' : ''}${left ? `，${pass ? '附帶意見' : '還沒改好的地方'}：\n${left}` : ''}\n`;
  fs.writeFileSync(path.join(dir, '研究報告.md'), report);
  fs.writeFileSync(path.join(dir, '會議逐字稿.md'), [`# ${D.name}（${code}）投研會議逐字稿　${TODAY}`, '', '> 每位發言者都是自己的獨立工作階段（自己的提示詞與記憶）。技術研究，非投資建議。', '',
    `出席：${[...new Set(transcript.map((t) => t.name))].join('、')}　主席：觀漂令　立論方：${nameOf(pro)}　質疑方：${nameOf(con)}`, '',
    ...transcript.map((t) => `## ${t.at}｜${t.phase}｜${t.name}\n\n${t.text}\n`)].join('\n'));
  const meta = {
    date: TODAY, code, name: D.name, title, stance: concl.json.stance || '未定', oneLine: concl.json.oneLine || '', confidence: concl.json.confidence ?? null,
    chair: 'fin-chief', pro, con, compliance: pass ? 'pass' : 'fail', revised,
    report: path.relative(ROOT, path.join(dir, '研究報告.md')), transcript: path.relative(ROOT, path.join(dir, '會議逐字稿.md')),
    views: reports.map((r) => ({ id: r.id, lens: r.lens, view: r.json.view || '', headline: r.json.headline || '' })),
    followUps: concl.json.followUps || [],
    lines: transcript.filter((t) => t.say).map((t) => [t.id, t.phase, t.say]),
    seconds: [...reports, open, ...debate, devil, risk, concl, legal].reduce((s, r) => s + r.sec, 0),
    failed: [...reports, open, ...debate, devil, risk, concl, legal].filter((r) => !r.ok).map((r) => r.name),
  };
  // 量序呼叫紀錄：誰在會議裡真的開了量序、開了什麼（量序作業台自動記的，不是角色自己說的）
  const qdLog = path.join(ROOT, 'memory', 'finance-office', '量序作業紀錄', `${TODAY}.jsonl`);
  const calls = fs.existsSync(qdLog) ? fs.readFileSync(qdLog, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)).filter((c) => c.session === SESSION_ID) : [];
  meta.quantdeskCalls = Object.fromEntries([...new Set(transcript.map((t) => t.id))].map((rid) => [rid, calls.filter((c) => c.role === rid && !c.auto).map((c) => `${c.cmd} ${(c.args || []).join(' ')}`.trim())]));
  fs.writeFileSync(path.join(dir, '量序呼叫紀錄.md'), [`# ${D.name}（${code}）投研會議・量序呼叫紀錄　${TODAY}`, '', `> 由量序作業台（tools/finance/qd-role.mjs）在角色呼叫當下自動寫入，工作階段 ${SESSION_ID}。`, '',
    ...Object.entries(meta.quantdeskCalls).map(([rid, list]) => `- ${nameOf(rid)}：${list.length ? `${list.length} 次（${list.join('、')}）` : '沒有開量序'}`), '',
    '| 時間 | 角色 | 功能 | 對象 | 量序版本 | 結果 |', '|---|---|---|---|---|---|',
    ...calls.map((c) => `| ${c.tw} | ${c.name} | ${c.cmd}${c.auto ? '（自動核對版本）' : ''} | ${(c.args || []).join(' ')} | ${c.qd || '—'} | ${c.exit === 0 ? '成功' : '失敗'}${c.cache ? '（同日重用）' : ''} |`)].join('\n') + '\n');
  fs.writeFileSync(path.join(dir, 'meeting.json'), JSON.stringify(meta, null, 1));
  recordWorks(meta, transcript, dir);
  publish3D(meta);
  try { execFileSync(process.execPath, [path.join(ROOT, 'tools', 'finance', 'qd-office-export.mjs')], { stdio: 'inherit' }); } catch (e) { log(`大樓匯出失敗：${e.message}`); }   // 3F 量序看板
  log(`=== ${code} 完成：${meta.stance}｜法遵${pass ? '通過' : '未通過'}｜${dir} ===`);
  return { D, dir, meta };
}

// 每個角色的作品記進 memory/works/<角色>/，工作日記記一行（3D 點小人打開的筆記本看得到）
function recordWorks(meta, transcript, dir) {
  const rel = (f) => path.relative(ROOT, f);
  const people = [...new Set(transcript.map((t) => t.id))];
  for (const id of people) {
    const mine = transcript.filter((t) => t.id === id);
    const file = fs.readdirSync(dir).find((f) => f.includes(nameOf(id))) || '會議逐字稿.md';
    const wf = path.join(ROOT, 'memory', 'works', id, 'README.md');
    const head = fs.existsSync(wf) ? fs.readFileSync(wf, 'utf8') : `# ${nameOf(id)}的作品集\n\n\`日期｜類別｜名稱｜檔案或連結｜說明\`\n`;
    const link = path.relative(path.dirname(wf), path.join(dir, file));
    const row = `- ${TODAY}｜作品｜${meta.name}（${meta.code}）投研會議・${mine.map((t) => t.phase).join('、')}｜[${file}](${link})｜${(mine.at(-1).say || '').replace(/\|/g, '／')}`;
    const lines = head.split('\n'); const at = lines.findIndex((l) => l.startsWith('- ')); lines.splice(at < 0 ? lines.length : at, 0, row);
    fs.mkdirSync(path.dirname(wf), { recursive: true }); fs.writeFileSync(wf, lines.join('\n'));
    const jf = path.join(ROOT, 'memory', 'journals', id, `${TODAY.slice(0, 7)}.md`);
    const jHead = `# ${nameOf(id)}的工作日記（${TODAY.slice(0, 7)}）\n\n只有${nameOf(id)}本人寫。格式：時間｜做了什麼｜當下小狀態｜下一步。決策另記在「決策」區塊，事後回顧對照結果。\n`;
    let j = fs.existsSync(jf) ? fs.readFileSync(jf, 'utf8') : jHead;
    if (!j.includes(`\n## ${TODAY}\n`)) j += `\n## ${TODAY}\n`;
    j += `- ${mine[0].at}｜漂價廳投研會議：${meta.name}（${meta.code}），我負責${mine.map((t) => t.phase).join('、')}。我說：「${mine.at(-1).say || '—'}」｜埋頭苦幹｜${id === 'fin-chief' ? '追蹤清單到期再開會' : '交給觀漂令'}\n`;
    fs.mkdirSync(path.dirname(jf), { recursive: true }); fs.writeFileSync(jf, j);
    const mf = path.join(ROOT, 'memory', 'roles', `${id}.md`);
    if (fs.existsSync(mf)) fs.appendFileSync(mf, `- ${TODAY} 投研會議 ${meta.name}（${meta.code}）：${mine.map((t) => t.phase).join('、')}；會議結論「${meta.stance}」，報告 ${meta.report}\n`);
  }
  void rel;
}

// 給 3D 大樓：最近 10 場會議（真的跑出來的內容，不是寫死的）
function publish3D(meta) {
  const f = path.join(ROOT, 'dashboard', 'data', 'desk-meetings.js');
  let list = [];
  try { list = JSON.parse(fs.readFileSync(f, 'utf8').replace(/^[\s\S]*?=\s*/, '').replace(/;\s*$/, '')); } catch { /* 第一次 */ }
  list = [meta, ...list.filter((m) => !(m.code === meta.code && m.date === meta.date))].slice(0, 10)
    .map(({ seconds, ...m }) => m);
  fs.writeFileSync(f, `// 由 tools/finance/desk.mjs 自動產生：漂價廳投研會議（真的跑出來的報告與發言）。請勿手改。\nwindow.DESK_MEETINGS = ${JSON.stringify(list, null, 1)};\n`);
}

if (!codes.length) { console.error('用法：node tools/finance/desk.mjs <代號> [代號…] [--model opus] [--rounds 2] [--dry]'); process.exit(1); }
for (const c of codes) {
  try { const r = await meeting(c); if (DRY) console.log(JSON.stringify(r.D, null, 1).slice(0, 4000)); }
  catch (e) { log(`${c} 失敗：${e.stack || e.message}`); process.exitCode = 1; }
}
