(function (Y) {
  'use strict';
  const { T, PI, V } = Y,
    $ = (id) => document.getElementById(id),
    root = $('room'),
    cv = $('view'),
    sheetEl = $('owSheet'),
    params = new URLSearchParams(location.search);
  const coarse = matchMedia('(pointer:coarse)').matches,
    mobile = coarse || innerWidth < 720,
    reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const camera = new T.PerspectiveCamera(49, 1, 0.05, 108),
    renderer = new T.WebGLRenderer({ canvas: cv, antialias: !mobile, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.type = mobile ? T.PCFShadowMap : T.PCFSoftShadowMap;
  const clamp = (a, b, c) => Math.min(c, Math.max(a, b)),
    keys = new Set(),
    pointers = new Map();
  let s,
    mode = 'walk',
    at = 0,
    yaw = 0,
    pitch = 0.35,
    zoom = 1,
    intro = true,
    joy = [0, 0],
    hold = 0,
    door = 0,
    clock = 0,
    then = 0;
  let toastTimer,
    near = -1,
    ratio = Math.min(devicePixelRatio, mobile ? 1.35 : 1.6),
    frames = [],
    lastSwap = 0;
  const safe = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
  const read = (k, d) => {
    try {
      return JSON.parse(localStorage.getItem(k)) || d;
    } catch {
      return d;
    }
  };
  Y.checks = () => {
    const a = read('yuyuRoomVisits', []);
    return Array.isArray(a) ? a : [];
  };
  function save(k, v) {
    try {
      const str = JSON.stringify(v);
      localStorage.setItem(k, str);
      if (localStorage.getItem(k) === str) return true;
    } catch {}
    toast('此瀏覽器無法保存紀錄');
    return false;
  }
  function toast(a, b = '') {
    clearTimeout(toastTimer);
    $('toast').textContent = [a, b].filter(Boolean).join('　');
    toastTimer = setTimeout(() => ($('toast').textContent = ''), 2800);
  }
  function stop() {
    keys.clear();
    joy = [0, 0];
    pointers.clear();
    $('stick').style.display = 'none';
  }
  function closeSheet() {
    sheetEl.hidden = $('shade').hidden = true;
    sheetEl.className = '';
    sheetEl.replaceChildren();
    root.focus({ preventScroll: true });
    stop();
  }
  function button(host, text, action, sub) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = text;
    if (sub) {
      const e = document.createElement('small');
      e.textContent = sub;
      b.append(e);
    }
    b.onclick = () => {
      action();
      s.refresh();
    };
    host.append(b);
    return b;
  }
  function sheet(title, options = [], html = '', kind = '') {
    stop();
    sheetEl.hidden = $('shade').hidden = false;
    sheetEl.className = kind + ' on';
    sheetEl.innerHTML =
      '<header><b>' +
      safe(title) +
      '</b><button aria-label="關閉">✕</button></header><section>' +
      html +
      '</section><div class="buttons grid"></div>';
    if (kind === 'nw' && NEWSWALL.S.wall) {
      const preview = document.createElement('canvas');
      preview.width = 1024;
      preview.height = 384;
      preview.className = 'feedView';
      sheetEl.querySelector('section').prepend(preview);
      preview.getContext('2d').drawImage(NEWSWALL.S.wall.tex.image, 0, 0, 1024, 384);
    }
    // Show the current venue in both the outdoor and indoor versions of a shared tool.
    const heading = sheetEl.querySelector('header b');
    if (['ais', 'ops', 'nw'].includes(kind) && /^(?:[1-9]F) /.test(title)) {
      heading.textContent = (s.out ? Y.title(s.id) : s.id) + ' · ' + title.replace(/^[1-9]F /, '');
    }
    const close = sheetEl.querySelector('header button');
    close.onclick = closeSheet;
    close.focus({ preventScroll: true });
    const buttons = sheetEl.querySelector('.buttons');
    for (const opt of options) button(buttons, opt.label, opt.fn, opt.sub);
    sheetEl.scrollTop = 0;
    return sheetEl;
  }
  $('shade').onclick = closeSheet;
  function areaLabel(id) {
    return (YUYU_ZONING.floors.includes(id) ? id + '  ' : '') + Y.title(id);
  }
  function zoneMenu() {
    const el = sheet(
      '園區與樓層',
      [],
      '<h4>園區散步</h4><div class="grid" id="parks"></div><h4>主樓電梯</h4><div class="grid" id="lift"></div>',
    );
    Y.order.forEach((id, i) => {
      const b = button($(i < 6 ? 'parks' : 'lift'), Y.title(id), () => enter(id));
      b.insertAdjacentHTML('afterbegin', '<b>' + (i < 6 ? '0' + (i + 1) : id) + '</b> ');
      b.setAttribute('aria-current', s.id === id);
      b.dataset.area = id;
    });
    button(el.querySelector('.buttons'), '查看本站工作', stationMenu);
    button(el.querySelector('.buttons'), '操作說明', help);
  }
  function stationMenu() {
    const el = sheet(
      areaLabel(s.id),
      [],
      '<h4>選擇工作站</h4><div id="stations" class="grid"></div><h4>本區同事</h4><div id="crewGrid" class="grid"></div>',
    );
    s.stops = Y.getStops(s.id);
    s.stops.forEach(
      ([k, title], j) =>
        (button($('stations'), title, () => {
          choose(j);
          interact();
        }).dataset.station = k),
    );
    for (const a of s.actors) button($('crewGrid'), a.role?.name || a.id, () => talk(a), a.role?.post);
    button(el.querySelector('.buttons'), '切換區域', zoneMenu);
  }
  function help() {
    const foot = window.ROOM_OFFLINE
      ? ''
      : '<p><a href="office3d.html?classic=1">全園連續漫遊與百人模擬 ↗</a>　<a href="index.html">看板 ↗</a></p>';
    sheet(
      '漫遊操作',
      [
        { label: '工作站與同事', fn: stationMenu },
        { label: '樓層與園區', fn: zoneMenu },
        { label: '重設鏡頭', fn: home },
        { label: '量化證據桌', fn: () => go('3F', 'quant') },
      ],
      '<p>左上角可切換 18 區。點角色與設備，或用下方左右鍵選站，再按中間按鈕操作。</p><p>電腦使用 WASD／方向鍵移動，Shift 加速，拖曳看四周，滾輪縮放。E 操作、M 選區、R 回入口、Esc 關閉。</p><p>手機左半拖曳移動，右半拖曳轉向，雙指縮放。剖面顯示本區斜俯視，鳥瞰看整區。點漫遊即可回到原地。</p><p>工作與會議採本機規則模擬。資料保留在此瀏覽器，沒有對外派單或交易。</p>' +
        foot,
    );
  }
  const dialogue = {
    eat: ['今日例餐先出哪一份？', '我把點餐紀錄交給熱廚。'],
    cook: ['盛盤前再核對餐點。', '好，我看今天的食堂紀錄。'],
    talk: ['這輪有幾筆證據？', '先看證據桌，再把待核項帶進四方會議。'],
    read: ['有對應的原集嗎？', '館內有原集登記卡和研究本，可以按集查找。'],
    monitor: ['目前畫面是哪個時間點？', '看螢幕上的資料日期。研究快照不代表即時狀況。'],
    repair: ['這台查到哪裡了？', '先目視確認接點，再留下巡查紀錄。異常要交給值班人員。'],
    edit: ['草稿可以改嗎？', '可以，改動配色和構圖，再存一版。'],
    run: ['今天練了嗎？', '健身房的訓練帳本可以查看近七天的紀錄。'],
    draw: ['今天要畫哪一張？', '從色票挑一組，換一個構圖試試。'],
    present: ['下一步呢？', '打開工作台，按資料逐項核對。'],
  };
  function talk(a) {
    const r = a.role || {},
      lines = dialogue[a.job] || ['有什麼工作需要協助？', '先到派工台看期限與交接內容。'];
    sheet(
      r.name || a.id,
      [
        { label: '接著做工作', fn: interact },
        { label: '看其他同事', fn: stationMenu },
      ],
      '<h4>' +
        safe(r.post) +
        '</h4><p>大掌錨　' +
        lines[0] +
        '</p><p class="detail">' +
        lines[1] +
        '</p><small>本區有 ' +
        s.actors.length +
        ' 位同事，派工台共 ' +
        STUDIO_OPS.S.state.inbox.length +
        ' 筆收件。</small>',
    );
  }
  function macro() {
    const [name, dec, sep] = Y.sep[s.fed || 0];
    const tab = dec
      .map(
        (v, j) =>
          '<tr><td>' +
          (j === 4 ? '長期' : 2024 + j) +
          '</td><td>' +
          sep[j].toFixed(1) +
          '%</td><td>' +
          v.toFixed(1) +
          '%</td><td>' +
          (v - sep[j] > 0 ? '+' : '') +
          (v - sep[j]).toFixed(1) +
          '</td></tr>',
      )
      .join('');
    const el = sheet(
      '總經簡報牆',
      Y.sep.map(([label], i) => ({
        label,
        fn: () => {
          s.fed = i;
          s.refresh();
          macro();
        },
      })),
      '<h4>聯準會歷史預測中位數　/　' +
        name +
        '</h4><canvas class="feedView" width="768" height="528"></canvas><table><tr><th>年份</th><th>9 月</th><th>12 月</th><th>差距・百分點</th></tr>' +
        tab +
        '</table><p><a target="_blank" rel="noopener" href="' +
        Y.fedURL +
        '">2024-12-18 聯準會 SEP 表 1 ↗</a></p><small>同一年份比較 2024 年 9 月及 12 月兩輪預測。數字是歷史預測，實際結果需另查。</small>',
    );
    const img = s.macro;
    if (img) el.querySelector('canvas').getContext('2d').drawImage(img, 0, 0);
  }
  function books() {
    const b = __LIBRARY__.books.filter((b) => ['AI 伺服器 1–14 集', 'AI 伺服器 1–14 集研究'].includes(b.title));
    sheet(
      '伺服器原集與研究',
      b.map((v) => ({
        label: v.title,
        sub: v.layer === 'original' ? '鎖定原集登記卡，原檔未入庫' : '研究整理',
        fn: () => {
          closeSheet();
          YUYU_LIBRARY.openBook(v.id);
        },
      })),
      '<p>原集只提供登記卡，另可對照工作室整理的研究本。</p>',
    );
  }
  function inspect() {
    const data = Y.checks().filter((a) => a.area === s.id);
    const el = sheet(
      s.stops[at][1],
      [
        {
          label: '保存巡檢紀錄',
          fn: () => {
            const val = el.querySelector('select').value,
              note = el.querySelector('input').value.trim();
            if (!note) return toast('請填入本次觀察');
            if (
              save(
                'yuyuRoomVisits',
                [...Y.checks(), { area: s.id, ts: new Date().toLocaleString('zh-TW'), val, note }].slice(-200),
              )
            )
              inspect();
          },
        },
        {
          label: '交給秘書',
          fn: () => {
            const m = el.querySelector('input').value.trim();
            STUDIO_OPS.open('secretary');
            $('opsIn').value = areaLabel(s.id) + ' ' + (m || data.at(-1)?.note || '待確認');
          },
        },
      ],
      '<p>檢視本區設備後留下觀察。紀錄只存本機。</p><div class="row"><select aria-label="狀況"><option>待確認</option><option>已巡查</option><option>異常</option></select><input type="text" placeholder="觀察或異常位置" maxlength="160"></div>' +
        data
          .slice(-6)
          .reverse()
          .map((v) => '<p>' + safe(v.val + ' · ' + v.note) + '<small>' + safe(v.ts) + '</small></p>')
          .join(''),
      'ops',
    );
  }
  function gym() {
    const l = read('yuyuGymLedger', { days: {} }),
      sum = GYM_CORE.weekSummary(l, Date.now(), __GYM_CONFIG__);
    sheet(
      '7F 近七天的訓練',
      ['treadmill', 'curl', 'mat'].map((k) => ({
        label: GYM_CORE.TYPES[k].name + ' 登記一組',
        fn: () => {
          const result = GYM_CORE.settle(l, k, Date.now(), __GYM_CONFIG__);
          if (result.applied && !save('yuyuGymLedger', result.ledger)) return;
          toast(result.applied ? '已登記' : '今日已登記過');
          gym();
        },
      })),
      '<p>有氧等效 ' +
        sum.aerobic +
        ' 分鐘，肌力 ' +
        sum.strengthDays +
        ' 天，伸展 ' +
        sum.mobility +
        ' 分鐘。</p><small>每項每天只計一次，與全園版共用本機帳本。</small>',
    );
  }
  function go(id, key, cb) {
    if (s.id !== id) enter(id);
    choose(
      Math.max(
        0,
        s.stops.findIndex((d) => d[0] === key),
      ),
    );
    if (cb) cb();
    else interact();
  }
  function goTo(fi, x, z, h, cb) {
    const Z = YUYU_ZONING;
    const list = [
      Z.aiServer.hub,
      ...Z.aiServer.stations,
      ...Z.power.stations,
      ...Z.aiServer.work,
      ...Z.ops.venues,
      ...Z.districtVenues,
    ];
    const v = list.find((q) => q.stand && q.stand.x === x && q.stand.z === z);
    const area = v?.district || v?.floor || Z.floors[fi] || '1F';
    const key = v?.ep ? 'ep' + v.ep : v === Z.aiServer.hub ? 'hub' : v?.district === 'power' ? 'p-' + v.id : v?.id;
    go(area, key, cb);
  }
  function interact() {
    const key = s.stops[at][0];
    if (key === 'door') {
      hold = 6;
      closeSheet();
      toast('正門開啟', '沿地毯走出即可到金融街');
      return;
    }
    if (key === 'macro') return macro();
    if (key === 'books') return books();
    if (key === 'check') return inspect();
    if (key === 'gym' || key === 'ledger') return gym();
    if (key === 'gallery') {
      const works = STUDIO_OPS.S.state.creations;
      const el = sheet(
        '作品展示牆',
        [{ label: '回到創作台', fn: () => STUDIO_OPS.open('create') }],
        '<p>已保存 ' + works.length + ' 件作品。' + (works.length ? '' : '先到創作台編排主題與配色。') + '</p>',
        'ops',
      );
      for (const w of works.slice(-12).reverse()) {
        const c = document.createElement('canvas');
        c.width = c.height = 512;
        STUDIO_OPS.renderArt(c.getContext('2d'), STUDIO_OPS_CORE.compose(w), 512, 512);
        el.querySelector('section').appendChild(c);
      }
      return;
    }
    if (key === 'create') return STUDIO_OPS.open('create');
    if (key === 'scan') return NEWSWALL.open();
    if (key.startsWith('life-')) return STUDIO_OPS.open('district-' + key);
    if (key === 'gov' || key === 'secretary') return STUDIO_OPS.open(key);
    if (key.startsWith('ep') && s.id !== 'ai') return go('ai', key);
    AI_SERVER.open(key);
  }
  window.__office = {
    FLOORS: YUYU_ZONING.floors.map((tag) => ({
      tag,
      rooms: ['3F', '4F'].includes(tag)
        ? [{ id: tag === '4F' ? 'quality' : 'archive', cx: 0, cz: 0, name: areaLabel(tag) }]
        : [],
    })),
  };
  window.OPENWORLD = { active: true, goTo, toast, sheet, closeSheet, interact, goDistrict: enter };
  function choose(i) {
    closeSheet();
    at = (i + s.stops.length) % s.stops.length;
    const key = s.stops[at][0];
    const modelKey = key === 'hub' ? 'ep1' : key;
    if (s.model && modelKey !== s.model.key) {
      const site = s.model.site;
      site.traverse((o) => {
        if (o.isInstancedMesh) o.dispose();
        o.geometry?.dispose();
        for (const m of [].concat(o.material || [])) {
          m.map?.dispose();
          m.dispose();
        }
      });
      site.clear();
      AI_SERVER.mountModel(modelKey, site);
      s.model.key = modelKey;
      if (modelKey === 'ep1') AI_SERVER.S.explode = AI_SERVER.S.explodeGoal = 0.62;
      renderer.shadowMap.needsUpdate = true;
    }
    updateBar();
  }
  function updateBar() {
    s.stops = Y.getStops(s.id);
    $('act').textContent = s.stops[at][1];
    $('act').dataset.key = s.stops[at][0];
    $('location').textContent = areaLabel(s.id);
    for (const b of document.querySelectorAll('#modes button'))
      b.setAttribute('aria-pressed', mode === b.dataset.mode);
  }
  function setMode(k) {
    mode = k;
    stop();
    closeSheet();
    zoom = 1;
    updateBar();
    position();
  }
  function home() {
    closeSheet();
    intro = true;
    yaw = 0;
    pitch = 0.36;
    hold = door = 0;
    near = -1;
    s.player.g.position.set(0, 0, 3.29);
    s.player.g.rotation.y = PI;
    setMode('walk');
  }
  function enter(id) {
    if (!Y.order.includes(id)) id = '1F';
    stop();
    if (s) {
      NEWSWALL.S.playing = false;
      s.dispose();
      renderer.renderLists.dispose();
    }
    const stage = new T.Scene();
    s = Y.build(id, stage, mobile);
    at = 0;
    frames = [];
    lastSwap = performance.now();
    renderer.shadowMap.needsUpdate = true;
    if (id === 'ai') {
      AI_SERVER.S.explode = AI_SERVER.S.explodeGoal = 0.62;
    }
    if (s.id === 'finance' || s.id === '3F') {
      if (NEWSWALL.S.st.presetId === 'demo' && !NEWSWALL.S.st.custom) {
        const hist = TRADING_ROOM.taiexHist.filter((v) => Number.isFinite(v.ma5));
        NEWSWALL.S.st.custom = {
          title: '台股收盤與五日均線',
          demo: false,
          source: '館內交易室快照 ' + TRADING_ROOM.date,
          unit: '點',
          labels: hist.map((b) => b.d),
          red: { name: '收盤', values: hist.map((b) => b.c) },
          blue: { name: 'MA5', values: hist.map((b) => b.ma5) },
        };
        NEWSWALL.S.st.presetId = 'custom';
        NEWSWALL.S.st.pos = hist.length - 1;
      }
      NEWSWALL.drawWall(true);
    }
    home();
    if ($('toast')) $('toast').textContent = '';
    const u = new URL(location.href);
    u.searchParams.set('area', id);
    try {
      history.replaceState({}, '', u);
    } catch {}
    update(0);
    render();
  }
  function resize() {
    camera.aspect = innerWidth / innerHeight;
    renderer.setPixelRatio(ratio);
    renderer.setSize(innerWidth, innerHeight, false);
    if (s) position();
  }
  function free(x, z) {
    if (Math.abs(x) > 7.37 || z > 4.748 || z < (s.doors && Math.abs(x) < 1.12 && door > 0.76 ? -5.33 : -4.21))
      return false;
    return !s.rects.some(([l, r, a, b]) => x > l - 0.235 && x < r + 0.235 && z > a - 0.235 && z < b + 0.235);
  }
  function update(dt) {
    const p = s.player.g.position;
    let dx =
      joy[0] +
      Number(keys.has('KeyD') || keys.has('ArrowRight')) -
      Number(keys.has('KeyA') || keys.has('ArrowLeft'));
    let dz =
      joy[1] + Number(keys.has('KeyS') || keys.has('ArrowDown')) - Number(keys.has('KeyW') || keys.has('ArrowUp'));
    const mag = Math.hypot(dx, dz),
      moving = mode === 'walk' && mag > 0.09 && sheetEl.hidden;
    let speed = 0;
    if (moving) {
      intro = false;
      const step = ((keys.has('ShiftLeft') ? 6.3 : 3.95) * dt) / Math.max(1, mag);
      const x = (dx * Math.cos(yaw) + dz * Math.sin(yaw)) * step,
        z = (dz * Math.cos(yaw) - dx * Math.sin(yaw)) * step;
      const n = Math.max(1, Math.ceil(Math.hypot(x, z) / 0.097));
      const px = p.x,
        pz = p.z;
      for (let k = 0; k < n; k++) {
        if (free(p.x + x / n, p.z)) p.x += x / n;
        if (free(p.x, p.z + z / n)) p.z += z / n;
      }
      speed = Math.min(1, Math.hypot(px - p.x, pz - p.z) / (dt * 3.3 || 1));
      const turn = Math.atan2(x, z) - s.player.g.rotation.y;
      s.player.g.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-dt * 18));
      let distance = 1.85,
        q = -1;
      s.points.forEach(([u, v], i) => {
        const h = Math.hypot(p.x - u, p.z - v);
        if (h < distance) {
          distance = h;
          q = i;
        }
      });
      if (q !== near && q >= 0 && !(s.model && at > 0)) {
        at = q;
        updateBar();
      }
      near = q;
    }
    if (s.doors) {
      hold -= dt;
      door = clamp(door + dt * (hold > 0 || (Math.abs(p.x) < 1.75 && p.z < -2.59) ? 3.96 : -3.5), 0, 1);
      s.doors.forEach((o, i) => (o.position.x = (i ? 1 : -1) * (0.737 + door * 1.48)));
      if (p.z < -5.01) {
        enter('finance');
        toast('已步出大廳', '金融街');
        return;
      }
    }
    clock += dt;
    s.player.pose(clock, speed);
    for (const a of s.actors) a.pose(reduce ? 0 : clock);
    for (const fn of s.updates) fn(reduce ? 0 : clock);
    OFFICE_REALISM.tick(clock, dt, 0);
    const preview = sheetEl.classList.contains('nw') ? sheetEl.querySelector('canvas.feedView') : null;
    if (preview && NEWSWALL.S.wall && preview.dataset.time !== String(NEWSWALL.S.lastDraw?.at)) {
      preview.getContext('2d').drawImage(NEWSWALL.S.wall.tex.image, 0, 0, 1024, 384);
      preview.dataset.time = NEWSWALL.S.lastDraw?.at;
    }
    position();
    s.sync();
  }
  function position() {
    const p = s.player.g.position,
      portrait = camera.aspect < 0.82;
    camera.far = mode === 'walk' ? 108 : 280;
    s.scene.fog.density = mode === 'walk' ? 0.021 : 0.003;
    s.scene.background.set(mode === 'walk' && !['B1', 'B2'].includes(s.id) ? 0xffe2b3 : 0x34494e);
    for (const o of s.scene.children)
      if (o.userData.layer === 'city' || o.userData.layer === 'ceiling') o.visible = mode === 'walk';
    camera.fov = mode === 'walk' ? (portrait ? 61 : 48) : 44;
    const target = V(0, 1.08, -1.03);
    if (s.approach) s.approach.visible = mode === 'walk';
    s.player.g.visible = true;
    if (mode === 'walk') {
      if (intro) {
        camera.position.set(2.65, 4.32, 8.97);
        if (portrait) {
          const left = ['2F', '7F', 'B1', '4F', '3F', 'RF', '8F', 'create', '5F'].includes(s.id);
          const center = ['power', 'ai', 'finance'].includes(s.id);
          const side = left ? -1 : 1;
          if (s.id === '1F') {
            camera.position.set(2.81, 4.12, 8.55);
            target.set(-1.453, 1.14, -1.37);
          } else if (center) {
            camera.position.set(2.1, 5.32, 10.68);
            target.set(0, 1.31, -1.21);
          } else {
            camera.position.set(-side * 1.94, 4.17, 7.35);
            target.set(side * 2.782, 1.16, -0.643);
          }
        }
      } else {
        const radius = 5.3 * zoom;
        const v = V(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
        target.copy(p);
        target.y = 1.35;
        let d = radius;
        for (let i = 0.14; i < radius; i += 0.074) {
          const x = p.x + v.x * i,
            z = p.z + v.z * i,
            h = 1.35 + v.y * i;
          if (
            Math.abs(x) > 7.8 ||
            z < -4.283 ||
            s.rects.some(
              ([a, b, c, f, y]) => x > a - 0.18 && x < b + 0.18 && z > c - 0.18 && z < f + 0.18 && h < y + 0.22,
            )
          ) {
            d = Math.max(0.08, i - 0.128);
            break;
          }
        }
        if (d < 1.56) {
          s.player.g.visible = false;
          target.y = 1.59;
        }
        camera.position.copy(target).addScaledVector(v, d);
        target.x -= Math.sin(yaw) * 1.5;
        target.z -= Math.cos(yaw) * 1.5;
        target.y -= d < 1.56 ? 0.36 : 0.26;
      }
    } else {
      target.set(0, portrait && mode === 'cut' ? 1.53 : 0.61, 0);
      const d =
        Math.max(
          portrait ? 25.6 : mode === 'cut' ? 21.15 : 19.95,
          (portrait ? (mode === 'cut' ? 19.5 : 16.75) : 26.5) / camera.aspect,
        ) * zoom;
      const a = mode === 'cut' ? (portrait ? 0.91 : 0.681) : 1.486,
        b = (mode === 'cut' ? (portrait ? -0.1 : -0.27) : 0) + (portrait ? PI / 2 : 0);
      camera.position
        .copy(target)
        .addScaledVector(V(Math.sin(b) * Math.cos(a), Math.sin(a), Math.cos(b) * Math.cos(a)), d);
    }
    camera.lookAt(target);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }
  function render() {
    renderer.render(s.scene, camera);
  }
  function loop(time) {
    requestAnimationFrame(loop);
    if (document.hidden) return;
    const ms = time - then;
    if (ms < (mobile ? 29 : 14)) return;
    then = time;
    if (time - lastSwap > 900 && ms < 2000) {
      frames.push(ms);
      if (frames.length > 120) frames.shift();
      if (frames.length >= 26 && frames.slice(-26).reduce((a, v) => a + v, 0) > 26 * 51 && ratio > 0.8) {
        ratio = Math.max(0.8, ratio - 0.2);
        frames = [];
        resize();
      }
    }
    update(Math.min(ms * 0.001, 0.105));
    render();
  }
  function pick(e) {
    const W = innerWidth,
      H = innerHeight;
    let best = Infinity,
      action = null;
    const test = (v, r, fn) => {
      v.project(camera);
      if (v.z < 0 || v.z > 1) return;
      const d = Math.hypot((v.x + 1) * W * 0.5 - e.clientX, (1 - v.y) * H * 0.5 - e.clientY);
      if (d < r && d < best) {
        best = d;
        action = fn;
      }
    };
    for (const a of s.actors)
      test(a.g.localToWorld(V(0, a.sit ? 1.08 : 1.32, 0)), mobile ? 26 : 37, () => talk(a));
    if (!action)
      s.points.forEach(([x, z], i) => {
        if (s.id === 'ai' && i > 0 && i !== Math.max(1, at)) return;
        test(V(x, z < -3.44 ? 2.23 : 1.1, z), mobile ? 57 : 85, () => {
          choose(i);
          interact();
        });
      });
    action?.();
  }
  const span = () => {
    const [a, b] = [...pointers.values()];
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
  };
  cv.onpointerdown = (e) => {
    cv.setPointerCapture(e.pointerId);
    const left = e.pointerType === 'touch' && e.clientX < innerWidth / 2;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, left, moved: false });
    if (pointers.size > 1) {
      for (const p of pointers.values()) p.moved = true;
      joy = [0, 0];
    }
  };
  cv.onpointermove = (e) => {
    const a = pointers.get(e.pointerId);
    if (!a) return;
    const old = span(),
      dx = e.clientX - a.x,
      dy = e.clientY - a.y;
    a.x = e.clientX;
    a.y = e.clientY;
    if (old > 0) {
      zoom = clamp((zoom * old) / (span() || old), 0.54, 1.65);
      intro = false;
      return;
    }
    if (!a.moved && Math.hypot(a.x - a.sx, a.y - a.sy) < 5) return;
    a.moved = true;
    if (a.left) {
      let x = a.x - a.sx,
        y = a.y - a.sy;
      const r = Math.max(Math.hypot(x, y), 39);
      joy = [x / r, y / r];
      const stick = $('stick');
      Object.assign(stick.style, { display: 'block', left: a.sx - 45 + 'px', top: a.sy - 45 + 'px' });
      stick.firstElementChild.style.transform = 'translate(' + joy[0] * 29 + 'px,' + joy[1] * 29 + 'px)';
    } else if (mode === 'walk') {
      intro = false;
      yaw -= dx * 0.006;
      pitch = clamp(pitch + dy * 0.004, 0.08, 0.91);
    }
  };
  cv.onpointercancel = cv.onpointerup = (e) => {
    const p = pointers.get(e.pointerId);
    pointers.delete(e.pointerId);
    joy = [0, 0];
    $('stick').style.display = 'none';
    if (p && !p.moved && e.type === 'pointerup') pick(e);
  };
  cv.onwheel = (e) => {
    zoom = clamp(zoom * Math.exp(0.001 * e.deltaY), 0.54, 1.68);
    intro = false;
    e.preventDefault();
  };
  window.addEventListener('keydown', (e) => {
    if (document.querySelector('.lib-book')) return;
    if (e.code === 'Escape') {
      closeSheet();
      return;
    }
    if (!sheetEl.hidden || e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.code.startsWith('Arrow')) e.preventDefault();
    keys.add(e.code);
    if (e.repeat) return;
    ({
      KeyM: zoneMenu,
      KeyE: interact,
      KeyR: home,
      KeyV: () => setMode(mode === 'walk' ? 'bird' : 'walk'),
      KeyQ: stationMenu,
    })[e.code]?.();
  });
  window.addEventListener('keyup', (e) => keys.delete(e.code));
  window.addEventListener('blur', stop);
  document.addEventListener('visibilitychange', stop);
  window.addEventListener('resize', resize);
  $('place').onclick = zoneMenu;
  $('help').onclick = help;
  $('reset').onclick = home;
  $('act').onclick = interact;
  $('prev').onclick = () => choose(at - 1);
  $('next').onclick = () => choose(at + 1);
  for (const b of document.querySelectorAll('#modes button')) b.onclick = () => setMode(b.dataset.mode);
  cv.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    stop();
    toast('圖形裝置暫停，等待恢復');
  });
  cv.addEventListener('webglcontextrestored', () => {
    renderer.shadowMap.needsUpdate = true;
    home();
  });
  Y.enter = enter;
  Y.info = () => ({
    id: s.id,
    mode,
    areas: s.scene.children.filter((o) => o.name.startsWith('workroom-')).length,
    models: s.model?.key,
    actors: s.actors.length,
    crew: s.actors.map((a) => [a.role?.name || a.id, a.job, a.sit]),
    seated: s.actors.filter((a) => a.sit).length,
    open: door,
    pos: s.player.g.position.toArray(),
    camera: camera.position.toArray(),
    calls: renderer.info.render.calls,
    tris: renderer.info.render.triangles,
    textures: renderer.info.memory.textures,
    meshes: renderer.info.memory.geometries,
    frames: frames.slice(),
    ratio,
    station: s.stops[at][0],
    hands: s.actors.map((a) => a.arms[1].hand.position.toArray()),
  });
  resize();
  enter(params.get('area') || '1F');
  if (params.has('view')) setMode('bird');
  requestAnimationFrame(loop);
})(Yard);
