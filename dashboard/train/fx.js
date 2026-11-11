/* 夜航：畫面後製。自己寫的小型管線（three.js r160 沒有內建後製，這裡不引入額外套件）。
 * 流程：場景畫進半浮點貼圖（保留高亮度）→ 光暈（多層縮小再放大）→ 景深（依深度做散景）→ 合成：ACES 色調、調色、暗角、底片顆粒。
 * tier 2：多重取樣抗鋸齒＋光暈＋景深。tier 1：光暈、較少層、無景深。tier 0：不啟用，直接畫。
 * 另外提供水面鏡射用的反射相機與貼圖。
 */
window.TRAIN_FX = function (T, renderer, tier) {
  'use strict';
  const gl2 = renderer.capabilities.isWebGL2 && (renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float'));
  if (!gl2) tier = 0;
  const fx = { tier, on: tier > 0, focus: 4, dof: 1, bloom: 1, exposure: 1, grade: new T.Vector3(1, 1, 1), vig: .9, mirror: null };
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new T.Mesh(new T.PlaneGeometry(2, 2)), qs = new T.Scene(); quad.frustumCulled = false; qs.add(quad);
  const VS = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }';
  const mk = (fs, u) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false });
  function pass(mat, rt) { quad.material = mat; renderer.setRenderTarget(rt || null); renderer.render(qs, cam); }

  /* 鏡射（水面倒影）：把相機對 y=h 的平面翻過去再畫一次，水面著色器用投影座標取樣 */
  if (tier > 0) {
    const size = tier > 1 ? 1024 : 512;
    const m = { rt: new T.WebGLRenderTarget(size, size * .5625, { type: T.HalfFloatType, samples: 0 }), vp: new T.Matrix4(), cam: new T.PerspectiveCamera(), plane: new T.Plane(new T.Vector3(0, 1, 0), 0) };
    const v = new T.Vector3(), tgt = new T.Vector3();
    m.update = function (scene, camera, h, hide) {
      const c = m.cam; c.fov = camera.fov; c.aspect = camera.aspect; c.near = camera.near; c.far = camera.far; c.updateProjectionMatrix();
      camera.getWorldDirection(v); tgt.copy(camera.position).add(v); c.position.set(camera.position.x, 2 * h - camera.position.y, camera.position.z); c.up.set(0, 1, 0); c.lookAt(tgt.x, 2 * h - tgt.y, tgt.z); c.updateMatrixWorld();
      m.vp.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
      m.plane.constant = -(h + .02); const pc = renderer.clippingPlanes; renderer.clippingPlanes = [m.plane];
      (hide || []).forEach(o => { o._v = o.visible; o.visible = false; });
      const sh = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false;
      renderer.setRenderTarget(m.rt); renderer.clear(); renderer.render(scene, c); renderer.setRenderTarget(null);
      renderer.shadowMap.autoUpdate = sh; (hide || []).forEach(o => { o.visible = o._v; }); renderer.clippingPlanes = pc;
    };
    fx.mirror = m;
  }
  if (!fx.on) { fx.render = (s, c) => { renderer.setRenderTarget(null); renderer.render(s, c); }; fx.setSize = () => { }; return fx; }

  const LV = tier > 1 ? 6 : 5; let main = null, half = null, downs = [], ups = [], W = 2, H = 2;
  const rtOpt = { type: T.HalfFloatType, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter };
  const DOWN = `varying vec2 vUv; uniform sampler2D t; uniform vec2 px; uniform float thr;
    vec3 S(vec2 o){ return min(texture2D(t,vUv+o*px).rgb, vec3(24.0)); }
    void main(){ vec3 a=S(vec2(-2,2)),b=S(vec2(0,2)),c=S(vec2(2,2)),d=S(vec2(-2,0)),e=S(vec2(0,0)),f=S(vec2(2,0)),g=S(vec2(-2,-2)),h=S(vec2(0,-2)),i=S(vec2(2,-2)),j=S(vec2(-1,1)),k=S(vec2(1,1)),l=S(vec2(-1,-1)),m=S(vec2(1,-1));
      vec3 o=e*0.125+(a+c+g+i)*0.03125+(b+d+f+h)*0.0625+(j+k+l+m)*0.125;
      if(thr>0.0){ float br=max(o.r,max(o.g,o.b)); float s=clamp(br-thr+0.5,0.0,1.0); s=s*s*0.5; o*=max(s,br-thr)/max(br,1e-4); }
      gl_FragColor=vec4(o,1.0); }`;
  const UP = `varying vec2 vUv; uniform sampler2D t; uniform sampler2D add; uniform vec2 px; uniform float r;
    void main(){ vec2 d=px*r; vec3 o=texture2D(t,vUv).rgb*4.0;
      o+=(texture2D(t,vUv+vec2(d.x,0)).rgb+texture2D(t,vUv-vec2(d.x,0)).rgb+texture2D(t,vUv+vec2(0,d.y)).rgb+texture2D(t,vUv-vec2(0,d.y)).rgb)*2.0;
      o+=texture2D(t,vUv+d).rgb+texture2D(t,vUv-d).rgb+texture2D(t,vUv+vec2(d.x,-d.y)).rgb+texture2D(t,vUv+vec2(-d.x,d.y)).rgb;
      gl_FragColor=vec4(o/16.0+texture2D(add,vUv).rgb,1.0); }`;
  const DEPTH = `uniform float near; uniform float far; float lin(float d){ float z=d*2.0-1.0; return 2.0*near*far/(far+near-z*(far-near)); }
    uniform float focus; uniform float amt; float coc(float d){ float z=lin(d); float f=(z-focus)/max(focus,0.5); return clamp((f>0.0? (f-0.9)*0.3 : (-f-0.45)*1.4)*amt,0.0,1.0); }`;
  const DOF = `varying vec2 vUv; uniform sampler2D t; uniform sampler2D td; uniform vec2 px; ${DEPTH}
    void main(){ float c0=coc(texture2D(td,vUv).x); vec3 acc=texture2D(t,vUv).rgb; float w=1.0;
      if(c0>0.01){ float R=c0*7.0; for(int i=1;i<22;i++){ float fi=float(i); float rr=sqrt(fi/22.0)*R; float a=fi*2.39996; vec2 uv=vUv+vec2(cos(a),sin(a))*rr*px; float cs=coc(texture2D(td,uv).x); float ww=0.15+cs; vec3 s=texture2D(t,uv).rgb; ww*=1.0+dot(s,vec3(0.2)); acc+=s*ww; w+=ww; } }
      gl_FragColor=vec4(acc/w,c0); }`;
  const FIN = `varying vec2 vUv; uniform sampler2D t; uniform sampler2D tb; uniform sampler2D tdof; uniform sampler2D td; uniform float useDof; uniform float bloom; uniform float exposure; uniform vec3 grade; uniform float vig; uniform float time; ${DEPTH}
    vec3 fit(vec3 v){ vec3 a=v*(v+0.0245786)-0.000090537; vec3 b=v*(0.983729*v+0.4329510)+0.238081; return a/b; }
    vec3 aces(vec3 c){ c*=exposure/0.6; c=mat3(0.59719,0.07600,0.02840,0.35458,0.90834,0.13383,0.04823,0.01566,0.83777)*c; c=fit(c); c=mat3(1.60475,-0.10208,-0.00327,-0.53108,1.10813,-0.07276,-0.07367,-0.00605,1.07602)*c; return clamp(c,0.0,1.0); }
    float hash(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
    void main(){ vec3 c=texture2D(t,vUv).rgb;
      if(useDof>0.5){ vec4 d=texture2D(tdof,vUv); float k=smoothstep(0.02,0.5,max(coc(texture2D(td,vUv).x),d.a*0.8)); c=mix(c,d.rgb,k); }
      vec3 b=texture2D(tb,vUv).rgb; c+=b*bloom;
      c=aces(c); float l=dot(c,vec3(0.2126,0.7152,0.0722));
      c=mix(vec3(l),c,1.12); c*=grade; c=mix(c,c*c*(3.0-2.0*c),0.22);
      c+=vec3(0.006,0.008,0.02)*(1.0-l);
      vec2 q=vUv-0.5; c*=1.0-vig*smoothstep(0.25,0.95,dot(q,q)*2.2);
      c=pow(c,vec3(1.0/2.2)); c+=(hash(vUv*vec2(1920.0,1080.0)+time)-0.5)*0.022;
      gl_FragColor=vec4(c,1.0); }`;
  const dU = () => ({ t: { value: null }, px: { value: new T.Vector2() }, thr: { value: 0 } });
  const mDown = mk(DOWN, dU()), mUp = mk(UP, { t: { value: null }, add: { value: null }, px: { value: new T.Vector2() }, r: { value: 1 } });
  const depthU = () => ({ near: { value: .05 }, far: { value: 700 }, focus: { value: 4 }, amt: { value: 1 } });
  const mDof = mk(DOF, Object.assign({ t: { value: null }, td: { value: null }, px: { value: new T.Vector2() } }, depthU()));
  const mFin = mk(FIN, Object.assign({ t: { value: null }, tb: { value: null }, tdof: { value: null }, td: { value: null }, useDof: { value: 0 }, bloom: { value: 1 }, exposure: { value: 1 }, grade: { value: fx.grade }, vig: { value: .9 }, time: { value: 0 } }, depthU()));
  fx.setSize = function (w, h) {
    w = Math.max(2, w | 0); h = Math.max(2, h | 0); if (w === W && h === H && main) return; W = w; H = h;
    [main, half].concat(downs, ups).forEach(r => r && r.dispose()); downs = []; ups = [];
    const dt = new T.DepthTexture(w, h); dt.type = T.UnsignedIntType; dt.minFilter = dt.magFilter = T.NearestFilter;
    main = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples: tier > 1 ? 4 : 0, depthTexture: dt, minFilter: T.LinearFilter, magFilter: T.LinearFilter });
    half = new T.WebGLRenderTarget(w >> 1, h >> 1, rtOpt);
    let cw = w >> 1, ch = h >> 1; for (let i = 0; i < LV; i++) { cw = Math.max(2, cw); ch = Math.max(2, ch); downs.push(new T.WebGLRenderTarget(cw, ch, rtOpt)); ups.push(new T.WebGLRenderTarget(cw, ch, rtOpt)); cw >>= 1; ch >>= 1; }
  };
  fx.render = function (scene, camera, time) {
    if (!main) { const s = renderer.getDrawingBufferSize(new T.Vector2()); fx.setSize(s.x, s.y); }
    renderer.setRenderTarget(main); renderer.render(scene, camera);
    const tm = renderer.toneMapping; renderer.toneMapping = T.NoToneMapping;
    // 光暈
    let src = main.texture, sw = W, sh = H;
    for (let i = 0; i < LV; i++) { mDown.uniforms.t.value = src; mDown.uniforms.px.value.set(1 / sw, 1 / sh); mDown.uniforms.thr.value = i === 0 ? 1.0 : 0; pass(mDown, downs[i]); src = downs[i].texture; sw = downs[i].width; sh = downs[i].height; }
    let low = downs[LV - 1].texture, lw = downs[LV - 1].width, lh = downs[LV - 1].height;
    for (let i = LV - 2; i >= 0; i--) { mUp.uniforms.t.value = low; mUp.uniforms.add.value = downs[i].texture; mUp.uniforms.px.value.set(1 / lw, 1 / lh); mUp.uniforms.r.value = 1.2; pass(mUp, ups[i]); low = ups[i].texture; lw = ups[i].width; lh = ups[i].height; }
    const useDof = tier > 1 && fx.dof > 0.01;
    [mDof, mFin].forEach(m => { m.uniforms.near.value = camera.near; m.uniforms.far.value = camera.far; m.uniforms.focus.value = fx.focus; m.uniforms.amt.value = fx.dof; m.uniforms.td.value = main.depthTexture; });
    if (useDof) { mDof.uniforms.t.value = main.texture; mDof.uniforms.px.value.set(1 / (W >> 1), 1 / (H >> 1)); pass(mDof, half); }
    const u = mFin.uniforms; u.t.value = main.texture; u.tb.value = low; u.tdof.value = half.texture; u.useDof.value = useDof ? 1 : 0; u.bloom.value = fx.bloom * (LV > 5 ? .24 : .28); u.exposure.value = fx.exposure; u.vig.value = fx.vig; u.time.value = (time || 0) % 10;
    pass(mFin, null); renderer.toneMapping = tm;
  };
  return fx;
};
