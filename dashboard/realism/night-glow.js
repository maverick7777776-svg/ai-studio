/* 夜燈與雨夜（2026-11-24，學 Quan 給的三支參考影片，萃取原理後用自己的方式做）
 *
 * 1. 燈下光圈：每盞桌燈、立燈、吊燈在地上投一圈暖琥珀光，圈外很快暗下去；燈罩旁有一團柔光。
 *    原理（娃娃屋夜景）：夜景真實感來自「少數暖點光源＋大面積暗＋冷補光」，光要落在東西上才看得出來。
 *    只有附近有人的燈會亮（人走了 2 秒內慢慢熄），跟現實一樣；深夜天花嵌燈調暗（office3d.js realNight）。
 * 2. 雨夜倒影：外觀模式、路面濕的時候，路燈、步道燈、大廳落地窗的光在地上拉成一條朝鏡頭的長倒影，
 *    雨停後路面慢慢乾、倒影跟著淡掉（約一分鐘）。原理（雨夜街角）：濕路面是鏡子，倒影永遠朝觀看者延伸。
 * 3. 雨滴水花：外觀模式下雨時，鏡頭附近的地面一圈圈小漣漪。
 *
 * 效能：每層光圈＝1 個網格、柔光＝1 組點；倒影＝1 個 InstancedMesh；水花＝1 個 InstancedMesh。不加任何即時光源。
 */
(function () {
  'use strict';
  const R = window.OFFICE_REALISM; if (!R) return;
  const T = window.THREE;
  const TAU = Math.PI * 2;
  const floors = [];   // { fi, g, lamps:[{x,z,y,r}], pool, halo, col, hcol, on:Float32Array }
  let TX = null;

  function canvasTex(n, draw) { const c = document.createElement('canvas'); c.width = c.height = n; draw(c.getContext('2d'), n); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
  function textures() {
    if (TX) return TX;
    TX = {
      // 光圈：中心熱、邊緣有一圈稍亮的燈罩切光線，外面迅速掉到 0（不是線性漸層，才像真的燈罩投光）
      pool: canvasTex(256, (x, n) => {
        const h = n / 2, g = x.createRadialGradient(h, h, 0, h, h, h);
        g.addColorStop(0, 'rgba(255,214,150,1)'); g.addColorStop(0.32, 'rgba(255,196,120,.78)'); g.addColorStop(0.58, 'rgba(255,172,92,.42)');
        g.addColorStop(0.66, 'rgba(255,170,90,.30)'); g.addColorStop(0.8, 'rgba(240,150,80,.08)'); g.addColorStop(1, 'rgba(240,150,80,0)');
        x.fillStyle = g; x.fillRect(0, 0, n, n);
      }),
      halo: canvasTex(128, (x, n) => {
        const h = n / 2, g = x.createRadialGradient(h, h, 0, h, h, h);
        g.addColorStop(0, 'rgba(255,236,200,1)'); g.addColorStop(0.18, 'rgba(255,205,140,.55)'); g.addColorStop(0.5, 'rgba(255,170,100,.12)'); g.addColorStop(1, 'rgba(255,160,90,0)');
        x.fillStyle = g; x.fillRect(0, 0, n, n);
      }),
      // 倒影：靠燈那頭最亮，往鏡頭方向被雨打碎成一段一段（橫向斷紋＋左右抖動），越遠越淡
      streak: canvasTex(256, (x, n) => {
        x.clearRect(0, 0, n, n);
        let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
        for (let y = 0; y < n; y++) {
          const v = 1 - y / n, fade = Math.pow(1 - v, 0.9), brk = 0.55 + 0.45 * Math.sin(v * 90 + rnd() * 2) * (rnd() < 0.82 ? 1 : 0);
          const w = n * (0.3 + 0.16 * v) * (0.8 + rnd() * 0.4), cx = n / 2 + (rnd() - 0.5) * n * 0.08 * v;
          const g = x.createLinearGradient(cx - w, 0, cx + w, 0);
          const a = Math.max(0, fade * brk);
          g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, `rgba(255,255,255,${a.toFixed(3)})`); g.addColorStop(1, 'rgba(255,255,255,0)');
          x.fillStyle = g; x.fillRect(cx - w, y, w * 2, 1);
        }
      }),
      ripple: canvasTex(64, (x, n) => { const h = n / 2; x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 2.2; x.beginPath(); x.arc(h, h, h - 3, 0, TAU); x.stroke(); x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 1.4; x.beginPath(); x.arc(h, h, h * 0.55, 0, TAU); x.stroke(); }),
    };
    return TX;
  }

  /* ---------- 1. 燈下光圈 ---------- */
  function isBulb(o) { const m = o.material; return o.isMesh && m && !Array.isArray(m) && m.emissive && Math.abs(m.emissiveIntensity - 2.2) < 1e-3 && m.color && m.color.getHex() === 0xfff4dc; }
  // 一組光圈（同一層一個網格＋一組點）：lamps=[{x,y,z,r,fy,d?}]；fy＝光圈落在哪個高度（地板或桌面）
  function poolSet(fi, g, lamps, kind) {
    const X = textures(), n = lamps.length;
    const pos = new Float32Array(n * 18), uv = new Float32Array(n * 12), col = new Float32Array(n * 18);
    lamps.forEach((l, i) => {
      const y = l.fy, r = l.r;
      pos.set([l.x - r, y, l.z - r, l.x - r, y, l.z + r, l.x + r, y, l.z + r, l.x - r, y, l.z - r, l.x + r, y, l.z + r, l.x + r, y, l.z - r], i * 18); uv.set([0, 0, 0, 1, 1, 1, 0, 0, 1, 1, 1, 0], i * 12);
    });
    const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pos, 3)); pg.setAttribute('uv', new T.BufferAttribute(uv, 2)); pg.setAttribute('color', new T.BufferAttribute(col, 3));
    const pool = new T.Mesh(pg, new T.MeshBasicMaterial({ map: X.pool, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2 }));
    pool.renderOrder = 3; pool.raycast = () => {}; pool.userData.keep = true; pool.visible = false; g.add(pool);
    const hl = lamps.filter(l => l.hy != null), hp = new Float32Array(Math.max(1, hl.length) * 3), hc = new Float32Array(Math.max(1, hl.length) * 3);
    hl.forEach((l, i) => hp.set([l.x, l.hy, l.z], i * 3));
    const hg = new T.BufferGeometry(); hg.setAttribute('position', new T.BufferAttribute(hp, 3)); hg.setAttribute('color', new T.BufferAttribute(hc, 3)); hg.setDrawRange(0, hl.length);
    const halo = new T.Points(hg, new T.PointsMaterial({ map: X.halo, size: 1.1, sizeAttenuation: true, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
    halo.renderOrder = 9; halo.raycast = () => {}; halo.userData.keep = true; halo.visible = false; g.add(halo);
    floors.push({ fi, g, kind, lamps, hl, pool, halo, col, hc, on: new Float32Array(n), want: new Float32Array(n) });
  }
  function isBulb(o) { const m = o.material; return o.isMesh && m && !Array.isArray(m) && m.emissive && Math.abs(m.emissiveIntensity - 2.2) < 1e-3 && m.color && m.color.getHex() === 0xfff4dc; }
  function buildFloor(fl, fi, g) {
    if (fl.roof) return;
    g.updateMatrixWorld(true);
    const inv = new T.Matrix4().copy(g.matrixWorld).invert(), v = new T.Vector3(), lamps = [];
    g.traverse(o => { if (!isBulb(o)) return; o.getWorldPosition(v).applyMatrix4(inv); if (v.y < 0.2 || v.y > 3.4) return; lamps.push({ x: v.x, y: v.y, z: v.z, fy: 0.142, hy: v.y + (v.y > 2.2 ? -0.08 : 0.02), r: v.y > 2.2 ? 1.75 : v.y > 1.3 ? 1.45 : 1.0 }); });
    if (lamps.length) poolSet(fi, g, lamps, 'lamp');
  }
  /* 加班桌燈：每張座位的桌面一圈暖光＋桌下地板一圈淡光，人坐在位子上才亮（第一次跑時照名冊座位建一次） */
  let desksBuilt = false;
  function buildDesks(C) {
    desksBuilt = true;
    const by = new Map(), v = new T.Vector3();
    C.dolls.forEach(d => {
      if (!d.station || d.role && d.role.station === 'stove') return;
      const g = d.station.parent; if (!g) return; g.updateMatrixWorld(true); const inv = new T.Matrix4().copy(g.matrixWorld).invert();
      d.station.localToWorld(v.set(0.25, 0.8, 0.55)).applyMatrix4(inv);
      if (!by.has(g)) by.set(g, []);
      by.get(g).push({ x: v.x, z: v.z, fy: 0.79, r: 0.75, d, hy: null }, { x: v.x, z: v.z, fy: 0.145, r: 1.2, d, hy: null });
    });
    by.forEach((lamps, g) => poolSet(C.floorGroups.indexOf(g), g, lamps, 'desk'));
  }
  let occT = 0;
  function tickPools(dt, C) {
    if (!desksBuilt && C.dolls && C.dolls.length) buildDesks(C);
    const night = C.ENV.night || 0, late = C.ENV.period === '深夜';
    if ((occT -= dt) <= 0) {   // 每 0.5 秒看一次：燈旁 6 公尺內有沒有人；座位上有沒有人
      occT = 0.5;
      floors.forEach(F => {
        const here = C.dolls.filter(d => d.fi === F.fi && !d.hidden && d.body);
        F.lamps.forEach((l, i) => {
          if (l.d) { const b = l.d.body.position, s = l.d.station.position; F.want[i] = !l.d.hidden && l.d.fi === F.fi && (b.x - s.x) ** 2 + (b.z - s.z) ** 2 < 2.5 ? 1 : 0; return; }
          let k = 0; for (const d of here) { const dx = d.body.position.x - l.x, dz = d.body.position.z - l.z; if (dx * dx + dz * dz < 36) { k = 1; break; } } F.want[i] = k ? 1 : late ? 0 : 0.18;
        });
      });
    }
    const fade = Math.min(1, dt * 1.4);
    floors.forEach(F => {
      const vis = night > 0.08 && F.g.visible;
      F.pool.visible = F.halo.visible = vis; if (!vis) return;
      const gain = night * (late ? 1.15 : 0.9) * (F.kind === 'desk' ? 0.8 : 1);
      let h = 0;
      for (let i = 0; i < F.lamps.length; i++) {
        F.on[i] += (F.want[i] - F.on[i]) * fade; const k = F.on[i] * gain;
        for (let j = 0; j < 6; j++) F.col.set([1.0 * k, 0.78 * k, 0.52 * k], i * 18 + j * 3);
        if (F.lamps[i].hy != null) F.hc.set([0.9 * k, 0.72 * k, 0.5 * k], 3 * h++);
      }
      F.pool.geometry.attributes.color.needsUpdate = true; F.halo.geometry.attributes.color.needsUpdate = true;
    });
  }

  /* ---------- 2. 雨夜倒影 ＋ 3. 水花 ---------- */
  let wet = 0, streaks = null, ripples = null, spots = null, ripT = null;
  const RIP_N = 90;
  function buildWet(C) {
    const F = C.FACADE; if (!F || !F.lightSpots || !F.group) return false;
    F.group.updateMatrixWorld(true);
    // 每個光點往下打一條射線找真正的地面高度（人行道、廣場鋪面比車道高），倒影貼在那個面上
    const ray = new T.Raycaster(), down = new T.Vector3(0, -1, 0);
    spots = F.lightSpots.map(s => {
      const p = new T.Vector3(s.X, s.Y, 0); F.group.localToWorld(p);
      const near = (sx, sz) => { ray.set(new T.Vector3(sx, p.y + 1.2, sz), down); const hit = ray.intersectObject(F.group, true).find(h => h.point.y < p.y + 1.0 && h.object.visible !== false); return hit ? hit.point.y : p.y; };
      p.y = near(p.x, p.z);
      return { p, h: s.h, k: s.k, w: s.w, lobby: s.lobby };
    });
    const X = textures();
    const geo = new T.PlaneGeometry(1, 1); geo.translate(0, 0.5, 0);   // 底邊在燈下，往 +Y（之後轉向鏡頭）延伸
    const mat = new T.MeshBasicMaterial({ map: X.streak, transparent: true, depthWrite: false, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -3 });
    streaks = new T.InstancedMesh(geo, mat, spots.length); streaks.frustumCulled = false; streaks.renderOrder = 4; streaks.raycast = () => {};
    const warm = new T.Color(0xffb46a), lobby = new T.Color(0xffc283);   // 偏琥珀，倒影在濕地上才不會變成灰白
    spots.forEach((s, i) => streaks.setColorAt(i, (s.lobby ? lobby : warm).clone().multiplyScalar(s.k * 1.3)));   // 加法混色：亮路面上倒影要夠亮才看得出來
    streaks.visible = false; F.group.parent.add(streaks);
    const rg = new T.PlaneGeometry(1, 1); rg.rotateX(-Math.PI / 2);
    ripples = new T.InstancedMesh(rg, new T.MeshBasicMaterial({ map: X.ripple, color: 0xcfe0f2, transparent: true, depthWrite: false, opacity: 0.55, polygonOffset: true, polygonOffsetFactor: -3 }), RIP_N);
    ripples.frustumCulled = false; ripples.renderOrder = 4; ripples.raycast = () => {}; ripples.visible = false;
    F.group.parent.add(ripples);
    ripT = new Float32Array(RIP_N * 4).map((_, i) => i % 4 === 0 ? -Math.random() : 0);   // [年齡, x, z, 大小]
    const z0 = new T.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < RIP_N; i++) ripples.setMatrixAt(i, z0);   // 還沒輪到的水花先縮成 0
    return true;
  }
  const M4 = new T.Matrix4(), vX = new T.Vector3(), vY = new T.Vector3(), vZ = new T.Vector3(0, 1, 0), vP = new T.Vector3(), vC = new T.Vector3();
  function tickWet(dt, C) {
    const W = window.WEATHER, raining = W && W.rain > 0.05;
    wet = raining ? Math.min(1, wet + dt * 0.25) : Math.max(0, wet - dt / 60);   // 雨一下路面很快濕，停了要一分鐘才乾
    const ext = C.LAYOUT.mode === 'ext' && C.focus == null;
    if (!streaks && (wet > 0 || raining) && !buildWet(C)) return;
    if (!streaks) return;
    const night = C.ENV.night || 0, k = wet * Math.max(0.35, night);
    streaks.visible = ext && k > 0.02;
    if (streaks.visible) {
      streaks.material.opacity = Math.min(1, k * 1.2);
      const cam = C.camera.position, parent = streaks.parent; parent.updateMatrixWorld(); const inv = new T.Matrix4().copy(parent.matrixWorld).invert();
      spots.forEach((s, i) => {
        vC.copy(cam); vP.copy(s.p);
        vY.set(vC.x - vP.x, 0, vC.z - vP.z); const d = vY.length() || 1; vY.divideScalar(d);
        const camH = Math.max(1, vC.y - vP.y), L = Math.min(9, Math.max(1.6, s.h * 1.5 * Math.min(2.6, d / camH) + 0.8));
        vX.set(-vY.z, 0, vY.x).multiplyScalar(s.w * 1.5); vY.multiplyScalar(L);   // 右手座標：X×Y 要朝上，不然整片是背面會被剔掉
        // 平面原本在 XY；要躺在地上：本地 X→vX、本地 Y→vY（水平朝鏡頭）、本地 Z→上
        M4.makeBasis(vX, vY, vZ); M4.setPosition(vP.x, vP.y + 0.03, vP.z); M4.premultiply(inv);
        streaks.setMatrixAt(i, M4);
      });
      streaks.instanceMatrix.needsUpdate = true;
      if (streaks.material.map) streaks.material.map.offset.x = Math.sin(performance.now() / 700) * 0.012;   // 水面微微晃
    }
    const rainNow = W ? W.rain : 0;
    ripples.visible = ext && rainNow > 0.05;
    if (ripples.visible) {
      const tgt = C.camera.position, par = ripples.parent; par.updateMatrixWorld(); const inv = new T.Matrix4().copy(par.matrixWorld).invert();
      const base = C.FACADE.group.localToWorld(new T.Vector3(16, -3, 0)), rad = Math.min(26, 8 + (tgt.y - base.y) * 0.25);
      const rate = 0.9 + rainNow * 1.6;
      for (let i = 0; i < RIP_N; i++) {
        const o = i * 4; ripT[o] += dt * rate;
        if (ripT[o] >= 1 || ripT[o + 3] === 0) { if (ripT[o] < 0) continue; ripT[o] = Math.random() * -0.3; ripT[o + 1] = base.x + (Math.random() - 0.5) * rad * 2; ripT[o + 2] = base.z + (Math.random() - 0.5) * rad * 1.4; ripT[o + 3] = 0.18 + Math.random() * 0.22; }
        const a = Math.max(0, ripT[o]), s = ripT[o + 3] * (0.2 + a * 1.6);
        vP.set(ripT[o + 1], base.y + 0.025, ripT[o + 2]);
        M4.makeScale(s, 1, s); M4.setPosition(vP); M4.premultiply(inv); ripples.setMatrixAt(i, M4);
      }
      ripples.instanceMatrix.needsUpdate = true;
      ripples.material.opacity = (0.25 + 0.35 * rainNow) * (night > 0.5 ? 0.7 : 1);
    }
  }

  /* 雨絲不可糊成一大片：weather.js 用固定的世界尺寸畫雨點，鏡頭推近時一滴雨會變成半個畫面寬的白柱。
   * 依鏡頭距離把雨點縮回「螢幕上大約同樣長」的細雨絲（weather.js 每秒重設一次尺寸，這裡記住原值再縮）。 */
  const RS = { base: 0, set: 0 };
  function rainSize(C) {
    const H = window.__wxHost, m = H && H.fallMat; if (!m || !C.controls) return;
    if (Math.abs(m.size - RS.set) > 1e-4) RS.base = m.size;
    if (H.fallKind !== 'rain') { RS.set = m.size; return; }
    const f = Math.min(1, Math.max(0.05, (C.controls.dist || 120) / 160)) * 0.8;   // 2026-11-24 Quan 問「白色一條條的是甚麼」：推近時雨絲再細一點
    m.size = RS.set = RS.base * f;
  }
  R.zone({
    id: 'night-glow',
    floor(fl, fi, g) { buildFloor(fl, fi, g); },
    tick(t, dt) {
      const C = R.ctx; if (!C || !C.ENV) return;
      rainSize(C);
      tickPools(dt, C);
      tickWet(dt, C);
    },
  });
  window.NIGHT_GLOW = { get streaks() { return streaks; }, get spots() { return spots; }, floors, get wet() { return wet; }, set wet(v) { wet = v; } };   // 給驗證腳本看
})();
