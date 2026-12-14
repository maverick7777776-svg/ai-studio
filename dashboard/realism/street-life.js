/* 外觀 庭園街道寫實化（2026-12-01 晚，每日排程）：路面老化與雨天積水反光、標線磨損、人孔蓋與集水格柵、
 *   停止線與機車停等區、機車停車格與停放的機車、行道樹（小葉欖仁）樹穴護框與透水磚、公車候車亭
 *
 * 現實依據（2026-12-01 查）：
 * - 機車停車格：白線劃設，每格寬約 1–1.5 m、長 1.8–2 m（道路交通標誌標線號誌設置規則；北市曾縮到 0.7 m 被要求回復 1 m 以上）。
 * - 機車停等區：停止線前方的白色長方形框，縱深 2.5–6 m、線寬 20 cm；汽車停在後面的停止線。
 * - 高雄市「人手孔蓋下地」：路面上的人孔大多埋到路面下，只留部分雨污水人孔（約每 50 m 一處）；
 *   孔蓋周圍切割修補至少 20 cm，所以孔蓋外圍會有一圈方形、顏色較新的瀝青補丁。孔蓋直徑常見 600／750 mm。
 * - 側溝集水口在路緣邊，鑄鐵格柵；人行道上的電力、電信手孔是小方蓋。
 * - 高雄常見行道樹小葉欖仁：主幹直、枝條一層一層水平輪生，像寶塔；種在人行道靠車道側的樹穴裡，鋪鑄鐵護框，周邊是透水磚。
 * - 路面：輪跡帶被磨得較深較亮、車道中央有滴油痕、挖補後的方形補丁、填縫的黑色裂縫線；下雨時輪跡凹處與路緣邊先積水，水面會反射天空。
 * 做法：路面與標線只改著色器（不加網格）；新東西合成 6 個網格（道具一個頂點色材質、樹葉一組實例、孔蓋圖集、透水磚、玻璃、燈箱），
 *   不加即時光源。只動 OFFICE_FACADE 已有的材質與群組，外觀檔 office3d-facade.js 不改。
 */
(function () {
  'use strict';
  const R = window.OFFICE_REALISM; if (!R) return;
  const T = window.THREE;
  let done = false, wet = 0;
  const U = { uWet: { value: 0 }, uSkyH: { value: new T.Color(0.86, 0.88, 0.88) }, uSkyZ: { value: new T.Color(0.48, 0.62, 0.8) } };
  const NOISE = `
    float slHash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float slNoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
      return mix(mix(slHash(i), slHash(i + vec2(1, 0)), f.x), mix(slHash(i + vec2(0, 1)), slHash(i + vec2(1, 1)), f.x), f.y); }
    float slTrack(vec3 o){ float ly = o.y < -14. ? -17. : -11.; float dy = abs(abs(o.y - ly) - .85); return exp(-dy * dy / .07) * step(o.y, -8.); }`;
  const VERT = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSlO; varying vec3 vSlW;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvSlO = position; vSlW = (modelMatrix * vec4(transformed, 1.)).xyz;');
  };
  // 路面積水反光：輪跡、路緣邊、補丁先積水；積水處粗糙度降到很低，依菲涅耳映出天空（陰天灰、晚上暗，讓燈的倒影浮出來）
  const PUDDLE_LIGHT = `
    { vec3 V = normalize(cameraPosition - vSlW); vec3 Rr = reflect(-V, vec3(0., 1., 0.));
      float F = .04 + .96 * pow(1. - clamp(V.y, 0., 1.), 5.);
      vec3 sky = mix(uSkyH, uSkyZ, smoothstep(0., .6, Rr.y));
      outgoingLight = mix(outgoingLight, sky, slPud * clamp(F * 1.5 + .18, 0., .88)); }`;
  function asphaltPatch(m) {
    const prev = m.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => {
      if (prev) prev(sh, r);
      Object.assign(sh.uniforms, U); VERT(sh);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vSlO; varying vec3 vSlW; uniform float uWet; uniform vec3 uSkyH, uSkyZ;' + NOISE)
        .replace('#include <map_fragment>', `#include <map_fragment>
        float slPud = 0.;
        { vec2 p = vSlO.xy; float road = step(vSlO.y, -8.);
          float ly = vSlO.y < -14. ? -17. : -11.;
          float track = slTrack(vSlO);                                                              // 輪跡帶：磨得較深
          float oil = exp(-pow(vSlO.y - ly, 2.) / .05) * road * smoothstep(.55, .85, slNoise(p * vec2(.6, 3.)));   // 車道中央滴油
          vec2 cs = vec2(3.6, 2.3), cell = floor(p / cs), f = fract(p / cs);
          float pw = .2 + .35 * slHash(cell + 3.);
          float pe = min(min(f.x - .1, .1 + pw - f.x) * cs.x, min(f.y - .18, .78 - f.y) * cs.y);
          float patchm = road * step(.95, slHash(cell + 7.)) * smoothstep(0., .03, pe);
          float seam = road * step(.95, slHash(cell + 7.)) * (1. - smoothstep(.0, .025, abs(pe)));   // 補丁四周的封縫   // 挖補後的新瀝青
          float n1 = slNoise(p * .42 + 11.), crack = (1. - smoothstep(0., .009, abs(n1 - .5))) * smoothstep(.68, .85, slNoise(p * .11 + 4.)) * (.5 + .5 * slNoise(p * 3.));   // 填縫裂縫
          float grime = .05 * slNoise(p * .7) + .03 * slNoise(p * 4.);
          diffuseColor.rgb *= 1. - track * .11 - oil * .14 - grime;
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * .8 * (.94 + .12 * slNoise(p * 9.)), patchm);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.06), seam * .7);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.06, .06, .065), crack * .6);
          float gut = road * (exp(-pow(vSlO.y + 8.3, 2.) / .05) + exp(-pow(vSlO.y + 19.7, 2.) / .05));
          slPud = smoothstep(.62, .74, slNoise(p * .33) * .85 + track * .22 + gut * .45 + patchm * .08 + crack * .1) * uWet;
          diffuseColor.rgb *= 1. - .3 * slPud; }`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .05, slPud);')
        .replace('#include <opaque_fragment>', PUDDLE_LIGHT + '\n#include <opaque_fragment>');
    };
    m.customProgramCacheKey = () => 'sl-asphalt'; m.needsUpdate = true;
  }
  // 標線磨損：輪子壓過的地方磨掉露出瀝青，其他地方細碎剝落；下雨時標線也會反光
  function paintPatch(m) {
    const prev = m.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => {
      if (prev) prev(sh, r);
      Object.assign(sh.uniforms, U); VERT(sh);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vSlO; varying vec3 vSlW; uniform float uWet; uniform vec3 uSkyH, uSkyZ;' + NOISE)
        .replace('#include <color_fragment>', `#include <color_fragment>
        float slPud = 0.;
        { vec2 p = vSlO.xy; float road = step(vSlO.y, -7.9);
          float wear = road * (slTrack(vSlO) * .75 + .18) * smoothstep(.3, .78, slNoise(p * vec2(2.6, 5.)) * .7 + slNoise(p * 14.) * .3);
          wear += road * step(.93, slNoise(p * 22.)) * .5;                                              // 細碎剝落
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.30, .32, .315), clamp(wear, 0., .9));
          diffuseColor.rgb *= .94 + .06 * slNoise(p * 3.);
          slPud = uWet * .45 * road; }`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .12, slPud);')
        .replace('#include <opaque_fragment>', PUDDLE_LIGHT + '\n#include <opaque_fragment>');
    };
    m.customProgramCacheKey = () => 'sl-paint'; m.needsUpdate = true;
  }

  /* ---------- 幾何：全部用大樓公尺座標（X 東、Y 北、Z 上），最後依材質合併 ---------- */
  const parts = { props: [], atlas: [], pave: [], glass: [], glow: [], line: [] };
  const C = new T.Color(), M4 = new T.Matrix4(), Q = new T.Quaternion(), V1 = new T.Vector3(), V2 = new T.Vector3(), UP = new T.Vector3(0, 1, 0);
  function push(key, g, mat, col) {
    g = g.index ? g.toNonIndexed() : g; if (mat) g.applyMatrix4(mat);
    if (col != null) { C.set(col); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = C.r; a[i * 3 + 1] = C.g; a[i * 3 + 2] = C.b; } g.setAttribute('color', new T.BufferAttribute(a, 3)); }
    parts[key].push(g);
  }
  const boxG = (x0, x1, y0, y1, z0, z1) => { const g = new T.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return g; };
  const box = (col, x0, x1, y0, y1, z0, z1, mat, key = 'props') => push(key, boxG(x0, x1, y0, y1, z0, z1), mat, col);
  function cyl(col, x, y, z0, z1, r0, r1, seg, mat) { const g = new T.CylinderGeometry(r1, r0, z1 - z0, seg); g.rotateX(Math.PI / 2); g.translate(x, y, (z0 + z1) / 2); push('props', g, mat, col); }
  function rod(col, a, b, r0, r1, seg = 6) {   // a→b 的錐管（樹幹、樹枝、支柱）
    V1.copy(b).sub(a); const L = V1.length(); const g = new T.CylinderGeometry(r1, r0, L, seg, 1, true);
    g.translate(0, L / 2, 0); Q.setFromUnitVectors(UP, V1.normalize()); M4.makeRotationFromQuaternion(Q).setPosition(a); push('props', g, M4.clone(), col);
  }
  // 平貼：x0..x1, y0..y1 高度 z，uv 指到圖集第 cell 格（四格橫排）；rot=1 時 uv 轉 90°
  function decal(key, x0, x1, y0, y1, z, cell, uvRep) {
    const g = new T.PlaneGeometry(x1 - x0, y1 - y0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, z);
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      if (cell != null) uv.setX(i, (cell + uv.getX(i)) / 4);
      else { uv.setXY(i, (x0 + uv.getX(i) * (x1 - x0)) / uvRep, (y0 + uv.getY(i) * (y1 - y0)) / uvRep); }
    }
    push(key, g, null, null);
  }

  /* ---------- 程式畫的貼圖 ---------- */
  function rng(seed) { return () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function canvasTex(w, h, draw, aniso) {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
    const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = aniso; return t;
  }
  // 圖集四格：0 污水人孔（含方形補丁）、1 人行道手孔方蓋、2 路緣集水格柵、3 樹穴鑄鐵護框
  function atlasTex(aniso) {
    return canvasTex(1024, 256, (x) => {
      const r = rng(77), S = 256;
      const iron = (cx, cy, rad) => { const g = x.createRadialGradient(cx - rad * .3, cy - rad * .3, rad * .1, cx, cy, rad); g.addColorStop(0, '#5b5650'); g.addColorStop(1, '#3d3934'); return g; };
      // 0：方形新瀝青補丁＋圓形孔蓋（直徑 0.75／補丁 1.25 m）
      x.fillStyle = '#4a4e4d'; x.fillRect(0, 0, S, S);
      for (let i = 0; i < 2600; i++) { const v = 50 + r() * 70 | 0; x.fillStyle = `rgba(${v},${v},${v},.55)`; x.fillRect(r() * S, r() * S, 1.5, 1.5); }
      x.strokeStyle = 'rgba(20,20,20,.7)'; x.lineWidth = 2; x.strokeRect(2, 2, S - 4, S - 4);
      const c = S / 2, rad = S * 0.3;
      x.fillStyle = '#2c2a27'; x.beginPath(); x.arc(c, c, rad + 7, 0, 7); x.fill();                // 框座
      x.fillStyle = iron(c, c, rad); x.beginPath(); x.arc(c, c, rad, 0, 7); x.fill();
      x.strokeStyle = 'rgba(25,22,20,.8)'; x.lineWidth = 2;
      for (let k = 1; k <= 3; k++) { x.beginPath(); x.arc(c, c, rad * k / 3.4, 0, 7); x.stroke(); }
      for (let a = 0; a < 16; a++) { const t = a / 16 * Math.PI * 2; x.beginPath(); x.moveTo(c + Math.cos(t) * rad * .3, c + Math.sin(t) * rad * .3); x.lineTo(c + Math.cos(t) * rad * .95, c + Math.sin(t) * rad * .95); x.stroke(); }
      x.fillStyle = '#4c4842'; x.fillRect(c - 34, c - 15, 68, 30); x.fillStyle = '#25221f'; x.font = 'bold 22px "Noto Sans TC","PingFang TC",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('污水', c, c + 1);
      x.fillStyle = 'rgba(160,150,135,.35)'; x.beginPath(); x.arc(c + 18, c - 30, 26, 0, 7); x.fill();     // 車輪磨亮的一塊
      // 1：手孔方蓋（混凝土框＋鑄鐵花紋蓋）
      x.save(); x.translate(S, 0);
      x.fillStyle = '#9c9a92'; x.fillRect(0, 0, S, S); x.fillStyle = iron(c, c, S * .5); x.fillRect(22, 22, S - 44, S - 44);
      x.strokeStyle = 'rgba(30,28,25,.75)'; x.lineWidth = 3; for (let i = 34; i < S - 34; i += 16) { x.beginPath(); x.moveTo(i, 30); x.lineTo(i + 12, S - 30); x.stroke(); }
      x.fillStyle = '#4c4842'; x.fillRect(c - 36, c - 16, 72, 32); x.fillStyle = '#25221f'; x.font = 'bold 22px "Noto Sans TC",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('電信', c, c + 1);
      x.restore();
      // 2：路緣集水格柵（鑄鐵長條縫，縫裡黑）
      x.save(); x.translate(S * 2, 0);
      x.fillStyle = '#3c3935'; x.fillRect(0, 0, S, S); x.fillStyle = '#0d0c0b';
      for (let i = 14; i < S - 14; i += 20) x.fillRect(i, 18, 9, S - 36);
      x.fillStyle = 'rgba(120,110,95,.25)'; for (let i = 0; i < 300; i++) x.fillRect(r() * S, r() * S, 2, 2);
      x.restore();
      // 3：樹穴鑄鐵護框（1.2 m 方，中間 0.5 m 圓孔看得到土和落葉，放射長孔）
      x.save(); x.translate(S * 3, 0);
      x.fillStyle = '#433f39'; x.fillRect(0, 0, S, S);
      x.strokeStyle = '#1a1612'; x.lineWidth = 7; x.lineCap = 'round';
      for (let ring = 0; ring < 3; ring++) { const r0 = 62 + ring * 21, r1 = r0 + 13, n = 18 + ring * 8; for (let a = 0; a < n; a++) { const t = a / n * Math.PI * 2 + ring * .1; x.beginPath(); x.moveTo(c + Math.cos(t) * r0, c + Math.sin(t) * r0); x.lineTo(c + Math.cos(t) * r1, c + Math.sin(t) * r1); x.stroke(); } }
      x.strokeStyle = 'rgba(15,12,10,.9)'; x.lineWidth = 3; x.beginPath(); x.moveTo(c, 0); x.lineTo(c, S); x.moveTo(0, c); x.lineTo(S, c); x.stroke();   // 兩片拼合縫
      x.fillStyle = '#3a2c20'; x.beginPath(); x.arc(c, c, 52, 0, 7); x.fill();
      for (let i = 0; i < 90; i++) { const a = r() * 7, d = r() * 50; x.fillStyle = ['#7a6a3a', '#5d4a2a', '#8a8048', '#4a3a24'][r() * 4 | 0]; x.fillRect(c + Math.cos(a) * d, c + Math.sin(a) * d, 4, 2.5); }   // 落葉、樹皮屑
      x.strokeStyle = '#2a2622'; x.lineWidth = 6; x.strokeRect(3, 3, S - 6, S - 6);
      x.restore();
    }, aniso);
  }
  // 透水磚：20×10 cm 人字／丁字交錯，縫寬，縫裡填碎石
  function paveTex(aniso) {
    const t = canvasTex(512, 512, (x, w, h) => {
      const r = rng(31); x.fillStyle = '#6d675d'; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 5000; i++) { const v = 70 + r() * 70 | 0; x.fillStyle = `rgba(${v},${v - 4},${v - 10},.8)`; x.fillRect(r() * w, r() * h, 2, 2); }
      const u = w / 5;   // 一張貼圖 1 m：每塊 0.2×0.1
      for (let row = 0; row < 10; row++) for (let col = 0; col < 6; col++) {
        const off = row % 2 ? u / 2 : 0, x0 = col * u - off + 2, y0 = row * u / 2 + 2, bw = u - 4, bh = u / 2 - 4;
        const tone = ['#a79f91', '#9b9385', '#b1a898', '#8f887b', '#a29a8a'][r() * 5 | 0];
        x.fillStyle = tone; x.fillRect(x0, y0, bw, bh);
        for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(${r() < .5 ? '60,55,48' : '200,195,185'},.25)`; x.fillRect(x0 + r() * bw, y0 + r() * bh, 1.6, 1.6); }   // 透水磚多孔的表面
        x.fillStyle = 'rgba(0,0,0,.12)'; x.fillRect(x0, y0 + bh - 2, bw, 2);
      }
    }, aniso);
    t.wrapS = t.wrapT = T.RepeatWrapping; return t;
  }

  /* ---------- 街道物件 ---------- */
  const ROAD = -0.12, PAINT = -0.109;
  const STREET_TREES = [[-13.5, -7.0], [-6.5, -7.0], [44.5, -7.0]];
  const SHELTER = { x0: 2.0, x1: 5.6 };
  function buildStreet() {
    // 人孔：高雄大多下地，這段路只留兩個污水人孔（相隔約 37 m）；人行道兩個電信手孔
    [[-6, -11.2], [31, -16.6]].forEach(([X, Y]) => decal('atlas', X - 0.625, X + 0.625, Y - 0.625, Y + 0.625, ROAD + 0.006, 0));
    [[-11, -5.6], [37.2 + 4.8, -5.6]].forEach(([X, Y]) => decal('atlas', X - 0.35, X + 0.35, Y - 0.25, Y + 0.25, 0.006, 1));
    // 路緣集水格柵（側溝入水口）：北側路緣邊每 16 m 左右一個
    [-11.5, 4.5, 29, 45].forEach(X => decal('atlas', X - 0.5, X + 0.5, -8.42, -8.02, ROAD + 0.005, 2));
    // 停止線（線寬 40 cm）＋機車停等區（縱深 4.4 m、框線寬 20 cm）
    const line = (x0, x1, y0, y1) => box(null, x0, x1, y0, y1, ROAD, PAINT, null, 'line');
    line(7.6, 8.0, -19.8, -14.15); line(8.0, 12.4, -14.35, -14.15); line(8.0, 12.4, -19.8, -19.6); line(12.2, 12.4, -19.6, -14.35);   // 往東車道
    line(24.0, 24.4, -13.85, -8.2); line(19.6, 24.0, -8.4, -8.2); line(19.6, 24.0, -13.85, -13.65); line(19.6, 19.8, -13.65, -8.4);  // 往西車道
    // 機車停車格：北側路邊 X26–33.2，六格，每格 1.2×2.0 m，線寬 10 cm
    for (let k = 0; k <= 6; k++) line(26 + k * 1.2 - 0.05, 26 + k * 1.2 + 0.05, -10.0, -8.05);
    line(26 - 0.05, 33.25, -10.05, -9.95);
    // 紅線（禁止臨時停車）：斑馬線兩側與公車站前的路緣頂面與立面
    const red = 0xb2332b;
    [[7.0, 13], [19, 25.5], [0.4, 7.0]].forEach(([a, b]) => { box(red, a, b, -8.0, -7.95, ROAD + 0.02, 0.035); box(red, a, b, -7.96, -7.82, 0.03, 0.036); });
    // 停放的機車（車頭朝人行道、車尾朝車道；四格有車）
    const cols = [0xe9e8e2, 0x8d9396, 0x3b3f44, 0xa63a32, 0x5f7f8f, 0x1d1f22, 0x9fc7b8];
    [0, 1, 3, 5].forEach((k, i) => scooter(26.6 + k * 1.2 + (i % 2 ? 0.06 : -0.05), -9.05, Math.PI / 2 + (i - 1.5) * 0.05, cols[(i * 3 + 1) % cols.length]));
    // 行道樹：樹穴＋鑄鐵護框＋小葉欖仁
    STREET_TREES.forEach(([X, Y], i) => { decal('atlas', X - 0.6, X + 0.6, Y - 0.6, Y + 0.6, 0.008, 3); terminalia(X, Y, 500 + i * 17); });
    // 透水磚帶：靠車道側 1.5 m（設施帶），避開斑馬線坡口與服務車道口
    [[-16, 13], [19, 33.75], [40.25, 48]].forEach(([a, b]) => decal('pave', a, b, -7.8, -6.3, 0.004, null, 1));
    // 候車亭
    busShelter();
  }
  function scooter(X, Y, rot, col) {
    const Mx = new T.Matrix4().makeRotationZ(rot).premultiply(new T.Matrix4().makeTranslation(X, Y, ROAD));
    const add = (c, x0, x1, y0, y1, z0, z1) => push('props', boxG(x0, x1, y0, y1, z0, z1), Mx, c);
    const wheel = (x) => { const g = new T.CylinderGeometry(0.22, 0.22, 0.11, 14); g.translate(x, 0, 0.22); push('props', g, Mx, 0x1b1b1c); const h = new T.CylinderGeometry(0.11, 0.11, 0.12, 10); h.translate(x, 0, 0.22); push('props', h, Mx, 0x8a8c8e); };
    wheel(0.62); wheel(-0.6);
    add(0x2a2b2d, -0.28, 0.32, -0.19, 0.19, 0.24, 0.32);         // 踏板
    add(col, -0.82, -0.12, -0.21, 0.21, 0.3, 0.66);               // 後車身（座墊下置物箱）
    add(0x222324, -0.76, 0.04, -0.17, 0.17, 0.66, 0.75);          // 座墊
    add(col, 0.3, 0.5, -0.23, 0.23, 0.28, 0.95);                  // 前擋板
    add(col, 0.45, 0.82, -0.1, 0.1, 0.36, 0.44);                  // 前土除
    add(0x2a2b2d, 0.42, 0.52, -0.36, 0.36, 0.98, 1.04);           // 把手
    add(0xf4f1e6, 0.5, 0.56, -0.08, 0.08, 0.86, 0.94);            // 頭燈
    add(0xb2261e, -0.86, -0.82, -0.12, 0.12, 0.52, 0.58);         // 尾燈
    add(0x6d6f72, -0.92, -0.7, -0.14, 0.14, 0.75, 0.78);          // 後扶手架
    add(0xd9d6c8, -0.9, -0.84, -0.09, 0.09, 0.38, 0.47);          // 車牌
    rod(0x2a2b2d, new T.Vector3(0.42, 0, 0.3).applyMatrix4(Mx), new T.Vector3(0.47, 0, 1.0).applyMatrix4(Mx), 0.03, 0.03);
    [-0.25, 0.25].forEach(s => rod(0x2a2b2d, new T.Vector3(0.47, s, 1.03).applyMatrix4(Mx), new T.Vector3(0.44, s * 1.1, 1.2).applyMatrix4(Mx), 0.008, 0.008, 4));   // 後照鏡桿
    [-0.27, 0.27].forEach(s => add(0x1f2022, 0.42, 0.45, s - 0.05, s + 0.05, 1.18, 1.24));
  }
  // 小葉欖仁：直立主幹，枝條 5–6 層水平輪生，越上層越短，葉簇扁平成一片片「層雲」
  const leaves = [];
  function terminalia(X, Y, seed) {
    const r = rng(seed), H = 7.4 + r() * 0.8, tiers = 5, base = 2.6;
    rod(0x6f655a, new T.Vector3(X, Y, 0), new T.Vector3(X, Y, H * 0.62), 0.15, 0.09, 9);
    rod(0x6f655a, new T.Vector3(X, Y, H * 0.62), new T.Vector3(X + (r() - .5) * .1, Y + (r() - .5) * .1, H), 0.09, 0.03, 7);
    for (let t = 0; t < tiers; t++) {
      const z = base + t * (H - base - 0.4) / (tiers - 1), L = 2.9 * (1 - t / tiers * 0.55) * (0.9 + r() * 0.2), nb = 6;
      for (let b = 0; b < nb; b++) {
        const a = b / nb * Math.PI * 2 + t * 0.55 + r() * 0.3, ca = Math.cos(a), sa = Math.sin(a);
        const end = new T.Vector3(X + ca * L, Y + sa * L, z + 0.15 + r() * 0.15);
        rod(0x766b5e, new T.Vector3(X, Y, z), end, 0.045 * (1 - t / tiers * 0.5), 0.012, 5);
        const n = 5 + (L > 1.8 ? 3 : 0);
        for (let k = 0; k < n; k++) {
          const u = 0.3 + 0.75 * (k + r() * 0.5) / n, s = (0.3 + r() * 0.14) * (1 - t * 0.05);
          leaves.push([X + ca * L * u + (r() - .5) * .5, Y + sa * L * u + (r() - .5) * .5, z + 0.12 + r() * 0.1 + u * 0.1, s, r()]);   // 每層葉片薄薄一片，末端微微翹
        }
      }
    }
    leaves.push([X, Y, H - 0.1, 0.5, r()]);
  }
  function busShelter() {
    const { x0, x1 } = SHELTER, yb = -5.25, yf = -6.75, H = 2.55, steel = 0x3b4043, roofC = 0xd5d6d0;
    [[x0 + 0.1, yb], [x1 - 0.1, yb]].forEach(([x, y]) => box(steel, x - 0.05, x + 0.05, y - 0.05, y + 0.05, 0, H));   // 後柱
    [x0 + 0.1, x1 - 0.1].forEach(x => rod(steel, new T.Vector3(x, yb, H - 0.25), new T.Vector3(x, yf - 0.4, H + 0.06), 0.035, 0.035, 6));   // 懸臂
    box(roofC, x0 - 0.05, x1 + 0.05, yf - 0.5, yb + 0.15, H, H + 0.08);                          // 屋頂
    box(0x2f3437, x0 - 0.05, x1 + 0.05, yf - 0.52, yf - 0.46, H - 0.12, H + 0.08);              // 前緣封板
    box(0x2f3437, x0, x1, yb - 0.03, yb + 0.03, 0.12, 0.2);                                     // 玻璃底框
    box(0x2f3437, x0, x1, yb - 0.03, yb + 0.03, H - 0.14, H - 0.06);
    push('glass', boxG(x0 + 0.15, x1 - 0.15, yb - 0.012, yb + 0.012, 0.2, H - 0.14), null, null);
    // 座椅：不鏽鋼條＋三支腳
    box(0x9aa1a4, x0 + 0.5, x0 + 2.4, yb - 0.5, yb - 0.12, 0.44, 0.47);
    [x0 + 0.6, x0 + 1.45, x0 + 2.3].forEach(x => box(steel, x - 0.03, x + 0.03, yb - 0.3, yb - 0.24, 0, 0.44));
    // 側邊燈箱廣告（晚上亮）
    box(0x2f3437, x1 - 0.16, x1 - 0.02, yf + 0.2, yb - 0.08, 0.1, 2.25);
    push('glow', boxG(x1 - 0.17, x1 - 0.01, yf + 0.3, yb - 0.18, 0.25, 2.12), null, null);
    push('glow', boxG(x0 + 0.1, x1 - 0.1, yf - 0.3, yf - 0.18, H - 0.02, H), null, null);       // 屋頂下燈條
    // 站牌：桿＋站名牌（上藍下白）＋時刻表箱
    const sx = x0 - 0.4, sy = -7.35;
    cyl(0x8e9497, sx, sy, 0, 3.0, 0.04, 0.04, 10);
    box(0x1d4f8a, sx - 0.03, sx + 0.03, sy - 0.32, sy + 0.32, 2.45, 2.95);
    box(0xf3f1ea, sx - 0.035, sx + 0.035, sy - 0.3, sy + 0.3, 1.75, 2.42);
    box(0x2f3437, sx - 0.1, sx + 0.1, sy - 0.25, sy + 0.25, 1.2, 1.7);
    box(0xe8e4d8, sx - 0.105, sx + 0.105, sy - 0.21, sy + 0.21, 1.25, 1.65);
    // 電子到站看板（亮字的一條）
    push('glow', boxG(sx - 0.05, sx + 0.05, sy - 0.3, sy + 0.3, 1.72, 1.8), null, null);
  }
  function merge(list) {
    let n = 0; list.forEach(g => { n += g.attributes.position.count; });
    const hasC = list[0].attributes.color, hasU = list[0].attributes.uv;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = hasC ? new Float32Array(n * 3) : null, uv = hasU ? new Float32Array(n * 2) : null;
    let o = 0; list.forEach(g => { const c = g.attributes.position.count; pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); if (col) col.set(g.attributes.color.array, o * 3); if (uv && g.attributes.uv) uv.set(g.attributes.uv.array, o * 2); o += c; g.dispose(); });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3));
    if (col) g.setAttribute('color', new T.BufferAttribute(col, 3)); if (uv) g.setAttribute('uv', new T.BufferAttribute(uv, 2));
    g.computeBoundingSphere(); return g;
  }

  const S = R.street = { on: false, meshes: 0, wet: 0 };
  let glowM = null, paveM = null, leafI = null;
  function build(F) {
    const byName = {}; F.group.traverse(o => { if (o.isMesh && o.name && !byName[o.name]) byName[o.name] = o.material; });
    const env = byName['yuyu-walk'] && byName['yuyu-walk'].envMap;
    if (byName['yuyu-asphalt']) asphaltPatch(byName['yuyu-asphalt']);
    const paintM = byName['yuyu-paint']; if (paintM) paintPatch(paintM);
    buildStreet();
    const aniso = Math.min(8, (R.ctx.renderer && R.ctx.renderer.capabilities.getMaxAnisotropy()) || 4);
    const G = new T.Group(); G.name = 'yuyu-street';
    const add = (key, mat, cast) => { if (!parts[key].length) return; const me = new T.Mesh(merge(parts[key]), mat); me.name = 'yuyu-street-' + key; me.receiveShadow = true; me.castShadow = !!cast; me.raycast = () => {}; me.userData.keep = true; G.add(me); S.meshes++; };
    add('props', new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.25, envMap: env || null, envMapIntensity: 0.6 }), true);
    add('line', paintM || new T.MeshStandardMaterial({ color: 0xf0efe8, roughness: 0.7 }));
    add('atlas', new T.MeshStandardMaterial({ map: atlasTex(aniso), roughness: 0.55, metalness: 0.35, envMap: env || null, envMapIntensity: 0.5, polygonOffset: true, polygonOffsetFactor: -2 }));
    paveM = new T.MeshStandardMaterial({ map: paveTex(aniso), roughness: 0.93, polygonOffset: true, polygonOffsetFactor: -1 }); paveM.userData.r0 = 0.93;
    add('pave', paveM);
    add('glass', new T.MeshStandardMaterial({ color: 0xdfeee9, transparent: true, opacity: 0.22, roughness: 0.06, metalness: 0.1, envMap: env || null, envMapIntensity: 1.2, depthWrite: false }));
    glowM = new T.MeshStandardMaterial({ color: 0xf6efe0, emissive: 0xffe3b8, emissiveIntensity: 0.2, roughness: 0.4 });
    add('glow', glowM);
    // 葉簇：一組實例（扁平的小團，顏色從嫩綠到深綠）
    const lite = !!(window.YUYU_GFX && window.YUYU_GFX.lite);   // 手機 lite（LOD）：扁葉片用 20 面
    const lg = new T.IcosahedronGeometry(1, lite ? 0 : 1), lp = lg.attributes.position, lr = rng(9);
    for (let i = 0; i < lp.count; i++) { const k = 0.82 + lr() * 0.3; lp.setXYZ(i, lp.getX(i) * k, lp.getY(i) * k, lp.getZ(i) * k * 0.3); }
    lg.computeVertexNormals();
    leafI = new T.InstancedMesh(lg, new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.78, flatShading: false }), leaves.length);
    const lc = [new T.Color(0x7fb04a), new T.Color(0x5f9a3c), new T.Color(0x4a7f34), new T.Color(0x93c25a)];
    leaves.forEach(([x, y, z, s, h], i) => { M4.compose(V1.set(x, y, z), Q.setFromAxisAngle(V2.set(0, 0, 1), h * 6.28), V2.set(s * 1.25, s, s)); leafI.setMatrixAt(i, M4); leafI.setColorAt(i, lc[(h * 4) | 0].clone().multiplyScalar(0.9 + (z % 1) * 0.15)); });
    leafI.castShadow = true; leafI.receiveShadow = true; leafI.name = 'yuyu-street-leaves'; leafI.raycast = () => {}; leafI.userData.keep = true; G.add(leafI); S.meshes++;
    (F.env || F.group).add(G);
    // 小人不要穿過樹穴、候車亭
    const site = F.site;
    if (site && site.posts) {
      F.group.updateMatrixWorld(true); const wp = (X, Y, r) => { const w = F.group.localToWorld(new T.Vector3(X, Y, 0)); return [w.x, w.z, r]; };
      STREET_TREES.forEach(([X, Y]) => site.posts.push(wp(X, Y, 0.6)));
      site.posts.push(wp((SHELTER.x0 + SHELTER.x1) / 2, -6, 1.5));
    }
    S.leaves = leaves.length; S.on = true;
  }

  R.zone({
    id: 'street-life',
    tick(t, dt) {
      const Cx = R.ctx, F = Cx && Cx.FACADE; if (!F) return;
      if (!done) { done = true; try { build(F); } catch (e) { console.warn('[寫實] 街道', e); } }
      const W = window.WEATHER, rain = W ? W.rain || 0 : 0;
      wet = rain > 0.05 ? Math.min(1, wet + (dt || 0.016) * 0.25) : Math.max(0, wet - (dt || 0.016) / 60);
      U.uWet.value = wet; S.wet = +wet.toFixed(2);
      const night = (Cx.ENV && Cx.ENV.night) || 0, day = 1 - night, cloud = W ? Math.max(W.cloud || 0, rain > 0.05 ? 0.85 : 0) : 0;
      U.uSkyH.value.setRGB(0.86, 0.88, 0.88).lerp(C.setRGB(0.62, 0.64, 0.66), cloud).multiplyScalar(0.06 + 0.94 * day);
      U.uSkyZ.value.setRGB(0.48, 0.62, 0.8).lerp(C.setRGB(0.5, 0.52, 0.55), cloud).multiplyScalar(0.04 + 0.96 * day);
      if (glowM) glowM.emissiveIntensity = 0.15 + 1.6 * night;
      if (paveM) paveM.roughness = paveM.userData.r0 * (1 - 0.55 * wet);
    },
  });
})();
