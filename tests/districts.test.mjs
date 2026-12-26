// 開放世界分區 Z1（2026-12-15 老闆批准 PR #136 選 A）：環園大道＋分區載入框架＋手機預算
// 規則 dashboard/world/districts.js、畫面 dashboard/realism/districts.js；用 vm 載入真的 three r160 蓋出來量。
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const src = f => fs.readFileSync(fileURLToPath(new URL(f, import.meta.url)), 'utf8');
const ctx = vm.createContext({ console: { log() {}, warn() {} } }); ctx.globalThis = ctx; ctx.window = ctx; ctx.self = ctx;
vm.runInContext(src('../dashboard/vendor/three.min.js'), ctx);
vm.runInContext(src('../dashboard/world/districts.js'), ctx);
vm.runInContext(src('../dashboard/realism/districts.js'), ctx);
const D = ctx.YUYU_DISTRICTS, V = ctx.YUYU_DISTRICTS_VIEW, T = ctx.THREE;
const J = x => JSON.parse(JSON.stringify(x));
const overlap = (a, b) => a[0] < b[1] && b[0] < a[1] && a[2] < b[3] && b[2] < a[3];
// 外觀檔 office3d-facade.js 的 site.walk（場景座標，2026-12-15 實測）：基地裡能走的鋪面、人行道、北側草地
const SITE_WALK = [[-20.72, 18.86, -13.84, 15.58], [-26.46, -20.72, -18.33, 15.58], [-28.05, -20.72, 10.27, 14.3], [-20.72, 18.86, -15.95, -13.84], [-34, 18.7, 15.58, 18.15], [-3.19, 3.19, 18.15, 18.33], [-2.87, 2.87, 18.33, 29.33]];

test('districts: 六區照 PR #136（含東南生活活動區）、批次 Z2–Z6、互不重疊、不壓主樓基地、在大地範圍內', () => {
  assert.deepEqual(J(D.DISTRICTS.map(d => [d.id, d.name, d.batch])), [['power', '電力公園', 'Z2'], ['ai', 'AI 伺服器園區', 'Z3'], ['finance', '金融街', 'Z4'], ['gov', '治理監控中心', 'Z5'], ['create', '創作區', 'Z5'], ['life', '生活活動區', 'Z6']]);
  const life = D.DISTRICTS.find(d => d.id === 'life'); assert.ok(life.rect[0] > 0 && life.rect[3] > 0, '生活活動區在東南（x>0、z>0 是南）');
  D.DISTRICTS.forEach((a, i) => {
    D.DISTRICTS.slice(i + 1).forEach(b => assert.ok(!overlap(a.rect, b.rect), `${a.id}×${b.id} 重疊`));
    assert.ok(!overlap(a.rect, D.SITE.rect), `${a.id} 壓到主樓基地`);
    assert.ok(a.rect[0] >= D.WORLD[0] && a.rect[1] <= D.WORLD[1] && a.rect[2] >= D.WORLD[2] && a.rect[3] <= D.WORLD[3]);
    const [x0, x1, z0, z1] = a.rect, g = a.gate; assert.ok((g[0] === x0 || g[0] === x1) && g[1] > z0 && g[1] < z1 || (g[1] === z0 || g[1] === z1) && g[0] > x0 && g[0] < x1, `${a.id} 區門在邊上`);
    assert.ok(a.moves.length >= 2, `${a.id} 列出要原樣搬進來的東西`);
  });
});

test('districts: 三個出口都在外觀檔原本可走的鋪面上；同一平面從正門走得到每一區（1 m 格子連通）', () => {
  Object.values(D.EXITS).forEach(([x, z]) => assert.ok(SITE_WALK.some(r => x >= r[0] && x <= r[1] && z >= r[2] && z <= r[3]), `出口 ${x},${z}`));
  const C = 1, W = D.WORLD, nx = Math.round((W[1] - W[0]) / C), nz = Math.round((W[3] - W[2]) / C), seen = new Uint8Array(nx * nz), q = [];
  const ok = (i, j) => { const x = W[0] + (i + 0.5) * C, z = W[2] + (j + 0.5) * C; return D.walk(x, z) === true; };
  Object.values(D.EXITS).forEach(([x, z]) => { const i = Math.floor((x - W[0]) / C), j = Math.floor((z - W[2]) / C); seen[j * nx + i] = 1; q.push([i, j]); });
  while (q.length) { const [i, j] = q.pop(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { const u = i + a, v = j + b; if (u < 0 || v < 0 || u >= nx || v >= nz || seen[v * nx + u] || !ok(u, v)) return; seen[v * nx + u] = 1; q.push([u, v]); }); }
  D.DISTRICTS.forEach(d => { const [cx, cz] = D.center(d), i = Math.floor((cx - W[0]) / C), j = Math.floor((cz - W[2]) / C); assert.equal(seen[j * nx + i], 1, `${d.name} 走得到`); });
});

test('districts: 基地外只有大道、支線、區域裡能走；區域邊有樹籬，只有區門能進', () => {
  assert.equal(D.walk(70, -103), false, '荒地'); assert.equal(D.walk(42.5, -10), false, '大道和區域之間的草地');
  assert.equal(D.walk(0, 0), null, '基地裡交給 1F 格子'); assert.equal(D.walk(40, 0), true, '環園大道'); assert.equal(D.walk(30, 16.9), true, '人行道延伸過車道口');
  assert.equal(D.walk(0, -25), true, '北側連絡道'); assert.equal(D.walk(75, -34), true, '區內');
  const p = D.DISTRICTS.find(d => d.id === 'power'); assert.equal(D.walk(p.rect[0] + 0.3, -45), false, '樹籬'); assert.equal(D.walk(p.rect[0] + 0.3, p.gate[1]), true, '區門');
  assert.equal(D.nameAt(75, -34), '電力公園'); assert.equal(D.nameAt(40, 0), '環園大道'); assert.match(D.nameAt(42.5, -28), /往電力公園/);
});

test('districts: 分區載入——60 m 內蓋、離開 80 m 才藏（遲滯不閃）、進室內全藏', () => {
  const p = D.DISTRICTS.find(d => d.id === 'power'), x0 = p.rect[0];
  let s = D.loadStep(null, { x: x0 - 50, z: -30 }); assert.equal(s.power, 'near');
  s = D.loadStep(s, { x: x0 - 70, z: -30 }); assert.equal(s.power, 'near', '60–80 m 之間維持原狀');
  s = D.loadStep(s, { x: x0 - 85, z: -30 }); assert.equal(s.power, 'far');
  s = D.loadStep(s, { x: x0 - 70, z: -30 }); assert.equal(s.power, 'far', '從遠處走回 70 m 還不蓋');
  s = D.loadStep(D.loadStep(null, { x: 75, z: -34 }), { x: 75, z: -34 }, { indoor: true }); assert.ok(Object.values(J(s)).every(v => v === 'hidden'));
  assert.deepEqual(J(D.LOAD), { near: 60, far: 80 }); assert.deepEqual(J(D.BUDGET), { calls: 150, tris: 150000, lights: 2 });
});

test('districts: 一鍵走到每一區——基地裡走格子到出口、外面每一段直線都走得到、終點在區內', () => {
  const walkLine = (a, b) => { const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.4); for (let k = 0; k <= n; k++) { const x = a.x + (b.x - a.x) * k / n, z = a.z + (b.z - a.z) * k / n; if (D.walk(x, z) !== true) return `${x.toFixed(1)},${z.toFixed(1)}`; } return ''; };
  D.DISTRICTS.forEach(d => {
    const r = D.route({ x: 0, z: 13 }, d.id); assert.ok(r, d.id); assert.ok(r.length < 260, `${d.id} ${r.length} m`);
    assert.equal(r.pts[0].grid, true, '先在基地裡走到出口'); assert.ok(Object.values(J(D.EXITS)).some(e => e[0] === r.pts[0].x && e[1] === r.pts[0].z));
    for (let i = 1; i < r.pts.length; i++) { assert.equal(r.pts[i].grid, false); assert.equal(walkLine(r.pts[i - 1], r.pts[i]), '', `${d.id} 第 ${i} 段`); }
    assert.equal(D.at(r.pts[r.pts.length - 1].x, r.pts[r.pts.length - 1].z).id, d.id);
  });
  const r = D.route({ x: -70, z: -12 }, 'power'); assert.equal(r.pts[0].x, -48, '在某區裡：從區門內側出發，不先走回中心');
});

test('districts: 手機預算——每區近景＋遠景、全區常駐都量過：繪製、三角形、點光都在預算內', () => {
  for (const lite of [true, false]) {
    const B = V.build(T, { lite }), w = V.stats(B.world.group);
    assert.ok(w.calls <= 8 && w.lights === 0 && w.tris < 20000, `全區常駐 ${JSON.stringify(w)}`);
    D.DISTRICTS.forEach(d => {
      const far = V.stats(B.D[d.id].far), near = B.D[d.id].buildNear(); near.visible = true; const n = V.stats(near);
      assert.equal(far.calls, 1, `${d.id} 遠景合成 1 次繪製`); assert.ok(far.tris < 200);
      assert.ok(n.calls + w.calls <= D.BUDGET.calls && n.tris + w.tris <= D.BUDGET.tris && n.lights <= D.BUDGET.lights, `${d.id} ${JSON.stringify(n)}`);
      near.traverse(o => { if (o.isMesh) assert.equal(o.castShadow, false, '分區物件不投即時陰影'); });
    });
  }
});

test('districts: 接進開放世界——基地外照分區判斷能不能走、一鍵走到某區、全區小地圖、室內藏起來；腳本順序對', () => {
  const ow = src('../dashboard/openworld.js'), html = src('../dashboard/office3d.html'), view = src('../dashboard/realism/districts.js'), o3 = src('../dashboard/office3d.js');
  assert.match(ow, /const free = \(fi, x, z\) => \{ if \(fi === GF && DW\) \{ const w = DW\.walk\(x, z\); if \(w !== null\) return w; \}/);
  assert.match(ow, /goDistrict: \(id, cb\) => goDistrict\(id, cb\)/); assert.match(ow, /function worldMap\(/); assert.match(ow, /DW\.route\(/);
  const i = s => html.indexOf(s); assert.ok(i('world/districts.js') > 0 && i('world/districts.js') < i('openworld.js'));
  assert.ok(i('realism/index.js') < i('realism/districts.js') && i('realism/districts.js') < i('openworld.js'));
  assert.match(view, /B\.root\.visible = outdoor/); assert.match(view, /O\.scene\.add\(B\.root\)/);
  assert.match(o3, /anchor\.distanceTo\(camera\.position\) > \(innerWidth < innerHeight \? 15 : 20\)/, '走遠時大樓裡的人名不浮在天上');
});
