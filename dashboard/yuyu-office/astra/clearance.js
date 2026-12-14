// Distances in centimetres. Rendering and collision use the same capsules and boxes.
// A capsule is a line segment swept by a sphere. A zero-length axis is a sphere.
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (t) => Math.min(1, Math.max(0, t));
export function axes(p, q, a, b) {
  const u = sub(q, p),
    v = sub(b, a),
    w = sub(p, a);
  const uu = dot(u, u),
    uv = dot(u, v),
    vv = dot(v, v),
    uw = dot(u, w),
    vw = dot(v, w);
  const det = uu * vv - uv * uv;
  let s = det > 1e-9 ? unit((uv * vw - vv * uw) / det) : 0;
  let t = vv ? (uv * s + vw) / vv : 0;
  if (t <= 0 || t >= 1 || !vv) {
    t = unit(t);
    s = uu ? unit((uv * t - uw) / uu) : 0;
  }
  return Math.hypot(w[0] + s * u[0] - t * v[0], w[1] + s * u[1] - t * v[1], w[2] + s * u[2] - t * v[2]);
}
// On intervals between slab crossings the squared point-to-box distance is quadratic.
// Minimise each piece, including endpoints and degenerate cases. No ray sampling.
export function boxDistance(p, q, center, size) {
  const start = sub(p, center),
    d = sub(q, p),
    half = size.map((n) => n / 2),
    cuts = [0, 1];
  for (let k = 0; k < 3; k++)
    if (d[k]) {
      for (const bound of [-half[k], half[k]]) {
        const t = (bound - start[k]) / d[k];
        if (t > 0 && t < 1) cuts.push(t);
      }
    }
  cuts.sort((a, b) => a - b);
  let best = Infinity;
  for (let i = 1; i < cuts.length; i++) {
    const left = cuts[i - 1],
      right = cuts[i],
      mid = (left + right) * 0.5;
    let denom = 0,
      num = 0;
    for (let k = 0; k < 3; k++) {
      const x = start[k] + mid * d[k];
      if (Math.abs(x) > half[k]) {
        denom += d[k] * d[k];
        num += (start[k] - Math.sign(x) * half[k]) * d[k];
      }
    }
    const t = denom ? Math.max(left, Math.min(right, -num / denom)) : left;
    let dist = 0;
    for (let k = 0; k < 3; k++) dist += Math.max(0, Math.abs(start[k] + t * d[k]) - half[k]) ** 2;
    best = Math.min(best, dist);
  }
  return Math.sqrt(best);
}
export function gap(part, object) {
  const { a, b, r } = part;
  return object.size ? boxDistance(a, b, object.a, object.size) - r : axes(a, b, object.a, object.b) - r - object.r;
}
export function inspectRig({ body, gear }) {
  let min = Infinity,
    pair = '',
    contacts = 0,
    clear = Infinity;
  const issues = [];
  for (const part of body)
    for (const object of gear) {
      const cm = gap(part, object);
      if (!Number.isFinite(cm)) throw Error(part.name + ' / ' + object.name);
      if (cm < min) {
        min = cm;
        pair = part.name + ' / ' + object.name;
      }
      if (Math.abs(cm) < 1e-6) contacts++;
      else clear = Math.min(clear, cm);
      if (cm < -0.000001) issues.push({ part: part.name, object: object.name, cm });
    }
  return { min, pair, contacts, clear, pairs: body.length * gear.length, issues };
}
