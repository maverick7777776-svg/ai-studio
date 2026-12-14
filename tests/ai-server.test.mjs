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
for (const f of ['../dashboard/world/zoning.js', '../dashboard/ai-server/core/stations.js', '../dashboard/yuyu-office/core/life-core.js', '../dashboard/yuyu-office/core/world-core.js']) vm.runInNewContext(src(f), ctx);
const Z = ctx.window.YUYU_ZONING, K = ctx.window.AI_SERVER_CORE, LC = ctx.window.LIFE_CORE, WC = ctx.window.WORLD_CORE;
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
  assert.ok(Math.max(...Object.values(v.perFloor)) <= 5);
  assert.ok(Object.keys(v.perFloor).length >= 4, '站點要分散到至少 4 個樓層');
  assert.equal(Z.aiServer.hub.floor, '3F'); assert.equal(Z.aiServer.hub.room, 'intel');
  // 不新增樓層
  assert.ok(!Z.floors.includes('10F') && !Z.floors.includes('11F'));
});

test('ai-server: 依產業鏈上中下游分層（上游 2F、中游 4F、下游 B2＋RF）', () => {
  const at = ep => Z.aiServer.stations.find(s => s.ep === ep).floor;
  [2, 3, 4, 5, 6].forEach(ep => assert.equal(at(ep), '2F', `第 ${ep} 集`));
  [1, 7, 8, 13, 14].forEach(ep => assert.equal(at(ep), '4F', `第 ${ep} 集`));
  [9, 10, 11].forEach(ep => assert.equal(at(ep), 'B2', `第 ${ep} 集`));
  assert.equal(at(12), 'RF');
});

test('ai-server: 第一批站點位置在自己的房間內、站位離工作台近、彼此不重疊', () => {
  const b1 = Z.aiServer.stations.filter(s => s.batch === 1);
  assert.deepEqual(J(b1.map(s => s.ep)), [1, 7, 8]);
  const inside = (f, room, p, m = 0.3) => { const r = ROOMS.find(q => q.floor === f && q.room === room); return p.x > r.x0 + m && p.x < r.x1 - m && p.z > r.z0 + m && p.z < r.z1 - m; };
  for (const s of [...b1, { ep: 'hub', ...Z.aiServer.hub }]) {
    assert.ok(inside(s.floor, s.room, s.anchor, 0.05), `${s.ep} 工作台在房間內`);
    assert.ok(inside(s.floor, s.room, s.stand), `${s.ep} 站位在房間內`);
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
  // 2F 五站連著走、B2 三站連著走：同層不來回
  assert.deepEqual(J(legs.filter(l => l.how === 'walk').map(l => l.ep)), [3, 4, 5, 6, 8, 10, 11, 14]);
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
  const html = src('../dashboard/office3d.html'), i = f => html.indexOf(`src="${f}"`);
  assert.ok(i('world/zoning.js') > 0 && i('ai-server/core/stations.js') > i('world/zoning.js') && i('realism/ai-server.js') > i('ai-server/core/stations.js'));
  assert.ok(i('realism/ai-server.js') < i('office3d.js'), '寫實模組要在主程式之前註冊');
  assert.ok(i('realism/index.js') < i('realism/ai-server.js'));
  const ow = src('../dashboard/openworld.js');
  assert.match(ow, /window\.AI_SERVER/); assert.match(ow, /AIS\.near\(fi, p\.x, p\.z\)/); assert.match(ow, /window\.AI_SERVER\.open\(n\.id\)/); assert.match(ow, /goTo: \(fi, x, z, h, cb\)/);
  const mod = src('../dashboard/realism/ai-server.js');
  assert.match(mod, /teardown-1-14\.json/); assert.doesNotMatch(mod, /台積電|鴻海|緯創|川湖/, '公司名只從資料來，不寫死在畫面程式');
});

test('ai-server: 第二季電力四站分散、來源讀不到就標卡關', () => {
  const P = Z.power;
  assert.deepEqual(J(P.stations.map(s => s.topic)), ['發電', '輸配電', '機房旁儲能', '燃料電池']);
  assert.ok(new Set(P.stations.map(s => s.floor)).size >= 3);
  assert.equal(P.source.status, '卡關'); assert.equal(P.source.recap.status, '卡關'); assert.equal(P.source.paid, '跳過');
  assert.ok(P.stations.every(s => s.why));
  // 和 AI 伺服器站合起來，每層仍不超過 5 站
  const per = {}; [...Z.aiServer.stations, ...P.stations].forEach(s => { per[s.floor] = (per[s.floor] || 0) + 1; });
  assert.ok(Math.max(...Object.values(per)) <= 5, JSON.stringify(per));
});
