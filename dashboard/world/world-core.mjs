// 開放式世界核心邏輯（純函式，可測）：移動、走近對話、區域、健身結算防重複。
export const TALK_ENTER_CELLS = 2;
export const TALK_EXIT_CELLS = 4;

export function distance(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }

export function moveBoss(pos, dx, dy, bounds = { minX: -24, maxX: 30, minY: -16, maxY: 18 }) {
  const len = Math.hypot(dx, dy) || 1;
  const step = 0.35;
  return {
    x: Math.min(bounds.maxX, Math.max(bounds.minX, pos.x + (dx / len) * step)),
    y: Math.min(bounds.maxY, Math.max(bounds.minY, pos.y + (dy / len) * step)),
  };
}

// 走近 2 格開對話、走開 4 格才結束（遲滯，避免邊界閃爍）；走開只結束現場對話，不取消任務。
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

// 同一筆訓練刺激只結算一次（離線成長防刷）。
export function settleStimulus(ledger, stimulus) {
  if (!stimulus?.id) throw new Error('stimulus.id required');
  if (ledger.settledIds.includes(stimulus.id)) return { ledger, applied: false };
  return {
    ledger: { settledIds: [...ledger.settledIds, stimulus.id], totalStimulus: (ledger.totalStimulus || 0) + (stimulus.amount || 0) },
    applied: true,
  };
}

// 未定案公式不寫死：config 缺值時回傳待定，不編造數字。
export function formulaStatus(config, key) {
  const v = config?.formulas?.[key];
  return v && v.status === 'approved' ? { ready: true, value: v.value } : { ready: false, reason: '待老闆定案／暫行' };
}
