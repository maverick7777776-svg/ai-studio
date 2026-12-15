// 2026-12-15 老闆實玩退回：Z2/Z3 合併後「全部施工中、都空著」。
// 根因：進區提示寫死施工中；已開放區只有小桌子散在大空地、無站體無招牌。
// 本測試鎖住：已開放區每站有站體＋招牌（電力 4 站、AI 總台＋14 站）、提示寫已開放、手機繪製預算內。
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const src = f => fs.readFileSync(fileURLToPath(new URL(f, import.meta.url)), 'utf8');
const ctx = vm.createContext({ console: { log() {}, warn() {} } }); ctx.globalThis = ctx; ctx.window = ctx; ctx.self = ctx;
vm.runInContext(src('../dashboard/vendor/three.min.js'), ctx);
for (const f of ['world/zoning.js', 'world/districts.js', 'realism/districts.js']) vm.runInContext(src('../dashboard/' + f), ctx);
const D = ctx.YUYU_DISTRICTS, V = ctx.YUYU_DISTRICTS_VIEW, T = ctx.THREE;
const power = D.DISTRICTS.find(d => d.id === 'power'), ai = D.DISTRICTS.find(d => d.id === 'ai');

test('districts-open: 電力 4 站、AI 總台＋14 站都有站體與招牌，未開放區沒有', () => {
  assert.equal(V.stationsOf(power).length, 4);
  assert.equal(V.stationsOf(ai).length, 15);
  for (const d of [power, ai]) {
    const near = V.buildNear(T, d, {});
    const st = near.children.find(o => o.name === 'district-stations-' + d.id);
    assert.ok(st, d.name + ' 有站體群組');
    assert.ok(st.children.some(o => o.name === 'district-station-body-' + d.id), d.name + ' 站體網格');
    const s = V.stats(near); assert.ok(s.calls <= 25, `${d.name} 近景 ${s.calls} 次繪製（手機預算）`); assert.equal(s.lights, 0);
    assert.equal(V.stats(V.buildFar(T, d)).calls, 1, d.name + ' 遠景仍 1 個網格');
  }
  const fin = D.DISTRICTS.find(d => d.id === 'finance');
  assert.equal(V.stationsOf(fin).length, 0, '未開放區不假裝有站');
});

test('districts-open: 進區提示與告示不再把已開放區寫成施工中', () => {
  const ow = src('../dashboard/openworld.js');
  assert.match(ow, /dd\.open \? `\$\{dd\.batch\} 已開放/);
  assert.doesNotMatch(ow, /toast\(dd\.name, `\$\{dd\.batch\} 施工中/);
  const rd = src('../dashboard/realism/districts.js');
  assert.match(rd, /d\.open \? `\$\{d\.name\}・\$\{d\.open\} 已開放`/);
});
