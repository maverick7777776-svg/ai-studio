#!/usr/bin/env node
// 量序 QuantDesk 橋接：金融辦公室把 GPT 設計的量化交易平台當「核心軟體」用。
//
// 量序本體在私人 repo maverick7777776-svg/quantdesk-private（GPT 與工作室共用），本工具只讀它：
//   不推送、不改量序程式；本機資料放在工作室 .cache/quantdesk-data（不進 repo）。
//   實盤帳務、成交、庫存不在 GitHub 版量序裡（留在量序正式站），本工具也不讀寫任何人的持股成本。
//
// 用法（在 ai-studio 根目錄）：
//   node tools/finance/quantdesk.mjs where                 量序位置、版本、Node 版本是否夠
//   node tools/finance/quantdesk.mjs sync                  取得或更新量序（git clone / pull --ff-only，只讀）
//   node tools/finance/quantdesk.mjs serve [--port 3010]   啟動本機研究站（公開行情，無實盤帳），常駐
//   node tools/finance/quantdesk.mjs open  [--port 3010]   啟動（若沒開）並用瀏覽器打開，開電腦後一鍵進入
//   node tools/finance/quantdesk.mjs demo                  量序的合成驗收站（npm run preview:claude）
//   node tools/finance/quantdesk.mjs rules [關鍵字]         印出 v7.1 規則手冊（可用 3.1、短期、R 等篩選）
//   node tools/finance/quantdesk.mjs pack 2603 [--json]    角色用資料包：日 K、法人、融資券、營收、財報、估值（上市上櫃都支援）
//   node tools/finance/quantdesk.mjs risk --entry 100 --stop 99 --target 105.5 --shares 1000 [--pool 短期現股]
//                                                          用量序本身的 calculateRisk 算費後 R（不另寫一套公式）
//   node tools/finance/quantdesk.mjs verify                跑量序自己的測試、驗收、期交所結算核對
//
// 量序位置（只連接、不搬檔案）：QUANTDESK_DIR 或 STUDIO_PATH_QUANTDESK > studio.local.json 的 projects.quantdesk > ai-studio 旁邊的 ../quantdesk-private。
// 紅線：只研究，不送委託（量序本身也沒有券商下單介面）。
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolveProjectPath } from '../lib/core.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const project = JSON.parse(fs.readFileSync(path.join(ROOT, 'projects', 'quantdesk', 'project.json'), 'utf8'));
const QD = process.env.QUANTDESK_DIR ? path.resolve(process.env.QUANTDESK_DIR) : (resolveProjectPath(project) || path.join(ROOT, '..', 'quantdesk-private'));
const REPO = 'https://github.com/maverick7777776-svg/quantdesk-private.git';
const DATA = path.join(ROOT, '.cache', 'quantdesk-data');
const argv = process.argv.slice(2);
const cmd = argv[0];
const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const has = (k) => argv.includes(k);
const PORT = Number(opt('--port', process.env.QUANTDESK_PORT || 3010));
const BASE = `http://127.0.0.1:${PORT}`;
const log = (...a) => console.error('[量序]', ...a);
const isWin = process.platform === 'win32';

function need() {
  if (!fs.existsSync(path.join(QD, 'server.js'))) { log(`找不到量序：${QD}。先跑 node tools/finance/quantdesk.mjs sync，或設 QUANTDESK_DIR。`); process.exit(2); }
  const [major, minor] = process.versions.node.split('.').map(Number);
  if (major < 22 || (major === 22 && minor < 5)) { log(`量序需要 Node 24（至少 22.5 才有內建 SQLite；目前 ${process.versions.node}）。`); process.exit(2); }
  if (major < 24 && !need.warned) { need.warned = true; log(`提醒：量序官方要求 Node 24，目前 ${process.versions.node} 可跑但 SQLite 屬實驗功能。`); }
}
const run = (bin, args, o = {}) => spawnSync(bin, args, { stdio: 'inherit', cwd: QD, shell: isWin, ...o });
function deps() { if (!fs.existsSync(path.join(QD, 'node_modules'))) run('npm', ['ci'], { stdio: [0, 2, 2] }); } // npm 訊息走 stderr，避免第一次啟動時污染 --json 輸出

function portOpen() {
  return new Promise((ok) => { const s = net.connect(PORT, '127.0.0.1'); s.once('connect', () => { s.end(); ok(true); }); s.once('error', () => ok(false)); });
}
function serverEnv() {
  return { ...process.env, MODE: 'private', DATA_DIR: DATA, HOST: '127.0.0.1', PORT: String(PORT), MARKET_REVIEW_BACKGROUND: process.env.MARKET_REVIEW_BACKGROUND || 'off' };
}
async function ensureServer({ detach = true } = {}) {
  need();
  if (await portOpen()) return true;
  fs.mkdirSync(DATA, { recursive: true, mode: 0o700 });
  deps();
  const env = serverEnv();
  spawnSync(process.execPath, ['server.js', '--migrate'], { cwd: QD, env, stdio: 'ignore' });
  const child = spawn(process.execPath, ['server.js'], { cwd: QD, env, detached: detach, stdio: 'ignore', windowsHide: true });
  if (detach) child.unref();
  for (let i = 0; i < 40; i++) { await new Promise((r) => setTimeout(r, 500)); if (await portOpen()) return true; }
  log('量序沒有在 20 秒內啟動。'); return false;
}
async function api(p) {
  for (let i = 0; i < 3; i++) {
    try { const r = await fetch(BASE + p, { signal: AbortSignal.timeout(120e3) }); const j = await r.json(); return j; }
    catch (e) { if (i === 2) return { error: String(e.message || e) }; await new Promise((r) => setTimeout(r, 2000)); }
  }
}

async function pack(code) {
  await ensureServer();
  // 櫃買晚間常逾時：日 K 回「來源故障」時隔幾秒再試，最多 3 次（格式錯、樣本不足不重試）。
  let candles;
  for (let i = 0; i < 3; i++) {
    candles = await api(`/api/candle-history?symbol=${code}`);
    if (candles?.state !== 'source-unavailable' || i === 2) break;
    await new Promise((r) => setTimeout(r, 4000));
  }
  const rows = Array.isArray(candles?.rows) ? candles.rows : [];
  const market = candles?.market === 'tpex' ? 'tpex' : 'twse';
  const dates = rows.slice(-10).map((r) => r.date).join(',');
  const tab = (t, withDates) => api(`/api/equity-research?symbol=${code}&tab=${t}&market=${market}${withDates ? `&dates=${dates}` : ''}`);
  const [company, revenue, earnings, valuation, inst, margin, dividend, news] = await Promise.all([
    tab('company'), tab('revenue'), tab('earnings'), tab('valuation'), tab('inst', true), tab('margin', true), tab('dividend'), tab('news'),
  ]);
  const ready = (x) => (x?.status === 'ready' ? x.rows : { status: x?.status || 'error', error: x?.error });
  // 櫃買逐日查詢逾時會被量序靜默略過（仍回 ready）：法人／融資券最後一天比日 K 舊就標出來，不當成完整資料。
  const through = candles?.dataThrough || null;
  const warnings = [];
  for (const [k, x] of [['institutional', inst], ['marginTrading', margin]]) {
    const last = x?.status === 'ready' && Array.isArray(x.rows) ? x.rows.at(-1)?.date : null;
    if (through && last && last < through) warnings.push(`${k} 最新只到 ${last}（日 K 到 ${through}），缺最新日，待核或重跑`);
  }
  return {
    warnings,
    code, market: !rows.length ? '待核（日 K 抓取失敗，上市／上櫃未確認）' : market === 'tpex' ? '上櫃' : '上市',
    dailyError: rows.length ? undefined : (candles?.error || 'no rows'), tool: '量序 QuantDesk（quantdesk-private）', fetchedAt: new Date().toISOString(),
    dataThrough: candles?.dataThrough || null,
    daily: { source: candles?.url || candles?.source || null, missing: candles?.missing || [], rows: rows.slice(-60) },
    company: ready(company), revenue: ready(revenue), earnings: ready(earnings), valuation: ready(valuation),
    institutional: ready(inst), marginTrading: ready(margin), dividend: ready(dividend), news: ready(news),
    sources: Object.fromEntries(Object.entries({ company, revenue, earnings, valuation, inst, margin, dividend, news }).map(([k, v]) => [k, v?.source || null])),
    note: '量序本機研究站抓的公開資料；每項附官方出處。status 不是 ready 的項目代表官方來源沒資料或暫時抓不到，要標「待核」，不可自行補數字。',
  };
}

function rules(filter) {
  need();
  const list = JSON.parse(fs.readFileSync(path.join(QD, 'public', 'rules-v7.1.json'), 'utf8'));
  return filter ? list.filter((r) => r.id === filter || r.id.startsWith(filter + '.') || `${r.section}${r.text}`.includes(filter)) : list;
}

async function risk() {
  need();
  const wf = await import(pathToFileURL(path.join(QD, 'workflow.js')).href);
  const n = (k, d) => (opt(k) === undefined ? d : Number(opt(k)));
  const shares = n('--shares');
  const plan = {
    entry: n('--entry'), stop: n('--stop'), target: n('--target'), shares,
    direction: '買進', pool: opt('--pool', '短期現股'), account: opt('--account', '待核'), budget: n('--budget'), allocation: n('--allocation'),
    assumptions: { ...wf.assumptions, commission: n('--fee', wf.assumptions.commission), minimum: n('--min-fee', wf.assumptions.minimum), tax: n('--tax', wf.assumptions.tax), slippage: n('--slippage', 0), liquidity: n('--liquidity', Math.max(shares || 0, wf.assumptions.liquidity)) },
  };
  const r = wf.calculateRisk(plan, {});
  return { ruleVersion: wf.ruleVersion, plan, result: { status: r.status, reason: r.reason, r: r.r == null ? null : +r.r.toFixed(2), netLoss: r.netLoss && +r.netLoss.toFixed(0), netProfit: r.netProfit && +r.netProfit.toFixed(0), cost: r.cost && +r.cost.toFixed(0) } };
}

const out = (x) => console.log(has('--json') ? JSON.stringify(x, null, 1) : (typeof x === 'string' ? x : JSON.stringify(x, null, 1)));
switch (cmd) {
  case 'where': {
    const ok = fs.existsSync(path.join(QD, 'server.js'));
    const head = ok ? spawnSync('git', ['-C', QD, 'log', '-1', '--format=%h %cs %s'], { encoding: 'utf8' }).stdout.trim() : null;
    out({ quantdesk: QD, found: ok, commit: head, node: process.versions.node, nodeOk: Number(process.versions.node.split('.')[0]) >= 24, nodeNote: '24 以上為官方要求；22.5 以上可跑', data: DATA, url: BASE });
    break;
  }
  case 'sync': {
    if (!fs.existsSync(path.join(QD, '.git'))) spawnSync('git', ['clone', REPO, QD], { stdio: 'inherit' });
    else spawnSync('git', ['-C', QD, 'pull', '--ff-only'], { stdio: 'inherit' });
    need(); deps(); break;
  }
  case 'serve': { need(); deps(); fs.mkdirSync(DATA, { recursive: true, mode: 0o700 }); spawnSync(process.execPath, ['server.js', '--migrate'], { cwd: QD, env: serverEnv(), stdio: 'inherit' }); run(process.execPath, ['server.js'], { env: serverEnv(), shell: false }); break; }
  case 'open': {
    if (await ensureServer()) {
      const opener = isWin ? ['cmd', ['/c', 'start', '', BASE]] : process.platform === 'darwin' ? ['open', [BASE]] : ['xdg-open', [BASE]];
      spawn(opener[0], opener[1], { detached: true, stdio: 'ignore' }).unref();
      log(`已開 ${BASE}。第一次進入請在「帳號與同步」建立本機帳號（只存在這台電腦）。`);
    }
    break;
  }
  case 'demo': { need(); deps(); run('npm', ['run', 'preview:claude']); break; }
  case 'rules': { const list = rules(argv[1]); if (has('--json')) out(list); else console.log(list.map((r) => `【${r.id}｜${r.section}｜${r.category}】\n${r.text}`).join('\n\n')); break; }
  case 'pack': {
    const code = argv[1];
    if (!/^\d{4,6}[A-Z]?$/.test(code || '')) { log('用法：pack 代號'); process.exit(2); }
    const p = await pack(code);
    if (has('--json')) out(p);
    else {
      const last = p.daily.rows.at(-1);
      console.log(`${code}（${p.market}）資料到 ${p.dataThrough}｜收 ${last?.close}｜日 K ${p.daily.rows.length} 根`);
      for (const k of ['company', 'revenue', 'earnings', 'valuation', 'institutional', 'marginTrading', 'dividend', 'news']) console.log(`  ${k}: ${Array.isArray(p[k]) ? `ready（${p[k].length} 筆）` : `待核（${p[k].status}）`}`);
      for (const w of p.warnings) console.log(`  ⚠ ${w}`);
    }
    process.exit(0);
  }
  case 'risk': out(await risk()); break;
  case 'verify': {
    need(); deps();
    const steps = [['npm', ['test']], ['npm', ['run', 'acceptance']], [process.execPath, ['scripts/verify-taifex-settlements.mjs']]];
    let fail = 0;
    for (const [b, a] of steps) { const r = run(b, a, { stdio: ['ignore', 'ignore', 'inherit'], shell: isWin && b === 'npm' }); log(`${[b === process.execPath ? 'node' : b, ...a].join(' ')}：${r.status === 0 ? '通過' : '失敗'}`); fail += r.status !== 0; }
    process.exit(fail ? 1 : 0);
  }
  default:
    console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').filter((l) => l.startsWith('//')).map((l) => l.slice(3)).join('\n'));
}
