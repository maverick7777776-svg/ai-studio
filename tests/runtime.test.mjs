// 執行器：上限、守門、端到端盤點。全部在暫存的工作室副本與假專案 repo 裡跑。
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const REAL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-test-'));
const STUDIO = path.join(TMP, 'ai-studio');
for (const d of ['roles', 'workflows', 'tools', 'memory']) fs.cpSync(path.join(REAL, d), path.join(STUDIO, d), { recursive: true });
fs.copyFileSync(path.join(REAL, 'studio.config.json'), path.join(STUDIO, 'studio.config.json'));

// 假專案：一個有狀態文件的 git repo，放在工作室同層（模擬「只連接」）
const REPO = path.join(TMP, 'demo-project');
fs.mkdirSync(path.join(REPO, 'docs'), { recursive: true });
fs.writeFileSync(path.join(REPO, 'docs', 'STATUS.md'), '**更新：** 2026-01-01\n## 功能\n| ID | 名稱 | 狀態 |\n|---|---|---|\n| F1 | 登入 | 完成 |\n| F2 | 付款 | 進行中 |\n| F3 | 報表 | 未開始 |\n');
const git = (...a) => execFileSync('git', a, { cwd: REPO, stdio: 'pipe', env: { ...process.env, GIT_AUTHOR_DATE: '2026-03-01T00:00:00Z', GIT_COMMITTER_DATE: '2026-03-01T00:00:00Z' } });
git('init', '-q', '-b', 'main'); git('-c', 'user.name=t', '-c', 'user.email=t@t', 'add', '.'); git('-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-qm', 'init');
git('remote', 'add', 'origin', REPO); // 指向自己，讓 ls-remote 可以離線運作

fs.mkdirSync(path.join(STUDIO, 'projects', 'demo-project'), { recursive: true });
fs.writeFileSync(path.join(STUDIO, 'projects', 'registry.json'), JSON.stringify({ version: 1, projects: [{ id: 'demo-project', name: '示範', config: 'projects/demo-project/project.json' }] }));
fs.writeFileSync(path.join(STUDIO, 'projects', 'demo-project', 'project.json'), JSON.stringify({
  id: 'demo-project', name: '示範', repo: { github: 'someone/demo-project', defaultBranch: 'main' },
  inventory: { sources: [{ type: 'markdown-table', label: '功能', file: 'docs/STATUS.md', section: '功能', idPattern: '^F\\d$', idColumn: 0, titleColumn: 1, statusColumn: 2,
    rules: [{ pattern: '^完成', bucket: 'done' }, { pattern: '進行中', bucket: 'inProgress' }], defaultBucket: 'todo' }],
    freshness: [{ file: 'docs/STATUS.md', datePattern: '更新：\\*\\*\\s*(\\d{4}-\\d{2}-\\d{2})', maxLagDays: 3 }] },
  tests: [{ name: '假測試', command: 'node -e "process.exit(0)"', parser: 'exit-code' }],
}));

process.env.STUDIO_ROOT = STUDIO;
const core = await import('../tools/lib/core.mjs');
const runner = await import('../tools/lib/runner.mjs');
const dash = await import('../tools/lib/dashboard.mjs');

const setLimits = (patch) => {
  const f = path.join(STUDIO, 'studio.config.json');
  const c = JSON.parse(fs.readFileSync(f, 'utf8'));
  Object.assign(c.limits, patch);
  fs.writeFileSync(f, JSON.stringify(c));
};
const clearLedger = () => fs.rmSync(path.join(STUDIO, 'memory', 'ledger'), { recursive: true, force: true });

test.after(() => fs.rmSync(TMP, { recursive: true, force: true }));

test('端到端：盤點流程只讀專案 repo，產出 inventory.json、INVENTORY.md，核驗員抓到過期文件', () => {
  clearLedger();
  const run = runner.runWorkflow('inventory', 'demo-project', { offline: true, withTests: true });
  assert.equal(run.status, 'done', run.message);
  assert.deepEqual(run.steps.map((s) => s.status), ['done', 'done', 'done', 'done']);
  const inv = JSON.parse(fs.readFileSync(path.join(STUDIO, 'projects', 'demo-project', 'inventory.json'), 'utf8'));
  assert.deepEqual(inv.summary, { done: 1, inProgress: 1, todo: 1 });
  assert.ok(inv.findings.some((f) => f.kind === 'stale-doc'));
  assert.equal(inv.tests[0].ok, true);
  assert.match(fs.readFileSync(path.join(STUDIO, 'projects', 'demo-project', 'INVENTORY.md'), 'utf8'), /已完成 1.*進行中 1.*未完成 1/);
  assert.equal(execFileSync('git', ['status', '--porcelain'], { cwd: REPO, encoding: 'utf8' }), '', '不可改動專案 repo');
  const st = runner.roleStatuses();
  assert.equal(st.inventory.status, 'done');
  assert.equal(st.reviewer.status, 'waiting');
});

test('測試失敗時，測試員標「錯誤」，流程仍把盤點寫完但整體為錯誤', () => {
  clearLedger();
  const f = path.join(STUDIO, 'projects', 'demo-project', 'project.json');
  const pj = JSON.parse(fs.readFileSync(f, 'utf8'));
  const backup = JSON.stringify(pj);
  pj.tests = [{ name: '會失敗', command: 'node -e "process.exit(3)"' }];
  fs.writeFileSync(f, JSON.stringify(pj));
  const run = runner.runWorkflow('inventory', 'demo-project', { offline: true, withTests: true });
  fs.writeFileSync(f, backup);
  assert.equal(run.status, 'error');
  assert.equal(run.steps.find((s) => s.role === 'tester').status, 'error');
  assert.equal(run.steps.find((s) => s.role === 'secretary').status, 'done');
});

test('守門員：沒有老闆同意紀錄就停在「等待」；有有效紀錄才放行', () => {
  clearLedger();
  const run = runner.runWorkflow('release', 'demo-project', { offline: true, withTests: true });
  assert.equal(run.status, 'waiting');
  assert.match(run.message, /push-main/);
  assert.equal(runner.gateCheck('push-main', 'demo-project').allowed, false);
  const ap = path.join(STUDIO, 'memory', 'approvals.md');
  const orig = fs.readFileSync(ap, 'utf8');
  fs.appendFileSync(ap, '\n- 2026-11-01 | push-main | demo-project | PR #1 | 秘書 | 有效\n');
  assert.equal(runner.gateCheck('push-main', 'demo-project').allowed, false, '只有老闆的同意才算');
  fs.appendFileSync(ap, '- 2026-11-01 | push-main | other-project | PR #1 | 老闆 | 有效\n');
  assert.equal(runner.gateCheck('push-main', 'demo-project').allowed, false, '別的專案的同意不算');
  fs.appendFileSync(ap, '- 2026-11-01 | push-main | demo-project | PR #1 | 老闆 | 已使用\n');
  assert.equal(runner.gateCheck('push-main', 'demo-project').allowed, false, '用過的同意不算');
  fs.appendFileSync(ap, '- 2026-11-01 | push-main | demo-project | PR #2 | 老闆 | 有效\n');
  assert.equal(runner.gateCheck('push-main', 'demo-project').allowed, true);
  fs.writeFileSync(ap, orig);
});

test('上限：同時開工名額滿了要「等待」，每日用量用完要「錯誤」', () => {
  clearLedger();
  setLimits({ maxConcurrentRoles: 1 });
  const cfg = core.loadConfig();
  const a = runner.acquireSlot('inventory', 'demo-project', 'r1', cfg);
  assert.equal(a.ok, true);
  const b = runner.acquireSlot('verifier', 'other', 'r2', cfg);
  assert.equal(b.ok, false);
  const run = runner.runWorkflow('inventory', 'demo-project', { offline: true });
  assert.equal(run.status, 'waiting');
  a.release();
  setLimits({ maxConcurrentRoles: 3, dailyRuns: 2 });
  const run2 = runner.runWorkflow('inventory', 'demo-project', { offline: true });
  assert.equal(run2.status, 'error');
  assert.match(run2.message, /今日總用量已滿/);
  setLimits({ dailyRuns: 40, dailyRunsPerRole: { inventory: 0 } });
  assert.match(runner.checkDailyLimit('inventory', core.loadConfig()), /inventory 今日用量已滿/);
  setLimits({ dailyRunsPerRole: { inventory: 10 } });
});

test('過期的鎖會被清掉，不會永遠佔名額', () => {
  clearLedger();
  const cfg = core.loadConfig();
  const dir = path.join(STUDIO, 'memory', 'ledger', 'locks');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'old-x.lock'), JSON.stringify({ roleId: 'x', projectId: 'p', startedAt: '2000-01-01T00:00:00Z' }));
  assert.equal(runner.activeLocks(cfg).length, 0);
});

test('找不到專案本機路徑時，流程標「錯誤」並說明怎麼連接', () => {
  const f = path.join(STUDIO, 'projects', 'registry.json');
  const reg = JSON.parse(fs.readFileSync(f, 'utf8'));
  reg.projects.push({ id: 'ghost', name: '幽靈', config: 'projects/ghost/project.json' });
  fs.writeFileSync(f, JSON.stringify(reg));
  fs.mkdirSync(path.join(STUDIO, 'projects', 'ghost'), { recursive: true });
  fs.writeFileSync(path.join(STUDIO, 'projects', 'ghost', 'project.json'), JSON.stringify({ id: 'ghost', name: '幽靈', repo: { github: 'x/not-here' } }));
  const run = runner.runWorkflow('inventory', 'ghost', {});
  assert.equal(run.status, 'error');
  assert.match(run.message, /git clone x\/not-here/);
});

test('看板：單檔網頁內嵌資料，含四種狀態與專案盤點；可登記上千個專案', () => {
  const f = path.join(STUDIO, 'projects', 'registry.json');
  const reg = JSON.parse(fs.readFileSync(f, 'utf8'));
  for (let i = 0; i < 1000; i++) reg.projects.push({ id: `bulk-${i}`, name: `批量 ${i}`, config: 'projects/demo-project/project.json' });
  fs.writeFileSync(f, JSON.stringify(reg));
  const out = dash.buildDashboard();
  const html = fs.readFileSync(out, 'utf8');
  assert.ok(!html.includes('/*__STUDIO_DATA__*/null'));
  const json = html.match(/window\.__STUDIO__ = (.*);<\/script>/)[1];
  const data = JSON.parse(json);
  assert.ok(data.projects.length > 1000);
  assert.deepEqual(Object.keys(data.config.statuses), ['working', 'waiting', 'done', 'error']);
  assert.ok(data.inventories['demo-project'].items.length === 3);
  assert.ok(!/<script[^>]+src=/.test(html), '單檔：不載入外部腳本');
});

test('獨立思維：每個角色有自己的提示詞與記憶，看不到 blindTo 角色的結論', () => {
  const roles = core.loadRoles();
  const prompts = new Set(roles.map((r) => r.mind.prompt));
  const mems = new Set(roles.map((r) => r.mind.memory));
  assert.equal(prompts.size, roles.length, '提示詞不可共用');
  assert.equal(mems.size, roles.length, '記憶不可共用');
  const ctx = { inv: { summary: { done: 1 }, items: [], findings: [{ severity: 'high' }], tests: [{ ok: true }], head: {}, branchInfo: { branches: [] } } };
  const v = runner.visibleData(roles.find((r) => r.id === 'verifier'), ctx);
  assert.ok(!('inventory' in v), '核驗員形成結論前看不到盤點員的結論');
  assert.ok('verifier' in v);
  const t = runner.visibleData(roles.find((r) => r.id === 'tester'), ctx);
  assert.ok(!('inventory' in t) && !('verifier' in t));
  const brief = runner.buildBrief(roles.find((r) => r.id === 'verifier'), { name: 'x', repo: { github: 'a/b' } }, { action: 'verifier.check' }, ctx);
  assert.match(brief, /核驗員的獨立提示詞/);
  assert.match(brief, /memory\/roles\/verifier\.md/);
  assert.doesNotMatch(brief, /盤點員的記憶/);
});

test('工具規則下也有獨立意見：核驗員看到高風險落差就提出異議，守門員否決', () => {
  clearLedger();
  const run = runner.runWorkflow('inventory', 'demo-project', { offline: true });
  const v = run.steps.find((s) => s.role === 'verifier');
  assert.equal(v.stance, 'dissent');
  assert.ok(run.dissents.some((d) => d.role === 'verifier'));
  const inv = JSON.parse(fs.readFileSync(path.join(STUDIO, 'projects', 'demo-project', 'inventory.json'), 'utf8'));
  assert.ok(inv.opinions.find((o) => o.role === 'verifier' && o.stance === 'dissent'));
  assert.match(fs.readFileSync(path.join(STUDIO, 'projects', 'demo-project', 'INVENTORY.md'), 'utf8'), /各角色的獨立意見[\s\S]*異議/);
  const rel = runner.runWorkflow('release', 'demo-project', { offline: true });
  assert.equal(rel.steps.at(-1).stance, 'veto');
  assert.ok(rel.dissents.some((d) => d.stance === 'veto'));
  assert.match(fs.readFileSync(path.join(STUDIO, 'memory', 'roles', 'gatekeeper.md'), 'utf8'), /否決/);
});

test('--agents：每個角色開自己的工作階段判斷，可以和工具結論不同；非守門員不能否決', () => {
  clearLedger();
  const agent = path.join(TMP, 'fake-agent.mjs');
  // 假的代理：每次是新程序。從簡報認出自己是誰，回覆自己的判斷。
  fs.writeFileSync(agent, `
    let t='';process.stdin.on('data',d=>t+=d).on('end',()=>{
      const who=(t.match(/「(.+?)」（(\\w+)）/)||[])[2];
      const sawInventory=/"inventory":/.test(t.split('## 你看得到的資料')[1]||'');
      const v = who==='inventory' ? {status:'done',stance:'dissent',summary:'我覺得 F2 其實沒在做',reasons:['盤點員自己的看法']}
              : who==='tester' ? {status:'done',stance:'veto',summary:'想否決',reasons:['測試員試圖否決']}
              : {status:'done',stance:'agree',summary:who+(sawInventory?' 看到盤點':' 沒看到盤點'),reasons:[],memoryNote:who+' 的心得'};
      console.log('思考中...\\n\\\`\\\`\\\`json\\n'+JSON.stringify(v)+'\\n\\\`\\\`\\\`');
    });`);
  const f = path.join(STUDIO, 'studio.config.json');
  const c = JSON.parse(fs.readFileSync(f, 'utf8'));
  const orig = JSON.stringify(c);
  c.engines['claude-code'].command = `node ${agent}`;
  fs.writeFileSync(f, JSON.stringify(c));
  const run = runner.runWorkflow('inventory', 'demo-project', { offline: true, withTests: true, agents: true });
  fs.writeFileSync(f, orig);
  const step = (id) => run.steps.find((s) => s.role === id);
  assert.equal(step('inventory').by, 'agent');
  assert.equal(step('inventory').stance, 'dissent', '盤點員自己的判斷被保留');
  assert.match(step('verifier').message, /verifier 沒看到盤點/, '核驗員的工作階段看不到盤點員結論');
  assert.equal(step('tester').stance, 'dissent', '測試員的否決降為異議');
  assert.equal(run.status, 'done');
  assert.match(fs.readFileSync(path.join(STUDIO, 'memory', 'roles', 'verifier.md'), 'utf8'), /verifier 的心得/);
  assert.doesNotMatch(fs.readFileSync(path.join(STUDIO, 'memory', 'roles', 'inventory.md'), 'utf8'), /verifier 的心得/, '心得只進自己的記憶');
});
