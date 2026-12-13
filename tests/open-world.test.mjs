import test from 'node:test';
import assert from 'node:assert/strict';
import { moveBoss, nextDialogueState, zoneAt, settleStimulus, formulaStatus, mileageScore, catalogByKind, worldToMap, BOSS_SPEED_CELLS_PER_SEC } from '../dashboard/world/world-core.mjs';
import plan from '../dashboard/world/plan.json' with { type: 'json' };
import gym from '../dashboard/gym/gym-config.json' with { type: 'json' };
import books from '../dashboard/library/books.json' with { type: 'json' };

test('老闆可移動且不超出世界邊界', () => {
  assert.ok(moveBoss({x:0,y:0},1,0).x > 0);
  assert.equal(moveBoss({x:30,y:0},1,0).x, 30);
});
test('120Hz 與 60Hz 同一秒同距離（dt 驅動）', () => {
  const run = (hz) => { let p = {x:0,y:0}; for (let i=0;i<hz;i++) p = moveBoss(p,1,0,1/hz); return p.x; };
  assert.ok(Math.abs(run(60) - BOSS_SPEED_CELLS_PER_SEC) < 1e-9);
  assert.ok(Math.abs(run(120) - run(60)) < 1e-9);
  assert.ok(moveBoss({x:0,y:0},1,0,10).x <= BOSS_SPEED_CELLS_PER_SEC * 0.05 + 1e-9); // dt 封頂不瞬移
});
test('走近2格開對話、走開4格才結束', () => {
  const npcs = plan.npcs;
  assert.equal(nextDialogueState(null, {x:-3,y:-1}, npcs), 'brain');
  assert.equal(nextDialogueState('brain', {x:0,y:-1}, npcs), 'brain');
  assert.equal(nextDialogueState('brain', {x:3,y:3}, npcs), null);
});
test('區域判定與接進現有3D大樓（不做三套世界）', () => {
  assert.equal(zoneAt({x:18,y:-5}, plan.zones).id, 'gym');
  assert.equal(plan.building.gymRoomId, 'gym'); assert.equal(plan.building.gymFloor, '7F');
  assert.equal(plan.building.libraryRoomId, 'archive');
});
test('健身房十區、虛擬老闆作息、里程上限、未定案公式不寫死', () => {
  assert.equal(gym.zones.length, 10);
  assert.equal(gym.boss.heightCm, 170); assert.equal(gym.boss.weightKg, 65);
  assert.equal(gym.schedule.sleep, '23:00-06:00'); assert.equal(gym.schedule.run, '06:30');
  assert.equal(formulaStatus(gym, 'proteinCurve').ready, false);
  assert.equal(mileageScore({activeMinutes: 99, habitKinds: 99}, gym.mileage), 25);
  assert.equal(mileageScore({activeMinutes: 10, habitKinds: 2}, gym.mileage), 14);
});
test('同一刺激只結算一次', () => {
  const a = settleStimulus({settledIds:[],totalStimulus:0}, {id:'s1',amount:10});
  const b = settleStimulus(a.ledger, {id:'s1',amount:10});
  assert.equal(a.applied, true); assert.equal(b.applied, false); assert.equal(b.ledger.totalStimulus, 10);
});
test('藏經閣一套書目標原文/研究、14集鎖定不動', () => {
  const k = catalogByKind(books);
  assert.ok(k.original.length >= 3 && k.research.length >= 3);
  assert.equal(books.original, undefined); assert.equal(books.research, undefined); // 不做兩套目錄
  assert.match(k.locked.find(b=>b.id==='orig-ai-server-14').note, /不要動/);
});
test('小地圖座標等比映射（四角與中心）', () => {
  const world = {minX:-24,maxX:30,minY:-16,maxY:18}, map = {w:260,h:160};
  assert.deepEqual(worldToMap({x:-24,y:-16}, world, map), {x:0,y:0});
  assert.deepEqual(worldToMap({x:30,y:18}, world, map), {x:260,y:160});
  assert.deepEqual(worldToMap({x:3,y:1}, world, map), {x:130,y:80});
});
