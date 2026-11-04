// 島：石垣台地、岩岸、海、雲海、遠山、樹、燈籠、道路
import * as THREE from 'three';
import { Water } from 'three/examples/jsm/objects/Water.js';
import { M, A, box, place, loadModel, fbm, vnoise, worldUV } from './kit.js';

/* 三層台地（公尺）。x 東、z 南（鏡頭預設從南邊看過來）。多邊形逆時針（從上往下看） */
export const LV = { sea: 0, l1: 6, l2: 14, l3: 21 };
export const P1 = [[-178, 86], [-60, 92], [60, 84], [168, 72], [180, 10], [172, -104], [80, -124], [-60, -126], [-166, -114], [-186, -10]];
export const P2 = [[-150, 62], [-75, 70], [40, 58], [150, 54], [160, -20], [150, -100], [-140, -102], [-160, -20]];
export const P3 = [[-140, -14], [150, -16], [150, -102], [-140, -102]];

function polyArea(p) { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; }
export function inPoly(x, z, p) {
  let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [xi, zi] = p[i], [xj, zj] = p[j];
    if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c;
  } return c;
}
export function groundY(x, z) { return inPoly(x, z, P3) ? LV.l3 : inPoly(x, z, P2) ? LV.l2 : inPoly(x, z, P1) ? LV.l1 : LV.sea; }

function topSurface(poly, y, mat) {
  const s = new THREE.Shape(poly.map(([x, z]) => new THREE.Vector2(x, -z)));
  const g = new THREE.ShapeGeometry(s, 4); g.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(g, mat); m.position.y = y; m.receiveShadow = true; return m;
}

/* 石垣：往外斜的石牆（武者返し的弧線），貼圖用沿牆長度與高度當 UV */
function stoneWall(poly, yTop, yBot, mat, { batter = 0.32, curve = 0.5, rows = 6, rough = 0 } = {}) {
  const cx = poly.reduce((s, p) => s + p[0], 0) / poly.length, cz = poly.reduce((s, p) => s + p[1], 0) / poly.length;
  const pos = [], uv = [], idx = []; let base = 0, run = 0;
  const N = poly.length, en = [];
  for (let i = 0; i < N; i++) {
    const a = poly[i], b = poly[(i + 1) % N], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
    let nx = dz / L, nz = -dx / L;
    if (((a[0] + dx / 2) - cx) * nx + ((a[1] + dz / 2) - cz) * nz < 0) { nx = -nx; nz = -nz; }
    en.push([nx, nz]);
  }
  const vm = poly.map((_, i) => {   // 轉角用斜接法線，相鄰兩面牆才接得起來
    const e0 = en[(i - 1 + N) % N], e1 = en[i]; let mx = e0[0] + e1[0], mz = e0[1] + e1[1]; const l = Math.hypot(mx, mz) || 1; mx /= l; mz /= l;
    const k = 1 / Math.max(0.35, mx * e1[0] + mz * e1[1]); return [mx * k, mz * k];
  });
  for (let i = 0; i < N; i++) {
    const a = poly[i], b = poly[(i + 1) % N];
    const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz);
    const cols = Math.max(2, Math.ceil(L / 3));
    for (let r = 0; r <= rows; r++) for (let c = 0; c <= cols; c++) {
      const t = r / rows, s = c / cols;
      const [nx, nz] = c === 0 ? vm[i] : c === cols ? vm[(i + 1) % N] : en[i];
      const y = yTop - (yTop - yBot) * t;
      const depth = (yTop - y);
      let out = batter * depth * (1 - curve) + batter * (yTop - yBot) * curve * t * t;   // 下緣往外撇
      let px = a[0] + dx * s + nx * out, pz = a[1] + dz * s + nz * out, py = y;
      if (rough) { const n = fbm((run + L * s) * 0.15, y * 0.2) - 0.5; px += nx * n * rough; pz += nz * n * rough; py += (vnoise(px * 0.3, pz * 0.3) - 0.5) * rough * 0.4 * t; }
      pos.push(px, py, pz); uv.push(run + L * s, y);
    }
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const q = base + r * (cols + 1) + c;
      idx.push(q, q + cols + 1, q + 1, q + 1, q + cols + 1, q + cols + 2);
    }
    base += (rows + 1) * (cols + 1); run += L;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true;
  // 法線方向不確定時兩面都畫
  m.material = mat.clone(); m.material.side = THREE.DoubleSide;
  return m;
}

/* 雲海貼圖：用 canvas 畫柔和的雲 */
function cloudTexture() {
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S;
  const x = c.getContext('2d'), img = x.createImageData(S, S);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const u = i / S * 6, v = j / S * 6;
    let n = fbm(u, v, 5); n = Math.max(0, (n - 0.38) * 2.4);
    const k = (j * S + i) * 4; img.data[k] = img.data[k + 1] = img.data[k + 2] = 255; img.data[k + 3] = Math.min(255, n * 255);
  }
  x.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function buildIsland(scene, env) {
  const g = new THREE.Group(); scene.add(g);

  // 海
  const waterNormals = new THREE.TextureLoader().load(A + 'tex/waternormals.jpg', t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; });
  const water = new Water(new THREE.PlaneGeometry(6000, 6000), {
    textureWidth: env.waterRes || 1024, textureHeight: env.waterRes || 1024, waterNormals, sunDirection: env.sunDir.clone(),
    sunColor: 0xffffff, waterColor: 0x0d2a33, distortionScale: 2.2, fog: true,
  });
  water.rotation.x = -Math.PI / 2; water.position.y = -0.4; g.add(water);

  // 岩岸：最外圈粗糙岩壁，從海面下到第一層
  g.add(stoneWall(P1, LV.l1, -6, M.rock, { batter: 0.9, curve: 0.3, rows: 8, rough: 4 }));
  g.add(topSurface(P1, LV.l1, M.grass));
  // 石垣
  g.add(stoneWall(P2, LV.l2, LV.l1, M.stone, { batter: 0.28, curve: 0.6, rows: 6 }));
  g.add(topSurface(P2, LV.l2, M.grass));
  g.add(stoneWall(P3, LV.l3, LV.l2, M.stone, { batter: 0.26, curve: 0.6, rows: 6 }));
  g.add(topSurface(P3, LV.l3, M.gravel));
  // 頂層前緣的石欄
  box(290, 0.9, 0.5, M.granite, 5, LV.l3 + 0.45, -14.2, g);

  // 道路：碼頭 → 第一層 → 穿過驗圖館石門 → 第二層前院 → 大階梯 → 頂層
  const road = [];
  const strip = (x1, z1, y1, x2, z2, y2, w = 6, mat = M.paving) => {
    const L = Math.hypot(x2 - x1, z2 - z1), geo = new THREE.BoxGeometry(w, 0.3, L); worldUV(geo);
    const m = new THREE.Mesh(geo, mat); m.position.set((x1 + x2) / 2, (y1 + y2) / 2 + 0.15, (z1 + z2) / 2);
    m.rotation.y = Math.atan2(x2 - x1, z2 - z1); m.rotation.x = -Math.atan2(y2 - y1, L); m.receiveShadow = true; g.add(m); road.push([x1, z1, x2, z2]);
  };
  strip(-150, 112, 0.6, -150, 86, LV.l1, 6, M.hinoki);           // 碼頭坡道
  strip(-150, 86, LV.l1, -95, 82, LV.l1);
  strip(-95, 82, LV.l1, -70, 72, LV.l2 - 0.2);                   // 往石門的坡
  strip(-70, 72, LV.l2, -62, 50, LV.l2);
  strip(-62, 50, LV.l2, -10, 40, LV.l2);
  strip(-10, 40, LV.l2, 30, 40, LV.l2);
  // 前院（鏡池＋銅門）
  box(48, 0.3, 22, M.paving, 0, LV.l2 + 0.15, 22, g);
  const mirror = new THREE.Mesh(new THREE.BoxGeometry(26, 0.2, 9), M.koi); mirror.position.set(0, LV.l2 + 0.25, 27); g.add(mirror);
  // 大階梯到頂層
  for (let i = 0; i < 14; i++) box(16, 0.5, 0.9, M.granite, 0, LV.l2 + 0.25 + i * 0.5, -1 - i * 0.9, g);
  box(16, 7, 13, M.stone, 0, LV.l2 + 3.5 - 0.5, -6.5, g).visible = false;

  // 第二層庭園：枯山水砂床（大石另外撒）
  for (const [x, z, w, d] of [[-95, 30, 34, 18], [-100, -40, 24, 30], [75, -40, 34, 22], [-120, 10, 18, 22]]) {
    const bed = box(w, 0.12, d, M.gravel, x, LV.l2 + 0.06, z, g); bed.castShadow = false;
    box(w + 0.6, 0.3, 0.4, M.granite, x, LV.l2 + 0.15, z - d / 2, g); box(w + 0.6, 0.3, 0.4, M.granite, x, LV.l2 + 0.15, z + d / 2, g);
    box(0.4, 0.3, d, M.granite, x - w / 2, LV.l2 + 0.15, z, g); box(0.4, 0.3, d, M.granite, x + w / 2, LV.l2 + 0.15, z, g);
  }
  // 碼頭
  box(10, 1, 40, M.hinoki, -150, 0.6, 132, g);
  for (let i = 0; i < 9; i++) [-4.5, 4.5].forEach(dx => box(0.5, 4, 0.5, M.post, -150 + dx, -1, 114 + i * 5, g));
  // 直升機坪
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(14, 14.5, 1.2, 48), M.granite); pad.position.set(-160, LV.l1 + 0.6, 66); pad.receiveShadow = true; g.add(pad);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(9, 0.25, 6, 64), M.warmGlow); ring.rotation.x = Math.PI / 2; ring.position.set(-160, LV.l1 + 1.25, 66); g.add(ring);

  // 雲海：幾層環形雲，島附近空出來
  const ct = cloudTexture();
  const clouds = [];
  [[1.2, 0.0, 0.3]].forEach(([y, rot, op], k) => {
    const geo = new THREE.RingGeometry(700 + k * 40, 3200, 200, 16);
    const t = ct.clone(); t.repeat.set(10 + k * 3, 10 + k * 3); t.needsUpdate = true;
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, alphaMap: t, transparent: true, opacity: op, depthWrite: false, color: 0xf2efe8, fog: true }));
    m.rotation.x = -Math.PI / 2; m.rotation.z = rot; m.position.y = y; m.renderOrder = 2; g.add(m); clouds.push(m);
  });

  // 遠方的島（先拿掉：程式做的錐形山不夠真）
  const far = new THREE.Group(); far.visible = false; g.add(far);
  [[-900, -1200, 160], [500, -1500, 230], [1300, -700, 140], [-1500, -300, 120], [1600, 400, 90], [-700, 1300, 110], [200, -2200, 300]].forEach(([x, z, h], i) => {
    const geo = new THREE.ConeGeometry(h * 1.4, h, 40, 12, true);
    const p = geo.attributes.position;
    for (let k = 0; k < p.count; k++) { const yy = p.getY(k); const n = fbm(p.getX(k) * 0.01 + i, p.getZ(k) * 0.01, 4); p.setX(k, p.getX(k) * (0.75 + n * 0.5)); p.setZ(k, p.getZ(k) * (0.75 + n * 0.5)); p.setY(k, yy + n * h * 0.25); }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, M.rock); m.position.set(x, h / 2 - 10, z); far.add(m);
  });

  return { group: g, water, clouds, road };
}

/* 樹、灌木、岩石、燈籠：用 InstancedMesh，一種模型只畫一次 */
export async function instanceModel(scene, name, list, { height = 10, jitter = 0.25, shadow = true, variant = null } = {}) {
  const gl = await loadModel(name); if (!gl || !list.length) return;
  let root = gl.scene;
  if (variant !== null) { const kids = []; root.traverse(o => { if (o.isMesh) { let t = o; while (t.parent && t.parent !== gl.scene) t = t.parent; if (!kids.includes(t)) kids.push(t); } }); const pick = kids[variant % kids.length]; root = new THREE.Group(); const c = pick.clone(true); c.position.set(0, 0, 0); root.add(c); }
  root.updateMatrixWorld(true);
  const box3 = new THREE.Box3().setFromObject(root), size = box3.getSize(new THREE.Vector3());
  const base = height / size.y, c = box3.getCenter(new THREE.Vector3());
  const fix = new THREE.Matrix4().makeTranslation(-c.x, -box3.min.y, -c.z);
  root.traverse(o => {
    if (!o.isMesh) return;
    const im = new THREE.InstancedMesh(o.geometry, o.material, list.length);
    im.castShadow = shadow; im.receiveShadow = true;
    const local = new THREE.Matrix4().multiplyMatrices(fix, o.matrixWorld);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3();
    list.forEach(([x, y, z, k = 1, r = Math.random() * 6.28], i) => {
      const sc = base * k * (1 + (Math.random() - 0.5) * jitter);
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r); s.setScalar(sc);
      m.compose(new THREE.Vector3(x, y, z), q, s).multiply(local);
      im.setMatrixAt(i, m);
    });
    im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere();
    if (o.material && /leaves|twig|leaf/i.test(o.material.name)) { o.material.side = THREE.DoubleSide; o.material.transparent = false; o.material.depthWrite = true; o.material.alphaTest = 0.45; }
    scene.add(im);
  });
}

/* 依台地與建築佔地，撒樹 */
export function scatter(n, area, avoid, seed = 1, minGap = 6) {
  const out = []; let tries = 0, s = seed;
  const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  while (out.length < n && tries++ < n * 60) {
    const x = area[0] + rnd() * (area[2] - area[0]), z = area[1] + rnd() * (area[3] - area[1]);
    if (avoid(x, z)) continue;
    if (out.some(p => Math.hypot(p[0] - x, p[2] - z) < minGap)) continue;
    out.push([x, groundY(x, z), z, 0.75 + rnd() * 0.5, rnd() * 6.28]);
  }
  return out;
}
