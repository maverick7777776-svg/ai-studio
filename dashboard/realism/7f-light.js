/* 7F 彈性辦公區：照明與反光（2026-12-02 晚，每日排程）
 *
 * 現實依據（2026-12-02 查）：
 * - 開放辦公常用「懸吊式線型 LED 燈」：一組對坐桌上方一支，離地約 2.4–2.6 m，鋼索吊掛，
 *   下照為主、上方少量上照打亮天花（減少眩光），色溫 4000 K 左右；CNS 12112 辦公桌面照度建議 500 lux 以上。
 * - 桌面霧面白色美耐板會有一塊柔和的燈光反射；關著的螢幕是深色亮面，映出上方的燈條。
 * - 地毯方塊：椅子滾輪常在的地方絨毛被壓扁、顏色變深，走道中央是一條較深的磨損帶。
 * 做法：燈條、光池、陰影都是一般網格（同材質交給 mergeStatic 合併），光池用加法混色的貼圖，不加即時光源；
 *   螢幕只改材質著色器（依觀看角度映出燈條）。上班時間（07:30–21:30）燈亮，其餘時間關。
 */
(function () {
  'use strict';
  const R = window.OFFICE_REALISM; if (!R) return;
  let T = null; const S = R.light7f = { built: false, on: -1 };
  const glowMats = [], poolMats = [];
  const U = { uLamp: { value: 1 } };
  function canvasTex(w, h, draw, srgb = false) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; return t; }
  // 長條光池：中間亮、往外淡（燈條下方的桌面與地毯）
  const poolTex = () => canvasTex(256, 128, (x, w, h) => {
    const g = x.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.5, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.save(); x.scale(1, h / w); x.fillStyle = g; x.fillRect(0, 0, w, w); x.restore();
  });
  const blobTex = () => canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.6, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
  // 關著的螢幕：依觀看角度映出上方燈條（反射方向往上時亮一條）
  function screenPatch(m) {
    if (m.userData.l7) return; m.userData.l7 = 1;
    const prev = m.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => {
      if (prev) prev(sh, r);
      sh.uniforms.uLamp = U.uLamp;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vL7W; varying vec3 vL7N;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvL7W = (modelMatrix * vec4(transformed, 1.)).xyz; vL7N = normalize(mat3(modelMatrix) * objectNormal);');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vL7W; varying vec3 vL7N; uniform float uLamp;')
        .replace('#include <opaque_fragment>', `{ vec3 V = normalize(cameraPosition - vL7W), N = normalize(vL7N); vec3 Rr = reflect(-V, N);
          float F = .04 + .96 * pow(1. - abs(dot(V, N)), 5.);
          float strip = smoothstep(.25, .45, Rr.y) * (1. - smoothstep(.55, .8, Rr.y));        // 映到燈條那一段
          vec3 room = mix(vec3(.10, .11, .12), vec3(.32, .33, .34), smoothstep(-.2, .6, Rr.y));   // 映出亮的辦公室
          outgoingLight += room * (F * .9 + .05) + vec3(1., .97, .9) * strip * .22 * uLamp; }
          #include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => 'l7-screen'; m.needsUpdate = true;
  }

  function build(r, g, H) {
    T = H.T;
    const Y0 = 0.125, top = Y0 + 0.75, cx = r.cx, cz = r.cz;
    const add = (geo, mat, x, y, z, cast = false) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = !mat.transparent; m.raycast = () => {}; g.add(m); return m; };
    const body = new T.MeshStandardMaterial({ color: 0x2b2d31, roughness: 0.4, metalness: 0.6 });
    const diff = new T.MeshStandardMaterial({ color: 0xfaf6ee, emissive: 0xfff3dc, emissiveIntensity: 1.6, roughness: 0.4 }); glowMats.push([diff, 1.6]);
    const up = new T.MeshStandardMaterial({ color: 0xfaf6ee, emissive: 0xfff3dc, emissiveIntensity: 0.5, roughness: 0.5 }); glowMats.push([up, 0.5]);
    const wire = new T.MeshStandardMaterial({ color: 0x9aa0a6, roughness: 0.3, metalness: 0.9 });
    const pt = poolTex(), mkPool = (k) => { const m = new T.MeshBasicMaterial({ map: pt, color: 0xfff1d6, transparent: true, opacity: k, blending: T.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, toneMapped: false }); poolMats.push([m, k]); return m; };
    const deskPool = mkPool(0.34), floorPool = mkPool(0.2);
    const shadowM = new T.MeshBasicMaterial({ map: blobTex(), color: 0x000000, transparent: true, opacity: 0.36, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    const wearM = new T.MeshBasicMaterial({ map: blobTex(), color: 0x000000, transparent: true, opacity: 0.22, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    const flat = (w, d, mat, x, y, z) => { const m = add(new T.PlaneGeometry(w, d), mat, x, y, z); m.rotation.x = -Math.PI / 2; return m; };
    const PY = Y0 + 2.5;   // 燈條離地約 2.5 m
    // §5：三組燈共用幾何（不每組重建）
    const G = { body: new T.BoxGeometry(2.8, 0.05, 0.08), diff: new T.BoxGeometry(2.74, 0.006, 0.065), up: new T.BoxGeometry(2.6, 0.004, 0.03), wire: new T.CylinderGeometry(0.003, 0.003, 0.5, 4), cap: new T.CylinderGeometry(0.035, 0.035, 0.02, 12) };
    [-4.6, 0, 4.6].forEach(dx => {
      const X = cx + dx;
      // 懸吊式線型燈：鋁擠型燈體、下方乳白擴散板、上方上照縫、兩條鋼索＋天花吊座
      add(G.body, body, X, PY, cz, true);
      add(G.diff, diff, X, PY - 0.028, cz);
      add(G.up, up, X, PY + 0.027, cz);
      [-1.1, 1.1].forEach(ox => { add(G.wire, wire, X + ox, PY + 0.27, cz); add(G.cap, body, X + ox, PY + 0.52, cz); });
      // 燈下光池：兩排桌面各一片（燈正下方最亮），地毯一大片
      [-0.41, 0.41].forEach(oz => flat(3.3, 0.9, deskPool, X, top + 0.003, cz + oz));
      flat(4.6, 3.6, floorPool, X, 0.132, cz);
      // 桌組底下的接觸陰影（地毯上，桌腳與走線槽擋住的光）
      flat(3.6, 1.9, shadowM, X, 0.131, cz);
      // 椅子常停的位置：地毯絨毛壓扁變深
      [-0.8, 0.8].forEach(ox => [-1, 1].forEach(f => flat(0.9, 0.9, wearM, X + ox, 0.1315, cz + f * 1.15)));
    });
    // 走道中央磨損帶（靠走廊那側，從入口到置物櫃）
    const aisle = flat(r.w - 1.2, 0.9, new T.MeshBasicMaterial({ map: canvasTex(256, 64, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(.5, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, w, h); }), color: 0x000000, transparent: true, opacity: 0.12, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), cx, 0.1312, r.inZ - (r.sgn || 1) * 0.75);
    void aisle;
    // 關著的螢幕與亮著的螢幕：都會映出燈條
    g.traverse(o => { const m = o.material; if (!o.isMesh || !m || Array.isArray(m) || !m.isMeshStandardMaterial) return;
      if (m.color && m.color.getHex() === 0x0b0c0e && m.roughness <= 0.15) screenPatch(m); });
    S.built = true;
  }

  R.zone({
    id: 'light-7f', floor_tag: '7F',
    room(r, g, fl, fi, H) { if (r.id === 'flex' && !S.built) build(r, g, H); },
    tick() {
      if (!S.built) return;
      const O = window.__office, ms = O && O.WCLK ? O.WCLK.ms : Date.now(), hr = ((ms / 3600e3 + 8) % 24 + 24) % 24;
      const on = hr >= 7.5 && hr < 21.5 ? 1 : 0;
      if (on === S.on) return; S.on = on; U.uLamp.value = on;
      glowMats.forEach(([m, k]) => { m.emissiveIntensity = on ? k : 0.02; });
      poolMats.forEach(([m, k]) => { m.opacity = on ? k : 0; });
    },
  });
})();
