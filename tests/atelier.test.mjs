// 畫室：靈感 → 出圖 → 等 Quan 看 → 點頭才生產；沒點頭擋下、上限擋下
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REAL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-atelier-'));
const STUDIO = path.join(TMP, 'ai-studio');
for (const d of ['roles', 'workflows', 'tools']) fs.cpSync(path.join(REAL, d), path.join(STUDIO, d), { recursive: true });
fs.mkdirSync(path.join(STUDIO, 'memory', 'works', 'artist'), { recursive: true });
fs.copyFileSync(path.join(REAL, 'studio.config.json'), path.join(STUDIO, 'studio.config.json'));
process.env.STUDIO_ROOT = STUDIO;
const A = await import('../tools/lib/atelier.mjs');
test.after(() => fs.rmSync(TMP, { recursive: true, force: true }));

const png = path.join(TMP, 'x.png');
fs.writeFileSync(png, Buffer.from('89504e470d0a1a0a', 'hex'));

test('靈感種子有 Quan 的審美與靈感骰子', () => {
  const m = A.muse();
  assert.ok(m.seeds.some((s) => s.source === 'Quan 的審美'));
  assert.ok(m.seeds.some((s) => s.source === '靈感骰子'));
});

test('角色：開卡 → 交圖 → 沒點頭不能生產 → 點頭後生產進 creations.json', () => {
  const c = A.idea({ title: '毛線貓', kind: 'character', idea: '一隻會織毛衣的貓' });
  assert.equal(c.stage, 'drawing');
  assert.match(A.briefOf(c.id), /look\.json/);
  fs.writeFileSync(path.join(STUDIO, 'memory', 'works', 'artist', 'atelier', c.id, 'look.json'),
    JSON.stringify({ id: 'yarn-cat', name: '毛線', post: '見習畫師', dept: 'design', hair: 'bob', outfit: 'hoodie', hc: '#2a2731', top: '#9a7bd6' }));
  assert.equal(A.submit(c.id, png, { note: '耳朵最得意' }).stage, 'review');
  assert.throws(() => A.produce(c.id), /還沒經過 Quan 點頭/);
  assert.throws(() => A.review(c.id, { yes: true }), /原話/);
  assert.throws(() => A.review(c.id, { yes: true, quote: '好', by: 'boss' }), /只有/);
  A.review(c.id, { yes: true, quote: '可愛，做成員工' });
  const done = A.produce(c.id);
  assert.equal(done.stage, 'produced');
  const m = JSON.parse(fs.readFileSync(A.MANIFEST(), 'utf8'));
  const ch = m.characters.find((x) => x.id === 'yarn-cat');
  assert.equal(ch.name, '毛線');
  assert.equal(ch.quote, '可愛，做成員工');
  assert.equal(ch.look.hair, 'bob');
  assert.match(fs.readFileSync(path.join(STUDIO, 'memory', 'works', 'artist', 'README.md'), 'utf8'), /毛線貓/);
});

test('每日上限擋下，--force 可放行；物品生產成掛畫；沒點頭的留著', () => {
  assert.throws(() => A.idea({ title: '第二張', kind: 'item' }), /上限/);
  const c = A.idea({ title: '雲朵檯燈', kind: 'item', force: true });
  A.submit(c.id, png);
  A.review(c.id, { yes: false, quote: '顏色再暖一點' });
  assert.equal(A.getCard(c.id).stage, 'declined');
  assert.ok(A.listCards().some((x) => x.id === c.id));
  A.review(c.id, { yes: true, quote: '這版可以' });
  assert.equal(A.produce(c.id, { as: 'painting', where: 'design' }).produce.as, 'painting');
  const html = fs.readFileSync(A.buildGallery(), 'utf8');
  assert.match(html, /雲朵檯燈/);
});

test('自己動工的提示詞帶人格與種子；外形詞彙不認得會擋生產', () => {
  const r = A.selfStartPrompt();
  assert.equal(r.ok, false); // 今天已經畫過
  const c = A.idea({ title: '怪帽子', kind: 'character', force: true });
  fs.writeFileSync(path.join(STUDIO, 'memory', 'works', 'artist', 'atelier', c.id, 'look.json'), JSON.stringify({ hair: 'mohawk', outfit: 'robe' }));
  A.submit(c.id, png);
  A.review(c.id, { yes: true, quote: '好' });
  assert.throws(() => A.produce(c.id), /不認得/);
});

test('本命職業概念圖：工單帶 Quan 的提示詞與那位員工的人格；種子會點名同事', () => {
  fs.mkdirSync(path.join(STUDIO, 'references'), { recursive: true });
  fs.copyFileSync(path.join(REAL, 'references', '本命職業生成計畫.md'), path.join(STUDIO, 'references', '本命職業生成計畫.md'));
  assert.ok(A.muse().seeds.some((s) => s.source === '本命職業'));
  assert.throws(() => A.idea({ title: '亂點名', kind: 'benming', for: 'nobody', force: true }), /找不到員工/);
  const c = A.idea({ title: '關印司的本命', kind: 'benming', for: 'gatekeeper', force: true });
  assert.equal(c.for, 'gatekeeper');
  const b = A.briefOf(c.id);
  assert.match(b, /萬界百業/);
  assert.match(b, /關印司/);
  assert.match(b, /benming\.md/);
  assert.doesNotMatch(b, /不畫寫實真人/);
});

test('本命職業點頭後寫進 creations.json 的 benming[]', () => {
  const c = A.listCards().find((x) => x.kind === 'benming');
  const dirc = path.join(STUDIO, 'memory', 'works', 'artist', 'atelier', c.id);
  fs.writeFileSync(path.join(dirc, 'benming.json'), JSON.stringify({ name: '潮汐印鑑師', world: '漂域', duty: '替出關的船蓋印', ability: '看一眼就知道誰還沒同意', flaw: '不肯通融' }));
  A.submit(c.id, png);
  A.review(c.id, { yes: true, quote: '很像他' });
  assert.equal(A.produce(c.id).produce.as, 'benming');
  const m = JSON.parse(fs.readFileSync(A.MANIFEST(), 'utf8'));
  const b = m.benming.find((x) => x.for === 'gatekeeper');
  assert.equal(b.name, '潮汐印鑑師');
  assert.ok(b.image);
});

test('--know-quan 會在工單第一行加「依對我的了解做出來」，不加就沒有', () => {
  const a = A.idea({ title: '加一句', kind: 'free', force: true, knowQuan: true });
  assert.ok(A.briefOf(a.id).startsWith('依對我的了解做出來。'));
  const b = A.idea({ title: '不加', kind: 'free', force: true });
  assert.doesNotMatch(A.briefOf(b.id), /依對我的了解/);
});
