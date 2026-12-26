/* 電影後製 FilmPost：景深（變焦轉移、推拉變焦用）、光暈、甩鏡動態模糊、暗角、膠片顆粒、調色、小星球投影
 * 用法：
 *   const post = FilmPost(renderer);
 *   post.render(scene, camera, { focus: 8, aperture: 1, blur: 0, bloom: 0.8, planet: null, punch: 0 });
 * 參數跟 CamMoves 回傳的鏡頭狀態同名，可以直接把 s 丟進來（缺的就用預設）。
 * 拍原畫（2.5D）時傳 tone: 0、grade: 0.3，原畫的色不會被電影調色洗掉。
 * 手機少取樣，不降解析度、不關效果。
 * 其他：vblur 上下甩鏡拖影、zblur 穿越變焦放射拖影、sharp 銳化（0–1）。
 */
(function () {
  const T = window.THREE;
  function FilmPost(renderer, cfg = {}) {
    const lowGPU = cfg.low ?? (Math.min(screen.width, screen.height) < 700 || /Mobi|Android/i.test(navigator.userAgent));
    const scale = cfg.scale ?? 1;   // 手機也用滿解析度（Quan：會模糊）；省效能靠少取樣，不靠降解析度
    const quadScene = new T.Scene(), quadCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new T.Mesh(new T.PlaneGeometry(2, 2)); quad.frustumCulled = false; quadScene.add(quad);
    const mkRT = (w, h, o = {}) => new T.WebGLRenderTarget(w, h, Object.assign({ type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false }, o));
    let W = 1, H = 1, rt, rtPlanet, b1, b2, b3, b4;
    function alloc() {
      const s = renderer.getPixelRatio() * scale; W = Math.max(2, Math.round(innerWidth * s)); H = Math.max(2, Math.round(innerHeight * s));
      [rt, rtPlanet, b1, b2, b3, b4].forEach(r => r && r.dispose());
      rt = mkRT(W, H, { depthBuffer: true, samples: lowGPU ? 0 : 4 }); rt.depthTexture = new T.DepthTexture(W, H); rt.depthTexture.type = T.UnsignedIntType;
      rtPlanet = mkRT(W, H);
      b1 = mkRT(W >> 2, H >> 2); b2 = mkRT(W >> 2, H >> 2); b3 = mkRT(W >> 3, H >> 3); b4 = mkRT(W >> 3, H >> 3);
    }
    alloc(); addEventListener('resize', alloc);
    const cubeRT = new T.WebGLCubeRenderTarget(lowGPU ? 512 : 1024, { type: T.HalfFloatType }), cubeCam = new T.CubeCamera(0.1, 3000, cubeRT);

    const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
    const bright = new T.ShaderMaterial({ uniforms: { t: { value: null }, th: { value: 1.0 } }, vertexShader: VS, depthTest: false, depthWrite: false,
      fragmentShader: 'uniform sampler2D t; uniform float th; varying vec2 vUv; void main(){ vec3 c = texture2D(t, vUv).rgb; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(th, th * 1.8, l), 1.0); }' });
    const blur = new T.ShaderMaterial({ uniforms: { t: { value: null }, dir: { value: new T.Vector2() } }, vertexShader: VS, depthTest: false, depthWrite: false,
      fragmentShader: 'uniform sampler2D t; uniform vec2 dir; varying vec2 vUv; void main(){ vec3 c = texture2D(t, vUv).rgb * 0.227; c += (texture2D(t, vUv + dir * 1.385).rgb + texture2D(t, vUv - dir * 1.385).rgb) * 0.316; c += (texture2D(t, vUv + dir * 3.231).rgb + texture2D(t, vUv - dir * 3.231).rgb) * 0.070; gl_FragColor = vec4(c, 1.0); }' });
    // 小星球：從一點拍六面全景，再用立體投影把地面捲成一顆星球（中心是正下方、外圈是天空）
    const planetMat = new T.ShaderMaterial({ uniforms: { env: { value: cubeRT.texture }, zoom: { value: 1 }, spin: { value: 0 }, aspect: { value: 1 } }, vertexShader: VS, depthTest: false, depthWrite: false,
      fragmentShader: `uniform samplerCube env; uniform float zoom; uniform float spin; uniform float aspect; varying vec2 vUv;
        void main(){ vec2 p = (vUv - 0.5) * 2.0; p.x *= aspect; p /= zoom; float c = cos(spin), s = sin(spin); p = mat2(c, -s, s, c) * p;
          float r2 = dot(p, p); vec3 d = vec3(2.0 * p.x, r2 - 1.0, 2.0 * p.y) / (r2 + 1.0);
          gl_FragColor = vec4(textureCube(env, vec3(-d.x, d.y, d.z)).rgb, 1.0); }` });
    const comp = new T.ShaderMaterial({
      uniforms: { tC: { value: null }, tD: { value: null }, tB1: { value: null }, tB2: { value: null }, useD: { value: 1 }, near: { value: 0.1 }, far: { value: 100 }, focus: { value: 10 }, aperture: { value: 0 },
        res: { value: new T.Vector2() }, mblur: { value: 0 }, vblur: { value: 0 }, zblur: { value: 0 }, sharp: { value: 0 }, bloom: { value: 0.8 }, vig: { value: 0.32 }, grain: { value: 0.035 }, time: { value: 0 }, expo: { value: 1 }, punch: { value: 0 }, tone: { value: 1 }, grade: { value: 1 },
        lift: { value: new T.Color(0x140c22) }, warm: { value: new T.Color(0xfff0dc) }, maxCoc: { value: lowGPU ? 9 : 14 } },
      vertexShader: VS, depthTest: false, depthWrite: false, toneMapped: false,
      fragmentShader: `uniform sampler2D tC; uniform sampler2D tD; uniform sampler2D tB1; uniform sampler2D tB2; uniform float useD;
        uniform float near; uniform float far; uniform float focus; uniform float aperture; uniform vec2 res; uniform float mblur; uniform float vblur; uniform float zblur; uniform float sharp; uniform float bloom; uniform float vig; uniform float grain; uniform float time; uniform float expo; uniform float punch; uniform float tone; uniform float grade;
        uniform vec3 lift; uniform vec3 warm; uniform float maxCoc; varying vec2 vUv;
        float lin(float d){ return (near * far) / (far - d * (far - near)); }
        float coc(vec2 uv){ if (useD < 0.5 || aperture <= 0.0) return 0.0; float z = lin(texture2D(tD, uv).r); return clamp(aperture * abs(z - focus) / max(z, 0.001) * maxCoc * 2.2, 0.0, maxCoc); }
        vec3 aces(vec3 x){ return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
        float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        void main(){
          vec2 px = 1.0 / res; vec3 col; float c0 = coc(vUv);
          if (c0 > 0.6) {   // 景深：黃金角取樣，大光圈時背景化開
            vec3 acc = texture2D(tC, vUv).rgb; float wsum = 1.0;
            for (int i = 0; i < 24; i++) { float fi = float(i); float r = sqrt((fi + 0.5) / 24.0) * c0; float a = fi * 2.39996;
              vec2 o = vec2(cos(a), sin(a)) * r * px; float cs = coc(vUv + o); float w = smoothstep(r - 1.0, r + 1.0, max(cs, c0 * 0.5)); acc += texture2D(tC, vUv + o).rgb * w; wsum += w; }
            col = acc / wsum;
          } else {
            col = texture2D(tC, vUv).rgb;
            if (sharp > 0.0) {   // 銳化：原畫放大後邊緣更清楚（只在沒有景深的地方）
              vec3 nb = texture2D(tC, vUv + vec2(px.x, 0.0)).rgb + texture2D(tC, vUv - vec2(px.x, 0.0)).rgb + texture2D(tC, vUv + vec2(0.0, px.y)).rgb + texture2D(tC, vUv - vec2(0.0, px.y)).rgb;
              col = max(col + (col - nb * 0.25) * sharp, 0.0); }
          }
          if (abs(mblur) > 0.01) {   // 甩鏡：水平方向拖影
            vec3 acc = col; for (int i = 1; i <= 12; i++) { float k = float(i) / 12.0 - 0.5; acc += texture2D(tC, vUv + vec2(k * mblur * 0.09, 0.0)).rgb; } col = acc / 13.0; }
          if (abs(vblur) > 0.01) {   // 上下甩鏡（穿樓層）：垂直拖影
            vec3 acc = col; for (int i = 1; i <= 12; i++) { float k = float(i) / 12.0 - 0.5; acc += texture2D(tC, vUv + vec2(0.0, k * vblur * 0.09)).rgb; } col = acc / 13.0; }
          if (zblur > 0.01) {   // 穿越變焦：往中心放射的拖影
            vec3 acc = col; vec2 dc = vUv - 0.5; for (int i = 1; i <= 12; i++) { float k = float(i) / 12.0; acc += texture2D(tC, 0.5 + dc * (1.0 - k * zblur * 0.12)).rgb; } col = acc / 13.0; }
          col += (texture2D(tB1, vUv).rgb * 0.7 + texture2D(tB2, vUv).rgb * 0.9) * bloom;
          col *= expo * (1.0 + punch * 0.6);
          col = mix(clamp(col, 0.0, 1.0), aces(col), tone);   // 拍原畫時 tone=0，保留原畫的色
          col = mix(col, col * warm + lift * (1.0 - col) * 0.6, grade);   // 暗部偏紫、亮部偏暖
          vec2 q = vUv - 0.5; col *= 1.0 - vig * smoothstep(0.25, 0.85, length(q * vec2(res.x / res.y, 1.0) * 0.9));
          col = pow(col, vec3(1.0 / 2.2));
          col += (h(vUv * res + time * 61.0) - 0.5) * grain;
          gl_FragColor = vec4(col, 1.0); }` });
    function pass(mat, target) { quad.material = mat; renderer.setRenderTarget(target); renderer.render(quadScene, quadCam); }
    let time = 0;
    return {
      cubeCam, lowGPU,
      render(scene, camera, o = {}) {
        time += 0.016;
        let src;
        if (o.planet) {   // 小星球模式
          cubeCam.position.copy(camera.position); cubeCam.update(renderer, scene);
          planetMat.uniforms.zoom.value = o.planet.zoom || 1; planetMat.uniforms.spin.value = o.planet.spin || 0; planetMat.uniforms.aspect.value = W / H;
          pass(planetMat, rtPlanet); src = rtPlanet.texture; comp.uniforms.useD.value = 0;
        } else {
          renderer.setRenderTarget(rt); renderer.render(scene, camera); src = rt.texture; comp.uniforms.useD.value = 1; comp.uniforms.tD.value = rt.depthTexture;
        }
        bright.uniforms.t.value = src; bright.uniforms.th.value = o.threshold ?? 0.9; pass(bright, b1);
        for (let i = 0; i < 2; i++) { blur.uniforms.t.value = b1.texture; blur.uniforms.dir.value.set(1 / b1.width, 0); pass(blur, b2); blur.uniforms.t.value = b2.texture; blur.uniforms.dir.value.set(0, 1 / b1.height); pass(blur, b1); }
        blur.uniforms.t.value = b1.texture; blur.uniforms.dir.value.set(2 / b3.width, 0); pass(blur, b3); blur.uniforms.t.value = b3.texture; blur.uniforms.dir.value.set(0, 2 / b3.height); pass(blur, b4);
        const u = comp.uniforms;
        u.tC.value = src; u.tB1.value = b1.texture; u.tB2.value = b4.texture; u.near.value = camera.near; u.far.value = camera.far;
        u.focus.value = o.focus ?? 10; u.aperture.value = o.aperture ?? 0; u.res.value.set(W, H); u.mblur.value = o.blur || 0; u.vblur.value = o.vblur || 0; u.zblur.value = o.zblur || 0; u.sharp.value = o.sharp || 0; u.bloom.value = o.bloom ?? 0.8;
        u.vig.value = o.vignette ?? 0.32; u.grain.value = o.grain ?? 0.03; u.time.value = time; u.expo.value = o.exposure ?? 1; u.punch.value = o.punch || 0; u.tone.value = o.tone ?? 1; u.grade.value = o.grade ?? 1;
        pass(comp, null);
      },
    };
  }
  window.FilmPost = FilmPost;
})();
