// 產生 3D 辦公樓升級模組用的真實資料（dashboard/hub/data.js）。
// 來源全部是 repo 裡已經存在的紀錄：roles/*.json、memory/works、memory/proposals、memory/ledger/runs.json、
// memory/journals/company、projects/registry.json。這裡不編任何內容，讀不到就留空。
// 用法：node tools/hub/build-data.mjs
import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const P = (...a) => path.join(ROOT, ...a);
const rd = f => { try { return fs.readFileSync(P(f), 'utf8'); } catch { return null; } };
const rj = f => { try { return JSON.parse(rd(f)); } catch { return null; } };
const ls = d => { try { return fs.readdirSync(P(d)); } catch { return []; } };
const strip = s => String(s || '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*`]/g, '').trim();

/* 角色卡：把 roles/*.json 整理成畫面用的欄位 */
const roles = {};
for (const f of ls('roles').filter(f => f.endsWith('.json'))) {
  const r = rj('roles/' + f); if (!r || !r.id) continue;
  const pe = r.persona || {}, ab = r.ability || {}, mi = r.mind || {}, tk = r.toolkit || {};
  roles[r.id] = {
    name: r.name, post: r.post, dept: r.department, level: r.level, sup: r.reportsTo || null, motto: r.motto || '',
    personality: pe.personality || '', tone: pe.tone || '', decision: pe.decisionStyle || '',
    ability: ab.name ? { name: ab.name, desc: ab.desc || '', cost: ab.cost || '' } : null,
    weakness: r.weakness || '', growth: r.growth || [], duties: r.duties || [], outputs: r.outputs || [],
    asks: mi.asks || '', values: mi.values || '', saysNo: mi.saysNoWhen || '', argues: mi.arguesWith || [], canDissent: !!mi.canDissent,
    quirks: r.quirks || [], competencies: tk.competencies || [], ready: tk.ready || [],
    needsQuan: (tk.needsQuan || []).map(n => ({ what: n.what, why: n.why, kind: n.kind })),
  };
}

/* 作品：memory/works/<角色>/README.md 的每一列「日期｜類別｜名稱｜檔案｜說明」 */
const works = [];
for (const id of ls('memory/works')) {
  const md = rd(`memory/works/${id}/README.md`); if (!md) continue;
  for (const line of md.split('\n')) {
    const m = line.match(/^- (\d{4}-\d{2}-\d{2})｜([^｜]+)｜([^｜]+)｜([^｜]*)｜(.*)$/); if (!m) continue;
    works.push({ date: m[1], kind: m[2].trim(), title: strip(m[3]), ref: strip(m[4]), note: strip(m[5]), role: id, first: /初作/.test(m[3]) });
  }
}
works.sort((a, b) => b.date.localeCompare(a.date));

/* 提案：memory/proposals/*.md 開頭的 <!-- proposal {...} --> */
const proposals = [];
for (const f of ls('memory/proposals').filter(f => f.endsWith('.md'))) {
  const md = rd('memory/proposals/' + f) || ''; const m = md.match(/<!-- proposal (\{.*?\}) -->/); if (!m) continue;
  try { const j = JSON.parse(m[1]); const sec = t => { const x = md.match(new RegExp('## ' + t + '\\n([^#]*)')); return x ? x[1].trim() : ''; };
    proposals.push({ file: f, title: j.title, author: j.author, date: j.date, status: j.status, problem: sec('我看到的問題'), idea: sec('我的想法'), first: sec('第一步') }); } catch { /* 格式不對就跳過 */ }
}
proposals.sort((a, b) => b.date.localeCompare(a.date));

/* 工作紀錄：memory/ledger/runs.json（真的跑過的流程） */
const runs = ((rj('memory/ledger/runs.json') || {}).runs || []).slice(-40).reverse().map(r => ({
  id: r.id, workflow: r.workflow, project: r.projectId, at: r.startedAt, status: r.status,
  steps: (r.steps || []).map(s => ({ role: s.role, action: s.action, status: s.status, message: s.message || '', stance: s.stance || '' })),
}));

/* 編年史：memory/journals/company/*.md 的「### 時間 決策：標題」 */
const chronicle = [];
for (const f of ls('memory/journals/company').filter(f => f.endsWith('.md'))) {
  let day = ''; const md = rd('memory/journals/company/' + f) || '';
  for (const line of md.split('\n')) {
    const d = line.match(/^## (\d{4}-\d{2}-\d{2})/); if (d) { day = d[1]; continue; }
    const e = line.match(/^### (\d{2}:\d{2}) ([^：]+)：(.+)$/); if (e && day) chronicle.push({ date: day, time: e[1], kind: e[2], title: strip(e[3]), source: 'memory/journals/company/' + f });
  }
}
chronicle.sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));

/* 專案 */
const projects = ((rj('projects/registry.json') || {}).projects || []).map(p => { const c = rj(p.config) || {}; return { id: p.id, name: p.name, kind: p.kind || c.kind || '', brief: c.brief || '', assignee: c.assignee || '', tags: p.tags || [] }; });

const out = { builtAt: new Date().toISOString(), roles, works, proposals, runs, chronicle, projects };
fs.mkdirSync(P('dashboard/hub'), { recursive: true });
fs.writeFileSync(P('dashboard/hub/data.js'), '// 自動產生（node tools/hub/build-data.mjs），來源是 repo 裡的真實紀錄；不要手改\nwindow.__HUB_DATA__ = ' + JSON.stringify(out) + ';\n');
console.log(`hub data：角色 ${Object.keys(roles).length}、作品 ${works.length}、提案 ${proposals.length}、工作紀錄 ${runs.length}、編年史 ${chronicle.length}、專案 ${projects.length}`);
