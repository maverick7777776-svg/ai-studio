// 3F 數據播報牆（2026-12-14 21:13 老闆交代，第 7 批）：學 learn.invest 播報手法——靜態圖＋掃描游標、紅藍交叉點、分析師新聞牆講解。
// 規則 dashboard/studio-ops/scan-core.js 與瀏覽器同一份；交叉點、讀數、講解都從資料算，換資料就跟著變。
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const src = f => fs.readFileSync(fileURLToPath(new URL(f, import.meta.url)), 'utf8');
const ctx = { window: {} };
for (const f of ['../dashboard/world/zoning.js', '../dashboard/studio-ops/core.js', '../dashboard/studio-ops/scan-core.js', '../dashboard/yuyu-office/core/life-core.js']) vm.runInNewContext(src(f), ctx);
const Z = ctx.window.YUYU_ZONING, K = ctx.window.SCAN_CORE, Q = ctx.window.STUDIO_OPS_CORE, LC = ctx.window.LIFE_CORE;
const J = x => JSON.parse(JSON.stringify(x));

test('newswall: 放 3F 金融辦公室、接手西邊行情牆不另蓋；站位面向牆、分析師站牆左側；來源標卡關', () => {
  const v = Z.ops.venues.find(q => q.id === 'scan');
  assert.equal(v.floor, '3F'); assert.equal(v.room, 'fin'); assert.equal(v.batch, 7);
  const rf = src('../dashboard/realism/research-floor.js'); assert.match(rf, /videoWall\(g, -8\.2, zW/, '西邊行情牆在 x=-8.2');
  assert.equal(v.wall.x, -8.2); assert.ok(Math.abs(v.stand.h - Math.PI) < 1e-9, '站位朝 -z 看牆');
  assert.ok(v.stand.z - v.wall.z > 1.8 && v.stand.z - v.wall.z < 2.6, '離牆 2 m 左右，看得到整面');
  assert.ok(v.anchor.x < v.wall.x - 3.3 / 2, '分析師站在牆的左外側，不擋牆');
  assert.ok(Z.homes.some(h => /數據播報牆/.test(h.feature) && h.floor === '3F' && h.room === 'fin'));
  assert.equal(Q.SOURCES.find(s => s.id === 'learn-invest-scan').status, '卡關'); assert.equal(K.SOURCE.status, '卡關');
  const h = src('../dashboard/office3d.html'); assert.ok(h.indexOf('studio-ops/scan-core.js') < h.indexOf('realism/newswall.js') && h.indexOf('realism/newswall.js') < h.indexOf('realism/studio-ops.js'));
});

test('newswall: 交叉點從資料算（線性內插、方向、剛好相等只算一次），沒交叉就是 0', () => {
  const r = K.parseCSV('時間,A,B\n1,0,10\n2,10,0\n3,0,10\n4,0,10');
  assert.ok(r.ok); const X = K.crossings(r.series);
  assert.deepEqual(J(X.map(c => [c.pos, c.dir])), [[0.5, 'red-up'], [1.5, 'red-down']]);
  assert.equal(X[0].red, 5); assert.equal(X[0].blue, 5); assert.equal(X[0].between, '1～2');
  const eq = K.parseCSV('t,R,B\na,1,3\nb,2,2\nc,3,1\nd,4,0'); const E = K.crossings(eq.series);
  assert.equal(E.length, 1); assert.equal(E[0].pos, 1); assert.equal(E[0].dir, 'red-up');
  const flat = K.PRESETS.find(p => p.id === 'demo-flat'); assert.equal(K.crossings(flat).length, 0);
  assert.match(K.narrate(flat, 0).line, /沒有交叉/);
  const demo = K.PRESETS.find(p => p.id === 'demo'); assert.ok(demo.demo && /不是真實/.test(demo.source)); assert.equal(K.crossings(demo).length, 3, '示範資料：上穿、跌破、再上穿');
});

test('newswall: 播放頭掃到交叉點才亮，兩邊數值都在；講解跟著位置換；新聞牆三塊面板同步', () => {
  const s = K.parseCSV('# 標題: 測試\n# 單位: 億\n月,甲,乙\n1月,10,30\n2月,20,25\n3月,30,20\n4月,40,15\n5月,45,10').series;
  const c = K.crossings(s)[0]; assert.ok(c.pos > 1 && c.pos < 2);
  const far = K.narrate(s, 0), hit = K.narrate(s, c.pos), after = K.narrate(s, 3.2);
  assert.equal(far.highlight, false); assert.equal(hit.highlight, true); assert.equal(after.highlight, false);
  assert.match(hit.panels.headline, /交叉/); assert.match(hit.line, /甲從下面往上穿過乙/);
  assert.equal(hit.panels.readout.length, 3); assert.match(hit.panels.readout[0], /^甲 /); assert.match(hit.panels.readout[1], /^乙 /);
  assert.ok(Math.abs(hit.readout.red - hit.readout.blue) < 0.01, '交叉時兩邊相等'); assert.equal(hit.readout.leader, '平手'); assert.match(hit.panels.readout[2], /平手/);
  assert.match(far.line, /起點|1月/); assert.match(after.line, /現在掃到 4月/); assert.notEqual(far.line, after.line);
  assert.equal(hit.panels.ticker.filter(t => t.on).length, 1);
  assert.equal(K.readout(s, 99).pos, 4, '拖曳超出範圍會夾住');
});

test('newswall: 播放用秒數推進、到底自動停；上一個／下一個重點跳故事節點', () => {
  const s = K.PRESETS[0], n = s.labels.length - 1;
  let st = { pos: 0, playing: true, speed: 1 }; st = K.step(st, s, 8); assert.ok(Math.abs(st.pos - n / 2) < 1e-9, '16 秒掃完，8 秒在中間');
  st = K.step(st, s, 100); assert.equal(st.pos, n); assert.equal(st.playing, false);
  assert.equal(K.step({ pos: 3, playing: false, speed: 1 }, s, 5).pos, 3, '暫停不動');
  const B = K.beats(s); assert.equal(B[0].kind, 'open'); assert.equal(B[B.length - 1].kind, 'close'); assert.ok(B.some(b => b.kind === 'cross'));
  assert.equal(K.jump(s, 0, 1), B[1].pos); assert.equal(K.jump(s, B[1].pos, -1), 0);
});

test('newswall: 換成真資料：CSV 檢查、往返、存檔讀回（壞檔退備份）', () => {
  assert.equal(K.parseCSV('a,b,c\n1,2,3').ok, false);
  assert.equal(K.parseCSV('t,R,B\n1,2,x\n2,3,4\n3,4,5').ok, false);
  const r = K.parseCSV('# 出處: 測試用\n日期\t紅\t藍\n2025-01\t1,200\t900\n2025-02\t1,100\t1,000\n2025-03\t950\t1,050');
  assert.ok(r.ok, r.why); assert.deepEqual(J(r.series.red.values), [1200, 1100, 950]); assert.equal(r.series.source, '測試用');
  const back = K.parseCSV(K.toCSV(r.series)); assert.deepEqual(J(back.series), J({ ...r.series }));
  const st = { presetId: 'custom', custom: r.series, pos: 1.5, speed: 2 };
  const raw = K.pack(LC, st, '2026-12-14T21:30:00+08:00'), u = K.unpack(LC, raw);
  assert.ok(u.ok); assert.equal(u.data.custom.labels.length, 3); assert.equal(u.data.pos, 1.5); assert.equal(K.seriesOf(u.data).title, '自訂資料');
  assert.equal(K.unpack(LC, raw.replace('1200', '1300'), [raw]).data.custom.red.values[0], 1200, '壞檔退備份');
  assert.equal(K.seriesOf(K.unpack(LC, null).data).id, 'demo');
});

test('newswall: 畫面模組只畫不算（交叉、讀數都呼叫 SCAN_CORE）；秘書能派到播報牆；不寫死來源數字', () => {
  const v = src('../dashboard/realism/newswall.js');
  assert.match(v, /K\.crossings\(s\)/); assert.match(v, /K\.narrate\(s, S\.st\.pos\)/); assert.match(v, /K\.parseCSV/);
  assert.match(v, /performance\.now\(\)/, '播放用牆上時間'); assert.match(v, /body\.visible = false; if \(ow\.boss\.tag\) ow\.boss\.tag\.style\.visibility = 'hidden'; S\.focus = true/, '看牆模式：面板開著老闆隱身，手機也看得到牆');
  assert.match(v, /'播放'/); assert.match(v, /'暫停'/); assert.match(v, /type="range"/); assert.match(v, /type="file"/);
  assert.equal(Q.route('幫我播報這兩條線的交叉').go, 'scan');
  assert.equal(Q.route('畫一張走勢海報').go, 'create', '要創作的還是去創作台');
  const so = src('../dashboard/realism/studio-ops.js'); assert.match(so, /BATCH = 7/); assert.match(so, /scan: \(\) => walk\('scan'\)/);
});
