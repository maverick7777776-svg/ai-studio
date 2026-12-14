/* 餘裕之境・即時天氣系統（2026-11-19，Quan：高雄下雨就要看到下雨、陰天就陰天、颱風也一樣，溫度看官網，小人會抱怨、喜歡、討厭、會冷會熱）
 *
 * 資料：中央氣象署官網公開資料（高雄測站 46744 的即時觀測＋36 小時預報＋特報），由 tools/weather/cwa-kaohsiung.mjs 抓成 JSON。
 *   1) 同目錄的 weather.json（本機、GitHub 版或預覽重新發佈時一起帶上）
 *   2) 預覽頁的共用資料庫 weather/kaohsiung（排程每 30 分鐘寫一次，頁面即時收到）
 *   3) 網址 ?wx=rain|heavy|typhoon|cloudy|fog|clear&t=12 可以直接試各種天氣
 * 畫面：陰天壓暗天空與陽光、下雨有雨絲（跟著風向斜）、大雨地面變濕發亮、颱風狂風暴雨加閃電；起霧有霧。
 * 小人：每人依名冊 id 有自己的「體質」（怕冷／怕熱）和「喜好」（愛雨／討厭雨／愛曬太陽），天氣一變就有人講話；冷了圍圍巾、熱了拿小扇子。
 * 掛勾：office3d.js 交出 window.__wxHost（scene、key、hemi、dolls、speak、setFall…），applyEnv() 最後呼叫 WEATHER.apply(sk)、每格呼叫 WEATHER.tick。 */
(function () {
  const H = window.__wxHost; if (!H) return;   // office3d.js 在自己的閉包裡，只透過這個橋把需要的東西交出來
  const { key, hemi, renderer, scene, ENV, dolls, speak, isFree, applyEnv, setFall, fallGeo, fallVel, fallMat, FALL_N } = H;
  // 雨絲：比季節細雨更長更亮，灰天也看得到
  const rainTex = (() => { const c = document.createElement('canvas'); c.width = 32; c.height = 128; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, 'rgba(235,242,255,0)'); g.addColorStop(0.6, 'rgba(210,222,238,.45)'); g.addColorStop(1, 'rgba(230,238,250,.7)'); x.strokeStyle = g; x.lineWidth = 1.1; x.lineCap = 'round'; x.beginPath(); x.moveTo(17, 2); x.lineTo(15, 126); x.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const W = window.WEATHER = { data: null, cond: 'clear', cloud: 0, rain: 0, wind: 0, fog: 0, typhoon: false, tempC: null, src: '', at: 0 };
  const q = new URLSearchParams(location.search);

  /* ---------- 讀資料 ---------- */
  function classify(d) {
    const wx = (d.weather || '') + ' ' + ((d.forecast && d.forecast.wx) || '');
    const now = d.weather || '';
    let cond = 'clear', cloud = 0, rain = 0, fog = 0;
    if (/晴/.test(now)) { cond = /雲/.test(now) ? 'partly' : 'clear'; cloud = /雲/.test(now) ? 0.35 : 0.05; }
    if (/多雲/.test(now)) { cond = 'partly'; cloud = 0.45; }
    if (/陰/.test(now)) { cond = 'cloudy'; cloud = 0.85; }
    if (/霧|靄/.test(now)) { cond = 'fog'; cloud = 0.7; fog = 0.8; }
    if (/雨|雷/.test(now) || (d.rainMm || 0) > 0) { cond = 'rain'; cloud = 0.95; rain = Math.min(1, 0.35 + (d.rainMm || 0) / 15); }
    if (/大雨|豪雨|雷/.test(now) || (d.rainMm || 0) >= 10) { cond = 'heavy'; rain = 1; }
    if (!now || now === '-') { if (/雨/.test(wx)) { cond = 'rain'; cloud = 0.9; rain = 0.4; } else if (/陰/.test(wx)) { cond = 'cloudy'; cloud = 0.8; } }
    const windMs = Math.max(d.windMs || 0, (d.gustMs || 0) * 0.8);
    let wind = Math.min(1, windMs / 17);
    const typhoon = !!(d.typhoon && d.typhoon.hitsArea) || (d.gustBf || 0) >= 10;
    if (typhoon) { cond = 'typhoon'; cloud = 1; rain = Math.max(rain, 0.9); wind = Math.max(wind, 0.9); }
    return { cond, cloud, rain, fog, wind, typhoon };
  }
  const DEMO = {
    clear: { weather: '晴', tempC: 27, rainMm: 0, windMs: 2 }, partly: { weather: '多雲', tempC: 25, windMs: 3 }, cloudy: { weather: '陰', tempC: 19, windMs: 3 },
    rain: { weather: '陰有雨', tempC: 21, rainMm: 3, windMs: 5 }, heavy: { weather: '大雨', tempC: 23, rainMm: 25, windMs: 9 },
    typhoon: { weather: '陰有雨', tempC: 26, rainMm: 40, windMs: 18, gustMs: 32, gustBf: 11, typhoon: { title: '海上陸上颱風警報', hitsArea: true } },
    fog: { weather: '霧', tempC: 16, windMs: 1 }, cold: { weather: '陰', tempC: 11, windMs: 6 }, hot: { weather: '晴', tempC: 34, windMs: 1 },
  };
  function setData(d, src) {
    if (!d || typeof d !== 'object') return;
    if (W.data && W.data.fetchedAt && d.fetchedAt && d.fetchedAt < W.data.fetchedAt) return;   // 只收比較新的資料
    const c = classify(d), prev = W.cond, prevT = W.tempC;
    Object.assign(W, c, { data: d, tempC: d.tempC != null ? +d.tempC : null, src, at: Date.now() });
    if (typeof applyEnv === 'function') applyEnv(true);
    if (prev !== W.cond || prevT == null || Math.abs((W.tempC ?? 0) - (prevT ?? 0)) >= 3) W.chatterSoon = true;   // 天氣變了：等一下就有人講話
    updateBadge();
  }
  async function loadJSON() { try { const r = await fetch('weather.json', { cache: 'no-store' }); if (r.ok) setData(await r.json(), '官網'); } catch (e) { /* 沒有就算了 */ } }
  async function watchDB() {
    try {
      if (!window.claude || !claude.use) return;
      const db = await claude.use('db'); if (!db) return;
      db.doc('weather/kaohsiung').onSnapshot(s => { const v = s && (s.data ? s.data() : s); if (v && (v.tempC != null || v.weather)) setData(v, '官網'); }, () => {});
    } catch (e) { /* 預覽以外的地方沒有資料庫 */ }
  }
  if (q.get('wx') && DEMO[q.get('wx')]) { const d = Object.assign({}, DEMO[q.get('wx')]); if (q.get('t')) d.tempC = +q.get('t'); setTimeout(() => setData(d, '試看'), 0); }
  else { loadJSON(); watchDB(); setInterval(loadJSON, 10 * 60 * 1000); }

  /* ---------- 小角落的天氣標籤（不擋畫面，點了才展開） ---------- */
  let badge = null;
  function updateBadge() {
    if (!badge) {
      badge = document.createElement('div'); badge.id = 'wxBadge';
      badge.style.cssText = 'position:fixed;right:12px;top:12px;z-index:30;font:600 12px/1.3 system-ui,"PingFang TC","Noto Sans TC",sans-serif;color:#fff;background:rgba(20,22,30,.42);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);padding:6px 10px;border-radius:999px;pointer-events:auto;cursor:pointer;max-width:70vw;transition:opacity .4s';
      badge.onclick = () => badge.classList.toggle('open');
      document.body.appendChild(badge);
    }
    const d = W.data || {}, ico = { clear: '☀️', partly: '⛅', cloudy: '☁️', rain: '🌧️', heavy: '⛈️', typhoon: '🌀', fog: '🌫️' }[W.cond] || '';
    const t = W.tempC != null ? `${W.tempC.toFixed(1)}°C` : '';
    const more = badge.classList.contains('open') ? `<div style="font-weight:400;opacity:.9;margin-top:4px">${d.station || '高雄'}測站 ${d.obsTime || ''}・濕度 ${d.humidity ?? '–'}%・${d.windDir || ''}風 ${d.windMs ?? '–'} m/s${d.rainMm ? `・雨量 ${d.rainMm} mm` : ''}${d.forecast ? `<br>預報：${d.forecast.wx} ${d.forecast.lo}–${d.forecast.hi}°C 降雨 ${d.forecast.pop}%・${d.forecast.ci}` : ''}${d.typhoon ? `<br>⚠️ ${d.typhoon.title}` : ''}<br><span style="opacity:.7">資料：${W.src === '試看' ? '試看模式' : '中央氣象署'}</span></div>` : '';
    badge.innerHTML = `${ico} 高雄 ${d.weather || ''} ${t}${more}`;
  }
  document.addEventListener('click', e => { if (badge && e.target.closest && e.target.closest('#wxBadge')) setTimeout(updateBadge, 0); });

  /* ---------- 畫面：天空、光、雨、霧、閃電 ---------- */
  const cTmp = new THREE.Color(), cGrey = new THREE.Color();
  let flash = 0, nextBolt = 0;
  W.apply = function (sk) {
    if (!W.data) return;
    const day = 1 - sk.night, c = W.cloud;
    // 陽光被雲遮：主光變弱變冷，環境光變灰，曝光略降
    key.intensity *= 1 - 0.7 * c; key.color.lerp(cGrey.set(0xc9d2dc), c * 0.6);
    hemi.color.lerp(cGrey.set(day > 0.5 ? 0xb9c2cc : 0x2a3140), c * 0.7); hemi.intensity *= 1 + 0.25 * c * day;
    renderer.toneMappingExposure *= 1 - 0.16 * c - 0.14 * W.rain - (W.typhoon ? 0.1 : 0);
    const root = document.documentElement.style, grey = day > 0.5 ? (W.typhoon ? '#59626e' : '#9aa4af') : '#151a24';
    ['--sky-top', '--sky-mid', '--sky-bottom'].forEach((v, i) => { const cur = root.getPropertyValue(v).trim(); if (cur) root.setProperty(v, '#' + cTmp.set(cur).lerp(cGrey.set(grey), Math.min(1, c * (0.75 + i * 0.08))).getHexString()); });
    // 霧（颱風和大雨也有一層水氣）
    const fogK = Math.max(W.fog, W.rain * 0.45, W.typhoon ? 0.6 : 0);
    if (fogK > 0.05) { if (!scene.fog) scene.fog = new THREE.FogExp2(0xaab3bd, 0); scene.fog.color.set(day > 0.5 ? 0xaab3bd : 0x161b24); scene.fog.density = 0.0065 * fogK; } else if (scene.fog) scene.fog.density = 0;
    // 下雨：換成雨絲，數量跟雨量走；颱風斜著打
    if (W.rain > 0.05) { if (H.fallKind !== 'rain') setFall('rain'); if (fallMat.map !== rainTex) { fallMat.map = rainTex; fallMat.needsUpdate = true; } fallMat.size = 15 + 10 * W.rain + (W.typhoon ? 6 : 0); if (typeof fallGeo !== 'undefined') fallGeo.setDrawRange(0, Math.round(FALL_N * (0.35 + 0.65 * W.rain))); }
    else if (H.fallKind === 'rain' && W.rainOn) ENV.key = '';   // 雨停了：下一秒換回季節飄落物
    W.rainOn = W.rain > 0.05;
    wetGround(W.rain);
  };
  // 地面變濕：外觀模組的鋪面、草地、柏油粗糙度降低，看起來會反光
  let wetMats = null;
  function wetGround(k) {
    if (!wetMats) { wetMats = []; const g = scene.getObjectByName && scene.getObjectByName('yuyu-facade'); (g || scene).traverse(o => { if (o.isMesh && o.material && !Array.isArray(o.material) && o.material.isMeshStandardMaterial && o.position && o.material.map && o.material.roughness > 0.6 && !wetMats.some(w => w.m === o.material)) wetMats.push({ m: o.material, r: o.material.roughness, c: o.material.color.clone() }); }); }
    wetMats.forEach(w => { w.m.roughness = w.r * (1 - 0.6 * k); w.m.color.copy(w.c).multiplyScalar(1 - (0.22 + 0.28 * ((H.ENV && H.ENV.night) || 0)) * k); /* 夜裡濕路面更深，燈的倒影才浮得出來（學雨夜街角） */ });
  }
  // 每格：雨跟著風斜、颱風閃電
  W.tick = function (dt, t) {
    if (!W.data) return;
    if (W.rain > 0.05 && typeof fallVel !== 'undefined') { const wx = -6 * W.wind - 0.5, wz = 3 * W.wind; for (let i = 0; i < FALL_N; i++) { fallVel[i * 3] = wx; fallVel[i * 3 + 2] = wz; if (fallVel[i * 3 + 1] > -14) fallVel[i * 3 + 1] = -16 - 10 * W.rain; } }
    if (W.typhoon || W.cond === 'heavy') {
      if (t > nextBolt) { flash = 1; nextBolt = t + 6 + Math.random() * (W.typhoon ? 10 : 20); try { H.thunder(); } catch (e) {} }
      if (flash > 0) { hemi.intensity += flash * 2.2; flash = Math.max(0, flash - dt * 4); }
    }
    indoorRain(dt, t);
    weatherDolls(dt, t);
  };

  /* ---------- 走進樓層時：窗外的雨幕＋玻璃上往下流的水痕（原本進室內就看不到雨；手機 lite 粒子減半） ---------- */
  const IN_N = Math.round(1800 * ((H.GFX && H.GFX.fx) || 1)); let inPts = null, inPos, inVel, inLine, inFi = -1;
  const inBox = new THREE.Box3();
  let glassTex = null, glassSaved = null;
  function makeGlassTex() {
    const c = document.createElement('canvas'); c.width = 128; c.height = 256; const x = c.getContext('2d');
    for (let i = 0; i < 26; i++) {   // 流下來的水痕：上細下粗、略微彎
      const px = Math.random() * 128, len = 40 + Math.random() * 150, py = Math.random() * 256;
      const g = x.createLinearGradient(0, py, 0, py + len); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,.55)');
      x.strokeStyle = g; x.lineWidth = 0.8 + Math.random() * 1.4; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + (Math.random() - 0.5) * 6, py + len / 2, px + (Math.random() - 0.5) * 4, py + len); x.stroke();
      x.fillStyle = 'rgba(255,255,255,.6)'; x.beginPath(); x.arc(px, py + len, 1.6, 0, Math.PI * 2); x.fill();
    }
    for (let i = 0; i < 160; i++) { x.fillStyle = `rgba(255,255,255,${0.25 + Math.random() * 0.4})`; x.beginPath(); x.arc(Math.random() * 128, Math.random() * 256, 0.6 + Math.random() * 1.3, 0, Math.PI * 2); x.fill(); }   // 小水珠
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 1); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  function seedIn(i, top) {
    const b = inBox, r = Math.random, m = 0.5 + r() * 3.5, L = (a, c) => a + (c - a) * r();
    let x, z;
    if (r() < 0.55) { x = L(b.min.x - m, b.max.x + m); z = r() < 0.5 ? b.min.z - m : b.max.z + m; }
    else { z = L(b.min.z - m, b.max.z + m); x = r() < 0.5 ? b.min.x - m : b.max.x + m; }
    inPos[i * 3] = x; inPos[i * 3 + 1] = top ? b.max.y + r() * 2 : L(b.min.y, b.max.y + 2); inPos[i * 3 + 2] = z; inVel[i] = 15 + r() * 9;
  }
  function indoorRain(dt, t) {
    const fi = H.focus, on = fi != null && W.rain > 0.05;
    const gm = H.WALL_MAT && H.WALL_MAT.glass;
    if (gm) {
      if (on && !glassSaved) { glassTex = glassTex || makeGlassTex(); glassSaved = { op: gm.opacity, col: gm.color.clone(), r: gm.roughness }; gm.map = glassTex; gm.opacity = 0.32; gm.color.set(0xd7e0e6); gm.roughness = 0.12; gm.needsUpdate = true; }
      else if (!on && glassSaved) { gm.map = null; gm.opacity = glassSaved.op; gm.color.copy(glassSaved.col); gm.roughness = glassSaved.r; gm.needsUpdate = true; glassSaved = null; }
      if (on && glassTex) glassTex.offset.y += dt * (0.05 + 0.12 * W.rain);
    }
    if (!on) { if (inPts) inPts.visible = false; return; }
    if (!inPts) {   // 用線段畫雨絲：長度跟著落速，比點狀貼圖更像真的雨
      const geo = new THREE.BufferGeometry(); inPos = new Float32Array(IN_N * 3); inVel = new Float32Array(IN_N); inLine = new Float32Array(IN_N * 6);
      geo.setAttribute('position', new THREE.BufferAttribute(inLine, 3));
      inPts = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xe6eef6, transparent: true, opacity: 0.55, depthWrite: false }));
      inPts.frustumCulled = false; inPts.renderOrder = 9; scene.add(inPts);
    }
    if (inFi !== fi) {   // 換樓層：用那一層的外框圍出雨幕
      inFi = fi; const g = H.floorGroups[fi]; inBox.makeEmpty(); if (g) inBox.setFromObject(g);
      const y0 = H.floorY(fi); inBox.min.y = y0 - 0.5; inBox.max.y = y0 + 5.5;
      for (let i = 0; i < IN_N; i++) seedIn(i, false);
    }
    inPts.visible = true; inPts.geometry.setDrawRange(0, 2 * Math.round(IN_N * (0.3 + 0.7 * W.rain)));
    inPts.material.opacity = 0.4 + 0.3 * W.rain;
    const wx = (-6 * W.wind - 0.5) * 0.4, wz = 3 * W.wind * 0.4, sp = 1 + 0.6 * W.rain, tail = 0.035 + 0.02 * W.rain;
    for (let i = 0; i < IN_N; i++) {
      const j = i * 3, k = i * 6, vy = inVel[i] * sp;
      inPos[j] += wx * dt; inPos[j + 2] += wz * dt; inPos[j + 1] -= vy * dt; if (inPos[j + 1] < inBox.min.y) seedIn(i, true);
      inLine[k] = inPos[j]; inLine[k + 1] = inPos[j + 1]; inLine[k + 2] = inPos[j + 2];
      inLine[k + 3] = inPos[j] - wx * tail; inLine[k + 4] = inPos[j + 1] + vy * tail; inLine[k + 5] = inPos[j + 2] - wz * tail;
    }
    inPts.geometry.attributes.position.needsUpdate = true;
  }

  /* ---------- 小人：體質、喜好、台詞、圍巾、扇子 ---------- */
  const hash = s => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967295; };
  function nature(d) {
    if (d.wx) return d.wx;
    const id = d.role.id, a = hash(id + ':cold'), b = hash(id + ':rain'), c = hash(id + ':sun');
    return (d.wx = { coldAt: 17 + a * 6, hotAt: 28 + c * 4, rain: b < 0.3 ? 'love' : b > 0.75 ? 'hate' : 'meh', sun: c > 0.6 ? 'love' : c < 0.2 ? 'hate' : 'meh' });
  }
  const pickL = a => a[Math.floor(Math.random() * a.length)];
  const t1 = () => W.tempC != null ? Math.round(W.tempC) : '';
  const LINES = {
    cold: [() => `外面才 ${t1()} 度……誰的外套借我`, () => '手好冰，打字一直打錯', () => '冷到想直接去 9F 廚房取暖', () => '我要一杯熱的，現在', () => `${t1()} 度欸，冷氣誰開的？`],
    hot: [() => `${t1()} 度！我要融化了`, () => '冷氣可以再強一點嗎……', () => '熱到不想動，先吹一下扇子', () => '誰去買冰的，我出錢'],
    comfy: [() => `${t1()} 度剛剛好，今天效率會很好`, () => '這溫度最適合上班了'],
    rainLove: [() => '下雨天最適合專心做事了', () => '聽雨聲好舒服', () => '雨天配熱茶，完美'],
    rainHate: [() => '又下雨……鞋子都濕了', () => '討厭下雨，頭髮全塌了', () => '下雨天好想請假', () => '誰有多的傘？我的放家裡了'],
    rainMeh: [() => '外面在下雨欸', () => '下班前會停嗎？'],
    heavy: [() => '雨也太大了吧！', () => '窗外整片都白的', () => '這種雨等一下要怎麼回家……'],
    typhoon: [() => '颱風來了……明天會放颱風假嗎？', () => '窗戶有沒有關好？', () => '風好大，樹都快倒了', () => '颱風天還在上班的我們是英雄', () => '先去 B1 看一下車有沒有停好'],
    cloudy: [() => '天陰陰的，好想睡', () => '今天天空灰灰的', () => '感覺快下雨了，先收衣服'],
    sunLove: [() => '天氣真好！午休去頂樓曬太陽', () => '這種好天氣待在室內有點可惜'],
    sunHate: [() => '太陽好大，窗簾拉一下好嗎', () => '好刺眼……'],
    fog: [() => '霧好濃，對面大樓都看不到了', () => '今天好像在雲裡上班'],
  };
  let nextChat = 0;
  function lineFor(d) {
    const n = nature(d), T0 = W.tempC, opts = [];
    if (W.typhoon) opts.push(...LINES.typhoon, ...LINES.typhoon);
    else if (W.cond === 'heavy') opts.push(...LINES.heavy, ...(n.rain === 'love' ? LINES.rainLove : LINES.rainHate));
    else if (W.cond === 'rain') opts.push(...(n.rain === 'love' ? LINES.rainLove : n.rain === 'hate' ? LINES.rainHate : LINES.rainMeh));
    else if (W.cond === 'cloudy') opts.push(...LINES.cloudy);
    else if (W.cond === 'fog') opts.push(...LINES.fog);
    else if (W.cond === 'clear' || W.cond === 'partly') { if (n.sun === 'love') opts.push(...LINES.sunLove); if (n.sun === 'hate' && (ENV.night || 0) < 0.5) opts.push(...LINES.sunHate); }
    if (T0 != null) { if (T0 <= n.coldAt) opts.push(...LINES.cold, ...LINES.cold); else if (T0 >= n.hotAt) opts.push(...LINES.hot, ...LINES.hot); else if (Math.random() < 0.3) opts.push(...LINES.comfy); }
    return opts.length ? pickL(opts)() : null;
  }
  function weatherDolls(dt, t) {
    if (typeof dolls === 'undefined' || !dolls.length) return;
    // 衣著：冷了圍圍巾、熱了手拿小扇子（每人依自己的體質）
    dolls.forEach(d => {
      const n = nature(d), cold = W.tempC != null && W.tempC <= n.coldAt, hot = W.tempC != null && W.tempC >= n.hotAt;
      if (cold && !d.scarf && d.torso) {
        const col = [0xb5483e, 0x3f5a7a, 0xd9a441, 0x6b4a6e, 0x4f7a5a][Math.floor(hash(d.role.id + ':scarf') * 5)];
        const m = new THREE.MeshStandardMaterial({ color: col, roughness: 0.95 }), s = new THREE.Group();
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.075, 10, 24), m); ring.rotation.x = Math.PI / 2; s.add(ring);
        const tail = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.32, 0.05), m); tail.position.set(0.12, -0.15, 0.27); tail.rotation.z = 0.15; s.add(tail);
        s.position.y = 0.47; d.torso.add(s); d.scarf = s;
      }
      if (d.scarf) d.scarf.visible = cold;
      if (hot && !d.fan && d.head) {
        const f = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: 0xf2e6c8, roughness: 0.8, side: THREE.DoubleSide });
        const blade = new THREE.Mesh(new THREE.CircleGeometry(0.16, 16, 0, Math.PI), m); f.add(blade);
        const h = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.18, 6), new THREE.MeshStandardMaterial({ color: 0x8a6a3e })); h.position.y = -0.09; f.add(h);
        f.position.set(0.5, -0.2, 0.25); d.head.add(f); d.fan = f;
      }
      if (d.fan) { d.fan.visible = hot; if (hot) d.fan.rotation.z = Math.sin(t * 9 + hash(d.role.id) * 6) * 0.45; }
    });
    // 講話：天氣剛變時很快有人開口，平常每 40～90 秒一句
    if (W.chatterSoon) { nextChat = Math.min(nextChat, t + 3); W.chatterSoon = false; }
    if (t < nextChat) return;
    nextChat = t + 40 + Math.random() * 50;
    const free = dolls.filter(d => typeof isFree === 'function' ? isFree(d) : !d.hidden);
    if (!free.length) return;
    const d = pickL(free), line = lineFor(d);
    if (line && typeof speak === 'function') { speak(d, line); (W.said = W.said || []).push(d.role.name + '：' + line); if (W.said.length > 20) W.said.shift(); }
  }
})();
