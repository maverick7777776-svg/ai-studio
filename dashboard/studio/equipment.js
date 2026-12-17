(function (Y) {
  const { PI, ink, brass, paper, iron, walnut, mint } = Y;
  Y.equipment = function (s) {
    const { group, live, cyl, box, part, ball, rod, rect, rand, person, label, grain, ao } = s;
    const sides = [-1, 1],
      steel = 0x92a5aa;
    function plant(g, x, z, h = 1, y = 0) {
      const p = group(g, x, y, z);
      p.scale.setScalar(h);
      cyl(p, 0, 0.216, 0, 0.21, 0.41, 0xe2a981, 'lit', 'cone').rotation.x = PI;
      cyl(p, 0, 0.41, 0, 0.225, 0.044, paper);
      cyl(p, 0, 0.435, 0, 0.21, 0.018, 0x503c31);
      if (!y) ao(p, 0, 0, 0.84, 0.85);
      for (let i = 0; i < 13; i++) {
        const v = group(p, 0, 0.398, 0, i * 2.4),
          a = 0.22 + rand() * 0.99,
          l = 0.42 + rand() * 0.38;
        const o = part(
          'lush',
          v,
          0,
          l * Math.cos(a) * 0.55,
          l * Math.sin(a) * 0.47,
          0.161,
          l,
          0.099,
          [0x146656, 0x43875a, 0x8eae50, 0x269070][i % 4],
        );
        o.rotation.x = a;
      }
    }
    function tree(p, x, z, h = 1) {
      const g = group(p, x, 0, z);
      g.scale.setScalar(h);
      cyl(g, 0, 1.26, 0, 0.149, 2.52, 0x805037, 'lit', 'cone');
      ao(g, 0, 0, 3.6, 3.2);
      for (let i = 0; i < 11; i++) {
        const b = group(g, 0, 0, 0, 2.4 * i);
        const d = 0.54 + rand() * 0.77,
          y = 2.59 + rand() * 1.24;
        rod(b, [0, 1.48, 0], [0, y, d], 0.067, walnut);
        part('lush', b, 0, y, d, 1.72, 1.52, 1.88, [0x3f7956, 0x6a984c, 0x91aa53, 0x539650][i % 4]);
      }
    }
    function table(p, x, z, w = 2, d = 1, h = 0.82, r = 0, c = walnut) {
      const g = group(p, x, 0, z, r);
      box(g, 0, h - 0.058, 0, w, 0.104, d, c);
      box(g, 0, h - 0.127, 0, w - 0.055, 0.035, d - 0.05, ink);
      for (const a of sides)
        for (const b of sides)
          box(g, a * (w / 2 - 0.11), h * 0.45, b * (d / 2 - 0.1), 0.068, h * 0.9, 0.068, iron);
      ao(g, 0, 0, w * 1.54, d * 1.83);
      rect(g, 0, 0, w, d, h);
      return g;
    }
    function mug(p, x, y, z, c = paper) {
      cyl(p, x, y + 0.072, z, 0.064, 0.146, c);
      cyl(p, x, y + 0.147, z, 0.055, 0.005, 0x513326);
      part('ring', p, x + 0.066, y + 0.08, z, 0.104, 0.113, 0.159, c);
    }
    function paperStack(g, x, y, z, k = 3) {
      for (let i = 0; i < k; i++) {
        const v = group(g, x, y + i * 0.034, z, 0.12 * Math.sin(i * 8));
        box(v, 0, 0.016, 0, 0.315, 0.03, 0.236, [paper, 0xe7c793, 0xec8760, 0x4a9a91][i % 4]);
        box(v, 0, 0.016, 0.12, 0.29, 0.019, 0.004, paper);
      }
    }
    function light(g, x, z, y = 3.52, w = 1) {
      const v = group(g, x, y, z);
      v.scale.setScalar(w);
      cyl(v, 0, 0.46, 0, 0.016, 0.93, ink);
      cyl(v, 0, 0, 0, 0.15, 0.195, brass, 'metal');
      cyl(v, 0, -0.151, 0, 0.317, 0.207, 0x255056, 'lit', 'cone');
      cyl(v, 0, -0.254, 0, 0.304, 0.018, 0xffdf94, 'light');
      ball(v, 0, -0.268, 0, 0.18, 0.12, 0.18, 0xffedb4, 'light');
    }
    function shelf(p, x, z, w = 2.3, h = 2.8, type = 'books', r = 0) {
      const g = group(p, x, 0, z, r);
      rect(g, 0, 0, w, 0.46, h);
      ao(g, 0, 0.05, w * 1.36, 1.36);
      box(g, 0, h / 2, -0.221, w, h, 0.062, 0x503734);
      for (const a of sides) box(g, a * w * 0.5, h / 2, 0, 0.07, h, 0.49, walnut);
      const rows = Math.round(h / 0.51);
      for (let j = 0; j <= rows; j++) {
        const y = 0.06 + (j * (h - 0.06)) / rows;
        box(g, 0, y, 0, w, 0.056, 0.491, 0xc58456);
        if (j === rows) break;
        let u = -w * 0.5 + 0.06;
        while (u < w * 0.5 - 0.12) {
          const d = type === 'books' ? 0.058 + rand() * 0.101 : type === 'jars' ? 0.221 : 0.518;
          if (u + d > w * 0.5 - 0.025) break;
          const v = 0.2 + 0.214 * rand(),
            c = [0x356872, 0xf8ca82, 0xad4d35, 0xe8d4af, 0x832f35, 0x4a9186, 0x64749b][Math.floor(rand() * 7)];
          if (type === 'books') {
            box(g, u + d / 2, y + 0.03 + v / 2, 0, d - 0.007, v, 0.31, c);
            box(g, u + d / 2, y + 0.03 + v * 0.76, 0.158, d * 0.75, 0.023, 0.008, paper);
          } else if (type === 'jars') {
            cyl(g, u + d / 2, y + 0.165, 0.064, 0.092, 0.274, c);
            cyl(g, u + d / 2, y + 0.307, 0.064, 0.094, 0.032, brass);
            box(g, u + d / 2, y + 0.175, 0.154, 0.102, 0.078, 0.01, paper);
          } else {
            box(g, u + d / 2, y + 0.19, 0, d - 0.028, 0.32, 0.411, c === 0x356872 ? iron : 0xb98050);
            box(g, u + d / 2, y + 0.22, 0.208, 0.144, 0.092, 0.008, paper);
            box(g, u + d / 2, y + 0.23, 0.216, 0.093, 0.023, 0.009, ink);
          }
          u += d;
        }
      }
    }
    function screen(p, x, y, z, w, h, kind, r = 0) {
      const g = group(p, x, y, z, r);
      box(g, 0, 0, 0, w + 0.079, h + 0.079, 0.089, ink);
      box(g, 0, -h * 0.5 - 0.036, 0.047, w * 0.45, 0.007, 0.01, brass);
      return s.display(g, w, h, kind);
    }
    function desk(p, x, z, r, job, id, type, w = 2.36) {
      const g = table(p, x, z, w, 0.98, 0.82, r, 0xbc7950);
      person(g, 0, 0.95, PI, job, id);
      box(g, 0, 0.828, 0.22, 0.785, 0.013, 0.387, 0x25414b);
      const front =
        (id === 'secretary' && s.id === '1F') || s.id === 'life' || (id === 'manager' && s.id === '8F');
      if (front) {
        const v = group(g, 0.62, 0, -0.037, -0.55);
        box(v, 0, 1.013, 0, 0.067, 0.39, 0.06, iron);
        screen(v, 0, 1.231, 0, 0.832, 0.486, type);
        screen(v, 0, 1.231, -0.06, 0.831, 0.486, type, PI);
      } else
        for (const d of w >= 2.3 && job !== 'draw' ? [-1, 1] : [0]) {
          const v = group(g, d * 0.427, 0, -0.19, -d * 0.22);
          box(v, 0, 1.035, 0, 0.055, 0.404, 0.042, iron);
          box(v, 0, 0.837, 0, 0.31, 0.023, 0.208, ink);
          screen(v, 0, 1.263, 0, d ? 0.81 : 1.04, 0.489, d === 1 ? s.aux : type);
        }
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 11; j++)
          box(g, -0.27 + j * 0.048, 0.85, 0.161 + i * 0.046, 0.041, 0.014, 0.035, 0xc0bfaa);
      ball(g, 0.316, 0.86, 0.256, 0.1, 0.055, 0.145, paper);
      mug(g, -0.628, 0.825, 0.29, mint);
      paperStack(g, 0.62, 0.83, 0.205);
      if (w > 2.1) plant(g, w * 0.5 - 0.147, -0.193, 0.38, 0.824);
    }
    function meet(p, x, z, job = 'talk', r = 0, ids = ['manager', 'product', 'reviewer', 'verifier']) {
      const g = table(p, x, z, 1.48, 2.77, 0.8, r, 0xe0a674);
      let i = 0;
      for (const a of sides)
        for (const b of sides) {
          const who = ids[i++];
          if (!who) continue;
          person(g, a * 1.14, b * 0.66, (-a * PI) / 2, job, who);
          if (job === 'eat') {
            cyl(g, a * 0.424, 0.826, b * 0.67, 0.174, 0.045, paper);
            ball(g, a * 0.43, 0.872, b * 0.67, 0.228, 0.104, 0.178, 0xd79535);
          } else paperStack(g, a * 0.48, 0.806, b * 0.655, 1);
          mug(g, a * 0.452, 0.803, b * 0.66 - 0.263, brass);
        }
      plant(g, 0, 0, 0.43, 0.81);
      return g;
    }
    function rack(p, x, z, n = 3, r = 0) {
      const g = group(p, x, 0, z, r);
      rect(g, 0, 0, n * 0.88, 0.84, 2.8);
      ao(g, 0, 0, n * 1.23, 2);
      for (let i = 0; i < n; i++) {
        const t = group(g, (i - (n - 1) * 0.5) * 0.88, 0, 0);
        box(t, 0, 1.362, 0, 0.855, 2.715, 0.792, 0x1c2933);
        for (const a of sides) box(t, a * 0.39, 1.37, 0.408, 0.04, 2.6, 0.04, steel, 'metal');
        for (let j = 0; j < 16; j++) {
          const y = 0.163 + j * 0.147;
          box(t, 0, y, 0.415, 0.707, 0.121, 0.048, j % 5 ? iron : 0x718797, 'metal');
          for (let q = 0; q < 8; q++) box(t, -0.28 + 0.055 * q, y, 0.441, 0.026, 0.067, 0.012, ink);
          box(t, 0.25, y, 0.448, 0.081, 0.023, 0.012, j % 5 ? 0x71fff0 : 0xffb040, 'light');
        }
        box(t, 0, 2.534, 0.41, 0.68, 0.029, 0.03, 0x47f7ef, 'light');
      }
    }
    function kitchen(p, x, z, r = 0) {
      const g = table(p, x, z, 3.74, 1, 0.91, r, steel);
      box(g, 0, 0.376, 0, 3.64, 0.74, 0.86, iron);
      for (let j = -1; j <= 1; j++) {
        const u = j * 1.17;
        box(g, u, 0.39, 0.441, 1.12, 0.655, 0.044, steel, 'metal');
        box(g, u, 0.36, 0.47, 0.89, 0.34, 0.018, ink);
        for (let i = 0; i < 4; i++)
          cyl(g, u - 0.374 + i * 0.17, 0.624, 0.49, 0.045, 0.07, j === 0 ? 0xc75032 : ink).rotation.x = PI * 0.5;
        cyl(g, u, 0.938, 0, 0.396, 0.044, ink);
        cyl(g, u, 0.966, 0, 0.295, 0.02, 0xff7b24, 'light');
        cyl(g, u, 1.05, 0, 0.288, 0.144, j === 0 ? ink : steel, 'metal');
        cyl(g, u, 1.131, 0, 0.264, 0.015, 0xb94b21);
        for (let i = 0; i < 8; i++)
          ball(
            g,
            u + Math.cos(i * 9) * 0.149,
            1.149,
            Math.sin(i * 9) * 0.146,
            0.116,
            0.079,
            0.1,
            [0xffde91, 0xce4f21, 0x87c044][i % 3],
          );
        rod(g, [u + 0.18, 1.05, 0], [u + 0.506, 1.108, 0.23], 0.037, ink);
        for (let i = 0; i < 3; i++) {
          const steam = live(g, u, 1.22, 0);
          ball(steam, 0, 0, 0, 0.094, 0.18, 0.11, paper, 'glass');
          s.updates.push((t) => {
            const f = (t * 0.47 + i / 3) % 1;
            steam.position.y = 1.19 + f * 0.75;
            steam.position.x = u + 0.11 * Math.sin(f * 7 + j);
            steam.scale.setScalar(1 - f * 0.84);
          });
        }
      }
      person(g, -1.17, 0.859, PI, 'cook', 'chef');
      person(g, 1.17, 0.86, PI, 'cook', 'souschef');
    }
    function pump(p, x, z, r = 0) {
      const g = group(p, x, 0, z, r);
      rect(g, 0, 0, 2.34, 1, 1.4);
      box(g, 0, 0.142, 0, 2.34, 0.28, 1.1, iron);
      ao(g, 0, 0, 3.2, 2.1);
      cyl(g, 0, 0.744, 0, 0.397, 1.81, 0x207c90, 'metal').rotation.z = PI / 2;
      for (let j = 0; j < 12; j++) cyl(g, -0.78 + j * 0.114, 0.744, 0, 0.436, 0.04, 0x3aa2aa).rotation.z = PI / 2;
      for (const side of sides) {
        const u = side * 0.925;
        box(g, u, 0.52, 0, 0.23, 0.63, 0.5, steel);
        cyl(g, u, 0.736, 0, 0.452, 0.104, brass, 'metal').rotation.z = PI / 2;
        cyl(g, u, 1.36, 0, 0.148, 1.312, 0x228799);
        cyl(g, u, 1.447, 0, 0.223, 0.084, steel, 'metal');
        cyl(g, u, 1.595, 0.182, 0.164, 0.096, paper).rotation.x = PI / 2;
        rod(g, [u, 1.59, 0.239], [u + 0.082, 1.67, 0.239], 0.014, ink);
        part('ring', g, u, 1.284, 0.292, 0.41, 0.41, 0.46, 0xd63e24);
        for (let a = 0; a < 3; a++)
          box(g, u, 1.284, 0.29, 0.368, 0.036, 0.034, 0xd63e24).rotation.z = (a * PI) / 3;
      }
    }
    function easel(p, x, z, r = 0, kind = 'art') {
      const g = group(p, x, 0, z, r);
      rect(g, 0, 0, 1.38, 0.61, 2.2);
      ao(g, 0, 0, 2, 1.4);
      for (const d of sides) rod(g, [d * 0.61, 0, 0], [d * 0.12, 2.45, 0], 0.048, walnut);
      rod(g, [0, 0.04, -0.55], [0, 2.17, 0], 0.061, walnut);
      screen(g, 0, 1.45, 0.06, 1.51, 1.55, kind);
      box(g, 0, 0.66, 0.15, 1.78, 0.084, 0.25, brass);
    }
    function camera(p, x, z, r = 0) {
      const g = group(p, x, 0, z, r);
      rect(g, 0, 0, 0.84, 0.86, 1.67);
      ao(g, 0, 0, 1.6, 1.6);
      for (let j = 0; j < 3; j++)
        rod(g, [0, 1.3, 0], [Math.sin(j * 2.1) * 0.479, 0.03, Math.cos(j * 2.1) * 0.479], 0.035, ink);
      box(g, 0, 1.41, 0, 0.37, 0.32, 0.547, ink);
      cyl(g, 0, 1.41, -0.3, 0.16, 0.284, iron).rotation.x = PI / 2;
      screen(g, 0, 1.46, 0.288, 0.28, 0.173, 'art');
      box(g, 0, 1.613, 0, 0.144, 0.063, 0.115, 0xff5c44, 'light');
    }
    function car(p, x, z, c, r = 0) {
      const g = group(p, x, 0, z, r);
      rect(g, 0, 0, 2.06, 4.16, 1.57);
      ao(g, 0, 0, 3.6, 6);
      box(g, 0, 0.668, 0, 1.913, 0.61, 4.05, c);
      box(g, 0, 1.18, -0.281, 1.72, 0.591, 2.388, ink);
      box(g, 0, 1.509, -0.265, 1.756, 0.118, 2.42, c);
      box(g, 0, 1.219, 1.031, 1.691, 0.596, 0.087, 0x476577).rotation.x = -0.443;
      box(g, 0, 0.943, 1.57, 1.898, 0.161, 0.841, c).rotation.x = 0.108;
      box(g, 0, 0.374, 2.035, 1.919, 0.149, 0.125, iron);
      for (let j = 0; j < 11; j++) box(g, -0.326 + j * 0.065, 0.719, 2.051, 0.036, 0.151, 0.035, ink);
      box(g, 0, 0.506, 2.088, 0.536, 0.156, 0.056, paper);
      for (const a of sides) {
        box(g, a * 0.84, 1.219, 1.031, 0.068, 0.62, 0.086, c).rotation.x = -0.443;
        for (let i = 0; i < 2; i++) box(g, a * 0.971, 0.813, 0.079 - i * 1.043, 0.043, 0.063, 0.189, steel);
        box(g, a * 0.884, 1.22, -0.3, 0.089, 0.57, 0.1, c);
        box(g, a * 0.935, 1.16, 0.923, 0.32, 0.153, 0.175, c);
        box(g, a * 0.682, 0.768, 2.036, 0.44, 0.138, 0.05, 0xffe8a8, 'light');
        box(g, a * 0.506, 0.503, 2.04, 0.419, 0.127, 0.053, ink);
        for (const b of sides) {
          cyl(g, a * 0.922, 0.362, b * 1.283, 0.356, 0.27, 0x222932).rotation.z = PI / 2;
          cyl(g, a * 1.065, 0.362, b * 1.283, 0.217, 0.03, steel, 'metal').rotation.z = PI / 2;
        }
      }
    }
    function solar(p, x, z) {
      const g = group(p, x, 0, z);
      rect(g, 0, 0, 3.8, 1.91, 1.54);
      for (const d of sides) box(g, d * 1.58, 0.49, 0, 0.093, 0.98, 0.074, iron);
      const v = group(g, 0, 0.975, 0);
      v.rotation.x = 0.435;
      box(v, 0, 0, 0, 3.81, 0.075, 2, steel);
      for (let i = 0; i < 12; i++)
        for (let j = 0; j < 6; j++)
          box(v, (i - 5.5) * 0.316, 0.05, (j - 2.5) * 0.33, 0.301, 0.034, 0.315, 0x254771, 'metal');
    }
    Object.assign(s, {
      plant,
      tree,
      table,
      mug,
      paperStack,
      light,
      shelf,
      screen,
      desk,
      meet,
      rack,
      kitchen,
      pump,
      easel,
      camera,
      car,
      solar,
    });
  };
})(Yard);
