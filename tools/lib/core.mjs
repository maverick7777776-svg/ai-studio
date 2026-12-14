// 工作室核心：讀設定、驗證格式、路徑解析。零依賴，Node 18+。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { marketingErrors } from './division.mjs';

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
  if (c.rigor?.default) need(e, 'studio.config.json', RIGORS.includes(c.rigor.default), `rigor.default 必須是 ${RIGORS.join('／')}`);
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
  // 部門與本命職業（有設定部門時才檢查，舊格式仍可讀）
  if (config.departments?.length) {
    need(e, w, config.departments.some((d) => d.id === r.department), `department 必須是 ${config.departments.map((d) => d.id).join('／')}`);
    need(e, w, typeof r.post === 'string' && r.post, '缺 post（崗位）');
  }
  // 獨立思維的四個欄位：先問、最重視、何時說不、常跟誰爭
  if (r.mind?.asks !== undefined || config.departments?.length) {
    for (const k of ['asks', 'values', 'saysNoWhen']) need(e, w, typeof r.mind?.[k] === 'string' && r.mind[k], `mind.${k} 必填`);
    need(e, w, Array.isArray(r.mind?.arguesWith) && r.mind.arguesWith.length > 0, 'mind.arguesWith 至少一位');
    for (const a of r.mind?.arguesWith || []) need(e, w, all.some((x) => x.id === a) && a !== r.id, `mind.arguesWith 指向不存在的角色：${a}`);
  }
  return e;
}

/** 部門檢查：每個部門的主管存在、屬於該部門，且是主管（或老闆）；員工向自己部門的主管回報。 */
export function validateDepartments(roles, config) {
  const e = [];
  const byId = new Map(roles.map((r) => [r.id, r]));
  for (const d of config.departments || []) {
    const h = byId.get(d.head);
    need(e, `studio.config.json departments.${d.id}`, h && h.department === d.id && ['boss', 'manager'].includes(h.level), `部門主管 ${d.head} 必須存在、屬於${d.name}且是主管`);
  }
  for (const r of roles.filter((x) => x.level === 'staff' && x.department)) {
    const head = (config.departments || []).find((d) => d.id === r.department)?.head;
    need(e, `roles/${r.id}.json`, r.reportsTo === head, `員工要向自己部門的主管（${head}）回報`);
  }
  return e;
}

/**
 * 誰來裁決：部門內由主管；跨部門由大掌錨（老闆）；會出霧關的（上線、交付、花錢、簽約）由 Quan。
 * @returns {{ by: string, name: string, why: string }}
 */
export function arbiterFor(roleA, roleB, roles, config, action = null) {
  const owner = config.owner?.name || 'Quan';
  if (action && (config.arbitration?.mainRiverActions || config.approvalRequired || []).includes(action)) {
    return { by: 'owner', name: owner, why: `「${action}」會出霧關，由 ${owner} 最後決定` };
  }
  const boss = roles.find((r) => r.level === 'boss');
  const a = roles.find((r) => r.id === roleA);
  const b = roles.find((r) => r.id === roleB);
  if (a?.department && a.department === b?.department) {
    const d = (config.departments || []).find((x) => x.id === a.department);
    const head = roles.find((r) => r.id === d?.head);
    if (head && head.id !== a.id && head.id !== b.id) return { by: head.id, name: head.name, why: `同在${d.name}，由部門主管裁決` };
  }
  return { by: boss?.id || 'boss', name: boss?.name || '老闆', why: '跨部門（或牽涉部門主管本人），由大掌錨裁決' };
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

/** 流程檔位：minimal（預設，只派負責人）／standard／full。 */
export const RIGORS = ['minimal', 'standard', 'full'];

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
  if (pr.rigor != null) need(e, w, RIGORS.includes(pr.rigor), `rigor 必須是 ${RIGORS.join('／')}`);
  for (const sc of pr.screens || []) need(e, w, typeof sc.target === 'string' && sc.target, 'screens 每項要有 target（網址或 html 路徑）');
  // 分工規則（2026-12-14）：行銷在立案時就要配好
  for (const msg of marketingErrors(pr.marketing)) e.push(`${w}：${msg}`);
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
    for (const k of ['rigor', 'review', 'selfCheck']) if (Array.isArray(s[k])) need(e, w, s[k].every((x) => RIGORS.includes(x)) && !!wf.rigor, `步驟 ${s.id} 的 ${k} 只能寫 ${RIGORS.join('／')}，而且流程要有 rigor 說明`);
  }
  if (wf.rigor) need(e, w, RIGORS.every((r) => typeof wf.rigor[r] === 'string'), `rigor 要說明 ${RIGORS.join('／')} 三檔`);
  return e;
}

/** 小狀態清單：四種大狀態都要有；每筆有 id、text、pose，id 在同一個大狀態內不重複；回家反省一定要標 effect。 */
export function validateMoods(config) {
  const e = [];
  const w = 'studio.config.json moods';
  for (const st of Object.keys(config.statuses || {})) {
    const M = config.moods?.[st];
    if (!M || !Object.values(M).some((l) => l?.length)) { e.push(`${w}：缺少「${st}」的小狀態`); continue; }
    const seen = new Set();
    for (const [kind, list] of Object.entries(M)) {
      for (const x of list) {
        if (typeof x === 'string') continue; // 舊格式仍可用
        if (!x.id || !x.text || !x.pose) e.push(`${w}.${st}.${kind}：每筆要有 id、text、pose（${JSON.stringify(x).slice(0, 40)}）`);
        if (seen.has(x.id)) e.push(`${w}.${st}：重複的 id ${x.id}`);
        seen.add(x.id);
        if (kind === 'suspended' && !x.effect) e.push(`${w}.${st}.${kind}.${x.id}：回家反省要寫 effect（真的會停派工）`);
      }
    }
  }
  return e;
}

/** 職場動漫典型：每位角色 0 到 2 個（建議 1 到 2 個），都要在 roles/library/tropes.json 裡。 */
export function validateQuirks(roles, lib = readJSON(p('roles', 'library', 'tropes.json'), { tropes: [] })) {
  const e = [];
  const ids = new Set(lib.tropes.map((t) => t.id));
  for (const r of roles) {
    const q = r.quirks || [];
    if (q.length > 2) e.push(`roles/${r.id}.json：quirks 最多 2 個`);
    for (const x of q) if (!ids.has(x)) e.push(`roles/${r.id}.json：quirks 的「${x}」不在 roles/library/tropes.json`);
  }
  return e;
}

/** 文件寫的角色人數要和 roles/ 實際人數一樣（借鏡 CCGS README 自相矛盾的教訓：人數改了文件沒跟著改）。 */
export function validateDocCounts(roles, files = ['AGENTS.md', 'README.md', 'roles/README.md']) {
  const e = [];
  for (const f of files) {
    if (!fs.existsSync(p(f))) continue;
    for (const m of fs.readFileSync(p(f), 'utf8').matchAll(/(\d+) ?位(?:本命職業)?角色/g))
      if (Number(m[1]) !== roles.length) e.push(`${f}：寫「${m[0]}」，但 roles/ 實際有 ${roles.length} 位，請同步文件`);
  }
  return e;
}

export function validateAll() {
  const errors = [];
  const config = loadConfig();
  errors.push(...validateConfig(config));
  errors.push(...validateMoods(config));
  const roles = loadRoles();
  for (const r of roles) errors.push(...validateRole(r, roles, config));
  errors.push(...validateRoleTree(roles));
  errors.push(...validateDepartments(roles, config));
  errors.push(...validateQuirks(roles));
  errors.push(...validateDocCounts(roles));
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
