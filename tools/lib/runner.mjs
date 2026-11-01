// 流程執行器：派工、名額上限、每日用量、守門。
import fs from 'node:fs';
import path from 'node:path';
import { p, readJSON, writeJSON, writeText, loadConfig, loadRoles, loadProject, loadWorkflow, resolveProjectPath, today } from './core.mjs';
import { spawnSync } from 'node:child_process';
import { collect, verify, runTests, summarize, renderMarkdown } from './inventory.mjs';

const LEDGER = () => p('memory', 'ledger');
const LOCKS = () => p('memory', 'ledger', 'locks');
const MAX_RUNS_KEPT = 500;

// ---------- 用量 ----------

export function loadUsage() {
  return readJSON(path.join(LEDGER(), 'usage.json'), { days: {} });
}

export function usageToday(config = loadConfig()) {
  const u = loadUsage();
  return u.days[today(config.timezone)] || { runs: 0, tokens: 0, byRole: {} };
}

/** 檢查今天還能不能派這個角色。回傳 null 表示可以，否則回傳原因。 */
export function checkDailyLimit(roleId, config = loadConfig(), tokens = 0) {
  const L = config.limits;
  const d = usageToday(config);
  if (d.runs >= L.dailyRuns) return `今日總用量已滿（${d.runs}/${L.dailyRuns} 次）`;
  const per = L.dailyRunsPerRole?.[roleId];
  if (per != null && (d.byRole[roleId] || 0) >= per) return `${roleId} 今日用量已滿（${d.byRole[roleId]}/${per} 次）`;
  if (d.tokens + tokens > L.dailyTokenBudget) return `今日 token 預算已滿（${d.tokens}/${L.dailyTokenBudget}）`;
  return null;
}

function addUsage(roleId, tokens, config) {
  const file = path.join(LEDGER(), 'usage.json');
  const u = loadUsage();
  const k = today(config.timezone);
  const d = (u.days[k] ||= { runs: 0, tokens: 0, byRole: {} });
  d.runs += 1;
  d.tokens += tokens || 0;
  d.byRole[roleId] = (d.byRole[roleId] || 0) + 1;
  const keys = Object.keys(u.days).sort();
  for (const old of keys.slice(0, Math.max(0, keys.length - 60))) delete u.days[old];
  writeJSON(file, u);
}

// ---------- 名額（鎖檔） ----------

export function activeLocks(config = loadConfig()) {
  fs.mkdirSync(LOCKS(), { recursive: true });
  const now = Date.now();
  const out = [];
  for (const f of fs.readdirSync(LOCKS()).filter((x) => x.endsWith('.lock'))) {
    const full = path.join(LOCKS(), f);
    const lock = readJSON(full, null);
    if (!lock || now - new Date(lock.startedAt).getTime() > config.limits.staleLockMinutes * 60000) {
      fs.rmSync(full, { force: true }); // 過期鎖：執行者已經不在
      continue;
    }
    out.push({ ...lock, file: full });
  }
  return out;
}

export function acquireSlot(roleId, projectId, runId, config = loadConfig()) {
  const locks = activeLocks(config);
  if (locks.length >= config.limits.maxConcurrentRoles) return { ok: false, reason: `同時開工已達上限（${locks.length}/${config.limits.maxConcurrentRoles}）` };
  const sameProject = locks.filter((l) => l.projectId === projectId).length;
  if (sameProject >= config.limits.maxConcurrentPerProject) return { ok: false, reason: `此專案同時開工已達上限（${sameProject}/${config.limits.maxConcurrentPerProject}）` };
  const file = path.join(LOCKS(), `${runId}-${roleId}.lock`);
  fs.writeFileSync(file, JSON.stringify({ roleId, projectId, runId, startedAt: new Date().toISOString(), pid: process.pid }), { flag: 'wx' });
  return { ok: true, release: () => fs.rmSync(file, { force: true }) };
}

// ---------- 執行紀錄 ----------

export function loadRuns() {
  return readJSON(path.join(LEDGER(), 'runs.json'), { runs: [] }).runs;
}

function saveRun(run) {
  const file = path.join(LEDGER(), 'runs.json');
  const data = readJSON(file, { runs: [] });
  const i = data.runs.findIndex((r) => r.id === run.id);
  if (i >= 0) data.runs[i] = run; else data.runs.unshift(run);
  data.runs = data.runs.slice(0, MAX_RUNS_KEPT);
  writeJSON(file, data);
}

/** 每個角色目前的狀態：從最新的執行紀錄推出來（工作中／等待／完成／錯誤）。 */
export function roleStatuses(roles = loadRoles(), runs = loadRuns()) {
  const out = {};
  for (const r of roles) {
    let latest = null;
    for (const run of runs) {
      const step = [...run.steps].reverse().find((s) => s.role === r.id);
      if (step) { latest = { ...step, runId: run.id, projectId: run.projectId, workflow: run.workflow }; break; }
    }
    out[r.id] = latest || { status: 'waiting', message: '尚未派工' };
  }
  return out;
}

// ---------- 守門員 ----------

/** 讀 memory/approvals.md 的同意紀錄。格式：`- 日期 | 動作 | 專案 | 範圍 | 同意人 | 狀態(有效/已使用)` */
export function loadApprovals() {
  const file = p('memory', 'approvals.md');
  if (!fs.existsSync(file)) return [];
  return fs.readFileSync(file, 'utf8').split('\n')
    .filter((l) => /^-\s*\d{4}-\d{2}-\d{2}\s*\|/.test(l))
    .map((l) => {
      const [date, action, project, scope, by, state] = l.replace(/^-\s*/, '').split('|').map((x) => x.trim());
      return { date, action, project, scope, by, state: state || '有效', line: l };
    });
}

export function gateCheck(action, projectId, config = loadConfig()) {
  if (!config.approvalRequired.includes(action)) return { allowed: true, reason: `${action} 不在紅線清單` };
  const ok = loadApprovals().find((a) => a.action === action && a.project === projectId && a.state === '有效' && a.by === '老闆');
  return ok
    ? { allowed: true, reason: `找到老闆 ${ok.date} 的同意（${ok.scope}）`, approval: ok }
    : { allowed: false, reason: `「${action}」需要老闆明確同意，memory/approvals.md 沒有有效紀錄` };
}

// ---------- 動作 ----------

const high = (fs_) => fs_.filter((f) => f.severity === 'high');

const ACTIONS = {
  'inventory.collect': (ctx) => {
    ctx.inv = collect(ctx.repo, ctx.project, ctx.opts);
    ctx.inv.summary = summarize(ctx.inv.items);
    const s = ctx.inv.summary;
    const msg = `盤點 ${ctx.inv.items.length} 項：已完成 ${s.done}、進行中 ${s.inProgress}、未完成 ${s.todo}`;
    return ctx.inv.sourceErrors.length
      ? { status: 'done', message: msg, stance: 'dissent', reasons: ctx.inv.sourceErrors.map((e) => e.message) }
      : { status: 'done', message: msg, stance: 'agree', reasons: [`依 ${ctx.project.inventory?.sources?.length || 0} 份狀態來源與分支比對`] };
  },
  'verifier.check': (ctx) => {
    ctx.inv.findings = [...ctx.inv.sourceErrors, ...verify(ctx.repo, ctx.project, ctx.inv.head, ctx.inv.branchInfo)];
    const h = high(ctx.inv.findings);
    const msg = `發現 ${ctx.inv.findings.length} 個問題（高 ${h.length}）`;
    return h.length
      ? { status: 'done', message: msg, stance: 'dissent', reasons: ['不同意把盤點結果直接當成現況', ...h.map((f) => f.message)] }
      : { status: 'done', message: msg, stance: 'agree', reasons: ['文件與實際沒有高風險落差'] };
  },
  'tester.run': (ctx) => {
    if (!ctx.opts.withTests) {
      ctx.inv.tests = ctx.previous?.tests || [];
      return { status: 'done', message: '本次略過（未加 --with-tests），沿用上次結果', stance: 'agree', reasons: ['這次沒有親手跑測試，只沿用上次結果，不代表現在仍通過'] };
    }
    ctx.inv.tests = runTests(ctx.repo, ctx.project);
    ctx.inv.testsAt = new Date().toISOString();
    const bad = ctx.inv.tests.filter((t) => !t.ok);
    if (bad.length) return { status: 'error', message: `${bad.length} 項測試失敗：${bad.map((b) => b.name).join('、')}`, stance: 'dissent', reasons: bad.map((b) => `${b.name}：exit ${b.exitCode}`) };
    return { status: 'done', message: `${ctx.inv.tests.length} 項測試全部通過`, stance: 'agree', reasons: ctx.inv.tests.map((t) => `${t.name}${t.total != null ? ` ${t.passed}/${t.total}` : ''}`) };
  },
  'secretary.record': (ctx) => {
    const dir = p('projects', ctx.project.id);
    const inv = { generatedAt: new Date().toISOString(), projectId: ctx.project.id, ...ctx.inv, opinions: ctx.opinions };
    if (!ctx.opts.withTests && ctx.previous?.testsAt) inv.testsAt = ctx.previous.testsAt;
    delete inv.sourceErrors;
    writeJSON(path.join(dir, 'inventory.json'), inv);
    writeText(path.join(dir, 'INVENTORY.md'), renderMarkdown(ctx.project, inv));
    const n = ctx.opinions.filter((o) => o.stance !== 'agree').length;
    return { status: 'done', message: `已寫入 projects/${ctx.project.id}/inventory.json 與 INVENTORY.md${n ? `（含 ${n} 則異議，原文保留）` : ''}`, stance: 'agree', reasons: [] };
  },
  'gatekeeper.check': (ctx, step) => {
    const g = gateCheck(step.params?.action, ctx.project.id, ctx.config);
    return g.allowed
      ? { status: 'done', message: `放行：${g.reason}`, stance: 'agree', reasons: [g.reason] }
      : { status: 'waiting', message: `擋下：${g.reason}`, stop: true, stance: 'veto', reasons: [g.reason] };
  },
};

// ---------- 獨立思維：每個角色自己的提示詞、記憶、看得到的資料 ----------

/** 依角色的 blindTo 過濾資料：形成自己結論前，看不到那些角色的結論。 */
export function visibleData(role, ctx) {
  const inv = ctx.inv || {};
  const byProducer = {
    inventory: { summary: inv.summary, items: (inv.items || []).slice(0, 300) },
    verifier: { findings: inv.findings },
    tester: { tests: inv.tests },
  };
  const out = { shared: { head: inv.head, branches: inv.branchInfo?.branches, commits: inv.commits } };
  for (const [producer, data] of Object.entries(byProducer)) {
    if (producer === role.id || !(role.mind?.blindTo || []).includes(producer)) out[producer] = data;
  }
  return out;
}

export function readRoleMemory(role, lines = 30) {
  const file = p(role.mind?.memory || `memory/roles/${role.id}.md`);
  if (!fs.existsSync(file)) return '';
  return fs.readFileSync(file, 'utf8').trim().split('\n').slice(-lines).join('\n');
}

function appendRoleMemory(role, line) {
  const file = p(role.mind?.memory || `memory/roles/${role.id}.md`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.appendFileSync(file, `- ${line}\n`);
}

/** 給角色獨立工作階段的完整簡報：自己的提示詞＋自己的記憶＋專案＋看得到的資料＋這次的任務。 */
export function buildBrief(role, project, step, ctx) {
  const prompt = fs.existsSync(p(role.mind?.prompt || '')) ? fs.readFileSync(p(role.mind.prompt), 'utf8') : `你是${role.name}。`;
  return [
    prompt.trim(), '',
    '## 你的記憶（只有你看得到）', readRoleMemory(role) || '（空）', '',
    `## 專案：${project.name}（${project.repo.github}）`,
    ...(project.redLines || []).map((r) => `- 紅線：${r}`), '',
    `## 這次的任務：${step.action}`,
    ctx.lastResult ? `工具量測結果：${ctx.lastResult.message}` : '', '',
    '## 你看得到的資料（JSON）', '```json', JSON.stringify(visibleData(role, ctx), null, 1).slice(0, 60000), '```', '',
    '請獨立判斷，最後一段輸出回覆格式的 JSON。',
  ].join('\n');
}

/** 從代理的輸出取出最後一個 JSON 判斷。 */
export function parseVerdict(text) {
  const blocks = [...String(text).matchAll(/```json\s*([\s\S]*?)```/g)].map((m) => m[1]);
  const candidates = blocks.length ? blocks : (String(text).match(/\{[\s\S]*\}/g) || []);
  for (const c of candidates.reverse()) {
    try {
      const v = JSON.parse(c);
      if (['agree', 'dissent', 'veto'].includes(v.stance)) return v;
    } catch { /* 試下一個 */ }
  }
  return null;
}

/** 開一個新的獨立工作階段（每次都是新程序，不共用對話），讓角色自己判斷。 */
export function askAgent(role, brief, config) {
  const cmd = config.engines[role.engine]?.command;
  if (!cmd) return null;
  const r = spawnSync(cmd, { shell: true, input: brief, encoding: 'utf8', timeout: (config.engines[role.engine].timeoutSec || 600) * 1000, maxBuffer: 16 * 1024 * 1024 });
  const v = r.status === 0 ? parseVerdict(r.stdout) : null;
  if (!v) return { status: 'error', stance: 'dissent', summary: `${role.name}的獨立工作階段沒有回覆有效判斷`, reasons: [(r.stderr || r.stdout || '').trim().split('\n').slice(-3).join(' ')] };
  return v;
}

export const actionNames = () => Object.keys(ACTIONS);

/** 執行一個流程。每一步都要拿名額、檢查當日用量，結果寫進 memory/ledger/runs.json。 */
export function runWorkflow(workflowId, projectId, opts = {}) {
  const config = loadConfig();
  const wf = loadWorkflow(workflowId);
  const { project } = loadProject(projectId);
  const run = { id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`, workflow: wf.id, projectId,
    startedAt: new Date().toISOString(), status: 'working', steps: [] };
  const finish = (status, message) => {
    run.dissents = run.steps.filter((x) => x.stance && x.stance !== 'agree').map((x) => ({ role: x.role, stance: x.stance, reasons: x.reasons }));
    run.status = status; run.message = message; run.endedAt = new Date().toISOString(); saveRun(run); return run; };

  const repo = resolveProjectPath(project, opts.path);
  if (!repo) return finish('error', `找不到專案的本機路徑。請 git clone ${project.repo.github}，並在 studio.local.json 或環境變數 ${project.repo.localPathEnv} 指定路徑`);
  const roles = loadRoles();
  const ctx = { config, project, repo, opts, inv: null, opinions: [],
    previous: readJSON(p('projects', project.id, 'inventory.json'), null) };
  saveRun(run);

  for (const step of wf.steps) {
    const rec = { id: step.id, role: step.role, action: step.action, status: 'working', startedAt: new Date().toISOString() };
    run.steps.push(rec);
    const limit = checkDailyLimit(step.role, config);
    if (limit) { Object.assign(rec, { status: 'error', message: limit }); return finish('error', limit); }
    const slot = acquireSlot(step.role, projectId, run.id, config);
    if (!slot.ok) { Object.assign(rec, { status: 'waiting', message: slot.reason }); return finish('waiting', slot.reason); }
    saveRun(run);
    try {
      const fn = ACTIONS[step.action];
      if (!fn) throw new Error(`未知的動作：${step.action}`);
      if (step.needs && !ctx.inv) throw new Error(`步驟 ${step.id} 需要先完成盤點`);
      const role = roles.find((r) => r.id === step.role);
      const r = fn(ctx, step);
      const res = typeof r === 'string' ? { status: 'done', message: r, stance: 'agree', reasons: [] } : r;
      res.by = 'tool';
      // --agents：工具量完之後，由這個角色自己的獨立工作階段下判斷（不是主管替它決定）
      if (ctx.opts.agents && role.engine !== 'human' && config.engines[role.engine]?.command && step.action !== 'secretary.record') {
        ctx.lastResult = res;
        const v = askAgent(role, buildBrief(role, project, step, ctx), config);
        if (v) {
          res.by = 'agent';
          res.stance = role.id === 'gatekeeper' || v.stance !== 'veto' ? v.stance : 'dissent'; // 只有守門員能否決
          res.reasons = v.reasons || [];
          if (v.summary) res.message = `${res.message}｜${role.name}：${v.summary}`;
          if (v.status === 'error') res.status = 'error';
          if (res.stance === 'veto') { res.status = 'waiting'; res.stop = true; }
          if (v.memoryNote) appendRoleMemory(role, `${today(config.timezone)} 心得：${v.memoryNote}`);
        }
      }
      const opinion = { role: step.role, name: role.name, step: step.id, stance: res.stance, reasons: res.reasons || [], by: res.by };
      ctx.opinions.push(opinion);
      Object.assign(rec, { status: res.status, message: res.message, stance: res.stance, reasons: res.reasons || [], by: res.by, endedAt: new Date().toISOString() });
      appendRoleMemory(role, `${today(config.timezone)} ${project.name}／${wf.name}：${({ agree: '同意', dissent: '異議', veto: '否決' })[res.stance] || res.stance}，${res.message}`);
      addUsage(step.role, 0, config);
      if (res.stop) return finish(res.status, res.message);
      if (res.status === 'error' && !step.continueOnError) return finish('error', res.message);
    } catch (err) {
      Object.assign(rec, { status: 'error', message: err.message, endedAt: new Date().toISOString() });
      addUsage(step.role, 0, config);
      return finish('error', err.message);
    } finally {
      slot.release();
    }
    saveRun(run);
  }
  const failed = run.steps.find((s) => s.status === 'error');
  return finish(failed ? 'error' : 'done', failed ? failed.message : `${wf.name}完成`);
}
