// AI 伺服器 1–14 集助理工作區・第一批（2026-12-14）：分區單一來源、站點規則、存檔讀回、開放世界掛勾。
// 分區 dashboard/world/zoning.js、規則 dashboard/ai-server/core/stations.js 都是瀏覽器用的同一份，用 vm 載入測；
// 房間清單直接從主樓 dashboard/office3d.js 的 FLOORS 讀，不另抄一份。
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const path = f => fileURLToPath(new URL(f, import.meta.url));
const src = f => fs.readFileSync(path(f), 'utf8');
const ctx = { window: {} };
for (const f of ['../dashboard/world/zoning.js', '../dashboard/world/districts.js', '../dashboard/ai-server/core/stations.js', '../dashboard/yuyu-office/core/life-core.js', '../dashboard/yuyu-office/core/world-core.js']) vm.runInNewContext(src(f), ctx);
const DW = ctx.window.YUYU_DISTRICTS, Z = ctx.window.YUYU_ZONING, K = ctx.window.AI_SERVER_CORE, LC = ctx.window.LIFE_CORE, WC = ctx.window.WORLD_CORE;
const teardown = JSON.parse(src('../dashboard/ai-server/teardown-1-14.json'));
const J = x => JSON.parse(JSON.stringify(x));   // vm 另一個執行環境的陣列，比對前先轉成這邊的

// 主樓房間：office3d.js FLOORS 區塊裡的 tag 與 room id、x 範圍、前後排
function mainRooms() {
  const s = src('../dashboard/office3d.js'), a = s.indexOf('const FLOORS = ['), b = s.indexOf('const GF = FLOORS');
  const block = s.slice(a, b), out = []; let tag = null;
  const EXL = 13.5, ROWZ = 10.4, CORR = 1.8;
  for (const line of block.split('\n')) {
    const t = /tag: '([^']+)'/.exec(line); if (t) tag = t[1];
    const r = /\{ id: '([^']+)', name: '[^']*',.*?row: '(back|front)', x: \[(-?[\d.]+|EXL), (-?[\d.]+|EXL)\]/.exec(line);
    if (r && tag) { const x0 = r[3] === 'EXL' ? EXL : +r[3], x1 = r[4] === 'EXL' ? EXL : +r[4], back = r[2] === 'back';
      out.push({ floor: tag, room: r[1], x0, x1, z0: back ? -ROWZ : CORR, z1: back ? -CORR : ROWZ }); }
  }
  return out;
}
const ROOMS = mainRooms();

test('ai-server: 主樓房間讀得到（12 個樓面、含 3F 分析區與 4F AI 開發區）', () => {
  assert.deepEqual([...new Set(ROOMS.map(r => r.floor))], J(Z.floors));
  assert.ok(ROOMS.some(r => r.floor === '3F' && r.room === 'intel'));
  assert.ok(ROOMS.some(r => r.floor === '4F' && r.room === 'rnd'));
});

test('ai-server: 分區表一集一站、都在既有房間、每層不超過 5 站、一個功能一個家', () => {
  const v = K.validateZoning(Z, teardown, ROOMS);
  assert.deepEqual(J(v.issues), []);
  assert.ok(Math.max(...Object.values(v.perFloor)) <= 5, '每層／每個園區分塊最多 5 站');
  // 開放世界 Z3（12/15 老闆批准 #136）：總台與 14 站搬進 AI 伺服器園區，原位置記 movedFrom
  assert.equal(Z.aiServer.hub.district, 'ai'); assert.equal(Z.aiServer.hub.movedFrom.floor, '3F'); assert.equal(Z.aiServer.hub.movedFrom.room, 'intel');
  assert.ok(Z.aiServer.stations.every(s => s.district === 'ai' && s.movedFrom && s.movedFrom.floor));
  // 不新增樓層
  assert.ok(!Z.floors.includes('10F') && !Z.floors.includes('11F'));
});

test('ai-server: 依產業鏈上中下游分層（原本上游 2F、中游 4F、下游 B2＋RF；Z3 起在園區的實作教室／主館／機電棟＋電網）', () => {
  const st = ep => Z.aiServer.stations.find(s => s.ep === ep), from = ep => st(ep).movedFrom.floor, zone = ep => st(ep).zone;
  [2, 3, 4, 5, 6].forEach(ep => { assert.equal(from(ep), '2F', `第 ${ep} 集`); assert.equal(zone(ep), 'workshop'); });
  [1, 7, 8, 13, 14].forEach(ep => { assert.equal(from(ep), '4F', `第 ${ep} 集`); assert.equal(zone(ep), 'main'); });
  [9, 10, 11].forEach(ep => { assert.equal(from(ep), 'B2', `第 ${ep} 集`); assert.equal(zone(ep), 'mech'); });
  assert.equal(from(12), 'RF'); assert.equal(zone(12), 'grid');
  assert.deepEqual(J(Z.aiServer.segments), { upstream: '實作教室', midstream: '主館', downstream: '機電棟＋電網' });
});

test('ai-server: 第一批站點與總台在園區自己的分塊內、站位離工作台近、彼此不重疊', () => {
  const b1 = Z.aiServer.stations.filter(s => s.batch === 1);
  assert.deepEqual(J(b1.map(s => s.ep)), [1, 7, 8]);
  const ai = DW.DISTRICTS.find(d => d.id === 'ai'), inside = (zone, p, m = 0.3) => { const r = ai.zones.find(q => q.id === zone).rect; return p.x > r[0] + m && p.x < r[1] - m && p.z > r[2] + m && p.z < r[3] - m; };
  for (const s of [...b1, { ep: 'hub', ...Z.aiServer.hub }]) {
    assert.ok(inside(s.zone, s.anchor, 0.05), `${s.ep} 工作台在 ${s.zone} 分塊內`);
    assert.ok(inside(s.zone, s.stand), `${s.ep} 站位在分塊內`);
    assert.ok(Math.hypot(s.anchor.x - s.stand.x, s.anchor.z - s.stand.z) < 2.6, `${s.ep} 站位離工作台 2.6 m 內`);
  }
  for (let i = 0; i < b1.length; i++) for (let j = i + 1; j < b1.length; j++)
    assert.ok(Math.hypot(b1[i].anchor.x - b1[j].anchor.x, b1[i].anchor.z - b1[j].anchor.z) > 1.5, '工作台之間留走道');
});

test('ai-server: 研究卡 14 集都有、上一站下一站照原順序、量化證據不是訊號', () => {
  for (let ep = 1; ep <= 14; ep++) {
    const c = K.stationCard(teardown, ep);
    assert.equal(c.ep, ep); assert.ok(c.summary && c.bottleneck && c.moneyFlow, `第 ${ep} 集內容`);
    assert.equal(c.prevEp, ep > 1 ? ep - 1 : null); assert.equal(c.nextEp, ep < 14 ? ep + 1 : null);
    assert.equal(c.evidence.signal, false); assert.equal(c.original.locked, true);
    assert.equal(c.title, teardown.original.order[ep - 1]);
  }
  assert.equal(K.stationCard(teardown, 99), null);
});

test('ai-server: 拆解程度 0 全收、1 全開，越拉越開、外層先開', () => {
  const at = v => K.stationCard(teardown, 1, v).layers.map(l => l.open);
  assert.ok(at(0).every(o => o === 0)); assert.ok(at(1).every(o => o === 1));
  let prev = at(0);
  for (let v = 0.1; v <= 1.001; v += 0.1) { const cur = at(v); cur.forEach((o, i) => assert.ok(o >= prev[i] - 1e-9)); prev = cur; }
  const mid = at(0.4); assert.ok(mid[0] >= mid[mid.length - 1]);
  assert.equal(K.stationCard(teardown, 1, 5).explode, 1); assert.equal(K.stationCard(teardown, 1, -1).explode, 0);
});

test('ai-server: 106 家地圖只用來源數字與具名公司，不編造名單', () => {
  const m = K.supplierMapView(teardown);
  assert.equal(m.total, 106); assert.equal(m.declared, 106); assert.equal(m.invented, 0);
  assert.deepEqual(J(m.segments.map(s => s.count)), [34, 44, 28]);
  assert.deepEqual(J(m.named), teardown.supplierMap.namedInSource);
  assert.equal(m.pending, 106 - m.named.length);
  assert.ok(!('companies' in m) && !('list' in m));
});

test('ai-server: 四條流每條都指到真的站與樓層', () => {
  const f = K.flowsOverview(Z, teardown);
  assert.deepEqual(J(f.map(x => x.id)), ['data', 'power', 'heat', 'money']);
  f.forEach(x => x.stations.forEach(s => { assert.ok(s.title, `${x.name} 第 ${s.ep} 集有標題`); assert.ok(Z.floors.includes(s.floor)); }));
  assert.equal(f.find(x => x.id === 'money').stations.length, 14);
  assert.deepEqual(J(K.flowIds('資料＋電＋熱').sort()), ['data', 'heat', 'power']);
});

test('ai-server: 派工單與證據卡存檔讀回一致、壞檔退備份、同一集證據不重複', () => {
  let s = K.emptyState();
  s = K.addTask(s, teardown, 1, { now: '2026-12-14T16:00:00+08:00' });
  s = K.addTask(s, teardown, 7, { question: '網路瓶頸在交換器還是光模組？' });
  s = K.addEvidence(s, teardown, 1); s = K.addEvidence(s, teardown, 1); s = K.markVisited(s, 8); s = K.markVisited(s, 1); s = K.markVisited(s, 8);
  assert.equal(s.tasks.length, 2); assert.equal(s.evidence.length, 1); assert.deepEqual(J(s.visited), [1, 8]);
  assert.deepEqual(J(s.tasks[0].steps.map(x => x.step)), ['查資料', '分析', '開會', '派工', '量化證據']);
  assert.ok(s.tasks.every(t => t.steps[4].signal === false)); assert.equal(s.tasks[1].question, '網路瓶頸在交換器還是光模組？');
  const raw = K.pack(LC, s, '2026-12-14T16:00:00+08:00'), back = K.unpack(LC, raw);
  assert.equal(back.ok, true); assert.deepEqual(JSON.parse(JSON.stringify(back.data)), JSON.parse(JSON.stringify(s)));
  const broken = raw.replace('"T01-001"', '"T01-00X"'), rec = K.unpack(LC, broken, [raw]);
  assert.equal(rec.ok, true); assert.equal(rec.recovered, true); assert.equal(rec.data.tasks[0].id, 'T01-001');
  assert.equal(K.unpack(LC, '{壞掉').ok, false); assert.equal(K.unpack(LC, null).data.tasks.length, 0);
});

test('ai-server: 巡站動線（同層走、差一兩層走樓梯、跨三層以上或上屋頂搭電梯）', () => {
  assert.equal(K.legHow(Z.floors, '3F', '4F'), 'stairs'); assert.equal(K.legHow(Z.floors, '4F', '2F'), 'stairs');
  assert.equal(K.legHow(Z.floors, '4F', 'B2'), 'lift'); assert.equal(K.legHow(Z.floors, 'B2', 'RF'), 'lift');
  assert.equal(K.legHow(Z.floors, '4F', '4F'), 'walk'); assert.equal(K.legHow(Z.floors, '9F', 'RF'), 'lift');
  const legs = K.tourLegs(Z, K.stationPlan(Z, teardown), '3F');
  assert.equal(legs.length, 14); assert.deepEqual(J(legs.map(l => l.ep)), [...Array(14)].map((_, i) => i + 1));
  assert.ok(legs.every(l => l.how !== 'unknown'));
  // Z3 起 14 站都在園區（1F 平面）：從 3F 出發第一段下樓，之後全程用走的
  assert.deepEqual(J(legs.filter(l => l.how === 'walk').map(l => l.ep)), [...Array(13)].map((_, i) => i + 2));
});

test('ai-server: 自己走過去沿路徑點走、每格不超過步行速度、會走到終點', () => {
  const pts = [{ x: 1, z: 0 }, { x: 1, z: 2 }];
  let p = { x: 0, z: 0 }, rest = pts, n = 0;
  while (rest.length && n++ < 200) { const r = WC.pathStep(p, rest, 1 / 60); assert.ok(Math.hypot(r.dx, r.dz) <= WC.SPEED.walk / 60 + 1e-9); p = { x: p.x + r.dx, z: p.z + r.dz }; rest = r.rest; }
  assert.ok(Math.hypot(p.x - 1, p.z - 2) < 1e-6); assert.ok(n < 100);
  // 120Hz 和 60Hz 走一樣快
  const a = WC.pathStep({ x: 0, z: 0 }, [{ x: 10, z: 0 }], 1 / 60), b = WC.pathStep({ x: 0, z: 0 }, [{ x: 10, z: 0 }], 1 / 120);
  assert.ok(Math.abs(a.dx - 2 * b.dx) < 1e-9);
});

test('ai-server: 主樓頁面載入順序與開放世界掛勾', () => {
  const html = src('../dashboard/office3d.html').replace(/(\.js)\?v=[^"]+/g, '$1'), i = f => html.indexOf(`src="${f}"`);
  assert.ok(i('world/zoning.js') > 0 && i('ai-server/core/stations.js') > i('world/zoning.js') && i('realism/ai-server.js') > i('ai-server/core/stations.js'));
  assert.ok(i('realism/ai-server.js') < i('office3d.js'), '寫實模組要在主程式之前註冊');
  assert.ok(i('realism/index.js') < i('realism/ai-server.js'));
  const ow = src('../dashboard/openworld.js');
  assert.match(ow, /window\.AI_SERVER/); assert.match(ow, /\[window\.AI_SERVER, window\.STUDIO_OPS\]/); assert.match(ow, /M\.near\(fi, p\.x, p\.z\)/); assert.match(ow, /\(n\.mod \|\| window\.AI_SERVER\)\.open\(n\.id\)/); assert.match(ow, /goTo: \(fi, x, z, h, cb\)/);
  const mod = src('../dashboard/realism/ai-server.js');
  assert.match(mod, /teardown-1-14\.json/); assert.doesNotMatch(mod, /台積電|鴻海|緯創|川湖/, '公司名只從資料來，不寫死在畫面程式');
});

test('ai-server: 第二季電力四站分散、來源讀不到就標卡關', () => {
  const P = Z.power;
  assert.deepEqual(J(P.stations.map(s => s.topic)), ['發電', '輸配電', '機房旁儲能', '燃料電池']);
  assert.ok(P.stations.every(s => s.district === 'power') || new Set(P.stations.map(s => s.floor)).size >= 3, 'Z2 起四站在電力公園；之前分三層以上');
  assert.equal(P.source.status, '卡關'); assert.equal(P.source.recap.status, '卡關'); assert.equal(P.source.paid, '跳過');
  assert.ok(P.stations.every(s => s.why));
  // 和 AI 伺服器站合起來，每層仍不超過 5 站
  const per = {}; [...Z.aiServer.stations, ...P.stations].forEach(s => { const k = s.district ? s.district + '/' + (s.zone || '') : s.floor; per[k] = (per[k] || 0) + 1; });   // Z2 起電力四站在電力公園、Z3 起 AI 站在園區，按區（分塊）算
  assert.ok(Math.max(...Object.values(per)) <= 5, JSON.stringify(per));
});

// ---------- 第 2–5 批（2026-12-14 晚：老闆確認電力分區後一路蓋完） ----------
const power = JSON.parse(src('../dashboard/ai-server/power-s2.json'));
const allSpots = () => [
  ...Z.aiServer.stations.map(s => ({ id: 'ep' + s.ep, ...s })),
  ...Z.aiServer.work.filter(w => w.anchor).map(w => ({ ...w, id: w.id })),
  ...Z.power.stations.map(s => ({ ...s, id: 'p-' + s.id })),
];

test('ai-server: 第 2–5 批每站都有位置與站位；室內在自己的房間、戶外在大樓外的 1F 基地', () => {
  const inside = (f, room, p, m) => { const r = ROOMS.find(q => q.floor === f && q.room === room); return !!r && p.x > r.x0 + m && p.x < r.x1 - m && p.z > r.z0 + m && p.z < r.z1 - m; };
  for (const s of allSpots()) {
    assert.ok(s.anchor && s.stand, `${s.id} 要有 anchor 與 stand`);
    assert.ok(Number.isFinite(s.stand.h), `${s.id} 站位要有面向`);
    if (s.outdoor) { assert.equal(s.floor, '1F'); assert.ok(Math.abs(s.anchor.x) > 17.3 || Math.abs(s.anchor.z) > 11.3, `${s.id} 戶外設備在大樓外`); }
    else { assert.ok(inside(s.floor, s.room, s.anchor, 0.05), `${s.id} 設備在 ${s.floor}/${s.room} 內`); assert.ok(inside(s.floor, s.room, s.stand, 0.25), `${s.id} 站位在房間內`); }
    const d = Math.hypot(s.anchor.x - s.stand.x, s.anchor.z - s.stand.z);
    assert.ok(d > 0.9 && d < 2.4, `${s.id} 站位離設備 ${d.toFixed(2)} m`);
    // 面向設備：站位朝 h 方向走 d 公尺會到設備
    const fx = s.stand.x + Math.sin(s.stand.h) * d, fz = s.stand.z + Math.cos(s.stand.h) * d;
    assert.ok(Math.hypot(fx - s.anchor.x, fz - s.anchor.z) < 0.05, `${s.id} 站位面向設備`);
  }
});

test('ai-server: 同一層的設備彼此留走道、別人的站位不會壓在設備上', () => {
  const L = allSpots();
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    const a = L[i], b = L[j]; if (a.floor !== b.floor) continue;
    assert.ok(Math.hypot(a.anchor.x - b.anchor.x, a.anchor.z - b.anchor.z) >= 1.25, `${a.id}↔${b.id} 太近`);
    assert.ok(Math.hypot(a.stand.x - b.anchor.x, a.stand.z - b.anchor.z) >= 0.9, `${a.id} 的站位壓到 ${b.id}`);
    assert.ok(Math.hypot(b.stand.x - a.anchor.x, b.stand.z - a.anchor.z) >= 0.9, `${b.id} 的站位壓到 ${a.id}`);
  }
});

test('ai-server: 電力研究卡每條數字都有出處、沒核對的標待核對、證據不是訊號', () => {
  assert.equal(power.source.status, '卡關'); assert.equal(power.source.paid, '跳過'); assert.match(power.source.rule, /只學方法/);
  assert.deepEqual(J(power.topics.map(t => t.id)), J(Z.power.stations.map(s => s.id)), '研究卡和分區同一組四站、同順序');
  for (const t of power.topics) {
    assert.ok(t.sources.length >= 1 && t.sources.every(x => /^https:\/\//.test(x.url) && x.name), `${t.id} 出處要有名稱與 https 連結`);
    assert.ok(t.facts.length >= 2 && t.facts.every(f => Number.isInteger(f.src) && t.sources[f.src]), `${t.id} 每條數字對得到出處`);
    assert.equal(t.quantEvidence.signal, false); assert.ok(t.layers.length >= 3 && t.bottleneck && t.moneyFlow && t.how);
    const c = K.powerCard(power, t.id, 1);
    assert.equal(c.evidence.signal, false); assert.ok(c.layers.every(l => l.open > 0.99));
    assert.ok(c.facts.every(f => f.source !== '來源缺'));
  }
  const ids = power.topics.map(t => t.id);
  assert.equal(K.powerCard(power, ids[0]).prevId, null); assert.equal(K.powerCard(power, ids[0]).nextId, ids[1]); assert.equal(K.powerCard(power, ids[3]).nextId, null);
  assert.equal(K.powerCard(power, 'nope'), null);
  assert.deepEqual(J(K.powerPlan(Z, power).map(p => p.hasCard)), [true, true, true, true]);
});

test('ai-server: 電力站派工單與證據卡、會議紀錄、證據桌存檔讀回一致', () => {
  let s = K.emptyState();
  s = K.addPowerTask(s, power, 'grid', { now: '2026-12-14T20:00:00+08:00' });
  assert.equal(s.tasks.length, 1); assert.equal(s.tasks[0].steps.length, 5); assert.equal(s.tasks[0].steps[4].signal, false); assert.match(s.tasks[0].id, /^P-grid-/);
  s = K.addPowerEvidence(s, power, 'grid'); s = K.addPowerEvidence(s, power, 'grid'); s = K.addEvidence(s, teardown, 9);
  assert.equal(s.evidence.length, 2, '同一站證據不重複');
  s = K.markPowerVisited(s, 'grid'); s = K.markPowerVisited(s, 'grid'); assert.deepEqual(J(s.pvisited), ['grid']);
  const D = K.evidenceDesk(s);
  assert.equal(D.count, 2); assert.equal(D.ai, 1); assert.equal(D.power, 1); assert.equal(D.anySignal, false); assert.match(D.rule, /證據不是訊號/);
  assert.ok(D.rows.find(r => r.kind === 'power').pending >= 1, '電力證據帶待核對條數');
  const m = K.meetingFor(teardown, 5, { now: '2026-12-14T20:10:00+08:00' });
  const guide = n => teardown.episodes.find(e => e.ep === n).guide.name;
  assert.equal(m.chair, guide(5)); [4, 6].forEach(n => assert.ok(m.attendees.includes(guide(n)), `上下游第 ${n} 集導覽角色出席`));
  assert.equal(new Set(m.attendees).size, m.attendees.length, '同一人不重複出席');
  assert.ok(m.actions.length >= 2 && m.board.length === 3); assert.equal(m.signal, false); assert.match(m.minutes, /會議紀錄 2026-12-14/);
  assert.ok(K.meetingFor(teardown, 1).proposals.every(p => p.role !== '上游'), '第 1 集沒有上游');
  assert.equal(K.meetingFor(teardown, 99), null);
  s = K.addMeeting(s, m); for (let i = 0; i < 25; i++) s = K.addMeeting(s, m); assert.equal(s.meetings.length, 20, '會議紀錄最多留 20 筆');
  const raw = K.pack(LC, s, '2026-12-14T20:20:00+08:00'), back = K.unpack(LC, raw).data;
  assert.equal(back.meetings.length, 20); assert.deepEqual(J(back.pvisited), ['grid']); assert.equal(back.evidence.length, 2); assert.equal(back.tasks.length, 1);
});

test('ai-server: 畫面程式蓋到第 5 批，每種模型都有、戶外設備會擋路、電力研究卡從資料讀', () => {
  const mod = src('../dashboard/realism/ai-server.js');
  assert.match(mod, /BATCH = 5\b/);
  const models = new Set([...Z.aiServer.stations.filter(s => s.kind === 'bench').map(s => s.model), ...Z.power.stations.map(s => s.model)]);
  for (const m of models) assert.match(mod, new RegExp(`\\b${m}: \\{`), `模型 ${m} 要有 3D`);
  assert.match(mod, /power-s2\.json/); assert.match(mod, /site\.block\.push/);
  assert.match(mod, /buildBoard/); assert.match(mod, /buildDesk/);
  assert.doesNotMatch(mod, /Bloom|AEP|Oracle|台電/, '公司與機構名只從資料來，不寫死在畫面程式');
});

// 機制四步（skills/ai-server/mechanism-explain，2026-12-14 21:23 老闆交代）：零件→動作→改變了什麼→下一個卡點；缺一步就不算懂
test('ai-server: 機制四步照順序、缺一步就標還沒懂並給查證題，不硬講', () => {
  const ctx2 = { window: {} }; vm.runInNewContext(src('../dashboard/ai-server/core/stations.js'), ctx2); const K2 = ctx2.window.AI_SERVER_CORE;
  assert.deepEqual(JSON.parse(JSON.stringify(K2.MECH_STEPS.map(s => s.name))), ['零件', '動作', '改變了什麼', '下一個卡點']);
  const ok = K2.mechanism({ part: '冷板與快速接頭', action: '冷水貼著熱源流過', change: '晶片的熱被帶進水裡', next: '接頭防漏與 CDU 容量' }, { title: 't' });
  assert.equal(ok.complete, true); assert.match(ok.verdict, /四步齊全/); assert.equal(ok.verify, '');
  const vague = K2.mechanism({ part: '冷板與快速接頭', action: '很重要', change: '', next: '接頭防漏與 CDU 容量' }, { title: '第 9 集' });
  assert.equal(vague.complete, false); assert.deepEqual(JSON.parse(JSON.stringify(vague.missing)), ['第 2 步 動作', '第 3 步 改變了什麼']);
  assert.match(vague.verdict, /還沒懂/); assert.match(vague.verify, /第 9 集.*第 2 步動作、第 3 步改變了什麼.*出處/);
  assert.equal(K2.mechanism(null).complete, false);
});

test('ai-server: 14 集＋電力四站都有機制四步資料；講不具體的集數老實標缺（第 8、13 集），不用猜的補', () => {
  const ctx2 = { window: {} }; vm.runInNewContext(src('../dashboard/ai-server/core/stations.js'), ctx2); const K2 = ctx2.window.AI_SERVER_CORE;
  const td = JSON.parse(src('../dashboard/ai-server/teardown-1-14.json')), pd = JSON.parse(src('../dashboard/ai-server/power-s2.json'));
  const inc = [];
  for (let ep = 1; ep <= 14; ep++) { const c = K2.stationCard(td, ep); assert.ok(c.mechanism && c.mechanism.steps.length === 4, `第 ${ep} 集`); assert.ok(c.mechanism.steps[0].ok && c.mechanism.steps[3].ok, `第 ${ep} 集零件與卡點一定有`); if (!c.mechanism.complete) inc.push(ep); }
  assert.deepEqual(inc, [8, 13]);
  for (const t of pd.topics) assert.equal(K2.powerCard(pd, t.id).mechanism.complete, true, t.id);
  // 卡點要接得上研究卡的瓶頸（第 4 步不是另外編的）
  td.episodes.forEach(e => assert.ok(e.research.mechanism.next.includes(e.research.bottleneck.slice(0, 2)), `第 ${e.ep} 集卡點對到瓶頸`));
  const task = K2.addTask(K2.emptyState(), td, 8, { now: 'x', question: K2.stationCard(td, 8).mechanism.verify }).tasks[0];
  assert.match(task.question, /補上第 2 步動作、第 3 步改變了什麼/);
  // 四方會議：缺步驟時 C 稽核多一條不通過 → H 不能採納
  const c2 = { window: {} }; vm.runInNewContext(src('../dashboard/studio-ops/core.js'), c2); const Q2 = c2.window.STUDIO_OPS_CORE;
  const m8 = Q2.quadMeeting(Q2.topicFromEpisode(K2.stationCard(td, 8), td.episodes), { now: 'x' }), m9 = Q2.quadMeeting(Q2.topicFromEpisode(K2.stationCard(td, 9), td.episodes), { now: 'x' });
  assert.equal(m8.stages[2].verdict, '不通過'); assert.deepEqual(JSON.parse(JSON.stringify(m8.allowed)), ['hold', 'reject']); assert.equal(m9.stages[2].verdict, '有條件通過');
  assert.equal(m9.stages[0].mechanism.length, 4);
  const skill = src('../skills/ai-server/mechanism-explain/SKILL.md');
  assert.match(skill, /^---\nname: mechanism-explain\ndescription: /); assert.match(skill, /threads\.com\/@learn\.invest\/post\/Dg7JFPLkaiV/, '來源附連結'); ['零件', '動作', '改變了什麼', '下一個卡點'].forEach(w => assert.match(skill, new RegExp(w)));
  const view = src('../dashboard/realism/ai-server.js'); assert.match(view, /mechHtml\(c\.mechanism\)/); assert.match(view, /補查缺的步驟/);
});
