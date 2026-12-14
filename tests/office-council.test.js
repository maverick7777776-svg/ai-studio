import test from 'node:test';
import assert from 'node:assert/strict';
import { calc, job, start, validate, advance } from '../dashboard/relay/model.js';
import { convene, step, finish, govern, routeJob, reminders } from '../dashboard/relay/council.js';
import { floors, stations, lift, clear, path, near } from '../dashboard/relay/path.js';
import { pack, unpack } from '../dashboard/relay/store.js';
const ids = ['a', 'b', 'c', 'd'];
function setup(energy = false) {
  const w = start(Date.parse('2026-12-14T01:00:00Z'));
  job(w, {
    ...(energy ? { energyInputs: [[100, 4, 80]] } : calc(2, 2, 50)),
    refs: ['研究來源'],
    flow: '電',
    owner: 'a',
    due: '2026-12-19',
    note: '可用數',
    limit: '不一致'
  });
  return [w, w.jobs[0]];
}
for (const z of floors)
  test(z + ' 工作台往返與佔地阻擋', () => {
    const list = stations(z);
    assert.ok(list.length);
    for (const s of list) {
      const t = { x: s.x, y: s.y + 1 };
      assert.equal(path(list, lift, s), null);
      for (const [src, dest] of [
        [lift, t],
        [t, lift]
      ]) {
        const steps = path(list, src, dest);
        let a = src;
        for (const b of steps) {
          assert.ok(near(a, b) && clear(list, b.x, b.y));
          a = b;
        }
        assert.deepEqual(a, dest);
      }
      assert.ok(near(s, t));
      assert.equal(path(list, t, { x: -1, y: 3 }), null);
    }
  });
test('全站去重', () => {
  const rows = floors.flatMap(stations);
  assert.equal(rows.length, 27);
  for (const [key, count] of [
    ['ep', 14],
    ['site', 4],
    ['zone', 8]
  ])
    assert.equal(new Set(rows.map((r) => r[key]).filter((k) => k !== undefined)).size, count);
});
test('秘書改派與到期提醒，管制凍結至解鎖', () => {
  const [w, j] = setup();
  routeJob(w, j, 'x', 2, '改派');
  assert.equal(j.owner, 'x');
  assert.deepEqual(reminders(w), []);
  advance(w, w.last + 120000);
  assert.equal(reminders(w).length, 1);
  govern(w, j, '引用待核');
  assert.throws(() => finish(w, j, '違規'));
  assert.throws(() => routeJob(w, j, 'y', 0, '轉交'));
  assert.throws(() => convene(w, j, ids));
  govern(w, j, '已核');
  finish(w, j, '決議');
  finish(w, j, '回報');
  finish(w, j, '確認');
  assert.equal(reminders(w).length, 0);
  assert.throws(() => govern(w, j, '重開'));
});
for (const energy of [false, true])
  test('四方依序記錄和覆算 ' + (energy ? '電力' : '晶粒'), async () => {
    const [w, j] = setup(energy);
    assert.throws(() => convene(w, j, ['a', 'b', 'a', 'd']));
    convene(w, j, ids);
    assert.throws(() => step(w, j, 1, '跳過', 4));
    assert.throws(() => finish(w, j, '跳過'));
    step(w, j, 0, '依據');
    assert.throws(() => step(w, j, 1, '相同', energy ? 100 : 2));
    step(w, j, 1, '反例', energy ? 50 : 4);
    assert.equal(j.council[1].value, energy ? 160 : 2);
    step(w, j, 2, '需原始出處', '退回');
    assert.throws(() => step(w, j, 3, '忽略', '採納'));
    step(w, j, 3, '等補件', '保留');
    assert.equal(j.stage, '待回派');
    assert.throws(() => step(w, j, 3, '重複', '採納'));
    assert.deepEqual(await unpack(await pack(w)), w);
    j.council[1].value = 999;
    assert.throws(() => validate(w));
  });
test('創作關聯與交接順序拒絕破損備份', () => {
  const [w, j] = setup();
  w.art = { topic: 1, hue: 80, wave: 60, caption: '圖' };
  validate(w);
  w.art.topic = 2;
  assert.throws(() => validate(w));
  delete w.art;
  convene(w, j, ids);
  j.trail[0].seq = 7;
  assert.throws(() => validate(w));
});
