/* Contact poses. Local +Z is the direction a person faces. */
(function (Y) {
  const { PI, ink, paper, brass, iron } = Y;
  Y.people = function (s) {
    const { box, cyl, rod, part, ball, group, live, line, ao, rand, rect } = s;
    function seat(p, x, z, r = 0, tint = 0x3e655f) {
      const g = group(p, x, 0, z, r);
      ao(g, 0, 0, 1.32, 1.22);
      cyl(g, 0, 0.25, 0, 0.052, 0.4, iron, 'metal');
      for (let j = 0; j < 5; j++) {
        const k = group(g, 0, 0, 0, j * PI * 0.4);
        rod(k, [0, 0.17, 0], [0, 0.08, 0.3], 0.035, iron);
        ball(k, 0, 0.058, 0.3, 0.085, 0.115, 0.11, ink);
      }
      box(g, 0, 0.463, 0, 0.55, 0.103, 0.52, tint);
      box(g, 0, 0.4, 0, 0.49, 0.06, 0.48, ink);
      box(g, 0, 0.79, -0.256, 0.51, 0.57, 0.085, tint).rotation.x = -0.12;
      box(g, 0, 0.775, -0.3, 0.064, 0.58, 0.065, iron).rotation.x = -0.12;
      for (const side of [-1, 1]) {
        box(g, side * 0.273, 0.597, 0, 0.032, 0.25, 0.035, iron);
        box(g, side * 0.273, 0.72, 0, 0.06, 0.044, 0.31, ink);
      }
    }
    function person(p, x, z, r, job, id, k = s.actors.length) {
      const player = job === 'walk',
        sit = ['type', 'read', 'talk', 'eat', 'edit', 'monitor', 'draw'].includes(job);
      const color = [0x047f82, 0xeac898, 0xbb4839, 0x335b8b, 0x97618a, 0x49796a, 0xcc782b, 0x426976];
      let shirt = job === 'cook' ? 0xfff6dc : job === 'repair' ? 0x227e89 : player ? 0xd66b34 : color[k % 8];
      const skin = [0xffcc9f, 0xe4a475, 0xeab78f, 0xbb805f, 0xfbc09b][k % 5],
        hair = [0x342535, 0x793d2f, 0x35222a, 0xbc7545, 0x23283c, 0x6c4941][k % 6];
      const g = live(p, x, 0, z, r),
        pel = sit ? 0.556 : 0.835,
        tor = group(g, 0, pel, 0);
      const a = {
        id,
        job,
        g,
        sit,
        k,
        role: window.__ROSTER__.find((d) => d.id === id),
        phase: rand() * 6,
        arms: [],
        legs: [],
      };
      if (sit) seat(p, x, z, r, k % 2 ? 0x465269 : 0x296760);
      else ao(g, 0, 0.01, 1, 0.75);
      if (!player) rect(p, x, z, 0.62, 0.65, 1.4);
      const hip = 0x2a3446;
      ball(tor, 0, 0.03, 0, 0.406, 0.255, 0.322, hip);
      cyl(tor, 0, 0.29, 0, 0.233, 0.47, shirt, 'lit', 'cone').scale.z = 0.343;
      ball(tor, 0, 0.49, 0, 0.442, 0.206, 0.323, shirt);
      cyl(tor, 0, 0.555, 0, 0.094, 0.13, skin);
      cyl(tor, 0, 0.545, 0, 0.128, 0.058, paper);
      box(tor, 0, 0.321, 0.171, 0.016, 0.348, 0.012, 0xfdd69a);
      for (const side of [-1, 1]) {
        rod(tor, [side * 0.11, 0.553, 0.1], [0, 0.34, 0.18], 0.012, ink);
        const foot = group(g, side * 0.124, 0, 0);
        ball(foot, 0, 0.087, 0.065, 0.189, 0.171, 0.308, ink);
        box(foot, 0, 0.044, 0.056, 0.163, 0.053, 0.27, paper);
        const limb = (rad, c) => rod(g, [0, 0, 0], [0, 1, 0], rad, c);
        a.legs.push({
          side,
          foot,
          thigh: limb(0.105, hip),
          calf: limb(0.083, hip),
          knee: ball(g, 0, 0, 0, 0.202, 0.19, 0.2, hip),
        });
        const sleeve = rod(tor, [0, 0, 0], [0, 1, 0], 0.082, shirt),
          arm = rod(tor, [0, 0, 0], [0, 1, 0], 0.062, skin);
        a.arms.push({
          side,
          sleeve,
          arm,
          elbow: ball(tor, 0, 0, 0, 0.16, 0.17, 0.16, shirt),
          hand: ball(tor, 0, 0, 0, 0.146, 0.14, 0.168, skin),
        });
      }
      box(tor, 0, 0.271, 0.181, 0.102, 0.13, 0.019, paper);
      box(tor, 0, 0.3, 0.193, 0.071, 0.026, 0.008, 0x2e9b9a);
      const head = (a.head = group(tor, 0, 0.791, 0.029));
      ball(head, 0, 0, 0, 0.495, 0.504, 0.462, skin);
      ball(head, 0, 0.067, -0.047, 0.537, 0.493, 0.483, hair);
      ball(head, 0, 0.145, 0.08, 0.511, 0.219, 0.326, hair);
      for (const side of [-1, 1]) {
        ball(head, side * 0.24, -0.035, 0, 0.094, 0.122, 0.095, skin);
        const lock = ball(head, side * 0.198, 0.043, 0.115, 0.109, 0.264, 0.154, hair);
        lock.rotation.z = side * 0.28;
        ball(head, side * 0.094, -0.028, 0.211, 0.042, 0.069, 0.033, 0x302437);
        ball(head, side * 0.099, -0.012, 0.226, 0.013, 0.016, 0.013, paper, 'light');
        ball(head, side * 0.142, -0.083, 0.177, 0.07, 0.032, 0.022, 0xed886e);
        rod(head, [side * 0.066, 0.037, 0.219], [side * 0.135, 0.046, 0.193], 0.011, hair);
        if (k % 4 === 0) {
          part('ring', head, side * 0.095, -0.019, 0.235, 0.182, 0.15, 0.135, ink);
          rod(head, [side * 0.18, 0, 0.23], [side * 0.25, 0.004, 0], 0.009, ink);
        }
      }
      if (k % 4 === 0) box(head, 0, -0.01, 0.235, 0.045, 0.015, 0.012, ink);
      for (let j = 0; j < 4; j++)
        ball(head, -0.146 + j * 0.083, 0.132 - (j % 2) * 0.022, 0.185, 0.119, 0.153, 0.093, hair).rotation.z =
          -0.58;
      a.mouth = ball(head, 0, -0.121, 0.203, 0.069, 0.018, 0.022, 0x8d3e36);
      if (job === 'cook') {
        box(tor, 0, 0.26, 0.185, 0.335, 0.472, 0.024, 0x286063);
        cyl(head, 0, 0.25, 0, 0.238, 0.18, paper);
        for (let i = -1; i <= 1; i++) ball(head, 0.141 * i, 0.357, 0, 0.31, 0.27, 0.42, paper);
      } else if (job === 'repair') {
        ball(head, 0, 0.19, 0, 0.58, 0.32, 0.56, 0xf5a91b);
        cyl(head, 0, 0.143, 0.05, 0.32, 0.04, 0xf5a91b);
        box(tor, 0, 0.188, 0.18, 0.395, 0.062, 0.018, 0xfcbd39);
      } else if (k % 3 === 1) {
        ball(head, 0, 0.247, -0.16, 0.267, 0.269, 0.258, hair);
        cyl(head, 0, 0.211, -0.151, 0.121, 0.042, brass);
      } else if (k % 3 === 2) {
        ball(head, 0, -0.06, -0.16, 0.502, 0.47, 0.294, hair);
      }
      if (job === 'edit' || job === 'monitor') {
        for (const side of [-1, 1]) ball(head, side * 0.255, -0.023, 0, 0.13, 0.201, 0.167, ink);
        part('ring', head, 0, 0.065, 0, 0.574, 0.527, 0.42, ink);
      }
      if (player) {
        box(tor, 0, 0.306, -0.187, 0.323, 0.365, 0.15, 0x403740);
        box(tor, 0, 0.284, -0.273, 0.276, 0.189, 0.056, 0x975134);
        box(tor, 0, 0.338, -0.307, 0.053, 0.059, 0.01, brass);
        for (const d of [-1, 1]) rod(tor, [d * 0.15, 0.55, -0.12], [d * 0.19, 0.1, -0.14], 0.029, 0x844632);
      }
      if (job === 'cook' || job === 'repair' || job === 'draw') {
        a.tool = rod(
          tor,
          [0, 0, 0],
          [0, 1, 0],
          job === 'draw' ? 0.009 : 0.02,
          job === 'cook' ? 0x81492c : 0xc9d6d7,
        );
        a.tip = ball(tor, 0, 0, 0, 0.064, 0.062, 0.066, job === 'repair' ? 0xf2a32d : ink);
      }
      a.pose = (t, speed = 0) => {
        const f = t * 2.4 + a.phase,
          swing = Math.sin(f),
          u = Math.cos(f),
          blink = Math.cos(f * 0.64);
        const stride = player ? Math.sin(t * 10) * speed : job === 'run' ? Math.sin(t * 9) : 0;
        tor.position.y = pel + 0.008 * u + 0.032 * Math.abs(stride);
        tor.rotation.x = sit
          ? 0.09 + 0.031 * swing
          : job === 'repair'
            ? 0.2 + 0.07 * u
            : job === 'cook'
              ? 0.12
              : 0.027;
        head.rotation.y = (job === 'talk' ? 0.29 : 0.125) * Math.sin(f * 0.54);
        head.rotation.x = (job === 'read' || job === 'cook' || job === 'type' ? 0.23 : 0.055) + 0.059 * blink;
        a.mouth.scale.y = job === 'talk' && blink > 0 ? 0.024 + 0.047 * Math.abs(Math.sin(t * 11)) : 0.018;
        for (const l of a.legs) {
          const d = l.side,
            step = d * stride,
            run = job === 'run';
          const knee = [
            d * 0.132,
            sit ? 0.5 : 0.473 + (run ? 0.2 : 0.1) * Math.abs(step),
            sit ? 0.376 : 0.061 + step * 0.208,
          ];
          const toe = [d * 0.133, Math.max(0, step) * (run ? 0.276 : 0.119), sit ? 0.37 : step * 0.312];
          l.knee.position.set(...knee);
          l.foot.position.set(...toe);
          line(l.thigh, [d * 0.103, tor.position.y, 0], knee);
          line(l.calf, knee, [toe[0], toe[1] + 0.11, toe[2]]);
        }
        for (const l of a.arms) {
          const d = l.side,
            b = Math.sin(f * 3 + d),
            v = d * stride;
          let hand = [d * 0.177, 0.211 + 0.029 * b, 0.49 + 0.031 * u],
            elbow = [d * 0.294, 0.19, 0.18];
          if (job === 'talk') hand = [d * 0.19, 0.33 + 0.145 * Math.sin(f + d), 0.418 + 0.062 * u];
          if (job === 'eat' || job === 'read')
            hand = [
              d * 0.153,
              0.269 + (job === 'eat' && d > 0 ? 0.154 * (1 + swing) : 0),
              0.422 - 0.14 * (d > 0 ? swing : 0),
            ];
          if (job === 'repair') hand = [d * 0.167, 0.221 + 0.107 * u, 0.506 + 0.052 * b];
          if (job === 'cook') hand = [d * 0.176 + 0.064 * swing, 0.19 + 0.045 * b, 0.421 + 0.097 * u];
          if (job === 'present') ((hand = [d * 0.31, 0.5 + 0.21 * swing, 0.48]), (elbow = [d * 0.36, 0.37, 0.15]));
          if (player || job === 'run') {
            hand = [d * 0.275, -0.051 + Math.abs(v) * 0.084, 0.075 - v * 0.353];
            elbow = [d * 0.29, 0.197, -v * 0.23];
          }
          l.hand.position.set(...hand);
          l.elbow.position.set(...elbow);
          line(l.sleeve, [d * 0.176, 0.486, 0.004], elbow);
          line(l.arm, elbow, hand);
          if (a.tool && d === 1) {
            const end = [
              hand[0] - 0.14,
              job === 'cook' ? 0.021 : job === 'draw' ? 0.183 : hand[1] + 0.012,
              job === 'repair' ? 0.695 : 0.6,
            ];
            line(a.tool, hand, end);
            a.tip.position.set(...end);
          }
        }
      };
      a.pose(0);
      if (!player) s.actors.push(a);
      return a;
    }
    Object.assign(s, { person, seat });
  };
})(Yard);
