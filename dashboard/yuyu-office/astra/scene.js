import { env, foliage, daylight } from './environment.js';
import { drawBoard } from './meeting.js';
import { texture } from './render.js';
import { plans } from './floors.js';
import { equipment } from './equipment.js';

const ink = '#203044',
  brass = '#c39758',
  wood = '#8c5031',
  paper = '#fff0d8',
  mint = '#85efd0';
const spines = ['#ac5940', '#e4c400', '#2e6665', '#e9c9a5', '#506581', '#924758', '#b1824d'];

function sign(text, accent, sub = '') {
  return texture(512, 112, (c, w, h) => {
    c.fillStyle = accent;
    c.beginPath();
    c.roundRect(0, 0, w, h, 16);
    c.fill();
    c.fillStyle = '#f6be64';
    c.fillRect(12, 20, 7, 72);
    c.fillStyle = '#fff';
    c.font = 'bold 52px sans-serif';
    c.fillText(text, 42, sub ? 60 : 74, 446);
    if (sub) {
      c.fillStyle = mint;
      c.font = 'bold 29px sans-serif';
      c.fillText(sub, 44, 98, 440);
    }
  });
}
function display(text, financial) {
  return texture(640, 340, (c, w, h) => {
    c.fillStyle = '#102338';
    c.fillRect(0, 0, w, h);
    c.fillStyle = mint;
    c.font = 'bold 36px sans-serif';
    c.fillText(text, 25, 54);
    for (let i = 0; i < 5; i++) {
      c.fillStyle = '#234152';
      c.fillRect(25, 85 + 40 * i, 590, 2);
    }
    if (financial) {
      const changes = [-2.67, 1.8, -0.7, 3.2, 2.23, -1.22, 0.9, -2.25, 1.45];
      changes.forEach((v, i) => {
        c.fillStyle = v > 0 ? '#ff9984' : mint;
        c.fillRect(i * 62 + 46, 170, 34, -v * 27);
      });
    } else
      for (let i = 0; i < 6; i++) {
        c.fillStyle = i % 2 ? '#ffbf6a' : mint;
        c.fillRect(28, 88 + 30 * i, 12, 12);
        c.fillRect(59, 89 + 30 * i, 120 + (i % 3) * 58, 9);
        c.fillStyle = '#719abe';
        c.fillRect(320, 88 + 30 * i, 200 - (i % 4) * 21, 9);
      }
    c.fillStyle = '#fff';
    c.font = 'bold 26px sans-serif';
    c.fillText(
      financial ? 'MOCK · 量序示意  2026-12-02 16:00 UTC+8' : 'MOCK · 量序示意  2026-12-02 16:00 UTC+8',
      25,
      312,
      592
    );
  });
}
function floorSurface(panel, n, base) {
  const floor = texture(1792, 1152, (c, w, h) => {
    c.fillStyle = base;
    c.fillRect(0, 0, w, h);
    let seed = 63;
    const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    const plank = [3, 7, 8].includes(n),
      step = plank ? 24 : 80;
    for (let y = 0; y < h; y += step)
      for (let x = plank && y % 48 ? -96 : 0; x < w; x += plank ? 192 : step) {
        const width = plank ? 192 : step;
        c.fillStyle = 'rgba(255,249,226,' + rnd() * 0.16 + ')';
        c.fillRect(x, y, width, step);
        c.strokeStyle = '#38291c26';
        c.strokeRect(x, y, width, step);
        if (plank)
          for (let i = 0; i < 14; i++) {
            c.fillStyle = '#532c2217';
            c.fillRect(x + rnd() * 100, y + rnd() * 24, 75 * rnd(), 1);
          }
      }
    if (n === 6)
      for (let y = 4; y < h; y += 8)
        for (let x = 2; x < w; x += 8) {
          c.fillStyle = '#ffffff24';
          c.fillRect(x + rnd() * 5, y, 1, 1);
        }
    for (let i = 0; i < 10; i++) {
      const x = i * 185;
      c.fillStyle = 'rgba(255,242,189,.15)';
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x + 136, 0);
      c.lineTo(x + 305, 430);
      c.lineTo(x + 175, 430);
      c.fill();
    }
    const shade = c.createLinearGradient(0, 0, 0, 160);
    shade.addColorStop(0, '#24181263');
    shade.addColorStop(1, 'transparent');
    c.fillStyle = shade;
    c.fillRect(0, 0, w, 160);
  });
  panel(0, 0.012, 0, 28, 18, floor, true);
}
export function interior(b, panel, f, night, opts) {
  const { box, ball, tube, ao } = b,
    n = f.n,
    accent = f.color,
    items = plans[n - 1].map((o) => ({ ...o, height: 1.3 }));
  box(0, -0.27, 0, 28.5, 0.52, 18.5, ink);
  box(0, -0.06, 0, 28.4, 0.085, 18.38, brass, 'metal');
  floorSurface(panel, n, f.floor);
  // Hafen panorama behind the mullions. All furnishings are in world metres.
  const city = texture(1920, 400, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, night ? '#1e3258' : ['#a8cae8', '#80c3e3', '#e9b28e', '#9cb6ce'][env.season]);
    g.addColorStop(1, night ? '#c58680' : '#ffe7ba');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#ffe7a7';
    c.beginPath();
    c.arc(
      960 + 800 * daylight().azimuth * (night ? -1 : 1),
      65 + 68 * Math.abs(daylight().azimuth),
      night ? 32 : 45,
      0,
      7
    );
    c.fill();
    for (let i = 0; i < 54; i++) {
      const y = 120 + ((i * 179) % 177);
      c.fillStyle = night ? '#233853' : '#6c91a5';
      c.fillRect(i * 36, y, 33, h);
      for (let j = y + 8; j < h; j += 14)
        for (let k = 0; k < 3; k++)
          if ((j + k * i) % 5 > 1) {
            c.fillStyle = night ? '#f9cb89' : '#b2d6d9';
            c.fillRect(i * 36 + k * 9 + 4, j, 5, 7);
          }
    }
    c.strokeStyle = '#ebc98f';
    c.lineWidth = 4;
    c.beginPath();
    c.arc(375, 211, 126, 0, 7);
    c.stroke();
    for (let i = 0; i < 20; i++) {
      c.beginPath();
      c.moveTo(375, 211);
      c.lineTo(375 + 126 * Math.cos(i * 0.314), 211 + 126 * Math.sin(i * 0.314));
      c.stroke();
    }
  });
  panel(0, 2.16, -8.93, 28, 4.25, city);
  for (let i = -14; i <= 14; i += 2) {
    box(i, 2.1, -8.83, 0.09, 4.3, 0.16, ink, 'metal');
    box(i + 0.03, 2.1, -8.735, 0.025, 4.22, 0.02, brass);
  }
  for (const side of [-1, 1]) {
    box(14 * side, 1, 0, 0.16, 2, 18, accent);
    box(14 * side, 2, 0, 0.23, 0.07, 18, brass, 'metal');
    for (let z = -8; z <= 8; z += 2) box(14 * side, 2.97, z, 0.1, 1.9, 1.98, '#a9e0ec', 'glass');
  }
  box(0, 4.19, -8.86, 28, 0.26, 0.5, ink);
  box(0, 4.02, -8.55, 28, 0.043, 0.04, '#ffd885', 'glow');
  box(0, 0.21, -8.8, 28, 0.4, 0.22, wood);
  panel(0, 3.54, -8.39, 5.21, 1.12, sign(n + 'F  ' + f.name, ink, 'QUANTDESK    /    ' + f.en));
  // A cutaway exposes the stepped ceiling edge, light channels and timber baffles.
  for (const side of [-1, 1]) {
    box(side * 13.79, 4.24, 0, 0.56, 0.17, 18, n === 3 || n === 8 ? wood : ink);
    box(side * 13.52, 4.16, 0, 0.052, 0.08, 17.9, night ? '#ffce82' : '#fff5df', 'glow');
    for (let j = 0; j < 9; j++) box(side * 13.78, 4.04, j * 2 - 8, 0.53, 0.25, 0.1, brass, 'metal');
  }
  if (n === 1 || n === 8) {
    // Inlaid centre aisle, terminating at the sculpture or executive desk.
    const end = n === 1 ? 1 : -4;
    const len = 8.8 - end;
    box(0, 0.016, end + len / 2, 3.4, 0.006, len, n === 1 ? '#9e6a45' : '#253450');
    for (const side of [-1, 1]) {
      box(side * 1.59, 0.02, end + len / 2, 0.044, 0.004, len, brass, 'metal');
      for (let i = 0; i < 5; i++)
        box(side * 0.215, 0.02, 6.2 - i * 0.64, 0.48, 0.004, 0.042, brass, 'metal', 0, -side * 0.42);
    }
  }
  for (const z of [-3.78, 1.7]) {
    box(0, 0.026, z, 27, 0.018, 0.054, brass, 'metal');
    for (let i = -12; i < 13; i += 3) box(i, 0.026, z + 0.13, 0.5, 0.015, 0.043, paper);
  }
  function plant(x, z, s = 1) {
    tube(x, 0.28 * s, z, 0.67 * s, 0.54 * s, 0.67 * s, paper);
    tube(x, 0.55 * s, z, 0.61 * s, 0.04, 0.61 * s, wood);
    for (let i = 0; i < 9; i++) {
      const t = i * 2.4;
      ball(
        x + Math.sin(t) * 0.22 * s,
        (0.81 + 0.064 * i) * s,
        z + Math.cos(t) * 0.23 * s,
        0.32 * s,
        0.86 * s,
        0.22 * s,
        ['#295743', foliage[env.season], foliage[env.season]][i % 3],
        'solid',
        Math.cos(t) * 0.69,
        0,
        -Math.sin(t) * 0.64
      );
    }
  }
  function books(x, z) {
    box(x, 1.28, z, 3.8, 2.54, 0.69, wood);
    for (let j = 0; j < 5; j++) {
      box(x, 0.19 + j * 0.47, z + 0.12, 3.89, 0.068, 0.87, '#b27849');
      for (let i = 0; i < 20; i++) {
        const h = 0.285 + ((i * 5 + j * 3) % 7) * 0.017,
          X = x - 1.74 + i * 0.182,
          Y = 0.226 + j * 0.47;
        box(X, Y + h / 2, z + 0.49, 0.165, h, 0.27, spines[(j * 23 + i * i + i * 5) % 7]);
        box(X, Y + 0.076, z + 0.63, 0.133, 0.026, 0.014, brass, 'metal');
      }
    }
    box(x, 2.55, z, 3.91, 0.086, 0.88, '#b27849');
  }
  function table(x, z, w = 3.65) {
    box(x, 0.832, z, w, 0.122, 1.43, n === 5 ? '#dde0e9' : n === 2 ? '#37485a' : '#ac7249');
    box(x, 0.734, z, w - 0.04, 0.06, 1.39, brass, 'metal');
    for (const side of [-1, 1]) box(x + side * (w / 2 - 0.23), 0.37, z, 0.13, 0.74, 1.21, ink, 'metal');
  }
  function monitor(x, z, text, size) {
    box(x, 1.16, z, 0.084, 0.6, 0.1, ink, 'metal');
    box(x, 0.924, z, 0.55, 0.065, 0.36, ink);
    box(x, 1.47, z, size, 0.58 * size, 0.104, ink);
    panel(x, 1.47, z + 0.058, size * 0.947, size * 0.507, display(text, n === 2 || n === 3 || n === 8));
    box(x, 1.47, z + 0.066, size * 0.947, size * 0.507, 0.012, '#b0edff', 'glass');
    box(x, 0.935, z + 0.53, 0.78, 0.049, 0.27, ink);
    for (let i = 0; i < 8; i++) box(x - 0.32 + i * 0.09, 0.962, z + 0.53, 0.07, 0.012, 0.21, '#889bad');
    ball(x + 0.57, 0.948, z + 0.5, 0.146, 0.084, 0.22, paper);
  }
  for (const o of items) {
    const { x, z, kind, name } = o;
    ao(x, z + 0.22, o.w * 1.59, 3.52);
    if (!['stairs', 'lift', 'plant'].includes(kind)) {
      box(x, 0.023, z, o.w + 0.21, 0.018, o.d + 0.18, n === 6 ? '#30424b' : accent);
      box(x, 0.034, z + o.d / 2, o.w, 0.011, 0.039, '#efca89');
    }
    if (n === 1 && kind === 'desk') {
      // Fluted reception counter and illuminated overhead canopy.
      for (let k = -10; k <= 10; k++) box(x + 0.17 * k, 0.41, z + 0.64, 0.11, 0.73, 0.07, wood);
      box(x, 0.74, z + 0.69, 3.52, 0.045, 0.045, mint, 'glow');
      for (const side of [-1, 1]) tube(x + side * 1.56, 3.66, z, 0.033, 1.14, 0.033, brass, 'metal');
      tube(x, 3.07, z, 4.02, 0.153, 1.32, accent);
      tube(x, 2.97, z, 3.91, 0.055, 1.23, '#ffc470', 'glow');
    }
    if (n === 8 && kind === 'executive') {
      // Irregular market skyline carved into the panel behind the chair.
      for (let j = -6; j <= 6; j++) {
        const h = 0.44 + (((j + 8) * 7) % 11) * 0.075;
        box(x + j * 0.264, 1.07 + h / 2, z - 1.02, 0.19, h, 0.084, j % 3 ? brass : mint, 'metal');
      }
    }
    if (n === 4 && kind === 'meeting') {
      o.height = 2.38;
      for (const side of [-1, 1]) {
        box(x + side * 1.93, 1.16, z, 0.07, 2.32, 2.1, '#7eaeb3', 'glass');
        for (const dz of [-1, 1]) box(x + side * 1.93, 1.18, z + dz, 0.06, 2.36, 0.063, brass, 'metal');
      }
      box(x, 2.36, z - 1, 3.92, 0.11, 0.09, brass, 'metal');
      box(x, 1.16, z - 1, 3.85, 2.32, 0.063, '#b0d2db', 'glass');
    }
    if (n === 7 && kind === 'counter') {
      for (let k = -4; k <= 4; k++)
        box(x + k * 0.42, 2.32, z - 0.21, 0.42, 0.16, 1.4, k % 2 ? '#984c2e' : paper, 'solid', 0.14);
      for (const side of [-1, 1]) box(x + side * 1.75, 1.74, z - 0.74, 0.08, 1.4, 0.08, wood);
    }
    if (n === 1 && kind === 'art') {
      for (let j = 0; j < 3; j++) tube(x, 0.67 + 0.18 * j, z, 0.72 - j * 0.13, 0.17, 0.72 - j * 0.13, accent, 'metal');
    }
    switch (kind) {
      case 'lift':
        o.height = 3.58;
        box(x, 1.75, z, 3.84, 3.5, 1.75, accent);
        for (const side of [-1, 1]) {
          box(x + side * 0.694, 1.45, z + 0.89, 1.37, 2.9, 0.072, '#97a5ac', 'metal');
          box(x + side * 1.44, 1.485, z + 0.935, 0.067, 2.96, 0.11, brass);
        }
        box(x + 1.66, 1.3, z + 0.9, 0.181, 0.35, 0.08, mint, 'glow');
        break;
      case 'stairs':
        o.height = 2.3;
        for (let i = 0; i < 9; i++)
          box(x, 0.12 * (i + 1), z + 0.85 - i * 0.215, 3.4, 0.24 * (i + 1), 0.223, i % 2 ? '#b99878' : paper);
        for (const side of [-1, 1]) box(x + side * 1.63, 1.89, z, 0.1, 0.12, 2.9, brass, 'metal', 0.83);
        break;
      case 'plant':
        plant(x, z, 1.21);
        plant(x - 0.78, z + 0.24, 0.64);
        plant(x + 0.78, z - 0.23, 0.72);
        break;
      case 'shelf':
        o.height = 2.56;
        books(x, z);
        break;
      case 'art':
        tube(x, 0.27, z, 2.4, 0.51, 2.4, ink);
        tube(x, 0.56, z, 2.31, 0.08, 2.31, brass, 'metal');
        for (let i = 0; i < 18; i++)
          ball(
            x + Math.cos(i * 0.349) * 0.93,
            1.67 + Math.sin(i * 0.349) * 0.93,
            z,
            0.255,
            0.255,
            0.255,
            i % 3 ? brass : mint,
            'metal'
          );
        for (let i = -2; i < 3; i++)
          box(x + i * 0.24, 1.41 + i * 0.1, z, 0.17, 0.51 + i * 0.135, 0.19, i % 2 ? '#d67860' : accent, 'metal');
        break;
      case 'rack':
        o.height = 2.45;
        for (let i = -1; i <= 1; i++) {
          box(x + i, 1.2, z, 0.94, 2.38, 1.18, ink, 'metal');
          for (let j = 0; j < 10; j++) {
            box(x + i, 0.24 + j * 0.21, z + 0.6, 0.83, 0.16, 0.055, '#34475b');
            box(x + i + 0.28, 0.24 + j * 0.21, z + 0.64, 0.14, 0.043, 0.025, j % 3 ? mint : '#ffad62', 'glow');
          }
        }
        break;
      case 'locker':
        for (let i = -2; i <= 2; i++) {
          box(x + i * 0.58, 1.08, z, 0.551, 2.16, 0.73, accent);
          box(x + i * 0.58 + 0.19, 1.08, z + 0.38, 0.054, 0.24, 0.05, brass);
          for (let j = 0; j < 3; j++) box(x + i * 0.58, 1.76 + j * 0.086, z + 0.38, 0.31, 0.026, 0.018, ink);
        }
        break;
      case 'board':
      case 'screen':
        o.height = 2.55;
        box(x, 1.41, z, 3.86, 2.31, 0.24, ink);
        for (const side of [-1, 1]) box(x + side * 1.5, 0.26, z, 0.102, 0.52, 0.39, brass);
        if (n === 4 && opts.meetings?.[n] && name !== '專案牆') {
          const m = opts.meetings[n];
          panel(
            x,
            1.41,
            z + 0.132,
            3.67,
            1.98,
            texture(684, 312, (g, w, h) => {
              drawBoard(g, m.pages[m.page], w, h);
              g.fillStyle = 'white';
              g.font = 'bold 23px sans-serif';
              g.fillText(m.title, 18, h - 16, w - 36);
            })
          );
        } else if (kind === 'screen') panel(x, 1.41, z + 0.132, 3.67, 1.98, display(name, n === 2 || n === 8));
        else {
          box(x, 1.41, z + 0.13, 3.65, 2.1, 0.035, paper);
          for (let j = 0; j < 3; j++)
            for (let i = 0; i < 5; i++) {
              const X = x - 1.39 + i * 0.687,
                Y = 0.77 + j * 0.632;
              box(
                X,
                Y,
                z + 0.17,
                0.54,
                0.48,
                0.027,
                ['#e99f53', '#92ccc1', '#e18279'][(i + j) % 3],
                'solid',
                0,
                0,
                0.03 * (i - 2)
              );
              for (let q = 0; q < 3; q++) box(X, Y + 0.076 - 0.076 * q, z + 0.19, 0.36 - q * 0.042, 0.022, 0.01, ink);
            }
        }
        break;
      case 'sofa':
        box(x, 0.37, z - 0.35, 3.55, 0.55, 1.15, accent);
        box(x, 0.79, z - 0.79, 3.56, 0.74, 0.3, accent);
        for (let i = -1; i <= 1; i++) ball(x + i * 1.1, 0.667, z - 0.25, 1.21, 0.24, 1.05, '#ce9669');
        for (const side of [-1, 1])
          box(x + side * 1.44, 0.95, z - 0.49, 0.5, 0.52, 0.23, paper, 'solid', -0.2, 0, side * 0.21);
        tube(x, 0.24, z + 0.75, 1.24, 0.45, 0.64, wood);
        tube(x, 0.48, z + 0.75, 1.35, 0.06, 0.74, paper);
        break;
      case 'machine':
      case 'mat':
        equipment(b, o);
        break;
      case 'guide':
      case 'counter':
        box(x, 0.51, z, 3.72, 1.02, 1.4, wood);
        box(x, 1.1, z, 3.92, 0.19, 1.54, paper);
        for (let i = -8; i <= 8; i++) box(x + i * 0.205, 0.52, z + 0.7, 0.066, 0.93, 0.044, brass);
        for (let i = 0; i < 5; i++) tube(x - 1.4 + i * 0.37, 1.332, z, 0.24, 0.28, 0.24, i % 2 ? paper : accent);
        box(x + 0.97, 1.51, z, 0.9, 0.63, 0.75, ink, 'metal');
        panel(x + 0.97, 1.54, z + 0.39, 0.8, 0.42, display(name, false));
        break;
      default: {
        table(x, z);
        if (kind === 'executive') {
          box(x, 0.54, z - 0.83, 3.8, 1.03, 0.26, wood);
          box(x, 0.23, z - 1.03, 3.5, 0.19, 0.32, brass, 'metal');
          for (let i = -3; i <= 3; i++) box(x + 0.47 * i, 1.23, z - 0.92, 0.39, 0.4, 0.12, spines[i + 3]);
        }
        if (kind === 'pod') for (const side of [-1, 1]) box(x + side * 1.83, 1.16, z, 0.12, 2.33, 1.98, accent);
        if (['terminal', 'desk', 'pod', 'executive'].includes(kind)) {
          box(
            x - 0.36,
            0.916,
            z + 0.55,
            0.274,
            0.018,
            0.226,
            opts.visited.includes(o.id) ? '#7fe4bb' : '#ffd47b',
            'solid',
            0,
            0.32
          );
          tube(x + 1.14, 0.91, z + 0.3, 0.314, 0.012, 0.314, '#8b644a', 'glass');
          monitor(x - 0.71, z - 0.21, name, 1.41);
          if (kind === 'terminal') monitor(x + 0.85, z - 0.21, '研究數據', 1.42);
          else {
            tube(x + 1.15, 1.13, z + 0.3, 0.252, 0.47, 0.252, '#dfb47d');
            tube(x + 1.15, 1.42, z + 0.3, 0.036, 0.39, 0.036, ink);
            box(x + 0.54, 0.947, z + 0.17, 0.68, 0.12, 0.49, paper);
          }
        } else {
          for (let i = -1; i <= 1; i++) {
            box(x + i * 1.09, 0.947, z + 0.24, 0.68, 0.089, 0.54, paper, 'solid', 0, i * 0.22);
            box(x + i * 1.09, 0.995, z + 0.24, 0.025, 0.013, 0.53, wood);
            if (kind === 'reading') {
              tube(x + i, 1.26, z - 0.38, 0.046, 0.74, 0.046, brass, 'metal');
              ball(x + i, 1.63, z - 0.38, 0.721, 0.36, 0.46, '#ffa84c');
              ball(x + i, 1.54, z - 0.38, 0.61, 0.17, 0.42, '#fff1ba', 'glow');
              ball(x + i, 0.905, z + 0.068, 0.926, 0.012, 0.79, '#ffcd66', 'glass');
            } else tube(x + i * 1.07, 1.02, z - 0.35, 0.14, 0.25, 0.14, accent);
          }
        }
      }
    }
    const top =
      kind === 'lift' ? 3.2 : kind === 'stairs' ? 2.74 : kind === 'machine' ? 2.59 : Math.max(2.26, o.height + 0.34);
    panel(x, top, z + 0.99, kind === 'machine' ? 2.46 : 2.96, kind === 'machine' ? 0.54 : 0.65, sign(name, ink));
  }
  b.finish();
  return items;
}
