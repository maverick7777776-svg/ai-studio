/* 夜航・外景旅程（核心）
 * 畫質分級、路線與色彩腳本、天空、水面與倒影、後製。
 * 引擎：three.js r160（MIT，dashboard/vendor/three.min.js）。所有畫面都在瀏覽器裡用程式與著色器算出，沒有外部素材。
 * 座標：x 沿著軌道（列車往 +x 開），y 向上，z 是橫向（+z 在行進方向右手邊），單位公尺。
 * 列車永遠在原點附近，世界往 -x 流動；S 是車頭在路線上的里程（0 到 L，一圈接回起點）。
 */
(function () {
'use strict';
const T = THREE;
const Q = new URLSearchParams(location.search);
const JY = window.JY = { T, Q };

/* ---------- 小工具 ---------- */
const clamp = JY.clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const mix = JY.mix = (a, b, t) => a + (b - a) * t;
const smooth = JY.smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const sstep = JY.sstep = (a, b, x) => smooth((x - a) / (b - a));
const mod = JY.mod = (x, m) => ((x % m) + m) % m;
JY.rng = seed => { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
function hsh(i, j) { let n = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; }
const vn = JY.vn = (x, z) => { const i = Math.floor(x), j = Math.floor(z); let fx = x - i, fz = z - j; fx = fx * fx * (3 - 2 * fx); fz = fz * fz * (3 - 2 * fz);
  return mix(mix(hsh(i, j), hsh(i + 1, j), fx), mix(hsh(i, j + 1), hsh(i + 1, j + 1), fx), fz); };
JY.fbm = (x, z, o) => { let a = .5, s = 0; for (let k = 0; k < (o || 4); k++) { s += a * vn(x, z); x = x * 2.03 + 17.1; z = z * 2.03 + 9.2; a *= .5; } return s; };

/* ---------- 畫質分級 ---------- */
const PHONE = ((('ontouchstart' in window) || navigator.maxTouchPoints > 0) && Math.min(innerWidth, innerHeight) < 820) || Math.min(innerWidth, innerHeight) < 500;
const TIER = JY.TIER = Q.has('low') ? 0 : Q.has('hi') ? 2 : PHONE ? 1 : 2;
JY.PHONE = PHONE;
JY.SHOT = Q.has('shot');            // 截圖模式：不自己跑動畫，由外部呼叫 JY.step()

const canvas = document.getElementById('view');
let renderer;
try { renderer = new T.WebGLRenderer({ canvas, antialias: TIER === 0, powerPreference: 'high-performance', alpha: false }); }
catch (e) { JY.failed = true; const f = document.getElementById('fail'); if (f) f.style.display = 'grid'; return; }
JY.renderer = renderer;
renderer.shadowMap.enabled = TIER > 0; renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.toneMapping = T.NoToneMapping;       // 色調映射在後製最後一步自己做
renderer.localClippingEnabled = false;
const scene = JY.scene = new T.Scene();
const camera = JY.camera = new T.PerspectiveCamera(35, 1, 0.3, 6000);

/* ---------- 路線 ---------- */
const SEG = JY.SEG = 1600, L = JY.L = SEG * 4;
JY.BIOMES = [
  { id: 'salt', name: '鹽田暮色', clock: '17:48', line: '最後一點日光，沉進一格一格的鹽田裡。' },
  { id: 'gorge', name: '雨夜峽橋', clock: '23:10', line: '崖壁上的人家還亮著，橋在雨裡發亮。' },
  { id: 'snow', name: '雪原極光', clock: '03:20', line: '冰層底下，有發光的東西慢慢游過。' },
  { id: 'sea', name: '黎明海線', clock: '05:36', line: '月亮下班，太陽還沒打卡。' }
];
const K = Math.PI * 2 / L;
const zRaw = x => 70 * Math.sin(K * 2 * x + .6) + 26 * Math.sin(K * 5 * x + 2.1) + 10 * Math.sin(K * 11 * x + 4.0);
const BR0 = 2400, Z_BR = zRaw(BR0);                 // 峽谷大橋中心：這一段把彎道拉直
const straight = x => { const d = Math.abs(mod(x - BR0 + L / 2, L) - L / 2); return 1 - sstep(190, 420, d); };
const Zt = JY.Zt = x => { const m = straight(x); return mix(zRaw(x), Z_BR, m); };
JY.dZt = x => (Zt(x + .5) - Zt(x - .5));
JY.BR0 = BR0;
/* 目前位置落在哪一段、和鄰段混多少 */
const BLEND = 230;
JY.biomeAt = x => { x = mod(x, L); const f = x / SEG, i = Math.floor(f), u = (f - i) * SEG; let j = i, k = 0;
  if (u < BLEND) { j = (i + 3) % 4; k = .5 * smooth(1 - u / BLEND); } else if (u > SEG - BLEND) { j = (i + 1) % 4; k = .5 * smooth((u - (SEG - BLEND)) / BLEND); }
  return { i, j, k, u }; };
/* 四段的權重（地形混合用，交界處各佔一半） */
JY.weights = x => { const b = JY.biomeAt(x), w = [0, 0, 0, 0]; w[b.i] += 1 - b.k; w[b.j] += b.k; return w; };

/* ---------- 色彩腳本：每一段一組光與色 ---------- */
const C = h => new T.Color(h), V = (x, y, z) => new T.Vector3(x, y, z).normalize();
const PAL = JY.PAL = [
  { // 鹽田暮色：金、珊瑚、藍紫
    zen: C(0x46549a), mid: C(0xf09a6c), hor: C(0xffd488), sunDir: V(.42, .055, -.9), sunCol: C(0xffd49a), sunDisc: 1, glow: 1.25,
    cloudLit: C(0xffb673), cloudShade: C(0x8d5d86), cover: .52, stars: 0, aurora: 0, moon: 0, moonDir: V(-.7, .1, .6), mtn: .035, mtnCol: C(0x7a5f86),
    fog: C(0xf3b98c), fogDen: .00105, hemiSky: C(0xffcfa0), hemiGnd: C(0x6a5a80), hemiInt: 1.0, key: C(0xffb468), keyInt: 2.3,
    deep: C(0x2c3558), ripple: .22, exposure: 1.0, shadowTint: C(0x2a2058), highTint: C(0xffe2a8), win: 1.0, head: .5, rain: 0, snow: 0, dust: 1, smokeLit: C(0xffd2a8), smokeShade: C(0x8a6676), paint: .62
  },
  { // 雨夜峽橋：墨藍、青綠，暖色只留給燈
    zen: C(0x070b18), mid: C(0x10203a), hor: C(0x284a66), sunDir: V(.25, .5, -.6), sunCol: C(0x7f9fc0), sunDisc: 0, glow: .05,
    cloudLit: C(0x36566f), cloudShade: C(0x0a101c), cover: .93, stars: 0, aurora: 0, moon: 0, moonDir: V(-.7, .1, .6), mtn: .2, mtnCol: C(0x0b1520),
    fog: C(0x1a3044), fogDen: .0019, hemiSky: C(0x48708f), hemiGnd: C(0x101a26), hemiInt: 1.0, key: C(0x86a8d0), keyInt: 1.0,
    deep: C(0x06121c), ripple: .9, exposure: 1.18, shadowTint: C(0x02121c), highTint: C(0xffb878), win: 3.2, head: 1, rain: 1, snow: 0, dust: 0, smokeLit: C(0x6a8098), smokeShade: C(0x16202e), paint: .28
  },
  { // 雪原極光：靛藍、青綠光、雪白
    zen: C(0x040824), mid: C(0x0c1a4e), hor: C(0x2f438e), sunDir: V(-.3, .5, -.81), sunCol: C(0xdfe8ff), sunDisc: .45, glow: .3,
    cloudLit: C(0x3d4f96), cloudShade: C(0x0e1638), cover: .16, stars: 1, aurora: 1, moon: 0, moonDir: V(-.7, .1, .6), mtn: .085, mtnCol: C(0x1a2760),
    fog: C(0x1e2d6c), fogDen: .00095, hemiSky: C(0x4266c0), hemiGnd: C(0x1c2650), hemiInt: .85, key: C(0xa8c0ff), keyInt: .95,
    deep: C(0x0a1846), ripple: .1, exposure: 1.22, shadowTint: C(0x0a1046), highTint: C(0xc4ffea), win: 3.0, head: 1, rain: 0, snow: 1, dust: 0, smokeLit: C(0xb8c8f4), smokeShade: C(0x2a3a78), paint: .36
  },
  { // 黎明海線：玫瑰、蜜桃、淡藍紫
    zen: C(0x4660b6), mid: C(0xee92a6), hor: C(0xffd7a6), sunDir: V(.82, .02, -.57), sunCol: C(0xffd2a4), sunDisc: 1, glow: 1.0,
    cloudLit: C(0xffc2b2), cloudShade: C(0x8a82c4), cover: .4, stars: .1, aurora: 0, moon: 1, moonDir: V(-.72, .075, .69), mtn: .02, mtnCol: C(0x8a86c0),
    fog: C(0xe9b2bc), fogDen: .00098, hemiSky: C(0xffd2d2), hemiGnd: C(0x6a72a4), hemiInt: 1.0, key: C(0xffc294), keyInt: 1.7,
    deep: C(0x3c4c86), ripple: .5, exposure: 1.0, shadowTint: C(0x3a3a84), highTint: C(0xffead4), win: .9, head: .35, rain: 0, snow: 0, dust: .5, smokeLit: C(0xffdcd0), smokeShade: C(0x8e7c9a), paint: .58
  }
];
const pal = JY.pal = {}; for (const k in PAL[0]) { const v = PAL[0][k]; pal[k] = (v && v.clone) ? v.clone() : v; }
JY.state = { S: Q.has('s') ? +Q.get('s') : 60, v: 30, vTarget: 30, time: 0, flash: 0, biome: 0, mirrorY: -1.5, mirrorOn: true };

/* ---------- 共用的天空著色器（天空球與水面倒影都用同一份） ---------- */
const U = JY.SKYU = {
  uZen: { value: pal.zen }, uMid: { value: pal.mid }, uHor: { value: pal.hor }, uSunDir: { value: pal.sunDir }, uSunCol: { value: pal.sunCol },
  uCloudLit: { value: pal.cloudLit }, uCloudShade: { value: pal.cloudShade }, uFogCol: { value: pal.fog }, uMoonDir: { value: pal.moonDir }, uMtnCol: { value: pal.mtnCol },
  uSunDisc: { value: 1 }, uGlow: { value: 1 }, uCover: { value: .5 }, uStars: { value: 0 }, uAurora: { value: 0 }, uMoon: { value: 0 }, uMtn: { value: .03 },
  uTime: { value: 0 }, uS: { value: 0 }, uFlash: { value: 0 }, uFogDen: { value: .001 }
};
const OCT = TIER === 2 ? 5 : TIER === 1 ? 4 : 3;
const SKY_GLSL = JY.SKY_GLSL = `
precision highp float;
uniform vec3 uZen,uMid,uHor,uSunDir,uSunCol,uCloudLit,uCloudShade,uFogCol,uMoonDir,uMtnCol;
uniform float uSunDisc,uGlow,uCover,uStars,uAurora,uMoon,uMtn,uTime,uS,uFlash,uFogDen;
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float h31(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float vn2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float vn3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm2(vec2 p){ float a=.5,s=0.; for(int i=0;i<${OCT};i++){ s+=a*vn2(p); p=p*2.03+vec2(17.1,9.2); a*=.5; } return s; }
float fbm2l(vec2 p){ float a=.5,s=0.; for(int i=0;i<3;i++){ s+=a*vn2(p); p=p*2.03+vec2(17.1,9.2); a*=.5; } return s; }
float fbm3(vec3 p){ float a=.5,s=0.; for(int i=0;i<${TIER === 2 ? 4 : 3};i++){ s+=a*vn3(p); p=p*2.02+vec3(11.3,5.7,8.1); a*=.5; } return s; }
vec3 skyColor(vec3 d, float detail){
  float h=d.y; float hp=max(h,0.);
  vec3 col=mix(uHor,uMid,smoothstep(0.,.13,hp)); col=mix(col,uZen,smoothstep(.07,.46,hp));
  float sd=max(dot(d,uSunDir),0.);
  /* 星星 */
  if(uStars>.01 && h>0.){
    vec3 p=d*210.; vec3 ip=floor(p); float r=h31(ip); float s=step(.9915,r);
    float tw=.55+.45*sin(uTime*(1.+r*4.)+r*60.); float dd=length(fract(p)-.5);
    col+=vec3(.85,.9,1.)*s*smoothstep(.3,0.,dd)*tw*uStars*2.2*smoothstep(0.,.15,h);
    vec3 p2=d*70.; vec3 ip2=floor(p2); float r2=h31(ip2+7.); float s2=step(.996,r2); float d2=length(fract(p2)-.5);
    col+=mix(vec3(1.,.85,.7),vec3(.7,.85,1.),r2*40.-floor(r2*40.))*s2*(smoothstep(.16,0.,d2)*3.+smoothstep(.5,0.,d2)*.25)*uStars*smoothstep(0.,.15,h);
    float mw=exp(-pow(dot(d,normalize(vec3(.5,.35,.8)))*3.2,2.));
    col+=vec3(.25,.3,.6)*mw*fbm3(d*5.+2.)*uStars*.55;
  }
  /* 極光：垂掛的光簾，下緣清楚、往上淡出 */
  if(uAurora>.01 && h>.01){
    vec2 q=normalize(d.xz+vec2(1e-4)); vec3 au=vec3(0.);
    for(int i=0;i<3;i++){ float fi=float(i);
      float e0=.1+.09*fi+.11*vn2(q*(2.2+fi)+vec2(uTime*.012,fi*7.3))+.03*sin(q.x*9.+uTime*.2+fi);
      float ray=.3+.7*vn2(vec2(q.x*38.+q.y*21.,fi*3.+uTime*.07)); ray*=.55+.45*vn2(vec2(q.x*140.-q.y*90.,uTime*.3+fi)); ray*=.18+.82*smoothstep(.3,.72,vn2(q*2.1+vec2(fi*5.1,uTime*.02)));
      float band=smoothstep(e0-.01,e0+.018,h)*exp(-(h-e0)*(6.4-fi*1.1));
      float side=smoothstep(-.35,.5,-d.z+.25*vn2(q*3.+fi));
      vec3 c=mix(vec3(.12,1.,.6),vec3(.42,.35,1.),smoothstep(e0,e0+.42,h)+.25*fi);
      au+=c*band*ray*side*(1.-.25*fi);
    }
    col+=au*uAurora*.95;
  }
  /* 太陽與光暈 */
  col+=uSunCol*(smoothstep(.99955,.99985,sd)*3.2*uSunDisc+pow(sd,260.)*.7*uGlow+pow(sd,40.)*.3*uGlow+pow(sd,7.)*.12*uGlow);
  /* 落下的大月亮 */
  if(uMoon>.01){ float md=dot(d,uMoonDir); float R=.99795;
    float m=smoothstep(R,R+.00012,md);
    if(m>0.){ vec3 lp=(d-uMoonDir)*18.; float mare=fbm3(lp*1.4+3.); vec3 mc=mix(vec3(1.,.95,.84),vec3(.7,.64,.72),smoothstep(.4,.6,mare));
      float sink=smoothstep(-.01,.09,h); col=mix(col,mix(col,mc*1.12,.5+.5*sink),m*uMoon); }
    col+=vec3(1.,.95,.9)*pow(max(md,0.),600.)*.25*uMoon;
  }
  /* 雲：頭頂的雲層＋地平線上的積雲 */
  if(h>-.02){
    float y=hp+.09; vec2 uv=d.xz/y*.5+vec2(uTime*.004+uS*.00011,uTime*.0015);
    vec2 w=vec2(fbm2l(uv*1.3+3.1),fbm2l(uv*1.3+7.7))-.5;
    float n=detail>.5?fbm2(uv+w*1.3):fbm2l(uv+w*1.3);
    float thr=mix(.78,.26,uCover);
    float cov=smoothstep(thr,thr+.13,n)*smoothstep(0.,.07,h);
    float dens=smoothstep(thr,thr+.42,n);
    vec2 sdir=normalize(uSunDir.xz+vec2(1e-4));
    float n2=fbm2l(uv+w*1.3+sdir*.26);
    float lit=clamp(.5+(n-n2)*4.6,0.,1.);
    float prox=pow(sd,3.);
    vec3 litC=mix(uCloudLit,uSunCol*1.25,prox*.7);
    vec3 midC=mix(uCloudShade,uCloudLit,.5)*vec3(1.12,.86,.96);
    vec3 cc=mix(uCloudShade,midC,smoothstep(0.,.55,lit)); cc=mix(cc,litC,smoothstep(.45,1.,lit));
    cc=mix(cc,uCloudShade*.72,dens*prox*.55);                       /* 逆光的雲心比較暗 */
    cc+=uSunCol*(1.-dens)*(pow(sd,10.)*1.5+pow(sd,3.)*.25);         /* 薄邊透光：金邊 */
    cc+=uFlash*vec3(.55,.7,1.)*(.4+n);
    cc=mix(mix(uHor,cc,.6),cc,smoothstep(0.,.22,h));
    col=mix(col,cc,cov*(.95-.2*(1.-uCover)));
    /* 高空的絲雲 */
    float ci=fbm2l(uv*vec2(.3,1.5)+11.); col=mix(col,mix(uCloudLit,uSunCol,.3),smoothstep(.55,.85,ci)*.22*(1.-.85*uStars)*smoothstep(.05,.4,h)*(1.-cov));
    /* 地平線的積雲塔（手機上，水面倒影不算這一層，倒影本來就被波紋打散了） */
    if(detail>${TIER === 2 ? '-1.' : '.5'}){
    vec3 p3=vec3(d.x,d.y*2.6,d.z)*3.1+vec3(uS*.00006+uTime*.002,0.,0.);
    float t3=fbm3(p3+fbm3(p3*.7)*.6);
    float tw=smoothstep(.5,.62,t3-h*1.55+uCover*.14-.02)*smoothstep(-.01,.03,h);
    float t3b=fbm3(p3+uSunDir*.16); float l3=clamp(.5+(t3-t3b)*6.,0.,1.);
    vec3 tc=mix(uCloudShade,mix(uCloudShade,uCloudLit,.5)*vec3(1.12,.86,.96),smoothstep(0.,.5,l3)); tc=mix(tc,mix(uCloudLit,uSunCol*1.2,pow(sd,3.)*.6),smoothstep(.45,1.,l3));
    tc+=uSunCol*pow(sd,12.)*.6*(1.-smoothstep(.5,.75,t3-h*1.55+uCover*.14-.02))+uFlash*vec3(.5,.65,1.)*.6;
    tc=mix(uHor,tc,.35+.65*smoothstep(0.,.22,h));
    col=mix(col,tc,tw*.92); }
  }
  /* 遠山剪影：兩層，越遠越淡 */
  { vec2 q=normalize(d.xz+vec2(1e-4));
    float r1=uMtn*(.35+1.3*fbm2l(q*2.3+vec2(uS*.00004,3.)));
    float r2=uMtn*.55*(.3+1.4*fbm2l(q*5.1+vec2(uS*.0001,9.)));
    col=mix(col,mix(uHor,uMtnCol,.38),smoothstep(r1+.004,r1-.002,h));
    col=mix(col,mix(uFogCol,uMtnCol,.72),smoothstep(r2+.003,r2-.002,h));
  }
  /* 地平線的霧 */
  col=mix(col,uFogCol,exp(-max(h,0.)*30.)*.42);
  if(h<0.) col=mix(col,uFogCol,smoothstep(0.,-.05,h));
  col+=uFlash*vec3(.2,.26,.4)*.5;
  return col;
}`;

/* 天空球 */
const skyMat = new T.ShaderMaterial({
  uniforms: U, side: T.BackSide, depthWrite: false, depthTest: false, fog: false,
  vertexShader: `varying vec3 vDir; void main(){ vDir=position; vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position*100.,1.); gl_Position=p.xyww; }`,
  fragmentShader: SKY_GLSL + `varying vec3 vDir; void main(){ gl_FragColor=vec4(skyColor(normalize(vDir),1.),1.); }`
});
const sky = JY.sky = new T.Mesh(new T.SphereGeometry(1, 48, 24), skyMat); sky.frustumCulled = false; sky.renderOrder = -1000; scene.add(sky);

/* ---------- 燈光 ---------- */
const hemi = JY.hemi = new T.HemisphereLight(0xffffff, 0x444444, 1); scene.add(hemi);
const sun = JY.sun = new T.DirectionalLight(0xffffff, 1); scene.add(sun); scene.add(sun.target);
if (TIER > 0) { sun.castShadow = true; const sz = TIER === 2 ? 2048 : 1024; sun.shadow.mapSize.set(sz, sz);
  const sc = sun.shadow.camera; sc.left = -170; sc.right = 170; sc.top = 60; sc.bottom = -60; sc.near = 10; sc.far = 900; sun.shadow.bias = -.0006; sun.shadow.normalBias = .4; }
scene.fog = new T.FogExp2(0xffffff, .001);

/* ---------- 依里程混出目前的光與色 ---------- */
const _v = new T.Vector3();
JY.updatePalette = S => {
  const b = JY.biomeAt(S), A = PAL[b.i], B = PAL[b.j], k = b.k;
  for (const key in A) { const a = A[key], c = B[key];
    if (a.isColor) pal[key].copy(a).lerp(c, k);
    else if (a.isVector3) pal[key].copy(a).lerp(c, k).normalize();
    else pal[key] = mix(a, c, k); }
  JY.state.biome = b.i; JY.state.blend = b;
  /* 交界處的霧牆：把換景藏在霧裡 */
  const wall = 1 + 2.4 * Math.pow(k * 2, 2);
  U.uSunDisc.value = pal.sunDisc; U.uGlow.value = pal.glow; U.uCover.value = pal.cover; U.uStars.value = pal.stars; U.uAurora.value = pal.aurora; U.uMoon.value = pal.moon; U.uMtn.value = pal.mtn;
  U.uS.value = S; U.uTime.value = JY.state.time; U.uFlash.value = JY.state.flash; U.uFogDen.value = pal.fogDen * wall;
  scene.fog.color.copy(pal.fog); scene.fog.density = pal.fogDen * wall;
  hemi.color.copy(pal.hemiSky); hemi.groundColor.copy(pal.hemiGnd); hemi.intensity = pal.hemiInt + JY.state.flash * 1.6;
  sun.color.copy(pal.key); sun.intensity = pal.keyInt + JY.state.flash * 3;
  _v.copy(pal.sunDir); if (_v.y < .12) { _v.y = .12; _v.normalize(); }       // 影子用的光不要低到貼地
  sun.target.position.set(-105, 0, Zt(S - 105)); sun.position.copy(sun.target.position).addScaledVector(_v, 420);
};

/* ---------- 環境反射：把天空烤成小貼圖，車身的烤漆與黃銅才會映出天色 ---------- */
const pmrem = new T.PMREMGenerator(renderer); const envScene = new T.Scene(); const envSky = new T.Mesh(sky.geometry, skyMat); envSky.frustumCulled = false; envScene.add(envSky);
let envRT = null, envKey = '';
JY.updateEnv = force => {
  const b = JY.state.blend || { i: 0, j: 0, k: 0 }; const key = b.i + ':' + b.j + ':' + Math.round(b.k * 12) + ':' + (JY.state.flash > .3 ? 1 : 0);
  if (!force && key === envKey) return; envKey = key;
  const rt = pmrem.fromScene(envScene, 0, .1, 500); scene.environment = rt.texture; if (envRT) envRT.dispose(); envRT = rt;
};

/* ---------- 水面：解析式的天空倒影＋實景鏡射貼圖＋波紋＋日光碎金；冰面模式另有霜紋與冰下的光鯨 ---------- */
const mirror = JY.mirror = { rt: null, cam: new T.PerspectiveCamera(), mat: new T.Matrix4(), plane: new T.Plane(new T.Vector3(0, 1, 0), 0), on: TIER > 0 && !Q.has('nomirror') };
const WU = JY.WATERU = { uRefl: { value: null }, uReflMat: { value: mirror.mat }, uWhale: { value: [new T.Vector4(), new T.Vector4(), new T.Vector4(), new T.Vector4()] } };
JY.makeWater = (w, d, opt) => {
  opt = opt || {};
  const u = Object.assign({}, U, WU, { uDeep: { value: opt.deep || new T.Color(0x203050) }, uRipple: { value: opt.ripple != null ? opt.ripple : .3 }, uIce: { value: opt.ice ? 1 : 0 }, uReflOn: { value: 0 }, uAlpha: { value: 1 } });
  const m = new T.ShaderMaterial({ uniforms: u, fog: false, transparent: false,
    vertexShader: `varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: SKY_GLSL + `
uniform sampler2D uRefl; uniform mat4 uReflMat; uniform vec3 uDeep; uniform float uRipple,uIce,uReflOn; uniform vec4 uWhale[4]; varying vec3 vW;
float wav(vec2 p){ return fbm2l(p*vec2(.4,1.0)+uTime*vec2(.07,.04))*.7+.22*vn2(p*vec2(2.1,4.6)-uTime*vec2(.2,.12)); }
void main(){
  vec3 Vd=cameraPosition-vW; float dist=length(Vd); vec3 V=Vd/dist;
  vec2 p=vW.xz+vec2(uS,0.);
  float att=1./(1.+dist*.012); float e=.22;
  float calm=mix(.18,1.,smoothstep(.38,.62,fbm2l(p*.011+vec2(uTime*.004,3.))));
  float hc=wav(p),hx=wav(p+vec2(e,0.)),hz=wav(p+vec2(0.,e));
  float amp=uRipple*att*calm*1.25; vec3 n=normalize(vec3(-(hx-hc)/e*amp,1.,-(hz-hc)/e*amp));
  vec3 R=reflect(-V,n); R.y=abs(R.y)+.002; R=normalize(R);
  vec3 skyc=skyColor(R,0.);
  vec4 rc=uReflMat*vec4(vW,1.); vec2 ruv=rc.xy/rc.w+n.xz*vec2(.03,.11);
  vec4 rf=texture2D(uRefl,clamp(ruv,.001,.999)); skyc=mix(skyc,rf.rgb,clamp(rf.a,0.,1.)*uReflOn);
  float fr=pow(1.-max(dot(V,n),0.),4.); fr=mix(.3,1.,fr);
  vec3 col=mix(uDeep,skyc,fr);
  float sdr=max(dot(R,uSunDir),0.); float sp=pow(sdr,420.); col+=uSunCol*sp*6.*uSunDisc*(.5+hc);
  col+=uSunCol*pow(sdr,36.)*uSunDisc*smoothstep(.62,.92,vn2(p*vec2(1.6,3.4)+uTime*vec2(.7,.45)))*1.6*calm;
  if(uIce>.5){
    float frost=fbm2(p*.07+4.); float fine=vn2(p*2.3);
    vec3 ice=mix(uDeep*1.6,vec3(.62,.72,.95)*(.25+.75*dot(uHor,vec3(.33))*2.2),smoothstep(.42,.7,frost)*.55+fine*.06);
    col=mix(ice,skyc,fr*.62);
    float cr=abs(vn2(p*.045+9.)-.5); col+=vec3(.5,.7,1.)*smoothstep(.012,0.,cr)*.12;
    vec3 wh=vec3(0.);
    for(int i=0;i<4;i++){ vec4 W=uWhale[i]; vec2 q=p-W.xy; float ca=cos(W.z),sa=sin(W.z); q=vec2(ca*q.x+sa*q.y,-sa*q.x+ca*q.y);
      q.y+=sin(q.x*.11+uTime*.9+W.w)*1.6*smoothstep(4.,-22.,q.x);
      float body=length(q/vec2(13.,3.4)); float tail=length((q-vec2(-15.,0.))/vec2(9.,1.5)); float fl=length(vec2(q.x+24.5,abs(q.y)-2.6)/vec2(3.2,2.6));
      float fin=length(vec2(q.x-3.,abs(q.y)-4.2)/vec2(3.4,1.6));
      float dm=min(min(body,tail),min(fl,fin));
      wh+=mix(vec3(.2,.95,.9),vec3(.45,.6,1.),W.w*.16)*(exp(-dm*dm*1.5)*.9+exp(-dm*.55)*.22); }
    col+=wh*(.55+.45*frost)*1.5;
  }
  float f=1.-exp(-dist*dist*uFogDen*uFogDen); col=mix(col,uFogCol,f);
  gl_FragColor=vec4(col,1.);
}` });
  const mesh = new T.Mesh(new T.PlaneGeometry(w, d, 1, 1).rotateX(-Math.PI / 2), m); mesh.userData.water = true; mesh.frustumCulled = false; return mesh;
};
const _p = new T.Vector3(), _t = new T.Vector3(), _up = new T.Vector3(), _bias = new T.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1);
JY.renderMirror = (y, hide) => {
  if (!mirror.on) return;
  const sz = renderer.getDrawingBufferSize(new T.Vector2()); const k = TIER === 2 ? .6 : .36; const w = Math.max(64, sz.x * k | 0), h = Math.max(64, sz.y * k | 0);
  if (!mirror.rt || mirror.rt.width !== w || mirror.rt.height !== h) { if (mirror.rt) mirror.rt.dispose(); mirror.rt = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, samples: TIER === 2 ? 4 : 0 }); WU.uRefl.value = mirror.rt.texture; }
  const c = mirror.cam; camera.getWorldPosition(_p); camera.getWorldDirection(_t); _t.add(_p);
  _p.y = 2 * y - _p.y; _t.y = 2 * y - _t.y; _up.set(0, 1, 0).applyQuaternion(camera.quaternion); _up.y = -_up.y;
  c.position.copy(_p); c.up.copy(_up); c.lookAt(_t); c.projectionMatrix.copy(camera.projectionMatrix); c.projectionMatrixInverse.copy(camera.projectionMatrixInverse); c.updateMatrixWorld(); c.matrixWorldInverse.copy(c.matrixWorld).invert();
  mirror.mat.copy(_bias).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
  mirror.plane.constant = -(y + .03);
  hide.forEach(o => { o._v = o.visible; o.visible = false; });
  const pc = renderer.clippingPlanes, sa = renderer.shadowMap.autoUpdate, cc = new T.Color(); renderer.getClearColor(cc); const ca = renderer.getClearAlpha();
  renderer.clippingPlanes = [mirror.plane]; renderer.shadowMap.autoUpdate = false; renderer.setClearColor(0x000000, 0);
  renderer.setRenderTarget(mirror.rt); renderer.clear(); renderer.render(scene, c); renderer.setRenderTarget(null);
  renderer.clippingPlanes = pc; renderer.shadowMap.autoUpdate = sa; renderer.setClearColor(cc, ca);
  hide.forEach(o => { o.visible = o._v; });
};

/* ---------- 後製：柔光、色調映射、分色調色、暗角、顆粒，最後一道「油畫筆觸」把 3D 收成一張畫 ---------- */
const post = JY.post = { on: !Q.has('nofx'), paint: TIER === 2 && !Q.has('nopaint') ? .62 : 0 };
const fsCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new T.BufferGeometry();
fsGeo.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); fsGeo.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
const fsMesh = new T.Mesh(fsGeo, null); fsMesh.frustumCulled = false; const fsScene = new T.Scene(); fsScene.add(fsMesh);
const FSV = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
const pass = (frag, uniforms) => new T.ShaderMaterial({ uniforms, vertexShader: FSV, fragmentShader: 'precision highp float; varying vec2 vUv;' + frag, depthTest: false, depthWrite: false, fog: false });
const mDown = pass(`uniform sampler2D t; uniform vec2 px; uniform float thr;
void main(){ vec3 c=texture2D(t,vUv).rgb*.5; c+=texture2D(t,vUv+px*vec2(-1.,-1.)).rgb*.125; c+=texture2D(t,vUv+px*vec2(1.,-1.)).rgb*.125; c+=texture2D(t,vUv+px*vec2(-1.,1.)).rgb*.125; c+=texture2D(t,vUv+px*vec2(1.,1.)).rgb*.125;
  if(thr>0.){ float l=max(c.r,max(c.g,c.b)); float s=clamp(l-thr+.35,0.,.7); float w=max(l-thr,s*s/1.4)/max(l,1e-4); c*=w; c=min(c,vec3(24.)); }
  gl_FragColor=vec4(c,1.); }`, { t: { value: null }, px: { value: new T.Vector2() }, thr: { value: 0 } });
const mUp = pass(`uniform sampler2D t,b; uniform vec2 px; uniform float k;
void main(){ vec3 c=texture2D(t,vUv).rgb*4.; c+=texture2D(t,vUv+px*vec2(1.,0.)).rgb*2.; c+=texture2D(t,vUv+px*vec2(-1.,0.)).rgb*2.; c+=texture2D(t,vUv+px*vec2(0.,1.)).rgb*2.; c+=texture2D(t,vUv+px*vec2(0.,-1.)).rgb*2.;
  c+=texture2D(t,vUv+px).rgb; c+=texture2D(t,vUv-px).rgb; c+=texture2D(t,vUv+px*vec2(1.,-1.)).rgb; c+=texture2D(t,vUv+px*vec2(-1.,1.)).rgb;
  gl_FragColor=vec4(c/16.*k+texture2D(b,vUv).rgb,1.); }`, { t: { value: null }, b: { value: null }, px: { value: new T.Vector2() }, k: { value: 1 } });
const mComp = pass(`uniform sampler2D t,bloom; uniform vec3 shTint,hiTint; uniform float expo,bloomK,time,fade,sat,con; uniform vec2 sunUV; uniform float rays;
/* 中性色調映射：亮部以下照原色出，只把過亮的地方收進來，顏色不會被洗白 */
vec3 tm(vec3 x){ float m=min(x.r,min(x.g,x.b)); float off=m<.08?m-6.25*m*m:.04; x-=off; float pk=max(x.r,max(x.g,x.b)); if(pk<.76) return x;
  float d=.24; float np=1.-d*d/(pk+d-.76); x*=np/pk; float g=1.-1./(.15*(pk-np)+1.); return mix(x,vec3(np),g); }
float hh(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
void main(){
  vec3 c=texture2D(t,vUv).rgb; vec3 b=texture2D(bloom,vUv).rgb;
  /* 從太陽位置拉出來的光束 */
  if(rays>.01){ vec2 dlt=(sunUV-vUv)/18.; vec2 uv=vUv; vec3 acc=vec3(0.); float w=1.;
    for(int i=0;i<18;i++){ uv+=dlt; acc+=texture2D(bloom,uv).rgb*w; w*=.93; } b+=acc*rays*.022; }
  c=c+b*bloomK; c*=expo;
  c=tm(c);
  float l=dot(c,vec3(.299,.587,.114));
  c=mix(c,c*mix(vec3(1.),shTint*2.2+.35,.5),(1.-smoothstep(0.,.45,l))*.34);
  c=mix(c,c*hiTint*1.08,smoothstep(.5,1.,l)*.3);
  c=pow(max(c,0.),vec3(1./2.2));
  float l2=dot(c,vec3(.299,.587,.114)); c=mix(vec3(l2),c,sat); c=clamp(c,0.,1.); c=mix(c,c*c*(3.-2.*c),con);
  vec2 q=vUv-.5; c*=1.-dot(q,q)*.55;
  c+=(hh(vUv*vec2(1920.,1080.)+fract(time)*61.)-.5)*.022;
  c*=fade;
  gl_FragColor=vec4(c,1.); }`, { t: { value: null }, bloom: { value: null }, shTint: { value: new T.Color() }, hiTint: { value: new T.Color() }, expo: { value: 1 }, bloomK: { value: .9 }, time: { value: 0 }, fade: { value: 1 }, sat: { value: 1.1 }, con: { value: .3 }, sunUV: { value: new T.Vector2(.5, .5) }, rays: { value: 0 } });
/* 油畫筆觸（Kuwahara）：每個像素取四個方向裡顏色最一致的那一塊，邊緣留住、面塗平，再疊畫布紋 */
const mPaint = pass(`uniform sampler2D t; uniform vec2 px; uniform float amt,time,rad;
float hh(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y); }
void main(){
  vec3 o=texture2D(t,vUv).rgb; vec3 best=o; float bv=1e9;
  for(int k=0;k<4;k++){ vec2 s=vec2(k==0||k==2?-1.:1.,k<2?-1.:1.); vec3 m=vec3(0.),q=vec3(0.);
    for(int j=0;j<3;j++) for(int i=0;i<3;i++){ vec3 c=texture2D(t,vUv+s*vec2(float(i),float(j))*px*rad).rgb; m+=c; q+=c*c; }
    m/=9.; q=abs(q/9.-m*m); float v=q.r+q.g+q.b; if(v<bv){ bv=v; best=m; } }
  vec3 c=mix(o,best,amt);
  vec2 g=gl_FragCoord.xy; float canvas=(vn(g*vec2(.9,.18))+vn(g*vec2(.18,.9)))*.5-.5; float tooth=vn(g*.5)-.5;
  c*=1.+canvas*.07*amt+tooth*.035*amt;
  gl_FragColor=vec4(c,1.); }`, { t: { value: null }, px: { value: new T.Vector2() }, amt: { value: .6 }, time: { value: 0 }, rad: { value: 1.3 } });
let rtMain, rtLdr, mips = [], ups = [];
const LV = TIER === 2 ? 6 : TIER === 1 ? 4 : 0;          // 省電檔不做柔光，只做色調與調色
post.resize = (w, h) => {
  [rtMain, rtLdr].concat(mips, ups).forEach(r => r && r.dispose()); mips = []; ups = [];
  if (!post.on) return;
  rtMain = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples: TIER === 2 ? 4 : TIER === 1 ? 2 : 0, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: true });
  rtLdr = new T.WebGLRenderTarget(w, h, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false });
  let cw = w >> 1, ch = h >> 1; const o = { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false };
  for (let i = 0; i < LV; i++) { cw = Math.max(2, cw); ch = Math.max(2, ch); mips.push(new T.WebGLRenderTarget(cw, ch, o)); ups.push(new T.WebGLRenderTarget(cw, ch, o)); cw >>= 1; ch >>= 1; }
};
const blit = (mat, target) => { fsMesh.material = mat; renderer.setRenderTarget(target); renderer.render(fsScene, fsCam); };
const _sv = new T.Vector3();
post.render = () => {
  if (!post.on) { renderer.setRenderTarget(null); renderer.render(scene, camera); return; }
  renderer.setRenderTarget(rtMain); renderer.clear(); renderer.render(scene, camera);
  let src = rtMain.texture;
  for (let i = 0; i < LV; i++) { mDown.uniforms.t.value = src; mDown.uniforms.px.value.set(1 / mips[i].width, 1 / mips[i].height); mDown.uniforms.thr.value = i === 0 ? 1.0 : 0; blit(mDown, mips[i]); src = mips[i].texture; }
  let acc = LV ? mips[LV - 1].texture : null;
  for (let i = LV - 2; i >= 0; i--) { mUp.uniforms.t.value = acc; mUp.uniforms.b.value = mips[i].texture; mUp.uniforms.px.value.set(1 / mips[i + 1].width, 1 / mips[i + 1].height); mUp.uniforms.k.value = 1.05; blit(mUp, ups[i]); acc = ups[i].texture; }
  const u = mComp.uniforms; u.t.value = rtMain.texture; u.bloom.value = acc || rtMain.texture; u.expo.value = pal.exposure; u.shTint.value.copy(pal.shadowTint); u.hiTint.value.copy(pal.highTint); u.time.value = JY.state.time; u.bloomK.value = acc ? .16 : 0; u.fade.value = post.fade != null ? post.fade : 1;
  _sv.copy(camera.position).addScaledVector(pal.sunDir, 1000).project(camera);
  const vis = (_sv.z < 1 && Math.abs(_sv.x) < 1.5 && Math.abs(_sv.y) < 1.5) ? 1 : 0; u.sunUV.value.set(_sv.x * .5 + .5, _sv.y * .5 + .5); u.rays.value = acc ? vis * pal.sunDisc * pal.glow : 0;
  if (post.paint > 0 && pal.paint > .02) { blit(mComp, rtLdr); mPaint.uniforms.t.value = rtLdr.texture; mPaint.uniforms.px.value.set(1 / rtLdr.width, 1 / rtLdr.height); mPaint.uniforms.amt.value = pal.paint; mPaint.uniforms.rad.value = clamp(rtLdr.height / 1080, .45, 2) * 1.35; mPaint.uniforms.time.value = JY.state.time; blit(mPaint, null); }
  else blit(mComp, null);
};

/* ---------- 尺寸與動態解析度 ---------- */
const DPR0 = Math.min(window.devicePixelRatio || 1, TIER === 2 ? 2 : 1.5); let rs = 1;
JY.resize = () => {
  const w = innerWidth, h = innerHeight; let pr = DPR0 * rs; const maxPx = TIER === 2 ? 3.2e6 : 1.3e6; const px = w * h * pr * pr; if (px > maxPx) pr *= Math.sqrt(maxPx / px);
  if (Q.has('pr')) pr = +Q.get('pr');
  renderer.setPixelRatio(pr); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  const sz = renderer.getDrawingBufferSize(new T.Vector2()); post.resize(sz.x, sz.y);
};
let slow = 0, fast = 0;
JY.adapt = ms => { if (Q.has('fix') || JY.SHOT) return; if (ms > 24) { slow++; fast = 0; } else if (ms < 13) { fast++; slow = 0; } else { slow = fast = 0; }
  if (slow > 45 && rs > .55) { rs = Math.max(.55, rs - .1); slow = 0; JY.resize(); } else if (fast > 240 && rs < 1) { rs = Math.min(1, rs + .1); fast = 0; JY.resize(); } };
JY.renderScale = () => rs;
})();
