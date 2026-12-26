// 工作室營運四件事（2026-12-14 晚）：四方會議 A→B→C→H、多角色治理監控、秘書派工、AI 創作互動台。
// 規則 dashboard/studio-ops/core.js 和瀏覽器同一份，用 vm 載入測；場地位置讀 dashboard/world/zoning.js。
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const src = f => fs.readFileSync(fileURLToPath(new URL(f, import.meta.url)), 'utf8');
const ctx = { window: {} };
for (const f of ['../dashboard/world/zoning.js', '../dashboard/ai-server/core/stations.js', '../dashboard/studio-ops/core.js', '../dashboard/yuyu-office/core/life-core.js']) vm.runInNewContext(src(f), ctx);
const Z = ctx.window.YUYU_ZONING, K = ctx.window.AI_SERVER_CORE, Q = ctx.window.STUDIO_OPS_CORE, LC = ctx.window.LIFE_CORE;
const teardown = JSON.parse(src('../dashboard/ai-server/teardown-1-14.json')), power = JSON.parse(src('../dashboard/ai-server/power-s2.json'));
const J = x => JSON.parse(JSON.stringify(x));
const NOW = '2026-12-14T12:00:00.000Z';

test('studio-ops: 三個新場地分在三個不同樓層、都在既有房間、站位面向設備；四方會議沿用 2F 白板不另蓋', () => {
  const V = Z.ops.venues.filter(v => v.batch === 6); assert.deepEqual(J(V.map(v => v.id)), ['secretary', 'gov', 'create']);
  assert.equal(new Set(V.map(v => v.floor)).size, 3);
  const s = src('../dashboard/office3d.js');
  for (const v of V) {
    assert.match(s, new RegExp(`id: '${v.room}'`), `${v.id} 的房間 ${v.room} 存在`);
    const d = Math.hypot(v.anchor.x - v.stand.x, v.anchor.z - v.stand.z); assert.ok(d > 0.9 && d < 1.6);
    assert.ok(Math.hypot(v.stand.x + Math.sin(v.stand.h) * d - v.anchor.x, v.stand.z + Math.cos(v.stand.h) * d - v.anchor.z) < 0.05, `${v.id} 站位面向設備`);
    assert.ok(Q.SOURCES.some(x => x.id === v.link), `${v.id} 有來源狀態`);
  }
  assert.ok(Z.aiServer.work.some(w => w.id === 'meet' && w.floor === '2F'), '四方會議用既有 2F 白板');
  const feats = Z.homes.map(h => h.feature); assert.equal(new Set(feats).size, feats.length, '一個功能一個家');
  ['多角色治理監控室', 'AI 創作互動台', '秘書派工台'].forEach(f => assert.ok(feats.includes(f)));
  // 電力沿用既有分區，不重蓋
  assert.equal(Z.power.stations.length, 4); assert.ok(!V.some(v => /電|power/.test(v.id + v.name)));
});

test('studio-ops: 來源讀不到的標卡關，不編造；Ruflo 只讀公開說明', () => {
  const st = Object.fromEntries(Q.SOURCES.map(s => [s.id, s.status]));
  assert.equal(st['learn-invest'], '卡關'); assert.equal(st['ken-quad'], '卡關'); assert.equal(st['creative-ig'], '卡關'); assert.equal(st.ruflo, '公開說明已讀');
  Q.SOURCES.forEach(s => assert.ok(s.note && s.used, s.id));
});

test('studio-ops: 四方會議 A 建模→B 反證→C 稽核自動跑、H 等老闆；紀錄鏈可驗、改一個字就抓到', () => {
  const t = Q.topicFromEpisode(K.stationCard(teardown, 5), teardown.episodes);
  const m = Q.quadMeeting(t, { now: NOW, id: 'QM-T1' });
  assert.deepEqual(J(m.stages.map(s => s.key)), ['A', 'B', 'C']); assert.equal(m.status, '等 H 決策'); assert.equal(m.signal, false);
  assert.deepEqual(J(m.seats.map(s => s.by)), ['秤島匠', '驗墨師', '對跡師', '大掌錨']);
  assert.ok(m.stages[1].counters.length >= 2 && m.stages[2].checks.length === 5, '四項＋機制四步');
  assert.equal(Q.verifyChain(m).ok, true);
  const d = Q.decide(m, 'adopt', { now: NOW }); assert.equal(d.ok, true); assert.equal(d.rec.stages.length, 4); assert.equal(d.rec.stages[3].by, '大掌錨'); assert.equal(Q.verifyChain(d.rec).length, 4);
  assert.equal(Q.decide(d.rec, 'reject').ok, false, '決定過不能再決定');
  const bad = J(d.rec); bad.stages[1].counters[0] = '改過'; assert.deepEqual(J(Q.verifyChain(bad)), { ok: false, broken: 1 });
  // 電力議題：待核對條數進稽核
  const p = Q.quadMeeting(Q.topicFromPower(K.powerCard(power, 'grid')), { now: NOW });
  assert.match(p.stages[2].checks[0].note, /待核對/); assert.equal(p.kind, 'power');
});

test('studio-ops: 稽核不通過時 H 不能採納（治理關卡）', () => {
  assert.deepEqual(J(Q.allowedDecisions('不通過')), ['hold', 'reject']);
  const m = Q.quadMeeting(Q.topicFromEpisode(K.stationCard(teardown, 2), teardown.episodes), { now: NOW });
  const forced = { ...J(m), allowed: Q.allowedDecisions('不通過') };
  assert.equal(Q.decide(forced, 'adopt').ok, false); assert.equal(Q.decide(forced, 'hold').ok, true);
});

test('studio-ops: 秘書派工依內容派到對的場地、到期提醒、交接一定要寫下一步、紀錄鏈', () => {
  let s = Q.emptyOps();
  const cases = [['幫我查儲能電池的併網容量', '巡脈人', 'power'], ['CoWoS 封裝產能', '引覽客', 'hub'], ['下週開會反證一下', '引航令', 'meet'], ['畫一張分鏡', '彩圖師', 'create'], ['畫一張電從哪裡來的海報', '彩圖師', 'create'], ['這檔股票的估值', '秤島匠', 'quant'], ['隨便聊聊', '引航令', 'gov']];
  for (const [txt, owner, go] of cases) { const r = Q.intake(s, txt, { now: NOW, dueMin: 10 }); s = r.state; assert.equal(r.task.owner, owner, txt); assert.equal(r.task.go, go, txt); }
  assert.equal(Q.intake(s, '   ').task, null);
  const rem = Q.reminders(s, '2026-12-14T12:20:00.000Z'); assert.equal(rem.length, 7); assert.equal(rem[0].level, '逾期');
  assert.equal(Q.reminders(s, '2026-12-14T11:00:00.000Z').length, 0);
  assert.equal(Q.handoff(s, 'S-001', '秤島匠', { next: '' }).ok, false);
  s = Q.handoff(s, 'S-001', '秤島匠', { now: NOW, done: '查到 2025 目標', next: '算輔助服務收入' }).state;
  assert.equal(s.inbox[0].owner, '秤島匠'); assert.equal(s.inbox[0].handoffs[0].from, '巡脈人'); assert.equal(s.inbox[0].handoffs[0].blocker, '無');
  s = Q.complete(s, 'S-002', { now: NOW }).state; assert.equal(Q.reminders(s, '2026-12-14T12:20:00.000Z').length, 6);
  const back = Q.unpack(LC, Q.pack(LC, s, NOW)).data; assert.equal(back.inbox.length, 7); assert.equal(back.log.length, s.log.length);
  const g = Q.governance({ tasks: [], evidence: [], meetings: [] }, back, NOW); assert.ok(g.gates.find(x => x.name === '紀錄鏈').ok);
  const tam = J(back); tam.log[1].text = '改過'; assert.ok(Q.governance(null, tam, NOW).alerts.some(a => /派工紀錄鏈/.test(a.text)));
});

test('studio-ops: 治理監控看得到角色層級、狀態、關卡、告警；違規會亮紅燈', () => {
  const m = Q.quadMeeting(Q.topicFromEpisode(K.stationCard(teardown, 9), teardown.episodes), { now: NOW });
  let g = Q.governance({ tasks: [], evidence: [{ title: 'x', signal: false, pending: 2 }], meetings: [m] }, Q.emptyOps(), NOW);
  assert.deepEqual(J([...new Set(g.roles.map(r => r.tier))]), ['執行層', '決策層', '協調層']);
  assert.equal(g.roles.find(r => r.name === '大掌錨').status, '工作中', '有會議等老闆決策');
  assert.equal(g.health, '黃'); assert.ok(g.alerts.some(a => /等老闆決策/.test(a.text))); assert.equal(g.rules.length, 6);
  const cheat = J(Q.decide({ ...J(m), allowed: ['adopt'] }, 'adopt', { now: NOW }).rec); cheat.stages[2].verdict = '不通過';
  g = Q.governance({ evidence: [{ title: 'y', signal: true }], meetings: [cheat] }, Q.emptyOps(), NOW);
  assert.equal(g.health, '紅'); assert.ok(g.gates.some(x => !x.ok));
  let s = Q.addGov(Q.emptyOps(), g); assert.equal(s.gov.length, 1); assert.equal(s.gov[0].health, '紅');
});

test('studio-ops: 創作台自己下標題就能生成、同設定同一張、換種子換構圖、存作品不重複', () => {
  assert.equal(Q.compose({ title: '' }), null);
  const a = Q.compose({ title: '電從哪裡來', palette: '霓虹夜', layout: '拼貼海報', seed: 1, motifs: ['⚡', 'GPU'] });
  const b = Q.compose({ title: '電從哪裡來', palette: '霓虹夜', layout: '拼貼海報', seed: 1, motifs: ['⚡', 'GPU'] });
  const c = Q.compose({ title: '電從哪裡來', palette: '霓虹夜', layout: '拼貼海報', seed: 2, motifs: ['⚡', 'GPU'] });
  assert.equal(a.sig, b.sig); assert.notEqual(a.sig, c.sig);
  assert.equal(a.shapes[a.shapes.length - 1].type, 'title', '標題畫在最上層不被蓋住');
  const sb = Q.compose({ title: '機櫃拆解', layout: '四格分鏡' }); assert.deepEqual(J(sb.shapes.filter(x => x.type === 'panel').map(x => x.cam)), ['推近', '橫移', '仰角', '拉遠']);
  assert.equal(Q.compose({ title: '機櫃拆解', layout: '四格分鏡', motifs: ['⚡', 'GPU'] }).shapes.filter(x => x.type === 'text').length, 4, '分鏡每格都放使用者的小圖案');
  let s = Q.saveCreation(Q.emptyOps(), a, { now: NOW }); s = Q.saveCreation(s, b, { now: NOW }); s = Q.saveCreation(s, c, { now: NOW });
  assert.equal(s.creations.length, 2); assert.equal(Q.unpack(LC, Q.pack(LC, s, NOW)).data.creations.length, 2);
});

test('studio-ops: 頁面載入順序、開放世界接上、2F 白板改成四方會議', () => {
  const html = src('../dashboard/office3d.html').replace(/(\.js)\?v=[^"]+/g, '$1'), i = f => html.indexOf(`src="${f}"`);
  assert.ok(i('studio-ops/core.js') > i('realism/ai-server.js') && i('realism/studio-ops.js') > i('studio-ops/core.js') && i('realism/studio-ops.js') < i('office3d.js'));
  const mod = src('../dashboard/realism/studio-ops.js'); assert.match(mod, /window\.STUDIO_OPS = /); assert.match(mod, /buildSecretary/); assert.match(mod, /buildGov/); assert.match(mod, /buildArt/);
  const ais = src('../dashboard/realism/ai-server.js'); assert.match(ais, /quadMeeting/); assert.match(ais, /Q\.decide\(/); assert.match(ais, /verifyChain/);
});
