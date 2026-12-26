#!/usr/bin/env node
// 新舊版本輪流跑同一個指令，比時間、CPU、記憶體最高用量，順便確認輸出一模一樣。
//   node bench.mjs --base origin/main --cmd "node scripts/x.mjs" [--runs 9] [--target 30] [--metric wall|cpu|rss] [--same-output] [--setup "npm ci"] [--json 檔案]
//   --base    拿來比的舊版本（提交、分支都可以），用 git worktree 另開一份，不碰目前的工作區；不給就只量現在
//   --target  目標：主要指標要少幾 %。達標＝中位數少了這麼多，而且 95% 區間整段都在「有變少」
//   --same-output  兩邊的標準輸出要逐字相同，不同就算失敗（重構、優化都該開）
// 兩邊交錯跑，前面各先暖身一次不計，避免把快取或機器忙閒算成改善。要 Linux／macOS 加 python3。
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, existsSync, symlinkSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const PY = `import os,sys,time,json
t=time.perf_counter();p=os.fork()
if p==0:
  os.execvp('bash',['bash','-c',sys.argv[1]])
_,st,u=os.wait4(p,0);s=time.perf_counter()-t
k=1 if sys.platform=='darwin' else 1024
sys.stderr.write('\\n@@BENCH'+json.dumps({'wall':s*1000,'cpu':(u.ru_utime+u.ru_stime)*1000,'rss':u.ru_maxrss*k/1048576,'code':os.waitstatus_to_exitcode(st)}))`;

export const median = a => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
// 改變幅度（%，負的＝變少）的中位數與 95% 區間；固定亂數種子，同樣的數字每次算出一樣的區間。
export function change(base, head, { rounds = 4000, seed = 7 } = {}) {
  let x = seed; const rnd = () => (x = (x * 1664525 + 1013904223) >>> 0) / 4294967296;
  const pick = a => a.map(() => a[Math.floor(rnd() * a.length)]), pct = (b, h) => (h / b - 1) * 100;
  const sims = Array.from({ length: rounds }, () => pct(median(pick(base)), median(pick(head)))).sort((a, b) => a - b);
  return { pct: pct(median(base), median(head)), lo: sims[Math.floor(rounds * 0.025)], hi: sims[Math.floor(rounds * 0.975)] };
}
export function verdict(c, target) {
  const real = c.hi < 0 ? '變少' : c.lo > 0 ? '變多' : '分不出差別';
  return { real, met: target == null ? null : real === '變少' && -c.pct >= target };
}

export function runOnce(cmd, cwd) {
  const r = spawnSync('python3', ['-I', '-c', PY, cmd], { cwd, maxBuffer: 1 << 30 }), err = r.stderr?.toString() ?? '', at = err.lastIndexOf('@@BENCH');
  if (at < 0) throw Error(`量不到：${err.slice(-400) || r.error}`);
  const m = JSON.parse(err.slice(at + 7));
  if (m.code !== 0) throw Error(`指令失敗（代碼 ${m.code}）：${err.slice(0, at).slice(-600)}`);
  return { ...m, out: createHash('sha256').update(r.stdout).digest('hex').slice(0, 16) };
}

export function bench({ root, base, cmd, runs = 9, setup }) {
  const sides = { head: { dir: root, rows: [] } }; let tmp, tree;
  const git = (...a) => execFileSync('git', ['-C', root, ...a], { encoding: 'utf8' }).trim();
  try {
    if (base) {
      const commit = git('rev-parse', '--verify', `${base}^{commit}`); tmp = mkdtempSync(join(tmpdir(), 'bench-')); tree = join(tmp, 'base');
      git('worktree', 'add', '--detach', '-q', tree, commit);
      if (!setup && existsSync(join(root, 'node_modules'))) symlinkSync(join(root, 'node_modules'), join(tree, 'node_modules'));
      sides.base = { dir: tree, rows: [], commit };
      if (setup) { const s = spawnSync('bash', ['-c', setup], { cwd: tree, encoding: 'utf8' }); if (s.status) throw Error(`準備舊版失敗：${s.stderr.slice(-400)}`); }
    }
    const names = Object.keys(sides).reverse();
    for (const n of names) runOnce(cmd, sides[n].dir);
    for (let i = 0; i < runs; i++) for (const n of i % 2 ? [...names].reverse() : names) sides[n].rows.push(runOnce(cmd, sides[n].dir));
    return sides;
  } finally { if (tree) { try { git('worktree', 'remove', '--force', tree); } catch { git('worktree', 'prune'); } } if (tmp) rmSync(tmp, { recursive: true, force: true }); }
}

function main() {
  const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
  const cmd = opt('cmd'), metric = opt('metric', 'wall'), target = opt('target') == null ? null : Number(opt('target')), runs = Number(opt('runs', 9)), root = resolve(opt('root', '.'));
  if (!cmd || !['wall', 'cpu', 'rss'].includes(metric) || !(runs >= 3)) { console.error('要給 --cmd "指令"；--metric 只能是 wall、cpu、rss；--runs 至少 3'); process.exit(2); }
  const s = bench({ root, base: opt('base'), cmd, runs, setup: opt('setup') }), NAME = { wall: '時間（毫秒）', cpu: 'CPU（毫秒）', rss: '記憶體最高（MB）' };
  const col = (side, k) => side.rows.map(r => r[k]), result = { cmd, runs, base: s.base?.commit ?? null, metrics: {} }; let bad = false;
  for (const k of ['wall', 'cpu', 'rss']) {
    const now = median(col(s.head, k)), row = { head: +now.toFixed(1) };
    if (s.base) { const c = change(col(s.base, k), col(s.head, k)); Object.assign(row, { base: +median(col(s.base, k)).toFixed(1), pct: +c.pct.toFixed(1), lo: +c.lo.toFixed(1), hi: +c.hi.toFixed(1) }, verdict(c, k === metric ? target : null)); }
    result.metrics[k] = row;
    console.log(s.base ? `${NAME[k]}：${row.base} → ${row.head}（${row.pct > 0 ? '+' : ''}${row.pct}%，95% 區間 ${row.lo}～${row.hi}）${row.real}` : `${NAME[k]}：${row.head}`);
  }
  if (s.base) {
    const outs = side => new Set(side.rows.map(r => r.out)), a = outs(s.base), b = outs(s.head);
    result.output = a.size > 1 || b.size > 1 ? '同一版每次輸出就不同，不能拿來比' : [...a][0] === [...b][0] ? '相同' : '不同';
    console.log(`輸出：${result.output}`);
    if (args.includes('--same-output') && result.output !== '相同') bad = true;
    if (target != null) { const m = result.metrics[metric]; console.log(m.met ? `達標：${NAME[metric]}少了 ${-m.pct}%（目標 ${target}%）` : `沒達標：目標少 ${target}%，實際 ${m.pct}%，${m.real}`); if (!m.met) bad = true; }
  }
  if (opt('json')) writeFileSync(opt('json'), JSON.stringify(result, null, 1));
  if (bad) process.exitCode = 1;
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main();
