/* 餘裕之境：大樓外殼＋周邊環境（照 Quan 2026-11-10 給的 EX01／ENV01 建模底稿）
 * 資料在 yuyu/facade-data.js（OBJ 原文，由 tools/yuyu/build-facade.mjs 打包）。
 * 座標換算：OBJ 是公尺、X 東、Y 北、Z 上、原點在大樓西南角，大樓 32×24。
 * 辦公室場景的大樓佔 x −17～17、z −11～11，一樓地板 y=0，鏡頭從東南方（+x、+z）看。
 * 所以 南→+z、東→+x；水平依大樓寬深縮放，垂直放大 SV 倍讓 Q 版室內放得下。
 * 介面：window.OFFICE_FACADE.build(ctx) → { group, env, building, setFloorGlow(i,k), setNight(k), tick() }
 */
(function () {
'use strict';
const SV = 1.2;                                   // 垂直放大倍率（office3d.js 的外觀樓高也用這個）
const LEVELS = [0, 4.8, 9, 13.2, 17.4, 21.6, 25.8, 30, 34.2];
window.YUYU_LEVELS = LEVELS.map(z => z * SV);    // 1F…8F 地板與屋頂高度，給 office3d.js 排樓層

function parseOBJ(text) {
  const V = [], parts = new Map(); let name = '', mtl = '';
  const lines = text.split('\n');
  for (const l of lines) {
    const c = l.charCodeAt(0);
    if (c === 118) { const a = l.split(' '); V.push(+a[1], +a[2], +a[3]); }           // v
    else if (c === 111) name = l.slice(2);                                            // o
    else if (c === 117) mtl = l.slice(7);                                             // usemtl
    else if (c === 102) {                                                            // f（四邊形以上切三角）
      const ids = l.split(' ').slice(1).map(s => parseInt(s, 10) - 1);
      const key = name + '\u0000' + mtl; if (!parts.has(key)) parts.set(key, { name, mtl, tris: [] });
      const t = parts.get(key).tris; for (let i = 1; i < ids.length - 1; i++) t.push(ids[0], ids[i], ids[i + 1]);
    }
  }
  return { V, parts: [...parts.values()] };
}

function build(ctx) {
  const T = ctx.THREE, W = ctx.W || 34, D = ctx.D || 22;
  const sx = W / 32, sz = D / 24;
  const map = (V, i, out, o) => { out[o] = (V[i] - 16) * sx; out[o + 1] = V[i + 2] * SV; out[o + 2] = -(V[i + 1] - 12) * sz; };

  // ---------- 材質：深灰框架、暖金銅格柵、微暖玻璃、石材基座、屋頂植栽與光電 ----------
  const std = (c, r = 0.8, m = 0, extra) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: m, side: T.DoubleSide }, extra || {}));
  const solarTex = (() => { const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128; const x = cv.getContext('2d'); x.fillStyle = '#1f3f7a'; x.fillRect(0, 0, 128, 128); x.strokeStyle = '#9db8e8'; x.lineWidth = 2; for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32, 128); x.stroke(); x.beginPath(); x.moveTo(0, i * 32); x.lineTo(128, i * 32); x.stroke(); } const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; return t; })();
  const M = {
    frame: std(0x3b403d, 0.62, 0.15), bronze: std(0xc08a45, 0.38, 0.55), stone: std(0x9a9d94, 0.92),
    solar: std(0xffffff, 0.3, 0.35, { map: solarTex }), foliage: std(0x6f9a5a, 0.95),
    env_asphalt: std(0x575d5c, 0.95), env_paving: std(0xd6d2c4, 0.9), env_soil: std(0x8fae78, 1), env_foliage: std(0x6c9a58, 0.94),
    env_wood: std(0xb28a58, 0.8), env_metal: std(0x3a4840, 0.55, 0.55), env_bronze: std(0xb08a50, 0.45, 0.6), env_stone: std(0x9aa294, 0.9),
    env_white: std(0xf2efe6, 0.8), env_trunk: std(0x755941, 1), env_car: std(0x6f8389, 0.35, 0.3),
    env_lamp_glass: std(0xfff1cf, 0.3, 0, { emissive: 0xffd9a0, emissiveIntensity: 0.2 }),
  };
  // 玻璃每層一個材質：晚上有人在的樓層，窗子發暖光
  const glassMats = LEVELS.slice(0, 8).map(() => new T.MeshPhysicalMaterial({ color: 0xf6ead2, roughness: 0.08, metalness: 0, transparent: true, opacity: 0.26, depthWrite: false, emissive: 0xffc77a, emissiveIntensity: 0 }));

  const group = new T.Group(), building = new T.Group(), env = new T.Group();
  group.add(env, building); group.name = 'yuyu-facade';
  const signBox = { x0: 0, x1: 0, y1: 0, z: 0 };

  function addOBJ(text, parent, isBuilding) {
    const { V, parts } = parseOBJ(text);
    const buckets = new Map();   // 同材質合併成一個網格，省繪製次數
    for (const p of parts) {
      let mat = M[p.mtl] || M.frame, key = p.mtl;
      if (p.mtl === 'glass') { const fl = +(p.name.split('_')[2] || 0); mat = glassMats[Math.min(7, fl)]; key = 'glass' + fl; }
      if (isBuilding && p.name === 'entrance_sign_wall') {
        let x0 = 1e9, x1 = -1e9, y1 = -1e9, z = -1e9; const o = [0, 0, 0];
        p.tris.forEach(i => { map(V, i * 3, o, 0); x0 = Math.min(x0, o[0]); x1 = Math.max(x1, o[0]); y1 = Math.max(y1, o[1]); z = Math.max(z, o[2]); });
        Object.assign(signBox, { x0, x1, y1, z });
      }
      if (!buckets.has(key)) buckets.set(key, { mat, pos: [] });
      const b = buckets.get(key), o = [0, 0, 0];
      for (const i of p.tris) { map(V, i * 3, o, 0); b.pos.push(o[0], o[1], o[2]); }
    }
    for (const [key, b] of buckets) {
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(b.pos, 3));
      const a = g.attributes.position.array; g.computeVertexNormals();   // (X,Y,Z)→(X,Z,−Y) 是旋轉，面的繞向不變
      if (b.mat.map) {   // 太陽能板：用俯視座標當貼圖座標
        const uv = new Float32Array(a.length / 3 * 2); for (let i = 0, j = 0; i < a.length; i += 3, j += 2) { uv[j] = a[i] / 3; uv[j + 1] = a[i + 2] / 3; } g.setAttribute('uv', new T.BufferAttribute(uv, 2));
        b.mat.map.wrapS = b.mat.map.wrapT = T.RepeatWrapping;
      }
      const m = new T.Mesh(g, b.mat); m.name = key;
      const glass = key.startsWith('glass');
      m.castShadow = !glass && key !== 'env_asphalt' && key !== 'env_paving' && key !== 'env_soil'; m.receiveShadow = !glass;
      if (glass) m.renderOrder = 4;
      parent.add(m);
    }
  }
  addOBJ(window.YUYU_OBJ.env, env, false);
  addOBJ(window.YUYU_OBJ.exterior, building, true);

  // 入口招牌：在石牆上掛「餘裕之境」
  if (signBox.x1 > signBox.x0) {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const x = cv.getContext('2d');
    x.fillStyle = '#4a4f4b'; x.fillRect(0, 0, 512, 256); x.fillStyle = '#e9c98f'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = '700 104px "Noto Serif TC","Songti TC",serif'; x.fillText('餘裕之境', 256, 112); x.font = '600 34px sans-serif'; x.fillText('YUYU OFFICE', 256, 196);
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
    const w = signBox.x1 - signBox.x0 - 0.3, sign = new T.Mesh(new T.PlaneGeometry(w, w / 2), new T.MeshStandardMaterial({ map: tex, roughness: 0.6, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.15 }));
    sign.position.set((signBox.x0 + signBox.x1) / 2, signBox.y1 * 0.62, signBox.z + 0.02); building.add(sign);
  }

  return {
    group, env, building,
    setFloorGlow(i, k) { const m = glassMats[i]; if (m) m.userData.k = k; },
    setNight(n) {
      glassMats.forEach(m => { m.emissiveIntensity = n * 0.55 * (m.userData.k ?? 0.3); m.opacity = 0.26 + n * 0.14; });
      M.env_lamp_glass.emissiveIntensity = 0.2 + n * 2.2;
    },
    tick() {},
  };
}
window.OFFICE_FACADE = { build, SV, LEVELS };
})();
