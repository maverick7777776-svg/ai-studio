#!/usr/bin/env node
// 量序作業台：金融辦公室的角色「自己」操作量序 QuantDesk 的唯一入口（2026-12-08，Quan：「做」）。
//
// 為什麼要有這一層：
//   量序是 GPT 設計、GPT 與工作室共用的量化交易核心軟體。以前只有投研會議「先替角色抓好資料包」，
//   角色本人從來沒有開過量序。這個作業台讓每位角色依自己的專長與判斷決定要開哪個功能，
//   而且每一次呼叫都留紀錄（誰、何時、哪個功能、量序哪個版本、結果摘要），事後查得到角色真的有用。
//
// 用法（在 ai-studio 根目錄；--role 或環境變數 QD_ROLE 指定是哪位角色在操作）：
//   node tools/finance/qd-role.mjs --role fin-chart menu              我能用哪些功能（依角色專長排序）
//   node tools/finance/qd-role.mjs --role fin-watch version           核對量序最新版（fetch、落後就 ff 更新、列 GPT 新提交）
//   node tools/finance/qd-role.mjs --role fin-research pack 2603      量序資料包摘要（加 --full 印完整 JSON）
//   node tools/finance/qd-role.mjs --role fin-chart levels 2603       刻線師關卡圖（八種關卡；不帶任何人的成本）
//   node tools/finance/qd-role.mjs --role fin-chief scan 2603         全面檢查 16 層＋法則總庫＋型態適配（同日有結果就重用）
//   node tools/finance/qd-role.mjs --role fin-chart structure 2603    量序 structure-scan 型態結構（頭肩、W 底、杯柄…）
//   node tools/finance/qd-role.mjs --role fin-chart patterns 2603     量序 K 線型態（含前後文）
//   node tools/finance/qd-role.mjs --role fin-watch vp 2603           量序量價口訣檢核（附回測證據等級）
//   node tools/finance/qd-role.mjs --role finance risk --entry 100 --stop 95 --target 115 --shares 1000 [--pool 短期現股]
//                                                                     量序 calculateRisk 費後 R、淨損、淨利
//   node tools/finance/qd-role.mjs --role legal rules 3.3             量序 v7.1 規則手冊
//   node tools/finance/qd-role.mjs --role analyst fund 2603 2609      財務體質篩（Z''、F-score…；要先 --fetch 過）
//   node tools/finance/qd-role.mjs --role verifier verify             量序自己的測試、驗收、期交所結算核對（約 3～8 分鐘）
//   node tools/finance/qd-role.mjs log [--date 2026-12-08] [--session X] [--md]   看呼叫紀錄
//   node tools/finance/qd-role.mjs roster                                       哪些角色已接上量序、今天各開了幾次
//
// 規則：
//   1. 每個工作階段第一次操作前，自動先跑 version（Quan 12/07：每次操作量化平台前先核對最新版）；60 分鐘內核對過就沿用。
//   2. 只讀量序，不改 GPT 的程式；version 只在量序工作區乾淨、可 fast-forward 時更新。
//   3. 不帶、不記任何人的持股成本：levels 不接受 --pos；risk 在公開紀錄裡遮蔽價位參數。
//      QD_PRIVATE=1 時紀錄改寫進 quantdesk-private/finance-office-private/量序作業紀錄/（排程算六價表用）。
//   4. 紀錄：memory/finance-office/量序作業紀錄/<日期>.jsonl（公開）；完整輸出放 .cache/qd-role/out/（不進 repo）。
// 紅線：只研究，不送委託，不部署量序正式站。
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gist as qdGist } from './qd-gist.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 && argv[i + 1] !== undefined ? argv[i + 1] : d; };
const has = (k) => argv.includes(k);
const VALUE_FLAGS = new Set(['--role', '--session', '--date', '--entry', '--stop', '--target', '--shares', '--pool', '--account', '--budget', '--fee', '--tax', '--slippage', '--months', '--top', '--out']);
const positional = argv.filter((a, i) => !a.startsWith('--') && !VALUE_FLAGS.has(argv[i - 1]));
const cmd = positional[0];
const codes = positional.slice(1).filter((a) => /^\d{4,6}[A-Z]?$/.test(a));
const tw = () => new Date(Date.now() + 8 * 3600e3);
const TODAY = opt('--date', tw().toISOString().slice(0, 10));
const QD = process.env.QUANTDESK_DIR ? path.resolve(process.env.QUANTDESK_DIR) : path.join(ROOT, '..', 'quantdesk-private');
const PRIVATE = process.env.QD_PRIVATE === '1';
const CACHE = path.join(ROOT, '.cache', 'qd-role');
const LOGDIR = PRIVATE ? path.join(QD, 'finance-office-private', '量序作業紀錄') : path.join(ROOT, 'memory', 'finance-office', '量序作業紀錄');
const ROLE = opt('--role', process.env.QD_ROLE || '');
const SESSION = opt('--session', process.env.QD_SESSION || `${TODAY}-手動`);
const readJ = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; } };
fs.mkdirSync(path.join(CACHE, 'out'), { recursive: true });

// ---------- 角色 ----------
const roles = Object.fromEntries(fs.readdirSync(path.join(ROOT, 'roles')).filter((f) => f.endsWith('.json'))
  .map((f) => readJ(path.join(ROOT, 'roles', f), null)).filter((r) => r?.id).map((r) => [r.id, r]));
const connected = Object.values(roles).filter((r) => r.quantdesk);

// 功能目錄：每項寫「做什麼」與「適合什麼樣的問題」，角色看完自己決定用哪個
export const MENU = {
  version: { what: '核對量序最新版：fetch、落後就 fast-forward、列出 GPT 的新提交與新檔案', heavy: false },
  pack: { what: '量序資料包：日 K、公司、月營收、財報、估值、三大法人、融資券、股利、公告（每項附官方出處）', heavy: false },
  levels: { what: '刻線師關卡圖：八種關卡（壓力、支撐、突破確認…）與算法（不帶任何人的成本）', heavy: true },
  scan: { what: '全面檢查：16 層（基本、估值、技術、法則總庫、型態、籌碼、波段、規則、制度、事件、產業、大盤、總經、消息、治理、風險）＋指標適配', heavy: true },
  structure: { what: '量序 structure-scan：頭肩、W 底、M 頭、杯柄、圓底等結構與其關卡、後續追蹤', heavy: false },
  patterns: { what: '量序 K 線型態（含前後文：在高檔還是低檔、前 20 根的位置）', heavy: false },
  vp: { what: '量序量價口訣 18 條檢核：今天符合哪幾條、2017–2026 回測說什麼（資料支持／不支持／相反）', heavy: false },
  risk: { what: '量序 calculateRisk：給進場、停損、目標、股數，算費後 R、淨損、淨利（手續費、稅、價階都照量序）', heavy: false },
  rules: { what: '量序 v7.1 規則手冊（可用條號或關鍵字篩，例：3.3、短期、R）', heavy: false },
  fund: { what: '財務體質篩：Altman Z\'\'、神奇公式、Graham、Piotroski F-score、月營收驚喜、法人連買', heavy: true },
  verify: { what: '量序自己的測試＋驗收＋期交所結算核對（確認量序本身沒壞）', heavy: true },
};

function die(msg, code = 2) { console.error(`[量序作業台] ${msg}`); process.exit(code); }
const short = (s, n = 400) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, n);

// ---------- 紀錄 ----------
function record(entry) {
  fs.mkdirSync(LOGDIR, { recursive: true });
  fs.appendFileSync(path.join(LOGDIR, `${TODAY}.jsonl`), JSON.stringify(entry) + '\n');
}
function qdHead() {
  const r = spawnSync('git', ['-C', QD, 'log', '-1', '--format=%h|%cs|%an|%s'], { encoding: 'utf8' });
  const [sha, date, author, subject] = (r.stdout || '').trim().split('|');
  return sha ? { sha, date, author, subject: short(subject, 80) } : null;
}

// ---------- 版本核對 ----------
const VSTATE = path.join(CACHE, 'version.json');
function versionCheck() {
  if (!fs.existsSync(path.join(QD, '.git'))) {
    const c = spawnSync('git', ['clone', '-q', 'https://github.com/maverick7777776-svg/quantdesk-private.git', QD], { encoding: 'utf8' });
    if (c.status !== 0) return { ok: false, text: `量序不在 ${QD}，clone 也失敗：${short(c.stderr, 200)}` };
  }
  const before = qdHead();
  const f = spawnSync('git', ['-C', QD, 'fetch', '-q', 'origin', 'main'], { encoding: 'utf8', timeout: 120e3 });
  const remote = spawnSync('git', ['-C', QD, 'rev-parse', '--short', 'origin/main'], { encoding: 'utf8' }).stdout.trim();
  const local = spawnSync('git', ['-C', QD, 'rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).stdout.trim();
  const behind = Number(spawnSync('git', ['-C', QD, 'rev-list', '--count', 'HEAD..origin/main'], { encoding: 'utf8' }).stdout.trim() || 0);
  const dirty = spawnSync('git', ['-C', QD, 'status', '--porcelain', '--untracked-files=no'], { encoding: 'utf8' }).stdout.trim();
  let updated = false;
  if (behind > 0 && !dirty) updated = spawnSync('git', ['-C', QD, 'merge', '-q', '--ff-only', 'origin/main'], { encoding: 'utf8' }).status === 0;
  const prev = readJ(VSTATE, {});
  const since = prev.remote && prev.remote !== remote ? `${prev.remote}..origin/main` : 'origin/main~8..origin/main';
  const log = spawnSync('git', ['-C', QD, 'log', '--format=%h %cs %an：%s', since], { encoding: 'utf8' }).stdout.trim().split('\n').filter(Boolean).slice(0, 12);
  const gpt = spawnSync('git', ['-C', QD, 'log', '-1', '--author=QuantDesk', '--format=%h %cs %s', 'origin/main'], { encoding: 'utf8' }).stdout.trim();
  const after = qdHead();
  const state = { checkedAt: new Date().toISOString(), local: after?.sha || local, remote, behindBefore: behind, updated, fetchOk: f.status === 0, gptLatest: gpt };
  fs.writeFileSync(VSTATE, JSON.stringify(state, null, 1));
  const sharedNote = '/mnt/project-files/ai-studio/finance/量化平台/最新版本.md';
  const note = fs.existsSync(sharedNote) ? fs.readFileSync(sharedNote, 'utf8').split('\n').slice(0, 25).join('\n') : null;
  const lines = [
    `量序版本核對 ${tw().toISOString().slice(0, 16).replace('T', ' ')}（臺灣）`,
    `- origin/main：${remote}｜本機：${state.local}${behind ? `｜原本落後 ${behind} 個提交，${updated ? '已 fast-forward 更新' : dirty ? '量序工作區有未提交修改，沒有自動更新（不覆蓋）' : '更新失敗'}` : '｜已是最新'}${f.status === 0 ? '' : '｜fetch 失敗，用本機版本（標「版本待核」）'}`,
    `- GPT（QuantDesk）最近一次提交：${gpt || '查不到'}`,
    `- 最近提交（${since}）：`, ...log.map((l) => `  - ${l}`),
    note ? `- 06:43 盤前核對紀錄（最新版本.md 前 25 行）：\n${note.split('\n').map((l) => '  ' + l).join('\n')}` : '- 06:43 盤前核對紀錄：這台機器沒有（雲端共用資料夾不在），以上面的 git 結果為準',
  ];
  return { ok: f.status === 0, text: lines.join('\n'), state, before };
}
function ensureFresh() {
  const s = readJ(VSTATE, null);
  if (s && Date.now() - Date.parse(s.checkedAt) < 60 * 60e3 && fs.existsSync(path.join(QD, '.git'))) return null;
  const t0 = Date.now();
  const v = versionCheck();
  record({ at: new Date().toISOString(), tw: tw().toISOString().slice(11, 16), role: ROLE, name: roles[ROLE]?.name || ROLE, session: SESSION, cmd: 'version', args: [], auto: true, qd: v.state?.local || null, exit: v.ok ? 0 : 1, ms: Date.now() - t0, summary: short(v.text, 300), gist: qdGist('version', v.text) });
  return v;
}

// ---------- 執行工具 ----------
const env = { ...process.env, QUANTDESK_DIR: QD };
function node(file, args, timeout = 1500e3) {
  return spawnSync(process.execPath, [path.join(ROOT, 'tools', 'finance', file), ...args], { encoding: 'utf8', env, timeout, maxBuffer: 64 << 20 });
}
function cached(key, make) {
  const f = path.join(CACHE, 'day', TODAY, key);
  if (fs.existsSync(f) && !has('--fresh')) return { text: fs.readFileSync(f, 'utf8'), cache: true, status: 0 };
  // 會議裡好幾位角色可能同時要同一檔的全面檢查：別人正在跑就等他跑完共用，不重複打官方網站
  const lock = `${f}.lock`;
  fs.mkdirSync(path.dirname(f), { recursive: true });
  for (let i = 0; fs.existsSync(lock) && Date.now() - fs.statSync(lock).mtimeMs < 40 * 60e3 && i < 480; i++) {
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 5000);
    if (fs.existsSync(f)) return { text: fs.readFileSync(f, 'utf8'), cache: true, status: 0 };
  }
  fs.writeFileSync(lock, `${ROLE} ${new Date().toISOString()}`);
  try {
    const r = make();
    if (r.status === 0 && r.text) fs.writeFileSync(f, r.text);
    return { ...r, cache: false };
  } finally { fs.rmSync(lock, { force: true }); }
}
async function candles(code) {
  // 經量序本機研究站取完整日 K（pack 會順便把研究站開起來）
  const p = node('quantdesk.mjs', ['pack', code, '--json'], 600e3);
  if (p.status !== 0) throw new Error(short(p.stderr, 200) || '量序資料包失敗');
  const port = process.env.QUANTDESK_PORT || 3010;
  try {
    const j = await (await fetch(`http://127.0.0.1:${port}/api/candle-history?symbol=${code}`, { signal: AbortSignal.timeout(120e3) })).json();
    if (Array.isArray(j?.rows) && j.rows.length) return { rows: j.rows, through: j.dataThrough, pack: JSON.parse(p.stdout) };
  } catch { /* 退回資料包的 60 根 */ }
  const pk = JSON.parse(p.stdout);
  return { rows: pk.daily.rows, through: pk.dataThrough, pack: pk };
}
const qdImport = (f) => import(pathToFileURL(path.join(QD, f)).href);

async function run() {
  switch (cmd) {
    case 'version': { const v = versionCheck(); return { status: v.ok ? 0 : 1, text: v.text }; }
    case 'pack': {
      if (!codes[0]) die('用法：pack 代號');
      const r = node('quantdesk.mjs', ['pack', codes[0], '--json'], 600e3);
      if (r.status !== 0) return { status: r.status, text: r.stderr };
      const p = JSON.parse(r.stdout);
      if (has('--full')) return { status: 0, text: JSON.stringify(p, null, 1) };
      const last = p.daily.rows.at(-1); const prev = p.daily.rows.at(-2);
      const pick = (x, n) => (Array.isArray(x) ? [...x].sort((a, b) => String(b.date || '').localeCompare(String(a.date || ''))).slice(0, n) : x); // 新到舊
      const out = {
        代號: p.code, 市場: p.market, 資料到: p.dataThrough,
        最新日K: last, 前一日收: prev?.close, 漲跌: last && prev ? +(last.close - prev.close).toFixed(2) : null,
        近20日高: Math.max(...p.daily.rows.slice(-20).map((r) => r.high)), 近20日低: Math.min(...p.daily.rows.slice(-20).map((r) => r.low)),
        月營收: pick(p.revenue, 1), 財報: pick(p.earnings, 1), 估值: pick(p.valuation, 1),
        三大法人近5日: pick(p.institutional, 5), 融資券近5日: pick(p.marginTrading, 5), 股利: pick(p.dividend, 2), 公告: pick(p.news, 3),
        出處: p.sources, 注意: p.note,
      };
      return { status: 0, text: JSON.stringify(out, null, 1) };
    }
    case 'levels': {
      if (has('--pos')) die('levels 不接受 --pos：作業台不帶任何人的成本（成本試算只在私人排程做）');
      if (!codes[0]) die('用法：levels 代號');
      return cached(`levels-${codes[0]}.md`, () => {
        const dir = path.join(CACHE, 'levels', TODAY);
        const r = node('levels.mjs', [codes[0], '--out', dir]);
        const f = fs.existsSync(dir) ? fs.readdirSync(dir).filter((x) => x.startsWith(codes[0]) && x.endsWith('.md')).map((x) => path.join(dir, x))[0] : null;
        return { status: f ? 0 : (r.status || 1), text: f ? fs.readFileSync(f, 'utf8') : short(r.stderr, 600) };
      });
    }
    case 'scan': {
      if (!codes.length) die('用法：scan 代號 [代號…]');
      const parts = codes.map((c) => cached(`scan-${c}.md`, () => {
        const dir = path.join(CACHE, 'scan', TODAY);
        const r = node('stock-scan.mjs', [c, '--out', dir], 1800e3);
        const f = fs.existsSync(dir) ? fs.readdirSync(dir).filter((x) => x.startsWith(c + '-') && x.endsWith('.md')).map((x) => path.join(dir, x))[0] : null;
        return { status: f ? 0 : (r.status || 1), text: f ? fs.readFileSync(f, 'utf8') : short(r.stderr, 600) };
      }));
      return { status: Math.max(...parts.map((x) => x.status || 0)), text: parts.map((x) => x.text).join('\n\n---\n\n'), cache: parts.every((x) => x.cache) };
    }
    case 'structure': {
      if (!codes[0]) die('用法：structure 代號');
      const { rows, through } = await candles(codes[0]);
      const m = await qdImport('structure-scan.js');
      const s = m.scanStructures(rows.map((r) => ({ ...r, time: r.date })), { period: 'D' });
      const hits = (s.hits || []).slice(-8).map((h) => ({ ...h, levels: (() => { try { return m.structureLevels(h, rows); } catch { return null; } })() }));
      return { status: 0, text: JSON.stringify({ 代號: codes[0], 資料到: through, 版本: s.version, 掃描K棒: s.scanned, 原因: s.reason, 命中: hits, 涵蓋型態: s.coverage }, null, 1) };
    }
    case 'patterns': {
      if (!codes[0]) die('用法：patterns 代號');
      const { rows, through } = await candles(codes[0]);
      const m = await qdImport('candle-patterns.js');
      const hits = m.contextualPatternHits(rows).slice(-10).map((h) => ({ ...h, 說明: (() => { try { return m.patternExplanation(h); } catch { return null; } })() }));
      return { status: 0, text: JSON.stringify({ 代號: codes[0], 資料到: through, K棒數: rows.length, 最近型態: hits }, null, 1) };
    }
    case 'vp': {
      if (!codes[0]) die('用法：vp 代號');
      const { rows, through } = await candles(codes[0]);
      const m = await qdImport('volume-price-signals.js');
      const s = m.volumePriceSignals(rows);
      return { status: 0, text: JSON.stringify({ 代號: codes[0], 資料到: through, K棒數: rows.length, ...s, 證據說明: '回測：217 檔 2017–2026，樣本內 2017–2021、樣本外 2022–2026；verdict＝資料支持／不支持／相反' }, null, 1) };
    }
    case 'risk': {
      const a = ['risk', ...['--entry', '--stop', '--target', '--shares', '--pool', '--account', '--budget', '--fee', '--tax', '--slippage'].flatMap((k) => (opt(k) !== undefined ? [k, opt(k)] : []))];
      const r = node('quantdesk.mjs', a, 120e3);
      return { status: r.status, text: r.status === 0 ? r.stdout : r.stderr };
    }
    case 'rules': {
      const r = node('quantdesk.mjs', ['rules', ...(positional[1] ? [positional[1]] : [])], 60e3);
      return { status: r.status, text: r.stdout || r.stderr };
    }
    case 'fund': {
      const a = [path.join(ROOT, 'tools', 'finance', 'fund-screen.py'), ...(has('--fetch') ? ['--fetch'] : []), ...codes, ...(opt('--top') ? ['--top', opt('--top')] : [])];
      const r = spawnSync('python3', ['-I', ...a], { encoding: 'utf8', env, timeout: 1800e3, maxBuffer: 64 << 20 });
      return { status: r.status, text: (r.stdout || '') + (r.status ? '\n' + short(r.stderr, 800) : '') };
    }
    case 'verify': {
      const r = node('quantdesk.mjs', ['verify'], 1500e3);
      return { status: r.status, text: `${r.stderr || ''}\n${r.status === 0 ? '量序測試、驗收、期交所結算核對：全部通過' : '有失敗項目，見上'}` };
    }
    default: die(`沒有「${cmd}」這個功能。可用：${Object.keys(MENU).join('、')}、menu、log`);
  }
}

// ---------- 主流程 ----------
if (cmd === 'log') {
  const f = path.join(LOGDIR, `${TODAY}.jsonl`);
  const rows = fs.existsSync(f) ? fs.readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)) : [];
  const sel = rows.filter((r) => !opt('--session') || r.session === opt('--session'));
  if (has('--md')) console.log(['| 時間 | 角色 | 功能 | 對象 | 量序版本 | 結果 | 耗時 | 摘要 |', '|---|---|---|---|---|---|---|---|',
    ...sel.map((r) => `| ${r.tw} | ${r.name} | ${r.cmd}${r.auto ? '（自動）' : ''} | ${(r.args || []).join(' ')} | ${r.qd || '—'} | ${r.exit === 0 ? '成功' : '失敗'}${r.cache ? '（同日結果重用）' : ''} | ${Math.round(r.ms / 1000)} 秒 | ${String(r.summary || '').replace(/\|/g, '／').slice(0, 120)} |`)].join('\n'));
  else console.log(JSON.stringify(sel, null, 1));
  process.exit(0);
}
if (cmd === 'roster') {
  const f = path.join(LOGDIR, `${TODAY}.jsonl`);
  const rows = fs.existsSync(f) ? fs.readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)) : [];
  console.log(`已接上量序的角色（${connected.length} 位）｜${TODAY} 呼叫次數（不含自動版本核對）`);
  for (const r of connected) { const mine = rows.filter((x) => x.role === r.id && !x.auto); console.log(`- ${r.name}（${r.id}，${r.post}）：${mine.length} 次${mine.length ? `｜${[...new Set(mine.map((x) => x.cmd))].join('、')}` : ''}｜常用 ${r.quantdesk.reach.join('、')}`); }
  const fin = Object.values(roles).filter((r) => !r.quantdesk && (r.department === 'fin' || /金融|投資|交易|風控/.test(`${r.post}${r.department}`)));
  console.log(fin.length ? `還沒接上的金融相關角色：${fin.map((r) => r.name).join('、')}` : '金融相關角色都已接上。');
  process.exit(0);
}
if (cmd === 'menu' || !cmd) {
  const r = roles[ROLE];
  const reach = r?.quantdesk?.reach || [];
  const order = [...reach, ...Object.keys(MENU).filter((k) => !reach.includes(k))];
  console.log(`量序作業台${r ? `｜${r.name}（${r.post}）` : ''}\n${r?.quantdesk?.lens ? `你用量序的角度：${r.quantdesk.lens}\n` : ''}`);
  for (const k of order) console.log(`- ${k}${reach.includes(k) ? '（你常用）' : ''}：${MENU[k].what}${MENU[k].heavy ? '［較久］' : ''}`);
  console.log('\n指令：node tools/finance/qd-role.mjs --role <你的 id> <功能> [代號]；每次呼叫都會記錄。');
  process.exit(0);
}
if (!ROLE) die('要指定是誰在操作：--role <角色 id> 或環境變數 QD_ROLE');
if (!roles[ROLE]) die(`名冊裡沒有 ${ROLE}`);
if (!roles[ROLE].quantdesk) die(`${roles[ROLE].name} 還沒接上量序（roles/${ROLE}.json 沒有 quantdesk 欄位）。已接上：${connected.map((r) => r.name).join('、')}`);
if (!MENU[cmd]) die(`沒有「${cmd}」這個功能。可用：${Object.keys(MENU).join('、')}、menu、log`);

const pre = cmd === 'version' ? null : ensureFresh();
if (pre) console.log(`（先核對量序最新版）\n${pre.text}\n`);
const t0 = Date.now();
let res;
try { res = await run(); } catch (e) { res = { status: 1, text: `失敗：${e.message}` }; }
const text = String(res.text || '');
const outFile = path.join(CACHE, 'out', `${TODAY}-${Date.now()}-${ROLE}-${cmd}.txt`);
fs.writeFileSync(outFile, text);
const head = qdHead();
const publicArgs = cmd === 'risk' && !PRIVATE ? ['（價位參數只留在本機）'] : positional.slice(1);
const summary = cmd === 'risk' && !PRIVATE ? short(text.match(/"result":\s*\{[^}]*\}/)?.[0] || text, 200) : short(text, 300);
record({
  at: new Date().toISOString(), tw: tw().toISOString().slice(11, 16), role: ROLE, name: roles[ROLE].name, session: SESSION,
  cmd, args: publicArgs, qd: head?.sha || null, exit: res.status ?? 0, cache: !!res.cache, ms: Date.now() - t0,
  bytes: Buffer.byteLength(text), sha: crypto.createHash('sha1').update(text).digest('hex').slice(0, 10), summary,
  gist: PRIVATE ? '' : qdGist(cmd, text),
});
const MAX = Number(process.env.QD_MAX_CHARS || 14000);
console.log(text.length > MAX ? `${text.slice(0, MAX)}\n…（輸出過長已截斷，全文在 ${path.relative(ROOT, outFile)}）` : text);
console.log(`\n［量序呼叫已記錄｜${roles[ROLE].name}｜${cmd}｜量序 ${head?.sha || '版本待核'}｜${res.cache ? '同日結果重用｜' : ''}${Math.round((Date.now() - t0) / 1000)} 秒］`);
process.exit(res.status ?? 0);
