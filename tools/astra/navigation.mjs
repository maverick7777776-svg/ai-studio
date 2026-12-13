import { writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { createCrew, route, approach } from '../../dashboard/yuyu-office/astra/world.js';
import { plans, spawn } from '../../dashboard/yuyu-office/astra/floors.js';
import { seats } from '../../dashboard/yuyu-office/astra/meeting.js';
import { walkPadding, peerSpacing, bayPadding, clearance } from '../../dashboard/yuyu-office/astra/passage.js';
const rows = [];
for (const [i, f] of plans.entries()) {
  const crew = createCrew().filter((a) => a.floor === i + 1);
  for (const a of crew) {
    const paths = {};
    const targets = { spawn, lift: approach(f[0]), stairs: approach(f[1]) };
    for (const item of f.filter((o) => o.kind === 'meeting')) {
      for (const [k, p] of seats(f, item).entries()) targets[item.name + k] = p;
    }
    for (const [name, start] of Object.entries(targets)) {
      let p = start,
        min = clearance(f, p, p);
      const path = route(f, p, a.home);
      assert.ok(path.length || (a.home.x === p.x && a.home.z === p.z), name);
      for (const q of path) {
        assert.ok(q.x === p.x || q.z === p.z);
        min = Math.min(min, clearance(f, p, q));
        p = q;
      }
      assert.ok(min > 0, name + ' ' + a.id + ' ' + min);
      paths[name] = { segments: path.length, min };
    }
    rows.push({ floor: i + 1, id: a.id, station: a.seat.name, home: a.home, paths });
  }
}
const all = rows.flatMap((r) => Object.values(r.paths));
const result = {
  radius: walkPadding,
  peerSpacing,
  machine: bayPadding,
  minMetres: Math.min(...all.map((p) => p.min)),
  paths: all.length,
  segments: all.reduce((sum, r) => sum + r.segments, 0)
};
console.log(result);
await writeFile('docs/astra63/routes.json', JSON.stringify({ ...result, rows }, null, 2) + '\n');
