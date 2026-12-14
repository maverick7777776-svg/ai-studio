import * as T from '../vendor/astra/three.module.min.js';
import { floors, stations, lift, path, near } from './path.js';
import { zones } from './model.js';
export function walk(box, start, open, low, atWall = false) {
  let zone = start,
    pos = lift,
    anim = 0,
    busy = false,
    scene,
    man,
    feet,
    targets = [];
  const r = new T.WebGLRenderer({ alpha: true, antialias: !low }),
    cam = new T.OrthographicCamera(-7.25, 7.25, 5.05, -5.05, 0.1, 90);
  r.setSize(low ? 640 : 1080, low ? 446 : 752, false);
  cam.position.set(2, 17, 12);
  cam.lookAt(0, 0, 0);
  const select = (id) => box.querySelector('#' + id);
  box.insertAdjacentHTML(
    'beforeend',
    '<div id="hall"><label>搭乘電梯<select id="level">' +
      floors.map((z) => '<option value="' + z + '">' + z + '　' + zones[z] + '</option>').join('') +
      '</select></label><div id="room"></div><strong id="location"></strong><div id="desks" class="row"></div><div class="row"><button id="lift">走回電梯</button><button class="go" id="enter">操作工作台</button></div><small>點選櫃台或地磚行走，也可用方向鍵。回電梯才能換樓。</small></div>'
  );
  select('room').appendChild(r.domElement);
  r.domElement.style.cssText =
    'width:100%;display:block;touch-action:manipulation;background:radial-gradient(ellipse,#21415b,#091322 73%);border-radius:16px;margin:8px 0';
  function dispose() {
    scene?.traverse((o) => {
      o.geometry?.dispose();
      o.material?.map?.dispose();
      o.material?.dispose();
    });
  }
  function build() {
    dispose();
    scene = new T.Scene();
    targets = [];
    pos = lift;
    const color = [0x60e0cf, 0xe69b67, 0x83baff, 0xc8a9ff][floors.indexOf(zone) % 4];
    scene.add(new T.HemisphereLight(0xeafaff, 0xa9c6eb, 2));
    const sun = new T.DirectionalLight(0xffdeb1, 2.4);
    sun.position.set(4, 10, 1);
    scene.add(sun);
    function block(x, y, z, w, h, d, c, parent = scene, sphere = false) {
      const obj = new T.Mesh(
        sphere ? new T.SphereGeometry(0.5, 14, 10) : new T.BoxGeometry(),
        new T.MeshStandardMaterial({ color: c })
      );
      obj.position.set(x, y, z);
      obj.scale.set(w, h, d);
      parent.add(obj);
      return obj;
    }
    function label(text, x, y, z) {
      const c = document.createElement('canvas');
      c.width = 384;
      c.height = 80;
      const a = c.getContext('2d');
      a.fillStyle = '#072237';
      a.fillRect(0, 0, 384, 80);
      a.strokeStyle = '#81edcf';
      a.lineWidth = 6;
      a.strokeRect(0, 0, 384, 80);
      a.font = 'bold 36px sans-serif';
      a.textAlign = 'center';
      a.fillStyle = 'white';
      a.fillText(text, 192, 53, 360);
      const map = new T.CanvasTexture(c);
      map.colorSpace = T.SRGBColorSpace;
      const s = new T.Sprite(new T.SpriteMaterial({ map }));
      s.position.set(x, y, z);
      s.scale.set(2.85, 0.594, 1);
      scene.add(s);
      return s;
    }
    block(0, -0.3, 0, 11.4, 0.4, 8.4, 0x111e34);
    block(0, -0.28, 4.21, 11.25, 0.05, 0.04, color);
    for (let x = 0; x < 11; x++)
      for (let y = 0; y < 8; y++) {
        const tile = block(
          x - 5,
          -0.065,
          y - 3.5,
          0.976,
          0.12,
          0.976,
          x === 5 ? 0x326077 : (x + y) % 2 ? 0x263e58 : 0x2e485f
        );
        tile.userData.to = { x, y };
        targets.push(tile);
      }
    for (let n = -5; n < 6; n++) {
      block(n, 0.74, -4.08, 0.96, 1.6, 0.14, 0x183254);
      block(n, 1.43, -3.98, 0.8, 0.08, 0.1, color);
    }
    const list = stations(zone);
    for (const [i, p] of list.entries()) {
      const x = p.x - 5,
        z = p.y - 3.5;
      function add(mesh) {
        mesh.userData.to = { x: p.x, y: p.y + 1 };
        targets.push(mesh);
      }
      add(block(x, 0.33, z, 2.56, 0.64, 0.88, 0x101e34));
      add(block(x, 0.7, z, 2.72, 0.12, 0.96, color));
      for (let k = 0; k <= i % 3; k++) {
        const h = 0.4 + k * 0.12;
        add(block(x - 0.82 + k * 0.55, 0.78 + h / 2, z, 0.45, h, 0.46, 0x28486b));
        add(block(x - 0.82 + k * 0.55, 0.74 + h, z, 0.42, 0.08, 0.48, color));
      }
      if (zone === '1F') {
        add(block(x + 0.6, 1, z, 0.48, 0.53, 0.4, 0xe69958));
        add(block(x + 0.6, 1.47, z, 0.54, 0.54, 0.54, 0xffd6af, scene, true));
        add(block(x + 0.6, 1.64, z, 0.58, 0.31, 0.58, 0x3d2625, scene, true));
      } else {
        add(block(x + 0.65, 1, z, 0.8, 0.52, 0.16, 0x112339));
        for (let j = 0; j < 4; j++)
          add(block(x + 0.4 + j * 0.15, 0.91 + j * 0.039, z + 0.1, 0.09, 0.11 + j * 0.075, 0.05, color));
      }
      add(label(p.name, x, 1.88, z));
    }
    block(0, 0.023, 3.5, 0.95, 0.05, 0.95, 0xd68e51);
    man = new T.Group();
    scene.add(man);
    block(0, 0.04, 0, 0.86, 0.045, 0.73, 0x102336, man, true);
    feet = [-0.14, 0.14].map((x) => block(x, 0.2, 0, 0.19, 0.36, 0.28, 0x151f39, man));
    block(0, 0.55, 0, 0.53, 0.49, 0.39, 0xe18e40, man);
    block(0, 1, 0, 0.68, 0.64, 0.66, 0xffca9f, man, true);
    block(0, 1.16, -0.04, 0.75, 0.44, 0.72, 0x24273c, man, true);
    for (const x of [-0.12, 0.12]) block(x, 0.98, 0.316, 0.06, 0.09, 0.05, 0x061834, man, true);
    select('desks').innerHTML = list.map((p, i) => '<button data-desk="' + i + '">' + p.name + '</button>').join('');
    select('level').value = zone;
    select('desks')
      .querySelectorAll('button')
      .forEach((b, i) => (b.onclick = () => go({ x: list[i].x, y: list[i].y + 1 })));
    if (atWall && zone === '3F') {
      const p = list.find((t) => t.wall);
      pos = { x: p.x, y: p.y + 1 };
      atWall = false;
    }
    draw(pos);
    update();
  }
  function draw(p, t = 0) {
    man.position.set(p.x - 5, 0, p.y - 3.5);
    feet[0].position.z = 0.14 * Math.sin(t);
    feet[1].position.z = -feet[0].position.z;
    r.render(scene, cam);
  }
  function nearest() {
    return stations(zone).find((p) => near(p, pos));
  }
  function update() {
    const door = pos.x === lift.x && pos.y === lift.y;
    select('level').disabled = !door || busy;
    select('enter').disabled = busy || !nearest();
    select('location').textContent =
      zone + ' · ' + (busy ? '步行中' : door ? '電梯口' : nearest()?.name || '走道') + '　' + pos.x + ' / ' + pos.y;
  }
  function go(dest) {
    if (busy) return;
    const route = path(stations(zone), pos, dest);
    if (!route) {
      select('location').textContent = '此處有設施，請從正面靠近';
      return;
    }
    if (!route.length) return;
    busy = true;
    update();
    const points = [pos, ...route],
      start = performance.now();
    function step(t) {
      const at = Math.max(0, (t - start) / 120),
        i = Math.floor(at);
      if (i >= route.length) {
        pos = dest;
        busy = false;
        draw(pos);
        update();
        return;
      }
      const a = points[i],
        b = points[i + 1],
        f = at - i;
      man.rotation.y = Math.atan2(b.x - a.x, b.y - a.y);
      draw({ x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f }, at * 6.28);
      anim = requestAnimationFrame(step);
    }
    anim = requestAnimationFrame(step);
  }
  select('lift').onclick = () => go(lift);
  select('level').onchange = (e) => {
    zone = e.target.value;
    build();
  };
  select('enter').onclick = () => {
    const p = nearest();
    if (!busy && p) open(p);
  };
  r.domElement.onclick = (e) => {
    const b = r.domElement.getBoundingClientRect(),
      ray = new T.Raycaster();
    ray.setFromCamera(
      { x: ((e.clientX - b.left) * 2) / b.width - 1, y: 1 - ((e.clientY - b.top) * 2) / b.height },
      cam
    );
    const dest = ray.intersectObjects(targets, false)[0]?.object.userData.to;
    if (dest) go(dest);
  };
  const keys = (e) => {
    if (e.target.tagName === 'SELECT') return;
    const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    if (d) {
      e.preventDefault();
      go({ x: pos.x + d[0], y: pos.y + d[1] });
    }
  };
  document.addEventListener('keydown', keys);
  box.addEventListener(
    'close',
    () => {
      cancelAnimationFrame(anim);
      document.removeEventListener('keydown', keys);
      dispose();
      r.dispose();
      r.forceContextLoss();
    },
    { once: true }
  );
  build();
}
