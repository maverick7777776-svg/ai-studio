#!/usr/bin/env node
// 交易模擬時光機（日 K 波段版）：用這支股票過去的日 K（相對前一天收盤的高、低、收比率）隨機重組，
// 從進場價往後模擬一萬條走勢，算「先碰停利、先碰停損、到期都沒碰到」的機率，再用真實歷史重播同一組規則。
// 為什麼有日 K 版：原本的 5 分 K 版要 yfinance，雲端被擋；日 K 用證交所／櫃買官方資料（關卡圖的快取），波段持有（幾天到幾週）也比較合用。
// 用法：node tools/finance/timemachine.mjs <代號> --entry 256 --tp 270 --sl 243.5 [--days 10] [--n 10000] [--seed 19] [--lookback 240]
// 守則：模擬機率不是預測、不是投資建議；同一天同時碰到停利與停損一律算先停損（保守）；漲跌停 ±10% 已套用；結果未含手續費與稅。
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const argv = process.argv.slice(2); const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };

// 日 K：讀關卡圖快取（上市 <代號>-<月>.json、上櫃 otc-<代號>-<月>.json）；沒有就先跑關卡圖抓
export function loadRows(code) {
  const dir = path.join(ROOT, '.cache', 'levels');
  const read = () => fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => new RegExp(`^(otc-)?${code}-\\d{8}\\.json$`).test(f)).sort().flatMap(f => {
    const j = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); const data = j.tables?.[0]?.data || j.data || [];
    return data.map(r => { const num = s => { const v = Number(String(s).replace(/,/g, '')); return Number.isFinite(v) ? v : null; }; const [y, m, d] = r[0].split('/'); return { d: `${+y + 1911}-${m}-${d}`, h: num(r[4]), l: num(r[5]), c: num(r[6]) }; }).filter(x => x.c != null && x.h != null);
  }) : [];
  let rows = read();
  const stale = !rows.length || (Date.now() - Date.parse(rows.at(-1).d)) / 864e5 > 7; // 快取舊於一週（例如別的分析留下的去年資料）就重抓
  if (rows.length < 120 || stale) { execFileSync('node', [path.join(ROOT, 'tools', 'finance', 'levels.mjs'), code, '--out', path.join(ROOT, '.cache', 'levels', 'tm-tmp')], { stdio: ['ignore', 'ignore', 'inherit'], timeout: 600e3 }); rows = read(); }
  const seen = new Set(); const all = rows.filter(x => !seen.has(x.d) && seen.add(x.d)).sort((a, b) => a.d < b.d ? -1 : 1);
  // 只用最近一段連續資料：中間斷超過 10 天（舊快取接新資料）會造成假跳空
  let start = 0; for (let i = 1; i < all.length; i++) if ((Date.parse(all[i].d) - Date.parse(all[i - 1].d)) / 864e5 > 10) start = i;
  return all.slice(start);
}

// 可重現的亂數（mulberry32）
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

export function simulate(rows, { entry, tp, sl, days = 10, n = 10000, seed = 19, lookback = 240 }) {
  if (!(tp > entry && sl < entry)) throw new Error('價位不合理：停利要高於進場價、停損要低於進場價');
  const R = rows.slice(-lookback - 1); const pool = [];
  for (let i = 1; i < R.length; i++) { const p = R[i - 1].c; pool.push({ h: R[i].h / p, l: R[i].l / p, c: R[i].c / p }); }
  const rand = rng(seed); let win = 0, loss = 0, none = 0, posEnd = 0; const ends = [];
  for (let k = 0; k < n; k++) {
    let px = entry, res = 0;
    for (let d = 0; d < days && !res; d++) {
      const b = pool[Math.floor(rand() * pool.length)];
      const h = Math.min(px * b.h, px * 1.1), l = Math.max(px * b.l, px * 0.9), c = Math.min(Math.max(px * b.c, px * 0.9), px * 1.1);
      if (l <= sl) res = -1; else if (h >= tp) res = 1; // 同一天兩個都碰到 → 先判停損（保守）
      px = res === 1 ? tp : res === -1 ? sl : c;
    }
    if (res === 1) win++; else if (res === -1) loss++; else none++;
    if (px > entry) posEnd++; ends.push(px);
  }
  ends.sort((a, b) => a - b); const q = p => ends[Math.floor(p * (ends.length - 1))];
  const Rr = (tp - entry) / (entry - sl), be = 1 / (1 + Rr), hit = win + loss ? win / (win + loss) : null;
  // 歷史重播：過去每一天都用同樣的「進場價相對前收比例」進場，往後 days 天看先碰哪個
  const up = tp / entry, dn = sl / entry; let hw = 0, hl = 0, hn = 0;
  for (let i = 0; i + days < R.length; i++) { const e = R[i].c; let r = 0; for (let d = 1; d <= days && !r; d++) { const x = R[i + d]; if (x.l <= e * dn) r = -1; else if (x.h >= e * up) r = 1; } if (r === 1) hw++; else if (r === -1) hl++; else hn++; }
  return { n, seed, days, sample: pool.length, from: R[0]?.d, to: R.at(-1)?.d, win: win / n, loss: loss / n, none: none / n, posEnd: posEnd / n, p5: q(0.05), p50: q(0.5), p95: q(0.95), R: Rr, breakeven: be, hit, replay: { win: hw, loss: hl, none: hn } };
}

export function verdict(s) {
  if (s.hit == null) return '模擬期間幾乎都沒碰到停利或停損，期限太短或價位太遠';
  const d = s.hit - s.breakeven;
  return d > 0.05 ? `先停利比例 ${(s.hit * 100).toFixed(1)}% 高於損益兩平所需 ${(s.breakeven * 100).toFixed(1)}%（期望值偏正）` : d < -0.05 ? `先停利比例 ${(s.hit * 100).toFixed(1)}% 低於損益兩平所需 ${(s.breakeven * 100).toFixed(1)}%（期望值偏負）` : `先停利比例 ${(s.hit * 100).toFixed(1)}% 和損益兩平所需 ${(s.breakeven * 100).toFixed(1)}% 差不多`;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const code = argv.find(a => /^\d{4,6}$/.test(a));
  if (!code || !opt('--entry') || !opt('--tp') || !opt('--sl')) { console.error('用法：node tools/finance/timemachine.mjs <代號> --entry 價 --tp 停利 --sl 停損 [--days 10] [--n 10000] [--seed 19]'); process.exit(1); }
  const p = { entry: +opt('--entry'), tp: +opt('--tp'), sl: +opt('--sl'), days: +opt('--days', 10), n: +opt('--n', 10000), seed: +opt('--seed', 19), lookback: +opt('--lookback', 240) };
  const s = simulate(loadRows(code), p); const pc = v => (v * 100).toFixed(1) + '%';
  console.log(`# ${code} 交易模擬時光機（日 K 版）：進場 ${p.entry}、停利 ${p.tp}、停損 ${p.sl}、持有最多 ${p.days} 個交易日`);
  console.log(`樣本 ${s.sample} 天（${s.from}～${s.to}），模擬 ${s.n.toLocaleString()} 條，seed ${s.seed}`);
  console.log(`| 先碰停利 | 先碰停損 | 到期都沒碰到 | 到期收盤高於進場 |\n|---|---|---|---|\n| ${pc(s.win)} | ${pc(s.loss)} | ${pc(s.none)} | ${pc(s.posEnd)} |`);
  console.log(`到期價格分布：5% ${s.p5.toFixed(2)}、中位數 ${s.p50.toFixed(2)}、95% ${s.p95.toFixed(2)}`);
  console.log(`風報比 R ${s.R.toFixed(2)}，損益兩平勝率 ${pc(s.breakeven)}；${verdict(s)}`);
  console.log(`歷史重播（過去每天照同比例進場）：先停利 ${s.replay.win} 次、先停損 ${s.replay.loss} 次、都沒碰到 ${s.replay.none} 次`);
  console.log('限制：模擬機率不是預測；只用過去價格，沒納入財報、新聞與除權息；同一天同時碰到兩個價位算先停損；未含手續費與證交稅。');
}
