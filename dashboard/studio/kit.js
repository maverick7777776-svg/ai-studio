/* Geometry is authored in metres. Repeated parts share vertex data, including
   animated rig pieces. Only changing instance matrices are rewritten per frame. */
window.Yard = (function (T) {
  'use strict';
  const PI = Math.PI,
    V = (...a) => new T.Vector3(...a),
    up = V(0, 1, 0);
  const Y = {
    PI,
    T,
    V,
    ink: 0x263344,
    brass: 0xd59454,
    paper: 0xffecd0,
    iron: 0x465365,
    walnut: 0xa55f3b,
    mint: 0x50bcb2,
  };
  function group(p, x = 0, y = 0, z = 0, r = 0) {
    const g = new T.Group();
    g.position.set(x, y, z);
    g.rotation.y = r;
    p.add(g);
    return g;
  }
  function canvas(w, h, draw) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    draw?.(g, w, h);
    const map = new T.CanvasTexture(c);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    map.userData.c = c;
    return map;
  }
  function init(s) {
    let seed = 7213;
    for (const c of s.id) seed = seed * 17 + c.charCodeAt(0);
    const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    const root = (s.root = group(s.scene)),
      pool = {},
      batches = new Map(),
      dynamic = [],
      disposables = new Set();
    root.name = 'workroom-' + s.id;
    Object.assign(s, { rand, actors: [], rects: [], points: [], updates: [], dynamic, root, disposables });
    const shape = {
      box: new T.BoxGeometry(),
      ball: new T.SphereGeometry(0.5, 10, 7),
      leaf: new T.IcosahedronGeometry(0.5, 0),
      cyl: new T.CylinderGeometry(0.5, 0.5, 1, 12),
      cone: new T.CylinderGeometry(0.31, 0.5, 1, 12),
      ring: new T.TorusGeometry(0.45, 0.05, 6, 22),
      rod: new T.CylinderGeometry(0.5, 0.5, 1, 6),
      lush: new T.DodecahedronGeometry(0.5, 0),
    };
    const mats = {
      lit: new T.MeshStandardMaterial({ roughness: 0.53, metalness: 0.045 }),
      metal: new T.MeshStandardMaterial({ roughness: 0.34, metalness: 0.42 }),
      light: new T.MeshBasicMaterial(),
      glass: new T.MeshPhongMaterial({
        transparent: true,
        opacity: 0.21,
        depthWrite: false,
        side: T.DoubleSide,
        shininess: 70,
      }),
    };
    const shadow = canvas(128, 128, (g) => {
      const f = g.createRadialGradient(64, 64, 0, 64, 64, 63);
      f.addColorStop(0, 'rgba(22,12,24,.75)');
      f.addColorStop(0.5, 'rgba(35,18,27,.35)');
      f.addColorStop(1, 'rgba(24,17,22,0)');
      g.fillStyle = f;
      g.fillRect(0, 0, 128, 128);
    });
    shape.ao = new T.PlaneGeometry(1, 1);
    mats.ao = new T.MeshBasicMaterial({ map: shadow, transparent: true, depthWrite: false });
    function part(k, p, x, y, z, w, h, d, c, m = 'lit') {
      const o = new T.Object3D();
      o.position.set(x, y, z);
      o.scale.set(w, h, d);
      p.add(o);
      let f = p;
      while (f && !f.userData.motion) f = f.parent;
      const id = (s.layer || 'room') + k + m + (f ? '*' : '');
      if (!batches.has(id))
        batches.set(id, { geo: shape[k], mat: mats[m], arr: [], layer: s.layer || 'room', motion: !!f });
      const a = batches.get(id);
      o.userData.batch = a;
      o.userData.tint = c;
      a.arr.push(o);
      return o;
    }
    const box = (...a) => part('box', ...a),
      ball = (...a) => part('ball', ...a);
    const cyl = (p, x, y, z, r, h, c, m = 'lit', k = 'cyl') => part(k, p, x, y, z, 2 * r, h, 2 * r, c, m);
    function rod(p, a, b, r, c, m) {
      const o = part('rod', p, 0, 0, 0, r * 2, 1, r * 2, c, m);
      line(o, a, b);
      return o;
    }
    const delta = V();
    function line(o, a, b) {
      delta.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      o.scale.y = delta.length();
      o.position.set(...a).addScaledVector(delta, 0.5);
      o.quaternion.setFromUnitVectors(up, delta.normalize());
      return o;
    }
    function ao(p, x, z, w, d, y = 0.029) {
      part('ao', p, x, y, z, w, d, 1, 0xffffff, 'ao').rotation.x = -PI / 2;
    }
    function live(p, ...a) {
      const g = group(p, ...a);
      g.userData.motion = true;
      return g;
    }
    function mesh(p, geo, mat, x, y, z) {
      const o = new T.Mesh(geo, mat);
      o.position.set(x, y, z);
      p.add(o);
      return o;
    }
    function plane(p, x, y, z, w, h, map, r = 0) {
      const o = mesh(
        p,
        new T.PlaneGeometry(w, h),
        new T.MeshBasicMaterial({ map, transparent: false, side: T.DoubleSide }),
        x,
        y,
        z,
      );
      o.rotation.y = r;
      return o;
    }
    function label(p, x, y, z, w, h, a, b = '', bg = '#153033', fg = '#ffedce', r = 0) {
      const key = [a, b, bg, fg, Math.round((w / h) * 10)].join('|');
      const W = 768,
        H = Math.round((W * h) / w);
      const tex = (pool[key] ||= canvas(W, H, (g) => {
        g.fillStyle = bg;
        g.fillRect(0, 0, W, H);
        g.fillStyle = fg;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.font = '800 ' + Math.floor(H * (b ? 0.42 : 0.63)) + 'px sans-serif';
        g.fillText(a, W / 2, H * (b ? 0.36 : 0.51), W * 0.9);
        if (b) {
          g.globalAlpha = 0.77;
          g.font = 'bold ' + Math.floor(H * 0.19) + 'px monospace';
          g.fillText(b, W / 2, H * 0.79, W * 0.88);
        }
      }));
      return plane(p, x, y, z, w, h, tex, r);
    }
    function grain(p, x, y, z, w, d, color = '#be8d65', kind = 'wood') {
      const key = 'floor' + color + kind;
      const tex = (pool[key] ||= canvas(512, 512, (g, W) => {
        g.fillStyle = color;
        g.fillRect(0, 0, W, W);
        const wood = kind === 'wood',
          step = wood ? 32 : 128;
        for (let j = 0; j < W; j += step)
          for (let i = wood && j % 64 ? -128 : 0; i < W; i += wood ? 256 : 128) {
            g.fillStyle = 'rgba(37,18,9,' + rand() * 0.12 + ')';
            g.fillRect(i, j, wood ? 256 : 128, step);
            g.strokeStyle = 'rgba(54,22,18,.19)';
            g.strokeRect(i, j, wood ? 256 : 128, step);
            g.fillStyle = 'rgba(255,240,219,.28)';
            g.fillRect(i, j + 1, wood ? 256 : 128, 1);
          }
        for (let i = 0; i < 12500; i++) {
          g.fillStyle = rand() > 0.5 ? 'rgba(45,18,16,.04)' : 'rgba(255,250,225,.08)';
          g.fillRect(rand() * 512, rand() * 512, wood ? rand() * 68 : 2, rand() * 1.6);
        }
      }));
      tex.wrapS = tex.wrapT = T.RepeatWrapping;
      const geo = new T.PlaneGeometry(w, d);
      const uv = geo.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * w) / 4, (uv.getY(i) * d) / 4);
      const o = mesh(p, geo, new T.MeshStandardMaterial({ map: tex, roughness: 0.66 }), x, y, z);
      o.rotation.x = -PI / 2;
      o.receiveShadow = true;
      return o;
    }
    function rect(p, x, z, w, d, h = 1.5) {
      p.updateWorldMatrix(true, false);
      const v = V(x, 0, z).applyMatrix4(p.matrixWorld),
        m = p.matrixWorld.elements;
      const a = (Math.abs(m[0] * w) + Math.abs(m[8] * d)) * 0.5,
        b = (Math.abs(m[2] * w) + Math.abs(m[10] * d)) * 0.5;
      s.rects.push([v.x - a, v.x + a, v.z - b, v.z + b, h]);
    }
    const hidden = new T.Matrix4().makeScale(0, 0, 0);
    function sync(a) {
      for (let i = 0; i < a.arr.length; i++) {
        const o = a.arr[i];
        a.batch.setMatrixAt(i, a.motion && o.userData.hide?.visible === false ? hidden : o.matrixWorld);
      }
      a.batch.instanceMatrix.needsUpdate = true;
    }
    function bake() {
      root.updateMatrixWorld(true);
      for (const a of batches.values()) {
        const o = (a.batch = new T.InstancedMesh(a.geo, a.mat, a.arr.length));
        o.frustumCulled = false;
        o.receiveShadow = true;
        o.castShadow = !a.motion && a.mat === mats.lit;
        const col = new T.Color();
        a.arr.forEach((e, i) => {
          o.setColorAt(i, col.set(e.userData.tint));
          if (a.motion) {
            let n = e;
            while (n && !n.userData.motion) n = n.parent;
            e.userData.hide = n;
          }
        });
        sync(a);
        if (a.motion) {
          o.instanceMatrix.setUsage(T.DynamicDrawUsage);
          dynamic.push(a);
        }
        o.userData.layer = a.layer;
        s.scene.add(o);
      }
      // Static transforms and their temporary nodes are no longer needed.
      for (const a of batches.values())
        if (!a.motion) {
          a.arr.forEach((o) => o.removeFromParent());
          a.arr = [];
        }
      root.traverse((o) => {
        if (!o.userData.motion && !o.isMesh) {
          o.updateMatrix();
          o.matrixAutoUpdate = false;
        }
      });
      for (const a of dynamic)
        for (const o of a.arr) for (let n = o; n && n !== root; n = n.parent) n.matrixAutoUpdate = true;
      s.model?.site.traverse((o) => {
        o.matrixAutoUpdate = true;
      });
      s.sync = () => {
        root.updateMatrixWorld(true);
        dynamic.forEach(sync);
      };
    }
    function dispose() {
      AI_SERVER.releaseModel();
      NEWSWALL.S.wall = NEWSWALL.S.presenter = NEWSWALL.S.sheet = null;
      s.scene.traverse((o) => {
        if (o.isInstancedMesh) o.dispose();
        if (o.geometry) disposables.add(o.geometry);
        if (o.material)
          for (const a of [].concat(o.material)) {
            disposables.add(a);
            for (const v of Object.values(a)) if (v?.isTexture) disposables.add(v);
          }
        if (o.isLight) o.shadow?.dispose();
      });
      disposables.forEach((d) => d.dispose());
      s.scene.clear();
    }
    Object.assign(s, {
      box,
      cyl,
      ball,
      part,
      rod,
      ao,
      group,
      live,
      line,
      mesh,
      plane,
      label,
      grain,
      rect,
      bake,
      dispose,
    });
    return s;
  }
  return Object.assign(Y, { init, group, canvas });
})(THREE);
