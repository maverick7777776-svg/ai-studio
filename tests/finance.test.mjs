// 金融工具離線測試：用人造日線檢查型態與法則總庫不會壞、訊號方向合理（不連網）
import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzePatterns } from '../tools/finance/patterns.mjs';
import { analyzeRules, NOT_AUTO } from '../tools/finance/rulebook.mjs';

const day = i => new Date(Date.UTC(2026, 0, 2) + i * 864e5).toISOString().slice(0, 10);
function series(N, f) {
  const R = []; let prev = f(0);
  for (let i = 0; i < N; i++) { const c = f(i); const o = prev; R.push({ d: day(i), o, h: Math.max(o, c) * 1.01, l: Math.min(o, c) * 0.99, c, v: 1000 + (i % 7) * 50 }); prev = c; }
  return R;
}
const wave = (base, slope) => i => base + slope * i + Math.sin(i / 4) * base * 0.03;

test('型態：日線不到 60 天不判讀', () => {
  const r = analyzePatterns(series(30, wave(100, 0)), 2);
  assert.match(r.done[0].v, /不到 60 天/);
});

test('型態：穩定上漲判成上升趨勢、穩定下跌判成下降趨勢', () => {
  const up = analyzePatterns(series(200, wave(50, 0.3)), 1.5);
  const dn = analyzePatterns(series(200, wave(120, -0.3)), 1.5);
  const dow = r => r.done.find(x => /道氏/.test(x.k))?.v || '';
  assert.match(dow(up), /上升/);
  assert.match(dow(dn), /下降/);
});

test('法則總庫：輸出格式完整、沒有 NaN', () => {
  for (const f of [wave(50, 0.3), wave(120, -0.3), wave(80, 0)]) {
    const out = analyzeRules(series(260, f), { atr: 2 });
    assert.ok(out.length > 30, `規則數 ${out.length}`);
    for (const z of out) {
      assert.ok(z.fam && z.k, '每條都有家族與名稱');
      assert.equal(typeof z.v, 'string');
      assert.doesNotMatch(z.v, /NaN|undefined|Infinity/, `${z.k}：${z.v}`);
    }
  }
});

test('法則總庫：多頭排列時 Minervini／Weinstein 不會判成下跌', () => {
  const out = analyzeRules(series(260, wave(50, 0.3)), { atr: 1.5 });
  const w = out.find(z => /Weinstein/.test(z.k) || /Weinstein/.test(z.fam));
  if (w) assert.doesNotMatch(w.v, /第 ?4 ?階段|下跌階段/);
});

test('法則總庫：報告用詞不出現買賣指令', () => {
  const out = analyzeRules(series(260, wave(50, 0.3)), { atr: 1.5 });
  for (const z of out) assert.doesNotMatch(`${z.v}${z.sig || ''}`, /建議買進|建議賣出|目標價/);
});

test('不自動判讀清單每條都有原因', () => {
  assert.ok(NOT_AUTO.length >= 10);
  for (const [k, why] of NOT_AUTO) { assert.ok(k); assert.ok(why && why.length > 4); }
});

// ---- 盤中層層篩選 ----
import { volFrac, volPace, newFlow, updateFlow, flowStats, screen, judgePending } from '../tools/finance/intraday-filter.mjs';

test('日內量能曲線：開盤量大、收盤到 100%', () => {
  assert.ok(volFrac(30) > 30 / 270, '開盤半小時成交占比高於平均');
  assert.equal(volFrac(270), 1);
  assert.ok(Math.abs(volPace(2200, 10000, 30) - 1) < 0.01, '30 分鐘成交 22% 均量＝步調 1 倍');
});

test('內外盤與大單：成交在委賣價算外盤，一輪量超過平常 3 倍算大單', () => {
  const F = newFlow();
  updateFlow(F, { v: '1000', z: '50', a: '50.1_', b: '50_' }, 10000);
  updateFlow(F, { v: '1300', z: '50.1', a: '50.2_', b: '50.1_' }, 10000); // 300 張打在委賣 → 外盤大單
  updateFlow(F, { v: '1310', z: '50.1', a: '50.2_', b: '50.1_' }, 10000); // 10 張打在委買 → 內盤
  const s = flowStats(F);
  assert.ok(s.outerShare > 0.9);
  assert.equal(s.bigNet, 300);
});

const base = { z: 19.05, band: 0.3, pace: 1.5, flow: { outerShare: 0.8, bigNet: 500 }, book: 2, idxChg: 0.5, idxMove5: 10, stockChg: 5, instPrev: 100, min: 60 };
test('篩選：帶量、外盤、大單、大盤同向的突破＝確認', () => {
  const s = screen(1, { ...base, level: 18.85 });
  assert.equal(s.confirmed, true);
  assert.ok(s.pass >= 7);
});
test('篩選：量縮、內盤、大單在賣、大盤往下、只擦到＝不確認', () => {
  const s = screen(1, { ...base, z: 18.86, level: 18.85, pace: 0.6, flow: { outerShare: 0.3, bigNet: -200 }, book: 0.4, idxMove5: -10, stockChg: 0.2, idxChg: 0, instPrev: -800 });
  assert.equal(s.confirmed, false);
  assert.ok(s.bad.length >= 5);
});
test('待確認：退回另一邊＝假訊號；站穩兩輪且篩選過＝確認；一直不過＝條件不足', () => {
  const good = screen(1, { ...base, level: 18.85 }), weak = screen(1, { ...base, level: 18.85, pace: 0.5, flow: { outerShare: 0.3, bigNet: -1 }, book: 0.5, idxMove5: -1, stockChg: 0, idxChg: 0, instPrev: -1 });
  assert.equal(judgePending({ level: 18.85 }, 1, 18.80, good).verdict, 'fake');
  const pd = { level: 18.85 };
  assert.equal(judgePending(pd, 1, 19.0, good).verdict, 'wait');
  assert.equal(judgePending(pd, 1, 19.0, good).verdict, 'confirmed');
  const pw = { level: 18.85 }; let v; for (let i = 0; i < 8; i++) v = judgePending(pw, 1, 19.0, weak).verdict;
  assert.equal(v, 'weak');
});

// ---- 交易模擬時光機（日 K 版） ----
import { simulate } from '../tools/finance/timemachine.mjs';
test('時光機：機率加總 100%、同一 seed 可重現、價位不合理會擋', () => {
  const rows = []; let c = 100; for (let i = 0; i < 200; i++) { const nc = c * (1 + Math.sin(i * 1.7) * 0.02); rows.push({ d: `2026-01-${i}`, h: Math.max(c, nc) * 1.01, l: Math.min(c, nc) * 0.99, c: nc }); c = nc; }
  const a = simulate(rows, { entry: 100, tp: 106, sl: 95, days: 10, n: 2000, seed: 7 }), b = simulate(rows, { entry: 100, tp: 106, sl: 95, days: 10, n: 2000, seed: 7 });
  assert.ok(Math.abs(a.win + a.loss + a.none - 1) < 1e-9);
  assert.deepEqual(a, b);
  assert.throws(() => simulate(rows, { entry: 100, tp: 99, sl: 95 }));
});

// ---- 族群輪動 ----
import { rankSectors, sectorLine } from '../tools/finance/sector-rotation.mjs';
test('族群輪動：族群比大盤強且成交值占比放大＝成立；落後大盤＝不成立', () => {
  const sectors = { '24': [{ code: 'a', val: 100 }, { code: 'b', val: 100 }, { code: 'c', val: 100 }], '32': [{ code: 'd', val: 100 }, { code: 'e', val: 100 }, { code: 'f', val: 100 }] };
  const q = { a: { z: 103, y: 100, v: 2 }, b: { z: 102, y: 100, v: 2 }, c: { z: 104, y: 100, v: 2 }, d: { z: 99, y: 100, v: 0.5 }, e: { z: 100, y: 100, v: 0.5 }, f: { z: 99.5, y: 100, v: 0.5 } };
  const r = rankSectors(sectors, q, 0.5);
  assert.equal(r[0].k, '24'); assert.equal(r[0].ok, true);
  const g = r.find(x => x.k === '32'); assert.equal(g.ok, false);
  assert.match(sectorLine(g), /不成立/);
});

import { sectorStage, rotationOk } from '../tools/finance/sector-rotation.mjs';
test('族群中期階段：近 5 日相對加權轉強且高於 20 日＝改善／領先；盤中強但中期轉弱＝不新買', () => {
  const days = Array.from({ length: 30 }, (_, i) => `2026-11-${String(i + 1).padStart(2, '0')}`);
  const taiex = days.map(d => ({ d, c: 100 }));
  const up = { a: days.map((d, i) => ({ d, c: i <= 24 ? 124 - i : 100 + (i - 24) * 3 })) }; // 先跌後彈：5 日強度高於 20 日
  const s = sectorStage(up, taiex); assert.equal(s.buyable, true); assert.equal(s.stage, '改善／領先');
  const fade = { a: days.map((d, i) => ({ d, c: i < 24 ? 100 + i * 2 : 146 - (i - 24) * 2 })) };
  const f = sectorStage(fade, taiex); assert.equal(f.buyable, false); assert.equal(f.stage, '轉弱');
  assert.equal(rotationOk({ ok: true }, f), false);
});

// Colab 打包前的當沖資料檢查（2026-12-13 週巡檢：抓到寫到一半的壞檔、落後的個股、斷天）
test('Colab 打包：壞檔擋下、好資料能打包並接回同一份', async () => {
  const { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync } = await import('node:fs');
  const { tmpdir } = await import('node:os'); const { join } = await import('node:path');
  const { spawnSync } = await import('node:child_process');
  const src = mkdtempSync(join(tmpdir(), 'dt-')); const out = mkdtempSync(join(tmpdir(), 'pk-'));
  for (const iv of ['1m', '5m']) {
    mkdirSync(join(src, 'intraday', iv), { recursive: true });
    for (const [sym, days] of [['1111', ['2026-12-08', '2026-12-09', '2026-12-10']], ['2222', ['2026-12-08', '2026-12-09']]])
      writeFileSync(join(src, 'intraday', iv, `${sym}_${iv}.json`), JSON.stringify({ sym, market: 'TWSE', bars: days.map(d => ({ t: `${d}T09:00`, o: 1, h: 1, l: 1, c: 1, v: 1 })), daily: {} }));
  }
  writeFileSync(join(src, 'alerts.json'), '{"updated":"x"}'); writeFileSync(join(src, 'intraday', 'universe.json'), '[]');
  const run = (...a) => spawnSync('python3', ['tools/finance/daytrade/colab/pack.py', '--src', src, ...a], { encoding: 'utf8' });
  let r = run('--check');
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /落後最新日的 1 檔：2222→2026-12-09/);
  writeFileSync(join(src, 'intraday', '1m', '3333_1m.json'), '{"sym":"3333","bars":[{"t":"2026-12');
  r = run('--out', out);
  assert.equal(r.status, 1); assert.match(r.stdout, /壞檔 1：3333_1m\.json/);
  assert.equal(readdirSync(out).length, 0, '壞檔時不能產生分包');
  r = run('--out', out, '--force');
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const man = JSON.parse(readFileSync(join(out, 'manifest.json'), 'utf8'));
  assert.ok(man.parts.length >= 1 && readdirSync(out).includes('程式.tgz'));
});

// 3F 金融辦公室量序看板（2026-12-14）：一句話重點、匯出只用真實紀錄、私人班不帶細節、大樓有接上
test('量序看板：gist 抽重點、匯出不漏私人資料、大樓掛上看板與對話', async () => {
  const { gist } = await import('../tools/finance/qd-gist.mjs');
  assert.equal(gist('version', '- origin/main：002197f｜本機：002197f｜已是最新'), '量序 002197f，已是最新');
  assert.match(gist('vp', JSON.stringify({ ready: true, date: '2026-12-11', volumeRatio: 0.4, position: 0.68, hits: [], verdict: '沒有符合的量價口訣' })), /12\/11 量比 0\.4.*沒有符合/);
  assert.match(gist('structure', JSON.stringify({ '命中': [{ label: 'W 底・雙底', date: '2026-12-03', state: 'confirmed' }] })), /12\/03 W 底・雙底（已確認）/);
  assert.equal(gist('risk', '"result": { "status": "待核", "r": null }'), '風險試算：待核');
  assert.equal(gist('pack', 'not json'), '');
  const { mkdtempSync, mkdirSync, writeFileSync, readFileSync } = await import('node:fs');
  const { tmpdir } = await import('node:os'); const { join } = await import('node:path'); const { spawnSync } = await import('node:child_process');
  const qd = mkdtempSync(join(tmpdir(), 'qdp-')); mkdirSync(join(qd, 'finance-office-private', '量序作業紀錄'), { recursive: true });
  const day = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
  writeFileSync(join(qd, 'finance-office-private', '量序作業紀錄', `${day}.jsonl`), JSON.stringify({ tw: '19:10', role: 'fin-chart', name: '刻線師', session: `${day}-1907-six-price`, cmd: 'levels', args: ['2603', '--pos', '256'], qd: 'abc1234', exit: 0, summary: '成本 256 停損 231.5', gist: '成本 256' }) + '\n');
  const r = spawnSync(process.execPath, ['tools/finance/qd-office-export.mjs', '--days', '3'], { encoding: 'utf8', env: { ...process.env, QUANTDESK_DIR: qd } });
  assert.equal(r.status, 0, r.stderr);
  const js = readFileSync('dashboard/data/quant-ops.js', 'utf8');
  assert.ok(!/成本 256|--pos/.test(js), '私人班的價位、成本不能進公開看板');
  const Q = JSON.parse(js.slice(js.indexOf('=') + 1).trim().replace(/;$/, ''));
  const p = Q.calls.find((c) => c.session === `${day}-1907-six-price`); assert.equal(p.args, '私人班');
  assert.ok(Q.roster.length >= 11 && Q.schedule.length >= 12);
  spawnSync(process.execPath, ['tools/finance/qd-office-export.mjs'], { encoding: 'utf8' });   // 還原成只含 repo 內紀錄的版本
  const html = readFileSync('dashboard/office3d.html', 'utf8').replace(/(\.js)\?v=[^"]+/g, '$1');
  assert.ok(html.indexOf('realism/3f-quantdesk.js') > 0 && html.indexOf('data/quant-ops.js') < html.indexOf('office3d.js"'));
  assert.match(readFileSync('dashboard/openworld.js', 'utf8'), /QUANT_DESK_3F\.talk\(d\.role\.id\)/);
});
