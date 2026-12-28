import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { graph, cycles, impact, cochange, stripComments } from '../skills/engineering/deep-refactor/scripts/deps.mjs';
import { check, count } from '../skills/engineering/deep-refactor/scripts/ui.mjs';
import { inspect } from '../skills/engineering/deep-refactor/scripts/scene.mjs';
import { judge } from '../skills/engineering/deep-refactor/scripts/find.mjs';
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
  for (const f of ['deps.mjs', 'bench.mjs', 'page.mjs', 'ui.mjs', 'scene.mjs', 'find.mjs']) { assert.ok(text.includes(f)); readFileSync(new URL('scripts/' + f, root)); }
  assert.match(text, /docs\/research-loop\/深度重構進度\.md/);
  // 八個主題：技能本文列到的每一項，檢查表都要有對應的一列，寫得出怎麼查、怎樣算過
  const table = readFileSync(new URL('references/全面檢查表.md', root), 'utf8'), rows = [...table.matchAll(/^\| ([^|]+) \| ([^|]+) \| ([^|]+) \|$/gm)].filter(m => !/^(項目|-)/.test(m[1]));
  const topics = [...text.matchAll(/^\| ([一二三四五六七八]) [^|]+ \| ([^|]+) \|$/gm)]; assert.equal(topics.length, 8);
  for (const [, , items] of topics) for (const item of items.trim().split('、')) assert.ok(rows.some(m => m[1].split('、').some(x => x.trim() === item)), `檢查表少了：${item}`);
  for (const m of rows) assert.ok(m[2].trim().length > 8 && m[3].trim().length > 8, m[1]);
});

const browser = await launch().then(b => b.close().then(() => true), () => false);
const html = (style, body) => `<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><style>body{margin:16px;font:16px sans-serif;background:#fff;color:#111}button{min-width:48px;min-height:48px}${style}</style>${body}`;

test('介面檢查：該抓的都抓到，正常的頁面、收起來的字、要捲動才看得到的按鈕不誤報', { skip: !browser && '這台沒有瀏覽器' }, async t => {
  const dir = project({
    'bad.html': html('#wide{width:900px}#pale{color:#bbb}#lid{position:absolute;inset:0;background:#fff}#box{position:relative;width:60px}.o{position:absolute;top:400px;left:20px}#dim{color:#445;background:linear-gradient(#112,#223)}',
      '<p id="wide">太寬</p><p id="pale">淡淡的字</p><p id="broken">價格 NaN</p><div id="box"><button id="under">買</button><div id="lid"></div></div><button id="noname"></button><p class="o" id="o1">台塑化</p><p class="o" id="o2">華經</p><p id="dim">漸層上的暗字</p><svg id="chart" width="50" height="50"><path d="M0 NaN L5 5"/></svg><canvas id="empty" width="80" height="60"></canvas><script>throw new Error("壞了")</script>'),
    'good.html': html('.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}#list{height:100px;overflow:auto}#list button{display:block;margin-bottom:8px}#foot{height:200px;background:#eee}#g{color:#fff;background:linear-gradient(90deg,#112,#223)}',
      '<h1>結論</h1><span class="sr">給讀螢幕軟體聽的很長一段說明文字</span><p id="g">漸層上的白字</p><div id="list"><button>一</button><button>二</button><button>三</button><button>四</button></div><div id="foot">頁尾</div>'),
  });
  const site = await serve(dir), at = p => `http://127.0.0.1:${site.address().port}${p}`;
  t.after(() => { site.close(); rmSync(dir, { recursive: true }); });
  const [bad, good] = await Promise.all([check({ url: at('/bad.html'), settle: 200 }), check({ url: at('/good.html'), settle: 200 })]);
  const has = (rule, el) => assert.ok(bad.手機.issues.some(i => i.rule.includes(rule) && i.el === el), `沒抓到：${rule} ${el}`);
  has('左右會滑動', '整頁'); has('壞掉的字', '#broken'); has('被別的東西蓋住', '#under'); has('程式錯誤', '整頁');
  has('底色太接近', '#pale'); has('底色太接近', '#dim'); has('沒有名稱', '#noname'); has('疊在一起', '#o2'); has('座標算壞', '#chart'); has('圖表是空白', '#empty');
  assert.deepEqual(count(good), { 嚴重: 0, 中: 0, 輕: 0 }, JSON.stringify(good));
});

test('樣式盤點：字級、顏色、圓角數得對，表單欄位列得出來，大螢幕另外開；平常不多算', { skip: !browser && '這台沒有瀏覽器' }, async t => {
  const dir = project({ 'a.html': html('h1{font-size:30px}p{font-size:16px;color:#345}input{font-size:14px;border-radius:6px}', '<h1>標題</h1><p id="long">' + '長'.repeat(60) + '</p><label>股數 <input id="qty" type="number" inputmode="numeric" required></label><input id="bare" aria-hidden="true">') });
  const site = await serve(dir), url = `http://127.0.0.1:${site.address().port}/a.html`; t.after(() => { site.close(); rmSync(dir, { recursive: true }); });
  const [r, plain] = await Promise.all([check({ url, settle: 200, style: true, views: ['手機', '大螢幕'] }), check({ url, settle: 200 })]), s = r.大螢幕.style;
  assert.deepEqual(Object.keys(plain), ['手機', '電腦']); assert.equal(plain.手機.style, undefined);
  assert.equal(s.字級['30px'], 1); assert.equal(s.文字顏色['rgb(51, 68, 85)'], 1); assert.equal(s.圓角['6px'], 2);
  assert.equal(s.最長一行.字數, 60); assert.ok(r.手機.style.最長一行.字數 < 30);
  assert.deepEqual(s.表單.map(f => [f.欄位, f.有標籤, f.字級, f.手機鍵盤, f.必填]), [['#qty', true, '14px', 'numeric', true], ['#bare', false, '14px', '', false]]);
});

const BASE = String.raw`const W=innerWidth,H=innerHeight,R=new THREE.WebGLRenderer({antialias:true});R.setSize(W,H);R.shadowMap.enabled=true;document.body.style.margin=0;document.body.append(R.domElement);
const S=new THREE.Scene();S.background=new THREE.Color('#9bc');const C=new THREE.PerspectiveCamera(45,W/H,.1,200);C.position.set(6,4,9);C.lookAt(0,1,0);
const L=new THREE.DirectionalLight('#fff',2.5);L.position.set(6,10,5);L.castShadow=true;L.shadow.mapSize.set(2048,2048);L.shadow.normalBias=.02;for(const [k,v] of Object.entries({left:-10,right:10,top:10,bottom:-10,far:40}))L.shadow.camera[k]=v;S.add(L,new THREE.HemisphereLight('#fff','#666',1));
const M=c=>new THREE.MeshStandardMaterial({color:c}),B=(n,w,h,d,x,y,z,c)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(c));m.name=n;m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;S.add(m);return m};
B('地板',14,.2,14,0,-.1,0,'#8a7');B('door 門',1,2.1,.1,-2,1.05,-2,'#a63');B('桌',1.6,.75,.8,2,.375,0,'#c96');B('杯',.1,.12,.1,2,.81,0,'#fff');
(function f() { R.render(S, C); requestAnimationFrame(f); })();`;
const three = body => `<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><body><script src="three.js"></script><script>${BASE}</script><script>${body}</script>`;

test('3D 場景檢查：幾何、遮擋、尺寸、排列、車流的錯都抓得到，正常場景不誤報，圖真的拍得出來', { skip: !browser && '這台沒有瀏覽器' }, async t => {
  const dir = project({
    'three.js': readFileSync(new URL('../dashboard/vendor/three.min.js', import.meta.url), 'utf8'), 'good.html': three(''),
    'bad.html': three(`B('飛盤',.5,.1,.5,0,3,0,'#f00');B('貼片',2,.2,2,0,-.1,3,'#00f');B('巨門',1,5,.1,-4,2.5,-2,'#a63');B('藏物',.2,.2,.2,2,.375,0,'#0f0');B('擋板',3,3,.1,-.9,1.5,.5,'#777');
      const r=B('反面',1,1,1,4,.5,-3,'#ff0');for(let i=0,a=r.geometry.attributes.normal;i<a.count;i++)a.setXYZ(i,-a.getX(i),-a.getY(i),-a.getZ(i));
      const q=B('壞點',1,1,1,-5,.5,3,'#0ff');q.geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1);q.geometry.attributes.position.setX(0,NaN);C.aspect=3;C.updateProjectionMatrix();`),
    'move.html': three(`[-5,-3,-1,1.6,3].forEach((x,i)=>B('燈柱'+i,.1,2,.1,x,1,4,'#333'));B('椅A',.45,.8,.45,2,.4,.8,'#66c');B('椅B',.45,.8,.45,1.2,.4,0,'#66c');
      const a=B('車A',.8,.4,.4,0,.2,5.5,'#f00'),b=B('車B',.8,.4,.4,3,.2,5.5,'#00f'),c=B('車C',.4,.4,.9,0,.2,6.5,'#0a0');(function g(){const t=performance.now()/1000;a.position.x=Math.sin(t*2)*3;b.position.x=-Math.sin(t*2)*3;c.position.x=Math.sin(t*1.7)*4;requestAnimationFrame(g)})();`),
  });
  const site = await serve(dir), at = p => `http://127.0.0.1:${site.address().port}${p}`, sizes = [{ 名稱: '門', 找: '門', 高: [2, 2.4] }];
  t.after(() => { site.close(); rmSync(dir, { recursive: true }); });
  const [good, bad, move] = await Promise.all([
    inspect({ url: at('/good.html'), settle: 300, sizes, targets: ['門'], layout: [{ a: '^杯', b: '^桌', 關係: '上面' }], shots: join(dir, 'g') }), inspect({ url: at('/bad.html'), settle: 300, sizes, targets: ['door'] }),
    inspect({ url: at('/move.html'), settle: 300, shoot: false, motion: 4, mover: '車', layout: [{ a: '燈柱', 關係: '等距' }, { a: '椅', b: '^桌', 關係: '旁邊', 距離: [0.05, 0.6] }] }),
  ]);
  const has = (r, rule, el) => assert.ok(r.issues.some(i => i.rule.includes(rule) && i.el.includes(el)), `沒抓到：${rule} ${el}\n${JSON.stringify(r.issues)}`);
  assert.deepEqual(good.issues, []); assert.equal(good.blocked[0].看得到, '100%'); assert.equal(good.relations[0].方位, '放在上面'); assert.equal(good.relations[0].穿進去, 0); assert.ok(good.shots.length >= 5);
  for (const f of ['實際畫面.png', '各角度.png']) assert.ok(readFileSync(join(dir, 'g', f)).length > 5000, f);
  has(bad, 'NaN', '壞點'); has(bad, '拉扁', '鏡頭'); has(bad, '會閃爍', '地板'); has(bad, '法線方向反了', '反面'); has(bad, '真實比例', '巨門'); has(bad, '浮在空中', '飛盤'); has(bad, '埋在', '藏物');
  assert.equal(bad.blocked[0].看得到, '0%'); assert.match(bad.blocked[0].被誰擋[0], /擋板/);
  has(move, '互相穿過去', '椅B'); assert.ok(!move.issues.some(i => i.rule.includes('穿過去') && i.el.includes('椅A'))); has(move, '間隔不一樣', '燈柱2'); has(move, '撞在一起', '車A 和 車B'); has(move, '橫著滑', '車C');
});

test('找現成的：授權不明、GPL、太久沒更新的不收，其他照使用量排', () => {
  const now = Date.parse('2026-12-27'), j = x => judge({ license: 'MIT', pushed: '2026-12-01', stars: 500, ...x }, now);
  assert.equal(j({}).ok, true); assert.equal(j({ license: null }).ok, false); assert.equal(j({ license: 'NOASSERTION' }).ok, false); assert.equal(j({ license: 'AGPL-3.0' }).ok, false); assert.equal(j({ pushed: '2023-01-01' }).ok, false); assert.equal(j({ archived: true }).ok, false);
  assert.ok(j({ stars: 5000 }).score > j({}).score); assert.match(j({ stars: 3 }).why, /很少人用/);
});
