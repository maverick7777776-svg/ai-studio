/* One compact, walkable section per approved district/floor. IDs and actions
   resolve back to the zoning records, not a second set of saved jobs. */
(function (Y) {
  const { PI, T, ink, paper, mint, brass, iron, walnut } = Y;
  const zones = YUYU_ZONING,
    order = ['finance', 'power', 'ai', 'gov', 'create', 'life', ...zones.floors.slice().reverse()];
  const level = {
    RF: ['屋頂花園', '光電巡查', '花園休息', '露台會談'],
    '9F': ['廚房餐廳', '熱廚點餐', '備料紀錄', '食堂會談'],
    '8F': ['靜修書房', '決策紀錄', '書房閱讀', '訪談紀要'],
    '7F': ['健身房', '跑步機', '體能紀錄', '訓練計畫'],
    '6F': ['共享辦公', '專案看板', '接收交辦', '咖啡休息'],
    '5F': ['製作影棚', '製作海報', '剪輯作品', '錄音檢查'],
    '4F': ['開發實驗室', '設備測試', '驗證品管', '開發派工'],
    '3F': ['研究圖書館', '讀研究書', '量化證據桌', '數據播報牆'],
    '2F': ['學習會議室', '四方會議', '實作教材', '課後派工'],
    '1F': ['接待大廳', '秘書派工', '作品展覽', '玻璃正門'],
    B1: ['停車與物流', '物流收件', '停車巡檢', '備品交接'],
    B2: ['機電控制室', '泵浦巡檢', '水冷研究', '機電派工'],
  };
  const routes = {
    RF: 'check life-rest meet',
    '9F': 'life-food check meet',
    '8F': 'gov books meet',
    '7F': 'gym ledger secretary',
    '6F': 'gov secretary life-rest',
    '5F': 'create gallery check',
    '4F': 'check gov secretary',
    '3F': 'books quant scan',
    '2F': 'meet books secretary',
    '1F': 'secretary gallery door',
    B1: 'secretary check secretary',
    B2: 'check ep9 secretary',
  };
  Y.order = order;
  Y.title = (id) => level[id]?.[0] || YUYU_DISTRICTS.DISTRICTS.find((d) => d.id === id)?.name;
  Y.getStops = (id) => {
    if (level[id]) return routes[id].split(' ').map((key, i) => [key, level[id][i + 1]]);
    if (id === 'ai')
      return [
        ['hub', '伺服器總台'],
        ...zones.aiServer.stations.map((b) => [
          'ep' + b.ep,
          '第 ' + b.ep + ' 集 · ' + (AI_SERVER.plan.find((v) => v.ep === b.ep)?.title || '研究卡'),
        ]),
      ];
    if (id === 'power') return zones.power.stations.map((v) => ['p-' + v.id, v.topic]);
    return zones.districtVenues.filter((d) => d.district === id).map((v) => [v.id, v.name]);
  };
  const palettes = {
    finance: [0x124c50, '#a79e90', 'chart', 'market'],
    power: [0x9a4e23, '#bea88a', 'power', 'facility'],
    ai: [0x16465e, '#91a4a9', 'ai', 'data'],
    gov: [0x294563, '#9899a3', 'ops', 'meet'],
    create: [0x98483c, '#c39467', 'art', 'art2'],
    life: [0xa74b2f, '#c79968', 'food', 'life'],
    RF: [0x276054, '#c49263', 'facility', 'life'],
    '9F': [0x0d695e, '#d8bb96', 'food', 'life'],
    '8F': [0x2d5244, '#975b3d', 'meet', 'books'],
    '7F': [0xb05031, '#818c90', 'gym', 'life'],
    '6F': [0x286a70, '#b17f56', 'ops', 'board'],
    '5F': [0x673757, '#886453', 'art', 'art2'],
    '4F': [0x25516a, '#9fadb2', 'data', 'ai'],
    '3F': [0x315d54, '#b48052', 'chart', 'books'],
    '2F': [0x356c62, '#c09667', 'meet', 'ai'],
    '1F': [0x155652, '#d2bea6', 'board', 'ops'],
    B1: [0x9c4923, '#8d999a', 'stock', 'board'],
    B2: [0x1e5c67, '#899399', 'facility', 'power'],
  };
  const sides = [-1, 1];
  function shell(s) {
    const {
      id,
      root: g,
      box,
      ball,
      cyl,
      rod,
      part,
      group,
      live,
      grain,
      label,
      rect,
      plant,
      tree,
      rand,
      light,
      screen,
      accent,
      out,
    } = s;
    const plantRoom = id === 'B1' || id === 'B2',
      roof = id === 'RF',
      exterior = out || roof;
    const tile = plantRoom || ['finance', 'gov', 'ai', 'power', '1F', '4F', '9F', '7F'].includes(id);
    box(g, 0, -0.186, 0, 16.8, 0.365, 10.8, ink);
    grain(g, 0, 0.002, 0, 16.78, 10.78, palettes[id][1], tile ? 'tile' : 'wood');
    for (const a of sides) {
      box(g, a * 8.28, 0.016, 0, 0.115, 0.03, 10.5, brass);
      box(g, 0, -0.094, a * 5.398, 16.75, 0.044, 0.031, brass);
    }
    if (!plantRoom) {
      s.layer = 'city';
      // Layered skyline, roof equipment and window bays.
      for (let i = 0; i < 50; i++) {
        const x = ((i % 25) - 12) * 3.18,
          z = -14 - rand() * 13 - (i >= 25 ? 17 : 0),
          h = rand() * 12 + 1;
        const b = group(g, x, h / 2 - 1, z);
        box(b, 0, 0, 0, 3.13, h + 5, 3.3, [0x7697a8, 0x97b1be, 0xc6b9a4, 0x789198][i % 4]);
        box(b, 0.36, h / 2 + 2.796, 0, 1.49, 0.65, 1.38, 0x71919b);
        for (let j = 0; j < h; j++)
          box(b, 0, h / 2 + 1.73 - j, 1.68, 2.81, 0.424, 0.08, j % 4 ? 0x456a80 : 0xf7d8ac);
      }
      for (const a of sides)
        for (let i = 0; i < 9; i++) tree(g, a * (9.6 + rand() * 2), i * 2 - 9, 0.92 + rand() * 0.42);
      for (let i = 0; i < 7; i++) tree(g, (i - 3) * 3.46 + (id === '1F' ? 1.73 : 0), -9, 0.8 + rand() * 0.62);
      box(g, 0, -0.76, -2, 70, 0.19, 35, 0x657f71);
      s.layer = null;
    }
    if (!exterior) {
      for (const a of sides) {
        box(g, a * 6.35, 2.23, -5.23, 4.05, 4.46, 0.195, accent);
        box(g, a * 8.28, 1.95, -1.45, 0.162, 3.9, 7.46, plantRoom ? iron : 0xf0d8b6);
        box(g, a * 8.154, 1.09, -1.42, 0.11, 2.17, 7.49, accent);
        for (let j = 0; j < 17; j++) box(g, a * 8.066, 1.06, -4.95 + j * 0.442, 0.064, 2.1, 0.052, brass);
      }
      if (id !== '1F') box(g, 0, 0.411, -5.22, 9, 0.822, 0.18, accent);
      else s.approach = grain(g, 0, 0, -7.25, 3.6, 4.2, '#d3bc9a', 'tile');
      box(g, 0, 4.38, -5.16, 16.64, 0.32, 0.383, 0x533a35);
      if (plantRoom) box(g, 0, 2.46, -5.32, 9, 4.15, 0.13, iron);
      else
        for (let j = -4; j <= 4; j++) {
          if (id === '1F' && Math.abs(j) < 2) continue;
          box(g, j * 1.066, 2.6, -5.14, 0.062, 3.4, 0.089, ink);
          box(g, j * 1.066, 3.81, -5.14, 1.09, 0.05, 0.09, ink);
        }
      s.layer = 'ceiling';
      if (plantRoom) {
        box(g, 0, 5.31, -3.37, 22.1, 0.18, 10.77, 0x384852);
        box(g, 0, 4.62, -5.67, 22.1, 1.48, 0.36, iron);
        for (let i = 0; i < 5; i++) {
          rod(
            g,
            [-9, 4.83, -4.7 + i * 0.42],
            [9, 4.83, -4.7 + i * 0.42],
            0.108,
            [0x157483, 0x992e23, iron, brass, 0x285268][i],
          );
        }
        for (const a of sides)
          for (let i = 0; i < 3; i++) {
            const x = a * (1.3 + i * 2.81);
            box(g, x, 4.56, -3.56, 0.094, 0.124, 3.708, ink);
            box(g, x, 4.479, -3.56, 0.081, 0.049, 2.8, 0xdaffff, 'light');
          }
      }
      for (let j = 0; j < 2; j++) {
        const z = -4.68 + j * 3.71;
        box(g, 0, 4.28, z, 16.54, 0.168, 0.234, plantRoom ? iron : walnut);
        for (let k = -2; k <= 2; k++) {
          box(g, k * 3.17, 4.177, z, 2.634, 0.048, 0.094, 0xffedb1, 'light');
          if (!plantRoom && Math.abs(k) === 2) light(g, k * 3.15, z, 3.32);
        }
      }
    } else {
      for (const a of sides) {
        box(g, a * 8.125, 0.392, -0.85, 0.36, 0.784, 8.66, 0xcebba0);
        for (let j = 0; j < 11; j++) plant(g, a * 8.12, -4.92 + j * 0.79, 0.62 + rand() * 0.43, 0.778);
        for (const z of [-4.995, 1.69]) {
          box(g, a * 7.67, 2.271, z, 0.21, 4.542, 0.21, 0x704437);
          rect(g, a * 7.67, z, 0.25, 0.25, 4.6);
          box(g, a * 7.67, 0.295, z, 0.389, 0.59, 0.38, iron);
        }
        box(g, a * 7.67, 4.481, -1.64, 0.29, 0.231, 7.1, walnut);
      }
      box(g, 0, 0.317, -5.25, 16.55, 0.634, 0.32, 0xc1b69e);
      for (let j = -5; j <= 5; j++) box(g, j * 1.586, 1.01, -5.24, 0.047, 0.807, 0.052, ink);
      box(g, 0, 1.43, -5.24, 16.5, 0.061, 0.067, ink);
      s.layer = 'ceiling';
      if (!roof) for (let i = 0; i < 5; i++) box(g, 0, 4.383, -4.99 + i * 0.521, 15.85, 0.186, 0.143, 0x784b37);
      for (let i = -8; i <= 8; i++) {
        const y = 4.18 + i * i * 0.004;
        if (i < 8) rod(g, [i * 0.958, y, 0.26], [(i + 1) * 0.958, 4.18 + (i + 1) ** 2 * 0.004, 0.26], 0.013, ink);
        cyl(g, i * 0.958, y - 0.081, 0.26, 0.018, 0.162, ink);
        ball(g, i * 0.958, y - 0.202, 0.26, 0.106, 0.145, 0.106, 0xffdb87, 'light');
      }
    }
    s.layer = null;
    // Slatted partitions soften the intersections between the solid walls and glazing.
    if (!exterior && !plantRoom)
      for (const d of sides)
        for (let i = 0; i < 7; i++) box(g, d * (7.19 + i * 0.135), 2.242, -5.022, 0.065, 4.324, 0.091, 0xbc774a);
    if (exterior)
      for (const d of sides) {
        for (let i = 0; i < 5; i++) box(g, d * 8.123, 0.263 + i * 0.085, -0.85, 0.387, 0.052, 8.605, 0x935836);
      }
    // Architectural finish and lighting are separate from the work stations.
    for (const a of sides) {
      plant(g, a * 7.25, 3.61, 1.54);
      plant(g, a * 6.71, 3.88, 0.96);
      plant(g, a * 7.32, -4.67, 1.78);
    }
    const sky = new T.HemisphereLight(0xfff5e7, 0xc9a899, 1.12);
    s.scene.add(sky);
    const sun = new T.DirectionalLight(0xffefd9, 2.27);
    sun.position.set(-7, 12, 6);
    sun.castShadow = true;
    Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 9, bottom: -9, near: 0.5, far: 39 });
    sun.shadow.mapSize.setScalar(s.mobile ? 1024 : 2048);
    sun.shadow.normalBias = 0.021;
    sun.shadow.bias = -0.00035;
    s.scene.add(sun);
    const rim = new T.DirectionalLight(0x9ddcff, 0.78);
    rim.position.set(1, 4, -8);
    s.scene.add(rim);
    const fill = new T.PointLight(0xffb765, 7, 9, 1.5);
    fill.position.set(-1, 3.48, -1.46);
    s.scene.add(fill);
    s.scene.background = new T.Color(0xf8dfb6);
    s.scene.fog = new T.FogExp2(0xffedda, 0.028);
  }
  function layout(s) {
    const {
      id,
      root: g,
      accent,
      box,
      ball,
      part,
      cyl,
      rod,
      group,
      live,
      grain,
      label,
      rand,
      plant,
      tree,
      ao,
      rect,
      table,
      desk,
      screen,
      person,
      meet,
      light,
      seat,
      shelf,
      kitchen,
      rack,
      pump,
      easel,
      camera,
      car,
      solar,
      mug,
      paperStack,
    } = s;
    const spot = (x, z) => s.points.push([x, z]);
    function wall(x, w, k, y = 2.29, h = 2.08, z = -4.76) {
      box(g, x, y, z, w + 0.35, h + 0.41, 0.212, accent);
      box(g, x, y - h * 0.5 - 0.124, z + 0.119, w + 0.21, 0.025, 0.036, 0xffbe72, 'light');
      for (const d of sides) box(g, x + d * (w * 0.45), y / 2, z - 0.05, 0.096, y, 0.115, iron);
      screen(g, x, y, z + 0.148, w, h, k);
    }
    function banner(x, z, w, t, en, y = 3.83) {
      box(g, x, y, z, w, 0.646, 0.117, accent);
      label(g, x, y, z + 0.062, w - 0.042, 0.605, t, en, '#' + accent.toString(16).padStart(6, '0'));
    }
    function strip(x, z, w, d, c) {
      box(g, x, 0.011, z, w, 0.014, d, c);
      for (const a of sides) {
        box(g, x + a * (w / 2 - 0.086), 0.021, z, 0.014, 0.006, d - 0.16, 0xf4ce93);
        box(g, x, 0.021, z + a * (d / 2 - 0.086), w - 0.162, 0.006, 0.015, 0xf4ce93);
      }
    }
    function pantry(x, z) {
      const q = table(g, x, z, 3, 0.83, 1, 0, walnut);
      box(q, 0, 0.45, 0, 2.95, 0.9, 0.771, accent);
      for (let i = 0; i < 23; i++) box(q, -1.39 + i * 0.126, 0.446, 0.406, 0.043, 0.856, 0.045, brass);
      box(q, -0.61, 1.356, 0, 1.16, 0.712, 0.591, iron);
      box(q, -0.61, 1.544, 0.193, 1.225, 0.282, 0.47, 0xbd4f31);
      for (const a of sides) {
        cyl(q, -0.61 + a * 0.259, 1.358, 0.356, 0.108, 0.112, ink);
        mug(q, -0.61 + a * 0.26, 1.012, 0.299);
      }
      for (let j = 0; j < 5; j++) mug(q, 0.15 + j * 0.151, 1.004, 0.21, j % 2 ? paper : mint);
      plant(q, 1.14, -0.08, 0.579, 1);
    }
    function pipes(z) {
      for (let i = 0; i < 4; i++) {
        const y = 3.1 + i * 0.242,
          c = [0x0a797b, 0xc35230, 0xeaaa3b, 0x9eaeb0][i];
        rod(g, [-7.65, y, z], [7.65, y, z], 0.098, c);
        for (let j = -4; j <= 4; j++) rod(g, [j * 1.8, y, z], [j * 1.8 + 0.088, y, z], 0.124, ink);
        rod(g, [-7.6 + i * 0.26, y, z], [-7.6 + i * 0.26, 0.13, z], 0.096, c);
      }
    }
    function operator(x, z) {
      person(g, x, z, PI, 'repair', s.actors.some((a) => a.id === 'facility') ? 'devicelab' : 'facility');
    }
    function consoleDesk(x, z, c = 'ops') {
      desk(g, x, z, 0.21, 'monitor', 'devops', c);
    }
    function model(key, x, z) {
      const site = group(g, x, 0, z);
      s.model = { site, key };
      rect(site, 0, 0, 2.92, 2.26, 2.8);
      ao(site, 0, 0, 4.26, 3.42);
      AI_SERVER.mountModel(key, site);
    }
    switch (id) {
      case 'finance':
        wall(-4.96, 3.76, 'macro');
        wall(0, 5.63, 'scan', 2.38, 2.11);
        wall(4.96, 3.76, 'market');
        banner(0, -4.7, 5.94, '漂價廳  ·  金融街', 'MARKET  /  HISTORICAL REPLAY');
        strip(-3.15, 0.094, 4.91, 3.85, 0x226965);
        strip(3.15, 0.094, 4.91, 3.85, 0x244957);
        for (const a of sides) {
          desk(g, a * 3.12, -1.89, -a * 0.19, 'monitor', a < 0 ? 'fin-chart' : 'fin-news', 'chart', 3.1);
          desk(g, a * 3.75, 0.69, -a * 0.58, 'type', a < 0 ? 'fin-research' : 'fin-model', 'chart', 2.74);
          plant(g, a * 5.92, -0.63, 1.57);
          light(g, a * 4.8, -2.46, 3.65);
        }
        person(g, 1.59, -3.53, PI - 0.56, 'present', 'analyst');
        meet(g, -6.37, -2.42, 'talk', 0, ['finance', 'fin-watch']);
        spot(0, -3.86);
        spot(3.73, 1);
        spot(-4.94, -4.236);
        break;
      case 'power':
        pipes(-4.94);
        wall(0, 3.6, 'power', 2.03, 1.75);
        banner(0, -4.39, 4.39, '電力公園', 'GRID  /  01 — 04', 3.55);
        for (const a of sides) {
          for (let j = 0; j < 3; j++) {
            const x = a * (3.12 + j * 1.42);
            cyl(g, x, 1.44, -3.94, 0.58, 2.69, j % 2 ? iron : 0x8598a1, 'metal');
            for (let k = 0; k < 5; k++) cyl(g, x, 0.313 + k * 0.554, -3.94, 0.605, 0.084, brass);
            ball(g, x, 2.779, -3.94, 1.141, 0.525, 1.141, iron);
            rect(g, x, -3.94, 1.21, 1.23, 3);
          }
          for (let j = 0; j < 17; j++) box(g, a * 2.14, 0.021, -3.68 + j * 0.433, 0.105, 0.02, 0.215, 0xffb523);
        }
        pump(g, -4.58, -1.41);
        operator(-4.58, -0.33);
        rack(g, 5, -1.75, 3);
        desk(g, 4.34, 0.79, -0.444, 'monitor', 'devops', 'facility');
        solar(g, -4.93, 2.16);
        person(g, 1.699, -1.273, -PI / 2, 'repair', 'safety');
        for (const a of sides) {
          for (let j = 0; j < 6; j++) box(g, a * 2.14, 0.023, 0.31 + j * 0.434, 0.097, 0.022, 0.211, 0xffb523);
          box(g, a * 1.945, 0.026, -1.52, 0.048, 0.024, 3.53, iron);
        }
        model('p-gen', 0, -1.48);
        spot(0, -1.48);
        spot(5, -1.8);
        spot(-4.6, -1.41);
        spot(-4.93, 2.16);
        break;
      case 'ai':
        wall(0.06, 3.61, 'ai', 2.13, 2.04);
        banner(0, -4.54, 4.35, 'AI 伺服器研究站', 'COMPUTE  /  LAB 01 — 14');
        for (const a of sides) {
          rack(g, a * 4.56, -3.92, 5);
          rack(g, a * 6.16, -0.526, 3, -a * 1.29);
          for (let i = 0; i < 4; i++)
            rod(
              g,
              [a * 5.65, 2.93 + i * 0.12, -3.81],
              [a * 1.86, 2.93 + i * 0.12, -3.81],
              0.046,
              [0x3ac8ef, 0xf68331, 0x7be5d3, brass][i],
            );
          strip(a * 3.61, -0.208, 3.02, 4.23, 0x2c596b);
          desk(g, a * 3.57, 0.34, -a * 0.46, 'type', a < 0 ? 'builder' : 'architect', 'data');
        }
        operator(-3.65, -2.895);
        model('ep1', 0, -1.24);
        spot(0, -3.2);
        for (let i = 0; i < 14; i++) spot(0, -1.24);
        break;
      case 'gov':
        for (let i = -1; i <= 1; i++) {
          wall(i * 4.37, 3.88, ['meet', 'ops', 'evidence'][i + 1], 2.35, 2.14);
          desk(
            g,
            i * 4.39,
            -2.63,
            -i * 0.16,
            'monitor',
            ['gatekeeper', 'security', 'manager'][i + 1],
            ['ops', 'board', 'evidence'][i + 1],
            2.91,
          );
        }
        banner(0, -4.42, 4.22, '治理監控中心', 'OPERATIONS  /  DESK');
        meet(g, -3.72, 1, 'talk', 0.27, ['reviewer', 'verifier', 'product', 'legal']);
        desk(g, 3.64, 1, -0.46, 'type', 'secretary', 'ops');
        shelf(g, 7.41, -0.95, 2.4, 2.7, 'boxes', -PI / 2);
        spot(0, -1.89);
        spot(3.64, 1);
        break;
      case 'create':
      case '5F': {
        const film = id === '5F';
        strip(-2.96, 0.3, 5.11, 4.03, 0x8b413d);
        if (film) {
          box(g, -3.97, 1.72, -4.32, 5.38, 3.45, 0.12, 0x389861);
          box(g, -3.97, 0.018, -3.27, 5.35, 0.027, 2.09, 0x389861);
          person(g, -3.94, -3.32, 0, 'present', 'video');
          camera(g, -3.66, -0.84, 0.073);
          for (const a of sides) {
            const q = group(g, -3.99 + a * 2.57, 0, -2, -a * 0.7);
            cyl(q, 0, 1, 0, 0.043, 2, ink);
            box(q, 0, 2.08, 0, 0.815, 1.12, 0.22, ink);
            box(q, 0, 2.08, 0.116, 0.742, 1.01, 0.024, paper, 'light');
          }
        } else {
          shelf(g, -6.04, -4.623, 2.045, 2.647, 'jars');
          easel(g, -3.15, -3.52, 0.253, 'art2');
          easel(g, -5.98, -1.039, 0.641);
          person(g, -5.422, -0.33, PI + 0.64, 'present', 'artist');
        }
        banner(0, -4.66, 4.57, film ? '影像製作室' : '光影創作台', film ? 'FILM  /  05' : 'PRINT  /  MAKERS');
        for (let j = 0; j < 3; j++) {
          wall(1.49 + j * 1.908, 1.64, j % 2 ? 'art2' : 'art', 2.202, 1.91);
          light(g, 1.47 + j * 1.911, -4.13, 3.89, 0.82);
        }
        desk(g, 3.55, -1.74, -0.23, 'edit', 'colorist', 'art', 2.866);
        desk(g, 3.97, 1.07, -0.367, 'edit', 'composer', 'art2');
        const q = table(g, -3.03, 1.35, 3.41, 1.18, 0.83, 0.186, 0xe2be96);
        paperStack(q, -1.14, 0.834, 0.138, 6);
        for (let i = 0; i < 8; i++)
          cyl(
            q,
            -0.74 + i * 0.206,
            0.919,
            -0.26,
            0.077,
            0.174,
            [mint, 0xdf7147, 0x763a48, 0x244d60, 0xf4b84d][i % 5],
          );
        for (const a of sides) {
          paperStack(q, a * 0.533, 0.842, 0.254, 1);
          person(q, a * 0.526, 0.994, PI, 'draw', a < 0 ? 'ux' : 'photographer');
        }
        spot(-3, 1.35);
        spot(3.53, -1.74);
        spot(3.97, 1.07);
        break;
      }
      case 'life':
      case '9F': {
        const out = id === 'life';
        wall(0, 3.84, 'food', 2.41, 1.824);
        banner(0, -4.548, 4.78, out ? '樹下食堂' : '掌杓人的熱廚', 'DINING  /  DAILY MENU');
        shelf(g, 4.8, -4.651, 4.23, 2.732, 'jars');
        shelf(g, -5.17, -4.53, 3.4, 2.773, 'boxes');
        kitchen(g, 2.99, -1.717);
        if (out) {
          wall(-4.79, 3.37, 'life', 1.98, 1.79, -3.91);
          desk(g, -3.75, -1.47, PI, 'type', 'community', 'life', 3.14);
          banner(-3.75, -0.86, 2.54, '市集活動報名', 'EVENT  /  CHECK IN', 0.49);
          const pod = group(g, -3.84, 0, 1.94, 0.44);
          strip(-3.84, 1.94, 4.49, 3.11, 0x266257);
          box(pod, 0, 1.11, -0.854, 3.56, 2.22, 0.134, 0x457f75);
          for (const a of sides) {
            box(pod, a * 1.69, 0.742, -0.137, 0.185, 1.49, 1.52, 0x457f75);
            box(pod, a * 0.84, 1.11, -0.748, 1.47, 1.698, 0.12, 0x709a88);
            person(pod, a * 0.856, -0.107, -a * 0.13, 'read', a === 1 ? 'steward' : 'dietitian');
            const t = table(pod, a * 0.756, 0.554, 1.28, 0.673, 0.773, 0, 0xe0a674);
            paperStack(t, 0, 0.791, -0.124, 2);
            mug(t, a * 0.426, 0.789, 0.138);
            plant(pod, a * 2.013, -0.495, 1.133);
          }
          box(pod, 0, 2.159, -0.697, 3.53, 0.107, 0.38, brass);
          rect(pod, 0, -0.687, 3.56, 0.48, 2.21);
          label(pod, 0, 1.824, -0.633, 1.74, 0.387, '閱讀休息艙', 'READ  /  REST');
        } else {
          pantry(-3.47, -1.77);
          person(g, -3.57, -2.55, 0, 'cook', 'barista');
        }

        for (const a of sides) {
          light(g, a * 2.9, -1.7, 3.56);
          light(g, a * 4.53, -1.7, 3.56);
          if (out && a < 0) continue;
          meet(
            g,
            a * 3.88,
            1.872,
            'eat',
            a * 0.22,
            a < 0
              ? ['pastry', 'dietitian', 'steward', 'cleaner']
              : ['hygiene', 'linecook', 'housekeeper', 'gardener'],
          );
        }
        if (out) {
          s.layer = 'ceiling';
          for (let i = 0; i < 21; i++)
            box(g, -6.4 + i * 0.635, 3.691, -3.72, 0.64, 0.079, 2.221, i % 2 ? paper : 0xc74b32).rotation.x = 0.19;
          for (let i = 0; i < 21; i++)
            box(g, -6.4 + i * 0.635, 3.326, -2.653, 0.64, 0.347, 0.073, i % 2 ? paper : 0xc74b32);
          s.layer = null;
          box(g, 6.55, 0.013, 0, 1.33, 0.019, 8.68, 0xb05634);
          for (let j = 0; j < 3; j++) box(g, 5.95 + j * 0.604, 0.027, 0, 0.044, 0.012, 8.685, paper);
          const runner = person(g, 6.35, 1.048, 0, 'run', 'rookie-runner');
          s.updates.push((t) => {
            const u = t * 1.31 + 0.45;
            runner.g.position.set(6.451 - 0.275 * Math.cos(u), 0, 2.45 * Math.sin(u));
            runner.g.rotation.y = Math.atan2(0.275 * Math.sin(u), 2.45 * Math.cos(u));
          });
          rect(g, 6.451, 0, 1.14, 5.554, 1.48);
          spot(-3.83, 1.88);
          spot(2.99, -1.717);
          spot(-3.47, -1.77);
          spot(6.35, 1);
        } else {
          spot(2.99, -1.717);
          spot(-3.47, -1.77);
          spot(-3.883, 1.87);
        }
        break;
      }
      case 'RF':
        for (const a of sides) {
          solar(g, a * 4.31, -3.42);
          solar(g, a * 4.31, -1.29);
          for (let i = 0; i < 8; i++) plant(g, a * (1.92 + 0.66 * i), -0.084, 0.78 + rand() * 0.41);
        }
        wall(0, 3.36, 'facility', 1.595, 1.911);
        operator(-2.568, -2.38);
        meet(g, -3.87, 1.964, 'talk', 0.23, ['gardener', 'rest-garden-host', 'tea-host', 'curator']);
        desk(g, 4.29, 1.99, -0.368, 'read', 'researcher', 'life');
        spot(0, -3.698);
        spot(4.29, 1.99);
        spot(-3.87, 1.964);
        break;
      case '8F':
      case '3F': {
        const lib = id === '3F';
        for (const a of sides) {
          shelf(g, a * 5.42, -4.736, 4.242, 3.737);
          shelf(g, a * 7.496, -1.11, 5.63, 3.2, 'books', (-a * PI) / 2);
          strip(a * 3.577, 0.22, 4.896, 4.93, lib ? 0x275857 : 0x823e37);
          light(g, a * 3.8, -0.78, 3.1);
        }
        if (lib) {
          wall(0, 5.244, 'scan', 2.48, 1.966);
          desk(g, -3.73, -1.38, 0.22, 'read', 'librarian', 'books');
          desk(g, 3.73, -1.38, -0.25, 'monitor', 'fin-chief', 'chart');
          desk(g, 3.14, 1.55, -0.34, 'monitor', 'researcher', 'evidence');
          meet(g, -3.873, 1.888, 'read', 0.46, ['analyst', 'originals-curator']);
          spot(-3.73, -1.38);
          spot(3.14, 1.55);
          spot(0, -3.713);
        } else {
          desk(g, 0.04, -2.57, PI, 'type', 'manager', 'meet', 3.697);
          meet(g, -3.943, 0.184, 'talk', 0.21, ['secretary', 'gatekeeper', 'product']);
          desk(g, 3.656, 0.48, -0.373, 'read', 'tea-host', 'books');
          for (let i = 0; i < 4; i++) plant(g, (i - 1.5) * 1.96, -4.59, 1.75);
          spot(0, -2.571);
          spot(3.66, 0.48);
          spot(-3.94, 0.184);
        }
        banner(
          0,
          -4.71,
          5.51,
          lib ? '投資研究圖書館' : '靜修書房',
          lib ? 'LIBRARY   /   03' : 'EXECUTIVE   /   08',
        );
        break;
      }
      case '7F': {
        const bench = group(g, -4.07, 0, 1.8, 0.254);
        rect(bench, 0, 0.16, 3.45, 1.37, 1.51);
        strip(-4.11, 1.928, 4.81, 2.69, 0x375964);
        for (const a of sides) {
          box(bench, a * 0.81, 0.714, -0.58, 0.107, 1.427, 0.108, steelColor());
          box(bench, a * 0.81, 0.07, -0.202, 0.184, 0.122, 1.01, ink);
          box(bench, 0, 0.289, a * 0.47, 0.125, 0.57, 0.167, iron);
          for (let i = 0; i < 3; i++)
            cyl(
              bench,
              a * (1.07 + i * 0.101),
              1.384,
              -0.526,
              0.279 - i * 0.029,
              0.09,
              [0xe77643, ink, 0x557595][i],
            ).rotation.z = PI / 2;
        }
        rod(bench, [-1.521, 1.384, -0.526], [1.521, 1.384, -0.526], 0.051, steelColor());
        box(bench, 0, 0.568, 0.022, 0.619, 0.145, 1.583, 0x233544);
        for (let i = 0; i < 14; i++) box(g, -7.77 + i * 0.306, 1.921, -4.976, 0.13, 3.78, 0.117, walnut);
        screen(g, -5.677, 2.32, -4.83, 3.28, 1.8, 'life');
        wall(0, 4.15, 'gym');
        banner(0, -4.61, 4.52, '體能訓練區', 'MOTION   /   07');
        for (let i = 0; i < 3; i++) {
          const v = group(g, -5.89 + 1.715 * i, 0, -1.566);
          rect(v, 0, 0, 1.184, 2.61, 1.31);
          box(v, 0, 0.113, 0, 1.188, 0.222, 2.625, iron);
          box(v, 0, 0.225, 0, 0.974, 0.019, 2.417, ink);
          for (const a of sides) {
            rod(v, [a * 0.543, 0.14, -1.08], [a * 0.543, 1.298, -0.85], 0.042, ink);
            box(v, a * 0.54, 1.225, -0.51, 0.08, 0.09, 0.904, brass);
          }
          screen(v, 0, 1.349, -0.874, 0.564, 0.31, 'gym');
          person(v, 0, 0.177, PI, 'run', ['cardio-coach', 'strength-coach', 'coach'][i]).g.position.y = 0.23;
        }
        shelf(g, 5, -4.65, 3.91, 2.773, 'boxes');
        for (let i = 0; i < 3; i++) {
          const x = 3 + i * 1.28;
          strip(x, -0.784, 1.21, 3.523, 0x24635c);
          for (let j = 0; j < 3; j++) {
            const b = group(g, x, 0, -1.69 + j * 0.581);
            rod(b, [-0.33, 0.153, 0], [0.33, 0.153, 0], 0.044, steelColor());
            for (const a of sides) cyl(b, a * 0.235, 0.153, 0, 0.156, 0.121, ink).rotation.z = PI / 2;
          }
        }
        desk(g, 3.932, 1.919, -0.298, 'type', 'bodycomp-tech', 'gym');
        spot(-4.219, -1.566);
        spot(3.932, 1.919);
        spot(4.28, -0.784);
        break;
      }
      case '6F':
        pantry(-5.16, -3.769);
        person(g, -4.761, -4.526, 0, 'cook', 'barista');
        wall(0, 4.08, 'ops');
        shelf(g, 5.31, -4.6, 3.819, 2.86);
        for (const a of sides) {
          desk(g, 3.16, a * 1.85, -0.32, 'type', a === 1 ? 'frontend' : 'architect', 'board', 2.845);
          desk(g, 5.952, a * 1.75, -0.273, 'type', a === 1 ? 'tester' : 'builder', 'ops');
        }
        strip(-3.873, 0.391, 4.525, 4.66, accent);
        meet(g, -3.875, 0.391, 'talk', 0.347);
        spot(0, -3.7);
        spot(3.16, 1.85);
        spot(-5.16, -3.769);
        break;
      case '4F':
        rack(g, -5.06, -4.12, 5);
        rack(g, -6.78, -0.276, 3, PI / 2);
        wall(0.057, 4.284, 'data');
        banner(0, -4.494, 4.61, '驗證與開發', 'TEST   /   04');
        shelf(g, 5.424, -4.767, 3.94, 3.33, 'boxes');
        operator(-4.767, -3.121);
        desk(g, -3.73, 0.497, 0.231, 'type', 'builder', 'ai', 2.96);
        desk(g, 3.751, -1.888, -0.256, 'monitor', 'tester', 'data');
        desk(g, 3.873, 1.294, -0.526, 'type', 'devicelab', 'ai');
        {
          const pcb = table(g, -3.824, 2.892, 3.69, 1.076, 0.849, 0.149, 0x929da1);
          for (const a of sides) {
            const board = group(pcb, a * 0.864, 0.881, 0, 0.105 * a);
            box(board, 0, 0, 0, 1.53, 0.055, 0.894, 0x0d6558);
            for (let j = 0; j < 12; j++) {
              box(board, -0.66 + 0.116 * j, 0.031, 0, 0.019, 0.007, 0.763, brass);
              box(board, -0.66 + 0.116 * j, 0.069, 0.362, 0.083, 0.069, 0.09, ink);
            }
            for (let j = 0; j < 5; j++) box(board, 0.133 + j * 0.113, 0.12, -0.113, 0.051, 0.19, 0.433, paper);
            box(board, -0.229, 0.087, -0.053, 0.483, 0.139, 0.481, ink);
            for (let j = 0; j < 11; j++)
              box(board, -0.441 + j * 0.042, 0.224, -0.053, 0.026, 0.181, 0.432, steelColor());
            for (let j = 0; j < 4; j++) cyl(board, -0.593, 0.144, -0.272 + j * 0.143, 0.047, 0.218, brass);
          }
        }
        spot(-5.06, -4.1);
        spot(3.75, -1.88);
        spot(3.873, 1.29);
        break;
      case '2F':
        wall(0, 5.92, 'meet', 2.334, 2.31);
        banner(0, -4.578, 6.11, '學習與會議', 'COUNCIL   /   02');
        shelf(g, -5.37, -4.57, 3.503, 3.263);
        shelf(g, 5.426, -4.567, 3.49, 3.262, 'boxes');
        strip(-3.827, 0.08, 4.831, 5.756, 0x286557);
        meet(g, -3.752, 0.034, 'talk', 0.143);
        person(g, 1.676, -3.389, PI - 0.591, 'present', 'instructor');
        for (let i = 0; i < 2; i++)
          for (let j = 0; j < 2; j++)
            desk(
              g,
              2.584 + 2.39 * i,
              -1.638 + j * 2.742,
              -0.103,
              'read',
              ['ta', 'rookie-mentor', 'onboarding-buddy', 'sparring-coach'][i + j * 2],
              'ai',
              1.998,
            );
        spot(-3.752, 0);
        spot(2.584, -1.638);
        spot(4.974, 1.1);
        break;
      case '1F': {
        strip(0, -0.286, 3.18, 9.4, 0x225757);
        banner(0, -4.672, 4.984, '餘 裕 之 境', 'YU YU   /   STUDIO', 3.771);
        wall(-5.39, 3.374, 'board');
        wall(5.39, 3.374, 'art');
        for (const a of sides) {
          box(g, a * 1.534, 1.663, -4.994, 0.117, 3.37, 0.222, brass);
          for (let i = 0; i < 10; i++) box(g, a * (1.763 + i * 0.192), 1.663, -4.976, 0.075, 3.345, 0.156, walnut);
          light(g, a * 3.93, 0.089, 3.711, 1.414);
        }
        box(g, 0, 3.306, -4.955, 3.106, 0.157, 0.24, ink);
        s.doors = sides.map((a) => {
          const v = live(g, a * 0.737, 0, -4.794);
          box(v, 0, 1.622, 0, 1.446, 3.201, 0.055, 0x8cd8e3, 'glass');
          for (const d of sides) box(v, d * 0.712, 1.614, 0, 0.055, 3.227, 0.074, ink);
          box(v, 0, 1.15, 0, 1.42, 0.11, 0.065, 0xeec884);
          box(v, -a * 0.551, 1.36, 0.063, 0.037, 0.677, 0.048, brass);
          return v;
        });
        desk(g, -3.94, -0.89, PI + 0.025, 'type', 'secretary', 'ops', 3.56);
        meet(g, 4.234, 0.116, 'talk', -0.414, ['receptionist', 'guard', 'community', 'support']);
        for (const a of sides) {
          plant(g, a * 2.41, -3.71, 1.416);
          plant(g, a * 5.782, 0.082, 1.925);
        }
        label(g, -3.979, 0.61, -0.163, 2.07, 0.43, '接 待   /   01', 'FRONT DESK');
        box(g, -3.979, 0.464, -0.229, 2.16, 0.731, 0.097, accent);
        spot(-3.94, -0.89);
        spot(5.39, -3.7);
        spot(0, -4.643);
        break;
      }
      case 'B1':
        for (const a of sides) {
          const x = a * 1.327;
          box(g, x, 1.288, -2.921, 0.28, 2.576, 0.281, iron);
          for (let j = 0; j < 7; j++) box(g, x, 0.16 + j * 0.285, -2.921, 0.31, 0.125, 0.309, 0xffb930);
          rect(g, x, -2.921, 0.292, 0.292, 2.611);
        }
        const cart = group(g, -4.734, 0, 2.792, 0.476);
        box(cart, 0, 0.274, 0, 2.12, 0.134, 1.238, iron);
        for (const a of sides)
          for (const b of sides) cyl(cart, a * 0.87, 0.133, b * 0.454, 0.124, 0.121, ink).rotation.x = PI / 2;
        for (let i = 0; i < 3; i++)
          for (let j = 0; j < (i ? 2 : 1); j++) {
            const q = group(cart, -0.676 + i * 0.682, 0.584 + j * 0.478, 0);
            box(q, 0, 0, 0, 0.665, 0.471, 1.142, 0xc28f58);
            box(q, 0, 0.004, 0, 0.089, 0.476, 1.156, 0xf5d598);
            box(q, 0.164, 0, 0.575, 0.164, 0.109, 0.016, paper);
          }
        rect(cart, 0, 0, 2.22, 1.24, 1.42);
        pipes(-4.93);
        wall(0.5, 3.31, 'stock', 2.07, 1.865);
        for (let j = 0; j < 2; j++) {
          const x = -5.977 + j * 2.855;
          car(g, x, -2.01, j ? 0x116e74 : 0xdd743a, 0.035);
          for (const a of sides) box(g, x + a * 1.295, 0.014, -1.87, 0.046, 0.019, 5.853, paper);
        }
        shelf(g, 4.892, -4.663, 4.703, 3.269, 'boxes');
        desk(g, 4.135, -0.553, -0.43, 'type', 'mailclerk', 'stock');
        person(g, -3.873, 0.682, PI, 'repair', 'parking');
        meet(g, 4.178, 2.81, 'talk', PI / 2, ['storekeeper', 'inventory']);
        spot(4.135, -0.553);
        spot(-3.1, -2);
        spot(4.2, 2.8);
        break;
      case 'B2':
        pipes(-4.866);
        wall(0.05, 3.42, 'facility', 1.878, 1.916);
        for (const a of sides)
          for (let i = 0; i < 2; i++) {
            const x = a * (3.36 + 2.027 * i);
            cyl(g, x, 1.66, -3.779, 0.926, 3.15, 0x94a5b1, 'metal');
            for (let j = 0; j < 4; j++) cyl(g, x, 0.252 + j * 0.955, -3.779, 0.949, 0.095, iron);
            cyl(g, x, 3.231, -3.779, 0.65, 0.126, brass);
            rect(g, x, -3.779, 1.904, 1.88, 3.4);
          }
        for (const a of sides) {
          pump(g, a * 3.917, -0.817);
          operator(a * 3.917, 0.219);
        }
        for (const a of sides) {
          box(g, a * 1.543, 0.014, -1, 0.818, 0.021, 6.315, 0x316374);
          for (let j = 0; j < 21; j++) box(g, a * 1.543, 0.03, -4 + j * 0.294, 0.688, 0.022, 0.055, 0x879ba2);
          for (let j = 0; j < 2; j++)
            rod(
              g,
              [a * (2.737 + j * 0.349), 0.343, -0.934],
              [a * (2.737 + j * 0.349), 0.343, -3.199],
              0.119,
              j ? 0x0a7784 : 0xcd5e38,
            );
        }
        desk(g, 4.38, 2.34, -0.282, 'monitor', 'devops', 'facility');
        rack(g, -5.473, 2.499, 3, 0.98);
        spot(-3.917, -0.817);
        spot(3.917, -0.817);
        spot(4.38, 2.34);
        break;
    }
    function steelColor() {
      return 0x8595a5;
    }
  }
  Y.build = (id, scene, mobile) => {
    const [accent, , main, aux] = palettes[id],
      out = !level[id];
    const s = Y.init({ id, mobile, scene, accent, main, aux, out, stops: Y.getStops(id) });
    Y.people(s);
    Y.equipment(s);
    Y.walls(s);
    shell(s);
    layout(s);
    s.player = s.person(s.root, 0, 3.29, PI, 'walk', 'boss', 10);
    s.bake();
    return s;
  };
})(Yard);
