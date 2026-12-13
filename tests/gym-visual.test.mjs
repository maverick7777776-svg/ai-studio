import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const gym = fs.readFileSync(fileURLToPath(new URL('../dashboard/realism/7f-gym.js', import.meta.url)), 'utf8');
const nums = (re) => gym.match(re)[1].split(',').map(Number);
const gaps = (a) => a.slice(1).map((v, i) => +(v - a[i]).toFixed(2));

test('健身房不擠：有氧器材間距拉開、更衣室收窄讓出訓練區', () => {
  assert.ok(gaps(nums(/\[(-9\.6[^\]]+)\]\.forEach\(\(x, i\) => \{ treadmill/)).every(g => g >= 1.7), '跑步機間距 >=1.7m');
  assert.ok(gaps(nums(/\[(-0\.9[^\]]+)\]\.forEach\(\(x, i\) => \{ spinBike/)).every(g => g >= 1.4), '飛輪間距 >=1.4m');
  assert.ok(gaps(nums(/\[(-9\.4, -7\.6)\]/)).every(g => g >= 1.8), '臥推椅間距 >=1.8m');
  assert.match(gym, /const lockW = 4\.6;/);
  assert.match(gym, /Bx\(g, 5\.6, 0\.016, 3\.4, m\.turf/, '草皮道放大');
});

test('視覺大改：十區吊牌色塊、光柱塵埃、紅橋浮島露台都在', () => {
  for (const z of ['有氧區', '自由重量', '器械區', '功能訓練', '伸展恢復', '教練評估', '補給吧台', '更衣淋浴', '體組成', '休息櫃台'])
    assert.ok(gym.includes(`'${z}'`), `缺 ${z} 吊牌`);
  for (const k of ['餘裕健身・十區', 'shaftM', 'GYM.dust', 'redWood', 'ConeGeometry(6.5', 'TorusGeometry(0.85'])
    assert.ok(gym.includes(k), `缺視覺元素 ${k}`);
});
