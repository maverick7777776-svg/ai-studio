/* 餘裕之境園區：原圖 v3/19 的動態
 * 山谷霧氣慢慢流動、晚霞雲飄、一群鳥飛過、前景樹葉搖晃與飄落、步道燈與窗燈呼吸。 */
(window.SCENES = window.SCENES || {}).yuyu = window.SCENE = {
  name: '餘裕之境', dir: 'yuyu/', vfov: 46, zn: 7, zf: 3000,
  move: { x: .4, y: .14, back: .1, fwd: 1.3 }, skyAmt: .012, far: '../yuyu.html?walk',
  sprites(api) {
    const R = (a, b) => a + Math.random() * (b - a), sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
    /* ---- 山谷霧 ---- */
    const mist = [];
    for (let i = 0; i < 10; i++) mist.push({ m: api.quad(api.glow, { color: 0xe9e2f2, opacity: 0 }), x0: R(0, 1), y: R(150, 215), w: R(260, 460), sp: R(5, 9), a: R(.07, .13) });
    /* ---- 鳥 ---- */
    const bird = [0, 1, 2, 3].map(f => api.canvas(48, 24, (g) => {
      const a = [-.55, -.15, .3, -.05][f]; g.strokeStyle = 'rgba(46,40,58,.95)'; g.lineWidth = 2.4; g.lineCap = 'round'; g.filter = 'blur(.4px)';
      g.beginPath(); g.moveTo(4, 12 + a * 16); g.quadraticCurveTo(14, 12 - 2 + a * 4, 24, 13); g.quadraticCurveTo(34, 12 - 2 + a * 4, 44, 12 + a * 16); g.stroke();
      g.fillStyle = 'rgba(46,40,58,.95)'; g.beginPath(); g.ellipse(24, 13.5, 3, 1.8, 0, 0, 7); g.fill();
    }));
    const flock = Array.from({ length: 7 }, (_, i) => ({ m: api.quad(bird[0], { opacity: .85 }), dx: (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 26 + R(-6, 6), dy: Math.ceil(i / 2) * 11 + R(-4, 4), ph: R(0, 1), sz: R(9, 12) }));
    /* ---- 前景飄落的葉子 ---- */
    const leafT = [['#8d9a3e', '#5f6d26'], ['#b7ad4c', '#7d7a2c'], ['#9fae52', '#66752d']].map(([a, b]) => api.canvas(32, 32, (g) => {
      g.translate(16, 16); g.rotate(.5); const gr = g.createLinearGradient(-12, 0, 12, 0); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr;
      g.beginPath(); g.moveTo(-13, 0); g.quadraticCurveTo(0, -8, 13, 0); g.quadraticCurveTo(0, 8, -13, 0); g.fill(); g.strokeStyle = 'rgba(60,60,20,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-12, 0); g.lineTo(12, 0); g.stroke();
    }));
    const leaves = Array.from({ length: 6 }, (_, i) => ({ m: api.quad(leafT[i % 3], { opacity: 0 }), off: i / 6, x0: R(60, 620), j: R(0, 6), T: R(11, 16) }));
    /* ---- 步道燈、窗燈的光暈 ---- */
    const halos = api.glows.filter(g => g[1] > 230 && g[2] > 5).slice(0, 26).map(g => ({ g, m: api.quad(api.glow, { add: true, color: 0xffbf73, opacity: 0 }), j: R(0, 6) }));
    for (const h of halos) api.place(h.m, h.g[0], h.g[1], Math.max(18, h.g[2] * 3.2), { d: h.g[3], sub: 3 });

    return (t) => {
      for (const o of mist) {
        const x = ((o.x0 + t * o.sp / 1672) % 1.3 - .15) * 1672;
        api.place(o.m, x, o.y + Math.sin(t * .1 + o.x0 * 9) * 4, o.w * .22, { aspect: 4.5 });
        o.m.material.opacity = o.a * (.7 + .3 * Math.sin(t * .13 + o.x0 * 7)) * sm(-.15, .05, x / 1672) * (1 - sm(.95, 1.15, x / 1672));
      }
      const s = (t / 75) % 1, bx = -120 + s * 1950, by = 70 + Math.sin(s * 5) * 18 - s * 30, show = s < .92 ? 1 : 0;
      for (const b of flock) {
        b.m.material.map = bird[Math.floor(t * 6 + b.ph * 4) % 4];
        api.place(b.m, bx - Math.abs(b.dx) * .6 + b.dx * .2, by + b.dy + Math.sin(t * 1.3 + b.ph * 6) * 3, b.sz, { d: .02, aspect: 2 });
        b.m.material.opacity = .8 * show;
      }
      for (const L of leaves) {
        const s = (t / L.T + L.off) % 1, x = L.x0 + Math.sin(s * 6 + L.j) * 60 + s * 140, y = -30 + s * 700;
        api.place(L.m, x, y, 26, { d: .96, order: 1000 });
        L.m.rotation.z = s * 9 + L.j; L.m.scale.x *= .55 + .45 * Math.cos(s * 14 + L.j);
        L.m.material.opacity = sm(0, .08, s) * (1 - sm(.7, .95, s));
      }
      for (const h of halos) h.m.material.opacity = .13 * (.75 + .25 * Math.sin(t * 1.7 + h.j) + .1 * Math.sin(t * 6.1 + h.j * 3));
    };
  }
};
