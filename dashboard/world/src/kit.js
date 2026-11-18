// 共用：材質、模型載入、幾何小工具
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

export const A = 'world/assets/';
export const texLoader = new THREE.TextureLoader();
export const gltfLoader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
export let maxAniso = 8;
export function setAniso(n) { maxAniso = n; }

const texCache = {}, clones = new Map();
function tex(file, srgb) {
  const k = file + (srgb ? '#s' : '');
  if (!texCache[k]) {
    const t = texLoader.load(A + 'tex/' + file, () => (clones.get(t) || []).forEach(c => { c.needsUpdate = true; }));
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = maxAniso;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    texCache[k] = t;
  }
  return texCache[k];
}
function rep(t, r) { const c = t.clone(); c.repeat.set(r[0], r[1]); if (t.image) c.needsUpdate = true; if (!clones.has(t)) clones.set(t, []); clones.get(t).push(c); return c; }

/* PBR 材質：size = 一張貼圖代表幾公尺（用世界座標 UV 時），或直接給 repeat */
export function pbr(name, { size = 4, repeat = null, color = 0xffffff, rough = 1, metal = 0, normalScale = 1, side = THREE.FrontSide, env = 1 } = {}) {
  const r = repeat || [1 / size, 1 / size];
  const arm = tex(name + '_arm.webp');
  const m = new THREE.MeshStandardMaterial({
    map: rep(tex(name + '_diff.webp', true), r),
    normalMap: rep(tex(name + '_nor.webp'), r),
    aoMap: rep(arm, r), roughnessMap: rep(arm, r), metalnessMap: metal ? rep(arm, r) : null,
    color, roughness: rough, metalness: metal, side, envMapIntensity: env,
  });
  m.normalScale.set(normalScale, normalScale);
  return m;
}

export const M = {};   // 共用材質（main 建好環境後呼叫 buildMaterials）
/* 障子的木格（組子）：米色和紙＋深色細格 */
function kumiko() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const x = c.getContext('2d');
  x.fillStyle = '#efe6d2'; x.fillRect(0, 0, 256, 512); x.fillStyle = '#5a4634';
  for (let i = 0; i <= 4; i++) x.fillRect(i * 64 - 3, 0, 6, 512); for (let j = 0; j <= 8; j++) x.fillRect(0, j * 64 - 3, 256, 6);
  x.fillRect(0, 0, 256, 14); x.fillRect(0, 498, 256, 14); x.fillRect(0, 0, 14, 512); x.fillRect(242, 0, 14, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export function buildMaterials() {
  Object.assign(M, {
    stone: pbr('japanese_stone_wall', { size: 4.6, normalScale: 1.5 }),
    roof: pbr('grey_roof_tiles', { size: 2.4, color: 0x6d7076, normalScale: 1.3 }),
    thatch: pbr('thatch_roof_angled', { size: 2.5, color: 0xb59a70 }),
    hinoki: pbr('hinoki_planks', { size: 2.2 }),
    cedar: pbr('japanese_cedar_planks', { size: 2.4, color: 0x8a6448 }),
    darkwood: pbr('dark_wooden_planks', { size: 2, color: 0x6b5446 }),
    charred: pbr('dark_wooden_planks', { size: 2, color: 0x2a2522 }),
    tatami: pbr('tatami_mat', { size: 1.8 }),
    marble: pbr('marble_01', { size: 3, color: 0x3a3a3d, rough: 0.35, env: 1.4 }),
    whiteMarble: pbr('marble_01', { size: 3, color: 0xe9e4da, rough: 0.3, env: 1.2 }),
    granite: pbr('granite_tile', { size: 2.5, color: 0xb9b4ab }),
    grass: pbr('leafy_grass', { size: 4.5, color: 0x8f9c74 }),
    gravel: pbr('gravel_floor', { size: 2.5, color: 0xa8aaa7 }),
    rock: pbr('rock_face', { size: 9, color: 0x9a948c, normalScale: 1.6 }),
    sand: pbr('coast_sand_01', { size: 5 }),
    paving: pbr('herringbone_pavement', { size: 3, color: 0xbdb5a8 }),
    plaster: pbr('plastered_wall', { size: 3, color: 0xe8e0d0 }),
    bamboo: pbr('bamboo_wall', { size: 2 }),
    post: new THREE.MeshStandardMaterial({ color: 0x2b211b, roughness: 0.75 }),
    bronze: new THREE.MeshStandardMaterial({ color: 0x8c6a3f, roughness: 0.35, metalness: 1 }),
    blackMetal: new THREE.MeshStandardMaterial({ color: 0x16171a, roughness: 0.4, metalness: 0.8 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x2a3a40, roughness: 0.03, metalness: 0.1, transparent: true, opacity: 0.32, envMapIntensity: 0.9, depthWrite: false, side: THREE.DoubleSide }),
    shoji: new THREE.MeshStandardMaterial({ map: kumiko(), color: 0xc9bea6, roughness: 0.95, emissive: 0xffd9a0, emissiveIntensity: 0 }),
    warmGlow: new THREE.MeshStandardMaterial({ color: 0xffe2b0, emissive: 0xffc77a, emissiveIntensity: 0 }),
    soffit: pbr('hinoki_planks', { size: 1.6, color: 0x9a7556, side: THREE.BackSide }),
    pool: new THREE.MeshPhysicalMaterial({ color: 0x1f6f7a, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.88, envMapIntensity: 1.8, clearcoat: 1 }),
    poolTile: new THREE.MeshStandardMaterial({ color: 0x0f3b44, roughness: 0.6 }),
    koi: new THREE.MeshPhysicalMaterial({ color: 0x1d2f2a, roughness: 0.05, transparent: true, opacity: 0.92, envMapIntensity: 1.5, clearcoat: 1 }),
    paper: new THREE.MeshStandardMaterial({ color: 0xf2dcb0, roughness: 0.9, emissive: 0xff9a48, emissiveIntensity: 0, side: THREE.DoubleSide }),
    screenGlow: new THREE.MeshStandardMaterial({ color: 0x0b1820, emissive: 0x3aa6c8, emissiveIntensity: 0.9, roughness: 0.3 }),
  });
  // 草地：用世界座標做大範圍的深淺斑塊，避免一整片同色
  M.grass.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vWP;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`)
      .replace('#include <map_fragment>', `#include <map_fragment>
float pn = vn(vWP.xz*0.035)*0.6 + vn(vWP.xz*0.11)*0.4;
diffuseColor.rgb *= mix(vec3(0.62,0.7,0.5), vec3(1.15,1.08,0.92), pn);`);
  };
  return M;
}

/* 模型：載入後依目標尺寸縮放、落地、開陰影 */
/* 打包模式：線上預覽不收 .glb/.hdr，改成 base64 包在 .js 裡，用 <script> 載入再解碼 */
const packWait = {};
window.__pk = (path, b64) => { const r = packWait[path]; if (!r) return; const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); delete packWait[path]; r.ok(u.buffer); };
export function loadBytes(path) {
  return new Promise((ok, bad) => {
    packWait[path] = { ok };
    const s = document.createElement('script'); s.src = path + '.js'; s.onerror = () => bad(new Error('load ' + path)); s.onload = () => s.remove(); document.head.appendChild(s);
  });
}
export const PACKED = !!window.__PACKED;
function loadGLB(url) {
  if (!PACKED) return gltfLoader.loadAsync(url);
  return loadBytes(url).then(buf => new Promise((ok, bad) => gltfLoader.parse(buf, url.replace(/[^/]*$/, ''), ok, bad)));
}
const modelCache = {};
export function loadModel(name) {
  if (!modelCache[name]) modelCache[name] = loadGLB(A + 'models/' + name + '.glb').then(g => {
    g.scene.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; if (o.material) o.material.envMapIntensity = 1; } });
    return g;
  }).catch(e => { console.warn('模型載入失敗', name, e); return null; });
  return modelCache[name];
}
/* 擺家具：先記下來，蓋完再一次合併成 InstancedMesh（同款家具只畫一次，省下上千次繪製） */
const PENDING = [];
export const PLACED = [];   // 擺好的家具外框（給自動檢查用：浮空、重疊）
export function place(parent, name, { pos = [0, 0, 0], height = null, width = null, rotY = 0, shadow = true } = {}) {
  PENDING.push({ parent, name, pos, height, width, rotY, shadow });
  loadModel(name);   // 先開始下載
  return Promise.resolve(null);
}
export async function flushPlacements(scene) {
  const by = {}; PENDING.splice(0).forEach(r => (by[r.name] = by[r.name] || []).push(r));
  const T = new THREE.Matrix4(), R = new THREE.Matrix4(), S = new THREE.Matrix4(), W = new THREE.Matrix4();
  await Promise.all(Object.entries(by).map(async ([name, list]) => {
    const g = await loadModel(name); if (!g) return;
    const root = g.scene; root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(root), size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
    const fix = new THREE.Matrix4().makeTranslation(-c.x, -box.min.y, -c.z);
    const mats = list.map(r => {
      const s = r.height ? r.height / size.y : r.width ? r.width / Math.max(size.x, size.z) : 1;
      r.parent.updateMatrixWorld(true);
      T.makeTranslation(r.pos[0], r.pos[1], r.pos[2]); R.makeRotationY(r.rotY); S.makeScale(s, s, s);
      r.big = Math.max(size.x, size.y, size.z) * s > 1.6;
      return W.copy(r.parent.matrixWorld).multiply(T).multiply(R).multiply(S).multiply(fix).clone();
    });
    const lb = new THREE.Box3(new THREE.Vector3(-size.x / 2, 0, -size.z / 2), new THREE.Vector3(size.x / 2, size.y, size.z / 2));
    const recs = list.map((r, i) => { const R = new THREE.Matrix4().copy(mats[i]).multiply(new THREE.Matrix4().copy(fix).invert()); const rec = { name, box: lb.clone().applyMatrix4(R), ims: [], i }; PLACED.push(rec); return rec; });
    // 小東西（杯子、書、燈）不投影，省陰影那一趟
    const cast = list.some(r => r.big) && list.every(r => r.shadow);
    root.traverse(o => {
      if (!o.isMesh) return;
      let geo = o.geometry; if (geo.morphAttributes && Object.keys(geo.morphAttributes).length) { geo = geo.clone(); geo.morphAttributes = {}; }   // 有變形動畫的模型（例如吊扇）實例化時不支援，拿掉
      const im = new THREE.InstancedMesh(geo, o.material, list.length);
      mats.forEach((m, i) => im.setMatrixAt(i, W.multiplyMatrices(m, o.matrixWorld)));
      im.castShadow = cast; im.receiveShadow = true; im.name = name;
      im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere();
      recs.forEach(rc => rc.ims.push(im));
      scene.add(im);
    });
  }));
}

/* 落地：每件家具從底部往下找最近的表面（地板、地毯、桌面），差多少就移多少。
 * 桌上的東西因此剛好貼在桌面，不會浮空或陷進去。掛在牆上、吊在天花板的不動。 */
const HANG = /chandelier|industrial_lamp|picture_frame|mirror|wall_clock|television_02|ceiling|projector|wooden_lantern|street_lamp|boulder|outdoor_table/i;   // 戶外的另外對地形
export function settle(scene) {
  const rc = new THREE.Raycaster(), dn = new THREE.Vector3(0, -1, 0), m = new THREE.Matrix4(), t = new THREE.Matrix4(), moved = new Set(); let n = 0;
  PLACED.slice().sort((a, b) => a.box.min.y - b.box.min.y).forEach(r => {
    if (HANG.test(r.name)) return;
    const c = r.box.getCenter(new THREE.Vector3()); rc.set(new THREE.Vector3(c.x, r.box.min.y + 0.35, c.z), dn); rc.far = 14;
    const hit = rc.intersectObjects(scene.children, true).find(h => h.object.name !== r.name && h.object.visible && !(h.object.material && (h.object.material.transparent || h.object.material.isShaderMaterial)) && !h.object.userData.noSettle);
    if (!hit) return;
    const d = hit.point.y - r.box.min.y; if (Math.abs(d) < 0.005 || d < -12) return;
    t.makeTranslation(0, d, 0); r.ims.forEach(im => { im.getMatrixAt(r.i, m); im.setMatrixAt(r.i, m.premultiply(t)); im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); moved.add(im); });
    r.box.translate(new THREE.Vector3(0, d, 0)); n++;
  });
  return n;
}

/* 幾何：世界座標 UV 的盒子（貼圖不會被拉長） */
export function box(w, h, d, mat, x = 0, y = 0, z = 0, parent = null) {
  const g = new THREE.BoxGeometry(w, h, d);
  worldUV(g);
  const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true;
  if (parent) parent.add(m); return m;
}
export function worldUV(g) {
  const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    if (ay >= ax && ay >= az) uv.setXY(i, p.getX(i), p.getZ(i));
    else if (ax >= az) uv.setXY(i, p.getZ(i), p.getY(i));
    else uv.setXY(i, p.getX(i), p.getY(i));
  }
  uv.needsUpdate = true; return g;
}

/* 日式寄棟屋頂：凹弧屋面、四角起翹、出簷；回傳 group（瓦面＋簷底＋屋脊） */
export function hipRoof({ w, d, overhang = 2.2, h = null, eaveY = 0, mat = M.roof, ridgeMat = M.post, sag = 0.16, lift = 0.9, seg = 18 }) {
  const a = w / 2, b = d / 2, A = a + overhang, B = b + overhang;
  h = h ?? Math.min(a, b) * 0.85;
  const R = Math.max(a - b, 0.4);
  const faces = [   // [eave start, eave end, ridge start, ridge end]
    [[-A, B], [A, B], [-R, 0], [R, 0]],
    [[A, -B], [-A, -B], [R, 0], [-R, 0]],
    [[A, B], [A, -B], [R, 0], [R, 0]],
    [[-A, -B], [-A, B], [-R, 0], [-R, 0]],
  ];
  const pos = [], uv = [], idx = [];
  let base = 0;
  faces.forEach(([e0, e1, r0, r1]) => {
    const eLen = Math.hypot(e1[0] - e0[0], e1[1] - e0[1]);
    const slope = Math.hypot(h, Math.hypot((e0[0] + e1[0]) / 2 - (r0[0] + r1[0]) / 2, (e0[1] + e1[1]) / 2 - (r0[1] + r1[1]) / 2));
    for (let j = 0; j <= seg; j++) for (let i = 0; i <= seg; i++) {
      const s = i / seg, t = j / seg;
      const ex = e0[0] + (e1[0] - e0[0]) * s, ez = e0[1] + (e1[1] - e0[1]) * s;
      const rx = r0[0] + (r1[0] - r0[0]) * s, rz = r0[1] + (r1[1] - r0[1]) * s;
      const x = ex + (rx - ex) * t, z = ez + (rz - ez) * t;
      const end = Math.pow(Math.abs(2 * s - 1), 6);
      const y = eaveY + h * t - h * sag * Math.sin(Math.PI * t) + lift * end * Math.pow(1 - t, 2);
      pos.push(x, y, z); uv.push(s * eLen, t * slope);
    }
    for (let j = 0; j < seg; j++) for (let i = 0; i < seg; i++) {
      const q = base + j * (seg + 1) + i;
      idx.push(q, q + 1, q + seg + 1, q + 1, q + seg + 2, q + seg + 1);
    }
    base += (seg + 1) * (seg + 1);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  const grp = new THREE.Group();
  const top = new THREE.Mesh(g, mat); top.castShadow = true; top.receiveShadow = true;
  const under = new THREE.Mesh(g, M.soffit); under.position.y = -0.22; under.receiveShadow = true;
  // 屋脊與鬼瓦
  const ridge = box(2 * R + 0.6, 0.55, 0.7, ridgeMat, 0, eaveY + h + 0.1, 0, grp);
  [-1, 1].forEach(sd => box(0.5, 1.1, 0.9, ridgeMat, sd * (R + 0.35), eaveY + h + 0.35, 0, grp));
  ridge.castShadow = true;
  grp.add(top, under);
  return grp;
}

/* 平滑雜訊（地形、霧用） */
export function noise2(x, y) {
  const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return s - Math.floor(s);
}
export function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = noise2(xi, yi), b = noise2(xi + 1, yi), c = noise2(xi, yi + 1), d = noise2(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export function fbm(x, y, o = 4) { let s = 0, a = 0.5, f = 1; for (let i = 0; i < o; i++) { s += a * vnoise(x * f, y * f); f *= 2; a *= 0.5; } return s; }
