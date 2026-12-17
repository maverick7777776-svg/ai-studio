import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

// The headless layout tests use the vendored Three build and real zoning/roster.
// Playwright exercises actual canvas drawing, model mounting and WebGL separately.
function studio() {
  const graphics = {
    fillRect() {},
    strokeRect() {},
    fillText() {},
    createRadialGradient: () => ({ addColorStop() {} }),
  };
  const context = vm.createContext({
    document: { createElement: () => ({ getContext: () => graphics }) },
    AI_SERVER: { plan: [], mountModel() {}, releaseModel() {} },
    NEWSWALL: { S: {} },
  });
  context.self = context.window = context;
  for (const file of [
    'vendor/three.min',
    'roster',
    'world/zoning',
    'world/districts',
    'studio/kit',
    'studio/people',
    'studio/equipment',
    'studio/places',
  ])
    vm.runInContext(readFileSync(new URL('../dashboard/' + file + '.js', import.meta.url), 'utf8'), context);
  context.Yard.walls = (s) => {
    s.screens = [];
    s.display = (_g, _w, _h, kind) => s.screens.push(kind);
  };
  return context;
}

test('studio | 18 區都有在職成員、座位、螢幕與能動的手，離區釋放場景', () => {
  const { Yard, THREE } = studio();
  const scene = new THREE.Scene();
  assert.deepEqual(
    [...Yard.order],
    'finance power ai gov create life RF 9F 8F 7F 6F 5F 4F 3F 2F 1F B1 B2'.split(' '),
  );
  for (const id of Yard.order) {
    const s = Yard.build(id, scene, true);
    assert.equal(s.root.parent, scene);
    assert.ok(
      s.actors.some((a) => a.sit),
      id,
    );
    assert.equal(new Set(s.actors.map((a) => a.id)).size, s.actors.length, id);
    assert.ok(s.screens.length > 0, id);
    assert.ok(s.points.length >= s.stops.length, id);
    for (const a of s.actors) {
      assert.ok(a.role, id + ' missing role ' + a.id);
      const old = a.arms[1].hand.position.clone();
      a.pose(0.51);
      assert.ok(old.distanceTo(a.arms[1].hand.position) > 1e-6, id + ' frozen ' + a.id);
      if (a.sit) assert.ok(a.legs[0].knee.position.z > 0.3);
    }
    s.sync();
    for (const o of scene.children)
      if (o.isInstancedMesh) {
        assert.ok(o.instanceMatrix.array.every(Number.isFinite), id);
      }
    const blocked = (x, z) =>
      s.rects.some(([a, b, c, d]) => x > a - 0.235 && x < b + 0.235 && z > c - 0.235 && z < d + 0.235);
    assert.ok(!blocked(0, 3.29), id + ' spawn');
    if (id === '1F') {
      assert.equal(s.doors.length, 2);
      for (let z = -5; z < 3.3; z += 0.08) assert.ok(!blocked(0, z), 'blocked door path');
    }
    s.dispose();
    assert.equal(scene.children.length, 0, id);
  }
});

test('studio | 教學模型、四站、工具及證據桌都沿用原識別碼', () => {
  const { Yard } = studio();
  const keys = (id) => Array.from(Yard.getStops(id), ([key]) => key);
  assert.deepEqual(keys('ai'), ['hub', ...Array.from({ length: 14 }, (_, i) => 'ep' + (i + 1))]);
  assert.deepEqual(keys('power'), ['p-gen', 'p-grid', 'p-storage', 'p-fuelcell']);
  assert.deepEqual(keys('life'), ['life-rest', 'life-food', 'life-event', 'life-run']);
  assert.deepEqual(keys('finance'), ['scan', 'quant', 'macro']);
  assert.deepEqual(keys('gov'), ['gov', 'secretary']);
  assert.deepEqual(keys('create'), ['create', 'gallery']);
  assert.ok(keys('3F').includes('quant') && keys('2F').includes('meet') && keys('1F').includes('door'));
});
