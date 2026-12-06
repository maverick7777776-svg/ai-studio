/* 9F 熱廚區：爐火、蒸氣與排煙、罩燈、接觸陰影（2026-12-01 早，每日排程）
 *
 * 現實依據（商業廚房實際樣子）：
 * - 中式炒爐是天然氣高壓爐頭：火焰藍色、鍋子壓上去時外緣帶橘色；火舔鍋底，鍋緣被燒得發亮。湯鍋爐小火慢燉，冒穩定的白蒸氣。
 * - 排油煙罩要把整個爐列的煙氣蓋住並往上抽：蒸氣從鍋面升起、往罩子裡收，不會往人身上飄；罩內有防潮的罩燈照亮爐面。
 * - 爐火開的時間跟著出餐時段（早 7–9、午 10:30–13、點心 15–16、晚 16:30–19、宵夜 21–22），而且要有人在爐前（二廚 linecook 上班、在 9F）。
 * 效能：火焰、鍋緣紅光、蒸氣、罩燈光池、牆面火光都是加法發光面或一組點，全部不加即時光源；蒸氣一組 Points＝1 次繪製。
 */
(function () {
  'use strict';
  const R = window.OFFICE_REALISM; if (!R) return;
  let T = null, rimM = null, wallM = null, poolM = null;   // 同材質的光面交給 mergeStatic 合併成一次繪製，只調材質透明度
  const ST = { built: false, on: 0, lamp: 0, flames: [], rims: [], walls: [], pools: [], lamps: [], steam: null, emit: [], hoodY: 2.14, fi: -1 };
  R.kitchenHeat = ST;
  const MEALS = [[7, 9], [10.5, 13], [15, 16], [16.5, 19], [21, 22]];
  const tpH = () => { const O = window.__office, ms = (O && O.WCLK ? O.WCLK.ms : Date.now()) + 8 * 3600e3; return (ms / 3600e3) % 24; };
  const radial = (stops) => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); stops.forEach(([o, s]) => g.addColorStop(o, s)); x.fillStyle = g; x.fillRect(0, 0, 128, 128); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
  const add = (map, color) => new T.MeshBasicMaterial({ map, color, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false });
  function build(r, g) {
    const { cx, outZ, sgn } = r, L = r.w - 2.4, lx = cx - 0.2, wz = outZ - sgn * 0.05, seg = L / 6, sx = i => lx - L / 2 + seg * (i + 0.5);
    const glow = radial([[0, 'rgba(255,255,255,1)'], [0.35, 'rgba(255,255,255,.55)'], [1, 'rgba(255,255,255,0)']]);
    // 1. 炒爐火焰：每個爐頭一圈 14 道藍焰（外緣橘），一個 InstancedMesh；鍋底外緣一圈被燒亮的橘紅
    const cone = new T.ConeGeometry(0.035, 0.13, 6, 1, true); cone.translate(0, 0.065, 0);
    const fm = new T.MeshBasicMaterial({ color: 0x6fa8ff, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, side: T.DoubleSide });
    const tips = new T.MeshBasicMaterial({ color: 0xff9a3c, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, side: T.DoubleSide });
    const woks = [0, 1].map(k => sx(0) + (k - 0.5) * seg * 0.5), N = 14;
    [[fm, 1], [tips, 1.35]].forEach(([mat, sc]) => {
      const im = new T.InstancedMesh(cone, mat, woks.length * N), m4 = new T.Matrix4(), q = new T.Quaternion();
      woks.forEach((x, w) => { for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, rr = 0.17 * (sc > 1 ? 1.12 : 1);
        m4.compose(new T.Vector3(x + Math.cos(a) * rr, 0.95, wz + Math.sin(a) * rr), q.setFromEuler(new T.Euler(Math.sin(a) * 0.55, 0, -Math.cos(a) * 0.55)), new T.Vector3(1, sc, 1)); im.setMatrixAt(w * N + i, m4); } });
      im.userData.keep = true; im.castShadow = false; im.frustumCulled = false; g.add(im); ST.flames.push(im);
    });
    rimM = add(glow, 0xff7a2a);
    woks.forEach(x => { const p = new T.Mesh(new T.PlaneGeometry(0.75, 0.75), rimM); p.rotation.x = -Math.PI / 2; p.position.set(x, 0.985, wz); g.add(p); ST.rims.push(p); });
    // 2. 爐火映在背牆不鏽鋼擋板上的暖光（會跟著火跳）
    wallM = add(glow, 0xff9a4a);
    const wp = new T.Mesh(new T.PlaneGeometry(seg * 1.3, 0.9), wallM); wp.position.set(sx(0), 1.35, wz - sgn * 0.44); if (sgn < 0) wp.rotation.y = Math.PI; g.add(wp); ST.walls.push(wp);
    // 3. 罩燈：罩下三盞防潮燈（發光燈罩）＋落在爐台上的光池
    const lensM = new T.MeshStandardMaterial({ color: 0xfff6e6, emissive: 0xfff1d8, emissiveIntensity: 0, roughness: 0.3 });
    poolM = add(glow, 0xfff0d8);
    [sx(0) + seg * 0.5, sx(2) + seg * 0.5, sx(4) + seg * 0.5].forEach(x => {
      const l = new T.Mesh(new T.BoxGeometry(0.34, 0.025, 0.14), lensM); l.position.set(x, ST.hoodY - 0.005, wz + sgn * 0.12); g.add(l);
      const p = new T.Mesh(new T.PlaneGeometry(1.5, 1.0), poolM); p.rotation.x = -Math.PI / 2; p.position.set(x, 0.972, wz + sgn * 0.05); g.add(p); ST.pools.push(p);
    });
    ST.lamps.push(lensM);
    // 4. 爐列底座前緣與中島的接觸陰影（貼地柔和暗帶，補 AO）
    const c = document.createElement('canvas'); c.width = 8; c.height = 64; const x2 = c.getContext('2d'), gr = x2.createLinearGradient(0, 0, 0, 64);
    gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(0.35, 'rgba(0,0,0,.22)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x2.fillStyle = gr; x2.fillRect(0, 0, 8, 64);
    const aoT = new T.CanvasTexture(c);
    const aoP = new T.Mesh(new T.PlaneGeometry(L, 0.45), new T.MeshBasicMaterial({ map: aoT, transparent: true, depthWrite: false, color: 0x000000 }));
    aoP.rotation.x = -Math.PI / 2; if (sgn < 0) aoP.rotation.z = Math.PI; aoP.position.set(lx, 0.129, wz + sgn * (0.475 + 0.225)); aoP.renderOrder = 1; g.add(aoP);
    // 5. 蒸氣：兩口炒鍋（出菜時翻炒冒大量白煙）＋湯鍋（穩定細蒸氣），往上收進排油煙罩
    ST.emit = [{ x: woks[0], y: 1.3, z: wz, k: 1 }, { x: woks[1], y: 1.3, z: wz, k: 1 }, { x: sx(1), y: 1.52, z: wz, k: 0.6 }];
    const n = 72, pos = new Float32Array(n * 3), life = new Float32Array(n), seed = new Float32Array(n);
    for (let i = 0; i < n; i++) { life[i] = Math.random(); seed[i] = Math.random(); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('aLife', new T.BufferAttribute(life, 1)); geo.setAttribute('aSeed', new T.BufferAttribute(seed, 1));
    const sm = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uOn: { value: 0 }, uMap: { value: glow }, uScale: { value: 900 } },
      vertexShader: 'attribute float aLife; attribute float aSeed; varying float vA; uniform float uOn; uniform float uScale; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.); gl_Position = projectionMatrix * mv; float s = .14 + aLife * .5; bool ortho = projectionMatrix[3][3] > .5; gl_PointSize = s * projectionMatrix[1][1] * uScale * .5 / (ortho ? 1. : -mv.z); vA = uOn * sin(aLife * 3.14159) * (.42 + .25 * aSeed); }',
      fragmentShader: 'uniform sampler2D uMap; varying float vA; void main(){ float a = texture2D(uMap, gl_PointCoord).r * vA; if (a < .01) discard; gl_FragColor = vec4(vec3(.96,.96,.95), a); }' });
    const pts = new T.Points(geo, sm); pts.frustumCulled = false; pts.userData.keep = true; g.add(pts);
    ST.steam = { pts, pos, life, seed, n, sm, wz, sgn, lx };
    ST.built = true;
  }
  R.zone({
    id: '9f-kitchen-heat',
    room(r, g, fl, fi, h) { if (fl.tag !== '9F' || r.id !== 'hotline' || ST.built) return; T = h.T; ST.fi = fi; build(r, g); },
    tick(t, dt, focus) {
      if (!ST.built) return;
      const C = R.ctx, h = tpH(), meal = MEALS.some(([a, b]) => h >= a && h < b);
      const lc = C && C.dolls && C.dolls.find(d => d.role && (d.role.id === 'linecook' || d.role === 'linecook'));
      const staffed = !lc || (!lc.hidden && lc.fi === ST.fi);
      ST.on += (((meal && staffed) ? 1 : 0) - ST.on) * Math.min(1, dt * 1.5);
      const open = h >= 6.5 && h < 22.5; ST.lamp += ((open ? 1 : 0) - ST.lamp) * Math.min(1, dt * 3);
      const vis = focus == null || focus === ST.fi; if (!vis && ST.on < 0.01) return;
      const fl = 0.85 + Math.sin(t * 23) * 0.08 + Math.sin(t * 37.3) * 0.07;
      ST.flames[0].material.opacity = ST.on * 0.75 * fl; ST.flames[1].material.opacity = ST.on * 0.45 * fl; ST.flames.forEach(f => (f.visible = ST.on > 0.02));
      rimM.opacity = ST.on * (0.55 + Math.sin(t * 17) * 0.12);
      wallM.opacity = ST.on * 0.28 * fl;
      ST.lamps.forEach(m => (m.emissiveIntensity = ST.lamp * 1.6)); poolM.opacity = ST.lamp * 0.45;
      const S = ST.steam; S.sm.uniforms.uOn.value = ST.on; S.sm.uniforms.uScale.value = innerHeight * ((window.__office && window.__office.dpr) || 1); S.pts.visible = ST.on > 0.02; if (!S.pts.visible) return;
      for (let i = 0; i < S.n; i++) {
        let L = S.life[i] + dt * (0.32 + S.seed[i] * 0.2); if (L >= 1) L -= 1; S.life[i] = L;
        const e = ST.emit[i % ST.emit.length], k = L * L, wob = Math.sin(t * 1.7 + S.seed[i] * 20) * 0.05 * (1 - k);
        const y = e.y + (ST.hoodY - 0.08 - e.y) * L;                                          // 升到罩口
        const zc = e.z + S.sgn * 0.12;                                                       // 往罩子中心收
        S.pos[i * 3] = e.x + (S.seed[i] - 0.5) * 0.18 * (1 - k) + wob; S.pos[i * 3 + 1] = y; S.pos[i * 3 + 2] = e.z + (zc - e.z) * k + (S.seed[(i + 7) % S.n] - 0.5) * 0.12 * (1 - k);
      }
      S.pts.geometry.attributes.position.needsUpdate = true; S.pts.geometry.attributes.aLife.needsUpdate = true;
    },
  });
})();
