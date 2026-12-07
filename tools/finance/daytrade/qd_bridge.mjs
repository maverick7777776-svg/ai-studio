#!/usr/bin/env node
// 當沖演練 ↔ 量序（quantdesk-private）橋接：選股與每筆交易都「過量化平台」，不另寫一套。
// 只讀量序原始碼、在本機呼叫它的函式，不改量序、不送委託。
//
// stdin JSON：{ picks:[{code, daily:[{date,open,high,low,close,volume}]}], trades:[{id, entry, stop, target, shares}] }
// stdout JSON：{ quantdesk:{dir,commit,ruleVersion,structureVersion}, poolChecks, formalLayers, picks:{code:{signals,structures}}, trades:{id:{status,reason,r,netLoss,netProfit}} }
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..', '..', '..');
const cands = [process.env.QUANTDESK_DIR, process.env.STUDIO_PATH_QUANTDESK, path.join(ROOT, '..', 'quantdesk-private')].filter(Boolean);
const QD = cands.find((d) => fs.existsSync(path.join(d, 'workflow.js')));
if (!QD) { console.log(JSON.stringify({ error: '找不到量序（設 QUANTDESK_DIR）' })); process.exit(0); }
const imp = (f) => import(pathToFileURL(path.join(QD, f)).href);
const [wf, rs, ss] = await Promise.all([imp('workflow.js'), imp('research-signals.js'), imp('structure-scan.js')]);
const input = JSON.parse(fs.readFileSync(0, 'utf8') || '{}');
const commit = spawnSync('git', ['-C', QD, 'log', '-1', '--format=%h %cs'], { encoding: 'utf8' }).stdout.trim();
const DAYTRADE_TAX = Number(input.dayTradeTax ?? 0.0015);
const out = { quantdesk: { dir: path.basename(QD), commit, ruleVersion: wf.ruleVersion }, formalLayers: wf.formalLayers.map((l) => l[0]), poolChecks: null, picks: {}, trades: {} };

// 量序的「當沖」池必查三項（workflow.js poolChecks 未匯出，這裡用 newCandidate 取出它的 gates 名稱）
try {
  const c = wf.newCandidate('0000', '探測', '短期', '觀察', '當沖');
  out.poolChecks = (c.gates || []).map((g) => g.name || g.title || g.id).filter(Boolean);
} catch { out.poolChecks = null; }

for (const p of input.picks || []) {
  const rows = (p.daily || []).map((r) => ({ ...r, time: r.date }));
  const res = { signals: [], structures: [] };
  try {
    const sc = rs.scanResearch(rows, [], { period: 'D' });
    const hits = Array.isArray(sc) ? sc : (sc.hits || []);
    const last = rows.length - 1;
    res.signals = hits.filter((h) => h.index >= last - 2).map((h) => ({ name: h.name, side: h.side, date: h.key, ago: last - h.index }));
  } catch (e) { res.signalsError = String(e.message || e); }
  try {
    const st = ss.scanStructures(rows, { period: 'D' });
    const last = rows.length - 1;
    res.structureVersion = st.version;
    res.structures = (st.hits || []).filter((h) => h.index >= last - 4).map((h) => ({ label: h.label, state: h.state, date: h.date, level: h.level, direction: h.direction, ago: last - h.index }));
    if (st.reason) res.structureNote = st.reason;
  } catch (e) { res.structuresError = String(e.message || e); }
  out.picks[p.code] = res;
}

for (const t of input.trades || []) {
  const plan = { entry: t.entry, stop: t.stop, target: t.target, shares: t.shares, direction: '買進', pool: '當沖', account: '當沖演練', budget: t.budget,
    assumptions: { ...wf.assumptions, tax: DAYTRADE_TAX, commission: Number(input.commission ?? wf.assumptions.commission), liquidity: Math.max(t.liquidity || 0, t.shares) } };
  const r = wf.calculateRisk(plan, input.capital ? { available: input.capital, equity: input.capital, otherRisk: t.otherRisk || 0, reconciled: true } : {});
  out.trades[t.id] = { status: r.status, reason: r.reason, r: r.r == null ? null : +r.r.toFixed(2), netLoss: r.netLoss && Math.round(r.netLoss), netProfit: r.netProfit && Math.round(r.netProfit) };
}
console.log(JSON.stringify(out));
