#!/usr/bin/env node
// 專案依賴圖（JS／TS／Python，免安裝）：誰引用誰、有沒有繞圈、哪些引用斷掉、改一個檔會影響到誰。
//   node deps.mjs <專案資料夾>                      總覽：最多人引用的檔、繞圈、斷掉的引用、沒人引用的檔
//   node deps.mjs <專案資料夾> --impact 檔案路徑      改這個檔會影響到哪些檔、要跑哪些測試
//   node deps.mjs <專案資料夾> --cochange [--since 90] 常常一起改、卻沒有互相引用的檔（藏起來的依賴，讀 git 歷史）
//   共用：--skip a,b 不看的資料夾；--json 給程式讀
// 限制：靠文字比對找 import，組出來的路徑（import(變數)）看不到；「沒人引用」只是線索，刪之前先全文搜尋檔名。
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, resolve, dirname, relative, extname, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

const CODE = new Set(['.js', '.mjs', '.cjs', '.ts', '.tsx', '.jsx', '.mts', '.py', '.html']);
const SKIP = ['node_modules', '.git', 'dist', 'out', 'build', 'coverage', '__pycache__', '.venv', 'venv', 'vendor'];
const isTest = f => /(^|\/)(tests?|__tests__)\/|[._-]test\.|[._]spec\.|(^|\/)test_[^/]*\.py$/.test(f);
const slash = p => p.split(sep).join('/');

export function listFiles(root, skip = []) {
  const no = new Set([...SKIP, ...skip]), out = [];
  (function walk(dir) {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const at = join(dir, e.name), rel = slash(relative(root, at));
      if (no.has(e.name) || no.has(rel)) continue;
      if (e.isDirectory()) walk(at); else if (e.isFile() && CODE.has(extname(e.name))) out.push(rel);
    }
  })(root);
  return out.sort();
}

// 去掉註解，字串照留（路徑就在字串裡）。
export function stripComments(s) {
  return s.replace(/("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|\/\*[\s\S]*?\*\/|(^|[^:\\])\/\/[^\n]*/g, (m, str, pre) => str ?? pre ?? '');
}
function specsJs(text) {
  const s = stripComments(text), out = [];
  const add = (re, kind) => { for (const m of s.matchAll(re)) out.push({ spec: m[1], kind }); };
  add(/(?:^|[;}\s])(?:import|export)\s*(?:[\w*$\s{},]+?\s*from\s*)?["']([^"'\n]+)["']/g, 'import');
  add(/\bimport\s*\(\s*["'`]([^"'`$\n]+)["'`]\s*\)/g, 'dynamic');
  add(/\brequire\s*\(\s*["']([^"'\n]+)["']\s*\)/g, 'require');
  add(/new\s+URL\s*\(\s*["']([^"'\n]+\.(?:m?js|ts))["']\s*,\s*import\.meta\.url/g, 'url');
  return out;
}
function specsPy(text) {
  const out = [];
  for (const m of text.matchAll(/^\s*from\s+(\.*[\w.]*)\s+import\s+([^\n#]+)/gm)) out.push({ spec: m[1], names: m[2].replace(/[()]/g, '').split(',').map(x => x.trim().split(/\s+/)[0]).filter(Boolean), kind: 'py' });
  for (const m of text.matchAll(/^\s*import\s+([^\n#]+)/gm)) for (const n of m[1].split(',')) out.push({ spec: n.trim().split(/\s+/)[0], names: [], kind: 'py' });
  return out;
}
function resolveJs(root, from, spec, html) {
  const local = /^\.{1,2}\//.test(spec) || (html && !/^(?:[a-z]+:|\/\/|#|data:)/i.test(spec));
  if (!local) return { outside: true };
  const base = resolve(root, dirname(from), spec.replace(/[?#].*$/, '').replace(/^\//, ''));
  for (const c of [base, ...['.js', '.mjs', '.ts', '.tsx', '.jsx', '.cjs', '.json'].map(x => base + x), base.replace(/\.js$/, '.ts'), join(base, 'index.js'), join(base, 'index.ts')])
    if (existsSync(c) && statSync(c).isFile()) return { file: slash(relative(root, c)) };
  return { missing: true };
}
function resolvePy(root, from, { spec, names }) {
  const dots = spec.match(/^\.*/)[0].length, parts = spec.slice(dots).split('.').filter(Boolean);
  const bases = dots ? [resolve(root, dirname(from), ...Array(dots - 1).fill('..'))] : [resolve(root, dirname(from)), root], hit = [];
  for (const b of bases) {
    const at = join(b, ...parts);
    for (const c of [at + '.py', join(at, '__init__.py'), ...names.map(n => join(at, n + '.py'))]) if (existsSync(c)) hit.push(slash(relative(root, c)));
    if (hit.length) break;
  }
  return hit;
}

export function graph(root, { skip = [] } = {}) {
  const files = listFiles(root, skip), known = new Set(files), edges = new Map(files.map(f => [f, new Set()])), missing = [];
  for (const f of files) {
    const text = readFileSync(join(root, f), 'utf8'), ext = extname(f);
    if (ext === '.py') { for (const s of specsPy(text)) for (const to of resolvePy(root, f, s)) if (to !== f && known.has(to)) edges.get(f).add(to); continue; }
    let specs = [];
    if (ext === '.html') {
      for (const m of text.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
        const src = m[1].match(/\bsrc\s*=\s*["']([^"']+)["']/i)?.[1];
        if (src) specs.push({ spec: src, html: true }); else if (!/importmap|json/i.test(m[1])) specs.push(...specsJs(m[2]));
      }
    } else specs = specsJs(text);
    for (const s of specs) {
      const r = resolveJs(root, f, s.spec, s.html);
      if (r.missing) missing.push({ from: f, spec: s.spec }); else if (r.file && r.file !== f && known.has(r.file)) edges.get(f).add(r.file);
    }
  }
  const back = new Map(files.map(f => [f, new Set()]));
  for (const [f, tos] of edges) for (const t of tos) back.get(t).add(f);
  return { files, edges, back, missing };
}

// 繞圈（Tarjan，不用遞迴，幾萬檔也不會爆）
export function cycles({ files, edges }) {
  const idx = new Map(), low = new Map(), on = new Set(), stack = [], out = []; let n = 0;
  for (const s of files) {
    if (idx.has(s)) continue;
    const work = [[s, [...edges.get(s)], 0]]; idx.set(s, n); low.set(s, n++); stack.push(s); on.add(s);
    while (work.length) {
      const top = work.at(-1), [v, next] = top;
      if (top[2] < next.length) {
        const w = next[top[2]++];
        if (!idx.has(w)) { idx.set(w, n); low.set(w, n++); stack.push(w); on.add(w); work.push([w, [...edges.get(w)], 0]); }
        else if (on.has(w)) low.set(v, Math.min(low.get(v), idx.get(w)));
      } else {
        work.pop(); if (work.length) { const p = work.at(-1)[0]; low.set(p, Math.min(low.get(p), low.get(v))); }
        if (low.get(v) === idx.get(v)) { const g = []; let w; do { w = stack.pop(); on.delete(w); g.push(w); } while (w !== v); if (g.length > 1) out.push(g.sort()); }
      }
    }
  }
  return out.sort((a, b) => b.length - a.length);
}

export function impact({ back }, file) {
  if (!back.has(file)) throw Error(`找不到這個檔：${file}`);
  const depth = new Map([[file, 0]]), queue = [file];
  while (queue.length) { const f = queue.shift(); for (const u of back.get(f)) if (!depth.has(u)) { depth.set(u, depth.get(f) + 1); queue.push(u); } }
  depth.delete(file);
  const all = [...depth].sort((a, b) => a[1] - b[1] || a[0].localeCompare(b[0]));
  return { direct: all.filter(x => x[1] === 1).map(x => x[0]), all: all.map(x => x[0]), tests: all.map(x => x[0]).filter(isTest) };
}

export function cochange(root, { files, edges }, { since = 90, min = 4, share = 0.6 } = {}) {
  const log = execFileSync('git', ['-C', root, '-c', 'core.quotepath=off', 'log', `--since=${since} days ago`, '--no-merges', '--relative', '--name-only', '--format=%x00'], { encoding: 'utf8', maxBuffer: 1 << 28 });
  const known = new Set(files), one = new Map(), two = new Map();
  for (const c of log.split('\0')) {
    const fs = [...new Set(c.split('\n').map(x => x.trim()).filter(x => known.has(x) && !isTest(x)))];
    if (fs.length < 1 || fs.length > 25) continue; // 大搬家、整批備份不算
    for (const f of fs) one.set(f, (one.get(f) ?? 0) + 1);
    for (let i = 0; i < fs.length; i++) for (let j = i + 1; j < fs.length; j++) { const k = [fs[i], fs[j]].sort().join('\0'); two.set(k, (two.get(k) ?? 0) + 1); }
  }
  return [...two].map(([k, n]) => { const [a, b] = k.split('\0'); return { a, b, n, share: n / Math.min(one.get(a), one.get(b)) }; })
    .filter(x => x.n >= min && x.share >= share && !edges.get(x.a).has(x.b) && !edges.get(x.b).has(x.a)).sort((x, y) => y.n - x.n);
}

function main() {
  const args = process.argv.slice(2), opt = k => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : undefined; };
  const root = resolve(args[0] && !args[0].startsWith('--') ? args[0] : '.'), json = args.includes('--json');
  const g = graph(root, { skip: (opt('skip') ?? '').split(',').filter(Boolean) });
  const list = (title, rows, max = 15) => { console.log(`\n${title}（${rows.length}）`); for (const r of rows.slice(0, max)) console.log('  ' + r); if (rows.length > max) console.log(`  …還有 ${rows.length - max} 個，加 --json 看全部`); };
  if (opt('impact')) {
    const file = slash(existsSync(join(root, opt('impact'))) ? opt('impact').replace(/^\.\//, '') : relative(root, resolve(opt('impact')))), r = impact(g, file);
    if (json) return console.log(JSON.stringify(r, null, 1));
    console.log(`改 ${file}：直接影響 ${r.direct.length} 個檔，連帶共 ${r.all.length} 個`);
    list('直接引用它的', r.direct, 40); list('要跑的測試', r.tests, 60);
    if (!r.tests.length) console.log('  沒有測試碰得到它 → 先補一個記下現在行為的測試再動手');
    return;
  }
  if (args.includes('--cochange')) {
    const r = cochange(root, g, { since: Number(opt('since') ?? 90) });
    if (json) return console.log(JSON.stringify(r, null, 1));
    return list('常一起改、卻沒有互相引用（可能有藏起來的依賴或重複的邏輯）', r.map(x => `${x.n} 次（${Math.round(x.share * 100)}%）${x.a} ↔ ${x.b}`), 25);
  }
  const loops = cycles(g), hubs = [...g.back].map(([f, s]) => [f, s.size]).sort((a, b) => b[1] - a[1]).filter(x => x[1]), alone = g.files.filter(f => !g.back.get(f).size && !isTest(f) && extname(f) !== '.html');
  const edges = [...g.edges.values()].reduce((n, s) => n + s.size, 0);
  if (json) return console.log(JSON.stringify({ files: g.files.length, edges, cycles: loops, missing: g.missing, hubs: hubs.slice(0, 50), alone }, null, 1));
  console.log(`${g.files.length} 個程式檔、${edges} 條引用`);
  list('繞圈的引用', loops.map(c => c.join(' → '))); list('斷掉的引用', g.missing.map(m => `${m.from} 找不到 ${m.spec}`));
  list('最多檔案引用（改它要最小心）', hubs.map(([f, n]) => `${n}  ${f}`), 12); list('沒有檔案引用（入口、指令，或可能是死碼；刪之前先搜尋檔名）', alone, 12);
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main();
