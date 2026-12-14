import { writeFile } from 'node:fs/promises';
import { Object3D, Vector3 } from 'three';
import * as Three from 'three';
import { officeShapes } from '../../dashboard/yuyu-office/astra/primitives.js';
import { portrait } from '../../dashboard/yuyu-office/astra/actors.js';
import { createCrew } from '../../dashboard/yuyu-office/astra/world.js';
import { dress, looks } from '../../dashboard/yuyu-office/astra/boss-reference.js';
const crew = createCrew();
const boss = crew.find((a) => a.id === 'boss');
const shapes = officeShapes(Three);
function measure(i) {
  dress(boss, i);
  let lowest = Infinity,
    highest = -Infinity,
    chin = Infinity,
    head = false;
  const root = new Object3D(),
    object = new Object3D(),
    point = new Vector3();
  const shape =
    (geometry) =>
    (x, y, z, w, h, d, color, mat, rx = 0, ry = 0, rz = 0) => {
      object.position.set(x, y, z);
      object.rotation.set(rx, ry, rz);
      object.scale.set(w, h, d);
      object.updateMatrix();
      const pos = geometry.getAttribute('position');
      for (let k = 0; k < pos.count; k++) {
        point.fromBufferAttribute(pos, k).applyMatrix4(object.matrix).applyMatrix4(root.matrix);
        if (head) chin = Math.min(chin, point.y);
        // The bottom of the visible shoe, excluding the support pedestal.
        if (!head && y < 0.2 && w > 0.15) lowest = Math.min(lowest, point.y);
        highest = Math.max(highest, point.y);
      }
    };
  portrait(
    {
      origin(x, y, z, angle, s) {
        root.scale.setScalar(s);
        root.position.set(x, y, z);
        root.updateMatrix();
        head = y > 0;
      },
      ao() {
        return false;
      },
      box: shape(shapes.box),
      ball: shape(shapes.ball),
      tube: shape(shapes.tube)
    },
    boss,
    0,
    true
  );
  return {
    name: looks[i],
    palette: boss.appearance,
    chin,
    highest,
    lowest,
    headFraction: (highest - chin) / (highest - lowest)
  };
}
const list = crew.map((a) =>
  [
    a.id,
    a.name,
    a.title,
    a.floor,
    a.workplace,
    a.shift + '–' + (a.shift + 9),
    a.buddy,
    a.personality,
    a.specialty,
    a.task,
    a.line,
    a.appearance.suit
  ]
    .map((v) => String(v).replaceAll('|', '／'))
    .join('|')
);
await writeFile(
  'docs/astra63/roster.md',
  '# 常駐名冊 · 100 人\n\n|ID|姓名|職稱|樓層|工作站|值班|搭檔|個性|專長|任務|對話|服裝|\n|' +
    Array(12).fill('---').join('|') +
    '|\n' +
    list.map((r) => '|' + r + '|').join('\n') +
    '\n'
);
await writeFile(
  'docs/astra63/looks.json',
  JSON.stringify(
    looks.map((_, i) => measure(i)),
    null,
    2
  ) + '\n'
);
