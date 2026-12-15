// 開放世界 Z3（2026-12-15 老闆批准 PR #136 選 A）：AI 伺服器園區——總台＋14 站原樣搬入、分四塊、各處都走得到
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const src = f => fs.readFileSync(fileURLToPath(new URL(f, import.meta.url)), 'utf8');
const ctx = vm.createContext({ console: { log() {}, warn() {} } }); ctx.globalThis = ctx; ctx.window = ctx; ctx.self = ctx;
vm.runInContext(src('../dashboard/vendor/three.min.js'), ctx);
for (const f of ['world/zoning.js', 'world/districts.js', 'realism/districts.js']) vm.runInContext(src('../dashboard/' + f), ctx);
const Z = ctx.YUYU_ZONING, D = ctx.YUYU_DISTRICTS, V = ctx.YUYU_DISTRICTS_VIEW, T = ctx.THREE;
const J = x => JSON.parse(JSON.stringify(x));
const AIS = src('../dashboard/realism/ai-server.js');
const ai = D.DISTRICTS.find(d => d.id === 'ai'), H = Z.aiServer.hub, ST = Z.aiServer.stations, P = Z.power.stations;
// 和 realism/ai-server.js footprint() 同一個算法（尺寸對過原始檔）
const SIZE = { wafer: [0.5, 0.4], tsv: [0.5, 0.4], hbm: [0.5, 0.4], cowos: [0.55, 0.42], substrate: [0.5, 0.4], coldplate: [0.55, 0.42], heatx: [0.6, 0.42], psu: [0.6, 0.42], pylon: [0.5, 0.42], burnin: [0.6, 0.42], pcb: [0.6, 0.42], turbine: [0.7, 0.42], transformer: [1.5, 1.0, 1], battery: [1.4, 0.7, 1], fuelcell: [1.5, 0.9, 1] };
function foot(s, kind) {
  const A = s.anchor, h = (s.stand && s.stand.h) || 0; let w, d;
  if (kind === 'rack') return [A.x - 1.3, A.x + 1.3, A.z - 1.1, A.z + 1.1];
  if (kind === 'hub') return [A.x - 0.35, A.x + 0.35, A.z - 1.65, A.z + 1.65];
  if (kind === 'kiosk') { w = 0.78; d = 0.5; } else { const [a, b, big] = SIZE[s.model]; w = big ? a : a + 0.5; d = big ? b : b + 0.18; }
  const hw = w / 2 + 0.1, hd = d / 2 + 0.12, ex = Math.abs(Math.cos(h)) * hw + Math.abs(Math.sin(h)) * hd, ez = Math.abs(Math.sin(h)) * hw + Math.abs(Math.cos(h)) * hd;
  return [A.x - ex, A.x + ex, A.z - ez, A.z + ez];
}
const ITEMS = [{ id: 'hub', s: H, kind: 'hub' }, ...ST.map(s => ({ id: 'ep' + s.ep, s, kind: s.kind })), ...P.map(s => ({ id: 'p-' + s.id, s, kind: 'bench' }))];
D.unblock('ai-server'); ITEMS.forEach(it => D.block(foot(it.s, it.kind), 'ai-server'));
const AIITEMS = ITEMS.filter(it => it.s.district === 'ai');
const legsOk = (from, pts, msg) => { let cur = from; pts.forEach((q, i) => { if (!q.grid) assert.ok(D.clear(cur, q), `${msg} 第 ${i} 段 (${cur.x.toFixed(1)},${cur.z.toFixed(1)})→(${q.x.toFixed(1)},${q.z.toFixed(1)}) 被擋`); cur = q; }); };
const inR = (p, r, m = 0) => p.x > r[0] + m && p.x < r[1] - m && p.z > r[2] + m && p.z < r[3] - m;
const ov = (a, b) => a[0] < b[1] && b[0] < a[1] && a[2] < b[3] && b[2] < a[3];

test('districts-z3: 總台＋14 站原樣搬入——每集一站、種類與模型不變、原位置都記在 movedFrom', () => {
  assert.equal(ai.open, 'Z3'); assert.equal(H.district, 'ai'); assert.deepEqual(J(H.movedFrom), { floor: '3F', room: 'intel', anchor: { x: 13.42, z: -6.4 } });
  assert.deepEqual(J(ST.map(s => [s.ep, s.kind, s.model || '', s.batch])), [[1, 'rack', '', 1], [2, 'bench', 'wafer', 2], [3, 'bench', 'tsv', 2], [4, 'bench', 'hbm', 2], [5, 'bench', 'cowos', 2], [6, 'bench', 'substrate', 2], [7, 'kiosk', '', 1], [8, 'kiosk', '', 1], [9, 'bench', 'coldplate', 3], [10, 'bench', 'heatx', 3], [11, 'bench', 'psu', 3], [12, 'bench', 'pylon', 3], [13, 'bench', 'burnin', 4], [14, 'bench', 'pcb', 4]]);
  assert.deepEqual(J(ST.map(s => s.movedFrom.floor + '/' + s.movedFrom.room)), ['4F/rnd', '2F/workshop', '2F/workshop', '2F/workshop', '2F/workshop', '2F/workshop', '4F/rnd', '4F/rnd', 'B2/pumps', 'B2/tanks', 'B2/elec', 'RF/solar', '4F/lab', '4F/lab']);
  Object.entries(SIZE).forEach(([k, [w, d]]) => assert.ok(new RegExp(`${k}: \\{[^}]*size: \\[${w}, [\\d.]+, ${d}`).test(AIS) || new RegExp(`${k}: \\{[^}]*size: \\[${w}, [\\d.]+, ${d.toFixed(1)}`).test(AIS), `${k} 尺寸和 ai-server.js 一致`));
  // 同一間房的站整組平移：相對位置不變
  const at = ep => ST.find(s => s.ep === ep).anchor;
  [3, 4, 5, 6].forEach(ep => { assert.equal(at(ep).x, at(2).x); assert.ok(Math.abs(at(ep).z - at(ep - 1).z - 1.3) < 1e-9, `實作教室第 ${ep} 站間距 1.3 m`); });
  assert.ok(Math.abs(at(8).z - at(7).z - 2.1) < 1e-9 && at(7).x === at(8).x, '網路、晶片兩台查詢台間距 2.1 m'); assert.ok(Math.abs(at(14).x - at(13).x - 4.4) < 1e-9 && at(13).z === at(14).z, '測試實驗室兩台間距 4.4 m');
});

test('districts-z3: 園區分四塊＋入口廣場、每站在自己的分塊、不出樹籬、設備不互壓、站位站得上去且面向設備', () => {
  assert.deepEqual(J(ai.zones.map(z => z.id)), ['plaza', 'main', 'workshop', 'mech', 'grid']);
  ai.zones.forEach((a, i) => { assert.ok(a.rect[0] >= ai.rect[0] + D.HEDGE && a.rect[1] <= ai.rect[1] - D.HEDGE && a.rect[2] >= ai.rect[2] + D.HEDGE && a.rect[3] <= ai.rect[3] - D.HEDGE, `${a.id} 在樹籬內`); ai.zones.slice(i + 1).forEach(b => assert.ok(!ov(a.rect, b.rect), `${a.id}×${b.id} 重疊`)); });
  AIITEMS.forEach(({ id, s, kind }) => {
    const z = ai.zones.find(q => q.id === s.zone); assert.ok(z, `${id} 有分塊`);
    const f = foot(s, kind); assert.ok(inR({ x: f[0], z: f[2] }, z.rect, -0.01) && inR({ x: f[1], z: f[3] }, z.rect, -0.01), `${id} 設備在 ${z.id} 內`);
    assert.ok(inR(s.stand, z.rect), `${id} 站位在 ${z.id} 內`);
    assert.equal(D.walk(s.anchor.x, s.anchor.z), false, `${id} 設備擋路`); assert.equal(D.walk(s.stand.x, s.stand.z), true, `${id} 站位站得上去`);
    const d = Math.hypot(s.anchor.x - s.stand.x, s.anchor.z - s.stand.z), fx = s.stand.x + Math.sin(s.stand.h) * d, fz = s.stand.z + Math.cos(s.stand.h) * d;
    assert.ok(d > 0.9 && d < 2.6 && Math.hypot(fx - s.anchor.x, fz - s.anchor.z) < 0.05, `${id} 站位離設備 ${d.toFixed(2)} m 且面向設備`);
  });
  AIITEMS.forEach((a, i) => AIITEMS.slice(i + 1).forEach(b => assert.ok(!ov(foot(a.s, a.kind), foot(b.s, b.kind)), `${a.id}×${b.id} 設備互壓`)));
  const per = {}; ST.forEach(s => { per[s.zone] = (per[s.zone] || 0) + 1; }); assert.ok(Math.max(...Object.values(per)) <= 5, JSON.stringify(per));
  assert.equal(D.nameAt(-12, -60), 'AI 伺服器園區・主館'); assert.equal(D.nameAt(12, -57), 'AI 伺服器園區・實作教室');
});

test('districts-z3: 步道從區門接到每一塊、不壓設備；大廳↔每站、站↔站、電力公園→每站，每段直線走得到', () => {
  const lanes = D.lanesOf(ai); assert.deepEqual(J(lanes[0][0]), J(ai.spur[ai.spur.length - 1]), '主步道從區門內側出發');
  lanes.forEach((L, k) => { L.forEach(([x, z]) => assert.equal(D.walk(x, z), true, `步道 ${k} 點 ${x},${z}`)); for (let i = 0; i + 1 < L.length; i++) assert.ok(D.clear({ x: L[i][0], z: L[i][1] }, { x: L[i + 1][0], z: L[i + 1][1] }), `步道 ${k} 第 ${i} 段被擋`); });
  ai.zones.filter(z => z.id !== 'plaza').forEach(z => assert.ok(lanes.some(L => L.some(([x, z2]) => inR({ x, z: z2 }, z.rect, -1.5))), `${z.id} 有步道接到`));
  const lobby = { x: 0, z: 5 }, stands = AIITEMS.map(it => ({ id: it.id, x: it.s.stand.x, z: it.s.stand.z }));
  stands.forEach(s => {
    const go = D.pathTo(lobby, s); assert.ok(go[0].grid); legsOk(lobby, go, `大廳→${s.id}`);
    const back = D.pathTo(s, lobby); assert.ok(back[back.length - 1].grid); legsOk(s, back, `${s.id}→大廳`);
    stands.forEach(t => { if (t !== s) legsOk(s, D.pathTo(s, t), `${s.id}→${t.id}`); });
    P.forEach(p => { const a = { x: p.stand.x, z: p.stand.z }; legsOk(a, D.pathTo(a, s), `電力 ${p.id}→${s.id}`); });
  });
});

test('districts-z3: 畫面——分塊地坪 1 個繪製、分塊立牌 1 個、步道 1 個；近景＋大道（不含設備）在手機預算內', () => {
  const lite = V.build(T, { lite: true }), near = V.buildNear(T, ai, { lampHead: lite.world.lampHead });
  ['district-zones-ai', 'district-zone-signs-ai', 'district-lane-ai'].forEach(n => assert.ok(near.children.some(o => o.name === n), n));
  const s = V.stats(near), w = V.stats(lite.world.group); assert.ok(s.calls + w.calls <= 30, `近景＋大道 ${s.calls + w.calls} 次`); assert.equal(s.lights, 0);
  const far = V.stats(V.buildFar(T, ai)); assert.equal(far.calls, 1, '遠景仍是 1 個網格（15 件設備量體合在裡面）');
});

test('districts-z3: 接線——大樓房間不再蓋已搬走的站、總台立在廣場有柱子、面板與派工寫園區位置', () => {
  assert.match(AIS, /if \(!H\.district && fl\.tag === H\.floor && r\.id === H\.room\) buildHub\(r, g\)/);
  assert.match(AIS, /if \(s\.district \|\| s\.batch > BATCH \|\| fl\.tag !== s\.floor \|\| r\.id !== s\.room/);
  assert.match(AIS, /if \(H\.freestanding\)/); assert.match(AIS, /HUB_WHERE = ZN\.aiServer\.hub && ZN\.aiServer\.hub\.district \? 'AI 伺服器園區入口'/);
  assert.doesNotMatch(AIS, /sub: '3F 分析區'/);
  assert.doesNotMatch(src('../dashboard/ai-server/core/stations.js'), /where: '3F (AI 伺服器)?總台'/); assert.doesNotMatch(src('../dashboard/studio-ops/core.js'), /3F AI 伺服器總台/);
  assert.match(src('../dashboard/openworld.js'), /DW\.lanesOf\(dd\)/);
});
