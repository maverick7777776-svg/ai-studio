import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { graph, cycles, impact, cochange, stripComments } from '../skills/engineering/deep-refactor/scripts/deps.mjs';
import { check, count } from '../skills/engineering/deep-refactor/scripts/ui.mjs';
import { launch, serve } from '../skills/engineering/deep-refactor/scripts/browser.mjs';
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
  for (const f of ['deps.mjs', 'bench.mjs', 'page.mjs', 'ui.mjs']) { assert.ok(text.includes(f)); readFileSync(new URL('scripts/' + f, root)); }
  assert.match(text, /docs\/research-loop\/深度重構進度\.md/);
});

const browser = await launch().then(b => b.close().then(() => true), () => false);
const html = (style, body) => `<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><style>body{margin:16px;font:16px sans-serif;background:#fff;color:#111}button{min-width:48px;min-height:48px}${style}</style>${body}`;

test('介面檢查：該抓的都抓到，正常的頁面、收起來的字、要捲動才看得到的按鈕不誤報', { skip: !browser && '這台沒有瀏覽器' }, async t => {
  const dir = project({
    'bad.html': html('#wide{width:900px}#pale{color:#bbb}#lid{position:absolute;inset:0;background:#fff}#box{position:relative;width:60px}.o{position:absolute;top:400px;left:20px}#dim{color:#445;background:linear-gradient(#112,#223)}',
      '<p id="wide">太寬</p><p id="pale">淡淡的字</p><p id="broken">價格 NaN</p><div id="box"><button id="under">買</button><div id="lid"></div></div><button id="noname"></button><p class="o" id="o1">台塑化</p><p class="o" id="o2">華經</p><p id="dim">漸層上的暗字</p><script>throw new Error("壞了")</script>'),
    'good.html': html('.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}#list{height:100px;overflow:auto}#list button{display:block;margin-bottom:8px}#foot{height:200px;background:#eee}#g{color:#fff;background:linear-gradient(90deg,#112,#223)}',
      '<h1>結論</h1><span class="sr">給讀螢幕軟體聽的很長一段說明文字</span><p id="g">漸層上的白字</p><div id="list"><button>一</button><button>二</button><button>三</button><button>四</button></div><div id="foot">頁尾</div>'),
  });
  const site = await serve(dir), at = p => `http://127.0.0.1:${site.address().port}${p}`;
  t.after(() => { site.close(); rmSync(dir, { recursive: true }); });
  const [bad, good] = await Promise.all([check({ url: at('/bad.html'), settle: 200 }), check({ url: at('/good.html'), settle: 200 })]);
  const has = (rule, el) => assert.ok(bad.手機.issues.some(i => i.rule.includes(rule) && i.el === el), `沒抓到：${rule} ${el}`);
  has('左右會滑動', '整頁'); has('壞掉的字', '#broken'); has('被別的東西蓋住', '#under'); has('程式錯誤', '整頁');
  has('底色太接近', '#pale'); has('底色太接近', '#dim'); has('沒有名稱', '#noname'); has('疊在一起', '#o2');
  assert.deepEqual(count(good), { 嚴重: 0, 中: 0, 輕: 0 }, JSON.stringify(good));
});
