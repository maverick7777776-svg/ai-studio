// 工作室核心：讀設定、驗證格式、路徑解析。零依賴，Node 18+。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = process.env.STUDIO_ROOT
  ? path.resolve(process.env.STUDIO_ROOT)
  : path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

export const STATUSES = ['working', 'waiting', 'done', 'error'];
export const BUCKETS = ['done', 'inProgress', 'todo'];
export const LEVELS = ['boss', 'secretary', 'manager', 'staff'];

export const p = (...parts) => path.join(ROOT, ...parts);

export function readJSON(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (err) {
    if (fallback !== undefined && err.code === 'ENOENT') return fallback;
    throw new Error(`讀不到或不是合法 JSON：${path.relative(ROOT, file)}（${err.message}）`);
  }
}

export function writeJSON(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2) + '\n');
  fs.renameSync(tmp, file);
}

export function writeText(file, text) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
}

export const loadConfig = () => readJSON(p('studio.config.json'));

export function loadRoles() {
  return fs
    .readdirSync(p('roles'))
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((f) => readJSON(p('roles', f)));
}

export const loadRegistry = () => readJSON(p('projects', 'registry.json'));

export function loadProject(id) {
  const entry = loadRegistry().projects.find((x) => x.id === id);
  if (!entry) throw new Error(`專案未登記：${id}（先執行 studio register）`);
  return { entry, project: readJSON(p(entry.config)) };
}

export function loadWorkflow(id) {
  return readJSON(p('workflows', `${id}.json`));
}

export function loadWorkflows() {
  return fs
    .readdirSync(p('workflows'))
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((f) => readJSON(p('workflows', f)));
}

/** 專案的本機路徑：環境變數 > studio.local.json > 與工作室同層的同名資料夾。只讀，不複製。 */
export function resolveProjectPath(project, override) {
  const candidates = [];
  if (override) candidates.push(override);
  if (project.repo?.localPathEnv && process.env[project.repo.localPathEnv]) {
    candidates.push(process.env[project.repo.localPathEnv]);
  }
  const local = readJSON(p('studio.local.json'), {});
  if (local.projects?.[project.id]) candidates.push(local.projects[project.id]);
  const repoName = project.repo?.github?.split('/')[1];
  if (repoName) candidates.push(path.join(ROOT, '..', repoName));
  for (const c of candidates) {
    const abs = path.resolve(ROOT, c);
    if (fs.existsSync(path.join(abs, '.git'))) return abs;
  }
  return null;
}

export const today = (tz = 'Asia/Taipei', d = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);

// ---------- 格式驗證 ----------

function need(errors, where, cond, msg) {
  if (!cond) errors.push(`${where}：${msg}`);
}

export function validateConfig(c) {
  const e = [];
  need(e, 'studio.config.json', c && typeof c === 'object', '不是物件');
  need(e, 'studio.config.json', JSON.stringify(Object.keys(c.statuses || {}).sort()) === JSON.stringify([...STATUSES].sort()),
    '狀態必須剛好是 working／waiting／done／error');
  const L = c.limits || {};
  for (const k of ['maxConcurrentRoles', 'maxConcurrentPerProject', 'dailyRuns', 'dailyTokenBudget']) {
    need(e, 'studio.config.json limits', Number.isInteger(L[k]) && L[k] > 0, `${k} 必須是正整數`);
  }
  need(e, 'studio.config.json', Array.isArray(c.approvalRequired) && c.approvalRequired.includes('push-main') && c.approvalRequired.includes('deploy'),
    'approvalRequired 必須包含 push-main 與 deploy');
  return e;
}

export function validateRole(r, all, config) {
  const e = [];
  const w = `roles/${r.id}.json`;
  need(e, w, /^[a-z][a-z0-9-]*$/.test(r.id || ''), 'id 必須是小寫英文');
  need(e, w, typeof r.name === 'string' && r.name, '缺 name');
  need(e, w, LEVELS.includes(r.level), `level 必須是 ${LEVELS.join('／')}`);
  need(e, w, r.engine && config.engines[r.engine], `engine 必須是 ${Object.keys(config.engines).join('／')}`);
  for (const k of ['personality', 'tone', 'decisionStyle']) need(e, w, typeof r.persona?.[k] === 'string' && r.persona[k], `persona.${k} 必填`);
  if (r.level === 'boss') need(e, w, r.reportsTo === null, '老闆不向任何人回報');
  else need(e, w, all.some((x) => x.id === r.reportsTo), `reportsTo 指向不存在的角色：${r.reportsTo}`);
  need(e, w, Array.isArray(r.duties) && r.duties.length > 0, 'duties 至少一項');
  // 獨立思維：每個角色要有自己的提示詞與記憶檔，且不可共用
  need(e, w, typeof r.mind?.prompt === 'string' && fs.existsSync(p(r.mind.prompt)), 'mind.prompt 必須指向存在的提示詞檔');
  need(e, w, typeof r.mind?.memory === 'string' && r.mind.memory.startsWith('memory/roles/'), 'mind.memory 必須在 memory/roles/ 底下');
  need(e, w, r.engine === 'human' || r.mind?.isolation === 'own-session', 'AI 角色的 mind.isolation 必須是 own-session');
  for (const b of r.mind?.blindTo || []) need(e, w, all.some((x) => x.id === b) && b !== r.id, `mind.blindTo 指向不存在的角色：${b}`);
  const shared = all.filter((x) => x.id !== r.id && x.mind && r.mind && (x.mind.memory === r.mind.memory || x.mind.prompt === r.mind.prompt));
  need(e, w, shared.length === 0, `提示詞或記憶檔與 ${shared.map((x) => x.id).join('、')} 共用，角色必須各自獨立`);
  if (r.engine !== 'human') {
    need(e, w, r.permissions?.pushMain === false && r.permissions?.deploy === false, 'AI 角色不得有 pushMain／deploy 權限');
  }
  return e;
}

export function validateRoleTree(roles) {
  const e = [];
  const byId = new Map(roles.map((r) => [r.id, r]));
  need(e, 'roles/', roles.filter((r) => r.level === 'boss').length === 1, '必須剛好一位老闆');
  for (const r of roles) {
    const seen = new Set();
    let cur = r;
    while (cur && cur.reportsTo) {
      if (seen.has(cur.id)) { e.push(`roles/${r.id}.json：回報鏈有循環`); break; }
      seen.add(cur.id);
      cur = byId.get(cur.reportsTo);
    }
  }
  return e;
}

export function validateProject(pr, entry) {
  const e = [];
  const w = entry?.config || `projects/${pr.id}/project.json`;
  need(e, w, /^[a-z0-9][a-z0-9-]*$/.test(pr.id || ''), 'id 必須是小寫英數與 -');
  if (entry) need(e, w, entry.id === pr.id, `registry id（${entry.id}）與設定 id 不同`);
  need(e, w, typeof pr.name === 'string' && pr.name, '缺 name');
  const kind = pr.kind || 'project';
  need(e, w, ['project', 'task', 'research', 'creative', 'ops'].includes(kind), 'kind 必須是 project／task／research／creative／ops');
  if (kind === 'project' || pr.repo) need(e, w, /^[^/\s]+\/[^/\s]+$/.test(pr.repo?.github || ''), 'repo.github 必須是 owner/repo');
  else need(e, w, typeof pr.brief === 'string' && pr.brief.length > 0, '非 repo 項目要有 brief（需求說明）');
  const srcs = pr.inventory?.sources || [];
  srcs.forEach((s, i) => {
    need(e, w, s.type === 'markdown-table', `inventory.sources[${i}].type 目前只支援 markdown-table`);
    need(e, w, typeof s.file === 'string', `inventory.sources[${i}].file 必填`);
    try { new RegExp(s.idPattern || '.'); } catch { e.push(`${w}：inventory.sources[${i}].idPattern 不是合法正規式`); }
    for (const r of s.rules || []) need(e, w, BUCKETS.includes(r.bucket), `規則 bucket 必須是 ${BUCKETS.join('／')}`);
  });
  for (const t of pr.tests || []) need(e, w, t.name && t.command, 'tests 每項要有 name 與 command');
  return e;
}

export function validateWorkflow(wf, roles) {
  const e = [];
  const w = `workflows/${wf.id}.json`;
  need(e, w, wf.id && wf.name, '缺 id 或 name');
  need(e, w, Array.isArray(wf.steps) && wf.steps.length > 0, 'steps 至少一步');
  for (const s of wf.steps || []) {
    need(e, w, s.role === '$assignee' || roles.some((r) => r.id === s.role), `步驟 ${s.id} 的角色不存在：${s.role}`);
    need(e, w, typeof s.action === 'string', `步驟 ${s.id} 缺 action`);
  }
  return e;
}

export function validateAll() {
  const errors = [];
  const config = loadConfig();
  errors.push(...validateConfig(config));
  const roles = loadRoles();
  for (const r of roles) errors.push(...validateRole(r, roles, config));
  errors.push(...validateRoleTree(roles));
  const reg = loadRegistry();
  const ids = new Set();
  for (const entry of reg.projects) {
    if (ids.has(entry.id)) errors.push(`projects/registry.json：重複的專案 id ${entry.id}`);
    ids.add(entry.id);
    try { errors.push(...validateProject(readJSON(p(entry.config)), entry)); } catch (err) { errors.push(err.message); }
  }
  for (const wf of loadWorkflows()) errors.push(...validateWorkflow(wf, roles));
  return { errors, counts: { roles: roles.length, projects: reg.projects.length, workflows: loadWorkflows().length } };
}

/** 台北時間的易讀格式：2026-11-01 23:07 */
export function fmtTime(iso, tz = 'Asia/Taipei') {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  const s = new Intl.DateTimeFormat('sv-SE', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).format(d);
  return `${s}（台北）`;
}
