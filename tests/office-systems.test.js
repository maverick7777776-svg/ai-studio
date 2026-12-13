import test from 'node:test';
import assert from 'node:assert/strict';
import { plans } from '../dashboard/yuyu-office/astra/floors.js';
import { assign } from '../dashboard/yuyu-office/astra/meeting.js';
import { createCrew, advance, avatar, slide, distance } from '../dashboard/yuyu-office/astra/world.js';
import { obstructed } from '../dashboard/yuyu-office/astra/passage.js';
import { seating } from '../dashboard/yuyu-office/astra/seat.js';
import { daylight, env, advanceTime, climate } from '../dashboard/yuyu-office/astra/environment.js';
import { certify } from '../tools/astra/prove.mjs';
test('continuous test rejects a collision strictly between separated endpoints', () => {
  const start = {
    body: [{ name: 'arm', a: [-3, 0, 0], b: [-3, 1, 0], r: 0.2 }],
    gear: [{ name: 'rack', a: [0.71, 0, 0], size: [0.2, 1, 1] }]
  };
  const end = { ...start, body: [{ ...start.body[0], a: [3, 0, 0], b: [3, 1, 0] }] };
  assert.throws(
    () =>
      certify(
        { start, end, part: (a, b, t) => (a.size ? a : { ...a, a: [-3 + 6 * t, 0, 0], b: [-3 + 6 * t, 1, 0] }) },
        { gear: {} }
      ),
    /arm.*rack/
  );
});
test('long frame cannot tunnel through furniture or another employee', () => {
  const a = { x: -4, z: 0 },
    b = { x: 4, z: 0 },
    wall = { x: 1, z: 0, w: 0.02, d: 2, height: 2 };
  assert.equal(slide(a, 8, 0, [wall]), 0);
  assert.equal(slide(a, 8, 0, [], [wall]), 0);
  assert.ok(obstructed([wall], a, b));
  assert.equal(obstructed([{ ...wall, height: 1 }], a, b), false);
});
for (const dt of [0.025, 0.033, 0.05, 0.09])
  test('meeting reserves occupied chairs then releases all staff, dt=' + dt, () => {
    const team = createCrew().filter((a) => a.floor === 4),
      f = plans[3],
      m = {
        members: team.slice(0, 3).map((a) => a.id),
        active: true,
        table: f.find((o) => o.kind === 'meeting').id,
        speaker: 1
      };
    const player = avatar();
    assign(m, team, f);
    for (let t = 0; t < 15; t += dt) advance(team, player, f, t, dt, '', 12);
    for (const a of team.slice(0, 3)) {
      assert.ok(distance(a, a.meeting) < 0.06, JSON.stringify([a.x, a.z, a.meeting, a.mode]));
      assert.equal(a.sit, 1);
    }
    assert.equal(team[1].gesture, '舉手');
    m.active = false;
    assign(m, team, f);
    assert.ok(team.every((a) => !a.meeting && !a.reserve));
    assert.ok(team[0].path.length > 0);
  });
test('chair clears hip, thigh, shin and shoe on the support ramp', () => {
  for (let i = 0; i <= 1000; i++) {
    const { seat, hip, knee, front, drop } = seating(i / 1000);
    assert.ok(hip - 0.14 >= seat - 1e-12 && front < knee - 0.1);
    assert.ok(front < -0.066 || hip - drop > seat);
    if (i === 1000) assert.ok(Math.abs(hip - 0.14 - seat) < 1e-9);
  }
});
test('Taipei clock wraps, pauses and drives seasonal weather independently', () => {
  Object.assign(env, { hour: 23.75, speed: 3600 });
  advanceTime(0.5);
  assert.equal(env.hour, 0.25);
  env.speed = 0;
  advanceTime(86400);
  assert.equal(env.hour, 0.25);
  assert.ok(daylight().night && !daylight(12).night);
  assert.equal(
    new Set(
      [0, 1, 2, 3].map((s) => {
        env.season = s;
        return climate();
      })
    ).size,
    4
  );
});
test('ear-height obstruction distinguishes shelving, glass and open paths', async () => {
  const { obstructionLoss } = await import('../dashboard/yuyu-office/astra/passage.js');
  const start = { x: 0, z: 0 },
    end = { x: 4, z: 0 };
  const loss = (kind, height = 1.8) => obstructionLoss([{ kind, x: 2, z: 0, w: 1, d: 1, height }], start, end);
  assert.ok(loss('shelf') > loss('screen'));
  assert.ok(loss('pod') > loss('plant'));
  assert.equal(loss('desk', 1.1), 0);
});
