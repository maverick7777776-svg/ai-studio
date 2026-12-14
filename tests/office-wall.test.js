import test from 'node:test';
import assert from 'node:assert/strict';
import { parse, readAt, nextEvent } from '../dashboard/broadcast/series.js';
const rows = (text) => parse('時刻,負載,供電\n' + text);
test('播報牆｜不等時間間距、負數及線段交叉', () => {
  const s = rows('0,-4,0\n2,4,0\n10,0,4');
  assert.equal(s.events.length, 2);
  assert.deepEqual(
    s.events.map((e) => e.leader),
    [1, 2]
  );
  assert.equal(readAt(s, 0.1).r, 0);
  const b = readAt(s, 0.6);
  assert.equal(b.r, 2);
  assert.equal(b.r, b.b);
  assert.equal(nextEvent(s, 0.1, 1), s.events[1]);
  assert.equal(nextEvent(s, 0.6, 1), undefined);
});
test('播報牆｜長時間相同不重複，碰觸後折返不算穿越', () => {
  const s = rows('0,0,1\n1,1,1\n2,1,1\n3,2,1\n4,1,1\n5,2,1');
  assert.equal(s.events.length, 1);
  assert.equal(s.events[0].u, 0.4);
  for (const body of ['0,1,1\n1,1,1', '0,1,2\n1,1,2', '0,1,1\n1,2,1', '0,1,2\n1,2,2'])
    assert.equal(rows(body).events.length, 0);
});
test('播報牆｜日期與定位字元、閏年跨日及暫停端點', () => {
  const s = rows('2024-02-28\t1\t3\n2024-03-01\t3\t1');
  assert.equal(readAt(s, 0.5).time, '2024-02-29 00:00');
  assert.equal(readAt(s, 0).r, 1);
  assert.equal(readAt(s, 1).b, 1);
  assert.throws(() => readAt(s, 2));
  assert.throws(() => readAt(s, NaN));
});
test('播報牆｜日期錯誤、缺欄、空值、重複、非數字拒絕', () => {
  for (const body of [
    '2026-02-29,3,4\n2026-03-02,2,5',
    '0,2\n1,2,3',
    '1,,3\n2,2,3',
    '0,2,3\n0,4,5',
    '1,NaN,3\n2,2,3',
    '1,2,3\n0,4,5',
    '0,3,4'
  ])
    assert.throws(() => rows(body));
});
