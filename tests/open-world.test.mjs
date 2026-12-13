import test from 'node:test';
import assert from 'node:assert/strict';
import { moveBoss, nextDialogueState, zoneAt, settleStimulus, formulaStatus } from '../dashboard/world/world-core.mjs';
import plan from '../dashboard/world/plan.json' with { type: 'json' };
import gym from '../dashboard/gym/gym-config.json' with { type: 'json' };
import books from '../dashboard/library/books.json' with { type: 'json' };

test('老闆可移動且不超出世界邊界', () => {
  assert.ok(moveBoss({x:0,y:0},1,0).x > 0);
  assert.equal(moveBoss({x:30,y:0},1,0).x, 30);
});
test('走近2格開對話、走開4格才結束', () => {
  const npcs = plan.npcs;
  assert.equal(nextDialogueState(null, {x:-3,y:-1}, npcs), 'brain');
  assert.equal(nextDialogueState('brain', {x:0,y:-1}, npcs), 'brain'); // 3格遲滯
  assert.equal(nextDialogueState('brain', {x:3,y:3}, npcs), null); // 超過4格結束，且未走近他人2格內
});
test('區域判定：藏經閣原文/研究分開、健身房', () => {
  assert.equal(zoneAt({x:-13,y:-8}, plan.zones).id, 'library-original');
  assert.equal(zoneAt({x:-13,y:2}, plan.zones).id, 'library-research');
  assert.equal(zoneAt({x:18,y:-5}, plan.zones).id, 'gym');
});
test('健身房十區與老闆作息、未定案公式不寫死', () => {
  assert.equal(gym.zones.length, 10);
  assert.equal(gym.boss.heightCm, 170); assert.equal(gym.boss.weightKg, 65);
  assert.equal(gym.schedule.sleep, '23:00-06:00'); assert.equal(gym.schedule.run, '06:30');
  assert.equal(formulaStatus(gym, 'proteinCurve').ready, false);
});
test('同一刺激只結算一次', () => {
  const a = settleStimulus({settledIds:[],totalStimulus:0}, {id:'s1',amount:10});
  const b = settleStimulus(a.ledger, {id:'s1',amount:10});
  assert.equal(a.applied, true); assert.equal(b.applied, false); assert.equal(b.ledger.totalStimulus, 10);
});
test('圖書館原文研究分開、14集只登記不做塔', () => {
  assert.ok(books.original.length >= 3 && books.research.length >= 3);
  assert.match(books.original.find(b=>b.id==='orig-ai-server-14').note, /不要動/);
});
