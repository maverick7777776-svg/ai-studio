// Sagittal exercise study in centimetres. Front view for horizontal adduction and lateral flexion.
const rad = Math.PI / 180;
/** @param {number[]} point @param {number} r @param {number} degrees */
export function offset([x, y], r, degrees) {
  return [x + r * Math.cos(degrees * rad), y + r * Math.sin(degrees * rad)];
}
/** @param {number[]} root @param {number[]} target @param {number} a @param {number} b */
export function joint([x, y], [u, v], a, b, side = 1) {
  const d = Math.max(0.001, Math.hypot(u - x, v - y)),
    along = (a * a - b * b + d * d) / (2 * d);
  const normal = (side * Math.sqrt(Math.max(0, a * a - along * along))) / d;
  return [x + ((u - x) * along) / d - (v - y) * normal, y + ((v - y) * along) / d + (u - x) * normal];
}
export const blend = (a, b, t) => a + (b - a) * t;
export function phaseAt(t, tempo) {
  const [back, pause, drive] = tempo,
    total = drive + pause + back + 0.45;
  const s = t * total;
  const smooth = (x) => x * x * (3 - 2 * x);
  if (s < 0.3) return { phase: 0, lift: 0 };
  if (s < drive + 0.3) return { phase: 1, lift: smooth((s - 0.3) / drive) };
  if (s < drive + pause + 0.45) return { phase: 2, lift: 1 };
  return { phase: 3, lift: 1 - smooth((s - drive - pause - 0.45) / back) };
}
export function pose(id, t, tempo) {
  const { lift: u, phase } = phaseAt(t, tempo),
    v = 1 - u,
    theta = 360 * t;
  let hip = [-5, 87],
    tilt = 90,
    ankle = [0, 7],
    farFoot = null,
    hand,
    elbow,
    seat,
    cable,
    grip,
    headAngle,
    front = false;
  switch (id) {
    case 'squat':
      hip = [-27 + 22 * u, 45 + 42 * u];
      tilt = 61 + 27 * u;
      break;
    case 'hinge':
    case 'swing':
      hip = [-27 + 22 * u, 73 + 14 * u];
      tilt = 23 + 65 * u;
      break;
    case 'lunge':
      hip = [-32, 51 + 30 * u];
      farFoot = [-77, 12];
      tilt = 83;
      break;
    case 'bench':
      hip = [-3, 53];
      tilt = 180;
      headAngle = 155;
      ankle = [57, 7];
      seat = [-41, 44, 102];
      break;
    case 'lat':
    case 'seatedrow':
      hip = [-13, 52];
      ankle = id === 'lat' ? [28, 7] : [61, 28];
      seat = [-10, 43, 49];
      tilt = 95 + 6 * u;
      break;
    case 'pullup':
      hip = [0, 90 + 43 * u];
      ankle = [4, 10 + 43 * u];
      seat = [4, ankle[1] - 7, 42];
      break;
    case 'legpress':
      hip = [-35, 47];
      tilt = 135;
      ankle = [4 + 34 * u, 61 + 22 * u];
      seat = [-41, 38, 41];
      break;
    case 'bridge':
      hip = [-44 + Math.cos(31 * v * rad) * 52, 57 - Math.sin(31 * v * rad) * 52];
      tilt = 180 - 31 * v;
      ankle = [52, 7];
      seat = [-59, 48, 30];
      headAngle = 134;
      break;
    case 'plank':
      hip = [-16, 40 + 1.5 * u];
      tilt = 7;
      headAngle = -20;
      ankle = [-92, 10];
      break;
    case 'bike':
      hip = [-24, 86];
      seat = [-24, 77, 32];
      tilt = 62;
      ankle = offset([-5, 30], 19, theta);
      farFoot = offset([-5, 30], 19, theta + 180);
      break;
    case 'treadmill': {
      const foot = (q) =>
        q < 0.5 ? [25 - 100 * q, 8] : [-25 + (q - 0.5) * 100, 8 + 22 * Math.sin((q - 0.5) * Math.PI * 2)];
      ankle = foot(t);
      farFoot = foot((t + 0.5) % 1);
      hip = [0, 83 + 2 * Math.cos(4 * Math.PI * t)];
      tilt = 84;
      break;
    }
    case 'rower':
      hip = [-13 - 44 * Math.min(1, u * 1.45), 42];
      ankle = [21, 17];
      tilt = 70 + 35 * u;
      seat = [hip[0], 33, 34];
      break;
    case 'fly':
    case 'stretch':
      front = true;
      ankle = [24, 7];
      farFoot = [-24, 7];
      hip = [0, 85];
      tilt = id === 'stretch' ? 90 + 20 * u : 90;
      break;
  }
  const shoulder = offset(hip, 52, tilt),
    head = offset(shoulder, 21, headAngle ?? tilt);
  let bend = -1;
  switch (id) {
    case 'squat':
      hand = offset(shoulder, 49, 7);
      break;
    case 'hinge':
      hand = [Math.max(15, shoulder[0] + 2), shoulder[1] - 55];
      grip = 'bar';
      break;
    case 'bench':
      hand = [-44 - 10 * u, 77 + 34 * u];
      grip = 'bar';
      bend = -1;
      break;
    case 'press':
      hand = offset(shoulder, 31, 1);
      hand[1] += 46 * u + 4;
      grip = 'dumbbell';
      break;
    case 'seatedrow':
      hand = [shoulder[0] + 55 - 41 * u, 91 - 7 * u];
      cable = [94, 77];
      break;
    case 'lat':
      hand = [13, 152 - 47 * u];
      cable = [18, 213];
      break;
    case 'pullup':
      hand = [27, 196];
      grip = 'fixed';
      break;
    case 'lunge':
    case 'legpress':
      hand = offset(shoulder, 51, id === 'lunge' ? -73 : -51);
      break;
    case 'bridge':
      hand = [hip[0], hip[1] + 9];
      break;
    case 'fly':
      hand = [59 - 52 * u, 126];
      cable = [99, 148];
      break;
    case 'curl':
    case 'pushdown':
      elbow = offset(shoulder, 30, -85);
      hand = offset(elbow, 29, id === 'curl' ? -77 + 111 * u : 3 - 85 * u);
      if (id === 'curl') grip = 'dumbbell';
      else cable = [73, 196];
      break;
    case 'plank':
      elbow = [shoulder[0], 5];
      hand = [shoulder[0] + 29, 5];
      break;
    case 'treadmill':
      elbow = offset(shoulder, 30, -90 - 34 * Math.cos(theta * rad));
      hand = offset(elbow, 29, 15 - 34 * Math.cos(theta * rad));
      break;
    case 'bike':
      hand = [49, 103];
      grip = 'fixed';
      break;
    case 'rower':
      hand = [shoulder[0] + 55 - 41 * Math.max(0, (u - 0.6) / 0.4), 82];
      cable = [81, 67];
      break;
    case 'swing':
      hand = offset(shoulder, 57, -121 + 108 * u);
      grip = 'bell';
      break;
    case 'stretch':
      elbow = offset(shoulder, 31, 32 + 35 * u);
      hand = offset(elbow, 29, 51 + 68 * u);
      break;
  }
  const knee = joint(hip, ankle, 43, 42, id === 'plank' ? -1 : 1);
  const farKnee = farFoot ? joint(hip, farFoot, 43, 42, front ? -1 : 1) : null;
  elbow ??= joint(shoulder, hand, 31, 30, bend);
  const center = [hip[0] * 0.61 + shoulder[0] * 0.39, hip[1] * 0.61 + shoulder[1] * 0.39];
  return {
    id,
    t,
    phase,
    u,
    hip,
    shoulder,
    head,
    knee,
    ankle,
    farFoot,
    farKnee,
    elbow,
    hand,
    grip,
    cable,
    seat,
    front,
    center
  };
}
