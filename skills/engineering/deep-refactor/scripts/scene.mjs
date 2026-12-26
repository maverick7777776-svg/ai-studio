#!/usr/bin/env node
// 檢查 Three.js 場景：把整個場景的三角形讀出來算幾何、遮擋、比例，再自己換角度拍圖，查光影和透視有沒有破圖。
//   node scene.mjs --root dashboard --path /office3d.html --ready '!!window.__office' --settle 6000 --shots 圖
//   node scene.mjs --url http://127.0.0.1:8788/space/ --phone
//   --target 名字          這個東西從現在的鏡頭看得到幾成、被誰擋住（可重複）
//   --sizes 尺寸表.json     [{"名稱":"門","找":"door|門","高":[2.0,2.4],"寬":[0.8,1.2],"深":[…]}]，單位公尺，和實際尺寸逐項比
//   --layout 排列表.json   物件之間的排列，寫法見下面「排列表」　　--between "杯~桌"  直接量兩個東西的距離、方位、有沒有碰到
//   --motion 5 --mover "car|車"  看會動的東西 5 秒：撞在一起、瞬間移動、橫著走
//   --unit 1               一單位等於幾公尺　　--at "x,y,z>tx,ty,tz"  加拍指定鏡頭（可重複）
//   --json 現在.json --compare 之前.json　　--strict 有「嚴重」就回傳失敗
// 不用改網頁：靠 Three.js 內建給開發工具的通知拿到場景和鏡頭，打包過、版本不同也可以。
// 看不到的：頂點在著色器裡才移動的東西（水面、草、旗子）、粒子、線、文字貼片。額外角度沒有後製效果，顏色以「現在」那張為準。
import { writeFile, readFile, mkdir } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { launch, serve } from './browser.mjs';

// 在網頁程式之前先掛上：記住每個畫布最後畫的「主場景」（物件最多的那個；後製用的全螢幕貼片不算）
function hook() {
  const S = window.__sceneProbe = { list: [], revision: null }, bus = window.__THREE_DEVTOOLS__ = new EventTarget();
  bus.addEventListener('register', e => { S.revision = e.detail?.revision ?? null; });
  bus.addEventListener('observe', e => {
    const r = e.detail; if (typeof r?.render !== 'function' || !r.domElement) return;
    const rec = { renderer: r, render: r.render, scene: null, camera: null, n: 0 }; S.list.push(rec);
    r.render = function (scene, camera, ...rest) {
      if (camera?.isCamera && scene?.isScene) { let n = 0; if (scene === rec.scene) n = rec.n; else scene.traverseVisible(o => { if (o.isMesh) n++; }); if (n >= rec.n && n > 0 && (scene !== rec.scene || camera.isPerspectiveCamera || !rec.camera?.isPerspectiveCamera)) Object.assign(rec, { scene, camera, n }); }
      return rec.render.call(this, scene, camera, ...rest);
    };
  });
}

/* 在頁面裡跑。回傳數字、問題清單、各角度的圖 */
async function probe({ unit, targets, sizes, extra, shoot, layout, motion, mover }) {
  const P = window.__sceneProbe.list.filter(x => x.scene).sort((a, b) => b.n - a.n)[0];
  if (!P) return { error: window.__sceneProbe.list.length ? '有 3D 畫布，但還沒畫出任何場景（載入沒完成？加長 --settle 或給 --ready）' : '這一頁沒有用到 Three.js，或版本太舊' };
  const { renderer, scene, camera } = P, issues = [], add = (sev, rule, el, note = '') => issues.push({ sev, rule, el, note });
  const m = v => (v * unit).toFixed(Math.abs(v * unit) < 1 ? 2 : 1) + ' m', V3 = scene.position.constructor;
  scene.updateMatrixWorld(true); camera.updateMatrixWorld?.(true);

  // ── 一、把看得見的三角形全部轉成世界座標 ──
  const name = o => { const own = o.name || o.userData?.name; if (own) return String(own); let up = o.parent; while (up && !up.name) up = up.parent; const mat = [].concat(o.material)[0]; return `${up?.name && up !== scene ? up.name + '／' : ''}${(o.geometry?.type ?? o.type).replace('Geometry', '')}${mat?.name ? '〔' + mat.name + '〕' : ''}#${o.id}`; };
  const LIT = /MeshStandard|MeshPhysical|MeshPhong|MeshLambert|MeshToon/, CAP = 4e6, items = [], pieces = []; let total = 0, skipped = 0, noShadowInfo = 0;
  scene.traverseVisible(o => {
    if (!o.isMesh || !o.geometry?.attributes?.position || (camera.layers && !o.layers.test(camera.layers))) return;
    const g = o.geometry, pos = g.attributes.position, idx = g.index, mats = [].concat(o.material), n = idx ? idx.count : pos.count, from = g.drawRange.start, to = Math.min(n, from + g.drawRange.count);
    const groups = Array.isArray(o.material) && g.groups.length ? g.groups : [{ start: 0, count: n, materialIndex: 0 }], copies = o.isInstancedMesh ? o.count : 1;
    if (!mats.some(x => x?.visible)) return;
    if (total + (to - from) / 3 * copies > CAP) { skipped++; return; }
    const e = o.matrixWorld.elements; if (!e.every(Number.isFinite)) return add('嚴重', '位置算壞了（NaN），整個東西會消失', name(o));
    const local = new Float32Array(pos.count * 3), v = new V3(); let bad = 0;
    for (let i = 0; i < pos.count; i++) { if (o.getVertexPosition) o.getVertexPosition(i, v); else v.fromBufferAttribute(pos, i); if (!(Number.isFinite(v.x) && Number.isFinite(v.y) && Number.isFinite(v.z))) bad++; local[i * 3] = v.x; local[i * 3 + 1] = v.y; local[i * 3 + 2] = v.z; }
    if (bad) return add('嚴重', '頂點座標有 NaN，形狀會破掉', name(o), `${bad}／${pos.count} 個點`);
    const label = name(o), tri = [], nor = g.attributes.normal; let flipped = 0, checked = 0;
    for (const gr of groups) {
      const mat = mats[gr.materialIndex ?? 0]; if (!mat?.visible) continue;
      for (let k = Math.max(from, gr.start); k + 2 < Math.min(to, gr.start + gr.count); k += 3) {
        const a = idx ? idx.getX(k) : k, b = idx ? idx.getX(k + 1) : k + 1, c = idx ? idx.getX(k + 2) : k + 2; tri.push(a, b, c, gr.materialIndex ?? 0);
        if (nor && checked < 3000 && (k / 3) % 3 === 0) { // 面的朝向和法線要同一邊，不然光會打在背面
          const A = a * 3, B = b * 3, C = c * 3, ux = local[B] - local[A], uy = local[B + 1] - local[A + 1], uz = local[B + 2] - local[A + 2], wx = local[C] - local[A], wy = local[C + 1] - local[A + 1], wz = local[C + 2] - local[A + 2];
          const d = (uy * wz - uz * wy) * (nor.getX(a) + nor.getX(b) + nor.getX(c)) + (uz * wx - ux * wz) * (nor.getY(a) + nor.getY(b) + nor.getY(c)) + (ux * wy - uy * wx) * (nor.getZ(a) + nor.getZ(b) + nor.getZ(c)); if (d) { checked++; if (d < 0) flipped++; }
        }
      }
    }
    if (!tri.length) return;
    const lit = mats.some(x => LIT.test(x?.type));
    if (lit && !nor && !mats.every(x => x.flatShading)) add('中', '沒有法線，打光會整片全黑', label);
    if (lit && !o.isSkinnedMesh && checked > 3 && flipped / checked > 0.5) add('中', '法線方向反了，光會打在錯的那一面', label, `${Math.round(flipped / checked * 100)}% 的面`);
    pieces.push({ o, local, tri: Uint32Array.from(tri), mats, label, copies }); total += tri.length / 4 * copies;
  });
  const T = new Float32Array(total * 9), owner = new Int32Array(total), side = new Uint8Array(total); let t = 0; // side：0 只畫正面、1 只畫背面、2 兩面
  for (const p of pieces) for (let c = 0; c < p.copies; c++) {
    let M = p.o.matrixWorld; if (p.o.isInstancedMesh) { const I = M.clone(); p.o.getMatrixAt(c, I); M = I.premultiply(p.o.matrixWorld); }
    const e = M.elements, mirror = M.determinant() < 0, box = [1 / 0, 1 / 0, 1 / 0, -1 / 0, -1 / 0, -1 / 0], id = items.length, L = p.local, t0 = t;
    if (Math.abs(M.determinant()) < 1e-15) continue; // 縮成 0 的實例是常見的「隱藏」寫法
    for (let k = 0; k < p.tri.length; k += 4) {
      const order = mirror ? [0, 2, 1] : [0, 1, 2];
      for (let j = 0; j < 3; j++) { const q = p.tri[k + order[j]] * 3, x = L[q], y = L[q + 1], z = L[q + 2]; for (let d = 0; d < 3; d++) { const w = e[d] * x + e[d + 4] * y + e[d + 8] * z + e[d + 12]; T[t * 9 + j * 3 + d] = w; if (w < box[d]) box[d] = w; if (w > box[d + 3]) box[d + 3] = w; } }
      owner[t] = id; side[t] = p.mats[p.tri[k + 3]]?.side ?? 0; t++;
    }
    const eye = camera.matrixWorld.elements, dome = p.mats.every(x => x.side === 1) && [0, 1, 2].every(d => eye[12 + d] > box[d] && eye[12 + d] < box[d + 3]); // 包住鏡頭、只畫內側的是天空罩，不算東西
    const mat = p.mats[0], clear = dome || p.mats.every(x => x.transparent || x.transmission > 0 || x.blending > 1);
    items.push({ o: p.o, label: p.label + (p.copies > 1 ? `[${c}]` : ''), box, mat, clear, t0, t1: t, size: [0, 1, 2].map(d => box[d + 3] - box[d]) });
  }
  const N = t; if (!N) return { error: '場景裡沒有看得到的東西', issues };

  // ── 二、BVH：之後每一條視線、每一次「附近有什麼」都靠它 ──
  const order = new Uint32Array(N), cen = new Float32Array(N * 3); for (let i = 0; i < N; i++) { order[i] = i; for (let d = 0; d < 3; d++) cen[i * 3 + d] = (T[i * 9 + d] + T[i * 9 + 3 + d] + T[i * 9 + 6 + d]) / 3; }
  const NB = [], NS = [], NC = [], NL = [], NR = []; // 盒子、起點、數量、左、右
  const build = root => { const todo = [root]; while (todo.length) {
    const [node, s, n] = todo.pop(), b = [1 / 0, 1 / 0, 1 / 0, -1 / 0, -1 / 0, -1 / 0], cb = [1 / 0, 1 / 0, 1 / 0, -1 / 0, -1 / 0, -1 / 0];
    for (let i = s; i < s + n; i++) { const q = order[i] * 9, c = order[i] * 3; for (let d = 0; d < 3; d++) { for (let j = 0; j < 3; j++) { const w = T[q + j * 3 + d]; if (w < b[d]) b[d] = w; if (w > b[d + 3]) b[d + 3] = w; } const w = cen[c + d]; if (w < cb[d]) cb[d] = w; if (w > cb[d + 3]) cb[d + 3] = w; } }
    NB[node] = b; NS[node] = s; NC[node] = n; NL[node] = -1; if (n <= 6) continue;
    let ax = 0; for (let d = 1; d < 3; d++) if (cb[d + 3] - cb[d] > cb[ax + 3] - cb[ax]) ax = d; const mid = (cb[ax] + cb[ax + 3]) / 2; let i = s, j = s + n - 1;
    while (i <= j) if (cen[order[i] * 3 + ax] < mid) i++; else { const x = order[i]; order[i] = order[j]; order[j--] = x; }
    let k = i - s; if (!k || k === n) k = n >> 1; const l = NB.length, r = l + 1; NB[l] = NB[r] = null; NL[node] = l; NR[node] = r; todo.push([l, s, k], [r, s + k, n - k]);
  } }; NB[0] = null; build([0, 0, N]);
  const stack = new Int32Array(256);
  // 一條線打到的所有面（由近到遠可自行排序）。front＝打到正面
  function cast(ox, oy, oz, dx, dy, dz, max, hit) {
    let sp = 0; stack[sp++] = 0; const ix = 1 / dx, iy = 1 / dy, iz = 1 / dz;
    while (sp) {
      const n = stack[--sp], b = NB[n]; let a = (b[0] - ox) * ix, c = (b[3] - ox) * ix, lo = Math.min(a, c), hi = Math.max(a, c); a = (b[1] - oy) * iy; c = (b[4] - oy) * iy; lo = Math.max(lo, Math.min(a, c)); hi = Math.min(hi, Math.max(a, c)); a = (b[2] - oz) * iz; c = (b[5] - oz) * iz; lo = Math.max(lo, Math.min(a, c)); hi = Math.min(hi, Math.max(a, c));
      if (!(hi >= Math.max(lo, 0)) || lo > max) continue;
      if (NL[n] >= 0) { stack[sp++] = NL[n]; stack[sp++] = NR[n]; continue; }
      for (let i = NS[n]; i < NS[n] + NC[n]; i++) {
        const q = order[i] * 9, ax = T[q], ay = T[q + 1], az = T[q + 2], e1x = T[q + 3] - ax, e1y = T[q + 4] - ay, e1z = T[q + 5] - az, e2x = T[q + 6] - ax, e2y = T[q + 7] - ay, e2z = T[q + 8] - az;
        const px = dy * e2z - dz * e2y, py = dz * e2x - dx * e2z, pz = dx * e2y - dy * e2x, det = e1x * px + e1y * py + e1z * pz; if (Math.abs(det) < 1e-14) continue;
        const f = 1 / det, sx = ox - ax, sy = oy - ay, sz = oz - az, u = f * (sx * px + sy * py + sz * pz); if (u < 0 || u > 1) continue;
        const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x, v = f * (dx * qx + dy * qy + dz * qz); if (v < 0 || u + v > 1) continue;
        const d = f * (e2x * qx + e2y * qy + e2z * qz); if (d > 0 && d < max) { const r = hit(d, order[i], det > 0); if (r !== undefined) max = r; }
      }
    }
  }
  const drawn = (tr, front) => side[tr] === 2 || (side[tr] === 0) === front;
  const nearest = (o, d, max, keep) => { let best = null; cast(...o, ...d, max, (x, tr, front) => { if (keep(tr, front)) { best = { d: x, tr, id: owner[tr], front }; return x; } }); return best; };
  // 點附近 tol 以內有沒有別的東西（用三角形的真實距離）
  function near(p, tol, not) {
    let sp = 0; stack[sp++] = 0; const T2 = tol * tol;
    while (sp) { const n = stack[--sp], b = NB[n]; if (p[0] < b[0] - tol || p[0] > b[3] + tol || p[1] < b[1] - tol || p[1] > b[4] + tol || p[2] < b[2] - tol || p[2] > b[5] + tol) continue; if (NL[n] >= 0) { stack[sp++] = NL[n]; stack[sp++] = NR[n]; continue; }
      for (let i = NS[n]; i < NS[n] + NC[n]; i++) { const id = owner[order[i]]; if (not(id)) continue; if (dist2(p, order[i] * 9) <= T2) return id; } }
    return -1;
  }
  function dist2(p, q) { // 點到三角形
    const a = [T[q], T[q + 1], T[q + 2]], b = [T[q + 3], T[q + 4], T[q + 5]], c = [T[q + 6], T[q + 7], T[q + 8]], sub = (x, y) => [x[0] - y[0], x[1] - y[1], x[2] - y[2]], dot = (x, y) => x[0] * y[0] + x[1] * y[1] + x[2] * y[2], ab = sub(b, a), ac = sub(c, a), ap = sub(p, a), d1 = dot(ab, ap), d2 = dot(ac, ap);
    const at = (v, w) => { const r = [0, 1, 2].map(i => a[i] + ab[i] * v + ac[i] * w - p[i]); return dot(r, r); }; if (d1 <= 0 && d2 <= 0) return at(0, 0);
    const bp = sub(p, b), d3 = dot(ab, bp), d4 = dot(ac, bp); if (d3 >= 0 && d4 <= d3) return at(1, 0); const vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) return at(d1 / (d1 - d3), 0);
    const cp = sub(p, c), d5 = dot(ab, cp), d6 = dot(ac, cp); if (d6 >= 0 && d5 <= d6) return at(0, 1); const vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) return at(0, d2 / (d2 - d6));
    const va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / (d4 - d3 + d5 - d6); return at(1 - w, w); } const s = 1 / (va + vb + vc); return at(vb * s, vc * s);
  }

  // ── 三、從鏡頭看出去：每條視線先碰到誰 ──
  const world = NB[0], diag = Math.hypot(world[3] - world[0], world[4] - world[1], world[5] - world[2]);
  function ray(cam, x, y) { const a = new V3(x, y, -1).unproject(cam), b = new V3(x, y, 0.5).unproject(cam), d = b.sub(a).normalize(), o = cam.isOrthographicCamera ? a : new V3().setFromMatrixPosition(cam.matrixWorld); return [[o.x, o.y, o.z], [d.x, d.y, d.z]]; }
  const nz = tr => { const q = tr * 9, u = [3, 4, 5].map(i => T[q + i] - T[q + i - 3]), w = [6, 7, 8].map(i => T[q + i] - T[q + i - 6]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n) || 1; return n.map(v => v / l); };
  const fight = new Map(), GX = 64, GY = 40, clash = i => { const a = items[i].mat; return a.depthTest !== false && a.depthWrite !== false && !a.polygonOffset; };
  function look(cam) { // 回傳這個角度的統計
    const seen = new Map(); let through = 0, cut = 0, empty = 0; const cz = -cam.matrixWorld.elements[8], cy = -cam.matrixWorld.elements[4 + 4 + 1], cx3 = -cam.matrixWorld.elements[10], blame = new Map();
    for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) {
      const [o, d] = ray(cam, (i + 0.5) / GX * 2 - 1, 1 - (j + 0.5) / GY * 2), hits = []; let limit = 1 / 0;
      cast(...o, ...d, 1 / 0, (x, tr, front) => { hits.push([x, tr, front]); if (drawn(tr, front) && !items[owner[tr]].clear) { limit = Math.min(limit, x * 1.0005 + 0.01 / unit); return limit; } });
      hits.sort((a, b) => a[0] - b[0]); const cos = d[0] * cz + d[1] * cy + d[2] * cx3 || 1, solid = hits.filter(h => !items[owner[h[1]]].clear), nearD = cam.isOrthographicCamera ? 0 : cam.near / cos;
      if (solid.some(h => h[0] < nearD && drawn(h[1], h[2]))) cut++;
      const shown = solid.filter(h => h[0] >= nearD && drawn(h[1], h[2])); if (!shown.length) { empty++; continue; }
      const first = shown[0], id = owner[first[1]]; seen.set(id, (seen.get(id) ?? 0) + 1);
      const back = solid.find(h => h[0] >= nearD && !drawn(h[1], h[2])); if (back && back[0] < first[0] * 0.98) { through++; blame.set(owner[back[1]], (blame.get(owner[back[1]]) ?? 0) + 1); }
      const z = first[0] * cos, eps = (cam.isOrthographicCamera ? (cam.far - cam.near) / 2 ** 24 : renderer.capabilities.logarithmicDepthBuffer ? z * 1e-6 : z * z * (cam.far - cam.near) / (cam.far * cam.near) / 2 ** 24) * 2 + z * 2e-7;
      for (const h of shown.slice(1)) { if ((h[0] - first[0]) * cos > eps) break; const k = owner[h[1]]; if (k === id || items[k].mat === items[id].mat || !clash(k) || !clash(id) || items[k].o.renderOrder !== items[id].o.renderOrder) continue; const a = nz(first[1]), b = nz(h[1]); if (Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) < 0.999) continue; const key = Math.min(k, id) + ',' + Math.max(k, id), f = fight.get(key) ?? { n: 0, views: new Set() }; f.n++; f.views.add(cam.__view ?? '現在'); fight.set(key, f); break; }
    }
    const all = GX * GY; return { seen, through: through / all, cut: cut / all, empty: empty / all, blame };
  }
  const now = look(camera), pc = x => Math.round(x * 100) + '%', visible = [...now.seen].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([i, n]) => ({ 名稱: items[i].label, 占畫面: pc(n / GX / GY) }));
  if (now.cut > 0.01) add('中', '鏡頭太貼近，東西被切開看得到裡面', '現在的鏡頭', `占畫面 ${pc(now.cut)}，near＝${camera.near}`);
  if (now.through > 0.02) { const [w, n] = [...now.blame].sort((a, b) => b[1] - a[1])[0]; add('輕', '看到東西的背面，會直接看穿', items[w].label, `占畫面 ${pc(now.through)}；刻意做剖面就不用管`); }

  // 指定目標：表面取樣，看得到幾成、被誰擋
  const cp = new V3().setFromMatrixPosition(camera.matrixWorld), blocked = [];
  for (const q of targets) {
    const re = new RegExp(q, 'i'), under = new Set(); scene.traverse(o => { if (o.name && re.test(o.name)) o.traverse(c => under.add(c)); }); const ids = items.map((x, i) => i).filter(i => under.has(items[i].o) || re.test(items[i].label)), mine = new Set(ids); if (!ids.length) { add('中', '找不到指定的目標', q); continue; }
    let all = 0, ok = 0, out = 0; const by = new Map(), tris = ids.flatMap(i => { const r = [], step = Math.max(1, Math.floor((items[i].t1 - items[i].t0) / 400)); for (let k = items[i].t0; k < items[i].t1; k += step) r.push(k); return r; });
    for (const k of tris) { const p = [cen[k * 3], cen[k * 3 + 1], cen[k * 3 + 2]], d = [p[0] - cp.x, p[1] - cp.y, p[2] - cp.z], l = Math.hypot(...d), u = d.map(v => v / l), n = nz(k); if (side[k] !== 2 && n[0] * u[0] + n[1] * u[1] + n[2] * u[2] > 0) continue; all++;
      const s = new V3(...p).project(camera); if (Math.abs(s.x) > 1 || Math.abs(s.y) > 1 || s.z > 1) { out++; continue; } const h = nearest([cp.x, cp.y, cp.z], u, l * 0.9995, (tr, f) => drawn(tr, f) && !items[owner[tr]].clear); if (!h || mine.has(h.id)) ok++; else by.set(h.id, (by.get(h.id) ?? 0) + 1); }
    blocked.push({ 目標: q, 看得到: all ? pc(ok / all) : '0%', 在畫面外: all ? pc(out / all) : '0%', 被誰擋: [...by].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([i, n]) => `${items[i].label} ${pc(n / all)}`) });
  }

  // ── 四、浮空、埋住、尺寸 ──
  const tol = 0.03 / unit, link = items.map((_, i) => i), root = i => { while (link[i] !== i) i = link[i] = link[link[i]]; return i; }, solidIds = items.map((x, i) => i).filter(i => !items[i].clear), MAX = 5000;
  let floating = [], buried = [];
  if (solidIds.length <= MAX) {
    for (const i of solidIds) {
      const x = items[i], c = [0, 1, 2].map(d => (x.box[d] + x.box[d + 3]) / 2), found = new Set(), step = Math.max(1, Math.floor((x.t1 - x.t0) * 3 / 30)), join = k => { found.add(k); link[root(k)] = root(i); };
      for (let k = x.t0 * 3; k < x.t1 * 3; k += step) { const k2 = near([T[k * 3], T[k * 3 + 1], T[k * 3 + 2]], tol, id => id === i || found.has(id) || items[id].clear); if (k2 >= 0) join(k2); }
      for (let d = 0; d < 3; d++) for (const s of [-1, 1]) { const v = [0, 0, 0]; v[d] = s; cast(...c, ...v.map(q => q || 1e-9), x.size[d] / 2 + tol, (_, tr) => { const k = owner[tr]; if (k !== i && !items[k].clear && !found.has(k)) join(k); }); }
      // 從三個方向數穿過幾個面：都是奇數＝這個點在別人肚子裡
      const pts = [c, ...[0, 0.33, 0.66, 0.99].map(f => { const k = x.t0 + Math.floor((x.t1 - x.t0 - 1) * f); return [0, 1, 2].map(d => cen[k * 3 + d] * 0.98 + c[d] * 0.02); })], inside = new Map();
      for (const p of pts) { const cnt = [new Map(), new Map(), new Map()]; [[0.0123, 1, 0.0231], [-0.0171, -1, 0.0117], [1, 0.0213, 0.0147]].forEach((v, q) => cast(...p, ...v, 1 / 0, (_, tr) => { const k = owner[tr]; if (k !== i && !items[k].clear) cnt[q].set(k, (cnt[q].get(k) ?? 0) + 1); })); for (const [k, n] of cnt[0]) if (n % 2 && cnt[1].get(k) % 2 && cnt[2].get(k) % 2) inside.set(k, (inside.get(k) ?? 0) + 1); }
      const w = [...inside].find(([k, n]) => n === pts.length && side[items[k].t0] !== 1); if (w) buried.push([i, w[0]]);
    }
    const area = new Map(); for (const i of solidIds) { const r = root(i), a = items[i].size[0] * items[i].size[2]; area.set(r, (area.get(r) ?? 0) + a); }
    const base = [...area].sort((a, b) => b[1] - a[1])[0]?.[0], parts = new Map(); for (const i of solidIds) { const r = root(i); if (r !== base) parts.set(r, [...(parts.get(r) ?? []), i]); }
    for (const ids of parts.values()) { const b = Math.min(...ids.map(i => items[i].box[1])), low = ids.find(i => items[i].box[1] === b), x = items[low], h = nearest([(x.box[0] + x.box[3]) / 2, b - 1e-4, (x.box[2] + x.box[5]) / 2], [1e-9, -1, 1e-9], 1 / 0, tr => !items[owner[tr]].clear && !ids.includes(owner[tr])); floating.push({ ids, low, gap: h ? h.d : null, on: h ? h.id : null }); }
    const once = new Set(), first = (kind, i) => { const k = kind + items[i].o.id; if (once.has(k)) return false; once.add(k); return true; }; // 同一種重複物件只報一次
    floating.sort((a, b) => (b.gap ?? 1 / 0) - (a.gap ?? 1 / 0)); const same = (list, get, i) => { const n = list.filter(x => items[get(x)].o === items[i].o).length; return n > 1 ? `（同樣的共 ${n} 個）` : ''; };
    for (const f of floating) if (first('f', f.low)) add('輕', '浮在空中，沒碰到任何東西', items[f.low].label + same(floating, x => x.low, f.low), `${f.ids.length > 1 ? `連同 ${f.ids.length} 個零件，` : ''}${f.gap == null ? '底下什麼都沒有' : `離下面的 ${items[f.on].label} ${m(f.gap)}`}`);
    for (const [i, k] of buried) if (first('b', i)) add('輕', '整個埋在別的東西裡，看不到卻還在畫', items[i].label + same(buried, x => x[0], i), `在 ${items[k].label} 裡面`);
  }
  // ── 物件之間的排列 ──
  // 用名字找東西：群組算一個，實例化的每一份各算一個
  function pick(pattern) {
    const re = new RegExp(pattern, 'i'), objs = [], out = []; scene.traverseVisible(o => { if (o !== scene && re.test(o.name || '')) { let up = o.parent; while (up && !objs.includes(up)) up = up.parent; if (!up) objs.push(o); } });
    for (const o of objs) { const kids = new Set(); o.traverseVisible(c => kids.add(c)); const ids = items.map((_, i) => i).filter(i => kids.has(items[i].o)); if (!ids.length) continue; if (o.isInstancedMesh) ids.forEach((i, k) => out.push({ name: `${o.name}[${k}]`, o, ids: [i] })); else out.push({ name: o.name, o, ids }); }
    for (const x of out) { x.box = [1 / 0, 1 / 0, 1 / 0, -1 / 0, -1 / 0, -1 / 0]; for (const i of x.ids) for (let d = 0; d < 3; d++) { x.box[d] = Math.min(x.box[d], items[i].box[d]); x.box[d + 3] = Math.max(x.box[d + 3], items[i].box[d + 3]); } x.c = [0, 1, 2].map(d => (x.box[d] + x.box[d + 3]) / 2); }
    return out;
  }
  // 兩個東西的真實關係：用三角形量，不是只比外框
  function relate(a, b) {
    const A = new Set(a.ids), B = new Set(b.ids), tris = x => x.ids.flatMap(i => { const s = Math.max(1, Math.ceil((items[i].t1 - items[i].t0) / Math.max(8, 600 / x.ids.length))), r = []; for (let k = items[i].t0; k < items[i].t1; k += s) r.push(k); return r; }), ta = tris(a), tb = tris(b);
    // 剛好擦過三角形邊緣（杯底貼著桌面）不算穿進去
    const rim = (h, tr, e) => [0, 1, 2].some(j => { const p = [0, 1, 2].map(d => T[tr * 9 + j * 3 + d]), v = [0, 1, 2].map(d => T[tr * 9 + (j + 1) % 3 * 3 + d] - p[d]), w = h.map((c, d) => c - p[d]), l = Math.hypot(...v), c = [v[1] * w[2] - v[2] * w[1], v[2] * w[0] - v[0] * w[2], v[0] * w[1] - v[1] * w[0]]; return Math.hypot(...c) / l < e; });
    let cross = 0, gap = 1 / 0; const deep = (list, other) => { for (const k of list) for (let j = 0; j < 3; j++) { const p = [0, 1, 2].map(d => T[k * 9 + j * 3 + d]), q = [0, 1, 2].map(d => T[k * 9 + (j + 1) % 3 * 3 + d]), v = q.map((x, d) => x - p[d]), l = Math.hypot(...v); if (l < 1e-9) continue; const e = 0.002 / unit; cast(...p, ...v.map(x => (x / l) || 1e-12), l - e, (x, tr) => { if (x > e && other.has(owner[tr]) && !rim(p.map((c, d) => c + v[d] / l * x), tr, e)) { const n = nz(tr), s = (x) => Math.abs(n[0] * (x[0] - T[tr * 9]) + n[1] * (x[1] - T[tr * 9 + 1]) + n[2] * (x[2] - T[tr * 9 + 2])); cross = Math.max(cross, Math.min(s(p), s(q))); } }); } };
    deep(ta, B); deep(tb, A); const far = (list, to) => { for (const k of list) for (let j = 0; j < 4; j++) { const p = j < 3 ? [0, 1, 2].map(d => T[k * 9 + j * 3 + d]) : [cen[k * 3], cen[k * 3 + 1], cen[k * 3 + 2]]; for (const q of to) { const d = dist2(p, q * 9); if (d < gap) gap = d; } } }; far(ta, tb); far(tb, ta); gap = Math.sqrt(gap);
    const over = [0, 2].every(d => Math.min(a.box[d + 3], b.box[d + 3]) > Math.max(a.box[d], b.box[d])), v = a.c.map((x, d) => x - b.c[d]), e = camera.matrixWorld.elements, right = v[0] * e[0] + v[1] * e[1] + v[2] * e[2], back = v[0] * e[8] + v[2] * e[10], flat = Math.hypot(v[0], v[2]), near2 = 0.02 / unit;
    const inside = a.box.every((x, d) => d < 3 ? x >= b.box[d] - near2 : x <= b.box[d] + near2), top = over && Math.abs(a.box[1] - b.box[4]) < near2 * 1.5, yaw = x => { const m2 = x.o.matrixWorld.elements; return Math.atan2(m2[8], m2[10]); }; let turn = Math.abs((yaw(a) - yaw(b)) * 180 / Math.PI) % 180; turn = Math.min(turn, 180 - turn);
    const words = []; if (top) words.push('放在上面'); else if (inside) words.push('在裡面'); else { if (a.box[1] >= b.box[4] - near2) words.push('上方'); if (a.box[4] <= b.box[1] + near2) words.push('下方'); if (flat > near2) { if (Math.abs(right) > flat * 0.38) words.push(right > 0 ? '右邊' : '左邊'); if (Math.abs(back) > flat * 0.38) words.push(back > 0 ? '前面' : '後面'); } }
    return { a: a.name, b: b.name, 方位: words.join('、') || '同一位置', 間距: +(gap * unit).toFixed(3), 穿進去: +(cross * unit).toFixed(3), 水平距離: +(flat * unit).toFixed(3), 高低差: +(v[1] * unit).toFixed(3), 轉角差: +turn.toFixed(1), top, inside };
  }
  /* 排列表：[{ "a":"杯", "b":"桌", "關係":"上面" }, …]。關係：上面、裡面、不重疊、旁邊（左右前後都可以，要給距離）、等距、排成一線、平行；「距離」:[最小, 最大] 公尺，可以單獨用 */
  const relations = [];
  for (const L of layout) {
    const as = pick(L.a), bs = L.b ? pick(L.b) : []; if (!as.length || (L.b && !bs.length)) { add('中', '排列表上的東西在場景裡找不到', as.length ? L.b : L.a); continue; }
    if (/等距|一線/.test(L.關係 ?? '')) { // 沿著最長的方向排，看間隔和有沒有歪出去
      const mean = [0, 2].map(d => as.reduce((s, x) => s + x.c[d], 0) / as.length); let xx = 0, zz = 0, xz = 0; for (const x of as) { const p = x.c[0] - mean[0], q = x.c[2] - mean[1]; xx += p * p; zz += q * q; xz += p * q; } const ang = Math.atan2(2 * xz, xx - zz) / 2, u = [Math.cos(ang), Math.sin(ang)];
      const s = as.map(x => ({ n: x.name, at: (x.c[0] - mean[0]) * u[0] + (x.c[2] - mean[1]) * u[1], off: Math.abs((x.c[2] - mean[1]) * u[0] - (x.c[0] - mean[0]) * u[1]) })).sort((x, y) => x.at - y.at), gaps = s.slice(1).map((x, i) => x.at - s[i].at), mid = [...gaps].sort((x, y) => x - y)[gaps.length >> 1];
      relations.push({ a: L.a, 關係: L.關係, 數量: as.length, 間隔: gaps.map(g => +(g * unit).toFixed(2)) });
      if (/等距/.test(L.關係)) gaps.forEach((g, i) => { if (Math.abs(g - mid) > Math.max(mid * 0.05, 0.02 / unit)) add('中', '間隔不一樣寬', `${s[i].n} 到 ${s[i + 1].n}`, `${m(g)}，其他是 ${m(mid)}`); });
      for (const x of s) if (x.off * unit > (L.誤差 ?? 0.05)) add('中', '沒有排在同一條線上', x.n, `歪出 ${m(x.off)}`); continue;
    }
    const pairs = []; as.forEach((a, i) => { let list = L.b ? bs : as.slice(i + 1); list = list.filter(b => b.o !== a.o || b.name !== a.name); if (L.關係 !== '不重疊') list = list.sort((p, q) => Math.hypot(...p.c.map((x, d) => x - a.c[d])) - Math.hypot(...q.c.map((x, d) => x - a.c[d]))).slice(0, 1); for (const b of list) if (L.關係 !== '不重疊' || [0, 1, 2].every(d => a.box[d] <= b.box[d + 3] && b.box[d] <= a.box[d + 3])) pairs.push([a, b]); });
    for (const [a, b] of pairs.slice(0, 200)) {
      const x = relate(a, b), who = `${x.a} 和 ${x.b}`; relations.push(x); const say = `現在是${x.方位}，間距 ${x.間距} m${x.穿進去 ? `，穿進去 ${x.穿進去} m` : ''}`;
      if (L.關係 === '上面' && !x.top) add('中', '應該放在上面，卻沒有', who, say); if (L.關係 === '裡面' && !x.inside) add('中', '應該在裡面，卻沒有', who, say); if (L.關係 === '平行' && Math.min(x.轉角差, Math.abs(90 - x.轉角差)) > (L.誤差 ?? 1)) add('中', '應該平行或垂直，卻歪了', who, `差 ${x.轉角差}°`);
      if (/不重疊|旁邊|上面/.test(L.關係 ?? '') && x.穿進去 > 0.01) add('嚴重', '兩個東西互相穿過去', who, `穿進去 ${x.穿進去} m`); if (L.距離 && (x.間距 < L.距離[0] || x.間距 > L.距離[1])) add('中', '間距不對', who, `${x.間距} m，應該 ${L.距離.join('～')} m`);
    }
  }

  // ── 會動的東西（車流、人流）：連續記位置 ──
  let moving = null;
  if (motion) {
    const list = pick(mover), I = scene.matrixWorld.clone(), at = x => { if (x.o.isInstancedMesh) { x.o.getMatrixAt(+x.name.match(/\[(\d+)\]$/)[1], I); I.premultiply(x.o.matrixWorld); return I.elements; } return x.o.matrixWorld.elements; };
    if (!list.length) add('中', '找不到會動的東西', mover);
    const cars = list.map(x => { const e = [...at(x)], inv = scene.matrixWorld.clone().fromArray(e).invert(), b = [1 / 0, 1 / 0, 1 / 0, -1 / 0, -1 / 0, -1 / 0], v = new V3(); for (const i of x.ids) for (let k = items[i].t0; k < items[i].t1; k++) for (let j = 0; j < 3; j++) { v.fromArray(T, k * 9 + j * 3).applyMatrix4(inv); const p = [v.x, v.y, v.z]; for (let d = 0; d < 3; d++) { b[d] = Math.min(b[d], p[d]); b[d + 3] = Math.max(b[d + 3], p[d]); } } return { x, b, path: [] }; });
    const start = performance.now(); let frames = 0;
    while (performance.now() - start < motion * 1000) { await new Promise(requestAnimationFrame); const time = performance.now() / 1000; scene.updateMatrixWorld(true); frames++;
      for (const c of cars) { const e = at(c.x), w = (x, z) => [e[0] * x + e[4] * (c.b[1] + c.b[4]) / 2 + e[8] * z + e[12], e[2] * x + e[6] * (c.b[1] + c.b[4]) / 2 + e[10] * z + e[14]]; c.path.push({ time, p: [e[12], e[13], e[14]], box: [w(c.b[0], c.b[2]), w(c.b[3], c.b[2]), w(c.b[3], c.b[5]), w(c.b[0], c.b[5])], y: [e[13] + c.b[1] * e[5], e[13] + c.b[4] * e[5]] }); } }
    const hit = (a, b) => { for (const poly of [a, b]) for (let i = 0; i < 2; i++) { const n = [poly[i + 1][1] - poly[i][1], poly[i][0] - poly[i + 1][0]], pr = q => q.map(p => p[0] * n[0] + p[1] * n[1]), A = pr(a), B = pr(b), s = 0.02 * Math.hypot(...n) / unit; if (Math.max(...A) < Math.min(...B) + s || Math.max(...B) < Math.min(...A) + s) return false; } return true; };
    const crash = new Map(); let live = 0;
    for (const c of cars) { const v = c.path.slice(1).map((q, i) => { const p = c.path[i], d = [q.p[0] - p.p[0], q.p[2] - p.p[2]], dt = q.time - p.time, l = Math.hypot(...d); return { l, s: l / dt, d, q }; }), run = v.filter(x => x.l > 1e-5); if (run.length < 3) continue; live++; const mid = run.map(x => x.s).sort((a, b) => a - b)[run.length >> 1];
      const jump = run.filter(x => x.s > mid * 6 && x.l * unit > 0.5); if (jump.length) add('輕', '瞬間移動', c.x.name, `一格跳 ${m(Math.max(...jump.map(x => x.l)))}；繞一圈回起點的話，要在看不到的地方跳`);
      const long = c.b[3] - c.b[0] > (c.b[5] - c.b[2]) * 1.3 ? 0 : c.b[5] - c.b[2] > (c.b[3] - c.b[0]) * 1.3 ? 1 : -1; if (long >= 0) { const slip = run.filter(x => { const e = x.q.box, ax = long ? [e[3][0] - e[0][0], e[3][1] - e[0][1]] : [e[1][0] - e[0][0], e[1][1] - e[0][1]]; return Math.abs(ax[0] * x.d[0] + ax[1] * x.d[1]) / Math.hypot(...ax) / x.l < 0.8; }).length; if (slip / run.length > 0.3) add('中', '車頭方向和前進方向不一致，像在橫著滑', c.x.name, `${pc(slip / run.length)} 的時間`); } }
    for (let i = 0; i < cars.length; i++) for (let j = i + 1; j < cars.length; j++) for (let k = 0; k < frames; k++) { const a = cars[i].path[k], b = cars[j].path[k]; if (Math.abs(a.p[0] - b.p[0]) + Math.abs(a.p[2] - b.p[2]) < 1e-6 && cars[i].x.o === cars[j].x.o) continue; if (a.y[0] < b.y[1] && b.y[0] < a.y[1] && hit(a.box, b.box)) crash.set(`${cars[i].x.name} 和 ${cars[j].x.name}`, (crash.get(`${cars[i].x.name} 和 ${cars[j].x.name}`) ?? 0) + 1); }
    for (const [k, n] of crash) add('嚴重', '會動的東西撞在一起、互相穿過', k, `${pc(n / frames)} 的時間`); moving = { 找到: list.length, 在動: live, 量了幾格: frames };
  }
  const measured = [];
  for (const s of sizes) {
    const re = new RegExp(s.找, 'i'), objs = []; scene.traverseVisible(o => { if (re.test(o.name || '')) { let up = o.parent; while (up && !objs.includes(up)) up = up.parent; if (!up) objs.push(o); } }); if (!objs.length) { add('中', '尺寸表上的東西在場景裡找不到', s.名稱); continue; }
    for (const o of objs) { const kids = new Set(); o.traverseVisible(c => kids.add(c)); const b = [1 / 0, 1 / 0, 1 / 0, -1 / 0, -1 / 0, -1 / 0]; for (const x of items) if (kids.has(x.o)) for (let d = 0; d < 3; d++) { b[d] = Math.min(b[d], x.box[d]); b[d + 3] = Math.max(b[d + 3], x.box[d + 3]); } if (b[0] === 1 / 0) continue;
      const flat = [b[3] - b[0], b[5] - b[2]].map(v => v * unit).sort((a, c) => c - a), got = { 高: (b[4] - b[1]) * unit, 寬: flat[0], 深: flat[1] }, wrong = ['高', '寬', '深'].filter(k => s[k] && (got[k] < s[k][0] || got[k] > s[k][1])); measured.push({ 名稱: s.名稱, 物件: o.name, ...Object.fromEntries(Object.entries(got).map(([k, v]) => [k, +v.toFixed(3)])), 對: !wrong.length });
      for (const k of wrong) add('中', '尺寸和真實比例不符', `${s.名稱}（${o.name}）`, `${k} ${got[k].toFixed(2)} m，應該 ${s[k].join('～')} m`); }
  }

  // ── 五、鏡頭、光影、材質設定 ──
  const el = renderer.domElement, css = el.getBoundingClientRect();
  if (camera.isPerspectiveCamera && css.width && css.height) {
    const want = css.width / css.height, off = Math.abs(camera.aspect / want - 1); if (off > 0.02) add('嚴重', '畫面比例不對，東西會被拉扁或拉長', '鏡頭', `鏡頭 ${camera.aspect.toFixed(2)}，畫布 ${want.toFixed(2)}`);
    if (camera.fov > 75) add('輕', '視角太廣，邊緣會變形', '鏡頭', `直向 ${Math.round(camera.fov)}°`);
    if (camera.far / camera.near > 1e5 && !renderer.capabilities.logarithmicDepthBuffer) add('輕', '遠近範圍差太大，遠處的面容易閃爍', '鏡頭', `near ${camera.near}、far ${camera.far}`);
  }
  if (css.width && el.width / css.width < Math.min(devicePixelRatio, 1) * 0.95) add('中', '畫布解析度比顯示的小，會模糊', '畫布', `${el.width} 畫成 ${Math.round(css.width)}`);
  const lights = [], sm = renderer.shadowMap, ids = new Set(), broken = []; scene.traverseVisible(o => { if (o.isLight && o.intensity > 0) lights.push(o); });
  const used = new Set(pieces.flatMap(p => p.mats)), lit = [...used].filter(x => LIT.test(x.type));
  if (lit.length && !lights.length && !scene.environment && !lit.some(x => x.envMap)) add('嚴重', '有要打光的材質，但場景沒有燈', '整個場景');
  for (const x of used) {
    for (const k of ['map', 'emissiveMap', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'alphaMap']) { const tx = x[k]; if (!tx || ids.has(tx.id + k)) continue; ids.add(tx.id + k); const im = tx.image ?? tx.source?.data;
      if (!tx.isRenderTargetTexture && !tx.isVideoTexture && (!im || (im.complete === true && im.naturalWidth === 0))) broken.push(x.name || k);
      if (renderer.outputColorSpace === 'srgb' && tx.colorSpace !== undefined && !tx.isRenderTargetTexture) { if (/^(map|emissiveMap)$/.test(k) && tx.colorSpace === '') add('中', '顏色貼圖沒標色彩空間，畫面會偏白、褪色', x.name || `${x.type}#${x.id}`, k); if (!/^(map|emissiveMap)$/.test(k) && tx.colorSpace === 'srgb') add('中', '資料貼圖被當成顏色，光影會不對', x.name || `${x.type}#${x.id}`, k); } }
    if (x.metalness > 0.8 && !x.envMap && !scene.environment) add('輕', '金屬沒有環境可以反射，會變成黑的', x.name || `${x.type}#${x.id}`);
  }
  if (broken.length) add('嚴重', '貼圖沒載到', broken.slice(0, 4).join('、'), `${broken.length} 張`);
  const casters = pieces.filter(p => p.o.castShadow).length; if (sm.enabled && !lights.some(l => l.castShadow)) add('輕', '開了陰影，但沒有燈會投影', '整個場景');
  if (sm.enabled && lights.some(l => l.castShadow) && !casters) add('中', '有會投影的燈，但沒有東西設成會產生影子', '整個場景');
  for (const l of lights.filter(x => x.castShadow && x.isDirectionalLight && sm.enabled)) {
    const c = l.shadow.camera, w = (c.right - c.left) / c.zoom, px = w * unit / l.shadow.mapSize.x, nm = l.name || `平行光#${l.id}`, A = new V3().setFromMatrixPosition(l.matrixWorld), B = new V3().setFromMatrixPosition(l.target.matrixWorld); c.position.copy(A); c.lookAt(B); c.updateMatrixWorld(true); c.updateProjectionMatrix();
    if (px > 0.05) add('輕', '影子解析度太低，邊緣會有鋸齒', nm, `一格 ${(px * 100).toFixed(0)} 公分`);
    if (!l.shadow.bias && !l.shadow.normalBias) add('輕', '影子沒設偏移，表面可能出現條紋', nm);
    let out = 0, all = 0; for (const [i, n] of now.seen) if (items[i].o.castShadow || items[i].o.receiveShadow) { const b = items[i].box, p = new V3((b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2).project(c); all += n; if (Math.abs(p.x) > 1 || Math.abs(p.y) > 1 || Math.abs(p.z) > 1) out += n; } if (all && out / all > 0.25) add('中', '影子範圍沒包住看得到的東西，影子會被切掉', nm, `畫面上 ${pc(out / all)} 在範圍外`);
  }

  // ── 六、自己換角度拍 ──
  // 鏡頭對準的東西：往上找到整個物件（一個人、一台車），繞著它的中心拍，不會卡進它裡面
  function around(id, r) {
    let best = null; for (let up = items[id].o; up && up !== scene; up = up.parent) { const kids = new Set(); up.traverseVisible(x => kids.add(x)); const ids = items.map((_, i) => i).filter(i => up.isInstancedMesh ? i === id : kids.has(items[i].o)), b = [1 / 0, 1 / 0, 1 / 0, -1 / 0, -1 / 0, -1 / 0]; for (const i of ids) for (let d = 0; d < 3; d++) { b[d] = Math.min(b[d], items[i].box[d]); b[d + 3] = Math.max(b[d + 3], items[i].box[d + 3]); } if (Math.hypot(b[3] - b[0], b[4] - b[1], b[5] - b[2]) > r * 0.9) break; best = { ids: new Set(ids), c: [0, 1, 2].map(d => (b[d] + b[d + 3]) / 2) }; }
    return best;
  }
  const shots = [];
  if (shoot && camera.isPerspectiveCamera) {
    const [o, d] = ray(camera, 0, 0), h = nearest(o, d, 1 / 0, (tr, f) => drawn(tr, f)), r = Math.min(Math.max(h?.d ?? diag / 4, diag / 200), diag * 2), aim = h ? around(h.id, r) : null, c = aim?.c ?? o.map((v, i) => v + d[i] * r), skip = aim?.ids ?? new Set(), az = Math.atan2(o[0] - c[0], o[2] - c[2]), pol = Math.asin(Math.max(-1, Math.min(1, (o[1] - c[1]) / r)));
    const orbit = (a, p, k = 1) => [c[0] + Math.sin(az + a) * Math.cos(p) * r * k, c[1] + Math.sin(p) * r * k, c[2] + Math.cos(az + a) * Math.cos(p) * r * k];
    const list = [['現在', null], ['左轉 45°', orbit(-0.785, pol)], ['右轉 45°', orbit(0.785, pol)], ['背後', orbit(Math.PI, Math.max(pol, 0.2))], ['俯視', orbit(0, 1.45, 1.2)], ['貼近看', orbit(0, pol, 0.4)], ...extra.map((e, i) => [`指定 ${i + 1}`, e[0], e[1]])];
    const small = document.createElement('canvas'); small.width = 160; small.height = 100; const sc = small.getContext('2d', { willReadFrequently: true }), keep = renderer.getRenderTarget();
    for (const [title, pos, to] of list) {
      const cam = camera.clone(); let moved = ''; cam.__view = title;
      if (pos) { let p = pos; if (!to) { const v = p.map((x, i) => x - c[i]), l = Math.hypot(...v), u = v.map(x => x / l), wall = nearest(c.map((x, i) => x + u[i] * r * 0.02), u, l, tr => !items[owner[tr]].clear && !skip.has(owner[tr])); if (wall && wall.d < r * 0.25) { shots.push({ title: title + '：太近有東西擋住，沒拍' }); continue; } if (wall) { p = c.map((x, i) => x + u[i] * Math.max(wall.d * 0.9, camera.near * 4)); moved = '（被擋住，鏡頭往前移）'; } } if (cam.parent) cam.parent = null; cam.position.set(...p); cam.up.set(0, 1, 0); cam.lookAt(...(to ?? c)); cam.updateMatrixWorld(true); }
      const s = pos ? look(cam) : now; renderer.setRenderTarget(null); P.render.call(renderer, scene, cam); sc.drawImage(el, 0, 0, 160, 100);
      const px = sc.getImageData(0, 0, 160, 100).data; let dark = 0, white = 0, sum = 0, sq = 0, pink = 0; const n = px.length / 4; for (let i = 0; i < px.length; i += 4) { const L = 0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]; sum += L; sq += L * L; if (L < 6) dark++; if (px[i] > 250 && px[i + 1] > 250 && px[i + 2] > 250) white++; if (px[i] > 240 && px[i + 1] < 20 && px[i + 2] > 240) pink++; }
      const sd = Math.sqrt(Math.max(0, sq / n - (sum / n) ** 2)); shots.push({ title: title + moved, dark: dark / n, white: white / n, empty: s.empty, data: el.toDataURL('image/jpeg', 0.85) });
      if (sd < 1.5) add(pos ? '輕' : '嚴重', '整張畫面同一個顏色，可能沒畫出來', title); else { if (white / n > 0.25) add('中', '過曝，一大片死白', title, pc(white / n)); if (dark / n > 0.6) add('輕', '太暗，大半是全黑', title, `${pc(dark / n)}；夜景或太空場景是正常的`); } if (pink / n > 0.01) add('嚴重', '出現洋紅色，著色器或貼圖壞了', title, pc(pink / n));
    }
    renderer.setRenderTarget(keep);
  }
  for (const [k, f] of [...fight].sort((a, b) => b[1].n - a[1].n)) if (f.n >= 3) { const [a, b] = k.split(',').map(Number); add(f.n / GX / GY > 0.02 ? '嚴重' : '中', '兩個面疊在同一個位置，會閃爍', items[a].label, `和 ${items[b].label}；出現在 ${[...f.views].join('、')}`); }
  return { revision: window.__sceneProbe.revision, items: items.length, triangles: N, skipped, size: [0, 1, 2].map(d => +((world[d + 3] - world[d]) * unit).toFixed(1)), camera: { 高度: +(cp.y * unit).toFixed(2), fov: camera.fov ?? null, 空白: pc(now.empty) }, lights: lights.length, visible, blocked, measured, relations, moving, issues, shots, contactSkipped: solidIds.length > MAX };
}

export async function inspect({ url, ready, settle = 4000, phone = false, unit = 1, targets = [], sizes = [], layout = [], motion = 0, mover = '.', at = [], shots, shoot = true }) {
  const browser = await launch();
  try {
    const page = await (await browser.newContext(phone ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, locale: 'zh-TW', timezoneId: 'Asia/Taipei' } : { viewport: { width: 1280, height: 800 }, locale: 'zh-TW', timezoneId: 'Asia/Taipei' })).newPage(), errors = new Set();
    page.on('pageerror', e => errors.add(String(e).slice(0, 200))); page.on('console', x => { if (x.type() === 'error' && /THREE|WebGL|shader/i.test(x.text())) errors.add(x.text().slice(0, 200)); });
    await page.addInitScript(hook); await page.goto(url, { waitUntil: 'load', timeout: 180000 }); if (ready) await page.waitForFunction(ready, null, { timeout: 180000 }); await page.waitForTimeout(settle);
    if (shots) { await mkdir(shots, { recursive: true }); await page.screenshot({ path: join(shots, '實際畫面.png'), timeout: 120000 }); }
    const r = await page.evaluate(probe, { unit, targets, sizes, layout, motion, mover, extra: at.map(s => s.split('>').map(p => p.split(',').map(Number))), shoot }); r.issues ??= [];
    for (const e of errors) r.issues.push({ sev: '嚴重', rule: '程式或著色器錯誤', el: '整頁', note: e });
    if (shots && r.shots?.length) { // 併成一張，一次看完全部角度
      const w = phone ? 300 : 640; await page.goto('about:blank'); await page.setViewportSize({ width: w * 3 + 40, height: 400 });
      await page.setContent(`<style>body{margin:10px;background:#222;color:#fff;font:16px sans-serif;display:grid;grid-template-columns:repeat(3,${w}px);gap:10px}img{width:100%;display:block}</style>${r.shots.map(s => !s.data ? `<div>${s.title}</div>` : `<div><img src="${s.data}">${s.title}</div>`).join('')}`);
      await page.waitForFunction(() => [...document.images].every(i => i.complete)); await page.screenshot({ path: join(shots, '各角度.png'), fullPage: true, timeout: 120000 });
    }
    for (const s of r.shots ?? []) delete s.data; return r;
  } finally { await browser.close(); }
}
export const count = r => { const n = { 嚴重: 0, 中: 0, 輕: 0 }; for (const i of r.issues) n[i.sev]++; return n; };

async function main() {
  const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; }, many = k => args.flatMap((a, i) => a === '--' + k ? [args[i + 1]] : []);
  const site = opt('url') ? null : await serve(resolve(opt('root', '.'))), url = opt('url') ?? `http://127.0.0.1:${site.address().port}${opt('path', '/')}`; let r;
  try { r = await inspect({ url, ready: opt('ready'), settle: Number(opt('settle', 4000)), phone: args.includes('--phone'), unit: Number(opt('unit', 1)), targets: many('target'), sizes: opt('sizes') ? JSON.parse(await readFile(opt('sizes'), 'utf8')) : [], layout: [...(opt('layout') ? JSON.parse(await readFile(opt('layout'), 'utf8')) : []), ...many('between').map(s => ({ a: s.split('~')[0], b: s.split('~')[1] }))], motion: Number(opt('motion', 0)), mover: opt('mover', 'car|車'), at: many('at'), shots: opt('shots') }); } finally { site?.close(); }
  if (r.error) { console.log(r.error); for (const i of r.issues) console.log(`  ${i.rule}　${i.note}`); process.exitCode = 1; return; }
  const n = count(r), old = opt('compare') ? JSON.parse(await readFile(opt('compare'), 'utf8')).count : null;
  console.log(`${opt('path', url)}：` + Object.entries(n).map(([k, v]) => `${k} ${old ? `${old[k]} → ` : ''}${v}`).join('、'));
  console.log(`  ${r.items} 個東西、${r.triangles.toLocaleString()} 個三角形，整體 ${r.size.join('×')} m（寬×高×深），鏡頭離地 ${r.camera.高度} m，${r.lights} 盞燈`);
  if (r.skipped) console.log(`  三角形太多，有 ${r.skipped} 個東西沒檢查`); if (r.contactSkipped) console.log('  東西超過 5,000 個，浮空和埋住沒檢查');
  console.log('  畫面上占最多的：' + r.visible.slice(0, 6).map(v => `${v.名稱} ${v.占畫面}`).join('、'));
  for (const b of r.blocked) console.log(`  「${b.目標}」看得到 ${b.看得到}${b.在畫面外 !== '0%' ? `，${b.在畫面外} 在畫面外` : ''}${b.被誰擋.length ? '，被擋：' + b.被誰擋.join('、') : ''}`);
  if (r.measured.length) console.log(`  尺寸：對 ${r.measured.filter(x => x.對).length} 個、錯 ${r.measured.filter(x => !x.對).length} 個`);
  for (const x of r.relations.slice(0, 12)) console.log(x.間隔 ? `  ${x.a}：${x.數量} 個，間隔 ${x.間隔.join('、')} m` : `  ${x.a} 在 ${x.b} 的${x.方位}，間距 ${x.間距} m、水平差 ${x.水平距離} m、高低差 ${x.高低差} m、轉角差 ${x.轉角差}°${x.穿進去 ? `，穿進去 ${x.穿進去} m` : ''}`);
  if (r.moving) console.log(`  會動的：找到 ${r.moving.找到} 個，${r.moving.在動} 個在動，量了 ${r.moving.量了幾格} 格`);
  const by = new Map(); for (const i of r.issues) { const k = i.sev + '｜' + i.rule; by.set(k, [...(by.get(k) ?? []), i]); }
  for (const [k, list] of [...by].sort((a, b) => '嚴中輕'.indexOf(a[0][0]) - '嚴中輕'.indexOf(b[0][0]))) { console.log(`  ${k}（${list.length}）`); for (const i of list.slice(0, 5)) console.log(`     ${i.el}　${i.note}`); }
  if (opt('json')) await writeFile(opt('json'), JSON.stringify({ url: opt('path', url), count: n, ...r }, null, 1));
  if (args.includes('--strict') && n.嚴重) process.exitCode = 1;
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) await main();
