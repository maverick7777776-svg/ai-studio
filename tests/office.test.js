import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { moves } from '../dashboard/yuyu-office/astra/exercises.js';
import { plans, aliases, spawn } from '../dashboard/yuyu-office/astra/floors.js';
import {
  initial,
  restore,
  avatar,
  createCrew,
  slide,
  advance,
  blocked,
  route,
  approach,
  distance
} from '../dashboard/yuyu-office/astra/world.js';
import { pose, phaseAt } from '../dashboard/yuyu-office/astra/kinematics.js';
import { rank, esc } from '../dashboard/yuyu-office/astra/research.js';
import { day, result, recover, recommendation, scoreBeat } from '../dashboard/yuyu-office/astra/training.js';

test('QuantDesk office · unique names, stable IDs, 100 residents and distinct outfits', () => {
  const crew = createCrew();
  assert.deepEqual(crew, createCrew());
  assert.deepEqual(
    plans.map((_, i) => crew.filter((a) => a.floor === i + 1).length),
    [8, 22, 16, 14, 18, 12, 6, 4]
  );
  for (const k of ['name', 'id', 'workplace', 'appearance'])
    assert.equal(new Set(crew.map((a) => JSON.stringify(a[k]))).size, 100, k);
  assert.equal(crew.find((a) => a.id === 'boss').floor, 8);
  assert.ok(!crew.some((a) => a.id === avatar().id));
  for (const a of crew) {
    assert.ok(a.line && a.task && a.title && a.specialty && a.personality, a.id);
    assert.ok(!blocked(plans[a.floor - 1], a.x, a.z), a.id);
    assert.ok(crew.every((b) => b === a || b.floor !== a.floor || distance(a, b) > 0.67));
  }
});
test('all locations have labels including spaced titles and reachable paths without corner cutting', () => {
  for (const items of plans) {
    assert.ok(!blocked(items, spawn.x, spawn.z));
    for (const a of items) {
      assert.ok(a.name && a.id);
      assert.ok(
        items.every((b) => a === b || Math.abs(a.x - b.x) >= (a.w + b.w) / 2 || Math.abs(a.z - b.z) >= (a.d + b.d) / 2),
        a.name
      );
      const path = route(items, spawn, approach(a));
      assert.deepEqual(path.at(-1), approach(a), a.name);
      assert.ok(path.every(({ x, z }) => !blocked(items, x, z)));
    }
  }
  assert.ok(plans[2].find((o) => o.name === '金融 AI 助理'));
  assert.equal(plans[5].filter((o) => o.kind === 'machine').length, 19);
  assert.equal(aliases.gym, 6);
});
test('walking hits walls and coworkers, time-stepped resident patrols stay clear of desks', () => {
  const p = avatar();
  for (let i = 0; i < 100; i++) slide(p, 0, 0.05, plans[0]);
  assert.ok(p.z <= 8.64);
  const colleague = { x: p.x + 0.68, z: p.z };
  assert.equal(slide(p, 0.05, 0, plans[0], [colleague]), 0);
  const crew = createCrew(),
    states = new Set();
  for (const [i, items] of plans.entries()) {
    const team = crew.filter((a) => a.floor === i + 1);
    for (let tick = 0; tick < 600; tick++) {
      advance(team, avatar(), items, tick * 0.1, 0.1, '', 13);
      for (const a of team) {
        states.add(a.mode);
        assert.ok(!blocked(items, a.x, a.z), a.id);
        assert.ok(
          team.every((b) => a === b || distance(a, b) > 0.64),
          a.id
        );
      }
    }
  }
  for (const state of ['工作', '交談', '坐下', '起身', '走動', '回工位', '操作電腦', '閱讀', '會議', '健身', '休息'])
    assert.ok(states.has(state), state);
});
test('legacy room mapping, unreadable saves and forward versions', () => {
  assert.equal(initial({ room: 'gym' }).floor, 6);
  assert.equal(restore({ getItem: () => '{broken' }, 'x').readOnly, true);
  assert.equal(restore({ getItem: () => '{"version":2}' }, 'x').readOnly, true);
  const save = initial({ floor: 3, notes: '記錄 2330', watch: ['2330'] });
  assert.deepEqual(restore({ getItem: () => JSON.stringify(save) }, 'x'), save);
});
test('research references preserve 57 distinct source cards and reject ungrounded hits', () => {
  const books = JSON.parse(readFileSync('dashboard/yuyu-office/astra/books.json'));
  const papers = books.filter((b) => b.tag === '運動科學');
  assert.equal(papers.length, 57);
  assert.equal(new Set(papers.map((b) => b.id)).size, 57);
  for (const b of papers) assert.equal(new URL(b.href).protocol, 'https:');
  assert.ok(rank(books, '深蹲').some((r) => r.b.title.startsWith('A02')));
  assert.deepEqual(rank(books, '齉龘'), []);
  assert.equal(esc('<b>'), '&lt;b&gt;');
});
const len = ([x, y], [u, v]) => Math.hypot(x - u, y - v);
for (const m of moves)
  test('movement envelope · ' + m.name, () => {
    assert.ok(Object.values(m).every(Boolean));
    const samples = Array.from({ length: 241 }, (_, i) => pose(m.id, i / 240, m.tempo));
    assert.deepEqual([...new Set(samples.map((s) => s.phase))], [0, 1, 2, 3]);
    for (const [i, s] of samples.entries()) {
      const { hip, knee, ankle, farFoot, farKnee, shoulder, head, elbow, hand, cable, seat } = s;
      for (const [p, r] of [
        [hip, 9],
        [knee, 5],
        [ankle, 7],
        [shoulder, 9],
        [head, 14],
        [elbow, 5],
        [hand, 5]
      ]) {
        assert.ok(p[1] >= r && p[1] + r < 226 && Math.abs(p[0]) + r < 117, m.id + ' ' + i + ' ' + p);
      }
      assert.ok(len(hip, ankle) <= 85.01 && len(shoulder, hand) <= 61.01);
      assert.ok(Math.abs(len(hip, knee) - 43) < 0.001 && Math.abs(len(ankle, knee) - 42) < 0.001);
      if (farFoot) assert.ok(len(farFoot, hip) <= 85.01 && farKnee[1] >= 5);
      assert.ok(len(head, hand) >= 19 && len(head, elbow) >= 18);
      if (cable) assert.ok(len(cable, hand) > 4);
      if (seat && m.id !== 'pullup') {
        const contact = m.id === 'bridge' ? shoulder : hip;
        assert.ok(Math.abs(contact[0] - seat[0]) <= seat[2] / 2 + 0.01 && contact[1] >= seat[1] + 8.99);
      }
      if (i) assert.ok(len(samples[i - 1].hand, hand) < 6 && len(samples[i - 1].hip, hip) < 6);
    }
  });
test('lesson restart cannot award unfinished reps or duplicate same-day effects', () => {
  const s = initial(),
    t = Date.parse('2026-12-13T15:58Z');
  assert.equal(recommendation('力量', false, false), 'squat');
  assert.equal(recommendation('力量', true, true), 'stretch');
  assert.equal(day(t + 120000), '2026-12-14');
  assert.equal(scoreBeat(phaseAt(0.01, [3, 1, 2]).phase), 35);
  s.course = { id: 'squat', rep: 1, reps: 2, points: 100 };
  assert.equal(result(s, moves[0], t), null);
  function finish(m) {
    s.course = { id: m.id, rep: 2, reps: 2, points: 175 };
    return result(s, m, t);
  }
  assert.equal(finish(moves[0]).credit, 8);
  assert.equal(result(s, moves[0], t), null);
  assert.equal(finish(moves[0]).credit, 0);
  for (const m of moves) finish(m);
  assert.equal(s.stats.經驗, 24);
  assert.equal(s.bonusUntil, t + 900000);
  recover(s, t + 310000);
  assert.deepEqual(s.fatigue, {});
});
