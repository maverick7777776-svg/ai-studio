/* 開放世界分區・畫面（Z1：環園大道＋分區載入框架）
 * 規則與座標在 dashboard/world/districts.js；這裡只蓋 3D 與管載入。
 * - 全區常駐（戶外才畫）：大地、南邊街道延伸、環園大道與支線鋪面、路燈、行道樹——共 7 次繪製，不投陰影、不加即時光源。
 * - 每區「遠景」：區域鋪面＋樹籬輪廓＋區門柱，合成一個網格（1 次繪製）。
 * - 每區「近景」：走到 60 m 內才第一次蓋（之後留著只切換顯示）：細鋪面、樹籬、區門與招牌、路燈、長椅、施工告示（寫這區哪一批、要原樣搬進來的東西）。
 * - 室內、離開 80 m：近景藏起來；室內連大道一起藏。
 * 手機（lite／非 high）：樹冠低面數、少一半行道樹。
 * window.YUYU_DISTRICTS_VIEW.build(THREE, opt) 也給 node 測試用（量每區繪製次數、三角形、點光）。
 */
(function () {
  'use strict';
  const DW = window.YUYU_DISTRICTS; if (!DW) return;
  const HAS_DOC = typeof document !== 'undefined' && !!document.createElement;

  /* ---------- 小工具 ---------- */
  function quadStrip(T, segs, y0) {   // 把很多條帶狀鋪面合成一個網格（每條一個長方形，UV 照長度鋪）
    const pos = [], uv = [], idx = [];
    segs.forEach((s, k) => {
      const ax = s.a[0], az = s.a[1], bx = s.b[0], bz = s.b[1], L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, nx = -uz, nz = ux, e = s.hw;
      const x0 = ax - ux * e, z0 = az - uz * e, x1 = bx + ux * e, z1 = bz + uz * e, y = y0 + (k % 4) * 0.003, n = pos.length / 3;
      [[x0 + nx * e, z0 + nz * e, 0, 0], [x0 - nx * e, z0 - nz * e, 2 * e / 2, 0], [x1 - nx * e, z1 - nz * e, 2 * e / 2, (L + 2 * e) / 2], [x1 + nx * e, z1 + nz * e, 0, (L + 2 * e) / 2]]
        .forEach(([x, z, u, v]) => { pos.push(x, y, z); uv.push(u, v); });
      idx.push(n, n + 2, n + 1, n, n + 3, n + 2);
    });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  function merge(T, parts) {   // [{ geo, m: Matrix4, color }] → 一個有頂點色的網格
    const pos = [], col = [], nor = [], idx = [], uvs = []; const c = new T.Color(), v = new T.Vector3(), nm = new T.Matrix3();
    parts.forEach(({ geo, m, color }) => {
      const g = geo.index ? geo : geo, P = g.attributes.position, N = g.attributes.normal, base = pos.length / 3; c.set(color); nm.getNormalMatrix(m);
      const U = g.attributes.uv; for (let i = 0; i < P.count; i++) uvs.push(U ? U.getX(i) : 0, U ? U.getY(i) : 0);
      for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b); }
      if (g.index) for (let i = 0; i < g.index.count; i++) idx.push(base + g.index.getX(i)); else for (let i = 0; i < P.count; i++) idx.push(base + i);
    });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g;
  }
  const M4 = (T, x, y, z, ry = 0, sx = 1, sy = 1, sz = 1) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, ry, 0)), new T.Vector3(sx, sy, sz));
  function canvasTex(T, w, h, draw, rep) {
    if (!HAS_DOC) return null;
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; } return t;
  }
  // 鋪面磚：暖灰石材、錯縫、邊緣陰影（自己畫的，不用外部圖）
  const paverDraw = (x, w, h) => { x.fillStyle = '#b9ad98'; x.fillRect(0, 0, w, h); const bw = w / 4, bh = h / 8; for (let j = 0; j < 8; j++) for (let i = -1; i < 5; i++) { const ox = (j % 2) * bw / 2, k = ((i * 7 + j * 13) % 5) / 5; x.fillStyle = `rgb(${190 + k * 22 | 0},${178 + k * 20 | 0},${158 + k * 16 | 0})`; x.fillRect(i * bw + ox + 2, j * bh + 2, bw - 4, bh - 4); } };
  const asphaltDraw = (x, w, h) => { x.fillStyle = '#3d3f44'; x.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const g = 50 + (i * 37 % 30); x.fillStyle = `rgba(${g},${g},${g + 4},.5)`; x.fillRect(i * 53 % w, i * 97 % h, 2, 2); } };

  /* ---------- 蓋：全區常駐 ---------- */
  function buildWorld(T, opt) {
    const lite = !!opt.lite, G = new T.Group(); G.name = 'districts-world';
    const W = DW.WORLD, std = o => new T.MeshStandardMaterial(o);
    // 大地（草地）：在主樓基地草皮下面一點，基地那塊被原本的草皮蓋住
    const grass = std({ color: 0x7f9b62, roughness: 0.95 }), ground = new T.Mesh(new T.PlaneGeometry(W[1] - W[0], W[3] - W[2]), grass);
    ground.rotation.x = -Math.PI / 2; ground.position.set((W[0] + W[1]) / 2, -0.03, (W[2] + W[3]) / 2); ground.receiveShadow = true; ground.name = 'districts-ground'; G.add(ground);
    // 南邊街道往東西延伸（和原本街道同一條：車道 z 18.3–29.1、人行道 z 15.6–18.3）
    const asp = std({ color: 0xffffff, roughness: 0.92, map: canvasTex(T, 256, 64, asphaltDraw, true) }); if (asp.map) asp.map.repeat.set(1, 1);
    const roadG = quadStrip(T, [{ a: [34, 23.7], b: [W[1], 23.7], hw: 5.4 }, { a: [-35.3, 23.7], b: [W[0], 23.7], hw: 5.4 }], 0.004);
    const road = new T.Mesh(roadG, asp); road.name = 'districts-road'; road.receiveShadow = true; G.add(road);
    // 環園大道＋支線＋人行道延伸：一個網格
    const pav = std({ color: 0xffffff, roughness: 0.85, map: canvasTex(T, 256, 256, paverDraw, true) });
    const ring = new T.Mesh(quadStrip(T, DW.SEGS, 0.02), pav); ring.name = 'districts-ring'; ring.receiveShadow = true; G.add(ring);
    // 路燈：沿大道外側每 16 m 一盞（燈頭自發光，不是即時光源）
    const lamps = [], trees = [];
    DW.SEGS.forEach((s, si) => {
      const L = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]), ux = (s.b[0] - s.a[0]) / L, uz = (s.b[1] - s.a[1]) / L, nx = -uz, nz = ux;
      const side = s.kind === '人行道延伸' ? -1 : 1;   // 人行道延伸那段燈放靠街那側
      for (let t = 6; t < L - 2; t += 16) lamps.push([s.a[0] + ux * t + nx * (s.hw + 0.5) * side, s.a[1] + uz * t + nz * (s.hw + 0.5) * side, Math.atan2(-nx * side, -nz * side)]);
      if (s.kind === '環園大道' || s.kind === '北側連絡道') for (let t = 4; t < L - 2; t += lite ? 14 : 11) { const o = (s.hw + 2.4) * ((Math.round(t / 11) % 2) ? 1 : -1); trees.push([s.a[0] + ux * t + nx * o, s.a[1] + uz * t + nz * o, (si * 31 + t) % 7]); }
    });
    const poleM = std({ color: 0x3b3f45, roughness: 0.5, metalness: 0.6 }), headM = std({ color: 0x2a2a2a, emissive: 0xffd9a0, emissiveIntensity: 0.3, roughness: 0.4 });
    const pole = new T.InstancedMesh(new T.CylinderGeometry(0.07, 0.09, 4.2, 6), poleM, lamps.length), head = new T.InstancedMesh(new T.BoxGeometry(0.55, 0.12, 0.26), headM, lamps.length);
    lamps.forEach(([x, z, h], i) => { pole.setMatrixAt(i, M4(T, x, 2.1, z)); head.setMatrixAt(i, M4(T, x + Math.sin(h) * 0.22, 4.15, z + Math.cos(h) * 0.22, h)); });
    pole.name = 'districts-lamp-pole'; head.name = 'districts-lamp-head'; G.add(pole, head);
    // 行道樹：樹幹＋樹冠（實例化，顏色每棵略不同）
    const trunk = new T.InstancedMesh(new T.CylinderGeometry(0.12, 0.17, 2.4, 5), std({ color: 0x6b5139, roughness: 0.9 }), trees.length);
    const crown = new T.InstancedMesh(new T.IcosahedronGeometry(1.5, lite ? 0 : 1), std({ color: 0xffffff, roughness: 0.85, flatShading: true }), trees.length);
    const tc = new T.Color(); trees.forEach(([x, z, k], i) => { trunk.setMatrixAt(i, M4(T, x, 1.2, z)); crown.setMatrixAt(i, M4(T, x, 3.3 + k * 0.08, z, k, 1 + k * 0.03, 1.15, 1 + k * 0.03)); crown.setColorAt(i, tc.setHSL(0.27 + k * 0.012, 0.42, 0.33 + k * 0.012)); });
    trunk.name = 'districts-tree-trunk'; crown.name = 'districts-tree-crown'; G.add(trunk, crown);
    G.traverse(o => { if (o.isMesh) o.castShadow = false; });
    return { group: G, lampHead: headM, counts: { lamps: lamps.length, trees: trees.length } };
  }

  /* ---------- 蓋：每區遠景（1 次繪製） ---------- */
  function buildFar(T, d) {
    const [x0, x1, z0, z1] = d.rect, w = x1 - x0, h = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, tint = new T.Color(d.color).lerp(new T.Color(0xc9bfa9), 0.72);
    const plane = new T.PlaneGeometry(w, h); plane.rotateX(-Math.PI / 2); const box = new T.BoxGeometry(1, 1, 1);
    const parts = [{ geo: plane, m: M4(T, cx, 0.012, cz), color: tint }];
    // 樹籬輪廓：四邊各一條低矮長方塊
    [[cx, z0, w, 0.7], [cx, z1, w, 0.7], [x0, cz, 0.7, h], [x1, cz, 0.7, h]].forEach(([x, z, sx, sz]) => parts.push({ geo: box, m: M4(T, x, 0.4, z, 0, sx, 0.8, sz), color: 0x5d7a45 }));
    // 區門柱
    const g = d.gate, along = g[0] === x0 || g[0] === x1 ? [0, 1] : [1, 0];
    [-1, 1].forEach(s => parts.push({ geo: box, m: M4(T, g[0] + along[0] * 2.4 * s, 1.6, g[1] + along[1] * 2.4 * s, 0, 0.6, 3.2, 0.6), color: d.color }));
    // 已搬進來的設備（佔地登記在 DW.BLOCKS）：遠看是一個個灰色量體
    (DW.BLOCKS || []).filter(b => DW.inRect((b.rect[0] + b.rect[1]) / 2, (b.rect[2] + b.rect[3]) / 2, d.rect)).forEach(b => parts.push({ geo: box, m: M4(T, (b.rect[0] + b.rect[1]) / 2, 0.8, (b.rect[2] + b.rect[3]) / 2, 0, b.rect[1] - b.rect[0], 1.6, b.rect[3] - b.rect[2]), color: 0x8a8f96 }));
    stationsOf(d).forEach(({ s }) => { const ry=(s.stand&&s.stand.h)||0; parts.push({geo:box,m:M4(T,s.anchor.x,0.09,s.anchor.z,ry,5.4,0.18,4.6),color:tint}); parts.push({geo:box,m:M4(T,s.anchor.x,1.0,s.anchor.z,ry,3.6,1.6,0.5),color:0xe9e2d2}); [[-2.2,-1.8],[2.2,-1.8],[-2.2,1.8],[2.2,1.8]].forEach(([ox,oz])=>parts.push({geo:box,m:M4(T,s.anchor.x+ox,1.65,s.anchor.z+oz,0,0.24,3.3,0.24),color:0x4a4f57})); parts.push({ geo: box, m: M4(T, s.anchor.x, 3.3, s.anchor.z, ry, 5.0, 0.3, 4.2), color: d.color }); });   // 遠景站體：地坪＋背牆＋四柱＋屋頂，不浮空
    if (d.id === 'finance') { parts.push({ geo: box, m: M4(T, -70, 5.2, -19.5, 0, 34, 0.5, 8), color: d.color }); [-86,-70,-54].forEach(x=>parts.push({ geo: box, m: M4(T, x, 4.5, -13.2, 0, 0.7, 9, 0.7), color: d.color })); parts.push({ geo: box, m: M4(T, -70, 8.6, -13.2, 0, 33, 1.4, 0.5), color: 0x8f2b2b }); } // 金融街遠景：大屋頂＋招牌塔，遠處就看得到不是空地
    const mesh = new T.Mesh(merge(T, parts), new T.MeshLambertMaterial({ vertexColors: true })); mesh.name = 'district-far-' + d.id; mesh.castShadow = false; mesh.receiveShadow = false;
    const G = new T.Group(); G.name = 'district-far-' + d.id; G.add(mesh); return G;
  }

  /* ---------- 已開放區的站體（2026-12-15 老闆實玩：只有小桌子散在大空地＝空殼） ----------
   * 每站一座涼亭式站體：地坪、背牆、兩側翼牆、四柱、區色屋頂、大招牌（站名＋已開放）。
   * 全部站體合成 1 個網格＋招牌 1 個網格（手機只多 2 次繪製）；設備本體仍由 ai-server.js 蓋、依距離顯示。
   * 站點座標與名稱讀 zoning.js（單一來源），不另抄一份。 */
  function stationsOf(d) {
    const ZN = window.YUYU_ZONING; if (!ZN || !d.open) return [];
    if (d.id === 'power') return (ZN.power.stations || []).filter(s => s.district === 'power').map(s => ({ s, label: `電力・${s.topic}` }));
    if (d.id === 'ai') return [{ s: ZN.aiServer.hub, label: 'AI 伺服器總台' }, ...(ZN.aiServer.stations || []).filter(s => s.district === 'ai').map(s => ({ s, label: `第 ${s.ep} 集站` }))];
    return (ZN.districtVenues || []).filter(v => v.district === d.id).map(v => ({ s: v, label: v.name }));
  }
  function buildStations(T, d) {
    const items = stationsOf(d); if (!items.length) return null;
    const box = new T.BoxGeometry(1, 1, 1), parts = [], G = new T.Group(); G.name = 'district-stations-' + d.id;
    const wall = 0xe9e2d2, post = 0x4a4f57, floorC = new T.Color(d.color).lerp(new T.Color(0xffffff), 0.55);
    const put = (x, y, z, sx, sy, sz, color, ry = 0) => parts.push({ geo: box, m: M4(T, x, y, z, ry, sx, sy, sz), color });
    // 每站：區色地坪＋招牌柱（走近看得到站名；招牌面在下面圖集）
    items.forEach(({ s }) => {
      const h = (s.stand && s.stand.h) || 0, fx = Math.sin(h), fz = Math.cos(h);
      put(s.anchor.x - fx * 0.3, 0.07, s.anchor.z - fz * 0.3, 2.6, 0.14, 2.2, floorC, h);
      const px = s.anchor.x + Math.cos(h) * 1.35 - fx * 0.6, pz = s.anchor.z - Math.sin(h) * 1.35 - fz * 0.6;
      put(px, 1.05, pz, 0.12, 2.1, 0.12, post);
    });
    // 站體：電力四站各一座涼亭；AI 園區按分塊蓋展館雨棚（站距只有 1.3 m 的實作教室不能一站一亭，會互壓）
    const halls = [];
    if (d.id !== 'ai') items.forEach(({ s, label }) => halls.push({ label, list: [{ s }] }));
    else {
      halls.push({ label: 'AI 伺服器總台', list: items.filter(i => !i.s.ep) });
      (d.zones || []).filter(z => z.id !== 'plaza').forEach(z => {
        const list = items.filter(i => i.s.zone === z.id); if (list.length) halls.push({ label: z.name.split('・')[0], list });
      });
    }
    halls.forEach(({ list }) => {
      const xs = list.map(i => i.s.anchor.x), zs = list.map(i => i.s.anchor.z);
      const pad = d.id === 'finance' ? 5 : 2.6, roofY = d.id === 'finance' ? 4.2 : 3.45;
      const x0 = Math.min(...xs) - pad, x1 = Math.max(...xs) + pad, z0 = Math.min(...zs) - 3.5, z1 = Math.max(...zs) + 3.5;
      const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, dep = z1 - z0;
      put(cx, 0.06, cz, w, 0.12, dep, floorC);                                   // 館地坪
      put(cx, roofY, cz, w + 0.8, 0.3, dep + 0.8, d.color);                      // 區色大屋頂（遠看就知道不是空地）
      put(cx, roofY - 0.32, z1 + 0.1, w, 0.4, 0.14, post); put(cx, roofY - 0.32, z0 - 0.1, w, 0.4, 0.14, post); // 招牌底板（南北）
      for (let x = x0; x <= x1 + 0.01; x += Math.max(3, w / Math.ceil(w / 6))) { put(x, 1.65, z0, 0.24, 3.3, 0.24, post); put(x, 1.65, z1, 0.24, 3.3, 0.24, post); }
      for (let z = z0 + 3; z < z1; z += 6) { put(x0, 1.65, z, 0.24, 3.3, 0.24, post); put(x1, 1.65, z, 0.24, 3.3, 0.24, post); }
      put(cx, 0.55, z0, w, 1.1, 0.18, wall); put(cx, 0.55, z1, w, 1.1, 0.18, wall);   // 低矮圍牆（不擋視線與互動）
      put(x0, 0.55, cz, 0.18, 1.1, dep, wall); put(x1, 0.55, cz, 0.18, 1.1, dep, wall);
    });
    if (d.id !== 'finance') items.forEach(({ s }) => { const x=s.anchor.x, z=s.anchor.z, h=(s.stand&&s.stand.h)||0, fx=Math.sin(h), fz=Math.cos(h);
      put(x-fx*1.15,1.35,z-fz*1.15,2.5,2.0,0.28,0x2b3442,h); put(x-fx*0.98,1.45,z-fz*0.98,2.15,1.55,0.1,0x9fd8e8,h);   // 設備螢幕本體（亮面，不黑殼）
      put(x,0.72,z,2.2,0.14,0.9,0x6b5139,h); [-0.85,0.85].forEach(o=>put(x+Math.cos(h)*o,0.36,z-Math.sin(h)*o,0.16,0.72,0.7,post,h)); });   // 工作桌
    if (d.id === 'finance') items.forEach(({ s }) => { const x=s.anchor.x, z=s.anchor.z;
      put(x, 1.9, z-2.2, 7.6, 3.4, 0.35, 0x22262e); put(x-3.9, 1.9, z-2.2, 0.35, 3.8, 0.5, post); put(x+3.9, 1.9, z-2.2, 0.35, 3.8, 0.5, post); // 大螢幕牆本體
      if (s.id === 'quant') { put(x, 0.85, z+0.6, 5.6, 0.18, 1.6, 0x6b5139); [-2.2,2.2].forEach(o=>put(x+o,0.42,z+0.6,0.18,0.84,1.4,post)); [-1.7,1.7].forEach(o=>{ put(x+o,1.55,z+0.25,2.2,1.25,0.12,0x22262e); put(x+o,0.98,z+0.45,0.12,0.35,0.12,post); }); } // 證據桌＋雙螢幕
      else { put(x, 0.55, z+1.2, 6.4, 0.16, 0.9, 0x6b5139); [-2.6,0,2.6].forEach(o=>put(x+o,0.28,z+1.2,0.5,0.56,0.5,0xb03a3a)); } // 播報/總經講台長桌＋座椅
    });
    const body = new T.Mesh(merge(T, parts), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }));
    body.name = 'district-station-body-' + d.id; body.castShadow = false; body.receiveShadow = true; G.add(body);
    // 招牌圖集：每站一面小招牌（柱上）＋每館南北兩面大招牌，合成 1 個網格
    const labels = [...items.map(i => i.label), ...halls.map(hh => `${hh.label}・已開放`)], n = labels.length;
    const tex = canvasTex(T, 1024, 96 * n, (x, W, H) => {
      labels.forEach((label, i) => { x.fillStyle = d.color; x.fillRect(0, i * 96, W, 96); x.fillStyle = '#fff';
        x.font = `800 ${label.length > 12 ? 38 : label.length > 8 ? 46 : 54}px "Noto Sans TC","WenQuanYi Zen Hei",sans-serif`; x.textBaseline = 'middle'; x.fillText(label, 28, i * 96 + 50, W - 56); });
    });
    if (tex) {
      const sg = [], plane = (w2, i, x, y, z, ry) => { const g2 = new T.PlaneGeometry(w2, w2 * 96 / 1024), uv = g2.attributes.uv;
        for (let k = 0; k < uv.count; k++) uv.setY(k, (n - 1 - i + uv.getY(k)) / n);
        sg.push({ geo: g2, m: M4(T, x, y, z, ry), color: 0xffffff }); };
      items.forEach(({ s }, i) => { const h = (s.stand && s.stand.h) || 0, fx = Math.sin(h), fz = Math.cos(h);
        const px = s.anchor.x + Math.cos(h) * 1.35 - fx * 0.6, pz = s.anchor.z - Math.sin(h) * 1.35 - fz * 0.6;
        plane(2.4, i, px + fx * 0.09, 1.95, pz + fz * 0.09, h); plane(2.4, i, px - fx * 0.09, 1.95, pz - fz * 0.09, h + Math.PI); });
      halls.forEach(({ list }, hi) => { const i = items.length + hi;
        const xs = list.map(q => q.s.anchor.x), zs = list.map(q => q.s.anchor.z);
        const cx = (Math.min(...xs) + Math.max(...xs)) / 2, w2 = Math.min(9, Math.max(...xs) - Math.min(...xs) + 4);
        plane(w2, i, cx, 3.18, Math.max(...zs) + 2.78, 0); plane(w2, i, cx, 3.18, Math.min(...zs) - 2.78, Math.PI); });
      const signs = new T.Mesh(merge(T, sg), new T.MeshStandardMaterial({ map: tex, vertexColors: true, roughness: 0.6 }));
      signs.name = 'district-station-signs-' + d.id; signs.castShadow = false; G.add(signs);
    }
if (d.id === 'finance') { const atlas = canvasTex(T, 1024, 1536, (x,W,H)=>{ const H1=H/3;
      // 金融行情牆內容（原創示意圖，非即時行情）：三面牆各有標題、圖表、跑馬燈，走近看得到內容不是黑殼
      const panel=(row,title,sub)=>{ const y0=row*H1; x.fillStyle='#10141c'; x.fillRect(0,y0,W,H1);
        x.fillStyle='#8f2b2b'; x.fillRect(0,y0,W,74); x.fillStyle='#fff'; x.font='800 42px "Noto Sans TC",sans-serif'; x.fillText(title,32,y0+52);
        x.font='600 26px "Noto Sans TC",sans-serif'; x.fillStyle='#ffd9a0'; x.fillText(sub,W-430,y0+50);
        x.strokeStyle='rgba(255,255,255,.14)'; x.lineWidth=1; for(let i=1;i<8;i++){x.beginPath();x.moveTo(i*W/8,y0+90);x.lineTo(i*W/8,y0+H1-64);x.stroke();}
        for(let i=1;i<4;i++){x.beginPath();x.moveTo(0,y0+90+i*(H1-154)/4);x.lineTo(W,y0+90+i*(H1-154)/4);x.stroke();}
        x.fillStyle='#1d2735'; x.fillRect(0,y0+H1-56,W,56); x.fillStyle='#9fd8e8'; x.font='700 27px "Noto Sans TC",sans-serif';
        x.fillText('示意資料・非即時行情　走近按互動開真面板看證據與來源',32,y0+H1-18); return y0; };
      const line=(y0,pts,c)=>{x.strokeStyle=c;x.lineWidth=9;x.lineJoin='round';x.beginPath();pts.forEach((q,i)=>i?x.lineTo(q[0]*W,y0+q[1]*H1):x.moveTo(q[0]*W,y0+q[1]*H1));x.stroke();};
      let y0=panel(0,'LIVE 數據播報牆','紅藍交叉・量價');
      line(y0,[[.05,.78],[.28,.58],[.5,.66],[.74,.36],[.96,.26]],'#ff5a5a');
      line(y0,[[.05,.34],[.28,.44],[.5,.54],[.74,.48],[.96,.62]],'#4da3ff');
      x.fillStyle='#ffd166'; x.beginPath(); x.arc(.5*W,y0+.6*H1,17,0,7); x.fill();
      x.fillStyle='#fff'; x.font='700 30px "Noto Sans TC",sans-serif'; x.fillText('交叉點：證據轉強才算數',.54*W,y0+.52*H1);
      [.3,.45,.38,.6,.5,.72,.64,.85].forEach((v,i)=>{x.fillStyle=i%2?'rgba(77,163,255,.75)':'rgba(255,90,90,.75)'; x.fillRect(56+i*118,y0+H1-64-v*120,64,v*120);});
      y0=panel(1,'總經簡報牆','訂單簿・資本支出');
      [['雲端訂單簿',.88,'#ff5a5a'],['資本支出',.7,'#4da3ff'],['資料中心營建',.56,'#5fc39a'],['電力需求',.44,'#ffd166']].forEach((r,i)=>{
        const yy=y0+130+i*82; x.fillStyle='#e8eef7'; x.font='700 30px "Noto Sans TC",sans-serif'; x.fillText(r[0],40,yy+8);
        x.fillStyle='rgba(255,255,255,.16)'; x.fillRect(330,yy-24,600,34); x.fillStyle=r[2]; x.fillRect(330,yy-24,600*r[1],34); });
      y0=panel(2,'量化證據桌','證據層・非買賣訊號');
      // K 線示意
      [.42,.55,.48,.66,.58,.74,.68,.82].forEach((v,i)=>{ const cx=90+i*112, top=y0+H1-120-v*300, bot=top+86;
        x.strokeStyle=x.fillStyle=i%3?'#ff5a5a':'#5fc39a'; x.lineWidth=5; x.beginPath(); x.moveTo(cx,top-34); x.lineTo(cx,bot+30); x.stroke();
        x.fillRect(cx-30,top,60,86); });
      x.fillStyle='#fff'; x.font='700 31px "Noto Sans TC",sans-serif';
      ['量價／籌碼／新聞影響一起看','證據層排序・不是買賣訊號'].forEach((t,i)=>x.fillText(t,40,y0+128+i*48)); });
      if (atlas) { const sg=[], idx={scan:2,macro:1,quant:0}; items.forEach(({s})=>{ const g2=new T.PlaneGeometry(7.2,3.0), uv=g2.attributes.uv; for(let k=0;k<uv.count;k++) uv.setY(k,(idx[s.id]+uv.getY(k))/3); sg.push({geo:g2,m:M4(T,s.anchor.x,1.95,s.anchor.z-2.0),color:0xffffff}); });
        items.forEach(({s})=>{ const g2=new T.PlaneGeometry(7.2,3.0), uv=g2.attributes.uv; for(let k=0;k<uv.count;k++) uv.setY(k,(idx[s.id]+uv.getY(k))/3); sg.push({geo:g2,m:M4(T,s.anchor.x,1.95,s.anchor.z-2.42,Math.PI),color:0xffffff}); }); const scr=new T.Mesh(merge(T,sg), new T.MeshBasicMaterial({map:atlas,side:T.DoubleSide})); scr.name='finance-screens'; G.add(scr); } }
    return G;
  }

  /* ---------- 蓋：每區近景（走近才蓋） ---------- */
  function buildNear(T, d, opt = {}) {
    const [x0, x1, z0, z1] = d.rect, w = x1 - x0, h = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, std = o => new T.MeshStandardMaterial(o), G = new T.Group(); G.name = 'district-near-' + d.id;
    // 區內鋪面（細磚，帶一點區域色）
    const padM = std({ color: new T.Color(d.color).lerp(new T.Color(0xffffff), 0.8), roughness: 0.85, map: canvasTex(T, 256, 256, paverDraw, true) }); if (padM.map) padM.map.repeat.set(w / 4, h / 4);
    const pad = new T.Mesh(new T.PlaneGeometry(w, h), padM); pad.rotation.x = -Math.PI / 2; pad.position.set(cx, 0.016, cz); pad.receiveShadow = true; G.add(pad);
    // 樹籬：每 2 m 一段，區門留 5 m 缺口
    const g = d.gate, segs = [], gap = (x, z) => Math.hypot(x - g[0], z - g[1]) < 2.6;
    for (let x = x0 + 1; x < x1; x += 2) [z0, z1].forEach(z => { if (!gap(x, z)) segs.push([x, z, 0]); });
    for (let z = z0 + 1; z < z1; z += 2) [x0, x1].forEach(x => { if (!gap(x, z)) segs.push([x, z, Math.PI / 2]); });
    const hedge = new T.InstancedMesh(new T.BoxGeometry(2.02, 0.9, 0.7), std({ color: 0x4f6e3a, roughness: 0.95 }), segs.length);
    segs.forEach(([x, z, r], i) => hedge.setMatrixAt(i, M4(T, x, 0.45, z, r))); G.add(hedge);
    // 區門：兩根柱子＋橫樑（一個網格）＋招牌
    const along = g[0] === x0 || g[0] === x1 ? [0, 1] : [1, 0], box = new T.BoxGeometry(1, 1, 1), ry = along[0] ? 0 : Math.PI / 2;
    const gp = [-1, 1].map(s => ({ geo: box, m: M4(T, g[0] + along[0] * 2.4 * s, 1.9, g[1] + along[1] * 2.4 * s, 0, 0.5, 3.8, 0.5), color: 0x4a4f57 }));
    gp.push({ geo: box, m: M4(T, g[0], 3.95, g[1], ry, 5.6, 0.5, 0.45), color: d.color });
    G.add(new T.Mesh(merge(T, gp), std({ vertexColors: true, roughness: 0.55, metalness: 0.3 })));
    const signM = std({ color: 0xffffff, roughness: 0.6, map: canvasTex(T, 512, 64, (x, W, H) => { x.fillStyle = d.color; x.fillRect(0, 0, W, H); x.fillStyle = '#fff'; x.font = '800 40px "Noto Sans TC","WenQuanYi Zen Hei",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(d.name, W / 2, H / 2 + 2); }) });
    const sign = new T.Mesh(new T.PlaneGeometry(5.4, 0.66), signM); sign.material.side = T.DoubleSide; sign.position.set(g[0], 3.95, g[1]);
    // 招牌面向大道（區門外側）
    const outN = g[0] === x0 ? [-1, 0] : g[0] === x1 ? [1, 0] : g[1] === z0 ? [0, -1] : [0, 1]; sign.rotation.y = Math.atan2(outN[0], outN[1]); sign.position.x += outN[0] * 0.24; sign.position.z += outN[1] * 0.24; G.add(sign);
    // 施工告示：這區哪一批、要原樣搬進來的東西（功能與資料不重做）
    const inN = [-outN[0], -outN[1]], bx = g[0] + inN[0] * 6 + along[0] * 4, bz = g[1] + inN[1] * 6 + along[1] * 4;
    const boardM = std({ color: 0xffffff, roughness: 0.7, map: canvasTex(T, 512, 384, (x, W, H) => {
      x.fillStyle = '#f4efe4'; x.fillRect(0, 0, W, H); x.fillStyle = d.color; x.fillRect(0, 0, W, 64); x.fillStyle = '#fff'; x.font = '800 34px "Noto Sans TC","WenQuanYi Zen Hei",sans-serif'; x.fillText(d.open ? `${d.name}・${d.open} 已開放` : `${d.name}・${d.batch} 施工中`, 20, 44);
      x.fillStyle = '#1d1a24'; x.font = '600 24px "Noto Sans TC","WenQuanYi Zen Hei",sans-serif'; x.fillText(d.open ? '站點都在這裡，走近按互動就能用：' : '原樣搬進來（功能與資料不重做）：', 20, 104);
      d.moves.forEach((m, i) => x.fillText((d.open ? '✓ ' : '・') + m, 28, 142 + i * 34)); x.fillStyle = '#6b6457'; x.font = '500 20px "Noto Sans TC","WenQuanYi Zen Hei",sans-serif'; x.fillText(d.note, 20, H - 20); }) });
    const board = new T.Mesh(new T.PlaneGeometry(2.4, 1.8), boardM); board.position.set(bx, 1.5, bz); board.rotation.y = Math.atan2(outN[0], outN[1]); G.add(board);
    const back = board.clone(); back.rotation.y += Math.PI; back.position.x -= outN[0] * 0.03; back.position.z -= outN[1] * 0.03; G.add(back);   // 背面也看得到（從區內走回區門時）
    const legs = new T.InstancedMesh(new T.BoxGeometry(0.08, 1.4, 0.08), std({ color: 0x4a4f57, roughness: 0.5 }), 2);
    [-1, 1].forEach((s, i) => legs.setMatrixAt(i, M4(T, bx + Math.cos(board.rotation.y) * 1.05 * s, 0.7, bz - Math.sin(board.rotation.y) * 1.05 * s))); G.add(legs);
    // 區內路燈（四角，自發光燈頭）＋長椅（區門內兩側）
    const lampPts = [[x0 + 3, z0 + 3], [x1 - 3, z0 + 3], [x0 + 3, z1 - 3], [x1 - 3, z1 - 3]];
    const lp = new T.InstancedMesh(new T.CylinderGeometry(0.07, 0.09, 4.2, 6), std({ color: 0x3b3f45, roughness: 0.5, metalness: 0.6 }), 4), lh = new T.InstancedMesh(new T.BoxGeometry(0.4, 0.14, 0.4), opt.lampHead || std({ color: 0x2a2a2a, emissive: 0xffd9a0, emissiveIntensity: 0.3 }), 4);
    lampPts.forEach(([x, z], i) => { lp.setMatrixAt(i, M4(T, x, 2.1, z)); lh.setMatrixAt(i, M4(T, x, 4.2, z)); }); G.add(lp, lh);
    const benches = [-1, 1].flatMap(s => [5, 9].map(k => [g[0] + inN[0] * k + along[0] * 3.2 * s, g[1] + inN[1] * k + along[1] * 3.2 * s]));
    const bench = new T.InstancedMesh(new T.BoxGeometry(1.6, 0.45, 0.5), std({ color: 0x9a7650, roughness: 0.7 }), benches.length);
    benches.forEach(([x, z], i) => bench.setMatrixAt(i, M4(T, x, 0.23, z, Math.atan2(along[0], along[1])))); G.add(bench);
    // 電流步道之類的區內導覽步道（Z2 起）：一條帶狀鋪面，區域色
    // 區內分塊（Z3 起，例如 AI 園區的主館／實作教室／機電棟）：淡色地坪合成 1 個網格＋每塊一面立牌
    if (d.zones && d.zones.length) {
      const zpl = new T.PlaneGeometry(1, 1); zpl.rotateX(-Math.PI / 2);
      const zp = d.zones.map((z, i) => ({ geo: zpl, m: M4(T, (z.rect[0] + z.rect[1]) / 2, 0.022, (z.rect[2] + z.rect[3]) / 2, 0, z.rect[1] - z.rect[0], 1, z.rect[3] - z.rect[2]), color: new T.Color(d.color).lerp(new T.Color(0xffffff), 0.55 + (i % 2) * 0.15) }));
      const zm = new T.Mesh(merge(T, zp), new T.MeshLambertMaterial({ vertexColors: true })); zm.name = 'district-zones-' + d.id; zm.receiveShadow = true; G.add(zm);
      const signTex = canvasTex(T, 1024, 64 * d.zones.length, (x, W, H) => { d.zones.forEach((z, i) => { x.fillStyle = d.color; x.fillRect(0, i * 64, W, 64); x.fillStyle = '#fff'; x.font = '800 36px "Noto Sans TC","WenQuanYi Zen Hei",sans-serif'; x.fillText(z.name, 18, i * 64 + 45); }); });
      const sg = [], n = d.zones.length;
      d.zones.forEach((z, i) => { const g2 = new T.PlaneGeometry(4.2, 0.3), uv = g2.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setY(k, (n - 1 - i + uv.getY(k)) / n);
        const cxz = (z.rect[0] + z.rect[1]) / 2; sg.push({ geo: g2, m: M4(T, cxz, 2.2, z.rect[3] - 0.4, 0), color: 0xffffff }); sg.push({ geo: g2.clone(), m: M4(T, cxz, 2.2, z.rect[3] - 0.42, Math.PI), color: 0xffffff }); });
      const sm = new T.Mesh(merge(T, sg), std({ map: signTex, vertexColors: true, roughness: 0.6 })); sm.name = 'district-zone-signs-' + d.id; G.add(sm);
      const posts = new T.InstancedMesh(new T.BoxGeometry(0.08, 2.1, 0.08), std({ color: 0x4a4f57, roughness: 0.5 }), n * 2);
      d.zones.forEach((z, i) => [-1, 1].forEach((s2, k) => posts.setMatrixAt(i * 2 + k, M4(T, (z.rect[0] + z.rect[1]) / 2 + s2 * 2, 1.05, z.rect[3] - 0.41)))); G.add(posts);
    }
    const lanes = DW.lanesOf ? DW.lanesOf(d) : (d.lane ? [d.lane] : []);
    if (lanes.length) {
      const segs = []; lanes.forEach(L => { for (let i = 0; i + 1 < L.length; i++) segs.push({ a: L[i], b: L[i + 1], hw: 0.9 }); });
      const laneM = std({ color: new T.Color(d.color).lerp(new T.Color(0xffffff), 0.25), roughness: 0.6 }), lane = new T.Mesh(quadStrip(T, segs, 0.028), laneM); lane.name = 'district-lane-' + d.id; lane.receiveShadow = true; G.add(lane);
    }
    const st = buildStations(T, d); if (st) G.add(st);   // 已開放區：每站站體＋招牌（不再是空地小桌子）
    G.traverse(o => { if (o.isMesh) { o.castShadow = false; o.userData.noNav = true; } });
    return G;
  }

  /* ---------- 量：繪製次數、三角形、點光（測試與 ?perf=1 用） ---------- */
  function stats(obj) {
    let calls = 0, tris = 0, lights = 0;
    obj.traverse(o => {
      if (o.isPointLight || o.isSpotLight) lights++;
      if (!o.isMesh || !o.visible) return; calls++;
      const g = o.geometry, n = g.index ? g.index.count / 3 : g.attributes.position.count / 3; tris += n * (o.isInstancedMesh ? o.count : 1);
    });
    return { calls, tris: Math.round(tris), lights };
  }
  function build(T, opt = {}) {
    const root = new T.Group(); root.name = 'yuyu-districts';
    const world = buildWorld(T, opt); root.add(world.group);
    const D = {}; DW.DISTRICTS.forEach(d => { const far = buildFar(T, d); root.add(far); D[d.id] = { far, near: null, buildNear: () => { if (!D[d.id].near) { D[d.id].near = buildNear(T, d, { lampHead: world.lampHead }); D[d.id].near.visible = false; root.add(D[d.id].near); } return D[d.id].near; } }; });
    return { root, world, D };
  }
  const VIEW = window.YUYU_DISTRICTS_VIEW = { build, buildNear, buildFar, buildWorld, buildStations, stationsOf, stats, state: null, hidGF: null };

  /* ---------- 掛進大樓（瀏覽器） ---------- */
  const R = window.OFFICE_REALISM; if (!R) return;
  let B = null, acc = -1e9, load = null;
  function ensure() {
    const O = window.__office; if (B || !O || !O.scene || !O.FACADE) return !!B;
    const T = window.THREE, G = O.GFX || {}; B = build(T, { lite: !!G.lite || G.lvl !== 'high' }); O.scene.add(B.root);
    VIEW.state = { built: [], load: {}, root: B.root, D: B.D }; return true;
  }
  R.zone({
    id: 'districts',
    tick(t, dt, focus) {
      if (!ensure()) return;
      const O = window.__office, OW = window.OPENWORLD, b = OW && OW.active ? OW.boss : null;
      const outdoor = b ? b.fi === O.GF && O.isOutside(b.body.position) : focus == null;   // 開放世界：人在戶外才畫；鳥瞰全棟時也畫（只畫遠景）
      B.root.visible = outdoor;
      // 走遠了（離主樓外牆 32 m 以上）：1F 室內（含沙盤、櫃台、還沒搬走的戶外站）看不清楚，整層先不畫；走回來就恢復
      const fg = O.floorGroups && O.floorGroups[O.GF], farB = !!b && outdoor && DW.distRect(b.body.position.x, b.body.position.z, DW.SITE.building) > 32;
      // 注意：人（含老闆自己）也掛在這層，所以只藏「不是人」的子物件
      if (fg) {
        if (farB && !VIEW.hidGF) { const bodies = new Set(O.dolls.map(q => q.body)); VIEW.hidGF = fg.children.filter(c => c.visible && !bodies.has(c) && !c.userData.district); VIEW.hidGF.forEach(c => (c.visible = false)); }
        else if (!farB && VIEW.hidGF) { VIEW.hidGF.forEach(c => (c.visible = true)); VIEW.hidGF = null; }
      }
      // 沙盤有自己的 LOD（只在狀態改變時開關）：走遠時每格關掉；走回來照沙盤 LOD 的狀態還原
      if (O.SAND && O.SAND.group) { if (VIEW.hidGF) { O.SAND.group.visible = false; VIEW.sandForced = true; } else if (VIEW.sandForced) { O.SAND.group.visible = !(R.sandLod && R.sandLod.hidden); VIEW.sandForced = false; } }
      // 搬進各區的設備（掛在 1F 群組下、userData.district）：只有人在戶外、那區是近景時才畫
      if (fg && (!VIEW.dgs || !VIEW.dgs.length)) VIEW.dgs = fg.children.filter(c => c.userData && c.userData.district);
      if (VIEW.dgs && !outdoor) VIEW.dgs.forEach(c => (c.visible = false));
      B.world.lampHead.emissiveIntensity = 0.25 + (O.ENV ? O.ENV.night : 0) * 2.4;
      const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now(); if (nowMs - acc < 250) return; acc = nowMs;   // 用牆上時間節流（幀很慢時 dt 會被夾住）
      // 1F 室內藏起來時，1F 上離老闆 30 m 外的人也先不畫（每 0.25 秒檢查；換樓層、走近、走回大樓就恢復）
      if (b) O.dolls.forEach(d => { if (d === b) return; const cull = !!VIEW.hidGF && d.fi === O.GF && (d.body.position.x - b.body.position.x) ** 2 + (d.body.position.z - b.body.position.z) ** 2 > 900;
        if (cull && !d.distCull) { d.distCull = true; d.body.visible = false; } else if (!cull && d.distCull) { d.distCull = false; d.body.visible = true; } });
      const p = b ? b.body.position : { x: 0, z: 200 };
      load = DW.loadStep(load, p, { indoor: !outdoor || !b });
      DW.DISTRICTS.forEach(d => {
        const st = load[d.id], E = B.D[d.id];
        if (st === 'near') { E.buildNear().visible = true; E.far.visible = false; if (!VIEW.state.built.includes(d.id)) VIEW.state.built.push(d.id); }
        else { if (E.near) E.near.visible = false; E.far.visible = true; }
      });
      // 區內每件設備再按距離開關（手機 24 m、桌機 45 m）：機櫃拆解站這類零件多的，站在大樓門口不必畫
      const lite = !!(O.GFX && (O.GFX.lite || O.GFX.lvl !== 'high')), R2 = (lite ? 24 : 45) ** 2;
      if (VIEW.dgs) VIEW.dgs.forEach(c => { const on = outdoor && load[c.userData.district] === 'near'; c.visible = on;
        if (on) c.children.forEach(it => { const dx = it.position.x - p.x, dz = it.position.z - p.z; it.visible = dx * dx + dz * dz < R2; }); });
      VIEW.state.load = { ...load };
    },
  });
})();
