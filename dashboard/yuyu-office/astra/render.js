import { env, daylight, climate } from './environment.js';
import { officeShapes } from './primitives.js';
import * as T from '/vendor/astra/three.module.min.js';

export function texture(w, h, paint) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  paint(canvas.getContext('2d'), w, h);
  const t = new T.CanvasTexture(canvas);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
export function batch(scene, layer = 0, depth = null) {
  const shapes = officeShapes(T);
  if (layer && env.quality !== '精細') {
    shapes.ball.dispose();
    shapes.tube.dispose();
    shapes.ball = new T.SphereGeometry(0.5, 10, 6);
    shapes.tube = new T.CylinderGeometry(0.5, 0.5, 1, 10);
  }
  const shadow = texture(64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 3, 32, 32, 32);
    g.addColorStop(0, 'rgba(23,19,31,.62)');
    g.addColorStop(0.65, 'rgba(30,21,20,.26)');
    g.addColorStop(1, 'transparent');
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
  });
  const mat = {
    solid: new T.MeshStandardMaterial({ roughness: 0.72 }),
    metal: new T.MeshStandardMaterial({ metalness: 0.53, roughness: 0.3 }),
    glass: new T.MeshStandardMaterial({
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
      metalness: 0.32,
      roughness: 0.12
    }),
    glow: new T.MeshBasicMaterial(),
    ao: new T.MeshBasicMaterial({ transparent: true, map: shadow, depthWrite: false })
  };
  if (!env.pbr || (layer && env.quality !== '精細')) {
    mat.solid.dispose();
    mat.metal.dispose();
    Object.assign(mat, {
      solid: new T.MeshPhongMaterial({ shininess: 12, specular: 0x16161b }),
      metal: new T.MeshPhongMaterial({ shininess: 46, specular: 0x676670 })
    });
  }
  if (layer && depth)
    for (const material of Object.values(mat)) {
      material.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, depth);
        shader.fragmentShader =
          'uniform sampler2D occlusionMap; uniform vec4 reproject; uniform vec2 screenSize;\n' +
          shader.fragmentShader.replace(
            'void main() {',
            `void main(){
        vec2 pixel=(gl_FragCoord.xy/screenSize-.5)*reproject.w+.5+reproject.xy;
        float surface=texture2D(occlusionMap,pixel).r;
        if(surface<1. && gl_FragCoord.z+reproject.z>surface+.00001)discard;`
          );
      };
      material.customProgramCacheKey = () => 'depthClip';
    }
  // Instancing alone leaves invisible primitives in every batch. Test an
  // enclosing sphere in world space before uploading each instance.
  const frustum = new T.Frustum(),
    projection = new T.Matrix4(),
    center = new T.Vector3();
  let clipping = false,
    culled = 0;
  const groups = new Map(),
    colors = new Map(),
    local = new T.Object3D(),
    base = new T.Object3D(),
    world = new T.Matrix4();
  function origin(x = 0, y = 0, z = 0, angle = 0, s = 1) {
    base.position.set(x, y, z);
    base.rotation.y = angle;
    base.scale.setScalar(s);
    base.updateMatrix();
  }
  function draw(shape, x, y, z, w, h, d, col, finish = 'solid', rx = 0, ry = 0, rz = 0) {
    if (clipping) {
      center.set(x, y, z).applyMatrix4(base.matrix);
      const radius = 0.5 * base.scale.x * Math.hypot(w, h, d);
      for (let i = 0; i < 6; i++)
        if (frustum.planes[i].distanceToPoint(center) < -radius) {
          culled++;
          return;
        }
    }
    const key = shape + finish;
    if (!groups.has(key)) {
      const m = new T.InstancedMesh(shapes[shape], mat[finish], layer ? 768 : 4096);
      m.layers.set(layer);
      m.frustumCulled = false;
      m.count = 0;
      m.castShadow = !layer && (finish === 'solid' || finish === 'metal');
      m.receiveShadow = m.castShadow || (!!layer && env.quality === '精細');
      scene.add(m);
      groups.set(key, m);
    }
    const m = groups.get(key);
    if (!colors.has(col)) colors.set(col, new T.Color(col));
    local.position.set(x, y, z);
    local.scale.set(w, h, d);
    local.rotation.set(rx, ry, rz);
    local.updateMatrix();
    if (m.count >= m.instanceMatrix.count) throw Error('Instance buffer overflow ' + key);
    m.setMatrixAt(m.count, world.multiplyMatrices(base.matrix, local.matrix));
    m.setColorAt(m.count++, colors.get(col));
  }
  const ball = (...v) => draw('ball', ...v),
    box = (...v) => draw('box', ...v),
    tube = (...v) => draw('tube', ...v);
  const ao = (x, z, w, d, y = 0.036) => draw('flat', x, y, z, w, d, 1, 'white', 'ao', -Math.PI / 2);
  return {
    origin,
    ball,
    box,
    tube,
    ao,
    usage() {
      return { culled, instances: [...groups.values()].reduce((a, m) => a + m.count, 0), batches: groups.size };
    },
    clear(cam = null) {
      clipping = !!cam;
      culled = 0;
      if (cam)
        frustum.setFromProjectionMatrix(projection.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
      for (const m of groups.values()) m.count = 0;
    },
    finish() {
      for (const m of groups.values()) {
        for (const buffer of [m.instanceMatrix, m.instanceColor])
          if (m.count && buffer) {
            buffer.clearUpdateRanges();
            buffer.addUpdateRange(0, m.count * buffer.itemSize);
            buffer.needsUpdate = true;
          }
      }
    },
    dispose() {
      Object.values(shapes).forEach((m) => m.dispose());
      Object.values(mat).forEach((m) => m.dispose());
      shadow.dispose();
      groups.forEach((m) => m.dispose());
    }
  };
}
export function createView(canvas) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' });
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const orthographic = new T.OrthographicCamera(-15, 15, 10, -10, 0.1, 125),
    eye = new T.PerspectiveCamera(66, 1, 0.065, 70),
    ray = new T.Raycaster();
  /** @type {T.OrthographicCamera | T.PerspectiveCamera} */
  let camera = orthographic;
  let cached,
    fullFrames = 0,
    scene,
    people,
    room,
    ceiling,
    sun,
    sky,
    objects,
    labels,
    quality,
    view,
    night;
  const anchor = new T.Vector3(),
    crop = new T.Vector4(0, 0, 0, 1);
  const target = new T.Vector3(),
    offset = new T.Vector3(),
    pt = new T.Vector3();
  // Cache both surfaces and their depth. Replaying only the colours would let
  // a moving resident show through the desk, wall or machine in front of them.
  const backdrop = new T.WebGLRenderTarget(1, 1, { depthTexture: new T.DepthTexture(1, 1) });
  backdrop.texture.colorSpace = T.SRGBColorSpace;
  const plate = document.createElement('canvas');
  plate.id = 'architecture';
  canvas.before(plate);
  const surface = plate.getContext('2d');
  const screenSize = new T.Vector2();
  const effects = new T.Vector4();
  const copy = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms: {
        effects: { value: effects },
        pixelStep: { value: new T.Vector2() },
        crop: { value: crop },
        room: { value: backdrop.texture },
        depth: { value: backdrop.depthTexture }
      },
      vertexShader:
        'uniform vec4 crop; varying vec2 v; void main(){ v=(uv-.5)*crop.w+.5+crop.xy; gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader: `uniform sampler2D room,depth;
   uniform vec4 effects;
   uniform vec2 pixelStep;
   varying vec2 v;
   void main(){
    vec4 color=texture2D(room,v);
    float z=texture2D(depth,v).r;
    if(z<.999){
     float shade=0.;
     for(int i=0;i<4;i++){
      float a=float(i)*1.570796;
      vec2 offset=vec2(cos(a),sin(a))*pixelStep*5.;
      float dz=z-texture2D(depth,v+offset).r;
      shade+=smoothstep(.0001,.0007,dz)*(1.-smoothstep(.001,.014,dz));
     }
     color.rgb*=1.-shade*.072*effects.x;
     // Depth-gated short screen-space reflection, faded near disocclusions.
     vec2 uv=v+vec2(0.,.054);
     float light=texture2D(depth,uv).r;
     float mask=step(.0005,z-light)*(1.-smoothstep(.01,.04,z-light));
     color.rgb+=texture2D(room,uv).rgb*mask*effects.y;
    }
    color.rgb*=effects.z;
    color.rgb+=max(color.rgb-.58,vec3(0.))*effects.w;
    gl_FragColor=color;
    #include <colorspace_fragment>
   }`
    })
  );
  copy.layers.set(1);
  copy.frustumCulled = false;
  copy.renderOrder = -100;
  let staticCalls = 0,
    staticTriangles = 0,
    updates = 0;
  function free() {
    if (!scene) return;
    scene.remove(copy);
    room.dispose();
    people.dispose();
    scene.traverse((m) => {
      if (m.isMesh && !m.isInstancedMesh) {
        m.geometry.dispose();
        m.material.map?.dispose();
        m.material.dispose();
      }
    });
    sun.shadow.dispose();
  }
  function build(level, opts, interior) {
    free();
    env.quality = opts.quality;
    scene = new T.Scene();
    room = batch(scene);
    people = batch(scene, 1, {
      occlusionMap: { value: backdrop.depthTexture },
      reproject: { value: crop },
      screenSize: { value: screenSize }
    });
    scene.add(copy);
    labels = [];
    const time = daylight();
    night = time.night;
    quality = opts.quality;
    env.reduced = !!opts.reduced;
    const full = env.effects && quality !== '省電';
    effects.set(
      full && env.ssao ? env.ao : 0,
      full && env.reflection ? (climate() === '雨' ? 0.17 : 0.065) : 0,
      env.exposure,
      full ? 0.19 : 0
    );
    canvas.dataset.time = night ? 'night' : 'day';
    canvas.parentElement.dataset.time = canvas.dataset.time;
    scene.fog = new T.Fog(night ? 0x304662 : 0xffe9cf, 39, 40 + 42 / Math.max(0.01, env.fog));
    const skyTint = new T.Color(0xb9d4ff).lerp(new T.Color(0xfff8ee), time.sun);
    sky = new T.HemisphereLight(skyTint, 0xe0c5be, 1.46 + 0.51 * time.sun);
    scene.add(sky);
    const keyColor = new T.Color([0xffedcf, 0xfffbef, 0xffdab8, 0xd3eaff][env.season]).lerp(
      new T.Color(0xff9352),
      time.twilight
    );
    sun = new T.DirectionalLight(keyColor, env.key * (1.55 + 0.8 * time.sun));
    sun.position.set(-17 * time.azimuth, 13 + 10 * time.sun, 11);
    const rim = new T.DirectionalLight(new T.Color(level.color).lerp(new T.Color(0xfffffe), 0.67), env.rim * 1.12);
    rim.position.set(6, 7, -11);
    rim.layers.enable(1);
    scene.add(rim);
    if (level.n === 3 || level.n === 8 || level.n === 1) {
      const glow = new T.PointLight(0xffbe6a, env.effects ? 8 : 0, 6, 1.55);
      const anchor = level.n === 3 ? [-6, 2.4, -1.5] : [0, 3, -5.5];
      glow.position.fromArray(anchor);
      glow.layers.enable(1);
      scene.add(glow);
    }
    renderer.shadowMap.enabled = quality !== '省電';
    sun.castShadow = full && env.shadows;
    Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 17, bottom: -17, near: 0.1, far: 60 });
    sun.shadow.normalBias = 0.035;
    sun.shadow.bias = -0.00025;
    sun.shadow.mapSize.setScalar(quality === '精細' ? 2048 : 1024);
    sky.layers.enable(1);
    sun.layers.enable(1);
    scene.add(sun);
    renderer.shadowMap.needsUpdate = true;
    const panel = (x, y, z, w, h, t, flat = false) => {
      const m = new T.Mesh(
        new T.PlaneGeometry(w, h),
        new T.MeshBasicMaterial({
          color: flat ? 0xffffff : new T.Color().setScalar(0.78 + 0.22 * time.sun),
          map: t,
          transparent: true,
          depthWrite: false
        })
      );
      m.position.set(x, y, z);
      if (flat) m.rotation.x = -Math.PI / 2;
      scene.add(m);
      labels.push(m);
      return m;
    };
    ceiling = new T.Mesh(new T.BoxGeometry(28, 0.12, 18), new T.MeshStandardMaterial({ color: 0xf3e4d0 }));
    ceiling.position.y = 4.35;
    scene.add(ceiling);
    objects = interior(room, panel, level, night, opts);
    resize();
  }
  let width = 1,
    height = 1;
  function resize() {
    cached = null;
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, quality === '省電' ? 0.68 : quality === '精細' ? 1.6 : 0.92));
    renderer.setSize(width, height, false);
    backdrop.setSize(canvas.width, canvas.height);
    screenSize.set(canvas.width, canvas.height);
    copy.material.uniforms.pixelStep.value.set(1 / canvas.width, 1 / canvas.height);
    plate.width = canvas.width;
    plate.height = canvas.height;
  }
  function frame(focus, mode, angle, zoom, drawActors, dt) {
    const aspect = width / height,
      wide = mode === '全景';
    const first = mode === '第一人稱';
    camera = first ? eye : orthographic;
    const half = wide
      ? Math.max(10.45, 17.6 / aspect)
      : mode === '肖像'
        ? 1.35
        : mode === '設施'
          ? Math.max(2.96, 3.54 / aspect)
          : Math.max(4.15, 3.3 / aspect);
    const h = half / zoom;
    Object.assign(camera, { top: h, bottom: -h, left: -h * aspect, right: h * aspect });
    const top = wide ? 0.86 : mode === '肖像' ? 0.14 : mode === '設施' ? 0.44 : 0.57;
    const dest = pt.set(
      wide ? 0 : focus.x,
      wide ? 1.03 : mode === '肖像' ? 0.98 : mode === '設施' ? 1.1 : 0.78,
      wide ? 0 : focus.z
    );
    if (view !== mode || !dt || target.distanceToSquared(dest) < 1e-5) target.copy(dest);
    else target.lerp(dest, 1 - Math.exp(-12 * dt));

    view = mode;
    offset.set(Math.sin(angle) * Math.cos(top), Math.sin(top), Math.cos(angle) * Math.cos(top));
    camera.position.copy(target).addScaledVector(offset, 32);
    camera.lookAt(target);
    // Orthographic cutaway. Clip the foreground before a wall or fixture can cover the avatar.
    let near = 0.1;
    if (!wide && mode !== '設施') {
      for (let d = 0.68; d < (mode === '肖像' ? 27 : 10); d += 0.1) {
        pt.copy(target).addScaledVector(offset, d);
        if (
          ((Math.abs(pt.x) > 13.85 || pt.z < -8.88) && pt.y < 4.5) ||
          objects.some((o) => o.height > pt.y && Math.abs(o.x - pt.x) < o.w / 2 && Math.abs(o.z - pt.z) < o.d / 2)
        ) {
          near = 32 - d + 0.24;
          break;
        }
      }
    }
    if (first) {
      near = 0.065;
      eye.aspect = aspect;
      eye.fov = 66 / zoom;
      eye.position.set(focus.x, 1.55, focus.z);
      eye.lookAt(focus.x - Math.sin(angle), 1.46, focus.z - Math.cos(angle));
    }
    camera.near = near;
    camera.updateProjectionMatrix();
    ceiling.visible = first;
    camera.updateMatrixWorld();
    // In orthographic projection, translating the eye at a fixed angle shifts
    // every static point by the same amount in clip space, including its depth.
    // Overscan while following the player, then sharpen on stopping. A change of
    // clipping plane, zoom or angle must invalidate the cached depth as well.
    const margin = mode === '近景' || mode === '跟隨' ? 1.73 : 1;
    const key = [mode, angle, zoom, aspect, near, margin, first ? focus.x : 0, first ? focus.z : 0].join('/');
    const dx = target.x - anchor.x,
      dz = target.z - anchor.z;
    let shiftX = (dx * Math.cos(angle) - dz * Math.sin(angle)) / (2 * h * aspect);
    const along = dx * Math.sin(angle) + dz * Math.cos(angle);
    let shiftY = (-along * Math.sin(top)) / (2 * h);
    const shiftZ = (-along * Math.cos(top)) / (camera.far - near);
    if (key !== cached || Math.max(Math.abs(shiftX), Math.abs(shiftY)) > (margin - 1) * 0.5) {
      for (const label of labels) {
        // Avoid suspended placards intersecting the first-person near field.
        const nearLabel =
          label.position.y >= 2.24 && Math.hypot(label.position.x - target.x, label.position.z - target.z) < 3;
        label.visible = !nearLabel || !first;
      }
      camera.layers.set(0);
      camera.zoom = 1 / margin;
      camera.updateProjectionMatrix();
      renderer.setRenderTarget(backdrop);
      renderer.render(scene, camera);
      staticCalls = renderer.info.render.calls;
      staticTriangles = renderer.info.render.triangles;
      renderer.setRenderTarget(null);
      camera.zoom = 1;
      camera.updateProjectionMatrix();
      copy.visible = true;
      crop.set(0, 0, 0, 1);
      camera.layers.set(1);
      people.clear();
      renderer.render(scene, camera);
      // Cache the graded static colour layer once in the compositor. On the
      // dynamic pass only fragments belonging to actors need to sample depth.
      surface.clearRect(0, 0, plate.width, plate.height);
      surface.drawImage(canvas, 0, 0);
      copy.visible = false;
      anchor.copy(target);
      shiftX = shiftY = 0;
      crop.set(0, 0, 0, 1 / margin);
      fullFrames++;
      cached = key;
    } else crop.set(shiftX / margin, shiftY / margin, shiftZ, 1 / margin);
    plate.hidden = wide;
    if (wide) return;
    const transform = 'translate3d(' + -shiftX * 100 + '%,' + shiftY * 100 + '%,0) scale(' + margin + ')';
    if (plate.style.transform !== transform) plate.style.transform = transform;
    // Cull a whole rig before building its meshes. The expanded frustum includes
    // the tallest hair, shoes and hands, even if the root is just off screen.
    const inFrame = (a) => {
      pt.set(a.x, 1, a.z).project(camera);
      return Math.abs(pt.x) < 1 + 1 / (h * aspect) && Math.abs(pt.y) < 1 + 1.8 / h;
    };
    people.clear(camera);
    drawActors(people, inFrame);
    people.finish();
    camera.layers.set(1);
    renderer.render(scene, camera);
    updates++;
  }
  function ground(x, y) {
    ray.setFromCamera(new T.Vector2((x / width) * 2 - 1, 1 - (y / height) * 2), camera);
    return ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), 0), new T.Vector3());
  }
  function screen(x, y, z) {
    const v = pt.set(x, y, z).project(camera);
    return {
      x: ((1 + v.x) * width) / 2,
      y: ((1 - v.y) * height) / 2,
      visible: v.z >= -1 && v.z <= 1
    };
  }
  return {
    build,
    frame,
    ground,
    screen,
    resize,
    exposed(a) {
      const start = new T.Vector3(a.x, 1.55, a.z);
      const axis = camera === eye ? camera.position.clone().sub(start).normalize() : offset;
      for (let d = 0.05; d < 35; d += 0.08) {
        pt.copy(start).addScaledVector(axis, d);
        if (camera === eye ? d > start.distanceTo(camera.position) : pt.y > 4.4 || d >= 32 - camera.near) break;
        if (objects.some((o) => pt.y < o.height && Math.abs(pt.x - o.x) < o.w / 2 && Math.abs(pt.z - o.z) < o.d / 2))
          return false;
      }
      return true;
    },
    metrics: () => ({
      quality, pixels: canvas.width, shadows: renderer.shadowMap.enabled,
      cameraX: target.x,
      cameraZ: target.z,
      ...renderer.info.render,
      ...(view === '全景' ? { calls: staticCalls + 1, triangles: staticTriangles + 2 } : {}),
      culled: people.usage().culled,
      instances: room.usage().instances + people.usage().instances,
      batches: room.usage().batches + people.usage().batches,
      roomFrames: fullFrames,
      actorFrames: updates,
      staticCalls,
      staticTriangles,
      ...renderer.info.memory,
      programs: renderer.info.programs.length,
      materials: new Set(scene.children.filter((m) => m.material).map((m) => m.material)).size
    })
  };
}
