// 看板：把工作室狀態內嵌進單檔網頁 dashboard/index.html（直接用瀏覽器開也能看）。
import fs from 'node:fs';
import { p, readJSON, writeText, loadConfig, loadRoles, loadRegistry } from './core.mjs';
import { roleStatuses, loadRuns, usageToday, activeLocks } from './runner.mjs';

export function projectStatus(id, runs, inv) {
  const last = runs.find((r) => r.projectId === id);
  if (last) return last.status;
  return inv ? 'done' : 'waiting';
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
    projects.push({ id: e.id, name: e.name, tags: e.tags || [], github: proj.repo?.github, links: proj.links || {},
      status: projectStatus(e.id, runs, inv), summary: inv?.summary || null, generatedAt: inv?.generatedAt || null,
      findings: inv?.findings?.length || 0 });
    if (inv) {
      inventories[e.id] = { head: inv.head, items: inv.items, findings: inv.findings || [], tests: inv.tests || [], testsAt: inv.testsAt || null,
        commits: inv.commits || [], opinions: inv.opinions || [], branchVia: inv.branchInfo?.via, redLines: proj.redLines || [] };
    }
  }
  return {
    generatedAt: new Date().toISOString(),
    config: { name: config.name, statuses: config.statuses, limits: config.limits, engines: config.engines },
    roles: roles.map((r) => ({ id: r.id, name: r.name, level: r.level, reportsTo: r.reportsTo, engine: r.engine, persona: r.persona, duties: r.duties, state: states[r.id] })),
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
  return out;
}
