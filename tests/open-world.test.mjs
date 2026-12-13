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
import fs from 'node:fs';
test('對話鎖定對象：路過別人更近也不搶走，鎖定者走開4格才結束', () => {
  const npcs = [{id:'a',x:0,y:0},{id:'b',x:3,y:0}];
  assert.equal(nextDialogueState('a', {x:2.5,y:0}, npcs), 'a'); // b 只距 0.5，仍鎖 a
  assert.equal(nextDialogueState('a', {x:4.1,y:0}, npcs), 'b'); // a 已 >4 結束，b 在 2 內接手
  assert.equal(nextDialogueState(null, {x:2.1,y:0}, npcs), 'b');
});
test('3D橋接：對話鎖定2m進4m出、pointercancel清按鍵、虛擬標示', () => {
  const bridge = fs.readFileSync(new URL('../dashboard/open-world-bridge.js', import.meta.url), 'utf8');
  assert.match(bridge, /ENTER = 2, EXIT = 4/);
  assert.match(bridge, /locked\.fi !== b\.fi \|\| locked\.hidden \|\| distTo\(locked\) > EXIT/);
  assert.match(bridge, /onpointercancel/); assert.match(bridge, /onlostpointercapture/);
  assert.match(bridge, /addEventListener\('blur', clearKeys\)/);
  const html = fs.readFileSync(new URL('../dashboard/open-world.html', import.meta.url), 'utf8');
  assert.match(html, /onpointercancel/);
  assert.match(gym.positioning, /虛擬/); assert.match(gym.boss.note, /虛擬老闆角色/);
});
import audit from '../dashboard/world/skills-audit.json' with { type: 'json' };
test('擴建：新增樓層浮島紅橋連接、14集不單開樓層', () => {
  assert.equal(plan.floors.length, 5);
  assert.deepEqual(plan.floors.map(f=>f.name), ['健身專屬樓層','藏經閣樓層','技能演練場','作品展示廳','休息花園']);
  assert.ok(plan.zones.some(z=>z.id==='arena') && plan.zones.some(z=>z.id==='gallery'));
  assert.ok(plan.bridges.filter(b=>b.kind==='red-bridge').length >= 6);
  assert.ok(!plan.floors.some(f=>/14|AI伺服器/.test(f.name)));
});
test('擴建：新增角色有崗位作息對話任務', () => {
  const ids=['sparring-coach','stacks-keeper','acceptance-clerk','arena-master','gallery-host','rest-garden-host','onboarding-buddy','skills-auditor'];
  for (const id of ids) { const n=plan.npcs.find(x=>x.id===id); assert.ok(n && n.role && n.schedule && n.line && n.task, id); }
});
test('技能技巧全運用稽核：每項有位置產出驗收，沒用到有理由', () => {
  assert.ok(audit.items.length >= 30);
  for (const i of audit.items) { assert.ok(i.applyAt && i.output && i.acceptance, i.name); if (i.status!=='used') assert.ok(i.reason, i.name); }
  assert.ok(audit.items.some(i=>i.name.includes('191')||i.name.includes('外掛160')));
  assert.equal(audit.items.find(i=>i.name.includes('14集')).status, 'locked');
});
import { scrollProgress, spatialAudio, roomSync, minimapLayers, isometricProject, mohistTaskFor, qualityProfile, lightingPreset, catalogPairs } from '../dashboard/world/world-core.mjs';
test('質感批 planned7 落地：捲動空間音效房間同步小地圖等角鉅墨任務', () => {
  assert.equal(scrollProgress(0, 1000, 200), 0); assert.equal(scrollProgress(800, 1000, 200), 1); assert.equal(scrollProgress(50, 100, 200), 0);
  const near = spatialAudio({x:0,y:0},{x:0,y:0}), far = spatialAudio({x:0,y:0},{x:12,y:0});
  assert.equal(near.gain, 1); assert.equal(far.gain, 0); assert.ok(spatialAudio({x:0,y:0},{x:6,y:0}).pan > 0);
  let s = roomSync({}, {type:'join',id:'boss',zoneId:'gym',x:1,y:2});
  s = roomSync(s, {type:'move',id:'boss',zoneId:'arena',x:3,y:4}); assert.equal(s.boss.zoneId, 'arena');
  s = roomSync(s, {type:'leave',id:'boss'}); assert.equal(s.boss, undefined);
  assert.deepEqual(minimapLayers(), ['zones','bridges','npcs','boss','labels']);
  assert.ok(isometricProject({x:2,y:0}).x > 0 && isometricProject({x:0,y:2}).x < 0);
  for (const z of ['gym','arena','gallery','library-original']) { const t = mohistTaskFor(z); assert.ok(t.skill && t.output && t.acceptance); }
});
test('質感批：兩支影片光影、手機粒子封頂、減動效、原文研究成對', () => {
  assert.equal(lightingPreset(18).name, 'golden-hour'); assert.ok(lightingPreset(18).wet > lightingPreset(12).wet);
  assert.equal(lightingPreset(22).flashlight, true);
  assert.equal(qualityProfile({width:390}).particleCap, 60);
  assert.equal(qualityProfile({width:390,reducedMotion:true}).particleCap, 0);
  assert.equal(qualityProfile({width:1440}).fpsTarget, 60);
  const pairs = catalogPairs(books);
  const driving = pairs.find(p=>p.original?.id==='orig-gpt63-driving');
  assert.equal(driving.research.id, 'res-gpt63-driving');
  const pool = pairs.find(p=>p.original?.id==='orig-abandoned-pool');
  assert.match(pool.research.title, /光束灰塵積水反射/);
  assert.equal(plan.quality.performance.particleCapMobile, 60);
  assert.ok(audit.items.filter(i=>i.status==='planned').length === 0);
});

test('角色擴到100位：新增27位有技能樓層崗位作息對話任務', () => {
  const ids=['strength-coach','cardio-coach','mobility-coach','pool-keeper','bodycomp-tech','originals-curator','research-curator','video-archivist','skill-librarian','night-librarian','sandbox-tester','screenshot-verifier','perf-tester','collision-checker','audit-clerk','lighting-artist','tour-guide','tea-host','crane-keeper','hall-guide','ink-hall-keeper','chart-hall-keeper','price-hall-clerk','night-guard','dawn-opener','rookie-mentor','rookie-runner'];
  assert.equal(ids.length, 27);
  for (const id of ids) { const n=plan.npcs.find(x=>x.id===id); assert.ok(n && n.role && n.skill && n.floor && n.schedule && n.line && n.task, id); }
});

import minds from '../dashboard/world/character-minds.json' with { type: 'json' };
import { thinkLoop, characterLine, moodState, managerDispatch, antiTemplateAudit, repetitionRate } from '../dashboard/world/world-core.mjs';
test('角色思考批：100位個性缺點習慣口頭禪語氣不重複、防模板', () => {
  assert.equal(minds.count, 100); assert.equal(minds.characters.length, 100);
  const audit = antiTemplateAudit(minds.characters);
  assert.ok(audit.pass, JSON.stringify(audit.report));
  assert.equal(audit.maxDupRate, 0);
  assert.equal(repetitionRate(['a','a','b']).dupRate, 1/3);
  for (const c of minds.characters) assert.ok(c.personality && c.weakness && c.habits.atWork && c.catchphrase && c.tone, c.id);
});
test('角色思考批：思考迴圈選做法、記憶日記接續、卡住查資料找人', () => {
  const c = minds.characters.find(x=>x.id==='coach');
  const t1 = thinkLoop(c, { what:'排今天課表', hour:9 });
  assert.ok(t1.options.length >= 3 && t1.chosen && t1.diaryEntry.includes('上次記得'));
  const t2 = thinkLoop(c, { what:'器材壞了', stuck:true }, t1.memory);
  assert.match(t2.chosen.how, /查圖書館|找信任/);
  assert.ok(t2.memory.diary.length === 2 && t2.diaryEntry.includes(t1.diaryEntry.slice(0,10)));
  const line = characterLine(c, { what:'巡場', hour:9 }, t1.memory);
  assert.match(line, /領浪師/); assert.ok(line.includes('上次我記得'));
});
test('角色思考批：忙累拒絕、主管派工、員工提方案不同意說理由', () => {
  const c = minds.characters.find(x=>x.id==='coach');
  assert.equal(moodState(c,{hour:23,workload:4}).tired, true);
  const refuse = moodState(c,{workload:5});
  assert.equal(refuse.refuse, true); assert.match(refuse.refuseReason, /不接/);
  const mgr = minds.characters.find(x=>x.level==='manager') || minds.characters[0];
  const d = managerDispatch(mgr, minds.characters.slice(0,20), '健身房課表巡檢');
  assert.ok(d.assignee && d.proposal && d.stuckPlan.includes('查圖書館'));
  const lines = minds.characters.map(x=>characterLine(x,{what:x.duties[0],hour:10}));
  assert.ok(repetitionRate(lines).dupRate < 0.05);
});
