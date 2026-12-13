import { pose, phaseAt } from './kinematics.js';
export function keyframes(m) {
  const [back, , drive] = m.tempo,
    total = m.tempo.reduce((a, b) => a + b) + 0.45;
  return [0.01, (0.3 + drive * 0.52) / total, (0.36 + drive) / total, 1 - (back * 0.5) / total];
}
const steel = '#98afc4',
  pad = '#235065',
  dark = '#172b43',
  gold = '#ffb35b',
  skin = '#eeb486',
  white = '#e5f2f6';
const shift = (p, dx, dy, dz = 0) => [p[0] + dx, p[1] + dy, p[2] + dz];
const lateral = (p, z) => [p[0], p[1], z];
const sidePoint = (p, side) => [0, p[1], -side * p[0]];
const halfway = (a, b) => a.map((v, i) => (v + b[i]) / 2);
function knot(m, t, load, player, highlight) {
  const p = pose(m.id, t, m.tempo),
    { id, u, front } = p,
    body = [],
    gear = [];
  const capsule = (list, name, a, b, r, color) => list.push({ name, a, b, r, color });
  const bar = (name, a, b, r, color = steel) => capsule(gear, name, a, b, r, color);
  const box = (name, a, size, color = dark) => gear.push({ name, a, size, color });
  const bone = (name, a, b, r, color) => capsule(body, name, a, b, r, color);
  const sphere = (name, a, r, color) => bone(name, a, a, r, color);
  const beam = (name, x, y, w, depth = 1.8, color = steel) => bar(name, [x, y, -w], [x, y, w], depth, color);
  const center = (point) => (front ? sidePoint(point, 1) : lateral(point, 0));
  const pelvis = center(p.hip),
    shoulder = center(p.shoulder),
    head = center(p.head);
  // Upper back rests on a fixed support. The narrower trunk pivots about it.
  const recoil = Math.sin(Math.PI * u) * Math.sin(4 * Math.PI * u) * load * 0.12;
  if (p.grip === 'bar' || p.cable) p.hand[1] += recoil;
  const shirt = player ? '#f7a643' : '#1cc1ac';
  const muscle = (pattern, base) => (highlight && pattern.test(m.muscles) ? '#ff785a' : base);
  const legs = muscle(/股四|臀|腿後|下肢/, '#406989'),
    arms = muscle(/肩|二頭|三頭/, shirt);
  const torso = muscle(/胸|背|軀幹|核心/, shirt);
  bone('軀幹', pelvis, shoulder, id === 'bridge' ? 7.35 : 9, torso);
  bone('鎖骨', shift(shoulder, 0, 0, -12), shift(shoulder, 0, 0, 12), id === 'bridge' ? 9 : 7.4, shirt);
  bone('頸', shoulder, head, 5, skin);
  sphere('頭', head, 12, skin);
  sphere('頭髮', shift(head, front ? 0 : -2, 4), 10.5, '#253347');
  for (const side of [-1, 1]) {
    const eye = shift(head, 10.9, 1, side * 4.5);
    sphere('眼', eye, 1.35, dark);
  }
  // Supports share their top surfaces with the root, foot or upper back anchor.
  const floorY = ['treadmill', 'bike'].includes(id) ? -10 : 0;
  box('地面', [0, floorY - 3, 0], [300, 6, 252], pad);
  box('後牆', [0, 115, -128], [300, 230, 4], dark);
  for (const k of [-1, 1]) box('側牆', [151 * k, 115, 0], [2, 230, 252], dark);
  if (p.seat) {
    const [x, y, w] = p.seat;
    const depth = id === 'bike' ? 9 : id === 'bridge' ? 28 : 36;
    if (id === 'bike') box('座墊', [x - 3, y - 3, 0], [14, 6, depth], pad);
    else box(id === 'pullup' ? '輔助踏台' : '座墊', [x, y - 3, 0], [w, 6, depth], pad);
    if (id === 'pullup') bar('連桿', [x, y - 4, 0], [66, y - 4, 0], 2);
    else {
      const bottom = id === 'rower' ? 16 : 1;
      bar('座桿', [x, bottom, 0], [x, y - 5, 0], 3);
      beam('底桿', x, bottom + 1, 23, 2);
    }
  }
  if (id === 'squat') {
    for (const k of [-1, 1]) {
      bar('架柱', [-58, 3, k * 55], [-58, 186, k * 55], 3);
      bar('底座', [-85, 3, k * 55], [54, 3, k * 55], 3);
      bar('安全桿', [-58, 33, k * 55], [48, 33, k * 55], 2.7, gold);
    }
    beam('架頂', -58, 185, 55, 3);
  }
  if (id === 'pullup') {
    for (const k of [-1, 1]) bar('立柱', [66, 2, k * 50], [66, 196, k * 50], 3);
    beam('支撐', 66, 196, 50, 3);
    for (let j = 0; j < 6; j++)
      box('輔助配重', [66, 6 + j * 5 + 33 * (1 - u), 0], [20, 4.5, 33], j < load ? gold : steel);
  }
  if (id === 'treadmill') {
    box('跑帶', [2, -2, 0], [147, 6, 69], dark);
    // Belt ticks are painted inside the belt surface by the view, not solid obstacles.
    for (const k of [-1, 1]) bar('扶手', [71, 0, 34 * k], [54, 112, 34 * k], 3);
    box('儀表', [57, 115, 0], [16, 10, 71], pad);
  }
  if (id === 'bike') {
    bar('飛輪架', [-23, 2, 0], [27, 4, 0], 3);
    bar('前架', [43, 1, 0], [56, 102, 0], 3);
    bar('龍骨', [-21, 56, 0], [38, 14, 0], 3);
    beam('飛輪', -5, 30, 1, 10, dark);
    beam('軸心', -5, 30, 10, 2.3);
  }
  if (id === 'rower') bar('滑軌', [-99, 15, 0], [1, 15, 0], 2.5);
  if (id === 'legpress') {
    for (const k of [-1, 1]) {
      bar('靠背', [-96, 83, k * 7], [-43, 30, k * 7], 4, pad);
      bar('斜軌', [-16, 25, k * 35], [98, 99, k * 35], 3);
    }
  }
  const grips = [],
    feet = [];
  for (const side of [-1, 1]) {
    const label = side === 1 ? '右' : '左';
    const foot = side === -1 && p.farFoot ? p.farFoot : p.ankle;
    const k = side === -1 && p.farKnee ? p.farKnee : p.knee;
    const base = shift(pelvis, 0, 0, side * (id === 'bike' ? 11 : id === 'swing' ? 13.5 : 8.5));
    const width = id === 'bike' ? 20 : id === 'swing' ? 26 : 11;
    const ankle = front ? [0, foot[1], side * Math.abs(foot[0])] : lateral(foot, side * width);
    const knee = front ? [k[0] * 0.5, k[1], side * 16] : lateral(k, side * width);
    const shoe = shift(ankle, 0, -3.5);
    feet.push(ankle);
    sphere(label + '臀', base, 9, navy());
    bone(label + '大腿', base, knee, 6, legs);
    bone(label + '小腿', knee, ankle, 4.6, navy());
    // Kneeling and staggered supports load the toe with a raised heel.
    const toeDrop = id === 'lunge' && side === -1 ? 5 : id === 'plank' ? 3 : 0;
    bone(label + '足', shift(shoe, -4, 0), shift(shoe, 10, -toeDrop), 3.5, white);
    if (id === 'bike') {
      box(label + '踏板', shift(ankle, 2, -8.5), [19, 3, 11], gold);
      bar('曲柄', [-5, 30, 9 * side], shift(ankle, 2, -9, -side * 8), 1.55);
    }
    if (['rower', 'seatedrow'].includes(id)) box('腳托', shift(ankle, 1, -9), [23, 4, 13], gold);
    if (id === 'legpress') {
      const end = shift(ankle, 17, -3.5);
      box('腳板', end, [7, 45, 21], pad);
      bar('配重片', shift(end, 0, 0, side * 17), shift(end, 0, 0, side * 21), 9, gold);
    }
    const root = shift(shoulder, 0, 0, side * 16);
    let elbow = lateral(p.elbow, side * 22),
      hand = lateral(p.hand, side * 25);
    // The diagram draws a 5 cm palm. The physical hand sphere is 4.4 cm.
    if (id === 'plank') hand[1] = 4.4;
    if (id === 'curl') {
      hand[2] = side * 33;
      elbow[2] = side * 25;
    }
    if (id === 'pushdown') {
      hand[0] += 8;
      elbow[0] += 8;
    }
    if (id === 'seatedrow') hand[0] += 2 * u;
    if (id === 'swing') {
      hand[2] = side * 7;
      elbow[2] = side * 15;
    }
    if (id === 'fly') {
      // Chest fly follows an arc in the transverse plane, keeping the elbow soft.
      const theta = ((82 - 83.5 * u) * Math.PI) / 180;
      elbow = shift(root, 29 * Math.cos(theta), -5, side * 29 * Math.sin(theta));
      hand = shift(elbow, 28 * Math.cos(theta - 0.2), -3, side * 28 * Math.sin(theta - 0.2));
    } else if (id === 'stretch') {
      elbow = side < 0 ? sidePoint(p.elbow, 1) : shift(root, 0, -28, 12);
      hand = side < 0 ? sidePoint(p.hand, 1) : shift(elbow, 5, -24, 5);
    } else if (id === 'treadmill' && side === -1) {
      const other = pose(id, (t + 0.5) % 1, m.tempo);
      elbow = lateral(other.elbow, -22);
      hand = lateral(other.hand, -25);
    }
    // The palm touches the cylindrical grip tangentially. No hand exemption in the checker.
    const grip = ['bar', 'fixed', 'dumbbell', 'bell'].includes(p.grip) || p.cable;
    const pivot = hand;
    if (grip) {
      const dx = elbow[0] - pivot[0],
        dy = elbow[1] - pivot[1],
        d = Math.hypot(dx, dy);
      hand = shift(pivot, (6 * dx) / d, (6 * dy) / d);
      grips.push(pivot);
    }
    bone(label + '上臂', root, elbow, 4.7, arms);
    bone(label + '前臂', elbow, hand, 3.6, skin);
    sphere(label + '手', hand, 4.4, white);
    if (grip) {
      const anchor = { center: pivot, normal: hand.map((v, j) => (v - pivot[j]) / 6) };
      body.at(-1).anchor = anchor;
      body.at(-2).anchor = anchor;
    }
    if (p.grip === 'dumbbell') {
      bar('啞鈴柄', shift(pivot, 0, 0, -8), shift(pivot, 0, 0, 8), 1.6);
      for (const j of [-1, 1])
        bar('啞鈴片', shift(pivot, 0, 0, j * 10), shift(pivot, 0, 0, j * 12), 5 + load * 0.6, gold);
    }
    if (id === 'fly') {
      const wheel = [-30, 145, side * 107];
      bar('雙滑輪柄', shift(pivot, 0, 0, -6), shift(pivot, 0, 0, 6), 1.6);
      bar('側拉索', shift(pivot, 0, 0, side * 6), wheel, 0.7, white);
      tower(wheel, side);
    }
  }
  function navy() {
    return '#304869';
  }
  function tower(wheel, side) {
    const [x, y, z] = wheel;
    bar('滑輪', [x, y, z - 2], [x, y, z + 2], 5, gold);
    bar('塔柱', [x, 2, z + side * 7], [x, y, z + side * 7], 2);
    bar('垂直拉索', [x, 2, z], [x, y, z], 0.65, white);
    for (let i = 0; i < 6; i++)
      box('配重片', [x, 4 + i * 4.5 + u * 23 + recoil, z], [15, 3.8, 19], i < load ? gold : steel);
  }
  if (grips.length && p.grip !== 'dumbbell' && id !== 'fly') {
    const pivot = halfway(grips[0], grips[1]);
    const w = p.grip === 'bar' ? 68 : id === 'swing' ? 13 : 34;
    beam('握桿', pivot[0], pivot[1], w, 1.6, white);
    if (p.grip === 'bar')
      for (const k of [-1, 1])
        for (let j = 0; j < load; j++) {
          bar(
            '槓片',
            shift(pivot, 0, 0, k * (51 + j * 5 + recoil)),
            shift(pivot, 0, 0, k * (52 + j * 5 + recoil)),
            11,
            j ? gold : dark
          );
        }
    if (p.grip === 'bell') {
      const bell = shift(pivot, 0, -21);
      for (const k of [-1, 1]) bar('壺鈴環', shift(pivot, 0, 0, k * 13), shift(bell, 0, 6), 1.2);
      bar('壺鈴', bell, bell, 8, gold);
    }
    if (p.cable) {
      const end = lateral(p.cable, 0);
      bar('拉索', pivot, end, 0.68, white);
      if (id === 'lat') {
        bar('頂架', end, [85, 213, 0], 2);
        tower([85, 213, 0], 1);
      } else tower(end, 1);
    }
    if (id === 'pullup') for (const k of [-1, 1]) bar('吊桿', shift(pivot, 0, 0, k * 34), [66, 196, k * 50], 2);
    if (id === 'bike') bar('手把立桿', pivot, [56, 102, 0], 1.6);
  }
  return { body, gear, grips, feet, phase: p.phase };
}

// The continuous path is defined here, not reconstructed from screenshots. On
// each time interval endpoints are affine, except for a unit grip normal.
// Clock changes only reparameterise this curve. An indexed control polygon also
// gives the offline checker a finite set of spans to certify.
export const SPANS = 80;
const lerp3 = (p, q, t) => p.map((v, j) => v + (q[j] - v) * t);
export const bodyTypes = ['纖細', '標準', '厚實'];
export function control(m, index, load, player = false, visual = true) {
  const f = knot(m, Math.max(0, index) / SPANS, load, player, visual);
  if (index === -1) {
    // Assisted docking: lightly unweight the pads and open the hands. The
    // carriage, seat rails and grips stay rigidly aligned on this short ramp.
    f.feet = f.feet.map((p) => shift(p, 0, 0.9));
    f.grips = f.grips.map((p) => shift(p, 0, 0.9));
    for (const part of f.body) {
      part.a = shift(part.a, 0, 0.9);
      part.b = shift(part.b, 0, 0.9);
    }
    for (const g of f.gear)
      if (
        !g.name.endsWith('牆') &&
        !['地面', '跑帶', '座墊', '腳托', '左踏板', '右踏板', '腳板', '輔助踏台'].includes(g.name)
      ) {
        g.a = shift(g.a, 0, 0.9);
        if (g.b) g.b = shift(g.b, 0, 0.9);
      }
    for (const part of f.body)
      if (part.anchor && part.name.endsWith('手')) {
        part.anchor.center = shift(part.anchor.center, 0, 0.9);
      }
  }
  return f;
}
export function span(m, i, load = 1, player = false, visual = true) {
  const start = control(m, i, load, player, visual),
    end = control(m, i + 1, load, player, visual);
  const dock = i === -1;
  function part(a, b, u) {
    const p = { ...a, a: lerp3(a.a, b.a, u) };
    if (a.b) p.b = lerp3(a.b, b.b, u);
    if (a.anchor) {
      const n = lerp3(a.anchor.normal, b.anchor.normal, u),
        c = lerp3(a.anchor.center, b.anchor.center, u);
      const d = (6 + (dock ? 1 - u : 0)) / Math.hypot(...n);
      p.b = c.map((v, j) => v + n[j] * d);
      if (a.name.endsWith('手')) p.a = p.b;
    }
    return p;
  }
  return {
    start,
    end,
    dock,
    part,
    at(u) {
      const blend = (key) => start[key].map((v, j) => part(v, end[key][j], u));
      return {
        body: blend('body'),
        gear: blend('gear'),
        feet: start.feet.map((v, j) => lerp3(v, end.feet[j], u)),
        grips: start.grips.map((v, j) => lerp3(v, end.grips[j], u))
      };
    }
  };
}
export function rig(m, t, load = 1, player = false, highlight = true, build = 1, mirror = false, dock = 0) {
  const x = Math.max(0, Math.min(1, t)) * SPANS;
  const i = dock > 0 ? -1 : Math.min(SPANS - 1, Math.floor(x));
  const data = span(m, i, load, player, highlight).at(dock > 0 ? 1 - dock : x - i);
  for (const b of data.body) {
    if (/上臂|大腿|小腿|頭髮|頭$/.test(b.name)) b.r *= [0.9, 1, 1.04][build];
  }
  if (mirror) {
    const flip = (p) => [p[0], p[1], -p[2]];
    for (const o of [...data.body, ...data.gear]) {
      o.a = flip(o.a);
      if (o.b) o.b = flip(o.b);
    }
    data.feet = data.feet.map(flip);
    data.grips = data.grips.map(flip);
  }
  return { ...data, phase: phaseAt(t, m.tempo).phase };
}
