import test from 'node:test';
import assert from 'node:assert/strict';
import { moves } from '../dashboard/yuyu-office/astra/exercises.js';
import { rig, keyframes } from '../dashboard/yuyu-office/astra/rig.js';
import { axes, boxDistance, gap, inspectRig } from '../dashboard/yuyu-office/astra/clearance.js';
import { OrthographicCamera, Vector3 } from 'three';
import { fitCamera } from '../dashboard/yuyu-office/astra/rig-camera.js';

test('3D closest features include segment interiors, endpoints, sphere, parallel and edge cases', () => {
  const o = [0, 0, 0],
    x = [1, 0, 0],
    size = [2, 2, 2];
  assert.equal(axes(o, x, [0.4, -2, 0], [0.4, 2, 0]), 0);
  assert.equal(axes(o, x, [0.5, 2, 0], [4, 2, 0]), 2);
  assert.equal(axes(o, x, [3, 0, 0], [4, 0, 0]), 2);
  assert.equal(axes(o, o, [3, 4, 0], [3, 4, 0]), 5);
  assert.equal(boxDistance([-5, -4, 0], [5, 4, 0], o, size), 0);
  assert.equal(boxDistance([4, 5, 0], [4, 5, 0], o, size), 5);
  assert.equal(boxDistance([2, -2, 0], [2, 2, 0], o, size), 1);
  assert.ok(Math.abs(boxDistance([0, 4, 0], [4, 0, 0], o, size) - Math.SQRT2) < 1e-9);
});
test('detect actual regressions even at permitted hand, seat and shoe contacts', () => {
  const data = rig(
    moves.find((m) => m.id === 'bench'),
    0,
    3
  );
  for (const [body, object] of [
    ['左手', '握桿'],
    ['右臀', '座墊'],
    ['左足', '地面']
  ]) {
    const part = data.body.find((x) => x.name === body),
      gear = data.gear.find((x) => x.name === object);
    assert.ok(Math.abs(gap(part, gear)) < 1e-6);
    const mutant = { ...part, r: part.r + 0.05 };
    const hit = inspectRig({ body: [mutant], gear: [gear] });
    assert.equal(hit.issues.length, 1);
    assert.ok(hit.min < -0.049);
  }
});
const fixtures = [
  '安全桿',
  '槓片',
  '槓片',
  '啞鈴片',
  '腳托',
  '拉索',
  '輔助踏台',
  '地面',
  '靠背',
  '座墊',
  '側拉索',
  '啞鈴片',
  '拉索',
  '地面',
  '跑帶',
  '曲柄',
  '滑軌',
  '壺鈴',
  '地面'
];
for (const [i, m] of moves.entries())
  test('3D contact and clearance · ' + m.name, () => {
    const times = keyframes(m);
    for (const load of [1, 2, 3]) {
      for (const [j, t] of [...times, ...Array.from({ length: 121 }, (_, n) => n / 120)].entries()) {
        const data = rig(m, t, load);
        assert.equal(data.body.length, 21);
        if (j < 4) assert.equal(data.phase, j);
        for (const name of ['地面', '側牆', '後牆', fixtures[i]])
          assert.ok(
            data.gear.some((g) => g.name === name),
            name
          );
        const report = inspectRig(data);
        assert.deepEqual(report.issues, [], m.id + ' / ' + load + ' / ' + t);
        assert.equal(report.pairs, data.body.length * data.gear.length);
        for (const side of ['左', '右']) {
          function touches(body, pattern) {
            const part = data.body.find((p) => p.name === side + body);
            assert.ok(
              data.gear.some((g) => pattern.test(g.name) && Math.abs(gap(part, g)) < 1e-6),
              side + body + ' / ' + t
            );
          }
          if (data.grips.length) touches('手', /握桿|啞鈴柄|雙滑輪柄/);
          if (['bike', 'legpress', 'pullup', 'seatedrow', 'rower'].includes(m.id))
            touches('足', /踏板|腳板|輔助踏台|腳托/);
        }
      }
    }
  });

test('eight 3D views include all body parts and apparatus at all four keyframes', () => {
  const camera = new OrthographicCamera(),
    point = new Vector3();
  for (const m of moves)
    for (const time of keyframes(m)) {
      const data = rig(m, time, 3);
      for (let angle = 0; angle < 8; angle++) {
        fitCamera(camera, m.id, (angle * Math.PI) / 4);
        for (const part of [...data.body, ...data.gear]) {
          const points = part.size
            ? Array.from({ length: 8 }, (_, i) => part.a.map((v, j) => v + ((i >> j) & 1 ? 0.5 : -0.5) * part.size[j]))
            : [part.a, part.b];
          for (const p of points) {
            point.fromArray(p).applyMatrix4(camera.matrixWorldInverse);
            const r = part.r || 0;
            const label = m.id + ' / ' + part.name + ' / ' + angle;
            assert.ok(-point.z - r > camera.near && -point.z + r < camera.far, label);
            // The room boundaries extend beyond the frame by design.
            if (!/牆|地面/.test(part.name)) {
              assert.ok(Math.abs(point.x) + r < camera.right, label + ' horizontal');
              assert.ok(Math.abs(point.y) + r < camera.top, label + ' vertical');
            }
          }
        }
      }
    }
});

test('independent grips stay apart and arms clear head, trunk and thighs', () => {
  for (const m of moves)
    for (let i = 0; i <= 360; i++) {
      const { body, gear } = rig(m, i / 360, 3);
      const [left, right] = body.filter((p) => p.name.endsWith('手'));
      assert.ok(gap(left, right) > 0, m.id);
      for (const arm of body.filter((p) => /手|前臂|上臂/.test(p.name))) {
        for (const other of body.filter((p) => /頭|軀幹|大腿/.test(p.name))) {
          assert.ok(gap(arm, other) > 0, m.id + ' ' + i + ' ' + arm.name + ' ' + other.name);
        }
      }
      if (m.id === 'fly') {
        const [a, b] = gear.filter((p) => p.name === '雙滑輪柄');
        assert.ok(gap(a, b) > 2, 'separate cable grips at peak adduction');
      }
    }
});
