import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  start,
  advance,
  job,
  move,
  calc,
  flowNames,
  query,
  simulate,
  setPower,
  train,
  once,
  specs,
  validate
} from '../dashboard/relay/model.js';
import { pack, unpack, clock } from '../dashboard/relay/store.js';
const load = (f) => JSON.parse(readFileSync('dashboard/' + f + '.json', 'utf8')),
  d = load('ai-server/teardown-1-14'),
  a = load('relay/shortlist');
const opts = { note: '假設', limit: '失敗', owner: 'boss', due: '2026-12-15', flow: '資料' };
test('時間回撥、跳躍、離線晨跑、重複補算', () => {
  const t = Date.parse('2026-12-13T22:29:00Z'),
    w = start(t);
  advance(w, t + 60000);
  advance(w, t + 60000);
  assert.equal(w.mileage, 2);
  advance(w, t + 7 * 86400000);
  assert.equal(w.mileage, 14);
  assert.throws(() => advance(w, t));
  assert.throws(() => advance(w, t + 45 * 86400000));
  const c = clock(t, 0);
  assert.throws(() => c.verify(20, t + 10000));
  assert.throws(() => c.read(21));
  assert.equal(c.verify(22, t + 22), t + 22);
});
test('同一刺激、配餐、技巧', () => {
  const w = start(0),
    p = [10, 3, 3, 80, 70];
  once(w, 'meal');
  assert.throws(() => once(w, 'meal'));
  const v = train(w, p);
  assert.throws(() => train(w, p));
  assert.ok(train(w, [10, 3, 3, 95, 70]) > v);
  advance(w, 86400000);
  assert.ok(train(w, p) < v);
});
test('破損備份拒絕', async () => {
  const w = start(0);
  await assert.rejects(unpack((await pack(w)).replace('資料', '電')));
  assert.throws(() => validate({ ...w, site: 7 }));
});
for (const { ep, title } of d.episodes)
  test('分集試算、送會、回派與保存 ' + title, async () => {
    const x = calc(ep, 2, 50),
      w = start(0);
    assert.equal(x.value, [0.1, 1, 25, 0.1, 1, 4, 12.5, 0.04, 418, -48, 1, 0, 4, 52][ep - 1]);
    assert.throws(() => calc(ep, 1, 0));
    assert.ok(query(d.episodes, title, '錢').some((e) => e.ep === ep));
    job(w, { ...x, ...opts });
    assert.throws(() => job(w, { ...x, ...opts }));
    for (const v of ['決議', '回報', '覆核']) move(w.jobs[0], v);
    assert.equal((await unpack(await pack(w))).jobs[0].stage, '已覆核');
    assert.throws(() => move(w.jobs[0], '重複'));
  });
flowNames.forEach((f, i) =>
  test(f + '流索引', () => assert.equal(query(d.episodes, '', f).length, [10, 7, 5, 14][i]))
);
test('106 名稱與原版點名分列', () => {
  assert.equal(new Set(a.map((c) => c.name)).size, 106);
  assert.equal(a.filter((c) => d.supplierMap.namedInSource.includes(c.name.split('（')[0])).length, 4);
  assert.ok(a.every((c) => c.line && specs[c.ep - 1]));
  assert.deepEqual(
    ['上游', '中游', '下游'].map((s) => a.filter((c) => c.segment === s).length),
    [34, 44, 28]
  );
});
const rows = [
  [100, 4, 80],
  [70, 10, 100],
  [120, 25, 80],
  [100, 50, 30]
];
test('四站守恆', () => {
  const [g, d, s, f] = simulate(rows);
  assert.deepEqual(
    [g.value, d.value, d.輸送受限, d.線損, d.缺口, s.value, s.期末電量, s.全額支撐小時, f.value, f.缺口, f.覆蓋率],
    [320, 252, 40, 28, 148, 96, 0, 0, 50, 2, 99.5]
  );
  assert.equal(d.value + s.value + f.value + f.缺口, d.需求);
});
test('零負載不浪費燃料', () => {
  const [, d, s, f] = simulate([
    [10, 1, 100],
    [10, 0, 0],
    [1, 1, 100],
    [22, 50, 10]
  ]);
  assert.deepEqual([d.餘電, s.期末電量, f.未用燃料能量, f.覆蓋率], [10, 1, 22, null]);
});
test('儲能全額支撐一小時', () =>
  assert.equal(
    simulate([
      [0, 4, 0],
      [0, 100, 10],
      [20, 10, 50]
    ])[2].全額支撐小時,
    1
  ));
test('缺欄、超界、跳站、零效率', () => {
  for (const r of [[[1, 0, 0]], [[1, 1, 101]], [[1, -2, 0]], rows.slice(0, 2).concat([[2, 2, 0]]), [[1]]])
    assert.throws(() => simulate(r));
  assert.throws(() => setPower(start(0), 2, rows[2]));
});
test('電力快照跨區鎖定', async () => {
  const w = start(0);
  for (const [i, r] of rows.entries()) {
    setPower(w, i, r);
    job(w, { ...opts, energyInputs: w.power });
    assert.deepEqual(await unpack(await pack(w)), w);
  }
  setPower(w, 0, rows[0]);
  assert.equal(w.power.length, 4);
  setPower(w, 0, [120, 4, 80]);
  assert.equal(w.power.length, 1);
  assert.equal(w.jobs[3].value, 50);
  w.jobs[3].value++;
  assert.throws(() => validate(w));
});
