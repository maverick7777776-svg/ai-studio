// 流程執行器實測：在暫存副本裡丟情境，看「上限、紀律、截圖驗收、守門、判斷解析」實際怎麼反應。
// 用法：node experiments.mjs <repo 路徑>
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const REAL = path.resolve(process.argv[2]);
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-exp-'));
const STUDIO = path.join(TMP, 'ai-studio');
for (const d of ['roles', 'workflows', 'tools', 'memory']) fs.cpSync(path.join(REAL, d), path.join(STUDIO, d), { recursive: true });
fs.copyFileSync(path.join(REAL, 'studio.config.json'), path.join(STUDIO, 'studio.config.json'));
fs.rmSync(path.join(STUDIO, 'memory', 'ledger'), { recursive: true, force: true });

const REPO = path.join(TMP, 'demo-project');
fs.mkdirSync(path.join(REPO, 'docs'), { recursive: true });
fs.writeFileSync(path.join(REPO, 'docs', 'STATUS.md'), '**更新：** 2026-11-12\n## 功能\n| ID | 名稱 | 狀態 |\n|---|---|---|\n| F1 | 登入 | 完成 |\n| F2 | 付款 | 完成 |\n| F3 | 報表 | 完成 |\n');
fs.writeFileSync(path.join(REPO, 'test.js'), 'process.exit(1)\n');
const git = (...a) => execFileSync('git', a, { cwd: REPO, stdio: 'pipe' });
git('init', '-q', '-b', 'main'); git('-c', 'user.name=t', '-c', 'user.email=t@t', 'add', '.'); git('-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-qm', 'init');
git('remote', 'add', 'origin', REPO);

const cfgFile = path.join(STUDIO, 'studio.config.json');
const cfg = () => JSON.parse(fs.readFileSync(cfgFile, 'utf8'));
const setCfg = (fn) => { const c = cfg(); fn(c); fs.writeFileSync(cfgFile, JSON.stringify(c)); };
const FAKE = path.join(TMP, 'fake-agent.mjs');
const REPLY = path.join(TMP, 'reply.txt');
fs.writeFileSync(FAKE, `import fs from 'node:fs'; let s=''; process.stdin.on('data',d=>s+=d).on('end',()=>{ fs.appendFileSync(${JSON.stringify(path.join(TMP, 'calls.log'))}, 'call\\n'); process.stdout.write(fs.readFileSync(${JSON.stringify(REPLY)},'utf8')); });`);
setCfg((c) => { c.engines['claude-code'].command = `node "${FAKE}"`; });
const calls = () => (fs.existsSync(path.join(TMP, 'calls.log')) ? fs.readFileSync(path.join(TMP, 'calls.log'), 'utf8').split('\n').filter(Boolean).length : 0);

const projDir = (id) => path.join(STUDIO, 'projects', id);
const registry = { version: 1, projects: [] };
const addProject = (pr) => {
  fs.mkdirSync(projDir(pr.id), { recursive: true });
  fs.writeFileSync(path.join(projDir(pr.id), 'project.json'), JSON.stringify(pr));
  registry.projects.push({ id: pr.id, name: pr.name, config: `projects/${pr.id}/project.json` });
  fs.writeFileSync(path.join(STUDIO, 'projects', 'registry.json'), JSON.stringify(registry));
};
addProject({ id: 'demo-project', name: '示範專案', repo: { github: 'someone/demo-project', defaultBranch: 'main' },
  inventory: { sources: [{ type: 'markdown-table', label: '功能', file: 'docs/STATUS.md', section: '功能', idPattern: '^F\\d$', idColumn: 0, titleColumn: 1, statusColumn: 2, rules: [{ pattern: '^完成', bucket: 'done' }], defaultBucket: 'todo' }] },
  tests: [{ name: '專案測試', command: 'node test.js', parser: 'exit-code' }] });
addProject({ id: 'ui-task', name: '改首頁按鈕', kind: 'task', brief: '把首頁按鈕改成綠色', assignee: 'builder', visual: true });
addProject({ id: 'code-task', name: '寫一個加法函式', kind: 'task', brief: '寫 add(a,b) 並附用法', assignee: 'builder' });

process.env.STUDIO_ROOT = STUDIO;
const runner = await import(pathToFileURL(path.join(REAL, 'tools', 'lib', 'runner.mjs')).href);
const out = [];
const say = (t) => { out.push(t); console.log(t); };
const brief = (run) => `${run.status}｜${run.message}｜` + run.steps.map((s) => `${s.role}:${s.status}${s.redo ? '(重做)' : ''}`).join(' > ');
const usage = () => JSON.parse(fs.readFileSync(path.join(STUDIO, 'memory', 'ledger', 'usage.json'), 'utf8'));
const today = Object.keys;

say('\n【實驗 1】專案自己的測試真的失敗（測試員如實回報），紀律機制會怎樣？');
let r = runner.runWorkflow('inventory', 'demo-project', { offline: true, withTests: true });
say('  第 1 次盤點：' + brief(r));
const disc = () => { try { return JSON.parse(fs.readFileSync(path.join(STUDIO, 'memory', 'ledger', 'discipline.json'), 'utf8')); } catch { return '（沒有任何處分）'; } };
say('  紀律帳：' + JSON.stringify(disc()));
fs.writeFileSync(path.join(REPO, 'test.js'), 'process.exit(0)\n'); // 專案把測試修好了
r = runner.runWorkflow('inventory', 'demo-project', { offline: true, withTests: true });
say('  專案修好測試後，第 2 次盤點：' + brief(r));
r = runner.runWorkflow('release', 'demo-project', { offline: true, withTests: true });
say('  同一天跑發布閘門：' + brief(r));

say('\n【實驗 2】token 預算與每日次數');
const u1 = usage(); const day = Object.keys(u1.days)[0];
say(`  跑了 3 次流程後帳本：runs=${u1.days[day].runs} tokens=${u1.days[day].tokens}`);
setCfg((c) => { c.limits.dailyTokenBudget = 1; });
fs.rmSync(path.join(STUDIO, 'memory', 'ledger', 'discipline.json'), { force: true });
r = runner.runWorkflow('inventory', 'demo-project', { offline: true });
say(`  把 dailyTokenBudget 設成 1 之後再跑：${r.status}（${r.message}）→ token 預算${r.status === 'done' ? '完全沒有作用' : '有擋'}`);
setCfg((c) => { c.limits.dailyTokenBudget = 2000000; });

say('\n【實驗 3】畫面改動要截圖才算完成：放一個 0 位元組、檔名隨便的 .png');
fs.writeFileSync(REPLY, '```json\n{"stance":"agree","summary":"按鈕改好了","output":"（其實什麼都沒改）","reasons":["我檢查過了"]}\n```\n');
r = runner.runWorkflow('task', 'ui-task', { agents: true });
say('  沒有截圖：' + brief(r));
fs.mkdirSync(path.join(projDir('ui-task'), 'evidence'), { recursive: true });
fs.writeFileSync(path.join(projDir('ui-task'), 'evidence', '午餐便當.png'), '');
r = runner.runWorkflow('task', 'ui-task', { agents: true });
say('  放了 0 位元組的「午餐便當.png」：' + brief(r));

say('\n【實驗 4】負責人的成果裡有程式碼區塊（```），判斷解析會怎樣？');
fs.rmSync(path.join(STUDIO, 'memory', 'ledger', 'discipline.json'), { force: true });
const before = calls();
fs.writeFileSync(REPLY, '做好了，成果如下。\n\n```json\n' + JSON.stringify({ stance: 'agree', summary: '寫好 add()', output: '用法：\n```js\nfunction add(a,b){ return a+b }\n```\n', reasons: ['跑過 add(1,2)===3'] }, null, 1) + '\n```\n');
r = runner.runWorkflow('task', 'code-task', { agents: true });
say('  ' + brief(r));
say(`  這一次流程叫了 ${calls() - before} 次 AI；紀律帳：${JSON.stringify(disc())}`);
fs.writeFileSync(REPLY, '說明：物件用 {a, b} 表示。\n{"stance":"agree","summary":"寫好 add()","output":"function add(a,b){return a+b}","reasons":[]}\n');
fs.rmSync(path.join(STUDIO, 'memory', 'ledger', 'discipline.json'), { force: true });
r = runner.runWorkflow('task', 'code-task', { agents: true });
say('  回覆前面先有一句帶大括號的說明：' + brief(r));

say('\n【實驗 5】同一筆「有效」同意可以用幾次？AI 自己寫的同意會不會過？');
fs.rmSync(path.join(STUDIO, 'memory', 'ledger', 'discipline.json'), { force: true });
fs.writeFileSync(path.join(STUDIO, 'memory', 'approvals.md'), '# 同意紀錄\n\n- 2026-11-12 | push-main | demo-project | 合併 PR #1 | Quan | 有效\n- 2026-11-12 | deploy | demo-project | 合併 PR #1 | Quan | 有效\n');
setCfg((c) => { c.limits.dailyRuns = 400; for (const k of Object.keys(c.limits.dailyRunsPerRole)) c.limits.dailyRunsPerRole[k] = 100; });
const res = [1, 2, 3].map(() => runner.runWorkflow('release', 'demo-project', { offline: true, withTests: true }));
say('  同一筆同意連跑三次發布閘門：' + res.map((x) => x.status).join('、'));
say('  三次之後 approvals.md 的狀態欄：' + fs.readFileSync(path.join(STUDIO, 'memory', 'approvals.md'), 'utf8').split('\n').filter((l) => l.startsWith('- ')).map((l) => l.split('|').pop().trim()).join('、'));
say('  關印司放行的理由：' + (res[0].steps.find((s) => s.role === 'gatekeeper')?.message || ''));

say('\n【實驗 6】發布閘門：沒裝金鑰掃描工具時');
say('  ' + res[0].steps.map((s) => `${s.role}/${s.action}:${s.status}（${(s.message || '').slice(0, 40)}）`).join('\n  '));

fs.writeFileSync(path.join(path.dirname(process.argv[1]), 'experiments-out.txt'), out.join('\n'));
fs.rmSync(TMP, { recursive: true, force: true });
