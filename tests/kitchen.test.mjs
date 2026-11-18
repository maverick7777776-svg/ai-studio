// 廚房：菜譜要真的做得出來、菜單會避開忌口、端菜會留紀錄（docs/KITCHEN.md）
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const REAL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-kitchen-'));
const STUDIO = path.join(TMP, 'ai-studio');
for (const d of ['roles', 'workflows', 'tools']) fs.cpSync(path.join(REAL, d), path.join(STUDIO, d), { recursive: true });
fs.cpSync(path.join(REAL, 'memory', 'works', 'chef'), path.join(STUDIO, 'memory', 'works', 'chef'), { recursive: true });
fs.copyFileSync(path.join(REAL, 'studio.config.json'), path.join(STUDIO, 'studio.config.json'));
process.env.STUDIO_ROOT = STUDIO;
const K = await import('../tools/lib/kitchen.mjs');
test.after(() => fs.rmSync(TMP, { recursive: true, force: true }));
const read = (...x) => fs.readFileSync(path.join(STUDIO, ...x), 'utf8');

test('菜譜簿每一道都過檢查，而且時間加總和材料都對得上', () => {
  const all = K.loadRecipes();
  assert.ok(all.length >= 10);
  for (const r of all) assert.deepEqual(K.validateRecipe(r), [], r.name);
  for (const kind of Object.keys(K.KINDS)) assert.ok(all.some((r) => r.kind === kind), `缺${K.KINDS[kind]}`);
});

test('菜譜檢查：沒公克數、寫「適量」、步驟沒分鐘、材料沒用到，都會被擋', () => {
  const good = K.loadRecipes()[0];
  const bad = { ...good, ingredients: [...good.ingredients.slice(1), { name: '香菜', grams: 0, note: '適量' }], steps: [{ do: '全部丟下去炒', heat: '', minutes: 0 }, good.steps[1]] };
  const e = K.validateRecipe(bad).join('｜');
  for (const w of ['沒有公克數', '適量', '沒有分鐘數', '火候', '沒有出現在任何步驟']) assert.match(e, new RegExp(w));
});

test('今日菜單：很累又只有二十分鐘時，只挑簡單的，並算出採買清單', () => {
  const m = K.menu({ date: '2026-11-17', people: 4, minutes: 20, have: ['蛋', '番茄'], tired: true, write: false });
  assert.equal(m.dishes.length, 2);
  assert.equal(m.dishes[0].id, 'tomato-egg-rice');
  assert.ok(m.dishes.every((d) => d.minutes <= 20));
  const s = Object.fromEntries(m.shopping.map((x) => [x.name, x]));
  assert.equal(s['番茄'].grams, 600, '四人份是兩人份的兩倍');
  assert.equal(s['番茄'].have, true);
  assert.equal(s['雞蛋'].have, true, '「蛋」算有雞蛋');
  assert.equal(s['番茄醬'].have, false, '「番茄」不算有番茄醬');
  assert.equal(s['鹽'].staple, true);
});

test('今日菜單：當季的菜優先（十一月選高麗菜，七月選空心菜）', () => {
  const nov = K.menu({ date: '2026-11-17', write: false }).dishes.map((d) => d.id);
  const jul = K.menu({ date: '2026-07-10', minutes: 15, write: false }).dishes.map((d) => d.id);
  assert.ok(!jul.includes('garlic-cabbage'));
  assert.ok(nov.join() !== jul.join());
  assert.ok(K.inSeason(K.loadRecipes().find((r) => r.id === 'garlic-water-spinach'), '2026-07-10').includes('空心菜'));
});

test('忌口簿：不吃蛋的人，菜單不會出現有蛋的菜', () => {
  K.setAvoid('quan', { add: ['蛋'] });
  const m = K.menu({ date: '2026-11-17', have: ['蛋', '番茄'], write: false });
  const book = K.loadRecipes();
  for (const d of m.dishes) assert.ok(!book.find((r) => r.id === d.id).contains.includes('蛋'));
  assert.ok(m.skipped.some((s) => s.id === 'tomato-egg-rice' && /忌口：蛋/.test(s.why)));
  K.setAvoid('quan', { remove: ['蛋'] });
});

test('菜單存檔後，看板資料也有今天的菜', () => {
  const m = K.menu({ date: '2026-11-17', people: 2 });
  assert.match(read('memory', 'works', 'chef', 'menu', '2026-11-17.md'), /要買的/);
  assert.equal(JSON.parse(read('dashboard', 'data', 'kitchen.json')).today.dishes[0].id, m.dishes[0].id);
});

test('端菜：吃到的人日記多一行，忌口的與沒排到的都記原因', () => {
  K.setAvoid('tester', { add: ['蛋'] });
  const rec = K.serve('tomato-egg-rice', ['tester', 'reviewer', 'manager', 'boss', 'nobody'], { date: '2026-11-17' });
  assert.deepEqual(rec.ate.map((a) => a.id), ['reviewer', 'manager']);
  const why = Object.fromEntries(rec.missed.map((m) => [m.id, m.why]));
  assert.match(why.tester, /忌口：蛋/);
  assert.match(why.boss, /沒排到/);
  assert.match(why.nobody, /沒有這位/);
  const month = fs.readdirSync(path.join(STUDIO, 'memory', 'journals', 'reviewer'))[0];
  assert.match(read('memory', 'journals', 'reviewer', month), /吃了掌杓人做的「番茄炒蛋蓋飯」｜吃飽了/);
  assert.match(read('memory', 'journals', 'chef', month), /端給驗墨師、引航令/);
  assert.equal(JSON.parse(read('memory', 'works', 'chef', 'served.json')).meals[0].recipe, 'tomato-egg-rice');
  assert.equal(JSON.parse(read('dashboard', 'data', 'kitchen.json')).served.length, 1);
  assert.throws(() => K.serve('tomato-egg-rice', ['tester']), /沒有人吃到/);
});

test('想新菜：過檢查才收進菜譜簿並登記作品集；用到忌口或超時就退回', () => {
  const base = K.loadRecipes().find((r) => r.id === 'garlic-cabbage');
  const fresh = { ...base, id: 'garlic-bok-choy', name: '蒜炒小白菜', ingredients: base.ingredients.map((i) => (i.name === '高麗菜' ? { ...i, name: '小白菜' } : i)), steps: base.steps.map((s) => ({ ...s, do: s.do.replaceAll('高麗菜', '小白菜') })) };
  delete fresh.addedAt;
  const { file } = K.invent({ ask: () => ({ output: JSON.stringify(fresh) }), date: '2026-11-18' });
  assert.ok(fs.existsSync(file));
  assert.match(read('memory', 'works', 'chef', 'README.md'), /2026-11-18｜作品｜蒜炒小白菜/);
  assert.throws(() => K.invent({ ask: () => ({ output: { ...fresh, id: 'x-two' } }), minutes: 3 }), /超過 3 分鐘/);
  K.setAvoid('quan', { add: ['蒜'] });
  assert.throws(() => K.invent({ ask: () => ({ output: { ...fresh, id: 'x-three' } }) }), /忌口/);
  assert.throws(() => K.invent({ ask: () => ({ output: { ...fresh, id: 'x-four', steps: [] } }), eaters: [] }), /還不能進菜譜簿/);
  assert.throws(() => K.invent({ ask: () => ({ summary: '想不出來' }) }), /沒有交出菜譜/);
});

test('菜譜卡：份量照人數換算', () => {
  const c = K.card(K.loadRecipes().find((r) => r.id === 'tomato-egg-rice'), 4);
  assert.match(c, /4 人份/);
  assert.match(c, /番茄 \| 600 公克（約 4 顆）/);
});
