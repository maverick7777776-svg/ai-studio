// 藏經閣（3F 圖書館，dashboard/library/）：一套書目、每本標原文或研究、14 集鎖定只登記、研究成對指回原文、沒有私人資料
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const read = f => fs.readFileSync(fileURLToPath(new URL(f, import.meta.url)), 'utf8');
const cat = JSON.parse(read('../dashboard/library/catalog.json'));
const J = o => JSON.parse(JSON.stringify(o));
const reg = JSON.parse(read('../dashboard/library/registry.json'));

test('只有一套書目：catalog.js 與 catalog.json 同一份，PR #114 的 books.json 不再另存', () => {
  assert.equal(read('../dashboard/library/catalog.js').trim(), 'window.__LIBRARY__=' + JSON.stringify(cat) + ';');
  assert.equal(fs.existsSync(fileURLToPath(new URL('../dashboard/library/books.json', import.meta.url))), false);
});

test('每一本都標「原文」或「研究」，統計和書目一致', () => {
  for (const b of cat.books) assert.ok(['original', 'research'].includes(b.layer), `${b.title} 沒有標層`);
  const n = cat.books.reduce((a, b) => (a[b.layer]++, a), { original: 0, research: 0 });
  assert.deepEqual(cat.stats.byLayer, n);
  assert.ok(n.original > 0 && n.research > 0);
});

test('登記卡全部上架；14 集鎖定、是原文、有成對的研究', () => {
  const byReg = new Map(cat.books.filter(b => b.kind === 'record').map(b => [b.title, b]));
  for (const c of reg.cards) { const b = byReg.get(c.title); assert.ok(b, `登記卡 ${c.id} 沒上架`); assert.equal(b.layer, c.layer); }
  const ep = cat.books.find(b => b.locked);
  assert.ok(ep && /1–14 集/.test(ep.title), '14 集要鎖定');
  assert.equal(ep.layer, 'original');
  assert.equal(cat.books.filter(b => b.locked).length, 1, '只有 14 集鎖定');
  const res = cat.books.find(b => b.linksTo === ep.id);
  assert.ok(res && res.layer === 'research' && (ep.pairs || []).includes(res.id), '14 集研究要成對指回原文');
  // 研究的 linksTo 一定指向原文
  for (const b of cat.books.filter(b => b.linksTo)) assert.equal(cat.books.find(o => o.id === b.linksTo).layer, 'original');
});

test('每冊都在館內分區、書檔存在；沒有私人持倉資料', () => {
  const zones = new Set(cat.zones.map(z => z.id));
  for (const b of cat.books) {
    assert.ok(zones.has(b.zone), `${b.title} 分區不存在`);
    assert.ok(fs.existsSync(fileURLToPath(new URL(`../dashboard/library/books/${b.id}.js`, import.meta.url))), `${b.title} 缺書檔`);
  }
  const all = read('../dashboard/library/catalog.json');
  assert.doesNotMatch(all, /finance-office-private|持股\s*\d+\s*張|未實現損益\s*[:：]?\s*-?\d/);
});

test('3F 圖書館用真館藏，開放世界靠近書架可以翻書', () => {
  const html = read('../dashboard/office3d.html');
  const i = s => html.indexOf(`src="${s}"`);
  assert.ok(i('library/catalog.js') > 0 && i('library/catalog.js') < i('library/library3d.js') && i('library/library3d.js') < i('realism/research-floor.js'));
  assert.match(read('../dashboard/realism/research-floor.js'), /LIB\.build\(/);
  assert.match(read('../dashboard/openworld.js'), /nearBook/);
  assert.doesNotMatch(read('../dashboard/library/library3d.js'), /return alloc\(A/, '書背圖集配置不能呼叫被同名變數蓋掉的 alloc');
});

test('分類分離：技能不進圖書館；Claude 帳號 191 個 Skill 逐張登記在 8F 技能演練場稽核表（自有 18、內建 13、外掛 160）', () => {
  assert.equal(cat.books.filter(b => /skill/.test(b.kind)).length, 0, '圖書館書目不放技能');
  const sk = JSON.parse(read('../dashboard/world/claude-skills.json')).skills;
  assert.equal(sk.length, 191);
  const by = sk.reduce((a, k) => (a[k.source] = (a[k.source] || 0) + 1, a), {});
  assert.deepEqual(J(by), { 自有: 18, 內建: 13, 外掛: 160 });
  assert.equal(new Set(sk.map(k => k.id)).size, 191, 'id 不可重複');
  for (const k of sk) {
    assert.ok(k.use && k.apply, `${k.id} 缺用途或應用`);
    assert.ok(['用到', '保留', '不適用'].includes(k.status), `${k.id} 狀態不明`);
  }
  const audit = JSON.parse(read('../dashboard/world/skills-audit.json'));
  const rows = audit.items.filter(i => i.category === 'Claude儲存Skill' && i.cards);
  assert.equal(rows.reduce((a, r) => a + r.cards.total, 0), 191, '稽核表三列加總 191');
  for (const r of rows) assert.equal(r.detail, 'dashboard/world/claude-skills.json');
  assert.doesNotMatch(read('../dashboard/world/claude-skills.json'), /sakurai/, '只在本機的技能不進 repo');
});
