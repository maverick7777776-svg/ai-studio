#!/usr/bin/env node
// AI 虛擬工作室指令列。用法：node tools/studio.mjs <指令> [參數]
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ROOT, p, readJSON, writeJSON, writeText, loadConfig, loadRoles, loadRegistry, validateAll, validateProject, resolveProjectPath, today, fmtTime } from './lib/core.mjs';
import { runWorkflow, roleStatuses, usageToday, activeLocks, gateCheck, buildBrief } from './lib/runner.mjs';
import { loadProject } from './lib/core.mjs';
import { buildDashboard, collectDashboardData } from './lib/dashboard.mjs';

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
  const ST = { agree: '同意', dissent: '異議', veto: '否決' };
  for (const s of run.steps) {
    console.log(`  [${ZH[s.status]}] ${s.role.padEnd(10)} ${ST[s.stance] ? `（${ST[s.stance]}）` : ''}${s.message || ''}`);
    if (s.stance && s.stance !== 'agree') for (const r of s.reasons || []) console.log(`               └ ${r}`);
  }
}

function cmdValidate() {
  const { errors, counts } = validateAll();
  if (errors.length) { errors.forEach((e) => console.error(`✗ ${e}`)); return false; }
  console.log(`✓ 格式驗證通過：角色 ${counts.roles}、專案 ${counts.projects}、流程 ${counts.workflows}`);
  return true;
}

function cmdRegister() {
  const id = args[0];
  if (!id || !flags.name || !flags.github) die('用法：studio register <id> --name 名稱 --github owner/repo [--branch main] [--tags a,b]');
  const reg = loadRegistry();
  if (reg.projects.some((x) => x.id === id)) die(`專案 ${id} 已經登記過了`);
  const project = {
    id, name: flags.name, summary: flags.summary || '',
    repo: { github: flags.github, defaultBranch: flags.branch || 'main', localPathEnv: `STUDIO_PATH_${id.toUpperCase().replace(/-/g, '_')}` },
    redLines: ['推 main 與部署需老闆明確同意'],
    inventory: { sources: [], branches: { enabled: true, ignore: [] }, recentCommits: 10, freshness: [], policyChecks: [] },
    tests: [],
  };
  const entry = { id, name: flags.name, config: `projects/${id}/project.json`, tags: flags.tags ? String(flags.tags).split(',') : [], registeredAt: today() };
  const errors = validateProject(project, entry);
  if (errors.length) die(errors.join('\n'));
  writeJSON(p(entry.config), project);
  reg.projects.push(entry);
  writeJSON(p('projects', 'registry.json'), reg);
  console.log(`✓ 已登記 ${flags.name}（${id}）→ ${entry.config}`);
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
  if (!wf || !project) die('用法：studio run <流程> <專案 id> [--path 本機路徑] [--with-tests] [--offline]');
  const run = runWorkflow(wf, project, { path: flags.path, withTests: !!flags['with-tests'], offline: !!flags.offline, agents: !!flags.agents });
  printRun(run);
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
  result.steps.push({ name: '格式驗證', ok: okValidate });
  const testFiles = fs.readdirSync(p('tests')).filter((f) => f.endsWith('.test.mjs')).map((f) => path.join('tests', f));
  const t = spawnSync(process.execPath, ['--test', ...testFiles], { cwd: ROOT, encoding: 'utf8' });
  const summary = (t.stdout.match(/# (pass|fail) \d+/g) || []).join('、');
  console.log(`${t.status === 0 ? '✓' : '✗'} 工作室自我測試 ${summary}`);
  if (t.status !== 0) console.error(t.stdout.split('\n').filter((l) => /not ok|Error|expected|actual/.test(l)).slice(0, 30).join('\n'));
  result.steps.push({ name: '工作室自我測試', ok: t.status === 0, detail: summary });
  for (const e of loadRegistry().projects) {
    const proj = readJSON(p(e.config));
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

function cmdServe() {
  const port = Number(flags.port || 4321);
  buildDashboard();
  http.createServer((req, res) => {
    const url = decodeURIComponent((req.url || '/').split('?')[0]);
    if (url === '/data.json') {
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
      return res.end(JSON.stringify(collectDashboardData()));
    }
    const file = path.join(p('dashboard'), url === '/' ? 'index.html' : path.normalize(url).replace(/^([/\\])+/, ''));
    if (!file.startsWith(p('dashboard')) || !fs.existsSync(file)) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'content-type': file.endsWith('.html') ? 'text/html; charset=utf-8' : 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  }).listen(port, '127.0.0.1', () => console.log(`看板：http://127.0.0.1:${port}/ （每 15 秒自動更新）`));
}

const HELP = `AI 虛擬工作室
  validate                         驗證角色、專案、流程格式
  list [--q 關鍵字]                列出登記的專案
  register <id> --name --github    登記新專案（只連接，不複製檔案）
  run <流程> <專案> [--with-tests] [--agents]
                                   執行流程（inventory、release）；--agents 讓每個角色在自己的獨立工作階段判斷
  brief <角色> <專案>              印出某角色獨立工作階段收到的簡報（提示詞＋自己的記憶＋看得到的資料）
  status                           角色狀態與今日用量
  gate <動作> <專案>               守門員檢查（push-main、deploy…）
  dashboard                        重新產生 dashboard/index.html
  serve [--port 4321]              開本機看板（即時更新）
  verify [--with-tests] [--agents] 全部驗證，並自動更新文件與看板`;

switch (cmd) {
  case 'validate': if (!cmdValidate()) process.exitCode = 1; break;
  case 'register': cmdRegister(); break;
  case 'list': cmdList(); break;
  case 'run': { const r = cmdRun(); buildDashboard(); if (r.status === 'error') process.exitCode = 1; if (r.status === 'waiting') process.exitCode = 2; break; }
  case 'inventory': args.unshift('inventory'); { const r = cmdRun(); buildDashboard(); if (r.status === 'error') process.exitCode = 1; } break;
  case 'status': cmdStatus(); break;
  case 'brief': cmdBrief(); break;
  case 'gate': { const g = gateCheck(args[0], args[1]); console.log(`${g.allowed ? '放行' : '擋下（等待）'}：${g.reason}`); if (!g.allowed) process.exitCode = 2; break; }
  case 'dashboard': console.log(`✓ 已產生 ${path.relative(ROOT, buildDashboard())}`); break;
  case 'serve': cmdServe(); break;
  case 'verify': cmdVerify(); break;
  default: console.log(HELP); if (cmd && cmd !== 'help') process.exitCode = 1;
}
