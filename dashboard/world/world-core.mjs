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
