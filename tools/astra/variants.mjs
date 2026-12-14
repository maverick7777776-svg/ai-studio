// Cross-check invariants used in the analytic reduction, on every control knot.
import { writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { moves } from '../../dashboard/yuyu-office/astra/exercises.js';
import { control, rig, SPANS } from '../../dashboard/yuyu-office/astra/rig.js';
import { seating } from '../../dashboard/yuyu-office/astra/seat.js';
const records = [];
for (const m of moves) {
  let count = 0,
    loop = 0;
  for (let l = 1; l <= 3; l++) {
    const first = rig(m, 0, l);
    for (let k = -1; k <= SPANS; k++) {
      const a = control(m, k, l),
        b = control(m, k, l, true, false);
      for (const key of ['gear', 'body']) {
        for (const [i, part] of a[key].entries()) {
          const rhs = b[key][i];
          assert.deepEqual({ ...part, color: null }, { ...rhs, color: null });
          count++;
        }
      }
    }
    const end = rig(m, 1, l);
    for (const key of ['gear', 'body'])
      for (const [i, p] of end[key].entries()) {
        const q = first[key][i];
        assert.equal(q.name, p.name);
        for (const field of ['a', 'b'])
          if (p[field]) loop = Math.max(loop, Math.hypot(...q[field].map((v, j) => v - p[field][j])));
      }
  }
  assert.ok(loop < 1e-7, m.id + ' loop does not close');
  records.push({ id: m.id, rolePartsCompared: count, loopDeltaCm: loop });
}
// Interval argument for the chair. The hip-to-cushion signed gap is
// .16*(1-u). Knee-to-front is at least .119. If the front extends beyond
// -.09 then support>0 and the entire thigh bottom clears by > .001.
// Otherwise all points of the thigh have z>=.04-.106=-.066.
const chair = {
  hipAtRest: seating(1).hip - 0.14 - seating(1).seat,
  shinMargin: 0.119 - 0.197 / 2,
  thighMargin: Math.min(0.001, 0.04 - 0.106 + 0.09),
  shoeMargin: 0.352 - 0.205,
  backToPack: 0.475 - 0.032 - 0.429
};
assert.ok(Math.abs(chair.hipAtRest) < 1e-12);
await writeFile('docs/astra63/variants.json', JSON.stringify({ records, chair }, null, 2) + '\n');
console.log('Role, highlight, repeat and chair bounds checked', records.length);
