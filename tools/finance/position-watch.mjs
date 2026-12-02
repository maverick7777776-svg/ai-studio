#!/usr/bin/env node
// 持倉盤中監看（漂價廳）：09:00–13:30 每分鐘抓證交所即時報價，條件一達到就印出警示並結束（讓呼叫的工作階段被喚醒去回報）。
// 用法：node tools/finance/position-watch.mjs [--positions 檔案] [--until 13:31] [--interval 60]
// 持倉檔（不進 repo）預設 /mnt/project-files/ai-studio/finance/持倉/positions.json：
//   [{ "code": "1326", "shares": 1000, "cost": 66.5, "stop": 62, "takeProfit": 75, "defense": 64, "notes": "" }]
// 已報過的警示存在同資料夾的 watch-state-<日期>.json，同一天同一種警示不重複報（價格條件跨越後回到另一側才會再報）。
// 紅線：只報「哪個條件達到＋當下數據」，不是買賣建議，不下單。
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const argv = process.argv.slice(2); const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const POS = opt('--positions', '/mnt/project-files/ai-studio/finance/持倉/positions.json');
const UNTIL = opt('--until', '13:31'); const MAXMIN = Number(opt('--max-minutes', 110)); const T0 = Date.now(); const INTERVAL = Number(opt('--interval', 60)) * 1000;
const tw = () => new Date(Date.now() + 8 * 3600e3); const hm = () => tw().toISOString().slice(11, 16); const today = () => tw().toISOString().slice(0, 10);
const sleep = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const n = s => { const v = Number(String(s ?? '').replace(/,/g, '')); return Number.isFinite(v) && s !== '-' && s !== '' ? v : null; };
const curl = url => { try { return execFileSync('curl', ['-sS', '-m', '20', '-A', 'Mozilla/5.0', url], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return null; } };
const json = url => { const t = curl(url); try { return t ? JSON.parse(t) : null; } catch { return null; } };

const positions = JSON.parse(fs.readFileSync(POS, 'utf8'));
const STATE = path.join(path.dirname(POS), `watch-state-${today()}.json`);
const state = fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, 'utf8')) : {};
const save = () => fs.writeFileSync(STATE, JSON.stringify(state, null, 1));

// 關卡圖輸出（有就用：壓力、支撐、防守）
function levelsOf(code) { try { const d = path.join(ROOT, '.cache', 'levels', 'out'); const f = fs.readdirSync(d).find(x => x.startsWith(code + '-') && x.endsWith('.json')); return f ? JSON.parse(fs.readFileSync(path.join(d, f), 'utf8')).levels : {}; } catch { return {}; } }
// 20 日均量（張）：用關卡圖快取的日線
function avgVol20(code) { try { const d = path.join(ROOT, '.cache', 'levels'); const fs2 = fs.readdirSync(d).filter(x => new RegExp(`^${code}-\\d{8}\\.json$`).test(x)).sort().slice(-2); const rows = fs2.flatMap(f => JSON.parse(fs.readFileSync(path.join(d, f), 'utf8')).data || []); const v = rows.slice(-20).map(r => n(r[1]) / 1000); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; } catch { return null; } }
const LV = Object.fromEntries(positions.map(p => [p.code, levelsOf(p.code)]));
const AV = Object.fromEntries(positions.map(p => [p.code, avgVol20(p.code)]));
// 重大訊息（證交所 OpenAPI 當日清單）
function newsOf(code) { const j = json('https://openapi.twse.com.tw/v1/opendata/t187ap04_L'); return (j || []).filter(x => String(x['公司代號']).trim() === code).map(x => String(x['主旨 '] ?? x['主旨'] ?? '').trim()); }
function flagsOf(code) { const p = json('https://openapi.twse.com.tw/v1/announcement/punish') || [], a = json('https://openapi.twse.com.tw/v1/announcement/notice') || []; return { punish: p.some(x => x.Code === code), notice: a.some(x => x.Code === code) }; }

function check(p, q) {
  const out = []; const z = n(q.z) ?? n(String(q.b || '').split('_')[0]); if (z == null) return out; const y = n(q.y), hi = n(q.h), lo = n(q.l), vol = n(q.v), up = n(q.u), dn = n(q.w);
  const chg = y ? (z / y - 1) * 100 : null; const L = LV[p.code] || {};
  const side = (key, price, cond) => { const k = `${key}@${price}`; const now = cond ? 'hit' : 'off'; const was = state[p.code + k]; state[p.code + k] = now; return now === 'hit' && was !== 'hit'; };
  const lines = [];
  if (p.cost != null && side('cost', p.cost, z >= p.cost)) lines.push(`回到你的成本價 ${p.cost}（現價 ${z}）`);
  if (p.stop != null && side('stop', p.stop, z <= p.stop)) lines.push(`你設的停損 ${p.stop} 已觸及（現價 ${z}）`);
  if (p.defense != null && side('defense', p.defense, z <= p.defense)) lines.push(`你設的防守 ${p.defense} 已觸及（現價 ${z}）`);
  if (p.takeProfit != null && side('tp', p.takeProfit, z >= p.takeProfit)) lines.push(`你設的停利 ${p.takeProfit} 已觸及（現價 ${z}）`);
  for (const [k, lv] of Object.entries(L)) { if (!lv?.lo) continue; const isRes = y != null ? lv.lo > y : /壓力|高點|加碼|停利/.test(lv.key); /* 昨收之上當壓力、之下當支撐 */ if (isRes && side('L' + k, lv.lo, z >= lv.lo)) lines.push(`關卡圖「${lv.key}」${lv.txt} 已碰到（現價 ${z}）`); if (!isRes && side('L' + k, lv.lo, z < lv.lo)) lines.push(`關卡圖「${lv.key}」${lv.txt} 已跌破（現價 ${z}）`); }
  if (chg != null && side('bigmove', chg > 0 ? 'up' : 'dn', Math.abs(chg) >= 4)) lines.push(`單日${chg > 0 ? '漲' : '跌'}幅 ${chg.toFixed(2)}%（昨收 ${y}）`);
  if (up && side('limitUp', up, hi >= up * 0.99)) lines.push(`接近或觸及漲停 ${up}`);
  if (dn && side('limitDn', dn, lo <= dn * 1.01)) lines.push(`接近或觸及跌停 ${dn}`);
  const av = AV[p.code]; if (av && vol != null) { const elapsed = Math.max(0.05, Math.min(1, ((tw().getUTCHours() - 9) * 60 + tw().getUTCMinutes()) / 270)); if (side('vol', 2, vol / elapsed >= av * 2 && elapsed > 0.1)) lines.push(`量能放大：目前 ${vol.toLocaleString()} 張，換算全天約 20 日均量 ${(vol / elapsed / av).toFixed(1)} 倍`); }
  if (lines.length) out.push({ code: p.code, name: q.n, price: z, chg, lines, cost: p.cost, shares: p.shares });
  return out;
}

let tick = 0, blockedSince = null;
while (hm() < '09:00') { if ((Date.now() - T0) / 60e3 > MAXMIN) { console.log(`CONTINUE ${hm()} 還沒開盤，重新啟動`); process.exit(0); } sleep(30e3); }
while (hm() <= UNTIL) {
  if ((Date.now() - T0) / 60e3 > MAXMIN) { console.log(`CONTINUE ${hm()} 已監看 ${MAXMIN} 分鐘，重新啟動接續`); process.exit(0); }
  const ex = positions.map(p => `${p.ex || 'tse'}_${p.code}.tw`).join('|');
  const j = json(`https://mis.twse.com.tw/stock/api/getStockInfo.jsp?ex_ch=${encodeURIComponent(ex)}&json=1&delay=0&_=${Date.now()}`);
  const alerts = [];
  if (!j) { blockedSince ??= Date.now(); if (Date.now() - blockedSince > 10 * 60e3 && !state.blockedNote) { state.blockedNote = hm(); save(); console.log(`ALERT ${hm()} 即時報價連續 10 分鐘抓不到（證交所擋查詢），監看暫時失明`); process.exit(0); } } else { blockedSince = null; state.blockedNote = null; }
  for (const q of j?.msgArray || []) { const p = positions.find(x => x.code === q.c); if (p) alerts.push(...check(p, q)); }
  if (tick % 10 === 0) for (const p of positions) { // 每 10 分鐘查一次公告與處置注意
    const nw = newsOf(p.code).filter(t => !state['news:' + t]); nw.forEach(t => (state['news:' + t] = 1)); if (nw.length) alerts.push({ code: p.code, lines: nw.map(t => `重大訊息：${t}`) });
    const f = flagsOf(p.code); if (f.punish && !state['punish' + p.code]) { state['punish' + p.code] = 1; alerts.push({ code: p.code, lines: ['被列為處置股（交易方式改變）'] }); } if (f.notice && !state['notice' + p.code]) { state['notice' + p.code] = 1; alerts.push({ code: p.code, lines: ['被列為注意股'] }); } }
  save();
  if (alerts.length) {
    for (const a of alerts) { const pl = a.cost && a.price ? `；帳面 ${Math.round((a.price - a.cost) * a.shares).toLocaleString()} 元（${((a.price / a.cost - 1) * 100).toFixed(2)}%）` : '';
      console.log(`ALERT ${hm()} ${a.code} ${a.name || ''} ${a.price ?? ''}${a.chg != null ? ` (${a.chg >= 0 ? '+' : ''}${a.chg.toFixed(2)}%)` : ''}${pl}`); for (const l of a.lines) console.log('  - ' + l); }
    process.exit(0);
  }
  tick++; sleep(INTERVAL);
}
console.log(`DONE ${hm()} 收盤，今天沒有新的警示`);
