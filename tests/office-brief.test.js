import test from 'node:test';
import assert from 'node:assert/strict';
import { stress, review, agenda } from '../dashboard/relay/brief.js';

test('同幣別情境曝光與限額邊界', () => {
  assert.equal(stress(100, 79, -5, 100).light, '綠');
  assert.equal(stress(100, 80, -5, 100).light, '黃');
  assert.equal(stress(100, 100, -5, 100).light, '紅');
  assert.equal(stress(100, 125, -5, 100).delta, -6.25);
  for (const x of [0, NaN, -1, Infinity]) assert.throws(() => stress(x, 100, -5, 100));
  assert.throws(() => stress(100, 100, 101, 100));
});
test('晨會依期限和優先序排入，已送工單不重派', () => {
  const w = {
    events: [1, 2, 3, 4].map((id) => ({
      id,
      when: '2026-01-0' + id,
      rank: id === 2 ? 2 : 1,
      task: id === 3 ? 1 : 0
    }))
  };
  assert.deepEqual(
    agenda(w, '2026-01-03').map((x) => x.id),
    [2, 1]
  );
  assert.deepEqual(agenda(w, '2025-12-31'), []);
});
test('導師須先留理由，錯題保留，三關後不重覆解鎖', () => {
  const w = { last: 1 };
  assert.throws(() => review(w, 1, ' '));
  for (const i of [1, 0, 1, 1]) review(w, i, '根據原始記錄');
  assert.deepEqual(
    w.training.map((x) => x.ok),
    [false, true, true, true]
  );
  assert.throws(() => review(w, 0, '重玩'));
});
