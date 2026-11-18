/* 燈籠渡口：原圖 v3/15 的動態
 * 河燈從女孩手邊放出、慢慢往河心漂；皮影幕上有人影走向火車；火車剪影冒煙；燈火呼吸。 */
(window.SCENES = window.SCENES || {}).ferry = window.SCENE = {
  name: '燈籠渡口', dir: 'ferry/', vfov: 46, zn: 3.2, zf: 700,
  move: { x: .3, y: .1, back: .2, fwd: 1.1 },
  far: '../journey.html?s=800&cam=hero',
  sprites(api) {
    const { T } = api, R = (a, b) => a + Math.random() * (b - a), sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
    /* ---- 河燈 ---- */
    const lantern = api.canvas(64, 80, (g) => {
      g.filter = 'blur(.6px)';
      const body = g.createLinearGradient(0, 16, 0, 72); body.addColorStop(0, '#fff6d6'); body.addColorStop(.55, '#ffd88a'); body.addColorStop(1, '#eea655');
      g.fillStyle = '#ffe9b8'; g.beginPath(); g.moveTo(14, 18); g.lineTo(22, 10); g.lineTo(54, 10); g.lineTo(48, 18); g.closePath(); g.fill();
      g.fillStyle = body; g.fillRect(14, 18, 34, 52);
      const side = g.createLinearGradient(48, 0, 56, 0); side.addColorStop(0, '#f6c072'); side.addColorStop(1, '#d58c45');
      g.fillStyle = side; g.beginPath(); g.moveTo(48, 18); g.lineTo(54, 10); g.lineTo(54, 62); g.lineTo(48, 70); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(96,62,30,.75)'; g.lineWidth = 1.6; g.strokeRect(14, 18, 34, 52); g.beginPath(); g.moveTo(48, 18); g.lineTo(54, 10); g.lineTo(54, 62); g.lineTo(48, 70); g.stroke();
      g.strokeStyle = 'rgba(120,80,40,.25)'; g.beginPath(); g.moveTo(31, 18); g.lineTo(31, 70); g.stroke();
    });
    const refl = api.canvas(32, 160, (g, w, h) => {
      for (let y = 0; y < h; y += 3) { const a = (1 - y / h) ** 1.6 * (.55 + .45 * Math.sin(y * .7) ** 2); const half = (5 + y * .05) * (.6 + .4 * Math.sin(y * 1.3 + 1) ** 2); g.fillStyle = `rgba(255,190,110,${a.toFixed(3)})`; g.fillRect(w / 2 - half, y, half * 2, 2); }
    });
    const L = [];
    for (let i = 0; i < 7; i++) L.push({ m: api.quad(lantern), r: api.quad(refl, { add: true, opacity: .5 }), h: api.quad(api.glow, { add: true, color: 0xffa95a, opacity: .3 }), ph: i / 7, j: Math.random(), k: R(-1, 1) });
    /* ---- 皮影：走向火車的人影 ---- */
    const INK = 'rgba(58,40,28,1)';
    function figure(g, type, ph) {
      const a = .48 * Math.sin(ph * Math.PI * 2), bob = -Math.abs(Math.sin(ph * Math.PI * 2)) * 2;
      g.save(); g.translate(0, bob); g.fillStyle = g.strokeStyle = INK; g.lineCap = 'round'; g.filter = 'blur(.7px)';
      const leg = (x, y, len, ang, w) => { g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(ang) * len, y + Math.cos(ang) * len); g.stroke(); };
      if (type === 0) {        // 戴高帽提皮箱的旅人
        leg(24, 58, 36, a, 5); leg(24, 58, 36, -a, 5);
        g.beginPath(); g.moveTo(17, 26); g.lineTo(31, 26); g.lineTo(34, 64); g.lineTo(14, 64); g.closePath(); g.fill();
        g.beginPath(); g.arc(24, 18, 6.5, 0, 7); g.fill(); g.fillRect(18, 1, 12, 12); g.fillRect(14, 11, 20, 2.5);
        leg(26, 29, 24, -a * .7, 4); const hx = 26 + Math.sin(-a * .7) * 24, hy = 29 + Math.cos(-a * .7) * 24; g.fillRect(hx - 3, hy, 13, 11);
      } else if (type === 1) { // 撐傘的長裙女子
        leg(24, 70, 22, a * .6, 4); leg(24, 70, 22, -a * .6, 4);
        g.beginPath(); g.moveTo(19, 30); g.lineTo(29, 30); g.lineTo(37, 82); g.lineTo(11, 82); g.closePath(); g.fill();
        g.beginPath(); g.arc(24, 22, 6, 0, 7); g.fill(); g.beginPath(); g.arc(20, 17, 3.5, 0, 7); g.fill();
        g.lineWidth = 2; g.beginPath(); g.moveTo(28, 36); g.lineTo(33, 4); g.stroke();
        g.beginPath(); g.moveTo(14, 8); g.quadraticCurveTo(33, -12, 52, 8); g.closePath(); g.fill();
      } else {                 // 拿風車的孩子
        g.translate(10, 34); g.scale(.62, .62);
        leg(24, 58, 36, a * 1.2, 6); leg(24, 58, 36, -a * 1.2, 6);
        g.beginPath(); g.moveTo(16, 28); g.lineTo(32, 28); g.lineTo(34, 62); g.lineTo(14, 62); g.closePath(); g.fill();
        g.beginPath(); g.arc(24, 18, 8.5, 0, 7); g.fill();
        g.lineWidth = 4; g.beginPath(); g.moveTo(28, 32); g.lineTo(42, 10); g.lineTo(44, -14); g.stroke();
        g.save(); g.translate(44, -18); g.rotate(ph * 6.28 * 2); for (let b = 0; b < 4; b++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(0, 0); g.lineTo(10, -3); g.lineTo(9, 6); g.closePath(); g.fill(); } g.restore();
      }
      g.restore();
    }
    const FR = 8, frames = [0, 1, 2].map(type => Array.from({ length: FR }, (_, f) => api.canvas(64, 96, (g) => { g.translate(8, 6); figure(g, type, f / FR); })));
    const walkers = [0, 1, 2].map(type => ({ type, m: api.quad(frames[type][0], { opacity: .82 }), off: [0, .37, .7][type] }));
    /* ---- 剪影火車冒煙 ---- */
    const puffs = Array.from({ length: 9 }, (_, i) => ({ m: api.quad(api.glow, { color: 0x3b2a1f, opacity: 0 }), off: i / 9, j: Math.random() }));
    /* ---- 女孩手上那盞燈的光暈 ---- */
    const halo = api.quad(api.glow, { add: true, color: 0xffa24c, opacity: .2 });
    api.place(halo, 507, 772, 190, { sub: 3 });

    return (t) => {
      for (const o of L) {
        const s = (t / 110 + o.ph) % 1;
        const x = 612 + s * 560 + Math.sin(s * 6 + o.j * 6) * 24 + o.k * 70 * s, y = 812 - s * 222 + Math.sin(s * 4 + o.j * 3) * 8;
        const d = api.depthAt(x, y), p = api.at(x, y, d), Z = -p.z, hp = .3 / api.mpp(Z), fade = sm(0, .05, s) * (1 - sm(.82, 1, s));
        api.place(o.m, x, y + Math.sin(t * 1.4 + o.j * 9) * hp * .04, hp, { d, anchor: 0, aspect: .8 }); o.m.material.opacity = fade; o.m.rotation.z = Math.sin(t * 1.1 + o.j * 5) * .05;
        api.place(o.r, x, y + hp * 1.15, hp * 2.4, { d, aspect: .32, sub: -1 }); o.r.material.opacity = .42 * fade * (.85 + .15 * Math.sin(t * 3 + o.j * 7)); o.r.scale.x *= 1 + .12 * Math.sin(t * 2.3 + o.j * 4);
        api.place(o.h, x, y - hp * .45, hp * 3.2, { d, sub: 1 }); o.h.material.opacity = .26 * fade * (.85 + .15 * Math.sin(t * 5.3 + o.j * 11));
      }
      for (const w of walkers) {
        const s = (t / 64 + w.off) % 1, x = 615 + s * 500, y = 411 + (x - 600) * .012, h = (22 + (x - 600) * .085) * (w.type === 1 ? 1.08 : 1);
        w.m.material.map = frames[w.type][Math.floor(t * 1.7 * FR + w.off * 8) % FR];
        api.place(w.m, x, y + h * .06, h * 1.09, { d: api.depthAt(x, y - h * .5), anchor: 0, aspect: 64 / 96 });
        w.m.material.opacity = .8 * sm(0, .06, s) * (1 - sm(.9, 1, s));
      }
      for (const p of puffs) {
        const s = (t / 8 + p.off) % 1, x = 1442 - s * 190 - p.j * 10, y = 316 - s * 52 - Math.sin(s * 3 + p.j) * 6;
        api.place(p.m, x, y, 16 + s * 62, { d: api.depthAt(1350, 340) });
        p.m.material.opacity = .5 * sm(0, .12, s) * (1 - s);
      }
      halo.material.opacity = .17 + .05 * Math.sin(t * 2.2) + .03 * Math.sin(t * 7.1);
    };
  }
};
