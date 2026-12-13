#!/usr/bin/env node
// 金融辦公室排程值班：排程觸發時由具名角色接手（2026-12-08，Quan：「排程的動作他們也都要進行」）。
//
// 值班表在 tools/finance/shifts.json：每個排程有一位主責（lead）和組員（team）。
// 流程：組員各自用量序作業（互相看不到）→ 主責讀完組員筆記、自己再查、做判斷 → 寫值班紀錄（含量序呼叫紀錄）。
// 誰用量序哪個功能、用幾次，由角色自己決定；這支程式只負責派班、給簡報、收件、彙整。
//
// 用法（在 ai-studio 根目錄）：
//   node tools/finance/role-shift.mjs list                    全部值班表
//   node tools/finance/role-shift.mjs plan 1907-six-price     今天這班誰值、順序、工作階段代號
//   node tools/finance/role-shift.mjs brief 1907-six-price fin-chart [--context 檔案]   印出該角色的值班簡報（給子代理或自己的工作階段）
//   node tools/finance/role-shift.mjs run 1907-six-price [--context 檔案] [--model sonnet]
//        機器上的 claude 已登入：每位角色各開一個 claude -p 工作階段自動值班；沒登入就結束碼 3，改用 brief＋子代理
//   node tools/finance/role-shift.mjs save 1907-six-price fin-chart 筆記.md   收角色的值班筆記（- 代表從標準輸入讀）
//   node tools/finance/role-shift.mjs close 1907-six-price    彙整值班紀錄＋量序呼叫紀錄，檢查每位值班角色都真的開過量序
//
// 私人班（shifts.json private:true，例如六價表、復盤）：筆記與量序呼叫紀錄寫進 quantdesk-private/finance-office-private/值班/，
// 公開側只留「誰值班、呼叫了幾次哪些功能」，不留價位、成本、股數、金額。
// 紅線：只研究，不送委託，不部署量序正式站。
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const argv = process.argv.slice(2);
const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 && argv[i + 1] !== undefined ? argv[i + 1] : d; };
const pos = argv.filter((a, i) => !a.startsWith('--') && !['--context', '--model', '--date', '--timeout'].includes(argv[i - 1]));
const [cmd, slotId, roleId, file] = pos;
const tw = () => new Date(Date.now() + 8 * 3600e3);
const TODAY = opt('--date', tw().toISOString().slice(0, 10));
const QD = process.env.QUANTDESK_DIR ? path.resolve(process.env.QUANTDESK_DIR) : path.join(ROOT, '..', 'quantdesk-private');
const readJ = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; } };
const SHIFTS = readJ(path.join(ROOT, 'tools', 'finance', 'shifts.json'), { slots: {} }).slots;
const roles = Object.fromEntries(fs.readdirSync(path.join(ROOT, 'roles')).filter((f) => f.endsWith('.json'))
  .map((f) => readJ(path.join(ROOT, 'roles', f), null)).filter((r) => r?.id).map((r) => [r.id, r]));
const nm = (id) => roles[id]?.name || id;
const die = (m, c = 2) => { console.error(`[值班] ${m}`); process.exit(c); };

function slotOf(id) { const s = SHIFTS[id]; if (!s) die(`沒有這個班：${id}。可用：${Object.keys(SHIFTS).join('、')}`); return s; }
const session = (id) => `${TODAY}-${id}`;
const dirOf = (id, s) => (s.private ? path.join(QD, 'finance-office-private', '值班', TODAY, id) : path.join(ROOT, 'memory', 'finance-office', '值班', TODAY, id));
const pubDir = (id) => path.join(ROOT, 'memory', 'finance-office', '值班', TODAY, id);
const logFile = (s) => path.join(s.private ? path.join(QD, 'finance-office-private', '量序作業紀錄') : path.join(ROOT, 'memory', 'finance-office', '量序作業紀錄'), `${TODAY}.jsonl`);
const callsOf = (id, s) => (fs.existsSync(logFile(s)) ? fs.readFileSync(logFile(s), 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)).filter((r) => r.session === session(id)) : []);
const envFor = (id, s, rid) => ({ ...process.env, QD_ROLE: rid, QD_SESSION: session(id), QUANTDESK_DIR: QD, ...(s.private ? { QD_PRIVATE: '1' } : {}) });

function brief(id, rid, { context = '', teamNotes = '' } = {}) {
  const s = slotOf(id); const r = roles[rid];
  if (!r) die(`名冊裡沒有 ${rid}`);
  const promptFile = path.join(ROOT, r.mind?.prompt || `roles/prompts/${rid}.md`);
  const memFile = path.join(ROOT, r.mind?.memory || `memory/roles/${rid}.md`);
  const isLead = s.lead === rid;
  const qdCmd = `${s.private ? 'QD_PRIVATE=1 ' : ''}node tools/finance/qd-role.mjs --role ${rid} --session ${session(id)} <功能> [代號]`;
  return [
    fs.existsSync(promptFile) ? fs.readFileSync(promptFile, 'utf8').trim() : `你是${r.name}（${r.post}）。`,
    '', '## 你的記憶（只有你看得到，最後 25 行）', fs.existsSync(memFile) ? fs.readFileSync(memFile, 'utf8').trim().split('\n').slice(-25).join('\n') : '（空）',
    '', `## 這次的工作：排程值班「${s.title}」（${s.time}，${TODAY}）`,
    `你是這一班的${isLead ? '**主責**：組員已各自交了值班筆記（下面附上），你讀完後自己再查、做出這一班的判斷' : `**組員**：先自己查、自己判斷，你看不到其他組員的結論；主責是${nm(s.lead)}`}。`,
    `這一班要回答的問題：${s.task}`,
    '', '### 一定要真的開量序（金融辦公室的核心軟體）',
    `- 指令（照抄，功能自己選）：\`${qdCmd}\``,
    '- 先跑 `menu` 看你能用什麼。用哪些功能、用幾次、相不相信結果，由你自己的專長與判斷決定；但至少要真的呼叫一次，結論要引用量序結果。',
    '- 作業台會自動先核對量序最新版（GPT 會同時更新量序），並把每次呼叫記進值班紀錄，事後查得到。',
    '- 引用時寫：功能名、資料日期、量序版本（輸出最後一行有）。量序和工作室工具對不上，兩個都列。',
    s.private ? '- 這是私人班：持倉、成本、股數、金額只能寫在你的值班筆記（會存進私人 repo），不可寫進任何公開檔。' : '- 這是公開班：筆記不可出現任何人的持倉、成本、股數、金額。',
    '- 紅線：不送委託、不部署量序正式站；數字沒核對就標「待核對」，不用記憶補。',
    context ? `\n### 排程給你的資料\n${context}` : '',
    teamNotes ? `\n### 組員的值班筆記\n${teamNotes}` : '',
    '', '### 交件格式（Markdown，最後附 json）',
    '1. 我開了量序哪些功能、為什麼選這些（一兩句）', '2. 我看到什麼（每點附功能名、資料日期、量序版本）',
    `3. 我的判斷${isLead ? '（這一班的結論；要回答上面的問題，給排程直接用）' : '（交給主責）'}`, '4. 我存疑或不同意的地方（原文保留，不要被別人說服就刪掉）', '5. 下一班要接著看什麼',
    '```json', JSON.stringify({ say: '一句話（40 字內，你自己的口吻）', verdict: '一句話結論', usedQuantdesk: ['功能 代號'] }), '```',
  ].join('\n');
}

function claudeReady() {
  const r = spawnSync('claude', ['-p', '--model', 'haiku', '--max-turns', '1'], { input: '回一個字：好', encoding: 'utf8', timeout: 90e3 });
  return r.status === 0 && !/Authentication error|not signed in|Invalid API key|hit your .*limit/i.test((r.stdout || '') + (r.stderr || ''));
}
function askRole(id, s, rid, text, model) {
  return new Promise((resolve) => {
    const t0 = Date.now();
    const tools = ['Bash(node tools/finance/qd-role.mjs:*)', 'Bash(QD_PRIVATE=1 node tools/finance/qd-role.mjs:*)', 'Read', 'Grep', 'Glob', 'WebSearch', 'WebFetch'];
    const ch = spawn('claude', ['-p', '--model', model || (roles[rid]?.complexity === 'routine' ? 'sonnet' : 'opus'), '--output-format', 'text', '--allowedTools', tools.join(',')], { cwd: ROOT, env: envFor(id, s, rid), stdio: ['pipe', 'pipe', 'pipe'] });
    let out = ''; let err = '';
    ch.stdout.on('data', (d) => { out += d; }); ch.stderr.on('data', (d) => { err += d; });
    const kill = setTimeout(() => ch.kill('SIGTERM'), Number(opt('--timeout', 1500)) * 1000);
    ch.on('close', (code) => { clearTimeout(kill); console.error(`[值班] ${nm(rid)} 交件（${Math.round((Date.now() - t0) / 1000)} 秒，結束碼 ${code}）`); resolve({ rid, ok: code === 0 && out.trim().length > 50, text: out.trim() || err.slice(-800) }); });
    ch.stdin.end(text);
  });
}

function save(id, rid, text) {
  const s = slotOf(id);
  const d = dirOf(id, s); fs.mkdirSync(d, { recursive: true });
  const f = path.join(d, `${s.lead === rid ? '0-主責' : '1-組員'}-${nm(rid)}.md`);
  fs.writeFileSync(f, `# ${nm(rid)}｜${s.title}｜${TODAY} ${s.time}\n\n${text.trim()}\n`);
  const say = (text.match(/"say"\s*:\s*"([^"]{1,80})"/) || [])[1] || '';
  // 作品集與日記（公開側只記事件，不記價位）
  const wf = path.join(ROOT, 'memory', 'works', rid, 'README.md');
  const head = fs.existsSync(wf) ? fs.readFileSync(wf, 'utf8') : `# ${nm(rid)}的作品集\n\n\`日期｜類別｜名稱｜檔案或連結｜說明\`\n`;
  const link = s.private ? '私人 repo finance-office-private/值班/' : path.relative(path.dirname(wf), f);
  const row = `- ${TODAY}｜值班｜${s.time} ${s.title}（${s.lead === rid ? '主責' : '組員'}）｜${s.private ? link : `[筆記](${link})`}｜${say.replace(/\|/g, '／')}`;
  if (!head.includes(row)) { const L = head.split('\n'); const at = L.findIndex((l) => l.startsWith('- ')); L.splice(at < 0 ? L.length : at, 0, row); fs.mkdirSync(path.dirname(wf), { recursive: true }); fs.writeFileSync(wf, L.join('\n')); }
  const jf = path.join(ROOT, 'memory', 'journals', rid, `${TODAY.slice(0, 7)}.md`);
  let j = fs.existsSync(jf) ? fs.readFileSync(jf, 'utf8') : `# ${nm(rid)}的工作日記（${TODAY.slice(0, 7)}）\n`;
  if (!j.includes(`\n## ${TODAY}\n`)) j += `\n## ${TODAY}\n`;
  j += `- ${tw().toISOString().slice(11, 16)}｜排程值班「${s.title}」（${s.lead === rid ? '主責' : '組員'}），開了量序 ${callsOf(id, s).filter((c) => c.role === rid && !c.auto).length} 次。我說：「${say || '—'}」｜埋頭苦幹｜${s.lead === rid ? '交排程上傳通報' : `交給${nm(s.lead)}`}\n`;
  fs.mkdirSync(path.dirname(jf), { recursive: true }); fs.writeFileSync(jf, j);
  return f;
}

// 值班結束：把真實量序紀錄匯給 3F 金融辦公室（dashboard/data/quant-ops.js）
function officeExport() { try { execFileSync(process.execPath, [path.join(ROOT, 'tools', 'finance', 'qd-office-export.mjs')], { stdio: 'inherit' }); } catch (e) { console.error(`[值班] 大樓匯出失敗：${e.message}`); } }
function close(id) {
  const s = slotOf(id);
  const crew = [...(s.team || []), s.lead];
  const calls = callsOf(id, s);
  const by = Object.fromEntries(crew.map((rid) => [rid, calls.filter((c) => c.role === rid)]));
  const d = dirOf(id, s);
  const notes = fs.existsSync(d) ? fs.readdirSync(d).filter((f) => f.endsWith('.md') && !f.startsWith('值班紀錄')).sort() : [];
  const missing = crew.filter((rid) => !by[rid].some((c) => !c.auto));
  const noNote = crew.filter((rid) => !notes.some((f) => f.includes(nm(rid))));
  const table = (withArgs) => ['| 時間 | 角色 | 功能 | 對象 | 量序版本 | 結果 | 摘要 |', '|---|---|---|---|---|---|---|',
    ...calls.map((c) => `| ${c.tw} | ${c.name} | ${c.cmd}${c.auto ? '（自動核對版本）' : ''} | ${withArgs ? (c.args || []).join(' ') : '—'} | ${c.qd || '—'} | ${c.exit === 0 ? '成功' : '失敗'}${c.cache ? '（同日重用）' : ''} | ${withArgs ? String(c.summary || '').replace(/\|/g, '／').slice(0, 100) : '—'} |`)].join('\n');
  const body = (withArgs) => [`# 值班紀錄｜${s.time} ${s.title}｜${TODAY}`, '',
    `主責：${nm(s.lead)}　組員：${(s.team || []).map(nm).join('、') || '—'}　工作階段：${session(id)}`, '',
    `- 每位角色開量序次數（不含自動版本核對）：${crew.map((rid) => `${nm(rid)} ${by[rid].filter((c) => !c.auto).length} 次（${[...new Set(by[rid].filter((c) => !c.auto).map((c) => c.cmd))].join('、') || '—'}）`).join('；')}`,
    `- 檢查：${missing.length ? `⚠️ ${missing.map(nm).join('、')} 沒有真的開量序` : '✅ 每位值班角色都真的開過量序'}；${noNote.length ? `⚠️ ${noNote.map(nm).join('、')} 沒交值班筆記` : '✅ 每位都交了筆記'}`,
    withArgs ? `- 筆記：${notes.map((f) => `[${f}](${encodeURI(f)})`).join('、') || '—'}` : '- 筆記與價位在私人 repo（finance-office-private/值班/），這裡只留誰做了什麼。', '',
    '## 量序呼叫紀錄', '', table(withArgs), ''].join('\n');
  fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, '值班紀錄.md'), body(true));
  if (s.private) { fs.mkdirSync(pubDir(id), { recursive: true }); fs.writeFileSync(path.join(pubDir(id), '值班紀錄.md'), body(false)); }
  console.log(body(!s.private));
  officeExport();
  return { ok: !missing.length && !noNote.length, missing, noNote, calls: calls.length };
}

switch (cmd) {
  case 'list': for (const [id, s] of Object.entries(SHIFTS)) console.log(`${s.time.padEnd(10)} ${id.padEnd(16)} 主責 ${nm(s.lead)}｜組員 ${(s.team || []).map(nm).join('、') || '—'}｜${s.title}${s.private ? '［私人］' : ''}`); break;
  case 'plan': { const s = slotOf(slotId); console.log(JSON.stringify({ slot: slotId, title: s.title, session: session(slotId), order: [...(s.team || []).map((r) => ({ role: r, name: nm(r), step: '組員各自作業（平行、互相看不到）' })), { role: s.lead, name: nm(s.lead), step: '主責讀組員筆記後判斷' }], private: !!s.private, notesDir: path.relative(ROOT, dirOf(slotId, s)) }, null, 1)); break; }
  case 'brief': {
    if (!roleId) die('用法：brief <班> <角色>');
    const s = slotOf(slotId);
    let teamNotes = '';
    if (s.lead === roleId) { const d = dirOf(slotId, s); teamNotes = fs.existsSync(d) ? fs.readdirSync(d).filter((f) => f.startsWith('1-組員')).map((f) => fs.readFileSync(path.join(d, f), 'utf8')).join('\n\n---\n\n') : ''; }
    console.log(brief(slotId, roleId, { context: opt('--context') ? fs.readFileSync(opt('--context'), 'utf8').slice(0, 30000) : '', teamNotes }));
    break;
  }
  case 'save': {
    if (!roleId || !file) die('用法：save <班> <角色> <筆記.md 或 ->');
    const text = file === '-' ? fs.readFileSync(0, 'utf8') : fs.readFileSync(file, 'utf8');
    console.log(`✓ ${path.relative(ROOT, save(slotId, roleId, text))}`);
    break;
  }
  case 'close': { const r = close(slotId); if (!r.ok) process.exitCode = 1; break; }
  case 'run': {
    const s = slotOf(slotId);
    if (!claudeReady()) { console.error('[值班] 這台機器的 claude 沒登入或額度用完：請改用 brief 取得每位角色的簡報，用子代理（獨立工作階段）執行，再 save、close。'); process.exit(3); }
    const context = opt('--context') ? fs.readFileSync(opt('--context'), 'utf8').slice(0, 30000) : '';
    const team = await Promise.all((s.team || []).map((rid) => askRole(slotId, s, rid, brief(slotId, rid, { context }), opt('--model'))));
    team.forEach((t) => save(slotId, t.rid, t.text));
    const lead = await askRole(slotId, s, s.lead, brief(slotId, s.lead, { context, teamNotes: team.map((t) => `#### ${nm(t.rid)}\n${t.text}`).join('\n\n') }), opt('--model'));
    save(slotId, s.lead, lead.text);
    const r = close(slotId); if (!r.ok) process.exitCode = 1;
    break;
  }
  default: console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').filter((l) => l.startsWith('//')).map((l) => l.slice(3)).join('\n'));
}
