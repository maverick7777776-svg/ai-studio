import { fitCamera } from './rig-camera.js';
import * as T from '/vendor/astra/three.module.min.js';
import { rig } from './rig.js';
import { inspectRig } from './clearance.js';

let stage;
function makeStage() {
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setSize(720, 510, false);
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera();
  const mint = new T.Color('#99ecd6');
  scene.background = new T.Color('#122c3c');
  const light = new T.DirectionalLight(0xffefda, 2.15);
  light.position.set(-90, 240, 150);
  scene.add(light, new T.HemisphereLight(0xf1f9ff, 0x869cb8, 1.82));
  const mat = new T.MeshStandardMaterial({ metalness: 0.11, roughness: 0.57 });
  /** @param {T.BufferGeometry} shape @param {T.Material} [material] */
  function pool(shape, material = mat) {
    const mesh = new T.InstancedMesh(shape, material, 256);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.frustumCulled = false;
    scene.add(mesh);
    return mesh;
  }
  // Exact analytic surfaces are conservatively approximated by inscribed triangles.
  const balls = pool(new T.SphereGeometry(1, 16, 12));
  const rods = pool(new T.CylinderGeometry(1, 1, 1, 16));
  const boxes = pool(new T.BoxGeometry());
  const walls = pool(
    new T.BoxGeometry(),
    new T.MeshLambertMaterial({ transparent: true, opacity: 0.12, depthWrite: false })
  );
  const meshes = [balls, rods, boxes, walls],
    up = new T.Vector3(0, 1, 0),
    obj = new T.Object3D();
  const color = new T.Color(),
    a = new T.Vector3(),
    b = new T.Vector3(),
    delta = new T.Vector3();
  function put(mesh, point, size, tint, direction = null) {
    obj.position.copy(point);
    obj.scale.fromArray(size);
    obj.quaternion.identity();
    if (direction) obj.quaternion.setFromUnitVectors(up, direction);
    obj.updateMatrix();
    mesh.setMatrixAt(mesh.count, obj.matrix);
    mesh.setColorAt(mesh.count++, color.set(tint));
  }
  const grid = new T.GridHelper(248, 16, mint, 0x436671);
  scene.add(grid);
  const shadow = new T.Mesh(
    new T.CircleGeometry(1, 32),
    new T.MeshBasicMaterial({ color: 0x07131b, opacity: 0.37, transparent: true, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(61, 28, 1);
  scene.add(shadow);
  const marker = pool(new T.SphereGeometry(1, 12, 8), new T.MeshBasicMaterial());
  meshes.push(marker);
  function render(m, t, load, player, visual, yaw, correction, build = 1, mirror = false, dock = 0) {
    const data = rig(m, t, load, player, visual, build, mirror, dock);
    const report = inspectRig(data);
    const floor = data.gear.find((s) => s.name === '地面');
    grid.position.y = floor.a[1] + 3.08;
    shadow.position.y = grid.position.y + 0.1;
    for (const mesh of meshes) mesh.count = 0;
    for (const part of [...data.gear, ...data.body]) {
      a.fromArray(part.a);
      if (part.size) {
        if (part.name === '跑帶') {
          // Printed tread, coplanar in the solid envelope. Draw after the belt with LEQUAL.
          put(boxes, a, part.size, part.color);
          for (let i = 0; i < 10; i++)
            put(boxes, b.set(-67 + 14 * i + 14 * ((t * 4) % 1), 0.98, 0), [1, 0.04, 64], '#7198a6');
          continue;
        }
        put(part.name.endsWith('牆') ? walls : boxes, a, part.size, part.color);
        continue;
      }
      b.fromArray(part.b);
      const r = part.r;
      put(balls, a, [r, r, r], part.color);
      delta.subVectors(b, a);
      const length = delta.length();
      if (length > 0) {
        put(balls, b, [r, r, r], part.color);
        put(rods, a.lerp(b, 0.5), [r, length, r], part.color, delta.normalize());
      }
    }
    if (visual) {
      const body = data.body[0];
      a.fromArray(body.a).lerp(b.fromArray(body.b), 0.39);
      a.z += 10;
      put(marker, a, [3.8, 3.8, 3.8], correction ? '#ff3f33' : '#ffdb59');
    }
    for (const mesh of meshes) {
      if (!mesh.count) continue;
      for (const buffer of [mesh.instanceMatrix, mesh.instanceColor]) {
        buffer.clearUpdateRanges();
        buffer.addUpdateRange(0, mesh.count * buffer.itemSize);
        buffer.needsUpdate = true;
      }
    }
    fitCamera(camera, m.id, yaw);
    renderer.render(scene, camera);
    const canvas = renderer.domElement;
    canvas.dataset.frames = String(renderer.info.render.frame);
    canvas.dataset.calls = String(renderer.info.render.calls);
    canvas.dataset.triangles = String(renderer.info.render.triangles);
    canvas.dataset.role = player ? 'player' : 'coach';
    canvas.dataset.pairs = String(report.pairs);
    canvas.dataset.phase = String(data.phase);
    canvas.dataset.hits = String(report.issues.length);
    canvas.dataset.nearest = report.pair;
    canvas.dataset.min = report.min.toFixed(6);
    return report;
  }
  return { canvas: renderer.domElement, render };
}
export function rigView(container) {
  stage ??= makeStage();
  stage.canvas.id = 'rig';
  stage.canvas.setAttribute('aria-label', '動作與器材三維淨空檢視');
  container.append(stage.canvas);
  return stage;
}
