// Swept axis-aligned segments. For every point of the segment its projection
// on at least one separating axis stays outside the expanded plan rectangle.
export const bayPadding = 0.565;
// Keep at least a metre between centres at a desk, allowing a small
// numerical tolerance for seating within a half-metre navigation cell.
export const walkPadding = 0.512,
  peerSpacing = 0.98;
export function clearance(items, a, b, r = walkPadding) {
  let d = Math.min(13.95 - Math.max(Math.abs(a.x), Math.abs(b.x)), 8.95 - Math.max(Math.abs(a.z), Math.abs(b.z))) - r;
  for (const o of items) {
    const pad = ['machine', 'mat'].includes(o.kind) ? Math.max(r, bayPadding) : r;
    d = Math.min(
      d,
      Math.max(
        o.x - Math.max(a.x, b.x) - o.w / 2,
        Math.min(a.x, b.x) - o.x - o.w / 2,
        o.z - Math.max(a.z, b.z) - o.d / 2,
        Math.min(a.z, b.z) - o.z - o.d / 2
      ) - pad
    );
  }
  return d;
}
export function segment(a, b, p) {
  const x = b.x - a.x,
    z = b.z - a.z,
    u = Math.min(1, Math.max(0, ((p.x - a.x) * x + (p.z - a.z) * z) / (x * x + z * z || 1)));
  return Math.hypot(a.x + u * x - p.x, a.z + u * z - p.z);
}
function barrier(items, a, b) {
  return items.find((o) => {
    if ((o.height || 1) < 1.45 || o === a || o === b) return false;
    let lo = 0.001,
      hi = 0.999;
    for (const [k, w] of [
      ['x', o.w],
      ['z', o.d]
    ]) {
      const v = b[k] - a[k];
      if (!v) {
        if (Math.abs(a[k] - o[k]) > w / 2) return false;
        continue;
      }
      const s = (o[k] - w / 2 - a[k]) / v,
        t = (o[k] + w / 2 - a[k]) / v;
      lo = Math.max(lo, Math.min(s, t));
      hi = Math.min(hi, Math.max(s, t));
    }
    return lo <= hi;
  });
}

// Ear-height ray. Approximate a solid screen, shelving or a soft partition
// by a different direct-path loss, without changing visual occlusion.
export const obstructed = (items, a, b) => Boolean(barrier(items, a, b));
export function obstructionLoss(items, a, b) {
  const wall = barrier(items, a, b);
  if (!wall) return 0;
  return { shelf: 0.72, pod: 0.8, screen: 0.48, board: 0.52, rack: 0.62, plant: 0.24 }[wall.kind] ?? 0.58;
}
