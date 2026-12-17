/* Display textures derive from the same state as the actionable sheets. */
(function (Y) {
  const { canvas, PI } = Y;
  Y.sep = [
    ['聯邦基金利率', [4.4, 3.9, 3.4, 3.1, 3], [4.4, 3.4, 2.9, 2.9, 2.9]],
    ['實質 GDP 成長', [2.5, 2.1, 2, 1.9, 1.8], [2, 2, 2, 2, 1.8]],
    ['失業率', [4.2, 4.3, 4.3, 4.3, 4.2], [4.4, 4.4, 4.3, 4.2, 4.2]],
    ['PCE 通膨', [2.4, 2.5, 2.1, 2, 2], [2.3, 2.1, 2, 2, 2]],
    ['核心 PCE', [2.8, 2.5, 2.2, 2], [2.6, 2.2, 2, 2]],
  ];
  Y.fedURL = 'https://www.federalreserve.gov/monetarypolicy/fomcprojtabl20241218.htm';
  Y.stats = function () {
    const ai = AI_SERVER.S.state,
      ops = STUDIO_OPS.S.state;
    let life = {};
    try {
      life = JSON.parse(localStorage.getItem('yuyuLifeDistrict') || '{}') || {};
    } catch {}
    const tasks = ops.inbox,
      news = NEWSWALL.series(),
      m = ai.meetings.at(-1);
    const pw = AI_SERVER.power?.stations || [],
      count = (i) => life[i]?.length || 0;
    return {
      board: [
        '工作室總覽',
        '本機工作紀錄',
        ['正式名冊', __ROSTER__.length + ' 位'],
        ['研究卡', AI_SERVER.plan.length + ' 集'],
        ['派工收件', tasks.length + ' 件'],
        ['作品', ops.creations.length + ' 件'],
      ],
      ops: [
        '治理監控',
        'GOVERNANCE',
        ['待辦工單', tasks.filter((t) => t.status !== '完成').length],
        ['會議', ai.meetings.length],
        ['證據卡', ai.evidence.length],
        ['追蹤紀錄', ops.log.length],
      ],
      meet: [
        '四方會議',
        m?.id || '等待選題',
        ['A   建模', '01'],
        ['B   反證', '02'],
        ['C   稽核', '03'],
        ['H   決策', m?.status || '待議'],
      ],
      ai: [
        'AI 伺服器',
        'RESEARCH DESK',
        ['已巡站', ai.visited.length + ' / 14'],
        ['派工單', ai.tasks.length],
        ['電力站', ai.pvisited.length + ' / 4'],
        ['證據卡', ai.evidence.length],
      ],
      power: [
        '電力研究',
        '能源路徑',
        ['01   發電', 'GEN'],
        ['02   輸配電', 'GRID'],
        ['03   儲能', 'BESS'],
        ['04   燃料電池', 'FC'],
      ],
      food: [
        '今日食堂',
        'KITCHEN',
        ['飯糰與珍奶', '01'],
        ['雞胸沙拉', '02'],
        ['味噌湯與烤魚', '03'],
        ['本機訂單', count('food')],
      ],
      life: [
        '活動登記',
        '本機紀錄',
        ['休息', count('rest')],
        ['餐點', count('food')],
        ['活動', count('event')],
        ['跑圈', count('laps')],
      ],
      stock: [
        '物流收發',
        '工作室清冊',
        ['收件', tasks.length],
        ['已完成', tasks.filter((t) => t.status === '完成').length],
        ['交接', ops.log.filter((t) => t.kind === '交接').length],
        ['作品', ops.creations.length],
      ],
      market: [
        '加權指數',
        TRADING_ROOM.date + '   快照',
        ['收盤', TRADING_ROOM.taiex.close],
        ['MA 5', TRADING_ROOM.taiex.ma5],
        ['MA 20', TRADING_ROOM.taiex.ma20],
        ['MA 60', TRADING_ROOM.taiex.ma60],
      ],
      gym: [
        '訓練區',
        '活動紀錄',
        ['公園跑圈', count('laps')],
        ['休息次數', count('rest')],
        ['活動次數', count('event')],
        ['本機紀錄', 'LOCAL'],
      ],
      data: [
        '開發實驗室',
        '工作區資料',
        ['GPU 整櫃', 'EP 01'],
        ['HBM 堆疊', 'EP 04'],
        ['燒機測試', 'EP 13'],
        ['待查任務', ai.tasks.length],
      ],
      books: [
        '研究館藏',
        __LIBRARY__.generated,
        ['總冊數', __LIBRARY__.books.length],
        ['原文', __LIBRARY__.books.filter((b) => b.layer === 'original').length],
        ['研究', __LIBRARY__.books.filter((b) => b.layer === 'research').length],
        ['證據卡', ai.evidence.length],
      ],
      facility: [
        '設備巡查',
        '本機紀錄',
        ['水冷系統', 'EP 09'],
        ['熱交換器', 'EP 10'],
        ['電源架', 'EP 11'],
        ['巡檢紀錄', Y.checks().length],
      ],
      evidence: [
        '量化證據桌',
        'RESEARCH ONLY',
        ['研究證據', ai.evidence.length],
        ['量序紀錄', QUANT_OPS.calls.length],
        ['版本', QUANT_OPS.qd],
        ['資料日期', QUANT_OPS.generated.slice(0, 10)],
      ],
    };
  };
  Y.walls = function (s) {
    const textures = {};
    let last = '',
      lastTime = -2;
    function draw(k, tex, info) {
      const c = tex.image,
        g = c.getContext('2d'),
        W = c.width,
        H = c.height;
      const title = (t, x, y, px, col = '#fff2d5', w = W - 60) => {
        g.fillStyle = col;
        g.font = 'bold ' + px + 'px sans-serif';
        g.fillText(t, x, y, w);
      };
      if (k.startsWith('art')) {
        const art = STUDIO_OPS.S.current,
          saved = STUDIO_OPS.S.state.creations.at(-1);
        if (k === 'art' && (art || saved)) {
          STUDIO_OPS.renderArt(g, art || STUDIO_OPS_CORE.compose(saved), W, H);
        } else {
          const warm = k === 'art2',
            a = warm ? '#842c39' : '#184253',
            b = warm ? '#ffaf68' : '#41b6a2';
          g.fillStyle = warm ? '#f4ce82' : '#ffedd2';
          g.fillRect(0, 0, W, H);
          g.fillStyle = warm ? '#fff4ce' : '#ed7243';
          g.beginPath();
          g.arc(W * 0.63, H * 0.38, H * 0.239, 0, PI * 2);
          g.fill();
          for (let i = 0; i < 5; i++) {
            g.fillStyle = i % 2 ? b : a;
            g.beginPath();
            g.moveTo(0, H);
            for (let j = 0; j < 50; j++)
              g.lineTo((j * W) / 49, H * (0.46 + 0.086 * i + 0.112 * Math.sin(i * 7 + j * 0.084)));
            g.lineTo(W, H);
            g.fill();
          }
          title(warm ? '光的方向' : '山海之間', 32, 84, 58, a);
          title('YU YU     /     STUDIO PRINTS', 34, 133, 24, a);
          title(warm ? '02' : '01', 34, H - 36, 54);
        }
        tex.needsUpdate = true;
        return;
      }
      const cyan = '#70ebcb',
        orange = '#ffb975';
      g.fillStyle = '#112536';
      g.fillRect(0, 0, W, H);
      g.fillStyle = '#192f41';
      g.fillRect(0, 0, W, 101);
      const chart = k === 'chart',
        macro = k === 'macro',
        idx = s.fed || 0;
      const row = info[k] || info.board;
      title(
        macro ? '總經  /  ' + Y.sep[idx][0] : chart ? '加權指數  /  收盤' : row[0],
        32,
        68,
        48,
        '#ffe8c2',
        W * 0.59,
      );
      title(
        macro ? 'Fed  2024.12  預測' : chart ? TRADING_ROOM.date + ' 快照' : row[1],
        W * 0.646,
        63,
        26,
        cyan,
        W * 0.32,
      );
      if (chart || macro) {
        const hist = TRADING_ROOM.taiexHist.slice(-30);
        const seq = chart ? [hist.map((i) => i.c), hist.map((i) => i.ma5)] : Y.sep[idx].slice(1);
        const vals = seq.flat().filter(Number.isFinite),
          lo = Math.min(...vals),
          hi = Math.max(...vals);
        for (let i = 0; i <= 4; i++) {
          g.fillStyle = '#2e4553';
          g.fillRect(30, 166 + i * 59, W - 60, 2);
          title((hi - ((hi - lo) * i) / 4).toFixed(chart ? 0 : 1), W - 106, 161 + i * 59, 22, '#a6b9c8');
        }
        seq.forEach((vs, n) => {
          const col = n ? orange : cyan;
          g.strokeStyle = g.fillStyle = col;
          g.lineWidth = 6;
          g.beginPath();
          vs.forEach((v, j) => {
            if (!Number.isFinite(v)) return;
            const x = 41 + (j * (W - 177)) / (vs.length - 1),
              y = 402 - ((v - lo) / (hi - lo || 1)) * 236;
            g.lineTo(x, y);
            g.fillRect(x - 5, y - 5, 10, 10);
          });
          g.stroke();
          title(
            (chart ? (n ? 'MA 5   ' : '收盤   ') : n ? '9 月預測    ' : '12 月預測    ') +
              vs.at(-1) +
              (macro ? '%' : ''),
            32 + n * W * 0.49,
            H - 33,
            34,
            col,
          );
        });
        if (macro)
          seq[0].forEach((v, i) =>
            title(i === 4 ? '長期' : 2024 + i, 25 + (i * (W - 177)) / (seq[0].length - 1), 445, 22),
          );
      } else
        for (let i = 0; i < 4; i++) {
          const y = 121 + i * 97;
          g.fillStyle = i % 2 ? '#1b3341' : '#172d3b';
          g.fillRect(25, y, W - 50, 84);
          g.fillStyle = i % 2 ? orange : cyan;
          g.fillRect(26, y, 7, 84);
          title(row[2 + i][0], 60, y + 57, 37, '#dbdee5', W * 0.51);
          g.textAlign = 'right';
          title(String(row[2 + i][1] ?? '待核'), W - 53, y + 57, 38, i % 2 ? orange : cyan, W * 0.38);
          g.textAlign = 'left';
        }
      tex.needsUpdate = true;
    }
    s.display = (g, w, h, k) => {
      let tex = textures[k];
      if (!tex) {
        if (k === 'scan') {
          tex = canvas(2048, 768);
          NEWSWALL.S.wall = { tex, g, cx: 0, cy: 0, w, h, z: 0.05 };
          NEWSWALL.drawWall(true);
        } else {
          tex = canvas(768, k.startsWith('art') ? 768 : 528);
          draw(k, tex, Y.stats());
        }
        textures[k] = tex;
        if (k === 'macro') s.macro = tex.image;
      }
      return s.plane(g, 0, 0, 0.047, w, h, tex);
    };
    s.refresh = () => {
      const info = Y.stats(),
        key = JSON.stringify([info, s.fed, STUDIO_OPS.S.current?.sig, STUDIO_OPS.S.state.creations.at(-1)?.sig]);
      if (last === key) return;
      last = key;
      for (const [k, tex] of Object.entries(textures)) if (k !== 'scan') draw(k, tex, info);
    };
    s.updates.push((t) => {
      if (t - lastTime > 1) {
        lastTime = t;
        s.refresh();
      }
    });
  };
})(Yard);
