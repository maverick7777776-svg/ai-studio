/* 外觀立面寫實化（2026-11-30 晚，每日排程）：石材分割縫與風化、玻璃的天空與地面反射、金屬框反光、樓板滴水線
 *
 * 現實依據（2026-11-30 查）：
 * - 乾掛石材外牆：板與板之間留 6–10 mm 開縫或填縫，板面每塊色差略不同；
 *   長年雨水會沿水平突出物（樓板、壓頂）下緣流下，在牆面留下垂直雨痕，牆腳 30–60 cm 是雨水回濺的潮濕帶，顏色較深。
 * - 樓板、雨遮外突時，下緣靠外側會做「滴水線」（凹槽或鋁條），讓水在外緣滴落，不沿底板流回牆面。
 * - 玻璃帷幕從高處俯看時，反射的是地面與樹，平看才反射天空；越斜反射越強（菲涅耳）。夜裡室內亮、反射弱。
 * 做法：全部用著色器（依大樓自己的公尺座標算縫與雨痕，不另加貼圖），滴水線＝一個合併網格；只多 1 次繪製。
 * 只動 OFFICE_FACADE 的材質（外牆檔 office3d-facade.js 不改）；找不到外牆就不做。
 */
(function () {
  'use strict';
  const R = window.OFFICE_REALISM; if (!R) return;
  const T = window.THREE;
  let done = false, night = 0;
  const U = { uDay: { value: 1 } };
  const NOISE = `
    float fwHash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float fwNoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
      return mix(mix(fwHash(i), fwHash(i + vec2(1, 0)), f.x), mix(fwHash(i + vec2(0, 1)), fwHash(i + vec2(1, 1)), f.x), f.y); }`;
  // 石材：依物件座標（BD 公尺，Z 上）算分割縫（大板 1.2×1.05 m 對縫）、每塊色差、樓板下的雨痕、牆腳潮濕帶
  function stonePatch(m, tag) {
    const prev = m.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => {
      if (prev) prev(sh, r);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vFwO; varying vec3 vFwN;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvFwO = position; vFwN = normal;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vFwO; varying vec3 vFwN;' + NOISE)
        .replace('#include <map_fragment>', `#include <map_fragment>
        { vec3 an = abs(vFwN);
          if (an.z < .5) {
            float u = an.x > an.y ? vFwO.y : vFwO.x, z = vFwO.z;
            float row = floor(z / 1.05), uu = u;                                                      // 大板 1.2×1.05 m 對縫（每層 4 排，縫對齊樓板）
            vec2 tile = vec2(floor(uu / 1.2), row), fr = vec2(fract(uu / 1.2) * 1.2, fract(z / 1.05) * 1.05);
            float jw = .009, ju = min(fr.x, 1.2 - fr.x), jz = min(fr.y, 1.05 - fr.y);
            float aa = max(fwidth(uu), fwidth(z)) * 1.2;
            float joint = 1. - smoothstep(jw, jw + aa, min(ju, jz));
            float tone = .955 + .09 * fwHash(tile + ${tag.toFixed(1)});
            float d = z < 4.8 ? 99. : 4.2 - mod(z - 4.8, 4.2);                       // 到上一層樓板下緣的距離
            float strk = fwNoise(vec2(u * 7.5, z * .35)) * fwNoise(vec2(u * 23., z * .9 + 3.1));
            float rain = smoothstep(.15, .55, strk) * exp(-d / 1.1) * .22;
            float top = exp(-(${'RFTOP'} - z) / 1.6) * smoothstep(.25, .6, strk) * .2;   // 壓頂下的雨痕
            float damp = (1. - smoothstep(.25, .6, z)) * (.16 + .06 * fwNoise(vec2(u * 3., 0.)));   // 牆腳回濺潮濕帶
            float grime = .04 * fwNoise(vec2(u * .6, z * .25));
            diffuseColor.rgb *= tone * (1. - joint * .3) * (1. - rain - top - damp - grime);
          } }`);
      sh.fragmentShader = sh.fragmentShader.replace('RFTOP', (window.YUYU_LEVELS ? (window.YUYU_LEVELS[window.YUYU_LEVELS.length - 1] / 1.2 + 1.0) : 39.4).toFixed(2));
    };
    m.customProgramCacheKey = () => 'fw-stone-' + tag; m.needsUpdate = true;
  }
  // 玻璃：依觀看角度加天空／地面反射（菲涅耳），白天強、夜晚弱；室內暖光仍在
  function glassPatch(m) {
    const prev = m.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => {
      if (prev) prev(sh, r);
      sh.uniforms.uDay = U.uDay;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vFwW; varying vec3 vFwWN; varying vec3 vFwO;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvFwW = (modelMatrix * vec4(transformed, 1.)).xyz; vFwWN = normalize(mat3(modelMatrix) * objectNormal); vFwO = position;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vFwW; varying vec3 vFwWN; varying vec3 vFwO; uniform float uDay;' + NOISE)
        .replace('#include <opaque_fragment>', `{ vec3 V = normalize(cameraPosition - vFwW), N = normalize(vFwWN); vec3 Rr = reflect(-V, N);
          float F = .18 + .82 * pow(1. - clamp(abs(dot(N, V)), 0., 1.), 2.5);
          vec3 sky = mix(vec3(.96, .91, .84), vec3(.45, .62, .85), smoothstep(0., .6, Rr.y));
          vec3 gnd = mix(vec3(.42, .46, .40), vec3(.30, .36, .27), fwNoise(vFwO.xy * .35));            // 俯看時映出的樹與鋪面
          vec3 env = Rr.y > 0. ? sky : mix(sky, gnd, smoothstep(0., .25, -Rr.y));
          float pane = .85 + .3 * fwHash(floor(vec2(vFwO.x + vFwO.y, vFwO.z) / vec2(1.6, 4.2)));       // 每片玻璃角度差一點
          float k = clamp(F * pane, 0., 1.) * mix(.08, .75, uDay);
          outgoingLight = mix(outgoingLight, env * mix(.12, 1., uDay), k); }
          #include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => 'fw-glass'; m.needsUpdate = true;
  }
  // 樓板下緣滴水線：外緣往內 5 cm、寬 3 cm 的深色凹槽（四面每層一圈）＋入口雨棚前緣
  function dripLines(F) {
    const L = window.YUYU_LEVELS ? window.YUYU_LEVELS.map(z => z / 1.2) : null; if (!L) return null;
    const OUT = 0.8, w = 0.03, ins = 0.05, pos = [], nor = [];
    const quad = (x0, x1, y0, y1, z) => { pos.push(x0, y0, z, x1, y1, z, x1, y0, z, x0, y0, z, x0, y1, z, x1, y1, z); for (let i = 0; i < 6; i++) nor.push(0, 0, -1); };
    for (let f = 1; f < L.length - 1; f++) {
      const z = L[f] - 0.25 - 0.004, a = -OUT + ins, b = a + w, c = 32 + OUT - ins, d = c - w, e = 24 + OUT - ins, g = e - w;
      quad(a, c, a, b, z); quad(a, c, g, e, z); quad(a, b, b, g, z); quad(d, c, b, g, z);
    }
    quad(11.05, 20.95, -2.35, -2.32, 4.1 - 0.004);
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
    const me = new T.Mesh(geo, new T.MeshStandardMaterial({ color: 0x1b1e1e, roughness: 0.9, side: T.DoubleSide }));
    me.name = 'yuyu-drip'; me.raycast = () => {}; me.receiveShadow = true; F.building.add(me); return me;
  }
  R.facadeWeather = { on: false };
  R.zone({
    id: 'facade-weather',
    tick() {
      const C = R.ctx, F = C && C.FACADE; if (!F) return;
      if (!done) {
        done = true;
        const byName = {}; F.building.traverse(o => { if (o.isMesh && o.name) (byName[o.name] = byName[o.name] || []).push(o); });
        const first = n => byName[n] && byName[n][0] && byName[n][0].material;
        const st = first('yuyu-stoneF'), ch = first('yuyu-charcoal');
        if (st) stonePatch(st, 1); if (ch) stonePatch(ch, 2);
        Object.keys(byName).filter(n => /^yuyu-glass\d+$/.test(n)).forEach(n => glassPatch(first(n)));
        ['yuyu-frame', 'yuyu-mull'].forEach(n => { const m = first(n); if (!m) return; m.roughness = 0.3; m.metalness = 0.78; m.userData.e0 = (m.userData.e0 || m.envMapIntensity || 1) * 1.6; m.envMapIntensity = m.userData.e0 * (1 - night * 0.7); });
        dripLines(F);
        const sn = F.setNight; F.setNight = n => { night = n; U.uDay.value = 1 - n; return sn.call(F, n); };
        R.facadeWeather.on = true;
      }
    },
  });
})();
