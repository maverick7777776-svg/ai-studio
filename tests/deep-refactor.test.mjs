import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { graph, cycles, impact, cochange, stripComments } from '../skills/engineering/deep-refactor/scripts/deps.mjs';
import { change, verdict, median, bench } from '../skills/engineering/deep-refactor/scripts/bench.mjs';

function project(files) {
  const dir = mkdtempSync(join(tmpdir(), 'deep-'));
  for (const [f, text] of Object.entries(files)) { mkdirSync(dirname(join(dir, f)), { recursive: true }); writeFileSync(join(dir, f), text); }
  return dir;
}
const git = (dir, ...a) => execFileSync('git', ['-C', dir, '-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', ...a], { encoding: 'utf8' });

test('依賴圖：各種引用寫法都抓得到，註解裡的不算', t => {
  const dir = project({
    'a.js': `import { b } from './b.js'\n// import x from './nope.js'\n/* import './nope2.js' */\nexport * from "./c.js";\nconst d = await import('./d.js');\nconst u = 'https://x.y/z.js';`,
    'b.js': `const c = require('./c');\nimport './gone.js';`, 'c.js': 'export {}', 'd.js': `import fs from 'node:fs';`,
    'page.html': '<script src="a.js"></script><script type="module">import "./d.js"</script><script src="https://cdn.x/y.js"></script>',
    'p/main.py': 'from .util import go\nimport os\n', 'p/util.py': 'def go(): pass\n', 'node_modules/x/i.js': `import '../../a.js'`,
  });
  t.after(() => rmSync(dir, { recursive: true }));
  const g = graph(dir), to = f => [...g.edges.get(f)].sort();
  assert.deepEqual(to('a.js'), ['b.js', 'c.js', 'd.js']);
  assert.deepEqual(to('b.js'), ['c.js']);
  assert.deepEqual(to('page.html'), ['a.js', 'd.js']);
  assert.deepEqual(to('p/main.py'), ['p/util.py']);
  assert.deepEqual(g.missing, [{ from: 'b.js', spec: './gone.js' }]);
  assert.ok(!g.files.some(f => f.includes('node_modules')));
  assert.match(stripComments(`const u = "http://a/b"; // 註解`), /http:\/\/a\/b/);
});

test('依賴圖：找得到繞圈；影響範圍會一路往上追到測試', t => {
  const dir = project({ 'base.js': '', 'x.js': `import './y.js'; import './base.js'`, 'y.js': `import './z.js'`, 'z.js': `import './x.js'`, 'tests/x.test.js': `import '../x.js'`, 'far.js': '' });
  t.after(() => rmSync(dir, { recursive: true }));
  const g = graph(dir), r = impact(g, 'base.js');
  assert.deepEqual(cycles(g), [['x.js', 'y.js', 'z.js']]);
  assert.deepEqual(r.direct, ['x.js']); assert.deepEqual(r.tests, ['tests/x.test.js']);
  assert.ok(!r.all.includes('far.js'));
  assert.throws(() => impact(g, 'nope.js'), /找不到/);
});

test('依賴圖：常一起改卻沒互相引用的會列出來，有引用的不列', t => {
  const dir = project({}); t.after(() => rmSync(dir, { recursive: true })); git(dir, 'init', '-q');
  for (let i = 0; i < 5; i++) { for (const f of ['a.js', 'b.js', 'c.js']) writeFileSync(join(dir, f), `${f === 'a.js' ? "import './c.js';" : ''}//${i}`); git(dir, 'add', '.'); git(dir, 'commit', '-qm', String(i)); }
  const r = cochange(dir, graph(dir));
  assert.deepEqual(r.map(x => [x.a, x.b, x.n]).sort(), [['a.js', 'b.js', 5], ['b.js', 'c.js', 5]]);
});

test('新舊比較：沒差別不能說有改善，有差別要達到目標才算達標', () => {
  const base = [100, 102, 98, 101, 99, 100, 103], same = change(base, [101, 99, 100, 102, 98, 103, 100]), fast = change(base, base.map(x => x * 0.6));
  assert.equal(verdict(same, 0).real, '分不出差別'); assert.equal(verdict(same, 0).met, false);
  assert.equal(verdict(fast, 30).met, true); assert.equal(verdict(fast, 50).met, false);
  assert.equal(verdict(change(base, base.map(x => x * 1.5)), 10).real, '變多');
  assert.deepEqual(change(base, base), change(base, base)); assert.equal(median([3, 1, 2, 4]), 2.5);
});

test('新舊比較：真的開舊版來跑，輸出不同抓得到，跑完不留垃圾', { skip: spawnSync('python3', ['-V']).status !== 0 }, t => {
  const dir = project({ 'v.txt': 'old' }); t.after(() => rmSync(dir, { recursive: true }));
  git(dir, 'init', '-q'); git(dir, 'add', '.'); git(dir, 'commit', '-qm', 'a'); writeFileSync(join(dir, 'v.txt'), 'new');
  const r = bench({ root: dir, base: 'HEAD', cmd: 'cat v.txt', runs: 3 });
  assert.equal(r.base.rows.length, 3); assert.equal(r.head.rows.length, 3);
  assert.notEqual(r.base.rows[0].out, r.head.rows[0].out); assert.ok(r.head.rows[0].wall > 0 && r.head.rows[0].rss > 0);
  assert.equal(git(dir, 'worktree', 'list').trim().split('\n').length, 1);
  assert.throws(() => bench({ root: dir, cmd: 'exit 3', runs: 3 }), /代碼 3/);
});

test('技能說明：提到的工具都在，排程讀的進度檔位置有寫', () => {
  const root = new URL('../skills/engineering/deep-refactor/', import.meta.url), text = readFileSync(new URL('SKILL.md', root), 'utf8');
  assert.match(text, /^---\nname: deep-refactor\ndescription: .{20,1024}\n---\n/);
  for (const f of ['deps.mjs', 'bench.mjs', 'page.mjs']) { assert.ok(text.includes(f)); readFileSync(new URL('scripts/' + f, root)); }
  assert.match(text, /docs\/research-loop\/深度重構進度\.md/);
});
