// Run after office-browser.mjs --rig. Measure both roles at every load, including between screenshots.
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { moves } from '../../dashboard/yuyu-office/astra/exercises.js';
import { rig, keyframes } from '../../dashboard/yuyu-office/astra/rig.js';
import { inspectRig } from '../../dashboard/yuyu-office/astra/clearance.js';

const out = process.env.OFFICE_EVIDENCE || 'projects/astra63/evidence';
const frames = JSON.parse(await readFile(out + '/keyframes.json', 'utf8'));
const loads = [1, 2, 3],
  roles = ['coach', 'player'],
  intervals = 360;
assert.equal(moves.length, 19);
assert.equal(frames.length, moves.length * 4 * roles.length);
const records = [];
let comparisons = 0,
  poses = 0;
for (const [i, m] of moves.entries()) {
  const times = keyframes(m);
  const result = {
    id: m.id,
    name: m.name,
    body: [],
    gear: [],
    poses: 0,
    pairs: 0,
    contacts: 0,
    minNonContactCm: Infinity,
    intersections: 0,
    evidence: []
  };
  for (const role of roles)
    for (const load of loads) {
      for (const [sample, t] of [
        ...times,
        ...Array.from({ length: intervals + 1 }, (_, k) => k / intervals)
      ].entries()) {
        const data = rig(m, t, load, role === 'player');
        const check = inspectRig(data);
        assert.equal(data.body.length, 21);
        assert.ok(Number.isFinite(check.clear));
        result.poses++;
        result.pairs += check.pairs;
        result.contacts += check.contacts;
        result.minNonContactCm = Math.min(result.minNonContactCm, check.clear);
        result.intersections += check.issues.length;
        assert.deepEqual(check.issues, [], JSON.stringify({ role, id: m.id, t, load }));
        if (sample < 4) {
          assert.equal(data.phase, sample);
          if (load === 3) {
            const frame = frames[8 * i + 4 * roles.indexOf(role) + sample];
            assert.equal(frame.role, role);
            assert.equal(frame.id, m.id);
            assert.equal(frame.load, load);
            assert.equal(+frame.phase, data.phase);
            assert.equal(+frame.hits, check.issues.length);
            assert.equal(+frame.pairs, check.pairs);
            assert.equal(+frame.min, +check.min.toFixed(6));
            assert.equal(frame.nearest, check.pair);
            assert.equal(
              frame.image,
              (role === 'coach' ? 'rig-' : 'player-') + String(i + 1).padStart(2, '0') + '-' + sample + '.jpg'
            );
            const image = await readFile(out + '/' + frame.image);
            assert.ok(image.length > 3000 && image.readUInt16BE() === 0xffd8);
            result.evidence.push({
              role,
              stage: frame.stage,
              t,
              pairs: check.pairs,
              contacts: check.contacts,
              minCm: +check.min.toFixed(7),
              closest: check.pair,
              minNonContactCm: +check.clear.toFixed(7),
              image: frame.image,
              sha256: createHash('sha256').update(image).digest('hex')
            });
            result.body = data.body.map((p) => p.name);
            result.gear = data.gear.map((p) => p.name);
          }
        }
      }
    }
  result.minNonContactCm = +result.minNonContactCm.toFixed(7);
  records.push(result);
  comparisons += result.pairs;
  poses += result.poses;
}
const summary = {
  roles,
  loads,
  intervals,
  keyframesPerRole: moves.length * 4,
  images: frames.length,
  poses,
  comparisons,
  epsilonCm: 1e-6
};
await writeFile(out + '/clearance.json', JSON.stringify({ ...summary, records }, null, 2) + '\n');
console.log(summary);
