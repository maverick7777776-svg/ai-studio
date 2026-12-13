// 整合批：#114 生命／感情／思考／金融／AI 伺服器助理引擎併入 #118 大樓版。
// 瀏覽器用的同一份 dashboard/yuyu-office/core/life-core.js，用 vm 載入測；
// 資料用併入的 character-minds／finance-office／teardown-1-14／plan 真檔。
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(fileURLToPath(new URL('../dashboard/yuyu-office/core/life-core.js', import.meta.url)), 'utf8'), ctx);
const L = ctx.window.LIFE_CORE;
const read = f => JSON.parse(fs.readFileSync(fileURLToPath(new URL(f, import.meta.url)), 'utf8'));
const minds = read('../dashboard/world/character-minds.json');
const teardown = read('../dashboard/ai-server/teardown-1-14.json');
const finance = read('../dashboard/finance/finance-office.json');
const plan = read('../dashboard/world/plan.json');

test('life: 100 位角色思考資料完整、不撞模板', () => {
  assert.equal(minds.count, 100);
  assert.equal(minds.characters.length, 100);
  const audit = L.antiTemplateAudit(minds.characters);
  assert.equal(audit.pass, true);
  assert.equal(audit.maxDupRate, 0);
  for (const c of minds.characters) {
    assert.ok(c.personality && c.catchphrase && c.skills.length && c.duties.length, c.id);
  }
});

test('life: 思考迴路、心情、感情、關係都有理由不是寫死台詞', () => {
  const c = minds.characters[0];
  const think = L.thinkLoop(c, { topic: '整合驗收' }, { diary: [], lessons: [] });
  assert.ok(think.options.length >= 3 && think.chosen && think.diaryEntry);
  assert.equal(L.moodState(c, { hour: 10 }).refuse, false);
  assert.equal(L.moodState(null, { hour: NaN }).refuseReason, null);
  const emo = L.emotionState(c, { kind: 'praise' });
  assert.ok(emo.line.includes(c.name) && emo.diaryEntry);
  const bond = L.relationshipBond(c, minds.characters[1], { kind: 'help' });
  assert.ok(Number.isFinite(bond.bond ?? bond.delta ?? bond.score ?? 0));
});

test('life: 會議、季節、尾牙、生命週期自動運轉', () => {
  const meeting = L.runMeeting(minds.characters.slice(0, 5), '新方案');
  assert.equal(meeting.attendees.length, 5);
  assert.ok(meeting.proposals.length && meeting.decision && meeting.minutes.includes('不同意見保留'));
  assert.equal(L.seasonPreset(12).season, '冬');
  assert.ok(L.activityCalendar(12).events.includes('尾牙'));
  const party = L.yearEndParty(minds.characters.slice(0, 10));
  assert.ok(party.program.includes('老闆上台講話') && party.lotteryWinners.length);
  assert.equal(L.yearEndParty([]).lotteryWinners.length, 0);
  assert.ok(L.lifeStage(30).stage && L.lifeStage(NaN).stage);
});

test('finance: 價格關卡有明確動作、六策略專屬、不自動下單不放私人庫存', () => {
  const stop = L.priceLevelAction('停損', 88, 2000);
  assert.equal(stop.action, '停損全出'); assert.equal(stop.shares, 2000); assert.equal(stop.provisional, true);
  assert.equal(L.priceLevelAction('停損', 100, -1000).shares, 0);
  assert.equal(L.priceLevelAction('支撐', 100, 1000).action, '續抱持有');
  const pipe = L.quantDeskPipeline([{ code: '2330', buyPrice: 100, shares: 1000 }], {});
  assert.equal(pipe.realOrder, false); assert.equal(pipe.publicInventory, false);
  assert.equal(pipe.strategies.length, 6);
  assert.ok(pipe.strategies.every(s => s.ownScreen));
  assert.equal(finance.realOrder, false); assert.equal(finance.publicInventory, false);
});

test('ai-server: 14 站原文鎖定、106 家供應鏈計數、助理工作台不是新樓層', () => {
  const tour = L.aiServerTour(teardown, { ep: 1 });
  assert.equal(tour.total, 14);
  assert.ok(tour.stations.every(s => s.lockedOriginal));
  const sup = L.supplierMapSummary(teardown);
  assert.equal(sup.total, 106);
  assert.deepEqual(sup.segments.map(s => s.count), [34, 44, 28]);
  assert.equal(sup.notInvestmentAdvice, true);
  const task = L.aiServerAssistantTask(teardown, { ep: 3, question: '瓶頸' });
  assert.equal(task.isNewFloor, false); assert.equal(task.notExhibition, true);
  assert.ok(task.steps.length >= 4);
});

test('life: 分類分開、存檔安全、建築巡檢通過', () => {
  assert.equal(L.classifyItem({ title: 'Skill 課程', kind: 'research' }).bucket, 'library-research');
  assert.equal(L.classifyItem({ title: '原集', kind: 'original' }).bucket, 'library-original');
  const saved = L.makeSave({ a: 1, __proto__: { x: 1 } });
  const parsed = L.parseSave(JSON.stringify(saved));
  assert.equal(parsed.ok, true); assert.equal(parsed.data.a, 1);
  const arch = L.architectureAudit(plan);
  assert.equal(arch.pass, true); assert.deepEqual(arch.unreachable, []);
});

test('integration: experience/life 引擎接進大樓頁面與移動手感路徑', () => {
  const html = fs.readFileSync(fileURLToPath(new URL('../dashboard/office3d.html', import.meta.url)), 'utf8');
  const ow = fs.readFileSync(fileURLToPath(new URL('../dashboard/openworld.js', import.meta.url)), 'utf8');
  assert.ok(html.indexOf('experience-core.js') < html.indexOf('openworld.js'));
  assert.ok(html.indexOf('life-core.js') < html.indexOf('openworld.js'));
  assert.match(ow, /EC\.velocityStep\(S\.vel/);
  assert.match(ow, /EC\.dialoguePresentation\(dd, true, expCfg\)/);
  assert.match(ow, /reduceMotion\.matches/);   // 減動效不滑行
});
