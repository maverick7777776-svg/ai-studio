// 看板：把工作室狀態內嵌進單檔網頁 dashboard/index.html（直接用瀏覽器開也能看）。
import { writeTalk } from './talk.mjs';
import fs from 'node:fs';
import { p, readJSON, writeText, loadConfig, loadRoles, loadRegistry } from './core.mjs';
import { roleStatuses, loadRuns, usageToday, activeLocks } from './runner.mjs';
import { listProposals, loadContests, loadRewards, loadDiscipline, suspension, companyJournalPath, roleJournalPath, bonusRuns } from './life.mjs';

export function projectStatus(id, runs, inv) {
  const last = runs.find((r) => r.projectId === id);
  if (last) return last.status;
  return inv ? 'done' : 'waiting';
}

// 角色日記的最近幾筆（給 3D 辦公室點小人時看）：日期標題、時間戳紀錄、決策標題與決定
export function journalTail(roleId, tz, n = 24) {
  const file = roleJournalPath(roleId, tz);
  if (!fs.existsSync(file)) return [];
  return fs.readFileSync(file, 'utf8').split('\n')
    .filter((l) => /^## \d{4}-\d{2}-\d{2}/.test(l) || /^- \d{2}:\d{2}｜/.test(l) || l.startsWith('### ') || l.startsWith('- 決定：'))
    .slice(-n).map((l) => l.length > 220 ? l.slice(0, 220) + '…' : l);
}

export function collectDashboardData() {
  const config = loadConfig();
  const order = config.roleOrder || [];
  const rank = (id) => (order.indexOf(id) < 0 ? 999 : order.indexOf(id));
  const roles = loadRoles().sort((a, b) => rank(a.id) - rank(b.id));
  const runs = loadRuns();
  const states = roleStatuses(roles, runs);
  const reg = loadRegistry();
  const projects = [];
  const inventories = {};
  for (const e of reg.projects) {
    const inv = readJSON(p('projects', e.id, 'inventory.json'), null);
    const proj = readJSON(p(e.config), {});
    const wl = readJSON(p('projects', e.id, 'worklog.json'), null);
    projects.push({ id: e.id, name: e.name, kind: proj.kind || 'project', brief: proj.brief || '', assignee: proj.assignee || null, worklog: wl, tags: e.tags || [], github: proj.repo?.github, links: proj.links || {},
      status: projectStatus(e.id, runs, inv), summary: inv?.summary || null, generatedAt: inv?.generatedAt || null,
      findings: inv?.findings?.length || 0 });
    if (inv) {
      inventories[e.id] = { head: inv.head, items: inv.items, findings: inv.findings || [], tests: inv.tests || [], testsAt: inv.testsAt || null,
        commits: inv.commits || [], opinions: inv.opinions || [], branchVia: inv.branchInfo?.via, redLines: proj.redLines || [] };
    }
  }
  for (const r of roles) {
    const sus = suspension(r.id, config);
    if (sus) states[r.id] = { ...states[r.id], status: 'error', message: `回家反省中，${sus.until} 回來上班：${sus.reason}`, mood: { kind: 'suspended', id: 'at-home', pose: 'absent', effect: '當天不能派工', text: '在家反省，桌上只剩一盆多肉' } };
    else if (!states[r.id]?.mood) states[r.id] = { ...states[r.id], mood: { kind: 'idle', id: 'unassigned', pose: 'idle', text: '還沒派工，在座位上發呆' } };
  }
  const cj = companyJournalPath(config.timezone);
  const rewards = loadRewards();
  return {
    generatedAt: new Date().toISOString(),
    office: {
      proposals: listProposals().slice(-30).map(({ text, ...x }) => x),
      contest: loadContests().contests.at(-1) || null,
      contestEveryDays: config.creative?.everyDays ?? 7,
      points: rewards.points,
      bonus: Object.fromEntries(roles.map((r) => [r.id, bonusRuns(r.id, config)]).filter(([, v]) => v)),
      suspended: loadDiscipline().suspended,
      companyJournal: fs.existsSync(cj) ? fs.readFileSync(cj, 'utf8').split('\n').filter((l) => l.startsWith('### ') || l.startsWith('- 決定：')).slice(-16) : [],
      models: config.models,
    },
    tropes: (readJSON(p('roles', 'library', 'tropes.json'), { tropes: [] }).tropes).map(({ id, name, catchphrase }) => ({ id, name, catchphrase })),
    config: { name: config.name, statuses: config.statuses, itemKinds: config.itemKinds, limits: config.limits, engines: config.engines, departments: config.departments || [], owner: config.owner || null },
    roles: roles.map((r) => ({ id: r.id, name: r.name, post: r.post, quirks: r.quirks || [], department: r.department, motto: r.motto, ability: r.ability,
      mind: r.mind ? { asks: r.mind.asks, saysNoWhen: r.mind.saysNoWhen } : null, complexity: r.complexity, level: r.level, reportsTo: r.reportsTo, engine: r.engine, persona: r.persona, duties: r.duties, state: states[r.id], journal: journalTail(r.id, config.timezone) })),
    projects, inventories,
    usage: usageToday(config),
    locks: activeLocks(config).map(({ file, ...l }) => l),
    runs: runs.slice(0, 20),
    verify: readJSON(p('memory', 'ledger', 'verify.json'), null),
  };
}

export function buildDashboard() {
  const tpl = fs.readFileSync(p('tools', 'dashboard.template.html'), 'utf8');
  const data = JSON.stringify(collectDashboardData()).replace(/</g, '\\u003c');
  const out = p('dashboard', 'index.html');
  writeText(out, tpl.replace('/*__STUDIO_DATA__*/null', () => data));
  buildRoster();
  buildCrew();
  writeTalk();
  return out;
}

/** 3D 辦公室的名冊（dashboard/roster.js）：從 roles/*.json 產生，file:// 直接開也讀得到；座位依部門自動排，不寫死人數。 */
export function rosterData(roles = loadRoles()) {
  const short = (x) => String(x).split(/[（(]/)[0].trim();
  return roles.map((r) => ({
    id: r.id, name: r.name, post: r.post, dept: r.department, lead: ['boss', 'manager'].includes(r.level) ? 1 : 0, sup: r.reportsTo || null,
    // 筆記本裡顯示的專業與工具（技能包）
    skills: (r.toolkit?.competencies || []).map(short), tools: (r.toolkit?.ready || []).map(short),
    // 開放世界和老闆說話時用：他自己在意什麼、一定會問的話、口頭禪（各人不同，不是寫死的台詞）
    mind: { asks: r.mind?.asks || '', priorities: (r.mind?.priorities || []).slice(0, 3) }, voice: { catchphrase: r.voice?.catchphrase || '' },
  }));
}
export function buildRoster() {
  const out = p('dashboard', 'roster.js');
  const json = JSON.stringify(rosterData(), null, 1).replace(/</g, '\\u003c');
  writeText(out, `// 自動產生（node tools/studio.mjs dashboard），來源 roles/*.json；不要手改\nwindow.__ROSTER__ = ${json};\n`);
  return out;
}

/** 夜航外景旅程的名冊（dashboard/crew.js）：站上每位角色的座右銘、專屬能力、口頭禪、職責與作品集，全部來自 roles/*.json 與 memory/works/。 */
export function crewData(roles = loadRoles()) {
  const short = (x) => String(x).split(/[（(]/)[0].trim();
  const works = (id) => {
    const f = p('memory', 'works', id, 'README.md'); if (!fs.existsSync(f)) return [];
    return fs.readFileSync(f, 'utf8').split('\n').filter((l) => /^- \d{4}-\d{2}-\d{2}｜/.test(l)).slice(0, 8).map((l) => {
      const c = l.slice(2).split('｜'); const txt = (x) => String(x || '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*`]/g, '').trim();
      return { date: c[0], kind: txt(c[1]), name: txt(c[2]), note: txt(c[4] || c[3]).slice(0, 90) };
    });
  };
  return roles.map((r) => ({
    id: r.id, name: r.name, post: r.post, dept: r.department, lead: ['boss', 'manager'].includes(r.level) ? 1 : 0, sup: r.reportsTo || null,
    motto: r.motto || '', tone: r.persona?.tone || '', mind: r.persona?.personality || '',
    ability: r.ability ? { name: r.ability.name || '', desc: r.ability.desc || '', cost: r.ability.cost || '' } : null,
    duties: (r.duties || []).map(short).slice(0, 4), skills: (r.toolkit?.competencies || []).map(short), tools: (r.toolkit?.ready || []).map(short).slice(0, 12),
    works: works(r.id),
  }));
}
export function buildCrew() {
  const out = p('dashboard', 'crew.js');
  const json = JSON.stringify(crewData()).replace(/</g, '\\u003c');
  writeText(out, `// 自動產生（node tools/studio.mjs dashboard），來源 roles/*.json 與 memory/works/；不要手改\nwindow.__CREW__ = ${json};\n`);
  return out;
}
