/* 運鏡庫 CamMoves：24 個鏡頭運動，給所有 three.js 場景共用（開場、外景旅程、辦公大樓導覽…）
 *
 * 用法：
 *   const shot = CamMoves.dollyIn({ pos, look, dist: 3 });     // 先描述一顆鏡頭
 *   const s = shot(u, t);                                       // u＝這顆鏡頭的進度 0–1，t＝全片秒數
 *   CamMoves.apply(camera, s);                                  // 套到相機（位置、看向、視角、滾轉）
 *   // s 還可能帶：focus（對焦距離，給景深）、blur（甩鏡動態模糊）、timeScale（子彈時間）、planet（小星球）
 *
 * 一部片用 Director 排：
 *   const dir = CamMoves.Director([{ move: CamMoves.dive({...}), dur: 3.5, ease: 'inOut' }, { move: ..., dur: 3, cut: true }, ...]);
 *   const s = dir.at(t);   // 自動找到第 t 秒是哪一顆，前後兩顆之間預設 0.6 秒平滑交接；cut:true 就硬切
 *
 * 位置參數都吃 THREE.Vector3 或 [x,y,z]；主體可以是函式 (t)=>Vector3（會動的角色）。
 * 名稱照「AI 影片製作用到的 24 個鏡頭運動名稱」：
 *  基本 12 招  固定鏡頭 static・右橫搖 pan・上搖 tilt・推鏡 dollyIn・變焦拉近 zoomIn・拉鏡 dollyOut
 *             右橫移 truck・升降 pedestal・環繞 orbit・跟拍 tracking・手持 handheld・甩鏡 whipPan
 *  吸睛 12 招  升降臂上拉 craneUp・空拍 aerial・小星球 tinyPlanet・360 環繞 orbit360・子彈時間 bulletTime・滾轉 roll
 *             推拉變焦 dollyZoom・變焦轉移 rackFocus・爆衝變焦 crashZoom・穿越機視角 fpv・俯衝 dive・閃電繞行 boltCam
 */
(function () {
  const T = window.THREE;
  const V = a => a instanceof T.Vector3 ? a.clone() : Array.isArray(a) ? new T.Vector3(a[0], a[1], a[2]) : typeof a === 'function' ? a : new T.Vector3();
  const at = (p, t) => typeof p === 'function' ? p(t) : p;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const E = {
    linear: x => x,
    in: x => x * x * x,
    out: x => 1 - Math.pow(1 - x, 3),
    inOut: x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2,
    expoIn: x => x <= 0 ? 0 : Math.pow(2, 10 * x - 10),
    expoOut: x => x >= 1 ? 1 : 1 - Math.pow(2, -10 * x),
    expoInOut: x => x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? Math.pow(2, 20 * x - 10) / 2 : (2 - Math.pow(2, -20 * x + 10)) / 2,
    sine: x => -(Math.cos(Math.PI * x) - 1) / 2,
  };
  const ez = (e, u) => (typeof e === 'function' ? e : E[e || 'inOut'] || E.inOut)(clamp(u));
  const S = (pos, look, fov = 40, extra) => Object.assign({ pos, look, fov, roll: 0 }, extra || {});
  const up = new T.Vector3(0, 1, 0);
  // 手持晃動：幾個不同頻率的正弦疊起來，像人拿著
  function shakeVec(t, amp, seed = 0) {
    const n = (f, p) => Math.sin(t * f + p) * 0.6 + Math.sin(t * f * 2.13 + p * 1.7) * 0.3 + Math.sin(t * f * 4.7 + p * 0.3) * 0.1;
    return new T.Vector3(n(1.3, seed + 1), n(1.7, seed + 2) * 0.8, n(1.1, seed + 3)).multiplyScalar(amp);
  }
  const yawAround = (dir, a) => dir.clone().applyAxisAngle(up, a);
  const pitchAround = (dir, a) => { const right = new T.Vector3().crossVectors(dir, up).normalize(); return dir.clone().applyAxisAngle(right, a); };
  const orbitPos = (c, r, h, a) => new T.Vector3(c.x + Math.sin(a) * r, c.y + h, c.z + Math.cos(a) * r);

  const M = {
    /* ---------- 基本 12 招 ---------- */
    // 1 固定鏡頭：不動，適合說明與對話
    static: ({ pos, look, fov = 40 }) => { pos = V(pos); look = V(look); return (u, t) => S(pos.clone(), at(look, t).clone(), fov); },
    // 2 橫搖：機位不動、水平轉頭（angle>0 往右）。掃視整個空間
    pan: ({ pos, look, angle = 0.8, fov = 40, ease }) => { pos = V(pos); look = V(look); const d = look.clone().sub(pos);
      return u => S(pos.clone(), pos.clone().add(yawAround(d, -angle * ez(ease, u))), fov); },
    // 3 上搖：機位不動、垂直轉頭（angle>0 往上）。仰看建築物
    tilt: ({ pos, look, angle = 0.6, fov = 40, ease }) => { pos = V(pos); look = V(look); const d = look.clone().sub(pos);
      return u => S(pos.clone(), pos.clone().add(pitchAround(d, angle * ez(ease, u))), fov); },
    // 4 推鏡：機身一起往前靠近。逼近表情
    dollyIn: ({ pos, look, dist = 2, fov = 40, ease }) => { pos = V(pos); look = V(look);
      return (u, t) => { const L = at(look, t), dir = L.clone().sub(pos).normalize(); return S(pos.clone().addScaledVector(dir, dist * ez(ease, u)), L.clone(), fov); }; },
    // 5 變焦拉近：機位不動、只改焦段。讓遠處的物體變大
    zoomIn: ({ pos, look, fov0 = 45, fov1 = 18, ease }) => { pos = V(pos); look = V(look); return (u, t) => S(pos.clone(), at(look, t).clone(), lerp(fov0, fov1, ez(ease, u))); },
    // 6 拉鏡：機身一起往後退。交代所在環境
    dollyOut: ({ pos, look, dist = 3, fov = 40, ease }) => { pos = V(pos); look = V(look);
      return (u, t) => { const L = at(look, t), dir = L.clone().sub(pos).normalize(); return S(pos.clone().addScaledVector(dir, -dist * ez(ease, u)), L.clone(), fov); }; },
    // 7 橫移：機身水平平移（dist>0 往右）。越近的景物移動越快
    truck: ({ pos, look, dist = 3, fov = 40, ease }) => { pos = V(pos); look = V(look); const right = new T.Vector3().crossVectors(look.clone().sub(pos), up).normalize();
      return u => { const o = right.clone().multiplyScalar(dist * ez(ease, u)); return S(pos.clone().add(o), look.clone().add(o), fov); }; },
    // 8 升降：整台機器垂直升起（只改高度，不改仰角；仰角變化是上搖）
    pedestal: ({ pos, look, rise = 2, fov = 40, ease }) => { pos = V(pos); look = V(look);
      return u => { const o = new T.Vector3(0, rise * ez(ease, u), 0); return S(pos.clone().add(o), look.clone().add(o), fov); }; },
    // 9 環繞：繞著主體轉一段弧。讓東西更有立體感
    orbit: ({ center, radius = 5, height = 1.5, a0 = 0, a1 = 1.2, fov = 40, ease = 'sine', lookY = 0 }) => { center = V(center);
      return (u, t) => { const c = at(center, t); return S(orbitPos(c, radius, height, lerp(a0, a1, ez(ease, u))), c.clone().add(new T.Vector3(0, lookY, 0)), fov); }; },
    // 10 跟拍：跟著主體一起走（offset 是相對主體前進方向的位置：x 右、y 上、z 後）
    tracking: ({ subject, offset = [0.6, 1.2, -3], lookAhead = 1.5, fov = 40 }) => { const off = V(offset);
      return (u, t) => { const p = at(subject, t), p2 = at(subject, t + 0.25), fwd = p2.clone().sub(p).setY(0); if (fwd.lengthSq() < 1e-6) fwd.set(0, 0, 1); fwd.normalize();
        const right = new T.Vector3().crossVectors(fwd, up).normalize();
        const pos = p.clone().addScaledVector(right, off.x).add(new T.Vector3(0, off.y, 0)).addScaledVector(fwd, off.z);
        return S(pos, p.clone().addScaledVector(fwd, lookAhead).add(new T.Vector3(0, off.y * 0.35, 0)), fov); }; },
    // 11 手持：保留晃動、留下現場氣氛（包在別的鏡頭外面用）
    handheld: (inner, amp = 0.05, seed = 0) => (u, t) => { const s = inner(u, t); s.pos.add(shakeVec(t, amp, seed)); s.look.add(shakeVec(t + 7, amp * 0.6, seed + 4)); s.roll = (s.roll || 0) + Math.sin(t * 1.9 + seed) * amp * 0.25; return s; },
    // 12 甩鏡：一瞬間甩到另一個方向，中間帶動態模糊。切換說話的人
    whipPan: ({ pos, lookA, lookB, fov = 40, blur = 1 }) => { pos = V(pos); lookA = V(lookA); lookB = V(lookB);
      const dA = lookA.clone().sub(pos), dB = lookB.clone().sub(pos), aA = Math.atan2(dA.x, dA.z), aB = Math.atan2(dB.x, dB.z);
      let da = aB - aA; da = Math.atan2(Math.sin(da), Math.cos(da));
      return u => { const k = E.expoInOut(u), a = aA + da * k, len = lerp(dA.length(), dB.length(), k), y = lerp(dA.y, dB.y, k);
        const d = new T.Vector3(Math.sin(a) * Math.hypot(dA.x, dA.z), y, Math.cos(a) * Math.hypot(dA.x, dA.z)).setLength(len);
        return S(pos.clone(), pos.clone().add(d), fov, { blur: blur * Math.sin(Math.PI * clamp(u)) ** 3 * Math.sign(da) }); }; },

    /* ---------- 吸睛 12 招 ---------- */
    // 13 升降臂上拉：往高處拉、同時後退、鏡頭往下看。帶出整座城市
    craneUp: ({ pos, look, rise = 8, back = 4, lookRise = 2, fov = 40, ease }) => { pos = V(pos); look = V(look); const dir = look.clone().sub(pos).setY(0).normalize();
      return u => { const k = ez(ease, u); return S(pos.clone().add(new T.Vector3(0, rise * k, 0)).addScaledVector(dir, -back * k), look.clone().add(new T.Vector3(0, lookRise * k, 0)), fov); }; },
    // 14 空拍：高空慢慢飄，展現位置
    aerial: ({ center, radius = 40, height = 30, a0 = 0, a1 = 0.6, drift = 0, fov = 38, ease = 'sine' }) => { center = V(center);
      return (u, t) => { const c = at(center, t), a = lerp(a0, a1, ez(ease, u)); return S(orbitPos(c, radius - drift * u, height, a), c.clone(), fov); }; },
    // 15 小星球：把整個場景捲成一顆星球（需要 FilmPost 的 planet 模式：從 pos 拍一張全景再投影）
    tinyPlanet: ({ pos, zoom0 = 1.0, zoom1 = 1.35, spin = 0.6, ease = 'inOut' }) => { pos = V(pos);
      return (u, t) => S(at(pos, t).clone(), at(pos, t).clone().add(new T.Vector3(0, -1, 0.001)), 90, { planet: { zoom: lerp(zoom0, zoom1, ez(ease, u)), spin: spin * u } }); },
    // 16 360 環繞：繞主體整整一圈。全角度展示
    orbit360: ({ center, radius = 4, height = 1.2, a0 = 0, fov = 40, ease = 'inOut', lookY = 0 }) => M.orbit({ center, radius, height, a0, a1: a0 + Math.PI * 2, fov, ease, lookY }),
    // 17 子彈時間：時間幾乎凍結、鏡頭繼續繞（回傳 timeScale 讓場景放慢）
    bulletTime: ({ center, radius = 3, height = 0.6, a0 = 0, a1 = 2.2, fov = 40, slow = 0.04, lookY = 0 }) => { const o = M.orbit({ center, radius, height, a0, a1, fov, ease: 'inOut', lookY });
      return (u, t) => Object.assign(o(u, t), { timeScale: lerp(1, slow, clamp(u * 6)) * lerp(1, 1 / slow, clamp((u - 0.85) / 0.15)) * 1 }); },
    // 18 滾轉：畫面整個翻轉。不安或異變
    roll: (inner, roll0 = 0, roll1 = Math.PI * 0.5, ease = 'inOut') => (u, t) => { const s = inner(u, t); s.roll = (s.roll || 0) + lerp(roll0, roll1, ez(ease, u)); return s; },
    // 19 推拉變焦：機身往前（或後）同時改焦段，讓主體大小不變、只有背景逼近。衝擊瞬間
    dollyZoom: ({ subject, dir = [0, 0, 1], d0 = 6, d1 = 2.2, width = 1.6, height = 0.2, ease = 'inOut' }) => { const n = V(dir).normalize();
      return (u, t) => { const c = at(subject, t), d = lerp(d0, d1, ez(ease, u)), fov = 2 * Math.atan(width / (2 * d)) * 180 / Math.PI;
        return S(c.clone().addScaledVector(n, d).add(new T.Vector3(0, height, 0)), c.clone(), fov, { focus: d }); }; },
    // 20 變焦轉移：對焦從近處物件轉到遠處的人（或反過來）。FilmPost 用 focus 做景深
    rackFocus: ({ pos, look, near, far, fov = 35, aperture = 1, ease = 'inOut', reverse = false }) => { pos = V(pos); look = V(look); near = V(near); far = V(far);
      return (u, t) => { const P = pos.clone(), a = at(near, t).distanceTo(P), b = at(far, t).distanceTo(P), k = ez(ease, u); return S(P, at(look, t).clone(), fov, { focus: reverse ? lerp(b, a, k) : lerp(a, b, k), aperture }); }; },
    // 21 爆衝變焦：一口氣拉近，強調驚訝
    crashZoom: ({ pos, look, fov0 = 40, fov1 = 9, at: hit = 0.35 }) => { pos = V(pos); look = V(look);
      return (u, t) => { const k = clamp(u / hit), f = lerp(fov0, fov1, 1 - Math.pow(1 - k, 6));   /* 前段一口氣衝到底，後段停住 */ return S(pos.clone(), at(look, t).clone(), f, { blur: 0, punch: Math.max(0, 1 - Math.abs(u - hit) * 8) }); }; },
    // 22 穿越機視角：沿路徑高速穿越、轉彎時機身傾斜。帶出速度感
    fpv: ({ path, fov = 62, bank = 0.6, ease = 'inOut', ahead = 0.04 }) => { const curve = new T.CatmullRomCurve3(path.map(V), false, 'centripetal');
      return u => { const k = ez(ease, u), p = curve.getPointAt(clamp(k)), q = curve.getPointAt(clamp(k + ahead)), q2 = curve.getPointAt(clamp(k + ahead * 2));
        const d1 = q.clone().sub(p).setY(0), d2 = q2.clone().sub(q).setY(0), turn = d1.lengthSq() > 1e-8 && d2.lengthSq() > 1e-8 ? Math.atan2(d1.x * d2.z - d1.z * d2.x, d1.dot(d2)) : 0;
        if (q.distanceToSquared(p) < 1e-8) q.add(new T.Vector3(0, 0, 0.01));
        return S(p, q, fov, { roll: clamp(turn * 6, -1, 1) * bank }); }; },
    // 23 俯衝：從高空急速往下，引導到場景
    dive: ({ from, to, look, fov0 = 45, fov1 = 40, ease = 'in' }) => { from = V(from); to = V(to); look = V(look);
      return (u, t) => { const k = ez(ease, u), p = from.clone().lerp(to, k); p.y = lerp(from.y, to.y, Math.pow(k, 1.4)); return S(p, at(look, t).clone(), lerp(fov0, fov1, k)); }; },
    // 24 閃電繞行：極快地繞到主體側面（商品亮相）
    boltCam: ({ center, radius = 2.2, height = 0.3, a0 = 0, a1 = 2.4, fov = 34, lookY = 0 }) => { center = V(center);
      return (u, t) => { const c = at(center, t), k = E.expoInOut(u), r = radius * (1 - Math.sin(Math.PI * k) * 0.35);
        return S(orbitPos(c, r, height + Math.sin(Math.PI * k) * 0.25, lerp(a0, a1, k)), c.clone().add(new T.Vector3(0, lookY, 0)), fov, { blur: Math.sin(Math.PI * clamp(u)) ** 4 * 0.6 * Math.sign(a1 - a0) }); }; },
  };

  /* ---------- 導演：把好幾顆鏡頭排成一部片 ---------- */
  function Director(shots, opts = {}) {
    const blendT = opts.blend ?? 0.6;
    let t0 = 0; const list = shots.map(s => { const o = Object.assign({ start: t0 }, s); t0 += s.dur; return o; });
    const total = t0;
    const mix = (a, b, k) => ({ pos: a.pos.clone().lerp(b.pos, k), look: a.look.clone().lerp(b.look, k), fov: lerp(a.fov, b.fov, k), roll: lerp(a.roll || 0, b.roll || 0, k),
      focus: a.focus != null && b.focus != null ? lerp(a.focus, b.focus, k) : (k < 0.5 ? a.focus : b.focus), aperture: lerp(a.aperture ?? 0, b.aperture ?? 0, k), blur: lerp(a.blur || 0, b.blur || 0, k),
      timeScale: lerp(a.timeScale ?? 1, b.timeScale ?? 1, k), planet: k < 0.5 ? a.planet : b.planet, punch: Math.max(a.punch || 0, b.punch || 0) });
    function eval1(s, t) { const r = s.move(clamp((t - s.start) / s.dur), t); r.name = s.name; return r; }
    return {
      total, shots: list,
      index(t) { let i = list.findIndex(s => t < s.start + s.dur); return i < 0 ? list.length - 1 : i; },
      at(t) {
        const i = this.index(t), s = list[i], cur = eval1(s, t);
        const nx = list[i + 1];   // 快到下一顆、而且下一顆不是硬切：先開始往下一顆的起點交接
        if (nx && !nx.cut && blendT > 0 && t > nx.start - blendT) { const k = E.inOut((t - (nx.start - blendT)) / blendT); return Object.assign(mix(cur, nx.move(0, t), k), { name: s.name, shot: i }); }
        return Object.assign(cur, { shot: i });
      },
    };
  }
  function apply(camera, s) {
    camera.position.copy(s.pos); camera.up.set(0, 1, 0); camera.lookAt(s.look);
    if (s.roll) camera.rotateZ(s.roll);
    if (camera.isPerspectiveCamera && s.fov && Math.abs(camera.fov - s.fov) > 1e-4) { camera.fov = s.fov; camera.updateProjectionMatrix(); }
  }
  window.CamMoves = Object.assign({ Director, apply, ease: E, shake: shakeVec, NAMES: {
    static: '固定鏡頭', pan: '橫搖', tilt: '上搖', dollyIn: '推鏡', zoomIn: '變焦拉近', dollyOut: '拉鏡', truck: '橫移', pedestal: '升降', orbit: '環繞', tracking: '跟拍', handheld: '手持', whipPan: '甩鏡',
    craneUp: '升降臂上拉', aerial: '空拍', tinyPlanet: '小星球', orbit360: '360 環繞', bulletTime: '子彈時間', roll: '滾轉', dollyZoom: '推拉變焦', rackFocus: '變焦轉移', crashZoom: '爆衝變焦', fpv: '穿越機視角', dive: '俯衝', boltCam: '閃電繞行' } }, M);
})();
