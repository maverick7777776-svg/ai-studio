#!/usr/bin/env node
// AI 虛擬工作室指令列。用法：node tools/studio.mjs <指令> [參數]
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { ROOT, p, readJSON, writeJSON, writeText, loadConfig, loadRoles, loadRegistry, validateAll, validateProject, resolveProjectPath, today, fmtTime } from './lib/core.mjs';
import { runWorkflow, roleStatuses, usageToday, activeLocks, gateCheck, buildBrief } from './lib/runner.mjs';
import { loadProject } from './lib/core.mjs';
import { buildDashboard, collectDashboardData } from './lib/dashboard.mjs';
import { submitProposal, listProposals, runContest, contestDue, dueReviews, roleJournalPath, companyJournalPath, writeStatesDoc } from './lib/life.mjs';
import { askAgent } from './lib/runner.mjs';
import { kpiFor, writeWeekly, standup, escalation, isoWeek, loadPolicy } from './lib/hr.mjs';
import { arbiterFor } from './lib/core.mjs';
import { KITS, runKit, doctor } from './lib/kit.mjs';
import * as atelier from './lib/atelier.mjs';
import * as standard from './lib/standard.mjs';
import * as kitchen from './lib/kitchen.mjs';
import * as crew from './lib/crew.mjs';
import { DIVISION, internalMarketing, charterMarkdown, marketingErrors } from './lib/division.mjs';

const [cmd, ...rest] = process.argv.slice(2);
const flags = {};
const args = [];
for (let i = 0; i < rest.length; i++) {
  if (rest[i].startsWith('--')) {
    const k = rest[i].slice(2);
    if (rest[i + 1] && !rest[i + 1].startsWith('--')) flags[k] = rest[++i]; else flags[k] = true;
  } else args.push(rest[i]);
}

const ZH = { working: '工作中', waiting: '等待', done: '完成', error: '錯誤' };
const die = (msg, code = 1) => { console.error(msg); process.exit(code); };

function printRun(run) {
  console.log(`\n流程 ${run.workflow}・專案 ${run.projectId}・${ZH[run.status]}：${run.message}`);
  if (run.dispatch) console.log(`  這次派工：${run.dispatch.text}`);
  const ST = { agree: '同意', dissent: '異議', veto: '否決' };
  for (const s of run.steps) {
    console.log(`  [${ZH[s.status]}] ${s.role.padEnd(10)} ${ST[s.stance] ? `（${ST[s.stance]}）` : ''}${s.message || ''}`);
    if (s.stance && s.stance !== 'agree') for (const r of s.reasons || []) console.log(`               └ ${r}`);
  }
}

function cmdValidate() {
  const { errors, counts } = validateAll();
  errors.push(...standard.validateStandard(loadRoles()), ...standard.validatePromptSync(loadRoles())); // 標了 standard 2 的新角色，建立時該有的項目不能缺
  if (errors.length) { errors.forEach((e) => console.error(`✗ ${e}`)); return false; }
  console.log(`✓ 格式驗證通過：角色 ${counts.roles}、專案 ${counts.projects}、流程 ${counts.workflows}`);
  return true;
}

function cmdRegister() {
  const id = args[0];
  if (!id || !flags.name || !flags.github) die('用法：studio register <id> --name 名稱 --github owner/repo --audience 受眾 --message 一句話訊息 --channels 管道1,管道2 --launch 首發時機 --metric 成功指標 [--marketing-owner Quan] [--marketing-ai growth] [--external] [--branch main] [--tags a,b]\n      行銷要在立案時就配好（分工規則：AI 寫程式與貼圖草稿，人負責迭代、品檢、企劃、行銷）');
  const marketing = { owner: String(flags['marketing-owner'] || 'Quan'), audience: flags.audience, message: flags.message, channels: flags.channels ? String(flags.channels).split(',').map((x) => x.trim()).filter(Boolean) : [], launch: flags.launch, metric: flags.metric, external: !!flags.external, aiSupport: String(flags['marketing-ai'] || 'growth') };
  if (marketing.external) marketing.redLine = '對外發文、投放需老闆明確同意';
  { const me = marketingErrors(marketing, { roleIds: loadRoles().map((r) => r.id) }); if (me.length) die('立案前要先配好行銷：\n  ' + me.join('\n  ')); }
  const reg = loadRegistry();
  if (reg.projects.some((x) => x.id === id)) die(`專案 ${id} 已經登記過了`);
  const project = {
    id, name: flags.name, summary: flags.summary || '',
    repo: { github: flags.github, defaultBranch: flags.branch || 'main', localPathEnv: `STUDIO_PATH_${id.toUpperCase().replace(/-/g, '_')}` },
    redLines: ['推 main 與部署需 Quan 明確同意'],
    division: DIVISION.id, marketing,
    inventory: { sources: [], branches: { enabled: true, ignore: [] }, recentCommits: 10, freshness: [], policyChecks: [] },
    tests: [],
  };
  const entry = { id, name: flags.name, config: `projects/${id}/project.json`, tags: flags.tags ? String(flags.tags).split(',') : [], registeredAt: today() };
  const errors = validateProject(project, entry);
  if (errors.length) die(errors.join('\n'));
  writeJSON(p(entry.config), project);
  writeText(p('projects', id, 'CHARTER.md'), charterMarkdown(project, { date: today() }));
  reg.projects.push(entry);
  writeJSON(p('projects', 'registry.json'), reg);
  console.log(`✓ 已登記 ${flags.name}（${id}）→ ${entry.config}；立案單 projects/${id}/CHARTER.md（分工＋行銷）`);
  console.log('  下一步：在 project.json 的 inventory.sources 加上狀態文件的讀取規則，然後執行 studio run inventory ' + id);
}

function cmdList() {
  const reg = loadRegistry();
  const q = (flags.q || '').toLowerCase();
  const rows = reg.projects.filter((x) => !q || `${x.id} ${x.name} ${(x.tags || []).join(' ')}`.toLowerCase().includes(q));
  for (const e of rows) {
    const inv = readJSON(p('projects', e.id, 'inventory.json'), null);
    const s = inv?.summary;
    console.log(`${e.id.padEnd(28)} ${e.name}  ${s ? `已完成 ${s.done}／進行中 ${s.inProgress}／未完成 ${s.todo}` : '尚未盤點'}`);
  }
  console.log(`共 ${rows.length} 個專案`);
}

function cmdRun() {
  const [wf, project] = args;
  if (!wf || !project) die('用法：studio run <流程> <專案 id> [--rigor minimal|standard|full] [--agents] [--path 本機路徑] [--with-tests] [--offline]');
  const run = runWorkflow(wf, project, { path: flags.path, withTests: !!flags['with-tests'], offline: !!flags.offline, agents: !!flags.agents, rigor: flags.rigor });
  printRun(run);
  return run;
}

function cmdStock() {
  const q = args.join(' ').trim();
  if (!q) die('用法：studio stock <股票名稱或代號> [--agents]   金融辦公室：整理成完整研究卷宗（教育研究用途，不給買賣建議）');
  const digits = q.match(/^\d{4,6}[A-Za-z]?$/);
  const key = digits ? q.toLowerCase() : crypto.createHash('md5').update(q).digest('hex').slice(0, 6);
  const id = `stock-${key}`;
  const skill = fs.readFileSync(p('skills', 'finance-office', 'stock-brief', 'SKILL.md'), 'utf8').replace(/^---[\s\S]*?---\n/, '');
  const brief = `請為「${q}」整理研究卷宗。今天是 ${today()}（臺灣時間）。\n\n${skill}`;
  const reg = loadRegistry();
  const item = { id, name: `股票研究卷宗：${q}`, kind: 'research', brief, assignee: 'fin-research', redLines: ['不給買賣建議、目標價；對外發布前需刻契人審稿；推 main、部署、刪除、付費需 Quan 明確同意'], division: DIVISION.id, marketing: internalMarketing(`股票研究卷宗：${q}`, { audience: '老闆與金融辦公室' }) };
  const entry = { id, name: item.name, kind: 'research', config: `projects/${id}/project.json`, tags: ['finance-office', 'stock'], registeredAt: today() };
  const errors = validateProject(item, entry);
  if (errors.length) die(errors.join('\n'));
  writeJSON(p(entry.config), item);
  if (!reg.projects.some((x) => x.id === id)) { reg.projects.push(entry); writeJSON(p('projects', 'registry.json'), reg); }
  const run = runWorkflow('stock-brief', id, { agents: !!flags.agents });
  printRun(run);
  const wl = p('projects', id, 'WORKLOG.md');
  if (run.status === 'done' && fs.existsSync(wl)) {
    const out = p('memory', 'finance-office', 'stocks', `${key}-${today()}.md`);
    writeText(out, fs.readFileSync(wl, 'utf8'));
    console.log(`✓ 卷宗已存 ${path.relative(ROOT, out)}`);
  } else if (run.status === 'waiting' && !flags.agents) {
    console.log('提示：加上 --agents 才會讓金融辦公室各職位開獨立工作階段實際整理。');
  }
  buildDashboard();
  return run;
}

function cmdBrief() {
  const [roleId, projectId] = args;
  if (!roleId || !projectId) die('用法：studio brief <角色> <專案>   印出該角色獨立工作階段會收到的完整簡報');
  const role = loadRoles().find((r) => r.id === roleId) || die(`沒有角色 ${roleId}`);
  const { project } = loadProject(projectId);
  const inv = readJSON(p('projects', projectId, 'inventory.json'), {});
  console.log(buildBrief(role, project, { action: flags.action || '（手動派工）' }, { inv: { ...inv, branchInfo: inv.branchInfo } }));
}

function cmdTake() {
  const id = args[0];
  const kind = flags.kind || 'task';
  if (!id || !flags.name || (kind !== 'project' && !flags.brief)) die('用法：studio take <id> --name 名稱 --brief "需求" [--kind task|research|creative|ops] [--assignee 角色] [--rigor minimal|standard|full] [--visual] [--screen 網址或html]\n      repo 專案請用 studio register');
  if (kind === 'project') die('repo 專案請用 studio register');
  const reg = loadRegistry();
  if (reg.projects.some((x) => x.id === id)) die(`項目 ${id} 已經登記過了`);
  const roles = loadRoles();
  if (flags.assignee && !roles.some((r) => r.id === flags.assignee)) die(`沒有角色 ${flags.assignee}`);
  const item = { id, name: flags.name, kind, brief: String(flags.brief), assignee: flags.assignee || 'builder', redLines: ['推 main、部署、刪除、付費需 Quan 明確同意'], division: DIVISION.id, marketing: internalMarketing(String(flags.name)) };
  if (flags.rigor) item.rigor = String(flags.rigor);
  if (flags.visual || flags.screen) item.visual = true;
  if (flags.screen) item.screens = [{ name: 'main', target: String(flags.screen) }];
  const entry = { id, name: flags.name, kind, config: `projects/${id}/project.json`, tags: flags.tags ? String(flags.tags).split(',') : [kind], registeredAt: today() };
  const errors = validateProject(item, entry);
  if (errors.length) die(errors.join('\n'));
  writeJSON(p(entry.config), item);
  reg.projects.push(entry);
  writeJSON(p('projects', 'registry.json'), reg);
  console.log(`✓ 已接下「${flags.name}」（${kind}，負責：${item.assignee}${item.rigor ? `，${item.rigor} 檔` : ''}${item.visual ? '，有畫面要截圖' : ''}）。執行：studio run task ${id} --agents`);
}

function cmdPropose() {
  const role = loadRoles().find((r) => r.id === flags.role);
  if (!role || !flags.title || !flags.idea) die('用法：studio propose --role 角色 --title 標題 --idea 想法 [--kind 類別] [--problem] [--benefit] [--cost] [--first-step] [--file 作品檔]');
  let file;
  try { file = submitProposal(role, { title: flags.title, kind: flags.kind, idea: flags.idea, problem: flags.problem, benefit: flags.benefit, cost: flags.cost, firstStep: flags['first-step'], file: flags.file }); } catch (e) { die(e.message); }
  console.log(`✓ ${role.name}的提案已收進 ${path.relative(ROOT, file)}，會參加下一屆創意大賽`);
}

function cmdContest() {
  const config = loadConfig();
  const roles = loadRoles();
  const entries = listProposals('open');
  if (!entries.length) { console.log('沒有新的提案，這屆不舉辦'); return; }
  if (!flags.force && !contestDue(config)) { console.log(`距離上一屆還不到 ${config.creative?.everyDays ?? 7} 天（加 --force 提前舉辦）`); return; }
  let votes = {};
  if (flags.votes) votes = readJSON(path.resolve(String(flags.votes)));
  else if (flags.agents) {
    for (const r of roles.filter((x) => x.engine !== 'human')) {
      const mine = entries.filter((e) => e.author !== r.id);
      if (!mine.length) continue;
      const brief = [fs.readFileSync(p(r.mind.prompt), 'utf8').trim(), '', '## 創意大賽評審', '你是評審之一。以下是同事私下提的提案（不含你自己的），類別不限：流程、畫作、音樂、家具、裝潢、特別企劃都有。前三名公司會考慮真的實現，所以除了喜不喜歡，也要看它是不是具體、做得到。依你自己的價值觀選出最想支持的最多三份，依喜好排序。', '',
        ...mine.map((e) => `### ${e.file}\n${e.text.replace(/<!--.*?-->/, '').slice(0, 3000)}`), '',
        '最後輸出 JSON：{ "stance": "agree", "ranking": ["memory/proposals/…md", "…"], "summary": "為什麼這樣排", "reasons": [] }'].join('\n');
      const v = askAgent(r, brief, config, { complexity: 'quick' });
      if (v?.ranking) { votes[r.id] = v.ranking; console.log(`  ${r.name}投票：${v.ranking.length} 票（${v.summary || ''}）`); }
      else console.log(`  ${r.name}沒有投出有效票`);
    }
  } else die('評審方式：加 --agents 讓每個角色在自己的工作階段投票，或用 --votes votes.json（{ "角色": ["提案檔", …] }）');
  const res = runContest(votes, roles, config);
  if (!res.held) { console.log(res.reason); return; }
  console.log(`\n第 ${readJSON(p('memory', 'ledger', 'contests.json')).contests.length} 屆創意大賽：${res.entries} 份提案`);
  for (const w of res.winners) console.log(`  第 ${w.rank} 名 ${roles.find((r) => r.id === w.author)?.name}「${w.title}」${w.score} 分 → +${w.prize.points} 積分、${w.prize.days} 天內每天多 ${w.prize.bonusRuns} 次用量`);
  if (!res.winners.length) console.log('  本屆從缺');
  buildDashboard();
}

function cmdJournal() {
  const config = loadConfig();
  const who = args[0] || 'company';
  const file = who === 'company' ? companyJournalPath(config.timezone) : roleJournalPath(who, config.timezone);
  if (!fs.existsSync(file)) { console.log(`${who} 這個月還沒有日記`); return; }
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  console.log(lines.slice(-(Number(flags.lines) || 60)).join('\n'));
}

function cmdReviews() {
  const due = dueReviews();
  if (!due.length) { console.log('沒有到期要回顧的決策'); return; }
  for (const d of due) console.log(`${d.review}  ${d.who.padEnd(12)} ${d.title}  （${d.file}）`);
}

function cmdStatus() {
  const config = loadConfig();
  const roles = loadRoles();
  const st = roleStatuses(roles);
  const u = usageToday(config);
  const locks = activeLocks(config);
  console.log(`今日用量 ${u.runs}/${config.limits.dailyRuns} 次・同時開工 ${locks.length}/${config.limits.maxConcurrentRoles}`);
  for (const r of roles) console.log(`  ${r.name.padEnd(4, '　')} ${ZH[st[r.id].status]}  ${st[r.id].message || ''}`);
}

function writeStatusMd() {
  const d = collectDashboardData();
  const L = d.config.limits;
  const lines = [
    '# 工作室狀態', '',
    '> 由 `npm run verify` 自動產生，請勿手改。', '',
    `- 更新時間：${fmtTime(d.generatedAt)}`,
    `- 今日用量：${d.usage.runs} / ${L.dailyRuns} 次；同時開工上限 ${L.maxConcurrentRoles}（每專案 ${L.maxConcurrentPerProject}）`,
    `- 最近一次驗證：${d.verify ? `${d.verify.ok ? '通過' : '**失敗**'}（${fmtTime(d.verify.at)}）` : '尚未執行'}`, '',
    '## 角色', '', '| 角色 | 層級 | 執行 | 狀態 | 說明 |', '|---|---|---|---|---|',
    ...d.roles.map((r) => `| ${r.name} | ${r.level} | ${d.config.engines[r.engine]?.label || r.engine} | ${ZH[r.state.status]} | ${(r.state.message || '').replace(/\|/g, '／')} |`),
    '', '## 專案', '', '| 專案 | 狀態 | 已完成 | 進行中 | 未完成 | 盤點時間 |', '|---|---|---|---|---|---|',
    ...d.projects.map((x) => `| [${x.name}](projects/${x.id}/INVENTORY.md) | ${ZH[x.status]} | ${x.summary?.done ?? '-'} | ${x.summary?.inProgress ?? '-'} | ${x.summary?.todo ?? '-'} | ${fmtTime(x.generatedAt)} |`),
    '',
  ];
  writeText(p('STATUS.md'), lines.join('\n'));
}

function cmdVerify() {
  const verifyFile = p('memory', 'ledger', 'verify.json');
  const result = { at: new Date().toISOString(), steps: [] };
  const okValidate = cmdValidate();
  writeStatesDoc();
  result.steps.push({ name: '格式驗證', ok: okValidate });
  const testFiles = fs.readdirSync(p('tests')).filter((f) => f.endsWith('.test.mjs') || f.endsWith('.test.js')).map((f) => path.join('tests', f));
  const t = spawnSync(process.execPath, ['--test', ...testFiles], { cwd: ROOT, encoding: 'utf8' });
  const summary = (t.stdout.match(/# (pass|fail) \d+/g) || []).join('、');
  console.log(`${t.status === 0 ? '✓' : '✗'} 工作室自我測試 ${summary}`);
  if (t.status !== 0) console.error(t.stdout.split('\n').filter((l) => /not ok|Error|expected|actual/.test(l)).slice(0, 30).join('\n'));
  result.steps.push({ name: '工作室自我測試', ok: t.status === 0, detail: summary });
  for (const e of loadRegistry().projects) {
    const proj = readJSON(p(e.config));
    if ((proj.kind || 'project') !== 'project') continue; // 非 repo 項目沒有盤點
    if (!resolveProjectPath(proj, null)) { console.log(`- ${e.name}：本機沒有連接路徑，略過盤點（狀態：等待）`); result.steps.push({ name: `盤點 ${e.name}`, ok: true, detail: '略過：未連接' }); continue; }
    const run = runWorkflow('inventory', e.id, { withTests: !!flags['with-tests'], offline: !!flags.offline, agents: !!flags.agents });
    printRun(run);
    result.steps.push({ name: `盤點 ${e.name}`, ok: run.status !== 'error', detail: run.message });
  }
  result.ok = result.steps.every((s) => s.ok);
  writeJSON(verifyFile, result);
  buildDashboard();
  writeStatusMd();
  console.log(`\n${result.ok ? '✓ 驗證通過' : '✗ 驗證有失敗項目'}；已更新 dashboard/index.html、STATUS.md 與各專案 INVENTORY.md`);
  if (!result.ok) process.exitCode = 1;
}

async function cmdServe() {
  const { studioApi } = await import('./astra/research.mjs');
  const port = Number(flags.port || 4321);
  buildDashboard();
  const api=studioApi();
  http.createServer(async (req, res) => {
    if(await api(req,res))return;
    let url;
    try { url = decodeURIComponent((req.url || '/').split('?')[0]); }
    catch { res.writeHead(400); return res.end('bad request'); }
    if (url === '/data.json') {
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
      return res.end(JSON.stringify(collectDashboardData()));
    }
    const file = path.join(p('dashboard'), url === '/' ? 'index.html' : path.normalize(url).replace(/^([/\\])+/, ''));
    if (!file.startsWith(p('dashboard')) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); return res.end('not found'); }
    const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.txt': 'text/plain; charset=utf-8' };
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  }).listen(port, '127.0.0.1', () => console.log(`看板：http://127.0.0.1:${port}/ （每 15 秒自動更新）`));
}

const HELP = `AI 虛擬工作室
  validate                         驗證角色、專案、流程格式
  list [--q 關鍵字]                列出登記的專案
  register <id> --name --github    登記新專案（只連接，不複製檔案）
  run <流程> <專案> [--with-tests] [--agents]
                                   執行流程（inventory、release）；--agents 讓每個角色在自己的獨立工作階段判斷
  take <id> --name --brief [--kind task|research|creative|ops] [--assignee 角色]
                                   接下任何項目（不需要 repo），用 run task <id> --agents 執行
  desk <代號> [代號…] [--rounds 2]  漂價廳投研會議：五位分析師各自查 → 開會辯論 → 研究報告（非投資建議）
  quant <where|sync|open|rules|pack|risk|verify> 量序 QuantDesk（GPT 設計的量化交易核心軟體，只讀接入）
  qd --role <角色> <功能> [代號]    量序作業台：角色自己操作量序（menu、version、pack、levels、scan、structure、patterns、vp、risk、rules、fund、verify；roster 看誰接上了），每次呼叫留紀錄
  shift <list|plan|brief|run|save|close> [班] [角色]  金融排程值班：06:43～21:37 每個排程由具名角色接手（tools/finance/shifts.json）
  fund [--fetch] [代號…] [--top 15] 財務體質選股篩：Z''、神奇公式、Graham、F-score、月營收驚喜、法人連買（非投資建議）
  propose --role --title --idea    員工私下提案（會參加創意大賽）
  contest [--agents|--votes f] [--force]  舉辦創意大賽並發獎
  journal [角色|company]           看本月日記（角色日記或公司決策日誌）
  reviews                          列出到期要回顧的決策
  brief <角色> <專案>              印出某角色獨立工作階段收到的簡報（提示詞＋自己的記憶＋看得到的資料）
  status                           角色狀態與今日用量
  gate <動作> <專案>               守門員檢查（push-main、deploy…）
  dashboard                        重新產生 dashboard/index.html
  serve [--port 4321]              開本機看板（即時更新）
  verify [--with-tests] [--agents] 全部驗證，並自動更新文件與看板
  kpi [--week 2026-W44]            本週各角色 KPI 與等級（從任務紀錄自動算）
  weekly [--week 2026-W44]         產生週會紅黃綠燈名單 memory/weekly/，並記進人事檔
  standup [--date 2026-11-02]      產生每日站會 memory/standup/（每位角色 3 行）
  escalate <事件>                  這件事要不要呈報 Quan（push-main、layoff…）
  arbiter <角色A> <角色B> [--action push-main]  兩個角色爭執時由誰裁決
  doctor                           檢查工具櫃每項工具有沒有裝好、誰會用到
  kit <工具> <目標> [--role 角色] [--out 報告.md]
                                   用工具櫃做事（secrets、sast、a11y、lighthouse、zhtw、ocr、chart、sql、vectorize、score）；
                                   加 --role 會寫報告並登記進該角色作品集
  atelier <muse|idea|brief|submit|review|produce|list|gallery|prompt>
                                   畫室：畫師有靈感就用 Codex 出圖 → 等 Quan 看 → 點頭才生產成辦公室裡的角色或物品
                                   （詳見 docs/ATELIER.md）
  kitchen <menu|card|list|invent|serve|avoid|check>
                                   廚房：menu [--people 2] [--minutes 40] [--have 蛋,番茄] [--tired] 今天吃什麼＋採買清單、
                                   card <菜> [--people n] 菜譜卡、serve <菜> --to a,b|all 端給同事、invent 想新菜、
                                   avoid <誰> --add 東西 忌口簿（詳見 docs/KITCHEN.md）
  role <check|clash|new|sametest|sync>
                                   角色標準 21 項：sync <id>|--all 把角色檔的新欄位寫進提示詞、check <id>|--all [--write] 完整度、clash <id> 撞型檢查、
                                   new <id> 開新角色草稿、sametest "題目" --roles a,b,c 同題測試（詳見 docs/ROLE-STANDARD.md）`;

switch (cmd) {
  case 'validate': if (!cmdValidate()) process.exitCode = 1; break;
  case 'register': cmdRegister(); break;
  case 'list': cmdList(); break;
  case 'run': { const r = cmdRun(); buildDashboard(); if (r.status === 'error') process.exitCode = 1; if (r.status === 'waiting') process.exitCode = 2; break; }
  case 'inventory': args.unshift('inventory'); { const r = cmdRun(); buildDashboard(); if (r.status === 'error') process.exitCode = 1; } break;
  case 'status': cmdStatus(); break;
  case 'brief': cmdBrief(); break;
  case 'take': cmdTake(); break;
  case 'desk': { // 漂價廳投研會議：各自研究 → 開會辯論 → 研究報告（tools/finance/desk.mjs）
    const r = spawnSync(process.execPath, [p('tools', 'finance', 'desk.mjs'), ...args, ...Object.entries(flags).flatMap(([k, v]) => [`--${k}`, ...(v === true ? [] : [String(v)])])], { stdio: 'inherit' });
    process.exitCode = r.status || 0; break; }
  case 'quant': { // 量序 QuantDesk 核心軟體（tools/finance/quantdesk.mjs，只讀 quantdesk-private）
    const r = spawnSync(process.execPath, [p('tools', 'finance', 'quantdesk.mjs'), ...args, ...Object.entries(flags).flatMap(([k, v]) => [`--${k}`, ...(v === true ? [] : [String(v)])])], { stdio: 'inherit' });
    process.exitCode = r.status || 0; break; }
  case 'qd': { // 量序作業台：角色自己操作量序（tools/finance/qd-role.mjs），每次呼叫留紀錄
    const r = spawnSync(process.execPath, [p('tools', 'finance', 'qd-role.mjs'), ...process.argv.slice(3)], { stdio: 'inherit' });
    process.exitCode = r.status ?? 1; break;
  }
  case 'shift': { // 金融排程值班：排程觸發時由具名角色接手（tools/finance/role-shift.mjs、shifts.json）
    const r = spawnSync(process.execPath, [p('tools', 'finance', 'role-shift.mjs'), ...process.argv.slice(3)], { stdio: 'inherit' });
    process.exitCode = r.status ?? 1; break;
  }
  case 'fund': { // 財務體質選股篩（tools/finance/fund-screen.py，說明見 memory/finance-office/知識庫/選股法/選股法總庫.md）
    const r = spawnSync('python3', [p('tools', 'finance', 'fund-screen.py'), ...args, ...Object.entries(flags).flatMap(([k, v]) => [`--${k}`, ...(v === true ? [] : [String(v)])])], { stdio: 'inherit' });
    process.exitCode = r.status || 0; break; }
  case 'stock': { const r = cmdStock(); if (r.status === 'error') process.exitCode = 1; if (r.status === 'waiting') process.exitCode = 2; break; }
  case 'propose': cmdPropose(); break;
  case 'contest': cmdContest(); break;
  case 'journal': cmdJournal(); break;
  case 'reviews': cmdReviews(); break;
  case 'gate': { const g = gateCheck(args[0], args[1]); console.log(`${g.allowed ? '放行' : '擋下（等待）'}：${g.reason}`); if (!g.allowed) process.exitCode = 2; break; }
  case 'dashboard': console.log(`✓ 已產生 ${path.relative(ROOT, buildDashboard())}`); break;
  case 'serve': await cmdServe(); break;
  case 'verify': cmdVerify(); break;
  case 'kpi': {
    const week = flags.week || isoWeek(today());
    const policy = loadPolicy();
    console.log(`KPI ${week}（等級線 A≥${policy.grade_cutoffs.A}、B≥${policy.grade_cutoffs.B}、C≥${policy.grade_cutoffs.C}）`);
    for (const r of loadRoles()) {
      const k = kpiFor(r.id, week, { policy });
      console.log(`  ${r.name.padEnd(6, '　')} 派工 ${k.assigned}、完成 ${k.done}、錯誤 ${k.errors}、被退回 ${k.reworked}  分數 ${k.score ?? '—'}  等級 ${k.grade ?? '—'}`);
    }
    break;
  }
  case 'weekly': { const { file, review } = writeWeekly(flags.week || isoWeek(today())); console.log(`✓ ${path.relative(ROOT, file)}（北極星 ${review.northStar}）`); break; }
  case 'standup': { const { file } = standup(flags.date || today()); console.log(`✓ ${path.relative(ROOT, file)}`); break; }
  case 'escalate': { if (!args[0]) die('用法：studio escalate <事件>'); const e = escalation(args[0]); console.log(`${e.escalate ? '呈報 Quan' : '老闆自己決定'}：${e.reason}`); if (e.escalate) process.exitCode = 2; break; }
  case 'arbiter': {
    if (args.length < 2) die('用法：studio arbiter <角色A> <角色B> [--action 動作]');
    const a = arbiterFor(args[0], args[1], loadRoles(), loadConfig(), flags.action || null);
    console.log(`由 ${a.name} 裁決：${a.why}`); break;
  }
  case 'doctor': {
    const rows = doctor(); let bad = 0;
    console.log('工具櫃健康檢查');
    for (const r of rows) { if (r.missing.length) bad++; console.log(`  ${r.missing.length ? '✗' : '✓'} ${r.id.padEnd(10)} ${r.name}（${r.tool}）${r.missing.length ? `缺 ${r.missing.join('、')}` : ''}  ← ${r.roles.join('、')}`); }
    console.log(bad ? `\n${bad} 項缺工具：bash tools/setup/install-free-tools.sh` : `\n✓ ${rows.length} 項全部可用`);
    if (bad) process.exitCode = 1; break;
  }
  case 'kit': {
    const [id, target, ...extra] = args;
    if (!id || !KITS[id]) { console.log('用法：studio kit <工具> <目標>\n' + Object.entries(KITS).map(([k, v]) => `  ${v.usage.padEnd(44)} ${v.name}`).join('\n')); if (id) process.exitCode = 1; break; }
    try {
      const r = await runKit(id, target, flags, extra);
      console.log(`${r.ok ? '✓' : '✗'} ${KITS[id].name}：${r.summary}`);
      if (r.report) console.log(`  報告：${path.relative(ROOT, r.report)}`); else if (r.body) console.log(r.body);
      if (!r.ok) process.exitCode = 1;
    } catch (e) { die(e.message); }
    break;
  }
  case 'atelier': {
    const [sub, id, file] = args;
    try {
      const show = (c) => console.log(`✓ ${c.id}「${c.title}」：${atelier.STAGES[c.stage]}`);
      if (sub === 'muse') {
        const m = atelier.muse();
        if (flags.json) { console.log(JSON.stringify(m, null, 2)); break; }
        console.log(`今天（${m.date}）的靈感種子，已開 ${m.todayCount}／${m.dailyMax} 張：`); m.seeds.forEach((s) => console.log(`  【${s.source}】${s.note}`));
      } else if (sub === 'idea') {
        const c = atelier.idea({ title: id, kind: flags.kind, idea: flags.idea, spark: flags.spark, sparkNote: flags['spark-note'], force: !!flags.force, for: flags.for, knowQuan: !!flags['know-quan'] });
        show(c); console.log(`  工單：memory/works/${c.painter}/atelier/${c.id}/brief.md`);
      } else if (sub === 'brief') { if (!id) die('用法：studio atelier brief <作品 id>'); process.stdout.write(atelier.briefOf(id)); }
      else if (sub === 'submit') { if (!id || !file) die('用法：studio atelier submit <作品 id> <圖檔> [--note 一句話]'); show(atelier.submit(id, file, { note: flags.note })); atelier.buildGallery(); }
      else if (sub === 'review') {
        if (!id || (!flags.yes && !flags.no)) die('用法：studio atelier review <作品 id> --yes|--no --quote "Quan 的原話"');
        show(atelier.review(id, { yes: !!flags.yes, quote: flags.quote, by: flags.by || 'Quan' })); atelier.buildGallery();
      } else if (sub === 'produce') {
        if (!id) die('用法：studio atelier produce <作品 id> [--as character|painting|standee|prop] [--name 名字] [--post 職位] [--dept 部門] [--where 位置]');
        const c = atelier.produce(id, { as: flags.as, name: flags.name, post: flags.post, dept: flags.dept, where: flags.where }); show(c);
        console.log(`  已寫進 dashboard/data/creations.json（${c.produce.target}）`); atelier.buildGallery();
      } else if (sub === 'list') {
        const cards = atelier.listCards(); if (!cards.length) console.log('畫室還空著');
        for (const c of cards) console.log(`  ${atelier.STAGES[c.stage].padEnd(10)} ${c.id}「${c.title}」（${atelier.KINDS[c.kind]}）`);
      } else if (sub === 'gallery') console.log(`✓ 已產生 ${path.relative(ROOT, atelier.buildGallery())}`);
      else if (sub === 'prompt') { const r = atelier.selfStartPrompt(); if (!r.ok) { console.error(r.reason); process.exitCode = 3; } else process.stdout.write(r.text); }
      else die('用法：studio atelier <muse|idea|brief|submit|review|produce|list|gallery|prompt>（見 docs/ATELIER.md）');
    } catch (e) { die(e.message); }
    break;
  }
  case 'crew': {   // 大樓新角色的實際工具（docs/CREW-TOOLS.md）
    const [sub, a1, a2] = args;
    try {
      if (sub === 'mail') { const r = crew.mailScan({ dir: flags.dir || undefined, date: flags.date || today() }); console.log(`✓ 收件簿 ${r.total} 件（新登記 ${r.added.length}、逾期 ${r.overdue.length}）→ ${crew.rel(r.file)}`); }
      else if (sub === 'hygiene') { const n = (k) => (flags[k] == null ? undefined : Number(flags[k])); const r = crew.hygieneCheck({ date: flags.date || today(), fridge: n('fridge'), freezer: n('freezer'), hot: n('hot'), rinse: n('rinse'), notes: flags.notes || '' }); for (const [k, v] of Object.entries(r.temps)) console.log(`  ${k}：${v}`); console.log(`✓ ${crew.rel(r.file)}`); if (r.bad.length) process.exitCode = 1; }
      else if (sub === 'nutrition') { if (!a1) die('用法：studio crew nutrition <菜譜 id|all>'); const ids = a1 === 'all' ? kitchen.loadRecipes().map((x) => x.id) : [a1]; for (const id of ids) { const r = crew.nutrition(id); console.log(`  ${r.recipe.name}：每份 ${Math.round(r.per.kcal)} 大卡、蛋白質 ${r.per.protein.toFixed(1)} 公克、鈉 ${Math.round(r.per.na)} 毫克（${r.unsure.length} 樣待核對）`); } }
      else if (sub === 'loudness') { const r = crew.loudness({ dir: flags.dir || undefined }); for (const x of r.rows) console.log(`  ${x.ok ? '✓' : '·'} ${x.I} LUFS  ${x.tp} dBTP  ${x.name}`); console.log(`✓ ${crew.rel(r.file)}`); }
      else if (sub === 'shifts') { const r = crew.shifts({ month: flags.month || today().slice(0, 7) }); console.log(`✓ ${r.rows.length} 人，${r.bad.length} 人要重排 → ${crew.rel(r.file)}`); if (r.bad.length) process.exitCode = 1; }
      else if (sub === 'overwork') { const h = String(flags.ot || a1 || '').split(',').map(Number).filter((x) => !Number.isNaN(x)); if (!h.length) die('用法：studio crew overwork --ot 最近一個月,前一個月,...（加班小時）'); const r = crew.overwork(h); console.log(`過勞風險：${r.level}（${r.why}）`); }
      else if (sub === 'risk') { const r = crew.risk(a1 ?? flags.s, a2 ?? flags.l); console.log(`風險 ${r.score} 分，${r.level}：${r.act}`); }
      else if (sub === 'brew') { const r = crew.brew({ method: a1 || 'pour', dose: flags.dose, ratio: flags.ratio, cups: Number(flags.cups) || 1 }); console.log(`${r.method}：粉 ${r.dose} 克、水 ${r.water} 克（${r.ratio}）、水溫 ${r.temp}°C、${r.time}、研磨 ${r.grind}；咖啡因約 ${r.caffeineMg} 毫克（${r.caffeineNote}）`); }
      else if (sub === 'bake') { if (!flags.formula || !flags.flour) die('用法：studio crew bake --formula "麵粉:100,奶油:60,糖:50,蛋:50" --flour 200'); const fm = Object.fromEntries(String(flags.formula).split(/[,，]/).map((x) => x.split(/[:：]/)).map(([k, v]) => [k.trim(), Number(v)])); for (const x of crew.bakersPercent(fm, Number(flags.flour))) console.log(`  ${x.name.padEnd(6)} ${String(x.pct).padStart(5)}%  ${x.grams} 克`); }
      else if (sub === 'scale') { if (!a1 || !flags.people) die('用法：studio crew scale <菜譜 id> --people 人數'); const r = crew.scaleUp(a1, Number(flags.people)); console.log(r.text); }
      else if (sub === 'water') { const r = crew.watering(); console.log(`今天：${r.act}（${r.reasons.join('；')}）→ ${crew.rel(r.file)}`); }
      else if (sub === 'catalog') { const r = crew.catalog(); console.log(`✓ 館藏 ${r.rows.length} 份 → ${crew.rel(r.file)}`); }
      else if (sub === 'exhibit') { const r = crew.exhibit({ count: Number(flags.count) || 8 }); console.log(`✓ 選 ${r.pick.length} 件（候選 ${r.candidates}）→ ${crew.rel(r.file)}`); }
      else if (sub === 'devices') { const r = spawnSync(process.execPath, [p('tools', 'crew', 'devices.mjs'), ...(a1 ? [a1] : [])], { stdio: 'inherit' }); process.exitCode = r.status || 0; }
      else die('用法：studio crew <mail|hygiene|nutrition|loudness|shifts|overwork|risk|brew|bake|scale|water|catalog|exhibit|devices>（見 docs/CREW-TOOLS.md）');
    } catch (e) { die(e.message); }
    break;
  }
  case 'kitchen': {
    const [sub, id] = args;
    const csv = (v) => (typeof v === 'string' ? v.split(/[,，、]/).map((x) => x.trim()).filter(Boolean) : []);
    try {
      if (sub === 'menu') {
        const m = kitchen.menu({ date: flags.date || today(), people: Number(flags.people) || 2, minutes: Number(flags.minutes) || 40, have: csv(flags.have), tired: !!flags.tired, eaters: csv(flags.for).length ? csv(flags.for) : ['quan'], write: !flags.dry });
        if (!m.dishes.length) { console.log(m.reason); process.exitCode = 1; break; }
        process.stdout.write(kitchen.menuText(m, m.dishes.map((d) => kitchen.loadRecipes().find((r) => r.id === d.id))));
        for (const s of m.skipped) console.log(`（沒選「${s.name}」：${s.why}）`);
        if (!flags.dry) console.log(`\n✓ 已存 memory/works/chef/menu/${m.date}.md`);
      } else if (sub === 'card') {
        const r = kitchen.loadRecipes().find((x) => x.id === id || x.name === id); if (!r) die(`菜譜簿沒有這道：${id}（studio kitchen list 看全部）`);
        process.stdout.write(kitchen.card(r, Number(flags.people) || r.servings));
      } else if (sub === 'list') {
        for (const r of kitchen.loadRecipes()) console.log(`  ${kitchen.KINDS[r.kind]}  ${r.id.padEnd(26)} ${r.name}（${kitchen.totalMinutes(r)} 分鐘${r.easy ? '，累的時候也能做' : ''}）`);
      } else if (sub === 'check') {
        const list = id ? [readJSON(fs.existsSync(id) ? id : p(id))] : kitchen.loadRecipes(); let bad = 0;
        for (const r of list) { const e = kitchen.validateRecipe(r); if (e.length) { bad++; console.log(`✗ ${r.name || r.id}：${e.join('；')}`); } else console.log(`✓ ${r.name}`); }
        if (bad) process.exitCode = 1;
      } else if (sub === 'invent') {
        const config = loadConfig(); const me = kitchen.chef();
        if (!config.engines[me.engine]?.command) die('想新菜要叫掌杓人自己的工作階段，這台機器沒有設定引擎');
        const { recipe, file } = kitchen.invent({ have: csv(flags.have), minutes: Number(flags.minutes) || 30, people: Number(flags.people) || 2, eaters: csv(flags.for).length ? csv(flags.for) : ['quan'], wish: typeof flags.wish === 'string' ? flags.wish : '', ask: (r, brief) => askAgent(r, brief, config) });
        console.log(`✓ 新菜「${recipe.name}」收進 ${kitchen.rel(file)}`); process.stdout.write(kitchen.card(recipe));
      } else if (sub === 'serve') {
        if (!id || !csv(flags.to).length) die('用法：studio kitchen serve <菜> --to 角色a,角色b|all [--portions 份數]');
        const rec = kitchen.serve(id, csv(flags.to), { portions: flags.portions ? Number(flags.portions) : undefined });
        for (const a of rec.ate) console.log(`  ✓ ${a.name}吃了：${a.effect}`);
        for (const m of rec.missed) console.log(`  ✗ ${m.name || m.id}沒吃到：${m.why}`);
      } else if (sub === 'avoid') {
        if (!id) { const a = kitchen.loadAvoid(); for (const [k, v] of Object.entries(a.people || {})) console.log(`  ${k}：${v.join('、') || '（還沒說）'}`); break; }
        console.log(`${id} 不吃：${kitchen.setAvoid(id, { add: csv(flags.add), remove: csv(flags.remove) }).join('、') || '（沒有）'}`);
      } else die('用法：studio kitchen <menu|card|list|invent|serve|avoid|check>（見 docs/KITCHEN.md）');
    } catch (e) { die(e.message); }
    break;
  }
  case 'role': {
    const [sub, target] = args;
    try {
      const roles = loadRoles();
      // 目標可以是在職角色的 id，也可以是還沒上工的草稿檔（roles/drafts/<id>.json）
      const pick = (t) => {
        if (!t) die(`用法：studio role ${sub} <角色 id 或草稿檔>`);
        const f = fs.existsSync(t) ? t : fs.existsSync(p(t)) ? p(t) : fs.existsSync(p('roles', 'drafts', `${t}.json`)) && !roles.some((r) => r.id === t) ? p('roles', 'drafts', `${t}.json`) : null;
        const r = f ? readJSON(f) : roles.find((x) => x.id === t);
        if (!r) die(`找不到角色：${t}`);
        return r;
      };
      if (sub === 'check') {
        if (flags.all) {
          const board = flags.write ? standard.writeScores().board : standard.scoreboard(roles);
          for (const b of board) console.log(`  ${String(b.passed).padStart(2)}／${b.total}  ${b.name}（${b.id}）${b.ready ? '  ✓ 建立時該有的都有了' : ''}`);
          if (flags.write) console.log('✓ 已產生 docs/ROLE-SCORES.md');
        } else {
          const c = standard.checkRole(pick(target), roles);
          if (flags.json) { console.log(JSON.stringify(c, null, 2)); break; }
          console.log(`${c.name}（${c.id}）：${c.passed}／${c.total} 項`);
          let g = '';
          for (const i of c.items) { if (i.group !== g) { g = i.group; console.log(`\n【${g}】`); } console.log(`  ${i.ok ? '✓' : i.kind === 'lived' ? '…' : '✗'} ${String(i.n).padStart(2)} ${i.title}${i.ok && i.kind === 'design' ? '' : `：${i.note}`}`); }
          const old = roles.some((x) => x.id === c.id) && !(Number(roles.find((x) => x.id === c.id).standard) >= standard.STANDARD_VERSION);
          console.log(c.ready ? '\n建立時該有的都有了，「…」的項目上工後累積。' : `\n${old ? '這位是舊制角色，要符合新標準還缺' : '還不能上工：缺'}第 ${c.designMissing.map((i) => i.n).join('、')} 項。`);
          if (!c.ready && !old) process.exitCode = 1;
        }
      } else if (sub === 'clash') {
        const r = pick(target); const c = standard.clash(r, roles);
        console.log(`${r.name}（${r.id}）最像的三位（${standard.CLASH_LIMIT} 分以上或有一票否決項才算撞型）：`);
        for (const t of c.top) console.log(`  ${String(t.score).padStart(3)} 分  ${t.name}（${t.id}）${t.why.length ? `：${t.why.join('；')}` : ''}`);
        console.log(c.clashed ? `✗ 撞型：${c.hits.map((h) => h.name).join('、')}` : '✓ 沒有撞型');
        if (c.clashed) process.exitCode = 1;
      } else if (sub === 'new') {
        if (!target || !/^[a-z][a-z0-9-]*$/.test(target)) die('用法：studio role new <小寫英文 id> [--name 名字] [--post 崗位] [--dept 部門] [--boss 上級 id]');
        if (roles.some((r) => r.id === target)) die(`已經有這位角色：${target}`);
        const f = p('roles', 'drafts', `${target}.json`);
        if (fs.existsSync(f)) die(`草稿已存在：roles/drafts/${target}.json`);
        writeJSON(f, standard.template({ id: target, name: flags.name, post: flags.post, department: flags.dept, reportsTo: flags.boss }));
        console.log(`✓ 已開草稿 roles/drafts/${target}.json\n  填好後跑 studio role check ${target}，全過了再搬進 roles/ 上工`);
      } else if (sub === 'sametest') {
        const ids = String(flags.roles || '').split(',').map((s) => s.trim()).filter(Boolean);
        if (!target || ids.length < 3) die('用法：studio role sametest "題目" --roles a,b,c [--judge awakener]');
        const config = loadConfig();
        const t = standard.sameTest({ question: target, roleIds: ids, judgeId: flags.judge || 'awakener', roles, ask: (r, brief) => askAgent(r, brief, config) });
        for (const r of t.results) console.log(`  ${r.recognised ? '✓' : '✗'} ${r.role}（評審猜 ${r.guessed || '沒猜'}）`);
        console.log(`${t.passed ? '✓' : '✗'} 認出 ${t.hit}／${t.of}，紀錄在 ${standard.rel(t.file)}`);
        if (!t.passed) process.exitCode = 1;
      } else if (sub === 'sync') {
        const list = flags.all ? roles.filter((r) => Number(r.standard) >= standard.STANDARD_VERSION) : [pick(target)];
        for (const r of list) { const x = standard.syncPrompt(r, roles); console.log(`${x.changed ? '✓ 已更新' : '・沒變'} ${standard.rel(x.file)}`); }
      } else die('用法：studio role <check|clash|new|sametest|sync>（見 docs/ROLE-STANDARD.md）');
    } catch (e) { die(e.message); }
    break;
  }
  default: console.log(HELP); if (cmd && cmd !== 'help') process.exitCode = 1;
}
