import * as T from '../vendor/astra/three.module.min.js';
export const layouts = {
  '1F': [[0, 0, 3, 1, 1]],
  '2F': [
    [0, 0, 2.7, 1.8, 0.83],
    [-1.9, 0, 0.75, 0.72, 1],
    [1.9, 0, 0.75, 0.72, 1],
    [0, -1.5, 0.7, 0.7, 1]
  ],
  '3F': [
    [-2, 0, 0.7, 3, 2.4],
    [2, 0, 0.7, 3, 2.4],
    [0, 0, 2, 0.95, 1]
  ],
  '5F': [
    [0, 0, 1.55, 0.45, 2.8],
    [-1.6, 0, 0.8, 0.7, 1.4],
    [1.6, 0, 0.8, 0.7, 1.4]
  ],
  '6F': [
    [-1.25, 0, 2, 1, 1],
    [1.25, 0, 2, 1, 1]
  ],
  '7F': [
    [0, 0, 4, 2, 0.1],
    [-1.4, 0, 0.6, 0.6, 0.7],
    [1.4, 0, 0.6, 0.6, 0.7]
  ],
  '8F': [
    [1, 0, 2, 1, 1],
    [-1.55, 0, 0.7, 2, 2.3]
  ],
  '9F': [
    [0, -1, 4, 1, 1],
    [0, 0.8, 2, 1, 0.7]
  ]
};
export const layout = (z) => layouts[z] || [[0, 0, 3.8, 2.4, 2.7]];
export function visual(canvas, hit) {
  const r = new T.WebGLRenderer({ canvas, alpha: true, antialias: true }),
    scene = new T.Scene(),
    cam = new T.OrthographicCamera(-5, 5, 5, -5, 0.1, 100),
    base = new T.Group();
  const light = new T.DirectionalLight(0xffebcf, 3.2);
  r.toneMapping = T.ACESFilmicToneMapping;
  light.position.set(4, 9, 4);
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  light.shadow.bias = -0.0005;
  r.shadowMap.type = T.PCFSoftShadowMap;
  const rim = new T.DirectionalLight(0x80bcff, 2);
  rim.position.set(-3, 4, -6);
  scene.add(base, light, rim, new T.HemisphereLight(0xb9dbff, 0x604e69, 1.6));
  const box = new T.BoxGeometry(),
    tube = new T.CylinderGeometry(0.5, 0.5, 1, 20),
    palette = new Map(),
    overlay = document.createElement('canvas');
  overlay.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  canvas.after(overlay);
  const g = overlay.getContext('2d');
  let w,
    low = false,
    auto = false,
    dirty = true,
    angle = 0.65,
    drag,
    split = 30,
    target = 30,
    groups = [],
    count = 0,
    frames = 0,
    start = 0,
    flow = '#74edda',
    n = 0,
    tag = '';
  function make(x, y, z, b, h, d, color, layer = 0, shape = box, lit = false) {
    const id = color + lit;
    if (!palette.has(id))
      palette.set(
        id,
        lit
          ? new T.MeshBasicMaterial({ color })
          : new T.MeshStandardMaterial({ color, metalness: 0.23, roughness: 0.44 })
      );
    const m = new T.Mesh(shape, palette.get(id));
    m.position.set(x, y, z);
    m.scale.set(b, h, d);
    m.castShadow = m.receiveShadow = !low;
    m.userData.layer = layer;
    groups[layer].add(m);
    return m;
  }
  function build() {
    base.clear();
    groups = Array.from({ length: 5 }, () => new T.Group());
    base.add(...groups);
    const M = make,
      navy = '#143251',
      grey = '#8198b2',
      ice = '#d1e5f7',
      gold = '#fbb763',
      ink = '#071525',
      blue = '#4284be',
      hot = (x, y, z, b, h, d, l = 0) => M(x, y, z, b, h, d, flow, l, box, true);
    M(0, -0.28, 0, 6.4, 0.45, 4.4, ink);
    hot(0, -0.13, 0, 6.45, 0.037, 4.45);
    for (let x = -2.5; x <= 2.5; x++) for (let z = -1.5; z <= 1.5; z++) M(x, 0, z, 0.99, 0.1, 0.99, navy);
    for (const x of [-3, 3]) for (const z of [-2, 2]) hot(x, 0.06, z, 0.09, 0.052, 0.09);
    function rack(x, z, k) {
      M(x, 1.33, z, 1.1, 2.6, 1.2, ice, k);
      M(x, 1.32, z + 0.62, 1, 2.48, 0.12, ink, k);
      for (let i = 0; i < 10; i++) {
        M(x, 0.27 + i * 0.23, z + 0.69, 0.91, 0.18, 0.09, i % 2 ? navy : grey, k);
        hot(x - 0.34, 0.27 + i * 0.23, z + 0.745, 0.15, 0.035, 0.02, k);
        if (!low) M(x + 0.19, 0.27 + i * 0.23, z + 0.74, 0.33, 0.06, 0.02, ink, k);
      }
    }
    function chip(x, y, z, l, scale) {
      M(x, y, z, scale, 0.18, scale, '#13867e', l);
      M(x, y + 0.16, z, scale * 0.56, 0.18, scale * 0.56, ink, l);
      M(x, y + 0.28, z, scale * 0.48, 0.08, scale * 0.48, grey, l);
      for (let i = -4; i <= 4; i++)
        for (const s of [-1, 1])
          M(x + (i * scale) / 10, y + 0.11, z + s * scale * 0.41, 0.04, 0.04, scale * 0.13, gold, l);
    }
    const e = w.ep,
      p = w.site;
    if (p === 0) {
      for (let i = -1; i <= 1; i++) {
        M(i * 1.55, 0.55, 0, 0.17, 1, 0.18, grey);
        for (let j = -1; j <= 1; j++) {
          const t = M(i * 1.55, 1.3 - j * 0.29, j * 0.81, 1.49, 0.11, 0.83, blue, 2);
          t.rotation.x = 0.35;
          for (let a = -2; a <= 2; a++)
            M(i * 1.55 + a * 0.27, 1.39 - j * 0.29, j * 0.81, 0.024, 0.02, 0.84, ice, 2).rotation.x = 0.35;
        }
      }
    } else if (p === 1) {
      for (const x of [-1.6, 1.6]) {
        M(x, 1.48, 0, 0.21, 2.9, 0.21, grey, 1);
        for (const y of [1.7, 2.4]) M(x, y, 0, 0.24, 0.15, 2, grey, 1);
      }
      for (const z of [-0.8, 0, 0.8])
        for (let i = 0; i < 16; i++) {
          const x = i * 0.2 - 1.5;
          M(x, 2.5 + x * x * 0.12, z, 0.22, 0.045, 0.045, gold, 2).rotation.z = 0.24 * x;
        }
      M(0, 0.6, 0.4, 1.6, 1.1, 1, blue, 1);
      for (let j = -3; j <= 3; j++) M(j * 0.2, 0.65, 0.97, 0.07, 0.9, 0.14, grey, 1);
    } else if (p === 2) {
      for (let i = -1; i <= 1; i++) rack(i * 1.38, 0, 2);
    } else if (p === 3) {
      for (let i = -8; i <= 8; i++)
        M(i * 0.19, 1, 0, 0.15, 1.8, 1.8, i % 2 ? gold : navy, 1 + Math.floor((i + 8) / 5));
      for (const x of [-2.1, 2.1]) M(x, 1, 0, 0.54, 1.9, 0.54, blue, 1, tube);
    } else if (layouts[w.zone]) {
      for (const [x, z, b, d, h] of layout(w.zone)) {
        M(x, h / 2, z, b, h, d, navy);
        M(x, h, z, b + 0.07, 0.1, d + 0.07, grey);
        if (h > 1) {
          for (let i = 0.3; i < h; i += 0.36) hot(x, i, z + d / 2, b * 0.88, 0.035, 0.06);
        } else if (h > 0.7 && b > 1) {
          M(x, h + 0.46, z, 1.04, 0.72, 0.1, ink);
          hot(x, h + 0.46, z + 0.063, 0.92, 0.57, 0.03);
        }
      }
    } else if (e === 1 || e === 13) {
      rack(-1.45, 0, 1);
      rack(0, 0, 2);
      rack(1.45, 0, 3);
      if (e === 13) M(0, 0.12, 0, 5, 0.2, 2, gold, 1);
    } else if (e === 2) {
      M(0, 0.44, 0, 3.7, 0.18, 3.7, grey, 1, tube);
      for (let x = -3; x <= 3; x++)
        for (let z = -3; z <= 3; z++)
          if (x * x + z * z < 12) M(x * 0.46, 0.59, z * 0.46, 0.435, 0.085, 0.435, (x + z) % 2 ? blue : '#7463b4', 2);
      M(0, 1.32, 0, 0.18, 1.45, 0.18, flow, 3, tube, true);
    } else if (e === 3 || e === 4) {
      for (let i = 0; i < (e === 3 ? 4 : 12); i++)
        M(
          0,
          0.34 + i * (e === 3 ? 0.52 : 0.18),
          0,
          2.5,
          0.15,
          1.96,
          i % 2 ? blue : navy,
          1 + Math.floor(i / (e === 3 ? 1 : 3))
        );
      for (let j = -4; j <= 4; j++)
        for (const z of [-0.78, 0.78]) M(j * 0.25, 1.4, z, 0.09, 2.6, 0.09, gold, 1, tube);
    } else if ([5, 6, 8, 14].includes(e)) {
      M(0, 0.35, 0, 4, 0.22, 2.8, '#12625e', 1);
      for (let j = -7; j <= 7; j++) M(j * 0.23, 0.49, 0, 0.032, 0.04, 2.76, gold, 1);
      chip(0, 0.64, 0, e === 6 ? 1 : 2, 1.8);
      for (const x of [-1.47, 1.47])
        for (const z of [-0.73, 0.73]) chip(x, e === 8 ? 1 : 0.63, z, e === 14 ? 4 : 3, 0.77);
      if (e === 5) M(0, 1.5, 0, 3.8, 0.22, 2.6, ice, 4);
    } else if (e === 9 || e === 10) {
      for (const x of [-1.2, 1.2]) {
        M(x, 1.23, 0, 2.18, 2.33, 0.52, grey, 1);
        M(x, 1.24, 0.32, 2, 0.15, 2, ink, 2, tube).rotation.x = 1.57;
        for (let j = 0; j < 8; j++) {
          const a = (j * Math.PI) / 4;
          M(x + 0.5 * Math.sin(a), 1.24 + 0.5 * Math.cos(a), 0.45, 0.32, 0.72, 0.07, blue, 2).rotation.z = -a - 0.23;
        }
        M(x, 1.24, 0.55, 0.54, 0.22, 0.54, ice, 3, tube).rotation.x = 1.57;
      }
      if (e === 9)
        for (const y of [0.27, 2.43]) M(0, y, 0.81, 0.13, 4.99, 0.13, y > 1 ? gold : flow, 4, tube).rotation.z = 1.57;
    } else {
      for (let j = 0; j < 4; j++) {
        const y = 0.37 + j * 0.55;
        M(0, y, 0, 4.1, 0.47, 1.54, grey, j + 1);
        for (let i = -5; i <= 5; i++) M(i * 0.345, y, 0.78, 0.26, 0.27, 0.08, ink, j + 1);
        hot(-1.68, y, 0.83, 0.15, 0.09, 0.03, j + 1);
      }
      if (e === 12) for (const x of [-2.5, 2.5]) M(x, 1.5, 0, 0.26, 3, 0.25, gold, 1);
    }
    for (const x of [-2.56, -2.29]) M(x, 0.24, 1.5, 0.19, 0.41, 0.28, ink);
    M(-2.43, 0.69, 1.5, 0.56, 0.56, 0.4, blue);
    M(-2.43, 1.23, 1.5, 0.69, 0.65, 0.61, '#e8aa72');
    M(-2.43, 1.56, 1.48, 0.75, 0.24, 0.69, ink);
    for (const x of [-2.59, -2.28]) M(x, 1.24, 1.82, 0.07, 0.11, 0.03, ink);
  }
  function resize() {
    const a = canvas.clientWidth,
      b = canvas.clientHeight,
      k = a / b,
      h = Math.max(3.65, 4.23 / k) * (w.settings.view === '近看' ? 0.78 : 1);
    Object.assign(cam, { left: -h * k, right: h * k, top: h, bottom: -h });
    cam.updateProjectionMatrix();
    r.setPixelRatio(Math.min(devicePixelRatio, low ? 0.75 : 1.5));
    r.setSize(a, b, false);
    overlay.width = a;
    overlay.height = b;
    dirty = true;
  }
  function set(state) {
    w = state;
    low = w.settings.quality === '自動' ? auto : w.settings.quality === '節能';
    target = w.site === null && !layouts[w.zone] ? w.settings.split : 0;
    angle = w.settings.angle ?? 0.62;
    flow = { 資料: '#65f2dc', 電: '#ffcf64', 熱: '#ff875e', 錢: '#c6a6ff' }[w.flow];
    n = w.settings.reduce || layouts[w.zone] ? 0 : low ? 5 : innerWidth < 860 ? 12 : 20;
    r.shadowMap.enabled = !low;
    light.intensity = w.settings.night ? 1.35 : 3.2;
    const key = [w.zone, w.site, w.ep, low, flow].join();
    if (key !== tag) {
      tag = key;
      build();
    }
    resize();
  }
  new ResizeObserver(() => {
    if (w) resize();
  }).observe(canvas);
  canvas.onpointerdown = (e) => {
    drag = [e.clientX, angle];
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (drag) {
      angle = drag[1] + (e.clientX - drag[0]) * 0.011;
      dirty = true;
    }
  };
  canvas.onpointerup = (e) => {
    if (!drag) return;
    const dx = e.clientX - drag[0];
    drag = null;
    if (Math.abs(dx) > 4) {
      hit(0, angle);
      return;
    }
    const rc = new T.Raycaster(),
      b = canvas.getBoundingClientRect();
    rc.setFromCamera(
      { x: (2 * (e.clientX - b.left)) / b.width - 1, y: 1 - (2 * (e.clientY - b.top)) / b.height },
      cam
    );
    const m = rc.intersectObject(base, true)[0];
    if (m?.object.userData.layer) hit(m.object.userData.layer);
  };
  canvas.onpointercancel = () => {
    drag = null;
  };
  function tick(t) {
    requestAnimationFrame(tick);
    if (!w || document.hidden) return;
    if (Math.abs(split - target) > 0.02) {
      split += (target - split) * (w.settings.reduce ? 1 : 0.22);
      dirty = true;
    }
    if (dirty) {
      groups.forEach((q, i) => {
        q.position.y = Math.max(0, i - 1) * split * 0.006;
        q.position.x = i ? (i - 2) * split * 0.003 : 0;
      });
      const h = w.settings.view === '俯視' ? 35 : 7;
      cam.position.set(11 * Math.sin(angle), h + 1.35, 11 * Math.cos(angle));
      cam.lookAt(0, 1.35, 0);
      r.render(scene, cam);
      count++;
      dirty = false;
    }
    g.clearRect(0, 0, overlay.width, overlay.height);
    for (let i = 0; i < n; i++) {
      const f = (i / n + t * 0.00022) % 1,
        v = new T.Vector3(-2.2 + 4.4 * f, 0.34 + 2.5 * f, 1.13).project(cam);
      g.fillStyle = flow;
      g.beginPath();
      g.arc(((v.x + 1) * overlay.width) / 2, ((1 - v.y) * overlay.height) / 2, 2.8, 0, 7);
      g.fill();
    }
    if (!frames) start = t;
    if (++frames === 60) {
      const fps = 59000 / (t - start);
      document.getElementById('meters').innerText = (low ? '節能' : '精緻') + ' · ' + fps.toFixed(1) + ' FPS';
      if (w.settings.quality === '自動' && !auto && fps < 48) {
        auto = true;
        set(w);
      }
      frames = 0;
    }
  }
  requestAnimationFrame(tick);
  window.relayPerf = () => ({
    measured: count,
    width: canvas.width,
    particles: n,
    budget: +low,
    shadows: r.shadowMap.enabled,
    triangles: r.info.render.triangles,
    calls: r.info.render.calls,
    renderer: r
      .getContext()
      .getParameter(
        r.getContext().getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL || r.getContext().RENDERER
      )
  });
  return {
    set,
    preview(x) {
      target = x;
      dirty = true;
    }
  };
}
