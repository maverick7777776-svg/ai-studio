/* 畫作場景共用的小動畫：雨、漣漪、鳥、落葉、光暈、霧、光塵、聲波
 * 每個函式回傳 update(t, dt)；scene.sprites(api) 裡組合使用。 */
window.PFX = (function () {
  const R = (a, b) => a + Math.random() * (b - a);
  const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const tex = {};
  function streak(api) { return tex.streak || (tex.streak = api.canvas(8, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.7, 'rgba(225,235,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(3, 0, 2, h); })); }
  function ring(api) { return tex.ring || (tex.ring = api.canvas(128, 128, (g) => { g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 5; g.filter = 'blur(1.5px)'; g.beginPath(); g.arc(64, 64, 52, 0, 7); g.stroke(); })); }

  /** 雨：畫面最前面一層細雨絲 */
  function rain(api, o) {
    o = Object.assign({ n: api.phone ? 70 : 140, color: 0xdde6ff, a: .2, slant: .08 }, o);
    const D = Array.from({ length: o.n }, () => ({ m: api.quad(streak(api), { color: o.color, opacity: 0 }), x: R(-100, api.W + 100), y: R(-200, api.H), d: R(.15, 1) }));
    return (t, dt) => {
      for (const p of D) {
        p.y += (900 + 1500 * p.d) * dt; p.x += (900 + 1500 * p.d) * dt * o.slant;
        if (p.y > api.H + 80) { p.y = R(-260, -40); p.x = R(-100, api.W + 100); p.d = R(.15, 1); }
        api.place(p.m, p.x, p.y, 40 + 90 * p.d, { d: .9, aspect: .06 + .05 * p.d, order: 1000 });
        p.m.rotation.z = -o.slant; p.m.material.opacity = o.a * (.4 + .6 * p.d);
      }
    };
  }
  /** 雨落水面的漣漪：rect = [x0,y0,x1,y1] 原圖像素範圍 */
  function ripples(api, rects, o) {
    o = Object.assign({ n: api.phone ? 14 : 26, a: .18, color: 0xffe2b0 }, o);
    const P = Array.from({ length: o.n }, () => ({ m: api.quad(ring(api), { add: true, color: o.color, opacity: 0 }), s: R(0, 1), x: 0, y: 0, sp: R(.6, 1) }));
    const pick = p => { const r = rects[Math.floor(Math.random() * rects.length)]; p.x = R(r[0], r[2]); p.y = R(r[1], r[3]); };
    P.forEach(pick);
    return (t, dt) => {
      for (const p of P) {
        p.s += dt * p.sp; if (p.s > 1) { p.s = 0; pick(p); }
        const d = api.depthAt(p.x, p.y), Z = api.Zof(d), r = .05 + .32 * p.s;
        api.place(p.m, p.x, p.y, r / api.mpp(Z), { d, aspect: 3.2, sub: 1 }); p.m.scale.y *= .3;
        p.m.material.opacity = o.a * (1 - p.s) * sm(0, .1, p.s);
      }
    };
  }
  /** 鳥群：從左飛到右 */
  function birds(api, o) {
    o = Object.assign({ n: 7, y: 80, period: 75, color: 'rgba(46,40,58,.95)', size: [9, 12], d: .02 }, o);
    const F = [0, 1, 2, 3].map(f => api.canvas(48, 24, (g) => {
      const a = [-.55, -.15, .3, -.05][f]; g.strokeStyle = o.color; g.lineWidth = 2.4; g.lineCap = 'round'; g.filter = 'blur(.4px)';
      g.beginPath(); g.moveTo(4, 12 + a * 16); g.quadraticCurveTo(14, 10 + a * 4, 24, 13); g.quadraticCurveTo(34, 10 + a * 4, 44, 12 + a * 16); g.stroke();
      g.fillStyle = o.color; g.beginPath(); g.ellipse(24, 13.5, 3, 1.8, 0, 0, 7); g.fill();
    }));
    const B = Array.from({ length: o.n }, (_, i) => ({ m: api.quad(F[0], { opacity: 0 }), dx: (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 26 + R(-6, 6), dy: Math.ceil(i / 2) * 11 + R(-4, 4), ph: R(0, 1), sz: R(o.size[0], o.size[1]) }));
    return (t) => {
      const s = (t / o.period) % 1, bx = -120 + s * (api.W + 280), by = o.y + Math.sin(s * 5) * 18 - s * 30, show = s < .92 ? 1 : 0;
      for (const b of B) {
        b.m.material.map = F[Math.floor(t * 6 + b.ph * 4) % 4];
        api.place(b.m, bx - Math.abs(b.dx) * .6 + b.dx * .2, by + b.dy + Math.sin(t * 1.3 + b.ph * 6) * 3, b.sz, { d: o.d, aspect: 2 });
        b.m.material.opacity = .8 * show;
      }
    };
  }
  /** 前景飄落的葉子：x 範圍內從上往下 */
  function leaves(api, o) {
    o = Object.assign({ n: 6, x: [60, 620], fall: 700, colors: [['#8d9a3e', '#5f6d26'], ['#b7ad4c', '#7d7a2c'], ['#9fae52', '#66752d']], size: 26 }, o);
    const T = o.colors.map(([a, b]) => api.canvas(32, 32, (g) => {
      g.translate(16, 16); g.rotate(.5); const gr = g.createLinearGradient(-12, 0, 12, 0); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr;
      g.beginPath(); g.moveTo(-13, 0); g.quadraticCurveTo(0, -8, 13, 0); g.quadraticCurveTo(0, 8, -13, 0); g.fill(); g.strokeStyle = 'rgba(60,60,20,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-12, 0); g.lineTo(12, 0); g.stroke();
    }));
    const L = Array.from({ length: o.n }, (_, i) => ({ m: api.quad(T[i % T.length], { opacity: 0 }), off: i / o.n, x0: R(o.x[0], o.x[1]), j: R(0, 6), T: R(11, 16) }));
    return (t) => {
      for (const l of L) {
        const s = (t / l.T + l.off) % 1, x = l.x0 + Math.sin(s * 6 + l.j) * 60 + s * 140, y = -30 + s * o.fall;
        api.place(l.m, x, y, o.size, { d: .96, order: 1000 });
        l.m.rotation.z = s * 9 + l.j; l.m.scale.x *= .55 + .45 * Math.cos(s * 14 + l.j);
        l.m.material.opacity = sm(0, .08, s) * (1 - sm(.7, .95, s));
      }
    };
  }
  /** 燈的光暈：用分析出來的亮點，緩慢呼吸 */
  function halos(api, o) {
    o = Object.assign({ minY: 0, minSize: 5, max: 26, a: .13, color: 0xffbf73, k: 3.2 }, o);
    const H = api.glows.filter(g => g[1] > o.minY && g[2] > o.minSize).slice(0, o.max).map(g => ({ g, m: api.quad(api.glow, { add: true, color: o.color, opacity: 0 }), j: R(0, 6) }));
    for (const h of H) api.place(h.m, h.g[0], h.g[1], Math.max(18, h.g[2] * o.k), { d: h.g[3], sub: 3 });
    return (t) => { for (const h of H) h.m.material.opacity = o.a * (.75 + .25 * Math.sin(t * 1.7 + h.j) + .1 * Math.sin(t * 6.1 + h.j * 3)); };
  }
  /** 一處燈光：固定位置的呼吸光暈 */
  function glowAt(api, x, y, px, o) {
    o = Object.assign({ color: 0xffb060, a: .25, sp: 2 }, o);
    const m = api.quad(api.glow, { add: true, color: o.color, opacity: 0 }); api.place(m, x, y, px, { d: o.d, sub: 3 });
    return (t) => { m.material.opacity = o.a * (.8 + .2 * Math.sin(t * o.sp) + .08 * Math.sin(t * 7.3)); };
  }
  /** 霧帶：沿著 y 範圍慢慢橫移 */
  function mist(api, o) {
    o = Object.assign({ n: 10, y: [150, 215], w: [260, 460], color: 0xe9e2f2, a: [.07, .13], sp: [5, 9] }, o);
    const M = Array.from({ length: o.n }, () => ({ m: api.quad(api.glow, { color: o.color, opacity: 0 }), x0: R(0, 1), y: R(o.y[0], o.y[1]), w: R(o.w[0], o.w[1]), sp: R(o.sp[0], o.sp[1]), a: R(o.a[0], o.a[1]) }));
    return (t) => {
      for (const p of M) {
        const x = ((p.x0 + t * p.sp / api.W) % 1.3 - .15) * api.W;
        api.place(p.m, x, p.y + Math.sin(t * .1 + p.x0 * 9) * 4, p.w * .22, { aspect: 4.5, d: o.d });
        p.m.material.opacity = p.a * (.7 + .3 * Math.sin(t * .13 + p.x0 * 7)) * sm(-.15, .05, x / api.W) * (1 - sm(.95, 1.15, x / api.W));
      }
    };
  }
  /** 光塵：在一個範圍裡緩緩上飄、閃爍的小光點 */
  function motes(api, box, o) {
    o = Object.assign({ n: api.phone ? 24 : 40, color: 0xffd9a0, a: .5, size: [3, 7], rise: 14 }, o);
    const P = Array.from({ length: o.n }, () => ({ m: api.quad(api.glow, { add: true, color: o.color, opacity: 0 }), x: R(box[0], box[2]), y: R(box[1], box[3]), s: R(o.size[0], o.size[1]), j: R(0, 6), sp: R(.5, 1.2) }));
    return (t, dt) => {
      for (const p of P) {
        p.y -= o.rise * p.sp * dt; p.x += Math.sin(t * .5 + p.j) * 6 * dt; if (p.y < box[1]) { p.y = box[3]; p.x = R(box[0], box[2]); }
        api.place(p.m, p.x, p.y, p.s * 3, { sub: 4 });
        p.m.material.opacity = o.a * (.5 + .5 * Math.sin(t * 2.3 * p.sp + p.j)) * sm(box[1], box[1] + 40, p.y) * (1 - sm(box[3] - 40, box[3], p.y));
      }
    };
  }
  /** 聲波：從幾個點往一個方向擴散的圓弧 */
  function waves(api, pts, dir, o) {
    o = Object.assign({ per: 3, a: .28, color: 0xffd8a0, dist: 260, size: [30, 150], period: 3.2 }, o);
    const W = []; pts.forEach((p, i) => { for (let k = 0; k < o.per; k++) W.push({ p, m: api.quad(ring(api), { add: true, color: o.color, opacity: 0 }), off: k / o.per + i * .17 }); });
    return (t) => {
      for (const w of W) {
        const s = (t / o.period + w.off) % 1, x = w.p[0] + dir[0] * o.dist * s, y = w.p[1] + dir[1] * o.dist * s;
        api.place(w.m, x, y, o.size[0] + (o.size[1] - o.size[0]) * s, { d: api.depthAt(w.p[0], w.p[1]), sub: 4, aspect: .6 });
        w.m.material.opacity = o.a * sm(0, .12, s) * (1 - s);
      }
    };
  }
  const all = fs => (t, dt) => { for (const f of fs) f(t, dt); };
  return { rain, ripples, birds, leaves, halos, glowAt, mist, motes, waves, all, R, sm };
})();
