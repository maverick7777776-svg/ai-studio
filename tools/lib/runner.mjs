// 流程執行器：派工、名額上限、每日用量、守門。
import fs from 'node:fs';
import path from 'node:path';
import { p, readJSON, writeJSON, writeText, loadConfig, loadRoles, loadProject, loadWorkflow, resolveProjectPath, today, arbiterFor, RIGORS } from './core.mjs';
import { spawnSync } from 'node:child_process';
import { mood, favoredMoods, pick, logEntry, logDecision, suspension, recordError, bonusRuns, submitProposal, modelFor } from './life.mjs';
import { collect, verify, runTests, summarize, renderMarkdown } from './inventory.mjs';
import { KITS, checkKit, shoot, logWork } from './kit.mjs';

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
  const per = L.dailyRunsPerRole?.[roleId] != null ? L.dailyRunsPerRole[roleId] + bonusRuns(roleId, config) : null;
  if (per != null && (d.byRole[roleId] || 0) >= per) return `${roleId} 今日用量已滿（${d.byRole[roleId]}/${per} 次）`;
  // 原本有 dailyTokenBudget，但 token 從來沒被記錄（永遠是 0），是假的上限，2026-11 進廠維護時拿掉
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

/** 把用過的同意改成「已使用」，同一筆只能放行一次。 */
export function markApprovalUsed(a) {
  const file = p('memory', 'approvals.md');
  const txt = fs.readFileSync(file, 'utf8');
  if (!a?.line || !txt.includes(a.line)) return;
  fs.writeFileSync(file, txt.replace(a.line, a.line.replace(/|s*有效s*$/, '| 已使用')));
}

export function gateCheck(action, projectId, config = loadConfig()) {
  if (!config.approvalRequired.includes(action)) return { allowed: true, reason: `${action} 不在紅線清單` };
  // 只認 Quan（owner）本人的同意；大掌錨是 AI 老闆，它的授權不算
  const approvers = config.owner?.approvers || ['Quan'];
  const owner = config.owner?.name || 'Quan';
  // 只認今天或昨天的（2026-11 進廠維護：舊的「有效」永遠有效，同一筆可以放行無限次）
  const fresh = [today(config.timezone), today(config.timezone, new Date(Date.now() - 86400000))];
  const ok = loadApprovals().find((a) => a.action.split(/[／/]/).includes(action) && a.project === projectId && a.state === '有效' && approvers.includes(a.by) && fresh.includes(a.date));
  return ok
    ? { allowed: true, reason: `找到 ${ok.by} ${ok.date} 的同意（${ok.scope}）`, approval: ok }
    : { allowed: false, reason: `「${action}」會出霧關，需要 ${owner} 明確同意，memory/approvals.md 沒有有效紀錄` };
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
    // projectFault：測試員如實回報「專案」的測試失敗，不是測試員犯錯，不能挨罵、不能被罰回家（否則等於懲罰說真話的人）
    if (bad.length) return { status: 'error', projectFault: true, message: `${bad.length} 項測試失敗：${bad.map((b) => b.name).join('、')}`, stance: 'dissent', reasons: bad.map((b) => `${b.name}：exit ${b.exitCode}`) };
    return { status: 'done', message: `${ctx.inv.tests.length} 項測試全部通過`, stance: 'agree', reasons: ctx.inv.tests.map((t) => `${t.name}${t.total != null ? ` ${t.passed}/${t.total}` : ''}`) };
  },
  // 驗墨師放閘前掃外洩金鑰（工具櫃 secrets）。真的找到就擋下；機器沒裝工具時照實說沒掃。
  'reviewer.scan': (ctx) => {
    const miss = checkKit('secrets');
    if (miss.length) return { status: 'waiting', message: `這台機器沒裝 ${miss.join('、')}，這次沒掃金鑰，發布停在等待`, stance: 'dissent', reasons: ['沒有實際掃過，不能當作沒有外洩；先跑 bash tools/setup/install-free-tools.sh'] };
    const r = KITS.secrets.run(ctx.repo, {});
    ctx.inv.secretScan = { at: new Date().toISOString(), ok: r.ok, summary: r.summary };
    if (!r.ok) return { status: 'error', message: `外洩金鑰掃描：${r.summary}`, stance: 'veto', reasons: [r.body.split('\n').slice(2, 8).join('；') || r.summary] };
    return { status: 'done', message: `外洩金鑰掃描：${r.summary}`, stance: 'agree', reasons: [] };
  },
  // 改到畫面的項目，要真的打開看過、留下截圖才算完成（借鏡 CCGS：測試通過不代表畫面對）。
  'tester.evidence': (ctx, step, role) => {
    const { project, config } = ctx;
    const screens = project.screens || [];
    if (!hasScreen(project)) return { status: 'done', message: '這個項目沒有畫面，不需要截圖', stance: 'agree', reasons: [] };
    const dir = p('projects', project.id, 'evidence');
    const shots = [], problems = [];
    if (screens.length && !checkKit('shot').length) {
      for (const sc of screens) {
        const target = /^[a-z]+:\/\//i.test(sc.target) ? sc.target : path.resolve(ctx.repo || p(''), sc.target);
        const name = String(sc.name || path.basename(String(sc.target))).replace(/[^\w一-鿿.-]+/g, '_');
        const r = shoot(target, path.join(dir, `${today(config.timezone)}-${name}.png`), sc);
        if (!r.file) { problems.push(`${sc.name || sc.target}：${r.summary}`); continue; }
        shots.push(path.relative(p(''), r.file).split(path.sep).join('/'));
        problems.push(...(r.problems || []).map((x) => `${sc.name || sc.target}：${x}`));
        logWork(role, `截圖驗收：${project.name}／${sc.name || sc.target}`, r.file, r.summary);
      }
    }
    const maxAge = (config.evidence?.maxAgeHours ?? 24) * 3600e3;
    // 只認真的圖：檔頭是 PNG／JPEG／WebP 而且大於 1KB（2026-11-12 實測：0 位元組的「午餐便當.png」也能過關）
    const fresh = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /\.(png|jpe?g|webp)$/i.test(f) && Date.now() - fs.statSync(path.join(dir, f)).mtimeMs <= maxAge && isRealImage(path.join(dir, f))) : [];
    const all = [...new Set([...shots, ...fresh.map((f) => `projects/${project.id}/evidence/${f}`)])];
    if (!all.length) {
      const why = screens.length && checkKit('shot').length ? `這台機器缺 ${checkKit('shot').join('、')}，沒辦法自動截圖` : '沒有找到最近的截圖';
      return { status: 'waiting', stop: true, message: `畫面改動要截圖才算完成：${why}`, stance: 'dissent',
        reasons: [`把畫面打開看過，截圖放進 projects/${project.id}/evidence/（或用 studio kit shot <網址或 html> --role <自己的 id>），再重跑`] };
    }
    ctx.evidence = all;
    return problems.length
      ? { status: 'done', message: `有截圖 ${all.length} 張，但畫面有 ${problems.length} 個問題`, stance: 'dissent', reasons: problems, evidence: all }
      : { status: 'done', message: `有截圖 ${all.length} 張：${all.slice(0, 3).join('、')}`, stance: 'agree', reasons: all, evidence: all };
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
  'task.think': (ctx, step, role) => {
    if (!ctx.opts.agents) return { status: 'waiting', message: `${role.name}需要動腦：加上 --agents 才會開工作階段做這件事`, stance: 'agree', reasons: [], stop: true };
    return { status: 'done', message: step.label || step.action, stance: 'agree', reasons: [], agentOnly: true };
  },
  'task.record': (ctx) => {
    const lines = [`# ${ctx.project.name}・工作紀錄`, '', `> 由秘書自動整理。項目類型：${ctx.config.itemKinds?.[ctx.project.kind] || ctx.project.kind}`, '',
      ctx.project.brief ? `## 需求\n\n${ctx.project.brief}\n` : '',
      ctx.dispatch ? `## 這次派工\n\n${ctx.dispatch.text}\n` : '',
      ctx.evidence?.length ? `## 畫面截圖\n\n${ctx.evidence.map((f) => `- ${f}`).join('\n')}\n` : '',
      '## 各角色意見', '',
      ...ctx.opinions.map((o) => `- ${o.name}：${({ agree: '同意', dissent: '異議', veto: '否決' })[o.stance] || o.stance}${o.reasons?.length ? `（${o.reasons.join('；')}）` : ''}`), '',
      '## 成果', '', ...ctx.outputs.map((o) => `### ${o.name}\n\n${o.output}\n`)];
    writeText(path.join(p('projects', ctx.project.id), 'WORKLOG.md'), lines.join('\n'));
    writeJSON(path.join(p('projects', ctx.project.id), 'worklog.json'), { at: new Date().toISOString(), opinions: ctx.opinions, outputs: ctx.outputs });
    return { status: 'done', message: `已寫入 projects/${ctx.project.id}/WORKLOG.md`, stance: 'agree', reasons: [] };
  },
  'gatekeeper.check': (ctx, step) => {
    const g = gateCheck(step.params?.action, ctx.project.id, ctx.config);
    // 異議要留紀錄：蓋印前先看完這次所有異議
    const seen = ctx.opinions.filter((o) => o.stance && o.stance !== 'agree');
    const seenNote = seen.length ? `蓋印前看過 ${seen.length} 則異議：${seen.map((o) => `${o.name}（${(o.reasons || [])[0] || '未附理由'}）`).join('；')}` : '蓋印前看過：這次沒有異議';
    if (g.allowed && g.approval && !ctx.opts.dryRun) markApprovalUsed(g.approval);
    return g.allowed
      ? { status: 'done', message: `放行：${g.reason}`, stance: 'agree', reasons: [g.reason, seenNote], dissentsSeen: seen.length }
      : { status: 'waiting', message: `擋下：${g.reason}`, stop: true, stance: 'veto', reasons: [g.reason, seenNote], dissentsSeen: seen.length };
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
  // 前面步驟交出來的成果（工作本身，不是別人的判斷）一律看得到，審稿的人才有東西可審
  if (ctx.outputs?.length) out.deliverables = ctx.outputs.map((o) => ({ from: o.name, step: o.step, output: String(o.output).slice(0, 20000) }));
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
    `## 項目：${project.name}（${project.repo?.github || project.kind || "task"}）`,
    ...(project.redLines || []).map((r) => `- 紅線：${r}`), '',
    `## 這次的任務：${step.label || step.action}`,
    project.brief ? `需求：${project.brief}` : '',
    onRigor(step.selfCheck, ctx.rigor) && step.selfCheck ? `\n## 這次是 ${ctx.rigor} 輕檔：沒有主管拆解、也沒有審查員，做完請自己檢查一遍，在 reasons 列出你檢查了哪些地方。` : '',
    ctx.feedback ? `\n## ${ctx.feedback.from}退回第 ${ctx.feedback.round} 次，要你修改：\n${ctx.feedback.summary || ''}\n${(ctx.feedback.reasons || []).map((r) => '- ' + r).join('\n')}` : '',
    ctx.lastResult ? `工具量測結果：${ctx.lastResult.message}` : '', '',
    '## 你看得到的資料（JSON）', '```json', JSON.stringify(visibleData(role, ctx), null, 1).slice(0, 60000), '```', '',
    '請獨立判斷，最後一段輸出回覆格式的 JSON。',
  ].join('\n');
}

/** 從代理的輸出取出最後一個 JSON 判斷。 */
export function parseVerdict(text) {
  // 從最後面往前找：每個「{」配每個「}」都試著解析，取第一個有 stance 的。
  // 舊寫法用 ```json…``` 切，成果裡一有程式碼區塊就切壞，整步被當成錯誤、角色被罰回家反省（2026-11-12 實測）。
  const s = String(text);
  const ends = [];
  for (let i = s.length - 1; i >= 0 && ends.length < 400; i--) if (s[i] === '}') ends.push(i);
  let tries = 0;
  for (let start = s.lastIndexOf('{'); start >= 0 && tries < 20000; start = start > 0 ? s.lastIndexOf('{', start - 1) : -1) {
    for (const end of ends) {
      if (end <= start) break;
      tries++;
      try {
        const v = JSON.parse(s.slice(start, end + 1));
        if (v && ['agree', 'dissent', 'veto'].includes(v.stance)) return v;
      } catch { /* 試下一個 */ }
    }
  }
  return null;
}

/** 開一個新的獨立工作階段（每次都是新程序，不共用對話），讓角色自己判斷。依難度挑模型。 */
export function askAgent(role, brief, config, step = {}) {
  const tpl = config.engines[role.engine]?.command;
  if (!tpl) return null;
  const { model } = modelFor(role, step, config);
  const cmd = model ? tpl.replaceAll('{model}', model) : tpl.replace(/\s*--model\s+\{model\}/g, '');
  const r = spawnSync(cmd, { shell: true, input: brief, encoding: 'utf8', timeout: (config.engines[role.engine].timeoutSec || 600) * 1000, maxBuffer: 16 * 1024 * 1024 });
  const v = r.status === 0 ? parseVerdict(r.stdout) : null;
  if (!v) return { status: 'error', stance: 'dissent', summary: `${role.name}的獨立工作階段沒有回覆有效判斷`, reasons: [(r.stderr || r.stdout || '').trim().split('\n').slice(-3).join(' ')], model };
  return { ...v, model };
}

export const actionNames = () => Object.keys(ACTIONS);

const STANCE = { agree: '同意', dissent: '異議', veto: '否決' };

/** 執行一步：工具量測 →（--agents）角色自己的工作階段判斷。 */
function executeStep(ctx, step, role) {
  const { config, project } = ctx;
  const fn = ACTIONS[step.action];
  if (!fn) throw new Error(`未知的動作：${step.action}`);
  if (step.needs && !ctx.inv && project.kind === 'project') throw new Error(`步驟 ${step.id} 需要先完成盤點`);
  const r = fn(ctx, step, role);
  const res = typeof r === 'string' ? { status: 'done', message: r, stance: 'agree', reasons: [] } : { ...r };
  res.by = 'tool';
  const thinks = ctx.opts.agents && role.engine !== 'human' && config.engines[role.engine]?.command && !step.toolOnly;
  if (thinks) {
    ctx.lastResult = res;
    const v = askAgent(role, buildBrief(role, project, step, ctx), config, step);
    if (v) {
      res.by = 'agent';
      res.model = v.model;
      res.stance = role.id === 'gatekeeper' || v.stance !== 'veto' ? v.stance : 'dissent'; // 只有守門員能否決
      res.reasons = v.reasons || [];
      if (v.summary) res.message = res.agentOnly ? v.summary : `${res.message}｜${role.name}：${v.summary}`;
      if (v.output) res.output = v.output;
      if (v.status === 'error') res.status = 'error';
      else if (res.agentOnly) res.status = 'done';
      if (res.stance === 'veto') { res.status = 'waiting'; res.stop = true; }
      if (v.memoryNote) appendRoleMemory(role, `${today(config.timezone)} 心得：${v.memoryNote}`);
      if (v.idea?.title && v.idea?.idea) {
        try { res.proposal = submitProposal(role, v.idea, config); } catch { /* 想法不完整就算了 */ }
      }
    }
  }
  return res;
}

/** 上級審稿（--agents 且步驟 review:true）：上級可以退回，最多改 maxRevisions 次。 */
function reviewLoop(ctx, step, role, res, roles) {
  const { config, project } = ctx;
  const boss = roles.find((r) => r.id === role.reportsTo);
  if (!ctx.opts.agents || !onRigor(step.review, ctx.rigor) || !boss || boss.engine === 'human' || res.status !== 'done') return { res, revisions: 0, verdict: null };
  let revisions = 0;
  for (;;) {
    const brief = [
      fs.existsSync(p(boss.mind?.prompt || '')) ? fs.readFileSync(p(boss.mind.prompt), 'utf8').trim() : `你是${boss.name}。`, '',
      `## 你的下屬「${role.name}」交來的成果（第 ${revisions + 1} 版）`,
      `專案：${project.name}`, `任務：${step.action}`, `結論：${res.message}`,
      res.output ? `成果內容：\n${String(res.output).slice(0, 20000)}` : '', `理由：${(res.reasons || []).join('；')}`, '',
      '請以上級身分審稿。可以接受（stance=agree）或退回修改（stance=dissent，reasons 寫要改什麼）。最後一段輸出回覆格式的 JSON。',
    ].join('\n');
    const v = askAgent(boss, brief, config, { complexity: boss.reviewComplexity || boss.complexity });
    if (!v || v.stance === 'agree' || v.status === 'error') return { res, revisions, verdict: v, boss };
    if (revisions >= (config.review?.maxRevisions ?? 2)) return { res, revisions, verdict: v, boss, gaveUp: true };
    revisions++;
    ctx.feedback = { from: boss.name, round: revisions, reasons: v.reasons || [], summary: v.summary };
    res = executeStep(ctx, step, role);
    ctx.feedback = null;
  }
}

// ---------- 流程檔位（rigor）：依案子大小決定派幾個人 ----------

/** 項目有沒有畫面（visual:true 或有 screens 清單）。 */
/** 檔頭真的是圖，而且不是空檔。 */
export function isRealImage(file) {
  try {
    if (fs.statSync(file).size < 1024) return false;
    const fd = fs.openSync(file, 'r'); const b = Buffer.alloc(12); fs.readSync(fd, b, 0, 12, 0); fs.closeSync(fd);
    return b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) || (b[0] === 0xff && b[1] === 0xd8)
      || (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP');
  } catch { return false; }
}

export const hasScreen = (project) => !!(project.visual || project.screens?.length);

/** 步驟欄位可以是 true／false 或檔位清單（例如 ["standard","full"]）。 */
export function onRigor(v, rigor) {
  if (Array.isArray(v)) return v.includes(rigor);
  return !!v;
}

/** 這次用哪個檔位：指令 --rigor ＞ 項目設定 ＞ studio.config.json rigor.default ＞ minimal。流程沒有分檔就不管。 */
export function pickRigor(wf, project, opts = {}, config = loadConfig()) {
  if (!wf.rigor) return null;
  const r = opts.rigor || project.rigor || config.rigor?.default || 'minimal';
  if (!RIGORS.includes(r)) throw new Error(`沒有這個流程檔位：${r}（可用 ${RIGORS.join('／')}）`);
  return r;
}

/** 開工前先講清楚這次派誰、不派誰（借鏡 CCGS team.size：免得以為整個團隊都在做）。 */
export function dispatchPlan(wf, project, rigor, roles = loadRoles()) {
  const name = (id) => roles.find((r) => r.id === id)?.name || id;
  const steps = wf.steps.map((s) => ({ ...s, role: s.role === '$assignee' ? (project.assignee || 'builder') : s.role }));
  const on = (s) => (!s.rigor || onRigor(s.rigor, rigor)) && !(s.onlyIfVisual && !hasScreen(project));
  const used = steps.filter(on);
  const reviewers = used.filter((s) => onRigor(s.review, rigor)).map((s) => roles.find((r) => r.id === s.role)?.reportsTo).filter(Boolean);
  const sent = [...new Set([...used.map((s) => s.role), ...reviewers])];
  const skipped = [...new Set(steps.filter((s) => !on(s)).map((s) => s.role))].filter((id) => !sent.includes(id));
  return { rigor, sent, skipped, text: `${rigor ? `${rigor} 檔，` : ''}派：${sent.map(name).join('、')}${skipped.length ? `；不派：${skipped.map(name).join('、')}` : ''}` };
}

/** 執行一個流程。每一步都要拿名額、檢查當日用量，結果寫進 memory/ledger/runs.json，並寫進角色日記。 */
export function runWorkflow(workflowId, projectId, opts = {}) {
  const config = loadConfig();
  const wf = loadWorkflow(workflowId);
  const { project: raw } = loadProject(projectId);
  const project = { kind: 'project', ...raw };
  const run = { id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`, workflow: wf.id, projectId,
    startedAt: new Date().toISOString(), status: 'working', steps: [] };
  const finish = (status, message) => {
    // 異議留紀錄，並標出由誰裁決（部門內→主管；跨部門→大掌錨；紅線→Quan）
    const allRoles = loadRoles();
    run.dissents = run.steps.map((x, i) => ({ x, prev: run.steps.slice(0, i).reverse().find((y) => y.role !== x.role) }))
      .filter(({ x }) => x.stance && x.stance !== 'agree')
      .map(({ x, prev }) => {
        const a = arbiterFor(x.role, prev?.role || x.role, allRoles, config, x.stance === 'veto' ? x.gateAction : null);
        return { role: x.role, stance: x.stance, reasons: x.reasons, against: prev?.role || null, arbiter: a.by, arbiterName: a.name, why: a.why };
      });
    run.status = status; run.message = message; run.endedAt = new Date().toISOString(); saveRun(run); return run; };

  let repo = null;
  if (wf.requiresRepo !== false) {
    if (!project.repo?.github) return finish('error', `「${project.name}」不是 repo 專案，請改用 task 流程`);
    repo = resolveProjectPath(project, opts.path);
    if (!repo) return finish('error', `找不到專案的本機路徑。請 git clone ${project.repo.github}，並在 studio.local.json 或環境變數 ${project.repo.localPathEnv} 指定路徑`);
  }
  const roles = loadRoles();
  const byId = Object.fromEntries(roles.map((r) => [r.id, r]));
  let rigor;
  try { rigor = pickRigor(wf, project, opts, config); } catch (err) { return finish('error', err.message); }
  if (rigor) { run.rigor = rigor; run.dispatch = dispatchPlan(wf, project, rigor, roles); }
  const ctx = { config, project, repo, opts, rigor, dispatch: run.dispatch, runStartedAt: run.startedAt, inv: null, opinions: [], outputs: [],
    previous: readJSON(p('projects', project.id, 'inventory.json'), null) };
  saveRun(run);
  const fill = (text, extra = {}) => String(text).replaceAll('{boss}', extra.boss || '上級').replaceAll('{n}', extra.n ?? 1);

  for (const step0 of wf.steps) {
    if (rigor && step0.rigor && !onRigor(step0.rigor, rigor)) continue;
    if (step0.onlyIfVisual && !hasScreen(project)) continue;
    const step = { ...step0, role: step0.role === '$assignee' ? (project.assignee || 'builder') : step0.role };
    const role = byId[step.role];
    const bossName = byId[role?.reportsTo]?.name || '老闆';
    const seed = `${run.id}:${step.id}`;
    const fav = favoredMoods(role);
    const rec = { id: step.id, role: step.role, action: step.action, status: 'working', startedAt: new Date().toISOString(),
      mood: mood('working', seed, null, config, fav) };
    run.steps.push(rec);
    saveRun(run);
    const susp = suspension(step.role, config);
    if (susp) {
      const msg = `${role.name}回家反省中（${susp.since} 起，到 ${susp.until} 才能回來上班）：${susp.reason}`;
      Object.assign(rec, { status: 'error', message: msg, mood: (({ text, ...m }) => ({ ...m, text: fill(text, { boss: bossName }) }))(mood('error', seed, 'suspended', config)) });
      return finish('error', msg);
    }
    const limit = checkDailyLimit(step.role, config);
    if (limit) { Object.assign(rec, { status: 'error', message: limit }); return finish('error', limit); }
    const slot = acquireSlot(step.role, projectId, run.id, config);
    if (!slot.ok) {
      Object.assign(rec, { status: 'waiting', message: slot.reason, mood: mood('waiting', seed, 'queue', config) });
      return finish('waiting', slot.reason);
    }
    try {
      let res;
      try { res = executeStep(ctx, step, role); } catch (err) { res = { status: 'error', message: err.message, stance: 'dissent', reasons: [err.message], by: 'tool', thrown: true }; }
      addUsage(step.role, 0, config);
      // 紀律：第一次錯誤挨罵＋重做；再錯就回家反省
      if (res.status === 'error' && !res.projectFault) {
        let d = recordError(step.role, res.message, config);
        rec.discipline = [{ consequence: d.consequence, message: res.message }];
        if (d.consequence === 'scolded' && config.discipline?.retryOnFirstError && !res.thrown) {
          logEntry(role, { did: `出錯：${res.message}`, mood: { text: fill(mood('error', seed, 'scolded', config).text, { boss: bossName }) }, next: '重做一次' }, config);
          rec.redo = true;
          const again = executeStep(ctx, step, role);
          addUsage(step.role, 0, config);
          if (again.status === 'error') {
            d = recordError(step.role, again.message, config);
            rec.discipline.push({ consequence: d.consequence, message: again.message });
          }
          res = again;
        }
        if (d.consequence === 'suspended') {
          logDecision({ id: 'company', name: bossName }, {
            title: `${role.name}回家反省`, context: `專案「${project.name}」的${wf.name}，${role.name}今天第 ${d.count} 次出錯`,
            problem: '要不要讓這位員工繼續上工', options: ['繼續派工', '回家反省到明天'], decision: '回家反省到明天，期間不派工',
            reasons: [res.message], expected: '明天回來後先重跑同一個流程', confidence: '高',
          }, config, { company: true });
        }
      }
      // 上級審稿（只有 --agents）
      const rv = reviewLoop(ctx, step, role, res, roles);
      res = rv.res;
      if (rv.revisions) rec.revisions = rv.revisions;
      if (rv.verdict) rec.review = { by: rv.boss.id, stance: rv.verdict.stance, summary: rv.verdict.summary, gaveUp: !!rv.gaveUp };
      // 小狀態
      const last = rec.discipline?.at(-1)?.consequence;
      if (res.status === 'error') rec.mood = mood('error', seed, last || null, config, fav);
      else if (res.status === 'waiting') rec.mood = mood('waiting', seed, res.stance === 'veto' ? 'approval' : null, config, fav);
      else if (rv.revisions) rec.mood = mood('done', seed, 'rejected', config);
      else rec.mood = mood('done', seed, rv.verdict ? 'approved' : null, config, fav);
      if (rec.mood?.text) rec.mood.text = fill(rec.mood.text, { boss: bossName, n: rv.revisions || 1 });

      const opinion = { role: step.role, name: role.name, step: step.id, stance: res.stance, reasons: res.reasons || [], by: res.by };
      ctx.opinions.push(opinion);
      if (res.output) ctx.outputs.push({ role: step.role, name: role.name, step: step.id, output: res.output });
      if (step.params?.action) rec.gateAction = step.params.action;
      Object.assign(rec, { status: res.status, message: res.message, stance: res.stance, reasons: res.reasons || [], by: res.by, model: res.model, proposal: res.proposal, endedAt: new Date().toISOString() });
      // 日記：每一步都記；有判斷的記決策
      logEntry(role, { did: `${project.name}／${wf.name}：${res.message}`, mood: rec.mood,
        next: res.status === 'done' ? `交給${bossName}` : res.status === 'waiting' ? '等待' : '明天再試' }, config);
      if (res.stance !== 'agree' || res.by === 'agent' || step.role === 'gatekeeper') {
        logDecision(role, {
          title: `${project.name}・${step.action}：${STANCE[res.stance] || res.stance}`,
          context: `${wf.name}第 ${run.steps.length} 步${ctx.lastResult ? `；工具量測：${ctx.lastResult.message}` : ''}`,
          problem: '這一步的結果可以往下走嗎', options: ['同意', '異議', ...(step.role === 'gatekeeper' ? ['否決'] : [])],
          decision: STANCE[res.stance] || res.stance, reasons: res.reasons, expected: res.message,
          state: rec.mood?.text, confidence: res.by === 'agent' ? '由本人判斷' : '依工具規則',
        }, config);
      }
      if (res.stance === 'veto') {
        logDecision({ id: 'company', name: role.name }, {
          title: `否決：${project.name} 的 ${step.params?.action || step.action}`, context: `${wf.name}`, problem: '紅線動作可以執行嗎',
          options: ['放行', '否決'], decision: '否決，流程停在等待', reasons: res.reasons, expected: `${config.owner?.name || 'Quan'} 明確同意、秘書抄進 memory/approvals.md 後重跑`, confidence: '高',
        }, config, { company: true });
      }
      appendRoleMemory(role, `${today(config.timezone)} ${project.name}／${wf.name}：${STANCE[res.stance] || res.stance}，${res.message}`);
      if (res.stop) return finish(res.status, res.message);
      if (res.status === 'error' && !step.continueOnError) return finish('error', res.message);
    } finally {
      slot.release();
    }
    saveRun(run);
  }
  const failed = run.steps.find((s) => s.status === 'error');
  // 有步驟停在「等待」（例如沒掃金鑰）就不能算完成
  const pending = run.steps.find((s) => s.status === 'waiting');
  if (!failed && pending) return finish('waiting', pending.message);
  return finish(failed ? 'error' : 'done', failed ? failed.message : `${wf.name}完成`);
}
