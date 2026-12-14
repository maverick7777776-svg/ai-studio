import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { officeShapes } from '../dashboard/yuyu-office/astra/primitives.js';
import { Object3D, Vector3 } from 'three';
import { portrait } from '../dashboard/yuyu-office/astra/actors.js';
import { equipment } from '../dashboard/yuyu-office/astra/equipment.js';
import { bayPadding, blocked, createCrew, avatar } from '../dashboard/yuyu-office/astra/world.js';
import { plans } from '../dashboard/yuyu-office/astra/floors.js';
const shapes = officeShapes(T);
// Work in metres relative to each actor / station. Max radial extent bounds
// every yaw, because the rotation around the Y axis preserves this distance.
// Shadow decals have no solid geometry. Include the player's locator and hair.

function probe() {
  let radius = 0,
    floor = Infinity,
    dx = 0,
    dz = 0,
    scale = 1;
  const o = new Object3D(),
    pt = new Vector3();
  const emit =
    (g) =>
    (x, y, z, w, h, d, col, finish, rx = 0, ry = 0, rz = 0) => {
      o.position.set(x, y, z);
      o.scale.set(w, h, d);
      o.rotation.set(rx, ry, rz);
      o.updateMatrix();
      const pos = g.getAttribute('position');
      for (let i = 0; i < pos.count; i++) {
        pt.fromBufferAttribute(pos, i).applyMatrix4(o.matrix).multiplyScalar(scale);
        radius = Math.max(radius, pt.x * pt.x + pt.z * pt.z);
        floor = Math.min(floor, pt.y);
        dx = Math.max(dx, Math.abs(pt.x));
        dz = Math.max(dz, Math.abs(pt.z));
      }
    };
  return {
    origin(x, y, z, angle, s) {
      scale = s;
    },
    ao() {},
    box: emit(shapes.box),
    ball: emit(shapes.ball),
    tube: emit(shapes.tube),
    read: () => ({ radius: Math.sqrt(radius), floor, dx, dz })
  };
}
test('6F station clearance from actual mesh vertices, including walking toe pitch', () => {
  const crew = [avatar(), ...createCrew().filter((a) => a.floor === 6 || a.id === 'boss')];
  const actor = probe();
  for (const a of crew)
    for (let j = 0; j <= 24; j++) {
      const phase = (j * Math.PI) / 12;
      for (const mode of ['走動', '健身', '交談']) {
        portrait(actor, { ...a, mode, moving: mode === '走動', walk: phase / 5.9 }, phase);
      }
    }
  const { radius, floor } = actor.read();
  assert.ok(floor > 0.012, 'shoe under 6F floor at ' + floor);
  assert.ok(radius > 0.5 && radius < 0.67);
  for (const station of plans[5].filter((o) => o.kind === 'machine' || o.kind === 'mat')) {
    const machine = probe();
    equipment(machine, { ...station, x: 0, z: 0 });
    const { dx, dz } = machine.read();
    const xLimit = station.w / 2 + bayPadding,
      zLimit = station.d / 2 + bayPadding;
    assert.ok(xLimit - dx - radius > 0.02 && zLimit - dz - radius > 0.02, station.name);
    assert.ok(blocked([station], station.x + xLimit - 0.001, station.z));
    assert.ok(blocked([station], station.x, station.z - zLimit + 0.001));
  }
});
