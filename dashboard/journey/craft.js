/* 夜航・外景旅程（工藝：材質、燈光、人、樹）
 * 各站共用的質感零件。原則照 reference/art/STYLE.md：動畫電影劇照，不是玩具模型。
 *   建築要有真材質（木紋、灰泥、瓦、石），只有人物風格化（圓潤、大眼）。光是暖主光對冷環境，濕地會反光。
 * 這裡做四件事：
 *   1. surface()：替材質加上木石的細紋、牆腳的髒污、屋瓦的瓦壟，再把「燈光圖」的暖光疊上去。
 *   2. lightmap()：一站一張燈光圖。每盞燈籠在圖上點一圈光，地面、牆面、人、樹都照這張圖受光。
 *      幾百盞燈也只多一次貼圖取樣，手機跑得動，不用靠關燈省效能。
 *   3. figure()／crowd()：站上的人。大頭、大眼、有手有腳、穿大衣圍圍巾，會走路擺手。
 *   4. canopy()：樹冠，一團一團有起伏的葉叢，底下暗、頂上亮。
 */
(function () {
'use strict';
const JY = window.JY; if (!JY || JY.failed) return;
const T = JY.T, G = JY.G, TIER = JY.TIER, U = JY.SKYU;
const CR = JY.craft = {};

/* ---------- 細紋貼圖：一張可以重複鋪的雜訊，木紋、石面、灰泥都從它變出來 ---------- */
const DET = (() => { const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'), im = g.createImageData(n, n), R = JY.rng(41);
  const lat = (m) => { const a = new Float32Array(m * m); for (let i = 0; i < m * m; i++) a[i] = R(); return (x, y) => { x *= m; y *= m; const i = Math.floor(x), j = Math.floor(y); let fx = x - i, fy = y - j; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const p = (ii, jj) => a[((jj % m + m) % m) * m + ((ii % m + m) % m)]; return (p(i, j) * (1 - fx) + p(i + 1, j) * fx) * (1 - fy) + (p(i, j + 1) * (1 - fx) + p(i + 1, j + 1) * fx) * fy; }; };
  const o = [lat(8), lat(16), lat(32), lat(64), lat(128)], s = [lat(4), lat(96)];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n, v = y / n; let f = 0, a = .5; for (const l of o) { f += a * l(u, v); a *= .5; }
    const streak = s[0](u, v * .12) * .6 + s[1](u, v * .06) * .4, k = (y * n + x) * 4;      // R：均勻的雜訊；G：一條一條的紋路（木紋、雨痕）
    im.data[k] = f * 255; im.data[k + 1] = streak * 255; im.data[k + 2] = o[4](u, v) * 255; im.data[k + 3] = 255; }
  g.putImageData(im, 0, 0); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.NoColorSpace; t.anisotropy = 4; return t; })();
const BLACK = (() => { const t = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); t.needsUpdate = true; return t; })();

/* ---------- 燈光圖 ---------- */
const LU = CR.LU = { uDet: { value: DET }, uLM: { value: BLACK }, uLD: { value: BLACK }, uLMo: { value: new T.Vector2() }, uLMr: { value: new T.Vector4(0, 0, 1, 1) }, uLMK: { value: 0 }, uLMg: { value: -1 }, uWet: { value: 0 }, uTime: U.uTime };
/* 圖上的範圍 x0..x1、y0..y1（公尺），ppm 是每公尺幾個像素 */
CR.lightmap = (x0, y0, x1, y1, ppm) => {
  const w = Math.round((x1 - x0) * ppm), h = Math.round((y1 - y0) * ppm), mk = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'lighter'; return g; };
  const gp = mk(), gd = mk(), X = x => (x - x0) * ppm, Y = y => (y1 - y) * ppm;
  const lm = { rect: [x0, y0, 1 / (x1 - x0), 1 / (y1 - y0)],
    /* 一盞燈：位置、照得多遠（公尺）、多亮、顏色（0–255） */
    add(x, y, r, k, col) { col = col || [255, 176, 96]; const cx = X(x), cy = Y(y), rr = r * ppm, c = a => 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',' + a + ')';
      const a = gp.createRadialGradient(cx, cy, 0, cx, cy, rr); a.addColorStop(0, c(.55 * k)); a.addColorStop(.22, c(.36 * k)); a.addColorStop(.5, c(.16 * k)); a.addColorStop(.8, c(.04 * k)); a.addColorStop(1, c(0)); gp.fillStyle = a; gp.fillRect(cx - rr, cy - rr, rr * 2, rr * 2);
      const dr = Math.max(2, .34 * ppm), b = gd.createRadialGradient(cx, cy, 0, cx, cy, dr); b.addColorStop(0, c(Math.min(1, .9 * k))); b.addColorStop(.5, c(.3 * k)); b.addColorStop(1, c(0)); gd.fillStyle = b; gd.fillRect(cx - dr, cy - dr, dr * 2, dr * 2); },
    /* 一條光（窗戶透出來的、整排攤位） */
    bar(xa, ya, xb, yb, r, k, col) { const n = Math.max(1, Math.round(Math.hypot(xb - xa, yb - ya) / (r * .5))); for (let i = 0; i <= n; i++) lm.add(xa + (xb - xa) * i / n, ya + (yb - ya) * i / n, r, k / Math.sqrt(n + 1) * 1.6, col); },
    done() { const mkT = g => { const t = new T.CanvasTexture(g.canvas); t.colorSpace = T.SRGBColorSpace; t.minFilter = t.magFilter = T.LinearFilter; t.generateMipmaps = false; return t; }; lm.tex = mkT(gp); lm.dots = mkT(gd); return lm; },
    /* 每格呼叫：這張圖的原點現在在世界的哪裡、燈開幾分、地面多濕 */
    /* 離開這一站時關燈：只有這張圖還是現在用的那張才關，免得關到別站的燈 */
    off() { if (LU.uLM.value === lm.tex) LU.uLMK.value = 0; },
    use(ox, oz, k, ground, wet) { LU.uLM.value = lm.tex; LU.uLD.value = lm.dots; LU.uLMo.value.set(ox, oz); LU.uLMr.value.set(lm.rect[0], lm.rect[1], lm.rect[2], lm.rect[3]); LU.uLMK.value = k; LU.uLMg.value = ground; LU.uWet.value = wet == null ? 0 : wet; } };
  return lm;
};
CR.lightsOff = () => { LU.uLMK.value = 0; };

/* ---------- 材質加工 ----------
 * kind：'prop' 一般的木石牆；'roof' 屋瓦；'ground' 石板地（濕的時候照出燈）；'soft' 人和樹（只受光，不加紋路） */
CR.surface = (mat, kind) => {
  kind = kind || 'prop';
  mat.onBeforeCompile = sh => { Object.assign(sh.uniforms, LU);
    sh.vertexShader = 'varying vec3 vLW;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
{ vec4 lw_=vec4(transformed,1.);
#ifdef USE_INSTANCING
  lw_=instanceMatrix*lw_;
#endif
  vLW=(modelMatrix*lw_).xyz; }`);
    sh.fragmentShader = `uniform sampler2D uDet,uLM,uLD; uniform vec2 uLMo; uniform vec4 uLMr; uniform float uLMK,uLMg,uWet,uTime; varying vec3 vLW;
vec3 det3(vec3 p, vec3 n){ vec3 w=abs(n); w/=(w.x+w.y+w.z); return texture2D(uDet,p.zy).rgb*w.x+texture2D(uDet,p.xz).rgb*w.y+texture2D(uDet,p.xy).rgb*w.z; }
` + sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{ vec3 nW=inverseTransformDirection(normal,viewMatrix);
  vec2 lp=vec2(vLW.x-uLMo.x,uLMo.y-vLW.z), luv=(lp-uLMr.xy)*uLMr.zw; float inb=step(0.,luv.x)*step(luv.x,1.)*step(0.,luv.y)*step(luv.y,1.);
${kind === 'prop' ? `
  /* 木石的細紋：大塊的深淺、沿著木頭方向的紋路，牆腳比較髒 */
  vec3 d=det3(vLW*.21,nW); vec3 d2=det3(vLW*vec3(.9,.12,.9),nW);
  float up=smoothstep(.6,.95,abs(nW.y));
  diffuseColor.rgb*=.8+.3*d.r+.16*(mix(d2.g,d.b,up)-.5);
  roughnessFactor=clamp(roughnessFactor+(d.r-.5)*.3,.2,1.);
  float foot=smoothstep(uLMg+1.3,uLMg-.1,vLW.y)*(1.-up)*inb; diffuseColor.rgb*=1.-.3*foot*(.5+d.b);
` : kind === 'roof' ? `
  /* 屋瓦：一壟一壟順著斜面往下，每一排壓住下一排，瓦上有青苔和舊痕 */
  vec3 rd=normalize(vec3(nW.z,0.,-nW.x)+vec3(1e-4,0.,0.)); float along=dot(vLW,rd), sl=vLW.y/max(sqrt(1.-nW.y*nW.y),.15);
  float slope=step(.2,nW.y)*step(nW.y,.985);
  float rowf=sl*2.9, row=fract(rowf), colf=along*2.6, cu=abs(fract(colf)-.5)*2.;
  float sh_=mix(.5,1.,smoothstep(0.,.3,row))*(.74+.36*sqrt(1.-cu*cu*.92));
  vec3 d=det3(vLW*.3,nW); float id=fract(sin(floor(rowf)*12.9+floor(colf)*78.2)*43758.5);
  diffuseColor.rgb*=mix(1.,sh_*(1.05+.4*id),slope)*(.86+.3*d.r);
  diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.72,.95,.7),slope*smoothstep(.56,.75,d.b)*.5);
  roughnessFactor=clamp(mix(roughnessFactor,.42+.3*id,slope)-uWet*.18,.15,1.);
` : kind === 'ground' ? `
  vec3 d=det3(vLW*.33,nW); diffuseColor.rgb*=.86+.24*d.r; roughnessFactor=clamp(roughnessFactor-uWet*.42*(.4+d.b),.08,1.);
` : kind === 'leaf' ? `
  /* 葉叢：一小片一小片的深淺，底下暗、迎光的邊緣亮一點 */
  vec3 d=det3(vLW*1.7,nW); vec3 d2=det3(vLW*.45,nW);
  diffuseColor.rgb*=(.5+.75*d.b)*(.75+.5*d2.r)*mix(.5,1.08,smoothstep(-.5,.7,nW.y));
  roughnessFactor=.9;
` : ''}
  if(uLMK>.001 && inb>.5){
    vec3 lm=texture2D(uLM,luv).rgb; float hgt=max(vLW.y-uLMg,0.);
    /* 牆面朝著燈的那一邊比較亮：用燈光圖哪邊比較亮當作光的方向 */
    float e=1.6; vec2 gr=vec2(dot(texture2D(uLM,luv+vec2(e*uLMr.z,0.)).rgb,vec3(.4))-dot(lm,vec3(.4)),dot(texture2D(uLM,luv+vec2(0.,e*uLMr.w)).rgb,vec3(.4))-dot(lm,vec3(.4)));
    vec2 ld=gr/(length(gr)+.004); float face=clamp(.78+.42*dot(vec2(nW.x,-nW.z),ld),.42,1.2);
    float nf=mix(face*1.25,1.,smoothstep(.3,.9,nW.y))*mix(1.,${kind === 'leaf' ? '1.5' : '.35'},smoothstep(-.2,-.8,nW.y));
    float hf=exp(-hgt*${kind === 'leaf' ? '.34' : '.17'});
    lm=1.-exp(-lm*1.5); totalEmissiveRadiance+=diffuseColor.rgb*lm*(uLMK*1.25*hf*nf);
${kind === 'ground' ? `
    /* 濕石板照出燈籠：把燈在地上的倒影位置反推回去，取燈光圖上那一點；石縫把倒影拉成一條一條 */
    vec3 vv=cameraPosition-vLW; float ch=max(vv.y,.4); vec2 dn=(texture2D(uDet,vLW.xz*.045).rg-.5)*.9;
    vec3 refl=vec3(0.); for(int i=0;i<5;i++){ float lh=1.5+float(i)*.42; vec2 off=-vv.xz*(lh/ch)+dn; vec2 rp=lp+vec2(off.x,-off.y); vec2 ruv=(rp-uLMr.xy)*uLMr.zw; refl+=texture2D(uLD,ruv).rgb+texture2D(uLM,ruv).rgb*.2; }
    float fr=pow(1.-clamp(normalize(vv).y,0.,1.),2.2); float wetk=uWet*smoothstep(.8,.3,roughnessFactor);
    totalEmissiveRadiance+=refl*uLMK*(.1+.95*fr)*wetk*.6;
` : ''}
  }
}`); };
  mat.customProgramCacheKey = () => 'craft-' + kind; return mat;
};
const mk = (kind, o) => CR.surface(new T.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: .78, metalness: 0, envMapIntensity: .6 }, o || {})), kind);
CR.mWall = mk('prop'); CR.mRoof = mk('roof', { roughness: .55, envMapIntensity: .9 }); CR.mSoft = mk('soft', { roughness: .7, envMapIntensity: .45 }); CR.mLeaf = mk('leaf', { roughness: .9, envMapIntensity: .25 });

/* ---------- 人 ----------
 * 身高約 1.55 公尺，三頭身。身體那一半（大衣、褲子、鞋）可以一個人一個顏色；頭那一半（臉、頭髮、手、圍巾）顏色固定。
 * hair：0 短髮、1 包頭、2 毛線帽、3 鴨舌帽；pose：0 站、1 坐、2 蹲 */
const sp = (r, hex, x, y, z, sx, sy, sz, ws, hs) => G.paint(G.tf(new T.SphereGeometry(r, ws || 10, hs || 7), x, y, z, 0, 0, 0, sx || 1, sy || sx || 1, sz || sx || 1), hex);
const cy = (rt, rb, h, seg, hex, x, y, z, rx, ry, rz) => G.cyl(rt, rb, h, seg, hex, x, y, z, rx, ry, rz);
const HI = TIER === 2;
CR.figure = (hair, pose, scarf, ownHat) => {
  const B = [], H = [], seat = pose === 1, crouch = pose === 2, dy = seat ? -.22 : crouch ? -.34 : 0, lean = crouch ? .32 : 0;
  const SKIN = 0xf3d6ba, HAIR = [0x3b2a22, 0x2a2020, 0x4a3426, 0x5a4636][hair % 4], DARK = 0x191412;
  /* 腿與鞋 */
  [-1, 1].forEach(s => { if (seat) { B.push(cy(.085, .09, .36, 8, 0x5a5a60, s * .1, .5, .2, Math.PI / 2), cy(.075, .08, .4, 8, 0x5a5a60, s * .1, .28, .38)); B.push(sp(.09, 0x26221f, s * .1, .07, .43, 1, .62, 1.5, 8, 5)); }
    else if (crouch) { B.push(cy(.085, .09, .3, 8, 0x5a5a60, s * .11, .3, .14, 1.1), cy(.075, .08, .28, 8, 0x5a5a60, s * .11, .16, .06, -.5)); B.push(sp(.09, 0x26221f, s * .11, .06, .12, 1, .62, 1.5, 8, 5)); }
    else { B.push(cy(.078, .085, .44, 8, 0x5a5a60, s * .1, .27, 0)); B.push(sp(.09, 0x26221f, s * .1, .06, .03, 1, .62, 1.5, 8, 5)); } });
  /* 大衣：上窄下寬，下襬蓋到膝上；肩膀圓的 */
  const body = [cy(.185, .3, .56, HI ? 14 : 10, 0xffffff, 0, .73 + dy, 0), sp(.2, 0xffffff, 0, 1.0 + dy, 0, 1.08, .52, .86, 12, 6), cy(.31, .3, .05, HI ? 14 : 10, 0xd8d8d8, 0, .46 + dy, 0)];
  /* 手臂 */
  [-1, 1].forEach(s => { const fw = seat || crouch ? .5 : 0; body.push(cy(.062, .07, .42, 7, 0xf0f0f0, s * .265, .79 + dy, fw * .1, -fw, 0, s * .13)); H.push(sp(.062, SKIN, s * .3, .575 + dy + fw * .09, fw * .24, 1, 1, 1, 7, 5)); });
  if (lean) body.forEach(g => G.tf(g, 0, 0, 0, lean)); B.push.apply(B, body);
  const hy = 1.3 + dy - lean * .12, hz = lean * .32;
  if (scarf) H.push(G.paint(G.tf(new T.TorusGeometry(.165, .07, 6, 14), 0, 1.035 + dy - lean * .05, hz * .6, Math.PI / 2), scarf), G.box(.11, .26, .06, scarf, .1, .9 + dy, .17 + hz * .6, .2, 0, .12));
  /* 頭：大、圓，臉頰略寬 */
  H.push(sp(.27, SKIN, 0, hy, hz, 1.03, .96, .98, HI ? 16 : 12, HI ? 12 : 8));
  /* 眼睛：大而亮；嘴巴一小點；臉頰一點紅 */
  [-1, 1].forEach(s => { H.push(sp(.046, DARK, s * .105, hy + .0, hz + .238, 1, 1.32, .5, 8, 6), sp(.015, 0xffffff, s * .092, hy + .03, hz + .264, 1, 1, 1, 5, 4), sp(.05, 0xe9a59a, s * .185, hy - .075, hz + .2, 1, .55, .4, 6, 4)); });
  H.push(sp(.016, 0x8a4a40, 0, hy - .1, hz + .262, 1.6, .6, .5, 5, 4));
  /* 頭髮與帽子 */
  if (hair === 0) { H.push(sp(.285, HAIR, 0, hy + .06, hz - .03, 1.03, .86, 1.0, 14, 9)); H.push(sp(.13, HAIR, -.12, hy + .19, hz + .15, 1.3, .6, .9, 8, 5), sp(.13, HAIR, .1, hy + .2, hz + .16, 1.2, .55, .9, 8, 5)); }
  else if (hair === 1) { H.push(sp(.285, HAIR, 0, hy + .05, hz - .04, 1.03, .88, 1.0, 14, 9), sp(.11, HAIR, 0, hy + .31, hz - .1, 1, .9, 1, 8, 6)); H.push(sp(.12, HAIR, -.13, hy + .17, hz + .15, 1.2, .7, .9, 8, 5), sp(.12, HAIR, .13, hy + .17, hz + .15, 1.2, .7, .9, 8, 5), sp(.03, 0xf6efe0, .19, hy + .2, hz + .12, 1, 1, 1, 5, 4)); }
  else if (hair === 2) { const hat = ownHat ? H : B; hat.push(sp(.29, ownHat ? 0xd9a441 : 0xf2f2f2, 0, hy + .09, hz - .02, 1.03, .8, 1.02, 14, 9), G.paint(G.tf(new T.TorusGeometry(.262, .045, 6, 16), 0, hy + .07, hz - .01, Math.PI / 2 - .12), ownHat ? 0xc48f2f : 0xc8c8c8)); H.push(sp(.07, 0xf3ecdc, 0, hy + .36, hz - .03, 1, 1, 1, 7, 5), sp(.2, HAIR, 0, hy - .06, hz - .16, 1.1, .8, .7, 8, 5)); }
  else { H.push(sp(.285, HAIR, 0, hy + .03, hz - .05, 1.02, .88, .98, 12, 8), cy(.26, .28, .1, 12, 0x3a3f4a, 0, hy + .2, hz - .01), sp(.27, 0x3a3f4a, 0, hy + .22, hz - .01, 1, .42, 1, 12, 5), G.box(.34, .03, .2, 0x2a2e36, 0, hy + .16, hz + .24, .12)); }
  return { body: G.merge(B), head: G.merge(H) };
};
/* 人群：一批同款的人只畫兩次。每個人可以有自己的顏色、站姿，走路的人會擺腿 */
const mFig = CR.surface(new T.MeshStandardMaterial({ vertexColors: true, roughness: .74, metalness: 0, envMapIntensity: .4 }), 'soft');
{ const base = mFig.onBeforeCompile; mFig.onBeforeCompile = sh => { base(sh);
    sh.vertexShader = 'attribute vec3 aAni; uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
{ float ph_=uTime*aAni.z+aAni.x, am_=aAni.y;
  transformed.x+=sin(uTime*.8+aAni.x*3.)*.012*position.y;                                       /* 站著的人輕輕晃 */
  float lg_=(1.-smoothstep(.3,.5,position.y))*sign(position.x)*am_;                             /* 腿：一前一後 */
  transformed.z+=sin(ph_)*lg_*.2*(1.-position.y*1.6); transformed.y+=max(0.,sin(ph_)*sign(position.x))*lg_*sign(position.x)*.05;
  float ar_=smoothstep(.2,.27,abs(position.x))*(1.-smoothstep(.9,1.02,position.y))*step(position.y,1.02)*am_; /* 手：跟腿反方向 */
  transformed.z-=sin(ph_)*sign(position.x)*ar_*(1.02-position.y)*.42;
  transformed.y+=abs(sin(ph_))*am_*.03; }`); }; mFig.customProgramCacheKey = () => 'craft-fig'; }
CR.mFig = mFig;
CR.crowd = (fig, max) => {
  const ani = new T.InstancedBufferAttribute(new Float32Array(max * 3), 3), mkM = g => { const gg = g.clone(); gg.setAttribute('aAni', ani); const m = new T.InstancedMesh(gg, mFig, max); m.count = 0; m.frustumCulled = false; m.castShadow = true; return m; };
  const body = mkM(fig.body), head = mkM(fig.head), g = new T.Group(); g.add(body, head);
  const _m = new T.Matrix4(), _q = new T.Quaternion(), _p = new T.Vector3(), _s = new T.Vector3(), _e = new T.Euler(), W = new T.Color(1, 1, 1);
  const c = { group: g, n: 0, max,
    clear() { c.n = 0; },
    /* 放一個人：位置、朝向、大小、衣服顏色；walk 是走路的步頻（0 就是站著） */
    put(x, y, z, ry, s, col, phase, walk) { if (c.n >= max) return -1; const i = c.n++; _e.set(0, ry, 0); _q.setFromEuler(_e); _m.compose(_p.set(x, y, z), _q, _s.set(s, s, s)); body.setMatrixAt(i, _m); head.setMatrixAt(i, _m); body.setColorAt(i, col); head.setColorAt(i, W);
      ani.setXYZ(i, phase || 0, walk ? 1 : 0, walk || 0); return i; },
    move(i, x, y, z, ry, s) { _e.set(0, ry, 0); _q.setFromEuler(_e); _m.compose(_p.set(x, y, z), _q, _s.set(s, s, s)); body.setMatrixAt(i, _m); head.setMatrixAt(i, _m); },
    commit() { body.count = head.count = c.n; body.instanceMatrix.needsUpdate = head.instanceMatrix.needsUpdate = true; if (body.instanceColor) body.instanceColor.needsUpdate = true; if (head.instanceColor) head.instanceColor.needsUpdate = true; ani.needsUpdate = true; },
    touch() { body.instanceMatrix.needsUpdate = head.instanceMatrix.needsUpdate = true; } };
  return c;
};
/* 衣服的顏色：低彩的木色、藍灰、奶油白，偶爾一件紫或琥珀 */
CR.CLOTH = [0x6f5444, 0x3f5068, 0xd3c6a8, 0x5d4c74, 0x56695a, 0x8d877b, 0x34404f, 0xb98a55, 0x7a4a42, 0x9aa3a8].map(h => new T.Color(h));
CR.SCARF = [0xe8dcc0, 0xc98a3c, 0x7a5a9a, 0xb5483a];

/* ---------- 樹冠：有起伏的葉叢。顏色交給每一團自己的顏色（跟著季節換） ---------- */
CR.canopy = () => { const g = new T.IcosahedronGeometry(1, TIER === 2 ? 3 : TIER === 1 ? 2 : 1), p = g.attributes.position, n = g.attributes.normal, col = new Float32Array(p.count * 3), v = new T.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); const f = JY.fbm(v.x * 2.1 + 3 + v.y, v.z * 2.1 + 7 - v.y * .7, 3), b = JY.vn(v.x * 7 + v.y * 5, v.z * 7 - v.y * 3);
    const r = .72 + .42 * f + .16 * b; n.setXYZ(i, v.x, v.y * .9 + .12, v.z); p.setXYZ(i, v.x * r, v.y * r * .86, v.z * r);
    const k = (.5 + .6 * JY.clamp(v.y * .5 + .5, 0, 1)) * (.82 + .3 * b); col[i * 3] = k; col[i * 3 + 1] = k; col[i * 3 + 2] = k * .96; }
  g.setAttribute('color', new T.BufferAttribute(col, 3)); return g; };
/* 樹幹：主幹加三根往上岔的枝 */
CR.trunk = () => G.merge([G.cyl(.14, .26, 2.4, 7, 0xffffff, 0, 1.2, 0), G.cyl(.07, .12, 1.7, 5, 0xffffff, .42, 2.7, .1, 0, 0, -.55), G.cyl(.06, .11, 1.6, 5, 0xffffff, -.4, 2.7, -.12, .1, 0, .55), G.cyl(.06, .1, 1.5, 5, 0xffffff, .05, 2.9, .35, .5, 0, 0)]);
})();
