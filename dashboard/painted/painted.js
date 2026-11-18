/* 畫作 2.5D 檢視器
 * 直接拿核准的 2D 原圖當材質：依深度切成 遠／中／近／前景 四層，各層照原圖相機投影到深度網格上。
 * 相機停在原點時，畫面就是原圖本身；小範圍移動、轉頭、往前走幾步會有真實視差。
 * 動態（水面波光、燈火閃爍、雲飄、葉子搖、場景自己的小動畫）都疊在原圖上，不改原圖的筆觸與顏色。
 * 用法：Painted.create(canvas, '畫作資料夾/', 設定) → Promise<控制器>
 */
(function () {
  'use strict';
  const T = THREE;
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
  const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
  const load = src => new Promise((ok, no) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = () => no(new Error('載入失敗 ' + src)); i.src = src; });
  function pix(img) { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0); return { w: c.width, h: c.height, d: g.getImageData(0, 0, c.width, c.height).data }; }
  function samp(P, u, v, ch) {
    const x = clamp(u * (P.w - 1), 0, P.w - 1.001), y = clamp(v * (P.h - 1), 0, P.h - 1.001), x0 = x | 0, y0 = y | 0, fx = x - x0, fy = y - y0, W = P.w, D = P.d, c = ch || 0;
    const i = (y0 * W + x0) * 4 + c, j = i + W * 4;
    return ((D[i] * (1 - fx) + D[i + 4] * fx) * (1 - fy) + (D[j] * (1 - fx) + D[j + 4] * fx) * fy) / 255;
  }
  function tex(img) { const t = new T.Texture(img); t.colorSpace = T.NoColorSpace; t.generateMipmaps = false; t.minFilter = T.LinearFilter; t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = T.ClampToEdgeWrapping; t.needsUpdate = true; return t; }

  const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
  const FS = `
precision highp float;
uniform sampler2D map, mask, dall; uniform float t, fade, fx, base, skySpd, skyAmt; varying vec2 vUv;
float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main(){
  vec2 uv = vUv;
  vec3 m = texture2D(mask, uv).rgb * fx;
  vec2 dz = texture2D(dall, uv).rg;
  float dd = max(dz.r, .04);
  // 葉子：隨風輕晃
  uv += m.b * vec2(sin(t * 1.6 + uv.y * 38. + uv.x * 9.) * .0015 + sin(t * .7 + uv.x * 5.) * .001, cos(t * 1.25 + uv.x * 31.) * .0009);
  // 水面：倒影上下抖動、左右緩擺（遠處細、近處粗）
  float w = m.r;
  uv += w * vec2(.0011 * dd * sin(t * 1.2 + uv.y * 70. / dd + 2. * sin(uv.x * 11. + t * .35)), .0024 * dd * sin(t * 1.8 + uv.y * 120. / dd + uv.x * 25.));
  vec4 c;
  float sky = dz.g * fx * base;
  if (sky > .01) {
    float ph = fract(t * skySpd), w1 = 1. - abs(2. * ph - 1.); vec2 o = vec2(skyAmt, 0.) * sky;
    c = texture2D(map, uv - o * ph) * w1 + texture2D(map, uv - o * fract(ph + .5)) * (1. - w1);
  } else c = texture2D(map, uv);
  // 燈火：像燭火一樣不規則地呼吸
  float fl = .5 * sin(t * 5.1 + vUv.x * 61. + 3. * sin(vUv.y * 47.)) + .5 * sin(t * 2.3 + vUv.y * 37. + vUv.x * 13.);
  c.rgb *= 1. + m.g * .07 * fl;
  // 水面亮點：倒影最亮處偶爾閃一下
  float lum = dot(c.rgb, vec3(.3, .59, .11));
  float sp = h21(floor(vec2(vUv.x * 650., vUv.y * 820. / dd)) + floor(t * 5.) * .37);
  c.rgb += w * smoothstep(.5, .85, lum) * step(.982, sp) * .3;
  gl_FragColor = vec4(c.rgb, (base > .5 ? 1. : c.a) * fade);
}`;

  async function create(canvas, dir, cfg) {
    cfg = Object.assign({ vfov: 45, zn: 3, zf: 900, zoom: .93, move: { x: .3, y: .1, back: .25, fwd: 1 }, grid: null, skySpd: .018, skyAmt: .016, fx: 1, intro: 2.5 }, cfg || {});
    const meta = await (await fetch(dir + 'layers.json')).json();
    const NL = meta.layers.length;
    const files = [];
    for (let k = 0; k < NL; k++) files.push(dir + 'L' + k + '.webp', dir + 'D' + k + '.png');
    files.push(dir + 'M.png', dir + 'Dall.png');
    const imgs = await Promise.all(files.map(load));
    const W = meta.w, H = meta.h, A0 = W / H, tanV0 = Math.tan(cfg.vfov * Math.PI / 360), tanH0 = tanV0 * A0;
    const izn = 1 / cfg.zn, izf = 1 / cfg.zf;
    const Zof = d => 1 / (d * (izn - izf) + izf);
    const Dall = pix(imgs[NL * 2 + 1]);

    const phone = matchMedia('(pointer:coarse)').matches || Math.min(innerWidth, innerHeight) < 600;
    const renderer = new T.WebGLRenderer({ canvas, antialias: false, alpha: false, preserveDrawingBuffer: !!cfg.shot, powerPreference: 'high-performance' });
    renderer.outputColorSpace = T.LinearSRGBColorSpace; renderer.toneMapping = T.NoToneMapping;
    renderer.setClearColor(0x000000, 1);
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(cfg.vfov, A0, .03, cfg.zf * 3);
    cam.rotation.order = 'YXZ';
    const maskT = tex(imgs[NL * 2]), dallT = tex(imgs[NL * 2 + 1]);
    const U = { t: { value: 0 }, fade: { value: 1 }, fx: { value: cfg.fx }, skySpd: { value: cfg.skySpd }, skyAmt: { value: cfg.skyAmt } };
    const [GX, GY] = cfg.grid || (phone ? [220, 124] : [320, 180]);
    const layers = [], MG = .07;
    for (let k = 0; k < NL; k++) {
      const { lo, hi } = meta.layers[k], Dk = pix(imgs[k * 2 + 1]);
      const n = (GX + 1) * (GY + 1), P = new Float32Array(n * 3), UV = new Float32Array(n * 2), I = new Uint32Array(GX * GY * 6);
      let p = 0;
      for (let j = 0; j <= GY; j++) for (let i = 0; i <= GX; i++, p++) {
        const u = -MG + (1 + 2 * MG) * i / GX, v = -MG + (1 + 2 * MG) * j / GY, d = lo + samp(Dk, u, v) * (hi - lo), Z = Zof(d);   // 四周多延伸一圈，移動時邊緣不露底
        P[p * 3] = (2 * u - 1) * tanH0 * Z; P[p * 3 + 1] = (1 - 2 * v) * tanV0 * Z; P[p * 3 + 2] = -Z;
        UV[p * 2] = u; UV[p * 2 + 1] = 1 - v;
      }
      let q = 0;
      for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) { const a = j * (GX + 1) + i, b = a + 1, c = a + GX + 1, d = c + 1; I[q++] = a; I[q++] = c; I[q++] = b; I[q++] = b; I[q++] = c; I[q++] = d; }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('uv', new T.BufferAttribute(UV, 2)); g.setIndex(new T.BufferAttribute(I, 1));
      const mat = new T.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, transparent: k > 0, depthTest: false, depthWrite: false, side: T.DoubleSide,
        uniforms: Object.assign({ map: { value: tex(imgs[k * 2]) }, mask: { value: maskT }, dall: { value: dallT }, base: { value: k === 0 ? 1 : 0 } }, U) });
      const mesh = new T.Mesh(g, mat); mesh.renderOrder = k * 10; mesh.frustumCulled = false; scene.add(mesh); layers.push(mesh);
    }

    /* ---- 給場景小動畫用的工具 ---- */
    const api = {
      W, H, T, scene, cam, phone, Zof, glows: meta.glows || [],
      depthAt: (x, y) => samp(Dall, x / W, y / H, 0),
      /** 原圖上的像素點 → 3D 位置（照原圖深度） */
      at(x, y, d) { if (d == null) d = api.depthAt(x, y); const Z = Zof(d); return new T.Vector3((2 * x / W - 1) * tanH0 * Z, (1 - 2 * y / H) * tanV0 * Z, -Z); },
      /** 在深度 Z 處，原圖 1 像素等於幾公尺 */
      mpp: Z => 2 * tanV0 * Z / H,
      /** 依深度決定畫在哪兩層之間，讓前景照樣擋住它 */
      order(d) { let k = meta.layers.findIndex(L => d < L.hi); if (k < 0) k = NL - 1; return k * 10 + 5; },
      quad(texture, opt) {
        opt = opt || {};
        const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: texture, color: opt.color || 0xffffff, transparent: true, opacity: opt.opacity == null ? 1 : opt.opacity, depthTest: false, depthWrite: false, blending: opt.add ? T.AdditiveBlending : T.NormalBlending, toneMapped: false }));
        m.frustumCulled = false; scene.add(m); return m;
      },
      /** 把 quad 放到原圖像素 (x,y) 的位置，h 是像素高度，anchor 0=底部對齊 0.5=中心 */
      place(m, x, y, hpx, opt) {
        opt = opt || {}; const d = opt.d != null ? opt.d : api.depthAt(x, y), p = api.at(x, y, d), s = api.mpp(-p.z), asp = opt.aspect || 1;
        m.scale.set(hpx * s * asp, hpx * s, 1); m.position.copy(p);
        if (opt.anchor === 0) m.position.y += hpx * s * .5;
        m.renderOrder = opt.order != null ? opt.order : api.order(d) + (opt.sub || 0); return m;
      },
      canvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.NoColorSpace; return t; },
      glow: null
    };
    api.glow = api.canvas(64, 64, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.35, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
    const fxUpd = cfg.sprites ? cfg.sprites(api) : null;

    /* ---- 相機：開場停在原圖視角，之後自動緩慢呼吸；有人操作就讓人接手 ---- */
    const mv = cfg.move;
    const st = { t: 0, x: 0, y: 0, z: 0, yaw: 0, pitch: 0 };          // 實際
    const tg = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0 };                 // 目標
    const user = { on: false, idle: 0, x: 0, y: 0, z: 0, yaw: 0, pitch: 0, push: 0 };
    let tanV = tanV0, yawMax = 0, pitchMax = 0, autoT = 0, ctl = null;
    function fit() {
      const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight, A = w / h;
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, phone ? 2 : 1.75)); renderer.setSize(w, h, false);
      tanV = A >= A0 ? tanH0 * cfg.zoom / A : tanV0 * cfg.zoom;
      cam.aspect = A; cam.fov = Math.atan(tanV) * 360 / Math.PI; cam.updateProjectionMatrix();
      yawMax = Math.max(0, Math.atan(tanH0 * .985) - Math.atan(tanV * A));
      pitchMax = Math.max(0, Math.atan(tanV0 * .985) - Math.atan(tanV));
    }
    fit(); addEventListener('resize', fit);

    /* 轉頭時確認畫面四個角都還在原圖範圍內（透視下角落比中心先出界） */
    const _v = new T.Vector3(), _e = new T.Euler(0, 0, 0, 'YXZ');
    function inside(yaw, pitch) {
      _e.set(pitch, -yaw, 0); const tH = tanV * cam.aspect;
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) { _v.set(sx * tH, sy * tanV, -1).applyEuler(_e); if (_v.z > -1e-3) return false; if (Math.abs(_v.x / -_v.z) > tanH0 * .99 || Math.abs(_v.y / -_v.z) > tanV0 * .99) return false; }
      return true;
    }
    function limitLook(o) {
      if (inside(o.yaw, o.pitch)) return;
      let a = 0, b = 1; for (let i = 0; i < 10; i++) { const m = (a + b) / 2; if (inside(o.yaw * m, o.pitch * m)) a = m; else b = m; }
      o.yaw *= a; o.pitch *= a;
    }
    function autoPose(t, o) {
      const k = ease((t - cfg.intro) / 6);                       // 開場先停幾秒，讓人看清楚原圖
      o.x = k * mv.x * Math.sin(t * .11);
      o.y = k * mv.y * Math.sin(t * .083);
      o.z = -k * mv.fwd * .3 * (1 - Math.cos(t * .052));
      const port = cam.aspect < 1;
      o.yaw = k * yawMax * (port ? .92 * Math.sin(t * .045) : .55 * Math.sin(t * .061 + .4));
      o.pitch = k * pitchMax * .35 * Math.sin(t * .05);
    }
    function step(dt) {
      st.t += dt; U.t.value = st.t;
      if (user.on) { user.idle += dt; if (user.idle > (cfg.resume || 12)) { user.on = false; autoT = st.t; } }
      if (user.on) Object.assign(tg, { x: user.x, y: user.y, z: user.z, yaw: user.yaw, pitch: user.pitch });
      else { autoPose(st.t, tg); }
      const r = 1 - Math.exp(-dt * (user.on ? 6 : 1.2));
      for (const k of ['x', 'y', 'z', 'yaw', 'pitch']) st[k] += (tg[k] - st[k]) * r;
      st.yaw = clamp(st.yaw, -yawMax, yawMax); st.pitch = clamp(st.pitch, -pitchMax, pitchMax); limitLook(st); if (user.on) limitLook(user);
      cam.position.set(st.x, st.y, st.z); cam.rotation.set(st.pitch, -st.yaw, 0);
      if (fxUpd) fxUpd(st.t, dt, st);
      if (user.push > 0) { user.push -= dt * .8; if (user.push > 1 && ctl.onFar) { user.push = 0; ctl.onFar(); } }
    }
    function render() { renderer.render(scene, cam); }

    /* ---- 操作：拖曳轉頭，滾輪／雙指／W S 往前後走，A D 橫移 ---- */
    function grab() { if (!user.on) Object.assign(user, { x: st.x, y: st.y, z: st.z, yaw: st.yaw, pitch: st.pitch }); user.on = true; user.idle = 0; if (ctl.onUser) ctl.onUser(); }
    function walk(dz, dx) {
      grab(); const nz = user.z - dz;
      if (nz < -mv.fwd && dz > 0) user.push += Math.min(.6, dz * 1.2);            // 已經走到畫的邊界還往前：準備接回 3D
      user.z = clamp(nz, -mv.fwd, mv.back); user.x = clamp(user.x + (dx || 0), -mv.x * 1.4, mv.x * 1.4);
    }
    const ptr = new Map(); let pinch = 0;
    canvas.style.touchAction = 'none';
    canvas.addEventListener('pointerdown', e => { ptr.set(e.pointerId, [e.clientX, e.clientY]); canvas.setPointerCapture(e.pointerId); if (ptr.size === 2) { const [a, b] = [...ptr.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
    canvas.addEventListener('pointermove', e => {
      const p = ptr.get(e.pointerId); if (!p) return;
      if (ptr.size === 2) { const o = [...ptr.entries()].find(([id]) => id !== e.pointerId)[1], dn = Math.hypot(e.clientX - o[0], e.clientY - o[1]); walk((dn - pinch) * .006); pinch = dn; }
      else { const dx = e.clientX - p[0], dy = e.clientY - p[1]; if (Math.abs(dx) + Math.abs(dy) > 1) { grab(); const s = 2 * Math.atan(tanV) / (canvas.clientHeight || innerHeight); user.yaw = clamp(user.yaw - dx * s, -yawMax, yawMax); user.pitch = clamp(user.pitch + dy * s, -pitchMax, pitchMax); } }
      p[0] = e.clientX; p[1] = e.clientY;
    });
    const up = e => { ptr.delete(e.pointerId); };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('wheel', e => { walk(-e.deltaY * .002); e.preventDefault(); }, { passive: false });
    const keys = new Set();
    addEventListener('keydown', e => { const k = e.key.toLowerCase(); if (['w', 's', 'a', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) { keys.add(k); e.preventDefault(); } });
    addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));

    let running = false, last = 0, raf = 0;
    function loop(now) {
      raf = requestAnimationFrame(loop); const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
      if (keys.size) { const f = (keys.has('w') || keys.has('arrowup') ? 1 : 0) - (keys.has('s') || keys.has('arrowdown') ? 1 : 0), sx = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0); walk(f * dt * .9, sx * dt * .5); }
      step(dt); render();
    }
    ctl = {
      api, cam, st, user, renderer, onFar: null, onUser: null,
      start() { if (!running) { running = true; last = 0; raf = requestAnimationFrame(loop); } },
      stop() { running = false; cancelAnimationFrame(raf); },
      /** 截圖／測試：把時間推到 t 秒，可指定相機姿勢 */
      shot(t, pose) { st.t = Math.max(0, t - 1 / 30); if (pose) { user.on = true; user.idle = 0; Object.assign(user, { x: 0, y: 0, z: 0, yaw: 0, pitch: 0 }, pose); Object.assign(st, user); st.t = t - 1 / 30; } else { user.on = false; autoPose(t, st); } step(1 / 30); render(); return canvas.toDataURL('image/jpeg', .92); },
      reset() { user.on = false; st.t = 0; Object.assign(st, { x: 0, y: 0, z: 0, yaw: 0, pitch: 0 }); },
      fit
    };
    render();
    return ctl;
  }
  window.Painted = { create };
})();
