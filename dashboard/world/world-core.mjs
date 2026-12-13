// 開放式世界核心邏輯（純函式，可測）：dt 移動、走近對話、區域、結算防重複、里程、一套書目、小地圖座標。
export const TALK_ENTER_CELLS = 2;
export const TALK_EXIT_CELLS = 4;
export const BOSS_SPEED_CELLS_PER_SEC = 4.2; // 固定每秒速度，與螢幕更新率無關（修 120Hz 變兩倍）
export const MAX_DT_SEC = 0.05; // 卡頓時封頂，避免瞬移穿牆

export function distance(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }

// dt 秒數驅動：60Hz 與 120Hz 同一秒走同樣距離。
export function moveBoss(pos, dx, dy, dtSec = 1 / 60, bounds = { minX: -24, maxX: 30, minY: -16, maxY: 18 }) {
  const len = Math.hypot(dx, dy);
  if (!len) return { x: pos.x, y: pos.y };
  const step = BOSS_SPEED_CELLS_PER_SEC * Math.min(Math.max(dtSec, 0), MAX_DT_SEC);
  return {
    x: Math.min(bounds.maxX, Math.max(bounds.minX, pos.x + (dx / len) * step)),
    y: Math.min(bounds.maxY, Math.max(bounds.minY, pos.y + (dy / len) * step)),
  };
}

export function nextDialogueState(currentNpcId, boss, npcs) {
  if (currentNpcId) {
    const cur = npcs.find((n) => n.id === currentNpcId);
    if (cur && distance(boss, cur) <= TALK_EXIT_CELLS) return currentNpcId;
  }
  const near = npcs.filter((n) => distance(boss, n) <= TALK_ENTER_CELLS)
    .sort((a, b) => distance(boss, a) - distance(boss, b))[0];
  return near ? near.id : null;
}

export function zoneAt(pos, zones) {
  return zones.find((z) => pos.x >= z.x && pos.x <= z.x + z.w && pos.y >= z.y && pos.y <= z.y + z.h) || null;
}

export function settleStimulus(ledger, stimulus) {
  if (!stimulus?.id) throw new Error('stimulus.id required');
  if (ledger.settledIds.includes(stimulus.id)) return { ledger, applied: false };
  return {
    ledger: { settledIds: [...ledger.settledIds, stimulus.id], totalStimulus: (ledger.totalStimulus || 0) + (stimulus.amount || 0) },
    applied: true,
  };
}

export function formulaStatus(config, key) {
  const v = config?.formulas?.[key];
  return v && v.status === 'approved' ? { ready: true, value: v.value } : { ready: false, reason: '待老闆定案／暫行' };
}

// 里程計分（GPT 方案暫行值，寫在 config 可調）：有效活動每分鐘 1 分上限 20，合格習慣每類 2 分上限 3 類，全日上限 25。
export function mileageScore(day, caps = { activityMinCap: 20, habitKindCap: 3, habitPoints: 2, dayCap: 25 }) {
  const activity = Math.min(Math.max(day?.activeMinutes || 0, 0), caps.activityMinCap);
  const habits = Math.min(Math.max(day?.habitKinds || 0, 0), caps.habitKindCap) * caps.habitPoints;
  return Math.min(activity + habits, caps.dayCap);
}

// 一套書目：每本標 kind=original|research，不做兩套目錄；14 集 locked 不動。
export function catalogByKind(books) {
  const catalog = books?.catalog || [];
  return {
    original: catalog.filter((b) => b.kind === 'original'),
    research: catalog.filter((b) => b.kind === 'research'),
    locked: catalog.filter((b) => b.locked),
  };
}

// 小地圖座標：世界範圍等比映射到地圖像素（修小地圖位置畫錯，單一 transform 全圖共用）。
export function worldToMap(p, world, map) {
  return {
    x: ((p.x - world.minX) / (world.maxX - world.minX)) * map.w,
    y: ((p.y - world.minY) / (world.maxY - world.minY)) * map.h,
  };
}
export function mapScale(world, map) {
  return { sx: map.w / (world.maxX - world.minX), sy: map.h / (world.maxY - world.minY) };
}

// 質感批：planned 7 項只學方法自寫，不導入外部程式。
export function scrollProgress(scrollTop, scrollHeight, clientHeight) {
  const max = Math.max(scrollHeight - clientHeight, 0);
  return max ? Math.min(1, Math.max(0, scrollTop / max)) : 0;
}
export function spatialAudio(listener, source, maxDist = 12) {
  const d = distance(listener, source);
  const gain = Math.max(0, 1 - d / maxDist);
  const pan = Math.max(-1, Math.min(1, (source.x - listener.x) / maxDist));
  return { gain: gain * gain, pan, distance: d };
}
export function roomSync(state = {}, event) {
  const next = { ...state };
  if (event.type === 'join' || event.type === 'move') next[event.id] = { zoneId: event.zoneId, x: event.x, y: event.y };
  if (event.type === 'leave') delete next[event.id];
  return next;
}
export function minimapLayers() { return ['zones', 'bridges', 'npcs', 'boss', 'labels']; }
export function isometricProject(p) { return { x: (p.x - p.y) * 0.866, y: (p.x + p.y) * 0.5 }; }
export function mohistTaskFor(zoneId) {
  const tasks = {
    gym: { skill: '陪練節奏與疲勞回報', output: '一組陪練紀錄', acceptance: '姿勢與疲勞有回報' },
    arena: { skill: '沙盒試招與驗收台', output: '演練結果', acceptance: '證據上驗收台' },
    gallery: { skill: '捲動敘事與作品導覽', output: '成長歷史頁', acceptance: '減動效可關' },
    'library-original': { skill: '原文研究成對呈現', output: '對照書目', acceptance: '原文不混寫' },
  };
  return tasks[zoneId] || { skill: '走近互動與任務回饋', output: '任務紀錄', acceptance: '完成有回饋' };
}
export function qualityProfile({ width = 1280, reducedMotion = false, saveData = false } = {}) {
  const mobile = width < 800;
  return {
    particleCap: reducedMotion || saveData ? 0 : mobile ? 60 : 160,
    glow: !reducedMotion && !saveData,
    wetReflection: !saveData,
    lightShafts: !reducedMotion,
    fpsTarget: mobile ? 30 : 60,
  };
}
export function lightingPreset(hour) {
  if (hour >= 17 && hour < 19) return { name: 'golden-hour', sky: ['#2b4a67', '#e8a15c'], sun: '#ffd9a0', fog: 0.35, wet: 0.8 };
  if (hour >= 19 || hour < 5) return { name: 'night', sky: ['#0d1b2a', '#274156'], sun: '#cfe6ff', fog: 0.25, wet: 0.5, flashlight: true };
  if (hour < 7) return { name: 'dawn', sky: ['#7fb2c9', '#f2d8a7'], sun: '#fff0c9', fog: 0.45, wet: 0.6 };
  return { name: 'day', sky: ['#bfe3ea', '#e8f3e2'], sun: '#ffffff', fog: 0.15, wet: 0.35 };
}
// 原文與研究成對一起呈現：研究 linksTo 原文，呈現時並排對照、不混寫。
export function catalogPairs(books) {
  const catalog = books?.catalog || [];
  const byId = new Map(catalog.map((b) => [b.id, b]));
  const pairs = [], used = new Set();
  for (const r of catalog.filter((b) => b.kind === 'research' && b.linksTo && byId.has(b.linksTo))) {
    pairs.push({ original: byId.get(r.linksTo), research: r }); used.add(r.id); used.add(r.linksTo);
  }
  for (const b of catalog) if (!used.has(b.id)) pairs.push(b.kind === 'original' ? { original: b, research: null } : { original: null, research: b });
  return pairs;
}

// ── 角色思考批：不很AI、有自己思考 ─────────────────────────────
// 每位個性/缺點/習慣/口頭禪/語氣不重複（roles 檔稽核），思考迴圈全自動。
export function repetitionRate(lines) {
  const arr = (lines || []).filter(Boolean);
  if (!arr.length) return { total: 0, unique: 0, dupRate: 0 };
  const unique = new Set(arr).size;
  return { total: arr.length, unique, dupRate: (arr.length - unique) / arr.length };
}
export function antiTemplateAudit(characters) {
  const fields = ['catchphrase', 'tone', 'personality', 'weakness', 'never', 'decisionStyle'];
  const report = {};
  for (const f of fields) report[f] = repetitionRate(characters.map((c) => c[f]));
  const maxDupRate = Math.max(...Object.values(report).map((r) => r.dupRate));
  return { report, maxDupRate, pass: maxDupRate < 0.05 };
}
function hashSeed(s) { let h = 0; for (const ch of String(s)) h = (h * 31 + ch.codePointAt(0)) >>> 0; return h; }
// 心情/忙累/拒絕：依時段、工作量、個性；觸發 saysNoWhen 會拒絕並說理由。
export function moodState(c, { hour = 10, workload = 0, trigger = '' } = {}) {
  const tired = hour >= 22 || hour < 6 || workload >= 4;
  const busy = workload >= 2;
  const refuse = Boolean(trigger && c.saysNoWhen && trigger.includes('硬上')) || workload >= 5;
  return {
    mood: refuse ? '不爽但講理' : tired ? '累' : busy ? '忙' : '平常',
    energy: Math.max(0, 100 - workload * 18 - (tired ? 30 : 0)),
    busy, tired, refuse,
    refuseReason: refuse ? `${c.name}：這我不接——${c.saysNoWhen}。先把手上的做完，或找${(c.trusts || [])[0] || '主管'}。` : null,
  };
}
// 思考迴圈：看狀況→依個性技能想做法→選一→做完→學習寫日記；記憶接續不重來。
export function thinkLoop(c, situation = {}, memory = { diary: [], lessons: [] }) {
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
export function characterLine(c, situation = {}, memory = { diary: [] }) {
  const mood = moodState(c, situation);
  const openers = [`${c.catchphrase}`, `嗯，${c.catchphrase}`, `先說結論：`, `我剛在想，`];
  const opener = openers[hashSeed(c.id + (situation.hour || 10)) % openers.length];
  const last = memory.diary[memory.diary.length - 1];
  return `${opener} 我是${c.name}，${mood.mood === '平常' ? '現在做' : `現在${mood.mood}，手上是`}${situation.what || c.duties?.[0] || '自己的活'}。${last ? `上次我記得：${last}` : ''}`;
}
// 主管決策派工：依技能配人；員工可提方案、不同意說理由、卡住查資料找人。
export function managerDispatch(manager, staff, task) {
  const scored = staff.map((s) => ({
    s, score: (s.skills || []).filter((k) => task.includes(k)).length * 3
      + (s.duties || []).filter((d) => task.includes(d.slice(0, 4))).length
      - (moodState(s, { workload: s.workload || 0 }).busy ? 2 : 0),
  })).sort((a, b) => b.score - a.score);
  const pick = scored[0]?.s;
  const thought = pick ? thinkLoop(pick, { what: task, workload: pick.workload || 0, proposal: task }) : null;
  return {
    manager: manager.name, task, assignee: pick?.name || null,
    reason: pick ? `依技能與崗位配給${pick.name}（${pick.post}）` : '沒人合適，先查圖書館再派',
    proposal: thought?.chosen?.how || null, dissent: thought?.dissent || null,
    stuckPlan: '卡住先查圖書館原文/研究，再找信任的人，最後回報主管，不硬撐',
  };
}

// ── 生命批：感情、會議活動、尾牙、季節、生老病死 ───────────────
// 全自動、溫和不血腥；台灣時間；角色是虛擬人物，生命週期以紀念與接替呈現。
const clamp100 = (n) => Math.max(0, Math.min(100, Math.round(n)));
export function emotionState(c, event = {}, memory = { diary: [] }) {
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
export function relationshipBond(a, b, interaction = {}) {
  const trusts = (a.trusts || []).includes(b.id) || (a.trusts || []).includes(b.name);
  const argues = (a.arguesWith || []).includes(b.id) || (a.arguesWith || []).includes(b.name);
  const delta = (interaction.kind === '幫忙' ? 8 : interaction.kind === '吵架' ? -10 : interaction.kind === '一起辦活動' ? 6 : 2)
    + (trusts ? 4 : 0) - (argues ? 3 : 0);
  const score = clamp100(50 + delta + (trusts ? 18 : 0) - (argues ? 12 : 0));
  return { from: a.name, to: b.name, score, delta,
    label: score >= 75 ? '交情很好' : score >= 55 ? '合得來' : score >= 40 ? '普通同事' : '有摩擦，要慢慢修' };
}
// 自動會議：腦力激盪→每人依個性技能提方案→不同意說理由→決策→紀錄→派工。
export function runMeeting(participants, topic = '新方案', { date = '2026-12-13', chair = null } = {}) {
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
export function seasonPreset(month) {
  const m = ((Number(month) - 1) % 12 + 12) % 12 + 1;
  if (m >= 3 && m <= 5) return { season: '春', sky: ['#bfe3ea', '#f6d9e2'], scene: '櫻花與新芽、紅橋花瓣', music: '清晨輕快弦樂', activity: '春賞花與新人迎新', outfit: '薄外套' };
  if (m >= 6 && m <= 8) return { season: '夏', sky: ['#8fd0e8', '#fff3c4'], scene: '泳池波光、樹蔭蟬聲、黃昏長影', music: '午後清涼鋼琴', activity: '夏泳池與冰茶會', outfit: '短袖' };
  if (m >= 9 && m <= 11) return { season: '秋', sky: ['#c9d6e8', '#e8a15c'], scene: '紅葉、桂花、黃金時刻逆光', music: '傍晚溫暖吉他', activity: '秋紅葉與作品展', outfit: '針織外套' };
  return { season: '冬', sky: ['#274156', '#d9e6f2'], scene: '暖燈、熱茶、歲末燈飾', music: '夜間溫暖鋼琴', activity: '冬尾牙、聖誕與跨年', outfit: '厚外套圍巾' };
}
export function activityCalendar(month) {
  const s = seasonPreset(month);
  const fixed = { 1: ['跨年回顧', '新年新方案會'], 2: ['春節聚餐'], 4: ['春賞花'], 7: ['夏泳池日'],
    9: ['作品展'], 10: ['秋紅葉導覽'], 12: ['尾牙', '聖誕茶會', '跨年倒數'] };
  return { month, season: s.season, scene: s.scene, music: s.music,
    events: fixed[month] || [s.activity, '每月腦力激盪會'] };
}
// 尾牙：抽獎、表演、頒獎、回顧、老闆講話位；種子固定可重跑驗證。
export function yearEndParty(characters, { year = 2026, seed = 'weiya' } = {}) {
  const people = characters || [];
  const pick = (salt, n) => [...people].sort((a, b) => hashSeed(seed + salt + a.id) - hashSeed(seed + salt + b.id)).slice(0, n).map((c) => c.name);
  return { year, title: `${year} 虛擬工作室尾牙`, venue: '9F 作品展示廳＋RF 休息花園',
    program: ['老闆上台講話', '年度回顧影片', '各館表演', '頒獎', '抽獎', '全員合照'],
    lotteryWinners: pick('lottery', 5), performers: pick('show', 6),
    awards: [{ award: '最佳交接', winner: pick('handover', 1)[0] }, { award: '最佳陪練', winner: pick('coach', 1)[0] },
      { award: '最佳守卷', winner: pick('library', 1)[0] }, { award: '最佳新人', winner: pick('rookie', 1)[0] }],
    review: '回顧一整年：開放世界、健身房、藏經閣、100 位角色與質感光影，謝謝每位。',
    bossSpeechSlot: '老闆講話與發虛擬紅包', gentle: true };
}
// 生命週期：出生/入職→成長→成熟→衰老→生病休養→退休→離世紀念→新人接替。溫和呈現。
export function lifeStage(age) {
  if (age < 18) return { stage: '出生與成長', note: '在花園和藏經閣慢慢長大學習' };
  if (age < 30) return { stage: '入職新人', note: '由帶新人陪跑，學技能交第一件作品' };
  if (age < 50) return { stage: '成熟主力', note: '扛崗位、帶專案、開會提新方案' };
  if (age < 65) return { stage: '資深傳承', note: '把經驗寫進圖書館，教新人' };
  if (age < 80) return { stage: '退休休養', note: '在休息花園喝茶，偶爾回來指導' };
  return { stage: '離世紀念', note: '名字留在紀念牆與作品裡，同事懷念，新人接替崗位' };
}
export function lifeProfile(c) {
  const age = 22 + (hashSeed(c.id + 'age') % 47); // 虛擬年齡 22–68，固定可驗證
  return { id: c.id, name: c.name, virtualAge: age, ...lifeStage(age),
    health: age >= 60 ? '需要多休息，定期休養' : '健康', successorPlan: '崗位有接替人選與交接文件' };
}
export function lifecycleTick(c, { years = 1, event = '' } = {}) {
  const before = lifeProfile(c);
  const age = before.virtualAge + years;
  const stage = lifeStage(age);
  const ill = event === '生病';
  return { name: c.name, fromAge: before.virtualAge, toAge: age, ...stage,
    status: ill ? '生病休養中，同事探望送熱茶，工作由接替人先扛' : stage.stage === '離世紀念'
      ? '溫和告別，紀念牆留名，作品與日記進藏經閣，新人接替' : '照常生活工作',
    memorial: stage.stage === '離世紀念' ? `${c.name}紀念：謝謝你陪工作室走過的日子。` : null,
    successor: stage.stage === '退休休養' || stage.stage === '離世紀念' ? '新人接替崗位，交接文件與記憶保留' : null,
    gentle: true, graphic: false };
}
// 全自動一天：季節場景音樂、感情、會議/活動、生命檢查，一次結算不重複。
export function autoLifeDay(characters, { date = '2026-12-13', month = 12, weekday = 0 } = {}) {
  const people = characters || [];
  const cal = activityCalendar(month);
  const meeting = weekday >= 1 && weekday <= 5 ? runMeeting(people.slice(0, 8), '本週新方案', { date }) : null;
  const party = month === 12 ? yearEndParty(people, { year: Number(String(date).slice(0, 4)) || 2026 }) : null;
  return { date, timezone: 'Asia/Taipei', season: cal, meeting, party,
    feelings: people.slice(0, 5).map((c) => emotionState(c, { kind: month === 12 ? '尾牙' : '日常' })),
    lifeChecks: people.slice(0, 5).map((c) => lifeProfile(c)),
    settleOnceKey: `life-${date}`, automatic: true };
}

// ── 金融辦公室批：漂價館用的就是量化平台 ─────────────────────────
// 介面骨架全自動；不接真實下單、不公開私人庫存。老闆只給庫存與批准合併。
export function priceLevelAction(level, price, shares = 0) {
  const table = {
    '支撐': ['續抱持有', 0], '壓力': ['減碼', 0.25], '加碼': ['分批加碼', 0.25],
    '減碼': ['減碼', 0.25], '停利': ['停利賣出', 0.25], '停損': ['停損全出', 1],
  };
  const [action, ratio] = table[level] || ['續抱持有', 0];
  return { level, price, action, shares: Math.round(shares * ratio),
    lots: Math.round(shares * ratio) / 1000, provisional: true,
    note: '數量比例暫行保守預設，未定案不寫死正式規則；不接真實下單' };
}
export function quantDeskPipeline(inventory = [], market = {}) {
  const holdings = (inventory || []).map((h) => ({
    code: h.code, buyPrice: h.buyPrice, shares: h.shares,
    levels: ['支撐','壓力','加碼','減碼','停利','停損'].map((l, i) =>
      priceLevelAction(l, Math.round(h.buyPrice * [0.92,1.12,0.96,1.08,1.2,0.88][i] * 100) / 100, h.shares)),
    public: false,
  }));
  return { automatic: true, realOrder: false, publicInventory: false,
    bossInputs: ['庫存代號','買價','股數或張數','批准合併部署'],
    schedule: ['收盤後篩選','美股與台指夜盤重篩','每日自動更新關卡與動作'],
    strategies: ['短線','中線','長期','當沖','融資','融券放空'].map((name) =>
      ({ name, ownScreen: true, note: '每策略專屬篩選，不是同一套換數字' })),
    backtest: { automatic: true, newStockAutoCollect: true },
    marketMood: market.mood || '中性', holdings,
    conclusion: holdings.length ? '關卡與動作已自動算好，老闆走過去看問即可' : '等老闆給庫存，其餘自動' };
}
export function financeOfficeDay(characters, { date = '2026-12-13', month = 12, weekday = 1, inventory = [] } = {}) {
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
