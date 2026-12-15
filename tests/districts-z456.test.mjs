// Z4–Z6：金融/治理/創作/生活開放，站體招牌＋真功能互動（沿用既有面板，生活記錄存本機）
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
const src = f => fs.readFileSync(fileURLToPath(new URL(f, import.meta.url)), 'utf8');
const ctx = vm.createContext({ console: { log() {}, warn() {} } }); ctx.globalThis = ctx; ctx.window = ctx; ctx.self = ctx;
vm.runInContext(src('../dashboard/vendor/three.min.js'), ctx);
for (const f of ['world/zoning.js', 'world/districts.js', 'realism/districts.js']) vm.runInContext(src('../dashboard/' + f), ctx);
const D = ctx.YUYU_DISTRICTS, V = ctx.YUYU_DISTRICTS_VIEW, T = ctx.THREE, Z = ctx.YUYU_ZONING;
test('z456: 四區開放、站數、站體招牌、手機預算、走得到站位', () => {
  const want = { finance: 3, gov: 2, create: 2, life: 4 };
  for (const [id, n] of Object.entries(want)) {
    const d = D.DISTRICTS.find(q => q.id === id); assert.ok(d.open, id + ' 已開放');
    assert.equal(V.stationsOf(d).length, n, id + ' 站數');
    const near = V.buildNear(T, d, {}), st = near.children.find(o => o.name === 'district-stations-' + id);
    assert.ok(st && st.children.some(o => o.name === 'district-station-body-' + id), id + ' 站體');
    const s = V.stats(near); assert.ok(s.calls <= 25 && s.lights === 0, id + ' 預算 ' + JSON.stringify(s));
    assert.equal(V.stats(V.buildFar(T, d)).calls, 1);
    assert.ok(D.lanesOf(d).length, id + ' 步道');
  }
  Z.districtVenues.forEach(v => { assert.equal(D.at(v.anchor.x, v.anchor.z).id, v.district, v.id + ' 在區內'); assert.equal(D.walk(v.stand.x, v.stand.z), true, v.id + ' 站位可走'); });
});
test('z456: 互動沿用真功能、生活可記錄', () => {
  const so = src('../dashboard/realism/studio-ops.js');
  assert.match(so, /districtVenues/); assert.match(so, /NEWSWALL\.open/); assert.match(so, /AI_SERVER\.open\('quant'\)/);
  assert.match(so, /yuyuLifeDistrict/); assert.match(so, /openLife/); assert.match(so, /休息打卡/); assert.match(so, /完成一圈/);
});
