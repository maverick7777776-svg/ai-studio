import test from 'node:test';
import assert from 'node:assert/strict';
import { moveBoss, nextDialogueState, zoneAt, settleStimulus, formulaStatus, mileageScore, catalogByKind, worldToMap, BOSS_SPEED_CELLS_PER_SEC } from '../dashboard/world/world-core.mjs';
import plan from '../dashboard/world/plan.json' with { type: 'json' };
import gym from '../dashboard/gym/gym-config.json' with { type: 'json' };
import books from '../dashboard/library/books.json' with { type: 'json' };

test('老闆可移動且不超出世界邊界', () => {
  assert.ok(moveBoss({x:0,y:0},1,0).x > 0);
  assert.equal(moveBoss({x:48,y:0},1,0).x, 48); assert.equal(moveBoss({x:-32,y:0},-1,0).x, -32);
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
test('藏經閣一套書目標原文/研究、14集原集鎖定不改內容順序', () => {
  const k = catalogByKind(books);
  assert.ok(k.original.length >= 3 && k.research.length >= 3);
  assert.equal(books.original, undefined); assert.equal(books.research, undefined); // 不做兩套目錄
  assert.match(k.locked.find(b=>b.id==='orig-ai-server-14').note, /鎖定不改內容順序/);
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
test('擴建：新增樓層浮島紅橋連接、AI伺服器不是新增樓層', () => {
  assert.equal(plan.floors.length, 6);
  assert.deepEqual(plan.floors.map(f=>f.name), ['健身專屬樓層','藏經閣樓層','技能演練場','作品展示廳','休息花園','金融辦公室樓層']);
  assert.ok(plan.zones.some(z=>z.id==='arena') && plan.zones.some(z=>z.id==='gallery'));
  assert.ok(plan.bridges.filter(b=>b.kind==='red-bridge').length >= 6);
  assert.ok(!plan.floors.some(f=>f.level==='10F' || f.zoneId==='ai-server-hall'), 'AI伺服器不得新增樓層');
});
test('擴建：新增角色有崗位作息對話任務', () => {
  const ids=['sparring-coach','stacks-keeper','acceptance-clerk','arena-master','gallery-host','rest-garden-host','onboarding-buddy','skills-auditor'];
  for (const id of ids) { const n=plan.npcs.find(x=>x.id===id); assert.ok(n && n.role && n.schedule && n.line && n.task, id); }
});
test('技能技巧全運用稽核：每項有位置產出驗收，沒用到有理由', () => {
  assert.ok(audit.items.length >= 30);
  for (const i of audit.items) { assert.ok(i.applyAt && i.output && i.acceptance, i.name); if (i.status!=='used') assert.ok(i.reason, i.name); }
  assert.ok(audit.items.some(i=>i.name.includes('191')||i.name.includes('外掛160')));
  assert.equal(audit.items.find(i=>i.name.includes('14集')).status, 'used');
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

import life from '../dashboard/world/life.json' with { type: 'json' };
import { emotionState, relationshipBond, runMeeting, seasonPreset, activityCalendar, yearEndParty, lifeStage, lifeProfile, lifecycleTick, autoLifeDay } from '../dashboard/world/world-core.mjs';
test('生命批：感情關係心情', () => {
  const a = minds.characters[0], b = minds.characters[1];
  assert.equal(emotionState(a, { kind: '被肯定' }).feeling, '開心');
  assert.match(emotionState(a, { kind: '離世消息', with: b.name }).line, /哀傷|懷念|心裡有感覺/);
  assert.ok(emotionState(a, { kind: '尾牙' }).joy > emotionState(a, { kind: '吵架' }).joy);
  const bond = relationshipBond(a, b, { kind: '幫忙' });
  assert.ok(bond.score >= 0 && bond.label);
  assert.deepEqual(life.emotions.includes('想念'), true);
});
test('生命批：自動會議腦力激盪新方案紀錄決策派工', () => {
  const m = runMeeting(minds.characters.slice(0, 8), '健身房新方案', { date: '2026-12-14' });
  assert.equal(m.proposals.length, 8); assert.match(m.minutes, /會議紀錄/);
  assert.ok(m.decision && m.actionItems.length === 3 && m.dispatch.assignee);
  for (const p of m.proposals) assert.ok(p.by && p.skill && p.proposal);
});
test('生命批：尾牙抽獎表演頒獎回顧、季節自動切', () => {
  const party = yearEndParty(minds.characters, { year: 2026 });
  assert.equal(party.lotteryWinners.length, 5); assert.equal(party.performers.length, 6);
  assert.equal(party.awards.length, 4); assert.match(party.review, /回顧/);
  assert.match(party.bossSpeechSlot, /老闆/);
  assert.equal(seasonPreset(4).season, '春'); assert.equal(seasonPreset(7).season, '夏');
  assert.equal(seasonPreset(10).season, '秋'); assert.equal(seasonPreset(12).season, '冬');
  assert.ok(activityCalendar(12).events.includes('尾牙'));
  assert.ok(seasonPreset(7).scene.includes('泳池') && seasonPreset(12).music);
});
test('生命批：生老病死溫和、退休紀念新人接替、全自動一天', () => {
  assert.equal(lifeStage(10).stage, '出生與成長'); assert.equal(lifeStage(25).stage, '入職新人');
  assert.equal(lifeStage(70).stage, '退休休養'); assert.equal(lifeStage(85).stage, '離世紀念');
  const c = minds.characters[0]; const p = lifeProfile(c);
  assert.ok(p.virtualAge >= 22 && p.virtualAge <= 68 && p.successorPlan);
  const ill = lifecycleTick(c, { event: '生病' }); assert.match(ill.status, /休養|探望/); assert.equal(ill.graphic, false);
  const old = lifecycleTick({ ...c, id: 'elder-test' }, { years: 60 });
  assert.ok(old.gentle && (old.memorial || old.successor || old.stage));
  const day = autoLifeDay(minds.characters, { date: '2026-12-13', month: 12, weekday: 1 });
  assert.equal(day.timezone, 'Asia/Taipei'); assert.equal(day.season.season, '冬');
  assert.ok(day.meeting && day.party && day.feelings.length === 5 && day.automatic);
  assert.equal(day.settleOnceKey, 'life-2026-12-13');
});

import financeOffice from '../dashboard/finance/finance-office.json' with { type: 'json' };
import { priceLevelAction, quantDeskPipeline, financeOfficeDay } from '../dashboard/world/world-core.mjs';
test('金融辦公室批：量化平台骨架全自動、不下單、不公開庫存', () => {
  assert.equal(financeOffice.realOrder, false); assert.equal(financeOffice.publicInventory, false);
  assert.equal(financeOffice.strategies.length, 6);
  const p = quantDeskPipeline([{ code: 'DEMO', buyPrice: 100, shares: 2000 }]);
  assert.equal(p.automatic, true); assert.equal(p.realOrder, false);
  assert.equal(p.holdings[0].levels.length, 6); assert.equal(p.holdings[0].public, false);
  assert.ok(p.strategies.every(s => s.ownScreen));
  const stop = priceLevelAction('停損', 88, 2000);
  assert.equal(stop.action, '停損全出'); assert.equal(stop.shares, 2000); assert.equal(stop.provisional, true);
});
test('金融辦公室批：漂價館角色思考感情記憶會議尾牙季節生老病死', () => {
  const day = financeOfficeDay(minds.characters, { date: '2026-12-13', month: 12, weekday: 1 });
  assert.equal(day.people.length, 4); assert.equal(day.platform, '量化平台');
  assert.ok(day.meeting.proposals.length === 4 && day.meeting.minutes.includes('會議紀錄'));
  assert.ok(day.party && day.season.season === '冬');
  for (const p of day.people) assert.ok(p.feeling && p.life.stage && p.line && p.skills.length);
  assert.match(day.bossWalkIn, /走近2格/); assert.match(day.arcMethod, /不抄/);
  const zone = plan.zones.find(z => z.id === 'finance-hall');
  assert.ok(zone && zone.floor === '6F');
});

import { escapeHtml, makeSave, parseSave, rotateBackups, securityAudit, accessibilityProfile,
  adaptiveQuality, architectureAudit, zoneDesignSpec, dailyLifeDetail, retryPlan, patrolAudit }
  from '../dashboard/world/world-core.mjs';
test('細節批：存檔備份恢復、去敏、壞檔不白屏', () => {
  const sv = makeSave({ boss: { x: 3, y: 2 }, apiKey: 'x', inventory: [1], nested: { token: 'y', ok: 1 } });
  assert.equal(sv.data.apiKey, undefined); assert.equal(sv.data.inventory, undefined);
  assert.equal(sv.data.nested.token, undefined); assert.equal(sv.data.nested.ok, 1);
  assert.equal(parseSave(JSON.stringify(sv)).data.boss.x, 3);
  const bad = JSON.stringify({ ...sv, checksum: 'deadbeef' });
  const rec = parseSave(bad, [JSON.stringify(sv)]);
  assert.ok(rec.ok && rec.recoveredFromBackup && rec.data.boss.x === 3);
  const dead = parseSave('{壞掉', ['也壞']);
  assert.equal(dead.ok, false); assert.deepEqual(dead.data.boss, { x: 0, y: 0 });
  assert.equal(rotateBackups([1, 2, 3], 4).length, 3);
});
test('細節批：安全邊界、跳脫、無障礙', () => {
  assert.equal(escapeHtml('<script>"x"</script>'), '&lt;script&gt;&quot;x&quot;&lt;/script&gt;');
  assert.equal(securityAudit('乾淨的公開文字，虛擬170cm').pass, true);
  assert.equal(securityAudit('key sk-' + 'a'.repeat(20)).pass, false);
  assert.ok(securityAudit('').csp.includes("default-src 'self'"));
  const a = accessibilityProfile({ highContrast: true, fontScale: 9, colorBlind: true });
  assert.equal(a.minTouchTargetPx, 44); assert.equal(a.fontScale, 1.5);
  assert.ok(a.keyboard.length >= 4 && a.noFlashing && a.ariaLive === 'polite');
});
test('細節批：效能自適應降級、錯誤退避', () => {
  assert.equal(adaptiveQuality({ fps: 60, width: 1440 }).tier, 'high');
  const low = adaptiveQuality({ fps: 12, width: 390, deviceMemory: 2 });
  assert.equal(low.tier, 'low'); assert.equal(low.glow, false); assert.equal(low.fpsTarget, 30);
  assert.ok(low.particleCap <= 15 && low.degradeOrder[0] === '粒子');
  assert.equal(retryPlan(0).delayMs, 500); assert.equal(retryPlan(10).delayMs, 8000);
  assert.match(retryPlan(1).offlineQueue, /只結算一次/);
});
test('細節批：建築動線全區可達、每區設計構造規格', () => {
  const arch = architectureAudit(plan);
  assert.ok(arch.pass && arch.unreachable.length === 0 && arch.zoneCount >= 9);
  assert.match(arch.circulation.wheelchair, /電梯/); assert.match(arch.circulation.egress, /疏散/);
  for (const z of plan.zones) {
    const d = zoneDesignSpec(z.id);
    assert.ok(d.lighting && d.material && d.sound && d.ui && d.numbersNotCovered, z.id);
  }
});
test('細節批：角色生活細節吃喝睡洗社交、自動巡檢誠實標實拍', () => {
  const c = minds.characters[0];
  assert.match(dailyLifeDetail(c, 3).doing, /睡覺/);
  assert.match(dailyLifeDetail(c, 12).doing, /午餐/);
  assert.ok(dailyLifeDetail(c, 20).needs.social && dailyLifeDetail(c, 6).needs.hygiene);
  const rep = patrolAudit({ plan, books, gym, characters: minds.characters, publicText: '虛擬工作室' });
  assert.equal(rep.automatic, true); assert.equal(rep.design.length, plan.zones.length);
  assert.ok(rep.passCount >= 6 && rep.pending.includes('畫面實拍'));
  assert.match(rep.checks.find((x) => x.name === '畫面實拍').evidence, /不宣稱通過/);
});


import teardown from '../dashboard/ai-server/teardown-1-14.json' with { type: 'json' };
import { aiServerTour, supplierMapSummary, quantEvidenceFromTeardown, teardownAcceptance } from '../dashboard/world/world-core.mjs';
test('AI伺服器1-14集：14站依原順序、原集鎖定、原文研究成對', () => {
  assert.equal(teardown.episodes.length, 14);
  assert.deepEqual(teardown.episodes.map(e=>e.title),
    ['整座機櫃','晶片製造','HBM 鑽孔','HBM 堆疊','封裝','載板','網路','自研晶片','水冷','散熱','供電','電網','工廠到開機','周邊晶片']);
  assert.ok(teardown.episodes.every((e,i)=>e.ep===i+1 && e.original.locked && e.original.order===i+1));
  const pair = catalogPairs(books).find(p=>p.original?.id==='orig-ai-server-14');
  assert.equal(pair.original.locked, true); assert.equal(pair.research.id, 'res-ai-server-14');
  const tour = aiServerTour(teardown, { ep: 12, explode: 1 });
  assert.equal(tour.current.title, '電網'); assert.equal(tour.nextEp, 13);
  assert.ok(tour.current.explode.layers.length >= 4 && tour.current.guide.skill);
  assert.match(tour.rule, /鎖定不改內容順序/);
});
test('AI伺服器1-14集：106家供應商地圖34+44+28、不編造名單', () => {
  const m = supplierMapSummary(teardown);
  assert.equal(m.total, 106); assert.equal(m.counted, 106);
  assert.deepEqual(m.segments.map(s=>s.count), [34,44,28]);
  assert.equal(m.notInvestmentAdvice, true);
  assert.deepEqual(m.namedInSource, ['台積電','鴻海','緯創','川湖']);
  assert.ok(m.fields.includes('毛利率') && m.rule.includes('不編造'));
});
test('AI伺服器1-14集：現有辦公室助理工作區連圖書館金融、量化證據不單獨訊號、驗收', () => {
  const zone = plan.zones.find(z=>z.id==='ai-server-hall');
  assert.ok(zone && zone.floor==='現有辦公室' && zone.isNewFloor===false && zone.style.includes('不新增樓層'));
  assert.deepEqual(zone.connectsTo, ['library-original','library-research','finance-hall','main-hall']);
  for (const from of ['main-hall','library-original','library-research','finance-hall']) assert.ok(plan.bridges.some(b=>b.from===from && b.to==='ai-server-hall'), from);
  assert.equal(teardown.workspace.isNewFloor, false); assert.equal(teardown.episodes.length, 14);
  assert.ok(teardown.episodes.every(e=>e.interactive.station.includes('現有辦公室助理工作台')));
  const guides = plan.npcs.filter(n=>n.zoneId==='ai-server-hall');
  assert.ok(guides.length >= 4 && guides.every(n=>n.skill && n.schedule && n.line && n.task));
  assert.ok(teardown.episodes.every(e=>e.guide.name && e.guide.skill && e.quality.visual));
  const q = quantEvidenceFromTeardown(teardown, 5);
  assert.equal(q.signal, false); assert.equal(q.standaloneBuySellSignal, false);
  assert.match(q.rule, /不單獨當買賣訊號/);
  assert.equal(financeOffice.evidenceSources[0].signal, false);
  const acc = teardownAcceptance(teardown, books, plan);
  assert.equal(acc.pass, true, acc.issues.join('；')); assert.match(acc.screenshot, /不宣稱/);
  const html = fs.readFileSync(new URL('../dashboard/open-world.html', import.meta.url), 'utf8');
  assert.match(html, /AI 伺服器助理工作區（現有辦公室/); assert.doesNotMatch(html, /拆解館|10F/); assert.match(html, /爆炸拆解/); assert.match(html, /106 家台灣供應商地圖/);
});

import skillsAudit from '../dashboard/world/skills-audit.json' with { type: 'json' };
import { classifyItem, classificationAudit, aiServerAssistantTask } from '../dashboard/world/world-core.mjs';
test('分類分離：自己會分，圖書館只原文研究翻看', () => {
  assert.equal(classifyItem({ title: '絕密庫存' }).zoneId, 'private-vault');
  assert.equal(classifyItem({ kind: 'skill', title: 'Claude Skill' }).zoneId, 'arena');
  assert.equal(classifyItem({ kind: 'original', title: '影片原檔' }).shelf, '藏經閣原文區');
  assert.equal(classifyItem({ kind: 'research', title: '學習筆記' }).shelf, '藏經閣研究區');
  assert.ok(!books.catalog.some(b => /Skill|技能清單/.test(b.title)), '技能不進圖書館');
  assert.ok(books.catalog.every(b => ['original','research'].includes(b.kind) && b.shelf && b.browse.includes('翻看')));
  const audit = classificationAudit({ plan, books, skillsAudit });
  assert.equal(audit.pass, true, audit.issues.join('；'));
  const vault = plan.zones.find(z => z.id === 'private-vault');
  assert.equal(vault.publicData, false); assert.ok(vault.authorizedRoles.length >= 3);
  const rep = patrolAudit({ plan, books, gym, characters: minds.characters, skillsAudit, publicText: '虛擬工作室' });
  assert.ok(rep.checks.find(c => c.name === '分類分離').pass);
  const html = fs.readFileSync(new URL('../dashboard/open-world.html', import.meta.url), 'utf8');
  assert.match(html, /搜尋翻看/); assert.match(html, /絕密保險區/); assert.match(html, /技能演練場/);
});
test('AI伺服器助理工作區：查分析開會派工量化證據，不是展覽', () => {
  const zone = plan.zones.find(z => z.id === 'ai-server-hall');
  assert.match(zone.name, /助理工作區/); assert.doesNotMatch(zone.name + zone.style, /拆解館/);
  const task = aiServerAssistantTask(teardown, { ep: 9 });
  assert.equal(task.notExhibition, true); assert.equal(task.isNewFloor, false);
  assert.deepEqual(task.steps.map(x => x.step), ['查資料','分析','開會','派工','量化證據']);
  assert.equal(task.steps.at(-1).signal, false);
  assert.equal(teardown.role.includes('不是展覽展示'), true);
});

import experienceConfig from '../dashboard/world/experience-config.json' with { type: 'json' };
import { resolveExperienceConfig, velocityStep, springStep, transitionState, dialoguePresentation, adaptiveQualityV2, fatigueGuard, audioEnvelope, lightingTransition, createEventBus, stateEvolution, experienceAudit, EASINGS } from '../dashboard/world/world-core.mjs';
test('進化批：參數化不寫死，壞參數防呆夾制', () => {
  const cfg = resolveExperienceConfig(experienceConfig);
  assert.equal(cfg.dialogue.enterCells, 2); assert.ok(cfg.dialogue.exitCells > cfg.dialogue.enterCells);
  const bad = resolveExperienceConfig({ dialogue: { enterCells: 3, exitCells: 1 }, quality: { downgradeBelowFps: 50, upgradeAboveFps: 40 }, accessibility: { minTouchPx: 20 } });
  assert.ok(bad.dialogue.exitCells > 3); assert.ok(bad.quality.upgradeAboveFps > 50);
  assert.equal(experienceAudit(cfg).pass, true);
  assert.ok(bad.accessibility.minTouchPx >= 44); assert.equal(experienceAudit(bad).pass, true); // 壞參數被夾制修正，不進引擎
});
test('進化批：物理慣性加速摩擦轉向，斜走不正規化加速，dt封頂', () => {
  let s = { x: 0, y: 0, vx: 0, vy: 0, heading: 0 };
  for (let i = 0; i < 60; i++) s = velocityStep(s, { x: 1, y: 1 }, 1 / 60);
  assert.ok(s.speed <= 4.2 + 1e-9 && s.speed > 2);
  const before = s.speed;
  for (let i = 0; i < 120; i++) s = velocityStep(s, { x: 0, y: 0 }, 1 / 60);
  assert.ok(s.speed < before * 0.2, '鬆手摩擦減速');
  const jump = velocityStep({ x: 0, y: 0, vx: 0, vy: 0, heading: 0 }, { x: 1, y: 0 }, 10);
  assert.ok(Math.abs(jump.x) < 0.1, '卡頓dt封頂不瞬移');
  let sp = { value: 0, velocity: 0 };
  for (let i = 0; i < 180; i++) sp = springStep(sp.value, 10, sp.velocity, 1 / 60);
  assert.ok(Math.abs(sp.value - 10) < 0.05, '彈簧收斂');
});
test('進化批：多階段過渡與對話連續呈現，減動效即時', () => {
  assert.equal(transitionState(0).stage, 'prepare');
  assert.equal(transitionState(210).stage, 'crossfade');
  assert.equal(transitionState(9999).done, true);
  assert.equal(transitionState(0, undefined, { reducedMotion: true }).done, true);
  assert.ok(EASINGS.easeOutCubic(0.5) > 0.5);
  assert.equal(dialoguePresentation(1.5, false).open, true);
  assert.equal(dialoguePresentation(3, true).open, true);
  assert.equal(dialoguePresentation(3, false).open, false);
  assert.ok(dialoguePresentation(2, true).opacity > dialoguePresentation(3.9, true).opacity);
});
test('進化批：效能遲滯不跳動、防疲勞、音效包絡、光影連續', () => {
  assert.equal(adaptiveQualityV2([40, 40], 'high').tier, 'high');
  assert.equal(adaptiveQualityV2([40, 40, 40], 'high').tier, 'medium');
  assert.equal(adaptiveQualityV2([60, 60, 60], 'medium').tier, 'high');
  assert.equal(adaptiveQualityV2([60, 60, 60], 'high', undefined, { saveData: true }).particles, 40);
  assert.equal(fatigueGuard(10, 12).level, 'ok');
  assert.equal(fatigueGuard(50, 12).level, 'soft-break');
  assert.equal(fatigueGuard(100, 23).level, 'rest-now'); assert.equal(fatigueGuard(100, 23).nightDim, true);
  assert.ok(audioEnvelope(0, 1000).gain < audioEnvelope(100, 1000).gain);
  assert.ok(audioEnvelope(100, 1000, undefined, { ducking: true }).gain < audioEnvelope(100, 1000).gain);
  const a = lightingTransition(17.9), b = lightingTransition(18.1);
  assert.ok(Math.abs(a.brightness - b.brightness) < 0.25, '光影不跳變');
});
test('進化批：事件匯流排解耦容錯、狀態連續演化夾制', () => {
  const bus = createEventBus(); let got = 0;
  const off = bus.on('talk', () => got++); bus.on('talk', () => { throw new Error('x'); }); bus.on('*', () => got++);
  const r = bus.emit('talk', {}); assert.equal(r.errors, 1); assert.ok(got >= 2);
  off(); const r2 = bus.emit('talk', {}); assert.ok(r2.delivered >= 1);
  assert.ok(stateEvolution({ energy: 0.5, mood: 0.5 }, 2, 'sleep').energy > 0.5);
  assert.ok(stateEvolution({ energy: 0.1, mood: 0.5 }, 12, 'work').energy >= 0);
});

// ── 全 bug 檢查修復批（2026-12-13）：邊界/NaN/重複/安全/手機 ──────────
import { sanitizeSave, validateWorldData } from '../dashboard/world/world-core.mjs';
test('bug批：NaN/Infinity/null 不進引擎、不拋錯', () => {
  assert.deepEqual(moveBoss({ x: NaN, y: 0 }, NaN, 0, Infinity), { x: 0, y: 0 });
  assert.equal(nextDialogueState(null, { x: 0, y: 0 }, null), null);
  assert.equal(zoneAt({ x: 0, y: 0 }, null), null);
  assert.equal(settleStimulus(null, { id: 'a', amount: NaN }).ledger.totalStimulus, 0);
  assert.ok(Number.isFinite(mileageScore({ activeMinutes: NaN, habitKinds: Infinity })));
  assert.deepEqual(worldToMap({ x: 0, y: 0 }, { minX: 0, maxX: 0, minY: 0, maxY: 0 }, { w: 100, h: 80 }), { x: 50, y: 40 });
  assert.equal(spatialAudio({ x: 0, y: 0 }, { x: 1, y: 0 }, 0).pan, 1);
  assert.deepEqual(roomSync({}, null), {});
  assert.equal(lightingPreset(NaN).name, 'day'); assert.equal(lightingPreset(24).name, 'night');
  assert.equal(antiTemplateAudit([]).pass, false, '空清單不得假裝防模板通過');
  assert.ok(!moodState({}, { workload: 9 }).refuseReason.includes('undefined'));
  assert.ok(thinkLoop(null, {}, null).diaryEntry.length > 0);
  assert.ok(emotionState(null, {}).line.length > 0);
  assert.equal(managerDispatch(null, null, null).assignee, null);
  assert.equal(seasonPreset(NaN).season, '冬'); assert.equal(activityCalendar(NaN).month, 1);
  assert.equal(yearEndParty([]).awards[0].winner, null);
  assert.equal(lifeStage(NaN).stage, '成熟主力');
  assert.ok(lifecycleTick({ id: 'a', name: 'a' }, { years: -100 }).toAge >= 0);
});
test('bug批：金融負股數/零買價、存檔循環參照/未來版本、安全掃描', () => {
  assert.equal(priceLevelAction('停損', 100, -1000).shares, 0);
  assert.equal(quantDeskPipeline([{ code: 'x', buyPrice: 0, shares: -5 }, null]).holdings.length, 0);
  const circ = { a: 1, token: 'x' }; circ.self = circ;
  assert.deepEqual(sanitizeSave(circ), { a: 1, self: null });
  assert.equal({}.polluted, undefined);
  const future = { version: 99, checksum: 'x', data: { x: 1 } };
  assert.equal(parseSave(future, [makeSave({ boss: { x: 1, y: 2 } })]).recoveredFromBackup, true);
  assert.deepEqual(rotateBackups([null, 'a', 'b', 'c'], 'new', 3), ['new', 'a', 'b']);
  assert.equal(securityAudit('Authorization: Bearer abcdefghijklmnopqrstuvwxyz').pass, false);
  assert.equal(accessibilityProfile({ fontScale: NaN }).fontScale, 1);
  assert.equal(adaptiveQuality({ fps: NaN }).tier, 'low');
  assert.equal(retryPlan(-5).attempt, 0); assert.equal(retryPlan(100).giveUp, true);
});
test('bug批：資料完整性（NPC id 不重複、在所屬區內、紅橋合法）', () => {
  const v = validateWorldData({ plan, books, gym });
  assert.equal(v.pass, true, v.issues.join('；'));
  const bad = validateWorldData({ plan: { zones: plan.zones, gymZones: plan.gymZones, bridges: [{ from: 'main-hall', to: 'nope' }],
    npcs: [{ id: 'x', zoneId: 'gym', x: 0, y: 0 }, { id: 'x', zoneId: 'gym', x: 18, y: -5 }] }, books, gym });
  assert.equal(bad.pass, false);
  assert.ok(bad.issues.some((i) => i.includes('NPC id 重複')));
  assert.ok(bad.issues.some((i) => i.includes('不在所屬區域')));
  assert.equal(architectureAudit({ zones: [{ id: 'a' }], bridges: [{ from: 'a', to: 'a' }] }).pass, false);
});
test('bug批：分類顯式 kind 優先、進化參數壞值防呆、事件不重複', () => {
  assert.equal(classifyItem({ kind: 'research', title: 'Skill 研究筆記' }).bucket, 'library-research');
  assert.equal(classifyItem({ kind: 'original', title: 'Skill 原文' }).bucket, 'library-original');
  const cfg = resolveExperienceConfig({ dialogue: { enterCells: NaN, exitCells: 1 }, motion: { maxSpeedCellsPerSec: 'fast' },
    transition: { easing: 'nope' }, accessibility: { minTouchPx: 10 } });
  assert.ok(cfg.dialogue.exitCells > cfg.dialogue.enterCells);
  assert.equal(cfg.motion.maxSpeedCellsPerSec, 4.2);
  assert.equal(cfg.transition.easing, 'easeOutCubic');
  assert.ok(cfg.accessibility.minTouchPx >= 44);
  assert.ok(Number.isFinite(velocityStep({ x: 0, y: 0, vx: NaN, vy: 0, heading: 0 }, { x: 1, y: 0 }).x));
  assert.ok(Number.isFinite(springStep(NaN, 0, 0).value));
  assert.equal(dialoguePresentation(NaN, false).open, false);
  assert.equal(adaptiveQualityV2([NaN, NaN, NaN], 'high').tier, 'high');
  assert.equal(fatigueGuard(NaN, NaN).level, 'ok');
  assert.ok(Number.isFinite(lightingTransition(NaN).brightness));
  assert.equal(stateEvolution({ energy: NaN, mood: undefined }, NaN).energy, 0.8);
  const bus = createEventBus(); let n = 0; bus.on('*', () => n++); bus.on('x', 'not-a-function');
  bus.emit('*'); assert.equal(n, 1, '萬用字元不得重複投遞');
  assert.equal(aiServerTour(teardown, { ep: NaN }).currentEp, 1);
});
