// Each bay reserves its footprint even when the moving apparatus is in the lesson view.
export function equipment({ box, tube, ball }, o) {
  const { x, z, id } = o,
    steel = '#adbcc8',
    rubber = '#172638',
    trim = '#f29b56',
    pad = '#2b5460';
  const bar = (dx, y, dz, w, h, d, c = steel) => box(x + dx, y, z + dz, w, h, d, c, 'metal');
  const wheel = (dx, y, dz, r) => tube(x + dx, y, z + dz, r, 0.17, r, rubber, 'solid', Math.PI / 2);
  if (['stretch', 'warm', 'plank', 'lunge'].includes(id)) {
    bar(0, 0.068, 0, 2.86, 0.052, 1.23, id === 'warm' ? trim : '#51aa95');
    tube(x + 1.15, 0.245, z, 0.32, 1.21, 0.32, pad, 'solid', Math.PI / 2);
    for (let j = -1; j < 2; j++) bar(-0.5 + j * 0.32, 0.118, 0, 0.045, 0.016, 1, pad);
    return;
  }
  if (id === 'treadmill') {
    bar(0, 0.19, 0, 2.86, 0.29, 1.26);
    bar(0, 0.35, 0, 2.78, 0.053, 1, rubber);
    for (const side of [-1, 1]) bar(1.18, 0.97, 0.55 * side, 0.12, 1.54, 0.09);
    bar(1.18, 1.68, 0, 0.32, 0.43, 1.28, pad);
    bar(1, 1.68, 0, 0.05, 0.09, 0.82, trim);
    return;
  }
  if (id === 'bike' || id === 'rower') {
    bar(0, 0.17, 0, 2.48, 0.26, 0.3);
    wheel(0.73, 0.59, 0, 0.94);
    wheel(0.73, 0.59, 0.12, 0.63);
    bar(-0.67, id === 'bike' ? 0.69 : 0.32, 0, 0.116, id === 'bike' ? 1 : 0.31, 0.18);
    bar(-0.67, id === 'bike' ? 1.19 : 0.48, 0, 0.53, 0.16, 0.48, pad);
    bar(0.79, 0.98, 0, 0.11, 0.97, 0.11);
    bar(0.79, 1.45, 0, 0.13, 0.098, 0.91, rubber);
    if (id === 'bike') bar(0.03, 0.47, 0.25, 0.63, 0.11, 0.59, trim);
    return;
  }
  if (['curl', 'press', 'swing', 'hinge'].includes(id)) {
    for (const side of [-1, 1]) bar(1.16 * side, 0.61, 0, 0.11, 1.18, 0.67);
    for (let j = 0; j < 2; j++) {
      bar(0, 0.4 + j * 0.62, 0, 2.83, 0.08, 0.75);
      for (let i = -2; i < 3; i++) {
        if (id === 'swing') {
          ball(x + i * 0.53, 0.635 + j * 0.62, z, 0.38, 0.36, 0.39, trim);
          bar(i * 0.53, 0.84 + j * 0.62, 0, 0.27, 0.12, 0.06);
        } else {
          bar(i * 0.54, 0.623 + j * 0.62, 0, 0.07, 0.09, 0.76);
          for (const side of [-1, 1]) wheel(i * 0.54, 0.623 + j * 0.62, 0.25 * side, 0.32 + i * 0.026);
        }
      }
    }
    return;
  }
  o.height = 2.22;
  if (id === 'legpress') {
    box(x - 0.86, 0.864, z, 0.19, 1.27, 0.9, pad, 'solid', 0, 0, 0.61);
    box(x + 0.8, 1.07, z, 0.14, 1.08, 1, steel, 'metal', 0, 0, 0.62);
    box(x, 0.71, z - 0.45, 2.86, 0.15, 0.18, steel, 'metal', 0, 0, 0.44);
    wheel(0.76, 1.1, 0.6, 0.58);
  } else if (id !== 'bridge') {
    for (const side of [-1, 1]) {
      bar(side * 1.14, 0.095, 0, 0.29, 0.15, 1.47);
      bar(side * 1.14, 1.15, -0.29, 0.129, 2.23, 0.128);
      if (['squat', 'bench'].includes(id)) wheel(side * 1.14, id === 'bench' ? 1.3 : 1.64, 0.09, 0.73);
      else {
        for (let i = 0; i < 9; i++) bar(side * 1.14, 0.213 + 0.094 * i, -0.17, 0.416, 0.074, 0.45, rubber);
        bar(side * 0.87, 1.59, -0.212, 0.036, 1.22, 0.036, trim);
        wheel(side * 0.87, 2.11, -0.212, 0.25);
      }
    }
    bar(0, 2.21, -0.3, 2.47, 0.11, 0.11);
    if (['squat', 'bench'].includes(id)) bar(0, id === 'bench' ? 1.3 : 1.64, 0.09, 2.85, 0.069, 0.069);
    else bar(0, 1.79, -0.21, 1.81, 0.069, 0.069, rubber);
  }
  if (!['squat', 'fly', 'pushdown', 'pullup'].includes(id)) {
    bar(0, 0.29, 0.28, 0.21, 0.52, 0.43);
    bar(0, 0.58, 0.28, id === 'bench' || id === 'bridge' ? 2.15 : 0.71, 0.18, 0.65, pad);
  }
}
