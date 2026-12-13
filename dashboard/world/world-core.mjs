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
