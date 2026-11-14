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

test('關印司：沒有 Quan 的同意紀錄就停在「等待」；AI 老闆的授權不算；有有效紀錄才放行', () => {
  clearLedger();
  const run = runner.runWorkflow('release', 'demo-project', { offline: true, withTests: true });
  assert.equal(run.status, 'waiting');
  assert.match(run.message, /push-main/);
  assert.equal(runner.gateCheck('push-main', 'demo-project').allowed, false);
  const ap = path.join(STUDIO, 'memory', 'approvals.md');
  const orig = fs.readFileSync(ap, 'utf8');
  fs.appendFileSync(ap, '\n- 2026-11-01 | push-main | demo-project | PR #1 | 秘書 | 有效\n');
  assert.equal(runner.gateCheck('push-main', 'demo-project').allowed, false, '只有 Quan 的同意才算');
  fs.appendFileSync(ap, '- 2026-11-01 | push-main | demo-project | PR #1 | 老闆 | 有效\n');
  assert.equal(runner.gateCheck('push-main', 'demo-project').allowed, false, '大掌錨（AI 老闆）的授權不算');
  fs.appendFileSync(ap, '- 2026-11-01 | push-main | other-project | PR #1 | Quan | 有效\n');
  assert.equal(runner.gateCheck('push-main', 'demo-project').allowed, false, '別的專案的同意不算');
  fs.appendFileSync(ap, '- 2026-11-01 | push-main | demo-project | PR #1 | Quan | 已使用\n');
  assert.equal(runner.gateCheck('push-main', 'demo-project').allowed, false, '用過的同意不算');
  fs.appendFileSync(ap, '- 2026-11-01 | push-main | demo-project | PR #2 | Quan | 有效\n');
  assert.equal(runner.gateCheck('push-main', 'demo-project').allowed, false, '兩天前的「有效」不算');
  fs.appendFileSync(ap, `- ${core.today()} | push-main | demo-project | PR #3 | Quan | 有效\n`);
  const g = runner.gateCheck('push-main', 'demo-project');
  assert.equal(g.allowed, true);
  runner.markApprovalUsed(g.approval);
  assert.equal(runner.gateCheck('push-main', 'demo-project').allowed, false, '同一筆只能用一次');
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
  assert.match(brief, /對跡師（核驗員）的獨立提示詞/);
  assert.match(brief, /看任何事先問：\*\*證據在哪？\*\*/);
  assert.match(brief, /memory\/roles\/verifier\.md/);
  assert.doesNotMatch(brief, /點屜師（盤點員）的記憶/);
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

// ---------- 第二輪：公司生活 ----------
const life = await import('../tools/lib/life.mjs');
const resetLife = () => { clearLedger(); fs.rmSync(path.join(STUDIO, 'memory', 'journals'), { recursive: true, force: true }); fs.rmSync(path.join(STUDIO, 'memory', 'proposals'), { recursive: true, force: true }); };
const month = () => core.today('Asia/Taipei').slice(0, 7);
const journal = (who) => fs.readFileSync(path.join(STUDIO, 'memory', 'journals', who, `${month()}.md`), 'utf8');

test('小狀態：每一步都有「現在在幹嘛」，完成時交給自己的上級', () => {
  resetLife();
  const run = runner.runWorkflow('inventory', 'demo-project', { offline: true });
  for (const s of run.steps) assert.ok(s.mood?.text, `${s.role} 沒有小狀態`);
  const done = run.steps.find((s) => s.role === 'inventory');
  const cfg = core.loadConfig();
  const bossName = core.loadRoles().find((r) => r.id === core.loadRoles().find((x) => x.id === 'inventory').reportsTo).name;
  const pool = cfg.moods.done.daily.map((t) => (t.text ?? t).replace('{boss}', bossName));
  assert.ok(done.mood.id && done.mood.pose, '小狀態要有 id 與 pose');
  assert.ok(pool.includes(done.mood.text), done.mood.text);
});

test('日記：每個角色一本（時間戳＋決策），公司另有一本決策日誌', () => {
  resetLife();
  runner.runWorkflow('inventory', 'demo-project', { offline: true });
  const inv = journal('inventory');
  assert.match(inv, /^# 點屜師的工作日記/);
  assert.match(inv, /\n- \d{2}:\d{2}｜示範／專案盤點：盤點 3 項/);
  const ver = journal('verifier');
  for (const field of ['情境：', '問題：', '考慮過的選項：', '決定：**異議**', '理由：', '預期結果：', '當下狀態：', '回顧日：']) assert.ok(ver.includes(field), `缺 ${field}`);
  assert.ok(!inv.includes('對跡師'), '日記各寫各的');
  runner.runWorkflow('release', 'demo-project', { offline: true });
  assert.match(journal('company'), /決策：否決：示範 的 push-main/);
  assert.deepEqual(life.dueReviews(core.loadConfig(), new Date()), [], '剛寫的決策還不到回顧日');
  assert.ok(life.dueReviews(core.loadConfig(), new Date(Date.now() + 8 * 86400000)).length > 0);
});

test('紀律：如實回報專案測試失敗的測試員不受罰；角色自己出錯兩次才回家反省', () => {
  resetLife();
  const f = path.join(STUDIO, 'projects', 'demo-project', 'project.json');
  const backup = fs.readFileSync(f, 'utf8');
  const pj = JSON.parse(backup);
  pj.tests = [{ name: '會失敗', command: 'node -e "process.exit(3)"' }];
  fs.writeFileSync(f, JSON.stringify(pj));
  const run = runner.runWorkflow('inventory', 'demo-project', { offline: true, withTests: true });
  fs.writeFileSync(f, backup);
  assert.equal(run.status, 'error');
  assert.equal(run.steps.find((s) => s.role === 'tester').discipline, undefined, '說真話的人不罰');
  assert.equal(life.suspension('tester'), null);
  assert.equal(life.recordError('tester', '自己的錯').consequence, 'scolded');
  assert.equal(life.recordError('tester', '又錯').consequence, 'suspended');
  const next = runner.runWorkflow('inventory', 'demo-project', { offline: true, withTests: true });
  assert.equal(next.status, 'error');
  assert.match(next.message, /踩霧匠回家反省中/);
});

test('判斷 JSON 的成果裡有程式碼區塊也能解析', () => {
  const fence = '`'.repeat(3);
  const v = runner.parseVerdict(`做好了\n${fence}json\n${JSON.stringify({ stance: 'agree', output: `用法：\n${fence}js\nadd(1,2)\n${fence}` })}\n${fence}`);
  assert.equal(v?.stance, 'agree');
  assert.equal(runner.parseVerdict('物件寫成 {a, b}。\n{"stance":"dissent","reasons":["x"]}')?.stance, 'dissent');
});

test('接任何項目：不需要 repo；沒有 --agents 時停在等待', () => {
  resetLife();
  execFileSync(process.execPath, [path.join(STUDIO, 'tools', 'studio.mjs'), 'take', 'slogan', '--name', '想一句標語', '--brief', '幫工作室想一句標語', '--kind', 'creative', '--assignee', 'artist'], { env: { ...process.env, STUDIO_ROOT: STUDIO }, encoding: 'utf8' });
  assert.deepEqual(core.validateAll().errors.filter((e) => e.includes('slogan')), []);
  const run = runner.runWorkflow('task', 'slogan', {});
  assert.equal(run.status, 'waiting');
  assert.match(run.message, /--agents/);
});

test('--agents 任務：依難度選模型、上級退回修改、成果寫進工作紀錄、私下想法變提案', () => {
  resetLife();
  const agent = path.join(TMP, 'office-agent.mjs');
  fs.writeFileSync(agent, `
    const model = process.argv[process.argv.indexOf('--model') + 1];
    let t='';process.stdin.on('data',d=>t+=d).on('end',()=>{
      const who=(t.match(/「(.+?)」（(\\w+)）/)||[])[2];
      let v;
      if (/交來的成果（第 1 版）/.test(t)) v={stance:'dissent',summary:'太普通了',reasons:['再有趣一點']};
      else if (/交來的成果（第 \\d 版）/.test(t)) v={stance:'agree',summary:'可以'};
      else if (who==='artist') v={status:'done',stance:'agree',summary:'交稿 by '+model,output:/退回第 1 次/.test(t)?'標語 v2：連接萬物，各司其職':'標語 v1',
        idea:{title:'午睡時段',idea:'每天下午排 15 分鐘補眠',benefit:'下午錯誤變少',firstStep:'先在排程裡留 14:00–14:15 空檔試一週'}};
      else v={status:'done',stance:'agree',summary:who+' 用 '+model};
      console.log('\\\`\\\`\\\`json\\n'+JSON.stringify(v)+'\\n\\\`\\\`\\\`');
    });`);
  const f = path.join(STUDIO, 'studio.config.json');
  const orig = fs.readFileSync(f, 'utf8');
  const c = JSON.parse(orig);
  c.engines['claude-code'].command = `node ${agent} --model {model}`;
  c.engines.codex.command = `node ${agent} --model {model}`;
  fs.writeFileSync(f, JSON.stringify(c));
  const run = runner.runWorkflow('task', 'slogan', { agents: true, rigor: 'standard' });
  fs.writeFileSync(f, orig);
  assert.equal(run.status, 'done', run.message);
  const step = (id) => run.steps.find((s) => s.id === id);
  assert.match(step('plan').message, /manager 用 claude-opus-5-5/, '主管規劃用 Opus');
  assert.equal(step('work').role, 'artist');
  assert.equal(step('work').revisions, 1, '被上級退回一次');
  assert.equal(step('work').mood.kind, 'rejected');
  assert.equal(step('work').review.by, 'ux', '彩圖師的上級是量步師');
  assert.ok(step('work').mood.text && !/\{boss\}|\{n\}/.test(step('work').mood.text), '小狀態台詞是隨機抽的，只檢查有填好');
  assert.match(fs.readFileSync(path.join(STUDIO, 'projects', 'slogan', 'WORKLOG.md'), 'utf8'), /標語 v2/);
  assert.ok(step('work').proposal, '私下的想法變成提案');
  assert.equal(life.listProposals('open').length, 1);
  assert.equal(life.modelFor(core.loadRoles().find((r) => r.id === 'gatekeeper')).model, 'claude-haiku-5-5');
  assert.equal(life.modelFor(core.loadRoles().find((r) => r.id === 'tester')).model, 'claude-sonnet-5-5');
});

test('提案不能是虛無的：沒有第一步也沒有作品就不收，類別與作品會記下來', () => {
  resetLife();
  const roles = core.loadRoles();
  const artist = roles.find((r) => r.id === 'artist');
  assert.throws(() => life.submitProposal(artist, { title: '空想', idea: '做點什麼' }), /第一步/);
  const f = life.submitProposal(artist, { title: '大廳換沙發', kind: '裝潢', idea: '一樓大廳換成紫色絨毛沙發', firstStep: '在 office3d.js 的 F1 大廳換材質' });
  const meta = life.listProposals('open').find((x) => f.split(path.sep).join('/').endsWith(x.file));
  assert.equal(meta.kind, '裝潢');
  assert.match(fs.readFileSync(f, 'utf8'), /類別：裝潢/);
});

test('創意大賽：不能投自己、前三名拿積分與額外用量（真的提高上限）', () => {
  resetLife();
  const roles = core.loadRoles();
  const R = (id) => roles.find((r) => r.id === id);
  const a = path.relative(STUDIO, life.submitProposal(R('tester'), { title: '測試先跑快的', idea: '先跑單元再跑 e2e', firstStep: '把 npm test 拆成 unit 與 e2e 兩段' })).split(path.sep).join('/');
  const b = path.relative(STUDIO, life.submitProposal(R('artist'), { title: '辦公室養貓', kind: '家具', idea: '看板加一隻貓', file: 'memory/works/artist/files/cat.png' })).split(path.sep).join('/');
  const before = core.loadConfig().limits.dailyRunsPerRole.artist;
  // 評審交來的路徑可能是 Windows 的 \ 分隔，一樣要算票
  const win = (f) => f.split('/').join('\\');
  const res = life.runContest({ tester: [a, b], verifier: [win(b), win(a)], reviewer: [b], artist: [b] }, roles);
  assert.equal(res.held, true);
  assert.deepEqual(res.ballots.tester, [b], '評審投自己的票不算');
  assert.deepEqual(res.ballots.artist, [], '評審投自己的票不算');
  assert.deepEqual(res.ballots.verifier, [b, a], 'Windows 路徑的票也要算');
  assert.equal(res.winners[0].author, 'artist');
  assert.equal(life.loadRewards().points.artist, 30);
  assert.equal(life.bonusRuns('artist'), 5);
  setLimits({ dailyRunsPerRole: { ...core.loadConfig().limits.dailyRunsPerRole, artist: 0 } });
  assert.equal(runner.checkDailyLimit('artist', core.loadConfig()), null, '獎勵的額外用量讓上限變成 5');
  setLimits({ dailyRunsPerRole: { ...core.loadConfig().limits.dailyRunsPerRole, artist: before } });
  assert.match(journal('company'), /第 1 屆創意大賽結果/);
  assert.equal(life.runContest({}, roles).held, false, '沒有新提案就不舉辦');
});

// ---------- 流程檔位與截圖驗收（借鏡 CCGS） ----------

const withFakeAgent = (fn) => {
  const agent = path.join(TMP, 'rigor-agent.mjs');
  fs.writeFileSync(agent, `let t='';process.stdin.on('data',d=>t+=d).on('end',()=>{
    const who=(t.match(/「(.+?)」（(\\w+)）/)||[])[2];
    const self=/輕檔：沒有主管拆解/.test(t);
    console.log('\\\`\\\`\\\`json\\n'+JSON.stringify({status:'done',stance:'agree',summary:who+(self?' 自己檢查過':''),output:'成果'})+'\\n\\\`\\\`\\\`');
  });`);
  const f = path.join(STUDIO, 'studio.config.json');
  const orig = fs.readFileSync(f, 'utf8');
  const c = JSON.parse(orig);
  c.engines['claude-code'].command = `node ${agent} --model {model}`;
  fs.writeFileSync(f, JSON.stringify(c));
  try { return fn(); } finally { fs.writeFileSync(f, orig); }
};
const take = (...a) => execFileSync(process.execPath, [path.join(STUDIO, 'tools', 'studio.mjs'), 'take', ...a], { env: { ...process.env, STUDIO_ROOT: STUDIO }, encoding: 'utf8' });

test('流程檔位：預設 minimal 只派負責人，standard／full 逐檔加人，開工前寫明派誰不派誰', () => {
  resetLife();
  take('memo', '--name', '寫一段公告', '--brief', '寫一段週會公告', '--kind', 'task', '--assignee', 'copywriter');
  const ids = (r) => r.steps.map((s) => s.id).join(',');
  const min = withFakeAgent(() => runner.runWorkflow('task', 'memo', { agents: true }));
  assert.equal(min.status, 'done', min.message);
  assert.equal(min.rigor, 'minimal');
  assert.equal(ids(min), 'work,record', '小事只開一次 AI＋秘書記錄');
  assert.match(min.steps[0].message, /自己檢查過/, '輕檔要負責人自己檢查');
  assert.equal(min.steps[0].review, undefined, '輕檔沒有上級審稿');
  assert.match(min.dispatch.text, /minimal 檔，派：.*；不派：.*引航令/);
  assert.match(fs.readFileSync(path.join(STUDIO, 'projects', 'memo', 'WORKLOG.md'), 'utf8'), /## 這次派工/);
  const std = withFakeAgent(() => runner.runWorkflow('task', 'memo', { agents: true, rigor: 'standard' }));
  assert.equal(ids(std), 'plan,work,check,record');
  assert.ok(std.steps.find((s) => s.id === 'work').review, 'standard 有上級審稿');
  const full = withFakeAgent(() => runner.runWorkflow('task', 'memo', { agents: true, rigor: 'full' }));
  assert.equal(ids(full), 'plan,work,check,recheck,record');
  assert.equal(runner.runWorkflow('task', 'memo', { rigor: 'huge' }).status, 'error', '沒有的檔位要報錯');
  assert.equal(core.validateWorkflow({ id: 'x', name: 'x', steps: [{ id: 'a', role: 'tester', action: 'x', rigor: ['big'] }] }, core.loadRoles()).length, 1);
});

test('畫面改動要截圖才算完成：沒截圖停在等待，有截圖才放行', () => {
  resetLife();
  take('banner', '--name', '改看板標題', '--brief', '把看板標題改大', '--kind', 'task', '--assignee', 'frontend', '--visual');
  const ev = path.join(STUDIO, 'projects', 'banner', 'evidence');
  fs.rmSync(ev, { recursive: true, force: true });
  const no = withFakeAgent(() => runner.runWorkflow('task', 'banner', { agents: true }));
  assert.equal(no.status, 'waiting');
  assert.match(no.message, /截圖才算完成/);
  assert.equal(no.steps.at(-1).id, 'evidence');
  fs.mkdirSync(ev, { recursive: true });
  fs.writeFileSync(path.join(ev, 'empty.png'), '');
  assert.equal(withFakeAgent(() => runner.runWorkflow('task', 'banner', { agents: true })).status, 'waiting', '空檔不算截圖');
  fs.writeFileSync(path.join(ev, 'after.png'), Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(2048)]));
  const ok = withFakeAgent(() => runner.runWorkflow('task', 'banner', { agents: true }));
  assert.equal(ok.status, 'done', ok.message);
  assert.match(fs.readFileSync(path.join(STUDIO, 'projects', 'banner', 'WORKLOG.md'), 'utf8'), /after\.png/);
  // 沒有畫面的項目不派踩霧匠
  const plain = withFakeAgent(() => runner.runWorkflow('task', 'memo', { agents: true }));
  assert.ok(!plain.steps.some((s) => s.id === 'evidence'));
});

test('screens 會自動截圖並抓出畫到視窗外的選單', { skip: !fs.existsSync('/opt/pw-browsers') && '這台機器沒有 Playwright 瀏覽器' }, async () => {
  const { checkKit } = await import('../tools/lib/kit.mjs');
  if (checkKit('shot').length) return;
  resetLife();
  const page = path.join(TMP, 'menu.html');
  fs.writeFileSync(page, '<html><body><h1>看板</h1><nav id="menu" style="position:absolute;left:1500px;width:200px">選單</nav></body></html>');
  take('menu', '--name', '加選單', '--brief', '加一個選單', '--kind', 'task', '--assignee', 'frontend', '--screen', page);
  const run = withFakeAgent(() => runner.runWorkflow('task', 'menu', { agents: true }));
  const ev = run.steps.find((s) => s.id === 'evidence');
  assert.equal(ev.status, 'done');
  assert.equal(ev.stance, 'dissent', '畫到螢幕外要提出異議');
  assert.match(ev.reasons.join(), /nav#menu/);
  assert.ok(fs.readdirSync(path.join(STUDIO, 'projects', 'menu', 'evidence')).some((f) => f.endsWith('.png')));
  assert.match(fs.readFileSync(path.join(STUDIO, 'memory', 'works', 'tester', 'README.md'), 'utf8'), /截圖驗收/);
});
