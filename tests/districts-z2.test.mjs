// 開放世界 Z2（2026-12-15 老闆批准 PR #136 選 A）：電力公園——四站原樣搬入、沿電流步道、區↔大樓都走得到
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const src = f => fs.readFileSync(fileURLToPath(new URL(f, import.meta.url)), 'utf8');
const ctx = vm.createContext({ console: { log() {}, warn() {} } }); ctx.globalThis = ctx; ctx.window = ctx; ctx.self = ctx;
vm.runInContext(src('../dashboard/vendor/three.min.js'), ctx);
vm.runInContext(src('../dashboard/world/zoning.js'), ctx);
vm.runInContext(src('../dashboard/world/districts.js'), ctx);
vm.runInContext(src('../dashboard/realism/districts.js'), ctx);
const Z = ctx.YUYU_ZONING, D = ctx.YUYU_DISTRICTS, V = ctx.YUYU_DISTRICTS_VIEW, T = ctx.THREE;
const J = x => JSON.parse(JSON.stringify(x));
const AIS = src('../dashboard/realism/ai-server.js');
const P = Z.power.stations, power = D.DISTRICTS.find(d => d.id === 'power');
// 和 realism/ai-server.js 的 outdoorBlocks 同一個算法（模型尺寸對過原始檔）
const SIZE = { turbine: [0.7, 0.42], transformer: [1.5, 1.0], battery: [1.4, 0.7], fuelcell: [1.5, 0.9] }, SRC = { turbine: ['0.7', '0.42'], transformer: ['1.5', '1.0'], battery: ['1.4', '0.7'], fuelcell: ['1.5', '0.9'] };
const BIG = { turbine: false, transformer: true, battery: true, fuelcell: true };   // 不是大型設備的放在實驗桌上：桌面比模型寬 0.5、深 0.18
const foot = s => { const [w0, d0] = SIZE[s.model], w = BIG[s.model] ? w0 : w0 + 0.5, d = BIG[s.model] ? d0 : d0 + 0.18, hw = w / 2 + 0.1, hd = d / 2 + 0.12, h = s.stand.h || 0, ex = Math.abs(Math.cos(h)) * hw + Math.abs(Math.sin(h)) * hd, ez = Math.abs(Math.sin(h)) * hw + Math.abs(Math.cos(h)) * hd; return [s.anchor.x - ex, s.anchor.x + ex, s.anchor.z - ez, s.anchor.z + ez]; };
D.unblock('ai-server'); P.forEach(s => D.block(foot(s), 'ai-server'));
// 1F 格子那段：測試裡只確認落在基地格子範圍（瀏覽器裡由 office3d routePts 走 A*）
const legsOk = (from, pts, msg) => {
  let cur = from;
  pts.forEach((q, i) => { if (!q.grid) assert.ok(D.clear(cur, q), `${msg} 第 ${i} 段 (${cur.x.toFixed(1)},${cur.z.toFixed(1)})→(${q.x.toFixed(1)},${q.z.toFixed(1)}) 被擋`); else assert.ok(D.inRect(q.x, q.z, D.SITE.rect), `${msg} 格子段終點在基地`); cur = q; });
};

test('districts-z2: 四站原樣搬入——id、題目、模型、批次、研究卡順序都不變，原位置記在 movedFrom', () => {
  assert.deepEqual(J(P.map(s => [s.id, s.topic, s.model, s.batch])), [['gen', '發電', 'turbine', 5], ['grid', '輸配電', 'transformer', 5], ['storage', '機房旁儲能', 'battery', 5], ['fuelcell', '燃料電池', 'fuelcell', 5]]);
  assert.deepEqual(J(P.map(s => [s.movedFrom.floor, s.movedFrom.room])), [['RF', 'mech'], ['1F', 'site-east'], ['B1', 'parking'], ['1F', 'site-north']]);
  const card = JSON.parse(src('../dashboard/ai-server/power-s2.json'));
  assert.deepEqual(J(card.topics.map(t => t.id)), J(P.map(s => s.id)), '研究卡沒動、和四站同順序');
  Object.entries(SRC).forEach(([k, [w, d]]) => assert.ok(AIS.includes(`${k}: {`) && new RegExp(`${k}: \\{[^}]*size: \\[${w}, [\\d.]+, ${d}\\]`).test(AIS), `${k} 尺寸和 ai-server.js 一致`));
  assert.equal(power.open, 'Z2'); assert.ok(D.DISTRICTS.filter(d => d.open).every(d => ['power', 'ai'].includes(d.id)), '依 #136 順序：Z2 電力、Z3 AI 之外還沒搬');
});

test('districts-z2: 四站都在電力公園樹籬內、彼此留走道、站位面向設備且站得上去；電流步道照順序經過四站', () => {
  P.forEach(s => {
    assert.equal(s.district, 'power'); assert.equal(s.floor, '1F'); assert.ok(s.outdoor);
    const f = foot(s); assert.ok(f[0] > power.rect[0] + D.HEDGE && f[1] < power.rect[1] - D.HEDGE && f[2] > power.rect[2] + D.HEDGE && f[3] < power.rect[3] - D.HEDGE, `${s.id} 在樹籬內`);
    assert.equal(D.walk(s.anchor.x, s.anchor.z), false, `${s.id} 設備本身擋路`);
    assert.equal(D.walk(s.stand.x, s.stand.z), true, `${s.id} 站位站得上去`);
    const d = Math.hypot(s.anchor.x - s.stand.x, s.anchor.z - s.stand.z), fx = s.stand.x + Math.sin(s.stand.h) * d, fz = s.stand.z + Math.cos(s.stand.h) * d;
    assert.ok(Math.hypot(fx - s.anchor.x, fz - s.anchor.z) < 0.05, `${s.id} 面向設備`);
  });
  P.forEach((a, i) => P.slice(i + 1).forEach(b => assert.ok(Math.hypot(a.anchor.x - b.anchor.x, a.anchor.z - b.anchor.z) > 12, `${a.id}↔${b.id} 太擠`)));
  // 步道：從區門內側出發，依序最靠近 發電→輸配電→儲能→燃料電池
  const L = power.lane; assert.deepEqual(L[0], power.spur[power.spur.length - 1]);
  L.forEach(([x, z]) => assert.equal(D.walk(x, z), true));
  const order = P.map(s => { let best = 0, bd = 1e9; L.forEach(([x, z], i) => { const dd = Math.hypot(x - s.stand.x, z - s.stand.z); if (dd < bd) { bd = dd; best = i; } }); assert.ok(bd < 3, `${s.id} 在步道旁`); return best; });
  assert.deepEqual(J(order), J(order).sort((a, b) => a - b), '步道照 發電→輸配電→儲能→燃料電池');
  for (let i = 0; i + 1 < L.length; i++) assert.ok(D.clear({ x: L[i][0], z: L[i][1] }, { x: L[i + 1][0], z: L[i + 1][1] }), `步道第 ${i} 段沒被設備擋`);
});

test('districts-z2: 自己走過去——大廳→每站、每站→大廳、站↔站、別區→站，每段直線都走得到', () => {
  const lobby = { x: 0, z: 5 }, ST = P.map(s => ({ id: s.id, x: s.stand.x, z: s.stand.z }));
  assert.equal(D.pathTo(lobby, { x: 3, z: 6 }), null, '基地裡照舊交給 1F 格子');
  ST.forEach(s => {
    const go = D.pathTo(lobby, s); assert.ok(go[0].grid, '從大廳先走格子到出口'); legsOk(lobby, go, `大廳→${s.id}`); assert.deepEqual(J(go[go.length - 1]), { x: s.x, z: s.z });
    const back = D.pathTo(s, lobby); assert.ok(back[back.length - 1].grid, '回大樓最後一段走格子'); legsOk(s, back, `${s.id}→大廳`);
    assert.ok(Object.values(D.EXITS).some(e => { const q = back[back.length - 2]; return q && Math.hypot(q.x - e[0], q.z - e[1]) < 0.01; }), `${s.id}→大廳 經過出口`);
    ST.forEach(t => { if (t !== s) legsOk(s, D.pathTo(s, t), `${s.id}→${t.id}`); });
    const fin = { x: -77.5, z: -15 }; legsOk(fin, D.pathTo(fin, s), `金融街→${s.id}`);
  });
  const r = D.route({ x: 75, z: -34.5 }, 'site'); assert.ok(r && r.pts.length >= 2 && r.name === '主大樓');
  assert.equal(D.route({ x: 0, z: 5 }, 'site').pts.length, 0, '已經在大樓基地裡就不用走');
});

test('districts-z2: 畫面——告示改「已搬入」、步道 1 個繪製、遠景帶四站量體；近景＋大道仍在手機預算內', () => {
  const lite = V.build(T, { lite: true }), near = V.buildNear(T, power, { lampHead: lite.world.lampHead });
  const lane = near.children.find(o => o.name === 'district-lane-power'); assert.ok(lane && lane.isMesh);
  const s = V.stats(near), w = V.stats(lite.world.group);
  assert.ok(s.calls + w.calls <= 30, `電力公園近景＋大道 ${s.calls + w.calls} 次（四站另計，見瀏覽器實測）`);
  const far = V.buildFar(T, power), fs1 = V.stats(far); assert.equal(fs1.calls, 1); assert.ok(fs1.tris >= 12 * 5 + 2, '遠景有四站量體');
  const other = V.buildNear(T, D.DISTRICTS.find(d => d.id === 'finance')); assert.ok(!other.children.some(o => /lane/.test(o.name)), '還沒搬的區沒有步道');
});

test('districts-z2: 接線——ai-server 把分區站放進 district 群組並登記佔地、分區畫面依距離顯示且不跟 1F 室內一起藏、goTo 走 pathTo', () => {
  assert.match(AIS, /h2\.userData\.district = id/); assert.match(AIS, /DW\.block\(footprint\(it\.s, it\.kind\), 'ai-server'\)/);
  assert.match(AIS, /outdoorBlocks = \(inDistrict = false\)/, '基地格子只收還在基地裡的戶外站');
  const RD = src('../dashboard/realism/districts.js');
  assert.match(RD, /!c\.userData\.district\)/, '遠區藏 1F 室內時不藏分區站'); assert.match(RD, /load\[c\.userData\.district\] === 'near'/);
  const OWS = src('../dashboard/openworld.js'); assert.match(OWS, /DW\.pathTo\(\{ x: p\.x, z: p\.z \}, dest\)/); assert.match(OWS, /function expand\(list, p\)/);
  const html = src('../dashboard/office3d.html'), at = f => html.indexOf(`src="${f}"`);
  assert.ok(at('world/districts.js') < at('realism/ai-server.js'), '分區規則要比 ai-server 先載入（登記佔地）');
});
