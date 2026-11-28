// 大樓新角色工具（docs/CREW-TOOLS.md）：純計算的部分
import test from 'node:test';
import assert from 'node:assert/strict';
import * as crew from '../tools/lib/crew.mjs';

test('過勞評估照指引門檻', () => {
  assert.equal(crew.overwork([101]).level, '高');
  assert.equal(crew.overwork([70, 90, 95]).level, '高');
  assert.equal(crew.overwork([50, 46]).level, '中');
  assert.equal(crew.overwork([10, 20]).level, '低');
});

test('風險矩陣分級', () => {
  assert.equal(crew.risk(5, 3).level, '高');
  assert.equal(crew.risk(2, 4).level, '中');
  assert.equal(crew.risk(1, 2).level, '低');
  assert.throws(() => crew.risk(6, 1));
});

test('沖煮與烘焙百分比', () => {
  const b = crew.brew({ method: 'pour', cups: 2 });
  assert.equal(b.dose, 30); assert.equal(b.water, 480);
  assert.throws(() => crew.brew({ method: 'tea' }));
  const g = crew.bakersPercent({ 麵粉: 100, 奶油: 60 }, 200);
  assert.deepEqual(g.map((x) => x.grams), [200, 120]);
});

test('GHP 溫度門檻', () => {
  assert.equal(crew.GHP.fridgeMax, 7);
  assert.equal(crew.GHP.freezerMax, -18);
});
