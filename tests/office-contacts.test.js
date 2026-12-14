import test from 'node:test';
import assert from 'node:assert/strict';
import { moves } from '../dashboard/yuyu-office/astra/exercises.js';
import { rig, SPANS } from '../dashboard/yuyu-office/astra/rig.js';
import { gap } from '../dashboard/yuyu-office/astra/clearance.js';
import { prove } from '../tools/astra/prove.mjs';

test('plank palms and toes, lunge rear toe touch the floor even with raised heels', () => {
  for (const id of ['plank', 'lunge'])
    for (let i = 0; i <= SPANS; i++) {
      const { body, gear } = rig(
        moves.find((m) => m.id === id),
        i / SPANS
      );
      const pads = body.filter((o) => o.name.endsWith('足') || (id === 'plank' && o.name.endsWith('手')));
      assert.equal(pads.length, id === 'plank' ? 4 : 2);
      for (const p of pads) assert.ok(Math.abs(gap(p, gear[0])) < 1e-7);
    }
});
test('a pedal support witness must lie on the same finite pedal', () => {
  const r = prove(moves.find((m) => m.id === 'bike'));
  assert.deepEqual(r.contacts.filter((k) => k.includes('踏板')).sort(), ['右足 / 右踏板', '左足 / 左踏板'].sort());
});
test('both wrists stay pinned when releasing handles, with no jump at entry', () => {
  for (const m of moves)
    for (const dock of [0, 0.25, 0.75, 1]) {
      const { body } = rig(m, 0, 3, true, true, 2, true, dock);
      for (const side of ['左', '右']) {
        const get = (part) => body.find((o) => o.name === side + part);
        assert.deepEqual(get('前臂').b, get('手').a);
      }
    }
});
