import { seating } from './seat.js';
import { costume } from './boss-reference.js';
import { env } from './environment.js';
// Local +Z faces the viewer. Phase comes from travelled distance rather than frame count.
export function portrait(b, a, time, pose = false, distant = false) {
  const { appearance: p, x, z } = a,
    { box, ball, tube } = b,
    boss = a.id === 'boss',
    white = '#fff6eb',
    ink = '#202839';
  const t = time + (a.index || 0),
    step = a.moving && !pose ? Math.sin(a.walk * 5.9) : 0,
    sit = boss && a.outfit === 2 && (pose || !a.moving) ? 1 : pose ? 0 : a.sit;
  const talk = a.mode === '交談' || a.gesture === '舉手',
    reading = a.mode === '閱讀',
    typing = a.mode === '操作電腦';
  const lift = !sit && a.mode === '健身' ? 0.14 * (1 + Math.sin(t * 2)) : 0;
  b.origin(x, 0, z, pose ? 0 : a.yaw, p.height);
  b.ao(0, 0, 1.3, 0.86);
  const chair = seating(sit);
  const waist = chair.hip - lift + Math.abs(step) * 0.032;
  const head =
    waist + (boss ? 0.87 : 0.785) + (a.gesture === '點頭' ? 0.032 * Math.sin(4 * t) : 0) + 0.012 * Math.sin(t * 2);
  const s = p.head;

  if (sit > 0.05) {
    box(0, chair.seat - 0.04, chair.front - 0.239, 0.62, 0.08, 0.478, '#463e46');
    tube(0, (chair.seat - 0.08) / 2, chair.front - 0.239, 0.08, chair.seat - 0.08, 0.08, ink);
    box(0, 0.61, -0.475, 0.54, 0.514, 0.064, '#775b54');
  }
  const pants = boss && a.outfit === 1 ? '#ba956c' : ink;
  for (const side of [-1, 1]) {
    const stride = side * step,
      front = sit ? chair.knee : stride * 0.22;
    // Project both half-extents onto Y so the rotated toe never sinks below the floor.
    const pitch = stride * 0.25;
    const sole = 0.0725 * Math.cos(pitch) + 0.165 * Math.abs(Math.sin(pitch)) + 0.0225 + Math.max(0, -stride) * 0.095;
    box(0.128 * side, sole, front + 0.035, 0.21, 0.145, 0.33, white, 'solid', pitch);
    ball(0.128 * side, sole + 0.04, front + 0.03, 0.218, 0.14, 0.33, p.suit);
    tube(
      0.128 * side,
      0.3 - lift * 0.28,
      sit ? front : front * 0.8,
      0.192,
      0.34,
      0.197,
      pants,
      'solid',
      stride * 0.35 - lift * 2
    );
    tube(
      0.128 * side,
      sit ? waist - 0.16 * Math.cos(chair.theta) : waist - 0.1,
      sit ? 0.04 + 0.16 * Math.sin(chair.theta) : front * 0.35,
      0.205,
      0.32,
      0.212,
      pants,
      'solid',
      -chair.theta + stride * 0.5 + lift * 1.8
    );
  }
  ball(0, waist + 0.22, 0, 0.62, 0.72, 0.43, p.suit);
  box(0, waist + 0.225, 0.205, boss ? 0.076 : 0.045, 0.47, 0.028, white);
  ball(0, waist + 0.49, -0.04, 0.55, 0.21, 0.5, boss ? white : ink);
  if (boss) costume(b, a, waist, head, step, sit);
  else {
    const hold = reading;
    const drink = a.gesture === '喝水',
      phone = a.gesture === '看手機';
    const reaching = ['伸展', '暖身', '呵欠'].includes(a.gesture);
    const accent = ['#ffa5b6', '#7ce9eb', '#f09954', '#d9e5ff'][env.season];
    ball(-0.183, waist + 0.382, 0.172, 0.12, 0.092, 0.083, accent);
    if (env.season === 3) ball(0, waist + 0.47, 0.025, 0.592, 0.117, 0.45, accent);
    for (const side of [-1, 1]) {
      const gesture = reaching
        ? 0.54 + 0.08 * Math.sin(t * 3)
        : side === 1 && (drink || phone)
          ? 0.34 + 0.052 * Math.sin(t * 3)
          : talk && side === 1
            ? 0.28 + 0.09 * Math.sin(t * 5)
            : 0;
      const f =
        (phone || drink) && side === 1
          ? 0.318
          : hold
            ? 0.28
            : typing || a.gesture === '整理'
              ? 0.33
              : 0.055 - side * step * 0.16;
      const y = waist + 0.04 + gesture + (typing ? 0.21 + 0.03 * Math.sin(t * 10 + side) : hold ? 0.16 : 0);
      const h = waist + 0.4 - y;
      tube(
        0.312 * side,
        y + h / 2,
        f * 0.5,
        0.17,
        Math.hypot(h, f) + 0.05,
        0.17,
        p.suit,
        'solid',
        -Math.atan2(f, h),
        0,
        0.15 * side
      );
      ball(0.34 * side, y, f, 0.173, 0.18, 0.18, p.skin);
      if (side === 1 && drink) tube(0.259, y + 0.043, f, 0.112, 0.17, 0.112, accent);
      if (side === 1 && phone) box(0.262, y + 0.06, f, 0.126, 0.205, 0.044, ink, 'metal', -0.28);
    }
    if (hold) {
      box(0, waist + 0.265, 0.334, 0.62, 0.37, 0.055, '#e2b661', 'metal', -0.18);
      box(0.077 * Math.sin(2 * t), waist + 0.26, 0.371, 0.09, 0.09, 0.012, white);
    }
  }
  // Scale the full face, expression, hair and accessories together.
  if (boss) {
    const scale = a.outfit === 2 ? 0.93 : 0.592;
    b.origin(x, head * (1 - scale) * p.height, z, pose ? 0 : a.yaw, p.height * scale);
  }
  ball(0, head, 0, 0.842 * s, 0.788 * s, 0.79 * s, p.skin);
  ball(0, head + 0.125, -0.072, 0.91 * s, 0.83 * s, 0.826 * s, p.hair);
  if (distant && !pose && !boss) {
    for (const dir of [-1, 1]) box(dir * 0.14, head, 0.39 * s, 0.055, 0.082, 0.04, ink);
    return;
  }
  for (let i = -2; i <= 2; i++) {
    const dx = i * 0.144,
      tilt = ((p.style % 3) - 1) * 0.38;
    ball(
      dx,
      head + 0.294 + (a.moving ? 0.019 * step + 0.01 * (a.turn || 0) : 0) - 0.026 * i * i,
      0.241 - 0.024 * i * i,
      0.255,
      0.376 + (i % 2) * 0.09,
      0.236,
      p.hair,
      'solid',
      0.4,
      0,
      tilt + i * 0.21
    );
  }
  if (p.style === 1) ball(0, head + 0.5, -0.22, 0.42, 0.43, 0.4, p.hair);
  if (p.style === 3) ball(0, head - 0.08, -0.26, 0.87, 0.91, 0.55, p.hair);
  if (p.style === 4) {
    tube(0, head + 0.34, 0, 0.9, 0.22, 0.9, p.suit);
    ball(0, head + 0.257, 0.3, 0.84, 0.075, 0.64, p.suit);
  }
  for (const side of [-1, 1]) {
    const ex = side * 0.158 * s,
      blink = t % 5 < 0.115;
    ball(side * 0.39, head - 0.03, 0, 0.144, 0.19, 0.15, p.skin);
    ball(
      ex,
      head - 0.026,
      0.365 * s,
      boss ? 0.145 : 0.11,
      blink || a.expression === 1 ? 0.02 : boss ? 0.176 : 0.15,
      0.069,
      p.eyes || ink
    );
    if (boss && !blink && !a.expression) ball(ex + 0.023, head - 0.058, 0.402 * s, 0.025, 0.025, 0.016, white);
    if (!blink && !a.expression) ball(ex - 0.014, head + 0.009, 0.401 * s, 0.033, 0.034, 0.025, white, 'glow');
    ball(
      ex,
      head + (a.expression === 2 ? 0.131 : 0.089),
      0.36 * s,
      0.145,
      0.033,
      0.035,
      p.hair,
      'solid',
      0,
      0,
      side * -0.12
    );
    ball(ex * 1.43, head - 0.105, 0.306 * s, 0.105, 0.048, 0.041, '#e99079');
    if (p.accessory === 1) ball(side * 0.43, head, 0.02, 0.15, 0.29, 0.27, ink);
    if (p.accessory === 3) ball(side * 0.42, head - 0.12, 0.038, 0.06, 0.1, 0.064, '#ffcc74', 'metal');
  }
  if (p.accessory === 0) box(0, head - 0.006, 0.396, 0.52, 0.026, 0.02, ink);
  if (p.accessory === 2) box(0, head + 0.275, 0.32, 0.74, 0.064, 0.103, p.suit);
  for (let i = -2; i <= 2; i++)
    ball(
      i * 0.024,
      head - 0.161 + i * i * 0.005,
      0.37 * s,
      0.035,
      a.expression === 2 ? 0.067 : talk ? 0.042 + 0.013 * Math.sin(t * 10) : 0.023,
      0.024,
      '#923637'
    );
  if (boss) {
    for (let i = 0; i < 7; i++)
      ball(
        -0.327 + i * 0.106,
        head + 0.442 - 0.013 * (i - 3) ** 2,
        0.044,
        0.128,
        0.322,
        0.262,
        i % 2 ? '#30262a' : p.hair,
        'solid',
        0.1,
        0,
        -0.72 + i * 0.08
      );
    for (let i = -2; i <= 2; i++)
      ball(
        i * 0.135,
        head + 0.289 + 0.034 * Math.cos(i),
        0.306 - 0.016 * i * i,
        0.227,
        0.431,
        0.196,
        p.hair,
        'solid',
        0.08,
        0,
        -0.51 + i * 0.05
      );
  }
  if (a.id === 'player') {
    tube(0, 0.038, 0, 1.04, 0.018, 1.04, '#ffca61', 'glow');
    tube(0, 0.049, 0, 0.92, 0.013, 0.92, '#995727');
    ball(0, head + 0.74 + 0.04 * Math.sin(t * 3), 0, 0.21, 0.21, 0.21, '#ffbb4a', 'glow');
  }
}
