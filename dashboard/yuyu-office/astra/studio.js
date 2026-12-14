import { pose, offset } from './kinematics.js';

// A paired, orthographic vector view keeps the left and right examples at the same scale.
export function drawLesson(canvas, m, t, visual, correction, load, practice, lag) {
  const c = canvas.getContext('2d'),
    gold = '#ffcc76',
    mint = '#75efcd',
    ink = '#102636',
    white = '#eef8fc',
    steel = '#94aebf',
    coral = '#ff8c76';
  const w = canvas.width,
    h = canvas.height;
  c.clearRect(0, 0, w, h);
  const g = c.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#113644');
  g.addColorStop(1, '#172639');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  for (let i = 0; i <= w; i += 32) {
    c.fillStyle = '#ffffff09';
    c.fillRect(i, 0, 1, h);
    c.fillRect(0, i, w, 1);
  }
  c.fillStyle = '#ffffff25';
  c.fillRect(w / 2, 18, 1, h - 36);
  for (const side of [0, 1]) {
    const color = side ? gold : mint;
    const p = pose(m.id, side && practice ? (t + 1 - lag) % 1 : t, m.tempo);
    const { id, u, hip, shoulder, head, knee, ankle, farKnee, farFoot, elbow, hand, cable, seat, grip, front, center } =
      p;
    c.save();
    c.translate(w * (side ? 0.75 : 0.25), h - 55);
    c.scale(1.58, -1.58);
    function line(a, b, r, col) {
      c.lineWidth = r;
      c.strokeStyle = col;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(...a);
      c.lineTo(...b);
      c.stroke();
    }
    function dot(a, r, col) {
      c.beginPath();
      c.arc(...a, r, 0, Math.PI * 2);
      c.fillStyle = col;
      c.fill();
    }
    function label(x, y, s, col = white, font = 11) {
      c.save();
      c.translate(x, y);
      c.scale(1, -1);
      c.font = 'bold ' + font + 'px sans-serif';
      c.textAlign = 'center';
      c.fillStyle = col;
      c.fillText(s, 0, 0);
      c.restore();
    }
    function wheel(pt, r) {
      dot(pt, r, ink);
      dot(pt, r * 0.81, steel);
      dot(pt, r * 0.63, '#263c51');
      dot(pt, r * 0.24, gold);
    }
    const mirror = (point) => [-point[0], point[1]];
    line([-115, 0], [115, 0], 2, '#8cb0b7');
    label(0, 231, side ? (practice ? '你  /  跟做' : '你  /  預習') : '舉岳人  /  示範', color, 14);
    if (cable) {
      const [x, y] = cable;
      for (const k of id === 'fly' ? [1, -1] : [1]) {
        let X = k * x;
        if (id === 'lat') X = -75;
        line([X, 3], [X, y], 6, steel);
        line([X, y], [k * x, y], 5, steel);
        line([X - 11, 3], [X + 11, 3], 5, steel);
        line([X, 20], [X, y], 1, white);
        for (let j = 0; j < 6; j++)
          line([X - 10, 6 + j * 5 + u * 18], [X + 10, 6 + j * 5 + u * 18], 4, j < load ? gold : '#537184');
        line([k * x, y], [k * hand[0], hand[1]], 1.6, white);
        wheel([k * x, y], 6);
      }
    }
    if (id === 'pullup') {
      line([65, 3], [65, 198], 6, steel);
      line([65, 198], hand, 5, steel);
      line([65, seat[1]], [4, seat[1]], 5, steel);
      for (let j = 0; j < 4; j++) line([53, 5 + j * 6 + (1 - u) * 34], [77, 5 + j * 6 + (1 - u) * 34], 5, steel);
    }
    if (seat) {
      const [x, y, width] = seat;
      line([x - width / 2, y - 3], [x + width / 2, y - 3], 7, '#678697');
      if (id !== 'pullup') line([x, y - 6], [x, id === 'rower' ? 18 : 3], 5, steel);
      if (id === 'rower') line([-89, 16], [19, 16], 5, steel);
      else if (id !== 'pullup') line([x - 15, 3], [x + 15, 3], 5, steel);
    }
    if (id === 'legpress') {
      line([-40, 38], [-90, 88], 9, '#678697');
      line([6, 48], [85, 93], 4, steel);
      line([ankle[0] + 16, ankle[1] - 16], [ankle[0] - 3, ankle[1] + 16], 5, steel);
    }
    if (id === 'treadmill') {
      line([-64, -4], [82, -4], 9, steel);
      for (let j = 0; j < 10; j++) {
        const x = -60 + ((j * 14 + 140 - 100 * t) % 140);
        line([x, -3], [x + 4, -3], 2, ink);
      }
      line([77, 1], [65, 118], 5, steel);
      line([54, 120], [75, 125], 7, ink);
    }
    if (id === 'bike') {
      wheel([-5, 30], 24);
      line([-5, 30], [-24, 74], 5, steel);
      line([-5, 30], [44, 45], 5, steel);
      line([44, 4], hand, 5, steel);
      line(ankle, farFoot, 3, steel);
    }
    if (id === 'rower') line([33, 3], [36, 32], 5, steel);
    if (id === 'squat') {
      line([-85, 3], [-85, 159], 6, steel);
      line([-94, 3], [-67, 3], 5, steel);
      line([-85, 40], [-51, 40], 4, steel);
      line([-85, 158], [-60, 158], 5, steel);
      for (let y = 58; y <= 147; y += 12) dot([-85, y], 1.6, ink);
    }
    if (id === 'legpress') wheel([ankle[0] + 16, ankle[1] - 15], 8);
    if (['plank', 'stretch', 'lunge'].includes(id)) line([-103, -2], [99, -2], 4, mint);
    const legColor = visual && /股四|下肢|腿後|臀/.test(m.muscles) ? coral : '#6c8fc2';
    const armColor = visual && /二頭|三頭|肩/.test(m.muscles) ? coral : color;
    function leg(k, a, col) {
      line(hip, k, 13, col);
      line(k, a, 10, col);
      const tip = id === 'plank' ? 3 : id === 'lunge' && a === farFoot ? 5 : 0;
      line([a[0] - 3, a[1] - 3.5], [a[0] + 10, a[1] - 3.5 - tip], 7, white);
    }
    if (farKnee) leg(farKnee, farFoot, '#567086');
    if (front) {
      if (id === 'fly') {
        line(shoulder, mirror(elbow), 10, armColor);
        line(mirror(elbow), mirror(hand), 8, white);
      } else line(shoulder, [-30, hip[1] + 8], 9, white);
    }
    leg(knee, ankle, legColor);
    line(hip, shoulder, 19, color);
    if (visual && /胸|背|核心|軀幹/.test(m.muscles)) line(center, shoulder, 14, coral);
    line(shoulder, head, 10, '#edbc9b');
    dot(head, 14, '#f5c59d');
    dot([head[0] - 2, head[1] + 7], 12, '#242737');
    dot([head[0] + 8, head[1] + 1], 1.5, ink);
    line(shoulder, elbow, 10, armColor);
    line(elbow, hand, 8, '#edbc9b');
    dot(hand, 5, white);
    if (grip === 'bar' || grip === 'dumbbell') wheel(hand, grip === 'bar' ? 12 + load : 7 + load / 2);
    if (grip === 'bell') {
      line(hand, [hand[0], hand[1] - 9], 4, steel);
      dot([hand[0], hand[1] - 15], 9, gold);
    }
    if (id === 'bike') for (const a of [ankle, farFoot]) line([a[0] - 7, a[1] - 7], [a[0] + 7, a[1] - 7], 3, ink);
    if (visual) {
      dot(center, 5, ink);
      dot(center, 3.4, gold);
      const pt = /股四|臀|腿後/.test(m.muscles) ? hip : hand;
      const a = pose(id, 0.3 / (m.tempo.reduce((a, b) => a + b) + 0.45), m.tempo);
      const b = pose(id, (0.31 + m.tempo[2]) / (m.tempo.reduce((a, b) => a + b) + 0.45), m.tempo);
      const key = pt === hip || id === 'pullup' ? 'hip' : 'hand';
      const angle = (Math.atan2(b[key][1] - a[key][1], b[key][0] - a[key][0]) * 180) / Math.PI;
      const start = [pt[0] + (pt[0] > 40 ? -23 : 22), Math.min(pt[1], 163)],
        end = offset(start, 27, angle);
      line(start, end, 2.4, mint);
      for (const k of [-1, 1]) line(end, offset(end, 8, angle + k * 146), 2.4, mint);
      if (side && correction) {
        const joint = /膝|腳|步/.test(m.cue) ? knee : /肘|臂|手/.test(m.cue) ? elbow : hip;
        c.strokeStyle = coral;
        c.lineWidth = 2;
        c.beginPath();
        c.arc(...joint, 12, 0, 7);
        c.stroke();
        label(0, -21, m.cue, coral);
      } else label(0, -21, m.phases[p.phase] + ' · ' + (p.phase === 1 ? '吐氣' : '自然吸氣'), color);
    }
    c.restore();
  }
}
