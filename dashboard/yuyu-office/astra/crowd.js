// Screen-space LOD. The fixed orthographic overview reuses the WebGL room buffer.
// At closer range the same palette, poses and locomotion drive the full 3D rig.
function sprite(c, a, x, y, s, t, face = false) {
  const p = a.appearance,
    k = a.outfit === 2 ? 1 : a.sit || 0,
    walk = a.moving ? Math.sin(5.9 * a.walk) : 0;
  const back = !face && Math.cos(a.yaw) < -0.5,
    look = face ? 0 : Math.sin(a.yaw);
  const b = a.id === 'boss',
    shirt = p.suit,
    white = '#fff4df',
    navy = '#23324b';
  c.save();
  c.translate(x, y);
  c.scale(s * p.height, s * p.height);
  function oval(x, y, w, h, color, angle = 0) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, w, h, angle, 0, Math.PI * 2);
    c.fill();
  }
  function rect(x, y, w, h, color, r = 0.07) {
    c.fillStyle = color;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
  }
  oval(0.08, 0.015, 0.55, 0.165, '#12283844');
  if (a.id === 'player') {
    oval(0, 0, 0.55, 0.21, '#ffd266');
    oval(0, 0, 0.44, 0.15, '#7e4939');
  }
  for (const j of [-1, 1]) {
    const dx = 0.14 * j + look * walk * 0.13 * j;
    rect(dx - 0.113, -0.57, 0.226, 0.54, navy);
    oval(dx, -0.04 - j * walk * 0.085, 0.137, 0.091, white);
  }
  c.translate(0, 0.158 * k - Math.abs(walk) * 0.06 + (a.mode === '健身' ? 0.09 * Math.sin(t * 3) : 0));
  rect(-0.33, -0.99, 0.66, 0.65, shirt, 0.2);
  if (!back) {
    rect(-0.052, -0.93, 0.104, 0.51, white);
    rect(0.133, -0.745, 0.118, 0.092, b ? '#ffc661' : white, 0.02);
  }
  for (const j of [-1, 1]) {
    const wave = a.mode === '交談' || a.mode === '會議' ? 0.23 + 0.1 * Math.sin(t * 5 + a.index) : 0;
    const dy = (j > 0 ? wave : 0) + j * walk * 0.105;
    oval(j * 0.335, -0.655 - dy * 0.6, 0.107, 0.213, shirt, j * dy * 1.6);
    oval(j * 0.361, -0.48 - dy, 0.096, 0.1, p.skin);
  }
  if (!back && b && a.outfit) {
    rect(-0.1, -0.83, 0.2, 0.28, '#b68a5c');
    rect(-0.1, -0.86, 0.2, 0.04, white);
    rect(0, -1.02, 0.02, 0.18, '#462319');
  } else if (!back && (b || a.mode === '閱讀')) rect(-0.23, -0.74, 0.45, 0.31, b ? '#d5deea' : '#efbe78', 0.035);
  if (back && k) rect(-0.305, -0.62, 0.61, 0.49, '#614949');
  c.translate(0, Math.sin(t * 1.7 + (a.index || 0)) * 0.014);
  c.scale(p.head, p.head);
  if (p.style === 1) oval(-0.28, -1.675, 0.238, 0.24, p.hair);
  oval(0, -1.314, 0.526, 0.5, p.hair);
  oval(-0.422, -1.183, 0.102, 0.11, p.skin);
  oval(0.422, -1.183, 0.102, 0.11, p.skin);
  if (!back) {
    oval(look * 0.06, -1.198, 0.44, 0.392, p.skin);
    for (const j of [-1, 1]) {
      oval(0.16 * j + look * 0.145, -1.2, 0.058, 0.081, p.eyes || navy);
      oval(0.16 * j - 0.013 + look * 0.145, -1.229, 0.019, 0.025, white);
      oval(0.26 * j + look * 0.12, -1.08, 0.07, 0.034, '#ef9e84');
    }
    oval(look * 0.13, -1.042, 0.05, 0.021, '#96443f');
    for (let i = -2; i < 3; i++)
      oval(i * 0.157, -1.579 + 0.028 * i * i, 0.132, 0.212, p.hair, 0.25 * ((p.style % 3) - 1) + 0.19 * i);
  } else oval(0, -1.27, 0.49, 0.47, p.hair);
  if (p.style === 4) rect(-0.5, -1.74, 1, 0.258, shirt, 0.14);
  if (p.accessory === 0 && !back) rect(-0.29, -1.24, 0.58, 0.032, navy, 0.02);
  if (p.accessory === 1) for (const j of [-1, 1]) oval(0.45 * j, -1.225, 0.096, 0.167, navy);
  if (p.accessory === 2) rect(-0.442, -1.54, 0.884, 0.088, shirt);
  if (b) rect(0.238, -1.61, 0.172, 0.173, '#aed1ff', 0.034);
  c.restore();
}
const photoAtlas = new WeakMap();
export function drawCrowd(canvas, actors, view, time, wall = false) {
  const c = canvas.getContext('2d'),
    w = canvas.clientWidth,
    h = canvas.clientHeight;
  const d = Math.min(2, devicePixelRatio);
  if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) {
    canvas.width = Math.round(w * d);
    canvas.height = Math.round(h * d);
  }
  c.setTransform(d, 0, 0, d, 0, 0);
  c.clearRect(0, 0, w, h);
  if (wall) {
    const cols = w / h > 1 ? 20 : 10,
      rows = 100 / cols,
      scale = Math.min(h / rows / 2.65, w / cols / 1.7);
    const cell = w / cols,
      step = h / rows;
    c.fillStyle = '#112f3d';
    c.fillRect(0, 0, w, h);
    actors.forEach((a, i) => {
      const x = ((i % cols) + 0.5) * cell,
        y = (Math.floor(i / cols) + 0.78) * step;
      // Bake the roster portraits once per size, then animate each resident independently.
      let cellImage = photoAtlas.get(a);
      if (!cellImage || cellImage.size !== scale || cellImage.suit !== a.appearance.suit) {
        const image = document.createElement('canvas');
        image.width = Math.ceil(scale * 3);
        image.height = Math.ceil(scale * 5);
        const brush = image.getContext('2d');
        brush.scale(2, 2);
        sprite(brush, { ...a, sit: 0, moving: false, mode: '工作' }, image.width / 4, scale * 2.25, scale, 0, true);
        cellImage = { size: scale, image, suit: a.appearance.suit };
        photoAtlas.set(a, cellImage);
      }
      const img = cellImage.image;
      c.drawImage(
        img,
        x - img.width / 4,
        y - scale * 2.25 + scale * 0.04 * Math.sin(time * 2.3 + i),
        img.width / 2,
        img.height / 2
      );
      c.fillStyle = '#e3f1e7';
      c.font = 'bold ' + Math.min(13, cell / 4.3) + 'px sans-serif';
      c.textAlign = 'center';
      c.fillText(a.name, x, y + 0.187 * step, cell - 2);
    });
    return;
  }
  const origin = view.screen(0, 0, 0),
    scale = Math.hypot(origin.x - view.screen(1, 0, 0).x, origin.y - view.screen(1, 0, 0).y);
  actors
    .map((a) => ({ a, p: view.screen(a.x, 0, a.z) }))
    .sort((a, b) => a.p.y - b.p.y)
    .forEach(({ a, p }) => sprite(c, a, p.x, p.y, scale * 0.8, time));
}
