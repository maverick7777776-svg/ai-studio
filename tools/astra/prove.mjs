import { moves } from '../../dashboard/yuyu-office/astra/exercises.js';
import { rig, span, SPANS, bodyTypes } from '../../dashboard/yuyu-office/astra/rig.js';
import { gap, inspectRig } from '../../dashboard/yuyu-office/astra/clearance.js';
import { writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const eps = 1e-7;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const length = (p) => Math.hypot(...p);
const extent = (b, g, axis, sign) =>
  Math.min(b.a[axis] * sign, b.b[axis] * sign) - b.r - sign * g.a[axis] - g.size[axis] / 2;
const support = new Set([
  '足地面',
  '手地面',
  '足腳托',
  '足踏板',
  '足輔助踏台',
  '足腳板',
  '足跑帶',
  '臀座墊',
  '軀幹座墊',
  '鎖骨座墊'
]);
const gripNames = new Set(['握桿', '啞鈴柄', '雙滑輪柄']);
// A grip is not ignored. Orthogonal projection is on the finite rod throughout,
// and the unit normal enforces a centre distance of R+r (+ release distance).
function grip(b, g) {
  if (!b.name.endsWith('手') || !gripNames.has(g.name) || !b.anchor) return false;
  const { center: c, normal: n } = b.anchor;
  return (
    Math.abs(n[2]) < eps &&
    Math.abs(length(n) - 1) < eps &&
    Math.abs(g.r + b.r - 6) < eps &&
    [g.a, g.b].every((a) => Math.hypot(a[0] - c[0], a[1] - c[1]) < eps) &&
    g.a[2] <= c[2] &&
    c[2] <= g.b[2]
  );
}
// Lipschitz bound in local span coordinates. Capsule interpolation never
// displaces a point more than its fastest endpoint. The derivative of v/|v|
// has norm <= |v'|/|v|. The reverse triangle inequality bounds |v| below.
function speed(a, b, dock) {
  let v = Math.max(dist(a.a, b.a), a.b ? dist(a.b, b.b) : 0);
  if (a.anchor) {
    const delta = dist(a.anchor.normal, b.anchor.normal);
    assert.ok(delta < 0.99);
    v = Math.max(v, dist(a.anchor.center, b.anchor.center) + (dock ? 1 : 0) + (7 * delta) / (1 - delta));
  }
  return v;
}
export function certify(s, record) {
  const { start, end, part, dock } = s;
  for (const [i, b] of start.body.entries()) {
    const q = end.body[i];
    assert.equal(b.name, q.name);
    assert.equal(b.r, q.r);
    const scale = /上臂|大腿|小腿|頭髮|頭$/.test(b.name) ? 1.04 : 1;
    const vb = speed(b, q, dock);
    for (const [j, g] of start.gear.entries()) {
      const h = end.gear[j],
        key = b.name + ' / ' + g.name;
      assert.equal(g.name, h.name);
      assert.equal(g.r, h.r);
      if (g.size) assert.ok(g.size.every((n, k) => n === h.size[k]));
      record.pairs++;
      const vg = speed(g, h, false);
      if (grip(b, g) && grip(q, h)) {
        record.contacts.add(key);
        record.tangent++;
        continue;
      }
      if (g.size && !b.anchor && support.has((b.name + g.name).replace(/[左右]/g, ''))) {
        const axis = g.name === '腳板' ? 0 : 1,
          sign = axis ? 1 : -1;
        const d0 = extent(b, g, axis, sign),
          d1 = extent(q, h, axis, sign);
        // The infinite supporting plane proves separation for the full
        // interval. Only admit a contact with a witness on the finite face.
        // This disambiguates left/right pedals, adjacent pads and short benches.
        if (
          Math.min(d0, d1) >= -eps &&
          Math.min(d0, d1) <= eps &&
          (Math.abs(gap(b, g)) <= eps || Math.abs(gap(q, h)) <= eps)
        ) {
          record.contacts.add(key);
          record.tangent++;
          continue;
        }
      }
      // Gap at midpoint minus a bound on motion over the WHOLE half interval.
      function check(lo, hi, depth) {
        const mid = (lo + hi) / 2,
          bb = part(b, q, mid),
          gg = part(g, h, mid);
        bb.r *= scale;
        const d = gap(bb, gg),
          lb = d - ((vb + vg) * (hi - lo)) / 2 - eps;
        if (lb > 0) {
          record.leaves++;
          record.maxDepth = Math.max(record.maxDepth, depth);
          record.lowerCm = Math.min(record.lowerCm, lb);
          record.gear[g.name] = Math.min(record.gear[g.name] ?? Infinity, lb);
          return;
        }
        if (depth === 23 || d < -eps || !Number.isFinite(d))
          throw Error(JSON.stringify({ id: record.id, span: record.index, key, mid, d, lb }));
        check(lo, mid, depth + 1);
        check(mid, hi, depth + 1);
      }
      check(0, 1, 0);
    }
  }
}
export function prove(m) {
  const rec = {
    id: m.id,
    name: m.name,
    pairs: 0,
    leaves: 0,
    tangent: 0,
    maxDepth: 0,
    contacts: new Set(),
    lowerCm: Infinity,
    gear: {},
    fuzz: 0,
    index: 0
  };
  let seed = 6337;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let load = 1; load <= 3; load++) {
    for (let k = -1; k < SPANS; k++) {
      rec.index = k;
      const s = span(m, k, load);
      certify(s, rec);
    }
    for (let j = 0; j < 240; j++) {
      const dock = j % 5 === 0 ? random() : 0;
      const data = rig(m, dock ? 0 : random(), load, !!(j % 2), true, j % 3, !!(j % 7), dock);
      assert.deepEqual(inspectRig(data).issues, [], m.name);
      rec.fuzz++;
    }
  }
  return { ...rec, index: undefined, contacts: [...rec.contacts].sort() };
}
if (process.argv[1]?.endsWith('/prove.mjs')) {
  const records = moves.map((m) => {
    const r = prove(m);
    console.log(m.id, r.lowerCm.toFixed(6), r.maxDepth);
    return r;
  });
  const params = {
    roles: ['coach', 'player'],
    load: [1, 2, 3],
    mirror: [false, true],
    bodyTypes,
    spans: SPANS,
    dock: '0..1 reversible',
    cmTolerance: eps,
    seed: 6337
  };
  const summary = {
    params,
    records,
    lowerCm: Math.min(...records.map((r) => r.lowerCm)),
    pairSpans: records.reduce((sum, r) => sum + r.pairs, 0),
    fuzz: records.reduce((sum, r) => sum + r.fuzz, 0)
  };
  await writeFile('docs/astra63/continuous.json', JSON.stringify(summary, null, 2) + '\n');
}
