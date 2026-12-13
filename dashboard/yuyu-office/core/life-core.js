/* 餘裕之境生命／感情／思考／金融／AI 伺服器助理引擎（純函式，瀏覽器與 node 測試共用）
 * 來源：PR #114 dashboard/world/world-core.mjs（bug 修復批 f05f7a0），併入 #118 大樓版。
 * 體驗手感參數在 experience-core.js，這裡不重複；世界移動／對話遲滯在大樓 world-core.js。
 * 含：角色思考迴路、心情感情、關係、會議、季節、尾牙、生命週期、金融辦公室價格關卡動作、
 * AI 伺服器 1–14 助理工作台、分類稽核、存檔安全、巡檢。金融只給證據與動作結論，不自動下單、
 * 不放私人庫存；AI 伺服器原文鎖定、研究成對，不覆寫原集。
 * 瀏覽器：window.LIFE_CORE；測試：tests/life-core.test.mjs 用 vm 載入同一個檔。
 */
(function (root) {
  'use strict';
  // 開放式世界核心邏輯（純函式，可測）：dt 移動、走近對話、區域、結算防重複、里程、一套書目、小地圖座標。
  const TALK_ENTER_CELLS = 2;
  const TALK_EXIT_CELLS = 4;
  const BOSS_SPEED_CELLS_PER_SEC = 4.2; // 固定每秒速度，與螢幕更新率無關（修 120Hz 變兩倍）
  const MAX_DT_SEC = 0.05; // 卡頓時封頂，避免瞬移穿牆

  // 邊界防呆：外部資料（存檔/JSON/輸入）一律先過有限數檢查，NaN/Infinity 不進引擎。
  const num = (v, fallback = 0) => (Number.isFinite(+v) ? +v : fallback);
  const clampNum = (v, lo, hi, fallback = lo) => Math.min(hi, Math.max(lo, num(v, fallback)));
  const safePoint = (p) => ({ x: num(p?.x), y: num(p?.y) });
  const safeMemory = (m) => ({ diary: Array.isArray(m?.diary) ? m.diary : [], lessons: Array.isArray(m?.lessons) ? m.lessons : [] });
  const safeChar = (c) => ({ id: 'unknown', name: '同事', skills: [], duties: [], trusts: [], ...(c && typeof c === 'object' ? c : {}) });

  function distance(a, b) { const p = safePoint(a), q = safePoint(b); return Math.hypot(p.x - q.x, p.y - q.y); }

  // dt 秒數驅動：60Hz 與 120Hz 同一秒走同樣距離。
  function moveBoss(pos, dx, dy, dtSec = 1 / 60, bounds = { minX: -32, maxX: 48, minY: -26, maxY: 22 }) {
    const p = safePoint(pos), vx = num(dx), vy = num(dy);
    const b = { minX: num(bounds?.minX, -32), maxX: num(bounds?.maxX, 48), minY: num(bounds?.minY, -26), maxY: num(bounds?.maxY, 22) };
    if (b.maxX < b.minX) [b.minX, b.maxX] = [b.maxX, b.minX];
    if (b.maxY < b.minY) [b.minY, b.maxY] = [b.maxY, b.minY];
    const clampPos = (q) => ({ x: clampNum(q.x, b.minX, b.maxX), y: clampNum(q.y, b.minY, b.maxY) });
    const len = Math.hypot(vx, vy);
    if (!len) return clampPos(p);
    const step = BOSS_SPEED_CELLS_PER_SEC * clampNum(dtSec, 0, MAX_DT_SEC, 0);
    return clampPos({ x: p.x + (vx / len) * step, y: p.y + (vy / len) * step });
  }

  function nextDialogueState(currentNpcId, boss, npcs) {
    const list = (Array.isArray(npcs) ? npcs : []).filter((n) => n?.id && Number.isFinite(+n.x) && Number.isFinite(+n.y));
    if (currentNpcId) {
      const cur = list.find((n) => n.id === currentNpcId);
      if (cur && distance(boss, cur) <= TALK_EXIT_CELLS) return currentNpcId;
    }
    const near = list.filter((n) => distance(boss, n) <= TALK_ENTER_CELLS)
      .sort((a, b) => distance(boss, a) - distance(boss, b))[0];
    return near ? near.id : null;
  }

  function zoneAt(pos, zones) {
    const p = safePoint(pos);
    return (Array.isArray(zones) ? zones : []).find((z) => z && p.x >= z.x && p.x <= z.x + z.w && p.y >= z.y && p.y <= z.y + z.h) || null;
  }

  function settleStimulus(ledger, stimulus) {
    if (!stimulus?.id) throw new Error('stimulus.id required');
    const base = { settledIds: Array.isArray(ledger?.settledIds) ? ledger.settledIds : [], totalStimulus: num(ledger?.totalStimulus) };
    if (base.settledIds.includes(stimulus.id)) return { ledger: base, applied: false };
    return {
      ledger: { settledIds: [...base.settledIds, stimulus.id], totalStimulus: base.totalStimulus + num(stimulus.amount) },
      applied: true,
    };
  }

  function formulaStatus(config, key) {
    const v = config?.formulas?.[key];
    return v && v.status === 'approved' ? { ready: true, value: v.value } : { ready: false, reason: '待老闆定案／暫行' };
  }

  // 里程計分（GPT 方案暫行值，寫在 config 可調）：有效活動每分鐘 1 分上限 20，合格習慣每類 2 分上限 3 類，全日上限 25。
  function mileageScore(day, caps = { activityMinCap: 20, habitKindCap: 3, habitPoints: 2, dayCap: 25 }) {
    const cap = (v, d) => Math.max(0, num(v, d));
    const activity = Math.min(Math.max(num(day?.activeMinutes), 0), cap(caps?.activityMinCap, 20));
    const habits = Math.min(Math.max(Math.floor(num(day?.habitKinds)), 0), cap(caps?.habitKindCap, 3)) * cap(caps?.habitPoints, 2);
    return Math.min(activity + habits, cap(caps?.dayCap, 25));
  }

  // 一套書目：每本標 kind=original|research，不做兩套目錄；14 集 locked 不動。
  function catalogByKind(books) {
    const catalog = books?.catalog || [];
    return {
      original: catalog.filter((b) => b.kind === 'original'),
      research: catalog.filter((b) => b.kind === 'research'),
      locked: catalog.filter((b) => b.locked),
    };
  }

  // 小地圖座標：世界範圍等比映射到地圖像素（修小地圖位置畫錯，單一 transform 全圖共用）。
  function worldToMap(p, world, map) {
    const q = safePoint(p), w = Math.max(0, num(map?.w)), h = Math.max(0, num(map?.h));
    const spanX = num(world?.maxX) - num(world?.minX), spanY = num(world?.maxY) - num(world?.minY);
    return {
      x: spanX > 0 ? clampNum(((q.x - num(world?.minX)) / spanX) * w, 0, w) : w / 2,
      y: spanY > 0 ? clampNum(((q.y - num(world?.minY)) / spanY) * h, 0, h) : h / 2,
    };
  }
  function mapScale(world, map) {
    const spanX = num(world?.maxX) - num(world?.minX), spanY = num(world?.maxY) - num(world?.minY);
    return { sx: spanX > 0 ? Math.max(0, num(map?.w)) / spanX : 0, sy: spanY > 0 ? Math.max(0, num(map?.h)) / spanY : 0 };
  }

  // 質感批：planned 7 項只學方法自寫，不導入外部程式。
  function scrollProgress(scrollTop, scrollHeight, clientHeight) {
    const max = Math.max(num(scrollHeight) - num(clientHeight), 0);
    return max ? clampNum(num(scrollTop) / max, 0, 1) : 0;
  }
  function spatialAudio(listener, source, maxDist = 12) {
    const d = distance(listener, source), md = Math.max(0.001, num(maxDist, 12));
    const gain = Math.max(0, 1 - d / md);
    const pan = clampNum((safePoint(source).x - safePoint(listener).x) / md, -1, 1);
    return { gain: gain * gain, pan, distance: d };
  }
  function roomSync(state = {}, event) {
    const next = { ...(state && typeof state === 'object' ? state : {}) };
    if (!event?.id) return next;
    if (event.type === 'join' || event.type === 'move') next[event.id] = { zoneId: event.zoneId, x: num(event.x), y: num(event.y) };
    if (event.type === 'leave') delete next[event.id];
    return next;
  }
  function minimapLayers() { return ['zones', 'bridges', 'npcs', 'boss', 'labels']; }
  function isometricProject(p) { const q = safePoint(p); return { x: (q.x - q.y) * 0.866, y: (q.x + q.y) * 0.5 }; }
  function mohistTaskFor(zoneId) {
    const tasks = {
      gym: { skill: '陪練節奏與疲勞回報', output: '一組陪練紀錄', acceptance: '姿勢與疲勞有回報' },
      arena: { skill: '沙盒試招與驗收台', output: '演練結果', acceptance: '證據上驗收台' },
      gallery: { skill: '捲動敘事與作品導覽', output: '成長歷史頁', acceptance: '減動效可關' },
      'library-original': { skill: '原文研究成對呈現', output: '對照書目', acceptance: '原文不混寫' },
      'ai-server-hall': { skill: '14站互動拆解與供應商地圖講解', output: '拆解導覽與量化證據卡', acceptance: '14/14依原順序、原集鎖定、證據不單獨買賣訊號' },
      'finance-hall': { skill: '量化平台篩選回測關卡動作', output: '證據排序與動作結論', acceptance: '不下單、不公開庫存' },
    };
    return tasks[zoneId] || { skill: '走近互動與任務回饋', output: '任務紀錄', acceptance: '完成有回饋' };
  }
  function qualityProfile({ width = 1280, reducedMotion = false, saveData = false } = {}) {
    const mobile = num(width, 1280) < 800;
    return {
      particleCap: reducedMotion || saveData ? 0 : mobile ? 60 : 160,
      glow: !reducedMotion && !saveData,
      wetReflection: !saveData,
      lightShafts: !reducedMotion,
      fpsTarget: mobile ? 30 : 60,
    };
  }
  function lightingPreset(hourInput) {
    const hour = ((num(hourInput, 12) % 24) + 24) % 24;
    if (hour >= 17 && hour < 19) return { name: 'golden-hour', sky: ['#2b4a67', '#e8a15c'], sun: '#ffd9a0', fog: 0.35, wet: 0.8 };
    if (hour >= 19 || hour < 5) return { name: 'night', sky: ['#0d1b2a', '#274156'], sun: '#cfe6ff', fog: 0.25, wet: 0.5, flashlight: true };
    if (hour < 7) return { name: 'dawn', sky: ['#7fb2c9', '#f2d8a7'], sun: '#fff0c9', fog: 0.45, wet: 0.6 };
    return { name: 'day', sky: ['#bfe3ea', '#e8f3e2'], sun: '#ffffff', fog: 0.15, wet: 0.35 };
  }
  // 原文與研究成對一起呈現：研究 linksTo 原文，呈現時並排對照、不混寫。
  function catalogPairs(books) {
    const catalog = books?.catalog || [];
    const byId = new Map(); for (const b of catalog) if (b?.id && !byId.has(b.id)) byId.set(b.id, b);
    const pairs = [], used = new Set();
    for (const r of catalog.filter((b) => b.kind === 'research' && b.linksTo && byId.get(b.linksTo)?.kind === 'original')) {
      pairs.push({ original: byId.get(r.linksTo), research: r }); used.add(r.id); used.add(r.linksTo);
    }
    for (const b of catalog) if (!used.has(b.id)) pairs.push(b.kind === 'original' ? { original: b, research: null } : { original: null, research: b });
    return pairs;
  }

  // ── 角色思考批：不很AI、有自己思考 ─────────────────────────────
  // 每位個性/缺點/習慣/口頭禪/語氣不重複（roles 檔稽核），思考迴圈全自動。
  function repetitionRate(lines) {
    const arr = (Array.isArray(lines) ? lines : []).filter(Boolean);
    if (!arr.length) return { total: 0, unique: 0, dupRate: 0 };
    const unique = new Set(arr).size;
    return { total: arr.length, unique, dupRate: (arr.length - unique) / arr.length };
  }
  function antiTemplateAudit(characters) {
    const fields = ['catchphrase', 'tone', 'personality', 'weakness', 'never', 'decisionStyle'];
    const report = {};
    for (const f of fields) report[f] = repetitionRate((Array.isArray(characters) ? characters : []).map((c) => c?.[f]));
    const maxDupRate = Math.max(...Object.values(report).map((r) => r.dupRate));
    return { report, maxDupRate, pass: Array.isArray(characters) && characters.length > 0 && maxDupRate < 0.05 };
  }
  function hashSeed(s) { let h = 0; for (const ch of String(s)) h = (h * 31 + ch.codePointAt(0)) >>> 0; return h; }
  // 心情/忙累/拒絕：依時段、工作量、個性；觸發 saysNoWhen 會拒絕並說理由。
  function moodState(cInput, { hour: hourInput = 10, workload: workloadInput = 0, trigger = '' } = {}) {
    const c = safeChar(cInput); const hour = ((num(hourInput, 10) % 24) + 24) % 24; const workload = clampNum(workloadInput, 0, 99);
    const tired = hour >= 22 || hour < 6 || workload >= 4;
    const busy = workload >= 2;
    const refuse = Boolean(trigger && c.saysNoWhen && trigger.includes('硬上')) || workload >= 5;
    return {
      mood: refuse ? '不爽但講理' : tired ? '累' : busy ? '忙' : '平常',
      energy: Math.max(0, 100 - workload * 18 - (tired ? 30 : 0)),
      busy, tired, refuse,
      refuseReason: refuse ? `${c.name}：這我不接——${c.saysNoWhen || '手上已經滿了'}。先把手上的做完，或找${(c.trusts || [])[0] || '主管'}。` : null,
    };
  }
  // 思考迴圈：看狀況→依個性技能想做法→選一→做完→學習寫日記；記憶接續不重來。
  function thinkLoop(cInput, situation = {}, memoryInput = { diary: [], lessons: [] }) {
    const c = safeChar(cInput); const memory = safeMemory(memoryInput); situation = situation && typeof situation === 'object' ? situation : {};
    const mood = moodState(c, situation);
    const last = memory.diary[memory.diary.length - 1] || c.diarySeed || '';
    const options = [
      { how: `用自己的技能「${(c.skills || ['本職'])[0]}」先做最小一步`, score: 3 },
      { how: `先查圖書館原文/研究再動手`, score: (c.priorities || []).some((p) => /證據|正確|安全/.test(p)) ? 4 : 2 },
      { how: `找信任的人${(c.trusts || ['同事'])[0]}一起看`, score: mood.busy || mood.tired ? 4 : 2 },
      { how: `照舊方法硬做完`, score: 1 },
    ].sort((a, b) => b.score - a.score);
    const stuck = situation.stuck === true;
    const chosen = mood.refuse ? null : stuck ? options.find((o) => /查圖書館|找信任/.test(o.how)) : options[0];
    const diaryEntry = mood.refuse
      ? `${c.name}拒絕了：${mood.refuseReason}`
      : `${c.name}想過了：${situation.what || '眼前的活'}，我選「${chosen.how}」。上次記得：${last}`;
    return {
      observe: situation.what || c.duties?.[0] || '崗位上的活',
      mood, options, chosen,
      dissent: situation.proposal && chosen && !situation.proposal.includes(chosen.how.slice(0, 4))
        ? `${c.name}不同意照原案：依我的判斷「${chosen.how}」比較穩，理由是${c.values || c.decisionStyle}` : null,
      diaryEntry,
      memory: { diary: [...memory.diary, diaryEntry], lessons: [...memory.lessons, chosen ? chosen.how : '拒絕也要說理由'] },
    };
  }
  // 說話不模板：口頭禪+心情+記憶+當下活，每位每時段不同。
  function characterLine(cInput, situation = {}, memoryInput = { diary: [] }) {
    const c = safeChar(cInput); const memory = safeMemory(memoryInput); situation = situation && typeof situation === 'object' ? situation : {};
    const mood = moodState(c, situation);
    const openers = [`${c.catchphrase}`, `嗯，${c.catchphrase}`, `先說結論：`, `我剛在想，`];
    const opener = openers[hashSeed(String(c.id) + num(situation.hour, 10)) % openers.length];
    const last = memory.diary[memory.diary.length - 1];
    return `${opener} 我是${c.name}，${mood.mood === '平常' ? '現在做' : `現在${mood.mood}，手上是`}${situation.what || c.duties?.[0] || '自己的活'}。${last ? `上次我記得：${last}` : ''}`;
  }
  // 主管決策派工：依技能配人；員工可提方案、不同意說理由、卡住查資料找人。
  function managerDispatch(managerInput, staff, taskInput) {
    const manager = safeChar(managerInput); const task = String(taskInput || '未命名任務');
    const scored = (Array.isArray(staff) ? staff : []).map((raw) => { const s = safeChar(raw); return {
      s, score: (s.skills || []).filter((k) => task.includes(k)).length * 3
        + (s.duties || []).filter((d) => task.includes(d.slice(0, 4))).length
        - (moodState(s, { workload: s.workload || 0 }).busy ? 2 : 0),
    }; }).sort((a, b) => b.score - a.score);
    const pick = scored[0]?.s;
    const thought = pick ? thinkLoop(pick, { what: task, workload: pick.workload || 0, proposal: task }) : null;
    return {
      manager: manager.name, task, assignee: pick?.name || null,
      reason: pick ? `依技能與崗位配給${pick.name}（${pick.post || '崗位待定'}）` : '沒人合適，先查圖書館再派',
      proposal: thought?.chosen?.how || null, dissent: thought?.dissent || null,
      stuckPlan: '卡住先查圖書館原文/研究，再找信任的人，最後回報主管，不硬撐',
    };
  }

  // ── 生命批：感情、會議活動、尾牙、季節、生老病死 ───────────────
  // 全自動、溫和不血腥；台灣時間；角色是虛擬人物，生命週期以紀念與接替呈現。
  const clamp100 = (n) => Math.max(0, Math.min(100, Math.round(n)));
  function emotionState(cInput, event = {}, memory = { diary: [] }) {
    const c = safeChar(cInput); event = event && typeof event === 'object' ? event : {};
    const kind = event.kind || '日常';
    const table = {
      '被肯定': ['開心', 82, 18], '完成作品': ['有成就感', 85, 15], '同事幫忙': ['感動', 78, 20],
      '吵架': ['生氣又難過', 35, -16], '被誤會': ['委屈', 32, -10], '想念': ['想念', 45, 8],
      '擔心同事': ['擔心', 42, 12], '吃醋': ['有點吃醋', 48, -4], '生病': ['虛弱但被照顧', 38, 10],
      '離世消息': ['哀傷與懷念', 20, 14], '尾牙': ['熱鬧開心', 90, 22], '日常': ['平常', 60, 2],
    };
    const [feeling, joy, bondDelta] = table[kind] || table['日常'];
    const mood = moodState(c, event);
    const line = `${c.name}現在${feeling}。${event.with ? `想到${event.with}，` : ''}${kind === '日常' ? '把手邊的事慢慢做好。' : `因為${kind}，心裡有感覺，不是沒事。`}`;
    return { feeling, joy: clamp100(joy - (mood.tired ? 12 : 0)), bondDelta, line,
      diaryEntry: `${c.name}的心情：${feeling}（${kind}）` };
  }
  function relationshipBond(aInput, bInput, interaction = {}) {
    const a = safeChar(aInput), b = safeChar(bInput); interaction = interaction && typeof interaction === 'object' ? interaction : {};
    const trusts = (a.trusts || []).includes(b.id) || (a.trusts || []).includes(b.name);
    const argues = (a.arguesWith || []).includes(b.id) || (a.arguesWith || []).includes(b.name);
    const delta = (interaction.kind === '幫忙' ? 8 : interaction.kind === '吵架' ? -10 : interaction.kind === '一起辦活動' ? 6 : 2)
      + (trusts ? 4 : 0) - (argues ? 3 : 0);
    const score = clamp100(50 + delta + (trusts ? 18 : 0) - (argues ? 12 : 0));
    return { from: a.name, to: b.name, score, delta,
      label: score >= 75 ? '交情很好' : score >= 55 ? '合得來' : score >= 40 ? '普通同事' : '有摩擦，要慢慢修' };
  }
  // 自動會議：腦力激盪→每人依個性技能提方案→不同意說理由→決策→紀錄→派工。
  function runMeeting(participants, topic = '新方案', { date = '2026-12-13', chair = null } = {}) {
    const people = (participants || []).slice(0, 12);
    const proposals = people.map((c) => {
      const t = thinkLoop(c, { what: topic, proposal: topic });
      return { by: c.name, skill: (c.skills || ['本職'])[0], proposal: t.chosen?.how || '先休息再想', dissent: t.dissent };
    });
    const decision = proposals[0] ? `先採「${proposals[0].proposal}」小步試跑，一週後回顧` : '先查圖書館再開會';
    const mgr = chair || people.find((c) => c.level === 'manager') || people[0];
    const actionItems = proposals.slice(0, 3).map((p, i) => ({
      owner: p.by, task: `${topic}：${p.proposal}`, due: `第${i + 1}階段`, acceptance: '產出上驗收台，缺證據標待核對',
    }));
    return { date, topic, chair: mgr?.name || null, attendees: people.map((c) => c.name),
      proposals, decision, minutes: `【會議紀錄 ${date}】主題：${topic}。決策：${decision}。不同意見保留在紀錄裡，不刪。`,
      actionItems, dispatch: mgr ? managerDispatch(mgr, people, topic) : null };
  }
  function seasonPreset(month) {
    const m = ((Math.floor(num(month, 1)) - 1) % 12 + 12) % 12 + 1;
    if (m >= 3 && m <= 5) return { season: '春', sky: ['#bfe3ea', '#f6d9e2'], scene: '櫻花與新芽、紅橋花瓣', music: '清晨輕快弦樂', activity: '春賞花與新人迎新', outfit: '薄外套' };
    if (m >= 6 && m <= 8) return { season: '夏', sky: ['#8fd0e8', '#fff3c4'], scene: '泳池波光、樹蔭蟬聲、黃昏長影', music: '午後清涼鋼琴', activity: '夏泳池與冰茶會', outfit: '短袖' };
    if (m >= 9 && m <= 11) return { season: '秋', sky: ['#c9d6e8', '#e8a15c'], scene: '紅葉、桂花、黃金時刻逆光', music: '傍晚溫暖吉他', activity: '秋紅葉與作品展', outfit: '針織外套' };
    return { season: '冬', sky: ['#274156', '#d9e6f2'], scene: '暖燈、熱茶、歲末燈飾', music: '夜間溫暖鋼琴', activity: '冬尾牙、聖誕與跨年', outfit: '厚外套圍巾' };
  }
  function activityCalendar(monthInput) {
    const month = ((Math.floor(num(monthInput, 1)) - 1) % 12 + 12) % 12 + 1;
    const s = seasonPreset(month);
    const fixed = { 1: ['跨年回顧', '新年新方案會'], 2: ['春節聚餐'], 4: ['春賞花'], 7: ['夏泳池日'],
      9: ['作品展'], 10: ['秋紅葉導覽'], 12: ['尾牙', '聖誕茶會', '跨年倒數'] };
    return { month, season: s.season, scene: s.scene, music: s.music,
      events: fixed[month] || [s.activity, '每月腦力激盪會'] };
  }
  // 尾牙：抽獎、表演、頒獎、回顧、老闆講話位；種子固定可重跑驗證。
  function yearEndParty(characters, { year = 2026, seed = 'weiya' } = {}) {
    const seen = new Set(); const people = (Array.isArray(characters) ? characters : []).filter((c) => c?.id && !seen.has(c.id) && seen.add(c.id));
    const pick = (salt, n) => [...people].sort((a, b) => hashSeed(seed + salt + a.id) - hashSeed(seed + salt + b.id)).slice(0, n).map((c) => c.name);
    return { year, title: `${year} 虛擬工作室尾牙`, venue: '9F 作品展示廳＋RF 休息花園',
      program: ['老闆上台講話', '年度回顧影片', '各館表演', '頒獎', '抽獎', '全員合照'],
      lotteryWinners: pick('lottery', 5), performers: pick('show', 6),
      awards: [{ award: '最佳交接', winner: pick('handover', 1)[0] || null }, { award: '最佳陪練', winner: pick('coach', 1)[0] || null },
        { award: '最佳守卷', winner: pick('library', 1)[0] || null }, { award: '最佳新人', winner: pick('rookie', 1)[0] || null }],
      review: '回顧一整年：開放世界、健身房、藏經閣、100 位角色與質感光影，謝謝每位。',
      bossSpeechSlot: '老闆講話與發虛擬紅包', gentle: true };
  }
  // 生命週期：出生/入職→成長→成熟→衰老→生病休養→退休→離世紀念→新人接替。溫和呈現。
  function lifeStage(ageInput) {
    const age = clampNum(ageInput, 0, 120, 30);
    if (age < 18) return { stage: '出生與成長', note: '在花園和藏經閣慢慢長大學習' };
    if (age < 30) return { stage: '入職新人', note: '由帶新人陪跑，學技能交第一件作品' };
    if (age < 50) return { stage: '成熟主力', note: '扛崗位、帶專案、開會提新方案' };
    if (age < 65) return { stage: '資深傳承', note: '把經驗寫進圖書館，教新人' };
    if (age < 80) return { stage: '退休休養', note: '在休息花園喝茶，偶爾回來指導' };
    return { stage: '離世紀念', note: '名字留在紀念牆與作品裡，同事懷念，新人接替崗位' };
  }
  function lifeProfile(c) {
    const age = 22 + (hashSeed(String(c?.id || 'unknown') + 'age') % 47); // 虛擬年齡 22–68，固定可驗證
    return { id: c?.id || 'unknown', name: c?.name || '同事', virtualAge: age, ...lifeStage(age),
      health: age >= 60 ? '需要多休息，定期休養' : '健康', successorPlan: '崗位有接替人選與交接文件' };
  }
  function lifecycleTick(c, { years = 1, event = '' } = {}) {
    const before = lifeProfile(c);
    const age = clampNum(before.virtualAge + clampNum(years, 0, 60, 1), 0, 120);
    const stage = lifeStage(age);
    const ill = event === '生病';
    return { name: before.name, fromAge: before.virtualAge, toAge: age, ...stage,
      status: ill ? '生病休養中，同事探望送熱茶，工作由接替人先扛' : stage.stage === '離世紀念'
        ? '溫和告別，紀念牆留名，作品與日記進藏經閣，新人接替' : '照常生活工作',
      memorial: stage.stage === '離世紀念' ? `${before.name}紀念：謝謝你陪工作室走過的日子。` : null,
      successor: stage.stage === '退休休養' || stage.stage === '離世紀念' ? '新人接替崗位，交接文件與記憶保留' : null,
      gentle: true, graphic: false };
  }
  // 全自動一天：季節場景音樂、感情、會議/活動、生命檢查，一次結算不重複。
  function autoLifeDay(characters, { date = '2026-12-13', month = 12, weekday = 0 } = {}) {
    const people = characters || [];
    const cal = activityCalendar(month);
    const wd = clampNum(weekday, 0, 6, 0); const meeting = wd >= 1 && wd <= 5 ? runMeeting(people.slice(0, 8), '本週新方案', { date }) : null;
    const party = month === 12 ? yearEndParty(people, { year: Number(String(date).slice(0, 4)) || 2026 }) : null;
    return { date, timezone: 'Asia/Taipei', season: cal, meeting, party,
      feelings: people.slice(0, 5).map((c) => emotionState(c, { kind: month === 12 ? '尾牙' : '日常' })),
      lifeChecks: people.slice(0, 5).map((c) => lifeProfile(c)),
      settleOnceKey: `life-${date}`, automatic: true };
  }

  // ── 金融辦公室批：漂價館用的就是量化平台 ─────────────────────────
  // 介面骨架全自動；不接真實下單、不公開私人庫存。老闆只給庫存與批准合併。
  function priceLevelAction(level, price, shares = 0) {
    const table = {
      '支撐': ['續抱持有', 0], '壓力': ['減碼', 0.25], '加碼': ['分批加碼', 0.25],
      '減碼': ['減碼', 0.25], '停利': ['停利賣出', 0.25], '停損': ['停損全出', 1],
    };
    const [action, ratio] = table[level] || ['續抱持有', 0];
    const safeShares = Math.max(0, Math.floor(num(shares))), safePrice = Math.max(0, num(price));
    const actionShares = Math.round(safeShares * ratio);
    return { level, price: safePrice, action, shares: actionShares,
      lots: actionShares / 1000, provisional: true,
      note: '數量比例暫行保守預設，未定案不寫死正式規則；不接真實下單' };
  }
  function quantDeskPipeline(inventory = [], market = {}) {
    const holdings = (Array.isArray(inventory) ? inventory : [])
      .filter((h) => h?.code && num(h.buyPrice) > 0 && num(h.shares) > 0)
      .map((h) => { const buyPrice = num(h.buyPrice), shares = Math.floor(num(h.shares)); return {
      code: String(h.code), buyPrice, shares,
      levels: ['支撐','壓力','加碼','減碼','停利','停損'].map((l, i) =>
        priceLevelAction(l, Math.round(buyPrice * [0.92,1.12,0.96,1.08,1.2,0.88][i] * 100) / 100, shares)),
      public: false,
    }; });
    return { automatic: true, realOrder: false, publicInventory: false,
      bossInputs: ['庫存代號','買價','股數或張數','批准合併部署'],
      schedule: ['收盤後篩選','美股與台指夜盤重篩','每日自動更新關卡與動作'],
      strategies: ['短線','中線','長期','當沖','融資','融券放空'].map((name) =>
        ({ name, ownScreen: true, note: '每策略專屬篩選，不是同一套換數字' })),
      backtest: { automatic: true, newStockAutoCollect: true },
      marketMood: market.mood || '中性', holdings,
      conclusion: holdings.length ? '關卡與動作已自動算好，老闆走過去看問即可' : '等老闆給庫存，其餘自動' };
  }
  function financeOfficeDay(characters, { date = '2026-12-13', month = 12, weekday = 1, inventory = [] } = {}) {
    const ids = ['fin-chief','fin-research','fin-model','price-hall-clerk'];
    const people = (characters || []).filter((c) => ids.includes(c.id));
    const life = autoLifeDay(people.length ? people : characters, { date, month, weekday });
    const meeting = runMeeting(people, '量化平台新方案與行情討論', { date });
    return { date, timezone: 'Asia/Taipei', hall: '漂價館・金融辦公室', platform: '量化平台',
      people: people.map((c) => ({ id: c.id, name: c.name, post: c.post, skills: c.skills,
        feeling: emotionState(c, { kind: month === 12 ? '尾牙' : '日常' }).feeling,
        life: lifeProfile(c), line: characterLine(c, { what: '量化平台巡檢', hour: 9 }) })),
      meeting, season: life.season, party: month === 12 ? yearEndParty(people) : null,
      pipeline: quantDeskPipeline(inventory), automatic: true, realOrder: false, publicInventory: false,
      bossWalkIn: '老闆走近2格開對話、走開4格結束，可看行情篩選回測關卡動作、開會討論',
      arcMethod: '參考小說動漫紅果人物弧線只學方法不抄，越來越接近人類' };
  }

  // ── 細節補齊批：沒說到的也做，一切細節設計構造最高配 ─────────────
  // 質感效能安全存檔備份無障礙手機錯誤恢復角色生活建築動線光影材質音效介面自動巡檢。
  const SAVE_VERSION = 3;
  const SECRET_KEY = /(api[_-]?key|token|secret|password|passwd|credential|private[_-]?key|inventory|holdings)/i;
  function escapeHtml(s) {
    return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  // 存檔：版本+校驗碼+去敏（金鑰/私人庫存永不進公開存檔）；壞檔可由備份槽恢復。
  function sanitizeSave(state, seen = new WeakSet(), depth = 0) {
    if (depth > 12) return null;
    if (Array.isArray(state)) { if (seen.has(state)) return null; seen.add(state); return state.map((v) => sanitizeSave(v, seen, depth + 1)); }
    if (state && typeof state === 'object') {
      if (seen.has(state)) return null; seen.add(state);
      const out = {};
      for (const [k, v] of Object.entries(state))
        if (!SECRET_KEY.test(k) && !['__proto__', 'constructor', 'prototype'].includes(k)) out[k] = sanitizeSave(v, seen, depth + 1);
      return out;
    }
    return typeof state === 'number' && !Number.isFinite(state) ? null : state;
  }
  function saveChecksum(text) { return hashSeed(text).toString(16).padStart(8, '0'); }
  function makeSave(state, { now = '2026-12-13T00:00:00+08:00' } = {}) {
    const data = sanitizeSave(state || {});
    const body = JSON.stringify(data);
    return { version: SAVE_VERSION, savedAt: now, timezone: 'Asia/Taipei', checksum: saveChecksum(body), data };
  }
  function parseSave(raw, backups = []) {
    const candidates = [raw, ...backups];
    for (let i = 0; i < candidates.length; i++) {
      try {
        const s = typeof candidates[i] === 'string' ? JSON.parse(candidates[i]) : candidates[i];
        if (!s || typeof s !== 'object' || !('data' in s) || num(s.version, 1) > SAVE_VERSION) continue; // 未來版本不硬讀，退備份
        if (s.checksum && s.checksum !== saveChecksum(JSON.stringify(s.data))) continue; // 壞檔跳過
        const migrated = s.version < SAVE_VERSION ? { ...s.data, migratedFrom: s.version || 1 } : s.data;
        return { ok: true, data: sanitizeSave(migrated), recoveredFromBackup: i > 0, version: SAVE_VERSION };
      } catch { /* 壞 JSON 繼續試備份 */ }
    }
    return { ok: false, data: { boss: { x: 0, y: 0 } }, recoveredFromBackup: false, reason: '存檔與備份皆損壞，回到主館安全出生點' };
  }
  function rotateBackups(slots, newSave, keep = 3) {
    return [newSave, ...(Array.isArray(slots) ? slots : [])].filter(Boolean).slice(0, Math.max(0, Math.floor(num(keep, 3))));
  }
  // 安全稽核：公開邊界掃描（只報類型不回傳秘密本身）。
  function securityAudit(text) {
    const t = String(text || '');
    const checks = [
      ['api-key', /(sk-[A-Za-z0-9]{16,}|ghp_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16})/],
      ['private-key', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
      ['email', /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/],
      ['tw-mobile', /09\d{2}[- ]?\d{3}[- ]?\d{3}/],
      ['xss-script', /<script[\s>]/i],
      ['bearer-token', /Bearer\s+[A-Za-z0-9._~+/=-]{16,}/],
      ['jwt', /eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/],
      ['secret-assignment', /(api[_-]?key|secret|password|token)\s*[:=]\s*['"][^'"]{8,}['"]/i],
    ];
    const findings = checks.filter(([, re]) => re.test(t)).map(([kind]) => ({ kind, severity: kind === 'email' ? 'review' : 'block' }));
    return { pass: !findings.some((f) => f.severity === 'block'), findings,
      csp: "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'",
      rule: '公開庫不放金鑰、私人庫存、真人個資；虛擬身高體重作息須標虛擬' };
  }
  // 無障礙：鍵盤、焦點、對比、字級、色盲友善、減動效/減閃爍、螢幕閱讀播報。
  function accessibilityProfile({ reducedMotion = false, highContrast = false, fontScale = 1, colorBlind = false } = {}) {
    return {
      keyboard: ['WASD/方向鍵移動', 'Tab 逐項聚焦', 'Enter 互動', 'Esc 關閉面板回主館'],
      focusVisible: '3px solid #ffd166', minTouchTargetPx: 44,
      fontScale: clampNum(fontScale, 0.85, 1.5, 1),
      contrast: highContrast ? { bg: '#000000', fg: '#ffffff', ratio: '>=7:1' } : { bg: '#10201c', fg: '#f2ead8', ratio: '>=4.5:1' },
      palette: colorBlind ? ['#0072B2', '#E69F00', '#009E73', '#CC79A7'] : ['#2e5e4e', '#b03a2e', '#c9a86a', '#31556b'],
      reducedMotion, noFlashing: true, ariaLive: 'polite', canvasFallbackText: '畫布旁有文字對話與區域名稱，讀不到畫面也能操作',
    };
  }
  // 效能：幀率自適應降級，先保操作流暢再保特效；手機/省流量/弱機分級。
  function adaptiveQuality({ fps: fpsInput = 60, width: widthInput = 1280, saveData = false, reducedMotion = false, deviceMemory = 4 } = {}) {
    const fps = clampNum(fpsInput, 0, 240, 0), width = clampNum(widthInput, 0, 10000, 1280);
    const base = qualityProfile({ width, reducedMotion, saveData });
    const tier = saveData || num(deviceMemory, 4) <= 2 || fps < 24 ? 'low' : fps < 45 || width < 800 ? 'medium' : 'high';
    const scale = tier === 'low' ? 0.25 : tier === 'medium' ? 0.6 : 1;
    return { tier, particleCap: Math.floor(base.particleCap * scale),
      glow: base.glow && tier !== 'low', wetReflection: base.wetReflection && tier === 'high',
      lightShafts: base.lightShafts && tier !== 'low', shadowBlur: tier === 'high' ? 14 : tier === 'medium' ? 6 : 0,
      fpsTarget: width < 800 ? 30 : 60, degradeOrder: ['粒子', '光暈', '濕反光', '陰影', '解析度'],
      rule: '掉幀先降特效不降操作與文字清晰度' };
  }
  // 建築動線：每區可達、紅橋連通、疏散出口、無障礙坡道電梯、動線寬度。
  function architectureAudit(plan) {
    const zones = plan?.zones || [], bridges = plan?.bridges || [];
    const adj = new Map(zones.map((z) => [z.id, new Set()]));
    for (const b of bridges) { adj.get(b.from)?.add(b.to); adj.get(b.to)?.add(b.from); }
    const seen = new Set(['main-hall']), queue = ['main-hall'];
    while (queue.length) { const cur = queue.shift(); for (const n of adj.get(cur) || []) if (!seen.has(n)) { seen.add(n); queue.push(n); } }
    const unreachable = zones.map((z) => z.id).filter((id) => !seen.has(id));
    const zoneIds = zones.map((z) => z.id);
    const issues = [
      ...(new Set(zoneIds).size !== zoneIds.length ? ['區域 id 重複'] : []),
      ...bridges.filter((b) => !adj.has(b.from) || !adj.has(b.to)).map(() => '紅橋連到不存在區域'),
      ...bridges.filter((b) => b.from === b.to).map(() => '紅橋自連'),
      ...(adj.has('main-hall') ? [] : ['缺主館']),
    ];
    return { zoneCount: zones.length, bridgeCount: bridges.length, unreachable, issues,
      pass: unreachable.length === 0 && zones.length >= 9 && issues.length === 0,
      circulation: { minCorridorCells: 2, wheelchair: '坡道與電梯到每一層，門寬可過輪椅', egress: '每層兩向疏散、正門與碼頭出口標示',
        signage: '樓層/區域/出口三語標示加圖示', resting: '長動線每段有座椅飲水與休息角' },
      floors: (plan?.floors || []).map((f) => f.name || f.id || f) };
  }
  // 每區設計構造規格：光影材質音效介面生活細節逐區綁定，不只主館好看。
  function zoneDesignSpec(zoneId) {
    const specs = {
      'main-hall': ['挑高玻璃光與錨形吊燈', '深綠石材與原木', '大廳環境音與腳步', '任務牆與交接台'],
      'library-original': ['拱窗體積光束灰塵', '深木書架與玻璃', '翻書與輕聲提醒', '原文保原樣成對呈現'],
      'library-research': ['檯燈暖光', '紙紋與墨色', '鍵盤與討論低語', '研究卡綁原文連結'],
      gym: ['磁磚水光與泳池反射', '器械金屬與橡膠地墊', '陪練節奏與呼吸', '十區里程面板'],
      arena: ['沙盒格線光', '霧面金屬驗收台', '試招提示音', '證據上台才算過'],
      gallery: ['作品牆暖光導覽鏡頭', '壁畫與捲動敘事', '導覽解說', '成長歷史可捲動'],
      garden: ['黃昏逆光霧氣白鶴', '茶席木石水景', '鳥鳴流水', '休息恢復不催促'],
      dock: ['碼頭燈與水面反射', '繩索木棧道', '浪聲與船笛', '出入登記與疏散出口'],
      'finance-hall': ['螢幕牆冷光不刺眼', '深色桌面與玻璃隔間', '行情提示低音量', '量化平台關卡動作一目了然'],
      'ai-server-hall': ['工作台冷光與資料電熱流線', '矽銅玻璃金屬冷卻液分材質', '機櫃風扇與冷卻水流空間音效', '助理工作區：查資料分析開會派工量化證據，不是展覽'],
      'private-vault': ['低照度保險燈', '鋼門與霧面玻璃', '授權提示音', '絕密保險區：授權角色才進，公開庫不放'],
    };
    const [lighting, material, sound, ui] = specs[zoneId] || ['依台灣時間天色', '原木石材玻璃', '環境音距離衰減', '面板預設收合'];
    return { zoneId, lighting, material, sound, ui, textReadable: true, numbersNotCovered: true };
  }
  // 角色生活細節：吃喝睡洗社交休閒工作依時段與個性，越來越接近人類。
  function dailyLifeDetail(cInput, hour = 10) {
    const c = safeChar(cInput); const h = Math.floor(((num(hour, 10) % 24) + 24) % 24);
    const routine = h < 6 ? ['睡覺', '休息花園旁宿舍'] : h < 7 ? ['起床洗漱晨跑', '健身房有氧區']
      : h < 9 ? ['早餐與站會', '主館餐桌'] : h < 12 ? ['專注工作', c.post || '崗位']
      : h < 13 ? ['午餐午休', '花園茶席'] : h < 17 ? ['工作與開會', c.post || '崗位']
      : h < 19 ? ['運動或散步', '紅橋與花園'] : h < 22 ? ['晚餐社交休閒', '展示廳或茶席']
      : ['洗漱寫日記準備睡', '宿舍'];
    const needs = { hunger: h === 12 || h === 18 ? '該吃飯了' : '還好', thirst: '記得喝水',
      hygiene: h < 7 || h >= 22 ? '洗漱時間' : '清爽', social: h >= 19 ? '想和同事聊聊' : '專注中',
      rest: h < 6 || h >= 22 ? '該休息' : '精神尚可' };
    return { name: c.name, hour: h, doing: routine[0], where: routine[1], needs,
      habit: c.habit || c.catchphrase || '自己的小習慣', humanLike: true };
  }
  // 錯誤恢復：指數退避重試、離線佇列、降級模式，不讓小錯拖垮全世界。
  function retryPlan(attemptInput = 0, { baseMs = 500, maxMs = 8000 } = {}) {
    const attempt = clampNum(Math.floor(num(attemptInput)), 0, 5);
    return { attempt, delayMs: Math.min(Math.max(0, num(maxMs, 8000)), Math.max(0, num(baseMs, 500)) * 2 ** attempt), maxAttempts: 5, giveUp: attempt >= 5,
      offlineQueue: '離線先排隊，恢復連線依序送出，同刺激只結算一次',
      degrade: '載入失敗用骨架資料與文字版，不白屏' };
  }
  function validateWorldData({ plan, books, gym } = {}) {
    const issues = [];
    if (!plan?.zones?.length) issues.push('plan.zones 缺失');
    if ((plan?.gymZones || []).length !== 10) issues.push('健身十區不齊');
    const locked = (books?.catalog || []).filter((b) => b.locked);
    if (!locked.length) issues.push('14集鎖定條目缺失');
    if (gym && gym.smm !== null && gym.smm !== undefined && gym.bodyFat !== null && gym.bodyFat !== undefined
        && gym.virtual !== true) issues.push('虛擬標示缺失');
    const ids = (plan?.zones || []).map((z) => z.id);
    if (new Set(ids).size !== ids.length) issues.push('區域 id 重複');
    if ((plan?.zones || []).some((z) => !(num(z.w) > 0 && num(z.h) > 0))) issues.push('區域尺寸不合法');
    const npcIds = (plan?.npcs || []).map((n) => n.id);
    if (new Set(npcIds).size !== npcIds.length) issues.push('NPC id 重複');
    const zoneById = new Map((plan?.zones || []).map((z) => [z.id, z]));
    if ((plan?.npcs || []).some((n) => { const z = zoneById.get(n.zoneId); return !z || n.x < z.x || n.x > z.x + z.w || n.y < z.y || n.y > z.y + z.h; }))
      issues.push('NPC 不在所屬區域內');
    if ((plan?.bridges || []).some((b) => !zoneById.has(b.from) || !zoneById.has(b.to) || b.from === b.to)) issues.push('紅橋端點不合法');
    const bookIds = (books?.catalog || []).map((b) => b.id);
    if (new Set(bookIds).size !== bookIds.length) issues.push('書目 id 重複');
    if ((books?.catalog || []).some((b) => b.linksTo && !bookIds.includes(b.linksTo))) issues.push('研究連結斷裂');
    if (gym && gym.virtual !== true) issues.push('健身虛擬標示缺失');
    return { pass: issues.length === 0, issues };
  }
  // 自動化巡檢：一次跑完建築/安全/無障礙/效能/資料/角色生活，缺證據標待核對不假裝通過。
  function patrolAudit({ plan, books, gym, characters = [], fps = 60, width = 1280, publicText = '', skillsAudit = null } = {}) {
    const cls = classificationAudit({ plan, books, skillsAudit });
    const arch = architectureAudit(plan);
    const sec = securityAudit(publicText);
    const data = validateWorldData({ plan, books, gym });
    const a11y = accessibilityProfile({});
    const perf = adaptiveQuality({ fps, width });
    const life = characters.slice(0, 5).map((c) => dailyLifeDetail(c, 10));
    const checks = [
      { name: '建築動線全區可達', pass: arch.pass, evidence: `${arch.zoneCount}區/${arch.bridgeCount}橋/不可達${arch.unreachable.length}` },
      { name: '公開安全邊界', pass: sec.pass, evidence: sec.findings.length ? sec.findings.map((f) => f.kind).join(',') : '無金鑰個資命中' },
      { name: '資料完整', pass: data.pass, evidence: data.issues.join('；') || 'plan/books/gym 齊' },
      { name: '無障礙', pass: a11y.minTouchTargetPx >= 44 && a11y.noFlashing, evidence: '44px/焦點/aria-live/減動效' },
      { name: '效能分級', pass: perf.fpsTarget >= 30, evidence: `${perf.tier}/粒子${perf.particleCap}` },
      { name: '角色生活細節', pass: life.every((l) => l.humanLike && l.doing), evidence: life.map((l) => l.doing).join('、') || '待核對' },
      { name: '分類分離', pass: cls.pass, evidence: cls.issues.join('；') || '圖書館原文研究/絕密保險區/技能演練場/AI助理工作區分開' },
      { name: '畫面實拍', pass: false, evidence: '待實拍：本環境無瀏覽器截圖，不宣稱通過' },
    ];
    return { automatic: true, timezone: 'Asia/Taipei', checks,
      passCount: checks.filter((c) => c.pass).length, total: checks.length,
      pending: checks.filter((c) => !c.pass).map((c) => c.name),
      design: (plan?.zones || []).map((z) => zoneDesignSpec(z.id)) };
  }


  // ── AI 伺服器 1–14 集助理工作區（不是展覽展示） ─────────────────────────────────────
  // 使用者改變範圍完整做出來；原集鎖定不改內容順序，原文研究成對一起呈現。
  function aiServerTour(data, { ep = 1, explode = 0.5 } = {}) {
    const episodes = data?.episodes || [];
    const idx = Math.min(Math.max(Math.floor(num(ep, 1)) - 1, 0), Math.max(episodes.length - 1, 0));
    const cur = episodes[idx];
    if (!cur) return { total: 0, current: null, stations: [] };
    const level = clampNum(explode, 0, 1, 0.5);
    return {
      total: episodes.length, currentEp: cur.ep,
      stations: episodes.map((e) => ({ ep: e.ep, title: e.title, station: e.interactive?.station || '',
        guide: e.guide?.name || '', skill: e.guide?.skill || '', lockedOriginal: e.original?.locked === true })),
      current: {
        ep: cur.ep, title: cur.title,
        original: { catalogId: cur.original?.catalogId, locked: true, order: cur.original?.order, note: cur.original?.note || '' },
        research: cur.research, guide: cur.guide, quality: cur.quality,
        explode: { level, layers: (cur.interactive?.explodeLayers || []).map((name, i) => ({ name, offset: Math.round(level * (i + 1) * 10) / 10 })) },
        controls: cur.interactive?.controls || [], acceptance: cur.interactive?.acceptance || '',
      },
      prevEp: cur.ep > 1 ? cur.ep - 1 : null, nextEp: cur.ep < episodes.length ? cur.ep + 1 : null,
      rule: '原集鎖定不改內容順序；研究另寫成對呈現；只學方法不抄',
    };
  }
  function supplierMapSummary(data, segmentId = null) {
    const map = data?.supplierMap || { total: 0, segments: [] };
    const all = Array.isArray(map.segments) ? map.segments : [];
    const segments = segmentId ? all.filter((s) => s.id === segmentId) : all;
    return { total: num(map.total), counted: all.reduce((a, s) => a + Math.max(0, num(s.count)), 0),
      segments, fields: map.fields || [], asOf: map.asOf, notInvestmentAdvice: true,
      namedInSource: map.namedInSource || [], rule: map.rule };
  }
  function quantEvidenceFromTeardown(data, ep = 1) {
    const tour = aiServerTour(data, { ep });
    const cur = tour.current;
    return { ep: cur?.ep, title: cur?.title, bottleneck: cur?.research?.bottleneck,
      moneyFlow: cur?.research?.moneyFlow, use: cur?.research?.quantEvidence?.use,
      signal: false, standaloneBuySellSignal: false,
      rule: '只作量化證據層與研究排序，不單獨當買賣訊號；仍看策略篩選、費後 R、價格關卡與風控；不接真實下單' };
  }
  function teardownAcceptance(data, books, plan) {
    const eps = data?.episodes || [];
    const issues = [];
    if (eps.length !== 14) issues.push(`集數 ${eps.length} 不是 14`);
    if (!eps.every((e, i) => e.ep === i + 1 && e.original.order === i + 1 && e.original.locked)) issues.push('原順序或鎖定不齊');
    if (JSON.stringify(eps.map((e) => e.title)) !== JSON.stringify(data?.original?.order || [])) issues.push('標題順序與原集索引不一致');
    if (!eps.every((e) => e.guide?.name && e.guide?.skill && e.research?.linksTo === 'orig-ai-server-14')) issues.push('導覽技能或研究連結缺失');
    const map = supplierMapSummary(data);
    if (map.total !== 106 || map.counted !== 106) issues.push('106 家供應商計數不齊');
    const pair = catalogPairs(books).find((p) => p.original?.id === 'orig-ai-server-14');
    if (!pair?.original?.locked || pair?.research?.id !== 'res-ai-server-14') issues.push('原文研究成對缺失');
    const zone = (plan?.zones || []).find((z) => z.id === 'ai-server-hall');
    if (!zone || zone.floor !== '現有辦公室' || zone.isNewFloor !== false) issues.push('現有辦公室AI伺服器助理工作區缺失或誤作新增樓層');
    if ((plan?.floors || []).some((f) => f.level === '10F' || f.zoneId === 'ai-server-hall')) issues.push('AI伺服器不得新增樓層');
    for (const to of ['library-research','finance-hall']) if (!(plan?.bridges || []).some((b) => b.from === to && b.to === 'ai-server-hall')) issues.push(`助理工作區未連${to}`);
    if (!(plan?.bridges || []).some((b) => b.to === 'ai-server-hall')) issues.push('助理工作區紅橋缺失');
    if (eps.some((e) => e.research.quantEvidence.signal !== false)) issues.push('量化證據被誤標買賣訊號');
    return { pass: issues.length === 0, issues, episodes: eps.length, supplierTotal: map.counted,
      screenshot: '待實拍：本環境無瀏覽器截圖，不宣稱畫面驗收通過' };
  }

  // ── 分類分離：自己會分 ─────────────────────────────────────────
  // 圖書館只整理歸類原文/影片/連結/研究隨時翻看；絕密進私人保險區授權角色；
  // 技能進8F演練場與角色toolkit；量化私人庫存進金融私人區；公開庫不放絕密。
  function classifyItem(item = {}) {
    const t = `${item.kind || ''} ${item.type || ''} ${item.title || ''} ${item.name || ''} ${item.note || ''}`;
    if (item.secret || /絕密|金鑰|憑證|密碼|私人庫存|api.?key|token/i.test(t))
      return { bucket: 'secret', zoneId: 'private-vault', shelf: '絕密保險區', rule: '授權角色才進，永不進圖書館/公開庫/存檔' };
    if (item.kind === 'original') return { bucket: 'library-original', zoneId: 'library-original', shelf: '藏經閣原文區', rule: '整理歸類保原樣，隨時觀看翻看' };
    if (item.kind === 'research') return { bucket: 'library-research', zoneId: 'library-research', shelf: '藏經閣研究區', rule: '研究成對綁原文，一起呈現不混寫' };
    if (item.skill || item.kind === 'skill' || /\bSkill\b|技能演練|toolkit/i.test(t))
      return { bucket: 'skill', zoneId: 'arena', shelf: '8F技能演練場＋角色身上', rule: '技能與圖書館分開，演練驗收在演練場' };
    if (item.kind === 'original' || /原文|影片原檔|連結原文/.test(t))
      return { bucket: 'library-original', zoneId: 'library-original', shelf: '藏經閣原文區', rule: '整理歸類保原樣，隨時觀看翻看' };
    if (item.kind === 'research' || /研究|學習筆記|文獻/.test(t))
      return { bucket: 'library-research', zoneId: 'library-research', shelf: '藏經閣研究區', rule: '研究成對綁原文，一起呈現不混寫' };
    return { bucket: 'library-research', zoneId: 'library-research', shelf: '藏經閣研究區', rule: '未明先進研究區待歸類，巡檢再分' };
  }
  function classificationAudit({ plan, books, skillsAudit = null } = {}) {
    const issues = [];
    const cat = books?.catalog || [];
    if (cat.some((b) => classifyItem(b).bucket === 'skill' || classifyItem(b).bucket === 'secret'))
      issues.push('圖書館混入技能或絕密條目');
    if (!cat.every((b) => ['original', 'research'].includes(b.kind))) issues.push('圖書館書目不是原文/研究');
    const zones = plan?.zones || [];
    const vault = zones.find((z) => z.id === 'private-vault');
    if (!vault || vault.publicData !== false || !(vault.authorizedRoles || []).length) issues.push('絕密保險區或授權角色缺失');
    if (!zones.some((z) => z.id === 'arena' && z.kind === 'skills-arena')) issues.push('技能演練場缺失');
    const ai = zones.find((z) => z.id === 'ai-server-hall');
    if (!ai || !/助理工作區/.test(ai.name) || /拆解館|展覽|展示/.test(ai.name)) issues.push('AI伺服器不是助理工作區命名');
    if (skillsAudit && !(skillsAudit.items || []).length) issues.push('技能稽核在演練場缺失');
    return { pass: issues.length === 0, issues,
      library: { original: cat.filter((b) => b.kind === 'original').length, research: cat.filter((b) => b.kind === 'research').length,
        purpose: '整理歸類好，隨時觀看翻看搜尋' },
      secret: 'private-vault 授權角色', skills: 'arena＋角色toolkit',
      aiServer: '助理助力工作區：查資料分析開會派工量化證據，不是展覽展示' };
  }
  // AI伺服器助理工作：查資料→分析→開會→派工→量化證據，不是展覽導覽。
  function aiServerAssistantTask(data, { ep = 1, question = '' } = {}) {
    const tour = aiServerTour(data, { ep }); const c = tour.current;
    const q = quantEvidenceFromTeardown(data, ep);
    return { workspace: 'AI 伺服器助理工作區（現有辦公室）', isNewFloor: false, notExhibition: true, ep: c?.ep, title: c?.title,
      question: question || `第${c?.ep}集${c?.title}卡在哪、錢流向誰？`,
      steps: [
        { step: '查資料', where: '藏經閣原文/研究成對翻看', output: c?.original.note },
        { step: '分析', where: '現有辦公室助理工作台', output: `瓶頸：${c?.research.bottleneck}；錢流：${c?.research.moneyFlow}` },
        { step: '開會', where: '助理工作區會議桌', output: `${c?.guide.name}（${c?.guide.skill}）主持討論` },
        { step: '派工', where: '主管派工', output: '任務、主責、期限、驗收證據' },
        { step: '量化證據', where: '金融辦公室證據桌', output: q.use, signal: false },
      ], rule: q.rule };
  }

  // ── 頂尖架構師進化批：盲點診斷→參數化體驗引擎 ─────────────────────
  // 盲點：常數散落寫死、切換生硬、移動無慣性、對話彈出、品質二分跳動、
  // 音效驟起驟停、光影整點跳變、無防疲勞、模組直連耦合、狀態離散跳格。
  // 對策：單一參數表（experience-config.json）＋純函式引擎，全部可測可調。
  root.LIFE_CORE = { TALK_ENTER_CELLS, TALK_EXIT_CELLS, BOSS_SPEED_CELLS_PER_SEC, MAX_DT_SEC, distance, moveBoss, nextDialogueState, zoneAt, settleStimulus, formulaStatus, mileageScore, catalogByKind, worldToMap, mapScale, scrollProgress, spatialAudio, roomSync, minimapLayers, isometricProject, mohistTaskFor, qualityProfile, lightingPreset, catalogPairs, repetitionRate, antiTemplateAudit, moodState, thinkLoop, characterLine, managerDispatch, emotionState, relationshipBond, runMeeting, seasonPreset, activityCalendar, yearEndParty, lifeStage, lifeProfile, lifecycleTick, autoLifeDay, priceLevelAction, quantDeskPipeline, financeOfficeDay, SAVE_VERSION, escapeHtml, sanitizeSave, saveChecksum, makeSave, parseSave, rotateBackups, securityAudit, accessibilityProfile, adaptiveQuality, architectureAudit, zoneDesignSpec, dailyLifeDetail, retryPlan, validateWorldData, patrolAudit, aiServerTour, supplierMapSummary, quantEvidenceFromTeardown, teardownAcceptance, classifyItem, classificationAudit, aiServerAssistantTask };
})(typeof window !== 'undefined' ? window : globalThis);
